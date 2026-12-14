// #NiosęTO — zaplecze zgłoszeń (Cloudflare Worker + KV, ZERO COST).
// Trasa: polskieradio.cc/api/niose-to/*
//  GET    /api/niose-to/stats       — prawdziwe statystyki i ostatnie zgłoszenia
//  POST   /api/niose-to/zgloszenie  — zgłoszenie niesienia + nominacja
//  DELETE /api/niose-to/zgloszenie  — usunięcie własnego zgłoszenia tokenem
// Prywatność: tylko imię wyświetlane, miasto, opcjonalnie kraj i imię
// nominowanej osoby. Bez e-maili i telefonów. Surowy adres IP nie jest
// przechowywany — do limitu częstości służy wyłącznie jego skrót SHA-256
// z solą, wygasający po godzinie. Zgłoszenia wygasają po 370 dniach.

export const LIMITS = {
  perIpPerHour: 5,
  globalPerDay: 800,
  retentionDays: 370,
  recentMax: 60,
  atlasDays: 7,
};
const ALLOWED_ORIGINS = new Set([
  'https://polskieradio.cc',
  'https://www.polskieradio.cc',
]);

// Słownik współrzędnych znanych miast (Polska i Polonia). Nieznane miasta
// geokoduje Worker przez OpenStreetMap Nominatim z pamięcią podręczną w KV.
export const KNOWN_CITIES = {
  'warszawa': [52.23, 21.01], 'lublin': [51.25, 22.57], 'krakow': [50.06, 19.94],
  'gdansk': [54.35, 18.65], 'wroclaw': [51.11, 17.03], 'poznan': [52.41, 16.93],
  'lodz': [51.76, 19.46], 'szczecin': [53.43, 14.55], 'bydgoszcz': [53.12, 18.01],
  'katowice': [50.26, 19.02], 'bialystok': [53.13, 23.17], 'gdynia': [54.52, 18.53],
  'czestochowa': [50.81, 19.12], 'radom': [51.40, 21.15], 'torun': [53.01, 18.60],
  'kielce': [50.87, 20.63], 'gliwice': [50.29, 18.67], 'zabrze': [50.32, 18.79],
  'olsztyn': [53.78, 20.49], 'rzeszow': [50.04, 21.99], 'ostrowiec swietokrzyski': [50.93, 21.39],
  'opole': [50.67, 17.92], 'gorzow wielkopolski': [52.73, 15.24], 'zielona gora': [51.94, 15.51],
  'sopot': [54.44, 18.56], 'zakopane': [49.30, 19.95], 'siedlce': [52.17, 22.29],
  'lomza': [53.18, 22.06], 'suwalki': [54.10, 22.93], 'zamosc': [50.72, 23.25],
  'chelm': [51.14, 23.47], 'pulawy': [51.42, 21.97], 'swidnik': [51.22, 22.69],
  'londyn': [51.51, -0.13], 'london': [51.51, -0.13], 'dublin': [53.35, -6.26],
  'paryz': [48.85, 2.35], 'paris': [48.85, 2.35], 'berlin': [52.52, 13.40],
  'monachium': [48.14, 11.58], 'munich': [48.14, 11.58], 'hamburg': [53.55, 9.99],
  'frankfurt': [50.11, 8.68], 'kolonia': [50.94, 6.96], 'wieden': [48.21, 16.37],
  'vienna': [48.21, 16.37], 'amsterdam': [52.37, 4.90], 'bruksela': [50.85, 4.35],
  'sztokholm': [59.33, 18.07], 'stockholm': [59.33, 18.07], 'oslo': [59.91, 10.75],
  'kopenhaga': [55.68, 12.57], 'reykjavik': [64.15, -21.94], 'madryt': [40.42, -3.70],
  'barcelona': [41.39, 2.17], 'rzym': [41.90, 12.50], 'rome': [41.90, 12.50],
  'praga': [50.08, 14.42], 'bratyslawa': [48.15, 17.11], 'budapeszt': [47.50, 19.04],
  'wilno': [54.69, 25.28], 'vilnius': [54.69, 25.28], 'kijow': [50.45, 30.52],
  'kyiv': [50.45, 30.52], 'lwow': [49.84, 24.03], 'minsk': [53.90, 27.56],
  'nowy jork': [40.71, -74.01], 'new york': [40.71, -74.01], 'chicago': [41.88, -87.63],
  'toronto': [43.65, -79.38], 'los angeles': [34.05, -118.24], 'vancouver': [49.28, -123.12],
  'montreal': [45.50, -73.57], 'winnipeg': [49.90, -97.14], 'denver': [39.74, -104.99],
  'calgary': [51.04, -114.07], 'seattle': [47.61, -122.33], 'houston': [29.76, -95.37],
  'miami': [25.76, -80.19], 'boston': [42.36, -71.06], 'filadelfia': [39.95, -75.17],
  'sao paulo': [-23.55, -46.63], 'rio de janeiro': [-22.91, -43.17],
  'buenos aires': [-34.60, -58.38], 'santiago': [-33.45, -70.67], 'lima': [-12.05, -77.04],
  'meksyk': [19.43, -99.13], 'mexico city': [19.43, -99.13],
  'auckland': [-36.85, 174.76], 'wellington': [-41.29, 174.78],
  'sydney': [-33.87, 151.21], 'melbourne': [-37.81, 144.96], 'brisbane': [-27.47, 153.03],
  'perth': [-31.95, 115.86], 'adelaida': [-34.93, 138.60],
  'tokio': [35.68, 139.69], 'tokyo': [35.68, 139.69], 'seul': [37.57, 126.98],
  'seoul': [37.57, 126.98], 'szanghaj': [31.23, 121.47], 'pekin': [39.90, 116.40],
  'bangkok': [13.76, 100.50], 'manila': [14.60, 120.98], 'delhi': [28.61, 77.21],
  'karaczi': [24.86, 67.00], 'dubaj': [25.20, 55.27], 'dubai': [25.20, 55.27],
  'teheran': [35.69, 51.42], 'jerozolima': [31.78, 35.22], 'jerusalem': [31.78, 35.22],
  'tel awiw': [32.09, 34.78], 'amman': [31.95, 35.93], 'kair': [30.04, 31.24],
  'johannesburg': [-26.20, 28.05], 'kapsztad': [-33.92, 18.42],
  'honolulu': [21.31, -157.86], 'anchorage': [61.22, -149.90],
  'samoa': [-13.85, -171.75], 'fidzi': [-18.12, 178.45], 'azory': [38.72, -27.22],
};

