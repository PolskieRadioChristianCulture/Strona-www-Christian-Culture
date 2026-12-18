import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from '../_worker.js';
import {
  DZJ_TODAY_API_PATH,
  pickTodayReflectionFromList,
  resetDzjTodayCacheForTests,
} from '../services/dzj/today-reflection-service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function createMockAssets() {
  return {
    async fetch(request) {
      const url = new URL(request.url);
      const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '');
      const fullPath = path.join(ROOT, rel);
      if (!fs.existsSync(fullPath)) return new Response('Not Found', { status: 404 });
      return new Response(fs.readFileSync(fullPath), {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    },
  };
}

test('/api/dzj/today returns compact reflection JSON (< 15 KB) with edge caching instead of 1.39 MB base file', async () => {
  resetDzjTodayCacheForTests();
  const env = { ASSETS: createMockAssets() };
  const res = await worker.fetch(new Request(`https://polskieradio.cc${DZJ_TODAY_API_PATH}?date=2026-12-18`), env, {});
  assert.equal(res.status, 200);
  assert.match(res.headers.get('cache-control') || '', /s-maxage=900/);
  const body = await res.text();
  assert.ok(Buffer.byteLength(body, 'utf8') < 15_000, `Payload too large: ${Buffer.byteLength(body, 'utf8')} B`);
  const parsed = JSON.parse(body);
  assert.equal(parsed.ok, true);
  assert.ok(parsed.reflection && parsed.reflection.date, 'Missing reflection date');

  // Verify picker selects exact date or closest earlier date
  const sample = [
    { date: '2026-12-10', title: 'A' },
    { date: '2026-12-18', title: 'B' },
    { date: '2026-12-25', title: 'C' },
  ];
  assert.equal(pickTodayReflectionFromList(sample, '2026-12-18').title, 'B');
  assert.equal(pickTodayReflectionFromList(sample, '2026-12-20').title, 'B');
});

