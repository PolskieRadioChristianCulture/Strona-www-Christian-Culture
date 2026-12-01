/**
 * CC ONE — Etap 08 Automated Rollout & Infrastructure Contract Tests
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

const FROZEN_LIVE_FILES = [
  'cctv24-worship.html',
  'cctv24-worship-live.html',
  'stream-scene.html',
  'cctv24.html',
  'snadaniowa-live-worship.html',
  'zapolske-live.html'
];

const CORE_ROLLOUT_SAMPLE = [
  'index.html',
  'player.html',
  'lumina.html',
  'lumina-tablica.html',
  'lumina-profile.html',
  'mojabiblia.html',
  'akademia.html',
  'szukaj.html',
  'mapa.html',
  'news.html',
  'news/index.html',
  'portals/ccn-news/index.html',
  'rozwiaz-problem/index.html',
  'scripts/rozwiaz-problem/template.html'
];

test('Etap 08: core rolled-out pages and canonical templates include canonical cc-core.js with data-cc-one="1"', () => {
  for (const rel of CORE_ROLLOUT_SAMPLE) {
    const full = path.join(ROOT, rel);
    assert.equal(fs.existsSync(full), true, `Missing rollout file: ${rel}`);
    const html = fs.readFileSync(full, 'utf8');
    assert.match(
      html,
      /<script\s+src="\/js\/cc-core\.js\?v=20261128_ccone1"\s+defer\s+data-cc-one="1"><\/script>/,
      `Missing canonical CC ONE core script tag in ${rel}`
    );
  }
  assert.equal(
    fs.readFileSync(path.join(ROOT, 'news.html'), 'utf8'),
    fs.readFileSync(path.join(ROOT, 'news/index.html'), 'utf8'),
    'news.html and news/index.html must remain byte-identical'
  );
});

test('Etap 08: all 6 frozen LIVE production channels remain strictly untouched (zero data-cc-one injection)', () => {
  for (const file of FROZEN_LIVE_FILES) {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
    assert.doesNotMatch(html, /data-cc-one=/, `Frozen LIVE file must never be modified: ${file}`);
    assert.doesNotMatch(html, /cc-core\.js/, `Frozen LIVE file must never include cc-core.js: ${file}`);
  }
});

test('Etap 08: wrangler.toml registers CC_SUPPORT_DB in both default and production environments', () => {
  const toml = fs.readFileSync(path.join(ROOT, 'wrangler.toml'), 'utf8');
  const bindings = toml.match(/binding\s*=\s*"CC_SUPPORT_DB"/g) || [];
  assert.equal(bindings.length, 2, 'Expected CC_SUPPORT_DB binding in both default and env.production');
  assert.match(toml, /database_name\s*=\s*"cc-support-db"/);
  assert.match(toml, /database_id\s*=\s*"2ca06280-36f2-4d9e-9de7-59a58625e6a9"/);
  assert.match(toml, /migrations_dir\s*=\s*"migrations\/cc-one"/);
});

test('Etap 08: D1 migrations 0001 and 0002 are idempotent (CREATE TABLE/INDEX IF NOT EXISTS)', () => {
  const m1 = fs.readFileSync(path.join(ROOT, 'migrations/cc-one/0001_pro_entitlements.sql'), 'utf8');
  const m2 = fs.readFileSync(path.join(ROOT, 'migrations/cc-one/0002_ai_conversations.sql'), 'utf8');
  assert.match(m1, /CREATE TABLE IF NOT EXISTS cc_verified_support/);
  assert.match(m1, /CREATE TABLE IF NOT EXISTS cc_pro_trials/);
  assert.match(m1, /CREATE TABLE IF NOT EXISTS cc_pro_audit_log/);
  assert.match(m2, /CREATE TABLE IF NOT EXISTS ai_conversations/);
  assert.match(m2, /CREATE TABLE IF NOT EXISTS ai_messages/);
});
