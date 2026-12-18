/**
 * Lightweight Edge Endpoint `/api/dzj/today` (Christian Culture Performance First — Wave 1).
 * Serves ONLY today's reflection (~2–4 KB) instead of downloading the entire 1.39 MB
 * `/rozwazania_baza.json` on every page load.
 * Pure Web/ES module APIs only (Cloudflare Workers + Node.js compatible, ZERO COST).
 */

export const DZJ_TODAY_API_PATH = '/api/dzj/today';
const SOURCE_JSON_PATH = '/rozwazania_baza.json';
const CACHE_TTL_MS = 30 * 60 * 1000;

let cachedList = null;
let cachedAt = 0;

export function resetDzjTodayCacheForTests() {
  cachedList = null;
  cachedAt = 0;
}

export function getWarsawDateString(now = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Warsaw',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(now);
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

export function pickTodayReflectionFromList(list, dateStr) {
  if (!Array.isArray(list) || list.length === 0) return null;
  const target = /^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''))
    ? String(dateStr)
    : getWarsawDateString();

  const exact = list.find((item) => item && item.date === target);
  if (exact) return exact;

  const eligible = list
    .filter((item) => item && typeof item.date === 'string' && item.date <= target)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (eligible.length > 0) return eligible[0];

  return list[list.length - 1] || null;
}

async function loadReflectionsList(requestUrl, env) {
  const now = Date.now();
  if (cachedList && (now - cachedAt) < CACHE_TTL_MS) {
    return cachedList;
  }
  const sourceUrl = new URL(SOURCE_JSON_PATH, requestUrl).toString();
  const resp = await env.ASSETS.fetch(new Request(sourceUrl, { method: 'GET' }));
  if (!resp.ok) {
    throw new Error(`rozwazania_baza unavailable (${resp.status})`);
  }
  const data = await resp.json();
  const list = Array.isArray(data)
    ? data
    : (data && Array.isArray(data.items) ? data.items : []);
  if (list.length > 0) {
    cachedList = list;
    cachedAt = now;
  }
  return list;
}

export async function handleDzjTodayRequest(request, env, ctx) {
  const corsHeaders = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'X-Content-Type-Options': 'nosniff',
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(JSON.stringify({ ok: false, error: 'method_not_allowed' }), {
      status: 405,
      headers: { ...corsHeaders, Allow: 'GET, HEAD, OPTIONS' },
    });
  }

  const url = new URL(request.url);
  const rawDate = (url.searchParams.get('date') || '').trim();
  const includeFull = url.searchParams.get('full') === '1';
  const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : getWarsawDateString();

  try {
    const list = await loadReflectionsList(request.url, env);
    const fullReflection = pickTodayReflectionFromList(list, dateStr);
    if (!fullReflection) {
      return new Response(JSON.stringify({ ok: false, error: 'not_found', date: dateStr }), {
        status: 404,
        headers: { ...corsHeaders, 'Cache-Control': 'no-store' },
      });
    }
    let reflection = fullReflection;
    if (!includeFull) {
      const { contentApp, tvScript, ccnArticle, contentSms, ...slim } = fullReflection;
      reflection = slim;
    }
    const payload = JSON.stringify({
      ok: true,
      date: dateStr,
      reflection,
      source: 'rozwazania_baza',
    });
    return new Response(request.method === 'HEAD' ? null : payload, {
      status: 200,
      headers: {
        ...corsHeaders,
        'Cache-Control': 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600',
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: 'unavailable', date: dateStr }), {
      status: 503,
      headers: { ...corsHeaders, 'Cache-Control': 'no-store' },
    });
  }
}
