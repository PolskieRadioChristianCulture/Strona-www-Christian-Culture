import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const STUDY_DIR = path.join(ROOT, 'data', 'bcc-study');
const TEXT_PACK_DIR = path.join(STUDY_DIR, 'text-pack');
const ADV_DIR = path.join(STUDY_DIR, 'advanced');

const meta = JSON.parse(fs.readFileSync(path.join(STUDY_DIR, 'meta.json'), 'utf8'));
const booksById = new Map(meta.books.map((b) => [b.id, b]));
const textPacks = new Map();
for (const b of meta.books) {
  textPacks.set(b.id, JSON.parse(fs.readFileSync(path.join(TEXT_PACK_DIR, `${b.id}.json`), 'utf8')));
}

function assertRefValid(refSpec, label) {
  const m = String(refSpec || '').trim().match(/^([1-3]?[A-Z]{2,3})\.(\d+)\.(\d+)(?:-(\d+))?$/);
  if (!m) throw new Error(`Invalid ref "${refSpec}" in ${label}`);
  const [, bookId, chStr, vStartStr, vEndStr] = m;
  const pack = textPacks.get(bookId);
  if (!pack) throw new Error(`Unknown book "${bookId}" in ${label}`);
  const chObj = pack.ch[chStr];
  if (!chObj) throw new Error(`Missing chapter ${bookId}.${chStr} in ${label}`);
  if (!chObj[vStartStr]) throw new Error(`Missing start verse ${bookId}.${chStr}.${vStartStr} in ${label}`);
  if (vEndStr && !chObj[vEndStr]) throw new Error(`Missing end verse ${bookId}.${chStr}.${vEndStr} in ${label}`);
}

function assertChapterValid(bookId, ch, label) {
  const b = booksById.get(bookId);
  if (!b) throw new Error(`Unknown book ${bookId} in ${label}`);
  if (ch < 1 || ch > b.ch) throw new Error(`Invalid chapter ${bookId}.${ch} in ${label}`);
}

// =========================================================================
// 1. KONKORDANCJA ZAAWANSOWANA — TYPY 10, 11, 12 (KOMPLET 12 TYPÓW!)
// =========================================================================

// Typ 10: Konkordancja Cytatów (ST -> NT — 30 kanonicznych cytatów)
const QUOTATIONS = [
  { id: 'q-01', theme: 'Emmanuel — Bóg z nami', ot: 'ISA.7.14', nt: 'MAT.1.23', note: 'Mateusz cytuje zapowiedź Izajasza w odniesieniu do dziewiczego poczęcia Jezusa.' },
  { id: 'q-02', theme: 'Narodziny Władcy w Betlejem', ot: 'MIC.5.1', nt: 'MAT.2.6', note: 'Arcykapłani i uczeni w Piśmie wskazują Herodowi proroctwo Micheasza o Betlejem.' },
  { id: 'q-03', theme: 'Głos wołającego na pustyni', ot: 'ISA.40.3', nt: 'MAT.3.3', note: 'Służba Jana Chrzciciela przygotowującego drogę dla przyjścia Pana.' },
  { id: 'q-04', theme: 'Nie samym chlebem żyje człowiek', ot: 'DEU.8.3', nt: 'MAT.4.4', note: 'Pierwsza odpowiedź Jezusa podczas kuszenia na pustyni.' },
  { id: 'q-05', theme: 'Nie będziesz wystawiał Pana na próbę', ot: 'DEU.6.16', nt: 'MAT.4.7', note: 'Odpowiedź Jezusa na zniekształcone cytowanie Psalmu 91 przez kusiciela.' },
  { id: 'q-06', theme: 'Światłość w ziemi Zabulona i Neftalego', ot: 'ISA.9.1-2', nt: 'MAT.4.15-16', note: 'Początek publicznej służby Jezusa w Galilei pogan.' },
  { id: 'q-07', theme: 'Wziął na siebie nasze słabości i choroby', ot: 'ISA.53.4', nt: 'MAT.8.17', note: 'Uzdrowienia Jezusa jako wypełnienie pieśni o Cierpiącym Słudze.' },
  { id: 'q-08', theme: 'Miłosierdzia chcę, a nie ofiary', ot: 'HOS.6.6', nt: 'MAT.9.13', note: 'Jezus wyjaśnia faryzeuszom, dlaczego jada z celnikami i grzesznikami.' },
  { id: 'q-09', theme: 'Dom mój będzie domem modlitwy', ot: 'ISA.56.7', nt: 'MAT.21.13', note: 'Oczyszczenie świątyni połączone z frazą z Jr 7:11 o jaskini zbójców.' },
  { id: 'q-10', theme: 'Kamień odrzucony stał się kamieniem węgielnym', ot: 'PSA.118.22-23', nt: 'MAT.21.42', note: 'Jedno z najczęściej cytowanych proroctw w całym Nowym Testamencie (także Dz 4:11; 1 P 2:7).' },
  { id: 'q-11', theme: 'Największe przykazanie: miłość Boga (Szema)', ot: 'DEU.6.4-5', nt: 'MRK.12.29-30', note: 'Jezus łączy wyznanie Szema z przykazaniem miłości bliźniego z Kpł 19:18.' },
  { id: 'q-12', theme: 'Miłość bliźniego jak siebie samego', ot: 'LEV.19.18', nt: 'MAT.22.39', note: 'Drugie wielkie przykazanie, podsumowujące drugą tablicę Dekalogu.' },
  { id: 'q-13', theme: 'Rzekł PAN Panu memu: Siądź po prawicy mojej', ot: 'PSA.110.1', nt: 'MAT.22.44', note: 'Najczęściej cytowany werset ST w NT — wskazuje na boską godność Mesjasza.' },
  { id: 'q-14', theme: 'Boże mój, dlaczego mnie opuściłeś?', ot: 'PSA.22.1', nt: 'MAT.27.46', note: 'Modlitwa Jezusa na krzyżu otwierająca Psalm 22, który kończy się triumfem chwały.' },
  { id: 'q-15', theme: 'Duch Pana nade Mną (manifest w Nazarecie)', ot: 'ISA.61.1-2', nt: 'LUK.4.18-19', note: 'Jezus ogłasza w synagodze w Nazarecie: „Dziś wypełniło się to Pismo w waszych uszach”.' },
  { id: 'q-16', theme: 'Gorliwość o Twój dom mnie pożera', ot: 'PSA.69.9', nt: 'JHN.2.17', note: 'Uczniowie wspominają Psalm 69 podczas oczyszczenia świątyni w Jerozolimie.' },
  { id: 'q-17', theme: 'Żadna Jego kość nie zostanie złamana', ot: 'EXO.12.46', nt: 'JHN.19.36', note: 'Związek śmierci Jezusa z przepisem o baranku paschalnym (por. Ps 34:20).' },
  { id: 'q-18', theme: 'Wylanie Ducha Świętego na wszelkie ciało', ot: 'JOL.3.1-5', nt: 'ACT.2.17-21', note: 'Kazanie Piotra w dniu Pięćdziesiątnicy cytujące proroka Joela (hebr. Jl 3).' },
  { id: 'q-19', theme: 'Jak owca prowadzony na rzeź', ot: 'ISA.53.7-8', nt: 'ACT.8.32-33', note: 'Fragment, który czytał etiopski dostojnik, a Filip wyjaśnił mu Ewangelię o Jezusie.' },
  { id: 'q-20', theme: 'Sprawiedliwy z wiary żyć będzie', ot: 'HAB.2.4', nt: 'ROM.1.17', note: 'Motto Listu do Rzymian i fundament nauki o usprawiedliwieniu z wiary (też Ga 3:11; Hbr 10:38).' },
  { id: 'q-21', theme: 'Abraham uwierzył Bogu i poczytano mu za sprawiedliwość', ot: 'GEN.15.6', nt: 'ROM.4.3', note: 'Paweł i Jakub (Jk 2:23) odwołują się do wiary Abrahama przed nadaniem Prawa.' },
  { id: 'q-22', theme: 'Każdy, kto wezwie imienia Pana, będzie zbawiony', ot: 'JOL.3.5', nt: 'ROM.10.13', note: 'Paweł odnosi obietnicę zbawienia imienia JHWH bezpośrednio do Pana Jezusa.' },
  { id: 'q-23', theme: 'Pomsta należy do Mnie — nie oddawaj złem za złe', ot: 'DEU.32.35', nt: 'ROM.12.19', note: 'Wezwanie do porzucenia osobistej zemsty i zwyciężania zła dobrem.' },
  { id: 'q-24', theme: 'Gdzie jest, o śmierci, twoje zwycięstwo?', ot: 'HOS.13.14', nt: '1CO.15.55', note: 'Hymn zwycięstwa nad śmiercią po zmartwychwstaniu Chrystusa (z Iz 25:8).' },
  { id: 'q-25', theme: 'Wstąpiwszy na wysokość, dał dary ludziom', ot: 'PSA.68.18', nt: 'EPH.4.8', note: 'Zwycięski Chrystus obdarza Kościół darami służby dla budowania Ciała.' },
  { id: 'q-26', theme: 'Czcij ojca swego i matkę swoją', ot: 'EXO.20.12', nt: 'EPH.6.2-3', note: 'Paweł przypomina piąte przykazanie Dekalogu jako pierwsze z obietnicą.' },
  { id: 'q-27', theme: 'Ty jesteś moim Synem — dziś Cię zrodziłem', ot: 'PSA.2.7', nt: 'HEB.1.5', note: 'Wyższość Syna Bożego ponad wszystkimi aniołami (także Dz 13:33).' },
  { id: 'q-28', theme: 'Nowe Przymierze wypisane na sercach', ot: 'JER.31.31-34', nt: 'HEB.8.8-12', note: 'Najdłuższy dosłowny cytat ze Starego Testamentu w całym Nowym Testamencie.' },
  { id: 'q-29', theme: 'Świętymi bądźcie, bo Ja jestem święty', ot: 'LEV.11.44', nt: '1PE.1.16', note: 'Wezwanie do czystości i świętości życia jako odpowiedzi na charakter Boga.' },
  { id: 'q-30', theme: 'Bóg pysznym się sprzeciwia, a pokornym daje łaskę', ot: 'PRO.3.34', nt: 'JAS.4.6', note: 'Cytowane zarówno w Liście Jakuba, jak i w 1 Liście Piotra 5:5.' },
];

