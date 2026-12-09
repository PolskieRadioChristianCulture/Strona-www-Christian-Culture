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
import { buildEpubZipBuffer } from './bcc/export-bcc.mjs';

const require = createRequire(import.meta.url);
const { PDFParse } = require('pdf-parse');

const ROOT = path.resolve(import.meta.dirname, '..');
const BCC_DIR = path.join(ROOT, 'biblia-christian-culture');
const EVIDENCE_DIR = 'C:\\Users\\czark\\.gemini\\antigravity\\brain\\db144fde-c11f-407d-ac06-6b4bec418097\\bcc_evidence';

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
        // Return empty stub for external root assets referenced gracefully if absent in subtree
        if (pathname.startsWith('/js/') || pathname.startsWith('/ccn-logo')) {
          if (fs.existsSync(filePath)) {
            res.writeHead(200);
            res.end(fs.readFileSync(filePath));
            return;
          }
        }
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

test('BCC Data & Workflow Gate: blocks unapproved draft leakage, validates 66 books, supports rollback', () => {
  const val = runBccValidation();
  assert.equal(val.ok, true, val.errors.join('; '));
  assert.equal(val.stats.booksCount, 66);
  assert.equal(val.stats.publishedChapters, 0);

  const { chapters } = loadBccData();
  const jhn1 = chapters.find((c) => c.bookId === 'JHN' && c.chapter === 1);
  assert.equal(jhn1.status, 'draft');
  assert.equal(jhn1.coverage, 'partial');
  assert.equal(jhn1.verses.length, 5);
  assert.equal(isEligibleForPublicIndex(jhn1), false);

  assert.equal(canTransitionStatus('draft', 'published'), false);
  assert.equal(canTransitionStatus('draft', 'in_review'), true);
  assert.equal(canTransitionStatus('in_review', 'editor_approved'), true);
  assert.equal(canTransitionStatus('editor_approved', 'published'), true);
  assert.equal(canTransitionStatus('published', 'in_review'), true, 'rollback from published must be allowed');

  // Empty future chapters J 2..21 must not be generated into indexable HTML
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

  // Ensure draft chapters did not leak into public sitemap or search index
  const szukaj = fs.readFileSync(path.join(ROOT, 'szukaj', 'catalog.json'), 'utf8');
  assert.doesNotMatch(szukaj, /biblia-christian-culture\/jana\/1/);
});

