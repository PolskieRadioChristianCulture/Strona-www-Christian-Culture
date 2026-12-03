import fs from 'node:fs';
import path from 'node:path';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  Header,
  Footer,
  PageNumber,
} from 'docx';

const REPO = 'C:/Users/czark/Christian_Culture_Projekty/polskieradio.cc';
const DAY_NUM = 64;
const DATE_STR = '2026-12-03';
const DATE_FORMATTED = '3 GRUDNIA 2026 R. (CZWARTEK)';
const DATE_SHORT_UPPER = '3 GRUDNIA 2026 • CZWARTEK';
const BOOK = 'KSIĘGA WYJŚCIA';
const READING = 'Wj 34:1–35';
const TITLE = 'NOWE TABLICE I IMIĘ PANA: „BÓG MIŁOSIERNY I LITOŚCIWY”';
const SUBTITLE =
  'Mojżesz wyciosuje dwie nowe kamienne tablice i wstępuje o poranku na górę Synaj; PAN zstępuje w obłoku, ogłasza swoje imię pełne miłosierdzia, łaski i sprawiedliwości, odnawia przymierze, a po czterdziestu dniach skóra twarzy Mojżesza lśni Bożą chwałą (Wj 34:1–35)';

const EXO34_PATH = path.join(REPO, 'data/bible/ubg-2025/EXO-034.json');
const exo34Data = JSON.parse(fs.readFileSync(EXO34_PATH, 'utf8'));
const verses = exo34Data.verses;
if (verses.length !== 35) {
  throw new Error(`EXO-034: oczekiwano 35 wersetów, znaleziono ${verses.length}`);
}

const vt = (n) => verses.find((v) => v.number === n).text.trim();

const MEMORY_VERSE_QUOTE = vt(6).replace(/;$/, '.');
const MEMORY_REF = 'Księga Wyjścia 34:6 (UBG)';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;

const THEME =
  'Trzydziesty czwarty rozdział Księgi Wyjścia ukazuje serce Boga, który po ludzkim upadku daje drugą szansę i odnawia przymierze. Na rozkaz PANA Mojżesz wyciosuje dwie nowe kamienne tablice i wchodzi samotnie o poranku na górę Synaj (Wj 34:1–4). Tam Bóg zstępuje w obłoku i wypowiada swoje imię: „PAN, PAN, Bóg miłosierny i litościwy, nieskory do gniewu, a bogaty w miłosierdzie i prawdę” — przebaczający grzech, a jednocześnie nieusprawiedliwiający winnego (Wj 34:5–7). Mojżesz pada na twarz i prosi o przebaczenie oraz o to, by Bóg szedł pośród ludu i wziął go za dziedzictwo (Wj 34:8–9). PAN ustanawia przymierze na nowo, wzywa do wyłącznej wierności bez bałwochwalstwa i przypomina rytm świąt, pierworodnych oraz szabatu (Wj 34:10–26). Po czterdziestu dniach postu i rozmowy z Bogiem Mojżesz schodzi z nowymi tablicami, a skóra jego twarzy lśni Bożym światłem (Wj 34:27–35). W Chrystusie to objawienie osiąga pełnię: Słowo jest pełne łaski i prawdy (J 1:14, 17), na krzyżu spotyka się miłosierdzie ze sprawiedliwością (Rz 3:25–26), a w Nowym Przymierzu z odsłoniętą twarzą odbijamy chwałę Pana (2 Kor 3:18).';

const IMG_FILENAME = 'kc_day_64_nowe_tablice_imie_pana.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION =
  'Ilustracja biblijna Christian Culture Academy (2026) — Mojżesz na górze Synaj z dwiema nowymi tablicami przed obłokiem Bożej chwały. Wj 34:1–35';
const QUEUE_DIR = path.join(REPO, `kolejka-publikacji/kurs-codzienny/${DATE_STR}`);

const repoImgPath = path.join(REPO, IMG_REL_PATH);
if (!fs.existsSync(repoImgPath)) {
  throw new Error(`Brak grafiki Dnia 64: ${repoImgPath}`);
}

function buildVersesParagraphsHtml() {
  const sections = [
    {
      heading:
        'KSIĘGA WYJŚCIA 34:1–4 — Rozkaz wyciosania nowych tablic i samotne wejście na Synaj',
      from: 1,
      to: 4,
      extraClass: 'mb-4 pb-2 border-b border-brand-border/40',
    },
    {
      heading:
        'KSIĘGA WYJŚCIA 34:5–9 — PAN ogłasza swoje imię: „Bóg miłosierny i litościwy” i modlitwa Mojżesza',
      from: 5,
      to: 9,
      extraClass: 'my-6 pt-4 pb-2 border-b border-brand-border/40',
    },
    {
      heading:
        'KSIĘGA WYJŚCIA 34:10–26 — Odnowienie przymierza, zakaz bałwochwalstwa, szabat i święta PANA',
      from: 10,
      to: 26,
      extraClass: 'my-6 pt-4 pb-2 border-b border-brand-border/40',
    },
    {
      heading:
        'KSIĘGA WYJŚCIA 34:27–35 — Czterdzieści dni na górze, nowe tablice i lśniąca twarz Mojżesza',
      from: 27,
      to: 35,
      extraClass: 'my-6 pt-4 pb-2 border-b border-brand-border/40',
    },
  ];

  return sections
    .map((sec) => {
      const header = `<div class="${sec.extraClass}"><h3 class="font-bold text-amber-300 text-sm">${sec.heading}</h3></div>`;
      const ps = verses
        .filter((v) => v.number >= sec.from && v.number <= sec.to)
        .map(
          (v) =>
            `<p><span class="verse-num">34:${v.number}</span> ${v.text}</p>`
        )
        .join('\n        ');
      return `${header}\n        ${ps}`;
    })
    .join('\n        ');
}

function buildVersesDocxText() {
  return verses.map((v) => `${v.number}. ${v.text}`).join('\n');
}

// ── 1. PAKIET 5 WERSJI ROZWAŻAŃ (Standard Antigravity) ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Sześćdziesiąty Czwarty

**Czy wiesz, że Bóg potrafi podnieść Cię po najcięższym upadku i napisać na nowo to, co wydawało się rozbite na kawałki — nie dlatego, że lekceważy grzech, ale dlatego, że Jego imię to miłosierdzie i prawda?**

Zatrzymaj się w ten czwartkowy poranek, trzeciego grudnia dwa tysiące dwudziestego szóstego roku. Pomyśl przez chwilę o miejscach w swoim sercu, w których coś pękło: o złamanych postanowieniach, słowach wypowiedzianych w gniewie czy powracających porażkach. Często boimy się wtedy wrócić przed Boże oblicze, jakby po rozbitych tablicach nie było już powrotu. Tato, dlaczego tak łatwo zapominamy, jaki naprawdę jesteś, gdy przechodzisz obok nas i ogłaszamy światu Twoje imię?

W trzydziestym czwartym rozdziale Księgi Wyjścia rozgrywa się wielkie pojednanie po grzechu złotego cielca. Bóg mówi do Mojżesza: wyciosaj sobie dwie kamienne tablice, podobne do pierwszych, a Ja napiszę na nich słowa, które były na pierwszych tablicach, które stłukłeś. Rankiem Mojżesz wchodzi sam na górę Synaj, a Pan zstępuje w obłoku i ogłasza swoje imię: Pan, Pan, Bóg miłosierny i litościwy, nieskory do gniewu, a bogaty w miłosierdzie i prawdę, zachowujący miłosierdzie nad tysiącami, przebaczający nieprawość, przestępstwo i grzech, lecz nieusprawiedliwiający winnego. Mojżesz spiesznie pochyla się do ziemi, oddaje pokłon i prosi, by Pan szedł pośród ludu, wybaczył grzech i wziął Izraela za swoje dziedzictwo. Bóg odnawia przymierze, przestrzega przed kompromisem z obcymi bożkami, przypomina o świętach, pierworodnych i o odpoczynku siódmego dnia nawet w czasie orania i żniwa. Po czterdziestu dniach i czterdziestu nocach z Panem Mojżesz schodzi z nowymi tablicami, nie wiedząc, że skóra jego twarzy lśni od rozmowy z Bogiem, dlatego w rozmowie z ludem zakłada zasłonę, którą zdejmuje, gdy znów staje przed Panem.

Psychologia prawdziwej przemiany i zdrowego sumienia potwierdza, że człowieka nie naprawia bezduszny wstyd ani udawanie bezbłędności, lecz spotkanie z miłością, która nazywa zło po imieniu, a jednocześnie przebacza i otwiera nową drogę.

Prawda Królestwa uderza z wyzwalającą mocą: imię Boga ogłoszone na górze Synaj zajaśniało w całej pełni w Jezusie Chrystusie! To On przyszedł jako Słowo pełne łaski i prawdy, na krzyżu wziął na siebie winę, której święty Bóg nie może zlekceważyć, i pogodził doskonałą sprawiedliwość z nieskończonym miłosierdziem. W Nim Bóg nie wypisuje już przymierza wyłącznie na zimnym kamieniu, lecz Duchem Świętym na naszych sercach, a zdejmując zasłonę lęku, przemienia nas w swój obraz z chwały w chwałę.

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Wtedy przechodził PAN przed nim i wołał: PAN, PAN, Bóg miłosierny i litościwy, nieskory do gniewu, a bogaty w miłosierdzie i prawdę.” (Księga Wyjścia, rozdział trzydziesty czwarty, werset szósty, UBG)

Zadanie Taktyczne:
Na swoim czwartkowym posterunku wejdź dziś rano w ciszę przed Bogiem bez zasłony udawania i wyznaj Mu to, co w Twoim życiu zostało rozbite jak pierwsze tablice. Nie uciekaj od Jego świętości w poczucie winy, lecz wyznaj z wiarą: Panie Jezu, Ty jesteś Bogiem miłosiernym i litościwym, pełnym łaski i prawdy, który na krzyżu odkupił moją winę i odnawia ze mną przymierze. Pozwól, aby dzisiejsza rozmowa ze Stwórcą zostawiła na Twojej twarzy i w Twoich słowach odblask Jego pokoju dla innych.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Ojcze w niebie, dziękuję Ci za trzydziesty czwarty rozdział Księgi Wyjścia — za dwie nowe kamienne tablice, za cierpliwe odnowienie przymierza i za Twoje imię pełne miłosierdzia, litości, łaski i prawdy. Przepraszam Cię za chwile, w których zamykałem przed Tobą serce przez wstyd albo szukałem bożków w świecie zamiast ufać wyłącznie Tobie. Panie Jezu Chryste, Ty na krzyżu połączyłeś sprawiedliwość i przebaczenie, a przez swojego Ducha wypisujesz Boże przykazania w naszych sercach. Zdejmij dziś z moich oczu wszelką zasłonę, prowadź mnie w ten czwartek i spraw, by w moim życiu jaśniała Twoja łaska i prawda. Tobie chwała na wieki. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Zbuduj dziś swoje życie według wiernego wzoru Pisma Świętego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się światłem Ewangelii z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech Pan zastępów objawi Ci dziś w ten czwartek bogactwo swego miłosierdzia i prawdy; niech odnowi w Tobie czyste serce, strzeże Cię od wszelkiego bożka i sprawi, że spotkanie z Jezusem Chrystusem rozpromieni Twój dzień Jego pokojem. Dobrego dnia! Podaj dalej.`;

if (/[0-9]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARD_PRODUKCYJNY: Wersja 1 TTS zawiera cyfry arabskie!');
}
if (/\b[IVXLCDM]+\b/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARD_PRODUKCYJNY: Wersja 1 TTS zawiera cyfry rzymskie!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 64 (3 grudnia 2026 r., Czwartek)
📖 Księga Wyjścia 34:1–35: Nowe Tablice i Imię PANA: „Bóg Miłosierny i Litościwy”

Czy wiesz, jak Bóg przedstawia samego siebie człowiekowi zaraz po złamaniu przymierza i na czym polega tajemnica lśniącej twarzy Mojżesza?

W 64. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) otwieramy 34. rozdział Księgi Wyjścia (Wj 34:1–35: https://polskieradio.cc/mojabiblia?book=EXO&chapter=34). Po rozbiciu pierwszych tablic Bóg każe Mojżeszowi wyciosać dwie nowe kamienne tablice i wejść rankiem na górę Synaj (Wj 34:1–4). PAN zstępuje w obłoku i ogłasza swoje imię: „PAN, PAN, Bóg miłosierny i litościwy, nieskory do gniewu, a bogaty w miłosierdzie i prawdę” — przebaczający grzech, lecz nieusprawiedliwiający winnego (Wj 34:5–7). Mojżesz oddaje pokłon, prosi o przebaczenie i przyjęcie ludu za dziedzictwo (Wj 34:8–9), a Bóg odnawia przymierze, ostrzegając przed bałwochwalstwem i przypominając szabat oraz trzy święta pielgrzymie (Wj 34:10–26). Po 40 dniach na górze Mojżesz wraca z tablicami świadectwa, a skóra jego twarzy lśni chwałą rozmowy z Bogiem (Wj 34:27–35). Wybieraj dzisiaj świadomie: zdejmij przed Jezusem zasłonę lęku i przyjmij łaskę oraz prawdę Nowego Przymierza (J 1:17; 2 Kor 3:18)!

Jezus mówi dziś do Ciebie:
• „Wtedy przechodził PAN przed nim i wołał: PAN, PAN, Bóg miłosierny i litościwy, nieskory do gniewu, a bogaty w miłosierdzie i prawdę;” (Wj 34:6, UBG)
• „Prawo bowiem zostało nadane przez Mojżesza, lecz łaska i prawda przyszły przez Jezusa Chrystusa.” (J 1:17, UBG)

Zadanie Taktyczne:
• Czytaj: Wj 34:1–35 oraz J 1:14–18 i 2 Kor 3:7–18.
• Wierz: W Jezusie Chrystusie Boże miłosierdzie i sprawiedliwość spotkały się na krzyżu, aby odnowić Twoje przymierze z Ojcem.
• Działaj: Przyjdź dziś rano przed oblicze Boga bez zasłony, wyznaj to, co wymaga naprawy, i okaż komuś w swoim otoczeniu cierpliwe miłosierdzie.

Studiuj pełny tekst UBG, 9 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-64

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 64 (Wj 34:6): „PAN, PAN, Bóg miłosierny i litościwy, nieskory do gniewu, a bogaty w miłosierdzie i prawdę.” W Chrystusie łaska i prawda odnawiają przymierze (J 1:17)! polskieradio.cc/akademia/kurscodzienny/dzien-64`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi monumentalna scena świtu na górze Synaj: Mojżesz klęczący na skalnej półce z dwiema nowymi, czystymi tablicami kamiennymi, nad nim świetlisty obłok chwały Pańskiej opromieniający jego twarz ciepłym światłem. Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 64: NOWE TABLICE I IMIĘ PANA: „BÓG MIŁOSIERNY I LITOŚCIWY” (WJ 34:1–35)”.

