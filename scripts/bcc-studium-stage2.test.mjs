import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';

const ROOT = path.resolve(import.meta.dirname, '..');
const REF_DIR = path.join(ROOT, 'data', 'bcc-study', 'ref');
const EVIDENCE_DIR = path.join(ROOT, 'scratch', 'studium_stage2_evidence');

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

test('Stage 2 Reference Data Integrity: Dictionary (60), Topics (24), Synopsis & Tables, 66 Book Intros, Zero Forbidden Terms', () => {
  const dict = JSON.parse(fs.readFileSync(path.join(REF_DIR, 'dictionary.json'), 'utf8'));
  const topics = JSON.parse(fs.readFileSync(path.join(REF_DIR, 'topics.json'), 'utf8'));
  const syn = JSON.parse(fs.readFileSync(path.join(REF_DIR, 'synopsis.json'), 'utf8'));
  const books = JSON.parse(fs.readFileSync(path.join(REF_DIR, 'books-intro.json'), 'utf8'));

  assert.equal(dict.count, 160);
  assert.equal(topics.count, 24);
  assert.equal(syn.counts.pericopes, 23);
  assert.equal(syn.counts.prophecies, 20);
  assert.equal(syn.counts.miraclesParables, 18);
  assert.equal(syn.counts.covenants, 6);
  assert.equal(books.count, 66);

  const stage2Files = [
    'biblia-christian-culture/js/bcc-studium-stage2.js',
    'data/bcc-study/ref/dictionary.json',
    'data/bcc-study/ref/topics.json',
    'data/bcc-study/ref/synopsis.json',
    'data/bcc-study/ref/books-intro.json',
  ];
  for (const rel of stage2Files) {
    const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.doesNotMatch(txt, /Mission Control/i, `Forbidden Mission Control in ${rel}`);
    assert.doesNotMatch(txt, /\bL0\b/, `Forbidden L0 in ${rel}`);
  }
});

