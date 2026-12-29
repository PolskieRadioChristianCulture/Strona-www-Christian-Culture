import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

// Reuse canonical CSS from build-polonia-cities.mjs for 100% visual parity
const polSrc = fs.readFileSync(path.join(ROOT, 'scripts', 'build-polonia-cities.mjs'), 'utf8');
const cssMatch = polSrc.match(/const CSS = `([\s\S]*?)`;/);
if (!cssMatch) throw new Error('Could not extract CSS from build-polonia-cities.mjs');
const CSS = cssMatch[1] + `
  .local-art{background:#fff;border:1px solid var(--line);border-top:4px solid var(--crimson);border-radius:16px;padding:28px 30px;display:grid;gap:14px}
  .local-art h2{margin:0;font:700 clamp(22px,2.5vw,29px)/1.22 'Merriweather',Georgia,serif;color:var(--ink)}
  .local-art p{margin:0;font-size:16px;line-height:1.72;color:#2c313a}
  .local-art-prayer{background:#fcf9f2;border-left:4px solid var(--gold);border-radius:0 12px 12px 0;padding:16px 18px;font-size:15px;line-height:1.65;color:#1f242d}
  .local-art-prayer strong{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#8a6d2f;margin-bottom:4px}
  .local-art-cta{display:flex;flex-wrap:wrap;gap:10px;padding-top:4px}
  @media(max-width:960px){.local-art{padding:20px 18px}}
`;

const PROMO_TILES = [
  { title: 'Wyszukiwarka AI Christian Culture', href: '/wyszukiwarka', img: '/images/news/promo/wyszukiwarka-ai.jpg' },
  { title: 'Biblia Christian Culture', href: '/biblia-christian-culture/', img: '/images/news/promo/biblia-cc.jpg' },
  { title: 'Poranki z Jezusem — 365 dni', href: '/bozeporanki', img: '/images/news/promo/poranki-z-jezusem.jpg' },
  { title: 'Polskie Radio Christian Culture', href: '/', img: '/images/news/promo/polskie-radio-cc.jpg' },
  { title: 'Akademia Biblijna', href: '/akademia', img: '/images/news/promo/akademia-biblijna.jpg' },
  { title: 'Dobrze, że jesteś', href: '/dobrze-ze-jestes', img: '/images/news/promo/dobrze-ze-jestes.jpg' },
  { title: 'Kino Chrześcijańskie VOD', href: '/vod', img: '/images/news/promo/kino-vod.jpg' },
  { title: 'Sklep Christian Culture', href: '/sklep', img: '/images/news/promo/sklep-cc.jpg' },
  { title: 'ogłośTO', href: '/ogloszenia', img: '/images/news/promo/oglos-to.jpg' },
  { title: 'Fundacja & wspieramTO', href: '/wspieraj', img: '/images/news/promo/fundacja-wspieramto.jpg' }
];

