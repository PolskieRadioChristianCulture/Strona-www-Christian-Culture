/**
 * CC ONE — ETAP 07: CC KNOWLEDGE GRAPH (WSPÓLNA SIEĆ TREŚCI DLA SEARCH I AI)
 *
 * - Zbudowany w trybie ZERO COST na bazie istniejącego Content Registry i indeksów.
 * - Kanoniczny rekord: id, canonicalUrl, type, title, language, topics, bibleRefs,
 *   relatedIds, relations (explains, quotes, relatedTo, audioOf, partOf, nextInSeries),
 *   visibility, updatedAt, source, schemaVersion.
 * - Twarda bramka prywatności: zasoby niepubliczne, intencje modlitewne (aiAllowed: false),
 *   usunięte lub wewnętrzne Mission Control NIGDY nie trafiają do publicznego grafu.
 * - Idempotentne aktualizacje przy publikacji, zmianie URL i usunięciu.
 */

export const KNOWLEDGE_GRAPH_SCHEMA_VERSION = '1.0.0';
export const VALID_RELATION_TYPES = Object.freeze([
  'explains',
  'quotes',
  'relatedTo',
  'audioOf',
  'partOf',
  'nextInSeries'
]);

const BIBLE_REF_REGEX = /\b(?:[1-3]\s*)?(?:Rdz|Wj|Kpł|Lb|Pwt|Joz|Sdz|Rt|Sm|Krl|Krn|Ezd|Ne|Est|Hi|Ps|Prz|Koh|Pnp|Iz|Jr|Lm|Ez|Dn|Oz|Jl|Am|Ab|Jon|Mi|Na|Ha|So|Ag|Za|Ml|Mt|Mk|Łk|J|Dz|Rz|Rzm|Kor|Ga|Ef|Flp|Kol|Tes|Tm|Tt|Flm|Hbr|Jk|P|Jud|Ap)\s+\d+(?::\d+(?:-\d+)?)?/gi;

export function isRecordPubliclyIndexable(record) {
  if (!record || typeof record !== 'object') return false;
  if (record.deleted === true || record.withdrawn === true) return false;
  if (record.aiAllowed === false) return false;
  const vis = String(record.visibility || 'public').toLowerCase();
  if (vis !== 'public') return false;
  const srcType = String(record.type || record.sourceType || '').toLowerCase();
  if (srcType === 'prayer_intention' || srcType === 'private_dm' || srcType === 'kids_family') return false;
  const url = String(record.canonicalUrl || record.url || '');
  const title = String(record.title || '');
  if (/mission\s*control/i.test(title) || url.includes('/ccMC')) return false;
  return Boolean(record.id && title && url);
}

export function normalizeGraphRecord(raw) {
  if (!isRecordPubliclyIndexable(raw)) return null;
  const title = String(raw.title).trim().slice(0, 220);
  const canonicalUrl = String(raw.canonicalUrl || raw.url).trim();
  const topics = Array.isArray(raw.topics)
    ? raw.topics.map(t => String(t).trim().toLowerCase()).filter(Boolean)
    : Array.isArray(raw.tags)
      ? raw.tags.map(t => String(t).trim().toLowerCase()).filter(Boolean)
      : [];

  let bibleRefs = Array.isArray(raw.bibleRefs) ? raw.bibleRefs.map(v => String(v).trim()).filter(Boolean) : [];
  if (bibleRefs.length === 0) {
    const matches = title.match(BIBLE_REF_REGEX) || [];
    bibleRefs = Array.from(new Set(matches.map(m => m.trim())));
  }

  const relations = Array.isArray(raw.relations)
    ? raw.relations
        .filter(r => r && VALID_RELATION_TYPES.includes(r.type) && r.targetId)
        .map(r => ({ type: r.type, targetId: String(r.targetId) }))
    : [];

  const relatedIds = Array.from(new Set([
    ...(Array.isArray(raw.relatedIds) ? raw.relatedIds.map(String) : []),
    ...relations.map(r => r.targetId)
  ]));

  return {
    id: String(raw.id).trim(),
    canonicalUrl,
    type: String(raw.type || raw.category || 'article').toLowerCase(),
    title,
    language: String(raw.language || 'pl').toLowerCase(),
    topics,
    bibleRefs,
    relatedIds,
    relations,
    visibility: 'public',
    updatedAt: raw.updatedAt || new Date().toISOString(),
    source: String(raw.source || 'cc_content'),
    schemaVersion: KNOWLEDGE_GRAPH_SCHEMA_VERSION
  };
}