// Typ 11: Konkordancja Synonimiczna (14 rodzin znaczeniowych BEZ utożsamiania)
const SYNONYM_GROUPS = [
  {
    id: 'syn-milosc',
    family: 'Miłość i Miłosierdzie',
    caution: 'W językach biblijnych miłość ma kilka odcieni: ofiarna decyzja woli (agape), więź przyjaźni (phileo), wierność przymierzu (chesed) oraz serdeczne współczucie (rachamim).',
    terms: [
      { word: 'Agape (ἀγάπη)', strong: 'G0026', nuance: 'Miłość ofiarna, bezwarunkowa, zakorzeniona w naturze Boga.', refs: ['1JN.4.8', '1CO.13.4-7', 'JHN.3.16'] },
      { word: 'Phileo (φιλέω)', strong: 'G5368', nuance: 'Ciepłe przywiązanie, serdeczna przyjaźń i bliskość rodzinna.', refs: ['JHN.11.3', 'JHN.21.15-17'] },
      { word: 'Chesed (חֶסֶד)', strong: 'H2617', nuance: 'Łaskawość i niezłomna wierność Boga wobec zawartego przymierza.', refs: ['EXO.34.6', 'PSA.136.1', 'LAM.3.22-23'] },
      { word: 'Ahab (אָהַב)', strong: 'H0157', nuance: 'Podstawowy hebrajski czasownik miłości — do Boga, małżonka i bliźniego.', refs: ['DEU.6.5', 'LEV.19.18'] },
    ],
  },
  {
    id: 'syn-slowo',
    family: 'Słowo i Mowa Boża',
    caution: '„Logos” i „rhema” często się nakładają i nie należy budować między nimi sztucznej przepaści — zawsze rozstrzyga kontekst zdania.',
    terms: [
      { word: 'Dabar (דָּבָר)', strong: 'H1697', nuance: 'Słowo, sprawa, wydarzenie — w myśli hebrajskiej słowo Boga działa i stwarza.', refs: ['PSA.33.6', 'ISA.55.11'] },
      { word: 'Logos (λόγος)', strong: 'G3056', nuance: 'Słowo, przesłanie, sens; w prologu Jana tytuł odwiecznego Syna Bożego.', refs: ['JHN.1.1', 'HEB.4.12'] },
      { word: 'Rhema (ῥῆμα)', strong: 'G4487', nuance: 'Wypowiedziane słowo, konkretna wypowiedź lub obietnica.', refs: ['MAT.4.4', 'ROM.10.17', 'EPH.6.17'] },
    ],
  },
  {
    id: 'syn-pokoj',
    family: 'Pokój i Pojednanie',
    caution: 'Pokój biblijny to nie tylko brak wojny, lecz pełnia harmonii z Bogiem, ze sobą i ze wspólnotą.',
    terms: [
      { word: 'Szalom (שָׁלוֹם)', strong: 'H7965', nuance: 'Pełnia, całość, pomyślność, bezpieczeństwo płynące z obecności Boga.', refs: ['NUM.6.24-26', 'ISA.26.3', 'ISA.53.5'] },
      { word: 'Eirene (εἰρήνη)', strong: 'G1515', nuance: 'Pokój z Bogiem przez krzyż Chrystusa oraz wewnętrzny pokój strzegący serca.', refs: ['JHN.14.27', 'ROM.5.1', 'PHP.4.7'] },
    ],
  },
  {
    id: 'syn-grzech',
    family: 'Grzech, Wina i Przestępstwo',
    caution: 'Biblia używa różnych obrazów zła: chybienia celu, świadomego buntu, skrzywienia drogi oraz przekroczenia granicy.',
    terms: [
      { word: 'Chatta’at (חַטָּאת)', strong: 'H2403', nuance: 'Chybienie celu, grzech (także ofiara za grzech w Księdze Kapłańskiej).', refs: ['GEN.4.7', 'PSA.51.2'] },
      { word: 'Pesza (פֶּשַׁע)', strong: 'H6588', nuance: 'Świadomy bunt, naruszenie przymierza i występek.', refs: ['PSA.51.1', 'ISA.53.5'] },
      { word: 'Awon (עָוֹן)', strong: 'H5771', nuance: 'Nieprawość, skrzywienie moralne i ciężar winy.', refs: ['EXO.34.7', 'PSA.32.5'] },
      { word: 'Hamartia (ἁμαρτία)', strong: 'G0266', nuance: 'Chybienie Bożej miary, stan oddzielenia od Boga i poszczególny grzech.', refs: ['ROM.3.23', 'ROM.6.23', '1JN.1.9'] },
      { word: 'Paraptoma (παράπτωμα)', strong: 'G3900', nuance: 'Upadek, potknięcie, wykroczenie obok właściwej drogi.', refs: ['EPH.2.1', 'MAT.6.14'] },
    ],
  },
  {
    id: 'syn-laska',
    family: 'Łaska, Przychylność i Zmiłowanie',
    caution: 'Łaska jest niezasłużonym darem pozytywnym; miłosierdzie odpowiada na ludzką nędzę i słabość.',
    terms: [
      { word: 'Chen (חֵן)', strong: 'H2580', nuance: 'Przychylność, życzliwość okazywana komuś przez większego.', refs: ['GEN.6.8', 'EXO.33.17'] },
      { word: 'Charis (χάρις)', strong: 'G5485', nuance: 'Niezasłużony dar zbawienia i uzdalniająca moc Boga w Chrystusie.', refs: ['JHN.1.16', 'EPH.2.8-9', '2CO.12.9'] },
      { word: 'Eleos (ἔλεος)', strong: 'G1656', nuance: 'Czynne współczucie i zmiłowanie nad cierpiącym lub grzesznym.', refs: ['EPH.2.4', 'TIT.3.5', 'HEB.4.16'] },
    ],
  },
  {
    id: 'syn-wiara',
    family: 'Wiara, Zaufanie i Wierność',
    caution: 'W Biblii wiara nie jest ślepym przekonaniem bez podstaw, lecz osobowym oparciem się na wiernym Bogu.',
    terms: [
      { word: 'Emunah (אֱמוּנָה)', strong: 'H0530', nuance: 'Stałość, niezawodność, wierność (zarówno Boga, jak i człowieka).', refs: ['HAB.2.4', 'LAM.3.23'] },
      { word: 'Batach (בָּטַח)', strong: 'H0982', nuance: 'Ufać, czuć się bezpiecznie, oprzeć cały ciężar na Bogu.', refs: ['PRO.3.5-6', 'PSA.56.3'] },
      { word: 'Pistis (πίστις)', strong: 'G4102', nuance: 'Zaufanie, wiara zbawcza, wierność (jeden z owoców Ducha).', refs: ['HEB.11.1', 'ROM.10.17', 'GAL.5.22'] },
    ],
  },
  {
    id: 'syn-duch',
    family: 'Duch, Tchnienie i Dusza',
    caution: 'Hebrajskie „nefesz” oznacza najczęściej całą żywą istotę (życie, osobę), nie oderwany grecki byt dualistyczny.',
    terms: [
      { word: 'Ruach (רוּחַ)', strong: 'H7307', nuance: 'Wiatr, tchnienie życia, duch człowieka oraz Duch Boży.', refs: ['GEN.1.2', 'EZK.36.27', 'ZEC.4.6'] },
      { word: 'Nefesz (נֶפֶשׁ)', strong: 'H5315', nuance: 'Żywa istota, życie, pragnienie, wnętrze osoby.', refs: ['GEN.2.7', 'PSA.23.3', 'PSA.42.1'] },
      { word: 'Pneuma (πνεῦμα)', strong: 'G4151', nuance: 'Duch Święty, tchnienie lub duchowe wnętrze człowieka.', refs: ['JHN.3.8', 'JHN.4.24', 'ROM.8.14'] },
      { word: 'Psyche (ψυχή)', strong: 'G5590', nuance: 'Życie, dusza, jaźń człowieka.', refs: ['MAT.16.26', 'MAT.11.29'] },
    ],
  },
  {
    id: 'syn-czas',
    family: 'Czas, Pora i Wieczność',
    caution: 'Greka rozróżnia upływający ciąg czasu (chronos) od decydującej, stosownej pory (kairos).',
    terms: [
      { word: 'Olam (עוֹלָם)', strong: 'H5769', nuance: 'Horyzont czasu, wieczność, dawne czasy lub trwanie bez końca.', refs: ['PSA.90.2', 'ECC.3.11'] },
      { word: 'Chronos (χρόνος)', strong: 'G5550', nuance: 'Ciągły bieg i długość czasu (np. lata, godziny).', refs: ['GAL.4.4', 'ACT.1.7'] },
      { word: 'Kairos (καιρός)', strong: 'G2540', nuance: 'Właściwa chwila, decydujący moment działania Bożego.', refs: ['MRK.1.15', 'EPH.5.16', '2CO.6.2'] },
    ],
  },
  {
    id: 'syn-madrosc',
    family: 'Mądrość, Wiedza i Rozeznanie',
    caution: 'Biblijna mądrość to nie zbiór abstrakcyjnych faktów, lecz umiejętność prawego życia w bojaźni Bożej.',
    terms: [
      { word: 'Chokmah (חָכְמָה)', strong: 'H2451', nuance: 'Praktyczna mądrość życiowa, biegłość i bojaźń Boża.', refs: ['PRO.1.7', 'PRO.9.10'] },
      { word: 'Binah (בִּינָה)', strong: 'H0998', nuance: 'Rozumność, zdolność rozróżniania i wglądu między dobrem a złem.', refs: ['PRO.2.3', 'PRO.4.7'] },
      { word: 'Sophia (σοφία)', strong: 'G4678', nuance: 'Mądrość Boża objawiona w Chrystusie i dar dla proszących.', refs: ['1CO.1.24', 'JAS.1.5'] },
      { word: 'Gnosis (γνῶσις)', strong: 'G1108', nuance: 'Poznanie i wiedza (zawsze wymagająca miłości, aby budowała).', refs: ['1CO.8.1', '2PE.3.18'] },
    ],
  },
  {
    id: 'syn-modlitwa',
    family: 'Modlitwa, Prośba i Wstawiennictwo',
    caution: 'Paweł w 1 Tm 2:1 i Flp 4:6 celowo zestawia kilka słów, aby ukazać bogactwo rozmowy z Bogiem.',
    terms: [
      { word: 'Tefillah (תְּפִלָּה)', strong: 'H8605', nuance: 'Modlitwa, wstawiennictwo i wołanie psalmisty.', refs: ['PSA.4.1', 'DAN.9.3'] },
      { word: 'Proseuche (προσευχή)', strong: 'G4335', nuance: 'Ogólna modlitwa, zwrócenie się z czcią ku Bogu.', refs: ['MAT.21.22', 'PHP.4.6'] },
      { word: 'Deesis (δέησις)', strong: 'G1162', nuance: 'Konkretna, pilna prośba wynikająca z odczuwanej potrzeby.', refs: ['PHP.4.6', 'JAS.5.16'] },
      { word: 'Enteuxis (ἔντευξις)', strong: 'G1783', nuance: 'Wstawiennictwo za drugiego człowieka przed obliczem Boga.', refs: ['1TI.2.1'] },
    ],
  },
  {
    id: 'syn-zbawienie',
    family: 'Zbawienie, Odkupienie i Usprawiedliwienie',
    caution: 'Każdy z terminów ukazuje inny wymiar dzieła krzyża: ratunek z opresji, wykup z niewoli albo wyrok uniewinnienia.',
    terms: [
      { word: 'Jeszuah (יְשׁוּעָה)', strong: 'H3444', nuance: 'Ratunek, wyzwolenie, pomoc Boża (rdzeń imienia Jezus).', refs: ['EXO.14.13', 'ISA.12.2'] },
      { word: 'Soteria (σωτηρία)', strong: 'G4991', nuance: 'Ocalenie od zguby i pełnia nowego życia w Chrystusie.', refs: ['ACT.4.12', 'ROM.1.16'] },
      { word: 'Apolytrosis (ἀπολύτρωσις)', strong: 'G0629', nuance: 'Wykupienie z niewoli za zapłaconą cenę (okup).', refs: ['ROM.3.24', 'EPH.1.7'] },
      { word: 'Dikaiosyne (δικαιοσύνη)', strong: 'G1343', nuance: 'Sprawiedliwość Boża, uznanie za sprawiedliwego i prawe życie.', refs: ['ROM.3.21-22', '2CO.5.21'] },
    ],
  },
  {
    id: 'syn-chwala',
    family: 'Chwała, Blask i Majestat',
    caution: 'Hebrajska „chwała” dosłownie oznacza „ciężar / wagę” — to ciężar realnej obecności Boga, nie pusta sława.',
    terms: [
      { word: 'Kawod (כָּבוֹד)', strong: 'H3519', nuance: 'Ciężar, majestat, widzialna chwała obecności Bożej (np. w Przybytku).', refs: ['EXO.40.34', 'PSA.19.1', 'ISA.6.3'] },
      { word: 'Doxa (δόξα)', strong: 'G1391', nuance: 'Blask, chwała Boża objawiona w obliczu Jezusa Chrystusa.', refs: ['JHN.1.14', '2CO.4.6', 'REV.21.23'] },
    ],
  },
  {
    id: 'syn-radosc',
    family: 'Radość, Wesele i Błogosławieństwo',
    caution: 'Radość w Piśmie Świętym nie zależy od łatwych okoliczności — jej źródłem jest obecność Pana.',
    terms: [
      { word: 'Simchah (שִׂמְחָה)', strong: 'H8057', nuance: 'Radość świąteczna i wesele w obecności Boga.', refs: ['NEH.8.10', 'PSA.16.11'] },
      { word: 'Chara (χαρά)', strong: 'G5479', nuance: 'Głęboka radość Ducha, możliwa nawet pośród prób.', refs: ['GAL.5.22', 'PHP.4.4'] },
      { word: 'Makarios (μακάριος)', strong: 'G3107', nuance: 'Szczęśliwy, błogosławiony stan człowieka należącego do Królestwa.', refs: ['MAT.5.3-12', 'PSA.1.1'] },
    ],
  },
  {
    id: 'syn-kosciol',
    family: 'Zgromadzenie, Lud Boży i Wspólnota',
    caution: '„Ekklesia” to nigdy budynek z cegły, lecz zgromadzenie powołanych ludzi należących do Chrystusa.',
    terms: [
      { word: 'Qahal (קָהָל)', strong: 'H6951', nuance: 'Zgromadzenie ludu Izraela zwołane przed Bogiem.', refs: ['DEU.9.10', 'PSA.22.22'] },
      { word: 'Ekklesia (ἐκκλησία)', strong: 'G1577', nuance: 'Zbór, Kościół — wspólnota powołanych w Chrystusie.', refs: ['MAT.16.18', 'ACT.2.47', 'EPH.1.22-23'] },
      { word: 'Koinonia (κοινωνία)', strong: 'G2842', nuance: 'Wspólnota, uczestnictwo, wzajemne dzielenie życia i dobra.', refs: ['ACT.2.42', '1JN.1.3', '2CO.13.13'] },
    ],
  },
];

