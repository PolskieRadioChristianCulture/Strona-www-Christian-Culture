'use strict';
/**
 * Rodzina Christian Culture — zaproszenia e-mail z jednym kliknięciem (etap B).
 *
 * Cloud Functions v2, region europe-west1. Wysyłka przez Resend
 * (nadawca rodzina@polskieradio.cc), klucz wyłącznie z Secret Managera
 * (sekret RESEND_API_KEY). Wysyłka jest za flagą środowiskową
 * FAMILY_INVITES_EMAIL_ENABLED=true — bez niej działa mock (zero e-maili),
 * co jest stanem bezpiecznym do czasu etapu C (konto Resend + DNS).
 *
 * Dane:
 *   lumina_family_rooms/{roomId}/family_invites/{inviteId}
 *   lumina_family_rooms/{roomId}/family_invite_daily/{YYYY-MM-DD}  (licznik rodziny)
 *   family_invite_tokens/{tokenHash} -> { roomId, inviteId, expiresAt }
 *   lumina_family_invite_limits/{YYYY-MM-DD}                       (licznik globalny)
 * Jawny token nigdy nie trafia do bazy ani do logów — tylko skrót SHA-256.
 * Członkostwo po akceptacji powstaje w istniejącej mechanice Luminy
 * (slotUids + lumina_family_members), więc planer i czat działają bez zmian.
 * Jedna osoba może należeć do dwóch rodzin (brak globalnej blokady),
 * a wpisy usuniętego członka w planerze zostają (nie ruszamy planner_sections).
 */
const { initializeApp, getApps, getApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore, Timestamp, FieldValue } = require('firebase-admin/firestore');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { defineSecret } = require('firebase-functions/params');
const { logger } = require('firebase-functions');
const core = require('./family-invites-core.cjs');

const app = getApps().length === 0 ? initializeApp() : getApp();
const db = getFirestore(app);
const REGION = 'europe-west1';
const RESEND_API_KEY = defineSecret('RESEND_API_KEY');

const ROOMS = 'lumina_family_rooms';
const MEMBERS = 'lumina_family_members';
const INVITES = 'family_invites';
const TOKENS = 'family_invite_tokens';
const DAILY = 'family_invite_daily';
const GLOBAL_LIMITS = 'lumina_family_invite_limits';

const emailEnabled = () => process.env.FAMILY_INVITES_EMAIL_ENABLED === 'true';
const ts = ms => Timestamp.fromMillis(ms);
const millis = value => (value && typeof value.toMillis === 'function' ? value.toMillis() : NaN);

function requireUser(request) {
  const auth = request.auth;
  if (!auth || !auth.uid || auth.token?.firebase?.sign_in_provider === 'anonymous') {
    throw new HttpsError('unauthenticated', 'Zaloguj się, aby kontynuować.');
  }
  return auth;
}

function requireRoomId(value, fallbackUid) {
  const roomId = typeof value === 'string' && value ? value : fallbackUid;
  if (typeof roomId !== 'string' || roomId.length > 128 || /[\u0000-\u001f/]/.test(roomId)) {
    throw new HttpsError('invalid-argument', 'Nieprawidłowa rodzina.', { reason: 'not-found' });
  }
  return roomId;
}

const roomRef = roomId => db.collection(ROOMS).doc(roomId);

/** Pokój aktywny, wywołujący jest głową rodziny. Rzuca HttpsError po polsku. */
function assertOwnerRoom(roomSnap, uid) {
  if (!roomSnap.exists) {
    throw new HttpsError('not-found', 'Nie znaleziono rodziny.', { reason: 'not-found' });
  }
  const room = roomSnap.data();
  if (room.status !== 'active' || !Array.isArray(room.slotUids)) {
    throw new HttpsError('failed-precondition', 'Ta rodzina nie jest aktywna.',
      { reason: 'not-found' });
  }
  if (room.ownerUid !== uid) {
    throw new HttpsError('permission-denied',
      'Tylko głowa rodziny może zarządzać zaproszeniami.', { reason: 'not-owner' });
  }
  return room;
}

/** Adresy e-mail zaakceptowanych członków (z kont Firebase Auth, maks. 8). */
async function memberEmails(roomId, slotUids) {
  const snaps = await roomRef(roomId).collection(MEMBERS)
    .where('state', '==', 'accepted').limit(core.MAX_MEMBERS).get();
  const uids = snaps.docs.map(d => d.id).filter(uid => slotUids.includes(uid));
  if (uids.length === 0) return [];
  const { users } = await getAuth(app).getUsers(uids.map(uid => ({ uid })));
  return users.map(u => u.email).filter(Boolean);
}

