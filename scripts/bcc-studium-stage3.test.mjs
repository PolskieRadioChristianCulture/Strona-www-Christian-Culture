import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';

const ROOT = path.resolve(import.meta.dirname, '..');
const CTX_DIR = path.join(ROOT, 'data', 'bcc-study', 'context');
const EVIDENCE_DIR = path.join(ROOT, 'scratch', 'studium_stage3_evidence');

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url, 'http://127.0.0.1');
      let pathname = decodeURIComponent(reqUrl.pathname);
      if (pathname.endsWith('/')) pathname += 'index.html';
      const rel = pathname.replace(/^\/+/, '');
      const filePath = path.resolve(rootDir, rel);
      if (!filePath.startsWith(path.resolve(rootDir))) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_MAP[ext] || 'application/octet-stream' });
      res.end(fs.readFileSync(filePath));
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

test('Stage 3 Context & Practice Data Integrity: Atlas (24+3), Timeline (21), Reading Plans (6, incl. 365-day full Bible), Commentaries (21), Zero Forbidden Terms', () => {
  const atlas = JSON.parse(fs.readFileSync(path.join(CTX_DIR, 'atlas.json'), 'utf8'));
  const timeline = JSON.parse(fs.readFileSync(path.join(CTX_DIR, 'timeline.json'), 'utf8'));
  const plans = JSON.parse(fs.readFileSync(path.join(CTX_DIR, 'reading-plans.json'), 'utf8'));
  const comm = JSON.parse(fs.readFileSync(path.join(CTX_DIR, 'commentaries.json'), 'utf8'));

  assert.equal(atlas.places.length, 24);
  assert.equal(atlas.routes.length, 3);
  assert.equal(timeline.events.length, 21);
  assert.equal(plans.plans.length, 6);
  assert.equal(comm.entries.length, 21);

  const bible365 = plans.plans.find((p) => p.id === 'biblia-365');
  assert.ok(bible365, 'Missing biblia-365 plan');
  assert.equal(bible365.days.length, 365);
  const totalChapters365 = bible365.days.reduce((sum, d) => sum + d.refs.length, 0);
  assert.equal(totalChapters365, 1189, '365-day plan must cover all 1,189 chapters');

  const nt90 = plans.plans.find((p) => p.id === 'nt-90');
  assert.ok(nt90, 'Missing nt-90 plan');
  assert.equal(nt90.days.length, 90);
  const totalChaptersNt = nt90.days.reduce((sum, d) => sum + d.refs.length, 0);
  assert.equal(totalChaptersNt, 260, '90-day NT plan must cover all 260 NT chapters');

  for (const e of comm.entries) {
    assert.ok(e.quick && e.quick.length > 40, `Missing quick level in ${e.key}`);
    assert.ok(e.exegetical && e.exegetical.length > 60, `Missing exegetical level in ${e.key}`);
    assert.equal(Array.isArray(e.practical) && e.practical.length, 3, `Expected 3 practical questions in ${e.key}`);
  }

  const stage3Files = [
    'biblia-christian-culture/studium/index.html',
    'biblia-christian-culture/css/bcc-studium.css',
    'biblia-christian-culture/js/bcc-studium.js',
    'biblia-christian-culture/js/bcc-studium-stage3.js',
    'biblia-christian-culture/js/bcc-studium-bridge.js',
    'data/bcc-study/context/atlas.json',
    'data/bcc-study/context/timeline.json',
    'data/bcc-study/context/reading-plans.json',
    'data/bcc-study/context/commentaries.json',
  ];
  for (const rel of stage3Files) {
    const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.doesNotMatch(txt, /Mission Control/i, `Forbidden Mission Control in ${rel}`);
    assert.doesNotMatch(txt, /\bL0\b/, `Forbidden L0 in ${rel}`);
  }
});

