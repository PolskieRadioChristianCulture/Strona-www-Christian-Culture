import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';
import { isPublicFile } from './cc-release-files.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const STUDY_DATA_DIR = path.join(ROOT, 'data', 'bcc-study');
const EVIDENCE_DIR = path.join(ROOT, 'scratch', 'studium_evidence');

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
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

test('Stage 1 Static Data Integrity, Slugs, Licenses & Cloudflare 20k File Budget', () => {
  const metaPath = path.join(STUDY_DATA_DIR, 'meta.json');
  assert.equal(fs.existsSync(metaPath), true, 'Missing data/bcc-study/meta.json');
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));

  assert.equal(meta.stats.books, 66);
  assert.equal(meta.stats.chapters, 1189);
  assert.ok(meta.stats.bccVerses >= 31000, `Unexpected BCC verse count: ${meta.stats.bccVerses}`);
  assert.equal(meta.stats.xrefEdges, 344799);
  assert.equal(meta.stats.lexiconTotal, 20194);
  assert.equal(meta.books.length, 66);
  assert.equal(meta.provenanceLevels.length, 5);
  assert.ok(meta.licenses.some((l) => l.id === 'ubg-2025' && l.license.includes('CC BY-ND 4.0')));

  // Every single book has a text-pack AND matching public BCC directory
  for (const b of meta.books) {
    assert.equal(fs.existsSync(path.join(STUDY_DATA_DIR, 'text-pack', `${b.id}.json`)), true, `Missing text-pack ${b.id}`);
    assert.equal(fs.existsSync(path.join(ROOT, 'biblia-christian-culture', b.slug, 'index.html')), true, `Missing public book dir ${b.slug}`);
  }

  // Every file in data/bcc-study stays under 1 MB
  let studyFiles = 0;
  function walkStudy(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walkStudy(full);
      else {
        studyFiles += 1;
        const size = fs.statSync(full).size;
        assert.ok(size < 1024 * 1024, `Shard too large (>1MB): ${path.relative(STUDY_DATA_DIR, full)} (${size} bytes)`);
      }
    }
  }
  walkStudy(STUDY_DATA_DIR);
  assert.ok(studyFiles >= 100 && studyFiles <= 220, `Unexpected BCC study file count: ${studyFiles}`);

  // Public files ceiling check (< 19,000 vs Cloudflare Pages 20,000 limit)
  let publicCount = 0;
  function countPublic(dir, prefix = '') {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const rel = prefix ? `${prefix}/${ent.name}` : ent.name;
      if (ent.isDirectory()) {
        if (['.git', 'node_modules', '.wrangler', '.pages-release', 'scratch'].includes(ent.name)) continue;
        countPublic(path.join(dir, ent.name), rel);
      } else if (isPublicFile(rel)) {
        publicCount += 1;
      }
    }
  }
  countPublic(ROOT);
  console.log(`[Budget Check] Public release files: ${publicCount} / 20,000 (Stage 1 added ${studyFiles} data files)`);
  assert.ok(publicCount < 19000, `Public file count too close to 20,000 limit: ${publicCount}`);

  // Zero internal/forbidden terms in Stage 1 public files
  const stageFiles = [
    'biblia-christian-culture/studium/index.html',
    'biblia-christian-culture/css/bcc-studium.css',
    'biblia-christian-culture/js/bcc-studium.js',
    'biblia-christian-culture/js/bcc-studium-bridge.js',
  ];
  for (const rel of stageFiles) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.doesNotMatch(content, /Mission Control/i, `Forbidden term Mission Control in ${rel}`);
    assert.doesNotMatch(content, /\bL0\b/, `Forbidden internal label L0 in ${rel}`);
  }

  // Redirects & edge excludes configured
  const workerSrc = fs.readFileSync(path.join(ROOT, '_worker.js'), 'utf8');
  const redirectsSrc = fs.readFileSync(path.join(ROOT, '_redirects'), 'utf8');
  const routesJson = JSON.parse(fs.readFileSync(path.join(ROOT, '_routes.json'), 'utf8'));
  assert.match(workerSrc, /\/biblia-christian-culture\/studium\//);
  assert.match(redirectsSrc, /^\/studium \/biblia-christian-culture\/studium\/ 301$/m);
  assert.ok(routesJson.exclude.includes('/data/bcc-study/*'));
  assert.ok(routesJson.exclude.includes('/data/bible-scholar/*'));
});