async function sendViaResend({ to, subject, html, text, idempotencyKey }) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY.value()}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify({ from: core.SENDER, to: [to], subject, html, text }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(`Resend HTTP ${response.status}`);
    error.status = response.status;
    error.resendName = body?.name || null;
    throw error;
  }
  return body.id || null;
}

// Kontrakt z interfejsem (rodzina/index.html): błędy HttpsError niosą
// w trzecim argumencie details { reason, invitedEmail?, currentEmail?,
// expiresAt?, freeSlots?, email? }, a wyniki per adres ten sam zestaw
// powodów. Powody wewnętrzne core (family-invites-core.cjs) mapujemy tu,
// na granicy funkcji — logika i bezpieczeństwo core zostają bez zmian.
const UI_REASON = {
  'already-used': 'used',            // zaproszenie już wykorzystane
  'not-active': 'not-found',         // stan końcowy inny niż revoked/expired
  'email-unverified': 'email-mismatch',
  'room-full': 'family-full',
  'resend-cooldown': 'resend-too-soon',
  'global-daily-limit': 'rate-limited',
  'already-member': 'member-email',  // kontekst wysyłki: adres członka rodziny
  accepted: 'used',                  // status dokumentu zaproszenia
};
const uiReason = reason => UI_REASON[reason] || reason;
// Status dokumentu zaproszenia -> status kontraktu podglądu/cofnięcia
// (nieznany stan końcowy zgłaszamy ogólnie jako not-found).
const uiInviteStatus = status => (
  ['pending', 'revoked', 'expired', 'bounced'].includes(status) ? status
    : (status === 'accepted' ? 'used' : 'not-found'));

const REASON_PL = {
  'invalid-email': 'Adres wygląda na niepełny — sprawdź, czy nie brakuje @ albo końcówki.',
  'own-email': 'To Twój adres — jesteś już w rodzinie.',
  'member-email': 'Ta osoba jest już w Twojej rodzinie.',
  'already-member': 'Jesteś już w tej rodzinie.',
  'already-invited': 'Ta osoba ma już aktywne zaproszenie. Możesz wysłać je ponownie.',
  'resend-too-soon': 'Zaproszenie na ten adres wysłano niedawno. Spróbuj ponownie za godzinę.',
  'family-full': 'Rodzina ma 8 miejsc i wszystkie są zajęte albo zarezerwowane zaproszeniami.',
  'daily-limit': 'Dziś wysłano już 20 zaproszeń z tej rodziny. Spróbuj jutro.',
  'rate-limited': 'Dzienny limit wysyłki zaproszeń został osiągnięty. Spróbuj jutro.',
  bounced: 'Nie udało się dostarczyć — sprawdź adres.',
  'not-owner': 'Tylko głowa rodziny może zarządzać zaproszeniami.',
  'not-found': 'To zaproszenie nie jest już aktywne. Poproś o nowe zaproszenie.',
  expired: 'To zaproszenie wygasło. Poproś głowę rodziny o wysłanie nowego.',
  revoked: 'To zaproszenie nie jest już aktywne. Poproś o nowe zaproszenie.',
  used: 'To zaproszenie zostało już wykorzystane.',
  'too-many': 'Jednorazowo możesz zaprosić najwyżej 7 osób.',
};

/** Kod HttpsError dla powodu kontraktu (głównie ponowna wysyłka). */
function codeForReason(reason) {
  if (reason === 'invalid-email') return 'invalid-argument';
  if (reason === 'not-found') return 'not-found';
  if (reason === 'not-owner') return 'permission-denied';
  if (['resend-too-soon', 'daily-limit', 'rate-limited'].includes(reason)) {
    return 'resource-exhausted';
  }
  return 'failed-precondition';
}

