#!/usr/bin/env node
/**
 * Automatyczne dopisywanie nowych publicznych stron ekosystemu Christian Culture
 * do kanonicznego katalogu `szukaj/catalog.json` i lustra `data/cc-search-index.json`
 * (wspólne źródło prawdy dla Wyszukiwarki CC @w, /szukaj oraz AI dla Jezusa).
 *
 * Użycie:
 *   node scripts/auto-index-ecosystem.mjs
 *   node scripts/auto-index-ecosystem.mjs --dry-run
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { isPublicFile } from './cc-release-files.mjs';

const ROOT = process.cwd();
const DRY = process.argv.includes('--dry-run');
const BASE = 'https://polskieradio.cc';
const catalogPath = path.join(ROOT, 'szukaj', 'catalog.json');
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
if (!Array.isArray(catalog.items)) throw new Error('catalog.items is not an array');

// Strict exclusions: never index private panels, admin, auth, test, staging, queues, or widgets
const PRIVATE_RE = /(?:^|\/)(?:mission-control|ccmc|admin|owner|login|private|kolejka-publikacji|wa-publisher|stream-zrzutka-widget|ccre-preview|embed|portals|panel|test|tests|staging|backup|draft|scratch|node_modules|_wt|joma|docs|scripts|functions|migrations|cloudflare|src|lib)(?:\/|$|\.)|topTEN\/panel|wspieramto\/panel|google[0-9a-f]+\.html|yandex_[0-9a-f]+\.html|bing[0-9a-f]+\.html/i;

const SKIP_EXACT = new Set([
  '/',
  '/index',
  '/indeks',
  '/404',
  '/500',
  '/offline',
  '/sw',
  '/szukaj',
  '/go',
  '/master',
  '/stream-scene',
  '/cctv24-worship',
  '/cctv24-worship-live',
  '/snadaniowa-live',
  '/zapolske-live',
  '/biblia-spiewana-live',
  '/biblia-spiewana-vertical',
  '/device_studio',
]);

function decodeHtml(s) {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMeta(html) {
  const titleM = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descM = html.match(/<meta\s+[^>]*name=["']description["'][^>]*content=["']([\s\S]*?)["']/i)
    || html.match(/<meta\s+[^>]*content=["']([\s\S]*?)["'][^>]*name=["']description["']/i);
  const canonM = html.match(/<link\s+[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)
    || html.match(/<link\s+[^>]*href=["']([^"']+)["'][^>]*rel=["']canonical["']/i);
  const noindex = /<meta\s+[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html);
  const isRefresh = /<meta\s+[^>]*http-equiv=["']refresh["']/i.test(html);
  const title = decodeHtml(titleM ? titleM[1] : '')
    .replace(/\s*[\|—–-]\s*(?:PolskieRadio\.cc|Christian Culture(?:\s*Radio)?|CCN News)\s*$/i, '')
    .trim();
  const description = decodeHtml(descM ? descM[1] : '').slice(0, 260);
  const canonical = canonM ? canonM[1].trim() : '';
  return { title, description, canonical, noindex, isRefresh };
}

function normUrl(u) {
  const s = String(u || '').trim().toLowerCase();
  return s
    .replace(/^https?:\/\/(www\.)?polskieradio\.cc/, '')
    .replace(/\.html$/, '')
    .replace(/\/index$/, '/')
    .replace(/\/+$/, '') || '/';
}

const existingUrls = new Set(catalog.items.map(i => normUrl(i.url)));

const scanTargets = [];
const seenRel = new Set();

function pushTarget(rel, url, category, type, tags, lang = 'pl') {
  const normRel = rel.replace(/\\/g, '/');
  if (seenRel.has(normRel)) return;
  if (PRIVATE_RE.test(normRel) || PRIVATE_RE.test(url)) return;
  if (SKIP_EXACT.has(normUrl(url))) return;
  const full = path.join(ROOT, normRel);
  if (!fs.existsSync(full)) return;
  seenRel.add(normRel);
  scanTargets.push({ rel: normRel, url, category, type, tags, lang });
}

// 1. Flagship hubs & ecosystem modules (top priority)
const CORE_HUBS = [
  ['ai/index.html', `${BASE}/ai/`, 'AI & Narzędzia', 'app', ['ai dla jezusa', 'ai', 'asystent biblijny', 'sztuczna inteligencja', 'szukaj', 'pomoc'], 'pl'],
  ['wiki/index.html', `${BASE}/wiki/`, 'Wiedza i encyklopedia', 'section', ['wiki', 'wiki culture', 'encyklopedia', 'encyklopedia biblijna', 'hasła', 'wiedza'], 'pl'],
  ['galeria-cytatow/index.html', `${BASE}/galeria-cytatow/`, 'Słowo Boże & Cytaty', 'section', ['galeria cytatów', 'cytaty', 'grafiki', 'cytaty biblijne', 'bcc', 'udostępnij'], 'pl'],
  ['cytat-dnia/index.html', `${BASE}/cytat-dnia/`, 'Słowo Boże & Cytaty', 'page', ['cytat dnia', 'cytat', 'inspiracja', 'słowo na dziś'], 'pl'],
  ['wiadomosci/index.html', `${BASE}/wiadomosci/`, 'CCN News', 'section', ['wiadomości', 'wiadomości audio', 'aktualności', 'news', 'ccn news'], 'pl'],
  ['lumi-kids/index.html', `${BASE}/lumi-kids/`, 'Dzieci & Rodzina', 'app', ['lumi kids', 'dzieci', 'bajki', 'rodzina', 'bezpieczne treści', 'aplikacja'], 'pl'],
  ['ogloszenia/index.html', `${BASE}/ogloszenia/`, 'Społeczność & Relacje', 'section', ['ogłoszenia', 'kupno', 'sprzedaż', 'oddam za darmo', 'tablica ogłoszeń', 'ogłoś to'], 'pl'],
  ['ogloszenia/en/index.html', `${BASE}/ogloszenia/en/`, 'Społeczność & Relacje', 'section', ['classifieds', 'announcements', 'community', 'free', 'buy sell'], 'en'],
  ['whitenet/index.html', `${BASE}/whitenet/`, 'Sieć & Społeczność', 'section', ['whitenet', 'bezpieczna sieć', 'chrześcijański internet', 'wspólnota'], 'pl'],
  ['whitenet/en/index.html', `${BASE}/whitenet/en/`, 'Sieć & Społeczność', 'section', ['whitenet', 'christian network', 'community'], 'en'],
  ['biblijni-wojownicy-modlitwy/index.html', `${BASE}/biblijni-wojownicy-modlitwy/`, 'Modlitwa & Wsparcie', 'section', ['biblijni wojownicy modlitwy', 'modlitwa', 'intencje', 'ściana modlitwy', 'wstawiennictwo'], 'pl'],
  ['biblia-audio-online/index.html', `${BASE}/biblia-audio-online/`, 'Biblia i formacja', 'app', ['biblia audio online', 'biblia audio', 'słuchaj biblii', 'mp3'], 'pl'],
  ['biblijne-uwielbienie/index.html', `${BASE}/biblijne-uwielbienie/`, 'Muzyka & Radio', 'section', ['biblijne uwielbienie', 'uwielbienie', 'worship', 'pieśni', 'śpiewnik'], 'pl'],
  ['spiewnik-biblijny/index.html', `${BASE}/spiewnik-biblijny/`, 'Muzyka & Radio', 'section', ['śpiewnik biblijny', 'śpiewnik', 'karaoke', 'pieśni', 'uwielbienie'], 'pl'],
  ['biblionerzy/index.html', `${BASE}/biblionerzy/`, 'Rozrywka & Gry', 'game', ['biblionerzy', 'quiz biblijny', 'gra biblijna', 'rozrywka'], 'pl'],
  ['rozrywka/biblionerzy/index.html', `${BASE}/rozrywka/biblionerzy/`, 'Rozrywka & Gry', 'game', ['biblionerzy', 'quiz', 'gra biblijna', 'rozrywka'], 'pl'],
  ['bozeporanki/index.html', `${BASE}/bozeporanki/`, 'Rozważania & Modlitwa', 'section', ['boże poranki', 'poranki', 'rozważania', 'rano', 'inspiracja'], 'pl'],
  ['dobrze-ze-jestes/index.html', `${BASE}/dobrze-ze-jestes/`, 'Rozważania & Modlitwa', 'section', ['dobrze że jesteś', 'dzj', 'rozważanie', 'codzienne rozważania'], 'pl'],
  ['komiksy/index.html', `${BASE}/komiksy/`, 'Rozrywka & Gry', 'section', ['komiksy', 'komiksy biblijne', 'dzieci', 'młodzież', 'czytaj'], 'pl'],
  ['kluby/index.html', `${BASE}/kluby/`, 'Społeczność & Relacje', 'section', ['kluby', 'kluby christian culture', 'grupy lokalne', 'wspólnota'], 'pl'],
  ['audioteka/index.html', `${BASE}/audioteka/`, 'Audio & Podcasty', 'section', ['audioteka', 'audiobooki', 'słuchowiska', 'audio', 'mp3'], 'pl'],
  ['organizer/2027/index.html', `${BASE}/organizer/2027/`, 'Narzędzia i misja', 'book', ['organizer 2027', 'bliżej boga 2027', 'kalendarz', 'planer', 'pdf'], 'pl'],
  ['wigilia/index.html', `${BASE}/wigilia/`, 'Dzieci & Rodzina', 'section', ['wigilia', 'święta', 'boże narodzenie', 'rodzina', 'tradycja'], 'pl'],
  ['survival/index.html', `${BASE}/survival/`, 'Poradniki & Życie', 'section', ['survival', 'przetrwanie', 'przygotowanie', 'kryzys', 'nadzieja'], 'pl'],
  ['motywacja/index.html', `${BASE}/motywacja/`, 'Rozważania & Modlitwa', 'section', ['motywacja', 'inspiracja', 'nadzieja', 'siła'], 'pl'],
  ['herbatka/index.html', `${BASE}/herbatka/`, 'Społeczność & Relacje', 'section', ['herbatka', 'spotkania', 'rozmowy', 'wspólnota'], 'pl'],
  ['niose-to/index.html', `${BASE}/niose-to/`, 'Misja & Wsparcie', 'section', ['niosę to', 'pomoc', 'wsparcie', 'dobroczynność'], 'pl'],
  ['newsletter/index.html', `${BASE}/newsletter/`, 'Narzędzia i misja', 'page', ['newsletter', 'subskrypcja', 'e-mail', 'codzienne inspiracje'], 'pl'],
  ['rozwiaz-problem/index.html', `${BASE}/rozwiaz-problem/`, 'Modlitwa & Wsparcie', 'section', ['rozwiąż problem', 'pomoc', 'kryzys', 'porada biblijna', 'nadzieja'], 'pl'],
  ['centrum-pomocy/index.html', `${BASE}/centrum-pomocy/`, 'Modlitwa & Wsparcie', 'section', ['centrum pomocy', 'pomoc', 'wsparcie', 'faq', 'kontakt'], 'pl'],
  ['help/index.html', `${BASE}/help/`, 'Modlitwa & Wsparcie', 'section', ['pomoc', 'help', 'wsparcie', 'faq'], 'pl'],
  ['agenda/index.html', `${BASE}/agenda/`, 'Misja & Wydarzenia', 'page', ['agenda', 'kalendarz', 'harmonogram', 'wydarzenia'], 'pl'],
  ['ankieta/index.html', `${BASE}/ankieta/`, 'Społeczność & Relacje', 'page', ['ankieta', 'opinia', 'głosowanie', 'społeczność'], 'pl'],
  ['kalendarz-misji/index.html', `${BASE}/kalendarz-misji/`, 'Misja & Wydarzenia', 'section', ['kalendarz misji', 'wydarzenia', 'misja', 'harmonogram'], 'pl'],
  ['kanaly/index.html', `${BASE}/kanaly/`, 'Muzyka & Radio', 'section', ['kanały', 'stacje', 'telewizja', 'radio', 'youtube'], 'pl'],
  ['katalog/index.html', `${BASE}/katalog/`, 'Narzędzia i misja', 'section', ['katalog', 'spis', 'wszystkie portale', 'ekosystem'], 'pl'],
  ['kids/index.html', `${BASE}/kids/`, 'Dzieci & Rodzina', 'section', ['kids', 'dzieci', 'lumi kids', 'bajki', 'biblia dla dzieci'], 'pl'],
  ['wspieramto/index.html', `${BASE}/wspieramto/`, 'Misja & Wsparcie', 'section', ['wspieram to', 'wsparcie', 'darowizna', 'misja', 'patron'], 'pl'],
  ['darowizna/index.html', `${BASE}/darowizna/`, 'Misja & Wsparcie', 'page', ['darowizna', 'wsparcie', 'fundacja', 'pomoc'], 'pl'],
  ['wesprzyj/index.html', `${BASE}/wesprzyj/`, 'Misja & Wsparcie', 'page', ['wesprzyj', 'wsparcie', 'darowizna', 'misja'], 'pl'],
  ['mecenas/index.html', `${BASE}/mecenas/`, 'Misja & Wsparcie', 'page', ['mecenas', 'mecenat', 'patron', 'wsparcie'], 'pl'],
  ['mecenat/index.html', `${BASE}/mecenat/`, 'Misja & Wsparcie', 'page', ['mecenat', 'mecenas', 'patron', 'wsparcie'], 'pl'],
  ['patron/index.html', `${BASE}/patron/`, 'Misja & Wsparcie', 'page', ['patron', 'patronat', 'wsparcie', 'misja'], 'pl'],
  ['patronat/index.html', `${BASE}/patronat/`, 'Misja & Wsparcie', 'page', ['patronat', 'patron', 'wsparcie', 'misja'], 'pl'],
  ['fundacja/en/index.html', `${BASE}/fundacja/en/`, 'Misja & Wsparcie', 'page', ['foundation', 'christian culture foundation', 'support', 'mission'], 'en'],
  ['pardon-tom-2/index.html', `${BASE}/pardon-tom-2/`, 'Książki', 'book', ['pardon tom 2', 'książka', 'powieść', 'ebook'], 'pl'],
  ['wincenty-sieja/index.html', `${BASE}/wincenty-sieja/`, 'Ludzie & Świadectwa', 'page', ['wincenty sieja', 'świadectwo', 'biografia', 'historia'], 'pl'],
  ['cc-worldwide/index.html', `${BASE}/cc-worldwide/`, 'Misja & Wydarzenia', 'section', ['cc worldwide', 'global', 'świat', 'misja'], 'en'],
  ['global-premium/index.html', `${BASE}/global-premium/`, 'Misja & Wydarzenia', 'page', ['global premium', 'christian culture global', 'international'], 'en'],
  ['wizytowka/index.html', `${BASE}/wizytowka/`, 'Narzędzia i misja', 'page', ['wizytówka', 'profil', 'christian culture'], 'pl'],
  ['mojeradio/index.html', `${BASE}/mojeradio/`, 'Muzyka & Radio', 'page', ['moje radio', 'radio', 'słuchaj', 'stacje'], 'pl'],
  ['vibe/index.html', `${BASE}/vibe/`, 'Muzyka & Radio', 'page', ['vibe', 'muzyka', 'stacja', 'christian culture'], 'pl'],
  ['sylwestrowa-samotnosc/index.html', `${BASE}/sylwestrowa-samotnosc/`, 'Książki', 'book', ['książka', 'sylwestrowa samotność', 'wioletta rogowska', 'ebook'], 'pl'],
  ['wiara-poza-scena/index.html', `${BASE}/wiara-poza-scena/`, 'Wiara poza sceną', 'section', ['wiara poza sceną', 'świadectwa', 'wywiady', 'artykuły', 'gwiazdy'], 'pl'],
  ['news/panstwa/index.html', `${BASE}/news/panstwa/`, 'CCN News', 'section', ['państwa', 'kraje', 'ccn news państwa', 'świat', 'brazylia', 'zambia', 'adwentyści', '210 krajów'], 'pl'],
  ['szabat/dzieci/index.html', `${BASE}/szabat/dzieci/`, 'Szabat & Wspólnota', 'section', ['szabat', 'dzieci', 'nienudnyszabat', 'szabatowi odkrywcy', 'zabawy', 'rodzina'], 'pl'],
  ['szabat/mlodziez/index.html', `${BASE}/szabat/mlodziez/`, 'Szabat & Wspólnota', 'section', ['szabat', 'młodzież', 'nienudnyszabat', 'szabatowa generacja', 'wyzwania'], 'pl'],
  ['szabat/rodzina/index.html', `${BASE}/szabat/rodzina/`, 'Szabat & Wspólnota', 'section', ['szabat', 'rodzina', 'nienudnyszabat', 'sobota', 'tradycja'], 'pl'],
  ['szabat/nienudnyszabat/index.html', `${BASE}/szabat/nienudnyszabat/`, 'Szabat & Wspólnota', 'section', ['nienudnyszabat', '#nienudnyszabat', 'szabat', '52 pomysły', 'plakat', 'generator'], 'pl'],
  ['szabat/dolacz/index.html', `${BASE}/szabat/dolacz/`, 'Szabat & Wspólnota', 'page', ['nienudnyszabat', 'dołącz', 'szabat', 'formularz', 'wspólnota', 'ja się nie nudzę'], 'pl'],
  ['szabat/spolecznosc/index.html', `${BASE}/szabat/spolecznosc/`, 'Szabat & Wspólnota', 'section', ['nienudnyszabat', 'społeczność', 'szabatowa lista radości', 'wspólnoty', 'zbory'], 'pl'],
  ['szabat/mapa/index.html', `${BASE}/szabat/mapa/`, 'Szabat & Wspólnota', 'section', ['nienudnyszabat', 'mapa', 'szabatowa mapa radości', 'polska', 'europa', 'świat', 'globus 3d'], 'pl'],
  ['szabat/wydarzenia/index.html', `${BASE}/szabat/wydarzenia/`, 'Szabat & Wspólnota', 'section', ['nienudnyszabat', 'wydarzenia', 'kalendarz szabatowy', 'spotkania'], 'pl'],
  ['szabat/regulamin/index.html', `${BASE}/szabat/regulamin/`, 'Szabat & Wspólnota', 'page', ['nienudnyszabat', 'regulamin', 'zasady', 'szabat'], 'pl'],
  ['szabat/prywatnosc/index.html', `${BASE}/szabat/prywatnosc/`, 'Szabat & Wspólnota', 'page', ['nienudnyszabat', 'prywatność', 'rodo', 'dane osobowe', 'szabat'], 'pl'],
];
for (const [rel, url, category, type, tags, lang] of CORE_HUBS) {
  pushTarget(rel, url, category, type, tags, lang);
}

// 2. Biblical Heroes standalone pages
const HERO_SLUGS = [
  'abraham','daniel','dawid','eliasz','estera','gedeon','hiob','izaak','jakub',
  'jezus-chrystus','jozef','jozue','judasz','maria-magdalena','mojzesz','ozeasz',
  'pawel','piotr','rachab','rut','salomon','samson'
];
for (const slug of HERO_SLUGS) {
  pushTarget(`${slug}/index.html`, `${BASE}/${slug}/`, 'Bohaterowie Wiary', 'page', ['bohaterowie wiary', slug.replace(/-/g, ' '), 'biblia', 'postać biblijna']);
}

// 3. International language portals & localized city news
const LANG_HUBS = [
  ['en/index.html', `${BASE}/en/`, 'Global CC', 'section', ['english', 'christian culture', 'global', 'radio'], 'en'],
  ['de/index.html', `${BASE}/de/`, 'Global CC', 'section', ['deutsch', 'german', 'christian culture', 'global'], 'de'],
  ['de/news/berlin/index.html', `${BASE}/de/news/berlin/`, 'CCN News', 'page', ['berlin', 'nachrichten', 'ccn news', 'deutsch'], 'de'],
  ['fr/index.html', `${BASE}/fr/`, 'Global CC', 'section', ['français', 'french', 'christian culture', 'global'], 'fr'],
  ['fr/news/bruxelles/index.html', `${BASE}/fr/news/bruxelles/`, 'CCN News', 'page', ['bruxelles', 'actualités', 'ccn news', 'français'], 'fr'],
  ['nl/news/amsterdam/index.html', `${BASE}/nl/news/amsterdam/`, 'CCN News', 'page', ['amsterdam', 'nieuws', 'ccn news', 'nederlands'], 'nl'],
  ['nl/news/dilbeek/index.html', `${BASE}/nl/news/dilbeek/`, 'CCN News', 'page', ['dilbeek', 'nieuws', 'ccn news', 'nederlands'], 'nl'],
  ['no/news/oslo/index.html', `${BASE}/no/news/oslo/`, 'CCN News', 'page', ['oslo', 'nyheter', 'ccn news', 'norsk'], 'no'],
  ['en/news/chicago/index.html', `${BASE}/en/news/chicago/`, 'CCN News', 'page', ['chicago', 'news', 'ccn news', 'english'], 'en'],
  ['en/news/dublin/index.html', `${BASE}/en/news/dublin/`, 'CCN News', 'page', ['dublin', 'news', 'ccn news', 'english'], 'en'],
  ['en/news/london/index.html', `${BASE}/en/news/london/`, 'CCN News', 'page', ['london', 'news', 'ccn news', 'english'], 'en'],
  ['en/news/new-york/index.html', `${BASE}/en/news/new-york/`, 'CCN News', 'page', ['new york', 'news', 'ccn news', 'english'], 'en'],
  ['en/news/toronto/index.html', `${BASE}/en/news/toronto/`, 'CCN News', 'page', ['toronto', 'news', 'ccn news', 'english'], 'en'],
];
for (const [rel, url, category, type, tags, lang] of LANG_HUBS) {
  pushTarget(rel, url, category, type, tags, lang);
}
for (const code of ['ar','bn','es','hi','id','pt','ru','sw','uk','ur','zh']) {
  pushTarget(`${code}/index.html`, `${BASE}/${code}/`, 'Global CC', 'section', ['global', 'christian culture', code, 'international'], code);
}

// 4. Dynamic discovery: /wiara-poza-scena/*/index.html
const wpsRoot = path.join(ROOT, 'wiara-poza-scena');
if (fs.existsSync(wpsRoot)) {
  for (const ent of fs.readdirSync(wpsRoot, { withFileTypes: true })) {
    if (!ent.isDirectory() || ent.name === 'grafiki') continue;
    pushTarget(`wiara-poza-scena/${ent.name}/index.html`, `${BASE}/wiara-poza-scena/${ent.name}/`, 'Wiara poza sceną', 'page', ['wiara poza sceną', ent.name.replace(/-/g, ' '), 'świadectwo', 'artykuł']);
  }
}

