import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('Sklep promo assets (evergreen banner, December banner, transparent gift sticker) exist', () => {
  for (const rel of [
    'sklep/assets/sklep-promo-banner-2026.jpg',
    'sklep/assets/sklep-promo-grudzien-2026.jpg',
    'sklep/assets/naklejka-prezent-misja.png',
    'images/promo/sklep-promo-banner-2026.jpg',
    'images/promo/sklep-promo-grudzien-2026.jpg',
    'images/promo/naklejka-prezent-misja.png',
  ]) {
    const p = path.join(ROOT, rel);
    assert.ok(fs.existsSync(p), `Brak wymaganego zasobu: ${rel}`);
    assert.ok(fs.statSync(p).size > 10000, `Zasób jest podejrzanie mały: ${rel}`);
  }
});

test('/sklep/index.html has Store JSON-LD, December banner OG image, gift ribbon & share strip', () => {
  const html = read('sklep/index.html');
  assert.ok(html.includes('https://polskieradio.cc/sklep/assets/sklep-promo-grudzien-2026.jpg'));
  assert.ok(html.includes('/sklep/assets/sklep-promo-banner-2026.jpg'));
  assert.ok(html.includes('/sklep/assets/naklejka-prezent-misja.png'));
  assert.ok(html.includes('"@type": "Store"'));
  assert.ok(html.includes('id="podziel-sie-sklepem"'));
  assert.ok(html.includes('id="akcja-grudzien"'));
  assert.ok(html.includes('ccCopyShopLinkBtn'));
  assert.ok(html.includes('christian-culture.myspreadshop.pl'));
});

test('components/cc-support-footer.js and js/cc-support-footer.js embed shop banner + pulsing gift sticker with LIVE/OBS & /sklep exclusions', () => {
  for (const rel of ['components/cc-support-footer.js', 'js/cc-support-footer.js']) {
    execFileSync(process.execPath, ['--check', path.join(ROOT, rel)], { stdio: 'pipe' });
    const src = read(rel);
    assert.ok(src.includes('cc-support-shop-card'), `${rel} missing footer shop card`);
    assert.ok(src.includes('ccShopGiftSticker'), `${rel} missing pulsing sticker`);
    assert.ok(src.includes('ccShopStickerPulse'), `${rel} missing pulse animation`);
    assert.ok(src.includes('prefers-reduced-motion: reduce'), `${rel} must honor reduced-motion`);
    assert.ok(src.includes('/sklep/assets/naklejka-prezent-misja.png'), `${rel} missing sticker image`);
    assert.ok(src.includes('/sklep/assets/sklep-promo-grudzien-2026.jpg'), `${rel} missing Dec banner`);
    assert.ok(src.includes('isOnShopPage'), `${rel} must hide promo card on /sklep`);
    assert.ok(src.includes('stream|scene|obs|cctv|ccmc|-tv|vertical'), `${rel} must exclude LIVE/OBS pages`);
  }
});

test('Zero dead my-store-1009741.creator-spring.com links remain on live production pages, navigation, search catalog, sitemap & global promo catalog', () => {
  const mustBeClean = [
    'index.html',
    'index/index.html',
    'indeks.html',
    'indeks/index.html',
    'semantic-index.html',
    'agenda/index.html',
    'lumina.html',
    'lumina-tablica.html',
    'lumina-tablica-light.html',
    'lumina-bottom-nav.js',
    'wspieraj.html',
    'wspieraj/index.html',
    'assets/cc-support/config.js',
    'js/cc-ogloszenia-data.js',
    'szukaj/catalog.json',
    'data/cc-public-index.json',
    'cc-semantic-index/data/registry.json',
    'scripts/index-menu-items.mjs',
  ];
  for (const rel of mustBeClean) {
    const content = read(rel);
    assert.equal(
      content.includes('my-store-1009741.creator-spring.com'),
      false,
      `${rel} nadal zawiera wygasły link my-store-1009741.creator-spring.com`
    );
    assert.ok(content.includes('polskieradio.cc/sklep') || content.includes('/sklep?utm_source='), `${rel} powinien linkować do /sklep`);
  }

  const sitemap = read('sitemaps/pages.xml');
  assert.ok(sitemap.includes('https://polskieradio.cc/sklep'), 'sitemaps/pages.xml musi zawierać /sklep');

  const globalPromo = JSON.parse(read('data/global_promo_catalog.json'));
  assert.ok(
    globalPromo.items.some((item) => item.id === 'sklep-cc-global' && item.url === 'https://polskieradio.cc/sklep/en'),
    'data/global_promo_catalog.json musi zawierać sklep-cc-global -> /sklep/en'
  );
});

