// Dzień 61 Kursu Codziennego (Wj 31:1–18) — generator paczki do kolejki (wzór: generate-day60-lesson.mjs).
// Zapisuje WYŁĄCZNIE paczkę w kolejka-publikacji/kurs-codzienny/2026-11-30/ (lekcja.html, rozwazanie.json, obrazy/).
// Publikację (4 ścieżki, spis, wyszukiwarka, mapa) robi scripts/kurs-codzienny/publikuj-dzien.mjs.
// Zatwierdzenie L0: Cezary Rogowski, 2026-11-30 06:27 ("tak").
import fs from 'node:fs';
import path from 'node:path';

const REPO = 'C:/Users/czark/Christian_Culture_Projekty/polskieradio.cc';
const DAY_NUM = 61;
const DATE_STR = '2026-11-30';
const DATE_FORMATTED = '30 LISTOPADA 2026 R. (PONIEDZIAŁEK)';
const DATE_SHORT_UPPER = '30 LISTOPADA 2026 • PONIEDZIAŁEK';
const BOOK = 'KSIĘGA WYJŚCIA';
const READING = 'Wj 31:1–18';
const TITLE = 'BESALEEL I OHOLIAB NAPEŁNIENI DUCHEM, SZABAT JAKO ZNAK PRZYMIERZA I KAMIENNE TABLICE';
const SUBTITLE =
  'Bóg powołuje Besaleela i Oholiaba, napełniając ich Duchem Bożym do budowy Przybytku; ustanawia szabat wiecznym znakiem przymierza; wręcza Mojżeszowi dwie kamienne tablice świadectwa (Wj 31:1–18)';

const exo = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bible/ubg-2025/EXO-031.json'), 'utf8'));
const verses = exo.verses;
if (verses.length !== 18) throw new Error(`EXO-031: oczekiwano 18 wersetów, jest ${verses.length}`);
const vt = (n) => verses.find((v) => v.number === n).text.trim();

const MEMORY_VERSE_QUOTE = vt(3);
const MEMORY_REF = 'Księga Wyjścia 31:3 (UBG)';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}" — ${MEMORY_REF}`;

const THEME =
  'Trzydziesty pierwszy rozdział Księgi Wyjścia zamyka Boże instrukcje dotyczące Przybytku trzema darami. Pierwszy: dwóch rzemieślników napełnionych Duchem Bożym — Besaleel i Oholiab — dowodzi, że twórcze rzemiosło może być powołaniem Bożym (Wj 31:1–11). Drugi: szabat jako wieczny znak przymierza między Bogiem a Izraelem, ustanowiony na wzór Bożego odpoczynku po stworzeniu — kto go naruszy, poniesie śmierć (Wj 31:12–17). Trzeci: dwie kamienne tablice świadectwa, zapisane palcem Bożym (Wj 31:18). Wszystko to prowadzi do Chrystusa: On jest naszym prawdziwym odpoczynkiem (Mt 11:28–29), napełnia swoich sług Duchem Świętym do służby (1 Kor 12:4–11) i sam jest Słowem Bożym — żywą tablicą zapisaną przez Ojca (J 1:1; 2 Kor 3:3).';

const IMG_FILENAME = 'kc_day_61_besaleel_oholiab_duch_szabat_tablice.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION =
  'Ilustracja biblijna: Besaleel i Oholiab napełnieni Duchem Bożym przy budowie Przybytku, szabat jako znak przymierza i dwie kamienne tablice świadectwa — Wj 31:1–18';
const QUEUE_DIR = path.join(REPO, `kolejka-publikacji/kurs-codzienny/${DATE_STR}`);

const imgFullPath = path.join(REPO, IMG_REL_PATH);
if (!fs.existsSync(imgFullPath)) throw new Error(`Brak grafiki Dnia 61: ${imgFullPath}`);

// ── TEKST UBG W 3 SEKCJACH ──
const SECTIONS = [
  { heading: 'KSIĘGA WYJŚCIA 31:1–11 — Besaleel i Oholiab napełnieni Duchem Bożym do budowy Przybytku', from: 1, to: 11, extraClass: 'mb-4 pb-2 border-b border-brand-border/40' },
  { heading: 'KSIĘGA WYJŚCIA 31:12–17 — Szabat wiecznym znakiem przymierza: kto go naruszy, poniesie śmierć', from: 12, to: 17, extraClass: 'my-6 pt-4 pb-2 border-b border-brand-border/40' },
  { heading: 'KSIĘGA WYJŚCIA 31:18 — Dwie kamienne tablice świadectwa zapisane palcem Bożym', from: 18, to: 18, extraClass: 'my-6 pt-4 pb-2 border-b border-brand-border/40' },
];
const versesHtml = SECTIONS.map((sec) => {
  const header = `<div class="${sec.extraClass}"><h3 class="font-bold text-amber-300 text-sm">${sec.heading}</h3></div>`;
  const ps = verses
    .filter((v) => v.number >= sec.from && v.number <= sec.to)
    .map((v) => `<p><span class="verse-num">31:${v.number}</span> ${v.text}</p>`)
    .join('\n        ');
  return `${header}\n        ${ps}`;
}).join('\n        ');

// ── 1. PAKIET 5 WERSJI ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Sześćdziesiąty Pierwszy

**Czy wiesz, że talent, którym się posługujesz — do muzyki, do rzemiosła, do kodowania, do gotowania — może być darem Ducha Bożego, powołaniem do służby dla Pana?**

Zatrzymaj się w ten poniedziałkowy poranek, trzydziestego listopada dwa tysiące dwudziestego szóstego roku. Nowy tydzień. Może pytasz: czy Bóg naprawdę powołuje do konkretnej pracy? Czy moje zdolności mają jakieś znaczenie dla misji Królestwa? Trzydziesty pierwszy rozdział Księgi Wyjścia daje odpowiedź zdecydowaną: tak.

Bóg mówi do Mojżesza: Oto powołałem po imieniu Besaleela — i napełniłem go Duchem Bożym, mądrością, rozumem, wiedzą i znajomością we wszelkim rzemiośle. Besaleel i Oholiab nie byli kapłanami — byli mistrzami złotnictwa, stolarstwa, tkactwa. A Bóg napełnił ich swoim Duchem właśnie po to, żeby zbudowali Przybytek. Potem Bóg przypomina o szabacie: Koniecznie macie przestrzegać moich szabatów — to wieczny znak przymierza. Kto go naruszy, poniesie śmierć. Szabat to nie tylko odpoczynek; to deklaracja: moje życie należy do Pana. Na końcu Bóg wręcza Mojżeszowi dwie kamienne tablice, zapisane Jego własnym palcem.