// ---------------------------------------------------------- sendFamilyInvites
const sendFamilyInvites = onCall(
  { region: REGION, secrets: [RESEND_API_KEY], timeoutSeconds: 60, maxInstances: 10 },
  async request => {
    const auth = requireUser(request);
    const uid = auth.uid;
    const roomId = requireRoomId(request.data?.roomId, uid);
    // Kontrakt UI: { roomId, emails, resend?, inviteId? }. Bez resend
    // aktywne zaproszenie na adres daje wynik already-invited (nie rotujemy
    // tokenu po cichu); z resend wysyłamy ponownie (nowy link, stary gaśnie).
    const resend = request.data?.resend === true;
    const inviteId = request.data?.inviteId;
    if (inviteId !== undefined && inviteId !== null &&
        (typeof inviteId !== 'string' || !inviteId || inviteId.length > 128 ||
         inviteId.includes('/'))) {
      throw new HttpsError('invalid-argument', 'Nieprawidłowe zaproszenie.',
        { reason: 'not-found' });
    }
    const { emails, invalid, duplicatesRemoved } = core.parseEmailList(request.data?.emails);
    if (emails.length === 0 && invalid.length === 0) {
      throw new HttpsError('invalid-argument', 'Wpisz co najmniej jeden adres e-mail.',
        { reason: 'invalid-email' });
    }
    if (emails.length > core.MAX_PER_SEND) {
      throw new HttpsError('invalid-argument', REASON_PL['too-many'],
        { reason: 'family-full' });
    }

    const nowMs = Date.now();
    const day = core.dayKey(nowMs);
    const roomSnap0 = await roomRef(roomId).get();
    const room0 = assertOwnerRoom(roomSnap0, uid);
    if (inviteId) {
      // Wskazane zaproszenie musi istnieć w tej rodzinie i dotyczyć
      // wysyłanego adresu — inaczej ogólne not-found (bez ujawniania detali).
      const inviteSnap = await roomRef(roomId).collection(INVITES).doc(inviteId).get();
      const inviteEmail = inviteSnap.exists
        ? core.normalizeEmail(inviteSnap.data().email) : null;
      if (!inviteEmail || !emails.includes(inviteEmail)) {
        throw new HttpsError('not-found', 'Nie znaleziono zaproszenia.',
          { reason: 'not-found' });
      }
    }
    const members = await memberEmails(roomId, room0.slotUids);
    const inviterName = core.sanitizeDisplayName(auth.token?.name, 'Głowa rodziny');

    // Transakcja: limity i duplikaty liczone na aktualnym stanie, zapis
    // zaproszeń + indeksów tokenów + liczników atomowo.
    const planned = await db.runTransaction(async tx => {
      const roomSnap = await tx.get(roomRef(roomId));
      const room = assertOwnerRoom(roomSnap, uid);
      const invitesSnap = await tx.get(
        roomRef(roomId).collection(INVITES).where('status', '==', 'pending').limit(20));
      const pendingByEmail = new Map();
      const pendingDocs = new Map();
      for (const doc of invitesSnap.docs) {
        const data = doc.data();
        if (!data.email || core.isExpired(millis(data.expiresAt), nowMs)) continue;
        pendingByEmail.set(data.email, {
          lastSentAtMs: millis(data.lastSentAt),
          deliveryStatus: data.deliveryStatus || null,
          expiresAtMs: millis(data.expiresAt),
        });
        pendingDocs.set(data.email, { id: doc.id, ...data });
      }
      const dailyRef = roomRef(roomId).collection(DAILY).doc(day);
      const globalRef = db.collection(GLOBAL_LIMITS).doc(day);
      const [dailySnap, globalSnap] = await Promise.all([tx.get(dailyRef), tx.get(globalRef)]);
      const sentToday = dailySnap.exists ? (dailySnap.data().count || 0) : 0;
      const globalSentToday = globalSnap.exists ? (globalSnap.data().count || 0) : 0;

      const planArgs = {
        ownerEmail: auth.token?.email, memberEmails: members,
        pendingByEmail, occupiedSlots: room.slotUids.length,
        sentToday, globalSentToday, nowMs,
      };
      let plan = core.planInvites({ emails, ...planArgs });
      const isAlreadyInvited = item => !resend && pendingByEmail.has(item.email) &&
        (item.action === 'resend' ||
         ['resend-cooldown', 'daily-limit', 'global-daily-limit'].includes(item.reason));
      if (plan.some(isAlreadyInvited)) {
        // Aktywne zaproszenie bez flagi resend: wynik already-invited
        // (odstęp ponownej wysyłki i limity dotyczą dopiero resend).
        // Plan liczymy jeszcze raz bez tych adresów, żeby limity dzienne
        // i miejsca dla pozostałych adresów zgadzały się co do sztuki.
        const alreadyInvited = new Set(plan.filter(isAlreadyInvited).map(item => item.email));
        const replanned = new Map(core.planInvites({
          emails: emails.filter(email => !alreadyInvited.has(email)), ...planArgs,
        }).map(item => [item.email, item]));
        plan = emails.map(email => (alreadyInvited.has(email)
          ? { email, action: 'reject', reason: 'already-invited' }
          : replanned.get(email)));
      }

      const toSend = [];
      let queued = 0;
      for (const item of plan) {
        if (item.action === 'reject') continue;
        const token = core.generateToken();
        const tokenHash = core.hashToken(token);
        const expiresAtMs = core.inviteExpiryMs(nowMs);
        const existing = pendingDocs.get(item.email);
        const inviteRef = existing
          ? roomRef(roomId).collection(INVITES).doc(existing.id)
          : roomRef(roomId).collection(INVITES).doc();
        // Ponowna wysyłka unieważnia stary link: kasujemy stary indeks tokenu.
        if (existing?.tokenHash && existing.tokenHash !== tokenHash) {
          tx.delete(db.collection(TOKENS).doc(existing.tokenHash));
        }
        tx.set(inviteRef, {
          email: item.email,
          emailHash: core.hashEmail(item.email),
          tokenHash,
          status: 'pending',
          deliveryStatus: emailEnabled() ? 'queued' : 'mock',
          createdAt: existing?.createdAt || ts(nowMs),
          updatedAt: ts(nowMs),
          lastSentAt: ts(nowMs),
          expiresAt: ts(expiresAtMs),
          resendCount: existing ? (existing.resendCount || 0) + 1 : 0,
          invitedByUid: uid,
          invitedByName: inviterName,
          familyName: core.sanitizeDisplayName(room.name, 'Rodzina Christian Culture'),
          acceptedUid: null,
          acceptedAt: null,
          terminalAt: null,
          emailScrubbedAt: null,
        });
        tx.set(db.collection(TOKENS).doc(tokenHash), {
          roomId, inviteId: inviteRef.id, createdAt: ts(nowMs), expiresAt: ts(expiresAtMs),
        });
        queued += 1;
        toSend.push({ ...item, inviteId: inviteRef.id, token, tokenHash, expiresAtMs });
      }
      if (queued > 0) {
        tx.set(dailyRef, { count: FieldValue.increment(queued), updatedAt: ts(nowMs) }, { merge: true });
        tx.set(globalRef, { count: FieldValue.increment(queued), updatedAt: ts(nowMs) }, { merge: true });
      }
      const newInvites = toSend.filter(item => item.action === 'create').length;
      return {
        plan, toSend, sentToday: sentToday + queued,
        // Wolne miejsca po tej partii — interfejs pokazuje je przy family-full.
        freeSlots: Math.max(0,
          core.MAX_MEMBERS - room.slotUids.length - pendingByEmail.size - newInvites),
        pendingExpiresAt: Object.fromEntries(
          [...pendingByEmail].map(([email, p]) => [email, p.expiresAtMs])),
      };
    });

    // Wysyłka poza transakcją. Mock (flaga wyłączona) = zero e-maili.
    const delivery = new Map();
    for (const item of planned.toSend) {
      if (!emailEnabled()) { delivery.set(item.email, 'mock'); continue; }
      const inviteUrl = `${core.INVITE_BASE_URL}?zaproszenie=${item.token}`;
      const mail = core.buildInviteEmail({
        inviterName, familyName: room0.name, inviteUrl, expiresAtMs: item.expiresAtMs,
      });
      try {
        await sendViaResend({
          to: item.email, ...mail,
          idempotencyKey: `family-invite-${item.inviteId}-${item.tokenHash.slice(0, 16)}`,
        });
        delivery.set(item.email, 'sent');
        await roomRef(roomId).collection(INVITES).doc(item.inviteId)
          .update({ deliveryStatus: 'sent', sentAt: ts(Date.now()) });
      } catch (error) {
        // Bez adresu i tokenu w logach — tylko status i nazwa błędu Resend.
        logger.warn('family invite delivery failed', {
          status: error.status || null, resendName: error.resendName || null,
        });
        const bounced = error.status === 422;
        delivery.set(item.email,
          bounced ? 'bounced' : (error.status === 429 ? 'rate-limited' : 'failed'));
        const inviteRef = roomRef(roomId).collection(INVITES).doc(item.inviteId);
        if (bounced) {
          // Adres odrzucony: zwalniamy miejsce i unieważniamy link.
          await db.runTransaction(async tx => {
            tx.update(inviteRef, {
              status: 'bounced', deliveryStatus: 'bounced', terminalAt: ts(Date.now()),
            });
            tx.delete(db.collection(TOKENS).doc(item.tokenHash));
          });
        } else {
          await inviteRef.update({ deliveryStatus: 'failed' });
        }
      }
    }

    // Wyniki per adres w kontrakcie UI: { email, status, reason?, expiresAt?,
    // freeSlots? }. Nieudana dostawa to nie „sent” — interfejs ma pokazać
    // błąd, a zaproszenie zostaje pending do ponownej wysyłki bez odstępu.
    const sentByEmail = new Map(planned.toSend.map(item => [item.email, item]));
    const results = [
      ...invalid.map(email => ({
        email, status: 'rejected', reason: 'invalid-email', message: REASON_PL['invalid-email'],
      })),
      ...planned.plan.map(item => {
        if (item.action === 'reject') {
          const reason = uiReason(item.reason);
          const pendingExpiresAt = planned.pendingExpiresAt[item.email];
          return {
            email: item.email, status: 'rejected', reason,
            message: REASON_PL[reason],
            ...(['already-invited', 'resend-too-soon'].includes(reason) &&
                Number.isFinite(pendingExpiresAt)
              ? { expiresAt: pendingExpiresAt } : {}),
            ...(reason === 'family-full' ? { freeSlots: planned.freeSlots } : {}),
          };
        }
        const sent = sentByEmail.get(item.email);
        const delivered = delivery.get(item.email);
        if (delivered === 'bounced' || delivered === 'failed' ||
            delivered === 'rate-limited') {
          const reason = delivered === 'rate-limited' ? 'rate-limited' : 'bounced';
          return {
            email: item.email,
            status: delivered === 'bounced' ? 'bounced' : 'rejected',
            reason, delivery: delivered, inviteId: sent.inviteId,
            expiresAt: sent.expiresAtMs, message: REASON_PL[reason],
          };
        }
        return {
          email: item.email, status: 'sent', delivery: delivered,
          resent: item.action === 'resend', inviteId: sent.inviteId,
          expiresAt: sent.expiresAtMs, message: 'Zaproszenie wysłane.',
        };
      }),
    ];
    if (resend && results.length === 1 && results[0].status !== 'sent') {
      // Ponowna wysyłka z listy zaproszeń: interfejs nie czyta results,
      // tylko łapie błąd — odrzucenie musi więc być HttpsError z details.
      const [result] = results;
      throw new HttpsError(codeForReason(result.reason),
        result.message || REASON_PL[result.reason],
        {
          reason: result.reason, email: result.email,
          ...(Number.isFinite(result.expiresAt) ? { expiresAt: result.expiresAt } : {}),
          ...(typeof result.freeSlots === 'number' ? { freeSlots: result.freeSlots } : {}),
        });
    }
    return { results, duplicatesRemoved, sentToday: planned.sentToday, emailEnabled: emailEnabled() };
  });