[INTRO: DRUGIE TABLICE PO UPADKU]
Noemi: Dzień dobry w czwartkowy poranek! Witamy serdecznie wszystkich widzów Christian Culture TV w sześćdziesiątym czwartym dniu naszego kursu „Z Biblią za Pan Brat”! Wczoraj razem z Mojżeszem prosiliśmy w trzydziestym trzecim rozdziale Księgi Wyjścia: „Ukaż mi, proszę, twoją chwałę”, a Bóg zapowiedział, że wypowie przed nim swoje imię. Dziś w trzydziestym czwartym rozdziale słyszymy spełnienie tej obietnicy!
Sara: Witaj Noemi, witamy każdego z Was! Zaczyna się od słów pełnych nadziei: „Wyciosaj sobie dwie kamienne tablice, podobne do pierwszych, a napiszę na tych tablicach słowa, które były na pierwszych tablicach, które stłukłeś”. Bóg nie przekreśla ludu po grzechu złotego cielca, lecz zaprasza Mojżesza rankiem na górę Synaj, by odnowić przymierze!

[ANALIZA PROBLEMOWA: IMIĘ PANA I LŚNIĄCA TWARZ]
Noemi: Spójrzmy na piąty, szósty i siódmy werset! PAN zstępuje w obłoku i woła: „PAN, PAN, Bóg miłosierny i litościwy, nieskory do gniewu, a bogaty w miłosierdzie i prawdę; zachowujący miłosierdzie nad tysiącami, przebaczający nieprawość, przestępstwo i grzech, lecz nieusprawiedliwiający winnego”. To najważniejszy autoportret Boga w całym Starym Testamencie!
Sara: A Mojżesz natychmiast pada na ziemię, oddaje pokłon i prosi: „Niech Pan idzie, proszę, pośród nas... Wybacz nasze nieprawości i nasz grzech, a weź nas za dziedzictwo”. Bóg odpowiada odnowieniem przymierza, wzywa do zburzenia bożków oraz wierności w świętach i odpoczynku siódmego dnia nawet w czasie orania i żniwa!
Noemi: A po czterdziestu dniach i czterdziestu nocach bez chleba i wody Mojżesz zstępuje z tablicami świadectwa i nawet nie wie, że skóra jego twarzy lśni od rozmowy z Bogiem! Gdy rozmawia z ludem, zakłada zasłonę, ale zdejmuje ją za każdym razem, gdy wraca przed oblicze PANA!

[SŁOWO ROZKAZU: ŁASKA I PRAWDA W JEZUSIE CHRYSTUSIE]
Sara: I spójrzmy, jak to wszystko spotyka się w Nowym Testamencie! Ewangelista Jan pisze, że przez Mojżesza zostało nadane Prawo, lecz „łaska i prawda przyszły przez Jezusa Chrystusa” — dokładnie te dwa słowa z imienia PANA w szóstym wersecie! A apostoł Paweł w Liście do Rzymian wyjaśnia, że na krzyżu Bóg okazał się zarazem sprawiedliwy i usprawiedliwiający tego, kto wierzy w Jezusa!
Noemi: A w Drugim Liście do Koryntian apostoł Paweł przypomina zasłonę Mojżesza i ogłasza dobrą nowinę: w Chrystusie zasłona zostaje zdjęta! Kiedy patrzymy na Pana z odsłoniętą twarzą, Duch Święty przemienia nas z chwały w chwałę i wypisuje Boże prawo już nie na kamieniu, lecz na naszych sercach!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jak wejść w trzydziesty czwarty rozdział Księgi Wyjścia w ten czwartek?
• Czytaj: trzydziesty czwarty rozdział Księgi Wyjścia oraz trzeci rozdział Drugiego Listu do Koryntian.
• Wierz: Bóg jest miłosierny, litościwy i wierny przymierzu, a na krzyżu Chrystusa połączył łaskę ze sprawiedliwością.
• Działaj: przyjdź dziś przed Boga bez zasłony wstydu, oddaj Mu to, co zostało rozbite, i okaż komuś dziś cierpliwe miłosierdzie!

[MANIFEST: MODLITWA BOJOWA]
Sara: Pomódlmy się razem! Ojcze Niebieski, dziękujemy Ci za trzydziesty czwarty rozdział Księgi Wyjścia — za nowe tablice przymierza, za Twoje imię pełne miłosierdzia, cierpliwości i prawdy oraz za odnowienie po ludzkim upadku.
Noemi: Panie Jezu Chryste, Ty jesteś pełnią łaski i prawdy! Zdejmij z naszych serc wszelką zasłonę, wpisz swoje Słowo w nasze sumienia i spraw, aby spotkanie z Tobą w ten czwartek promieniowało pokojem na cały nasz dom. W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech miłosierdzie i wierność naszego Pana niosą Cię dziś przez każdą rozmowę i decyzję!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! Do zobaczenia jutro w trzydziestym piątym rozdziale Księgi Wyjścia!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: NOWE TABLICE, IMIĘ PANA I LŚNIĄCA TWARZ MOJŻESZA — TEOLOGIA KSIĘGI WYJŚCIA 34
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 3 grudnia 2026 r.

Trzydziesty czwarty rozdział Księgi Wyjścia (Wj 34:1–35) jest teologiczną kulminacją kryzysu pod górą Synaj. Po rozbiciu pierwszych tablic (Wj 32:19) oraz modlitwie Mojżesza o obecność i chwałę (Wj 33:12–23) Bóg nie porzuca wybranego ludu, lecz osobiście odnawia przymierze. Centralnym momentem rozdziału jest uroczysta proklamacja Bożego imienia w wersetach 6–7, która staje się podstawowym wyznaniem wiary Starego Testamentu o charakterze PANA.

1. Nowe tablice i teofania imienia PANA: miłosierdzie i sprawiedliwość (Wj 34:1–9)
> „Wtedy przechodził PAN przed nim i wołał: PAN, PAN, Bóg miłosierny i litościwy, nieskory do gniewu, a bogaty w miłosierdzie i prawdę;” — Księga Wyjścia 34:6 (UBG)

Rozkaz wyciosania dwóch nowych kamiennych tablic i samotnego wstąpienia o świcie na szczyt Synaju (Wj 34:1–4) przypomina, że inicjatywa pojednania należy do Boga, choć wymaga ludzkiego posłuszeństwa. W obłoku teofanii PAN ogłasza tzw. trzynaście przymiotów: jest *rachum* (רַחוּם, Strong H7349 — miłosierny), *channun* (חַנּוּן, Strong H2587 — litościwy), *erekh appayim* (אֶרֶךְ אַפַּיִם, Strong H750/H639 — nieskory do gniewu) oraz bogaty w *chesed* (חֶסֶד, Strong H2617 — wierną miłość przymierza) i *emet* (אֱמֶת, Strong H571 — prawdę, stałość). Zarazem Bóg zaznacza, że choć przebacza nieprawość, przestępstwo i grzech, „nie usprawiedliwia winnego” (Wj 34:7) — miłosierdzie nigdy nie oznacza pobłażliwości wobec trwania w buncie. Na tę deklarację Mojżesz odpowiada pokłonem i wstawiennictwem za ludem twardego karku (Wj 34:8–9).

2. Odnowienie przymierza, wyłączność czci i rytm szabatu oraz świąt (Wj 34:10–26)
> „Nie będziesz oddawał pokłonu innemu bogu, bo PAN, którego imię jest Zazdrosny, jest Bogiem zazdrosnym;” — Księga Wyjścia 34:14 (UBG)

Ustanawiając przymierze (*berit*, בְּרִית, Strong H1285; Wj 34:10), Bóg wzywa Izraela do radykalnego oddzielenia od kultów kananejskich: zakazuje sojuszy i mieszanych małżeństw prowadzących do bałwochwalstwa oraz nakazuje zburzenie pogańskich ołtarzy i świętych gajów (Wj 34:11–17). Określenie Boga jako Zazdrosnego (*qanna*, קַנָּא, Strong H7067) nie oznacza małostkowej zawiści, lecz oblubieńczą wierność wyłącznej miłości przymierza. W tej samej sekcji powracają kluczowe znaki przynależności do PANA: Święto Przaśników, wykup pierworodnych, nakaz odpoczynku siódmego dnia nawet w najbardziej pracowitym czasie orania i żniwa (Wj 34:21) oraz trzy coroczne pielgrzymki połączone z obietnicą Bożej ochrony granic (Wj 34:22–26).

3. Czterdzieści dni z Bogiem, tablice przymierza i zasłona Mojżesza (Wj 34:27–35)
> „I gdy Mojżesz zstępował z góry Synaj – a miał Mojżesz w ręku dwie tablice świadectwa, gdy zstępował z góry – Mojżesz nie wiedział, że skóra jego twarzy lśniła, gdy PAN z nim rozmawiał.” — Księga Wyjścia 34:29 (UBG)

Po czterdziestu dniach i nocach postu na górze Synaj PAN zapisuje na tablicach słowa przymierza, Dziesięć Przykazań (Wj 34:27–28). Bliskość z żywym Bogiem pozostawia na Mojżeszu widzialny ślad: skóra jego twarzy „lśniła” lub „promieniała” (*qaran*, קָרַן, Strong H7160). Gdy Aaron i lud lękają się tego blasku, Mojżesz przekazuje im Boże słowa, a potem kładzie na twarz zasłonę (*masweh*, מַסְוֶה, Strong H4533; Wj 34:33–35), zdejmując ją jedynie wtedy, gdy staje bezpośrednio przed obliczem PANA.

4. Perspektywa Chrystocentryczna: Łaska, prawda i chwała bez zasłony
Nowy Testament odsłania w Księdze Wyjścia 34 fundament Ewangelii. Sformułowanie z prologu Jana o Słowie „pełnym łaski i prawdy” (J 1:14, 17) nawiązuje wprost do hebrajskiego *chesed we-emet* z Wj 34:6. Napięcie między Bożym przebaczeniem a nieusprawiedliwieniem winnego (Wj 34:7) zostaje rozwiązane na krzyżu Golgoty, gdzie Bóg okazuje się „sprawiedliwy i usprawiedliwiający tego, kto wierzy w Jezusa” (Rz 3:25–26). Natomiast apostoł Paweł w 2 Kor 3:7–18 zestawia lśniącą twarz i zasłonę Mojżesza z posługą Ducha Świętego: prawo wyryte na kamieniu ustępuje przymierzu wypisanemu w sercach (Jr 31:33; 2 Kor 3:3), a wierzący w Chrystusa z odsłoniętą twarzą odbijają Jego chwałę i są przemieniani w ten sam obraz.

📌 PODSUMOWANIE REDAKCYJNE CCN:
Księga Wyjścia 34:1–35 pokazuje, że Bóg nie kończy historii na rozbitych tablicach, lecz odnawia przymierze na podstawie własnego miłosierdzia, wierności i świętości. W Jezusie Chrystusie pełnia łaski i prawdy zdejmuje zasłonę między Bogiem a człowiekiem.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

