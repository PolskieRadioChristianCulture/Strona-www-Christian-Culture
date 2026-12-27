/* Organizer 2027 — synchronizacja telefon–komputer: testy scalania LWW
   per pole, migracji bez znacznika czasu i reguł Firestore (personal_hub
   wyłącznie dla właściciela). Uruchomienie: node scripts/organizer-sync.test.mjs */
import fs from 'node:fs';
import assert from 'node:assert';
import vm from 'node:vm';

const sync = fs.readFileSync(new URL('../organizer/2027/assets/sync.js', import.meta.url), 'utf8');
const bottombar = fs.readFileSync(new URL('../organizer/2027/assets/bottombar.js', import.meta.url), 'utf8');
const rules = fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');

/* wczytaj czyste funkcje scalania w piaskownicy z minimalnymi stubami DOM */
const sandbox = {
  window: {},
  document: {
    body: { dataset: { page: '20' } },
    readyState: 'complete',
    addEventListener() {},
    getElementById() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
  },
  localStorage: { length: 0, key() { return null; }, getItem() { return null; }, setItem() {}, removeItem() {} },
  navigator: { onLine: true },
  setInterval() {}, setTimeout() {}, clearTimeout() {},
  console,
};
sandbox.window.addEventListener = () => {};
vm.createContext(sandbox);
vm.runInContext(sync, sandbox);
const { mergeFields, docIdForKey } = sandbox.window.CCOrganizerSync._test;
assert.equal(typeof mergeFields, 'function');

/* 1. LWW per pole: nowsze pole z telefonu i nowsze pole z komputera
      na tej samej stronie przeżywają jednocześnie */
let r = mergeFields(
  { a: { v: 'telefon', t: 200 }, b: { v: 'stary komputer', t: 100 } },
  { a: { v: 'stary telefon', t: 100 }, b: { v: 'komputer', t: 300 } },
  400
);
assert.equal(r.merged.a.v, 'telefon');
assert.equal(r.merged.b.v, 'komputer');
assert.equal(r.changedVsRemote, true);

/* 2. migracja: lokalne dane bez znacznika nie nadpisują konta,
      konflikt trafia do kopii bezpieczeństwa */
r = mergeFields({ a: { v: 'lokalna stara', t: 0 } }, { a: { v: 'z konta', t: 500 } }, 600);
assert.equal(r.merged.a.v, 'z konta');
assert.equal(r.conflicts.length, 1);
assert.equal(r.conflicts[0].localValue, 'lokalna stara');

/* 3. migracja na puste konto: lokalne dane wchodzą ze znacznikiem */
r = mergeFields({ a: { v: 'moje notatki', t: 0 } }, {}, 600);
assert.equal(r.merged.a.v, 'moje notatki');
assert.equal(r.merged.a.t, 600);
assert.equal(r.changedVsRemote, true);

/* 4. wyczyszczenie pola propaguje się (pusta wartość, nowszy czas) */
r = mergeFields({ a: { v: '', t: 700 } }, { a: { v: 'tekst', t: 500 } }, 800);
assert.equal(r.merged.a.v, '');

/* 5. brak zmian względem konta = brak zapisu (oszczędność limitu) */
r = mergeFields({ a: { v: 'x', t: 500 } }, { a: { v: 'x', t: 500 } }, 900);
assert.equal(r.changedVsRemote, false);

/* 6. mapowanie kluczy na dokumenty; skany świadomie poza synchronizacją */
assert.equal(docIdForKey('organizer2027-native-20-godzina-7'), 'p20');
assert.equal(docIdForKey('organizer2027-strona-1010'), 'p1010');
assert.equal(docIdForKey('organizer2027-edycja'), 'meta');
assert.equal(docIdForKey('organizer2027-skan-20'), null);
assert.ok(!sync.includes("organizer2027-skan-' +"), 'skany nie są wysyłane do Firestore');

/* 7. istniejące reguły: personal_hub tylko właściciel, bez nowych reguł */
const hub = rules.slice(rules.indexOf('match /personal_hub/{docId}'));
assert.ok(hub.includes('isMember() && request.auth.uid == userId'),
  'personal_hub wymaga zalogowanego właściciela');
assert.ok(sync.includes('/personal_hub/organizer2027_'), 'sync pisze do personal_hub');
assert.ok(!sync.includes('signInWith'), 'sync nie tworzy własnego logowania');

/* 8. loader w bottombar (strona główna + strony dni) */
assert.ok(bottombar.includes("assets/sync.js?v="), 'bottombar ładuje sync.js');

console.log('organizer-sync.test.mjs: OK (8 grup asercji)');
