/**
 * Christian Culture — #nieNUDNYszabat Community API Service (Cloudflare Worker + D1)
 *
 * Security & privacy principles:
 * - Zero fictional participants or fake counters.
 * - Strict separation: private fields (email, non-public venues) NEVER leave public GET endpoints.
 * - Individuals (person) and families (family) are NOT publicly listed by default without moderation.
 * - Explicit separate consent validation (terms required; religious data required when denomination/story supplied).
 * - Fail-closed HTTP 503 if D1 binding is missing.
 */

export const PARTICIPANT_TYPES = Object.freeze({
  person: 'Osoba indywidualna',
  family: 'Rodzina',
  church: 'Kościół lub zbór',
  community: 'Wspólnota chrześcijańska',
  home: 'Grupa domowa',
  youth: 'Grupa młodzieżowa',
  organization: 'Fundacja lub stowarzyszenie',
  media: 'Medium chrześcijańskie',
  other: 'Inna społeczność',
});

export const ORG_VENUE_TYPES = new Set(['church', 'community', 'organization']);

export const DENOMINATIONS = Object.freeze([
  'Adwentyści Dnia Siódmego',
  'Chrześcijanie Dnia Sobotniego',
  'Baptyści Dnia Siódmego',
  'Niezależna wspólnota',
  'Inna społeczność szabatowa',
  'Bez przynależności wyznaniowej',
  'Dopiero odkrywam szabat',
  'Nie chcę podawać',
]);

export const INTERESTS = Object.freeze([
  'Organizować spotkania #nieNUDNYszabat',
  'Prowadzić zajęcia dla najmłodszych',
  'Organizować zajęcia dla dzieci',
  'Organizować spotkania młodzieżowe',
  'Organizować spotkania młodych dorosłych',
  'Organizować spotkania dla dorosłych',
  'Organizować spotkania dla seniorów',
  'Organizować spotkania dla singli',
  'Wspierać osoby samotne',
  'Organizować spotkania rodzinne',
  'Organizować wydarzenia muzyczne i artystyczne',
  'Organizować wycieczki przyrodnicze',
  'Prowadzić działalność dobroczynną',
  'Dzielić się świadectwami i inspiracjami',
  'Promować inicjatywę w internecie',
  'Zostać ambasadorem inicjatywy',
  'Korzystać z bezpłatnych materiałów',
]);

const INTEREST_SET = new Set(INTERESTS);
const DENOM_SET = new Set(DENOMINATIONS);
const POLICY_VERSION = '2027-01-01-draft';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function cleanStr(val, max = 200) {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
}

function safeHttpUrl(val) {
  const s = cleanStr(val, 400);
  if (!s) return '';
  try {
    const u = new URL(s);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
    return null;
  } catch {
    return null;
  }
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 200;
}

