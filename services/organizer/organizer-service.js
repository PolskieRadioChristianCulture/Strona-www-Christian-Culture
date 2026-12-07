/**
 * Bliżej Boga 2027 — Backend API Service (/api/organizer/*)
 * - Autoryzacja wyłącznie przez Firebase ID Token (LUMINA) po stronie serwera.
 * - Styczeń 2027 otwarty lokalnie (oraz zsynchronizowany dla zalogowanego UID).
 * - Luty–Grudzień + pełny PDF 396 str. A5 wyłącznie dla zweryfikowanych patronów / mecenasów
 *   w D1 (cc_verified_support + organizer_patron_grants) lub zweryfikowanego właściciela.
 * - Zero sekretów w odpowiedziach, ścisła izolacja per UID, brak logowania prywatnych notatek w telemetrii.
 */

import { resolveVerifiedIdentity } from '../cc-one/identity-pro-service.js';
import {
  isValidOrganizerDate,
  isValidOrganizerMonth,
  isOpenFreeOrganizerDate,
  isOpenFreeOrganizerMonth,
  getDailyBiblePlanSlice,
  getWarsawClockInfo
} from '../../organizer/organizer-plan.js';

const PROD_ALLOWED_ORIGINS = new Set([
  'https://polskieradio.cc',
  'https://www.polskieradio.cc'
]);

const VALID_SOURCES = new Set(['patronite', 'zrzutka', 'bank', 'blik', 'revolut', 'youtube', 'manual']);
const VALID_TIERS = new Set(['patron', 'mecenas']);

const MAX_BODY_BYTES = 16384;
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT_READ = 120;
const RATE_LIMIT_WRITE = 45;
const rateBucket = new Map();

function securityHeaders(extra = {}) {
  return {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    ...extra
  };
}

function jsonResp(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...securityHeaders(extraHeaders)
    }
  });
}

function sanitizeText(value, maxLen = 400) {
  if (typeof value !== 'string') return '';
  return value
    .normalize('NFC')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/g, '')
    .trim()
    .slice(0, maxLen);
}

function sanitizeMultiline(value, maxLen = 4000) {
  if (typeof value !== 'string') return '';
  return value
    .normalize('NFC')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/g, '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLen);
}

function parseHabits(raw) {
  if (Array.isArray(raw)) {
    return Array.from({ length: 6 }, (_, i) => Boolean(raw[i]));
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return Array.from({ length: 6 }, (_, i) => Boolean(parsed[i]));
      }
    } catch {
      return [false, false, false, false, false, false];
    }
  }
  return [false, false, false, false, false, false];
}

async function ensureSupportPromoTable(db) {
  if (!db) return;
  try {
    await db.prepare(`
      CREATE TABLE IF NOT EXISTS organizer_support_promo_state (
        uid TEXT PRIMARY KEY,
        last_shown_at INTEGER NOT NULL DEFAULT 0,
        last_dismissed_at INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL
      )
    `).run();
  } catch {}
}

