/**
 * Live Community Counter Open Graph PNG Service (`Issue #37`).
 * Pure standard Web/ES APIs (Cloudflare Workers + Node.js compatible, ZERO COST).
 */

export const MILION_OG_IMAGE_PATH = '/og/milion-counter.png';
export const MILION_OG_CANONICAL_URL = 'https://polskieradio.cc/og/milion-counter.png';
export const MILION_OG_TEMPLATE_PATH = '/assets/og/milion-og-template.bin';
export const VERIFIED_BASELINE_COUNT = 543;
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
export const TILE_XS = [308, 408, 488, 568, 668, 748, 828];

const TEMPLATE_MAGIC = 'CCOG0001';
const LAST_GOOD_CACHE_URL = 'https://polskieradio.cc/__internal/milion-og-last-good-v1';
const PNG_SIGNATURE = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
const ZLIB_HEADER = new Uint8Array([0x78, 0x01]);
const MOD_ADLER = 65521;

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

let cachedTemplatePromise = null;
let cachedTemplateSourceKey = null;
let isolateCountCache = { count: 0, fetchedAt: 0 };
let lastKnownGoodCount = 0;

export function resetMilionOgCacheForTests() {
  cachedTemplatePromise = null;
  cachedTemplateSourceKey = null;
  isolateCountCache = { count: 0, fetchedAt: 0 };
  lastKnownGoodCount = 0;
}

function adler32(bytes) {
  let a = 1;
  let b = 0;
  for (let i = 0; i < bytes.length; i += 1) {
    a = (a + bytes[i]) % MOD_ADLER;
    b = (b + a) % MOD_ADLER;
  }
  return ((b << 16) | a) >>> 0;
}

function adlerCombine(adler1, adler2, len2) {
  const rem = len2 % MOD_ADLER;
  let sum1 = adler1 & 0xffff;
  let sum2 = (rem * sum1) % MOD_ADLER;
  sum1 += (adler2 & 0xffff) + MOD_ADLER - 1;
  sum2 += ((adler1 >>> 16) & 0xffff) + ((adler2 >>> 16) & 0xffff) + MOD_ADLER - rem;
  if (sum1 >= MOD_ADLER) sum1 -= MOD_ADLER;
  if (sum1 >= MOD_ADLER) sum1 -= MOD_ADLER;
  if (sum2 >= (MOD_ADLER << 1)) sum2 -= (MOD_ADLER << 1);
  if (sum2 >= MOD_ADLER) sum2 -= MOD_ADLER;
  return ((sum2 << 16) | sum1) >>> 0;
}

