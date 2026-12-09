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
const DAY_NUM = 71;
const DATE_STR = '2026-12-10';
const DATE_FORMATTED = '10 GRUDNIA 2026 R. (CZWARTEK)';
const DATE_SHORT_UPPER = '10 GRUDNIA 2026 • CZWARTEK';
const BOOK = 'KSIĘGA KAPŁAŃSKA';
const READING = 'Kpł 1:1–17';
const TITLE = 'GŁOS PANA Z NAMIOTU ZGROMADZENIA I OFIARA CAŁOPALNA';
const SUBTITLE =
  'Na początku Księgi Kapłańskiej PAN woła do Mojżesza z Namiotu Zgromadzenia i ustanawia dobrowolną ofiarę całopalną bez skazy z bydła, trzody i ptactwa — z włożeniem ręki jako przebłaganiem i miłą wonią dla PANA (Kpł 1:1–17)';

const LEV1_PATH = path.join(REPO, 'data/bible/ubg-2025/LEV-001.json');
const lev1Data = JSON.parse(fs.readFileSync(LEV1_PATH, 'utf8'));
const verses = lev1Data.verses;
if (verses.length !== 17) {
  throw new Error(`LEV-001: oczekiwano 17 wersetów, znaleziono ${verses.length}`);
}

const vt = (n) => verses.find((v) => v.number === n).text.trim();

const MEMORY_VERSE_QUOTE = vt(4);
const MEMORY_REF = 'Księga Kapłańska 1:4 (UBG)';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;

const THEME =
  'Bezpośrednio po zakończeniu Księgi Wyjścia, gdy nawet Mojżesz nie mógł wejść do Namiotu Zgromadzenia przepełnionego Chwałą PANA (Wj 40:35), Księga Kapłańska otwiera się słowem łaski: sam Bóg woła do Mojżesza z wnętrza Przybytku i objawia drogę zbliżenia do Świętego (Kpł 1:1–2). Pierwsze prawo dotyczy ofiary całopalnej (*olah*) — całkowitego oddania składanego dobrowolnie przez człowieka przed obliczem Boga (Kpł 1:3). Ofiarujący kładzie rękę na głowie nieskazitelnego zwierzęcia, utożsamiając się z nim, aby zostało przyjęte jako przebłaganie za niego, podczas gdy kapłani ofiarują krew wokół ołtarza i spalają całość jako miłą woń dla PANA (Kpł 1:4–9). Bóg przewiduje trzy progi dostępności — z bydła, z trzody owiec lub kóz oraz z ptactwa (synogarlic lub młodych gołębi) — aby najuboższy Izraelita miał dokładnie taki sam przystęp do Bożego przebłagania i tej samej miłej woni jak najbogatszy (Kpł 1:10–17). W Nowym Testamencie cała ta teologia osiąga wypełnienie w Jezusie Chrystusie, który „wydał samego siebie za nas jako dar i ofiarę Bogu na miłą woń” (Ef 5:2) oraz jedną doskonałą ofiarą raz na zawsze otworzył nam dostęp do Ojca (Hbr 10:10–14).';

const IMG_FILENAME = 'kc_day_71_glos_pana_ofiara_calopalna.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION =
  'Ilustracja biblijna Christian Culture Academy (2026) — Mojżesz słucha głosu PANA z Namiotu Zgromadzenia na Synaju przy ołtarzu całopalenia i nieskazitelnej ofierze. Kpł 1:1–17';
const QUEUE_DIR = path.join(REPO, `kolejka-publikacji/kurs-codzienny/${DATE_STR}`);

const queueImgSrc = path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME);
const repoImgPath = path.join(REPO, IMG_REL_PATH);
if (!fs.existsSync(repoImgPath) && fs.existsSync(queueImgSrc)) {
  fs.mkdirSync(path.dirname(repoImgPath), { recursive: true });
  fs.copyFileSync(queueImgSrc, repoImgPath);
}
if (!fs.existsSync(repoImgPath)) {
  throw new Error(`Brak grafiki Dnia 71: ${repoImgPath}`);
}

