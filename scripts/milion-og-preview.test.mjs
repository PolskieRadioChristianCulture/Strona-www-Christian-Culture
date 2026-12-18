import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import worker from '../_worker.js';
import {
  MILION_OG_IMAGE_PATH,
  VERIFIED_BASELINE_COUNT,
  parseTemplateBinary,
  renderMilionOgPng,
  resetMilionOgCacheForTests,
  resolveMilionOgCount,
} from '../services/og/milion-og-service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function createMockDb(countOrError) {
  return {
    prepare(sql) {
      return {
        bind() {
          return {
            async first() {
              if (countOrError instanceof Error) throw countOrError;
              if (typeof countOrError === 'function') return countOrError(sql);
              return countOrError === null ? null : { count: countOrError, updated_at: Date.now() };
            },
          };
        },
      };
    },
  };
}

function createMockAssets() {
  return {
    async fetch(request) {
      const url = new URL(request.url);
      let rel = decodeURIComponent(url.pathname).replace(/^\/+/, '');
      if (!rel || url.pathname === '/') rel = 'index.html';
      else if (rel.endsWith('/')) rel += 'index.html';
      let fullPath = path.join(ROOT, rel);
      if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        if (fs.existsSync(fullPath + '.html')) fullPath += '.html';
        else if (fs.existsSync(path.join(ROOT, rel, 'index.html'))) fullPath = path.join(ROOT, rel, 'index.html');
        else return new Response('Not Found', { status: 404 });
      }
      const ext = path.extname(fullPath).toLowerCase();
      const ct = ext === '.html' ? 'text/html; charset=utf-8'
        : ext === '.bin' ? 'application/octet-stream'
        : 'application/octet-stream';
      const body = request.method === 'HEAD' ? null : fs.readFileSync(fullPath);
      return new Response(body, {
        status: 200,
        headers: {
          'Content-Type': ct,
          'ETag': `"asset-${rel}"`,
        },
      });
    },
  };
}

test('OG PNG template renders valid 1200x630 raster PNG under 300 KB and updates only counter band', async () => {
  const tpl = parseTemplateBinary(fs.readFileSync(path.join(ROOT, 'assets', 'og', 'milion-og-template.bin')));
  const png543 = renderMilionOgPng(tpl, 543);
  const png12845 = renderMilionOgPng(tpl, 12845);

  assert.equal(Buffer.from(png543.subarray(0, 8)).toString('hex'), '89504e470d0a1a0a');
  assert.ok(png543.byteLength < 300_000, `PNG too large for WhatsApp: ${png543.byteLength}`);

  const meta543 = await sharp(png543).metadata();
  assert.equal(meta543.format, 'png');
  assert.equal(meta543.width, 1200);
  assert.equal(meta543.height, 630);

  const raw543 = await sharp(png543).removeAlpha().raw().toBuffer();
  const raw12845 = await sharp(png12845).removeAlpha().raw().toBuffer();

  // Rows outside y=290..354 must remain byte-for-byte identical
  const topEnd = 290 * 1200 * 3;
  const botStart = 355 * 1200 * 3;
  assert.equal(raw543.subarray(0, topEnd).equals(raw12845.subarray(0, topEnd)), true);
  assert.equal(raw543.subarray(botStart).equals(raw12845.subarray(botStart)), true);

  // Pixels inside digit slot region (543 vs 12845) must differ
  let diffPixels = 0;
  for (let i = topEnd; i < botStart; i += 3) {
    if (raw543[i] !== raw12845[i] || raw543[i + 1] !== raw12845[i + 1] || raw543[i + 2] !== raw12845[i + 2]) {
      diffPixels += 1;
    }
  }
  assert.ok(diffPixels > 500, `Expected significant pixel changes in digit tiles, got ${diffPixels}`);
});

test('worker /og/milion-counter.png serves live D1 count, resists query spoofing, and supports HEAD & ETag', async () => {
  resetMilionOgCacheForTests();
  const env = {
    milion_db: createMockDb(543),
    ASSETS: createMockAssets(),
  };

  const res = await worker.fetch(new Request(`https://polskieradio.cc${MILION_OG_IMAGE_PATH}?v=543`), env, {});
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'image/png');
  assert.equal(res.headers.get('x-cc-milion-count'), '543');
  assert.equal(res.headers.get('x-cc-milion-source'), 'd1');
  const bytes = new Uint8Array(await res.arrayBuffer());
  const meta = await sharp(bytes).metadata();
  assert.equal(meta.width, 1200);
  assert.equal(meta.height, 630);
  assert.equal(Number(res.headers.get('content-length')), bytes.byteLength);

  // Query spoofing ?v=9999999 must still serve authoritative D1 count
  const spoofRes = await worker.fetch(new Request(`https://polskieradio.cc${MILION_OG_IMAGE_PATH}?v=9999999`), env, {});
  assert.equal(spoofRes.status, 200);
  assert.equal(spoofRes.headers.get('x-cc-milion-count'), '543');

  // HEAD request
  const headRes = await worker.fetch(new Request(`https://polskieradio.cc${MILION_OG_IMAGE_PATH}`, { method: 'HEAD' }), env, {});
  assert.equal(headRes.status, 200);
  assert.equal(headRes.headers.get('content-type'), 'image/png');
  assert.equal(Number(headRes.headers.get('content-length')), bytes.byteLength);
  assert.equal((await headRes.arrayBuffer()).byteLength, 0);

  // ETag conditional request
  const etag = res.headers.get('etag');
  assert.ok(etag);
  const notMod = await worker.fetch(new Request(`https://polskieradio.cc${MILION_OG_IMAGE_PATH}`, { headers: { 'If-None-Match': etag } }), env, {});
  assert.equal(notMod.status, 304);
});

