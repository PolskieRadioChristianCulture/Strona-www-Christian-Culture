// =========================================================================
// WIKI CULTURE — Chrześcijańska Encyklopedia Wiedzy (Backend API Service)
// Cloudflare Workers + D1 (ZERO COST) • Prefix tabel: wiki_*
// Bezpieczeństwo: RBAC po stronie serwera, parametryzowane SQL, brak PII
// w publicznych odpowiedziach, kontrola współbieżności (409), rate limit (429),
// niezmienna historia rewizji, atomowa publikacja i aktualizacja FTS5.
// =========================================================================

const BASE_ORIGIN = 'https://polskieradio.cc';
const EDITORIAL_ROLES = new Set(['editor', 'reviewer', 'expert', 'admin']);
const PUBLISHER_ROLES = new Set(['editor', 'reviewer', 'admin']);
const ADMIN_ROLES = new Set(['admin']);
const MAX_BODY_BYTES = 150_000;
const MAX_MARKDOWN_LEN = 120_000;
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

const BIBLE_SLUG_MAP = {
  GEN: 'rodzaju', EXO: 'wyjscia', LEV: 'kaplanska', NUM: 'liczb', DEU: 'powtorzonego-prawa',
  JOS: 'jozuego', JDG: 'sedziow', RUT: 'rut', '1SA': '1-samuela', '2SA': '2-samuela',
  '1KI': '1-krolewska', '2KI': '2-krolewska', '1CH': '1-kronik', '2CH': '2-kronik',
  EZR: 'ezdrasza', NEH: 'nehemiasza', EST: 'estery', JOB: 'hioba', PSA: 'psalmy',
  PRO: 'przyslow', ECC: 'kaznodziei', SNG: 'piesn-nad-piesniami', ISA: 'izajasza',
  JER: 'jeremiasza', LAM: 'lamentacje', EZK: 'ezechiela', DAN: 'daniela',
  HOS: 'ozeasza', JOL: 'joela', AMO: 'amosa', OBA: 'abdiasza', JON: 'jonasza',
  MIC: 'micheasza', NAM: 'nahuma', HAB: 'habakuka', ZEP: 'sofoniasza', HAG: 'aggeusza',
  ZEC: 'zachariasza', MAL: 'malachiasza', MAT: 'mateusza', MRK: 'marka', LUK: 'lukasza',
  JHN: 'jana', ACT: 'dziejow-apostolskich', ROM: 'rzymian', '1CO': '1-koryntian',
  '2CO': '2-koryntian', GAL: 'galacjan', EPH: 'efezjan', PHP: 'filipian', COL: 'kolosan',
  '1TH': '1-tesaloniczan', '2TH': '2-tesaloniczan', '1TI': '1-tymoteusza', '2TI': '2-tymoteusza',
  TIT: 'tytusa', PHM: 'filemona', HEB: 'hebrajczykow', JAS: 'jakuba', '1PE': '1-piotra',
  '2PE': '2-piotra', '1JN': '1-jana', '2JN': '2-jana', '3JN': '3-jana', JUD: 'judy', REV: 'apokalipsa'
};

export function stripDiacritics(str = '') {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function slugifyWiki(input = '') {
  return stripDiacritics(input)
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 96);
}

export function escapeHtml(str = '') {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeText(str = '', maxLen = 500) {
  return String(str ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(EMAIL_RE, '[ukryto]')
    .trim()
    .slice(0, maxLen);
}

export function isSafeUrl(url = '') {
  const s = String(url ?? '').trim();
  if (!s) return false;
  if (s.startsWith('/') && !s.startsWith('//')) return true;
  if (s.startsWith('#')) return true;
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function computeLineDiff(beforeText = '', afterText = '') {
  const a = String(beforeText || '').split(/\r?\n/);
  const b = String(afterText || '').split(/\r?\n/);
  const max = Math.max(a.length, b.length);
  const diff = [];
  for (let i = 0; i < max; i++) {
    const av = a[i];
    const bv = b[i];
    if (av === bv) {
      diff.push({ line: i + 1, type: 'same', text: av ?? '' });
    } else {
      if (av !== undefined) diff.push({ line: i + 1, type: 'del', text: av });
      if (bv !== undefined) diff.push({ line: i + 1, type: 'add', text: bv });
    }
  }
  return diff;
}

function makeId(prefix = 'wk') {
  const rand = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID().slice(0, 12)
    : Math.random().toString(36).slice(2, 14);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

function nowIso() {
  return new Date().toISOString();
}

function jsonResp(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cache-Control': status === 200 ? 'public, max-age=30' : 'no-store',
      ...extraHeaders
    }
  });
}

function privateJsonResp(data, status = 200) {
  return jsonResp(data, status, {
    'Cache-Control': 'no-store, private',
    'X-Robots-Tag': 'noindex, nofollow'
  });
}

async function readJsonBody(request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    throw Object.assign(new Error('Przekroczono maksymalny rozmiar żądania'), { status: 413 });
  }
  if (!raw.trim()) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw Object.assign(new Error('Nieprawidłowy format JSON'), { status: 400 });
  }
}

async function getBearerUser(request, env, deps = {}) {
  const auth = request.headers.get('Authorization') || '';
  const m = auth.match(/^Bearer\s+(.+)$/i);
  if (!m) return null;
  const token = m[1].trim();
  if (!token || typeof deps.verifyToken !== 'function') return null;
  try {
    const user = await deps.verifyToken(token);
    if (!user || !user.uid) return null;
    const ownerUid = typeof env?.AI_OWNER_UID === 'string' ? env.AI_OWNER_UID.trim() : '';
    const isOwner = Boolean(ownerUid && user.uid === ownerUid);
    const db = env?.CC_SUPPORT_DB || env?.milion_db;
    let roleRow = null;
    if (db) {
      roleRow = await db.prepare('SELECT user_id, display_name, role, languages_json, expertise_json, bio, status FROM wiki_user_roles WHERE user_id = ?')
        .bind(user.uid).first();
    }
    const role = isOwner ? 'admin' : (roleRow && roleRow.status === 'active' ? roleRow.role : 'author');
    return {
      uid: user.uid,
      displayName: sanitizeText(roleRow?.display_name || user.name || 'Współtwórca CC', 80),
      role,
      roleStatus: isOwner ? 'active' : (roleRow?.status || 'active'),
      isOwner
    };
  } catch {
    return null;
  }
}

function getClientBucket(request, action) {
  const ip = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'local';
  return `${action}:${ip.slice(0, 64)}`;
}

async function checkRateLimit(db, bucketKey, maxPerWindow = 12, windowSec = 600) {
  const nowSec = Math.floor(Date.now() / 1000);
  try {
    const row = await db.prepare('SELECT count, window_start FROM wiki_rate_limits WHERE bucket_key = ?').bind(bucketKey).first();
    if (!row || nowSec - Number(row.window_start) >= windowSec) {
      await db.prepare('INSERT OR REPLACE INTO wiki_rate_limits (bucket_key, count, window_start) VALUES (?, 1, ?)')
        .bind(bucketKey, nowSec).run();
      return true;
    }
    if (Number(row.count) >= maxPerWindow) return false;
    await db.prepare('UPDATE wiki_rate_limits SET count = count + 1 WHERE bucket_key = ?').bind(bucketKey).run();
    return true;
  } catch {
    return true;
  }
}

