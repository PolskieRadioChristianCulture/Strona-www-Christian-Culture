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
const DAY_NUM = 65;
const DATE_STR = '2026-12-04';
const DATE_FORMATTED = '4 GRUDNIA 2026 R. (PIĄTEK)';
const DATE_SHORT_UPPER = '4 GRUDNIA 2026 • PIĄTEK';
const BOOK = 'KSIĘGA WYJŚCIA';
const READING = 'Wj 35:1–35';
const TITLE = 'SZABAT I DOBROWOLNE DARY OCHOTNEGO SERCA NA PRZYBYTEK PANA';
const SUBTITLE =
  'Po odnowieniu przymierza Mojżesz zwołuje całe zgromadzenie Izraela, przypomina święty odpoczynek szabatu i wzywa każdego, „kto jest ochotnego serca”, do przyniesienia dobrowolnych darów na Przybytek; mężczyźni i kobiety hojnie składają skarby i pracę swych rąk, a Bóg napełnia Duchem Bożym Besalela i Oholiaba (Wj 35:1–35)';

const EXO35_PATH = path.join(REPO, 'data/bible/ubg-2025/EXO-035.json');
const exo35Data = JSON.parse(fs.readFileSync(EXO35_PATH, 'utf8'));
const verses = exo35Data.verses;
if (verses.length !== 35) {
  throw new Error(`EXO-035: oczekiwano 35 wersetów, znaleziono ${verses.length}`);
}

const vt = (n) => verses.find((v) => v.number === n).text.trim();

const MEMORY_VERSE_QUOTE = vt(29);
const MEMORY_REF = 'Księga Wyjścia 35:29 (UBG)';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;

const THEME =
  'Trzydziesty piąty rozdział Księgi Wyjścia ukazuje bezpośredni owoc pojednania z Bogiem: odnowiony naród przechodzi od przestrogi szabatu do radosnej, dobrowolnej hojności. Zanim ruszy budowa Przybytku, Mojżesz przypomina całemu zgromadzeniu święty odpoczynek siódmego dnia — nawet wielkie dzieło dla Boga nie może zastąpić odpoczynku w samym Bogu (Wj 35:1–3). Następnie Bóg nie narzuca przymusowego podatku, lecz zaprasza każdego, „kto jest ochotnego serca”, aby przyniósł złoto, srebro, miedź, drogocenne tkaniny, drewno akacjowe, oliwę, wonności i kamienie szlachetne oraz włączył się w służbę zdolnościami swych rąk (Wj 35:4–19). Odpowiedź ludu jest natychmiastowa i powszechna: przychodzą mężczyźni, kobiety, utalentowane prządki i przełożeni — każdy, kogo pobudziło serce i w kim duch był ochoczy (Wj 35:20–29). Na koniec Mojżesz ogłasza powołanie Besalela i Oholiaba, których PAN napełnił Duchem Bożym, mądrością, rozumem i umiejętnością oraz zdolnością nauczania innych (Wj 35:30–35). W Chrystusie to wszystko zbiega się w pełni: On jest naszym prawdziwym Szabatem (Mt 11:28–30), żywym Przybytkiem Boga wśród ludzi (J 1:14), dawcą Ducha rozdzielającego charyzmaty dla wspólnego dobra (1 Kor 12:4–7) oraz wzorem radosnej ofiarności (2 Kor 9:7).';

const IMG_FILENAME = 'kc_day_65_szabat_dary_ochotnego_serca.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION =
  'Ilustracja biblijna Christian Culture Academy (2026) — Izraelici z ochotnym sercem przynoszą dobrowolne dary na budowę Przybytku PANA u stóp góry Synaj. Wj 35:1–35';
const QUEUE_DIR = path.join(REPO, `kolejka-publikacji/kurs-codzienny/${DATE_STR}`);

const repoImgPath = path.join(REPO, IMG_REL_PATH);
if (!fs.existsSync(repoImgPath)) {
  throw new Error(`Brak grafiki Dnia 65: ${repoImgPath}`);
}