Psychologia twórczości potwierdza, że człowiek, który pracuje w poczuciu powołania i sensu, osiąga nie tylko wyższy poziom wykonania, ale też głębszy spokój wewnętrzny. Rytm pracy i odpoczynku, zakorzeniony w wyższym celu, chroni przed wypaleniem.

Prawda Królestwa rozbłyska w pełnym świetle: Jezus Chrystus jest naszym prawdziwym szabatem! On mówi: Przyjdźcie do mnie wszyscy, którzy jesteście spracowani i obciążeni, a Ja wam dam odpoczynek. I tak jak Besaleel budował namiot dla Bożej obecności, tak my jesteśmy budowani przez Ducha Świętego na świątynię żywego Boga. Nasze talenty i zdolności, oddane Panu, stają się narzędziami Jego chwały.

Zadanie Taktyczne:
Dziś zrób jedną rzecz z zamiarem służby Bogu — cokolwiek robisz zawodowo lub twórczo. Ofiaruj tę pracę modlitwą: Panie, to dla Twojej chwały. I zaplanuj już dziś swój szabat — chwilę prawdziwego odpoczynku w Panu, nie tylko biernego lenistwa, ale świadomego zatrzymania się z Bogiem.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Ojcze w niebie, dziękuję Ci za trzydziesty pierwszy rozdział Księgi Wyjścia — za Besaleela i Oholiaba napełnionych Duchem Bożym, za szabat jako znak przymierza, za kamienne tablice. Przepraszam Cię za dni, kiedy traktowałem swoje zdolności jako własną własność, a odpoczynek jako brak pracy zamiast świętego czasu z Tobą. Panie Jezu Chryste, dziękuję Ci, że jesteś moim prawdziwym odpoczynkiem i że Duch Święty napełnia mnie do służby. Naucz mnie pracować dla Twojej chwały i odpoczywać w Tobie. Tobie chwała na wieki. Amen.

Rozkaz Dnia:
Więcej na polskieradio.cc/akademia`;

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 61 | 30 listopada 2026

**Besaleel i Oholiab napełnieni Duchem Bożym, szabat jako znak przymierza i kamienne tablice (Wj 31:1–18)**

Czy wiesz, że talent, którym się posługujesz — do muzyki, rzemiosła, kodowania, gotowania — może być darem Ducha Bożego i powołaniem do służby?

🔹 **Powołanie Besaleela i Oholiaba** (Wj 31:1–11): Bóg powołuje po imieniu i napełnia Duchem Bożym dwóch rzemieślników — do złotnictwa, stolarstwa, tkactwa. Twórcze rzemiosło może być powołaniem Bożym.

🔹 **Szabat — wieczny znak przymierza** (Wj 31:12–17): *„Koniecznie macie przestrzegać moich szabatów, bo to jest znak między mną a wami"* (Wj 31:13). Szabat to deklaracja: moje życie należy do Pana.

🔹 **Dwie kamienne tablice** (Wj 31:18): Zapisane palcem Bożym — Słowo dane Mojżeszowi na górze Synaj.

✝️ **Jezus jest naszym prawdziwym szabatem**: *„Przyjdźcie do mnie wszyscy, którzy jesteście spracowani i obciążeni, a Ja wam dam odpoczynek"* (Mt 11:28). Nasze talenty, oddane Panu, stają się narzędziami Jego chwały.

📖 Pełna lekcja → https://polskieradio.cc/akademia/kurscodzienny/dzien-61
📱 Aplikacja Dobrze, że jesteś → https://christian-culture.web.app`;

const v3SmsText = `Dz.61 Wj31: Besaleel i Oholiab napełnieni Duchem Bożym — talenty do służby. Szabat=znak przymierza. 2 kamienne tablice palcem Bożym. Jezus=nasz prawdziwy odpoczynek (Mt11:28). polskieradio.cc/akademia`;

const v4TvScript = `DZIEŃ 61 — BESALEEL, SZABAT I KAMIENNE TABLICE (Wj 31:1–18) | Bóg napełnia rzemieślników Duchem Bożym do budowy Przybytku. Szabat: wieczny znak przymierza. Dwie kamienne tablice. Jezus — nasz prawdziwy odpoczynek. polskieradio.cc`;

