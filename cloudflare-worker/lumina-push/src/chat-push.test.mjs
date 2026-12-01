// LUMI MESS — Worker: dane push czatu, wzmianki, zbiorcza rozsyłka czatu ogólnego (@007, L0 30.11.2026).
import test from 'node:test';
import assert from 'node:assert/strict';
import { chatData, chatFcmMessage, mentionCandidates, normalizeAvatar, publicBatchData, dispatchPublicChat } from './chat-push.js';

const O = 'https://polskieradio.cc';

test('wiadomość prywatna: data-only, zdjęcie nadawcy, link do /mess, same napisy', () => {
  const d = chatData({ type: 'direct_message', senderId: 'anna', senderName: 'Anna', record: { text: 'Szczęść Boże' }, avatar: normalizeAvatar('avatar_anna.jpg'), messageId: 'm1', sentAt: 7 });
  assert.equal(d.title, 'Anna');
  assert.equal(d.avatar, `${O}/avatar_anna.jpg`);
  assert.ok(d.url.startsWith(`${O}/mess?openChat=anna&messageId=m1`));
  assert.ok(Object.values(d).every((v) => typeof v === 'string'));
  const msg = chatFcmMessage('tok', d);
  assert.equal(msg.notification, undefined, 'bez bloku notification — powiadomienie składa service worker');
  assert.equal(msg.webpush.notification, undefined);
  assert.equal(msg.webpush.headers.Urgency, 'high');
  assert.equal(normalizeAvatar('data:image/png;base64,AA'), null);
  assert.equal(chatData({ type: 'direct_message', senderId: 'x', senderName: 'X', record: { audioUrl: 'a' } }).text, '🎤 Wiadomość głosowa');
});

test('wzmianki: „@Imię Nazwisko” → slug profilu', () => {
  assert.deepEqual(mentionCandidates('@Wioletta Rogowska pomódl się'), ['wioletta', 'wiolettarogowska']);
  assert.deepEqual(mentionCandidates('a@b.pl @wszyscy'), []);
});

test('czat ogólny: paczka wiadomości = licznik i ostatnie linijki', () => {
  const d = publicBatchData([
    { id: 'a', senderId: 'jan', senderName: 'Jan', text: 'Amen', sentAtMs: 1 },
    { id: 'b', senderId: 'ewa', senderName: 'Ewa', text: 'Alleluja', senderAvatar: 'avatar_ewa.jpg', sentAtMs: 2 },
  ]);
  assert.equal(d.count, '2');
  assert.deepEqual(JSON.parse(d.lines), ['Jan: Amen', 'Ewa: Alleluja']);
  assert.equal(d.avatar, `${O}/avatar_ewa.jpg`, 'ikona = ostatni piszący');
  assert.equal(d.messageId, 'b');
  assert.equal(chatFcmMessage('t', d).webpush.headers.Urgency, 'normal');
});

function harness({ messages = [], devices = [], profiles = {}, budget = 38 } = {}) {
  let saved = { data: { afterMs: 0, lastIds: [], fan: null }, revision: 'r0' };
  const sent = [];
  const deps = {
    now: () => 1000,
    state: async () => saved,
    save: async (next, revision) => { assert.equal(revision, saved.revision); saved = { data: next, revision: `r${Number(revision.slice(1)) + 1}` }; return true; },
    newMessages: async (afterMs) => messages.filter((m) => m.sentAtMs >= afterMs),
    tokensPage: async (after, limit) => {
      const start = after ? devices.findIndex((d) => d.name === after) + 1 : 0;
      const rows = devices.slice(start, start + limit);
      return { rows, next: start + limit < devices.length };
    },
    profile: async (slug) => profiles[slug] || null,
    tokensForUid: async (uid) => devices.filter((d) => d.uid === uid).map((d) => d.token),
    send: async (token, data) => { sent.push({ token, data }); return true; },
    budget,
  };
  return { deps, sent, get state() { return saved.data; } };
}

const dev = (i, uid) => ({ name: `docs/LuminaDeviceTokens/d${String(i).padStart(3, '0')}`, token: `t${i}`, uid });

