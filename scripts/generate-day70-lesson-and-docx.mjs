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
const DAY_NUM = 70;
const DATE_STR = '2026-12-09';
const DATE_FORMATTED = '9 GRUDNIA 2026 R. (ŚRODA)';
const DATE_SHORT_UPPER = '9 GRUDNIA 2026 • ŚRODA';
const BOOK = 'KSIĘGA WYJŚCIA';
const READING = 'Wj 40:1–38';
const TITLE =
  'BÓG MIESZKA WŚRÓD SWOJEGO LUDU — WZNIESIENIE PRZYBYTKU I OBŁOK CHWAŁY PANA (FINAŁ WYJŚCIA)';
const SUBTITLE =
  'Pierwszego dnia pierwszego miesiąca drugiego roku Mojżesz ustawia Przybytek wraz ze wszystkimi sprzętami, składa pierwsze ofiary, obmywa i namaszcza Aarona i jego synów, a wtedy Obłok okrywa Namiot Zgromadzenia, Chwała PANA napełnia świątynię i prowadzi Izraela obłokiem za dnia oraz ogniem w nocy przez całą wędrówkę (Wj 40:1–38)';

const EXO40_PATH = path.join(REPO, 'data/bible/ubg-2025/EXO-040.json');
const exo40Data = JSON.parse(fs.readFileSync(EXO40_PATH, 'utf8'));
const verses = exo40Data.verses;
if (verses.length !== 38) {
  throw new Error(`EXO-040: oczekiwano 38 wersetów, znaleziono ${verses.length}`);
}

const vt = (n) => verses.find((v) => v.number === n).text.trim();

const MEMORY_VERSE_QUOTE = vt(34);
const MEMORY_REF = 'Księga Wyjścia 40:34 (UBG)';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;

const THEME =
  'Czterdziesty rozdział zamyka Księgę Wyjścia wspaniałym finałem: pierwszego dnia pierwszego miesiąca drugiego roku po wyjściu z Egiptu Mojżesz krok po kroku wznosi Przybytek, wkłada Świadectwo do Arki przykrytej przebłagalnią, ustawia stół z chlebem, zapala świecznik i wonne kadzidło na złotym ołtarzu, stawia ołtarz całopalenia i kadź z wodą do obmywania, a na końcu otacza całość dziedzińcem i namaszcza sprzęty oraz kapłanów (Wj 40:1–33). Osiem razy rozbrzmiewa pieczęć wiernego posłuszeństwa rozkazowi Bożemu. Gdy Mojżesz kończy dzieło, Obłok okrywa Namiot Zgromadzenia, a Chwała PANA tak potężnie napełnia Przybytek, że sam Mojżesz nie może wejść do środka (Wj 40:34–35). Odtąd przez całą wędrówkę Obłok PANA za dnia i Ogień nocą wyznaczają każdą chwilę postoju i wymarszu całego domu Izraela (Wj 40:36–38). W Jezusie Chrystusie obietnica ta osiąga swoją pełnię: Słowo stało się ciałem i „rozbiło swój przybytek” między nami pełne łaski i prawdy (J 1:14), aby przez Ducha Świętego uczynić ludzkie serca mieszkaniem Boga (1 Kor 6:19) aż po nowe stworzenie, gdzie „przybytek Boga jest z ludźmi” (Ap 21:3).';

const IMG_FILENAME = 'kc_day_70_oblok_chwaly_przybytku.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION =
  'Ilustracja biblijna Christian Culture Academy (2026) — Wzniesiony Przybytek PANA na pustyni Synaj, nad którym unosi się jasny Obłok i Ogień Chwały Bożej. Wj 40:1–38';
const QUEUE_DIR = path.join(REPO, `kolejka-publikacji/kurs-codzienny/${DATE_STR}`);

const queueImgSrc = path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME);
const repoImgPath = path.join(REPO, IMG_REL_PATH);
if (!fs.existsSync(repoImgPath) && fs.existsSync(queueImgSrc)) {
  fs.mkdirSync(path.dirname(repoImgPath), { recursive: true });
  fs.copyFileSync(queueImgSrc, repoImgPath);
}
if (!fs.existsSync(repoImgPath)) {
  throw new Error(`Brak grafiki Dnia 70: ${repoImgPath}`);
}

