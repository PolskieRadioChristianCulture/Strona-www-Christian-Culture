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

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/article-uokik-ksf-finanse-2026-12-19.json'), 'utf8'));
const cleanCta = data.cta.replace(/\n*\[Status redakcyjny:[\s\S]*$/m, '').trim();
const paragraphs = [data.lead];
for (const s of data.sections) {
  paragraphs.push(s.heading, ...s.paragraphs);
}
paragraphs.push(data.conclusion, cleanCta);

const breakingLine = `NOWY ARTYKUŁ CCN FINANSE: Grudniowe promocje pod lupą UOKiK, drogie pożyczki i ostrzeżenie KSF z 18 grudnia: jak nie przepłacić przed świętami? — analiza Cezarego Rogowskiego (https://polskieradio.cc/finanse/${data.slug})`;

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
  dateFormatted: '19 grudnia 2026',
  imageUrl: '/images/finanse/art-grudniowe-promocje-uokik-omnibus-pozyczki-i-ryzyko-ict-ksf-2026.jpg',
  imageAlt: 'Drewniany stół w zimowym świetle popołudniowym z papierowym notesem budżetowym, okularami do czytania, piórem wiecznym, zwiniętym paragonem i kubkiem herbaty oraz skórzaną Biblią w miękko rozmytym tle.',
  imageCaption: data.imageCaption,
  readTimeMinutes: 9,
  isHero: true,
  isPopular: true,
  popularRank: 1,
  series: 'CCN Finanse',
  tags: ['FinansePoBozemu', 'UOKiK', 'DyrektywaOmnibus', 'KNF', 'KSF', 'BibliaUBG', 'Cezary Rogowski', 'CCN Finanse'],
  scriptureReference: {
    verse: 'Pwt 25:13–15; Prz 11:1; Prz 22:3, 7; Łk 14:28–30; Ef 2:8–10',
    text: 'Fałszywa waga budzi odrazę w PANU, ale podobają mu się uczciwe odważniki.',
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

// 2. scripts/portals_data.cjs (portal finanse jeśli istnieje lub news)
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
  const finanseIdx = portalsTxt.indexOf("id: 'finanse',");
  const targetIdx = finanseIdx !== -1 ? finanseIdx : portalsTxt.indexOf("id: 'nauka',");
  if (targetIdx !== -1) {
    const artIdx = portalsTxt.indexOf('articles: [', targetIdx);
    if (artIdx !== -1) {
      portalsTxt = portalsTxt.slice(0, artIdx + 'articles: ['.length) + '\n' + portalArticleStr + portalsTxt.slice(artIdx + 'articles: ['.length);
      fs.writeFileSync(portalsDataPath, portalsTxt, 'utf8');
      console.log(`✅ Dodano do scripts/portals_data.cjs (${finanseIdx !== -1 ? 'finanse' : 'fallback'})`);
    }
  }
}

console.log('ℹ️ Teraz uruchom: node scripts/cc-universal-publish-discovery.mjs --check-url=https://polskieradio.cc/finanse/' + data.slug);