// Typ 12: Konkordancja Intertekstualna (18 powiązań z poziomem pewności!)
const INTERTEXTUAL = [
  { id: 'it-01', certainty: 'Wysoki', title: '„Na początku” — Stworzenie i Wcielenie Słowa', a: 'GEN.1.1-3', b: 'JHN.1.1-5', explain: 'Jan świadomie otwiera swoją Ewangelię identyczną frazą jak Księga Rodzaju (gr. en arche), pokazując, że Jezus-Logos jest autorem pierwszego i nowego stworzenia.' },
  { id: 'it-02', certainty: 'Wysoki', title: 'Drabina Jakuba i otwarte niebo nad Synem Człowieczym', a: 'GEN.28.12', b: 'JHN.1.51', explain: 'Aniołowie wstępujący i zstępujący nie po kamiennej drabinie w Betel, lecz nad samym Jezusem — to On jest żywym pomostem między niebem a ziemią.' },
  { id: 'it-03', certainty: 'Wysoki', title: 'Baranek paschalny i Baranek Boży', a: 'EXO.12.5-13', b: 'JHN.1.29', explain: 'Krew baranka bez skazy ratująca przed śmiercią w Egipcie znajduje wypełnienie w Chrystusie — naszej Paschy (1 Kor 5:7).' },
  { id: 'it-04', certainty: 'Wysoki', title: 'Miedziany wąż na pustyni i wywyższenie na krzyżu', a: 'NUM.21.8-9', b: 'JHN.3.14-15', explain: 'Sam Jezus zestawia spojrzenie z wiarą na znak wywyższony przez Mojżesza ze spojrzeniem na ukrzyżowanego Syna Człowieczego.' },
  { id: 'it-05', certainty: 'Wysoki', title: 'Manna z nieba i Chleb Życia', a: 'EXO.16.4-15', b: 'JHN.6.32-35', explain: 'Codzienny pokarm na pustyni był zapowiedzią prawdziwego Chleba z nieba, który daje życie wieczne.' },
  { id: 'it-06', certainty: 'Wysoki', title: 'Chwała w Przybytku i Słowo, które „rozbiło namiot”', a: 'EXO.40.34-35', b: 'JHN.1.14', explain: 'Grecki czasownik „eskenosen” (zamieszkało / rozbiło namiot) nawiązuje wprost do Namiotu Spotkania wypełnionego chwałą JHWH.' },
  { id: 'it-07', certainty: 'Wysoki', title: 'Ofiara Izaaka na górze Moria i dar Jedynego Syna', a: 'GEN.22.2-14', b: 'ROM.8.32', explain: 'Echo słów „nie oszczędził swojego jedynego syna” z Septuaginty (Rdz 22:16) w Pawłowym opisie daru Boga Ojca.' },
  { id: 'it-08', certainty: 'Wysoki', title: 'Znak Jonasza: trzy dni i zmartwychwstanie', a: 'JON.2.1', b: 'MAT.12.40', explain: 'Jezus przywołuje pobyt Jonasza we wnętrzu wielkiej ryby jako typologiczny znak swojej śmierci i zmartwychwstania.' },
  { id: 'it-09', certainty: 'Wysoki', title: 'Dobry Pasterz Izraela w Księdze Ezechiela i u Jana', a: 'EZK.34.11-16', b: 'JHN.10.11-16', explain: 'Bóg zapowiada u Ezechiela, że sam zatroszczy się o rozproszone owce — w J 10 to dzieło podejmuje Jezus.' },
  { id: 'it-10', certainty: 'Wysoki', title: 'Cztery bestie i Syn Człowieczy u Daniela i w Apokalipsie', a: 'DAN.7.3-14', b: 'REV.13.1-2', explain: 'Apokalipsa Jana syntetyzuje cechy czterech bestii Daniela 7 (lew, niedźwiedź, lampart, dziesięć rogów) w jeden obraz światowej potęgi.' },
  { id: 'it-11', certainty: 'Wysoki', title: 'Raj utracony (Rdz 2–3) i Raj przywrócony (Obj 21–22)', a: 'GEN.2.9-10', b: 'REV.22.1-3', explain: 'Wielka rama (inkluzja) całej Biblii: Drzewo Życia, rzeka i usunięcie przekleństwa spinają pierwszą i ostatnią księgę kanonu.' },
  { id: 'it-12', certainty: 'Wysoki', title: 'Arka Noego i chrzest jako ocalenie przez wodę', a: 'GEN.7.17-23', b: '1PE.3.20-21', explain: 'Apostoł Piotr wprost używa greckiego słowa „antitypos” (odpowiednik) łącząc ocalenie ośmiu osób w arce ze znakiem chrztu.' },
  { id: 'it-13', certainty: 'Średni', title: 'Pięćdziesiątnica pod Synajem i wylanie Ducha w Jerozolimie', a: 'EXO.19.16-19', b: 'ACT.2.1-4', explain: 'Ogień, potężny szum z nieba i zgromadzenie ludu towarzyszą zarówno nadaniu Prawa na kamiennych tablicach, jak i wypisaniu go przez Ducha na sercach.' },
  { id: 'it-14', certainty: 'Średni', title: 'Wieża Babel (pomieszanie języków) i Pięćdziesiątnica (zrozumienie)', a: 'GEN.11.7-9', b: 'ACT.2.6-11', explain: 'Odwrócenie rozproszenia z Babel: Duch Święty nie znosi różnorodności narodów, lecz jednoczy je w zrozumieniu wielkich dzieł Boga.' },
  { id: 'it-15', certainty: 'Średni', title: 'Modlitwa Dawida (Ps 23) i stół Baranka', a: 'PSA.23.1-6', b: 'REV.7.17', explain: 'Baranek pośrodku tronu „będzie ich pasł i poprowadzi do źródeł wód życia” — piękne echo psalmu pasterskiego.' },
  { id: 'it-16', certainty: 'Średni', title: 'Złoty Świecznik (Menora) i siedem zborów Azji', a: 'EXO.25.31-37', b: 'REV.1.12-20', explain: 'Siedmioramienny świecznik ze świątyni staje się w Apokalipsie obrazem Kościołów, pośród których kroczy Chrystus.' },
  { id: 'it-17', certainty: 'Kontekstowy', title: 'Skała na pustyni i Chrystus towarzyszący ludowi', a: 'EXO.17.6', b: '1CO.10.4', explain: 'Typologiczna lektura Pawła wskazująca na duchową obecność Chrystusa w historii wędrówki Izraela.' },
  { id: 'it-18', certainty: 'Kontekstowy', title: 'Pierwszy Adam i Ostatni Adam (Chrystus)', a: 'GEN.2.7', b: '1CO.15.45', explain: 'Kontrast pomiędzy początkiem starej ludzkości podległej śmierci a zmartwychwstałym Chrystusem — dawcą nowego życia.' },
];