test('outage fallback never renders zeros: falls back to last known good value or verified baseline', async () => {
  resetMilionOgCacheForTests();
  const assets = createMockAssets();

  // Cold isolate during DB outage -> must use verified baseline, never 0
  const coldOutageEnv = { milion_db: createMockDb(new Error('D1 down')), ASSETS: assets };
  const coldRes = await worker.fetch(new Request(`https://polskieradio.cc${MILION_OG_IMAGE_PATH}`), coldOutageEnv, {});
  assert.equal(coldRes.status, 200);
  assert.equal(coldRes.headers.get('x-cc-milion-count'), String(VERIFIED_BASELINE_COUNT));
  assert.equal(coldRes.headers.get('x-cc-milion-source'), 'baseline-fallback');

  // After observing a real higher D1 value (e.g. 777), subsequent outage must retain 777
  resetMilionOgCacheForTests();
  const healthyEnv = { milion_db: createMockDb(777), ASSETS: assets };
  const warmRes = await worker.fetch(new Request(`https://polskieradio.cc${MILION_OG_IMAGE_PATH}`), healthyEnv, {});
  assert.equal(warmRes.headers.get('x-cc-milion-count'), '777');

  // Even if D1 throws or returns 0 after cache expires (maxAgeMs: 0), return 777 (last known good)
  const zeroDbEnv = { milion_db: createMockDb(0), ASSETS: assets };
  const directFallback = await resolveMilionOgCount(zeroDbEnv, {}, { maxAgeMs: 0 });
  assert.equal(directFallback.count, 777);
  assert.equal(directFallback.source, 'memory-fallback');

  const errorFallback = await resolveMilionOgCount({ milion_db: createMockDb(new Error('D1 down')), ASSETS: assets }, {}, { maxAgeMs: 0 });
  assert.equal(errorFallback.count, 777);
  assert.equal(errorFallback.source, 'memory-fallback');

  const fallbackRes = await worker.fetch(new Request(`https://polskieradio.cc${MILION_OG_IMAGE_PATH}`), zeroDbEnv, {});
  assert.equal(fallbackRes.status, 200);
  assert.equal(fallbackRes.headers.get('x-cc-milion-count'), '777');
});

test('crawlers without JS (Facebook, Messenger, WhatsApp) receive versioned live og:image on /, /milion, and /widget', async () => {
  resetMilionOgCacheForTests();
  const env = { milion_db: createMockDb(612), ASSETS: createMockAssets() };
  const expectedUrl = 'https://polskieradio.cc/og/milion-counter.png?v=612';

  for (const ua of ['facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)', 'WhatsApp/2.23.20.0 A', 'Mozilla/5.0']) {
    const homeRes = await worker.fetch(new Request('https://polskieradio.cc/', { headers: { 'User-Agent': ua } }), env, {});
    assert.equal(homeRes.status, 200);
    const html = await homeRes.text();
    assert.ok(html.includes(`<meta property="og:image" content="${expectedUrl}">`), `Missing og:image for UA ${ua}`);
    assert.ok(html.includes(`<meta property="og:image:secure_url" content="${expectedUrl}">`), `Missing og:image:secure_url for UA ${ua}`);
    assert.ok(html.includes('<meta property="og:image:type" content="image/png">'), `Missing og:image:type for UA ${ua}`);
    assert.ok(html.includes(`<meta name="twitter:image" content="${expectedUrl}">`), `Missing twitter:image for UA ${ua}`);
    assert.ok(html.includes(`"image": "${expectedUrl}"`), `Missing JSON-LD image for UA ${ua}`);
  }

  for (const pathName of ['/milion', '/widget', '/cel']) {
    const crawlerRes = await worker.fetch(new Request(`https://polskieradio.cc${pathName}`, {
      headers: { 'User-Agent': 'facebookexternalhit/1.1' },
    }), env, {});
    assert.equal(crawlerRes.status, 200);
    const html = await crawlerRes.text();
    assert.ok(html.includes(`content="${expectedUrl}"`), `Crawler HTML for ${pathName} missing ${expectedUrl}`);
    assert.ok(html.includes('<meta property="og:image:type" content="image/png">'), `Crawler HTML for ${pathName} missing og:image:type`);
  }
});

test('static HTML baselines for /, /milion, and /widget reference /og/milion-counter.png and PNG metadata', () => {
  for (const rel of ['index.html', 'milion.html', 'milion/index.html', 'widget.html', 'widget/index.html']) {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(html.includes('https://polskieradio.cc/og/milion-counter.png'), `${rel} must reference /og/milion-counter.png`);
    assert.ok(html.includes('<meta property="og:image:type" content="image/png">'), `${rel} must declare og:image:type image/png`);
  }
});
