import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { Window } from 'happy-dom';

const fundacjaHtml = fs.readFileSync(new URL('../fundacja/index.html', import.meta.url), 'utf8');
const siteJs = fs.readFileSync(new URL('../fundacja/assets/site.js', import.meta.url), 'utf8');
const headersTxt = fs.readFileSync(new URL('../_headers', import.meta.url), 'utf8');

test('fundacja/assets/site.js executes cleanly without line-112 selector bug and updates donation state in real time', async () => {
  const win = new Window({ url: 'https://polskieradio.cc/fundacja/' });
  try {
    const cleanHtml = fundacjaHtml.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    win.document.documentElement.innerHTML = cleanHtml;

    const payloads = [
      {
        ok: true,
        source: 'patronite.pl/z/fundacja-christian-culture',
        raisedPln: 240,
        goalPln: 2550,
        remainingPln: 2310,
        percent: 9.4,
        percentDisplay: 9,
        donationsCount: 4,
        daysLeftText: '28 dni',
        fetchedAt: '2026-12-03T12:25:00.000Z'
      },
      {
        ok: true,
        source: 'patronite.pl/z/fundacja-christian-culture',
        raisedPln: 340,
        goalPln: 2550,
        remainingPln: 2210,
        percent: 13.3,
        percentDisplay: 13,
        donationsCount: 5,
        daysLeftText: '28 dni',
        fetchedAt: '2026-12-03T12:25:30.000Z'
      },
      {
        ok: true,
        source: 'patronite.pl/z/fundacja-christian-culture',
        raisedPln: 500,
        goalPln: 2550,
        remainingPln: 2050,
        percent: 19.6,
        percentDisplay: 19,
        donationsCount: 7,
        daysLeftText: '28 dni',
        fetchedAt: '2026-12-03T12:26:00.000Z'
      }
    ];

    let fetchCalls = 0;
    const fetchOpts = [];
    const intervals = [];
    let nowMs = Date.parse('2026-12-03T12:25:00.000Z');
    const dispatchedEvents = [];

    class FakeDate extends Date {
      constructor(...args) {
        super(...(args.length ? args : [nowMs]));
      }
      static now() {
        return nowMs;
      }
    }

    const origDispatch = win.dispatchEvent.bind(win);
    win.dispatchEvent = (ev) => {
      dispatchedEvents.push(ev);
      return origDispatch(ev);
    };

    const ctx = {
      window: win,
      document: win.document,
      location: win.location,
      navigator: win.navigator,
      sessionStorage: win.sessionStorage,
      localStorage: win.localStorage,
      Date: FakeDate,
      CustomEvent: win.CustomEvent,
      Event: win.Event,
      scrollY: 0,
      innerHeight: 900,
      addEventListener: win.addEventListener.bind(win),
      matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
      IntersectionObserver: class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
      MutationObserver: class {
        observe() {}
        disconnect() {}
      },
      requestAnimationFrame: () => 1,
      performance: { now: () => 0 },
      setInterval: (fn, ms) => {
        intervals.push({ fn, ms });
        return intervals.length;
      },
      setTimeout,
      clearTimeout,
      fetch: async (url, init) => {
        fetchOpts.push({ url, init });
        const body = payloads[Math.min(fetchCalls, payloads.length - 1)];
        fetchCalls++;
        return {
          ok: true,
          json: async () => body
        };
      },
      console
    };

    assert.doesNotThrow(() => {
      vm.runInNewContext(siteJs, ctx);
    }, 'site.js musi wykonać się bez TypeError ($ vs $$)');

    await new Promise((r) => setTimeout(r, 20));

    assert.equal(fetchCalls, 1, 'pierwszy odczyt LIVE musi uruchomić się natychmiast');
    assert.equal(fetchOpts[0].init?.cache, 'no-store', 'zapytanie LIVE musi omijać cache przeglądarki');
    assert.equal(win.document.getElementById('fund-raised').textContent, '240 zł');
    assert.equal(win.document.getElementById('fund-pct').textContent, '9%');
    assert.equal(win.document.getElementById('fund-donations').textContent, '4');
    assert.equal(win.document.getElementById('fund-remaining').textContent, '2\u00a0310 zł');
    assert.equal(win.document.getElementById('fund-days').textContent, '28 dni');
    assert.equal(win.document.getElementById('fund-bar-fill').style.width, '9.4%');
    assert.match(win.document.getElementById('fund-meta').textContent, /auto-odświeżanie co 60 s/i);
    assert.ok(dispatchedEvents.some((e) => e.type === 'cc-fundacja-live-data'), 'site.js musi rozgłaszać aktualizację LIVE do paska');

    assert.ok(intervals.some((it) => it.ms === 60000), 'musi być zarejestrowane cykliczne odświeżanie co 60 s');
    const liveInterval = intervals.find((it) => it.ms === 60000);
    nowMs += 60000;
    liveInterval.fn();
    await new Promise((r) => setTimeout(r, 20));

    assert.equal(fetchCalls, 2);
    assert.equal(win.document.getElementById('fund-raised').textContent, '340 zł');
    assert.equal(win.document.getElementById('fund-donations').textContent, '5');

    nowMs += 30000;
    win.document.dispatchEvent(new win.Event('visibilitychange'));
    await new Promise((r) => setTimeout(r, 20));

    assert.equal(fetchCalls, 3, 'powrót na kartę po >=30s musi natychmiast odświeżyć stan');
    assert.equal(win.document.getElementById('fund-raised').textContent, '500 zł');
    assert.equal(win.document.getElementById('fund-donations').textContent, '7');
  } finally {
    await win.happyDOM.close();
  }
});

test('_headers disables stale cache for /fundacja/assets/site.js* and /fundacja/data/zbiorka.json', () => {
  assert.match(headersTxt, /\/fundacja\/assets\/site\.js\*\r?\n\s+Cache-Control:\s*no-cache,\s*no-store,\s*must-revalidate/);
  assert.match(headersTxt, /\/fundacja\/data\/zbiorka\.json\r?\n\s+Cache-Control:\s*no-cache,\s*no-store,\s*must-revalidate/);
  assert.match(headersTxt, /\/fundacja\/\r?\n\s+Cache-Control:\s*no-cache,\s*no-store,\s*must-revalidate/);
});