/**
 * In-memory / edge Knowledge Graph store with idempotent upsert, URL redirect tracking,
 * removal, and cross-topic relation traversal.
 */
export function createKnowledgeGraph(initialRecords = []) {
  const nodes = new Map();
  const urlToId = new Map();

  function removeRecord(id) {
    const cleanId = String(id || '').trim();
    const existing = nodes.get(cleanId);
    if (!existing) return false;
    urlToId.delete(existing.canonicalUrl.toLowerCase());
    nodes.delete(cleanId);
    return true;
  }

  function upsertRecord(raw) {
    if (!raw || !raw.id) return { ok: false, reason: 'missing_id' };
    // Jeśli rekord stał się prywatny lub usunięty, usuwamy go z publicznego grafu!
    if (!isRecordPubliclyIndexable(raw)) {
      const removed = removeRecord(raw.id);
      return { ok: true, action: removed ? 'removed_non_public' : 'skipped_non_public', id: String(raw.id) };
    }
    const prev = nodes.get(String(raw.id));
    if (prev && prev.canonicalUrl) {
      urlToId.delete(prev.canonicalUrl.toLowerCase());
    }
    const node = normalizeGraphRecord(raw);
    nodes.set(node.id, node);
    urlToId.set(node.canonicalUrl.toLowerCase(), node.id);
    return { ok: true, action: prev ? 'updated' : 'inserted', node };
  }

  function query({ topic = '', q = '', type = '', limit = 25 } = {}) {
    const normTopic = String(topic || '').trim().toLowerCase();
    const normQ = String(q || '').trim().toLowerCase();
    const normType = String(type || '').trim().toLowerCase();
    const out = [];

    for (const node of nodes.values()) {
      if (normType && node.type !== normType) continue;
      if (normTopic && !node.topics.includes(normTopic) && !node.title.toLowerCase().includes(normTopic)) continue;
      if (normQ) {
        const hay = [node.title, ...node.topics, ...node.bibleRefs, node.type].join(' ').toLowerCase();
        if (!hay.includes(normQ)) continue;
      }
      out.push(node);
    }

    // Automatyczne powiązania między typami zasobów dzielącymi wspólny temat lub werset
    const max = Math.max(1, Math.min(100, Number(limit) || 25));
    const sliced = out.slice(0, max);
    return sliced.map(node => {
      const explicitTargets = node.relatedIds
        .map(rid => nodes.get(rid))
        .filter(Boolean)
        .map(n => ({ id: n.id, type: n.type, title: n.title, canonicalUrl: n.canonicalUrl }));

      const inferredTargets = out
        .filter(other => other.id !== node.id && other.type !== node.type)
        .slice(0, 4)
        .map(n => ({ id: n.id, type: n.type, title: n.title, canonicalUrl: n.canonicalUrl, relation: 'relatedTo' }));

      return {
        ...node,
        linkedNodes: explicitTargets.length > 0 ? explicitTargets : inferredTargets
      };
    });
  }

  for (const r of initialRecords) {
    upsertRecord(r);
  }

  return {
    upsertRecord,
    removeRecord,
    getById: (id) => nodes.get(String(id)) || null,
    getByUrl: (url) => {
      const id = urlToId.get(String(url || '').toLowerCase());
      return id ? nodes.get(id) : null;
    },
    size: () => nodes.size,
    query
  };
}

