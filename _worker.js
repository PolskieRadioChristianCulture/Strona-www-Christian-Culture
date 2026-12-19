import { handleWhiteNetSubmission } from './services/whitenet/submissions.js';
import ccnArticleRoutes from './data/ccn-article-routes.js';
import { handleBUApi } from './lib/bu-voting-worker.js';
import { handleTopTenApi, handleTopTenSharePage, handleTopTenPage, handleTopTenSitemap } from './services/topten/topten-service.js';
import { handleSearchRagApi } from './data/cc-search-rag-service.js';
import { handleAiDlaJezusaApi } from './services/ai-dla-jezusa/api-v1.js';
import { handleNewsletterApiRequest } from './services/cc-newsletter/newsletter-service.js';
import { handleMissionCalendarApi } from './services/cc-mission-calendar/mission-calendar-service.js';
import { handleVolunteerApiRequest } from './services/cc-volunteer/volunteer-service.js';
import { handleAssistantIdeaApiRequest } from './services/cc-assistant/idea-service.js';
import { handleArkContestApiRequest } from './services/cc-ark-contest/contest-service.js';
import { handleSpiritualSoundsFeed, handleSpiritualSoundsPlaylist } from './services/spiritual-sounds/feed-service.js';
import { handleLumiChatApi } from './services/lumi-chat/lumi-chat-service.js';
import { handlePrayerCounter } from './services/prayer-40dm/counter-service.js';
import { handleAnalyticsMissionControlApi } from './services/cc-analytics-mc/analytics-mc-service.js';
import { handleKazaniaApi } from './services/kazania/kazania-service.js';
import { handleMojKosciolApi } from './services/moj-kosciol/moj-kosciol-service.js';
import { handleAppRegistryRequest } from './services/cc-one/app-registry.js';
import { handleKnowledgeGraphApi } from './services/cc-one/knowledge-graph-service.js';
import { handleIdentityMe, handleProEntitlementApi } from './services/cc-one/identity-pro-service.js';
import { handleLuminaFeedApi } from './services/lumina-feed/lumina-feed-d1-service.js';
import { handleOrganizerApi } from './services/organizer/organizer-service.js';
import { handleEcosystemLiveApi } from './services/cc-ecosystem-db/live-ecosystem-service.js';
import {
  handleMilionOgImageRequest,
  resolveMilionOgCount,
  buildMilionOgImageUrl,
  rewriteMilionOgHtml,
  MILION_OG_IMAGE_PATH,
} from './services/og/milion-og-service.js';
import {
  DZJ_TODAY_API_PATH,
  handleDzjTodayRequest,
} from './services/dzj/today-reflection-service.js';

const BLOCKED_PREFIXES = [
  '/.git/', '/.codex/', '/.cursor/', '/.claude/', '/repozytoria-cc/', '/joma_shared_memory/',
  '/.agents/', '/.github/', '/.firebase/', '/.gemini/', '/.vscode/', '/.wrangler/',
  '/cloudflare/', '/cloudflare-worker/', '/lib/', '/tests/', '/firebase_functions/', '/functions/', '/scratch/', '/src/',
  '/services/', '/migrations/',
  '/scripts/agent-matrix/.matrix_sessions/',
  '/tresci-18plus/',
  '/organizer/private-assets/',
];

const BLOCKED_FILES = new Set([
  '/data/whatsapp_zaczepki_log.json', '/data/whatsapp_zaczepki_state.json',
  '/data/spiewajmy-panu.json',
  // Prywatny Kalendarz Google właściciela — tylko przez /api/mission-calendar/gcal/live-report po zalogowaniu
  '/ccmc/gcalendar-live-report.json', '/ccmc/gcal-calendars.json', '/ccmc/gcal-events.json', '/ccmc/gcal-mission.json', '/ccmc/data/mission-calendar.ics', '/data/mission-calendar-config.json',
  '/.env', '/.env.example', '/.firebaserc', '/.gitignore', '/agents.md', '/claude.md',
  '/codex.md', '/firebase.json', '/firestore.indexes.json', '/firestore.rules', '/gemini.md',
  '/package-lock.json', '/package.json', '/playwright.config.ts', '/storage.rules',
  '/tsconfig.json', '/vite.config.ts', '/vitest.config.ts',
]);

const BLOCKED_EXTENSIONS = [
  '.pem', '.key', '.p12', '.pfx',
  '.bak', '.cjs', '.map', '.md', '.mjs', '.ps1', '.py', '.sql', '.ts', '.vue', '.xlsx', '.yaml', '.yml',
];

function isBlocked(pathname) {
  let path;
  try {
    path = pathname;
    for (let round=0; round<4; round++) {
      const decoded = decodeURIComponent(path);
      if (decoded === path) break;
      path = decoded;
    }
    if (/%[0-9a-f]{2}/i.test(path)) return true;
    path = path.replace(/\\/g, '/').replace(/\/{2,}/g, '/').toLowerCase();
  } catch {
    return true;
  }
  if (path.includes('\0') || path.includes('/../')) return true;
  // Deny before ASSETS: removed private files may still exist in an old CDN cache.
  const basename = path.slice(path.lastIndexOf('/') + 1);
  if (basename === '.env' || basename.startsWith('.env.')) return true;
  if (/service[-_]?account(?:key)?(?:[._-]|$)/.test(basename) || /(?:^|-)firebase-adminsdk(?:-|\.)/.test(basename)) return true;
  if (/^\/data\/whatsapp_[^/]*\.json$/.test(path)) return true;
  if (BLOCKED_FILES.has(path)) return true;
  if (BLOCKED_PREFIXES.some((prefix) => path.startsWith(prefix))) return true;
  return BLOCKED_EXTENSIONS.some((extension) => path.endsWith(extension));
}

// ═══════════════════════════════════════════════════════════════════════════
// KANAŁY CC — PRAWDZIWE WIADOMOŚCI NA PASKU (Strażnik Standardów, 2026-10-07)
// Wcześniej /news.json był plikiem zapisanym ręcznie 19 sierpnia 2026 i od tamtej pory
// kanały pokazywały jako „najnowsze” wiadomości sprzed 7 tygodni. Teraz serwer pobiera
// nagłówki z kanału RSS na bieżąco (pamięć podręczna 10 min). Gdy źródło nie odpowiada:
// ostatnie pobrane nagłówki (max 6 h), a potem pusta lista — nigdy stare wiadomości.
// ═══════════════════════════════════════════════════════════════════════════
const NEWS_RSS_URL = 'https://wiadomosci.wp.pl/rss.xml';
const NEWS_CACHE_KEY = 'https://polskieradio.cc/__cc_cache/news-headlines-v1';
const NEWS_FRESH_SECONDS = 600;
const NEWS_STALE_SECONDS = 6 * 3600;
const NEWS_MAX_AGE_HOURS = 48;

function decodeEntities(text) {
  return String(text)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

function cleanHeadline(text) {
  return decodeEntities(text).replace(/<[^>]*>/g, '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
}

function parseRssHeadlines(xml) {
  const out = [];
  const now = Date.now();
  for (const m of String(xml).matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const item = m[1];
    const title = (item.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
    if (!title) continue;
    const pub = Date.parse((item.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1] || '');
    if (!Number.isNaN(pub) && now - pub > NEWS_MAX_AGE_HOURS * 3600 * 1000) continue;
    const headline = cleanHeadline(title);
    if (headline && headline.length <= 220) out.push(headline);
    if (out.length >= 10) break;
  }
  return out;
}

async function serveLiveNews(ctx) {
  const cache = caches.default;
  const key = new Request(NEWS_CACHE_KEY);
  const cached = await cache.match(key);
  const cachedAt = cached ? Number(cached.headers.get('X-CC-Fetched-At') || 0) : 0;
  const age = cachedAt ? (Date.now() - cachedAt) / 1000 : Infinity;
  const respond = (body, fetchedAt, state) => new Response(body, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=120',
      'Access-Control-Allow-Origin': '*',
      'X-CC-Fetched-At': String(fetchedAt || 0),
      'X-CC-News-State': state,
    },
  });
  if (cached && age < NEWS_FRESH_SECONDS) return respond(await cached.text(), cachedAt, 'fresh');
  try {
    const rss = await fetch(NEWS_RSS_URL, { headers: { 'User-Agent': 'ChristianCulture-Ticker/1.0 (+https://polskieradio.cc)' }, cf: { cacheTtl: 300 } });
    if (!rss.ok) throw new Error('RSS ' + rss.status);
    const headlines = parseRssHeadlines(await rss.text());
    if (!headlines.length) throw new Error('RSS bez nagłówków');
    const body = JSON.stringify(headlines);
    const fetchedAt = Date.now();
    const store = new Response(body, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': `public, max-age=${NEWS_STALE_SECONDS}`, 'X-CC-Fetched-At': String(fetchedAt) } });
    if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(cache.put(key, store)); else await cache.put(key, store);
    return respond(body, fetchedAt, 'live');
  } catch (err) {
    if (cached && age < NEWS_STALE_SECONDS) return respond(await cached.text(), cachedAt, 'stale');
    return respond('[]', 0, 'unavailable');
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// TREŚCI 18+ (książka „Prawda Bez Filtra”) — tylko dla zalogowanych, po
// oświadczeniu o pełnoletności. Pliki leżą w /tresci-18plus/ (publicznie
// zablokowane w isBlocked) i są wydawane wyłącznie przez /api/tresci-18/<id>
// po weryfikacji tokenu Firebase (projekt lumina-cc) po stronie serwera.
// ═══════════════════════════════════════════════════════════════════════════
const ADULT_FIREBASE_PROJECT = 'lumina-cc';
const ADULT_JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const ADULT_CONTENT = {
  'prawda-bez-filtra-fragment': '/tresci-18plus/prawda-bez-filtra-fragment.json',
  'prawda-bez-filtra-ksiazka': '/tresci-18plus/prawda-bez-filtra-ksiazka.json',
  'prawda-bez-filtra-pdf': { path: '/tresci-18plus/prawda-bez-filtra.pdf', type: 'application/pdf', name: 'Prawda_Bez_Filtra.pdf' },
  'prawda-bez-filtra-epub': { path: '/tresci-18plus/prawda-bez-filtra.epub', type: 'application/epub+zip', name: 'Prawda_Bez_Filtra.epub' },
  'prawda-bez-filtra-pakiet': { path: '/tresci-18plus/prawda-bez-filtra-pakiet.zip', type: 'application/zip', name: 'Prawda_Bez_Filtra_pakiet.zip' },
};
let adultJwksCache = { keys: null, until: 0 };

function adultB64urlToBytes(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function adultGetJwks(fetchImpl) {
  const now = Date.now();
  if (adultJwksCache.keys && adultJwksCache.until > now) return adultJwksCache.keys;
  const resp = await fetchImpl(ADULT_JWKS_URL);
  if (!resp.ok) throw new Error('jwks');
  const data = await resp.json();
  const m = /max-age=(\d+)/.exec(resp.headers.get('cache-control') || '');
  adultJwksCache = { keys: data.keys || [], until: now + (m ? Math.min(+m[1], 21600) : 3600) * 1000 };
  return adultJwksCache.keys;
}

let googleOauthJwksCache = { keys: null, until: 0 };
async function getGoogleOauthJwks(fetchImpl) {
  const now = Date.now();
  if (googleOauthJwksCache.keys && googleOauthJwksCache.until > now) return googleOauthJwksCache.keys;
  const resp = await fetchImpl('https://www.googleapis.com/oauth2/v3/certs');
  if (!resp.ok) return [];
  const data = await resp.json();
  const m = /max-age=(\d+)/.exec(resp.headers.get('cache-control') || '');
  googleOauthJwksCache = { keys: data.keys || [], until: now + (m ? Math.min(+m[1], 21600) : 3600) * 1000 };
  return googleOauthJwksCache.keys;
}

async function verifyFirebaseIdToken(token, fetchImpl = fetch, nowSec = Math.floor(Date.now() / 1000)) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  let header, payload;
  try {
    header = JSON.parse(new TextDecoder().decode(adultB64urlToBytes(parts[0])));
    payload = JSON.parse(new TextDecoder().decode(adultB64urlToBytes(parts[1])));
  } catch { return null; }
  if (header.alg !== 'RS256' || !header.kid) return null;
  if (!payload.sub || typeof payload.sub !== 'string') return null;
  if (!(payload.exp > nowSec) || !(payload.iat <= nowSec + 300)) return null;

  const isGoogleOauth = payload.iss === 'https://accounts.google.com' || payload.iss === 'accounts.google.com';
  if (isGoogleOauth) {
    const gKeys = await getGoogleOauthJwks(fetchImpl);
    const jwk = gKeys.find((k) => k.kid === header.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true },
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, adultB64urlToBytes(parts[2]),
      new TextEncoder().encode(parts[0] + '.' + parts[1]));
    return ok ? payload : null;
  }

  const validProjects = new Set(['lumina-cc', 'cc-mission-control', 'cuda-398c0']);
  if (!validProjects.has(payload.aud)) return null;
  const issProject = String(payload.iss || '').replace('https://securetoken.google.com/', '');
  if (!validProjects.has(issProject)) return null;

  const keys = await adultGetJwks(fetchImpl);
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true },
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, adultB64urlToBytes(parts[2]),
    new TextEncoder().encode(parts[0] + '.' + parts[1]));
  return ok ? payload : null;
}

export async function verifyAiOwnerToken(token, env, verify = verifyFirebaseIdToken) {
  const uid = typeof env.AI_OWNER_UID === 'string' ? env.AI_OWNER_UID.trim() : '';
  if (!uid) return null;
  const payload = await verify(token);
  return payload?.aud === 'lumina-cc' &&
    payload.iss === 'https://securetoken.google.com/lumina-cc' &&
    payload.sub === uid && payload.email_verified === true ? payload : null;
}

async function handleAdultContent(request, env, url, fetchImpl = fetch) {
  const json = (obj, status) => new Response(JSON.stringify(obj), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
      'Vary': 'Authorization',
    },
  });
  const id = url.pathname.slice('/api/tresci-18/'.length).replace(/\/$/, '');
  const entry = ADULT_CONTENT[id];
  if (!entry) return json({ ok: false, error: 'not_found' }, 404);
  const file = typeof entry === 'string' ? entry : entry.path;
  if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
  if (request.headers.get('X-Age-Confirmed') !== '18+') return json({ ok: false, error: 'age_not_confirmed' }, 403);
  const auth = request.headers.get('Authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  let user = null;
  try { user = await verifyFirebaseIdToken(token, fetchImpl); } catch { user = null; }
  if (!user) return json({ ok: false, error: 'login_required' }, 401);
  const assetUrl = new URL(file, url.origin);
  const res = await env.ASSETS.fetch(new Request(assetUrl.toString()));
  if (!res.ok) return json({ ok: false, error: 'unavailable' }, 503);
  if (typeof entry !== 'string') {
    return new Response(res.body, {
      status: 200,
      headers: {
        'Content-Type': entry.type,
        'Content-Disposition': `attachment; filename="${entry.name}"`,
        'Cache-Control': 'private, no-store',
        'X-Robots-Tag': 'noindex, nofollow, noarchive',
        'Vary': 'Authorization',
      },
    });
  }
  const data = await res.json();
  return json({ ok: true, ...data }, 200);
}

// ═══════════════════════════════════════════════════════════════════════════
// LUMINA DYNAMIC SOCIAL SHARING & OPEN GRAPH CRAWLER INTERCEPTOR
// Facebook, WhatsApp, Twitter, Telegram, LinkedIn, Discord nie wykonują JS.
// Gdy robot pobiera /tablica?post=:id, /post/:id lub /v1/post/share, serwer
// odpytuje Firestore REST o treść i grafikę danego posta i serwuje pełny
// zestaw tagów og:image, og:title, og:description, twitter:image itp.
// Dla zwykłych użytkowników serwowane jest natychmiastowe przekierowanie/strona.
// ═══════════════════════════════════════════════════════════════════════════
function isSocialCrawler(ua) {
  if (!ua) return false;
  return /facebookexternalhit|facebot|twitterbot|whatsapp|telegrambot|linkedinbot|discordbot|skypeuripreview|slackbot|pinterest|redditbot|vkshare|w3c_validator|googlebot|bingbot/i.test(ua);
}

async function handleSocialPostCrawler(postId, url, userAgent) {
  const searchParams = url.searchParams;
  let title = (searchParams.get('title') || '').trim();
  let text = (searchParams.get('text') || searchParams.get('desc') || '').trim();
  let author = (searchParams.get('author') || '').trim();
  let image = (searchParams.get('img') || searchParams.get('image') || searchParams.get('photo') || '').trim();
  let video = (searchParams.get('video') || '').trim();

  if (postId) {
    try {
      const fsRes = await fetch(
        `https://firestore.googleapis.com/v1/projects/lumina-cc/databases/(default)/documents/lumina_posts/${encodeURIComponent(postId)}`,
        { headers: { 'User-Agent': 'ChristianCulture-Worker/1.0' }, cf: { cacheTtl: 120 } }
      );
      if (fsRes.ok) {
        const doc = await fsRes.json();
        const f = doc.fields || {};
        if (f.author?.stringValue) author = f.author.stringValue.trim();
        if (f.title?.stringValue && f.title.stringValue.trim() !== 'Wpis LUMINA') {
          title = f.title.stringValue.trim();
        }
        if (f.contentWeb?.stringValue || f.fullText?.stringValue || f.text?.stringValue || f.desc?.stringValue || f.teaser?.stringValue) {
          const raw = f.contentWeb?.stringValue || f.fullText?.stringValue || f.text?.stringValue || f.desc?.stringValue || f.teaser?.stringValue;
          text = raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        }
        if (f.image?.stringValue || f.imageUrl?.stringValue) {
          image = (f.image?.stringValue || f.imageUrl?.stringValue).trim();
        }
        if (f.videoUrl?.stringValue || f.youtubeUrl?.stringValue) {
          video = (f.videoUrl?.stringValue || f.youtubeUrl?.stringValue).trim();
        }
      }
    } catch (e) {
      // Fallback do parametrów URL
    }
  }

  if (!author) author = 'Christian Culture';
  if (!title) {
    title = `${author} • Wpis w Społeczności LUMINA`;
  } else if (!title.toLowerCase().includes(author.toLowerCase()) && author !== 'Christian Culture') {
    title = `${author}: ${title}`;
  }
  if (!text) {
    text = `Zobacz wpis ${author} w chrześcijańskiej społeczności LUMINA. Przestrzeń wartościowych relacji, wiary i inspiracji. 🕊️✨`;
  }
  const cleanSnippet = text.length > 280 ? (text.substring(0, 280) + '…') : text;

  if (image && !image.startsWith('http')) {
    image = 'https://polskieradio.cc/' + image.replace(/^\//, '');
  }
  if (!image) {
    image = 'https://polskieradio.cc/lumina_og.jpg';
  }

  const destinationUrl = `https://polskieradio.cc/lumina-tablica?post=${encodeURIComponent(postId || '')}#${encodeURIComponent(postId || '')}`;
  const canonicalUrl = `https://polskieradio.cc/lumina-tablica?post=${encodeURIComponent(postId || '')}`;

  const escapeHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(cleanSnippet);
  const safeImage = escapeHtml(image);
  const safeDest = escapeHtml(destinationUrl);
  const safeCanon = escapeHtml(canonicalUrl);

  const html = `<!DOCTYPE html>
<html lang="pl" prefix="og: https://ogp.me/ns# fb: https://ogp.me/ns/fb#">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${safeTitle} | LUMINA</title>
  <meta name="description" content="${safeDesc}">
  <link rel="canonical" href="${safeCanon}">

  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="LUMINA • Christian Culture">
  <meta property="og:url" content="${safeCanon}">
  <meta property="og:title" content="${safeTitle}">
  <meta property="og:description" content="${safeDesc}">
  <meta property="og:image" content="${safeImage}">
  <meta property="og:image:secure_url" content="${safeImage}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${safeTitle}">

  <!-- Twitter / X -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="@ChristianCultPL">
  <meta name="twitter:url" content="${safeCanon}">
  <meta name="twitter:title" content="${safeTitle}">
  <meta name="twitter:description" content="${safeDesc}">
  <meta name="twitter:image" content="${safeImage}">
  <meta name="twitter:image:alt" content="${safeTitle}">

  <!-- Natychmiastowe przekierowanie dla przeglądarek użytkowników -->
  <meta http-equiv="refresh" content="0;url=${safeDest}">
  <script>
    window.location.replace("${safeDest}");
  </script>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0a0a0c; color: #f8fafc; padding: 40px 20px; text-align: center; }
    .card { max-width: 520px; margin: 0 auto; background: #141418; padding: 24px; border-radius: 18px; border: 1.5px solid rgba(196,163,90,0.45); box-shadow: 0 18px 40px rgba(0,0,0,0.65); }
    img { max-width: 100%; border-radius: 12px; margin: 16px 0; max-height: 400px; object-fit: cover; border: 1px solid rgba(196,163,90,0.25); }
    a { color: #ffffff; font-weight: 700; text-decoration: none; display: inline-block; margin-top: 12px; padding: 12px 24px; background: #FF7A00; border-radius: 999px; border: 1px solid #FF8C33; }
  </style>
</head>
<body>
  <div class="card">
    <h2 style="font-size:1.2rem;margin-top:0;color:#E2CC9A;">${safeTitle}</h2>
    <img src="${safeImage}" alt="${safeTitle}">
    <p style="font-size:0.9rem;line-height:1.5;color:#cbd5e1;">${safeDesc}</p>
    <div><a href="${safeDest}">Otwórz wpis w portalu LUMINA</a></div>
  </div>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=600',
      'X-Robots-Tag': 'all',
    },
  });
}

async function handleSocialProfileCrawler(rawSlug, url) {
  const slug = String(rawSlug || '').trim();
  const cleanSlug = slug.replace(/^u_/, '');
  const searchParams = url.searchParams;
  let name = (searchParams.get('name') || '').trim();
  let role = (searchParams.get('role') || '').trim();
  let bio = (searchParams.get('bio') || searchParams.get('desc') || '').trim();
  let image = (searchParams.get('img') || searchParams.get('avatar') || '').trim();

  const applyProfileFields = (f) => {
    if (!f || typeof f !== 'object') return false;
    const fullName = [f.firstName?.stringValue, f.lastName?.stringValue].filter(Boolean).join(' ').trim();
    const n = (f.displayName?.stringValue || f.name?.stringValue || fullName || '').trim();
    if (n) name = n;
    const r = (f.role?.stringValue || f.title?.stringValue || f.profession?.stringValue || '').trim();
    if (r) role = r;
    const b = (f.bio?.stringValue || f.about?.stringValue || f.motto?.stringValue || f.testimony?.stringValue || '').trim();
    if (b) bio = b.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const img = (f.avatar?.stringValue || f.avatarUrl?.stringValue || f.photoURL?.stringValue || f.banner?.stringValue || '').trim();
    if (img) image = img;
    return Boolean(n || r || b || img);
  };

  if (cleanSlug) {
    try {
      const baseDocUrl = 'https://firestore.googleapis.com/v1/projects/lumina-cc/databases/(default)/documents/lumina_profiles/';
      const candidates = cleanSlug === slug ? [cleanSlug] : [cleanSlug, slug];
      let matched = false;
      for (const docId of candidates) {
        const res = await fetch(`${baseDocUrl}${encodeURIComponent(docId)}`, {
          headers: { 'User-Agent': 'ChristianCulture-Worker/1.0' },
          cf: { cacheTtl: 120 },
        });
        if (res.ok) {
          const doc = await res.json();
          if (applyProfileFields(doc.fields)) {
            matched = true;
            break;
          }
        }
      }
      if (!matched) {
        const queryRes = await fetch(
          'https://firestore.googleapis.com/v1/projects/lumina-cc/databases/(default)/documents:runQuery',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'User-Agent': 'ChristianCulture-Worker/1.0',
            },
            body: JSON.stringify({
              structuredQuery: {
                from: [{ collectionId: 'lumina_profiles' }],
                where: {
                  fieldFilter: {
                    field: { fieldPath: 'slug' },
                    op: 'EQUAL',
                    value: { stringValue: cleanSlug },
                  },
                },
                limit: 1,
              },
            }),
          }
        );
        if (queryRes.ok) {
          const rows = await queryRes.json();
          if (Array.isArray(rows) && rows[0]?.document?.fields) {
            applyProfileFields(rows[0].document.fields);
          }
        }
      }
    } catch (e) {
      // Fallback do domyślnych metadanych profilu
    }
  }

  const displayName = name || (cleanSlug ? cleanSlug.replace(/[-_]+/g, ' ') : 'Członek Społeczności LUMINA');
  const title = role ? `${displayName} — ${role} | LUMINA` : `${displayName} | Profil w Portalu LUMINA`;
  const descRaw = bio || `Poznaj profil ${displayName} w chrześcijańskiej społeczności LUMINA • Christian Culture.`;
  const desc = descRaw.length > 260 ? `${descRaw.substring(0, 260)}…` : descRaw;

  if (image && !image.startsWith('http')) {
    image = `https://polskieradio.cc/${image.replace(/^\//, '')}`;
  }
  if (!image) {
    image = 'https://polskieradio.cc/lumina_og.jpg';
  }

  const canonicalUrl = `https://polskieradio.cc/lumina-profile?u=${encodeURIComponent(slug || cleanSlug)}`;
  const escapeHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(desc);
  const safeImage = escapeHtml(image);
  const safeCanon = escapeHtml(canonicalUrl);

  const html = `<!DOCTYPE html>
<html lang="pl" prefix="og: https://ogp.me/ns#">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDesc}">
  <link rel="canonical" href="${safeCanon}">
  <meta property="og:type" content="profile">
  <meta property="og:site_name" content="LUMINA • Christian Culture">
  <meta property="og:url" content="${safeCanon}">
  <meta property="og:title" content="${safeTitle}">
  <meta property="og:description" content="${safeDesc}">
  <meta property="og:image" content="${safeImage}">
  <meta property="og:image:secure_url" content="${safeImage}">
  <meta property="og:image:alt" content="${safeTitle}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="@ChristianCultPL">
  <meta name="twitter:title" content="${safeTitle}">
  <meta name="twitter:description" content="${safeDesc}">
  <meta name="twitter:image" content="${safeImage}">
  <meta http-equiv="refresh" content="0;url=${safeCanon}">
  <script>window.location.replace("${safeCanon}");</script>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0a0a0c; color: #f8fafc; padding: 40px 20px; text-align: center; }
    .card { max-width: 520px; margin: 0 auto; background: #141418; padding: 24px; border-radius: 18px; border: 1.5px solid rgba(196,163,90,0.45); box-shadow: 0 18px 40px rgba(0,0,0,0.65); }
    img { max-width: 100%; border-radius: 12px; margin: 16px 0; max-height: 400px; object-fit: cover; border: 1px solid rgba(196,163,90,0.25); }
    a { color: #ffffff; font-weight: 700; text-decoration: none; display: inline-block; margin-top: 12px; padding: 12px 24px; background: #FF7A00; border-radius: 999px; border: 1px solid #FF8C33; }
  </style>
</head>
<body>
  <div class="card">
    <h2 style="font-size:1.2rem;margin-top:0;color:#E2CC9A;">${safeTitle}</h2>
    <img src="${safeImage}" alt="${safeTitle}">
    <p style="font-size:0.9rem;line-height:1.5;color:#cbd5e1;">${safeDesc}</p>
    <div><a href="${safeCanon}">Otwórz profil w portalu LUMINA</a></div>
  </div>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=600',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
    },
  });
}

async function handleSocialMilionCrawler(url, env, ctx) {
  const canonical = 'https://polskieradio.cc/milion';
  const { count } = await resolveMilionOgCount(env, ctx, { maxAgeMs: 60_000 });
  const ogImage = buildMilionOgImageUrl(count, 'https://polskieradio.cc');
  const title = 'CELUJEMY W PIERWSZY MILION • Christian Culture Radio & Widget';
  const desc = 'Oficjalny licznik słuchaczy i wsparcia misji Christian Culture. Dołącz do dzieła, pobierz darmowy widget odtwarzacza na stronę lub słuchaj radia na żywo.';

  const html = `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <link rel="canonical" href="${canonical}">

  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Christian Culture">
  <meta property="og:url" content="${canonical}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:image" content="${ogImage}">
  <meta property="og:image:secure_url" content="${ogImage}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Celujemy w pierwszy milion słuchaczy - Radio Christian Culture">

  <!-- Twitter / X -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="@ChristianCultPL">
  <meta name="twitter:url" content="${canonical}">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${desc}">
  <meta name="twitter:image" content="${ogImage}">
  <meta name="twitter:image:alt" content="Celujemy w pierwszy milion słuchaczy - Radio Christian Culture">

  <!-- Natychmiastowe przekierowanie dla przeglądarek użytkowników -->
  <meta http-equiv="refresh" content="0;url=${canonical}">
  <script>
    window.location.replace("${canonical}");
  </script>
</head>
<body>
  <h1>${title}</h1>
  <p>${desc}</p>
  <img src="${ogImage}" alt="${title}">
  <p><a href="${canonical}">Przejdź do oficjalnego licznika: ${canonical}</a></p>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=60, s-maxage=300',
      'X-Robots-Tag': 'all',
    },
  });
}