test('Stage 1 Playwright E2E: Studium Hub (5 Tabs, 8 Concordance Types, Compare, Interlinear, Moje Studium) + Reader Integration (Desktop 1440 + Mobile 390 + 320)', async () => {
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  const { server, baseUrl } = await startStaticServer(ROOT);
  const browser = await chromium.launch({ headless: true });

  try {
    // 1. Desktop 1440x900
    const ctx1440 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx1440.newPage();
    const consoleErrors = [];
    const badResponses = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('response', (r) => { if (r.url().startsWith(baseUrl) && r.status() >= 400) badResponses.push(`${r.status()} ${r.url()}`); });

    await page.goto(`${baseUrl}/biblia-christian-culture/studium/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, 'Desktop 1440 overflow on Studium Hub');
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'studium_overview_1440.png'), fullPage: false });

    // Tab 2: Concordance — Test all 8 modes
    await page.click('#stTabKonkordancja');
    // 1. Wyrazowa
    await page.fill('#stConcQuery', 'światłość');
    await page.click('#stConcSearchBtn');
    await page.waitForSelector('#stConcResults .st-hit-card');
    assert.match(await page.textContent('#stConcStatus'), /światłość/);
    assert.ok((await page.locator('#stConcFreq .st-freq-item').count()) >= 5, 'Expected book frequency chart');
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'studium_concordance_1440.png'), fullPage: false });

    // 2. Alfabetyczna A-Z
    await page.click('[data-conc-mode="alpha"]');
    await page.waitForSelector('#stAlphaBar:not([hidden])');
    await page.click('[data-alpha-letter="p"]');
    await page.waitForFunction(() => /Litera P/.test(document.getElementById('stConcStatus')?.textContent || ''));
    assert.match(await page.textContent('#stConcStatus'), /Litera P/);

    // 3. Stronga
    await page.click('[data-conc-mode="strong"]');
    await page.fill('#stConcQuery', 'G3056');
    await page.click('#stConcSearchBtn');
    await page.waitForSelector('#stConcResults .st-hit-card');
    assert.match(await page.textContent('#stConcSummary'), /λόγος/);

    // 4. Hebrajska
    await page.click('[data-conc-mode="hebrew"]');
    await page.fill('#stConcQuery', 'H7225');
    await page.click('#stConcSearchBtn');
    await page.waitForSelector('#stConcResults .st-hit-card');
    assert.match(await page.textContent('#stConcSummary'), /רֵאשִׁית/);

    // 5. Grecka
    await page.click('[data-conc-mode="greek"]');
    await page.fill('#stConcQuery', 'agape');
    await page.click('#stConcSearchBtn');
    await page.waitForSelector('#stConcSummary');
    assert.match(await page.textContent('#stConcSummary'), /G0026|ἀγάπη/);

    // 6. Lematyczna
    await page.click('[data-conc-mode="lemma"]');
    await page.fill('#stConcQuery', 'światłość');
    await page.click('#stConcSearchBtn');
    await page.waitForSelector('#stConcResults .st-hit-card');
    assert.match(await page.textContent('#stConcStatus'), /Lemat „światłość”/);

    // 7. Frazeologiczna
    await page.click('[data-conc-mode="phrase"]');
    await page.fill('#stConcQuery', 'na początku');
    await page.click('#stConcSearchBtn');
    await page.waitForSelector('#stConcResults .st-hit-card');
    assert.match(await page.textContent('#stConcStatus'), /Fraza „na początku”/);

    // 8. Imion i miejsc
    await page.click('[data-conc-mode="entity"]');
    await page.fill('#stConcQuery', 'Dawid');
    await page.click('#stConcSearchBtn');
    await page.waitForSelector('#stConcResults .st-hit-card');
    assert.match(await page.textContent('#stConcStatus'), /Dawid/);

    // Tab 3: Porównywarka BCC <-> UBG-2025
    await page.click('#stTabPorownywarka');
    await page.waitForSelector('#stCmpTable .st-compare-row');
    assert.equal(await page.locator('#stCmpTable .st-compare-row').count(), 51, 'JHN 1 must display 51 parallel rows');
    // Test Joel 4 numbering edge case
    await page.selectOption('#stCmpBook', 'JOL');
    await page.selectOption('#stCmpChapter', '4');
    await page.waitForSelector('#stCmpNotice:not([hidden])');
    assert.match(await page.textContent('#stCmpNotice'), /Uwaga numeracyjna/);

    // Tab 4: Słowo po Słowie (Interlinearny)
    await page.click('#stTabSlowo');
    await page.waitForSelector('#stIlWorkspace .st-token-card');
    assert.ok((await page.locator('#stIlWorkspace .st-token-card').count()) >= 10, 'JHN 1:1 should show Greek tokens');
    await page.click('[data-il-jump="JHN.8.12"]');
    await page.waitForSelector('#stIlArticleBanner:not([hidden])');
    assert.match(await page.textContent('#stIlArticleBanner'), /Słowo po Słowie/);
    await page.click('[data-il-jump="GEN.1.1"]');
    await page.waitForSelector('#stIlWorkspace .st-token-flow.is-rtl');

    // Tab 5: Moje Studium 2.0
    await page.click('#stTabMoje');
    await page.fill('#stJournalRef', 'J 1:1–5');
    await page.fill('#stJournalObs', 'Słowo istniało na początku u Boga.');
    await page.fill('#stJournalInt', 'Chrystus jest odwiecznym Bogiem i źródłem życia.');
    await page.fill('#stJournalApp', 'Rozpocznę dzień od czytania Ewangelii.');
    await page.click('#stJournalSaveBtn');
    assert.equal(await page.textContent('#stMyJournalCount'), '1');

    // Dark theme screenshot on Studium Hub
    await page.click('[data-st-theme="night"]');
    assert.equal(await page.getAttribute('html', 'data-theme'), 'night');
    await page.click('#stTabPorownywarka');
    await page.selectOption('#stCmpBook', 'JHN');
    await page.waitForSelector('#stCmpTable .st-compare-row');
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'studium_night_compare_1440.png'), fullPage: false });
    await page.click('[data-st-theme="paper"]');

    // 2. Reader Integration on /biblia-christian-culture/jana/1/ (Zero bloat on initial load!)
    const initialStudyFetches = [];
    page.on('request', (req) => {
      if (req.url().includes('/data/bcc-study/') || req.url().includes('/data/bible-scholar/') || req.url().includes('/data/bible/')) {
        initialStudyFetches.push(req.url());
      }
    });
    await page.goto(`${baseUrl}/biblia-christian-culture/jana/1/`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#bccStudyStrip');
    assert.equal(initialStudyFetches.length, 0, `Zero study JSONs should load during normal reading, got: ${initialStudyFetches.join(', ')}`);

    // Click Porównaj (UBG-2025)
    await page.click('#bccCompareUbgToggle');
    await page.waitForSelector('.bcc-ubg-inline');
    assert.ok((await page.locator('.bcc-ubg-inline').count()) >= 50, 'Expected UBG-2025 inline comparison verses');
    assert.match(await page.textContent('#bccUbgCreditBar'), /CC BY-ND 4\.0/);

    // Click verse #w1 -> Odsyłacze + Inline BCC preview + Słowo po słowie + 5-color highlight
    await page.click('#w1');
    await page.waitForSelector('#bccVerseXrefsBtn');
    await page.click('#bccVerseXrefsBtn');
    await page.waitForSelector('#bccVerseXrefsPanel .bcc-xref-pills button');
    await page.click('#bccVerseXrefsPanel .bcc-xref-pills button >> nth=0');
    await page.waitForFunction(() => /BCC PL/.test(document.querySelector('#bccVerseXrefsPanel .bcc-xref-preview')?.textContent || ''));
    assert.match(await page.textContent('#bccVerseXrefsPanel .bcc-xref-preview'), /BCC PL/);

    await page.click('#bccVerseInterlinearBtn');
    await page.waitForSelector('#bccVerseInterlinearPanel .bcc-il-card');
    await page.click('#bccVerseInterlinearPanel .bcc-il-card >> nth=4');
    await page.waitForFunction(() => /G3056/.test(document.querySelector('#bccVerseInterlinearPanel .bcc-xref-preview')?.textContent || ''));
    assert.match(await page.textContent('#bccVerseInterlinearPanel .bcc-xref-preview'), /G3056/);

    await page.click('[data-bcc-color="sage"]');
    assert.equal(await page.evaluate(() => document.getElementById('w1').classList.contains('bcc-hl-sage')), true);
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'reader_bridge_1440.png'), fullPage: false });

    assert.deepEqual(consoleErrors, [], `Desktop console errors: ${consoleErrors.join(' | ')}`);
    assert.deepEqual(badResponses, [], `Desktop HTTP errors: ${badResponses.join(' | ')}`);
    await ctx1440.close();

    // 3. Mobile 390x844 (44px touch targets + zero overflow on BOTH Studium Hub and Reader!)
    const ctx390 = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p390 = await ctx390.newPage();
    const mobErrors = [];
    p390.on('console', (m) => { if (m.type() === 'error') mobErrors.push(m.text()); });

    await p390.goto(`${baseUrl}/biblia-christian-culture/studium/`, { waitUntil: 'networkidle' });
    await p390.evaluate(() => document.fonts.ready);
    await p390.screenshot({ path: path.join(EVIDENCE_DIR, 'studium_mobile_390.png'), fullPage: false });

    const mobStudiumCheck = await p390.evaluate(() => {
      const overflow = document.documentElement.scrollWidth > window.innerWidth;
      const small = [];
      document.querySelectorAll('button, .bcc-btn, .st-tab, .st-mode-pill, .st-chip, .st-theme-btn').forEach((el) => {
        const st = getComputedStyle(el);
        if (el.hidden || st.display === 'none' || st.visibility === 'hidden') return;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && (r.width < 43.5 || r.height < 43.5)) {
          small.push(`${el.tagName}.${el.className}#${el.id}:${Math.round(r.width)}x${Math.round(r.height)}`);
        }
      });
      return { overflow, small };
    });
    assert.equal(mobStudiumCheck.overflow, false, 'Mobile 390 overflow on Studium Hub');
    assert.deepEqual(mobStudiumCheck.small, [], `Studium Hub touch targets <44px: ${mobStudiumCheck.small.join(', ')}`);

    await p390.goto(`${baseUrl}/biblia-christian-culture/jana/1/`, { waitUntil: 'networkidle' });
    await p390.waitForSelector('#bccStudyStrip');
    const mobReaderCheck = await p390.evaluate(() => {
      const overflow = document.documentElement.scrollWidth > window.innerWidth;
      const small = [];
      document.querySelectorAll('button, .bcc-btn, .bcc-top-btn, .bcc-layer-tab, .bcc-mobile-bar-btn, .bcc-color-swatch').forEach((el) => {
        const st = getComputedStyle(el);
        if (el.hidden || st.display === 'none' || st.visibility === 'hidden') return;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && (r.width < 43.5 || r.height < 43.5)) {
          small.push(`${el.tagName}#${el.id}:${Math.round(r.width)}x${Math.round(r.height)}`);
        }
      });
      return { overflow, small };
    });
    assert.equal(mobReaderCheck.overflow, false, 'Mobile 390 overflow on Reader with bridge');
    assert.deepEqual(mobReaderCheck.small, [], `Reader touch targets <44px: ${mobReaderCheck.small.join(', ')}`);
    assert.deepEqual(mobErrors, [], `Mobile console errors: ${mobErrors.join(' | ')}`);
    await ctx390.close();

    // 4. Narrow 320x568 zero overflow check
    const ctx320 = await browser.newContext({ viewport: { width: 320, height: 568 } });
    const p320 = await ctx320.newPage();
    await p320.goto(`${baseUrl}/biblia-christian-culture/studium/`, { waitUntil: 'networkidle' });
    assert.equal(await p320.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, '320px overflow on Studium Hub');
    await p320.goto(`${baseUrl}/biblia-christian-culture/jana/1/`, { waitUntil: 'networkidle' });
    assert.equal(await p320.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, '320px overflow on Reader');
    await ctx320.close();
  } finally {
    await browser.close();
    server.close();
  }
});