test('index.html enforces Wave 1 Performance First contracts (no eager YT iframes, opt WebP, deferred head)', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /<iframe[^>]*\ssrc="https:\/\/www\.youtube\.com\/embed\//i, 'index.html must not contain eager YouTube embed src=');
  assert.match(html, /data-lazy-iframe-src="https:\/\/www\.youtube\.com\/embed\//i, 'collapsed YouTube iframes must use data-lazy-iframe-src');
  assert.match(html, /<link rel="preload" as="image" href="\/images\/home\/cc-portrait-hero-opt\.webp" fetchpriority="high">/);
  assert.match(html, /src="\/js\/cc-ramowka\.js\?v=20261027_v1" defer/);
  assert.doesNotMatch(html, /<script[^>]*src="\/\/translate\.google\.com\/translate_a\/element\.js/i, 'Google Translate must load lazily only for non-PL');
  assert.doesNotMatch(html, /setInterval\(cleanGoogleBanner,\s*500\)/, 'cleanGoogleBanner must not poll every 500ms on PL visits');
  assert.match(html, /cc-tab-hidden/);

  const optFiles = [
    'images/home/cc-portrait-hero-opt.webp',
    'images/home/tlo_tv_live2-opt.webp',
    'images/home/tlo_tv_worship_bw-opt.webp',
    'images/home/tlo_tv_dzj-opt.webp',
    'images/home/tlo_tv_polska-opt.webp',
    'images/home/tlo_tv_biblia-opt.webp',
    'images/home/promo_dzj-opt.webp',
    'images/home/tlo_menu_cc-opt.webp',
    'images/home/sklep-promo-grudzien-2026-opt.webp',
    'images/home/kubek_filipian-opt.webp',
    'images/home/wsparcie_cc_qr-opt.webp',
    'images/home/kubek_cc_2026-opt.webp',
    'images/home/koszulka_faith_2026-opt.webp',
    'wspieramto/assets/wsparcie-zrzutka-poster.webp',
    'images/home/tlo_tv_nocna-opt.webp',
    'images/home/tlo_tv_radiocc-opt.webp',
    'images/home/tlo_tv_koszulki-opt.webp',
    'images/home/aplikacja-cc-logo-opt.webp',
    'images/home/naklejka-prezent-misja-opt.webp',
  ];
  for (const rel of optFiles) {
    const stat = fs.statSync(path.join(ROOT, rel));
    assert.ok(stat.size < 95_000, `${rel} exceeds 95 KB budget: ${stat.size} B`);
  }
  assert.match(html, /\/images\/home\/tlo_tv_nocna-opt\.webp/);
  assert.match(html, /\/images\/home\/tlo_tv_radiocc-opt\.webp/);
  assert.match(html, /\/images\/home\/tlo_tv_koszulki-opt\.webp/);
  assert.match(html, /\/images\/home\/aplikacja-cc-logo-opt\.webp/);
  assert.match(html, /\/images\/home\/naklejka-prezent-misja-opt\.webp/);
  assert.doesNotMatch(html, /animation:\s*helpline-float-pulse/, 'helpline button must not animate box-shadow infinitely on idle');
});

test('global widgets avoid eager YT API, eager catalog.json timer, and eager 3.33 MB MP4 preload', () => {
  const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assert.doesNotMatch(appJs, /addEventListener\('DOMContentLoaded',\s*initYtBridge\)/, 'app.js must not call initYtBridge on DOMContentLoaded');
  assert.match(appJs, /function syncVisualizerState\(/, 'app.js must gate visualizer rAF behind syncVisualizerState()');
  assert.match(appJs, /cancelAnimationFrame\(animFrameId\)/, 'app.js must cancel visualizer rAF when paused or hidden');
  assert.match(appJs, /getVisualizerGradient\(/, 'app.js must cache LinearGradient instead of allocating 42 per frame');

  const omniJs = fs.readFileSync(path.join(ROOT, 'components/cc-omni-search.js'), 'utf8');
  assert.doesNotMatch(omniJs, /requestIdleCallback\(\(\)\s*=>\s*loadCatalog\(\)/, 'cc-omni-search must load catalog.json on demand');
  assert.doesNotMatch(omniJs, /setTimeout\(\(\)\s*=>\s*loadCatalog\(\),\s*1500\)/, 'cc-omni-search must not trigger loadCatalog via boot timer');

  const hvbJs = fs.readFileSync(path.join(ROOT, 'components/cc-home-video-banner.js'), 'utf8');
  assert.match(hvbJs, /preload="none"/, 'video banner must use preload="none"');
  assert.match(hvbJs, /data-src="\/wspieramto\/assets\/wsparcie-zrzutka-web\.mp4"/, 'video banner must defer MP4 src via data-src');
  assert.doesNotMatch(hvbJs, /ccHvbSpin/, 'video banner must not run infinite conic spin');

  const dzjJs = fs.readFileSync(path.join(ROOT, 'dobrzezejestes.js'), 'utf8');
  assert.match(dzjJs, /\/api\/dzj\/today/, 'dobrzezejestes.js must prefer /api/dzj/today');
  assert.match(dzjJs, /dzj-yt-facade/, 'dobrzezejestes.js must render click-to-play YT facade');
  assert.doesNotMatch(dzjJs, /rozwazania_baza\.json\?v=/, 'dobrzezejestes.js must not bust cache with Date.now()');

  const giftJs = fs.readFileSync(path.join(ROOT, 'components/cc-gift-organizer-banner.js'), 'utf8');
  assert.match(giftJs, /#ccHomeVideoBanner\.is-open/, 'gift banner must yield to open home video banner');
  assert.match(hvbJs, /isOtherBannerOpen/, 'home video banner must yield to open gift/modal banner');
  assert.match(hvbJs, /scrollY.*>\s*120/, 'home video banner must defer mobile mount until scroll/interaction');

  const sanctCss = fs.readFileSync(path.join(ROOT, 'css/cc-sanctification-path.css'), 'utf8');
  assert.match(sanctCss, /#sciezka-uswiecenia:not\(\.cc-in-view\)/, 'offscreen sanctification animations must pause');
});
