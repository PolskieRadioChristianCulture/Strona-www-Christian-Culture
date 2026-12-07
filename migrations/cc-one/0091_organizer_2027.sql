-- CC ONE / Organizer 2027 („Bliżej Boga 2027”)
-- Idempotentna migracja D1 dla bazy CC_SUPPORT_DB (cc-support-db)
-- Zero PII w logach audytu, pełna izolacja per zweryfikowany Firebase UID.

CREATE TABLE IF NOT EXISTS organizer_user_prefs (
  uid TEXT PRIMARY KEY,
  edition TEXT NOT NULL DEFAULT 'kobieta' CHECK (edition IN ('kobieta', 'mezczyzna')),
  theme TEXT NOT NULL DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
  motion TEXT NOT NULL DEFAULT 'auto' CHECK (motion IN ('auto', 'reduced')),
  onboarding_done INTEGER NOT NULL DEFAULT 0 CHECK (onboarding_done IN (0, 1)),
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS organizer_entries (
  uid TEXT NOT NULL,
  entry_date TEXT NOT NULL,
  bible_done INTEGER NOT NULL DEFAULT 0 CHECK (bible_done IN (0, 1)),
  reflection TEXT NOT NULL DEFAULT '',
  prayer TEXT NOT NULL DEFAULT '',
  gratitude TEXT NOT NULL DEFAULT '',
  task1 TEXT NOT NULL DEFAULT '',
  task1_done INTEGER NOT NULL DEFAULT 0 CHECK (task1_done IN (0, 1)),
  task2 TEXT NOT NULL DEFAULT '',
  task2_done INTEGER NOT NULL DEFAULT 0 CHECK (task2_done IN (0, 1)),
  task3 TEXT NOT NULL DEFAULT '',
  task3_done INTEGER NOT NULL DEFAULT 0 CHECK (task3_done IN (0, 1)),
  habits_json TEXT NOT NULL DEFAULT '[false,false,false,false,false,false]',
  service_note TEXT NOT NULL DEFAULT '',
  family_note TEXT NOT NULL DEFAULT '',
  finance_note TEXT NOT NULL DEFAULT '',
  growth_note TEXT NOT NULL DEFAULT '',
  evening_note TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL,
  PRIMARY KEY (uid, entry_date)
);

CREATE INDEX IF NOT EXISTS idx_organizer_entries_uid_date ON organizer_entries(uid, entry_date);

CREATE TABLE IF NOT EXISTS organizer_goals (
  uid TEXT PRIMARY KEY,
  faith_god TEXT NOT NULL DEFAULT '',
  family_relations TEXT NOT NULL DEFAULT '',
  character_health TEXT NOT NULL DEFAULT '',
  work_finance TEXT NOT NULL DEFAULT '',
  mission_service TEXT NOT NULL DEFAULT '',
  thanksgiving TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS organizer_monthly (
  uid TEXT NOT NULL,
  month_key TEXT NOT NULL,
  plan_goals TEXT NOT NULL DEFAULT '',
  plan_prayer_service TEXT NOT NULL DEFAULT '',
  plan_important_dates TEXT NOT NULL DEFAULT '',
  summary_thanks TEXT NOT NULL DEFAULT '',
  summary_word TEXT NOT NULL DEFAULT '',
  summary_relations TEXT NOT NULL DEFAULT '',
  summary_service TEXT NOT NULL DEFAULT '',
  summary_next_month TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL,
  PRIMARY KEY (uid, month_key)
);

CREATE INDEX IF NOT EXISTS idx_organizer_monthly_uid_month ON organizer_monthly(uid, month_key);

-- Opcjonalna tabela doprecyzowująca poziom patronatu/mecenatu i datę ważności dla organizera
-- Współpracuje z centralną tabelą cc_verified_support (z migracji 0001_pro_entitlements.sql).
CREATE TABLE IF NOT EXISTS organizer_patron_grants (
  uid TEXT PRIMARY KEY,
  tier TEXT NOT NULL DEFAULT 'patron' CHECK (tier IN ('patron', 'mecenas')),
  source TEXT NOT NULL DEFAULT 'patronite' CHECK (source IN ('patronite', 'zrzutka', 'bank', 'blik', 'revolut', 'youtube', 'manual')),
  expires_at TEXT,
  revoked INTEGER NOT NULL DEFAULT 0 CHECK (revoked IN (0, 1)),
  notes TEXT NOT NULL DEFAULT '',
  granted_by TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);