// =========================================================================
// 2. RĘKOPISY, PROROCTWA (DANIEL-APOKALIPSA + 4 MODELE) I 13 ZASAD HERMENEUTYKI
// =========================================================================
const MANUSCRIPTS = [
  { id: 'ms-1qisa', name: 'Wielki Zwój Izajasza (1QIsaᵃ)', date: 'ok. 125 przed Chr.', lang: 'Hebrajski', place: 'Qumran (Morze Martwe)', role: 'Najstarsza zachowana w całości kopia księgi biblijnej — ponad 1000 lat starsza od średniowiecznych kodeksów, potwierdzająca zdumiewającą wierność przekazu tekstu masoreckiego.', sampleRef: 'ISA.53.5' },
  { id: 'ms-leningrad', name: 'Kodeks Leningradzki (B19A / WLC)', date: '1008 po Chr.', lang: 'Hebrajski + Aramejski', place: 'Kair → Petersburg', role: 'Najstarszy kompletny rękopis całej Biblii Hebrajskiej z pełną wokalizacją masorecką; stanowi podstawę wydań BHS, BHQ oraz otwartego korpusu WLC/OSHB używanego w naszym module Słowo po Słowie.', sampleRef: 'GEN.1.1' },
  { id: 'ms-aleppo', name: 'Kodeks Aleppo', date: 'ok. 930 po Chr.', lang: 'Hebrajski', place: 'Tyberiada → Jerozolima', role: 'Uważany za najbardziej precyzyjny wzorzec tradycji masoreckiej Ben Aszera (zachowany w ok. 75% po pożarze w 1947 r.).', sampleRef: 'DEU.6.4' },
  { id: 'ms-p52', name: 'Papirus Rylandsa (𝔓52)', date: 'ok. 125 po Chr.', lang: 'Grecki (koine)', place: 'Egipt → Manchester', role: 'Najstarszy znany fragment Nowego Testamentu (ok. 30 lat po spisaniu Ewangelii Jana) — zawiera fragment rozmowy Jezusa z Piłatem z J 18.', sampleRef: 'JHN.18.37-38' },
  { id: 'ms-p46', name: 'Papirus Chester Beatty II (𝔓46)', date: 'ok. 175–225 po Chr.', lang: 'Grecki (koine)', place: 'Egipt → Dublin / Ann Arbor', role: 'Najstarszy obszerny zbiór Listów Pawła (wraz z Listem do Hebrajczyków) spisany ok. 150 lat po apostołach.', sampleRef: 'ROM.8.38-39' },
  { id: 'ms-sinaiticus', name: 'Kodeks Synajski (א / 01)', date: 'ok. 330–360 po Chr.', lang: 'Grecki (majuskuła)', place: 'Klasztor św. Katarzyny (Synaj)', role: 'Najstarszy zachowany w całości egzemplarz Nowego Testamentu (wraz z obszerną częścią Septuaginty).', sampleRef: 'JHN.1.1' },
  { id: 'ms-vaticanus', name: 'Kodeks Watykański (B / 03)', date: 'ok. 300–325 po Chr.', lang: 'Grecki (majuskuła)', place: 'Biblioteka Watykańska', role: 'Jeden z dwóch najważniejszych IV-wiecznych kodeksów Biblii greckiej, fundament współczesnej krytyki tekstu NT.', sampleRef: 'MAT.5.3-12' },
  { id: 'ms-editions', name: 'Wydania krytyczne: SBLGNT / NA28 vs Textus Receptus', date: 'XVI–XXI w.', lang: 'Grecki NT', place: 'Światowa biblistyka', role: 'BCC NT opiera się na tekście krytycznym SBLGNT (uwzględniającym najstarsze papirusy i kodeksy IV w.), a Porównywarka zestawia go obok UBG-2025 (tradycja Textus Receptus), zapewniając czytelnikowi pełną przejrzystość.', sampleRef: '1JN.4.8' },
];

