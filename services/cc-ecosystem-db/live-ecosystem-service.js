// =========================================================================
// CHRISTIAN CULTURE — LIVE PUBLIC ECOSYSTEM DATABASE SERVICE
// Łączy publiczne tabele Cloudflare D1 (Tablica LUMINA, Kazania, topTEN)
// oraz bieżące zasoby Edge JSON (Mapa Ekosystemu, CCN News, Biblia Audio
// PL/EN, Kazania z Pasją, Dobrze że jesteś, Sklep CC) w jeden bezpieczny,
// filtrowany kanał danych na żywo dla Wyszukiwarki CC (@w) oraz AI dla Jezusa.
// ZERO COST • Bez poufnych baz (bez Mission Control / Rodziny / AI_COST_DB).
// =========================================================================

const CACHE_TTL_MS = 60_000;
const BASE_ORIGIN = 'https://polskieradio.cc';

let memoryCache = {
  expiresAt: 0,
  snapshot: null
};

export function resetLiveEcosystemCache() {
  memoryCache = { expiresAt: 0, snapshot: null };
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept'
};

const FORBIDDEN_CONFIDENTIAL_RE =
  /(mission[\s_-]?control|\/ccmc\b|\/joma\b|\/admin\b|\/private\b|\/test\/|lumina_family_rooms|serviceaccount|authorization:\s*bearer|sk-[a-z0-9]{16,})/i;
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

const PL_BOOK_NAMES = {
  genesis: 'Księga Rodzaju',
  exodus: 'Księga Wyjścia',
  leviticus: 'Księga Kapłańska',
  numbers: 'Księga Liczb',
  deuteronomy: 'Księga Powtórzonego Prawa',
  psalms: 'Księga Psalmów',
  isaiah: 'Księga Izajasza',
  matthew: 'Ewangelia Mateusza',
  mark: 'Ewangelia Marka',
  luke: 'Ewangelia Łukasza',
  john: 'Ewangelia Jana',
  revelation: 'Apokalipsa'
};

function stripDiacritics(str = '') {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .trim();
}

function tokenize(text = '') {
  return stripDiacritics(text)
    .replace(/[^\p{L}\p{N}\s:.-]/gu, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);
}

