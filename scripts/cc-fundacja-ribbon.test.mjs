import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { applyPageStandard, FUNDACJA_RIBBON_SCRIPT } from './cc-page-standard.mjs';

const ribbonJs = fs.readFileSync(new URL('../components/cc-fundacja-ribbon.js', import.meta.url), 'utf8');
const html = '<html><body><main>CC</main></body></html>';

test('applyPageStandard injects FUNDACJA_RIBBON_SCRIPT once on public ecosystem pages', () => {
  for (const file of [
    'index.html',
    'player.html',
    'biblia-audio/index.html',
    'sba/index.html',
    'fundacja/index.html',
    'akademia/kurscodzienny/dzien-63.html',
  ]) {
    const out = applyPageStandard(file, html);
    assert.ok(out.includes(`defer src="${FUNDACJA_RIBBON_SCRIPT}"`), `${file} musi otrzymać skrypt paska Fundacji`);
    assert.equal(out.split('cc-fundacja-ribbon.js').length - 1, 1, `${file} nie może duplikować skryptu`);
    assert.equal(applyPageStandard(file, out), out, `${file} idempotentność`);
  }
});

test('applyPageStandard never alters frozen broadcast, OBS, embed or admin screens', () => {
  for (const file of [
    'cctv24-worship.html',
    'cctv24-worship-live.html',
    'stream-scene.html',
    'cctv24.html',
    'snadaniowa-live.html',
    'zapolske-live.html',
    'admin.html',
    'embed.html',
    'ccMC/index.html',
  ]) {
    assert.equal(applyPageStandard(file, html), html, `${file} musi pozostać nietknięty`);
  }
});

test('cc-fundacja-ribbon.js meets expiration, orange WspieramTO CTA, 44px touch targets and safety rules', () => {
  assert.ok(ribbonJs.includes("2026-12-31"), 'automatyczne wygasanie 31.12.2026');
  assert.ok(ribbonJs.includes('#FF7A00'), 'pomarańczowy CTA #FF7A00');
  assert.ok(ribbonJs.includes('WspieramTO'), 'etykieta WspieramTO');
  assert.ok(ribbonJs.includes('/fundacja/#prezent'), 'docelowy link /fundacja/#prezent');
  assert.ok(ribbonJs.includes('44px'), 'minimalny cel dotykowy 44px');
  assert.ok(ribbonJs.includes('prefers-reduced-motion'), 'obsługa prefers-reduced-motion');
  assert.ok(!/Mission\s+Control/i.test(ribbonJs), 'zakaz Mission Control w kodzie publicznym');
});
