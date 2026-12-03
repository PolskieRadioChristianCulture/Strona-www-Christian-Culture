import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import worker from '../_worker.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const SCALED_CHANNELS = [
  { file: 'studium-live.html', containerId: 'app-container' },
  { file: 'spiewajmy-panu-live.html', containerId: 'app-container' },
  { file: 'codzienne-uwielbienie-live.html', containerId: 'app-container' },
  { file: 'apokalipsa-live.html', containerId: 'app-container' },
  { file: 'apokalipsa-ksiega-nadziei-live.html', containerId: 'app-container' },
  { file: 'biblia-spiewana-live.html', containerId: 'app-container' },
  { file: 'nocne-czuwanie-live.html', containerId: 'app-container' },
  { file: 'randki-malzenstwo-live.html', containerId: 'app-container' },
  { file: 'swiadectwa-live.html', containerId: 'app-container' },
  { file: 'tv-epafraz-live.html', containerId: 'app-container' },
  { file: 'wieczor-ze-slowem-bozym-live.html', containerId: 'scene-wrapper' },
  { file: 'cctv24-worship.html', containerId: 'app-container' },
];

const RESPONSIVE_CHANNELS = [
  { file: 'totalny-atak-live.html', containerId: null },
  { file: 'kino-live.html', containerId: null },
];

const WORKING_NONFROZEN_CHANNELS = [
  { file: 'BCM24.html', containerId: 'app-container' },
  { file: 'ambient-sleep-live.html', containerId: 'app-container' },
  { file: 'tvw-women-live.html', containerId: 'app-container' },
  { file: 'cctv24-pl.html', containerId: 'app-container' },
  { file: 'cctv24-global.html', containerId: 'app-container' },
  { file: 'bibleaudio-global.html', containerId: 'app-container' },
  { file: 'master-live.html', containerId: null },
];

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const clean = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\/+/, '');
      const fp = path.join(ROOT, clean);
      if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404);
        res.end();
        return;
      }
      const ext = path.extname(fp).toLowerCase();
      const ct =
        ext === '.html' ? 'text/html; charset=utf-8'
        : ext === '.js' ? 'application/javascript; charset=utf-8'
        : ext === '.css' ? 'text/css; charset=utf-8'
        : 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': ct });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

test('live channels static guard: mobile 16:9 viewport lock & safe scaling order across 14 fixed channels', () => {
  for (const { file } of [...SCALED_CHANNELS, ...RESPONSIVE_CHANNELS]) {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
    assert.ok(html.includes('CC-MOBILE-16X9-VIEWPORT-FIX'), `${file}: must contain CC-MOBILE-16X9-VIEWPORT-FIX`);
    assert.ok(html.includes('100dvh'), `${file}: must lock viewport height with 100dvh`);
  }
  for (const { file } of SCALED_CHANNELS) {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
    assert.equal(
      /(?:window\.innerWidth\s*\|\|\s*document\.documentElement\.clientWidth|window\.innerWidth\s*\/\s*1920)/.test(html),
      false,
      `${file}: must never read raw window.innerWidth ahead of clientWidth/visualViewport`
    );
    assert.ok(html.includes('document.documentElement.clientWidth'), `${file}: uses documentElement.clientWidth`);
    assert.ok(html.includes('window.visualViewport'), `${file}: accounts for window.visualViewport`);
  }
});

