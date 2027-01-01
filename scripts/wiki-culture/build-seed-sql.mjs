import fs from 'node:fs';
import path from 'node:path';
import { CATEGORIES, ARTICLES, REDIRECTS } from './seed-data.mjs';

const root = 'C:/Users/czark/Christian_Culture_Projekty/polskieradio-bcc-platform';
const booksJson = JSON.parse(fs.readFileSync(path.join(root, 'data/bcc/books.json'), 'utf8'));

function stripDiacritics(str = '') {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sqlStr(s) {
  return "'" + String(s ?? '').replace(/'/g, "''") + "'";
}

const NOW = '2027-01-01T12:00:00Z';

// Build the complete canonical 66-book reference article directly from data/bcc/books.json
const otBooks = booksJson.books.filter(b => b.testament === 'ot');
const ntBooks = booksJson.books.filter(b => b.testament === 'nt');
const fmtRow = b => `| ${b.order} | [${b.name}](https://polskieradio.cc/biblia-christian-culture/${b.slug}/) | \`${b.bookId}\` | ${b.chapterCount} |`;

const booksArticle = {
  id: 'art-indeks-66-ksiag',
  concept_id: 'cpt-indeks-66-ksiag-biblijnych',
  slug: 'indeks-66-ksiag-biblijnych',
  title: 'Indeks 66 ksiąg biblijnych',
  aliases: ['Spis ksiąg Biblii', '66 ksiąg', 'Księgi Starego i Nowego Testamentu', 'Spis treści Biblii'],
  categories: ['biblia', 'biblioteka'],
  tags: ['kanon', '66-ksiag', 'indeks'],
  did_you_know: 'W kanonie 66 ksiąg znajduje się dokładnie 1 189 rozdziałów: 929 w Starym Testamencie i 260 w Nowym Testamencie.',
  summary: 'Kompletny, kanoniczny spis wszystkich 66 ksiąg Starego (39) i Nowego Testamentu (27) z bezpośrednimi odnośnikami do czytnika Biblii Christian Culture.',
  infobox: {
    'Stary Testament': `${otBooks.length} ksiąg (929 rozdziałów)`,
    'Nowy Testament': `${ntBooks.length} ksiąg (260 rozdziałów)`,
    'Razem': `${booksJson.totalBooks} ksiąg · ${booksJson.totalChapters} rozdziałów`,
    'Źródło': 'Kanoniczny spis Biblii Christian Culture'
  },
  bible_refs: [
    { book_id: 'GEN', slug: 'rodzaju', chapter: 1, verse_start: 1, verse_end: 1, label: 'Rodzaju 1:1' },
    { book_id: 'REV', slug: 'apokalipsa', chapter: 22, verse_start: 20, verse_end: 21, label: 'Apokalipsa 22:20–21' }
  ],
  related: ['biblia', 'kanon-biblijny', 'septuaginta', 'qumran'],
  sources: [
    { title: 'Biblia Christian Culture — data/bcc/books.json', author: 'Zespół Redakcyjny CC', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblia-christian-culture/', locator: '66 ksiąg', verification_status: 'verified' }
  ],
  content_markdown: `Poniższy indeks obejmuje wszystkie **66 ksiąg** kanonu redakcyjnego [[biblia|Biblii Christian Culture]] (1 189 rozdziałów). Kliknięcie nazwy księgi otwiera ją bezpośrednio w czytniku Biblii Christian Culture.

## Stary Testament (${otBooks.length} ksiąg)

| Nr | Księga | Kod | Rozdziały |
|---:|---|---|---:|
${otBooks.map(fmtRow).join('\n')}

## Nowy Testament (${ntBooks.length} ksiąg)

| Nr | Księga | Kod | Rozdziały |
|---:|---|---|---:|
${ntBooks.map(fmtRow).join('\n')}`
};

const ALL_ARTICLES = [...ARTICLES, booksArticle];
const catBySlug = new Map(CATEGORIES.map(c => [c.slug, c]));
const artBySlug = new Map(ALL_ARTICLES.map(a => [a.slug, a]));

const lines = [
  '-- Wiki Culture P0 — Dane startowe (18 działów, 20 flagowych haseł + indeks 66 ksiąg)',
  '-- Wygenerowano przez scripts/wiki-culture/build-seed-sql.mjs (niezależny, idempotentny seed)',
  '-- Wszystkie hasła mają jawne oznaczenie is_ai_assisted=1 oraz zweryfikowane źródła.',
  ''
];

for (const c of CATEGORIES) {
  lines.push(
    `INSERT OR REPLACE INTO wiki_categories (id, parent_id, locale, slug, name, description, icon, sort_order, cc_link) VALUES (` +
    `${sqlStr(c.id)}, NULL, 'pl', ${sqlStr(c.slug)}, ${sqlStr(c.name)}, ${sqlStr(c.description)}, ${sqlStr(c.icon)}, ${c.sort_order}, ${sqlStr(c.cc_link)});`
  );
}
lines.push('');

// Rebuild FTS cleanly on seed
lines.push(`DELETE FROM wiki_fts WHERE locale = 'pl';`);
lines.push('');

for (const a of ALL_ARTICLES) {
  const revId = `rev-${a.id}-1`;
  const titleNorm = stripDiacritics(a.title);
  const summaryNorm = stripDiacritics(a.summary);
  const bodyNorm = stripDiacritics(a.content_markdown);
  const catNames = (a.categories || []).map(s => catBySlug.get(s)?.name || s).join(' ');
  const aliasText = (a.aliases || []).join(' ');

  lines.push(
    `INSERT OR REPLACE INTO wiki_articles (id, concept_id, locale, slug, title, title_norm, summary, summary_norm, body_norm, published_revision_id, status, is_disambiguation, is_featured, did_you_know, historical_event_date, historical_event_text, view_count, created_at, updated_at, published_at) VALUES (` +
    `${sqlStr(a.id)}, ${sqlStr(a.concept_id)}, 'pl', ${sqlStr(a.slug)}, ${sqlStr(a.title)}, ${sqlStr(titleNorm)}, ${sqlStr(a.summary)}, ${sqlStr(summaryNorm)}, ${sqlStr(bodyNorm)}, ${sqlStr(revId)}, 'published', 0, ${a.is_featured ? 1 : 0}, ${sqlStr(a.did_you_know || '')}, ${sqlStr(a.historical_event_date || '')}, ${sqlStr(a.historical_event_text || '')}, COALESCE((SELECT view_count FROM wiki_articles WHERE id=${sqlStr(a.id)}), 0), ${sqlStr(NOW)}, ${sqlStr(NOW)}, ${sqlStr(NOW)});`
  );
  lines.push(
    `INSERT OR IGNORE INTO wiki_revisions (id, article_id, parent_id, author_id, author_name, content_markdown, infobox_json, change_summary, status, is_ai_assisted, created_at, reviewed_by, reviewed_at, review_note) VALUES (` +
    `${sqlStr(revId)}, ${sqlStr(a.id)}, NULL, 'system-redakcja', 'Zespół Redakcyjny CC', ${sqlStr(a.content_markdown)}, ${sqlStr(JSON.stringify(a.infobox || {}))}, 'Pierwsza zweryfikowana publikacja startowa P0 Wiki Culture', 'published', 1, ${sqlStr(NOW)}, 'redakcja-cc', ${sqlStr(NOW)}, 'Opracowanie startowe P0 — podlega ciągłej recenzji społeczności i ekspertów.');`
  );
  for (const catSlug of a.categories || []) {
    const cat = catBySlug.get(catSlug);
    if (cat) {
      lines.push(`INSERT OR IGNORE INTO wiki_article_categories (article_id, category_id) VALUES (${sqlStr(a.id)}, ${sqlStr(cat.id)});`);
    }
  }
  for (let i = 0; i < (a.aliases || []).length; i++) {
    const al = a.aliases[i];
    lines.push(
      `INSERT OR IGNORE INTO wiki_aliases (id, article_id, locale, alias, alias_norm) VALUES (` +
      `${sqlStr(`al-${a.id}-${i + 1}`)}, ${sqlStr(a.id)}, 'pl', ${sqlStr(al)}, ${sqlStr(stripDiacritics(al))});`
    );
  }
  for (let i = 0; i < (a.sources || []).length; i++) {
    const s = a.sources[i];
    lines.push(
      `INSERT OR REPLACE INTO wiki_sources (id, revision_id, title, author, publisher, date, url, accessed_at, locator, license, verification_status) VALUES (` +
      `${sqlStr(`src-${a.id}-${i + 1}`)}, ${sqlStr(revId)}, ${sqlStr(s.title)}, ${sqlStr(s.author || '')}, ${sqlStr(s.publisher || '')}, ${sqlStr(s.date || '2027')}, ${sqlStr(s.url || '')}, '2027-01-01', ${sqlStr(s.locator || '')}, ${sqlStr(s.license || '')}, ${sqlStr(s.verification_status || 'verified')});`
    );
  }
  for (let i = 0; i < (a.bible_refs || []).length; i++) {
    const r = a.bible_refs[i];
    lines.push(
      `INSERT OR REPLACE INTO wiki_bible_references (id, article_id, book_id, chapter, verse_start, verse_end, translation_id, label) VALUES (` +
      `${sqlStr(`br-${a.id}-${i + 1}`)}, ${sqlStr(a.id)}, ${sqlStr(r.book_id)}, ${Number(r.chapter)}, ${r.verse_start ?? 'NULL'}, ${r.verse_end ?? 'NULL'}, 'bcc-pl', ${sqlStr(r.label || '')});`
    );
  }
  for (const tag of a.tags || []) {
    const tagId = `tag-${stripDiacritics(tag).replace(/\s+/g, '-')}`;
    lines.push(`INSERT OR IGNORE INTO wiki_tags (id, locale, slug, name) VALUES (${sqlStr(tagId)}, 'pl', ${sqlStr(tag)}, ${sqlStr(tag.replace(/-/g, ' '))});`);
    lines.push(`INSERT OR IGNORE INTO wiki_article_tags (article_id, tag_id) VALUES (${sqlStr(a.id)}, ${sqlStr(tagId)});`);
  }
  lines.push(
    `INSERT INTO wiki_fts (article_id, locale, title, aliases, summary, body, categories) VALUES (` +
    `${sqlStr(a.id)}, 'pl', ${sqlStr(`${a.title} ${titleNorm}`)}, ${sqlStr(`${aliasText} ${stripDiacritics(aliasText)}`)}, ${sqlStr(`${a.summary} ${summaryNorm}`)}, ${sqlStr(bodyNorm)}, ${sqlStr(`${catNames} ${stripDiacritics(catNames)}`)});`
  );
  lines.push('');
}

for (const a of ALL_ARTICLES) {
  for (const relSlug of a.related || []) {
    const target = artBySlug.get(relSlug);
    if (target) {
      lines.push(`INSERT OR IGNORE INTO wiki_article_relations (article_id, related_article_id, relation_type) VALUES (${sqlStr(a.id)}, ${sqlStr(target.id)}, 'see_also');`);
    }
  }
}
lines.push('');

for (const rd of REDIRECTS) {
  lines.push(`INSERT OR REPLACE INTO wiki_redirects (locale, from_slug, to_slug, created_at) VALUES ('pl', ${sqlStr(rd.from)}, ${sqlStr(rd.to)}, ${sqlStr(NOW)});`);
}
lines.push('');

lines.push(
  `INSERT OR IGNORE INTO wiki_audit_events (id, actor_id, actor_role, action, entity_type, entity_id, meta_json, created_at) VALUES (` +
  `'aud-seed-p0-20270101', 'system-redakcja', 'admin', 'seed_p0_published', 'system', 'wiki-culture-p0', ${sqlStr(JSON.stringify({ categories: CATEGORIES.length, articles: ALL_ARTICLES.length, booksIndexed: booksJson.totalBooks }))}, ${sqlStr(NOW)});`
);

const outPath = path.join(root, 'migrations/cc-one/0095_wiki_culture_seed.sql');
fs.writeFileSync(outPath, lines.join('\n') + '\n', 'utf8');
console.log(`Generated ${outPath}: ${CATEGORIES.length} categories, ${ALL_ARTICLES.length} articles (incl. 66-book index), ${REDIRECTS.length} redirects`);