function crc32(parts) {
  let c = 0xffffffff;
  for (let p = 0; p < parts.length; p += 1) {
    const buf = parts[p];
    for (let i = 0; i < buf.length; i += 1) {
      c = CRC_TABLE[(c ^ buf[i]) & 255] ^ (c >>> 8);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function asciiBytes(str) {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i += 1) {
    out[i] = str.charCodeAt(i) & 0x7f;
  }
  return out;
}

function makePngChunk(typeStr, data) {
  const typeBytes = asciiBytes(typeStr);
  const chunk = new Uint8Array(12 + data.length);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, data.length >>> 0, false);
  chunk.set(typeBytes, 4);
  chunk.set(data, 8);
  const crc = crc32([typeBytes, data]);
  view.setUint32(8 + data.length, crc >>> 0, false);
  return chunk;
}

function concatBytes(parts) {
  let total = 0;
  for (let i = 0; i < parts.length; i += 1) total += parts[i].length;
  const out = new Uint8Array(total);
  let offset = 0;
  for (let i = 0; i < parts.length; i += 1) {
    out.set(parts[i], offset);
    offset += parts[i].length;
  }
  return out;
}

export function parseTemplateBinary(arrayBuffer) {
  const bytes = arrayBuffer instanceof Uint8Array ? arrayBuffer : new Uint8Array(arrayBuffer);
  if (bytes.byteLength < 60) {
    throw new Error('Szablon OG PNG jest uszkodzony (za krótki nagłówek).');
  }
  const magic = String.fromCharCode(...bytes.subarray(0, 8));
  if (magic !== TEMPLATE_MAGIC) {
    throw new Error(`Nieprawidłowa sygnatura szablonu OG PNG: ${magic}`);
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const ihdrLen = view.getUint32(8, true);
  const plteLen = view.getUint32(12, true);
  const topDefLen = view.getUint32(16, true);
  const midBaseLen = view.getUint32(20, true);
  const botDefLen = view.getUint32(24, true);
  const spritesLen = view.getUint32(28, true);
  const adlerTop = view.getUint32(32, true);
  const adlerBot = view.getUint32(36, true);
  const botRawLen = view.getUint32(40, true);
  const yStart = view.getUint32(44, true);
  const bandHeight = view.getUint32(48, true);
  const tileW = view.getUint32(52, true);
  const tileH = view.getUint32(56, true);

  let offset = 60;
  const take = (len) => {
    const slice = bytes.subarray(offset, offset + len);
    if (slice.length !== len) throw new Error('Szablon OG PNG jest niekompletny.');
    offset += len;
    return slice;
  };

  return {
    ihdr: take(ihdrLen),
    plte: take(plteLen),
    topDef: take(topDefLen),
    midBase: take(midBaseLen),
    botDef: take(botDefLen),
    sprites: take(spritesLen),
    adlerTop,
    adlerBot,
    botRawLen,
    yStart,
    bandHeight,
    tileW,
    tileH,
  };
}

export function formatCounterDigits(value) {
  const num = Number(value);
  const clamped = Number.isFinite(num) && num >= 0
    ? Math.min(9_999_999, Math.trunc(num))
    : VERIFIED_BASELINE_COUNT;
  return String(clamped).padStart(7, '0');
}

export function renderMilionOgPng(template, count) {
  const digitsStr = formatCounterDigits(count);
  const firstNonZero = digitsStr.search(/[1-9]/);
  const midCopy = new Uint8Array(template.midBase);
  const stride = OG_WIDTH + 1;
  const spriteArea = template.tileW * template.tileH;

  for (let slot = 0; slot < TILE_XS.length; slot += 1) {
    const ch = digitsStr[slot];
    const isLeadingZero = ch === '0' && (firstNonZero === -1 ? slot < TILE_XS.length - 1 : slot < firstNonZero);
    const spriteIndex = isLeadingZero ? 10 : Number(ch);
    const spriteOffset = spriteIndex * spriteArea;
    const destX = TILE_XS[slot] + 1; // +1 for PNG filter-0 byte at column 0
    for (let sy = 0; sy < template.tileH; sy += 1) {
      const srcRow = spriteOffset + sy * template.tileW;
      const dstRow = sy * stride + destX;
      midCopy.set(template.sprites.subarray(srcRow, srcRow + template.tileW), dstRow);
    }
  }

  // Encode modified 65-row band as RFC 1951 non-final DEFLATE stored blocks (max 65,535 B)
  const storedParts = [];
  for (let off = 0; off < midCopy.length; off += 65535) {
    const end = Math.min(off + 65535, midCopy.length);
    const slice = midCopy.subarray(off, end);
    const hdr = new Uint8Array(5);
    const hdrView = new DataView(hdr.buffer);
    hdr[0] = 0x00; // BFINAL=0, BTYPE=00 (stored)
    hdrView.setUint16(1, slice.length, true);
    hdrView.setUint16(3, (~slice.length) & 0xffff, true);
    storedParts.push(hdr, slice);
  }

  const adlerMid = adler32(midCopy);
  const adlerFull = adlerCombine(
    adlerCombine(template.adlerTop, adlerMid, midCopy.length),
    template.adlerBot,
    template.botRawLen,
  );
  const adlerTrailer = new Uint8Array(4);
  new DataView(adlerTrailer.buffer).setUint32(0, adlerFull, false);

  const idatPayload = concatBytes([
    ZLIB_HEADER,
    template.topDef,
    ...storedParts,
    template.botDef,
    adlerTrailer,
  ]);

  return concatBytes([
    PNG_SIGNATURE,
    makePngChunk('IHDR', template.ihdr),
    makePngChunk('PLTE', template.plte),
    makePngChunk('IDAT', idatPayload),
    makePngChunk('IEND', new Uint8Array(0)),
  ]);
}

async function readLastGoodFromEdgeCache() {
  try {
    if (typeof caches === 'undefined' || !caches?.default) return 0;
    const hit = await caches.default.match(new Request(LAST_GOOD_CACHE_URL));
    if (!hit || !hit.ok) return 0;
    const data = await hit.json();
    const count = Number(data?.count);
    return Number.isSafeInteger(count) && count > 0 ? count : 0;
  } catch {
    return 0;
  }
}

async function writeLastGoodToEdgeCache(count) {
  try {
    if (typeof caches === 'undefined' || !caches?.default) return;
    const resp = new Response(JSON.stringify({ count, savedAt: Date.now() }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=604800',
      },
    });
    await caches.default.put(new Request(LAST_GOOD_CACHE_URL), resp);
  } catch {
    // Non-fatal in Miniflare or restricted environments
  }
}

export async function resolveMilionOgCount(env, ctx, options = {}) {
  const maxAgeMs = typeof options.maxAgeMs === 'number' ? options.maxAgeMs : 60_000;
  const now = Date.now();

  if (maxAgeMs > 0 && isolateCountCache.count > 0 && (now - isolateCountCache.fetchedAt) < maxAgeMs) {
    return { count: isolateCountCache.count, source: 'd1-cached' };
  }

  try {
    const db = env?.milion_db;
    if (db && typeof db.prepare === 'function') {
      const row = await db.prepare('SELECT count, updated_at FROM counters WHERE id = ?').bind('milion_listeners').first();
      const rawCount = row ? Number(row.count) : 0;
      if (Number.isSafeInteger(rawCount) && rawCount > 0) {
        const count = Math.min(9_999_999, rawCount);
        isolateCountCache = { count, fetchedAt: now };
        if (lastKnownGoodCount !== count) {
          lastKnownGoodCount = count;
          const writePromise = writeLastGoodToEdgeCache(count);
          if (ctx && typeof ctx.waitUntil === 'function') {
            ctx.waitUntil(writePromise);
          } else {
            await writePromise;
          }
        }
        return { count, source: 'd1' };
      }
    }
  } catch {
    // Fall back gracefully without returning zero
  }

  if (lastKnownGoodCount > 0) {
    return { count: lastKnownGoodCount, source: 'memory-fallback' };
  }

  const edgeCached = await readLastGoodFromEdgeCache();
  if (edgeCached > 0) {
    lastKnownGoodCount = edgeCached;
    return { count: edgeCached, source: 'edge-cache-fallback' };
  }

  return { count: VERIFIED_BASELINE_COUNT, source: 'baseline-fallback' };
}

export function buildMilionOgImageUrl(count, origin = 'https://polskieradio.cc') {
  const cleanCount = Number.isSafeInteger(Number(count)) && Number(count) > 0
    ? Math.min(9_999_999, Number(count))
    : VERIFIED_BASELINE_COUNT;
  return `${origin}${MILION_OG_IMAGE_PATH}?v=${cleanCount}`;
}

export function rewriteMilionOgHtml(html, count, origin = 'https://polskieradio.cc') {
  if (typeof html !== 'string' || !html) return html;
  const targetUrl = buildMilionOgImageUrl(count, origin);
  return html.replace(
    /https:\/\/polskieradio\.cc\/og\/milion-counter\.png(?:\?v=\d+)?/g,
    targetUrl,
  );
}

async function loadTemplate(requestUrl, env) {
  const templateUrl = new URL(MILION_OG_TEMPLATE_PATH, requestUrl).toString();
  const sourceKey = env?.ASSETS ? 'assets' : templateUrl;
  if (cachedTemplatePromise && cachedTemplateSourceKey === sourceKey) {
    return cachedTemplatePromise;
  }
  cachedTemplateSourceKey = sourceKey;
  cachedTemplatePromise = (async () => {
    const resp = await env.ASSETS.fetch(new Request(templateUrl, { method: 'GET' }));
    if (!resp.ok) {
      cachedTemplatePromise = null;
      throw new Error(`Nie można pobrać szablonu OG PNG (${resp.status}).`);
    }
    const buf = await resp.arrayBuffer();
    return parseTemplateBinary(buf);
  })();
  return cachedTemplatePromise;
}

export async function handleMilionOgImageRequest(request, env, ctx) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: { Allow: 'GET, HEAD' },
    });
  }

  const url = new URL(request.url);
  const resolved = await resolveMilionOgCount(env, ctx, { maxAgeMs: 15_000 });
  const etag = `"cc-milion-og-${resolved.count}-v1"`;
  const isAuthoritative = resolved.source === 'd1' || resolved.source === 'd1-cached';
  const versionMatches = url.searchParams.get('v') === String(resolved.count);

  const cacheControl = isAuthoritative && versionMatches
    ? 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400'
    : isAuthoritative
      ? 'public, max-age=60, s-maxage=300, stale-while-revalidate=600'
      : 'public, max-age=60, s-maxage=60';

  const baseHeaders = {
    'Content-Type': 'image/png',
    'Cache-Control': cacheControl,
    'ETag': etag,
    'X-Content-Type-Options': 'nosniff',
    'X-CC-Milion-Count': String(resolved.count),
    'X-CC-Milion-Source': resolved.source,
  };

  const ifNoneMatch = (request.headers.get('if-none-match') || '').trim();
  if (ifNoneMatch && (ifNoneMatch === etag || ifNoneMatch === `W/${etag}` || ifNoneMatch === '*')) {
    return new Response(null, { status: 304, headers: baseHeaders });
  }

  // Try Edge Cache for pre-rendered deterministic PNG bytes keyed by resolved count
  const pngCacheReq = new Request(`https://polskieradio.cc${MILION_OG_IMAGE_PATH}?v=${resolved.count}&fmt=v1`);
  let pngBytes = null;
  try {
    if (typeof caches !== 'undefined' && caches?.default) {
      const hit = await caches.default.match(pngCacheReq);
      if (hit && hit.ok) {
        pngBytes = new Uint8Array(await hit.arrayBuffer());
      }
    }
  } catch {
    pngBytes = null;
  }

  if (!pngBytes) {
    const template = await loadTemplate(request.url, env);
    pngBytes = renderMilionOgPng(template, resolved.count);
    try {
      if (typeof caches !== 'undefined' && caches?.default) {
        const cacheResp = new Response(pngBytes, {
          status: 200,
          headers: {
            'Content-Type': 'image/png',
            'Cache-Control': 'public, max-age=86400',
          },
        });
        const putPromise = caches.default.put(pngCacheReq, cacheResp);
        if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(putPromise);
      }
    } catch {
      // Ignore cache put errors
    }
  }

  const headers = {
    ...baseHeaders,
    'Content-Length': String(pngBytes.byteLength),
  };

  return new Response(request.method === 'HEAD' ? null : pngBytes, {
    status: 200,
    headers,
  });
}
