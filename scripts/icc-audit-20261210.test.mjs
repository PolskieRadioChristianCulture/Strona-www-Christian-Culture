import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('P0/P2: Zero internal ?utm_source= parameters remain in internal ecosystem navigation/cards', () => {
  const internalFiles = [
    'components/cc-gift-organizer-banner.js',
    'components/cc-support-footer.js',
    'js/cc-support-footer.js',
    'index.html',
    'prod_index.html',
    'lumina.html',
    'lumina-tablica.html',
    'lumina-tablica-light.html',
    'lumina-bottom-nav.js'
  ];
  for (const rel of internalFiles) {
    const src = read(rel);
    assert.equal(
      /\/(?:sklep|organizer)\/?\?utm_source=/i.test(src),
      false,
      `${rel} nadal zawiera wewnętrzny link z utm_source=`
    );
  }
  const giftBanner = read('components/cc-gift-organizer-banner.js');
  assert.ok(giftBanner.includes('/^\\/sklep/.test(p)'), 'gift organizer banner must stay excluded on /sklep');
  assert.ok(giftBanner.includes("window.location.assign('/organizer?install=windows')"), 'Windows PWA shortcut must use /organizer without trailing slash');
});

test('P3: organizer/organizer-app.js suppresses automatic init organizer_tile_open noise', () => {
  const pathJs = path.join(ROOT, 'organizer/organizer-app.js');
  execFileSync(process.execPath, ['--check', pathJs], { stdio: 'pipe' });
  const src = read('organizer/organizer-app.js');
  assert.ok(src.includes('if (!options || !options.silent)'), 'openSingleTile must respect options.silent');
  assert.ok(src.includes("openSingleTile('rules', { instant: true, silent: true })"), 'DOMContentLoaded init must pass silent: true');
});

test('P2/P3/P5: _worker.js performs canonical 301 on /sklep/, /sklep/en/, /sklepa and /organizer/', () => {
  const workerPath = path.join(ROOT, '_worker.js');
  execFileSync(process.execPath, ['--check', workerPath], { stdio: 'pipe' });
  const src = read('_worker.js');
  assert.ok(src.includes("orgDecoded !== '/organizer'"), '_worker.js must check orgDecoded for trailing-slash /organizer/ 301 redirect');
  assert.ok(src.includes("orgDecoded !== '/sklep'"), '_worker.js must check orgDecoded for trailing-slash /sklep/ 301 redirect');
  assert.ok(src.includes("orgDecoded !== '/sklep/en'"), '_worker.js must check orgDecoded for trailing-slash /sklep/en/ 301 redirect');
  assert.ok(src.includes("'/sklepa'"), '_worker.js must 301-redirect /sklepa typo to /sklep');
});

test('P0/P1/P4/P5: js/cc-analytics.js distinguishes donate_click click_scope, deduplicates audio_error, emits view_search_results & tracks shop_cta_click', () => {
  const jsPath = path.join(ROOT, 'js/cc-analytics.js');
  execFileSync(process.execPath, ['--check', jsPath], { stdio: 'pipe' });

  const events = [];
  const listeners = { click: [], input: [], keydown: [] };
  const inputMock = { value: 'Biblia Jana' };
  const searchResultsMock = [{}, {}, {}];
  const win = {
    location: { href: 'https://polskieradio.cc/', pathname: '/', search: '', hostname: 'polskieradio.cc' },
    navigator: { userAgent: 'Mozilla/5.0' },
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    gtag: (cmd, name, params) => { if (cmd === 'event') events.push({ name, params }); },
    HTMLAudioElement: function HTMLAudioElement() {},
    HTMLVideoElement: function HTMLVideoElement() {}
  };
  const doc = {
    documentElement: { lang: 'pl' },
    addEventListener: (ev, fn) => { if (listeners[ev]) listeners[ev].push(fn); },
    getElementById: (id) => (id === 'ccOmniInput' ? inputMock : null),
    querySelectorAll: (sel) => (sel === '#ccOmniBody a' ? searchResultsMock : [])
  };
  const ctx = {
    window: win,
    document: doc,
    location: win.location,
    navigator: win.navigator,
    localStorage: win.localStorage,
    URL,
    Date,
    Math,
    WeakMap,
    setTimeout,
    clearTimeout,
    setInterval: () => ({ unref: () => {} }),
    clearInterval
  };
  vm.runInNewContext(read('js/cc-analytics.js'), ctx);

  // 1. donate_click: internal /wspieraj vs external Patronite
  const fireLink = (href, placement = '') => {
    const a = {
      getAttribute: () => href,
      href: href.startsWith('http') ? href : `https://polskieradio.cc${href}`,
      dataset: placement ? { ctaPlacement: placement } : {},
      textContent: 'CTA Link',
      hasAttribute: () => false,
      closest: (sel) => (sel === '[id]' ? { id: 'hero' } : a)
    };
    listeners.click.forEach((fn) => fn({ target: { closest: (sel) => (sel === 'a[href]' ? a : null) } }));
  };

  fireLink('/wspieraj', 'hero_support');
  fireLink('https://patronite.pl/z/fundacja-christian-culture', 'fundacja_patronite');
  fireLink('/sklep', 'footer_shop_card_cta');

  const donateEvents = events.filter((e) => e.name === 'donate_click');
  assert.equal(donateEvents.length, 2);
  assert.equal(donateEvents[0].params.click_scope, 'internal_support_nav');
  assert.equal(donateEvents[1].params.click_scope, 'external_payment');
  assert.equal(donateEvents[1].params.placement, 'fundacja_patronite');

  const shopCta = events.find((e) => e.name === 'shop_cta_click');
  assert.ok(shopCta, 'shop_cta_click must fire on internal shop CTA');
  assert.equal(shopCta.params.placement, 'footer_shop_card_cta');

  // 2. audio_error deduplication within 30s + player_id + error_reason
  const audioListeners = {};
  const audioEl = {
    id: 'mainRadioPlayer',
    tagName: 'AUDIO',
    currentSrc: 'https://stream.zeno.fm/abc123',
    src: 'https://stream.zeno.fm/abc123',
    error: { code: 2 },
    dataset: {},
    getAttribute: (k) => (k === 'src' ? 'https://stream.zeno.fm/abc123' : null),
    querySelector: () => null,
    addEventListener: (ev, fn) => {
      if (!audioListeners[ev]) audioListeners[ev] = [];
      audioListeners[ev].push(fn);
    }
  };
  win.CCAnalyticsMC._attachMediaListeners(audioEl);
  audioListeners.error.forEach((fn) => fn());
  audioListeners.error.forEach((fn) => fn());
  const audioErrors = events.filter((e) => e.name === 'audio_error');
  assert.equal(audioErrors.length, 1, 'Duplicate audio_error within 30s must be suppressed');
  assert.equal(audioErrors[0].params.player_id, 'mainRadioPlayer');
  assert.equal(audioErrors[0].params.error_reason, 'network');

  // 3. view_search_results emitted without PII when Enter pressed on search input
  listeners.keydown.forEach((fn) => fn({ key: 'Enter', target: { id: 'ccOmniInput' } }));
  const searchEvt = events.find((e) => e.name === 'search');
  const resultsEvt = events.find((e) => e.name === 'view_search_results');
  assert.ok(searchEvt, 'search event missing');
  assert.ok(resultsEvt, 'view_search_results event missing');
  assert.equal(resultsEvt.params.results_bucket, '1-5');
  assert.equal(Object.prototype.hasOwnProperty.call(resultsEvt.params, 'search_term'), false);
});