// 5. Dynamic discovery: city hubs in /news/*/index.html
const CITY_SLUGS = [
  'amsterdam','berlin','bruksela','chicago','dilbeek','dublin','londyn','nowy-jork','oslo','podkowa-lesna','toronto','zakopane',
  'warszawa','krakow','lodz','wroclaw','poznan','gdansk','szczecin','bydgoszcz','lublin','bialystok','katowice','gdynia',
  'czestochowa','radom','torun','kielce','rzeszow','olsztyn','opole','zielona-gora','gorzow-wielkopolski','ostrowiec-swietokrzyski','stalowa-wola'
];
for (const slug of CITY_SLUGS) {
  pushTarget(`news/${slug}/index.html`, `${BASE}/news/${slug}/`, 'CCN News', 'page', ['ccn news', 'wiadomości lokalne', slug.replace(/-/g, ' '), 'miasto']);
}

// 5b. Dynamic discovery: country hubs in /news/panstwa/*/index.html
const panstwaRoot = path.join(ROOT, 'news', 'panstwa');
if (fs.existsSync(panstwaRoot)) {
  for (const ent of fs.readdirSync(panstwaRoot, { withFileTypes: true })) {
    if (!ent.isDirectory()) continue;
    pushTarget(`news/panstwa/${ent.name}/index.html`, `${BASE}/news/panstwa/${ent.name}/`, 'CCN News', 'page', ['ccn news', 'państwa', ent.name.replace(/-/g, ' '), 'kraj', 'świat']);
  }
}

