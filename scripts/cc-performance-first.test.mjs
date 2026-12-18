import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('Performance First CI — Homepage (/) budgets and lazy gates', () => {
  const html = read('index.html');
  assert.doesNotMatch(html, /<iframe[^>]*\ssrc="https:\/\/www\.youtube\.com\/embed\//i, 'No eager YouTube iframes on /');
  assert.match(html, /cc-portrait-hero-opt\.webp/, 'Optimized hero WebP must be referenced on /');
  assert.match(read('_worker.js'), /DZJ_TODAY_API_PATH|\/api\/dzj\/today/, '/api/dzj/today must be wired in _worker.js');
  for (const rel of ['firebase-config.js', 'app.js', 'dobrzezejestes.js']) {
    assert.doesNotMatch(read(rel), /firebasejs\/10\.9\.0\//, `${rel} must not regress to Firebase 10.9.0`);
  }
  const appJs = read('app.js');
  assert.match(appJs, /function syncVisualizerState\(/, 'Visualizer rAF must stay gated behind syncVisualizerState()');
  assert.match(read('components/cc-home-video-banner.js'), /preload="none"/, 'Home video banner must keep preload="none"');
});

test('Performance First CI — /mojabiblia lazy lexicon, async glosses, and CLS guard', () => {
  const engine = read('mojabiblia-engine.js');
  const loadFn = engine.match(/async loadMetadataAndLexicon\(\)\s*\{[\s\S]*?\n    \}/);
  assert.ok(loadFn, 'Missing loadMetadataAndLexicon()');
  assert.doesNotMatch(loadFn[0], /strong_lexicon\.json/, 'strong_lexicon.json (9.66 MB) must not block startup');
  assert.doesNotMatch(loadFn[0], /await[\s\S]*glosy-pl\.json/, 'glosy-pl.json must not block initial chapter load');
  assert.match(read('mojabiblia.html'), /id="mbContentArea"[^>]*min-height:\s*75vh/, '#mbContentArea must reserve min-height: 75vh');
});

test('Performance First CI — /akademia mirrors and courses engine use WebP', () => {
  const base = read('akademia.html');
  for (const rel of ['akademia/index.html', 'kursy.html', 'kursy/index.html']) {
    assert.equal(base, read(rel), `${rel} must match akademia.html`);
  }
  assert.match(base, /academy_hero_main-opt\.webp/, 'Akademia must preload optimized hero WebP');
  assert.doesNotMatch(base, /lumina_star_champagne_20260928\.png/, 'Akademia must use WebP star logo everywhere');
  const engine = read('js/lumina-courses-engine.js');
  assert.doesNotMatch(engine, /stage\$\{stageOrder\}_art\.jpg/, 'Courses engine must use stage*-opt.webp');
  assert.doesNotMatch(engine, /card_odkryj_exact\.jpg/, 'Courses engine must use card_odkryj_exact-opt.webp');
  assert.doesNotMatch(engine, /card_quiz_exact\.jpg/, 'Courses engine must use card_quiz_exact-opt.webp');
  assert.doesNotMatch(engine, /card_dziennik_exact\.jpg/, 'Courses engine must use card_dziennik_exact-opt.webp');
});

test('Performance First CI — /player lazy YouTube API, WebP icon, and zero heavy blur', () => {
  const html = read('player.html');
  assert.doesNotMatch(html, /<script[^>]*src="https:\/\/www\.youtube\.com\/iframe_api"/i, 'Player must not eagerly load YT iframe_api');
  assert.match(html, /\.backdrop-blur-md[\s\S]*backdrop-filter:\s*none\s*!important/, 'Player must keep backdrop-blur disabled');
  assert.ok(fs.statSync(path.join(ROOT, 'assets/ccw-icon-opt.webp')).size < 35_000, 'ccw-icon-opt.webp must stay < 35 KB');
});

test('Performance First CI — /lumina blur reduction, deferred hidden chat DOM, and idle calm', () => {
  const html = read('lumina.html');
  assert.match(html, /id="cc-perf-wave3-lumina"/, 'Lumina must include cc-perf-wave3-lumina style guard');
  assert.match(html, /__ccDeferredPublicChatMessages/, 'Lumina must defer hidden public chat DOM rendering');
  assert.match(html, /font-awesome\/6\.5\.1\/css\/all\.min\.css" media="print"/, 'Lumina FontAwesome must be non-blocking');
  assert.match(html, /content-visibility:\s*auto/, 'Lumina must use content-visibility: auto on below-the-fold sections');
  assert.match(read('components/cc-global-chat-button.js'), /ccDeferredChatRender/, 'Global chat drawer must defer hidden message DOM rendering');
});
