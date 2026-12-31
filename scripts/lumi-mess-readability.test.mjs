// LUMI MESS na telefonie: czytelność i Pokój Agentów tylko dla Dowódcy (@007, zgłoszenie L0 30.11.2026).
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { Window } from 'happy-dom';
import { renderLumiDashboard } from './lumi-dashboard.mjs';

const source = fs.readFileSync('js/lumi-dashboard.js', 'utf8');
const css = fs.readFileSync('css/lumi-messenger-design.css', 'utf8');
const lumiPage = fs.readFileSync('scripts/lumi-page.mjs', 'utf8');
const windows = [];
after(async () => { for (const w of windows) await w.happyDOM.close(); });

function mount({ user = null, storage = {}, commanderFn = true } = {}) {
  const win = new Window({ url: 'https://polskieradio.cc/mess', settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true, disableIframePageLoading: true } });
  windows.push(win);
  win.document.body.innerHTML = renderLumiDashboard();
  for (const [k, v] of Object.entries(storage)) win.localStorage.setItem(k, v);
  if (commanderFn) win.isUserCommanderAuthorized = () => Boolean(user && user.emailVerified && user.email === 'nazirczarkes@gmail.com');
  win.CCGlobalChat = { getMembers: () => [] };
  win.LuminaDB = {
    getCurrentUser: () => user,
    getFirebaseAuthUser: () => user,
    getCurrentProfile: () => (user ? { uid: user.uid, slug: user.uid } : null),
    subscribeToUserChats: () => () => {},
  };
  const opens = [];
  win.openDirectMessagesModal = (tab) => opens.push(tab);
  vm.runInNewContext(source, { window: win, document: win.document, location: win.location, localStorage: win.localStorage, URL, console, setTimeout: () => 0 });
  win.document.dispatchEvent(new win.Event('DOMContentLoaded'));
  return { win, opens };
}

const SPOOF = { lumina_user_email: 'nazirczarkes@gmail.com', lumina_current_user_slug: 'cezaryrgowski' };

test('Pokój Agentów: inny użytkownik z „podrobioną” pamięcią przeglądarki go nie widzi', () => {
  const { win } = mount({ user: { uid: 'ktos', email: 'ktos@example.com', emailVerified: true }, storage: SPOOF });
  assert.equal(win.document.querySelector('[data-commander-card]'), null);
  assert.ok(win.document.getElementById('lumiOpenCommander').hidden);
  win.document.querySelector('[data-lumi-category="channels"]').click();
  assert.doesNotMatch(win.document.getElementById('lumiConversationCards').textContent, /Pokój Agentów/);
});

test('Pokój Agentów: gość i niezweryfikowany e-mail Dowódcy — brak kafelka', () => {
  assert.equal(mount({ storage: SPOOF }).win.document.querySelector('[data-commander-card]'), null);
  const unverified = mount({ user: { uid: 'x', email: 'nazirczarkes@gmail.com', emailVerified: false }, commanderFn: false });
  assert.equal(unverified.win.document.querySelector('[data-commander-card]'), null);
});

test('Pokój Agentów: Dowódca (zweryfikowane konto) widzi kafelek i wchodzi', () => {
  const { win, opens } = mount({ user: { uid: 'cezaryrgowski', email: 'nazirczarkes@gmail.com', emailVerified: true } });
  const card = win.document.querySelector('[data-commander-card]');
  assert.ok(card);
  card.click();
  assert.deepEqual([...opens], ['commander']);
});

test('czytelność: odznaki i dolne menu min. 11,5 px, ciemne kolory odznak w jasnym motywie, czytelny podtytuł', () => {
  const tail = css.slice(css.indexOf('@007 30.11.2026 czytelność'));
  assert.ok(tail.length > 100, 'blok czytelności w lumi-messenger-design.css');
  assert.match(tail, /\.lumi-card-role\{font-size:11\.5px!important/);
  assert.match(tail, /\.lumi-bottom-navigation :is\(button,a\)\{font-size:11\.5px!important\}/);
  assert.match(tail, /\.lumi-commander-card \.lumi-card-role\{color:#6B4E0E!important/);
  assert.match(tail, /\.lumi-family-card \.lumi-card-role\{color:#065F46!important/);
  assert.match(tail, /#directMessagesModal#directMessagesModal#directMessagesModal \.chat-header-sub,/);
  assert.match(tail, /\.chat-header-sub\{color:#475467!important\}/);
  assert.match(tail, /\.lumina-reply-btn\{font-size:12px!important;white-space:nowrap!important\}/);
});

test('/mess wczytuje nową wersję arkusza (CDN trzyma stare ?v= do 7 dni)', () => {
  assert.match(lumiPage, /lumi-messenger-design\.css\?v=(?:20261130_(?:readability1|etap1b?|etap2|etap3)|20261201_okno1|20261202_cinema1|20261203_mess[1-5]|20261203_public_shortcut|20261203_hub5|20261218_1|20261218_2)/);
  // blokada Pokoju Agentów w js/lumi-dashboard.js musi dotrzeć do telefonów — nowa wersja skryptu
  assert.doesNotMatch(lumiPage, /lumi-dashboard\.js\?v=20261121_more_options/);
  assert.match(lumiPage, /lumi-dashboard\.js\?v=20261130_commander_only/);
});

test('akapity: podział linii w treści wiadomości jest widoczny na wszystkich stronach z czatem', () => {
  const shell = fs.readFileSync('css/lumina-shared-shell.css', 'utf8');
  assert.match(shell, /\.lumina-msg-text-body\{white-space:pre-line\}/);
  const pages = ['lumina.html', 'lumina-profile.html', 'lumina-tablica.html', 'lumina-tablica-light.html', 'lumina.cezaryrgowski.html', 'lumina.wiolettarogowska.html'];
  for (const p of pages) {
    const html = fs.readFileSync(p, 'utf8');
    assert.match(html, /\/css\/lumina-shared-shell\.css\?v=(?:20261130_akapity1|20261231_menu_czarne)/, `${p}: nowa wersja arkusza`);
    assert.match(html, /class="lumina-msg-text-body"/, `${p}: szablon wiadomości`);
  }
});
