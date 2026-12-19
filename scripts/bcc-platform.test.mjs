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

test('BCC Data v0.8.0 & Workflow Gate: 98 published chapters (JHN 1-21 + 1JN 1-5 + PSA 1-72), study layers preserved, published via BCC-DEC-006/009/010/011', () => {
  const val = runBccValidation();
  assert.equal(val.ok, true, val.errors.join('; '));
  assert.equal(val.stats.booksCount, 66);
  assert.equal(val.stats.publishedChapters, 98);

  const { chapters, changelog } = loadBccData();
  const jhn1 = chapters.find((c) => c.bookId === 'JHN' && c.chapter === 1);
  assert.equal(jhn1.revision, '0.5.0');
  assert.equal(jhn1.status, 'published');
  assert.equal(jhn1.reviewStatus, 'pending');
  assert.equal(jhn1.allowUnreviewedPublication, true);
  assert.equal(jhn1.verses.length, 51);
  assert.equal(jhn1.pericopes.length, 7);
  assert.ok(jhn1.footnotes.length >= 3, 'Audit footnotes preserved');
  assert.ok(jhn1.originalLayer.length >= 51, 'Original layer preserved across all 51 verses');
  assert.ok(jhn1.studyNotes.length >= 7, 'Study notes preserved');
  assert.ok(jhn1.variants.length >= 2, 'Variants preserved');
  assert.ok(jhn1.reflections.length >= 1, 'Reflections preserved');
  assert.ok(changelog.entries.some((e) => e.revision === '0.1.0'), 'v0.1.0 history retained');
  assert.ok(changelog.entries.some((e) => e.revision === '0.4.0'), 'v0.4.0 changelog retained');
  assert.ok(changelog.entries.some((e) => e.revision === '0.5.0' && e.status === 'published'), 'v0.5.0 publish entry added');
  assert.equal(isEligibleForPublicIndex(jhn1), true);

  assert.equal(canTransitionStatus('draft', 'published'), false);
  assert.equal(canTransitionStatus('published', 'in_review'), true);
  assert.equal(fs.existsSync(path.join(BCC_DIR, 'jana', '10', 'index.html')), true);
  assert.equal(fs.existsSync(path.join(BCC_DIR, 'jana', '15', 'index.html')), true);
  assert.equal(fs.existsSync(path.join(BCC_DIR, 'jana', '21', 'index.html')), true);
  assert.equal(fs.existsSync(path.join(BCC_DIR, '1-jana', 'index.html')), true);
  assert.equal(fs.existsSync(path.join(BCC_DIR, '1-jana', '1', 'index.html')), true);
  assert.equal(fs.existsSync(path.join(BCC_DIR, '1-jana', '5', 'index.html')), true);
  assert.equal(fs.existsSync(path.join(BCC_DIR, 'psalmy', 'index.html')), true);
  assert.equal(fs.existsSync(path.join(BCC_DIR, 'psalmy', '1', 'index.html')), true);
  assert.equal(fs.existsSync(path.join(BCC_DIR, 'psalmy', '14', 'index.html')), true);
  assert.equal(fs.existsSync(path.join(BCC_DIR, 'psalmy', '23', 'index.html')), true);
  assert.equal(fs.existsSync(path.join(BCC_DIR, 'psalmy', '31', 'index.html')), true);
  assert.equal(fs.existsSync(path.join(BCC_DIR, 'psalmy', '41', 'index.html')), true);
  assert.equal(fs.existsSync(path.join(BCC_DIR, 'psalmy', '42', 'index.html')), true);
  assert.equal(fs.existsSync(path.join(BCC_DIR, 'psalmy', '51', 'index.html')), true);
  assert.equal(fs.existsSync(path.join(BCC_DIR, 'psalmy', '69', 'index.html')), true);
  assert.equal(fs.existsSync(path.join(BCC_DIR, 'psalmy', '72', 'index.html')), true);
});