test('rozsyłka: jedna zbiorcza wiadomość na urządzenie, bez autora, bez powtórek', async () => {
  const h = harness({
    messages: [
      { id: 'a', senderAuthUid: 'U1', senderId: 'jan', senderName: 'Jan', text: 'Amen', sentAtMs: 10 },
      { id: 'b', senderAuthUid: 'U1', senderId: 'jan', senderName: 'Jan', text: 'Chwała Panu', sentAtMs: 20 },
    ],
    devices: [dev(1, 'U1'), dev(2, 'U2'), dev(3, 'U3')],
  });
  const r = await dispatchPublicChat(h.deps);
  assert.equal(r.newMessages, 2);
  assert.deepEqual(h.sent.map((s) => s.token), ['t2', 't3'], 'autor nie dostaje powiadomienia o własnych wiadomościach');
  assert.equal(h.sent[0].data.count, '2');
  assert.equal(h.state.afterMs, 20);
  const again = await dispatchPublicChat(h.deps);
  assert.equal(again.newMessages, 0, 'te same wiadomości nie idą drugi raz');
  assert.equal(h.sent.length, 2);
});

test('rozsyłka: dużo urządzeń — kontynuacja w kolejnej minucie (limit darmowego planu)', async () => {
  const devices = Array.from({ length: 70 }, (_, i) => dev(i, `U${i}`));
  const h = harness({ messages: [{ id: 'a', senderAuthUid: 'X', senderId: 'x', senderName: 'X', text: 'Hej', sentAtMs: 5 }], devices });
  const r1 = await dispatchPublicChat(h.deps);
  assert.equal(r1.pending, true);
  const first = h.sent.length;
  assert.ok(first > 20 && first < 40);
  for (let i = 0; i < 5 && h.state.fan; i += 1) await dispatchPublicChat(h.deps);
  assert.equal(h.state.fan, null);
  assert.equal(new Set(h.sent.map((s) => s.token)).size, 70, 'każde urządzenie dokładnie raz');
  assert.equal(h.sent.length, 70);
});

test('rozsyłka: wzmianka „@Imię Nazwisko” daje osobne, głośne powiadomienie wspomnianej osobie', async () => {
  const h = harness({
    messages: [{ id: 'm', senderAuthUid: 'U1', senderId: 'jan', senderName: 'Jan', text: '@Wioletta Rogowska módlmy się', sentAtMs: 3 }],
    devices: [dev(1, 'U1'), dev(2, 'UW')],
    profiles: { wiolettarogowska: { uid: 'UW' } },
  });
  const r = await dispatchPublicChat(h.deps);
  assert.equal(r.mentions, 1);
  const mention = h.sent.find((s) => s.data.type === 'mention');
  assert.equal(mention.token, 't2');
  assert.equal(mention.data.title, 'Jan wspomina o Tobie');
});

test('rozsyłka: tokeny przeglądarki zastąpione przez aplikację są pomijane, kursor idzie dalej', async () => {
  const devices = Array.from({ length: 35 }, (_, i) => ({ ...dev(i, `U${i}`), token: i < 30 ? '' : `t${i}` }));
  const h = harness({ messages: [{ id: 'a', senderAuthUid: 'X', senderId: 'x', senderName: 'X', text: 'Hej', sentAtMs: 5 }], devices });
  for (let i = 0; i < 4 && (i === 0 || h.state.fan); i += 1) await dispatchPublicChat(h.deps);
  assert.equal(h.state.fan, null, 'nie zapętla się na stronie samych pominiętych tokenów');
  assert.deepEqual(h.sent.map((s) => s.token), ['t30', 't31', 't32', 't33', 't34']);
});

test('rozsyłka: konto z aplikacją LUMI MESS — bez drugiego powiadomienia w przeglądarce Androida, komputer zostaje (L0 01.12.2026)', async () => {
  const devices = [
    { ...dev(1, 'UA'), platform: 'android_native' },
    { ...dev(2, 'UA'), platform: 'android' },
    { ...dev(3, 'UA'), platform: 'web' },
    { ...dev(4, 'UB'), platform: 'android' },
  ];
  const h = harness({ messages: [{ id: 'a', senderAuthUid: 'X', senderId: 'x', senderName: 'X', text: 'Hej', sentAtMs: 5 }], devices });
  h.deps.nativeAppUids = async () => ['UA'];
  await dispatchPublicChat(h.deps);
  assert.deepEqual(h.sent.map((s) => s.token), ['t1', 't3', 't4']);
});
