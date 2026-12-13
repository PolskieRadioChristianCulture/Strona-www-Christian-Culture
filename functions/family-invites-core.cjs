'use strict';
/**
 * Rodzina Christian Culture — zaproszenia e-mail (etap B): czysta logika.
 *
 * Bez zależności od Firebase/Resend, dzięki czemu testy jednostkowe działają
 * samym `node --test`, bez emulatora i bez sieci. Funkcje serwerowe
 * (family-invites.js) używają tych reguł wewnątrz transakcji Firestore.
 *
 * Decyzje Czarka (2026-12-13): Resend Free, nadawca rodzina@polskieradio.cc,
 * jedna osoba może należeć do dwóch rodzin, wpisy usuniętego członka zostają,
 * adresy kasowane 30 dni po wygaśnięciu, limit 20 zaproszeń/dzień/rodzina,
 * limit 8 członków, token jednorazowy 7 dni przypisany do adresu e-mail.
 */
const crypto = require('node:crypto');

const MAX_MEMBERS = 8;               // miejsc w rodzinie, łącznie z głową rodziny
const MAX_PER_SEND = 7;              // adresów w jednej wysyłce (8 miejsc - głowa)
const DAILY_LIMIT_PER_FAMILY = 20;   // zaproszeń dziennie na rodzinę (ponowne wysyłki też)
const GLOBAL_DAILY_LIMIT = 100;      // bezpiecznik zgodny z Resend Free (100/dzień)
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 60 * 1000; // min. odstęp ponownej wysyłki na ten sam adres
const RETENTION_MS = 30 * 24 * 60 * 60 * 1000; // kasowanie adresu po stanie końcowym
const SENDER = 'Rodzina Christian Culture <rodzina@polskieradio.cc>';
const INVITE_BASE_URL = 'https://polskieradio.cc/rodzina/';

// ---------------------------------------------------------------- e-mail ---
function normalizeEmail(raw) {
  if (typeof raw !== 'string') return null;
  const email = raw.trim().toLowerCase();
  return email.length > 0 && email.length <= 254 ? email : null;
}

function isValidEmail(email) {
  if (typeof email !== 'string' || email.length > 254) return false;
  // Świadomie konserwatywna walidacja: jedna małpa, kropka w domenie,
  // brak spacji i znaków sterujących. Ostateczną weryfikacją jest dostarczenie.
  return /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\.,;:"']+\.[a-z]{2,}$/i.test(email) &&
    !email.includes('..') && !email.startsWith('.') && !email.split('@')[0].endsWith('.');
}

/**
 * Przyjmuje tekst „a@x.pl, b@y.pl" albo tablicę adresów.
 * Zwraca unikalne poprawne adresy (małe litery), listę odrzuconych
 * i liczbę usuniętych duplikatów.
 */
function parseEmailList(input) {
  const parts = Array.isArray(input)
    ? input
    : (typeof input === 'string' ? input.split(/[,;\s]+/) : []);
  const emails = [];
  const invalid = [];
  const seen = new Set();
  let duplicatesRemoved = 0;
  for (const part of parts) {
    if (typeof part !== 'string' || part.trim() === '') continue;
    const email = normalizeEmail(part);
    if (!email || !isValidEmail(email)) { invalid.push(String(part).trim()); continue; }
    if (seen.has(email)) { duplicatesRemoved += 1; continue; }
    seen.add(email);
    emails.push(email);
  }
  return { emails, invalid, duplicatesRemoved };
}

function maskEmail(email) {
  const normalized = normalizeEmail(email);
  if (!normalized || !normalized.includes('@')) return null;
  const [local, domain] = normalized.split('@');
  return `${local.slice(0, 1)}***@${domain}`;
}

// ----------------------------------------------------------------- token ---
function generateToken(randomBytes = crypto.randomBytes) {
  // 32 bajty losowe -> 43 znaki base64url. Jawny token istnieje tylko
  // w pamięci funkcji i w linku e-maila; w bazie trzymamy wyłącznie skrót.
  return randomBytes(32).toString('base64url');
}

function isTokenFormat(token) {
  return typeof token === 'string' && /^[A-Za-z0-9_-]{40,64}$/.test(token);
}

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token), 'utf8').digest('hex');
}

function hashEmail(email) {
  return crypto.createHash('sha256').update(normalizeEmail(email) || '', 'utf8').digest('hex');
}

function inviteExpiryMs(nowMs) { return nowMs + TOKEN_TTL_MS; }
function isExpired(expiresAtMs, nowMs) {
  return !Number.isFinite(expiresAtMs) || expiresAtMs <= nowMs;
}

