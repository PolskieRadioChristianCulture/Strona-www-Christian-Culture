import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

test('firestore.rules dopuszcza sekcję hero i zapytanie limit(8) dla członków rodziny', () => {
  const rules = fs.readFileSync(path.join(ROOT, 'firestore.rules'), 'utf8');
  assert.match(rules, /'events',\s*'tasks',\s*'shop',\s*'meals',\s*'dates',\s*'prayers',\s*'budget',\s*'hero'/);
  assert.match(rules, /planner_sections\/\{section\}[\s\S]*?request\.query\.limit\s*<=\s*8/);
});

test('rodzina/index.html zapisuje wgraną grafikę Hero w pamięci przeglądarki i zachowuje ją po przeładowaniu', async () => {
  const htmlPath = path.join(ROOT, 'rodzina', 'index.html');
  const htmlBytes = fs.readFileSync(htmlPath);

  const server = http.createServer((req, res) => {
    const cleanUrl = String(req.url || '/').split('?')[0];
    if (cleanUrl === '/rodzina/' || cleanUrl === '/rodzina/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(htmlBytes);
      return;
    }
    if (cleanUrl === '/firebase-config.js') {
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
      res.end('export const db = {};');
      return;
    }
    res.writeHead(404);
    res.end('');
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/rodzina/`;

  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.route('https://www.gstatic.com/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/javascript',
        body: 'export function getApp(){return {};} export function getAuth(){return {};} export function onAuthStateChanged(){return ()=>{};} export class GoogleAuthProvider{setCustomParameters(){}} export function signInWithPopup(){return Promise.resolve();} export function signOut(){return Promise.resolve();} export function collection(){} export function collectionGroup(){} export function doc(){} export function getDoc(){} export function getDocs(){} export function limit(){} export function onSnapshot(){return ()=>{};} export function query(){} export function serverTimestamp(){return null;} export function setDoc(){} export function where(){} export function writeBatch(){return {set(){},commit(){return Promise.resolve();}};}'
      })
    );

    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    const initialSrc = await page.locator('#heroImg').getAttribute('src');
    assert.ok(initialSrc && initialSrc.startsWith('data:image/webp;base64,'));
    assert.equal(await page.locator('#heroResetDesktop').isHidden(), true);

    // Wysokiej rozdzielczości zdjęcie 2000x1125 z szumem/detalami (>300KB PNG) — nie może być degradowane do 540px
    const w = 2000, h = 1125;
    const rawPixels = Buffer.alloc(w * h * 3);
    for (let i = 0; i < rawPixels.length; i += 3) {
      rawPixels[i] = (i * 13) % 256;
      rawPixels[i + 1] = (i * 37) % 256;
      rawPixels[i + 2] = (i * 73) % 256;
    }
    const sampleBuffer = await sharp(rawPixels, { raw: { width: w, height: h, channels: 3 } })
      .jpeg({ quality: 92 })
      .toBuffer();

    await page.locator('#heroFileDesktop').setInputFiles({
      name: 'rodzina-test-photo-hd.jpg',
      mimeType: 'image/jpeg',
      buffer: sampleBuffer
    });

    await page.waitForFunction(() => {
      const img = document.getElementById('heroImg');
      return Boolean(img && img.classList.contains('custom') && img.naturalWidth === 2000);
    }, { timeout: 15000 });

    const uploadedSrc = await page.locator('#heroImg').getAttribute('src');
    const uploadedDims = await page.evaluate(() => {
      const img = document.getElementById('heroImg');
      return { w: img.naturalWidth, h: img.naturalHeight };
    });
    assert.deepEqual(uploadedDims, { w: 2000, h: 1125 }, 'Oryginalna rozdzielczość 2000x1125 musi zostać zachowana');
    assert.ok(uploadedSrc && uploadedSrc.startsWith('data:image/'), 'Hero src powinien być data URL');
    assert.notEqual(uploadedSrc, initialSrc);
    assert.equal(await page.locator('#heroResetDesktop').isHidden(), false);

    const snapshotHeroRaw = await page.evaluate(() => window.__rodzinaSnapshot().hero);
    const snapshotHero = JSON.parse(snapshotHeroRaw);
    assert.ok(snapshotHeroRaw.length <= 750000, `Wersja chmurowa przekroczyła 750KB: ${snapshotHeroRaw.length}`);
    assert.ok(snapshotHero.v >= 2);
    assert.ok(snapshotHero.desktop?.src && snapshotHero.desktop.src.startsWith('data:image/'));

    // Przeładowanie strony musi przywrócić dokładnie pełną rozdzielczość 2000x1125!
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => {
      const img = document.getElementById('heroImg');
      return Boolean(img && img.classList.contains('custom') && img.naturalWidth === 2000);
    }, { timeout: 15000 });

    const reloadedSrc = await page.locator('#heroImg').getAttribute('src');
    assert.equal(reloadedSrc, uploadedSrc, 'Po przeładowaniu strony grafika Hero musi pozostać w 100% oryginalnej jakości');
    assert.equal(await page.locator('#heroResetDesktop').isHidden(), false);

    // Przywrócenie oryginalnej grafiki musi zapisać reset po przeładowaniu
    await page.locator('#heroResetDesktop').click();
    await page.waitForFunction(() => {
      const img = document.getElementById('heroImg');
      return Boolean(img && !img.classList.contains('custom'));
    }, { timeout: 5000 });
    await page.reload({ waitUntil: 'domcontentloaded' });
    assert.equal(await page.locator('#heroImg').getAttribute('src'), initialSrc);
    assert.equal(await page.locator('#heroResetDesktop').isHidden(), true);

    await context.close();
  } finally {
    server.close();
    await browser?.close();
  }
});
