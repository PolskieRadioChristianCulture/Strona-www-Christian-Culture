import fs from 'node:fs';

const lp45 = JSON.parse(fs.readFileSync('scripts/article-lp45-em-2026-12-18.json', 'utf8'));
const cleanCta = lp45.cta.replace(/\n*\[Status redakcyjny:[\s\S]*$/m, '').trim();
const paragraphs = [lp45.lead];
for (const s of lp45.sections) {
  paragraphs.push(s.heading, ...s.paragraphs);
}
paragraphs.push(lp45.conclusion, cleanCta);

const breakingLine = `NOWY ARTYKUŁ eM (@MCC): ${lp45.title} Zweryfikowane badania (Schumann 2014/2018, Lewicki 2016, Witvliet 2020, Kasser 2002) i egzegeza UBG (Mt 5:23–24, Ps 51:16–17, Ef 2:8–10) — analiza Cezarego Rogowskiego (https://polskieradio.cc/news/${lp45.slug})`;

const art = {
  id: 'art-' + lp45.slug,
  title: lp45.title,
  slug: lp45.slug,
  seoTitle: lp45.seo.title,
  metaDescription: lp45.seo.description,
  excerpt: lp45.lead,
  content: paragraphs,
  category: 'wiara',
  categoryLabel: 'eM · Motywacja CC',
  author: 'AUTHORS_CEZARY',
  publishedAt: '2026-12-18T06:10:00+01:00',
  dateFormatted: '18 grudnia 2026',
  imageUrl: '/images/em/art-drogie-swieta-tanie-relacje-dlaczego-latwiej-kupic-prezent-niz-przeprosic.jpg',
  imageAlt: 'Spokojny grudniowy wieczór przy kuchennym stole z prostym pudełkiem upominkowym i rozmową o pojednaniu.',
  imageCaption: lp45.imageCaption,
  readTimeMinutes: 8,
  isHero: true,
  isPopular: true,
  popularRank: 1,
  series: 'eM · Motywacja Christian Culture',
  tags: ['Motywacja eM', 'Pojednanie', 'Przeprosiny', 'Biblia UBG', 'Cezary Rogowski', 'CCN News'],
  scriptureReference: {
    verse: 'Mt 5:23–24; Ps 51:16–17; Prz 28:13; Ef 2:8–10',
    text: 'Zostaw swój dar tam przed ołtarzem, idź i najpierw pojednaj się ze swoim bratem, a potem przyjdź i ofiaruj swój dar.',
  },
  sources: lp45.sources.map((s) => ({ label: s.name, url: s.url })),
  primaryPortalUrl: `https://polskieradio.cc/news/${lp45.slug}`,
  primaryPortalLabel: 'CCN News',
};

const filePath = 'portals/ccn-news/src/data/articles.ts';
let txt = fs.readFileSync(filePath, 'utf8');
if (txt.includes(art.id)) {
  console.log('Already in', filePath);
} else {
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
  console.log('Inserted LP 45 into', filePath);
}