// 6. Dynamic discovery: clean-URL articles in thematic portals (only <slug>/index.html to prevent duplicates!)
const ARTICLE_DIRS = [
  ['wiadomosci', 'CCN News'],
  ['nauka', 'Nauka i wiara'],
  ['prawo', 'Prawo i etyka'],
  ['apologetyka', 'Apologetyka'],
  ['historia', 'Historia i Biblia'],
  ['biologia', 'Biologia i stworzenie'],
  ['edukacja', 'Edukacja'],
  ['misje', 'Misja & Wydarzenia'],
  ['swiadectwa', 'Ludzie & Świadectwa'],
  ['biblioteka', 'Biblioteka CC'],
  ['news', 'CCN News'],
];
for (const [dir, category] of ARTICLE_DIRS) {
  const dirPath = path.join(ROOT, dir);
  if (!fs.existsSync(dirPath)) continue;
  for (const ent of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (!ent.isDirectory()) continue;
    const rel = `${dir}/${ent.name}/index.html`;
    if (!fs.existsSync(path.join(ROOT, rel))) continue;
    pushTarget(rel, `${BASE}/${dir}/${ent.name}/`, category, 'article', [dir, category.toLowerCase(), ent.name.replace(/-/g, ' ')]);
  }
}

// 7. Dynamic discovery: 66-book Biblia Christian Culture hubs
const bccRoot = path.join(ROOT, 'biblia-christian-culture');
if (fs.existsSync(bccRoot)) {
  for (const ent of fs.readdirSync(bccRoot, { withFileTypes: true })) {
    if (!ent.isDirectory()) continue;
    const rel = `biblia-christian-culture/${ent.name}/index.html`;
    if (!fs.existsSync(path.join(ROOT, rel))) continue;
    pushTarget(rel, `${BASE}/biblia-christian-culture/${ent.name}/`, 'Biblia Christian Culture', 'bible-book', ['biblia christian culture', 'bcc', ent.name.replace(/-/g, ' '), 'księga biblijna']);
  }
}