// ── 2. QUIZ: 20 PYTAŃ Z WJ 34:1–35 (100% ZGODNE Z UBG-2025) ──
const quizItems = [
  {
    q: '1. Co PAN rozkazał Mojżeszowi wyciosać w Wj 34:1?',
    a: [
      'Nowy ołtarz z brązu',
      'Dwie kamienne tablice, podobne do pierwszych',
      'Złoty świecznik',
      'Skrzynię z drewna akacjowego',
    ],
    c: 1,
    note: 'Wj 34:1: „Wyciosaj sobie dwie kamienne tablice, podobne do pierwszych, a napiszę na tych tablicach słowa, które były na pierwszych tablicach, które stłukłeś.”',
  },
  {
    q: '2. Kiedy i gdzie Mojżesz miał wstąpić z nowymi tablicami (Wj 34:2)?',
    a: [
      'W południe na górę Nebo',
      'O północy do Namiotu Zgromadzenia',
      'Rankiem na górę Synaj',
      'Wieczorem nad brzeg Jordanu',
    ],
    c: 2,
    note: 'Wj 34:2: „A bądź gotów jutro rano i wstąp rankiem na górę Synaj; staniesz przede mną na szczycie tej góry.”',
  },
  {
    q: '3. Kto mógł towarzyszyć Mojżeszowi podczas wejścia na górę Synaj (Wj 34:3)?',
    a: [
      'Nikt — nawet owce i woły nie mogły się paść naprzeciwko tej góry',
      'Aaron i Jozue',
      'Siedemdziesięciu starszych Izraela',
      'Tylko lewici',
    ],
    c: 0,
    note: 'Wj 34:3: „Ale niech nikt nie wchodzi z tobą, niech nikt też nie będzie widziany na całej górze; również owce i woły niech się nie pasą naprzeciwko tej góry.”',
  },
  {
    q: '4. W czym zstąpił PAN, aby stanąć z Mojżeszem na górze Synaj (Wj 34:5)?',
    a: [
      'W trzęsieniu ziemi',
      'W wietrze ze wschodu',
      'W tęczy na niebie',
      'W obłoku',
    ],
    c: 3,
    note: 'Wj 34:5: „I PAN zstąpił w obłoku, stanął tam z nim, i wypowiedział imię PANA.”',
  },
  {
    q: '5. Jak PAN określił samego siebie w Wj 34:6?',
    a: [
      'PAN, PAN, Bóg miłosierny i litościwy, nieskory do gniewu, a bogaty w miłosierdzie i prawdę',
      'Bóg wojny i potęgi miecza',
      'Bóg daleki i nieznany',
      'Władca burzy i błyskawic',
    ],
    c: 0,
    note: 'Wj 34:6: „PAN, PAN, Bóg miłosierny i litościwy, nieskory do gniewu, a bogaty w miłosierdzie i prawdę”.',
  },
  {
    q: '6. Nad iloma pokoleniami według Wj 34:7 Bóg zachowuje miłosierdzie, a do którego pokolenia nawiedza nieprawość ojców?',
    a: [
      'Miłosierdzie nad stu, a nieprawość do drugiego',
      'Miłosierdzie nad tysiącami, a nieprawość do trzeciego i czwartego pokolenia',
      'Miłosierdzie nad dziesięcioma, a nieprawość do dziesiątego',
      'Miłosierdzie nad siedmioma, a nieprawość do siódmego',
    ],
    c: 1,
    note: 'Wj 34:7: „Zachowujący miłosierdzie nad tysiącami... nawiedzający nieprawość ojców na synach i na synach ich synów do trzeciego i czwartego pokolenia.”',
  },
  {
    q: '7. Jak Mojżesz zareagował bezpośrednio po usłyszeniu imienia PANA (Wj 34:8)?',
    a: [
      'Uciekł z góry',
      'Zawołał Aarona',
      'Spiesznie pochylił się do ziemi i oddał pokłon',
      'Zbudował ołtarz z dwunastu kamieni',
    ],
    c: 2,
    note: 'Wj 34:8: „Mojżesz więc spiesznie pochylił się do ziemi i oddał pokłon”.',
  },
  {
    q: '8. O co Mojżesz poprosił w swojej modlitwie z Wj 34:9?',
    a: [
      'Aby Pan dał mu inny naród',
      'Aby Pan wygubił wrogów na pustyni',
      'Aby Pan przeniósł obóz do Egiptu',
      'Aby Pan szedł pośród nich, wybaczył ich nieprawości i grzech oraz wziął ich za dziedzictwo',
    ],
    c: 3,
    note: 'Wj 34:9: „niech Pan idzie, proszę, pośród nas, bo ten lud jest twardego karku. Wybacz nasze nieprawości i nasz grzech, a weź nas za dziedzictwo.”',
  },
  {
    q: '9. Co Bóg zapowiedział w Wj 34:10, odpowiadając Mojżeszowi?',
    a: [
      'Że ustanowi przymierze i będzie czynił przed ludem niezwykłe cuda',
      'Że opóźni wejście do Kanaanu o sto lat',
      'Że nie odnowi przymierza',
      'Że cofnie obietnicę daną patriarchom',
    ],
    c: 0,
    note: 'Wj 34:10: „Oto ustanowię przymierze. Przed całym twoim ludem będę czynił cuda, jakie nie były dokonane na całej ziemi i w żadnym narodzie.”',
  },
  {
    q: '10. Przed czym ostrzega Wj 34:12–13 w odniesieniu do mieszkańców ziemi, do której wejdzie Izrael?',
    a: [
      'Przed handlem zbożem',
      'Przed zawieraniem przymierza z nimi; nakazuje zburzyć ich ołtarze, połamać bożki i wyrąbać święte gaje',
      'Przed nauką ich języka',
      'Przed budowaniem miast z kamienia',
    ],
    c: 1,
    note: 'Wj 34:12–13: „Strzeż się, abyś nie zawarł przymierza z obywatelami tej ziemi... Dlatego zburzycie ich ołtarze, połamiecie ich bożki i wyrąbiecie ich święte gaje.”',
  },
  {
    q: '11. Jakie imię Boga zostaje wymienione w Wj 34:14 jako uzasadnienie zakazu oddawania pokłonu innym bogom?',
    a: [
      'Sędzia',
      'Zastępy',
      'Zazdrosny',
      'Mocarz',
    ],
    c: 2,
    note: 'Wj 34:14: „Nie będziesz oddawał pokłonu innemu bogu, bo PAN, którego imię jest Zazdrosny, jest Bogiem zazdrosnym”.',
  },
  {
    q: '12. Czym według Wj 34:19–20 należało odkupić pierworodne oślę, a co należało zrobić z pierworodnymi synami?',
    a: [
      'Oślę i synów odkupywano miarą pszenicy',
      'Oślę składano w ofierze całopalnej',
      'Oślę oddawano kapłanowi bez wykupu',
      'Pierworodne oślę odkupywano owcą, a każdego pierworodnego syna należało odkupić',
    ],
    c: 3,
    note: 'Wj 34:20: „Ale pierworodne oślę odkupisz owcą... Odkupisz każdego pierworodnego z twych synów i nie pokażą się przede mną z pustymi rękami.”',
  },
  {
    q: '13. W jakich szczególnych porach roku Izrael miał bezwzględnie odpocząć siódmego dnia według Wj 34:21?',
    a: [
      'W czasie orania i w czasie żniwa',
      'Tylko w czasie zimy',
      'Jedynie w trakcie świąt pielgrzymich',
      'Wyłącznie przed bitwą',
    ],
    c: 0,
    note: 'Wj 34:21: „Sześć dni będziesz pracować, a siódmego dnia odpoczniesz; odpoczniesz w czasie orania i w czasie żniwa.”',
  },
  {
    q: '14. Ile razy do roku wszyscy mężczyźni Izraela mieli pokazać się przed obliczem Pana BOGA (Wj 34:22–23)?',
    a: [
      'Raz do roku',
      'Trzy razy do roku (Przaśniki, Tygodnie, Zbiory)',
      'Dwanaście razy do roku',
      'Raz na siedem lat',
    ],
    c: 1,
    note: 'Wj 34:22–23: Święto Przaśników, Święto Tygodni i Święto Zbiorów — „Trzy razy do roku wszyscy twoi mężczyźni pokażą się przed obliczem Pana BOGA”.',
  },
  {
    q: '15. Jaką ochronę ziemi obiecał Bóg na czas pielgrzymek do świątyni (Wj 34:24)?',
    a: [
      'Anioł zbuduje kamienny mur',
      'Ziemię otoczy ogień',
      'Nikt nie będzie pożądał ich ziemi, gdy trzy razy do roku pójdą przed oblicze PANA',
      'Wrogowie staną się sługami w świątyni',
    ],
    c: 2,
    note: 'Wj 34:24: „nikt nie będzie pożądał twojej ziemi, gdy trzy razy do roku pójdziesz, aby pokazać się przed obliczem PANA, twego Boga.”',
  },
  {
    q: '16. Co Bóg nakazał zapisać Mojżeszowi i jak długo Mojżesz przebywał z PANEM na górze (Wj 34:27–28)?',
    a: [
      'Siedem dni i siedem nocy',
      'Dwanaście dni bez snu',
      'Trzy dni w poście',
      'Czterdzieści dni i czterdzieści nocy, nie jedząc chleba i nie pijąc wody',
    ],
    c: 3,
    note: 'Wj 34:28: „I był tam z PANEM czterdzieści dni i czterdzieści nocy, nie jadł chleba i nie pił wody. I PAN napisał na tablicach słowa przymierza, dziesięć przykazań.”',
  },
  {
    q: '17. Czego Mojżesz nie wiedział, gdy zstępował z góry Synaj z dwiema tablicami świadectwa (Wj 34:29)?',
    a: [
      'Że skóra jego twarzy lśniła, gdy PAN z nim rozmawiał',
      'Że lud zbudował już Przybytek',
      'Że Jozue wrócił do obozu',
      'Że obóz przeniósł się nad Jordan',
    ],
    c: 0,
    note: 'Wj 34:29: „Mojżesz nie wiedział, że skóra jego twarzy lśniła, gdy PAN z nim rozmawiał.”',
  },
  {
    q: '18. Jak zareagowali Aaron i synowie Izraela, gdy zobaczyli lśniącą twarz Mojżesza (Wj 34:30–31)?',
    a: [
      'Zaśpiewali pieśń chwały',
      'Bali się zbliżyć do niego, ale Mojżesz zawołał ich i rozmawiał z nimi',
      'Natychmiast wyruszyli w drogę',
      'Poprosili o nowe tablice',
    ],
    c: 1,
    note: 'Wj 34:30–31: „bali się zbliżyć do niego. Ale Mojżesz zawołał ich i Aaron oraz wszyscy przywódcy zgromadzenia Izraela wrócili do niego.”',
  },
  {
    q: '19. Co Mojżesz kładł na swoją twarz, gdy rozmawiał z ludem po zejściu z góry (Wj 34:33, 35)?',
    a: [
      'Złotą koronę',
      'Gałązkę oliwną',
      'Zasłonę',
      'Biały turban kapłański',
    ],
    c: 2,
    note: 'Wj 34:33: „A póki Mojżesz z nimi rozmawiał, miał na swojej twarzy zasłonę”.',
  },
  {
    q: '20. Kiedy Mojżesz zdejmował zasłonę ze swojej twarzy (Wj 34:34)?',
    a: [
      'Gdy szedł spać w swoim namiocie',
      'Gdy składał ofiarę całopalną',
      'Gdy przemawiał do starszych Izraela',
      'Gdy wchodził przed oblicze PANA, aby z Nim rozmawiać',
    ],
    c: 3,
    note: 'Wj 34:34: „Ale gdy Mojżesz wchodził przed oblicze PANA, aby z nim rozmawiać, zdejmował zasłonę, póki nie wyszedł.”',
  },
];