function buildVersesParagraphsHtml() {
  const sections = [
    {
      heading:
        'KSIĘGA KAPŁAŃSKA 1:1–9 — Głos PANA z Namiotu Zgromadzenia i ofiara całopalna ze stada (bydła)',
      from: 1,
      to: 9,
      extraClass: 'mb-4 pb-2 border-b border-brand-border/40',
    },
    {
      heading:
        'KSIĘGA KAPŁAŃSKA 1:10–13 — Ofiara całopalna z trzody (owiec lub kóz) po północnej stronie ołtarza',
      from: 10,
      to: 13,
      extraClass: 'my-6 pt-4 pb-2 border-b border-brand-border/40',
    },
    {
      heading:
        'KSIĘGA KAPŁAŃSKA 1:14–17 — Ofiara całopalna z ptactwa (synogarlice lub młode gołębie) dla uboższych',
      from: 14,
      to: 17,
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
            `<p><span class="verse-num">1:${v.number}</span> ${v.text}</p>`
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
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Siedemdziesiąty Pierwszy

**Czy wiesz, dlaczego trzecia księga Biblii zaczyna się od głosu Boga dobiegającego ze środka Namiotu, do którego Mojżesz nie mógł wejść, oraz dlaczego najbiedniejszy ptaszek dawał na ołtarzu dokładnie taką samą miłą woń dla PANA jak dorodny cielec?**

Zatrzymaj się w ten czwartkowy poranek, dziesiątego grudnia dwa tysiące dwudziestego szóstego roku. Pomyśl przez chwilę o tym, jak łatwo człowiek myśli o Bogu albo z lękiem dystansu, albo z powierzchowną lekkością, zapominając o cenie grzechu. Kiedy wczoraj kończyliśmy Księgę Wyjścia, nawet wielki Mojżesz zatrzymał się przed progiem Przybytku pełnego Bożej chwały. Jakże grzeszny człowiek ma zbliżyć się do Świętego Stwórcy bez spłonięcia? Tato, dlaczego otwierasz Księgę Kapłańską własnym wezwaniem z Namiotu Zgromadzenia i od razu wskazujesz drogę dobrowolnego całopalenia bez skazy oraz położenia ręki na głowie ofiary?

Pierwszy rozdział Księgi Kapłańskiej zaczyna się od niezwykłej inicjatywy miłosierdzia: to PAN woła do Mojżesza z Namiotu Zgromadzenia. Bóg uczy Izraela, w jaki sposób człowiek może przyjść z darem przed Jego oblicze. Pierwsza ze wszystkich ofiar to całopalenie, które w całości wznosi się ku Bogu na ołtarzu. Człowiek przynosi samca bez skazy ze stada bydła i składa go dobrowolnie u wejścia do Namiotu. Następnie kładzie własną rękę na głowie zwierzęcia, wyznając w ten sposób swoją jedność z ofiarą, aby została przyjęta jako przebłaganie za niego. Po przelaniu krwi wokół ołtarza przez synów Aarona i obmyciu wnętrzności oraz nóg wodą wszystko płonie na drwach jako miła woń dla PANA. Co więcej, Bóg natychmiast otwiera tę samą drogę dla mniej zamożnych: kto nie ma cielca, może złożyć samca z trzody owiec lub kóz po północnej stronie ołtarza, a ubogi człowiek może przynieść synogarlicę albo młodego gołębia. Przy każdym z tych trzech darów powtarza się identyczne słowo obietnicy: to jest całopalenie, ofiara ogniowa, miła woń dla PANA.

Psychologia przebaczenia i poczucia własnej wartości potwierdza, że ludzkie sumienie odzyskuje prawdziwy pokój nie wtedy, gdy próbuje ukryć lub zbagatelizować własną winę, ale gdy otrzymuje pełne, uczciwe oczyszczenie dostępne bez względu na status majątkowy.

Prawda Królestwa rozbrzmiewa tu pełnią Ewangelii o naszym Zbawicielu! Cały pierwszy rozdział Księgi Kapłańskiej wskazuje prosto na Jezusa Chrystusa! To On jest doskonałym Barankiem bez skazy i zmazy, który dobrowolnie złożył samego siebie w pełnym posłuszeństwie Ojcu. Apostoł Paweł napisał, że Chrystus umiłował nas i wydał samego siebie za nas jako dar i ofiarę Bogu na miłą woń! Kiedy przez wiarę kładziemy dziś rękę naszego zaufania na głowie Jezusa, nasza wina zostaje zgładzona, a my sami w Nim zostajemy całkowicie przyjęci przez Ojca, niezależnie od tego, jak małe czy wielkie są nasze ziemskie możliwości! Dlatego też w odpowiedzi na Boże miłosierdzie oddajemy dziś całe nasze życie jako żywą, świętą ofiarę Bogu!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Jeśli jego ofiara całopalna będzie ze stada, niech złoży samca bez skazy. Niech go złoży dobrowolnie przed PANEM u wejścia do Namiotu Zgromadzenia.” (Księga Kapłańska, rozdział pierwszy, werset trzeci, UBG)
„...położy swą rękę na głowie ofiary całopalnej, a zostanie przyjęta jako przebłaganie za niego.” (Księga Kapłańska, rozdział pierwszy, werset czwarty, UBG)

Zadanie Taktyczne:
Na swoim czwartkowym posterunku odmów pokusy chowania swoich błędów przed Bogiem albo liczenia wyłącznie na własne zasługi i wyznaj z wiarą, że jedyna doskonała ofiara Jezusa Chrystusa całkowicie wystarczy do Twojego pojednania z Ojcem. Przeczytaj dziś uważnie cały pierwszy rozdział Księgi Kapłańskiej, podziękuj Bogu za otwarcie trzeciej księgi Biblii i świadomie oddaj Panu cały ten dzień, bez zatrzymywania jednej strefy życia tylko dla siebie.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Ojcze w niebie, dziękuję Ci za wspaniałe otwarcie Księgi Kapłańskiej oraz za to, że nie zostawiłeś nas przed zamkniętym progiem Twojej chwały, ale sam zawołałeś do nas ze słowem przebłagania i łaski! Przepraszam Cię za chwile, gdy próbowałem zasłużyć na Twoją miłość własnymi uczynkami albo gdy dawałem Ci tylko resztki mojego czasu zamiast całego serca. Panie Jezu Chryste, Ty jako nieskalany Baranek wydałeś samego siebie na krzyżu jako miłą woń dla Ojca; kładę dziś z wiarą rękę na Twojej ofierze, przyjmuję Twoje oczyszczenie i oddaję Ci całe moje życie w ten czwartek. Tobie chwała na wieki. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Zbuduj dziś swoje życie według wiernego wzoru Pisma Świętego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się światłem Ewangelii z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech PAN zastępów błogosławi Ci dzisiaj pokojem czystego sumienia i bliskością Jezusa Chrystusa w ten czwartek; niech całe Twoje serce wznosi się ku Niemu jak miła woń wdzięczności i wiary. Dobrego dnia! Podaj dalej.`;

if (/[0-9]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARD_PRODUKCYJNY: Wersja 1 TTS zawiera cyfry arabskie!');
}
if (/\b[IVXLCDM]+\b/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARD_PRODUKCYJNY: Wersja 1 TTS zawiera cyfry rzymskie!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 71 (10 grudnia 2026 r., Czwartek)
📖 Księga Kapłańska 1:1–17: Głos PANA z Namiotu Zgromadzenia i Ofiara Całopalna (Start Księgi Kapłańskiej)

Czy wiesz, dlaczego Księga Kapłańska zaczyna się od głosu PANA ze środka Namiotu Zgromadzenia i dlaczego najuboższa ofiara z ptactwa dawała Bogu dokładnie taką samą „miłą woń” jak dorodny cielec ze stada?

W 71. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) otwieramy trzecią księgę Pisma Świętego — Księgę Kapłańską jej 1. rozdziałem (Kpł 1:1–17: https://polskieradio.cc/mojabiblia?book=LEV&chapter=1). Bezpośrednio po tym, jak na końcu Księgi Wyjścia Mojżesz nie mógł wejść do Przybytku przepełnionego Chwałą, sam PAN woła do niego z Namiotu Zgromadzenia i wskazuje drogę pojednania (Kpł 1:1–2). Pierwsza z ofiar to całopalenie (*olah*) składane dobrowolnie z samca bez skazy: ofiarujący kładzie swą rękę na głowie ofiary, aby została przyjęta jako przebłaganie za niego, kapłani kropią krwią ołtarz dokoła, obmywają wnętrzności oraz nogi i spalają całość na drwach jako miłą woń dla PANA (Kpł 1:3–9). Przewidziano też ofiarę z trzody owiec lub kóz po północnej stronie ołtarza (Kpł 1:10–13) oraz z synogarlic lub młodych gołębi (Kpł 1:14–17), by nikt w Izraelu nie był wykluczony z łaski przez ubóstwo! Wybieraj dzisiaj świadomie: połóż przez wiarę rękę na doskonałej ofierze Jezusa Chrystusa, który wydał samego siebie Bogu „na miłą woń” (Ef 5:2), i oddaj Mu całe swoje życie w pełnym zaufaniu (Rz 12:1)!

Jezus mówi dziś do Ciebie:
• „I położy swą rękę na głowie ofiary całopalnej, a zostanie przyjęta jako przebłaganie za niego.” (Kpł 1:4, UBG)
• „I postępujcie w miłości, jak i Chrystus umiłował nas i wydał samego siebie za nas jako dar i ofiarę Bogu na miłą woń.” (Ef 5:2, UBG)

Zadanie Taktyczne:
• Czytaj: Kpł 1:1–17 oraz Ef 5:1–2, Hbr 10:1–14 i Rz 12:1–2.
• Wierz: To nie człowiek wspina się do Boga własnymi zasługami, lecz Bóg sam woła z Namiotu Zgromadzenia i w Chrystusie zapewnia jedyną doskonałą Ofiarę bez skazy dostępną dla każdego.
• Działaj: W czwartek oddaj Jezusowi w modlitwie nie tylko „część”, ale całość swoich planów, pracy i relacji jako wdzięczną odpowiedź na Jego ofiarę na krzyżu.

Studiuj pełny tekst UBG, 10 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-71

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 71 (Kpł 1:4): „I położy swą rękę na głowie ofiary całopalnej, a zostanie przyjęta jako przebłaganie za niego.” Start Księgi Kapłańskiej Kpł 1:1–17: polskieradio.cc/akademia/kurscodzienny/dzien-71`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi dziedziniec Przybytku na pustyni Synaj o poranku: Mojżesz stoi pokornie przed zasłoną Namiotu Zgromadzenia zalanego złotym blaskiem Obłoku Chwały, obok płonie miedziany ołtarz całopalenia z czterema rogami i czystym dymem wznoszącym się ku niebu, a przy nim nieskazitelny baranek ofiarny. Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 71: GŁOS PANA Z NAMIOTU ZGROMADZENIA I OFIARA CAŁOPALNA — START KSIĘGI KAPŁAŃSKIEJ (KPŁ 1:1–17)”.

[INTRO: OTWARCIE KSIĘGI KAPŁAŃSKIEJ]
Noemi: Dzień dobry w czwartkowy poranek! Witamy bardzo serdecznie wszystkich widzów Christian Culture TV w siedemdziesiątym pierwszym dniu naszego kursu „Z Biblią za Pan Brat”! Wczoraj zakończyliśmy czterdziestorozdziałową Księgę Wyjścia, a dziś otwieramy trzecią księgę Pisma Świętego — Księgę Kapłańską!
Sara: Witaj Noemi, witamy Was wszystkich! Księga Kapłańska bywa czasem omijana jako „trudna księga przepisów”, a tymczasem jej pierwsze zdanie bezpośrednio nawiązuje do wczorajszego finału Wyjścia i odsłania najczulszą ewangelię Starego Testamentu!

[ANALIZA PROBLEMOWA: GŁOS Z NAMIOTU, WŁOŻENIE RĘKI I TRZY PROGI DOSTĘPNOŚCI]
Noemi: Pamiętamy napięcie z końca Księgi Wyjścia: Chwała PANA tak napełniła Przybytek, że nawet Mojżesz nie mógł wejść do środka! I jak zaczyna się pierwszy rozdział Księgi Kapłańskiej? „I PAN zawołał do Mojżesza, i powiedział do niego z Namiotu Zgromadzenia”! Bóg nie milczy za zasłoną swojej świętości — On sam woła człowieka i pokazuje, jak może zostać przyjęty!
Sara: Zobaczmy tę niesamowitą scenę przy ofierze całopalnej! Człowiek przyprowadza samca bez skazy — dobrowolnie, przed oblicze Boga. I potem robi coś bardzo osobistego: kładzie własną rękę na głowie ofiary, aby została przyjęta jako przebłaganie za niego! To gest całkowitego utożsamienia: mój grzech i moje życie przechodzą na czystą ofiarę, która płonie na ołtarzu w całości!
Noemi: A zauważyliście, jak bardzo Bóg troszczy się o ludzi uboższych? Werset trzeci mówi o ofierze z bydła, werset dziesiąty otwiera drogę dla owcy lub kozy, a werset czternasty mówi o synogarlicy lub młodym gołębiu! Niezależnie od tego, czy ktoś jest zamożny, czy bardzo ubogi, Bóg na końcu każdego z tych trzech opisów wypowiada dokładnie to samo zdanie: „To jest całopalenie, ofiara ogniowa, miła woń dla PANA”!

[SŁOWO ROZKAZU: CHRYSTUS — NASZA OFIARA NA MIŁĄ WOŃ]
Sara: W Nowym Testamencie apostoł Paweł używa dokładnie tych samych słów z Księgi Kapłańskiej, pisząc o Jezusie: „Chrystus umiłował nas i wydał samego siebie za nas jako dar i ofiarę Bogu na miłą woń”!
Noemi: Jezus Chrystus jest doskonałym Barankiem bez skazy, który nie tylko zakrywa pojedynczy grzech, ale raz na zawsze gładzi grzech świata i otwiera nam drogę do samego Ojca! A w odpowiedzi na tę łaskę wzywa nas w Liście do Rzymian, byśmy złożyli Bogu całe nasze życie jako żywą, świętą ofiarę!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jak wejść w Księgę Kapłańską w ten czwartek?
• Czytaj: cały pierwszy rozdział Księgi Kapłańskiej oraz List do Efezjan rozdział piąty (wersety pierwszy i drugi) i List do Hebrajczyków rozdział dziesiąty.
• Wierz: przed świętym Bogiem nie musisz ukrywać swojej biedy ani grzechu — w Chrystusie masz pełne przebłaganie dostępne zupełnie za darmo dla każdego, kto położy rękę wiary na Baranku!
• Działaj: oddaj dziś Bogu cały ten czwartek — nie tylko pięć minut rano, ale pracę, rozmowy i decyzje jako całopalenie wdzięczności!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się razem! Ojcze Niebieski, dziękujemy Ci, że zawołałeś do nas z Namiotu Zgromadzenia i nigdy nie odwróciłeś oczu od człowieka o skruszonym sercu, niezależnie od jego majętności!
Noemi: Panie Jezu Chryste, Ty jesteś naszym jedynym Barankiem bez skazy i ofiarą na miłą woń dla Ojca. Kładziemy dziś rękę wiary na Twoim krzyżu, przyjmujemy pełne przebłaganie i oddajemy Ci całe nasze życie w posłuszeństwie i miłości. W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech świadomość bycia przyjętym w Chrystusie napełni Was dziś głębokim pokojem i radością!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro w siedemdziesiątym drugim dniu kursu przeczytamy drugi rozdział Księgi Kapłańskiej o ofierze pokarmowej z mąki, oliwy, kadzidła i soli przymierza!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: GŁOS Z NAMIOTU ZGROMADZENIA, TEOLOGIA OFIARY CAŁOPALNEJ (*OLAH*) I RÓWNOŚĆ DOSTĘPU DO ŁASKI — KSIĘGA KAPŁAŃSKA 1
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 10 grudnia 2026 r.

Pierwszy rozdział Księgi Kapłańskiej (Kpł 1:1–17) stanowi bezpośrednią kontynuację finału Księgi Wyjścia. Podczas gdy Wj 40:35 ukazywało Mojżesza zatrzymanego przed Namiotem Zgromadzenia z powodu majestatu Chwały PANA, hebrajski tytuł trzeciej księgi Pięcioksięgu — *Wajjikra* („I zawołał”, Kpł 1:1) — podkreśla, że sam Bóg przejmuje inicjatywę i wzywa człowieka do wspólnoty przez ustanowiony porządek ofiarny. Rozdział przedstawia szczegółową liturgię pierwszej i najważniejszej ofiary — całopalenia (*olah*) w trzech stopniach dostępności majątkowej.

1. Inicjatywa Boga z Namiotu Zgromadzenia i dobrowolność daru (*korban*, Kpł 1:1–3)
> „I PAN zawołał do Mojżesza, i powiedział do niego z Namiotu Zgromadzenia:” — Księga Kapłańska 1:1 (UBG)

Miejsce objawienia zmienia się w stosunku do wcześniejszych rozdziałów: Bóg nie przemawia już ze szczytu płonącej góry Synaj, lecz ze środka Przybytku (*ohel moed*, אֹהֶל מוֹעֵד, Strong H168 i H4150), stojącego pośrodku obozu. Ogólne pojęcie ofiary — *korban* (קָרְבָּן, Strong H7133, od rdzenia *qarav* H7126 „zbliżyć się”) — dosłownie oznacza „to, co zostaje przyniesione blisko” Boga. W przeciwieństwie do kultów pogańskich ofiara nie ma charakteru magicznego przekupstwa, lecz dobrowolnego (*lirtzono*, לִרְצֹנוֹ, Strong H7522) złożenia daru „bez skazy” (*tamim*, תָּמִים, Strong H8549) u wejścia do Namiotu Zgromadzenia.

2. Nałożenie ręki (*samakh*), przebłaganie (*kapper*) i obrzęd całopalenia (*olah*, Kpł 1:4–9)
> „I położy swą rękę na głowie ofiary całopalnej, a zostanie przyjęta jako przebłaganie za niego.” — Księga Kapłańska 1:4 (UBG)

Kluczowym momentem osobistego zaangażowania składającego ofiarę jest mocne wsparcie dłoni (*samakh*, סָמַךְ, Strong H5564) na głowie zwierzęcia — znak reprezentacji, wyznania i przeniesienia winy na nieskazitelnego zastępcę. W rezultacie dar zostaje przyjęty jako przebłaganie (*lekapper*, לְכַפֵּר, Strong H3722 — okrycie, pojednanie). Następnie ofiarujący zabija zwierzę przed PANEM, a synowie Aarona kropią krwią (*dam*, דָּם, Strong H1818) ołtarz dokoła. Całopalenie (*olah*, עֹלָה, Strong H5930, dosłownie „to, co wstępuje w górę”) wyróżnia się spośród innych ofiar tym, że — z wyjątkiem skóry i usuniętych nieczystości — całość zwierzęcia po obmyciu wnętrzności i nóg wodą (*rachatz*, רָחַץ, Strong H7364) zostaje zamieniona w dym na ogniu ołtarza jako „miła woń” (*reiach nichoach*, רֵיחַ נִיחֹחַ, Strong H7381 i H5207) wyrażająca całkowite oddanie Bogu.

3. Trzy progi dostępności i równość przed Bogiem (Kpł 1:10–17)
> „A jeśli jego ofiara na całopalenie dla PANA będzie z ptactwa, niech weźmie swoją ofiarę z synogarlic albo z młodych gołębi.” — Księga Kapłańska 1:14 (UBG)

Tekst przewiduje trzy równoważne kategorie daru: samca z bydła (w. 3–9), samca z trzody owiec lub kóz zabijanego po północnej stronie ołtarza (w. 10–13) oraz synogarlice lub młode gołębie dla najuboższych (w. 14–17; por. ofiarę Marii i Józefa w Łk 2:24). W przypadku ptactwa kapłan sam dokonuje uboju przez ukręcenie głowy (*malak*, מָלַק, Strong H4454), wyciska krew na ścianę ołtarza, usuwa wole z pierzem na wschodnie popielisko i nadrywa skrzydła bez ich odrywania. Niezależnie od wartości materialnej daru każda z trzech sekcji kończy się dokładnie tym samym werdyktem łaski: „To jest całopalenie, ofiara ogniowa, miła woń dla PANA” (w. 9, 13, 17). Wartość przebłagania przed Bogiem nigdy nie zależy od zamożności człowieka.

4. Perspektywa Chrystocentryczna: Jezus Chrystus jako doskonałe Całopalenie
List do Hebrajczyków ukazuje, że starotestamentowe ofiary były cieniem wskazującym na jedyną skuteczną Ofiarę Syna Bożego (Hbr 10:1–10). Jezus Chrystus przyszedł na świat jako „Baranek Boży, który gładzi grzech świata” (J 1:29), „niewinny i nieskalany” (1 P 1:19 — odpowiednik hebrajskiego *tamim*), aby przez Ducha wiecznego ofiarować Bogu samego siebie bez skazy i oczyścić nasze sumienia z martwych uczynków (Hbr 9:14). Apostoł Paweł nawiązuje wprost do Kpł 1:9 w Ef 5:2, nazywając śmierć Chrystusa „darem i ofiarą Bogu na miłą woń”, a w Rz 12:1 wzywa odkupionych wierzących, by w odpowiedzi na miłosierdzie Boże złożyli własne ciała jako „ofiarę żywą, świętą, przyjemną Bogu”.

📌 PODSUMOWANIE REDAKCYJNE CCN:
Księga Kapłańska 1:1–17 otwiera naukę o świętym kulcie nie od surowego wykluczenia, lecz od głosu Boga zapraszającego człowieka z Namiotu Zgromadzenia. Poprzez gest nałożenia ręki, całkowite spalenie daru na ołtarzu i równy dostęp od cielca po gołębia tekst przygotowuje drogę do Ewangelii o Jezusie Chrystusie — jedynej doskonałej Ofierze, która raz na zawsze otworzyła grzesznikom dostęp do Ojca.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

// ── 2. QUIZ: 20 PYTAŃ Z KPŁ 1:1–17 (100% ZGODNE Z UBG-2025) ──
const quizItems = [
  {
    q: '1. Skąd PAN zawołał do Mojżesza i przemówił do niego na początku Księgi Kapłańskiej (Kpł 1:1)?',
    a: [
      'Ze szczytu gorejącego Synaju pośród grzmotów',
      'Z Namiotu Zgromadzenia',
      'Znad brzegu Morza Czerwonego',
      'Z obozu pokolenia Lewiego poza dziedzińcem',
    ],
    c: 1,
    note: 'Kpł 1:1: „I PAN zawołał do Mojżesza, i powiedział do niego z Namiotu Zgromadzenia:”',
  },
  {
    q: '2. Z jakich dwóch głównych grup zwierząt miała pochodzić ofiara dla PANA według ogólnej zasady z Kpł 1:2?',
    a: [
      'Z dzikiej zwierzyny leśnej albo z ryb morskich',
      'Z bydła, ze stada albo z trzody',
      'Z wielbłądów albo z osłów jucznych',
      'Wyłącznie z pierworodnych kóz górskich',
    ],
    c: 1,
    note: 'Kpł 1:2: „Jeśli ktoś z was zechce złożyć PANU ofiarę, niech złoży ją z bydła, ze stada albo z trzody.”',
  },
  {
    q: '3. Jakie wymagania musiał spełniać dar całopalny ze stada według Kpł 1:3?',
    a: [
      'Miała to być samica dowolnego wieku złożona o zmierzchu',
      'Samiec bez skazy, złożony dobrowolnie przed PANEM u wejścia do Namiotu Zgromadzenia',
      'Dowolne zwierzę wybrane losem przez starszych obozu',
      'Młode zwierzę złożone poza bramą obozu w kierunku zachodnim',
    ],
    c: 1,
    note: 'Kpł 1:3: „Jeśli jego ofiara całopalna będzie ze stada, niech złoży samca bez skazy. Niech go złoży dobrowolnie przed PANEM u wejścia do Namiotu Zgromadzenia.”',
  },
  {
    q: '4. Co ofiarujący miał uczynić swoją ręką przed zabiciem ofiary całopalnej i jaki był tego skutek (Kpł 1:4)?',
    a: [
      'Podnieść ręce ku niebu w milczeniu bez dotykania zwierzęcia',
      'Położyć swą rękę na głowie ofiary całopalnej, a zostanie przyjęta jako przebłaganie za niego',
      'Związać rogi ofiary błękitnym sznurem do ołtarza',
      'Dotknąć złotego ołtarza kadzenia wewnątrz Namiotu',
    ],
    c: 1,
    note: 'Kpł 1:4: „I położy swą rękę na głowie ofiary całopalnej, a zostanie przyjęta jako przebłaganie za niego.”',
  },
  {
    q: '5. Co z krwią zabitego cielca mieli zrobić kapłani, synowie Aarona, według Kpł 1:5?',
    a: [
      'Wylać ją całą poza obozem w miejscu popieliska',
      'Ofiarować krew i pokropić tą krwią z wierzchu dokoła ołtarz przed wejściem do Namiotu Zgromadzenia',
      'Wnieść ją każdego dnia do wnętrza Arki Świadectwa',
      'Zmieszać ją z oliwą na stole chlebów pokładnych',
    ],
    c: 1,
    note: 'Kpł 1:5: „A kapłani, synowie Aarona, ofiarują krew i pokropią tą krwią z wierzchu dokoła ołtarz, który jest przed wejściem do Namiotu Zgromadzenia.”',
  },
  {
    q: '6. Jakie dwie czynności z ciałem ofiary całopalnej opisuje Kpł 1:6 przed ułożeniem jej na ołtarzu?',
    a: [
      'Opalenie w ogniu i posypanie solą morską',
      'Obdarcie ofiary całopalnej ze skóry i pokrojenie jej na części',
      'Ugotowanie w miedzianym kotle na dziedzińcu',
      'Oddanie całej skóry i mięsa starszym pokolenia',
    ],
    c: 1,
    note: 'Kpł 1:6: „I obedrze ofiarę całopalną ze skóry, i pokroi ją na części.”',
  },
  {
    q: '7. Kto i co miał położyć na ołtarzu zanim ułożono części ofiary według Kpł 1:7?',
    a: [
      'Lewici mieli położyć kadzidło i wonne zioła',
      'Synowie kapłana Aarona mieli położyć ogień na ołtarzu i ułożyć drwa na ogniu',
      'Mojżesz miał wylać wodę z kadzi na rogi ołtarza',
      'Cały lud miał przynieść złote naczynia z namiotów',
    ],
    c: 1,
    note: 'Kpł 1:7: „Wtedy synowie kapłana Aarona położą ogień na ołtarzu i ułożą drwa na ogniu.”',
  },
  {
    q: '8. Co oprócz pokrojonych części kapłani mieli porządnie ułożyć na drwach według Kpł 1:8?',
    a: [
      'Skórę zwierzęcia oraz rogi',
      'Głowę i tłuszcz',
      'Chleb przaśny i wino ofiarne',
      'Wole oraz pióra ofiary',
    ],
    c: 1,
    note: 'Kpł 1:8: „Potem kapłani, synowie Aarona, porządnie ułożą te części oraz głowę i tłuszcz na drwach leżących na ogniu na ołtarzu.”',
  },
  {
    q: '9. Co należało obmyć wodą przed spaleniem wszystkiego na ołtarzu w Kpł 1:9?',
    a: [
      'Jedynie rogi i kopyta cielca',
      'Wnętrzności i nogi ofiary',
      'Skórę oraz drwa akacjowe',
      'Wyłącznie ręce ofiarującego po wyjściu z bramy',
    ],
    c: 1,
    note: 'Kpł 1:9: „A jego wnętrzności i nogi obmyje wodą. I kapłan spali to wszystko na ołtarzu. To jest całopalenie, ofiara ogniowa, miła woń dla PANA.”',
  },
  {
    q: '10. Jak Kpł 1:9, 13 i 17 nazywają całopalenie spalane w całości na ołtarzu?',
    a: [
      'Ofiara dziękczynna na posiłek kapłański',
      'Ofiara ogniowa, miła woń dla PANA',
      'Ofiara pokarmowa ze zboża i oliwy',
      'Ofiara cicha składana poza bramą obozu',
    ],
    c: 1,
    note: 'Kpł 1:9, 13, 17: „To jest całopalenie, ofiara ogniowa, miła woń dla PANA.”',
  },
  {
    q: '11. Z jakich zwierząt pochodziła druga kategoria ofiary całopalnej z trzody w Kpł 1:10?',
    a: [
      'Z cielców albo młodych byczków',
      'Z owiec lub kóz — samiec bez skazy',
      'Z saren i jeleni pustynnych',
      'Z synogarlic albo młodych gołębi',
    ],
    c: 1,
    note: 'Kpł 1:10: „A jeśli jego ofiara na całopalenie będzie z trzody, owiec lub kóz, niech weźmie samca bez skazy;”',
  },
  {
    q: '12. Po której stronie ołtarza należało zabić ofiarę całopalną z trzody (owiec lub kóz) według Kpł 1:11?',
    a: [
      'Po południowej stronie obok kadzi',
      'Po północnej stronie obok ołtarza przed PANEM',
      'Po zachodniej stronie za Arką Przymierza',
      'Na zewnątrz bramy wschodniej przy popielisku',
    ],
    c: 1,
    note: 'Kpł 1:11: „I zabije go obok ołtarza po północnej stronie przed PANEM.”',
  },
  {
    q: '13. Ile części ofiary z owcy lub kozy kapłan spalał na ołtarzu według Kpł 1:13?',
    a: [
      'Tylko tłuszcz i głowę, a resztę oddawał ofiarującemu',
      'Wszystko — po obmyciu wnętrzności i nóg wodą spalał całość na ołtarzu',
      'Połowę spalał na ołtarzu, a połowę przechowywał do rana',
      'Jedynie krew i kości nóg',
    ],
    c: 1,
    note: 'Kpł 1:13: „Wnętrzności zaś i nogi obmyje wodą. I kapłan weźmie to wszystko, i spali na ołtarzu.”',
  },
  {
    q: '14. Jakie ptaki były dopuszczone jako ofiara całopalna dla PANA w Kpł 1:14?',
    a: [
      'Orły albo jastrzębie pustynne',
      'Synogarlice albo młode gołębie',
      'Przepiórki złowione w obozie',
      'Wróble albo jaskółki gniazdujące przy namiotach',
    ],
    c: 1,
    note: 'Kpł 1:14: „A jeśli jego ofiara na całopalenie dla PANA będzie z ptactwa, niech weźmie swoją ofiarę z synogarlic albo z młodych gołębi.”',
  },
  {
    q: '15. Co kapłan czynił z głową i krwią ptaka przy ołtarzu według Kpł 1:15?',
    a: [
      'Wypuszczał ptaka żywego na pustynię po pokropieniu go wodą',
      'Ukręcał mu głowę i spalał na ołtarzu, a jego krew wyciskał na ścianę ołtarza',
      'Zanosił krew ptaka na zasłonę Miejsca Najświętszego',
      'Spalał ptaka wyłącznie z pierzem przed bramą obozu',
    ],
    c: 1,
    note: 'Kpł 1:15: „Kapłan przyniesie go do ołtarza, ukręci mu głowę i spali na ołtarzu, a jego krew wyciśnie na ścianę ołtarza.”',
  },
  {
    q: '16. Co należało usunąć z ptaka i gdzie to wyrzucić według Kpł 1:16?',
    a: [
      'Nogi i dziób — na północną stronę poza obóz',
      'Wole wraz z jego pierzem — na popielisko obok ołtarza po wschodniej stronie',
      'Skrzydła — do miedzianej kadzi z wodą',
      'Serce i pióra ogonowe — przed wejście do Namiotu Zgromadzenia',
    ],
    c: 1,
    note: 'Kpł 1:16: „I usunie wole wraz z jego pierzem i wyrzuci je na popielisko, obok ołtarza po wschodniej stronie;”',
  },
  {
    q: '17. Jak kapłan miał postąpić ze skrzydłami ptaka przed spaleniem go na ołtarzu (Kpł 1:17)?',
    a: [
      'Całkowicie oderwać oba skrzydła i spalić osobno',
      'Naderwać jego skrzydła, ale ich nie odrywać',
      'Pozostawić skrzydła zupełnie nienaruszone i przykryte skórą',
      'Złożyć skrzydła na stole chlebów pokładnych',
    ],
    c: 1,
    note: 'Kpł 1:17: „I naderwie jego skrzydła, ale ich nie oderwie. I kapłan spali to na ołtarzu, na drwach leżących na ogniu.”',
  },
  {
    q: '18. Dlaczego Bóg w Kpł 1 dopuścił trzy różne rodzaje zwierząt na ofiarę całopalną (bydło, trzoda, ptactwo)?',
    a: [
      'Ponieważ każdy rodzaj ofiary służył innym bogom plemiennym',
      'Aby zarówno zamożny, jak i najuboższy człowiek miał pełny dostęp do przebłagania i tej samej miłej woni przed PANEM',
      'Ponieważ ptaki były przeznaczone wyłącznie dla Mojżesza i Aarona',
      'Aby ubodzy otrzymywali tylko połowę Bożego przebaczenia',
    ],
    c: 1,
    note: 'Wszystkie trzy ofiary — z bydła (w. 9), z trzody (w. 13) i z ptactwa (w. 17) — kończą się tym samym potwierdzeniem: „To jest całopalenie, ofiara ogniowa, miła woń dla PANA” (por. Łk 2:24).',
  },
  {
    q: '19. Który werset Nowego Testamentu wprost nazywa ofiarę Jezusa Chrystusa „darem i ofiarą Bogu na miłą woń”, nawiązując do Kpł 1?',
    a: [
      'Ewangelia Mateusza 5:3',
      'List do Efezjan 5:2',
      'List Jakuba 1:12',
      'Dzieje Apostolskie 1:8',
    ],
    c: 1,
    note: 'Ef 5:2: „I postępujcie w miłości, jak i Chrystus umiłował nas i wydał samego siebie za nas jako dar i ofiarę Bogu na miłą woń.”',
  },
  {
    q: '20. Jakiej ofiary oczekuje Bóg od wierzących w Nowym Testamencie w odpowiedzi na Jego miłosierdzie (Rz 12:1)?',
    a: [
      'Powtarzania codziennych całopaleń ze zwierząt na ołtarzu miedzianym',
      'Składania swoich ciał jako ofiary żywej, świętej i przyjemnej Bogu w rozumnej służbie',
      'Milczenia z daleka od Namiotu Zgromadzenia bez żadnej służby',
      'Wykupywania łaski poprzez płatne pielgrzymki',
    ],
    c: 1,
    note: 'Rz 12:1: „Proszę więc was, bracia, przez miłosierdzie Boże, abyście składali wasze ciała jako ofiarę żywą, świętą, przyjemną Bogu, to jest wasza rozumna służba.”',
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

Dziś jest Dzień 71: uroczyście otwieramy trzecią księgę Pisma Świętego — Księgę Kapłańską (Kpł 1:1–17)! Poprzednia księga, Księga Wyjścia, zamknęła się przejmującym napięciem: gdy Mojżesz wniósł i ustawił wszystkie sprzęty Przybytku, Obłok okrył Namiot Zgromadzenia, a Chwała PANA tak potężnie wypełniła świątynię, że sam Mojżesz nie mógł wejść do środka (Wj 40:34–35). W tym miejscu rodzi się najważniejsze pytanie ludzkiego istnienia: skoro nawet wierny prorok nie potrafi o własnych siłach przekroczyć progu Bożej świętości, jak grzeszny człowiek może zbliżyć się do żywego Boga?

Odpowiedź przychodzi natychmiast w pierwszym wersecie Księgi Kapłańskiej: nie człowiek wyważa drzwi nieba, ale sam PAN woła z Namiotu Zgromadzenia i podaje drogę ofiary przebłagania. Zanim przejdziesz do egzegezy, przeczytaj spokojnie cały pierwszy rozdział w przekładzie UBG. Zwróć uwagę na dobrowolność ofiary, gest położenia ręki na głowie zwierzęcia, rolę krwi i ognia, obmycie wodą oraz zdumiewającą troskę Boga o ubogich w trzech kolejnych kategoriach daru: z bydła, z trzody i z ptactwa.

TEKST PISMA ŚWIĘTEGO (UBG — ${READING})
${buildVersesDocxText()}

KLUCZE JĘZYKOWE & KODY STRONGA (${READING})
• H7121 — קָרָא (qara): zawołać, wezwać po imieniu — od słowa „I zawołał” (*wajjikra*) bierze się hebrajska nazwa Księgi Kapłańskiej (Kpł 1:1).
• H7133 — קָרְבָּן (korban): ofiara, dar przyniesiony blisko Boga, od rdzenia *qarav* H7126 „zbliżyć się” (Kpł 1:2–3, 10, 14).
• H5930 — עֹלָה (olah): ofiara całopalna, dosłownie „to, co wznosi się w górę” w dymie całkowitego oddania (Kpł 1:3–4, 6, 9–10, 13–14, 17).
• H8549 — תָּמִים (tamim): bez skazy, nienaganny, zupełny — bezwzględny wymóg wobec ofiary zapowiadający bezgrzeszność Chrystusa (Kpł 1:3, 10; por. 1 P 1:19).
• H7522 — רָצוֹן (ratzon): dobra wola, przychylność, dobrowolne przyjęcie daru przed PANEM (Kpł 1:3; por. w. 4 *nirzah* H7521).
• H5564 — סָמַךְ (samakh): położyć i mocno oprzeć rękę na głowie ofiary w akcie utożsamienia i przekazania winy (Kpł 1:4).
• H3722 — כָּפַר (kapar / lekapper): dokonać przebłagania, zakryć winę i pojednać grzesznika z Bogiem (Kpł 1:4).
• H1818 — דָּם (dam): krew życia ofiarowana i pokropiona dokoła ołtarza (Kpł 1:5, 11, 15; por. Hbr 9:22).
• H7381 & H5207 — רֵיחַ נִיחֹחַ (reiach nichoach): kojąca, miła woń dla PANA wznosząca się z posłusznej ofiary ogniowej (Kpł 1:9, 13, 17; por. Ef 5:2).
• H4454 — מָלַק (malak): ukręcenie głowy ofiarnego ptaka przy ołtarzu, z wyciśnięciem krwi na jego ścianę (Kpł 1:15).

ANALIZA EGZEGETYCZNA — 5 CZĘŚCI, 45 PUNKTÓW

CZĘŚĆ I — GŁOS PANA Z NAMIOTU ZGROMADZENIA I ISTOTA DARU *KORBAN* (KPŁ 1:1–2)
1. Kpł 1:1 — „I PAN zawołał do Mojżesza”: Spójnik „I” (*waw* koniunktywne) łączy Księgę Kapłańską bezpośrednio z Wj 40:35 — Bóg sam przerywa dystans swoją łaskawą inicjatywą!
2. Kpł 1:1 — „powiedział do niego z Namiotu Zgromadzenia”: Bóg nie przemawia już tylko z dalekiego szczytu góry Synaj (Wj 19), lecz z wnętrza Przybytku postawionego pośrodku obozu.
3. Kpł 1:1 — Mojżesz słucha z progu: Ponieważ Chwała PANA napełniła Namiot, nawet pośrednik Starego Przymierza potrzebuje Bożego słowa i porządku ofiar, aby wejść w społeczność.
4. Kpł 1:1 — *Wajjikra*: Hebrajski tytuł księgi oznacza „I zawołał” — biblijny kult nie jest wynalazkiem ludzkiej religijności, lecz odpowiedzią na wołanie Stwórcy.
5. Kpł 1:2 — „Przemów do synów Izraela”: Prawo ofiar nie jest tajemną wiedzą wyłącznie dla elity kapłańskiej; cały naród ma rozumieć znaczenie drogi pojednania.
6. Kpł 1:2 — „Jeśli ktoś z was zechce złożyć PANU ofiarę”: Użycie słowa *adam* („człowiek / ktokolwiek z was”) podkreśla powszechność i dobrowolność zaproszenia — łaska otwiera się dla każdego.
7. Kpł 1:2 — *Korban* (H7133): Słowo to pochodzi od czasownika „zbliżyć się” (*qarav*, H7126) — prawdziwa ofiara to nie handel z Bogiem, lecz środek zbliżenia człowieka do Świętego.
8. Kpł 1:2 — „z bydła, ze stada albo z trzody”: Bóg nie żąda rzeczy niemożliwych do zdobycia ani ludzkich ofiar (jak czyniły narody Kanaanu, por. Kpł 18:21), lecz czystych zwierząt domowych z własnej pracy ludu.
9. Kpł 1:1–2 — Struktura pięciu wielkich ofiar (Kpł 1–7): Całopalenie otwiera listę nie dlatego, że jest chronologicznie pierwsze w liturgii grzesznika (gdzie ofiara za grzech bywa wstępem), lecz dlatego, że teologicznie wyraża najpełniejszy cel: całkowite oddanie Bogu.

CZĘŚĆ II — CAŁOPALENIE ZE STADA BYDŁA: SKAZA, RĘKA, KREW I CAŁKOWITE SPALENIE (KPŁ 1:3–9)
10. Kpł 1:3 — „ofiara całopalna” (*olah*): Od rdzenia „wstępować w górę” — w przeciwieństwie do ofiar biesiadnych, w całopaleniu człowiek nie zabiera dla siebie mięsa; całość należy wyłącznie do PANA.
11. Kpł 1:3 — „samca bez skazy” (*zakar tamim*): Składamy Bogu to, co najcenniejsze i nienaruszone, nigdy resztek ani zwierząt chorych (por. Ml 1:8), bo dar zapowiada bezgrzesznego Zbawiciela.
12. Kpł 1:3 — „złoży dobrowolnie przed PANEM”: Hebrajskie *lirtzono* oznacza zarówno dobrowolność serca ofiarującego, jak i jego przychylne przyjęcie przed obliczem Boga.
13. Kpł 1:3 — „u wejścia do Namiotu Zgromadzenia”: Wszystko odbywa się jawnie, w jedynym miejscu wyznaczonym przez Boga — człowiek nie wybiera sobie własnego ołtarza na prywatnych wzgórzach (por. Kpł 17:3–4).
14. Kpł 1:4 — „I położy swą rękę na głowie ofiary całopalnej”: Czasownik *samakh* (H5564) oznacza mocne oparcie ciężaru dłoni — ofiarujący nie jest widzem ceremonii, lecz osobiście utożsamia się z ofiarą.
15. Kpł 1:4 — „a zostanie przyjęta jako przebłaganie za niego”: Całopalenie łączyło w sobie zarówno uwielbienie i poświęcenie, jak i realne przebłaganie (*kapper*, H3722) za ludzką grzeszność (por. Hi 1:5).
16. Kpł 1:5 — „Potem zabije tego cielca przed PANEM”: To sam ofiarujący — nie sam kapłan — zadaje śmierć zwierzęciu (por. w. 5 i 11), oglądając z bliska śmiertelny skutek własnego grzechu (Rz 6:23).
17. Kpł 1:5 — „A kapłani, synowie Aarona, ofiarują krew i pokropią tą krwią z wierzchu dokoła ołtarz”: Od chwili przelania krwi posługę przejmuje wyznaczony pośrednik kapłański — „bez przelania krwi nie ma przebaczenia grzechów” (Hbr 9:22).
18. Kpł 1:6 — „obedrze ofiarę całopalną ze skóry, i pokroi ją na części”: Skóra przypadała kapłanowi (Kpł 7:8), a dokładny podział części świadczy o godności, ładzie i przejrzystości służby.
19. Kpł 1:7–9 — „położą ogień... ułożą drwa... wnętrzności i nogi obmyje wodą... spali to wszystko”: Ogień ołtarza, uporządkowane drwa i obmycie wnętrzności (symbolu myśli i pragnień) oraz nóg (symbolu dróg życiowych) pokazują, że Bóg przyjmuje całe, oczyszczone życie człowieka jako „miłą woń dla PANA” (por. Rdz 8:21).

CZĘŚĆ III — OFIARA CAŁOPALNA Z TRZODY OWIEC LUB KÓZ (KPŁ 1:10–13)
20. Kpł 1:10 — „A jeśli jego ofiara na całopalenie będzie z trzody, owiec lub kóz”: Nie każdego w obozie było stać na kosztownego cielca — Bóg od początku dostosowuje próg do możliwości rodziny.
21. Kpł 1:10 — „niech weźmie samca bez skazy”: Mniejsza wartość materialna (owca lub koza zamiast cielca) nie obniża standardu moralno-duchowego — dar nadal musi być „bez skazy” (*tamim*).
22. Kpł 1:11 — „zabije go obok ołtarza po północnej stronie przed PANEM”: Tradycja biblijna wyznacza stałą stronę północną dla zabijania ofiar całopalnych, za grzech i za winę, zachowując ład przestrzenny w całym obozie (por. Kpł 4:24; Ez 40:39–43).
23. Kpł 1:11 — „pokropią jego krwią z wierzchu ołtarz dokoła”: Krew owcy lub kozy ma przy ołtarzu dokładnie tę samą wartość pojednania co krew cielca.
24. Kpł 1:12 — „pokroi go na części wraz z jego głową i tłuszczem. A kapłan ułoży je porządnie”: Bóg jest Bogiem ładu, nawet w drobnych szczegółach służby (por. 1 Kor 14:40).
25. Kpł 1:13 — „Wnętrzności zaś i nogi obmyje wodą”: Powtórzenie obmycia przypomina, że nawet najmniejsza ofiara wznoszona przed Boga wymaga czystości serca i postępowania.
26. Kpł 1:13 — „To jest całopalenie, ofiara ogniowa, miła woń dla PANA”: Brak jakiejkolwiek degradacji w ocenie Boga — owca z trzody daje tę samą „miłą woń” co wielki cielec!
27. Kpł 1:10–13 — Od Abla (Rdz 4:4) i Izaaka (Rdz 22:13) przez Paschę (Wj 12:5) po Kpł 1:10: Obraz baranka bez skazy staje się centralną nicią wiodącą Pisma aż do Golgoty (J 1:29).

CZĘŚĆ IV — OFIARA CAŁOPALNA Z PTACTWA DLA NAJUBOŻSZYCH (KPŁ 1:14–17)
28. Kpł 1:14 — „z ptactwa... z synogarlic albo z młodych gołębi”: Dla najuboższych Izraelitów, którzy nie posiadali ani wołu, ani owcy (por. Kpł 5:7; Kpł 12:8), Bóg wyznacza dostępne na pustyni i tanie ptactwo.
29. Kpł 1:14 — Świadectwo Ewangelii Łukasza (Łk 2:22–24): Kiedy Józef i Maria przynieśli Dzieciątko Jezus do świątyni, złożyli właśnie „parę synogarlic albo dwa młode gołębie” — Święta Rodzina żyła w ubóstwie objętym troską Kpł 1:14!
30. Kpł 1:15 — „Kapłan przyniesie go do ołtarza, ukręci mu głowę... a jego krew wyciśnie na ścianę ołtarza”: Przy małym ptaku kapłan osobiście pomaga ubogiemu przy samym ołtarzu, aby żadna kropla krwi nie przepadła.
31. Kpł 1:16 — „usunie wole wraz z jego pierzem i wyrzuci je na popielisko, obok ołtarza po wschodniej stronie”: Nawet z małego ptaka usuwa się niestrawioną zawartość wola, by na ołtarz trafiło wyłącznie to, co czyste.
32. Kpł 1:17 — „naderwie jego skrzydła, ale ich nie oderwie”: Naderwanie skrzydeł otwierało ptaka dla ognia, ale nie rozrywało go na drobne strzępy — ofiara ubogiego nie mogła zniknąć lekceważona na ołtarzu!
33. Kpł 1:17 — „To jest całopalenie, ofiara ogniowa, miła woń dla PANA”: Trzecie i ostatnie potwierdzenie zamyka rozdział równością łaski — Bóg patrzy na serce i wiarę, nie na cenę rynkową zwierzęcia (por. Mk 12:41–44).
34. Kpł 1:1–17 — Trzy warstwy społeczne, jeden ołtarz: Bogaty ze stada, średniozamożny z trzody i ubogi z ptactwem stają przy tym samym ołtarzu przed tym samym Świętym Bogiem.
35. Kpł 1:1–17 — Równowaga miłości i sprawiedliwości: Bóg nigdy nie lekceważy świętości (zawsze wymagana jest śmierć niewinnej ofiary i krew), ale w swoim miłosierdziu zniża próg materialny aż do młodego gołębia.

CZĘŚĆ V — WYPEŁNIENIE W JEZUSIE CHRYSTUSIE I ŻYCIU KOŚCIOŁA (ST → NT)
36. J 1:29 — „Oto Baranek Boży, który gładzi grzech świata”: Wszystkie ofiary całopalne z bydła, trzody i ptactwa były proroczym cieniem wskazującym na Jezusa Chrystusa!
37. 1 P 1:18–19 — „drogą krwią Chrystusa jako baranka niewinnego i nieskalanego”: Greckie określenie bezgrzeszności Jezusa jest dokładnym odpowiednikiem hebrajskiego *tamim* („bez skazy”) z Kpł 1:3, 10!
38. Ef 5:2 — „Chrystus umiłował nas i wydał samego siebie za nas jako dar i ofiarę Bogu na miłą woń”: Apostoł Paweł cytuje tu wprost greckie tłumaczenie Kpł 1:9 (*eis osmen euodias*)! Krzyż Chrystusa jest prawdziwym całopaleniem miłym Bogu.
39. Hbr 10:5–10 — „przygotowałeś mi ciało... Jesteśmy uświęceni przez ofiarę ciała Jezusa Chrystusa raz na zawsze”: Krew cielców i kozłów jedynie zapowiadała i czasowo zakrywała winę; dopiero dobrowolne posłuszeństwo Syna Bożego przyniosło wieczne przebłaganie.
40. 2 Kor 5:21; Kpł 1:4 — Wymiana przymierza przez włożenie ręki: Jak ofiarujący kładł rękę na głowie nieskazitelnego baranka, tak przez wiarę nasz grzech został przypisany Chrystusowi, abyśmy w Nim stali się sprawiedliwością Bożą!
41. Hbr 9:14 — „krew Chrystusa, który przez Ducha wiecznego ofiarował Bogu samego siebie bez skazy, oczyści wasze sumienie z martwych uczynków”: Ofiara Chrystusa oczyszcza nie tylko zewnętrzne ręce, ale głębię ludzkiego sumienia.
42. Hbr 9:26; Hbr 10:12, 14 — Koniec powtarzania ofiar krwawych: Chrystus złożył jedną ofiarę za grzechy na zawsze — dzisiejszy Kościół nie potrzebuje już ołtarza krwawych zwierząt, lecz chwyta się z wiarą dokonanego dzieła Golgoty.
43. Rz 12:1 — Żywa ofiara wierzących: Skoro Chrystus złożył za nas doskonałą ofiarę przebłagania, jedyną właściwą odpowiedzią na łaskę jest oddanie Bogu całego naszego życia jako „ofiary żywej, świętej, przyjemnej Bogu”.
44. 2 Tm 4:6; Flp 2:17 — Całopalenie codziennego poświęcenia: Nawet najprostsza służba, modlitwa i miłość bliźniego (Flp 4:18; Hbr 13:15–16) są dla Boga duchową ofiarą miłej woni!
45. Łk 2:24 + Ap 5:9 — Od gołębi w świątyni do tronu Baranka: Ten, za którego ubodzy rodzice złożyli dwa gołębie według Kpł 1:14, sam stał się Barankiem wykupującym ludzi z każdego narodu swoją krwią na wieki!

JEZUS W CENTRUM — NIESKALANY BARANEK I OFIARA NA MIŁĄ WOŃ DLA BOGA
1. Jezus Chrystus — Głos Łaski Wołający z Namiotu Zgromadzenia (Kpł 1:1; J 1:14, 18): Tak jak w Kpł 1:1 PAN sam przemówił do człowieka z wnętrza Przybytku, tak w pełni czasów Bóg przemówił do nas przez Syna (Hbr 1:1–2), otwierając drogę do serca Ojca.
2. Jezus Chrystus — Nasza Ofiara Bez Skazy (*Tamim*) (Kpł 1:3, 10; 1 P 1:19): Żaden człowiek nie przyniósłby przed Boga daru wolnego od skazy własnej natury, dlatego Ojciec posłał swojego Syna — Baranka niewinnego i nieskalanego.
3. Jezus Chrystus — Zastępca, na Którego Przeszła Nasza Wina (Kpł 1:4; 2 Kor 5:21): Położenie ręki na głowie ofiary zapowiada wiarę chwytającą się krzyża Chrystusa, gdzie Ten, który nie znał grzechu, stał się za nas grzechem, abyśmy zostali przyjęci jako przebłaganie!
4. Jezus Chrystus — Ofiara Całkowitego Oddania na Miłą Woń (Kpł 1:9, 13, 17; Ef 5:2): Jezus nie zachował dla siebie ani kropli własnego egoizmu — wydał całego siebie Ojcu w miłości, która stała się najczystszą miłą wonią przed tronem nieba.
5. Jezus Chrystus — Zbawiciel Ubogich w Duchu (Kpł 1:14–17; Łk 2:24; Mt 11:28): Bóg, który przyjmował młodego gołębia od ubogiego Izraelity, w Chrystusie obdarza darmowym zbawieniem każdego, kto przychodzi z pustymi rękami wiary.
6. Jezus Chrystus — Ten, Który Przemienia Nasze Życie w Żywą Ofiarę (Kpł 1:9; Rz 12:1): Oczyszczeni Jego krwią i obmyci Słowem oddajemy dziś Bogu myśli („wnętrzności”) i drogi („nogi”) w codziennej wdzięczności.

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 1:1 → Wj 40:34–35 (Od milczenia przed Chwałą do głosu z Namiotu): Dlaczego Księga Kapłańska otwiera się wołaniem PANA ze środka Namiotu, do którego Mojżesz nie mógł wejść?
• Kpł 1:2–3 → Rdz 8:20–21 (Pierwsze wspomnienie ołtarza i miłej woni): Co łączy całopalenie Noego po potopie z prawem o całopaleniu na Synaju?
• Kpł 1:3, 10 → Ml 1:8, 13–14 (Ofiara bez skazy a resztki): Dlaczego Bóg stanowczo odrzuca dar „kulawy i chory”, skoro sam przyjmuje ubogiego gołębia?
• Kpł 1:3 → 2 Kor 9:7 (Dobrowolność daru): Jak dobrowolność ofiary w Kpł 1:3 łączy się z radosnym dawaniem w Nowym Testamencie?
• Kpł 1:4 → Iz 53:6, 10; 2 Kor 5:21 (Nałożenie ręki a przeniesienie winy): Czego uczy gest położenia ręki na głowie zwierzęcia o zastępczej śmierci Chrystusa?
• Kpł 1:5 → Hbr 9:22 (Przelanie krwi na ołtarzu): Dlaczego przebaczenie grzechów jest nierozerwalnie związane z przelaniem krwi życia?
• Kpł 1:9, 13 → Ps 51:10–12; Ef 5:26 (Obmycie wnętrzności i nóg): Jakie obszary ludzkiego życia symbolizują „wnętrzności” (serce) oraz „nogi” (postępowanie) obmywane wodą?
• Kpł 1:9, 13, 17 → Ef 5:2; Flp 4:18 (Miła woń dla PANA): Co sprawiło, że śmierć Jezusa oraz ofiarna miłość wierzących stały się „miłą wonią” dla Boga?
• Kpł 1:10–11 → J 1:29; 1 P 1:18–19 (Baranek bez skazy): Jak ofiara z trzody w Kpł 1 zapowiada Baranka Bożego gładzącego grzech świata?
• Kpł 1:14–17 → Łk 2:22–24 (Synogarlice i młode gołębie): Czego uczy nas fakt, że Maria i Józef złożyli w świątyni właśnie ofiarę ubogich z Kpł 1:14?
• Kpł 1:1–17 → Hbr 10:1–14 (Cień a rzeczywistość): Dlaczego ofiary z Kpł 1 musiały być powtarzane bez końca, a ofiara Jezusa dokonała się raz na zawsze?
• Kpł 1:3–17 → Rz 12:1 (Całopalenie w życiu ucznia): Co oznacza dzisiaj złożenie własnego ciała jako „ofiary żywej, świętej, przyjemnej Bogu”?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. To Bóg robi pierwszy krok ku grzesznikowi: Nie muszę zdobywać Jego uwagi krzykiem — On sam woła mnie z Namiotu Zgromadzenia (Kpł 1:1).
• 2. Przystęp do Boga wymaga czystej ofiary, a nie moich wymówek: Własną ręką wiary chwytam się przebłagania w Chrystusie (Kpł 1:4).
• 3. Bóg nie chce okruchów mojego życia: Całopalenie uczy oddawania Stwórcy całego serca, czasu i planów bez ukrytych stref zastrzeżonych.
• 4. Moja wartość przed Bogiem nie zależy od stanu konta: Ubodzy gołębiarze otrzymywali z ołtarza tę samą „miłą woń” łaski co zamożni hodowcy bydła (Kpł 1:14–17).
• 5. Prawdziwe nabożeństwo łączy gorliwość ognia z oczyszczeniem wodą: Zarówno moje wnętrze („wnętrzności”), jak i codzienne ścieżki („nogi”) potrzebują obmycia Słowem (Kpł 1:9).
• 6. Ład i szacunek w służbie należą do natury Boga: Nawet w najdrobniejszych sprawach pracy i modlitwy unikam bylejakości (Kpł 1:8, 12).
• 7. Krew Jezusa Chrystusa raz na zawsze zastąpiła tysiące ofiar Starego Przymierza (Hbr 10:10–14).
• 8. Całe moje dzisiejsze życie — w domu, pracy i relacjach — może stać się żywą ofiarą wdzięczności (Rz 12:1).

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Czy w swojej codziennej relacji z Bogiem pamiętasz, że to On pierwszy woła do Ciebie przez Swoje Słowo, tak jak zawołał do Mojżesza z Namiotu (Kpł 1:1)?
2. Co dla Ciebie osobiście znaczy „położyć rękę na głowie ofiary” — czy oparłeś cały ciężar swojej winy wyłącznie na Jezusie, czy nadal próbujesz sam za siebie płacić (Kpł 1:4)?
3. Czy w Twoim życiu są obszary, które chętnie oddajesz Bogu, oraz takie, które zatrzymujesz jak „mięso dla siebie” zamiast złożyć je w całopaleniu?
4. Czy przynosisz Bogu to, co w Twoim dniu najlepsze (pierwszy czas poranka, pełną uwagę), czy raczej „resztki” po zmęczeniu (Kpł 1:3)?
5. Co w Twoich myślach („wnętrzności”) lub codziennym postępowaniu („nogi”) wymaga dziś oczyszczenia w wodzie Słowa i modlitwy (Kpł 1:9)?
6. Czy kiedykolwiek czułeś się „za mały” lub „za biedny” duchowo, aby służyć Bogu — i jak pociesza Cię obietnica o gołębiu z Kpł 1:14–17?
7. Co dziś w Twoim domu lub miejscu pracy mogłoby stać się „miłą wonią dla PANA” — cichym aktem miłości, cierpliwości albo przebaczenia (Ef 5:2)?
8. Który fragment dzisiejszego rozdziału Księgi Kapłańskiej najbardziej zmienił Twoje spojrzenie na starotestamentowe ofiary?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 1:1–17)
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
Pierwszy rozdział Księgi Kapłańskiej obala mit o „suchej księdze przepisów”. Już pierwsze zdanie odsłania serce Boga, który woła do człowieka z Namiotu Zgromadzenia, aby nikt nie musiał stać bezradnie przed zasłoną Jego chwały. Od bogatego hodowcy bydła aż po ubogiego człowieka przynoszącego synogarlicę — dla każdego otwarta jest droga przebłagania i ta sama „miła woń” przyjęcia przed PANEM.

Podejmij dziś osobistą decyzję u progu Księgi Kapłańskiej: połóż rękę swojej wiary na doskonałej Ofierze Jezusa Chrystusa i złóż Bogu cały ten dzień w czystości serca i pełnym oddaniu!

MOJA DECYZJA:
„Panie Jezu Chryste! Dziękuję Ci, że jako Baranek bez skazy wydałeś samego siebie za mnie jako ofiarę Bogu na miłą woń. Kładę dziś przez wiarę moją rękę na Twojej doskonałej ofierze i przyjmuję Twoje przebłaganie. Nie chcę dawać Bogu resztek mojego czasu i serca — oddaję Ci całe moje życie, myśli i drogi jako żywą ofiarę wdzięczności!”

MODLITWA NA 10 GRUDNIA 2026 R.
Wszechmogący i miłosierny Ojcze w niebie! Dziękujemy Ci za otwarcie Księgi Kapłańskiej i za głos łaski, którym sam zawołałeś z Namiotu Zgromadzenia. Dziękujemy Ci, że nie pozostawiłeś grzesznego człowieka za zamkniętą bramą Twojej świętości, ale od samego początku ukazałeś drogę przebłagania i przyjęcia dostępną zarówno dla możnych, jak i dla najuboższych.
Przepraszamy Cię, Panie, za wszelką powierzchowność w modlitwie, za składanie Ci resztek naszej uwagi oraz za chwile zwątpienia, gdy myśleliśmy, że nasze małe możliwości albo ubóstwo wykluczają nas ze służby dla Ciebie. Obmyj nasze wnętrza i nasze codzienne drogi czystą wodą Twojego Słowa.
Panie Jezu Chryste, Ty jesteś naszym jedynym Barankiem bez skazy i ofiarą na miłą woń dla Ojca. Przez Twoją krew mamy śmiały przystęp do tronu łaski raz na zawsze. Uczyń nasze dzisiejsze życie, pracę i domy żywą, świętą i przyjemną Bogu ofiarą wdzięczności w ten czwartek. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj cały rozdział Kpł 1:1–17 w przekładzie UBG i zapamiętaj werset Kpł 1:4 o położeniu ręki na ofierze oraz przyjęciu przebłagania.
[ ] 2. Przeczytaj fragmenty Ef 5:1–2, Hbr 10:5–14 oraz Rz 12:1, łącząc ofiarę całopalną Starego Testamentu z ofiarą Chrystusa i życiem ucznia.
[ ] 3. Oddaj dziś Bogu w szczerej modlitwie „pierwociny” swojego dnia — pierwszą myśl, pierwszy kwadrans ze Słowem i najważniejsze plany tego czwartku (Kpł 1:3).
[ ] 4. Dokonaj rachunku serca w duchu Kpł 1:9: nazwij po imieniu jedną myśl („wnętrzności”) lub nawyk („nogi”), które potrzebują dziś oczyszczenia przed Bogiem.
[ ] 5. Okaż dzisiaj praktyczną życzliwość lub wsparcie komuś, kto czuje się „ubogi” lub pominięty — pamiętając o równym miejscu gołębi przy Bożym ołtarzu (Kpł 1:14–17).
[ ] 6. Zrób coś bezinteresownego dla swojej rodziny lub wspólnoty tak, by ten ukryty gest był „miłą wonią dla PANA” bez szukania poklasku ludzi.
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 1 i oznacz Dzień 71 jako ukończony w Akademii Biblijnej.

JUTRO — 11 GRUDNIA 2026 R.
DZIEŃ 72 — OFIARA POKARMOWA: MĄKA PSZENNA, OLIWA, KADZIDŁO I SÓL PRZYMIERZA (KPŁ 2:1–16)
Jutro w drugim rozdziale Księgi Kapłańskiej poznamy bezkrwawą ofiarę pokarmową z najczystszej mąki pszennej, oliwy i kadzidła — bez zakwasu i miodu, lecz zawsze z solą przymierza Bożego (Kpł 2:1–16)!
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 71 (12 sekcji)...');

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

// ── 5. BUDOWANIE PLIKU HTML LEKCJI (SZABLON DZIEŃ 70 = 24/24 WZÓR DNIA 1, PEŁNE 12 SEKCJI GPT) ──
console.log('🌐 Generuję plik HTML lekcji Dnia 71 (4 ścieżki Clean URLs + kolejka)...');
const template70Path = path.join(REPO, 'akademia/kurscodzienny/dzien-70.html');
let html = fs.readFileSync(template70Path, 'utf8');

// 5.1 Meta, tytuły i social share
html = html.replace(
  /<title>Dzień 70: [^<]+<\/title>/,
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
  /kc_day_70_oblok_chwaly_przybytku\.jpg(\?v=\d+)?/g,
  `${IMG_FILENAME}?v=20261210`
);

html = html.replace(/kurscodzienny%2Fdzien-70/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(/share=dzien-70/g, `share=dzien-${DAY_NUM}`);
html = html.replace(/Dzie%C5%84%2070%3A/g, `Dzie%C5%84%20${DAY_NUM}%3A`);

// 5.2 Nawigacja i okruszki
html = html.replace(
  /<span class="text-zinc-500">Księga Wyjścia<\/span>/,
  `<span class="text-zinc-500">Księga Kapłańska</span>`
);
html = html.replace(
  /<span class="text-amber-400 font-semibold">Dzień 70<\/span>/,
  `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`
);

const nav70Regex =
  /<a href="\/akademia\/kurscodzienny\/dzien-69"[\s\S]*?<\/span>\s*<\/span>\s*<\/div>/;
const nav71Block = `<a href="/akademia/kurscodzienny/dzien-70" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień 70</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień 72 (Piątek) →</span>
        </span>
      </div>`;
if (!nav70Regex.test(html)) {
  throw new Error('Nie znaleziono bloku nawigacji Dnia 70 w szablonie');
}
html = html.replace(nav70Regex, nav71Block);

// 5.3 Hero i grafika
html = html.replace(/<span>Dzień 70 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/<span>Księga Wyjścia<\/span>/g, `<span>Księga Kapłańska</span>`);
html = html.replace(/9 GRUDNIA 2026 • ŚRODA/g, DATE_SHORT_UPPER);
html = html.replace(
  /<h1 class="[^"]+">[\s\S]*?<\/h1>/,
  `<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`
);
html = html.replace(
  /<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/,
  `<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`
);
html = html.replace(
  /alt="Dzień 70:[^"]*"/,
  `alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`
);
html = html.replace(
  /<span>Ilustracja biblijna Christian Culture Academy \(2026\) —[^<]*<\/span>/,
  `<span>${IMG_CAPTION}</span>`
);
html = html.replace(/Czytanie: Wj 40:1–38/g, `Czytanie: ${READING}`);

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
  `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 10.12.2026) -->`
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
            Dziś jest <strong class="text-white">Dzień 71</strong>: uroczyste otwarcie trzeciej księgi Biblii — Księgi Kapłańskiej, <strong class="text-brand-gold">${READING}</strong>. Tam, gdzie w Księdze Wyjścia Mojżesz zatrzymał się przed progiem Chwały PANA (Wj 40:35), sam Bóg woła do niego ze środka Namiotu Zgromadzenia i ukazuje drogę dobrowolnej ofiary całopalnej bez skazy.
          </p>
          <p>
            Zanim przejdziesz do komentarza, przeczytaj spokojnie siedemnaście wersetów w przekładzie UBG. Zwróć uwagę na gest położenia ręki na głowie ofiary, na rolę krwi i całkowitego spalenia na ołtarzu oraz na trzy progi dostępności: z bydła, z trzody oraz z ptactwa dla ubogich.
          </p>
          <a href="/mojabiblia?book=LEV&chapter=1" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`
);

// 5.6 Tekst Pisma Świętego
html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Wj 40:1–38/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=EXO&chapter=40/g, `/mojabiblia?book=LEV&chapter=1`);
html = html.replace(/\/mojabiblia\?book=EXO&amp;chapter=40/g, `/mojabiblia?book=LEV&amp;chapter=1`);
html = html.replace(
  /<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/,
  `<div class="kc-prose-reading">\n        ${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n\n      <!-- KLUCZE JĘZYKOWE`
);

// 5.7 Klucze Językowe & Kody Stronga
const strongChips71 = `<span class="strong-chip"><span class="strong-id">H7121</span> <span class="strong-orig">קָרָא (qara)</span> — zawołać, wezwać po imieniu (tytuł księgi: <em>Wajjikra</em>, Kpł 1:1)</span>
          <span class="strong-chip"><span class="strong-id">H7133</span> <span class="strong-orig">קָרְבָּן (korban)</span> — ofiara, dar zbliżenia do Boga (Kpł 1:2–3, 10, 14)</span>
          <span class="strong-chip"><span class="strong-id">H5930</span> <span class="strong-orig">עֹלָה (olah)</span> — ofiara całopalna („wstępująca w górę”, Kpł 1:3–17)</span>
          <span class="strong-chip"><span class="strong-id">H8549</span> <span class="strong-orig">תָּמִים (tamim)</span> — bez skazy, nienaganny, doskonały (Kpł 1:3, 10)</span>
          <span class="strong-chip"><span class="strong-id">H7522</span> <span class="strong-orig">רָצוֹן (ratzon)</span> — dobra wola, dobrowolne przyjęcie przed PANEM (Kpł 1:3)</span>
          <span class="strong-chip"><span class="strong-id">H5564</span> <span class="strong-orig">סָמַךְ (samakh)</span> — położyć i mocno oprzeć rękę na głowie ofiary (Kpł 1:4)</span>
          <span class="strong-chip"><span class="strong-id">H3722</span> <span class="strong-orig">כָּפַר (kapar)</span> — dokonać przebłagania, zakryć winę i pojednać (Kpł 1:4)</span>
          <span class="strong-chip"><span class="strong-id">H1818</span> <span class="strong-orig">דָּם (dam)</span> — krew pokropiona na ołtarzu pojednania (Kpł 1:5, 11, 15)</span>
          <span class="strong-chip"><span class="strong-id">H7381</span> <span class="strong-orig">רֵיחַ נִיחֹחַ (reiach nichoach)</span> — miła, kojąca woń dla PANA (z H5207, Kpł 1:9, 13, 17)</span>
          <span class="strong-chip"><span class="strong-id">H4454</span> <span class="strong-orig">מָלַק (malak)</span> — ukręcenie głowy ofiarnego ptaka przy ołtarzu (Kpł 1:15)</span>`;

html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Wj 40:1–38\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(
  /Poniższe terminy hebrajskie tworzą osnowę teologiczną 40\. rozdziału Księgi Wyjścia[\s\S]*?<\/p>/,
  `Poniższe terminy hebrajskie tworzą osnowę teologiczną 1. rozdziału Księgi Kapłańskiej (wezwanie PANA, dar zbliżenia, całopalenie, brak skazy, dobrowolność, nałożenie ręki, przebłaganie, krew i miła woń):</p>`
);
html = html.replace(
  /<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/,
  `<div class="flex flex-wrap gap-2">\n          ${strongChips71}\n        </div>\n      </section>\n\n      <!-- THEOLOGICAL EXEGESIS`
);

// 5.8 Egzegeza (5 części, 45 punktów)
html = html.replace(
  /Pięć części studium Wj 40:1–38 \(45 punktów analitycznych\)/g,
  `Pięć części studium ${READING} (45 punktów analitycznych)`
);

const exegesis71 = `<!-- CZĘŚĆ I -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">I</span>
            GŁOS PANA Z NAMIOTU ZGROMADZENIA I ISTOTA DARU KORBAN (KPŁ 1:1–2)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>1. Kpł 1:1:</strong> „I PAN zawołał do Mojżesza” — spójnik „I” łączy Księgę Kapłańską wprost z Wj 40:35: Bóg sam przerywa dystans swoją łaskawą inicjatywą.</p>
            <p><strong>2. Kpł 1:1:</strong> „powiedział do niego z Namiotu Zgromadzenia” — Bóg przemawia nie z odległego szczytu Synaju, lecz ze środka Przybytku pośród obozu.</p>
            <p><strong>3. Kpł 1:1:</strong> Mojżesz słucha z progu Namiotu — nawet wielki prorok potrzebuje Bożego słowa i porządku ofiar, aby przystąpić do Świętego.</p>
            <p><strong>4. Kpł 1:1:</strong> <em>Wajjikra</em> („I zawołał”) — biblijny kult nie jest ludzkim wymysłem, lecz odpowiedzią na wezwanie Boga.</p>
            <p><strong>5. Kpł 1:2:</strong> „Przemów do synów Izraela” — droga pojednania nie jest tajemną wiedzą dla wybranych, lecz dobrem całego ludu.</p>
            <p><strong>6. Kpł 1:2:</strong> „Jeśli ktoś z was zechce złożyć PANU ofiarę” — słowo <em>adam</em> („ktokolwiek”) podkreśla powszechność i dobrowolność zaproszenia.</p>
            <p><strong>7. Kpł 1:2:</strong> <em>Korban</em> (H7133, od <em>qarav</em> „zbliżyć się”) — prawdziwa ofiara nie przekupuje Boga, lecz zbliża człowieka do Stwórcy.</p>
            <p><strong>8. Kpł 1:2:</strong> „z bydła, ze stada albo z trzody” — zakaz ofiar z ludzi; Bóg przyjmuje czyste zwierzęta z codziennej pracy swojego ludu.</p>
            <p><strong>9. Kpł 1:1–2:</strong> Całopalenie otwiera pięć wielkich ofiar (Kpł 1–7), ponieważ teologicznie wyraża cel całego kultu: całkowite oddanie Bogu.</p>
          </div>
        </div>

        <!-- CZĘŚĆ II -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
            CAŁOPALENIE ZE STADA BYDŁA: BEZ SKAZY, RĘKA, KREW I OGIEŃ (KPŁ 1:3–9)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>10. Kpł 1:3:</strong> „ofiara całopalna” (<em>olah</em> — „wstępująca w górę”) — cały dar należy wyłącznie do Boga; człowiek nie zatrzymuje mięsa dla siebie.</p>
            <p><strong>11. Kpł 1:3:</strong> „samca bez skazy” (<em>tamim</em>) — Bogu oddajemy to, co najlepsze i nienaruszone (por. Ml 1:8), jako zapowiedź bezgrzesznego Chrystusa.</p>
            <p><strong>12. Kpł 1:3:</strong> „niech go złoży dobrowolnie przed PANEM” — hebrajskie <em>lirtzono</em> łączy dobrowolność serca z przychylnym przyjęciem przez Boga.</p>
            <p><strong>13. Kpł 1:3:</strong> „u wejścia do Namiotu Zgromadzenia” — przystęp do Boga odbywa się jawnie i wyłącznie w miejscu wyznaczonym przez Niego.</p>
            <p><strong>14. Kpł 1:4:</strong> „położy swą rękę na głowie ofiary całopalnej” — mocne oparcie dłoni (<em>samakh</em>) wyraża osobiste utożsamienie z ofiarą zastępczą.</p>
            <p><strong>15. Kpł 1:4:</strong> „a zostanie przyjęta jako przebłaganie za niego” — całopalenie obejmuje realne pojednanie i zakrycie winy (<em>lekapper</em>, por. Hi 1:5).</p>
            <p><strong>16. Kpł 1:5:</strong> „zabije tego cielca przed PANEM” — sam ofiarujący zadaje śmierć zwierzęciu, oglądając z bliska śmiertelny ciężar grzechu (Rz 6:23).</p>
            <p><strong>17. Kpł 1:5:</strong> „synowie Aarona ofiarują krew i pokropią tą krwią... dokoła ołtarz” — „bez przelania krwi nie ma przebaczenia grzechów” (Hbr 9:22).</p>
            <p><strong>18. Kpł 1:6:</strong> Obdarcie ze skóry (którą otrzymywał kapłan, Kpł 7:8) oraz pokrojenie na części ukazują ład i powagę świętej służby.</p>
            <p><strong>19. Kpł 1:7–9:</strong> Ogień, ułożone drwa oraz obmycie wnętrzności i nóg wodą sprawiają, że całe oczyszczone życie wznosi się jako „miła woń dla PANA” (por. Rdz 8:21).</p>
          </div>
        </div>

        <!-- CZĘŚĆ III -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
            CAŁOPALENIE Z TRZODY OWIEC LUB KÓZ (KPŁ 1:10–13)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>20. Kpł 1:10:</strong> „z trzody, owiec lub kóz” — Bóg otwiera dostęp do tej samej ofiary rodzinom, których nie było stać na kosztownego cielca.</p>
            <p><strong>21. Kpł 1:10:</strong> „niech weźmie samca bez skazy” — skromniejszy koszt materialny nie obniża duchowego wymogu czystości i doskonałości (<em>tamim</em>).</p>
            <p><strong>22. Kpł 1:11:</strong> „obok ołtarza po północnej stronie przed PANEM” — stały porządek przestrzenny dla ofiar przebłagalnych w świątyni (por. Ez 40:39–43).</p>
            <p><strong>23. Kpł 1:11:</strong> „pokropią jego krwią z wierzchu ołtarz dokoła” — krew mniejszego zwierzęcia ma przed Bogiem dokładnie tę samą moc znaku przymierza.</p>
            <p><strong>24. Kpł 1:12:</strong> „ułoży je porządnie na drwach” — Bóg nie toleruje chaosu; ład działania wyraża szacunek wobec Stwórcy (1 Kor 14:40).</p>
            <p><strong>25. Kpł 1:13:</strong> „Wnętrzności zaś i nogi obmyje wodą” — każda ofiara wymaga oczyszczenia motywacji serca i codziennych kroków.</p>
            <p><strong>26. Kpł 1:13:</strong> „To jest całopalenie, ofiara ogniowa, miła woń dla PANA” — brak jakiejkolwiek gorszej kategorii; owca daje tę samą miłą woń co cielec!</p>
            <p><strong>27. Kpł 1:10–13:</strong> Od Abla (Rdz 4:4), barana za Izaaka (Rdz 22:13) i Paschy (Wj 12:5) po Kpł 1:10 — baranek bez skazy prowadzi wzrok ku Golgocie (J 1:29).</p>
          </div>
        </div>

        <!-- CZĘŚĆ IV -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
            CAŁOPALENIE Z PTACTWA DLA NAJUBOŻSZYCH I RÓWNOŚĆ ŁASKI (KPŁ 1:14–17)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>28. Kpł 1:14:</strong> „z ptactwa... z synogarlic albo z młodych gołębi” — Bóg gwarantuje najuboższym Izraelitom pełne uczestnictwo w kulcie przebłagania (por. Kpł 5:7; 12:8).</p>
            <p><strong>29. Kpł 1:14 → Łk 2:22–24:</strong> Maria i Józef przynieśli do świątyni za małego Jezusa właśnie „parę synogarlic albo dwa młode gołębie” — ofiarę ludzi ubogich!</p>
            <p><strong>30. Kpł 1:15:</strong> Kapłan sam ukręca głowę (<em>malak</em>) i wyciska krew na ścianę ołtarza — osobista pomoc dla ubogiego, by żadna kropla krwi nie zginęła.</p>
            <p><strong>31. Kpł 1:16:</strong> Usunięcie wola wraz z pierzem na wschodnie popielisko oddziela to, co nieczyste lub niestrawione, od czystego daru na ołtarzu.</p>
            <p><strong>32. Kpł 1:17:</strong> „naderwie jego skrzydła, ale ich nie oderwie” — ubogi ptak pozostaje widoczny w całości na drwach i nie zostaje zlekceważony.</p>
            <p><strong>33. Kpł 1:17:</strong> „To jest całopalenie, ofiara ogniowa, miła woń dla PANA” — trzeci identyczny wyrok akceptacji zamyka rozdział równością przed Bogiem (por. Mk 12:41–44).</p>
            <p><strong>34. Kpł 1:1–17:</strong> Bogaty hodowca, pasterz z trzody i ubogi z gołębiem stają przy jednym ołtarzu — wartość przebaczenia nie zależy od portfela.</p>
            <p><strong>35. Kpł 1:1–17:</strong> Połączenie świętości i czułości: Bóg nie znosi ceny grzechu (wymagana jest krew bez skazy), ale zniża próg materialny aż do młodego gołębia.</p>
          </div>
        </div>

        <!-- CZĘŚĆ V -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
            WYPEŁNIENIE W JEZUSIE CHRYSTUSIE I ŻYCIU KOŚCIOŁA (ST → NT)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>36. J 1:29:</strong> „Oto Baranek Boży, który gładzi grzech świata” — cały system całopaleń z Kpł 1 był cieniem wskazującym na Jezusa Chrystusa.</p>
            <p><strong>37. 1 P 1:18–19:</strong> „drogą krwią Chrystusa jako baranka niewinnego i nieskalanego” — greckie słowo na nieskalaność odpowiada wprost hebrajskiemu <em>tamim</em> (Kpł 1:3, 10).</p>
            <p><strong>38. Ef 5:2:</strong> „Chrystus umiłował nas i wydał samego siebie za nas jako dar i ofiarę Bogu na miłą woń” — apostoł Paweł wprost cytuje frazę z Kpł 1:9!</p>
            <p><strong>39. Hbr 10:5–10:</strong> „jesteśmy uświęceni przez ofiarę ciała Jezusa Chrystusa raz na zawsze” — posłuszeństwo Syna wypełniło to, czego krew zwierząt jedynie uczyła.</p>
            <p><strong>40. 2 Kor 5:21; Kpł 1:4:</strong> Przez położenie ręki wiary na głowie Baranka nasz grzech został przypisany Chrystusowi, a Jego sprawiedliwość stała się nasza.</p>
            <p><strong>41. Hbr 9:14:</strong> Krew Chrystusa ofiarowanego bez skazy przez Ducha wiecznego „oczyści wasze sumienie z martwych uczynków, by służyć Bogu żywemu”.</p>
            <p><strong>42. Hbr 9:26; Hbr 10:12, 14:</strong> Jedna ofiara na zawsze zakończyła składanie krwawych zwierząt na ziemi — przebłaganie jest dokonane!</p>
            <p><strong>43. Rz 12:1:</strong> Odpowiedzią wierzących na łaskę Ewangelii jest złożenie własnych ciał jako „ofiary żywej, świętej, przyjemnej Bogu”.</p>
            <p><strong>44. Flp 4:18; Hbr 13:15–16:</strong> Codzienna modlitwa wdzięczności, dobroczynność i miłość bliźniego wznoszą się dziś przed Ojcem jako miła woń.</p>
            <p><strong>45. Łk 2:24 + Ap 5:9:</strong> Ten, za którego złożono parę gołębi według Kpł 1:14, sam stał się Barankiem wykupującym lud z każdego narodu swoją krwią!</p>
          </div>
        </div>`;

html = html.replace(
  /<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/,
  `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">\n        ${exegesis71}\n        </div>\n      </section>\n\n      <!-- ── JEZUS W CENTRUM ── -->`
);

// 5.9 Jezus w Centrum
const jesus71 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Nieskalany Baranek i Ofiara na Miłą Woń dla Boga
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            <strong>1. Jezus Chrystus — Głos Łaski Wołający z Namiotu Zgromadzenia (Kpł 1:1; J 1:14, 18):</strong> Tak jak w Kpł 1:1 PAN sam przemówił do człowieka z wnętrza Przybytku, tak Bóg przemówił do nas ostatecznie w swoim Synu (Hbr 1:1–2), otwierając drogę do serca Ojca.
          </p>
          <p>
            <strong>2. Jezus Chrystus — Nasza Ofiara Bez Skazy (Kpł 1:3, 10; 1 P 1:19):</strong> Żaden człowiek nie przyniósłby daru wolnego od skazy własnego grzechu, dlatego Ojciec posłał Syna — Baranka niewinnego i nieskalanego.
          </p>
          <p>
            <strong>3. Jezus Chrystus — Zastępca, na Którego Przeszła Nasza Wina (Kpł 1:4; 2 Kor 5:21):</strong> Położenie ręki na głowie ofiary zapowiada wiarę chwytającą się krzyża Jezusa, który za nas stał się grzechem, abyśmy zostali przyjęci jako przebłaganie.
          </p>
          <p>
            <strong>4. Jezus Chrystus — Ofiara Całkowitego Oddania na Miłą Woń (Kpł 1:9, 13, 17; Ef 5:2):</strong> Chrystus wydał samego siebie Ojcu bez reszty, stając się najczystszą miłą wonią przed tronem nieba.
          </p>
          <p>
            <strong>5. Jezus Chrystus — Zbawiciel Ubogich w Duchu (Kpł 1:14–17; Łk 2:24; Mt 11:28):</strong> Bóg, który przyjmował młodego gołębia od ubogiego Izraelity, w Chrystusie obdarza darmowym zbawieniem każdego przychodzącego z pustymi rękami wiary.
          </p>
          <p>
            <strong>6. Jezus Chrystus — Ten, Który Przemienia Nas w Żywą Ofiarę (Kpł 1:9; Rz 12:1):</strong> Oczyszczeni Jego krwią i obmyci Słowem oddajemy dziś Bogu myśli („wnętrzności”) oraz drogi („nogi”) w codziennej wdzięczności.
          </p>
          <div class="pt-2">
            <a href="/mojabiblia?book=LEV&chapter=1" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]">
              <i class="fa-solid fa-book-open"></i>
              <span>Czytaj ${READING}</span>
            </a>
          </div>
        </div>`;

html = html.replace(
  /(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/,
  `$1${jesus71}\n      $2`
);

// 5.10 Sprawdź w Biblii (12 zestawień)
const compare71 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Sprawdź w Biblii — 12 Wersetów Porównawczych (${READING})
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 1:1 → Wj 40:34–35 (Od Chwały do głosu z Namiotu)</strong>: Dlaczego Księga Kapłańska zaczyna się od wołania PANA ze środka Namiotu, do którego Mojżesz nie mógł wejść?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 1:2–3 → Rdz 8:20–21 (Ołtarz i miła woń)</strong>: Co łączy całopalenie Noego po potopie z prawem o całopaleniu na Synaju?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 1:3, 10 → Ml 1:8, 13–14 (Dar bez skazy a resztki)</strong>: Dlaczego Bóg odrzuca zwierzę chore i kulawe, choć sam przyjmuje taniego gołębia?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 1:3 → 2 Kor 9:7 (Dobrowolność serca)</strong>: Jak dobrowolność ofiary z Kpł 1:3 łączy się z radosnym dawaniem w Nowym Testamencie?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 1:4 → Iz 53:6, 10; 2 Kor 5:21 (Nałożenie ręki)</strong>: Czego uczy gest położenia ręki na głowie zwierzęcia o zastępczej śmierci Chrystusa?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 1:5 → Hbr 9:22 (Przelanie krwi)</strong>: Dlaczego przebaczenie grzechów jest nierozerwalnie związane z przelaniem krwi życia?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 1:9, 13 → Ps 51:10–12; Ef 5:26 (Obmycie wnętrzności i nóg)</strong>: Jakie sfery życia symbolizują wnętrzności i nogi obmywane wodą?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 1:9, 13, 17 → Ef 5:2; Flp 4:18 (Miła woń dla PANA)</strong>: Co sprawiło, że śmierć Jezusa oraz służba wierzących stały się miłą wonią dla Boga?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 1:10–11 → J 1:29; 1 P 1:18–19 (Baranek bez skazy)</strong>: Jak ofiara z trzody zapowiada Baranka Bożego gładzącego grzech świata?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 1:14–17 → Łk 2:22–24 (Ofiara ubogich z ptactwa)</strong>: Czego uczy nas fakt, że Maria i Józef złożyli właśnie dwa gołębie z Kpł 1:14?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 1:1–17 → Hbr 10:1–14 (Cień a rzeczywistość)</strong>: Dlaczego ofiary ze zwierząt powtarzano bez końca, a ofiara Jezusa dokonała się raz na zawsze?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 1:3–17 → Rz 12:1 (Żywa ofiara ucznia)</strong>: Co oznacza dzisiaj oddanie swojego ciała jako ofiary żywej, świętej i przyjemnej Bogu?</div>
        </div>`;

html = html.replace(
  /(<!-- ── SPRAWDŹ W BIBLII ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-magnifying-glass"><\/i>\s*<span>Porównaj wersety we własnym Piśmie Świętym<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── PRAWDA NA DZIŚ ── -->)/,
  `$1${compare71}\n      $2`
);

// 5.11 Prawda na dziś
const truth71 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          8 Prawd z Dnia 71 — głos PANA i ofiara całopalna — co zmienia się w moim patrzeniu
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. To Bóg robi pierwszy krok ku człowiekowi:</strong> Nie muszę zdobywać Jego uwagi krzykiem — On sam woła mnie z Namiotu Zgromadzenia (Kpł 1:1).</p>
          <p>• <strong>2. Przystęp do Boga wymaga czystej ofiary, nie moich wymówek:</strong> Ręką wiary opieram się na przebłaganiu w Chrystusie (Kpł 1:4).</p>
          <p>• <strong>3. Bóg nie chce okruchów mojego życia:</strong> Całopalenie uczy oddawania Stwórcy całego serca, czasu i planów bez ukrytych stref zastrzeżonych.</p>
          <p>• <strong>4. Moja wartość przed Bogiem nie zależy od zamożności:</strong> Ubogi z gołębiem otrzymywał z ołtarza tę samą „miłą woń” co zamożny z cielcem (Kpł 1:14–17).</p>
          <p>• <strong>5. Prawdziwa służba łączy ogień gorliwości z czystością wody:</strong> Zarówno myśli („wnętrzności”), jak i ścieżki („nogi”) potrzebują obmycia Słowem (Kpł 1:9).</p>
          <p>• <strong>6. Ład i szacunek w służbie należą do natury Boga:</strong> Nawet w drobnych obowiązkach dnia unikam bylejakości (Kpł 1:8, 12).</p>
          <p>• <strong>7. Krew Jezusa Chrystusa raz na zawsze zastąpiła tysiące ofiar Starego Przymierza (Hbr 10:10–14).</strong></p>
          <p>• <strong>8. Całe moje dzisiejsze życie — w domu, pracy i relacjach — może stać się żywą ofiarą wdzięczności (Rz 12:1).</strong></p>
        </div>`;

html = html.replace(
  /(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/,
  `$1${truth71}\n      $2`
);

// 5.12 Pomyśl
const questions71 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Refleksja Osobista — Spójrz w Światło Słowa (${READING})
        </h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Czy w swojej codziennej relacji z Bogiem pamiętasz, że to On pierwszy woła do Ciebie przez Swoje Słowo, tak jak zawołał do Mojżesza z Namiotu (Kpł 1:1)?</p>
          <p>2. Co dla Ciebie osobiście znaczy „położyć rękę na głowie ofiary” — czy oparłeś ciężar swojej winy wyłącznie na Jezusie, czy nadal próbujesz sam za siebie płacić (Kpł 1:4)?</p>
          <p>3. Czy w Twoim życiu są sfery, które chętnie oddajesz Bogu, oraz takie, które zatrzymujesz dla siebie zamiast złożyć je w całopaleniu?</p>
          <p>4. Czy przynosisz Bogu to, co w Twoim dniu najlepsze (pierwszy czas poranka, pełną uwagę), czy raczej „resztki” po zmęczeniu (Kpł 1:3)?</p>
          <p>5. Co w Twoich myślach („wnętrzności”) lub codziennym postępowaniu („nogi”) wymaga dziś oczyszczenia w wodzie Słowa i modlitwy (Kpł 1:9)?</p>
          <p>6. Czy kiedykolwiek czułeś się „za mały” lub „za biedny” duchowo, aby służyć Bogu — i jak pociesza Cię obietnica o gołębiu z Kpł 1:14–17?</p>
          <p>7. Co dziś w Twoim domu lub miejscu pracy mogłoby stać się „miłą wonią dla PANA” — cichym aktem miłości, cierpliwości albo przebaczenia (Ef 5:2)?</p>
          <p>8. Który fragment dzisiejszego rozdziału Księgi Kapłańskiej najbardziej zmienił Twoje spojrzenie na starotestamentowe ofiary?</p>
        </div>`;

html = html.replace(
  /(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/,
  `$1${questions71}\n      $2`
);

// 5.13 Quiz nagłówek
html = html.replace(/20 Pytań z Wj 40 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Kpł 1 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Wj 40/g, `Po przeczytaniu Kpł 1`);

// 5.14 Twoja decyzja
const decision71 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Połóż Rękę Wiary na Baranku i Oddaj Bogu Cały Dzień!
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            Pierwszy rozdział Księgi Kapłańskiej obala mit o „suchej księdze przepisów”. Już pierwsze zdanie odsłania serce Boga, który woła do człowieka z Namiotu Zgromadzenia, aby nikt nie musiał stać bezradnie przed zasłoną Jego chwały. Od zamożnego hodowcy bydła aż po ubogiego człowieka przynoszącego synogarlicę — dla każdego otwarta jest droga przebłagania i ta sama „miła woń” przyjęcia przed PANEM.
          </p>
          <p>
            Podejmij dziś osobistą decyzję u progu Księgi Kapłańskiej: połóż rękę swojej wiary na doskonałej Ofierze Jezusa Chrystusa i złóż Bogu cały ten dzień w czystości serca i pełnym oddaniu!
          </p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">
              „Panie Jezu Chryste! Dziękuję Ci, że jako Baranek bez skazy wydałeś samego siebie za mnie jako ofiarę Bogu na miłą woń. Kładę dziś przez wiarę moją rękę na Twojej doskonałej ofierze i przyjmuję Twoje przebłaganie. Nie chcę dawać Bogu resztek mojego czasu i serca — oddaję Ci całe moje życie, myśli i drogi jako żywą ofiarę wdzięczności!”
            </p>
          </div>
        </div>`;

html = html.replace(
  /(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/,
  `$1${decision71}\n      $2`
);

// 5.15 Modlitwa (3 akapity wg Wytycznych GPT)
html = html.replace(/<span>Modlitwa na 9 grudnia<\/span>/g, `<span>Modlitwa na 10 grudnia</span>`);
const prayer71 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Modlitwa o Przyjęcie Ofiary Chrystusa i Całkowite Oddanie Serca
        </h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          <p>
            Wszechmogący i miłosierny Ojcze w niebie! Dziękujemy Ci za otwarcie Księgi Kapłańskiej i za głos łaski, którym sam zawołałeś z Namiotu Zgromadzenia. Dziękujemy Ci, że nie pozostawiłeś grzesznego człowieka za zamkniętą bramą Twojej świętości, ale od samego początku ukazałeś drogę przebłagania i przyjęcia dostępną zarówno dla możnych, jak i dla najuboższych.
          </p>
          <p>
            Przepraszamy Cię, Panie, za wszelką powierzchowność w modlitwie, za składanie Ci resztek naszej uwagi oraz za chwile zwątpienia, gdy myśleliśmy, że nasze małe możliwości albo ubóstwo wykluczają nas ze służby dla Ciebie. Obmyj nasze wnętrza i nasze codzienne drogi czystą wodą Twojego Słowa.
          </p>
          <p>
            Panie Jezu Chryste, Ty jesteś naszym jedynym Barankiem bez skazy i ofiarą na miłą woń dla Ojca. Przez Twoją krew mamy śmiały przystęp do tronu łaski raz na zawsze. Uczyń nasze dzisiejsze życie, pracę i domy żywą, świętą i przyjemną Bogu ofiarą wdzięczności w ten czwartek. Amen!
          </p>
        </div>`;

html = html.replace(
  /(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/,
  `$1${prayer71}\n      $2`
);

// 5.16 Zadania na dziś (7 zadań)
const tasks71 = `<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>1. Przeczytaj cały rozdział Kpł 1:1–17 w przekładzie UBG i zapamiętaj werset Kpł 1:4 o położeniu ręki na ofierze oraz przyjęciu przebłagania.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>2. Przeczytaj fragmenty Ef 5:1–2, Hbr 10:5–14 oraz Rz 12:1, łącząc ofiarę całopalną Starego Testamentu z ofiarą Chrystusa i życiem ucznia.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>3. Oddaj dziś Bogu w szczerej modlitwie „pierwociny” swojego dnia — pierwszą myśl, pierwszy kwadrans ze Słowem i najważniejsze plany tego czwartku (Kpł 1:3).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>4. Dokonaj rachunku serca w duchu Kpł 1:9: nazwij po imieniu jedną myśl („wnętrzności”) lub nawyk („nogi”), które potrzebują dziś oczyszczenia.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>5. Okaż dzisiaj praktyczną życzliwość lub wsparcie komuś, kto czuje się „ubogi” lub pominięty — pamiętając o równym miejscu gołębi przy ołtarzu (Kpł 1:14–17).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>6. Zrób coś bezinteresownego dla swojej rodziny lub wspólnoty tak, by ten ukryty gest był „miłą wonią dla PANA” bez szukania poklasku ludzi.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 1 i oznacz Dzień 71 jako ukończony w Akademii Biblijnej.</span>
          </label>`;

html = html.replace(
  /(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/,
  `$1${tasks71}\n        $2`
);

// 5.17 Zapowiedź: Jutro (Dzień 72)
const tomorrow71 = `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
        <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
          JUTRO — 11 GRUDNIA 2026
        </div>
        <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
          DZIEŃ 72 — OFIARA POKARMOWA: MĄKA PSZENNA, OLIWA, KADZIDŁO I SÓL PRZYMIERZA (Kpł 2:1–16)
        </h3>
        <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4 font-serif">
          Dzień 72: Jutro w drugim rozdziale Księgi Kapłańskiej poznamy bezkrwawą ofiarę pokarmową z najczystszej mąki pszennej, oliwy i kadzidła — bez zakwasu i miodu, lecz zawsze z solą przymierza Bożego (Kpł 2:1–16)!
        </p>
        <div class="flex items-center gap-3 flex-wrap">
          <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
            <span>Dostępne od północy (11 grudnia 2026)</span>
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
  /<section class="p-6 rounded-2xl bg-\[#0E121A\][\s\S]*?id="jutro"[\s\S]*?<\/section>/,
  tomorrow71
);

// 5.18 JavaScript: QUIZ_DATA (20 pytań), DAY_KEY, completeDay71, TTS
const quizJsItems = quizItems.map(({ q, a, c }) => ({ q, a, c }));
const quizData71 = `// ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 1:1–17) ──\n    const QUIZ_DATA = ${JSON.stringify(quizJsItems, null, 6)};`;

html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData71);
html = html.replace(
  /Doskonale! Znasz na wskroś 40\. rozdział Księgi Wyjścia!/g,
  `Doskonale! Znasz na wskroś 1. rozdział Księgi Kapłańskiej!`
);

html = html.replace(/kc_day70_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day70'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay70/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 70 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 70 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(
  /new SpeechSynthesisUtterance\("[^"]+"\)/,
  `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Kapłańska 1:4.")`
);
html = html.replace(/cc-daily-course-share\.js\?v=[\w.-]+/g, 'cc-daily-course-share.js?v=20261203_svg3');
html = html.replace(/Dzień 70/g, `Dzień ${DAY_NUM}`);

// Przywróć w pasku nawigacji poprawny link wstecz do Dnia 70 (powyższy globalny replace zmieniłby go na 71)
html = html.replace(
  new RegExp(`<a href="/akademia/kurscodzienny/dzien-70" class="px-3 py-1\\.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1\\.5 min-h-\\[44px\\]">\\s*<i class="fa-solid fa-chevron-left text-\\[10px\\]"></i>\\s*<span>← Dzień ${DAY_NUM}</span>`),
  `<a href="/akademia/kurscodzienny/dzien-70" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">\n          <i class="fa-solid fa-chevron-left text-[10px]"></i>\n          <span>← Dzień 70</span>`
);

// Zapis 4 ścieżek Clean URLs w Akademii i Kursach dla Dnia 71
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
console.log('✅ Zapisano 4 ścieżki Clean URLs dla Dnia 71.');

// Zapis / aktualizacja paczki przedpublikacyjnej w kolejka-publikacji/kurs-codzienny/2026-12-10/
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
      zatwierdzil: existingMeta.zatwierdzil || '@A001 + L0',
      zatwierdzono: '2026-12-09T22:08:00+01:00',
      karta: {
        tytul: `Dzień ${DAY_NUM}: GŁOS PANA Z NAMIOTU ZGROMADZENIA I OFIARA CAŁOPALNA (START KAPŁAŃSKIEJ)`,
        opis: 'PAN woła do Mojżesza z Namiotu Zgromadzenia i ustanawia ofiarę całopalną bez skazy z bydła, trzody i ptactwa jako przebłaganie i miłą woń (Kpł 1:1–17)',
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