// 8. Universal discovery: ALL current & future Git-tracked public HTML pages
const DIR_CATEGORY_MAP = {
  'biblia-christian-culture': ['Biblia Christian Culture', 'bible-chapter', 'pl'],
  'organizer': ['Organizer 2027', 'page', 'pl'],
  'news': ['CCN News', 'article', 'pl'],
  'cytaty': ['Słowo Boże & Cytaty', 'quote', 'pl'],
  'kursy': ['Kursy i formacja', 'course', 'pl'],
  'akademia': ['Biblia i formacja', 'course', 'pl'],
  'en': ['Global CC', 'page', 'en'],
  'de': ['Global CC', 'page', 'de'],
  'fr': ['Global CC', 'page', 'fr'],
  'nl': ['Global CC', 'page', 'nl'],
  'no': ['Global CC', 'page', 'no'],
  'es': ['Global CC', 'page', 'es'],
  'pt': ['Global CC', 'page', 'pt'],
  'ru': ['Global CC', 'page', 'ru'],
  'uk': ['Global CC', 'page', 'uk'],
  'ar': ['Global CC', 'page', 'ar'],
  'hi': ['Global CC', 'page', 'hi'],
  'id': ['Global CC', 'page', 'id'],
  'sw': ['Global CC', 'page', 'sw'],
  'ur': ['Global CC', 'page', 'ur'],
  'zh': ['Global CC', 'page', 'zh'],
  'bn': ['Global CC', 'page', 'bn'],
  'si': ['Global CC', 'page', 'si'],
  'global': ['Global CC', 'page', 'en'],
  'słowoposłowie': ['Słowo Boże & Cytaty', 'article', 'pl'],
  'slowoposlowie': ['Słowo Boże & Cytaty', 'article', 'pl'],
  'biblioteka': ['Biblioteka CC', 'article', 'pl'],
  'biblioteka-pionierow': ['Biblioteka Pionierów', 'book', 'pl'],
  'historia': ['Historia i Biblia', 'article', 'pl'],
  'wioletta': ['Książki', 'book', 'pl'],
  'prawo': ['Prawo i etyka', 'article', 'pl'],
  'finanse': ['Finanse i służba', 'article', 'pl'],
  'swiadectwa': ['Ludzie & Świadectwa', 'article', 'pl'],
  'nauka': ['Nauka i wiara', 'article', 'pl'],
  'aplikacje': ['Aplikacje', 'app', 'pl'],
  'biblia': ['Biblia i formacja', 'page', 'pl'],
  'szabat': ['Szabat & Wspólnota', 'page', 'pl'],
  'music': ['Muzyka & Radio', 'audio', 'pl'],
  'spiritualsounds': ['Muzyka & Radio', 'audio', 'en'],
  'badz-blisko': ['Społeczność & Relacje', 'page', 'pl'],
  'rodzina': ['Dzieci & Rodzina', 'page', 'pl'],
  'spoleczenstwo': ['Społeczność & Relacje', 'page', 'pl'],
  'apologetyka': ['Apologetyka', 'article', 'pl'],
  'pomogebomoge': ['Misja & Wsparcie', 'page', 'pl'],
  'fundacja': ['Misja & Wsparcie', 'page', 'pl'],
  'wspieramto': ['Misja & Wsparcie', 'page', 'pl'],
  '40dm': ['Modlitwa & Wsparcie', 'page', 'pl'],
  'technologie': ['AI & Narzędzia', 'article', 'pl'],
  'topten': ['Muzyka & Radio', 'page', 'pl'],
  'lumi-kids': ['Dzieci & Rodzina', 'app', 'pl'],
  'ogloszenia': ['Społeczność & Relacje', 'page', 'pl'],
  'rozrywka': ['Rozrywka & Gry', 'game', 'pl'],
  'sklep': ['Sklep CC', 'page', 'pl'],
  'whitenet': ['Sieć & Społeczność', 'page', 'pl'],
  'wiadomosci': ['CCN News', 'article', 'pl'],
  'wiara-poza-scena': ['Wiara poza sceną', 'article', 'pl'],
  'arkoffire': ['Muzyka & Radio', 'page', 'en'],
  'welch': ['Muzyka & Radio', 'page', 'en'],
  'sba': ['Biblia i formacja', 'page', 'pl'],
  'misje': ['Misja & Wydarzenia', 'page', 'pl'],
  'edukacja': ['Edukacja', 'article', 'pl'],
  'biologia': ['Biologia i stworzenie', 'article', 'pl'],
  'em': ['Ekosystem CC', 'page', 'pl'],
};