// ── 3. PEŁNA LEKCJA WG WYTYCZNYCH GPT (12 SEKCJI, 45 PUNKTÓW EGZEGETYCZNYCH) ──
const lessonDocxText = `BIBLIJNA AKADEMIA | Z BIBLIĄ ZA PAN BRAT — DZIEŃ ${DAY_NUM}
66 KSIĄG • 66 MIESIĘCY • CODZIENNA PODRÓŻ PRZEZ PISMO ŚWIĘTE
${BOOK} • MIESIĄC 3 • ${DATE_FORMATTED}
Czytanie dnia: ${READING}
Tytuł: ${TITLE}
Podtytuł: ${SUBTITLE}
Tekst pamięciowy: ${MEMORY_VERSE}
Myśl przewodnia: ${THEME}

ZANIM OTWORZYSZ BIBLIĘ
Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie 66 ksiąg Biblii — miesiąc po miesiącu, księga po księdze, każdego dnia jeden fragment Pisma Świętego.

Dziś jest Dzień 64: Księga Wyjścia, Wj 34:1–35. Wczoraj, w trzydziestym trzecim rozdziale, Mojżesz usłyszał obietnicę: „Sprawię, że cała moja dobroć przejdzie przed twoją twarzą, i wypowiem imię PANA przed tobą” (Wj 33:19). Dzisiaj ta obietnica staje się rzeczywistością. Po rozbiciu pierwszych kamiennych tablic przymierze nie kończy się wyrokiem, lecz odnowieniem: Bóg nakazuje wyciosać dwie nowe tablice i sam wypisuje na nich Dziesięć Przykazań.

Zanim przejdziesz do komentarza, przeczytaj uważnie trzydzieści pięć wersetów w przekładzie UBG. Zwróć uwagę na słowa objawiające charakter Boga w wersetach 6–7, na modlitwę Mojżesza z wersetu 9, na przestrogi przed bałwochwalstwem i nakaz odpoczynku siódmego dnia nawet podczas orania i żniwa (w. 21), a na koniec — na lśniącą skórę twarzy Mojżesza i zasłonę, którą zdejmował przed obliczem PANA (w. 29–35).

TEKST PISMA ŚWIĘTEGO (UBG — ${READING})
${buildVersesDocxText()}

KLUCZE JĘZYKOWE & KODY STRONGA (${READING})
• H7349 — רַחוּם (rachum): miłosierny, pełen głębokiego współczucia — „Bóg miłosierny i litościwy” (Wj 34:6).
• H2587 — חַנּוּן (channun): litościwy, łaskawy — pochylający się nad słabym (Wj 34:6).
• H750 / H639 — אֶרֶךְ אַפַּיִם (erekh appayim): nieskory do gniewu, cierpliwy — dosł. „długiego oddechu” (Wj 34:6).
• H2617 — חֶסֶד (chesed): łaska, wierna miłość przymierza, miłosierdzie — „bogaty w miłosierdzie” (Wj 34:6–7).
• H571 — אֱמֶת (emet): prawda, niezawodna wierność — „bogaty w miłosierdzie i prawdę” (Wj 34:6).
• H7067 — קַנָּא (qanna): zazdrosny — wyłączna miłość przymierza odrzucająca bożki (Wj 34:14).
• H1285 — בְּרִית (berit): przymierze — odnowione przymierze PANA z Izraelem (Wj 34:10, 12, 15, 27–28).
• H7160 — קָרַן (qaran): lśnić, promieniować światłem — „skóra jego twarzy lśniła” (Wj 34:29, 30, 35).
• H4533 — מַסְוֶה (masweh): zasłona — zasłona na twarzy Mojżesza przed ludem (Wj 34:33–35).

ANALIZA EGZEGETYCZNA — 5 CZĘŚCI, 45 PUNKTÓW

CZĘŚĆ I — NOWE TABLICE I SAMOTNE WEJŚCIE NA GÓRĘ SYNAJ (WJ 34:1–4)
1. Wj 34:1 — „Wyciosaj sobie dwie kamienne tablice, podobne do pierwszych”: Pierwsze tablice wykonał sam Bóg (Wj 32:16), a teraz ich wyciosanie powierza Mojżeszowi — odnowa przymierza łączy Bożą łaskę z posłusznym współdziałaniem człowieka.
2. Wj 34:1 — „Napiszę na tych tablicach słowa, które były na pierwszych tablicach, które stłukłeś”: Boże prawo moralne nie ulega złagodzeniu ani unieważnieniu z powodu ludzkiego grzechu — te same przykazania wracają na nowych tablicach.
3. Wj 34:2 — „Bądź gotów jutro rano i wstąp rankiem na górę Synaj”: Spotkanie z Bogiem wymaga gotowości serca i porannej gorliwości, zanim zgiełk dnia zagłuszy głos PANA.
4. Wj 34:3 — „Niech nikt nie wchodzi z tobą”: Nawet po pojednaniu góra Synaj pozostaje strefą absolutnej świętości Boga; nawet stada nie mogą się paść naprzeciwko góry (por. Wj 19:12–13).
5. Wj 34:4 — Posłuszeństwo bez zwłoki: Mojżesz dokładnie wykonuje polecenie — wyciosuje dwie tablice, wstaje rano i bierze je w ręce, wchodząc na miejsce dawnego spotkania.
6. Wj 34:1–4 — Droga powrotu po upadku: Bóg nie przekreśla sługi, który w słusznym gniewie stłukł pierwsze tablice (Wj 32:19), lecz wyznacza mu drogę odbudowy przymierza.

CZĘŚĆ II — IMIĘ PANA: MIŁOSIERDZIE, PRAWDA I SPRAWIEDLIWOŚĆ (WJ 34:5–9)
7. Wj 34:5 — „PAN zstąpił w obłoku, stanął tam z nim”: Ten sam Bóg, który zstępował do Namiotu Zgromadzenia (Wj 33:9), zstępuje na szczyt góry i sam wypowiada swoje imię, spełniając obietnicę z Wj 33:19.
8. Wj 34:6 — „PAN, PAN”: Podwójne ogłoszenie imienia JHWH podkreśla powagę objawienia i osobistą bliskość Boga przymierza wobec Mojżesza.
9. Wj 34:6 — „Bóg miłosierny i litościwy” (rachum we-channun): Pierwsze słowa Bożego autoportretu nie mówią o srogiej mocy, lecz o tkliwym współczuciu (rachum pochodzi od rdzenia oznaczającego matczyną czułość) oraz niezasłużonej łaskawości (channun).
10. Wj 34:6 — „Nieskory do gniewu” (erekh appayim): Bóg nie reaguje wybuchem złości — znosi ludzką słabość cierpliwie, dając czas na nawrócenie (por. 2 P 3:9).
11. Wj 34:6 — „Bogaty w miłosierdzie i prawdę” (rav-chesed we-emet): Wierna miłość przymierza (chesed) idzie w parze z prawdą i niezawodnością (emet); miłość Boga nie kłamie, a Jego prawda nie jest pozbawiona miłości.
12. Wj 34:7 — „Zachowujący miłosierdzie nad tysiącami”: Boża łaska sięga tysiąckrotnie dalej niż sąd — kontrast między „tysiącami” pokoleń łaski a „trzecim i czwartym pokoleniem” konsekwencji grzechu pokazuje przewagę miłosierdzia (por. Wj 20:5–6).
13. Wj 34:7 — „Przebaczający nieprawość, przestępstwo i grzech”: Trzy hebrajskie terminy (avon — wina/wypaczenie, pesza — świadomy bunt, chattaah — chybienie celu) obejmują każdą postać ludzkiego zła, którą Bóg może przebaczyć skruszonemu człowiekowi.
14. Wj 34:7 — „Lecz nieusprawiedliwiający winnego”: Święty Bóg nie udaje, że grzech nie ma znaczenia, i nie uwalnia od sądu tego, kto trwa w uporze bez pokuty — Jego miłosierdzie nigdy nie niszczy Jego sprawiedliwości.
15. Wj 34:7 — „Nawiedzający nieprawość ojców na synach... do trzeciego i czwartego pokolenia”: Grzech kolejnych pokoleń, które powielają winy ojców, niesie długofalowe skutki rodzinne i wspólnotowe (por. Ez 18:20 o odpowiedzialności osobistej).
16. Wj 34:8 — „Mojżesz spiesznie pochylił się do ziemi i oddał pokłon”: Właściwą odpowiedzią na objawienie charakteru Boga jest nie spór ani zarozumiałość, lecz natychmiastowa cześć i uniżenie.
17. Wj 34:9 — „Jeśli znalazłem teraz łaskę... niech Pan idzie pośród nas”: Mojżesz włącza samego siebie w modlitwę pokuty („wybacz nasze nieprawości i nasz grzech”) i prosi o to, by ten sam Bóg wziął naród za dziedzictwo.
18. Lb 14:18; Ps 86:15; Jon 4:2 — Kanon wyznania wiary: Słowa z Wj 34:6–7 stają się najczęściej powtarzanym opisem charakteru Boga w całym Starym Testamencie — od Pięcioksięgu po Psalmy i Proroków.

CZĘŚĆ III — ODNOWIENIE PRZYMIERZA I ZAKAZ BAŁWOCHWALSTWA (WJ 34:10–17)
19. Wj 34:10 — „Oto ustanowię przymierze”: Bóg odpowiada na modlitwę wstawienniczą nie chłodnym rozejmem, lecz pełnym odnowieniem przymierza i obietnicą niezwykłych dzieł na oczach ludu.
20. Wj 34:10 — „Straszne będzie to, co uczynię z tobą”: Słowo nora („wzbudzające lęk i podziw”) wskazuje na majestatyczne dzieła zbawienia i wyprowadzenia sześciu ludów Kanaanu (w. 11).
21. Wj 34:12 — „Strzeż się, abyś nie zawarł przymierza z obywatelami tej ziemi”: Przymierze z Bogiem wyklucza duchowe kompromisy z bałwochwalstwem — to, co na początku wygląda jak dyplomacja, staje się „sidłem” pośród ludu.
22. Wj 34:13 — „Zburzycie ich ołtarze, połamiecie ich bożki i wyrąbiecie ich święte gaje”: Oczyszczenie ziemi ze znaków obcego kultu (aszer i posągów) miało chronić Izraela przed powtórką złotego cielca.
23. Wj 34:14 — „Bo PAN, którego imię jest Zazdrosny, jest Bogiem zazdrosnym”: Boża zazdrość (qanna) jest wierną miłością Oblubieńca, który nie dzieli serca swojego ludu z martwymi bożkami.
24. Wj 34:15–16 — Duchowy nierząd i przestroga przed małżeństwami prowadzącymi do apostazji: Pismo ukazuje kult bożków językiem zdrady małżeńskiej i ostrzega przed relacjami, które odciągają serce od żywego Boga (por. 2 Kor 6:14).
25. Wj 34:17 — „Nie będziesz czynił sobie odlewanych bożków”: Bezpośrednie nawiązanie do niedawnego grzechu Aarona (Wj 32:4, 8) zamyka sekcję ostrzeżeń przed kultem obrazów.

CZĘŚĆ IV — ZNAKI PRZYMIERZA: PIERWORODNI, SZABAT I TRZY ŚWIĘTA (WJ 34:18–26)
26. Wj 34:18 — Święto Przaśników w miesiącu Abib: Odnowione przymierze zakorzenione jest w pamięci o wyjściu z Egiptu — siedem dni niekwaszonego chleba przypomina o szybkim, czystym wybawieniu.
27. Wj 34:19–20 — Wykup pierworodnych synów i zwierząt: Wszystko, co otwiera łono, należy do PANA; pierworodne oślę (zwierzę nieczyste) odkupuje się owcą, a pierworodnego syna wykupuje się zgodnie z prawem przymierza — „nie pokażą się przede mną z pustymi rękami”.
28. Wj 34:21 — „Odpoczniesz w czasie orania i w czasie żniwa”: Nawet w okresach największego pośpiechu rolniczego siódmy dzień należy do PANA — Szabat jest sprawdzianem zaufania, że to Bóg daje urodzaj, a nie sama ludzka harówka.
29. Wj 34:22–23 — Trzy doroczne święta pielgrzymie: Święto Przaśników (wiosna), Święto Tygodni/pierwocin pszenicy (wczesne lato) oraz Święto Zbiorów na koniec roku (jesień) gromadzą wszystkich mężczyzn przed obliczem Pana BOGA.
30. Wj 34:24 — „Nikt nie będzie pożądał twojej ziemi”: Niezwykła obietnica Bożej ochrony geopolitycznej — gdy lud jest posłuszny w oddawaniu czci i opuszcza granice na czas świąt, sam Bóg strzeże jego domu i ziemi.
31. Wj 34:25 — Czystość ofiary paschalnej: Krew ofiary bez zakwasu i spożycie Paschy bez zostawiania resztek do rana uczą czci oraz porządku w służbie Bożej.
32. Wj 34:26 — Pierwociny plonów i zakaz okrucieństwa („nie będziesz gotował koźlęcia w mleku jego matki”): Pierwsze dary należą do Boga, a obrzędy pogańskiej magii płodności oraz pogardy dla życia są zakazane.

CZĘŚĆ V — CZTERDZIEŚCI DNI NA GÓRZE, LŚNIĄCA TWARZ I WYPEŁNIENIE W CHRYSTUSIE (WJ 34:27–35)
33. Wj 34:27 — „Zapisz sobie te słowa”: Objawienie przymierza otrzymuje trwałą formę pisaną, by przyszłe pokolenia nie polegały na zawodnej ludzkiej pamięci.
34. Wj 34:28 — Czterdzieści dni i czterdzieści nocy nadprzyrodzonego postu: Bez chleba i bez wody Mojżesz trwa w bezpośredniej bliskości Boga, który sam podtrzymuje jego życie i pisze na tablicach Dziesięć Przykazań.
35. Wj 34:29 — „Mojżesz nie wiedział, że skóra jego twarzy lśniła”: Prawdziwy odblask Bożej chwały (qaran) rodzi się z długiego obcowania z Bogiem, a człowiek przemieniony przez łaskę sam nie pyszni się swoim blaskiem.
36. Wj 34:30–32 — Lęk ludu i pasterskie wezwanie Mojżesza: Aaron i Izraelici boją się widocznej świętości na twarzy pośrednika, lecz Mojżesz przywołuje ich łagodnie z powrotem i przekazuje im wszystko, co nakazał PAN.
37. Wj 34:33–35 — Zasłona (masweh) przed ludem, brak zasłony przed Bogiem: Przed zgromadzeniem Mojżesz zakrywa oblicze, lecz ilekroć wchodzi przed oblicze PANA, zdejmuje zasłonę — społeczność z Bogiem wymaga pełnej otwartości.
38. J 1:14, 17 — „Łaska i prawda przyszły przez Jezusa Chrystusa”: Greckie wyrażenie charis kai aletheia oddaje bezpośrednio hebrajskie chesed we-emet z Wj 34:6 — w Chrystusie oglądamy pełnię Bożego imienia.
39. Rz 3:25–26 — Krzyż miejscem spotkania miłosierdzia i sprawiedliwości: Tajemnica Wj 34:7 („przebaczający... lecz nieusprawiedliwiający winnego”) rozwiązuje się na Golgocie — Chrystus poniósł sąd za grzech, aby Bóg pozostał sprawiedliwy i usprawiedliwił wierzącego.
40. 1 P 1:18–19 — Wykup pierworodnych zapowiedzią Baranka: Nakaz wykupu z Wj 34:20 wskazuje na drogocenną krew Chrystusa, Baranka bez skazy, który nas odkupił.
41. Mt 4:1–2; Łk 4:1–2 — Czterdzieści dni postu Nowego Pośrednika: Tak jak Mojżesz pościł czterdzieści dni na Synaju (Wj 34:28), tak Jezus pościł czterdzieści dni na pustyni przed rozpoczęciem służby Królestwa.
42. Mt 17:2 — Góra Przemienienia: Gdy na Synaju skóra twarzy Mojżesza lśniła odbitym światłem (Wj 34:29), na górze przemienienia twarz Jezusa zajaśniała własną chwałą jak słońce.
43. Jr 31:33; 2 Kor 3:3 — Tablice z kamienia a tablice serc: Nowe kamienne tablice z Wj 34:1 zapowiadają obietnicę Nowego Przymierza, w którym Duch Boży wypisuje prawo miłości w naszych sercach.
44. 2 Kor 3:7–14 — Chwała przemijająca i zasłona na sercu: Paweł wprost komentuje Wj 34:29–35, pokazując, że chwała służby potępienia była przejściowa, a dopiero w Chrystusie opada zasłona z ludzkiego rozumu i serca.
45. 2 Kor 3:18 — „My wszyscy z odsłoniętą twarzą, patrząc na chwałę Pana, przemieniamy się w ten sam obraz”: W Jezusie to, co było przywilejem samego Mojżesza w namiocie przed Bogiem, staje się udziałem każdego wierzącego!

JEZUS W CENTRUM — PEŁNIA ŁASKI I PRAWDY, ODNOWICIEL PRZYMIERZA
1. Jezus Chrystus — Wcielone Objawienie Imienia PANA (Wj 34:6; J 1:14, 17): To, co Mojżesz usłyszał w obłoku jako „bogaty w miłosierdzie i prawdę”, przyszło do nas osobiście jako łaska i prawda w Jezusie Chrystusie.
2. Jezus Chrystus — Krzyż Pogodzeniem Miłosierdzia i Sprawiedliwości (Wj 34:7; Rz 3:25–26): Bóg nie usprawiedliwia winnego przez zlekceważenie grzechu; na krzyżu Syn Boży wziął nasz wyrok, by Ojciec mógł przebaczyć grzesznikowi z zachowaniem pełnej sprawiedliwości.
3. Jezus Chrystus — Baranek Odkupujący Pierworodnych (Wj 34:19–20; 1 P 1:18–19): Wykup oślęcia przez owcę oraz wykup pierworodnych synów przypomina, że należymy do Boga dzięki ofierze niewinnego Baranka.
4. Jezus Chrystus — Pośrednik Lepszego Przymierza na Tablicach Serc (Wj 34:1, 28; Jr 31:33; 2 Kor 3:3): Mojżesz otrzymał odnowione tablice kamienne po 40 dniach postu; Chrystus po 40 dniach postu i dziele krzyża wypisuje swoje prawo Duchem Świętym w naszych sercach.
5. Jezus Chrystus — Ten, Którego Twarz Jaśnieje Własną Chwałą (Wj 34:29; Mt 17:2; Hbr 1:3): Blask twarzy Mojżesza był tylko odbiciem chwały Pana, natomiast Jezus jest samym odblaskiem chwały Ojca.
6. Jezus Chrystus — Ten, Który Zdejmuje Zasłonę i Przemienia Nas na Swój Obraz (Wj 34:33–35; 2 Kor 3:14–18): W Chrystusie nie musimy zakrywać lęku zasłoną — stajemy przed Bogiem z odsłoniętą twarzą i jesteśmy przemieniani przez Ducha Pańskiego.

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Wj 34:1 → Jr 31:31–33 (Nowe tablice a nowe serce): Czym różni się odnowienie kamiennych tablic pod Synajem od wypisania prawa w sercu w Nowym Przymierzu?
• Wj 34:6 → J 1:14, 17 (Miłosierdzie i prawda → łaska i prawda): Jak osoba i służba Jezusa potwierdzają każdy z przymiotów ogłoszonych Mojżeszowi?
• Wj 34:7 → Rz 3:25–26 (Przebaczający, lecz nieusprawiedliwiający winnego): W jaki sposób krzyż Chrystusa rozwiązuje pozorną sprzeczność między miłosierdziem a sprawiedliwością?
• Wj 34:7 → Ez 18:19–20 (Skutki pokoleniowe a odpowiedzialność osobista): Jak pogodzić ostrzeżenie przed skutkami grzechu ojców z obietnicą, że każdy odpowiada za własny wybór?
• Wj 34:9 → Ef 1:11, 14 (Weź nas za dziedzictwo): Co oznacza, że Bóg czyni grzeszny lud swoim własnym dziedzictwem?
• Wj 34:12–16 → 2 Kor 6:14–17 (Oddzielenie od bożków): Dlaczego przymierze z żywym Bogiem zawsze domaga się zerwania z duchowymi kompromisami?
• Wj 34:14 → Jk 4:4–5 (Bóg zazdrosny o serce człowieka): Jak Boża „zazdrość” chroni człowieka przed duchową zdradą i zniewoleniem?
• Wj 34:20 → 1 P 1:18–19 (Wykup pierworodnych): Dlaczego nie wolno było stanąć przed Bogiem z pustymi rękami i kto zapłacił cenę naszego wykupu?
• Wj 34:21 → Mk 2:27–28 (Odpoczynek w czasie orania i żniwa): Dlaczego właśnie w najgorętszym okresie pracy Szabat sprawdza, komu naprawdę ufamy?
• Wj 34:28 → Mt 4:1–2 (Czterdzieści dni bez chleba i wody): Co łączy post Mojżesza przed ogłoszeniem Prawa z postem Jezusa przed głoszeniem Ewangelii?
• Wj 34:29 → Mt 17:2 (Lśniąca twarz Mojżesza i oblicze Jezusa): Na czym polega różnica między światłem odbitym na twarzy sługi a własnym blaskiem Syna?
• Wj 34:33–35 → 2 Kor 3:13–18 (Zasłona Mojżesza i odsłonięta twarz w Chrystusie): Co daje nam dziś śmiałość, by stawać przed Bogiem z odsłoniętą twarzą?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Po upadku z Bogiem jest droga powrotu: Rozbite tablice nie kończą historii — Bóg wzywa do wyciosania nowych i zaczyna z nami od nowa.
• 2. Charakter Boga to przede wszystkim miłosierdzie i prawda: PAN jest nieskory do gniewu, pełen współczucia, a zarazem nie lekceważy grzechu.
• 3. Miłosierdzie Boga wielokrotnie przewyższa sąd: Bóg zachowuje łaskę nad tysiącami pokoleń, pragnąc naszego nawrócenia.
• 4. Bliskość z Bogiem domaga się wierności bez bożków: Nie da się budować przymierza z PANEM, zachowując w życiu ołtarze kompromisu.
• 5. Szabat obowiązuje nawet w czasie orania i żniwa: Odpoczynek w Bogu jest wyznaniem wiary, że to On daje błogosławieństwo, a nie nasz pośpiech.
• 6. Czas sam na sam z Bogiem zostawia widoczny ślad: Twarz Mojżesza lśniła nie od autopromocji, lecz od przebywania przed obliczem PANA.
• 7. Przed Bogiem nie musimy zakładać maski ani zasłony: Tak jak Mojżesz zdejmował zasłonę przed PANEM, tak w Chrystusie stajemy przed Ojcem w szczerości.
• 8. W Jezusie Chrystusie łaska i prawda przemieniają serce od wewnątrz — z kamiennych tablic w żywe posłuszeństwo Ducha (2 Kor 3:18).

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Która z cech imienia PANA z Wj 34:6–7 („miłosierny”, „litościwy”, „nieskory do gniewu”, „bogaty w miłosierdzie i prawdę”, „nieusprawiedliwiający winnego”) jest Ci dziś najbardziej potrzebna, a która budzi w Tobie największy respekt?
2. Czy wierzysz, że po Twoich „rozbitych tablicach” Bóg nadal zaprasza Cię na górę, by napisać przymierze na nowo?
3. Jakie „obce ołtarze” lub niezdrowe kompromisy w codziennych relacjach i nawykach musisz dziś zburzyć, aby nie stały się sidłem dla Twojej wiary (Wj 34:12–13)?
4. Czy w najgorętszym czasie Twojej pracy („orania i żniwa”) potrafisz zaufać Bogu na tyle, by zatrzymać się na odpoczynek siódmego dnia (Wj 34:21)?
5. Czy pamiętasz, że Bóg strzeże Twoich „granic” i spraw, gdy stawiasz na pierwszym miejscu spotkanie z Nim (Wj 34:24)?
6. Czy inni ludzie mogą zauważyć w Twoim spokoju, łagodności i słowach odblask czasu spędzonego z Jezusem, tak jak Izrael zauważył blask twarzy Mojżesza?
7. Przed kim lub przed czym zakładasz dziś duchową „zasłonę”, bojąc się szczerości przed Bogiem?
8. W jaki sposób krzyż Jezusa Chrystusa (Rz 3:25–26) pozwala Ci jednocześnie brać grzech na poważnie i żyć w głębokiej pewności przebaczenia?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z WJ 34:1–35)
${quizItems
  .map(
    (item, idx) => `Pytanie ${idx + 1}: ${item.q}
