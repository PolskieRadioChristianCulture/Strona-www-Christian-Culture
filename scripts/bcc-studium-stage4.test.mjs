import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';

const ROOT = path.resolve(import.meta.dirname, '..');
const ADV_DIR = path.join(ROOT, 'data', 'bcc-study', 'advanced');
const EVIDENCE_DIR = path.join(ROOT, 'scratch', 'studium_stage4_evidence');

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

test('Stage 4 Data Integrity: Concordance Types 10-12 (30 quotes, 14 synonym families, 18 intertextual), Manuscripts (8), Symbols (12), Models (4), Hermeneutics (13), Teacher Templates (12), Zero Forbidden Terms', () => {
  const concAdv = JSON.parse(fs.readFileSync(path.join(ADV_DIR, 'concordance-advanced.json'), 'utf8'));
  const msHerm = JSON.parse(fs.readFileSync(path.join(ADV_DIR, 'manuscripts-hermeneutics.json'), 'utf8'));
  const teacher = JSON.parse(fs.readFileSync(path.join(ADV_DIR, 'teacher-templates.json'), 'utf8'));

  assert.equal(concAdv.quotations.length, 30);
  assert.equal(concAdv.synonymGroups.length, 14);
  assert.equal(concAdv.intertextual.length, 18);
  assert.equal(msHerm.manuscripts.length, 8);
  assert.equal(msHerm.propheticSymbols.length, 12);
  assert.equal(msHerm.propheticModels.length, 4);
  assert.equal(msHerm.hermeneutics.length, 13);
  assert.equal(teacher.templates.length, 12);

  const stage4Files = [
    'biblia-christian-culture/studium/index.html',
    'biblia-christian-culture/css/bcc-studium.css',
    'biblia-christian-culture/js/bcc-studium.js',
    'biblia-christian-culture/js/bcc-studium-stage4.js',
    'data/bcc-study/advanced/concordance-advanced.json',
    'data/bcc-study/advanced/manuscripts-hermeneutics.json',
    'data/bcc-study/advanced/teacher-templates.json',
  ];
  for (const rel of stage4Files) {
    const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.doesNotMatch(txt, /Mission Control/i, `Forbidden Mission Control in ${rel}`);
    assert.doesNotMatch(txt, /\bL0\b/, `Forbidden L0 in ${rel}`);
  }
});

test('Stage 4 Playwright E2E: All 12 Concordance Types, 3-Layer Zero-Hallucination Assistant, Manuscripts, Prophecy & 13 Rules, 12 Teacher Templates (Desktop 1440 + Mobile 390 + 320)', async () => {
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

    // 0. Overview shows 11 tabs & Aktywne · Etap 4
    assert.equal(await page.locator('.st-tab').count(), 11);
    assert.match(await page.textContent('#panel-przeglad'), /Aktywne · Etap 4/);

    // 1. Concordance Types 10, 11, 12
    await page.click('#stTabKonkordancja');
    assert.equal(await page.locator('[data-conc-mode]').count(), 12);

    await page.click('[data-conc-mode="quote"]');
    await page.waitForSelector('#stConcResults .st-hit-card');
    assert.equal(await page.locator('#stConcResults .st-hit-card').count(), 30);

    await page.click('[data-conc-mode="synonym"]');
    await page.waitForFunction(() => document.querySelectorAll('#stConcResults .st-hit-card').length === 14);

    await page.click('[data-conc-mode="intertext"]');
    await page.waitForFunction(() => document.querySelectorAll('#stConcResults .st-hit-card').length === 18);
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'stage4_conc12_1440.png'), fullPage: false });

    // 2. Tab 10: Asystent Studium (3 layers + zero-hallucination guard)
    await page.click('#stTabAsystent');
    await page.waitForSelector('#stAsstInput');
    await page.fill('#stAsstInput', 'Łaska');
    await page.click('#stAsstSubmitBtn');
    await page.waitForSelector('.st-asst-layer.is-source');
    assert.equal(await page.locator('.st-asst-layer').count(), 3);
    assert.match(await page.textContent('#stAsstResults'), /NIE-PISMO/);
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'stage4_assistant_1440.png'), fullPage: false });

    // Zero-hallucination test on nonsense query
    await page.fill('#stAsstInput', 'xyzqwertynonexistent999');
    await page.click('#stAsstSubmitBtn');
    await page.waitForFunction(() => /Brak zweryfikowanego dopasowania/.test(document.getElementById('stAsstResults')?.textContent || ''));

    // Manuscripts (8)
    await page.click('[data-adv-subtab="manuscripts"]');
    await page.waitForFunction(() => document.querySelectorAll('#stAdvContent .st-dict-card').length === 8);
    assert.match(await page.textContent('#stAdvContent'), /Wielki Zwój Izajasza/);

    // Prophecy (12 symbols + 4 models + 13 rules)
    await page.click('[data-adv-subtab="prophecy"]');
    await page.waitForSelector('.st-herm-list');
    assert.equal(await page.locator('.st-herm-list li').count(), 13);

    // 3. Tab 11: Nauczyciel & Konspekty (12 templates)
    await page.click('#stTabNauczyciel');
    await page.waitForSelector('.st-teach-card');
    assert.equal(await page.locator('.st-teach-card').count(), 12);
    await page.selectOption('#stTeachType', 'grupa');
    assert.equal(await page.locator('.st-teach-card').count(), 6);
    await page.selectOption('#stTeachType', 'kazanie');
    assert.equal(await page.locator('.st-teach-card').count(), 6);
    await page.selectOption('#stTeachType', 'all');
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'stage4_teacher_1440.png'), fullPage: false });

    assert.deepEqual(errs, [], `Console errors: ${errs.join(' | ')}`);
    assert.deepEqual(httpErrs, [], `HTTP errors: ${httpErrs.join(' | ')}`);
    await ctx.close();

    // 4. Mobile 390px + 44px touch targets + zero overflow
    const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mPage = await mCtx.newPage();

    for (const [hash, sel, shot] of [
      ['#asystent', '#stAsstInput', 'stage4_mobile_assistant_390.png'],
      ['#nauczyciel', '.st-teach-card', 'stage4_mobile_teacher_390.png'],
    ]) {
      await mPage.goto(`${baseUrl}/biblia-christian-culture/studium/${hash}`, { waitUntil: 'networkidle' });
      await mPage.waitForSelector(sel);
      await mPage.locator(sel).first().scrollIntoViewIfNeeded();
      await mPage.screenshot({ path: path.join(EVIDENCE_DIR, shot), fullPage: false });
      const res = await mPage.evaluate(() => {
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
      assert.equal(res.overflow, false, `Mobile 390 overflow on ${hash}`);
      assert.deepEqual(res.small, [], `Touch targets <44px on ${hash}: ${res.small.join(', ')}`);
    }
    await mCtx.close();

    // 5. Narrow 320px zero overflow
    const c320 = await browser.newContext({ viewport: { width: 320, height: 568 } });
    const p320 = await c320.newPage();
    await p320.goto(`${baseUrl}/biblia-christian-culture/studium/#asystent`, { waitUntil: 'networkidle' });
    await p320.waitForSelector('#stAsstInput');
    assert.equal(await p320.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, '320px overflow on #asystent');
    await p320.goto(`${baseUrl}/biblia-christian-culture/studium/#nauczyciel`, { waitUntil: 'networkidle' });
    await p320.waitForSelector('.st-teach-card');
    assert.equal(await p320.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, '320px overflow on #nauczyciel');
    await c320.close();
  } finally {
    await browser.close();
    server.close();
  }
});