const PROPHETIC_SYMBOLS = [
  { symbol: 'Baranek', meaning: 'Ofiara zastępcza za grzech i zwycięski Mesjasz, Jezus Chrystus.', refs: ['EXO.12.5', 'ISA.53.7', 'JHN.1.29', 'REV.5.6'] },
  { symbol: 'Smok / Pradawny Wąż', meaning: 'Szatan — przeciwnik Boga i oskarżyciel ludu Bożego (wyjaśnione wprost w tekście!).', refs: ['GEN.3.1', 'REV.12.9', 'REV.20.2'] },
  { symbol: 'Wody / Morze', meaning: 'Ludy, tłumy, narody i języki (wyjaśnione dosłownie przez anioła w Obj 17:15).', refs: ['ISA.17.12', 'DAN.7.2-3', 'REV.17.15'] },
  { symbol: 'Wiatr (cztery wiatry)', meaning: 'Wojny, zmagania narodów i poruszenia dziejowe pod kontrolą Boga.', refs: ['JER.49.36', 'DAN.7.2', 'REV.7.1'] },
  { symbol: 'Bestia', meaning: 'Królestwo lub imperium polityczno-religijne (wyjaśnione wprost w Dn 7:17, 23).', refs: ['DAN.7.17', 'DAN.7.23', 'REV.13.1'] },
  { symbol: 'Róg', meaning: 'Król, władza lub potęga polityczna (wyjaśnione w Dn 7:24 i 8:21).', refs: ['DAN.7.24', 'DAN.8.21', 'REV.17.12'] },
  { symbol: 'Niewiasta czysta / Oblubienica', meaning: 'Wierny lud Boży, Kościół zjednoczony z Chrystusem.', refs: ['JER.6.2', 'EPH.5.25-27', 'REV.12.1', 'REV.19.7-8'] },
  { symbol: 'Babilon (w Apokalipsie)', meaning: 'System duchowego buntu, bałwochwalstwa i ucisku przeciw Bogu i Jego ludowi.', refs: ['ISA.21.9', 'REV.14.8', 'REV.18.2-4'] },
  { symbol: 'Świecznik (7 świeczników)', meaning: 'Zbory / Kościoły niosące światło Ewangelii (wyjaśnione wprost w Obj 1:20).', refs: ['EXO.25.31', 'REV.1.20'] },
  { symbol: 'Gwiazdy (w ręce Chrystusa)', meaning: 'Aniołowie / posłańcy zborów (wyjaśnione wprost w Obj 1:20).', refs: ['DAN.12.3', 'REV.1.20'] },
  { symbol: 'Pieczęć Boża', meaning: 'Znak własności, ochrony i wierności Bogu przez Ducha Świętego.', refs: ['EZK.9.4', 'EPH.1.13', 'REV.7.2-3'] },
  { symbol: 'Biała szata', meaning: 'Sprawiedliwość Chrystusa i prawe czyny świętych (wyjaśnione w Obj 19:8).', refs: ['ISA.61.10', 'REV.7.14', 'REV.19.8'] },
];

const PROPHETIC_MODELS = [
  { name: 'Historycyzm', summary: 'Widzi w proroctwach Daniela i Apokalipsy ciągłą panoramę historii Kościoła i imperiów od czasów proroka aż po powrót Chrystusa.', strengths: 'Mocno zakorzeniony w strukturze ciągów imperiów (Dn 2 i 7) oraz tradycji reformacyjnej.', caution: 'Wymaga rzetelności historycznej i unikania sensacyjnego dopasowywania proroctw do bieżących nagłówków.' },
  { name: 'Preteryzm', summary: 'Odnosi większość wizji Apokalipsy do I wieku (prześladowania rzymskie i zburzenie Jerozolimy w 70 r.), zostawiając finał (Obj 20–22) dla paruzji.', strengths: 'Poważnie traktuje bezpośrednich odbiorców z siedmiu zborów Azji Mniejszej.', caution: 'W skrajnej postaci (pełny preteryzm) niesłusznie neguje przyszły, widzialny powrót Chrystusa.' },
  { name: 'Futuryzm', summary: 'Traktuje główną część Apokalipsy (rozdziały 4–22) jako opis skoncentrowanych wydarzeń tuż przed powtórnym przyjściem Jezusa.', strengths: 'Podkreśla dosłowną realność przyszłego zwycięstwa Chrystusa i sądu.', caution: 'Grozi oderwaniem księgi od jej przesłania dla wierzących minionych dwudziestu stuleci i wyznaczaniem dat.' },
  { name: 'Idealizm (Symbolizm)', summary: 'Czyta Apokalipsę jako ponadczasową teologię duchowej walki między Barankiem a siłami zła, powtarzającej się w każdej epoce aż do końca.', strengths: 'Chroni przed sensacjonalizmem i daje silne zastosowanie duszpasterskie w każdym pokoleniu.', caution: 'Może osłabiać konkretne zakotwiczenie proroctw w realnych wydarzeniach historycznych.' },
];