function sanitizePromoTimestamp(value, nowMs) {
  if (value === undefined || value === null || value === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.min(Math.trunc(n), nowMs + 60_000);
}

const VALID_EVENT_CATEGORIES = new Set(['modlitwa', 'rodzina', 'sluzba', 'praca', 'zdrowie', 'szabat']);
const VALID_EVENT_RECURRENCES = new Set(['none', 'daily', 'weekly', 'monthly']);
const DEFAULT_REMINDER_PREFS = Object.freeze({
  enabled: false,
  morningTime: '07:00',
  eveningTime: '20:30',
  sabbathReminder: true,
  sabbathTime: '15:00',
  quietStart: '22:00',
  quietEnd: '06:30',
  customHabits: null
});

async function ensureEventsAndRemindersTables(db) {
  if (!db) return;
  try {
    await db.prepare(`
      CREATE TABLE IF NOT EXISTS organizer_events (
        uid TEXT NOT NULL,
        id TEXT NOT NULL,
        event_date TEXT NOT NULL,
        title TEXT NOT NULL DEFAULT '',
        start_time TEXT NOT NULL DEFAULT '',
        end_time TEXT NOT NULL DEFAULT '',
        all_day INTEGER NOT NULL DEFAULT 0,
        category TEXT NOT NULL DEFAULT 'modlitwa',
        reminder_minutes INTEGER NOT NULL DEFAULT 15,
        recurrence TEXT NOT NULL DEFAULT 'none',
        notes TEXT NOT NULL DEFAULT '',
        gcal_event_id TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL,
        deleted INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (uid, id)
      )
    `).run();
    await db.prepare(`
      CREATE INDEX IF NOT EXISTS idx_organizer_events_uid_date ON organizer_events(uid, event_date, deleted)
    `).run();
    await db.prepare(`
      CREATE TABLE IF NOT EXISTS organizer_reminder_prefs (
        uid TEXT PRIMARY KEY,
        enabled INTEGER NOT NULL DEFAULT 0,
        morning_time TEXT NOT NULL DEFAULT '07:00',
        evening_time TEXT NOT NULL DEFAULT '20:30',
        sabbath_reminder INTEGER NOT NULL DEFAULT 1,
        sabbath_time TEXT NOT NULL DEFAULT '15:00',
        quiet_start TEXT NOT NULL DEFAULT '22:00',
        quiet_end TEXT NOT NULL DEFAULT '06:30',
        custom_habits_json TEXT NOT NULL DEFAULT 'null',
        updated_at TEXT NOT NULL
      )
    `).run();
  } catch {}
}

async function ensureFeaturePrefsTable(db) {
  if (!db) return;
  try {
    await db.prepare(`
      CREATE TABLE IF NOT EXISTS organizer_feature_prefs (
        uid TEXT PRIMARY KEY,
        show_biblical_feasts INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL
      )
    `).run();
  } catch {}
}

function sanitizeTimeHhMm(value, fallback = '07:00') {
  const s = typeof value === 'string' ? value.trim() : '';
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(s) ? s : fallback;
}

function sanitizeEventId(value) {
  const s = typeof value === 'string' ? value.trim() : '';
  if (!/^[A-Za-z0-9_-]{3,80}$/.test(s)) return '';
  return s;
}

function sanitizeCustomHabits(raw) {
  let list = raw;
  if (typeof raw === 'string') {
    try { list = JSON.parse(raw); } catch { return null; }
  }
  if (!Array.isArray(list)) return null;
  const cleaned = Array.from({ length: 6 }, (_, i) => sanitizeText(typeof list[i] === 'string' ? list[i] : '', 60));
  return cleaned.some(Boolean) ? cleaned : null;
}

function mapReminderPrefsRow(row) {
  if (!row) return { ...DEFAULT_REMINDER_PREFS };
  return {
    enabled: Number(row.enabled) === 1,
    morningTime: sanitizeTimeHhMm(row.morning_time, '07:00'),
    eveningTime: sanitizeTimeHhMm(row.evening_time, '20:30'),
    sabbathReminder: Number(row.sabbath_reminder) === 1,
    sabbathTime: sanitizeTimeHhMm(row.sabbath_time, '15:00'),
    quietStart: sanitizeTimeHhMm(row.quiet_start, '22:00'),
    quietEnd: sanitizeTimeHhMm(row.quiet_end, '06:30'),
    customHabits: sanitizeCustomHabits(row.custom_habits_json)
  };
}

function mapEventRow(row) {
  if (!row) return null;
  return {
    id: String(row.id || ''),
    eventDate: String(row.event_date || ''),
    title: row.title || '',
    startTime: row.start_time || '',
    endTime: row.end_time || '',
    allDay: Number(row.all_day) === 1,
    category: VALID_EVENT_CATEGORIES.has(row.category) ? row.category : 'modlitwa',
    reminderMinutes: Number.isFinite(Number(row.reminder_minutes)) ? Number(row.reminder_minutes) : 15,
    recurrence: VALID_EVENT_RECURRENCES.has(row.recurrence) ? row.recurrence : 'none',
    notes: row.notes || '',
    gcalEventId: row.gcal_event_id || '',
    updatedAt: row.updated_at || ''
  };
}

function isOriginAllowed(request) {
  const origin = request.headers.get('Origin');
  if (!origin || origin === 'null') return false;
  if (PROD_ALLOWED_ORIGINS.has(origin)) return true;
  try {
    const reqUrl = new URL(request.url);
    const originUrl = new URL(origin);
    const isLoopback = (h) => h === '127.0.0.1' || h === 'localhost';
    if (isLoopback(reqUrl.hostname) && isLoopback(originUrl.hostname) && originUrl.origin === reqUrl.origin) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

function checkRateLimit(key, maxRequests, nowMs = Date.now()) {
  if (rateBucket.size > 2000) {
    for (const [k, v] of rateBucket.entries()) {
      if (nowMs - v.windowStart > RATE_WINDOW_MS) rateBucket.delete(k);
    }
  }
  const existing = rateBucket.get(key);
  if (!existing || nowMs - existing.windowStart > RATE_WINDOW_MS) {
    rateBucket.set(key, { windowStart: nowMs, count: 1 });
    return true;
  }
  if (existing.count >= maxRequests) return false;
  existing.count += 1;
  return true;
}

async function hmacHex(secret, message) {
  const keyData = new TextEncoder().encode(String(secret));
  const key = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function constantTimeEq(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function createOrganizerCsrfToken(uid, env, nowMs = Date.now()) {
  const secret = env?.CC_PRO_SIGNING_SECRET || env?.AI_OWNER_UID || 'cc-organizer-dev-fallback';
  const bucket = Math.floor(nowMs / 3600000);
  const mac = await hmacHex(secret, `org_csrf|${uid}|${bucket}`);
  return mac.slice(0, 40);
}

export async function verifyOrganizerCsrfToken(uid, token, env, nowMs = Date.now()) {
  if (!uid || typeof token !== 'string' || token.length < 16) return false;
  const secret = env?.CC_PRO_SIGNING_SECRET || env?.AI_OWNER_UID || 'cc-organizer-dev-fallback';
  const bucket = Math.floor(nowMs / 3600000);
  const cur = (await hmacHex(secret, `org_csrf|${uid}|${bucket}`)).slice(0, 40);
  if (constantTimeEq(cur, token)) return true;
  const prev = (await hmacHex(secret, `org_csrf|${uid}|${bucket - 1}`)).slice(0, 40);
  return constantTimeEq(prev, token);
}

/**
 * Ścisła serwerowa weryfikacja uprawnień całorocznych (luty–grudzień + pełny PDF).
 * NIGDY nie przyznaje dostępu na podstawie triala 7-dniowego, localStorage ani parametrów URL.
 */
export async function resolveOrganizerAccess(identity, db, nowMs = Date.now()) {
  if (!identity || !identity.authenticated || !identity.user?.uid) {
    return {
      authenticated: false,
      hasYearAccess: false,
      tier: 'anonymous',
      source: 'unauthenticated',
      supportMethod: null,
      revoked: false,
      expired: false,
      expiresAt: null
    };
  }

  if (identity.isOwner) {
    return {
      authenticated: true,
      hasYearAccess: true,
      tier: 'owner',
      source: 'owner',
      supportMethod: 'owner',
      revoked: false,
      expired: false,
      expiresAt: null
    };
  }

  if (!db) {
    return {
      authenticated: true,
      hasYearAccess: false,
      tier: 'free',
      source: 'db_unavailable',
      supportMethod: null,
      revoked: false,
      expired: false,
      expiresAt: null
    };
  }

  const uid = identity.user.uid;
  let supportRows = [];
  try {
    const res = await db.prepare(`
      SELECT source, confirmed_at, revoked
      FROM cc_verified_support
      WHERE supporter_uid = ?
      ORDER BY confirmed_at DESC, id DESC
      LIMIT 10
    `).bind(uid).all();
    supportRows = res?.results || [];
  } catch {
    return {
      authenticated: true,
      hasYearAccess: false,
      tier: 'free',
      source: 'none',
      supportMethod: null,
      revoked: false,
      expired: false,
      expiresAt: null
    };
  }

  let grantRow = null;
  try {
    grantRow = await db.prepare(`
      SELECT tier, source, expires_at, revoked
      FROM organizer_patron_grants
      WHERE uid = ?
      LIMIT 1
    `).bind(uid).first();
  } catch {
    grantRow = null;
  }

  const activeSupport = supportRows.find((r) => Number(r.revoked) === 0 && r.source);
  const anyRevokedSupport = supportRows.length > 0 && !activeSupport;

  if (anyRevokedSupport) {
    return {
      authenticated: true,
      hasYearAccess: false,
      tier: 'free',
      source: 'revoked',
      supportMethod: supportRows[0]?.source || null,
      revoked: true,
      expired: false,
      expiresAt: grantRow?.expires_at || null
    };
  }

  if (grantRow && Number(grantRow.revoked) === 1) {
    return {
      authenticated: true,
      hasYearAccess: false,
      tier: 'free',
      source: 'revoked',
      supportMethod: grantRow.source || activeSupport?.source || null,
      revoked: true,
      expired: false,
      expiresAt: grantRow.expires_at || null
    };
  }

  if (grantRow && grantRow.expires_at) {
    const expMs = Date.parse(grantRow.expires_at);
    if (Number.isFinite(expMs) && expMs <= nowMs) {
      return {
        authenticated: true,
        hasYearAccess: false,
        tier: 'free',
        source: 'expired',
        supportMethod: grantRow.source || activeSupport?.source || null,
        revoked: false,
        expired: true,
        expiresAt: grantRow.expires_at
      };
    }
  }

  if (activeSupport || (grantRow && Number(grantRow.revoked) === 0)) {
    const resolvedTier = VALID_TIERS.has(grantRow?.tier) ? grantRow.tier : 'patron';
    const resolvedSource = grantRow?.source || activeSupport?.source || 'patronite';
    return {
      authenticated: true,
      hasYearAccess: true,
      tier: resolvedTier,
      source: 'wspieramto',
      supportMethod: resolvedSource,
      confirmedAt: activeSupport?.confirmed_at || null,
      revoked: false,
      expired: false,
      expiresAt: grantRow?.expires_at || null
    };
  }

  return {
    authenticated: true,
    hasYearAccess: false,
    tier: 'free',
    source: 'none',
    supportMethod: null,
    revoked: false,
    expired: false,
    expiresAt: null
  };
}

function mapEntryRow(row) {
  if (!row) return null;
  return {
    entryDate: row.entry_date,
    bibleDone: Number(row.bible_done) === 1,
    reflection: row.reflection || '',
    prayer: row.prayer || '',
    gratitude: row.gratitude || '',
    task1: row.task1 || '',
    task1Done: Number(row.task1_done) === 1,
    task2: row.task2 || '',
    task2Done: Number(row.task2_done) === 1,
    task3: row.task3 || '',
    task3Done: Number(row.task3_done) === 1,
    habits: parseHabits(row.habits_json),
    service: row.service_note || '',
    family: row.family_note || '',
    finance: row.finance_note || '',
    growth: row.growth_note || '',
    evening: row.evening_note || '',
    updatedAt: row.updated_at || null
  };
}

function isNonEmptyEntry(mapped) {
  if (!mapped) return false;
  return Boolean(
    mapped.bibleDone ||
    mapped.reflection ||
    mapped.prayer ||
    mapped.gratitude ||
    mapped.task1 || mapped.task1Done ||
    mapped.task2 || mapped.task2Done ||
    mapped.task3 || mapped.task3Done ||
    mapped.habits.some(Boolean) ||
    mapped.service || mapped.family || mapped.finance || mapped.growth || mapped.evening
  );
}

function mapMonthlyRow(row) {
  if (!row) return null;
  return {
    monthKey: row.month_key,
    planGoals: row.plan_goals || '',
    planPrayerService: row.plan_prayer_service || '',
    planImportantDates: row.plan_important_dates || '',
    summaryThanks: row.summary_thanks || '',
    summaryWord: row.summary_word || '',
    summaryRelations: row.summary_relations || '',
    summaryService: row.summary_service || '',
    summaryNextMonth: row.summary_next_month || '',
    updatedAt: row.updated_at || null
  };
}

async function readJsonBody(request, maxBytes = MAX_BODY_BYTES) {
  const ct = request.headers.get('Content-Type') || '';
  if (!ct.toLowerCase().includes('application/json')) {
    return { ok: false, status: 415, error: 'Wymagany nagłówek Content-Type: application/json.' };
  }
  const raw = await request.text();
  if (raw.length > maxBytes) {
    return { ok: false, status: 413, error: 'Przekroczono maksymalny rozmiar danych żądania.' };
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, status: 400, error: 'Nieprawidłowa struktura JSON.' };
    }
    return { ok: true, data: parsed };
  } catch {
    return { ok: false, status: 400, error: 'Nieprawidłowy format JSON.' };
  }
}

async function handleDevotionLookup(request, dateStr, fetchAsset) {
  if (!isValidOrganizerDate(dateStr)) {
    return jsonResp({ error: 'Nieprawidłowa data organizera (wymagany okres 2026-12..2027-12).' }, 400);
  }
  const archiveUrl = 'https://polskieradio.cc/akademia/kurscodzienny';

  const fetchJsonSafe = async (assetPath) => {
    try {
      const targetUrl = new URL(assetPath, request.url).toString();
      const resp = await fetchAsset(targetUrl);
      if (!resp || !resp.ok) return null;
      return await resp.json();
    } catch {
      return null;
    }
  };

  const baseList = await fetchJsonSafe('/rozwazania_baza.json');
  const baseArr = Array.isArray(baseList) ? baseList : null;
  if (baseArr) {
    const exactBase = baseArr.find((item) =>
      typeof item?.date === 'string' && item.date.slice(0, 10) === dateStr
    );
    if (exactBase) {
      const cleanTitle = sanitizeText(String(exactBase.title || '').replace(/^☀️\s*/, ''), 260);
      const dayNum = Number.isInteger(exactBase.day) ? exactBase.day : (parseInt(String(exactBase.day || ''), 10) || null);
      return jsonResp({
        date: dateStr,
        published: true,
        status: 'published',
        lesson: {
          number: dayNum,
          title: cleanTitle || (dayNum ? `Dzień ${dayNum}` : 'Dzisiejsze rozważanie'),
          reading: sanitizeText(exactBase.reading || '', 120),
          url: dayNum ? `https://polskieradio.cc/akademia/kurscodzienny/dzien-${dayNum}` : archiveUrl,
          availableAt: exactBase.date
        },
        archiveUrl
      }, 200);
    }
  }

  const manifest = await fetchJsonSafe('/data/daily-course-push.json');
  const lessons = Array.isArray(manifest?.lessons) ? manifest.lessons : null;
  if (lessons) {
    const exactMatch = lessons.find((item) =>
      typeof item?.availableAt === 'string' && item.availableAt.slice(0, 10) === dateStr
    );
    const latest = lessons.length > 0 ? lessons[lessons.length - 1] : null;
    if (exactMatch) {
      return jsonResp({
        date: dateStr,
        published: true,
        status: 'published',
        lesson: {
          number: exactMatch.number,
          title: sanitizeText(exactMatch.title, 260),
          reading: sanitizeText(exactMatch.reading || '', 120),
          url: exactMatch.url,
          availableAt: exactMatch.availableAt
        },
        archiveUrl
      }, 200);
    }
    return jsonResp({
      date: dateStr,
      published: false,
      status: 'not_published_yet',
      message: 'Rozważanie „Z Biblią za pan brat” dla tej daty nie zostało jeszcze opublikowane. Możesz otworzyć aktualnie dostępne lekcje w Akademii Biblijnej.',
      archiveUrl,
      latestLesson: latest
        ? {
            number: latest.number,
            title: sanitizeText(latest.title, 260),
            url: latest.url,
            availableAt: latest.availableAt
          }
        : null
    }, 200);
  }

  if (baseArr && baseArr.length > 0) {
    const firstRecent = baseArr.find((x) => typeof x?.date === 'string' && x.day) || baseArr[0];
    const latestNum = Number.isInteger(firstRecent?.day) ? firstRecent.day : null;
    return jsonResp({
      date: dateStr,
      published: false,
      status: 'not_published_yet',
      message: 'Rozważanie „Z Biblią za pan brat” dla tej daty nie zostało jeszcze opublikowane. Możesz otworzyć aktualnie dostępne lekcje w Akademii Biblijnej.',
      archiveUrl,
      latestLesson: firstRecent
        ? {
            number: latestNum,
            title: sanitizeText(String(firstRecent.title || '').replace(/^☀️\s*/, ''), 260),
            url: latestNum ? `https://polskieradio.cc/akademia/kurscodzienny/dzien-${latestNum}` : archiveUrl,
            availableAt: firstRecent.date || ''
          }
        : null
    }, 200);
  }

  return jsonResp({
    date: dateStr,
    published: false,
    status: 'source_unavailable',
    message: 'Nie udało się pobrać listy opublikowanych lekcji Kursu Codziennego. Sprawdź bieżące lekcje w Akademii Biblijnej.',
    archiveUrl,
    latestLesson: null
  }, 200);
}

export async function handleOrganizerApi(request, env, deps = {}) {
  const url = new URL(request.url);
  if (!url.pathname.startsWith('/api/organizer/')) return null;

  const db = deps.db || env?.CC_SUPPORT_DB || env?.milion_db || null;
  const nowMs = typeof deps.nowMs === 'number' ? deps.nowMs : Date.now();
  const fetchAsset = deps.fetchAsset || ((assetUrl) => {
    if (env?.ASSETS && typeof env.ASSETS.fetch === 'function') {
      return env.ASSETS.fetch(new Request(assetUrl, { method: 'GET' }));
    }
    return Promise.resolve(new Response('Not Found', { status: 404 }));
  });

  const isMutating = request.method === 'PUT' || request.method === 'POST' || request.method === 'DELETE';
  const clientIp = (request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'unknown')
    .split(',')[0]
    .trim();

  if (isMutating && !isOriginAllowed(request)) {
    return jsonResp({ error: 'Niedozwolone źródło żądania (Origin).' }, 403);
  }

  const identity = await resolveVerifiedIdentity(request, env, deps);
  const rlKey = `${isMutating ? 'W' : 'R'}:${clientIp}:${identity?.user?.uid || 'anon'}`;
  if (!checkRateLimit(rlKey, isMutating ? RATE_LIMIT_WRITE : RATE_LIMIT_READ, nowMs)) {
    return jsonResp({ error: 'Zbyt wiele żądań. Odczekaj chwilę.' }, 429, { 'Retry-After': '60' });
  }

  const access = await resolveOrganizerAccess(identity, db, nowMs);

  // 1. Public devotion lookup from real Akademia manifest
  if (url.pathname === '/api/organizer/devotion' && request.method === 'GET') {
    const todayWarsaw = getWarsawClockInfo(nowMs).dateStr;
    const defaultDate = isValidOrganizerDate(todayWarsaw) ? todayWarsaw : '2027-01-01';
    const dateStr = url.searchParams.get('date') || defaultDate;
    return handleDevotionLookup(request, dateStr, fetchAsset);
  }

  // 2. Print PDF download/stream with server-side paywall enforcement for Feb–Dec
  if (url.pathname === '/api/organizer/print-pdf' && request.method === 'GET') {
    const scope = (url.searchParams.get('scope') || 'january').toLowerCase();
    if (scope !== 'january' && scope !== 'year') {
      return jsonResp({ error: 'Nieprawidłowy zakres PDF (dozwolone: january, year).' }, 400);
    }
    if (scope === 'year') {
      if (!identity.authenticated || !identity.user?.uid) {
        return jsonResp({ error: 'Zaloguj się przez Google (LUMINA), aby pobrać pełne wydanie do druku.', code: 'AUTH_REQUIRED' }, 401);
      }
      if (!access.hasYearAccess) {
        return jsonResp({ error: 'Pełne wydanie 396 stron do druku (luty–grudzień) jest dostępne wyłącznie dla zweryfikowanych patronów i mecenasów.', code: 'PATRON_REQUIRED' }, 403);
      }
      const assetUrl = new URL('/organizer/private-assets/blizej-boga-2027-pelny-a5.pdf', request.url).toString();
      const assetResp = await fetchAsset(assetUrl);
      if (!assetResp || !assetResp.ok) {
        return jsonResp({ error: 'Plik PDF wydania rocznego jest chwilowo niedostępny.' }, 404);
      }
      return new Response(assetResp.body, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'inline; filename="Blizej-Boga-2027-Pelny-A5.pdf"',
          ...securityHeaders({ 'Cache-Control': 'private, no-store, max-age=0' })
        }
      });
    }

    const janAssetUrl = new URL('/organizer/blizej-boga-2027-styczen-a5.pdf', request.url).toString();
    const janResp = await fetchAsset(janAssetUrl);
    if (!janResp || !janResp.ok) {
      return jsonResp({ error: 'Plik PDF wydania styczniowego jest chwilowo niedostępny.' }, 404);
    }
    return new Response(janResp.body, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'inline; filename="Blizej-Boga-2027-Styczen-A5.pdf"',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=3600'
      }
    });
  }

  // 3. Bootstrap (działa także anonimowo dla Stycznia 2027)
  if (url.pathname === '/api/organizer/bootstrap' && request.method === 'GET') {
    let preferences = {
      edition: null,
      theme: 'light',
      motion: 'auto',
      onboardingDone: false,
      showBiblicalFeasts: false,
      supportPromoLastShownAt: 0,
      supportPromoLastDismissedAt: 0
    };
    let supportPromo = { lastShownAt: 0, lastDismissedAt: 0 };
    let reminderPrefs = { ...DEFAULT_REMINDER_PREFS };
    let eventsSummary = {};
    let csrfToken = '';
    if (identity.authenticated && identity.user?.uid) {
      csrfToken = await createOrganizerCsrfToken(identity.user.uid, env, nowMs);
      if (db) {
        try {
          const prefRow = await db.prepare(`
            SELECT edition, theme, motion, onboarding_done
            FROM organizer_user_prefs
            WHERE uid = ?
            LIMIT 1
          `).bind(identity.user.uid).first();
          if (prefRow) {
            preferences = {
              ...preferences,
              edition: prefRow.edition === 'kobieta' || prefRow.edition === 'mezczyzna' ? prefRow.edition : null,
              theme: prefRow.theme === 'dark' ? 'dark' : 'light',
              motion: prefRow.motion === 'reduced' ? 'reduced' : 'auto',
              onboardingDone: Number(prefRow.onboarding_done) === 1
            };
          }
        } catch {
          // Zachowaj bezpieczne wartości domyślne przed uruchomieniem migracji
        }
        try {
          await ensureSupportPromoTable(db);
          const promoRow = await db.prepare(`
            SELECT last_shown_at, last_dismissed_at
            FROM organizer_support_promo_state
            WHERE uid = ?
            LIMIT 1
          `).bind(identity.user.uid).first();
          if (promoRow) {
            supportPromo = {
              lastShownAt: Math.max(0, Number(promoRow.last_shown_at) || 0),
              lastDismissedAt: Math.max(0, Number(promoRow.last_dismissed_at) || 0)
            };
            preferences.supportPromoLastShownAt = supportPromo.lastShownAt;
            preferences.supportPromoLastDismissedAt = supportPromo.lastDismissedAt;
          }
        } catch {}
        try {
          await ensureEventsAndRemindersTables(db);
          const remRow = await db.prepare(`
            SELECT enabled, morning_time, evening_time, sabbath_reminder, sabbath_time, quiet_start, quiet_end, custom_habits_json
            FROM organizer_reminder_prefs
            WHERE uid = ?
            LIMIT 1
          `).bind(identity.user.uid).first();
          if (remRow) reminderPrefs = mapReminderPrefsRow(remRow);
          if (access.hasYearAccess) {
            await ensureFeaturePrefsTable(db);
            const featRow = await db.prepare(`
              SELECT show_biblical_feasts
              FROM organizer_feature_prefs
              WHERE uid = ?
              LIMIT 1
            `).bind(identity.user.uid).first();
            preferences.showBiblicalFeasts = Number(featRow?.show_biblical_feasts) === 1;
          } else {
            preferences.showBiblicalFeasts = false;
          }
          const evCounts = await db.prepare(`
            SELECT event_date, COUNT(*) AS cnt
            FROM organizer_events
            WHERE uid = ? AND deleted = 0
            GROUP BY event_date
          `).bind(identity.user.uid).all();
          for (const r of evCounts?.results || []) {
            if (r?.event_date) eventsSummary[String(r.event_date)] = Number(r.cnt) || 0;
          }
        } catch {}
      }
    }

    return jsonResp({
      authenticated: identity.authenticated,
      user: identity.authenticated ? {
        uid: identity.user.uid,
        name: identity.user.name || '',
        email: identity.user.email || '',
        picture: identity.user.picture || ''
      } : null,
      isOwner: Boolean(identity.isOwner),
      access: {
        januaryOpen: true,
        hasYearAccess: access.hasYearAccess,
        tier: access.tier,
        source: access.source,
        supportMethod: access.supportMethod,
        revoked: access.revoked,
        expired: access.expired,
        expiresAt: access.expiresAt
      },
      csrfToken,
      preferences,
      supportPromo,
      reminderPrefs,
      eventsSummary,
      warsawNow: getWarsawClockInfo(nowMs)
    }, 200);
  }

  // 4. Month entries GET (Grudzień 2026 i Styczeń 2027 otwarte, Luty–Grudzień 2027 chronione)
  if (url.pathname === '/api/organizer/entries' && request.method === 'GET') {
    const monthKey = url.searchParams.get('month') || '2027-01';
    if (!isValidOrganizerMonth(monthKey)) {
      return jsonResp({ error: 'Nieprawidłowy miesiąc organizera (wymagany format 2026-12 lub 2027-01..2027-12).' }, 400);
    }
    const isJan = isOpenFreeOrganizerMonth(monthKey);
    if (!identity.authenticated || !identity.user?.uid) {
      if (!isJan) {
        return jsonResp({
          error: 'Dostęp od lutego do grudnia wyłącznie dla zalogowanych i zweryfikowanych patronów oraz mecenasów.',
          code: 'PATRON_REQUIRED',
          month: monthKey
        }, 403);
      }
      return jsonResp({
        month: monthKey,
        editable: true,
        localOnly: true,
        readOnlyHistory: false,
        entries: [],
        monthly: null
      }, 200);
    }

    if (!db) {
      return jsonResp({ error: 'Baza organizera jest tymczasowo niedostępna.' }, 503);
    }

    const uid = identity.user.uid;
    let rows = [];
    let monthlyRow = null;
    try {
      const entriesRes = await db.prepare(`
        SELECT entry_date, bible_done, reflection, prayer, gratitude,
               task1, task1_done, task2, task2_done, task3, task3_done,
               habits_json, service_note, family_note, finance_note, growth_note, evening_note, updated_at
        FROM organizer_entries
        WHERE uid = ? AND entry_date LIKE ?
        ORDER BY entry_date ASC
      `).bind(uid, `${monthKey}-%`).all();
      rows = (entriesRes?.results || []).map(mapEntryRow).filter(isNonEmptyEntry);

      const mRow = await db.prepare(`
        SELECT month_key, plan_goals, plan_prayer_service, plan_important_dates,
               summary_thanks, summary_word, summary_relations, summary_service, summary_next_month, updated_at
        FROM organizer_monthly
        WHERE uid = ? AND month_key = ?
        LIMIT 1
      `).bind(uid, monthKey).first();
      monthlyRow = mapMonthlyRow(mRow);
    } catch {
      return jsonResp({ error: 'Nie udało się odczytać zapisów miesiąca.' }, 503);
    }

    if (!isJan && !access.hasYearAccess) {
      if (rows.length === 0 && !monthlyRow) {
        return jsonResp({
          error: 'Wybrany miesiąc (luty–grudzień) jest dostępny dla zweryfikowanych patronów i mecenasów Fundacji Christian Culture.',
          code: 'PATRON_REQUIRED',
          month: monthKey,
          editable: false
        }, 403);
      }
      return jsonResp({
        month: monthKey,
        editable: false,
        readOnlyHistory: true,
        patronRequiredForEdit: true,
        entries: rows,
        monthly: monthlyRow
      }, 200);
    }

    return jsonResp({
      month: monthKey,
      editable: true,
      readOnlyHistory: false,
      entries: rows,
      monthly: monthlyRow
    }, 200);
  }

  // 5. Single day GET (Grudzień 2026 i Styczeń 2027 otwarte, Luty–Grudzień 2027 chronione)
  if (url.pathname === '/api/organizer/day' && request.method === 'GET') {
    const dateStr = url.searchParams.get('date') || '';
    if (!isValidOrganizerDate(dateStr)) {
      return jsonResp({ error: 'Nieprawidłowa data organizera (2026-12-01..2027-12-31).' }, 400);
    }
    const isJan = isOpenFreeOrganizerDate(dateStr);
    if (!identity.authenticated || !identity.user?.uid) {
      if (!isJan) {
        return jsonResp({ error: 'Brak dostępu do tego dnia bez potwierdzonego statusu patrona.', code: 'PATRON_REQUIRED' }, 403);
      }
      return jsonResp({
        date: dateStr,
        editable: true,
        localOnly: true,
        readOnlyHistory: false,
        entry: null,
        biblePlan: getDailyBiblePlanSlice(dateStr)
      }, 200);
    }
    if (!db) {
      return jsonResp({ error: 'Baza organizera jest tymczasowo niedostępna.' }, 503);
    }
    let existing = null;
    try {
      const row = await db.prepare(`
        SELECT entry_date, bible_done, reflection, prayer, gratitude,
               task1, task1_done, task2, task2_done, task3, task3_done,
               habits_json, service_note, family_note, finance_note, growth_note, evening_note, updated_at
        FROM organizer_entries
        WHERE uid = ? AND entry_date = ?
        LIMIT 1
      `).bind(identity.user.uid, dateStr).first();
      const mapped = mapEntryRow(row);
      if (isNonEmptyEntry(mapped)) existing = mapped;
    } catch {
      return jsonResp({ error: 'Nie udało się odczytać wpisu dnia.' }, 503);
    }

    if (!isJan && !access.hasYearAccess) {
      if (!existing) {
        return jsonResp({
          error: 'Ten dzień znajduje się poza styczniem i wymaga aktywnego statusu patrona lub mecenasa.',
          code: 'PATRON_REQUIRED'
        }, 403);
      }
      return jsonResp({
        date: dateStr,
        editable: false,
        readOnlyHistory: true,
        patronRequiredForEdit: true,
        entry: existing,
        biblePlan: getDailyBiblePlanSlice(dateStr)
      }, 200);
    }

    return jsonResp({
      date: dateStr,
      editable: true,
      readOnlyHistory: false,
      entry: existing,
      biblePlan: getDailyBiblePlanSlice(dateStr)
    }, 200);
  }

  // Wszystkie operacje zapisu, eksportu, usuwania i uprawnień wymagają zweryfikowanej sesji
  if (!identity.authenticated || !identity.user?.uid) {
    return jsonResp({ error: 'Wymagane zalogowanie przez Google (LUMINA).', code: 'AUTH_REQUIRED' }, 401);
  }

  const uid = identity.user.uid;

  // Weryfikacja CSRF dla wszystkich żądań modyfikujących
  if (isMutating) {
    const csrfHeader = request.headers.get('X-CC-CSRF') || '';
    if (!(await verifyOrganizerCsrfToken(uid, csrfHeader, env, nowMs))) {
      return jsonResp({ error: 'Nieprawidłowy lub wygasły token bezpieczeństwa CSRF.', code: 'CSRF_INVALID' }, 403);
    }
  }

  // 6. Export własnych danych użytkownika (zawsze dostępny także po wygaśnięciu patronatu)
  if (url.pathname === '/api/organizer/export' && request.method === 'GET') {
    if (!db) return jsonResp({ error: 'Baza organizera jest niedostępna.' }, 503);
    try {
      const prefs = await db.prepare('SELECT edition, theme, motion, onboarding_done, updated_at FROM organizer_user_prefs WHERE uid = ? LIMIT 1').bind(uid).first();
      const goals = await db.prepare('SELECT faith_god, family_relations, character_health, work_finance, mission_service, thanksgiving, updated_at FROM organizer_goals WHERE uid = ? LIMIT 1').bind(uid).first();
      const monthly = await db.prepare('SELECT month_key, plan_goals, plan_prayer_service, plan_important_dates, summary_thanks, summary_word, summary_relations, summary_service, summary_next_month, updated_at FROM organizer_monthly WHERE uid = ? ORDER BY month_key ASC').bind(uid).all();
      const entries = await db.prepare('SELECT entry_date, bible_done, reflection, prayer, gratitude, task1, task1_done, task2, task2_done, task3, task3_done, habits_json, service_note, family_note, finance_note, growth_note, evening_note, updated_at FROM organizer_entries WHERE uid = ? ORDER BY entry_date ASC').bind(uid).all();
      let events = [];
      let reminderPrefs = { ...DEFAULT_REMINDER_PREFS };
      try {
        await ensureEventsAndRemindersTables(db);
        const evRes = await db.prepare('SELECT id, event_date, title, start_time, end_time, all_day, category, reminder_minutes, recurrence, notes, gcal_event_id, updated_at FROM organizer_events WHERE uid = ? AND deleted = 0 ORDER BY event_date ASC, start_time ASC').bind(uid).all();
        events = (evRes?.results || []).map(mapEventRow);
        const remRow = await db.prepare('SELECT enabled, morning_time, evening_time, sabbath_reminder, sabbath_time, quiet_start, quiet_end, custom_habits_json FROM organizer_reminder_prefs WHERE uid = ? LIMIT 1').bind(uid).first();
        if (remRow) reminderPrefs = mapReminderPrefsRow(remRow);
      } catch {}
      let showBiblicalFeasts = false;
      if (access.hasYearAccess) {
        try {
          await ensureFeaturePrefsTable(db);
          const featRow = await db.prepare('SELECT show_biblical_feasts FROM organizer_feature_prefs WHERE uid = ? LIMIT 1').bind(uid).first();
          showBiblicalFeasts = Number(featRow?.show_biblical_feasts) === 1;
        } catch {}
      }

      const payload = {
        exportedAt: new Date(nowMs).toISOString(),
        year: 2027,
        uid,
        preferences: prefs ? {
          edition: prefs.edition,
          theme: prefs.theme,
          motion: prefs.motion,
          onboardingDone: Number(prefs.onboarding_done) === 1,
          showBiblicalFeasts,
          updatedAt: prefs.updated_at
        } : null,
        reminderPrefs,
        annualGoals: goals || null,
        monthly: (monthly?.results || []).map(mapMonthlyRow),
        entries: (entries?.results || []).map(mapEntryRow),
        events
      };

      return new Response(JSON.stringify(payload, null, 2), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition': 'attachment; filename="blizej-boga-2027-moje-dane.json"',
          ...securityHeaders()
        }
      });
    } catch {
      return jsonResp({ error: 'Eksport danych nie powiódł się.' }, 503);
    }
  }

  // 7. Trwałe usunięcie wszystkich własnych danych użytkownika (RODO / prywatność)
  if (url.pathname === '/api/organizer/data' && request.method === 'DELETE') {
    if (!db) return jsonResp({ error: 'Baza organizera jest niedostępna.' }, 503);
    const bodyRes = await readJsonBody(request, 2048);
    if (!bodyRes.ok) return jsonResp({ error: bodyRes.error }, bodyRes.status);
    const confirmToken = sanitizeText(bodyRes.data.confirm, 64);
    if (confirmToken !== 'DELETE_MY_ORGANIZER_DATA' && confirmToken !== 'USUŃ MOJE DANE') {
      return jsonResp({ error: 'Wymagane wyraźne potwierdzenie usunięcia danych.' }, 400);
    }
    try {
      await db.prepare('DELETE FROM organizer_entries WHERE uid = ?').bind(uid).run();
      await db.prepare('DELETE FROM organizer_monthly WHERE uid = ?').bind(uid).run();
      await db.prepare('DELETE FROM organizer_goals WHERE uid = ?').bind(uid).run();
      await db.prepare('DELETE FROM organizer_user_prefs WHERE uid = ?').bind(uid).run();
      try {
        await db.prepare('DELETE FROM organizer_support_promo_state WHERE uid = ?').bind(uid).run();
      } catch {}
      try {
        await db.prepare('DELETE FROM organizer_events WHERE uid = ?').bind(uid).run();
        await db.prepare('DELETE FROM organizer_reminder_prefs WHERE uid = ?').bind(uid).run();
        await db.prepare('DELETE FROM organizer_feature_prefs WHERE uid = ?').bind(uid).run();
      } catch {}
      try {
        await db.prepare(
          'INSERT INTO cc_pro_audit_log (uid, action, tier, source, created_at) VALUES (?, ?, ?, ?, ?)'
        ).bind(uid, 'organizer_data_erased', access.tier, 'self_service', new Date(nowMs).toISOString()).run();
      } catch {}
      return jsonResp({ deleted: true }, 200);
    } catch {
      return jsonResp({ error: 'Nie udało się usunąć danych.' }, 503);
    }
  }

  // 8. Zapis preferencji użytkownika
  if (url.pathname === '/api/organizer/preferences' && request.method === 'PUT') {
    if (!db) return jsonResp({ error: 'Baza organizera jest niedostępna.' }, 503);
    const bodyRes = await readJsonBody(request, 2048);
    if (!bodyRes.ok) return jsonResp({ error: bodyRes.error }, bodyRes.status);
    const edition = bodyRes.data.edition === 'mezczyzna' ? 'mezczyzna' : 'kobieta';
    const theme = bodyRes.data.theme === 'dark' ? 'dark' : 'light';
    const motion = bodyRes.data.motion === 'reduced' ? 'reduced' : 'auto';
    const onboardingDone = bodyRes.data.onboardingDone ? 1 : 0;
    const showBiblicalFeasts = access.hasYearAccess && bodyRes.data.showBiblicalFeasts === true ? 1 : 0;
    const shownTs = sanitizePromoTimestamp(bodyRes.data.supportPromoLastShownAt, nowMs);
    const dismissedTs = sanitizePromoTimestamp(bodyRes.data.supportPromoLastDismissedAt, nowMs);
    const nowIso = new Date(nowMs).toISOString();
    try {
      await db.prepare(`
        INSERT INTO organizer_user_prefs (uid, edition, theme, motion, onboarding_done, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(uid) DO UPDATE SET
          edition = excluded.edition,
          theme = excluded.theme,
          motion = excluded.motion,
          onboarding_done = excluded.onboarding_done,
          updated_at = excluded.updated_at
      `).bind(uid, edition, theme, motion, onboardingDone, nowIso).run();

      let supportPromo = { lastShownAt: 0, lastDismissedAt: 0 };
      try {
        await ensureSupportPromoTable(db);
        if (shownTs !== null || dismissedTs !== null) {
          await db.prepare(`
            INSERT INTO organizer_support_promo_state (uid, last_shown_at, last_dismissed_at, updated_at)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(uid) DO UPDATE SET
              last_shown_at = MAX(organizer_support_promo_state.last_shown_at, excluded.last_shown_at),
              last_dismissed_at = MAX(organizer_support_promo_state.last_dismissed_at, excluded.last_dismissed_at),
              updated_at = excluded.updated_at
          `).bind(uid, shownTs ?? 0, dismissedTs ?? 0, nowIso).run();
        }
        const promoRow = await db.prepare(`
          SELECT last_shown_at, last_dismissed_at
          FROM organizer_support_promo_state
          WHERE uid = ?
          LIMIT 1
        `).bind(uid).first();
        if (promoRow) {
          supportPromo = {
            lastShownAt: Math.max(0, Number(promoRow.last_shown_at) || 0),
            lastDismissedAt: Math.max(0, Number(promoRow.last_dismissed_at) || 0)
          };
        }
      } catch {}

      try {
        await ensureFeaturePrefsTable(db);
        if (access.hasYearAccess && typeof bodyRes.data.showBiblicalFeasts === 'boolean') {
          await db.prepare(`
            INSERT INTO organizer_feature_prefs (uid, show_biblical_feasts, updated_at)
            VALUES (?, ?, ?)
            ON CONFLICT(uid) DO UPDATE SET
              show_biblical_feasts = excluded.show_biblical_feasts,
              updated_at = excluded.updated_at
          `).bind(uid, showBiblicalFeasts, nowIso).run();
        }
      } catch {}

      let resolvedFeastsPref = false;
      if (access.hasYearAccess) {
        try {
          const featRow = await db.prepare('SELECT show_biblical_feasts FROM organizer_feature_prefs WHERE uid = ? LIMIT 1').bind(uid).first();
          resolvedFeastsPref = Number(featRow?.show_biblical_feasts) === 1;
        } catch {}
      }

      return jsonResp({
        saved: true,
        preferences: {
          edition,
          theme,
          motion,
          onboardingDone: onboardingDone === 1,
          showBiblicalFeasts: resolvedFeastsPref,
          supportPromoLastShownAt: supportPromo.lastShownAt,
          supportPromoLastDismissedAt: supportPromo.lastDismissedAt
        },
        supportPromo
      }, 200);
    } catch {
      return jsonResp({ error: 'Nie udało się zapisać preferencji.' }, 503);
    }
  }

  // 9. Cele roczne GET / PUT (Moje cele na 2027)
  if (url.pathname === '/api/organizer/goals' && request.method === 'GET') {
    if (!db) return jsonResp({ error: 'Baza organizera jest niedostępna.' }, 503);
    try {
      const row = await db.prepare('SELECT faith_god, family_relations, character_health, work_finance, mission_service, thanksgiving, updated_at FROM organizer_goals WHERE uid = ? LIMIT 1').bind(uid).first();
      return jsonResp({
        goals: row ? {
          faith_god: row.faith_god || '',
          family_relations: row.family_relations || '',
          character_health: row.character_health || '',
          work_finance: row.work_finance || '',
          mission_service: row.mission_service || '',
          thanksgiving: row.thanksgiving || '',
          updatedAt: row.updated_at || null
        } : null
      }, 200);
    } catch {
      return jsonResp({ error: 'Nie udało się odczytać celów rocznych.' }, 503);
    }
  }

  if (url.pathname === '/api/organizer/goals' && request.method === 'PUT') {
    if (!db) return jsonResp({ error: 'Baza organizera jest niedostępna.' }, 503);
    const bodyRes = await readJsonBody(request, 12288);
    if (!bodyRes.ok) return jsonResp({ error: bodyRes.error }, bodyRes.status);
    const d = bodyRes.data;
    const nowIso = new Date(nowMs).toISOString();
    const record = {
      faith_god: sanitizeMultiline(d.faith_god, 1500),
      family_relations: sanitizeMultiline(d.family_relations, 1500),
      character_health: sanitizeMultiline(d.character_health, 1500),
      work_finance: sanitizeMultiline(d.work_finance, 1500),
      mission_service: sanitizeMultiline(d.mission_service, 1500),
      thanksgiving: sanitizeMultiline(d.thanksgiving, 1500)
    };
    try {
      await db.prepare(`
        INSERT INTO organizer_goals (uid, faith_god, family_relations, character_health, work_finance, mission_service, thanksgiving, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(uid) DO UPDATE SET
          faith_god = excluded.faith_god,
          family_relations = excluded.family_relations,
          character_health = excluded.character_health,
          work_finance = excluded.work_finance,
          mission_service = excluded.mission_service,
          thanksgiving = excluded.thanksgiving,
          updated_at = excluded.updated_at
      `).bind(
        uid,
        record.faith_god,
        record.family_relations,
        record.character_health,
        record.work_finance,
        record.mission_service,
        record.thanksgiving,
        nowIso
      ).run();
      return jsonResp({ saved: true, updatedAt: nowIso }, 200);
    } catch {
      return jsonResp({ error: 'Nie udało się zapisać celów rocznych.' }, 503);
    }
  }

  // 10. Zapis planu i podsumowania miesiąca (Luty–Grudzień chronione)
  if (url.pathname === '/api/organizer/month' && request.method === 'PUT') {
    const monthKey = url.searchParams.get('month') || '';
    if (!isValidOrganizerMonth(monthKey)) {
      return jsonResp({ error: 'Nieprawidłowy miesiąc organizera.' }, 400);
    }
    if (!isOpenFreeOrganizerMonth(monthKey) && !access.hasYearAccess) {
      return jsonResp({
        error: 'Edycja miesięcy od lutego do grudnia dostępna wyłącznie dla zweryfikowanych patronów i mecenasów.',
        code: 'PATRON_REQUIRED'
      }, 403);
    }
    if (!db) return jsonResp({ error: 'Baza organizera jest niedostępna.' }, 503);
    const bodyRes = await readJsonBody(request, 14336);
    if (!bodyRes.ok) return jsonResp({ error: bodyRes.error }, bodyRes.status);
    const d = bodyRes.data;
    const nowIso = new Date(nowMs).toISOString();
    try {
      await db.prepare(`
        INSERT INTO organizer_monthly (
          uid, month_key, plan_goals, plan_prayer_service, plan_important_dates,
          summary_thanks, summary_word, summary_relations, summary_service, summary_next_month, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(uid, month_key) DO UPDATE SET
          plan_goals = excluded.plan_goals,
          plan_prayer_service = excluded.plan_prayer_service,
          plan_important_dates = excluded.plan_important_dates,
          summary_thanks = excluded.summary_thanks,
          summary_word = excluded.summary_word,
          summary_relations = excluded.summary_relations,
          summary_service = excluded.summary_service,
          summary_next_month = excluded.summary_next_month,
          updated_at = excluded.updated_at
      `).bind(
        uid,
        monthKey,
        sanitizeMultiline(d.planGoals, 1500),
        sanitizeMultiline(d.planPrayerService, 1500),
        sanitizeMultiline(d.planImportantDates, 1500),
        sanitizeMultiline(d.summaryThanks, 1500),
        sanitizeMultiline(d.summaryWord, 1500),
        sanitizeMultiline(d.summaryRelations, 1500),
        sanitizeMultiline(d.summaryService, 1500),
        sanitizeMultiline(d.summaryNextMonth, 1500),
        nowIso
      ).run();
      return jsonResp({ saved: true, monthKey, updatedAt: nowIso }, 200);
    } catch {
      return jsonResp({ error: 'Nie udało się zapisać danych miesiąca.' }, 503);
    }
  }

  // 11. Zapis wpisu dnia (Luty–Grudzień chronione)
  if (url.pathname === '/api/organizer/day' && request.method === 'PUT') {
    const dateStr = url.searchParams.get('date') || '';
    if (!isValidOrganizerDate(dateStr)) {
      return jsonResp({ error: 'Nieprawidłowa data wpisu.' }, 400);
    }
    if (!isOpenFreeOrganizerDate(dateStr) && !access.hasYearAccess) {
      return jsonResp({
        error: 'Zapis dni od lutego do grudnia jest dostępny wyłącznie dla zweryfikowanych patronów i mecenasów Fundacji Christian Culture.',
        code: 'PATRON_REQUIRED'
      }, 403);
    }
    if (!db) return jsonResp({ error: 'Baza organizera jest niedostępna.' }, 503);
    const bodyRes = await readJsonBody(request, MAX_BODY_BYTES);
    if (!bodyRes.ok) return jsonResp({ error: bodyRes.error }, bodyRes.status);
    const d = bodyRes.data;
    const habits = parseHabits(d.habits);
    const nowIso = new Date(nowMs).toISOString();
    try {
      await db.prepare(`
        INSERT INTO organizer_entries (
          uid, entry_date, bible_done, reflection, prayer, gratitude,
          task1, task1_done, task2, task2_done, task3, task3_done,
          habits_json, service_note, family_note, finance_note, growth_note, evening_note, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(uid, entry_date) DO UPDATE SET
          bible_done = excluded.bible_done,
          reflection = excluded.reflection,
          prayer = excluded.prayer,
          gratitude = excluded.gratitude,
          task1 = excluded.task1,
          task1_done = excluded.task1_done,
          task2 = excluded.task2,
          task2_done = excluded.task2_done,
          task3 = excluded.task3,
          task3_done = excluded.task3_done,
          habits_json = excluded.habits_json,
          service_note = excluded.service_note,
          family_note = excluded.family_note,
          finance_note = excluded.finance_note,
          growth_note = excluded.growth_note,
          evening_note = excluded.evening_note,
          updated_at = excluded.updated_at
      `).bind(
        uid,
        dateStr,
        d.bibleDone ? 1 : 0,
        sanitizeMultiline(d.reflection, 3000),
        sanitizeMultiline(d.prayer, 2000),
        sanitizeMultiline(d.gratitude, 1500),
        sanitizeText(d.task1, 240),
        d.task1Done ? 1 : 0,
        sanitizeText(d.task2, 240),
        d.task2Done ? 1 : 0,
        sanitizeText(d.task3, 240),
        d.task3Done ? 1 : 0,
        JSON.stringify(habits),
        sanitizeMultiline(d.service, 1500),
        sanitizeMultiline(d.family, 1200),
        sanitizeMultiline(d.finance, 1200),
        sanitizeMultiline(d.growth, 1200),
        sanitizeMultiline(d.evening, 1500),
        nowIso
      ).run();
      return jsonResp({ saved: true, entryDate: dateStr, updatedAt: nowIso }, 200);
    } catch {
      return jsonResp({ error: 'Nie udało się zapisać dnia.' }, 503);
    }
  }

  // 12. Jawny, świadomy import notatek ze stycznia z pamięci przeglądarki (wymaga zgody użytkownika)
  if (url.pathname === '/api/organizer/import-local' && request.method === 'POST') {
    if (!db) return jsonResp({ error: 'Baza organizera jest niedostępna.' }, 503);
    const bodyRes = await readJsonBody(request, 65536);
    if (!bodyRes.ok) return jsonResp({ error: bodyRes.error }, bodyRes.status);
    if (bodyRes.data.explicitConsent !== true) {
      return jsonResp({ error: 'Wymagana wyraźna zgoda użytkownika na import danych lokalnych.' }, 400);
    }
    const items = Array.isArray(bodyRes.data.entries) ? bodyRes.data.entries.slice(0, 31) : [];
    const nowIso = new Date(nowMs).toISOString();
    let importedCount = 0;
    try {
      for (const item of items) {
        if (!item || typeof item !== 'object') continue;
        const dateStr = item.entryDate;
        if (!isValidOrganizerDate(dateStr)) continue;
        if (!isOpenFreeOrganizerDate(dateStr) && !access.hasYearAccess) continue;
        const existing = await db.prepare('SELECT entry_date FROM organizer_entries WHERE uid = ? AND entry_date = ? LIMIT 1').bind(uid, dateStr).first();
        if (existing && bodyRes.data.overwrite !== true) continue;
        const habits = parseHabits(item.habits);
        await db.prepare(`
          INSERT INTO organizer_entries (
            uid, entry_date, bible_done, reflection, prayer, gratitude,
            task1, task1_done, task2, task2_done, task3, task3_done,
            habits_json, service_note, family_note, finance_note, growth_note, evening_note, updated_at
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(uid, entry_date) DO UPDATE SET
            bible_done = excluded.bible_done,
            reflection = excluded.reflection,
            prayer = excluded.prayer,
            gratitude = excluded.gratitude,
            task1 = excluded.task1,
            task1_done = excluded.task1_done,
            task2 = excluded.task2,
            task2_done = excluded.task2_done,
            task3 = excluded.task3,
            task3_done = excluded.task3_done,
            habits_json = excluded.habits_json,
            service_note = excluded.service_note,
            family_note = excluded.family_note,
            finance_note = excluded.finance_note,
            growth_note = excluded.growth_note,
            evening_note = excluded.evening_note,
            updated_at = excluded.updated_at
        `).bind(
          uid,
          dateStr,
          item.bibleDone ? 1 : 0,
          sanitizeMultiline(item.reflection, 3000),
          sanitizeMultiline(item.prayer, 2000),
          sanitizeMultiline(item.gratitude, 1500),
          sanitizeText(item.task1, 240),
          item.task1Done ? 1 : 0,
          sanitizeText(item.task2, 240),
          item.task2Done ? 1 : 0,
          sanitizeText(item.task3, 240),
          item.task3Done ? 1 : 0,
          JSON.stringify(habits),
          sanitizeMultiline(item.service, 1500),
          sanitizeMultiline(item.family, 1200),
          sanitizeMultiline(item.finance, 1200),
          sanitizeMultiline(item.growth, 1200),
          sanitizeMultiline(item.evening, 1500),
          nowIso
        ).run();
        importedCount += 1;
      }
      return jsonResp({ importedCount }, 200);
    } catch {
      return jsonResp({ error: 'Import danych lokalnych nie powiódł się.' }, 503);
    }
  }

  // 12b. Wydarzenia kalendarza GET / PUT / DELETE (zsynchronizowane z D1 + Google Calendar ID)
  if (url.pathname === '/api/organizer/events' && request.method === 'GET') {
    if (!db) return jsonResp({ error: 'Baza organizera jest niedostępna.' }, 503);
    const monthParam = url.searchParams.get('month');
    const dateParam = url.searchParams.get('date');
    if (dateParam && !isValidOrganizerDate(dateParam)) {
      return jsonResp({ error: 'Nieprawidłowa data organizera.' }, 400);
    }
    if (monthParam && !isValidOrganizerMonth(monthParam)) {
      return jsonResp({ error: 'Nieprawidłowy miesiąc organizera.' }, 400);
    }
    const checkFree = dateParam ? isOpenFreeOrganizerDate(dateParam) : (monthParam ? isOpenFreeOrganizerMonth(monthParam) : access.hasYearAccess);
    await ensureEventsAndRemindersTables(db);
    try {
      let res;
      if (dateParam) {
        res = await db.prepare(`
          SELECT id, event_date, title, start_time, end_time, all_day, category, reminder_minutes, recurrence, notes, gcal_event_id, updated_at
          FROM organizer_events
          WHERE uid = ? AND deleted = 0 AND event_date = ?
          ORDER BY all_day DESC, start_time ASC, updated_at ASC
        `).bind(uid, dateParam).all();
      } else if (monthParam) {
        res = await db.prepare(`
          SELECT id, event_date, title, start_time, end_time, all_day, category, reminder_minutes, recurrence, notes, gcal_event_id, updated_at
          FROM organizer_events
          WHERE uid = ? AND deleted = 0 AND event_date LIKE ?
          ORDER BY event_date ASC, all_day DESC, start_time ASC
        `).bind(uid, `${monthParam}-%`).all();
      } else {
        res = await db.prepare(`
          SELECT id, event_date, title, start_time, end_time, all_day, category, reminder_minutes, recurrence, notes, gcal_event_id, updated_at
          FROM organizer_events
          WHERE uid = ? AND deleted = 0
          ORDER BY event_date ASC, all_day DESC, start_time ASC
          LIMIT 500
        `).bind(uid).all();
      }
      const events = (res?.results || []).map(mapEventRow);
      if (!checkFree && !access.hasYearAccess) {
        if (events.length === 0) {
          return jsonResp({ error: 'Wydarzenia dla miesięcy luty–grudzień są dostępne dla patronów Christian Culture.', code: 'PATRON_REQUIRED' }, 403);
        }
        return jsonResp({ events, editable: false, readOnlyHistory: true }, 200);
      }
      return jsonResp({ events, editable: true, readOnlyHistory: false }, 200);
    } catch {
      return jsonResp({ error: 'Nie udało się odczytać wydarzeń kalendarza.' }, 503);
    }
  }

  if (url.pathname === '/api/organizer/events' && request.method === 'PUT') {
    if (!db) return jsonResp({ error: 'Baza organizera jest niedostępna.' }, 503);
    const bodyRes = await readJsonBody(request, 8192);
    if (!bodyRes.ok) return jsonResp({ error: bodyRes.error }, bodyRes.status);
    const data = bodyRes.data || {};
    const eventDate = sanitizeText(data.eventDate, 16);
    if (!isValidOrganizerDate(eventDate)) {
      return jsonResp({ error: 'Nieprawidłowa data wydarzenia.' }, 400);
    }
    if (!isOpenFreeOrganizerDate(eventDate) && !access.hasYearAccess) {
      return jsonResp({ error: 'Zapis wydarzeń poza styczniem wymaga statusu patrona lub mecenasa.', code: 'PATRON_REQUIRED' }, 403);
    }
    const id = sanitizeEventId(data.id) || `ev_${nowMs}_${Math.random().toString(36).slice(2, 8)}`;
    const title = sanitizeText(data.title, 160);
    if (!title) {
      return jsonResp({ error: 'Podaj tytuł wydarzenia.' }, 400);
    }
    const allDay = data.allDay ? 1 : 0;
    const startTime = allDay ? '' : sanitizeTimeHhMm(data.startTime, '09:00');
    const endTime = allDay ? '' : sanitizeTimeHhMm(data.endTime, '');
    const category = VALID_EVENT_CATEGORIES.has(data.category) ? data.category : 'modlitwa';
    const rawRem = Number(data.reminderMinutes);
    const reminderMinutes = [-1, 0, 15, 30, 60, 1440].includes(rawRem) ? rawRem : 15;
    const recurrence = VALID_EVENT_RECURRENCES.has(data.recurrence) ? data.recurrence : 'none';
    const notes = sanitizeMultiline(data.notes, 800);
    const gcalEventId = sanitizeText(data.gcalEventId, 160);
    const nowIso = new Date(nowMs).toISOString();

    await ensureEventsAndRemindersTables(db);
    try {
      await db.prepare(`
        INSERT INTO organizer_events (uid, id, event_date, title, start_time, end_time, all_day, category, reminder_minutes, recurrence, notes, gcal_event_id, updated_at, deleted)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
        ON CONFLICT(uid, id) DO UPDATE SET
          event_date = excluded.event_date,
          title = excluded.title,
          start_time = excluded.start_time,
          end_time = excluded.end_time,
          all_day = excluded.all_day,
          category = excluded.category,
          reminder_minutes = excluded.reminder_minutes,
          recurrence = excluded.recurrence,
          notes = excluded.notes,
          gcal_event_id = excluded.gcal_event_id,
          updated_at = excluded.updated_at,
          deleted = 0
      `).bind(uid, id, eventDate, title, startTime, endTime, allDay, category, reminderMinutes, recurrence, notes, gcalEventId, nowIso).run();
      return jsonResp({
        saved: true,
        event: {
          id,
          eventDate,
          title,
          startTime,
          endTime,
          allDay: allDay === 1,
          category,
          reminderMinutes,
          recurrence,
          notes,
          gcalEventId,
          updatedAt: nowIso
        }
      }, 200);
    } catch {
      return jsonResp({ error: 'Nie udało się zapisać wydarzenia.' }, 503);
    }
  }

  if (url.pathname === '/api/organizer/events' && request.method === 'DELETE') {
    if (!db) return jsonResp({ error: 'Baza organizera jest niedostępna.' }, 503);
    const id = sanitizeEventId(url.searchParams.get('id') || '');
    if (!id) return jsonResp({ error: 'Brak identyfikatora wydarzenia.' }, 400);
    await ensureEventsAndRemindersTables(db);
    try {
      await db.prepare(`
        UPDATE organizer_events
        SET deleted = 1, updated_at = ?
        WHERE uid = ? AND id = ?
      `).bind(new Date(nowMs).toISOString(), uid, id).run();
      return jsonResp({ deleted: true, id }, 200);
    } catch {
      return jsonResp({ error: 'Nie udało się usunąć wydarzenia.' }, 503);
    }
  }

  // 12c. Ustawienia przypomnień Push & własne nazwy 6 nawyków
  if (url.pathname === '/api/organizer/reminders' && request.method === 'PUT') {
    if (!db) return jsonResp({ error: 'Baza organizera jest niedostępna.' }, 503);
    const bodyRes = await readJsonBody(request, 4096);
    if (!bodyRes.ok) return jsonResp({ error: bodyRes.error }, bodyRes.status);
    const d = bodyRes.data || {};
    const enabled = d.enabled ? 1 : 0;
    const morningTime = sanitizeTimeHhMm(d.morningTime, '07:00');
    const eveningTime = sanitizeTimeHhMm(d.eveningTime, '20:30');
    const sabbathReminder = d.sabbathReminder !== false ? 1 : 0;
    const sabbathTime = sanitizeTimeHhMm(d.sabbathTime, '15:00');
    const quietStart = sanitizeTimeHhMm(d.quietStart, '22:00');
    const quietEnd = sanitizeTimeHhMm(d.quietEnd, '06:30');
    const customHabits = sanitizeCustomHabits(d.customHabits);
    const nowIso = new Date(nowMs).toISOString();

    await ensureEventsAndRemindersTables(db);
    try {
      await db.prepare(`
        INSERT INTO organizer_reminder_prefs (uid, enabled, morning_time, evening_time, sabbath_reminder, sabbath_time, quiet_start, quiet_end, custom_habits_json, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(uid) DO UPDATE SET
          enabled = excluded.enabled,
          morning_time = excluded.morning_time,
          evening_time = excluded.evening_time,
          sabbath_reminder = excluded.sabbath_reminder,
          sabbath_time = excluded.sabbath_time,
          quiet_start = excluded.quiet_start,
          quiet_end = excluded.quiet_end,
          custom_habits_json = excluded.custom_habits_json,
          updated_at = excluded.updated_at
      `).bind(
        uid,
        enabled,
        morningTime,
        eveningTime,
        sabbathReminder,
        sabbathTime,
        quietStart,
        quietEnd,
        JSON.stringify(customHabits),
        nowIso
      ).run();

      return jsonResp({
        saved: true,
        reminderPrefs: {
          enabled: enabled === 1,
          morningTime,
          eveningTime,
          sabbathReminder: sabbathReminder === 1,
          sabbathTime,
          quietStart,
          quietEnd,
          customHabits
        }
      }, 200);
    } catch {
      return jsonResp({ error: 'Nie udało się zapisać ustawień przypomnień.' }, 503);
    }
  }

  // 13. Ręczne potwierdzenie lub cofnięcie statusu patrona/mecenasa — WYŁĄCZNIE dla zweryfikowanego Właściciela (isOwner)
  if (url.pathname === '/api/organizer/admin/patron' && request.method === 'POST') {
    if (!identity.isOwner) {
      return jsonResp({ error: 'Operacja dostępna wyłącznie dla zweryfikowanego administratora misji.' }, 403);
    }
    if (!db) return jsonResp({ error: 'Baza uprawnień jest niedostępna.' }, 503);
    const bodyRes = await readJsonBody(request, 4096);
    if (!bodyRes.ok) return jsonResp({ error: bodyRes.error }, bodyRes.status);
    const targetUid = sanitizeText(bodyRes.data.targetUid, 128);
    const action = bodyRes.data.action === 'revoke' ? 'revoke' : 'grant';
    const tier = VALID_TIERS.has(bodyRes.data.tier) ? bodyRes.data.tier : 'patron';
    const source = VALID_SOURCES.has(bodyRes.data.source) ? bodyRes.data.source : 'patronite';
    const evidenceRef = sanitizeText(bodyRes.data.evidenceRef || 'manual-admin', 120);
    const expiresAt = bodyRes.data.expiresAt ? sanitizeText(bodyRes.data.expiresAt, 40) : null;
    if (!targetUid || !/^[A-Za-z0-9:_-]{4,128}$/.test(targetUid)) {
      return jsonResp({ error: 'Nieprawidłowy identyfikator UID wspierającego.' }, 400);
    }
    if (expiresAt && !Number.isFinite(Date.parse(expiresAt))) {
      return jsonResp({ error: 'Nieprawidłowy format daty wygaśnięcia (ISO 8601).' }, 400);
    }

    const nowIso = new Date(nowMs).toISOString();
    const ccSupportSource = source === 'manual' ? 'bank' : source;
    try {
      if (action === 'revoke') {
        await db.prepare('UPDATE cc_verified_support SET revoked = 1 WHERE supporter_uid = ?').bind(targetUid).run();
        await db.prepare(`
          INSERT INTO organizer_patron_grants (uid, tier, source, expires_at, revoked, notes, granted_by, updated_at)
          VALUES (?, ?, ?, ?, 1, ?, ?, ?)
          ON CONFLICT(uid) DO UPDATE SET revoked = 1, notes = excluded.notes, granted_by = excluded.granted_by, updated_at = excluded.updated_at
        `).bind(targetUid, tier, source, expiresAt, evidenceRef, identity.user.uid, nowIso).run();
      } else {
        const eventId = `org_${targetUid}_${nowMs}`;
        await db.prepare(`
          INSERT INTO cc_verified_support (source, source_event_id, supporter_uid, evidence_ref, confirmed_by, confirmed_at, revoked)
          VALUES (?, ?, ?, ?, ?, ?, 0)
        `).bind(ccSupportSource, eventId, targetUid, evidenceRef, identity.user.uid, nowIso).run();

        await db.prepare(`
          INSERT INTO organizer_patron_grants (uid, tier, source, expires_at, revoked, notes, granted_by, updated_at)
          VALUES (?, ?, ?, ?, 0, ?, ?, ?)
          ON CONFLICT(uid) DO UPDATE SET
            tier = excluded.tier,
            source = excluded.source,
            expires_at = excluded.expires_at,
            revoked = 0,
            notes = excluded.notes,
            granted_by = excluded.granted_by,
            updated_at = excluded.updated_at
        `).bind(targetUid, tier, source, expiresAt, evidenceRef, identity.user.uid, nowIso).run();
      }

      try {
        await db.prepare(
          'INSERT INTO cc_pro_audit_log (uid, action, tier, source, created_at) VALUES (?, ?, ?, ?, ?)'
        ).bind(targetUid, action === 'revoke' ? 'patron_revoked' : 'patron_granted', tier, source, nowIso).run();
      } catch {}

      return jsonResp({ ok: true, targetUid, action, tier, source, expiresAt }, 200);
    } catch {
      return jsonResp({ error: 'Nie udało się zaktualizować uprawnień patrona.' }, 503);
    }
  }

  return jsonResp({ error: 'Nieznany punkt końcowy organizera.' }, 404);
}
