/**
 * ============================================================================
 * CHRISTIAN CULTURE — AUTOMATYCZNY PUBLIKATOR SPOTIFY FOR CREATORS (BIBLIA AUDIO V7)
 * Show: Biblia Audio Christian Culture (ID: 6M2mU6VzRCPCOjWihgO8Aw)
 * Panel: https://creators.spotify.com/home/show/6M2mU6VzRCPCOjWihgO8Aw
 * Publiczny URL: https://open.spotify.com/show/6M2mU6VzRCPCOjWihgO8Aw
 * ============================================================================
 *
 * Tryby użycia:
 *   node scripts/publish_spotify_biblia_audio.mjs --audit
 *     -> Pobiera żywy stan odcinków ze Spotify API, porównuje z wyprodukowanymi
 *        plikami MP3 V7 (Księga Rodzaju 1–32+) i zapisuje raport zaległości.
 *
 *   node scripts/publish_spotify_biblia_audio.mjs --login
 *     -> Otwiera widoczne okno Chrome z trwałym profilem (.youtube_browser_profile),
 *        aby jednorazowo zalogować się do Spotify for Creators.
 *
 *   node scripts/publish_spotify_biblia_audio.mjs --episode GEN-032
 *     -> Publikuje wskazany odcinek MP3 na Spotify for Creators.
 *
 *   node scripts/publish_spotify_biblia_audio.mjs --batch [--limit 5]
 *     -> Publikuje zaległe odcinki V7 w kolejności chronologicznej z ochroną
 *        przed duplikatami (Anti-Duplicate Gate).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchStudio } from './yt_studio_session.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SHOW_ID = '6M2mU6VzRCPCOjWihgO8Aw';
const SHOW_CREATORS_HOME_URL = `https://creators.spotify.com/home/show/${SHOW_ID}`;
const SHOW_CREATORS_EPISODES_URL = `https://creators.spotify.com/pod/show/${SHOW_ID}/episodes`;
const SHOW_CREATORS_WIZARD_URL = `https://creators.spotify.com/pod/show/${SHOW_ID}/episode/wizard`;
const SHOW_PUBLIC_URL = `https://open.spotify.com/show/${SHOW_ID}`;

const REPO_ROOT = path.resolve(__dirname, '..');
const CATALOG_PATH = path.join(REPO_ROOT, 'biblia-audio', 'data', 'catalog.json');
const WEB_AUDIO_DIR = path.join(REPO_ROOT, 'biblia-audio', 'audio');
const HISTORY_PATH = path.join(REPO_ROOT, 'data', 'spotify_published_history.json');

const DRIVE_MASTER_DIR = 'H:\\Mój dysk\\Biblia Audio Christian Culture (1)';
const DRIVE_READY_AUDIO_DIR = path.join(DRIVE_MASTER_DIR, 'gotowe_do_emisji');
const DRIVE_PRODUKCJA_DIR = path.join(DRIVE_MASTER_DIR, 'produkcja');
const DRIVE_EMISJA_GENESIS_DIR = 'H:\\Mój dysk\\OA - orkiestracja Agentowa\\Biblia Audio CC — Gotowe do Emisji\\01_Stary_Testament\\01_Ksiega_Rodzaju';
const DRIVE_EMISJA_EXODUS_DIR = 'H:\\Mój dysk\\OA - orkiestracja Agentowa\\Biblia Audio CC — Gotowe do Emisji\\01_Stary_Testament\\02_Ksiega_Wyjscia';
const DRIVE_EMISJA_LEVITICUS_DIR = 'H:\\Mój dysk\\OA - orkiestracja Agentowa\\Biblia Audio CC — Gotowe do Emisji\\01_Stary_Testament\\03_Ksiega_Kaplanska';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Pobiera aktualną listę opublikowanych odcinków bezpośrednio z publicznego API Spotify Pathfinder
 */
export async function fetchLiveSpotifyEpisodes(showId = SHOW_ID) {
  try {
    const embedRes = await fetch(`https://open.spotify.com/embed/show/${showId}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
      }
    });
    const html = await embedRes.text();
    const tokenMatch = html.match(/"accessToken":"([^"]+)"/);
    if (!tokenMatch) {
      throw new Error('Brak accessToken w odpowiedzi open.spotify.com/embed');
    }
    const token = tokenMatch[1];

    const allItems = [];
    let totalCount = 0;
    for (const offset of [0, 50]) {
      const variables = {
        uri: `spotify:show:${showId}`,
        offset,
        limit: 50
      };
      const extensions = {
        persistedQuery: {
          version: 1,
          sha256Hash: '8cc9fc7eed67de3da4db0ff6fd5eccf4d1ffd1fb3e5a3be12316f1b52ffab91d'
        }
      };
      const apiUrl = `https://api-partner.spotify.com/pathfinder/v2/query?operationName=queryShowEpisodes&variables=${encodeURIComponent(JSON.stringify(variables))}&extensions=${encodeURIComponent(JSON.stringify(extensions))}`;
      const apiRes = await fetch(apiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'app-platform': 'WebPlayer'
        }
      });
      const json = await apiRes.json();
      const pages = json?.data?.podcastUnionV2?.episodesV2;
      if (!pages || !Array.isArray(pages.items)) {
        if (offset === 0) throw new Error('Brak episodesV2.items w odpowiedzi Pathfinder API');
        break;
      }
      totalCount = pages.totalCount || totalCount;
      allItems.push(...pages.items);
      if (allItems.length >= totalCount) break;
    }

    const episodes = allItems.map((it) => {
      const d = it?.entity?.data || {};
      return {
        id: d.id,
        uri: d.uri,
        name: d.name,
        description: d.description || '',
        releaseDate: d.releaseDate?.isoString || null,
        durationMs: d.duration?.totalMilliseconds || null,
        durationSec: d.duration?.totalMilliseconds ? Math.round(d.duration.totalMilliseconds / 1000) : null
      };
    });

    return {
      totalCount: totalCount || episodes.length,
      episodes
    };
  } catch (err) {
    console.warn(`⚠️ Nie udało się pobrać listy z Pathfinder API (${err.message}). Używam lokalnej historii.`);
    if (fs.existsSync(HISTORY_PATH)) {
      const local = JSON.parse(fs.readFileSync(HISTORY_PATH, 'utf8'));
      return {
        totalCount: local.liveSpotifyTotalCount || (local.liveEpisodes || []).length,
        episodes: local.liveEpisodes || []
      };
    }
    return { totalCount: 0, episodes: [] };
  }
}

