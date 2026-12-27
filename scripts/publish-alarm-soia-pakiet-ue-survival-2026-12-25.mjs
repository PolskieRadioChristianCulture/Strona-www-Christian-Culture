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

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/article-alarm-soia-pakiet-ue-survival-2026-12-25.json'), 'utf8'));
const cleanCta = data.cta.replace(/\n*\[Status redakcyjny:[\s\S]*$/m, '').trim();
const paragraphs = [data.lead];
for (const s of data.sections) {
  paragraphs.push(s.heading, ...s.paragraphs);
}
paragraphs.push(data.conclusion, cleanCta);

const breakingLine = `NOWY ARTYKUŁ CCN SURVIVAL & BEZPIECZEŃSTWO: Start aplikacji ALARM.SOiA (21–22.12.2026), unijny Pakiet Bezpieczeństwa Energetycznego i standard 72h z „Poradnika bezpieczeństwa” — analiza Cezarego Rogowskiego (https://polskieradio.cc/news/${data.slug})`;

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
  publishedAt: new Date().toISOString(),
  dateFormatted: '25 grudnia 2026',
  imageUrl: '/images/news/art-alarm-soia-zimowy-plan-ue-72-godziny-dom-bez-paniki.jpg',
  imageAlt: 'Spokojny polski dom w zimowym porannym świetle z przygotowanym na dębowym stole zestawem na 72 godziny — plecakiem awaryjnym, wodą pitną, latarką czołową, małym radiem awaryjnym na korbkę, papierową mapą, smartfonem oraz skórzaną Biblią.',
  imageCaption: data.imageCaption,
  readTimeMinutes: 8,
  isHero: true,
  isPopular: true,
  popularRank: 1,
  series: 'CCN Survival & Obrona Cywilna',
  tags: ['Survival', 'ALARM_SOIA', 'PoradnikBezpieczenstwa', '72Godziny', 'ObronaCywilna', 'BibliaUBG', 'Cezary Rogowski', 'CCN News'],
  scriptureReference: {
    verse: 'Prz 14:15; Prz 22:3; Neh 4:9, 14; Rdz 41:34–36; 1 Tm 5:8; Dz 20:35; Ga 6:2; 2 Tm 1:7; Ps 46:1–2; Ps 121:4; Ef 2:8–10',
    text: 'Roztropny dostrzega zło i ukrywa się, ale prości idą dalej i ponoszą karę.',
  },
  sources: data.sources.map((s) => ({ label: s.name, url: s.url })),
  primaryPortalUrl: `https://polskieradio.cc/news/${data.slug}`,
  primaryPortalLabel: 'CCN News',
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

console.log('ℹ️ Teraz uruchom: node scripts/cc-universal-publish-discovery.mjs --check-url=https://polskieradio.cc/news/' + data.slug);