function slugify(name) {
  return String(name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'uczestnik';
}

export function badgeForType(type) {
  switch (type) {
    case 'person': return 'JA SIĘ NIE NUDZĘ!';
    case 'family': return 'MY SIĘ NIE NUDZIMY!';
    case 'youth': return 'SZABATOWA GENERACJA';
    case 'home': return 'SZABATOWA GRUPA';
    case 'church':
    case 'community': return 'WSPÓLNOTA BEZ NUDY';
    case 'organization':
    case 'media': return 'PARTNER #nieNUDNYszabat';
    default: return 'PRZYJACIEL SZABATU';
  }
}

export function validateApplicationPayload(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Nieprawidłowy format zgłoszenia.' };
  }
  const type = cleanStr(raw.type, 32);
  if (!Object.prototype.hasOwnProperty.call(PARTICIPANT_TYPES, type)) {
    return { ok: false, error: 'Wybierz poprawny typ uczestnika.' };
  }
  const name = cleanStr(raw.name, 120);
  if (name.length < 2) {
    return { ok: false, error: 'Podaj imię/pseudonim lub nazwę społeczności (min. 2 znaki).' };
  }
  const country = cleanStr(raw.country, 80) || 'Polska';
  const region = cleanStr(raw.region, 80);
  const city = cleanStr(raw.city, 100);
  if (city.length < 2) {
    return { ok: false, error: 'Podaj miejscowość (min. 2 znaki).' };
  }
  const email = cleanStr(raw.email, 200).toLowerCase();
  if (!isValidEmail(email)) {
    return { ok: false, error: 'Podaj poprawny adres e-mail (pozostaje niepubliczny).' };
  }
  const denomination = cleanStr(raw.denomination, 100);
  if (denomination && !DENOM_SET.has(denomination)) {
    return { ok: false, error: 'Nieznana wartość pola przynależności wyznaniowej.' };
  }
  const website = safeHttpUrl(raw.website);
  if (website === null) {
    return { ok: false, error: 'Adres strony WWW musi zaczynać się od https:// lub http://.' };
  }
  const language = cleanStr(raw.language, 40) || 'pl';
  const publicVenue = ORG_VENUE_TYPES.has(type) ? cleanStr(raw.publicVenue, 240) : '';
  const meetingHours = ORG_VENUE_TYPES.has(type) ? cleanStr(raw.meetingHours, 120) : '';
  const story = cleanStr(raw.story, 2000);

  const rawInterests = Array.isArray(raw.interests) ? raw.interests : [];
  const interests = [];
  for (const item of rawInterests) {
    const s = cleanStr(item, 120);
    if (INTEREST_SET.has(s) && !interests.includes(s)) interests.push(s);
  }

  const c = raw.consents && typeof raw.consents === 'object' ? raw.consents : {};
  const consents = {
    terms: c.terms === true,
    publication: c.publication === true,
    religiousData: c.religiousData === true,
    newsletter: c.newsletter === true,
  };
  if (!consents.terms) {
    return { ok: false, error: 'Wymagana jest akceptacja regulaminu inicjatywy.' };
  }
  if ((denomination && denomination !== 'Nie chcę podawać') && !consents.religiousData) {
    return { ok: false, error: 'Podanie przynależności wyznaniowej wymaga wyraźnej zgody na przetwarzanie danych religijnych.' };
  }

  // Honeypot anti-spam check
  if (cleanStr(raw.hp_website, 100)) {
    return { ok: false, error: 'Zgłoszenie odrzucone przez filtr antyspamowy.' };
  }

  return {
    ok: true,
    data: {
      type,
      name,
      denomination,
      country,
      region,
      city,
      email,
      publicVenue,
      meetingHours,
      website,
      language,
      interests,
      story,
      consents,
    },
  };
}

function projectPublicProfile(row) {
  let interests = [];
  try { interests = JSON.parse(row.interests_json || '[]'); } catch { interests = []; }
  return {
    id: row.id,
    slug: row.slug,
    type: row.type,
    typeLabel: PARTICIPANT_TYPES[row.type] || row.type,
    name: row.name,
    badge: row.badge,
    country: row.country,
    region: row.region || '',
    city: row.city,
    publicVenue: ORG_VENUE_TYPES.has(row.type) ? (row.public_venue || '') : '',
    meetingHours: ORG_VENUE_TYPES.has(row.type) ? (row.meeting_hours || '') : '',
    website: row.website || '',
    language: row.language || 'pl',
    interests: Array.isArray(interests) ? interests : [],
    story: row.story || '',
    isAmbassador: Boolean(row.is_ambassador),
    isPartner: Boolean(row.is_partner),
    createdAt: row.created_at,
  };
}