/**
 * Kanoniczny spis odcinków V7 Księgi Rodzaju + Psalmu 23
 */
export function buildV7EpisodesInventory() {
  const catalog = fs.existsSync(CATALOG_PATH)
    ? JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'))
    : [];

  const catalogByKey = new Map();
  for (const entry of catalog) {
    if (entry.book === 'genesis' || entry.book === 'exodus' || entry.book === 'leviticus') {
      catalogByKey.set(`${entry.book}-${Number(entry.chapter)}`, entry);
    }
  }

  // Zbierz wszystkie pliki MP3 Księgi Rodzaju, Wyjścia i Kapłańskiej z biblia-audio/audio oraz Drive
  const mp3Map = new Map();
  const scanDirs = [WEB_AUDIO_DIR, DRIVE_READY_AUDIO_DIR, DRIVE_EMISJA_GENESIS_DIR, DRIVE_EMISJA_EXODUS_DIR, DRIVE_EMISJA_LEVITICUS_DIR];

  for (const dir of scanDirs) {
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir)) {
      if ((file.startsWith('Ksiega_Rodzaju_') || file.startsWith('Ksiega_Wyjscia_') || file.startsWith('Ksiega_Kaplanska_')) && file.endsWith('_Biblia_Audio_CC.mp3')) {
        if (!mp3Map.has(file)) {
          mp3Map.set(file, path.join(dir, file));
        }
      }
    }
  }

  // Sprawdź również podkatalogi produkcja/GEN-XXX, EXO-XXX oraz LEV-XXX
  if (fs.existsSync(DRIVE_PRODUKCJA_DIR)) {
    for (const sub of fs.readdirSync(DRIVE_PRODUKCJA_DIR)) {
      const subDir = path.join(DRIVE_PRODUKCJA_DIR, sub);
      if (!fs.statSync(subDir).isDirectory()) continue;
      for (const file of fs.readdirSync(subDir)) {
        if ((file.startsWith('Ksiega_Rodzaju_') || file.startsWith('Ksiega_Wyjscia_') || file.startsWith('Ksiega_Kaplanska_')) && file.endsWith('_Biblia_Audio_CC.mp3')) {
          if (!mp3Map.has(file)) {
            mp3Map.set(file, path.join(subDir, file));
          }
        }
      }
    }
  }

  const FALLBACK_THEMES = {
    '1_1-19': 'Stworzenie Świata: Dni 1–4',
    '1_20-31_2_1-3': 'Stworzenie Człowieka i Szabat Boży',
    '2_4-25': 'Ogród Eden, Człowiek i Pierwsze Małżeństwo',
    '3_1-24': 'Kuszenie, Upadek Człowieka i Protoewangelia',
    '4_1-26': 'Kain i Abel, Potomkowie Kaina i Narodziny Seta',
    '5_1-32': 'Rodowód od Adama do Noego i Chodzenie Henocha z Bogiem',
    '6_1-22': 'Zepsucie Ziemi, Boża Łaska dla Noego i Nakaz Budowy Arki',
    '7_1-24': 'Wejście do Arki i Wody Potopu na Ziemi',
    '8_1-22': 'Opadnięcie Wód Potopu, Gołębica i Ołtarz Noego',
    '9_1-29': 'Przymierze Tęczy i Błogosławieństwo Noego',
    '10_1-32': 'Tablica Narodów — Potomkowie Sema, Chama i Jafeta',
    '11_1-32': 'Wieża Babel, Pomieszanie Języków i Rodowód Abrama',
    '12_1-20': 'Powołanie Abrama, Przymierze Błogosławieństwa i Próba w Egipcie',
    '13_1-18': 'Rozstanie Abrama z Lotem i Obietnica Ziemi Kanaan',
    '14_1-24': 'Uwolnienie Lota przez Abrama i Błogosławieństwo Melchizedeka',
    '15_1-21': 'Przymierze Boga z Abramem i Usprawiedliwienie z Wiary',
    '16_1-16': 'Hagar na Pustyni, Bóg Widzący i Narodziny Izmaela',
    '17_1-27': 'Przymierze Obrzezania, Nowe Imiona Abraham i Sara oraz Obietnica Izaaka',
    '18_1-33': 'Goście pod Dębami Mamre i Wstawiennicza Modlitwa Abrahama za Sodomą',
    '19_1-38': 'Sąd nad Sodomą i Gomorą oraz Ocalenie Lota',
    '20_1-18': 'Abraham i Sara w Gerarze u Króla Abimeleka',
    '21_1-34': 'Narodziny Izaaka, Oddalenie Hagar i Przymierze w Beer-Szebie',
    '22_1-24': 'Próba Wiary Abrahama na Górze Moria i Jahwe-Jireh',
    '23_1-20': 'Śmierć Sary i Zakup Jaskini Makpela w Hebronie',
    '24_1-67': 'Poszukiwanie Żony dla Izaaka i Rebeka przy Studni',
    '25_1-34': 'Śmierć Abrahama, Narodziny Ezawa i Jakuba oraz Pierworództwo',
    '26_1-35': 'Izaak w Gerarze, Studnie Abrahama i Przymierze w Beer-Szebie',
    '27_1-46': 'Błogosławieństwo Jakuba i Płacz Ezawa',
    '28_1-22': 'Drabina Jakuba w Betel, Przymierze PANA i Ślubowanie',
    '29_1-35': 'Jakub u Labana, Lea i Rachela',
    '30_1-43': 'Narodziny Synów Jakuba i Józefa oraz Błogosławieństwo PANA',
    '31_1-55': 'Powrót Jakuba do Kanaanu i Przymierze w Gilead',
    '32_1-32': 'Modlitwa Jakuba nad Jabbokiem, Walka z Bogiem w Peniel i Nowe Imię Izrael',
    '33_1-20': 'Pojednanie Jakuba i Ezawa',
    '34_1-31': 'Hańba Diny i Zemsta Synów Jakuba',
    '35_1-29': 'Powrót do Betel, Nowe Imię Izrael i Pożegnanie Racheli oraz Izaaka',
    '36_1-43': 'Ród Ezawa, Książęta Seiru i Królowie Edomu',
    '37_1-36': 'Sny Józefa, Zdrada Braci i Sprzedaż do Egiptu',
    '38_1-30': 'Juda i Tamar, Prawda, Skrucha oraz Narodziny Peresa i Zeracha',
    '39_1-23': 'Józef w Domu Potifara, Próba Wierności i Łaska PANA w Więzieniu',
    '40_1-23': 'Sny w Więzieniu, Wykładnia Józefa i Zapomnienie Podczaszego',
    '41_1-57': 'Sny Faraona, Wywyższenie Józefa i Ocalenie przed Głodem',
    '42_1-38': 'Bracia Józefa w Egipcie, Próba Uczciwości i Wyrzuty Sumienia',
    '43_1-34': 'Druga Podróż do Egiptu z Beniaminem i Uczta w Domu Józefa',
    '44_1-34': 'Srebrny Kielich Józefa i Wstawiennictwo Judy za Beniaminem',
    '45_1-28': 'Józef Daje się Poznać Braciom, Przebaczenie i Radość Jakuba',
    '46_1-34': 'Wędrówka do Egiptu, Boże Słowo w Beer-Szebie i Powitanie z Józefem'
  };

  const EXODUS_FALLBACK_THEMES = {
    '1_1-22': 'Ucisk Izraela w Egipcie i Wierność Położnych',
    '2_1-25': 'Narodziny Mojżesza, Ucieczka do Midian i Wołanie Izraela',
    '3_1-22': 'Płonący Krzak na Horebie i Imię JESTEM, KTÓRY JESTEM',
    '4_1-31': 'Znaki Mocy PANA, Powołanie Aarona i Powrót do Egiptu',
    '5_1-23': 'Mojżesz i Aaron przed Faraonem, Brak Słomy i Skarga do PANA',
    '6_1-30': 'Jestem PAN: Przymierze Wyzwolenia oraz Rodowód Mojżesza i Aarona',
    '7_1-25': 'Laska Aarona Zamieniona w Węża i Pierwsza Plaga Krwi na Nilu',
    '8_1-32': 'Plagi Żab, Wszy i Much oraz Zatwardziałość Faraona',
    '9_1-35': 'Zaraza na Stada, Wrzody oraz Plaga Gradu i Ognia',
    '10_1-29': 'Plaga Szarańczy, Trzy Dni Ciemności oraz Światło w Domach Izraela',
    '11_1-10': 'Zapowiedź Ostatniej Plagi i Różnica Między Egiptem a Izraelem',
    '12_1-51': 'Pascha PANA, Krew Baranka na Odrzwiach i Wyjście Izraela z Egiptu',
    '13_1-22': 'Poświęcenie Pierworodnych, Przaśny Chleb i Słup Obłoku oraz Ognia',
    '14_1-31': 'Przejście przez Morze Czerwone i Zagłada Wojsk Faraona',
    '15_1-27': 'Pieśń Mojżesza i Miriam oraz Uzdrowienie Wód Mary w Elim',
    '16_1-36': 'Manna z Nieba, Przepiórki i Święty Szabat dla PANA',
    '17_1-16': 'Woda ze Skały na Horebie i Walka z Amalekiem: PAN Moją Chorągwią',
    '18_1-27': 'Spotkanie z Teściem Jetrem, Świadectwo Wybawienia i Ustanowienie Sędziów',
    '19_1-25': 'Przybycie pod Górę Synaj, Królestwo Kapłanów i Zstąpienie PANA w Ogniu',
    '20_1-26': 'Dziesięć Przykazań (Dekalog), Bojaźń Boża na Synaju i Ołtarz Przymierza',
    '21_1-36': 'Prawa Przymierza: Służba, Świętość Życia, Sprawiedliwość i Odpowiedzialność',
    '22_1-31': 'Prawa Uczciwości, Restytucji i Bożej Troski o Bezbronnych oraz Świętość Ludu',
    '23_1-33': 'Sprawiedliwość w Sądzie, Miłosierdzie wobec Wroga, Święta PANA i Anioł Przymierza',
    '24_1-18': 'Przymierze Krwi pod Górą Synaj, Wizja Boga Izraela i Chwała w Ogniu',
    '25_1-40': 'Dary na Przybytek, Arka Przymierza, Stół Chlebów Pokładnych i Złoty Świecznik',
    '26_1-37': 'Konstrukcja Przybytku: Zasłony z Cherubinami, Deski z Akacji i Zasłona Miejsca Najświętszego',
    '27_1-21': 'Ołtarz Całopalenia z Miedzi, Dziedziniec Przybytku i Czysta Oliwa do Świecznika',
    '28_1-43': 'Święte Szaty Aarona, Efod, Pektorał Sądu, Urim i Tummim oraz Korona Świętości',
    '29_1-46': 'Poświęcenie Kapłanów, Ofiary Pojednania, Codzienny Baranek oraz Chwała PANA Pośród Izraela',
    '30_1-38': 'Ołtarz Kadzenia ze Złota, Okup za Duszę, Kadź Miedziana, Święty Olejek Namaszczenia i Kadzidło PANA',
    '31_1-18': 'Powołanie Besalela i Oholiaba, Święty Szabat i Kamienne Tablice Świadectwa',
    '32_1-35': 'Złoty Cielec, Złamane Tablice Przymierza i Wstawiennictwo Mojżesza',
    '33_1-23': 'Namiot Zgromadzenia, Oblicze PANA i Chwała w Rozpadlinie Skalnej',
    '34_1-35': 'Nowe Kamienne Tablice Przymierza, Objawienie Imienia PANA i Promienne Oblicze Mojżesza',
    '35_1-35': 'Święty Szabat, Dobrowolne Dary na Przybytek i Powołanie Besalela oraz Oholiaba',
    '36_1-38': 'Hojność Ludu Ponad Potrzeby, Zasłony z Cherubinami i Konstrukcja Przybytku',
    '37_1-29': 'Arka Przymierza, Przebłagalnia z Cherubinami, Stół, Złoty Świecznik i Ołtarz Kadzenia',
    '38_1-31': 'Ołtarz Całopalenia, Kadź Miedziana, Dziedziniec Przybytku i Wykaz Kruszców',
    '39_1-43': 'Święte Szaty Kapłańskie, Efod, Pektorał i Błogosławieństwo Mojżesza',
    '40_1-38': 'Ustawienie Przybytku, Chwała PANA Napełniająca Namiot i Obłok na Drodze'
  };

  const LEVITICUS_FALLBACK_THEMES = {
    '1_1-17': 'Powołanie z Namiotu Zgromadzenia i Prawo Ofiary Całopalnej',
    '2_1-16': 'Ofiara Pokarmowa, Sól Przymierza i Pierwociny',
    '3_1-17': 'Ofiara Pojednania z Bydła i Trzody dla PANA',
    '4_1-35': 'Ofiara za Grzech Nieświadomy Kapłana, Zgromadzenia, Przełożonego i Ludu',
    '5_1-19': 'Ofiara za Przewinienie, Wyznanie Grzechów i Zadośćuczynienie',
    '6_1-30': 'Prawo Całopalenia, Nieustanny Ogień na Ołtarzu i Ofiara Pokarmowa',
    '7_1-38': 'Prawo Ofiary za Przewinienie, Ofiary Pojednawczej i Zakaz Tłuszczu oraz Krwi',
    '8_1-36': 'Poświęcenie Aarona i Jego Synów na Kapłanów PANA',
    '9_1-24': 'Pierwsza Służba Aarona i Ogień Chwały PANA',
    '10_1-20': 'Obcy Ogień Nadaba i Abihu oraz Świętość Służby',
    '11_1-47': 'Czyste i Nieczyste oraz Wezwanie do Świętości PANA',
    '12_1-8': 'Prawo Oczyszczenia po Narodzinach, Obrzezanie Ósmego Dnia i Ofiara Pojednania',
    '13_1-59': 'Prawo Dotyczące Trądu, Rozeznawania Kapłana i Czystości Obozu',
    '14_1-57': 'Obrzęd Oczyszczenia Trędowatego i Odnowienie Domu',
    '15_1-33': 'Prawo Czystości Ciała i Troska o Świętość Przybytku',
    '16_1-34': 'Dzień Przebłagania, Miejsce Najświętsze i Kozioł dla Azazela',
    '17_1-16': 'Świętość Krwi, Ofiary Przed Namiotem i Przebłaganie za Duszę',
    '18_1-30': 'Świętość Życia, Czystość Rodziny i Przestroga Przed Obyczajami Narodów',
    '19_1-37': 'Świętość w Codzienności, Sprawiedliwość Społeczna i Miłość Bliźniego',
    '20_1-27': 'Świętość Narodu, Sąd nad Bałwochwalstwem i Oddzielenie dla PANA',
    '21_1-24': 'Świętość Kapłanów PANA, Godność Służby i Czystość Świątyni',
    '22_1-33': 'Świętość Ofiar, Czystość Rzeczy Poświęconych i Chwała Imienia PANA',
    '23_1-44': 'Uroczyste Święta PANA: Szabat, Pascha, Pięćdziesiątnica, Dzień Przebłagania i Święto Namiotów',
    '24_1-23': 'Czysta Oliwa Świecznika, Chleby Pokładne, Świętość Imienia PANA i Prawo Sprawiedliwości'
  };

  const items = [];
  for (const [mp3File, mp3Path] of mp3Map.entries()) {
    const isExodus = mp3File.startsWith('Ksiega_Wyjscia_');
    const isLeviticus = mp3File.startsWith('Ksiega_Kaplanska_');
    const bookKey = isLeviticus ? 'leviticus' : (isExodus ? 'exodus' : 'genesis');
    const bookDisplay = isLeviticus ? 'Księga Kapłańska' : (isExodus ? 'Księga Wyjścia' : 'Księga Rodzaju');
    const bookShort = isLeviticus ? 'Kpł' : (isExodus ? 'Wj' : 'Rdz');
    const bookPrefix = isLeviticus ? 'Ksiega_Kaplanska_' : (isExodus ? 'Ksiega_Wyjscia_' : 'Ksiega_Rodzaju_');
    const emissionDir = isLeviticus ? DRIVE_EMISJA_LEVITICUS_DIR : (isExodus ? DRIVE_EMISJA_EXODUS_DIR : DRIVE_EMISJA_GENESIS_DIR);

    const core = mp3File.replace(new RegExp(`^${bookPrefix}`), '').replace(/_Biblia_Audio_CC\.mp3$/, '');
    const parts = core.split('_');
    const chapterNum = Number(parts[0]);
    const versesSlug = parts.slice(1).join('_');

    let code = `${isLeviticus ? 'LEV' : (isExodus ? 'EXO' : 'GEN')}-${String(chapterNum).padStart(3, '0')}`;
    if (!isExodus && !isLeviticus && core === '1_1-19') code = 'GEN-001-A';
    if (!isExodus && !isLeviticus && core === '1_20-31_2_1-3') code = 'GEN-001-B';

    const metaFileName = `${bookPrefix}${core}_metadata.json`;
    const metaPath = path.join(emissionDir, metaFileName);
    let meta = null;
    if (fs.existsSync(metaPath)) {
      try {
        meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      } catch {}
    }

    const catEntry = catalogByKey.get(`${bookKey}-${chapterNum}`);
    const theme = (isLeviticus ? LEVITICUS_FALLBACK_THEMES[core] : (isExodus ? EXODUS_FALLBACK_THEMES[core] : FALLBACK_THEMES[core])) || meta?.theme || catEntry?.description || `${bookDisplay} ${chapterNum}`;
    const verseLabel = (!isExodus && core === '1_20-31_2_1-3')
      ? '1:20–31; 2:1–3'
      : `${chapterNum}:${versesSlug.replace(/-/g, '–')}`;

    const spotifyTitle = `${bookDisplay} ${verseLabel} (UBG) — ${theme} | Biblia Audio CC | polskieradio.cc`;

    const spotifyDescription = meta?.description
      ? meta.description.replace(/\s*\[4K UHD\]/g, '').replace(/film/g, 'odcinek')
      : [
          `📖 ${spotifyTitle}`,
          '',
          catEntry?.description && !catEntry.description.startsWith('Kolejny rozdział')
            ? catEntry.description
            : `Słuchowisko biblijne Christian Culture — ${bookDisplay} ${verseLabel} (${theme}) w przekładzie Uwspółcześnionej Biblii Gdańskiej (UBG).`,
          '',
          '🌐 OFICJALNY EKOSYSTEM CHRISTIAN CULTURE:',
          '• Słuchaj całej Biblii Audio online: https://polskieradio.cc/biblia-audio',
          '• Interlinearna MojaBiblia z kodami Stronga: https://polskieradio.cc/mojabiblia',
          '• Strona Główna & Radio 24/7: https://polskieradio.cc',
          '• Portal Społecznościowy LUMINA: https://polskieradio.cc/lumina',
          '• Wspieraj Misję CC: https://polskieradio.cc/wspieraj',
          '',
          '🎙️ PRODUKCJA:',
          '• Przekład: Uwspółcześniona Biblia Gdańska (UBG)',
          '• Reżyseria audio & mastering: Christian Culture Studio (-16.0 LUFS Broadcast, 320 kbps)',
          '• Kierownictwo misji: Cezary Rogowski'
        ].join('\n');

    const video4kPath = path.join(emissionDir, `${bookPrefix}${core}_Biblia_Audio_CC_4K.mp4`);
    const shortsPath = path.join(emissionDir, `${bookPrefix}${core}_Biblia_Audio_CC_Shorts_9x16.mp4`);

    const stat = fs.statSync(mp3Path);

    items.push({
      code,
      book: bookKey,
      bookShort,
      chapter: chapterNum,
      core,
      verseLabel,
      theme,
      mp3File,
      mp3Path,
      mp3SizeMb: Number((stat.size / (1024 * 1024)).toFixed(2)),
      producedAt: stat.mtime.toISOString(),
      webStatus: catEntry?.status || 'unknown',
      has4kVideo: fs.existsSync(video4kPath),
      hasShortsVideo: fs.existsSync(shortsPath),
      spotifyTitle,
      spotifyDescription
    });
  }

  // Sortowanie chronologiczne (najpierw Księga Rodzaju, potem Księga Wyjścia, potem Księga Kapłańska)
  items.sort((a, b) => {
    const order = (x) => (x.book === 'leviticus' ? 2 : (x.book === 'exodus' ? 1 : 0));
    if (order(a) !== order(b)) return order(a) - order(b);
    if (a.chapter !== b.chapter) return a.chapter - b.chapter;
    return a.code.localeCompare(b.code);
  });

  return items;
}