const HERMENEUTICS_13 = [
  'Analiza bliższego i dalszego kontekstu: werset → akapit → rozdział → księga → cały kanon 66 ksiąg.',
  'Ustalenie autora, pierwszych odbiorców, celu napisania i sytuacji historycznej tekstu.',
  'Rozpoznanie gatunku literackiego (narracja, poezja, przysłowie, prawo, proroctwo, list, apokalipsa).',
  'Rzetelna analiza językowa: gramatyka, składnia i użycie słowa w kontekście (sama etymologia nie wystarcza!).',
  'Odczytanie struktury literackiej: powtórzenia, paralelizmy, chiazmy, kontrasty i tok argumentacji.',
  'Zasada „Pismo wyjaśnia Pismo”: fragmenty trudniejsze objaśniamy w świetle jasnych nauk całej Biblii.',
  'Rozróżnienie opisu od nakazu (to, że Biblia opisuje czyjeś zachowanie, nie oznacza, że je pochwala).',
  'Odróżnienie języka dosłownego od metafory, hiperboli i symbolu prorockiego.',
  'Sprawdzenie, jak tekst rozumiano w historii Kościoła i porównanie głównych modeli egzegetycznych.',
  'Wyraźne rozdzielenie znaczenia tekstu dla pierwszych odbiorców od współczesnego zastosowania duchowego.',
  'Uczciwe rozpoznanie własnych założeń wstępnych i ocena siły dowodów (stopień pewności).',
  'Chrystocentryczne spojrzenie na historię zbawienia bez zacierania historycznego sensu Starego Testamentu.',
  'Postawa pokory, modlitwy i posłuszeństwa Słowu Bożemu — celem studium jest poznanie Boga i przemiana życia.',
];