test('BCC Export Manifest & Cross-Format Snapshot Parity: HTML, clean HTML, PDF, EPUB, TXT match J 1:1-5', async () => {
  const { chapters } = loadBccData();
  const jhn1 = chapters[0];
  const manifestPath = path.join(BCC_DIR, 'exports', 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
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
  const txtContent = fs.readFileSync(path.join(BCC_DIR, 'exports', 'bcc-jana-01-pl-czytelnicze-v0.1.0.txt'), 'utf8');
  const pdfBuf = fs.readFileSync(path.join(BCC_DIR, 'exports', 'bcc-jana-01-pl-czytelnicze-v0.1.0.pdf'));
  const parser = new PDFParse({ data: pdfBuf });
  const parsedPdf = await parser.getText();
  await parser.destroy();

  const normPdfText = parsedPdf.text.replace(/\s+/g, ' ');
  for (const v of jhn1.verses) {
    assert.ok(readerHtml.includes(v.text), `Missing verse ${v.id} in reader HTML`);
    assert.ok(cleanHtml.includes(v.text), `Missing verse ${v.id} in clean HTML`);
    assert.ok(txtContent.includes(v.text), `Missing verse ${v.id} in TXT`);
    assert.ok(normPdfText.includes(v.text), `Missing verse ${v.id} in PDF text`);
  }
});

test('BCC Playwright Live Audit (1440px, 390px, 320px): zero errors, >=44px targets, layers, themes, keyboard, focus, privacy, screenshots', async () => {
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  const { server, baseUrl } = await startStaticServer(ROOT);
  const browser = await chromium.launch({ headless: true });

  try {
    // 1. Desktop 1440x900
    const ctxDesktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctxDesktop.newPage();
    const consoleErrors = [];
    const badResponses = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('response', (res) => {
      if (res.url().startsWith(baseUrl) && res.status() >= 400) {
        badResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.addInitScript(() => {
      window.__bccTracked = [];
      window.ccTrack = (name, params) => window.__bccTracked.push({ name, params });
    });

    await page.goto(`${baseUrl}/biblia-christian-culture/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'bcc_landing_desktop_1440.png'), fullPage: false });

    const landingOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.equal(landingOverflow, true, 'Desktop landing horizontal overflow detected');

    await page.goto(`${baseUrl}/biblia-christian-culture/jana/1/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'bcc_reader_desktop_1440.png'), fullPage: false });

    // Switch theme -> night -> sepia -> paper
    await page.click('[data-set-theme="night"]');
    assert.equal(await page.getAttribute('html', 'data-theme'), 'night');
    await page.click('[data-set-theme="sepia"]');
    assert.equal(await page.getAttribute('html', 'data-theme'), 'sepia');
    await page.click('[data-set-theme="paper"]');
    assert.equal(await page.getAttribute('html', 'data-theme'), 'paper');

    // Switch all 4 layers
    await page.click('#tab-oryginal');
    assert.equal(await page.isVisible('#panel-oryginal'), true);
    await page.click('#tab-glebia');
    assert.equal(await page.isVisible('#panel-glebia'), true);
    await page.click('#tab-osobiscie');
    assert.equal(await page.isVisible('#panel-osobiscie'), true);
    await page.click('#tab-przeklad');
    assert.equal(await page.isVisible('#panel-przeklad'), true);

    // Keyboard interaction on verse #w1 + highlight + private note
    await page.focus('#w1');
    await page.keyboard.press('Enter');
    assert.equal(await page.isVisible('#bccVerseMenu'), true);
    await page.click('#bccVerseHighlightBtn');
    assert.equal(await page.evaluate(() => document.getElementById('w1').classList.contains('is-highlighted')), true);
    await page.click('#bccVerseNoteToggleBtn');
    await page.fill('#bccNoteInput', 'Moja prywatna notatka testowa');
    await page.click('#bccNoteSaveBtn');
    assert.match(await page.textContent('#bccVerseFeedbackMsg'), /Zapisano prywatną notatkę/);

    // Focus mode + Escape exit
    await page.click('#bccFocusToggle');
    assert.equal(await page.evaluate(() => document.body.classList.contains('bcc-focus-mode')), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => document.body.classList.contains('bcc-focus-mode')), false);

    // Patronage modal & Prayer opt-in privacy verification
    await page.click('#bccOpenPatronageBtn');
    assert.equal(await page.isVisible('#bccPatronageModal'), true);
    await page.click('#bccPatronSaveDeclBtn');
    assert.match(await page.textContent('#bccPatronResult'), /Zapisano lokalną deklarację/);
    await page.click('[data-close-modal="bccPatronageModal"]');

    await page.click('#bccPrayerBtn');
    await page.click('#bccPrayerConfirmBtn');
    assert.match(await page.textContent('#bccPrayerResult'), /Zaznacz świadomą zgodę/);
    await page.check('#bccPrayerConsent');
    await page.click('#bccPrayerConfirmBtn');
    assert.match(await page.textContent('#bccPrayerResult'), /Zapisano lokalnie/);

    // Ensure zero fake donation completion event and zero private notes leaked to analytics
    const tracked = await page.evaluate(() => window.__bccTracked);
    const hasFakeConfirmed = tracked.some((ev) => ev.name === 'bcc_donation_confirmed');
    const serializedTracked = JSON.stringify(tracked);
    assert.equal(hasFakeConfirmed, false, 'Must never emit bcc_donation_confirmed on UI click');
    assert.doesNotMatch(serializedTracked, /Moja prywatna notatka/);

    assert.equal(consoleErrors.length, 0, 'Console errors on desktop: ' + consoleErrors.join(' | '));
    assert.equal(badResponses.length, 0, 'HTTP errors on desktop: ' + badResponses.join(' | '));
    await ctxDesktop.close();

    // 2. Mobile 390x844
    const ctxMob = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobPage = await ctxMob.newPage();
    await mobPage.goto(`${baseUrl}/biblia-christian-culture/`, { waitUntil: 'networkidle' });
    await mobPage.evaluate(() => document.fonts.ready);
    await mobPage.screenshot({ path: path.join(EVIDENCE_DIR, 'bcc_landing_mobile_390.png'), fullPage: false });

    await mobPage.goto(`${baseUrl}/biblia-christian-culture/jana/1/`, { waitUntil: 'networkidle' });
    await mobPage.evaluate(() => document.fonts.ready);
    await mobPage.screenshot({ path: path.join(EVIDENCE_DIR, 'bcc_reader_mobile_390.png'), fullPage: false });

    const mobChecks = await mobPage.evaluate(() => {
      const overflow = document.documentElement.scrollWidth > window.innerWidth;
      const smallControls = [];
      document.querySelectorAll('button, select, .bcc-reader-bar a').forEach((el) => {
        const st = getComputedStyle(el);
        if (el.hidden || st.display === 'none' || st.visibility === 'hidden') return;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && (r.width < 43.5 || r.height < 43.5)) {
          smallControls.push(`${el.tagName}#${el.id}:${Math.round(r.width)}x${Math.round(r.height)}`);
        }
      });
      return { overflow, smallControls };
    });
    assert.equal(mobChecks.overflow, false, 'Mobile 390px overflow');
    assert.deepEqual(mobChecks.smallControls, [], 'Touch targets <44px found: ' + mobChecks.smallControls.join(', '));
    await ctxMob.close();

    // 3. Narrow Mobile 320x568 with reduced motion
    const ctxNarrow = await browser.newContext({ viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' });
    const narrowPage = await ctxNarrow.newPage();
    await narrowPage.goto(`${baseUrl}/biblia-christian-culture/jana/1/`, { waitUntil: 'networkidle' });
    const narrowOverflow = await narrowPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.equal(narrowOverflow, true, '320px narrow mobile horizontal overflow detected');
    await ctxNarrow.close();
  } finally {
    await browser.close();
    server.close();
  }
});