test('BCC Public HTML & Security Invariants: indexable + unreviewed label per pkt 25, canonical CC-ONE & GA4, zero Mission Control leak', () => {
  const htmlRelPaths = [
    'index.html',
    'jana/index.html',
    'jana/1/index.html',
    'jana/5/index.html',
    'jana/10/index.html',
    'jana/15/index.html',
    'jana/21/index.html',
    'jana/1/tekst/index.html',
    '1-jana/index.html',
    '1-jana/1/index.html',
    '1-jana/5/index.html',
    '1-jana/1/tekst/index.html',
    'psalmy/index.html',
    'psalmy/1/index.html',
    'psalmy/14/index.html',
    'psalmy/22/index.html',
    'psalmy/23/index.html',
    'psalmy/31/index.html',
    'psalmy/41/index.html',
    'psalmy/42/index.html',
    'psalmy/51/index.html',
    'psalmy/69/index.html',
    'psalmy/72/index.html',
    'psalmy/1/tekst/index.html',
    'psalmy/72/tekst/index.html',
    'metodologia/index.html',
    'postepy/index.html',
    'historia-zmian/index.html',
    'wspolpraca/index.html',
    'zglos-uwage/index.html'
  ];

  for (const rel of htmlRelPaths) {
    const html = fs.readFileSync(path.join(BCC_DIR, rel), 'utf8');
    assert.match(html, /<meta name="robots" content="index, follow"\s*\/>/, `Expected index, follow in ${rel}`);
    assert.doesNotMatch(html, /Mission Control/i, `Forbidden internal term in ${rel}`);
    assert.doesNotMatch(html, /href="\/lumina-login/, `BCC must never redirect to /lumina-login in ${rel}`);
    if (!rel.endsWith('/tekst/index.html')) {
      assert.match(html, /<\/script><script src="\/js\/cc-analytics\.js\?v=20261026_1" defer><\/script>/);
      assert.match(html, /src="\/js\/cc-core\.js\?v=20261128_ccone1" defer data-cc-one="1"/);
      assert.match(html, /\/biblia-christian-culture\/css\/bcc\.css/, `Missing canonical BCC stylesheet in ${rel}`);
      assert.match(html, /\/biblia-christian-culture\/js\/bcc-reader\.js/, `Missing canonical BCC reader script in ${rel}`);
    }
  }

  for (const rel of ['index.html', 'jana/index.html', 'jana/1/index.html', 'jana/5/index.html', 'jana/10/index.html', 'jana/15/index.html', 'jana/21/index.html', 'jana/1/tekst/index.html', '1-jana/index.html', '1-jana/1/index.html', '1-jana/5/index.html', '1-jana/1/tekst/index.html', 'psalmy/index.html', 'psalmy/1/index.html', 'psalmy/14/index.html', 'psalmy/22/index.html', 'psalmy/23/index.html', 'psalmy/31/index.html', 'psalmy/41/index.html', 'psalmy/42/index.html', 'psalmy/51/index.html', 'psalmy/69/index.html', 'psalmy/72/index.html', 'psalmy/1/tekst/index.html', 'psalmy/72/tekst/index.html']) {
    const html = fs.readFileSync(path.join(BCC_DIR, rel), 'utf8');
    assert.doesNotMatch(html, /Wersja robocza, bez niezależnej recenzji/, `Unexpected technical draft banner in ${rel}`);
    assert.doesNotMatch(html, /Wersja v\d+\.\d+\.\d+/, `Unexpected technical version badge in ${rel}`);
    assert.doesNotMatch(html, /Wersja robocza 0\.1/, `Unexpected unstandardized draft badge in ${rel}`);
  }

  const szukaj = fs.readFileSync(path.join(ROOT, 'szukaj', 'catalog.json'), 'utf8');
  assert.match(szukaj, /biblia-christian-culture/);
  assert.match(fs.readFileSync(path.join(ROOT, 'sitemaps', 'bcc.xml'), 'utf8'), /\/biblia-christian-culture\/jana\/21\//);
  assert.match(fs.readFileSync(path.join(ROOT, 'sitemaps', 'bcc.xml'), 'utf8'), /\/biblia-christian-culture\/1-jana\/5\//);
  assert.match(fs.readFileSync(path.join(ROOT, 'sitemaps', 'bcc.xml'), 'utf8'), /\/biblia-christian-culture\/psalmy\/41\//);
  assert.match(fs.readFileSync(path.join(ROOT, 'sitemaps', 'bcc.xml'), 'utf8'), /\/biblia-christian-culture\/psalmy\/72\//);
  assert.match(fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8'), /sitemaps\/bcc\.xml/);
  assert.match(fs.readFileSync(path.join(BCC_DIR, 'llms.txt'), 'utf8'), /879 wersetów/);
  assert.match(fs.readFileSync(path.join(BCC_DIR, 'llms.txt'), 'utf8'), /105 wersetów/);
  assert.match(fs.readFileSync(path.join(BCC_DIR, 'llms.txt'), 'utf8'), /1081 wersetów/);
  assert.match(fs.readFileSync(path.join(ROOT, 'llms.txt'), 'utf8'), /biblia-christian-culture\/llms\.txt/);
});

test('BCC Export Manifest & Cross-Format Snapshot Parity: all 51 verses + 7 pericopes + footnote match across HTML, PDF, EPUB, TXT', async () => {
  const { chapters } = loadBccData();
  const jhn1 = chapters.find((c) => c.bookId === 'JHN' && c.chapter === 1);
  const manifestPath = path.join(BCC_DIR, 'exports', 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.revision, '0.8.0');
  assert.equal(manifest.status, 'published');
  assert.equal(manifest.files.length, 48);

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
  const txtContent = fs.readFileSync(path.join(BCC_DIR, 'exports', 'bcc-jana-01-pl-czytelnicze-v0.5.0.txt'), 'utf8');
  const pdfBuf = fs.readFileSync(path.join(BCC_DIR, 'exports', 'bcc-jana-01-pl-czytelnicze-v0.5.0.pdf'));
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
  assert.doesNotMatch(txtContent, /Wersja robocza|bez niezależnej recenzji|decyzji L0|NOTICE|Wersja 0\.5\.0/);
  assert.doesNotMatch(normPdf, /Wersja robocza|bez niezależnej recenzji|decyzji L0|NOTICE|Wersja 0\.5\.0/);

  // Single source of truth for John 1:1 across landing hero, reader, clean HTML, PDF, TXT, and promo pack
  const landingHtml = fs.readFileSync(path.join(BCC_DIR, 'index.html'), 'utf8');
  const firstSentence = jhn1.verses[0].text.split('.')[0].trim() + '.';
  const normLanding = landingHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  assert.ok(normLanding.includes(firstSentence), `Landing hero missing canonical John 1:1 opening: ${firstSentence}`);
  const promoPath = path.join(ROOT, 'data', 'bcc', 'promo', `jhn-01-v${jhn1.revision}.json`);
  const promoJson = JSON.parse(fs.readFileSync(promoPath, 'utf8'));
  assert.ok(JSON.stringify(promoJson).includes(firstSentence), `Promo JSON missing canonical John 1:1 opening: ${firstSentence}`);
});

test('BCC Playwright Etap 3 Artistic Mastering Audit (1440, 1920, 1024, 768, 390, 360, 320): fonts, single CTA, catalog, fullscreen, CC hide, post-read, modals', async () => {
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

    // Verify Cormorant Garamond loaded for hero H1, single CTA button, and 65 books collapsed in <details>
    const landingChecks = await page.evaluate(() => ({
      h1Font: getComputedStyle(document.querySelector('.bcc-hero h1')).fontFamily,
      cormorantLoaded: document.fonts.check('400 48px "Cormorant Garamond"'),
      primaryCtaText: document.getElementById('bccPrimaryCta')?.textContent?.trim(),
      hasDuplicateContinue: !!document.getElementById('bccContinueLink'),
      disclosureOpenByDefault: document.querySelector('#spis details.bcc-toc-disclosure')?.open,
      plannedBooksCount: document.querySelectorAll('#spis .bcc-toc-planned-list span').length,
    }));
    assert.match(landingChecks.h1Font, /Cormorant Garamond/i);
    assert.equal(landingChecks.cormorantLoaded, true, 'Cormorant Garamond failed to load');
    assert.match(landingChecks.primaryCtaText, /Otwórz Biblię/);
    assert.equal(landingChecks.hasDuplicateContinue, false, 'Duplicate continue button must not exist');
    assert.equal(landingChecks.disclosureOpenByDefault, false, '63 untranslated books must be collapsed by default');
    assert.equal(landingChecks.plannedBooksCount, 63, 'Must list all 63 planned books inside disclosure');

    await page.goto(`${baseUrl}/biblia-christian-culture/jana/1/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    const lcpReader = await page.evaluate(() => Math.round(window.__bccLcp || 0));
    await page.screenshot({ path: path.join(EVIDENCE_AFTER_DIR, 'reader_1440.png'), fullPage: false });
    console.log('LCP_LOCAL_MS:', { hero_1440: lcpHero, reader_1440: lcpReader });

    // Verify Literata in verses, Cormorant in chapter H1, auto-hidden global CC elements, and post-read patronage
    const readerChecks = await page.evaluate(() => {
      const dummyEdge = document.createElement('button');
      dummyEdge.id = 'ccEdgePlusBtn';
      document.body.appendChild(dummyEdge);
      const dummyTop = document.createElement('div');
      dummyTop.id = 'ccFloatingTopBarWrap';
      document.body.appendChild(dummyTop);
      const edgeHidden = getComputedStyle(dummyEdge).display === 'none';
      const topHidden = getComputedStyle(dummyTop).display === 'none';
      dummyEdge.remove();
      dummyTop.remove();
      return {
        bodyIsReader: document.body.classList.contains('bcc-is-reader'),
        h1Font: getComputedStyle(document.querySelector('.bcc-chapter-head h1')).fontFamily,
        versesFont: getComputedStyle(document.querySelector('.bcc-verses')).fontFamily,
        literataLoaded: document.fonts.check('400 22px "Literata"'),
        edgeHidden,
        topHidden,
        postReadInitial: document.querySelector('#misja.bcc-mission-postread')?.classList.contains('is-revealed'),
      };
    });
    assert.equal(readerChecks.bodyIsReader, true);
    assert.match(readerChecks.h1Font, /Cormorant Garamond/i);
    assert.match(readerChecks.versesFont, /Literata/i);
    assert.equal(readerChecks.literataLoaded, true, 'Literata failed to load');
    assert.equal(readerChecks.edgeHidden, true, 'Global CC edge button must auto-hide during reading');
    assert.equal(readerChecks.topHidden, true, 'Global CC topbar must auto-hide');
    assert.equal(readerChecks.postReadInitial, false, 'Patronage should wait until end of reading');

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

    // Keyboard Enter on verse #w1 -> menu opens directly underneath #w1 paragraph -> highlight -> note -> in-page auth modal without redirect
    await page.focus('#w1');
    await page.keyboard.press('Enter');
    assert.equal(await page.isVisible('#bccVerseMenu'), true);
    const menuCheck = await page.evaluate(() => {
      const w1 = document.getElementById('w1');
      const para = w1 && w1.closest('.bcc-para');
      const menu = document.getElementById('bccVerseMenu');
      const requiredBtns = ['bccVerseHighlightBtn', 'bccVerseNoteToggleBtn', 'bccVerseProposeBtn', 'bccVerseListenFromBtn', 'bccVerseOrigBtn', 'bccVerseStudyBtn', 'bccVersePersonalBtn'];
      return {
        underParagraph: Boolean(para && menu && para.nextElementSibling === menu),
        allBtnsPresent: requiredBtns.every((id) => Boolean(document.getElementById(id)))
      };
    });
    assert.equal(menuCheck.underParagraph, true, 'Verse action window must open directly beneath the clicked verse paragraph');
    assert.equal(menuCheck.allBtnsPresent, true, 'All verse functions must be present inside #bccVerseMenu');

    await page.click('#bccVerseProposeBtn');
    assert.equal(await page.isVisible('#bccProposalPanel'), true);
    await page.click('#bccProposalLoginBtn');
    assert.equal(await page.isVisible('#bccAuthModal'), true, 'Login must open in-page modal #bccAuthModal without leaving BCC');
    assert.match(page.url(), /\/biblia-christian-culture\/jana\/1\/$/);
    await page.click('[data-close-modal="bccAuthModal"]');
    assert.equal(await page.isVisible('#bccAuthModal'), false);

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

    // Fullscreen reading mode + exit button
    await page.click('#bccFullscreenToggle');
    assert.equal(await page.evaluate(() => document.body.classList.contains('bcc-fullscreen')), true);
    assert.equal(await page.isVisible('#bccFocusExitBtn'), true);
    await page.click('#bccFocusExitBtn');
    assert.equal(await page.evaluate(() => document.body.classList.contains('bcc-fullscreen')), false);

    // Scroll to end of chapter -> reveals post-read patronage & verify all 6 action buttons sit on a single row on desktop
    await page.locator('#bccChapterEndSentinel').scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    assert.equal(await page.evaluate(() => document.querySelector('#misja.bcc-mission-postread')?.classList.contains('is-revealed')), true, 'Patronage must reveal after reaching end of chapter');
    const actionRowsDesktop = await page.evaluate(() => {
      const tops = [...document.querySelectorAll('#misja .bcc-actions > *')].map((el) => Math.round(el.getBoundingClientRect().top));
      return { count: tops.length, uniqueTops: [...new Set(tops)] };
    });
    assert.equal(actionRowsDesktop.count, 6);
    assert.equal(actionRowsDesktop.uniqueTops.length, 1, `Expected all 6 desktop buttons on 1 row, got tops: ${actionRowsDesktop.uniqueTops.join(', ')}`);

    // Exports modal, ElevenReader modal, Share modal
    assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById('bccMobileBar')).display !== 'none'), false, 'Desktop 1440 must hide mobile thumb bar');
    await page.click('#bccOpenExportsModalBtn');
    assert.equal(await page.isVisible('#bccExportsModal'), true);
    assert.ok((await page.locator('#bccExportsModalList a').count()) >= 4, 'Exports modal must list PDF/EPUB/TXT downloads');
    await page.click('#bccExportTabStudy');
    assert.equal(await page.locator('#bccExportsModalList a[data-bcc-export-profile="studyjne"]').count() >= 4, true, 'Study tab must switch to studyjne exports');
    await page.click('#bccExportTabReader');
    await page.click('[data-close-modal="bccExportsModal"]');

    await page.click('#bccMissionElevenBtn');
    assert.equal(await page.isVisible('#bccElevenModal'), true);
    await page.click('[data-close-modal="bccElevenModal"]');

    await page.click('#bccShareOpenBtn');
    assert.equal(await page.isVisible('#bccShareModal'), true);
    assert.ok((await page.getAttribute('#bccShareWaLink', 'href')).includes('Na%20pocz'), 'WhatsApp share link must carry canonical verse');
    await page.click('[data-close-modal="bccShareModal"]');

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
    await page.click('[data-close-modal="bccPrayerModal"]');

    const tracked = await page.evaluate(() => {
      const fromDl = (window.dataLayer || [])
        .filter((x) => x && x[0] === 'event')
        .map((x) => ({ name: x[1], params: x[2] || {} }));
      return (window.__bccTracked || []).concat(fromDl);
    });
    assert.equal(tracked.some((ev) => ev.name === 'bcc_donation_confirmed'), false);
    assert.equal(tracked.some((ev) => ev.name === 'bcc_layer_toggle' && ev.params?.service_group === 'biblia_bcc'), true, 'Expected bcc_layer_toggle GA4 event with service_group=biblia_bcc');
    assert.equal(tracked.some((ev) => ev.name === 'bcc_verse_action' && ev.params && ev.params.action === 'note_save'), true, 'Expected bcc_verse_action GA4 event');
    assert.equal(tracked.some((ev) => ev.name === 'bcc_prayer_save'), true, 'Expected bcc_prayer_save GA4 event');
    assert.doesNotMatch(JSON.stringify(tracked), /Notatka prywatna test|JHN\.1\.1/);

    // Returning user on landing page sees adapted single primary CTA ("Kontynuuj: Ewangelia Jana 1")
    await page.goto(`${baseUrl}/biblia-christian-culture/`, { waitUntil: 'networkidle' });
    assert.match(await page.textContent('#bccPrimaryCta'), /Kontynuuj: Ewangelia Jana 1/);

    assert.equal(consoleErrors.length, 0, 'Console errors: ' + consoleErrors.join(' | '));
    assert.equal(badResponses.length, 0, 'HTTP errors: ' + badResponses.join(' | '));
    await ctx1440.close();

    // 1b. Tablet 768x1024 (portrait) & 1024x768 (landscape)
    for (const tvp of [
      { name: 'tablet_768', width: 768, height: 1024 },
      { name: 'tablet_1024', width: 1024, height: 768 }
    ]) {
      const ctxTab = await browser.newContext({ viewport: { width: tvp.width, height: tvp.height } });
      const pTab = await ctxTab.newPage();
      await pTab.goto(`${baseUrl}/biblia-christian-culture/`, { waitUntil: 'networkidle' });
      await pTab.evaluate(() => document.fonts.ready);
      await pTab.waitForTimeout(550);
      await pTab.screenshot({ path: path.join(EVIDENCE_AFTER_DIR, `hero_${tvp.name}.png`), fullPage: false });
      assert.equal(await pTab.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `${tvp.name} hero overflow`);
      await pTab.goto(`${baseUrl}/biblia-christian-culture/jana/1/`, { waitUntil: 'networkidle' });
      await pTab.evaluate(() => document.fonts.ready);
      await pTab.screenshot({ path: path.join(EVIDENCE_AFTER_DIR, `reader_${tvp.name}.png`), fullPage: false });
      assert.equal(await pTab.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `${tvp.name} reader overflow`);
      await ctxTab.close();
    }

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
      document.querySelectorAll('button, .bcc-btn, .bcc-top-btn, .bcc-layer-tab, .bcc-hero-cta, .bcc-mobile-bar-btn').forEach((el) => {
        const st = getComputedStyle(el);
        if (el.hidden || st.display === 'none' || st.visibility === 'hidden') return;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && (r.width < 43.5 || r.height < 43.5)) {
          smallControls.push(`${el.tagName}#${el.id}:${Math.round(r.width)}x${Math.round(r.height)}`);
        }
      });
      const mobBar = document.getElementById('bccMobileBar');
      const mobBarVisible = Boolean(mobBar && getComputedStyle(mobBar).display !== 'none');
      return { overflow, smallControls, mobBarVisible };
    });
    assert.equal(mobChecks390.overflow, false, 'Mobile 390 overflow');
    assert.equal(mobChecks390.mobBarVisible, true, 'Mobile 390 must display bottom thumb bar');
    assert.deepEqual(mobChecks390.smallControls, [], 'Touch targets <44px: ' + mobChecks390.smallControls.join(', '));

    await p390.click('#bccOpenExportsModalBtn');
    const exportsGeom390 = await p390.evaluate(() => {
      const modal = document.querySelector('#bccExportsModal .bcc-modal');
      const mr = modal.getBoundingClientRect();
      const items = [...document.querySelectorAll('#bccExportsModalList .bcc-export-item')];
      const clipped = items.filter((el) => {
        const r = el.getBoundingClientRect();
        return r.left < mr.left - 1 || r.right > mr.right + 1 || el.scrollWidth > el.clientWidth + 2;
      }).map((el) => el.textContent.trim());
      return { count: items.length, clipped };
    });
    assert.ok(exportsGeom390.count >= 4, 'Exports modal 390 must show items');
    assert.deepEqual(exportsGeom390.clipped, [], 'Clipped export items on 390px: ' + exportsGeom390.clipped.join(', '));
    await p390.click('[data-close-modal="bccExportsModal"]');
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

    // 5. Narrow 320x568 + reducedMotion + zero clipping in Exports Modal
    const ctx320 = await browser.newContext({ viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' });
    const p320 = await ctx320.newPage();
    await p320.goto(`${baseUrl}/biblia-christian-culture/jana/1/`, { waitUntil: 'networkidle' });
    assert.equal(await p320.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    await p320.click('#bccOpenExportsModalBtn');
    const exportsGeom320 = await p320.evaluate(() => {
      const modal = document.querySelector('#bccExportsModal .bcc-modal');
      const mr = modal.getBoundingClientRect();
      const items = [...document.querySelectorAll('#bccExportsModalList .bcc-export-item')];
      const clipped = items.filter((el) => {
        const r = el.getBoundingClientRect();
        return r.left < mr.left - 1 || r.right > mr.right + 1 || el.scrollWidth > el.clientWidth + 2;
      }).map((el) => el.textContent.trim());
      return { count: items.length, clipped };
    });
    assert.ok(exportsGeom320.count >= 4, 'Exports modal 320 must show items');
    assert.deepEqual(exportsGeom320.clipped, [], 'Clipped export items on 320px: ' + exportsGeom320.clipped.join(', '));
    await ctx320.close();
  } finally {
    await browser.close();
    server.close();
  }
});

test('BCC Share: All 21 chapters static HTML + JS + Mobile (1,2,8,21) & selected non-first verse', async () => {
  const { chapters } = loadBccData();
  const jhnChapters = chapters
    .filter((c) => c.bookId === 'JHN')
    .sort((a, b) => a.chapter - b.chapter);
  assert.equal(jhnChapters.length, 21, 'Must have 21 Gospel of John chapters');

  function decodeHtmlEntities(str) {
    return str
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>');
  }

  function extractAttr(tagHtml, attrName) {
    const m = tagHtml.match(new RegExp(`${attrName}="([^"]*)"`));
    return m ? decodeHtmlEntities(m[1]) : '';
  }

  function verifySharePayload({ chNum, vNum, vText, waHref, fbHref, xHref, copiedText, nativePayload, isVerseSpecific }) {
    const padCh = String(chNum).padStart(2, '0');
    const expectedUtmContent = `jhn_${padCh}`;
    const expectedSig = `— J ${chNum},${vNum} (Biblia Christian Culture)`;
    const expectedQuote = `„${vText}” ${expectedSig}`;
    const expectedHash = isVerseSpecific ? `#w${vNum}` : '';
    const expectedBasePath = `/biblia-christian-culture/jana/${chNum}/`;

    // WhatsApp
    const waParsed = new URL(waHref);
    assert.equal(waParsed.hostname, 'wa.me');
    const waText = waParsed.searchParams.get('text') || '';
    assert.ok(waText.includes(expectedQuote), `J ${chNum}:${vNum} WA text must include exact quote+sig`);
    const waLinkMatch = waText.match(/https:\/\/polskieradio\.cc\/biblia-christian-culture\/\S+/);
    assert.ok(waLinkMatch, `J ${chNum}:${vNum} WA text must contain canonical URL`);
    const waTarget = new URL(waLinkMatch[0]);
    assert.equal(waTarget.pathname, expectedBasePath);
    assert.equal(waTarget.hash, expectedHash);
    assert.equal(waTarget.searchParams.get('utm_source'), 'whatsapp');
    assert.equal(waTarget.searchParams.get('utm_medium'), 'social');
    assert.equal(waTarget.searchParams.get('utm_campaign'), 'bcc_launch');
    assert.equal(waTarget.searchParams.get('utm_content'), expectedUtmContent);

    // Facebook
    const fbParsed = new URL(fbHref);
    assert.equal(fbParsed.hostname, 'www.facebook.com');
    const fbTargetStr = fbParsed.searchParams.get('u') || '';
    const fbTarget = new URL(fbTargetStr);
    assert.equal(fbTarget.pathname, expectedBasePath);
    assert.equal(fbTarget.hash, expectedHash);
    assert.equal(fbTarget.searchParams.get('utm_source'), 'facebook');
    assert.equal(fbTarget.searchParams.get('utm_medium'), 'social');
    assert.equal(fbTarget.searchParams.get('utm_campaign'), 'bcc_launch');
    assert.equal(fbTarget.searchParams.get('utm_content'), expectedUtmContent);

    // X
    const xParsed = new URL(xHref);
    assert.equal(xParsed.hostname, 'x.com');
    const xText = xParsed.searchParams.get('text') || '';
    assert.ok(xText.includes(expectedQuote), `J ${chNum}:${vNum} X text must include exact quote+sig`);
    const xLinkMatch = xText.match(/https:\/\/polskieradio\.cc\/biblia-christian-culture\/\S+/);
    assert.ok(xLinkMatch, `J ${chNum}:${vNum} X text must contain canonical URL`);
    const xTarget = new URL(xLinkMatch[0]);
    assert.equal(xTarget.pathname, expectedBasePath);
    assert.equal(xTarget.hash, expectedHash);
    assert.equal(xTarget.searchParams.get('utm_source'), 'x');
    assert.equal(xTarget.searchParams.get('utm_medium'), 'social');
    assert.equal(xTarget.searchParams.get('utm_campaign'), 'bcc_launch');
    assert.equal(xTarget.searchParams.get('utm_content'), expectedUtmContent);

    if (copiedText !== undefined) {
      assert.equal(copiedText, `${expectedQuote} — https://polskieradio.cc${expectedBasePath}${expectedHash}`);
    }
    if (nativePayload !== undefined) {
      assert.equal(nativePayload.text, expectedQuote);
      assert.equal(nativePayload.url, `https://polskieradio.cc${expectedBasePath}${expectedHash}`);
    }
  }

  // 1. Static HTML pre-JS check across all 21 chapters
  for (const ch of jhnChapters) {
    const chNum = ch.chapter;
    const padCh = String(chNum).padStart(2, '0');
    const v1 = ch.verses.find((v) => v.number === 1);
    assert.ok(v1, `Chapter ${chNum} must have verse 1`);
    const htmlPath = path.join(BCC_DIR, 'jana', String(chNum), 'index.html');
    const html = fs.readFileSync(htmlPath, 'utf8');

    const btnMatch = html.match(/<button[^>]*id="bccShareOpenBtn"[^>]*>/);
    const waMatch = html.match(/<a[^>]*id="bccShareWaLink"[^>]*>/);
    const fbMatch = html.match(/<a[^>]*id="bccShareFbLink"[^>]*>/);
    const xMatch = html.match(/<a[^>]*id="bccShareXLink"[^>]*>/);
    assert.ok(btnMatch && waMatch && fbMatch && xMatch, `Chapter ${chNum} HTML missing share controls`);

    assert.equal(extractAttr(btnMatch[0], 'data-share-chapter'), String(chNum));
    assert.equal(extractAttr(btnMatch[0], 'data-share-book'), 'JHN');
    assert.equal(extractAttr(btnMatch[0], 'data-share-short-ref'), `J ${chNum}`);
    assert.equal(extractAttr(btnMatch[0], 'data-share-utm-content'), `jhn_${padCh}`);
    assert.equal(extractAttr(btnMatch[0], 'data-share-url'), `https://polskieradio.cc/biblia-christian-culture/jana/${chNum}/`);
    assert.equal(extractAttr(btnMatch[0], 'data-share-quote'), `„${v1.text}” — J ${chNum},1 (Biblia Christian Culture)`);

    verifySharePayload({
      chNum,
      vNum: 1,
      vText: v1.text,
      waHref: extractAttr(waMatch[0], 'href'),
      fbHref: extractAttr(fbMatch[0], 'href'),
      xHref: extractAttr(xMatch[0], 'href'),
      isVerseSpecific: false
    });

    if (chNum > 1) {
      const shareSectionSlice = html.slice(html.indexOf('id="bccShareOpenBtn"'));
      assert.ok(!shareSectionSlice.includes('— J 1,1'), `Chapter ${chNum} static share block must not contain J 1,1`);
      assert.ok(!shareSectionSlice.includes('utm_content=jhn_01'), `Chapter ${chNum} static share block must not contain jhn_01`);
    }
  }

  // 2. Live Browser Verification (Desktop all 21 chapters + Mobile 1, 2, 8, 21 & non-first verse 5)
  const { server, baseUrl } = await startStaticServer(ROOT);
  const browser = await chromium.launch({ headless: true });

  async function installShareMocks(ctx) {
    await ctx.addInitScript(() => {
      window.__shareCaptured = { copied: [], shared: [] };
      try {
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: {
            writeText: (txt) => {
              window.__shareCaptured.copied.push(txt);
              return Promise.resolve();
            }
          }
        });
      } catch {}
      try {
        Object.defineProperty(navigator, 'share', {
          configurable: true,
          value: (payload) => {
            window.__shareCaptured.shared.push(payload);
            return Promise.resolve();
          }
        });
      } catch {}
    });
  }

  try {
    const deskCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await installShareMocks(deskCtx);
    const deskPage = await deskCtx.newPage();

    for (const ch of jhnChapters) {
      const chNum = ch.chapter;
      const v1 = ch.verses.find((v) => v.number === 1);
      await deskPage.goto(`${baseUrl}/biblia-christian-culture/jana/${chNum}/`, { waitUntil: 'networkidle' });
      await deskPage.evaluate(() => {
        window.__shareCaptured.copied = [];
        window.__shareCaptured.shared = [];
      });
      await deskPage.click('#bccShareOpenBtn');
      await deskPage.waitForSelector('#bccShareModal:not([hidden])');
      await deskPage.click('#bccCopyShareLinkBtn');
      await deskPage.click('#bccNativeShareBtn');
      const snap = await deskPage.evaluate(() => ({
        wa: document.getElementById('bccShareWaLink')?.getAttribute('href') || '',
        fb: document.getElementById('bccShareFbLink')?.getAttribute('href') || '',
        x: document.getElementById('bccShareXLink')?.getAttribute('href') || '',
        copied: window.__shareCaptured.copied.slice(),
        shared: window.__shareCaptured.shared.slice()
      }));
      verifySharePayload({
        chNum,
        vNum: 1,
        vText: v1.text,
        waHref: snap.wa,
        fbHref: snap.fb,
        xHref: snap.x,
        copiedText: snap.copied[0],
        nativePayload: snap.shared[0],
        isVerseSpecific: false
      });
      await deskPage.click('#bccShareModal [data-close-modal="bccShareModal"]');
    }
    await deskCtx.close();

    // Mobile (390x844) checks for chapters 1, 2, 8, 21 + verse 5 selection
    const mobCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true
    });
    await installShareMocks(mobCtx);
    const mobPage = await mobCtx.newPage();

    for (const targetCh of [1, 2, 8, 21]) {
      const chData = jhnChapters.find((c) => c.chapter === targetCh);
      const v1 = chData.verses.find((v) => v.number === 1);
      const v5 = chData.verses.find((v) => v.number === 5);
      assert.ok(v1 && v5);

      await mobPage.goto(`${baseUrl}/biblia-christian-culture/jana/${targetCh}/`, { waitUntil: 'networkidle' });
      await mobPage.evaluate(() => {
        window.__shareCaptured.copied = [];
        window.__shareCaptured.shared = [];
      });

      // Default verse 1 via #bccShareOpenBtn
      await mobPage.click('#bccShareOpenBtn');
      await mobPage.waitForSelector('#bccShareModal:not([hidden])');
      await mobPage.click('#bccCopyShareLinkBtn');
      await mobPage.click('#bccNativeShareBtn');
      const v1Snap = await mobPage.evaluate(() => ({
        wa: document.getElementById('bccShareWaLink')?.getAttribute('href') || '',
        fb: document.getElementById('bccShareFbLink')?.getAttribute('href') || '',
        x: document.getElementById('bccShareXLink')?.getAttribute('href') || '',
        copied: window.__shareCaptured.copied.slice(),
        shared: window.__shareCaptured.shared.slice()
      }));
      verifySharePayload({
        chNum: targetCh,
        vNum: 1,
        vText: v1.text,
        waHref: v1Snap.wa,
        fbHref: v1Snap.fb,
        xHref: v1Snap.x,
        copiedText: v1Snap.copied[0],
        nativePayload: v1Snap.shared[0],
        isVerseSpecific: false
      });
      await mobPage.click('#bccShareModal [data-close-modal="bccShareModal"]');

      // Select verse 5 and share via verse action menu (#bccVerseShareBtn)
      await mobPage.evaluate(() => {
        window.__shareCaptured.copied = [];
        window.__shareCaptured.shared = [];
      });
      await mobPage.click('.bcc-v[data-verse-num="5"]');
      await mobPage.waitForSelector('#bccVerseShareBtn');
      await mobPage.click('#bccVerseShareBtn');
      await mobPage.waitForSelector('#bccShareModal:not([hidden])');
      await mobPage.click('#bccCopyShareLinkBtn');
      await mobPage.click('#bccNativeShareBtn');
      const v5Snap = await mobPage.evaluate(() => ({
        wa: document.getElementById('bccShareWaLink')?.getAttribute('href') || '',
        fb: document.getElementById('bccShareFbLink')?.getAttribute('href') || '',
        x: document.getElementById('bccShareXLink')?.getAttribute('href') || '',
        copied: window.__shareCaptured.copied.slice(),
        shared: window.__shareCaptured.shared.slice()
      }));
      verifySharePayload({
        chNum: targetCh,
        vNum: 5,
        vText: v5.text,
        waHref: v5Snap.wa,
        fbHref: v5Snap.fb,
        xHref: v5Snap.x,
        copiedText: v5Snap.copied[0],
        nativePayload: v5Snap.shared[0],
        isVerseSpecific: true
      });
      await mobPage.click('#bccShareModal [data-close-modal="bccShareModal"]');

      // Re-open via bottom #bccShareOpenBtn while verse 5 remains selected
      await mobPage.evaluate(() => {
        window.__shareCaptured.copied = [];
        window.__shareCaptured.shared = [];
      });
      await mobPage.click('#bccShareOpenBtn');
      await mobPage.waitForSelector('#bccShareModal:not([hidden])');
      await mobPage.click('#bccCopyShareLinkBtn');
      await mobPage.click('#bccNativeShareBtn');
      const v5BottomSnap = await mobPage.evaluate(() => ({
        wa: document.getElementById('bccShareWaLink')?.getAttribute('href') || '',
        fb: document.getElementById('bccShareFbLink')?.getAttribute('href') || '',
        x: document.getElementById('bccShareXLink')?.getAttribute('href') || '',
        copied: window.__shareCaptured.copied.slice(),
        shared: window.__shareCaptured.shared.slice()
      }));
      verifySharePayload({
        chNum: targetCh,
        vNum: 5,
        vText: v5.text,
        waHref: v5BottomSnap.wa,
        fbHref: v5BottomSnap.fb,
        xHref: v5BottomSnap.x,
        copiedText: v5BottomSnap.copied[0],
        nativePayload: v5BottomSnap.shared[0],
        isVerseSpecific: true
      });
      await mobPage.click('#bccShareModal [data-close-modal="bccShareModal"]');
    }
    await mobCtx.close();
  } finally {
    await browser.close();
    server.close();
  }
});

