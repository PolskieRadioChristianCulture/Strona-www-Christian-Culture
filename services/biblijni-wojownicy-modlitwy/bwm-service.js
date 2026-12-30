// Biblijni Wojownicy Modlitwy — wspólny licznik serwerowy (Cloudflare D1, env.milion_db).
// Wojownicy, modlitwy, intencje po filtrze i moderacji oraz akcja 🙏 „przyjęta”
// są wspólne dla wszystkich urządzeń. Jeden losowy token urządzenia:
// - dołączenie do wojowników liczy się raz,
// - przycisk modlitwy liczy się raz dziennie,
// - 🙏 „przyjęta” przy intencji przełącza się raz na urządzenie,
// - intencje przechodzą ten sam filtr biblijny co w przeglądarce
//   (wyłącznie biblijne, do Ojca w imieniu Jezusa Chrystusa, za pośrednictwem
//   Ducha Świętego i Jezusa Chrystusa, bez innych pośredników i wulgaryzmów);
//   wpisy podejrzane trafiają do moderacji i nie pokazują się na ścianie.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CATEGORIES = ['Zdrowie', 'Rodzina', 'Praca i finanse', 'Pokój w sercu', 'Uwolnienie', 'Podziękowanie', 'Nawrócenie', 'Zbawienie', 'Inna intencja'];
const SEEDS = [
  ['seed-pokoj', 'Wojownik', 'Pokój w sercu', 'Proszę o pokój dla wszystkich, którzy dziś czują się samotni.'],
  ['seed-rodzina', 'Anonimowo', 'Rodzina', 'Proszę o zgodę, zdrowie i Boże prowadzenie dla mojej rodziny.']
];

const json = (body, status = 200) => Response.json(body, {
  status,
  headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
});

function normalizeText(t) {
  return (t || '').toLowerCase()
    .replace(/[ąćęłńóśźż]/g, c => ({ 'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n', 'ó': 'o', 'ś': 's', 'ź': 'z', 'ż': 'z' }[c]))
    .replace(/[@4]/g, 'a').replace(/0/g, 'o').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/\$/g, 's')
    .replace(/(.)\1{2,}/g, '$1$1');
}

// Ten sam filtr co w przeglądarce. Wynik: 'ok' | 'reject' | 'moderation'.
function checkIntention(name, text) {
  const raw = (name + ' ' + text), n = normalizeText(raw), compact = n.replace(/[^a-z]/g, '');
  const profanity = ['kurw', 'chuj', 'pierdol', 'spierdal', 'skurw', 'jebac', 'jebany', 'jebana', 'jebane', 'pojeb', 'wyjeb', 'zajeb', 'kutas', 'cipa', 'pizd', 'gowno', 'zasran', 'dziwk', 'fuck', 'shit', 'bitch', 'asshole'];
  if (profanity.some(w => compact.includes(w))) return { status: 'reject', reason: 'Intencja nie została przyjęta: zawiera przekleństwa albo wulgaryzmy. Napisz ją spokojnie i biblijnie, do Ojca w imieniu Jezusa Chrystusa.' };
  const otherMediators = [/maryj/, /matk[ao] boz/, /bogurodzic/, /krolow[ao] (nieba|polska|rozanca)/, /rozaniec|rozanca/, /nowenn/, /litani[ae]/, /wstawiennictw/, /posrednictw(o|a|em|ie)?\b(?!\s+(ducha|jezusa|chrystusa))/, /papiez/, /czyscc|czyscow/, /odpust/, /aniol(e|owi|a)? stroz/, /swiet(y|a|ego|ej|emu) (antoni|judo|tadeusz|franciszek|janie|jozefie|mikolaju|pio|faustyno|teres)/, /do swiet/, /przez swiet/, /swieci,? (modlcie|wstawcie|pomozcie)/];
  if (otherMediators.some(r => r.test(n))) return { status: 'reject', reason: 'Intencja nie została przyjęta: akceptujemy wyłącznie intencje biblijne, kierowane do Ojca w imieniu Jezusa Chrystusa, za pośrednictwem Ducha Świętego i Jezusa Chrystusa, bez żadnych innych pośredników. Przepisz intencję w tej formie.' };
  const nonBiblical = [/horoskop/, /wrozb/, /tarot/, /astrolog/, /reiki/, /karma|karmy/, /budd/, /allah/, /mahomet/, /krishn|kryszn/, /wszechswiat(a|owi)? (prosze|dziekuje|pomoz)/, /energia (kosmiczna|wszechswiata)/];
  if (nonBiblical.some(r => r.test(n))) return { status: 'reject', reason: 'Intencja nie została przyjęta: na tej ścianie akceptujemy wyłącznie intencje biblijne, w imieniu Jezusa Chrystusa. Przepisz intencję biblijnie.' };
  if (/https?:|www\.|@\w+\.\w+|\b\d{3}[ -]?\d{3}[ -]?\d{3}\b/.test(raw)) return { status: 'moderation', reason: 'Dziękujemy. Intencja trafiła do moderacji i pojawi się na ścianie po sprawdzeniu. Nie wpisuj linków ani danych kontaktowych.' };
  if (/(.)\1{5,}/.test(text) || text.trim().length < 8) return { status: 'moderation', reason: 'Dziękujemy. Intencja trafiła do moderacji i pojawi się na ścianie po sprawdzeniu. Napisz proszę pełnym, biblijnym zdaniem.' };
  return { status: 'ok' };
}

