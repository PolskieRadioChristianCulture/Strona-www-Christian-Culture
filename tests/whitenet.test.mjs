import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { handleWhiteNetSubmission } from '../services/whitenet/submissions.js';
import { isPublicFile } from '../scripts/cc-release-files.mjs';
import { applyPageStandard, MOBILE_EDGE_SCRIPT, OMNI_SEARCH_SCRIPT } from '../scripts/cc-page-standard.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('both language pages expose the editorial entries and correct canonical URLs', () => {
  const catalog = JSON.parse(read('whitenet/catalog.json'));
  for (const [file, canonical] of [
    ['whitenet/index.html', 'https://polskieradio.cc/whitenet/'],
    ['whitenet/en/index.html', 'https://polskieradio.cc/whitenet/en/']
  ]) {
    assert.ok(isPublicFile(file));
    const html = applyPageStandard(file, read(file));
    assert.ok(html.includes('data-search-src="' + OMNI_SEARCH_SCRIPT + '"'));
    assert.ok(!html.includes('<script defer src="' + OMNI_SEARCH_SCRIPT + '"'));
    assert.ok(html.includes('data-edge-src="' + MOBILE_EDGE_SCRIPT + '"'));
    assert.ok(!html.includes('<script defer src="' + MOBILE_EDGE_SCRIPT + '"'));
    assert.ok(html.includes('id="whitenet-menu"'));
    assert.ok(!html.includes('/js/cc-edge-plus.js'));
    assert.ok(html.includes('rel="canonical" href="' + canonical + '"'));
    const structured = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
    const items = structured['@graph'].find(item => item['@type'] === 'ItemList');
    assert.deepEqual(items.itemListElement.map(item => item.url), catalog.map(item => item.url));
    for (const item of catalog) assert.ok(html.includes('href="' + item.url + '"'));
  }
  assert.ok(isPublicFile('whitenet/sitemap.xml'));
  assert.ok(!isPublicFile('migrations/cc-one/0090_whitenet_submissions.sql'));
});

test('accepts private pending submissions and applies a shared daily limit', async t => {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  sqlite.exec(read('migrations/cc-one/0090_whitenet_submissions.sql'));
  const env = {
    WHITENET_RATE_SECRET:'test-fixture',
    CC_SUPPORT_DB:{
      prepare(sql) {
        return { bind(...args) { return () => ({ meta:sqlite.prepare(sql).run(...args) }); } };
      },
      async batch(statements) {
        sqlite.exec('BEGIN');
        try {
          const result = statements.map(apply => apply());
          sqlite.exec('COMMIT');
          return result;
        } catch (error) {
          sqlite.exec('ROLLBACK');
          throw error;
        }
      }
    }
  };
  const origin = 'https://whitenet.example';
  const fields = {
    kind:'suggestion', name:'Learning materials', category:'education', language:'en',
    url:'https://example.com/', reason:'This is a synthetic submission.', email:'',
    website:'', agreement:true
  };
  const send = (payload, headers = {}, bindings = env) => handleWhiteNetSubmission(
    new Request(origin + '/api/whitenet/submissions', {
      method:'POST',
      headers:{ Origin:origin, 'Content-Type':'application/json', 'CF-Connecting-IP':'192.0.2.1', ...headers },
      body:JSON.stringify(payload)
    }), bindings
  );

  assert.equal((await send(fields, {}, {})).status, 503);
  assert.equal((await send(fields, { Origin:'https://different.example' })).status, 403);
  assert.equal((await send({ ...fields, agreement:false })).status, 400);
  assert.equal((await send({ ...fields, kind:'report', name:undefined, category:undefined })).status, 202);
  for (let i = 0; i < 3; i++) assert.equal((await send(fields)).status, 202);
  assert.equal((await send(fields)).status, 429);
  const records = sqlite.prepare('SELECT kind, status FROM whitenet_submissions').all();
  assert.equal(records.length, 4);
  assert.equal(records.filter(row => row.kind === 'report').length, 1);
  assert.ok(records.every(row => row.status === 'pending'));
});
