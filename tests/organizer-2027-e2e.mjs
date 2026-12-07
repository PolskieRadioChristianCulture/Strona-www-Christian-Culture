import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import worker from '../_worker.js';

const ROOT = process.cwd();
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf'
};

function createLocalAssetsEnv() {
  return {
    AI_OWNER_UID: 'uid_owner_e2e',
    CC_PRO_SIGNING_SECRET: 'e2e-organizer-secret',
    ASSETS: {
      async fetch(req) {
        const u = new URL(req.url);
        let rel = decodeURIComponent(u.pathname).replace(/^\/+/, '');
        if (!rel || rel.endsWith('/')) rel += 'index.html';
        let full = path.join(ROOT, rel);
        if (!fs.existsSync(full) || fs.statSync(full).isDirectory()) {
          const withIdx = path.join(ROOT, rel, 'index.html');
          if (fs.existsSync(withIdx)) full = withIdx;
          else if (rel === 'data/daily-course-push.json') {
            return new Response(JSON.stringify({ lessons: [{ number: 67, title: 'Dzień 67', availableAt: '2026-12-07T00:00:00Z', url: 'https://polskieradio.cc/akademia/kurscodzienny/dzien-67' }] }), {
              status: 200,
              headers: { 'Content-Type': 'application/json; charset=utf-8' }
            });
          } else {
            return new Response('Not Found', { status: 404 });
          }
        }
        const ext = path.extname(full).toLowerCase();
        return new Response(fs.readFileSync(full), {
          status: 200,
          headers: { 'Content-Type': MIME[ext] || 'application/octet-stream' }
        });
      }
    }
  };
}

