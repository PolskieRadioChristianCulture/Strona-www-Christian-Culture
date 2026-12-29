// Globalne statystyki ankiety „Sylwester po Twojemu” (A–E).
// Wyniki są publiczne: każdy widzi zagregowane głosy bez logowania.
// Jeden losowy token urządzenia = jeden głos; zmiana wyboru aktualizuje ten sam głos.
const OPTIONS = ['A', 'B', 'C', 'D', 'E'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const json = (body, status = 200) => Response.json(body, {
  status,
  headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
});

async function ensureTable(db) {
  await db.prepare(
    'CREATE TABLE IF NOT EXISTS ankieta_sylwester_votes (token TEXT PRIMARY KEY, option TEXT NOT NULL, updated_at INTEGER NOT NULL)'
  ).run();
}

async function results(db) {
  const rows = await db.prepare(
    'SELECT option, COUNT(*) AS n FROM ankieta_sylwester_votes GROUP BY option'
  ).all();
  const counts = { A: 0, B: 0, C: 0, D: 0, E: 0 };
  for (const row of rows.results || []) {
    if (OPTIONS.includes(row.option)) counts[row.option] = Number(row.n) || 0;
  }
  const total = OPTIONS.reduce((sum, opt) => sum + counts[opt], 0);
  return { counts, total };
}

export async function handleAnkietaSylwesterApi(request, db) {
  if (!db) return json({ error: 'poll_unavailable' }, 503);
  try {
    await ensureTable(db);
    if (request.method === 'GET') {
      return json({ success: true, ...(await results(db)) });
    }
    if (request.method !== 'POST' && request.method !== 'DELETE') {
      return json({ error: 'method_not_allowed' }, 405);
    }
    if (request.headers.get('Origin') !== new URL(request.url).origin) {
      return json({ error: 'origin_required' }, 403);
    }
    let body;
    try { body = await request.json(); } catch { return json({ error: 'invalid_body' }, 400); }
    const token = typeof body?.token === 'string' ? body.token : '';
    if (!UUID.test(token)) return json({ error: 'invalid_token' }, 400);

    if (request.method === 'DELETE') {
      await db.prepare('DELETE FROM ankieta_sylwester_votes WHERE token = ?').bind(token).run();
      return json({ success: true, myVote: null, ...(await results(db)) });
    }

    const option = typeof body?.option === 'string' ? body.option.toUpperCase() : '';
    if (!OPTIONS.includes(option)) return json({ error: 'invalid_option' }, 400);
    await db.prepare(
      `INSERT INTO ankieta_sylwester_votes (token, option, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(token) DO UPDATE SET option = excluded.option, updated_at = excluded.updated_at`
    ).bind(token, option, Date.now()).run();
    return json({ success: true, myVote: option, ...(await results(db)) });
  } catch {
    return json({ error: 'poll_unavailable' }, 503);
  }
}
