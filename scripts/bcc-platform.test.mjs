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

test('BCC Data v0.5.0 & Workflow Gate: 879 verses (JHN 1-21 complete), 7 pericopes in J1, study layers preserved, published via L0 decision BCC-DEC-006', () => {
  const val = runBccValidation();
  assert.equal(val.ok, true, val.errors.join('; '));
  assert.equal(val.stats.booksCount, 66);
  assert.equal(val.stats.publishedChapters, 21);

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
    }
  }

  for (const rel of ['index.html', 'jana/index.html', 'jana/1/index.html', 'jana/5/index.html', 'jana/10/index.html', 'jana/15/index.html', 'jana/21/index.html', 'jana/1/tekst/index.html']) {
    const html = fs.readFileSync(path.join(BCC_DIR, rel), 'utf8');
    assert.doesNotMatch(html, /Wersja robocza, bez niezależnej recenzji/, `Unexpected technical draft banner in ${rel}`);
    assert.doesNotMatch(html, /Wersja v\d+\.\d+\.\d+/, `Unexpected technical version badge in ${rel}`);
  }

  const szukaj = fs.readFileSync(path.join(ROOT, 'szukaj', 'catalog.json'), 'utf8');
  assert.match(szukaj, /biblia-christian-culture/);
  assert.match(fs.readFileSync(path.join(ROOT, 'sitemaps', 'bcc.xml'), 'utf8'), /\/biblia-christian-culture\/jana\/21\//);
  assert.match(fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8'), /sitemaps\/bcc\.xml/);
  assert.match(fs.readFileSync(path.join(BCC_DIR, 'llms.txt'), 'utf8'), /879 wersetów/);
  assert.match(fs.readFileSync(path.join(ROOT, 'llms.txt'), 'utf8'), /biblia-christian-culture\/llms\.txt/);
});

test('BCC Export Manifest & Cross-Format Snapshot Parity: all 51 verses + 7 pericopes + footnote match across HTML, PDF, EPUB, TXT', async () => {
  const { chapters } = loadBccData();
  const jhn1 = chapters[0];
  const manifestPath = path.join(BCC_DIR, 'exports', 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.revision, '0.5.0');
  assert.equal(manifest.status, 'published');
  assert.ok(manifest.files.length >= 16);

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
    assert.equal(landingChecks.disclosureOpenByDefault, false, '65 untranslated books must be collapsed by default');
    assert.equal(landingChecks.plannedBooksCount, 65, 'Must list all 65 planned books inside disclosure');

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