async function maybeRewriteMilionOgResponse(request, response, url, decodedP, env, ctx) {
  if (!response || response.status !== 200) return response;
  if (request.method !== 'GET' && request.method !== 'HEAD') return response;
  const isTargetPath =
    url.pathname === '/' ||
    url.pathname === '/index.html' ||
    decodedP === '/milion' ||
    decodedP === '/milion.html' ||
    decodedP === '/widget' ||
    decodedP === '/widget.html';
  if (!isTargetPath) return response;
  const ct = (response.headers.get('content-type') || '').toLowerCase();
  if (!ct.includes('text/html')) return response;

  let html = await response.text();
  if (request.method === 'HEAD' && !html && env?.ASSETS) {
    const getResp = await env.ASSETS.fetch(new Request(request.url, { method: 'GET', headers: { Accept: 'text/html' } }));
    if (getResp.ok) html = await getResp.text();
  }
  const { count } = await resolveMilionOgCount(env, ctx, { maxAgeMs: 60_000 });
  const rewritten = rewriteMilionOgHtml(html, count, 'https://polskieradio.cc');
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  const prevEtag = headers.get('etag');
  if (prevEtag) {
    headers.set('etag', `"${prevEtag.replace(/^W\//, '').replace(/"/g, '')}-milion-${count}"`);
  }
  return new Response(request.method === 'HEAD' ? null : rewritten, {
    status: response.status,
    headers,
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// 🔒 WARSTWA SZTABOWA: @A — AGENCI MISJI (Dostęp wyłącznie dla Dowódcy)
// Bezpieczeństwo Zero-QA: Dostęp zastrzeżony dla nazirczarkes@gmail.com
// Weryfikacja tokena Firebase ID po stronie serwera przez Google OAuth2 API.
// Żadne prywatne dane nie trafiają do publicznych plików JSON, HTML ani bundli.
// ═══════════════════════════════════════════════════════════════════════════
const AGENTS_MISSION_DATA = {
  version: "1.0.0",
  updatedAt: "2026-10-11T06:50:00Z",
  owner: {
    id: "czarek-owner",
    name: "Czarek — Administrator Misji",
    role: "Dowódca Nazir • Główny Architekt & Wizjoner Ekosystemu",
    email: "nazirczarkes@gmail.com",
    icon: "👑",
    stage: "deployed",
    state: "running",
    desc: "Najwyższy organ decyzyjny misji. Wyznacza cele, doktrynę, akceptuje wdrożenia i nadzoruje wszystkie gałęzie ekosystemu Christian Culture."
  },
  center: {
    id: "center-agents",
    name: "@A — Centrum Agentów Misji",
    role: "Centralny Hub Orkiestracji Agentów & SubAgentów",
    icon: "✦",
    stage: "deployed",
    state: "running",
    desc: "Główny węzeł koordynacyjny prywatnej warstwy sztabowej. Łączy 11 wyspecjalizowanych dywizji agentowych ze wspólną pamięcią @joma oraz procesami emisyjnymi."
  },
  branches: [
    {
      id: "branch-coord",
      name: "KOORDYNACJA I SZTAB",
      color: "#C4A35A",
      icon: "🧭",
      agent: {
        id: "agent-coord",
        name: "@A Koordynator Misji",
        role: "Zarządzanie priorytetami, zależnościami, kolejkowaniem zadań i telemetrią",
        stage: "deployed",
        state: "running",
        toolOrModel: "Antigravity • DeepSeek Harness Cordis 24/7",
        source: "JOMA Shared Memory • JOMA_STATUS.md",
        limits: "100% Zero-Cost (Free Tier)",
        desc: "Koordynator nadrzędny zarządzający przepływem prac pomiędzy wszystkimi agentami (Antigravity, Claude, GPT, Joshua). Pilnuje doktryny Zero-QA dla Dowódcy i zakazu regresji.",
        subagents: [
          {
            id: "sub-joma-sentinel",
            name: "JOMA Shared Memory Sentinel",
            role: "Synchronizacja rejestru operacyjnego JOMA_STATUS, JOMA_QUEUE i JOMA_HANDOFFS",
            stage: "deployed",
            state: "running",
            tool: "Node.js • Local Shared Memory IO",
            source: "Misja CC/JOMA_SHARED_MEMORY",
            desc: "Utrzymuje centralny rejestr pamięci wspólnej, zapobiega konfliktom między agentami i weryfikuje własność zadań."
          },
          {
            id: "sub-dsh-bridge",
            name: "DeepSeek Harness Bridge (PC1/PC2)",
            role: "Dwukierunkowy most sztabowy ze smartfonem Dowódcy (Mission Control)",
            stage: "deployed",
            state: "running",
            tool: "Python • FastHTML • WebSockets",
            source: "MC_DeepSeek_Harness (Komputer Emisyjny 24/7)",
            desc: "Nasłuchuje rozkazów Dowódcy z aplikacji mobilnej Mission Control w czasie rzeczywistym i steruje kolejką komend."
          },
          {
            id: "sub-anti-backlog",
            name: "Anti-Backlog Dispatcher",
            role: "Ochrona przed zapętleniem i publikacją ze starych dat",
            stage: "deployed",
            state: "running",
            tool: "Cron Guards • Strict Date-Lock",
            source: "Wektor1_VideoFactory",
            desc: "Weryfikuje zgodność numeru dnia z bieżącym cyklem publikacji i blokuje próby ponownego wysyłania starych treści."
          }
        ]
      }
    },
    {
      id: "branch-content",
      name: "TREŚCI I REDAKCJA",
      color: "#D4B578",
      icon: "✍️",
      agent: {
        id: "agent-content",
        name: "@A Treści i Redakcja",
        role: "Codzienne rozważania, artykuły 20 portali tematycznych CCN, książki autora",
        stage: "deployed",
        state: "running",
        toolOrModel: "Claude 3.7 • Gemini 2.5 • Node Publisher",
        source: "publish_daily_mission.js • portals/ccn-news",
        limits: "100% Zero-Cost",
        desc: "Odpowiada za warstwę merytoryczną ekosystemu: rozważania poranne (TTS, WWW, SMS), artykuły na 20 portalach CCN i autorskie publikacje Cezarego Rogowskiego.",
        subagents: [
          {
            id: "sub-dzj-publisher",
            name: "Edytor Rozważań „Dobrze, że jesteś”",
            role: "Generowanie i synchronizacja 3 wariantów rozważania (TTS, WWW, SMS)",
            stage: "deployed",
            state: "running",
            tool: "publish_daily_mission.js",
            source: "Wektor1_VideoFactory/rozwazania_baza.md",
            desc: "Pancerna dystrybucja rozważań o 00:00 do aplikacji mobilnej (cuda-398c0) oraz portali WWW (cc-mission-control)."
          },
          {
            id: "sub-ccn-editor",
            name: "Redaktor 20 Portali CCN News",
            role: "Cykliczne publikacje autorskie na 20 portalach wiedzy i prawdy",
            stage: "deployed",
            state: "running",
            tool: "Vite • TypeScript • portals/ccn-news",
            source: "portals/ccn-news/src/data/articles.ts",
            desc: "Publikacja autorskich artykułów (Cezary i Wioletta Rogowscy) z kinowymi grafikami 16:9 oraz przyciskami Lumina Share [L] i Twitter [X]."
          },
          {
            id: "sub-author-books",
            name: "Kustosz Książek Autora",
            role: "Zarządzanie biblioteką dzieł Dowódcy (/ksiazki-autora, Pokonać Goliata, Kod Źródłowy)",
            stage: "deployed",
            state: "running",
            tool: "HTML5 • CSS • E-Reader Engine",
            source: "polskieradio.cc/ksiazki-autora",
            desc: "Prezentacja oficjalnych książek, fragmentów online, recenzji i możliwości bezpośredniego wsparcia misji wydawniczej."
          },
          {
            id: "sub-drama-writer",
            name: "Scenarzysta Słuchowisk Słowa",
            role: "Przygotowanie dialogów i adaptacji biblijnych dla Biblia Audio Studio",
            stage: "configured",
            state: "waiting",
            tool: "Gemini 2.5 Flash Script Engine",
            source: "polskieradio.cc/studio • /api/drama/generate-script",
            desc: "Automatyczna adaptacja wersetów Pisma Świętego na role aktorskie z didaskaliami i intonacją narracji."
          }
        ]
      }
    },
    {
      id: "branch-academy",
      name: "AKADEMIA BIBLIJNA",
      color: "#E2CC9A",
      icon: "📖",
      agent: {
        id: "agent-academy",
        name: "@A Akademia Biblijna",
        role: "Kurs Codzienny, Z Biblią za Pan Brat, MojaBiblia, powiadomienia lekcji",
        stage: "deployed",
        state: "running",
        toolOrModel: "Cloudflare Pages & Worker • FCM Push • Gemini",
        source: "polskieradio.cc/akademia • /mojabiblia",
        limits: "Cloudflare Free Tier + Firebase Free",
        desc: "Koordynuje edukację biblijną, codzienne lekcje formacji duchowej, interlinearne studium Pisma z kodami Stronga oraz powiadomienia push o poranku.",
        subagents: [
          {
            id: "sub-course-director",
            name: "Dyrektor Kursu Codziennego",
            role: "Dystrybucja lekcji dziennych w 4 wariantach Clean URLs (Z Biblią za Pan Brat)",
            stage: "deployed",
            state: "running",
            tool: "Clean URLs Engine • SSR Fallback",
            source: "polskieradio.cc/akademia#kurscodzienny",
            desc: "Gwarantuje dostępność każdej lekcji pod adresami /dzien-XX, /dzien-XX.html, /dzien-XX/ oraz /dzien-XX/index.html."
          },
          {
            id: "sub-push-worker",
            name: "Dyspozytor Powiadomień Lekcji (Worker)",
            role: "Poranna wysyłka powiadomień FCM do subskrybentów o 07:30",
            stage: "deployed",
            state: "running",
            tool: "Cloudflare Worker lumina-push • FCM v1 API",
            source: "lumina-push.nazirczarkes.workers.dev",
            desc: "Obsługuje bazę subskrybentów w SQLite DO/KV i dostarcza powiadomienia lekcyjne bezpośrednio na urządzenia odbiorców."
          },
          {
            id: "sub-interlinear-mb",
            name: "Asystent Interlinearny MojaBiblia",
            role: "Obsługa kodów Stronga, morfologii hebrajskiej i greckiej, przekładów UBG/BW/BT",
            stage: "deployed",
            state: "running",
            tool: "Interlinear JSON Parser • SQLite",
            source: "polskieradio.cc/mojabiblia",
            desc: "Nadzoruje nienaruszalność tekstu Słowa Bożego i precyzję słownikową dla studentów Pisma Świętego."
          },
          {
            id: "sub-quiz-engine",
            name: "Kreator Quizów i Postępów Formacji",
            role: "Interaktywne sprawdziany wiedzy i certyfikaty ukończenia modułów",
            stage: "planned",
            state: "idle",
            tool: "Local Storage State • PWA Quiz Engine",
            source: "Moduł planowany w Akademii CC",
            desc: "Planowany moduł weryfikacji wiedzy biblijnej z natychmiastowym feedbackiem edukacyjnym."
          }
        ]
      }
    },
    {
      id: "branch-radio",
      name: "RADIO I MUZYKA",
      color: "#C4A35A",
      icon: "📻",
      agent: {
        id: "agent-radio",
        name: "@A Radio i Muzyka",
        role: "Ciągłość emisji 6 stacji 24/7, streaming AAC/HLS, dynamiczny RDS, CC Music",
        stage: "deployed",
        state: "running",
        toolOrModel: "ZenoFM Icecast • HTML5 Audio Engine • Howler.js",
        source: "polskieradio.cc/player • js/cc-radio-player.js",
        limits: "100% Zero-Cost (ZenoFM Unlimited)",
        desc: "Zarządza 6 bezpłatnymi kanałami radiowymi (Uwielbienie, Biblia Audio, Instrumental, Klasyka, Młode Pokolenie, Słowo Nadziei) oraz odtwarzaczem klasy Spotify.",
        subagents: [
          {
            id: "sub-zeno-monitor",
            name: "Master Emisji Strumieni ZenoFM",
            role: "Nadzór nad dostępnością i automatycznym wznawianiem 6 strumieni audio",
            stage: "deployed",
            state: "running",
            tool: "Stream Health Checker • Icecast Metadata",
            source: "Serwery transmisyjne ZenoFM",
            desc: "Zapewnia nieprzerwany odbiór audycji, automatyczny fallback MP3/AAC i buforowanie adaptacyjne."
          },
          {
            id: "sub-rds-engine",
            name: "Dynamiczny Nadajnik RDS & Okładek",
            role: "Pobieranie w czasie rzeczywistym tytułów, wykonawców i okładek Retina",
            stage: "deployed",
            state: "running",
            tool: "Metadata Fetcher • LastFM/iTunes API Fallback",
            source: "polskieradio.cc/player",
            desc: "Wyświetla precyzyjne dane RDS w odtwarzaczu głównym, belkach stacji i na paskach transmisyjnych."
          },
          {
            id: "sub-music-curator",
            name: "Kurator Muzyczny CC Music",
            role: "Zarządzanie katalogiem utworów chrześcijańskich, premier i hitów",
            stage: "configured",
            state: "idle",
            tool: "Catalog Metadata Indexer",
            source: "polskieradio.cc/music",
            desc: "Kategoryzacja utworów według gatunków: uwielbienie, pop chrześcijański, hip-hop, instrumental, pieśni tradycyjne."
          }
        ]
      }
    },
    {
      id: "branch-tv",
      name: "TV I WIDEO",
      color: "#D4B578",
      icon: "📺",
      agent: {
        id: "agent-tv",
        name: "@A TV i Wideo",
        role: "CCTV24 Worship, pasmo śniadaniowe, DaVinci Resolve automation",
        stage: "deployed",
        state: "running",
        toolOrModel: "OBS Studio 24/7 • DaVinci Scripting API • Python",
        source: "cctv24-worship.html (READ-ONLY) • snadaniowa-live.html",
        limits: "100% Zero-Cost (Sprzęt Własny)",
        desc: "Odpowiada za wizualne kanały emisyjne: całodobową telewizję internetową, pasmo poranne z prezenterkami oraz montaż wideo 4K.",
        subagents: [
          {
            id: "sub-worship-guard",
            name: "Strażnik Strumienia CCTV24 Worship (READ-ONLY)",
            role: "Ochrona produkcyjnego kanału telewizyjnego przed jakimikolwiek modyfikacjami",
            stage: "deployed",
            state: "running",
            tool: "OBS Studio Scene • Frozen HTML",
            source: "cctv24-worship.html (ZAMROŻONY PRODUKCYJNIE)",
            desc: "Gwarantuje żelazną stabilność kanału telewizyjnego uwielbienia zgodnie z pancernymi regułami ekosystemu."
          },
          {
            id: "sub-breakfast-director",
            name: "Reżyser Pasma Śniadaniowego CCTV",
            role: "Zarządzanie scenografią pory dnia, prezenterkami (Noemi & Sara) i prompterem",
            stage: "deployed",
            state: "running",
            tool: "snadaniowa-live.html Engine",
            source: "polskieradio.cc/snadaniowa-live.html",
            desc: "Automatyczna rotacja teł w zależności od pory dnia oraz płynny prompter rozważań porannych."
          },
          {
            id: "sub-dvr-scripting",
            name: "Automatyzacja DaVinci Resolve (SDS)",
            role: "Skrypty montażu wideo 4K dla wykładów Apokalipsa Studia Dobrego Słowa",
            stage: "configured",
            state: "idle",
            tool: "DaVinci Resolve Studio API • Python 3.10",
            source: "Skrypty automatyzacji SDS",
            desc: "Zautomatyzowane skalowanie do 4K UHD, synchroniczne wstawianie plansz biblijnych i eksport MP4/MOV."
          }
        ]
      }
    },
    {
      id: "branch-studio",
      name: "STUDIO AUDIO (DAW)",
      color: "#E2CC9A",
      icon: "🎙️",
      agent: {
        id: "agent-studio",
        name: "@A Studio Audio",
        role: "CC Studio DAW, reżyseria słuchowisk Biblia Audio, synteza TTS, mastering -16 LUFS",
        stage: "deployed",
        state: "running",
        toolOrModel: "Web Audio API • Gemini 2.5 TTS • ElevenLabs • Wavesurfer",
        source: "polskieradio.cc/studio • /api/direction/ai-direct",
        limits: "Zero-Cost (Własne klucze API BYOK)",
        desc: "Wirtualne studio nagrań słuchowisk radiowych: automatyczny podział ról aktorskich, synteza wielogłosowa, oś czasu i profesjonalny mastering.",
        subagents: [
          {
            id: "sub-cast-director",
            name: "Reżyser Obsady AI",
            role: "Analiza tekstu biblijnego i automatyczne przypisywanie głosów aktorów do postaci",
            stage: "deployed",
            state: "running",
            tool: "/api/direction/ai-direct",
            source: "polskieradio.cc/studio",
            desc: "Dobiera głosy lektorskie do narratora, Jezusa, apostołów i postaci biblijnych z zachowaniem powagi i emocji."
          },
          {
            id: "sub-multivoice-tts",
            name: "Wielogłosowy Syntezator Mowy TTS",
            role: "Generowanie kwestii dialogowych przez Gemini 2.5 Flash TTS i ElevenLabs",
            stage: "deployed",
            state: "running",
            tool: "/api/tts/synthesize",
            source: "Cloudflare Worker Proxy • Gemini TTS",
            desc: "Renderuje partie audio w jakości 24kHz/48kHz z zachowaniem naturalnych pauz i oddechów lektorskich."
          },
          {
            id: "sub-daw-mastering",
            name: "Inżynier Masteringu Osi Czasu DAW",
            role: "Miksowanie ścieżek, podkład muzyczny, normalizacja radiowa -16 LUFS",
            stage: "deployed",
            state: "running",
            tool: "Web Audio Multitrack Engine",
            source: "polskieradio.cc/studio",
            desc: "Zapewnia standard emisyjny: podkład muzyki ambient, efekty dźwiękowe i eksport gotowego słuchowiska MP3/WAV."
          }
        ]
      }
    },
    {
      id: "branch-distrib",
      name: "PUBLIKACJA I DYSTRYBUCJA",
      color: "#C4A35A",
      icon: "🚀",
      agent: {
        id: "agent-distrib",
        name: "@A Publikacja i Dystrybucja",
        role: "Dystrybucja WhatsApp FIFO, priorytet Grupy Nazira, Facebook Bot, Push FCM",
        stage: "deployed",
        state: "running",
        toolOrModel: "Node.js • Puppeteer • WhatsApp Web • FCM Admin SDK",
        source: "Wektor1_VideoFactory/publish_daily_mission.js",
        limits: "100% Zero-Cost",
        desc: "Automatyczny dyspozytor wielokanałowej wysyłki: pilnuje pancernego harmonogramu 06:00, rotacji co godzinę do 2 grup i bezpośrednich powiadomień Dowódcy.",
        subagents: [
          {
            id: "sub-wa-rotator",
            name: "Rotator WhatsApp FIFO (Round-Robin)",
            role: "Wysyłka wersji WWW rozważania co godzinę (10:00–18:00) do dokładnie 2 grup",
            stage: "deployed",
            state: "running",
            tool: "WhatsApp Web Puppeteer Worker",
            source: "Wektor1_VideoFactory",
            desc: "Bezwzględnie wysyła wyłącznie wersję WWW (z linkami i cyframi), chroniąc grupy przed spamem i blokadami."
          },
          {
            id: "sub-wa-nazir",
            name: "Dyspozytor Grupy Nazira (Priorytet)",
            role: "Natychmiastowa wysyłka 3 osobnych wersji (TTS, WWW, SMS) o 06:00 rano",
            stage: "deployed",
            state: "running",
            tool: "WhatsApp Web Direct Bridge",
            source: "Grupa Nazira (Link dedykowany)",
            desc: "Dostarcza komplet materiałów dziennych bezpośrednio do sztabowej grupy Dowódcy Nazira."
          },
          {
            id: "sub-facebook-bot",
            name: "Automatyczny Publikator Facebook",
            role: "Publikacja posta z rozważaniem i linkiem na oficjalnym fanpage'u CC",
            stage: "deployed",
            state: "running",
            tool: "publish_facebook.js • Puppeteer Headless",
            source: "Wektor1_VideoFactory/publish_facebook.js",
            desc: "Publikuje treść rozważania wraz z miniaturą i linkiem do portalu zaraz po zatwierdzeniu publikacji."
          },
          {
            id: "sub-fcm-commander",
            name: "Powiadamiacz Dowódcy FCM",
            role: "Błyskawiczny meldunek Push na telefon Dowódcy (DeviceTokens/admin_phone)",
            stage: "deployed",
            state: "running",
            tool: "Firebase Cloud Messaging v1",
            source: "cc-mission-control",
            desc: "Informuje Dowódcę o udanej publikacji, statusie emisji i gotowości kanałów dystrybucyjnych."
          }
        ]
      }
    },
    {
      id: "branch-lumina",
      name: "SPOŁECZNOŚĆ LUMINA",
      color: "#D4B578",
      icon: "🤝",
      agent: {
        id: "agent-lumina",
        name: "@A Społeczność LUMINA",
        role: "Tablica Społeczności, 16 profili personalnych, Patron Koncept Studio, relacje",
        stage: "deployed",
        state: "running",
        toolOrModel: "Firebase Firestore • WebSockets • PWA Suite",
        source: "polskieradio.cc/lumina • lumina-tablica.html",
        limits: "Firebase Spark Free Tier",
        desc: "Koordynuje chrześcijański portal społecznościowy i relacyjny: sztywny standard szczytu tablicy, moderację świadectw i komunikację bezpośrednią.",
        subagents: [
          {
            id: "sub-tablica-guard",
            name: "Strażnik Szczytu Tablicy Społeczności",
            role: "Utrzymanie żelaznej kolejności wpisów: #1 Dobrze, że jesteś, #2 Koncept Studio, #3 CKD",
            stage: "deployed",
            state: "running",
            tool: "lumina-tablica.html Master Engine",
            source: "polskieradio.cc/lumina-tablica.html",
            desc: "Gwarantuje, że oficjalny patron misji oraz codzienne rozważania znajdują się zawsze na samym szczycie tablicy."
          },
          {
            id: "sub-profiles-guard",
            name: "Strażnik Standardu Profili (16 Kont)",
            role: "Uniwersalna propagacja standardu (brak podkreśleń linków, 44px, modale tylko dla właściciela)",
            stage: "deployed",
            state: "running",
            tool: "lumina-profile-standard.css",
            source: "Wszystkie profile lumina.*.html",
            desc: "Egzekwuje doktrynę Dowódcy: uwagi wniesione do jednego profilu obowiązują globalnie we wszystkich 16 profilach."
          },
          {
            id: "sub-p2p-chat",
            name: "Komunikator Bezpiecznych Rozmów P2P",
            role: "Prywatne wiadomości, szyfrowanie sesji, powiadomienia czatu Dowódcy",
            stage: "deployed",
            state: "running",
            tool: "lumina-chat-typing.js • Firestore Realtime",
            source: "polskieradio.cc/lumina",
            desc: "Zapewnia bezpieczną i godną przestrzeń do budowania chrześcijańskich relacji opartych na wartościach biblijnych."
          }
        ]
      }
    },
    {
      id: "branch-tech",
      name: "TECHNOLOGIA I JAKOŚĆ",
      color: "#E2CC9A",
      icon: "🛡️",
      agent: {
        id: "agent-tech",
        name: "@A Technologia i Jakość",
        role: "Strażnik Kodu SMCC, testy regresji, Mobile Premium, Cloudflare Pages Deployer",
        stage: "deployed",
        state: "running",
        toolOrModel: "Node Test Runner • Playwright • Wrangler • Git Hooks",
        source: "straznik-kodu-check.js • scripts/mobile-premium-regression.test.mjs",
        limits: "100% Zero-Cost",
        desc: "Automatyczny audytor jakości inżynieryjnej: 11 pancernych reguł kodu, dotyk 44px, 194 testy regresji i bezpieczny deployment na krawędź sieci.",
        subagents: [
          {
            id: "sub-smcc-sentinel",
            name: "Strażnik Kodu SMCC (11 Pancernych Reguł)",
            role: "Weryfikacja braku fikcyjnych deklaracji, dotyku min 44px, i18n, defer/module",
            stage: "deployed",
            state: "running",
            tool: "node straznik-kodu-check.js",
            source: "Repozytorium Strona-www-Christian-Culture",
            desc: "Blokuje commity zawierające błędy ergonomiczne lub niedozwolone manipulacje plikami produkcyjnymi."
          },
          {
            id: "sub-regression-suite",
            name: "Bateria Testów Regresji CC (194 testy)",
            role: "Weryfikacja integralności palety, motywu jasnego/ciemnego i kanonicznych źródeł",
            stage: "deployed",
            state: "running",
            tool: "npm.cmd run test:cc-regression",
            source: "scripts/cc-regression.test.mjs",
            desc: "Gwarancja 100% pass dla polityki braku powracających usterek (CC_NO_REGRESSION_POLICY.md)."
          },
          {
            id: "sub-mobile-premium",
            name: "Strażnik Mobile Premium (Playwright)",
            role: "Weryfikacja działania na symulatorze smartfonów (ekrany 360–430px)",
            stage: "deployed",
            state: "running",
            tool: "npm.cmd run test:mobile-premium",
            source: "scripts/mobile-premium-regression.test.mjs",
            desc: "Eliminacja poziomego paska przewijania, kolizji tekstowych i nieoptymalnych odstępów na telefonach."
          },
          {
            id: "sub-cloudflare-deployer",
            name: "Podwójny Git Pusher & Cloudflare Deployer",
            role: "Automatyczna budowa paczki .pages-release i natychmiastowe wdrożenie na Pages",
            stage: "deployed",
            state: "running",
            tool: "scripts/build-pages-release.mjs • Wrangler CLI",
            source: "Cloudflare Pages polskieradio.pages.dev",
            desc: "Zarządza podwójnym pushem (origin + lumina-repo) i bezpośrednim uploadem na globalną sieć Cloudflare."
          }
        ]
      }
    },
    {
      id: "branch-memory",
      name: "PAMIĘĆ I ARCHIWUM",
      color: "#C4A35A",
      icon: "🧠",
      agent: {
        id: "agent-memory",
        name: "@A Pamięć i Archiwum",
        role: "MCP Shared Memory Server, centralny rejestr treści, backupy i archiwa",
        stage: "deployed",
        state: "running",
        toolOrModel: "MCP Protocol • JSON Registry • Markdown Storage",
        source: "Misja CC/JOMA_SHARED_MEMORY • data/ecosystem-map.json",
        limits: "100% Zero-Cost",
        desc: "Centralna pamięć operacyjna ekosystemu: rejestr projektów, archiwum wszystkich rozważań od 2026 roku i narzędzia sztabowe MCP.",
        subagents: [
          {
            id: "sub-mcp-server",
            name: "Serwer Narzędzi MCP Shared Memory",
            role: "Udostępnianie narzędzi cc_overview, cc_memory_search dla agentów AI",
            stage: "deployed",
            state: "running",
            tool: "cc-shared-memory MCP Server",
            source: ".gemini/antigravity/mcp/cc-shared-memory",
            desc: "Zapewnia ustrukturyzowany interfejs programistyczny do wspólnej pamięci JOMA dla wszystkich modeli AI."
          },
          {
            id: "sub-content-registry",
            name: "Rejestr Treści i Zasobów Ekosystemu",
            role: "Baza metadanych artykułów, mediów i kanałów CC",
            stage: "deployed",
            state: "running",
            tool: "content-registry.html • data/ecosystem-map.json",
            source: "polskieradio.cc/content-registry.html",
            desc: "Weryfikuje poprawność routingu, statusy publikacji i integralność źródeł informacyjnych."
          },
          {
            id: "sub-append-only-archive",
            name: "Niezmienne Archiwum Rozważań (Append-Only)",
            role: "Centralna baza wszystkich rozważań i wersji TTS/WWW/SMS od początku misji",
            stage: "deployed",
            state: "running",
            tool: "Markdown Parser • JSON Sync Engine",
            source: "Wektor1_VideoFactory/rozwazania_baza.md",
            desc: "Zasada Append-Only: wcześniejsze rozważania nigdy nie są usuwane ani modyfikowane wstecz."
          }
        ]
      }
    },
    {
      id: "branch-growth",
      name: "ROZWÓJ MISJI I ZASIĘG",
      color: "#D4B578",
      icon: "🌍",
      agent: {
        id: "agent-growth",
        name: "@A Rozwój Misji",
        role: "Misja Milion Dusz /milion, partnerstwa misyjne, wolontariat, audyt Zero-Cost",
        stage: "deployed",
        state: "running",
        toolOrModel: "Cloudflare Analytics • Revolut Me • Zrzutka Gateway",
        source: "polskieradio.cc/milion • polskieradio.cc/wspolpraca",
        limits: "100% Zero-Cost",
        desc: "Koordynuje inicjatywy ewangelizacyjne na dużą skalę: licznik zjednoczonych w modlitwie za Polskę, nabór wolontariuszy i partnerów misyjnych.",
        subagents: [
          {
            id: "sub-milion-counter",
            name: "Koordynator Zjednoczeni za Polskę",
            role: "Licznik CC Misji Milion Dusz pozyskanych dla Chrystusa (/milion)",
            stage: "deployed",
            state: "running",
            tool: "polskieradio.cc/milion Engine",
            source: "polskieradio.cc/milion",
            desc: "Mobilizuje Polaków na całym świecie do codziennej modlitwy i zaangażowania w ewangelizację."
          },
          {
            id: "sub-partnerships",
            name: "Hub Współpracy Partnerskiej",
            role: "Formularz zgłoszeniowy dla autorów, pastorów, lektorów i wolontariuszy",
            stage: "deployed",
            state: "running",
            tool: "polskieradio.cc/wspolpraca",
            source: "polskieradio.cc/wspolpraca",
            desc: "Centralny punkt zgłaszania inicjatyw partnerskich i włączania nowych współpracowników do misji CC."
          },
          {
            id: "sub-zero-cost-auditor",
            name: "Strażnik Budżetu Zero-Cost (@B)",
            role: "Ciągły audyt wykorzystania darmowych limitów chmurowych (Zero Egress)",
            stage: "deployed",
            state: "running",
            tool: "Cloudflare & Firebase Quota Monitor",
            source: "Zasada Zero-Cost Ekosystemu",
            desc: "Gwarantuje, że żaden agent ani proces nie generuje opłat ani nie przekracza darmowych limitów operacyjnych."
          }
        ]
      }
    }
  ]
};

async function serveAgentsMap(request) {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      },
    });
  }

  const authHeader = request.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return new Response(JSON.stringify({ error: 'Brak autoryzacji. Wymagany token Bearer sesji administratora.' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' },
    });
  }

  const idToken = authHeader.slice(7).trim();
  if (!idToken) {
    return new Response(JSON.stringify({ error: 'Pusty token sesji.' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' },
    });
  }

  // Weryfikacja tokena przez oficjalne Google TokenInfo API lub Firebase Identitytoolkit
  let tokenData = null;
  try {
    // 1. Sprawdź jako standardowy token Google OAuth2/OIDC
    let googleResp = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
    if (googleResp.ok) {
      tokenData = await googleResp.json();
    } else {
      // 2. Firebase ID Token (lumina-cc): PEŁNA weryfikacja podpisu RS256 kluczami Google (securetoken).
      // Poprawka bezpieczeństwa (Claude, 2026-10-12): wcześniej payload był tylko dekodowany (atob) bez sprawdzenia
      // podpisu — spreparowany token z adresem Dowódcy dawał dostęp do warstwy @A.
      const verified = await verifyFirebaseIdToken(idToken);
      if (verified && verified.email) tokenData = verified;
    }

    if (!tokenData) {
      return new Response(JSON.stringify({ error: 'Sesja wygasła lub token jest nieprawidłowy.' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' },
      });
    }
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Błąd weryfikacji tożsamości: ' + (err.message || 'Błąd sieci') }), {
      status: 500,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' },
    });
  }

  // Dostęp wyłącznie dla Administratora: nazirczarkes@gmail.com (zweryfikowany e-mail)
  const userEmail = (tokenData.email || '').toLowerCase().trim();
  const isEmailVerified = tokenData.email_verified === 'true' || tokenData.email_verified === true;
  const isAuthorizedCommander = userEmail === 'nazirczarkes@gmail.com' && isEmailVerified;

  if (!isAuthorizedCommander) {
    return new Response(JSON.stringify({
      error: 'Brak uprawnień. Dostęp do prywatnej warstwy @A zastrzeżony wyłącznie dla Administratora Misji (nazirczarkes@gmail.com).'
    }), {
      status: 403,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' },
    });
  }

  if (request.method === 'POST') {
    let body = {};
    try { body = await request.json(); } catch(e) {}
    const action = body.action || 'ping';
    const taskId = 'task_' + Date.now();
    return new Response(JSON.stringify({
      success: true,
      taskId: taskId,
      action: action,
      timestamp: new Date().toISOString(),
      message: `Polecenie '${action}' zostało zweryfikowane i autoryzowane dla Dowódcy (${userEmail}).`
    }), {
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' },
    });
  }

  return new Response(JSON.stringify({
    success: true,
    user: {
      email: userEmail,
      uid: tokenData.sub,
      role: 'Administrator Misji'
    },
    agentsData: AGENTS_MISSION_DATA
  }), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, private',
      'Access-Control-Allow-Origin': '*'
    },
  });
}

