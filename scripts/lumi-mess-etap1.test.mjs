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
  assert.match(page, /lumi-messenger-design\.css\?v=20261130_etap1b/);
  assert.match(page, /lumi-standalone\.js\?v=20261130_etap1/);
  assert.match(page, /lumi-app-promo\.js\?v=20261130_2/);
});
