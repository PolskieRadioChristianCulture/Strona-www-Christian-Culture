// Testy kanonicznej pisowni akcji marki CC: wspieramTO, udostępniamTO, lubięTO, podbijTO, ogłośTO.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { styleBrandToHtml, styleBrandToText, shouldSkipBrandToFile } from './cc-brand-to-style.mjs';
import { applyPageStandard } from './cc-page-standard.mjs';

test('tekst: normalizuje wspieramTO, udostępniamTO, lubięTO, podbijTO i ogłośTO', () => {
  assert.deepEqual(styleBrandToText('Kliknij Wspieram to i WspieramTO oraz Wspieram TO.'), ['Kliknij wspieramTO i wspieramTO oraz wspieramTO.', 3]);
  assert.deepEqual(styleBrandToText('WspieramTo · Wspieram To · WSPIERAMTO · WSPIERAM TO'), ['wspieramTO · wspieramTO · wspieramTO · wspieramTO', 4]);
  assert.deepEqual(styleBrandToText('Wspieram to przez Revolut'), ['wspieramTO przez Revolut', 1]);
  assert.deepEqual(styleBrandToText('Udostępniam TO · UdostępniamTo · Udostępniam to'), ['udostępniamTO · udostępniamTO · udostępniamTO', 3]);
  assert.deepEqual(styleBrandToText('Głosuj LubięTO i PodbijTO albo Lubię TO i Podbij TO'), ['Głosuj lubięTO i podbijTO albo lubięTO i podbijTO', 4]);
  assert.deepEqual(styleBrandToText('Akcja OgłośTo oraz Ogłoś TO'), ['Akcja ogłośTO oraz ogłośTO', 2]);
});

test('tekst: nie psuje zwykłej polszczyzny, URL-i, e-maili ani identyfikatorów', () => {
  for (const s of [
    'Bardzo lubię to miejsce i lubię to wracać.',
    'Wspieram to dzieło każdego dnia.',
    'Udostępniam to nagranie dalej.',
    'https://polskieradio.cc/wspieramto',
    'https://polskieradio.cc/ogłośTo',
    'Wejdź na /wspieramto oraz /ogłośTo',
    'kontakt@wspieramto.pl',
    'modalWspieramTo',
    'CCWspieramTo',
    'btnVotePodbijTO',
  ]) {
    assert.deepEqual(styleBrandToText(s), [s, 0], `Nie wolno zmieniać: ${s}`);
  }
});

test('HTML: zmienia tekst, title, alt, aria-label i meta udostępniania', () => {
  const src = '<title>WspieramTO — Christian Culture</title>'
    + '<meta property="og:title" content="Wspieram to — Christian Culture">'
    + '<meta name="description" content="LubięTO (+777), PodbijTO (+77) i Udostępniam TO">'
    + '<img src="/a.webp" alt="Grafika Wspieram to">'
    + '<a href="/wspieramto" id="modalWspieramTo" class="btn-wspieramto" aria-label="Wspieram To — wesprzyj" title="WspieramTO">Wspieram to</a>';
  const { html, count } = styleBrandToHtml(src);
  assert.equal(count, 9);
  assert.match(html, /<title>wspieramTO — Christian Culture<\/title>/);
  assert.match(html, /content="wspieramTO — Christian Culture"/);
  assert.match(html, /content="lubięTO \(\+777\), podbijTO \(\+77\) i udostępniamTO"/);
  assert.match(html, /alt="Grafika wspieramTO"/);
  assert.match(html, /href="\/wspieramto" id="modalWspieramTo" class="btn-wspieramto"/);
  assert.match(html, /aria-label="wspieramTO — wesprzyj"/);
  assert.match(html, /title="wspieramTO"/);
  assert.match(html, />wspieramTO<\/a>/);
});

test('HTML: href, src, canonical, og:url, JSON-LD, skrypty, style i komentarze bez zmian', () => {
  const src = [
    '<link rel="canonical" href="https://polskieradio.cc/wspieramto">',
    '<meta property="og:url" content="https://polskieradio.cc/ogłośTo">',
    '<meta property="og:image" content="https://polskieradio.cc/wspieramto/og.jpg">',
    '<script type="application/ld+json">{"url":"https://polskieradio.cc/wspieramto","name":"WspieramTO"}</script>',
    '<script>const u = "WspieramTO"; if (a < b) {}</script>',
    '<style>.WspieramTO{text-transform:none}</style>',
    '<!-- Wspieram to / OgłośTo -->',
    '<a href="/ogłośTo" data-cta="WspieramTO">PolskieRadio.cc/wspieramto</a>',
  ].join('\n');
  const { html, count } = styleBrandToHtml(src);
  assert.equal(count, 0);
  assert.equal(html, src);
});

test('shouldSkipBrandToFile i applyPageStandard chronią zamrożone kanały LIVE', () => {
  for (const frozen of [
    'cctv24-worship.html',
    'cctv24-worship-live.html',
    'stream-scene.html',
    'cctv24.html',
    'snadaniowa-live.html',
    'zapolske-live.html',
    'admin.html',
    'embed.html',
    'ccMC/index.html',
  ]) {
    assert.equal(shouldSkipBrandToFile(frozen), true, `${frozen} musi być pomijany`);
    const sample = `<!doctype html><html><head><title>WspieramTO</title></head><body><a href="/wspieramto">Wspieram to</a></body></html>`;
    assert.equal(applyPageStandard(frozen, sample), sample, `${frozen} musi pozostać nietknięty w applyPageStandard`);
  }
});

test('applyPageStandard normalizuje publiczną stronę HTML do wspieramTO i udostępniamTO', () => {
  const sample = '<!doctype html><html><head><title>WspieramTO</title></head><body><a href="/wspieramto">Wspieram to</a> <button>Udostępniam TO</button></body></html>';
  const out = applyPageStandard('index.html', sample);
  assert.match(out, /<title>wspieramTO<\/title>/);
  assert.match(out, /href="\/wspieramto">wspieramTO<\/a>/);
  assert.match(out, /<button>udostępniamTO<\/button>/);
});

test('cc-page-standard.mjs używa styleBrandToHtml i package.json uruchamia test:cc-regression z cc-brand-to-style.test.mjs', () => {
  const pageStd = fs.readFileSync(new URL('./cc-page-standard.mjs', import.meta.url), 'utf8');
  const pkg = fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8');
  assert.match(pageStd, /cc-brand-to-style\.mjs/);
  assert.match(pageStd, /styleBrandToHtml\(/);
  assert.match(pkg, /scripts\/cc-brand-to-style\.test\.mjs/);
});
