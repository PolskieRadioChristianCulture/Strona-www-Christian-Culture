import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

if (!process.argv.includes('--approved-by-president') && !process.argv.includes('--approved')) {
  console.error('⛔ BRAMKA T4: Wymagana autoryzacja Prezesa Christian Culture — Cezarego Rogowskiego. Uruchom z flagą --approved-by-president dopiero po akceptacji.');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/article-oki-knf-cyber-gotowka-finanse-2026-12-24.json'), 'utf8'));
const cleanCta = data.cta.replace(/\n*\[Status redakcyjny:[\s\S]*$/m, '').trim();
const paragraphs = [data.lead];
for (const s of data.sections) {
  paragraphs.push(s.heading, ...s.paragraphs);
}
paragraphs.push(data.conclusion, cleanCta);

const breakingLine = `NOWY ARTYKUŁ CCN FINANSE: Fałszywe reklamy OKI (ostrzeżenie MF z 22.12.2026), bufor KNF 10% na cyberbezpieczeństwo i domowa rezerwa gotówki przed 1 stycznia 2027 r. — analiza Cezarego Rogowskiego (https://polskieradio.cc/finanse/${data.slug})`;

const articleObj = {
  id: 'art-' + data.slug,
  title: data.title,
  slug: data.slug,
  seoTitle: data.seo.title,
  metaDescription: data.seo.description,
  excerpt: data.lead,
  content: paragraphs,
  category: 'finanse',
  categoryLabel: 'CCN FINANSE',
  author: 'AUTHORS_CEZARY',
  publishedAt: new Date().toISOString(),
  dateFormatted: '24 grudnia 2026',
  imageUrl: '/images/finanse/art-oki-knf-cyberbezpieczenstwo-gotowka-2027.jpg',
  imageAlt: 'Dębowy stół w ciepłym zimowym świetle z otwartym papierowym notesem budżetowym, piórem wiecznym, banknotami złotowymi obok skórzanego portfela, smartfonem z ikoną kłódki na wygaszonym ekranie oraz skórzaną Biblią w tle.',
  imageCaption: data.imageCaption,
  readTimeMinutes: 8,
  isHero: true,
  isPopular: true,
  popularRank: 1,
  series: 'CCN Finanse',
  tags: ['CCNFinanse', 'OKI2027', 'KNF', 'Cyberbezpieczenstwo', 'RezerwaGotowki', 'BibliaUBG', 'FinansePoBozemu', 'Cezary Rogowski'],
  scriptureReference: {
    verse: 'Prz 13:11; Prz 14:15; Prz 21:5; Prz 22:3; Łk 14:28; Mt 10:16; 1 Tm 6:9–10, 17; Ef 2:8–10',
    text: 'Prosty wierzy każdemu słowu, a roztropny zważa na swoje kroki.',
  },
  sources: data.sources.map((s) => ({ label: s.name, url: s.url })),
  primaryPortalUrl: `https://polskieradio.cc/finanse/${data.slug}`,
  primaryPortalLabel: 'CCN Finanse',
};

// 1. portals/ccn-news/src/data/articles.ts
const newsArticlesPath = path.join(ROOT, 'portals/ccn-news/src/data/articles.ts');
let newsTxt = fs.readFileSync(newsArticlesPath, 'utf8');
if (!newsTxt.includes(articleObj.id)) {
  let jsonStr = JSON.stringify(articleObj, null, 2).replace('"AUTHORS_CEZARY"', 'AUTHORS.cezary');
  jsonStr = jsonStr.split('\n').map((l) => '  ' + l).join('\n');
  newsTxt = newsTxt.replace('export const BREAKING_NEWS: string[] = [\n', `export const BREAKING_NEWS: string[] = [\n  ${JSON.stringify(breakingLine)},\n`);
  newsTxt = newsTxt.replace('export const BREAKING_NEWS: string[] = [\r\n', `export const BREAKING_NEWS: string[] = [\r\n  ${JSON.stringify(breakingLine)},\r\n`);
  newsTxt = newsTxt.replace('export const INITIAL_ARTICLES: Article[] = [\n', `export const INITIAL_ARTICLES: Article[] = [\n${jsonStr},\n`);
  newsTxt = newsTxt.replace('export const INITIAL_ARTICLES: Article[] = [\r\n', `export const INITIAL_ARTICLES: Article[] = [\r\n${jsonStr},\r\n`);
  fs.writeFileSync(newsArticlesPath, newsTxt, 'utf8');
  console.log('✅ Dodano do portals/ccn-news/src/data/articles.ts');
}

// 2. portals/ccn-finanse/src/data/articles.ts
const finanseArticlesPath = path.join(ROOT, 'portals/ccn-finanse/src/data/articles.ts');
let finanseTxt = fs.readFileSync(finanseArticlesPath, 'utf8');
if (!finanseTxt.includes(articleObj.id)) {
  let jsonStr = JSON.stringify(articleObj, null, 2).replace('"AUTHORS_CEZARY"', 'AUTHORS.cezary');
  jsonStr = jsonStr.split('\n').map((l) => '  ' + l).join('\n');
  finanseTxt = finanseTxt.replace('export const BREAKING_NEWS: string[] = [\n', `export const BREAKING_NEWS: string[] = [\n  ${JSON.stringify(breakingLine)},\n`);
  finanseTxt = finanseTxt.replace('export const BREAKING_NEWS: string[] = [\r\n', `export const BREAKING_NEWS: string[] = [\r\n  ${JSON.stringify(breakingLine)},\r\n`);
  finanseTxt = finanseTxt.replace('export const INITIAL_ARTICLES: Article[] = [\n', `export const INITIAL_ARTICLES: Article[] = [\n${jsonStr},\n`);
  finanseTxt = finanseTxt.replace('export const INITIAL_ARTICLES: Article[] = [\r\n', `export const INITIAL_ARTICLES: Article[] = [\r\n${jsonStr},\r\n`);
  fs.writeFileSync(finanseArticlesPath, finanseTxt, 'utf8');
  console.log('✅ Dodano do portals/ccn-finanse/src/data/articles.ts');
}

console.log('ℹ️ Teraz uruchom: node scripts/cc-universal-publish-discovery.mjs --check-url=https://polskieradio.cc/finanse/' + data.slug);
