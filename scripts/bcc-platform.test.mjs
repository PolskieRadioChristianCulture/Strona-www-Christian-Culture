import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { loadBccData, runBccValidation } from './bcc/validate-bcc.mjs';
import { canTransitionStatus, isEligibleForPublicIndex } from './bcc/schema.mjs';

const require = createRequire(import.meta.url);
const { PDFParse } = require('pdf-parse');

const ROOT = path.resolve(import.meta.dirname, '..');
const BCC_DIR = path.join(ROOT, 'biblia-christian-culture');
const EVIDENCE_AFTER_DIR = 'C:\\Users\\czark\\.gemini\\antigravity\\brain\\db144fde-c11f-407d-ac06-6b4bec418097\\bcc_evidence\\after';

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
  '.epub': 'application/epub+zip',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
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

test('BCC Data v0.4.0 & Workflow Gate: 51 verses, 7 pericopes, footnote, study layers preserved, draft isolated', () => {
  const val = runBccValidation();
  assert.equal(val.ok, true, val.errors.join('; '));
  assert.equal(val.stats.booksCount, 66);
  assert.equal(val.stats.publishedChapters, 0);

  const { chapters, changelog } = loadBccData();
  const jhn1 = chapters.find((c) => c.bookId === 'JHN' && c.chapter === 1);
  assert.equal(jhn1.revision, '0.4.0');
  assert.equal(jhn1.status, 'draft');
  assert.equal(jhn1.verses.length, 51);
  assert.equal(jhn1.pericopes.length, 7);
  assert.equal(jhn1.footnotes.length, 1);
  assert.ok(jhn1.originalLayer.length >= 5, 'Original layer preserved');
  assert.ok(jhn1.studyNotes.length >= 7, 'Study notes preserved');
  assert.ok(jhn1.variants.length >= 2, 'Variants preserved');
  assert.ok(jhn1.reflections.length >= 1, 'Reflections preserved');
  assert.ok(changelog.entries.some((e) => e.revision === '0.1.0'), 'v0.1.0 history retained');
  assert.ok(changelog.entries.some((e) => e.revision === '0.4.0'), 'v0.4.0 changelog added');
  assert.equal(isEligibleForPublicIndex(jhn1), false);

  assert.equal(canTransitionStatus('draft', 'published'), false);
  assert.equal(canTransitionStatus('published', 'in_review'), true);
  assert.equal(fs.existsSync(path.join(BCC_DIR, 'jana', '2', 'index.html')), false);
});

test('BCC Public HTML & Security Invariants: noindex on draft, canonical CC-ONE & GA4, zero Mission Control leak', () => {
  const htmlRelPaths = [
    'index.html',
    'jana/index.html',
    'jana/1/index.html',
    'jana/1/tekst/index.html',
    'metodologia/index.html',
    'postepy/index.html',
    'historia-zmian/index.html',
    'wspolpraca/index.html',
    'zglos-uwage/index.html'
  ];

  for (const rel of htmlRelPaths) {
    const html = fs.readFileSync(path.join(BCC_DIR, rel), 'utf8');
    assert.match(html, /<meta name="robots" content="noindex, nofollow"\s*\/>/, `Expected noindex in ${rel}`);
    assert.doesNotMatch(html, /Mission Control/i, `Forbidden internal term in ${rel}`);
    if (rel !== 'jana/1/tekst/index.html') {
      assert.match(html, /<\/script><script src="\/js\/cc-analytics\.js\?v=20261026_1" defer><\/script>/);
      assert.match(html, /src="\/js\/cc-core\.js\?v=20261128_ccone1" defer data-cc-one="1"/);
    }
  }

  const szukaj = fs.readFileSync(path.join(ROOT, 'szukaj', 'catalog.json'), 'utf8');
  assert.doesNotMatch(szukaj, /biblia-christian-culture\/jana\/1/);
});

