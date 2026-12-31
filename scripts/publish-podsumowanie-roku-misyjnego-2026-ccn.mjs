#!/usr/bin/env node
/**
 * Publikacja artykułu CCN News: Podsumowanie roku misyjnego Christian Culture 2026
 * Zaplanowane na: 2026-12-31 08:55 CET (Windows Task Scheduler: CC_CCN_Podsumowanie_2026_Publish)
 *
 * Użycie:
 *   node scripts/publish-podsumowanie-roku-misyjnego-2026-ccn.mjs --dry-run
 *   node scripts/publish-podsumowanie-roku-misyjnego-2026-ccn.mjs --publish
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DRY_RUN = process.argv.includes('--dry-run');
const DO_PUBLISH = process.argv.includes('--publish');

const DATA_PATH = path.join(ROOT, 'scripts', 'article-podsumowanie-roku-misyjnego-2026-ccn-2026-12-31.json');
const ARTICLES_TS = path.join(ROOT, 'portals', 'ccn-news', 'src', 'data', 'articles.ts');
const SEARCH_INDEX = path.join(ROOT, 'data', 'cc-search-index.json');
const SEARCH_CATALOG = path.join(ROOT, 'szukaj', 'catalog.json');

const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
const paragraphs = [data.lead];
for (const s of data.sections) {
  paragraphs.push(s.heading, ...s.paragraphs);
}
paragraphs.push(data.conclusion, data.cta);

const articleObj = {
  id: 'art-' + data.slug,
  title: data.title,
  slug: data.slug,
  seoTitle: data.seo.title,
  metaDescription: data.seo.description,
  excerpt: data.lead,
  content: paragraphs,
  category: 'news',
  categoryLabel: 'CCN NEWS • MISJA',
  author: 'AUTHORS_CEZARY',
  publishedAt: new Date().toISOString(),
  dateFormatted: '31 grudnia 2026',
  imageUrl: '/images/news/podsumowanie-roku-misyjnego-2026.jpg',
  imageAlt: 'Złoty świt nad otwartą Biblią i mikrofonem radiowym w studiu Christian Culture',
  imageCaption: data.imageCaption,
  readTimeMinutes: 7,
  isHero: true,
  isPopular: true,
  popularRank: 1,
  series: 'Sprawozdanie Misyjne CC',
  tags: data.tags,
  scriptureReference: data.scriptureReference,
  primaryPortalUrl: `https://polskieradio.cc/news/${data.slug}`,
  primaryPortalLabel: 'CCN News',
};

const breakingLine = `NOWY ARTYKUŁ CCN NEWS: Misyjne Sprawozdanie Roczne 2026 — modlitwa, błogosławieństwo i wezwanie do działania w 2027 r. (Cezary Rogowski: https://polskieradio.cc/news/${data.slug})`;

if (DRY_RUN || !DO_PUBLISH) {
  console.log('[DRY RUN] Artykuł gotowy:', articleObj.id);
  console.log('[DRY RUN] Liczba akapitów:', paragraphs.length);
  console.log('[DRY RUN] URL docelowy:', articleObj.primaryPortalUrl);
  console.log('[DRY RUN] Banner:', path.join(ROOT, articleObj.imageUrl.replace(/^\//, '')), 'EXISTS=', fs.existsSync(path.join(ROOT, articleObj.imageUrl.replace(/^\//, ''))));
  process.exit(0);
}

// 1. portals/ccn-news/src/data/articles.ts
let newsTxt = fs.readFileSync(ARTICLES_TS, 'utf8');
if (!newsTxt.includes(articleObj.id)) {
  let jsonStr = JSON.stringify(articleObj, null, 2).replace('"AUTHORS_CEZARY"', 'AUTHORS.cezary');
  jsonStr = jsonStr.split('\n').map((l) => '  ' + l).join('\n');
  const nl = newsTxt.includes('\r\n') ? '\r\n' : '\n';
  newsTxt = newsTxt.replace(`export const BREAKING_NEWS: string[] = [${nl}`, `export const BREAKING_NEWS: string[] = [${nl}  ${JSON.stringify(breakingLine)},${nl}`);
  newsTxt = newsTxt.replace(`export const INITIAL_ARTICLES: Article[] = [${nl}`, `export const INITIAL_ARTICLES: Article[] = [${nl}${jsonStr},${nl}`);
  fs.writeFileSync(ARTICLES_TS, newsTxt, 'utf8');
  console.log('✅ Dodano do portals/ccn-news/src/data/articles.ts');
}

// 2. Search indexes (@w)
const searchItem = {
  id: articleObj.id,
  title: data.title,
  url: `/news/${data.slug}`,
  category: 'Wiedza & Publicystyka',
  type: 'artykul',
  description: data.lead,
  keywords: ['misyjne sprawozdanie roczne', 'sprawozdanie 2026', 'podsumowanie 2026', 'rok misyjny', 'christian culture', 'modlitwa', 'błogosławieństwo', '2027', 'cezary rogowski', 'ccn news'],
};
for (const p of [SEARCH_INDEX, SEARCH_CATALOG]) {
  if (!fs.existsSync(p)) continue;
  const idx = JSON.parse(fs.readFileSync(p, 'utf8'));
  if (!idx.items.some((x) => x.id === searchItem.id)) {
    idx.items.push(searchItem);
    idx.totalItems = idx.items.length;
    idx.updatedAt = new Date().toISOString();
    fs.writeFileSync(p, JSON.stringify(idx, null, 2) + '\n', 'utf8');
    console.log('✅ Zaindeksowano w', path.basename(p));
  }
}
console.log('✨ Artykuł opublikowany lokalnie w źródłach CCN News.');