// ---------------------------------------------------------- getInvitePreview
// Bez logowania: karta zaproszenia przed zalogowaniem. Zwraca wyłącznie
// imię zapraszającego, nazwę rodziny, termin i zamaskowany adres.
// Best-effort limit wywołań na IP (pamięć instancji) przeciw zgadywaniu tokenów.
const previewHits = new Map();
function previewRateLimited(ip, nowMs) {
  const windowMs = 10 * 60 * 1000;
  const hits = (previewHits.get(ip) || []).filter(t => nowMs - t < windowMs);
  hits.push(nowMs);
  previewHits.set(ip, hits);
  if (previewHits.size > 5000) previewHits.clear();
  return hits.length > 30;
}

const getInvitePreview = onCall({ region: REGION, maxInstances: 10 }, async request => {
  const token = request.data?.token;
  if (!core.isTokenFormat(token)) {
    throw new HttpsError('invalid-argument',
      'To zaproszenie nie jest już aktywne. Poproś o nowe zaproszenie.',
      { reason: 'not-found' });
  }
  const ip = request.rawRequest?.ip || 'unknown';
  if (previewRateLimited(ip, Date.now())) {
    throw new HttpsError('resource-exhausted', 'Za dużo prób. Spróbuj ponownie za chwilę.',
      { reason: 'rate-limited' });
  }
  // Kontrakt UI: { invitedByName, familyName, expiresAt, status, maskedEmail? }.
  // Dla zaproszeń nieaktywnych zwracamy tylko status/reason (+ termin przy
  // wygaśnięciu) — bez imienia, nazwy rodziny i adresu.
  const inactive = (status, expiresAtMs) => ({
    status, reason: status,
    ...(Number.isFinite(expiresAtMs) ? { expiresAt: expiresAtMs } : {}),
  });
  const tokenSnap = await db.collection(TOKENS).doc(core.hashToken(token)).get();
  if (!tokenSnap.exists) return inactive('not-found');
  const { roomId, inviteId } = tokenSnap.data();
  const inviteSnap = await roomRef(roomId).collection(INVITES).doc(inviteId).get();
  if (!inviteSnap.exists) return inactive('not-found');
  const invite = inviteSnap.data();
  const expiresAtMs = millis(invite.expiresAt);
  if (invite.status !== 'pending') {
    return inactive(uiInviteStatus(invite.status),
      invite.status === 'expired' ? expiresAtMs : NaN);
  }
  if (core.isExpired(expiresAtMs, Date.now())) return inactive('expired', expiresAtMs);
  const maskedEmail = core.maskEmail(invite.email);
  return {
    status: 'pending',
    invitedByName: invite.invitedByName || 'Głowa rodziny',
    familyName: invite.familyName || 'Rodzina Christian Culture',
    expiresAt: expiresAtMs,
    ...(maskedEmail ? { maskedEmail } : {}),
  };
});

