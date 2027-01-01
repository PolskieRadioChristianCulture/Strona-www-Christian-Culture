-- Christian Culture — #nieNUDNYszabat Community Module (Cloudflare D1 / SQLite)
-- Zero Cost schema separating private contact/application data from public profiles.

CREATE TABLE IF NOT EXISTS szabat_applications (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  denomination TEXT DEFAULT '',
  country TEXT NOT NULL,
  region TEXT DEFAULT '',
  city TEXT NOT NULL,
  email TEXT NOT NULL,
  public_venue TEXT DEFAULT '',
  meeting_hours TEXT DEFAULT '',
  website TEXT DEFAULT '',
  language TEXT DEFAULT 'pl',
  interests_json TEXT NOT NULL DEFAULT '[]',
  story TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending_review',
  verify_token_hash TEXT,
  verify_expires_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_szabat_apps_status ON szabat_applications(status);
CREATE INDEX IF NOT EXISTS idx_szabat_apps_created ON szabat_applications(created_at DESC);

CREATE TABLE IF NOT EXISTS szabat_consents (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL,
  consent_type TEXT NOT NULL,
  granted INTEGER NOT NULL DEFAULT 0,
  policy_version TEXT NOT NULL,
  granted_at TEXT NOT NULL,
  withdrawn_at TEXT,
  FOREIGN KEY (application_id) REFERENCES szabat_applications(id)
);

CREATE INDEX IF NOT EXISTS idx_szabat_consents_app ON szabat_consents(application_id);

CREATE TABLE IF NOT EXISTS szabat_public_profiles (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  badge TEXT NOT NULL,
  country TEXT NOT NULL,
  region TEXT DEFAULT '',
  city TEXT NOT NULL,
  public_venue TEXT DEFAULT '',
  meeting_hours TEXT DEFAULT '',
  website TEXT DEFAULT '',
  language TEXT DEFAULT 'pl',
  interests_json TEXT NOT NULL DEFAULT '[]',
  story TEXT DEFAULT '',
  is_ambassador INTEGER NOT NULL DEFAULT 0,
  is_partner INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (application_id) REFERENCES szabat_applications(id)
);

CREATE INDEX IF NOT EXISTS idx_szabat_profiles_status ON szabat_public_profiles(status);
CREATE INDEX IF NOT EXISTS idx_szabat_profiles_country ON szabat_public_profiles(country);

CREATE TABLE IF NOT EXISTS szabat_events (
  id TEXT PRIMARY KEY,
  profile_id TEXT,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  category TEXT NOT NULL,
  organizer TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  ends_at TEXT,
  timezone TEXT DEFAULT 'Europe/Warsaw',
  venue TEXT DEFAULT '',
  online_url TEXT DEFAULT '',
  audience TEXT DEFAULT '',
  language TEXT DEFAULT 'pl',
  status TEXT NOT NULL DEFAULT 'pending_review',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_szabat_events_status ON szabat_events(status, starts_at);

CREATE TABLE IF NOT EXISTS szabat_moderation_log (
  id TEXT PRIMARY KEY,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  action TEXT NOT NULL,
  reason TEXT DEFAULT '',
  moderator_role TEXT NOT NULL,
  created_at TEXT NOT NULL
);
