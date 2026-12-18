// LUMI MESS etap 1: rażące błędy wizualne ze zrzutów L0 nie mogą wrócić (@007, 30.11.2026).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync('css/lumi-messenger-design.css', 'utf8');
const sa = fs.readFileSync('js/lumi-standalone.js', 'utf8');
const page = fs.readFileSync('scripts/lumi-page.mjs', 'utf8');

test('pasek radia: nazwa stacji nie jest ucinana', () => {
  assert.match(css, /\.cc-chat-radio select\{padding:0 10px!important;height:32px!important;min-height:32px!important;line-height:32px!important/);
});
test('arkusz „Pokoje i działania”: widoczny tytuł i podpisy wszystkich przycisków', () => {
  assert.match(css, /#lumiMoreRooms #lumiMoreRoomsTitle\{color:#F8FAFC!important\}/);
  assert.match(css, /#tabBtnCreatePost \.tab-label\{display:inline!important\}/);
  assert.match(css, /#tabBtnLiveTv::after\{content:"Telewizja LIVE"\}/);
});
test('pokoje LIVE TV i grupy: bez szarej zasłony, czytelne nazwy w jasnym motywie', () => {
  assert.match(css, /#messengerLiveView \.llr-list\{background:transparent!important\}/);
  assert.match(css, /#messengerLiveView \.llr-name\{color:#0F172A!important\}/);
  assert.match(css, /#messengerGroupsView \.group-card-item div\[style\*="color: #fff"\]\{color:#0F172A!important\}/);
});
test('asystentka i „Napisz post” nigdy razem; powitanie asystentki czytelne', () => {
  assert.match(sa, /const ids = \['messengerPostView', 'messengerAssistantView'\]/);
  assert.match(sa, /setupExclusiveViews\(\);/);
  assert.match(css, /\.cc-asst-welcome-bubble\{background:#FFFFFF!important/);
});
test('ustawienia: „Wyloguj” pod kartą konta, „Zalogowano jako”, bez „Otwórz w nowej karcie”', () => {
  assert.match(sa, /card\.after\(logoutBox\)/);
  assert.match(sa, /Zalogowano jako: \$\{name\}/);
  assert.match(sa, /lumi-hide-in-app/);
  assert.match(css, /#chatSettingsModal \.lumi-hide-in-app\{display:none!important\}/);
});
test('ekran główny: jasny panel, wyszukiwarka bez białego prostokąta, dolny pasek mieści podpisy', () => {
  assert.match(css, /#lumiLanding #lumiMorePanel\{background:#FFFFFF!important/);
  assert.match(css, /#lumiDirectorySearch\{background:transparent!important/);
  assert.match(css, /grid-template-columns:repeat\(5,minmax\(0,1fr\)\)!important/);
});
test('/mess ładuje nowe wersje plików', () => {
  assert.match(page, /lumi-messenger-design\.css\?v=(?:20261130_etap(?:1b|2|3)|20261201_okno1|20261202_cinema1|20261203_mess[1-5]|20261203_public_shortcut|20261203_hub5|20261218_1|20261218_2)/);
  assert.match(page, /lumi-standalone\.js\?v=(?:20261130_etap[123]|20261203_public_shortcut|20261203_hub5)/);
  assert.match(page, /lumi-app-promo\.js\?v=20261130_2/);
});

test('etap 2: jedna tożsamość w aplikacji — LUMI MESS, logo LM, pomarańczowy kolor akcji', async () => {
  const { renderLumiPage } = await import('./lumi-page.mjs');
  const html = renderLumiPage(fs.readFileSync('lumina.html', 'utf8'));
  assert.match(html, /<title>LUMI MESS — /);
  assert.match(html, /<h3>LUMI MESS<\/h3>/);
  assert.match(html, /class="chat-header-logo-icon lumi-mess-logo"><img src="\/images\/chat\/lumi-mess-logo-96\.webp"/);
  assert.ok(!/<h3>LUMI Messenger<\/h3>/.test(html), 'w aplikacji nie ma już starej nazwy w nagłówku');
  assert.match(html, /LUMI MESS &bull; Ustawienia i konto/);
  assert.match(html, /<h1 id="lumiTitle">LUMI <small>MESS<\/small><\/h1>/);
  assert.ok(fs.existsSync('images/chat/lumi-mess-logo-96.webp'));
  const manifest = JSON.parse(fs.readFileSync('manifest-lumi.json', 'utf8'));
  assert.equal(manifest.short_name, 'LUMI MESS');
  assert.ok(manifest.icons.every((i) => i.src.startsWith('/aplikacje/lumi-mess/lumi-mess-ikona-') && fs.existsSync(i.src.slice(1))));
  const css2 = fs.readFileSync('css/lumi-messenger-design.css', 'utf8');
  assert.match(css2, /\.lumi-category\.is-active\{background:linear-gradient\(135deg,#FF8C33,#FF7A00\)!important/);
  assert.match(css2, /\[style\*="linear-gradient"\],\s*\nhtml\.lumi-mess-page\[data-lumina-theme="light"\] body #directMessagesModal button\.lumi-main-room\[style\*="#ec4899,#8b5cf6"\]\{background:linear-gradient\(135deg,#FF8C33,#FF7A00\)/);
});

test('etap 3: zakładki z podpisami, „Ekran główny” zamiast ×, nazwa pokoju w nagłówku', () => {
  const css3 = fs.readFileSync('css/lumi-messenger-design.css', 'utf8');
  for (const [id, label] of [['tabBtnPublicChat', 'Czat ogólny'], ['tabBtnPrivateChat', 'Prywatne'], ['tabBtnGroupsChat', 'Grupy'], ['tabBtnMoreRooms', 'Więcej']]) {
    assert.ok(css3.includes(`#${id}::after{content:"${label}"}`), `podpis ${label}`);
  }
  assert.match(css3, /\.lumi-room-subheader \.lumi-room-back-btn\{display:none!important\}/);
  const sa3 = fs.readFileSync('js/lumi-standalone.js', 'utf8');
  assert.match(sa3, /home\.setAttribute\('aria-label', 'Ekran główny LUMI MESS'\)/);
  assert.match(sa3, /\['messengerPublicView', 'Czat ogólny'\]/);
  assert.match(sa3, /setupChatHeaderWhenReady\(\);/);
  assert.match(fs.readFileSync('scripts/lumi-page.mjs', 'utf8'), /lumi-standalone\.js\?v=(?:20261130_etap3|20261203_public_shortcut|20261203_hub5)/);
});

test('okno „Pokoje i działania” w jasnym motywie: białe tło, ciemny tekst, jednakowe jasne kafle (L0 01.12.2026)', () => {
  assert.match(css, /\[data-lumina-theme="light"\] body #lumiMoreRooms\{background:#FFFFFF!important;color:#0F172A!important/);
  assert.match(css, /\[data-lumina-theme="light"\] body #lumiMoreRooms #lumiMoreRoomsTitle\{color:#0F172A!important\}/);
  assert.match(css, /\[data-lumina-theme="light"\] body #lumiMoreRooms#lumiMoreRooms \.lumi-more-items>button\{[\s\S]*?background:#F8FAFC!important;color:#0F172A!important/);
  assert.match(page, /lumi-messenger-design\.css\?v=(?:20261201_okno1|20261202_cinema1|20261203_mess[1-5]|20261203_public_shortcut|20261203_hub5|20261218_1|20261218_2)/);
});

test('jedna biała wersja LUMI MESS wszędzie (L0 07.12.2026): brak przełącznika dark, wszystkie powierzchnie kierują do /mess', async () => {
  const { renderLumiPage } = await import('./lumi-page.mjs');
  const html = renderLumiPage(fs.readFileSync('lumina.html', 'utf8'));
  assert.match(html, /data-lumina-theme="light"/);
  assert.ok(!html.includes('id="lumiChatTheme"'), 'w ustawieniach /mess nie ma już przełącznika na starą ciemną wersję');
  assert.match(html, /lumiRoot\.dataset\.luminaTheme = 'light'/);

  const integration = fs.readFileSync('js/cc-chat-integration.js', 'utf8');
  assert.match(integration, /#ccUnifiedChatHost\{[^}]*background:#ffffff/);
  assert.match(integration, /function guardLegacyDirectModal/);
  assert.match(integration, /addEventListener\('DOMContentLoaded', bindEntries/);

  const fab = fs.readFileSync('components/cc-global-chat-button.js', 'utf8');
  assert.match(fab, /function openCanonicalWhiteMess/);
  assert.match(fab, /if \(openCanonicalWhiteMess\(\{ tab: 'public' \}\)\) return;/);

  for (const surface of ['lumina.html', 'lumina-tablica.html', 'lumina-tablica-light.html', 'lumina-profile.html', 'lumina.cezaryrgowski.html', 'lumina.wiolettarogowska.html']) {
    const src = fs.readFileSync(surface, 'utf8');
    assert.match(src, /cc-chat-integration\.js\?v=20261207_white1/, `${surface} musi ładować aktualny cc-chat-integration.js`);
  }
});
