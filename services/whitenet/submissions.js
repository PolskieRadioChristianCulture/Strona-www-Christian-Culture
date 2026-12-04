const MAX_BYTES = 8192;
const DAY_MS = 86400000;

function reply(status, code) {
  return Response.json({ code }, { status, headers: { 'Cache-Control':'no-store' } });
}

async function parseBody(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error('Empty request');
  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw new Error('Body too large');
    }
    chunks.push(value);
  }
  return JSON.parse(await new Blob(chunks).text());
}

function validate(body) {
  if (!body || body.agreement !== true || body.website !== ''
      || !['suggestion', 'report'].includes(body.kind)
      || !['pl', 'en', 'other'].includes(body.language)) return null;
  const { kind, language } = body;
  const clean = key => typeof body[key] === 'string' ? body[key].trim() : '';
  const suggestion = kind === 'suggestion';
  const name = suggestion ? clean('name') : '';
  const category = suggestion ? clean('category') : '';
  const reason = clean('reason');
  const email = clean('email');
  const rawUrl = clean('url');
  if (suggestion && (!name || name.length > 120 || !['bible','education','tools','other'].includes(category))) return null;
  if (reason.length < 12 || reason.length > 1400 || rawUrl.length > 500 || email.length > 160) return null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  let url;
  try { url = new URL(rawUrl); } catch { return null; }
  // Submitted URLs are stored as text. The application never fetches them.
  if (url.protocol !== 'https:' || url.username || url.password || url.port
      || !/\.[a-z]{2,}$/i.test(url.hostname)
      || /\.(localhost|local|internal|onion|test|invalid|example)$/i.test(url.hostname)) return null;
  return { kind, name, category, language, reason, email, url:url.href };
}

export async function handleWhiteNetSubmission(request, env) {
  if (request.method !== 'POST') return reply(405, 'method');
  if (request.headers.get('Origin') !== new URL(request.url).origin
      || request.headers.get('Sec-Fetch-Site') === 'cross-site') return reply(403, 'origin');
  if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') return reply(415, 'content_type');
  const ip = request.headers.get('CF-Connecting-IP');
  if (!env.CC_SUPPORT_DB || !env.WHITENET_RATE_SECRET || !ip) return reply(503, 'unavailable');
  let submission;
  try { submission = validate(await parseBody(request)); } catch { return reply(400, 'invalid'); }
  if (!submission) return reply(400, 'invalid');

  const now = Date.now();
  const day = Math.floor(now / DAY_MS);
  const encoder = new TextEncoder();
  try {
    const key = await crypto.subtle.importKey('raw', encoder.encode(env.WHITENET_RATE_SECRET), { name:'HMAC', hash:'SHA-256' }, false, ['sign']);
    const bytes = await crypto.subtle.sign('HMAC', key, encoder.encode(`${day}:${ip}`));
    const rateKey = Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
    const { kind, name, url, category, language, reason, email } = submission;
    const db = env.CC_SUPPORT_DB;
    const [result] = await db.batch([
      db.prepare(`INSERT INTO whitenet_submissions
        (id, created_at, rate_day, rate_key, kind, name, url, category, language, reason, email)
        SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
        WHERE (SELECT COUNT(*) FROM whitenet_submissions WHERE rate_day = ?) < 100
          AND (SELECT COUNT(*) FROM whitenet_submissions WHERE rate_day = ? AND rate_key = ?) < 4`)
        .bind(crypto.randomUUID(), now, day, rateKey, kind, name, url, category, language, reason, email, day, day, rateKey),
      db.prepare('UPDATE whitenet_submissions SET rate_key = NULL WHERE rate_day < ? AND rate_key IS NOT NULL').bind(day),
      db.prepare('DELETE FROM whitenet_submissions WHERE created_at < ?').bind(now - 90 * DAY_MS)
    ]);
    return result.meta.changes === 1 ? reply(202, 'received') : reply(429, 'rate_limit');
  } catch {
    return reply(503, 'unavailable');
  }
}