A. ${item.a[0]}
B. ${item.a[1]}
C. ${item.a[2]}
D. ${item.a[3]}
Poprawna odpowiedź: ${['A', 'B', 'C', 'D'][item.c]} — ${item.a[item.c]} (${item.note})`
  )
  .join('\n\n')}

TWOJA DECYZJA
Trzydziesty czwarty rozdział Księgi Wyjścia uczy nas dwóch prawd naraz: powagi Bożej świętości oraz niepojętej cierpliwości Bożego miłosierdzia. Bóg nie zlekceważył grzechu ze złotym cielcem, a jednak dał Mojżeszowi dwie nowe tablice i ogłosił swoje imię jako PAN miłosierny i litościwy, bogaty w łaskę i prawdę.

Podejmij dziś świadomą decyzję: nie chowaj się ze swoimi upadkami za zasłoną wstydu ani nie zawieraj przymierza z bożkami tego świata. Wróć z odsłoniętą twarzą przed oblicze Jezusa Chrystusa, zaufaj Jego odkupieniu na krzyżu i pozwól Mu pisać swoje Słowo w Twoim sercu!

MOJA DECYZJA:
„Panie Jezu Chryste, Ty jesteś pełnią miłosierdzia i prawdy Ojca! Oddaję Ci moje rozbite postanowienia, odrzucam wszelkie bożki mojego serca i staję przed Tobą bez zasłony. Odnów we mnie swoje przymierze i przemieniaj mnie każdego dnia na swój obraz!”

MODLITWA NA 3 GRUDNIA 2026 R.
Wszechmogący Ojcze w niebie! Dziękujemy Ci za trzydziesty czwarty rozdział Księgi Wyjścia — za łaskę dwóch nowych tablic, za Twoje cierpliwe zaproszenie o poranku na górę Synaj oraz za objawienie Twojego imienia jako Boga miłosiernego, litościwego, nieskorego do gniewu i bogatego w miłosierdzie i prawdę. Dziękujemy Ci, że po upadku nie przekreślasz swojego ludu, lecz w miłosierdziu odnawiasz z nami przymierze.
Przepraszamy Cię, Panie, za chwile, gdy zawieraliśmy ciche kompromisy z bożkami wygody, lęku lub pochwały ludzkiej, oraz za momenty, w których nie potrafiliśmy zaufać Ci i odpocząć w czasie naszego „orania i żniwa”. Przepraszamy za każdą zasłonę wstydu lub rutyny, którą kładliśmy między naszym sercem a Twoim obliczem.
Panie Jezu Chryste, na Twoim krzyżu spotkały się sprawiedliwość i miłosierdzie, a przez Ciebie otrzymujemy łaskę i prawdę bez miary. Wypisz swoje Słowo Duchem Świętym na tablicach naszych serc, strzeż nas w tym czwartkowym dniu i spraw, by blask Twojej obecności rozjaśniał nasze słowa i czyny ku Twojej chwale. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj cały rozdział Wj 34:1–35 w przekładzie UBG i zapamiętaj werset Wj 34:6 z imieniem PANA.
[ ] 2. Przeanalizuj uczciwie jedno miejsce w swoim życiu, które wymaga dziś „nowych tablic” — powierz je Bogu w szczerej modlitwie skruchy i nowego początku.
[ ] 3. Nazwij jedną rzecz, nawyk lub kompromis, który odciąga Twoje serce od wyłącznej czci Boga, i usuń go jak pogański ołtarz (Wj 34:13).
[ ] 4. Zaplanuj już dziś swój najbliższy dzień odpoczynku (Szabat / dzień Pański), powierzając Bogu niedokończone sprawy „orania i żniwa” (Wj 34:21).
[ ] 5. Przeczytaj J 1:14–18 oraz 2 Kor 3:7–18 i podziękuj Jezusowi za odnowione przymierze bez zasłony.
[ ] 6. Rozwiąż wszystkie 20 pytań quizu z Wj 34, aby utrwalić objawienie imienia PANA, warunków przymierza i tajemnicę lśniącej twarzy Mojżesza.
[ ] 7. Oznacz Dzień 64 jako ukończony w Akademii i okaż dziś jednej osobie cierpliwą łaskę oraz prawdę na wzór Wj 34:6.

JUTRO — 4 GRUDNIA 2026 R.
DZIEŃ 65 — SZABAT I DOBROWOLNE DARY OCHOTNEGO SERCA NA PRZYBYTEK PANA (WJ 35:1–35)
Jutro w trzydziestym piątym rozdziale Księgi Wyjścia Mojżesz zgromadzi cały lud po odnowieniu przymierza, przypomni święty odpoczynek szabatu i zaprosi każdego, „kto jest ochotnego serca”, do przyniesienia darów na budowę Przybytku — a Bóg napełni swoim Duchem Besaleela i Oholiaba do świętej pracy!
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 64 (12 sekcji)...');

const doc = new Document({
  styles: {
    default: {
      document: {
        run: {
          font: 'Calibri',
          size: 22,
          color: '1A202C',
        },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          margin: { top: 1200, bottom: 1200, left: 1200, right: 1200 },
        },
      },
      headers: {
        default: new Header({
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({
                  text: 'BIBLIJNA AKADEMIA | Z BIBLIĄ ZA PAN BRAT',
                  font: 'Calibri',
                  size: 18,
                  color: '718096',
                  bold: true,
                }),
              ],
            }),
          ],
        }),
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({
                  text: `${BOOK} • DZIEŃ ${DAY_NUM} • ${DATE_STR}   |   Strona `,
                  font: 'Calibri',
                  size: 18,
                  color: '718096',
                }),
                new TextRun({
                  children: [PageNumber.CURRENT],
                  font: 'Calibri',
                  size: 18,
                  color: '718096',
                }),
              ],
            }),
          ],
        }),
      },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 120 },
          children: [
            new TextRun({
              text: '66 KSIĄG • 66 MIESIĘCY • CODZIENNA PODRÓŻ PRZEZ PISMO ŚWIĘTE',
              font: 'Calibri',
              size: 20,
              color: 'C4A35A',
              bold: true,
            }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 120 },
          children: [
            new TextRun({
              text: `${BOOK} • MIESIĄC 3 • DZIEŃ ${DAY_NUM}`,
              font: 'Calibri',
              size: 22,
              color: '2B6CB0',
              bold: true,
            }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
          children: [
            new TextRun({
              text: TITLE,
              font: 'Calibri',
              size: 34,
              bold: true,
              color: '0F2942',
            }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
          children: [
            new TextRun({
              text: SUBTITLE,
              font: 'Calibri',
              size: 22,
              italics: true,
              color: '4A5568',
            }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 300 },
          children: [
            new TextRun({
              text: `${DATE_FORMATTED}   |   Czytanie: ${READING}`,
              font: 'Calibri',
              size: 22,
              bold: true,
              color: '1A202C',
            }),
          ],
        }),
        new Paragraph({
          spacing: { before: 100, after: 120 },
          children: [
            new TextRun({
              text: 'TEKST PAMIĘCIOWY: ',
              font: 'Calibri',
              bold: true,
              color: 'C4A35A',
              size: 22,
            }),
            new TextRun({
              text: MEMORY_VERSE,
              font: 'Calibri',
              italics: true,
              bold: true,
              size: 22,
              color: '0F2942',
            }),
          ],
        }),
        new Paragraph({
          spacing: { after: 300 },
          children: [
            new TextRun({
              text: 'MYŚL PRZEWODNIA: ',
              font: 'Calibri',
              bold: true,
              color: '2B6CB0',
              size: 22,
            }),
            new TextRun({
              text: THEME,
              font: 'Calibri',
              size: 22,
              color: '2D3748',
            }),
          ],
        }),
        ...lessonDocxText
          .split('\n\n')
          .slice(1)
          .flatMap((block) => {
            const trimmed = block.trim();
            if (!trimmed) return [];

            if (
              trimmed.startsWith('ZANIM OTWORZYSZ BIBLIĘ') ||
              trimmed.startsWith('TEKST PISMA ŚWIĘTEGO') ||
              trimmed.startsWith('ANALIZA EGZEGETYCZNA') ||
              trimmed.startsWith('CZĘŚĆ ') ||
              trimmed.startsWith('KLUCZE JĘZYKOWE') ||
              trimmed.startsWith('JEZUS W CENTRUM') ||
              trimmed.startsWith('SPRAWDŹ W BIBLII') ||
              trimmed.startsWith('PRAWDA NA DZIŚ') ||
              trimmed.startsWith('POMYŚL —') ||
              trimmed.startsWith('MAŁY QUIZ') ||
              trimmed.startsWith('TWOJA DECYZJA') ||
              trimmed.startsWith('MOJA DECYZJA') ||
              trimmed.startsWith('MODLITWA NA') ||
              trimmed.startsWith('ZADANIE NA DZIŚ') ||
              trimmed.startsWith('JUTRO —')
            ) {
              const lines = trimmed.split('\n');
              const headingLine = lines[0];
              const bodyLines = lines.slice(1);
              return [
                new Paragraph({
                  heading: HeadingLevel.HEADING_2,
                  spacing: { before: 260, after: 120 },
                  border: {
                    bottom: {
                      color: 'C4A35A',
                      space: 4,
                      style: BorderStyle.SINGLE,
                      size: 6,
                    },
                  },
                  children: [
                    new TextRun({
                      text: headingLine,
                      font: 'Calibri',
                      bold: true,
                      size: 26,
                      color: '0F2942',
                    }),
                  ],
                }),
                ...bodyLines
                  .filter((l) => l.trim())
                  .map(
                    (l) =>
                      new Paragraph({
                        spacing: { before: 80, after: 80 },
                        children: [
                          new TextRun({
                            text: l.trim(),
                            font: 'Calibri',
                            size: 22,
                            color: '2D3748',
                          }),
                        ],
                      })
                  ),
              ];
            }

            if (trimmed.startsWith('Pytanie ')) {
              const lines = trimmed.split('\n');
              return lines.map((line) => {
                const l = line.trim();
                if (l.startsWith('Pytanie ')) {
                  return new Paragraph({
                    spacing: { before: 140, after: 60 },
                    children: [
                      new TextRun({
                        text: l,
                        font: 'Calibri',
                        bold: true,
                        size: 22,
                        color: '0F2942',
                      }),
                    ],
                  });
                }
                if (/^[A-D]\.\s/.test(l)) {
                  return new Paragraph({
                    spacing: { before: 30, after: 30 },
                    indent: { left: 360 },
                    children: [
                      new TextRun({
                        text: l,
                        font: 'Calibri',
                        size: 22,
                        color: '2D3748',
                      }),
                    ],
                  });
                }
                if (l.startsWith('Poprawna odpowiedź:')) {
                  return new Paragraph({
                    spacing: { before: 50, after: 120 },
                    indent: { left: 360 },
                    children: [
                      new TextRun({
                        text: l,
                        font: 'Calibri',
                        bold: true,
                        color: '2B6CB0',
                        size: 22,
                      }),
                    ],
                  });
                }
                return new Paragraph({
                  spacing: { before: 60, after: 60 },
                  children: [
                    new TextRun({
                      text: l,
                      font: 'Calibri',
                      size: 22,
                      color: '2D3748',
                    }),
                  ],
                });
              });
            }

            return trimmed
              .split('\n')
              .filter((l) => l.trim())
              .map((line) => {
                const l = line.trim();
                const isTask = /^\[\s*\]/.test(l) || /^\d+\.\s/.test(l) || /^•\s/.test(l);
                return new Paragraph({
                  spacing: {
                    before: isTask ? 70 : 100,
                    after: isTask ? 70 : 100,
                  },
                  children: [
                    new TextRun({
                      text: l,
                      font: 'Calibri',
                      size: 22,
                      color: '2D3748',
                    }),
                  ],
                });
              });
          }),
      ],
    },
  ],
});

const pakiet5wersji = `# PAKIET 5 WERSJI ROZWAŻAŃ — DZIEŃ ${DAY_NUM} (${DATE_STR})
## ${BOOK} ${READING} — ${TITLE}

====================================================================
WERSJA 1: ROZWAŻANIE PORANNE (TTS / Aplikacja „Dobrze, że jesteś”)
====================================================================

${v1TtsText}