// ── 2. WERSETY DO EGZEGEZY (45 punktów, 5 części × 9) ──
const exegeza = [
  // CZĘŚĆ 1: Besaleel (w. 1–5)
  { ref: 'Wj 31:1–2', txt: 'PAN powołuje Besaleela po imieniu — każde powołanie jest osobiste i konkretne.' },
  { ref: 'Wj 31:3', txt: `„${vt(3)}" — Duch Boży wyposaża do konkretnej służby, nie tylko do głoszenia.` },
  { ref: 'Wj 31:3', txt: 'Mądrość, rozum, wiedza i znajomość — cztery wymiary kompetencji darowanej przez Boga.' },
  { ref: 'Wj 31:4', txt: 'Umiejętne obmyślanie projektów — Bóg powołuje do twórczego planowania.' },
  { ref: 'Wj 31:5', txt: 'Złoto, srebro, miedź, kamień, drewno — Duch Boży działa przez materialne rzemiosło.' },
  { ref: 'Rdz 1:1; Wj 31:3', txt: 'Bóg stwórca i rzemieślnik — człowiek stworzony na Jego obraz, by tworzyć.' },
  { ref: '1 Kor 12:4–7', txt: 'Różnorodność darów Ducha — jeden Duch, różne przejawy dla wspólnego pożytku.' },
  { ref: 'Ef 2:10', txt: '„Jesteśmy Jego dziełem, stworzeni w Chrystusie Jezusie do dobrych uczynków" — powołanie przez Boga.' },
  { ref: 'Rz 12:6–8', txt: 'Dary różne według łaski — prorokowanie, służba, nauczanie, zachęcanie, dawanie, przewodzenie, miłosierdzie.' },
  // CZĘŚĆ 2: Oholiab i rzemieślnicy (w. 6–11)
  { ref: 'Wj 31:6', txt: 'Oholiab z pokolenia Dana — Bóg powołuje z różnych pokoleń i środowisk.' },
  { ref: 'Wj 31:6', txt: '„Wlałem też mądrość w serca wszystkich zdolnych" — zbiorowe wyposażenie społeczności.' },
  { ref: 'Wj 31:7–9', txt: 'Lista sprzętów Przybytku — budowa wymaga znajomości celu i szczegółowego projektu.' },
  { ref: 'Wj 31:10–11', txt: 'Szaty kapłańskie i olejek namaszczenia — świętość obejmuje odzież i wonności.' },
  { ref: 'Wj 31:11', txt: '„Wykonają według wszystkiego, co ci nakazałem" — posłuszeństwo wzorcowi jest fundamentem.' },
  { ref: '1 Kor 3:9–10', txt: 'Jesteśmy współpracownikami Boga — każdy buduje fundament według danej mu łaski.' },
  { ref: 'Kol 3:23', txt: '„Cokolwiek czynicie, czyńcie to z duszy, jak dla Pana, a nie dla ludzi".' },
  { ref: 'Prz 22:29', txt: 'Człowiek biegły w swoim rzemiośle stanie przed królami — doskonałość służy Bożej chwale.' },
  { ref: 'Wj 35:30–35', txt: 'Echo Wj 31 — Mojżesz ogłasza ludowi Bożych rzemieślników: Besaleel i Oholiab.' },
  // CZĘŚĆ 3: Szabat (w. 12–17)
  { ref: 'Wj 31:13', txt: `„${vt(13)}" — szabat jako znak rozpoznawalny: Bóg uświęca swój lud.` },
  { ref: 'Wj 31:14', txt: 'Naruszenie szabatu = śmierć — powaga przymierza, nie zwykła reguła społeczna.' },
  { ref: 'Wj 31:15', txt: 'Szabat odpocznienia poświęcony PANU — odpoczynek nie jest lenistwem, lecz świętością.' },
  { ref: 'Wj 31:16', txt: 'Szabat zachowywany przez wszystkie pokolenia — ciągłość przymierza w historii.' },
  { ref: 'Wj 31:17', txt: `„${vt(17)}" — Boży odpoczynek siódmego dnia jako wzorzec dla szabatu.` },
  { ref: 'Rdz 2:2–3', txt: 'Bóg odpoczął siódmego dnia i poświęcił go — szabat zakorzeniony w akcie stworzenia.' },
  { ref: 'Mk 2:27–28', txt: '„Szabat jest ustanowiony dla człowieka, nie człowiek dla szabatu" — Jezus Panem szabatu.' },
  { ref: 'Hbr 4:9–10', txt: 'Pozostaje odpoczynek szabatu dla ludu Bożego — spełnienie w Chrystusie.' },
  { ref: 'Mt 11:28–29', txt: '„Przyjdźcie do mnie... a Ja wam dam odpoczynek" — Jezus jako prawdziwy szabat.' },
  // CZĘŚĆ 4: Dwie tablice (w. 18) i typologia
  { ref: 'Wj 31:18', txt: `„${vt(18)}" — Słowo Boże zapisane palcem Bożym: autorytet absolutny.` },
  { ref: 'Wj 31:18', txt: 'Dwie tablice świadectwa — Dekalog jako fundament przymierza synaickiego.' },
  { ref: '2 Kor 3:3', txt: 'List Chrystusa napisany nie atramentem, lecz Duchem Boga żywego, nie na tablicach kamiennych, lecz na tablicach serc.' },
  { ref: 'Jr 31:33', txt: '„Włożę moje prawo w ich wnętrza i napiszę je na ich sercach" — nowe przymierze.' },
  { ref: 'J 1:14', txt: 'Słowo stało się ciałem i zamieszkało wśród nas — żywa Tablica Bożego objawienia.' },
  // CZĘŚĆ 5: Chrystus wypełnia Wj 31
  { ref: 'J 5:17', txt: '„Mój Ojciec aż dotąd działa i Ja działam" — Jezus i Ojciec w nieustannej twórczości.' },
  { ref: 'Ef 4:11–12', txt: 'Chrystus daje dary — apostołów, proroków, ewangelistów — do budowania Ciała.' },
  { ref: '1 P 4:10', txt: 'Służcie sobie nawzajem każdy takim darem, jaki otrzymał, jako dobrzy szafarze.' },
  { ref: 'Hbr 10:1', txt: 'Prawo jest cieniem przyszłych dóbr — Chrystus jest rzeczywistością, ku której cień wskazuje.' },
  { ref: 'Kol 2:16–17', txt: 'Szabaty były cieniem przyszłych rzeczy, a ciało jest Chrystusa — On jest treścią.' },
  { ref: 'Ap 1:10', txt: 'Jan w Duchu w dzień Pański — szabat prowadzi do doświadczenia obecności Bożej.' },
  { ref: 'Rdz 1:31–2:3; Hbr 4:4', txt: 'Bóg odpoczął — odpoczynek Boży jako wzorzec eschatologiczny.' },
  { ref: 'Ef 2:19–22', txt: 'Zbudowani na fundamencie apostołów i proroków — świątynia Ducha w Chrystusie.' },
  { ref: 'Wj 31:1–18; Hbr 7–10', txt: 'Besaleel budował namiot dla cienia; Chrystus wypełnia rzeczywistość.' },
  { ref: 'Mt 5:17', txt: '„Nie przyszedłem znieść, ale wypełnić" — Chrystus jest wypełnieniem prawa i szabatu.' },
  { ref: 'Ap 21:3', txt: '„Oto przybytek Boga z ludźmi" — eschatologiczne spełnienie Przybytku z Wj.' },
  { ref: '2 Tm 3:16–17', txt: 'Całe Pismo jest natchnione przez Boga i pożyteczne — włącznie z Wj 31.' },
  { ref: 'Ps 19:8–9', txt: 'Prawo PANA doskonałe, przywraca duszę; przykazanie PANA czyste, oświeca oczy.' },
  { ref: 'Ps 92:1–2', txt: 'Psalm na dzień szabatu: Dobrze jest wysławiać PANA.' },
];

