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
import { handleAnkietaSylwesterApi } from './services/ankieta-sylwester/poll-service.js';
import { handleBiblijniWojownicyApi } from './services/biblijni-wojownicy-modlitwy/bwm-service.js';
import { handleSzabatCommunityApi } from './services/szabat-community/szabat-service.js';
import { handleAnalyticsMissionControlApi } from './services/cc-analytics-mc/analytics-mc-service.js';
import { handleKazaniaApi } from './services/kazania/kazania-service.js';
import { handleMojKosciolApi } from './services/moj-kosciol/moj-kosciol-service.js';
import { handleAppRegistryRequest } from './services/cc-one/app-registry.js';
import { handleKnowledgeGraphApi } from './services/cc-one/knowledge-graph-service.js';
import { handleIdentityMe, handleProEntitlementApi } from './services/cc-one/identity-pro-service.js';
import { handleLuminaFeedApi } from './services/lumina-feed/lumina-feed-d1-service.js';
import { handleOrganizerApi } from './services/organizer/organizer-service.js';
import { handleEcosystemLiveApi } from './services/cc-ecosystem-db/live-ecosystem-service.js';
import { handleWikiCultureApi } from './services/wiki-culture/wiki-culture-service.js';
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

    // 0. GA4 Etap 1 — blokada oczywistych skanerów podatności na brzegu (ZERO COST, zero ładowania HTML/GA4; nie blokuje PL/Polonii ani Googlebot/Bingbot)
    const scanPath = url.pathname.toLowerCase();
    if (/^\/(?:wp-login\.php|xmlrpc\.php|wp-admin(?:\/|$)|wp-content(?:\/|$)|wp-includes(?:\/|$)|phpmyadmin(?:\/|$)|pma(?:\/|$)|adminer(?:\.php)?$|wlwmanifest\.xml$|\.aws(?:\/|$)|\.htaccess$|\.htpasswd$|vendor\/phpunit(?:\/|$)|composer\.(?:json|lock)$)/.test(scanPath)) {
      return new Response('Not Found', {
        status: 404,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600', 'X-Robots-Tag': 'noindex' }
      });
    }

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
    if (['/slowoposlowie', '/slowo-po-slowie', '/słowoposłowie'].includes(decodedBccAlias)) {
      const series = new URL(request.url);
      series.pathname = '/SłowopoSłowie/';
      if (series.pathname !== url.pathname) return Response.redirect(series.href, 301);
    }
    if (decodedBccAlias.startsWith('/news/')) {
      const rawCity = decodedBccAlias.slice('/news/'.length);
      const normCity = rawCity
        .replace(/_/g, '-')
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/ł/g, 'l');
      const citySlugs = new Set([
        'warszawa','krakow','lodz','wroclaw','poznan','gdansk','szczecin','bydgoszcz','lublin',
        'bialystok','katowice','gdynia','czestochowa','radom','torun','kielce','rzeszow','olsztyn',
        'opole','zielona-gora','gorzow-wielkopolski','ostrowiec-swietokrzyski','stalowa-wola',
        'londyn','chicago','toronto','dilbeek','dublin','berlin','oslo','amsterdam','bruksela','nowy-jork',
        'swiat'
      ]);
      const aliasMap = {
        'london': '/news/londyn/',
        'bruxelles': '/news/bruksela/',
        'brussels': '/news/bruksela/',
        'new-york': '/news/nowy-jork/',
        'new_york': '/news/nowy-jork/'
      };
      if (aliasMap[rawCity]) {
        const aTarget = new URL(request.url);
        aTarget.pathname = aliasMap[rawCity];
        return Response.redirect(aTarget.href, 301);
      }
      if (citySlugs.has(normCity) && rawCity !== normCity) {
        const cityTarget = new URL(request.url);
        cityTarget.pathname = `/news/${normCity}/`;
        return Response.redirect(cityTarget.href, 301);
      }
    }
    const intlAliases = {
      '/en/news/londyn': '/en/news/london/',
      '/en/news/nowy-jork': '/en/news/new-york/',
      '/fr/news/bruksela': '/fr/news/bruxelles/'
    };
    if (intlAliases[decodedBccAlias]) {
      const iTarget = new URL(request.url);
      iTarget.pathname = intlAliases[decodedBccAlias];
      return Response.redirect(iTarget.href, 301);
    }
    if (decodedBccAlias === '/news/dilbeek' && url.pathname !== '/news/dilbeek/' && url.pathname !== '/news/dilbeek') {
      const dbPl = new URL(request.url);
      dbPl.pathname = '/news/dilbeek/';
      return Response.redirect(dbPl.href, 301);
    }
    if (decodedBccAlias === '/nl/news/dilbeek' && url.pathname !== '/nl/news/dilbeek/' && url.pathname !== '/nl/news/dilbeek') {
      const dbNl = new URL(request.url);
      dbNl.pathname = '/nl/news/dilbeek/';
      return Response.redirect(dbNl.href, 301);
    }
    if (['/czytambiblię', '/czytambiblie', '/czytam-biblię', '/czytam-biblie'].includes(decodedBccAlias)) {
      const bccTarget = new URL(request.url);
      bccTarget.pathname = '/biblia-christian-culture/';
      return Response.redirect(bccTarget.toString(), 301);
    }
    if (decodedBccAlias === '/studium' || url.pathname === '/biblia-christian-culture/studium') {
      const studiumTarget = new URL(request.url);
      studiumTarget.pathname = '/biblia-christian-culture/studium/';
      return Response.redirect(studiumTarget.toString(), 301);
    }
    if (decodedBccAlias === '/biblia-christian-culture/psalmow' || decodedBccAlias.startsWith('/biblia-christian-culture/psalmow/')) {
      const bccPsTarget = new URL(request.url);
      const rest = decodedBccAlias.slice('/biblia-christian-culture/psalmow'.length).replace(/^\/+/, '');
      bccPsTarget.pathname = !rest
        ? '/biblia-christian-culture/psalmy/'
        : (rest.includes('.') ? `/biblia-christian-culture/psalmy/${rest}` : `/biblia-christian-culture/psalmy/${rest}/`);
      return Response.redirect(bccPsTarget.toString(), 301);
    }
    if (decodedBccAlias.startsWith('/biblia-christian-culture/')) {
      const bccBookAliases = {
        'rodzaju': '1-mojzeszowa',
        'wyjscia': '2-mojzeszowa',
        'kaplanska': '3-mojzeszowa',
        'liczb': '4-mojzeszowa',
        'powtorzonego-prawa': '5-mojzeszowa',
        'kaznodziei': 'koheleta',
        'dzieje': 'dzieje-apostolskie',
        'galacjan': 'galatow',
        'apokalipsa': 'objawienie',
      };
      const bccSub = decodedBccAlias.slice('/biblia-christian-culture/'.length);
      const slashIdx = bccSub.indexOf('/');
      const aliasSlug = slashIdx === -1 ? bccSub : bccSub.slice(0, slashIdx);
      const aliasTarget = bccBookAliases[aliasSlug];
      if (aliasTarget) {
        const rest = slashIdx === -1 ? '' : bccSub.slice(slashIdx + 1).replace(/^\/+/, '');
        const bccAliasTarget = new URL(request.url);
        bccAliasTarget.pathname = !rest
          ? `/biblia-christian-culture/${aliasTarget}/`
          : (rest.includes('.') ? `/biblia-christian-culture/${aliasTarget}/${rest}` : `/biblia-christian-culture/${aliasTarget}/${rest}/`);
        return Response.redirect(bccAliasTarget.toString(), 301);
      }
      if (bccSub === 'malachiasza/4' || bccSub === 'malachiasza/4/tekst') {
        const bccMalTarget = new URL(request.url);
        bccMalTarget.pathname = bccSub === 'malachiasza/4/tekst'
          ? '/biblia-christian-culture/malachiasza/3/tekst/'
          : '/biblia-christian-culture/malachiasza/3/';
        return Response.redirect(bccMalTarget.toString(), 301);
      }
    }
    // Optymalizacja GA4 etap 1c 2026-12-21: kanonizacja znanych ścieżek (301, query zachowany).
    const ccCanonical301 = {
      '/Fundacja': '/fundacja/', '/Fundacja/': '/fundacja/', '/fundacja.html': '/fundacja/',
      '/fundacja/index.html': '/fundacja/', '/biblia-audio.html': '/biblia-audio',
      '/biblia-audio/index.html': '/biblia-audio', '/wyszukiwarka.html': '/wyszukiwarka',
      '/wyszukiwarka/index.html': '/wyszukiwarka', '/tvw-women-live/': '/tvw-women-live',
      '/master-live/': '/master-live', '/mojabiblia/': '/mojabiblia', '/MojaBiblia': '/mojabiblia',
    };
    if (ccCanonical301[url.pathname]) {
      const ccTarget = new URL(request.url);
      ccTarget.pathname = ccCanonical301[url.pathname];
      return Response.redirect(ccTarget.toString(), 301);
    }
    // Błogosławieństwo z imieniem: alias z polskimi znakami -> kanoniczny adres bez polskich znaków.
    // Parametry osobiste (?dla=Imię&od=Imię) i UTM zostają zachowane, bo zmieniamy tylko pathname.
    let decodedBlogoslawienstwo = url.pathname.replace(/\/$/, '').toLowerCase();
    try {
      decodedBlogoslawienstwo = decodeURIComponent(url.pathname).replace(/\/$/, '').toLowerCase();
    } catch (e) {}
    if (
      decodedBlogoslawienstwo === '/błogosławieństwo' ||
      (decodedBlogoslawienstwo === '/blogoslawienstwo' && url.pathname !== '/blogoslawienstwo')
    ) {
      const blogoslawienstwoTarget = new URL(request.url);
      blogoslawienstwoTarget.pathname = '/blogoslawienstwo';
      return Response.redirect(blogoslawienstwoTarget.toString(), 301);
    }
    // Poranki z Jezusem — 365 dni Bożych inspiracji: aliasy UTF-8 i ASCII -> kanoniczny /bozeporanki.
    // Parametry (?dzien=YYYY-MM-DD, ?d=NNN, UTM) zostają zachowane.
    let decodedBozePoranki = url.pathname.replace(/\/$/, '').toLowerCase();
    try {
      decodedBozePoranki = decodeURIComponent(url.pathname).replace(/\/$/, '').toLowerCase();
    } catch (e) {}
    if (
      decodedBozePoranki === '/bożeporanki' ||
      (decodedBozePoranki === '/bozeporanki' && url.pathname !== '/bozeporanki')
    ) {
      const bozePorankiTarget = new URL(request.url);
      bozePorankiTarget.pathname = '/bozeporanki';
      return Response.redirect(bozePorankiTarget.toString(), 301);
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
    if (url.pathname.startsWith('/api/wiki/') || url.pathname === '/api/wiki') {
      return handleWikiCultureApi(request, env, { verifyToken: (tok) => verifyFirebaseIdToken(tok) });
    }
    if (url.pathname === '/wiki/sitemap.xml') {
      return handleWikiCultureApi(new Request(`${url.origin}/api/wiki/sitemap`, { method: 'GET' }), env, {});
    }
    if (url.pathname === '/wiki') {
      return Response.redirect(`${url.origin}/wiki/${url.search}`, 301);
    }
    if (url.pathname.startsWith('/wiki/') && !/\.(css|js|mjs|json|png|jpg|jpeg|webp|svg|ico|xml|txt|woff2)$/i.test(url.pathname)) {
      const shellUrl = new URL('/wiki/index.html', url.origin);
      const shellResp = await env.ASSETS.fetch(new Request(shellUrl.toString(), { method: 'GET', headers: request.headers }));
      if (!shellResp || !shellResp.ok) return shellResp;
      const isPrivateRoute = /^\/wiki\/(redakcja|profil|haslo\/[^/]+\/edycja)(\/|$)/i.test(url.pathname);
      const articleSlugMatch = url.pathname.match(/^\/wiki\/haslo\/([^/]+)\/?$/i);
      const baseHeaders = new Headers(shellResp.headers);
      baseHeaders.set('X-Content-Type-Options', 'nosniff');
      baseHeaders.set('Referrer-Policy', 'strict-origin-when-cross-origin');
      if (isPrivateRoute) {
        baseHeaders.set('X-Robots-Tag', 'noindex, nofollow');
        baseHeaders.set('Cache-Control', 'no-store');
      }
      if (articleSlugMatch && typeof HTMLRewriter === 'function' && (env.CC_SUPPORT_DB || env.milion_db)) {
        try {
          const apiReq = new Request(`${url.origin}/api/wiki/articles/${encodeURIComponent(articleSlugMatch[1])}`, { method: 'GET' });
          const apiRes = await handleWikiCultureApi(apiReq, env, {});
          if (apiRes.ok) {
            const payload = await apiRes.json();
            const a = payload?.article;
            if (a && a.title) {
              const pageTitle = `${a.title} — Wiki Culture`;
              const pageDesc = (a.summary || 'Chrześcijańska Encyklopedia Wiedzy Christian Culture').slice(0, 160);
              const canonical = `https://polskieradio.cc/wiki/haslo/${a.slug}`;
              const jsonLd = JSON.stringify({
                '@context': 'https://schema.org',
                '@graph': [
                  {
                    '@type': 'Article',
                    headline: a.title,
                    description: pageDesc,
                    inLanguage: a.locale || 'pl',
                    dateModified: a.updated_at,
                    datePublished: a.published_at,
                    url: canonical,
                    publisher: { '@type': 'Organization', name: 'Christian Culture', url: 'https://polskieradio.cc', logo: { '@type': 'ImageObject', url: 'https://polskieradio.cc/images/logo-christian-culture-zloty-glob.png' } }
                  },
                  {
                    '@type': 'BreadcrumbList',
                    itemListElement: [
                      { '@type': 'ListItem', position: 1, name: 'Christian Culture', item: 'https://polskieradio.cc/' },
                      { '@type': 'ListItem', position: 2, name: 'Wiki Culture', item: 'https://polskieradio.cc/wiki/' },
                      { '@type': 'ListItem', position: 3, name: a.title, item: canonical }
                    ]
                  }
                ]
              });
              const out = new Response(shellResp.body, { status: 200, headers: baseHeaders });
              return new HTMLRewriter()
                .on('title', { element(el) { el.setInnerContent(pageTitle); } })
                .on('meta[name="description"]', { element(el) { el.setAttribute('content', pageDesc); } })
                .on('link[rel="canonical"]', { element(el) { el.setAttribute('href', canonical); } })
                .on('meta[property="og:title"]', { element(el) { el.setAttribute('content', pageTitle); } })
                .on('meta[property="og:description"]', { element(el) { el.setAttribute('content', pageDesc); } })
                .on('meta[property="og:url"]', { element(el) { el.setAttribute('content', canonical); } })
                .on('head', { element(el) { el.append(`<script type="application/ld+json">${jsonLd}</script>`, { html: true }); } })
                .transform(out);
            }
          }
        } catch {}
      }
      return new Response(shellResp.body, { status: 200, headers: baseHeaders });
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
    if (['/firebase-messaging-sw.js', '/lumina-db.js', '/js/cc-analytics.js', '/components/lumi-direct-dock-adapter.js', '/components/lumi-direct-dock.js', '/components/cc-support-footer.js', '/js/cc-support-footer.js', '/components/cc-global-chat-button.js', '/css/lumina-chat-premium.css', '/css/lumi-direct-dock.css', '/js/lumina-member-presence.js', '/lumina-mobile-back-guard.js'].includes(url.pathname) && ['GET','HEAD'].includes(request.method)) {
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

    // Portal szabatowy (#nieNUDNYszabat): obsługa polskich znaków i kanonicznych ścieżek.
    if (request.method === 'GET' || request.method === 'HEAD') {
      if (decodedP === '/szabat/młodzież') {
        const redirectUrl = new URL(request.url);
        redirectUrl.pathname = '/szabat/mlodziez/';
        return Response.redirect(redirectUrl.toString(), 301);
      }
      if (decodedP === '/szabat/nienudny-szabat' || decodedP === '/szabat/nie-nudny-szabat') {
        const redirectUrl = new URL(request.url);
        redirectUrl.pathname = '/szabat/nienudnyszabat/';
        return Response.redirect(redirectUrl.toString(), 301);
      }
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
      if (/^\/(czat|lumi|messenger|lumimess)$/.test(decodedP)) {
        const redirectUrl = new URL(request.url);
        redirectUrl.pathname = '/mess';
        return Response.redirect(redirectUrl.toString(), 301);
      }
      if (/^\/(randka|randki)$/.test(decodedP)) {
        const redirectUrl = new URL(request.url);
        redirectUrl.pathname = '/lumina';
        return Response.redirect(redirectUrl.toString(), 301);
      }
      if (/^\/(bcm-czat|bcm-chat|bcm24-czat|bcm24-chat)$/.test(decodedP)) {
        const redirectUrl = new URL(request.url);
        redirectUrl.pathname = '/mess';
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
    if (url.pathname === '/api/ankieta-sylwester') return handleAnkietaSylwesterApi(request, env.milion_db);
    if (url.pathname === '/api/biblijni-wojownicy-modlitwy') return handleBiblijniWojownicyApi(request, env.milion_db);
    if (url.pathname.startsWith('/api/szabat/')) return handleSzabatCommunityApi(request, env.CC_SUPPORT_DB || env.milion_db);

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

    let finalResp = await maybeRewriteMilionOgResponse(request, assetResp, url, decodedP, env, ctx);
    if (
      lowerPath.startsWith('/biblia-christian-culture/') &&
      finalResp.status === 200 &&
      finalResp.headers.get('Content-Type')?.includes('text/html') &&
      typeof HTMLRewriter !== 'undefined'
    ) {
      finalResp = new HTMLRewriter()
        .on('link[href*="/biblia-christian-culture/css/bcc.css"]', {
          element(el) { el.setAttribute('href', '/biblia-christian-culture/css/bcc.css?v=20261228_c47'); }
        })
        .on('script[src*="/biblia-christian-culture/js/bcc-reader.js"]', {
          element(el) { el.setAttribute('src', '/biblia-christian-culture/js/bcc-reader.js?v=20261228_c47'); }
        })
        .transform(finalResp);
    }
    if (lowerPath === '/kalendarz-misji' && finalResp.status === 200 && finalResp.headers.get('Content-Type')?.includes('text/html')) {
      finalResp = new Response(finalResp.body, finalResp);
      finalResp.headers.set('Permissions-Policy', 'camera=(), microphone=(self), geolocation=(self)');
    }
    if (url.searchParams.has('q') || url.searchParams.has('query') || url.searchParams.has('in_mcr')) {
      const respWithHeader = new Response(finalResp.body, finalResp);
      respWithHeader.headers.set('X-Robots-Tag', 'noindex, follow, noarchive');
      return respWithHeader;
    }
    return finalResp;
  },
};
