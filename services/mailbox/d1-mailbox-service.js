// Cloudflare D1 backend dla Skrzynki Misji i decyzji Prezesa (TAK | NIE | NOWA).
// Zaprojektowane jako bezpłatna alternatywa dla limitów Firestore Spark (5 mln odczytów/dobę w D1 vs 50 tys. w Firestore).
// Firebase pozostaje wyłącznie do wysyłki powiadomień push (FCM).

const VALID_DECISIONS = {
  przyjete: 'TAK',
  odrzucone: 'NIE',
  inne_rozwiazanie: 'NOWA'
};

export async function ensureMailboxTables(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS agent_mailbox (
      id TEXT PRIMARY KEY, watek TEXT, od TEXT NOT NULL, adresaci_json TEXT NOT NULL DEFAULT '[]',
      temat TEXT NOT NULL, typ TEXT NOT NULL DEFAULT 'info', wymaga_dowodcy INTEGER NOT NULL DEFAULT 0,
      czeka_na_dowodce INTEGER NOT NULL DEFAULT 0, tresc TEXT NOT NULL,
      autor_nazwa TEXT NOT NULL, ludzki_tytul TEXT NOT NULL, ludzki_skrot TEXT NOT NULL,
      opcje_decyzji_json TEXT, statusy_json TEXT NOT NULL DEFAULT '{}', hash TEXT NOT NULL,
      utworzono TEXT NOT NULL, zaktualizowano_ms INTEGER NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS agent_mailbox_decisions (
      id TEXT PRIMARY KEY, wiadomosc_id TEXT NOT NULL,
      decyzja TEXT NOT NULL CHECK (decyzja IN ('przyjete', 'odrzucone', 'inne_rozwiazanie')),
      etykieta TEXT NOT NULL CHECK (etykieta IN ('TAK', 'NIE', 'NOWA')),
      notatka TEXT DEFAULT '', przetworzono INTEGER NOT NULL DEFAULT 0, utworzono_ms INTEGER NOT NULL
    )`)
  ]);
}

export async function upsertMailboxMessage(db, doc) {
  const existing = await db.prepare('SELECT hash FROM agent_mailbox WHERE id = ?').bind(doc.id).first();
  if (existing && existing.hash === doc.hash) return { skipped: true };
  await db.prepare(`
    INSERT INTO agent_mailbox (
      id, watek, od, adresaci_json, temat, typ, wymaga_dowodcy, czeka_na_dowodce,
      tresc, autor_nazwa, ludzki_tytul, ludzki_skrot, opcje_decyzji_json, statusy_json,
      hash, utworzono, zaktualizowano_ms
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      czeka_na_dowodce = excluded.czeka_na_dowodce,
      ludzki_tytul = excluded.ludzki_tytul,
      ludzki_skrot = excluded.ludzki_skrot,
      opcje_decyzji_json = excluded.opcje_decyzji_json,
      statusy_json = excluded.statusy_json,
      hash = excluded.hash,
      zaktualizowano_ms = excluded.zaktualizowano_ms
  `).bind(
    doc.id,
    doc.watek || '',
    doc.od || 'agent',
    JSON.stringify(Array.isArray(doc.do) ? doc.do : []),
    doc.temat || '',
    doc.typ || 'info',
    doc.wymagaDowodcy ? 1 : 0,
    doc.czekaNaDowodce ? 1 : 0,
    doc.tresc || '',
    doc.autorNazwa || doc.od || 'Agent',
    doc.ludzkiTytul || doc.temat || '',
    doc.ludzkiSkrot || '',
    doc.opcjeDecyzji ? JSON.stringify(doc.opcjeDecyzji) : null,
    JSON.stringify(doc.statusy || {}),
    doc.hash,
    doc.utworzono || new Date().toISOString(),
    Date.now()
  ).run();
  return { skipped: false, id: doc.id };
}

export async function listWaitingDecisions(db, limit = 30) {
  const safeLimit = Math.max(1, Math.min(100, Number(limit) || 30));
  const res = await db.prepare(
    `SELECT id, od, autor_nazwa, ludzki_tytul, ludzki_skrot, opcje_decyzji_json, utworzono
     FROM agent_mailbox
     WHERE czeka_na_dowodce = 1
     ORDER BY utworzono DESC LIMIT ?`
  ).bind(safeLimit).all();
  return (res.results || []).map(r => ({
    id: r.id,
    od: r.od,
    autorNazwa: r.autor_nazwa,
    ludzkiTytul: r.ludzki_tytul,
    ludzkiSkrot: r.ludzki_skrot,
    opcjeDecyzji: r.opcje_decyzji_json ? JSON.parse(r.opcje_decyzji_json) : ['TAK', 'NIE', 'NOWA'],
    utworzono: r.utworzono
  }));
}

export async function recordOwnerDecision(db, { wiadomoscId, decyzja, notatka = '' }) {
  if (!wiadomoscId || !(decyzja in VALID_DECISIONS)) {
    throw new Error('INVALID_DECISION');
  }
  const id = crypto.randomUUID();
  const etykieta = VALID_DECISIONS[decyzja];
  const cleanNote = String(notatka || '').slice(0, 1000);
  await db.batch([
    db.prepare(
      `INSERT INTO agent_mailbox_decisions (id, wiadomosc_id, decyzja, etykieta, notatka, przetworzono, utworzono_ms)
       VALUES (?, ?, ?, ?, ?, 0, ?)`
    ).bind(id, wiadomoscId, decyzja, etykieta, cleanNote, Date.now()),
    db.prepare('UPDATE agent_mailbox SET czeka_na_dowodce = 0, zaktualizowano_ms = ? WHERE id = ?')
      .bind(Date.now(), wiadomoscId)
  ]);
  return { id, wiadomoscId, decyzja, etykieta };
}