const UI = {
  pl: {
    tickerBadge: 'AKTUALNOŚCI', liveRadio: 'Radio Live', listen: 'Słuchaj radia na żywo',
    archive: 'Wiadomości Audio', tablica: 'Tablica CC', searchAria: 'Szukaj',
    weatherFallback: 'Pogoda chwilowo niedostępna', wind: 'wiatr',
    updated: 'Aktualizacja: 29 grudnia 2026 r.',
    verseEyebrow: 'Werset dnia • BCC', verseChip: 'Biblia Christian Culture',
    prayerEyebrow: 'Modlitwa za miasto', share: 'udostępniamTO', copy: 'Kopiuj link', copied: 'Skopiowano!',
    addPrayer: 'Dodaj intencję na Tablicy CC',
    radioEyebrow: 'RADIO NA ŻYWO • 24/7',
    radioDesc: 'Christian Culture Global — transmisja na żywo 24/7 z dobrą nowiną i muzyką uwielbienia.',
    radioConnecting: 'Łączenie z Christian Culture Global…',
    radioPaused: 'Wstrzymano — naciśnij Play, aby wznowić transmisję.',
    radioErr: 'Nie udało się uruchomić strumienia — spróbuj ponownie.',
    radioPlaying: 'Na żywo: Christian Culture Global',
    radioArchiveBtn: 'Archiwum Wiadomości Audio',
    volume: 'Głośność', promoHead: 'Polecane w Christian Culture',
    localArtEyebrow: 'Artykuł lokalny • Christian Culture',
    prayerLabel: 'Modlitwa', reportAlt: 'Zgłoś swoje miasto! kontakt@polskieradio.cc',
    reportSubj: 'Zgłoszenie miasta', bibleBtn: 'Biblia Audio', boardBtn: 'Tablica CC',
    switchAria: 'Przełącz na wersję lokalną', artDate: '29 grudnia 2026 r.'
  },
  en: {
    tickerBadge: 'LOCAL NEWS', liveRadio: 'Radio Live', listen: 'Listen Live',
    archive: 'Audio News (PL)', tablica: 'Community Board', searchAria: 'Search',
    weatherFallback: 'Weather temporarily unavailable', wind: 'wind',
    updated: 'Updated: 29 December 2026',
    verseEyebrow: 'Verse of the Day', verseChip: 'Reference only',
    prayerEyebrow: 'Prayer for the city', share: 'Share', copy: 'Copy link', copied: 'Copied!',
    addPrayer: 'Add a prayer request',
    radioEyebrow: 'LIVE RADIO • 24/7',
    radioDesc: 'Christian Culture Global — live 24/7 broadcast in English and Polish.',
    radioConnecting: 'Connecting to Christian Culture Global…',
    radioPaused: 'Paused — press Play to resume live radio.',
    radioErr: 'Could not start stream — try again.',
    radioPlaying: 'Live now: Christian Culture Global',
    radioArchiveBtn: 'Audio News Archive (PL)',
    volume: 'Volume', promoHead: 'Recommended in Christian Culture',
    localArtEyebrow: 'Local reflection • Christian Culture',
    prayerLabel: 'Prayer', reportAlt: 'Tell us your city! kontakt@polskieradio.cc',
    reportSubj: 'City submission', bibleBtn: 'Audio Bible', boardBtn: 'Board',
    switchAria: 'Switch to Polish version', artDate: '29 December 2026'
  },
  de: {
    tickerBadge: 'NACHRICHTEN', liveRadio: 'Radio Live', listen: 'Live hören',
    archive: 'Audio-News (PL)', tablica: 'Pinnwand', searchAria: 'Suchen',
    weatherFallback: 'Wetter vorübergehend nicht verfügbar', wind: 'Wind',
    updated: 'Aktualisiert: 29. Dezember 2026',
    verseEyebrow: 'Bibelvers des Tages', verseChip: 'Nur Verweis',
    prayerEyebrow: 'Gebet für die Stadt', share: 'Teilen', copy: 'Link kopieren', copied: 'Kopiert!',
    addPrayer: 'Gebetsanliegen hinzufügen',
    radioEyebrow: 'LIVE-RADIO • 24/7',
    radioDesc: 'Christian Culture Global — Live-Sendung 24/7. Hinweis: Radio auf Englisch und Polnisch; Audio-Nachrichtenarchiv auf Polnisch.',
    radioConnecting: 'Verbindung zu Christian Culture Global…',
    radioPaused: 'Pausiert — Play drücken zum Fortsetzen.',
    radioErr: 'Stream konnte nicht gestartet werden.',
    radioPlaying: 'Jetzt live: Christian Culture Global',
    radioArchiveBtn: 'Audio-News-Archiv (PL)',
    volume: 'Lautstärke', promoHead: 'Empfohlen bei Christian Culture',
    localArtEyebrow: 'Lokaler Impuls • Christian Culture',
    prayerLabel: 'Gebet', reportAlt: 'Stadt vorschlagen! kontakt@polskieradio.cc',
    reportSubj: 'Stadtvorschlag', bibleBtn: 'Hörbibel', boardBtn: 'Pinnwand',
    switchAria: 'Zur polnischen Version wechseln', artDate: '29. Dezember 2026'
  },
  no: {
    tickerBadge: 'NYHETER', liveRadio: 'Radio Live', listen: 'Lytt direkte',
    archive: 'Lydnyheter (PL)', tablica: 'Oppslagstavle', searchAria: 'Søk',
    weatherFallback: 'Vær midlertidig utilgjengelig', wind: 'vind',
    updated: 'Oppdatert: 29. desember 2026',
    verseEyebrow: 'Dagens bibelvers', verseChip: 'Kun henvisning',
    prayerEyebrow: 'Bønn for byen', share: 'Del', copy: 'Kopier lenke', copied: 'Kopiert!',
    addPrayer: 'Legg inn bønneemne',
    radioEyebrow: 'DIREKTERADIO • 24/7',
    radioDesc: 'Christian Culture Global — direktesending 24/7. Merk: radioen er på engelsk og polsk; nyhetsarkivet er på polsk.',
    radioConnecting: 'Kobler til Christian Culture Global…',
    radioPaused: 'Pauset — trykk Play for å fortsette.',
    radioErr: 'Kunne ikke starte strømmen — prøv igjen.',
    radioPlaying: 'Direkte nå: Christian Culture Global',
    radioArchiveBtn: 'Lydnyhetsarkiv (PL)',
    volume: 'Volum', promoHead: 'Anbefalt i Christian Culture',
    localArtEyebrow: 'Lokal refleksjon • Christian Culture',
    prayerLabel: 'Bønn', reportAlt: 'Foreslå din by! kontakt@polskieradio.cc',
    reportSubj: 'Byforslag', bibleBtn: 'Lydbibel', boardBtn: 'Tavle',
    switchAria: 'Bytt til polsk versjon', artDate: '29. desember 2026'
  },
  nl: {
    tickerBadge: 'NIEUWS', liveRadio: 'Radio Live', listen: 'Luister live',
    archive: 'Audio-nieuws (PL)', tablica: 'Prikbord', searchAria: 'Zoeken',
    weatherFallback: 'Weer tijdelijk niet beschikbaar', wind: 'wind',
    updated: 'Bijgewerkt: 29 december 2026',
    verseEyebrow: 'Bijbelvers van de dag', verseChip: 'Alleen verwijzing',
    prayerEyebrow: 'Gebed voor de stad', share: 'DeelTO', copy: 'Kopieer link', copied: 'Gekopieerd!',
    addPrayer: 'Gebedsvraag plaatsen',
    radioEyebrow: 'LIVE RADIO • 24/7',
    radioDesc: 'Christian Culture Global — live uitzending 24/7. Let op: live radio is in het Engels en Pools; het audio-nieuwsarchief is in het Pools.',
    radioConnecting: 'Verbinding maken met Christian Culture Global…',
    radioPaused: 'Gepauzeerd — druk op Play om verder te luisteren.',
    radioErr: 'Kan de stream niet starten — probeer opnieuw.',
    radioPlaying: 'Nu live: Christian Culture Global',
    radioArchiveBtn: 'Audio-nieuwsarchief (PL)',
    volume: 'Volume', promoHead: 'Aanbevolen in Christian Culture',
    localArtEyebrow: 'Lokaal artikel • Christian Culture',
    prayerLabel: 'Gebed', reportAlt: 'Meld jouw stad aan! kontakt@polskieradio.cc',
    reportSubj: 'Stad aanmelden', bibleBtn: 'Audiobijbel', boardBtn: 'Prikbord',
    switchAria: 'Schakel naar Poolse versie', artDate: '29 december 2026'
  },
  fr: {
    tickerBadge: 'INFOS', liveRadio: 'Radio Live', listen: 'Écouter en direct',
    archive: 'Infos audio (PL)', tablica: 'Tableau', searchAria: 'Rechercher',
    weatherFallback: 'Météo temporairement indisponible', wind: 'vent',
    updated: 'Mis à jour : 29 décembre 2026',
    verseEyebrow: 'Verset du jour', verseChip: 'Référence uniquement',
    prayerEyebrow: 'Prière pour la ville', share: 'Partager', copy: 'Copier le lien', copied: 'Copié !',
    addPrayer: 'Ajouter une intention',
    radioEyebrow: 'RADIO EN DIRECT • 24/7',
    radioDesc: 'Christian Culture Global — diffusion 24/7. Note : la radio est en anglais et polonais ; les archives audio sont en polonais.',
    radioConnecting: 'Connexion à Christian Culture Global…',
    radioPaused: 'En pause — appuyez sur Play pour reprendre.',
    radioErr: 'Impossible de lancer le flux — réessayez.',
    radioPlaying: 'En direct : Christian Culture Global',
    radioArchiveBtn: 'Archives audio (PL)',
    volume: 'Volume', promoHead: 'Recommandé par Christian Culture',
    localArtEyebrow: 'Réflexion locale • Christian Culture',
    prayerLabel: 'Prière', reportAlt: 'Proposez votre ville ! kontakt@polskieradio.cc',
    reportSubj: 'Suggestion de ville', bibleBtn: 'Bible audio', boardBtn: 'Tableau',
    switchAria: 'Passer à la version polonaise', artDate: '29 décembre 2026'
  }
};

