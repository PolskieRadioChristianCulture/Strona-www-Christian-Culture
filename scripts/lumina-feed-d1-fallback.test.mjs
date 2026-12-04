import test from 'node:test';
import assert from 'node:assert/strict';
import { handleLuminaFeedApi } from '../services/lumina-feed/lumina-feed-d1-service.js';

function createMockD1() {
  const rows = new Map();
  return {
    prepare(sql) {
      const normalized = sql.replace(/\s+/g, ' ').trim();
      let bound = [];
      const stmt = {
        bind(...args) {
          bound = args;
          return stmt;
        },
        async run() {
          if (normalized.startsWith('INSERT INTO lumina_posts_mirror')) {
            const [id, author_slug, author_uid, type, created_at_ms, payload_json, source, updated_at] = bound;
            rows.set(id, { id, author_slug, author_uid, type, created_at_ms, payload_json, source, updated_at });
          }
          return { success: true };
        },
        async all() {
          if (normalized.startsWith('SELECT payload_json, created_at_ms FROM lumina_posts_mirror')) {
            let list = [...rows.values()];
            let idx = 0;
            if (normalized.includes('author_slug = ?')) {
              const slug = bound[idx++];
              list = list.filter((r) => r.author_slug === slug);
            }
            if (normalized.includes('type = ?')) {
              const type = bound[idx++];
              list = list.filter((r) => r.type === type);
            }
            if (normalized.includes('created_at_ms < ?')) {
              const before = bound[idx++];
              list = list.filter((r) => r.created_at_ms < before);
            }
            const lim = bound[idx] || 26;
            list.sort((a, b) => b.created_at_ms - a.created_at_ms);
            return { results: list.slice(0, lim) };
          }
          return { results: [] };
        },
      };
      return stmt;
    },
    async batch(stmts) {
      for (const s of stmts) await s.run();
      return [];
    },
  };
}

test('GET /api/lumina/feed syncs Firestore posts into D1 and survives Firestore 429 RESOURCE_EXHAUSTED', async () => {
  const db = createMockD1();
  const env = { CC_SUPPORT_DB: db };

  const firestoreOkFetch = async () => new Response(JSON.stringify({
    documents: [
      {
        name: 'projects/lumina-cc/databases/(default)/documents/lumina_posts/fs_1',
        fields: {
          author: { stringValue: 'Cezary Rogowski' },
          authorSlug: { stringValue: 'cezaryrgowski' },
          text: { stringValue: 'Słowo na dziś z Firestore' },
          createdAtTimestamp: { integerValue: '1796360000000' },
        },
      },
    ],
  }), { status: 200, headers: { 'Content-Type': 'application/json' } });

  const res1 = await handleLuminaFeedApi(
    new Request('https://polskieradio.cc/api/lumina/feed?limit=10'),
    env,
    null,
    { fetchImpl: firestoreOkFetch, cache: null }
  );
  assert.equal(res1.status, 200);
  const body1 = await res1.json();
  assert.equal(body1.ok, true);
  assert.equal(body1.source, 'cloudflare-d1-synced');
  assert.equal(body1.posts.length, 1);
  assert.equal(body1.posts[0].id, 'fs_1');

  // Now simulate Firestore Spark quota exhaustion (429 RESOURCE_EXHAUSTED)
  const firestore429Fetch = async () => new Response(
    JSON.stringify({ error: { code: 429, status: 'RESOURCE_EXHAUSTED' } }),
    { status: 429, headers: { 'Content-Type': 'application/json' } }
  );

  const res2 = await handleLuminaFeedApi(
    new Request('https://polskieradio.cc/api/lumina/feed?limit=10'),
    env,
    null,
    { fetchImpl: firestore429Fetch, cache: null }
  );
  assert.equal(res2.status, 200);
  const body2 = await res2.json();
  assert.equal(body2.ok, true);
  assert.equal(body2.source, 'cloudflare-d1-fallback');
  assert.equal(body2.firestoreQuotaExceeded, true);
  assert.equal(body2.posts.length, 1);
  assert.equal(body2.posts[0].text, 'Słowo na dziś z Firestore');
});

test('POST /api/lumina/feed requires verified Firebase token and persists directly to D1 during RESOURCE_EXHAUSTED', async () => {
  const db = createMockD1();
  const env = { CC_SUPPORT_DB: db };

  // Unauthenticated must be rejected
  const unauth = await handleLuminaFeedApi(
    new Request('https://polskieradio.cc/api/lumina/feed', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Test bez tokena' }),
    }),
    env,
    null,
    { verifyToken: async () => null, cache: null }
  );
  assert.equal(unauth.status, 401);

  // Authenticated post during Firestore quota exhaustion
  const postRes = await handleLuminaFeedApi(
    new Request('https://polskieradio.cc/api/lumina/feed', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-firebase-token',
      },
      body: JSON.stringify({
        author: 'Cezary Rogowski',
        authorSlug: 'cezaryrgowski',
        text: 'Nowy post zapisany w Cloudflare D1 mimo limitu Firestore',
        createdAtTimestamp: 1796365000000,
      }),
    }),
    env,
    null,
    { verifyToken: async (tok) => (tok === 'valid-firebase-token' ? { uid: 'uid_cezary' } : null), cache: null }
  );
  assert.equal(postRes.status, 200);
  const postBody = await postRes.json();
  assert.equal(postBody.ok, true);
  assert.equal(postBody.storage, 'cloudflare-d1');

  // Verify GET immediately serves the D1 post even when Firestore returns 429
  const getRes = await handleLuminaFeedApi(
    new Request('https://polskieradio.cc/api/lumina/feed?limit=10'),
    env,
    null,
    { fetchImpl: async () => new Response('RESOURCE_EXHAUSTED', { status: 429 }), cache: null }
  );
  const getBody = await getRes.json();
  assert.equal(getBody.ok, true);
  assert.equal(getBody.posts.length, 1);
  assert.equal(getBody.posts[0].authorUid, 'uid_cezary');
  assert.match(getBody.posts[0].text, /Cloudflare D1/);
});