async function ensureTables(db) {
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS bwm_warriors (token TEXT PRIMARY KEY, created_at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS bwm_prayers (token TEXT NOT NULL, day TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY (token, day))'),
    db.prepare('CREATE TABLE IF NOT EXISTS bwm_intentions (id TEXT PRIMARY KEY, token TEXT NOT NULL, name TEXT NOT NULL, cat TEXT NOT NULL, text TEXT NOT NULL, status TEXT NOT NULL, created_at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS bwm_accepted (intention_id TEXT NOT NULL, token TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY (intention_id, token))')
  ]);
  for (const [id, name, cat, text] of SEEDS) {
    await db.prepare(
      "INSERT OR IGNORE INTO bwm_intentions (id, token, name, cat, text, status, created_at) VALUES (?, 'seed', ?, ?, ?, 'ok', 0)"
    ).bind(id, name, cat, text).run();
  }
}

const today = () => new Date().toISOString().slice(0, 10);

async function state(db, token) {
  const counts = await db.prepare(
    `SELECT (SELECT COUNT(*) FROM bwm_warriors) AS warriors,
            (SELECT COUNT(*) FROM bwm_prayers) AS prayers,
            (SELECT COUNT(*) FROM bwm_intentions WHERE status = 'ok') AS intentions`
  ).first();
  const rows = await db.prepare(
    `SELECT i.id, i.name, i.cat, i.text, i.created_at,
            (SELECT COUNT(*) FROM bwm_accepted a WHERE a.intention_id = i.id) AS accepted,
            EXISTS (SELECT 1 FROM bwm_accepted a WHERE a.intention_id = i.id AND a.token = ?) AS mine
     FROM bwm_intentions i WHERE i.status = 'ok'
     ORDER BY i.created_at DESC LIMIT 60`
  ).bind(token || '').all();
  let joined = false, prayedToday = false;
  if (token) {
    joined = !!(await db.prepare('SELECT 1 AS x FROM bwm_warriors WHERE token = ?').bind(token).first());
    prayedToday = !!(await db.prepare('SELECT 1 AS x FROM bwm_prayers WHERE token = ? AND day = ?').bind(token, today()).first());
  }
  return {
    success: true,
    warriors: Number(counts?.warriors) || 0,
    prayers: Number(counts?.prayers) || 0,
    intentionsCount: Number(counts?.intentions) || 0,
    intentions: (rows.results || []).map(r => ({
      id: r.id, name: r.name, cat: r.cat, text: r.text,
      accepted: Number(r.accepted) || 0, mine: !!r.mine, createdAt: Number(r.created_at) || 0
    })),
    joined, prayedToday
  };
}