function relToPublicUrl(rel) {
  const clean = rel.replace(/\\/g, '/').replace(/^\/+/, '');
  if (clean.toLowerCase() === 'index.html') return `${BASE}/`;
  if (/\/index\.html$/i.test(clean)) {
    return `${BASE}/${clean.replace(/\/index\.html$/i, '')}/`;
  }
  return `${BASE}/${clean.replace(/\.html$/i, '')}`;
}

function classifyRel(rel) {
  const parts = rel.split('/');
  if (parts.length <= 1) return ['Ekosystem CC', 'page', 'pl'];
  const top = parts[0].toLowerCase();
  const mapped = DIR_CATEGORY_MAP[top];
  if (mapped) {
    if (top === 'biblia-christian-culture' && parts.length === 2) {
      return ['Biblia Christian Culture', 'bible-book', 'pl'];
    }
    return mapped;
  }
  return ['Ekosystem CC', 'page', 'pl'];
}

function buildCompactTags(rel, category) {
  const parts = rel.replace(/\/index\.html$/i, '').replace(/\.html$/i, '').split('/');
  const out = [];
  for (const p of parts) {
    const t = p.replace(/[-_]+/g, ' ').trim().toLowerCase();
    if (t && t.length >= 2 && t !== 'tekst' && t !== 'index' && !out.includes(t)) {
      out.push(t);
    }
  }
  if (out.length === 0 && category) out.push(category.toLowerCase());
  return out.slice(0, 4);
}

