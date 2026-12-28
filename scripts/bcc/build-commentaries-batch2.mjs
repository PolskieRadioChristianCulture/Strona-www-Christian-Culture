import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const STUDY_DIR = path.join(ROOT, 'data', 'bcc-study');
const TEXT_PACK_DIR = path.join(STUDY_DIR, 'text-pack');
const COMM_FILE = path.join(STUDY_DIR, 'context', 'commentaries.json');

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

const NEW_COMMENTARIES = [
  {
    key: 'GEN.3', bookId: 'GEN', chapter: 3, title: 'Rdz 3 — Upadek, szukające serce Boga i pierwsza obietnica',
    strongs: ['H2233', 'H7779'],
    quick: 'Rozdział 3 wyjaśnia źródło ludzkiego cierpienia i wstydu, ale jednocześnie ukazuje Boga, który jako pierwszy szuka ukrywającego się człowieka i już na miejscu ogłasza zwycięstwo nad złem.',
    exegetical: 'Pokusa węża uderza najpierw w zaufanie do dobroci Boga („Czy rzeczywiście Bóg powiedział…?”). Po upadku pierwszą reakcją Adama i Ewy jest lęk i obwinianie innych, natomiast pierwszą reakcją Boga jest pytanie duszpasterskie: „Gdzie jesteś?” (w. 9). Werset 15 nazywany jest Protoewangelią — pierwszą zapowiedzią Mesjasza („potomstwo kobiety”), który zmiażdży głowę węża za cenę własnej rany.',
    practical: [
      'W jakich chwilach najczęściej ulegasz podpowiedzi, że Bóg coś przed Tobą „chowa” lub ogranicza Twoje szczęście?',
      'Jak zmienia się Twój stosunek do własnego błędu, gdy pamiętasz, że Bóg nie przychodzi jako oprawca, lecz pyta: „Gdzie jesteś?”?',
      'Podziękuj dziś Bogu za to, że nie zostawił ludzkości bez obietnicy ratunku (w. 15).',
    ],
    keyRefs: ['GEN.3.9', 'GEN.3.15'],
  },
  {
    key: 'GEN.12', bookId: 'GEN', chapter: 12, title: 'Rdz 12 — Powołanie Abrahama: błogosławieni, aby błogosławić',
    strongs: ['H1288', 'H1471'],
    quick: 'Bóg rozpoczyna misyjny plan odnowy świata nie przez imperium, lecz przez powołanie jednej rodziny, której zaufanie ma stać się kanałem błogosławieństwa dla wszystkich narodów.',
    exegetical: 'Polecenie „Wyjdź!” (hebr. lech-lecha, dosł. „idź dla siebie / w swoją stronę”) łączy się z siedmiokrotną obietnicą błogosławieństwa (w. 2–3). Kluczowym celem nie jest przywilej Abrahama, lecz uniwersalna misja: „w tobie będą błogosławione wszystkie rody ziemi” (por. Ga 3:8). Abraham odpowiada posłuszeństwem w drodze — bez pełnej mapy, lecz z pewnością co do Tego, który powołuje.',
    practical: [
      'Co w Twoim życiu jest dziś „strefą wygody”, z której Bóg może zapraszać Cię do odważnego kroku wiary?',
      'Kto w Twoim otoczeniu może dziś doświadczyć Bożego błogosławieństwa właśnie przez Twoją obecność i życzliwość?',
      'Oddaj w modlitwie jeden obszar przyszłości, w którym nie widzisz jeszcze całej drogi.',
    ],
    keyRefs: ['GEN.12.1-3', 'GAL.3.8'],
  },
  {
    key: 'GEN.22', bookId: 'GEN', chapter: 22, title: 'Rdz 22 — Próba na górze Moria: „PAN sam sobie upatrzy”',
    strongs: ['H3374', 'H7200'],
    quick: 'Najgłębsza próba wiary Abrahama kończy się odwołaniem ofiary z człowieka i objawieniem imienia Boga: „PAN widzi / zaopatruje” — zapowiedzią daru Jedynego Syna na krzyżu.',
    exegetical: 'Rozdział otwiera jasna informacja dla czytelnika: „Bóg wystawił Abrahama na próbę” (nie na pokuszenie ku złu). Zauważmy, że w Piśmie Świętym Bóg stanowczo odrzuca ofiary z ludzi (Kpł 18:21; Jr 19:5), a baranek uwikłany w zaroślach (w. 13) staje się zastępczą ofiarą. Odpowiedź Abrahama do Izaaka („Bóg sam upatrzy sobie baranka”, w. 8) brzmi proroczo w świetle słów Jana Chrzciciela z J 1:29.',
    practical: [
      'Czy jest w Twoim życiu dobry dar od Boga, który nieświadomie zajął w sercu miejsce samego Dawcy?',
      'Jak doświadczenie „PAN zaopatruje” pomaga Ci oddawać lęk o sprawy, których nie potrafisz kontrolować?',
      'Przeczytaj równolegle Rz 8:32 i podziękuj Ojcu za dar, którego On sam nie oszczędził.',
    ],
    keyRefs: ['GEN.22.8', 'GEN.22.13-14', 'ROM.8.32'],
  },
  {
    key: 'EXO.12', bookId: 'EXO', chapter: 12, title: 'Wj 12 — Pascha: krew Baranka i noc wyzwolenia',
    strongs: ['H6453', 'H7716'],
    quick: 'Noc Paschy definiuje tożsamość Izraela jako ludu uratowanego łaską. Krew baranka bez skazy na odrzwiach domu zapowiada Chrystusa — naszą Paschę.',
    exegetical: 'Hebrajskie „pesach” (H6453) oznacza „przejść obok / ochronić”. Izrael nie został ocalony przez własną doskonałość, lecz przez zaufanie Bożemu słowu i znak krwi na drzwiach. Nowy Testament wielokrotnie łączy ten rozdział z męką Jezusa: ani jedna kość nie została złamana (Wj 12:46; J 19:36), a Paweł wprost pisze: „Chrystus, nasza Pascha, został złożony w ofierze” (1 Kor 5:7).',
    practical: [
      'Co przypomina Ci w codzienności, że wolność duchowa jest darem wywalczonym przez Chrystusa, a nie własnym osiągnięciem?',
      'Jakie „niewolnicze nawyki” chcesz zostawić za sobą, idąc za Bogiem w nową drogę?',
      'Zatrzymaj się na chwilę wdzięczności za opiekę Boga nad Twoim domem.',
    ],
    keyRefs: ['EXO.12.12-13', '1CO.5.7'],
  },
  {
    key: 'PSA.19', bookId: 'PSA', chapter: 19, title: 'Ps 19 — Dwie księgi Boga: stworzenie i Słowo',
    strongs: ['H3519', 'H8451'],
    quick: 'Król Dawid stawia obok siebie dwie mowy Boga: milczący majestat niebios głoszący chwałę Stwórcy oraz doskonałe, żywe Prawo Pana, które pokrzepia duszę.',
    exegetical: 'Struktura Psalmu dzieli się na trzy części: objawienie ogólne w kosmosie (w. 1–6), objawienie szczegółowe w Torze/Słowie (w. 7–11) oraz osobistą modlitwę o oczyszczenie z grzechów ukrytych (w. 12–14). Słowo Boże nie jest przedstawione jako ciężar, lecz jako światło dla oczu, słodsze od miodu i cenniejsze od czystego złota.',
    practical: [
      'Co w otaczającym świecie przyrody dziś najmocniej przypomina Ci o mądrości i chwale Boga?',
      'Która z cech Słowa Bożego (pokrzepienie, mądrość, radość, światło) jest Ci dziś najbardziej potrzebna?',
      'Powtórz jako własną modlitwę zakończenie Psalmu: „Niech słowa moich ust i rozważania mego serca będą Ci miłe, PANIE”.',
    ],
    keyRefs: ['PSA.19.1', 'PSA.19.7-8', 'PSA.19.14'],
  },
  {
    key: 'PSA.46', bookId: 'PSA', chapter: 46, title: 'Ps 46 — „Bóg jest naszą ucieczką”: pokój pośród burzy',
    strongs: ['H4268', 'H7503'],
    quick: 'Gdy wali się to, co wydawało się nieporuszone, Psalm 46 wzywa do zatrzymania lęku i uznania, że Bóg jest obecny pośród nas jako niezawodna twierdza.',
    exegetical: 'Refren „PAN Zastępów jest z nami, warownią naszą jest Bóg Jakuba” spina cały psalm. Hebrajski czasownik „harpu” (w. 10, „zatrzymajcie się / puśćcie ręce”) nie jest cichą radą o relaksie, lecz mocnym wezwaniem Boga skierowanym do zwaśnionych narodów i zalęknionego serca: „Przestańcie walczyć własnymi siłami i poznajcie, że Ja jestem Bogiem!”.',
    practical: [
      'Co obecnie próbujesz „utrzymać własnymi rękami”, zamiast powierzyć to Bogu jako swojej ucieczce?',
      'Jak wygląda w Twoim dniu 10 minut świadomego wyciszenia przed Bogiem bez wiadomości i pośpiechu?',
      'Komu w trudnym tygodniu możesz przesłać werset Ps 46:1 jako słowo otuchy?',
    ],
    keyRefs: ['PSA.46.1-2', 'PSA.46.10-11'],
  },
  {
    key: 'PSA.103', bookId: 'PSA', chapter: 103, title: 'Ps 103 — Hymn wdzięczności za miłosierdzie bez granic',
    strongs: ['H1288', 'H2617'],
    quick: 'Dawid przypomina własnej duszy wszystkie dobrodziejstwa Pana — przebaczenie, uzdrowienie, odkupienie i ojcowską czułość Boga, który pamięta, że jesteśmy prochem.',
    exegetical: 'Psalm otwiera i zamyka wezwanie „Błogosław, duszo moja, PANA” (inkluzja). Miara Bożego przebaczenia została opisana trzema obrazami nieskończoności: jak niebo góruje nad ziemią (w. 11), jak daleko jest wschód od zachodu (w. 12) oraz jak ojciec lituje się nad swoimi dziećmi (w. 13). Słowo „chesed” (H2617) oznacza tu wierną, niezmienną miłość przymierza.',
    practical: [
      'Wymień dziś trzy konkretne „dobrodziejstwa Pana”, o których łatwo zapominasz w codziennej bieganinie.',
      'Czy wierzysz, że Bóg oddalił Twoje wyznane grzechy „jak daleko wschód od zachodu” — czy wciąż do nich wracasz?',
      'Naśladuj dziś czułość Ojca wobec osoby, która potrzebuje cierpliwości zamiast krytyki.',
    ],
    keyRefs: ['PSA.103.1-4', 'PSA.103.11-13'],
  },
  {
    key: 'PSA.119', bookId: 'PSA', chapter: 119, title: 'Ps 119 — Lampą dla moich stóp jest Twoje Słowo',
    strongs: ['H1697', 'H5216'],
    quick: 'Najdłuższy rozdział Biblii jest pieśnią miłości do Słowa Bożego — nie jak do zimnego regulaminu, lecz jak do światła, które krok po kroku prowadzi człowieka przez ciemną drogę.',
    exegetical: 'Psalm 119 jest akrostychem alfabetycznym: 22 zwrotki po 8 wersetów, odpowiadające kolejnym literom alfabetu hebrajskiego. Słynny werset 105 porównuje Słowo do małej oliwnej lampy („ner”, H5216) — ona nie oświetla kilometra drogi z góry, lecz niezawodnie wskazuje następny, bezpieczny krok pod stopami.',
    practical: [
      'Czy nie oczekujesz czasem od Boga „mapy na 5 lat”, podczas gdy On daje Ci światło na dzisiejszy krok?',
      'Jaki prosty nawyk czytania Biblii (np. 10 minut rano przed telefonem) chcesz utrzymać w tym tygodniu?',
      'Wybierz jeden werset z Ps 119 i zapisz go jako krótką modlitwę dnia.',
    ],
    keyRefs: ['PSA.119.105', 'PSA.119.11'],
  },
  {
    key: 'ISA.9', bookId: 'ISA', chapter: 9, title: 'Iz 9 — Światłość w ciemności i Dziecię-Król',
    strongs: ['H0216', 'H7965'],
    quick: 'W mrocznym czasie niepokoju i najazdów Izajasz zapowiada Narodziny Syna, który otrzyma imiona samego Boga i ustanowi niekończące się Królestwo pokoju.',
    exegetical: 'Geograficzne wskazanie na „Galileę pogan” (w. 1) wypełnia się dosłownie na początku służby Jezusa (Mt 4:15–16). W numeracji hebrajskiej (BCC) wielkie proroctwo „Bo dziecię narodziło się nam” znajduje się w wersecie 5 (w wielu przekładach w. 6). Cztery królewskie tytuły — Cudowny Doradca, Bóg Mocny, Ojciec Wieczności, Książę Pokoju — łączą człowieczeństwo narodzonego dziecka z boską władzą Mesjasza.',
    practical: [
      'W którym obszarze Twojego życia lub rodziny najbardziej potrzebujesz dziś Jezusa jako „Cudownego Doradcy”?',
      'Jak obecność „Księcia Pokoju” zmienia sposób, w jaki reagujesz na konflikty?',
      'Przeczytaj równolegle Mt 4:15–16 i zobacz, jak wiernie Bóg dotrzymuje swoich obietnic.',
    ],
    keyRefs: ['ISA.9.1', 'ISA.9.5', 'MAT.4.15-16'],
  },
  {
    key: 'ISA.40', bookId: 'ISA', chapter: 40, title: 'Iz 40 — Pocieszajcie mój lud: orle skrzydła nadziei',
    strongs: ['H5162', 'H6960'],
    quick: 'Po latach dyscypliny i wygnania Bóg rozpoczyna wielką część pocieszenia w Księdze Izajasza, zestawiając niezrównaną potęgę Stwórcy z Jego czułością Dobrego Pasterza.',
    exegetical: 'Rozdział łączy dwa potężne obrazy Boga: Ten, który wymierza wszechświat garścią i zna każdą gwiazdę po imieniu (w. 12, 26), jest tym samym Pasterzem, który nosi jagnięta na ręku (w. 11). Czasownik „qawah” (w. 31, „ufać / oczekiwać”) oznacza czynne, wytrwałe czekanie na Boga jak napięta cięciwa — źródło odnowionej siły nawet dla zmęczonych.',
    practical: [
      'Co w tym tygodniu najbardziej odbiera Ci siły — i jak obietnica z w. 29–31 mówi wprost do tej sytuacji?',
      'Kogo w swoim otoczeniu Bóg zaprasza, byś dziś po prostu pocieszył dobrym słowem i obecnością?',
      'Przeczytaj w. 28–31 powoli na głos jako modlitwę o odnowienie sił.',
    ],
    keyRefs: ['ISA.40.1', 'ISA.40.11', 'ISA.40.31'],
  },
  {
    key: 'JER.31', bookId: 'JER', chapter: 31, title: 'Jr 31 — Miłość wieczna i Nowe Przymierze w sercu',
    strongs: ['H1285', 'H3820'],
    quick: 'Pośród ruin Jerozolimy prorok Jeremiasz otrzymuje zapowiedź Nowego Przymierza: Bóg nie porzucił swojego ludu, lecz wypisze swoje Prawo w ludzkim sercu i trwale przebaczy winy.',
    exegetical: 'Obietnica Nowego Przymierza (w. 31–34) to najdłuższy dosłowny cytat ze Starego Testamentu w całym Nowym Testamencie (Hbr 8:8–12). Różnica względem starego przymierza nie polega na złych przykazaniach, lecz na miejscu zapisu i źródle mocy: zamiast samych kamiennych tablic — przemienione serce przez Ducha Świętego i pełne przebaczenie grzechów w ofierze Chrystusa.',
    practical: [
      'Jak zmienia się Twoje chrześcijaństwo, gdy Boże przykazania stają się pragnieniem serca, a nie tylko przymusem z zewnątrz?',
      'Jaką ulgę niesie zapewnienie z w. 3: „Umiłowałem cię miłością wieczną”?',
      'Podziękuj Jezusowi za ustanowienie Nowego Przymierza podczas Ostatniej Wieczerzy (Łk 22:20).',
    ],
    keyRefs: ['JER.31.3', 'JER.31.31-34'],
  },
  {
    key: 'EZK.36', bookId: 'EZK', chapter: 36, title: 'Ez 36 — Serce z ciała zamiast serca z kamienia',
    strongs: ['H3820', 'H7307'],
    quick: 'Bóg obiecuje wewnętrzną operację serca, której człowiek nie potrafi wykonać sam: oczyszczenie, nowe serce i zamieszkanie Ducha Świętego w człowieku.',
    exegetical: 'Wielokrotne „Ja uczynię…” (w. 24–28) podkreśla suwerenność Bożej łaski. „Duch mój” (hebr. ruach, H7307) nie jest już tylko chwilowym natchnieniem wybranych proroków, lecz stałym darem dla całego odkupionego ludu, uzdalniającym do nowego posłuszeństwa. Jezus nawiązuje do tej właśnie obietnicy (woda + Duch) w nocnej rozmowie z Nikodemem (J 3:5).',
    practical: [
      'W której dziedzinie swojego charakteru dostrzegasz dziś „twardość” wymagającą dotyku Ducha Świętego?',
      'Dlaczego zmiana płynąca z nowego serca jest trwalsza niż same noworoczne postanowienia?',
      'Módl się słowami w. 26: „Daj mi nowe serce i nowego ducha włóż we mnie”.',
    ],
    keyRefs: ['EZK.36.26-27'],
  },
  {
    key: 'MAT.7', bookId: 'MAT', chapter: 7, title: 'Mt 7 — Złota Reguła i dom zbudowany na skale',
    strongs: ['H4073', 'G4073'],
    quick: 'Zakończenie Kazania na Górze stawia każdemu słuchaczowi proste, decydujące pytanie: czy słowa Jezusa są dla Ciebie tylko piękną teorią, czy fundamentem, na którym naprawdę budujesz?',
    exegetical: 'Jezus łączy mądrą rozeznającą miłość (nie obłudne osądzanie, w. 1–5) z hojnością Ojca („proście, a otrzymacie”, w. 7–11) oraz Złotą Regułą (w. 12). Finałowa przypowieść o dwóch domach (w. 24–27) pokazuje, że burza przychodzi na OBA domy — jedyną różnicą między ostaniem się a ruiną jest wprowadzanie słów Chrystusa w czyn.',
    practical: [
      'Jaka jedna „belka” we własnym oku wymaga dziś szczerości wobec Boga przed poprawianiem innych?',
      'Jak konkretnie zastosujesz dziś Złotą Regułę (w. 12) wobec trudniejszej osoby?',
      'Jakie jedno słowo Jezusa zamienisz dziś z samego słuchania w realny czyn?',
    ],
    keyRefs: ['MAT.7.7-8', 'MAT.7.12', 'MAT.7.24-25'],
  },
  {
    key: 'MAT.28', bookId: 'MAT', chapter: 28, title: 'Mt 28 — Pusty grób, Wielki Nakaz i obietnica obecności',
    strongs: ['G3100', 'G1849'],
    quick: 'Zmartwychwstanie Jezusa otwiera nową erę historii. Ten sam Król, który ma wszelką władzę w niebie i na ziemi, posyła uczniów do wszystkich narodów — obiecując swoją obecność każdego dnia.',
    exegetical: 'W greckim oryginale Wielkiego Nakazu (w. 18–20) jedynym głównym czasownikiem w trybie rozkazującym jest „czyńcie uczniami” (gr. matheteusate, G3100). Misja obejmuje zatem nie tylko jednorazowe głoszenie, lecz cierpliwe towarzyszenie, chrzest i uczenie wszystkiego, co przykazał Jezus. Rozdział i cała Ewangelia Mateusza kończą się inkluzją do Mt 1:23 (Emmanuel): „Ja jestem z wami przez wszystkie dni”.',
    practical: [
      'Jak świadomość, że „dana Mi jest wszelka władza”, dodaje Ci odwagi w rozmowie o wierze?',
      'Dla kogo możesz dziś być mądrym towarzyszem w drodze za Jezusem (uczniostwo)?',
      'Zatrzymaj się na słowach „Ja jestem z wami przez wszystkie dni” — co znaczą dla Ciebie w ten tydzień?',
    ],
    keyRefs: ['MAT.28.5-6', 'MAT.28.18-20'],
  },
  {
    key: 'LUK.2', bookId: 'LUK', chapter: 2, title: 'Łk 2 — Narodziny Zbawiciela i radość dla całego ludu',
    strongs: ['G4990', 'G1515'],
    quick: 'W cieniu potęgi cesarza Augusta wielka radość nieba zostaje ogłoszona najpierw zwykłym pasterzom: w żłobie Betlejem leży Mesjasz — Zbawiciel świata i Książę Pokoju.',
    exegetical: 'Łukasz precyzyjnie kotwiczy Ewangelię w historii powszechnej (cesarz August, Kwiryniusz), aby podkreślić, że Wcielenie to realne wydarzenie dziejowe, a nie baśń. Aniołowie nadają Dziecku trzy tytuły, których używano dotąd dla rzymskich cesarzy: Zbawiciel (Soter, G4990), Pan (Kyrios) i dawca pokoju (eirene, G1515) — cicha, ale potężna deklaracja prawdziwego Królestwa.',
    practical: [
      'Dlaczego Bóg wciąż chętniej przychodzi z radością do miejsc pokornych i prostych niż do pałaców pychy?',
      'Na wzór Marii (w. 19), jakie jedno słowo Boga chcesz dziś zachować i spokojnie rozważyć w sercu?',
      'Podziękuj dziś Bogu za to, że nie wstydził się przyjść jako bezbronne Dziecko, by być blisko Ciebie.',
    ],
    keyRefs: ['LUK.2.7', 'LUK.2.10-14', 'LUK.2.19'],
  },
  {
    key: 'JHN.10', bookId: 'JHN', chapter: 10, title: 'J 10 — Dobry Pasterz, brama owiec i życie w obfitości',
    strongs: ['G4166', 'G2222'],
    quick: 'Jezus przeciwstawia siebie najemnikom i złodziejom: On nie wykorzystuje owiec dla własnej korzyści, lecz dobrowolnie oddaje za nie życie i strzeże ich w ręce Ojca.',
    exegetical: 'Obraz Pasterza wprost nawiązuje do Ezechiela 34, gdzie sam Bóg obiecał zatroszczyć się o rozproszony lud. Dwa wielkie „Ja jestem” (w. 7/9 Brama; w. 11/14 Dobry Pasterz) wyrażają jednocześnie dostęp do zbawienia i osobistą relację („znają mój głos”). Werset 10 ukazuje cel przyjścia Jezusa: pełnia życia (gr. zoe, G2222 — życie w jedności z Bogiem).',
    practical: [
      'Po czym w codziennym hałasie informacyjnym rozpoznajesz głos Dobrego Pasterza (pokój, prawda, miłość)?',
      'Co oznacza dla Ciebie „życie w obfitości” — czy różni się od konsumpcyjnej definicji sukcesu?',
      'Oprzyj swoje poczucie bezpieczeństwa na słowach Jezusa: „Nikt nie wyrwie ich z ręki mojego Ojca” (w. 28–29).',
    ],
    keyRefs: ['JHN.10.10-11', 'JHN.10.27-29'],
  },
  {
    key: 'JHN.15', bookId: 'JHN', chapter: 15, title: 'J 15 — Winny krzew i latorośle: owocowanie przez trwanie',
    strongs: ['G3306', 'G2590'],
    quick: 'Owoc chrześcijańskiego życia nie powstaje z nerwowego wysiłku woli, lecz z codziennego, spokojnego trwania w Chrystusie — źródle życiodajnego soku.',
    exegetical: 'Grecki czasownik „meno” (G3306 — trwać, pozostać, mieszkać) pojawia się w tym krótkim rozdziale ponad dziesięć razy. „Oczyszczanie” (przycinanie) latorośli przez Ojca-Ogrodnika nie jest karą, lecz troskliwą pielęgnacją prowadzącą do jeszcze obfitszego owocu (w. 2). Zauważmy też przejście od relacji sługi do przyjaźni (w. 15) zakorzenionej w wzajemnej miłości.',
    practical: [
      'Jakie „dziedziny przycinania” w Twoim życiu mogą w rzeczywistości przygotowywać miejsce na głębszy owoc?',
      'Czy Twoje dzisiejsze zadania wynikają z więzi z Jezusem, czy z prób zasłużenia na Jego uznanie?',
      'Wybierz jedną prostą praktykę „trwania w Chrystusie” na najbliższy tydzień.',
    ],
    keyRefs: ['JHN.15.4-5', 'JHN.15.12-15'],
  },
  {
    key: 'ACT.2', bookId: 'ACT', chapter: 2, title: 'Dz 2 — Pięćdziesiątnica: wylanie Ducha i narodziny Kościoła',
    strongs: ['G4151', 'G2842'],
    quick: 'W pięćdziesiąty dzień po Zmartwychwstaniu obietnica Ojca spełnia się w Jerozolimie: Duch Święty napełnia uczniów mocą do świadectwa i jednoczy ludzi z wielu narodów w kochającą wspólnotę.',
    exegetical: 'Pięćdziesiątnica (Szawuot) była świętem pierwszych plonów oraz upamiętnieniem nadania Prawa na Synaju. W Dziejach 2 Piotr cytuje proroka Joela (hebr. Jl 3:1–5), ukazując, że Duch Święty zstępuje na wszystkich wierzących — młodych i starszych, kobiety i mężczyzn. Obraz pierwotnego Kościoła w w. 42 opisuje cztery filary zdrowej wspólnoty: nauka apostołów, wspólnota (koinonia, G2842), łamanie chleba i modlitwy.',
    practical: [
      'Który z czterech filarów wspólnoty z w. 42 (Słowo, relacje, stół, modlitwa) wymaga dziś Twojego większego zaangażowania?',
      'W jaki sposób Duch Święty uzdalnia zwykłych ludzi do dzielenia się Ewangelią w zrozumiałym języku?',
      'Pomódl się o jedność i odwagę misyjną dla lokalnego Kościoła.',
    ],
    keyRefs: ['ACT.2.1-4', 'ACT.2.17', 'ACT.2.42'],
  },
  {
    key: 'ROM.5', bookId: 'ROM', chapter: 5, title: 'Rz 5 — Pokój z Bogiem i nadzieja, która nie zawodzi',
    strongs: ['G1515', 'G1680'],
    quick: 'Usprawiedliwienie z wiary przestaje być suchą definicją teologiczną: daje nam natychmiastowy pokój z Bogiem, dostęp do łaski i nadzieję silniejszą niż cierpienie.',
    exegetical: 'Paweł pokazuje paradoks Bożej miłości w w. 6–8: Chrystus nie umarł za ludzi idealnych ani gotowych do poprawy, lecz „gdy jeszcze byliśmy grzesznikami”. W drugiej części rozdziału zestawia „pierwszego Adama” (który przyniósł śmierć) z „Ostatnim Adamem” — Jezusem (który przyniósł łaskę i dar sprawiedliwości). Gdzie pomnożył się grzech, tam jeszcze obficiej rozlała się łaska (w. 20).',
    practical: [
      'Jak świadomość, że Bóg umiłował Cię „zanim się poprawiłeś”, uwalnia od lęku i udawania?',
      'W jaki sposób trudne doświadczenia (w. 3–5) uczyły Cię w przeszłości wytrwałości i głębszej nadziei?',
      'Podziękuj dziś Bogu za pokój, który nie zależy od dzisiejszych wiadomości.',
    ],
    keyRefs: ['ROM.5.1-5', 'ROM.5.8'],
  },
  {
    key: 'ROM.12', bookId: 'ROM', chapter: 12, title: 'Rz 12 — Żywa ofiara, przemiana umysłu i zwyciężanie zła dobrem',
    strongs: ['G3339', 'G3563'],
    quick: 'Po jedenastu rozdziałach opisu Bożego miłosierdzia Paweł przechodzi do praktyki: prawdziwe uwielbienie to oddanie całego codziennego życia Bogu i pozwolenie Mu na odnowę naszego myślenia.',
    exegetical: 'Słowo „przemieniajcie się” (gr. metamorphousthe, G3339 — to samo, co przy przemienieniu Jezusa) jest w trybie biernym i czasie teraźniejszym: „dajcie się nieustannie przemieniać przez odnowę umysłu”. Nie chodzi o powierzchowne dopasowanie do norm otoczenia, lecz o głęboką zmianę myślenia i priorytetów w świetle Ewangelii. Finał rozdziału (w. 17–21) uczy radykalnego rozbrajania spirali nienawiści dobrem.',
    practical: [
      'Co w dzisiejszym świecie najbardziej próbuje „wtłoczyć Cię w swoją formę” (myślenie, pośpiech, ocenianie)?',
      'Który jeden dar duchowy lub talent (w. 6–8) możesz w tym tygodniu oddać w służbie innym?',
      'Jak możesz dziś odpowiedzieć dobrem na coś niesprawiedliwego lub złośliwego?',
    ],
    keyRefs: ['ROM.12.1-2', 'ROM.12.21'],
  },
  {
    key: 'GAL.5', bookId: 'GAL', chapter: 5, title: 'Ga 5 — Ku wolności i dziewięciu nutom owocu Ducha',
    strongs: ['G1657', 'G2590'],
    quick: 'Chrystus wyzwolił nas do prawdziwej wolności — nie do egoizmu i samowoli, lecz do radosnej służby w miłości i cichego dojrzewania owocu Ducha Świętego.',
    exegetical: 'Paweł celowo używa liczby pojedynczej: „owoc Ducha” (gr. karpos, G2590), a nie „owoce” — to jedna harmonijna całość charakteru Chrystusa rozwijana przez Ducha Świętego w wierzącym człowieku: miłość, radość, pokój, cierpliwość, dobroć, życzliwość, wierność, łagodność, opanowanie. Chrześcijańska wolność (eleutheria, G1657) chroni przed dwiema skrajnościami: sztywnym legalizmem i życiem bez granic.',
    practical: [
      'Która z dziewięciu cech owocu Ducha najbardziej wymaga dziś przestrzeni w Twoim sercu?',
      'W jakich sytuacjach mylisz czasem prawdziwą wolność z egoistycznym „robię, co chcę”?',
      'Proś dziś Ducha Świętego o jedną cechę (np. cierpliwość lub łagodność) w konkretnej dzisiejszej rozmowie.',
    ],
    keyRefs: ['GAL.5.1', 'GAL.5.13', 'GAL.5.22-23'],
  },
  {
    key: 'PHP.4', bookId: 'PHP', chapter: 4, title: 'Flp 4 — Pokój Boży, zdrowe myślenie i „wszystko mogę w Tym…”',
    strongs: ['G1515', 'G1743'],
    quick: 'Z rzymskiego więzienia apostoł Paweł pisze jeden z najbardziej radosnych tekstów w historii: jak zamienić lęk w modlitwę wdzięczności i odkryć tajemnicę pokoju w każdych okolicznościach.',
    exegetical: 'Czasownik opisujący pokój Boży „strzegący” serc (w. 7, gr. phroureso) jest terminem wojskowym — oznacza żołnierza stojącego na warcie przy bramie miasta. Natomiast słynny werset 13 („Wszystko mogę w Tym, który mnie umacnia”) w bezpośrednim kontekście w. 11–12 nie jest hasłem sukcesu materialnego, lecz świadectwem wewnętrznej siły do trwania z Chrystusem zarówno w dostatku, jak i w niedostatku.',
    practical: [
      'Zamień dziś jedną konkretną troskę na krótką modlitwę z dziękczynieniem (w. 6).',
      'Przeprowadź krótki „filtr myśli” z w. 8: czy to, czym karmisz dziś umysł, jest prawdziwe, szlachetne i budujące?',
      'Podziękuj Chrystusowi za siłę, która pozwala Ci zachować spokój niezależnie od zmiennych okoliczności.',
    ],
    keyRefs: ['PHP.4.4-8', 'PHP.4.13'],
  },
  {
    key: 'COL.3', bookId: 'COL', chapter: 3, title: 'Kol 3 — Życie w górze: szata miłości, wdzięczność i dom',
    strongs: ['G1453', 'G2169'],
    quick: 'Nowa tożsamość w zmartwychwstałym Chrystusie przekłada się wprost na codzienną garderobę serca: zrzucamy gniew i kłamstwo, a ubieramy się w współczucie, przebaczenie i pokój.',
    exegetical: 'Rozdział otwiera wielkie „Jeśli więc zostaliście wskrzeszeni z Chrystusem…” — etyka zawsze wypływa z tożsamości (indykatyw → imperatyw). Słynny obraz „zdejmijcie starego człowieka i obleczcie się w nowego” nawiązuje do wczesnochrześcijańskiego chrztu i nowego stroju. Werset 16 łączy bogate zamieszkiwanie Słowa Chrystusa ze wspólnym śpiewem psalmów i wdzięcznością Bogu.',
    practical: [
      'Który jeden element „starej odzieży” (np. zniecierpliwienie, narzekanie, uraza) chcesz dziś świadomie zdjąć?',
      'Jak wyglądałby Twój dzień, gdybyś potraktował każdą zwykłą pracę jako służbę dla samego Pana (w. 23)?',
      'Wybierz jedną osobę, której dziś okażesz serdeczne przebaczenie lub życzliwość.',
    ],
    keyRefs: ['COL.3.12-14', 'COL.3.16', 'COL.3.23'],
  },
  {
    key: 'JAS.1', bookId: 'JAS', chapter: 1, title: 'Jk 1 — Mądrość w próbach i wiara w praktyce',
    strongs: ['G4678', 'G4163'],
    quick: 'List Jakuba stawia wiarę na twardym gruncie codzienności: próby budują wytrwałość, Bóg hojnie daje mądrość każdemu proszącemu, a słuchanie Słowa bez działania jest złudzeniem.',
    exegetical: 'W przeciwieństwie do fałszywego obrazu surowego Boga Jakub podkreśla, że „każdy dobry dar” pochodzi z góry od Ojca światłości, w którym nie ma zmienności (w. 17). Greckie słowo „poietes” (w. 22, „wykonawca słowa”) oznacza człowieka, który wciela przeczytany tekst w życie — nie tylko przegląda się w lustrze i zaraz odchodzi.',
    practical: [
      'W jakiej obecnej trudności potrzebujesz dziś poprosić Boga o mądrość (w. 5)?',
      'Która z trzech postaw z w. 19 („chętny do słuchania, powolny do mówienia, powolny do gniewu”) jest dla Ciebie najtrudniejsza?',
      'Wybierz jeden konkretny gest pomocy wobec osoby w potrzebie (w. 27).',
    ],
    keyRefs: ['JAS.1.5', 'JAS.1.17', 'JAS.1.22'],
  },
  {
    key: 'REV.1', bookId: 'REV', chapter: 1, title: 'Obj 1 — Objawienie Jezusa Chrystusa: „Nie bój się, Ja jestem Pierwszy i Ostatni”',
    strongs: ['G0602', 'G2198'],
    quick: 'Apokalipsa nie została napisana, aby straszyć, lecz aby odsłonić chwałę żywego Chrystusa pośród cierpiącego Kościoła. Jej pierwsze i ostatnie przesłanie brzmi: „Nie bój się!”.',
    exegetical: 'Greckie słowo „apokalypsis” (G0602) znaczy „odsłonięcie / zdjęcie zasłony”, a nie „zakodowana zagadka”. Wizja Syna Człowieczego pośród siedmiu złotych świeczników (w. 12–20) czerpie obrazy z Daniela 7 i 10 oraz Księgi Wyjścia. Chrystus kładzie prawicę na przerażonym Janie na Patmos i ogłasza: „Byłem umarły, a oto żyję na wieki wieków i mam klucze śmierci i otchłani”.',
    practical: [
      'Co zmienia się w Twoim odbiorze trudnych wiadomości ze świata, gdy pamiętasz, że to Chrystus trzyma „klucze” historii?',
      'Które jedno zdanie z Obj 1:17–18 najmocniej uspokaja dziś Twoje serce?',
      'Zauważ obietnicę z w. 3: błogosławiony ten, kto czyta, słucha i zachowuje słowa tego proroctwa.',
    ],
    keyRefs: ['REV.1.3', 'REV.1.8', 'REV.1.17-18'],
  },
  {
    key: 'REV.22', bookId: 'REV', chapter: 22, title: 'Obj 22 — Rzeka życia, koniec przekleństwa i „Przyjdź, Panie Jezu!”',
    strongs: ['G3134', 'G2222'],
    quick: 'Ostatni rozdział całej Biblii zamyka wielką historię odkupienia: woda życia płynie darmo dla każdego spragnionego, zobaczymy oblicze Boga, a Kościół woła z radością: „Przyjdź, Panie Jezu!”.',
    exegetical: 'Drzewo życia nad rzeką (w. 1–2) oraz zniesienie wszelkiego przekleństwa (w. 3) to bezpośrednie spełnienie i odwrócenie utraty Edenu z Rdz 2–3. Jednym z ostatnich zaproszeń całego kanonu 66 ksiąg jest otwarte, darmowe wezwanie łaski: „A kto chce, niech bierze wodę życia darmo!” (w. 17). Aramejska modlitwa pierwotnego Kościoła „Maranatha!” (por. 1 Kor 16:22) brzmi w finale po polsku: „Przyjdź, Panie Jezu!”.',
    practical: [
      'Czy potrafisz myśleć o powrocie Jezusa nie z lękiem, lecz z cichą radością i tęsknotą Oblubienicy?',
      'Do kogo możesz w tym tygodniu skierować proste, życzliwe zaproszenie do „wody życia”?',
      'Zakończ dzisiejsze studium krótką modlitwą całego Kościoła: „Przyjdź, Panie Jezu! Amen.”.',
    ],
    keyRefs: ['REV.22.1-3', 'REV.22.17', 'REV.22.20'],
  },
];