// --------------------------------------------------------- acceptFamilyInvite
const acceptFamilyInvite = onCall({ region: REGION, maxInstances: 10 }, async request => {
  const auth = requireUser(request);
  const uid = auth.uid;
  const token = request.data?.token;
  if (!core.isTokenFormat(token)) {
    throw new HttpsError('invalid-argument',
      'To zaproszenie nie jest już aktywne. Poproś o nowe zaproszenie.',
      { reason: 'not-found' });
  }
  const tokenHash = core.hashToken(token);
  const nowMs = Date.now();

  return db.runTransaction(async tx => {
    const tokenSnap = await tx.get(db.collection(TOKENS).doc(tokenHash));
    if (!tokenSnap.exists) {
      throw new HttpsError('not-found',
        'To zaproszenie nie jest już aktywne. Poproś o nowe zaproszenie.',
        { reason: 'not-found' });
    }
    const { roomId, inviteId } = tokenSnap.data();
    const inviteRef = roomRef(roomId).collection(INVITES).doc(inviteId);
    const memberRef = roomRef(roomId).collection(MEMBERS).doc(uid);
    const kidsRef = db.collection('kids_pilot').doc('config');
    const [inviteSnap, roomSnap, memberSnap, kidsSnap] = await Promise.all([
      tx.get(inviteRef), tx.get(roomRef(roomId)), tx.get(memberRef), tx.get(kidsRef),
    ]);
    if (!inviteSnap.exists || !roomSnap.exists) {
      throw new HttpsError('not-found',
        'To zaproszenie nie jest już aktywne. Poproś o nowe zaproszenie.',
        { reason: 'not-found' });
    }
    const invite = inviteSnap.data();
    const room = roomSnap.data();
    if (room.status !== 'active' || !Array.isArray(room.slotUids)) {
      throw new HttpsError('failed-precondition', 'Ta rodzina nie jest aktywna.',
        { reason: 'revoked' });
    }
    const alreadyMember = memberSnap.exists && memberSnap.data().state === 'accepted' &&
      room.slotUids.includes(uid);
    const verdict = core.evaluateAccept({
      inviteStatus: invite.status,
      expiresAtMs: millis(invite.expiresAt),
      invitedEmail: invite.email,
      accountEmail: auth.token?.email,
      emailVerified: auth.token?.email_verified === true,
      alreadyMember,
      occupiedSlots: room.slotUids.length,
      nowMs,
    });
    if (!verdict.ok) {
      // Mapowanie powodów core na kontrakt UI. Stan dokumentu rozróżnia
      // expired/bounced, które core zgłasza wspólnie jako not-active.
      // Adres zaproszenia podajemy wyłącznie zamaskowany — wywołujący
      // może być zalogowany innym kontem niż zaproszone.
      const expiresAtMs = millis(invite.expiresAt);
      const byStatus = { expired: 'expired', bounced: 'bounced' }[invite.status];
      const reason = verdict.reason === 'not-active' && byStatus
        ? byStatus : uiReason(verdict.reason);
      const messages = {
        used: REASON_PL.used,
        revoked: REASON_PL.revoked,
        'not-found': REASON_PL['not-found'],
        expired: REASON_PL.expired,
        bounced: REASON_PL.bounced,
        'email-mismatch': verdict.reason === 'email-unverified'
          ? 'Adres konta Google nie jest zweryfikowany.'
          : `Zaproszenie wysłano na adres ${core.maskEmail(invite.email) || 'inny adres'}. ` +
            'Zaloguj się właściwym kontem albo poproś o zaproszenie na ten adres.',
        'family-full': 'Rodzina ma już komplet 8 osób. Porozmawiaj z głową rodziny.',
      };
      throw new HttpsError(codeForReason(reason), messages[reason] || messages['not-found'], {
        reason,
        ...(reason === 'expired' && Number.isFinite(expiresAtMs)
          ? { expiresAt: expiresAtMs } : {}),
        ...(reason === 'email-mismatch'
          ? {
              invitedEmail: core.maskEmail(invite.email),
              currentEmail: auth.token?.email || null,
            }
          : {}),
        ...(reason === 'family-full'
          ? { freeSlots: Math.max(0, core.MAX_MEMBERS - room.slotUids.length) } : {}),
      });
    }

    // Bramka Kids: dziecko może dołączyć tylko do rodziny złożonej
    // wyłącznie z zatwierdzonych kontaktów (jak w regułach Firestore).
    if (kidsSnap.exists) {
      const kids = kidsSnap.data();
      const slotsAfter = [...new Set([...room.slotUids, uid])];
      if (kids.childUid && slotsAfter.includes(kids.childUid)) {
        const contacts = Array.isArray(kids.contacts) ? kids.contacts : [];
        const safe = slotsAfter.every(s => s === kids.childUid || contacts.includes(s));
        if (!safe || kids.enabled !== true || kids.revoked === true) {
          // Celowo ogólny powód: interfejs nie ma ujawniać reguły bramki.
          throw new HttpsError('permission-denied',
            'To konto nie może dołączyć do tej rodziny.', { reason: 'not-found' });
        }
      }
    }

    if (!alreadyMember) {
      const old = memberSnap.exists ? memberSnap.data() : null;
      tx.update(roomRef(roomId), {
        slotUids: [...new Set([...room.slotUids, uid])], updatedAt: ts(nowMs),
      });
      tx.set(memberRef, {
        roomId, uid, invitedBy: invite.invitedByUid, state: 'accepted',
        // revision <= 3, aby dokument pozostał zgodny z regułami klienta.
        revision: Math.min((old?.revision || 0) + 1, 3),
        createdAt: old?.createdAt || ts(nowMs),
        updatedAt: ts(nowMs),
        expiresAt: ts(nowMs + 3650 * 24 * 60 * 60 * 1000),
      });
    }
    tx.update(inviteRef, {
      status: 'accepted', acceptedUid: uid, acceptedAt: ts(nowMs), terminalAt: ts(nowMs),
    });
    tx.delete(db.collection(TOKENS).doc(tokenHash)); // token jednorazowy
    // Kontrakt UI: { roomId, familyName }. Już-członek to sukces ze
    // statusem already-member (interfejs otwiera wtedy planer tej rodziny
    // po roomId), a nie błąd — zaproszenie i tak zużywamy jednorazowo.
    return {
      status: alreadyMember ? 'already-member' : 'accepted',
      ...(alreadyMember ? { reason: 'already-member' } : {}),
      roomId, familyName: invite.familyName || room.name || null,
    };
  });
});