test('Stage 3 Playwright E2E: SVG Atlas (2 maps + 3 routes), Timeline, 6 Reading Plans + Persistence, 21 3-Level Commentaries, Reader Bridge Zero-Bloat Commentary (Desktop 1440 + Mobile 390 + 320)', async () => {
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  const { server, baseUrl } = await startStaticServer(ROOT);
  const browser = await chromium.launch({ headless: true });

  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const errs = [];
    const httpErrs = [];
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('response', (r) => { if (r.url().startsWith(baseUrl) && r.status() >= 400) httpErrs.push(`${r.status()} ${r.url()}`); });

    await page.goto(`${baseUrl}/biblia-christian-culture/studium/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    // 0. Overview shows 11 tabs & Aktywne · Etap 3
    assert.equal(await page.locator('.st-tab').count(), 11);
    assert.match(await page.textContent('#panel-przeglad'), /Aktywne · Etap 3/);

    // 1. Tab 8: Mapa Ziemi Biblijnej (Holy Land + Mediterranean)
    await page.click('#stTabKontekst');
    await page.waitForSelector('.st-atlas-svg [data-atlas-pin]');
    assert.equal(await page.locator('.st-atlas-svg [data-atlas-pin]').count(), 18);
    assert.equal(await page.locator('.st-atlas-svg .st-map-route').count(), 2);

    // Click Kafarnaum pin & expand BCC PL verse
    await page.click('[data-atlas-list-btn="capernaum"]');
    await page.waitForFunction(() => /Kafarnaum/.test(document.getElementById('stAtlasDetailCard')?.textContent || ''));
    await page.click('#stAtlasDetailCard [data-ref-chip] >> nth=0');
    await page.waitForFunction(() => /BCC PL/.test(document.querySelector('#stAtlasDetailCard .st-ref-preview-box')?.textContent || ''));
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'stage3_atlas_holyland_1440.png'), fullPage: false });

    // Toggle route layer off & verify polyline count drops to 1
    await page.click('[data-route-toggle="route-exodus"]');
    assert.equal(await page.locator('.st-atlas-svg .st-map-route').count(), 1);
    await page.click('[data-route-toggle="route-exodus"]');
    assert.equal(await page.locator('.st-atlas-svg .st-map-route').count(), 2);

    // Switch to Świat Biblijny (Mediterranean)
    await page.click('[data-atlas-map="mediterranean"]');
    await page.waitForFunction(() => document.querySelectorAll('.st-atlas-svg [data-atlas-pin]').length === 10);
    assert.equal(await page.locator('.st-atlas-svg .st-map-route').count(), 1);
    await page.click('[data-atlas-list-btn="rome"]');
    await page.waitForFunction(() => /Rzym/.test(document.getElementById('stAtlasDetailCard')?.textContent || ''));
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'stage3_atlas_med_1440.png'), fullPage: false });

    // 2. Tab 8: Oś Czasu Historii Zbawienia
    await page.click('[data-ctx-subtab="timeline"]');
    await page.waitForSelector('.st-timeline-item');
    assert.equal(await page.locator('.st-timeline-item').count(), 21);
    await page.selectOption('#stTlGroup', 'nt');
    assert.equal(await page.locator('.st-timeline-item').count(), 6);
    await page.selectOption('#stTlGroup', 'all');
    await page.click('.st-timeline-item >> nth=0 >> [data-ref-chip] >> nth=0');
    await page.waitForFunction(() => /Na początku Bóg stworzył/.test(document.querySelector('.st-timeline-item .st-ref-preview-box')?.textContent || ''));
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'stage3_timeline_1440.png'), fullPage: false });

    // 3. Tab 9: Plany Czytania Biblii (6 plans + persistence + 365-day chunk pagination)
    await page.click('#stTabPraktyka');
    await page.waitForSelector('.st-plan-card');
    assert.equal(await page.locator('.st-plan-card').count(), 6);

    // Toggle Day 1 in Ewangelia Jana w 21 dni
    await page.click('[data-plan-day-toggle="jana-21:1"]');
    await page.waitForFunction(() => /1 \/ 21 dni \(5%\)/.test(document.getElementById('stPlanProgressLabel')?.textContent || ''));
    const savedPlans = await page.evaluate(() => JSON.parse(localStorage.getItem('bcc_reading_plans_v1') || '{}'));
    assert.deepEqual(savedPlans['jana-21'], [1]);

    // Switch to Cała Biblia w 365 dni & check last chunk (Days 361-365)
    await page.click('[data-plan-select="biblia-365"]');
    await page.waitForFunction(() => document.querySelectorAll('.st-plan-chunk-btn').length === 13);
    await page.click('[data-plan-chunk="12"]');
    assert.match(await page.textContent('#stActivePlanCard'), /Obj 22/);
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'stage3_plans_1440.png'), fullPage: false });

    // 4. Tab 9: Komentarze 3-Poziomowe (21 rozdziałów)
    await page.click('[data-prac-subtab="commentaries"]');
    await page.waitForSelector('.st-comm-card');
    assert.equal(await page.locator('.st-comm-card').count(), 21);
    assert.match(await page.textContent('#panel-praktyka'), /NIE-PISMO/);

    // Switch GEN.1 card to Level 2 (Egzegetyczny -> Strong H1254), Level 3 (3 questions), All 3 levels + expand BCC verse
    await page.click('[data-comm-key="GEN.1"] [data-lvl="2"]');
    assert.match(await page.textContent('[data-comm-key="GEN.1"]'), /H1254/);
    await page.click('[data-comm-key="GEN.1"] [data-lvl="3"]');
    assert.equal(await page.locator('[data-comm-key="GEN.1"] .st-comm-questions li').count(), 3);
    await page.click('[data-comm-key="GEN.1"] [data-lvl="all"]');
    await page.click('[data-comm-key="GEN.1"] [data-ref-chip] >> nth=0');
    await page.waitForFunction(() => /Na początku Bóg stworzył/.test(document.querySelector('[data-comm-key="GEN.1"] .st-ref-preview-box')?.textContent || ''));
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'stage3_commentaries_1440.png'), fullPage: false });

    // 5. Reader Bridge Zero-Bloat Verification on /biblia-christian-culture/jana/1/
    const fetchedUrls = [];
    page.on('request', (req) => { fetchedUrls.push(req.url()); });
    await page.goto(`${baseUrl}/biblia-christian-culture/jana/1/`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#bccChapterCommBtn');
    assert.equal(
      fetchedUrls.some((u) => u.includes('/data/bcc-study/context/commentaries.json')),
      false,
      'commentaries.json must NOT be fetched before clicking Komentarz 3-poziomowy!'
    );

    await page.click('#bccChapterCommBtn');
    await page.waitForFunction(() => /G3056/.test(document.getElementById('bccChapterCommBox')?.textContent || ''));
    assert.match(await page.textContent('#bccChapterCommBox'), /NIE-PISMO/);
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'stage3_reader_bridge_1440.png'), fullPage: false });

    assert.deepEqual(errs, [], `Console errors: ${errs.join(' | ')}`);
    assert.deepEqual(httpErrs, [], `HTTP errors: ${httpErrs.join(' | ')}`);
    await ctx.close();

    // 6. Mobile 390x844 + 44px touch targets + zero overflow on #kontekst & #praktyka
    const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mPage = await mCtx.newPage();

    async function assertMobileClean(url, waitSel, shotName) {
      await mPage.goto(url, { waitUntil: 'networkidle' });
      await mPage.waitForSelector(waitSel);
      await mPage.locator(waitSel).first().scrollIntoViewIfNeeded();
      if (shotName) await mPage.screenshot({ path: path.join(EVIDENCE_DIR, shotName), fullPage: false });
      const res = await mPage.evaluate(() => {
        const overflow = document.documentElement.scrollWidth > window.innerWidth;
        const small = [];
        document.querySelectorAll('button, .bcc-btn, .st-tab, .st-subtab, .st-chip, .st-plan-check-btn, .st-atlas-place-btn, .st-route-toggle, .st-comm-level-btn').forEach((el) => {
          const st = getComputedStyle(el);
          if (el.hidden || st.display === 'none' || st.visibility === 'hidden') return;
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0 && (r.width < 43.5 || r.height < 43.5)) {
            small.push(`${el.tagName}.${el.className}:${Math.round(r.width)}x${Math.round(r.height)}`);
          }
        });
        return { overflow, small };
      });
      assert.equal(res.overflow, false, `Mobile 390 overflow on ${url}`);
      assert.deepEqual(res.small, [], `Touch targets <44px on ${url}: ${res.small.join(', ')}`);
    }

    await assertMobileClean(`${baseUrl}/biblia-christian-culture/studium/#kontekst`, '.st-atlas-svg', 'stage3_mobile_atlas_390.png');
    await assertMobileClean(`${baseUrl}/biblia-christian-culture/studium/#praktyka`, '.st-plan-card', 'stage3_mobile_plans_390.png');
    await mCtx.close();

    // 7. Narrow 320px zero overflow on #kontekst & #praktyka
    const c320 = await browser.newContext({ viewport: { width: 320, height: 568 } });
    const p320 = await c320.newPage();
    await p320.goto(`${baseUrl}/biblia-christian-culture/studium/#kontekst`, { waitUntil: 'networkidle' });
    await p320.waitForSelector('.st-atlas-svg');
    assert.equal(await p320.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, '320px overflow on #kontekst');
    await p320.goto(`${baseUrl}/biblia-christian-culture/studium/#praktyka`, { waitUntil: 'networkidle' });
    await p320.waitForSelector('.st-plan-card');
    assert.equal(await p320.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, '320px overflow on #praktyka');
    await c320.close();
  } finally {
    await browser.close();
    server.close();
  }
});
