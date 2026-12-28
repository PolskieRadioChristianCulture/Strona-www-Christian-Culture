import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('Firebase SDK is unified on 10.12.2 for homepage modules (no dual 10.9.0 + 10.12.2)', () => {
  for (const rel of ['firebase-config.js', 'app.js', 'dobrzezejestes.js']) {
    const src = read(rel);
    assert.doesNotMatch(src, /firebasejs\/10\.9\.0\//, `${rel} must not import Firebase 10.9.0`);
    assert.match(src, /firebasejs\/10\.12\.2\//, `${rel} must import Firebase 10.12.2`);
  }
});

test('/mojabiblia lazy-loads 9.66 MB strong_lexicon.json and reserves chapter height (CLS fix)', () => {
  const engine = read('mojabiblia-engine.js');
  const loadFnMatch = engine.match(/async loadMetadataAndLexicon\(\)\s*\{[\s\S]*?\n    \}/);
  assert.ok(loadFnMatch, 'Missing loadMetadataAndLexicon()');
  assert.doesNotMatch(loadFnMatch[0], /strong_lexicon\.json/, 'loadMetadataAndLexicon() must not eagerly fetch strong_lexicon.json');
  assert.match(engine, /async ensureFullLexicon\(\)/, 'Missing lazy ensureFullLexicon()');

  const html = read('mojabiblia.html');
  assert.match(html, /id="mbContentArea"[^>]*min-height:\s*75vh/, '#mbContentArea must reserve min-height: 75vh');
  assert.match(html, /id="mbChapterSubtitle"[^>]*min-height:/, '#mbChapterSubtitle must reserve min-height');
  assert.match(html, /mojabiblia-engine\.js\?v=2\.5\.0_20261218_perf[2-9]/, 'mojabiblia-engine.js cache-buster must be bumped');
});

test('/akademia and akademia/index.html mirror use optimized WebP, hero preload, and no heavy blur', () => {
  const a1 = read('akademia.html');
  const a2 = read('akademia/index.html');
  assert.equal(a1, a2, 'akademia.html and akademia/index.html must stay byte-identical');
  assert.match(a1, /rel="preload" as="image" href="\/images\/academy\/academy_hero_main-opt\.webp"/);
  assert.match(a1, /\/css\/lumina-courses\.css\?v=20261202_cinema1_perf2/);
  for (const rel of ['kursy.html', 'kursy/index.html']) {
    assert.equal(a1, read(rel), `${rel} must stay byte-identical to akademia.html`);
  }

  const css = read('css/lumina-courses.css');
  assert.doesNotMatch(css, /academy_hero_main\.png/, 'lumina-courses.css must use optimized WebP hero');

  const akademiaAssets = [
    'images/academy/academy_hero_main-opt.webp',
    'images/academy/lumina_star_champagne-opt.webp',
    'images/academy/stage1_art-opt.webp',
    'images/academy/stage2_art-opt.webp',
    'images/academy/stage3_art-opt.webp',
    'images/academy/stage4_art-opt.webp',
    'images/academy/stage5_art-opt.webp',
    'images/academy/spotlight_bible_rays-opt.webp',
    'images/academy/card_odkryj_exact-opt.webp',
    'images/academy/card_quiz_exact-opt.webp',
    'images/academy/card_dziennik_exact-opt.webp',
    'images/academy/z_biblia_za_pan_brat_hero-opt.webp',
  ];
  for (const rel of akademiaAssets) {
    const stat = fs.statSync(path.join(ROOT, rel));
    assert.ok(stat.size < 120_000, `${rel} exceeds 120 KB budget: ${stat.size} B`);
  }
});

test('/player uses lazy YouTube API, 25 KB ccw-icon-opt.webp, hero preload, and disables backdrop-blur', () => {
  const html = read('player.html');
  assert.doesNotMatch(html, /<script[^>]*src="https:\/\/www\.youtube\.com\/iframe_api"/i, 'player.html must not eagerly load YT iframe_api');
  assert.match(html, /function ensureYouTubeApiLoaded\(\)/, 'player.html must lazily load YT iframe_api');
  assert.match(html, /rel="preload" as="image" href="\/images\/player\/hero-cc-player-20261228\.webp"/);
  assert.doesNotMatch(html, /\/assets\/ccw-icon\.png/, 'player.html must use /assets/ccw-icon-opt.webp');
  assert.match(html, /\.backdrop-blur-md[\s\S]*backdrop-filter:\s*none\s*!important/, 'player.html must disable GPU-heavy backdrop-blur');

  const ccwStat = fs.statSync(path.join(ROOT, 'assets/ccw-icon-opt.webp'));
  assert.ok(ccwStat.size < 35_000, `assets/ccw-icon-opt.webp exceeds 35 KB budget: ${ccwStat.size} B`);

  const playerAssets = [
    'images/player/hero-cc-player-20261228.webp',
    'images/player/sidebar-verse-bg-opt.webp',
    'images/player/art-chan-biblia-opt.webp',
    'images/player/art-chan-cc-opt.webp',
    'images/player/art-chan-ccwomen-opt.webp',
    'images/player/art-chan-clashofminds-opt.webp',
    'images/player/art-chan-muzyka-opt.webp',
    'images/player/art-chan-slowo-opt.webp',
    'images/player/art-chan-wyklady-opt.webp',
  ];
  for (const rel of playerAssets) {
    const stat = fs.statSync(path.join(ROOT, rel));
    assert.ok(stat.size < 120_000, `${rel} exceeds 120 KB budget: ${stat.size} B`);
  }
});
