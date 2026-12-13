import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');

test('reguły: zapisy zaproszeń z przeglądarki pod kontrolą, bez Admin SDK', () => {
  for (const needle of [
    'ownerCreatesInvite', 'ownerUpdatesInvite', 'inviteeAcceptsInvite',
    'inviteeJoinsRoom', 'inviteeCreatesMembership', 'ownerRemovesSlot',
    'ownerRevokesMembership',
    "hashing.sha256(d.email.toUtf8()).toHexString()",
    'request.auth.token.email_verified == true',
    "duration.value(7, 'd')",
    "duration.value(30, 'd')",
  ]) assert.ok(rules.includes(needle), `brak w regułach: ${needle}`);
});

test('reguły: podgląd tokenu tylko get, lista zabroniona, wildcard bez tokenów', () => {
  const tokenBlock = rules.slice(rules.indexOf('match /family_invite_tokens/'));
  assert.match(tokenBlock, /allow get: if true;/);
  assert.match(tokenBlock, /allow list: if false;/);
  assert.ok(rules.includes("topCollection != 'family_invite_tokens'"));
  assert.ok(rules.includes("topCollection != 'lumina_family_rooms'"));
});

test('reguły: istniejące zabezpieczenia bez osłabień (PIN czatu, planner, Kids)', () => {
  for (const needle of [
    'familyPinUnlocked', 'plannerMember', 'plannerOwner', 'kidGate()',
    'kidsSlotsSafe', 'validSlots', 's.size() <= 8',
  ]) assert.ok(rules.includes(needle), `brak: ${needle}`);
});
