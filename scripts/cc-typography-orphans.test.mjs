import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { applyPageStandard, TYPOGRAPHY_ORPHANS_SCRIPT } from './cc-page-standard.mjs';

const ctx = { window: {}, document: { readyState: 'loading', addEventListener() {} } };
vm.runInNewContext(fs.readFileSync('js/cc-typography-orphans.js', 'utf8'), ctx);
const fixOrphansText = ctx.window.ccFixTypographyOrphans;

test('Polish typography guard binds single-letter words (a, i, o, u, w, z) with NBSP', () => {
  const input = 'A był to dzień przygotowania i zbliżał się szabat.';
  const out = fixOrphansText(input, 'pl');
  assert.equal(out, 'A\u00A0był to dzień przygotowania i\u00A0zbliżał się szabat.');
});

test('Polish typography guard handles consecutive single-letter words and Polish quotes', () => {
  const input = '„W imię Ojca i Syna, a w domu u ojca z matką o poranku.”';
  const out = fixOrphansText(input, 'pl');
  assert.equal(out, '„W\u00A0imię Ojca i\u00A0Syna, a\u00A0w\u00A0domu u\u00A0ojca z\u00A0matką o\u00A0poranku.”');
});

test('cc-page-standard injects global typography orphans guard on public pages and is idempotent', () => {
  const html = '<html lang="pl"><head></head><body><p>Test i koniec.</p></body></html>';
  const res1 = applyPageStandard('sba/index.html', html);
  assert.ok(res1.includes(TYPOGRAPHY_ORPHANS_SCRIPT), 'should inject cc-typography-orphans.js');
  const res2 = applyPageStandard('sba/index.html', res1);
  assert.equal(res2, res1, 'injection must be idempotent');
});

test('sba/index.html includes cc-typography-orphans.js directly', () => {
  const sba = fs.readFileSync('sba/index.html', 'utf8');
  assert.match(sba, /\/js\/cc-typography-orphans\.js/);
});