test('Playwright Android Portrait (390x844), Landscape (844x390), and Desktop OBS (1920x1080)', async () => {
  const { server, baseUrl } = await startStaticServer();
  const browser = await chromium.launch({ headless: true });

  const abortExternal = async (ctx) => {
    await ctx.route('**/*', (route) => {
      if (route.request().url().startsWith(baseUrl)) route.continue();
      else route.abort();
    });
  };

  try {
    // 1. Android Mobile Portrait (390x844)
    const portraitCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',
    });
    await abortExternal(portraitCtx);

    for (const { file, containerId } of [...SCALED_CHANNELS, ...RESPONSIVE_CHANNELS, ...WORKING_NONFROZEN_CHANNELS]) {
      const page = await portraitCtx.newPage();
      try {
        await page.goto(`${baseUrl}/${file}`, { waitUntil: 'domcontentloaded', timeout: 8000 });
        await page.waitForTimeout(350);
        const m = await page.evaluate((cid) => {
          const vv = window.visualViewport;
          const el = cid ? document.getElementById(cid) : null;
          const r = el ? el.getBoundingClientRect() : null;
          return {
            inW: window.innerWidth,
            inH: window.innerHeight,
            scrW: document.documentElement.scrollWidth,
            vvScale: vv ? Number(vv.scale.toFixed(3)) : 1,
            rect: r ? { x: r.x, y: r.y, w: r.width, h: r.height } : null,
          };
        }, containerId);

        assert.equal(m.inW, 390, `${file} portrait innerWidth must be 390 (got ${m.inW})`);
        assert.equal(m.inH, 844, `${file} portrait innerHeight must be 844 (got ${m.inH})`);
        assert.ok(m.scrW <= 390, `${file} portrait scrollWidth must not overflow 390 (got ${m.scrW})`);
        assert.equal(m.vvScale, 1, `${file} portrait visualViewport.scale must remain 1`);

        if (containerId) {
          assert.ok(m.rect, `${file} portrait must expose #${containerId}`);
          assert.ok(m.rect.x >= 0 && m.rect.x <= 2, `${file} portrait rect.x must be 0..2 (got ${m.rect.x})`);
          assert.ok(m.rect.w >= 388 && m.rect.w <= 392, `${file} portrait rect.w must fit 388..392 (got ${m.rect.w})`);
          assert.ok(m.rect.h >= 217 && m.rect.h <= 221, `${file} portrait rect.h must fit 217..221 (got ${m.rect.h})`);
          assert.ok(m.rect.y >= 308 && m.rect.y <= 316, `${file} portrait rect.y must be centered ~312 (got ${m.rect.y})`);
        }
      } finally {
        await page.close();
      }
    }
    await portraitCtx.close();

    // 2. Android Mobile Landscape (844x390)
    const landscapeCtx = await browser.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',
    });
    await abortExternal(landscapeCtx);

    for (const { file, containerId } of SCALED_CHANNELS) {
      const page = await landscapeCtx.newPage();
      try {
        await page.goto(`${baseUrl}/${file}`, { waitUntil: 'domcontentloaded', timeout: 8000 });
        await page.waitForTimeout(350);
        const m = await page.evaluate((cid) => {
          const el = document.getElementById(cid);
          const r = el ? el.getBoundingClientRect() : null;
          return {
            inW: window.innerWidth,
            inH: window.innerHeight,
            rect: r ? { x: r.x, y: r.y, w: r.width, h: r.height } : null,
          };
        }, containerId);

        assert.equal(m.inW, 844, `${file} landscape innerWidth must be 844`);
        assert.equal(m.inH, 390, `${file} landscape innerHeight must be 390`);
        assert.ok(m.rect, `${file} landscape must expose #${containerId}`);
        assert.ok(m.rect.y >= 0 && m.rect.y <= 2, `${file} landscape rect.y must be 0..2 (got ${m.rect.y})`);
        assert.ok(m.rect.h >= 388 && m.rect.h <= 392, `${file} landscape rect.h must fit 388..392 (got ${m.rect.h})`);
        assert.ok(m.rect.w >= 690 && m.rect.w <= 696, `${file} landscape rect.w must fit 690..696 (got ${m.rect.w})`);
        assert.ok(m.rect.x >= 72 && m.rect.x <= 78, `${file} landscape rect.x must be centered ~75 (got ${m.rect.x})`);
      } finally {
        await page.close();
      }
    }
    await landscapeCtx.close();

    // 3. OBS / Desktop (1920x1080)
    const obsCtx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    await abortExternal(obsCtx);
    for (const { file, containerId } of [
      { file: 'studium-live.html', containerId: 'app-container' },
      { file: 'spiewajmy-panu-live.html', containerId: 'app-container' },
      { file: 'biblia-spiewana-live.html', containerId: 'app-container' },
      { file: 'wieczor-ze-slowem-bozym-live.html', containerId: 'scene-wrapper' },
    ]) {
      const page = await obsCtx.newPage();
      try {
        await page.goto(`${baseUrl}/${file}`, { waitUntil: 'domcontentloaded', timeout: 8000 });
        await page.waitForTimeout(350);
        const r = await page.evaluate((cid) => {
          const b = document.getElementById(cid).getBoundingClientRect();
          return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
        }, containerId);
        assert.deepEqual(r, { x: 0, y: 0, w: 1920, h: 1080 }, `${file} desktop OBS must remain exact 1920x1080`);
      } finally {
        await page.close();
      }
    }
    await obsCtx.close();
  } finally {
    await browser.close();
    server.close();
  }
});