// --------------------------------------------------------- revokeFamilyInvite
const revokeFamilyInvite = onCall({ region: REGION, maxInstances: 10 }, async request => {
  const auth = requireUser(request);
  const roomId = requireRoomId(request.data?.roomId, auth.uid);
  const inviteId = request.data?.inviteId;
  if (typeof inviteId !== 'string' || !inviteId || inviteId.length > 128 || inviteId.includes('/')) {
    throw new HttpsError('invalid-argument', 'Nieprawidłowe zaproszenie.',
      { reason: 'not-found' });
  }
  const nowMs = Date.now();
  return db.runTransaction(async tx => {
    const roomSnap = await tx.get(roomRef(roomId));
    assertOwnerRoom(roomSnap, auth.uid);
    const inviteRef = roomRef(roomId).collection(INVITES).doc(inviteId);
    const inviteSnap = await tx.get(inviteRef);
    if (!inviteSnap.exists) {
      throw new HttpsError('not-found', 'Nie znaleziono zaproszenia.',
        { reason: 'not-found' });
    }
    const invite = inviteSnap.data();
    if (!core.canRevoke(invite.status)) {
      const status = uiInviteStatus(invite.status);
      return { status, reason: status };
    }
    tx.update(inviteRef, { status: 'revoked', terminalAt: ts(nowMs), updatedAt: ts(nowMs) });
    if (invite.tokenHash) tx.delete(db.collection(TOKENS).doc(invite.tokenHash));
    return { status: 'revoked' };
  });
});