test('Sklep SEO, AI Bots (AEO/GEO), Global /sklep/en, GA4 & @w Search Optimization', () => {
  const sklepPl = read('sklep/index.html');
  const sklepEn = read('sklep/en/index.html');

  for (const [name, html] of [['sklep/index.html', sklepPl], ['sklep/en/index.html', sklepEn]]) {
    assert.ok(html.includes('G-Y4EFTVBPE3'), `${name} missing GA4 G-Y4EFTVBPE3`);
    assert.ok(html.includes('/js/cc-analytics.js?v=20261026_1'), `${name} missing canonical cc-analytics.js`);
    assert.ok(html.includes("traffic_type:'internal'"), `${name} missing internal traffic filter`);
    assert.ok(html.includes('hreflang="pl" href="https://polskieradio.cc/sklep"'), `${name} missing pl hreflang`);
    assert.ok(html.includes('hreflang="en" href="https://polskieradio.cc/sklep/en"'), `${name} missing en hreflang`);
    assert.ok(html.includes('hreflang="x-default" href="https://polskieradio.cc/sklep"'), `${name} missing x-default hreflang`);
    assert.ok(html.includes('https://polskieradio.cc/sklep/llms.txt'), `${name} missing llms.txt discovery link`);
    assert.ok(html.includes('https://polskieradio.cc/sklep/catalog.json'), `${name} missing catalog.json discovery link`);
    assert.ok(html.includes('"@type": "FAQPage"'), `${name} missing FAQPage JSON-LD`);
    assert.ok(html.includes('"@type": "BreadcrumbList"'), `${name} missing BreadcrumbList JSON-LD`);
    assert.ok(html.includes('"@type": "SpeakableSpecification"'), `${name} missing SpeakableSpecification JSON-LD`);
    assert.ok(html.includes('data-cc-search="true"'), `${name} missing @w search trigger`);
    assert.ok(html.includes('id="kolekcje-sklepu"'), `${name} missing static collections section`);
  }

  assert.ok(sklepPl.includes('id="faq-sklepu"'), 'sklep/index.html missing visible FAQ');
  assert.ok(sklepEn.includes('id="faq-shop"'), 'sklep/en/index.html missing visible FAQ');
  assert.ok(sklepEn.includes("locale: 'en_EU'"), 'sklep/en/index.html must use en_EU Spreadshop locale');

  // AI Bot Discovery files
  const sklepLlms = read('sklep/llms.txt');
  assert.ok(sklepLlms.includes('https://polskieradio.cc/sklep/en') && sklepLlms.includes('1,328 Products'));
  const shopCatalog = JSON.parse(read('sklep/catalog.json'));
  assert.equal(shopCatalog.catalogStats.productsCount, 1328);
  assert.equal(shopCatalog.catalogStats.collectionsCount, 30);
  assert.ok(read('llms.txt').includes('https://polskieradio.cc/sklep/llms.txt'));
  assert.ok(read('llms-full.txt').includes('https://polskieradio.cc/sklep/en'));

  const robots = read('robots.txt');
  for (const bot of ['Perplexity-User', 'Claude-SearchBot', 'Claude-User', 'DuckAssistBot', 'MistralAI-User', 'Meta-ExternalAgent']) {
    assert.ok(robots.includes(`User-agent: ${bot}`), `robots.txt missing ${bot}`);
  }
  assert.ok(robots.includes('Sitemap: https://polskieradio.cc/sitemaps/sklep.xml'));

  // Sitemaps & Routing
  const sklepSitemap = read('sitemaps/sklep.xml');
  assert.ok(sklepSitemap.includes('https://polskieradio.cc/sklep') && sklepSitemap.includes('https://polskieradio.cc/sklep/en'));
  assert.ok(read('sitemap.xml').includes('https://polskieradio.cc/sitemaps/sklep.xml'));
  assert.ok(read('sitemaps/en.xml').includes('https://polskieradio.cc/sklep/en'));
  const redirects = read('_redirects');
  assert.ok(redirects.includes('/sklep /sklep/index.html 200'));
  assert.ok(redirects.includes('/sklep/en /sklep/en/index.html 200'));
  assert.ok(redirects.includes('/shop /sklep/en 301'));

  // Analytics & @w parity
  const analyticsJs = read('js/cc-analytics.js');
  assert.ok(analyticsJs.includes("return 'sklep';"));
  assert.ok(analyticsJs.includes('perplexity.ai'));
  assert.ok(analyticsJs.includes('shop_outbound_click'));
  const omniJs = read('components/cc-omni-search.js');
  execFileSync(process.execPath, ['--check', path.join(ROOT, 'components/cc-omni-search.js')], { stdio: 'pipe' });
  execFileSync(process.execPath, ['--check', path.join(ROOT, 'js/cc-analytics.js')], { stdio: 'pipe' });
  assert.ok(omniJs.includes("'seven 7 heven'"));

  const catalogRaw = read('szukaj/catalog.json');
  const searchIndexRaw = read('data/cc-search-index.json');
  assert.equal(catalogRaw, searchIndexRaw, 'szukaj/catalog.json and data/cc-search-index.json must match');
  assert.ok(catalogRaw.includes('https://polskieradio.cc/sklep/en'));
  assert.ok(catalogRaw.includes('https://polskieradio.cc/sklep#produkty-cyfrowe'));
  assert.ok(catalogRaw.includes('https://polskieradio.cc/sklep#akcja-grudzien'));

  // _worker.js direct 200 routing & global 301 aliases
  execFileSync(process.execPath, ['--check', path.join(ROOT, '_worker.js')], { stdio: 'pipe' });
  const worker = read('_worker.js');
  assert.ok(worker.includes('SKLEP_EN_ALIASES'), '_worker.js missing SKLEP_EN_ALIASES');
  assert.ok(worker.includes("'/sklepa'"), '_worker.js missing /sklepa typo redirect');
  assert.ok(worker.includes("'/sklep/index.html'"), '_worker.js missing /sklep/index.html handler');
  assert.ok(worker.includes("'/sklep/en/index.html'"), '_worker.js missing /sklep/en/index.html handler');
  assert.ok(worker.includes('<https://polskieradio.cc/sklep/llms.txt>; rel="alternate"'), '_worker.js missing Link discovery header');
});
