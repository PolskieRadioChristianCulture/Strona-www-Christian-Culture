#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

const server = http.createServer((req, res) => {
  const reqPath = (req.url || '/').split('?')[0];
  let rel = reqPath === '/test/cc-one' || reqPath === '/test/cc-one/' ? 'test/cc-one/index.html' : reqPath.replace(/^\/+/, '');
  const full = path.join(ROOT, rel);
  if (!full.startsWith(ROOT) || !fs.existsSync(full) || !fs.statSync(full).isFile()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(full).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(full).pipe(res);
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
const baseUrl = `http://127.0.0.1:${port}/test/cc-one/`;

const browser = await launchBrowser();
try {
  const viewports = [
    { name: 'mobile-320', width: 320, height: 640 },
    { name: 'mobile-390', width: 390, height: 844 },
    { name: 'desktop-1280', width: 1280, height: 900 }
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

    // Test filter + tabs + light theme toggle on desktop
    if (vp.name === 'desktop-1280') {
      await page.click('.pill-btn[data-priority="P0"]');
      const p0Count = await page.locator('#servicesBody tr').count();
      assert.equal(p0Count, 7, 'Expected 7 P0 services');

      await page.click('.tab-btn[data-tab="matrix"]');
      const matrixRows = await page.locator('#matrixBody tr').count();
      assert.equal(matrixRows, 24, 'Expected 24 matrix rows');

      await page.click('.tab-btn[data-tab="acceptance"]');
      const accItems = await page.locator('#acceptanceList li').count();
      assert.equal(accItems, 15, 'Expected 15 acceptance items');

      await page.click('#themeToggle');
      const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
      assert.equal(theme, 'light', 'Expected theme toggle to light');

      // Etap 01 & 05 Live Sandbox checks
      await page.click('.tab-btn[data-tab="sandbox"]');
      await page.click('#btnTestProTamper');
      const tamperRes = await page.getAttribute('#sandboxLog', 'data-last-result');
      assert.equal(tamperRes, 'PASS_PRO_TAMPER', 'Expected PASS_PRO_TAMPER on localStorage forgery attempt');

      await page.click('#btnTestCoreIsolation');
      await page.waitForFunction(() => document.getElementById('sandboxLog')?.dataset.lastResult === 'PASS_ISOLATION');

      await page.click('#btnTestUnifiedSearch');
      await page.waitForFunction(() => document.getElementById('sandboxLog')?.dataset.lastResult === 'PASS_SEARCH');

      await page.click('#btnTestAiPrivacy');
      await page.waitForFunction(() => document.getElementById('sandboxLog')?.dataset.lastResult === 'PASS_AI_PRIVACY');

      // Real TWO-TAB cross-tab Messenger read-state sync + logout test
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
      console.log('PASS desktop-1280 sandbox (Etap 01-05) + 2-tab Messenger read-sync + 2-tab logout sync');
    }

    await context.close();
    console.log(`PASS ${vp.name}: rows=${check.serviceRows}, kpi=${check.kpiCards}, protected=${check.protectedOk}/6, overflow=false`);
  }
} finally {
  await browser.close();
  server.close();
}