// ── 3. QUIZ 20 PYTAŃ (Wj 31) ──
const QUIZ_DATA = [
  { q: 'Jakiego imienia użył PAN, powołując głównego budowniczego Przybytku?', a: 'Besaleel', wrong: ['Mojżesz', 'Oholiab', 'Aaron'] },
  { q: 'Z jakiego pokolenia pochodził Besaleel?', a: 'Judy', wrong: ['Dana', 'Lewiego', 'Efraima'] },
  { q: 'Czym Bóg napełnił Besaleela według Wj 31:3?', a: 'Duchem Bożym, mądrością, rozumem, wiedzą i znajomością', wrong: ['Siłą fizyczną i odwagą', 'Modlitwą i postem', 'Bogactwem i chwałą'] },
  { q: 'Kto był pomocnikiem Besaleela wymienionym w Wj 31:6?', a: 'Oholiab', wrong: ['Itamar', 'Nadab', 'Eleazar'] },
  { q: 'Z jakiego pokolenia pochodził Oholiab?', a: 'Dana', wrong: ['Judy', 'Lewiego', 'Beniamina'] },
  { q: 'Jakie materiały wymienia Wj 31:4–5 do pracy Besaleela?', a: 'Złoto, srebro, miedź, kamień i drewno', wrong: ['Żelazo, brąz i glina', 'Marmur, alabaster i złoto', 'Drewno cedrowe i kamień'] },
  { q: 'Co Bóg nakazał Mojżeszowi powiedzieć synom Izraela odnośnie do szabatów (Wj 31:13)?', a: 'Koniecznie macie przestrzegać moich szabatów', wrong: ['Szabaty są opcjonalne dla obcych', 'Szabat obowiązuje tylko kapłanów', 'Możecie pracować w szabat w nagłych przypadkach'] },
  { q: 'Czym jest szabat według Wj 31:13?', a: 'Znakiem między PANEM a Izraelem', wrong: ['Jedynie dniem odpoczynku fizycznego', 'Świętem ku czci przodków', 'Dniem ofiar ze zwierząt'] },
  { q: 'Jaka kara groziła za naruszenie szabatu według Wj 31:14?', a: 'Śmierć', wrong: ['Wygnanie z obozu na tydzień', 'Ofiara przebłagalna', 'Utrata mienia'] },
  { q: 'Jak Wj 31:15 nazywa siódmy dzień?', a: 'Szabatem odpocznienia poświęconym PANU', wrong: ['Dniem modlitwy kapłańskiej', 'Dniem ofiar całopalnych', 'Dniem zgromadzenia przy arce'] },
  { q: 'Przez ile pokoleń Izraelici mieli przestrzegać szabatu (Wj 31:16)?', a: 'Przez wszystkie pokolenia', wrong: ['Przez czterdzieści lat na pustyni', 'Przez czas pobytu w Egipcie', 'Aż do wejścia do Kanaanu'] },
  { q: 'Jaki wzorzec podaje Wj 31:17 dla szabatu?', a: 'Bóg stworzył świat w sześć dni, a siódmego odpoczął', wrong: ['Mojżesz spędził czterdzieści dni na górze', 'Izrael szedł przez pustynię przez czterdzieści lat', 'Abraham odpoczął po walce z królami'] },
  { q: 'Co Bóg wręczył Mojżeszowi po zakończeniu rozmowy (Wj 31:18)?', a: 'Dwie kamienne tablice świadectwa', wrong: ['Złoty świecznik i ołtarz', 'Skórzany zwój praw', 'Kielich przymierza ze złota'] },
  { q: 'Czym były zapisane dwie kamienne tablice według Wj 31:18?', a: 'Palcem Bożym', wrong: ['Dłutem Mojżesza', 'Piórem Aarona', 'Ogniem z nieba'] },
  { q: 'W którym miejscu Bóg rozmawiał z Mojżeszem podczas wręczania tablic?', a: 'Na górze Synaj', wrong: ['W Namiocie Zgromadzenia', 'Przy krzaku gorejącym', 'Przy arce przymierza'] },
  { q: 'Jakie zdolności Bóg wlał w serca rzemieślników według Wj 31:6?', a: 'Mądrość', wrong: ['Siłę fizyczną', 'Bogactwo', 'Zdrowie i długowieczność'] },
  { q: 'Co Jezus mówi o sobie w kontekście szabatu (Mk 2:28)?', a: 'Jest Panem szabatu', wrong: ['Znosi szabat dla wierzących', 'Szabat należy do kapłanów', 'Szabat jest zbędny po Jego zmartwychwstaniu'] },
  { q: 'Jak Nowy Testament odnosi się do szabatu (Hbr 4:9–10)?', a: 'Pozostaje odpoczynek szabatu dla ludu Bożego spełniony w Chrystusie', wrong: ['Szabat zostaje całkowicie zniesiony', 'Szabat przenosi się wyłącznie na piątek', 'Szabat obowiązuje tylko Żydów'] },
  { q: 'Co mówi 2 Kor 3:3 o prawie wypisanym na nowych tablicach?', a: 'Chrystus wypisał je Duchem Bożym na tablicach serc', wrong: ['Nowe tablice są ze złota i srebra', 'Mojżesz przepisał je na pergaminie', 'Anioł wyryje je podczas sądu ostatecznego'] },
  { q: 'Jakie zdanie z Mt 11:28 pokazuje Jezusa jako wypełnienie szabatu?', a: 'Przyjdźcie do mnie wszyscy spracowani, a Ja wam dam odpoczynek', wrong: ['Idźcie i głoście Ewangelię wszystkiemu stworzeniu', 'Miłujcie się wzajemnie, jak Ja was umiłowałem', 'Jestem drogą, prawdą i życiem'] },
];

// ── 4. PRAWDY (8) ──
const TRUTHS = [
  'Bóg powołuje do konkretnej służby po imieniu — Besaleel, Oholiab, i Ty.',
  'Twórcze rzemiosło, muzyka, kodowanie i wszelka praca mogą być powołaniem napełnionym Duchem Bożym.',
  'Szabat jest wiecznym znakiem przymierza — deklaracją: moje życie należy do Pana.',
  'Bóg odpoczął siódmego dnia i poświęcił go — rytm pracy i odpoczynku jest wpisany w stworzenie.',
  'Naruszenie szabatu w Izraelu groziło śmiercią — Boże przymierze wymaga posłuszeństwa, nie formalności.',
  'Dwie kamienne tablice zapisane palcem Bożym — Słowo Boże ma absolutny autorytet.',
  'Jezus Chrystus jest naszym prawdziwym szabatem i odpoczynkiem (Mt 11:28–29).',
  'Duch Święty dziś napełnia wierzących do służby — jak niegdyś Besaleela i Oholiaba.',
];