====================================================================
WERSJA 2: WERSJA WWW / PORTAL (LUMINA / Tablica / WhatsApp / cclite.pl)
====================================================================

${v2WebText}

====================================================================
WERSJA 3: WERSJA WIECZORNA (SMS — archiwalnie)
====================================================================

${v3SmsText}

====================================================================
WERSJA 4: SCENARIUSZ TELEWIZYJNY (Christian Culture TV / CCTV24 — Noemi i Sara)
====================================================================

${v4VideoText}

====================================================================
WERSJA 5: ARTYKUŁ TEOLOGICZNY / LEKSYKON BIBLIJNY (CCN NEWS @CCN)
====================================================================

${v5ArticleText}
`;

const gdriveOutputsDir = 'H:/Mój dysk/OA - orkiestracja Agentowa/produkowane przez Agentów';
const desktopDir = 'C:/Users/czark/Desktop';
const docxFilename = `Z_Biblia_za_Pan_Brat_Dzien_${DAY_NUM}_${DATE_STR}.docx`;
const docxBuffer = await Packer.toBuffer(doc);
if (fs.existsSync(gdriveOutputsDir)) {
  const gdriveOutPath = path.join(gdriveOutputsDir, docxFilename);
  fs.writeFileSync(gdriveOutPath, docxBuffer);
  console.log(`✅ Zapisano plik DOCX na Google Drive: ${gdriveOutPath} (${docxBuffer.length} bajtów)`);
} else {
  throw new Error(`Brak folderu Google Drive: ${gdriveOutputsDir}`);
}
if (fs.existsSync(desktopDir)) {
  const desktopOutPath = path.join(desktopDir, docxFilename);
  fs.writeFileSync(desktopOutPath, docxBuffer);
  console.log(`✅ Zapisano plik DOCX na Desktop: ${desktopOutPath} (${docxBuffer.length} bajtów)`);
}

// ── 4. ZAPIS PAKIETU 5 WERSJI + SUROWEJ LEKCJI ──
fs.mkdirSync(path.join(REPO, 'scripts/content'), { recursive: true });
fs.writeFileSync(path.join(REPO, `scripts/content/pakiet-day${DAY_NUM}-5wersji.md`), pakiet5wersji, 'utf8');
fs.writeFileSync(path.join(REPO, `scripts/content/kc-day${DAY_NUM}-lesson.txt`), lessonDocxText, 'utf8');
console.log(`✅ Zapisano pakiet-day${DAY_NUM}-5wersji.md i kc-day${DAY_NUM}-lesson.txt`);

// ── 5. BUDOWANIE PLIKU HTML LEKCJI (SZABLON DZIEŃ 63 PO WYRÓWNANIU DO DNIA 1 = 24/24) ──
console.log('🌐 Generuję plik HTML lekcji Dnia 64 (4 ścieżki Clean URLs + kolejka)...');
const template63Path = path.join(REPO, 'akademia/kurscodzienny/dzien-63.html');
let html = fs.readFileSync(template63Path, 'utf8');

// 5.1 Meta, tytuły i social share
html = html.replace(
  /<title>Dzień 63: [^<]+<\/title>/,
  `<title>Dzień ${DAY_NUM}: ${TITLE} (${READING}) | Z Biblią za Pan Brat | LUMINA Bible Academy</title>`
);
html = html.replace(
  /<meta name="description" content="[^"]+"[^>]*>/,
  `<meta name="description" content="Dzień ${DAY_NUM} Kursu Codziennego Pisma Świętego „Z Biblią za Pan Brat”. ${BOOK} ${READING}: ${SUBTITLE}" />`
);
html = html.replace(
  /<link rel="canonical" href="[^"]*"[^>]*>/,
  `<link rel="canonical" href="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`
);
html = html.replace(
  /<meta property="og:url" content="[^"]*"[^>]*>/,
  `<meta property="og:url" content="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`
);
html = html.replace(
  /<meta property="og:description" content="[^"]*"[^>]*>/,
  `<meta property="og:description" content="${SUBTITLE}" />`
);
html = html.replace(
  /kc_day_63_twarza_w_twarz_chwala\.jpg(\?v=\d+)?/g,
  `${IMG_FILENAME}?v=20261203`
);

html = html.replace(/kurscodzienny%2Fdzien-63/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(/share=dzien-63/g, `share=dzien-${DAY_NUM}`);
html = html.replace(
  /Dzie%C5%84%2063%3A/g,
  `Dzie%C5%84%20${DAY_NUM}%3A`
);
html = html.replace(
  /Z%20Bibli%C4%85%20za%20Pan%20Brat%20%E2%80%94%20Dzie%C5%84%2063[^"']+/g,
  encodeURIComponent(`Z Biblią za Pan Brat — Dzień ${DAY_NUM}: ${TITLE} (${READING})`)
);

// 5.2 Nawigacja i okruszki
html = html.replace(
  /<span class="text-amber-400 font-semibold">Dzień 63<\/span>/,
  `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`
);

const nav63Regex =
  /<a href="\/akademia\/kurscodzienny\/dzien-62"[\s\S]*?<\/a>\s*(?:<a href="\/akademia\/kurscodzienny\/dzien-64"[\s\S]*?<\/a>|<span class="px-3 py-1\.5 rounded-lg bg-zinc-900\/50[\s\S]*?<\/span>\s*<\/span>)/;
const nav64Block = `<a href="/akademia/kurscodzienny/dzien-63" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień 63</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień 65 (Piątek) →</span>
        </span>`;
if (!nav63Regex.test(html)) {
  throw new Error('Nie znaleziono bloku nawigacji Dnia 63 w szablonie');
}
html = html.replace(nav63Regex, nav64Block);

// 5.3 Hero i grafika
html = html.replace(/<span>Dzień 63 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/2 GRUDNIA 2026 • ŚRODA/g, DATE_SHORT_UPPER);
html = html.replace(
  /<h1 class="[^"]+">[\s\S]*?<\/h1>/,
  `<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`
);
html = html.replace(
  /<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/,
  `<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`
);
html = html.replace(
  /alt="Dzień 63:[^"]*"/,
  `alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`
);
html = html.replace(
  /<span>James Tissot,[^<]*<\/span>/,
  `<span>${IMG_CAPTION}</span>`
);
html = html.replace(/Czytanie: Wj 33:1–23/g, `Czytanie: ${READING}`);

// 5.4 Werset pamięciowy i Myśl przewodnia
html = html.replace(
  /<!-- WERSET PAMIĘCIOWY Z KOPIOWANIEM -->[\s\S]*?<!-- MYŚL PRZEWODNIA -->/,
  `<!-- WERSET PAMIĘCIOWY Z KOPIOWANIEM -->
      <div class="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 flex items-start justify-between gap-4">
        <div class="space-y-1">
          <div class="text-xs uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5">
            <i class="fa-solid fa-bookmark"></i>
            <span>Werset do zapamiętania</span>
          </div>
          <p class="font-serif italic text-base sm:text-lg text-white">
            ${MEMORY_VERSE_QUOTE}
          </p>
          <p class="text-xs text-zinc-400 font-semibold">— ${MEMORY_REF}</p>
        </div>
        <button
          onclick="navigator.clipboard.writeText('„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}'); this.innerHTML = '<i class=\\'fa-solid fa-check\\'></i> Skopiowano'; setTimeout(() => this.innerHTML = '<i class=\\'fa-regular fa-copy\\'></i> Kopiuj', 2000);"
          class="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 shrink-0 min-h-[44px]"
          title="Kopiuj werset do schowka"
        >
          <i class="fa-regular fa-copy"></i>
          <span>Kopiuj</span>
        </button>
      </div>

      <!-- MYŚL PRZEWODNIA -->`
);

html = html.replace(
  /<strong class="text-brand-gold uppercase tracking-wider block mb-1">Myśl przewodnia lekcji:<\/strong>[\s\S]*?<\/div>/,
  `<strong class="text-brand-gold uppercase tracking-wider block mb-1">Myśl przewodnia lekcji:</strong>\n        ${THEME}\n      </div>`
);

// 5.5 Zanim otworzysz Biblię
html = html.replace(
  /<!-- LESSON BODY CONTENT[^>]*-->/,
  `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 03.12.2026) -->`
);
html = html.replace(
  /<article class="kc-card">[\s\S]*?<\/article>/,
  `<article class="kc-card">
        <div class="flex items-center gap-3 text-amber-400 text-xs font-bold uppercase tracking-widest mb-3">
          <i class="fa-solid fa-compass"></i>
          <span>Zanim otworzysz Biblię</span>
        </div>
        <h2 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Podróż przez 66 Ksiąg Pisma Świętego
        </h2>
        <div class="space-y-4 text-sm sm:text-base leading-relaxed text-zinc-300 font-serif">
          <p>
            Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie <strong>66 ksiąg Biblii</strong> — miesiąc po miesiącu, księga po księdze, każdego dnia jeden fragment Pisma.
          </p>
          <p>
            Dziś jest <strong class="text-white">Dzień 64</strong>: Księga Wyjścia, <strong class="text-brand-gold">${READING}</strong>. Po rozbiciu pierwszych kamiennych tablic Bóg nie przekreśla swojego ludu — nakazuje wyciosać dwie nowe tablice i w obłoku na górze Synaj ogłasza Mojżeszowi swoje imię pełne miłosierdzia, łaski i prawdy.
          </p>
          <p>
            Zanim przejdziesz do komentarza, przeczytaj spokojnie trzydzieści pięć wersetów w przekładzie UBG. Zwróć uwagę na słowa z wersetów 6–7, na modlitwę Mojżesza o przebaczenie i dziedzictwo, na nakaz odpoczynku siódmego dnia nawet podczas orania i żniwa oraz na lśniącą skórę twarzy Mojżesza i zasłonę, którą zdejmował przed PANEM.
          </p>
          <a href="/mojabiblia?book=EXO&chapter=34" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 text-xs font-extrabold uppercase tracking-wider hover:from-amber-400 hover:to-amber-500 transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`
);

// 5.6 Tekst Pisma Świętego
html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Wj 33:1–23/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=EXO&chapter=33/g, `/mojabiblia?book=EXO&chapter=34`);
html = html.replace(/\/mojabiblia\?book=EXO&amp;chapter=33/g, `/mojabiblia?book=EXO&amp;chapter=34`);
html = html.replace(
  /<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/,
  `<div class="kc-prose-reading">\n        ${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n\n      <!-- KLUCZE JĘZYKOWE`
);

// 5.7 Klucze Językowe & Kody Stronga
const strongChips64 = `<span class="strong-chip"><span class="strong-id">H7349</span> <span class="strong-orig">רַחוּם (rachum)</span> — miłosierny, pełen głębokiego współczucia — „Bóg miłosierny i litościwy” (Wj 34:6)</span>
          <span class="strong-chip"><span class="strong-id">H2587</span> <span class="strong-orig">חַנּוּן (channun)</span> — litościwy, łaskawy — pochylający się nad słabym (Wj 34:6)</span>
          <span class="strong-chip"><span class="strong-id">H750/H639</span> <span class="strong-orig">אֶרֶךְ אַפַּיִם (erekh appayim)</span> — nieskory do gniewu, cierpliwy (Wj 34:6)</span>
          <span class="strong-chip"><span class="strong-id">H2617</span> <span class="strong-orig">חֶסֶד (chesed)</span> — łaska, wierna miłość przymierza — „bogaty w miłosierdzie” (Wj 34:6–7)</span>
          <span class="strong-chip"><span class="strong-id">H571</span> <span class="strong-orig">אֱמֶת (emet)</span> — prawda, niezawodna wierność — „bogaty w miłosierdzie i prawdę” (Wj 34:6)</span>
          <span class="strong-chip"><span class="strong-id">H7067</span> <span class="strong-orig">קַנָּא (qanna)</span> — zazdrosny — wyłączna miłość przymierza (Wj 34:14)</span>
          <span class="strong-chip"><span class="strong-id">H1285</span> <span class="strong-orig">בְּרִית (berit)</span> — przymierze — odnowione przymierze PANA z Izraelem (Wj 34:10, 27–28)</span>
          <span class="strong-chip"><span class="strong-id">H7160</span> <span class="strong-orig">קָרַן (qaran)</span> — lśnić, promieniować światłem — „skóra jego twarzy lśniła” (Wj 34:29–35)</span>
          <span class="strong-chip"><span class="strong-id">H4533</span> <span class="strong-orig">מַסְוֶה (masweh)</span> — zasłona — zasłona na twarzy Mojżesza (Wj 34:33–35)</span>`;

html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Wj 33:1–23\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(
  /Poniższe terminy hebrajskie tworzą osnowę teologiczną 33\. rozdziału Księgi Wyjścia[\s\S]*?<\/p>/,
  `Poniższe terminy hebrajskie tworzą osnowę teologiczną 34. rozdziału Księgi Wyjścia (miłosierdzie, litość, cierpliwość, wierna łaska, prawda, zazdrosna miłość Boga, przymierze, blask i zasłona):</p>`
);
html = html.replace(
  /<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/,
  `<div class="flex flex-wrap gap-2">\n          ${strongChips64}\n        </div>\n      </section>\n\n      <!-- THEOLOGICAL EXEGESIS`
);

// 5.8 Egzegeza (5 części, 45 punktów)
html = html.replace(
  /Pięć części studium Wj 33:1–23 \(45 punktów analitycznych\)/g,
  `Pięć części studium ${READING} (45 punktów analitycznych)`
);

