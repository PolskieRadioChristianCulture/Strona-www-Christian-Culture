-- Wiki Culture P0 — Chrześcijańska Encyklopedia Wiedzy (https://polskieradio.cc/wiki/)
-- Idempotentna migracja D1 dla bazy CC_SUPPORT_DB (cc-support-db)
-- ZERO COST • Prefix wiki_* (brak kolizji z istniejącymi tabelami)
-- Zero publicznych danych osobowych (PII) w widokach i indeksach wyszukiwania.

CREATE TABLE IF NOT EXISTS wiki_categories (
  id TEXT PRIMARY KEY,
  parent_id TEXT REFERENCES wiki_categories(id) ON DELETE SET NULL,
  locale TEXT NOT NULL DEFAULT 'pl',
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'book',
  sort_order INTEGER NOT NULL DEFAULT 0,
  cc_link TEXT NOT NULL DEFAULT '',
  UNIQUE(locale, slug)
);

CREATE TABLE IF NOT EXISTS wiki_articles (
  id TEXT PRIMARY KEY,
  concept_id TEXT NOT NULL,
  locale TEXT NOT NULL DEFAULT 'pl',
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  title_norm TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  summary_norm TEXT NOT NULL DEFAULT '',
  body_norm TEXT NOT NULL DEFAULT '',
  published_revision_id TEXT,
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'submitted', 'in_review', 'changes_requested', 'approved', 'published', 'archived')),
  is_disambiguation INTEGER NOT NULL DEFAULT 0 CHECK (is_disambiguation IN (0, 1)),
  is_featured INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
  did_you_know TEXT NOT NULL DEFAULT '',
  historical_event_date TEXT NOT NULL DEFAULT '',
  historical_event_text TEXT NOT NULL DEFAULT '',
  view_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  published_at TEXT,
  UNIQUE(locale, slug)
);

