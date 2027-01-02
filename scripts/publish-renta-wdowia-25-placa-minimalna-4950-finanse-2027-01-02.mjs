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

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/article-renta-wdowia-25-placa-minimalna-4950-finanse-2027-01-02.json'), 'utf8'));
const cleanCta = data.cta.replace(/\n*\[Status redakcyjny:[\s\S]*$/m, '').trim();
const paragraphs = [data.lead];
for (const s of data.sections) {
  paragraphs.push(s.heading, ...s.paragraphs);
}
paragraphs.push(data.conclusion, cleanCta);

const breakingLine = `NOWY ARTYKUŁ CCN FINANSE: Renta wdowia 25% z urzędu (limit 5 935,47 zł) i płaca minimalna 4 950 zł brutto od 1 stycznia 2027 r. — analiza prawno-budżetowa i egzegeza UBG Cezarego Rogowskiego (https://polskieradio.cc/finanse/${data.slug})`;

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
  publishedAt: new Date().toISOString().replace('Z', '+00:00'),
  dateFormatted: '2 stycznia 2027',
  imageUrl: '/images/finanse/art-renta-wdowia-25-placa-minimalna-4950-styczen-2027.jpg',
  imageAlt: 'Zimowy poranek przy dębowym stole w polskim domu — zamknięty lniany notes budżetowy z drewnianym piórem, okulary do czytania, kubek ciepłej herbaty, skromne monety na spodku oraz zamknięta Biblia w skórzanej oprawie.',
  imageCaption: data.imageCaption,
  readTimeMinutes: 8,
  isHero: true,
  isPopular: true,
  popularRank: 1,
  series: 'CCN Finanse',
  tags: ['CCNFinanse', 'RentaWdowia2027', 'PlacaMinimalna2027', 'ZUS', 'FinansePoBozemu', 'BibliaUBG', 'Cezary Rogowski'],
  scriptureReference: {
    verse: 'Pwt 24:14–15, 17, 19; Ps 68:5; Ps 146:9; Prz 21:5; Prz 22:7; Łk 14:28; 1 Tm 5:3–4, 8, 18; Jk 5:4; Flp 4:6–7, 19; Ef 2:8–10; 2 Tm 3:16–17',
    text: 'Bo któż z was, chcąc zbudować wieżę, najpierw nie usiądzie i nie obliczy wydatków, czy mu wystarczy na ukończenie?',
  },
  sources: data.sources.map((s) => ({ label: s.name, url: s.url })),
  primaryPortalUrl: `https://polskieradio.cc/finanse/${data.slug}`,
  primaryPortalLabel: 'CCN Finanse',
};

// 0. Copy 16:9 image to portals/ccn-news/public/images/finanse/ if missing
const publicImgDir = path.join(ROOT, 'portals/ccn-news/public/images/finanse');
fs.mkdirSync(publicImgDir, { recursive: true });
const publicImgDest = path.join(publicImgDir, 'art-renta-wdowia-25-placa-minimalna-4950-styczen-2027.jpg');
if (fs.existsSync(data.imagePath) && !fs.existsSync(publicImgDest)) {
  fs.copyFileSync(data.imagePath, publicImgDest);
}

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