const CITIES = [
  {
    key: 'london', plSlug: 'londyn', localDir: 'en', localSlug: 'london', uiKey: 'en', hreflang: 'en-GB', badge: 'EN • en-GB',
    plName: 'Londyn', plLoc: 'Londynie', plCountry: 'Wielka Brytania',
    localName: 'London', localCountry: 'United Kingdom',
    tz: 'Europe/London', lat: 51.5072, lon: -0.1276, hero: '/images/news/miasta/london.jpg',
    plTitle: 'Londyn nad Tamizą — pokój Chrystusa pośród wielkiego miasta',
    plArt: [
      'Londyn nigdy nie zwalnia. Metro, mosty nad Tamizą, praca zmianowa i codzienne dojazdy sprawiają, że nawet pośród milionów ludzi łatwo poczuć zmęczenie i tęsknotę za prawdziwym spokojem. Dla wielu Polaków w Wielkiej Brytanii to miasto jest domem, miejscem pracy i budowania przyszłości.',
      'W Ewangelii Mateusza 11,28 (źródło: Biblia Christian Culture) Jezus zaprasza wszystkich strudzonych i obciążonych do odpoczynku. Parafrazując: prawdziwe ukojenie nie zaczyna się od idealnych okoliczności, lecz od zaufania Temu, który niesie nasz ciężar razem z nami.',
      'Niech codzienna modlitwa o Londyn, życzliwość wobec sąsiadów i chwila ze Słowem Bożym będą cichym światłem pośród londyńskiego zgiełku. Bóg widzi Twój trud i prowadzi krok po kroku.'
    ],
    localVerseRef: 'Book of Jeremiah 29:7', localVerseNote: 'English Bible Christian Culture translation is under editorial review. Please read this passage in your preferred Bible.',
    localTitle: 'Finding quiet peace in the rhythm of London',
    localArt: [
      'From early commutes across the Thames to late evenings in busy neighbourhoods, London moves quickly. In the middle of deadlines and constant noise, many hearts long for a steady peace that does not fade when the day gets hard.',
      'In the Gospel of Matthew 11:28 (reference only), Jesus invites the weary and burdened to come to Him for rest. Real peace begins not when life becomes effortless, but when we place our worries into faithful hands.',
      'As we step into a new year across London, may simple kindness, honest prayer, and time with Scripture turn ordinary streets into places of quiet hope.'
    ],
    plPrayer: 'Panie Jezu, błogosław Londyn i każdą rodzinę w Wielkiej Brytanii. Daj mądrość, pokój w domach oraz siłę wszystkim spracowanym. Amen.',
    localPrayer: 'Lord Jesus, bless London and every family living here. Grant wisdom to leaders, peace in neighbourhoods, and strength to the weary. Amen.'
  },
  {
    key: 'chicago', plSlug: 'chicago', localDir: 'en', localSlug: 'chicago', uiKey: 'en', hreflang: 'en-US', badge: 'EN • en-US',
    plName: 'Chicago', plLoc: 'Chicago', plCountry: 'USA',
    localName: 'Chicago', localCountry: 'United States',
    tz: 'America/Chicago', lat: 41.8781, lon: -87.6298, hero: '/images/news/miasta/chicago.jpg',
    plTitle: 'Chicago — wiatr nad jeziorem i kotwica w Chrystusie',
    plArt: [
      'Chicago od pokoleń jest domem dla tysięcy polskich rodzin. Silny wiatr znad jeziora Michigan i codzienna praca w wielkiej metropolii uczą wytrwałości, ale też przypominają, jak bardzo potrzebujemy trwałego fundamentu.',
      'W Ewangelii Marka 4,35–41 (źródło: Biblia Christian Culture) uczniowie odkrywają, że Chrystus pozostaje Panem nawet w środku burzy. Parafraza: kotwica wiary nie usuwa fal, lecz trzyma serce w pokoju, gdy wiatr wieje w twarz.',
      'Życzymy wszystkim mieszkańcom Chicago nadziei, zgody w rodzinach i odwagi, by w nowym roku nieść światło Ewangelii w codziennych relacjach.'
    ],
    localVerseRef: 'Book of Jeremiah 29:7', localVerseNote: 'English Bible Christian Culture translation is under editorial review. Please read this passage in your preferred Bible.',
    localTitle: 'Steady hope by Lake Michigan — anchored in Christ',
    localArt: [
      'Chicago is a city built by hard work, resilience, and generations of families looking for a better future. Yet even strong communities face seasons when the winds of uncertainty blow hard.',
      'In the Gospel of Mark 4:35–41 (reference only), Jesus reminds His disciples that He is present in the very middle of the storm. Peace grows when we entrust the helm to Him.',
      'May every home across Chicagoland find fresh encouragement, forgiveness, and strength in Christ this season.'
    ],
    plPrayer: 'Panie Jezu, błogosław Chicago i Polonię w USA. Bądź kotwicą nadziei w trudnych chwilach i chroń nasze rodziny. Amen.',
    localPrayer: 'Lord Jesus, bless Chicago and every family across Chicagoland. Be our anchor in uncertain times and fill our homes with peace. Amen.'
  },
  {
    key: 'toronto', plSlug: 'toronto', localDir: 'en', localSlug: 'toronto', uiKey: 'en', hreflang: 'en-CA', badge: 'EN • en-CA',
    plName: 'Toronto', plLoc: 'Toronto', plCountry: 'Kanada',
    localName: 'Toronto', localCountry: 'Canada',
    tz: 'America/Toronto', lat: 43.6532, lon: -79.3832, hero: '/images/news/miasta/toronto.jpg',
    plTitle: 'Toronto — mosty życzliwości w sercu Kanady',
    plArt: [
      'Toronto łączy ludzi z całego świata, w tym liczną i żywą Polonię. W tak różnorodnym mieście chrześcijańska miłość wyraża się szczególnie przez cierpliwość, otwartość i gotowość do budowania mostów zamiast murów.',
      'W Drugim Liście do Koryntian 5,18–20 (źródło: Biblia Christian Culture) czytamy o służbie pojednania. Parafraza: kto sam doświadczył przebaczenia od Boga, może nieść pokój i pojednanie innym.',
      'Niech nasze domy w Toronto i okolicach będą miejscem dobrego słowa, szczerej modlitwy i wzajemnego wsparcia każdego dnia.'
    ],
    localVerseRef: 'Book of Jeremiah 29:7', localVerseNote: 'English Bible Christian Culture translation is under editorial review. Please read this passage in your preferred Bible.',
    localTitle: 'Building bridges of peace across Toronto',
    localArt: [
      'Across the Greater Toronto Area, neighbours from countless backgrounds share everyday life. In a diverse and fast-growing city, calm kindness and reconciliation speak louder than noise.',
      'Second Corinthians 5:18–20 (reference only) points believers toward a ministry of reconciliation — receiving God’s grace first and passing it on generously to others.',
      'May families in Toronto walk in humility, gratitude, and steady hope throughout the coming year.'
    ],
    plPrayer: 'Panie Jezu, błogosław Toronto i całą Polonię w Kanadzie. Uczyń nas budowniczymi pokoju w naszych domach i miejscach pracy. Amen.',
    localPrayer: 'Lord Jesus, bless Toronto and every neighbour in the GTA. Make us peacemakers and quiet witnesses of Your grace. Amen.'
  },
  {
    key: 'dilbeek', plSlug: 'dilbeek', localDir: 'nl', localSlug: 'dilbeek', uiKey: 'nl', hreflang: 'nl-BE', badge: 'NL • nl-BE',
    plName: 'Dilbeek', plLoc: 'Dilbeek', plCountry: 'Belgia',
    localName: 'Dilbeek', localCountry: 'België (Vlaams-Brabant)',
    tz: 'Europe/Brussels', lat: 50.8476, lon: 4.2600, hero: '/images/news/miasta/dilbeek.jpg',
    plTitle: 'Dilbeek i Pajottenland — pokój dla domu i sąsiedztwa',
    plArt: [
      'Dilbeek, położone na zachód od Brukseli w spokojnej Brabancji Flamandzkiej, łączy piękno krajobrazu Pajottenlandu z bliskością europejskiego centrum. Także tutaj rodziny niosą codzienne troski, tęsknotę za bliskimi i nadzieję na dobry rok.',
      'Księga Jeremiasza 29,7 (źródło: Biblia Christian Culture) wzywa, by modlić się o pokój miasta, w którym mieszkamy. Parafraza: troska o sąsiadów, uczciwość i życzliwość są wyrazem żywej wiary w codziennym życiu.',
      'Niech Dilbeek i okoliczne miejscowości doświadczają Bożego błogosławieństwa, zgody i prawdziwej nadziei w Jezusie Chrystusie.'
    ],
    localVerseRef: 'Boek Jeremia 29:7', localVerseNote: 'De officiële Nederlandse vertaling van de Bible Christian Culture wordt nog beoordeeld. Lees dit vers gerust in uw eigen Bijbel.',
    localTitle: 'Rust en hoop voor Dilbeek en het Pajottenland',
    localArt: [
      'Dilbeek verbindt het groene Pajottenland met de dynamiek rond Brussel. Ook in een rustige gemeente dragen gezinnen hun dagelijkse zorgen, vragen en hoop voor morgen.',
      'Het boek Jeremia 29:7 (alleen verwijzing) roept op om vrede te zoeken voor de stad waar we wonen en voor haar inwoners te bidden. Geloof wordt zichtbaar in vriendelijkheid, eerlijkheid en nabijheid.',
      'Moge het nieuwe jaar voor Dilbeek en Vlaams-Brabant een tijd zijn van vrede, verzoening en stille hoop in Jezus Christus.'
    ],
    plPrayer: 'Panie Jezu, błogosław Dilbeek, Pajottenland oraz każdą rodzinę belgijską i polską w regionie. Daj pokój w domach i siłę na każdy dzień. Amen.',
    localPrayer: 'Heer Jezus, zegen Dilbeek, het Pajottenland en ieder gezin dat hier woont. Geef wijsheid, vrede en kracht voor elke dag. Amen.'
  },
  {
    key: 'dublin', plSlug: 'dublin', localDir: 'en', localSlug: 'dublin', uiKey: 'en', hreflang: 'en-IE', badge: 'EN • en-IE',
    plName: 'Dublin', plLoc: 'Dublinie', plCountry: 'Irlandia',
    localName: 'Dublin', localCountry: 'Ireland',
    tz: 'Europe/Dublin', lat: 53.3498, lon: -6.2603, hero: '/images/news/miasta/dublin.jpg',
    plTitle: 'Dublin nad rzeką Liffey — nadzieja, która się nie kończy',
    plArt: [
      'Dublin od lat jest miejscem pracy, nauki i nowego startu dla tysięcy Polaków w Irlandii. Choć pogoda nad rzeką Liffey potrafi szybko się zmieniać, serce człowieka szuka stałości i bezpiecznego oparcia.',
      'W Ewangelii Jana 14,27 (źródło: Biblia Christian Culture) Jezus mówi o pokoju, który różni się od tego, co oferuje świat. Parafraza: Chrystus nie zostawia swoich uczniów w lęku, lecz daje pokój zakorzeniony w Jego obecności.',
      'Niech ta strona będzie dla Polonii i mieszkańców Dublina źródłem otuchy, modlitwy i dobrych wiadomości.'
    ],
    localVerseRef: 'Book of Jeremiah 29:7', localVerseNote: 'English Bible Christian Culture translation is under editorial review. Please read this passage in your preferred Bible.',
    localTitle: 'A steady light along the Liffey — peace for Dublin',
    localArt: [
      'Dublin is known for its warm welcome, coastal skies, and lively community life. Yet even in a friendly city, many quietly carry loneliness, pressure, and questions about the road ahead.',
      'In the Gospel of John 14:27 (reference only), Jesus promises a peace unlike anything the world can give — calm that holds steady because He stays close.',
      'May every household across Dublin discover fresh hope, honest encouragement, and lasting peace in Christ.'
    ],
    plPrayer: 'Panie Jezu, błogosław Dublin i wszystkie rodziny w Irlandii. Ochraniaj dzieci, seniorów i daj odpoczynek spracowanym. Amen.',
    localPrayer: 'Lord Jesus, bless Dublin and every family across Ireland. Protect the vulnerable and fill our homes with Your steady peace. Amen.'
  },
  {
    key: 'berlin', plSlug: 'berlin', localDir: 'de', localSlug: 'berlin', uiKey: 'de', hreflang: 'de-DE', badge: 'DE • de-DE',
    plName: 'Berlin', plLoc: 'Berlinie', plCountry: 'Niemcy',
    localName: 'Berlin', localCountry: 'Deutschland',
    tz: 'Europe/Berlin', lat: 52.5200, lon: 13.4050, hero: '/images/news/miasta/berlin.jpg',
    plTitle: 'Berlin — otwarta brama i światło wiary na co dzień',
    plArt: [
      'Berlin to miasto historii, przemian i codziennych spotkań ponad granicami. Dla wielu Polaków mieszkających w Niemczech stolica nad Sprewą stała się miejscem pracy i budowania rodzinnej przyszłości.',
      'Ewangelia Jana 8,12 (źródło: Biblia Christian Culture) przypomina o Chrystusie jako Światłości świata. Parafraza: kto idzie za Nim, nie błądzi w ciemności, ale otrzymuje światło prowadzące do prawdziwego życia.',
      'Niech życzliwość, prawda i modlitwa budują mosty między sąsiadami w Berlinie — po polsku i po niemiecku.'
    ],
    localVerseRef: 'Buch Jeremia 29,7', localVerseNote: 'Die offizielle deutsche Übersetzung der Bible Christian Culture befindet sich in Prüfung. Bitte lesen Sie diese Stelle in Ihrer eigenen Bibel.',
    localTitle: 'Licht und Frieden für Berlin — Hoffnung im Alltag',
    localArt: [
      'Berlin ist eine Stadt des Wandels, der Begegnung und des schnellen Alltags. Zwischen Arbeit, Familie und vielen Stimmen suchen Menschen nach einem Halt, der wirklich trägt.',
      'Im Evangelium nach Johannes 8,12 (nur Verweis) spricht Jesus von sich als dem Licht der Welt. Wer ihm folgt, gewinnt Orientierung, Vergebung und neue Hoffnung.',
      'Möge dieses Jahr für Berlin und alle Familien hier von Frieden, Ehrlichkeit und gelebter Nächstenliebe geprägt sein.'
    ],
    plPrayer: 'Panie Jezu, błogosław Berlin i wszystkich jego mieszkańców. Daj mądrość, jedność i światło Ewangelii w codzienności. Amen.',
    localPrayer: 'Herr Jesus, segne Berlin und alle Familien in dieser Stadt. Schenke Weisheit, Frieden und ein offenes Herz für den Nächsten. Amen.'
  },
  {
    key: 'oslo', plSlug: 'oslo', localDir: 'no', localSlug: 'oslo', uiKey: 'no', hreflang: 'nb-NO', badge: 'NO • nb-NO',
    plName: 'Oslo', plLoc: 'Oslo', plCountry: 'Norwegia',
    localName: 'Oslo', localCountry: 'Norge',
    tz: 'Europe/Oslo', lat: 59.9139, lon: 10.7522, hero: '/images/news/miasta/oslo.jpg',
    plTitle: 'Oslo nad fiordem — ciepło Bożej obecności nawet w zimowe dni',
    plArt: [
      'Oslo zachwyca spokojem fiordu, nowoczesną architekturą i bliskością natury, lecz długie zimowe wieczory potrafią wzmagać poczucie samotności z dala od rodzinnego kraju. Wielu Polaków w Norwegii buduje tu swoje życie z wielką pracowitością.',
      'W Księdze Izajasza 40,31 (źródło: Biblia Christian Culture) znajdujemy obietnicę odnowy sił dla tych, którzy ufają Panu. Parafraza: Bóg nie zapomina o zmęczonych — daje nową nadzieję i odwagę na kolejny dzień.',
      'Niech dobre słowo, modlitwa i wspólnota Christian Culture niosą ciepło Ewangelii do każdego domu w Oslo.'
    ],
    localVerseRef: 'Jeremias bok 29,7', localVerseNote: 'Den offisielle norske oversettelsen av Bible Christian Culture er under gjennomgang. Les gjerne dette verset i din egen Bibel.',
    localTitle: 'Håp og varme ved Oslofjorden — fred i Kristus',
    localArt: [
      'Oslo kombinerer vakker natur med et travelt storbyliv. I mørke vinterkvelder kan mange kjenne på stillhet, lengsel og behov for ekte oppmuntring.',
      'Jesaja 40,31 (kun henvisning) peker på Gud som fornyer styrken til den som setter sin lit til Ham. Ekte håp bærer også når dagene føles lange.',
      'Vi ønsker alle familier i Oslo fred, visdom og fornyet styrke i det nye året.'
    ],
    plPrayer: 'Panie Jezu, błogosław Oslo i Polonię w Norwegii. Rozświetlaj długie wieczory Swoją obecnością i chroń nasze rodziny. Amen.',
    localPrayer: 'Herre Jesus, velsign Oslo og alle familier i Norge. Gi fred i hjemmene, styrke til de slitne og lys i mørket. Amen.'
  },
  {
    key: 'amsterdam', plSlug: 'amsterdam', localDir: 'nl', localSlug: 'amsterdam', uiKey: 'nl', hreflang: 'nl-NL', badge: 'NL • nl-NL',
    plName: 'Amsterdam', plLoc: 'Amsterdamie', plCountry: 'Holandia',
    localName: 'Amsterdam', localCountry: 'Nederland',
    tz: 'Europe/Amsterdam', lat: 52.3676, lon: 4.9041, hero: '/images/news/miasta/amsterdam.jpg',
    plTitle: 'Amsterdam — światło nad kanałami i pokój serca',
    plArt: [
      'Amsterdam tętni życiem nad kanałami, przyciągając ludzi z całej Europy, w tym liczną Polonię. W świecie nieustannego pośpiechu i bodźców łatwo stracić kierunek i wewnętrzną równowagę.',
      'W Ewangelii Mateusza 5,14–16 (źródło: Biblia Christian Culture) Jezus nazywa swoich uczniów światłem. Parafraza: ciche dobro, uczciwość i wierność prawdzie mówią ludziom więcej niż głośne słowa.',
      'Modlimy się, aby każdy mieszkaniec Amsterdamu mógł doświadczyć pokoju i przebaczenia, które płyną z Ewangelii Jezusa Chrystusa.'
    ],
    localVerseRef: 'Boek Jeremia 29:7', localVerseNote: 'De officiële Nederlandse vertaling van de Bible Christian Culture wordt nog beoordeeld. Lees dit vers gerust in uw eigen Bijbel.',
    localTitle: 'Licht boven de grachten — vrede voor Amsterdam',
    localArt: [
      'Amsterdam is een stad vol beweging, geschiedenis en ontmoetingen. Juist in een drukke stad verlangen veel mensen naar echtheid, rust en blijvende hoop.',
      'Matteüs 5:14–16 (alleen verwijzing) herinnert ons eraan dat stille goedheid, eerlijkheid en zorg voor de naaste als een helder licht mogen schijnen in het dagelijks leven.',
      'Moge God de gezinnen en buurten van Amsterdam zegenen met vrede, wijsheid en vernieuwde kracht.'
    ],
    plPrayer: 'Panie Jezu, błogosław Amsterdam i Polonię w Holandii. Chroń młodzież, rodziny i daj mądrość w codziennych decyzjach. Amen.',
    localPrayer: 'Heer Jezus, zegen Amsterdam en alle gezinnen in Nederland. Geef licht op ons pad, vrede in de huizen en liefde voor elkaar. Amen.'
  },
  {
    key: 'bruksela', plSlug: 'bruksela', localDir: 'fr', localSlug: 'bruxelles', uiKey: 'fr', hreflang: 'fr-BE', badge: 'FR • fr-BE',
    plName: 'Bruksela', plLoc: 'Brukseli', plCountry: 'Belgia',
    localName: 'Bruxelles', localCountry: 'Belgique',
    tz: 'Europe/Brussels', lat: 50.8503, lon: 4.3517, hero: '/images/news/miasta/bruxelles.jpg',
    plTitle: 'Bruksela — mądrość i pokój w sercu Europy',
    plArt: [
      'Bruksela jest miejscem, w którym codziennie krzyżują się języki, kultury i decyzje ważne dla całej Europy. Równocześnie żyją tu tysiące zwykłych rodzin, które potrzebują spokoju, uczciwości i wzajemnego szacunku.',
      'Pierwszy List do Tymoteusza 2,1–2 (źródło: Biblia Christian Culture) zachęca do modlitwy za sprawujących władzę. Parafraza: modlitwa za miasto i mądrość liderów jest naszym konkretnym wkładem w pokój społeczny.',
      'Niech ta dwujęzyczna strona służy Polonii i mieszkańcom Brukseli jako przestrzeń nadziei, modlitwy i dobrych wiadomości.'
    ],
    localVerseRef: 'Livre de Jérémie 29:7', localVerseNote: 'La traduction française officielle de la Bible Christian Culture est en cours de révision. Lisez ce passage dans votre propre Bible.',
    localTitle: 'Sagesse et paix au cœur de Bruxelles',
    localArt: [
      'Bruxelles réunit des cultures, des langues et des familles venues de toute l’Europe. Au milieu des responsabilités et du rythme urbain, chacun aspire à une paix authentique.',
      'La Première Épître à Timothée 2:1–2 (référence uniquement) invite les croyants à prier pour tous et pour ceux qui exercent une responsabilité, afin que chacun puisse vivre dans le calme et la dignité.',
      'Que cette année apporte à Bruxelles et à ses quartiers espoir, réconciliation et bonté dans la vie quotidienne.'
    ],
    plPrayer: 'Panie Jezu, błogosław Brukselę, daj mądrość podejmującym decyzje i pokój każdej rodzinie mieszkającej w Belgii. Amen.',
    localPrayer: 'Seigneur Jésus, bénis Bruxelles et chaque famille vivant ici. Accorde sagesse, justice et paix à toute la ville. Amen.'
  },
  {
    key: 'nowy-jork', plSlug: 'nowy-jork', localDir: 'en', localSlug: 'new-york', uiKey: 'en', hreflang: 'en-US', badge: 'EN • en-US',
    plName: 'Nowy Jork', plLoc: 'Nowym Jorku', plCountry: 'USA',
    localName: 'New York', localCountry: 'United States',
    tz: 'America/New_York', lat: 40.7128, lon: -74.0060, hero: '/images/news/miasta/new-york.jpg',
    plTitle: 'Nowy Jork — miasto, które nie śpi, i Bóg, który zawsze czuwa',
    plArt: [
      'Nowy Jork to symbol energii, marzeń i nieustannego ruchu. W mieście, które nigdy nie śpi, można osiągnąć wiele, ale jeszcze łatwiej poczuć wyczerpanie i zagubienie w tłumie.',
      'Psalm 121,3–4 (źródło: Biblia Christian Culture) przypomina, że Ten, który nas strzeże, nie drzemie i nie śpi. Parafraza: nawet wtedy, gdy my musimy odpocząć, Boża opieka nad naszym życiem i rodziną trwa bez przerwy.',
      'Życzymy wszystkim mieszkańcom Nowego Jorku i Polonii w USA odnowy serca, pokoju oraz odwagi do niesienia dobra każdego dnia.'
    ],
    localVerseRef: 'Book of Jeremiah 29:7', localVerseNote: 'English Bible Christian Culture translation is under editorial review. Please read this passage in your preferred Bible.',
    localTitle: 'The city that never sleeps — and the God who watches over it',
    localArt: [
      'From Manhattan to Brooklyn and Queens, New York runs on ambition, motion, and relentless energy. Yet even in the brightest skyline, hearts need rest and a love that never fails.',
      'Psalm 121:3–4 (reference only) offers timeless reassurance: the One who watches over His people neither slumbers nor sleeps. When our strength runs low, His faithfulness remains.',
      'May every home across New York find steady peace, gratitude, and fresh hope in Christ this year.'
    ],
    plPrayer: 'Panie Jezu, błogosław Nowy Jork i wszystkie polskie rodziny w Ameryce. Strzeż nas w dzień i w nocy, i napełniaj pokój nasze serca. Amen.',
    localPrayer: 'Lord Jesus, bless New York and every family across the five boroughs. Watch over us day and night and fill our homes with peace. Amen.'
  }
];