/**
 * Sprawdza czy dany odcinek V7 znajduje się już na Spotify (po tytule lub kodzie rozdziału)
 */
export function isEpisodeOnSpotify(v7Item, liveEpisodes, localPublished = []) {
  const isExodus = v7Item.book === 'exodus' || String(v7Item.code || '').startsWith('EXO-');
  const isLeviticus = v7Item.book === 'leviticus' || String(v7Item.code || '').startsWith('LEV-');
  const chapterRegex = isLeviticus
    ? new RegExp(`(Księga\\s+Kapłańska|Kapłańska)\\s+${v7Item.chapter}\\b`, 'i')
    : isExodus
      ? new RegExp(`(Księga\\s+Wyjścia|Wyjścia)\\s+${v7Item.chapter}\\b`, 'i')
      : new RegExp(`(Księga\\s+Rodzaju|Rodzaju)\\s+${v7Item.chapter}\\b`, 'i');
  for (const ep of liveEpisodes) {
    if (chapterRegex.test(ep.name || '')) {
      if (!isExodus && v7Item.chapter === 1) {
        if (v7Item.code === 'GEN-001-A' && /1[:.,]1[-–]19/.test(ep.name)) return { matched: true, source: 'spotify_live', episode: ep };
        if (v7Item.code === 'GEN-001-B' && /1[:.,]20[-–]31/.test(ep.name)) return { matched: true, source: 'spotify_live', episode: ep };
        if (!/1[:.,](1[-–]19|20[-–]31)/.test(ep.name)) return { matched: true, source: 'spotify_live', episode: ep };
      } else {
        return { matched: true, source: 'spotify_live', episode: ep };
      }
    }
  }
  for (const loc of localPublished) {
    if (loc.code === v7Item.code || loc.mp3File === v7Item.mp3File) {
      return { matched: true, source: 'local_history', episode: loc };
    }
  }
  return { matched: false, source: null, episode: null };
}