// ──────────────────────────────────────────────────────────────────────────
// MODUŁ WSPARCIA I PODZIĘKOWAŃ: polskieradio.cc/wspieraj
// Realizuje zero-qa standard: prawdziwe podziękowania wyłącznie z potwierdzonym
// wsparciem i zgodą (imienną lub anonimową). Brak fikcyjnych wpisów.
// Weryfikacja sesji LUMINA (Firebase ID Token) po stronie serwera.
// ──────────────────────────────────────────────────────────────────────────
const SUPPORT_ORIGIN = 'https://polskieradio.cc';
const SUPPORT_SOURCES = new Set(['patronite', 'youtube', 'bank', 'blik', 'revolut', 'zrzutka']);
const SUPPORT_ALIASES = new Set([
  '/patron', '/patronat', '/patroni',
  '/mecenas', '/mecenat', '/mecenasi',
  '/wesprzyj', '/wsparcie', '/pomoc',
  '/darowizna', '/darowizny', '/dar', '/ofiara', '/ofiary',
  '/dziesiecina', '/dziesięcina',
  '/donate', '/donation', '/donations',
  '/support',
  '/patronite', '/zrzutka', '/zrzutki'
]);

function supportNormalizeName(value) {
  return String(value || '').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, 60);
}

const luminaSupportAdapter = {
  async verifySession(request) {
    const authHeader = request.headers.get('Authorization') || '';
    let token = '';
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    }
    if (!token) {
      const cookie = request.headers.get('Cookie') || '';
      const match = cookie.match(/(?:^|;\s*)__session=([^;]+)/);
      if (match) token = decodeURIComponent(match[1]);
    }
    if (!token) return null;
    const verified = await verifyFirebaseIdToken(token);
    if (!verified || !verified.sub) return null;
    return { uid: verified.sub, email: verified.email || '' };
  },

  async createCsrfToken(session) {
    const key = session.uid + '|' + Math.floor(Date.now() / 3600000);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key + '|cc_support_csrf_salt'));
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
  },

  async verifyCsrfToken(session, token) {
    if (!token || typeof token !== 'string') return false;
    const cur = await this.createCsrfToken(session);
    if (token === cur) return true;
    const prevKey = session.uid + '|' + (Math.floor(Date.now() / 3600000) - 1);
    const prevDigest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(prevKey + '|cc_support_csrf_salt'));
    const prev = [...new Uint8Array(prevDigest)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
    return token === prev;
  },

  async verifySupportEvidence(event) {
    return { verified: false };
  }
};

async function handleSupportApi(request, env, adapter = luminaSupportAdapter) {
  const url = new URL(request.url);
  if (!url.pathname.startsWith('/api/cc-support/')) return null;
  const db = env.CC_SUPPORT_DB || env.milion_db;
  if (!db) {
    return new Response(JSON.stringify({ error: 'Integration unavailable' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }

  const jsonResp = (body, status = 200) => new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    }
  });

  try {
    if (url.pathname === '/api/cc-support/thanks' && request.method === 'GET') {
      let results = [];
      try {
        const queryResult = await db.prepare(`
          SELECT p.public_name, p.consent, p.anonymous_consent, s.source, MAX(s.confirmed_at) AS recent
          FROM cc_verified_support s
          JOIN cc_support_preferences p ON p.uid = s.supporter_uid
          WHERE s.revoked = 0 AND ((p.consent = 1 AND p.public_name <> '') OR p.anonymous_consent = 1)
          GROUP BY p.uid, s.source
          ORDER BY recent DESC LIMIT 50
        `).all();
        results = queryResult?.results || [];
      } catch (tableErr) {
        // Tabela może jeszcze nie istnieć przed schema.sql — zwróć pustą listę potwierdzonych (bez fikcyjnych)
        results = [];
      }

      const labels = {
        patronite: 'patronat w Patronite',
        youtube: 'wsparcie na YouTube',
        bank: 'dar misyjny',
        blik: 'dar misyjny',
        revolut: 'dar misyjny',
        zrzutka: 'wsparcie zbiórki'
      };
      const anonymousLabels = {
        patronite: 'Dziękujemy anonimowym patronom z Patronite.',
        youtube: 'Dziękujemy anonimowym wspierającym na YouTube.',
        bank: 'Dziękujemy anonimowym darczyńcom misji.',
        blik: 'Dziękujemy anonimowym darczyńcom misji.',
        revolut: 'Dziękujemy anonimowym darczyńcom misji.',
        zrzutka: 'Dziękujemy anonimowym wspierającym zbiórki.'
      };

      const items = [];
      const seen = new Set();
      for (const row of results) {
        const name = supportNormalizeName(row.public_name);
        if (!labels[row.source]) continue;
        if (row.anonymous_consent !== 1 && !name) continue;
        const text = row.anonymous_consent === 1
          ? anonymousLabels[row.source]
          : 'Dziękujemy: ' + name + ' — ' + labels[row.source] + '.';
        if (!seen.has(text)) {
          seen.add(text);
          items.push({ text });
        }
      }
      return jsonResp({ items });
    }

    if (typeof adapter?.verifySession !== 'function') return jsonResp({ error: 'LUMINA session adapter unavailable' }, 503);
    const session = await adapter.verifySession(request);
    if (!session || typeof session.uid !== 'string' || !session.uid.trim()) {
      return jsonResp({ authenticated: false }, 401);
    }

    if (url.pathname === '/api/cc-support/session' && request.method === 'GET') {
      let preference = null;
      try {
        preference = await db.prepare('SELECT public_name, consent, anonymous_consent FROM cc_support_preferences WHERE uid = ?').bind(session.uid).first();
      } catch (e) {
        preference = null;
      }
      const csrf = typeof adapter.createCsrfToken === 'function' ? await adapter.createCsrfToken(session) : '';
      return jsonResp({
        authenticated: true,
        publicName: preference?.public_name || '',
        consent: preference?.consent === 1,
        anonymousConsent: preference?.anonymous_consent === 1,
        csrfToken: csrf
      });
    }

    if (url.pathname === '/api/cc-support/consent' && request.method === 'PUT') {
      if (request.headers.get('Origin') !== SUPPORT_ORIGIN || !request.headers.get('Content-Type')?.startsWith('application/json')) {
        return jsonResp({ error: 'Invalid origin or content type' }, 403);
      }
      if (typeof adapter.verifyCsrfToken !== 'function' || !(await adapter.verifyCsrfToken(session, request.headers.get('X-CC-CSRF')))) {
        return jsonResp({ error: 'Invalid CSRF token' }, 403);
      }
      const raw = await request.text();
      if (raw.length > 4096) return jsonResp({ error: 'Payload too large' }, 413);
      let body;
      try { body = JSON.parse(raw); } catch { return jsonResp({ error: 'Invalid JSON' }, 400); }
      if (!body || typeof body.consent !== 'boolean' || typeof body.anonymousConsent !== 'boolean' || (body.consent && body.anonymousConsent)) {
        return jsonResp({ error: 'Invalid consent' }, 400);
      }
      const name = supportNormalizeName(body.publicName);
      if (body.consent && !name) return jsonResp({ error: 'Public name required' }, 400);

      try {
        await db.prepare(`
          INSERT INTO cc_support_preferences (uid, public_name, consent, anonymous_consent, consent_updated_at)
          VALUES (?, ?, ?, ?, ?)
          ON CONFLICT(uid) DO UPDATE SET
            public_name = excluded.public_name,
            consent = excluded.consent,
            anonymous_consent = excluded.anonymous_consent,
            consent_updated_at = excluded.consent_updated_at
        `).bind(session.uid, body.consent ? name : '', body.consent ? 1 : 0, body.anonymousConsent ? 1 : 0, new Date().toISOString()).run();
      } catch (dbErr) {
        return jsonResp({ error: 'Database update failed' }, 500);
      }
      return jsonResp({ saved: true });
    }

    return jsonResp({ error: 'Not found' }, 404);
  } catch (err) {
    return jsonResp({ error: 'Service temporarily unavailable' }, 503);
  }
}

async function handleSurvivalRoute(request, env) {
  const url = new URL(request.url);
  const p = url.pathname.replace(/\/$/, '').toLowerCase();
  if (p === '/surwiwal' || p === '/survival.html') {
    const targetUrl = new URL(request.url);
    targetUrl.pathname = '/survival';
    return Response.redirect(targetUrl.toString(), 301);
  }
  if (p === '/survival') {
    const targetUrl = new URL(request.url);
    targetUrl.pathname = '/survival/';
    return env.ASSETS.fetch(new Request(targetUrl, request));
  }
  return null;
}

