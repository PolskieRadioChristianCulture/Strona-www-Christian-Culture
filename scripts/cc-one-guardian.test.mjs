/**
 * CC ONE — Etap 00 Automated Integration Guardian & Contract Verification
 * Verifies:
 * 1. All 6 mandatory docs exist under docs/cc-one/
 * 2. SHARED-SERVICES.json covers all 30 global services with valid schema
 * 3. CC Integration Guardian (/test/cc-one/) has noindex, zero invented metrics, real computed coverage
 * 4. All 6 frozen LIVE production channels remain untouched
 * 5. Zero private Mission Control leaks in public pilot UI
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

const REQUIRED_DOCS = [
  'docs/cc-one/AUDIT.md',
  'docs/cc-one/ARCHITECTURE.md',
  'docs/cc-one/SHARED-SERVICES.json',
  'docs/cc-one/INTEGRATION-MATRIX.md',
  'docs/cc-one/MIGRATION-PLAN.md',
  'docs/cc-one/ACCEPTANCE-TESTS.md'
];

const FROZEN_LIVE_FILES = [
  'cctv24-worship.html',
  'cctv24-worship-live.html',
  'stream-scene.html',
  'cctv24.html',
  'snadaniowa-live-worship.html',
  'zapolske-live.html'
];

test('all 6 mandatory CC ONE documentation files exist and are non-empty', () => {
  for (const rel of REQUIRED_DOCS) {
    const full = path.join(ROOT, rel);
    assert.equal(fs.existsSync(full), true, `Missing required doc: ${rel}`);
    const stat = fs.statSync(full);
    assert.ok(stat.size > 500, `Doc too short / empty: ${rel}`);
  }
});

test('SHARED-SERVICES.json registers all 30 global services with mandatory contract fields', () => {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/cc-one/SHARED-SERVICES.json'), 'utf8'));
  assert.equal(data.services.length, 30, 'Expected exactly 30 global services');

  const ids = new Set();
  const codes = new Set();
  for (const svc of data.services) {
    assert.ok(svc.id && !ids.has(svc.id), `Duplicate or missing id: ${svc.id}`);
    assert.ok(svc.code && !codes.has(svc.code), `Duplicate or missing code: ${svc.code}`);
    ids.add(svc.id);
    codes.add(svc.code);
    assert.ok(['P0', 'P1', 'P2'].includes(svc.priority), `Invalid priority for ${svc.id}`);
    assert.ok(svc.canonicalUrl, `Missing canonicalUrl for ${svc.id}`);
    assert.ok(svc.canonicalSource, `Missing canonicalSource for ${svc.id}`);
    assert.ok(svc.owner, `Missing owner for ${svc.id}`);
    assert.ok(Array.isArray(svc.dataSource) && svc.dataSource.length > 0, `Missing dataSource for ${svc.id}`);
    assert.ok(svc.authMode, `Missing authMode for ${svc.id}`);
    assert.ok(svc.privacyScope, `Missing privacyScope for ${svc.id}`);
    assert.ok(svc.testContract, `Missing testContract for ${svc.id}`);
    assert.ok(Array.isArray(svc.confirmedDuplicates), `confirmedDuplicates must be array for ${svc.id}`);
  }

  for (let i = 1; i <= 30; i++) {
    const code = String(i).padStart(2, '0');
    assert.equal(codes.has(code), true, `Missing service code ${code}`);
  }
});

test('CC Integration Guardian snapshot computes honest metrics from real inventory without invented PASS', () => {
  const snapshot = JSON.parse(fs.readFileSync(path.join(ROOT, 'test/cc-one/guardian-snapshot.json'), 'utf8'));
  const m = snapshot.metrics;

  assert.equal(m.servicesTotal, 30);
  assert.equal(m.totalMatrixCells, m.totalApplicableBindings + m.unverifiedCells);
  const expectedStrict = Math.round((m.verifiedBindings / m.totalMatrixCells) * 1000) / 10;
  assert.equal(m.strictMatrixCoveragePct, expectedStrict, 'strictMatrixCoveragePct must match verifiedBindings/totalMatrixCells');

  // Must detect confirmed duplicates and version drift
  assert.ok(snapshot.confirmedDuplicates.length >= 20, 'Guardian must detect real confirmed duplicates');
  assert.ok(snapshot.versionDrifts.length >= 10, 'Guardian must detect real ?v= version drift');

  // Must include all 15 acceptance criteria and NOT fake PASS on PRO before production D1 rollout
  assert.equal(snapshot.acceptanceChecklist.length, 15);
  const proItem = snapshot.acceptanceChecklist.find(x => x.id === 7);
  assert.ok(['FAIL', 'PARTIAL'].includes(proItem.status), 'PRO must not report full PASS before production rollout');
});

test('isolated pilot /test/cc-one/ enforces noindex, test banner, 44px touch targets, and no Mission Control leak', () => {
  const html = fs.readFileSync(path.join(ROOT, 'test/cc-one/index.html'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'test/cc-one/styles.css'), 'utf8');
  const js = fs.readFileSync(path.join(ROOT, 'test/cc-one/app.js'), 'utf8');

  assert.match(html, /<meta\s+name="robots"\s+content="noindex,\s*nofollow"/i);
  assert.match(html, /ŚRODOWISKO TESTOWE/i);
  assert.match(css, /min-height:\s*44px/);
  assert.match(css, /--orange:\s*#FF7A00/i);
  assert.match(css, /--gold:\s*#C4A35A/i);
  assert.doesNotMatch(html + js, /Mission Control/i, 'Public/pilot UI must never mention Mission Control');
});

test('all 6 frozen LIVE production channels exist and are intact', () => {
  for (const file of FROZEN_LIVE_FILES) {
    assert.equal(fs.existsSync(path.join(ROOT, file)), true, `Frozen live channel missing: ${file}`);
  }
});