// ----------------------------------------------------------------- limity ---
/** Klucz dnia kalendarzowego w strefie Europe/Warsaw, np. „2026-12-13”. */
function dayKey(nowMs) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date(nowMs));
  const get = type => parts.find(p => p.type === type).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/**
 * Plan wysyłki dla jednej partii adresów. Czysta funkcja — transakcja
 * w family-invites.js dostarcza aktualny stan i zapisuje wynik.
 *
 * occupiedSlots: zajęte miejsca (slotUids: głowa + zaakceptowani
 *   + zaproszeni po UID w istniejącej mechanice Luminy).
 * pendingByEmail: Map adres -> { lastSentAtMs, deliveryStatus } aktywnych
 *   zaproszeń e-mail (status pending, niewygasłe). Zajmują miejsca.
 * memberEmails: adresy osób już będących członkami (accepted).
 * sentToday / globalSentToday: liczniki dzienne (rodzina / całość).
 *
 * Wynik per adres: { email, action: 'create'|'resend'|'reject', reason? }.
 * Ponowna wysyłka (resend) rotuje token, nie zajmuje nowego miejsca,
 * ale liczy się do limitów dziennych i podlega odstępowi 1 h
 * (chyba że poprzednia dostawa się nie udała).
 */
function planInvites({
  emails, ownerEmail, memberEmails = [], pendingByEmail = new Map(),
  occupiedSlots = 1, sentToday = 0, globalSentToday = 0, nowMs = Date.now(),
}) {
  const owner = normalizeEmail(ownerEmail);
  const members = new Set(memberEmails.map(normalizeEmail).filter(Boolean));
  let freeSlots = MAX_MEMBERS - occupiedSlots - pendingByEmail.size;
  let familyBudget = DAILY_LIMIT_PER_FAMILY - sentToday;
  let globalBudget = GLOBAL_DAILY_LIMIT - globalSentToday;
  const results = [];

  for (const email of emails) {
    const reject = reason => results.push({ email, action: 'reject', reason });
    if (!isValidEmail(email)) { reject('invalid-email'); continue; }
    if (owner && email === owner) { reject('own-email'); continue; }
    if (members.has(email)) { reject('already-member'); continue; }

    const pending = pendingByEmail.get(email);
    if (pending && pending.deliveryStatus !== 'failed' && pending.deliveryStatus !== 'bounced' &&
        Number.isFinite(pending.lastSentAtMs) &&
        nowMs - pending.lastSentAtMs < RESEND_COOLDOWN_MS) {
      reject('resend-cooldown'); continue;
    }
    if (!pending && freeSlots <= 0) { reject('room-full'); continue; }
    if (familyBudget <= 0) { reject('daily-limit'); continue; }
    if (globalBudget <= 0) { reject('global-daily-limit'); continue; }

    if (!pending) freeSlots -= 1;
    familyBudget -= 1;
    globalBudget -= 1;
    results.push({ email, action: pending ? 'resend' : 'create' });
  }
  return results;
}

// -------------------------------------------------------------- akceptacja ---
/**
 * Ocena próby dołączenia. Zwraca { ok, reason } — powody mapowane
 * w interfejsie na ciepłe komunikaty po polsku (etap D).
 * Brak sprawdzenia „czy osoba ma własną rodzinę”: decyzja Czarka pozwala
 * należeć do dwóch rodzin, więc członkostwo w innej rodzinie nie blokuje.
 */
function evaluateAccept({
  inviteStatus, expiresAtMs, invitedEmail, accountEmail, emailVerified,
  alreadyMember = false, occupiedSlots = 1, nowMs = Date.now(),
}) {
  if (inviteStatus === 'accepted') return { ok: false, reason: 'already-used' };
  if (inviteStatus === 'revoked') return { ok: false, reason: 'revoked' };
  if (inviteStatus !== 'pending') return { ok: false, reason: 'not-active' };
  if (isExpired(expiresAtMs, nowMs)) return { ok: false, reason: 'expired' };
  if (emailVerified !== true) return { ok: false, reason: 'email-unverified' };
  if (normalizeEmail(accountEmail) !== normalizeEmail(invitedEmail)) {
    return { ok: false, reason: 'email-mismatch' };
  }
  if (alreadyMember) return { ok: true, reason: 'already-member' };
  if (occupiedSlots >= MAX_MEMBERS) return { ok: false, reason: 'room-full' };
  return { ok: true, reason: 'accepted' };
}

function canRevoke(inviteStatus) { return inviteStatus === 'pending'; }

/** Czy adres zaproszenia nadaje się do skasowania (retencja 30 dni). */
function scrubDue({ status, terminalAtMs, expiresAtMs, hasEmail }, nowMs = Date.now()) {
  if (!hasEmail) return false;
  if (status === 'pending') return false;
  const since = Number.isFinite(terminalAtMs) ? terminalAtMs : expiresAtMs;
  return Number.isFinite(since) && since + RETENTION_MS <= nowMs;
}