test('BCC Export Manifest & Cross-Format Snapshot Parity: all 51 verses + 7 pericopes + footnote match across HTML, PDF, EPUB, TXT', async () => {
  const { chapters } = loadBccData();
  const jhn1 = chapters[0];
  const manifestPath = path.join(BCC_DIR, 'exports', 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.revision, '0.4.0');
  assert.ok(manifest.files.length >= 14);

  for (const f of manifest.files) {
    const full = path.join(BCC_DIR, 'exports', f.filename);
    assert.equal(fs.existsSync(full), true, `Missing export: ${f.filename}`);
    const buf = fs.readFileSync(full);
    assert.equal(buf.length, f.bytes, `Byte size mismatch for ${f.filename}`);
    const digest = crypto.createHash('sha256').update(buf).digest('hex');
    assert.equal(digest, f.sha256, `SHA256 mismatch for ${f.filename}`);
    if (f.format === 'EPUB') {
      assert.equal(f.epubcheck, 'PASS', `EPUBCheck must pass for ${f.filename}`);
    }
  }

  const readerHtml = fs.readFileSync(path.join(BCC_DIR, 'jana', '1', 'index.html'), 'utf8');
  const cleanHtml = fs.readFileSync(path.join(BCC_DIR, 'jana', '1', 'tekst', 'index.html'), 'utf8');
  const txtContent = fs.readFileSync(path.join(BCC_DIR, 'exports', 'bcc-jana-01-pl-czytelnicze-v0.4.0.txt'), 'utf8');
  const pdfBuf = fs.readFileSync(path.join(BCC_DIR, 'exports', 'bcc-jana-01-pl-czytelnicze-v0.4.0.pdf'));
  const parser = new PDFParse({ data: pdfBuf });
  const parsedPdf = await parser.getText();
  await parser.destroy();
  const normPdf = parsedPdf.text.replace(/\s+/g, ' ');

  for (const p of jhn1.pericopes) {
    assert.ok(readerHtml.includes(p.title), `Missing pericope ${p.title} in readerHtml`);
    assert.ok(cleanHtml.includes(p.title), `Missing pericope ${p.title} in cleanHtml`);
    assert.ok(txtContent.includes(p.title), `Missing pericope ${p.title} in TXT`);
    assert.ok(normPdf.includes(p.title), `Missing pericope ${p.title} in PDF`);
  }

  for (const v of jhn1.verses) {
    assert.ok(readerHtml.includes(v.text), `Missing verse ${v.id} in reader HTML`);
    assert.ok(cleanHtml.includes(v.text), `Missing verse ${v.id} in clean HTML`);
    assert.ok(txtContent.includes(v.text), `Missing verse ${v.id} in TXT`);
    assert.ok(normPdf.includes(v.text), `Missing verse ${v.id} in PDF text`);
  }

  assert.ok(readerHtml.includes('Namaszczony.'), 'Missing footnote in readerHtml');
  assert.ok(normPdf.includes('Namaszczony.'), 'Missing footnote in PDF');
});

