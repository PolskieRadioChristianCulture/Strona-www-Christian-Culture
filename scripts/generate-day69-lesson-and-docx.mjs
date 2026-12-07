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
const DAY_NUM = 69;
const DATE_STR = '2026-12-08';
const DATE_FORMATTED = '8 GRUDNIA 2026 R. (WTOREK)';
const DATE_SHORT_UPPER = '8 GRUDNIA 2026 • WTOREK';
const BOOK = 'KSIĘGA WYJŚCIA';
const READING = 'Wj 39:1–43';
const TITLE =
  'PIĘKNO SŁUŻBY I DWANAŚCIE KAMIENI NA SERCU — SZATY ARCYKAPŁANA, PEKTORAŁ I BŁOGOSŁAWIEŃSTWO';
const SUBTITLE =
  'Izraelici wykonują święte szaty Aarona i jego synów: efod ze złotymi nićmi, dwa onyksy na ramionach, pektorał z dwunastoma kamieniami imion Izraela, błękitny płaszcz ze złotymi dzwonkami i granatami oraz złotą koronę „Świętość PANU”; po czym przynoszą gotowy Przybytek do Mojżesza, który widzi pełne posłuszeństwo i błogosławi budowniczym (Wj 39:1–43)';

const EXO39_PATH = path.join(REPO, 'data/bible/ubg-2025/EXO-039.json');
const exo39Data = JSON.parse(fs.readFileSync(EXO39_PATH, 'utf8'));
const verses = exo39Data.verses;
if (verses.length !== 43) {
  throw new Error(`EXO-039: oczekiwano 43 wersetów, znaleziono ${verses.length}`);
}

const vt = (n) => verses.find((v) => v.number === n).text.trim();

const MEMORY_VERSE_QUOTE = vt(43);
const MEMORY_REF = 'Księga Wyjścia 39:43 (UBG)';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;

const THEME =
  'Trzydziesty dziewiąty rozdział Księgi Wyjścia zamyka dzieło wykonania wszystkich elementów Przybytku i przenosi wzrok z konstrukcji namiotu na osobę arcykapłana stającego przed Bogiem w imieniu ludu. Rzemieślnicy wykuwają złote blaszki i tną z nich nici wplatane w błękit, purpurę, karmazyn i bisior (Wj 39:1–5). Na dwóch onyksach na naramiennikach efodu spoczywają imiona synów Izraela, a na kwadratowym pektorale osadzonym w złotych oprawkach błyszczy dwanaście różnych kamieni szlachetnych — po jednym dla każdego pokolenia — mocno przywiązanych błękitnym sznurem i złotymi łańcuszkami, aby nigdy nie odstawały od serca (Wj 39:6–21). Dookoła błękitnego płaszcza naprzemiennie rozbrzmiewają złote dzwonki i granaty, a na przodzie mitry lśni szczerozłota blaszka z wyrytym jak na pieczęci hasłem: „Świętość PANU” (Wj 39:22–31). Kiedy cały Przybytek zostaje przyniesiony do Mojżesza, w rozdziale aż dziesięciokrotnie brzmi refren wierności: wykonali wszystko dokładnie „jak PAN rozkazał Mojżeszowi”, a finałem pracy jest błogosławieństwo (Wj 39:32–43). W Jezusie Chrystusie cały ten obraz staje się żywą rzeczywistością: On jest naszym Wielkim Arcykapłanem (Hbr 4:14), który nosi imiona swoich dzieci na ramionach wszechmocy i na swoim sercu przed Ojcem na wieki (Hbr 7:25).';

const IMG_FILENAME = 'kc_day_69_szaty_arcykaplanskie_chwala.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION =
  'Ilustracja biblijna Christian Culture Academy (2026) — Święte szaty arcykapłana: efod ze złotą nicią, pektorał z dwunastoma kamieniami pokoleń Izraela oraz złota korona „Świętość PANU”. Wj 39:1–43';
const QUEUE_DIR = path.join(REPO, `kolejka-publikacji/kurs-codzienny/${DATE_STR}`);

const queueImgSrc = path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME);
const repoImgPath = path.join(REPO, IMG_REL_PATH);
if (!fs.existsSync(repoImgPath) && fs.existsSync(queueImgSrc)) {
  fs.mkdirSync(path.dirname(repoImgPath), { recursive: true });
  fs.copyFileSync(queueImgSrc, repoImgPath);
}
if (!fs.existsSync(repoImgPath)) {
  throw new Error(`Brak grafiki Dnia 69: ${repoImgPath}`);
}