test('Stage 2 Playwright E2E: Topic Concordance, Słownik & 66 Ksiąg, 4-Column Gospel Synopsis, Prophecies, Covenants, Reader Book Intro (Desktop 1440 + Mobile 390 + 320)', async () => {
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

    // 1. Concordance Mode 9: Tematyczna (Topiki)
    await page.click('#stTabKonkordancja');
    await page.click('[data-conc-mode="topic"]');
    await page.waitForSelector('#stConcSummary .st-feature-card');
    assert.equal(await page.locator('#stConcSummary .st-feature-card').count(), 24);
    await page.fill('#stConcQuery', 'Szabat');
    await page.click('#stConcSearchBtn');
    await page.waitForSelector('#stConcResults .st-hit-card');
    assert.match(await page.textContent('#stConcStatus'), /Szabat/);

    // 2. Tab 6: Słownik & 66 Ksiąg
    await page.click('#stTabSlownik');
    await page.waitForSelector('#stRefContent .st-dict-card');
    assert.equal(await page.locator('#stRefContent .st-dict-card').count(), 160);
    await page.fill('#stRefSearch', 'Szabat');
    await page.waitForFunction(() => document.querySelectorAll('#stRefContent .st-dict-card').length <= 3);
    // Click a verse reference chip inside the dictionary card to expand live BCC PL preview
    await page.click('#stRefContent .st-dict-card [data-ref-chip] >> nth=0');
    await page.waitForFunction(() => /BCC PL/.test(document.querySelector('#stRefContent .st-ref-preview-box')?.textContent || ''));
    await page.fill('#stRefSearch', '');
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'stage2_slownik_1440.png'), fullPage: false });

    // Switch to 66 Book Intros
    await page.click('[data-ref-subtab="books"]');
    await page.waitForFunction(() => document.querySelectorAll('#stRefContent .st-dict-card').length === 66);
    assert.equal(await page.locator('#stRefContent .st-dict-card').count(), 66);
    await page.fill('#stRefSearch', 'Izajasza');
    await page.waitForFunction(() => document.querySelectorAll('#stRefContent .st-dict-card').length === 1);
    assert.match(await page.textContent('#stRefContent'), /Piąta Ewangelia/);

    // Switch to Encyklopedia Postaci i Miejsc
    await page.fill('#stRefSearch', '');
    await page.click('[data-ref-subtab="people"]');
    await page.waitForFunction(() => document.querySelectorAll('#stRefContent .st-dict-card').length === 53);

    // 3. Tab 7: Synopsa 4 Ewangelii & Zestawienia
    await page.click('#stTabSynopsa');
    await page.waitForSelector('#stSynContent .st-hit-card');
    assert.equal(await page.locator('#stSynContent .st-hit-card').count(), 23);
    // Expand 4-column parallel BCC text on Chrzest Jezusa (card #3, index 2)
    await page.click('#stSynContent .st-hit-card >> nth=2 >> [data-syn-expand]');
    await page.waitForFunction(() => document.querySelectorAll('#stSynContent .st-hit-card:nth-child(3) .st-gospel-col').length === 4);
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'stage2_synopsa_4col_1440.png'), fullPage: false });

    // Prophecies ST -> NT (20)
    await page.click('[data-syn-subtab="prophecies"]');
    await page.waitForSelector('#stSynContent .st-proph-row');
    assert.equal(await page.locator('#stSynContent .st-proph-row').count(), 20);
    assert.match(await page.textContent('#stSynContent'), /Betlejem Efrata/);
    assert.match(await page.textContent('#stSynContent'), /dlaczego mnie opuściłeś/);
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'stage2_prophecies_1440.png'), fullPage: false });

    // Miracles & Parables (18)
    await page.click('[data-syn-subtab="miracles"]');
    await page.waitForFunction(() => document.querySelectorAll('#stSynContent .st-hit-card').length === 18);
    await page.click('#stSynContent .st-hit-card >> nth=0 >> [data-mp-preview]');
    await page.waitForSelector('#stSynContent .st-hit-card >> nth=0 >> .st-ref-preview-box:not([hidden])');

    // Covenants (6)
    await page.click('[data-syn-subtab="covenants"]');
    await page.waitForFunction(() => document.querySelectorAll('#stSynContent .st-hit-card').length === 6);

    // 4. Reader Bridge: Wprowadzenie do księgi on /biblia-christian-culture/jana/1/
    await page.goto(`${baseUrl}/biblia-christian-culture/jana/1/`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#bccBookIntroBtn');
    await page.click('#bccBookIntroBtn');
    await page.waitForFunction(() => /Jan Apostoł/.test(document.getElementById('bccBookIntroBox')?.textContent || ''));

    assert.deepEqual(errs, [], `Console errors: ${errs.join(' | ')}`);
    assert.deepEqual(httpErrs, [], `HTTP errors: ${httpErrs.join(' | ')}`);
    await ctx.close();

    // 5. Mobile 390x844 + 44px touch targets + zero overflow on Stage 2 tabs
    const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mPage = await mCtx.newPage();
    await mPage.goto(`${baseUrl}/biblia-christian-culture/studium/#synopsa`, { waitUntil: 'networkidle' });
    await mPage.waitForSelector('#stSynContent .st-hit-card');
    await mPage.screenshot({ path: path.join(EVIDENCE_DIR, 'stage2_mobile_390.png'), fullPage: false });
    const mCheck = await mPage.evaluate(() => {
      const overflow = document.documentElement.scrollWidth > window.innerWidth;
      const small = [];
      document.querySelectorAll('button, .bcc-btn, .st-tab, .st-subtab, .st-chip').forEach((el) => {
        const st = getComputedStyle(el);
        if (el.hidden || st.display === 'none' || st.visibility === 'hidden') return;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && (r.width < 43.5 || r.height < 43.5)) {
          small.push(`${el.tagName}.${el.className}:${Math.round(r.width)}x${Math.round(r.height)}`);
        }
      });
      return { overflow, small };
    });
    assert.equal(mCheck.overflow, false, 'Mobile 390 overflow on Synopsa');
    assert.deepEqual(mCheck.small, [], `Touch targets <44px on Stage 2 mobile: ${mCheck.small.join(', ')}`);
    await mCtx.close();

    // 6. Narrow 320px zero overflow
    const c320 = await browser.newContext({ viewport: { width: 320, height: 568 } });
    const p320 = await c320.newPage();
    await p320.goto(`${baseUrl}/biblia-christian-culture/studium/#slownik`, { waitUntil: 'networkidle' });
    await p320.waitForSelector('#stRefContent .st-dict-card');
    assert.equal(await p320.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, '320px overflow on Słownik');
    await c320.close();
  } finally {
    await browser.close();
    server.close();
  }
});