// --------------------------------------------------------- removeFamilyMember
const removeFamilyMember = onCall({ region: REGION, maxInstances: 10 }, async request => {
  const auth = requireUser(request);
  const roomId = requireRoomId(request.data?.roomId, auth.uid);
  const memberUid = request.data?.memberUid;
  if (typeof memberUid !== 'string' || !memberUid || memberUid.length > 128 ||
      /[\u0000-\u001f/]/.test(memberUid)) {
    throw new HttpsError('invalid-argument', 'Nieprawidłowy członek rodziny.',
      { reason: 'not-found' });
  }
  if (memberUid === auth.uid) {
    throw new HttpsError('invalid-argument',
      'Głowa rodziny nie może usunąć samej siebie.', { reason: 'already-member' });
  }
  const nowMs = Date.now();
  return db.runTransaction(async tx => {
    const roomSnap = await tx.get(roomRef(roomId));
    const room = assertOwnerRoom(roomSnap, auth.uid);
    const memberRef = roomRef(roomId).collection(MEMBERS).doc(memberUid);
    const memberSnap = await tx.get(memberRef);
    if (!memberSnap.exists || memberSnap.data().state !== 'accepted') {
      throw new HttpsError('not-found', 'Ta osoba nie jest członkiem rodziny.',
        { reason: 'not-found' });
    }
    // Dostęp znika od razu (slot + członkostwo); wpisy w planerze zostają —
    // to dane rodziny (decyzja Czarka). planner_sections celowo nietknięte.
    tx.update(roomRef(roomId), {
      slotUids: room.slotUids.filter(x => x !== memberUid), updatedAt: ts(nowMs),
    });
    tx.update(memberRef, { state: 'revoked', updatedAt: ts(nowMs) });
    return { status: 'removed' };
  });
});