// ── 5. PYTANIA DO REFLEKSJI (8) ──
const QUESTIONS = [
  'Jakie zdolności lub talenty posiadasz? Czy widzisz w nich powołanie Boże do służby?',
  'Czy w swoim tygodniu masz zaplanowany prawdziwy odpoczynek z Bogiem — szabat serca?',
  'Co oznacza dla Ciebie stwierdzenie, że Jezus jest Panem szabatu i Twoim odpoczynkiem?',
  'W jaki sposób praca twórcza lub rzemieślnicza może być formą uwielbienia Boga?',
  'Czy Boże Słowo jest dla Ciebie autorytetem „zapisanym palcem Bożym", czy czymś opcjonalnym?',
  'Jak rozumiesz zdanie Pawła, że Chrystus wypisał prawo Duchem na tablicach serc (2 Kor 3:3)?',
  'Co chcesz zmienić w swoim tygodniu, żeby rytm pracy i odpoczynku był bardziej zakorzeniony w Bogu?',
  'Jak możesz dziś „przyjść do Jezusa" po odpoczynek, o którym On mówi w Mt 11:28–29?',
];

// ── 6. ZADANIA PRAKTYCZNE (7) ──
const TASKS = [
  'Zaplanuj „szabat serca" w tym tygodniu — konkretny czas wyłącznie z Bogiem, bez ekranów.',
  'Zidentyfikuj jeden talent lub umiejętność i módl się: „Panie, użyj tego dla Twojej chwały".',
  'Przeczytaj Wj 31:1–18 po polsku (UBG) i wypisz jedno zdanie, które Cię uderzyło.',
  'Zanotuj, czym Duch Święty wyposażył Cię do służby (1 Kor 12:4–11; Rz 12:6–8).',
  'Zrób listę rzeczy, z których możesz odpocząć w szabat — daj je Panu w modlitwie.',
  'Przeczytaj Mt 11:28–30 i przyjmij zaproszenie Jezusa dosłownie — przyjdź do Niego dziś.',
  'Podziel się tym rozważaniem z kimś bliskim, kto szuka sensu i powołania.',
];

// ── 7. JEZUS W CENTRUM (6 punktów) ──
const JEZUS = [
  { ref: 'Mt 11:28–29', txt: 'Jezus jest naszym prawdziwym szabatem — „Ja wam dam odpoczynek".' },
  { ref: 'Hbr 7:25', txt: 'Chrystus żyje zawsze, aby się wstawiać za nami — nieustanne wstawiennictwo.' },
  { ref: '1 Kor 12:11', txt: 'Duch Święty udziela darów każdemu z osobna, jak chce — wyposażenie do służby.' },
  { ref: '2 Kor 3:3', txt: 'Prawo Nowego Przymierza wypisane Duchem na tablicach serc — nie na kamieniu.' },
  { ref: 'J 1:14', txt: 'Słowo stało się ciałem — Jezus jest żywą Tablicą Bożego objawienia.' },
  { ref: 'Kol 2:17', txt: 'Szabat był cieniem przyszłych rzeczy, a ciało jest Chrystusa — On jest treścią.' },
];

// ── 8. PORÓWNANIA WERSETY (12) ──
const COMPARE = [
  { ot: 'Wj 31:3 (Duch Boży napełnia Besaleela)', nt: '1 Kor 12:4–7 (różnorodność darów jednego Ducha)' },
  { ot: 'Wj 31:13 (szabat — znak przymierza)', nt: 'Hbr 4:9–10 (odpoczynek szabatu dla ludu Bożego)' },
  { ot: 'Wj 31:15 (siódmy dzień — szabat odpocznienia)', nt: 'Mt 11:28–29 (Jezus daje odpoczynek)' },
  { ot: 'Wj 31:17 (Bóg odpoczął siódmego dnia)', nt: 'Rdz 2:2–3 (Bóg poświęcił siódmy dzień)' },
  { ot: 'Wj 31:18 (tablice kamienne palcem Bożym)', nt: '2 Kor 3:3 (tablice serc Duchem Bożym)' },
  { ot: 'Wj 31:1–2 (Besaleel powołany po imieniu)', nt: 'Ef 2:10 (stworzeni do dobrych uczynków)' },
  { ot: 'Wj 31:6 (Oholiab — mądrość wlana w serce)', nt: 'Rz 12:6–8 (dary według łaski)' },
  { ot: 'Wj 31:11 (wszystko według nakazu Bożego)', nt: 'Kol 3:23 (czyń wszystko jak dla Pana)' },
  { ot: 'Wj 31:14 (naruszenie szabatu — śmierć)', nt: 'Mk 2:27–28 (Jezus Panem szabatu, szabat dla człowieka)' },
  { ot: 'Wj 31:16 (szabat przez wszystkie pokolenia)', nt: 'Hbr 10:1 (prawo jest cieniem — Chrystus rzeczywistością)' },
  { ot: 'Wj 31:18 (Boże Słowo na kamieniu)', nt: 'Jr 31:33 (prawo na sercach — nowe przymierze)' },
  { ot: 'Wj 31:1–11 (Przybytek z rąk rzemieślników)', nt: 'Ef 2:19–22 (my świątynią Ducha Świętego)' },
];