test('BCC 1 List Jana (1JN v0.2.0): full 4 layers (105/105 SBLGNT), Comma Johanneum note, linguistic fixes, 16 official exports, modals & search parity', async () => {
  const { chapters, changelog } = loadBccData();
  const oneJohnChapters = chapters
    .filter((c) => c.bookId === '1JN')
    .sort((a, b) => a.chapter - b.chapter);
  assert.equal(oneJohnChapters.length, 5, 'Must have 5 chapters of 1 John');
  const totalVerses = oneJohnChapters.reduce((sum, c) => sum + c.verses.length, 0);
  assert.equal(totalVerses, 105, '1 John must have 105 verses total');
  assert.ok(changelog.entries.some((e) => e.revision === '0.5.1' && e.status === 'published'), 'v0.5.1 changelog entry for 1JN v0.2.0 required');

  const bookIndexHtml = fs.readFileSync(path.join(BCC_DIR, '1-jana', 'index.html'), 'utf8');
  assert.match(bookIndexHtml, /\/biblia-christian-culture\/css\/bcc\.css/);
  assert.match(bookIndexHtml, /\/biblia-christian-culture\/js\/bcc-reader\.js/);
  assert.match(bookIndexHtml, /Pierwszy List Jana/);

  // Data integrity: v0.2.0, BCC-DEC-009, 100% originalLayer, non-empty footnotes/variants/studyNotes/reflections
  for (const ch of oneJohnChapters) {
    assert.equal(ch.revision, '0.2.0', `1JN ch ${ch.chapter} must be v0.2.0`);
    assert.equal(ch.approval?.decisionId, 'BCC-DEC-009', `1JN ch ${ch.chapter} must reference BCC-DEC-009`);
    assert.equal(ch.originalLayer.length, ch.verses.length, `1JN ch ${ch.chapter} must have 100% SBLGNT originalLayer`);
    assert.ok(ch.footnotes.length >= 2, `1JN ch ${ch.chapter} must have footnotes`);
    assert.ok(ch.variants.length >= 2, `1JN ch ${ch.chapter} must have textual variants`);
    assert.ok(ch.studyNotes.length >= 3, `1JN ch ${ch.chapter} must have studyNotes`);
    assert.ok(ch.reflections.length >= 1, `1JN ch ${ch.chapter} must have personal reflection`);
  }

  // Verified linguistic fixes and pure SBLGNT (no Comma Johanneum interpolation in 1 J 5:7 Greek)
  const ch2 = oneJohnChapters.find((c) => c.chapter === 2);
  const ch3 = oneJohnChapters.find((c) => c.chapter === 3);
  const ch4 = oneJohnChapters.find((c) => c.chapter === 4);
  const ch5 = oneJohnChapters.find((c) => c.chapter === 5);
  assert.match(ch2.verses.find((v) => v.number === 22).text, /wypiera się Ojca i Syna/);
  assert.match(ch2.verses.find((v) => v.number === 23).text, /wypiera się Syna, nie ma także Ojca/);
  assert.match(ch3.verses.find((v) => v.number === 20).text, /jeśli nasze serce nas oskarża, to Bóg jest większy/);
  assert.match(ch4.verses.find((v) => v.number === 15).text, /w tym trwa Bóg, a on w Bogu/);
  assert.match(ch4.verses.find((v) => v.number === 16).text, /pokładamy w niej ufność/);
  const orig57 = ch5.originalLayer.find((o) => o.verseId === '1JN.5.7');
  assert.ok(orig57 && orig57.greekFocus.includes('ὅτι τρεῖς εἰσιν οἱ μαρτυροῦντες'), '1JN 5:7 must use pure SBLGNT Greek');
  assert.equal(orig57.greekFocus.includes('οὐρανῷ'), false, '1JN 5:7 originalLayer must NOT contain TR Comma Johanneum');
  assert.ok(ch5.footnotes.some((f) => /Comma Johanneum/i.test(f.text)), '1JN 5 must include Comma Johanneum footnote');

  // Official 1JN exports parity (16 1JN files + 16 JHN files = 32 total, all EPUBCheck PASS)
  const manifest = JSON.parse(fs.readFileSync(path.join(BCC_DIR, 'exports', 'manifest.json'), 'utf8'));
  assert.ok(manifest.files.length >= 32, `Expected >= 32 total export files (JHN + 1JN), got ${manifest.files.length}`);
  const oneJohnExports = manifest.files.filter((f) => f.bookId === '1JN');
  assert.equal(oneJohnExports.length, 16, 'Expected 16 official export files for 1JN');
  for (const f of oneJohnExports) {
    if (f.format === 'EPUB') assert.equal(f.epubcheck, 'PASS', `EPUBCheck must pass for ${f.filename}`);
  }
  const oneJohnTxt = fs.readFileSync(path.join(BCC_DIR, 'exports', 'bcc-1-jana-zakres-01-05-z-05-pl-czytelnicze-v0.2.0.txt'), 'utf8');
  const oneJohnPdfBuf = fs.readFileSync(path.join(BCC_DIR, 'exports', 'bcc-1-jana-zakres-01-05-z-05-pl-czytelnicze-v0.2.0.pdf'));
  const oneJohnParser = new PDFParse({ data: oneJohnPdfBuf });
  const oneJohnParsedPdf = await oneJohnParser.getText();
  await oneJohnParser.destroy();
  const normOneJohnPdf = oneJohnParsedPdf.text.replace(/\s+/g, ' ');
  for (const ch of oneJohnChapters) {
    for (const v of ch.verses) {
      assert.ok(oneJohnTxt.includes(v.text), `Missing verse ${v.id} in 1JN range TXT`);
      assert.ok(normOneJohnPdf.includes(v.text), `Missing verse ${v.id} in 1JN range PDF`);
    }
  }
  assert.ok(normOneJohnPdf.includes('Comma Johanneum'), '1JN range PDF must include Comma Johanneum footnote');
  assert.doesNotMatch(oneJohnTxt, /Wersja robocza|bez niezależnej recenzji|decyzji L0|NOTICE/);

  // Search index parity for BCC + 1JN
  const szukaj = fs.readFileSync(path.join(ROOT, 'szukaj', 'catalog.json'), 'utf8');
  assert.match(szukaj, /\/biblia-christian-culture\//);
  assert.match(szukaj, /\/biblia-christian-culture\/1-jana\//);

  for (const ch of oneJohnChapters) {
    const chNum = ch.chapter;
    const padCh = String(chNum).padStart(2, '0');
    const v1 = ch.verses.find((v) => v.number === 1);
    assert.ok(v1, `1JN ch ${chNum} must have verse 1`);
    const html = fs.readFileSync(path.join(BCC_DIR, '1-jana', String(chNum), 'index.html'), 'utf8');
    assert.match(html, /class="bcc-is-reader"/);
    assert.match(html, /data-book-id="1JN"/);
    assert.match(html, /data-book-scope="1JN"/);
    assert.match(html, new RegExp(`data-share-utm-content="1jn_${padCh}"`));
    assert.ok(html.includes(`— 1 J ${chNum},1 (Biblia Christian Culture)`), `1JN ch ${chNum} missing share signature`);
    assert.ok(html.includes(`utm_content%3D1jn_${padCh}`), `1JN ch ${chNum} missing static utm_content=1jn_${padCh}`);
    for (const v of ch.verses) {
      assert.ok(html.includes(`id="w${v.number}"`), `Missing verse ${v.number} in 1-jana/${chNum}`);
    }
  }

  const { server, baseUrl } = await startStaticServer(ROOT);
  const browser = await chromium.launch({ headless: true });
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const consoleErrors = [];
    const badResponses = [];
    page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
    page.on('response', (res) => { if (res.url().startsWith(baseUrl) && res.status() >= 400) badResponses.push(`${res.status()} ${res.url()}`); });

    for (const ch of oneJohnChapters) {
      const chNum = ch.chapter;
      const padCh = String(chNum).padStart(2, '0');
      await page.goto(`${baseUrl}/biblia-christian-culture/1-jana/${chNum}/`, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      assert.equal(overflow, false, `1-jana/${chNum} overflow on 390px`);
      await page.click('#bccShareOpenBtn');
      await page.waitForSelector('#bccShareModal:not([hidden])');
      const waHref = await page.getAttribute('#bccShareWaLink', 'href');
      const waText = new URL(waHref).searchParams.get('text') || '';
      assert.ok(waText.includes(`— 1 J ${chNum},1 (Biblia Christian Culture)`), `Live WA text missing 1 J ${chNum},1`);
      assert.ok(waText.includes(`utm_content=1jn_${padCh}`), `Live WA URL missing utm_content=1jn_${padCh}`);
      assert.ok(waText.includes(`/biblia-christian-culture/1-jana/${chNum}/`), `Live WA URL missing /1-jana/${chNum}/`);
      await page.click('#bccShareModal [data-close-modal="bccShareModal"]');
    }

    // Verify dynamic modals, all 4 layers, scoped exports, ElevenReader links, and LAST_READ_KEY on 1-jana/5/
    await page.goto(`${baseUrl}/biblia-christian-culture/1-jana/5/`, { waitUntil: 'networkidle' });
    const runtimeCheck = await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('bcc_last_read_v1') || 'null');
      const patronageText = document.getElementById('bccPatronageModal')?.textContent || '';
      const exportsLinks = Array.from(document.querySelectorAll('#bccExportsModalList a')).map((a) => a.getAttribute('href') || '');
      const elevenModal = document.getElementById('bccElevenModal');
      return {
        saved,
        patronageHas1Jn: patronageText.includes('1 List Jana') && patronageText.includes('Rozdział 5'),
        patronageHasJohn: patronageText.includes('Ewangelia Jana'),
        exportsCount: exportsLinks.length,
        exportsAll1Jn: exportsLinks.length > 0 && exportsLinks.every((h) => h.includes('bcc-1-jana-')),
        elevenCleanUrl: elevenModal?.getAttribute('data-clean-text-url') || '',
        elevenEpubUrl: elevenModal?.getAttribute('data-epub-url') || '',
        origText: document.getElementById('panel-oryginal')?.textContent || '',
        glebiaText: document.getElementById('panel-glebia')?.textContent || '',
        osobiscieText: document.getElementById('panel-osobiscie')?.textContent || ''
      };
    });
    assert.equal(runtimeCheck.saved?.label, '1 List Jana 5', 'LAST_READ_KEY must save 1 List Jana 5');
    assert.equal(runtimeCheck.patronageHas1Jn, true, 'Patronage modal must reference 1 List Jana Rozdział 5');
    assert.equal(runtimeCheck.patronageHasJohn, false, 'Patronage modal on 1JN must NOT hardcode Ewangelia Jana');
    assert.equal(runtimeCheck.exportsAll1Jn, true, `Exports modal on 1JN must list only 1JN exports (got ${runtimeCheck.exportsCount})`);
    assert.match(runtimeCheck.elevenCleanUrl, /\/biblia-christian-culture\/1-jana\/5\/tekst\/$/);
    assert.match(runtimeCheck.elevenEpubUrl, /bcc-1-jana-zakres-01-05-z-05-pl-czytelnicze-v0\.2\.0\.epub$/);
    assert.ok(runtimeCheck.origText.includes('ὅτι τρεῖς εἰσιν οἱ μαρτυροῦντες'), 'Layer II must render SBLGNT for 1 J 5:7');
    assert.ok(runtimeCheck.glebiaText.includes('Comma Johanneum'), 'Layer III must render Comma Johanneum variant');
    assert.equal(runtimeCheck.osobiscieText.includes('w przygotowaniu'), false, 'Layer IV must not show placeholder');
    assert.deepEqual(consoleErrors, [], `Console errors on 1JN: ${consoleErrors.join(' | ')}`);
    assert.deepEqual(badResponses, [], `Bad HTTP responses on 1JN: ${badResponses.join(' | ')}`);

    await ctx.close();
  } finally {
    await browser.close();
    server.close();
  }
});