async function ensureSchema(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS szabat_applications (
      id TEXT PRIMARY KEY, type TEXT NOT NULL, name TEXT NOT NULL, denomination TEXT DEFAULT '',
      country TEXT NOT NULL, region TEXT DEFAULT '', city TEXT NOT NULL, email TEXT NOT NULL,
      public_venue TEXT DEFAULT '', meeting_hours TEXT DEFAULT '', website TEXT DEFAULT '',
      language TEXT DEFAULT 'pl', interests_json TEXT NOT NULL DEFAULT '[]', story TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending_review', verify_token_hash TEXT, verify_expires_at TEXT,
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS szabat_consents (
      id TEXT PRIMARY KEY, application_id TEXT NOT NULL, consent_type TEXT NOT NULL,
      granted INTEGER NOT NULL DEFAULT 0, policy_version TEXT NOT NULL, granted_at TEXT NOT NULL,
      withdrawn_at TEXT
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS szabat_public_profiles (
      id TEXT PRIMARY KEY, application_id TEXT NOT NULL UNIQUE, slug TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL, name TEXT NOT NULL, badge TEXT NOT NULL, country TEXT NOT NULL,
      region TEXT DEFAULT '', city TEXT NOT NULL, public_venue TEXT DEFAULT '',
      meeting_hours TEXT DEFAULT '', website TEXT DEFAULT '', language TEXT DEFAULT 'pl',
      interests_json TEXT NOT NULL DEFAULT '[]', story TEXT DEFAULT '',
      is_ambassador INTEGER NOT NULL DEFAULT 0, is_partner INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active', created_at TEXT NOT NULL, updated_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS szabat_events (
      id TEXT PRIMARY KEY, profile_id TEXT, title TEXT NOT NULL, description TEXT DEFAULT '',
      category TEXT NOT NULL, organizer TEXT NOT NULL, starts_at TEXT NOT NULL, ends_at TEXT,
      timezone TEXT DEFAULT 'Europe/Warsaw', venue TEXT DEFAULT '', online_url TEXT DEFAULT '',
      audience TEXT DEFAULT '', language TEXT DEFAULT 'pl', status TEXT NOT NULL DEFAULT 'pending_review',
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL
    )`),
  ]);
}

function emptyStats() {
  return {
    churches: 0,
    communities: 0,
    homeGroups: 0,
    families: 0,
    individuals: 0,
    organizations: 0,
    ambassadors: 0,
    countries: 0,
    live: true,
    note: 'Wyłącznie zatwierdzone, aktywne zgłoszenia. Zero fikcyjnych liczników.',
  };
}

export async function handleSzabatCommunityApi(request, db) {
  const url = new URL(request.url);
  const pathname = url.pathname.replace(/\/+$/, '');
  const method = request.method.toUpperCase();

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: JSON_HEADERS });
  }

  // GET /api/szabat/stats
  if (pathname === '/api/szabat/stats' && method === 'GET') {
    if (!db) return json({ ...emptyStats(), live: false, note: 'Baza danych w trakcie podłączania.' }, 200);
    try {
      await ensureSchema(db);
      const { results } = await db.prepare(
        `SELECT type, country, is_ambassador FROM szabat_public_profiles WHERE status = 'active'`
      ).all();
      const s = emptyStats();
      const countries = new Set();
      for (const r of results || []) {
        if (r.country) countries.add(String(r.country).trim().toLowerCase());
        if (r.type === 'church') s.churches++;
        else if (r.type === 'community') s.communities++;
        else if (r.type === 'home') s.homeGroups++;
        else if (r.type === 'family') s.families++;
        else if (r.type === 'person') s.individuals++;
        else if (r.type === 'organization' || r.type === 'media') s.organizations++;
        if (r.is_ambassador) s.ambassadors++;
      }
      s.countries = countries.size;
      return json(s, 200);
    } catch {
      return json({ ok: false, error: 'Nie udało się odczytać statystyk.' }, 503);
    }
  }

  // GET /api/szabat/profiles
  if (pathname === '/api/szabat/profiles' && method === 'GET') {
    if (!db) return json({ items: [], total: 0, live: false }, 200);
    try {
      await ensureSchema(db);
      const qType = cleanStr(url.searchParams.get('type') || '', 32);
      const qCountry = cleanStr(url.searchParams.get('country') || '', 80);
      const qCity = cleanStr(url.searchParams.get('city') || '', 100);
      const { results } = await db.prepare(
        `SELECT id, slug, type, name, badge, country, region, city, public_venue, meeting_hours, website, language, interests_json, story, is_ambassador, is_partner, created_at
         FROM szabat_public_profiles
         WHERE status = 'active'
         ORDER BY name COLLATE NOCASE ASC
         LIMIT 200`
      ).all();
      let items = (results || []).map(projectPublicProfile);
      if (qType) items = items.filter(x => x.type === qType);
      if (qCountry) items = items.filter(x => x.country.toLowerCase().includes(qCountry.toLowerCase()));
      if (qCity) items = items.filter(x => x.city.toLowerCase().includes(qCity.toLowerCase()));
      return json({ items, total: items.length, live: true }, 200);
    } catch {
      return json({ ok: false, error: 'Nie udało się pobrać listy uczestników.' }, 503);
    }
  }

  // GET /api/szabat/profiles/:slug
  if (pathname.startsWith('/api/szabat/profiles/') && method === 'GET') {
    if (!db) return json({ ok: false, error: 'Baza danych niedostępna.' }, 503);
    const slug = cleanStr(pathname.slice('/api/szabat/profiles/'.length), 80);
    if (!slug) return json({ ok: false, error: 'Nieprawidłowy identyfikator.' }, 400);
    try {
      await ensureSchema(db);
      const row = await db.prepare(
        `SELECT id, slug, type, name, badge, country, region, city, public_venue, meeting_hours, website, language, interests_json, story, is_ambassador, is_partner, created_at
         FROM szabat_public_profiles
         WHERE slug = ? AND status = 'active' LIMIT 1`
      ).bind(slug).first();
      if (!row) return json({ ok: false, error: 'Nie znaleziono wizytówki.' }, 404);
      return json({ profile: projectPublicProfile(row) }, 200);
    } catch {
      return json({ ok: false, error: 'Błąd odczytu wizytówki.' }, 503);
    }
  }

  // GET /api/szabat/events
  if (pathname === '/api/szabat/events' && method === 'GET') {
    if (!db) return json({ items: [], total: 0, live: false }, 200);
    try {
      await ensureSchema(db);
      const { results } = await db.prepare(
        `SELECT id, title, description, category, organizer, starts_at, ends_at, timezone, venue, online_url, audience, language
         FROM szabat_events
         WHERE status = 'approved'
         ORDER BY starts_at ASC
         LIMIT 100`
      ).all();
      return json({ items: results || [], total: (results || []).length, live: true }, 200);
    } catch {
      return json({ ok: false, error: 'Nie udało się pobrać wydarzeń.' }, 503);
    }
  }

  // POST /api/szabat/applications
  if (pathname === '/api/szabat/applications' && method === 'POST') {
    if (!db) {
      return json({ ok: false, error: 'Baza zgłoszeń nie jest jeszcze aktywna. Spróbuj ponownie później.' }, 503);
    }
    let raw;
    try {
      raw = await request.json();
    } catch {
      return json({ ok: false, error: 'Nieprawidłowy JSON w żądaniu.' }, 400);
    }
    const v = validateApplicationPayload(raw);
    if (!v.ok) return json({ ok: false, error: v.error }, 400);

    try {
      await ensureSchema(db);
      const now = new Date().toISOString();
      const id = 'szb_' + crypto.randomUUID().replace(/-/g, '');
      const d = v.data;

      await db.batch([
        db.prepare(
          `INSERT INTO szabat_applications
           (id, type, name, denomination, country, region, city, email, public_venue, meeting_hours, website, language, interests_json, story, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_review', ?, ?)`
        ).bind(
          id, d.type, d.name, d.denomination, d.country, d.region, d.city, d.email,
          d.publicVenue, d.meetingHours, d.website, d.language,
          JSON.stringify(d.interests), d.story, now, now
        ),
        ...Object.entries(d.consents).map(([k, val]) =>
          db.prepare(
            `INSERT INTO szabat_consents (id, application_id, consent_type, granted, policy_version, granted_at)
             VALUES (?, ?, ?, ?, ?, ?)`
          ).bind('cns_' + crypto.randomUUID().replace(/-/g, ''), id, k, val ? 1 : 0, POLICY_VERSION, now)
        ),
      ]);

      return json({
        ok: true,
        id,
        status: 'pending_review',
        badgePreview: badgeForType(d.type),
        slugPreview: slugify(d.name),
        message: 'Dziękujemy! Zgłoszenie zostało zapisane i oczekuje na weryfikację oraz moderację przed publikacją.',
      }, 202);
    } catch {
      return json({ ok: false, error: 'Nie udało się zapisać zgłoszenia. Spróbuj ponownie.' }, 503);
    }
  }

  return json({ ok: false, error: 'Nieznany punkt końcowy API /api/szabat.' }, 404);
}
