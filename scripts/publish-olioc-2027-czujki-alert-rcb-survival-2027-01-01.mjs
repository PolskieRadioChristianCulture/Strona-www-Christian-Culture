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

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/article-olioc-2027-czujki-alert-rcb-survival-2027-01-01.json'), 'utf8'));
const cleanCta = data.cta.replace(/\n*\[Status redakcyjny:[\s\S]*$/m, '').trim();
const paragraphs = [data.lead];
for (const s of data.sections) {
  paragraphs.push(s.heading, ...s.paragraphs);
}
paragraphs.push(data.conclusion, cleanCta);

const breakingLine = `NOWY ARTYKUŁ CCN SURVIVAL & BEZPIECZEŃSTWO: Noworoczny Alert RCB (01.01.2027), start programu OLiOC 2027–2031 i przepisy o czujkach dymu i czadu (Dz.U. 2024 poz. 1716) — analiza i egzegeza UBG Cezarego Rogowskiego (https://polskieradio.cc/news/${data.slug})`;

const articleObj = {
  id: 'art-' + data.slug,
  title: data.title,
  slug: data.slug,
  seoTitle: data.seo.title,
  metaDescription: data.seo.description,
  excerpt: data.lead,
  content: paragraphs,
  category: 'wiadomosci',
  categoryLabel: 'CCN SURVIVAL & BEZPIECZEŃSTWO',
  author: 'AUTHORS_CEZARY',
  publishedAt: new Date().toISOString().replace('Z', '+00:00'),
  dateFormatted: '1 stycznia 2027',
  imageUrl: '/images/news/art-olioc-2027-czujki-alert-rcb-bezpieczenstwo-domu.jpg',
  imageAlt: 'Schemat edukacyjny Państwowej Straży Pożarnej pokazujący prawidłowe rozmieszczenie autonomicznych czujek dymu, tlenku węgla (czadu) i gazu w poszczególnych pomieszczeniach budynku mieszkalnego.',
  imageCaption: data.imageCaption,
  readTimeMinutes: 8,
  isHero: true,
  isPopular: true,
  popularRank: 1,
  series: 'CCN Survival & Obrona Cywilna',
  tags: ['CCNSurvival', 'BezpieczenstwoDomu', 'OLiOC', 'CzujkaCzadu', 'AlertRCB', 'BibliaUBG', 'Cezary Rogowski', 'CCN News'],
  scriptureReference: {
    verse: 'Pwt 22:8; Ps 4:8; Ps 121:1–5, 7–8; Prz 14:15; Prz 22:3; 1 Tm 5:8; 2 Tm 1:7; 2 Tm 3:16–17; Flp 4:6–7; Ef 2:8–10',
    text: 'Gdy zbudujesz nowy dom, wtedy uczynisz na swoim dachu ogrodzenie, byś nie sprowadził krwi na swój dom, gdyby ktoś z niego spadł.',
  },
  sources: data.sources.map((s) => ({ label: s.name, url: s.url })),
  primaryPortalUrl: `https://polskieradio.cc/news/${data.slug}`,
  primaryPortalLabel: 'CCN News',
};

// 0. Copy 16:9 image to portals/ccn-news/public/images/news/ if missing
const publicImgDir = path.join(ROOT, 'portals/ccn-news/public/images/news');
fs.mkdirSync(publicImgDir, { recursive: true });
const publicImgDest = path.join(publicImgDir, 'art-olioc-2027-czujki-alert-rcb-bezpieczenstwo-domu.jpg');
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

console.log('ℹ️ Teraz uruchom: node scripts/cc-universal-publish-discovery.mjs --check-url=https://polskieradio.cc/news/' + data.slug);