export function getWarsawDateStr(now = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Warsaw',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(now);
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

function toAbsUrl(rawUrl = '/', fallback = '/') {
  const clean = String(rawUrl || fallback).trim() || fallback;
  if (/^https?:\/\//i.test(clean)) return clean;
  return `${BASE_ORIGIN}${clean.startsWith('/') ? '' : '/'}${clean}`;
}

export function isPublicEcosystemSafe(record) {
  if (!record || typeof record !== 'object') return false;
  if (record.status !== undefined && String(record.status).toLowerCase() !== 'published') {
    return false;
  }
  const title = String(record.title || '').trim();
  const url = String(record.url || '').trim();
  if (!title || !url) return false;
  const serialized = [
    title,
    url,
    record.description || '',
    record.category || '',
    record.source || '',
    Array.isArray(record.tags) ? record.tags.join(' ') : ''
  ].join(' ');
  if (FORBIDDEN_CONFIDENTIAL_RE.test(serialized)) return false;
  if (EMAIL_RE.test(serialized)) return false;
  return true;
}

async function readJsonAsset(assetPath, env = {}, deps = {}) {
  const cleanRel = String(assetPath || '').replace(/^\/+/, '');
  try {
    if (typeof deps.fetchAsset === 'function') {
      const data = await deps.fetchAsset(cleanRel);
      if (data) return data;
    }
  } catch (_) {}

  try {
    if (env?.ASSETS && typeof env.ASSETS.fetch === 'function') {
      const res = await env.ASSETS.fetch(new Request(`${BASE_ORIGIN}/${cleanRel}`, { method: 'GET' }));
      if (res && res.ok) {
        return await res.json();
      }
    }
  } catch (_) {}

  if (typeof process !== 'undefined' && process?.versions?.node) {
    try {
      const fs = await import('node:fs');
      const path = await import('node:path');
      const rootDir = deps.rootDir || process.cwd();
      const fullPath = path.resolve(rootDir, cleanRel);
      if (fs.existsSync(fullPath)) {
        return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      }
    } catch (_) {}
  }

  return null;
}

async function collectD1LuminaPosts(env) {
  const db = env?.CC_SUPPORT_DB || env?.milion_db || null;
  if (!db || typeof db.prepare !== 'function') {
    return { status: 'no_binding', items: [] };
  }
  try {
    const res = await db
      .prepare('SELECT payload_json, created_at_ms FROM lumina_posts_mirror ORDER BY created_at_ms DESC LIMIT 20')
      .all();
    const rows = Array.isArray(res?.results) ? res.results : [];
    const items = [];
    for (const row of rows) {
      let post = null;
      try {
        post = typeof row.payload_json === 'string' ? JSON.parse(row.payload_json) : row.payload_json;
      } catch (_) {}
      if (!post || typeof post !== 'object') continue;
      if (post.visibility && String(post.visibility).toLowerCase() !== 'public') continue;
      const author = String(post.authorName || post.authorSlug || 'Społeczność LUMINA').trim();
      const rawText = String(post.content || post.text || post.title || '').replace(/\s+/g, ' ').trim();
      const title = post.title
        ? String(post.title).trim().slice(0, 110)
        : `${author}: ${rawText.slice(0, 82) || 'Wpis na Tablicy LUMINA'}`;
      const ts = Number(row.created_at_ms || post.createdAtTimestamp || 0);
      const iso = ts > 0 ? new Date(ts).toISOString() : (post.createdAtDateStr || null);
      const id = String(post.id || '').trim();
      const candidate = {
        id: `live:lumina:${id || items.length}`,
        title,
        category: 'Profile & Społeczność',
        type: 'post',
        source: 'd1_lumina_feed',
        url: id ? `${BASE_ORIGIN}/tablica?post=${encodeURIComponent(id)}` : `${BASE_ORIGIN}/tablica`,
        description: rawText.slice(0, 220) || `Aktualny wpis społeczności LUMINA (${author}).`,
        tags: ['lumina', 'tablica', 'społeczność', 'na żywo', author].filter(Boolean),
        publishedAt: iso,
        ts: ts || (iso ? Date.parse(iso) || 0 : 0)
      };
      if (isPublicEcosystemSafe(candidate)) items.push(candidate);
    }
    return { status: 'ok', count: items.length, items };
  } catch (err) {
    return { status: 'unavailable', reason: String(err?.message || 'query_error').slice(0, 80), items: [] };
  }
}

async function collectD1Kazania(env) {
  const db = env?.milion_db || null;
  if (!db || typeof db.prepare !== 'function') {
    return { status: 'no_binding', items: [] };
  }
  try {
    const res = await db
      .prepare(
        "SELECT id, title, description, category, scripture_ref, author_name, created_at FROM cc_kazania_submissions WHERE status = 'published' ORDER BY created_at DESC LIMIT 15"
      )
      .all();
    const rows = Array.isArray(res?.results) ? res.results : [];
    const items = [];
    for (const r of rows) {
      const id = String(r.id || '').trim();
      const title = String(r.title || '').trim();
      const desc = String(r.description || '').replace(/\s+/g, ' ').trim();
      const ref = String(r.scripture_ref || '').trim();
      const author = String(r.author_name || '').trim();
      const iso = r.created_at || null;
      const candidate = {
        id: `live:d1-kazanie:${id || items.length}`,
        title: ref ? `${title} (${ref})` : title,
        category: 'Słowo Boże & Rozważania',
        type: 'sermon',
        source: 'd1_kazania',
        url: id ? `${BASE_ORIGIN}/kazania/#kazanie-${encodeURIComponent(id)}` : `${BASE_ORIGIN}/kazania/`,
        description: [desc.slice(0, 180), r.category, author ? `Autor: ${author}` : ''].filter(Boolean).join(' · '),
        tags: ['kazania', 'kazania z pasją', r.category, ref, author].filter(Boolean),
        publishedAt: iso,
        ts: iso ? Date.parse(iso) || 0 : 0
      };
      if (isPublicEcosystemSafe(candidate)) items.push(candidate);
    }
    return { status: 'ok', count: items.length, items };
  } catch (err) {
    return { status: 'unavailable', reason: String(err?.message || 'query_error').slice(0, 80), items: [] };
  }
}

async function collectD1TopTen(env) {
  const db = env?.topten_db || null;
  if (!db || typeof db.prepare !== 'function') {
    return { status: 'no_binding', items: [] };
  }
  try {
    const res = await db
      .prepare(
        "SELECT id, title, artist, genre, bible_ref, updated_at FROM topten_tracks WHERE status = 'published' ORDER BY updated_at DESC LIMIT 15"
      )
      .all();
    const rows = Array.isArray(res?.results) ? res.results : [];
    const items = [];
    for (const r of rows) {
      const id = String(r.id || '').trim();
      const title = String(r.title || '').trim();
      const artist = String(r.artist || '').trim();
      const genre = String(r.genre || '').trim();
      const ref = String(r.bible_ref || '').trim();
      const iso = r.updated_at || null;
      const candidate = {
        id: `live:topten:${id || items.length}`,
        title: artist ? `${title} — ${artist} (topTEN CC)` : `${title} (topTEN CC)`,
        category: 'Audycje & Muzyka',
        type: 'music',
        source: 'd1_topten',
        url: `${BASE_ORIGIN}/topTEN/`,
        description: [genre, ref ? `Inspiracja: ${ref}` : '', 'Lista przebojów topTEN Christian Culture'].filter(Boolean).join(' · '),
        tags: ['topten', 'muzyka chrześcijańska', artist, genre, ref].filter(Boolean),
        publishedAt: iso,
        ts: iso ? Date.parse(iso) || 0 : 0
      };
      if (isPublicEcosystemSafe(candidate)) items.push(candidate);
    }
    return { status: 'ok', count: items.length, items };
  } catch (err) {
    return { status: 'unavailable', reason: String(err?.message || 'query_error').slice(0, 80), items: [] };
  }
}

async function collectEdgeAssets(env, deps) {
  const [
    mapData,
    tickerData,
    newsFeedData,
    baPlData,
    baEnData,
    kazaniaData,
    rozwazaniaData,
    sklepData
  ] = await Promise.all([
    readJsonAsset('data/ecosystem-map.json', env, deps),
    readJsonAsset('data/ccn-news-ticker.json', env, deps),
    readJsonAsset('news.json', env, deps),
    readJsonAsset('biblia-audio/data/catalog.json', env, deps),
    readJsonAsset('biblia-audio/data/catalog-en.json', env, deps),
    readJsonAsset('kazania/data/kazania.json', env, deps),
    readJsonAsset('rozwazania_baza.json', env, deps),
    readJsonAsset('sklep/catalog.json', env, deps)
  ]);

  const items = [];
  const recentUpdates = [];
  let todayReflection = null;
  const stats = {
    bibliaAudioPlPublished: 0,
    bibliaAudioEnPublished: 0,
    editorialSermonsCount: 0,
    reflectionsCount: 0,
    shopCollectionsCount: 0,
    shopProductsCount: 0,
    updatesLogged: 0
  };

  // 1. Mapa Ekosystemu (najnowsze wdrożenia i kamienie milowe)
  if (Array.isArray(mapData?.updatesLog)) {
    stats.updatesLogged = mapData.updatesLog.length;
    for (const u of mapData.updatesLog.slice(0, 25)) {
      if (!u || !u.topic) continue;
      const date = String(u.date || '').trim();
      const topic = String(u.topic).trim();
      const ts = date ? Date.parse(`${date}T12:00:00Z`) || 0 : 0;
      const candidate = {
        id: `live:map:${date}:${topic.slice(0, 24)}`,
        title: date ? `${topic} (${date})` : topic,
        category: 'Aktualności Ekosystemu',
        type: 'update',
        source: 'ecosystem_map',
        url: `${BASE_ORIGIN}/mapa`,
        description: `Aktualizacja na Żywej Mapie Ekosystemu Christian Culture${date ? ` z dnia ${date}` : ''}.`,
        tags: ['aktualności', 'nowości', 'mapa ekosystemu', date].filter(Boolean),
        publishedAt: date || null,
        ts
      };
      if (isPublicEcosystemSafe(candidate)) {
        items.push(candidate);
        recentUpdates.push({ date, topic });
      }
    }
  }

  // 2. CCN News Ticker / news.json
  const newsArr = [
    ...(Array.isArray(tickerData?.items) ? tickerData.items : (Array.isArray(tickerData) ? tickerData : [])),
    ...(Array.isArray(newsFeedData?.articles) ? newsFeedData.articles : (Array.isArray(newsFeedData) ? newsFeedData : []))
  ];
  for (const n of newsArr.slice(0, 20)) {
    if (!n) continue;
    const rawTitle = String(n.title || n.topic || '').trim();
    if (!rawTitle) continue;
    const rawText = String(n.summary || n.description || n.excerpt || n.text || '').trim();
    const url = toAbsUrl(n.url || n.href || '/news');
    const date = n.date || n.publishedAt || n.published_at || tickerData?.updatedAt || null;
    const candidate = {
      id: `live:news:${url}:${rawTitle.slice(0, 24)}`,
      title: rawText && n.topic && !n.title ? `${rawTitle}: ${rawText.slice(0, 72)}` : rawTitle,
      category: 'Wiedza & Publicystyka',
      type: 'article',
      source: 'ccn_news_live',
      url,
      description: (rawText || n.category || 'Aktualność portalu CCN News.').slice(0, 220),
      tags: ['ccn news', 'artykuł', n.category, n.topic].filter(Boolean),
      publishedAt: date,
      ts: date ? Date.parse(date) || 0 : 0
    };
    if (isPublicEcosystemSafe(candidate)) items.push(candidate);
  }

  // 3. Biblia Audio PL & EN (opublikowane rozdziały)
  if (Array.isArray(baPlData)) {
    const publishedPl = baPlData.filter((x) => x && x.status === 'published' && x.audioUrl);
    stats.bibliaAudioPlPublished = publishedPl.length;
    for (const ch of publishedPl.slice(-15).reverse()) {
      const bookPl = PL_BOOK_NAMES[ch.book] || ch.book || 'Biblia';
      const candidate = {
        id: `live:ba-pl:${ch.id}`,
        title: `Biblia Audio: ${bookPl} ${ch.chapter} — ${ch.description || 'Słuchowisko UBG'}`,
        category: 'Audycje & Muzyka',
        type: 'audio',
        source: 'biblia_audio_pl',
        url: `${BASE_ORIGIN}/biblia-audio`,
        description: `Opublikowany rozdział Biblii Audio CC (${bookPl} ${ch.chapter}): ${ch.description || 'słuchowisko UBG-2025'}.`,
        tags: ['biblia audio', bookPl, `${bookPl} ${ch.chapter}`, ch.id].filter(Boolean),
        publishedAt: null,
        ts: 0
      };
      if (isPublicEcosystemSafe(candidate)) items.push(candidate);
    }
  }
  if (Array.isArray(baEnData)) {
    const publishedEn = baEnData.filter((x) => x && x.status === 'published' && x.audioUrl);
    stats.bibliaAudioEnPublished = publishedEn.length;
    for (const ch of publishedEn.slice(-10).reverse()) {
      const candidate = {
        id: `live:ba-en:${ch.id}`,
        title: `Audio Bible EN: ${ch.book} ${ch.chapter} — ${ch.description || 'KJV Drama'}`,
        category: 'Audycje & Muzyka',
        type: 'audio',
        source: 'biblia_audio_en',
        url: `${BASE_ORIGIN}/audiobible`,
        description: `Published English Audio Bible chapter (${ch.book} ${ch.chapter}): ${ch.description || 'Dramatic Audio Bible KJV'}.`,
        tags: ['audio bible', 'english', String(ch.book || ''), `${ch.book} ${ch.chapter}`].filter(Boolean),
        publishedAt: null,
        ts: 0
      };
      if (isPublicEcosystemSafe(candidate)) items.push(candidate);
    }
  }

  // 4. Kazania z Pasją (statyczny katalog redakcyjny)
  if (Array.isArray(kazaniaData?.sermons)) {
    stats.editorialSermonsCount = kazaniaData.sermons.length;
    for (const s of kazaniaData.sermons.slice(0, 15)) {
      if (!s || !s.title) continue;
      const slug = s.planSlug || s.id;
      const candidate = {
        id: `live:kazanie:${s.id || slug}`,
        title: `Kazanie: ${s.title}${s.ref ? ` (${s.ref})` : ''}`,
        category: 'Słowo Boże & Rozważania',
        type: 'sermon',
        source: 'kazania_catalog',
        url: `${BASE_ORIGIN}/kazania/`,
        description: String(s.desc || s.series || 'Konspekt kazania biblijnego UBG-2025.').slice(0, 220),
        tags: ['kazania', 'kazania z pasją', s.cat, s.series, s.ref].filter(Boolean),
        publishedAt: s.date || kazaniaData.updatedAt || null,
        ts: s.date ? Date.parse(s.date) || 0 : 0
      };
      if (isPublicEcosystemSafe(candidate)) items.push(candidate);
    }
  }

  // 5. Dobrze, że jesteś — rozważanie na dziś i najnowsze rozważania
  if (Array.isArray(rozwazaniaData) && rozwazaniaData.length) {
    stats.reflectionsCount = rozwazaniaData.length;
    const today = getWarsawDateStr();
    const sorted = [...rozwazaniaData]
      .filter((r) => r && r.title)
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    todayReflection = sorted.find((r) => r.date === today) || sorted[0] || null;

    const picked = todayReflection
      ? [todayReflection, ...sorted.filter((r) => r !== todayReflection)].slice(0, 8)
      : sorted.slice(0, 8);
    for (const r of picked) {
      const cleanTitle = String(r.title).replace(/^☀️\s*/, '').trim();
      const candidate = {
        id: `live:dzj:${r.date || cleanTitle.slice(0, 24)}`,
        title: `Rozważanie (${r.date || 'DZJ'}): ${cleanTitle}`,
        category: 'Słowo Boże & Rozważania',
        type: 'reflection',
        source: 'rozwazania_baza',
        url: `${BASE_ORIGIN}/dzj`,
        description: String(r.teaser || r.memoryVerse || r.reading || 'Codzienne rozważanie Dobrze, że jesteś.').slice(0, 220),
        tags: ['rozważanie', 'dobrze że jesteś', 'dzj', r.date, r.reading].filter(Boolean),
        publishedAt: r.date || null,
        ts: r.date ? Date.parse(`${r.date}T06:00:00Z`) || 0 : 0
      };
      if (isPublicEcosystemSafe(candidate)) items.push(candidate);
    }
  }

  // 6. Sklep Christian Culture (/sklep)
  if (sklepData && typeof sklepData === 'object') {
    const colls = Array.isArray(sklepData.collections) ? sklepData.collections : [];
    stats.shopCollectionsCount = Number(sklepData.catalogStats?.collectionsCount || colls.length || 0);
    stats.shopProductsCount = Number(sklepData.catalogStats?.productsCount || 0);
    if (sklepData.activeCampaign?.titlePl) {
      const camp = {
        id: `live:sklep:campaign:${sklepData.activeCampaign.id || 'active'}`,
        title: `Sklep CC: ${sklepData.activeCampaign.titlePl}`,
        category: 'Moduły & Platformy',
        type: 'shop',
        source: 'sklep_catalog',
        url: `${BASE_ORIGIN}/sklep`,
        description: `Oficjalny Sklep Christian Culture (${stats.shopProductsCount || ''} produktów w ${stats.shopCollectionsCount || ''} kolekcjach) oraz strefa bezpłatnych pobrań.`,
        tags: ['sklep', 'sklep cc', 'prezenty z misją', 'merch', 'bezpłatne e-booki'].filter(Boolean),
        publishedAt: sklepData.updatedAt || null,
        ts: sklepData.updatedAt ? Date.parse(sklepData.updatedAt) || 0 : 0
      };
      if (isPublicEcosystemSafe(camp)) items.push(camp);
    }
    for (const c of colls.slice(0, 10)) {
      if (!c || !c.name) continue;
      const candidate = {
        id: `live:sklep:coll:${c.id || c.name}`,
        title: `Kolekcja Sklepu CC: ${c.name}`,
        category: 'Moduły & Platformy',
        type: 'shop',
        source: 'sklep_catalog',
        url: `${BASE_ORIGIN}/sklep`,
        description: `Kolekcja w Sklepie Christian Culture (${(c.categories || []).join(', ') || 'produkty z przesłaniem'}).`,
        tags: ['sklep', 'kolekcja', c.name, ...(Array.isArray(c.categories) ? c.categories : [])].filter(Boolean),
        publishedAt: sklepData.updatedAt || null,
        ts: sklepData.updatedAt ? Date.parse(sklepData.updatedAt) || 0 : 0
      };
      if (isPublicEcosystemSafe(candidate)) items.push(candidate);
    }
  }

  return {
    items,
    recentUpdates: recentUpdates.slice(0, 10),
    todayReflection,
    stats,
    sourcesStatus: {
      ecosystemMap: mapData ? 'ok' : 'unavailable',
      newsTicker: newsArr.length ? 'ok' : 'unavailable',
      bibliaAudioPl: baPlData ? 'ok' : 'unavailable',
      bibliaAudioEn: baEnData ? 'ok' : 'unavailable',
      kazania: kazaniaData ? 'ok' : 'unavailable',
      rozwazania: rozwazaniaData ? 'ok' : 'unavailable',
      sklep: sklepData ? 'ok' : 'unavailable'
    }
  };
}

export async function getLiveEcosystemSnapshot(env = {}, options = {}) {
  const now = Date.now();
  const forceFresh = options.fresh === true;
  if (!forceFresh && !options.deps && memoryCache.snapshot && memoryCache.expiresAt > now) {
    return memoryCache.snapshot;
  }

  const deps = options.deps || {};
  const [luminaRes, kazaniaD1Res, toptenRes, edgeRes] = await Promise.all([
    collectD1LuminaPosts(env),
    collectD1Kazania(env),
    collectD1TopTen(env),
    collectEdgeAssets(env, deps)
  ]);

  const rawAll = [
    ...luminaRes.items,
    ...kazaniaD1Res.items,
    ...toptenRes.items,
    ...edgeRes.items
  ];

  const seen = new Set();
  const liveItems = [];
  for (const item of rawAll) {
    if (!isPublicEcosystemSafe(item)) continue;
    const key = `${item.url}|${stripDiacritics(item.title)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    liveItems.push(item);
  }

  const snapshot = {
    ok: true,
    generatedAt: new Date(now).toISOString(),
    warsawDate: getWarsawDateStr(new Date(now)),
    sourcesStatus: {
      d1LuminaFeed: luminaRes.status,
      d1Kazania: kazaniaD1Res.status,
      d1TopTen: toptenRes.status,
      ...edgeRes.sourcesStatus
    },
    stats: {
      ...edgeRes.stats,
      d1LuminaPosts: luminaRes.items.length,
      d1KazaniaPublished: kazaniaD1Res.items.length,
      d1TopTenPublished: toptenRes.items.length,
      totalLiveItems: liveItems.length
    },
    todayReflection: edgeRes.todayReflection
      ? {
          date: edgeRes.todayReflection.date || null,
          title: String(edgeRes.todayReflection.title || '').replace(/^☀️\s*/, '').trim(),
          reading: edgeRes.todayReflection.reading || null,
          memoryVerse: edgeRes.todayReflection.memoryVerse || edgeRes.todayReflection.teaser || null,
          url: `${BASE_ORIGIN}/dzj`
        }
      : null,
    recentUpdates: edgeRes.recentUpdates,
    liveItems
  };

  if (!options.deps) {
    memoryCache = {
      expiresAt: now + CACHE_TTL_MS,
      snapshot
    };
  }
  return snapshot;
}

export async function searchLiveEcosystem(query = '', env = {}, options = {}) {
  const snapshot = await getLiveEcosystemSnapshot(env, options);
  const limit = Math.min(30, Math.max(1, parseInt(options.limit, 10) || 8));
  const qNorm = stripDiacritics(query);
  const tokens = tokenize(query);

  if (!qNorm || tokens.length === 0) {
    const topRecent = [...snapshot.liveItems]
      .sort((a, b) => (b.ts || 0) - (a.ts || 0))
      .slice(0, limit);
    return {
      query: '',
      total: snapshot.liveItems.length,
      results: topRecent,
      generatedAt: snapshot.generatedAt,
      sourcesStatus: snapshot.sourcesStatus
    };
  }

  const wantsFreshNews = /\b(now|najnow|dzis|dzisiaj|ostatni|aktualn|co nowego|wydarz|dodan|zmian)\w*/i.test(qNorm);
  const scored = [];
  for (const item of snapshot.liveItems) {
    const titleN = stripDiacritics(item.title);
    const descN = stripDiacritics(item.description);
    const catN = stripDiacritics(item.category);
    const tagsN = (item.tags || []).map((t) => stripDiacritics(t)).join(' ');
    let score = 0;
    if (titleN.includes(qNorm)) score += 30;
    else if (descN.includes(qNorm) || tagsN.includes(qNorm)) score += 14;

    let hits = 0;
    for (const tok of tokens) {
      const pref = tok.length >= 4 ? tok.slice(0, 4) : tok;
      if (titleN.includes(tok)) {
        score += 12;
        hits++;
      } else if (tagsN.includes(tok) || catN.includes(tok)) {
        score += 8;
        hits++;
      } else if (descN.includes(tok)) {
        score += 5;
        hits++;
      } else if (pref.length >= 4 && (titleN.includes(pref) || descN.includes(pref) || tagsN.includes(pref))) {
        score += 3;
        hits++;
      }
    }

    if (wantsFreshNews && (item.ts || 0) > 0) {
      score += 4;
    }
    if (hits > 0 || score >= 10) {
      scored.push({ ...item, score });
    }
  }

  scored.sort((a, b) => (b.score - a.score) || ((b.ts || 0) - (a.ts || 0)));
  return {
    query: String(query || '').trim(),
    total: scored.length,
    results: scored.slice(0, limit),
    generatedAt: snapshot.generatedAt,
    sourcesStatus: snapshot.sourcesStatus
  };
}

export async function buildAiEcosystemLiveBrief(query = '', env = {}, options = {}) {
  const snapshot = await getLiveEcosystemSnapshot(env, options);
  const searchRes = await searchLiveEcosystem(query, env, { ...options, limit: 6 });

  const lines = [
    `Aktualny stan publicznej bazy Christian Culture (data: ${snapshot.warsawDate}, aktualizacja: ${snapshot.generatedAt}):`,
    `- Zbiory aktywne: Biblia Audio PL (${snapshot.stats.bibliaAudioPlPublished} rozdz.), Audio Bible EN (${snapshot.stats.bibliaAudioEnPublished} rozdz.), Kazania (${snapshot.stats.editorialSermonsCount} konspektów + ${snapshot.stats.d1KazaniaPublished} zgłoszeń społeczności), Sklep CC (${snapshot.stats.shopProductsCount} produktów / ${snapshot.stats.shopCollectionsCount} kolekcji), Tablica LUMINA na żywo (${snapshot.stats.d1LuminaPosts} ostatnich wpisów).`
  ];

  if (snapshot.todayReflection?.title) {
    lines.push(
      `- Dzisiejsze rozważanie („Dobrze, że jesteś”, ${snapshot.todayReflection.date || snapshot.warsawDate}): „${snapshot.todayReflection.title}” — ${String(snapshot.todayReflection.memoryVerse || '').slice(0, 160)} [${snapshot.todayReflection.url}]`
    );
  }

  if (snapshot.recentUpdates.length) {
    lines.push(
      '- Najnowsze zmiany i nowości w ekosystemie (/mapa):\n' +
      snapshot.recentUpdates.slice(0, 5).map((u) => `  • [${u.date}] ${u.topic}`).join('\n')
    );
  }

  if (searchRes.results.length) {
    lines.push(
      '- Dopasowane rekordy na żywo do zapytania użytkownika:\n' +
      searchRes.results.slice(0, 6).map((r) => `  • ${r.title} (${r.category}) — ${r.description.slice(0, 130)} [${r.url}]`).join('\n')
    );
  }

  return {
    snapshot,
    matches: searchRes.results,
    promptBlock: lines.join('\n').slice(0, 2200)
  };
}

export async function handleEcosystemLiveApi(request, env = {}, deps = {}) {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  if (!['GET', 'HEAD'].includes(request.method)) {
    return Response.json(
      { ok: false, error: 'method_not_allowed' },
      { status: 405, headers: { ...CORS_HEADERS, Allow: 'GET, HEAD, OPTIONS' } }
    );
  }

  const url = new URL(request.url);
  const fresh = url.searchParams.get('fresh') === '1';

  if (url.pathname === '/api/cc-ecosystem/search') {
    const q = (url.searchParams.get('q') || url.searchParams.get('query') || '').slice(0, 256);
    const limit = url.searchParams.get('limit') || '12';
    const data = await searchLiveEcosystem(q, env, { limit, fresh, deps });
    return new Response(request.method === 'HEAD' ? null : JSON.stringify(data), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': fresh ? 'no-store' : 'public, max-age=30, s-maxage=60',
        'X-Content-Type-Options': 'nosniff',
        ...CORS_HEADERS
      }
    });
  }

  const snapshot = await getLiveEcosystemSnapshot(env, { fresh, deps });
  return new Response(request.method === 'HEAD' ? null : JSON.stringify(snapshot), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': fresh ? 'no-store' : 'public, max-age=45, s-maxage=60',
      'X-Content-Type-Options': 'nosniff',
      ...CORS_HEADERS
    }
  });
}