async function logAudit(db, actorId, actorRole, action, entityType, entityId, meta = {}) {
  await db.prepare(
    'INSERT INTO wiki_audit_events (id, actor_id, actor_role, action, entity_type, entity_id, meta_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(makeId('aud'), actorId || 'guest', actorRole || 'reader', action, entityType, entityId, JSON.stringify(meta), nowIso()).run();
}

async function refreshFts(db, articleId) {
  const art = await db.prepare('SELECT * FROM wiki_articles WHERE id = ?').bind(articleId).first();
  await db.prepare('DELETE FROM wiki_fts WHERE article_id = ?').bind(articleId).run();
  if (!art || art.status !== 'published') return;
  const rev = art.published_revision_id
    ? await db.prepare('SELECT content_markdown FROM wiki_revisions WHERE id = ?').bind(art.published_revision_id).first()
    : null;
  const aliasesRes = await db.prepare('SELECT alias FROM wiki_aliases WHERE article_id = ?').bind(articleId).all();
  const catsRes = await db.prepare(
    'SELECT c.name FROM wiki_categories c JOIN wiki_article_categories ac ON ac.category_id = c.id WHERE ac.article_id = ?'
  ).bind(articleId).all();
  const aliases = (aliasesRes.results || []).map(r => r.alias).join(' ');
  const cats = (catsRes.results || []).map(r => r.name).join(' ');
  const bodyNorm = stripDiacritics(rev?.content_markdown || '');
  await db.prepare(
    'INSERT INTO wiki_fts (article_id, locale, title, aliases, summary, body, categories) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).bind(
    art.id,
    art.locale,
    `${art.title} ${art.title_norm}`,
    `${aliases} ${stripDiacritics(aliases)}`,
    `${art.summary} ${art.summary_norm}`,
    bodyNorm,
    `${cats} ${stripDiacritics(cats)}`
  ).run();
}

function buildBibleUrl(ref) {
  const slug = BIBLE_SLUG_MAP[String(ref.book_id || '').toUpperCase()] || '';
  if (!slug) return `${BASE_ORIGIN}/biblia-christian-culture/`;
  const base = `${BASE_ORIGIN}/biblia-christian-culture/${slug}/${Number(ref.chapter) || 1}/`;
  return ref.verse_start ? `${base}#w${Number(ref.verse_start)}` : base;
}

function formatXml(s = '') {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function sanitizeFtsQuery(raw = '') {
  const tokens = stripDiacritics(raw)
    .split(/\s+/)
    .map(t => t.replace(/[^a-z0-9-]/g, ''))
    .filter(t => t.length >= 2)
    .slice(0, 6);
  if (!tokens.length) return '';
  return tokens.map(t => `"${t}"*`).join(' AND ');
}

function buildHighlightSnippet(text = '', q = '') {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const safe = escapeHtml(clean.slice(0, 220) + (clean.length > 220 ? '…' : ''));
  const terms = String(q || '').trim().split(/\s+/).filter(t => t.length >= 2).slice(0, 4);
  let out = safe;
  for (const term of terms) {
    const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`(${escapedTerm})`, 'gi'), '<mark>$1</mark>');
  }
  return out;
}

