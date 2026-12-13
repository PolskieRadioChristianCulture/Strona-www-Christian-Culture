// Testy jednostkowe logiki zaproszeń e-mail Rodziny Christian Culture (etap B).
// Czysta logika — bez emulatora, bez sieci, bez prawdziwych e-maili:
//   node --test tests/family-invites-core.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const core = createRequire(import.meta.url)('../functions/family-invites-core.cjs');
const NOW = Date.UTC(2026, 11, 13, 12, 0, 0); // 13 grudnia 2026, 13:00 w Warszawie

test('token: 32 bajty base64url, unikalny, w bazie tylko skrót SHA-256', () => {
  const a = core.generateToken();
  const b = core.generateToken();
  assert.equal(a.length, 43);
  assert.ok(core.isTokenFormat(a));
  assert.notEqual(a, b);
  const hash = core.hashToken(a);
  assert.match(hash, /^[0-9a-f]{64}$/);
  assert.equal(hash, core.hashToken(a));
  assert.notEqual(hash, core.hashToken(b));
  assert.ok(!hash.includes(a));
  assert.equal(core.isTokenFormat('krótki'), false);
  assert.equal(core.isTokenFormat('x'.repeat(43) + '!'), false);
  assert.equal(core.isTokenFormat(null), false);
});

test('termin: zaproszenie ważne dokładnie 7 dni', () => {
  const expires = core.inviteExpiryMs(NOW);
  assert.equal(expires - NOW, 7 * 24 * 60 * 60 * 1000);
  assert.equal(core.isExpired(expires, NOW), false);
  assert.equal(core.isExpired(expires, expires - 1), false);
  assert.equal(core.isExpired(expires, expires), true);
  assert.equal(core.isExpired(NaN, NOW), true);
});

test('adresy: normalizacja, walidacja, duplikaty po przecinku', () => {
  const parsed = core.parseEmailList(' Zona@Gmail.com, syn@gmail.com; zona@gmail.com, nie-adres, a@b ');
  assert.deepEqual(parsed.emails, ['zona@gmail.com', 'syn@gmail.com']);
  assert.equal(parsed.duplicatesRemoved, 1);
  assert.deepEqual(parsed.invalid, ['nie-adres', 'a@b']);
  assert.deepEqual(core.parseEmailList(['A@X.PL', 'a@x.pl']).emails, ['a@x.pl']);
  assert.equal(core.isValidEmail('imie.nazwisko+tag@domena.pl'), true);
  assert.equal(core.isValidEmail('a@@domena.pl'), false);
  assert.equal(core.isValidEmail('a@domena'), false);
  assert.equal(core.maskEmail('zona@gmail.com'), 'z***@gmail.com');
});

const plan = (overrides = {}) => core.planInvites({
  emails: ['a@x.pl'], ownerEmail: 'glowa@x.pl', occupiedSlots: 1, nowMs: NOW, ...overrides,
});

test('limit 8: członkowie + aktywne zaproszenia nie przekraczają 8 miejsc', () => {
  // 1 głowa + 6 oczekujących = 1 wolne miejsce: pierwszy przejdzie, drugi nie.
  const pending = new Map(Array.from({ length: 6 }, (_, i) =>
    [`p${i}@x.pl`, { lastSentAtMs: NOW - 2 * 3600e3, deliveryStatus: 'sent' }]));
  const results = plan({ emails: ['a@x.pl', 'b@x.pl'], pendingByEmail: pending });
  assert.deepEqual(results.map(r => r.action), ['create', 'reject']);
  assert.equal(results[1].reason, 'room-full');
  // Pełna rodzina (8 slotów) nie przyjmuje nowych zaproszeń.
  assert.equal(plan({ occupiedSlots: 8 })[0].reason, 'room-full');
  // Ponowna wysyłka do oczekującego adresu nie zajmuje nowego miejsca.
  const resend = plan({
    emails: ['p0@x.pl'], occupiedSlots: 2, pendingByEmail: pending,
  });
  assert.equal(resend[0].action, 'resend');
});

test('limit 20/dzień/rodzina i globalny bezpiecznik 100/dzień', () => {
  assert.equal(plan({ sentToday: 20 })[0].reason, 'daily-limit');
  const batch = plan({ emails: ['a@x.pl', 'b@x.pl', 'c@x.pl'], sentToday: 19 });
  assert.deepEqual(batch.map(r => r.action), ['create', 'reject', 'reject']);
  assert.equal(plan({ globalSentToday: 100 })[0].reason, 'global-daily-limit');
  // Ponowne wysyłki też liczą się do limitu dziennego.
  const pending = new Map([['a@x.pl', { lastSentAtMs: NOW - 2 * 3600e3, deliveryStatus: 'sent' }]]);
  assert.equal(plan({ sentToday: 20, pendingByEmail: pending })[0].reason, 'daily-limit');
});