// ----------------------------------------------------------------- e-mail ---
function sanitizeDisplayName(name, fallback) {
  const clean = typeof name === 'string'
    ? name.replace(/[\u0000-\u001f<>"']/g, '').trim().slice(0, 80)
    : '';
  return clean || fallback;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function formatPolishDate(ms) {
  return new Intl.DateTimeFormat('pl-PL', {
    timeZone: 'Europe/Warsaw', day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date(ms));
}

/** Treść e-maila zatwierdzona w projekcie (sekcja 1.2). HTML + tekst. */
function buildInviteEmail({ inviterName, familyName, inviteUrl, expiresAtMs }) {
  const inviter = sanitizeDisplayName(inviterName, 'Głowa rodziny');
  const family = sanitizeDisplayName(familyName, 'Rodzina Christian Culture');
  const until = formatPolishDate(expiresAtMs);
  const subject = `${inviter} zaprasza Cię do Rodziny Christian Culture ❤️`;

  const text = [
    'Cześć!',
    '',
    `${inviter} zaprasza Cię do wspólnego planera Rodzina Christian Culture ` +
      `— miejsca, w którym Wasza rodzina może razem układać kalendarz, zadania, ` +
      `zakupy, posiłki i wspólną modlitwę.`,
    '',
    'Wystarczy jedno kliknięcie i zalogowanie kontem Google:',
    inviteUrl,
    '',
    `Zaproszenie jest ważne 7 dni, do ${until}. Jeśli przycisk nie działa, ` +
      'skopiuj ten link do przeglądarki.',
    '',
    'Nie znasz osoby zapraszającej? Po prostu zignoruj tę wiadomość — nic się nie stanie.',
    '',
    'Z błogosławieństwem,',
    'Rodzina Christian Culture · polskieradio.cc/rodzina',
    'wspieramTO · udostępniamTO',
    '',
    `Otrzymujesz tę wiadomość, bo ${inviter} wpisał Twój adres w aplikacji ` +
      `Rodzina Christian Culture (rodzina „${family}”).`,
  ].join('\n');

  const html = `<!doctype html>
<html lang="pl"><body style="margin:0;background:#111;color:#f5f5f5;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="font-size:17px;line-height:1.6">Cześć!</p>
<p style="font-size:17px;line-height:1.6"><strong>${escapeHtml(inviter)}</strong> zaprasza Cię do wspólnego planera
<strong>Rodzina Christian Culture</strong> — miejsca, w którym Wasza rodzina może razem układać
kalendarz, zadania, zakupy, posiłki i wspólną modlitwę.</p>
<p style="font-size:17px;line-height:1.6">Wystarczy jedno kliknięcie i zalogowanie kontem Google:</p>
<p style="text-align:center;margin:28px 0">
<a href="${escapeHtml(inviteUrl)}" style="display:inline-block;background:#ff7a00;color:#111;
font-size:19px;font-weight:bold;text-decoration:none;padding:16px 40px;border-radius:999px">DołączamTO</a></p>
<p style="font-size:15px;line-height:1.6;color:#d8d8d8">Zaproszenie jest ważne 7 dni, do ${escapeHtml(until)}.
Jeśli przycisk nie działa, skopiuj ten link do przeglądarki:<br>
<a href="${escapeHtml(inviteUrl)}" style="color:#ffb066;word-break:break-all">${escapeHtml(inviteUrl)}</a></p>
<p style="font-size:15px;line-height:1.6;color:#d8d8d8">Nie znasz osoby zapraszającej?
Po prostu zignoruj tę wiadomość — nic się nie stanie.</p>
<p style="font-size:15px;line-height:1.6">Z błogosławieństwem,<br>
Rodzina Christian Culture · polskieradio.cc/rodzina<br>wspieramTO · udostępniamTO</p>
<p style="font-size:12px;line-height:1.5;color:#9a9a9a;border-top:1px solid #333;padding-top:14px">
Otrzymujesz tę wiadomość, bo ${escapeHtml(inviter)} wpisał Twój adres w aplikacji
Rodzina Christian Culture (rodzina „${escapeHtml(family)}”).</p>
</div></body></html>`;

  return { subject, html, text };
}

module.exports = {
  MAX_MEMBERS, MAX_PER_SEND, DAILY_LIMIT_PER_FAMILY, GLOBAL_DAILY_LIMIT,
  TOKEN_TTL_MS, RESEND_COOLDOWN_MS, RETENTION_MS, SENDER, INVITE_BASE_URL,
  normalizeEmail, isValidEmail, parseEmailList, maskEmail,
  generateToken, isTokenFormat, hashToken, hashEmail,
  inviteExpiryMs, isExpired, dayKey, planInvites, evaluateAccept,
  canRevoke, scrubDue, sanitizeDisplayName, escapeHtml, formatPolishDate,
  buildInviteEmail,
};