const exegesis64 = `<!-- CZĘŚĆ I -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">I</span>
            NOWE TABLICE I SAMOTNE WEJŚCIE NA GÓRĘ SYNAJ (WJ 34:1–4)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>1. Wj 34:1:</strong> „Wyciosaj sobie dwie kamienne tablice, podobne do pierwszych” — tym razem przygotowanie kamienia powierza się Mojżeszowi: odnowa przymierza łączy Bożą łaskę z ludzkim posłuszeństwem.</p>
            <p><strong>2. Wj 34:1:</strong> „Napiszę na tych tablicach słowa, które były na pierwszych tablicach, które stłukłeś” — Boże przykazania nie zostają złagodzone z powodu upadku ludu.</p>
            <p><strong>3. Wj 34:2:</strong> „Bądź gotów jutro rano i wstąp rankiem na górę Synaj” — spotkanie z Bogiem domaga się gotowości serca i porannej gorliwości.</p>
            <p><strong>4. Wj 34:3:</strong> „Niech nikt nie wchodzi z tobą” — nawet po przebaczeniu góra Synaj pozostaje strefą świętości Boga; nawet stada nie mogą się paść naprzeciwko niej.</p>
            <p><strong>5. Wj 34:4:</strong> Posłuszeństwo bez zwłoki — Mojżesz wyciosuje tablice, wstaje rano i bierze je w ręce, wchodząc na szczyt góry.</p>
            <p><strong>6. Wj 34:1–4:</strong> Droga powrotu po kryzysie — Bóg nie odrzuca sługi po rozbiciu pierwszych tablic, lecz otwiera drogę odbudowy przymierza.</p>
          </div>
        </div>

        <!-- CZĘŚĆ II -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
            IMIĘ PANA: MIŁOSIERDZIE, PRAWDA I SPRAWIEDLIWOŚĆ (WJ 34:5–9)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>7. Wj 34:5:</strong> „PAN zstąpił w obłoku, stanął tam z nim” — Bóg sam wypowiada swoje imię, wypełniając obietnicę daną Mojżeszowi dzień wcześniej.</p>
            <p><strong>8. Wj 34:6:</strong> „PAN, PAN” — podwójne ogłoszenie imienia JHWH podkreśla powagę i osobistą bliskość Boga przymierza.</p>
            <p><strong>9. Wj 34:6:</strong> „Bóg miłosierny i litościwy” (<em>rachum we-channun</em>) — Boży autoportret zaczyna się od tkliwego współczucia i niezasłużonej łaskawości.</p>
            <p><strong>10. Wj 34:6:</strong> „Nieskory do gniewu” (<em>erekh appayim</em>) — Bóg nie wybucha złością, lecz cierpliwie daje czas na nawrócenie (por. 2 P 3:9).</p>
            <p><strong>11. Wj 34:6:</strong> „Bogaty w miłosierdzie i prawdę” (<em>rav-chesed we-emet</em>) — wierna miłość przymierza łączy się nierozłącznie z prawdą i niezawodnością.</p>
            <p><strong>12. Wj 34:7:</strong> „Zachowujący miłosierdzie nad tysiącami” — Boża łaska sięga tysiąckrotnie dalej niż sąd nad trzecim i czwartym pokoleniem (por. Wj 20:5–6).</p>
            <p><strong>13. Wj 34:7:</strong> „Przebaczający nieprawość, przestępstwo i grzech” — trzy hebrajskie określenia obejmują każdą postać winy, którą Bóg przebacza skruszonemu sercu.</p>
            <p><strong>14. Wj 34:7:</strong> „Lecz nieusprawiedliwiający winnego” — Święty Bóg nie lekceważy grzechu i nie uwalnia od sądu trwającego w buncie bez pokuty.</p>
            <p><strong>15. Wj 34:7:</strong> „Nawiedzający nieprawość ojców na synach... do trzeciego i czwartego pokolenia” — grzech powielany w rodzinie niesie skutki na kolejne pokolenia (por. Ez 18:20).</p>
            <p><strong>16. Wj 34:8:</strong> „Mojżesz spiesznie pochylił się do ziemi i oddał pokłon” — jedyną właściwą odpowiedzią na objawienie charakteru Boga jest pokorne uwielbienie.</p>
            <p><strong>17. Wj 34:9:</strong> „Niech Pan idzie, proszę, pośród nas... Wybacz nasze nieprawości i nasz grzech, a weź nas za dziedzictwo” — wstawiennik włącza się w pokutę ludu.</p>
            <p><strong>18. Lb 14:18; Ps 86:15; Jon 4:2:</strong> Kanon wyznania wiary — słowa z Wj 34:6–7 stają się najczęściej powtarzanym opisem Boga w całym Starym Testamencie.</p>
          </div>
        </div>

        <!-- CZĘŚĆ III -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
            ODNOWIENIE PRZYMIERZA I ZAKAZ BAŁWOCHWALSTWA (WJ 34:10–17)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>19. Wj 34:10:</strong> „Oto ustanowię przymierze” — Bóg odpowiada na modlitwę pełnym odnowieniem przymierza i zapowiedzią niezwykłych cudów.</p>
            <p><strong>20. Wj 34:10–11:</strong> „Straszne będzie to, co uczynię z tobą” — PAN sam wyprowadzi sześć narodów Kanaanu przed obliczem swojego ludu.</p>
            <p><strong>21. Wj 34:12:</strong> „Strzeż się, abyś nie zawarł przymierza z obywatelami tej ziemi” — duchowy kompromis szybko zamienia się w „sidło” pośród wspólnoty.</p>
            <p><strong>22. Wj 34:13:</strong> „Zburzycie ich ołtarze, połamiecie ich bożki i wyrąbiecie ich święte gaje” — radykalne usunięcie pokusy bałwochwalstwa chroni wiarę ludu.</p>
            <p><strong>23. Wj 34:14:</strong> „PAN, którego imię jest Zazdrosny, jest Bogiem zazdrosnym” — oblubieńcza wierność Boga nie toleruje dzielenia serca z martwymi bożkami.</p>
            <p><strong>24. Wj 34:15–16:</strong> Przestroga przed duchowym nierządem i mieszanymi małżeństwami prowadzącymi do apostazji — miłość do Boga wymaga strzeżenia serca (por. 2 Kor 6:14).</p>
            <p><strong>25. Wj 34:17:</strong> „Nie będziesz czynił sobie odlewanych bożków” — wyraźne przypomnienie lekcji ze złotego cielca (Wj 32:4, 8).</p>
          </div>
        </div>

        <!-- CZĘŚĆ IV -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
            ZNAKI PRZYMIERZA: PIERWORODNI, SZABAT I TRZY ŚWIĘTA (WJ 34:18–26)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>26. Wj 34:18:</strong> Święto Przaśników w miesiącu Abib — coroczna pamięć o wyjściu z niewoli egipskiej w czystości i bez zakwasu.</p>
            <p><strong>27. Wj 34:19–20:</strong> Wykup pierworodnych synów oraz oślęcia za pomocą owcy — wszystko należy do PANA; nikt nie staje przed Nim z pustymi rękami.</p>
            <p><strong>28. Wj 34:21:</strong> „Odpoczniesz w czasie orania i w czasie żniwa” — Szabat nawet w najgorętszym okresie pracy sprawdza, czy ufamy Bogu bardziej niż własnej harówce.</p>
            <p><strong>29. Wj 34:22–23:</strong> Trzy doroczne święta pielgrzymie — Przaśników, Tygodni (pierwociny pszenicy) oraz Zbiorów na koniec roku gromadzą lud przed PANEM.</p>
            <p><strong>30. Wj 34:24:</strong> „Nikt nie będzie pożądał twojej ziemi” — Bóg osobiście chroni granice wiernego ludu, gdy mężczyźni pielgrzymują na święta.</p>
            <p><strong>31. Wj 34:25:</strong> Krew ofiary bez zakwasu i brak resztek z Paschy do rana — świętość ofiary nie znosi mieszania z zepsuciem.</p>
            <p><strong>32. Wj 34:26:</strong> Pierwociny plonów dla domu PANA oraz zakaz gotowania koźlęcia w mleku matki — wdzięczność wobec Dawcy i odcięcie od pogańskich obrzędów.</p>
          </div>
        </div>

        <!-- CZĘŚĆ V -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
            CZTERDZIEŚCI DNI, LŚNIĄCA TWARZ I WYPEŁNIENIE W CHRYSTUSIE (WJ 34:27–35)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>33. Wj 34:27:</strong> „Zapisz sobie te słowa” — przymierze zostaje utrwalone na piśmie jako pewna podstawa dla pokoleń.</p>
            <p><strong>34. Wj 34:28:</strong> Czterdzieści dni i nocy bez chleba i wody — w bezpośredniej bliskości Boga PAN podtrzymuje życie sługi i pisze Dziesięć Przykazań na tablicach.</p>
            <p><strong>35. Wj 34:29:</strong> „Mojżesz nie wiedział, że skóra jego twarzy lśniła” — prawdziwy blask duchowy jest owocem spotkania z Bogiem, a nie własnej pychy.</p>
            <p><strong>36. Wj 34:30–32:</strong> Aaron i lud boją się lśniącej świętości, lecz Mojżesz przywołuje ich łagodnie z powrotem i przekazuje słowa PANA.</p>
            <p><strong>37. Wj 34:33–35:</strong> Zasłona (<em>masweh</em>) przed ludem, brak zasłony przed Bogiem — przed PANEM Mojżesz staje z odsłoniętą twarzą.</p>
            <p><strong>38. J 1:14, 17:</strong> „Łaska i prawda przyszły przez Jezusa Chrystusa” — greckie <em>charis kai aletheia</em> odpowiada hebrajskiemu <em>chesed we-emet</em> z Wj 34:6.</p>
            <p><strong>39. Rz 3:25–26:</strong> Krzyż rozwiązuje napięcie z Wj 34:7 — na Golgocie Bóg okazuje sprawiedliwość i usprawiedliwia wierzącego w Jezusa.</p>
            <p><strong>40. 1 P 1:18–19:</strong> Wykup pierworodnych z Wj 34:20 wskazuje na drogocenną krew Chrystusa, Baranka bez skazy.</p>
            <p><strong>41. Mt 4:1–2; Łk 4:1–2:</strong> Tak jak Mojżesz pościł 40 dni na Synaju (Wj 34:28), tak Jezus pościł 40 dni na pustyni jako Pośrednik Nowego Przymierza.</p>
            <p><strong>42. Mt 17:2:</strong> Na górze przemienienia oblicze Jezusa zajaśniało własną chwałą jak słońce — nieskończenie przewyższając odbity blask twarzy Mojżesza.</p>
            <p><strong>43. Jr 31:33; 2 Kor 3:3:</strong> Nowe kamienne tablice z Wj 34:1 zapowiadają Nowe Przymierze, w którym Duch Boży pisze prawo na tablicach serc.</p>
            <p><strong>44. 2 Kor 3:7–14:</strong> Paweł wskazuje, że przemijający blask Mojżesza i zasłona na czytaniu Starego Przymierza znikają w Chrystusie.</p>
            <p><strong>45. 2 Kor 3:18:</strong> „My wszyscy z odsłoniętą twarzą, patrząc na chwałę Pana, przemieniamy się w ten sam obraz” — przywilej Mojżesza w namiocie staje się udziałem każdego wierzącego!</p>
          </div>
        </div>`;

html = html.replace(
  /<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/,
  `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">\n        ${exegesis64}\n        </div>\n      </section>\n\n      <!-- ── JEZUS W CENTRUM ── -->`
);

// 5.9 Jezus w Centrum (z poprawnym otwierającym <h3>!)
const jesus64 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Pełnia Łaski i Prawdy, Odnowiciel Przymierza i Chwała Bez Zasłony
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            <strong>1. Jezus Chrystus — Wcielone Objawienie Imienia PANA (Wj 34:6; J 1:14, 17):</strong> To, co Mojżesz usłyszał w obłoku jako „bogaty w miłosierdzie i prawdę”, przyszło do nas osobiście jako łaska i prawda w Jezusie Chrystusie.
          </p>
          <p>
            <strong>2. Jezus Chrystus — Krzyż Pogodzeniem Miłosierdzia i Sprawiedliwości (Wj 34:7; Rz 3:25–26):</strong> Bóg nie usprawiedliwia winnego przez zlekceważenie grzechu; na krzyżu Syn Boży wziął nasz wyrok, by Ojciec mógł przebaczyć grzesznikowi w pełni sprawiedliwie.
          </p>
          <p>
            <strong>3. Jezus Chrystus — Baranek Odkupujący Pierworodnych (Wj 34:19–20; 1 P 1:18–19):</strong> Wykup oślęcia przez owcę oraz wykup pierworodnych synów przypomina, że należymy do Boga dzięki ofierze niewinnego Baranka.
          </p>
          <p>
            <strong>4. Jezus Chrystus — Pośrednik Przymierza na Tablicach Serc (Wj 34:1, 28; Jr 31:33; 2 Kor 3:3):</strong> Mojżesz otrzymał odnowione tablice kamienne po 40 dniach postu; Chrystus po 40 dniach postu i dziele krzyża wypisuje swoje prawo Duchem Świętym w naszych sercach.
          </p>
          <p>
            <strong>5. Jezus Chrystus — Ten, Którego Twarz Jaśnieje Własną Chwałą (Wj 34:29; Mt 17:2; Hbr 1:3):</strong> Blask twarzy Mojżesza był tylko odbiciem chwały Pana, natomiast Jezus jest samym odblaskiem chwały Ojca.
          </p>
          <p>
            <strong>6. Jezus Chrystus — Ten, Który Zdejmuje Zasłonę i Przemienia Nas na Swój Obraz (Wj 34:33–35; 2 Kor 3:14–18):</strong> W Chrystusie nie musimy zakrywać lęku zasłoną — stajemy przed Bogiem z odsłoniętą twarzą i jesteśmy przemieniani przez Ducha Pańskiego.
          </p>
          <div class="pt-2">
            <a href="/mojabiblia?book=EXO&chapter=34" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 text-xs font-extrabold uppercase tracking-wider hover:from-amber-400 hover:to-amber-500 transition shadow-lg min-h-[44px]">
              <i class="fa-solid fa-book-open"></i>
              <span>Czytaj ${READING}</span>
            </a>
          </div>
        </div>`;

html = html.replace(
  /(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/,
  `$1${jesus64}\n      $2`
);

// 5.10 Sprawdź w Biblii (12 zestawień z pytaniami)
const compare64 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Sprawdź w Biblii — 12 Wersetów Porównawczych (${READING})
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 34:1 → Jr 31:31–33 (Nowe tablice a nowe serce)</strong>: Czym różni się odnowienie kamiennych tablic pod Synajem od wypisania prawa w sercu w Nowym Przymierzu?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 34:6 → J 1:14, 17 (Miłosierdzie i prawda → łaska i prawda)</strong>: Jak osoba i służba Jezusa potwierdzają każdy z przymiotów ogłoszonych Mojżeszowi?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 34:7 → Rz 3:25–26 (Przebaczający, lecz nieusprawiedliwiający winnego)</strong>: W jaki sposób krzyż Chrystusa rozwiązuje pozorną sprzeczność między miłosierdziem a sprawiedliwością?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 34:7 → Ez 18:19–20 (Skutki pokoleniowe a odpowiedzialność osobista)</strong>: Jak pogodzić ostrzeżenie przed skutkami grzechu ojców z obietnicą osobistej odpowiedzialności przed Bogiem?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 34:9 → Ef 1:11, 14 (Weź nas za dziedzictwo)</strong>: Co oznacza, że Bóg czyni grzeszny, lecz pokutujący lud swoim własnym dziedzictwem?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 34:12–16 → 2 Kor 6:14–17 (Oddzielenie od bożków)</strong>: Dlaczego przymierze z żywym Bogiem zawsze domaga się zerwania z duchowymi kompromisami?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 34:14 → Jk 4:4–5 (Bóg zazdrosny o serce człowieka)</strong>: Jak Boża „zazdrość” chroni człowieka przed duchową zdradą i zniewoleniem?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 34:20 → 1 P 1:18–19 (Wykup pierworodnych)</strong>: Dlaczego nie wolno było stanąć przed Bogiem z pustymi rękami i kto zapłacił cenę naszego wykupu?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 34:21 → Mk 2:27–28 (Odpoczynek w czasie orania i żniwa)</strong>: Dlaczego właśnie w najgorętszym okresie pracy Szabat sprawdza, komu naprawdę ufamy?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 34:28 → Mt 4:1–2 (Czterdzieści dni bez chleba i wody)</strong>: Co łączy post Mojżesza przed ogłoszeniem Prawa z postem Jezusa przed głoszeniem Ewangelii?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 34:29 → Mt 17:2 (Lśniąca twarz Mojżesza i oblicze Jezusa)</strong>: Na czym polega różnica między światłem odbitym na twarzy sługi a własnym blaskiem Syna?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 34:33–35 → 2 Kor 3:13–18 (Zasłona Mojżesza i odsłonięta twarz)</strong>: Co daje nam dziś śmiałość, by stawać przed Bogiem z odsłoniętą twarzą?</div>
        </div>`;