// =========================================================================
// 3. MODUŁ NAUCZYCIELSKI: 12 GOTOWYCH KONSPEKTÓW (GRUPY DOMOWE + KAZANIA)
// =========================================================================
const TEACHER_TEMPLATES = [
  {
    id: 'tpl-gd-gen1',
    type: 'grupa',
    typeLabel: 'Grupa domowa (60 min)',
    title: 'Obraz Boga i wartość każdego człowieka',
    bookId: 'GEN',
    chapter: 1,
    refSpec: 'GEN.1.26-31',
    goal: 'Odkryć niezbywalną godność człowieka jako stworzonego na obraz Boga i odpowiedzieć praktyczną troską o innych.',
    icebreaker: 'Jakie miejsce w przyrodzie ostatnio najbardziej zachwyciło Cię swoim pięknem i ładem?',
    points: [
      'Bóg stwarza Słowem z miłości, a nie z przemocy — cały świat ma sens i porządek (Rdz 1:1–25).',
      'Człowiek — kobieta i mężczyzna — nosi obraz Boga (imago Dei), co wyklucza pogardę i wyższość (Rdz 1:27).',
      'Odpowiedzialne panowanie to nie wyzysk, lecz służebna opieka na wzór dobrego Stwórcy (Rdz 1:28–31).',
    ],
    questions: [
      'Co w codziennym tempie życia sprawia, że zapominamy o własnej godności jako dzieci Bożych?',
      'Wobec której osoby w Twoim otoczeniu szczególnie trudno dostrzec dziś obraz Boga — i jak możesz to zmienić?',
      'Jaką jedną małą rzecz w domu, pracy lub parafii możesz w tym tygodniu uporządkować na chwałę Stwórcy?',
    ],
    prayer: 'Podziękujcie Bogu za dar życia, piękno stworzenia i konkretne osoby obecne w grupie.',
  },
  {
    id: 'tpl-gd-psa23',
    type: 'grupa',
    typeLabel: 'Grupa domowa (60 min)',
    title: 'Gdy przechodzę przez ciemną dolinę — Psalm 23',
    bookId: 'PSA',
    chapter: 23,
    refSpec: 'PSA.23.1-6',
    goal: 'Zbudować konkretne zaufanie do obecności Dobrego Pasterza pośród stresu, niepewności i życiowych prób.',
    icebreaker: 'Kiedy ostatnio poczułeś prawdziwy wewnętrzny odpoczynek — co Ci w tym pomogło?',
    points: [
      'Zależność daje wolność: „PAN jest moim Pasterzem” — to On bierze odpowiedzialność za owce (w. 1–3).',
      'W ciemnej dolinie Psalmista przechodzi z „On” na osobiste „Ty jesteś ze mną” (w. 4).',
      'Stół zastawiony w obecności wrogów: pokój Boży nie czeka, aż znikną wszystkie problemy (w. 5–6).',
    ],
    questions: [
      'Które zdanie Psalmu 23 brzmi dziś dla Ciebie najmocniej — i dlaczego?',
      'Czym różni się życie w ciągłym pośpiechu od prowadzenia przez Pasterza „nad wody odpoczynku”?',
      'Jak możemy jako grupa być widzialnym znakiem troski Dobrego Pasterza dla kogoś w trudnej dolinie?',
    ],
    prayer: 'Pomódlcie się w parach o konkretne obszary lęku, oddając je Jezusowi — Dobremu Pasterzowi (J 10:11).',
  },
  {
    id: 'tpl-gd-jhn1',
    type: 'grupa',
    typeLabel: 'Grupa domowa (60 min)',
    title: 'Słowo stało się ciałem — Bóg, który przyszedł blisko',
    bookId: 'JHN',
    chapter: 1,
    refSpec: 'JHN.1.1-14',
    goal: 'Zrozumieć, że Jezus jest zarówno odwiecznym Bogiem-Stwórcą, jak i bliskim Przyjacielem pełnym łaski i prawdy.',
    icebreaker: 'Gdybyś mógł opisać Jezusa jednemu przyjacielowi w dwóch zdaniach, jakich słów byś użył?',
    points: [
      'Jezus jako Logos (G3056) nie zaczął istnieć w Betlejem — był u Boga od wieczności (w. 1–3).',
      'Światłość świeci w ciemności i ciemność jej nie przemogła (w. 4–5).',
      'Wcielenie to „rozbicie namiotu” pośród nas — Bóg łączy pełnię łaski z pełnią prawdy (w. 14).',
    ],
    questions: [
      'Dlaczego potrzebujemy jednocześnie i „łaski”, i „prawdy” — co się dzieje, gdy zostaje tylko jedno z nich?',
      'W jaki sposób zaproszenie Jezusa „Przyjdźcie, a zobaczycie” (J 1:39) zmienia sposób rozmowy o wierze z innymi?',
      'Gdzie w tym tygodniu potrzebujesz światła Chrystusa zamiast własnego lęku?',
    ],
    prayer: 'Uwielbiajcie Jezusa jako Światłość świata i proście o odwagę zapraszania innych słowami: „Przyjdź i zobacz”.',
  },
  {
    id: 'tpl-gd-luk15',
    type: 'grupa',
    typeLabel: 'Grupa domowa (60 min)',
    title: 'Dwaj synowie i jedno serce Ojca',
    bookId: 'LUK',
    chapter: 15,
    refSpec: 'LUK.15.11-32',
    goal: 'Odkryć uzdrawiającą łaskę Ojca zarówno dla buntującego się serca, jak i dla chłodnej, zasługującej religijności.',
    icebreaker: 'Jakie przyjęcie lub powitanie ze swojego życia wspominasz najcieplej?',
    points: [
      'Młodszy syn szuka wolności z dala od Ojca — odkrywa, że egoizm prowadzi do pustki (w. 11–19).',
      'Ojciec wybiega na spotkanie, zanim syn dokończy wyuczoną mowę — łaska wyprzedza zasługę (w. 20–24).',
      'Starszy brat jest w domu, ale sercem daleko — Ojciec wychodzi na zewnątrz także do niego (w. 25–32).',
    ],
    questions: [
      'Z którym z dwóch braci częściej się utożsamiasz w tym etapie życia?',
      'Co najbardziej porusza Cię w postawie Ojca wobec młodszego i starszego syna?',
      'Kogo w swoim życiu możesz w tym tygodniu przyjąć bez wypominania przeszłości?',
    ],
    prayer: 'Podziękujcie Ojcu za otwarte ramiona i módlcie się o osoby, które oddaliły się od Boga.',
  },
  {
    id: 'tpl-gd-1co13',
    type: 'grupa',
    typeLabel: 'Grupa domowa (60 min)',
    title: 'Miłość, która nigdy nie ustaje — test codzienności',
    bookId: '1CO',
    chapter: 13,
    refSpec: '1CO.13.1-13',
    goal: 'Przełożyć biblijną miłość agape z poetyckiego hasła na konkretne nawyki w rodzinie, zborze i pracy.',
    icebreaker: 'Jaki mały, niepozorny gest życzliwości ze strony innej osoby zapamiętałeś na lata?',
    points: [
      'Największe talenty, wiedza i ofiarność bez miłości są puste jak dźwięcząca miedź (w. 1–3).',
      'W grece Paweł opisuje miłość 15 czasownikami — miłość to to, co robisz, a nie tylko co czujesz (w. 4–7).',
      'Wszystko, co tymczasowe, przeminie; pozostają wiara, nadzieja i największa z nich — miłość (w. 8–13).',
    ],
    questions: [
      'Wstaw swoje imię zamiast słowa „miłość” w w. 4–7 — które jedno zdanie jest dziś Twoim największym wyzwaniem?',
      'Dlaczego tak łatwo mylić miłość z brakiem granic lub z uległością (por. w. 6: „raduje się z prawdy”)?',
      'Jaki jeden konkretny czyn miłości (cierpliwość, brak urazy, dobre słowo) wybierasz na najbliższe 7 dni?',
    ],
    prayer: 'Proście Ducha Świętego o owoc miłości tam, gdzie brakuje już ludzkich sił.',
  },
  {
    id: 'tpl-gd-1jn4',
    type: 'grupa',
    typeLabel: 'Grupa domowa (60 min)',
    title: 'Doskonała miłość usuwa lęk',
    bookId: '1JN',
    chapter: 4,
    refSpec: '1JN.4.7-21',
    goal: 'Doświadczyć pewności Bożej miłości, która uwalnia od lęku przed sądem i uczy miłowania braci i sióstr.',
    icebreaker: 'Czego najczęściej boją się dziś ludzie w naszym pokoleniu?',
    points: [
      'Źródło: nie my pierwsi umiłowaliśmy Boga, lecz On nas umiłował i posłał Syna (w. 7–10).',
      'Wiarygodność: niewidzialnego Boga świat poznaje po widzialnej miłości Jego dzieci (w. 11–12, 20).',
      'Wolność: pewność w dniu sądu wynika z tego, że trwamy w Jego miłości (w. 17–19).',
    ],
    questions: [
      'Dlaczego lęk przed karą i prawdziwa miłość nie potrafią długo mieszkać w jednym sercu?',
      'Co pomaga Ci wracać do prawdy „On pierwszy nas umiłował”, gdy czujesz się niewystarczający?',
      'Jak możemy praktycznie okazać jedność i miłość w naszej lokalnej wspólnocie?',
    ],
    prayer: 'Módlcie się o uwolnienie od lęku i o świadectwo jedności chrześcijan.',
  },
  {
    id: 'tpl-kaz-isa53',
    type: 'kazanie',
    typeLabel: 'Szkic kazania / nauczania',
    title: 'Rany, które przynoszą pokój (Izajasz 53)',
    bookId: 'ISA',
    chapter: 53,
    refSpec: 'ISA.53.1-12',
    goal: 'Ukazać centrum Ewangelii już w Starym Testamencie: zastępcze cierpienie i zwycięstwo Mesjasza.',
    icebreaker: 'Wprowadzenie: Wielki Zwój Izajasza z Qumran (ok. 125 przed Chr.) — siedem wieków przed Golgotą spisano dokładny portret krzyża.',
    points: [
      'I. Zaskakujący Mesjasz: odrzucony i wzgardzony zamiast oczekiwanego zdobywcy (w. 1–3).',
      'II. Zastępcza wymiana: „nasze choroby”, „nasze winy” — kara dla naszego pokoju spadła na Niego (w. 4–6).',
      'III. Zwycięstwo poza grobem: po udręce duszy ujrzy światło i usprawiedliwi wielu (w. 10–12).',
    ],
    questions: [
      'Czy próbujesz jeszcze „spłacać” przed Bogiem dług, za który Mesjasz już w pełni zapłacił?',
      'Jak pokój wywalczony na krzyżu (szalom, H7965) przemienia Twoje sumienie?',
      'Komu możesz w tym tygodniu opowiedzieć prostą dobrą nowinę o Jezusie jak Filip etiopskiemu dostojnikowi (Dz 8)?',
    ],
    prayer: 'Wezwanie do przyjęcia przebaczenia Chrystusa z wdzięcznością i dziękczynienia za krzyż.',
  },
  {
    id: 'tpl-kaz-mat5',
    type: 'kazanie',
    typeLabel: 'Szkic kazania / nauczania',
    title: 'Manifest Królestwa: Błogosławieństwa, które odwracają świat',
    bookId: 'MAT',
    chapter: 5,
    refSpec: 'MAT.5.1-16',
    goal: 'Przedstawić wartości Królestwa Bożego jako drogę prawdziwego szczęścia (makarios) oraz powołanie do bycia solą i światłem.',
    icebreaker: 'Kontrast: co współczesne reklamy obiecują jako przepis na „szczęście” kontra pierwsze zdania Jezusa na górze.',
    points: [
      'I. Fundament łaski: ubodzy w duchu i zasmuceni nie zasługują na Królestwo — otrzymują je jako dar (w. 3–6).',
      'II. Charakter ucznia: miłosierdzie, czystość serca i czynienie pokoju w podzielonym świecie (w. 7–9).',
      'III. Misja obecności: sól nie może zostać w solniczce, a światło nie jest po to, by je chować (w. 13–16).',
    ],
    questions: [
      'Które z ośmiu błogosławieństw najmocniej zderza się z Twoimi naturalnymi odruchami?',
      'Gdzie w codziennym świecie (dom, praca, internet) masz być dziś „solą” i „światłem”?',
      'Czy ludzie widząc Twoje dobre czyny, chwalą Ciebie czy Ojca w niebie (w. 16)?',
    ],
    prayer: 'Modlitwa o odnowę serca według Kazania na Górze i pokorną obecność w świecie.',
  },
  {
    id: 'tpl-kaz-jhn3',
    type: 'kazanie',
    typeLabel: 'Szkic kazania / nauczania',
    title: 'Nowe narodzenie z wysoka — rozmowa z Nikodemem',
    bookId: 'JHN',
    chapter: 3,
    refSpec: 'JHN.3.1-17',
    goal: 'Wyjaśnić istotę nowego narodzenia z Ducha oraz miłość Boga, który nie przyszedł potępić, lecz zbawić świat.',
    icebreaker: 'Nikodem miał wszystko, co daje religijny prestiż — wiedzę, pozycję i moralność — a jednak przyszedł nocą z pustką w sercu.',
    points: [
      'I. Religijna poprawa nie wystarcza — człowiek potrzebuje nowego życia „z wysoka” (gr. anothen, w. 3–8).',
      'II. Jak miedziany wąż na pustyni: zbawienie przychodzi przez spojrzenie z wiarą na ukrzyżowanego Syna (w. 14–15).',
      'III. Serce Ewangelii: Bóg tak umiłował świat, że dał — nie po to, by sądzić, lecz by ratować (w. 16–17).',
    ],
    questions: [
      'Czym różni się samo „bycie religijnym” od żywej relacji zrodzonej z Ducha Świętego?',
      'Jak w. 17 („nie posłał, aby sądzić świat, lecz aby świat został zbawiony”) koryguje fałszywy obraz surowego Boga?',
      'Jaki pierwszy krok zaufania Jezusowi możesz zrobić właśnie dziś?',
    ],
    prayer: 'Modlitwa o odnowienie przez Ducha Świętego i otwartość dla poszukujących Boga.',
  },
  {
    id: 'tpl-kaz-jhn14',
    type: 'kazanie',
    typeLabel: 'Szkic kazania / nauczania',
    title: 'Niech nie trwoży się wasze serce — droga, prawda, życie i Pocieszyciel',
    bookId: 'JHN',
    chapter: 14,
    refSpec: 'JHN.14.1-27',
    goal: 'Przynieść biblijne pocieszenie w czasach niepokoju przez obietnicę domu Ojca, obecności Ducha Świętego i pokoju Chrystusa.',
    icebreaker: 'Jezus wypowiada te słowa w noc przed własnym aresztowaniem — sam idąc na krzyż, pociesza przerażonych uczniów.',
    points: [
      'I. Kotwica nadziei: w domu Ojca jest wiele mieszkań — Jezus przygotowuje miejsce i wróci (w. 1–3).',
      'II. Wyłączność łaski: Jezus nie pokazuje tylko mapy — On sam jest Drogą, Prawdą i Życiem (w. 6).',
      'III. Obecność na co dzień: dar Parakleta (Orędownika) i pokój inny niż ten, który daje świat (w. 16, 27).',
    ],
    questions: [
      'Jak różni się pokój dawany przez świat (zależny od okoliczności) od pokoju Chrystusa?',
      'Co oznacza dla Ciebie w tym tygodniu, że Duch Święty jest Twoim codziennym Orędownikiem i Pomocnikiem?',
      'Jak możesz przekazać nadzieję z J 14 osobie przeżywającej żałobę lub niepokój?',
    ],
    prayer: 'Modlitwa o Boży pokój dla niespokojnych serc i prowadzenie Ducha Świętego.',
  },
  {
    id: 'tpl-kaz-rom8',
    type: 'kazanie',
    typeLabel: 'Szkic kazania / nauczania',
    title: 'Żadnego potępienia i nic nas nie odłączy — szczyt Ewangelii (Rz 8)',
    bookId: 'ROM',
    chapter: 8,
    refSpec: 'ROM.8.1-39',
    goal: 'Utwierdzić wierzących w niezachwianej pewności zbawienia i synostwa Bożego w Chrystusie Jezusie.',
    icebreaker: 'List do Rzymian 8 otwiera się słowami „żadnego potępienia” (w. 1), a zamyka „nic nie odłączy” (w. 39).',
    points: [
      'I. Wolność od winy: nie ma już wyroku potępienia dla tych, którzy są w Mesjaszu Jezusie (w. 1–4).',
      'II. Nowa tożsamość: Duch przybrania za synów pozwala wołać do Boga „Abba, Ojcze!” (w. 14–17).',
      'III. Niepokonana miłość: nawet w cierpieniu Bóg współdziała ku dobru i nic nas nie odłączy (w. 28, 38–39).',
    ],
    questions: [
      'Z jakimi głosami potępienia i poczucia winy najczęściej walczysz — jak odpowiada na nie Rz 8:1?',
      'Jak w. 28 chroni nas zarówno przed naiwnym optymizmem, jak i przed rozpaczą?',
      'Co w Twoim życiu wyglądałoby inaczej, gdybyś naprawdę uwierzył w w. 38–39?',
    ],
    prayer: 'Dziękczynienie za pełnię wolności i niezłomnej miłości Boga w Jezusie Chrystusie.',
  },
  {
    id: 'tpl-kaz-eph2',
    type: 'kazanie',
    typeLabel: 'Szkic kazania / nauczania',
    title: '„Ale Bóg…” — zbawieni z łaski do dobrych dzieł (Ef 2)',
    bookId: 'EPH',
    chapter: 2,
    refSpec: 'EPH.2.1-14',
    goal: 'Wyraźnie odróżnić łaskę jako jedyną podstawę zbawienia od dobrych uczynków jako jej radosnego owocu.',
    icebreaker: 'Dwa najważniejsze słowa Ewangelii w Ef 2:4: „Bóg zaś, bogaty w miłosierdzie…” — zwrot, który zmienia ludzką historię.',
    points: [
      'I. Diagnoza bez złudzeń: człowiek nie potrzebuje tylko małej korekty, lecz ożywienia ze śmierci duchowej (w. 1–3).',
      'II. Ratunek z łaski: zbawienie jest darem przez wiarę — nie z uczynków, aby nikt się nie chlubił (w. 4–9).',
      'III. Cel nowego życia: jesteśmy Bożym dziełem (gr. poiema — poemat/arcydzieło) stworzonym do dobrych czynów i jedności (w. 10, 14).',
    ],
    questions: [
      'Dlaczego tak ważne jest zachowanie kolejności: najpierw łaska (w. 8–9), a potem dobre uczynki (w. 10)?',
      'Co znaczy dla Twojego poczucia sensu, że Bóg nazywa Cię swoim „dziełem” (poiema)?',
      'Jakie „ściany przegrody” (w. 14) w relacjach lub społeczności Chrystus zaprasza dziś do zburzenia?',
    ],
    prayer: 'Podziękowanie za dar zbawienia i prośba o gotowość do dobrych dzieł przygotowanych przez Boga.',
  },
];

