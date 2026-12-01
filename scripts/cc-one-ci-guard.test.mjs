/**
 * CC ONE — Etap 09 Permanent CI Integration Guardian
 * Blocks unauthorized ?v= drift, expired/unapproved exceptions,
 * search catalog desync, frozen LIVE modifications, and PRO client-bypass regressions.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { scanAndSyncVersions, FROZEN_LIVE_FILES } from './cc-one-sync-versions.mjs';
import { CC_ONE_CANONICAL_ASSETS } from '../services/cc-one/app-registry.js';

const ROOT = process.cwd();

test('Etap 09 CI Guard: docs/cc-one/EXCEPTIONS.json has valid L0-approved non-expired exceptions', () => {
  const excPath = path.join(ROOT, 'docs/cc-one/EXCEPTIONS.json');
  assert.equal(fs.existsSync(excPath), true, 'EXCEPTIONS.json must exist');
  const data = JSON.parse(fs.readFileSync(excPath, 'utf8'));
  assert.ok(Array.isArray(data.exceptions) && data.exceptions.length >= 2, 'EXCEPTIONS.json must list approved exceptions');

  const now = Date.now();
  const ids = new Set();
  for (const ex of data.exceptions) {
    assert.ok(ex.id && !ids.has(ex.id), `Duplicate or missing exception id: ${ex.id}`);
    ids.add(ex.id);
    assert.ok(ex.scope && typeof ex.scope === 'string', `Missing scope for ${ex.id}`);
    assert.ok(ex.reason && typeof ex.reason === 'string', `Missing reason for ${ex.id}`);
    assert.ok(ex.approvedBy && typeof ex.approvedBy === 'string', `Missing approvedBy for ${ex.id}`);
    if (!ex.permanent) {
      assert.ok(ex.expiresAt, `Non-permanent exception ${ex.id} must specify expiresAt`);
      const expMs = Date.parse(ex.expiresAt);
      assert.ok(Number.isFinite(expMs) && expMs > now, `Exception ${ex.id} has expired (${ex.expiresAt}) — renew with L0 or remove`);
    }
  }
});

test('Etap 09 CI Guard: zero ?v= version drift across all 7 CC ONE modules and 9 unified shared scripts', () => {
  const res = scanAndSyncVersions({ apply: false });
  assert.equal(
    res.drifts.length,
    0,
    `Detected ${res.drifts.length} ?v= drift(s). Run: node scripts/cc-one-sync-versions.mjs --apply. Sample: ${JSON.stringify(res.drifts.slice(0, 5))}`
  );
});

test('Etap 09 CI Guard: global version-drift ceiling does not regress above post-Etap-09 baseline (<= 20)', () => {
  const snap = JSON.parse(fs.readFileSync(path.join(ROOT, 'test/cc-one/guardian-snapshot.json'), 'utf8'));
  assert.ok(
    snap.versionDrifts.length <= 20,
    `Version drift count regressed to ${snap.versionDrifts.length} (ceiling: 20)`
  );
});

test('Etap 09 CI Guard: js/cc-core.js ASSET_VERSIONS matches server app-registry.js canonical assets', () => {
  const coreSrc = fs.readFileSync(path.join(ROOT, 'js/cc-core.js'), 'utf8');
  for (const [key, canonicalUrl] of Object.entries(CC_ONE_CANONICAL_ASSETS)) {
    assert.ok(
      coreSrc.includes(`'${key}': '${canonicalUrl}'`),
      `js/cc-core.js ASSET_VERSIONS mismatch for '${key}': expected '${canonicalUrl}'`
    );
  }
});

test('Etap 09 CI Guard: search catalogs (szukaj/catalog.json & data/cc-search-index.json) are byte-identical', () => {
  const a = fs.readFileSync(path.join(ROOT, 'szukaj/catalog.json'));
  const b = fs.readFileSync(path.join(ROOT, 'data/cc-search-index.json'));
  assert.equal(Buffer.compare(a, b), 0, 'szukaj/catalog.json and data/cc-search-index.json diverged — run node scripts/sync-search-index.mjs');
});

test('Etap 09 CI Guard: js/cc-pro-manager.js enforces server-verified state & moj-kosciol binding', () => {
  const proSrc = fs.readFileSync(path.join(ROOT, 'js/cc-pro-manager.js'), 'utf8');
  assert.ok(proSrc.includes('moj-kosciol'), 'CCProManager must register moj-kosciol linked to WspieramTO');
  assert.ok(proSrc.includes('getVerifiedStatus'), 'CCProManager must expose getVerifiedStatus()');
  assert.ok(proSrc.includes('syncFromServer'), 'CCProManager must expose syncFromServer()');
  assert.ok(proSrc.includes('CC_ONE_SERVER_PRO'), 'CCProManager must enforce CC_ONE_SERVER_PRO anti-tamper guard');
});

test('Etap 09 CI Guard: 6 frozen LIVE production channels remain strictly untouched', () => {
  for (const file of FROZEN_LIVE_FILES) {
    const full = path.join(ROOT, file);
    assert.equal(fs.existsSync(full), true, `Frozen LIVE file missing: ${file}`);
    const html = fs.readFileSync(full, 'utf8');
    assert.doesNotMatch(html, /data-cc-one=/, `Frozen LIVE file contaminated: ${file}`);
  }
});
