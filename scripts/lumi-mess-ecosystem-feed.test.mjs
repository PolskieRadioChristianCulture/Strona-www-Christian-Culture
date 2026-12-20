import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { renderLumiPage } from './lumi-page.mjs';

test('LUMI MESS Aktualności CC: skrypt wpięty w /mess przez lumi-page.mjs', () => {
  const html = renderLumiPage(fs.readFileSync('lumina.html', 'utf8'));
  assert.match(html, /\/js\/lumi-mess-ecosystem-feed\.js\?v=20261220_4/);
  const js = fs.readFileSync('js/lumi-mess-ecosystem-feed.js', 'utf8');
  assert.match(js, /aspect-ratio:auto!important/);
  assert.match(js, /object-fit:contain!important/);
  assert.match(js, /height:auto!important/);
});

test('LUMI MESS Aktualności CC: filtruje Wiadomości z Nieba i rozważania dnia na realnym tablica-feed.json', () => {
  const src = fs.readFileSync('js/lumi-mess-ecosystem-feed.js', 'utf8');
  const feed = JSON.parse(fs.readFileSync('data/tablica-feed.json', 'utf8'));

  const win = {};
  const ctx = {
    window: win,
    Date,
    Object,
    Array,
    String,
    RegExp,
    Math,
    document: { readyState: 'loading', addEventListener: () => {}, getElementById: () => null, querySelector: () => null }
  };
  vm.runInNewContext(src, ctx);

  const synthetic = [
    { id: 'post-wzn', media: { title: 'Wiadomość z Nieba — 20.12' }, cta: { href: 'https://polskieradio.cc/wiadomosc-z-nieba/' } },
    { id: 'post-dzj', media: { title: 'Dobrze, że jesteś — poranne rozważanie' }, cta: { href: 'https://christian-culture.web.app/' } },
    { id: 'post-kc', media: { title: 'Z Biblią za Pan Brat — Dzień 81' }, cta: { href: 'https://polskieradio.cc/akademia/kurscodzienny/dzien-81' } },
    { id: 'post-nolink', media: { title: 'Wpis bez linku' } },
    { id: 'post-keep', media: { title: 'Nowy film Fundacji CC' }, cta: { href: 'https://polskieradio.cc/fundacja' }, share: 'https://polskieradio.cc/Tablica#post-keep' }
  ];
  const filteredSynth = win.LumiEcoFeed.filterItems(synthetic);
  assert.deepEqual(filteredSynth.map((x) => x.id), ['post-keep']);
  assert.equal(win.LumiEcoFeed.getDedicatedUrl(filteredSynth[0]), 'https://polskieradio.cc/fundacja');
  assert.equal(win.LumiEcoFeed.getTablicaUrl(filteredSynth[0]), 'https://polskieradio.cc/Tablica#post-keep');

  const filteredReal = win.LumiEcoFeed.filterItems(feed.items);
  assert.ok(filteredReal.length >= 10, `oczekiwano >= 10 postów z ekosystemu, otrzymano ${filteredReal.length}`);
  assert.ok(!filteredReal.some((x) => x.id === 'post-werset-dnia-2026-12-20'), 'Werset Dnia musi być odfiltrowany');
  assert.ok(!filteredReal.some((x) => x.id === 'post-studio-dobrego-slowa-2026-12-20'), 'Dobre słowo na dziś musi być odfiltrowane');
  assert.ok(filteredReal.every((x) => Boolean(win.LumiEcoFeed.getDedicatedUrl(x))), 'Każdy wpis w Aktualnościach CC musi mieć link docelowy');
  assert.ok(filteredReal.some((x) => x.id === 'post-bcc-30-ksiag-2026-12-20'), 'Biblia Christian Culture musi być widoczna');
});