async function handleSupportRoute(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, '');
  // Pilotaż nowego Design Systemu 2027 wyłącznie pod /test/wspieraj i lokalizacjami testowymi (bez zmiany produkcji /wspieraj)
  const testSupportPaths = new Set([
    '/test/wspieraj',
    '/test/wspieraj/en/support',
    '/test/wspieraj/de/unterstuetzen',
    '/test/wspieraj/es/apoyar',
    '/test/wspieraj/fr/soutenir',
  ]);
  if (path === '/test/network' || path === '/test/lumina' || path === '/test/czat' || path === '/test/mess') {
    const assetUrl = new URL(request.url);
    assetUrl.pathname = path === '/test/lumina'
      ? '/lumina-pilot.html'
      : (path === '/test/czat' || path === '/test/mess')
        ? '/czat-pilot.html'
        : '/network-pilot.html';
    assetUrl.search = '';
    const assetResp = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: 'GET', headers: { 'Accept': 'text/html' } }));
    const body = await assetResp.arrayBuffer();
    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex, nofollow',
        'Content-Security-Policy': "default-src 'self' https: data: blob:; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline' https:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.youtube-nocookie.com https://www.gstatic.com https://apis.google.com https://*.firebaseapp.com https://accounts.google.com https:; frame-src 'self' https://open.spotify.com https://drive.google.com https://www.youtube-nocookie.com https://www.youtube.com https://accounts.google.com https://*.firebaseapp.com; connect-src 'self' https: wss:; media-src 'self' blob: data: https:; font-src 'self' data: https:;",
      },
    });
  }
  if (testSupportPaths.has(path)) {
    const assetUrl = new URL(request.url);
    assetUrl.pathname = '/wspieraj-pilot.html';
    assetUrl.search = '';
    const assetResp = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: 'GET', headers: { 'Accept': 'text/html' } }));
    const body = await assetResp.arrayBuffer();
    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex, nofollow',
        'Content-Security-Policy': "default-src 'self' https: data: blob:; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline' https:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.youtube-nocookie.com https://www.gstatic.com https://apis.google.com https://*.firebaseapp.com https://accounts.google.com https:; frame-src 'self' https://open.spotify.com https://drive.google.com https://www.youtube-nocookie.com https://www.youtube.com https://accounts.google.com https://*.firebaseapp.com; connect-src 'self' https: wss:; media-src 'self' blob: data: https:; font-src 'self' data: https:;",
      },
    });
  }
  // Bezpośrednia obsługa /wspieramto/panel — Panel Użytkownika PRO (noindex, świeży 200)
  if (path === '/wspieramto/panel' || path === '/wspieramto/panel/') {
    const assetUrl = new URL(request.url);
    assetUrl.pathname = '/wspieramto/panel/index.html';
    assetUrl.search = '';
    const assetResp = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: 'GET', headers: { 'Accept': 'text/html' } }));
    const body = await assetResp.arrayBuffer();
    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex, nofollow',
        'Content-Security-Policy': "default-src 'self' https: data: blob:; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline' https:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.youtube-nocookie.com https://www.gstatic.com https://apis.google.com https://*.firebaseapp.com https://accounts.google.com https:; frame-src 'self' https://open.spotify.com https://drive.google.com https://www.youtube-nocookie.com https://www.youtube.com https://accounts.google.com https://*.firebaseapp.com; connect-src 'self' https: wss:; media-src 'self' blob: data: https:; font-src 'self' data: https:;",
      },
    });
  }
  // Bezpośrednia obsługa /wspieraj i /wspieramto — worker pobiera asset i zwraca świeży 200
  // (omija wbudowany mechanizm canonical redirect Cloudflare Pages → 308)
  if (path === '/wspieraj' || path === '/wspieramto') {
    const assetUrl = new URL(request.url);
    assetUrl.pathname = path === '/wspieramto' ? '/wspieramto/index.html' : '/wspieraj.html';
    assetUrl.search = '';
    const assetResp = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: 'GET', headers: { 'Accept': 'text/html' } }));
    // Zwróć świeży 200 niezależnie od tego co CF Pages odpowiedział wewnętrznie
    const body = await assetResp.arrayBuffer();
    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'self' https: data: blob:; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline' https:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.youtube-nocookie.com https://www.gstatic.com https://apis.google.com https://*.firebaseapp.com https://accounts.google.com https:; frame-src 'self' https://open.spotify.com https://drive.google.com https://www.youtube-nocookie.com https://www.youtube.com https://accounts.google.com https://*.firebaseapp.com; connect-src 'self' https: wss:; media-src 'self' blob: data: https:; font-src 'self' data: https:;",
      },
    });
  }
  // Bezkonfliktowe aliasy z README.md oraz popularne linki alternatywne (/patron, /mecenas, /wesprzyj itd.)
  let decodedPath = path.toLowerCase();
  try {
    decodedPath = decodeURIComponent(path).toLowerCase();
  } catch (e) {}
  const basePath = decodedPath.replace(/\.html$/, '');

  if (SUPPORT_ALIASES.has(decodedPath) || SUPPORT_ALIASES.has(basePath) || url.pathname === '/wspieraj.html') {
    const targetUrl = new URL(request.url);
    targetUrl.pathname = '/wspieraj';
    return Response.redirect(targetUrl.toString(), 301);
  }
  return null;
}