// =========================================================================
// VALIDATE 100% OF CITATIONS AGAINST BCC PL TEXT PACKS!
// =========================================================================
for (const q of QUOTATIONS) {
  assertRefValid(q.ot, `quotation ${q.id} OT`);
  assertRefValid(q.nt, `quotation ${q.id} NT`);
}
for (const g of SYNONYM_GROUPS) {
  for (const t of g.terms) {
    for (const r of t.refs) assertRefValid(r, `synonym ${g.id} ${t.word}`);
  }
}
for (const it of INTERTEXTUAL) {
  assertRefValid(it.a, `intertextual ${it.id} A`);
  assertRefValid(it.b, `intertextual ${it.id} B`);
}
for (const ms of MANUSCRIPTS) {
  assertRefValid(ms.sampleRef, `manuscript ${ms.id}`);
}
for (const sym of PROPHETIC_SYMBOLS) {
  for (const r of sym.refs) assertRefValid(r, `symbol ${sym.symbol}`);
}
for (const tpl of TEACHER_TEMPLATES) {
  assertChapterValid(tpl.bookId, tpl.chapter, `template ${tpl.id}`);
  assertRefValid(tpl.refSpec, `template ${tpl.id}`);
}

fs.mkdirSync(ADV_DIR, { recursive: true });

const concAdvOut = {
  schemaVersion: '1.0.0',
  counts: {
    quotations: QUOTATIONS.length,
    synonymGroups: SYNONYM_GROUPS.length,
    intertextual: INTERTEXTUAL.length,
  },
  quotations: QUOTATIONS,
  synonymGroups: SYNONYM_GROUPS,
  intertextual: INTERTEXTUAL,
};

const msHermOut = {
  schemaVersion: '1.0.0',
  counts: {
    manuscripts: MANUSCRIPTS.length,
    propheticSymbols: PROPHETIC_SYMBOLS.length,
    propheticModels: PROPHETIC_MODELS.length,
    hermeneuticsRules: HERMENEUTICS_13.length,
  },
  manuscripts: MANUSCRIPTS,
  propheticSymbols: PROPHETIC_SYMBOLS,
  propheticModels: PROPHETIC_MODELS,
  hermeneutics: HERMENEUTICS_13,
};

const teacherOut = {
  schemaVersion: '1.0.0',
  count: TEACHER_TEMPLATES.length,
  templates: TEACHER_TEMPLATES,
};

const f1 = path.join(ADV_DIR, 'concordance-advanced.json');
const f2 = path.join(ADV_DIR, 'manuscripts-hermeneutics.json');
const f3 = path.join(ADV_DIR, 'teacher-templates.json');

fs.writeFileSync(f1, JSON.stringify(concAdvOut));
fs.writeFileSync(f2, JSON.stringify(msHermOut));
fs.writeFileSync(f3, JSON.stringify(teacherOut));

// Update meta.json stats & stage
meta.stage = 'etap-4-asystent-i-nauczyciel';
meta.generatedAt = new Date().toISOString();
meta.stats.concordanceTypes = 12;
meta.stats.quotationsStNt = QUOTATIONS.length;
meta.stats.synonymGroups = SYNONYM_GROUPS.length;
meta.stats.intertextualLinks = INTERTEXTUAL.length;
meta.stats.manuscripts = MANUSCRIPTS.length;
meta.stats.propheticSymbols = PROPHETIC_SYMBOLS.length;
meta.stats.teacherTemplates = TEACHER_TEMPLATES.length;
fs.writeFileSync(path.join(STUDY_DIR, 'meta.json'), JSON.stringify(meta));

const totalKb = ((fs.statSync(f1).size + fs.statSync(f2).size + fs.statSync(f3).size) / 1024).toFixed(1);
console.log('[BCC Study Stage 4] DONE!');
console.log(`  100% Bible citations verified against 31,076 BCC PL verses!`);
console.log(`  Concordance Types 10-12: ${QUOTATIONS.length} quotes + ${SYNONYM_GROUPS.length} synonym families + ${INTERTEXTUAL.length} intertextual echoes`);
console.log(`  Manuscripts: ${MANUSCRIPTS.length} | Symbols: ${PROPHETIC_SYMBOLS.length} | Models: ${PROPHETIC_MODELS.length} | Hermeneutics: ${HERMENEUTICS_13.length}`);
console.log(`  Teacher Templates: ${TEACHER_TEMPLATES.length} (6 small-group + 6 sermon)`);
console.log(`  Files added: 3 (${totalKb} KB total)`);