function buildVersesParagraphsHtml() {
  const sections = [
    {
      heading:
        'KSIĘGA WYJŚCIA 35:1–3 — Szabat świętym odpoczynkiem dla PANA przed rozpoczęciem budowy',
      from: 1,
      to: 3,
      extraClass: 'mb-4 pb-2 border-b border-brand-border/40',
    },
    {
      heading:
        'KSIĘGA WYJŚCIA 35:4–19 — Wezwanie do dobrowolnych darów na Przybytek i spis świętych sprzętów',
      from: 4,
      to: 19,
      extraClass: 'my-6 pt-4 pb-2 border-b border-brand-border/40',
    },
    {
      heading:
        'KSIĘGA WYJŚCIA 35:20–29 — Hojna odpowiedź mężczyzn, kobiet i przełożonych o ochotnym sercu',
      from: 20,
      to: 29,
      extraClass: 'my-6 pt-4 pb-2 border-b border-brand-border/40',
    },
    {
      heading:
        'KSIĘGA WYJŚCIA 35:30–35 — Powołanie i napełnienie Duchem Bożym Besalela oraz Oholiaba',
      from: 30,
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
            `<p><span class="verse-num">35:${v.number}</span> ${v.text}</p>`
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
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Sześćdziesiąty Piąty

**Czy wiesz, że Bóg nigdy nie żebrze o przymusową ofiarę, lecz najpierw daje człowiekowi swój odpoczynek i przebaczenie, a potem budzi w nim ochotne serce do budowania Jego królestwa?**

Zatrzymaj się w ten piątkowy poranek, czwartego grudnia dwa tysiące dwudziestego szóstego roku. Pomyśl przez chwilę o tym, jak często traktujemy służbę Bogu i codzienne obowiązki jak ciężki ciężar do odhaczenia, jakby wszystko zależało wyłącznie od naszego pośpiechu. Tymczasem kiedy serce doświadczyło Bożego miłosierdzia, pojawia się zupełnie inna motywacja — wdzięczna gotowość bez przymusu. Tato, dlaczego tak często zaczynamy działać w napięciu, zamiast najpierw odpocząć w Twojej łasce i służyć z wolnego, ochoczego serca?

W trzydziestym piątym rozdziale Księgi Wyjścia Mojżesz zwołuje całe zgromadzenie synów Izraela tuż po odnowieniu przymierza. Zanim padnie jakiekolwiek słowo o zbieraniu materiałów na Przybytek, Mojżesz przypomina przykazanie o szabacie: przez sześć dni ma być wykonywana praca, ale siódmy dzień będzie świętym odpoczynkiem dla Pana. Dopiero po tym fundamencie wybrzmiewa wezwanie do hojności: każdy, kto jest ochotnego serca, niech przyniesie Panu dar — złoto, srebro i miedź, błękitną tkaninę, purpurę, karmazyn, bisior i kozią sierść, skóry baranie, drewno akacjowe, oliwę, wonności oraz kamienie szlachetne, a wszyscy uzdolnieni niech przyjdą do pracy. Wtedy dzieje się coś poruszającego: całe zgromadzenie wychodzi i wraca z darami; przychodzą mężczyźni i kobiety, których pobudziło serce, przynoszą swoją biżuterię zamiast oddawać ją bałwanom, uzdolnione kobiety przędą z radością, a przełożeni znoszą kosztowne kamienie. Na koniec Mojżesz przedstawia Besalela i Oholiaba, których Pan powołał po imieniu i napełnił Duchem Bożym, mądrością, rozumem i umiejętnością, wkładając w ich serca także zdolność nauczania innych.

Psychologia zdrowego zaangażowania i dojrzałej hojności potwierdza, że prawdziwa kreatywność i trwałe oddanie nie rodzą się z lęku ani presji, lecz z poczucia bezpieczeństwa, wolności oraz sensu wspólnego dzieła.

Prawda Królestwa uderza z wyzwalającą mocą: w Jezusie Chrystusie otrzymaliśmy jednocześnie nasz prawdziwy Szabat, nasz żywy Przybytek i Ducha, który uzdalnia do służby! To Chrystus zaprosił zmęczonych i obciążonych, aby w Nim znaleźli odpoczynek dla dusz, a oddając za nas swoje życie jako najcenniejszy dar, otworzył nasze serca na radosne dzielenie się tym, co od Niego otrzymaliśmy. Bóg miłuje radosnego dawcę i każdego wierzącego obdarza darami Ducha Świętego, abyśmy wspólnie budowali żywą świątynię Jego obecności.

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Wszyscy synowie Izraela przynosili PANU dobrowolną ofiarę, każdy mężczyzna i każda kobieta, w których było serce ochocze do składania ofiar na każde dzieło, które PAN przez Mojżesza rozkazał wykonać.” (Księga Wyjścia, rozdział trzydziesty piąty, werset dwudziesty dziewiąty, UBG)

Zadanie Taktyczne:
Na swoim piątkowym posterunku zanim rzucisz się w wir obowiązków i projektów, zaplanuj świadomie odpoczynek nadchodzącego dnia Pańskiego, uznając, że to Bóg utrzymuje Twój dom. Następnie spójrz na swoje dary, czas, zasoby i umiejętności rzemieślnicze czy zawodowe i zapytaj Pana Jezusa z ochotnym sercem, co dziś możesz ofiarować dla dobra Kościoła i drugiego człowieka bez narzekania i przymusu.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Ojcze w niebie, dziękuję Ci za trzydziesty piąty rozdział Księgi Wyjścia — za przypomnienie świętego odpoczynku szabatu oraz za piękny obraz ludu, który po upadku ze złotym cielcem przynosił dobrowolne dary z ochotnego serca. Przepraszam Cię za chwile, w których służyłem Ci z poczucia obowiązku bez miłości albo zatrzymywałem dla siebie czas, talenty i środki, które powierzyłeś mi ku Twojej chwale. Panie Jezu Chryste, Ty jesteś moim pokojem i prawdziwym Przybytkiem Boga; napełnij mnie swoim Duchem, mądrością i ochoczym sercem w ten piątek, abym mądrze pracował, wiernie odpoczywał i dzielił się z radością. Tobie chwała na wieki. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Zbuduj dziś swoje życie według wiernego wzoru Pisma Świętego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się światłem Ewangelii z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech Pan zastępów obdarzy Cię dziś w ten piątek pokojem swego odpoczynku i radością ochotnego serca; niech napełni Twoje dłonie mądrością swego Ducha, pobłogosławi Twojej pracy i sprawi, że całe Twoje życie stanie się wdzięcznym darem dla Jezusa Chrystusa. Dobrego dnia! Podaj dalej.`;

if (/[0-9]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARD_PRODUKCYJNY: Wersja 1 TTS zawiera cyfry arabskie!');
}
if (/\b[IVXLCDM]+\b/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARD_PRODUKCYJNY: Wersja 1 TTS zawiera cyfry rzymskie!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 65 (4 grudnia 2026 r., Piątek)
📖 Księga Wyjścia 35:1–35: Szabat i Dobrowolne Dary Ochotnego Serca na Przybytek PANA

Czy wiesz, dlaczego Bóg nakazał Izraelowi święty odpoczynek szabatu tuż przed zbiórką na budowę Przybytku i skąd wzięła się tak niezwykła hojność ludu po grzechu złotego cielca?

W 65. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) otwieramy 35. rozdział Księgi Wyjścia (Wj 35:1–35: https://polskieradio.cc/mojabiblia?book=EXO&chapter=35). Zaraz po odnowieniu przymierza Mojżesz zwołuje całe zgromadzenie i na samym początku przypomina nakaz szabatu — nawet budowa domu Bożego nie znosi świętego odpoczynku dla PANA (Wj 35:1–3). Potem zaprasza każdego, „kto jest ochotnego serca”, do złożenia dobrowolnego daru na Przybytek i do pracy rąk przy świętych sprzętach (Wj 35:4–19). Lud odpowiada w sposób poruszający: mężczyźni i kobiety przynoszą złotą biżuterię, srebro, miedź, drogocenne tkaniny, przędą nici i kozią sierść, a przełożeni składają kamienie szlachetne i wonności (Wj 35:20–29). Na zakończenie PAN powołuje po imieniu Besalela i Oholiaba, napełniając ich Duchem Bożym, mądrością, rozumem i zdolnością nauczania innych (Wj 35:30–35). Wybieraj dzisiaj świadomie: wejdź w odpoczynek Chrystusa i ofiaruj Bogu swoje serce, czas i zdolności z radosną gotowością (Mt 11:28; 2 Kor 9:7)!

Jezus mówi dziś do Ciebie:
• „Wszyscy synowie Izraela przynosili PANU dobrowolną ofiarę, każdy mężczyzna i każda kobieta, w których było serce ochocze do składania ofiar na każde dzieło, które PAN przez Mojżesza rozkazał wykonać.” (Wj 35:29, UBG)
• „Każdy tak, jak sobie postanowił w sercu, niech daje, nie z żalem albo z przymusu; radosnego bowiem dawcę Bóg miłuje.” (2 Kor 9:7, UBG)

Zadanie Taktyczne:
• Czytaj: Wj 35:1–35 oraz Mt 11:28–30 i 2 Kor 9:6–11.
• Wierz: Bóg najpierw daje nam odpoczynek i przebaczenie w Chrystusie, a potem przez Ducha Świętego uzdalnia nasze ręce i budzi ochotne serce do służby.
• Działaj: Zaplanuj swój cotygodniowy odpoczynek w Bogu i poświęć dziś konkretny dar swojego czasu, talentu lub zasobów na budowanie Kościoła i wsparcie potrzebujących.

Studiuj pełny tekst UBG, 9 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-65

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 65 (Wj 35:29): „Wszyscy synowie Izraela przynosili PANU dobrowolną ofiarę... w których było serce ochocze”. Radosnego dawcę Bóg miłuje (2 Kor 9:7)! polskieradio.cc/akademia/kurscodzienny/dzien-65`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi monumentalna scena o poranku u stóp góry Synaj: przed namiotem spotkania Mojżesz przyjmuje z wdzięcznością dobrowolne dary od mężczyzn i kobiet Izraela — złote naczynia, purpurowe i błękitne tkaniny, drewno akacjowe, dzbany oliwy — a obok Besalel i Oholiab kreślą plany Przybytku. Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 65: SZABAT I DOBROWOLNE DARY OCHOTNEGO SERCA NA PRZYBYTEK PANA (WJ 35:1–35)”.

[INTRO: OD ODNOWIONEGO PRZYMIERZA DO OCHOTNEGO SERCA]
Noemi: Dzień dobry w piątkowy poranek! Witamy serdecznie wszystkich widzów Christian Culture TV w sześćdziesiątym piątym dniu naszego kursu „Z Biblią za Pan Brat”! Wczoraj w trzydziestym czwartym rozdziale Księgi Wyjścia Bóg odnowił przymierze i ogłosił swoje imię pełne miłosierdzia i prawdy. Dziś w trzydziestym piątym rozdziale widzimy natychmiastowy owoc tej łaski!
Sara: Witaj Noemi, witamy każdego z Was! Jest w tym rozdziale niezwykła kolejność: zanim Mojżesz zaprosi lud do składania darów na budowę Przybytku, w pierwszych trzech wersetach przypomina przykazanie o szabacie — świętym odpoczynku siódmego dnia! Nawet budowanie świątyni dla Boga nie może wyprzeć samego Boga i odpoczynku w Nim!

[ANALIZA PROBLEMOWA: DOBROWOLNE DARY I DUCH BOŻY W RZEMIOSŁACH]
Noemi: A potem pojawia się zdanie, które definiuje biblijną hojność: „Złóżcie PANU dar od siebie: każdy, kto jest ochotnego serca, niech przyniesie PANU dar”. Nie ma przymusu, nie ma podatku — Bóg porusza ludzkie serca! I spójrzmy na piękną przemianę: jeszcze niedawno w obozie oddano złote kolczyki na bałwana, a teraz mężczyźni i kobiety z ochotnego serca przynoszą swoje bransoletki, kolczyki, pierścienie i naszyjniki dla PANA!
Sara: Co więcej, w budowie Przybytku uczestniczy dosłownie każdy: przełożeni przynoszą kamienie onyksu i wonności, uzdolnione kobiety przędą swymi rękami błękitną tkaninę, purpurę, karmazyn, bisior i kozią sierść, a wszyscy przynoszą to, co mają w sercu ochoczym!
Noemi: I nie chodzi tylko o przedmioty, ale też o ludzkie powołanie i talenty! Mojżesz ogłasza, że PAN powołał po imieniu Besalela i Oholiaba i napełnił ich Duchem Bożym, mądrością, rozumem i umiejętnością — oraz włożył im w serce zdolność, by mogli uczyć innych! To pierwszy raz w Biblii, gdy Duch Boży jest tak mocno powiązany ze sztuką, rzemiosłem i pracą rąk!

[SŁOWO ROZKAZU: CHRYSTUS NASZYM SZABATEM I RADOŚĆ DAWANIA]
Sara: I dokładnie to samo objawia nam Nowy Testament! Pan Jezus mówi: „Przyjdźcie do mnie wszyscy, którzy jesteście spracowani i obciążeni, a ja wam dam odpoczynek” — On jest naszym prawdziwym Szabatem i prawdziwym Przybytkiem, w którym zamieszkała pełnia Bóstwa!
Noemi: A apostoł Paweł w Drugim Liście do Koryntian przypomina zasadę z Księgi Wyjścia trzydziestej piątej: „Każdy tak, jak sobie postanowił w sercu, niech daje, nie z żalem albo z przymusu; radosnego bowiem dawcę Bóg miłuje”. Zaś w Pierwszym Liście do Koryntian czytamy, że ten sam Duch Boży, który napełnił Besalela, dziś udziela każdemu wierzącemu darów dla wspólnego dobra Kościoła!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jak przeżyć trzydziesty piąty rozdział Księgi Wyjścia w ten piątek?
• Czytaj: trzydziesty piąty rozdział Księgi Wyjścia oraz dziewiąty rozdział Drugiego Listu do Koryntian.
• Wierz: prawdziwa służba wypływa z odpoczynku w łasce Chrystusa i z ochotnego serca, a Bóg uzdalnia Cię swoim Duchem do zadań, do których Cię powołał.
• Działaj: zadbaj o swój cotygodniowy dzień odpoczynku w Bogu oraz złóż dziś konkretny, radosny dar z Twojego czasu, talentu lub zasobów na dzieło Ewangelii i wsparcie bliźnich!

[MANIFEST: MODLITWA BOJOWA]
Sara: Pomódlmy się razem! Ojcze Niebieski, dziękujemy Ci za trzydziesty piąty rozdział Księgi Wyjścia — za dar świętego odpoczynku, za powołanie Besalela i Oholiaba oraz za przykład całego ludu, który z ochoczym sercem przynosił dary dla Twojego Przybytku.
Noemi: Panie Jezu Chryste, Ty jesteś naszym pokojem i odpoczynkiem! Uwolnij nasze serca od przymusu i lęku, napełnij nas swoim Duchem, mądrością i chęcią uczenia innych, i naucz nas dawać z radością na Twoją chwałę. W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech pokój Szabatu i radość ochotnego serca prowadzą Cię przez cały ten piątek!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! Do zobaczenia jutro w trzydziestym szóstym rozdziale Księgi Wyjścia!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: SZABAT, OCHOTNE SERCE I DUCH BOŻY W SŁUŻBIE — TEOLOGIA KSIĘGI WYJŚCIA 35
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 4 grudnia 2026 r.

Po kryzysie złotego cielca (Wj 32) oraz uroczystym odnowieniu przymierza na górze Synaj (Wj 34) trzydziesty piąty rozdział Księgi Wyjścia (Wj 35:1–35) otwiera fazę wykonawczą budowy Przybytku. Tekst ten nie jest jedynie technicznym protokołem zbiórki materiałów, lecz głębokim wykładem biblijnej teologii odpoczynku, dobrowolnej ofiarności i charyzmatycznego uzdolnienia do pracy przez Ducha Bożego.

1. Najpierw Szabat, potem budowanie świątyni (Wj 35:1–3)
> „Przez sześć dni będzie wykonywana praca, ale siódmy dzień będzie dla was świętem, szabatem odpoczynku dla PANA. Kto w nim wykona pracę, poniesie śmierć.” — Księga Wyjścia 35:2 (UBG)

Zestawienie przykazania o szabacie (*szabbat*, שַׁבָּת, Strong H7676; *szabbaton*, שַׁבָּתוֹן, Strong H7677) bezpośrednio przed apelem o budowę Przybytku niesie przejrzyste przesłanie: nawet najświętszy projekt religijny nie unieważnia rytmu odpoczynku ustanowionego przez Stwórcę. Zakaz rozniecania ognia w mieszkaniach w dzień szabatu (Wj 35:3) podkreśla całkowite wyciszenie codziennej aktywności gospodarczej i przygotowawczej. Człowiek nie buduje Bożego domu o własnych siłach w gorączce bez wytchnienia — punktem wyjścia wszelkiej służby jest uznanie suwerenności Boga nad czasem.

2. Ekonomia „ochotnego serca” i udział całej wspólnoty (Wj 35:4–29)
> „Wszyscy synowie Izraela przynosili PANU dobrowolną ofiarę, każdy mężczyzna i każda kobieta, w których było serce ochocze do składania ofiar na każde dzieło, które PAN przez Mojżesza rozkazał wykonać.” — Księga Wyjścia 35:29 (UBG)

Apel Mojżesza opiera się na dobrowolnym darze wznoszonym (*terumah*, תְּרוּמָה, Strong H8641) składanym przez każdego, kto jest „ochotnego serca” (*nedib libbo*, od *nadib*, נָדִיב, Strong H5081 oraz *leb*, לֵב, Strong H3820). Pismo kilkakrotnie akcentuje wewnętrzną wolność dawców: przychodzą mężczyźni i kobiety, których „serce pobudziło” i w których „duch (*ruach*, רוּחַ, Strong H7307) był ochoczy” (Wj 35:21), składając dobrowolną ofiarę (*nedabah*, נְדָבָה, Strong H5071; Wj 35:29). Uderzający jest kontrast z rozdziałem 32: tam złą hojnością oddano złote kolczyki na bałwana (Wj 32:2–4), tutaj oczyszczony lud przynosi bransoletki, kolczyki, pierścienie i naszyjniki dla PANA (Wj 35:22), kobiety przędą nici z bisioru, błękitu, purpury, karmazynu i koziej sierści (Wj 35:25–26), a przełożeni dostarczają kosztowne kamienie, wonności i oliwę (Wj 35:27–28).

3. Duch Boży, mądrość rzemiosła i przekazywanie wiedzy (Wj 35:30–35)
> „I napełnił go Duchem Bożym, mądrością, rozumem i umiejętnością we wszelkim rzemiośle;” — Księga Wyjścia 35:31 (UBG)

Ostatnia sekcja rozdziału podnosi ludzką pracę twórczą do rangi duchowej służby. PAN powołuje po imieniu Besalela z pokolenia Judy oraz Oholiaba z pokolenia Dana i napełnia ich Duchem Bożym (*ruach Elohim*), mądrością (*chokhmah*, חָכְמָה, Strong H2451), rozumem (*tebunah*, תְּבוּנָה, Strong H8394) i wiedzą rzemieślniczą w obróbce metali, kamienia, drewna, hafcie i tkactwie (Wj 35:30–35). Co więcej, Bóg włożył w ich serca zdolność nauczania innych (Wj 35:34) — Boże obdarowanie nie buduje egoizmu mistrza, lecz pomnaża kompetencje całej wspólnoty.

4. Perspektywa Chrystocentryczna: Chrystus naszym Szabatem, Przybytkiem i Dawcą Darów
Nowy Testament w pełni rozwija wątki Księgi Wyjścia 35. Jezus Chrystus ogłasza się Panem Szabatu i zaprasza strudzonych do prawdziwego odpoczynku w Nim (Mt 11:28–30; Mt 12:8; Hbr 4:9–10). Jako Słowo, które stało się ciałem i „zamieszkało [dosł. rozbiło namiot/przybytek] wśród nas” (J 1:14), jest On prawdziwym Przybytkiem spotkania Boga z człowiekiem. Zasada „ochotnego serca” znajduje swoje apostolskie echo w słowach Pawła: „radosnego bowiem dawcę Bóg miłuje” (2 Kor 9:7), zaś napełnienie Duchem Bożym Besalela i Oholiaba zapowiada bogactwo charyzmatów rozdzielanych przez Ducha Świętego w Kościele dla wspólnego pożytku (1 Kor 12:4–7; 1 P 4:10).

📌 PODSUMOWANIE REDAKCYJNE CCN:
Księga Wyjścia 35:1–35 pokazuje zdrowy porządek życia wiary: najpierw odpoczynek w Bożej łasce, potem radosna, dobrowolna hojność każdego członka wspólnoty, a w centrum służby — Duch Boży uzdalniający ludzi do mądrego budowania i nauczania innych.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

// ── 2. QUIZ: 20 PYTAŃ Z WJ 35:1–35 (100% ZGODNE Z UBG-2025) ──
const quizItems = [
  {
    q: '1. Kogo zebrał Mojżesz na początku trzydziestego piątego rozdziału Księgi Wyjścia (Wj 35:1)?',
    a: [
      'Wyłącznie dwunastu książąt pokoleń',
      'Całe zgromadzenie synów Izraela',
      'Siedemdziesięciu starszych na górze',
      'Jedynie kapłanów i lewitów',
    ],
    c: 1,
    note: 'Wj 35:1: „Potem Mojżesz zebrał całe zgromadzenie synów Izraela i mówił do nich: Oto są słowa, które PAN rozkazał, abyście je wypełnili.”',
  },
  {
    q: '2. Co Mojżesz przypomniał jako pierwsze przykazanie dla zgromadzenia w Wj 35:2?',
    a: [
      'Nakaz postu przez czterdzieści dni',
      'Nakaz budowy ołtarza z kamieni polnych',
      'Nakaz pracy przez sześć dni i świętego szabatu odpoczynku dla PANA w siódmym dniu',
      'Nakaz wyruszenia w drogę do Kanaanu',
    ],
    c: 2,
    note: 'Wj 35:2: „Przez sześć dni będzie wykonywana praca, ale siódmy dzień będzie dla was świętem, szabatem odpoczynku dla PANA.”',
  },
  {
    q: '3. Czego konkretnie zabrania Wj 35:3 w dzień szabatu w mieszkaniach Izraelitów?',
    a: [
      'Rozniecania ognia w żadnym z mieszkań',
      'Śpiewania psalmów dziękczynnych',
      'Czytania Prawa przed rodziną',
      'Picie wody ze źródeł pustyni',
    ],
    c: 0,
    note: 'Wj 35:3: „Nie rozniecicie ognia w żadnym z waszych mieszkań w dzień szabatu.”',
  },
  {
    q: '4. Kto według Wj 35:5 miał przynieść PANU dar na budowę Przybytku?',
    a: [
      'Wyłącznie najbogatsi kupcy w obozie',
      'Każdy, kto musiał zapłacić karę za grzech',
      'Jedynie mężczyźni powyżej dwudziestego roku życia',
      'Każdy, kto jest ochotnego serca',
    ],
    c: 3,
    note: 'Wj 35:5: „Złóżcie PANU dar od siebie: każdy, kto jest ochotnego serca, niech przyniesie PANU dar: złoto, srebro i miedź;”.',
  },
  {
    q: '5. Jakie trzy metale wymienione są w pierwszym wersecie listy darów (Wj 35:5)?',
    a: [
      'Złoto, srebro i miedź',
      'Żelazo, ołów i cynę',
      'Złoto, platynę i mosiądz',
      'Srebro, brąz i żelazo',
    ],
    c: 0,
    note: 'Wj 35:5: „niech przyniesie PANU dar: złoto, srebro i miedź;”.',
  },
  {
    q: '6. Jakie barwy i materiały tkackie wymieniono w Wj 35:6?',
    a: [
      'Zieleń, czerń, jedwab i len',
      'Błękitną tkaninę, purpurę, karmazyn, bisior i kozią sierść',
      'Białą wełnę i surową bawełnę',
      'Tylko lniane płótno z Egiptu',
    ],
    c: 1,
    note: 'Wj 35:6: „Błękitną tkaninę, purpurę, karmazyn, bisior i kozią sierść;”.',
  },
  {
    q: '7. Jakie drewno należało przynieść na konstrukcję Przybytku według Wj 35:7?',
    a: [
      'Drewno cedrowe z Libanu',
      'Drewno oliwne',
      'Drewno akacjowe',
      'Drewno cyprysowe',
    ],
    c: 2,
    note: 'Wj 35:7: „I skóry baranie farbowane na czerwono i skóry borsucze, i drewno akacjowe;”.',
  },
  {
    q: '8. Do czego według Wj 35:8 potrzebna była oliwa oraz wonności?',
    a: [
      'Do codziennego gotowania manny',
      'Do konserwowania skór na dachu namiotu',
      'Na sprzedaż wędrownym karawanom',
      'Oliwa do oświetlenia, a wonności na olejek do namaszczania i na wonne kadzidło',
    ],
    c: 3,
    note: 'Wj 35:8: „Oliwę do oświetlenia, wonności na olejek do namaszczania i na wonne kadzidło;”.',
  },
  {
    q: '9. Do czego służyły kamienie onyksu i inne szlachetne kamienie wymienione w Wj 35:9?',
    a: [
      'Do osadzenia efodu i pektorału',
      'Do ułożenia fundamentów ołtarza całopalenia',
      'Do wyrobu świecznika siedmioramiennego',
      'Do ozdobienia kół wozów lewickich',
    ],
    c: 0,
    note: 'Wj 35:9: „Kamienie onyksu i kamienie do osadzenia efodu i pektorału.”',
  },
  {
    q: '10. Kto według Wj 35:10 miał przyjść i wykonywać prace przy Przybytku?',
    a: [
      'Wyłącznie cudzoziemcy najęci w Egipcie',
      'Wszyscy spośród Izraelitów, którzy są uzdolnieni',
      'Tylko synowie Aarona',
      'Jedynie starszyzna pokolenia Lewiego',
    ],
    c: 1,
    note: 'Wj 35:10: „A wszyscy spośród was, którzy są uzdolnieni, przyjdą i będą robić wszystko, co PAN rozkazał:”.',
  },
  {
    q: '11. Jakie główne sprzęty wymienione są w Wj 35:12–15 jako część Przybytku?',
    a: [
      'Wyłącznie kadzielnice z brązu',
      'Jedynie dwanaście kolumn kamiennych',
      'Arka z przebłagalnią i zasłoną, stół chlebów pokładnych, świecznik oraz ołtarz kadzenia',
      'Tron królewski i rydwany bojowe',
    ],
    c: 2,
    note: 'Wj 35:12–15 wymienia kolejno Arkę z przebłagalnią i zasłoną, stół i chleby pokładne, świecznik do oświetlenia oraz ołtarz kadzenia.',
  },
  {
    q: '12. Dla kogo przeznaczone były święte szaty wymienione w Wj 35:19?',
    a: [
      'Dla wszystkich wojowników obozu',
      'Dla sędziów miejskich',
      'Dla starszych siedemdziesięciu mężów',
      'Dla kapłana Aarona i jego synów do sprawowania urzędu kapłańskiego',
    ],
    c: 3,
    note: 'Wj 35:19: „Szaty służebne do usługiwania w Miejscu Świętym, święte szaty kapłana Aarona i szaty dla jego synów, do sprawowania urzędu kapłańskiego.”',
  },
  {
    q: '13. Jaka była reakcja ludu, gdy po wysłuchaniu Mojżesza wrócił z darami (Wj 35:21)?',
    a: [
      'Przyszedł każdy, kogo serce pobudziło, i każdy, w którym duch był ochoczy',
      'Lud prosił o odroczenie zbiórki o rok',
      'Przyszła tylko połowa pokolenia Judy',
      'Izraelici zbuntowali się przeciwko kosztom budowy',
    ],
    c: 0,
    note: 'Wj 35:21: „I przyszedł każdy, kogo serce pobudziło, i każdy, w którym duch był ochoczy; i przynieśli PANU dar do wykonania Namiotu Zgromadzenia”.',
  },
  {
    q: '14. Jakie złote przedmioty przynosili mężczyźni i kobiety o ochotnym sercu (Wj 35:22)?',
    a: [
      'Wyłącznie złote monety egipskie',
      'Bransoletki, kolczyki, pierścienie, naszyjniki i wszelkie złote przedmioty',
      'Złote miecze i tarcze',
      'Tylko korony królewskie',
    ],
    c: 1,
    note: 'Wj 35:22: „przynosili bransoletki, kolczyki, pierścienie, naszyjniki i wszelkie złote przedmioty i każdy przynosił PANU ofiarę ze złota.”',
  },
  {
    q: '15. W jaki szczególny sposób uzdolnione kobiety wzięły udział w przygotowaniu tkanin (Wj 35:25–26)?',
    a: [
      'Malowały obrazy na deskach akacjowych',
      'Wyrabiały gwoździe miedziane',
      'Przędły swymi rękami błękitną tkaninę, purpurę, karmazyn, bisior oraz kozią sierść',
      'Pilnowały stad owiec w czasie budowy',
    ],
    c: 2,
    note: 'Wj 35:25–26: „I wszystkie uzdolnione kobiety przędły swymi rękami i przynosiły to, co naprzędły... A wszystkie kobiety, których serca były obdarzone zdolnością, przędły kozią sierść.”',
  },
  {
    q: '16. Co przynieśli przełożeni Izraela na budowę Przybytku i szat kapłańskich (Wj 35:27–28)?',
    a: [
      'Wyłącznie drewno akacjowe i sznury',
      'Tylko owce i woły na pokarm dla robotników',
      'Zboże i wino z oaz synaju',
      'Kamienie onyksu, kamienie do osadzenia efodu i pektorału, a także wonności i oliwę',
    ],
    c: 3,
    note: 'Wj 35:27–28: „Przełożeni zaś przynosili kamienie onyksu i kamienie do osadzenia efodu i pektorału; Także wonności i oliwę do świecenia i na olejek do namaszczania, i na wonne kadzidła.”',
  },
  {
    q: '17. Jak Wj 35:29 podsumowuje postawę całego ludu wobec składania darów?',
    a: [
      'Wszyscy synowie Izraela przynosili PANU dobrowolną ofiarę — każdy mężczyzna i każda kobieta o sercu ochoczym',
      'Każdy płacił wyznaczony podatek w srebrze pod karą wygnania',
      'Ofiary złożyli wyłącznie przywódcy dziesięciu pokoleń',
      'Zbiórkę przerwano z powodu braku materiałów',
    ],
    c: 0,
    note: 'Wj 35:29: „Wszyscy synowie Izraela przynosili PANU dobrowolną ofiarę, każdy mężczyzna i każda kobieta, w których było serce ochocze do składania ofiar na każde dzieło, które PAN przez Mojżesza rozkazał wykonać.”',
  },
  {
    q: '18. Kogo PAN powołał po imieniu jako głównego mistrza z pokolenia Judy (Wj 35:30)?',
    a: [
      'Kaleb, syn Jefunnego',
      'Besalel, syn Uriego, syna Chura',
      'Jozue, syn Nuna',
      'Eleazar, syn Aarona',
    ],
    c: 1,
    note: 'Wj 35:30: „Oto PAN powołał po imieniu Besalela, syna Uriego, syna Chura, z pokolenia Judy;”.',
  },
  {
    q: '19. Czym Bóg napełnił Besalela według Wj 35:31?',
    a: [
      'Odważył mu tysiąc talentów złota',
      'Podarował mu księgi uczonych egipskich',
      'Napełnił go Duchem Bożym, mądrością, rozumem i umiejętnością we wszelkim rzemiośle',
      'Nadał mu urząd najwyższego kapłana',
    ],
    c: 2,
    note: 'Wj 35:31: „I napełnił go Duchem Bożym, mądrością, rozumem i umiejętnością we wszelkim rzemiośle;”.',
  },
  {
    q: '20. Kto był współpracownikiem Besalela i jaką szczególną zdolność Bóg włożył w ich serca w Wj 35:34?',
    a: [
      'Ithamar z pokolenia Lewiego — zdolność gry na trąbach',
      'Hur z pokolenia Judy — zdolność dowodzenia wojskiem',
      'Nadab z pokolenia Lewiego — zdolność spisywania kronik',
      'Oholiab, syn Achisamaka, z pokolenia Dana — Bóg włożył im w serce zdolność, aby mogli uczyć innych',
    ],
    c: 3,
    note: 'Wj 35:34: „Włożył mu w serce też zdolność, aby mógł uczyć innych, on, i Oholiab, syn Achisamaka, z pokolenia Dana.”',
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

Dziś jest Dzień 65: Księga Wyjścia, Wj 35:1–35. Wczoraj, w trzydziestym czwartym rozdziale, PAN odnowił przymierze na nowych tablicach i ogłosił swoje imię pełne miłosierdzia i prawdy. Dzisiaj widzimy owoc tego odnowienia w życiu całego obozu: Mojżesz zwołuje Izraela, przypomina przykazanie o szabacie i zaprasza każdego o ochotnym sercu do złożenia dobrowolnych darów na Przybytek PANA.

Zanim przejdziesz do komentarza, przeczytaj uważnie trzydzieści pięć wersetów w przekładzie UBG. Zwróć uwagę na kolejność nakazów: najpierw odpoczynek szabatu (w. 1–3), potem dobrowolny dar z ochotnego serca (w. 4–19), niezwykła jedność mężczyzn, kobiet i przełożonych w dawaniu i przędzeniu (w. 20–29), a na końcu — powołanie oraz napełnienie Duchem Bożym Besalela i Oholiaba (w. 30–35).

TEKST PISMA ŚWIĘTEGO (UBG — ${READING})
${buildVersesDocxText()}

KLUCZE JĘZYKOWE & KODY STRONGA (${READING})
• H7676 — שַׁבָּת (szabbat): szabat, uroczysty dzień odpoczynku — „szabatem odpoczynku dla PANA” (Wj 35:2–3).
• H7677 — שַׁבָּתוֹן (szabbaton): pełne zaprzestanie pracy, uroczyste święto odpocznienia (Wj 35:2).
• H8641 — תְּרוּמָה (terumah): dar wznoszony, dobrowolna ofiara oddana PANU — „złóżcie PANU dar od siebie” (Wj 35:5, 21, 24).
• H5081 — נָדִיב (nadib): ochotny, szlachetny, szczodry z własnej woli — „kto jest ochotnego serca” (Wj 35:5, 22).
• H5071 — נְדָבָה (nedabah): dobrowolna ofiara płynąca z wewnętrznej radości (Wj 35:29).
• H3820 — לֵב (leb): serce, siedlisko decyzji, uczuć i mądrości — „serce pobudziło”, „mądrość serca” (Wj 35:5, 21, 25–26, 29, 34–35).
• H7307 — רוּחַ (ruach): Duch Boży lub ochoczy duch człowieka — „duch był ochoczy”, „napełnił go Duchem Bożym” (Wj 35:21, 31).
• H2451 — חָכְמָה (chokhmah): mądrość praktyczna, kunszt, biegłość we wszelkim rzemiośle (Wj 35:26, 31, 35).
• H8394 — תְּבוּנָה (tebunah): rozum, przenikliwość, umiejętność projektowania świętych dzieł (Wj 35:31).

ANALIZA EGZEGETYCZNA — 5 CZĘŚCI, 45 PUNKTÓW

CZĘŚĆ I — SZABAT PRZED PRACĄ NAD PRZYBYTKIEM (WJ 35:1–3)
1. Wj 35:1 — „Mojżesz zebrał całe zgromadzenie synów Izraela”: Po zejściu z góry Synaj z lśniącą twarzą (Wj 34:29–32) Mojżesz nie wygłasza wykładu wyłącznie dla elity, lecz gromadzi cały lud — dzieło Boże należy do całej wspólnoty.
2. Wj 35:1 — „Oto są słowa, które PAN rozkazał, abyście je wypełnili”: Słowo Boże nie służy do biernej dyskusji, lecz do posłusznego wykonania w praktyce życia.
3. Wj 35:2 — „Przez sześć dni będzie wykonywana praca, ale siódmy dzień będzie dla was świętem, szabatem odpoczynku dla PANA”: Zanim padnie wezwanie do wielkiej budowy Przybytku, Bóg ustanawia granicę dla ludzkiej gorliwości — nawet praca dla świątyni nie może wypierać odpoczynku w PANU.
4. Wj 35:2 — „Kto w nim wykona pracę, poniesie śmierć”: Surowa sankcja pokazuje, że szabat jest znakiem przymierza i uznania Stwórcy za Pana czasu; lekceważenie odpoczynku prowadzi w stronę bałwochwalstwa własnego wysiłku (por. Wj 31:13–15).
5. Wj 35:3 — „Nie rozniecicie ognia w żadnym z waszych mieszkań w dzień szabatu”: Zakaz rozniecania ognia w domach chronił przed pracami kuchennymi, rzemieślniczymi i kuźniczymi — szabat miał wnosić pokój także do domowego ogniska.
6. Wj 35:1–3 — Boży porządek służby: Najpierw bycie z Bogiem i odpoczynek w Jego przymierzu, a dopiero potem działanie dla Boga.

CZĘŚĆ II — ZAPROSZENIE DO DOBROWOLNYCH DARÓW I SPIS DZIEŁA PRZYBYTKU (WJ 35:4–19)
7. Wj 35:4 — „Oto słowo, które PAN przykazał”: Nawet dobrowolna hojność ma swoje źródło w Bożej inicjatywie i Bożym objawieniu projektu Przybytku.
8. Wj 35:5 — „Złóżcie PANU dar od siebie: każdy, kto jest ochotnego serca”: Pierwsze kryterium ofiary nie dotyczy jej wielkości pieniężnej, lecz stanu serca (*nedib libbo*). Bóg nie chce wymuszonego haraczu, lecz miłości.
9. Wj 35:5 — Złoto, srebro i miedź: Trzy kruszce budują hierarchię świętości Przybytku — złoto najbliżej Miejsca Najświętszego, srebro na podstawki i łączniki, miedź na dziedziniec zewnętrzny.
10. Wj 35:6 — Błękitna tkanina, purpura, karmazyn, bisior i kozia sierść: Królewskie barwy i szlachetne przędze ukazują majestat Króla, który zamieszka pośród swojego ludu.
11. Wj 35:7 — Skóry baranie farbowane na czerwono, skóry borsucze i drewno akacjowe: Trwałe materiały pustyni chroniły namiot przed skwarem i burzami piaskowymi — Bóg posługuje się tym, co dostępne w realnym życiu ludu.
12. Wj 35:8 — Oliwa do oświetlenia, wonności na olejek do namaszczania i na wonne kadzidło: Światło świecznika oraz woń modlitwy i poświęcenia potrzebują codziennego zaopatrzenia wspólnoty.
13. Wj 35:9 — Kamienie onyksu i kamienie do osadzenia efodu i pektorału: Dwanaście klejnotów na piersi arcykapłana symbolizuje cały lud Izraela noszony na sercu przed PANEM (por. Wj 28:29).
14. Wj 35:10 — „A wszyscy spośród was, którzy są uzdolnieni, przyjdą i będą robić”: Obok daru materialnego Bóg wzywa do daru umiejętności i czasu — każdy talent ma swoje miejsce w domu PANA.
15. Wj 35:11 — Przybytek, jego namiot, deski, drążki, słupy i podstawki: Konstrukcja przenośnej świątyni uczy, że Bóg wędruje razem ze swoim ludem przez pustynię.
16. Wj 35:12 — „Arkę i drążki do niej, przebłagalnię i zasłonę do osłonięcia”: W centrum całego projektu znajduje się miejsce przebłagania i spotkania ze świętym Bogiem.
17. Wj 35:13–14 — Stół z chlebami pokładnymi i świecznik z lampami: Stała społeczność karmienia Słowem i chodzenia w świetle Bożym.
18. Wj 35:15–16 — Ołtarz kadzenia (wewnątrz) i ołtarz całopalenia z kadzią (na dziedzińcu): Droga do Boga prowadzi przez ofiarę przebłagania i oczyszczenie ku modlitwie w obecności PANA.
19. Wj 35:17–18 — Zasłony dziedzińca, kołki i sznury: Nawet drobne, pozornie nieefektowne elementy jak kołki i sznury utrzymują stabilność całej świątyni na wietrze pustyni.
20. Wj 35:19 — Szaty służebne Aarona i jego synów: Służba przed Bogiem wymaga świętości, godności i Bożego upoważnienia.

CZĘŚĆ III — POWSZECHNA HOJNOŚĆ MĘŻCZYZN, KOBIET I PRZEŁOŻONYCH (WJ 35:20–29)
21. Wj 35:20–21 — „Całe zgromadzenie... odeszło od Mojżesza. I przyszedł każdy, kogo serce pobudziło”: Lud nie pozostał na samych deklaracjach — wrócił do swoich namiotów, by otworzyć własne kufry i przynieść skarby przed PANA.
22. Wj 35:21 — „Każdy, w którym duch był ochoczy”: Zestawienie pobudzonego serca (*leb*) i ochoczego ducha (*ruach*) pokazuje wewnętrzną harmonię człowieka poruszonego Bożą łaską.
23. Wj 35:22 — „Przychodzili więc mężczyźni i kobiety, każdy, kto był ochotnego serca”: W hojności dla Boga nie ma podziału na ważne i mniej ważne role — mężczyźni i kobiety stoją ramię w ramię.
24. Wj 35:22 — „Bransoletki, kolczyki, pierścienie, naszyjniki i wszelkie złote przedmioty”: Uderzające odkupienie niedawnej historii! W Wj 32:2–4 złote kolczyki posłużyły do odlania złotego cielca; teraz po pokucie i odnowieniu przymierza ta sama biżuteria zostaje poświęcona na chwałę PANA.
25. Wj 35:23–24 — Różnorodność wkładu: Jedni mieli purpurę i bisior, inni tylko kozią sierść lub drewno akacjowe — każdy dawał z tego, co posiadał, bez porównywania się z innymi.
26. Wj 35:25–26 — „Wszystkie uzdolnione kobiety przędły swymi rękami... przędły kozią sierść”: Pismo z wielkim szacunkiem utrwala wkład kobiet, które własnoręczną, cierpliwą pracą przędzalniczą tworzyły tkaniny świątynne.
27. Wj 35:27–28 — „Przełożeni zaś przynosili kamienie onyksu... wonności i oliwę”: Przywódcy nie ograniczali się do wydawania poleceń innym — przynieśli najrzadsze i najkosztowniejsze elementy, dając przykład hojności.
28. Wj 35:29 — „Wszyscy synowie Izraela przynosili PANU dobrowolną ofiarę”: Słowo *nedabah* (dobrowolny dar miłości) zamyka ten obraz jednomyślności — posłuszeństwo rozkazowi Bożemu dokonało się w pełni wolnej woli.

CZĘŚĆ IV — DUCH BOŻY, MĄDROŚĆ RZEMIOSŁA I POWOŁANIE BESALELA ORAZ OHOLIABA (WJ 35:30–35)
29. Wj 35:30 — „PAN powołał po imieniu Besalela, syna Uriego, syna Chura, z pokolenia Judy”: Bóg zna każdego sługę po imieniu! Według tradycji biblijnej Chur był dziadkiem Besalela i wiernym towarzyszem Mojżesza w bitwie z Amalekiem (Wj 17:10–12).
30. Wj 35:31 — „I napełnił go Duchem Bożym”: Pierwszy w Biblii wyraźny opis napełnienia Duchem Bożym dotyczy nie proroka czy króla, lecz artysty i rzemieślnika! Cała szlachetna praca twórcza może być służbą w mocy Ducha.
31. Wj 35:31 — „Mądrością, rozumem i umiejętnością we wszelkim rzemiośle”: Trzy wymiary Bożego wyposażenia: mądrość celu (*chokhmah*), rozum projektowy (*tebunah*) oraz praktyczna biegłość wykonania (*daat*).
32. Wj 35:32–33 — Projektowanie wzorów, obróbka złota, srebra, miedzi, kamieni i drewna: Bóg ceni piękno, precyzję i kunszt — świątynia Stwórcy nie może być wykonana byle jak.
33. Wj 35:34 — „Włożył mu w serce też zdolność, aby mógł uczyć innych”: Najwyższym sprawdzianem Bożego obdarowania jest gotowość do szkolenia następców i dzielenia się wiedzą, zamiast zazdrosnego strzeżenia tajemnic fachu.
34. Wj 35:34 — „On, i Oholiab, syn Achisamaka, z pokolenia Dana”: Zestawienie Judy (głównego pokolenia królewskiego) i Dana (skromniejszego pokolenia z północy) pokazuje jedność całego Izraela w służbie PANA.
35. Wj 35:35 — „Napełnił ich mądrością serca... aby obmyślali i zręcznie wykonywali każdą pracę”: Połączenie darów rękodzielniczych (rytownictwo, hafciarstwo, tkactwo) i twórczej wyobraźni pochodzi z „mądrości serca” danej od Boga.

CZĘŚĆ V — WYPEŁNIENIE W JEZUSIE CHRYSTUSIE I ŻYCIU KOŚCIOŁA (ST → NT)
36. Mt 11:28–30; Mt 12:8 — Jezus Panem Szabatu i dawcą prawdziwego odpoczynku: Szabat z Wj 35:2–3 znajduje swoje spełnienie w Chrystusie, który uwalnia człowieka od niewoli samousprawiedliwienia i daje wytchnienie duszy (Hbr 4:9–10).
37. J 1:14; J 2:19–21 — Chrystus prawdziwym Przybytkiem Boga: Słowo stało się ciałem i „rozbiło swój namiot” pośród nas — nie potrzebujemy już przenośnej świątyni z desek i zasłon, bo w Jezusie mieszka cała pełnia Bóstwa (Kol 2:9).
38. 1 Kor 3:16; Ef 2:19–22 — Kościół budowany z żywych kamieni: Tak jak cały Izrael wnosił swój wkład w Przybytek na pustyni, tak wierzący w Chrystusa są razem wbudowywani w mieszkanie Boga przez Ducha.
39. 2 Kor 8:1–5; 2 Kor 9:6–7 — Teologia ochotnego serca w Nowym Testamencie: Słowa Pawła „radosnego bowiem dawcę Bóg miłuje” są bezpośrednim echem *nedib libbo* z Wj 35:5, 29.
40. Mk 12:41–44 — Wdowi grosz a dary Izraela: Tak jak w Wj 35 liczyła się nie wielkość majątku, lecz gotowość serca (kozia sierść prządek na równi z onyksem przełożonych), tak Jezus docenia serce oddające Bogu z miłości.
41. Rz 12:1 — Żywa ofiara samego siebie: Po odkupieniu nie składamy już tylko złota czy tkanin, lecz oddajemy całe nasze ciała i życie jako rozumną, świętą służbę Bogu.
42. 1 Kor 12:4–11 — Duch Święty rozdzielający dary dla wspólnego pożytku: Tak jak Duch Boży napełnił Besalela i Oholiaba różnorodnymi umiejętnościami (Wj 35:31–35), tak dziś ten sam Duch obdarza wierzących charyzmatami.
43. Ef 4:11–12; 2 Tm 2:2 — Zdolność uczenia innych dla budowania ciała Chrystusa: Postawa Besalela i Oholiaba (Wj 35:34) zapowiada nowotestamentową zasadę przekazywania wiary i służby wiernym uczniom.
44. Kol 3:23–24 — Każda praca wykonywana dla Pana: Napełnienie Duchem do pracy w drewnie, metalu i tkaninie uświęca codzienny zawód chrześcijanina — wszystko, co robimy, róbmy z serca jak dla Pana.
45. 1 P 4:10–11 — Dobrzy szafarze różnorodnej łaski Bożej: Każdy otrzymał dar, aby nim służyć innym ku chwale Boga przez Jezusa Chrystusa!

JEZUS W CENTRUM — NASZ PRAWDZIWY SZABAT, PRZYBYTEK I DAWCA DUCHA
1. Jezus Chrystus — Pan Szabatu i Nasz Odpoczynek (Wj 35:2–3; Mt 11:28–30; Hbr 4:9–10): Zanim zaczniemy służyć, Jezus zaprasza nas, abyśmy odpoczęli w Jego dokonanym dziele zbawienia.
2. Jezus Chrystus — Żywy Przybytek Boga Pośród Ludu (Wj 35:11–12; J 1:14; Kol 2:9): Wszystko, co złożyło się na Namiot Zgromadzenia, wskazuje na Syna Bożego, który przyszedł zamieszkać z grzesznikami i stał się naszą Przebłagalnią (Rz 3:25).
3. Jezus Chrystus — Największy Dar Ojca Budzący Ochotne Serca (Wj 35:5, 29; 2 Kor 8:9; 2 Kor 9:7): To On dla nas stał się ubogi, abyśmy Jego ubóstwem zostali ubogaceni i stali się radosnymi dawcami bez przymusu.
4. Jezus Chrystus — Ten, Który Odkupuje Nasze „Kolczyki” ze Złych Dróg do Świętej Służby (Wj 35:22; Rz 6:13): Tak jak złoto użyte kiedyś do bałwochwalstwa posłużyło do chwały Przybytku, tak łaska Chrystusa przemienia naszą przeszłość w narzędzie dla Bożego królestwa.
5. Jezus Chrystus — Ten, Który Chrzci Duchem Świętym i Uzdalnia Ręce do Dobra (Wj 35:30–35; Mt 3:11; 1 Kor 12:4–7): Nasze talenty, rzemiosło i mądrość pracy pochodzą z Ducha Chrystusowego.
6. Jezus Chrystus — Nauczyciel Czyniący z Nas Mistrzów i Uczniów Zarazem (Wj 35:34; Mt 28:19–20; 2 Tm 2:2): Jak Besalel otrzymał serce do uczenia innych, tak Pan posyła nas, byśmy przekazywali otrzymane światło kolejnym pokoleniom.

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Wj 35:1–3 → Mt 11:28–30 (Szabat przed pracą): Dlaczego Bóg nakazał odpocząć przed rozpoczęciem wielkiej budowy Przybytku i jak Jezus daje ten odpoczynek dzisiaj?
• Wj 35:2 → Hbr 4:9–10 (Odpoczynek szabatu dla ludu Bożego): Na czym polega wejście do Bożego odpoczynku od własnych uczynków?
• Wj 35:5 → 2 Kor 9:7 (Ochotne serce a radosny dawca): Czym różni się ofiarność płynąca z miłości od dawania pod presją lub z poczucia winy?
• Wj 35:12 → Rz 3:25 (Arka i przebłagalnia): Jak Jezus Chrystus wypełnił w swoim krzyżu znaczenie przebłagalni w Miejscu Najświętszym?
• Wj 35:21 → Flp 2:13 (Pobudzone serce i ochoczy duch): W jaki sposób sam Bóg wzbudza w nas „i chcenie, i wykonanie” dla Jego upodobania?
• Wj 35:22 → Wj 32:2–4 (Odkupienie złotej biżuterii): Czego uczy nas przemiana biżuterii oddanej kiedyś bożkowi w dar dla Bożego Przybytku?
• Wj 35:25–26 → Dz 9:36–39 (Służba uzdolnionych kobiet): Jak cicha, cierpliwa praca rąk kobiet (prządek z Wj 35 czy Tabity z Dziejów) buduje wspólnotę wiary?
• Wj 35:27–28 → 1 P 5:2–3 (Przykład przełożonych): Dlaczego starsi i liderzy powinni przodować nie tylko w zarządzaniu, ale i w osobistej ofiarności?
• Wj 35:29 → 2 Kor 8:12 (Dobrowolna ofiara według tego, co się ma): Co oznacza, że Bóg przyjmuje dar według ochoczej woli i możliwości człowieka?
• Wj 35:30–31 → 1 Kor 12:4–7 (Napełnienie Duchem do pracy): Dlaczego Biblia nazywa artystyczną i rzemieślniczą biegłość darem Ducha Bożego?
• Wj 35:34 → 2 Tm 2:2 (Zdolność uczenia innych): Jak wygląda Twoje przekazywanie umiejętności i wiary innym osobom w rodzinie lub zborze?
• Wj 35:35 → Kol 3:23–24 (Mądrość serca we wszelkiej pracy): Jak zmienia się Twoja codzienna praca zawodowa, gdy widzisz w niej służbę dla samego Pana?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Odpoczynek w Bogu poprzedza każdą służbę: Nawet praca dla Kościoła i misji nie ma prawa wypierać mojego rytmu odpoczynku w PANU.
• 2. Bóg ceni ochotne serce bardziej niż przymusowe kwoty: W Królestwie Bożym liczy się miłość i wolna decyzja dawcy.
• 3. Przeszłość może zostać odkupiona: Zasoby, czas i zdolności, które kiedyś służyły próżności lub grzechowi, dziś mogą służyć Bogu.
• 4. Każdy w Kościele jest potrzebny: Zarówno przełożony przynoszący onyks, jak i kobieta przędąca kozią sierść budują jeden Przybytek.
• 5. Kołki i sznury są tak samo ważne jak złoto Arki: Cicha, wierna służba w tle podtrzymuje całą konstrukcję wspólnoty.
• 6. Praca rąk, projektowanie i sztuka są duchowe, gdy kieruje nimi Duch Boży: Besalel został napełniony Duchem do rzeźbienia w drewnie i metalu.
• 7. Prawdziwy mistrz nie zatrzymuje wiedzy dla siebie: Bóg daje mądrość serca również po to, aby uczyć i podnosić innych.
• 8. W Jezusie Chrystusie stajemy się żywym Przybytkiem Boga, odpoczywając w Jego łasce i służąc z radością Ducha Świętego.

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Czy w natłoku zadań potrafisz zatrzymać się przed Bogiem na odpoczynek, czy może nawet w służbie dla Niego żyjesz w ciągłym napięciu (Wj 35:1–3)?
2. Co dziś sprawia, że Twoje serce staje się „ochotne” (nedib libbo), a co gasi w Tobie radość dawania?
3. Czy jest w Twoim życiu jakiś „złoty kolczyk” lub talent, który kiedyś służył próżności lub bożkom, a dziś możesz oddać go na służbę Jezusowi (Wj 35:22)?
4. Czy nie umniejszasz swojego wkładu w Kościele i rodzinie, myśląc, że masz tylko „kozią sierść” albo „kołki i sznury”, zamiast „kamieni onyksu”?
5. Którą ze swoich codziennych umiejętności zawodowych lub domowych możesz dziś oddać Bogu jako służbę w mocy Ducha Świętego, tak jak Besalel i Oholiab (Wj 35:31)?
6. Komu możesz dziś cierpliwie przekazać to, czego sam się nauczyłeś — w pracy, w domu lub we wspólnocie wiary (Wj 35:34)?
7. Czy w Twoim dawaniu czasu, uwagi i finansów jest więcej przymusu czy radości z tego, że Bóg pierwszy obdarował Cię swoim Synem (2 Kor 9:7)?
8. Co musiałoby się zmienić w Twoim najbliższym tygodniu, aby odpoczynek w Chrystusie naprawdę wyprzedzał i umacniał Twoje działanie?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z WJ 35:1–35)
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
Trzydziesty piąty rozdział Księgi Wyjścia pokazuje nam, jak wygląda człowiek i wspólnota przemieniona przez Boże miłosierdzie. Nie ma tu lęku ani narzuconego ciężaru — jest święty odpoczynek w Bogu, radosna jedność w dawaniu tego, co się ma, oraz napełnienie Duchem Bożym do mądrej, twórczej pracy i nauczania innych.

Podejmij dziś świadomą decyzję: przestań biegać w duchowej gorączce bez odpoczynku i przestań chować swoje dary w obawie, że są zbyt małe. Przyjmij pokój Jezusa Chrystusa i odpowiedz na Jego zaproszenie z ochotnym sercem!

MOJA DECYZJA:
„Panie Jezu Chryste, Ty jesteś moim prawdziwym Szabatem i Przybytkiem! Dziękuję Ci za odpoczynek w Twojej łasce oraz za każdy talent i zasób, który mi powierzyłeś. Oddaję Ci dziś moje serce, czas i ręce z radosną ochotą — napełnij mnie swoim Duchem, abym służył Tobie i uczył innych ku Twojej chwale!”

MODLITWA NA 4 GRUDNIA 2026 R.
Wszechmogący Ojcze w niebie! Dziękujemy Ci za trzydziesty piąty rozdział Księgi Wyjścia — za mądre przypomnienie świętego odpoczynku szabatu przed rozpoczęciem prac nad Przybytkiem, za wezwanie do dobrowolnych darów ochotnego serca oraz za świadectwo jedności mężczyzn, kobiet i przełożonych. Dziękujemy Ci za powołanie Besalela i Oholiaba oraz za to, że Twój Duch wkracza w ludzką mądrość, rzemiosło i umiejętność uczenia innych.
Przepraszamy Cię, Panie, za chwile, w których zaniedbywaliśmy odpoczynek w Tobie, ulegając gorączce samowystarczalności, oraz za momenty, gdy dawaliśmy z żalem lub zwątpieniem we własne siły. Przepraszamy za zakopywanie talentów i zatrzymywanie dla siebie tego, czym mogliśmy pobłogosławić innych.
Panie Jezu Chryste, Ty stałeś się dla nas ubogi i zamieszkałeś pośród nas pełen łaski i prawdy. Napełnij nas dziś w ten piątek swoim Duchem Bożym, mądrością, rozumem i ochoczym sercem, pobłogosław naszym dłoniom w pracy i przygotuj nas na spokojny, święty odpoczynek z Tobą. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj cały rozdział Wj 35:1–35 w przekładzie UBG i zapamiętaj werset Wj 35:29 o dobrowolnej ofierze ochotnego serca.
[ ] 2. Zaplanuj już dziś konkretne godziny swojego najbliższego dnia odpoczynku dla PANA, wyłączając zbędny pośpiech i troski robocze (Wj 35:2–3).
[ ] 3. Zrób krótki rachunek serca z tego, co posiadasz (czas, finanse, przedmioty, umiejętności), i wybierz jeden konkretny dar, który złożysz dziś z radością dla misji Ewangelii lub osoby w potrzebie.
[ ] 4. Podziękuj dziś jednej kobiecie lub osobie pracującej cicho w tle Twojego domu, zboru albo zespołu — na wzór uznania dla prządek z Wj 35:25–26.
[ ] 5. Powierz Bogu w modlitwie swoją codzienną pracę lub rzemiosło, prosząc o Ducha Bożego, mądrość i rozum jak dla Besalela i Oholiaba (Wj 35:31).
[ ] 6. Podziel się dziś jedną praktyczną umiejętnością lub duchową zachętą, ucząc kogoś młodszego lub mniej doświadczonego (Wj 35:34).
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Wj 35 i oznacz Dzień 65 jako ukończony w Akademii Biblijnej.

JUTRO — 5 GRUDNIA 2026 R.
DZIEŃ 66 — HOJNOŚĆ PRZEWYŻSZAJĄCA POTRZEBY I WZNOSZENIE PRZYBYTKU (WJ 36:1–38)
Jutro w trzydziestym szóstym rozdziale Księgi Wyjścia zobaczymy niezwykłe następstwo dzisiejszego apelu: lud każdego poranka będzie przynosił tak wiele dobrowolnych darów, że rzemieślnicy przerwą pracę i poproszą Mojżesza o ogłoszenie w obozie: „Niech już nikt nie przynosi więcej ofiar” — bo tego, co zebrano, wystarczyło i jeszcze zbywało!
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 65 (12 sekcji)...');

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

// ── 5. BUDOWANIE PLIKU HTML LEKCJI (SZABLON DZIEŃ 64 = 24/24 WZÓR DNIA 1) ──
console.log('🌐 Generuję plik HTML lekcji Dnia 65 (4 ścieżki Clean URLs + kolejka)...');
const template64Path = path.join(REPO, 'akademia/kurscodzienny/dzien-64.html');
let html = fs.readFileSync(template64Path, 'utf8');

// 5.1 Meta, tytuły i social share
html = html.replace(
  /<title>Dzień 64: [^<]+<\/title>/,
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
  /kc_day_64_nowe_tablice_imie_pana\.jpg(\?v=\d+)?/g,
  `${IMG_FILENAME}?v=20261204`
);

html = html.replace(/kurscodzienny%2Fdzien-64/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(/share=dzien-64/g, `share=dzien-${DAY_NUM}`);
html = html.replace(
  /Dzie%C5%84%2064%3A/g,
  `Dzie%C5%84%20${DAY_NUM}%3A`
);
html = html.replace(
  /Z%20Bibli%C4%85%20za%20Pan%20Brat%20%E2%80%94%20Dzie%C5%84%2064[^"']+/g,
  encodeURIComponent(`Z Biblią za Pan Brat — Dzień ${DAY_NUM}: ${TITLE} (${READING})`)
);

// 5.2 Nawigacja i okruszki
html = html.replace(
  /<span class="text-amber-400 font-semibold">Dzień 64<\/span>/,
  `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`
);

const nav64Regex =
  /<a href="\/akademia\/kurscodzienny\/dzien-63"[\s\S]*?<\/a>\s*(?:<a href="\/akademia\/kurscodzienny\/dzien-65"[\s\S]*?<\/a>|<span class="px-3 py-1\.5 rounded-lg bg-zinc-900\/50[\s\S]*?<\/span>\s*<\/span>)/;
const nav65Block = `<a href="/akademia/kurscodzienny/dzien-64" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień 64</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień 66 (Sobota) →</span>
        </span>`;
if (!nav64Regex.test(html)) {
  throw new Error('Nie znaleziono bloku nawigacji Dnia 64 w szablonie');
}
html = html.replace(nav64Regex, nav65Block);

// 5.3 Hero i grafika
html = html.replace(/<span>Dzień 64 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/3 GRUDNIA 2026 • CZWARTEK/g, DATE_SHORT_UPPER);
html = html.replace(
  /<h1 class="[^"]+">[\s\S]*?<\/h1>/,
  `<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`
);
html = html.replace(
  /<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/,
  `<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`
);
html = html.replace(
  /alt="Dzień 64:[^"]*"/,
  `alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`
);
html = html.replace(
  /<span>Ilustracja biblijna Christian Culture Academy \(2026\) — Mojżesz na górze Synaj[^<]*<\/span>/,
  `<span>${IMG_CAPTION}</span>`
);
html = html.replace(/Czytanie: Wj 34:1–35/g, `Czytanie: ${READING}`);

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
  `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 04.12.2026) -->`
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
            Dziś jest <strong class="text-white">Dzień 65</strong>: Księga Wyjścia, <strong class="text-brand-gold">${READING}</strong>. Po odnowieniu przymierza Mojżesz zwołuje całe zgromadzenie Izraela, przypomina święty odpoczynek szabatu i zaprasza każdego o ochotnym sercu do złożenia dobrowolnych darów na Przybytek PANA.
          </p>
          <p>
            Zanim przejdziesz do komentarza, przeczytaj spokojnie trzydzieści pięć wersetów w przekładzie UBG. Zwróć uwagę na kolejność nakazów: najpierw odpoczynek szabatu (w. 1–3), potem dobrowolny dar z ochotnego serca (w. 4–19), niezwykła jedność mężczyzn, kobiet i przełożonych (w. 20–29), a na końcu — powołanie i napełnienie Duchem Bożym Besalela i Oholiaba (w. 30–35).
          </p>
          <a href="/mojabiblia?book=EXO&chapter=35" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 text-xs font-extrabold uppercase tracking-wider hover:from-amber-400 hover:to-amber-500 transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`
);

// 5.6 Tekst Pisma Świętego
html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Wj 34:1–35/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=EXO&chapter=34/g, `/mojabiblia?book=EXO&chapter=35`);
html = html.replace(/\/mojabiblia\?book=EXO&amp;chapter=34/g, `/mojabiblia?book=EXO&amp;chapter=35`);
html = html.replace(
  /<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/,
  `<div class="kc-prose-reading">\n        ${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n\n      <!-- KLUCZE JĘZYKOWE`
);

// 5.7 Klucze Językowe & Kody Stronga
const strongChips65 = `<span class="strong-chip"><span class="strong-id">H7676</span> <span class="strong-orig">שַׁבָּת (szabbat)</span> — szabat, święty odpoczynek dla PANA (Wj 35:2–3)</span>
          <span class="strong-chip"><span class="strong-id">H7677</span> <span class="strong-orig">שַׁבָּתוֹן (szabbaton)</span> — uroczyste zaprzestanie wszelkiej pracy (Wj 35:2)</span>
          <span class="strong-chip"><span class="strong-id">H8641</span> <span class="strong-orig">תְּרוּמָה (terumah)</span> — dar wznoszony, dobrowolna ofiara dla PANA (Wj 35:5, 21, 24)</span>
          <span class="strong-chip"><span class="strong-id">H5081</span> <span class="strong-orig">נָדִיב (nadib)</span> — ochotny, szlachetny — „kto jest ochotnego serca” (Wj 35:5, 22)</span>
          <span class="strong-chip"><span class="strong-id">H5071</span> <span class="strong-orig">נְדָבָה (nedabah)</span> — dobrowolna ofiara płynąca ze szczodrości (Wj 35:29)</span>
          <span class="strong-chip"><span class="strong-id">H3820</span> <span class="strong-orig">לֵב (leb)</span> — serce, wola i mądrość — „serce pobudziło”, „mądrość serca” (Wj 35:5, 21, 35)</span>
          <span class="strong-chip"><span class="strong-id">H7307</span> <span class="strong-orig">רוּחַ (ruach)</span> — Duch Boży lub ochoczy duch człowieka (Wj 35:21, 31)</span>
          <span class="strong-chip"><span class="strong-id">H2451</span> <span class="strong-orig">חָכְמָה (chokhmah)</span> — mądrość praktyczna, biegłość w rzemiośle (Wj 35:26, 31, 35)</span>
          <span class="strong-chip"><span class="strong-id">H8394</span> <span class="strong-orig">תְּבוּנָה (tebunah)</span> — rozum, umiejętność projektowania świętych dzieł (Wj 35:31)</span>`;

html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Wj 34:1–35\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(
  /Poniższe terminy hebrajskie tworzą osnowę teologiczną 34\. rozdziału Księgi Wyjścia[\s\S]*?<\/p>/,
  `Poniższe terminy hebrajskie tworzą osnowę teologiczną 35. rozdziału Księgi Wyjścia (szabat odpoczynku, dar wznoszony, ochotne serce, dobrowolna ofiara, Duch Boży, mądrość i rozum w rzemiośle):</p>`
);
html = html.replace(
  /<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/,
  `<div class="flex flex-wrap gap-2">\n          ${strongChips65}\n        </div>\n      </section>\n\n      <!-- THEOLOGICAL EXEGESIS`
);

// 5.8 Egzegeza (5 części, 45 punktów)
html = html.replace(
  /Pięć części studium Wj 34:1–35 \(45 punktów analitycznych\)/g,
  `Pięć części studium ${READING} (45 punktów analitycznych)`
);

const exegesis65 = `<!-- CZĘŚĆ I -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">I</span>
            SZABAT PRZED PRACĄ NAD PRZYBYTKIEM (WJ 35:1–3)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>1. Wj 35:1:</strong> „Mojżesz zebrał całe zgromadzenie synów Izraela” — po odnowieniu przymierza słowo o budowie Przybytku skierowane jest do całego ludu.</p>
            <p><strong>2. Wj 35:1:</strong> „Oto są słowa, które PAN rozkazał, abyście je wypełnili” — objawienie Boże domaga się praktycznego posłuszeństwa.</p>
            <p><strong>3. Wj 35:2:</strong> „Siódmy dzień będzie dla was świętem, szabatem odpoczynku dla PANA” — nawet praca nad budową świątyni nie może wypierać odpoczynku w samym Bogu.</p>
            <p><strong>4. Wj 35:2:</strong> Surowa sankcja za pracę w szabat podkreśla, że odpoczynek jest znakiem przymierza i uznania Stwórcy za Pana czasu (por. Wj 31:13–15).</p>
            <p><strong>5. Wj 35:3:</strong> „Nie rozniecicie ognia w żadnym z waszych mieszkań w dzień szabatu” — wyciszenie prac gospodarczych i rzemieślniczych obejmuje także ognisko domowe.</p>
            <p><strong>6. Wj 35:1–3:</strong> Boży porządek służby — najpierw bycie z Bogiem i odpoczynek w Jego łasce, dopiero potem działanie dla Niego.</p>
          </div>
        </div>

        <!-- CZĘŚĆ II -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
            ZAPROSZENIE DO DOBROWOLNYCH DARÓW I SPIS PRZYBYTKU (WJ 35:4–19)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>7. Wj 35:4:</strong> „Oto słowo, które PAN przykazał” — także dobrowolna ofiarność wypływa z Bożej inicjatywy i objawionego planu Przybytku.</p>
            <p><strong>8. Wj 35:5:</strong> „Złóżcie PANU dar od siebie: każdy, kto jest ochotnego serca” (<em>nedib libbo</em>) — Bóg nie żąda przymusowego podatku, lecz wolnej miłości.</p>
            <p><strong>9. Wj 35:5:</strong> Złoto, srebro i miedź tworzą hierarchię świętości sprzętów od Miejsca Najświętszego po dziedziniec zewnętrzny.</p>
            <p><strong>10. Wj 35:6:</strong> Błękit, purpura, karmazyn, bisior i kozia sierść wyrażają królewski majestat Boga zamieszkującego pośród Izraela.</p>
            <p><strong>11. Wj 35:7:</strong> Skóry baranie, skóry borsucze i drewno akacjowe — trwałe surowce pustyni chronią namiot przed skwarem i burzami.</p>
            <p><strong>12. Wj 35:8:</strong> Oliwa do oświetlenia, wonności na olejek namaszczenia i wonne kadzidło podtrzymują światło i modlitwę w świątyni.</p>
            <p><strong>13. Wj 35:9:</strong> Kamienie onyksu i kamienie do efodu oraz pektorału — dwanaście pokoleń noszonych na sercu arcykapłana przed PANEM.</p>
            <p><strong>14. Wj 35:10:</strong> „Wszyscy spośród was, którzy są uzdolnieni, przyjdą” — Bóg powołuje zarówno darczyńców, jak i wykonawców.</p>
            <p><strong>15. Wj 35:11:</strong> Przybytek, jego namiot, deski, drążki, słupy i podstawki — przenośna świątynia oznacza, że Bóg wędruje ze swoim ludem.</p>
            <p><strong>16. Wj 35:12:</strong> Arka z przebłagalnią i zasłoną stanowi serce całego sanktuarium i miejsce spotkania ze świętym Bogiem.</p>
            <p><strong>17. Wj 35:13–14:</strong> Stół chlebów pokładnych i świecznik ukazują społeczność karmienia Słowem i chodzenia w świetle PANA.</p>
            <p><strong>18. Wj 35:15–16:</strong> Ołtarz kadzenia i ołtarz całopalenia z kadzią wskazują drogę do Boga przez ofiarę, oczyszczenie i modlitwę.</p>
            <p><strong>19. Wj 35:17–18:</strong> Zasłony dziedzińca, kołki i sznury — nawet drobne, ukryte detale stabilizują całą budowlę na pustyni.</p>
            <p><strong>20. Wj 35:19:</strong> Szaty służebne Aarona i jego synów przypominają o świętości i godności służby kapłańskiej.</p>
          </div>
        </div>

        <!-- CZĘŚĆ III -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
            POWSZECHNA HOJNOŚĆ MĘŻCZYZN, KOBIET I PRZEŁOŻONYCH (WJ 35:20–29)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>21. Wj 35:20–21:</strong> „Przyszedł każdy, kogo serce pobudziło” — słuchacze nie poprzestali na słowach, lecz wrócili z realnymi darami.</p>
            <p><strong>22. Wj 35:21:</strong> „Każdy, w którym duch był ochoczy” — harmonia serca (<em>leb</em>) i ducha (<em>ruach</em>) poruszonych Bożą łaską.</p>
            <p><strong>23. Wj 35:22:</strong> „Przychodzili więc mężczyźni i kobiety, każdy, kto był ochotnego serca” — pełna wspólnota obu płci w oddawaniu chwały PANU.</p>
            <p><strong>24. Wj 35:22:</strong> Bransoletki, kolczyki, pierścienie i naszyjniki — odkupienie historii złotego cielca (Wj 32:2–4): złoto oddane wcześniej bałwanowi zostaje teraz poświęcone Bogu.</p>
            <p><strong>25. Wj 35:23–24:</strong> Różnorodność wkładu — od purpury i srebra po kozią sierść i drewno akacjowe, każdy przynosił z tego, co posiadał.</p>
            <p><strong>26. Wj 35:25–26:</strong> „Wszystkie uzdolnione kobiety przędły swymi rękami” — Pismo z szacunkiem utrwala cierpliwą, własnoręczną służbę kobiet.</p>
            <p><strong>27. Wj 35:27–28:</strong> „Przełożeni zaś przynosili kamienie onyksu... wonności i oliwę” — przywódcy dają osobisty przykład hojności.</p>
            <p><strong>28. Wj 35:29:</strong> „Wszyscy synowie Izraela przynosili PANU dobrowolną ofiarę” (<em>nedabah</em>) — jednomyślne posłuszeństwo w pełni wolnego serca.</p>
          </div>
        </div>

        <!-- CZĘŚĆ IV -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
            DUCH BOŻY, MĄDROŚĆ RZEMIOSŁA I BESALEL Z OHOLIABEM (WJ 35:30–35)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>29. Wj 35:30:</strong> „PAN powołał po imieniu Besalela, syna Uriego, syna Chura, z pokolenia Judy” — Bóg zna sługę po imieniu i wywyższa potomka wiernego Chura.</p>
            <p><strong>30. Wj 35:31:</strong> „I napełnił go Duchem Bożym” — pierwsze biblijne napełnienie Duchem dotyczy artysty i rzemieślnika, uświęcając pracę twórczą.</p>
            <p><strong>31. Wj 35:31:</strong> Mądrość (<em>chokhmah</em>), rozum (<em>tebunah</em>) i umiejętność — Bóg wyposaża zarówno w wizję, jak i precyzję wykonania.</p>
            <p><strong>32. Wj 35:32–33:</strong> Projektowanie wzorów, obróbka złota, srebra, miedzi, kamieni i drewna — dom Boży zasługuje na najwyższy kunszt.</p>
            <p><strong>33. Wj 35:34:</strong> „Włożył mu w serce też zdolność, aby mógł uczyć innych” — prawdziwy mistrz pomnaża talenty wspólnoty, zamiast zazdrośnie strzec wiedzy.</p>
            <p><strong>34. Wj 35:34:</strong> „On, i Oholiab, syn Achisamaka, z pokolenia Dana” — współpraca potężnego Judy i skromnego Dana buduje jedność Izraela.</p>
            <p><strong>35. Wj 35:35:</strong> „Napełnił ich mądrością serca” — rytownictwo, hafciarstwo i tkactwo stają się służbą płynącą z daru Bożego.</p>
          </div>
        </div>

        <!-- CZĘŚĆ V -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
            WYPEŁNIENIE W JEZUSIE CHRYSTUSIE I ŻYCIU KOŚCIOŁA (ST → NT)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>36. Mt 11:28–30; Mt 12:8:</strong> Jezus jest Panem Szabatu i daje prawdziwy odpoczynek naszym duszom (Hbr 4:9–10).</p>
            <p><strong>37. J 1:14; Kol 2:9:</strong> Słowo stało się ciałem i „rozbiło swój namiot” pośród nas — Chrystus jest żywym Przybytkiem Boga.</p>
            <p><strong>38. 1 Kor 3:16; Ef 2:19–22:</strong> Wierzący w Chrystusa są razem wbudowywani jako żywe kamienie w mieszkanie Boga przez Ducha.</p>
            <p><strong>39. 2 Kor 8:1–5; 2 Kor 9:6–7:</strong> „Radosnego bowiem dawcę Bóg miłuje” — apostolski odpowiednik ochotnego serca z Wj 35:5, 29.</p>
            <p><strong>40. Mk 12:41–44:</strong> Jak kozia sierść prządek obok onyksu przełożonych, tak wdowi grosz ukazuje wartość serca oddającego z miłości.</p>
            <p><strong>41. Rz 12:1:</strong> W Nowym Przymierzu oddajemy Bogu już nie tylko kruszce, lecz całe nasze życie jako żywą i świętą ofiarę.</p>
            <p><strong>42. 1 Kor 12:4–11:</strong> Ten sam Duch Boży, który napełnił Besalela, dziś udziela wierzącym różnorodnych darów dla wspólnego dobra.</p>
            <p><strong>43. Ef 4:11–12; 2 Tm 2:2:</strong> Zdolność nauczania innych (Wj 35:34) zapowiada przekazywanie Ewangelii wiernym uczniom.</p>
            <p><strong>44. Kol 3:23–24:</strong> Każda uczciwa praca rąk, wykonywana z serca jak dla Pana, ma godność służby Bożej.</p>
            <p><strong>45. 1 P 4:10–11:</strong> Jako dobrzy szafarze różnorodnej łaski Bożej służymy sobie nawzajem ku chwale Boga przez Jezusa Chrystusa!</p>
          </div>
        </div>`;

html = html.replace(
  /<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/,
  `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">\n        ${exegesis65}\n        </div>\n      </section>\n\n      <!-- ── JEZUS W CENTRUM ── -->`
);

// 5.9 Jezus w Centrum
const jesus65 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Nasz Prawdziwy Szabat, Żywy Przybytek i Dawca Ducha
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            <strong>1. Jezus Chrystus — Pan Szabatu i Nasz Odpoczynek (Wj 35:2–3; Mt 11:28–30; Hbr 4:9–10):</strong> Zanim zaczniemy służyć, Jezus zaprasza nas, abyśmy odpoczęli w Jego dokonanym dziele zbawienia.
          </p>
          <p>
            <strong>2. Jezus Chrystus — Żywy Przybytek Boga Pośród Ludu (Wj 35:11–12; J 1:14; Kol 2:9):</strong> Wszystko, co składało się na Namiot Zgromadzenia, wskazuje na Syna Bożego, który zamieszkał wśród nas i stał się naszą Przebłagalnią (Rz 3:25).
          </p>
          <p>
            <strong>3. Jezus Chrystus — Największy Dar Ojca Budzący Ochotne Serca (Wj 35:5, 29; 2 Kor 8:9; 2 Kor 9:7):</strong> To On dla nas stał się ubogi, abyśmy Jego ubóstwem zostali ubogaceni i stali się radosnymi dawcami bez przymusu.
          </p>
          <p>
            <strong>4. Jezus Chrystus — Odkupiciel Naszych „Kolczyków” do Świętej Służby (Wj 35:22; Rz 6:13):</strong> Tak jak złoto użyte kiedyś przy złotym cielcu posłużyło potem do chwały Przybytku, tak łaska Chrystusa przemienia naszą przeszłość w narzędzie dla Bożego królestwa.
          </p>
          <p>
            <strong>5. Jezus Chrystus — Dawca Ducha Uzdalniającego Ręce do Dobra (Wj 35:30–35; Mt 3:11; 1 Kor 12:4–7):</strong> Nasze talenty, rzemiosło i mądrość pracy pochodzą z Ducha Chrystusowego.
          </p>
          <p>
            <strong>6. Jezus Chrystus — Nauczyciel Czyniący Nas Uczniami i Mentorami (Wj 35:34; Mt 28:19–20; 2 Tm 2:2):</strong> Jak Besalel otrzymał serce do uczenia innych, tak Pan posyła nas, byśmy przekazywali światło kolejnym pokoleniom.
          </p>
          <div class="pt-2">
            <a href="/mojabiblia?book=EXO&chapter=35" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 text-xs font-extrabold uppercase tracking-wider hover:from-amber-400 hover:to-amber-500 transition shadow-lg min-h-[44px]">
              <i class="fa-solid fa-book-open"></i>
              <span>Czytaj ${READING}</span>
            </a>
          </div>
        </div>`;

html = html.replace(
  /(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/,
  `$1${jesus65}\n      $2`
);

// 5.10 Sprawdź w Biblii (12 zestawień)
const compare65 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Sprawdź w Biblii — 12 Wersetów Porównawczych (${READING})
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 35:1–3 → Mt 11:28–30 (Szabat przed pracą)</strong>: Dlaczego Bóg nakazał odpocząć przed rozpoczęciem wielkiej budowy Przybytku i jak Jezus daje ten odpoczynek dzisiaj?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 35:2 → Hbr 4:9–10 (Odpoczynek dla ludu Bożego)</strong>: Na czym polega wejście do Bożego odpoczynku od własnych uczynków?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 35:5 → 2 Kor 9:7 (Ochotne serce a radosny dawca)</strong>: Czym różni się ofiarność płynąca z miłości od dawania pod presją lub z poczucia winy?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 35:12 → Rz 3:25 (Arka i przebłagalnia)</strong>: Jak Jezus Chrystus wypełnił w swoim krzyżu znaczenie przebłagalni w Miejscu Najświętszym?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 35:21 → Flp 2:13 (Pobudzone serce i ochoczy duch)</strong>: W jaki sposób sam Bóg wzbudza w nas „i chcenie, i wykonanie” dla Jego upodobania?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 35:22 → Wj 32:2–4 (Odkupienie złotej biżuterii)</strong>: Czego uczy nas przemiana biżuterii oddanej kiedyś bożkowi w dar dla Bożego Przybytku?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 35:25–26 → Dz 9:36–39 (Służba uzdolnionych kobiet)</strong>: Jak cicha, cierpliwa praca rąk kobiet (prządek czy Tabity) buduje wspólnotę wiary?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 35:27–28 → 1 P 5:2–3 (Przykład przełożonych)</strong>: Dlaczego starsi i liderzy powinni przodować nie tylko w zarządzaniu, ale i w osobistej ofiarności?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 35:29 → 2 Kor 8:12 (Dobrowolna ofiara)</strong>: Co oznacza, że Bóg przyjmuje dar według ochoczej woli i możliwości człowieka?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 35:30–31 → 1 Kor 12:4–7 (Napełnienie Duchem do pracy)</strong>: Dlaczego Biblia nazywa artystyczną i rzemieślniczą biegłość darem Ducha Bożego?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 35:34 → 2 Tm 2:2 (Zdolność uczenia innych)</strong>: Jak wygląda Twoje przekazywanie umiejętności i wiary innym osobom w rodzinie lub zborze?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 35:35 → Kol 3:23–24 (Mądrość serca we wszelkiej pracy)</strong>: Jak zmienia się Twoja codzienna praca zawodowa, gdy widzisz w niej służbę dla samego Pana?</div>
        </div>`;

html = html.replace(
  /(<!-- ── SPRAWDŹ W BIBLII ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-magnifying-glass"><\/i>\s*<span>Porównaj wersety we własnym Piśmie Świętym<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── PRAWDA NA DZIŚ ── -->)/,
  `$1${compare65}\n      $2`
);

// 5.11 Prawda na dziś
const truth65 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          8 Prawd z Dnia 65 — szabat, ochotne serce i Duch Boży w pracy — co zmienia się w moim patrzeniu
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. Odpoczynek w Bogu poprzedza każdą służbę:</strong> Nawet praca dla Kościoła i misji nie ma prawa wypierać mojego rytmu odpoczynku w PANU.</p>
          <p>• <strong>2. Bóg ceni ochotne serce bardziej niż przymusowe kwoty:</strong> W Królestwie Bożym liczy się miłość i wolna decyzja dawcy.</p>
          <p>• <strong>3. Przeszłość może zostać odkupiona:</strong> Zasoby, czas i zdolności, które kiedyś służyły próżności lub grzechowi, dziś mogą służyć Bogu.</p>
          <p>• <strong>4. Każdy w Kościele jest potrzebny:</strong> Zarówno przełożony przynoszący onyks, jak i kobieta przędąca kozią sierść budują jeden Przybytek.</p>
          <p>• <strong>5. Kołki i sznury są tak samo ważne jak złoto Arki:</strong> Cicha, wierna służba w tle podtrzymuje całą konstrukcję wspólnoty.</p>
          <p>• <strong>6. Praca rąk, projektowanie i sztuka są duchowe, gdy kieruje nimi Duch Boży:</strong> Besalel został napełniony Duchem do rzeźbienia w drewnie i metalu.</p>
          <p>• <strong>7. Prawdziwy mistrz nie zatrzymuje wiedzy dla siebie:</strong> Bóg daje mądrość serca również po to, aby uczyć i podnosić innych.</p>
          <p>• <strong>8. W Jezusie Chrystusie stajemy się żywym Przybytkiem Boga, odpoczywając w Jego łasce i służąc z radością Ducha Świętego.</strong></p>
        </div>`;

html = html.replace(
  /(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/,
  `$1${truth65}\n      $2`
);

// 5.12 Pomyśl
const questions65 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Refleksja Osobista — Spójrz w Światło Słowa (${READING})
        </h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Czy w natłoku zadań potrafisz zatrzymać się przed Bogiem na odpoczynek, czy może nawet w służbie dla Niego żyjesz w ciągłym napięciu (Wj 35:1–3)?</p>
          <p>2. Co dziś sprawia, że Twoje serce staje się „ochotne” (<em>nedib libbo</em>), a co gasi w Tobie radość dawania?</p>
          <p>3. Czy jest w Twoim życiu jakiś „złoty kolczyk” lub talent, który kiedyś służył próżności lub bożkom, a dziś możesz oddać go na służbę Jezusowi (Wj 35:22)?</p>
          <p>4. Czy nie umniejszasz swojego wkładu w Kościele i rodzinie, myśląc, że masz tylko „kozią sierść” albo „kołki i sznury”, zamiast „kamieni onyksu”?</p>
          <p>5. Którą ze swoich codziennych umiejętności zawodowych lub domowych możesz dziś oddać Bogu jako służbę w mocy Ducha Świętego, tak jak Besalel i Oholiab (Wj 35:31)?</p>
          <p>6. Komu możesz dziś cierpliwie przekazać to, czego sam się nauczyłeś — w pracy, w domu lub we wspólnocie wiary (Wj 35:34)?</p>
          <p>7. Czy w Twoim dawaniu czasu, uwagi i finansów jest więcej przymusu czy radości z tego, że Bóg pierwszy obdarował Cię swoim Synem (2 Kor 9:7)?</p>
          <p>8. Co musiałoby się zmienić w Twoim najbliższym tygodniu, aby odpoczynek w Chrystusie naprawdę wyprzedzał i umacniał Twoje działanie?</p>
        </div>`;

html = html.replace(
  /(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/,
  `$1${questions65}\n      $2`
);

// 5.13 Quiz nagłówek
html = html.replace(/20 Pytań z Wj 34 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Wj 35 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Wj 34/g, `Po przeczytaniu Wj 35`);

// 5.14 Twoja decyzja
const decision65 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Odpocznij w Bogu i Służ Mu z Ochotnym Sercem!
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            Trzydziesty piąty rozdział Księgi Wyjścia pokazuje nam, jak wygląda człowiek i wspólnota przemieniona przez Boże miłosierdzie. Nie ma tu lęku ani narzuconego ciężaru — jest święty odpoczynek w Bogu, radosna jedność w dawaniu tego, co się ma, oraz napełnienie Duchem Bożym do mądrej, twórczej pracy i nauczania innych.
          </p>
          <p>
            Podejmij dziś świadomą decyzję: przestań biegać w duchowej gorączce bez odpoczynku i przestań chować swoje dary w obawie, że są zbyt małe. Przyjmij pokój Jezusa Chrystusa i odpowiedz na Jego zaproszenie z ochotnym sercem!
          </p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">
              „Panie Jezu Chryste, Ty jesteś moim prawdziwym Szabatem i Przybytkiem! Dziękuję Ci za odpoczynek w Twojej łasce oraz za każdy talent i zasób, który mi powierzyłeś. Oddaję Ci dziś moje serce, czas i ręce z radosną ochotą — napełnij mnie swoim Duchem, abym służył Tobie i uczył innych ku Twojej chwale!”
            </p>
          </div>
        </div>`;

html = html.replace(
  /(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/,
  `$1${decision65}\n      $2`
);

// 5.15 Modlitwa (3 akapity wg Wytycznych GPT)
html = html.replace(/<span>Modlitwa na 3 grudnia<\/span>/g, `<span>Modlitwa na 4 grudnia</span>`);
const prayer65 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Modlitwa o Święty Odpoczynek, Ochotne Serce i Mądrość Ducha Bożego
        </h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          <p>
            Wszechmogący Ojcze w niebie! Dziękujemy Ci za trzydziesty piąty rozdział Księgi Wyjścia — za mądre przypomnienie świętego odpoczynku szabatu przed rozpoczęciem prac nad Przybytkiem, za wezwanie do dobrowolnych darów ochotnego serca oraz za świadectwo jedności mężczyzn, kobiet i przełożonych. Dziękujemy Ci za powołanie Besalela i Oholiaba oraz za to, że Twój Duch wkracza w ludzką mądrość, rzemiosło i umiejętność uczenia innych.
          </p>
          <p>
            Przepraszamy Cię, Panie, za chwile, w których zaniedbywaliśmy odpoczynek w Tobie, ulegając gorączce samowystarczalności, oraz za momenty, gdy dawaliśmy z żalem lub zwątpieniem we własne siły. Przepraszamy za zakopywanie talentów i zatrzymywanie dla siebie tego, czym mogliśmy pobłogosławić innych.
          </p>
          <p>
            Panie Jezu Chryste, Ty stałeś się dla nas ubogi i zamieszkałeś pośród nas pełen łaski i prawdy. Napełnij nas dziś w ten piątek swoim Duchem Bożym, mądrością, rozumem i ochoczym sercem, pobłogosław naszym dłoniom w pracy i przygotuj nas na spokojny, święty odpoczynek z Tobą. Amen!
          </p>
        </div>`;

html = html.replace(
  /(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/,
  `$1${prayer65}\n      $2`
);

// 5.16 Zadania na dziś (7 zadań)
const tasks65 = `<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>1. Przeczytaj cały rozdział Wj 35:1–35 w przekładzie UBG i zapamiętaj werset Wj 35:29 o dobrowolnej ofierze ochotnego serca.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>2. Zaplanuj już dziś konkretne godziny swojego najbliższego dnia odpoczynku dla PANA, wyłączając zbędny pośpiech i troski robocze (Wj 35:2–3).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>3. Zrób krótki rachunek serca z tego, co posiadasz (czas, finanse, przedmioty, umiejętności), i wybierz jeden konkretny dar dla misji Ewangelii lub osoby w potrzebie.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>4. Podziękuj dziś jednej kobiecie lub osobie pracującej cicho w tle Twojego domu, zboru albo zespołu — na wzór uznania dla prządek z Wj 35:25–26.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>5. Powierz Bogu w modlitwie swoją codzienną pracę lub rzemiosło, prosząc o Ducha Bożego, mądrość i rozum jak dla Besalela i Oholiaba (Wj 35:31).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>6. Podziel się dziś jedną praktyczną umiejętnością lub duchową zachętą, ucząc kogoś młodszego lub mniej doświadczonego (Wj 35:34).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>7. Rozwiąż wszystkie 20 pytań quizu z Wj 35 i oznacz Dzień 65 jako ukończony w Akademii Biblijnej.</span>
          </label>`;

html = html.replace(
  /(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/,
  `$1${tasks65}\n        $2`
);

// 5.17 Zapowiedź: Jutro (Dzień 66)
const tomorrow65 = `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
        <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
          JUTRO — 5 GRUDNIA 2026
        </div>
        <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
          DZIEŃ 66 — HOJNOŚĆ PRZEWYŻSZAJĄCA POTRZEBY I WZNOSZENIE PRZYBYTKU (Wj 36:1–38)
        </h3>
        <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4 font-serif">
          Dzień 66: W trzydziestym szóstym rozdziale Księgi Wyjścia zobaczymy niezwykłe następstwo dzisiejszego apelu: lud każdego poranka będzie przynosił tak wiele dobrowolnych darów, że rzemieślnicy poproszą Mojżesza o wstrzymanie zbiórki — bo tego, co zebrano, wystarczyło i jeszcze zbywało!
        </p>
        <div class="flex items-center gap-3 flex-wrap">
          <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
            <span>Dostępne od północy (5 grudnia 2026)</span>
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
  `<!-- ── ZAPOWIEDŹ: JUTRO ── -->\n      ${tomorrow65}`
);

// 5.18 JavaScript: QUIZ_DATA (20 pytań), DAY_KEY, completeDay65, TTS
const quizJsItems = quizItems.map(({ q, a, c }) => ({ q, a, c }));
const quizData65 = `// ── QUIZ LOGIC (20 PYTAŃ Z WJ 35:1–35) ──\n    const QUIZ_DATA = ${JSON.stringify(quizJsItems, null, 6)};`;

html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData65);
html = html.replace(
  /Doskonale! Znasz na wskroś 34\. rozdział Księgi Wyjścia!/g,
  `Doskonale! Znasz na wskroś 35. rozdział Księgi Wyjścia!`
);

html = html.replace(/kc_day64_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day64'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay64/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 64 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 64 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(
  /new SpeechSynthesisUtterance\("[^"]+"\)/,
  `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Wyjścia 35:29.")`
);

// Zapis 4 ścieżek Clean URLs w Akademii i Kursach dla Dnia 65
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
console.log('✅ Zapisano 4 ścieżki Clean URLs dla Dnia 65.');

// Zapis / synchronizacja paczki przedpublikacyjnej w kolejka-publikacji/kurs-codzienny/2026-12-04/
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
        opis: 'Mojżesz przypomina święty odpoczynek szabatu i zaprasza lud o ochotnym sercu do złożenia dobrowolnych darów na Przybytek; PAN napełnia Duchem Besalela i Oholiaba (Wj 35:1–35)',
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