// Wbudowany minimalny graf demonstracyjny / bazowy dla tematów CC (np. „nadzieja”)
export const BASE_KNOWLEDGE_RECORDS = [
  {
    id: 'verse:rzm-15-13',
    canonicalUrl: '/mojabiblia?ref=Rz+15:13',
    type: 'verse',
    title: 'Rz 15:13 — Bóg nadziei niech was napełni wszelką radością i pokojem',
    language: 'pl',
    topics: ['nadzieja', 'pokoj', 'radosc'],
    bibleRefs: ['Rz 15:13'],
    relations: [{ type: 'quotes', targetId: 'sermon:nadzieja-w-chrystusie' }],
    visibility: 'public',
    source: 'ubg-2025'
  },
  {
    id: 'sermon:nadzieja-w-chrystusie',
    canonicalUrl: '/kazania',
    type: 'sermon',
    title: 'Nadzieja w Chrystusie pośród burzy',
    language: 'pl',
    topics: ['nadzieja', 'wiara'],
    bibleRefs: ['Rz 15:13', 'Hbr 6:19'],
    relations: [
      { type: 'explains', targetId: 'verse:rzm-15-13' },
      { type: 'audioOf', targetId: 'audio:biblia-rzm-15' }
    ],
    visibility: 'public',
    source: 'cc_content'
  },
  {
    id: 'audio:biblia-rzm-15',
    canonicalUrl: '/biblia-audio',
    type: 'audio',
    title: 'Biblia Audio — Słowo o żywej nadziei',
    language: 'pl',
    topics: ['nadzieja', 'biblia-audio'],
    bibleRefs: ['Rz 15:13'],
    relations: [{ type: 'partOf', targetId: 'course:kurs-codzienny' }],
    visibility: 'public',
    source: 'biblia-audio'
  },
  {
    id: 'course:kurs-codzienny',
    canonicalUrl: '/akademia/kurscodzienny',
    type: 'course',
    title: 'Kurs Codzienny: Z Biblią za Pan Brat — Nadzieja na dziś',
    language: 'pl',
    topics: ['nadzieja', 'akademia'],
    bibleRefs: ['Ps 23:1'],
    visibility: 'public',
    source: 'akademia'
  },
  {
    id: 'radio:christian-culture-24-7',
    canonicalUrl: '/player',
    type: 'radio',
    title: 'Radio Christian Culture 24/7 — Muzyka i Słowo Nadziei',
    language: 'pl',
    topics: ['nadzieja', 'radio', 'muzyka'],
    visibility: 'public',
    source: 'cc-radio'
  },
  {
    id: 'support:wspieramto',
    canonicalUrl: '/wspieramto',
    type: 'support',
    title: 'WspieramTO — Mecenat misji niosącej nadzieję',
    language: 'pl',
    topics: ['nadzieja', 'wspieramto'],
    visibility: 'public',
    source: 'wspieramto'
  },
  {
    id: 'organizer:blizej-boga-2027',
    canonicalUrl: '/organizer',
    type: 'tool',
    title: 'Bliżej Boga 2027 — Biblijny Organizer (66 ksiąg, edycja kobieca i męska)',
    language: 'pl',
    topics: ['organizer', 'biblia', 'plan-czytania', 'modlitwa', 'szabat'],
    bibleRefs: ['Ps 119:105', 'Joz 1:8'],
    relations: [
      { type: 'relatedTo', targetId: 'course:kurs-codzienny' },
      { type: 'relatedTo', targetId: 'support:wspieramto' }
    ],
    visibility: 'public',
    source: 'organizer'
  }
];

export function handleKnowledgeGraphApi(request, extraRecords = []) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }
  const url = new URL(request.url);
  const topic = url.searchParams.get('topic') || '';
  const q = url.searchParams.get('q') || '';
  const type = url.searchParams.get('type') || '';
  const limit = parseInt(url.searchParams.get('limit') || '25', 10) || 25;

  const graph = createKnowledgeGraph([...BASE_KNOWLEDGE_RECORDS, ...extraRecords]);
  const items = graph.query({ topic, q, type, limit });

  return new Response(JSON.stringify({
    ok: true,
    schemaVersion: KNOWLEDGE_GRAPH_SCHEMA_VERSION,
    total: items.length,
    items
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=120',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}