html = html.replace(
  /(<!-- ── SPRAWDŹ W BIBLII ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-magnifying-glass"><\/i>\s*<span>Porównaj wersety we własnym Piśmie Świętym<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── PRAWDA NA DZIŚ ── -->)/,
  `$1${compare64}\n      $2`
);

// 5.11 Prawda na dziś
const truth64 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          8 Prawd z Dnia 64 — nowe tablice, imię PANA i chwała bez zasłony — co zmienia się w moim patrzeniu
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. Po upadku z Bogiem jest droga powrotu:</strong> Rozbite tablice nie kończą historii — Bóg wzywa do wyciosania nowych i zaczyna z nami od nowa.</p>
          <p>• <strong>2. Charakter Boga to przede wszystkim miłosierdzie i prawda:</strong> PAN jest nieskory do gniewu, pełen współczucia, a zarazem nie lekceważy grzechu.</p>
          <p>• <strong>3. Miłosierdzie Boga wielokrotnie przewyższa sąd:</strong> Bóg zachowuje łaskę nad tysiącami pokoleń, pragnąc naszego nawrócenia.</p>
          <p>• <strong>4. Bliskość z Bogiem domaga się wierności bez bożków:</strong> Nie da się budować przymierza z PANEM, zachowując w życiu ołtarze kompromisu.</p>
          <p>• <strong>5. Szabat obowiązuje nawet w czasie orania i żniwa:</strong> Odpoczynek w Bogu jest wyznaniem wiary, że to On daje błogosławieństwo, a nie nasz pośpiech.</p>
          <p>• <strong>6. Czas sam na sam z Bogiem zostawia widoczny ślad:</strong> Twarz Mojżesza lśniła nie od autopromocji, lecz od przebywania przed obliczem PANA.</p>
          <p>• <strong>7. Przed Bogiem nie musimy zakładać maski ani zasłony:</strong> Tak jak Mojżesz zdejmował zasłonę przed PANEM, tak w Chrystusie stajemy przed Ojcem w szczerości.</p>
          <p>• <strong>8. W Jezusie Chrystusie łaska i prawda przemieniają serce od wewnątrz — z kamiennych tablic w żywe posłuszeństwo Ducha (2 Kor 3:18).</strong></p>
        </div>`;

html = html.replace(
  /(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/,
  `$1${truth64}\n      $2`
);

// 5.12 Pomyśl
const questions64 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Refleksja Osobista — Spójrz w Światło Słowa (${READING})
        </h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Która z cech imienia PANA z Wj 34:6–7 („miłosierny”, „litościwy”, „nieskory do gniewu”, „bogaty w miłosierdzie i prawdę”, „nieusprawiedliwiający winnego”) jest Ci dziś najbardziej potrzebna, a która budzi w Tobie największy respekt?</p>
          <p>2. Czy wierzysz, że po Twoich „rozbitych tablicach” Bóg nadal zaprasza Cię na górę, by napisać przymierze na nowo?</p>
          <p>3. Jakie „obce ołtarze” lub niezdrowe kompromisy w codziennych relacjach i nawykach musisz dziś zburzyć, aby nie stały się sidłem dla Twojej wiary (Wj 34:12–13)?</p>
          <p>4. Czy w najgorętszym czasie Twojej pracy („orania i żniwa”) potrafisz zaufać Bogu na tyle, by zatrzymać się na odpoczynek siódmego dnia (Wj 34:21)?</p>
          <p>5. Czy pamiętasz, że Bóg strzeże Twoich „granic” i spraw, gdy stawiasz na pierwszym miejscu spotkanie z Nim (Wj 34:24)?</p>
          <p>6. Czy inni ludzie mogą zauważyć w Twoim spokoju, łagodności i słowach odblask czasu spędzonego z Jezusem, tak jak Izrael zauważył blask twarzy Mojżesza?</p>
          <p>7. Przed kim lub przed czym zakładasz dziś duchową „zasłonę”, bojąc się szczerości przed Bogiem?</p>
          <p>8. W jaki sposób krzyż Jezusa Chrystusa (Rz 3:25–26) pozwala Ci jednocześnie brać grzech na poważnie i żyć w głębokiej pewności przebaczenia?</p>
        </div>`;

html = html.replace(
  /(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/,
  `$1${questions64}\n      $2`
);

// 5.13 Quiz nagłówek
html = html.replace(/20 Pytań z Wj 33 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Wj 34 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Wj 33/g, `Po przeczytaniu Wj 34`);

// 5.14 Twoja decyzja
const decision64 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Przyjmij Nowe Tablice i Stań Przed Bogiem Bez Zasłony!
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            Trzydziesty czwarty rozdział Księgi Wyjścia uczy nas dwóch prawd naraz: powagi Bożej świętości oraz niepojętej cierpliwości Bożego miłosierdzia. Bóg nie zlekceważył grzechu ze złotym cielcem, a jednak dał Mojżeszowi dwie nowe tablice i ogłosił swoje imię jako PAN miłosierny i litościwy, bogaty w łaskę i prawdę.
          </p>
          <p>
            Podejmij dziś świadomą decyzję: nie chowaj się ze swoimi upadkami za zasłoną wstydu ani nie zawieraj przymierza z bożkami tego świata. Wróć z odsłoniętą twarzą przed oblicze Jezusa Chrystusa, zaufaj Jego odkupieniu na krzyżu i pozwól Mu pisać swoje Słowo w Twoim sercu!
          </p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">
              „Panie Jezu Chryste, Ty jesteś pełnią miłosierdzia i prawdy Ojca! Oddaję Ci moje rozbite postanowienia, odrzucam wszelkie bożki mojego serca i staję przed Tobą bez zasłony. Odnów we mnie swoje przymierze i przemieniaj mnie każdego dnia na swój obraz!”
            </p>
          </div>
        </div>`;

html = html.replace(
  /(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/,
  `$1${decision64}\n      $2`
);

// 5.15 Modlitwa (3 akapity wg Wytycznych GPT)
html = html.replace(/<span>Modlitwa na 2 grudnia<\/span>/g, `<span>Modlitwa na 3 grudnia</span>`);
const prayer64 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Modlitwa o Odnowienie Przymierza, Czyste Serce i Odsłonięte Oblicze
        </h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          <p>
            Wszechmogący Ojcze w niebie! Dziękujemy Ci za trzydziesty czwarty rozdział Księgi Wyjścia — za łaskę dwóch nowych tablic, za Twoje cierpliwe zaproszenie o poranku na górę Synaj oraz za objawienie Twojego imienia jako Boga miłosiernego, litościwego, nieskorego do gniewu i bogatego w miłosierdzie i prawdę. Dziękujemy Ci, że po upadku nie przekreślasz swojego ludu, lecz w miłosierdziu odnawiasz z nami przymierze.
          </p>
          <p>
            Przepraszamy Cię, Panie, za chwile, gdy zawieraliśmy ciche kompromisy z bożkami wygody, lęku lub pochwały ludzkiej, oraz za momenty, w których nie potrafiliśmy zaufać Ci i odpocząć w czasie naszego „orania i żniwa”. Przepraszamy za każdą zasłonę wstydu lub rutyny, którą kładliśmy między naszym sercem a Twoim obliczem.
          </p>
          <p>
            Panie Jezu Chryste, na Twoim krzyżu spotkały się sprawiedliwość i miłosierdzie, a przez Ciebie otrzymujemy łaskę i prawdę bez miary. Wypisz swoje Słowo Duchem Świętym na tablicach naszych serc, strzeż nas w tym czwartkowym dniu i spraw, by blask Twojej obecności rozjaśniał nasze słowa i czyny ku Twojej chwale. Amen!
          </p>
        </div>`;

html = html.replace(
  /(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/,
  `$1${prayer64}\n      $2`
);

// 5.16 Zadania na dziś (7 zadań)
const tasks64 = `<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>1. Przeczytaj cały rozdział Wj 34:1–35 w przekładzie UBG i zapamiętaj werset Wj 34:6 z imieniem PANA.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>2. Przeanalizuj uczciwie jedno miejsce w swoim życiu, które wymaga dziś „nowych tablic” — powierz je Bogu w szczerej modlitwie.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>3. Nazwij jedną rzecz, nawyk lub kompromis, który odciąga Twoje serce od wyłącznej czci Boga, i usuń go jak pogański ołtarz (Wj 34:13).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>4. Zaplanuj już dziś swój najbliższy dzień odpoczynku (Szabat / dzień Pański), powierzając Bogu sprawy „orania i żniwa” (Wj 34:21).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>5. Przeczytaj J 1:14–18 oraz 2 Kor 3:7–18 i podziękuj Jezusowi za odnowione przymierze bez zasłony.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>6. Rozwiąż wszystkie 20 pytań quizu z Wj 34, aby utrwalić objawienie imienia PANA, warunków przymierza i lśniącej twarzy Mojżesza.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>7. Oznacz Dzień 64 jako ukończony i okaż dziś jednej osobie cierpliwą łaskę oraz prawdę na wzór Wj 34:6.</span>
          </label>`;

html = html.replace(
  /(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/,
  `$1${tasks64}\n        $2`
);

// 5.17 Zapowiedź: Jutro (Dzień 65)
const tomorrow64 = `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
        <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
          JUTRO — 4 GRUDNIA 2026
        </div>
        <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
          DZIEŃ 65 — SZABAT I DOBROWOLNE DARY OCHOTNEGO SERCA NA PRZYBYTEK PANA (Wj 35:1–35)
        </h3>
        <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4 font-serif">
          Dzień 65: W trzydziestym piątym rozdziale Księgi Wyjścia Mojżesz zgromadzi cały lud po odnowieniu przymierza, przypomni święty odpoczynek szabatu i zaprosi każdego, „kto jest ochotnego serca”, do przyniesienia darów na budowę Przybytku — a Bóg napełni swoim Duchem Besaleela i Oholiaba!
        </p>
        <div class="flex items-center gap-3 flex-wrap">
          <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
            <span>Dostępne od północy (4 grudnia 2026)</span>
          </span>
          <a href="/akademia/kurscodzienny" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-bold uppercase tracking-wider transition min-h-[44px]">
            <span>Spis wszystkich dni →</span>
          </a>
          <a href="/wspieramto" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition min-h-[44px]">
            <i class="fa-solid fa-heart"></i>
            <span>WspieramTO — Budujemy Dom + Studio CC →</span>
          </a>
        </div>
      </section>`;

html = html.replace(
  /<!-- ── ZAPOWIEDŹ: JUTRO ── -->\s*<section class="p-6 rounded-2xl bg-\[#0E121A\][\s\S]*?<\/section>/,
  `<!-- ── ZAPOWIEDŹ: JUTRO ── -->\n      ${tomorrow64}`
);

// 5.18 JavaScript: QUIZ_DATA (20 pytań), DAY_KEY, completeDay64, TTS
const quizJsItems = quizItems.map(({ q, a, c }) => ({ q, a, c }));
const quizData64 = `// ── QUIZ LOGIC (20 PYTAŃ Z WJ 34:1–35) ──\n    const QUIZ_DATA = ${JSON.stringify(quizJsItems, null, 6)};`;

html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData64);
html = html.replace(
  /Doskonale! Znasz na wskroś 33\. rozdział Księgi Wyjścia!/g,
  `Doskonale! Znasz na wskroś 34. rozdział Księgi Wyjścia!`
);

html = html.replace(/kc_day63_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day63'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay63/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 63 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 63 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(
  /new SpeechSynthesisUtterance\("[^"]+"\)/,
  `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Wyjścia 34:6.")`
);

// Zapis 4 ścieżek Clean URLs w Akademii i Kursach dla Dnia 64
const cleanUrlPaths = [
  path.join(REPO, `akademia/kurscodzienny/dzien-${DAY_NUM}.html`),
  path.join(REPO, `akademia/kurscodzienny/dzien-${DAY_NUM}/index.html`),
  path.join(REPO, `kursy/kurscodzienny/dzien-${DAY_NUM}.html`),
  path.join(REPO, `kursy/kurscodzienny/dzien-${DAY_NUM}/index.html`),
];
for (const p of cleanUrlPaths) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html, 'utf8');
}
console.log('✅ Zapisano 4 ścieżki Clean URLs dla Dnia 64.');

// Zapis / synchronizacja paczki przedpublikacyjnej w kolejka-publikacji/kurs-codzienny/2026-12-03/
fs.mkdirSync(path.join(QUEUE_DIR, 'obrazy'), { recursive: true });
const queueImgPath = path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME);
fs.copyFileSync(repoImgPath, queueImgPath);
fs.writeFileSync(path.join(QUEUE_DIR, 'lekcja.html'), html, 'utf8');

const metaPath = path.join(QUEUE_DIR, 'meta.json');
const existingMeta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, 'utf8')) : {};
fs.writeFileSync(
  metaPath,
  JSON.stringify(
    {
      ...existingMeta,
      data: DATE_STR,
      dzien: DAY_NUM,
      karta: existingMeta.karta || {
        tytul: `Dzień ${DAY_NUM}: ${TITLE}`,
        opis: 'Mojżesz wyciosuje nowe tablice, PAN ogłasza swoje imię pełne miłosierdzia i prawdy oraz odnawia przymierze, a twarz Mojżesza lśni chwałą (Wj 34:1–35)',
      },
      pozostalosciSprawdzone: true,
    },
    null,
    2
  ),
  'utf8'
);

const rozwazanieJson = {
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
  tvScript: v4VideoText,
  ccnArticle: v5ArticleText,
  imageUrl: `https://polskieradio.cc/${IMG_REL_PATH}`,
  authorName: 'Cezary Rogowski',
  authorUid: 'cezaryrgowski',
  authorSlug: 'cezaryrgowski',
  publishedAt: `${DATE_STR}T05:00:00.000Z`,
  status: 'ready',
};

fs.writeFileSync(
  path.join(QUEUE_DIR, 'rozwazanie.json'),
  JSON.stringify(rozwazanieJson, null, 2),
  'utf8'
);

console.log(
  `✅ Zsynchronizowano kompletny pakiet przedpublikacyjny w kolejka-publikacji/kurs-codzienny/${DATE_STR}/ (lekcja.html, meta.json, rozwazanie.json, obrazy/${IMG_FILENAME})`
);