CREATE INDEX IF NOT EXISTS idx_wiki_articles_status ON wiki_articles(locale, status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_wiki_articles_concept ON wiki_articles(concept_id);
CREATE INDEX IF NOT EXISTS idx_wiki_articles_title_norm ON wiki_articles(locale, title_norm);
CREATE INDEX IF NOT EXISTS idx_wiki_articles_views ON wiki_articles(locale, status, view_count DESC);

CREATE TABLE IF NOT EXISTS wiki_revisions (
  id TEXT PRIMARY KEY,
  article_id TEXT NOT NULL REFERENCES wiki_articles(id) ON DELETE CASCADE,
  parent_id TEXT,
  author_id TEXT NOT NULL DEFAULT 'anonymous',
  author_name TEXT NOT NULL DEFAULT 'Współtwórca CC',
  content_markdown TEXT NOT NULL,
  infobox_json TEXT NOT NULL DEFAULT '{}',
  change_summary TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'submitted', 'in_review', 'changes_requested', 'approved', 'published', 'rejected', 'archived')),
  is_ai_assisted INTEGER NOT NULL DEFAULT 0 CHECK (is_ai_assisted IN (0, 1)),
  created_at TEXT NOT NULL,
  reviewed_by TEXT,
  reviewed_at TEXT,
  review_note TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_wiki_revisions_article ON wiki_revisions(article_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wiki_revisions_status ON wiki_revisions(status, created_at DESC);

CREATE TABLE IF NOT EXISTS wiki_sources (
  id TEXT PRIMARY KEY,
  revision_id TEXT NOT NULL REFERENCES wiki_revisions(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  author TEXT NOT NULL DEFAULT '',
  publisher TEXT NOT NULL DEFAULT '',
  date TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL DEFAULT '',
  accessed_at TEXT NOT NULL DEFAULT '',
  locator TEXT NOT NULL DEFAULT '',
  license TEXT NOT NULL DEFAULT '',
  verification_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (verification_status IN ('pending', 'verified', 'disputed', 'unverified'))
);

CREATE INDEX IF NOT EXISTS idx_wiki_sources_rev ON wiki_sources(revision_id);

CREATE TABLE IF NOT EXISTS wiki_article_categories (
  article_id TEXT NOT NULL REFERENCES wiki_articles(id) ON DELETE CASCADE,
  category_id TEXT NOT NULL REFERENCES wiki_categories(id) ON DELETE CASCADE,
  PRIMARY KEY (article_id, category_id)
);

CREATE INDEX IF NOT EXISTS idx_wiki_art_cat_cat ON wiki_article_categories(category_id);

CREATE TABLE IF NOT EXISTS wiki_tags (
  id TEXT PRIMARY KEY,
  locale TEXT NOT NULL DEFAULT 'pl',
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  UNIQUE(locale, slug)
);

CREATE TABLE IF NOT EXISTS wiki_article_tags (
  article_id TEXT NOT NULL REFERENCES wiki_articles(id) ON DELETE CASCADE,
  tag_id TEXT NOT NULL REFERENCES wiki_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (article_id, tag_id)
);

CREATE TABLE IF NOT EXISTS wiki_aliases (
  id TEXT PRIMARY KEY,
  article_id TEXT NOT NULL REFERENCES wiki_articles(id) ON DELETE CASCADE,
  locale TEXT NOT NULL DEFAULT 'pl',
  alias TEXT NOT NULL,
  alias_norm TEXT NOT NULL,
  UNIQUE(locale, alias_norm, article_id)
);

CREATE INDEX IF NOT EXISTS idx_wiki_aliases_norm ON wiki_aliases(locale, alias_norm);

CREATE TABLE IF NOT EXISTS wiki_redirects (
  locale TEXT NOT NULL DEFAULT 'pl',
  from_slug TEXT NOT NULL,
  to_slug TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (locale, from_slug)
);

CREATE TABLE IF NOT EXISTS wiki_article_relations (
  article_id TEXT NOT NULL REFERENCES wiki_articles(id) ON DELETE CASCADE,
  related_article_id TEXT NOT NULL REFERENCES wiki_articles(id) ON DELETE CASCADE,
  relation_type TEXT NOT NULL DEFAULT 'see_also'
    CHECK (relation_type IN ('see_also', 'parent_topic', 'subtopic', 'contrast', 'chronology')),
  PRIMARY KEY (article_id, related_article_id)
);

CREATE TABLE IF NOT EXISTS wiki_bible_references (
  id TEXT PRIMARY KEY,
  article_id TEXT NOT NULL REFERENCES wiki_articles(id) ON DELETE CASCADE,
  book_id TEXT NOT NULL,
  chapter INTEGER NOT NULL,
  verse_start INTEGER,
  verse_end INTEGER,
  translation_id TEXT NOT NULL DEFAULT 'bcc-pl',
  label TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_wiki_bible_refs_article ON wiki_bible_references(article_id);

CREATE TABLE IF NOT EXISTS wiki_media (
  id TEXT PRIMARY KEY,
  article_id TEXT NOT NULL REFERENCES wiki_articles(id) ON DELETE CASCADE,
  asset_url TEXT NOT NULL,
  alt TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  credit TEXT NOT NULL DEFAULT '',
  license TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS wiki_comments (
  id TEXT PRIMARY KEY,
  article_id TEXT NOT NULL REFERENCES wiki_articles(id) ON DELETE CASCADE,
  author_id TEXT NOT NULL DEFAULT 'guest',
  author_name TEXT NOT NULL DEFAULT 'Czytelnik',
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected', 'hidden')),
  created_at TEXT NOT NULL,
  moderated_by TEXT,
  moderated_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_wiki_comments_article ON wiki_comments(article_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS wiki_edit_proposals (
  id TEXT PRIMARY KEY,
  article_id TEXT,
  locale TEXT NOT NULL DEFAULT 'pl',
  target_slug TEXT NOT NULL,
  proposed_title TEXT NOT NULL,
  proposed_summary TEXT NOT NULL DEFAULT '',
  base_revision_id TEXT,
  content_markdown TEXT NOT NULL,
  infobox_json TEXT NOT NULL DEFAULT '{}',
  sources_json TEXT NOT NULL DEFAULT '[]',
  category_slugs_json TEXT NOT NULL DEFAULT '[]',
  change_summary TEXT NOT NULL DEFAULT '',
  author_id TEXT NOT NULL DEFAULT 'guest',
  author_name TEXT NOT NULL DEFAULT 'Współtwórca',
  status TEXT NOT NULL DEFAULT 'submitted'
    CHECK (status IN ('draft', 'submitted', 'in_review', 'changes_requested', 'approved', 'published', 'rejected')),
  is_ai_assisted INTEGER NOT NULL DEFAULT 0 CHECK (is_ai_assisted IN (0, 1)),
  review_note TEXT NOT NULL DEFAULT '',
  reviewed_by TEXT,
  reviewed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_wiki_proposals_status ON wiki_edit_proposals(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wiki_proposals_article ON wiki_edit_proposals(article_id, status);

CREATE TABLE IF NOT EXISTS wiki_reports (
  id TEXT PRIMARY KEY,
  article_id TEXT,
  slug TEXT NOT NULL DEFAULT '',
  report_type TEXT NOT NULL DEFAULT 'error'
    CHECK (report_type IN ('error', 'source', 'copyright', 'abuse', 'outdated', 'other')),
  description TEXT NOT NULL,
  reporter_id TEXT NOT NULL DEFAULT 'guest',
  reporter_name TEXT NOT NULL DEFAULT 'Czytelnik',
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'in_review', 'resolved', 'dismissed')),
  resolution_note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  resolved_by TEXT,
  resolved_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_wiki_reports_status ON wiki_reports(status, created_at DESC);

CREATE TABLE IF NOT EXISTS wiki_bookmarks (
  user_id TEXT NOT NULL,
  article_id TEXT NOT NULL REFERENCES wiki_articles(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  PRIMARY KEY (user_id, article_id)
);

CREATE TABLE IF NOT EXISTS wiki_user_roles (
  user_id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL DEFAULT 'Współtwórca',
  role TEXT NOT NULL DEFAULT 'author'
    CHECK (role IN ('reader', 'author', 'translator', 'editor', 'reviewer', 'expert', 'ai_agent', 'admin')),
  languages_json TEXT NOT NULL DEFAULT '["pl"]',
  expertise_json TEXT NOT NULL DEFAULT '[]',
  bio TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'active', 'suspended', 'rejected')),
  consent_terms INTEGER NOT NULL DEFAULT 0 CHECK (consent_terms IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS wiki_audit_events (
  id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL DEFAULT 'reader',
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  meta_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_wiki_audit_created ON wiki_audit_events(created_at DESC);

CREATE TABLE IF NOT EXISTS wiki_rate_limits (
  bucket_key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0,
  window_start INTEGER NOT NULL
);

-- FTS5 full-text search index over published articles only
CREATE VIRTUAL TABLE IF NOT EXISTS wiki_fts USING fts5(
  article_id UNINDEXED,
  locale UNINDEXED,
  title,
  aliases,
  summary,
  body,
  categories
);