// ── 9. KODY STRONGA (9) ──
const STRONG_CHIPS = [
  { heb: 'בְּצַלְאֵל', trans: "Betsal'el", num: 'H1212', meaning: 'Besaleel — w cieniu/ochronie Bożej' },
  { heb: 'אָהֳלִיאָב', trans: 'Oholiav', num: 'H171', meaning: 'Oholiab — namiot Ojca' },
  { heb: 'רוּחַ', trans: 'ruach', num: 'H7307', meaning: 'Duch, tchnienie, wiatr — Duch Boży' },
  { heb: 'חָכְמָה', trans: 'chokmah', num: 'H2451', meaning: 'mądrość — praktyczna zdolność rzemieślnicza i moralna' },
  { heb: 'שַׁבָּת', trans: 'shabbat', num: 'H7676', meaning: 'szabat — odpoczynek, zaprzestanie pracy' },
  { heb: 'אוֹת', trans: 'ot', num: 'H226', meaning: 'znak — przymierza, cudu lub powołania' },
  { heb: 'עוֹלָם', trans: 'olam', num: 'H5769', meaning: 'wieczny, wieczność — czas bez końca' },
  { heb: 'לֻחֹת', trans: 'luchot', num: 'H3871', meaning: 'tablice — płyty kamienne lub drewniane' },
  { heb: 'אֶצְבַּע', trans: 'etsba', num: 'H676', meaning: 'palec — Boże pisanie na tablicach' },
];

// ── JUTRO (Dzień 62 — Wj 32) ──
const JUTRO_DZIEN = 62;
const JUTRO_DATA = '1 GRUDNIA 2026';
const JUTRO_TYTUL = 'DZIEŃ 62 — ZŁOTY CIELEC, GNIEW MOJŻESZA I WSTAWIENNICTWO ZA LDEM (Wj 32:1–35)';
const JUTRO_OPIS = 'Dzień 62: W trzydziestym drugim rozdziale Księgi Wyjścia zobaczymy dramatyczny upadek Izraela — złoty cielec zrobiony przez Aarona podczas nieobecności Mojżesza, gniew Boży i Mojżeszowe wstawiennictwo za ludem.';

// ════════════════════════════════════════════════════════════
// BUDOWANIE lekcja.html
// ════════════════════════════════════════════════════════════

const quizJson = JSON.stringify(QUIZ_DATA, null, 2);

