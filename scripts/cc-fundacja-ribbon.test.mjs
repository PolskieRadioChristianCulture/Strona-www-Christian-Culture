import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { Window } from 'happy-dom';
import { applyPageStandard, FUNDACJA_RIBBON_SCRIPT } from './cc-page-standard.mjs';

const ribbonJs = fs.readFileSync(new URL('../components/cc-fundacja-ribbon.js', import.meta.url), 'utf8');
const html = '<html><body><main>CC</main></body></html>';

// Stała data dla testów układu, niezależna od terminu uruchomienia CI.
const fixtureTime = Date.parse('2027-01-15T12:00:00Z');
class FixtureDate extends Date {
  constructor(...args) { super(...(args.length ? args : [fixtureTime])); }
  static now() { return fixtureTime; }
}

test('applyPageStandard injects FUNDACJA_RIBBON_SCRIPT once on public ecosystem pages', () => {
  for (const file of [
    'index.html',
    'player.html',
    'biblia-audio/index.html',
    'sba/index.html',
    'fundacja/index.html',
    'akademia/kurscodzienny/dzien-63.html',
  ]) {
    const out = applyPageStandard(file, html);
    assert.ok(out.includes(`defer src="${FUNDACJA_RIBBON_SCRIPT}"`), `${file} musi otrzymać skrypt paska Fundacji`);
    assert.equal(out.split('cc-fundacja-ribbon.js').length - 1, 1, `${file} nie może duplikować skryptu`);
    assert.equal(applyPageStandard(file, out), out, `${file} idempotentność`);
  }
});

