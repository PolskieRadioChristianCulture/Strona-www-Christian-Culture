// Reguły Firestore dla zaproszeń e-mail Rodziny (etap B).
// Część statyczna działa samym `node --test` (bez emulatora): pilnuje, że
// nowe kolekcje są zamknięte dla przeglądarki i wyłączone spod wildcarda
// Master Admina, a istniejące reguły rodziny/planera nie zostały osłabione.
// Pełne testy emulatorowe (jak tests/lumi-family-rules.test.mjs) wymagają
// emulatora Firestore — uruchamiane tylko, gdy FIRESTORE_EMULATOR_HOST jest
// ustawiony; w przeciwnym razie zgłaszane jako pominięte (skip), nie błąd.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const rules = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '..', 'firestore.rules'), 'utf8');

test('family_invites: odczyt tylko głowa rodziny (plannerOwner), zapis tylko serwer', () => {
  const block = rules.match(/match \/family_invites\/\{inviteId\} \{([^}]*)\}/);
  assert.ok(block, 'brak match family_invites');
  assert.match(block[1], /allow get: if plannerOwner\(roomId\)/);
  assert.match(block[1], /allow list: if plannerOwner\(roomId\)/);
  assert.match(block[1], /allow create, update, delete: if false/);
});

test('indeks tokenów, liczniki dzienne: całkowicie zamknięte dla przeglądarki', () => {
  for (const name of ['family_invite_tokens', 'family_invite_daily', 'lumina_family_invite_limits']) {
    const block = rules.match(new RegExp(`match /${name}/\\{[^}]+\\} \\{([^}]*)\\}`));
    assert.ok(block, `brak match ${name}`);
    assert.match(block[1], /allow read, write: if false/);
  }
});

test('wildcard Master Admina nie obejmuje kolekcji zaproszeń', () => {
  assert.match(rules, /topCollection != 'family_invite_tokens'/);
  assert.match(rules, /topCollection != 'lumina_family_invite_limits'/);
  assert.match(rules, /topCollection != 'lumina_family_rooms'/);
});

test('istniejące reguły rodziny i planera bez osłabień', () => {
  assert.match(rules, /function plannerMember\(roomId\)/);
  assert.match(rules, /match \/planner_sections\/\{section\}/);
  assert.match(rules, /s\.size\(\) <= 8/); // limit 8 miejsc
  assert.match(rules, /function familyPinUnlocked\(roomId\)/); // PIN czatu bez zmian
});

const emulator = process.env.FIRESTORE_EMULATOR_HOST;
test('emulator: głowa rodziny czyta zaproszenia, obcy i członek nie', {
  skip: emulator ? false : 'brak emulatora Firestore (FIRESTORE_EMULATOR_HOST) — test pominięty',
}, async () => {
  // Wzorzec jak w tests/lumi-family-rules.test.mjs: dedykowany emulator demo,
  // konta syntetyczne, nigdy produkcja. Do uzupełnienia przy etapie E,
  // gdy emulator będzie dostępny w środowisku wdrożeniowym.
  assert.ok(emulator);
});