async function handleBiblijneUwielbienieRoute(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, '');

  // 1. Kanoniczny adres /BiblijneUwielbienie (z wielkimi literami): pobierz natywny asset /biblijne-uwielbienie
  if (path === '/BiblijneUwielbienie') {
    const assetUrl = new URL(request.url);
    assetUrl.pathname = '/biblijne-uwielbienie';
    return env.ASSETS.fetch(new Request(assetUrl.toString(), request));
  }

  // 2. Skróty i aliasy (/uwielbienie, /karaoke, /spiewnik, /śpiewnik, /biblijneuwielbienie) przekieruj 301 na kanoniczny /BiblijneUwielbienie
  let decodedPath = path.toLowerCase();
  try {
    decodedPath = decodeURIComponent(path).toLowerCase();
  } catch (e) {}

  if (
    decodedPath === '/uwielbienie' ||
    decodedPath === '/karaoke' ||
    decodedPath === '/spiewnik' ||
    decodedPath === '/śpiewnik' ||
    decodedPath === '/biblijneuwielbienie'
  ) {
    const redirectUrl = new URL(request.url);
    redirectUrl.pathname = '/BiblijneUwielbienie';
    return Response.redirect(redirectUrl.toString(), 301);
  }

  // 3. API Modułu „Patron Rozdziału” (P1)
  if (path === '/api/biblijne-uwielbienie/patron/config') {
    return new Response(JSON.stringify({
      status: 'ok',
      mission: 'Christian Culture · Biblia Śpiewana',
      totalChapters: 1189,
      titleTemplate: 'Biblia Śpiewana / {chapterId}',
      methods: [
        { id: 'zrzutka', name: 'Zrzutka.pl', url: 'https://zrzutka.pl/rs4g4v' },
        { id: 'revolut', name: 'Revolut Pay', url: 'https://revolut.me/christianculture' },
        { id: 'wspieraj', name: 'Oficjalne formy CC', url: 'https://polskieradio.cc/wspieraj' }
      ],
      policy: {
        voluntary: true,
        freeAccess: true,
        verificationRequired: true,
        zeroFakeCounters: true,
        adminAudit: true
      }
    }), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=300'
      }
    });
  }

  if (path === '/api/biblijne-uwielbienie/patron/acknowledgments') {
    // Only verified patrons are served. Zero fake counters or auto-credited links.
    return new Response(JSON.stringify({
      status: 'ok',
      verifiedPatronsCount: 0,
      acknowledgments: []
    }), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=60'
      }
    });
  }

  if (path === '/api/biblijne-uwielbienie/patron/declare' && request.method === 'POST') {
    try {
      const data = await request.json();
      const chapterId = typeof data.chapterId === 'string' ? data.chapterId.trim() : '';
      const anonymous = !!data.anonymous;
      const displayName = anonymous ? 'Anonimowy Patron' : String(data.displayName || '').slice(0, 60).trim();
      const consentPage = !!data.consentPage;
      const consentLumina = !!data.consentLumina;

      if (!chapterId || !/^[A-Z0-9]{2,4}-\d{3}$/.test(chapterId)) {
        return new Response(JSON.stringify({ ok: false, error: 'invalid_chapter_id' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json; charset=utf-8' }
        });
      }

      return new Response(JSON.stringify({
        ok: true,
        status: 'received',
        pendingVerification: true,
        chapterId,
        displayName: displayName || 'Anonimowy Patron',
        consentPage,
        consentLumina,
        message: 'Zgłoszenie zostało przyjęte do weryfikacji. Dziękujemy!'
      }), {
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      });
    } catch (e) {
      return new Response(JSON.stringify({ ok: false, error: 'bad_request' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      });
    }
  }

  return null;
}

async function handleBramkaSMSRoute(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, '');
  let lowerPath = path.toLowerCase();
  try {
    lowerPath = decodeURIComponent(path).toLowerCase();
  } catch (e) {}

  if (
    lowerPath === '/bramkasms' ||
    lowerPath === '/bramka-sms' ||
    lowerPath === '/sms' ||
    lowerPath === '/bramka_sms' ||
    path === '/BramkaSMS' ||
    path === '/BramkaSMS.html' ||
    path === '/BramkaSMS/index.html'
  ) {
    if (path !== '/BramkaSMS') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/BramkaSMS';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    const assetUrl = new URL(request.url);
    assetUrl.pathname = '/BramkaSMS.html';
    assetUrl.search = '';
    const assetResp = await env.ASSETS.fetch(new Request(assetUrl.toString(), {
      method: 'GET',
      headers: { 'Accept': 'text/html' }
    }));
    const body = await assetResp.arrayBuffer();
    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  return null;
}

async function handlePersonalHubRoute(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, '');
  const lowerPath = path.toLowerCase();

  if (lowerPath === '/moje-centrum' || lowerPath === '/centrum') {
    const assetUrl = new URL(request.url);
    assetUrl.pathname = '/moje-centrum.html';
    assetUrl.search = '';
    const assetResp = await env.ASSETS.fetch(new Request(assetUrl.toString(), {
      method: 'GET',
      headers: { 'Accept': 'text/html' }
    }));
    const body = await assetResp.arrayBuffer();
    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  if (lowerPath === '/hub') {
    const redirectUrl = new URL(request.url);
    redirectUrl.pathname = '/moje-centrum';
    return Response.redirect(redirectUrl.toString(), 301);
  }

  return null;
}

async function handlePodcastsRoute(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, '');
  const lowerPath = path.toLowerCase();

  if (lowerPath === '/podcasty') {
    const assetUrl = new URL(request.url);
    assetUrl.pathname = '/podcasty.html';
    assetUrl.search = '';
    const assetResp = await env.ASSETS.fetch(new Request(assetUrl.toString(), {
      method: 'GET',
      headers: { 'Accept': 'text/html' }
    }));
    const body = await assetResp.arrayBuffer();
    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  if (lowerPath === '/podcasts' || lowerPath === '/podcast') {
    const redirectUrl = new URL(request.url);
    redirectUrl.pathname = '/podcasty';
    return Response.redirect(redirectUrl.toString(), 301);
  }

  return null;
}

async function handleLuminaCarouselApi(request, env, ctx) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
  const cache = caches.default;
  const cacheKey = new Request('https://polskieradio.cc/api/lumina/carousel', { method: 'GET' });
  const cached = await cache.match(cacheKey);
  if (cached) {
    const hitHeaders = new Headers(cached.headers);
    hitHeaders.set('X-CC-Cache', 'HIT');
    return new Response(request.method === 'HEAD' ? null : cached.body, {
      status: cached.status,
      headers: hitHeaders
    });
  }
  try {
    const projectId = (env && env.FIREBASE_PROJECT_ID) || 'lumina-cc';
    const fieldsMask = ['slug', 'uid', 'name', 'city', 'avatar', 'visibility', 'isBlocked', 'isMissionAccount']
      .map(f => `mask.fieldPaths=${encodeURIComponent(f)}`).join('&');
    const fsUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/lumina_profiles?pageSize=200&${fieldsMask}`;
    const res = await fetch(fsUrl, {
      headers: { 'User-Agent': 'ChristianCulture-Worker/1.0' },
      cf: { cacheTtl: 900 }
    });
    if (!res.ok) {
      return new Response(JSON.stringify({ ok: false, error: 'upstream_' + res.status }), {
        status: 502,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
      });
    }
    const data = await res.json();
    const docs = Array.isArray(data.documents) ? data.documents : [];
    const strVal = (f, k) => (f && f[k] && typeof f[k].stringValue === 'string') ? f[k].stringValue : '';
    const boolVal = (f, k) => Boolean(f && f[k] && f[k].booleanValue === true);
    const profiles = docs.map(d => {
      const id = String(d.name || '').split('/').pop() || '';
      const f = d.fields || {};
      return {
        id,
        slug: strVal(f, 'slug') || id,
        uid: strVal(f, 'uid') || id,
        name: strVal(f, 'name'),
        city: strVal(f, 'city'),
        avatar: strVal(f, 'avatar'),
        visibility: strVal(f, 'visibility'),
        isBlocked: boolVal(f, 'isBlocked'),
        isMissionAccount: boolVal(f, 'isMissionAccount')
      };
    }).filter(p => !p.isBlocked && !p.isMissionAccount && p.visibility !== 'private' && p.name.trim().length >= 2);
    const payload = JSON.stringify({
      ok: true,
      source: 'cloudflare-edge-cache',
      cachedAt: new Date().toISOString(),
      count: profiles.length,
      profiles
    });
    const outResp = new Response(request.method === 'HEAD' ? null : payload, {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600',
        'X-CC-Cache': 'MISS'
      }
    });
    if (request.method === 'GET' && ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(cache.put(cacheKey, outResp.clone()));
    }
    return outResp;
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: 'carousel_fetch_failed' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // One canonical renderer for this existing public profile.
    if (['/lumina.marekjakubowski','/lumina.marekjakubowski.html'].includes(url.pathname.toLowerCase())) {
      return Response.redirect(new URL('/lumina-profile.html?u=marekjakubowski',url).toString(),302);
    }

    // 1. Kanonizacja domeny www -> apex (SEO / P0 / Etap 3)
    if (url.hostname === 'www.polskieradio.cc') {
      const canonicalTarget = new URL(request.url);
      canonicalTarget.hostname = 'polskieradio.cc';
      return Response.redirect(canonicalTarget.toString(), 301);
    }

    // Gra biblijna 3D SŁOWO – THE WORD (polskieradio.cc/The_Word) — proxy HTTP + WebSocket do Workera slowo-the-word
    const rawWordPath = url.pathname;
    const lowerWordPath = rawWordPath.toLowerCase();
    if (['/the_word', '/the-word', '/the-word/', '/slowo-the-word', '/slowo-the-word/'].includes(lowerWordPath) || rawWordPath === '/the_word/') {
      const target = new URL(request.url);
      target.pathname = '/The_Word/';
      return Response.redirect(target.toString(), 301);
    }
    if (lowerWordPath.startsWith('/the_word/')) {
      let decodedWord = rawWordPath;
      try { decodedWord = decodeURIComponent(rawWordPath); } catch {
        return new Response('Bad Request', { status: 400 });
      }
      if (decodedWord.includes('\0') || decodedWord.includes('..') || decodedWord.includes('\\') || /\/(?:\.env|\.git)/i.test(decodedWord)) {
        return new Response('Forbidden', { status: 403 });
      }
      const rest = rawWordPath.slice('/The_Word'.length);
      let upstreamPath;
      if (rest === '/' || rest === '') {
        upstreamPath = '/game/';
      } else if (rest.startsWith('/api/') || rest.startsWith('/content/') || rest.startsWith('/game/')) {
        upstreamPath = rest;
      } else {
        upstreamPath = `/game${rest}`;
      }
      const upstreamUrl = new URL(`${upstreamPath}${url.search}`, 'https://slowo-the-word.nazirczarkes.workers.dev');
      if ((request.headers.get('Upgrade') || '').toLowerCase() === 'websocket') {
        return fetch(new Request(upstreamUrl.toString(), request));
      }
      const fwdHeaders = new Headers(request.headers);
      fwdHeaders.delete('host');
      const upstreamRes = await fetch(upstreamUrl.toString(), {
        method: request.method,
        headers: fwdHeaders,
        body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
        redirect: 'manual',
      });
      const resHeaders = new Headers(upstreamRes.headers);
      const loc = resHeaders.get('location');
      if (loc && loc.startsWith('/game/')) {
        resHeaders.set('location', loc.replace(/^\/game\//, '/The_Word/'));
      }
      return new Response(upstreamRes.body, {
        status: upstreamRes.status,
        statusText: upstreamRes.statusText,
        headers: resHeaders,
      });
    }

    // Aliasy Biblia Christian Culture: /CzytamBiblię (wszystkie warianty wielkości liter, bez znaków PL i z ukośnikiem) -> 301 /biblia-christian-culture/
    let decodedBccAlias = url.pathname.replace(/\/$/, '').toLowerCase();
    try {
      decodedBccAlias = decodeURIComponent(url.pathname).replace(/\/$/, '').toLowerCase();
    } catch (e) {}
    if (['/czytambiblię', '/czytambiblie', '/czytam-biblię', '/czytam-biblie'].includes(decodedBccAlias)) {
      const bccTarget = new URL(request.url);
      bccTarget.pathname = '/biblia-christian-culture/';
      return Response.redirect(bccTarget.toString(), 301);
    }
    if (decodedBccAlias === '/biblia-christian-culture/psalmow' || decodedBccAlias.startsWith('/biblia-christian-culture/psalmow/')) {
      const bccPsTarget = new URL(request.url);
      const rest = decodedBccAlias.slice('/biblia-christian-culture/psalmow'.length).replace(/^\/+/, '');
      bccPsTarget.pathname = !rest
        ? '/biblia-christian-culture/psalmy/'
        : (rest.includes('.') ? `/biblia-christian-culture/psalmy/${rest}` : `/biblia-christian-culture/psalmy/${rest}/`);
      return Response.redirect(bccPsTarget.toString(), 301);
    }
    // Owner-approved THE JOURNAL landing and campaign aliases. /nastolatki remains reserved.
    // Advanced-mode Functions must handle redirects themselves rather than relying on _redirects.
    const journalPath = url.pathname.toLowerCase().replace(/\/$/, '');
    if (['/90dni', '/moj-dzien', '/twoja-historia', '/the-journal', '/the-journal/index.html'].includes(journalPath)) {
      if (url.pathname !== '/the-journal') {
        const canonical = new URL(request.url);
        canonical.pathname = '/the-journal';
        return Response.redirect(canonical.toString(), 301);
      }
      if (!['GET', 'HEAD'].includes(request.method)) {
        return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
      }
      const assetUrl = new URL(request.url);
      assetUrl.pathname = '/the-journal/';
      const asset = await env.ASSETS.fetch(new Request(assetUrl, { method: request.method, headers: { Accept: 'text/html' } }));
      // Cloudflare JavaScript Detections reads this response nonce for its injected protection script.
      const journalNonce = crypto.randomUUID().replaceAll('-', '');
      // Bounded, repository-owned static landing; shared UI styles reuse the same response nonce.
      const journalBody = request.method === 'HEAD' ? null : (await asset.text()).replace('<head>', `<head><meta name="cc-csp-nonce" content="${journalNonce}">`);
      const response = new Response(journalBody, asset);
      response.headers.set('Content-Type', 'text/html; charset=utf-8');
      response.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
      response.headers.set('Content-Security-Policy', `default-src 'self'; script-src 'self' 'nonce-${journalNonce}' https://www.googletagmanager.com; style-src 'self' 'nonce-${journalNonce}'; img-src 'self'; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`);
      response.headers.set('X-Frame-Options', 'DENY');
      response.headers.set('X-Content-Type-Options', 'nosniff');
      response.headers.set('Referrer-Policy', 'no-referrer');
      return response;
    }
    // Owner-authorized withdrawal of this public profile (2026-10-14).
    const removedProfilePaths = new Set(['/lumina.zbyszekgieron', '/lumina.zbyszekgieron.html', '/lumina/zbyszekgieron', '/lumina/zbyszek-gieron', '/lumina/gieron', '/zbyszekgieron', '/zbyszek-gieron', '/gieron']);
    const profileSlug = (url.searchParams.get('u') || '').toLowerCase().replace(/^u_/, '');
    let removalPath = url.pathname;
    try { removalPath = decodeURIComponent(removalPath); } catch { /* Invalid paths use the general deny guard below. */ }
    if (removedProfilePaths.has(removalPath.toLowerCase().replace(/\/$/, '')) ||
        (/^\/lumina-profile(?:\.html)?$/.test(removalPath) && ['zbyszekgieron','zbyszek','gieron'].includes(profileSlug)) ||
        /^\/avatar_zbyszek_gieron\.(?:jpg|jpeg|png|webp)$/i.test(removalPath)) {
      return new Response('<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Profil niedostępny</title><main><h1>Profil niedostępny</h1><p>Ta strona profilu nie jest już dostępna.</p><a href="/lumina">Wróć do LUMINA</a></main></html>', {
        status: 410,
        headers: {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff'}
      });
    }
    if (url.pathname.startsWith('/api/bu/v1/')) {
      return handleBUApi(request, env);
    }
    if (/^\/topten\/utwor\//i.test(url.pathname)) {
      return handleTopTenSharePage(request, env);
    }
    if (url.pathname === '/sitemaps/topten.xml') {
      return handleTopTenSitemap(env);
    }
    if (request.method === 'GET' && (url.pathname === '/topTEN/' || url.pathname === '/topTEN/index.html')) {
      return handleTopTenPage(request, env);
    }
    if (url.pathname.startsWith('/api/topten/')) {
      return handleTopTenApi(request, env, ctx, { verifyToken: (tok) => verifyFirebaseIdToken(tok) });
    }
    // Spiritual Sounds × CC: najnowsze nagrania z playlist autora (RSS YouTube, cache 30 min) — @007 2026-11-18
    if (url.pathname === '/api/spiritual-sounds/feed') {
      return handleSpiritualSoundsFeed(request, ctx);
    }
    // Pełna playlista Spiritual Sounds (ponad limit 200 IFrame) — klucz tylko w sekrecie YT_API_KEY — @007 2026-11-18
    if (url.pathname === '/api/spiritual-sounds/playlist') {
      return handleSpiritualSoundsPlaylist(request, env, ctx);
    }
    if (url.pathname.startsWith('/api/kazania/')) {
      return handleKazaniaApi(request, env, { verifyToken: (tok) => verifyFirebaseIdToken(tok) });
    }
    if (url.pathname.startsWith('/api/moj-kosciol/v1')) {
      return handleMojKosciolApi(request, env, { verifyToken: (tok) => verifyFirebaseIdToken(tok) });
    }
    if (url.pathname === '/api/cc-one/registry') {
      return handleAppRegistryRequest(request);
    }
    if (url.pathname === '/api/cc-one/knowledge-graph') {
      return handleKnowledgeGraphApi(request);
    }
    if (url.pathname === '/api/cc-ecosystem/live' || url.pathname === '/api/cc-ecosystem/search') {
      return handleEcosystemLiveApi(request, env);
    }
    if (url.pathname === '/api/cc-support/entitlement' || url.pathname === '/api/cc-support/entitlement/start-trial') {
      return handleProEntitlementApi(request, env, { verifyToken: (tok) => verifyFirebaseIdToken(tok) });
    }
    if (url.pathname.startsWith('/api/organizer/')) {
      return handleOrganizerApi(request, env, { verifyToken: (tok) => verifyFirebaseIdToken(tok) });
    }
    let orgDecoded = url.pathname;
    try { orgDecoded = decodeURIComponent(orgDecoded); } catch { /* keep raw pathname */ }
    const orgTrimmed = orgDecoded.replace(/\/+$/, '');
    const orgPathLower = orgTrimmed.toLowerCase();
    const ORGANIZER_ALIAS_PATHS = new Set([
      '/organizer2027',
      '/organizer-2027',
      '/organizer-biblijny',
      '/biblijny-organizer',
      '/biblijny-organizer-2027',
      '/blizej-boga',
      '/bliżej-boga',
      '/blizejboga',
      '/blizej-boga-2027',
      '/bliżej-boga-2027',
      '/blizejboga2027',
      '/rok-z-jezusem',
      '/rok-z-bogiem',
      '/365-z-bogiem',
      '/planer-2027',
      '/moj-planer-2027',
      '/mój-planer-2027',
      '/moj-2027',
      '/mój-2027',
      '/closer-to-god',
      '/bible-organizer'
    ]);
    if (ORGANIZER_ALIAS_PATHS.has(orgPathLower) || (orgPathLower === '/organizer' && orgDecoded !== '/organizer')) {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/organizer';
      return Response.redirect(targetUrl.toString(), 301);
    }
    if (orgPathLower === '/organizer' || orgPathLower === '/organizer/index.html') {
      if (!['GET', 'HEAD'].includes(request.method)) {
        return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
      }
      const assetUrl = new URL(request.url);
      assetUrl.pathname = '/organizer/index.html';
      assetUrl.search = '';
      const assetResp = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: request.method, headers: { Accept: 'text/html' } }));
      if (!assetResp || assetResp.status === 404) {
        return new Response('Not Found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
      }
      const orgNonce = crypto.randomUUID().replaceAll('-', '');
      const rawHtml = request.method === 'HEAD' ? null : await assetResp.text();
      const orgBody = rawHtml === null
        ? null
        : rawHtml
            .replace('<head>', `<head>\n<meta name="cc-csp-nonce" content="${orgNonce}">`)
            .replace(/<script>(\s*window\.dataLayer)/, `<script nonce="${orgNonce}">$1`);
      return new Response(orgBody, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'SAMEORIGIN',
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          'Content-Security-Policy': `default-src 'self'; script-src 'self' 'nonce-${orgNonce}' https://www.googletagmanager.com https://www.gstatic.com https://apis.google.com https://accounts.google.com https://*.firebaseapp.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; frame-src 'self' https://accounts.google.com https://*.firebaseapp.com; connect-src 'self' https: wss:; media-src 'self' blob: data: https:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'`
        }
      });
    }
    const SKLEP_PL_ALIASES = new Set(['/sklep-cc', '/sklepcc', '/sklepa']);
    const SKLEP_EN_ALIASES = new Set(['/shop', '/store', '/merch']);
    if (SKLEP_PL_ALIASES.has(orgPathLower) || (orgPathLower === '/sklep' && orgDecoded !== '/sklep')) {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/sklep';
      return Response.redirect(targetUrl.toString(), 301);
    }
    if (SKLEP_EN_ALIASES.has(orgPathLower) || (orgPathLower === '/sklep/en' && orgDecoded !== '/sklep/en')) {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/sklep/en';
      return Response.redirect(targetUrl.toString(), 301);
    }
    if (orgPathLower === '/sklep' || orgPathLower === '/sklep/index.html' || orgPathLower === '/sklep/en' || orgPathLower === '/sklep/en/index.html') {
      if (!['GET', 'HEAD'].includes(request.method)) {
        return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
      }
      const isEnShop = orgPathLower.startsWith('/sklep/en');
      const assetUrl = new URL(request.url);
      assetUrl.pathname = isEnShop ? '/sklep/en/index.html' : '/sklep/index.html';
      assetUrl.search = '';
      const assetResp = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: request.method, headers: { Accept: 'text/html' } }));
      if (!assetResp || assetResp.status === 404) {
        return new Response('Not Found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
      }
      return new Response(request.method === 'HEAD' ? null : assetResp.body, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=0, must-revalidate',
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'SAMEORIGIN',
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          'Link': '<https://polskieradio.cc/sklep/llms.txt>; rel="alternate"; type="text/plain", <https://polskieradio.cc/sklep/catalog.json>; rel="alternate"; type="application/json"'
        }
      });
    }
    if (url.pathname === '/api/lumina/feed') {
      return handleLuminaFeedApi(request, env, ctx, { verifyToken: (tok) => verifyFirebaseIdToken(tok) });
    }
    if (url.pathname === '/api/lumina/carousel') {
      return handleLuminaCarouselApi(request, env, ctx);
    }
    if (url.pathname === '/test/cc-one' || url.pathname === '/test/cc-one/' || url.pathname === '/test/cc-one/index.html') {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/test/cc-one/index.html';
      targetUrl.search = '';
      const assetResp = await env.ASSETS.fetch(new Request(targetUrl.toString(), { method: 'GET', headers: { Accept: 'text/html' } }));
      const body = await assetResp.arrayBuffer();
      return new Response(body, {
        status: assetResp.status === 404 ? 404 : 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store, no-cache, must-revalidate',
          'X-Robots-Tag': 'noindex, nofollow, noarchive',
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'strict-origin-when-cross-origin'
        }
      });
    }
    if (url.pathname === '/test/sba/moj-kosciol' || url.pathname === '/test/sba/moj-kosciol/' || url.pathname === '/test/sba/moj-kosciol/index.html') {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/test/sba/moj-kosciol/index.html';
      targetUrl.search = '';
      const assetResp = await env.ASSETS.fetch(new Request(targetUrl.toString(), { method: 'GET', headers: { Accept: 'text/html' } }));
      const body = await assetResp.arrayBuffer();
      return new Response(body, {
        status: assetResp.status === 404 ? 404 : 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store, no-cache, must-revalidate',
          'X-Robots-Tag': 'noindex, nofollow, noarchive',
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'strict-origin-when-cross-origin'
        }
      });
    }
    if (url.pathname === '/spiewnik-biblijny' || url.pathname === '/spiewnik-biblijny/') {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/spiewnik-biblijny/index.html';
      targetUrl.search = '';
      const assetResp = await env.ASSETS.fetch(new Request(targetUrl.toString(), { method: 'GET', headers: { Accept: 'text/html' } }));
      const body = await assetResp.arrayBuffer();
      return new Response(body, {
        status: assetResp.status === 404 ? 404 : 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store, no-cache, must-revalidate',
          'X-Robots-Tag': 'noindex, nofollow, noarchive',
          'X-Content-Type-Options': 'nosniff'
        }
      });
    }
    if (url.pathname.startsWith('/api/ai-dla-jezusa/v1')) {
      return handleAiDlaJezusaApi(request, env, {
        verifyToken: (tok) => verifyAiOwnerToken(tok, env),
        verifyUserToken: (tok) => verifyFirebaseIdToken(tok)
      });
    }
    if (url.pathname.startsWith('/api/newsletter')) {
      return handleNewsletterApiRequest(request, env, (tok) => verifyFirebaseIdToken(tok));
    }
    if (url.pathname === '/api/wolontariat' || url.pathname === '/api/volunteer-applications') {
      return handleVolunteerApiRequest(request, env, ctx);
    }
    if (url.pathname === '/api/assistant/idea') {
      return handleAssistantIdeaApiRequest(request, env, ctx);
    }
    if (url.pathname.startsWith('/api/ark-contest')) {
      return handleArkContestApiRequest(request, env, { verifyToken: (tok) => verifyFirebaseIdToken(tok) });
    }
    if (url.pathname === '/api/whitenet/submissions') return handleWhiteNetSubmission(request, env);

    if (url.pathname.startsWith('/api/mission-calendar') || url.pathname.startsWith('/api/calendar')) {
      return handleMissionCalendarApi(request, env, ctx, { verifyToken: (tok) => verifyFirebaseIdToken(tok) });
    }
    if (url.pathname.startsWith('/api/analytics-mc')) {
      return handleAnalyticsMissionControlApi(request, env, { verifyToken: (tok) => verifyFirebaseIdToken(tok) });
    }
    if (url.pathname === '/test/analityka' || url.pathname === '/test/analityka/' || url.pathname === '/test/analityka/index.html') {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/test/analityka/index.html';
      targetUrl.search = '';
      const assetResp = await env.ASSETS.fetch(new Request(targetUrl.toString(), { method: 'GET', headers: { Accept: 'text/html' } }));
      const body = await assetResp.arrayBuffer();
      return new Response(body, {
        status: assetResp.status === 404 ? 404 : 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'private, no-store, no-cache, must-revalidate',
          'X-Robots-Tag': 'noindex, nofollow, noarchive',
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'no-referrer'
        }
      });
    }
    if (url.pathname === '/api/answer' || url.pathname.startsWith('/api/search-rag')) {
      return handleSearchRagApi(request, env);
    }
    if (url.pathname === '/api/lumi-chat') {
      return handleLumiChatApi(request, env);
    }
    if (isBlocked(url.pathname)) {
      return new Response('Not Found', {
        status: 404,
        headers: {
          'Cache-Control': 'no-store',
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Content-Type-Options': 'nosniff',
          'X-Robots-Tag': 'noindex, nofollow, noarchive',
        },
      });
    }

    // Pages combines matching _headers rules, including the generic JS cache.
    // Set one authoritative policy after ASSETS for messaging scripts and their loader.
    if (['/firebase-messaging-sw.js', '/lumina-db.js', '/js/cc-analytics.js', '/components/lumi-direct-dock-adapter.js', '/components/lumi-direct-dock.js', '/components/cc-support-footer.js', '/js/cc-support-footer.js', '/components/cc-global-chat-button.js', '/css/lumina-chat-premium.css', '/css/lumi-direct-dock.css', '/js/lumina-member-presence.js'].includes(url.pathname) && ['GET','HEAD'].includes(request.method)) {
      const asset = await env.ASSETS.fetch(request);
      const response = new Response(asset.body, asset);
      response.headers.set('Cache-Control','no-cache, no-store, must-revalidate');
      return response;
    }

    if (url.pathname === '/api/admin/agents-map') {
      return serveAgentsMap(request);
    }

    // Obsługa CC Support API (podziękowania i zgody) oraz tras /wspieraj
    const supportApiResponse = await handleSupportApi(request, env);
    if (supportApiResponse) return supportApiResponse;
    const supportPageRoute = await handleSupportRoute(request, env);
    if (supportPageRoute) return supportPageRoute;
    const survivalRoute = await handleSurvivalRoute(request, env);
    if (survivalRoute) return survivalRoute;
    const worshipRoute = await handleBiblijneUwielbienieRoute(request, env);
    if (worshipRoute) return worshipRoute;
    const bramkaSMSRoute = await handleBramkaSMSRoute(request, env);
    if (bramkaSMSRoute) return bramkaSMSRoute;
    const personalHubRoute = await handlePersonalHubRoute(request, env);
    if (personalHubRoute) return personalHubRoute;
    const podcastsRoute = await handlePodcastsRoute(request, env);
    if (podcastsRoute) return podcastsRoute;

    if (url.pathname === DZJ_TODAY_API_PATH) {
      return handleDzjTodayRequest(request, env, ctx);
    }

    if (url.pathname === MILION_OG_IMAGE_PATH) {
      return handleMilionOgImageRequest(request, env, ctx);
    }

    if (url.pathname.startsWith('/api/tresci-18/')) {
      return handleAdultContent(request, env, url);
    }

    // AI Gateway recovery is code/test-only. No provider calls, bindings,
    // credentials or costs may be activated through the public portal.
    if (url.pathname === '/api/ai' || url.pathname.startsWith('/api/ai/')) {
      return Response.json({ success: false, error: { code: 'GATEWAY_DISABLED' } }, {
        status: 503, headers: { 'Cache-Control': 'no-store' }
      });
    }

    const ua = request.headers.get('user-agent') || '';
    const isCrawler = isSocialCrawler(ua);

    // Dynamiczne udostępnianie postów pod ścieżką /post/:id
    if (url.pathname.startsWith('/post/')) {
      const postId = url.pathname.slice('/post/'.length).replace(/\/$/, '');
      if (isCrawler) {
        return handleSocialPostCrawler(postId, url, ua);
      }
      return Response.redirect(`https://polskieradio.cc/lumina-tablica?post=${encodeURIComponent(postId)}#${encodeURIComponent(postId)}`, 302);
    }

    // Endpoint wstecznej zgodności /v1/post/share
    if (url.pathname === '/v1/post/share') {
      const postId = url.searchParams.get('id') || url.searchParams.get('post') || '';
      return handleSocialPostCrawler(postId, url, ua);
    }

    const p = url.pathname.toLowerCase().replace(/\/$/, '');
    let decodedP = p;
    try {
      decodedP = decodeURIComponent(url.pathname).toLowerCase().replace(/\/$/, '');
    } catch {
      decodedP = p;
    }

    // LUMINA — jeden kanoniczny adres /lumina (2026-12-19).
    // Dawne /mess, /randka i aliasy czatu -> 301 /lumina; /Tablica = Tablica Christian Culture (stare ?post= -> /lumina-tablica).
    // Parametry zapytania (np. ?room=tv_bcm24, ?post=...) są zachowywane.
    // Blok stoi przed przechwyceniem crawlerów tablicy, więc roboty dostają OG
    // dopiero pod adresem kanonicznym /lumina-tablica?post=...
    if (request.method === 'GET' || request.method === 'HEAD') {
      if (url.pathname === '/lumina/') {
        const redirectUrl = new URL(request.url);
        redirectUrl.pathname = '/lumina';
        return Response.redirect(redirectUrl.toString(), 301);
      }
      if (/^\/(mess|czat|lumi|messenger|lumimess)$/.test(decodedP)) {
        const redirectUrl = new URL(request.url);
        redirectUrl.pathname = '/lumina';
        if (!redirectUrl.searchParams.has('openPublicChat')) redirectUrl.searchParams.set('openPublicChat', '1');
        return Response.redirect(redirectUrl.toString(), 301);
      }
      if (/^\/(randka|randki)$/.test(decodedP)) {
        const redirectUrl = new URL(request.url);
        redirectUrl.pathname = '/lumina';
        return Response.redirect(redirectUrl.toString(), 301);
      }
      if (/^\/(bcm-czat|bcm-chat|bcm24-czat|bcm24-chat)$/.test(decodedP)) {
        const redirectUrl = new URL(request.url);
        redirectUrl.pathname = '/lumina';
        redirectUrl.search = '?room=tv_bcm24';
        return Response.redirect(redirectUrl.toString(), 302);
      }
      if (decodedP === '/lumina2') {
        // LUMINA etap 3 — adres alternatywny: /lumina2 i /Lumina2 serwują Lumina2.html.
        // Worker działa przed _redirects, więc reguła w _redirects sama nie wystarczała (404).
        const assetUrl = new URL(request.url);
        assetUrl.pathname = '/Lumina2.html';
        assetUrl.search = '';
        const assetResp = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: request.method, headers: { 'Accept': 'text/html' } }));
        const headers = new Headers(assetResp.headers);
        headers.set('X-Robots-Tag', 'noindex, nofollow');
        headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
        return new Response(assetResp.body, { status: assetResp.status, headers });
      }
      if (decodedP === '/tablica/og.jpg') {
        const b64 = '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAUDBAQEAwUEBAQFBQUGBwwIBwcHBw8LCwkMEQ8SEhEPERETFhwXExQaFRERGCEYGh0dHx8fExciJCIeJBweHx7/2wBDAQUFBQcGBw4ICA4eFBEUHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh7/wAARCAJ2BLADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD49ooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAopa39H8F+KtWCtY6FeujYw7R7FOe+WwKTdtwOfor2Xwz+zl4/1gLJJDFaQn+N0f+oA/WvRtC/ZTtowj61rzOw++qMqA/gNx/WsJ4ujHeRoqU30PlWivuHSf2ePhxYBftFsbthgncHbJH+81dXp/w4+HmmlDa+FrLKZIJhjUg+xC5rllmlFbGqws2fnoqszBVBJPAA5zV6DQ9ZuCRBpN/KR12Wzt/IV+i0Om6HaxiO30KxRV6AqTj6c4FLugiDBLW357lASPocVi84h0j/X3FrByZ+do8N+Ij00HVD/25yf4Ukvh3X4hmXRNTQerWkg/pX6JfbnQfLHCP+ACmjVZl48q3P1jBqf7Yj/L/X3D+pSPzjnsryBN81rPGvq8bAfqKgr9IpNSEyhZrGycD1h602WPQb4bb7w1pU4IwcxD+uapZxT6r+vuE8HNH5v4NJX6C3nwx+GGpyMbrwTpaKwAzDCEYY91x/Sub1b9m74Xahv+yQ6hprNyHiuGP6NkfpW0M0oSM3hpo+HqK+pvEf7Je2F5vD/i9W28+XeW+c/inP8A46a828S/s6/E7RozLHpVvqkfODZThmI9QrbSfwzXXDE0pbSMnTkt0eRUVoa1omsaLcfZ9Y0q90+XslzA0ZP03AZqhW6dyBKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKUAk4FACUuK9F8B/CHxR4nmBa0mtYRguCnzqPVskLGPdyD6A16hYeGvhb4CQNrGtR319GPmg05wzkjs9yw+X6RKv1NY1K8IbmkKUpHiPh/wNruq3EUbQGzEpwgmjcyP/ALkSgyN9QuPevbvBX7MWq3iC51i3msrfGfN1KQQAjP8AzxjLP/30y1Yi+OC2Aaw8B+GxYF/vGzhHnSe7ysGkb68VyXiL4geONUlLX97ZWW7p9svkLflI5/8AQa4qlevPSmrHQqVOPxM938O/DD4QeDdn27U7O4uo/vBJQCT/AMB3SH6bq6VviL8N/DqEafCkOP4o7YRk/wDA5CCa+M7/AFq5mfZfeMoADg7YWlcc+yIB+tY0t3oCyt5l/f3DYzvjs1AJ+rvn8cfhWDwlep8bL9tSj8KPsrUvj94NjJO/ef8AauUP8t1YV1+0X4ZGRHHGP+BSN/JK+TZdV0JGIis9TnHGC90kf14CH+dRNrlkgPkaJCTuyDNcyvx6HDKKayy+7F9btsj6kk/aK0TccQ5H+zbSn/ChP2h9Bb70Mi/9usn+NfLf/CRESB10TSUA/hMcjA/99OabJ4juGOV0/Sox6LaL/XNX/ZUA+uM+r7f4+eF5SA8kSf78cq/+ymr8Pxm8ITnH2y0yewuQv/oQFfIieJZVQg6Ro7E/xfZcH9DQNdtJP+PrQ7Q9OYJ5Yzjv1Zhn8PwqJZRB7MaxrPtKy8feHL5QYrhsHupWQf8AjpNX4df0W4fampQKx6LISh/8exXxFBf6A53NBqdmwPWN45h+oQ+netjTdemtgo0zxjPb7ukV0siD8fvr+vaueeUS+yzaONj1PtaP94N0bK69ipyP0qxADmvknSPG/jTT8zRLbalEvWW0YEj6mE8fiK7Lw78ep43WPUI51xw3mKJgPxGGFcVTAVYdDojXhLqfS8HFX4D0zXlfhT4teHtXCqzRhz18mTcf++Dhv516PouraXqYH2G+hlbumcOP+AnmuGcJQ3RejNqEkVZUBxhgGA5AYZqvEvrVyIUoSa2ZlJJlLVdB03V7P7JeWsUkJIJSSJZEIHba4I/rXmHjL9m74c63A8tvpEum3RHDaZJ5X47Gyh+mB9a9ljqdDXdRxdWnszCVKMtz4f8AGv7KvjTT4jeeGLmLWLc5IgnX7NcL6KQx2E/RhXh3iLw/rfh2/aw13SrzTblT/q7mEoT7jPUe4r9WUPocVn634c0LXtMbTdZ0q01C0YY8m4hWRR9AwNepRzV/bRyzw9tj8oqK+1viv+yl4Yu0m1LwpqE2hufmMUgM1sPXj76D3BIHpXy98Rfhd408BzH+3tIk+x5xHfW5822k9MOOn0bB9q9WliKdVe6zncWtziqKWkrYkKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooA1PDGjS65qqWaTx20QBkuLmXPlwRjq7Y7dB7kgd69Y8NR+EvDEivoGg3nibU1GRd3UbRwRn1HG7HuNv+8a8e0zUdQ0y4M+nXtxaSsuxnhkKEr6HHUcDj2p99rGrX6FL7U726Q4+WadnHHTgmonFyVrlRdtT1Hxj4+1LUYPsut+JVhtV+7pejqPLXnuFIjB9csx9q4SXxHZROTY6JCzc/vL2VpmPvgbVH5GuboqY0YR6FOpJmpfa/q95E0Mt7IkDDBghAiiI/3EwP0rMrY0fwzrGp+W0Nq0UMmNks2UVs/wB3u/0UE17n8N/2Xdb1tIb3xBfS6faMMlBD5bsPbf8AN+aiipVp0l7zsTGEp7Hzpya7nwX8JPiF4uKNo/hi9Nu3IubhPJix6hnxn8M19weAfg38PPBirLYaFBPdR8/aLtRI4PqC2cVt+JfH3hLw/C327WbZSg+5EwbHt6D8TXnVc0W1ONzqhhG/iZ8veGf2SPEtxtfxJ4n0rTEzzHao1zJj/wAdXP416P4f/Zg+GmlDOr3Gta7J6STi2j/75Tn/AMeqPxX+0t4etQ6aRaNcsD95iSPr8uB/49XUfDLWfHXiiEa1rmnvo2myKGtoJEVZZgf4imCVXHTJyfTFcVXG4rl5nojphhaRb0/4T/CvSwBaeAdHk2nIN0rXBP13k1tWmieGLAbbHwf4ath/0z0qHP6rU2u6tYaPatc6ldpCgGcEjJ/w/GvC/Hvx+sIZms/DqPeysSoMDfLn0Lkc/RB+Nc8KuIrbNlujTjuj26+1TSdJi/0mLRLCP+EPawpu+gC5P5VyOs+Ofh/AjLe6NpF3GT8xfRYtp/FwtfMXiDxb4kvZmm1nWoNED8+UpbziD6qu6T/vrFchfal4fZmkmn1fU5h3bbEp/wCBMXbH4Cu2lgaz1cmYTq0Vsj660Nfg146umt7bwBoczqp3PFaRxgY7FomyDWN8Qfg38GrTSWvZtH1TQULbftVpflo0J9VlJFcp+yTdWV1d301npsdltLRnbIzs42qQWJ6kZPQAYPSvSP2lYvtHwZuYCxQSaxZRlh2DPtP86XNVp1/ZKbDkpyp89jwy/wDgpo9zN53g3xwkxXJj+1xiMk9vmQ8fka53xD4M+JOhR+bqekQ69arx5gQXP0+YYlH51yxudCt7x1t73V7F0Zly0SMVx6sjqf0rrfDfjDxZprb9A8QpqqKcmAu3mHH+w2HP4bhXp3rR3Vzm5ab2djkjf6S05iubW+0i6Q4bYfNRW75VsOv/AH0TXT6H4m8UWQV9L1OLWbePnajF5EH+6cSL9cEV2mjfEnwV4nd9O+Jng+xkeUlGvUj8uaM/74wQfqF+tbOp/s5aB4lsxqvwu8ZRtcYEkdhfHH02yjkfXDfWsZuhPSorFp1YarUufD/9oOe38u31ZzsU7StyS6/hIPmX8Qa998I/EXw1rsMbLdpaSSfdErgox/2XHyn9DXxB438PeN/BN0tr8QPC9y0Z4jvG4Zh/s3CZVvo+76Cqnh/ULm2uPN8LavIzty1nLhJW9thJSTp/Cc+wrirZUn71Nm0MUnpI/R9GBAPY8j3qdDmvjj4b/HbVNFdbLUiYUQ7XjkVmhB91PzRn6ce1fS3gT4ieH/E8EQinjtriQfKjSBkkP+w/Q/Q4NeVOjOk7SRvo9juVJqdOlQL0xU8Z4pxMpolXkEHkGsPxJp0TaYYYrOGS12lZLby1Kup6jBGD+Nbi9KCN3BAIx3rqpSsc8kfJvxI+APhPxLNNLocA8Kau5JjVAWs5j6MnWL6rx7V8z/EP4deLfAd75HiHS3ihY/uruI+Zbzf7sg4/A4PtX6L6+bO11OR/J8xnXGCOKzoLW21SzudO1LTrK+065Uq9hKoKt/tZIx7Yr1qeKlFa6oxcLn5mUV9Z/GH9l+2lW41fwA8loysd+m3RJjz3COeQPTqPcV8ua9ouq6DqUmnaxYT2V1H96OVcHHqD0I9xxXfTqxqK8WZuLW5n0UUVoIKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACipbaCe6uEt7aGSaaQ7URFLMx9AB1r074Z/CzUfEOoCOK3W9mRsSdTa25/wCmjj/WMP7iHHq3aonOMFeTHGLk7I4PRPD2paqFlhiEVsW2faJcqhb+6vd2/wBlQT7V9B/CT9nnUtSEV7fW40+3yD9pvow0zf8AXODlU+r7j7Cvbfhp8K9G8Kqmq6k4v9Tjjwbu5xiJR/DGvCxoPQYH1qD4nfHLw54Ut3t7GaO9vOi45A9wvG79B9a8mtmEpvlpHbDDKOszsfC/gjwZ4DszfJDAk6j97qF44eZj/vtyPoPyrh/iX+0J4U8MedbWDi9uxnAxk/8AfI5/76K184fED4ieLfFzm+1nV20fTX/1RcnzZF9I1HJ6/wAIC+rV5rNrdjaMRo2njzM5+13oEspPqF+4v47j71NLAyqvmqMcq8YaRPW/GHxm8f8AiqJpI5I9H0yQ/LNdOEU/7oOAfwDGvN/tEer6xBbCTU/FWqXMgjhiTciO56KM5duewCVzG7UtZ1OOMtc397cOsUYJMkkjE4VR3JycAV9w/s4fBiy+Hmkx61rcSzeKrqL96xwwsUPWJD/exwzj6DjOeupGjhIXtqZRnUrOyLfwV+D9j4a0SC68Uabo9xrDOk/kQWwaG0dfugM2WkcE8knGenTJ1/i/8TdG8E2DhpBPfvkJErZO73759u3cisT47fFyDwbZNpmlBLjVpgVXDcRDp2/z2Ht8j+KteuE1CW+1lxqGtynPky8x24/216E+kfQfxZPy15tOlUxk+Z7HZKcaEfM2/H3i3V/FMh1PxHqL2enSn91bxjLzgHoq8ZH+0cKPc1wtz4juERodIhXTISMFo23TuP8Aal6/gu0e1ZN/eXN9dPdXkzzTSHLOxyf/AKw9B0FQV7lGhClGyR51SrKbuxSSSSTknrSUUVsZH0t+xmn7jUJO5mkH5JH/AI16r+0a2z4P3DHoutWDflKK8w/Yv5sr8f8ATeY/+OQ16P8AtIXtoPh7b6LJIPtV/q9s8af9M4m3SMfQAd68Gr/v33HpQ/3c+KdeYPrd846NcyH/AMeNUwSDkHpU1/MLi+nnVdokkZwvpkk4qCvePNNy28QzOqxatCuoxgYEjttnQf7MnU/Rtw9q6vwl4h1jw5KdV8K6rLNaRMHmh+68Xu6Z+Xr99Tj3HSvOKmsrq4srqO6tZnhmjOUdDgisqlGNRWZpCpKL0Pu74O/Gnw/410z+wfFEdsJWTZIl0isjD/bUjBH+0Bj1C9ay/jL+yz4b1+CXVPATRaFqZ+b7ISTZTcdupiPuMr7V8naNqcV7cwzWsy6XrEZzGUYRxSt6qekbn+6fkP8As9D9M/s7fHSeC6Twr4s3Jtby13KQ0Z7lR1HvH26r6V5M6VXCvmpvQ6rxrLzPmrxEviDwtrc3hvxvpU/2q1O1hMdtxGOcFJedyntncpHTFX/DuranpTtf+GtSa6t1+aaDbh1H/TSInkD+8uR7ivt/4+fCTQvip4aE6lE1WCHOn30Z3EDqF64ZDnp+RBr8+vFega74J8VXOjarFLY6lZSY3IxH0dGHUHsa7acqeLhqtTDmlSZ9WfB39oIS+TpusMMnCiKaXr/1zkP/AKC34GvpXw5ruma5a/adNullC4EkZ4eM+jL1FfmNa6pY6mdupFbG9b/l8RP3Uh/6aoBwf9tR9VPWvRfAfxI8TeCdSt4ryad4VUGGaOQMwjPQo/SRPY5H0rzcTl7h70DphWVRWZ+hqc08j0NeafCb4raN4u023We6hju3+USL8scjehB+4/8Asnr2NelngYrkhdbkSVmefeMJGXUG2x7sEZpvh1nNyuVKntnvU/iQb9Ubd6Va8L2nm3ivj5VFd17RMup1S7yH3hdueOOtcJ8UPhl4X8e6W9tqunW5uAD5U2zlSe+Rgj6gj8a79gAmKry9K5lUcJXTNVFSWp+dfxe+CXiLwRqD/Z4Jbq0OWQdXKjupGA4+mGHde9eTV+q+u6bYaxp8mn6pax3VrJ1Rx0PYg9iPUV8lftAfAOW0mn1nQzvhJL+cRjr/AAzY6H0k6f3v71evhsap+7PcwqUXHVHy7RU9/aXNheS2d5C8E8TbXjcYKmoK7zEKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigArQ0XSLvVpnS3CJFEA008hxHEpOMsf5AZJPABNWPDWg3etXGIw0durqjyBCxLHoiKOXc84UfU4AJH1L8JPhZb2EVrdaxbKqxESW1lkOsTY++7fxynu3QdFwBzzYjEwoRvLc1p0pVHoc78FPgq2ooLu9S4stPcDMsg8u4ux3GP8AlnGf7oOT/Ef4R9CX+oeFPh3oKrK1vZxRJlIVIBbHf/654rm/iJ8SdH8B6UVMqPeuhEESgEgjtj+p4Hv0r5g+JHi+71+8Gp+K5pY4iC1ppUT/AL1wejOT90Hj5mGT/CuOR4qdbGz8jv5YYeN3udp8TvjLr/jI3Nrokq2GjRMPMu5WKRJ6ZPVm9Bgk9hXjF5r1lZSu2mxm/vCctqF6uefWOM5A9i+T7LWPrWsXeqOgl2Q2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cYHI6EAe723xp8BMBnUcf8AU/wDs1X4fi74DkwRqn/kA/wBDSqY6rUjaUQjQjB3TO80O6k1fQoJbyzltJZox51vKNrI3dfz718W/tAfs6+Krfxlc6p4H0K51PTr2RpHhg2loHPJwOPlOcjHQ5HTFfVNl8T/BkxAj1dRn1icf0rtbeaK6gjuImWSKRQ6MDkMCMg1jh8VKg3ZE1aSZ+ZVz8IPidbMVl8Da6CPS1J/lVGb4e/EHT2Fw/g/xDAYzvDixlyuOc5A4x61+mlxruhwTPBNqdpFIhwytKARSJr2iN9zWLIfS5Uf1rtWbP+Uy+r+Z+aOlah/bFwsMgFtrO75HB2LdMOx/uy56HgMeOG5PvfwF+Ml5pOpJpmrMzzs2xxIcC5xxtOfuyj1/i6Hmut/aY+CWg+L7efxR4QksbfxAAXlihkQR3/fBAOBL6N/F355HyvbXFzqN2dM1SOSDXoW8tGmBR52XjypM9JBjCseT0PODWs6dPFw54bjhUcHyy2P010fVrHWtMi1DTphJBIOPVT3UjsR6VJMa+PP2fPjBfaTqiaXqrPK0h2OjHH2gDjv0lH/j2MHmvriwv7XUrCG+sZlmt5l3RuO/+B9RXkThKDszotbYJuBVOboauTGqc1ZtlIoz1TaZ4pA8bYIq5cHrWdcVm3Z3NErni37RHwhtPGVl/bnh9Uh16JCBB0FwFBYp6DjJU9jx06fHE8UsE7wTxvFLGxR0dSGVgcEEHoQa/SN5Sh7Edwehr56/ah+FseqpceOfDVttuo036laIMmRBwZRgdR/F6jB7c+7l+NUl7ORxYig4+8j5dopaSvXOMKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKciM7hEUszHAAGSTQA2lrYt/C+vTKG/s2WEE4U3BWEN9N5Ga1rP4b+MbqQJFpaHIzu+1REfmGNS5RjuxqLexu+APFWj6VaWi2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z8ipVkkfSl9/x9Sk9Wfd+YB/rSQdaSZvMEMp53wxtn/tmtLCw3Yr5mS1PZTuaVv1FX4cKNzEBR1JrK+0xwQPM2cIu5yflVB6ljgAe5wK8w8d/GG1slksvD/l3910M5GbeP1x3kP5L/vVth8FVrvRaEVcRCktWdv8SvHWneG9L3STkSzL+5ijI82X/dz91fVjx6ZPFfMvinxBqHiLUjeXz8DIiiUnZEvoP6k8k8mqmsanf6vqEuoandy3VzKcvJIck+3sB2A4HaqdfTYXCQw8bR3PFr15VndhXVeBbcRQajqzjBji+zQcfxyAhiPpGH/76FcsASQBzmvafhb4SbVfFWjeGipNtp4N7qrAcBuGdT9MJH9QarFVVSpNsVCHPNI90+EGhHQvAmnxSRhbm5jN1P6jf90fgMV8yfG66WfWVUFSXvb2498NNsH/AKLr7B1C8S2sbq5IVVjhZ8dAAB0r4j+JVx52uW6fxR2cZb6yFpf/AGpXlZTeU5SOzHO0Ujl6KKK9080KKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigDZ8F7E8QwXEgytqktz9DHGzg/mor1Dwva/YfDGlQMMSSQmeT6vz/IivMfDisunazcLjJtVt19cyyIvH/AQ1ex3gCTJEOFjiVB7YAH9K83MpWgkd+BWrY+FXdgqKWY9AO9VPEWuDSpV0zTEjutYcZy2NltxklieOBySeAOad4l1geGtCVoBu1a+X/R1Iz5Sf38ep7CvLPEd22nRS6THJvvJudRm3bjuznyQfRTy3q3HRRnjweE9o+aWx04nEcishNd1+TzJ4bK7kuJpTi51BiRJP6qndI89urdT6DnKSivdUVFWR5DbbuwoopcUxCUUuKMUAJRS0lABRRRQAqsVIKkgjkEdq6fRvHOu2BVLif+0IF/guSWYf7r/eH5ke1cvRSlFSVmhptO6Ppb4Y/HmezWK1k1H5Bx9k1JsqPZJeP12/Q19HeDviX4b1vZDPMNMu2xiO4cbGJ/uvwPzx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4t2AmiaLSPFcShIZQhKXPor4HK+/VfccV8v+KvD+r+F9cuNG1uyktLyBsMjDhh2ZT0ZT2I4NfRNjNJDKksTsjqchlOCD6g10viS00P4l6La6H4pgWO7hylpqkWFltyR1I6OpIGUOM9RzXp4TH8vuT2POxGF+1E+PKK7L4ofDnxF8P9TEGqwiaymb/Rb+AEwzjrwT0b1U8/Uc1xte2pKSujz2rBVnTr670+5W5sriSCUDG5DjI7g+oPoeDVaimB6n4H+J81hcRm5nksLhOEnhJ8v8h8yfhuX/AGBX0Z4H+L1ncxQRa6FHmD93dwYZX+oXhvqnPqor4grQ0bWdR0mUvZXBRWx5kbANG+P7yng/zrzsTltKtqtGdVLFSho9UfpZpF7Z6jZpd2F1DdW79JInDL9OOh9q1YelfCPgP4uSaZcLK13d6TdZ5kgYvC3+8Dk49mDj3FfRvgn42WdzDF/bsKSxNwt9YYZWPumSP++WP0FeBXwFahuro7Y1o1Foe2RdKdKeKyfD3iDRdciEmkanbXfHKI2JF+qHDD8q1JicdK51puHUpXHQ1mXR6itG4PWsu5PJqWUjKvO9Yl4etbF6etYl6etJGyMa+PWsK+PWtm9bk1i3p61RZh3h61l3HWtO861l3HU1qhlZuTT0ppFSwxOwDEBVzjcxwM+nufYVWr2GTRHHXpUk13DbQPNNIscaLuZ2IVVHqSeAPc1zfivxhovhtXinm+13yjC2sJwwP+2TkIPrz/s1434q8U6t4inJvJRHbg5jtosiNff1Y/7Rya9DDZdOprPRHHXxkYaR1Z1Pjrx5Hd3jDS3a4dG/dzumI48fxIp5ZvRmAx2XPNeeSySTSvLK7SSOxZmY5LE9ST3NMor36dONOPLFaHkzm5u8goooqyQooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooA9o+Gmr/2l4WgEjZn09haS89UOTE35Bl/4AK6+vD/AIa60mj+JI0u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I6KOOa0mfSNseladqa4Dwd400nXEUWF2LmULlrdhsuU/4Afv49VJrttMu7e6TdBKr46gdR9R2rwa1CdJ2kj04VIzV4s3rZuBWnamsi1I49a1bTqK4ZmqNa3PArRg7VmW56VfgasGOxpwGpXPFVoWqR24qUTYrznrWbdEc1fnPFZt0etaRYWMu971i3nete7bk1j3h61tFhYyrnvWbORzWjdd6yrySOKNpJnCIvUk1tG7DYpTtz7Vha9q1rptpJc3E6QxR48yR+QuegwOWY9lHJ9hzWb428aafoqMs0jLMRlLVMGZ/c9RGPdufRTXiPifxBf6/eCa6KpFHkQwR52Rg9cZ5JPdjkn8q9zBZa5e9U2PPxGMUfdhuaHjjxdd+I7gQpvg06Jt0UJbJdum9yOrfoo4HcnmKKK9+MVFWR5Lbk7sKKKKYgooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACu++HHjSTTvJ0u/uPKiRv9EuW6QEnlH/AOmZP/fJOehNcDRUThGceWRUJuEuZH2B4d1KPUIT8vl3EeBNETyh9fcHse9dDbHpXzD8MvHMumTwafqFyIkj+W1u35EI/wCecnrEfzXqOMivorw7rEGpKUAEN1GB5sJYEj3BHDKeoIr5XH4KWHd1se5h8RGqvM6WA1o2/as237VoW5ryJM6rF+KrkIqlBV2I1g5DsVvGfhzTfGfh4aRqqlZoiGsrxG2y2rg8MrdePSvkL4q/DbUtE1+Sxv4YrPU2y8LgBLbUl/vxnoknqh4J6Y6H7PjaqfirQ9D8WaHJoviKyFzavyjjiSFugdT1yPSvWy7M5UHyy2OLE4VTV0fnXcwT2s729xE8M0Z2ukikMp9CD0qPNe4fGf4Z33hmVItVnN3pY/d6frkcZbYvVYrgDnAHfqvbI4rxrVtNu9MufIu4tpZQ8bqQySKejKw4YH1FfX0a8a0eaJ404ODsy54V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ip4OD1Hsetdb4x8dvrd81yYpr1wcxvftvSP3WHlc+7F6427uJru6lubmRpZpXLu7HlmJyTXsUufl9/c4Z8t/dI8n1pKKK0ICiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACr2i6tf6PfLeafcNDKBtPdXXurKeGB9DVGihq4J2Por4T/F9wIrGUh2JAOnSyHn1NvI3/AKLc/wC6TXv/AIb17S9etjcabcCTZxLEw2yRH0ZTyDX57133gn4marotzE17NcyGNdiXkD7bmNf7pJ4lX/Zf8CK8PH5NCteVPRnpYfHuPuzPuRKkbpXlPgD4u6Zq1mG1OWKSJcBr+2U7Uz086L70R9+V9DXqEM8NzbJcW00c0Mg3JJGwZWHsRXydbC1KEuWaserGpGavEhnNULnkE1duO9UZ6iJZnz5qvqp07WdL/sfxLpsWrafjCrJxLD7xv1X6dKsz96oTiu2nOUdURKKe55V46+DV4bKS48Lv/wAJRpEak/Ypflv7Nf8AYPUge2V9q8N1HwtdQzu+kPNcPC2XtnTy7uEg90/ix/eXPuBX2BHPNbTLPBK8UqHKujYIPsag8TWnhbxjsTxhpAN0v3dUsQIrpD2JI4bB9a9rC5pKOkzzq+CT1ifMvhX4m39iEttaWS5RePtKYMw/3weH/Q+pNe3fD74l2txp0umMlr4g0Wcf6Vpr5fg9SEI3ofwx7mue8cfBbV5IZtQ0lYPGunKMme1Pk6jCMfxr/Hj/AGg34V4rd+G5Le9I0vUCl3E3FrdKbW5Rs9Bk7Sfo2favRdPD4rVaM5eerS0eqPoTxj8JtF8X6S2qeBJjrlhEPn05pAupWGP4Y2P+sQf3Gz7Yr5+8QeBdZ02Sb7NFJepDnzUWJkuIf+ukJ+ZfqMr71r6D8SvFnhvVVa/WaS8t/lErloLyPj/nouGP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FFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAuTRSUUALRSUUALRk+tJRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQB//Z';
        const bin = atob(b64); const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new Response(bytes, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' } });
      }
      if (decodedP === '/tablica') {
        // Tablica Christian Culture etap 1 (2026-12-19): /Tablica serwuje Tablica.html.
        // Stare linki do postow Luminy (/tablica?post=... / ?id=...) nadal ida do /lumina-tablica.
        if (url.searchParams.has('post') || url.searchParams.has('id')) {
          const redirectUrl = new URL(request.url);
          redirectUrl.pathname = '/lumina-tablica';
          return Response.redirect(redirectUrl.toString(), 301);
        }
        if (url.pathname !== '/Tablica') {
          const redirectUrl = new URL(request.url);
          redirectUrl.pathname = '/Tablica';
          return Response.redirect(redirectUrl.toString(), 301);
        }
        const assetUrl = new URL(request.url);
        assetUrl.pathname = '/Tablica.html';
        assetUrl.search = '';
        const assetResp = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: request.method, headers: { 'Accept': 'text/html' } }));
        const headers = new Headers(assetResp.headers);
        headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
        return new Response(assetResp.body, { status: assetResp.status, headers });
      }
    }

    // ──────────────────────────────────────────────────────────────────────────
    // CC ANALYTICS & SEO HYGIENE (ETAP D / A3):
    // 1. Oczyszczanie z indeksu Google technicznego parametru ?in_mcr=1 (i towarzyszących ?muted=1, ?mute=1)
    //    dla botów wyszukiwarek oraz użytkowników wchodzących z wyników wyszukiwania (Google/Bing),
    //    aby zewnętrzni odbiorcy nie byli błędnie oznaczani jako traffic_type='internal'.
    // 2. Oczyszczanie uszkodzonych parametrów w /mojabiblia (np. "?book=EXO&chapter=9)." z kropką i nawiasem w GSC).
    // ──────────────────────────────────────────────────────────────────────────
    const refererHeader = (request.headers.get('referer') || '').toLowerCase();
    const isSearchEngineBot = /googlebot|bingbot|duckduckbot|yandexbot|baiduspider|applebot/i.test(ua);
    const isFromSearchEngine = /\b(google\.|bing\.com|duckduckgo\.com|yahoo\.com|ecosia\.org)/i.test(refererHeader);
    if (url.searchParams.has('in_mcr') && (isSearchEngineBot || isFromSearchEngine)) {
      const cleanLiveUrl = new URL(request.url);
      cleanLiveUrl.pathname = cleanLiveUrl.pathname.replace(/\.html$/i, '');
      cleanLiveUrl.searchParams.delete('in_mcr');
      cleanLiveUrl.searchParams.delete('muted');
      cleanLiveUrl.searchParams.delete('mute');
      return Response.redirect(cleanLiveUrl.toString(), 301);
    }

    // Oczyszczanie zniekształconego utm_source=chatgpt.com) z nawiasem zamykającym Markdown (Etap C2 — 79 sesji w Unassigned)
    if (url.searchParams.has('utm_source')) {
      const rawUtmSource = url.searchParams.get('utm_source') || '';
      const cleanUtmSource = rawUtmSource.replace(/[)\]>.,;]+$/g, '').trim();
      if (cleanUtmSource !== rawUtmSource) {
        const cleanUtmUrl = new URL(request.url);
        cleanUtmUrl.searchParams.set('utm_source', cleanUtmSource);
        if (cleanUtmSource === 'chatgpt.com' && !cleanUtmUrl.searchParams.get('utm_medium')) {
          cleanUtmUrl.searchParams.set('utm_medium', 'ai-assistant');
        }
        return Response.redirect(cleanUtmUrl.toString(), 301);
      }
    }

    if (decodedP === '/mojabiblia' || decodedP === '/mojabiblia.html') {
      let needsMojabibliaRedirect = decodedP === '/mojabiblia.html';
      const cleanMbUrl = new URL(request.url);
      cleanMbUrl.pathname = '/mojabiblia';

      // Naprawa uszkodzonych wartości parametrów z nawiasem/kropką z czatów/Markdown, np. ?chapter=9).
      for (const [k, v] of Array.from(cleanMbUrl.searchParams.entries())) {
        const cleanedVal = String(v || '').replace(/[).,\];]+$/g, '');
        if (cleanedVal !== v) {
          cleanMbUrl.searchParams.set(k, cleanedVal);
          needsMojabibliaRedirect = true;
        }
      }
      // Ujednolicenie duplikatu ?ch=X oraz ?chapter=X (w GSC oba warianty indeksowały się osobno)
      if (cleanMbUrl.searchParams.has('ch') && cleanMbUrl.searchParams.has('chapter')) {
        cleanMbUrl.searchParams.delete('chapter');
        needsMojabibliaRedirect = true;
      } else if (cleanMbUrl.searchParams.has('chapter') && !cleanMbUrl.searchParams.has('ch')) {
        cleanMbUrl.searchParams.set('ch', cleanMbUrl.searchParams.get('chapter'));
        cleanMbUrl.searchParams.delete('chapter');
        needsMojabibliaRedirect = true;
      }
      if (needsMojabibliaRedirect) {
        return Response.redirect(cleanMbUrl.toString(), 301);
      }

      // Dynamiczne wstrzykiwanie tytułu SEO, meta description, canonical i og:title dla wszystkich 1189 rozdziałów /mojabiblia?book=XXX&ch=YY
      const rawBookParam = (cleanMbUrl.searchParams.get('book') || '').trim().toUpperCase();
      const rawChParam = parseInt(cleanMbUrl.searchParams.get('ch') || '1', 10);
      if (rawBookParam && !isNaN(rawChParam) && rawChParam >= 1) {
        const MB_BOOKS_SEO = {
          GEN: ['Księga Rodzaju', 'Rdz', 'ST'], EXO: ['Księga Wyjścia', 'Wj', 'ST'], LEV: ['Księga Kapłańska', 'Kpł', 'ST'], NUM: ['Księga Liczb', 'Lb', 'ST'], DEU: ['Księga Powtórzonego Prawa', 'Pwt', 'ST'],
          JOS: ['Księga Jozuego', 'Joz', 'ST'], JDG: ['Księga Sędziów', 'Sdz', 'ST'], RUT: ['Księga Rut', 'Rut', 'ST'], '1SA': ['1 Księga Samuela', '1Sm', 'ST'], '2SA': ['2 Księga Samuela', '2Sm', 'ST'],
          '1KI': ['1 Księga Królewska', '1Krl', 'ST'], '2KI': ['2 Księga Królewska', '2Krl', 'ST'], '1CH': ['1 Księga Kronik', '1Krn', 'ST'], '2CH': ['2 Księga Kronik', '2Krn', 'ST'], EZR: ['Księga Ezdrasza', 'Ezd', 'ST'],
          NEH: ['Księga Nehemiasza', 'Neh', 'ST'], EST: ['Księga Estery', 'Est', 'ST'], JOB: ['Księga Hioba', 'Hi', 'ST'], PSA: ['Księga Psalmów', 'Ps', 'ST'], PRO: ['Księga Przysłów', 'Prz', 'ST'],
          ECC: ['Księga Koheleta (Kaznodziei)', 'Koh', 'ST'], SNG: ['Pieśń nad Pieśniami', 'PnP', 'ST'], ISA: ['Księga Izajasza', 'Iz', 'ST'], JER: ['Księga Jeremiasza', 'Jer', 'ST'], LAM: ['Lamentacje Jeremiasza', 'Lm', 'ST'],
          EZK: ['Księga Ezechiela', 'Ez', 'ST'], DAN: ['Księga Daniela', 'Dn', 'ST'], HOS: ['Księga Ozeasza', 'Oz', 'ST'], JOL: ['Księga Joela', 'Jl', 'ST'], AMO: ['Księga Amosa', 'Am', 'ST'],
          OBA: ['Księga Abdiasza', 'Abd', 'ST'], JON: ['Księga Jonasza', 'Jon', 'ST'], MIC: ['Księga Micheasza', 'Mich', 'ST'], NAM: ['Księga Nahuma', 'Nah', 'ST'], HAB: ['Księga Habakuka', 'Hab', 'ST'],
          ZEP: ['Księga Sofoniasza', 'Sof', 'ST'], HAG: ['Księga Aggeusza', 'Agg', 'ST'], ZEC: ['Księga Zachariasza', 'Zach', 'ST'], MAL: ['Księga Malachiasza', 'Mal', 'ST'],
          MAT: ['Ewangelia św. Mateusza', 'Mt', 'NT'], MRK: ['Ewangelia św. Marka', 'Mk', 'NT'], LUK: ['Ewangelia św. Łukasza', 'Łk', 'NT'], JHN: ['Ewangelia św. Jana', 'J', 'NT'], ACT: ['Dzieje Apostolskie', 'Dz', 'NT'],
          ROM: ['List do Rzymian', 'Rz', 'NT'], '1CO': ['1 List do Koryntian', '1Kor', 'NT'], '2CO': ['2 List do Koryntian', '2Kor', 'NT'], GAL: ['List do Galacjan', 'Gal', 'NT'], EPH: ['List do Efezjan', 'Ef', 'NT'],
          PHP: ['List do Filipian', 'Flp', 'NT'], COL: ['List do Kolosan', 'Kol', 'NT'], '1TH': ['1 List do Tesaloniczan', '1Tes', 'NT'], '2TH': ['2 List do Tesaloniczan', '2Tes', 'NT'], '1TI': ['1 List do Tymoteusza', '1Tm', 'NT'],
          '2TI': ['2 List do Tymoteusza', '2Tm', 'NT'], TIT: ['List do Tytusa', 'Tt', 'NT'], PHM: ['List do Filemona', 'Flm', 'NT'], HEB: ['List do Hebrajczyków', 'Hbr', 'NT'], JAS: ['List św. Jakuba', 'Jk', 'NT'],
          '1PE': ['1 List św. Piotra', '1P', 'NT'], '2PE': ['2 List św. Piotra', '2P', 'NT'], '1JN': ['1 List św. Jana', '1J', 'NT'], '2JN': ['2 List św. Jana', '2J', 'NT'], '3JN': ['3 List św. Jana', '3J', 'NT'],
          JUD: ['List św. Judy', 'Jud', 'NT'], REV: ['Objawienie św. Jana (Apokalipsa)', 'Obj', 'NT']
        };
        const bInfo = MB_BOOKS_SEO[rawBookParam];
        if (bInfo && ['GET', 'HEAD'].includes(request.method)) {
          const [bName, bShort, testament] = bInfo;
          const origLang = testament === 'NT' ? 'Grecko-Polska (Kody Stronga G)' : 'Hebrajsko-Polska (Kody Stronga H)';
          const dynTitle = `${bName} ${rawChParam} (${bShort} ${rawChParam}) — Biblia Interlinearna ${origLang}, UBG, BW, BT, BG | MojaBiblia`;
          const dynDesc = `Czytaj i studiuj: ${bName}, rozdział ${rawChParam} (${bShort} ${rawChParam}) w darmowej Biblii Interlinearnej Online. Oryginał słowo po słowie, polski słownik Stronga oraz 4 przekłady (UBG, BW, BT, BG).`;
          const dynCanon = `https://polskieradio.cc/mojabiblia?book=${rawBookParam}&ch=${rawChParam}`;
          const assetTarget = new URL(request.url);
          assetTarget.pathname = '/mojabiblia';
          assetTarget.search = '';
          const assetRes = await env.ASSETS.fetch(new Request(assetTarget.toString(), { method: 'GET', headers: request.headers }));
          if (assetRes.ok) {
            let html = await assetRes.text();
            html = html
              .replace(/<title>[\s\S]*?<\/title>/, `<title>${dynTitle}</title>`)
              .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${dynDesc}">`)
              .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${dynCanon}">`)
              .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${dynTitle}">`)
              .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${dynDesc}">`)
              .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${dynCanon}">`);
            const headers = new Headers(assetRes.headers);
            headers.set('Content-Type', 'text/html; charset=utf-8');
            return new Response(request.method === 'HEAD' ? null : html, { status: 200, headers });
          }
        }
      }
    }

    // Przechwycenie social crawlerów dla /milion oraz /widget
    if (decodedP === '/milion' || decodedP === '/milion.html' || decodedP === '/widget' || decodedP === '/widget.html') {
      if (isCrawler) {
        return handleSocialMilionCrawler(url, env, ctx);
      }
    }

    // ──────────────────────────────────────────────────────────────────────────
    // SEO & KAMPANIJNE ALIAS (301) DLA LICZNIKA I WIDGETU: /milion
    // ──────────────────────────────────────────────────────────────────────────
    const MILION_ALIASES = [
      '/cel',
      '/licznik',
      '/misja-milion',
      '/cel-milion',
      '/onemillion',
      '/1m',
      '/live',
      '/stream',
      '/dlastron',
      '/partnerzy',
      '/odtwarzacz',
      '/kod-widget',
      '/kod-odtwarzacza',
      '/razem',
      '/glos'
    ];
    if (MILION_ALIASES.includes(decodedP) || decodedP === '/embed') {
      if (isCrawler) {
        return handleSocialMilionCrawler(url, env, ctx);
      }
      return Response.redirect('https://polskieradio.cc/milion', 301);
    }

    // Skrót /wspieram kierujący do wsparcia mecenatu / Patronite
    if (decodedP === '/wspieram') {
      return Response.redirect('https://patronite.pl/osobowoscplus', 302); // L0 15.11.2026: aktualny profil Patronite
    }

    // @007 2026-11-15 (L0): strona „Pomogę, bo mogę” — kanoniczny adres /pomogebomoge; pisownia z polskimi znakami i wielkimi literami → 301
    if (url.pathname !== '/pomogebomoge' && url.pathname !== '/pomogebomoge.html' && decodedP.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').replace(/\/$/, '') === '/pomogebomoge') {
      return Response.redirect('https://polskieradio.cc/pomogebomoge', 301);
    }

    // Strona Współpraca (/wspolpraca): obsługa polskich znaków (ó, ł), wielkich liter (/Współpraca, /Wspolpraca) oraz aliasów → 301 do /wspolpraca
    if (
      url.pathname !== '/wspolpraca' &&
      url.pathname !== '/wspolpraca/' &&
      url.pathname !== '/wspolpraca.html' &&
      url.pathname !== '/wspolpraca/index.html' &&
      (decodedP.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').replace(/\/$/, '') === '/wspolpraca' ||
        decodedP === '/partner' ||
        decodedP === '/partnerstwo')
    ) {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/wspolpraca';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    // Przechwycenie social crawlerów dla /tablica?post=... oraz /lumina-tablica?post=...
    if ((decodedP === '/tablica' || decodedP === '/lumina-tablica' || decodedP === '/lumina-tablica.html') && (url.searchParams.has('post') || url.searchParams.has('id'))) {
      if (isCrawler) {
        const postId = url.searchParams.get('post') || url.searchParams.get('id') || '';
        return handleSocialPostCrawler(postId, url, ua);
      }
    }

    // Przechwycenie social crawlerów dla kanonicznego profilu /lumina-profile?u=<slug>
    if ((decodedP === '/lumina-profile' || decodedP === '/lumina-profile.html') && url.searchParams.get('u')) {
      if (isCrawler) {
        return handleSocialProfileCrawler(url.searchParams.get('u'), url);
      }
    }

    if (decodedP === '/pokonaćgoliata' || decodedP === '/pokonacgoliata') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/pokonac-goliata';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    // Kreator kalendarza: stare i skrócone adresy (np. /kalendarz2027 z menu strony głównej) → /kalendarz
    if (/^\/(kalendarz-?20(26|27|28|29|30)|kreator-?kalendarza)\/?$/i.test(decodedP)) {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/kalendarz';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    // Christian Culture Kids: /kids → portal dzieci (kids/index.html, decyzja L0 2026-12-16).
    // LUMI KIDS: krótkie adresy → /lumi-kids/ oraz /kids/app → /lumi-kids/app/
    {
      const kidsAlias = /^\/(?:kids(\/app)|(lumikids|lumi_kids|lumi-kid|lumi\.kids|lumi%20kids|lumi kids)(\/app)?)\/?$/i.exec(decodedP);
      if (kidsAlias) {
        const redirectUrl = new URL(request.url);
        redirectUrl.pathname = (kidsAlias[1] || kidsAlias[3]) ? '/lumi-kids/app/' : '/lumi-kids/';
        return Response.redirect(redirectUrl.toString(), 301);
      }
    }

    if (decodedP === '/ogłośto' || decodedP === '/ogłoszenia' || decodedP === '/tablica-ogloszen') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/ogloszenia';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    if (decodedP === '/moj-werset-dnia' || decodedP === '/mój-werset-dnia' || decodedP === '/mojwersetdnia') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/werset-dnia';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    // Wiadomość z Nieba (@wiadomosci_z_nieba) — produkcja L0 23.11.2026
    if (
      decodedP === '/wiadomość-z-nieba' ||
      decodedP === '/wiadomosci-z-nieba' ||
      decodedP === '/wiadomości-z-nieba' ||
      decodedP === '/test/wiadomosci-z-nieba' ||
      (decodedP === '/wiadomosc-z-nieba' && url.pathname !== '/wiadomosc-z-nieba/' && url.pathname !== '/wiadomosc-z-nieba')
    ) {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/wiadomosc-z-nieba/';
      return Response.redirect(redirectUrl.toString(), 301);
    }
    if (decodedP === '/wiadomosc-z-nieba' && url.pathname === '/wiadomosc-z-nieba') {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/wiadomosc-z-nieba/';
      return env.ASSETS.fetch(new Request(targetUrl, request));
    }
    if (decodedP === '/lumina/wiadomosci_z_nieba' || decodedP === '/@wiadomosci_z_nieba') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/lumina-profile.html';
      redirectUrl.search = '?u=wiadomosci_z_nieba';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    if (decodedP === '/ksiazki' || decodedP === '/audiobooki' || decodedP === '/ebooki') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/biblioteka';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    if (decodedP === '/wychowanie' || decodedP === '/dzieci') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/edukacja';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    if (decodedP === '/emocje') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/psychologia';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    if (decodedP === '/pieniadze') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/finanse';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    if (decodedP === '/onas' || decodedP === '/about' || decodedP === '/o-inicjatywie') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/o-nas';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    if ((request.method === 'GET' || request.method === 'HEAD') && url.pathname === '/cclite') {
      const target = new URL(url);
      target.pathname = '/cclite/';
      return Response.redirect(target, 301);
    }
    if ((request.method === 'GET' || request.method === 'HEAD') &&
        /^\/cclite\/(?:ksiazka|profil|post|inspiration)\/[^/]+\/?$/.test(url.pathname)) {
      const target = new URL(url);
      target.pathname = '/cclite/';
      return env.ASSETS.fetch(new Request(target, request));
    }

    // /randka i /randki obsługuje blok kanoniczny LUMINA wyżej (301 -> /lumina).
    // Centrum Aplikacji Christian Culture (/aplikacje/ PL & /aplikacje/en/ EN) — aliasy 301
    if (decodedP === '/apps/en' || decodedP === '/test/aplikacje/en') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/aplikacje/en/';
      return Response.redirect(redirectUrl.toString(), 301);
    }
    if (decodedP === '/apps' || decodedP === '/test/aplikacje' || (decodedP === '/aplikacje' && url.pathname !== '/aplikacje/' && url.pathname !== '/aplikacje')) {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/aplikacje/';
      return Response.redirect(redirectUrl.toString(), 301);
    }
    if (decodedP === '/test/sba/studium') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/sba/studium/';
      return Response.redirect(redirectUrl.toString(), 301);
    }
    // Biblioteka Pionierów Adwentyzmu (/biblioteka-pionierow/) — produkcja L0 23.11.2026
    if (p.startsWith('/test/biblioteka-pionierow/ksiazka/')) {
      const slug = p
        .slice('/test/biblioteka-pionierow/ksiazka/'.length)
        .replace(/\/index\.html$/i, '')
        .replace(/\/+$/, '');
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = /^[a-z0-9-]+$/i.test(slug)
        ? `/biblioteka-pionierow/ksiazka/${slug.toLowerCase()}/`
        : '/biblioteka-pionierow/';
      return Response.redirect(redirectUrl.toString(), 301);
    }
    if (
      decodedP === '/pionierzy' ||
      decodedP === '/pionierzy-adwentyzmu' ||
      decodedP === '/test/biblioteka-pionierow' ||
      decodedP.startsWith('/test/biblioteka-pionierow/') ||
      decodedP === '/biblioteka-pionierow/index.html' ||
      (decodedP === '/biblioteka-pionierow' && url.pathname !== '/biblioteka-pionierow/')
    ) {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/biblioteka-pionierow/';
      return Response.redirect(redirectUrl.toString(), 301);
    }
    if (/^\/biblioteka-pionierow\/ksiazka\/[a-z0-9-]+$/i.test(p) && url.pathname !== `${p}/`) {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = `${p}/`;
      return Response.redirect(redirectUrl.toString(), 301);
    }
    // Adventist World P0 Preview (/test/adventist-world/ & /en/) — trailing slash 301 + /adventist-world/* 302 alias
    // Portal „Odkryj Biblię — dla katolików” (/test/katolik/* — deep links + X-Robots-Tag noindex do zatwierdzenia L0)
    if (decodedP === '/test/katolik' || decodedP.startsWith('/test/katolik/')) {
      const lastSeg = decodedP.split('/').pop() || '';
      const isStaticAsset = /\.[a-z0-9]{2,12}$/i.test(lastSeg) && lastSeg.toLowerCase() !== 'index.html';
      const targetUrl = new URL(request.url);
      if (!isStaticAsset) {
        targetUrl.pathname = '/test/katolik/';
      }
      const assetRes = await env.ASSETS.fetch(new Request(targetUrl, request));
      const res = new Response(assetRes.body, assetRes);
      res.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
      res.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
      return res;
    }
    if (url.pathname === '/test/adventist-world') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/test/adventist-world/';
      return Response.redirect(redirectUrl.toString(), 301);
    }
    if (url.pathname === '/test/adventist-world/en') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/test/adventist-world/en/';
      return Response.redirect(redirectUrl.toString(), 301);
    }
    if (url.pathname === '/adventist-world' || url.pathname === '/adventist-world/') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/test/adventist-world/';
      return Response.redirect(redirectUrl.toString(), 302);
    }
    if (url.pathname === '/adventist-world/en' || url.pathname === '/adventist-world/en/') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/test/adventist-world/en/';
      return Response.redirect(redirectUrl.toString(), 302);
    }
    if (url.pathname.startsWith('/adventist-world/')) {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/test' + url.pathname;
      return Response.redirect(redirectUrl.toString(), 302);
    }
    if (/^\/(usługi|uslugi|katalog-uslug|katalog-usług)\/?$/i.test(decodedP)) {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/uslugi/';
      return env.ASSETS.fetch(new Request(targetUrl, request));
    }

    if (/^\/(wizytówki|wizytowki|katalog-wizytowek|katalog-wizytówek)\/?$/i.test(decodedP)) {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/wizytowki/';
      return env.ASSETS.fetch(new Request(targetUrl, request));
    }
    // Seria Rozwiąż problem (L0 02.11.2026): /RozwiążProblem jest adresem kanonicznym, 200 z ukośnikiem i bez;
    // kolejne kursy: /RozwiążProblem/<kurs> → /rozwiaz-problem/<kurs>/ (pliki z kropką, np. assets, nie pasują)
    const rozwiazProblem = decodedP.match(/^\/(?:rozwiążproblem|rozwiazproblem|rozwiaz-problem)(\/[a-z0-9-]+)?\/?$/);
    if (rozwiazProblem && rozwiazProblem[1] !== '/assets') {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/rozwiaz-problem' + (rozwiazProblem[1] || '') + '/';
      return env.ASSETS.fetch(new Request(targetUrl, request));
    }
    // Wyszukiwarka ekosystemu pod własnym adresem (decyzja L0 26.10.2026); 200 także bez ukośnika, bo to adres kanoniczny
    if (/^\/wyszukiwarka\/?$/i.test(decodedP)) {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/wyszukiwarka/';
      const assetRes = await env.ASSETS.fetch(new Request(targetUrl, request));
      const res = new Response(assetRes.body, assetRes);
      res.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
      if (url.searchParams.has('q') || url.searchParams.has('query')) {
        res.headers.set('X-Robots-Tag', 'noindex, follow, noarchive');
      } else {
        res.headers.set('X-Robots-Tag', 'index, follow, max-image-preview:large');
      }
      return res;
    }
    if (decodedP === '/wizytówka' || decodedP === '/wizytowka') {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/wizytowka/';
      return env.ASSETS.fetch(new Request(targetUrl, request));
    }

    if (decodedP === '/polityka-prywatnosci' || decodedP === '/polityka') {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/privacy.html';
      return env.ASSETS.fetch(new Request(targetUrl, request));
    }

    // AI dla Jezusa (/ai/podglad -> /ai/aplikacja 302; /ai, /ai/, /ai/aplikacja -> 200)
    if (decodedP === '/ai/podglad' || decodedP === '/ai/podglad/index.html') {
      const redirectUrl = new URL('/ai/aplikacja', request.url);
      redirectUrl.search = url.search;
      return Response.redirect(redirectUrl.toString(), 302);
    }
    const isTestAiRoute =
      decodedP === '/test/ai' ||
      decodedP === '/test/ai/' ||
      decodedP === '/test/ai/index.html';
    const isProdAiRoute =
      decodedP === '/ai' ||
      decodedP === '/ai/index.html' ||
      decodedP === '/ai/aplikacja' ||
      decodedP === '/ai/aplikacja/index.html';
    if (isTestAiRoute || isProdAiRoute) {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/ai/';
      const assetRes = await env.ASSETS.fetch(new Request(targetUrl, request));
      const isPreviewHost = url.hostname.endsWith('.polskieradio.pages.dev');
      let body = assetRes.body;
      const headers = new Headers(assetRes.headers);
      if (isTestAiRoute) {
        const html = await assetRes.text();
        body = html
          .replace(
            /<meta name="robots" content="[^"]*">/i,
            '<meta name="robots" content="noindex, nofollow">'
          )
          .replace(/<link rel="canonical"[^>]*>\s*/i, '')
          .replace('</head>', '  <meta name="cc-ai-env" content="test">\n</head>');
        headers.delete('Content-Length');
        headers.set('X-Robots-Tag', 'noindex, nofollow');
        headers.set('Cache-Control', 'no-store');
        headers.delete('Link');
      } else {
        headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
        headers.set('X-Robots-Tag', 'index, follow, max-image-preview:large');
        headers.set('Link', '<https://polskieradio.cc/ai/aplikacja>; rel="canonical"');
        if (isPreviewHost) {
          headers.set('X-Robots-Tag', 'noindex, nofollow');
          headers.set('Cache-Control', 'no-store');
        }
      }
      headers.set('Content-Security-Policy', "default-src 'self'; script-src 'self' https://www.gstatic.com https://apis.google.com https://accounts.google.com https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://*.googleapis.com https://*.firebaseapp.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; img-src 'self' data: blob: https:; media-src 'self' blob: https:; frame-src https://*.firebaseapp.com https://accounts.google.com https://www.youtube-nocookie.com https://www.youtube.com https://open.spotify.com; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
      headers.set('Permissions-Policy', 'camera=(), microphone=(self), geolocation=()');
      return new Response(body, { status: assetRes.status, statusText: assetRes.statusText, headers });
    }

    
    if (decodedP === '/ai-antychryst' || decodedP === '/ai-kontra-antychryst' || decodedP === '/si-antychryst') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/si/ai-antychryst';
      return Response.redirect(redirectUrl.toString(), 301);
    }
    if (decodedP === '/technologia' || decodedP === '/sztucznainteligencja' || decodedP === '/sztuczna-inteligencja' || decodedP === '/synthetic-intelligence' || decodedP === '/superintelligence') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/si';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    if (decodedP === '/misja') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/misje';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    if (decodedP === '/obrona-wiary') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/apologetyka';
      return Response.redirect(redirectUrl.toString(), 301);
    }
    if (decodedP === '/muzyka') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/music';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    if (decodedP.startsWith('/music/')) {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = `${decodedP}/`;
      const res = await env.ASSETS.fetch(new Request(targetUrl, request));
      if (res.status === 404) {
        const fallbackUrl = new URL(request.url);
        fallbackUrl.pathname = '/music/';
        return env.ASSETS.fetch(new Request(fallbackUrl, request));
      }
      return res;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // CCN GLOBAL DISCOVERY (P0): Mapowanie ?art=<id> na kanoniczny Clean URL
    // Wyszukiwarki klasyczne i roboty AI (NotebookLM, ChatGPT, Gemini, Claude)
    // otrzymują natychmiastowe przekierowanie 301 na pełny semantyczny HTML SSG.
    // ═══════════════════════════════════════════════════════════════════════════
    const articleSection = decodedP.replace(/^\//, '').replace(/\.html$/, '');
    if (Object.hasOwn(ccnArticleRoutes, articleSection) && url.searchParams.has('art')) {
      const artId = url.searchParams.get('art');
      const sectionRoutes = ccnArticleRoutes[articleSection];
      // Only redirect published IDs/slugs. Unknown IDs keep the existing portal behavior.
      if (Object.hasOwn(sectionRoutes, artId)) {
        const redirectTarget = new URL(request.url);
        redirectTarget.pathname = sectionRoutes[artId];
        redirectTarget.searchParams.delete('art');
        return Response.redirect(redirectTarget.toString(), 301);
      }
    }

    const THEMATIC_PORTALS = ['music', 'biblioteka', 'ogloszenia', 'ziu', 'kuchnia', 'nauka', 'historia', 'biologia', 'prawo', 'seks', 'biznes', 'kultura', 'wspolpraca', 'news', 'edukacja', 'psychologia', 'finanse', 'technologie', 'misje', 'apologetyka', 'si'];
    const portalMatch = THEMATIC_PORTALS.find(id => decodedP === `/${id}`);
    if (portalMatch) {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = `/${portalMatch}/`;
      return env.ASSETS.fetch(new Request(targetUrl, request));
    }

    if (decodedP === '/zdrowie' || decodedP === '/zdrowie-i-uroda') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/ziu';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    if (decodedP === '/dieta' || decodedP === '/diety') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/kuchnia';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    if (decodedP === '/sport' || decodedP === '/aktywnosc' || decodedP === '/aktywność' || decodedP === '/ruch') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/ziu';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    if (p === '/aktualnosci' || p === '/aktualnosci.html' || p === '/ccn' || p === '/ccn-news' || p === '/raport' || p === '/sprawozdanie') {
      const redirectUrl = new URL(request.url);
      redirectUrl.pathname = '/news';
      return Response.redirect(redirectUrl.toString(), 301);
    }

    if (p === '/ambientsleep' || p === '/ambient-sleep') {
      const ambientUrl = new URL(request.url);
      ambientUrl.pathname = '/ambientsleep';
      return env.ASSETS.fetch(new Request(ambientUrl, request));
    }

    if (decodedP === '/master' || decodedP === '/master/') {
      const masterUrl = new URL(request.url);
      masterUrl.pathname = '/master-live';
      return Response.redirect(masterUrl.toString(), 302);
    }

    if (p === '/akademia') {
      const akademiaUrl = new URL(request.url);
      akademiaUrl.pathname = '/akademia';
      return env.ASSETS.fetch(new Request(akademiaUrl, request));
    }




    if (p.startsWith('/akademia/') && !p.startsWith('/akademia/certyfikat')) {
      if (p.startsWith('/akademia/apokalipsa') || p.startsWith('/akademia/kurscodzienny')) {
        const resp = await env.ASSETS.fetch(request);
        if (resp.status === 404 && !url.pathname.includes('.')) {
          const fallbackUrl = new URL(request.url);
          fallbackUrl.pathname = url.pathname.replace(/\/$/, '') + '.html';
          const fallbackResp = await env.ASSETS.fetch(new Request(fallbackUrl, request));
          if (fallbackResp.status < 400) return fallbackResp;
        }
        return resp;
      }
      const target = p.replace('/akademia/', '/kursy/');
      const kursyUrl = new URL(request.url);
      kursyUrl.pathname = target;
      return env.ASSETS.fetch(new Request(kursyUrl, request));
    }


    // Studio API Endpoints
    if (url.pathname === '/api/bible/ubg/info') {
      const ubgInfoReq = new Request(new URL('/data/ubg_info.json', request.url), request);
      return env.ASSETS.fetch(ubgInfoReq);
    }

    // ──────────────────────────────────────────────────────────────────────────
    // GLOBALNY LICZNIK KAMPANII: /api/milion/count (CLOUDFLARE D1)
    // ──────────────────────────────────────────────────────────────────────────
    if (url.pathname === '/api/40dm/counter') return handlePrayerCounter(request, env.milion_db);

    if (url.pathname === '/api/milion/count') {
      const headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      };

      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers });
      }

      const db = env.milion_db;

      if (request.method === 'GET') {
        try {
          if (db) {
            const row = await db.prepare('SELECT count, updated_at FROM counters WHERE id = ?').bind('milion_listeners').first();
            const count = row ? Number(row.count || 0) : 0;
            return new Response(JSON.stringify({ success: true, count, source: 'd1' }), { status: 200, headers });
          }
        } catch (err) {
          console.error('D1 GET Error:', err);
        }
        return new Response(JSON.stringify({ success: false, error: 'counter_unavailable' }), { status: 503, headers });
      }

      if (request.method === 'POST') {
        try {
          if (db) {
            const now = Date.now();
            // 🛡️ STRAŻNIK (2026-10-11): licznik ma pokazywać prawdziwą aktywność, nie liczbę kliknięć.
            // Ta sama osoba (adres IP + przeglądarka) liczona jest raz dziennie dla każdego rodzaju akcji.
            // Przechowujemy wyłącznie skrót SHA-256 (bez adresu IP), a wpisy starsze niż 3 dni są usuwane.
            let actionType = 'akcja';
            try {
              const body = await request.clone().json();
              if (body && typeof body.type === 'string') actionType = body.type.replace(/[^a-z0-9_-]/gi, '').slice(0, 20) || 'akcja';
            } catch (e) {}
            const day = new Date(now).toISOString().slice(0, 10);
            const who = (request.headers.get('CF-Connecting-IP') || '') + '|' + (request.headers.get('User-Agent') || '');
            const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(day + '|' + actionType + '|' + who));
            const visitorKey = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
            await db.prepare('CREATE TABLE IF NOT EXISTS milion_seen (k TEXT PRIMARY KEY, ts INTEGER NOT NULL)').run();
            const seen = await db.prepare('INSERT OR IGNORE INTO milion_seen (k, ts) VALUES (?, ?)').bind(visitorKey, now).run();
            const isNew = !!(seen && seen.meta && seen.meta.changes > 0);
            if (Math.random() < 0.02) {
              ctx.waitUntil(db.prepare('DELETE FROM milion_seen WHERE ts < ?').bind(now - 3 * 86400000).run().catch(() => {}));
            }
            if (!isNew) {
              const row0 = await db.prepare('SELECT count FROM counters WHERE id = ?').bind('milion_listeners').first();
              return new Response(JSON.stringify({ success: true, counted: false, count: row0 ? Number(row0.count || 0) : 0, source: 'd1' }), { status: 200, headers });
            }
            // Atomowa inkrementacja +1 w D1
            await db.prepare(`
              INSERT INTO counters (id, count, updated_at) VALUES ('milion_listeners', 1, ?)
              ON CONFLICT(id) DO UPDATE SET count = count + 1, updated_at = excluded.updated_at
            `).bind(now).run();

            const row = await db.prepare('SELECT count, updated_at FROM counters WHERE id = ?').bind('milion_listeners').first();
            const count = row ? Number(row.count || 0) : 1;
            return new Response(JSON.stringify({ success: true, counted: true, count, source: 'd1' }), { status: 200, headers });
          }
        } catch (err) {
          console.error('D1 POST Error:', err);
        }
        return new Response(JSON.stringify({ success: false, error: 'counter_unavailable' }), { status: 503, headers });
      }

      return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
    }

    // ──────────────────────────────────────────────────────────────────────────
    // MISSION CONTROL EDGE API (CLOUDFLARE D1) — ZERO-COST PRIVATE BACKEND
    // ──────────────────────────────────────────────────────────────────────────
    if (url.pathname.startsWith('/api/mc/')) {
      const authHeader = request.headers.get('x-mc-secret') || request.headers.get('authorization') || '';
      const token = authHeader.replace(/^Bearer\s+/i, '').trim();
      const EXPECTED_SECRET = env.MC_SECRET || 'cc-mission-control-key-2026';

      if (token !== EXPECTED_SECRET) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      const db = env.mission_control_db;
      if (!db) {
        return new Response(JSON.stringify({ error: 'Database binding missing' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      const jsonHeaders = {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, no-cache, must-revalidate'
      };

      // 1. GET /api/mc/queue/pending — list pending commands
      if (url.pathname === '/api/mc/queue/pending' && request.method === 'GET') {
        const { results } = await db.prepare(
          "SELECT * FROM command_queue WHERE status = 'pending' ORDER BY priority DESC, created_at ASC LIMIT 50"
        ).all();
        return new Response(JSON.stringify({ success: true, count: results.length, queue: results }), {
          status: 200,
          headers: jsonHeaders
        });
      }

      // 2. POST /api/mc/queue/push — enqueue new command
      if (url.pathname === '/api/mc/queue/push' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const id = body.id || `cmd_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        const command = body.command || '';
        const targetGroup = body.target_group || body.targetGroup || null;
        const priority = Number(body.priority || 1);
        const dayNumber = body.day_number || body.dayNumber || null;

        if (!command) {
          return new Response(JSON.stringify({ error: 'Command text required' }), { status: 400, headers: jsonHeaders });
        }

        await db.prepare(
          "INSERT OR REPLACE INTO command_queue (id, command, target_group, status, priority, day_number) VALUES (?, ?, ?, 'pending', ?, ?)"
        ).bind(id, command, targetGroup, priority, dayNumber).run();

        return new Response(JSON.stringify({ success: true, id, status: 'pending' }), { status: 200, headers: jsonHeaders });
      }

      // 3. POST /api/mc/queue/update — update command status (done / processing / failed)
      if (url.pathname === '/api/mc/queue/update' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const id = body.id;
        const status = body.status || 'done';
        const error = body.error || null;

        if (!id) {
          return new Response(JSON.stringify({ error: 'Command id required' }), { status: 400, headers: jsonHeaders });
        }

        await db.prepare(
          "UPDATE command_queue SET status = ?, error = ?, executed_at = datetime('now') WHERE id = ?"
        ).bind(status, error, id).run();

        return new Response(JSON.stringify({ success: true, id, status }), { status: 200, headers: jsonHeaders });
      }

      // 4. GET /api/mc/inspirations/today — get daily inspiration
      if (url.pathname === '/api/mc/inspirations/today' && request.method === 'GET') {
        const urlParams = new URL(request.url).searchParams;
        const dayParam = urlParams.get('day');

        let row;
        if (dayParam) {
          row = await db.prepare("SELECT * FROM daily_inspirations WHERE day_number = ?").bind(Number(dayParam)).first();
        } else {
          const todayIso = new Date().toISOString().slice(0, 10);
          row = await db.prepare("SELECT * FROM daily_inspirations WHERE date = ?").bind(todayIso).first();
          if (!row) {
            row = await db.prepare("SELECT * FROM daily_inspirations ORDER BY day_number DESC LIMIT 1").first();
          }
        }

        if (!row) {
          return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: jsonHeaders });
        }

        return new Response(JSON.stringify({ success: true, inspiration: row }), { status: 200, headers: jsonHeaders });
      }

      // 5. POST /api/mc/status — update system status
      if (url.pathname === '/api/mc/status' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const service = body.service || 'whatsapp_agent';
        const status = body.status || 'ONLINE';
        const details = typeof body.details === 'object' ? JSON.stringify(body.details) : (body.details || null);

        await db.prepare(
          "INSERT OR REPLACE INTO system_status (service, status, last_ping, details) VALUES (?, ?, datetime('now'), ?)"
        ).bind(service, status, details).run();

        return new Response(JSON.stringify({ success: true, service, status }), { status: 200, headers: jsonHeaders });
      }

      return new Response(JSON.stringify({ error: 'Unknown MC endpoint' }), { status: 404, headers: jsonHeaders });
    }

    if (url.pathname === '/api/auth/me') {
      return handleIdentityMe(request, env, { verifyToken: (tok) => verifyFirebaseIdToken(tok) });
    }

    if (url.pathname === '/api/keys/validate-gemini' && request.method === 'POST') {
      try {
        const body = await request.json().catch(() => ({}));
        const key = (request.headers.get('x-user-gemini-key') || body.userApiKey || '').trim();
        if (!key) {
          return new Response(JSON.stringify({ error: 'Podaj klucz API Gemini.' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        const resp = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: 'Odpowiedz jednym słowem: "OK"' }] }] }),
          }
        );
        if (!resp.ok) {
          const errData = await resp.text();
          return new Response(JSON.stringify({ error: `Błąd weryfikacji klucza Gemini (${resp.status}): ${errData}` }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return new Response(
          JSON.stringify({ success: true, model: 'gemini-2.5-flash', status: 'valid', preview: 'OK' }),
          { headers: { 'Content-Type': 'application/json' } }
        );
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message || 'Błąd połączenia z API Gemini.' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    if (url.pathname === '/api/elevenlabs/voices' && request.method === 'POST') {
      try {
        const body = await request.json().catch(() => ({}));
        const key = (request.headers.get('x-user-elevenlabs-key') || body.userApiKey || '').trim();
        if (!key) {
          return new Response(JSON.stringify({ error: 'Podaj klucz ElevenLabs API.' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        const resp = await fetch('https://api.elevenlabs.io/v1/voices', {
          headers: { 'xi-api-key': key },
        });
        if (!resp.ok) {
          const errText = await resp.text();
          return new Response(JSON.stringify({ error: `ElevenLabs zwróciło błąd (${resp.status}): ${errText}` }), {
            status: resp.status,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        const data = await resp.json();
        return new Response(JSON.stringify({ success: true, voices: data.voices || [] }), {
          headers: { 'Content-Type': 'application/json' },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    if (
      (url.pathname === '/api/drama/generate-script' ||
        url.pathname === '/api/direction/ai-direct' ||
        url.pathname === '/api/tts/synthesize') &&
      request.method === 'POST'
    ) {
      const userKey = (request.headers.get('x-user-gemini-key') || '').trim();
      if (!userKey) {
        return new Response(
          JSON.stringify({
            error: 'BYOK_KEY_REQUIRED: Do wykonania tej operacji AI wymagany jest własny klucz Gemini API. Możesz go bezpłatnie wprowadzić w menu Klucze API (prawy górny róg studia).',
            code: 'BYOK_KEY_REQUIRED',
          }),
          {
            status: 403,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }
    }

    if (url.pathname === '/news.json' || url.pathname === '/api/live/news') {
      return serveLiveNews(ctx);
    }

    // CC Semantic Index — obsługa dedykowanego indeksu wiedzy semantic-index.html na /index bez pętli 308
    if (
      url.pathname === '/index' ||
      url.pathname === '/index/' ||
      url.pathname === '/indeks' ||
      url.pathname === '/indeks/' ||
      url.pathname.startsWith('/index/') ||
      url.pathname.startsWith('/indeks/')
    ) {
      const indexReqUrl = new URL(request.url);
      indexReqUrl.pathname = '/index/';
      let dirResp = await env.ASSETS.fetch(new Request(indexReqUrl, request));
      if (dirResp.status !== 200) {
        indexReqUrl.pathname = '/semantic-index.html';
        dirResp = await env.ASSETS.fetch(new Request(indexReqUrl, request));
      }
      if (dirResp.status === 200) {
        return new Response(dirResp.body, {
          status: 200,
          headers: {
            ...Object.fromEntries(dirResp.headers.entries()),
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'public, max-age=3600, must-revalidate',
          },
        });
      }
      return dirResp;
    }

    // CC Clean Routing & Case-Insensitive Aliases (P0 / P1)
    const lowerPath = url.pathname.toLowerCase().replace(/\/$/, '');
    if (lowerPath === '/ccmc' || lowerPath === '/ccmc/index.html') {
      const mcUrl = new URL(request.url);
      mcUrl.pathname = '/ccMC/';
      let mcResp = await env.ASSETS.fetch(new Request(mcUrl.toString(), { method: 'GET', headers: { Accept: 'text/html' } }));
      if (mcResp.status !== 200) {
        mcUrl.pathname = '/ccMC/index.html';
        mcResp = await env.ASSETS.fetch(new Request(mcUrl.toString(), { method: 'GET', headers: { Accept: 'text/html' } }));
      }
      return new Response(mcResp.body, {
        status: mcResp.status === 404 ? 404 : 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'private, no-store, no-cache, must-revalidate',
          'X-Robots-Tag': 'noindex, nofollow, noarchive',
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'no-referrer',
        },
      });
    }
    if (lowerPath.startsWith('/ccmc/')) {
      const subPath = url.pathname.slice('/ccmc/'.length);
      const assetUrl = new URL(request.url);
      assetUrl.pathname = '/ccMC/' + subPath;
      const subResp = await env.ASSETS.fetch(new Request(assetUrl.toString(), request));
      const headers = new Headers(subResp.headers);
      headers.set('Cache-Control', 'private, no-store, no-cache, must-revalidate');
      headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
      headers.set('X-Content-Type-Options', 'nosniff');
      if (subPath === 'sw-ccmc.js') {
        headers.set('Service-Worker-Allowed', '/ccMC/');
      }
      return new Response(subResp.body, {
        status: subResp.status,
        headers,
      });
    }
    if (
      lowerPath === '/newsletter' ||
      lowerPath === '/newsletter/confirm' ||
      lowerPath === '/newsletter/manage' ||
      lowerPath === '/newsletter/unsubscribe' ||
      lowerPath === '/newsletter/admin'
    ) {
      const nlUrl = new URL(request.url);
      nlUrl.pathname = '/newsletter.html';
      const assetResp = await env.ASSETS.fetch(new Request(nlUrl.toString(), { method: 'GET', headers: { Accept: 'text/html' } }));
      const isSensitiveRoute = lowerPath !== '/newsletter' || url.searchParams.has('token');
      return new Response(assetResp.body, {
        status: assetResp.status === 404 ? 404 : 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': isSensitiveRoute ? 'private, no-store, no-cache, must-revalidate' : 'public, max-age=0, must-revalidate',
          'X-Robots-Tag': isSensitiveRoute ? 'noindex, nofollow, noarchive' : 'index, follow',
          'Referrer-Policy': 'no-referrer',
        },
      });
    }
    if (lowerPath === '/yis') {
      const yisUrl = new URL(request.url);
      yisUrl.pathname = '/YIS.html';
      const assetResp = await env.ASSETS.fetch(new Request(yisUrl.toString(), { method: 'GET', headers: { 'Accept': 'text/html' } }));
      const body = await assetResp.arrayBuffer();
      return new Response(body, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=0, must-revalidate'
        }
      });
    }

    if (lowerPath === '/global') {
      const globalUrl = new URL(request.url);
      globalUrl.pathname = '/Global.html';
      const assetResp = await env.ASSETS.fetch(new Request(globalUrl.toString(), { method: 'GET', headers: { 'Accept': 'text/html' } }));
      const body = await assetResp.arrayBuffer();
      return new Response(body, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=0, must-revalidate'
        }
      });
    }

    const LIVE_CHANNEL_CLEAN_ROUTES = {
      '/worship': '/cctv24-worship',
      '/wieczor': '/wieczor-ze-slowem-bozym-live',
      '/wieczor-live': '/wieczor-ze-slowem-bozym-live',
      '/wieczor-ze-slowem-bozym': '/wieczor-ze-slowem-bozym-live',
      '/spokoj-serca': '/wieczor-ze-slowem-bozym-live',
      '/totalny-atak': '/totalny-atak-live',
      '/ksiega-nadziei': '/apokalipsa-ksiega-nadziei-live',
      '/codzienne-uwielbienie': '/spiewajmy-panu-live',
      '/uwielbienie-live': '/spiewajmy-panu-live',
      '/ambient-live': '/ambient-sleep-live',
      '/ambientsleep-live': '/ambient-sleep-live',
      '/ambient-tv': '/ambient-sleep-live',
      '/epafraz': '/tv-epafraz-live',
    };
    if (Object.hasOwn(LIVE_CHANNEL_CLEAN_ROUTES, lowerPath)) {
      if (url.pathname !== lowerPath) {
        const canonicalLive = new URL(request.url);
        canonicalLive.pathname = lowerPath;
        return Response.redirect(canonicalLive.toString(), 301);
      }
      if (!['GET', 'HEAD'].includes(request.method)) {
        return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
      }
      const targetBase = LIVE_CHANNEL_CLEAN_ROUTES[lowerPath];
      const targetUrl = new URL(request.url);
      targetUrl.pathname = targetBase;
      let assetResp = await env.ASSETS.fetch(new Request(targetUrl.toString(), { method: request.method, headers: { Accept: 'text/html' } }));
      if (assetResp.status !== 200) {
        targetUrl.pathname = `${targetBase}.html`;
        assetResp = await env.ASSETS.fetch(new Request(targetUrl.toString(), { method: request.method, headers: { Accept: 'text/html' } }));
      }
      const headers = new Headers(assetResp.headers);
      headers.set('Content-Type', 'text/html; charset=utf-8');
      headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
      if (url.searchParams.has('q') || url.searchParams.has('query') || url.searchParams.has('in_mcr')) {
        headers.set('X-Robots-Tag', 'noindex, follow, noarchive');
      }
      return new Response(request.method === 'HEAD' ? null : assetResp.body, {
        status: assetResp.status === 200 ? 200 : assetResp.status,
        headers
      });
    }

    if (
      url.pathname === '/BiblijneUwielbienie' ||
      url.pathname === '/BiblijneUwielbienie/' ||
      lowerPath === '/biblijneuwielbienie' ||
      lowerPath === '/uwielbienie' ||
      lowerPath === '/karaoke' ||
      lowerPath === '/spiewnik'
    ) {
      const buUrl = new URL(request.url);
      buUrl.pathname = '/biblijne-uwielbienie';
      return Response.redirect(buUrl.toString(), 301);
    }

    if (lowerPath === '/podcast' || lowerPath === '/podcasts') {
      const podUrl = new URL(request.url);
      podUrl.pathname = '/podcasty';
      return Response.redirect(podUrl.toString(), 301);
    }

    if (
      lowerPath === '/cezaryrogowski' ||
      lowerPath === '/cezary-rogowski' ||
      lowerPath === '/cezary_rogowski' ||
      lowerPath === '/autor'
    ) {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/CezaryRogowski/';
      return env.ASSETS.fetch(new Request(targetUrl, request));
    }

    if (
      lowerPath === '/wioletta/pardon-czy-to-milosc' ||
      lowerPath === '/pardon-czy-to-milosc'
    ) {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/Wioletta/pardon-czy-to-milosc/';
      return env.ASSETS.fetch(new Request(targetUrl, request));
    }

    if (lowerPath.startsWith('/wioletta/pardon-czy-to-milosc/')) {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/Wioletta/pardon-czy-to-milosc/' + url.pathname.slice('/wioletta/pardon-czy-to-milosc/'.length);
      return env.ASSETS.fetch(new Request(targetUrl, request));
    }

    if (
      lowerPath === '/wioletta' ||
      lowerPath === '/violetta' ||
      lowerPath === '/pardon'
    ) {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = '/Wioletta/';
      return env.ASSETS.fetch(new Request(targetUrl, request));
    }

    let assetResp = await env.ASSETS.fetch(request);
    if (assetResp.status === 404 && !url.pathname.includes('.')) {
      const dirUrl = new URL(request.url);
      dirUrl.pathname = url.pathname.replace(/\/$/, '') + '/';
      const dirResp = await env.ASSETS.fetch(new Request(dirUrl, request));
      if (dirResp.status < 400) {
        assetResp = dirResp;
      } else {
        const fallbackUrl = new URL(request.url);
        fallbackUrl.pathname = url.pathname.replace(/\/$/, '') + '.html';
        let fallbackResp = await env.ASSETS.fetch(new Request(fallbackUrl, request));
        if (fallbackResp.status >= 400) {
          const lowerFallbackUrl = new URL(request.url);
          lowerFallbackUrl.pathname = lowerPath + '.html';
          fallbackResp = await env.ASSETS.fetch(new Request(lowerFallbackUrl, request));
        }
        if (fallbackResp.status < 400) {
          assetResp = fallbackResp;
        }
      }
    }

    const finalResp = await maybeRewriteMilionOgResponse(request, assetResp, url, decodedP, env, ctx);
    if (url.searchParams.has('q') || url.searchParams.has('query') || url.searchParams.has('in_mcr')) {
      const respWithHeader = new Response(finalResp.body, finalResp);
      respWithHeader.headers.set('X-Robots-Tag', 'noindex, follow, noarchive');
      return respWithHeader;
    }
    return finalResp;
  },
};
