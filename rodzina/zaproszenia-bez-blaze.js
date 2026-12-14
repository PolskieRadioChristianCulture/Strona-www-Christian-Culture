// Rodzina Christian Culture — zaproszenia e-mail BEZ Firebase Blaze.
// Zastępuje wywołania Cloud Functions (httpsCallable) zapisami Firestore
// pod regułami + jednym wywołaniem Workera Cloudflare do wysyłki e-mail.
// Kontrakt wyników i powodów błędów zgodny z zaakceptowanym interfejsem
// (rodzina/index.html, etap D): { results, duplicatesRemoved } oraz
// błędy z .details.reason.
import {
  doc, collection, getDoc, getDocs, query, where, limit,
  writeBatch, serverTimestamp, Timestamp, deleteField, arrayUnion,
} from 'https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js';

const MAX_MEMBERS = 8;
const MAX_PER_SEND = 7;
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const WORKER_SEND_URL = '/api/rodzina-zaproszenia/send';

const err = (reason, message, details = {}) => {
  const e = new Error(message);
  e.details = { reason, ...details };
  return e;
};
const normalizeEmail = (raw) => {
  const email = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  return email && email.length <= 254 ? email : null;
};
const isValidEmail = (email) => /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\.,;:"']+\.[a-z]{2,}$/i
  .test(email || '') && !email.includes('..');
export function parseEmailList(input) {
  const parts = Array.isArray(input) ? input : String(input || '').split(/[,;\s]+/);
  const emails = [], invalid = [], seen = new Set();
  let duplicatesRemoved = 0;
  for (const part of parts) {
    if (!part || !String(part).trim()) continue;
    const email = normalizeEmail(part);
    if (!email || !isValidEmail(email)) { invalid.push(String(part).trim()); continue; }
    if (seen.has(email)) { duplicatesRemoved += 1; continue; }
    seen.add(email); emails.push(email);
  }
  return { emails, invalid, duplicatesRemoved };
}
const maskEmail = (email) => {
  const [local, domain] = String(email).split('@');
  return `${local.slice(0, 1)}***@${domain}`;
};
async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
function generateToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const millis = (v) => (v && typeof v.toMillis === 'function' ? v.toMillis() : NaN);

/**
 * Tworzy zaproszenia (transakcja: limit 8 = sloty + aktywne zaproszenia)
 * i wysyła e-maile przez Worker. Jawny token istnieje tylko tu i w linku.
 */
