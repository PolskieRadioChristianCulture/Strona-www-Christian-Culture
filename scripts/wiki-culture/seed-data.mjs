// Wiki Culture P0 — Kanoniczne dane startowe (18 działów + 20 flagowych haseł + indeks 66 ksiąg)
// Wszystkie hasła przestrzegają Konstytucji Redakcyjnej CC:
// oddzielają fakty historyczne, interpretacje, stanowiska tradycji i zastosowanie duchowe.
// Żadnych zmyślonych cytatów, fałszywych liczników ani ukrywania udziału AI.

export const CATEGORIES = [
  { id: 'cat-biblia', slug: 'biblia', name: 'Biblia', description: '66 ksiąg Starego i Nowego Testamentu, postacie, wydarzenia i struktura Pisma Świętego.', icon: 'book', sort_order: 1, cc_link: '/biblia-christian-culture/' },
  { id: 'cat-teologia', slug: 'teologia', name: 'Teologia', description: 'Podstawowe doktryny chrześcijańskie: Bóg, chrystologia, pneumatologia, soteriologia i eklezjologia.', icon: 'compass', sort_order: 2, cc_link: '/biblia-christian-culture/studium/' },
  { id: 'cat-historia', slug: 'historia-chrzescijanstwa', name: 'Historia chrześcijaństwa', description: 'Dzieje Kościoła od I wieku przez starożytność, średniowiecze, reformację po współczesność.', icon: 'landmark', sort_order: 3, cc_link: '/historia/' },
  { id: 'cat-biografie', slug: 'biografie', name: 'Biografie', description: 'Życiorysy postaci biblijnych, ojców Kościoła, reformatorów, misjonarzy i świadków wiary.', icon: 'user', sort_order: 4, cc_link: '/biblioteka-pionierow/' },
  { id: 'cat-geografia', slug: 'geografia-biblijna', name: 'Geografia biblijna', description: 'Miasta, krainy, rzeki, szlaki i miejsca wydarzeń Starego i Nowego Testamentu.', icon: 'map', sort_order: 5, cc_link: '/biblia-christian-culture/studium/#mapa' },
  { id: 'cat-archeologia', slug: 'archeologia-biblijna', name: 'Archeologia biblijna', description: 'Odkrycia rękopisów, inskrypcji i stanowisk archeologicznych związanych z Biblią.', icon: 'layers', sort_order: 6, cc_link: '/historia/' },
  { id: 'cat-jezyki', slug: 'jezyki-biblijne', name: 'Języki biblijne', description: 'Język hebrajski, aramejski i grecki koine — gramatyka, słownictwo, przekłady i rękopisy.', icon: 'type', sort_order: 7, cc_link: '/mojabiblia/' },
  { id: 'cat-apologetyka', slug: 'apologetyka', name: 'Apologetyka', description: 'Racjonalne i historyczne podstawy wiary chrześcijańskiej oraz odpowiedzi na kluczowe pytania.', icon: 'shield', sort_order: 8, cc_link: '/apologetyka/' },
  { id: 'cat-proroctwa', slug: 'proroctwa', name: 'Proroctwa', description: 'Księgi prorockie, apokaliptyka biblijna, symbolika i zasady odpowiedzialnej hermeneutyki.', icon: 'eye', sort_order: 9, cc_link: '/biblia-christian-culture/studium/#proroctwa' },
  { id: 'cat-leksykon', slug: 'leksykon', name: 'Leksykon', description: 'Definicje pojęć biblijnych, teologicznych, liturgicznych i historycznych.', icon: 'bookmark', sort_order: 10, cc_link: '/biblia-christian-culture/studium/#slownik' },
  { id: 'cat-kultura', slug: 'kultura-chrzescijanska', name: 'Kultura chrześcijańska', description: 'Muzyka sakralna, literatura, film, sztuka i media zakorzenione w dziedzictwie Ewangelii.', icon: 'music', sort_order: 11, cc_link: '/kultura/' },
  { id: 'cat-zycie', slug: 'zycie-chrzescijanskie', name: 'Życie chrześcijańskie', description: 'Modlitwa, codzienna duchowość, rodzina, etyka, odpoczynek i służba bliźniemu.', icon: 'heart', sort_order: 12, cc_link: '/zycie-chrzescijanskie/' },
  { id: 'cat-misje', slug: 'misje', name: 'Misje', description: 'Historia i współczesność głoszenia Ewangelii na świecie oraz tłumaczenia Biblii.', icon: 'globe', sort_order: 13, cc_link: '/misje/' },
  { id: 'cat-wspolnoty', slug: 'wspolnoty-i-denominacje', name: 'Wspólnoty i denominacje', description: 'Rzetelny opis tradycji katolickiej, prawosławnej, protestanckiej i nurtów ewangelicznych.', icon: 'users', sort_order: 14, cc_link: '/wspolnoty/' },
  { id: 'cat-nauka', slug: 'nauka-i-wiara', name: 'Nauka i wiara', description: 'Dialog między naukami przyrodniczymi, filozofią nauki a teologią stworzenia.', icon: 'atom', sort_order: 15, cc_link: '/nauka/' },
  { id: 'cat-biblioteka', slug: 'biblioteka', name: 'Biblioteka', description: 'Przegląd źródeł, książek, komentarzy biblijnych, dokumentów i opracowań.', icon: 'library', sort_order: 16, cc_link: '/biblioteka/' },
  { id: 'cat-religioznawstwo', slug: 'religioznawstwo', name: 'Religioznawstwo', description: 'Kontekst historyczno-porównawczy judaizmu, religii starożytnego Bliskiego Wschodu i współczesnych wierzeń.', icon: 'scale', sort_order: 17, cc_link: '/pytania-o-boga/' },
  { id: 'cat-wspolczesne', slug: 'wspolczesne-chrzescijanstwo', name: 'Współczesne chrześcijaństwo', description: 'Wyzwania XXI wieku, etyka cyfrowa, wolność religijna, media i obecność chrześcijan w świecie.', icon: 'radio', sort_order: 18, cc_link: '/news/' }
];

export const REDIRECTS = [
  { from: 'pismo-swiete', to: 'biblia' },
  { from: 'chrystus', to: 'jezus-chrystus' },
  { from: 'jezus', to: 'jezus-chrystus' },
  { from: 'lxx', to: 'septuaginta' },
  { from: 'zwoje-znad-morza-martwego', to: 'qumran' },
  { from: 'apostol-pawel', to: 'pawel-z-tarsu' },
  { from: 'greka-koine', to: 'jezyk-grecki-koine' },
  { from: 'hebrajski', to: 'jezyk-hebrajski' }
];

