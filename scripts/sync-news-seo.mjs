import fs from 'node:fs';
import path from 'node:path';
import { CITIES } from './build-news-cities.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const TODAY = '2026-12-28';

// 1. Update sitemaps/news.xml
const sitemapPath = path.join(ROOT, 'sitemaps', 'news.xml');
let xml = fs.readFileSync(sitemapPath, 'utf8');
const newUrlBlocks = [];

function addUrl(loc, imageLoc, imageTitle, changefreq = 'daily', priority = '0.85') {
  if (xml.includes(`<loc>${loc}</loc>`)) return;
  const escXml = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  newUrlBlocks.push(`  <url>
    <loc>${escXml(loc)}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
    <image:image>
      <image:loc>${escXml(imageLoc)}</image:loc>
      <image:title>${escXml(imageTitle)}</image:title>
    </image:image>
  </url>`);
}

addUrl(
  'https://polskieradio.cc/wiadomo%C5%9Bci/',
  'https://polskieradio.cc/images/news/zglos-swoje-miasto-ccn.jpg',
  'Wiadomości Christian Culture — codzienne wydanie audio',
  'daily',
  '0.90'
);

for (const city of CITIES) {
  const localImg = path.join(ROOT, 'images', 'news', 'miasta', `${city.slug}.jpg`);
  const imgUrl = fs.existsSync(localImg)
    ? `https://polskieradio.cc/images/news/miasta/${city.slug}.jpg`
    : 'https://polskieradio.cc/images/news/zglos-swoje-miasto-ccn.jpg';
  addUrl(
    `https://polskieradio.cc/news/${city.slug}`,
    imgUrl,
    `CCN News ${city.name} — Wiadomości lokalne (${city.region})`,
    'daily',
    '0.80'
  );
}

if (newUrlBlocks.length > 0) {
  xml = xml.replace('</urlset>', newUrlBlocks.join('\n') + '\n</urlset>');
  fs.writeFileSync(sitemapPath, xml, 'utf8');
  console.log(`sitemaps/news.xml: added ${newUrlBlocks.length} URLs.`);
} else {
  console.log('sitemaps/news.xml: already up to date.');
}

// 2. Update data/cc-search-index.json & szukaj/catalog.json
const searchEntries = [
  {
    id: 'ccn-wiadomosci-audio',
    title: 'Wiadomości Christian Culture — wydanie audio',
    url: 'https://polskieradio.cc/wiadomo%C5%9Bci/',
    category: 'Wiedza & Publicystyka',
    type: 'serwis',
    description: 'Codzienny, około trzyminutowy serwis informacyjny Christian Culture z wersetem z Biblii Christian Culture i wspólną modlitwą.',
    keywords: ['wiadomości', 'wiadomosci', 'news', 'audio', 'serwis informacyjny', 'ccn', 'christian culture', 'modlitwa', 'werset dnia', 'noemi', 'nazir']
  },
  ...CITIES.map(city => ({
    id: `ccn-news-miasto-${city.slug}`,
    title: `CCN News ${city.name} — Wiadomości lokalne`,
    url: `https://polskieradio.cc/news/${city.slug}`,
    category: 'Wiedza & Publicystyka',
    type: 'region',
    description: `Najważniejsze wiadomości z ${city.gen} (${city.region}) i okolic w świetle Słowa Bożego — spokojnie, rzetelnie i z nadzieją.`,
    keywords: [city.name, city.loc, city.gen, city.region, city.slug, 'wiadomości', 'wiadomosci', 'news', 'lokalne', 'ccn', 'christian culture', 'miasto']
  }))
];

for (const rel of ['data/cc-search-index.json', 'szukaj/catalog.json']) {
  const fp = path.join(ROOT, rel);
  const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
  const existingIds = new Set(data.items.map(x => x.id));
  const existingUrls = new Set(data.items.map(x => x.url));
  let added = 0;
  for (const entry of searchEntries) {
    if (existingIds.has(entry.id) || existingUrls.has(entry.url)) continue;
    data.items.push(entry);
    added++;
  }
  data.totalItems = data.items.length;
  data.updatedAt = new Date().toISOString();
  fs.writeFileSync(fp, JSON.stringify(data, null, 2), 'utf8');
  console.log(`${rel}: added ${added} entries (total ${data.totalItems}).`);
}

// 3. Update llms.txt
const llmsPath = path.join(ROOT, 'llms.txt');
let llms = fs.readFileSync(llmsPath, 'utf8');
if (!llms.includes('polskieradio.cc/news/ostrowiec-swietokrzyski')) {
  const cityList = CITIES.map(c => `[${c.name}](https://polskieradio.cc/news/${c.slug})`).join(' · ');
  const section = `

## Wiadomości Christian Culture (Audio) & CCN News Lokalnie
- [Wiadomości Christian Culture (Audio)](https://polskieradio.cc/wiadomo%C5%9Bci/): codzienny, około trzyminutowy chrześcijański serwis informacyjny w języku polskim z wersetem z Biblii Christian Culture i wspólną modlitwą.
- [CCN News — Portal główny](https://polskieradio.cc/news): publicystyka, wiadomości z Polski i świata w świetle Biblii Christian Culture.
- **23 lokalne strony miast (CCN News Lokalnie):** ${cityList}.
- **Zgłoś swoje miasto:** czytelnicy mogą zgłosić dowolne miasto na adres \`kontakt@polskieradio.cc\`.
`;
  llms = llms.trimEnd() + '\n' + section;
  fs.writeFileSync(llmsPath, llms, 'utf8');
  console.log('llms.txt: added Wiadomości Audio + 23 regional city pages.');
} else {
  console.log('llms.txt: already up to date.');
}
