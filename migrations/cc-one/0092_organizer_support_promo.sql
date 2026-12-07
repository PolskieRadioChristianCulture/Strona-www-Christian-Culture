-- CC ONE / Organizer 2027 — Moduł promocyjny wspieramTO
-- Idempotentna migracja D1 dla bazy CC_SUPPORT_DB (cc-support-db)
-- Przechowuje wyłącznie znaczniki czasu per UID (zero PII, zero notatek).

CREATE TABLE IF NOT EXISTS organizer_support_promo_state (
  uid TEXT PRIMARY KEY,
  last_shown_at INTEGER NOT NULL DEFAULT 0,
  last_dismissed_at INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);