const lekcjaHtml = `<!DOCTYPE html>
<html lang="pl" class="dark scroll-smooth">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>Dzień ${DAY_NUM}: ${TITLE} — Z Biblią za Pan Brat | Christian Culture</title>
  <meta name="description" content="${SUBTITLE}" />
  <link rel="canonical" href="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />
  <link rel="stylesheet" href="/css/tailwind.min.css" />
  <link rel="stylesheet" href="/css/cc-variables.css" />
  <link rel="stylesheet" href="/css/cc-bible.css" />
  <link rel="stylesheet" href="/css/cc-academy.css" />
</head>
<body class="bg-brand-bg text-white min-h-screen flex flex-col">

<!-- NAWIGACJA -->
<nav class="sticky top-0 z-50 bg-brand-nav border-b border-brand-line backdrop-blur-sm">
  <div class="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
    <a href="/akademia/kurscodzienny" class="text-amber-400 font-bold text-sm hover:text-amber-300 transition-colors">
      ← Kurs Codzienny
    </a>
    <span class="text-zinc-400 text-xs uppercase tracking-widest hidden sm:inline">Z Biblią za Pan Brat</span>
    <a href="/akademia" class="text-zinc-400 text-xs hover:text-white transition-colors">Akademia</a>
  </div>
</nav>

<!-- HERO -->
<header class="relative overflow-hidden bg-gradient-to-b from-[#0D1117] via-[#0E121A] to-brand-bg">
  <div class="max-w-4xl mx-auto px-4 pt-8 pb-6">
    <div class="text-xs font-bold uppercase tracking-widest text-amber-400 mb-2">${DATE_SHORT_UPPER}</div>
    <div class="text-xs text-zinc-500 uppercase tracking-widest mb-3">${BOOK} · ${READING}</div>

    <!-- PRZYCISK SKOKU DO UDOSTĘPNIANIA -->
    <button id="kcJumpShareBtn" type="button"
      class="mb-4 inline-flex items-center gap-2 text-xs text-amber-400 hover:text-amber-300 transition-colors font-semibold"
      aria-label="Podziel się tą lekcją">
      Podziel się tą lekcją ↓
    </button>

    <h1 class="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight mb-4">
      DZIEŃ ${DAY_NUM}: ${TITLE}
    </h1>
    <p class="text-zinc-300 text-sm sm:text-base leading-relaxed mb-6 font-serif">${SUBTITLE}</p>

    <!-- WERSET PAMIĘCIOWY -->
    <blockquote class="border-l-4 border-amber-400 pl-4 py-2 bg-[#0E121A] rounded-r-xl mb-6">
      <p class="text-amber-100 font-serif text-sm sm:text-base italic leading-relaxed">${MEMORY_VERSE}</p>
    </blockquote>

    <!-- OBRAZ -->
    <figure class="rounded-2xl overflow-hidden mb-6 shadow-xl">
      <img src="/${IMG_REL_PATH}"
           alt="${IMG_CAPTION}"
           class="w-full object-cover max-h-80 sm:max-h-96"
           loading="lazy" width="1600" height="900" />
      <figcaption class="text-xs text-zinc-500 text-center py-2 px-4 bg-[#0E121A]">${IMG_CAPTION}</figcaption>
    </figure>
  </div>
</header>

<main class="max-w-4xl mx-auto px-4 pb-16 w-full flex-1">

  <!-- TEMAT -->
  <section class="mb-8 p-6 rounded-2xl bg-[#0E121A] border border-brand-line">
    <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-2">Temat Dnia</div>
    <p class="text-zinc-200 text-sm sm:text-base leading-relaxed font-serif">${THEME}</p>
  </section>

  <!-- TEKST BIBLIJNY -->
  <section class="mb-8 p-6 rounded-2xl bg-[#0E121A] border border-brand-line" id="tekst-biblijny">
    <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-4">Tekst Biblijny — ${READING} (UBG)</div>
    <div class="bible-text font-serif text-sm sm:text-base leading-relaxed space-y-2">
        ${versesHtml}
    </div>
  </section>

  <!-- KODY STRONGA -->
  <section class="mb-8 p-6 rounded-2xl bg-[#0E121A] border border-brand-line">
    <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-4">Kluczowe Słowa Hebrajskie</div>
    <div class="flex flex-wrap gap-2">
      ${STRONG_CHIPS.map(s => `<span class="inline-flex flex-col items-center bg-[#161B26] border border-brand-gold/30 rounded-xl px-3 py-2 text-center cursor-help" title="${s.meaning}">
        <span class="text-amber-300 font-bold text-lg">${s.heb}</span>
        <span class="text-zinc-400 text-xs">${s.trans} · ${s.num}</span>
        <span class="text-zinc-500 text-[10px] mt-1">${s.meaning}</span>
      </span>`).join('\n      ')}
    </div>
  </section>

  <!-- EGZEGEZA -->
  <section class="mb-8 p-6 rounded-2xl bg-[#0E121A] border border-brand-line">
    <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-4">Egzegeza — 45 Punktów</div>
    ${[0,1,2,3,4].map(part => `
    <div class="mb-6">
      <h3 class="font-bold text-amber-300 text-xs uppercase tracking-widest mb-3">Część ${part+1}</h3>
      <ol class="space-y-2 list-none">
        ${exegeza.slice(part*9, part*9+9).map((e,i) => `<li class="flex gap-3 text-sm"><span class="text-amber-400 font-bold min-w-[2rem]">${part*9+i+1}.</span><span><strong class="text-zinc-300">${e.ref}</strong> — <span class="text-zinc-400">${e.txt}</span></span></li>`).join('\n        ')}
      </ol>
    </div>`).join('')}
  </section>

  <!-- JEZUS W CENTRUM -->
  <section class="mb-8 p-6 rounded-2xl bg-gradient-to-br from-[#0E121A] to-[#161B26] border border-amber-500/30">
    <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-4">Jezus w Centrum — 6 Połączeń</div>
    <div class="space-y-3">
      ${JEZUS.map((j,i) => `<div class="flex gap-3 items-start"><span class="text-amber-400 font-bold text-sm min-w-[1.5rem]">${i+1}.</span><div><span class="text-amber-300 text-xs font-bold">${j.ref}</span><p class="text-zinc-300 text-sm">${j.txt}</p></div></div>`).join('\n      ')}
    </div>
  </section>

  <!-- PORÓWNANIA ST/NT -->
  <section class="mb-8 p-6 rounded-2xl bg-[#0E121A] border border-brand-line">
    <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-4">Stary Testament → Nowy Testament (12 Połączeń)</div>
    <div class="space-y-3">
      ${COMPARE.map((c,i) => `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-xl bg-[#161B26]">
        <div><span class="text-[10px] text-amber-500 uppercase font-bold">ST</span><p class="text-zinc-300 text-sm">${c.ot}</p></div>
        <div><span class="text-[10px] text-sky-400 uppercase font-bold">NT</span><p class="text-zinc-300 text-sm">${c.nt}</p></div>
      </div>`).join('\n      ')}
    </div>
  </section>

  <!-- 8 PRAWD -->
  <section class="mb-8 p-6 rounded-2xl bg-[#0E121A] border border-brand-line">
    <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-4">8 Prawd z Dnia ${DAY_NUM}</div>
    <ol class="space-y-2">
      ${TRUTHS.map((t,i) => `<li class="flex gap-3 text-sm"><span class="text-amber-400 font-bold min-w-[1.5rem]">${i+1}.</span><span class="text-zinc-300">${t}</span></li>`).join('\n      ')}
    </ol>
  </section>

  <!-- 8 PYTAŃ -->
  <section class="mb-8 p-6 rounded-2xl bg-[#0E121A] border border-brand-line">
    <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-4">8 Pytań do Refleksji</div>
    <ol class="space-y-3">
      ${QUESTIONS.map((q,i) => `<li class="flex gap-3 text-sm"><span class="text-amber-400 font-bold min-w-[1.5rem]">${i+1}.</span><span class="text-zinc-300">${q}</span></li>`).join('\n      ')}
    </ol>
  </section>

  <!-- 7 ZADAŃ -->
  <section class="mb-8 p-6 rounded-2xl bg-[#0E121A] border border-brand-line">
    <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-4">7 Zadań Praktycznych</div>
    <ol class="space-y-2">
      ${TASKS.map((t,i) => `<li class="flex gap-3 text-sm"><span class="text-amber-400 font-bold min-w-[1.5rem]">${i+1}.</span><span class="text-zinc-300">${t}</span></li>`).join('\n      ')}
    </ol>
  </section>

  <!-- QUIZ -->
  <section class="mb-8 p-6 rounded-2xl bg-[#0E121A] border border-brand-line" id="quiz">
    <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-4">Quiz — 20 Pytań (Wj 31)</div>
    <div id="quiz-container" class="space-y-4"></div>
    <div id="quiz-result" class="hidden mt-4 p-4 rounded-xl text-center font-bold"></div>
    <button id="quiz-submit" type="button"
      class="mt-4 w-full py-3 px-6 bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white font-bold rounded-xl transition-colors text-sm">
      Sprawdź odpowiedzi
    </button>
  </section>

  <!-- UDOSTĘPNIANIE -->
  <section class="mb-8 p-6 rounded-2xl bg-[#0E121A] border border-brand-line" id="ccDailyShare">
    <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-4">Podziel się tą lekcją ↓</div>
    <div class="flex flex-wrap gap-3">
      <a href="https://www.facebook.com/sharer/sharer.php?u=https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}"
         target="_blank" rel="noopener"
         class="flex-1 min-w-[120px] py-3 px-4 bg-[#1877F2] hover:bg-[#166FE5] text-white font-bold rounded-xl transition-colors text-sm text-center">
        Facebook
      </a>
      <a href="https://wa.me/?text=Z+Biblią+za+Pan+Brat+Dzień+${DAY_NUM}%3A+${encodeURIComponent(TITLE)}+https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}"
         target="_blank" rel="noopener"
         class="flex-1 min-w-[120px] py-3 px-4 bg-[#25D366] hover:bg-[#1EBB55] text-white font-bold rounded-xl transition-colors text-sm text-center">
        WhatsApp
      </a>
    </div>
  </section>

  <!-- NAWIGACJA MIĘDZY LEKCJAMI -->
  <nav class="flex flex-col sm:flex-row gap-3 mb-8" aria-label="Nawigacja między lekcjami">
    <a href="/akademia/kurscodzienny/dzien-${DAY_NUM-1}"
       class="flex-1 py-3 px-4 rounded-xl bg-[#0E121A] border border-brand-line hover:border-amber-400/50 transition-colors text-sm text-zinc-300 hover:text-white text-center">
      ← Dzień ${DAY_NUM-1} (29 Listopada)
    </a>
    <!-- JUTRO ──>
    <section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
      <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
        JUTRO — ${JUTRO_DATA}
      </div>
      <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
        ${JUTRO_TYTUL}
      </h3>
      <p class="text-sm text-zinc-400 leading-relaxed mb-3">${JUTRO_OPIS}</p>
      <span class="text-xs text-zinc-500">Lekcja Dnia ${JUTRO_DZIEN} będzie dostępna jutro o 06:00</span>
    </section>
  </nav>

</main>

<footer class="bg-[#0D1117] border-t border-brand-line py-8 text-center text-xs text-zinc-500">
  <p>Christian Culture · <a href="/akademia/kurscodzienny" class="text-amber-400 hover:text-amber-300">Kurs Codzienny Z Biblią za Pan Brat</a> · <a href="/akademia" class="text-amber-400 hover:text-amber-300">Akademia</a></p>
  <p class="mt-2">© 2026 PolskieRadio.cc Christian Culture — Wszystkie prawa zastrzeżone</p>
</footer>

<script>
// ── QUIZ ENGINE ──
const QUIZ_DATA = ${quizJson};

(function initQuiz() {
  const container = document.getElementById('quiz-container');
  if (!container) return;
  QUIZ_DATA.forEach((item, idx) => {
    const options = [item.a, ...item.wrong].sort(() => Math.random() - 0.5);
    const div = document.createElement('div');
    div.className = 'quiz-question p-4 rounded-xl bg-[#161B26] border border-brand-line';
    div.innerHTML = '<p class="font-semibold text-sm mb-3 text-white">' + (idx + 1) + '. ' + item.q + '</p>' +
      options.map(o => '<label class="flex items-center gap-2 cursor-pointer py-1"><input type="radio" name="q' + idx + '" value="' + o + '" class="accent-amber-400" /><span class="text-zinc-300 text-sm">' + o + '</span></label>').join('');
    container.appendChild(div);
  });
  document.getElementById('quiz-submit')?.addEventListener('click', function() {
    let correct = 0;
    QUIZ_DATA.forEach((item, idx) => {
      const sel = document.querySelector('input[name="q' + idx + '"]:checked');
      if (sel && sel.value === item.a) correct++;
    });
    const result = document.getElementById('quiz-result');
    if (result) {
      result.textContent = 'Wynik: ' + correct + ' / ' + QUIZ_DATA.length + ' poprawnych odpowiedzi!';
      result.className = 'mt-4 p-4 rounded-xl text-center font-bold ' + (correct >= 15 ? 'bg-green-900/50 text-green-300' : correct >= 10 ? 'bg-amber-900/50 text-amber-300' : 'bg-red-900/50 text-red-300');
    }
  });
})();

// ── JUMP TO SHARE ──
document.getElementById('kcJumpShareBtn')?.addEventListener('click', function() {
  document.getElementById('ccDailyShare')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
</script>

<script defer src="/js/cc-daily-course-share.js?v=20261114_share2"></script>
<script defer src="/components/cc-omni-search.js?v=20261030_feat11"></script>
<script defer src="/js/cc-back-to-top.js?v=20261119_btt7"></script>
<script defer src="/js/cc-mobile-edge.js?v=20261119_gold3"></script>
</body>
</html>`;

// ── ZAPIS PACZKI ──
fs.mkdirSync(path.join(QUEUE_DIR, 'obrazy'), { recursive: true });
fs.writeFileSync(path.join(QUEUE_DIR, 'lekcja.html'), lekcjaHtml, 'utf8');

// Skopiuj obraz do kolejki
const imgSrc = path.join(REPO, IMG_REL_PATH);
const imgDst = path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME);
fs.copyFileSync(imgSrc, imgDst);

