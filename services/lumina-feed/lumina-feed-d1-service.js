// Cloudflare D1 + Edge Cache complementary mirror for Tablica LUMINA (lumina_posts).
// Eliminates Firestore Spark RESOURCE_EXHAUSTED bottlenecks at $0 cost:
// - Reads: Edge Cache (45s) -> single Firestore REST sync -> D1 mirror (5M reads/day free).
// - Fallback on Firestore 429 RESOURCE_EXHAUSTED: serves seamlessly from D1 mirror.
// - Writes: Authenticated POST /api/lumina/feed (verified Firebase ID token) persists to D1.

const FIRESTORE_PROJECT = 'lumina-cc';
const FIRESTORE_POSTS_URL = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT}/databases/(default)/documents/lumina_posts?pageSize=50&orderBy=createdAtTimestamp%20desc`;
const CACHE_TTL_SEC = 45;
const MAX_PAYLOAD_BYTES = 900 * 1024;

let schemaReady = false;

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      ...extraHeaders,
    },
  });
}

function decodeFirestoreValue(v) {
  if (!v || typeof v !== 'object') return null;
  if ('stringValue' in v) return v.stringValue;
  if ('booleanValue' in v) return Boolean(v.booleanValue);
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) {
    const ms = Date.parse(v.timestampValue);
    return Number.isFinite(ms) ? ms : v.timestampValue;
  }
  if ('arrayValue' in v) {
    const vals = v.arrayValue?.values;
    return Array.isArray(vals) ? vals.map(decodeFirestoreValue) : [];
  }
  if ('mapValue' in v) {
    const out = {};
    const fields = v.mapValue?.fields || {};
    for (const [k, fv] of Object.entries(fields)) {
      out[k] = decodeFirestoreValue(fv);
    }
    return out;
  }
  return null;
}

export function decodeFirestoreDocument(doc) {
  if (!doc || !doc.name) return null;
  const id = String(doc.name).split('/').pop();
  const fields = doc.fields || {};
  const post = { id };
  for (const [k, v] of Object.entries(fields)) {
    post[k] = decodeFirestoreValue(v);
  }
  const ts = Number(post.createdAtTimestamp)
    || (post.createdAtDateStr ? Date.parse(post.createdAtDateStr) : 0)
    || (doc.createTime ? Date.parse(doc.createTime) : 0)
    || Date.now();
  post.createdAtTimestamp = ts;
  if (!post.createdAtDateStr) post.createdAtDateStr = new Date(ts).toISOString();
  return post;
}

async function ensureSchema(db) {
  if (schemaReady || !db) return;
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS lumina_posts_mirror (
      id TEXT PRIMARY KEY,
      author_slug TEXT,
      author_uid TEXT,
      type TEXT,
      created_at_ms INTEGER NOT NULL,
      payload_json TEXT NOT NULL,
      source TEXT DEFAULT 'firestore',
      updated_at TEXT NOT NULL
    )
  `).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_lumina_posts_mirror_ts ON lumina_posts_mirror(created_at_ms DESC)').run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_lumina_posts_mirror_author ON lumina_posts_mirror(author_slug, created_at_ms DESC)').run();
  schemaReady = true;
}

