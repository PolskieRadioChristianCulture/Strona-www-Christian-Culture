import fs from 'node:fs';

const lp44 = JSON.parse(fs.readFileSync('scripts/article-lp44-finanse-2026-12-17.json', 'utf8'));
const cleanCta = lp44.cta.replace(/\n*\[Do autoryzacji[\s\S]*$/m, '').trim();
const paragraphs = [lp44.lead];
for (const s of lp44.sections) {
  paragraphs.push(s.heading, ...s.paragraphs);
}
paragraphs.push(lp44.conclusion, cleanCta);

const breakingLine = `NOWY ARTYKUŁ CCN FINANSE: Ile kosztuje grudniowa perfekcja? Budżet emocjonalny rodziny — raport ZBP 2026, dane BIK, badania (APA 2023, Lin i Szczygieł 2021, Kasser 2002) i egzegeza UBG (Łk 14:28, Prz 17:1, Łk 10:41–42) Cezarego Rogowskiego (https://polskieradio.cc/finanse/${lp44.slug})`;

const baseArt = {
  id: 'art-' + lp44.slug,
  title: lp44.title,
  slug: lp44.slug,
  seoTitle: lp44.seo.title,
  metaDescription: lp44.seo.description,
  excerpt: lp44.lead,
  content: paragraphs,
  category: 'finanse',
  categoryLabel: 'CCN Finanse & Wiara',
  author: 'AUTHORS_CEZARY',
  publishedAt: '2026-12-17T06:25:00+01:00',
  dateFormatted: '17 grudnia 2026',
  imageUrl: '/images/finanse/art-ile-kosztuje-grudniowa-perfekcja-budzet-emocjonalny-rodziny.jpg',
  imageAlt: 'Drewniany stół w grudniowym domu z otwartym notesem budżetowym, długopisem, kubkiem herbaty i gałązką świerku.',
  imageCaption: lp44.imageCaption,
  readTimeMinutes: 8,
  isHero: false,
  isPopular: true,
  popularRank: 2,
  series: 'CCN Finanse & Wiara',
  tags: ['Budżet emocjonalny', 'Grudzień bez presji', 'ZBP 2026', 'BIK', 'Biblia UBG', 'Cezary Rogowski', 'CCN Finanse'],
  scriptureReference: {
    verse: 'Łk 14:28–30; Prz 17:1; Łk 10:41–42; Flp 4:6–7',
    text: 'Lepszy jest kęs suchego chleba, a przy tym spokój, niż dom pełen bydła ofiarnego z kłótnią.',
  },
  sources: lp44.sources.map((s) => ({ label: s.name, url: s.url })),
  primaryPortalUrl: `https://polskieradio.cc/finanse/${lp44.slug}`,
  primaryPortalLabel: 'CCN Finanse',
};

function insertInto(filePath, categoryOverride, isHeroVal) {
  let txt = fs.readFileSync(filePath, 'utf8');
  if (txt.includes(baseArt.id)) {
    console.log('Already in', filePath);
    return;
  }
  const art = { ...baseArt, category: categoryOverride, isHero: isHeroVal };
  let jsonStr = JSON.stringify(art, null, 2).replace('"AUTHORS_CEZARY"', 'AUTHORS.cezary');
  jsonStr = jsonStr
    .split('\n')
    .map((l) => '  ' + l)
    .join('\n');
  txt = txt.replace(
    'export const BREAKING_NEWS: string[] = [\n',
    `export const BREAKING_NEWS: string[] = [\n  ${JSON.stringify(breakingLine)},\n`
  );
  txt = txt.replace(
    'export const BREAKING_NEWS: string[] = [\r\n',
    `export const BREAKING_NEWS: string[] = [\r\n  ${JSON.stringify(breakingLine)},\r\n`
  );
  txt = txt.replace(
    'export const INITIAL_ARTICLES: Article[] = [\n',
    `export const INITIAL_ARTICLES: Article[] = [\n${jsonStr},\n`
  );
  txt = txt.replace(
    'export const INITIAL_ARTICLES: Article[] = [\r\n',
    `export const INITIAL_ARTICLES: Article[] = [\r\n${jsonStr},\r\n`
  );
  fs.writeFileSync(filePath, txt, 'utf8');
  console.log('Inserted into', filePath);
}

insertInto('portals/ccn-news/src/data/articles.ts', 'finanse', false);
insertInto('portals/ccn-finanse/src/data/articles.ts', 'budzet', true);