const trackedHtml = execFileSync('git', ['ls-files', '-z', '*.html'], {
  cwd: ROOT,
  encoding: 'utf8',
  windowsHide: true,
  maxBuffer: 32 * 1024 * 1024,
}).split('\0').filter(Boolean);

// Prefer */index.html over flat *.html when both map to the same canonical URL
trackedHtml.sort((a, b) => {
  const ai = /\/index\.html$/i.test(a) ? 0 : 1;
  const bi = /\/index\.html$/i.test(b) ? 0 : 1;
  if (ai !== bi) return ai - bi;
  return a.localeCompare(b);
});

for (const rawRel of trackedHtml) {
  const rel = rawRel.replace(/\\/g, '/');
  if (!isPublicFile(rel)) continue;
  if (PRIVATE_RE.test(rel)) continue;
  const url = relToPublicUrl(rel);
  if (PRIVATE_RE.test(url)) continue;
  if (SKIP_EXACT.has(normUrl(url))) continue;
  const [category, type, lang] = classifyRel(rel);
  pushTarget(rel, url, category, type, buildCompactTags(rel, category), lang);
}

let added = 0;
let skippedNoindex = 0;
let skippedRefresh = 0;
let skippedEmpty = 0;
const addedByCat = {};
const addedList = [];

for (const t of scanTargets) {
  if (PRIVATE_RE.test(t.rel) || PRIVATE_RE.test(t.url)) continue;
  const key = normUrl(t.url);
  if (existingUrls.has(key)) continue;
  const full = path.join(ROOT, t.rel);
  if (!fs.existsSync(full)) continue;
  const html = fs.readFileSync(full, 'utf8');
  const { title, description, noindex, isRefresh } = extractMeta(html);
  if (noindex) { skippedNoindex++; continue; }
  if (isRefresh) { skippedRefresh++; continue; }
  if (!title) { skippedEmpty++; continue; }

  const shortDesc = description && description !== title
    ? (description.length > 150 ? description.slice(0, 147).trimEnd() + '…' : description)
    : '';
  const entry = {
    title,
    category: t.category,
    url: t.url,
    tags: Array.from(new Set(t.tags)),
    type: t.type,
    lang: t.lang
  };
  if (shortDesc) entry.description = shortDesc;

  catalog.items.push(entry);
  existingUrls.add(key);
  added++;
  addedByCat[t.category] = (addedByCat[t.category] || 0) + 1;
  addedList.push(`${t.url} — ${title}`);
}

console.log(`Scan complete: totalItems=${catalog.items.length}, added=${added}, skippedNoindex=${skippedNoindex}, skippedRefresh=${skippedRefresh}, skippedEmpty=${skippedEmpty}`);
if (added > 0) {
  console.log('By category:');
  for (const [k, v] of Object.entries(addedByCat).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${k}: +${v}`);
  }
  console.log(`Sample (first 25 of ${addedList.length}):`);
  for (const line of addedList.slice(0, 25)) console.log('  +', line);
  catalog.totalItems = catalog.items.length;
  catalog.updatedAt = new Date().toISOString();
  const payload = JSON.stringify(catalog) + '\n';
  console.log(`Serialized compact size: ${(Buffer.byteLength(payload, 'utf8') / 1024 / 1024).toFixed(2)} MB`);
  if (!DRY) {
    fs.writeFileSync(catalogPath, payload, 'utf8');
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'sync-search-index.mjs'), '--sync'], { stdio: 'inherit' });
  }
} else {
  console.log('Catalog already up to date (0 new entries).');
  if (!DRY) {
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'sync-search-index.mjs'), '--sync'], { stdio: 'inherit' });
  }
}
