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

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/article-cyfrowe-euro-ochrona-gotowki-finanse-2026-12-28.json'), 'utf8'));
const cleanCta = data.cta.replace(/\n*\[Status redakcyjny:[\s\S]*$/m, '').trim();
const paragraphs = [data.lead];
for (const s of data.sections) {
  paragraphs.push(s.heading, ...s.paragraphs);
}
paragraphs.push(data.conclusion, cleanCta);

const breakingLine = `NOWY ARTYKUŁ CCN FINANSE: Cyfrowe euro i prawna ochrona gotówki — porozumienie UE (10.12.2026), raport EBC (02.12.2026) i analiza biblijna UBG Cezarego Rogowskiego (https://polskieradio.cc/finanse/${data.slug})`;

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
  dateFormatted: '28 grudnia 2026',
  imageUrl: '/images/finanse/art-cyfrowe-euro-ochrona-gotowki-ue-2026.jpg',
  imageAlt: 'Poranne światło na dębowym biurku z monetami i złożonymi banknotami euro obok matowego smartfona oraz skórzanej Biblii z zakładką.',
  imageCaption: data.imageCaption,
  readTimeMinutes: 8,
  isHero: true,
  isPopular: true,
  popularRank: 1,
  series: 'CCN Finanse',
  tags: ['CCNFinanse', 'CyfroweEuro', 'OchronaGotowki', 'UniaEuropejska', 'EBC', 'BibliaUBG', 'FinansePoBozemu', 'Cezary Rogowski'],
  scriptureReference: {
    verse: 'Kpł 19:35–36; Prz 11:1; Prz 14:15; Prz 22:3; Mt 6:19–21, 33; Mt 22:19–21; Łk 12:15; Dz 5:29; Ef 2:8–10; 1 Tes 5:21; 1 Tm 6:10, 17; 2 Tm 1:7; Ap 13:15–17',
    text: 'Wszystko badajcie, a trzymajcie się tego, co dobre.',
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
if (fs.existsSync(finanseArticlesPath)) {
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
}

console.log('ℹ️ Teraz uruchom: node scripts/cc-universal-publish-discovery.mjs --check-url=https://polskieradio.cc/finanse/' + data.slug);
