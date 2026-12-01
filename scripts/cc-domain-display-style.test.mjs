// Test zapisu adresu „PolskieRadio.cc” w tekście widocznym (@007, L0 01.12.2026).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { styleDomainHtml, styleDomainText } from './cc-domain-display-style.mjs';
// Moduł kanałów importuje Firebase z CDN, więc funkcję wycinamy ze źródła i uruchamiamy osobno.
const FEED_SRC = fs.readFileSync(new URL('../js/cc-live-mission-feed.js', import.meta.url), 'utf8');
const fnSrc = FEED_SRC.match(/export function displayDomain\(text\) \{[\s\S]*?\r?\n\}/)[0].replace('export ', '');
const displayDomain = new Function(`${fnSrc}; return displayDomain;`)();

test('tekst: sama domena, z https:// i www., ze ścieżką bez zmiany wielkości liter ścieżki', () => {
  assert.deepEqual(styleDomainText('Wejdź na polskieradio.cc/wspieraj.'), ['Wejdź na PolskieRadio.cc/wspieraj.', 1]);
  assert.deepEqual(styleDomainText('https://polskieradio.cc/ZewOrionaTV24'), ['https://PolskieRadio.cc/ZewOrionaTV24', 1]);
  assert.deepEqual(styleDomainText('www.polskieradio.cc'), ['www.PolskieRadio.cc', 1]);
});

test('tekst: e-mail, subdomena i dłuższe słowo zostają', () => {
  for (const s of ['kontakt@polskieradio.cc', 'api.polskieradio.cc', 'polskieradio.cc-x', 'xpolskieradio.cc', 'polskieradio.com']) {
    assert.deepEqual(styleDomainText(s), [s, 0], s);
  }
});

test('HTML: zmienia tekst, title, alt, aria-label i meta udostępniania', () => {
  const src = '<title>A | polskieradio.cc</title><meta property="og:title" content="X na polskieradio.cc">'
    + '<meta name="description" content="Opis polskieradio.cc/akademia"><img src="/a.webp" alt="QR polskieradio.cc/wizytówka">'
    + '<a href="https://polskieradio.cc/tv" aria-label="polskieradio.cc/tv">polskieradio.cc/tv</a>';
  const { html, count } = styleDomainHtml(src);
  assert.equal(count, 6);
  assert.match(html, /<title>A \| PolskieRadio\.cc<\/title>/);
  assert.match(html, /content="X na PolskieRadio\.cc"/);
  assert.match(html, /alt="QR PolskieRadio\.cc\/wizytówka"/);
  assert.match(html, /href="https:\/\/polskieradio\.cc\/tv"/);
  assert.match(html, />PolskieRadio\.cc\/tv<\/a>/);
});

test('HTML: href, src, canonical, og:url, og:image, JSON-LD, skrypty, style i komentarze bez zmian', () => {
  const src = [
    '<link rel="canonical" href="https://polskieradio.cc/a">',
    '<meta property="og:url" content="https://polskieradio.cc/a">',
    '<meta property="og:image" content="https://polskieradio.cc/i.webp">',
    '<meta property="og:site_name" content="https://polskieradio.cc">',
    '<script type="application/ld+json">{"url":"https://polskieradio.cc/","name":"polskieradio.cc"}</script>',
    '<script>const u = "polskieradio.cc"; if (a < b) {}</script>',
    '<style>.x::after{content:"polskieradio.cc"}</style>',
    '<!-- polskieradio.cc -->',
    '<img src="https://polskieradio.cc/a.png" srcset="https://polskieradio.cc/a.png 1x">',
    '<form action="https://polskieradio.cc/api"></form>',
    '<a href="mailto:kontakt@polskieradio.cc">kontakt@polskieradio.cc</a>',
  ].join('\n');
  const { html, count } = styleDomainHtml(src);
  assert.equal(count, 0);
  assert.equal(html, src);
});

test('HTML: atrybut z „>” w cudzysłowie nie psuje parsowania', () => {
  const src = '<div data-x="a > b" title="polskieradio.cc">polskieradio.cc</div>';
  const { html, count } = styleDomainHtml(src);
  assert.equal(count, 2);
  assert.equal(html, '<div data-x="a > b" title="PolskieRadio.cc">PolskieRadio.cc</div>');
});

test('pasek CCN: displayDomain zmienia tylko zwykły tekst', () => {
  assert.equal(displayDomain('Kurs na polskieradio.cc/akademia'), 'Kurs na PolskieRadio.cc/akademia');
  assert.equal(displayDomain('<a href="https://polskieradio.cc/x">x</a>'), '<a href="https://polskieradio.cc/x">x</a>');
  assert.equal(displayDomain('kontakt@polskieradio.cc'), 'kontakt@polskieradio.cc');
  assert.equal(displayDomain(undefined), '');
});

test('pasek CCN: moduł kanałów używa displayDomain dla tematów i treści', () => {
  const feed = FEED_SRC;
  assert.match(feed, /\$\{displayDomain\(item\.topic\)\}/);
  assert.match(feed, /\$\{displayDomain\(item\.text\)\}/);
  assert.doesNotMatch(feed, /text: "[^"]*[ (]polskieradio\.cc\//);
});