function startLocalServer() {
  const env = createLocalAssetsEnv();
  const server = http.createServer(async (req, res) => {
    try {
      const origin = `http://${req.headers.host || '127.0.0.1'}`;
      const fullUrl = new URL(req.url || '/', origin).toString();
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const bodyBuf = Buffer.concat(chunks);
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) {
        if (v !== undefined) headers.set(k, Array.isArray(v) ? v.join(', ') : String(v));
      }
      const webReq = new Request(fullUrl, {
        method: req.method,
        headers,
        body: req.method === 'GET' || req.method === 'HEAD' ? undefined : bodyBuf
      });
      const webRes = await worker.fetch(webReq, env, {});
      res.statusCode = webRes.status;
      webRes.headers.forEach((v, k) => {
        if (k.toLowerCase() !== 'content-encoding') res.setHeader(k, v);
      });
      if (req.method === 'HEAD') {
        res.end();
      } else {
        const ab = await webRes.arrayBuffer();
        res.end(Buffer.from(ab));
      }
    } catch (err) {
      res.statusCode = 500;
      res.end(String(err));
    }
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function run() {
  const { server, baseUrl } = await startLocalServer();
  const browser = await chromium.launch({ headless: true });
  const shotDir = 'C:/Users/czark/.gemini/antigravity/brain/db144fde-c11f-407d-ac06-6b4bec418097/scratch/e2e_preview_v2';
  fs.mkdirSync(shotDir, { recursive: true });

  const results = [];
  try {
    // 1. Desktop flow (1440x900)
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    const badResponses = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (text.includes('127.0.0.1') && !text.includes('403')) consoleErrors.push(text);
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (res) => {
      if (res.url().startsWith(baseUrl) && res.status() >= 500) {
        badResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.route('https://**/*', (route) => {
      const u = route.request().url();
      if (u.includes('fonts.googleapis.com') || u.includes('fonts.gstatic.com') || u.includes('googletagmanager.com')) {
        return route.abort();
      }
      return route.continue();
    });

    const mainResp = await page.goto(`${baseUrl}/organizer`, { waitUntil: 'domcontentloaded' });
    assert.equal(mainResp.status(), 200);
    assert.doesNotMatch(mainResp.headers()['x-robots-tag'] || '', /noindex/i);
    assert.match(mainResp.headers()['content-security-policy'] || '', /default-src 'self'/);

    // Onboarding modal: select Kobieca
    await page.waitForSelector('#preferencesModal[open]', { timeout: 5000 });
    await page.check('input[name="edition"][value="kobieta"]');
    await page.click('#prefForm button[type="submit"]');
    await page.waitForTimeout(150);

    // Distinct Kobieca class & copy + 12 tiles hub visible
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('edition-kobieta')), true);
    assert.match(await page.textContent('#welcomeHeading'), /Uczennico Jezusa/);
    assert.equal(await page.isVisible('#tileHubView'), true);
    assert.equal(await page.isVisible('#focusedTileView'), false);
    assert.equal(await page.locator('#tilesGrid .app-tile').count(), 12);
    await page.screenshot({ path: `${shotDir}/desktop_kobieta_hub.png`, fullPage: false });

    // Open single tile: Prayer (only 1 tile panel visible at a time!)
    await page.click('.app-tile[data-tile-id="prayer"]');
    await page.waitForTimeout(120);
    assert.equal(await page.isVisible('#tileHubView'), false);
    assert.equal(await page.isVisible('#focusedTileView'), true);
    assert.equal(await page.locator('#focusedTileView .tile-panel:visible').count(), 1);
    await page.fill('#fieldPrayer', 'Panie, prowadź każdy krok w 2027 roku.');
    await page.click('[data-tile-panel="prayer"] [data-save-day-btn]');
    await page.waitForTimeout(180);

    // Open Habits & Tasks tile -> 1 panel visible, check 3 habits
    await page.click('#btnNextTile');
    await page.waitForTimeout(120);
    assert.equal(await page.locator('#focusedTileView .tile-panel:visible').count(), 1);
    await page.click('input[data-habit-index="0"]');
    await page.click('input[data-habit-index="1"]');
    await page.click('input[data-habit-index="2"]');
    await page.click('[data-tile-panel="tasksHabits"] [data-save-day-btn]');
    await page.waitForTimeout(180);
    assert.match(await page.textContent('#progressText'), /3 z 6/);

    // Switch to Masculine edition (distinct CSS class & copy!)
    await page.click('#btnEditionMezczyzna');
    await page.waitForTimeout(120);
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('edition-mezczyzna')), true);
    assert.match(await page.textContent('#welcomeHeading'), /Uczniu Jezusa/);

    // Open Left standard + drawer trigger
    await page.waitForSelector('#cc-mobile-edge-dialog', { state: 'attached', timeout: 4000 });
    await page.click('#leftEdgeTriggerBtn');
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => document.getElementById('cc-mobile-edge-dialog')?.open === true), true);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);

    // Open Right Organizer Drawer (all 12 organizer options + calendar)
    await page.click('#openRightOrganizerBtn');
    await page.waitForTimeout(150);
    assert.equal(await page.isVisible('#rightOrganizerDrawer'), true);
    assert.equal(await page.locator('#drawerAllTilesGrid button').count(), 12);
    await page.screenshot({ path: `${shotDir}/desktop_mezczyzna_tile_drawer.png`, fullPage: false });

    // Jump to Print & QR tile from Right Drawer -> closes drawer & renders 10 QRs cleanly
    await page.click('#drawerAllTilesGrid button:has-text("Edycja A5")');
    await page.waitForTimeout(200);
    assert.equal(await page.isVisible('#rightOrganizerDrawer'), false);
    assert.equal(await page.locator('#focusedTileView .tile-panel:visible').count(), 1);
    assert.equal(await page.locator('#qrGrid svg').count(), 10);

    // Reload preserves saved prayer & habits
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#tilesGrid .app-tile');
    await page.click('.app-tile[data-tile-id="prayer"]');
    assert.equal(await page.inputValue('#fieldPrayer'), 'Panie, prowadź każdy krok w 2027 roku.');
    assert.match(await page.textContent('#progressText'), /3 z 6/);

    // Check Feb gate via Right Drawer nextMonthBtn + selecting day 1 (auto-closes drawer) -> lockedCard visible on prayer tile
    await page.click('#openRightOrganizerBtn');
    await page.click('#nextMonthBtn');
    await page.click('#calendarGrid button.cal-day:first-of-type');
    await page.waitForTimeout(200);
    assert.equal(await page.isVisible('#rightOrganizerDrawer'), false);
    assert.equal(await page.isVisible('#lockedCard'), true);
    await page.click('#btnBackToJanFromLock');
    await page.waitForTimeout(180);
    assert.equal(await page.isVisible('[data-tile-panel="prayer"]'), true);

    assert.deepEqual(pageErrors, []);
    assert.deepEqual(badResponses, []);
    assert.deepEqual(consoleErrors, []);
    await context.close();
    results.push({ check: 'desktop_tiles_drawers_editions', status: 'PASS' });

    // 2. Multi-viewport responsive check (320, 360, 390, 412, 768, 1440)
    const viewports = [
      { w: 320, h: 568 },
      { w: 360, h: 800 },
      { w: 390, h: 844 },
      { w: 412, h: 915 },
      { w: 768, h: 1024 },
      { w: 1440, h: 900 }
    ];
    for (const vp of viewports) {
      const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
      const p = await ctx.newPage();
      await p.addInitScript(() => {
        localStorage.setItem('cc-organizer-2027:prefs', JSON.stringify({ edition: 'kobieta', theme: 'light', motion: 'auto', onboardingDone: true }));
      });
      await p.route('https://**/*', (route) => {
        const u = route.request().url();
        if (u.includes('fonts.googleapis.com') || u.includes('fonts.gstatic.com') || u.includes('googletagmanager.com')) {
          return route.abort();
        }
        return route.continue();
      });
      await p.goto(`${baseUrl}/organizer`, { waitUntil: 'domcontentloaded' });
      await p.waitForTimeout(250);
      const metrics = await p.evaluate(() => {
        const doc = document.documentElement;
        const btns = [...document.querySelectorAll('button, .btn-link, .cal-day')].filter((el) => {
          const st = getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          return st.display !== 'none' && st.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
        });
        const smallBtns = btns
          .map((el) => ({ id: el.id || el.className, h: Math.round(el.getBoundingClientRect().height) }))
          .filter((b) => b.h < 42);
        return {
          scrollWidth: doc.scrollWidth,
          innerWidth: window.innerWidth,
          overflowX: doc.scrollWidth > window.innerWidth,
          smallBtns
        };
      });
      assert.equal(metrics.overflowX, false, `Horizontal overflow at ${vp.w}x${vp.h}: scroll=${metrics.scrollWidth} > inner=${metrics.innerWidth}`);
      assert.equal(metrics.smallBtns.length, 0, `Touch target <42px at ${vp.w}px: ${JSON.stringify(metrics.smallBtns)}`);

      if (vp.w === 360) {
        await p.screenshot({ path: `${shotDir}/mobile_360_kobieta.png`, fullPage: false });
      }
      if (vp.w === 768) {
        await p.click('#rightEdgeTabBtn');
        await p.waitForTimeout(150);
        await p.screenshot({ path: `${shotDir}/tablet_768_drawer.png`, fullPage: false });
      }
      if (vp.w === 360) {
        await p.click('#openRightOrganizerBtn');
        await p.waitForTimeout(150);
        await p.screenshot({ path: `${shotDir}/mobile_360_drawer.png`, fullPage: false });
      }
      await ctx.close();
      results.push({ viewport: `${vp.w}x${vp.h}`, status: 'PASS', scrollWidth: metrics.scrollWidth });
    }

    // 3. Direct asset block check
    const privRes = await fetch(`${baseUrl}/organizer/private-assets/blizej-boga-2027-pelny-a5.pdf`);
    assert.equal(privRes.status, 404);
    results.push({ check: 'private_pdf_direct_blocked_404', status: 'PASS' });

    console.log(JSON.stringify({ ok: true, results }, null, 2));
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