test('applyPageStandard never alters frozen broadcast, OBS, embed or admin screens', () => {
  for (const file of [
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
    assert.equal(applyPageStandard(file, html), html, `${file} musi pozostać nietknięty`);
  }
});

test('cc-fundacja-ribbon.js meets expiration, orange WspieramTO CTA, 44px touch targets and safety rules', () => {
  assert.ok(ribbonJs.includes("var END_DATE = '2027-01-31';"), 'automatyczne wygasanie 31.01.2027');
  assert.ok(ribbonJs.includes('#FF7A00'), 'pomarańczowy CTA #FF7A00');
  assert.ok(ribbonJs.includes('wspieramTO'), 'etykieta wspieramTO');
  assert.ok(ribbonJs.includes('/fundacja/#prezent'), 'docelowy link /fundacja/#prezent');
  assert.ok(ribbonJs.includes('44px'), 'minimalny cel dotykowy 44px');
  assert.ok(ribbonJs.includes('prefers-reduced-motion'), 'obsługa prefers-reduced-motion');
  assert.ok(!/Mission\s+Control/i.test(ribbonJs), 'zakaz Mission Control w kodzie publicznym');
});

test('cc-fundacja-ribbon.js renders as fixed overlay without spacer or grid hijack on CSS Grid / overflow:hidden layouts (/sba/)', async () => {
  const win = new Window({ url: 'https://polskieradio.cc/sba/' });
  try {
    win.document.head.innerHTML = '<style>body{display:grid;grid-template-rows:auto minmax(0,1fr) 106px;overflow:hidden;height:100dvh;}</style>';
    win.document.body.innerHTML = '<header class="top" style="height:64px">Scrolluj Biblię</header><main class="reader">Werset</main><section class="player">Player</section>';
    const header = win.document.querySelector('header.top');
    const main = win.document.querySelector('main.reader');
    header.getBoundingClientRect = () => ({ top: 0, bottom: 64, left: 0, right: 1440, width: 1440, height: 64 });

    vm.runInNewContext(ribbonJs, {
      window: win,
      document: win.document,
      location: win.location,
      sessionStorage: win.sessionStorage,
      getComputedStyle: (el) => {
        if (el === win.document.body) return { display: 'grid', overflow: 'hidden', overflowY: 'hidden', position: 'static', visibility: 'visible' };
        if (el === header) return { display: 'flex', position: 'relative', visibility: 'visible' };
        return win.getComputedStyle(el);
      },
      Intl,
      Date: FixtureDate,
      fetch: async () => ({ ok: false }),
      ResizeObserver: undefined,
      console,
    });

    const bar = win.document.getElementById('ccFundacjaRibbon');
    const spacer = win.document.getElementById('ccFundacjaRibbonSpacer');
    assert.ok(bar, 'pasek musi się zamontować');
    assert.equal(bar.querySelector('.cc-fr-btn').getAttribute('href'), '/fundacja/#prezent');
    assert.ok(bar.classList.contains('is-fixed'), 'na układzie CSS Grid (/sba/) pasek musi być is-fixed poza siatką');
    assert.equal(bar.style.top, '64px', 'pasek musi zaczynać się dokładnie pod headerem');
    assert.equal(spacer, null, 'na CSS Grid / overflow:hidden nie wolno wstrzykiwać #ccFundacjaRibbonSpacer');
    assert.equal(header.nextElementSibling, main, 'kolejnym elementem po headerze w Gridzie musi pozostać <main class="reader">');
  } finally {
    await win.happyDOM.close();
  }
});

test('ribbon support button on the foundation page opens its Patronite campaign', async () => {
  const win = new Window({ url: 'https://polskieradio.cc/fundacja/?show_fundacja_ribbon=1' });
  try {
    win.document.head.innerHTML = '<style>body{display:grid;grid-template-rows:auto minmax(0,1fr) 106px;overflow:hidden;height:100dvh;}</style>';
    win.document.body.innerHTML = '<header class="top" style="height:64px">Scrolluj Biblię</header><main class="reader">Werset</main><section class="player">Player</section>';
    const header = win.document.querySelector('header.top');
    header.getBoundingClientRect = () => ({ top: 0, bottom: 64, left: 0, right: 1440, width: 1440, height: 64 });

    vm.runInNewContext(ribbonJs, {
      window: win,
      document: win.document,
      location: win.location,
      sessionStorage: win.sessionStorage,
      getComputedStyle: (el) => {
        if (el === win.document.body) return { display: 'grid', overflow: 'hidden', overflowY: 'hidden', position: 'static', visibility: 'visible' };
        if (el === header) return { display: 'flex', position: 'relative', visibility: 'visible' };
        return win.getComputedStyle(el);
      },
      Intl,
      Date: FixtureDate,
      fetch: async () => ({ ok: false }),
      ResizeObserver: undefined,
      console,
    });

    const bar = win.document.getElementById('ccFundacjaRibbon');
    assert.ok(bar, 'pasek musi się zamontować');
    assert.equal(bar.querySelector('.cc-fr-btn').getAttribute('href'), 'https://patronite.pl/z/fundacja-christian-culture');
  } finally {
    await win.happyDOM.close();
  }
});

test('cc-fundacja-ribbon.js places ribbon directly after sticky .lumina-nav without fixed overlap', async () => {
  const win = new Window({ url: 'https://polskieradio.cc/lumina?show_fundacja_ribbon=1' });
  try {
    win.document.body.innerHTML = '<nav class="lumina-nav" style="position:sticky;top:0;height:64px">LUMINA</nav><main>Feed</main>';
    const nav = win.document.querySelector('.lumina-nav');
    nav.getBoundingClientRect = () => ({ top: 0, bottom: 64, left: 0, right: 390, width: 390, height: 64 });

    vm.runInNewContext(ribbonJs, {
      window: win,
      document: win.document,
      location: win.location,
      sessionStorage: win.sessionStorage,
      getComputedStyle: (el) => {
        if (el === win.document.body) return { display: 'block', overflow: 'visible', overflowY: 'visible', position: 'static', visibility: 'visible' };
        if (el === nav) return { display: 'flex', position: 'sticky', visibility: 'visible' };
        return win.getComputedStyle(el);
      },
      Intl,
      Date: FixtureDate,
      fetch: async () => ({ ok: false }),
      ResizeObserver: undefined,
      console,
    });

    const bar = win.document.getElementById('ccFundacjaRibbon');
    assert.ok(bar, 'pasek musi się zamontować');
    assert.equal(nav.nextElementSibling, bar, 'pasek musi zostać wstawiony bezpośrednio po .lumina-nav');
    assert.equal(bar.classList.contains('is-fixed'), false, 'pasek po sticky .lumina-nav nie może być is-fixed');
    assert.equal(bar.classList.contains('is-sticky'), false, 'pasek po sticky .lumina-nav nie może być is-sticky z top:0');
  } finally {
    await win.happyDOM.close();
  }
});