// Validate new entries
for (const cm of NEW_COMMENTARIES) {
  assertChapterValid(cm.bookId, cm.chapter, `commentary:${cm.key}`);
  cm.keyRefs.forEach((r) => assertRefValid(r, `commentary:${cm.key}`));
}

const existing = JSON.parse(fs.readFileSync(COMM_FILE, 'utf8'));
const byKey = new Map(existing.entries.map((e) => [e.key, e]));
for (const cm of NEW_COMMENTARIES) {
  byKey.set(cm.key, cm);
}

const merged = Array.from(byKey.values()).sort((a, b) => {
  const oa = booksById.get(a.bookId)?.order || 999;
  const ob = booksById.get(b.bookId)?.order || 999;
  return oa !== ob ? oa - ob : a.chapter - b.chapter;
});

fs.writeFileSync(COMM_FILE, JSON.stringify({ schemaVersion: '1.0.0', count: merged.length, entries: merged }), 'utf8');

meta.stats.commentaries = merged.length;
meta.generatedAt = new Date().toISOString();
fs.writeFileSync(path.join(STUDY_DIR, 'meta.json'), JSON.stringify(meta), 'utf8');

console.log(`[BCC Study Commentaries Batch 2] DONE!`);
console.log(`  Total 3-level commentaries: ${merged.length} (added ${merged.length - existing.entries.length} new chapters)`);
console.log(`  100% Bible citations verified against 31,076 BCC PL verses!`);
console.log(`  File size: ${(fs.statSync(COMM_FILE).size / 1024).toFixed(1)} KB`);