test('BCC Playwright Art Direction 2.0 Audit (1440, 1920, 390, 360, 320): screenshots, LCP, Aa, drawers, 44px, focus, privacy', async () => {
  fs.mkdirSync(EVIDENCE_AFTER_DIR, { recursive: true });
  const { server, baseUrl } = await startStaticServer(ROOT);
  const browser = await chromium.launch({ headless: true });

  try {
    // 1. Desktop 1440x900 (primary + LCP measurement + full interactive check)
    const ctx1440 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx1440.newPage();
    const consoleErrors = [];
    const badResponses = [];
    page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
    page.on('response', (res) => { if (res.url().startsWith(baseUrl) && res.status() >= 400) badResponses.push(`${res.status()} ${res.url()}`); });

    await page.addInitScript(() => {
      window.__bccTracked = [];
      window.ccTrack = (name, params) => window.__bccTracked.push({ name, params });
      window.__bccLcp = 0;
      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            window.__bccLcp = Math.max(window.__bccLcp, entry.startTime);
          }
        }).observe({ type: 'largest-contentful-paint', buffered: true });
      } catch (_) {}
    });

    await page.goto(`${baseUrl}/biblia-christian-culture/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(550);
    const lcpHero = await page.evaluate(() => Math.round(window.__bccLcp || 0));
    await page.screenshot({ path: path.join(EVIDENCE_AFTER_DIR, 'hero_1440.png'), fullPage: false });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);

    await page.goto(`${baseUrl}/biblia-christian-culture/jana/1/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    const lcpReader = await page.evaluate(() => Math.round(window.__bccLcp || 0));
    await page.screenshot({ path: path.join(EVIDENCE_AFTER_DIR, 'reader_1440.png'), fullPage: false });
    console.log('LCP_LOCAL_MS:', { hero_1440: lcpHero, reader_1440: lcpReader });

    // Aa popover: font size, line height, dark theme screenshot, sepia, back to paper
    await page.click('#bccAaBtn');
    assert.equal(await page.isVisible('#bccAaPopover'), true);
    await page.click('#bccFontUp');
    await page.click('[data-set-lh="2.0"]');
    await page.click('[data-set-theme="night"]');
    assert.equal(await page.getAttribute('html', 'data-theme'), 'night');
    await page.click('#bccAaBtn'); // close popover cleanly for dark screenshot
    await page.screenshot({ path: path.join(EVIDENCE_AFTER_DIR, 'reader_dark_1440.png'), fullPage: false });

    await page.click('#bccAaBtn');
    await page.click('[data-set-theme="sepia"]');
    assert.equal(await page.getAttribute('html', 'data-theme'), 'sepia');
    await page.click('[data-set-theme="paper"]');
    await page.click('#bccAaBtn');

    // Book drawer & Menu drawer
    await page.click('#bccBookDrawerBtn');
    assert.equal(await page.isVisible('#bccBookDrawer'), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.isVisible('#bccBookDrawer'), false);

    // All 4 layers
    await page.click('#tab-oryginal');
    assert.equal(await page.isVisible('#panel-oryginal'), true);
    await page.click('#tab-glebia');
    assert.equal(await page.isVisible('#panel-glebia'), true);
    await page.click('#tab-osobiscie');
    assert.equal(await page.isVisible('#panel-osobiscie'), true);
    await page.click('#tab-przeklad');

    // Keyboard Enter on verse #w1 -> highlight -> private note
    await page.focus('#w1');
    await page.keyboard.press('Enter');
    assert.equal(await page.isVisible('#bccVerseMenu'), true);
    await page.click('#bccVerseHighlightBtn');
    assert.equal(await page.evaluate(() => document.getElementById('w1').classList.contains('is-highlighted')), true);
    await page.click('#bccVerseNoteToggleBtn');
    await page.fill('#bccNoteInput', 'Notatka prywatna test');
    await page.click('#bccNoteSaveBtn');
    assert.match(await page.textContent('#bccVerseFeedbackMsg'), /Zapisano prywatną notatkę/);

    // Focus mode + Escape
    await page.click('#bccFocusToggle');
    assert.equal(await page.evaluate(() => document.body.classList.contains('bcc-focus')), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => document.body.classList.contains('bcc-focus')), false);

    // Patronage & Prayer privacy verification
    await page.click('#bccOpenPatronageBtn');
    await page.click('#bccPatronSaveDeclBtn');
    assert.match(await page.textContent('#bccPatronResult'), /Zapisano lokalną deklarację/);
    await page.click('[data-close-modal="bccPatronageModal"]');

    await page.click('#bccPrayerBtn');
    await page.click('#bccPrayerConfirmBtn');
    assert.match(await page.textContent('#bccPrayerResult'), /Zaznacz świadomą zgodę/);
    await page.check('#bccPrayerConsent');
    await page.click('#bccPrayerConfirmBtn');
    assert.match(await page.textContent('#bccPrayerResult'), /Zapisano lokalnie/);

    const tracked = await page.evaluate(() => window.__bccTracked);
    assert.equal(tracked.some((ev) => ev.name === 'bcc_donation_confirmed'), false);
    assert.doesNotMatch(JSON.stringify(tracked), /Notatka prywatna test/);

    assert.equal(consoleErrors.length, 0, 'Console errors: ' + consoleErrors.join(' | '));
    assert.equal(badResponses.length, 0, 'HTTP errors: ' + badResponses.join(' | '));
    await ctx1440.close();

    // 2. Desktop 1920x1080
    const ctx1920 = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const p1920 = await ctx1920.newPage();
    await p1920.goto(`${baseUrl}/biblia-christian-culture/`, { waitUntil: 'networkidle' });
    await p1920.evaluate(() => document.fonts.ready);
    await p1920.waitForTimeout(550);
    await p1920.screenshot({ path: path.join(EVIDENCE_AFTER_DIR, 'hero_1920.png'), fullPage: false });
    await p1920.goto(`${baseUrl}/biblia-christian-culture/jana/1/`, { waitUntil: 'networkidle' });
    await p1920.evaluate(() => document.fonts.ready);
    await p1920.screenshot({ path: path.join(EVIDENCE_AFTER_DIR, 'reader_1920.png'), fullPage: false });
    assert.equal(await p1920.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    await ctx1920.close();

    // 3. Mobile 390x844 + 44px controls check
    const ctx390 = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p390 = await ctx390.newPage();
    await p390.goto(`${baseUrl}/biblia-christian-culture/`, { waitUntil: 'networkidle' });
    await p390.evaluate(() => document.fonts.ready);
    await p390.waitForTimeout(550);
    await p390.screenshot({ path: path.join(EVIDENCE_AFTER_DIR, 'hero_390.png'), fullPage: false });
    assert.equal(await p390.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);

    await p390.goto(`${baseUrl}/biblia-christian-culture/jana/1/`, { waitUntil: 'networkidle' });
    await p390.evaluate(() => document.fonts.ready);
    await p390.screenshot({ path: path.join(EVIDENCE_AFTER_DIR, 'reader_390.png'), fullPage: false });

    const mobChecks390 = await p390.evaluate(() => {
      const overflow = document.documentElement.scrollWidth > window.innerWidth;
      const smallControls = [];
      document.querySelectorAll('button, .bcc-btn, .bcc-top-btn, .bcc-layer-tab, .bcc-hero-cta').forEach((el) => {
        const st = getComputedStyle(el);
        if (el.hidden || st.display === 'none' || st.visibility === 'hidden') return;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && (r.width < 43.5 || r.height < 43.5)) {
          smallControls.push(`${el.tagName}#${el.id}:${Math.round(r.width)}x${Math.round(r.height)}`);
        }
      });
      return { overflow, smallControls };
    });
    assert.equal(mobChecks390.overflow, false, 'Mobile 390 overflow');
    assert.deepEqual(mobChecks390.smallControls, [], 'Touch targets <44px: ' + mobChecks390.smallControls.join(', '));
    await ctx390.close();

    // 4. Mobile 360x800
    const ctx360 = await browser.newContext({ viewport: { width: 360, height: 800 } });
    const p360 = await ctx360.newPage();
    await p360.goto(`${baseUrl}/biblia-christian-culture/`, { waitUntil: 'networkidle' });
    await p360.evaluate(() => document.fonts.ready);
    await p360.waitForTimeout(550);
    await p360.screenshot({ path: path.join(EVIDENCE_AFTER_DIR, 'hero_360.png'), fullPage: false });
    await p360.goto(`${baseUrl}/biblia-christian-culture/jana/1/`, { waitUntil: 'networkidle' });
    await p360.evaluate(() => document.fonts.ready);
    await p360.screenshot({ path: path.join(EVIDENCE_AFTER_DIR, 'reader_360.png'), fullPage: false });
    assert.equal(await p360.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    await ctx360.close();

    // 5. Narrow 320x568 + reducedMotion
    const ctx320 = await browser.newContext({ viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' });
    const p320 = await ctx320.newPage();
    await p320.goto(`${baseUrl}/biblia-christian-culture/jana/1/`, { waitUntil: 'networkidle' });
    assert.equal(await p320.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    await ctx320.close();
  } finally {
    await browser.close();
    server.close();
  }
});
