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

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/article-badania-genetyczne-polska-nik-rpo-bioetyka-2026-12-31.json'), 'utf8'));
const cleanCta = data.cta.replace(/\n*\[Status redakcyjny:[\s\S]*$/m, '').trim();
const paragraphs = [data.lead];
for (const s of data.sections) {
  paragraphs.push(s.heading, ...s.paragraphs);
}
paragraphs.push(data.conclusion, cleanCta);

const breakingLine = `NOWY ARTYKUŁ CCN PRAWO & BIOETYKA: Badania genetyczne bez ustawy i apel RPO z 31 grudnia 2026 (raport NIK P/25/043: 124 dni na pilną poradę, wywóz próbek DNA) — analiza i egzegeza UBG Cezarego Rogowskiego (https://polskieradio.cc/prawo/${data.slug})`;

const articleObj = {
  id: 'art-' + data.slug,
  title: data.title,
  slug: data.slug,
  seoTitle: data.seo.title,
  metaDescription: data.seo.description,
  excerpt: data.lead,
  content: paragraphs,
  category: 'prawo',
  categoryLabel: 'CCN PRAWO & BIOETYKA',
  author: 'AUTHORS_CEZARY',
  publishedAt: new Date().toISOString().replace('Z', '+00:00'),
  dateFormatted: '31 grudnia 2026',
  imageUrl: '/images/prawo/art-badania-genetyczne-polska-nik-rpo-bioetyka-2026.jpg',
  imageAlt: 'Stanowisko diagnostyki molekularnej w świetle dziennym z jałowymi probówkami, mikropipetą, szkiełkiem laboratoryjnym i zamkniętą teczką dokumentacji prawno-medycznej.',
  imageCaption: data.imageCaption,
  readTimeMinutes: 9,
  isHero: true,
  isPopular: true,
  popularRank: 1,
  series: 'CCN Prawo & Bioetyka',
  tags: ['CCNPrawo', 'CCNBioetyka', 'BadaniaGenetyczne', 'NIK', 'RPO', 'OchronaDNA', 'BibliaUBG', 'Cezary Rogowski'],
  scriptureReference: {
    verse: 'Rdz 1:26–27; Ps 139:13–16; Prz 11:13; Prz 14:15; Prz 22:3; Mt 10:29–31; 1 Kor 6:19–20; Ef 2:8–10; 1 Tes 5:21; 2 Tm 3:16–17',
    text: 'Czyż nie wiecie, że wasze ciało jest świątynią Ducha Świętego, który jest w was, a którego macie od Boga, i nie należycie do samych siebie?',
  },
  sources: data.sources.map((s) => ({ label: s.name, url: s.url })),
  primaryPortalUrl: `https://polskieradio.cc/prawo/${data.slug}`,
  primaryPortalLabel: 'CCN Prawo',
};

// 0. Copy 16:9 image to portals/ccn-news/public/images/prawo/ if missing
const publicImgDir = path.join(ROOT, 'portals/ccn-news/public/images/prawo');
fs.mkdirSync(publicImgDir, { recursive: true });
const publicImgDest = path.join(publicImgDir, 'art-badania-genetyczne-polska-nik-rpo-bioetyka-2026.jpg');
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

// 2. scripts/portals_data.cjs (portal prawo)
const portalsDataPath = path.join(ROOT, 'scripts/portals_data.cjs');
let portalsTxt = fs.readFileSync(portalsDataPath, 'utf8');
if (!portalsTxt.includes(articleObj.slug)) {
  const portalArticleObj = {
    ...articleObj,
    author: {
      id: 'cezary-rogowski',
      name: 'Cezary Rogowski',
      role: 'Założyciel Christian Culture',
      status: 'Żonaty',
      avatarUrl: '/avatar_cezary_official.jpg',
      bio: 'Założyciel ekosystemu Christian Culture oraz portalu Lumina i stacji Polskie Radio CC.',
    },
  };
  const portalArticleStr = JSON.stringify(portalArticleObj, null, 2).split('\n').map((l) => '      ' + l).join('\n') + ',\n';
  const prawoIdx = portalsTxt.indexOf("id: 'prawo',");
  if (prawoIdx !== -1) {
    const artIdx = portalsTxt.indexOf('articles: [', prawoIdx);
    if (artIdx !== -1) {
      portalsTxt = portalsTxt.slice(0, artIdx + 'articles: ['.length) + '\n' + portalArticleStr + portalsTxt.slice(artIdx + 'articles: ['.length);
      fs.writeFileSync(portalsDataPath, portalsTxt, 'utf8');
      console.log('✅ Dodano do scripts/portals_data.cjs (prawo)');
    }
  }
}

console.log('ℹ️ Teraz uruchom: node scripts/cc-universal-publish-discovery.mjs --check-url=https://polskieradio.cc/prawo/' + data.slug);