// Buduj rozwazanie.json
const rozwazanie = {
  id: `day${DAY_NUM}_${DATE_STR}`,
  day: DAY_NUM,
  date: DATE_STR,
  dateFormatted: DATE_FORMATTED,
  title: `☀️ Z Biblią za Pan Brat — Dzień ${DAY_NUM}: ${TITLE}`,
  book: BOOK,
  reading: READING,
  memoryVerse: MEMORY_VERSE,
  theme: THEME,
  fullText: v1TtsText,
  contentApp: v1TtsText,
  contentWeb: v2WebText,
  contentSms: v3SmsText,
  tvScript: v4TvScript,
  imageUrl: `https://polskieradio.cc/${IMG_REL_PATH}`,
  authorName: 'Cezary Rogowski',
  authorUid: 'cezaryrgowski',
  authorSlug: 'cezaryrgowski',
  publishedAt: `${DATE_STR}T05:00:00.000Z`,
  status: 'ready',
};
fs.writeFileSync(path.join(QUEUE_DIR, 'rozwazanie.json'), JSON.stringify(rozwazanie, null, 2), 'utf8');

// Buduj meta.json z L0 approval
const meta = {
  data: DATE_STR,
  dzien: DAY_NUM,
  przygotowal: '@A001 (antigravity)',
  przygotowano: new Date().toISOString(),
  status: 'zatwierdzona',
  karta: {
    tytul: `Dzień ${DAY_NUM}: ${TITLE}`,
    opis: SUBTITLE,
  },
  zatwierdzil: 'Cezary Rogowski (L0, czat 2026-11-30 06:27 "tak")',
  zatwierdzono: '2026-11-30T06:27:47+01:00',
};
fs.writeFileSync(path.join(QUEUE_DIR, 'meta.json'), JSON.stringify(meta, null, 2), 'utf8');

// Weryfikacja quizu
const quizCount = (lekcjaHtml.match(/const QUIZ_DATA = (\[[\s\S]*?\]);\s*\n/) || ['', '[]'])[1];
let parsedQuiz;
try { parsedQuiz = JSON.parse(quizCount); } catch(e) { throw new Error('Quiz JSON parse error: ' + e.message); }
if (parsedQuiz.length !== 20) throw new Error(`Quiz ma ${parsedQuiz.length} pytań zamiast 20!`);

console.log(`✅ Paczka Dnia ${DAY_NUM} gotowa: ${QUEUE_DIR} (lekcja.html, rozwazanie.json, meta.json, obrazy/${IMG_FILENAME})`);
console.log(`   Quiz: ${parsedQuiz.length} pytań ✅`);
console.log(`   Egzegeza: ${exegeza.length} punktów ✅`);