/**
 * Pełny audyt zaległości Spotify względem wyprodukowanych odcinków Biblia Audio V7
 */
export async function runSpotifyBacklogAudit({ saveHistory = true } = {}) {
  const live = await fetchLiveSpotifyEpisodes(SHOW_ID);
  const v7Items = buildV7EpisodesInventory();

  let existingLocalPublished = [];
  if (fs.existsSync(HISTORY_PATH)) {
    try {
      const prev = JSON.parse(fs.readFileSync(HISTORY_PATH, 'utf8'));
      existingLocalPublished = Array.isArray(prev.v7Published) ? prev.v7Published : [];
    } catch {}
  }

  const backlog = [];
  const publishedV7 = [];

  for (const item of v7Items) {
    const check = isEpisodeOnSpotify(item, live.episodes, existingLocalPublished);
    if (check.matched) {
      publishedV7.push({ ...item, spotifyMatch: check.episode, matchSource: check.source });
    } else {
      backlog.push(item);
    }
  }

  // Podsumowanie serii historycznych na Spotify
  const seriesSummary = {
    przypowiesci: live.episodes.filter((e) => /Przypowieści/i.test(e.name)).length,
    objawienie: live.episodes.filter((e) => /Objawienie/i.test(e.name)).length,
    psalmy: live.episodes.filter((e) => /Psalm/i.test(e.name)).length,
    ewangeliaJana: live.episodes.filter((e) => /Ewangelia Jana/i.test(e.name)).length,
    ksiegaRodzaju: live.episodes.filter((e) => /Rodzaju/i.test(e.name)).length
  };

  const latestOnSpotify = live.episodes[0] || null;

  const historyPayload = {
    version: '1.0.0',
    showId: SHOW_ID,
    showName: 'Biblia Audio Christian Culture',
    creatorsUrl: SHOW_CREATORS_HOME_URL,
    publicUrl: SHOW_PUBLIC_URL,
    auditedAt: new Date().toISOString(),
    liveSpotifyTotalCount: live.totalCount,
    latestOnSpotify,
    seriesSummaryOnSpotify: seriesSummary,
    v7InventoryTotal: v7Items.length,
    v7PublishedCount: publishedV7.length,
    v7BacklogCount: backlog.length,
    v7Published: existingLocalPublished,
    v7Backlog: backlog.map((b) => ({
      code: b.code,
      chapter: b.chapter,
      verseLabel: b.verseLabel,
      theme: b.theme,
      mp3File: b.mp3File,
      mp3SizeMb: b.mp3SizeMb,
      producedAt: b.producedAt,
      webStatus: b.webStatus,
      has4kVideo: b.has4kVideo,
      hasShortsVideo: b.hasShortsVideo,
      spotifyTitle: b.spotifyTitle
    })),
    liveEpisodes: live.episodes
  };

  if (saveHistory) {
    fs.mkdirSync(path.dirname(HISTORY_PATH), { recursive: true });
    fs.writeFileSync(HISTORY_PATH, JSON.stringify(historyPayload, null, 2), 'utf8');
  }

  return {
    historyPayload,
    v7Items,
    backlog,
    publishedV7
  };
}

