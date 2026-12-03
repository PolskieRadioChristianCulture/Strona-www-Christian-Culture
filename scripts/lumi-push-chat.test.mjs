// LUMI MESS: powiadomienia czatu jak w komunikatorze — zdjęcie nadawcy, licznik, linijki, cichy czat ogólny (@007, L0 30.11.2026).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const fmt = require('../functions/lumina-push-format.js');
await import('../js/cc-push-chat.js');
const chat = globalThis.CCPushChat;
const O = 'https://polskieradio.cc';

test('serwer: zdjęcie nadawcy tylko jako https; data:, logo portalu i puste → szukamy dalej', () => {
  assert.equal(fmt.normalizeAvatar('avatar_cezary_official.jpg'), `${O}/avatar_cezary_official.jpg`);
  assert.equal(fmt.normalizeAvatar('https://lh3.googleusercontent.com/a/x=s96'), 'https://lh3.googleusercontent.com/a/x=s96');
  assert.equal(fmt.normalizeAvatar('data:image/jpeg;base64,AAAA'), null);
  assert.equal(fmt.normalizeAvatar('lumina_icon.jpg'), null);
  assert.equal(fmt.normalizeAvatar('http://example.com/a.jpg'), null);
  assert.equal(fmt.normalizeAvatar(''), null);
});

test('serwer: wzmianki „@slug” i „@Imię Nazwisko” trafiają do sluga profilu', () => {
  assert.deepEqual(fmt.mentionCandidates('@Wioletta Rogowska pomódl się'), ['wioletta', 'wiolettarogowska']);
  assert.deepEqual(fmt.mentionCandidates('hej @cezaryrgowski!'), ['cezaryrgowski']);
  assert.ok(fmt.mentionCandidates('@Łukasz Żółć').includes('lukaszzolc'));
  assert.deepEqual(fmt.mentionCandidates('@wszyscy módlmy się'), []);
  assert.deepEqual(fmt.mentionCandidates('mail a@b.pl'), []);
});

test('serwer: dane push czatu prowadzą do LUMI MESS (/mess), mają tag rozmowy i tylko teksty', () => {
  const dm = fmt.chatPushData({ type: 'direct_message', senderId: 'anna_k', senderName: 'Anna', text: 'Szczęść Boże', messageId: 'm1', sentAt: 5 });
  assert.equal(dm.tag, 'lumina-dm-anna_k');
  assert.ok(dm.url.startsWith(`${O}/mess?openChat=anna_k`));
  assert.equal(dm.title, 'Anna');
  assert.equal(dm.avatar, `${O}/images/push/push-default-192.png`);
  assert.ok(Object.values(dm).every((v) => typeof v === 'string'), 'FCM data przyjmuje tylko napisy');
  const pub = fmt.chatPushData({ type: 'public_chat', senderId: 'x', senderName: 'Jan', text: 'Amen', messageId: 'm2' });
  assert.equal(pub.tag, 'lumina-public-chat');
  assert.ok(pub.url.startsWith(`${O}/mess?room=public&openPublicChat=1`));
  assert.equal(pub.body, 'Jan: Amen');
});

test('telefon: licznik w tytule, polska odmiana, najwyżej 4 ostatnie linijki', () => {
  assert.equal(chat.plNewMessages(1), '1 nowa wiadomość');
  assert.equal(chat.plNewMessages(3), '3 nowe wiadomości');
  assert.equal(chat.plNewMessages(5), '5 nowych wiadomości');
  assert.equal(chat.plNewMessages(12), '12 nowych wiadomości');
  assert.equal(chat.plNewMessages(22), '22 nowe wiadomości');
  let prev = null;
  let n;
  for (let i = 1; i <= 6; i += 1) {
    n = chat.buildChatNotification({ type: 'direct_message', senderId: 'anna', senderName: 'Anna', text: `wiadomość ${i}`, avatar: `${O}/a.jpg` }, prev, 1000 * i, O);
    prev = n.options.data.cc;
  }
  assert.equal(n.title, 'Anna · 6 nowych wiadomości');
  assert.equal(n.options.body, 'wiadomość 3\nwiadomość 4\nwiadomość 5\nwiadomość 6');
  assert.equal(n.options.icon, `${O}/a.jpg`);
  assert.equal(n.options.tag, 'lumina-dm-anna');
  assert.equal(n.options.renotify, true);
  assert.ok(n.options.data.url.startsWith(`${O}/mess?openChat=anna`));
});

