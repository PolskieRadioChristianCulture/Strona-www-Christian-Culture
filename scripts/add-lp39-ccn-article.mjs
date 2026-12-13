#!/usr/bin/env node
/**
 * Publikuje artykuł LP 39 (autoryzowany przez L0 2026-12-13) do kanonicznego źródła portals/ccn-news/src/data/articles.ts.
 */
import fs from 'node:fs';
import path from 'node:path';

const REPO = 'C:/Users/czark/Christian_Culture_Projekty/polskieradio-bcc-platform';
const LP39_JSON = 'C:/Users/czark/Christian_Culture_Projekty/polskieradio.cc/scripts/article-lp39-biblia-2026-12-12.json';
const ARTICLES_TS = path.join(REPO, 'portals/ccn-news/src/data/articles.ts');

const lp39 = JSON.parse(fs.readFileSync(LP39_JSON, 'utf8'));

const cleanCta = String(lp39.cta || '')
  .replace(/\n*\[Status redakcyjny:[\s\S]*?\]\s*$/i, '')
  .trim();

const content = [lp39.lead];
for (const sec of lp39.sections || []) {
  if (sec.heading) content.push(sec.heading);
  for (const p of sec.paragraphs || []) {
    content.push(p);
  }
}
if (lp39.conclusion) content.push(lp39.conclusion);
if (cleanCta) content.push(cleanCta);

const articleId = 'art-czy-jezus-urodzil-sie-w-grudniu-co-wiemy-z-tekstu-i-historii';
const slug = lp39.slug;
const seoTitle = lp39.seo?.title || 'Czy Jezus urodził się w grudniu? Tekst i historia | CCN';
const metaDescription = lp39.seo?.description || '';

if (seoTitle.length > 60) throw new Error(`seoTitle > 60 chars (${seoTitle.length})`);
if (metaDescription.length < 110 || metaDescription.length > 160) {
  throw new Error(`metaDescription must be 110–160 chars (got ${metaDescription.length})`);
}

const sources = (lp39.sources || []).map((s) => ({
  label: s.name || s.label,
  url: s.url,
}));

const article = {
  id: articleId,
  title: lp39.title,
  slug,
  seoTitle,
  metaDescription,
  excerpt: lp39.lead,
  content,
  category: 'wiara',
  categoryLabel: 'CCN News & Biblia',
  author: '__AUTHORS_CEZARY__',
  publishedAt: '2026-12-13T10:30:00+01:00',
  dateFormatted: '13 grudnia 2026',
  imageUrl: '/images/news/art-czy-jezus-urodzil-sie-w-grudniu-tekst-i-historia.jpg',
  imageAlt:
    'Otwarta stara księga, zwój pergaminowy, pióro trzcinowe, gałązka oliwna i gliniana lampka oliwna na drewnianym stole przed kamiennym oknem z widokiem na wzgórza Judei nocą.',
  imageCaption: lp39.imageCaption,
  readTimeMinutes: 9,
  isHero: true,
  isPopular: true,
  popularRank: 1,
  series: 'Egzegeza & Historia · CCN News',
  tags: [
    'Egzegeza UBG',
    'Historia Kościoła',
    'Narodzenie Jezusa',
    'Chronograf z 354 r.',
    'Klemens Aleksandryjski',
    'Wolność sumienia',
    'Cezary Rogowski',
    'CCN News',
  ],
  scriptureReference: {
    verse: 'Ga 4:4–5; Łk 2:11; J 1:14; Rz 14:5–6',
    text: 'Lecz gdy nadeszła pełnia czasu, Bóg posłał swego Syna... Dziś bowiem w mieście Dawida narodził się wam Zbawiciel, którym jest Chrystus Pan.',
  },
  sources,
  primaryPortalUrl: `https://polskieradio.cc/news/${slug}`,
  primaryPortalLabel: 'CCN News — Biblia i Historia',
};

const raw = fs.readFileSync(ARTICLES_TS, 'utf8');
const eol = raw.includes('\r\n') ? '\r\n' : '\n';
let ts = raw.split('\r\n').join('\n');

const breakingLine =
  `"NOWY ARTYKUŁ CCN NEWS & BIBLIA: Czy Jezus urodził się w grudniu? Co wiemy z tekstu (UBG) i źródeł historycznych (Klemens Aleksandryjski, Chronograf z 354 r.) — analiza Cezarego Rogowskiego (https://polskieradio.cc/news/${slug})"`;

if (!ts.includes(slug) || !ts.includes(articleId)) {
  const breakingMarker = 'export const BREAKING_NEWS: string[] = [\n';
  const bAt = ts.indexOf(breakingMarker);
  if (bAt < 0) throw new Error('Brak BREAKING_NEWS');
  if (!ts.includes(breakingLine)) {
    ts = ts.slice(0, bAt + breakingMarker.length) + '  ' + breakingLine + ',\n' + ts.slice(bAt + breakingMarker.length);
  }

  const marker = 'export const INITIAL_ARTICLES: Article[] = [\n';
  const at = ts.indexOf(marker);
  if (at < 0) throw new Error('Brak INITIAL_ARTICLES');
  const json = JSON.stringify(article, null, 2)
    .replace('"__AUTHORS_CEZARY__"', 'AUTHORS.cezary')
    .split('\n')
    .map((l) => '  ' + l)
    .join('\n');
  ts = ts.slice(0, at + marker.length) + json + ',\n' + ts.slice(at + marker.length);
  fs.writeFileSync(ARTICLES_TS, ts.split('\n').join(eol), 'utf8');
  console.log(`✅ Dodano LP 39 (${articleId}) do articles.ts (${content.length} akapitów, ${sources.length} źródeł)`);
} else {
  console.log('ℹ️ LP 39 już znajduje się w articles.ts — bez duplikatu.');
}