export async function sendFamilyInvites(db, user, { roomId, emails: input, resend = false, inviteId = null }) {
  const { emails, invalid, duplicatesRemoved } = parseEmailList(input);
  if (emails.length === 0 && invalid.length === 0) {
    throw err('invalid-email', 'Wpisz co najmniej jeden adres e-mail.');
  }
  if (emails.length > MAX_PER_SEND) {
    throw err('family-full', 'Jednorazowo możesz zaprosić najwyżej 7 osób.');
  }
  const nowMs = Date.now();
  const roomRef = doc(db, 'lumina_family_rooms', roomId);
  const invitesCol = collection(roomRef, 'family_invites');

  // UWAGA (naprawa 2026-12-14d): webowe SDK Firestore NIE pozwala na
  // tx.get(query(...)) — Transaction.get przyjmuje tylko DocumentReference
  // i rzuca firestore/invalid-argument, zanim cokolwiek się zapisze.
  // Dlatego odczyty robimy zwykłymi zapytaniami poza transakcją, a zapis
  // każdego zaproszenia jedną paczką writeBatch (zaproszenie + dokument
  // tokenu razem, jak wymagają reguły existsAfter/getAfter).
  let room, pendingByEmail, memberEmails;
  try {
    const roomSnap = await getDoc(roomRef);
    if (!roomSnap.exists()) throw err('not-found', 'Nie znaleziono rodziny.');
    room = roomSnap.data();
    if (room.ownerUid !== user.uid) {
      throw err('not-owner', 'Tylko głowa rodziny może zarządzać zaproszeniami.');
    }
    const pendingSnap = await getDocs(
      query(invitesCol, where('status', '==', 'pending'), limit(20)));
    pendingByEmail = new Map();
    pendingSnap.forEach((d) => {
      const data = d.data();
      if (data.email && millis(data.expiresAt) > nowMs) {
        pendingByEmail.set(data.email, { id: d.id, ...data });
      }
    });
    const membersSnap = await getDocs(query(
      collection(roomRef, 'lumina_family_members'),
      where('state', '==', 'accepted'), limit(MAX_MEMBERS)));
    memberEmails = new Set();
    membersSnap.forEach((d) => { if (d.data().email) memberEmails.add(d.data().email); });
  } catch (e) {
    if (e && e.details && e.details.reason) throw e;
    const code = (e && e.code) || 'unknown';
    throw err('firestore-' + code,
      'Zapis zaproszenia nie powiódł się (kod: ' + code + '). ' +
      'Odśwież stronę i spróbuj ponownie.', { code });
  }

  const results = [
    ...invalid.map((email) => ({
      email, status: 'rejected', reason: 'invalid-email',
      message: 'Adres wygląda na niepełny — sprawdź, czy nie brakuje @ albo końcówki.',
    })),
  ];
  const toSend = [];
  let freeSlots = MAX_MEMBERS - (room.slotUids || []).length - pendingByEmail.size;
  for (const email of emails) {
    const reject = (reason, message, extra = {}) =>
      results.push({ email, status: 'rejected', reason, message, ...extra });
    if (email === normalizeEmail(user.email)) { reject('own-email', 'To Twój adres — jesteś już w rodzinie.'); continue; }
    if (memberEmails.has(email)) { reject('member-email', 'Ta osoba jest już w Twojej rodzinie.'); continue; }
    const pending = pendingByEmail.get(email);
    if (pending && !resend) {
      reject('already-invited', 'Ta osoba ma już aktywne zaproszenie. Możesz wysłać je ponownie.',
        { expiresAt: millis(pending.expiresAt) });
      continue;
    }
    if (pending && inviteId && pending.id !== inviteId) {
      reject('not-found', 'Nie znaleziono zaproszenia.'); continue;
    }
    if (!pending && freeSlots <= 0) {
      reject('family-full',
        'Rodzina ma 8 miejsc i wszystkie są zajęte albo zarezerwowane zaproszeniami.',
        { freeSlots: Math.max(0, freeSlots) });
      continue;
    }
    const token = generateToken();
    const tokenHash = await sha256Hex(token);
    const expiresAtMs = nowMs + TOKEN_TTL_MS - 5 * 60 * 1000;
    const inviteRef = pending ? doc(invitesCol, pending.id) : doc(invitesCol);
    const batch = writeBatch(db);
    if (pending?.tokenHash && pending.tokenHash !== tokenHash) {
      batch.delete(doc(db, 'family_invite_tokens', pending.tokenHash));
    }
    batch.set(inviteRef, {
      email, emailHash: await sha256Hex(email), tokenHash, status: 'pending',
      deliveryStatus: 'queued',
      createdAt: pending?.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(), lastSentAt: serverTimestamp(),
      expiresAt: Timestamp.fromMillis(expiresAtMs),
      resendCount: pending ? (pending.resendCount || 0) + 1 : 0,
      invitedByUid: user.uid,
      invitedByName: (user.displayName || 'Głowa rodziny').slice(0, 80),
      familyName: (room.name || 'Rodzina Christian Culture').slice(0, 80),
      acceptedUid: null, acceptedAt: null, terminalAt: null, emailScrubbedAt: null,
    });
    batch.set(doc(db, 'family_invite_tokens', tokenHash), {
      roomId, inviteId: inviteRef.id, ownerUid: room.ownerUid,
      invitedByName: (user.displayName || 'Głowa rodziny').slice(0, 80),
      familyName: (room.name || 'Rodzina Christian Culture').slice(0, 80),
      maskedEmail: maskEmail(email), status: 'pending',
      createdAt: serverTimestamp(), expiresAt: Timestamp.fromMillis(expiresAtMs),
    });
    try {
      await batch.commit();
    } catch (e) {
      const code = (e && e.code) || 'unknown';
      reject('firestore-' + code,
        'Zapis zaproszenia nie powiódł się (kod: ' + code + '). Odśwież stronę i spróbuj ponownie.',
        { code });
      continue;
    }
    if (!pending) freeSlots -= 1;
    toSend.push({ email, inviteId: inviteRef.id, token, expiresAtMs, resent: Boolean(pending) });
  }

  const idToken = await user.getIdToken();
  for (const item of toSend) {
    const res = await fetch(WORKER_SEND_URL, {
      method: 'POST',
      headers: { authorization: `Bearer ${idToken}`, 'content-type': 'application/json' },
      body: JSON.stringify({ roomId, inviteId: item.inviteId, token: item.token }),
    }).catch(() => null);
    const body = res ? await res.json().catch(() => ({})) : {};
    const inviteRef = doc(invitesCol, item.inviteId);
    if (res?.ok) {
      const batch = writeBatch(db);
      batch.update(inviteRef, {
        deliveryStatus: 'sent', sentAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
      await batch.commit().catch(() => {});
      results.push({
        email: item.email, status: 'sent', resent: item.resent,
        inviteId: item.inviteId, expiresAt: item.expiresAtMs, message: 'Zaproszenie wysłane.',
      });
    } else {
      const reason = body?.error?.reason || 'rate-limited';
      const batch = writeBatch(db);
      if (reason === 'bounced') {
        batch.update(inviteRef, {
          status: 'bounced', deliveryStatus: 'bounced',
          terminalAt: serverTimestamp(), updatedAt: serverTimestamp(),
        });
        batch.delete(doc(db, 'family_invite_tokens', await sha256Hex(item.token)));
      } else {
        batch.update(inviteRef, { deliveryStatus: 'failed', updatedAt: serverTimestamp() });
      }
      await batch.commit().catch(() => {});
      results.push({
        email: item.email, status: reason === 'bounced' ? 'bounced' : 'rejected', reason,
        inviteId: item.inviteId, expiresAt: item.expiresAtMs,
        message: body?.error?.message || 'Nie udało się wysłać zaproszenia.',
      });
    }
  }
  if (resend && results.length === 1 && results[0].status !== 'sent') {
    throw err(results[0].reason, results[0].message, results[0]);
  }
  return { results, duplicatesRemoved };
}

/** Podgląd karty zaproszenia przed logowaniem (dokument po skrócie tokenu). */
export async function getInvitePreview(db, token) {
  if (!/^[A-Za-z0-9_-]{40,64}$/.test(token || '')) return { status: 'not-found', reason: 'not-found' };
  const snap = await getDoc(doc(db, 'family_invite_tokens', await sha256Hex(token)));
  if (!snap.exists()) return { status: 'not-found', reason: 'not-found' };
  const data = snap.data();
  const expiresAt = millis(data.expiresAt);
  if (data.status !== 'pending') return { status: data.status, reason: data.status, expiresAt };
  if (expiresAt <= Date.now()) return { status: 'expired', reason: 'expired', expiresAt };
  return {
    status: 'pending', invitedByName: data.invitedByName, familyName: data.familyName,
    expiresAt, maskedEmail: data.maskedEmail,
  };
}

/** Akceptacja jednym kliknięciem — jedna paczka pod regułami Firestore. */
export async function acceptFamilyInvite(db, user, token) {
  if (!/^[A-Za-z0-9_-]{40,64}$/.test(token || '')) {
    throw err('not-found', 'To zaproszenie nie jest już aktywne. Poproś o nowe zaproszenie.');
  }
  const tokenHash = await sha256Hex(token);
  const tokenRef = doc(db, 'family_invite_tokens', tokenHash);
  const tokenSnap = await getDoc(tokenRef);
  if (!tokenSnap.exists()) {
    throw err('not-found', 'To zaproszenie nie jest już aktywne. Poproś o nowe zaproszenie.');
  }
  const { roomId, inviteId, familyName, maskedEmail, ownerUid } = tokenSnap.data();
  if (!user.emailVerified || normalizeEmail(user.email) === null) {
    throw err('email-mismatch', 'Adres konta Google nie jest zweryfikowany.',
      { invitedEmail: maskedEmail, currentEmail: user.email || null });
  }
  const roomRef = doc(db, 'lumina_family_rooms', roomId);
  const memberRef = doc(roomRef, 'lumina_family_members', user.uid);
  const memberSnap = await getDoc(memberRef);
  const alreadyMember = memberSnap.exists() && memberSnap.data().state === 'accepted';
  const inviteRef = doc(roomRef, 'family_invites', inviteId);
  const batch = writeBatch(db);
  batch.update(inviteRef, {
    status: 'accepted', acceptedUid: user.uid,
    acceptedAt: serverTimestamp(), terminalAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.delete(tokenRef);
  if (!alreadyMember) {
    batch.update(roomRef, {
      slotUids: arrayUnion(user.uid), updatedAt: serverTimestamp(),
    });
    const old = memberSnap.exists() ? memberSnap.data() : null;
    batch.set(memberRef, {
      roomId, uid: user.uid, invitedBy: ownerUid || roomId, state: 'accepted',
      revision: Math.min((old?.revision || 0) + 1, 3),
      createdAt: old?.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
      expiresAt: Timestamp.fromMillis(Date.now() + 3600 * 24 * 60 * 60 * 1000),
      inviteTokenHash: tokenHash, email: normalizeEmail(user.email),
    });
  }
  try {
    await batch.commit();
  } catch (e) {
    // Reguły odrzuciły paczkę: najczęstszy powód to inny adres konta.
    throw err('email-mismatch',
      `Zaproszenie wysłano na adres ${maskedEmail || 'inny adres'}. ` +
      'Zaloguj się właściwym kontem albo poproś o zaproszenie na ten adres.',
      { invitedEmail: maskedEmail, currentEmail: user.email || null });
  }
  return {
    status: alreadyMember ? 'already-member' : 'accepted',
    ...(alreadyMember ? { reason: 'already-member' } : {}),
    roomId, familyName: familyName || null,
  };
}

export async function revokeFamilyInvite(db, user, { roomId, inviteId }) {
  const inviteRef = doc(db, 'lumina_family_rooms', roomId, 'family_invites', inviteId);
  const snap = await getDoc(inviteRef);
  if (!snap.exists()) throw err('not-found', 'Nie znaleziono zaproszenia.');
  const invite = snap.data();
  if (invite.status !== 'pending') return { status: invite.status, reason: invite.status };
  const batch = writeBatch(db);
  batch.update(inviteRef, {
    status: 'revoked', terminalAt: serverTimestamp(), updatedAt: serverTimestamp(),
  });
  if (invite.tokenHash) {
    batch.update(doc(db, 'family_invite_tokens', invite.tokenHash), { status: 'revoked' });
  }
  await batch.commit();
  return { status: 'revoked' };
}

export async function removeFamilyMember(db, user, { roomId, memberUid }) {
  if (memberUid === user.uid) {
    throw err('already-member', 'Głowa rodziny nie może usunąć samej siebie.');
  }
  const roomRef = doc(db, 'lumina_family_rooms', roomId);
  const roomSnap = await getDoc(roomRef);
  if (!roomSnap.exists()) throw err('not-found', 'Nie znaleziono rodziny.');
  const room = roomSnap.data();
  const batch = writeBatch(db);
  batch.update(roomRef, {
    slotUids: room.slotUids.filter((x) => x !== memberUid), updatedAt: serverTimestamp(),
  });
  batch.update(doc(roomRef, 'lumina_family_members', memberUid), {
    state: 'revoked', updatedAt: serverTimestamp(),
  });
  await batch.commit();
  return { status: 'removed' };
}

/** Retencja: kasowanie adresów 30 dni po stanie końcowym (przy otwarciu
 * panelu przez głowę rodziny; reguły pilnują terminu). Zastępuje cron. */
export async function scrubOldInvites(db, roomId) {
  const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const snap = await getDocs(query(
    collection(db, 'lumina_family_rooms', roomId, 'family_invites'), limit(20)));
  const batch = writeBatch(db);
  let scrubbed = 0;
  snap.forEach((d) => {
    const data = d.data();
    const terminal = millis(data.terminalAt) || millis(data.expiresAt);
    if (data.email && data.status !== 'pending' && terminal <= cutoff) {
      batch.update(d.ref, {
        email: deleteField(), emailHash: deleteField(), emailScrubbedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      scrubbed += 1;
    }
  });
  if (scrubbed > 0) await batch.commit().catch(() => {});
  return scrubbed;
}