test('BCC Księga Psalmów 1–72 (PSA v0.8.0, Księgi I–II Psałterza): 1 081 verses, 100% Polish WLC RTL, Ketiv/Qere resolved, 16 official exports & Playwright mobile/desktop', async () => {
  const { chapters, changelog } = loadBccData();
  const psaChapters = chapters
    .filter((c) => c.bookId === 'PSA')
    .sort((a, b) => a.chapter - b.chapter);
  assert.equal(psaChapters.length, 72, 'Must have 72 published Psalms (Books I-II)');
  const totalVerses = psaChapters.reduce((sum, c) => sum + c.verses.length, 0);
  assert.equal(totalVerses, 1081, 'Psalms 1-72 must have 1081 canonical verses');
  assert.ok(changelog.entries.some((e) => e.revision === '0.7.0' && e.status === 'published'), 'v0.7.0 changelog entry for PSA 1-41 required');
  assert.ok(changelog.entries.some((e) => e.revision === '0.8.0' && e.status === 'published'), 'v0.8.0 changelog entry for PSA 42-72 required');

  for (const ch of psaChapters) {
    const expectedRev = ch.chapter <= 41 ? '0.7.0' : '0.8.0';
    const expectedDec = ch.chapter <= 41 ? 'BCC-DEC-010' : 'BCC-DEC-011';
    assert.equal(ch.revision, expectedRev, `PSA ${ch.chapter} must be v${expectedRev}`);
    assert.equal(ch.slug, 'psalmy', `PSA ${ch.chapter} must use live slug psalmy`);
    assert.equal(ch.status, 'published', `PSA ${ch.chapter} must be published`);
    assert.equal(ch.approval?.decisionId, expectedDec, `PSA ${ch.chapter} must reference ${expectedDec}`);
    assert.equal(ch.ketivQereAuditStatus, 'VERIFIED_OFFICIAL_WLC_MORPHHB');
    assert.ok(ch.originalLayer.length >= ch.verses.length, `PSA ${ch.chapter} must have full WLC originalLayer`);
    assert.ok(ch.reflections.length >= 1, `PSA ${ch.chapter} must have Warstwa IV reflection`);
    for (const v of ch.verses) {
      assert.doesNotMatch(v.text, /do weryfikacji|BLOCKED|\[…/, `Unresolved placeholder in ${v.id}`);
    }
    for (const o of ch.originalLayer) {
      assert.equal(o.language, 'he');
      assert.equal(o.direction, 'rtl');
      assert.ok(o.hebrewFocus && o.hebrewFocus.length > 0, `Empty hebrewFocus in ${o.id}`);
      assert.doesNotMatch(o.literalGloss, /\b(the|of|and|with|from|his|her|their|your|they|who|which|into|upon|will be)\b/i, `English gloss leak in ${o.id}: ${o.literalGloss}`);
    }
  }

  // Spot-check Book I & Book II Ketiv/Qere, NT quotes, and Book I/II doxologies
  const ps17 = psaChapters.find((c) => c.chapter === 17);
  const ps22 = psaChapters.find((c) => c.chapter === 22);
  const ps30 = psaChapters.find((c) => c.chapter === 30);
  const ps40 = psaChapters.find((c) => c.chapter === 40);
  const ps41 = psaChapters.find((c) => c.chapter === 41);
  const ps45 = psaChapters.find((c) => c.chapter === 45);
  const ps51 = psaChapters.find((c) => c.chapter === 51);
  const ps62 = psaChapters.find((c) => c.chapter === 62);
  const ps68 = psaChapters.find((c) => c.chapter === 68);
  const ps69 = psaChapters.find((c) => c.chapter === 69);
  const ps71 = psaChapters.find((c) => c.chapter === 71);
  const ps72 = psaChapters.find((c) => c.chapter === 72);
  assert.match(ps17.verses.find((v) => v.number === 11).text, /otoczyli/);
  assert.match(ps17.verses.find((v) => v.number === 14).text, /skarbem/);
  assert.match(ps22.verses.find((v) => v.number === 16).text, /przebili moje ręce i moje stopy/);
  assert.ok(ps22.variants.some((va) => /כָּאֲרִי/.test(va.title) && /5\/6ḤevPs/.test(va.title)));
  assert.match(ps30.verses.find((v) => v.number === 3).text, /abym nie zstąpił do dołu/);
  assert.match(ps40.verses.find((v) => v.number === 6).text, /uszy mi otworzyłeś/);
  assert.ok(ps40.variants.some((va) => /Hbr 10,5/.test(va.title)));
  assert.match(ps41.verses.find((v) => v.number === 13).text, /Błogosławiony niech będzie PAN, Bóg Izraela.*Amen i Amen/);
  assert.match(ps45.verses.find((v) => v.number === 6).text, /Twój tron, Boże, trwa na wieki wieków/);
  assert.match(ps51.verses.find((v) => v.number === 10).text, /Stwórz we mnie, Boże, czyste serce/);
  assert.ok(ps51.superscription && /Natana|Natan/.test(ps51.superscription.text), 'Ps 51 must have 2-verse MT superscription');
  assert.match(ps62.verses.find((v) => v.number === 1).text, /Jedynie w Bogu ucisza się moja dusza/);
  assert.match(ps68.verses.find((v) => v.number === 18).text, /Wstąpiłeś na wysokość.*przyjąłeś dary/);
  assert.ok(ps68.variants.some((va) => /Ef 4,8/.test(va.title)));
  assert.match(ps69.verses.find((v) => v.number === 9).text, /gorliwość o Twój dom mnie pożarła/);
  assert.match(ps69.verses.find((v) => v.number === 21).text, /piołun.*octem/);
  assert.ok(ps71.variants.some((va) => /הִרְאִיתַנִי/.test(va.title)));
  assert.match(ps72.verses.find((v) => v.number === 19).text, /cała ziemia niech napełni się Jego chwałą! Amen i Amen!/);
  assert.match(ps72.verses.find((v) => v.number === 20).text, /Tu kończą się modlitwy Dawida, syna Jessego/);

  // 16 official PSA exports (all EPUBCheck PASS) + cross-format parity
  const manifest = JSON.parse(fs.readFileSync(path.join(BCC_DIR, 'exports', 'manifest.json'), 'utf8'));
  assert.equal(manifest.revision, '0.8.0', 'Manifest revision must be 0.8.0');
  const psaExports = manifest.files.filter((f) => f.bookId === 'PSA');
  assert.equal(psaExports.length, 16, 'Expected 16 official export files for PSA 1-72');
  for (const f of psaExports) {
    if (f.format === 'EPUB') assert.equal(f.epubcheck, 'PASS', `EPUBCheck must pass for ${f.filename}`);
  }
  const psaTxt = fs.readFileSync(path.join(BCC_DIR, 'exports', 'bcc-psalmy-zakres-01-72-z-150-pl-czytelnicze-v0.8.0.txt'), 'utf8');
  assert.ok(psaTxt.includes('PAN jest moim Pasterzem'), 'PSA range TXT missing Psalm 23:1');
  assert.ok(psaTxt.includes('Stwórz we mnie, Boże, czyste serce'), 'PSA range TXT missing Psalm 51:10');
  assert.ok(psaTxt.includes('Tu kończą się modlitwy Dawida, syna Jessego'), 'PSA range TXT missing Psalm 72:20');
  assert.doesNotMatch(psaTxt, /Wersja robocza|bez niezależnej recenzji|decyzji L0|NOTICE/);

  const psaPdfBuf = fs.readFileSync(path.join(BCC_DIR, 'exports', 'bcc-psalmy-01-pl-czytelnicze-v0.7.0.pdf'));
  const psaParser = new PDFParse({ data: psaPdfBuf });
  const psaParsedPdf = await psaParser.getText();
  await psaParser.destroy();
  const normPsaPdf = psaParsedPdf.text.replace(/\s+/g, ' ');
  assert.ok(normPsaPdf.includes('Szczęśliwy człowiek'), 'PSA 1 PDF missing Psalm 1:1');

  // Search catalog parity for Psalms 1-72
  const szukaj = fs.readFileSync(path.join(ROOT, 'szukaj', 'catalog.json'), 'utf8');
  assert.match(szukaj, /\/biblia-christian-culture\/psalmy\//);
  assert.match(szukaj, /Księga Psalmów 1–72/);

  // Playwright mobile (390x844) verification across key Psalms (Books I & II)
  const { server, baseUrl } = await startStaticServer(ROOT);
  const browser = await chromium.launch({ headless: true });
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const consoleErrors = [];
    const badResponses = [];
    page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
    page.on('response', (res) => { if (res.url().startsWith(baseUrl) && res.status() >= 400) badResponses.push(`${res.status()} ${res.url()}`); });

    await page.goto(`${baseUrl}/biblia-christian-culture/psalmy/`, { waitUntil: 'networkidle' });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false, '/psalmy/ overflow on 390px');

    for (const chNum of [1, 22, 41, 45, 51, 69, 72]) {
      const padCh = String(chNum).padStart(2, '0');
      await page.goto(`${baseUrl}/biblia-christian-culture/psalmy/${chNum}/`, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      assert.equal(overflow, false, `psalmy/${chNum} overflow on 390px`);
      await page.click('#bccShareOpenBtn');
      await page.waitForSelector('#bccShareModal:not([hidden])');
      const waHref = await page.getAttribute('#bccShareWaLink', 'href');
      const waText = new URL(waHref).searchParams.get('text') || '';
      assert.ok(waText.includes(`— Ps ${chNum},1 (Biblia Christian Culture)`), `Live WA text missing Ps ${chNum},1`);
      assert.ok(waText.includes(`utm_content=psa_${padCh}`), `Live WA URL missing utm_content=psa_${padCh}`);
      await page.click('#bccShareModal [data-close-modal="bccShareModal"]');
    }

    // Check Hebrew RTL layer, scoped exports, and LAST_READ_KEY on psalmy/72/
    await page.click('#tab-oryginal');
    const rtCheck = await page.evaluate(() => {
      const heEl = document.querySelector('#panel-oryginal .bcc-hebrew');
      const exportsLinks = Array.from(document.querySelectorAll('#bccExportsModalList a')).map((a) => a.getAttribute('href') || '');
      const saved = JSON.parse(localStorage.getItem('bcc_last_read_v1') || 'null');
      return {
        heDir: heEl?.getAttribute('dir'),
        heLang: heEl?.getAttribute('lang'),
        heText: heEl?.textContent?.trim() || '',
        exportsAllPsa: exportsLinks.length > 0 && exportsLinks.every((h) => h.includes('bcc-psalmy-')),
        savedLabel: saved?.label
      };
    });
    assert.equal(rtCheck.heDir, 'rtl', 'Warstwa II in PSA must be RTL');
    assert.equal(rtCheck.heLang, 'he', 'Warstwa II in PSA must be lang=he');
    assert.ok(/[\u05D0-\u05EA]/.test(rtCheck.heText), 'Warstwa II must contain pointed Hebrew');
    assert.equal(rtCheck.exportsAllPsa, true, 'Exports modal on PSA must scope to PSA exports');
    assert.equal(rtCheck.savedLabel, 'Księga Psalmów 72', 'LAST_READ_KEY must save Księga Psalmów 72');
    const workerSrc = fs.readFileSync(path.join(ROOT, '_worker.js'), 'utf8');
    assert.ok(workerSrc.includes("'/biblia-christian-culture/psalmow'"), '_worker.js must handle 301 redirect from legacy /psalmow/ to /psalmy/');
    assert.deepEqual(consoleErrors, [], `Console errors on PSA: ${consoleErrors.join(' | ')}`);
    assert.deepEqual(badResponses, [], `Bad HTTP responses on PSA: ${badResponses.join(' | ')}`);
    await ctx.close();
  } finally {
    await browser.close();
    server.close();
  }
});
