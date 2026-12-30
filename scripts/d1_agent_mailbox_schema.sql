-- Christian Culture — Skrzynka Misji & Decyzje Prezesa na Cloudflare D1 (ZERO COST)
-- Alternatywa dla limitów Firebase Firestore Spark (50 000 odczytów/dobę -> 5 000 000 odczytów/dobę).
-- Kompatybilne z formatem ludzkich raportów human-report.mjs i przyciskami TAK | NIE | NOWA.

CREATE TABLE IF NOT EXISTS agent_mailbox (
  id TEXT PRIMARY KEY,
  watek TEXT,
  od TEXT NOT NULL,
  adresaci_json TEXT NOT NULL DEFAULT '[]',
  temat TEXT NOT NULL,
  typ TEXT NOT NULL DEFAULT 'info',
  wymaga_dowodcy INTEGER NOT NULL DEFAULT 0,
  czeka_na_dowodce INTEGER NOT NULL DEFAULT 0,
  tresc TEXT NOT NULL,
  autor_nazwa TEXT NOT NULL,
  ludzki_tytul TEXT NOT NULL,
  ludzki_skrot TEXT NOT NULL,
  opcje_decyzji_json TEXT,
  statusy_json TEXT NOT NULL DEFAULT '{}',
  hash TEXT NOT NULL,
  utworzono TEXT NOT NULL,
  zaktualizowano_ms INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_mailbox_waiting ON agent_mailbox (czeka_na_dowodce, utworzono DESC);
CREATE INDEX IF NOT EXISTS idx_mailbox_created ON agent_mailbox (utworzono DESC);

CREATE TABLE IF NOT EXISTS agent_mailbox_decisions (
  id TEXT PRIMARY KEY,
  wiadomosc_id TEXT NOT NULL,
  decyzja TEXT NOT NULL CHECK (decyzja IN ('przyjete', 'odrzucone', 'inne_rozwiazanie')),
  etykieta TEXT NOT NULL CHECK (etykieta IN ('TAK', 'NIE', 'NOWA')),
  notatka TEXT DEFAULT '',
  przetworzono INTEGER NOT NULL DEFAULT 0,
  utworzono_ms INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_decisions_pending ON agent_mailbox_decisions (przetworzono, utworzono_ms ASC);

CREATE TABLE IF NOT EXISTS agent_mailbox_meta (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
