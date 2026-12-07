-- CC ONE / Organizer 2027 („Bliżej Boga 2027”) — Wydarzenia Kalendarza, Przypomnienia Push & Własne Nawyki
-- Idempotentna migracja D1 dla bazy CC_SUPPORT_DB (cc-support-db)
-- Zero PII w logach, ścisła izolacja per zweryfikowany Firebase UID.

CREATE TABLE IF NOT EXISTS organizer_events (
  uid TEXT NOT NULL,
  id TEXT NOT NULL,
  event_date TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  start_time TEXT NOT NULL DEFAULT '',
  end_time TEXT NOT NULL DEFAULT '',
  all_day INTEGER NOT NULL DEFAULT 0 CHECK (all_day IN (0, 1)),
  category TEXT NOT NULL DEFAULT 'modlitwa' CHECK (category IN ('modlitwa', 'rodzina', 'sluzba', 'praca', 'zdrowie', 'szabat')),
  reminder_minutes INTEGER NOT NULL DEFAULT 15,
  recurrence TEXT NOT NULL DEFAULT 'none' CHECK (recurrence IN ('none', 'daily', 'weekly', 'monthly')),
  notes TEXT NOT NULL DEFAULT '',
  gcal_event_id TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL,
  deleted INTEGER NOT NULL DEFAULT 0 CHECK (deleted IN (0, 1)),
  PRIMARY KEY (uid, id)
);

CREATE INDEX IF NOT EXISTS idx_organizer_events_uid_date ON organizer_events(uid, event_date, deleted);

CREATE TABLE IF NOT EXISTS organizer_reminder_prefs (
  uid TEXT PRIMARY KEY,
  enabled INTEGER NOT NULL DEFAULT 0 CHECK (enabled IN (0, 1)),
  morning_time TEXT NOT NULL DEFAULT '07:00',
  evening_time TEXT NOT NULL DEFAULT '20:30',
  sabbath_reminder INTEGER NOT NULL DEFAULT 1 CHECK (sabbath_reminder IN (0, 1)),
  sabbath_time TEXT NOT NULL DEFAULT '15:00',
  quiet_start TEXT NOT NULL DEFAULT '22:00',
  quiet_end TEXT NOT NULL DEFAULT '06:30',
  custom_habits_json TEXT NOT NULL DEFAULT 'null',
  updated_at TEXT NOT NULL
);