export const ARTICLES = [
  {
    id: 'art-biblia',
    concept_id: 'cpt-biblia',
    slug: 'biblia',
    title: 'Biblia',
    aliases: ['Pismo Święte', 'Słowo Boże', 'Biblia Christian Culture', 'Stary i Nowy Testament'],
    categories: ['biblia', 'teologia', 'leksykon'],
    tags: ['pismo-swiete', 'kanon', 'stary-testament', 'nowy-testament'],
    is_featured: 1,
    did_you_know: 'Słowo „Biblia” wywodzi się od greckiego wyrazu *ta biblia* (liczba mnoga), oznaczającego dosłownie „książki” lub „zwoje” — zbiór pism powstałych na przestrzeni ponad tysiąca lat.',
    historical_event_date: 'II w. p.n.e. – I w. n.e.',
    historical_event_text: 'Zakończenie spisywania ksiąg Nowego Testamentu u schyłku I wieku oraz wczesne gromadzenie ich w kodeksy.',
    summary: 'Zbiór natchnionych ksiąg Starego i Nowego Testamentu — w kanonie redakcyjnym Christian Culture obejmujący 66 ksiąg i 1 189 rozdziałów — uznawany przez chrześcijan za podstawowe źródło objawienia Boga.',
    infobox: {
      'Rodzaj': 'Zbiór ksiąg świętych (biblioteka)',
      'Kanon redakcyjny CC': '66 ksiąg (39 ST + 27 NT)',
      'Liczba rozdziałów': '1 189',
      'Języki oryginalne': 'Hebrajski, aramejski, grecki koine',
      'Czas powstawania': 'Ok. XV w. p.n.e. – I w. n.e.',
      'Przekład w ekosystemie': 'Biblia Christian Culture (BCC)'
    },
    bible_refs: [
      { book_id: '2TI', slug: '2-tymoteusza', chapter: 3, verse_start: 16, verse_end: 17, label: '2 Tymoteusza 3:16–17' },
      { book_id: '2PE', slug: '2-piotra', chapter: 1, verse_start: 20, verse_end: 21, label: '2 Piotra 1:20–21' },
      { book_id: 'PSA', slug: 'psalmy', chapter: 119, verse_start: 105, verse_end: 105, label: 'Psalm 119:105' }
    ],
    related: ['kanon-biblijny', 'jezus-chrystus', 'ewangelia', 'septuaginta', 'qumran', 'indeks-66-ksiag-biblijnych'],
    sources: [
      { title: 'Biblia Christian Culture — kanon 66 ksiąg', author: 'Zespół Redakcyjny CC', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblia-christian-culture/', locator: 'Spis ksiąg', verification_status: 'verified' },
      { title: 'Biblia Hebraica / Westminster Leningrad Codex (WLC)', author: 'OSHB / Masoreci', publisher: 'Open Scriptures', url: 'https://hb.openscriptures.org/', locator: 'Stary Testament', verification_status: 'verified' },
      { title: 'The Greek New Testament: SBL Edition (SBLGNT)', author: 'Michael W. Holmes (red.)', publisher: 'Society of Biblical Literature', url: 'https://sblgnt.com/', locator: 'Nowy Testament', verification_status: 'verified' }
    ],
    content_markdown: `**Biblia** (z gr. *tὰ βιβλία* — „książki”, „zwoje”) jest zbiorem świętych pism judaizmu (Tanach / Stary Testament) i chrześcijaństwa (Stary i Nowy Testament). Powstawała przez około piętnaście stuleci w trzech językach: [[jezyk-hebrajski|hebrajskim]], aramejskim oraz [[jezyk-grecki-koine|greckim koine]].

## Struktura i kanon redakcyjny
W kanonie redakcyjnym Wiki Culture i [[indeks-66-ksiag-biblijnych|Biblii Christian Culture]] Biblia obejmuje **66 ksiąg**:
- **Stary Testament (39 ksiąg):** Pięcioksiąg (5), księgi historyczne (12), poetyckie i mądrościowe (5), Prorocy Więksi (5) i Prorocy Mniejsi (12).
- **Nowy Testament (27 ksiąg):** cztery Ewangelie, Dzieje Apostolskie, listy apostolskie (21) oraz Apokalipsa św. Jana.

Różne tradycje chrześcijańskie różnią się zakresem kanonu Starego Testamentu: tradycje katolicka i prawosławna włączają dodatkowo księgi deuterokanoniczne (apokryfy). Szczegółowe omówienie tego zagadnienia zawiera hasło [[kanon-biblijny|kanon biblijny]].

## Gatunki literackie i interpretacja
Biblia nie jest jednorodnym traktatem, lecz biblioteką obejmującą narrację historyczną, prawo, poezję hebrajską, literaturę mądrościową, proroctwa, listy apostolskie oraz apokaliptykę. Rzetelna lektura wymaga rozróżnienia **faktu historycznego**, **kontekstu literackiego** i **zastosowania duchowego**, aby nie wyrywać pojedynczych zdań z ich pierwotnego sensu.[^1]

## Przekaz tekstowy i przekłady
Wiarygodność tekstu Starego Testamentu potwierdzają odkrycia rękopisów w [[qumran|Qumran]] (zwłaszcza Wielki Zwój Izajasza) oraz starożytne przekłady, na czele z [[septuaginta|Septuagintą]]. Nowy Testament zachował się w ponad pięciu tysiącach greckich manuskryptów, co czyni go najlepiej udokumentowanym zbiorem tekstów starożytności.

## Perspektywa teologiczna
Chrześcijanie wszystkich głównych nurtów wyznają, że Pismo Święte wskazuje na osobę i dzieło [[jezus-chrystus|Jezusa Chrystusa]], a jego centralnym przesłaniem jest [[ewangelia|Ewangelia]] o [[laska|łasce]] i [[zbawienie|zbawieniu]].

[^1]: Zasada kontekstowej interpretacji Pisma Świętego — zob. także Centrum Studiowania: https://polskieradio.cc/biblia-christian-culture/studium/`
  },
  {
    id: 'art-kanon',
    concept_id: 'cpt-kanon-biblijny',
    slug: 'kanon-biblijny',
    title: 'Kanon biblijny',
    aliases: ['Kanon Pisma Świętego', '66 ksiąg', 'Tanach', 'Deuterokanon'],
    categories: ['biblia', 'historia-chrzescijanstwa', 'teologia'],
    tags: ['kanon', 'stary-testament', 'nowy-testament'],
    did_you_know: 'Najstarsza zachowana lista wszystkich 27 ksiąg Nowego Testamentu zgodna z dzisiejszym kanonem pochodzi z 39. Listu Wielkanocnego Atanazego z Aleksandrii (367 r. n.e.).',
    summary: 'Zbiór ksiąg uznanych przez wspólnotę wiary za natchnione i normatywne dla nauki oraz życia. Opis historycznego kształtowania kanonu Starego i Nowego Testamentu.',
    infobox: {
      'Kanon hebrajski / protestancki': '39 ksiąg ST + 27 ksiąg NT (66)',
      'Kanon katolicki': '46 ksiąg ST + 27 ksiąg NT (73)',
      'Kanon prawosławny': 'Do 51 ksiąg ST + 27 ksiąg NT',
      'Kluczowe kryteria NT': 'Apostolskość, zgodność doktrynalna, powszechne użycie'
    },
    bible_refs: [
      { book_id: 'LUK', slug: 'lukasza', chapter: 24, verse_start: 44, verse_end: 44, label: 'Łukasza 24:44' },
      { book_id: 'REV', slug: 'apokalipsa', chapter: 22, verse_start: 18, verse_end: 19, label: 'Apokalipsa 22:18–19' }
    ],
    related: ['biblia', 'septuaginta', 'qumran', 'reformacja', 'indeks-66-ksiag-biblijnych'],
    sources: [
      { title: 'List Wielkanocny XXXIX', author: 'Atanazy z Aleksandrii', publisher: 'Źródło patrystyczne (367 r.)', url: '', locator: 'Epistula festalis 39', verification_status: 'verified' },
      { title: 'Indeks 66 ksiąg Biblii Christian Culture', author: 'Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblia-christian-culture/', locator: 'Spis ksiąg', verification_status: 'verified' }
    ],
    content_markdown: `**Kanon biblijny** (z gr. *kanōn* — „trzcina pomiarowa”, „miara”, „norma”) oznacza zamknięty wykaz ksiąg uznanych za natchnione przez Boga i stanowiących autorytatywny fundament wiary oraz praktyki religijnej.

## Kanon Starego Testamentu
W judaizmie ukształtował się trójdzielny kanon **Tanach**: Tora (Prawo), Newiim (Prorocy) oraz Ketuwim (Pisma). Ten sam zestaw tekstów odpowiada **39 księgom Starego Testamentu** przyjętym w kanonie protestanckim i w kanonie redakcyjnym [[biblia|Biblii Christian Culture]] (w judaizmie liczy się je jako 24 księgi z powodu łączenia m.in. Ksiąg Królewskich czy Proroków Mniejszych).

Grecki przekład zwany [[septuaginta|Septuagintą]] zawierał również pisma powstałe głównie w okresie międzytestamentalnym (księgi deuterokanoniczne). W XVI wieku [[reformacja|reformatorzy]] wrócili do zakresu kanonu hebrajskiego, natomiast Sobór Trydencki potwierdził kanon obejmujący księgi deuterokanoniczne w Kościele rzymskokatolickim.

## Kanon Nowego Testamentu
**Fakt historyczny:** Kościół pierwotny nie „stworzył” autorytetu ksiąg Nowego Testamentu, lecz rozpoznawał te pisma, które już wcześniej były powszechnie czytane podczas zgromadzeń. Stosowano trzy główne kryteria:
1. **Apostolskość** — autorstwo apostoła lub bliskiego współpracownika apostołów (np. Marka, Łukasza).
2. **Zgodność doktrynalna** — harmonia z nauczaniem [[jezus-chrystus|Jezusa Chrystusa]] i Pismami Starego Testamentu.
3. **Powszechne przyjęcie** — trwałe użycie we wspólnotach chrześcijańskich różnych regionów.

W 367 r. n.e. Atanazy z Aleksandrii wymienił dokładną listę 27 ksiąg Nowego Testamentu, którą następnie potwierdziły synody w Hipponie (393) i Kartaginie (397).

## Stanowisko redakcyjne Wiki Culture
Wiki Culture przyjmuje **66 ksiąg** jako kanon redakcyjny, jednocześnie rzetelnie i z szacunkiem opisując historię kanonu katolickiego oraz prawosławnego jako przedmiot badań historycznych i porównawczych.`
  },
  {
    id: 'art-jezus',
    concept_id: 'cpt-jezus-chrystus',
    slug: 'jezus-chrystus',
    title: 'Jezus Chrystus',
    aliases: ['Jezus z Nazaretu', 'Chrystus', 'Mesjasz', 'Syn Boży', 'Zbawiciel'],
    categories: ['biblia', 'teologia', 'biografie'],
    tags: ['chrystologia', 'ewangelie', 'mesjasz', 'zbawienie'],
    did_you_know: 'Imię „Jezus” (hebr. *Jeszua* / *Jehoszua*) oznacza „JHWH jest zbawieniem”, a tytuł „Chrystus” (gr. *Christos*) odpowiada hebrajskiemu *Maszjach* — „Namaszczony”.',
    summary: 'Centralna postać chrześcijaństwa: nauczyciel, uzdrowiciel i według wiary chrześcijańskiej wcielony Syn Boży oraz Mesjasz, którego śmierć na krzyżu i zmartwychwstanie przynoszą ludzkości zbawienie.',
    infobox: {
      'Znaczenie imienia': '„JHWH zbawia” (hebr. Jeszua)',
      'Tytuły biblijne': 'Chrystus (Mesjasz), Syn Boży, Pan, Baranek Boży',
      'Główne źródła': 'Cztery Ewangelie, Listy Nowego Testamentu',
      'Źródła pozachrześcijańskie': 'Józef Flawiusz, Tacyt, Pliniusz Młodszy',
      'Miejsce służby': 'Galilea, Judea, Jerozolima'
    },
    bible_refs: [
      { book_id: 'JHN', slug: 'jana', chapter: 1, verse_start: 1, verse_end: 14, label: 'Jana 1:1–14' },
      { book_id: 'JHN', slug: 'jana', chapter: 3, verse_start: 16, verse_end: 17, label: 'Jana 3:16–17' },
      { book_id: 'JHN', slug: 'jana', chapter: 14, verse_start: 6, verse_end: 6, label: 'Jana 14:6' }
    ],
    related: ['ewangelia', 'zmartwychwstanie', 'zbawienie', 'laska', 'duch-swiety', 'jerozolima'],
    sources: [
      { title: 'Ewangelia według Jana (BCC)', author: 'Biblia Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblia-christian-culture/jana/1/', locator: 'J 1:1–14', verification_status: 'verified' },
      { title: 'Roczniki (Annales)', author: 'Tacyt', publisher: 'Źródło starożytne (ok. 116 r.)', url: '', locator: 'XV, 44', verification_status: 'verified' }
    ],
    content_markdown: `**Jezus Chrystus** (Jezus z Nazaretu, I w. n.e.) jest centralną postacią wiary chrześcijańskiej, której życie, nauczanie, śmierć i [[zmartwychwstanie|zmartwychwstanie]] opisują cztery Ewangelie Nowego Testamentu.

## Dane historyczne
Współcześni historycy starożytności (zarówno chrześcijańscy, jak i świeccy) są zasadniczo zgodni co do podstawowych faktów historycznych dotyczących Jezusa z Nazaretu:
- był żydowskim nauczycielem żyjącym w I wieku w Galilei i Judei;
- został ochrzczony przez Jana Chrzciciela;
- gromadził uczniów i głosił nadejście Królestwa Bożego;
- został ukrzyżowany za namiestnika Poncjusza Piłata w [[jerozolima|Jerozolimie]] ok. 30–33 r. n.e.

Wzmianki pozachrześcijańskie znajdują się m.in. u rzymskiego historyka Tacyta (*Annales* XV, 44) oraz żydowskiego historyka Józefa Flawiusza (*Dawne dzieje Izraela*).

## Wyznanie wiary chrześcijańskiej
Poza sferą samych faktów historycznych chrześcijaństwo wyznaje na podstawie Pisma Świętego, że Jezus jest **Synem Bożym** i obiecanym **Mesjaszem**, który stał się człowiekiem, żył bez grzechu, oddał życie jako ofiara za grzechy świata i trzeciego dnia zmartwychwstał.

## Znaczenie dla życia duchowego
W świetle [[ewangelia|Ewangelii]] relacja z Jezusem Chrystusem opiera się na [[wiara|wierze]] i Bożej [[laska|łasce]]. Dla wierzących jest On nie tylko nauczycielem etyki, lecz żywym Zbawicielem i pośrednikiem między Bogiem a człowiekiem.`
  },
  {
    id: 'art-ewangelia',
    concept_id: 'cpt-ewangelia',
    slug: 'ewangelia',
    title: 'Ewangelia',
    aliases: ['Dobra Nowina', 'Cztery Ewangelie', 'Euangelion'],
    categories: ['biblia', 'teologia', 'leksykon'],
    tags: ['ewangelia', 'jezus-chrystus', 'zbawienie'],
    summary: 'Dosłownie „Dobra Nowina” (gr. euangelion) — przesłanie o zbawieniu w Jezusie Chrystusie oraz nazwa pierwszych czterech ksiąg Nowego Testamentu.',
    infobox: { 'Grecki oryginał': 'εὐαγγέλιον (euangelion)', 'Znaczenie': 'Dobra, radosna nowina', 'Księgi': 'Mateusza, Marka, Łukasza, Jana' },
    bible_refs: [
      { book_id: 'MRK', slug: 'marka', chapter: 1, verse_start: 14, verse_end: 15, label: 'Marka 1:14–15' },
      { book_id: 'ROM', slug: 'rzymian', chapter: 1, verse_start: 16, verse_end: 17, label: 'Rzymian 1:16–17' }
    ],
    related: ['jezus-chrystus', 'zbawienie', 'laska', 'wiara', 'zmartwychwstanie'],
    sources: [{ title: 'List do Rzymian (BCC)', author: 'Biblia Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblia-christian-culture/rzymian/1/', locator: 'Rz 1:16–17', verification_status: 'verified' }],
    content_markdown: `**Ewangelia** (z gr. *εὐαγγέλιον*, *euangelion*) oznacza dosłownie **„Dobrą Nowinę”**. W starożytności termin ten odnosił się do radosnego obwieszczenia ważnego wydarzenia, np. zwycięstwa lub wstąpienia na tron władcy.

## Dwa główne znaczenia w Biblii
1. **Przesłanie zbawienia:** ogłoszenie, że Bóg przez życie, śmierć i [[zmartwychwstanie|zmartwychwstanie]] [[jezus-chrystus|Jezusa Chrystusa]] pojednał świat ze sobą i oferuje przebaczenie grzechów oraz życie wieczne z [[laska|łaski]] przez [[wiara|wiarę]].
2. **Gatunek literacki i księgi:** cztery relacje Nowego Testamentu (Ewangelie według Mateusza, Marka, Łukasza i Jana) opisujące działalność i nauczanie Jezusa.

## Różnorodność perspektyw
Trzy pierwsze Ewangelie (synoptyczne: Mateusza, Marka i Łukasza) ukazują wiele wspólnych wydarzeń w podobnej strukturze, natomiast Ewangelia według Jana kładzie szczególny nacisk na znaki, mowy Jezusa i głębię Jego tożsamości jako wcielonego Słowa.`
  },
  {
    id: 'art-wiara',
    concept_id: 'cpt-wiara',
    slug: 'wiara',
    title: 'Wiara',
    aliases: ['Pistis', 'Emuna', 'Zaufanie Bogu'],
    categories: ['teologia', 'leksykon', 'zycie-chrzescijanskie'],
    tags: ['wiara', 'laska', 'zbawienie'],
    summary: 'W języku biblijnym nie oznacza ślepego przekonania, lecz osobiste zaufanie, wierność i przylgnięcie do Boga objawionego w Piśmie Świętym i w Jezusie Chrystusie.',
    infobox: { 'Hebrajski': 'אֱמוּנָה (emuna) — wierność, stałość', 'Grecki': 'πίστις (pistis) — zaufanie, wiara', 'Kluczowy tekst': 'List do Hebrajczyków 11:1' },
    bible_refs: [
      { book_id: 'HEB', slug: 'hebrajczykow', chapter: 11, verse_start: 1, verse_end: 6, label: 'Hebrajczyków 11:1–6' },
      { book_id: 'EPH', slug: 'efezjan', chapter: 2, verse_start: 8, verse_end: 9, label: 'Efezjan 2:8–9' }
    ],
    related: ['laska', 'zbawienie', 'modlitwa', 'abraham', 'ewangelia'],
    sources: [{ title: 'List do Hebrajczyków (BCC)', author: 'Biblia Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblia-christian-culture/hebrajczykow/11/', locator: 'Hbr 11:1–6', verification_status: 'verified' }],
    content_markdown: `**Wiara** w ujęciu biblijnym (hebr. *emuna* — „wierność”, „stałość”, „niezawodność”; gr. *pistis* — „zaufanie”, „wiara”) jest żywą odpowiedzią człowieka na objawienie i wierność Boga.

## Wymiar biblijny
W Starym Testamencie wzorem wiary jest [[abraham|Abraham]], który zaufał obietnicy Boga i wyruszył w nieznane. W Nowym Testamencie wiara koncentruje się na osobie [[jezus-chrystus|Jezusa Chrystusa]] — jest zaufaniem Jego ofierze, zmartwychwstaniu i nauczaniu.

## Wiara a uczynki
W historii [[teologia|teologii]] chrześcijańskiej toczyły się debaty na temat relacji między wiarą a uczynkami (szczególnie w okresie [[reformacja|Reformacji]]). Powszechna dziś wśród wielu tradycji konwergencja podkreśla, że [[zbawienie|zbawienie]] jest darem [[laska|łaski]] przyjmowanym przez wiarę (Ef 2:8–9), a autentyczna wiara naturalnie wydaje owoc w postaci miłości i dobrych czynów (Jk 2:17).`
  },
  {
    id: 'art-laska',
    concept_id: 'cpt-laska',
    slug: 'laska',
    title: 'Łaska',
    aliases: ['Charis', 'Chen', 'Niezasłużony dar Boga'],
    categories: ['teologia', 'leksykon'],
    tags: ['laska', 'zbawienie', 'wiara'],
    summary: 'Niezasłużona życzliwość, przychylność i dar Boga okazywany człowiekowi, szczególnie w dziele zbawienia dokonanym przez Jezusa Chrystusa.',
    infobox: { 'Hebrajski': 'חֵן (chen) — przychylność, łaska', 'Grecki': 'χάρις (charis) — dar, wdzięk, łaska', 'Kluczowe miejsce': 'Efezjan 2:8–9' },
    bible_refs: [
      { book_id: 'EPH', slug: 'efezjan', chapter: 2, verse_start: 4, verse_end: 9, label: 'Efezjan 2:4–9' },
      { book_id: 'TIT', slug: 'tytusa', chapter: 2, verse_start: 11, verse_end: 12, label: 'Tytusa 2:11–12' }
    ],
    related: ['zbawienie', 'wiara', 'ewangelia', 'reformacja'],
    sources: [{ title: 'List do Efezjan (BCC)', author: 'Biblia Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblia-christian-culture/efezjan/2/', locator: 'Ef 2:4–9', verification_status: 'verified' }],
    content_markdown: `**Łaska** (hebr. *chen*, gr. *charis*) oznacza darmowy, niezasłużony dar miłości i przychylności Boga wobec człowieka. W odróżnieniu od zapłaty za zasługi łaska wypływa wyłącznie z dobroci Darczyńcy.

## W Starym i Nowym Testamencie
Stary Testament wielokrotnie ukazuje Boga jako „miłosiernego i łaskawego, nieskorym do gniewu” (Wj 34:6). W Nowym Testamencie pełnia Bożej łaski objawia się w [[jezus-chrystus|Jezusie Chrystusie]]: łaska nie tylko przebacza grzech, ale również przemienia serce i uczy nowego życia (Tt 2:11–12).

## Znaczenie duszpasterskie
Łaska wyklucza zarówno pychę duchową („zasłużyłem sobie”), jak i rozpacz („jestem poza zasięgiem Boga”). Nie jest jednak zachętą do bierności czy lekceważenia dobra — prowadzi do wdzięczności i służby.`
  },
  {
    id: 'art-modlitwa',
    concept_id: 'cpt-modlitwa',
    slug: 'modlitwa',
    title: 'Modlitwa',
    aliases: ['Modlitwa Pańska', 'Ojcze nasz', 'Rozmowa z Bogiem'],
    categories: ['zycie-chrzescijanskie', 'teologia', 'biblia'],
    tags: ['modlitwa', 'duchowosc', 'psalmy'],
    summary: 'Osobista i wspólnotowa rozmowa człowieka z Bogiem — wyrażająca uwielbienie, dziękczynienie, wyznanie grzechów, prośbę i wstawiennictwo.',
    infobox: { 'Wzór modlitwy': 'Modlitwa Pańska (Mt 6:9–13)', 'Księga modlitwy ST': 'Księga Psalmów (150 psalmów)', 'Postawy': 'Uwielbienie, dziękczynienie, skrucha, prośba, wstawiennictwo' },
    bible_refs: [
      { book_id: 'MAT', slug: 'mateusza', chapter: 6, verse_start: 9, verse_end: 13, label: 'Mateusza 6:9–13' },
      { book_id: 'PHP', slug: 'filipian', chapter: 4, verse_start: 6, verse_end: 7, label: 'Filipian 4:6–7' }
    ],
    related: ['wiara', 'duch-swiety', 'jezus-chrystus', 'dawid'],
    sources: [{ title: 'Ewangelia Mateusza (BCC)', author: 'Biblia Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblia-christian-culture/mateusza/6/', locator: 'Mt 6:9–13', verification_status: 'verified' }],
    content_markdown: `**Modlitwa** jest żywą relacją i dialogiem człowieka z Bogiem. W tradycji biblijnej nie jest magiczną formułą mającą zmusić Boga do działania, lecz wyrazem zaufania, zależności i otwarcia serca.

## Formy modlitwy w Piśmie Świętym
- **Uwielbienie i dziękczynienie** (np. Ps 100, Ps 103),
- **Lament i szczera skarga** (liczne psalmy [[dawid|Dawida]]),
- **Wyznanie win i prośba o przebaczenie** (Ps 51),
- **Prośba i wstawiennictwo za innych** (1 Tm 2:1).

Wzorem modlitwy podanym przez [[jezus-chrystus|Jezusa]] uczniom jest Modlitwa Pańska („Ojcze nasz”, Mt 6:9–13), łącząca cześć wobec Ojca, troskę o Jego Królestwo i prośbę o codzienne potrzeby oraz przebaczenie.`
  },
  {
    id: 'art-zbawienie',
    concept_id: 'cpt-zbawienie',
    slug: 'zbawienie',
    title: 'Zbawienie',
    aliases: ['Soteriologia', 'Odkupienie', 'Ocalenie'],
    categories: ['teologia', 'biblia', 'leksykon'],
    tags: ['zbawienie', 'laska', 'wiara', 'jezus-chrystus'],
    summary: 'Boże dzieło ocalenia i odkupienia człowieka spod mocy grzechu i śmierci, pojednania go z Bogiem oraz daru życia wiecznego w Jezusie Chrystusie.',
    infobox: { 'Dziedzina teologii': 'Soteriologia', 'Grecki termin': 'σωτηρία (sōtēria)', 'Kluczowe pojęcia': 'Usprawiedliwienie, odkupienie, pojednanie, uświęcenie' },
    bible_refs: [
      { book_id: 'JHN', slug: 'jana', chapter: 3, verse_start: 16, verse_end: 17, label: 'Jana 3:16–17' },
      { book_id: 'ACT', slug: 'dziejow-apostolskich', chapter: 4, verse_start: 12, verse_end: 12, label: 'Dzieje Apostolskie 4:12' }
    ],
    related: ['laska', 'wiara', 'ewangelia', 'jezus-chrystus', 'zmartwychwstanie'],
    sources: [{ title: 'Ewangelia Jana (BCC)', author: 'Biblia Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblia-christian-culture/jana/3/', locator: 'J 3:16–17', verification_status: 'verified' }],
    content_markdown: `**Zbawienie** (gr. *sōtēria*) oznacza ocalenie, wyzwolenie i przywrócenie do pełni życia w relacji z Bogiem.

## Trzy wymiary zbawienia w Nowym Testamencie
Nowy Testament opisuje zbawienie jako rzeczywistość obejmującą całą historię wierzącego:
1. **Przeszłość (usprawiedliwienie):** jednorazowe przebaczenie win i pojednanie z Bogiem z [[laska|łaski]] przez [[wiara|wiarę]] w [[jezus-chrystus|Jezusa Chrystusa]].
2. **Teraźniejszość (uświęcenie):** codzienna przemiana charakteru mocą [[duch-swiety|Ducha Świętego]].
3. **Przyszłość (uwielbienie):** ostateczne wyzwolenie od cierpienia i śmierci przy powrocie Chrystusa i [[zmartwychwstanie|zmartwychwstaniu]].`
  },
  {
    id: 'art-duch-swiety',
    concept_id: 'cpt-duch-swiety',
    slug: 'duch-swiety',
    title: 'Duch Święty',
    aliases: ['Paraklet', 'Pocieszyciel', 'Pneumatologia', 'Ruach'],
    categories: ['teologia', 'biblia', 'leksykon'],
    tags: ['duch-swiety', 'trojca', 'pneumatologia'],
    summary: 'W wierze chrześcijańskiej trzecia Osoba Trójcy Świętej — Bóg działający w stworzeniu, natchnieniu Pisma Świętego, odrodzeniu człowieka i życiu Kościoła.',
    infobox: { 'Hebrajski': 'רוּחַ (ruach) — tchnienie, wiatr, duch', 'Grecki': 'πνεῦμα (pneuma) / παράκλητος (paraklētos)', 'Dziedzina': 'Pneumatologia' },
    bible_refs: [
      { book_id: 'JHN', slug: 'jana', chapter: 14, verse_start: 16, verse_end: 17, label: 'Jana 14:16–17' },
      { book_id: 'GAL', slug: 'galacjan', chapter: 5, verse_start: 22, verse_end: 23, label: 'Galacjan 5:22–23' }
    ],
    related: ['jezus-chrystus', 'biblia', 'wiara', 'modlitwa', 'zbawienie'],
    sources: [{ title: 'List do Galacjan (BCC)', author: 'Biblia Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblia-christian-culture/galacjan/5/', locator: 'Ga 5:22–23', verification_status: 'verified' }],
    content_markdown: `**Duch Święty** jest w chrześcijaństwie Bogiem obecnym i działającym w historii zbawienia, we wnętrzu wierzącego oraz we wspólnocie Kościoła.

## Działanie w Piśmie Świętym
- **W Starym Testamencie:** unosi się nad wodami przy stworzeniu (Rdz 1:2), uzdalnia proroków i sędziów, zapowiada nowe serce i odnowienie przymierza (Ez 36:26–27).
- **W Nowym Testamencie:** zstępuje na Jezusa podczas chrztu, zostaje obiecany jako **Paraklet** (Orędownik / Pocieszyciel, J 14:16), prowadzi uczniów do prawdy i wydaje w wierzących **owoc Ducha**: miłość, radość, pokój, cierpliwość, uprzejmość, dobroć, wierność, łagodność i opanowanie (Ga 5:22–23).`
  },
  {
    id: 'art-zmartwychwstanie',
    concept_id: 'cpt-zmartwychwstanie',
    slug: 'zmartwychwstanie',
    title: 'Zmartwychwstanie',
    aliases: ['Zmartwychwstanie Jezusa', 'Anastasis', 'Pusty grób'],
    categories: ['teologia', 'apologetyka', 'biblia'],
    tags: ['zmartwychwstanie', 'jezus-chrystus', 'nadzieja'],
    summary: 'Powstanie z martwych Jezusa Chrystusa trzeciego dnia po ukrzyżowaniu oraz biblijna obietnica przyszłego wskrzeszenia umarłych.',
    infobox: { 'Grecki termin': 'ἀνάστασις (anastasis)', 'Kluczowy rozdział': '1 List do Koryntian 15', 'Znaczenie': 'Fundament wiary i nadziei chrześcijańskiej' },
    bible_refs: [
      { book_id: '1CO', slug: '1-koryntian', chapter: 15, verse_start: 3, verse_end: 8, label: '1 Koryntian 15:3–8' },
      { book_id: 'JHN', slug: 'jana', chapter: 20, verse_start: 1, verse_end: 18, label: 'Jana 20:1–18' }
    ],
    related: ['jezus-chrystus', 'ewangelia', 'zbawienie', 'pawel-z-tarsu'],
    sources: [{ title: '1 List do Koryntian (BCC)', author: 'Biblia Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblia-christian-culture/1-koryntian/15/', locator: '1 Kor 15:3–8', verification_status: 'verified' }],
    content_markdown: `**Zmartwychwstanie** (gr. *anastasis*) stoi w samym centrum wiary chrześcijańskiej. [[pawel-z-tarsu|Apostoł Paweł]] pisał wprost: „Jeśli Chrystus nie został wskrzeszony, daremna jest wasza wiara” (1 Kor 15:17).

## Świadectwo historyczne i wczesne wyznanie
W 1 Kor 15:3–5 zachowało się jedno z najstarszych chrześcijańskich wyznań wiary, datowane przez wielu badaczy na pierwsze lata po ukrzyżowaniu. Główne fakty dyskutowane w literaturze historycznej obejmują śmierć Jezusa na krzyżu, wczesne przekonanie uczniów o pustym grobie i spotkaniach ze Zmartwychwstałym oraz radykalną przemianę świadków (w tym Jakuba i Szawła z Tarsu).

## Różnice interpretacyjne
W ramach badań historycznych i filozoficznych istnieją naturalne różnice między wyjaśnieniami teistycznymi (rzeczywiste działanie Boga) a naturalistycznymi. Chrześcijaństwo wyznaje zmartwychwstanie jako rzeczywiste, cielesne i niepowtarzalne zwycięstwo życia nad śmiercią.`
  },
  {
    id: 'art-abraham',
    concept_id: 'cpt-abraham',
    slug: 'abraham',
    title: 'Abraham',
    aliases: ['Abram', 'Ojciec wiary', 'Patriarcha Abraham'],
    categories: ['biografie', 'biblia', 'religioznawstwo'],
    tags: ['patriarchowie', 'przymierze', 'wiara'],
    summary: 'Pierwszy z wielkich patriarchów biblijnych (pierwotnie Abram), powołany z Ur i Charanu do ziemi Kanaan, nazywany „ojcem wszystkich wierzących”.',
    infobox: { 'Pierwotne imię': 'Abram („wywyższony ojciec”)', 'Nowe imię': 'Abraham („ojciec wielu narodów”)', 'Księga': 'Księga Rodzaju 11–25', 'Przymierze': 'Ziemia, potomstwo, błogosławieństwo dla narodów' },
    bible_refs: [
      { book_id: 'GEN', slug: 'rodzaju', chapter: 12, verse_start: 1, verse_end: 3, label: 'Rodzaju 12:1–3' },
      { book_id: 'GEN', slug: 'rodzaju', chapter: 15, verse_start: 6, verse_end: 6, label: 'Rodzaju 15:6' }
    ],
    related: ['wiara', 'mojzesz', 'biblia', 'jerozolima'],
    sources: [{ title: 'Księga Rodzaju (BCC)', author: 'Biblia Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblia-christian-culture/rodzaju/12/', locator: 'Rdz 12:1–3', verification_status: 'verified' }],
    content_markdown: `**Abraham** (hebr. *Awraham*) jest kluczową postacią Księgi Rodzaju (rozdz. 11–25) i przymierza Boga z ludzkością. Pochodził z mezopotamskiego miasta Ur, a po powołaniu przez Boga udał się do ziemi Kanaan.

## Obietnica i wiara
Bóg zawarł z Abrahamem przymierze obejmujące obietnicę ziemi, licznego potomstwa oraz błogosławieństwa, które przez jego ród miało objąć wszystkie narody ziemi (Rdz 12:3). Nowy Testament wskazuje na Abrahama jako przykład człowieka usprawiedliwionego przez [[wiara|wiarę]] (Rz 4:3; Ga 3:6).`
  },
  {
    id: 'art-mojzesz',
    concept_id: 'cpt-mojzesz',
    slug: 'mojzesz',
    title: 'Mojżesz',
    aliases: ['Mosze', 'Prawodawca Izraela', 'Wyjście z Egiptu'],
    categories: ['biografie', 'biblia', 'historia-chrzescijanstwa'],
    tags: ['torah', 'dekalog', 'przymierze'],
    summary: 'Prorok, przywódca i prawodawca Izraela, który wyprowadził naród z niewoli egipskiej i pośredniczył w zawarciu przymierza na górze Synaj.',
    infobox: { 'Hebrajski': 'מֹשֶׁה (Mosze)', 'Główne wydarzenia': 'Krzew gorejący, Wyjście, Synaj, Dekalog', 'Księgi': 'Wyjścia, Kapłańska, Liczb, Powtórzonego Prawa' },
    bible_refs: [
      { book_id: 'EXO', slug: 'wyjscia', chapter: 3, verse_start: 14, verse_end: 14, label: 'Wyjścia 3:14' },
      { book_id: 'EXO', slug: 'wyjscia', chapter: 20, verse_start: 1, verse_end: 17, label: 'Wyjścia 20:1–17' }
    ],
    related: ['abraham', 'dawid', 'biblia', 'jezyk-hebrajski'],
    sources: [{ title: 'Księga Wyjścia (BCC)', author: 'Biblia Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblia-christian-culture/wyjscia/20/', locator: 'Wj 20:1–17', verification_status: 'verified' }],
    content_markdown: `**Mojżesz** (hebr. *Mosze*) jest jedną z najważniejszych postaci Starego Testamentu. Powołany przy płonącym krzewie na górze Horeb, poprowadził Izraelitów z niewoli egipskiej i na górze Synaj przekazał im Dziesięć Przykazań oraz prawo przymierza.

W Nowym Testamencie Mojżesz jest przedstawiany jako wierny sługa w domu Boga i zapowiedź większego pośrednika Nowego Przymierza — [[jezus-chrystus|Jezusa Chrystusa]] (Hbr 3:1–6).`
  },
  {
    id: 'art-dawid',
    concept_id: 'cpt-dawid',
    slug: 'dawid',
    title: 'Dawid',
    aliases: ['Król Dawid', 'Psalmista', 'Syn Dawida'],
    categories: ['biografie', 'biblia', 'kultura-chrzescijanska'],
    tags: ['krolestwo', 'psalmy', 'mesjasz'],
    summary: 'Drugi król zjednoczonego Izraela (ok. X w. p.n.e.), poeta i autor wielu psalmów, z którego rodu według proroctw miał pochodzić Mesjasz.',
    infobox: { 'Pochodzenie': 'Betlejem w Judzie', 'Stolica': 'Jerozolima (Miasto Dawida)', 'Znaczenie': 'Dynastia królewska, Księga Psalmów, obietnica Mesjasza' },
    bible_refs: [
      { book_id: '2SA', slug: '2-samuela', chapter: 7, verse_start: 12, verse_end: 16, label: '2 Samuela 7:12–16' },
      { book_id: 'PSA', slug: 'psalmy', chapter: 23, verse_start: 1, verse_end: 6, label: 'Psalm 23' }
    ],
    related: ['jerozolima', 'modlitwa', 'jezus-chrystus', 'biblia'],
    sources: [{ title: 'Księga Psalmów (BCC)', author: 'Biblia Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblia-christian-culture/psalmy/23/', locator: 'Ps 23', verification_status: 'verified' }],
    content_markdown: `**Dawid** był pasterzem z Betlejem, muzykiem i drugim królem Izraela, który uczynił [[jerozolima|Jerozolimę]] stolicą zjednoczonego królestwa. Tradycja biblijna przypisuje mu autorstwo wielu psalmów, które przez tysiąclecia kształtują [[modlitwa|modlitwę]] i muzykę sakralną.

Biblia ukazuje Dawida bez idealizacji: opisuje zarówno jego głęboką wiarę i odwagę, jak i ciężkie upadki oraz szczere pokajanie (Ps 51). Proroctwo Natana (2 Sm 7:12–16) zapowiada wieczne królestwo z jego rodu, które chrześcijanie widzą wypełnione w [[jezus-chrystus|Jezusie Chrystusie]].`
  },
  {
    id: 'art-pawel',
    concept_id: 'cpt-pawel-z-tarsu',
    slug: 'pawel-z-tarsu',
    title: 'Paweł z Tarsu',
    aliases: ['Szaweł z Tarsu', 'Apostoł Paweł', 'Apostoł Narodów'],
    categories: ['biografie', 'misje', 'biblia'],
    tags: ['apostolowie', 'misje', 'listy'],
    summary: 'Żydowski uczony i faryzeusz, który po spotkaniu ze zmartwychwstałym Chrystusem pod Damaszkiem stał się największym misjonarzem i autorem listów Nowego Testamentu.',
    infobox: { 'Imię hebrajskie': 'Szaweł (Szaul)', 'Pochodzenie': 'Tars w Cylicji (obywatel rzymski)', 'Wyprawy': 'Trzy wielkie podróże misyjne po świecie śródziemnomorskim', 'Listy w NT': '13 listów tradycyjnie przypisywanych Pawłowi' },
    bible_refs: [
      { book_id: 'ACT', slug: 'dziejow-apostolskich', chapter: 9, verse_start: 1, verse_end: 19, label: 'Dzieje Apostolskie 9:1–19' },
      { book_id: 'GAL', slug: 'galacjan', chapter: 2, verse_start: 20, verse_end: 20, label: 'Galacjan 2:20' }
    ],
    related: ['ewangelia', 'laska', 'wiara', 'zmartwychwstanie', 'jezyk-grecki-koine'],
    sources: [{ title: 'Dzieje Apostolskie (BCC)', author: 'Biblia Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblia-christian-culture/dziejow-apostolskich/9/', locator: 'Dz 9:1–19', verification_status: 'verified' }],
    content_markdown: `**Paweł z Tarsu** (pierwotnie Szaweł) odegrał kluczową rolę w rozszerzeniu [[ewangelia|Ewangelii]] poza granice Judei — do Azji Mniejszej, Grecji i Rzymu.

## Nawrócenie i misja
Z prześladowcy młodych wspólnot chrześcijańskich stał się po spotkaniu ze zmartwychwstałym [[jezus-chrystus|Chrystusem]] na drodze do Damaszku (Dz 9) niestrudzonym głosicielem [[laska|łaski]] i usprawiedliwienia przez [[wiara|wiarę]]. Jego listy (m.in. do Rzymian, Koryntian, Galacjan i Efezjan) są najstarszymi zachowanymi tekstami chrześcijańskimi i fundamentem teologii Nowego Testamentu.`
  },
  {
    id: 'art-jerozolima',
    concept_id: 'cpt-jerozolima',
    slug: 'jerozolima',
    title: 'Jerozolima',
    aliases: ['Miasto Dawida', 'Syjon', 'Jeruszalajim'],
    categories: ['geografia-biblijna', 'archeologia-biblijna', 'historia-chrzescijanstwa'],
    tags: ['geografia', 'swiatynia', 'israel'],
    summary: 'Starożytne miasto w Judei, stolica królestwa Dawida i Salomona, miejsce świątyni, a w Nowym Testamencie ukrzyżowania, zmartwychwstania Jezusa i Pięćdziesiątnicy.',
    infobox: { 'Hebrajski': 'יְרוּשָׁלַיִם (Jeruszalajim)', 'Kraina': 'Judea', 'Kluczowe miejsca': 'Wzgórze Świątynne, Góra Oliwna, Wieczernik, Golgota' },
    bible_refs: [
      { book_id: 'PSA', slug: 'psalmy', chapter: 122, verse_start: 1, verse_end: 9, label: 'Psalm 122' },
      { book_id: 'REV', slug: 'apokalipsa', chapter: 21, verse_start: 2, verse_end: 2, label: 'Apokalipsa 21:2' }
    ],
    related: ['dawid', 'jezus-chrystus', 'zmartwychwstanie', 'qumran'],
    sources: [{ title: 'Psalm 122 (BCC)', author: 'Biblia Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblia-christian-culture/psalmy/122/', locator: 'Ps 122', verification_status: 'verified' }],
    content_markdown: `**Jerozolima** należy do najważniejszych miast w historii ludzkości i geografii biblijnej. Zdobyta przez króla [[dawid|Dawida]] ok. 1000 r. p.n.e., stała się centrum religijnym Izraela po zbudowaniu Świątyni przez Salomona.

W Nowym Testamencie to tutaj dokonały się kluczowe wydarzenia odkupienia: ostatnia wieczerza, proces i ukrzyżowanie [[jezus-chrystus|Jezusa Chrystusa]], Jego [[zmartwychwstanie|zmartwychwstanie]] oraz zesłanie [[duch-swiety|Ducha Świętego]] w dzień Pięćdziesiątnicy. W Apokalipsie obraz „Nowego Jeruzalem” symbolizuje odnowione przymierze Boga z ludzkością.`
  },
  {
    id: 'art-qumran',
    concept_id: 'cpt-qumran',
    slug: 'qumran',
    title: 'Qumran',
    aliases: ['Rękopisy z Qumran', 'Zwoje znad Morza Martwego'],
    categories: ['archeologia-biblijna', 'biblia', 'geografia-biblijna'],
    tags: ['archeologia', 'rekopisy', 'izajasz'],
    did_you_know: 'Wielki Zwój Izajasza (1QIsaᵃ) odkryty w Qumran jest starszy od średniowiecznego Kodeksu Leningradzkiego o ponad 1 000 lat, a jego tekst wykazuje zadziwiającą wierność przekazu.',
    summary: 'Stanowisko archeologiczne na północno-zachodnim brzegu Morza Martwego, w którego grotach od 1947 r. odkryto ok. 900 rękopisów biblijnych i pozabiblijnych.',
    infobox: { 'Lokalizacja': 'Pustynia Judzka nad Morzem Martwym', 'Pierwsze odkrycie': '1947 r.', 'Liczba rękopisów': 'Ok. 900 zwojów i tysiące fragmentów', 'Datowanie': 'III w. p.n.e. – I w. n.e.' },
    bible_refs: [{ book_id: 'ISA', slug: 'izajasza', chapter: 53, verse_start: 1, verse_end: 12, label: 'Izajasza 53' }],
    related: ['biblia', 'kanon-biblijny', 'septuaginta', 'jezyk-hebrajski'],
    sources: [{ title: 'Centrum Studiowania BCC — Rękopisy biblijne', author: 'Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblia-christian-culture/studium/', locator: 'Moduł rękopisów', verification_status: 'verified' }],
    content_markdown: `**Qumran** to stanowisko archeologiczne na Pustyni Judzkiej, które w 1947 roku zrewolucjonizowało badania nad tekstem Starego Testamentu.

## Znaczenie odkryć
W jedenastu grotach odnaleziono fragmenty wszystkich ksiąg kanonu hebrajskiego (z wyjątkiem Księgi Estery), a także pisma wspólnoty utożsamianej przez większość badaczy z esseńczykami. Odkrycie to skróciło dystans czasowy między powstaniem ksiąg ST a najstarszymi zachowanymi rękopisami o około tysiąc lat, potwierdzając wysoką staranność żydowskich kopistów.`
  },
  {
    id: 'art-septuaginta',
    concept_id: 'cpt-septuaginta',
    slug: 'septuaginta',
    title: 'Septuaginta',
    aliases: ['LXX', 'Przekład Siedemdziesięciu'],
    categories: ['jezyki-biblijne', 'biblia', 'historia-chrzescijanstwa'],
    tags: ['przeklady', 'greka', 'stary-testament'],
    summary: 'Najstarszy grecki przekład Starego Testamentu, powstały w Aleksandrii między III a I w. p.n.e. i szeroko cytowany przez autorów Nowego Testamentu.',
    infobox: { 'Skrót': 'LXX', 'Miejsce powstania': 'Aleksandria (Egipt)', 'Język': 'Grecki koine', 'Okres': 'III–I w. p.n.e.' },
    bible_refs: [{ book_id: 'ISA', slug: 'izajasza', chapter: 7, verse_start: 14, verse_end: 14, label: 'Izajasza 7:14' }],
    related: ['biblia', 'kanon-biblijny', 'jezyk-grecki-koine', 'jezyk-hebrajski', 'qumran'],
    sources: [{ title: 'Zasoby porównawcze MojaBiblia CC', author: 'Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/mojabiblia/', locator: 'Interlinear', verification_status: 'verified' }],
    content_markdown: `**Septuaginta** (łac. „siedemdziesiąt”, skrót **LXX**) to starożytny przekład Pism hebrajskich na język [[jezyk-grecki-koine|grecki koine]], wykonany głównie dla żydowskiej diaspory w Aleksandrii.

Jej znaczenie dla wczesnego chrześcijaństwa było ogromne: to właśnie z Septuaginty pochodzi większość cytatów Starego Testamentu zamieszczonych w Nowym Testamencie. Dziś służy biblistom jako niezwykle cenne świadectwo w krytyce tekstu.`
  },
  {
    id: 'art-hebrajski',
    concept_id: 'cpt-jezyk-hebrajski',
    slug: 'jezyk-hebrajski',
    title: 'Język hebrajski',
    aliases: ['Hebrajski biblijny', 'Iwri', 'Język Starego Testamentu'],
    categories: ['jezyki-biblijne', 'biblia'],
    tags: ['hebrajski', 'semickie', 'stary-testament'],
    summary: 'Semicki język oryginalny większości ksiąg Starego Testamentu, zapisywany od prawej do lewej pismem spółgłoskowym uzupełnionym później o znaki wokalizacyjne masoretów.',
    infobox: { 'Rodzina językowa': 'Języki semickie', 'Kierunek pisma': 'Od prawej do lewej (RTL)', 'Alfabet': '22 spółgłoski', 'Udział w ST': 'Większość tekstu (poza krótkimi partiami aramejskimi)' },
    bible_refs: [{ book_id: 'GEN', slug: 'rodzaju', chapter: 1, verse_start: 1, verse_end: 1, label: 'Rodzaju 1:1' }],
    related: ['biblia', 'jezyk-grecki-koine', 'qumran', 'septuaginta'],
    sources: [{ title: 'MojaBiblia CC — analiza interlinearna ST', author: 'Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/mojabiblia/', locator: 'Strong H1–H8674', verification_status: 'verified' }],
    content_markdown: `**Język hebrajski biblijny** jest językiem oryginalnym przeważającej części Starego Testamentu (krótkie fragmenty Księgi Daniela, Ezdrasza i jeden werset Jeremiasza napisano po aramejsku).

## Cechy charakterystyczne
Hebrajski jest językiem obrazowym i konkretnym, opartym głównie na trzyliterowych rdzeniach spółgłoskowych. Jego poezja (zwłaszcza w Księdze Psalmów i Przysłów) wykorzystuje nie rymy, lecz **paralelizm członów** — powtarzanie, wzmacnianie lub przeciwstawianie myśli. System znaków samogłoskowych (*nikkud*) opracowali masoreci w średniowieczu, aby utrwalić właściwą wymowę i znaczenie tekstu.`
  },
  {
    id: 'art-grecki',
    concept_id: 'cpt-jezyk-grecki-koine',
    slug: 'jezyk-grecki-koine',
    title: 'Język grecki koine',
    aliases: ['Greka biblijna', 'Greka Nowego Testamentu', 'Koine'],
    categories: ['jezyki-biblijne', 'biblia'],
    tags: ['greka', 'koine', 'nowy-testament'],
    summary: 'Powszechna odmiana języka greckiego epoki hellenistycznej i rzymskiej — język codzienny basenu Morza Śródziemnego, w którym powstał cały Nowy Testament i Septuaginta.',
    infobox: { 'Znaczenie „koine”': '„Wspólny”, „powszechny”', 'Alfabet': '24 litery', 'Zastosowanie': 'Cały Nowy Testament + Septuaginta' },
    bible_refs: [{ book_id: 'JHN', slug: 'jana', chapter: 1, verse_start: 1, verse_end: 1, label: 'Jana 1:1' }],
    related: ['biblia', 'septuaginta', 'jezyk-hebrajski', 'pawel-z-tarsu'],
    sources: [{ title: 'MojaBiblia CC — analiza interlinearna NT', author: 'Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/mojabiblia/', locator: 'Strong G1–G5624', verification_status: 'verified' }],
    content_markdown: `**Język grecki koine** (gr. *κοινή*, czyli „wspólny”) był międzynarodowym językiem handlu, administracji i kultury w świecie śródziemnomorskim od czasów Aleksandra Wielkiego po okres rzymski.

Dzięki wyborowi greki koine przez autorów Nowego Testamentu przesłanie [[ewangelia|Ewangelii]] mogło dotrzeć do ludzi różnych narodowości i warstw społecznych — bez bariery językowej. Precyzja czasów greckich (m.in. aoryst, perfectum, praesentis) pozwala na bardzo dokładną egzegezę tekstu.`
  },
  {
    id: 'art-reformacja',
    concept_id: 'cpt-reformacja',
    slug: 'reformacja',
    title: 'Reformacja',
    aliases: ['Reformacja protestancka', 'Pięć zasad reformacji', 'Sola Scriptura'],
    categories: ['historia-chrzescijanstwa', 'teologia', 'wspolnoty-i-denominacje'],
    tags: ['reformacja', 'historia', 'sola-scriptura'],
    historical_event_date: '31 października 1517',
    historical_event_text: 'Ogłoszenie przez Marcina Lutra 95 tez w Wittenberdze — symboliczny początek europejskiej Reformacji.',
    summary: 'XVI-wieczny ruch odnowy religijnej w Europie Zachodniej, wzywający do powrotu do autorytetu Pisma Świętego, zbawienia z łaski przez wiarę oraz tłumaczenia Biblii na języki narodowe.',
    infobox: { 'Symboliczny początek': '1517 r. (Wittenberga)', 'Kluczowe postacie': 'Marcin Luter, Ulrich Zwingli, Jan Kalwin, William Tyndale', 'Pięć zasad': 'Sola Scriptura, Sola Fide, Sola Gratia, Solus Christus, Soli Deo Gloria' },
    bible_refs: [{ book_id: 'ROM', slug: 'rzymian', chapter: 1, verse_start: 17, verse_end: 17, label: 'Rzymian 1:17' }],
    related: ['kanon-biblijny', 'laska', 'wiara', 'biblia'],
    sources: [{ title: 'Biblioteka Pionierów Christian Culture', author: 'Christian Culture', publisher: 'Christian Culture', url: 'https://polskieradio.cc/biblioteka-pionierow/', locator: 'Historia odnowy', verification_status: 'verified' }],
    content_markdown: `**Reformacja** była ruchem teologicznym, kościelnym i kulturowym XVI wieku, który głęboko przemienił Europę. Jej impulsem była krytyka nadużyć (m.in. handlu odpustami) oraz pragnienie powrotu do źródeł chrześcijaństwa — Pisma Świętego i nauczania pierwszych wieków.

## Pięć klasycznych zasad (*Solae*)
- ***Sola Scriptura*** — Pismo Święte jako najwyższy autorytet w sprawach wiary;
- ***Sola Gratia*** — [[zbawienie|zbawienie]] wyłącznie z Bożej [[laska|łaski]];
- ***Sola Fide*** — usprawiedliwienie przez [[wiara|wiarę]];
- ***Solus Christus*** — [[jezus-chrystus|Jezus Chrystus]] jako jedyny pośrednik między Bogiem a ludźmi;
- ***Soli Deo Gloria*** — chwała wyłącznie Bogu.

## Dziedzictwo kulturowe i przekładowe
Jednym z najtrwalszych owoców Reformacji (wspieranym przez wynalazek druku) był masowy rozkwit przekładów Biblii na języki narodowe — w tym angielskiego przekładu Williama Tyndale’a oraz polskiej Biblii Brzeskiej i Biblii Gdańskiej.`
  }
];
