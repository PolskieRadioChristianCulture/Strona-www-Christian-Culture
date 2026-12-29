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

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/article-bennu-trifosforan-dna-zycie-nauka-2026-12-29.json'), 'utf8'));
const cleanCta = data.cta.replace(/\n*\[Status redakcyjny:[\s\S]*$/m, '').trim();
const paragraphs = [data.lead];
for (const s of data.sections) {
  paragraphs.push(s.heading, ...s.paragraphs);
}
paragraphs.push(data.conclusion, cleanCta);

const breakingLine = `NOWY ARTYKUŁ CCN NAUKA & BIOLOGIA: Trifosforan i wiązania DNA na asteroidzie Bennu (Nature i NASA, grudzień 2026) — dlaczego cegiełki chemii to jeszcze nie życie? Analiza i egzegeza UBG Cezarego Rogowskiego (https://polskieradio.cc/nauka/${data.slug})`;

const articleObj = {
  id: 'art-' + data.slug,
  title: data.title,
  slug: data.slug,
  seoTitle: data.seo.title,
  metaDescription: data.seo.description,
  excerpt: data.lead,
  content: paragraphs,
  category: 'kosmologia',
  categoryLabel: 'CCN NAUKA & BIOLOGIA',
  author: 'AUTHORS_CEZARY',
  publishedAt: new Date().toISOString(),
  dateFormatted: '29 grudnia 2026',
  imageUrl: '/images/biologia/art-bennu-trifosforan-dna-zycie-biblia-2026.jpg',
  imageAlt: 'Ciemna porowata próbka mineralna na szkle laboratoryjnym obok sterylnych fiolek i mikropipety w naturalnym świetle, z mikroskopem i zamkniętą skórzaną książką w tle.',
  imageCaption: data.imageCaption,
  readTimeMinutes: 8,
  isHero: true,
  isPopular: true,
  popularRank: 1,
  series: 'CCN Nauka & Biologia',
  tags: ['CCNNauka', 'CCNBiologia', 'Bennu', 'OSIRISREx', 'ATP', 'BibliaUBG', 'Cezary Rogowski'],
  scriptureReference: {
    verse: 'Rdz 2:7; Hi 12:9–10; Ps 139:13–16; J 1:1–4; Kol 1:16–17; Rz 1:20; 1 Tes 5:21; Ef 2:8–10; Hbr 11:3',
    text: 'Wtedy Pan Bóg ukształtował człowieka z prochu ziemi i tchnął w jego nozdrza tchnienie życia. I człowiek stał się żywą duszą.',
  },
  sources: data.sources.map((s) => ({ label: s.name, url: s.url })),
  primaryPortalUrl: `https://polskieradio.cc/nauka/${data.slug}`,
  primaryPortalLabel: 'CCN Nauka',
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

// 2. scripts/portals_data.cjs (portal nauka)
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
  const naukaIdx = portalsTxt.indexOf("id: 'nauka',");
  if (naukaIdx !== -1) {
    const artIdx = portalsTxt.indexOf('articles: [', naukaIdx);
    if (artIdx !== -1) {
      portalsTxt = portalsTxt.slice(0, artIdx + 'articles: ['.length) + '\n' + portalArticleStr + portalsTxt.slice(artIdx + 'articles: ['.length);
      fs.writeFileSync(portalsDataPath, portalsTxt, 'utf8');
      console.log('✅ Dodano do scripts/portals_data.cjs (nauka)');
    }
  }
}

console.log('ℹ️ Teraz uruchom: node scripts/cc-universal-publish-discovery.mjs --check-url=https://polskieradio.cc/nauka/' + data.slug);
