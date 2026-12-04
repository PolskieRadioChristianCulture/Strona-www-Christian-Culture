CREATE TABLE IF NOT EXISTS whitenet_submissions (
  id TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL,
  rate_day INTEGER NOT NULL,
  rate_key TEXT,
  kind TEXT NOT NULL CHECK (kind IN ('suggestion', 'report')),
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  category TEXT NOT NULL,
  language TEXT NOT NULL,
  reason TEXT NOT NULL,
  email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected'))
);
CREATE INDEX IF NOT EXISTS whitenet_rate_day ON whitenet_submissions(rate_day, rate_key);
CREATE INDEX IF NOT EXISTS whitenet_created_at ON whitenet_submissions(created_at);
