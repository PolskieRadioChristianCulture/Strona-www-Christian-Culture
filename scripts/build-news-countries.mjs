#!/usr/bin/env node
/**
 * Generator portalu /news/panstwa/ oraz indywidualnych stron krajów (wzorzec /news/miasto).
 * Dane statystyczne: raporty Generalnej Konferencji ADS, atlas Adventist World 2025.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'news', 'panstwa');
const DATA_PATH = path.join(ROOT, 'data', 'news-countries.json');

const esc = s => String(s ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const GLOBAL_STATS = {
  totalCountriesLabel: '210+',
  totalMembersLabel: '~24,4 mln',
  asOf: 'koniec 2025 r.',
  divisions: [
    { name: 'Afryka Wschodnio-Centralna', members: 'ok. 6,0 mln' },
    { name: 'Afryka Południowa', members: 'ok. 4,5 mln' },
    { name: 'Ameryka Środkowa i Karaiby', members: 'ok. 3,7 mln' },
    { name: 'Ameryka Południowa', members: 'ok. 2,7 mln' }
  ]
};

// Top 20 flagship countries + Poland (full dedicated pages)
const FLAGSHIP_COUNTRIES = [
  { rank: 1, slug: 'brazylia', name: 'Brazylia', loc: 'Brazylii', gen: 'Brazylii', iso: 'BR', tier: 'top20', region: 'Ameryka Południowa', members: 'ponad 1,7 mln', languages: 'portugalski', langRoute: '/pt/', tz: 'America/Sao_Paulo', lat: -15.7939, lon: -47.8828, capital: 'Brasília', note: 'Niekwestionowany lider świata pod względem liczby ochrzczonych członków ADS.' },
  { rank: 2, slug: 'zambia', name: 'Zambia', loc: 'Zambii', gen: 'Zambii', iso: 'ZM', tier: 'top20', region: 'Afryka', members: 'ponad 1,3 mln', languages: 'angielski, lokalne', langRoute: '/en/', tz: 'Africa/Lusaka', lat: -15.3875, lon: 28.3228, capital: 'Lusaka', note: 'Dynamicznie rozwijająca się społeczność adwentystyczna w Afryce Południowej.' },
  { rank: 3, slug: 'stany-zjednoczone', name: 'Stany Zjednoczone', loc: 'Stanach Zjednoczonych', gen: 'Stanów Zjednoczonych', iso: 'US', tier: 'top20', region: 'Ameryka Północna', members: 'ok. 1,2–1,3 mln', languages: 'angielski, hiszpański', langRoute: '/en/', tz: 'America/New_York', lat: 38.9072, lon: -77.0369, capital: 'Waszyngton', note: 'Jedna z największych populacji na świecie, z silnymi zborami angielsko- i hiszpańskojęzycznymi.' },
  { rank: 4, slug: 'indie', name: 'Indie', loc: 'Indiach', gen: 'Indii', iso: 'IN', tier: 'top20', region: 'Azja', members: 'ok. 1,1–1,2 mln', languages: 'angielski, hindi, języki regionalne', langRoute: '/hi/', tz: 'Asia/Kolkata', lat: 28.6139, lon: 77.2090, capital: 'Nowe Delhi', note: 'Ogromna różnorodność językowa i dynamiczny rozwój placówek edukacyjnych i medycznych.' },
  { rank: 5, slug: 'filipiny', name: 'Filipiny', loc: 'Filipinach', gen: 'Filipin', iso: 'PH', tier: 'top20', region: 'Azja', members: 'ponad 1,1 mln', languages: 'angielski, tagalski/filipiński', langRoute: '/en/', tz: 'Asia/Manila', lat: 14.5995, lon: 120.9842, capital: 'Manila', note: 'Silne centrum misyjne, medialne i edukacyjne w Azji Południowo-Wschodniej.' },
  { rank: 6, slug: 'kenia', name: 'Kenia', loc: 'Kenii', gen: 'Kenii', iso: 'KE', tier: 'top20', region: 'Afryka', members: 'ok. 1,0–1,1 mln', languages: 'suahili, angielski', langRoute: '/sw/', tz: 'Africa/Nairobi', lat: -1.2921, lon: 36.8219, capital: 'Nairobi', note: 'Kluczowe centrum Afryki Wschodnio-Centralnej z językiem suahili i angielskim.' },
  { rank: 7, slug: 'zimbabwe', name: 'Zimbabwe', loc: 'Zimbabwe', gen: 'Zimbabwe', iso: 'ZW', tier: 'top20', region: 'Afryka', members: 'ponad 900 tys.', languages: 'angielski, shona, ndebele', langRoute: '/en/', tz: 'Africa/Harare', lat: -17.8252, lon: 31.0335, capital: 'Harare', note: 'Jedna z największych i najprężniejszych wspólnot w Afryce Południowej.' },
  { rank: 8, slug: 'rwanda', name: 'Rwanda', loc: 'Rwandzie', gen: 'Rwandy', iso: 'RW', tier: 'top20', region: 'Afryka', members: 'ponad 900 tys.', languages: 'kinyarwanda, francuski, angielski', langRoute: '/fr/', tz: 'Africa/Kigali', lat: -1.9441, lon: 30.0619, capital: 'Kigali', note: 'Wyjątkowo wysoki udział społeczny i aktywna sieć lokalnych zborów.' },
  { rank: 9, slug: 'demokratyczna-republika-konga', name: 'Demokratyczna Republika Konga', loc: 'Demokratycznej Republice Konga', gen: 'Demokratycznej Republiki Konga', iso: 'CD', tier: 'top20', region: 'Afryka', members: 'ponad 800 tys.', languages: 'francuski, suahili, lingala', langRoute: '/fr/', tz: 'Africa/Kinshasa', lat: -4.4419, lon: 15.2663, capital: 'Kinszasa', note: 'Rozległa sieć wspólnot posługujących się językiem francuskim, suahili i lingala.' },
  { rank: 10, slug: 'meksyk', name: 'Meksyk', loc: 'Meksyku', gen: 'Meksyku', iso: 'MX', tier: 'top20', region: 'Ameryka Środkowa i Karaiby', members: 'ponad 800 tys.', languages: 'hiszpański', langRoute: '/es/', tz: 'America/Mexico_City', lat: 19.4326, lon: -99.1332, capital: 'Meksyk', note: 'Największy hiszpańskojęzyczny kraj pod względem liczby wiernych ADS.' },
  { rank: 11, slug: 'peru', name: 'Peru', loc: 'Peru', gen: 'Peru', iso: 'PE', tier: 'top20', region: 'Ameryka Południowa', members: 'ponad 750 tys.', languages: 'hiszpański', langRoute: '/es/', tz: 'America/Lima', lat: -12.0464, lon: -77.0428, capital: 'Lima', note: 'Silna obecność misyjna od wybrzeża Pacyfiku po Andy i Amazonię.' },
  { rank: 12, slug: 'tanzania', name: 'Tanzania', loc: 'Tanzanii', gen: 'Tanzanii', iso: 'TZ', tier: 'top20', region: 'Afryka', members: 'ponad 700 tys.', languages: 'suahili, angielski', langRoute: '/sw/', tz: 'Africa/Dar_es_Salaam', lat: -6.7924, lon: 39.2083, capital: 'Dodoma / Dar es Salaam', note: 'Dynamiczny wzrost zborów, szkół i inicjatyw w języku suahili.' },
  { rank: 13, slug: 'malawi', name: 'Malawi', loc: 'Malawi', gen: 'Malawi', iso: 'MW', tier: 'top20', region: 'Afryka', members: 'ponad 600 tys.', languages: 'angielski, chichewa', langRoute: '/en/', tz: 'Africa/Blantyre', lat: -13.9626, lon: 33.7741, capital: 'Lilongwe', note: 'Szeroka sieć parafii, szpitali i szkół w Afryce Południowej.' },
  { rank: 14, slug: 'angola', name: 'Angola', loc: 'Angoli', gen: 'Angoli', iso: 'AO', tier: 'top20', region: 'Afryka', members: 'ponad 500 tys.', languages: 'portugalski', langRoute: '/pt/', tz: 'Africa/Luanda', lat: -8.8390, lon: 13.2894, capital: 'Luanda', note: 'Jeden z filarów portugalskojęzycznego świata adwentystycznego.' },
  { rank: 15, slug: 'chiny', name: 'Chiny', loc: 'Chinach', gen: 'Chin', iso: 'CN', tier: 'top20', region: 'Azja', members: 'ok. 488 tys. (Unia Chińska)', languages: 'chiński', langRoute: '/zh/', tz: 'Asia/Shanghai', lat: 39.9042, lon: 116.4074, capital: 'Pekin', note: 'Oficjalnie raportowana populacja w Unii Chińskiej.' },
  { rank: 16, slug: 'mozambik', name: 'Mozambik', loc: 'Mozambiku', gen: 'Mozambiku', iso: 'MZ', tier: 'top20', region: 'Afryka', members: 'ponad 400 tys.', languages: 'portugalski', langRoute: '/pt/', tz: 'Africa/Maputo', lat: -25.9692, lon: 32.5732, capital: 'Maputo', note: 'Wraz z Brazylią i Angolą tworzy bazę ponad 2,6 mln wiernych portugalskojęzycznych.' },
  { rank: 17, slug: 'ghana', name: 'Ghana', loc: 'Ghanie', gen: 'Ghany', iso: 'GH', tier: 'top20', region: 'Afryka', members: 'ponad 350 tys.', languages: 'angielski, lokalne', langRoute: '/en/', tz: 'Africa/Accra', lat: 5.6037, lon: -0.1870, capital: 'Akra', note: 'Kluczowy ośrodek edukacyjny i społeczny w Afryce Zachodniej.' },
  { rank: 18, slug: 'papua-nowa-gwinea', name: 'Papua-Nowa Gwinea', loc: 'Papui-Nowej Gwinei', gen: 'Papui-Nowej Gwinei', iso: 'PG', tier: 'top20', region: 'Oceania', members: 'ponad 350 tys.', languages: 'tok pisin, angielski', langRoute: '/en/', tz: 'Pacific/Port_Moresby', lat: -9.4438, lon: 147.1803, capital: 'Port Moresby', note: 'Największa populacja adwentystyczna w Oceanii.' },
  { rank: 19, slug: 'haiti', name: 'Haiti', loc: 'Haiti', gen: 'Haiti', iso: 'HT', tier: 'top20', region: 'Ameryka Środkowa i Karaiby', members: 'ponad 350 tys.', languages: 'kreolski haitański, francuski', langRoute: '/fr/', tz: 'America/Port-au-Prince', lat: 18.5944, lon: -72.3074, capital: 'Port-au-Prince', note: 'Bardzo aktywna wspólnota na Karaibach z silną służbą pomocową.' },
  { rank: 20, slug: 'kolumbia', name: 'Kolumbia', loc: 'Kolumbii', gen: 'Kolumbii', iso: 'CO', tier: 'top20', region: 'Ameryka Południowa', members: 'ponad 300 tys.', languages: 'hiszpański', langRoute: '/es/', tz: 'America/Bogota', lat: 4.7110, lon: -74.0721, capital: 'Bogota', note: 'Dynamiczne zbory miejskie i wiejskie w regionie hiszpańskojęzycznym.' },
  { rank: 79, slug: 'polska', name: 'Polska', loc: 'Polsce', gen: 'Polski', iso: 'PL', tier: 'small', region: 'Europa', members: 'ok. 5,7 tys.', languages: 'polski', langRoute: '/', tz: 'Europe/Warsaw', lat: 52.2297, lon: 21.0122, capital: 'Warszawa', note: 'Serce misji Christian Culture i 23 lokalnych wydań miast /news/miasto.' }
];

// Additional countries ranked 21–78 + listed under <10k
const OTHER_COUNTRIES = [
  // Medium (21–50: ~250k to 50k)
  [21, 'Nigeria', 'Afryka', 'medium', 'angielski'],
  [22, 'Dominikana', 'Ameryka Środkowa i Karaiby', 'medium', 'hiszpański'],
  [23, 'Jamajka', 'Ameryka Środkowa i Karaiby', 'medium', 'angielski', '1 adwentysta na 8 mieszkańców'],
  [24, 'Indonezja', 'Azja', 'medium', 'indonezyjski'],
  [25, 'Korea Południowa', 'Azja', 'medium', 'koreański'],
  [26, 'Gwatemala', 'Ameryka Środkowa i Karaiby', 'medium', 'hiszpański'],
  [27, 'Honduras', 'Ameryka Środkowa i Karaiby', 'medium', 'hiszpański'],
  [28, 'Uganda', 'Afryka', 'medium', 'angielski, suahili'],
  [29, 'Boliwia', 'Ameryka Południowa', 'medium', 'hiszpański'],
  [30, 'Etiopia', 'Afryka', 'medium', 'amharski, angielski'],
  [31, 'Wenezuela', 'Ameryka Południowa', 'medium', 'hiszpański'],
  [32, 'Salwador', 'Ameryka Środkowa i Karaiby', 'medium', 'hiszpański'],
  [33, 'Chile', 'Ameryka Południowa', 'medium', 'hiszpański'],
  [34, 'Kamerun', 'Afryka', 'medium', 'francuski, angielski'],
  [35, 'Argentyna', 'Ameryka Południowa', 'medium', 'hiszpański'],
  [36, 'Madagaskar', 'Afryka', 'medium', 'malgaski, francuski'],
  [37, 'Burundi', 'Afryka', 'medium', 'kirundi, francuski'],
  [38, 'Republika Południowej Afryki', 'Afryka', 'medium', 'angielski, lokalne'],
  [39, 'Rumunia', 'Europa', 'medium', 'rumuński', 'największa populacja w Europie'],
  [40, 'Trynidad i Tobago', 'Ameryka Środkowa i Karaiby', 'medium', 'angielski'],
  [41, 'Ukraina', 'Europa', 'medium', 'ukraiński'],
  [42, 'Rosja', 'Europa', 'medium', 'rosyjski'],
  [43, 'Nikaragua', 'Ameryka Środkowa i Karaiby', 'medium', 'hiszpański'],
  [44, 'Panama', 'Ameryka Środkowa i Karaiby', 'medium', 'hiszpański'],
  [45, 'Kanada', 'Ameryka Północna', 'medium', 'angielski, francuski'],
  [46, 'Ekwador', 'Ameryka Południowa', 'medium', 'hiszpański'],
  [47, 'Australia', 'Oceania', 'medium', 'angielski'],
  [48, 'Gujana', 'Ameryka Południowa', 'medium', 'angielski'],
  [49, 'Kostaryka', 'Ameryka Środkowa i Karaiby', 'medium', 'hiszpański'],
  [50, 'Malezja', 'Azja', 'medium', 'malajski, angielski'],
  // Smaller (51–78: ~45k to 10k)
  [51, 'Niemcy', 'Europa', 'smaller', 'niemiecki', 'ok. 35–36 tys.'],
  [52, 'Portoryko', 'Ameryka Środkowa i Karaiby', 'smaller', 'hiszpański, angielski'],
  [53, 'Wyspy Salomona', 'Oceania', 'smaller', 'angielski, pijin'],
  [54, 'Belize', 'Ameryka Środkowa i Karaiby', 'smaller', 'angielski', '1 na 8 mieszkańców'],
  [55, 'Botswana', 'Afryka', 'smaller', 'angielski, setswana'],
  [56, 'Fidżi', 'Oceania', 'smaller', 'angielski, fidżyjski'],
  [57, 'Kuba', 'Ameryka Środkowa i Karaiby', 'smaller', 'hiszpański'],
  [58, 'Mjanma (Birma)', 'Azja', 'smaller', 'birmański'],
  [59, 'Wielka Brytania', 'Europa', 'smaller', 'angielski'],
  [60, 'Bangladesz', 'Azja', 'smaller', 'bengalski'],
  [61, 'Liberia', 'Afryka', 'smaller', 'angielski'],
  [62, 'Barbados', 'Ameryka Środkowa i Karaiby', 'smaller', 'angielski'],
  [63, 'Vanuatu', 'Oceania', 'smaller', 'bislama, angielski, francuski'],
  [64, 'Namibia', 'Afryka', 'smaller', 'angielski, lokalne'],
  [65, 'Sierra Leone', 'Afryka', 'smaller', 'angielski'],
  [66, 'Japonia', 'Azja', 'smaller', 'japoński'],
  [67, 'Saint Lucia', 'Ameryka Środkowa i Karaiby', 'smaller', 'angielski'],
  [68, 'Martynika', 'Ameryka Środkowa i Karaiby', 'smaller', 'francuski'],
  [69, 'Bahamy', 'Ameryka Środkowa i Karaiby', 'smaller', 'angielski'],
  [70, 'Paragwaj', 'Ameryka Południowa', 'smaller', 'hiszpański, guarani'],
  [71, 'Saint Vincent i Grenadyny', 'Ameryka Środkowa i Karaiby', 'smaller', 'angielski'],
  [72, 'Sudan / Sudan Południowy', 'Afryka', 'smaller', 'arabski, angielski'],
  [73, 'Mołdawia', 'Europa', 'smaller', 'rumuński'],
  [74, 'Nowa Zelandia', 'Oceania', 'smaller', 'angielski'],
  [75, 'Gwadelupa', 'Ameryka Środkowa i Karaiby', 'smaller', 'francuski'],
  [76, 'Hiszpania', 'Europa', 'smaller', 'hiszpański'],
  [77, 'Francja', 'Europa', 'smaller', 'francuski'],
  [78, 'Grenada', 'Ameryka Środkowa i Karaiby', 'smaller', 'angielski', '1 na 8 mieszkańców'],
  // Small (<10k) — Europe
  [80, 'Włochy', 'Europa', 'small', 'włoski'],
  [81, 'Portugalia', 'Europa', 'small', 'portugalski'],
  [82, 'Węgry', 'Europa', 'small', 'węgierski'],
  [83, 'Czechy', 'Europa', 'small', 'czeski'],
  [84, 'Słowacja', 'Europa', 'small', 'słowacki'],
  [85, 'Bułgaria', 'Europa', 'small', 'bułgarski'],
  [86, 'Holandia', 'Europa', 'small', 'niderlandzki'],
  [87, 'Austria', 'Europa', 'small', 'niemiecki'],
  [88, 'Szwajcaria', 'Europa', 'small', 'niemiecki, francuski, włoski'],
  [89, 'Szwecja', 'Europa', 'small', 'szwedzki'],
  [90, 'Norwegia', 'Europa', 'small', 'norweski'],
  [91, 'Dania', 'Europa', 'small', 'duński'],
  [92, 'Finlandia', 'Europa', 'small', 'fiński'],
  [93, 'Belgia', 'Europa', 'small', 'niderlandzki, francuski'],
  [94, 'Irlandia', 'Europa', 'small', 'angielski, irlandzki'],
  [95, 'Chorwacja', 'Europa', 'small', 'chorwacki'],
  [96, 'Serbia', 'Europa', 'small', 'serbski'],
  [97, 'Grecja', 'Europa', 'small', 'grecki'],
  [98, 'Litwa', 'Europa', 'small', 'litewski'],
  [99, 'Łotwa', 'Europa', 'small', 'łotewski'],
  [100, 'Estonia', 'Europa', 'small', 'estoński'],
  [101, 'Białoruś', 'Europa', 'small', 'białoruski, rosyjski'],
  [102, 'Islandia', 'Europa', 'small', 'islandzki'],
  [103, 'Cypr', 'Europa', 'small', 'grecki, turecki'],
  [104, 'Malta', 'Europa', 'small', 'maltański, angielski'],
  [105, 'Luksemburg', 'Europa', 'small', 'luksemburski, francuski, niemiecki'],
  // Small (<10k) — Asia & Middle East
  [106, 'Tajlandia', 'Azja i Bliski Wschód', 'small', 'tajski'],
  [107, 'Sri Lanka', 'Azja i Bliski Wschód', 'small', 'syngaleski, tamilski'],
  [108, 'Pakistan', 'Azja i Bliski Wschód', 'small', 'urdu, angielski'],
  [109, 'Nepal', 'Azja i Bliski Wschód', 'small', 'nepalski'],
  [110, 'Wietnam', 'Azja i Bliski Wschód', 'small', 'wietnamski'],
  [111, 'Kambodża', 'Azja i Bliski Wschód', 'small', 'khmerski'],
  [112, 'Laos', 'Azja i Bliski Wschód', 'small', 'laotański'],
  [113, 'Singapur', 'Azja i Bliski Wschód', 'small', 'angielski, chiński, malajski'],
  [114, 'Mongolia', 'Azja i Bliski Wschód', 'small', 'mongolski'],
  [115, 'Tajwan', 'Azja i Bliski Wschód', 'small', 'chiński'],
  [116, 'Hongkong', 'Azja i Bliski Wschód', 'small', 'chiński, angielski'],
  [117, 'Kazachstan', 'Azja i Bliski Wschód', 'small', 'kazachski, rosyjski'],
  [118, 'Uzbekistan', 'Azja i Bliski Wschód', 'small', 'uzbecki, rosyjski'],
  [119, 'Gruzja', 'Azja i Bliski Wschód', 'small', 'gruziński'],
  [120, 'Armenia', 'Azja i Bliski Wschód', 'small', 'ormiański'],
  [121, 'Azerbejdżan', 'Azja i Bliski Wschód', 'small', 'azerski'],
  [122, 'Izrael', 'Azja i Bliski Wschód', 'small', 'hebrajski, arabski'],
  [123, 'Liban', 'Azja i Bliski Wschód', 'small', 'arabski'],
  [124, 'Jordania', 'Azja i Bliski Wschód', 'small', 'arabski'],
  [125, 'Turcja', 'Azja i Bliski Wschód', 'small', 'turecki'],
  [126, 'Zjednoczone Emiraty Arabskie', 'Azja i Bliski Wschód', 'small', 'arabski, angielski'],
  // Small (<10k) — Africa
  [127, 'Republika Środkowoafrykańska', 'Afryka', 'small', 'francuski, sango'],
  [128, 'Wybrzeże Kości Słoniowej', 'Afryka', 'small', 'francuski'],
  [129, 'Togo', 'Afryka', 'small', 'francuski'],
  [130, 'Benin', 'Afryka', 'small', 'francuski'],
  [131, 'Gabon', 'Afryka', 'small', 'francuski'],
  [132, 'Kongo', 'Afryka', 'small', 'francuski'],
  [133, 'Gwinea', 'Afryka', 'small', 'francuski'],
  [134, 'Senegal', 'Afryka', 'small', 'francuski'],
  [135, 'Czad', 'Afryka', 'small', 'francuski, arabski'],
  [136, 'Lesotho', 'Afryka', 'small', 'sotho, angielski'],
  [137, 'Eswatini', 'Afryka', 'small', 'suazi, angielski'],
  [138, 'Mauritius', 'Afryka', 'small', 'angielski, francuski'],
  [139, 'Seszele', 'Afryka', 'small', 'kreolski, angielski, francuski'],
  [140, 'Republika Zielonego Przylądka', 'Afryka', 'small', 'portugalski'],
  [141, 'Wyspy Świętego Tomasza i Książęca', 'Afryka', 'small', 'portugalski'],
  [142, 'Egipt', 'Afryka', 'small', 'arabski'],
  [143, 'Tunezja', 'Afryka', 'small', 'arabski'],
  [144, 'Maroko', 'Afryka', 'small', 'arabski'],
  [145, 'Algieria', 'Afryka', 'small', 'arabski'],
  // Small (<10k) — Oceania & Caribbean & South America
  [146, 'Samoa', 'Oceania', 'small', 'samoański, angielski'],
  [147, 'Tonga', 'Oceania', 'small', 'tonga, angielski'],
  [148, 'Mikronezja', 'Oceania', 'small', 'angielski'],
  [149, 'Palau', 'Oceania', 'small', 'palau, angielski'],
  [150, 'Wyspy Marshalla', 'Oceania', 'small', 'marszalski, angielski'],
  [151, 'Kiribati', 'Oceania', 'small', 'kiribati, angielski'],
  [152, 'Tuvalu', 'Oceania', 'small', 'tuvalu, angielski'],
  [153, 'Nauru', 'Oceania', 'small', 'nauru, angielski'],
  [154, 'Antigua i Barbuda', 'Ameryka Środkowa i Karaiby', 'small', 'angielski'],
  [155, 'Dominika', 'Ameryka Środkowa i Karaiby', 'small', 'angielski'],
  [156, 'Saint Kitts i Nevis', 'Ameryka Środkowa i Karaiby', 'small', 'angielski'],
  [157, 'Aruba', 'Ameryka Środkowa i Karaiby', 'small', 'niderlandzki, papiamento'],
  [158, 'Curaçao', 'Ameryka Środkowa i Karaiby', 'small', 'niderlandzki, papiamento'],
  [159, 'Kajmany', 'Ameryka Środkowa i Karaiby', 'small', 'angielski'],
  [160, 'Bermudy', 'Ameryka Północna', 'small', 'angielski'],
  [161, 'Surinam', 'Ameryka Południowa', 'small', 'niderlandzki'],
  [162, 'Gujana Francuska', 'Ameryka Południowa', 'small', 'francuski'],
  [163, 'Urugwaj', 'Ameryka Południowa', 'small', 'hiszpański']
];

const TIER_LABEL = {
  top20: 'Czołówka (20+)',
  medium: 'Średnia (ok. 50–250 tys.)',
  smaller: 'Mniejsza (ok. 10–45 tys.)',
  small: 'Ponad 130 krajów (<10 tys.)'
};

const ALL_COUNTRIES = [
  ...FLAGSHIP_COUNTRIES.map(c => ({ ...c, hasPage: true, url: `/news/panstwa/${c.slug}/` })),
  ...OTHER_COUNTRIES.map(([rank, name, region, tier, languages, note = '']) => ({
    rank,
    name,
    region,
    tier,
    languages,
    note,
    members: tier === 'medium' ? 'ok. 50–250 tys.' : tier === 'smaller' ? 'ok. 10–45 tys.' : 'poniżej 10 tys.',
    hasPage: false,
    url: `mailto:kontakt@polskieradio.cc?subject=${encodeURIComponent(`Zgłoszenie państwa CCN News: ${name}`)}`
  }))
].sort((a, b) => a.rank - b.rank);

const CSS = `
  :root{--bg:#fff;--surface:#f8f9fa;--line:#e5e7eb;--ink:#111318;--muted:#525866;--crimson:#b91c1c;--crimson-deep:#1a0508;--orange:#FF7A00;--orange-hover:#FF8C33;--gold:#C4A35A;--black:#0a0b0e}
  *{box-sizing:border-box}
  html,body{margin:0;padding:0;max-width:100%;overflow-x:clip;background:var(--bg);color:var(--ink);font:16px/1.6 'Inter',system-ui,-apple-system,sans-serif}
  a{color:inherit;text-decoration:none}
  .wrap{width:100%;max-width:1200px;margin:0 auto;padding-inline:16px}
  .eco-bar{background:var(--black);color:#d1d5db;font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;border-bottom:1px solid rgba(255,255,255,.08)}
  .eco-inner{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:38px;overflow-x:auto;scrollbar-width:none}
  .eco-inner::-webkit-scrollbar{display:none}
  .eco-links{display:flex;align-items:center;gap:16px;white-space:nowrap}
  .eco-links a{padding:10px 0;color:#d1d5db}
  .eco-links a:hover{color:#fff}
  .eco-links a.is-active{color:#ef4444;border-bottom:2px solid #ef4444}
  header.site-head{position:sticky;top:0;z-index:30;background:#fff;border-bottom:1px solid var(--line)}
  .head-inner{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:66px;padding:8px 0;flex-wrap:wrap}
  .ccn-brand{display:inline-flex;align-items:center;gap:10px;min-height:44px}
  .ccn-blocks{display:inline-flex;gap:3px}
  .ccn-blocks span{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;background:#0f1115;color:#fff;font-weight:900;font-size:15px}
  .ccn-blocks span:last-child{background:var(--crimson)}
  .ccn-word{display:flex;flex-direction:column;line-height:1}
  .ccn-word strong{color:var(--crimson);font-size:17px;font-weight:800;letter-spacing:.04em}
  .ccn-word small{color:var(--muted);font-size:9px;letter-spacing:.12em;text-transform:uppercase;margin-top:2px}
  .head-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .pill-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:#fff;color:var(--ink);font-size:13px;font-weight:700;cursor:pointer}
  .pill-btn:hover{border-color:#9ca3af}
  .pill-btn-orange{background:var(--orange);color:#fff;border-color:var(--orange)}
  .pill-btn-orange:hover{background:var(--orange-hover)}
  .ticker{background:#0b0c10;color:#fff;border-bottom:1px solid #1f2937}
  .ticker-inner{display:flex;align-items:center;gap:12px;min-height:44px;padding:6px 0;font-size:13px;overflow:hidden}
  .ticker-badge{background:var(--crimson);color:#fff;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:4px 10px;border-radius:3px;white-space:nowrap;flex-shrink:0}
  .ticker-viewport{position:relative;flex:1 1 auto;min-width:0;overflow:hidden}
  .ticker-track{display:inline-flex;align-items:center;white-space:nowrap;will-change:transform;animation:ccTickerLoop 38s linear infinite}
  .ticker-viewport:hover .ticker-track{animation-play-state:paused}
  .ticker-item{color:#f3f4f6;white-space:nowrap;padding-right:40px}
  .ticker-dot{color:#C4A35A;margin:0 14px}
  @keyframes ccTickerLoop{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(-50%,0,0)}}
  main{padding:18px 0 56px}
  .cc-two-col{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,360px);gap:24px;align-items:start}
  .content-col{display:grid;gap:22px;min-width:0}
  .side-col{display:grid;gap:18px;min-width:0}
  .hero-card{background:linear-gradient(145deg,#111318 0%,#26080d 65%,#0a0b0e 100%);color:#fff;border-radius:16px;padding:28px;border:1px solid #1f2937}
  .eyebrow{display:inline-flex;align-items:center;gap:6px;background:var(--crimson);color:#fff;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:5px 12px;border-radius:999px;margin-bottom:14px}
  .hero-card h1{margin:0 0 12px;font:700 clamp(26px,3.6vw,40px)/1.14 'Merriweather',Georgia,serif;color:#fff}
  .hero-card p{margin:0 0 18px;color:#d1d5db;font-size:16px}
  .hero-actions{display:flex;flex-wrap:wrap;gap:10px}
  .stats-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
  .stat-box{background:var(--surface);border:1px solid var(--line);border-top:3px solid var(--gold);border-radius:12px;padding:14px}
  .stat-box strong{display:block;font-size:20px;color:var(--ink)}
  .stat-box span{font-size:12px;color:var(--muted);font-weight:600}
  .card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:22px}
  .card h2{margin:0 0 12px;font:700 21px/1.25 'Merriweather',Georgia,serif;color:var(--ink)}
  .search-input{width:100%;min-height:48px;padding:0 16px;border-radius:12px;border:1px solid #cbd5e1;font-size:16px;font-family:inherit}
  .search-input:focus{outline:2px solid var(--orange);border-color:var(--orange)}
  .chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
  .chip{display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:#fff;color:#374151;font-size:13px;font-weight:700;cursor:pointer}
  .chip.is-active{background:var(--crimson);border-color:var(--crimson);color:#fff}
  .country-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}
  .country-card{display:flex;flex-direction:column;gap:6px;padding:15px;border:1px solid var(--line);border-radius:12px;background:#fff;transition:border-color .18s,box-shadow .18s}
  .country-card:hover{border-color:var(--gold);box-shadow:0 8px 20px rgba(10,11,14,.08)}
  .country-card.is-flagship{border-left:4px solid var(--crimson)}
  .country-top{display:flex;justify-content:space-between;align-items:center;gap:8px}
  .rank-pill{font-size:11px;font-weight:800;padding:3px 8px;border-radius:999px;background:#f1f5f9;color:#334155}
  .badge-live{font-size:11px;font-weight:800;padding:3px 8px;border-radius:999px;background:#fef2f2;color:var(--crimson)}
  .country-card h3{margin:2px 0;font-size:16px;color:var(--ink)}
  .country-meta{font-size:13px;color:var(--muted)}
  .audio-card{background:var(--surface);border:1px solid var(--line);border-top:4px solid var(--orange);border-radius:16px;padding:22px;display:grid;gap:12px}
  .play-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 18px;border-radius:999px;border:0;background:var(--orange);color:#fff;font-weight:800;font-size:14px;cursor:pointer}
  .play-btn:hover{background:var(--orange-hover)}
  .local-pills{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 4px}
  .local-pill{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 12px;border-radius:999px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);color:#fff;font-size:13px;font-weight:700}
  .verse-panel{background:linear-gradient(160deg,#3b0a12 0%,var(--crimson-deep) 100%);color:#fff;border-radius:16px;padding:22px;border:1px solid rgba(185,28,28,.45)}
  .verse-panel blockquote{margin:0 0 10px;font:italic 18px/1.55 'Lora',Georgia,serif}
  .promo-tile{display:block;border-radius:14px;overflow:hidden;border:1px solid #1f242d;background:#0a0b0e}
  .promo-tile img{width:100%;height:auto;display:block}
  footer.site-foot{background:var(--black);color:#d1d5db;padding:26px 0;font-size:13px;margin-top:40px}
  .foot-inner{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
  @media(max-width:960px){
    .cc-two-col{grid-template-columns:1fr}
    .stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  }
  @media(prefers-reduced-motion:reduce){.ticker-track{animation:none}}
`;

const GA4 = `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-Y4EFTVBPE3"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-Y4EFTVBPE3');</script>`;

function shellHeader(activeLabel) {
  return `
<div class="eco-bar"><div class="wrap eco-inner"><div class="eco-links">
  <a href="/">Radio CC</a>
  <a href="/news/" class="is-active">CCN News</a>
  <a href="/news/panstwa/">Państwa</a>
  <a href="/biblia-christian-culture/">Biblia CC</a>
  <a href="/akademia/">Akademia</a>
  <a href="/szabat/">Szabat</a>
  <a href="/wyszukiwarka/">Szukaj @w</a>
</div></div></div>
<header class="site-head"><div class="wrap head-inner">
  <a class="ccn-brand" href="/news/panstwa/">
    <span class="ccn-blocks"><span>C</span><span>C</span><span>N</span></span>
    <span class="ccn-word"><strong>NEWS • PAŃSTWA</strong><small>Christian Culture Global</small></span>
  </a>
  <div class="head-actions">
    <a class="pill-btn" href="/news/">← CCN News</a>
    <a class="pill-btn" href="/news/warszawa/">Miasta (PL)</a>
    <a class="pill-btn pill-btn-orange" href="mailto:kontakt@polskieradio.cc?subject=Zg%C5%82oszenie%20pa%C5%84stwa%20CCN%20News">Zgłoś państwo</a>
  </div>
</div></header>
<div class="ticker"><div class="wrap ticker-inner">
  <span class="ticker-badge">GLOBAL</span>
  <div class="ticker-viewport"><div class="ticker-track">
    <span class="ticker-item">${esc(activeLabel)}<span class="ticker-dot">•</span>210+ krajów i terytoriów<span class="ticker-dot">•</span>~24,4 mln członków (koniec 2025 r.)<span class="ticker-dot">•</span>Christian Culture Global 24/7<span class="ticker-dot">•</span>Portugalski, hiszpański, angielski, suahili, francuski</span>
    <span class="ticker-item" aria-hidden="true">${esc(activeLabel)}<span class="ticker-dot">•</span>210+ krajów i terytoriów<span class="ticker-dot">•</span>~24,4 mln członków (koniec 2025 r.)<span class="ticker-dot">•</span>Christian Culture Global 24/7<span class="ticker-dot">•</span>Portugalski, hiszpański, angielski, suahili, francuski</span>
  </div></div>
</div></div>`;
}

function radioCard() {
  return `
<div class="audio-card">
  <div style="font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#b91c1c">● NA ŻYWO • STREAM GLOBAL</div>
  <h2 style="margin:0;font:700 20px/1.25 'Merriweather',Georgia,serif">Christian Culture Global</h2>
  <p style="margin:0;font-size:14px;color:#525866">Słuchaj radia i wiadomości chrześcijańskich 24/7 dla społeczności na całym świecie.</p>
  <audio id="ccGlobalAudio" preload="none" src="https://stream.zeno.fm/umej2cuqncluv"></audio>
  <button type="button" class="play-btn" id="ccGlobalPlayBtn" aria-pressed="false">▶ Słuchaj na żywo</button>
</div>
<a class="promo-tile" href="mailto:kontakt@polskieradio.cc?subject=Zg%C5%82oszenie%20pa%C5%84stwa%20CCN%20News">
  <img src="/images/news/zglos-swoje-miasto-ccn.jpg" alt="Zgłoś swoje państwo — kontakt@polskieradio.cc" width="2000" height="1125" loading="lazy">
</a>
<a class="promo-tile" href="/ogloszenia">
  <img src="/images/news/promo/oglos-to.jpg" alt="ogłośTO — portal ogłoszeniowy Christian Culture" loading="lazy">
</a>
<a class="promo-tile" href="/sklep">
  <img src="/images/news/promo/sklep-cc.jpg" alt="Sklep Christian Culture" loading="lazy">
</a>`;
}

const AUDIO_JS = `<script>
(function(){
  function track(ev,params){if(typeof gtag==='function')gtag('event',ev,params||{});}
  const a=document.getElementById('ccGlobalAudio');
  const b=document.getElementById('ccGlobalPlayBtn');
  if(a&&b){
    b.addEventListener('click',function(){
      if(a.paused){
        a.play().then(function(){b.textContent='⏸ Zatrzymaj radio';b.setAttribute('aria-pressed','true');track('country_radio_play',{page_path:location.pathname});}).catch(function(){b.textContent='▶ Spróbuj ponownie';});
      } else {
        a.pause();b.textContent='▶ Słuchaj na żywo';b.setAttribute('aria-pressed','false');
      }
    });
  }
  document.querySelectorAll('a[data-ga-portal]').forEach(function(el){
    el.addEventListener('click',function(){track('country_portal_click',{target_url:el.getAttribute('href'),label:el.dataset.gaPortal||''});});
  });
})();
</script>`;

function writeHub() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'CCN News Państwa — Wiadomości i społeczności w 210+ krajach',
        url: 'https://polskieradio.cc/news/panstwa/',
        inLanguage: 'pl',
        description: 'Zestawienie ponad 160 krajów uporządkowanych według populacji Kościoła Adwentystów Dnia Siódmego (raporty GC i Adventist World 2025).'
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Christian Culture', item: 'https://polskieradio.cc/' },
          { '@type': 'ListItem', position: 2, name: 'CCN News', item: 'https://polskieradio.cc/news/' },
          { '@type': 'ListItem', position: 3, name: 'Państwa', item: 'https://polskieradio.cc/news/panstwa/' }
        ]
      }
    ]
  };
  const html = `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#000000">
<title>CCN News Państwa — 210+ krajów świata | Christian Culture</title>
<meta name="description" content="Uporządkowany katalog krajów świata z działalnością Kościoła Adwentystów Dnia Siódmego (~24,4 mln członków, koniec 2025 r.): strony krajowe, języki i wyszukiwarka na wzór /news/miasto.">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<link rel="canonical" href="https://polskieradio.cc/news/panstwa/">
<link rel="alternate" hreflang="pl" href="https://polskieradio.cc/news/panstwa/">
<link rel="alternate" hreflang="x-default" href="https://polskieradio.cc/news/panstwa/">
<meta property="og:site_name" content="Christian Culture — polskieradio.cc">
<meta property="og:locale" content="pl_PL">
<meta property="og:image" content="https://polskieradio.cc/images/news/zglos-swoje-miasto-ccn.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="CCN News Państwa — 210+ krajów świata">
<meta name="twitter:description" content="Największe społeczności chrześcijańskie świata (od Brazylii 1,7 mln+ po Polskę 5,7 tys.), języki i globalne radio Christian Culture.">
<meta name="twitter:image" content="https://polskieradio.cc/images/news/zglos-swoje-miasto-ccn.jpg">
<meta property="og:title" content="CCN News Państwa — 210+ krajów świata">
<meta property="og:description" content="Największe społeczności chrześcijańskie świata (od Brazylii 1,7 mln+ po Polskę 5,7 tys.), języki i globalne radio Christian Culture.">
<meta property="og:url" content="https://polskieradio.cc/news/panstwa/">
<meta property="og:type" content="website">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
${GA4}
<style>${CSS}</style>
</head>
<body>
${shellHeader('CCN News Państwa — Świat')}
<main><div class="wrap cc-two-col">
  <div class="content-col">
    <section class="hero-card">
      <span class="eyebrow">Globalny Katalog • ${esc(GLOBAL_STATS.asOf)}</span>
      <h1>CCN News — Państwa Świata</h1>
      <p>Kościół Adwentystów Dnia Siódmego prowadzi oficjalną działalność w ponad <strong>${esc(GLOBAL_STATS.totalCountriesLabel)} krajach i terytoriach</strong> (${esc(GLOBAL_STATS.totalMembersLabel)} ochrzczonych członków na koniec 2025 r.). Wyszukaj kraj, język lub region — albo zgłoś swoje państwo.</p>
      <div class="hero-actions">
        <a class="pill-btn pill-btn-orange" href="#katalog-panstw">Przeglądaj kraje ↓</a>
        <a class="pill-btn" href="/news/panstwa/brazylia/" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.25)">#1 Brazylia</a>
        <a class="pill-btn" href="/news/panstwa/polska/" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.25)">Polska</a>
      </div>
    </section>

    <section class="stats-grid" aria-label="Główne dywizje świata">
      ${GLOBAL_STATS.divisions.map(d => `<div class="stat-box"><strong>${esc(d.members)}</strong><span>${esc(d.name)}</span></div>`).join('')}
    </section>

    <section class="card" id="katalog-panstw">
      <h2>Wyszukiwarka państw i języków</h2>
      <input type="search" id="countrySearch" class="search-input" placeholder="Szukaj kraju, regionu lub języka (np. Brazylia, portugalski, Afryka, suahili)..." aria-label="Szukaj kraju">
      <div class="chips" id="tierChips" role="tablist" aria-label="Filtry wielkości">
        <button class="chip is-active" data-filter="all">Wszystkie (${ALL_COUNTRIES.length})</button>
        <button class="chip" data-filter="top20">Czołówka 1–20</button>
        <button class="chip" data-filter="medium">Średnie 21–50</button>
        <button class="chip" data-filter="smaller">Mniejsze 51–78</button>
        <button class="chip" data-filter="small">Ponad 130 krajów (&lt;10 tys.)</button>
        <button class="chip" data-filter="region:Europa">Europa</button>
        <button class="chip" data-filter="region:Afryka">Afryka</button>
        <button class="chip" data-filter="region:Azja">Azja</button>
        <button class="chip" data-filter="region:Ameryka">Ameryki</button>
        <button class="chip" data-filter="region:Oceania">Oceania</button>
      </div>
      <p id="resultsCount" style="font-size:13px;color:#525866;margin:14px 0 12px"></p>
      <div class="country-grid" id="countryGrid"></div>
      <div id="noResults" style="display:none;margin-top:16px;padding:18px;border:1px dashed #cbd5e1;border-radius:12px;text-align:center">
        <p style="margin:0 0 10px;font-weight:700">Nie znaleźliśmy tego kraju na liście?</p>
        <a class="pill-btn pill-btn-orange" href="mailto:kontakt@polskieradio.cc?subject=Zg%C5%82oszenie%20pa%C5%84stwa%20CCN%20News">Zgłoś swoje państwo</a>
      </div>
    </section>

    <section class="card">
      <h2>Wnioski językowe dla misji globalnej</h2>
      <ul style="margin:0;padding-left:20px;display:grid;gap:8px;color:#2c313a">
        <li><strong>Portugalski:</strong> Brazylia + Angola + Mozambik to ok. <strong>2,6 mln+</strong> wiernych — gigantyczna baza odbiorców.</li>
        <li><strong>Hiszpański:</strong> dominuje w Ameryce Łacińskiej (Meksyk, Peru, Kolumbia, Dominikana, Gwatemala, Honduras, Wenezuela, Boliwia, Salwador, Chile, Argentyna).</li>
        <li><strong>Angielski:</strong> kluczowy globalnie oraz w USA, Zambii, Indiach, Filipinach, Kenii, Zimbabwe, Malawi, Ghanie i Nigerii — często obok suahili, tagalskiego, hindi i języków lokalnych.</li>
      </ul>
      <p style="font-size:12px;color:#525866;margin:14px 0 0">Źródła zestawienia: oficjalne raporty statystyczne Generalnej Konferencji ADS, atlas <em>Adventist World 2025</em>, <em>Adventist Atlas</em> i <em>NationMaster</em> (szacunki historyczne i trendy wzrostu). Brak oficjalnie raportowanych członków dotyczy ok. 20 państw i terytoriów (m.in. Iran, Afganistan, Jemen, Korea Północna, Syria, Somalia, Watykan).</p>
    </section>
  </div>
  <aside class="side-col">${radioCard()}</aside>
</div></main>
<footer class="site-foot"><div class="wrap foot-inner">
  <span><strong>Christian Culture</strong> • CCN News Państwa</span>
  <span>Ewangelia jest bezpłatna dla każdego • <a href="mailto:kontakt@polskieradio.cc" style="color:#C4A35A">kontakt@polskieradio.cc</a></span>
</div></footer>
${AUDIO_JS}
<script>
const COUNTRIES = ${JSON.stringify(ALL_COUNTRIES)};
const grid = document.getElementById('countryGrid');
const searchEl = document.getElementById('countrySearch');
const countEl = document.getElementById('resultsCount');
const emptyEl = document.getElementById('noResults');
let activeFilter = 'all';

function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');}
function render(){
  const q = norm(searchEl.value.trim());
  const list = COUNTRIES.filter(c => {
    if(activeFilter.startsWith('region:')){
      const reg = norm(activeFilter.slice(7));
      if(!norm(c.region).includes(reg)) return false;
    } else if(activeFilter !== 'all' && c.tier !== activeFilter) {
      return false;
    }
    if(!q) return true;
    return norm(c.name+' '+c.region+' '+c.languages+' '+(c.note||'')).includes(q);
  });
  countEl.textContent = 'Wyświetlono: ' + list.length + ' z ' + COUNTRIES.length + ' opisanych państw (ponad 210+ na świecie).';
  emptyEl.style.display = list.length ? 'none' : 'block';
  grid.innerHTML = list.map(c => {
    const tag = c.hasPage ? '<span class="badge-live">Strona kraju</span>' : '<span class="rank-pill">Zgłoś</span>';
    return '<a class="country-card'+(c.hasPage?' is-flagship':'')+'" href="'+c.url+'">'
      +'<div class="country-top"><span class="rank-pill">#'+c.rank+'</span>'+tag+'</div>'
      +'<h3>'+c.name+'</h3>'
      +'<div class="country-meta"><strong>'+c.members+'</strong> • '+c.region+'</div>'
      +'<div class="country-meta">Języki: '+c.languages+'</div>'
      +(c.note?'<div class="country-meta" style="color:#374151">'+c.note+'</div>':'')
      +'</a>';
  }).join('');
}
let st;searchEl.addEventListener('input', function(){render();clearTimeout(st);st=setTimeout(function(){var q=searchEl.value.trim();if(q.length>=2&&typeof gtag==='function')gtag('event','country_search',{search_term:q.slice(0,60)});},600);});
document.getElementById('tierChips').addEventListener('click', function(e){
  const btn = e.target.closest('button[data-filter]');
  if(!btn) return;
  document.querySelectorAll('#tierChips .chip').forEach(b => b.classList.remove('is-active'));
  btn.classList.add('is-active');
  activeFilter = btn.dataset.filter;
  if(typeof gtag==='function')gtag('event','country_filter',{filter_value:activeFilter});
  render();
});
render();
</script>
</body></html>`;
  fs.writeFileSync(path.join(OUT_DIR, 'index.html'), html, 'utf8');
}

function writeFlagship(c) {
  const dir = path.join(OUT_DIR, c.slug);
  fs.mkdirSync(dir, { recursive: true });
  const related = FLAGSHIP_COUNTRIES.filter(x => x.slug !== c.slug).slice(0, 8);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: `CCN News ${c.name} — Wiadomości i wspólnota`,
        url: `https://polskieradio.cc/news/panstwa/${c.slug}/`,
        inLanguage: 'pl',
        description: `${c.name}: ${c.members} członków ADS, języki: ${c.languages}. ${c.note}`
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Christian Culture', item: 'https://polskieradio.cc/' },
          { '@type': 'ListItem', position: 2, name: 'CCN News', item: 'https://polskieradio.cc/news/' },
          { '@type': 'ListItem', position: 3, name: 'Państwa', item: 'https://polskieradio.cc/news/panstwa/' },
          { '@type': 'ListItem', position: 4, name: c.name, item: `https://polskieradio.cc/news/panstwa/${c.slug}/` }
        ]
      }
    ]
  };
  const html = `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#000000">
<title>CCN News ${esc(c.name)} — Wiadomości i społeczność | Christian Culture</title>
<meta name="description" content="${esc(c.name)} (${esc(c.region)}): ${esc(c.members)} członków Kościoła Adwentystów Dnia Siódmego. Języki: ${esc(c.languages)}. Lokalny czas, pogoda i radio 24/7.">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<link rel="canonical" href="https://polskieradio.cc/news/panstwa/${esc(c.slug)}/">
<link rel="alternate" hreflang="pl" href="https://polskieradio.cc/news/panstwa/${esc(c.slug)}/">
<link rel="alternate" hreflang="x-default" href="https://polskieradio.cc/news/panstwa/${esc(c.slug)}/">
<meta property="og:site_name" content="Christian Culture — polskieradio.cc">
<meta property="og:locale" content="pl_PL">
<meta property="og:image" content="https://polskieradio.cc/images/news/zglos-swoje-miasto-ccn.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="CCN News ${esc(c.name)}">
<meta name="twitter:description" content="${esc(c.note)}">
<meta name="twitter:image" content="https://polskieradio.cc/images/news/zglos-swoje-miasto-ccn.jpg">
<meta property="og:title" content="CCN News ${esc(c.name)}">
<meta property="og:description" content="${esc(c.note)}">
<meta property="og:url" content="https://polskieradio.cc/news/panstwa/${esc(c.slug)}/">
<meta property="og:type" content="article">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
${GA4}
<style>${CSS}</style>
</head>
<body>
${shellHeader(`CCN News — ${c.name}`)}
<main><div class="wrap cc-two-col">
  <div class="content-col">
    <section class="hero-card">
      <span class="eyebrow">#${c.rank} na świecie • ${esc(c.region)}</span>
      <h1>${esc(c.name)} — wiadomości i wspólnota</h1>
      <p>${esc(c.note)}</p>
      <div class="local-pills">
        <span class="local-pill" id="localClock">🕒 Ładowanie czasu…</span>
        <span class="local-pill" id="localWeather">☁ Pogoda: ${esc(c.capital)}…</span>
        <span class="local-pill">👥 ${esc(c.members)}</span>
      </div>
      <div class="hero-actions" style="margin-top:16px">
        <a class="pill-btn pill-btn-orange" data-ga-portal="${esc(c.slug)}" href="${esc(c.langRoute)}">Otwórz portal językowy →</a>
        <a class="pill-btn" href="/news/panstwa/" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.25)">← Wszystkie państwa</a>
      </div>
    </section>

    <section class="stats-grid" aria-label="Dane kraju">
      <div class="stat-box"><strong>#${c.rank}</strong><span>Miejsce na świecie</span></div>
      <div class="stat-box"><strong>${esc(c.members)}</strong><span>Liczba członków</span></div>
      <div class="stat-box"><strong>${esc(c.capital)}</strong><span>Stolica</span></div>
      <div class="stat-box"><strong>${esc(c.iso)}</strong><span>Kod ISO</span></div>
    </section>

    <section class="card">
      <h2>Języki i pierwsze wydanie lokalne</h2>
      <p style="margin:0 0 12px;color:#2c313a">Główne języki komunikacji w ${esc(c.loc)}: <strong>${esc(c.languages)}</strong>. Zbieramy zweryfikowane informacje lokalne, świadectwa i intencje modlitewne dla rodzin oraz zborów w tym kraju.</p>
      <p style="margin:0;color:#525866">Chcesz współtworzyć lokalne wiadomości dla ${esc(c.gen)} lub dodać link do zboru? Napisz na <a href="mailto:kontakt@polskieradio.cc" style="color:#b91c1c;font-weight:700">kontakt@polskieradio.cc</a>.</p>
    </section>

    <section class="verse-panel">
      <div style="font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#fca5a5;margin-bottom:8px">Modlitwa za ${esc(c.name)}</div>
      <blockquote>„Panie Jezu, błogosław ${esc(c.name)} oraz każdą rodzinę żyjącą w tym kraju. Daj mądrość przywódcom, pokój w społecznościach, ochronę dzieciom i seniorom oraz nadzieję wszystkim szukającym Twojego światła. Amen.”</blockquote>
      <a href="/biblijni-wojownicy-modlitwy/" style="color:#fde68a;font-size:13px;font-weight:700">Dołącz do Biblijnych Wojowników Modlitwy →</a>
    </section>

    <section class="card">
      <h2>Inne kraje w katalogu</h2>
      <div class="chips">
        ${related.map(r => `<a class="chip" href="/news/panstwa/${esc(r.slug)}/">#${r.rank} ${esc(r.name)}</a>`).join('')}
        <a class="chip is-active" href="/news/panstwa/">Wszystkie 160+ krajów →</a>
      </div>
    </section>
  </div>
  <aside class="side-col">${radioCard()}</aside>
</div></main>
<footer class="site-foot"><div class="wrap foot-inner">
  <span><strong>Christian Culture</strong> • CCN News ${esc(c.name)}</span>
  <span>Źródła: raporty GC ADS, Adventist World 2025 • <a href="mailto:kontakt@polskieradio.cc" style="color:#C4A35A">kontakt@polskieradio.cc</a></span>
</div></footer>
${AUDIO_JS}
<script>
(function(){
  const tz = ${JSON.stringify(c.tz)};
  const clockEl = document.getElementById('localClock');
  function tick(){
    try {
      clockEl.textContent = '🕒 ' + new Intl.DateTimeFormat('pl-PL',{hour:'2-digit',minute:'2-digit',timeZone:tz}).format(new Date()) + ' (' + ${JSON.stringify(c.capital)} + ')';
    } catch(e){}
  }
  tick(); setInterval(tick, 30000);
  fetch('https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&current=temperature_2m,wind_speed_10m&timezone=' + encodeURIComponent(tz))
    .then(r => r.json()).then(d => {
      if(d && d.current) {
        document.getElementById('localWeather').textContent = '🌡 ' + Math.round(d.current.temperature_2m) + '°C • wiatr ' + Math.round(d.current.wind_speed_10m) + ' km/h';
      }
    }).catch(function(){});
})();
</script>
</body></html>`;
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
}

fs.mkdirSync(path.dirname(DATA_PATH), { recursive: true });
fs.writeFileSync(DATA_PATH, JSON.stringify({ globalStats: GLOBAL_STATS, countries: ALL_COUNTRIES }, null, 2) + '\n', 'utf8');
writeHub();
for (const c of FLAGSHIP_COUNTRIES) writeFlagship(c);

console.log(`Generated /news/panstwa/ hub + ${FLAGSHIP_COUNTRIES.length} country pages + data/news-countries.json (${ALL_COUNTRIES.length} countries).`);