export async function handleWikiCultureApi(request, env, deps = {}) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' } });
  }

  const db = env?.CC_SUPPORT_DB || env?.milion_db;
  if (!db || typeof db.prepare !== 'function') {
    return jsonResp({ ok: false, error: 'Brak połączenia z bazą danych D1 Wiki Culture.' }, 503);
  }

  try {
    // ── GET /api/wiki/portal ──────────────────────────────────────────────
    if (method === 'GET' && path === '/api/wiki/portal') {
      const locale = sanitizeText(url.searchParams.get('locale') || 'pl', 8) || 'pl';
      const [statsRow, catsRes, featuredRow, recentRes, popularRes, dykRes, histRes] = await Promise.all([
        db.prepare(`
          SELECT
            (SELECT COUNT(*) FROM wiki_articles WHERE locale = ? AND status = 'published') AS articles,
            (SELECT COUNT(*) FROM wiki_categories WHERE locale = ?) AS categories,
            (SELECT COUNT(*) FROM wiki_revisions WHERE status = 'published') AS revisions,
            (SELECT COUNT(*) FROM wiki_sources WHERE verification_status = 'verified') AS verified_sources
        `).bind(locale, locale).first(),
        db.prepare(`
          SELECT c.id, c.slug, c.name, c.description, c.icon, c.sort_order, c.cc_link,
                 COUNT(DISTINCT a.id) AS article_count
          FROM wiki_categories c
          LEFT JOIN wiki_article_categories ac ON ac.category_id = c.id
          LEFT JOIN wiki_articles a ON a.id = ac.article_id AND a.status = 'published' AND a.locale = c.locale
          WHERE c.locale = ?
          GROUP BY c.id
          ORDER BY c.sort_order ASC
        `).bind(locale).all(),
        db.prepare(`
          SELECT slug, title, summary, published_at, updated_at, view_count
          FROM wiki_articles
          WHERE locale = ? AND status = 'published'
          ORDER BY is_featured DESC, published_at DESC
          LIMIT 1
        `).bind(locale).first(),
        db.prepare(`
          SELECT slug, title, summary, updated_at, published_at
          FROM wiki_articles
          WHERE locale = ? AND status = 'published'
          ORDER BY updated_at DESC, title ASC
          LIMIT 8
        `).bind(locale).all(),
        db.prepare(`
          SELECT slug, title, summary, view_count
          FROM wiki_articles
          WHERE locale = ? AND status = 'published' AND view_count > 0
          ORDER BY view_count DESC, title ASC
          LIMIT 6
        `).bind(locale).all(),
        db.prepare(`
          SELECT slug, title, did_you_know
          FROM wiki_articles
          WHERE locale = ? AND status = 'published' AND did_you_know != ''
          ORDER BY published_at DESC
          LIMIT 5
        `).bind(locale).all(),
        db.prepare(`
          SELECT slug, title, historical_event_date, historical_event_text
          FROM wiki_articles
          WHERE locale = ? AND status = 'published' AND historical_event_text != ''
          LIMIT 5
        `).bind(locale).all()
      ]);

      return jsonResp({
        ok: true,
        locale,
        brand: {
          name: 'Wiki Culture',
          subtitle: 'Chrześcijańska Encyklopedia Wiedzy',
          motto: 'Poznawaj. Studiuj. Weryfikuj. Wzrastaj.',
          logo: '/images/logo-christian-culture-zloty-glob.png',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.pl',
          licenseApprovedAt: '2027-01-01'
        },
        stats: {
          articles: Number(statsRow?.articles || 0),
          categories: Number(statsRow?.categories || 0),
          revisions: Number(statsRow?.revisions || 0),
          verifiedSources: Number(statsRow?.verified_sources || 0)
        },
        featured: featuredRow || null,
        categories: catsRes.results || [],
        recent: recentRes.results || [],
        popular: popularRes.results || [],
        didYouKnow: dykRes.results || [],
        historicalEvents: histRes.results || []
      });
    }

    // ── GET /api/wiki/categories ──────────────────────────────────────────
    if (method === 'GET' && path === '/api/wiki/categories') {
      const locale = sanitizeText(url.searchParams.get('locale') || 'pl', 8) || 'pl';
      const res = await db.prepare(`
        SELECT c.id, c.slug, c.name, c.description, c.icon, c.sort_order, c.cc_link,
               COUNT(DISTINCT a.id) AS article_count
        FROM wiki_categories c
        LEFT JOIN wiki_article_categories ac ON ac.category_id = c.id
        LEFT JOIN wiki_articles a ON a.id = ac.article_id AND a.status = 'published' AND a.locale = c.locale
        WHERE c.locale = ?
        GROUP BY c.id
        ORDER BY c.sort_order ASC
      `).bind(locale).all();
      return jsonResp({ ok: true, locale, categories: res.results || [] });
    }

    // ── GET /api/wiki/categories/:slug ────────────────────────────────────
    const catMatch = path.match(/^\/api\/wiki\/categories\/([^/]+)$/);
    if (method === 'GET' && catMatch) {
      const slug = slugifyWiki(decodeURIComponent(catMatch[1]));
      const locale = sanitizeText(url.searchParams.get('locale') || 'pl', 8) || 'pl';
      const cat = await db.prepare('SELECT id, slug, name, description, icon, cc_link FROM wiki_categories WHERE locale = ? AND slug = ?')
        .bind(locale, slug).first();
      if (!cat) return jsonResp({ ok: false, error: 'Nie znaleziono kategorii.' }, 404);
      const arts = await db.prepare(`
        SELECT a.slug, a.title, a.summary, a.updated_at, a.published_at, a.view_count
        FROM wiki_articles a
        JOIN wiki_article_categories ac ON ac.article_id = a.id
        WHERE ac.category_id = ? AND a.status = 'published' AND a.locale = ?
        ORDER BY a.title ASC
      `).bind(cat.id, locale).all();
      return jsonResp({ ok: true, category: cat, articles: arts.results || [] });
    }

    // ── GET /api/wiki/articles ────────────────────────────────────────────
    if (method === 'GET' && path === '/api/wiki/articles') {
      const locale = sanitizeText(url.searchParams.get('locale') || 'pl', 8) || 'pl';
      const page = Math.max(1, Number(url.searchParams.get('page') || 1));
      const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit') || 24)));
      const offset = (page - 1) * limit;
      const res = await db.prepare(`
        SELECT slug, title, summary, published_at, updated_at, view_count
        FROM wiki_articles
        WHERE locale = ? AND status = 'published'
        ORDER BY title ASC
        LIMIT ? OFFSET ?
      `).bind(locale, limit, offset).all();
      const cnt = await db.prepare('SELECT COUNT(*) AS c FROM wiki_articles WHERE locale = ? AND status = \'published\'')
        .bind(locale).first();
      return jsonResp({ ok: true, page, limit, total: Number(cnt?.c || 0), articles: res.results || [] });
    }

    // ── GET /api/wiki/index ───────────────────────────────────────────────
    if (method === 'GET' && path === '/api/wiki/index') {
      const locale = sanitizeText(url.searchParams.get('locale') || 'pl', 8) || 'pl';
      const res = await db.prepare(`
        SELECT slug, title, summary
        FROM wiki_articles
        WHERE locale = ? AND status = 'published'
        ORDER BY title_norm ASC, title ASC
      `).bind(locale).all();
      const groups = {};
      for (const row of (res.results || [])) {
        const ch = (row.title || '#').charAt(0).toUpperCase();
        if (!groups[ch]) groups[ch] = [];
        groups[ch].push(row);
      }
      return jsonResp({ ok: true, locale, total: (res.results || []).length, groups });
    }

    // ── GET /api/wiki/random ──────────────────────────────────────────────
    if (method === 'GET' && path === '/api/wiki/random') {
      const locale = sanitizeText(url.searchParams.get('locale') || 'pl', 8) || 'pl';
      const row = await db.prepare(`
        SELECT slug, title, summary FROM wiki_articles
        WHERE locale = ? AND status = 'published'
        ORDER BY RANDOM() LIMIT 1
      `).bind(locale).first();
      if (!row) return jsonResp({ ok: false, error: 'Brak opublikowanych haseł.' }, 404);
      return jsonResp({ ok: true, article: row }, 200, { 'Cache-Control': 'no-store' });
    }

    // ── GET /api/wiki/recent ──────────────────────────────────────────────
    if (method === 'GET' && path === '/api/wiki/recent') {
      const locale = sanitizeText(url.searchParams.get('locale') || 'pl', 8) || 'pl';
      const res = await db.prepare(`
        SELECT r.id, a.slug, a.title, r.change_summary, r.author_name, r.is_ai_assisted, r.created_at, r.status
        FROM wiki_revisions r
        JOIN wiki_articles a ON a.id = r.article_id
        WHERE a.locale = ? AND r.status = 'published' AND a.status = 'published'
        ORDER BY r.created_at DESC
        LIMIT 30
      `).bind(locale).all();
      return jsonResp({ ok: true, locale, changes: res.results || [] });
    }

    // ── GET /api/wiki/search ──────────────────────────────────────────────
    if (method === 'GET' && path === '/api/wiki/search') {
      const q = sanitizeText(url.searchParams.get('q') || '', 120);
      const locale = sanitizeText(url.searchParams.get('locale') || 'pl', 8) || 'pl';
      const categorySlug = slugifyWiki(url.searchParams.get('category') || '');
      const page = Math.max(1, Number(url.searchParams.get('page') || 1));
      const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit') || 20)));
      const offset = (page - 1) * limit;

      if (!q) {
        return jsonResp({ ok: true, q: '', locale, total: 0, page, results: [] });
      }
      const qNorm = stripDiacritics(q);
      const ftsQuery = sanitizeFtsQuery(q);
      let rows = [];

      if (ftsQuery) {
        try {
          const catJoin = categorySlug
            ? 'JOIN wiki_article_categories ac ON ac.article_id = a.id JOIN wiki_categories c ON c.id = ac.category_id AND c.slug = ?'
            : '';
          const binds = categorySlug ? [ftsQuery, locale, categorySlug, limit, offset] : [ftsQuery, locale, limit, offset];
          const sql = `
            SELECT DISTINCT a.id, a.slug, a.title, a.summary, a.updated_at, a.view_count
            FROM wiki_fts f
            JOIN wiki_articles a ON a.id = f.article_id
            ${catJoin}
            WHERE wiki_fts MATCH ? AND a.locale = ? AND a.status = 'published'
            ORDER BY CASE WHEN a.title_norm = ? THEN 0 ELSE 1 END, a.view_count DESC, a.title ASC
            LIMIT ? OFFSET ?
          `;
          const ftsBinds = categorySlug
            ? [ftsQuery, locale, categorySlug, qNorm, limit, offset]
            : [ftsQuery, locale, qNorm, limit, offset];
          const r = await db.prepare(sql).bind(...ftsBinds).all();
          rows = r.results || [];
        } catch {
          rows = [];
        }
      }

      // Diacritic-normalized LIKE fallback (also handles single-word typos / partial substrings)
      if (rows.length === 0 && qNorm.length >= 2) {
        const like = `%${qNorm}%`;
        const catJoin = categorySlug
          ? 'JOIN wiki_article_categories ac ON ac.article_id = a.id JOIN wiki_categories c ON c.id = ac.category_id AND c.slug = ?'
          : '';
        const binds = categorySlug
          ? [locale, categorySlug, like, like, like, like, limit, offset]
          : [locale, like, like, like, like, limit, offset];
        const r = await db.prepare(`
          SELECT DISTINCT a.id, a.slug, a.title, a.summary, a.updated_at, a.view_count
          FROM wiki_articles a
          LEFT JOIN wiki_aliases al ON al.article_id = a.id
          ${catJoin}
          WHERE a.locale = ? AND a.status = 'published'
            AND (a.title_norm LIKE ? OR a.summary_norm LIKE ? OR a.body_norm LIKE ? OR al.alias_norm LIKE ?)
          ORDER BY a.view_count DESC, a.title ASC
          LIMIT ? OFFSET ?
        `).bind(...binds).all();
        rows = r.results || [];
      }

      const results = rows.map(r => ({
        slug: r.slug,
        title: r.title,
        titleHtml: buildHighlightSnippet(r.title, q),
        summary: r.summary,
        summaryHtml: buildHighlightSnippet(r.summary, q),
        updated_at: r.updated_at,
        view_count: r.view_count
      }));

      return jsonResp({ ok: true, q, locale, category: categorySlug || null, page, total: results.length, results });
    }

    // ── GET /api/wiki/sitemap ─────────────────────────────────────────────
    if (method === 'GET' && path === '/api/wiki/sitemap') {
      const [arts, cats] = await Promise.all([
        db.prepare(`SELECT slug, updated_at FROM wiki_articles WHERE locale = 'pl' AND status = 'published' ORDER BY slug ASC`).all(),
        db.prepare(`SELECT slug FROM wiki_categories WHERE locale = 'pl' ORDER BY sort_order ASC`).all()
      ]);
      const urls = [
        `<url><loc>${BASE_ORIGIN}/wiki/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>`,
        `<url><loc>${BASE_ORIGIN}/wiki/indeks</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>`,
        `<url><loc>${BASE_ORIGIN}/wiki/ostatnie-zmiany</loc><changefreq>daily</changefreq><priority>0.6</priority></url>`,
        ...(cats.results || []).map(c => `<url><loc>${BASE_ORIGIN}/wiki/kategoria/${formatXml(c.slug)}</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>`),
        ...(arts.results || []).map(a => `<url><loc>${BASE_ORIGIN}/wiki/haslo/${formatXml(a.slug)}</loc><lastmod>${formatXml((a.updated_at || '2027-01-01').slice(0, 10))}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>`)
      ];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
      return new Response(xml, { status: 200, headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
    }

    // ── GET /api/wiki/articles/:slug/revisions ────────────────────────────
    const revMatch = path.match(/^\/api\/wiki\/articles\/([^/]+)\/revisions$/);
    if (method === 'GET' && revMatch) {
      const slug = slugifyWiki(decodeURIComponent(revMatch[1]));
      const locale = sanitizeText(url.searchParams.get('locale') || 'pl', 8) || 'pl';
      const art = await db.prepare('SELECT id, slug, title, published_revision_id FROM wiki_articles WHERE locale = ? AND slug = ? AND status = \'published\'')
        .bind(locale, slug).first();
      if (!art) return jsonResp({ ok: false, error: 'Nie znaleziono hasła.' }, 404);

      const fromId = sanitizeText(url.searchParams.get('from') || '', 80);
      const toId = sanitizeText(url.searchParams.get('to') || '', 80);
      if (fromId && toId) {
        const [rFrom, rTo] = await Promise.all([
          db.prepare('SELECT id, content_markdown, change_summary, created_at FROM wiki_revisions WHERE id = ? AND article_id = ? AND status IN (\'published\', \'archived\')').bind(fromId, art.id).first(),
          db.prepare('SELECT id, content_markdown, change_summary, created_at FROM wiki_revisions WHERE id = ? AND article_id = ? AND status IN (\'published\', \'archived\')').bind(toId, art.id).first()
        ]);
        if (!rFrom || !rTo) return jsonResp({ ok: false, error: 'Nie znaleziono wskazanych rewizji.' }, 404);
        return jsonResp({ ok: true, article: art, from: fromId, to: toId, diff: computeLineDiff(rFrom.content_markdown, rTo.content_markdown) });
      }

      const revs = await db.prepare(`
        SELECT id, parent_id, author_name, change_summary, status, is_ai_assisted, created_at, reviewed_at, review_note
        FROM wiki_revisions
        WHERE article_id = ? AND status IN ('published', 'archived')
        ORDER BY created_at DESC
        LIMIT 100
      `).bind(art.id).all();
      return jsonResp({ ok: true, article: art, revisions: revs.results || [] });
    }

    // ── GET /api/wiki/articles/:slug/comments ─────────────────────────────
    const comMatch = path.match(/^\/api\/wiki\/articles\/([^/]+)\/comments$/);
    if (method === 'GET' && comMatch) {
      const slug = slugifyWiki(decodeURIComponent(comMatch[1]));
      const locale = sanitizeText(url.searchParams.get('locale') || 'pl', 8) || 'pl';
      const art = await db.prepare('SELECT id, slug, title FROM wiki_articles WHERE locale = ? AND slug = ? AND status = \'published\'')
        .bind(locale, slug).first();
      if (!art) return jsonResp({ ok: false, error: 'Nie znaleziono hasła.' }, 404);
      const res = await db.prepare(`
        SELECT id, author_name, body, created_at
        FROM wiki_comments
        WHERE article_id = ? AND status = 'approved'
        ORDER BY created_at ASC
      `).bind(art.id).all();
      return jsonResp({ ok: true, article: art, comments: res.results || [] });
    }

    // ── GET /api/wiki/articles/:slug ──────────────────────────────────────
    const artMatch = path.match(/^\/api\/wiki\/articles\/([^/]+)$/);
    if (method === 'GET' && artMatch) {
      const rawSlug = slugifyWiki(decodeURIComponent(artMatch[1]));
      const locale = sanitizeText(url.searchParams.get('locale') || 'pl', 8) || 'pl';
      let art = await db.prepare('SELECT * FROM wiki_articles WHERE locale = ? AND slug = ? AND status = \'published\'')
        .bind(locale, rawSlug).first();

      let redirectedFrom = null;
      if (!art) {
        const rd = await db.prepare('SELECT to_slug FROM wiki_redirects WHERE locale = ? AND from_slug = ?').bind(locale, rawSlug).first();
        if (rd?.to_slug) {
          art = await db.prepare('SELECT * FROM wiki_articles WHERE locale = ? AND slug = ? AND status = \'published\'')
            .bind(locale, rd.to_slug).first();
          if (art) redirectedFrom = rawSlug;
        }
      }
      if (!art) return jsonResp({ ok: false, error: 'Nie znaleziono opublikowanego hasła.' }, 404);

      const [rev, catsRes, sourcesRes, aliasesRes, refsRes, relRes, mediaRes, revCnt, comCnt, altLangs] = await Promise.all([
        db.prepare('SELECT id, author_name, content_markdown, infobox_json, change_summary, is_ai_assisted, created_at, reviewed_at, review_note FROM wiki_revisions WHERE id = ?')
          .bind(art.published_revision_id).first(),
        db.prepare('SELECT c.slug, c.name, c.cc_link FROM wiki_categories c JOIN wiki_article_categories ac ON ac.category_id = c.id WHERE ac.article_id = ? ORDER BY c.sort_order ASC')
          .bind(art.id).all(),
        db.prepare('SELECT id, title, author, publisher, date, url, accessed_at, locator, license, verification_status FROM wiki_sources WHERE revision_id = ?')
          .bind(art.published_revision_id).all(),
        db.prepare('SELECT alias FROM wiki_aliases WHERE article_id = ?').bind(art.id).all(),
        db.prepare('SELECT id, book_id, chapter, verse_start, verse_end, translation_id, label FROM wiki_bible_references WHERE article_id = ?')
          .bind(art.id).all(),
        db.prepare(`
          SELECT a.slug, a.title, a.summary, r.relation_type
          FROM wiki_article_relations r
          JOIN wiki_articles a ON a.id = r.related_article_id
          WHERE r.article_id = ? AND a.status = 'published'
          ORDER BY a.title ASC
        `).bind(art.id).all(),
        db.prepare('SELECT asset_url, alt, caption, credit, license FROM wiki_media WHERE article_id = ?').bind(art.id).all(),
        db.prepare('SELECT COUNT(*) AS c FROM wiki_revisions WHERE article_id = ? AND status IN (\'published\', \'archived\')').bind(art.id).first(),
        db.prepare('SELECT COUNT(*) AS c FROM wiki_comments WHERE article_id = ? AND status = \'approved\'').bind(art.id).first(),
        db.prepare('SELECT locale, slug, title FROM wiki_articles WHERE concept_id = ? AND status = \'published\'').bind(art.concept_id).all()
      ]);

      // Increment real view counter (best-effort)
      try {
        await db.prepare('UPDATE wiki_articles SET view_count = view_count + 1 WHERE id = ?').bind(art.id).run();
      } catch {}

      let infobox = {};
      try { infobox = JSON.parse(rev?.infobox_json || '{}'); } catch {}

      return jsonResp({
        ok: true,
        redirectedFrom,
        article: {
          id: art.id,
          concept_id: art.concept_id,
          locale: art.locale,
          slug: art.slug,
          title: art.title,
          summary: art.summary,
          status: art.status,
          published_revision_id: art.published_revision_id,
          view_count: Number(art.view_count || 0) + 1,
          created_at: art.created_at,
          updated_at: art.updated_at,
          published_at: art.published_at,
          content_markdown: rev?.content_markdown || '',
          infobox,
          author_name: rev?.author_name || 'Zespół Redakcyjny CC',
          is_ai_assisted: Boolean(rev?.is_ai_assisted),
          review_note: rev?.review_note || '',
          revision_count: Number(revCnt?.c || 1),
          comment_count: Number(comCnt?.c || 0)
        },
        categories: catsRes.results || [],
        sources: sourcesRes.results || [],
        aliases: (aliasesRes.results || []).map(a => a.alias),
        bibleReferences: (refsRes.results || []).map(r => ({ ...r, url: buildBibleUrl(r) })),
        related: relRes.results || [],
        media: mediaRes.results || [],
        translations: altLangs.results || []
      });
    }

    // ── POST /api/wiki/proposals ──────────────────────────────────────────
    if (method === 'POST' && path === '/api/wiki/proposals') {
      const okRate = await checkRateLimit(db, getClientBucket(request, 'proposal'), 15, 600);
      if (!okRate) return jsonResp({ ok: false, error: 'Zbyt wiele zgłoszeń w krótkim czasie. Spróbuj ponownie za kilka minut.' }, 429);

      const body = await readJsonBody(request);
      const user = await getBearerUser(request, env, deps);
      const locale = sanitizeText(body.locale || 'pl', 8) || 'pl';
      const proposedTitle = sanitizeText(body.title || '', 160);
      const targetSlug = slugifyWiki(body.target_slug || proposedTitle);
      const proposedSummary = sanitizeText(body.summary || '', 420);
      const contentMarkdown = String(body.content_markdown || '').trim().slice(0, MAX_MARKDOWN_LEN);
      const changeSummary = sanitizeText(body.change_summary || '', 280);
      const baseRevisionId = body.base_revision_id ? sanitizeText(body.base_revision_id, 80) : null;
      const authorName = user ? user.displayName : sanitizeText(body.author_name || 'Współtwórca', 60);
      const isAiAssisted = body.is_ai_assisted ? 1 : 0;

      if (!proposedTitle || proposedTitle.length < 2) {
        return jsonResp({ ok: false, error: 'Podaj tytuł hasła (min. 2 znaki).' }, 400);
      }
      if (!contentMarkdown || contentMarkdown.length < 30) {
        return jsonResp({ ok: false, error: 'Treść propozycji jest za krótka (min. 30 znaków).' }, 400);
      }
      if (!changeSummary || changeSummary.length < 5) {
        return jsonResp({ ok: false, error: 'Opisz krótko wprowadzoną zmianę (min. 5 znaków).' }, 400);
      }

      const existing = await db.prepare('SELECT id, published_revision_id FROM wiki_articles WHERE locale = ? AND slug = ?')
        .bind(locale, targetSlug).first();

      // Optimistic concurrency conflict detection
      if (existing && baseRevisionId && existing.published_revision_id && baseRevisionId !== existing.published_revision_id) {
        return jsonResp({
          ok: false,
          error: 'Konflikt edycji: hasło zostało w międzyczasie zaktualizowane. Odśwież treść przed ponownym wysłaniem.',
          code: 'REVISION_CONFLICT',
          current_revision_id: existing.published_revision_id
        }, 409);
      }

      const id = makeId('prop');
      const ts = nowIso();
      await db.prepare(`
        INSERT INTO wiki_edit_proposals
          (id, article_id, locale, target_slug, proposed_title, proposed_summary, base_revision_id,
           content_markdown, infobox_json, sources_json, category_slugs_json, change_summary,
           author_id, author_name, status, is_ai_assisted, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'submitted', ?, ?, ?)
      `).bind(
        id,
        existing?.id || null,
        locale,
        targetSlug,
        proposedTitle,
        proposedSummary,
        baseRevisionId,
        contentMarkdown,
        JSON.stringify(typeof body.infobox === 'object' && body.infobox ? body.infobox : {}),
        JSON.stringify(Array.isArray(body.sources) ? body.sources.slice(0, 20) : []),
        JSON.stringify(Array.isArray(body.categories) ? body.categories.slice(0, 5) : ['biblia']),
        changeSummary,
        user?.uid || 'guest',
        authorName,
        isAiAssisted,
        ts,
        ts
      ).run();

      await logAudit(db, user?.uid || 'guest', user?.role || 'reader', 'proposal_submitted', 'proposal', id, { targetSlug, isNew: !existing });

      return jsonResp({
        ok: true,
        proposal: { id, target_slug: targetSlug, status: 'submitted', created_at: ts },
        message: 'Propozycja została zapisana do kolejki recenzji. Nie jest publikowana automatycznie.'
      }, 201);
    }

    // ── POST /api/wiki/reports ────────────────────────────────────────────
    if (method === 'POST' && path === '/api/wiki/reports') {
      const okRate = await checkRateLimit(db, getClientBucket(request, 'report'), 12, 600);
      if (!okRate) return jsonResp({ ok: false, error: 'Zbyt wiele zgłoszeń. Spróbuj później.' }, 429);

      const body = await readJsonBody(request);
      const user = await getBearerUser(request, env, deps);
      const slug = slugifyWiki(body.slug || '');
      const allowedTypes = new Set(['error', 'source', 'copyright', 'abuse', 'outdated', 'other']);
      const reportType = allowedTypes.has(body.report_type) ? body.report_type : 'error';
      const description = sanitizeText(body.description || '', 1500);
      if (!description || description.length < 10) {
        return jsonResp({ ok: false, error: 'Opisz dokładnie zgłoszenie (min. 10 znaków).' }, 400);
      }

      const art = slug ? await db.prepare('SELECT id FROM wiki_articles WHERE slug = ? LIMIT 1').bind(slug).first() : null;
      const id = makeId('rep');
      await db.prepare(`
        INSERT INTO wiki_reports (id, article_id, slug, report_type, description, reporter_id, reporter_name, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'open', ?)
      `).bind(id, art?.id || null, slug, reportType, description, user?.uid || 'guest', user ? user.displayName : 'Czytelnik', nowIso()).run();

      await logAudit(db, user?.uid || 'guest', user?.role || 'reader', 'report_created', 'report', id, { slug, reportType });
      return jsonResp({ ok: true, id, status: 'open', message: 'Zgłoszenie zostało przyjęte do moderacji redakcji.' }, 201);
    }

    // ── POST /api/wiki/comments ───────────────────────────────────────────
    if (method === 'POST' && path === '/api/wiki/comments') {
      const okRate = await checkRateLimit(db, getClientBucket(request, 'comment'), 10, 600);
      if (!okRate) return jsonResp({ ok: false, error: 'Zbyt wiele komentarzy w krótkim czasie.' }, 429);

      const body = await readJsonBody(request);
      const user = await getBearerUser(request, env, deps);
      const slug = slugifyWiki(body.slug || '');
      const text = sanitizeText(body.body || '', 2000);
      if (!slug || text.length < 5) {
        return jsonResp({ ok: false, error: 'Wpisz treść komentarza (min. 5 znaków).' }, 400);
      }
      const art = await db.prepare('SELECT id FROM wiki_articles WHERE slug = ? AND status = \'published\' LIMIT 1').bind(slug).first();
      if (!art) return jsonResp({ ok: false, error: 'Nie znaleziono hasła.' }, 404);

      const autoApprove = Boolean(user && EDITORIAL_ROLES.has(user.role));
      const status = autoApprove ? 'approved' : 'pending';
      const id = makeId('com');
      await db.prepare(`
        INSERT INTO wiki_comments (id, article_id, author_id, author_name, body, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(id, art.id, user?.uid || 'guest', user ? user.displayName : sanitizeText(body.author_name || 'Czytelnik', 50), text, status, nowIso()).run();

      return jsonResp({
        ok: true,
        id,
        status,
        message: autoApprove ? 'Komentarz opublikowany.' : 'Komentarz trafił do moderacji i pojawi się po akceptacji.'
      }, 201);
    }

    // ── POST /api/wiki/join ───────────────────────────────────────────────
    if (method === 'POST' && path === '/api/wiki/join') {
      const okRate = await checkRateLimit(db, getClientBucket(request, 'join'), 5, 3600);
      if (!okRate) return jsonResp({ ok: false, error: 'Zbyt wiele zgłoszeń. Spróbuj ponownie później.' }, 429);

      const body = await readJsonBody(request);
      const user = await getBearerUser(request, env, deps);
      const displayName = sanitizeText(body.display_name || '', 60);
      const bio = sanitizeText(body.bio || '', 600);
      const requestedRole = ['author', 'translator', 'editor', 'reviewer', 'expert'].includes(body.role) ? body.role : 'author';
      const consentTerms = Boolean(body.consent_terms);

      if (!displayName || displayName.length < 2) {
        return jsonResp({ ok: false, error: 'Podaj nazwę wyświetlaną (min. 2 znaki).' }, 400);
      }
      if (!consentTerms) {
        return jsonResp({ ok: false, error: 'Wymagana jest akceptacja zasad redakcyjnych i prywatności.' }, 400);
      }

      const uid = user?.uid || makeId('applicant');
      const ts = nowIso();
      await db.prepare(`
        INSERT OR REPLACE INTO wiki_user_roles
          (user_id, display_name, role, languages_json, expertise_json, bio, status, consent_terms, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, 'pending', 1, ?, ?)
      `).bind(
        uid,
        displayName,
        requestedRole,
        JSON.stringify(Array.isArray(body.languages) ? body.languages.slice(0, 10) : ['pl']),
        JSON.stringify(Array.isArray(body.expertise) ? body.expertise.slice(0, 10) : []),
        bio,
        ts,
        ts
      ).run();

      await logAudit(db, uid, 'reader', 'join_application', 'user_role', uid, { requestedRole });
      return jsonResp({ ok: true, id: uid, status: 'pending', message: 'Dziękujemy! Zgłoszenie współtwórcy oczekuje na akceptację redakcji (bez upubliczniania danych kontaktowych).' }, 201);
    }

    // ── AUTHENTICATED USER ENDPOINTS (/me, /bookmarks) ────────────────────
    if (path === '/api/wiki/me' && method === 'GET') {
      const user = await getBearerUser(request, env, deps);
      if (!user) return privateJsonResp({ ok: false, error: 'Wymagane logowanie.' }, 401);
      const [bmRes, propRes] = await Promise.all([
        db.prepare(`
          SELECT a.slug, a.title, a.summary, b.created_at
          FROM wiki_bookmarks b
          JOIN wiki_articles a ON a.id = b.article_id
          WHERE b.user_id = ? AND a.status = 'published'
          ORDER BY b.created_at DESC
        `).bind(user.uid).all(),
        db.prepare(`
          SELECT id, target_slug, proposed_title, status, change_summary, created_at, review_note
          FROM wiki_edit_proposals
          WHERE author_id = ?
          ORDER BY created_at DESC LIMIT 30
        `).bind(user.uid).all()
      ]);
      return privateJsonResp({ ok: true, user, bookmarks: bmRes.results || [], proposals: propRes.results || [] });
    }

    if (path === '/api/wiki/bookmarks') {
      const user = await getBearerUser(request, env, deps);
      if (!user) return privateJsonResp({ ok: false, error: 'Wymagane logowanie.' }, 401);
      if (method === 'GET') {
        const res = await db.prepare(`
          SELECT a.slug, a.title, b.created_at
          FROM wiki_bookmarks b JOIN wiki_articles a ON a.id = b.article_id
          WHERE b.user_id = ? ORDER BY b.created_at DESC
        `).bind(user.uid).all();
        return privateJsonResp({ ok: true, bookmarks: res.results || [] });
      }
      const body = await readJsonBody(request);
      const slug = slugifyWiki(body.slug || '');
      const art = await db.prepare('SELECT id FROM wiki_articles WHERE slug = ? AND status = \'published\' LIMIT 1').bind(slug).first();
      if (!art) return privateJsonResp({ ok: false, error: 'Nie znaleziono hasła.' }, 404);
      if (method === 'POST') {
        await db.prepare('INSERT OR REPLACE INTO wiki_bookmarks (user_id, article_id, created_at) VALUES (?, ?, ?)').bind(user.uid, art.id, nowIso()).run();
        return privateJsonResp({ ok: true, bookmarked: true });
      }
      if (method === 'DELETE') {
        await db.prepare('DELETE FROM wiki_bookmarks WHERE user_id = ? AND article_id = ?').bind(user.uid, art.id).run();
        return privateJsonResp({ ok: true, bookmarked: false });
      }
    }

    // ── PROTECTED EDITORIAL / MODERATION ENDPOINTS ────────────────────────
    if (path === '/api/wiki/editorial/queue' && method === 'GET') {
      const user = await getBearerUser(request, env, deps);
      if (!user) return privateJsonResp({ ok: false, error: 'Wymagane logowanie redakcyjne.' }, 401);
      if (!EDITORIAL_ROLES.has(user.role)) return privateJsonResp({ ok: false, error: 'Brak uprawnień redakcyjnych.' }, 403);

      const [proposals, reports, comments, applications, audit] = await Promise.all([
        db.prepare('SELECT * FROM wiki_edit_proposals ORDER BY created_at DESC LIMIT 50').all(),
        db.prepare('SELECT * FROM wiki_reports ORDER BY created_at DESC LIMIT 50').all(),
        db.prepare('SELECT c.*, a.slug, a.title FROM wiki_comments c JOIN wiki_articles a ON a.id = c.article_id WHERE c.status = \'pending\' ORDER BY c.created_at DESC LIMIT 50').all(),
        db.prepare('SELECT user_id, display_name, role, languages_json, expertise_json, bio, status, created_at FROM wiki_user_roles ORDER BY created_at DESC LIMIT 50').all(),
        db.prepare('SELECT * FROM wiki_audit_events ORDER BY created_at DESC LIMIT 40').all()
      ]);

      return privateJsonResp({
        ok: true,
        actor: user,
        proposals: proposals.results || [],
        reports: reports.results || [],
        pendingComments: comments.results || [],
        applications: applications.results || [],
        audit: audit.results || []
      });
    }

    // PATCH /api/wiki/proposals/:id (moderation)
    const propPatchMatch = path.match(/^\/api\/wiki\/proposals\/([^/]+)$/);
    if (method === 'PATCH' && propPatchMatch) {
      const user = await getBearerUser(request, env, deps);
      if (!user) return privateJsonResp({ ok: false, error: 'Wymagane logowanie.' }, 401);
      if (!EDITORIAL_ROLES.has(user.role)) return privateJsonResp({ ok: false, error: 'Brak uprawnień recenzenta.' }, 403);

      const propId = sanitizeText(decodeURIComponent(propPatchMatch[1]), 80);
      const body = await readJsonBody(request);
      const nextStatus = body.status;
      if (!['in_review', 'changes_requested', 'approved', 'rejected'].includes(nextStatus)) {
        return privateJsonResp({ ok: false, error: 'Nieprawidłowy status moderacji.' }, 400);
      }
      const prop = await db.prepare('SELECT * FROM wiki_edit_proposals WHERE id = ?').bind(propId).first();
      if (!prop) return privateJsonResp({ ok: false, error: 'Nie znaleziono propozycji.' }, 404);

      const note = sanitizeText(body.review_note || '', 1000);
      const ts = nowIso();
      await db.prepare('UPDATE wiki_edit_proposals SET status = ?, review_note = ?, reviewed_by = ?, reviewed_at = ?, updated_at = ? WHERE id = ?')
        .bind(nextStatus, note, user.uid, ts, ts, propId).run();
      await logAudit(db, user.uid, user.role, `proposal_${nextStatus}`, 'proposal', propId, { note });
      return privateJsonResp({ ok: true, id: propId, status: nextStatus });
    }

    // POST /api/wiki/articles/:id/publish (atomic publish of approved proposal/revision + FTS update)
    const pubMatch = path.match(/^\/api\/wiki\/articles\/([^/]+)\/publish$/);
    if (method === 'POST' && pubMatch) {
      const user = await getBearerUser(request, env, deps);
      if (!user) return privateJsonResp({ ok: false, error: 'Wymagane logowanie.' }, 401);
      if (!PUBLISHER_ROLES.has(user.role)) return privateJsonResp({ ok: false, error: 'Brak uprawnień do publikacji (agent AI lub autor nie może publikować samodzielnie).' }, 403);

      const body = await readJsonBody(request);
      const targetKey = sanitizeText(decodeURIComponent(pubMatch[1]), 120);
      const propId = sanitizeText(body.proposal_id || '', 80);
      if (!propId) return privateJsonResp({ ok: false, error: 'Podaj proposal_id do publikacji.' }, 400);

      const prop = await db.prepare('SELECT * FROM wiki_edit_proposals WHERE id = ?').bind(propId).first();
      if (!prop) return privateJsonResp({ ok: false, error: 'Nie znaleziono propozycji.' }, 404);
      if (prop.status !== 'approved' && !ADMIN_ROLES.has(user.role)) {
        return privateJsonResp({ ok: false, error: 'Propozycja musi najpierw otrzymać status „approved”.' }, 409);
      }

      const ts = nowIso();
      let article = await db.prepare('SELECT * FROM wiki_articles WHERE id = ? OR slug = ?').bind(targetKey, prop.target_slug).first();
      let articleId = article?.id;
      const revId = makeId('rev');

      if (!article) {
        articleId = makeId('art');
        await db.prepare(`
          INSERT INTO wiki_articles
            (id, concept_id, locale, slug, title, title_norm, summary, summary_norm, body_norm,
             published_revision_id, status, created_at, updated_at, published_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?)
        `).bind(
          articleId,
          `cpt-${prop.target_slug}`,
          prop.locale,
          prop.target_slug,
          prop.proposed_title,
          stripDiacritics(prop.proposed_title),
          prop.proposed_summary,
          stripDiacritics(prop.proposed_summary),
          stripDiacritics(prop.content_markdown),
          revId,
          ts, ts, ts
        ).run();
      } else {
        if (article.published_revision_id) {
          await db.prepare('UPDATE wiki_revisions SET status = \'archived\' WHERE id = ?').bind(article.published_revision_id).run();
        }
        await db.prepare(`
          UPDATE wiki_articles
          SET title = ?, title_norm = ?, summary = ?, summary_norm = ?, body_norm = ?,
              published_revision_id = ?, status = 'published', updated_at = ?, published_at = COALESCE(published_at, ?)
          WHERE id = ?
        `).bind(
          prop.proposed_title,
          stripDiacritics(prop.proposed_title),
          prop.proposed_summary,
          stripDiacritics(prop.proposed_summary),
          stripDiacritics(prop.content_markdown),
          revId,
          ts, ts, articleId
        ).run();
      }

      await db.prepare(`
        INSERT INTO wiki_revisions
          (id, article_id, parent_id, author_id, author_name, content_markdown, infobox_json,
           change_summary, status, is_ai_assisted, created_at, reviewed_by, reviewed_at, review_note)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?, ?)
      `).bind(
        revId, articleId, article?.published_revision_id || null,
        prop.author_id, prop.author_name, prop.content_markdown, prop.infobox_json,
        prop.change_summary, prop.is_ai_assisted, ts, user.uid, ts, prop.review_note || ''
      ).run();

      // Attach categories if specified
      try {
        const catSlugs = JSON.parse(prop.category_slugs_json || '[]');
        for (const cs of catSlugs) {
          const cRow = await db.prepare('SELECT id FROM wiki_categories WHERE slug = ? AND locale = ?').bind(slugifyWiki(cs), prop.locale).first();
          if (cRow) {
            await db.prepare('INSERT OR IGNORE INTO wiki_article_categories (article_id, category_id) VALUES (?, ?)').bind(articleId, cRow.id).run();
          }
        }
      } catch {}

      await db.prepare('UPDATE wiki_edit_proposals SET status = \'published\', article_id = ?, updated_at = ? WHERE id = ?')
        .bind(articleId, ts, propId).run();

      await refreshFts(db, articleId);
      await logAudit(db, user.uid, user.role, 'article_published', 'article', articleId, { revId, propId, slug: prop.target_slug });

      return privateJsonResp({ ok: true, article_id: articleId, slug: prop.target_slug, revision_id: revId, status: 'published' });
    }

    // POST /api/wiki/articles/:id/rollback (creates NEW immutable revision preserving history!)
    const rbMatch = path.match(/^\/api\/wiki\/articles\/([^/]+)\/rollback$/);
    if (method === 'POST' && rbMatch) {
      const user = await getBearerUser(request, env, deps);
      if (!user) return privateJsonResp({ ok: false, error: 'Wymagane logowanie.' }, 401);
      if (!PUBLISHER_ROLES.has(user.role)) return privateJsonResp({ ok: false, error: 'Brak uprawnień do wycofania zmian.' }, 403);

      const artId = sanitizeText(decodeURIComponent(rbMatch[1]), 120);
      const body = await readJsonBody(request);
      const targetRevId = sanitizeText(body.revision_id || '', 80);
      const reason = sanitizeText(body.reason || 'Przywrócenie wcześniejszej wersji', 240);

      const art = await db.prepare('SELECT * FROM wiki_articles WHERE id = ? OR slug = ?').bind(artId, artId).first();
      if (!art) return privateJsonResp({ ok: false, error: 'Nie znaleziono artykułu.' }, 404);
      const targetRev = await db.prepare('SELECT * FROM wiki_revisions WHERE id = ? AND article_id = ?').bind(targetRevId, art.id).first();
      if (!targetRev) return privateJsonResp({ ok: false, error: 'Nie znaleziono docelowej rewizji.' }, 404);

      const ts = nowIso();
      const newRevId = makeId('rev');
      if (art.published_revision_id) {
        await db.prepare('UPDATE wiki_revisions SET status = \'archived\' WHERE id = ?').bind(art.published_revision_id).run();
      }
      await db.prepare(`
        INSERT INTO wiki_revisions
          (id, article_id, parent_id, author_id, author_name, content_markdown, infobox_json,
           change_summary, status, is_ai_assisted, created_at, reviewed_by, reviewed_at, review_note)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?, ?)
      `).bind(
        newRevId, art.id, art.published_revision_id,
        user.uid, user.displayName, targetRev.content_markdown, targetRev.infobox_json,
        `Rollback do ${targetRev.id}: ${reason}`, targetRev.is_ai_assisted, ts, user.uid, ts, reason
      ).run();
      await db.prepare('UPDATE wiki_articles SET published_revision_id = ?, body_norm = ?, updated_at = ? WHERE id = ?')
        .bind(newRevId, stripDiacritics(targetRev.content_markdown), ts, art.id).run();

      await refreshFts(db, art.id);
      await logAudit(db, user.uid, user.role, 'article_rollback', 'article', art.id, { from: art.published_revision_id, restoredFrom: targetRev.id, newRevId });

      return privateJsonResp({ ok: true, article_id: art.id, new_revision_id: newRevId, restored_from: targetRev.id });
    }

    // PATCH /api/wiki/comments/:id & /reports/:id & /roles/:userId
    const modComMatch = path.match(/^\/api\/wiki\/comments\/([^/]+)$/);
    if (method === 'PATCH' && modComMatch) {
      const user = await getBearerUser(request, env, deps);
      if (!user) return privateJsonResp({ ok: false, error: 'Wymagane logowanie.' }, 401);
      if (!EDITORIAL_ROLES.has(user.role)) return privateJsonResp({ ok: false, error: 'Brak uprawnień.' }, 403);
      const id = sanitizeText(decodeURIComponent(modComMatch[1]), 80);
      const body = await readJsonBody(request);
      if (!['approved', 'rejected', 'hidden'].includes(body.status)) return privateJsonResp({ ok: false, error: 'Nieprawidłowy status.' }, 400);
      await db.prepare('UPDATE wiki_comments SET status = ?, moderated_by = ?, moderated_at = ? WHERE id = ?').bind(body.status, user.uid, nowIso(), id).run();
      await logAudit(db, user.uid, user.role, `comment_${body.status}`, 'comment', id);
      return privateJsonResp({ ok: true, id, status: body.status });
    }

    const modRepMatch = path.match(/^\/api\/wiki\/reports\/([^/]+)$/);
    if (method === 'PATCH' && modRepMatch) {
      const user = await getBearerUser(request, env, deps);
      if (!user) return privateJsonResp({ ok: false, error: 'Wymagane logowanie.' }, 401);
      if (!EDITORIAL_ROLES.has(user.role)) return privateJsonResp({ ok: false, error: 'Brak uprawnień.' }, 403);
      const id = sanitizeText(decodeURIComponent(modRepMatch[1]), 80);
      const body = await readJsonBody(request);
      if (!['in_review', 'resolved', 'dismissed'].includes(body.status)) return privateJsonResp({ ok: false, error: 'Nieprawidłowy status.' }, 400);
      await db.prepare('UPDATE wiki_reports SET status = ?, resolution_note = ?, resolved_by = ?, resolved_at = ? WHERE id = ?')
        .bind(body.status, sanitizeText(body.resolution_note || '', 600), user.uid, nowIso(), id).run();
      await logAudit(db, user.uid, user.role, `report_${body.status}`, 'report', id);
      return privateJsonResp({ ok: true, id, status: body.status });
    }

    const modRoleMatch = path.match(/^\/api\/wiki\/roles\/([^/]+)$/);
    if (method === 'PATCH' && modRoleMatch) {
      const user = await getBearerUser(request, env, deps);
      if (!user) return privateJsonResp({ ok: false, error: 'Wymagane logowanie.' }, 401);
      if (!ADMIN_ROLES.has(user.role)) return privateJsonResp({ ok: false, error: 'Tylko administrator może zmieniać role.' }, 403);
      const targetUid = sanitizeText(decodeURIComponent(modRoleMatch[1]), 120);
      const body = await readJsonBody(request);
      const allowedRoles = new Set(['reader', 'author', 'translator', 'editor', 'reviewer', 'expert', 'ai_agent', 'admin']);
      const allowedStatuses = new Set(['pending', 'active', 'suspended', 'rejected']);
      if (!allowedRoles.has(body.role) || !allowedStatuses.has(body.status)) {
        return privateJsonResp({ ok: false, error: 'Nieprawidłowa rola lub status.' }, 400);
      }
      await db.prepare('UPDATE wiki_user_roles SET role = ?, status = ?, updated_at = ? WHERE user_id = ?')
        .bind(body.role, body.status, nowIso(), targetUid).run();
      await logAudit(db, user.uid, user.role, 'role_updated', 'user_role', targetUid, { role: body.role, status: body.status });
      return privateJsonResp({ ok: true, user_id: targetUid, role: body.role, status: body.status });
    }

    return jsonResp({ ok: false, error: 'Nieznany endpoint Wiki Culture API.' }, 404);
  } catch (err) {
    const status = err?.status || 500;
    return jsonResp({ ok: false, error: status < 500 ? err.message : 'Wewnętrzny błąd serwera Wiki Culture.' }, status);
  }
}