export function normalize(s) {
  return String(s || '').toLowerCase().normalize('NFD')
    .replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').replace(/\s+/g, ' ').trim();
}

/** Dzień kalendarzowy Europe/Warsaw, np. 2026-12-14. */
export function dayKey(nowMs) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date(nowMs));
  const get = (t) => parts.find((p) => p.type === t).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}
export function shiftDay(day, delta) {
  const d = new Date(day + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

export async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const LINK_RE = /(https?:|www\.|@|\.(pl|com|net|org|cc|io|eu|de|uk)\b)/i;
const NAME_RE = /^[\p{L}][\p{L} .'\-]*$/u;

export function validateField(value, { min = 0, max, label }) {
  const v = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
  if (v.length < min) return { error: `Uzupełnij proszę pole: ${label}.` };
  if (v.length > max) return { error: `Pole „${label}” jest za długie (maksymalnie ${max} znaków).` };
  if (v && LINK_RE.test(v)) return { error: `Pole „${label}” nie może zawierać linków ani adresów e-mail.` };
  if (v && !NAME_RE.test(v)) return { error: `Pole „${label}” może zawierać tylko litery, spacje, myślniki i apostrofy.` };
  return { value: v };
}

export function validateSubmission(body) {
  if (!body || typeof body !== 'object') return { error: 'Nieprawidłowe zgłoszenie.' };
  const fields = [
    ['name', { min: 2, max: 40, label: 'Twoje imię' }],
    ['city', { min: 2, max: 60, label: 'Twoje miasto' }],
    ['country', { min: 0, max: 60, label: 'Kraj' }],
    ['nomName', { min: 0, max: 40, label: 'Imię nominowanej osoby' }],
    ['nomCity', { min: 0, max: 60, label: 'Miasto nominowanej osoby' }],
  ];
  const out = {};
  for (const [key, opts] of fields) {
    const r = validateField(body[key], opts);
    if (r.error) return r;
    out[key] = r.value;
  }
  out.consent = body.consent === true;
  return { value: out };
}

async function geocode(env, city, country, fetchFn) {
  const key = normalize(city);
  const known = KNOWN_CITIES[key];
  if (known) return { lat: known[0], lon: known[1], source: 'slownik' };
  const cacheKey = 'geo:' + key + '|' + normalize(country);
  try {
    const cached = await env.NIOSE_KV.get(cacheKey, 'json');
    if (cached) return cached;
  } catch { /* pamięć podręczna jest opcjonalna */ }
  try {
    const q = encodeURIComponent(country ? `${city}, ${country}` : city);
    const res = await fetchFn(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${q}`,
      { headers: { 'User-Agent': 'NiosęTO Christian Culture (polskieradio.cc/niose-to)' } });
    if (res.ok) {
      const arr = await res.json();
      if (Array.isArray(arr) && arr[0]) {
        const found = { lat: Number(arr[0].lat), lon: Number(arr[0].lon), source: 'osm' };
        if (Number.isFinite(found.lat) && Number.isFinite(found.lon)) {
          try {
            await env.NIOSE_KV.put(cacheKey, JSON.stringify(found),
              { expirationTtl: 180 * 86400 });
          } catch { /* zapis pamięci podręcznej jest opcjonalny */ }
          return found;
        }
      }
    }
  } catch { /* brak geokodowania nie blokuje zgłoszenia */ }
  return { lat: null, lon: null, source: null };
}

async function listDay(env, day) {
  const keys = [];
  let cursor;
  do {
    const page = await env.NIOSE_KV.list({ prefix: `entry:${day}:`, cursor, limit: 1000 });
    keys.push(...page.keys);
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor && keys.length < 5000);
  return keys;
}

function summarize(keys) {
  const cities = new Set();
  let nominations = 0;
  const recent = [];
  for (const k of keys) {
    const m = k.metadata || {};
    if (m.cityKey) cities.add(m.cityKey);
    if (m.nom) nominations += 1;
    if (m.name && m.city) {
      recent.push({
        name: m.name, city: m.city, country: m.country || '',
        lat: m.lat ?? null, lon: m.lon ?? null, at: m.at || null,
      });
    }
  }
  recent.sort((a, b) => String(b.at).localeCompare(String(a.at)));
  return {
    carriers: keys.length,
    cities: cities.size,
    nominations,
    recent: recent.slice(0, LIMITS.recentMax),
    cityNames: [...new Set(recent.map((r) => r.city))].slice(0, 12),
  };
}

async function stats(env, nowMs) {
  const today = dayKey(nowMs);
  const days = [];
  for (let i = 0; i < LIMITS.atlasDays; i++) days.push(shiftDay(today, -i));
  const perDay = await Promise.all(days.map(async (day) => {
    const s = summarize(await listDay(env, day));
    return { date: day, carriers: s.carriers, cities: s.cities,
      nominations: s.nominations, cityNames: s.cityNames, recent: s.recent };
  }));
  const todayStats = perDay[0];
  return {
    ok: true,
    date: today,
    today: {
      carriers: todayStats.carriers, cities: todayStats.cities,
      nominations: todayStats.nominations, recent: todayStats.recent,
    },
    atlas: perDay.filter((d) => d.carriers > 0).map(({ recent, ...rest }) => rest),
  };
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function handle(request, env, { nowMs = Date.now(), fetchFn = fetch } = {}) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '');

  if (request.method === 'GET' && path === '/api/niose-to/stats') {
    return json(await stats(env, nowMs));
  }

  if (request.method === 'POST' && path === '/api/niose-to/zgloszenie') {
    const origin = request.headers.get('Origin');
    if (!origin || !ALLOWED_ORIGINS.has(origin)) {
      return json({ ok: false, error: 'Zgłoszenie można wysłać tylko ze strony polskieradio.cc/niose-to.' }, 403);
    }
    let body;
    try { body = await request.json(); }
    catch { return json({ ok: false, error: 'Nie udało się odczytać zgłoszenia. Spróbuj ponownie.' }, 400); }
    // Honeypot: pole niewidoczne dla ludzi — boty je wypełniają.
    if (body && typeof body.website === 'string' && body.website.trim()) {
      return json({ ok: true, honeypot: true });
    }
    const checked = validateSubmission(body);
    if (checked.error) return json({ ok: false, error: checked.error }, 400);
    const data = checked.value;

    // Limit częstości per adres IP (tylko skrót, wygasa po godzinie).
    const ip = request.headers.get('CF-Connecting-IP') || 'brak';
    const hour = Math.floor(nowMs / 3600000);
    const rlKey = 'rl:' + hour + ':' + (await sha256Hex('niose-to|' + ip)).slice(0, 32);
    const used = Number(await env.NIOSE_KV.get(rlKey)) || 0;
    if (used >= LIMITS.perIpPerHour) {
      return json({ ok: false, error: 'Z tego połączenia wysłano już kilka zgłoszeń. Odczekaj proszę godzinę i spróbuj ponownie.' }, 429);
    }

    const day = dayKey(nowMs);
    const todayKeys = await listDay(env, day);
    if (todayKeys.length >= LIMITS.globalPerDay) {
      return json({ ok: false, error: 'Dzienny limit zgłoszeń został osiągnięty. Wróć proszę jutro o świcie.' }, 429);
    }

    const geo = await geocode(env, data.city, data.country, fetchFn);
    const id = crypto.randomUUID();
    const token = crypto.randomUUID() + crypto.randomUUID();
    const at = new Date(nowMs).toISOString();
    const entry = {
      id, day, at, consent: data.consent,
      name: data.consent ? data.name : null,
      city: data.consent ? data.city : null,
      country: data.consent ? data.country : null,
      lat: data.consent ? geo.lat : null,
      lon: data.consent ? geo.lon : null,
      nomName: data.nomName || null,
      nomCity: data.nomCity || null,
      tokenHash: await sha256Hex(token),
    };
    const metadata = {
      cityKey: normalize(data.city),
      nom: data.nomName ? 1 : 0,
      at,
      ...(data.consent ? {
        name: data.name, city: data.city, country: data.country,
        lat: geo.lat, lon: geo.lon,
      } : {}),
    };
    await env.NIOSE_KV.put(`entry:${day}:${id}`, JSON.stringify(entry), {
      expirationTtl: LIMITS.retentionDays * 86400,
      metadata,
    });
    await env.NIOSE_KV.put(rlKey, String(used + 1), { expirationTtl: 3600 });

    return json({
      ok: true,
      id, token, day,
      entry: {
        name: data.name, city: data.city, country: data.country,
        lat: geo.lat, lon: geo.lon, consent: data.consent,
        nomName: data.nomName, nomCity: data.nomCity, at,
      },
      stats: await stats(env, nowMs),
    }, 201);
  }

  if (request.method === 'DELETE' && path === '/api/niose-to/zgloszenie') {
    const origin = request.headers.get('Origin');
    if (!origin || !ALLOWED_ORIGINS.has(origin)) {
      return json({ ok: false, error: 'Usunięcie jest możliwe tylko ze strony polskieradio.cc/niose-to.' }, 403);
    }
    let body;
    try { body = await request.json(); }
    catch { return json({ ok: false, error: 'Nieprawidłowe żądanie usunięcia.' }, 400); }
    const { id, day, token } = body || {};
    if (!/^[0-9a-f-]{36}$/.test(id || '') || !/^\d{4}-\d{2}-\d{2}$/.test(day || '') ||
        typeof token !== 'string' || token.length < 20) {
      return json({ ok: false, error: 'Brakuje danych do usunięcia zgłoszenia.' }, 400);
    }
    const key = `entry:${day}:${id}`;
    const entry = await env.NIOSE_KV.get(key, 'json');
    if (!entry) return json({ ok: false, error: 'Nie znaleziono zgłoszenia — być może już zostało usunięte.' }, 404);
    if (entry.tokenHash !== await sha256Hex(token)) {
      return json({ ok: false, error: 'Token usunięcia nie pasuje do tego zgłoszenia.' }, 403);
    }
    await env.NIOSE_KV.delete(key);
    return json({ ok: true, deleted: true, stats: await stats(env, nowMs) });
  }

  return json({ ok: false, error: 'Nie znaleziono takiego adresu API #NiosęTO.' }, 404);
}

export default {
  fetch(request, env) { return handle(request, env); },
};
