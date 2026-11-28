/**
 * CC ONE — Etap 01 Automated Contract Tests (CC Shared Core & App Registry)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { CC_ONE_SERVICES, CC_ONE_CANONICAL_ASSETS, getAppRegistryPayload, handleAppRegistryRequest } from '../services/cc-one/app-registry.js';

const ROOT = process.cwd();

function loadCCCoreInSandbox() {
  const sandbox = {
    console, Date, Math, JSON, Object, Array, String, Number, Boolean,
    Map, Set, Promise, Error, setTimeout, clearTimeout
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  sandbox.addEventListener = () => {};
  const src = fs.readFileSync(path.join(ROOT, 'js', 'cc-core.js'), 'utf8');
  vm.runInNewContext(src, sandbox);
  return sandbox.CCCore;
}

test('Etap 01: js/cc-core.js stays lightweight (<10 KB gzip) with zero external dependencies', () => {
  const full = path.join(ROOT, 'js', 'cc-core.js');
  assert.equal(fs.existsSync(full), true);
  const src = fs.readFileSync(full);
  const gz = zlib.gzipSync(src);
  assert.ok(gz.length < 10240, `cc-core.js gzip should be <10 KB, got ${gz.length} bytes`);
});

test('Etap 01: CCCore registers P0 bootstrap services, canonical asset versions, and capabilities', () => {
  const CCCore = loadCCCoreInSandbox();
  assert.equal(CCCore.VERSION, '1.0.0');
  assert.ok(CCCore.ASSET_VERSIONS['cc-core']);
  assert.ok(CCCore.ASSET_VERSIONS['cc-pro']);
  assert.ok(CCCore.ASSET_VERSIONS['cc-identity']);

  const p0 = CCCore.listServices({ priority: 'P0' });
  assert.equal(p0.length, 7, 'All 7 P0 services must be bootstrapped');
  assert.equal(CCCore.hasCapability('server_verify'), true);
  assert.equal(CCCore.hasCapability('logout_all_tabs'), true);
  assert.equal(CCCore.hasCapability('nonexistent_cap'), false);
});

test('Etap 01: CCCore lazy-loader isolates failures and timeouts without crashing host', async () => {
  const CCCore = loadCCCoreInSandbox();

  CCCore.registerService({
    id: 'test-fail-svc',
    name: 'Failing Service',
    priority: 'P2',
    capabilities: ['test_fail']
  });

  const failed = await CCCore.loadService('test-fail-svc', {
    loader: () => Promise.reject(new Error('Simulated outage'))
  });
  assert.equal(failed.ok, false);
  assert.equal(failed.status, 'DEGRADED');
  assert.equal(CCCore.getHealth('test-fail-svc').status, 'DEGRADED');

  CCCore.registerService({
    id: 'test-timeout-svc',
    name: 'Slow Service',
    priority: 'P2'
  });
  const timedOut = await CCCore.loadService('test-timeout-svc', {
    timeoutMs: 25,
    loader: () => new Promise(() => {})
  });
  assert.equal(timedOut.ok, false);
  assert.equal(timedOut.status, 'DEGRADED');

  CCCore.registerService({
    id: 'test-ok-svc',
    name: 'Healthy Service',
    priority: 'P1'
  });
  const ok = await CCCore.loadService('test-ok-svc', {
    loader: async () => ({ ready: true })
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.status, 'READY');
  assert.equal(CCCore.getHealth('test-ok-svc').status, 'READY');
});

test('Etap 01: CCCore EventBus dispatches local events and supports unsubscribe', () => {
  const CCCore = loadCCCoreInSandbox();
  const received = [];
  const off = CCCore.on('cc:test:ping', (payload) => received.push(payload));
  CCCore.emit('cc:test:ping', { seq: 1 }, { crossTab: false });
  off();
  CCCore.emit('cc:test:ping', { seq: 2 }, { crossTab: false });
  assert.deepEqual(received, [{ seq: 1 }]);
});

test('Etap 01: Server App Registry (/api/cc-one/registry) serves all 30 services with zero Mission Control leak', async () => {
  assert.equal(CC_ONE_SERVICES.length, 30);
  const payload = getAppRegistryPayload();
  assert.equal(payload.servicesCount, 30);
  assert.deepEqual(payload.assetVersions, CC_ONE_CANONICAL_ASSETS);

  const req = new Request('https://polskieradio.cc/api/cc-one/registry', { method: 'GET' });
  const res = handleAppRegistryRequest(req);
  assert.equal(res.status, 200);
  const text = await res.text();
  assert.doesNotMatch(text, /Mission Control/i);
  const json = JSON.parse(text);
  assert.equal(json.services.length, 30);

  const postRes = handleAppRegistryRequest(new Request('https://polskieradio.cc/api/cc-one/registry', { method: 'POST' }));
  assert.equal(postRes.status, 405);
});