test('telefon: czat ogólny zbiorczo i bez dzwonienia przy każdej wiadomości (raz na 10 min)', () => {
  const msg = (t, name) => ({ type: 'public_chat', senderId: name, senderName: name, text: t, avatar: 'data:image/png;base64,AA' });
  const a = chat.buildChatNotification(msg('Amen', 'Jan'), null, 0, O);
  assert.equal(a.title, 'Czat ogólny');
  assert.equal(a.options.silent, false);
  assert.equal(a.options.icon, `${O}/images/push/push-default-192.png`, 'data: nie trafia do ikony');
  const b = chat.buildChatNotification(msg('Alleluja', 'Ewa'), a.options.data.cc, 60_000, O);
  assert.equal(b.title, 'Czat ogólny · 2 nowe wiadomości');
  assert.equal(b.options.silent, true);
  assert.equal(b.options.renotify, false);
  assert.equal(b.options.body, 'Jan: Amen\nEwa: Alleluja');
  const c = chat.buildChatNotification(msg('Chwała', 'Ola'), b.options.data.cc, 11 * 60_000, O);
  assert.equal(c.options.silent, false, 'po 10 minutach znów sygnał');
});

test('telefon: kolejna wiadomość dokłada się do istniejącego powiadomienia tej rozmowy', async () => {
  const shown = [];
  const reg = {
    getNotifications: async ({ tag }) => shown.filter((s) => s.options.tag === tag).slice(-1).map((s) => ({ tag: s.options.tag, data: s.options.data })),
    showNotification: async (title, options) => { shown.push({ title, options }); },
  };
  for (const t of ['Hej', 'Jak się masz?', 'Odezwij się']) {
    await chat.showChatNotification(reg, { type: 'direct_message', senderId: 'ola', senderName: 'Ola', text: t }, 1);
  }
  await chat.showChatNotification(reg, { type: 'direct_message', senderId: 'piotr', senderName: 'Piotr', text: 'Cześć' }, 1);
  assert.equal(shown[2].title, 'Ola · 3 nowe wiadomości');
  assert.equal(shown[3].title, 'Piotr', 'inna rozmowa = osobne powiadomienie');
});

test('wdrożenie: service worker, funkcje i strona używają nowego toru', () => {
  const sw = fs.readFileSync('firebase-messaging-sw.js', 'utf8');
  assert.match(sw, /importScripts\('\/js\/cc-push-chat\.js\?v=\d+_\d+'\)/);
  assert.match(sw, /ccIsChatPush\(data\)\) return self\.CCPushChat\.showChatNotification/);
  assert.match(sw, /targetUrl = `\/mess\?room=public&openPublicChat=1`/);
  const fn = fs.readFileSync('functions/lumina-chat-push-functions.js', 'utf8');
  assert.equal((fn.match(/sendChatDataPush\(/g) || []).length >= 5, true, 'DM, prośba, wzmianka, czat ogólny + definicja');
  assert.doesNotMatch(fn, /lumina\.html\?openChat|lumina\.html\?openPublicChat/);
  assert.match(fs.readFileSync('functions/index.js', 'utf8'), /exports\.onMessageRequestCreated/);
  const page = fs.readFileSync('scripts/lumi-page.mjs', 'utf8');
  assert.match(page, /lumi-standalone\.js\?v=(?:20261130_(?:boot1|etap1|etap2|etap3)|20261203_public_shortcut)/);
  // Start aplikacji: logo aż czat ogólny gotowy; klawiatura zmienia rozmiar strony (bez skakania pola pisania).
  assert.match(page, /interactive-widget=resizes-content/);
  assert.match(page, /id="lumiBoot" role="dialog"/);
  assert.match(page, /get\('room'\) === 'public'\) lumiRoot\.classList\.add\('lumi-booting'\)/);
  assert.ok(fs.existsSync('images/chat/lumi-boot-288.png'));
  const sa = fs.readFileSync('js/lumi-standalone.js', 'utf8');
  assert.match(sa, /h < 470\) rootEl\.classList\.add\('lumi-compact-viewport'\)/, 'histereza trybu kompaktowego');
  assert.match(sa, /finishBootWhenReady\(\)/);
  assert.match(fs.readFileSync('js/lumi-standalone.js', 'utf8'), /lumina-public-chat/);
});

test('telefon: paczka z serwera (czat ogólny co minutę) dodaje się do licznika', () => {
  const first = chat.buildChatNotification({ type: 'public_chat', senderName: 'Ewa', text: 'x', count: '3', lines: JSON.stringify(['Jan: a', 'Ola: b', 'Ewa: c']) }, null, 0, O);
  assert.equal(first.title, 'Czat ogólny · 3 nowe wiadomości');
  assert.equal(first.options.body, 'Jan: a\nOla: b\nEwa: c');
  const next = chat.buildChatNotification({ type: 'public_chat', senderName: 'Piotr', text: 'd', count: '2', lines: JSON.stringify(['Piotr: d', 'Piotr: e']) }, first.options.data.cc, 60_000, O);
  assert.equal(next.title, 'Czat ogólny · 5 nowych wiadomości');
  assert.equal(next.options.body, 'Ola: b\nEwa: c\nPiotr: d\nPiotr: e');
});
