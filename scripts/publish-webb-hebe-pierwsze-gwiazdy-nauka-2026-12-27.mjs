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

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/article-webb-hebe-pierwsze-gwiazdy-nauka-2026-12-27.json'), 'utf8'));
const cleanCta = data.cta.replace(/\n*\[Status redakcyjny:[\s\S]*$/m, '').trim();
const paragraphs = [data.lead];
for (const s of data.sections) {
  paragraphs.push(s.heading, ...s.paragraphs);
}
paragraphs.push(data.conclusion, cleanCta);

const breakingLine = `NOWY ARTYKUŁ CCN NAUKA: Pierwsze gwiazdy Wszechświata w galaktyce Hebe (NASA/ESA/MPE 18.12.2026) — spektrograf NIRSpec Webba, granice nauki i egzegeza stworzenia UBG Cezarego Rogowskiego (https://polskieradio.cc/nauka/${data.slug})`;

const articleObj = {
  id: 'art-' + data.slug,
  title: data.title,
  slug: data.slug,
  seoTitle: data.seo.title,
  metaDescription: data.seo.description,
  excerpt: data.lead,
  content: paragraphs,
  category: 'nauka',
  categoryLabel: 'CCN NAUKA & KOSMOLOGIA',
  author: 'AUTHORS_CEZARY',
  publishedAt: new Date().toISOString(),
  dateFormatted: '27 grudnia 2026',
  imageUrl: '/images/nauka/art-webb-pierwsze-gwiazdy-hebe-kosmologia-2026.jpg',
  imageAlt: 'Nocna kopuła obserwatorium astronomicznego z teleskopem optycznym na montażu paralaktycznym, stanowiskiem analizy widmowej oraz rozgwieżdżonym niebem z odległą gromadą jasnych gwiazd w otwartej szczelinie kopuły.',
  imageCaption: data.imageCaption,
  readTimeMinutes: 8,
  isHero: true,
  isPopular: true,
  popularRank: 1,
  series: 'CCN Nauka & Kosmologia',
  tags: ['CCNNauka', 'JamesWebb', 'JWST', 'PopulacjaIII', 'Hebe', 'Astronomia', 'BibliaUBG', 'Cezary Rogowski'],
  scriptureReference: {
    verse: 'Rdz 1:1, 3, 16, 31; Hi 38:4, 7; Ps 8:3–4; Ps 19:1–3; Ps 147:4–5; Iz 40:26; Rz 1:20; J 1:1, 3–5, 14; Kol 1:16–17; Ef 2:8–10',
    text: 'Na początku Bóg stworzył niebo i ziemię. I Bóg powiedział: Niech stanie się światłość. I stała się światłość.',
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