/**
 * Publikacja pojedynczego odcinka na Spotify for Creators przez Playwright
 */
export async function publishEpisodeToSpotify(episodeItem, { headless = true, existingSession = null } = {}) {
  console.log(`\n🎙️ [SPOTIFY] Rozpoczynam publikację odcinka ${episodeItem.code}: ${episodeItem.spotifyTitle}`);
  if (!fs.existsSync(episodeItem.mp3Path)) {
    throw new Error(`Brak pliku MP3: ${episodeItem.mp3Path}`);
  }

  const session = existingSession || (await launchStudio({ headless }));
  const { ctx, page } = session;

  try {
    await page.goto(SHOW_CREATORS_HOME_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(3000);

    // Automatyczne odświeżenie sesji przez Google SSO w profilu .youtube_browser_profile
    if (page.url().includes('accounts.spotify.com') || page.url().includes('/login')) {
      const googleBtn = page.locator('button:has-text("Google"), a:has-text("Google")').first();
      if (await googleBtn.isVisible().catch(() => false)) {
        console.log('   🔄 [Auto-SSO] Sesja wygasła — loguję automatycznie przez Google SSO...');
        await googleBtn.click();
        await sleep(6000);
        const acc = page.locator('[data-identifier]').first();
        if (await acc.isVisible().catch(() => false)) {
          await acc.click();
          await sleep(6000);
        }
      }
    }

    if (page.url().includes('accounts.spotify.com') || page.url().includes('/login')) {
      throw new Error(
        'SPOTIFY_AUTH_REQUIRED: Sesja Spotify for Creators nie jest zalogowana w profilu przeglądarki. Uruchom: node scripts/publish_spotify_biblia_audio.mjs --login'
      );
    }

    // Zamknij baner OneTrust (cookies), który potrafi zasłonić dolny pasek z przyciskiem "Dalej" / "Opublikuj"
    async function dismissCookieBanner() {
      const acceptBtn = page.locator('#onetrust-accept-btn-handler, button#onetrust-accept-btn-handler').first();
      if (await acceptBtn.isVisible().catch(() => false)) {
        await acceptBtn.click({ force: true }).catch(() => {});
        await sleep(1000);
      }
      await page.evaluate(() => {
        const sdk = document.getElementById('onetrust-consent-sdk');
        if (sdk) sdk.remove();
      }).catch(() => {});
    }

    // Usuń ewentualne niedokończone szkice ("Wersja robocza" / "Bez tytułu") przed nowym wgraniem
    async function cleanupDraftsIfAny() {
      await page.goto(SHOW_CREATORS_EPISODES_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await sleep(3500);
      await dismissCookieBanner();
      for (let pass = 0; pass < 3; pass++) {
        const draftRow = page.locator('tr:has-text("Wersja robocza"), tr:has-text("Draft")').first();
        if (!(await draftRow.isVisible().catch(() => false))) break;
        const menuBtn = draftRow.locator('button').last();
        await menuBtn.click().catch(() => {});
        await sleep(1000);
        const delItem = page.locator('[role="menuitem"]:has-text("Usuń"), button:has-text("Usuń"), a:has-text("Usuń")').first();
        if (await delItem.isVisible().catch(() => false)) {
          await delItem.click();
          await sleep(1200);
          const confirmDel = page.locator('[role="dialog"] button[data-encore-id="buttonPrimary"], [role="dialog"] button:has-text("Tak, usuń"), [role="dialog"] button:has-text("Usuń")').first();
          if (await confirmDel.isVisible().catch(() => false)) {
            await confirmDel.click();
            await sleep(2500);
            console.log('   🧹 Usunięto niedokończony szkic (Wersja robocza)');
          }
        } else {
          break;
        }
      }
    }

    await cleanupDraftsIfAny();

    // Przejdź bezpośrednio do kreatora nowego odcinka dla show 6M2mU6VzRCPCOjWihgO8Aw (Biblia Audio Christian Culture)
    await page.goto(SHOW_CREATORS_WIZARD_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(4000);
    await dismissCookieBanner();

    // 1. Wgraj plik MP3 (Krok 1: Prześlij)
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.waitFor({ state: 'attached', timeout: 30000 });
    await fileInput.setInputFiles(episodeItem.mp3Path);
    console.log(`   📤 Wgrano plik MP3: ${episodeItem.mp3File} (${episodeItem.mp3SizeMb} MB)`);
    await sleep(4000);
    await dismissCookieBanner();

    // 2. Wypełnij tytuł odcinka (Krok 2: Szczegóły -> input#title-input[name="title"])
    const titleInput = page
      .locator('input#title-input[name="title"], input[name="title"], input[placeholder*="Nazwij swój odcinek" i], input[placeholder*="title" i]')
      .first();
    await titleInput.waitFor({ state: 'visible', timeout: 30000 });
    await titleInput.fill(episodeItem.spotifyTitle.slice(0, 200));

    // 3. Wypełnij opis odcinka ([contenteditable="true"][name="description"][role="textbox"])
    const descEditor = page
      .locator('[contenteditable="true"][name="description"], [contenteditable="true"][role="textbox"], textarea[name="description"]')
      .first();
    await descEditor.waitFor({ state: 'visible', timeout: 30000 });
    await descEditor.click();
    await page.keyboard.press('Control+A');
    await page.keyboard.insertText(episodeItem.spotifyDescription.slice(0, 3950));
    await sleep(1500);
    await dismissCookieBanner();

    // 4. Kliknij Dalej / Next (Krok 2 -> Krok 3: button[form="details-form"]) i poczekaj na przetworzenie audio
    const nextBtn = page.locator('button[form="details-form"], button[data-encore-id="buttonPrimary"]:has-text("Dalej"), button:has-text("Dalej"), button:has-text("Next")').first();
    if (await nextBtn.isVisible().catch(() => false)) {
      for (let i = 0; i < 90; i++) {
        const disabled = await nextBtn.isDisabled().catch(() => false);
        if (!disabled) break;
        await sleep(2000);
      }
      await dismissCookieBanner();
      await nextBtn.click();
      await sleep(4000);
    }

    // 5. Krok 3 (Zweryfikuj -> review-form): Zaznacz wymagane pole "Data publikacji*: Teraz" (input#publish-date-now)
    await dismissCookieBanner();
    const terazInput = page.locator('input#publish-date-now[name="wizardPublishDateSelection"]').first();
    const terazLabel = page.locator('label[for="publish-date-now"], label:has-text("Teraz")').first();
    if (await terazLabel.isVisible().catch(() => false)) {
      await terazLabel.click({ force: true }).catch(() => {});
    }
    if (!(await terazInput.isChecked().catch(() => false))) {
      await terazInput.check({ force: true }).catch(() => {});
    }
    await sleep(1500);

    // 6. Kliknij Opublikuj / Publish (button[form="review-form"]) — czekaj do 15 minut na zakończenie uploadu i transkodowania
    const publishBtn = page
      .locator('button[form="review-form"], button[data-encore-id="buttonPrimary"]:has-text("Opublikuj"), button:has-text("Opublikuj"), button:has-text("Publish")')
      .first();
    for (let i = 0; i < 450; i++) {
      const visible = await publishBtn.isVisible().catch(() => false);
      const disabled = await publishBtn.isDisabled().catch(() => true);
      if (visible && !disabled) break;
      if (i > 0 && i % 15 === 0) {
        console.log(`   ⏳ Oczekiwanie na przesłanie i przetworzenie audio na Spotify (${i * 2}s)...`);
      }
      await sleep(2000);
    }
    await dismissCookieBanner();
    await publishBtn.click();
    await sleep(7000);

    // 7. Weryfikacja w tabeli odcinków, że status to "Opublikowano" (a nie "Wersja robocza")
    await page.goto(SHOW_CREATORS_EPISODES_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(4000);
    const firstRowText = await page.locator('tr').nth(1).innerText().catch(() => '');
    if (!firstRowText.includes('Opublikowano') && !firstRowText.includes('Published')) {
      throw new Error(`Weryfikacja po publikacji nie powiodła się. Wiersz tabeli: ${firstRowText.replace(/\s+/g, ' ')}`);
    }

    console.log(`   ✅ Opublikowano na Spotify for Creators: ${episodeItem.spotifyTitle}`);

    // Zapisz w historii
    const history = fs.existsSync(HISTORY_PATH)
      ? JSON.parse(fs.readFileSync(HISTORY_PATH, 'utf8'))
      : { version: '1.0.0', v7Published: [] };
    history.v7Published = Array.isArray(history.v7Published) ? history.v7Published : [];
    history.v7Published.push({
      code: episodeItem.code,
      chapter: episodeItem.chapter,
      mp3File: episodeItem.mp3File,
      spotifyTitle: episodeItem.spotifyTitle,
      publishedAt: new Date().toISOString(),
      url: page.url()
    });
    fs.writeFileSync(HISTORY_PATH, JSON.stringify(history, null, 2), 'utf8');

    return { ok: true, code: episodeItem.code, url: page.url() };
  } finally {
    if (!existingSession) {
      await ctx.close();
    }
  }
}

/**
 * Interaktywne logowanie do Spotify for Creators w profilu .youtube_browser_profile
 */
async function runInteractiveLogin() {
  console.log(`\n🔐 [SPOTIFY LOGIN] Otwieram okno Chrome dla Spotify for Creators: ${SHOW_CREATORS_HOME_URL}`);
  console.log('👉 Zaloguj się na konto Spotify powiązane z podcastem "Biblia Audio Christian Culture".');
  const { ctx, page } = await launchStudio({
    headless: false
  });
  try {
    await page.goto(SHOW_CREATORS_HOME_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    for (let i = 0; i < 150; i++) {
      await sleep(2000);
      const url = page.url();
      if (url.includes('creators.spotify.com') && !url.includes('login') && !url.includes('accounts.spotify.com')) {
        console.log(`✅ Zalogowano pomyślnie! Aktywny panel: ${url}`);
        await sleep(3000);
        return;
      }
    }
    console.log('⏳ Upłynął limit czasu oczekiwania na logowanie.');
  } finally {
    await ctx.close();
  }
}

async function main() {
  const args = process.argv.slice(2);
  const isLogin = args.includes('--login');
  const isBatch = args.includes('--batch');
  const epIdx = args.indexOf('--episode');
  const targetEpisodeArg = epIdx !== -1 ? args[epIdx + 1] : null;
  const limitIdx = args.indexOf('--limit');
  const batchLimit = limitIdx !== -1 ? Number(args[limitIdx + 1]) : 999;

  if (isLogin) {
    await runInteractiveLogin();
    return;
  }

  const { historyPayload, backlog } = await runSpotifyBacklogAudit({ saveHistory: true });

  console.log('============================================================================');
  console.log(`🎧 AUDYT SPOTIFY FOR CREATORS — ${historyPayload.showName} (${SHOW_ID})`);
  console.log('============================================================================');
  console.log(`• Odcinków łącznie na Spotify:      ${historyPayload.liveSpotifyTotalCount}`);
  if (historyPayload.latestOnSpotify) {
    console.log(`• Ostatni odcinek na Spotify:       "${historyPayload.latestOnSpotify.name}"`);
    console.log(`• Data ostatniej publikacji:        ${historyPayload.latestOnSpotify.releaseDate}`);
  }
  console.log(`• Rozkład serii na Spotify:         Psalmy: ${historyPayload.seriesSummaryOnSpotify.psalmy}, Ew. Jana: ${historyPayload.seriesSummaryOnSpotify.ewangeliaJana}, Obj. Jana: ${historyPayload.seriesSummaryOnSpotify.objawienie}, Przypowieści: ${historyPayload.seriesSummaryOnSpotify.przypowiesci}, Księga Rodzaju: ${historyPayload.seriesSummaryOnSpotify.ksiegaRodzaju}`);
  console.log(`• Wyprodukowane odcinki V7 (Rdz):   ${historyPayload.v7InventoryTotal}`);
  console.log(`• Opublikowane V7 na Spotify:       ${historyPayload.v7PublishedCount}`);
  console.log(`• ZALEGŁOŚCI DO PUBLIKACJI (V7):    ${historyPayload.v7BacklogCount} odcinków`);
  console.log('----------------------------------------------------------------------------');

  if (backlog.length > 0) {
    console.log('📋 LISTA ZALEGŁYCH ODCINKÓW V7 DO PUBLIKACJI NA SPOTIFY:');
    for (const b of backlog) {
      const flags = [
        `WWW:${b.webStatus}`,
        b.has4kVideo ? '4K:OK' : '4K:BRAK',
        b.hasShortsVideo ? 'Shorts:OK' : 'Shorts:BRAK'
      ].join(' | ');
      console.log(`  [${b.code}] ${b.bookShort || 'Rdz'} ${b.verseLabel} — ${b.theme} (${b.mp3SizeMb} MB) [${flags}]`);
    }
  }

  if (targetEpisodeArg) {
    const match = backlog.find(
      (b) =>
        b.code.toLowerCase() === targetEpisodeArg.toLowerCase() ||
        b.mp3File.toLowerCase().includes(targetEpisodeArg.toLowerCase()) ||
        `${b.book || 'genesis'}-${b.chapter}` === targetEpisodeArg.toLowerCase()
    );
    if (!match) {
      console.log(`ℹ️ Odcinek "${targetEpisodeArg}" nie znajduje się na liście zaległości lub jest już opublikowany.`);
      return;
    }
    await publishEpisodeToSpotify(match);
    return;
  }

  if (isBatch) {
    const toPublish = backlog.slice(0, batchLimit);
    console.log(`\n🚀 [BATCH] Publikuję jednym ciągiem ${toPublish.length} z ${backlog.length} zaległych odcinków...`);
    let session = await launchStudio({ headless: true });
    let publishedCount = 0;
    try {
      for (let idx = 0; idx < toPublish.length; idx++) {
        const item = toPublish[idx];
        console.log(`\n=== [${idx + 1}/${toPublish.length}] ${item.code} (Rdz ${item.verseLabel}) ===`);
        for (let attempt = 1; attempt <= 2; attempt++) {
          try {
            await publishEpisodeToSpotify(item, { headless: true, existingSession: session });
            publishedCount++;
            break;
          } catch (err) {
            console.warn(`⚠️ [Próba ${attempt}/2] Błąd przy odcinku ${item.code}: ${err.message}`);
            try { await session.ctx.close(); } catch {}
            await sleep(3000);
            session = await launchStudio({ headless: true });
            if (attempt === 2) {
              throw err;
            }
          }
        }
        await sleep(3000);
      }
      console.log(`\n🎉 [BATCH UKOŃCZONY] Pomyślnie opublikowano ${publishedCount}/${toPublish.length} odcinków na Spotify for Creators!`);
    } finally {
      try { await session.ctx.close(); } catch {}
      await runSpotifyBacklogAudit({ saveHistory: true });
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error(`❌ Błąd: ${err.message}`);
    process.exit(1);
  });
}