export async function handleBiblijniWojownicyApi(request, db) {
  if (!db) return json({ error: 'bwm_unavailable' }, 503);
  try {
    await ensureTables(db);
    const url = new URL(request.url);
    if (request.method === 'GET') {
      const token = url.searchParams.get('token') || '';
      return json(await state(db, UUID.test(token) ? token : ''));
    }
    if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
    if (request.headers.get('Origin') !== url.origin) return json({ error: 'origin_required' }, 403);
    let body;
    try { body = await request.json(); } catch { return json({ error: 'invalid_body' }, 400); }
    const token = typeof body?.token === 'string' ? body.token : '';
    if (!UUID.test(token)) return json({ error: 'invalid_token' }, 400);
    const action = body?.action;
    const now = Date.now();

    if (action === 'state') {
      return json(await state(db, token));
    }

    if (action === 'join') {
      await db.prepare('INSERT OR IGNORE INTO bwm_warriors (token, created_at) VALUES (?, ?)').bind(token, now).run();
      return json(await state(db, token));
    }
    if (action === 'pray') {
      const before = await db.prepare('SELECT 1 AS x FROM bwm_prayers WHERE token = ? AND day = ?').bind(token, today()).first();
      await db.prepare('INSERT OR IGNORE INTO bwm_prayers (token, day, created_at) VALUES (?, ?, ?)').bind(token, today(), now).run();
      return json({ ...(await state(db, token)), alreadyPrayed: !!before });
    }
    if (action === 'accept') {
      const id = typeof body?.id === 'string' ? body.id : '';
      const exists = await db.prepare("SELECT 1 AS x FROM bwm_intentions WHERE id = ? AND status = 'ok'").bind(id).first();
      if (!exists) return json({ error: 'intention_not_found' }, 404);
      const mine = await db.prepare('SELECT 1 AS x FROM bwm_accepted WHERE intention_id = ? AND token = ?').bind(id, token).first();
      if (mine) {
        await db.prepare('DELETE FROM bwm_accepted WHERE intention_id = ? AND token = ?').bind(id, token).run();
      } else {
        await db.prepare('INSERT OR IGNORE INTO bwm_accepted (intention_id, token, created_at) VALUES (?, ?, ?)').bind(id, token, now).run();
      }
      return json(await state(db, token));
    }
    if (action === 'intention') {
      const name = (typeof body?.name === 'string' ? body.name.trim() : '').slice(0, 40) || 'Anonimowo';
      const cat = CATEGORIES.includes(body?.cat) ? body.cat : 'Inna intencja';
      const text = (typeof body?.text === 'string' ? body.text.trim() : '').slice(0, 500);
      if (!text) return json({ error: 'invalid_intention' }, 400);
      // Ochrona przed zalewaniem ściany: najwyżej 3 intencje z urządzenia na dobę.
      const dayStart = Date.parse(today() + 'T00:00:00Z');
      const recent = await db.prepare(
        'SELECT COUNT(*) AS n FROM bwm_intentions WHERE token = ? AND created_at >= ?'
      ).bind(token, dayStart).first();
      if ((Number(recent?.n) || 0) >= 3) {
        return json({ ...(await state(db, token)), verdict: 'moderation', reason: 'Dziękujemy. Dzisiejszy limit intencji z tego urządzenia został wykorzystany — wróć jutro albo zadzwoń na Infolinię NADZIEJA.' });
      }
      const verdict = checkIntention(name, text);
      if (verdict.status === 'reject') {
        return json({ ...(await state(db, token)), verdict: 'reject', reason: verdict.reason });
      }
      const id = crypto.randomUUID();
      await db.prepare(
        'INSERT INTO bwm_intentions (id, token, name, cat, text, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).bind(id, token, name, cat, text, verdict.status, now).run();
      return json({ ...(await state(db, token)), verdict: verdict.status, reason: verdict.reason || null, intentionId: id });
    }
    return json({ error: 'invalid_action' }, 400);
  } catch {
    return json({ error: 'bwm_unavailable' }, 503);
  }
}