const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const ICON = {
  radio: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49"/><path d="M7.76 16.24a6 6 0 0 1 0-8.49"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M4.93 19.07a10 10 0 0 1 0-14.14"/></svg>`,
  search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>`,
  book: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
  chat: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  headphones: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`,
  arrow: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  heart: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  share: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/></svg>`,
  copy: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  clock: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  cloud: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`,
  globe: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`
};

const GA4_SNIPPET = `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-Y4EFTVBPE3"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config','G-Y4EFTVBPE3',(function(){try{var s=location.search,k='cc_team';if(/[?&]cc_team=1/.test(s))localStorage.setItem(k,'1');if(/[?&]cc_team=0/.test(s))localStorage.removeItem(k);if(localStorage.getItem(k)==='1'||/[?&]in_mcr=1/.test(s)||window.obsstudio)return{traffic_type:'internal'}}catch(e){}return{}})());
</script>`;

function renderPage(city, isLocal) {
  const ui = isLocal ? UI[city.uiKey] : UI.pl;
  const htmlLang = isLocal ? city.hreflang : 'pl';
  const plUrl = `https://polskieradio.cc/news/${city.plSlug}`;
  const localUrl = `https://polskieradio.cc/${city.localDir}/news/${city.localSlug}`;
  const canonical = isLocal ? localUrl : plUrl;
  const altUrl = isLocal ? `/news/${city.plSlug}` : `/${city.localDir}/news/${city.localSlug}`;
  const altLabel = isLocal ? 'PL • Polski' : city.badge;
  const cityName = isLocal ? city.localName : city.plName;
  const country = isLocal ? city.localCountry : city.plCountry;
  const artTitle = isLocal ? city.localTitle : city.plTitle;
  const artParas = isLocal ? city.localArt : city.plArt;
  const prayer = isLocal ? city.localPrayer : city.plPrayer;
  const title = `CCN News ${cityName} — ${isLocal ? ui.tickerBadge : 'Wiadomości lokalne'} (${country})`;
  const desc = artParas[0].slice(0, 158);
  const ogImg = `https://polskieradio.cc${city.hero}`;
  const tickerText = `${ui.tickerBadge}: ${cityName} (${country}) • ${isLocal ? city.localVerseRef : 'Księga Jeremiasza 29,7 — Biblia Christian Culture'} • kontakt@polskieradio.cc`;
  const reportHref = `mailto:kontakt@polskieradio.cc?subject=${encodeURIComponent(`${ui.reportSubj} — ${cityName}`)}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: title, description: desc, url: canonical, inLanguage: htmlLang,
        isPartOf: { '@type': 'WebSite', name: 'CCN News — Christian Culture', url: 'https://polskieradio.cc/news' },
        about: { '@type': 'City', name: city.localName }
      },
      {
        '@type': 'Article',
        headline: artTitle,
        description: desc,
        image: ogImg,
        datePublished: '2026-12-29',
        dateModified: '2026-12-29',
        inLanguage: htmlLang,
        author: { '@type': 'Person', name: 'Cezary Rogowski' },
        publisher: { '@type': 'Organization', name: 'Christian Culture', url: 'https://polskieradio.cc/' },
        mainEntityOfPage: canonical
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Christian Culture', item: 'https://polskieradio.cc/' },
          { '@type': 'ListItem', position: 2, name: 'CCN News', item: 'https://polskieradio.cc/news' },
          { '@type': 'ListItem', position: 3, name: cityName, item: canonical }
        ]
      }
    ]
  };

  const verseHtml = isLocal
    ? `<section class="verse-panel" aria-label="${esc(ui.verseEyebrow)}">
            <div class="verse-top">
              <span class="verse-eyebrow">${ICON.book}<span>${esc(ui.verseEyebrow)}</span></span>
              <span class="verse-chip">${esc(ui.verseChip)}</span>
            </div>
            <blockquote style="font-style:normal;font-size:20px">${esc(city.localVerseRef)}</blockquote>
            <p style="margin:0 0 8px;color:#fecaca;font-size:13px;line-height:1.5">${esc(city.localVerseNote)}</p>
            <a class="verse-link" href="/biblia-christian-culture/jeremiasza/29/#w7"><span>Jeremiah 29:7 (PL source)</span>${ICON.arrow}</a>
          </section>`
    : `<section class="verse-panel" aria-label="Werset dnia">
            <div class="verse-top">
              <span class="verse-eyebrow">${ICON.book}<span>Werset dnia • BCC</span></span>
              <span class="verse-chip">Biblia Christian Culture</span>
            </div>
            <blockquote>„I szukajcie pokoju miasta, dokąd was uprowadziłem, i módlcie się za nie do PANA, bo w jego pokoju będziecie mieli pokój.”</blockquote>
            <a class="verse-link" href="/biblia-christian-culture/jeremiasza/29/#w7"><span>Księga Jeremiasza 29,7 — Biblia Christian Culture</span>${ICON.arrow}</a>
          </section>`;

  const utmBase = `utm_source=ccn_city&utm_medium=web&utm_campaign=${city.plSlug}`;

  return `<!doctype html>
<html lang="${htmlLang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
  ${GA4_SNIPPET}
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="theme-color" content="#b91c1c">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="pl" href="${plUrl}">
  <link rel="alternate" hreflang="${city.hreflang}" href="${localUrl}">
  <link rel="alternate" hreflang="x-default" href="${plUrl}">
  <meta property="og:locale" content="${htmlLang.replace('-', '_')}">
  <meta property="og:site_name" content="CCN News — Christian Culture">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${ogImg}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${ogImg}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,600;1,400&family=Merriweather:wght@700;900&display=swap" rel="stylesheet">
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <style>${CSS}</style>
</head>
<body>
  <div class="eco-bar">
    <div class="wrap eco-inner">
      <div class="eco-links">
        <a href="/player">Radio</a>
        <a href="/lumina">Lumina</a>
        <a href="/akademia">Akademia</a>
        <a href="/vod">VOD</a>
        <a href="/biblia-christian-culture/">Biblia</a>
        <a href="/news" class="is-active">News</a>
        <a href="/live">Live</a>
      </div>
      <span class="eco-sdg">Soli Deo Gloria</span>
    </div>
  </div>
  <header class="site-head">
    <div class="wrap head-inner">
      <a class="ccn-brand" href="/news" aria-label="CCN News — Christian Culture">
        <span class="ccn-blocks" aria-hidden="true"><span>C</span><span>C</span><span>N</span></span>
        <span class="ccn-word"><strong>NEWS</strong><small>${esc(cityName)} • ${esc(country)}</small></span>
      </a>
      <div class="head-actions">
        <a class="lang-switch" href="${altUrl}" aria-label="${esc(ui.switchAria)}">${ICON.globe}<span>${esc(altLabel)}</span></a>
        <a class="pill-btn" href="/player?${utmBase}">${ICON.radio}<span class="hide-sm">${esc(ui.liveRadio)}</span></a>
        <a class="pill-btn pill-btn-icon" href="/wyszukiwarka" aria-label="${esc(ui.searchAria)}">${ICON.search}</a>
      </div>
    </div>
  </header>
  <div class="ticker" role="region" aria-label="${esc(ui.tickerBadge)}">
    <div class="wrap ticker-inner">
      <span class="ticker-badge">${esc(ui.tickerBadge)}</span>
      <div class="ticker-viewport">
        <div class="ticker-track">
          <span>${esc(tickerText)}</span>
          <span aria-hidden="true">${esc(tickerText)}</span>
        </div>
      </div>
    </div>
  </div>

  <main class="wrap page-main">
    <div class="cc-two-col">
      <div class="content-right-col">
        <article class="hero-card">
          <div class="hero-media is-custom">
            <img src="${city.hero}" alt="CCN News ${esc(city.localName)} — ${esc(city.localCountry)}" width="2000" height="1125" fetchpriority="high">
          </div>
          <div class="hero-body">
            <span class="hero-kicker">${ICON.globe}<span>${esc(ui.tickerBadge)} • ${esc(country.toUpperCase())}</span></span>
            <h1>${esc(cityName)} — ${esc(isLocal ? ui.tickerBadge : 'wiadomości lokalne dla Polonii')}</h1>
            <p class="hero-lead">${esc(desc)}</p>
            <div class="hero-meta">
              <span>${ICON.clock}<span id="localClockText">${esc(city.tz)}</span></span>
              <span id="localWeather">${ICON.cloud}<span id="localWeatherText">${esc(ui.weatherFallback)}</span></span>
              <span>${esc(ui.updated)}</span>
            </div>
            <div class="hero-actions">
              <button type="button" class="pill-btn pill-btn-orange" id="heroListenBtn">${ICON.headphones}<span>${esc(ui.listen)}</span></button>
              <a class="pill-btn" href="/wiadomo%C5%9Bci/?${utmBase}"><span>${esc(ui.archive)}</span>${ICON.arrow}</a>
              <a class="pill-btn" href="/news"><span>CCN News</span></a>
              <a class="pill-btn" href="/Tablica?${utmBase}"><span>${esc(ui.tablica)}</span></a>
            </div>
          </div>
        </article>

        <article class="local-art" id="artykul-lokalny" aria-labelledby="local-art-title">
          <span class="ny-eyebrow">${ICON.book}<span>${esc(ui.localArtEyebrow)} • ${esc(ui.artDate)}</span></span>
          <h2 id="local-art-title">${esc(artTitle)}</h2>
          ${artParas.map(p => `<p>${esc(p)}</p>`).join('\n          ')}
          <div class="local-art-prayer"><strong>${esc(ui.prayerLabel)}</strong>${esc(prayer)}</div>
          <div class="local-art-cta">
            <a class="pill-btn pill-btn-orange" href="/biblia-audio?${utmBase}">${ICON.book}<span>${esc(ui.bibleBtn)}</span></a>
            <a class="pill-btn" href="/Tablica?${utmBase}">${ICON.chat}<span>${esc(ui.boardBtn)}</span></a>
            <button type="button" class="pill-btn" id="shareBtn" data-url="${canonical}" data-title="${esc(artTitle)}" data-text="${esc(desc)}">${ICON.share}<span>${esc(ui.share)}</span></button>
            <button type="button" class="pill-btn" id="copyBtn" data-url="${canonical}">${ICON.copy}<span>${esc(ui.copy)}</span></button>
          </div>
        </article>

        <div class="right-subgrid">
          ${verseHtml}
          <section class="ny-article" id="modlitwa-za-miasto" aria-label="${esc(ui.prayerEyebrow)}">
            <div class="ny-eyebrow">${ICON.heart}<span>${esc(ui.prayerEyebrow)}</span></div>
            <h2 style="font-size:21px">${esc(cityName)}</h2>
            <p>${esc(prayer)}</p>
            <a class="pill-btn" href="/Tablica?${utmBase}" style="width:fit-content">${ICON.chat}<span>${esc(ui.addPrayer)}</span></a>
          </section>
        </div>

        <section aria-label="${esc(ui.searchAria)}">
          <div class="cc-city-search" data-cc-city-search-lang="${isLocal ? city.uiKey : 'pl'}" data-cc-current="${city.plSlug}"></div>
        </section>

        <section id="cc-report-city-banner" aria-label="${esc(ui.reportAlt)}">
          <a href="${reportHref}" aria-label="${esc(ui.reportAlt)}" style="display:block;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 12px 32px rgba(10,11,14,.14);background:#0a0b0e">
            <img src="/images/news/zglos-swoje-miasto-ccn.jpg" alt="${esc(ui.reportAlt)}" width="2000" height="1125" loading="lazy" style="width:100%;height:auto;display:block;object-fit:contain">
          </a>
        </section>
      </div>

      <aside class="audio-left-col" aria-label="${esc(ui.radioEyebrow)}">
        <section class="audio-left-card" id="cityAudioCard">
          <span class="audio-left-eyebrow">${ICON.radio}<span>${esc(ui.radioEyebrow)}</span></span>
          <h2>Christian Culture Global</h2>
          <p class="audio-desc" id="cityAudioStatus" role="status">${esc(ui.radioDesc)}</p>
          <div class="audio-left-meta"><span>stream.zeno.fm</span><span>LIVE</span></div>
          <audio id="cityAudio" preload="none" src="https://stream.zeno.fm/umej2cuqncluv"></audio>
          <div class="audio-controls">
            <button type="button" class="play-round" id="cityPlay" aria-label="${esc(ui.listen)}">
              <svg id="cityPlayIcon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>
            </button>
            <div class="seek-wrap">
              <input type="range" id="cityVol" min="0" max="100" value="85" aria-label="${esc(ui.volume)}">
              <div class="seek-meta"><span>${esc(ui.volume)}</span><span id="cityVolPct">85%</span></div>
            </div>
          </div>
          <a class="pill-btn" href="/wiadomo%C5%9Bci/?${utmBase}" style="width:100%"><span>${esc(ui.radioArchiveBtn)}</span>${ICON.arrow}</a>
        </section>
        <section class="promo-3d-wrap" aria-label="${esc(ui.promoHead)}">
          <h3 class="promo-3d-head">${esc(ui.promoHead)}</h3>
          <div class="promo-3d-grid">
            ${PROMO_TILES.map(t => `<a class="promo-3d-card" href="${t.href}" aria-label="${esc(t.title)}"><img src="${t.img}" alt="${esc(t.title)}" width="1280" height="720" loading="lazy" decoding="async"></a>`).join('\n            ')}
          </div>
        </section>
      </aside>
    </div>
  </main>
  <footer class="site-foot">
    <div class="wrap foot-inner">
      <div class="foot-brand">
        <img src="/images/logo-christian-culture-zloty-glob.png" alt="Christian Culture Logo" width="28" height="28">
        <span>CCN News • ${esc(cityName)} (${esc(country)})</span>
      </div>
      <span>${esc(canonical.replace('https://', ''))}</span>
    </div>
  </footer>
<script src="/components/cc-city-search.js" defer></script>
<script>
(() => {
  const tz = ${JSON.stringify(city.tz)};
  const clockEl = document.getElementById('localClockText');
  function updateClock() {
    try {
      const fmt = new Intl.DateTimeFormat(${JSON.stringify(htmlLang)}, { timeZone: tz, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: ${city.hreflang === 'en-US' ? 'true' : 'false'} });
      clockEl.textContent = fmt.format(new Date()) + ' (' + tz + ')';
    } catch {}
  }
  updateClock(); setInterval(updateClock, 30000);

  const CACHE_KEY = 'ccn_weather_${city.key}_v1';
  const TTL = 30 * 60 * 1000;
  const wt = document.getElementById('localWeatherText');
  const fb = ${JSON.stringify(ui.weatherFallback)};
  function showW(t, w) {
    if (!wt) return;
    if (typeof t !== 'number' || !Number.isFinite(t)) { wt.textContent = fb; return; }
    wt.textContent = Math.round(t) + ' °C' + (typeof w === 'number' && Number.isFinite(w) ? ' • ' + ${JSON.stringify(ui.wind)} + ' ' + Math.round(w) + ' km/h' : '');
  }
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (c && Date.now() - c.ts < TTL) showW(c.t, c.w);
    else fetch('https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,wind_speed_10m&timezone=' + encodeURIComponent(tz))
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (!d || !d.current) { showW(null, null); return; }
        const t = Number(d.current.temperature_2m), w = Number(d.current.wind_speed_10m);
        showW(t, w);
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), t, w })); } catch {}
      }).catch(() => showW(null, null));
  } catch { showW(null, null); }

  const copyBtn = document.getElementById('copyBtn');
  if (copyBtn) copyBtn.addEventListener('click', () => {
    navigator.clipboard && navigator.clipboard.writeText(copyBtn.dataset.url || location.href).then(() => {
      const sp = copyBtn.querySelector('span'); if (sp) sp.textContent = ${JSON.stringify(ui.copied)};
    }).catch(() => {});
  });
  const shareBtn = document.getElementById('shareBtn');
  if (shareBtn) shareBtn.addEventListener('click', () => {
    const data = { title: shareBtn.dataset.title, text: shareBtn.dataset.text, url: shareBtn.dataset.url };
    if (navigator.share) navigator.share(data).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(data.url).catch(() => {});
  });

  const STREAM_URL = 'https://stream.zeno.fm/umej2cuqncluv';
  const audio = document.getElementById('cityAudio');
  const btn = document.getElementById('cityPlay');
  const heroBtn = document.getElementById('heroListenBtn');
  const icon = document.getElementById('cityPlayIcon');
  const vol = document.getElementById('cityVol');
  const volPct = document.getElementById('cityVolPct');
  const statusEl = document.getElementById('cityAudioStatus');
  if (vol) {
    audio.volume = Number(vol.value) / 100;
    vol.addEventListener('input', () => { audio.volume = Number(vol.value) / 100; if (volPct) volPct.textContent = vol.value + '%'; });
  }
  async function toggle() {
    try {
      if (audio.paused) {
        if (audio.src !== STREAM_URL) audio.src = STREAM_URL;
        statusEl.textContent = ${JSON.stringify(ui.radioConnecting)};
        await audio.play();
      } else {
        audio.pause();
        statusEl.textContent = ${JSON.stringify(ui.radioPaused)};
      }
    } catch { statusEl.textContent = ${JSON.stringify(ui.radioErr)}; }
  }
  btn.addEventListener('click', toggle);
  if (heroBtn) heroBtn.addEventListener('click', () => { document.getElementById('cityAudioCard').scrollIntoView({ behavior: 'smooth', block: 'center' }); toggle(); });
  audio.addEventListener('playing', () => { icon.innerHTML = '<path d="M8 5v14M16 5v14"/>'; statusEl.textContent = ${JSON.stringify(ui.radioPlaying)}; });
  audio.addEventListener('pause', () => { icon.innerHTML = '<polygon points="6 3 20 12 6 21 6 3"/>'; });
})();
</script>
</body>
</html>
`;
}

let built = 0;
for (const c of CITIES) {
  const plOut = path.join(ROOT, 'news', c.plSlug, 'index.html');
  const locOut = path.join(ROOT, c.localDir, 'news', c.localSlug, 'index.html');
  fs.mkdirSync(path.dirname(plOut), { recursive: true });
  fs.mkdirSync(path.dirname(locOut), { recursive: true });
  fs.writeFileSync(plOut, renderPage(c, false), 'utf8');
  fs.writeFileSync(locOut, renderPage(c, true), 'utf8');
  built += 2;
}
console.log(`Built ${built} bilingual international city pages (${CITIES.length} cities: PL + local)`);