test('duplikaty i odrzucenia: własny adres, członek, odstęp ponownej wysyłki', () => {
  assert.equal(plan({ emails: ['glowa@x.pl'] })[0].reason, 'own-email');
  assert.equal(plan({ memberEmails: ['A@X.PL'] })[0].reason, 'already-member');
  const fresh = new Map([['a@x.pl', { lastSentAtMs: NOW - 30 * 60e3, deliveryStatus: 'sent' }]]);
  assert.equal(plan({ pendingByEmail: fresh })[0].reason, 'resend-cooldown');
  const failed = new Map([['a@x.pl', { lastSentAtMs: NOW - 60e3, deliveryStatus: 'failed' }]]);
  assert.equal(plan({ pendingByEmail: failed })[0].action, 'resend'); // po błędzie od razu
  const old = new Map([['a@x.pl', { lastSentAtMs: NOW - 61 * 60e3, deliveryStatus: 'sent' }]]);
  assert.equal(plan({ pendingByEmail: old })[0].action, 'resend');
});

test('akceptacja: token przypisany do zweryfikowanego adresu konta', () => {
  const base = {
    inviteStatus: 'pending', expiresAtMs: NOW + core.TOKEN_TTL_MS,
    invitedEmail: 'zona@gmail.com', accountEmail: 'Zona@Gmail.com',
    emailVerified: true, occupiedSlots: 3, nowMs: NOW,
  };
  assert.deepEqual(core.evaluateAccept(base), { ok: true, reason: 'accepted' });
  assert.equal(core.evaluateAccept({ ...base, accountEmail: 'inny@gmail.com' }).reason, 'email-mismatch');
  assert.equal(core.evaluateAccept({ ...base, emailVerified: false }).reason, 'email-unverified');
  assert.equal(core.evaluateAccept({ ...base, expiresAtMs: NOW - 1 }).reason, 'expired');
  assert.equal(core.evaluateAccept({ ...base, inviteStatus: 'revoked' }).reason, 'revoked');
  assert.equal(core.evaluateAccept({ ...base, inviteStatus: 'accepted' }).reason, 'already-used');
  assert.equal(core.evaluateAccept({ ...base, occupiedSlots: 8 }).reason, 'room-full');
  assert.deepEqual(
    core.evaluateAccept({ ...base, alreadyMember: true, occupiedSlots: 8 }),
    { ok: true, reason: 'already-member' });
  // Osoba z własną rodziną może należeć do drugiej — brak blokady w logice:
  // evaluateAccept nie przyjmuje żadnego parametru o innych rodzinach.
});

test('cofanie tylko aktywnego zaproszenia; retencja adresu 30 dni', () => {
  assert.equal(core.canRevoke('pending'), true);
  for (const s of ['accepted', 'revoked', 'expired', 'bounced']) {
    assert.equal(core.canRevoke(s), false);
  }
  const terminalAtMs = NOW;
  const invite = { status: 'expired', terminalAtMs, expiresAtMs: NOW, hasEmail: true };
  assert.equal(core.scrubDue(invite, NOW + 29 * 86400e3), false);
  assert.equal(core.scrubDue(invite, NOW + 30 * 86400e3), true);
  assert.equal(core.scrubDue({ ...invite, status: 'pending' }, NOW + 90 * 86400e3), false);
  assert.equal(core.scrubDue({ ...invite, hasEmail: false }, NOW + 90 * 86400e3), false);
});

test('klucz dnia liczony w strefie Europe/Warsaw', () => {
  assert.equal(core.dayKey(Date.UTC(2026, 11, 13, 22, 30)), '2026-12-13'); // 23:30 w Warszawie
  assert.equal(core.dayKey(Date.UTC(2026, 11, 13, 23, 30)), '2026-12-14'); // 00:30 następnego dnia
});

test('e-mail: treść z projektu, przycisk DołączamTO, sanityzacja nazw', () => {
  const mail = core.buildInviteEmail({
    inviterName: 'Czarek', familyName: 'Rogowscy',
    inviteUrl: 'https://polskieradio.cc/rodzina/?zaproszenie=TOKEN',
    expiresAtMs: core.inviteExpiryMs(NOW),
  });
  assert.equal(mail.subject, 'Czarek zaprasza Cię do Rodziny Christian Culture ❤️');
  assert.ok(mail.html.includes('DołączamTO'));
  assert.ok(mail.html.includes('wspieramTO · udostępniamTO'));
  assert.ok(mail.text.includes('20 grudnia 2026'));
  assert.ok(mail.text.includes('zignoruj tę wiadomość'));
  assert.equal(core.SENDER, 'Rodzina Christian Culture <rodzina@polskieradio.cc>');

  const evil = core.buildInviteEmail({
    inviterName: '<script>alert(1)</script>', familyName: '"><img src=x>',
    inviteUrl: 'https://polskieradio.cc/rodzina/?zaproszenie=T', expiresAtMs: NOW,
  });
  assert.ok(!evil.html.includes('<script>'));
  assert.ok(!evil.html.includes('<img'));
});