function buildVersesParagraphsHtml() {
  const sections = [
    {
      heading:
        'KSIĘGA WYJŚCIA 40:1–16 — Rozkaz PANA na Nowy Rok: porządek wzniesienia, namaszczenie sprzętów i kapłanów',
      from: 1,
      to: 16,
      extraClass: 'mb-4 pb-2 border-b border-brand-border/40',
    },
    {
      heading:
        'KSIĘGA WYJŚCIA 40:17–28 — Wzniesienie Przybytku pierwszego dnia: Arka, stół z chlebem, świecznik i złoty ołtarz kadzenia',
      from: 17,
      to: 28,
      extraClass: 'my-6 pt-4 pb-2 border-b border-brand-border/40',
    },
    {
      heading:
        'KSIĘGA WYJŚCIA 40:29–33 — Ołtarz całopalenia, kadź obmywania, dziedziniec i zakończenie pracy przez Mojżesza',
      from: 29,
      to: 33,
      extraClass: 'my-6 pt-4 pb-2 border-b border-brand-border/40',
    },
    {
      heading:
        'KSIĘGA WYJŚCIA 40:34–38 — Obłok i Chwała PANA napełniają Przybytek oraz prowadzą Izraela w dzień i w nocy',
      from: 34,
      to: 38,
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
            `<p><span class="verse-num">40:${v.number}</span> ${v.text}</p>`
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
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Siedemdziesiąty

**Czy wiesz, dlaczego na zakończenie całej Księgi Wyjścia nawet Mojżesz po ustawieniu każdej części Przybytku nie mógł wejść do środka Namiotu Zgromadzenia i dlaczego Obłok w dzień oraz Ogień w nocy decydowały o każdym kroku całego narodu?**

Zatrzymaj się w ten środowy poranek, dziewiątego grudnia dwa tysiące dwudziestego szóstego roku. Pomyśl przez chwilę o tym, ku czemu zmierzała cała długa droga od ucisku w Egipcie, przez Morze Czerwone i górę Synaj, aż po dzisiejszy finał drugiej księgi Pisma Świętego. Jak łatwo bowiem pomylić sam budynek czy religijną formę z żywą obecnością Boga, albo ruszać w życiowe decyzje w pośpiechu, nie pytając Stwórcy o kierunek! Tato, dlaczego w pierwszym dniu pierwszego miesiąca każesz najpierw poukładać w milczeniu każdą deskę, Arkę, świecznik i kadź obmywania, a dopiero potem zstępujesz w Obłoku Chwały, aby prowadzić swój lud krok po kroku przez pustynię?

W czterdziestym rozdziale Księgi Wyjścia Bóg wyznacza Mojżeszowi uroczysty początek nowego roku: pierwszego dnia pierwszego miesiąca drugiego roku ma stanąć Namiot Zgromadzenia. Mojżesz krok po kroku wznosi konstrukcję, wkłada tablice Świadectwa do Arki przykrytej przebłagalnią i zasłania ją zasłoną. Po północnej stronie ustawia stół z chlebem pokładnym, po południowej siedmioramienny świecznik z zapalonymi lampami, a przed zasłoną złoty ołtarz z wonnym kadzidłem. Na dziedzińcu przed wejściem stawia ołtarz całopalenia i składa pierwsze ofiary, a między Namiotem a ołtarzem umieszcza kadź z wodą, w której razem z Aaronem i jego synami obmywa ręce i nogi przed każdym zbliżeniem do służby. Wszystko zostaje poświęcone świętym olejkiem, aż wreszcie staje ogrodzenie dziedzińca i Mojżesz kończy całą pracę, wykonując ją dokładnie tak, jak nakazał Bóg. Natychmiast w tej samej chwili Obłok okrywa Namiot Zgromadzenia, a Chwała PANA napełnia Przybytek z taką mocą, że sam Mojżesz nie może wejść do środka. Odtąd przez całą wędrówkę Obłok PANA za dnia i Ogień w nocy spoczywają nad świątynią na oczach całego domu Izraela: gdy Obłok się wznosił, lud wyruszał w drogę; gdy nie unosił się, wszyscy spokojnie czekali na swoim miejscu.

Psychologia poczucia bezpieczeństwa i mądrego prowadzenia potwierdza, że człowiek odzyskuje wewnętrzny ład wtedy, gdy przestaje gonić za kontrolą całej przyszłości naraz, lecz uczy się stawiać kolejne kroki w zaufaniu i cierpliwym rytmie wyznaczonym z góry.

Prawda Królestwa uderza tu z wyzwalającą mocą Ewangelii! Księga Wyjścia nie kończy się pustym namiotem na piasku, ale Bogiem mieszkającym pośród swojego ludu! Ten sam Bóg w pełni czasów przyszedł jeszcze bliżej: apostoł Jan zapisał o Jezusie Chrystusie, że Słowo stało się ciałem i dosłownie rozbiło swój przybytek między nami, pełne łaski i prawdy! Jezus Chrystus jest prawdziwą Arką Przymierza, Chlebem Życia, Światłością Świata i naszym Orędownikiem, a przez Ducha Świętego czyni dzisiaj nasze ciała oraz cały Kościół swoją żywą świątynią! Ten, który prowadził Izraela obłokiem za dnia i ogniem nocą, doprowadzi każdego wierzącego aż do Nowego Jeruzalem, gdzie przybytek Boga będzie z ludźmi na wieki!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Wtedy obłok okrył Namiot Zgromadzenia, a chwała PANA napełniła przybytek.” (Księga Wyjścia, rozdział czterdziesty, werset trzydziesty czwarty, UBG)
„A obłok PANA był nad przybytkiem w ciągu dnia, w nocy zaś ogień był nad nim na oczach całego domu Izraela, w czasie całej ich wędrówki.” (Księga Wyjścia, rozdział czterdziesty, werset trzydziesty ósmy, UBG)

Zadanie Taktyczne:
Na swoim środowym posterunku odmów pokusy działania bez modlitwy i wyznaj z wiarą, że obecność Jezusa jest ważniejsza niż Twoje własne plany. Przeczytaj dziś spokojnie cały czterdziesty rozdział Księgi Wyjścia, podziękuj Bogu za całą przebytą dotąd księgę oraz powierz Jego kierownictwu jedną ważną decyzję tego tygodnia, czekając cierpliwie na znak Jego Obłoku zanim zrobisz kolejny krok.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Ojcze w niebie, dziękuję Ci za cały czterdziesty rozdział oraz za wspaniały finał całej Księgi Wyjścia — od niewoli w Egipcie aż po Przybytek napełniony Twoją Chwałą! Przepraszam Cię za chwile niecierpliwości, gdy chciałem wyprzedzać Twój Obłok własnym pośpiechem, oraz za próby budowania własnych planów bez zaproszenia Twojej obecności. Panie Jezu Chryste, Ty rozbiłeś swój przybytek pośród nas i mieszkasz w swoim ludu przez Ducha Świętego; oczyść moje serce jak w wodzie kadzi, zapal światło Twojego Słowa i prowadź mnie w tę środę bezpiecznie w dzień i w nocy aż do domu Ojca. Tobie chwała na wieki. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Zbuduj dziś swoje życie według wiernego wzoru Pisma Świętego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się światłem Ewangelii z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech PAN zastępów błogosławi Ci dzisiaj pokojem swojej bliskiej obecności w tę środę; niech Obłok Jego mądrości i Ogień Jego miłości prowadzą każdy Twój krok pod niebem Jezusa Chrystusa. Dobrego dnia! Podaj dalej.`;

if (/[0-9]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARD_PRODUKCYJNY: Wersja 1 TTS zawiera cyfry arabskie!');
}
if (/\b[IVXLCDM]+\b/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARD_PRODUKCYJNY: Wersja 1 TTS zawiera cyfry rzymskie!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 70 (9 grudnia 2026 r., Środa)
📖 Księga Wyjścia 40:1–38: Bóg Mieszka Wśród Swojego Ludu — Wzniesienie Przybytku i Obłok Chwały PANA (Finał Wyjścia)

Czy wiesz, dlaczego na zakończenie całej Księgi Wyjścia nawet Mojżesz po ustawieniu każdej części Przybytku nie mógł wejść do środka Namiotu Zgromadzenia i dlaczego Obłok w dzień oraz Ogień w nocy wyznaczały każdy wymarsz Izraela?

W 70. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) zamykamy Księgę Wyjścia jej uroczystym 40. rozdziałem (Wj 40:1–38: https://polskieradio.cc/mojabiblia?book=EXO&chapter=40). Pierwszego dnia pierwszego miesiąca drugiego roku od wyjścia z Egiptu Mojżesz wznosi konstrukcję Przybytku, wkłada Świadectwo do Arki przykrytej przebłagalnią, ustawia stół z chlebem po północnej stronie, zapala siedmioramienny świecznik po południowej i złoty ołtarz kadzenia przed zasłoną (Wj 40:1–28). Na dziedzińcu staje ołtarz całopalenia oraz kadź z wodą do obmywania rąk i nóg Mojżesza, Aarona i jego synów, wszystko zostaje namaszczone świętym olejkiem, aż wreszcie Mojżesz kończy dzieło zgodnie z ośmiokrotnie powtórzoną pieczęcią Bożego rozkazu (Wj 40:16–33). W chwili ukończenia pracy Obłok okrywa Namiot Zgromadzenia, a Chwała PANA napełnia Przybytek z taką mocą, że Mojżesz nie może wejść do środka; odtąd Obłok za dnia i Ogień nocą prowadzą cały dom Izraela w czasie całej wędrówki (Wj 40:34–38). Wybieraj dzisiaj świadomie: nie ruszaj w drogę bez Bożej obecności — w Chrystusie, który „rozbił swój przybytek” między nami (J 1:14), sam Bóg idzie przed Tobą każdego dnia!

Jezus mówi dziś do Ciebie:
• „Wtedy obłok okrył Namiot Zgromadzenia, a chwała PANA napełniła przybytek.” (Wj 40:34, UBG)
• „A Słowo stało się ciałem i mieszkało wśród nas (i widzieliśmy jego chwałę, chwałę jako jednorodzonego od Ojca), pełne łaski i prawdy.” (J 1:14, UBG)

Zadanie Taktyczne:
• Czytaj: Wj 40:1–38 oraz J 1:14, 1 Kor 6:19–20 i Ap 21:3–5.
• Wierz: Celem wybawienia z niewoli nie jest pusta religijna forma, ale żywa obecność Boga mieszkającego ze swoim ludem i prowadzącego nas krok po kroku w dzień i w nocy.
• Działaj: W środę podziękuj Bogu za całą 40-rozdziałową Księgę Wyjścia, uporządkuj w modlitwie jeden ważny obszar swojego serca i nie podejmuj dziś kluczowej decyzji w pośpiechu bez zapytania Pana o kierunek.

Studiuj pełny tekst UBG, 10 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-70

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 70 (Wj 40:34): „Wtedy obłok okrył Namiot Zgromadzenia, a chwała PANA napełniła przybytek.” Czytaj dziś finał Wyjścia Wj 40:1–38: polskieradio.cc/akademia/kurscodzienny/dzien-70`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi monumentalny widok ukończonego Przybytku na pustyni Synaj o brzasku nowego roku: białe zasłony dziedzińca, ołtarz całopalenia i miedziana kadź, a nad Namiotem Zgromadzenia świetlisty Obłok i słup Ognia Chwały PANA na oczach całego obozu Izraela. Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 70: BÓG MIESZKA WŚRÓD SWOJEGO LUDU — FINAŁ KSIĘGI WYJŚCIA (WJ 40:1–38)”.

[INTRO: WIELKI FINAŁ KSIĘGI WYJŚCIA]
Noemi: Dzień dobry w ten piękny środowy poranek! Witamy bardzo serdecznie wszystkich widzów Christian Culture TV w siedemdziesiątym dniu kursu „Z Biblią za Pan Brat” — dokładnie w wielkim finale całej czterdziestorozdziałowej Księgi Wyjścia!
Sara: Witaj Noemi, witamy Was wszystkich! Przez czterdzieści dni wędrowaliśmy z Izraelem z niewoli egipskiej, przez Morze Czerwone i górę Synaj, przez przykazania i projekt Przybytku — aż dochodzimy dziś do rozdziału czterdziestego, w którym wszystko staje na swoim miejscu!

[ANALIZA PROBLEMOWA: WZNIESIENIE PRZYBYTKU I CHWAŁA, KTÓRA WYPEŁNIŁA ŚWIĄTYNIĘ]
Noemi: Zobaczmy tę niesamowitą precyzję wersetów od pierwszego do trzydziestego trzeciego! Bóg wyznacza dokładny czas: pierwszy dzień pierwszego miesiąca drugiego roku od wyjścia z Egiptu. Mojżesz własnoręcznie ustawia deski i drążki namiotu, wkłada tablice Świadectwa do Arki pod przebłagalnię, stawia stół z chlebem po północnej stronie, świecznik z siedmioma lampami po południowej oraz złoty ołtarz z kadzidłem przed zasłoną!
Sara: A na dziedzińcu staje ołtarz całopalenia i kadź z wodą, w której Mojżesz, Aaron i jego synowie obmywają ręce i nogi przed każdym zbliżeniem do służby! Wszystko zostaje namaszczone świętym olejkiem. I aż osiem razy słyszymy potwierdzenie, że Mojżesz zrobił dokładnie tak, jak PAN rozkazał, aż werset trzydziesty trzeci mówi krótko: „I tak Mojżesz zakończył tę pracę”!
Noemi: I co dzieje się dokładnie w następnym wersecie? „Wtedy obłok okrył Namiot Zgromadzenia, a chwała PANA napełniła przybytek”! Majestat Boga był tak realny i potężny, że nawet Mojżesz nie mógł wejść do środka! A od tej chwili przez całą dalszą wędrówkę Obłok za dnia i Ogień w nocy prowadziły cały dom Izraela: ruszali tylko wtedy, gdy Obłok się unosił!

[SŁOWO ROZKAZU: SŁOWO ROZBIŁO SWÓJ PRZYBYTEK WŚRÓD NAS]
Sara: Cały ten finał Księgi Wyjścia rozkwita w Ewangelii Jana: „A Słowo stało się ciałem i mieszkało wśród nas” — po grecku dosłownie „rozbiło swój przybytek między nami”, pełne łaski i prawdy!
Noemi: Jezus Chrystus jest prawdziwym miejscem spotkania człowieka z Bogiem! A przez Ducha Świętego czyni dzisiaj nasze serca swoją świątynią i obiecuje w Apokalipsie, że u kresu dziejów rozbrzmi okrzyk nieba: „Oto przybytek Boga z ludźmi”!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jak zastosować czterdziesty rozdział Księgi Wyjścia w tę środę?
• Czytaj: czterdziesty rozdział Księgi Wyjścia oraz pierwszy rozdział Ewangelii Jana (werset czternasty) i dwudziesty pierwszy rozdział Apokalipsy.
• Wierz: Bóg nie wyprowadził Cię z niewoli po to, by zostawić Cię samego — On chce mieszkać pośrodku Twojego domu i prowadzić Cię krok po kroku swoim Duchem!
• Działaj: podziękuj dziś Bogu za całą Księgę Wyjścia i oddaj Mu jedną ważną decyzję tego tygodnia, nie ruszając naprzód przed znakiem Jego pokoju i Słowa!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się razem! Ojcze Niebieski, dziękujemy Ci za całą Księgę Wyjścia, za Twoją cierpliwość na pustyni i za ten wspaniały czterdziesty rozdział, w którym Twoja Chwała wypełniła Namiot Zgromadzenia!
Noemi: Panie Jezu Chryste, Ty rozbiłeś swój przybytek pośród nas i prowadzisz swój Kościół jak słup obłoku za dnia i ognia w nocy. Obmyj nasze serca, uporządkuj priorytety naszego życia i napełnij nasze domy Twoją obecnością i pokojem. W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech świadomość Bożej obecności nad Twoim życiem da Ci odwagę i pokój przez całą środę!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro w siedemdziesiątym pierwszym dniu kursu otwieramy kolejną księgę Biblii — Księgę Kapłańską!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: WZNIESIENIE PRZYBYTKU, TEOLOGIA OBŁOKU CHWAŁY (SZEKINA) I PROWADZENIE LUDU — FINAŁ KSIĘGI WYJŚCIA 40
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 9 grudnia 2026 r.

Czterdziesty rozdział Księgi Wyjścia (Wj 40:1–38) stanowi teologiczne i narracyjne zwieńczenie drugiej księgi Pięcioksięgu. Księga, która rozpoczęła się od ucisku i gorzkiej niewoli synów Izraela w Egipcie (Wj 1), kończy się w blasku Bożej chwały spoczywającej pośrodku wolnego, odkupionego narodu. Rozdział opisuje uroczyste wzniesienie i poświęcenie Przybytku w pierwszym dniu drugiego roku od Exodusu, zstąpienie Obłoku Chwały PANA oraz ustanowienie widzialnego przewodnictwa na całą wędrówkę przez pustynię.

1. Porządek wzniesienia, namaszczenie i ośmiokrotne posłuszeństwo (Wj 40:1–33)
> „I tak pierwszego miesiąca, drugiego roku, pierwszego dnia miesiąca, został wzniesiony przybytek.” — Księga Wyjścia 40:17 (UBG)

Data wyznaczona przez Boga — pierwszy dzień pierwszego miesiąca drugiego roku (Wj 40:2, 17) — ma głęboką wymowę kalendarzową i teologiczną: po roku od wyjścia z Egiptu następuje duchowy nowy początek uporządkowanego kultu. Przybytek (*mishkan*, מִשְׁכָּן, Strong H4908), zwany również Namiotem Zgromadzenia (*ohel moed*, אֹהֶל מוֹעֵד, Strong H168 i H4150), zostaje złożony w ścisłej sekwencji przestrzennej od wewnątrz na zewnątrz: najpierw tablice Świadectwa spoczywają w Arce pod przebłagalnią (*kapporet*, כַּפֹּרֶת, Strong H3727) za zasłoną (Wj 40:20–21), następnie stół z chlebem pokładnym po stronie północnej, świecznik z zapalonymi lampami po południowej oraz złoty ołtarz kadzenia przed zasłoną (Wj 40:22–28). Na dziedzińcu staje ołtarz całopalenia z pierwszymi ofiarami oraz kadź do obmywania rąk i nóg (*rachatz*, רָחַץ, Strong H7364; Wj 40:29–32). Całość oraz Aaron i jego synowie zostają poświęceni (*qadash*, קָדַשׁ, Strong H6942) olejkiem namaszczenia (*mishchah*, מִשְׁחָה, Strong H4888; Wj 40:9–15). Ośmiokrotne podkreślenie, że Mojżesz uczynił wszystko „jak PAN rozkazał” (Wj 40:16, 19, 21, 23, 25, 27, 29, 32), prowadzi do zdania podsumowującego: „I tak Mojżesz zakończył tę pracę” (Wj 40:33) — stanowiącego wyraźną paralelę do ukończenia dzieła stworzenia w Rdz 2:1–2.

2. Obłok okrywający Namiot i Chwała PANA napełniająca Przybytek (Wj 40:34–35)
> „Wtedy obłok okrył Namiot Zgromadzenia, a chwała PANA napełniła przybytek.” — Księga Wyjścia 40:34 (UBG)

Natychmiast po zakończeniu montażu ludzkiego dzieła przychodzi odpowiedź Boga: Obłok (*anan*, עָנָן, Strong H6051) okrywa zewnętrzną część Namiotu, a Chwała PANA (*kavod*, כָּבוֹד, Strong H3519) wypełnia wnętrze Przybytku do tego stopnia, że nawet Mojżesz — który wcześniej wstępował na szczyt Synaju — nie mógł wejść do środka (Wj 40:35). Zjawisko to powtórzy się później podczas poświęcenia świątyni Salomona (1 Krl 8:10–11) oraz w wizji świątyni niebieskiej (Iz 6:1–4; Ap 15:8). Bóg potwierdza w ten sposób, że nie jest lokatorem uwięzionym przez ludzką architekturę, lecz suwerennym Panem przyjmującym posłuszną służbę i zamieszkującym wśród swojego ludu.

3. Obłok w dzień i ogień nocą: teologia drogi i zaufania (Wj 40:36–38)
> „A obłok PANA był nad przybytkiem w ciągu dnia, w nocy zaś ogień był nad nim na oczach całego domu Izraela, w czasie całej ich wędrówki.” — Księga Wyjścia 40:38 (UBG)

Końcowe wersety księgi (Wj 40:36–38) przechodzą od jednorazowego wydarzenia inauguracji do stałego rytmu codziennej wędrówki (*massa*, מַסָּע, Strong H4550). Gdy obłok unosił się znad Przybytku, Izraelici zwijali obóz i wyruszali; jeśli obłok pozostawał na miejscu, nie ruszali ani kroku (Wj 40:36–37). Połączenie Obłoku za dnia i Ognia (*esh*, אֵשׁ, Strong H784) w nocy przypomina słup z Wj 13:21–22, teraz jednak zintegrowany na stałe ze świątynią pośrodku obozu. Cały dom Izraela widział na własne oczy, że Bóg wyzwolenia jest jednocześnie Bogiem codziennego prowadzenia.

4. Perspektywa Chrystocentryczna: Od Przybytku na Synaju do Wcielenia i Nowego Jeruzalem
Nowy Testament ukazuje w Wj 40 bezpośrednie tło tajemnicy Wcielenia. Ewangelista Jan pisze w J 1:14, że Słowo stało się ciałem i „mieszkało” (gr. *eskenosen* — dosłownie: „rozbiło swój namiot/przybytek”) wśród nas, a uczniowie oglądali Jego chwałę (*doxa*, odpowiednik hebrajskiego *kavod*). Sam Jezus nazwał swoje ciało prawdziwą świątynią (J 2:19–21), przez swoją ofiarę otworzył wierzącym dostęp do Miejsca Najświętszego (Hbr 9:11–12; 10:19–20), a w Dniu Pięćdziesiątnicy posłał ogień Ducha Świętego na Kościół jako żywą świątynię Boga (1 Kor 6:19; Dz 2:3–4). Zwieńczeniem tej linii zbawienia będzie odnowione stworzenie w Ap 21:3, gdzie po usunięciu zasłony grzechu Bóg i Baranek staną się wieczną światłością oraz przybytkiem pośród odkupionej ludzkości.

📌 PODSUMOWANIE REDAKCYJNE CCN:
Księga Wyjścia 40:1–38 zamyka historię wyjścia z Egiptu teologią zamieszkania Boga pośród swojego ludu: porządek i posłuszeństwo przygotowują miejsce, lecz dopiero Chwała PANA nadaje im życie i kierunek. Dla wierzących w Chrystusa finał Księgi Wyjścia pozostaje obietnicą, że Ten, który wybawia z niewoli, prowadzi nas obłokiem i ogniem swojego Słowa przez każdy etap ziemskiej pielgrzymki aż do wieczności.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

// ── 2. QUIZ: 20 PYTAŃ Z WJ 40:1–38 (100% ZGODNE Z UBG-2025) ──
const quizItems = [
  {
    q: '1. Którego dnia PAN rozkazał Mojżeszowi wystawić Przybytek, czyli Namiot Zgromadzenia (Wj 40:2, 17)?',
    a: [
      'Czternastego dnia pierwszego miesiąca wieczorem',
      'Pierwszego dnia pierwszego miesiąca (drugiego roku)',
      'Siódmego dnia trzeciego miesiąca na Synaju',
      'Dziesiątego dnia siódmego miesiąca',
    ],
    c: 1,
    note: 'Wj 40:2, 17: „W pierwszym dniu, pierwszego miesiąca, wystawisz przybytek, czyli Namiot Zgromadzenia.” oraz „I tak pierwszego miesiąca, drugiego roku, pierwszego dnia miesiąca, został wzniesiony przybytek.”',
  },
  {
    q: '2. Co Mojżesz miał postawić w Przybytku na początku i czym to zakryć według Wj 40:3?',
    a: [
      'Stół z chlebami pokładnymi i nakryć go złotą blachą',
      'Arkę świadectwa i zakryć ją zasłoną',
      'Świecznik siedmioramienny i osłonić go skórami',
      'Ołtarz miedziany i otoczyć go kołkami',
    ],
    c: 1,
    note: 'Wj 40:3: „I postawisz tam arkę świadectwa, i zakryjesz ją zasłoną.”',
  },
  {
    q: '3. Co miał Mojżesz wnieść do Namiotu po ustawieniu stołu według Wj 40:4?',
    a: [
      'Miedzianą kadź i dwa sznury błękitne',
      'Świecznik i zapalić jego lampy',
      'Ołtarz całopalenia i popiół',
      'Dwa kamienie onyksu i pektorał',
    ],
    c: 1,
    note: 'Wj 40:4: „Wstawisz stół i ustawisz na nim to, co należy; wniesiesz także świecznik i zapalisz jego lampy.”',
  },
  {
    q: '4. Gdzie według Wj 40:5 należało postawić złoty ołtarz do kadzenia?',
    a: [
      'Poza bramą dziedzińca wschodniego',
      'Przed arką świadectwa (przed zasłoną)',
      'Obok ołtarza całopalenia na dziedzińcu',
      'Za Arką Przymierza na zachodniej ścianie',
    ],
    c: 1,
    note: 'Wj 40:5, 26: „Postawisz też złoty ołtarz do kadzenia przed arką świadectwa i zawiesisz zasłonę przy wejściu do przybytku.”',
  },
  {
    q: '5. Gdzie ustawiono ołtarz całopalenia według Wj 40:6, 29?',
    a: [
      'Wewnątrz Miejsca Najświętszego obok Arki',
      'Przed wejściem do przybytku, czyli do Namiotu Zgromadzenia',
      'Na szczycie góry Synaj poza obozem',
      'Po północnej stronie wnętrza świątyni',
    ],
    c: 1,
    note: 'Wj 40:6: „Postawisz także ołtarz całopalenia przed wejściem do przybytku, do Namiotu Zgromadzenia.”',
  },
  {
    q: '6. Między jakimi obiektami postawiono kadź z wodą w Wj 40:7, 30?',
    a: [
      'Między stołem a świecznikiem we wnętrzu',
      'Między Namiotem Zgromadzenia a ołtarzem (całopalenia)',
      'Między Arką a złotym ołtarzem kadzenia',
      'Między dwoma słupami bramy obozowej',
    ],
    c: 1,
    note: 'Wj 40:7, 30: „Postawisz też kadź między Namiotem Zgromadzenia a ołtarzem i nalejesz do niej wody.”',
  },
  {
    q: '7. Czym Mojżesz miał namaścić Przybytek, ołtarz całopalenia i kadź, aby je poświęcić (Wj 40:9–11)?',
    a: [
      'Wodą źródlaną ze skały Horeb',
      'Olejkiem do namaszczania',
      'Wonnym winem ofiarnym',
      'Stopionym złotem z darów ludu',
    ],
    c: 1,
    note: 'Wj 40:9: „Potem weźmiesz olejek do namaszczania i namaścisz przybytek i wszystko, co w nim jest, i poświęcisz go ze wszystkimi jego naczyniami, a będzie święty.”',
  },
  {
    q: '8. Co należało uczynić przed obleczeniem Aarona i jego synów w święte szaty (Wj 40:12)?',
    a: [
      'Kazać im pościć przez siedem dni na pustyni',
      'Kazać im podejść przed wejście do Namiotu Zgromadzenia i umyć ich wodą',
      'Zaprowadzić ich na szczyt góry Synaj',
      'Rozdać im po jednej gałązce granatu',
    ],
    c: 1,
    note: 'Wj 40:12: „Potem każesz podejść Aaronowi i jego synom przed wejście do Namiotu Zgromadzenia i umyjesz ich wodą.”',
  },
  {
    q: '9. Czym miało być namaszczenie Aarona i jego synów według Wj 40:15?',
    a: [
      'Jednorazową funkcją tylko na czas wędrówki po Synaju',
      'Wiecznym kapłaństwem po wszystkie ich pokolenia',
      'Przywilejem ograniczonym wyłącznie do dni świąt paschalnych',
      'Pamiątką bez prawa składania ofiar',
    ],
    c: 1,
    note: 'Wj 40:15: „A ich namaszczenie będzie dla nich wiecznym kapłaństwem po wszystkie ich pokolenia.”',
  },
  {
    q: '10. Jak Wj 40:16 podsumowuje reakcję Mojżesza na polecenia Boga z wersetów 1–15?',
    a: [
      'Mojżesz odłożył wykonanie prac do następnego miesiąca',
      'Mojżesz uczynił więc wszystko, jak mu PAN rozkazał; tak uczynił',
      'Mojżesz zmienił kolejność ustawienia stołu i świecznika',
      'Mojżesz przekazał całe zadanie starszym plemion',
    ],
    c: 1,
    note: 'Wj 40:16: „Mojżesz uczynił więc wszystko, jak mu PAN rozkazał; tak uczynił.”',
  },
  {
    q: '11. Co Mojżesz włożył do Arki w Wj 40:20, zanim wniósł ją do Przybytku?',
    a: [
      'Siedem złotych lamp i czarę z manną',
      'Świadectwo, a także włożył drążki u arki i umieścił przebłagalnię z wierzchu na arce',
      'Chleby pokładne i olejek do namaszczania',
      'Księgę Rodzaju i kadzielnicę',
    ],
    c: 1,
    note: 'Wj 40:20: „Potem wziął świadectwo i włożył je do arki, i włożył drążki u arki, i umieścił przebłagalnię z wierzchu na arce.”',
  },
  {
    q: '12. Po której stronie Namiotu Zgromadzenia Mojżesz postawił stół, a po której świecznik (Wj 40:22, 24)?',
    a: [
      'Stół po stronie wschodniej, a świecznik po zachodniej',
      'Stół po północnej stronie przybytku, a świecznik naprzeciwko niego po stronie południowej',
      'Oba sprzęty ustawił na zewnątrz przed zasłoną bramy',
      'Stół w Miejscu Najświętszym, a świecznik na dziedzińcu',
    ],
    c: 1,
    note: 'Wj 40:22, 24: „Postawił też stół w Namiocie Zgromadzenia po północnej stronie przybytku przed zasłoną.” oraz „Postawił też świecznik w Namiocie Zgromadzenia naprzeciwko stołu, po południowej stronie przybytku.”',
  },
  {
    q: '13. Co Mojżesz położył na stole i co zapalił na złotym ołtarzu w Wj 40:23, 27?',
    a: [
      'Na stole sól i oliwę, a na złotym ołtarzu całopalenie z baranka',
      'Na stole poukładał chleby przed PANEM, a na złotym ołtarzu zapalił wonne kadzidło',
      'Na stole wodę do obmywania, a na ołtarzu drwa akacjowe',
      'Na stole bisiorowe szaty, a na ołtarzu olej do lamp',
    ],
    c: 1,
    note: 'Wj 40:23, 27: „I poukładał na nim chleby przed PANEM, jak PAN rozkazał Mojżeszowi.” oraz „I zapalił na nim wonne kadzidło, jak PAN rozkazał Mojżeszowi.”',
  },
  {
    q: '14. Jakie ofiary złożył Mojżesz na ołtarzu całopalenia w Wj 40:29?',
    a: [
      'Wyłącznie wonne kadzidło',
      'Całopalenie i ofiarę pokarmową',
      'Jedynie wodę z kadzi i chleby',
      'Same pierwociny owoców granatu',
    ],
    c: 1,
    note: 'Wj 40:29: „Postawił też ołtarz całopalenia u wejścia do przybytku, czyli do Namiotu Zgromadzenia, i złożył na nim całopalenie i ofiarę pokarmową, jak PAN rozkazał Mojżeszowi.”',
  },
  {
    q: '15. Kto i kiedy obmywał swoje ręce i nogi w wodzie z kadzi według Wj 40:31–32?',
    a: [
      'Wszyscy Izraelici raz w roku w dniu Paschy',
      'Mojżesz, Aaron i jego synowie — gdy wchodzili do Namiotu Zgromadzenia i gdy zbliżali się do ołtarza',
      'Jedynie lewici niosący deski i drążki w czasie marszu',
      'Wyłącznie Besaleel i Oholiab przed rozpoczęciem rzeźbienia',
    ],
    c: 1,
    note: 'Wj 40:31–32: „I Mojżesz, Aaron i jego synowie obmyli w niej swoje ręce i nogi. Gdy wchodzili do Namiotu Zgromadzenia i gdy zbliżali się do ołtarza, obmywali się, jak PAN rozkazał Mojżeszowi.”',
  },
  {
    q: '16. Co Mojżesz wystawił na sam koniec przed zakończeniem prac w Wj 40:33?',
    a: [
      'Nowe tablice kamienne w bramie obozu',
      'Dziedziniec dokoła przybytku i ołtarza oraz zawiesił zasłonę w bramie dziedzińca',
      'Dodatkowy namiot dla starszych Izraela',
      'Kamienny pomnik zwycięstwa nad Faraonem',
    ],
    c: 1,
    note: 'Wj 40:33: „Na koniec wystawił dziedziniec dokoła przybytku i ołtarza oraz zawiesił zasłonę w bramie dziedzińca. I tak Mojżesz zakończył tę pracę.”',
  },
  {
    q: '17. Co stało się natychmiast po tym, jak Mojżesz zakończył pracę przy Przybytku (Wj 40:34)?',
    a: [
      'Rozległ się głos trąb ze wszystkich dwunastu pokoleń',
      'Obłok okrył Namiot Zgromadzenia, a chwała PANA napełniła przybytek',
      'Zasłona w bramie rozdarła się na dwoje',
      'Ziemia pokryła się poranną manną wokół ołtarza',
    ],
    c: 1,
    note: 'Wj 40:34: „Wtedy obłok okrył Namiot Zgromadzenia, a chwała PANA napełniła przybytek.”',
  },
  {
    q: '18. Dlaczego Mojżesz nie mógł wejść do Namiotu Zgromadzenia w Wj 40:35?',
    a: [
      'Ponieważ drzwi zostały zamknięte na złote rygle od wewnątrz',
      'Bo spoczywał nad nim obłok, a chwała PANA napełniła przybytek',
      'Ponieważ zapomniał obmyć ręce i nogi w kadzi',
      'Ponieważ Aaron zabronił mu przekraczać próg namiotu',
    ],
    c: 1,
    note: 'Wj 40:35: „I Mojżesz nie mógł wejść do Namiotu Zgromadzenia, bo spoczywał nad nim obłok, a chwała PANA napełniła przybytek.”',
  },
  {
    q: '19. Co decydowało o tym, czy synowie Izraela wyruszali w drogę, czy pozostawali na miejscu (Wj 40:36–37)?',
    a: [
      'Decyzja większości starszych w obozie co siódmy dzień',
      'Wznoszenie się obłoku znad przybytku — wyruszali, gdy się wznosił, a nie wyruszali, gdy się nie unosił',
      'Kierunek wiatru pustynnego i położenie gwiazd',
      'Głos rogu z góry Synaj o świcie każdego miesiąca',
    ],
    c: 1,
    note: 'Wj 40:36–37: „A gdy obłok wznosił się znad przybytku, synowie Izraela wyruszali w swoje wędrówki. A jeśli obłok nie wznosił się, nie wyruszali aż do dnia, kiedy się unosił.”',
  },
  {
    q: '20. Co znajdowało się nad Przybytkiem w ciągu dnia, a co w nocy na oczach całego domu Izraela (Wj 40:38)?',
    a: [
      'Dym ofiarny za dnia i srebrny blask księżyca w nocy',
      'Obłok PANA w ciągu dnia, a w nocy ogień nad nim — w czasie całej ich wędrówki',
      'Tęcza przymierza za dnia i cisza ciemności w nocy',
      'Złoty sztandar Judy za dnia i pochodnie lewitów w nocy',
    ],
    c: 1,
    note: 'Wj 40:38: „A obłok PANA był nad przybytkiem w ciągu dnia, w nocy zaś ogień był nad nim na oczach całego domu Izraela, w czasie całej ich wędrówki.”',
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

Dziś jest Dzień 70: wielki finał Księgi Wyjścia (Wj 40:1–38). Wczoraj w rozdziale trzydziestym dziewiątym widzieliśmy ukończenie świętych szat arcykapłańskich, dwanaście kamieni z imionami Izraela na sercu Aarona oraz uroczysty przegląd wszystkich gotowych elementów Przybytku przed Mojżeszem. Wszystkie deski, zasłony, naczynia i szaty leżały już gotowe, ale nadal były tylko rozłożonymi częściami — aż do chwili, gdy Bóg wyznacza pierwszy dzień pierwszego miesiąca na wzniesienie i poświęcenie całego Namiotu Zgromadzenia.

Zanim przejdziesz do komentarza, przeczytaj uważnie trzydzieści osiem wersetów w przekładzie UBG. Zwróć uwagę na dokładną kolejność ustawiania sprzętów od najświętszego centrum na zewnątrz, na ośmiokrotną pieczęć posłuszeństwa Mojżesza, na moment zstąpienia Obłoku i Chwały PANA oraz na to, jak Obłok za dnia i Ogień nocą kończą Księgę Wyjścia obietnicą dalszej drogi.

TEKST PISMA ŚWIĘTEGO (UBG — ${READING})
${buildVersesDocxText()}

KLUCZE JĘZYKOWE & KODY STRONGA (${READING})
• H4908 — מִשְׁכָּן (mishkan): przybytek, mieszkanie Boga pośród ludu, od rdzenia shakan („zamieszkać”, Wj 40:2, 9, 34–35).
• H168 — אֹהֶל (ohel) i H4150 — מוֹעֵד (moed): Namiot Zgromadzenia — miejsce wyznaczonego spotkania Boga z ludem przymierza (Wj 40:2, 34–35).
• H3727 — כַּפֹּרֶת (kapporet): przebłagalnia na wierzchu Arki Świadectwa zakrytej zasłoną (Wj 40:20).
• H4888 — מִשְׁחָה (mishchah): olejek do namaszczania poświęcający Przybytek, ołtarz, kadź i kapłanów (Wj 40:9–15).
• H6942 — קָדַשׁ (qadash): poświęcić, oddzielić wyłącznie dla świętego Boga i Jego służby (Wj 40:9–13).
• H7364 — רָחַץ (rachatz): obmycie rąk i nóg wodą z kadzi przed wejściem do Namiotu i zbliżeniem do ołtarza (Wj 40:12, 31–32).
• H6051 — עָנָן (anan): obłok Bożej obecności okrywający Namiot Zgromadzenia i wskazujący czas marszu (Wj 40:34–38).
• H3519 — כָּבוֹד (kavod): chwała, ciężar majestatu i blask obecności PANA napełniający Przybytek (Wj 40:34–35).
• H784 — אֵשׁ (esh): ogień PANA świecący nad Przybytkiem nocą na oczach całego Izraela (Wj 40:38).
• H4550 — מַסָּע (massa): wędrówka, zwijanie obozu i ruszanie w drogę za przewodnictwem Obłoku (Wj 40:36–38).

ANALIZA EGZEGETYCZNA — 5 CZĘŚCI, 45 PUNKTÓW

CZĘŚĆ I — ROZKAZ NA PIERWSZY DZIEŃ NOWEGO ROKU: PORZĄDEK, NAMASZCZENIE I POSŁUSZEŃSTWO (WJ 40:1–16)
1. Wj 40:1–2 — „W pierwszym dniu, pierwszego miesiąca, wystawisz przybytek”: Bóg wyznacza dokładny początek nowego roku (rok 2. od Exodusu, por. Wj 12:2) — odkupienie z Egiptu zyskuje trwały dom spotkania z Bogiem.
2. Wj 40:2 — „przybytek, czyli Namiot Zgromadzenia”: Oba określenia łączą ideę Bożego zamieszkania (*mishkan*) z miejscem dialogu i spotkania (*ohel moed*).
3. Wj 40:3 — „postawisz tam arkę świadectwa, i zakryjesz ją zasłoną”: Plan Boży zaczyna się od centrum — od Arki z tablicami przymierza — ponieważ bez Słowa i przebłagania zewnętrzne mury są puste.
4. Wj 40:4 — „Wstawisz stół... wniesiesz także świecznik i zapalisz jego lampy”: Po najświętszym centrum pojawia się stół wspólnoty (chleb) oraz siedmioramienne światło objawienia w Miejscu Świętym.
5. Wj 40:5 — „złoty ołtarz do kadzenia przed arką świadectwa”: Modlitwa i wstawiennictwo (kadzidło) stają najbliżej zasłony Miejsca Najświętszego.
6. Wj 40:6 — „ołtarz całopalenia przed wejściem do przybytku”: Kto wchodzi z obozu do Boga, najpierw napotyka ofiarę krwi i przebaczenia przed samym progiem Namiotu.
7. Wj 40:7 — „kadź między Namiotem Zgromadzenia a ołtarzem i nalejesz do niej wody”: Po przebaczeniu przy ołtarzu następuje codzienne oczyszczenie wodą przed wejściem w służbę.
8. Wj 40:8 — „Wystawisz również i dziedziniec wokoło i zawiesisz zasłonę w bramie”: Ogrodzenie chroni świętość przestrzeni, a jedna brama wskazuje jedyną drogę przystępu wyznaczoną przez Boga.
9. Wj 40:9–11 — Potrójne namaszczenie olejkiem (*mishchah*): Przybytku i sprzętów wnętrza (w. 9), ołtarza całopalenia jako „najświętszego ołtarza” (w. 10) oraz kadzi z podstawą (w. 11) — bez Ducha Bożego nawet najpiękniejsze sprzęty pozostają tylko drewnem i metalem.
10. Wj 40:12 — „każesz podejść Aaronowi i jego synom... i umyjesz ich wodą”: Przed założeniem świętych szat kapłani potrzebują całkowitego obmycia przez pośrednika (por. J 13:8–10; Tt 3:5).
11. Wj 40:13–15 — „Obleczesz Aarona w święte szaty i namaścisz go”: Powierzenie wiecznego kapłaństwa „po wszystkie ich pokolenia” opiera się na oczyszczeniu, przyobleczeniu i namaszczeniu, nie na ludzkich zasługach.
12. Wj 40:16 — „Mojżesz uczynił więc wszystko, jak mu PAN rozkazał; tak uczynił”: Pierwsza z ośmiu formuł wierności w Wj 40 — Mojżesz nie wyprzedza projektu ani go nie skraca.

CZĘŚĆ II — WZNIESIENIE NAMIOTU, ARKA, CHLEBY, ŚWIECZNIK I ZŁOTY OŁTARZ (WJ 40:17–28)
13. Wj 40:17 — „pierwszego miesiąca, drugiego roku, pierwszego dnia miesiąca, został wzniesiony przybytek”: Po miesiącach przygotowań i modlitwy przychodzi dzień realizacji obietnicy danej w Wj 25:8 („a zamieszkam pośród nich”).
14. Wj 40:18–19 — „Mojżesz wystawił przybytek, podstawił jego podstawki, postawił deski, włożył drążki i postawił jego słupy”: Fundament ze srebrnych podstawek (odkupienie, por. Wj 38:27) utrzymuje całą strukturę namiotu pod czterema warstwami okryć (druga formuła posłuszeństwa).
15. Wj 40:20 — „wziął świadectwo i włożył je do arki”: Kamienne tablice Dekalogu spoczywają bezpiecznie wewnątrz Arki Przymierza, a nad nimi leży złota przebłagalnia (*kapporet*) — miłosierdzie osłania sprawiedliwe wymagania Prawa!
16. Wj 40:21 — „wniósł arkę do przybytku, i zawiesił zasłonę zakrywającą”: Święta obecność zostaje oddzielona zasłoną z cherubinami (trzecia formuła posłuszeństwa), ucząc czci przed świętym Bogiem (Hbr 9:8).
17. Wj 40:22–23 — „stół... po północnej stronie przybytku... poukładał na nim chleby przed PANEM”: Dwanaście chlebów pokładnych nieustannie leży przed obliczem Boga jako znak troski o wszystkie dwanaście pokoleń (czwarta formuła posłuszeństwa).
18. Wj 40:24–25 — „świecznik... naprzeciwko stołu, po południowej stronie... Zapalił też lampy przed PANEM”: Światło siedmioramiennego świecznika oświeca stół chlebów — Słowo i Duch Boży rozjaśniają pokarm duchowy ludu (piąta formuła posłuszeństwa).
19. Wj 40:26–27 — „złoty ołtarz... przed zasłoną; I zapalił na nim wonne kadzidło”: Pierwszy dym modlitwy wznosi się ku Bogu bezpośrednio z wnętrza świątyni (szósta formuła posłuszeństwa).
20. Wj 40:28 — „zawiesił zasłonę u wejścia do przybytku”: Zamknięcie wejścia do Namiotu kończy urządzenie samego sanktuarium.
21. Wj 40:17–28 — Teologia centrum: Kolejność ustawiania od Arki do progu uczy, że życie wierzącego buduje się od najgłębszego spotkania z Bogiem w sercu ku codziennej posłudze na zewnątrz.

CZĘŚĆ III — DZIEDZINIEC, OBMYWANIE I UKOŃCZENIE PRACY MOJŻESZA (WJ 40:29–33)
22. Wj 40:29 — „ołtarz całopalenia u wejścia... złożył na nim całopalenie i ofiarę pokarmową”: Natychmiast po otwarciu kultu zostają złożone pierwsza ofiara całkowitego oddania (*olah*) i ofiara dziękczynna (*minchah*) — siódma formuła posłuszeństwa.
23. Wj 40:30 — „umieścił kadź między Namiotem Zgromadzenia a ołtarzem i nalał do niej wody”: Woda obmycia stoi dokładnie pomiędzy miejscem ofiary a progiem świętej obecności.
24. Wj 40:31–32 — „Mojżesz, Aaron i jego synowie obmyli w niej swoje ręce i nogi”: Nawet sam Mojżesz — największy prorok Izraela — nie był wyjęty spod obowiązku codziennego oczyszczenia przy każdym zbliżaniu do ołtarza (ósma formuła posłuszeństwa).
25. Wj 40:33 — „wystawił dziedziniec dokoła przybytku i ołtarza oraz zawiesił zasłonę w bramie dziedzińca”: Oddzielenie przestrzeni świętej od zwykłego obozu staje się widocznym świadectwem dla wszystkich pokoleń rozłożonych wokół.
26. Wj 40:33 — „I tak Mojżesz zakończył tę pracę”: Zaskakująca paralela do Rdz 2:2 („ukończył Bóg dnia siódmego dzieło swoje”) oraz Wj 39:32 — praca podjęta z wiarą i w posłuszeństwie zostaje doprowadzona do pełnego końca.
27. Wj 40:16–33 vs Wj 32:1–6 — Od złotego cielca do Przybytku: Ten sam naród, który zaledwie kilka miesięcy wcześniej uległ bałwochwalstwu pod Synajem, po pokucie i przyjęciu łaski stoi teraz w jedności wokół namiotu Boga!
28. Wj 40:1–33 — Ośmiokrotna wierność: Osiem potwierdzeń posłuszeństwa (w. 16, 19, 21, 23, 25, 27, 29, 32) tworzy „ósemkę nowego początku” u progu nowego roku Izraela.

CZĘŚĆ IV — OBŁOK OKRYWA NAMIOT, CHWAŁA NAPEŁNIA PRZYBYTEK I PROWADZI PRZEZ PUSTYNIĘ (WJ 40:34–38)
29. Wj 40:34 — „Wtedy obłok okrył Namiot Zgromadzenia, a chwała PANA napełniła przybytek”: Bóg natychmiast odpowiada na wierność ludu! To nie lud zaprasza pusty symbol, lecz sam Bóg zstępuje ze szczytu Synaju (Wj 24:16) do środka obozu!
30. Wj 40:34 — Różnica między Obłokiem (*anan*) a Chwałą (*kavod*): Z zewnątrz obóz widzi zasłaniający obłok miłosierdzia, a wnętrze świątyni przepełnia oślepiający blask Bożego majestatu (Szekina).
31. Wj 40:35 — „I Mojżesz nie mógł wejść do Namiotu Zgromadzenia”: Ten sam Mojżesz, który rozmawiał z Bogiem na górze i sam ustawił wszystkie sprzęty, zatrzymuje się przed bramą w świętej bojaźni — Boża obecność przewyższa każdego człowieka (por. 1 Krl 8:10–11; 2 Krn 5:14; Iz 6:1–5).
32. Wj 40:35 — Napięcie prowadzące do Księgi Kapłańskiej: Skoro nawet Mojżesz nie mógł wejść do Namiotu pełnego Chwały, powstaje pytanie „jak grzeszny człowiek może przystąpić do Świętego Boga?” — na które odpowie od jutra Księga Kapłańska (Kpł 1:1)!
33. Wj 40:36 — „gdy obłok wznosił się znad przybytku, synowie Izraela wyruszali w swoje wędrówki”: Prowadzenie Boga nie jest jednorazowym cudem z przeszłości, lecz dynamicznym towarzyszeniem w codziennych zmianach drogi.
34. Wj 40:37 — „A jeśli obłok nie wznosił się, nie wyruszali aż do dnia, kiedy się unosił”: Wiara polega nie tylko na ruszaniu naprzód, ale także na pokornym czekaniu, gdy Bóg nie daje jeszcze zielonego światła (por. Lb 9:15–23).
35. Wj 40:38 — „obłok PANA był nad przybytkiem w ciągu dnia, w nocy zaś ogień był nad nim”: W skwarze pustynnego dnia Bóg daje cień obłoku, a w mroku i chłodzie nocy — światło i ciepło ognia (por. Ps 105:39; Iz 4:5–6).
36. Wj 40:38 — „na oczach całego domu Izraela, w czasie całej ich wędrówki”: Nie tylko kapłani, ale każdy mężczyzna, kobieta i dziecko w całym obozie widzieli na własne oczy, że Bóg jest pośród nich — od pierwszej aż do ostatniej mili wędrówki!

CZĘŚĆ V — WYPEŁNIENIE W JEZUSIE CHRYSTUSIE I ŻYCIU KOŚCIOŁA (ST → NT)
37. J 1:14 — Słowo rozbiło swój przybytek: Greckie *eskenosen* („zamieszkało / rozbiło namiot”) jest bezpośrednim echem *mishkan* z Wj 40 — Jezus Chrystus jest Przybytkiem Boga pośród ludzi, a w Nim oglądamy chwałę (*doxa / kavod*) Ojca!
38. J 2:19–21; Kol 2:9 — Świątynia Ciała Chrystusa: W Jezusie mieszka cieleśnie cała pełnia Bóstwa; Jego śmierć i zmartwychwstanie czynią Go jedynym trwałym miejscem spotkania Boga z ludźmi.
39. Hbr 9:11–12; Hbr 10:19–20 — Przejście przez zasłonę: Gdy w Wj 40:35 nawet Mojżesz nie mógł wejść do Przybytku, Chrystus przez własną krew wszedł raz na zawsze do niebieskiego Miejsca Najświętszego i otworzył nam nową, żywą drogę przez zasłonę!
40. J 6:35; J 8:12; Ap 8:3–4 — Sprzęty w osobie Zbawiciela: Jezus jest prawdziwym Chlebem Życia (stół), Światłością Świata (świecznik), Barankiem Ofiarnym (ołtarz) i naszym Orędownikiem zanoszącym modlitwy świętych (złoty ołtarz).
41. Tt 3:5; Ef 5:26 — Obmycie w kadzi i namaszczenie Duchem (Wj 40:9–15, 30–32): Kąpiel odrodzenia i namaszczenie Duchem Świętym (1 J 2:20, 27) oczyszczają wierzących do królewskiego kapłaństwa (1 P 2:9).
42. 1 Kor 6:19; 2 Kor 6:16 — Kościół i ciało wierzącego jako świątynia Ducha Świętego: Obłok i Ogień Chwały nie spoczęły już tylko na namiocie ze skór, lecz w dniu Pięćdziesiątnicy zamieszkały wewnątrz wierzących (Dz 2:1–4)!
43. Rz 8:14; Ga 5:25 — Prowadzenie za Obłokiem dzisiaj: Jak Izrael ruszał i zatrzymywał się za Obłokiem PANA, tak synowie Boży są prowadzeni przez Ducha Świętego i światło Pisma Świętego (Ps 119:105).
44. 1 Kor 10:1–4 — Przestroga i pociecha wędrówki: Wszyscy byli pod obłokiem i wszyscy pili z duchowej Skały — a tą Skałą był Chrystus, który towarzyszy Kościołowi na pustyni tego świata.
45. Ap 21:3, 22–23 — Ostateczny finał całej Biblii: Historia zaczęta w ogrodzie Eden, odnowiona w Wj 40:34–38 i objawiona w J 1:14 kończy się okrzykiem wieczności: „Oto przybytek Boga z ludźmi, i będzie mieszkał z nimi”!

JEZUS W CENTRUM — SŁOWO, KTÓRE ROZBIŁO SWÓJ PRZYBYTEK POŚRÓD NAS
1. Jezus Chrystus — Nasz Prawdziwy Przybytek i Chwała Ojca (Wj 40:34; J 1:14): To, co w Księdze Wyjścia było namiotem ze złota, tkanin i skór okrytym Obłokiem, w osobie Jezusa Chrystusa przybrało ludzkie ciało pełne łaski i prawdy.
2. Jezus Chrystus — Ten, Który Otworzył Zamknięte Wejście (Wj 40:35; Hbr 10:19–20): Tam, gdzie nawet Mojżesz musiał zostać przed progiem majestatu, Jezus przez swoją krew na krzyżu otworzył nam śmiały przystęp do Miejsca Najświętszego.
3. Jezus Chrystus — Pełnia Świętych Sprzętów Świątyni (Wj 40:20–32; J 6:35; J 8:12): On jest spełnieniem Arki (wypełnił Prawo i stał się naszą Przebłagalnią, Rz 3:25), Chlebem z nieba, Światłem świata, Ofiarą i Wodą oczyszczającą.
4. Jezus Chrystus — Dawca Ognia i Namaszczenia Ducha Świętego (Wj 40:9–15, 38; Dz 2:3–4): Chrystus chrzci Duchem Świętym i ogniem, czyniąc wierzących królewskim kapłaństwem noszącym Jego obecność w codzienności.
5. Jezus Chrystus — Przewodnik Przez Pustynię Aż do Domu Ojca (Wj 40:36–38; J 14:6): Jak Obłok za dnia i Ogień nocą nie opuszczały Izraela ani na krok, tak Zmartwychwstały Pan obiecał: „Oto Ja jestem z wami po wszystkie dni aż do końca świata” (Mt 28:20).
6. Jezus Chrystus — Światłość Nowego Jeruzalem (Wj 40:38; Ap 21:3, 23): W odnowionym świecie sam Bóg i Baranek będą przybytkiem oraz wiecznym światłem pośród odkupionego ludu.

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Wj 40:2, 17 → Rdz 8:13 (Pierwszy dzień pierwszego miesiąca): Dlaczego Bóg często wiąże wielkie zwroty historii zbawienia (wyjście z arki, wzniesienie Przybytku) z pierwszym dniem nowego roku?
• Wj 40:9–15 → Dz 10:38; 1 J 2:20 (Namaszczenie olejkiem a namaszczenie Duchem): Co łączy starotestamentowe namaszczenie sprzętów i kapłanów z namaszczeniem Jezusa i Jego uczniów?
• Wj 40:20 → Rz 3:25; Hbr 9:4–5 (Tablice Świadectwa pod przebłagalnią): Co oznacza dla Ciebie prawda, że nad tablicami Prawa spoczywała złota przebłagalnia?
• Wj 40:22–25 → J 6:35; J 8:12 (Stół z chlebem i świecznik naprzeciwko siebie): W jaki sposób Słowo Boże (światło) i Chrystus (Chleb Życia) współpracują w Twoim codziennym wzroście?
• Wj 40:26–27 → Ps 141:2; Ap 8:3–4 (Złoty ołtarz i wonne kadzidło): Dlaczego modlitwa wierzących jest w Piśmie przyrównywana do kadzidła przed tronem Boga?
• Wj 40:30–32 → J 13:8–10; Tt 3:5 (Obmywanie rąk i nóg w kadzi): Czym różni się jednorazowe usprawiedliwienie przy ołtarzu od codziennego obmywania nóg z pyłu drogi?
• Wj 40:33 → Rdz 2:1–2; J 19:30 (Zakończenie pracy): Co łączy ukończenie stworzenia, ukończenie Przybytku przez Mojżesza i zawołanie Jezusa na krzyżu „Wykonało się”?
• Wj 40:34–35 → 1 Krl 8:10–11; 2 Krn 7:1–2 (Chwała PANA napełnia świątynię): Dlaczego ani Mojżesz w Przybytku, ani kapłani w świątyni Salomona nie mogli ustać przed Chwałą PANA?
• Wj 40:34 → J 1:14 (Słowo rozbiło swój przybytek): Jak Jezus Chrystus odpowiada na święty dystans z Wj 40:35, przychodząc zamieszkać pośród ludzi?
• Wj 40:36–37 → Lb 9:15–23 (Ruszanie i czekanie za Obłokiem): Co jest trudniejsze w Twoim życiu: wyruszyć, gdy Bóg wzywa, czy spokojnie zaczekać, gdy Obłok stoi w miejscu?
• Wj 40:38 → Ps 105:39; Iz 4:5–6 (Obłok za dnia i ogień w nocy): Jakiej ochrony i jakiego światła potrzebujesz dziś w „skwarze dnia” lub w „ciemności nocy” swoich zmagań?
• Wj 40:34–38 → Ap 21:3, 22–23 (Od Przybytku na Synaju do Nowego Jeruzalem): Jak finał Księgi Wyjścia zapowiada finał całej Biblii?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Celem mojego wyzwolenia jest społeczność z Bogiem: Chrystus nie wyprowadził mnie z grzechu po to, abym szedł sam, lecz aby ze mną zamieszkać.
• 2. Właściwy porządek daje duchową wolność: Najpierw Arka (Słowo i łaska w centrum), potem służba i obowiązki zewnętrzne.
• 3. Nawet najdoskonalsza struktura bez namaszczenia Bożego jest pusta: Potrzebuję codziennej obecności Ducha Świętego, a nie tylko poprawnych form.
• 4. Codzienne oczyszczenie jest niezbędne do służby: Jak kapłani myli ręce i nogi w kadzi, tak ja przychodzę do spowiedzi serca i Słowa Bożego przed każdym działaniem.
• 5. Prawdziwa bojaźń Boża rodzi pokorę, nie zuchwałość: Gdy Chwała PANA wypełnia miejsce, człowiek staje w milczeniu i uwielbieniu (Wj 40:35).
• 6. Posłuszeństwo w czekaniu jest równie ważne jak posłuszeństwo w działaniu: Nie ruszam przed Obłokiem PANA i nie ociągam się, gdy On wzywa naprzód (Wj 40:36–37).
• 7. Bóg nie zostawia swoich dzieci w ciemności: Obłok za dnia i Ogień nocą świadczą o całodobowej wierności Zbawiciela (Wj 40:38).
• 8. Każdy koniec etapu z Bogiem jest bramą do nowego początku (Wj 40:2, 17, 33).

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Co w Twoim sercu i domu przypomina dziś „pierwszy dzień pierwszego miesiąca” — od czego warto zacząć na nowo z Bogiem (Wj 40:2, 17)?
2. Czy w Twoim życiu na pierwszym miejscu stoi „Arka Świadectwa i Przebłagalnia” (osobista więź z Chrystusem i Jego Słowem), czy tylko zewnętrzny „dziedziniec” zajęć i aktywności?
3. Czego najbardziej potrzebujesz dzisiaj w codziennej modlitwie „obmyć w kadzi” przed przystąpieniem do swoich obowiązków (Wj 40:30–32)?
4. Kiedy ostatnio czułeś świętą bojaźń i podziw wobec majestatu Boga, który nie mieści się w naszych planach i schematach (Wj 40:35)?
5. Czy w swoich obecnych decyzjach (rodzinnych, zawodowych, służbowych) patrzysz na „Obłok PANA”, czy raczej ruszasz naprzód pod presją lęku lub pośpiechu (Wj 40:36–37)?
6. Jak reagujesz wtedy, gdy Bóg zatrzymuje Obłok i każe Ci cierpliwie czekać na jednym miejscu?
7. W jakiej „nocy” swojego życia najbardziej potrzebujesz dziś dostrzec Ogień Bożej obecności nad swoim domem (Wj 40:38)?
8. Czego najważniejszego nauczyła Cię cała 40-rozdziałowa Księga Wyjścia przez minione tygodnie naszego kursu?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z WJ 40:1–38)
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
Czterdziesty rozdział Księgi Wyjścia zamyka historię wyzwolenia z Egiptu obrazem o niesłychanej sile: Bóg nie chciał jedynie uwolnić swojego ludu z niewoli, On chciał pośród niego zamieszkać i prowadzić go na każdym kroku. Wszystko, co Mojżesz ustawił w posłuszeństwie Słowu, zostało ukoronowane zstąpieniem Obłoku i Chwały PANA.

Podejmij dziś świadomą decyzję na finał Księgi Wyjścia: oddaj stery swojego kalendarza, rodziny i pracy Temu, który w Jezusie Chrystusie rozbił swój przybytek pośród nas. Nie ruszaj przed Jego Obłokiem i zaufaj Mu w dzień i w nocy!

MOJA DECYZJA:
„Panie Jezu Chryste! Dziękuję Ci, że nie tylko wyprowadzasz mnie z niewoli, ale w swojej łasce mieszkasz ze mną i prowadzisz mnie jak Obłok za dnia i Ogień w nocy. Oddaję Ci dziś porządek mojego serca, pracy i domu. Chcę zaczynać każdy dzień przy Twoim Słowie, obmywać się w Twojej łasce i ruszać wyłącznie za Twoim prowadzeniem!”

MODLITWA NA 9 GRUDNIA 2026 R.
Wszechmogący Ojcze w niebie! Dziękujemy Ci z całego serca za całą czterdziestorozdziałową Księgę Wyjścia — za drogę od ciężkiej niewoli egipskiej, przez krew Baranka i przejście przez Morze Czerwone, aż po dzisiejszy finał, w którym Twój Obłok okrył Namiot Zgromadzenia, a Chwała PANA napełniła Przybytek! Dziękujemy Ci za wierność Mojżesza, który ustawił każdy sprzęt dokładnie tak, jak mu rozkazałeś.
Przepraszamy Cię, Panie, za chwile niecierpliwości, gdy próbowaliśmy wyprzedzać Twój Obłok własnymi decyzjami albo gdy w zabieganiu pomijaliśmy modlitwę i codzienne oczyszczenie serca przed służbą. Przepraszamy za każdy raz, kiedy ważniejsze były dla nas zewnętrzne formy niż Twoja żywa obecność.
Panie Jezu Chryste, Ty jako Słowo stałeś się ciałem i rozbiłeś swój przybytek pośród nas, pełen łaski i prawdy. Przez swoją krew otworzyłeś nam drogę poza zasłonę do serca Ojca, a przez Ducha Świętego mieszkasz w swoim Kościele. Napełnij dziś nasze domy swoją chwałą i pokojem, prowadź nas bezpiecznie w dzień i w nocy i przygotuj nasze serca na jutrzejsze otwarcie Księgi Kapłańskiej. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj cały rozdział Wj 40:1–38 w przekładzie UBG i zapamiętaj werset Wj 40:34 o Obłoku i Chwale PANA napełniającej Przybytek.
[ ] 2. Przeczytaj fragmenty J 1:14, 1 Kor 6:19–20 oraz Ap 21:3, widząc całą biblijną linię Bożego zamieszkania z człowiekiem.
[ ] 3. Zrób krótki rachunek wdzięczności za całą Księgę Wyjścia (Wj 1–40): zapisz w dzienniku lub notatniku jedną lekcję, która najbardziej zmieniła Twoje serce w trakcie jej lektury.
[ ] 4. Uporządkuj dziś świadomie jedną „przestrzeń serca lub domu” w duchu Wj 40:17–33 — najpierw modlitwa i Słowo, dopiero potem bieżące obowiązki.
[ ] 5. Powierz Bogu jedną konkretną decyzję lub plan na ten tydzień i obiecaj sobie nie działać impulsywnie, czekając w pokoju na prowadzenie Jego „Obłoku” (Wj 40:36–37).
[ ] 6. Zadzwoń lub napisz dziś słowo zachęty do kogoś, kto przeżywa „noc” zmagań, przypominając mu, że Ogień Chwały PANA czuwa nad wierzącymi także w ciemności (Wj 40:38).
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Wj 40 i oznacz Dzień 70 jako ukończony w Akademii Biblijnej.

JUTRO — 10 GRUDNIA 2026 R.
DZIEŃ 71 — GŁOS PANA Z NAMIOTU ZGROMADZENIA I OFIARA CAŁOPALNA (START KSIĘGI KAPŁAŃSKIEJ: KPŁ 1:1–17)
Jutro otwieramy trzecią księgę Pisma Świętego — Księgę Kapłańską! Bezpośrednio po tym, jak w Wj 40:35 Mojżesz nie mógł wejść do Namiotu napełnionego Chwałą, sam PAN zawoła do niego ze środka Namiotu Zgromadzenia (Kpł 1:1) i wskaże drogę ofiary przebłagania prowadzącą ku doskonałej Ofierze Jezusa Chrystusa!
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 70 (12 sekcji)...');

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
              size: 32,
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
  console.log(`⚠️ Folder Google Drive nie jest teraz zamontowany (${gdriveOutputsDir}) — zapisano lokalnie na Desktop.`);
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

// ── 5. BUDOWANIE PLIKU HTML LEKCJI (SZABLON DZIEŃ 65 = 24/24 WZÓR DNIA 1, PEŁNE 12 SEKCJI GPT) ──
console.log('🌐 Generuję plik HTML lekcji Dnia 70 (4 ścieżki Clean URLs + kolejka)...');
const template65Path = path.join(REPO, 'akademia/kurscodzienny/dzien-65.html');
let html = fs.readFileSync(template65Path, 'utf8');

// 5.1 Meta, tytuły i social share
html = html.replace(
  /<title>Dzień 65: [^<]+<\/title>/,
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
  /kc_day_65_szabat_dary_ochotnego_serca\.jpg(\?v=\d+)?/g,
  `${IMG_FILENAME}?v=20261209`
);

html = html.replace(/kurscodzienny%2Fdzien-65/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(/share=dzien-65/g, `share=dzien-${DAY_NUM}`);
html = html.replace(/Dzie%C5%84%2065%3A/g, `Dzie%C5%84%20${DAY_NUM}%3A`);

// 5.2 Nawigacja i okruszki
html = html.replace(
  /<span class="text-amber-400 font-semibold">Dzień 65<\/span>/,
  `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`
);

const nav65Regex =
  /<a href="\/akademia\/kurscodzienny\/dzien-64"[\s\S]*?<\/span>\s*<\/span>\s*<\/div>/;
const nav70Block = `<a href="/akademia/kurscodzienny/dzien-69" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień 69</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień 71 (Czwartek) →</span>
        </span>
      </div>`;
if (!nav65Regex.test(html)) {
  throw new Error('Nie znaleziono bloku nawigacji Dnia 65 w szablonie');
}
html = html.replace(nav65Regex, nav70Block);

// 5.3 Hero i grafika
html = html.replace(/<span>Dzień 65 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/4 GRUDNIA 2026 • PIĄTEK/g, DATE_SHORT_UPPER);
html = html.replace(
  /<h1 class="[^"]+">[\s\S]*?<\/h1>/,
  `<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`
);
html = html.replace(
  /<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/,
  `<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`
);
html = html.replace(
  /alt="Dzień 65:[^"]*"/,
  `alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`
);
html = html.replace(
  /<span>Ilustracja biblijna Christian Culture Academy \(2026\) — Izraelici z ochotnym sercem[^<]*<\/span>/,
  `<span>${IMG_CAPTION}</span>`
);
html = html.replace(/Czytanie: Wj 35:1–35/g, `Czytanie: ${READING}`);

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
  `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 09.12.2026) -->`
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
            Dziś jest <strong class="text-white">Dzień 70</strong>: wielki finał Księgi Wyjścia, <strong class="text-brand-gold">${READING}</strong>. Pierwszego dnia pierwszego miesiąca drugiego roku Mojżesz wznosi i namaszcza gotowy Przybytek wraz ze sprzętami i kapłanami, a wtedy Obłok i Chwała PANA napełniają Namiot Zgromadzenia na oczach całego domu Izraela.
          </p>
          <p>
            Zanim przejdziesz do komentarza, przeczytaj spokojnie trzydzieści osiem wersetów w przekładzie UBG. Zwróć uwagę na kolejność ustawiania sprzętów od Arki na zewnątrz, na ośmiokrotną pieczęć posłuszeństwa Mojżesza, na powód, dla którego nie mógł wejść do środka, oraz na Obłok za dnia i Ogień w nocy na całej dalszej drodze.
          </p>
          <a href="/mojabiblia?book=EXO&chapter=40" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`
);

// 5.6 Tekst Pisma Świętego
html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Wj 35:1–35/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=EXO&chapter=35/g, `/mojabiblia?book=EXO&chapter=40`);
html = html.replace(/\/mojabiblia\?book=EXO&amp;chapter=35/g, `/mojabiblia?book=EXO&amp;chapter=40`);
html = html.replace(
  /<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/,
  `<div class="kc-prose-reading">\n        ${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n\n      <!-- KLUCZE JĘZYKOWE`
);

// 5.7 Klucze Językowe & Kody Stronga
const strongChips70 = `<span class="strong-chip"><span class="strong-id">H4908</span> <span class="strong-orig">מִשְׁכָּן (mishkan)</span> — przybytek, mieszkanie Boga pośród ludu (Wj 40:2, 9, 34–35)</span>
          <span class="strong-chip"><span class="strong-id">H168</span> <span class="strong-orig">אֹהֶל (ohel)</span> — Namiot Zgromadzenia (z H4150 <em>moed</em>) — miejsce spotkania z Bogiem (Wj 40:2, 34)</span>
          <span class="strong-chip"><span class="strong-id">H3727</span> <span class="strong-orig">כַּפֹּרֶת (kapporet)</span> — przebłagalnia na Arce Świadectwa (Wj 40:20)</span>
          <span class="strong-chip"><span class="strong-id">H4888</span> <span class="strong-orig">מִשְׁחָה (mishchah)</span> — święty olejek namaszczenia sprzętów i kapłanów (Wj 40:9–15)</span>
          <span class="strong-chip"><span class="strong-id">H6942</span> <span class="strong-orig">קָדַשׁ (qadash)</span> — poświęcić, oddzielić wyłącznie dla świętego Boga (Wj 40:9–13)</span>
          <span class="strong-chip"><span class="strong-id">H7364</span> <span class="strong-orig">רָחַץ (rachatz)</span> — obmycie rąk i nóg wodą z kadzi przed służbą (Wj 40:12, 31–32)</span>
          <span class="strong-chip"><span class="strong-id">H6051</span> <span class="strong-orig">עָנָן (anan)</span> — obłok Bożej obecności okrywający Namiot i prowadzący w dzień (Wj 40:34–38)</span>
          <span class="strong-chip"><span class="strong-id">H3519</span> <span class="strong-orig">כָּבוֹד (kavod)</span> — chwała PANA napełniająca Przybytek (Wj 40:34–35)</span>
          <span class="strong-chip"><span class="strong-id">H784</span> <span class="strong-orig">אֵשׁ (esh)</span> — ogień PANA nad Przybytkiem nocą na oczach całego Izraela (Wj 40:38)</span>
          <span class="strong-chip"><span class="strong-id">H4550</span> <span class="strong-orig">מַסָּע (massa)</span> — wędrówka i wymarsz na znak Obłoku (Wj 40:36–38)</span>`;

html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Wj 35:1–35\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(
  /Poniższe terminy hebrajskie tworzą osnowę teologiczną 35\. rozdziału Księgi Wyjścia[\s\S]*?<\/p>/,
  `Poniższe terminy hebrajskie tworzą osnowę teologiczną 40. rozdziału Księgi Wyjścia (przybytek, namiot zgromadzenia, przebłagalnia, namaszczenie, obmycie, obłok, chwała PANA, ogień i wędrówka):</p>`
);
html = html.replace(
  /<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/,
  `<div class="flex flex-wrap gap-2">\n          ${strongChips70}\n        </div>\n      </section>\n\n      <!-- THEOLOGICAL EXEGESIS`
);

// 5.8 Egzegeza (5 części, 45 punktów)
html = html.replace(
  /Pięć części studium Wj 35:1–35 \(45 punktów analitycznych\)/g,
  `Pięć części studium ${READING} (45 punktów analitycznych)`
);

const exegesis70 = `<!-- CZĘŚĆ I -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">I</span>
            ROZKAZ NA NOWY ROK: PORZĄDEK, NAMASZCZENIE I POSŁUSZEŃSTWO (WJ 40:1–16)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>1. Wj 40:1–2:</strong> „W pierwszym dniu, pierwszego miesiąca, wystawisz przybytek” — Bóg wyznacza nowy początek roku na uroczyste ustanowienie swojego domu pośród odkupionego ludu.</p>
            <p><strong>2. Wj 40:2:</strong> „przybytek, czyli Namiot Zgromadzenia” — połączenie stałego zamieszkania Boga (<em>mishkan</em>) oraz miejsca żywego spotkania z człowiekiem (<em>ohel moed</em>).</p>
            <p><strong>3. Wj 40:3:</strong> „postawisz tam arkę świadectwa, i zakryjesz ją zasłoną” — układ zaczyna się od samego centrum (Słowo i przebłaganie), zanim powstaną zewnętrzne ściany.</p>
            <p><strong>4. Wj 40:4:</strong> „Wstawisz stół... wniesiesz także świecznik i zapalisz jego lampy” — wspólnota przy chlebie oraz niegasnące światło objawienia w Miejscu Świętym.</p>
            <p><strong>5. Wj 40:5:</strong> „złoty ołtarz do kadzenia przed arką świadectwa” — modlitwa i wstawiennictwo stoją najbliżej zasłony Miejsca Najświętszego.</p>
            <p><strong>6. Wj 40:6:</strong> „ołtarz całopalenia przed wejściem do przybytku” — droga do Boga zawsze prowadzi najpierw przez ofiarę przebaczenia u samego progu.</p>
            <p><strong>7. Wj 40:7:</strong> „kadź między Namiotem Zgromadzenia a ołtarzem” — po pojednaniu następuje codzienne obmycie wodą przed przystąpieniem do służby.</p>
            <p><strong>8. Wj 40:8:</strong> „dziedziniec wokoło i... zasłonę w bramie” — wyraźna granica świętości oraz jedna brama przystępu wyznaczona przez Stwórcę.</p>
            <p><strong>9. Wj 40:9–11:</strong> Potrójne namaszczenie olejkiem (<em>mishchah</em>) Przybytku, ołtarza i kadzi — nawet doskonałe dzieło rąk potrzebuje poświęcenia przez Ducha Bożego.</p>
            <p><strong>10. Wj 40:12:</strong> „każesz podejść Aaronowi i jego synom... i umyjesz ich wodą” — kapłan musi zostać oczyszczony, zanim założy szaty posługi (por. J 13:8–10).</p>
            <p><strong>11. Wj 40:13–15:</strong> Obleczenie i namaszczenie Aarona oraz synów na „wieczne kapłaństwo po wszystkie ich pokolenia” z daru Bożego powołania.</p>
            <p><strong>12. Wj 40:16:</strong> „Mojżesz uczynił więc wszystko, jak mu PAN rozkazał; tak uczynił” — pierwsza z ośmiu pieczęci wierności w rozdziale 40.</p>
          </div>
        </div>

        <!-- CZĘŚĆ II -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
            WZNIESIENIE NAMIOTU, ARKA, CHLEBY, ŚWIECZNIK I ZŁOTY OŁTARZ (WJ 40:17–28)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>13. Wj 40:17:</strong> „pierwszego miesiąca, drugiego roku, pierwszego dnia miesiąca, został wzniesiony przybytek” — wypełnienie obietnicy z Wj 25:8: „a zamieszkam pośród nich”.</p>
            <p><strong>14. Wj 40:18–19:</strong> Podstawki, deski, drążki, słupy i cztery warstwy okrycia — fundament odkupienia ze srebra podtrzymuje całą budowlę (2. formuła posłuszeństwa).</p>
            <p><strong>15. Wj 40:20:</strong> „wziął świadectwo i włożył je do arki... i umieścił przebłagalnię z wierzchu” — miłosierdzie przebłagalni (<em>kapporet</em>) spoczywa dokładnie nad kamiennymi tablicami Prawa.</p>
            <p><strong>16. Wj 40:21:</strong> „wniósł arkę do przybytku, i zawiesił zasłonę zakrywającą” — święty szacunek przed majestatem Boga do czasu ofiary Chrystusa (Hbr 9:8; 3. formuła posłuszeństwa).</p>
            <p><strong>17. Wj 40:22–23:</strong> Stół po północnej stronie i ułożone na nim chleby przed PANEM — znak nieustannej pamięci Boga o dwunastu pokoleniach (4. formuła posłuszeństwa).</p>
            <p><strong>18. Wj 40:24–25:</strong> Świecznik naprzeciwko stołu po południowej stronie i zapalone lampy — Boże światło rozjaśnia stół społeczności (5. formuła posłuszeństwa).</p>
            <p><strong>19. Wj 40:26–27:</strong> Złoty ołtarz przed zasłoną i pierwsze wonne kadzidło zapalone w świątyni (6. formuła posłuszeństwa).</p>
            <p><strong>20. Wj 40:28:</strong> Zasłona u wejścia do przybytku zamyka urządzenie wewnętrznego sanktuarium.</p>
            <p><strong>21. Wj 40:17–28:</strong> Kierunek od środka na zewnątrz — duchowe życie buduje się najpierw od ukrytej społeczności z Bogiem w Arce i kadzidle, a potem promieniuje na świat.</p>
          </div>
        </div>

        <!-- CZĘŚĆ III -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
            DZIEDZINIEC, OBMYWANIE I ZAKOŃCZENIE PRACY MOJŻESZA (WJ 40:29–33)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>22. Wj 40:29:</strong> Ołtarz całopalenia u wejścia oraz złożenie pierwszej ofiary całopalnej i pokarmowej (7. formuła posłuszeństwa).</p>
            <p><strong>23. Wj 40:30:</strong> Kadź z wodą umieszczona dokładnie między Namiotem Zgromadzenia a ołtarzem.</p>
            <p><strong>24. Wj 40:31–32:</strong> „Mojżesz, Aaron i jego synowie obmyli w niej swoje ręce i nogi” — również sam Mojżesz podlega codziennemu oczyszczeniu przed zbliżeniem do ołtarza (8. formuła posłuszeństwa).</p>
            <p><strong>25. Wj 40:33:</strong> Dziedziniec dokoła przybytku i zasłona w bramie wyznaczają widoczny dla wszystkich porządek świętej przestrzeni.</p>
            <p><strong>26. Wj 40:33:</strong> „I tak Mojżesz zakończył tę pracę” — echo finału stworzenia w Rdz 2:2: posłuszny człowiek kończy dzieło przygotowania domu Bożego.</p>
            <p><strong>27. Wj 40:16–33 vs Wj 32:1–6:</strong> Od buntu przy złotym cielcu do jedności wokół Przybytku — łaska przebaczenia podnosi naród do wiernej służby.</p>
            <p><strong>28. Wj 40:1–33:</strong> Ośmiokrotna wierność Mojżesza (w. 16, 19, 21, 23, 25, 27, 29, 32) otwiera „ósmy dzień” nowego początku pod panowaniem Boga.</p>
          </div>
        </div>

        <!-- CZĘŚĆ IV -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
            OBŁOK CHWAŁY NAPEŁNIA PRZYBYTEK I PROWADZI IZRAELA (WJ 40:34–38)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>29. Wj 40:34:</strong> „Wtedy obłok okrył Namiot Zgromadzenia, a chwała PANA napełniła przybytek” — Bóg zstępuje z góry Synaj (Wj 24:16), aby mieszkać w samym środku obozu!</p>
            <p><strong>30. Wj 40:34:</strong> Obłok (<em>anan</em>) okrywa namiot na zewnątrz łaskawą osłoną, a Chwała PANA (<em>kavod</em>) wypełnia wnętrze blaskiem Bożego majestatu.</p>
            <p><strong>31. Wj 40:35:</strong> „I Mojżesz nie mógł wejść do Namiotu Zgromadzenia” — nawet największy prorok staje z pokorą przed progiem świętej obecności (por. 1 Krl 8:10–11).</p>
            <p><strong>32. Wj 40:35 → Kpł 1:1:</strong> To święte napięcie otwiera Księgę Kapłańską — skoro Mojżesz nie może wejść sam, jutro Bóg zawoła do niego ze środka Namiotu i ukaże drogę ofiary!</p>
            <p><strong>33. Wj 40:36:</strong> „gdy obłok wznosił się znad przybytku, synowie Izraela wyruszali” — Boża obecność nie stoi w muzeum przeszłości, lecz wyprowadza lud w nowe etapy drogi.</p>
            <p><strong>34. Wj 40:37:</strong> „A jeśli obłok nie wznosił się, nie wyruszali” — równie ważną próbą wiary jest cierpliwe czekanie na miejscu, dopóki Bóg nie da znaku (Lb 9:15–23).</p>
            <p><strong>35. Wj 40:38:</strong> „obłok PANA... w ciągu dnia, w nocy zaś ogień” — osłona przed żarem za dnia oraz światło i ochrona w mroku pustynnej nocy (Ps 105:39).</p>
            <p><strong>36. Wj 40:38:</strong> „na oczach całego domu Izraela, w czasie całej ich wędrówki” — widzialne, nieprzerwane potwierdzenie wierności Boga dla każdego pokolenia.</p>
          </div>
        </div>

        <!-- CZĘŚĆ V -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
            WYPEŁNIENIE W JEZUSIE CHRYSTUSIE I ŻYCIU KOŚCIOŁA (ST → NT)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>37. J 1:14:</strong> „Słowo stało się ciałem i mieszkało [gr. <em>eskenosen</em> — rozbiło swój przybytek] wśród nas, i widzieliśmy jego chwałę” — Jezus Chrystus jest wypełnieniem Wj 40:34!</p>
            <p><strong>38. J 2:19–21; Kol 2:9:</strong> Ciało Chrystusa jest prawdziwą świątynią, w której cieleśnie mieszka cała pełnia Bóstwa.</p>
            <p><strong>39. Hbr 9:11–12; Hbr 10:19–20:</strong> Gdy w Wj 40:35 nawet Mojżesz nie mógł wejść do środka, Jezus przez własną krew otworzył wierzącym przystęp przez zasłonę.</p>
            <p><strong>40. J 6:35; J 8:12; Ap 8:3–4:</strong> Chrystus jednoczy w sobie wszystkie sprzęty świątyni jako Chleb Życia, Światłość Świata, Baranek Ofiarny i nasz Orędownik.</p>
            <p><strong>41. Tt 3:5; 1 J 2:20, 27:</strong> Obmycie z kadzi (Wj 40:30–32) i olejek namaszczenia wskazują na kąpiel odrodzenia i namaszczenie Duchem Świętym.</p>
            <p><strong>42. 1 Kor 6:19; Dz 2:1–4:</strong> W dniu Pięćdziesiątnicy ogień Chwały PANA spoczął na Kościele, czyniąc ciała wierzących żywą świątynią Ducha Świętego.</p>
            <p><strong>43. Rz 8:14; Ga 5:25:</strong> Kroczenie za Obłokiem PANA realizuje się dzisiaj w poddaniu się prowadzeniu Ducha Świętego i światła Pisma (Ps 119:105).</p>
            <p><strong>44. 1 Kor 10:1–4:</strong> Izrael pod obłokiem i przy duchowej Skale zapowiada wspólnotę w Chrystusie wędrującą przez pustynię tego świata.</p>
            <p><strong>45. Ap 21:3, 22–23:</strong> Cała Biblia domyka łuk rozpoczęty w Wj 40 okrzykiem wieczności: „Oto przybytek Boga z ludźmi, i będzie mieszkał z nimi”!</p>
          </div>
        </div>`;

html = html.replace(
  /<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/,
  `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">\n        ${exegesis70}\n        </div>\n      </section>\n\n      <!-- ── JEZUS W CENTRUM ── -->`
);

// 5.9 Jezus w Centrum
const jesus70 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Słowo, Które Rozbiło Swój Przybytek Pośród Nas
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            <strong>1. Jezus Chrystus — Nasz Prawdziwy Przybytek i Chwała Ojca (Wj 40:34; J 1:14):</strong> Namiot ze złota, tkanin i skór okryty Obłokiem znajduje swoją pełnię w osobie Jezusa Chrystusa, który rozbił swój przybytek między nami pełen łaski i prawdy.
          </p>
          <p>
            <strong>2. Jezus Chrystus — Ten, Który Otworzył Zamknięte Wejście (Wj 40:35; Hbr 10:19–20):</strong> Tam, gdzie nawet Mojżesz musiał zostać przed progiem majestatu, Jezus przez swoją krew na krzyżu otworzył nam śmiały przystęp do Miejsca Najświętszego.
          </p>
          <p>
            <strong>3. Jezus Chrystus — Pełnia Świętych Sprzętów Świątyni (Wj 40:20–32; J 6:35; J 8:12):</strong> On wypełnił Prawo i stał się naszą Przebłagalnią (Rz 3:25), Chlebem z nieba, Światłem świata, Ofiarą całopalną oraz Wodą oczyszczającą.
          </p>
          <p>
            <strong>4. Jezus Chrystus — Dawca Ognia i Namaszczenia Ducha Świętego (Wj 40:9–15, 38; Dz 2:3–4):</strong> Chrystus chrzci Duchem Świętym i ogniem, czyniąc wierzących królewskim kapłaństwem noszącym Jego obecność w codzienności.
          </p>
          <p>
            <strong>5. Jezus Chrystus — Przewodnik Przez Pustynię Aż do Domu Ojca (Wj 40:36–38; Mt 28:20):</strong> Jak Obłok za dnia i Ogień nocą nie opuszczały Izraela ani na krok, tak Zmartwychwstały Pan towarzyszy nam po wszystkie dni aż do końca świata.
          </p>
          <p>
            <strong>6. Jezus Chrystus — Światłość Nowego Jeruzalem (Wj 40:38; Ap 21:3, 23):</strong> W odnowionym stworzeniu sam Bóg i Baranek będą przybytkiem oraz wiecznym światłem pośród odkupionego ludu.
          </p>
          <div class="pt-2">
            <a href="/mojabiblia?book=EXO&chapter=40" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]">
              <i class="fa-solid fa-book-open"></i>
              <span>Czytaj ${READING}</span>
            </a>
          </div>
        </div>`;

html = html.replace(
  /(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/,
  `$1${jesus70}\n      $2`
);

// 5.10 Sprawdź w Biblii (12 zestawień)
const compare70 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Sprawdź w Biblii — 12 Wersetów Porównawczych (${READING})
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 40:2, 17 → Rdz 8:13 (Pierwszy dzień pierwszego miesiąca)</strong>: Dlaczego Bóg często wiąże przełomy historii zbawienia z pierwszym dniem nowego roku?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 40:9–15 → Dz 10:38; 1 J 2:20 (Namaszczenie olejkiem a Duchem)</strong>: Co łączy poświęcenie sprzętów i kapłanów z namaszczeniem Chrystusa i Kościoła?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 40:20 → Rz 3:25; Hbr 9:4–5 (Świadectwo pod przebłagalnią)</strong>: Co zmienia świadomość, że nad tablicami Prawa spoczywała złota przebłagalnia?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 40:22–25 → J 6:35; J 8:12 (Stół z chlebem i świecznik)</strong>: Jak Słowo Boże (światło) i Chrystus (Chleb Życia) współdziałają w Twoim wzroście?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 40:26–27 → Ps 141:2; Ap 8:3–4 (Złoty ołtarz kadzenia)</strong>: Dlaczego modlitwa świętych jest porównana do wonnego kadzidła przed tronem Boga?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 40:30–32 → J 13:8–10; Tt 3:5 (Obmywanie w kadzi)</strong>: Czym różni się jednorazowe przebaczenie przy ołtarzu od codziennego obmywania rąk i nóg?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 40:33 → Rdz 2:1–2; J 19:30 (Zakończenie pracy)</strong>: Co łączy ukończenie stworzenia, ukończenie Przybytku i okrzyk Jezusa „Wykonało się”?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 40:34–35 → 1 Krl 8:10–11; 2 Krn 7:1 (Chwała napełnia dom)</strong>: Dlaczego ani Mojżesz, ani kapłani Salomona nie mogli ustać przed Chwałą PANA?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 40:34 → J 1:14 (Słowo rozbiło swój przybytek)</strong>: Jak Wcielenie rozwiązuje święty dystans z Wj 40:35?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 40:36–37 → Lb 9:15–23 (Ruszanie i czekanie za Obłokiem)</strong>: Co wymaga dziś od Ciebie więcej wiary — wymarsz czy cierpliwy postój?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 40:38 → Ps 105:39; Iz 4:5–6 (Obłok w dzień i ogień w nocy)</strong>: Jakiego światła i osłony Boga potrzebujesz dziś na swoim etapie wędrówki?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 40:34–38 → Ap 21:3, 22–23 (Nowe Jeruzalem)</strong>: Jak finał Księgi Wyjścia zapowiada finał całej Biblii?</div>
        </div>`;

html = html.replace(
  /(<!-- ── SPRAWDŹ W BIBLII ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-magnifying-glass"><\/i>\s*<span>Porównaj wersety we własnym Piśmie Świętym<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── PRAWDA NA DZIŚ ── -->)/,
  `$1${compare70}\n      $2`
);

// 5.11 Prawda na dziś
const truth70 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          8 Prawd z Dnia 70 — wzniesienie Przybytku i Obłok Chwały — co zmienia się w moim patrzeniu
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. Celem mojego wyzwolenia jest społeczność z Bogiem:</strong> Chrystus nie wyprowadził mnie z grzechu po to, abym szedł sam, lecz aby ze mną zamieszkać.</p>
          <p>• <strong>2. Właściwy porządek daje duchową wolność:</strong> Najpierw Arka (Słowo i łaska w centrum), potem służba i obowiązki zewnętrzne.</p>
          <p>• <strong>3. Struktura bez namaszczenia Bożego pozostaje pusta:</strong> Potrzebuję codziennej obecności Ducha Świętego, nie tylko poprawnych form.</p>
          <p>• <strong>4. Codzienne oczyszczenie poprzedza służbę:</strong> Jak kapłani myli ręce i nogi w kadzi, tak przychodzę do łaski i Słowa przed działaniem.</p>
          <p>• <strong>5. Prawdziwa bojaźń Boża rodzi pokorę, nie zuchwałość:</strong> Gdy Chwała PANA napełnia miejsce, człowiek staje w cichym uwielbieniu (Wj 40:35).</p>
          <p>• <strong>6. Posłuszeństwo w czekaniu jest tak samo cenne jak działanie:</strong> Nie ruszam przed Obłokiem PANA i nie zwlekam, gdy On podnosi obóz (Wj 40:36–37).</p>
          <p>• <strong>7. Bóg nie opuszcza swoich dzieci ani w skwarze dnia, ani w mroku nocy (Wj 40:38).</strong></p>
          <p>• <strong>8. Każdy koniec etapu z Bogiem jest bramą do nowego początku (Wj 40:2, 17, 33).</strong></p>
        </div>`;

html = html.replace(
  /(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/,
  `$1${truth70}\n      $2`
);

// 5.12 Pomyśl
const questions70 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Refleksja Osobista — Spójrz w Światło Słowa (${READING})
        </h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Co w Twoim sercu i domu przypomina dziś „pierwszy dzień pierwszego miesiąca” — od czego warto zacząć na nowo z Bogiem (Wj 40:2, 17)?</p>
          <p>2. Czy w Twoim życiu na pierwszym miejscu stoi „Arka Świadectwa i Przebłagalnia” (osobista więź z Chrystusem i Jego Słowem), czy tylko zewnętrzny „dziedziniec” zajęć?</p>
          <p>3. Czego najbardziej potrzebujesz dzisiaj w codziennej modlitwie „obmyć w kadzi” przed przystąpieniem do swoich obowiązków (Wj 40:30–32)?</p>
          <p>4. Kiedy ostatnio czułeś świętą bojaźń i podziw wobec majestatu Boga, który przewyższa nasze plany i schematy (Wj 40:35)?</p>
          <p>5. Czy w swoich obecnych decyzjach patrzysz na „Obłok PANA”, czy raczej ruszasz naprzód pod presją lęku lub pośpiechu (Wj 40:36–37)?</p>
          <p>6. Jak reagujesz wtedy, gdy Bóg zatrzymuje Obłok i każe Ci cierpliwie czekać na jednym miejscu?</p>
          <p>7. W jakiej „nocy” swojego życia najbardziej potrzebujesz dziś dostrzec Ogień Bożej obecności nad swoim domem (Wj 40:38)?</p>
          <p>8. Czego najważniejszego nauczyła Cię cała 40-rozdziałowa Księga Wyjścia przez minione tygodnie naszego kursu?</p>
        </div>`;

html = html.replace(
  /(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/,
  `$1${questions70}\n      $2`
);

// 5.13 Quiz nagłówek
html = html.replace(/20 Pytań z Wj 35 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Wj 40 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Wj 35/g, `Po przeczytaniu Wj 40`);

// 5.14 Twoja decyzja
const decision70 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Zbuduj Porządek Serca i Ruszaj Wyłącznie za Obłokiem PANA!
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            Czterdziesty rozdział Księgi Wyjścia zamyka historię wyzwolenia z Egiptu obrazem o niesłychanej sile: Bóg nie chciał jedynie uwolnić swojego ludu z niewoli, On chciał pośród niego zamieszkać i prowadzić go na każdym kroku. Wszystko, co Mojżesz ustawił w posłuszeństwie Słowu, zostało ukoronowane zstąpieniem Obłoku i Chwały PANA.
          </p>
          <p>
            Podejmij dziś świadomą decyzję na finał Księgi Wyjścia: oddaj stery swojego kalendarza, rodziny i pracy Temu, który w Jezusie Chrystusie rozbił swój przybytek pośród nas. Nie ruszaj przed Jego Obłokiem i zaufaj Mu w dzień i w nocy!
          </p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">
              „Panie Jezu Chryste! Dziękuję Ci, że nie tylko wyprowadzasz mnie z niewoli, ale w swojej łasce mieszkasz ze mną i prowadzisz mnie jak Obłok za dnia i Ogień w nocy. Oddaję Ci dziś porządek mojego serca, pracy i domu. Chcę zaczynać każdy dzień przy Twoim Słowie, obmywać się w Twojej łasce i ruszać wyłącznie za Twoim prowadzeniem!”
            </p>
          </div>
        </div>`;

html = html.replace(
  /(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/,
  `$1${decision70}\n      $2`
);

// 5.15 Modlitwa (3 akapity wg Wytycznych GPT)
html = html.replace(/<span>Modlitwa na 4 grudnia<\/span>/g, `<span>Modlitwa na 9 grudnia</span>`);
const prayer70 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Modlitwa o Obecność Chwały PANA i Prowadzenie na Całą Drogę
        </h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          <p>
            Wszechmogący Ojcze w niebie! Dziękujemy Ci z całego serca za całą czterdziestorozdziałową Księgę Wyjścia — za drogę od ciężkiej niewoli egipskiej, przez krew Baranka i przejście przez Morze Czerwone, aż po dzisiejszy finał, w którym Twój Obłok okrył Namiot Zgromadzenia, a Chwała PANA napełniła Przybytek! Dziękujemy Ci za wierność Mojżesza, który ustawił każdy sprzęt dokładnie tak, jak mu rozkazałeś.
          </p>
          <p>
            Przepraszamy Cię, Panie, za chwile niecierpliwości, gdy próbowaliśmy wyprzedzać Twój Obłok własnymi decyzjami albo gdy w zabieganiu pomijaliśmy modlitwę i codzienne oczyszczenie serca przed służbą. Przepraszamy za każdy raz, kiedy ważniejsze były dla nas zewnętrzne formy niż Twoja żywa obecność.
          </p>
          <p>
            Panie Jezu Chryste, Ty jako Słowo stałeś się ciałem i rozbiłeś swój przybytek pośród nas, pełen łaski i prawdy. Przez swoją krew otworzyłeś nam drogę poza zasłonę do serca Ojca, a przez Ducha Świętego mieszkasz w swoim Kościele. Napełnij dziś nasze domy swoją chwałą i pokojem, prowadź nas bezpiecznie w dzień i w nocy i przygotuj nasze serca na jutrzejsze otwarcie Księgi Kapłańskiej. Amen!
          </p>
        </div>`;

html = html.replace(
  /(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/,
  `$1${prayer70}\n      $2`
);

// 5.16 Zadania na dziś (7 zadań) + Orange CTA na #btn-complete-day
const tasks70 = `<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>1. Przeczytaj cały rozdział Wj 40:1–38 w przekładzie UBG i zapamiętaj werset Wj 40:34 o Obłoku i Chwale PANA napełniającej Przybytek.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>2. Przeczytaj fragmenty J 1:14, 1 Kor 6:19–20 oraz Ap 21:3, widząc całą biblijną linię Bożego zamieszkania z człowiekiem.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>3. Zrób krótki rachunek wdzięczności za całą Księgę Wyjścia (Wj 1–40): zapisz jedną lekcję, która najbardziej zmieniła Twoje serce.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>4. Uporządkuj dziś świadomie jedną przestrzeń serca lub domu w duchu Wj 40:17–33 — najpierw modlitwa i Słowo, potem bieżące obowiązki.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>5. Powierz Bogu jedną konkretną decyzję lub plan na ten tydzień i zaczekaj w pokoju na prowadzenie Jego „Obłoku” (Wj 40:36–37).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>6. Zadzwoń lub napisz słowo zachęty do kogoś przeżywającego „noc” zmagań, przypominając o Ogniu Chwały PANA nad wierzącymi (Wj 40:38).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>7. Rozwiąż wszystkie 20 pytań quizu z Wj 40 i oznacz Dzień 70 jako ukończony w Akademii Biblijnej.</span>
          </label>`;

html = html.replace(
  /(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/,
  `$1${tasks70}\n        $2`
);

html = html.replace(
  /<button id="btn-complete-day" onclick="completeDay65\(\)" class="[^"]+">/,
  `<button id="btn-complete-day" onclick="completeDay70()" class="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white font-extrabold text-xs uppercase tracking-wider transition shadow-lg flex items-center justify-center gap-2 min-h-[44px]">`
);

// 5.17 Zapowiedź: Jutro (Dzień 71)
const tomorrow70 = `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
        <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
          JUTRO — 10 GRUDNIA 2026
        </div>
        <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
          DZIEŃ 71 — GŁOS PANA Z NAMIOTU ZGROMADZENIA I OFIARA CAŁOPALNA (START KSIĘGI KAPŁAŃSKIEJ: Kpł 1:1–17)
        </h3>
        <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4 font-serif">
          Dzień 71: Jutro otwieramy trzecią księgę Pisma Świętego — Księgę Kapłańską! Bezpośrednio po tym, jak w Wj 40:35 Mojżesz nie mógł wejść do Namiotu napełnionego Chwałą, sam PAN zawoła do niego ze środka Namiotu Zgromadzenia (Kpł 1:1) i wskaże drogę ofiary przebłagania prowadzącą do Chrystusa!
        </p>
        <div class="flex items-center gap-3 flex-wrap">
          <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
            <span>Dostępne od północy (10 grudnia 2026)</span>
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
  `<!-- ── ZAPOWIEDŹ: JUTRO ── -->\n      ${tomorrow70}`
);

// 5.18 JavaScript: QUIZ_DATA (20 pytań), DAY_KEY, completeDay70, TTS
const quizJsItems = quizItems.map(({ q, a, c }) => ({ q, a, c }));
const quizData70 = `// ── QUIZ LOGIC (20 PYTAŃ Z WJ 40:1–38) ──\n    const QUIZ_DATA = ${JSON.stringify(quizJsItems, null, 6)};`;

html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData70);
html = html.replace(
  /Doskonale! Znasz na wskroś 35\. rozdział Księgi Wyjścia!/g,
  `Doskonale! Znasz na wskroś 40. rozdział Księgi Wyjścia!`
);

html = html.replace(/kc_day65_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day65'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay65/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 65 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 65 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(
  /new SpeechSynthesisUtterance\("[^"]+"\)/,
  `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Wyjścia 40:34.")`
);
html = html.replace(/cc-daily-course-share\.js\?v=[\w.-]+/g, 'cc-daily-course-share.js?v=20261203_svg3');
html = html.replace(/Dzień 65/g, `Dzień ${DAY_NUM}`);

// Zapis 4 ścieżek Clean URLs w Akademii i Kursach dla Dnia 70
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
console.log('✅ Zapisano 4 ścieżki Clean URLs dla Dnia 70.');

// Zapis / aktualizacja paczki przedpublikacyjnej w kolejka-publikacji/kurs-codzienny/2026-12-09/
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
      zatwierdzil: existingMeta.zatwierdzil || '@001 + L0',
      zatwierdzono: '2026-12-08T22:05:00+01:00',
      karta: {
        tytul: `Dzień ${DAY_NUM}: BÓG MIESZKA WŚRÓD SWOJEGO LUDU — OBŁOK CHWAŁY PANA (FINAŁ WYJŚCIA)`,
        opis: 'Mojżesz wznosi Przybytek pierwszego dnia pierwszego miesiąca, namaszcza święte sprzęty i kapłanów, a Obłok i Ogień Chwały PANA napełniają świątynię na całą wędrówkę (Wj 40:1–38)',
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
