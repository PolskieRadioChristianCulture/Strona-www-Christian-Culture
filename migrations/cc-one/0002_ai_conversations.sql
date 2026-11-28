-- CC ONE — Etap 04: Cloud-Synced AI dla Jezusa Conversations (Cross-Surface & Cross-Device)
-- Zero Cost Cloudflare D1 migration — strictly scoped per Firebase UID

CREATE TABLE IF NOT EXISTS ai_conversations (
  id TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  title TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'cc_auto' CHECK (mode IN ('cc_auto','bible_study','cc_creative','deep_research')),
  context_json TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted INTEGER NOT NULL DEFAULT 0 CHECK (deleted IN (0,1))
);

CREATE INDEX IF NOT EXISTS idx_ai_conv_uid_updated ON ai_conversations(uid, deleted, updated_at DESC);

CREATE TABLE IF NOT EXISTS ai_messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  uid TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user','assistant')),
  content TEXT NOT NULL,
  sources_json TEXT,
  context_json TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (conversation_id) REFERENCES ai_conversations(id)
);

CREATE INDEX IF NOT EXISTS idx_ai_msg_conv_created ON ai_messages(conversation_id, created_at ASC);