test('worker LIVE_CHANNEL_CLEAN_ROUTES serves all 13 short live aliases with clean canonicalization and fallback', async () => {
  const EXPECTED_ROUTES = {
    '/worship': '/cctv24-worship',
    '/wieczor': '/wieczor-ze-slowem-bozym-live',
    '/wieczor-live': '/wieczor-ze-slowem-bozym-live',
    '/wieczor-ze-slowem-bozym': '/wieczor-ze-slowem-bozym-live',
    '/spokoj-serca': '/wieczor-ze-slowem-bozym-live',
    '/totalny-atak': '/totalny-atak-live',
    '/ksiega-nadziei': '/apokalipsa-ksiega-nadziei-live',
    '/codzienne-uwielbienie': '/spiewajmy-panu-live',
    '/uwielbienie-live': '/spiewajmy-panu-live',
    '/ambient-live': '/ambient-sleep-live',
    '/ambientsleep-live': '/ambient-sleep-live',
    '/ambient-tv': '/ambient-sleep-live',
    '/epafraz': '/tv-epafraz-live',
  };

  for (const [route, targetBase] of Object.entries(EXPECTED_ROUTES)) {
    const htmlFile = `${targetBase.slice(1)}.html`;
    assert.ok(fs.existsSync(path.join(ROOT, htmlFile)), `${route}: target file ${htmlFile} must exist on disk`);
    const sampleHtml = fs.readFileSync(path.join(ROOT, htmlFile), 'utf8');

    // 1. Primary hit on targetBase
    const fetchedPrimary = [];
    const resPrimary = await worker.fetch(
      new Request(`https://polskieradio.cc${route}`),
      {
        ASSETS: {
          fetch: async (req) => {
            fetchedPrimary.push(new URL(req.url).pathname);
            return new Response(sampleHtml, { status: 200, headers: { 'Content-Type': 'text/html' } });
          },
        },
      },
      {}
    );
    assert.equal(resPrimary.status, 200, `${route} primary status`);
    assert.match(resPrimary.headers.get('Content-Type') || '', /text\/html/);
    assert.deepEqual(fetchedPrimary, [targetBase]);

    // 2. Fallback to targetBase.html when pretty targetBase returns 404
    const fetchedFallback = [];
    const resFallback = await worker.fetch(
      new Request(`https://polskieradio.cc${route}`),
      {
        ASSETS: {
          fetch: async (req) => {
            const p = new URL(req.url).pathname;
            fetchedFallback.push(p);
            if (p === `${targetBase}.html`) {
              return new Response(sampleHtml, { status: 200, headers: { 'Content-Type': 'text/html' } });
            }
            return new Response('Not Found', { status: 404 });
          },
        },
      },
      {}
    );
    assert.equal(resFallback.status, 200, `${route} fallback status`);
    assert.deepEqual(fetchedFallback, [targetBase, `${targetBase}.html`]);

    // 3. Canonical 301 for trailing slash and uppercase preserving query params
    for (const variant of [`${route}/?obs=1`, `${route.toUpperCase()}?obs=1`]) {
      const resRedir = await worker.fetch(new Request(`https://polskieradio.cc${variant}`), {}, {});
      assert.equal(resRedir.status, 301, variant);
      assert.equal(resRedir.headers.get('location'), `https://polskieradio.cc${route}?obs=1`);
    }

    // 4. HEAD returns 200 with empty body
    const resHead = await worker.fetch(
      new Request(`https://polskieradio.cc${route}`, { method: 'HEAD' }),
      {
        ASSETS: {
          fetch: async (req) => {
            assert.equal(req.method, 'HEAD');
            return new Response(null, { status: 200 });
          },
        },
      },
      {}
    );
    assert.equal(resHead.status, 200, `${route} HEAD status`);
    assert.equal(await resHead.text(), '');

    // 5. ?in_mcr=1 sets noindex header
    const resMcr = await worker.fetch(
      new Request(`https://polskieradio.cc${route}?in_mcr=1`),
      {
        ASSETS: {
          fetch: async () => new Response(sampleHtml, { status: 200 }),
        },
      },
      {}
    );
    assert.equal(resMcr.status, 200, `${route} ?in_mcr=1 status`);
    assert.equal(resMcr.headers.get('X-Robots-Tag'), 'noindex, follow, noarchive');

    // 6. POST returns 405
    const resPost = await worker.fetch(new Request(`https://polskieradio.cc${route}`, { method: 'POST' }), {}, {});
    assert.equal(resPost.status, 405, `${route} POST status`);
  }
});
