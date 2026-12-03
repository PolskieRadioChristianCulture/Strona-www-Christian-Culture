const PATRONITE_URL = 'https://patronite.pl/z/fundacja-christian-culture';

function parsePlnInteger(raw) {
  if (!raw) return null;
  const digits = String(raw).replace(/[\s\u00a0\u202f]+/g, '').replace(/[^\d]/g, '');
  if (!digits) return null;
  const num = Number.parseInt(digits, 10);
  return Number.isFinite(num) ? num : null;
}

function stripTags(raw) {
  return String(raw || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Parses public fundraiser progress metrics from Patronite fundraise HTML.
 * Returns null if required fields (raisedPln, goalPln) cannot be verified.
 */
export function parsePatroniteFundraiseHtml(html) {
  if (typeof html !== 'string' || !html) return null;

  const raisedMatch = html.match(/class=["'][^"']*fundraise__goal--remaining[^"']*["'][^>]*>([\d\s\u00a0\u202f]+)\s*z[łl]/i);
  const goalMatch = html.match(/class=["'][^"']*fundraise__goal--total[^"']*["'][^>]*>[^0-9<]*([\d\s\u00a0\u202f]+)\s*z[łl]/i);
  if (!raisedMatch || !goalMatch) return null;

  const raisedPln = parsePlnInteger(raisedMatch[1]);
  const goalPln = parsePlnInteger(goalMatch[1]);
  if (raisedPln === null || goalPln === null || raisedPln < 0 || goalPln <= 0) {
    return null;
  }

  const pctMatch = html.match(/class=["'][^"']*progress__bar__info[^"']*["'][^>]*>\s*(\d{1,3})\s*%/i);
  const percent = Math.min(100, Math.round((raisedPln / goalPln) * 1000) / 10);
  const percentDisplay = pctMatch
    ? Math.min(100, Number.parseInt(pctMatch[1], 10))
    : Math.min(100, Math.floor((raisedPln / goalPln) * 100));

  let donationsCount = null;
  let daysLeftText = null;
  const colRegex = /class=["'][^"']*fundraise__info--column[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi;
  let colMatch;
  while ((colMatch = colRegex.exec(html)) !== null) {
    const block = colMatch[1];
    const valMatch = block.match(/class=["'][^"']*fundraise__info--value[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
    const lblMatch = block.match(/class=["'][^"']*fundraise__info--label[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
    const val = stripTags(valMatch?.[1]);
    const lbl = stripTags(lblMatch?.[1]);
    if (!val || !lbl) continue;
    if (/wp[łl]at/i.test(lbl)) {
      const n = parsePlnInteger(val);
      if (n !== null) donationsCount = n;
    } else if (/do ko[ńn]ca/i.test(lbl)) {
      daysLeftText = val;
    }
  }

  return {
    source: 'patronite.pl/z/fundacja-christian-culture',
    raisedPln,
    goalPln,
    remainingPln: Math.max(0, goalPln - raisedPln),
    percent,
    percentDisplay,
    donationsCount,
    daysLeftText
  };
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
      ...extraHeaders
    }
  });
}

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    if (request.method !== 'GET') {
      return jsonResponse({ ok: false, error: 'METHOD_NOT_ALLOWED' }, 405);
    }

    const url = new URL(request.url);
    if (url.pathname !== '/' && url.pathname !== '/api/zbiorka') {
      return jsonResponse({ ok: false, error: 'NOT_FOUND' }, 404);
    }

    const isFresh = url.searchParams.get('fresh') === '1';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const upstream = await fetch(PATRONITE_URL, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          'Accept-Language': 'pl-PL,pl;q=0.9'
        },
        cf: isFresh ? { cacheTtl: 0 } : { cacheTtl: 15, cacheEverything: true },
        signal: controller.signal
      });
      if (!upstream.ok) {
        return jsonResponse({ ok: false, error: 'UPSTREAM_ERROR', status: upstream.status }, 502);
      }
      const html = await upstream.text();
      const parsed = parsePatroniteFundraiseHtml(html);
      if (!parsed) {
        return jsonResponse({ ok: false, error: 'PARSE_FAILED' }, 502);
      }
      return jsonResponse(
        {
          ok: true,
          ...parsed,
          fetchedAt: new Date().toISOString()
        },
        200,
        {
          'Cache-Control': isFresh ? 'no-store' : 'public, max-age=15, s-maxage=15, stale-while-revalidate=30'
        }
      );
    } catch (err) {
      return jsonResponse({ ok: false, error: 'FETCH_FAILED', detail: err?.message || 'unknown' }, 502);
    } finally {
      clearTimeout(timer);
    }
  }
};
