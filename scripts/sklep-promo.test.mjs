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
    globalPromo.items.some((item) => item.id === 'sklep-cc-global' && item.url === 'https://polskieradio.cc/sklep'),
    'data/global_promo_catalog.json musi zawierać sklep-cc-global'
  );
});