async function upsertPostsToD1(db, posts, source = 'firestore') {
  if (!db || !Array.isArray(posts) || !posts.length) return;
  const nowIso = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO lumina_posts_mirror (id, author_slug, author_uid, type, created_at_ms, payload_json, source, updated_at)
    VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
    ON CONFLICT(id) DO UPDATE SET
      author_slug = excluded.author_slug,
      author_uid = excluded.author_uid,
      type = excluded.type,
      created_at_ms = excluded.created_at_ms,
      payload_json = excluded.payload_json,
      source = excluded.source,
      updated_at = excluded.updated_at
  `);
  const batch = [];
  for (const post of posts) {
    if (!post || !post.id) continue;
    const json = JSON.stringify(post);
    if (json.length > MAX_PAYLOAD_BYTES) continue;
    const ts = Number(post.createdAtTimestamp) || Date.now();
    batch.push(stmt.bind(
      String(post.id),
      String(post.authorSlug || ''),
      String(post.authorUid || ''),
      String(post.type || 'post'),
      Math.floor(ts),
      json,
      source,
      nowIso
    ));
  }
  if (batch.length) {
    if (typeof db.batch === 'function') {
      await db.batch(batch);
    } else {
      for (const b of batch) await b.run();
    }
  }
}

async function queryD1Feed(db, { limit = 25, authorSlug = '', category = '', beforeMs = 0 }) {
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 25));
  const clauses = [];
  const binds = [];
  let idx = 1;
  if (authorSlug) {
    clauses.push(`author_slug = ?${idx++}`);
    binds.push(String(authorSlug));
  }
  if (category) {
    clauses.push(`type = ?${idx++}`);
    binds.push(String(category));
  }
  if (beforeMs > 0) {
    clauses.push(`created_at_ms < ?${idx++}`);
    binds.push(Math.floor(beforeMs));
  }
  const whereSql = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  binds.push(safeLimit + 1);
  const sql = `SELECT payload_json, created_at_ms FROM lumina_posts_mirror ${whereSql} ORDER BY created_at_ms DESC LIMIT ?${idx}`;
  const res = await db.prepare(sql).bind(...binds).all();
  const rows = res?.results || [];
  const hasMore = rows.length > safeLimit;
  const slice = hasMore ? rows.slice(0, safeLimit) : rows;
  const posts = [];
  let nextCursorMs = null;
  for (const row of slice) {
    try {
      const parsed = JSON.parse(row.payload_json);
      if (parsed && typeof parsed === 'object') {
        posts.push(parsed);
        nextCursorMs = Number(row.created_at_ms) || Number(parsed.createdAtTimestamp) || nextCursorMs;
      }
    } catch (_) {}
  }
  return { posts, hasMore, nextCursorMs };
}

async function syncFromFirestoreRest(fetchImpl = fetch) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 3500) : null;
  try {
    const res = await fetchImpl(FIRESTORE_POSTS_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      ...(controller ? { signal: controller.signal } : {}),
    });
    if (res.status === 429) {
      return { ok: false, quotaExceeded: true, posts: [] };
    }
    if (!res.ok) {
      const bodyText = await res.text().catch(() => '');
      const quotaExceeded = /RESOURCE_EXHAUSTED|quota/i.test(bodyText);
      return { ok: false, quotaExceeded, posts: [] };
    }
    const data = await res.json();
    const docs = Array.isArray(data?.documents) ? data.documents : [];
    const posts = docs.map(decodeFirestoreDocument).filter(Boolean);
    return { ok: true, quotaExceeded: false, posts };
  } catch (_) {
    return { ok: false, quotaExceeded: false, posts: [] };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function handleLuminaFeedApi(request, env, ctx, deps = {}) {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      },
    });
  }

  const db = env?.CC_SUPPORT_DB || env?.milion_db || null;
  const fetchImpl = deps.fetchImpl || fetch;
  const verifyToken = deps.verifyToken;
  const edgeCache = deps.cache !== undefined ? deps.cache : (typeof caches !== 'undefined' ? caches.default : null);
  const url = new URL(request.url);

  if (request.method === 'GET') {
    const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit')) || 25));
    const authorSlug = (url.searchParams.get('authorSlug') || '').trim();
    const category = (url.searchParams.get('category') || '').trim();
    const beforeMs = Math.max(0, Number(url.searchParams.get('beforeMs')) || 0);
    const fresh = url.searchParams.get('fresh') === '1';

    const cacheKeyUrl = new URL(url.origin + '/api/lumina/feed');
    cacheKeyUrl.searchParams.set('limit', String(limit));
    if (authorSlug) cacheKeyUrl.searchParams.set('authorSlug', authorSlug);
    if (category) cacheKeyUrl.searchParams.set('category', category);
    if (beforeMs) cacheKeyUrl.searchParams.set('beforeMs', String(beforeMs));
    const cacheKey = new Request(cacheKeyUrl.toString(), { method: 'GET' });

    if (edgeCache && !fresh) {
      try {
        const cached = await edgeCache.match(cacheKey);
        if (cached) return cached;
      } catch (_) {}
    }

    if (db) {
      try { await ensureSchema(db); } catch (_) {}
    }

    let firestoreSynced = false;
    let firestoreQuotaExceeded = false;
    let firestorePosts = [];

    if (!beforeMs) {
      const sync = await syncFromFirestoreRest(fetchImpl);
      firestoreSynced = sync.ok;
      firestoreQuotaExceeded = sync.quotaExceeded;
      firestorePosts = sync.posts;
      if (db && sync.ok && sync.posts.length) {
        try { await upsertPostsToD1(db, sync.posts, 'firestore'); } catch (_) {}
      }
    }

    let result = { posts: [], hasMore: false, nextCursorMs: null };
    let source = 'firestore-edge';

    if (db) {
      try {
        result = await queryD1Feed(db, { limit, authorSlug, category, beforeMs });
        source = firestoreSynced ? 'cloudflare-d1-synced' : 'cloudflare-d1-fallback';
      } catch (_) {
        result = { posts: firestorePosts.slice(0, limit), hasMore: firestorePosts.length > limit, nextCursorMs: null };
      }
    } else if (firestorePosts.length) {
      result = { posts: firestorePosts.slice(0, limit), hasMore: firestorePosts.length > limit, nextCursorMs: null };
    }

    const resp = jsonResponse(
      {
        ok: true,
        posts: result.posts,
        hasMore: result.hasMore,
        nextCursorMs: result.nextCursorMs,
        source,
        firestoreSynced,
        firestoreQuotaExceeded,
        cachedAt: new Date().toISOString(),
      },
      200,
      {
        'Cache-Control': `public, max-age=20, s-maxage=${CACHE_TTL_SEC}, stale-while-revalidate=300`,
      }
    );

    if (edgeCache && !fresh) {
      const putPromise = edgeCache.put(cacheKey, resp.clone()).catch(() => {});
      if (ctx?.waitUntil) ctx.waitUntil(putPromise);
      else await putPromise;
    }

    return resp;
  }

  if (request.method === 'POST') {
    if (!db) {
      return jsonResponse({ ok: false, error: 'D1_UNAVAILABLE' }, 503);
    }
    const authHeader = request.headers.get('Authorization') || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token || typeof verifyToken !== 'function') {
      return jsonResponse({ ok: false, error: 'AUTH_REQUIRED' }, 401);
    }
    let verified = null;
    try {
      verified = await verifyToken(token);
    } catch (_) {
      verified = null;
    }
    if (!verified || !verified.uid) {
      return jsonResponse({ ok: false, error: 'INVALID_TOKEN' }, 401);
    }

    let body = null;
    try {
      body = await request.json();
    } catch (_) {
      return jsonResponse({ ok: false, error: 'INVALID_JSON' }, 400);
    }
    if (!body || typeof body !== 'object') {
      return jsonResponse({ ok: false, error: 'INVALID_PAYLOAD' }, 400);
    }

    const hasContent = Boolean(
      String(body.text || body.desc || '').trim()
      || String(body.title || '').trim()
      || String(body.image || '').trim()
      || String(body.videoUrl || body.youtubeUrl || '').trim()
    );
    if (!hasContent) {
      return jsonResponse({ ok: false, error: 'EMPTY_POST' }, 400);
    }

    const nowMs = Number(body.createdAtTimestamp) || Date.now();
    const id = String(body.id || `d1_${nowMs}_${Math.random().toString(36).slice(2, 8)}`).slice(0, 120);
    const post = {
      ...body,
      id,
      authorUid: String(verified.uid),
      authorSlug: String(body.authorSlug || verified.uid),
      type: String(body.type || 'post'),
      createdAtTimestamp: nowMs,
      createdAtDateStr: body.createdAtDateStr || new Date(nowMs).toISOString(),
      likes: Number(body.likes) || 0,
      amen: Number(body.amen) || 0,
      storage: body.storage === 'firestore' ? 'firestore+d1' : 'cloudflare-d1',
    };

    const json = JSON.stringify(post);
    if (json.length > MAX_PAYLOAD_BYTES) {
      return jsonResponse({ ok: false, error: 'PAYLOAD_TOO_LARGE' }, 413);
    }

    await ensureSchema(db);
    await upsertPostsToD1(db, [post], post.storage);

    if (edgeCache) {
      const defaultKey = new Request(`${url.origin}/api/lumina/feed?limit=25`, { method: 'GET' });
      const delPromise = edgeCache.delete(defaultKey).catch(() => {});
      if (ctx?.waitUntil) ctx.waitUntil(delPromise);
      else await delPromise;
    }

    return jsonResponse({ ok: true, id, storage: post.storage, post }, 200, { 'Cache-Control': 'no-store' });
  }

  return jsonResponse({ ok: false, error: 'METHOD_NOT_ALLOWED' }, 405);
}
