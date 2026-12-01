#!/usr/bin/env node
/**
 * CC ONE — Etap 08 Full Playwright E2E Verification Suite
 * Covers:
 * - 4 viewports (320 / 390 / 1280 / 1440 px), zero overflow, zero errors
 * - Live sandbox tests Etap 01–07 (with real App Registry & Knowledge Graph API handlers)
 * - Multi-tab sync (Messenger read-state + Logout cross-tab + Prefs/Theme sync)
 * - 2-device simulation (2 isolated BrowserContexts)
 * - Network failure / offline graceful degradation (route.abort)
 * - Live Chromium verification of 10 key rolled-out HTML pages (Etap 08)
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { handleAppRegistryRequest } from '../services/cc-one/app-registry.js';
import { handleKnowledgeGraphApi } from '../services/cc-one/knowledge-graph-service.js';

const ROOT = process.cwd();
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2'
};

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    const reqPath = reqUrl.pathname;

    // Real CC ONE API handlers
    if (reqPath === '/api/cc-one/registry') {
      const apiResp = handleAppRegistryRequest(new Request(reqUrl.toString(), { method: req.method || 'GET' }));
      const body = await apiResp.text();
      res.writeHead(apiResp.status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(body);
      return;
    }
    if (reqPath === '/api/cc-one/knowledge-graph') {
      const apiResp = handleKnowledgeGraphApi(new Request(reqUrl.toString(), { method: req.method || 'GET' }));
      const body = await apiResp.text();
      res.writeHead(apiResp.status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(body);
      return;
    }

    let rel = reqPath === '/test/cc-one' || reqPath === '/test/cc-one/'
      ? 'test/cc-one/index.html'
      : reqPath.replace(/^\/+/, '');
    if (rel === '') rel = 'index.html';
    const full = path.join(ROOT, rel);
    if (!full.startsWith(ROOT) || !fs.existsSync(full) || !fs.statSync(full).isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(full).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(full).pipe(res);
  } catch (err) {
    res.writeHead(500);
    res.end(String(err));
  }
});

async function launchBrowser() {
  for (const opts of [{ headless: true }, { headless: true, channel: 'chrome' }, { headless: true, channel: 'msedge' }]) {
    try {
      return await chromium.launch(opts);
    } catch (_) {}
  }
  throw new Error('No Playwright browser available');
}

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const origin = `http://127.0.0.1:${port}`;
const baseUrl = `${origin}/test/cc-one/`;

const browser = await launchBrowser();
try {
  // 1. 4 Viewports check (320 / 390 / 1280 / 1440 px)
  const viewports = [
    { name: 'mobile-320', width: 320, height: 640 },
    { name: 'mobile-390', width: 390, height: 844 },
    { name: 'desktop-1280', width: 1280, height: 900 },
    { name: 'desktop-1440', width: 1440, height: 900 }
  ];

  for (const vp of viewports) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.waitForSelector('#servicesBody tr');

    const check = await page.evaluate(() => {
      const overflow = document.documentElement.scrollWidth > window.innerWidth + 2;
      const serviceRows = document.querySelectorAll('#servicesBody tr').length;
      const kpiCards = document.querySelectorAll('#kpiGrid .kpi-card').length;
      const protectedOk = document.querySelectorAll('#protectedGrid .badge-pass').length;
      return { overflow, serviceRows, kpiCards, protectedOk };
    });

    assert.equal(errors.length, 0, `${vp.name} console/page errors: ${errors.join('; ')}`);
    assert.equal(check.overflow, false, `${vp.name} horizontal overflow detected`);
    assert.equal(check.serviceRows, 30, `${vp.name} expected 30 services`);
    assert.equal(check.kpiCards, 6, `${vp.name} expected 6 KPI cards`);
    assert.equal(check.protectedOk, 6, `${vp.name} expected 6 protected LIVE badges PASS`);

    if (vp.name === 'desktop-1280') {
      await page.click('.pill-btn[data-priority="P0"]');
      assert.equal(await page.locator('#servicesBody tr').count(), 7, 'Expected 7 P0 services');

      await page.click('.tab-btn[data-tab="matrix"]');
      assert.equal(await page.locator('#matrixBody tr').count(), 24, 'Expected 24 matrix rows');

      await page.click('.tab-btn[data-tab="acceptance"]');
      assert.equal(await page.locator('#acceptanceList li').count(), 15, 'Expected 15 acceptance items');

      await page.click('#themeToggle');
      assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-theme')), 'light');

      // Etap 01–07 Live Sandbox checks
      await page.click('.tab-btn[data-tab="sandbox"]');

      await page.click('#btnTestProTamper');
      assert.equal(await page.getAttribute('#sandboxLog', 'data-last-result'), 'PASS_PRO_TAMPER');

      await page.click('#btnTestCoreIsolation');
      await page.waitForFunction(() => document.getElementById('sandboxLog')?.dataset.lastResult === 'PASS_ISOLATION');

      await page.click('#btnTestUnifiedSearch');
      await page.waitForFunction(() => document.getElementById('sandboxLog')?.dataset.lastResult === 'PASS_SEARCH');

      await page.click('#btnTestAiPrivacy');
      await page.waitForFunction(() => document.getElementById('sandboxLog')?.dataset.lastResult === 'PASS_AI_PRIVACY');

      await page.click('#btnTestPrefsNotif');
      await page.waitForFunction(() => document.getElementById('sandboxLog')?.dataset.lastResult === 'PASS_PREFS_NOTIF');

      await page.click('#btnTestKnowledgeGraph');
      await page.waitForFunction(() => document.getElementById('sandboxLog')?.dataset.lastResult === 'PASS_KNOWLEDGE_GRAPH');

      // Real TWO-TAB cross-tab Messenger read-state sync + logout sync
      const tab2 = await context.newPage();
      await tab2.goto(baseUrl, { waitUntil: 'networkidle' });
      await tab2.click('.tab-btn[data-tab="sandbox"]');

      await page.click('#btnTestMessengerSync');
      await page.waitForFunction(() => document.getElementById('sandboxLog')?.dataset.lastResult === 'PASS_MESS_SYNC');
      await tab2.waitForFunction(() => document.getElementById('sandboxLog')?.dataset.lastResult === 'PASS_REMOTE_MESS_READ', null, { timeout: 5000 });

      await page.click('#btnTestLogoutCrossTab');
      await page.waitForFunction(() => document.getElementById('sandboxLog')?.dataset.lastResult === 'PASS_LOGOUT');
      await tab2.waitForFunction(() => document.getElementById('sandboxLog')?.dataset.lastResult === 'PASS_REMOTE_LOGOUT', null, { timeout: 5000 });
      await tab2.close();

      // Network failure / offline lazy-load degradation check
      await page.route('**/js/non-existent-offline-service.js', route => route.abort('internetdisconnected'));
      const offlineResult = await page.evaluate(async () => {
        window.CCCore.registerService({
          id: 'offline-net-test',
          name: 'Offline Test Service',
          priority: 'P2',
          script: '/js/non-existent-offline-service.js'
        });
        return await window.CCCore.loadService('offline-net-test', { timeoutMs: 1500 });
      });
      assert.equal(offlineResult.ok, false, 'Offline lazy-load must fail gracefully with ok:false');
      assert.equal(errors.filter(e => !e.includes('ERR_INTERNET_DISCONNECTED')).length, 0, 'Offline service failure must not crash host page');

      console.log('PASS desktop-1280 sandbox (Etap 01-07) + 2-tab Messenger/logout sync + offline isolation');
    }

    await context.close();
    console.log(`PASS ${vp.name}: rows=${check.serviceRows}, kpi=${check.kpiCards}, protected=${check.protectedOk}/6, overflow=false`);
  }

  // 2. Two-Device simulation (2 isolated BrowserContexts)
  const devA = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const devB = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  try {
    const pA = await devA.newPage();
    const pB = await devB.newPage();
    await pA.goto(baseUrl, { waitUntil: 'networkidle' });
    await pB.goto(baseUrl, { waitUntil: 'networkidle' });

    const [regA, regB, kgA, kgB] = await Promise.all([
      pA.evaluate(() => fetch('/api/cc-one/registry').then(r => r.json())),
      pB.evaluate(() => fetch('/api/cc-one/registry').then(r => r.json())),
      pA.evaluate(() => fetch('/api/cc-one/knowledge-graph?q=biblia').then(r => r.json())),
      pB.evaluate(() => fetch('/api/cc-one/knowledge-graph?q=biblia').then(r => r.json()))
    ]);
    assert.equal(regA.servicesCount, 30);
    assert.deepEqual(regA, regB, 'Two devices must receive identical App Registry');
    assert.deepEqual(kgA.items.map(i => i.id), kgB.items.map(i => i.id), 'Two devices must receive identical Knowledge Graph ordering');
    console.log(`PASS 2-device simulation: registry=30 services identical, kg=${kgA.items.length} deterministic items`);
  } finally {
    await devA.close();
    await devB.close();
  }

  // 3. Live Chromium smoke verification of 10 key Etap 08 rolled-out pages
  const rolloutSmokePages = [
    '/index.html',
    '/player.html',
    '/lumina.html',
    '/lumina-tablica.html',
    '/mojabiblia.html',
    '/akademia.html',
    '/szukaj.html',
    '/mapa.html',
    '/news.html',
    '/rozwiaz-problem/index.html'
  ];

  const rolloutCtx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  try {
    const page = await rolloutCtx.newPage();
    // Block external third-party origins so smoke test runs offline & deterministically
    await page.route('**/*', route => {
      const url = route.request().url();
      if (url.startsWith(origin) || url.startsWith('data:') || url.startsWith('blob:')) {
        route.continue();
      } else {
        route.abort();
      }
    });

    for (const relUrl of rolloutSmokePages) {
      const coreErrors = [];
      const onErr = e => {
        if (/cc-core|CCCore/i.test(e.message)) coreErrors.push(e.message);
      };
      page.on('pageerror', onErr);
      await page.goto(`${origin}${relUrl}`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => Boolean(window.CCCore && window.CCCore.VERSION), null, { timeout: 5000 });
      const info = await page.evaluate(async () => {
        const scriptTag = document.querySelector('script[data-cc-one="1"]');
        const res = await window.CCCore.loadService('etap08-offline-probe', {
          loader: () => Promise.reject(new Error('probe_offline'))
        });
        return {
          hasTag: Boolean(scriptTag),
          version: window.CCCore.VERSION,
          gracefulFail: res && res.ok === false
        };
      });
      page.off('pageerror', onErr);
      assert.equal(info.hasTag, true, `${relUrl}: missing data-cc-one="1" script tag`);
      assert.equal(info.version, '1.0.0', `${relUrl}: unexpected CCCore.VERSION`);
      assert.equal(info.gracefulFail, true, `${relUrl}: CCCore failure isolation failed`);
      assert.equal(coreErrors.length, 0, `${relUrl}: CCCore errors: ${coreErrors.join('; ')}`);
    }
    console.log(`PASS Etap 08 rollout Chromium smoke: ${rolloutSmokePages.length}/${rolloutSmokePages.length} priority pages booted CCCore cleanly`);
  } finally {
    await rolloutCtx.close();
  }
} finally {
  await browser.close();
  server.close();
}