// --------------------------------------------------- zadanie porządkowe (cron)
// Raz dziennie: wygaszanie zaproszeń, kasowanie adresów po 30 dniach
// od stanu końcowego, czyszczenie indeksów tokenów i starych liczników.
const cleanupFamilyInvites = onSchedule(
  { region: REGION, schedule: '15 3 * * *', timeZone: 'Europe/Warsaw', maxInstances: 1 },
  async () => {
    const nowMs = Date.now();
    let expired = 0;
    let scrubbed = 0;

    const pendingSnap = await db.collectionGroup(INVITES)
      .where('status', '==', 'pending').where('expiresAt', '<=', ts(nowMs)).limit(400).get();
    if (!pendingSnap.empty) {
      const batch = db.batch();
      for (const doc of pendingSnap.docs) {
        batch.update(doc.ref, { status: 'expired', terminalAt: ts(nowMs), updatedAt: ts(nowMs) });
        if (doc.data().tokenHash) batch.delete(db.collection(TOKENS).doc(doc.data().tokenHash));
        expired += 1;
      }
      await batch.commit();
    }

    const scrubBefore = ts(nowMs - core.RETENTION_MS);
    for (const status of ['expired', 'revoked', 'accepted', 'bounced']) {
      const snap = await db.collectionGroup(INVITES)
        .where('status', '==', status).where('terminalAt', '<=', scrubBefore).limit(400).get();
      const due = snap.docs.filter(doc => core.scrubDue({
        status, terminalAtMs: millis(doc.data().terminalAt),
        expiresAtMs: millis(doc.data().expiresAt), hasEmail: Boolean(doc.data().email),
      }, nowMs));
      if (due.length === 0) continue;
      const batch = db.batch();
      for (const doc of due) {
        batch.update(doc.ref, {
          email: FieldValue.delete(), emailHash: FieldValue.delete(),
          emailScrubbedAt: ts(nowMs),
        });
        scrubbed += 1;
      }
      await batch.commit();
    }

    const staleTokens = await db.collection(TOKENS)
      .where('expiresAt', '<=', ts(nowMs)).limit(400).get();
    if (!staleTokens.empty) {
      const batch = db.batch();
      staleTokens.docs.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
    }

    logger.info('family invites cleanup', { expired, scrubbed });
  });

module.exports = {
  sendFamilyInvites, getInvitePreview, acceptFamilyInvite,
  revokeFamilyInvite, removeFamilyMember, cleanupFamilyInvites,
};
