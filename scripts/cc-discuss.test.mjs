import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const src = fs.readFileSync(path.resolve('components/cc-discuss.js'), 'utf8');
const sandbox = { URL, URLSearchParams };
sandbox.globalThis = sandbox;
vm.runInNewContext(src, sandbox);
const CCDiscuss = sandbox.CCDiscuss;

test('CCDiscuss.parseKey parses typed and untyped keys cleanly', () => {
  assert.deepEqual({ ...CCDiscuss.parseKey('bible:PSA.23.1') }, {
    raw: 'bible:PSA.23.1',
    type: 'bible',
    id: 'PSA.23.1'
  });
  assert.deepEqual({ ...CCDiscuss.parseKey('BOOK:u-boku-diabla') }, {
    raw: 'book:u-boku-diabla',
    type: 'book',
    id: 'u-boku-diabla'
  });
  assert.deepEqual({ ...CCDiscuss.parseKey('wolny-temat') }, {
    raw: 'general:wolny-temat',
    type: 'general',
    id: 'wolny-temat'
  });
});

test('CCDiscuss routes each content type to the right club', () => {
  assert.equal(CCDiscuss.getClubForType('bible').slug, 'klub-biblijny');
  assert.equal(CCDiscuss.getClubForType('book').slug, 'klub-ksiazki');
  assert.equal(CCDiscuss.getClubForType('song').slug, 'klub-muzyczny');
  assert.equal(CCDiscuss.getClubForType('vod').slug, 'klub-filmowy');
  assert.equal(CCDiscuss.getClubForType('news').slug, 'tablica');
  assert.equal(CCDiscuss.getClubForType('news', 'cc-women').slug, 'cc-women');
});

test('CCDiscuss escapes HTML and rejects unsafe URLs', () => {
  assert.equal(CCDiscuss.safeUrl('javascript:alert(1)'), '');
  assert.equal(CCDiscuss.safeUrl('https://polskieradio.cc/news/test'), 'https://polskieradio.cc/news/test');
  const html = CCDiscuss.renderCardHtml({
    key: 'news:test',
    title: '<script>alert(1)</script>',
    quote: 'A "quote" & <tag>',
    url: 'javascript:alert(1)'
  });
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('javascript:alert'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('data-cc-discuss') === false);
  assert.ok(html.includes('/kluby/?club=tablica'));
});

test('/kluby hub page exists with GA4, canonical, and zero fake member counts', () => {
  const html = fs.readFileSync(path.resolve('kluby/index.html'), 'utf8');
  assert.ok(html.includes('G-Y4EFTVBPE3'));
  assert.ok(html.includes('https://polskieradio.cc/kluby/'));
  assert.ok(html.includes('/components/cc-discuss.js'));
  assert.ok(!/membersCount\s*[:=]/.test(html));
  assert.ok(html.includes('#FF7A00'));
});
