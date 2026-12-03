import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { parsePatroniteFundraiseHtml } from './worker.js';

test('parsePatroniteFundraiseHtml parses real Patronite live HTML snippet', () => {
  const sample = `
    <div class="fundraise__body">
      <div class="fundraise__goal">
        <span class="fundraise__goal--remaining">90 zł</span>
        <span class="fundraise__goal--total">z 2 550 zł</span>
      </div>
      <div class="progress__bar--wrapper">
        <div class="progress__bar" style="width:3%">
          <span class="progress__bar__info">3%</span>
        </div>
      </div>
      <div class="fundraise__info">
        <div class="fundraise__info--column">
          <span class="fundraise__info--value">29 dni</span>
          <span class="fundraise__info--label">do końca zbiórki</span>
        </div>
        <div class="fundraise__info--column">
          <span class="fundraise__info--value">2</span>
          <span class="fundraise__info--label">wpłaty</span>
        </div>
      </div>
    </div>
  `;
  const res = parsePatroniteFundraiseHtml(sample);
  assert.deepEqual(res, {
    source: 'patronite.pl/z/fundacja-christian-culture',
    raisedPln: 90,
    goalPln: 2550,
    remainingPln: 2460,
    percent: 3.5,
    percentDisplay: 3,
    donationsCount: 2,
    daysLeftText: '29 dni'
  });
});

test('parsePatroniteFundraiseHtml handles NBSP thousands separators and falls back when percent span missing', () => {
  const sample = `
    <div class="fundraise__goal">
      <span class="fundraise__goal--remaining">1\u00a0250 zł</span>
      <span class="fundraise__goal--total">z 2\u00a0550 zł</span>
    </div>
    <div class="fundraise__info--column">
      <span class="fundraise__info--value">14 dni</span>
      <span class="fundraise__info--label">do końca zbiórki</span>
    </div>
    <div class="fundraise__info--column">
      <span class="fundraise__info--value">18</span>
      <span class="fundraise__info--label">wpłat</span>
    </div>
  `;
  const res = parsePatroniteFundraiseHtml(sample);
  assert.deepEqual(res, {
    source: 'patronite.pl/z/fundacja-christian-culture',
    raisedPln: 1250,
    goalPln: 2550,
    remainingPln: 1300,
    percent: 49,
    percentDisplay: 49,
    donationsCount: 18,
    daysLeftText: '14 dni'
  });
});

test('parsePatroniteFundraiseHtml returns null on malformed HTML', () => {
  assert.equal(parsePatroniteFundraiseHtml('<html><body>brak danych</body></html>'), null);
  assert.equal(parsePatroniteFundraiseHtml(''), null);
});

test('worker sets 15s cache-control by default and no-store when ?fresh=1', async () => {
  const sampleHtml = `
    <div class="fundraise__goal">
      <span class="fundraise__goal--remaining">240 zł</span>
      <span class="fundraise__goal--total">z 2 550 zł</span>
    </div>
    <div class="progress__bar__info">9%</div>
    <div class="fundraise__info--column">
      <span class="fundraise__info--value">28 dni</span>
      <span class="fundraise__info--label">do końca zbiórki</span>
    </div>
    <div class="fundraise__info--column">
      <span class="fundraise__info--value">4</span>
      <span class="fundraise__info--label">wpłaty</span>
    </div>
  `;
  const origFetch = globalThis.fetch;
  const cfSeen = [];
  globalThis.fetch = async (_url, init) => {
    cfSeen.push(init?.cf);
    return new Response(sampleHtml, { status: 200 });
  };
  try {
    const resDefault = await worker.fetch(new Request('https://cc-fundacja-zbiorka.nazirczarkes.workers.dev/api/zbiorka'));
    assert.equal(resDefault.status, 200);
    assert.equal(resDefault.headers.get('cache-control'), 'public, max-age=15, s-maxage=15, stale-while-revalidate=30');
    assert.deepEqual(cfSeen[0], { cacheTtl: 15, cacheEverything: true });

    const resFresh = await worker.fetch(new Request('https://cc-fundacja-zbiorka.nazirczarkes.workers.dev/api/zbiorka?fresh=1'));
    assert.equal(resFresh.status, 200);
    assert.equal(resFresh.headers.get('cache-control'), 'no-store');
    assert.deepEqual(cfSeen[1], { cacheTtl: 0 });
  } finally {
    globalThis.fetch = origFetch;
  }
});