function buildVersesParagraphsHtml() {
  const sections = [
    {
      heading:
        'KSIĘGA WYJŚCIA 39:1–5 — Szaty do służby, złote nici, efod i haftowany pas',
      from: 1,
      to: 5,
      extraClass: 'mb-4 pb-2 border-b border-brand-border/40',
    },
    {
      heading:
        'KSIĘGA WYJŚCIA 39:6–21 — Dwa kamienie onyksu na ramionach oraz pektorał z dwunastoma kamieniami na sercu',
      from: 6,
      to: 21,
      extraClass: 'my-6 pt-4 pb-2 border-b border-brand-border/40',
    },
    {
      heading:
        'KSIĘGA WYJŚCIA 39:22–31 — Błękitny płaszcz z granatami i złotymi dzwonkami oraz korona „Świętość PANU”',
      from: 22,
      to: 31,
      extraClass: 'my-6 pt-4 pb-2 border-b border-brand-border/40',
    },
    {
      heading:
        'KSIĘGA WYJŚCIA 39:32–43 — Przyniesienie całego Przybytku, dziesięciokrotne posłuszeństwo i błogosławieństwo Mojżesza',
      from: 32,
      to: 43,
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
            `<p><span class="verse-num">39:${v.number}</span> ${v.text}</p>`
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
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Sześćdziesiąty Dziewiąty

**Czy wiesz, dlaczego na piersiach arcykapłana błyszczało dwanaście różnych kamieni szlachetnych mocno przywiązanych błękitnym sznurem do efodu i dlaczego trzydziesty dziewiąty rozdział Księgi Wyjścia dziesięć razy powtarza jedno krótkie zdanie o posłuszeństwie?**

Zatrzymaj się w ten wtorkowy poranek, ósmego grudnia dwa tysiące dwudziestego szóstego roku. Pomyśl przez chwilę o tym, jak łatwo dziś wpaść w jedną z dwóch skrajności: albo działać w pośpiechu według własnych pomysłów bez słuchania Boga, albo myśleć, że dla Boga nikt nie liczy naszych cichych, sumiennych wysiłków i drobnych szczegółów. Tato, dlaczego na zakończenie długiej budowy Przybytku poświęcasz cały rozdział świętym szatom niosącym imiona całego ludu i zamykasz pracę błogosławieństwem po obejrzeniu każdego detalu?

W trzydziestym dziewiątym rozdziale Księgi Wyjścia rzemieślnicy ze złota, błękitnej tkaniny, purpury, karmazynu i skręconego bisioru wykonują szaty do służby w świątyni dla Aarona i jego synów. Najpierw naklepują cienkie złote blaszki i nacinają z nich nici, by wpleść je w haft efodu oraz pasa. Na naramiennikach umieszczają dwa kamienie onyksu z wyrytymi imionami synów Izraela, a na kwadratowym pektorale osadzają w czterech rzędach dwanaście szlachetnych kamieni z imionami dwunastu pokoleń, przywiązując pektorał złotymi łańcuszkami i błękitnym sznurem, aby nigdy nie odstawał od efodu. Tkano również błękitny płaszcz ze złotymi dzwonkami na przemian z jabłkami granatu u dołu, białe szaty i mitry z bisioru oraz szczerozłotą blaszkę na przód mitry z wyrytym napisem: Świętość PANU. Na koniec synowie Izraela przynoszą do Mojżesza cały gotowy Przybytek ze wszystkimi sprzętami i szatami. Mojżesz ogląda całą wykonaną pracę, potwierdza dziesięciokrotnie podkreśloną wierność Bożemu rozkazowi i błogosławi budowniczym.

Psychologia pracy i poczucia sensu potwierdza, że najgłębszą trwałą satysfakcję człowiek odnajduje wtedy, gdy nie zostawia spraw niedokończonych, pamięta o ludziach powierzonych swojej trosce oraz słyszy sprawiedliwe uznanie za rzetelnie wykonany wysiłek.

Prawda Królestwa odsłania tu serce naszego Zbawiciela! Jezus Chrystus jest jedynym Wielkim Arcykapłanem, który nie tylko raz w roku, ale nieustannie nosi Twoje imię wyryte jak na pieczęci: na ramionach swojej wszechmocy oraz na piersiach swojej niezmiennej miłości, mocno związane przymierzem, które nigdy się nie oderwie! Każdy z dwunastu kamieni świeci własnym blaskiem w świetle świątyni, pokazując, że w Kościele nikt nie jest bezimiennym numerem. Nasz Pan sam w pełni wykonał wszystko, co zlecił Mu Ojciec, aby na końcu drogi powiedzieć wiernym uczniom: dobrze, sługo dobry i wierny!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„A tych kamieni z imionami synów Izraela było dwanaście, według ich imion, które ryte były jak na pieczęci; każdy według swego imienia, według dwunastu pokoleń.” (Księga Wyjścia, rozdział trzydziesty dziewiąty, werset czternasty, UBG)
„Według wszystkiego, co PAN rozkazał Mojżeszowi, tak synowie Izraela wykonali całą tę pracę.” (Księga Wyjścia, rozdział trzydziesty dziewiąty, werset czterdziesty drugi, UBG)

Zadanie Taktyczne:
Na swoim wtorkowym posterunku odmów pokusy działania na skróty i wyznaj z wiarą, że Twoje imię jest bezpieczne na sercu Jezusa Chrystusa. Przeczytaj dziś uważnie trzydziesty dziewiąty rozdział Księgi Wyjścia, pomódl się imiennie za trzy bliskie osoby, niosąc je przed Boży tron jak kamienie na pektorale, oraz dokończ sumiennie jedno rozpoczęte zadanie w domu lub pracy, oddając je Bogu pod hasłem Świętość PANU.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Ojcze w niebie, dziękuję Ci za trzydziesty dziewiąty rozdział Księgi Wyjścia — za piękny obraz szat arcykapłana, dwunastu kamieni noszonych na sercu oraz za błogosławieństwo na zakończenie wiernej pracy. Przepraszam Cię za pośpiech, półśrodki i chwile, w których próbowałem poprawiać Twoje Słowo własnymi skrótami albo zapominałem modlić się za powierzonych mi ludzi. Panie Jezu Chryste, Ty jesteś moim Wielkim Arcykapłanem i moją Świętością przed Ojcem; nieś moje imię na swoich ramionach i sercu w ten wtorek, prowadź mnie do wiernego dokończenia dobrych dzieł i pobłogosław pracy moich rąk ku Twojej chwale. Tobie chwała na wieki. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Zbuduj dziś swoje życie według wiernego wzoru Pisma Świętego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się światłem Ewangelii z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech Bóg wierności i pokoju błogosławi dziś każdemu krokowi Twojej służby w ten wtorek; niech Chrystus, który nosi Twoje imię na swoim sercu, napełni Cię czystością, radością i wytrwałością w każdym dobrym dziele. Dobrego dnia! Podaj dalej.`;

if (/[0-9]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARD_PRODUKCYJNY: Wersja 1 TTS zawiera cyfry arabskie!');
}
if (/\b[IVXLCDM]+\b/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARD_PRODUKCYJNY: Wersja 1 TTS zawiera cyfry rzymskie!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 69 (8 grudnia 2026 r., Wtorek)
📖 Księga Wyjścia 39:1–43: Piękno Służby i Dwanaście Kamieni na Sercu — Szaty Arcykapłana, Pektorał i Błogosławieństwo

Czy wiesz, dlaczego na piersiach arcykapłana błyszczało 12 różnych kamieni szlachetnych mocno przywiązanych błękitnym sznurem do efodu i dlaczego Wj 39 aż 10 razy powtarza zdanie „jak PAN rozkazał Mojżeszowi”?

W 69. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) otwieramy 39. rozdział Księgi Wyjścia (Wj 39:1–43: https://polskieradio.cc/mojabiblia?book=EXO&chapter=39). Po wykonaniu konstrukcji Przybytku i sprzętów dziedzińca rzemieślnicy sporządzają ze złota, błękitnej tkaniny, purpury, karmazynu i skręconego bisioru święte szaty służebne dla Aarona i jego synów (Wj 39:1–5). Na dwóch onyksach naramienników oraz na 12 kamieniach kwadratowego pektorału wyryto jak na pieczęci imiona 12 pokoleń Izraela i przywiązano je złotymi łańcuszkami oraz błękitnym sznurem, aby pektorał nigdy nie odstawał od efodu (Wj 39:6–21). Dół błękitnego płaszcza zdobią na przemian granaty i złote dzwonki, a na przodzie mitry lśni złota blaszka z napisem „Świętość PANU” (Wj 39:22–31). Kiedy lud przynosi cały gotowy Przybytek do Mojżesza, rozdział zamyka przegląd wierności i błogosławieństwo (Wj 39:32–43). Wybieraj dzisiaj świadomie: oddaj swoją codzienną pracę pod pieczęć „Świętość PANU” i pamiętaj, że Jezus Chrystus nosi Twoje imię na swoim sercu przed Bogiem (Hbr 4:14; Hbr 7:25)!

Jezus mówi dziś do Ciebie:
• „I Mojżesz obejrzał tę całą robotę, a zrobili ją, jak PAN rozkazał; tak właśnie zrobili. I Mojżesz im błogosławił.” (Wj 39:43, UBG)
• „Dlatego też może całkowicie zbawić tych, którzy przez niego przychodzą do Boga, bo zawsze żyje, aby się za nimi wstawiać.” (Hbr 7:25, UBG)

Zadanie Taktyczne:
• Czytaj: Wj 39:1–43 oraz Hbr 4:14–16, Hbr 7:24–26 i 1 Kor 15:58.
• Wierz: W życiu wiary liczy się wierne posłuszeństwo Bożemu wzorowi oraz pewność, że Chrystus — nasz Arcykapłan — nosi nasze imiona na ramionach swojej mocy i na swoim sercu.
• Działaj: We wtorek pomódl się imiennie za trzy osoby ze swojej rodziny lub wspólnoty („noś je na sercu” przed Bogiem) i dokończ sumiennie jedno rozpoczęte zadanie w domu lub pracy.

Studiuj pełny tekst UBG, 9 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-69

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 69 (Wj 39:43): „I Mojżesz obejrzał tę całą robotę, a zrobili ją, jak PAN rozkazał; tak właśnie zrobili. I Mojżesz im błogosławił.” Czytaj dziś Wj 39:1–43: polskieradio.cc/akademia/kurscodzienny/dzien-69`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi uroczyste wnętrze namiotu warsztatowego na pustyni Synaj o poranku: na dębowym postumencie rozłożono ukończone szaty arcykapłana — błękitny płaszcz ze złotymi dzwonkami i granatami, złocisty efod z dwoma onyksami na ramionach, kwadratowy pektorał z dwunastoma lśniącymi kamieniami pokoleń Izraela oraz bisiorową mitrę ze szczerozłotą koroną „Świętość PANU”. Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 69: PIĘKNO SŁUŻBY I DWANAŚCIE KAMIENI NA SERCU (WJ 39:1–43)”.

[INTRO: OD ŚCIAN PRZYBYTKU DO OSOBY POŚREDNIKA]
Noemi: Dzień dobry we wtorkowy poranek! Witamy bardzo serdecznie wszystkich widzów Christian Culture TV w sześćdziesiątym dziewiątym dniu kursu „Z Biblią za Pan Brat”! Wczoraj w rozdziale trzydziestym ósmym zobaczyliśmy ołtarz całopalenia, miedzianą kadź ze zwierciadeł kobiet, dziedziniec i przejrzyste rozliczenie wszystkich darów. Dziś wchodzimy w przedostatni rozdział Księgi Wyjścia — rozdział trzydziesty dziewiąty!
Sara: Witaj Noemi, witamy każdego z Was! To niezwykle piękny i uroczysty rozdział: po zbudowaniu świątyni i dziedzińca przychodzi czas na wykonanie świętych szat dla Aarona i jego synów oraz na wielki przegląd całej pracy przed Mojżeszem!

[ANALIZA PROBLEMOWA: DWANAŚCIE KAMIENI NA SERCU I DZIESIĘCIOKROTNE POSŁUSZEŃSTWO]
Noemi: Zwróćmy uwagę na detal, który porusza serce: najpierw rzemieślnicy wykuwają cienkie złote blaszki i tną z nich nici do haftu efodu, potem ryją imiona dwunastu synów Izraela na dwóch kamieniach onyksu na ramionach, a wreszcie osadzają dwanaście różnych kamieni szlachetnych w czterech rzędach na pektorale arcykapłana! I werset dwudziesty pierwszy podkreśla: „przywiązali pektorał... sznurem błękitnym... żeby pektorał nie odstawał od efodu”!
Sara: A na dole błękitnego płaszcza słychać delikatny rytm: złoty dzwonek, potem jabłko granatu, znów dzwonek i jabłko granatu — znak żywej, słyszalnej i owocującej służby przed Bogiem! Zaś na samym czole arcykapłana, przywiązana błękitnym sznurem do mitry, błyszczy szczerozłota blaszka z wyrytym jak na pieczęci hasłem: „Świętość PANU”!
Noemi: I spójrzmy na refren tego rozdziału! Wyrażenie „jak PAN rozkazał Mojżeszowi” powraca w trzydziestym dziewiątym rozdziale aż dziesięć razy! Kiedy Izraelici przynoszą ukończony Przybytek, Mojżesz nie chwali samej kreatywności ani nie zamyka oczu na niedoróbki — on ogląda całą robotę, widzi, że wykonano ją dokładnie tak, jak PAN rozkazał, i błogosławi wykonawcom!

[SŁOWO ROZKAZU: CHRYSTUS NASZYM WIELKIM ARCYKAPŁANEM]
Sara: Cały ten obraz jest zachwycającym proroctwem o Jezusie Chrystusie! W Liście do Hebrajczyków czytamy: „Mając więc wielkiego arcykapłana, który przeszedł przez niebiosa, Jezusa, Syna Bożego, trzymajmy się mocno tego wyznania”.
Noemi: To Jezus nosi imiona swoich dzieci zarówno na ramionach swojej wszechmocy (jak dwa onyksy), jak i na samym sercu swojej miłości (jak dwanaście kamieni pektorału) — przywiązane przymierzem, które nigdy nie odstanie! „Dlatego też może całkowicie zbawić tych, którzy przez niego przychodzą do Boga, bo zawsze żyje, aby się za nimi wstawiać”!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jak żyć trzydziestym dziewiątym rozdziałem Księgi Wyjścia w ten wtorek?
• Czytaj: trzydziesty dziewiąty rozdział Księgi Wyjścia oraz czwarty i siódmy rozdział Listu do Hebrajczyków.
• Wierz: nie jesteś anonimowy przed Bogiem — Chrystus nosi Twoje imię wyryte na swoim sercu, a wierność Słowu Bożemu w codziennych szczegółach zawsze prowadzi do błogosławieństwa.
• Działaj: pomódl się dziś imiennie za trzy osoby ze swojej rodziny lub wspólnoty i dokończ sumiennie jedno rozpoczęte zadanie w pracy lub domu pod pieczęcią „Świętość PANU”!

[MANIFEST: MODLITWA BOJOWA]
Sara: Pomódlmy się razem! Ojcze Niebieski, dziękujemy Ci za trzydziesty dziewiąty rozdział Księgi Wyjścia — za piękno świętych szat, za imiona wyryte jak na pieczęci i za przykład dziesięciokrotnie potwierdzonego posłuszeństwa Twojemu Słowu.
Noemi: Panie Jezu Chryste, nasz Wielki Arcykapłanie! Dziękujemy Ci, że nosisz nasze imiona na swoich ramionach i na swoim sercu przed tronem Ojca. Naucz nas kończyć rozpoczęte dzieła wiernie i rzetelnie, abyśmy na końcu drogi usłyszeli Twoje błogosławieństwo. W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech świadomość, że Chrystus wstawia się dziś za Tobą, da Ci odwagę i pokój przez cały ten wtorek!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! Do zobaczenia jutro w wielkim finale Księgi Wyjścia — rozdziale czterdziestym!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: SZATY ARCYKAPŁANA, PEKTORAŁ Z DWUNASTOMA KAMIENIAMI I BŁOGOSŁAWIEŃSTWO WIERNOŚCI — TEOLOGIA KSIĘGI WYJŚCIA 39
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 8 grudnia 2026 r.

Trzydziesty dziewiąty rozdział Księgi Wyjścia (Wj 39:1–43) zamyka etap rzemieślniczej realizacji Bożego projektu Przybytku. Po wykonaniu świętych sprzętów wnętrza (Wj 37) oraz ołtarza, kadzi i dziedzińca (Wj 38) tekst przenosi punkt ciężkości na szaty arcykapłańskie Aarona i kapłańskie szaty jego synów, a następnie opisuje uroczysty przegląd całej budowli przed Mojżeszem. Rozdział ten łączy teologię reprezentacji ludu przed Bogiem z biblijną etyką dokładnego posłuszeństwa i błogosławieństwa na zakończenie służby.

1. Złote nici efodu oraz imiona Izraela na ramionach i sercu (Wj 39:1–21)
> „A tych kamieni z imionami synów Izraela było dwanaście, według ich imion, które ryte były jak na pieczęci; każdy według swego imienia, według dwunastu pokoleń.” — Księga Wyjścia 39:14 (UBG)

Opis wykonania efodu (*ephod*, אֵפוֹד, Strong H646) ukazuje kunsztowną technologię wplatania złota w materię: rzemieślnicy rozklepali złote blaszki i nacięli z nich cienkie nici (Wj 39:3), przeplatając królewskie barwy błękitu, purpury, karmazynu i skręconego bisioru. Kluczowe znaczenie teologiczne niosą jednak kamienie z imionami ludu: najpierw dwa kamienie onyksu (*shoham*, שֹׁהַם, Strong H7718) na naramiennikach efodu jako „kamienie pamiątkowe” (Wj 39:6–7), a następnie dwanaście zróżnicowanych kamieni szlachetnych osadzonych w czterech rzędach na podwójnym, kwadratowym pektorale (*choshen*, חֹשֶׁן, Strong H2833; Wj 39:8–14). Imiona pokoleń ryto „jak na pieczęci” (*chotam*, חוֹתָם, Strong H2368), co wyraża trwałość i nieusuwalność przynależności do Boga. Złote łańcuszki oraz błękitny sznur wiążący dolne pierścienie pektorału z efodem gwarantowały, że pektorał „nie odstawał od efodu” (Wj 39:21) — kapłan stawał przed PANEM z ludem stale spoczywającym zarówno na ramionach (obraz siły i dźwigania ciężaru), jak i na sercu (obraz miłości i pamięci).

2. Błękitny płaszcz, dzwonki i korona „Świętość PANU” (Wj 39:22–31)
> „Zrobili też blaszkę do świętej korony ze szczerego złota i wyryli na niej napis jak na pieczęci: Świętość PANU.” — Księga Wyjścia 39:30 (UBG)

Pod efodem arcykapłan nosił tkany w całości błękitny płaszcz (*meil*, מְעִיל, Strong H4598) ze wzmocnionym otworem na głowę, aby szata się nie rozdzierała (Wj 39:22–23). Na dolnym rąbku umieszczono naprzemiennie jabłka granatu (*rimmon*, רִמּוֹן, Strong H7416) oraz szczerozłote dzwonki (*paamon*, פַּעֲמֹן, Strong H6472; Wj 39:24–26) — połączenie dźwięcznego świadectwa służby oraz obfitości owocu. Najwyżej na przodzie bisiorowej mitry, przywiązana błękitnym sznurem, spoczywała złota blaszka (*tzitz*, צִיץ, Strong H6731) z napisem „Świętość PANU” (*qodesh la-YHWH*, קֹדֶשׁ לַיהוָה, Strong H6944; Wj 39:30–31). Cel wszelkiej estetyki i liturgii nie polegał na podziwianiu człowieka, lecz na wyznaniu całkowitego oddania świętemu Bogu.

3. Przegląd dzieła, dziesięciokrotne posłuszeństwo i błogosławieństwo (Wj 39:32–43)
> „I Mojżesz obejrzał tę całą robotę, a zrobili ją, jak PAN rozkazał; tak właśnie zrobili. I Mojżesz im błogosławił.” — Księga Wyjścia 39:43 (UBG)

Końcowa sekcja (Wj 39:32–43) zestawia pełny inwentarz przyniesionych do Mojżesza elementów Przybytku, sprzętów, naczyń, ołtarzy, zasłon i szat. Znamiennym znakiem literackim rozdziału 39 jest dziesięciokrotne powtórzenie formuły „jak PAN rozkazał Mojżeszowi” (Wj 39:1, 5, 7, 21, 26, 29, 31, 32, 42, 43) — przypominające dziesięciokrotne „I rzekł Bóg” z pierwszego rozdziału Księgi Rodzaju. Przybytek staje się nowym mikrokosmosem stworzenia odnowionego przez posłuszeństwo. Gdy Mojżesz dokonał oględzin i potwierdził wierność wzorowi, pobłogosławił (*barak*, בָּרַךְ, Strong H1288) całemu zespołowi budowniczych (Wj 39:43).

4. Perspektywa Chrystocentryczna: Wielki Arcykapłan noszący nasze imiona
List do Hebrajczyków rozpoznaje w arcykapłańskim stroju zapowiedź jedynego doskonałego Pośrednika — Jezusa Chrystusa (Hbr 4:14–16; Hbr 7:24–26). To na Jego ramionach spoczywa władza i ocalenie ludu (Iz 9:5; Łk 15:5), a na Jego sercu są trwale wyryte imiona wierzących, za którymi zawsze żyje, aby się wstawiać (Hbr 7:25). Wypełniwszy w doskonałym posłuszeństwie wszelką wolę Ojca („wykonałem dzieło, które mi dałeś, abym je wykonał”, J 17:4), zmartwychwstały Pan wznosi ręce i błogosławi swoich uczniów (Łk 24:50), obiecując wiernym sługom pochwałę w dniu przeglądu: „Dobrze, sługo dobry i wierny” (Mt 25:21).

📌 PODSUMOWANIE REDAKCYJNE CCN:
Księga Wyjścia 39:1–43 łączy kunszt twórczy, osobistą troskę o każdego członka ludu Bożego i bezkompromisowe posłuszeństwo Słowu w jedną spójną całość. Gdy dzieło powstaje zgodnie z Bożym rozkazem pod pieczęcią „Świętość PANU”, jego naturalnym zwieńczeniem jest pokój i błogosławieństwo Boga.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

// ── 2. QUIZ: 20 PYTAŃ Z WJ 39:1–43 (100% ZGODNE Z UBG-2025) ──
const quizItems = [
  {
    q: '1. Z jakich tkanin wykonano szaty do służby i święte szaty dla Aarona na początku rozdziału (Wj 39:1)?',
    a: [
      'Z wełny i koziej sierści',
      'Z błękitnej tkaniny, purpury i karmazynu',
      'Wyłącznie z surowego lnu egipskiego',
      'Ze skór baranich farbowanych na czerwono',
    ],
    c: 1,
    note: 'Wj 39:1: „Także z błękitnej tkaniny, purpury i karmazynu zrobili szaty do służby, do posługiwania w świątyni. Zrobili też święte szaty dla Aarona, jak PAN rozkazał Mojżeszowi.”',
  },
  {
    q: '2. Z jakich pięciu materiałów wykonano efod i pas do efodu (Wj 39:2, 5)?',
    a: [
      'Ze srebra, miedzi, wełny, jedwabiu i lnu',
      'Ze złota, błękitnej tkaniny, purpury, karmazynu i skręconego bisioru',
      'Ze złota, miedzi, bisioru, bawełny i skór',
      'Z samej błękitnej tkaniny i srebra',
    ],
    c: 1,
    note: 'Wj 39:2: „I zrobili efod ze złota, błękitnej tkaniny, purpury, karmazynu i skręconego bisioru.”',
  },
  {
    q: '3. W jaki sposób rzemieślnicy przygotowali złote nici do haftu efodu (Wj 39:3)?',
    a: [
      'Przędli złocony jedwab z Egiptu',
      'Naklepali złote blaszki i nacięli z nich nici do przetykania haftem',
      'Wyciągali roztopione złoto przez srebrne sita',
      'Owijali miedziany drut żółtą wełną',
    ],
    c: 1,
    note: 'Wj 39:3: „Naklepali też złote blaszki i nacięli z nich nici do przetykania haftem błękitnej tkaniny, purpury, karmazynu i bisioru.”',
  },
  {
    q: '4. Jak łączyły się naramienniki efodu według Wj 39:4?',
    a: [
      'Były zapinane jedną srebrną sprzączką na plecach',
      'Łączyły się na dwóch końcach',
      'Wiązano je karmazynowym sznurem na piersi',
      'Były przyszyte bezpośrednio do błękitnego płaszcza',
    ],
    c: 1,
    note: 'Wj 39:4: „Zrobili do niego naramienniki, aby się jeden z drugim mógł złączyć. Łączyły się na dwóch końcach.”',
  },
  {
    q: '5. Jakie kamienie umieszczono na naramiennikach efodu i co na nich wyryto (Wj 39:6–7)?',
    a: [
      'Dwa szafiry z dziesięcioma przykazaniami',
      'Kamienie onyksu w złotych oprawkach, wyryte jak pieczęci z imionami synów Izraela',
      'Cztery rubiny z imionami Aarona i jego synów',
      'Dwa diamenty z nazwami dwunastu świąt',
    ],
    c: 1,
    note: 'Wj 39:6–7: „obrobili kamienie onyksu osadzone w złotych oprawkach, wyryte tak jak pieczęci bywają ryte, z imionami synów Izraela. I umieścili je na naramiennikach efodu, aby były kamieniami pamiątkowymi”.',
  },
  {
    q: '6. Jaki kształt i wymiar miał złożony we dwoje pektorał (Wj 39:9)?',
    a: [
      'Okrągły o średnicy jednego łokcia',
      'Kwadratowy, podwójny, na piędź długości i na piędź szerokości',
      'Trójkątny na półtora łokcia wysokości',
      'Prostokątny na dwa łokcie długości',
    ],
    c: 1,
    note: 'Wj 39:9: „Był kwadratowy; zrobili podwójny pektorał, na piędź długości i na piędź szerokości, złożony we dwoje.”',
  },
  {
    q: '7. Jakie kamienie osadzono w pierwszym rzędzie pektorału (Wj 39:10)?',
    a: [
      'Karneol, topaz i szmaragd',
      'Karbunkuł, szafir i diament',
      'Hiacynt, agat i ametyst',
      'Beryl, onyks i jaspis',
    ],
    c: 0,
    note: 'Wj 39:10: „I osadzili w nim cztery rzędy kamieni w tym porządku: karneol, topaz i szmaragd w pierwszym rzędzie.”',
  },
  {
    q: '8. Ile kamieni z imionami synów Izraela znajdowało się łącznie na pektorale (Wj 39:14)?',
    a: [
      'Siedem kamieni',
      'Dwanaście kamieni według dwunastu pokoleń',
      'Dziesięć kamieni',
      'Dwadzieścia cztery kamienie',
    ],
    c: 1,
    note: 'Wj 39:14: „A tych kamieni z imionami synów Izraela było dwanaście, według ich imion, które ryte były jak na pieczęci; każdy według swego imienia, według dwunastu pokoleń.”',
  },
  {
    q: '9. Z czego wykonano plecione łańcuszki przymocowane do górnych rogów pektorału (Wj 39:15–18)?',
    a: [
      'Ze srebra',
      'Ze szczerego złota',
      'Z miedzi',
      'Ze skręconego bisioru',
    ],
    c: 1,
    note: 'Wj 39:15: „Zrobili też do pektorału łańcuszki plecione ze szczerego złota.”',
  },
  {
    q: '10. Czym i w jakim celu przywiązano dolne pierścienie pektorału do pierścieni efodu (Wj 39:21)?',
    a: [
      'Karmazynową wstęgą dla ozdoby podczas świąt',
      'Sznurem błękitnym, aby pektorał był nad pasem i nie odstawał od efodu',
      'Miedzianym drutem do przenoszenia w drodze',
      'Srebrnym łańcuszkiem do naramienników',
    ],
    c: 1,
    note: 'Wj 39:21: „I przywiązali pektorał jego pierścieniami do pierścieni efodu sznurem błękitnym, aby był nad pasem efodu, żeby pektorał nie odstawał od efodu”.',
  },
  {
    q: '11. Jakiego koloru był cały tkany płaszcz pod efod (Wj 39:22)?',
    a: [
      'Purpurowego',
      'Cały z błękitnej tkaniny',
      'Karmazynowego',
      'Białego z bisioru',
    ],
    c: 1,
    note: 'Wj 39:22: „Zrobili także tkany płaszcz pod efod, cały z błękitnej tkaniny;”.',
  },
  {
    q: '12. Dlaczego wokół otworu na środku błękitnego płaszcza zrobiono obwódkę jak w pancerzu (Wj 39:23)?',
    a: [
      'Aby zmieścić na niej dziesięć kamieni',
      'Aby płaszcz nie rozdzierał się podczas służby',
      'Aby przypiąć tam pas efodu',
      'Aby ukryć złote dzwonki',
    ],
    c: 1,
    note: 'Wj 39:23: „A pośrodku płaszcza otwór, jak otwór w pancerzu, i obwódkę dokoła brzegu, aby się nie rozdzierał.”',
  },
  {
    q: '13. Co umieszczono naprzemiennie u dołu dokoła błękitnego płaszcza (Wj 39:24–26)?',
    a: [
      'Kwiaty migdałowe i srebrne gwiazdy',
      'Jabłka granatu (z błękitu, purpury, karmazynu i bisioru) oraz dzwonki ze szczerego złota',
      'Małe onyksy i złote sznury',
      'Podobizny cherubinów haftowane złotem',
    ],
    c: 1,
    note: 'Wj 39:26: „Dzwonek, a potem jabłko granatu i znów dzwonek, i jabłko granatu, u dołu dokoła płaszcza do usługiwania”.',
  },
  {
    q: '14. Z jakiego materiału wykonano szaty, mitrę, ozdobne mitry oraz spodnie dla Aarona i jego synów (Wj 39:27–28)?',
    a: [
      'Z koziej sierści i skór',
      'Z bisioru i skręconego bisioru',
      'Z purpurowej wełny',
      'Z grubego płótna barwionego na czerwono',
    ],
    c: 1,
    note: 'Wj 39:27–28: „Zrobili też dla Aarona i jego synów szaty tkane z bisioru. Mitrę także z bisioru i ozdobne mitry z bisioru, i spodnie ze skręconego bisioru.”',
  },
  {
    q: '15. Jaki napis wyryto jak na pieczęci na szczerozłotej blaszce świętej korony na mitrze (Wj 39:30)?',
    a: [
      'Bóg jest wielki w Izraelu',
      'Świętość PANU',
      'Pokój przymierza na wieki',
      'Aaron, kapłan najwyższy',
    ],
    c: 1,
    note: 'Wj 39:30: „Zrobili też blaszkę do świętej korony ze szczerego złota i wyryli na niej napis jak na pieczęci: Świętość PANU.”',
  },
  {
    q: '16. Jakiego koloru sznurem przymocowano złotą blaszkę „Świętość PANU” na przodzie mitry (Wj 39:31)?',
    a: [
      'Karmazynowym sznurem',
      'Sznurem z błękitnej tkaniny',
      'Purpurową wstęgą',
      'Białym sznurem z bisioru',
    ],
    c: 1,
    note: 'Wj 39:31: „A przymocowali do niej sznur z błękitnej tkaniny, aby była przywiązana na przodzie mitry, jak PAN rozkazał Mojżeszowi.”',
  },
  {
    q: '17. Do kogo synowie Izraela przynieśli cały ukończony Przybytek ze sprzętami i szatami (Wj 39:33)?',
    a: [
      'Do Aarona i Nadaba',
      'Do Mojżesza',
      'Do Itamara i Lewitów',
      'Do Jetry na skraj obozu',
    ],
    c: 1,
    note: 'Wj 39:33: „I przynieśli ten przybytek do Mojżesza, namiot i wszystkie naczynia do niego...”.',
  },
  {
    q: '18. Jakie sprzęty wnętrza i dziedzińca wymienione są w spisie rzeczy przyniesionych w Wj 39:35–40?',
    a: [
      'Wyłącznie zasłony i słupy bez ołtarzy',
      'Arka z przebłagalnią, stół z chlebem, świecznik z lampami, złoty ołtarz, miedziany ołtarz, kadź i zasłony dziedzińca',
      'Tylko dwie kamienne tablice i zwój Prawa',
      'Jedynie szaty kapłańskie i olejek',
    ],
    c: 1,
    note: 'Wj 39:35–40 wylicza kolejno Arkę świadectwa z przebłagalnią, stół z chlebem pokładnym, świecznik, złoty ołtarz kadzenia, miedziany ołtarz całopalenia, kadź z podstawą oraz zasłony dziedzińca.',
  },
  {
    q: '19. Co zrobił Mojżesz po obejrzeniu całej wykonanej pracy w Wj 39:43?',
    a: [
      'Nakazał wykonać drugi pektorał ze srebra',
      'Stwierdził, że zrobili ją, jak PAN rozkazał, i im błogosławił',
      'Zamknął Przybytek na siedem tygodni',
      'Rozdzielił złoto z powrotem pomiędzy darczyńców',
    ],
    c: 1,
    note: 'Wj 39:43: „I Mojżesz obejrzał tę całą robotę, a zrobili ją, jak PAN rozkazał; tak właśnie zrobili. I Mojżesz im błogosławił.”',
  },
  {
    q: '20. Ile razy w rozdziale 39 powraca formuła posłuszeństwa „jak PAN rozkazał (Mojżeszowi)” (Wj 39:1, 5, 7, 21, 26, 29, 31, 32, 42, 43)?',
    a: [
      'Trzy razy',
      'Siedem razy',
      'Dziesięć razy',
      'Dwanaście razy',
    ],
    c: 2,
    note: 'Formuła „jak PAN rozkazał (Mojżeszowi)” powraca w Wj 39 dokładnie 10 razy (w wersetach 1, 5, 7, 21, 26, 29, 31, 32, 42 i 43), pieczętując doskonałą wierność Bożemu objawieniu.',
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

Dziś jest Dzień 69: Księga Wyjścia, Wj 39:1–43. W poprzednich dwóch dniach widzieliśmy wykonanie świętych sprzętów wnętrza (Wj 37) oraz ołtarza całopalenia, miedzianej kadzi ze zwierciadeł kobiet, dziedzińca i dokładnego rozliczenia ofiar przez Itamara (Wj 38). W trzydziestym dziewiątym rozdziale kończy się etap wykonania dzieła — uwaga skupia się na świętych szatach arcykapłana Aarona i jego synów oraz na uroczystym przeglądzie całego gotowego Przybytku przed Mojżeszem.

Zanim przejdziesz do komentarza, przeczytaj uważnie czterdzieści trzy wersety w przekładzie UBG. Zwróć szczególną uwagę na to, gdzie w stroju arcykapłana umieszczono imiona dwunastu pokoleń Izraela (na ramionach i na sercu), co wyryto na złotej koronie nad czołem („Świętość PANU”) oraz ile razy powraca zdanie „jak PAN rozkazał Mojżeszowi”.

TEKST PISMA ŚWIĘTEGO (UBG — ${READING})
${buildVersesDocxText()}

KLUCZE JĘZYKOWE & KODY STRONGA (${READING})
• H646 — אֵפוֹד (ephod): święta wierzchnia szata arcykapłana utkana ze złota, błękitu, purpury, karmazynu i bisioru (Wj 39:2–5).
• H2833 — חֹשֶׁן (choshen): kwadratowy pektorał (napierśnik sądu) z 12 kamieniami szlachetnymi noszony na sercu arcykapłana (Wj 39:8–21).
• H7718 — שֹׁהַם (shoham): kamień onyksu umieszczony na naramiennikach efodu i w czwartym rzędzie pektorału (Wj 39:6, 13).
• H2368 — חוֹתָם (chotam): pieczęć, sygnet — „wyryte tak jak pieczęci bywają ryte” z imionami Izraela oraz „Świętość PANU” (Wj 39:6, 14, 30).
• H4598 — מְעִיל (meil): błękitny tkany płaszcz noszony bezpośrednio pod efodem (Wj 39:22–26).
• H7416 — רִמּוֹן (rimmon): jabłko granatu tkane u dołu błękitnego płaszcza, symbol pełni i owocowania (Wj 39:24–26).
• H6472 — פַּעֲמֹן (paamon): szczerozłoty dzwonek u dołu płaszcza arcykapłana zwiastujący służbę w świątyni (Wj 39:25–26).
• H6731 — צִיץ (tzitz): lśniąca szczerozłota blaszka (płatek/korona) na przodzie mitry arcykapłana (Wj 39:30).
• H6944 — קֹדֶשׁ (qodesh) i H1288 — בָּרַךְ (barak): „Świętość PANU” wyryta na złotej koronie (Wj 39:30) oraz błogosławieństwo Mojżesza nad posłusznymi rzemieślnikami (Wj 39:43).

ANALIZA EGZEGETYCZNA — 5 CZĘŚCI, 45 PUNKTÓW

CZĘŚĆ I — ZŁOTE NICI, EFOD I PAS: PIĘKNO POŚWIĘCONE BOGU (WJ 39:1–5)
1. Wj 39:1 — „z błękitnej tkaniny, purpury i karmazynu zrobili szaty do służby”: Święta służba w świątyni nie jest improwizowana w powszednim stroju — Bóg wyznacza godność i porządek reprezentacji przed Jego obliczem.
2. Wj 39:1 — „jak PAN rozkazał Mojżeszowi”: Już w pierwszym wersecie pojawia się pierwsza z dziesięciu pieczęci posłuszeństwa — piękno liturgiczne musi wynikać z objawienia Bożego, a nie z ludzkiej fantazji.
3. Wj 39:2 — Pięć materiałów efodu (złoto, błękit, purpura, karmazyn, skręcony bisior): Ta sama paleta barw, która tworzyła zasłony Przybytku, okrywa teraz osobę arcykapłana, łącząc go duchowo z samym sanktuarium.
4. Wj 39:3 — „Naklepali też złote blaszki i nacięli z nich nici”: Niezwykła technika rzemieślnicza! Czyste złoto zostało rozkute w cienką folię i pocięte na włókna, aby wpleść blask Bożej chwały w każdą nić codziennej tkaniny.
5. Wj 39:4 — „Zrobili do niego naramienniki, aby się jeden z drugim mógł złączyć”: Konstrukcja efodu spinała przód i tył szaty na ramionach — miejscu siły, odpowiedzialności i dźwigania ciężaru wspólnoty.
6. Wj 39:5 — „Także pas do efodu... z tego samego był i tak samo zrobiony”: Pas nie był obcym dodatkiem, lecz stanowił jedność z efodem, utrzymując szatę w gotowości do posługi (por. Ef 6:14 — pas prawdy).
7. Wj 39:5 — Druga formuła posłuszeństwa („jak PAN rozkazał Mojżeszowi”): Nawet pas opasujący biodra podlegał precyzji Bożego planu z Wj 28:8.
8. Wj 39:1–5 — Chwała dla oczu i serca: Święte szaty były „dla chwały i ozdoby” (Wj 28:2), ponieważ Bóg jest Stwórcą piękna i pragnie, aby służba Jemu odzwierciedlała Jego majestat.

CZĘŚĆ II — DWA ONYKSY NA RAMIONACH I DWANAŚCIE KAMIENI NA SERCU (WJ 39:6–21)
9. Wj 39:6 — „obrobili kamienie onyksu osadzone w złotych oprawkach”: Twardy kamień szlachetny wymaga żmudnego szlifowania i oprawy w czyste złoto — tak Bóg kształtuje i ceni swój lud.
10. Wj 39:6 — „wyryte tak jak pieczęci bywają ryte, z imionami synów Izraela”: Imiona nie zostały napisane nietrwałym atramentem, lecz głęboko wyryte w skale (*chotam*), by nikt nie mógł ich zetrzeć.
11. Wj 39:7 — „umieścili je na naramiennikach efodu, aby były kamieniami pamiątkowymi”: Kiedy arcykapłan wchodził przed Boga, dosłownie dźwigał na swoich ramionach ciężar i pamięć całego Izraela (trzecia formuła posłuszeństwa).
12. Wj 39:8 — „Zrobili też haftowany pektorał podobnie jak efod”: Pektorał (*choshen*) spoczywa dokładnie naprzeciw serca — służba przed Bogiem łączy siłę ramion z czułą pamięcią serca.
13. Wj 39:9 — „Był kwadratowy; zrobili podwójny pektorał, na piędź długości i na piędź szerokości”: Równe boki kwadratu (symbol doskonałości i sprawiedliwości) oraz podwójna kieszeń na Urim i Tummim (por. Wj 28:30).
14. Wj 39:10–13 — Cztery rzędy po trzy kamienie (12 różnych klejnotów: karneol, topaz, szmaragd; karbunkuł, szafir, diament; hiacynt, agat, ametyst; beryl, onyks, jaspis): Bóg nie ujednolica ludu w bezbarwną masę — każde pokolenie błyszczy własną, niepowtarzalną barwą w świetle świątyni.
15. Wj 39:14 — „każdy według swego imienia, według dwunastu pokoleń”: Żaden człowiek ze wspólnoty przymierza nie jest anonimowy; każdy jest znany Bogu po imieniu (por. Iz 49:16; Ap 21:19–20).
16. Wj 39:15–18 — Dwa plecione łańcuszki ze szczerego złota i dwie oprawki z pierścieniami na górnych rogach: Górne mocowanie łączy serce (pektorał) bezpośrednio z ramionami (efodem).
17. Wj 39:19–20 — Dwa złote pierścienie na dolnych wewnętrznych rogach pektorału i dwa na bokach efodu ponad pasem: Precyzja konstrukcyjna zabezpieczała cały układ przed przesuwaniem się w trakcie ruchu.
18. Wj 39:21 — „przywiązali pektorał... sznurem błękitnym... żeby pektorał nie odstawał od efodu”: Błękitny sznur — kolor nieba — pilnuje, by serce z imionami ludu nigdy nie oddaliło się od szaty pośrednictwa!
19. Wj 39:21 — Czwarta formuła posłuszeństwa („jak PAN rozkazał Mojżeszowi”): Trwałość więzi między pośrednikiem a ludem jest oparta na Bożym rozkazie.
20. Wj 39:6–21 — Podwójna ochrona imion: Te same dwanaście pokoleń są jednocześnie niesione na ramionach siły i na sercu miłości.
21. Wj 39:14 vs Wj 32:2–4 — Przemiana rytu: Złoto, które niedawno kształtowało cielca za pomocą rylca, teraz oprawia szlachetne kamienie z imionami Bożego ludu.

CZĘŚĆ III — BŁĘKITNY PŁASZCZ, DZWONKI, GRANATY I KORONA „ŚWIĘTOŚĆ PANU” (WJ 39:22–31)
22. Wj 39:22 — „tkany płaszcz pod efod, cały z błękitnej tkaniny”: Jednolity błękit nieba okrywa postać arcykapłana od szyi w dół — służba ziemska czerpie swoją tożsamość z nieba.
23. Wj 39:23 — „pośrodku płaszcza otwór, jak otwór w pancerzu, i obwódka dokoła brzegu, aby się nie rozdzierał”: Zabezpieczenie przed rozdarciem szaty podkreśla nienaruszalną całość powołania kapłańskiego (por. J 19:23 — tunika Jezusa tkana w całości od góry).
24. Wj 39:24–25 — Jabłka granatu z czterech świętych barw oraz dzwonki ze szczerego złota u dołu płaszcza: Zestawienie granatu (bogactwo nasion i owocności) z czystym złotem dzwonków.
25. Wj 39:26 — „Dzwonek, a potem jabłko granatu i znów dzwonek, i jabłko granatu”: Rytm świadectwa i owocu — dźwięk służby (zwiastowanie słowa) i owoc granatu (życie zgodne z Ewangelią) idą zawsze w parze (piąta formuła posłuszeństwa).
26. Wj 39:27–28 — Szaty, mitry i spodnie z bisioru dla Aarona i jego synów: Czysta biel skręconego bisioru symbolizuje sprawiedliwość, pokorę i skromność w służbie przed świętym Bogiem (por. Ap 19:8).
27. Wj 39:29 — Haftowany pas z bisioru, błękitu, purpury i karmazynu: Szósta formuła posłuszeństwa spina szaty synów kapłańskich w gotowości do pracy.
28. Wj 39:30 — „blaszka do świętej korony ze szczerego złota i wyryli na niej napis jak na pieczęci: Świętość PANU”: Najwyższy punkt stroju arcykapłana nie nosi jego własnego imienia ani tytułu, lecz wyznanie przynależności do Boga (*qodesh la-YHWH*).
29. Wj 39:31 — „przymocowali do niej sznur z błękitnej tkaniny, aby była przywiązana na przodzie mitry”: Siódma formuła posłuszeństwa; napis na czole kieruje myśli i spojrzenie ku świętości Bożej.
30. Wj 39:22–31 — Harmonia dźwięku, bieli i korony: Od rąbka szaty po czoło cały człowiek w służbie jest własnością PANA.

CZĘŚĆ IV — PRZEGLĄD PRZYBYTKU, DZIESIĘCIOKROTNA WIERNOŚĆ I BŁOGOSŁAWIEŃSTWO (WJ 39:32–43)
31. Wj 39:32 — „I tak skończyły się wszystkie prace około przybytku”: Wytrwała praca podjęta przez ochoczych dawców i napełnionych Duchem rzemieślników dobiegła pełnego finału (ósma formuła posłuszeństwa).
32. Wj 39:33–34 — „przynieśli ten przybytek do Mojżesza”: Przedstawiciele Izraela z pokorą przedkładają cały efekt prac pośrednikowi Bożemu, aby ten sprawdził zgodność z objawionym na górze wzorem (Wj 25:40).
33. Wj 39:35–38 — Inwentarz Miejsca Najświętszego i Miejsca Świętego: Arka z przebłagalnią, stół z chlebem pokładnym, świecznik z lampami i oliwą oraz złoty ołtarz z olejkiem i kadzidłem — żaden element wnętrza nie został pominięty.
34. Wj 39:39–41 — Inwentarz dziedzińca i szat kapłańskich: Ołtarz miedziany z kratą i naczyniami, kadź z podstawą, zasłony, kołki, sznury oraz szaty służebne — najmniejszy kołek liczy się tak samo jak złota Arka.
35. Wj 39:42 — „Według wszystkiego, co PAN rozkazał Mojżeszowi, tak synowie Izraela wykonali całą tę pracę”: Dziewiąta formuła posłuszeństwa rozszerza pochwałę na wszystkich synów Izraela — cały lud współpracował w jedności.
36. Wj 39:43 — „I Mojżesz obejrzał tę całą robotę”: Bóg i Jego sługa nie lekceważą jakości pracy; dokładny przegląd potwierdza, że nie było półśrodków ani samowoli.
37. Wj 39:43 — „a zrobili ją, jak PAN rozkazał; tak właśnie zrobili”: Dziesiąta i najuroczystsza formuła posłuszeństwa! Dziesięciokrotne „jak PAN rozkazał” w Wj 39 odpowiada dziesięciokrotnemu „I rzekł Bóg” w Rdz 1 — posłuszeństwo ludu odbija stwórczy ład Boga.
38. Wj 39:43 — „I Mojżesz im błogosławił”: Ukoronowaniem wiernie zakończonego dzieła jest błogosławieństwo (*barak*) — tak samo jak Bóg pobłogosławił ukończone stworzenie w Rdz 1:28 i 2:3.

CZĘŚĆ V — WYPEŁNIENIE W JEZUSIE CHRYSTUSIE I ŻYCIU KOŚCIOŁA (ST → NT)
39. Hbr 4:14–16; Hbr 8:1–2 — Jezus Chrystus naszym Wielkim Arcykapłanem: Ziemskie szaty Aarona były zaledwie cieniem Tego, który przeszedł przez niebiosa i zasiadł po prawicy Majestatu.
40. Iz 9:5; Łk 15:5 — Imiona na ramionach (Wj 39:7): Na ramionach Chrystusa spoczywa władza Królestwa oraz zagubiona owca niesiona z radością do domu Ojca.
41. Hbr 7:24–25; Rz 8:34 — Imiona na sercu (Wj 39:14, 21): Jezus zawsze żyje, aby się za nami wstawiać — nasze imiona są wyryte na Jego sercu miłością, której nic nie oderwie (Rz 8:38–39).
42. J 19:23–24 — Szata niepodzielna: Jak płaszcz z Wj 39:23 miał obwódkę, aby się nie rozdzierał, tak tunika Chrystusa pod krzyżem była „cała tkana od góry”, świadcząc o nienaruszonym kapłaństwie Zbawiciela.
43. 1 Kor 1:30; Hbr 7:26 — „Świętość PANU” (Wj 39:30): Nie nasza własna zasługa, lecz sam Jezus Chrystus stał się dla nas mądrością, sprawiedliwością, uświęceniem i odkupieniem.
44. J 17:4; Flp 2:8 — Doskonałe posłuszeństwo Syna (Wj 39:42–43): Chrystus wykonał całe dzieło powierzone Mu przez Ojca aż do śmierci krzyżowej, przewyższając wszelką wierność Mojżesza i Izraela.
45. Mt 25:21; Łk 24:50 — Błogosławieństwo na końcu drogi (Wj 39:43): Tak jak Mojżesz pobłogosławił budowniczym po przeglądzie pracy, tak Chrystus wznosi ręce nad uczniami i przyjmie wiernych sług słowami: „Dobrze, sługo dobry i wierny!”.

JEZUS W CENTRUM — NASZ ARCYKAPŁAN NOSZĄCY NAS NA RAMIONACH I SERCU
1. Jezus Chrystus — Wielki Arcykapłan Królewskiej Chwały (Wj 39:1–5; Hbr 4:14–16): Złote nici wplecione w efod zapowiadają połączenie Boskiej chwały i prawdziwego człowieczeństwa w Jedynym Pośredniku między Bogiem a ludźmi (1 Tm 2:5).
2. Jezus Chrystus — Pasterz Niosący Nas na Ramionach Wszechmocy (Wj 39:6–7; Iz 9:5; Łk 15:5): Tak jak dwa onyksy spoczywały na naramiennikach efodu, tak nasz ciężar, słabość i bezpieczeństwo spoczywają na mocnych ramionach Zbawiciela.
3. Jezus Chrystus — Orędownik Noszący Imiona Zbawionych na Sercu (Wj 39:8–21; Hbr 7:25): Dwanaście kamieni pektorału przywiązanych błękitnym sznurem zwiastuje nieustanne wstawiennictwo Chrystusa za każdym wierzącym przed tronem Ojca (J 17:9, 20).
4. Jezus Chrystus — Nasza Sprawiedliwość i „Świętość PANU” (Wj 39:27–31; 1 Kor 1:30; Ap 19:8): Biały bisior szat kapłańskich i złota blaszka na czole znajdują wypełnienie w doskonałej świętości Chrystusa przypisanej wierzącym przez wiarę.
5. Jezus Chrystus — Syn Całkowicie Posłuszny Woli Ojca (Wj 39:32–42; J 17:4; Hbr 10:7): Dziesięciokrotne „jak PAN rozkazał” osiąga swoją pełnię w życiu Jezusa, który ani razu nie odstąpił od Słowa Ojca.
6. Jezus Chrystus — Pan Błogosławiący Swojemu Kościołowi po Dokonanym Dziele (Wj 39:43; Łk 24:50; Mt 25:21): Ten, który obejrzał dzieło odkupienia na krzyżu i powiedział „Wykonało się”, zsyła dziś swoje błogosławieństwo na wierną służbę swojego ludu.

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Wj 39:1–5 → Hbr 4:14–16 (Święte szaty a Wielki Arcykapłan): Dlaczego dostęp do tronu łaski mamy dzisiaj dzięki Chrystusowi, który przewyższa ziemskie kapłaństwo?
• Wj 39:6–7 → Łk 15:4–6 (Kamienie na ramionach a zagubiona owca): Co oznacza świadomość, że Pasterz niesie swój lud na własnych ramionach?
• Wj 39:8–14 → Ap 21:19–20 (Dwanaście kamieni pektorału a fundamenty Nowego Jeruzalem): Dlaczego w obu końcach Biblii Bóg przedstawia swój lud jako różnorodne, cenne kamienie szlachetne?
• Wj 39:14 → Iz 49:16 (Imiona wyryte jak na pieczęci): Jaką pewność daje Ci obietnica Boga, że wyrył imiona swoich dzieci na swoich dłoniach i w sercu Arcykapłana?
• Wj 39:21 → Rz 8:38–39 (Sznur błękitny, by pektorał nie odstawał): Co sprawia, że nic nie jest w stanie odłączyć wierzącego od miłości Bożej w Chrystusie?
• Wj 39:23 → J 19:23–24 (Obwódka, aby szata się nie rozdzierała): Co symbolizuje niepodzielna, tkana w całości szata Chrystusa pod krzyżem?
• Wj 39:24–26 → Ga 5:22–23 (Dzwonek i granat): Jak w Twojej służbie połączyć głośne świadectwo Ewangelii (dzwonek) z cichym owocem Ducha (granat)?
• Wj 39:27–28 → Ap 19:8 (Bisior szat kapłańskich): Czym w Nowym Testamencie jest „lśniący i czysty bisior” dany Kościołowi?
• Wj 39:30–31 → Hbr 12:14; 1 P 1:15–16 („Świętość PANU”): Jak pieczęć przynależności do Boga wpływa na Twoje myśli i codzienne wybory?
• Wj 39:32–42 → J 17:4 (Dziesięciokrotne wykonanie rozkazu): Dlaczego Jezus mógł powiedzieć Ojcu przed krzyżem, że „wykonał dzieło”, i jak naśladujemy Go w wierności?
• Wj 39:43 → Rdz 1:31; Rdz 2:3 (Mojżesz obejrzał robotę i błogosławił): Jakie podobieństwo widzisz między oceną stworzenia przez Boga a przeglądem Przybytku przez Mojżesza?
• Wj 39:43 → Mt 25:21 (Błogosławieństwo na zakończenie pracy): Czego potrzebujesz dzisiaj, aby Twoje obecne obowiązki mogły usłyszeć pochwałę Pana?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Przed Bogiem nie jestem bezimiennym tłumem: Moje imię jest wyryte jak na pieczęci na sercu Chrystusa.
• 2. Różnorodność w Kościele jest Bożym zamysłem: Dwanaście różnych kamieni w czterech rzędach tworzy jedno piękno pektorału.
• 3. Siła służby zawsze łączy się z miłością: Ramiona mocy (onyksy) i serce troski (pektorał) są ze sobą związane złotem i błękitnym sznurem.
• 4. Prawdziwe piękno pracy polega na wpleceniu Bożego złota w codzienność: Nawet drobne szycie czy obróbka stają się święte, gdy są dla PANA.
• 5. Słowo i owoc muszą iść razem: Złote dzwonki świadectwa brzmią harmonijnie tylko wtedy, gdy towarzyszą im owoce granatu miłości.
• 6. Celem całego życia jest „Świętość PANU”: Nie pracuję dla własnego pomnika, lecz dla chwały Tego, który mnie odkupił.
• 7. Kreatywność w Królestwie nie wyklucza posłuszeństwa: Dziesięć razy Pismo chwali wykonawców nie za samowolę, ale za wierność Bożemu wzorowi.
• 8. Praca dokończona z wiarą przynosi pokój i Boże błogosławieństwo (Wj 39:43).

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Czy wierzysz naprawdę, że Jezus Chrystus nosi Twoje imię na swoich ramionach i na swoim sercu przed Ojcem, czy czasem wątpisz, że Bóg o Tobie pamięta (Wj 39:6–14; Hbr 7:25)?
2. Kogo w tym tygodniu powinieneś świadomie „wziąć na serce” w modlitwie wstawienniczej, tak jak arcykapłan nosił pektorał?
3. Czy Twoje słowa wiary (dzwonki) idą w parze z widocznym owocem charakteru i miłości (granaty) w rodzinie i pracy (Wj 39:25–26)?
4. Nad jakimi obszarami Twojego dnia jeszcze brakuje pieczęci „Świętość PANU” (Wj 39:30)?
5. Czy potrafisz doceniać innych wierzących jako „inne kamienie szlachetne” w jednym pektorale, bez zazdrości o ich barwę czy dar?
6. Gdzie ostatnio poszedłeś na skróty zamiast wykonać powierzone Ci zadanie rzetelnie, „jak PAN rozkazał”?
7. Czy w Twoim domu lub zespole częściej słychać krytykę niedociągnięć, czy mądre błogosławieństwo na zakończenie dobrej pracy, na wzór Mojżesza (Wj 39:43)?
8. Który ze szczegółów z Wj 39 najbardziej zachwyca Cię dziś w osobie Jezusa Chrystusa jako naszego Arcykapłana?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z WJ 39:1–43)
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
Trzydziesty dziewiąty rozdział Księgi Wyjścia uczy nas dwóch wyzwalających prawd naraz: po pierwsze, w Chrystusie jesteśmy noszeni na ramionach Jego mocy i wyryci na Jego sercu na wieki; po drugie, każda nasza codzienna praca, słowo i służba mają służyć pod pieczęcią „Świętość PANU”, w posłuszeństwie Pismu Świętemu aż do rzetelnego ukończenia.

Podejmij dziś świadomą decyzję: przestań żyć w poczuciu anonimowości albo niedbałego pośpiechu. Powierz swoje imię Wielkiemu Arcykapłanowi Jezusowi i weź na swoje serce innych ludzi w modlitwie!

MOJA DECYZJA:
„Panie Jezu Chryste, mój Wielki Arcykapłanie! Dziękuję Ci, że wyryłeś moje imię na swoim sercu i niesiesz mnie na swoich ramionach przed Ojcem. Oddaję Ci dziś moją pracę, myśli i słowa pod pieczęć »Świętość PANU«. Pragnę kończyć powierzone mi zadania wiernie według Twojego Słowa i nosić w modlitwie imiona bliskich mi osób!”

MODLITWA NA 8 GRUDNIA 2026 R.
Wszechmogący Ojcze w niebie! Dziękujemy Ci za trzydziesty dziewiąty rozdział Księgi Wyjścia — za zachwycający obraz świętych szat arcykapłana, dwóch kamieni onyksu na ramionach, dwunastu klejnotów na pektorale oraz złotej korony z napisem „Świętość PANU”. Dziękujemy Ci za przykład budowniczych Izraela, którzy przynieśli ukończony Przybytek do Mojżesza i po dziesięciokrotnie potwierdzonej wierności usłyszeli błogosławieństwo.
Przepraszamy Cię, Panie, za chwile niewiary, gdy czuliśmy się przez Ciebie zapomniani, oraz za pośpiech, półśrodki i działania według własnego pomysłu zamiast posłuszeństwa Twojemu Słowu. Przepraszamy, gdy nasze słowa (dzwonki) wyprzedzały dojrzały owoc naszego charakteru (granaty) i gdy zapominaliśmy błogosławić ludziom wokół nas.
Panie Jezu Chryste, Ty jesteś naszym doskonałym Arcykapłanem, który zawsze żyje, aby się za nami wstawiać przed tronem łaski. Nieś nas dziś na swoich ramionach i na swoim sercu, przywiąż nas do siebie błękitnym sznurem przymierza, uświęć naszą wtorkową pracę i doprowadź każde powierzone nam dzieło do Twojego błogosławieństwa. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj cały rozdział Wj 39:1–43 w przekładzie UBG i zapamiętaj werset Wj 39:43 o wierności i błogosławieństwie.
[ ] 2. Przeczytaj fragment Hbr 4:14–16 oraz Hbr 7:24–26, dziękując Jezusowi za Jego nieustanne wstawiennictwo za Tobą przed Ojcem.
[ ] 3. Wybierz trzy konkretne osoby z rodziny, zboru lub pracy i pomódl się dziś za nie imiennie („noś ich imiona na sercu” jak pektorał z Wj 39:14).
[ ] 4. Sprawdź jedno swoje niedokończone zobowiązanie lub projekt i doprowadź je dzisiaj rzetelnie do końca bez drogi na skróty (Wj 39:32, 42–43).
[ ] 5. Zrób mały rachunek serca w duchu napisu „Świętość PANU” (Wj 39:30): oddaj Bogu jedną myśl, nawyk lub rozmowę wymagającą czystości.
[ ] 6. Zadbaj dziś o równowagę „dzwonka i granatu” (Wj 39:25–26): wypowiedz dobre słowo o Bogu i podeprzyj je konkretnym czynem miłości wobec bliźniego.
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Wj 39 i oznacz Dzień 69 jako ukończony w Akademii Biblijnej.

JUTRO — 9 GRUDNIA 2026 R.
DZIEŃ 70 — BÓG MIESZKA WŚRÓD SWOJEGO LUDU — OBŁOK CHWAŁY PANA (FINAŁ KSIĘGI WYJŚCIA: WJ 40:1–38)
Jutro w wielkim finale Księgi Wyjścia zobaczymy dzień, na który czekał cały Izrael: pierwszego dnia pierwszego miesiąca Mojżesz wzniesie Przybytek, namaści święte sprzęty i kapłanów, a wtedy Obłok i Ogień Chwały PANA napełnią świątynię na całą dalszą wędrówkę ludu Bożego!
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 69 (12 sekcji)...');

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
console.log('🌐 Generuję plik HTML lekcji Dnia 69 (4 ścieżki Clean URLs + kolejka)...');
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
  `${IMG_FILENAME}?v=20261208`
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
const nav69Block = `<a href="/akademia/kurscodzienny/dzien-68" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień 68</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień 70 (Środa) →</span>
        </span>
      </div>`;
if (!nav65Regex.test(html)) {
  throw new Error('Nie znaleziono bloku nawigacji Dnia 65 w szablonie');
}
html = html.replace(nav65Regex, nav69Block);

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
  `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 08.12.2026) -->`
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
            Dziś jest <strong class="text-white">Dzień 69</strong>: Księga Wyjścia, <strong class="text-brand-gold">${READING}</strong>. Po wykonaniu świętych sprzętów wnętrza i dziedzińca Izraelici sporządzają szaty arcykapłańskie dla Aarona i jego synów, a następnie przynoszą cały gotowy Przybytek do przeglądu Mojżeszowi.
          </p>
          <p>
            Zanim przejdziesz do komentarza, przeczytaj spokojnie czterdzieści trzy wersety w przekładzie UBG. Zwróć uwagę na imiona dwunastu pokoleń wyryte na ramionach i na sercu arcykapłana, napis „Świętość PANU” na złotej koronie oraz dziesięciokrotnie powracające zdanie o wykonaniu dzieła „jak PAN rozkazał Mojżeszowi”.
          </p>
          <a href="/mojabiblia?book=EXO&chapter=39" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`
);

// 5.6 Tekst Pisma Świętego
html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Wj 35:1–35/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=EXO&chapter=35/g, `/mojabiblia?book=EXO&chapter=39`);
html = html.replace(/\/mojabiblia\?book=EXO&amp;chapter=35/g, `/mojabiblia?book=EXO&amp;chapter=39`);
html = html.replace(
  /<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/,
  `<div class="kc-prose-reading">\n        ${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n\n      <!-- KLUCZE JĘZYKOWE`
);

// 5.7 Klucze Językowe & Kody Stronga
const strongChips69 = `<span class="strong-chip"><span class="strong-id">H646</span> <span class="strong-orig">אֵפוֹד (ephod)</span> — święta wierzchnia szata arcykapłana ze złota i królewskich barw (Wj 39:2–5)</span>
          <span class="strong-chip"><span class="strong-id">H2833</span> <span class="strong-orig">חֹשֶׁן (choshen)</span> — kwadratowy pektorał z 12 kamieniami na sercu (Wj 39:8–21)</span>
          <span class="strong-chip"><span class="strong-id">H7718</span> <span class="strong-orig">שֹׁהַם (shoham)</span> — onyks z imionami Izraela na naramiennikach (Wj 39:6, 13)</span>
          <span class="strong-chip"><span class="strong-id">H2368</span> <span class="strong-orig">חוֹתָם (chotam)</span> — pieczęć, trwały ryt — „jak pieczęci bywają ryte” (Wj 39:6, 14, 30)</span>
          <span class="strong-chip"><span class="strong-id">H4598</span> <span class="strong-orig">מְעִיל (meil)</span> — błękitny płaszcz pod efod (Wj 39:22–26)</span>
          <span class="strong-chip"><span class="strong-id">H7416</span> <span class="strong-orig">רִמּוֹן (rimmon)</span> — jabłko granatu u dołu płaszcza, symbol owocowania (Wj 39:24–26)</span>
          <span class="strong-chip"><span class="strong-id">H6472</span> <span class="strong-orig">פַּעֲמֹן (paamon)</span> — szczerozłoty dzwonek na rąbku płaszcza (Wj 39:25–26)</span>
          <span class="strong-chip"><span class="strong-id">H6731</span> <span class="strong-orig">צִיץ (tzitz)</span> — szczerozłota blaszka świętej korony na mitrze (Wj 39:30)</span>
          <span class="strong-chip"><span class="strong-id">H6944</span> <span class="strong-orig">קֹדֶשׁ (qodesh)</span> — świętość — napis „Świętość PANU” i błogosławieństwo <em>barak</em> H1288 (Wj 39:30, 43)</span>`;

html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Wj 35:1–35\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(
  /Poniższe terminy hebrajskie tworzą osnowę teologiczną 35\. rozdziału Księgi Wyjścia[\s\S]*?<\/p>/,
  `Poniższe terminy hebrajskie tworzą osnowę teologiczną 39. rozdziału Księgi Wyjścia (efod, pektorał, onyks, pieczęć, błękitny płaszcz, granat, dzwonek, złota korona i „Świętość PANU”):</p>`
);
html = html.replace(
  /<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/,
  `<div class="flex flex-wrap gap-2">\n          ${strongChips69}\n        </div>\n      </section>\n\n      <!-- THEOLOGICAL EXEGESIS`
);

// 5.8 Egzegeza (5 części, 45 punktów)
html = html.replace(
  /Pięć części studium Wj 35:1–35 \(45 punktów analitycznych\)/g,
  `Pięć części studium ${READING} (45 punktów analitycznych)`
);

const exegesis69 = `<!-- CZĘŚĆ I -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">I</span>
            ZŁOTE NICI, EFOD I PAS — PIĘKNO POŚWIĘCONE BOGU (WJ 39:1–5)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>1. Wj 39:1:</strong> „z błękitnej tkaniny, purpury i karmazynu zrobili szaty do służby” — służba przed świętym Bogiem domaga się ładu, godności i piękna.</p>
            <p><strong>2. Wj 39:1:</strong> „jak PAN rozkazał Mojżeszowi” — pierwsza z dziesięciu pieczęci posłuszeństwa w rozdziale: liturgia i sztuka podlegają objawionemu Słowu.</p>
            <p><strong>3. Wj 39:2:</strong> Efod ze złota, błękitu, purpury, karmazynu i skręconego bisioru — ta sama królewska paleta co zasłony Przybytku okrywa osobę arcykapłana.</p>
            <p><strong>4. Wj 39:3:</strong> „Naklepali też złote blaszki i nacięli z nich nici” — czyste złoto przekute na cienkie włókna wplata Bożą chwałę w każdą nić tkaniny.</p>
            <p><strong>5. Wj 39:4:</strong> „Zrobili do niego naramienniki, aby się jeden z drugim mógł złączyć” — spięcie szaty na ramionach, miejscu siły i dźwigania odpowiedzialności.</p>
            <p><strong>6. Wj 39:5:</strong> „Także pas do efodu... z tego samego był i tak samo zrobiony” — pas jedności utrzymujący szatę w gotowości do posługi (por. Ef 6:14).</p>
            <p><strong>7. Wj 39:5:</strong> Druga formuła posłuszeństwa („jak PAN rozkazał Mojżeszowi”) potwierdza wierność wobec planu z Wj 28:8.</p>
            <p><strong>8. Wj 39:1–5:</strong> Święta estetyka bez próżności — piękno szat służy ukazaniu chwały samego PANA (Wj 28:2).</p>
          </div>
        </div>

        <!-- CZĘŚĆ II -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
            DWA ONYKSY NA RAMIONACH I DWANAŚCIE KAMIENI NA SERCU (WJ 39:6–21)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>9. Wj 39:6:</strong> „obrobili kamienie onyksu osadzone w złotych oprawkach” — szlachetny kamień wymaga oszlifowania i czystego złota oprawy.</p>
            <p><strong>10. Wj 39:6:</strong> „wyryte tak jak pieczęci bywają ryte, z imionami synów Izraela” — trwały ryt (<em>chotam</em>), niepowierzchowny i nieusuwalny.</p>
            <p><strong>11. Wj 39:7:</strong> „umieścili je na naramiennikach efodu, aby były kamieniami pamiątkowymi” — arcykapłan nosi imiona ludu na ramionach przed PANEM (3. formuła posłuszeństwa).</p>
            <p><strong>12. Wj 39:8:</strong> „Zrobili też haftowany pektorał podobnie jak efod” — siła ramion łączy się ze współczującą pamięcią serca.</p>
            <p><strong>13. Wj 39:9:</strong> „Był kwadratowy; zrobili podwójny pektorał, na piędź długości i na piędź szerokości” — równe wymiary sprawiedliwości oraz przestrzeń dla Urim i Tummim.</p>
            <p><strong>14. Wj 39:10–13:</strong> Cztery rzędy po trzy kamienie (karneol, topaz, szmaragd; karbunkuł, szafir, diament; hiacynt, agat, ametyst; beryl, onyks, jaspis) — każde pokolenie świeci własnym blaskiem.</p>
            <p><strong>15. Wj 39:14:</strong> „każdy według swego imienia, według dwunastu pokoleń” — w Bożej wspólnocie nikt nie jest bezimiennym numerem (por. Iz 49:16; Ap 21:19–20).</p>
            <p><strong>16. Wj 39:15–18:</strong> Dwa plecione łańcuszki ze szczerego złota łączą górne rogi pektorału z oprawkami na naramiennikach.</p>
            <p><strong>17. Wj 39:19–20:</strong> Złote pierścienie u dołu pektorału i po obu stronach efodu gwarantują pełną stabilność w czasie posługi.</p>
            <p><strong>18. Wj 39:21:</strong> „przywiązali pektorał... sznurem błękitnym... żeby pektorał nie odstawał od efodu” — niebiański błękit wiąże serce na stałe ze służbą pośrednika.</p>
            <p><strong>19. Wj 39:21:</strong> Czwarta formuła posłuszeństwa — jedność między pośrednikiem a ludem spoczywa na Bożym rozkazie.</p>
            <p><strong>20. Wj 39:6–21:</strong> Podwójne zabezpieczenie imion ludu: na ramionach siły i na sercu miłości.</p>
            <p><strong>21. Wj 39:14 vs Wj 32:2–4:</strong> Odkupienie talentu rzeźbiarskiego — zamiast rylca tworzącego cielca mamy rylec zapisujący imiona Bożego ludu.</p>
          </div>
        </div>

        <!-- CZĘŚĆ III -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
            BŁĘKITNY PŁASZCZ, ZŁOTE DZWONKI, GRANATY I KORONA „ŚWIĘTOŚĆ PANU” (WJ 39:22–31)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>22. Wj 39:22:</strong> „tkany płaszcz pod efod, cały z błękitnej tkaniny” — jednolity kolor nieba okrywa sługę przed Bożym majestatem.</p>
            <p><strong>23. Wj 39:23:</strong> „otwór, jak otwór w pancerzu, i obwódka dokoła brzegu, aby się nie rozdzierał” — niepodzielna całość (zapowiedź tuniki Jezusa w J 19:23).</p>
            <p><strong>24. Wj 39:24–25:</strong> Jabłka granatu z czterech świętych barw oraz dzwonki ze szczerego złota u dołu płaszcza.</p>
            <p><strong>25. Wj 39:26:</strong> „Dzwonek, a potem jabłko granatu” — harmonia świadectwa (dźwięk) i dojrzałego owocu Ducha (5. formuła posłuszeństwa).</p>
            <p><strong>26. Wj 39:27–28:</strong> Szaty, mitry i spodnie z bisioru dla Aarona i jego synów — biel czystości i skromności przed świętym Bogiem (Ap 19:8).</p>
            <p><strong>27. Wj 39:29:</strong> Haftowany pas z bisioru i królewskich barw (6. formuła posłuszeństwa).</p>
            <p><strong>28. Wj 39:30:</strong> „blaszka do świętej korony ze szczerego złota... napis jak na pieczęci: Świętość PANU” — najwyższy symbol nie głosi chwały człowieka, lecz oddanie Bogu.</p>
            <p><strong>29. Wj 39:31:</strong> „sznur z błękitnej tkaniny, aby była przywiązana na przodzie mitry” — myśli uświęcone słowem Bożym (7. formuła posłuszeństwa).</p>
            <p><strong>30. Wj 39:22–31:</strong> Spójność całego człowieka: od kroków na dole (dzwonki) po myśli na czole („Świętość PANU”).</p>
          </div>
        </div>

        <!-- CZĘŚĆ IV -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
            PRZEGLĄD PRZYBYTKU, DZIESIĘCIOKROTNE POSŁUSZEŃSTWO I BŁOGOSŁAWIEŃSTWO (WJ 39:32–43)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>31. Wj 39:32:</strong> „I tak skończyły się wszystkie prace około przybytku” — wytrwałość doprowadzona do końca (8. formuła posłuszeństwa).</p>
            <p><strong>32. Wj 39:33–34:</strong> „przynieśli ten przybytek do Mojżesza” — gotowe dzieło poddane uczciwej weryfikacji według wzoru z Synaju (Wj 25:40).</p>
            <p><strong>33. Wj 39:35–38:</strong> Kompletne wyposażenie wnętrza: Arka z przebłagalnią, stół z chlebem, świecznik z lampami, złoty ołtarz z olejkiem i kadzidłem.</p>
            <p><strong>34. Wj 39:39–41:</strong> Wyposażenie dziedzińca i szaty kapłańskie — każdy kołek i sznur ma swoje miejsce obok ołtarza i efodu.</p>
            <p><strong>35. Wj 39:42:</strong> „Według wszystkiego, co PAN rozkazał Mojżeszowi, tak synowie Izraela wykonali całą tę pracę” — 9. formuła posłuszeństwa obejmuje cały naród.</p>
            <p><strong>36. Wj 39:43:</strong> „I Mojżesz obejrzał tę całą robotę” — Bóg docenia rzetelny odbiór i uczciwą kontrolę jakości służby.</p>
            <p><strong>37. Wj 39:43:</strong> „a zrobili ją, jak PAN rozkazał; tak właśnie zrobili” — dziesiąta pieczęć wierności odpowiada dziesięciokrotnemu „I rzekł Bóg” z Rdz 1.</p>
            <p><strong>38. Wj 39:43:</strong> „I Mojżesz im błogosławił” — ukoronowaniem posłusznej pracy jest Boże błogosławieństwo (<em>barak</em>).</p>
          </div>
        </div>

        <!-- CZĘŚĆ V -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
            WYPEŁNIENIE W JEZUSIE CHRYSTUSIE I ŻYCIU KOŚCIOŁA (ST → NT)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>39. Hbr 4:14–16; Hbr 8:1–2:</strong> Jezus jest Wielkim Arcykapłanem w prawdziwym niebieskim Przybytku.</p>
            <p><strong>40. Iz 9:5; Łk 15:5:</strong> Na ramionach Chrystusa spoczywa władza i ciężar ocalonej owcy (odpowiednik onyksów z Wj 39:7).</p>
            <p><strong>41. Hbr 7:24–25; Rz 8:34:</strong> Imiona wierzących spoczywają nieusuwalnie na Jego sercu — On zawsze żyje, aby się za nami wstawiać.</p>
            <p><strong>42. J 19:23–24:</strong> Niepodzielna tunika Jezusa pod krzyżem przypomina niepękający płaszcz arcykapłana (Wj 39:23).</p>
            <p><strong>43. 1 Kor 1:30; Hbr 7:26:</strong> Chrystus stał się dla nas „Świętością PANU” — naszą sprawiedliwością i uświęceniem.</p>
            <p><strong>44. J 17:4; Flp 2:8:</strong> Syn w doskonałym posłuszeństwie wykonał całe dzieło Ojca (dziesięciokrotne posłuszeństwo z Wj 39).</p>
            <p><strong>45. Mt 25:21; Łk 24:50:</strong> Wstępujący Pan błogosławi uczniom, a na końcu czasów przyjmie wiernych słowami: „Dobrze, sługo dobry i wierny!”.</p>
          </div>
        </div>`;

html = html.replace(
  /<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/,
  `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">\n        ${exegesis69}\n        </div>\n      </section>\n\n      <!-- ── JEZUS W CENTRUM ── -->`
);

// 5.9 Jezus w Centrum
const jesus69 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Nasz Wielki Arcykapłan Noszący Nas na Ramionach i Sercu
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            <strong>1. Jezus Chrystus — Wielki Arcykapłan Królewskiej Chwały (Wj 39:1–5; Hbr 4:14–16):</strong> Złote nici wplecione w efod zapowiadają jedność Boskiej chwały i człowieczeństwa w Jedynym Pośredniku (1 Tm 2:5).
          </p>
          <p>
            <strong>2. Jezus Chrystus — Pasterz Niosący Nas na Ramionach Wszechmocy (Wj 39:6–7; Iz 9:5; Łk 15:5):</strong> Jak dwa onyksy spoczywały na naramiennikach efodu, tak nasz ciężar i bezpieczeństwo spoczywają na mocnych ramionach Zbawiciela.
          </p>
          <p>
            <strong>3. Jezus Chrystus — Orędownik Noszący Imiona Zbawionych na Sercu (Wj 39:8–21; Hbr 7:25):</strong> Dwanaście kamieni pektorału przywiązanych błękitnym sznurem zwiastuje nieustanne wstawiennictwo Chrystusa za każdym wierzącym przed Ojcem.
          </p>
          <p>
            <strong>4. Jezus Chrystus — Nasza Sprawiedliwość i „Świętość PANU” (Wj 39:27–31; 1 Kor 1:30; Ap 19:8):</strong> Biały bisior i złota korona wskazują na doskonałą świętość Chrystusa przypisaną wierzącym z łaski.
          </p>
          <p>
            <strong>5. Jezus Chrystus — Syn Całkowicie Posłuszny Woli Ojca (Wj 39:32–42; J 17:4; Hbr 10:7):</strong> Dziesięciokrotne „jak PAN rozkazał” osiąga pełnię w życiu Jezusa, który wykonał powierzone Mu dzieło do końca.
          </p>
          <p>
            <strong>6. Jezus Chrystus — Pan Błogosławiący Swojemu Kościołowi (Wj 39:43; Łk 24:50; Mt 25:21):</strong> Ten, który powiedział „Wykonało się”, posyła dziś swoje błogosławieństwo na wierną służbę swojego ludu.
          </p>
          <div class="pt-2">
            <a href="/mojabiblia?book=EXO&chapter=39" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]">
              <i class="fa-solid fa-book-open"></i>
              <span>Czytaj ${READING}</span>
            </a>
          </div>
        </div>`;

html = html.replace(
  /(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/,
  `$1${jesus69}\n      $2`
);

// 5.10 Sprawdź w Biblii (12 zestawień)
const compare69 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Sprawdź w Biblii — 12 Wersetów Porównawczych (${READING})
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 39:1–5 → Hbr 4:14–16 (Święte szaty a Wielki Arcykapłan)</strong>: Dlaczego dostęp do tronu łaski mamy dzisiaj dzięki Chrystusowi przewyższającemu ziemskie kapłaństwo?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 39:6–7 → Łk 15:4–6 (Onyksy na ramionach a zagubiona owca)</strong>: Co zmienia świadomość, że Pasterz niesie swój lud na własnych ramionach?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 39:8–14 → Ap 21:19–20 (12 kamieni a Nowe Jeruzalem)</strong>: Dlaczego Bóg na obu krańcach Biblii przedstawia swój lud jako różnorodne kamienie szlachetne?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 39:14 → Iz 49:16 (Imiona wyryte jak na pieczęci)</strong>: Jaką pewność daje Ci obietnica Boga, że wyrył imiona swoich dzieci na swoich dłoniach?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 39:21 → Rz 8:38–39 (Sznur błękitny wiążący pektorał)</strong>: Dlaczego nic nie zdoła oderwać wierzącego od miłości Bożej w Chrystusie Jezusie?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 39:23 → J 19:23–24 (Obwódka, by szata się nie rozdarła)</strong>: Co symbolizuje niepodzielna tunika Jezusa pod krzyżem?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 39:24–26 → Ga 5:22–23 (Dzwonek i granat)</strong>: Jak połączyć w życiu głośne świadectwo słowa (dzwonek) z dojrzałym owocem Ducha (granat)?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 39:27–28 → Ap 19:8 (Bisior szat kapłańskich)</strong>: Czym w Nowym Testamencie jest czysty i lśniący bisior dany Kościołowi?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 39:30–31 → Hbr 12:14; 1 P 1:15 („Świętość PANU”)</strong>: Jak pieczęć przynależności do Boga wpływa na Twoje myśli i codzienne wybory?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 39:32–42 → J 17:4 (Dziesięciokrotne posłuszeństwo)</strong>: Dlaczego Jezus mógł powiedzieć Ojcu, że wykonał dzieło powierzone Mu na ziemi?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 39:43 → Rdz 1:31; Rdz 2:3 (Oględziny i błogosławieństwo)</strong>: Jakie podobieństwo łączy zakończenie stworzenia w Księdze Rodzaju z finałem Wj 39?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 39:43 → Mt 25:21 (Pochwała wiernego sługi)</strong>: Czego potrzebujesz dziś, aby Twoje obecne obowiązki mogły usłyszeć pochwałę Pana?</div>
        </div>`;

html = html.replace(
  /(<!-- ── SPRAWDŹ W BIBLII ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-magnifying-glass"><\/i>\s*<span>Porównaj wersety we własnym Piśmie Świętym<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── PRAWDA NA DZIŚ ── -->)/,
  `$1${compare69}\n      $2`
);

// 5.11 Prawda na dziś
const truth69 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          8 Prawd z Dnia 69 — szaty arcykapłana, imiona na sercu i błogosławieństwo — co zmienia się w moim patrzeniu
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. Przed Bogiem nie jestem bezimiennym tłumem:</strong> Moje imię jest wyryte jak na pieczęci na sercu Jezusa Chrystusa.</p>
          <p>• <strong>2. Różnorodność w Kościele jest Bożym zamysłem:</strong> Dwanaście różnych kamieni w czterech rzędach tworzy jedno piękno pektorału.</p>
          <p>• <strong>3. Siła służby zawsze łączy się z miłością:</strong> Ramiona mocy (onyksy) i serce troski (pektorał) wiążą złoto i błękitny sznur.</p>
          <p>• <strong>4. Piękno pracy polega na wpleceniu Bożego złota w codzienność:</strong> Najzwyklejsze obowiązki nabierają blasku, gdy są dla PANA.</p>
          <p>• <strong>5. Słowo i owoc muszą iść razem:</strong> Złote dzwonki świadectwa brzmią czysto wtedy, gdy towarzyszą im owoce granatu miłości.</p>
          <p>• <strong>6. Celem życia jest „Świętość PANU”:</strong> Nie buduję pomnika sobie, lecz przynależę całkowicie do mojego Odkupiciela.</p>
          <p>• <strong>7. Kreatywność w Królestwie nie wyklucza posłuszeństwa:</strong> Dziesięć razy Pismo chwali budowniczych za wierność Bożemu wzorowi.</p>
          <p>• <strong>8. Praca dokończona z wiarą przynosi pokój i Boże błogosławieństwo (Wj 39:43).</strong></p>
        </div>`;

html = html.replace(
  /(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/,
  `$1${truth69}\n      $2`
);

// 5.12 Pomyśl
const questions69 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Refleksja Osobista — Spójrz w Światło Słowa (${READING})
        </h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Czy wierzysz naprawdę, że Jezus Chrystus nosi Twoje imię na swoich ramionach i na swoim sercu przed Ojcem, czy czasem wątpisz, że Bóg o Tobie pamięta (Wj 39:6–14; Hbr 7:25)?</p>
          <p>2. Kogo w tym tygodniu powinieneś świadomie „wziąć na serce” w modlitwie wstawienniczej, tak jak arcykapłan nosił pektorał?</p>
          <p>3. Czy Twoje słowa wiary (dzwonki) idą w parze z widocznym owocem charakteru i miłości (granaty) w rodzinie i pracy (Wj 39:25–26)?</p>
          <p>4. Nad jakimi obszarami Twojego dnia jeszcze brakuje pieczęci „Świętość PANU” (Wj 39:30)?</p>
          <p>5. Czy potrafisz doceniać innych wierzących jako „inne kamienie szlachetne” w jednym pektorale, bez zazdrości o ich barwę czy dar?</p>
          <p>6. Gdzie ostatnio poszedłeś na skróty zamiast wykonać powierzone Ci zadanie rzetelnie, „jak PAN rozkazał”?</p>
          <p>7. Czy w Twoim domu lub zespole częściej słychać krytykę niedociągnięć, czy mądre błogosławieństwo na zakończenie dobrej pracy, na wzór Mojżesza (Wj 39:43)?</p>
          <p>8. Który ze szczegółów z Wj 39 najbardziej zachwyca Cię dziś w osobie Jezusa Chrystusa jako naszego Arcykapłana?</p>
        </div>`;

html = html.replace(
  /(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/,
  `$1${questions69}\n      $2`
);

// 5.13 Quiz nagłówek
html = html.replace(/20 Pytań z Wj 35 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Wj 39 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Wj 35/g, `Po przeczytaniu Wj 39`);

// 5.14 Twoja decyzja
const decision69 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Noś Innych na Sercu i Pracuj pod Pieczęcią „Świętość PANU”!
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            Trzydziesty dziewiąty rozdział Księgi Wyjścia uczy nas dwóch wyzwalających prawd naraz: po pierwsze, w Chrystusie jesteśmy noszeni na ramionach Jego mocy i wyryci na Jego sercu na wieki; po drugie, każda nasza codzienna praca, słowo i służba mają służyć pod pieczęcią „Świętość PANU”, w posłuszeństwie Pismu Świętemu aż do rzetelnego ukończenia.
          </p>
          <p>
            Podejmij dziś świadomą decyzję: przestań żyć w poczuciu anonimowości albo niedbałego pośpiechu. Powierz swoje imię Wielkiemu Arcykapłanowi Jezusowi i weź na swoje serce innych ludzi w modlitwie!
          </p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">
              „Panie Jezu Chryste, mój Wielki Arcykapłanie! Dziękuję Ci, że wyryłeś moje imię na swoim sercu i niesiesz mnie na swoich ramionach przed Ojcem. Oddaję Ci dziś moją pracę, myśli i słowa pod pieczęć »Świętość PANU«. Pragnę kończyć powierzone mi zadania wiernie według Twojego Słowa i nosić w modlitwie imiona bliskich mi osób!”
            </p>
          </div>
        </div>`;

html = html.replace(
  /(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/,
  `$1${decision69}\n      $2`
);

// 5.15 Modlitwa (3 akapity wg Wytycznych GPT)
html = html.replace(/<span>Modlitwa na 4 grudnia<\/span>/g, `<span>Modlitwa na 8 grudnia</span>`);
const prayer69 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Modlitwa o Wierność, Pieczęć „Świętość PANU” i Błogosławieństwo Pracy
        </h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          <p>
            Wszechmogący Ojcze w niebie! Dziękujemy Ci za trzydziesty dziewiąty rozdział Księgi Wyjścia — za zachwycający obraz świętych szat arcykapłana, dwóch kamieni onyksu na ramionach, dwunastu klejnotów na pektorale oraz złotej korony z napisem „Świętość PANU”. Dziękujemy Ci za przykład budowniczych Izraela, którzy przynieśli ukończony Przybytek do Mojżesza i po dziesięciokrotnie potwierdzonej wierności usłyszeli błogosławieństwo.
          </p>
          <p>
            Przepraszamy Cię, Panie, za chwile niewiary, gdy czuliśmy się przez Ciebie zapomniani, oraz za pośpiech, półśrodki i działania według własnego pomysłu zamiast posłuszeństwa Twojemu Słowu. Przepraszamy, gdy nasze słowa (dzwonki) wyprzedzały dojrzały owoc naszego charakteru (granaty) i gdy zapominaliśmy błogosławić ludziom wokół nas.
          </p>
          <p>
            Panie Jezu Chryste, Ty jesteś naszym doskonałym Arcykapłanem, który zawsze żyje, aby się za nami wstawiać przed tronem łaski. Nieś nas dziś na swoich ramionach i na swoim sercu, przywiąż nas do siebie błękitnym sznurem przymierza, uświęć naszą wtorkową pracę i doprowadź każde powierzone nam dzieło do Twojego błogosławieństwa. Amen!
          </p>
        </div>`;

html = html.replace(
  /(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/,
  `$1${prayer69}\n      $2`
);

// 5.16 Zadania na dziś (7 zadań) + Orange CTA na #btn-complete-day
const tasks69 = `<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>1. Przeczytaj cały rozdział Wj 39:1–43 w przekładzie UBG i zapamiętaj werset Wj 39:43 o wierności i błogosławieństwie.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>2. Przeczytaj fragment Hbr 4:14–16 oraz Hbr 7:24–26, dziękując Jezusowi za Jego nieustanne wstawiennictwo za Tobą przed Ojcem.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>3. Wybierz trzy konkretne osoby z rodziny, zboru lub pracy i pomódl się dziś za nie imiennie („noś ich imiona na sercu” jak pektorał z Wj 39:14).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>4. Sprawdź jedno swoje niedokończone zobowiązanie lub projekt i doprowadź je dzisiaj rzetelnie do końca bez drogi na skróty (Wj 39:32, 42–43).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>5. Zrób mały rachunek serca w duchu napisu „Świętość PANU” (Wj 39:30): oddaj Bogu jedną myśl, nawyk lub rozmowę wymagającą czystości.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>6. Zadbaj dziś o równowagę „dzwonka i granatu” (Wj 39:25–26): wypowiedz dobre słowo o Bogu i podeprzyj je konkretnym czynem miłości wobec bliźniego.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>7. Rozwiąż wszystkie 20 pytań quizu z Wj 39 i oznacz Dzień 69 jako ukończony w Akademii Biblijnej.</span>
          </label>`;

html = html.replace(
  /(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/,
  `$1${tasks69}\n        $2`
);

html = html.replace(
  /<button id="btn-complete-day" onclick="completeDay65\(\)" class="[^"]+">/,
  `<button id="btn-complete-day" onclick="completeDay69()" class="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white font-extrabold text-xs uppercase tracking-wider transition shadow-lg flex items-center justify-center gap-2 min-h-[44px]">`
);

// 5.17 Zapowiedź: Jutro (Dzień 70)
const tomorrow69 = `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
        <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
          JUTRO — 9 GRUDNIA 2026
        </div>
        <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
          DZIEŃ 70 — BÓG MIESZKA WŚRÓD SWOJEGO LUDU — OBŁOK CHWAŁY PANA (FINAŁ WYJŚCIA: Wj 40:1–38)
        </h3>
        <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4 font-serif">
          Dzień 70: Jutro w wielkim finale Księgi Wyjścia zobaczymy dzień, na który czekał cały Izrael: pierwszego dnia pierwszego miesiąca Mojżesz wzniesie Przybytek, namaści święte sprzęty i kapłanów, a wtedy Obłok i Ogień Chwały PANA napełnią świątynię na całą dalszą wędrówkę ludu Bożego!
        </p>
        <div class="flex items-center gap-3 flex-wrap">
          <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
            <span>Dostępne od północy (9 grudnia 2026)</span>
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
  `<!-- ── ZAPOWIEDŹ: JUTRO ── -->\n      ${tomorrow69}`
);

// 5.18 JavaScript: QUIZ_DATA (20 pytań), DAY_KEY, completeDay69, TTS
const quizJsItems = quizItems.map(({ q, a, c }) => ({ q, a, c }));
const quizData69 = `// ── QUIZ LOGIC (20 PYTAŃ Z WJ 39:1–43) ──\n    const QUIZ_DATA = ${JSON.stringify(quizJsItems, null, 6)};`;

html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData69);
html = html.replace(
  /Doskonale! Znasz na wskroś 35\. rozdział Księgi Wyjścia!/g,
  `Doskonale! Znasz na wskroś 39. rozdział Księgi Wyjścia!`
);

html = html.replace(/kc_day65_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day65'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay65/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 65 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 65 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(
  /new SpeechSynthesisUtterance\("[^"]+"\)/,
  `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Wyjścia 39:43.")`
);
// Usuń nieistotny stary komentarz „(wzór Dnia 1)” z napisem 65 jeśli gdziekolwiek został i upewnij się co do v= skryptu udostępniania
html = html.replace(/cc-daily-course-share\.js\?v=[\w.-]+/g, 'cc-daily-course-share.js?v=20261203_svg3');
// Wyeliminuj potencjalne wzmianki o Dniu 65 lub Wj 35
html = html.replace(/Dzień 65/g, `Dzień ${DAY_NUM}`);

// Zapis 4 ścieżek Clean URLs w Akademii i Kursach dla Dnia 69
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
console.log('✅ Zapisano 4 ścieżki Clean URLs dla Dnia 69.');

// Zapis / aktualizacja paczki przedpublikacyjnej w kolejka-publikacji/kurs-codzienny/2026-12-08/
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
      zatwierdzono: existingMeta.zatwierdzono || '2026-12-07T08:35:00+01:00',
      karta: {
        tytul: `Dzień ${DAY_NUM}: PIĘKNO SŁUŻBY I DWANAŚCIE KAMIENI NA SERCU — SZATY ARCYKAPŁANA`,
        opis: 'Wykonanie efodu z naramiennikami, pektorału z dwunastoma kamieniami imion Izraela, płaszcza ze złotymi dzwonkami oraz korony „Świętość PANU”; przegląd dzieła i błogosławieństwo Mojżesza (Wj 39:1–43)',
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
