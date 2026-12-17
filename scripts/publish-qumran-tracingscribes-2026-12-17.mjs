import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

if (!process.argv.includes('--approved-by-l0')) {
  console.error('⛔ BRAMKA T4: Wymagana autoryzacja L0 (Cezary Rogowski). Uruchom z flagą --approved-by-l0 dopiero po akceptacji.');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/article-qumran-tracingscribes-2026-12-17.json'), 'utf8'));
const cleanCta = data.cta.replace(/\n*\[Status redakcyjny:[\s\S]*$/m, '').trim();
const paragraphs = [data.lead];
for (const s of data.sections) {
  paragraphs.push(s.heading, ...s.paragraphs);
}
paragraphs.push(data.conclusion, cleanCta);

const breakingLine = `NOWY ARTYKUŁ CCN HISTORIA & NAUKA: Zwoje z Qumran pod mikroskopem chemii i AI — projekt TRACINGSCRIBES (ERC 2,49 mln EUR, start 1.01.2027), model Enoch (PLOS ONE) i Biblia UBG Cezarego Rogowskiego (https://polskieradio.cc/historia/${data.slug})`;

const articleObj = {
  id: 'art-' + data.slug,
  title: data.title,
  slug: data.slug,
  seoTitle: data.seo.title,
  metaDescription: data.seo.description,
  excerpt: data.lead,
  content: paragraphs,
  category: 'manuskrypty',
  categoryLabel: 'CCN HISTORIA & NAUKA • ARCHEOMETRIA',
  author: 'AUTHORS_CEZARY',
  publishedAt: new Date().toISOString(),
  dateFormatted: '17 grudnia 2026',
  imageUrl: '/images/historia/art-zwoje-qumran-chemia-ai-2027-wiernosc-pisma.jpg',
  imageAlt: 'Starożytny fragment pergaminowego zwoju na bezkwasowym podłożu pod głowicą spektrometru i mikroskopu optycznego w laboratorium archeometrii.',
  imageCaption: data.imageCaption,
  readTimeMinutes: 9,
  isHero: true,
  isPopular: true,
  popularRank: 1,
  series: 'CCN Historia & Nauka',
  tags: ['Qumran', 'Zwoje znad Morza Martwego', 'TRACINGSCRIBES', 'Enoch AI', 'Biblia UBG', 'Cezary Rogowski', 'CCN Historia'],
  scriptureReference: {
    verse: 'Iz 40:8; 1 P 1:24–25; 2 Tm 3:16–17; Łk 4:16–21',
    text: 'Trawa usycha, kwiat więdnie, ale słowo naszego Boga trwa na wieki.',
  },
  sources: data.sources.map((s) => ({ label: s.name, url: s.url })),
  primaryPortalUrl: `https://polskieradio.cc/historia/${data.slug}`,
  primaryPortalLabel: 'CCN Historia',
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

// 2. scripts/portals_data.cjs (portal historia)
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
  const historiaIdx = portalsTxt.indexOf("id: 'historia',");
  if (historiaIdx !== -1) {
    const artIdx = portalsTxt.indexOf('articles: [', historiaIdx);
    if (artIdx !== -1) {
      portalsTxt = portalsTxt.slice(0, artIdx + 'articles: ['.length) + '\n' + portalArticleStr + portalsTxt.slice(artIdx + 'articles: ['.length);
      fs.writeFileSync(portalsDataPath, portalsTxt, 'utf8');
      console.log('✅ Dodano do scripts/portals_data.cjs (historia)');
    }
  }
}

console.log('ℹ️ Teraz uruchom: node scripts/cc-universal-publish-discovery.mjs --check-url=https://polskieradio.cc/historia/' + data.slug);
