// LUMI MESS — wywołania „@” (@007, L0 29.11.2026).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { Window } from 'happy-dom';

const SRC = fs.readFileSync('components/lumi-mentions.js', 'utf8');
const CHAT = fs.readFileSync('components/cc-global-chat-button.js', 'utf8');

function load(win) {
  const ctx = vm.createContext(win || { console });
  vm.runInContext(SRC, ctx);
  return (win || ctx).LumiMentions;
}
const LM = load();

const TARGETS = [
  { type: 'ai', id: 'ai-dla-jezusa', name: 'AI dla Jezusa', aliases: ['AI'], api: 'ai-dla-jezusa' },
  { type: 'ai', id: 'asystentka-1', name: 'Rut', api: 'lumi-chat' },
  { type: 'ai', id: 'asystentka-3', name: 'Noemi', api: 'lumi-chat' },
  { type: 'person', id: 'cezaryrgowski', name: 'Cezary Rogowski' },
  { type: 'person', id: 'wiolettarogowska', name: 'Wioletta Rogowska' },
  { type: 'person', id: 'zofia', name: 'Zofia Dudek' },
  { type: 'person', id: 'pawelmurawski', name: 'Paweł Murawski' },
];

test('@AI dla Jezusa: pełna nazwa wygrywa z krótszym aliasem @AI', () => {
  const m = LM.parseMention('@AI dla Jezusa czym jest łaska?', TARGETS);
  assert.equal(m.target.id, 'ai-dla-jezusa');
  assert.equal(m.rest, 'czym jest łaska?');
  const short = LM.parseMention('@AI pomóż mi', TARGETS);
  assert.equal(short.target.id, 'ai-dla-jezusa');
  assert.equal(short.rest, 'pomóż mi');
});

test('@Noemi i @Wioletta Rogowska — wielkość liter, przecinek, wzmianka w środku zdania', () => {
  assert.equal(LM.parseMention('@noemi, polecisz psalm?', TARGETS).rest, 'polecisz psalm?');
  const w = LM.parseMention('Dzień dobry @Wioletta Rogowska proszę o modlitwę', TARGETS);
  assert.equal(w.target.id, 'wiolettarogowska');
  assert.equal(w.rest, 'Dzień dobry proszę o modlitwę');
});

test('polskie znaki: „@Pawel Murawski” trafia do Paweł Murawski', () => {
  assert.equal(LM.parseMention('@Pawel Murawski cześć', TARGETS).target.id, 'pawelmurawski');
  assert.equal(LM.normalize('Łaska Żółw').length, 'Łaska Żółw'.length);
});

test('bez fałszywych trafień: e-mail, @Noemik, nieznana osoba', () => {
  assert.equal(LM.parseMention('napisz na adres jan@Noemi.pl', TARGETS), null);
  assert.equal(LM.parseMention('@Noemik hej', TARGETS), null);
  assert.equal(LM.parseMention('@Nieznany hej', TARGETS), null);
  assert.equal(LM.parseMention('zwykła wiadomość', TARGETS), null);
});

test('podpowiedzi: AI pierwsze przy pustym zapytaniu, filtr po fragmencie imienia', () => {
  assert.equal(LM.suggest('', TARGETS)[0].type, 'ai');
  assert.deepEqual([...LM.suggest('rog', TARGETS).map((t) => t.id)], ['cezaryrgowski', 'wiolettarogowska']);
  assert.deepEqual([...LM.suggest('wio', TARGETS).map((t) => t.id)], ['wiolettarogowska']);
  assert.deepEqual([...LM.suggest('jez', TARGETS).map((t) => t.id)], ['ai-dla-jezusa']);
});

test('zapytanie przy kursorze', () => {
  assert.deepEqual({ ...LM.mentionQueryAt('Pytanie do @No', 14) }, { start: 11, query: 'No' });
  assert.equal(LM.mentionQueryAt('mail jan@x', 10), null);
  assert.deepEqual({ ...LM.mentionQueryAt('@', 1) }, { start: 0, query: '' });
});

test('wyróżnienie wzmianki jest bezpieczne (brak wstrzyknięcia HTML)', () => {
  const html = LM.highlightHtml('@Noemi <img src=x onerror=alert(1)>', TARGETS);
  assert.match(html, /^<span class="lumi-mention-pill">@Noemi<\/span>/);
  assert.ok(!html.includes('<img'));
});

test('podpowiedzi w polu: lista, strzałki, Enter wstawia „@Imię ” i nie wysyła', async () => {
  const win = new Window({ url: 'https://polskieradio.cc/mess' });
  win.document.body.innerHTML = '<form id="f"><div class="wrap"><textarea id="t"></textarea></div></form>';
  const api = load(win);
  const ta = win.document.getElementById('t');
  let submitted = 0;
  ta.addEventListener('keydown', (e) => { if (e.key === 'Enter') submitted += 1; });
  api.attach(ta, { getTargets: () => TARGETS, container: win.document.getElementById('f') });
  ta.focus();
  ta.value = 'Proszę @wio';
  ta.setSelectionRange(ta.value.length, ta.value.length);
  ta.dispatchEvent(new win.Event('input', { bubbles: true }));
  const pop = win.document.querySelector('.lumi-mention-pop');
  assert.equal(pop.hidden, false);
  const opts = [...pop.querySelectorAll('[role="option"]')];
  assert.equal(opts.length, 1);
  assert.match(opts[0].textContent, /@Wioletta Rogowska/);
  assert.equal(ta.getAttribute('aria-expanded'), 'true');
  ta.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  assert.equal(ta.value, 'Proszę @Wioletta Rogowska ');
  assert.equal(submitted, 0, 'Enter w podpowiedziach nie może wysłać wiadomości');
  assert.equal(pop.hidden, true);
  // Escape zamyka; mysz/dotyk: przycisk 44 px w CSS
  ta.value = '@';
  ta.setSelectionRange(1, 1);
  ta.dispatchEvent(new win.Event('input', { bubbles: true }));
  assert.equal(pop.hidden, false);
  ta.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  assert.equal(pop.hidden, true);
  assert.match(win.document.getElementById('lumiMentionsStyle').textContent, /min-height:44px/);
  await win.happyDOM.abort();
  win.close();
});

test('czat LUMI MESS: wysyłka sprawdza „@” przed trybem, AI dla Jezusa tylko w darmowym trybie auto', () => {
  const submitIdx = CHAT.indexOf("if (handleLumiMention(text)) return;");
  const modeIdx = CHAT.indexOf("if (chatMode === 'assistant') {\n        sendAssistantMessage(text);".replace(/\n/g, CHAT.includes('\r\n') ? '\r\n' : '\n'));
  assert.ok(submitIdx > 0 && modeIdx > submitIdx, 'wzmianka obsłużona przed zwykłą wysyłką');
  assert.match(CHAT, /fetch\('\/api\/ai-dla-jezusa\/v1\/chat'/);
  assert.match(CHAT, /preferredModel: 'auto'/);
  assert.ok(!/X-User-AI-Key/.test(CHAT), 'LUMI MESS nie przekazuje kluczy użytkownika');
  assert.match(CHAT, /const who = entry\.persona \|\| asst;/);
  assert.match(CHAT, /\/components\/lumi-mentions\.js\?v=/);
});
