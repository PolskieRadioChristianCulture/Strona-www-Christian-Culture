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
const DAY_NUM = 63;
const DATE_STR = '2026-12-02';
const DATE_FORMATTED = '2 GRUDNIA 2026 R. (ŚRODA)';
const DATE_SHORT_UPPER = '2 GRUDNIA 2026 • ŚRODA';
const BOOK = 'KSIĘGA WYJŚCIA';
const READING = 'Wj 33:1–23';
const TITLE = 'MOJŻESZ ROZMAWIA Z BOGIEM TWARZĄ W TWARZ: „UKAŻ MI SWOJĄ CHWAŁĘ”';
const SUBTITLE =
  'Po grzechu złotego cielca Bóg zapowiada, że sam nie pójdzie z ludem; Mojżesz rozmawia z PANEM w Namiocie Zgromadzenia twarzą w twarz jak z przyjacielem, prosi o Bożą obecność i o ukazanie chwały, a Bóg stawia go w rozpadlinie skalnej (Wj 33:1–23)';

const EXO33_PATH = path.join(REPO, 'data/bible/ubg-2025/EXO-033.json');
const exo33Data = JSON.parse(fs.readFileSync(EXO33_PATH, 'utf8'));
const verses = exo33Data.verses;
if (verses.length !== 23) {
  throw new Error(`EXO-033: oczekiwano 23 wersetów, znaleziono ${verses.length}`);
}

const vt = (n) => verses.find((v) => v.number === n).text.trim();

const MEMORY_VERSE_QUOTE = vt(14);
const MEMORY_REF = 'Księga Wyjścia 33:14 (UBG)';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;

const THEME =
  'Trzydziesty trzeci rozdział Księgi Wyjścia stawia najważniejsze pytanie po upadku: czy Bóg nadal pójdzie ze swoim ludem? PAN obiecuje ziemię i Anioła, ale zapowiada: „sam nie pójdę z tobą” — i lud zdejmuje ozdoby na znak żałoby (Wj 33:1–6). Mojżesz rozbija Namiot Zgromadzenia poza obozem, a PAN rozmawia z nim twarzą w twarz, jak człowiek rozmawia ze swoim przyjacielem (Wj 33:7–11). Mojżesz nie chce ziemi bez Boga: „Jeśli twoje oblicze nie pójdzie z nami, nie wyprowadzaj nas stąd” — i Bóg odpowiada: „Moje oblicze pójdzie przed tobą i dam ci odpoczynek” (Wj 33:12–17). Na koniec Mojżesz prosi: „Ukaż mi, proszę, twoją chwałę”, a Bóg ukrywa go w rozpadlinie skalnej i przechodzi przed nim w swojej dobroci (Wj 33:18–23). Wszystko to prowadzi do Chrystusa: w Nim Słowo zamieszkało wśród nas i oglądaliśmy Jego chwałę (J 1:14), a światło poznania chwały Bożej jaśnieje na obliczu Jezusa Chrystusa (2 Kor 4:6).';

const IMG_FILENAME = 'kc_day_63_twarza_w_twarz_chwala.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION =
  'James Tissot, „Mojżesz i Jozue w Przybytku” (ok. 1896–1902), Jewish Museum w Nowym Jorku — domena publiczna, Wikimedia Commons. Wj 33:1–23';
const QUEUE_DIR = path.join(REPO, `kolejka-publikacji/kurs-codzienny/${DATE_STR}`);

const queueImgPath = path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME);
const repoImgPath = path.join(REPO, IMG_REL_PATH);
if (!fs.existsSync(repoImgPath)) {
  if (fs.existsSync(queueImgPath)) {
    fs.mkdirSync(path.dirname(repoImgPath), { recursive: true });
    fs.copyFileSync(queueImgPath, repoImgPath);
    console.log(`✅ Skopiowano grafikę z kolejki do ${IMG_REL_PATH}`);
  } else {
    throw new Error(`Brak grafiki Dnia 63: ${repoImgPath} ani ${queueImgPath}`);
  }
}

function buildVersesParagraphsHtml() {
  const sections = [
    {
      heading:
        'KSIĘGA WYJŚCIA 33:1–6 — Obietnica ziemi bez Bożej obecności i żałoba ludu',
      from: 1,
      to: 6,
      extraClass: 'mb-4 pb-2 border-b border-brand-border/40',
    },
    {
      heading:
        'KSIĘGA WYJŚCIA 33:7–11 — Namiot Zgromadzenia poza obozem: PAN rozmawia z Mojżeszem twarzą w twarz',
      from: 7,
      to: 11,
      extraClass: 'my-6 pt-4 pb-2 border-b border-brand-border/40',
    },
    {
      heading:
        'KSIĘGA WYJŚCIA 33:12–17 — „Jeśli twoje oblicze nie pójdzie z nami…” — modlitwa o Bożą obecność',
      from: 12,
      to: 17,
      extraClass: 'my-6 pt-4 pb-2 border-b border-brand-border/40',
    },
    {
      heading:
        'KSIĘGA WYJŚCIA 33:18–23 — „Ukaż mi, proszę, twoją chwałę” — Mojżesz w rozpadlinie skalnej',
      from: 18,
      to: 23,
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
            `<p><span class="verse-num">33:${v.number}</span> ${v.text}</p>`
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
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Sześćdziesiąty Trzeci

**Czy zdajesz sobie sprawę, że możesz otrzymać wszystko, czego pragniesz — a jednocześnie stracić to, co najważniejsze, jeśli w Twojej drodze zabraknie żywej obecności samego Boga?**

Zatrzymaj się w ten środowy poranek, drugiego grudnia dwa tysiące dwudziestego szóstego roku. Pomyśl przez chwilę o progu dzisiejszych obowiązków, rozmów i decyzji w środku tygodnia. Czy czasem nie prosimy Boga głównie o sukces, rozwiązanie kłopotów i spokojne przejście do celu, zapominając zapytać, czy On sam idzie razem z nami? Tato, dlaczego tak łatwo zadowalamy się Twoimi darami zamiast pragnąć Twojego oblicza i bliskiej rozmowy z Tobą jak z przyjacielem?

W trzydziestym trzecim rozdziale Księgi Wyjścia rozgrywa się jedno z najbardziej poruszających spotkań po upadku ze złotym cielcem. Bóg mówi do Mojżesza, że dotrzyma przysięgi danej Abrahamowi, Izaakowi i Jakubowi, pośle przed ludem anioła i da im ziemię opływającą mlekiem i miodem, ale sam nie pójdzie pośród nich, aby ich w drodze nie wytracić. Gdy lud usłyszał te złe wieści, zasmucił się i przy górze Horeb zdjął swoje ozdoby. Wtedy Mojżesz rozbił namiot poza obozem i nazwał go Namiotem Zgromadzenia. Każdy, kto chciał poradzić się Pana, wychodził tam, a gdy Mojżesz wchodził do namiotu, słup obłoku zstępował u wejścia, zaś Pan rozmawiał z Mojżeszem twarzą w twarz, jak człowiek rozmawia ze swoim przyjacielem. Mojżesz nie chciał ziemi obiecanej bez Boga i błagał: jeśli Twoje oblicze nie pójdzie z nami, nie wyprowadzaj nas stąd. Pan odpowiedział: moje oblicze pójdzie przed tobą i dam ci odpoczynek. Na koniec Mojżesz poprosił o jeszcze więcej: ukaż mi, proszę, swoją chwałę. Bóg postawił go w rozpadlinie skalnej, zakrył go swoją dłonią i sprawił, że przeszła przed nim cała Jego dobroć.

Psychologia głębokiego przywiązania i spokoju serca potwierdza, że człowiek naprawdę odpoczywa nie wtedy, gdy ma pełną kontrolę nad okolicznościami, lecz wtedy, gdy jest bezpieczny w zaufanej relacji z Kimś, kto zna go po imieniu i nie opuszcza w drodze.

Prawda Królestwa uderza z wyzwalającą mocą: chwała i oblicze Boga, których Mojżesz w pełni nie mógł jeszcze zobaczyć, zajaśniały dla nas na obliczu Jezusa Chrystusa! To On jest Słowem, które rozbiło swój namiot pośród nas, Skałą, w której rozpadlinie znajdujemy bezpieczne schronienie przed sądem, oraz Przyjacielem, który obiecał: jestem z wami przez wszystkie dni. W Nim Bóg nie daje nam jedynie obietnic z daleka, lecz idzie razem z nami i daje prawdziwy odpoczynek naszym sercom.

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Bo ten Bóg, który rozkazał, aby z ciemności zaświeciła światłość, jest tym, który zaświecił w naszych sercach dla oświecenia poznaniem chwały Bożej na obliczu Jezusa Chrystusa.” (Drugi List do Koryntian, rozdział czwarty, werset szósty, UBG)

Zadanie Taktyczne:
Na swoim środowym posterunku wyznacz dziś konkretny namiot spotkania — spokojne miejsce i kwadrans wyłącznie z Bogiem, bez telefonu i pośpiechu. Nie biegnij w ten dzień bez modlitwy o Jego obecność, lecz wyznaj z wiarą: Panie Jezu, Ty znasz mnie po imieniu, jesteś moją Skałą i idziesz przed moim obliczem, a Twoja dobroć daje mi odpoczynek. Powtórz przed ważną dzisiejszą sprawą prośbę Mojżesza i oddaj cały dzień pod Jego prowadzenie.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Ojcze w niebie, dziękuję Ci za trzydziesty trzeci rozdział Księgi Wyjścia — za namiot spotkania poza obozem, za rozmowę twarzą w twarz i za obietnicę, że Twoje oblicze pójdzie przed nami i dasz nam odpoczynek. Przepraszam Cię za chwile, w których pragnąłem Twoich darów bardziej niż Ciebie samego i próbowałem iść przez dzień o własnych siłach. Panie Jezu Chryste, na Twoim obliczu jaśnieje chwała Ojca, a Ty nazywasz swoich uczniów przyjaciółmi. Ukryj mnie dziś w sobie, moja Skało, prowadź mnie w tej środzie i napełnij moje serce światłem swojej dobroci. Tobie chwała na wieki. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Zbuduj dziś swoje życie według wiernego wzoru Pisma Świętego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się światłem Ewangelii z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech Pan zastępów sprawi, że Jego oblicze pójdzie dziś przed Tobą przez każdą drogę tej środy; niech ukryje Cię bezpiecznie w swojej łasce, obdarzy głębokim odpoczynkiem i ukaże Ci swoją dobroć na obliczu Jezusa Chrystusa. Dobrego dnia! Podaj dalej.`;

if (/[0-9]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARD_PRODUKCYJNY: Wersja 1 TTS zawiera cyfry arabskie!');
}
if (/\b[IVXLCDM]+\b/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARD_PRODUKCYJNY: Wersja 1 TTS zawiera cyfry rzymskie!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 63 (2 grudnia 2026 r., Środa)
📖 Księga Wyjścia 33:1–23: Mojżesz Rozmawia z Bogiem Twarzą w Twarz: „Ukaż mi swoją chwałę”

Czy wiesz, dlaczego Mojżesz wolał zostać na pustyni z Bogiem niż wejść do ziemi opływającej mlekiem i miodem bez Jego obecności?

W 63. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) otwieramy 33. rozdział Księgi Wyjścia (Wj 33:1–23: https://polskieradio.cc/mojabiblia?book=EXO&chapter=33). Po grzechu złotego cielca Bóg obiecuje ziemię i Anioła, ale zapowiada: „sam nie pójdę z tobą”, na co lud zasmuca się i zdejmuje ozdoby przy górze Horeb (Wj 33:1–6). Mojżesz rozbija Namiot Zgromadzenia poza obozem, gdzie słup obłoku zstępuje u wejścia, a PAN rozmawia z nim twarzą w twarz jak przyjaciel z przyjacielem (Wj 33:7–11). Mojżesz nie chce iść dalej bez Boga — i otrzymuje obietnicę: „Moje oblicze pójdzie przed tobą i dam ci odpoczynek” (Wj 33:12–17), a na prośbę „Ukaż mi, proszę, twoją chwałę” PAN stawia go w rozpadlinie skalnej i przechodzi przed nim w swojej dobroci (Wj 33:18–23). Wybieraj dzisiaj świadomie: postaw obecność Jezusa ponad wszelkie dary, bo Jego chwała jaśnieje na obliczu Chrystusa (2 Kor 4:6)!

Jezus mówi dziś do Ciebie:
• „I PAN odpowiedział: Moje oblicze pójdzie przed tobą i dam ci odpoczynek.” (Wj 33:14, UBG)
• „Bo ten Bóg, który rozkazał, aby z ciemności zaświeciła światłość, jest tym, który zaświecił w naszych sercach dla oświecenia poznaniem chwały Bożej na obliczu Jezusa Chrystusa.” (2 Kor 4:6, UBG)

Zadanie Taktyczne:
• Czytaj: Wj 33:1–23 oraz J 1:14–18 i 2 Kor 4:6.
• Wierz: Jezus Chrystus jest Skałą, w której rozpadlinie masz schronienie, i Przyjacielem, który daje odpoczynek Twojej duszy.
• Działaj: Wyznacz dziś 15 minut swojego „namiotu spotkania” bez telefonu i powiedz Bogu: „Jeśli Ty nie pójdziesz ze mną, nie chcę iść sam”.

Studiuj pełny tekst UBG, 9 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-63

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 63 (Wj 33:14): „Moje oblicze pójdzie przed tobą i dam ci odpoczynek.” Chwała Boga jaśnieje na obliczu Jezusa Chrystusa (2 Kor 4:6)! polskieradio.cc/akademia/kurscodzienny/dzien-63`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi monumentalna scena z pustyni u stóp góry Horeb: prosty Namiot Zgromadzenia rozbity z dala od obozu, jaśniejący słup obłoku stojący u wejścia oraz skała z rozpadliną skąpana w ciepłym świetle chwały Bożej. Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 63: MOJŻESZ ROZMAWIA Z BOGIEM TWARZĄ W TWARZ: „UKAŻ MI SWOJĄ CHWAŁĘ” (WJ 33:1–23)”.

[INTRO: DARY BEZ DAWCY CZY OBECNOŚĆ BOGA]
Noemi: Dzień dobry w środowy poranek! Witamy serdecznie wszystkich widzów Christian Culture TV w sześćdziesiątym trzecim dniu naszego kursu „Z Biblią za Pan Brat”! Wczoraj w trzydziestym drugim rozdziale Księgi Wyjścia oglądaliśmy dramat złotego cielca i gorące wstawiennictwo Mojżesza, a dziś w trzydziestym trzecim rozdziale pytamy o rzecz najważniejszą: czy Bóg nadal pójdzie ze swoim ludem?
Sara: Witaj Noemi, witamy każdego z Was! Na samym początku rozdziału pada propozycja, która brzmi jak test naszych serc: Bóg mówi, że dotrzyma obietnicy ziemi opływającej mlekiem i miodem i pośle przed nimi Anioła, ale dodaje: „sam nie pójdę z tobą, bo jesteś ludem twardego karku”. Lud zasmuca się i zdejmuje ozdoby przy górze Horeb!

[ANALIZA PROBLEMOWA: NAMIOT POZA OBOZEM I ROZPADLINA SKALNA]
Noemi: Spójrzmy na werset siódmy i jedenasty! Mojżesz bierze namiot, rozbija go poza obozem i nazywa Namiotem Zgromadzenia. Każdy, kto chciał się poradzić PANA, wychodził tam, a gdy Mojżesz wchodził, słup obłoku stawał u wejścia — i PAN rozmawiał z Mojżeszem twarzą w twarz, jak człowiek rozmawia ze swoim przyjacielem! A młody Jozue nie opuszczał namiotu.
Sara: I wtedy Mojżesz wypowiada słowa, które powinny być modlitwą każdego z nas: „Jeśli twoje oblicze nie pójdzie z nami, nie wyprowadzaj nas stąd”. On nie chce sukcesu, ziemi obiecanej ani bezpieczeństwa bez samego Boga! I otrzymuje odpowiedź w czternastym wersecie: „Moje oblicze pójdzie przed tobą i dam ci odpoczynek”.
Noemi: A na koniec jeszcze śmielsza prośba: „Ukaż mi, proszę, twoją chwałę”. Bóg odpowiada, że cała Jego dobroć przejdzie przed twarzą Mojżesza, ale człowiek nie może ujrzeć Jego oblicza i żyć — dlatego stawia go w rozpadlinie skalnej i zakrywa swoją dłonią, aż przejdzie Jego chwała!

[SŁOWO ROZKAZU: CHWAŁA BOŻA NA OBLICZU JEZUSA CHRYSTUSA]
Sara: I tu rozbrzmiewa cała Ewangelia! Apostoł Jan pisze w pierwszym rozdziale, że Słowo stało się ciałem, rozbiło namiot wśród nas i „oglądaliśmy jego chwałę”, a apostoł Paweł w Drugim Liście do Koryntian ogłasza, że poznanie chwały Bożej jaśnieje na obliczu Jezusa Chrystusa!
Noemi: A ta skała z rozpadliną wskazuje nam na Chrystusa — naszą Skałę, w której znajdujemy bezpieczne schronienie! W Jezusie Bóg nie zostaje na dystans, lecz nazywa nas przyjaciółmi i obiecuje: „Ja jestem z wami przez wszystkie dni”!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jak przeżyć trzydziesty trzeci rozdział Księgi Wyjścia w tę środę?
• Czytaj: trzydziesty trzeci rozdział Księgi Wyjścia oraz pierwszy rozdział Ewangelii Jana i czwarty rozdział Drugiego Listu do Koryntian.
• Wierz: Bóg zna Cię po imieniu, w Chrystusie idzie przed Twoim obliczem i daje Ci prawdziwy odpoczynek.
• Działaj: wyznacz dziś piętnaście minut swojego „namiotu spotkania” bez telefonu i powierz Bogu najważniejszą sprawę tej środy!

[MANIFEST: MODLITWA BOJOWA]
Sara: Pomódlmy się razem! Ojcze Niebieski, dziękujemy Ci za trzydziesty trzeci rozdział Księgi Wyjścia — za Namiot Zgromadzenia, za rozmowę jak z przyjacielem i za obietnicę Twojego oblicza, które daje odpoczynek.
Noemi: Panie Jezu Chryste, na Twoim obliczu oglądamy chwałę i dobroć Ojca! Ukryj nas dziś w Tobie, nasza Skało, idź z nami przez każdą decyzję tej środy i nie pozwól nam zamienić Twojej obecności na same Twoje dary. W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech Boża obecność i pokój odpoczynku wypełniają dziś Twoje serce oraz cały Twój dom!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! Do zobaczenia jutro w trzydziestym czwartym rozdziale Księgi Wyjścia!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: NAMIOT SPOTKANIA, OBLICZE BOGA I ROZPADLINA SKALNA — TEOLOGIA KSIĘGI WYJŚCIA 33
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 2 grudnia 2026 r.

Trzydziesty trzeci rozdział Księgi Wyjścia (Wj 33:1–23) stanowi teologiczny punkt zwrotny po kryzysie złotego cielca (Wj 32). Gdy przymierze zostało złamane przez bałwochwalstwo, tekst nie skupia się na samej geografii dalszej wędrówki do Kanaanu, lecz na kluczowym pytaniu o obecność Boga pośród grzesznego ludu. Przez trzy kolejne obrazy — obietnicę ziemi bez obecności Boga, Namiot Zgromadzenia poza obozem oraz teofanię w rozpadlinie skalnej — rozdział ukazuje prymat relacji z Bogiem nad wszelkimi darami.

1. Kryzys po upadku: dary bez obecności Boga i żałoba przy Horebie (Wj 33:1–6)
> „Do ziemi opływającej mlekiem i miodem. Lecz sam nie pójdę z tobą, bo jesteś ludem twardego karku, bym cię w drodze nie wytracił.” — Księga Wyjścia 33:3 (UBG)

Bóg potwierdza wierność przysiędze złożonej Abrahamowi, Izaakowi i Jakubowi oraz zapowiada posłanie Anioła przed ludem (Wj 33:1–2). Jednocześnie oznajmia, że sam nie pójdzie pośród Izraela — jako „ludu twardego karku” (hebr. *am-qeszeh-oref*, Strong H7186/H6203) — ponieważ bezpośrednia obecność Świętego Boga pośród trwającego w buncie zgromadzenia oznaczałaby jego zagładę. W reakcji na tę „złą wieść” Izraelici smucą się i przy górze Horeb zdejmują swoje ozdoby (*adi*, עֲדִי, Strong H5716), czyli te same przedmioty, które wcześniej posłużyły do odlania cielca (Wj 33:4–6). Zewnętrzna rezygnacja z ozdób staje się znakiem pokuty i oczekiwania na Bożą decyzję.

2. Namiot Zgromadzenia poza obozem i rozmowa „twarzą w twarz” (Wj 33:7–17)
> „I PAN rozmawiał z Mojżeszem twarzą w twarz, jak człowiek rozmawia ze swoim przyjacielem.” — Księga Wyjścia 33:11 (UBG)

Zanim wzniesiono właściwy Przybytek, Mojżesz rozbił namiot (*ohel*, אֹהֶל, Strong H168) z dala od skażonego obozu, nazywając go Namiotem Zgromadzenia (Wj 33:7). Słup obłoku zstępował u wejścia, gdy Mojżesz wchodził do środka, a lud oddawał pokłon u drzwi własnych namiotów (Wj 33:8–10). Zapis o rozmowie „twarzą w twarz” (*panim el-panim*, Strong H6440) jak z przyjacielem (*rea*, רֵעַ, Strong H7453) podkreśla wyjątkową zażyłość Mojżesza z Bogiem, przy czym młody Jozue trwał stale w tym namiocie (Wj 33:11). W następującym dialogu (Wj 33:12–17) Mojżesz odwołuje się do łaski (*chen*, חֵן, Strong H2580) i do tego, że Bóg zna go po imieniu, stawiając warunek duchowy ponad sukces materialny: „Jeśli twoje oblicze nie pójdzie z nami, nie wyprowadzaj nas stąd” (Wj 33:15). W odpowiedzi Bóg przyrzeka: „Moje oblicze pójdzie przed tobą i dam ci odpoczynek” (*nuach*, נוּחַ, Strong H5117; Wj 33:14).

3. Prośba o chwałę, Boża dobroć i rozpadlina skalna (Wj 33:18–23)
> „A on odpowiedział: Sprawię, że cała moja dobroć przejdzie przed twoją twarzą, i wypowiem imię PANA przed tobą. Zmiłuję się, nad kim się zmiłuję, i zlituję się, nad kim się zlituję.” — Księga Wyjścia 33:19 (UBG)

Ośmielony obietnicą Bożej obecności Mojżesz prosi: „Ukaż mi, proszę, twoją chwałę” (*kavod*, כָּבוֹד, Strong H3519; Wj 33:18). Bóg utożsamia objawienie swojej chwały z przejściem całej Jego dobroci (*tuv*, טוּב, Strong H2898) oraz ogłoszeniem imienia PANA (co nastąpi w Wj 34:6–7) i z suwerennym miłosierdziem (Wj 33:19; cyt. w Rz 9:15). Ponieważ śmiertelny człowiek nie może zobaczyć Bożego oblicza w pełnym blasku i pozostać przy życiu (Wj 33:20), PAN wyznacza miejsce przy sobie na skale (*tsur*, צוּר, Strong H6697), ukrywa Mojżesza w rozpadlinie skalnej i osłania go własną dłonią na czas przejścia chwały, pozwalając ujrzeć ją „od tyłu” (Wj 33:21–23).

4. Perspektywa Chrystocentryczna: Chwała Boża na obliczu Jezusa Chrystusa
Nowy Testament odczytuje Księgę Wyjścia 33 w kluczu wcielenia i dzieła Chrystusa. To, co pod Synajem było niedostępne dla ludzkiego wzroku, urzeczywistnia się w Jezusie: „Słowo stało się ciałem i zamieszkało [dosł. rozbiło namiot] wśród nas, i oglądaliśmy jego chwałę” (J 1:14; por. J 1:18). Apostoł Paweł stwierdza wprost, że Bóg oświecił nasze serca „poznaniem chwały Bożej na obliczu Jezusa Chrystusa” (2 Kor 4:6). Równocześnie obietnica odpoczynku (Wj 33:14) brzmi w zaproszeniu Jezusa („Ja wam dam odpoczynek”, Mt 11:28), relacja przyjaciela znajduje wypełnienie w słowach z Wieczernika („nazwałem was przyjaciółmi”, J 15:15), wyjście do namiotu poza obóz wskazuje na naśladowanie Chrystusa cierpiącego poza bramą (Hbr 13:12–13), a skała na pustyni jest typologiczną zapowiedzią samego Chrystusa (1 Kor 10:4).

📌 PODSUMOWANIE REDAKCYJNE CCN:
Księga Wyjścia 33:1–23 przypomina, że nawet ziemia opływająca mlekiem i miodem jest pusta bez obecności Boga. W Jezusie Chrystusie Bóg nie tylko idzie z nami, lecz ukazuje nam swoją chwałę i dobroć oraz daje bezpieczne schronienie w Skale zbawienia.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

// ── 2. QUIZ: 20 PYTAŃ Z WJ 33:1–23 (100% ZGODNE Z UBG-2025) ──
const quizItems = [
  {
    q: '1. Komu według Wj 33:1 Bóg przysiągł dać ziemię?',
    a: [
      'Noemu i jego synom',
      'Józefowi i jego braciom',
      'Abrahamowi, Izaakowi i Jakubowi',
      'Mojżeszowi i Aaronowi',
    ],
    c: 2,
    note: 'Wj 33:1: „do ziemi, którą przysiągłem Abrahamowi, Izaakowi i Jakubowi”.',
  },
  {
    q: '2. Kogo Bóg zapowiedział posłać przed Mojżeszem (Wj 33:2)?',
    a: [
      'Jozuego z wojskiem',
      'Anioła',
      'Proroka',
      'Słup ognia',
    ],
    c: 1,
    note: 'Wj 33:2: „Poślę przed tobą Anioła i wyrzucę Kananejczyka…”.',
  },
  {
    q: '3. Dlaczego Bóg powiedział, że sam nie pójdzie z ludem (Wj 33:3)?',
    a: [
      'Bo lud był twardego karku i mógłby go w drodze wytracić',
      'Bo lud był zbyt liczny',
      'Bo ziemia była jeszcze zajęta',
      'Bo Mojżesz o to poprosił',
    ],
    c: 0,
    note: 'Wj 33:3: „Lecz sam nie pójdę z tobą, bo jesteś ludem twardego karku, bym cię w drodze nie wytracił.”',
  },
  {
    q: '4. Jak lud zareagował na złe wieści (Wj 33:4)?',
    a: [
      'Zbudował nowy ołtarz',
      'Chciał wrócić do Egiptu',
      'Urządził ucztę',
      'Zasmucił się i nikt nie włożył swoich ozdób',
    ],
    c: 3,
    note: 'Wj 33:4: „Gdy lud usłyszał te złe wieści, zasmucił się i nikt nie włożył na siebie swoich ozdób.”',
  },
  {
    q: '5. Przy jakiej górze synowie Izraela zdjęli swoje ozdoby (Wj 33:6)?',
    a: [
      'Przy górze Moria',
      'Przy górze Nebo',
      'Przy górze Horeb',
      'Przy górze Karmel',
    ],
    c: 2,
    note: 'Wj 33:6: „I synowie Izraela zdjęli swoje ozdoby przy górze Horeb.”',
  },
  {
    q: '6. Gdzie Mojżesz rozbił namiot, który nazwał Namiotem Zgromadzenia (Wj 33:7)?',
    a: [
      'W samym środku obozu',
      'Poza obozem, z dala od obozu',
      'Na szczycie góry Synaj',
      'Nad brzegiem Morza Czerwonego',
    ],
    c: 1,
    note: 'Wj 33:7: „A Mojżesz wziął namiot i rozbił go poza obozem, z dala od obozu…”.',
  },
  {
    q: '7. Kto wychodził do Namiotu Zgromadzenia (Wj 33:7)?',
    a: [
      'Każdy, kto chciał się poradzić PANA',
      'Tylko kapłani',
      'Tylko starsi Izraela',
      'Tylko Mojżesz i Aaron',
    ],
    c: 0,
    note: 'Wj 33:7: „Każdy, kto chciał się poradzić PANA, wychodził do Namiotu Zgromadzenia…”.',
  },
  {
    q: '8. Co robił lud, gdy Mojżesz wychodził do namiotu (Wj 33:8)?',
    a: [
      'Szedł za nim w procesji',
      'Śpiewał pieśni',
      'Składał ofiary',
      'Powstawał i stał u wejścia do swoich namiotów, patrząc na Mojżesza',
    ],
    c: 3,
    note: 'Wj 33:8: „cały lud powstawał i każdy stał u wejścia do swego namiotu, i patrzył na Mojżesza…”.',
  },
  {
    q: '9. Co zstępowało do wejścia namiotu, gdy wchodził do niego Mojżesz (Wj 33:9)?',
    a: [
      'Ogień z nieba',
      'Anioł z mieczem',
      'Słup obłoku',
      'Gołębica',
    ],
    c: 2,
    note: 'Wj 33:9: „słup obłoku zstępował i stawał u wejścia do namiotu, i PAN rozmawiał z Mojżeszem.”',
  },
  {
    q: '10. Jak PAN rozmawiał z Mojżeszem według Wj 33:11?',
    a: [
      'Tylko przez sny',
      'Twarzą w twarz, jak człowiek rozmawia ze swoim przyjacielem',
      'Przez Aarona',
      'Przez Urim i Tummim',
    ],
    c: 1,
    note: 'Wj 33:11: „I PAN rozmawiał z Mojżeszem twarzą w twarz, jak człowiek rozmawia ze swoim przyjacielem.”',
  },
  {
    q: '11. Kto nie opuszczał Namiotu Zgromadzenia (Wj 33:11)?',
    a: [
      'Jozue, syn Nuna',
      'Aaron',
      'Kaleb',
      'Eleazar',
    ],
    c: 0,
    note: 'Wj 33:11: „a jego sługa Jozue, syn Nuna, młodzieniec, nie opuszczał namiotu.”',
  },
  {
    q: '12. Co Bóg powiedział Mojżeszowi o swojej znajomości z nim (Wj 33:12)?',
    a: [
      'Jesteś moim sługą od dzieciństwa',
      'Jesteś największy wśród proroków',
      'Jesteś moim kapłanem',
      'Znam cię po imieniu',
    ],
    c: 3,
    note: 'Wj 33:12 i 17: „Znam cię po imieniu, znalazłeś też łaskę w moich oczach.”',
  },
  {
    q: '13. O co Mojżesz poprosił w Wj 33:13?',
    a: [
      'Daj mi władzę nad ludem',
      'Ukarz tych, którzy zgrzeszyli',
      'Ukaż mi, proszę, twoją drogę, żebym cię poznał',
      'Zabierz mnie z tego ludu',
    ],
    c: 2,
    note: 'Wj 33:13: „ukaż mi, proszę, twoją drogę, żebym cię poznał i żebym znalazł łaskę w twoich oczach.”',
  },
  {
    q: '14. Co Bóg obiecał w Wj 33:14?',
    a: [
      'Dam ci miecz i tarczę',
      'Moje oblicze pójdzie przed tobą i dam ci odpoczynek',
      'Dam ci bogactwo Egiptu',
      'Uczynię cię królem',
    ],
    c: 1,
    note: 'Wj 33:14: „I PAN odpowiedział: Moje oblicze pójdzie przed tobą i dam ci odpoczynek.”',
  },
  {
    q: '15. Co Mojżesz powiedział, jeśli Boże oblicze nie pójdzie z ludem (Wj 33:15)?',
    a: [
      'Nie wyprowadzaj nas stąd',
      'Pójdziemy sami',
      'Wrócimy do Egiptu',
      'Wybierzemy innego Boga',
    ],
    c: 0,
    note: 'Wj 33:15: „Jeśli twoje oblicze nie pójdzie z nami, nie wyprowadzaj nas stąd.”',
  },
  {
    q: '16. Po czym według Mojżesza miało być widać, że lud znalazł łaskę u Boga (Wj 33:16)?',
    a: [
      'Po bogactwie ludu',
      'Po zwycięstwach w bitwach',
      'Po liczbie kapłanów',
      'Po tym, że Bóg pójdzie z nimi',
    ],
    c: 3,
    note: 'Wj 33:16: „Czy nie po tym, że pójdziesz z nami? W ten sposób ja i twój lud będziemy wyróżnieni…”',
  },
  {
    q: '17. O co Mojżesz poprosił w Wj 33:18?',
    a: [
      'Daj mi nowe tablice',
      'Pozwól mi wejść do ziemi',
      'Ukaż mi, proszę, twoją chwałę',
      'Przebacz Aaronowi',
    ],
    c: 2,
    note: 'Wj 33:18: „Mojżesz powiedział też: Ukaż mi, proszę, twoją chwałę.”',
  },
  {
    q: '18. Co według Wj 33:19 miało przejść przed twarzą Mojżesza?',
    a: [
      'Słup ognia',
      'Cała Boża dobroć',
      'Wojsko aniołów',
      'Arka przymierza',
    ],
    c: 1,
    note: 'Wj 33:19: „Sprawię, że cała moja dobroć przejdzie przed twoją twarzą, i wypowiem imię PANA przed tobą.”',
  },
  {
    q: '19. Dlaczego Mojżesz nie mógł zobaczyć Bożego oblicza (Wj 33:20)?',
    a: [
      'Bo nie może człowiek ujrzeć Boga i pozostać przy życiu',
      'Bo był zbyt daleko',
      'Bo był w ciemności',
      'Bo zamknął oczy ze strachu',
    ],
    c: 0,
    note: 'Wj 33:20: „Nie będziesz mógł widzieć mego oblicza, bo nie może człowiek ujrzeć mnie i pozostać przy życiu.”',
  },
  {
    q: '20. Gdzie Bóg postawił Mojżesza, gdy przechodziła Jego chwała (Wj 33:22)?',
    a: [
      'Na szczycie góry',
      'W Namiocie Zgromadzenia',
      'Przy krzaku gorejącym',
      'W rozpadlinie skalnej, zakrywając go swoją dłonią',
    ],
    c: 3,
    note: 'Wj 33:22: „postawię cię w rozpadlinie skalnej i zakryję cię swoją dłonią, aż przejdę.”',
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

Dziś jest Dzień 63: Księga Wyjścia, Wj 33:1–23. Po dramatycznym buncie ze złotym cielcem i wstawiennictwie Mojżesza z trzydziestego drugiego rozdziału pojawia się pytanie o samą przyszłość przymierza: czy Święty Bóg pójdzie nadal w środku ludu o twardym karku? Bóg potwierdza obietnicę ziemi danej patriarchom i posłanie Anioła, ale zapowiada bolesny dystans: „sam nie pójdę z tobą”. Ten rozdział pokazuje Mojżesza, który nie chce sukcesu ani ziemi obiecanej bez obecności samego Boga, oraz jego najodważniejszą modlitwę: „Ukaż mi, proszę, twoją chwałę”.

Zanim przejdziesz do komentarza, przeczytaj spokojnie dwadzieścia trzy wersety w przekładzie UBG. Zwróć uwagę na słowa „sam nie pójdę z tobą”, na zdjęcie ozdób przy górze Horeb, na rozmowę w Namiocie Zgromadzenia „twarzą w twarz, jak człowiek rozmawia ze swoim przyjacielem”, na odpowiedź „Moje oblicze pójdzie przed tobą i dam ci odpoczynek” oraz na rozpadlinę skalną, w której Bóg osłania Mojżesza swoją dłonią.

TEKST PISMA ŚWIĘTEGO (UBG — ${READING})
${buildVersesDocxText()}

KLUCZE JĘZYKOWE & KODY STRONGA (${READING})
• H6440 — פָּנִים (panim): oblicze, twarz, obecność — „twarzą w twarz”, „moje oblicze pójdzie” (Wj 33:11, 14–15, 20).
• H7453 — רֵעַ (rea): przyjaciel, bliźni — „jak człowiek rozmawia ze swoim przyjacielem” (Wj 33:11).
• H168 — אֹהֶל (ohel): namiot — Namiot Zgromadzenia rozbity poza obozem (Wj 33:7–10).
• H5716 — עֲדִי (adi): ozdoba — lud zdejmuje ozdoby na znak żałoby i pokuty przy górze Horeb (Wj 33:4–6).
• H2580 — חֵן (chen): łaska, przychylność — „znalazłeś łaskę w moich oczach” (Wj 33:12–17).
• H5117 — נוּחַ (nuach): odpocząć, dać odpoczynek — „dam ci odpoczynek” (Wj 33:14).
• H3519 — כָּבוֹד (kavod): chwała, ciężar, wspaniałość — „ukaż mi twoją chwałę” (Wj 33:18, 22).
• H2898 — טוּב (tuv): dobroć — „cała moja dobroć przejdzie przed twoją twarzą” (Wj 33:19).
• H6697 — צוּר (tsur): skała — „staniesz na skale”, rozpadlina skalna (Wj 33:21–22).

ANALIZA EGZEGETYCZNA — 5 CZĘŚCI, 45 PUNKTÓW

CZĘŚĆ I — OBIETNICA ZIEMI BEZ BOŻEJ OBECNOŚCI I ŻAŁOBA LUDU (WJ 33:1–6)
1. Wj 33:1 — Wierność Bożej przysiędze: Bóg pozostaje wierny słowu danemu Abrahamowi, Izaakowi i Jakubowi (por. Rdz 12:7; 26:3; 28:13) — grzech ludu nie unieważnia Jego obietnicy, choć zmienia warunki drogi.
2. Wj 33:2 — „Poślę przed tobą Anioła”: Bóg nadal zapewnia ochronę w drodze i wyprowadzenie sześciu narodów Kanaanu, nawet wtedy, gdy wycofuje swoją bezpośrednią obecność ze środka obozu.
3. Wj 33:3 — Ziemia „opływająca mlekiem i miodem”: Obraz obfitych darów, które człowiek mógłby otrzymać bez żywej bliskości samego Dawcy.
4. Wj 33:3 — „Lecz sam nie pójdę z tobą”: Najcięższa wiadomość po złotym cielcu — Bóg stawia przed Izraelem lustro, pokazując, co naprawdę znaczy utrata Jego bliskości.
5. Wj 33:3, 5 — „Bym cię w drodze nie wytracił”: Lud twardego karku (qasheh oref) w bezpośrednim sąsiedztwie absolutnej świętości Boga byłby narażony na sąd; dlatego Boży dystans jest zarazem surowym ostrzeżeniem i aktem miłosierdzia.
6. Wj 33:4 — „Gdy lud usłyszał te złe wieści, zasmucił się”: Po raz pierwszy po grzechu cielca widać szczery ból z powodu groźby utraty obecności Boga, a nie tylko lęk przed zewnętrzną karą.
7. Wj 33:4–6 — Zdjęcie ozdób przy górze Horeb: Złote ozdoby (adi) były wcześniej tworzywem na bałwana (Wj 32:2–3); teraz ich odłożenie stanowi czytelny znak upamiętania i żałoby.
8. Wj 33:5 — „Abym wiedział, co mam ci uczynić”: Antropomorficzne sformułowanie ukazuje Boga, który uważnie bada postawę ludu; szczera pokuta otwiera przestrzeń dla łaski.
9. Jl 2:12–13 — „Rozdzierajcie serca, a nie szaty”: W świetle całego Pisma zewnętrzny gest zdjęcia ozdób ma wartość tylko wtedy, gdy towarzyszy mu prawdziwa skrucha serca.

CZĘŚĆ II — NAMIOT ZGROMADZENIA POZA OBOZEM I ROZMOWA TWARZĄ W TWARZ (WJ 33:7–11)
10. Wj 33:7 — Namiot rozbity „poza obozem, z dala od obozu”: Zanim wzniesiono właściwy Przybytek, obóz splamiony bałwochwalstwem nie był miejscem spotkania z Bogiem; świętość wymagała wyjścia na zewnątrz.
11. Wj 33:7 — „Każdy, kto chciał się poradzić PANA”: Choć Bóg nie mieszkał w środku obozu, nie zamknął dostępu do siebie — każdy, kto szczerze Go szukał, mógł wyjść do Namiotu Zgromadzenia.
12. Wj 33:8 — Lud powstaje i patrzy za Mojżeszem: Postawa całego zgromadzenia u drzwi własnych namiotów wyraża narodziny czci, uwagi i tęsknoty za obecnością PANA.
13. Wj 33:9 — Słup obłoku zstępuje u wejścia: Bóg potwierdza obecność przy namiocie poza obozem widzialnym znakiem obłoku chwały, który prowadził Izraela od wyjścia z Egiptu.
14. Wj 33:10 — Cały lud oddaje pokłon: Miejsce dawnego pokłonu przed złotym cielcem (Wj 32:8) zajmuje teraz cicha cześć oddawana żywemu Bogu u wejścia każdego namiotu.
15. Wj 33:11 — „Twarzą w twarz, jak człowiek rozmawia ze swoim przyjacielem”: Zwrot panim el-panim oznacza tu bezpośrednią, przejrzystą i osobową bliskość w rozmowie, bez zagadek i snów (por. Lb 12:8), przy zachowaniu tajemnicy chwały z w. 20.
16. Wj 33:11; Pwt 34:10 — Wyjątkowa rola Mojżesza jako pośrednika: Księga Powtórzonego Prawa potwierdza później, że nie powstał w Izraelu prorok podobny do Mojżesza, którego PAN znałby twarzą w twarz.
17. Wj 33:11 — „Jozue, syn Nuna, młodzieniec, nie opuszczał namiotu”: Przyszły następca Mojżesza i zdobywca Kanaanu dojrzewa najpierw w ciszy Bożej obecności, zanim obejmie przywództwo nad narodem.
18. J 15:15 — Przyjaźń rozciągnięta na uczniów Jezusa: To, co pod Synajem było niezwykłym przywilejem Mojżesza, w Nowym Testamencie Jezus ofiaruje swoim uczniom: „Nazwałem was przyjaciółmi”.

CZĘŚĆ III — MODLITWA O BOŻĄ OBECNOŚĆ I OBIETNICA ODPOCZYNKU (WJ 33:12–17)
19. Wj 33:12 — „Nie oznajmiłeś mi, kogo poślesz ze mną”: Mojżesz wraca do rozmowy o posłaniu Anioła (w. 2) — nie wystarcza mu sama instrukcja i cel podróży, chce wiedzieć, Kto będzie mu towarzyszyć.
20. Wj 33:12 — „Znam cię po imieniu, znalazłeś też łaskę w moich oczach”: Podwójna podstawa śmiałości w modlitwie — Bóg zna człowieka osobiście i obdarza go niezasłużoną przychylnością (chen; por. Iz 43:1).
21. Wj 33:13 — „Ukaż mi, proszę, twoją drogę, żebym cię poznał”: Celem próśb Mojżesza nie jest techniczna mapa pustyni, lecz głębsze poznanie charakteru i dróg samego Boga.
22. Wj 33:13 — „Zważ także, że ten naród jest twoim ludem”: Jako wierny wstawiennik Mojżesz wiąże swój los z losem ludu i delikatnie przypomina Bogu, że Izrael należy do Niego (por. Wj 32:7, 11).
23. Wj 33:14 — „Moje oblicze pójdzie przed tobą i dam ci odpoczynek”: W odpowiedzi Boga słowo panim („oblicze/obecność”) łączy się z nuach („odpoczynek”) — prawdziwy pokój i ukojenie rodzą się wyłącznie z bliskości Boga.
24. Wj 33:15 — „Jeśli twoje oblicze nie pójdzie z nami, nie wyprowadzaj nas stąd”: Jedno z najmocniejszych wyznań w Starym Testamencie — lepiej zostać na pustyni z Bogiem niż wejść do ziemi obiecanej bez Niego.
25. Wj 33:16 — Wyróżnik ludu Bożego: Tym, co odróżnia Izraela od wszystkich narodów ziemi, nie jest militarna potęga ani kultura, lecz obecność żywego Boga pośród niego.
26. Wj 33:17 — „Uczynię także to, o czym mówiłeś”: Bóg przychyla się do wstawiennictwa Mojżesza i rozciąga obietnicę swojej obecności z samego wodza na cały lud („z wami”).
27. Ps 16:11 — „Przed twoim obliczem pełnia radości”: Modlitwa Mojżesza wyznacza duchowy nurt całego Psałterza — serce wierzącego szuka Bożego oblicza ponad wszystko inne (Ps 27:8).

CZĘŚĆ IV — „UKAŻ MI, PROSZĘ, TWOJĄ CHWAŁĘ” I ROZPADLINA SKALNA (WJ 33:18–23)
28. Wj 33:18 — Najodważniejsza prośba Mojżesza: Po otrzymaniu potwierdzenia obecności dla siebie i ludu Mojżesz nie zatrzymuje się na spełnionej prośbie, lecz pragnie poznać samego Boga głębiej.
29. Wj 33:19 — „Cała moja dobroć przejdzie przed twoją twarzą”: Bóg odpowiada na prośbę o chwałę (kavod), utożsamiając ją ze swoją dobrocią (tuv) — majestat Boga nie jest chłodną siłą, lecz moralną pięknością i łaskawością.
30. Wj 33:19 — „Wypowiem imię PANA przed tobą”: Chwała Boża zostaje objawiona nie tylko wizualnie, ale przede wszystkim przez Słowo obwieszczające imię i przymioty Boga (co rozwinie Wj 34:6–7).
31. Wj 33:19; Rz 9:15 — „Zmiłuję się, nad kim się zmiłuję”: Miłosierdzie i litość są suwerennym darem wolnego Boga, a nie zapłatą wymuszoną ludzkimi zasługami.
32. Wj 33:20 — „Nie może człowiek ujrzeć mnie i pozostać przy życiu”: Rozróżnienie między łagodną rozmową w namiocie (w. 11) a nieskrytą chwałą istoty Boga — pełnia Bożego majestatu przekracza wytrzymałość śmiertelnego, grzesznego człowieka.
33. Wj 33:21 — „Oto miejsce przy mnie, staniesz na skale”: Bóg sam wyznacza bezpieczne miejsce blisko siebie — inicjatywa ochrony i spotkania leży całkowicie po stronie Boga.
34. Wj 33:22 — Rozpadlina skalna i zakrywająca dłoń: Ten sam Bóg, przed którego nieskrytą chwałą człowiek nie może ostać się o własnych siłach, staje się Tarczą i dłonią osłaniającą Mojżesza w szczelinie skały.
35. Wj 33:23 — „Ujrzysz mnie od tyłu, ale moje oblicze nie będzie widziane”: Mojżesz ogląda ślad i odblask przechodzącej chwały; w doczesnym życiu nasze poznanie Boga jest prawdziwe i głębokie, ale pozostaje częściowe (1 Kor 13:12).
36. 1 Kor 10:4 — „Tą skałą był Chrystus”: Nowy Testament ukazuje skałę pustyni jako typologiczną zapowiedź Chrystusa, w którym grzeszny człowiek otrzymuje bezpieczne schronienie przed sądem i przystęp do Bożej chwały.

CZĘŚĆ V — WYPEŁNIENIE W CHRYSTUSIE: CHWAŁA NA OBLICZU JEZUSA
37. J 1:14 — „Słowo stało się ciałem i zamieszkało wśród nas”: Grecki czasownik eskenosen oznacza dosłownie „rozbiło namiot” — w Jezusie Bóg nie zostaje z daleka, lecz rozbija swój namiot pośród nas jako Emmanuel.
38. J 1:14 — „Oglądaliśmy jego chwałę”: To, o co błagał Mojżesz na Synaju, apostołowie oglądali z bliska w Jezusie z Nazaretu — chwałę Jednorodzonego od Ojca, pełnego łaski i prawdy.
39. J 1:17–18 — „Boga nikt nigdy nie widział; jednorodzony Syn… ten nam o nim opowiedział”: Choć nikt nie mógł ujrzeć oblicza Ojca i żyć (Wj 33:20), Syn stał się doskonałym objawieniem serca i chwały Boga.
40. 2 Kor 4:6 — Poznanie chwały Bożej na obliczu Jezusa Chrystusa: Światło Ewangelii pozwala nam bezpiecznie patrzeć na Bożą chwałę odbitą w osobie, krzyżu i zmartwychwstaniu Zbawiciela.
41. Mt 17:1–3 — Mojżesz na górze przemienienia: Wieki później Mojżesz stanął obok przemienionego Jezusa i na własne oczy oglądał chwałę Bożą w Synu — jego prośba z Wj 33:18 znalazła pełną odpowiedź w Chrystusie.
42. Mt 11:28; Hbr 4:9–10 — „Dam ci odpoczynek” spełnione w Jezusie: Zaproszenie „Przyjdźcie do mnie wszyscy spracowani… a Ja wam dam odpoczynek” przenosi obietnicę z Wj 33:14 na każdego zmęczonego grzesznika.
43. Hbr 13:12–13 — „Wyjdźmy więc do niego poza obóz”: Tak jak szukający PANA wychodzili do namiotu poza obozem (Wj 33:7), tak wierzący wychodzą poza światowe kompromisy do Jezusa, który cierpiał poza bramą.
44. Mt 28:20 — „Ja jestem z wami przez wszystkie dni”: Modlitwa Mojżesza o to, by Boże oblicze szło z ludem, znajduje stałą pieczęć w obietnicy zmartwychwstałego Pana aż do skończenia świata.
45. Ap 22:4 — „I będą oglądać jego oblicze”: To, co na Synaju musiało pozostać zasłonięte dłonią Boga (Wj 33:20–23), w Nowym Jeruzalem stanie się radosnym udziałem odkupionych na wieki!

JEZUS W CENTRUM — OBLICZE BOGA, NASZA SKAŁA I PRZYJACIEL, KTÓRY IDZIE Z NAMI
1. Jezus Chrystus — Słowo, Które Rozbiło Namiot Wśród Nas (Wj 33:3, 7; J 1:14; Mt 1:23): Podczas gdy pod Synajem Bóg ostrzegał, że sam nie pójdzie pośród ludu, w Jezusie Chrystusie Bóg przyszedł jako Emmanuel — „Bóg z nami” — i rozbił swój namiot pośród ludzi.
2. Jezus Chrystus — Chwała Boga Widziana na Jego Obliczu (Wj 33:18–20; J 1:14, 18; 2 Kor 4:6): Nikt nie może ujrzeć nieskrytego oblicza Boga i żyć, lecz Bóg zajaśniał w naszych sercach poznaniem swojej chwały właśnie na obliczu Jezusa Chrystusa.
3. Jezus Chrystus — Przyjaciel, Który Rozmawia z Nami Otwarcie (Wj 33:11; J 15:15): Wyjątkowy przywilej Mojżesza, z którym PAN rozmawiał jak z przyjacielem, został w Chrystusie otwarty dla każdego ucznia trwającego w Jego Słowie.
4. Jezus Chrystus — Skała, w Której Rozpadlinie Znajdujemy Schronienie (Wj 33:21–22; 1 Kor 10:4; Kol 3:3): Jak Mojżesz został ukryty w szczelinie skały pod dłonią Boga, tak nasze życie jest bezpiecznie ukryte z Chrystusem w Bogu.
5. Jezus Chrystus — Ten, Który Daje Obiecany Odpoczynek (Wj 33:14; Mt 11:28–29; Hbr 4:9–10): Obietnica „Moje oblicze pójdzie przed tobą i dam ci odpoczynek” staje się osobistym zaproszeniem Jezusa do każdego utrudzonego serca.
6. Jezus Chrystus — Towarzysz na Wszystkie Dni i Cel Naszej Nadziei (Wj 33:15–16; Mt 28:20; Ap 22:4): Zmartwychwstały Pan idzie z Kościołem przez wszystkie dni aż do wieczności, w której zbawieni będą oglądać Jego oblicze bez zasłony.

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Wj 33:3 → Mt 1:23 (Emmanuel — Bóg z nami): Dlaczego obietnica ziemi bez obecności Boga była tak bolesna i jak Bóg rozwiązał problem naszej niegodności w Chrystusie?
• Wj 33:4–6 → Jk 4:8–10 (Uniżcie się przed Panem): Na czym polega różnica między pustym lękiem przed konsekwencjami a prawdziwym smutkiem prowadzącym do upamiętania?
• Wj 33:7 → Hbr 13:12–13 (Wyjdźmy do Niego poza obóz): Dlaczego Namiot Zgromadzenia stanął poza obozem i co dziś oznacza wyjście do Jezusa poza zgiełk świata?
• Wj 33:9 → Łk 9:34–35 (Obłok na górze przemienienia): Co łączy słup obłoku u wejścia do namiotu z głosem Ojca z obłoku nad Synem na górze przemienienia?
• Wj 33:11 → J 15:15 (Nazwałem was przyjaciółmi): Jakie warunki według Ewangelii Jana towarzyszą przyjaźni z Jezusem i jak buduje się ją w codzienności?
• Wj 33:12, 17 → J 10:3, 14 (Pasterz zna swoje owce po imieniu): Co zmienia w Twojej modlitwie pewność, że Bóg zna Cię po imieniu?
• Wj 33:13 → J 14:6 (Ja jestem drogą, prawdą i życiem): W jaki sposób modlitwa Mojżesza „ukaż mi swoją drogę, żebym cię poznał” wypełnia się w Jezusie?
• Wj 33:14 → Mt 11:28 (Ja wam dam odpoczynek): Dlaczego odpoczynek duszy jest nierozłącznie związany z chodzeniem przed Bożym obliczem?
• Wj 33:15–16 → 2 Kor 6:16 (Jesteśmy świątynią Boga żywego): Co powinno dziś wyróżniać lud Boży spośród otoczenia według obu tych fragmentów?
• Wj 33:18 → J 1:14 (Oglądaliśmy jego chwałę): W jakich czynach i słowach Jezusa uczniowie zobaczyli chwałę pełną łaski i prawdy?
• Wj 33:20 → J 1:18; J 14:9 (Kto widzi Syna, widzi Ojca): Jak Jezus godzi niedostępność Bożego oblicza dla śmiertelnego człowieka z pragnieniem poznania Ojca?
• Wj 33:22 → 1 Kor 10:4 (Tą skałą był Chrystus): Dlaczego człowiek nie może ostać się przed świętym Bogiem o własnych siłach i potrzebuje schronienia w Skale?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Boże dary bez Bożej obecności nie wystarczą: Mojżesz wolał pustynię z Bogiem niż ziemię obiecaną bez Niego.
• 2. Prawdziwy żal za grzech widać w czynach: Lud odłożył ozdoby, z których wcześniej uczynił bożka.
• 3. Bóg pozostaje dostępny dla każdego, kto Go szuka: „Każdy, kto chciał się poradzić PANA, wychodził do namiotu”.
• 4. Bóg pragnie relacji z człowiekiem, nie tylko chłodnej procedury: Rozmawiał z Mojżeszem twarzą w twarz jak z przyjacielem.
• 5. Bóg zna Cię po imieniu: Twoja modlitwa trafia do Kogoś, kto zna Cię osobiście i obdarza łaską.
• 6. Obecność Boga daje prawdziwy odpoczynek: „Moje oblicze pójdzie przed tobą i dam ci odpoczynek”.
• 7. Chwała Boga objawia się przede wszystkim jako dobroć i miłosierdzie: Majestat Pana nie miażdży skruszonego serca, lecz osłania je swoją dłonią.
• 8. Chwałę, której Mojżesz nie mógł zobaczyć w pełni, oglądamy na obliczu Jezusa Chrystusa (2 Kor 4:6).

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Czy w Twoim życiu bardziej zależy Ci na Bożych darach i rozwiązanych problemach, czy na żywej obecności samego Boga?
2. Czy masz swój codzienny „namiot spotkania” — stałe miejsce i czas bez rozproszeń, w którym szukasz PANA?
3. Co zmienia w Twojej modlitwie świadomość, że Bóg chce rozmawiać z Tobą jak z przyjacielem, a nie tylko wydawać rozkazy?
4. Przed jaką drogą, rozmową lub decyzją stoisz dzisiaj, gdzie musisz powiedzieć: „Jeśli Ty nie pójdziesz ze mną, nie chcę iść sam”?
5. Czy w swojej modlitwie prosisz Boga wyłącznie o instrukcje na dziś, czy także — jak Mojżesz — o głębsze poznanie Jego samego (Wj 33:13)?
6. W jakim obszarze życia czujesz dziś największe zmęczenie i potrzebujesz odpoczynku płynącego z Bożej obecności (Wj 33:14)?
7. Jakie dowody Bożej dobroci widziałeś w ostatnim czasie i w jaki sposób ukazują Ci one Jego chwałę?
8. Co zmienia w Twoim patrzeniu na Boga prawda, że Jego chwała jaśnieje na obliczu Jezusa Chrystusa i że w Nim jesteś bezpieczny jak w rozpadlinie skalnej?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z WJ 33:1–23)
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
Trzydziesty trzeci rozdział Księgi Wyjścia pokazuje człowieka, który rozumie, co jest najcenniejsze w życiu wiary. Mojżesz mógł otrzymać ziemię opływającą mlekiem i miodem oraz pomoc Anioła, a jednak odmówił drogi bez obecności samego Boga: „Jeśli twoje oblicze nie pójdzie z nami, nie wyprowadzaj nas stąd”. A gdy usłyszał obietnicę odpoczynku, poprosił o jeszcze głębsze poznanie Pana: „Ukaż mi, proszę, twoją chwałę”.

Podejmij dziś świadomą decyzję: nie zadowalaj się samymi darami Boga ani pośpieszną religijnością. Wyznacz swój „namiot spotkania”, odłóż to, co odciąga Twoje serce od PANA, i szukaj Jego chwały oraz odpoczynku na obliczu Jezusa Chrystusa — w Słowie, w modlitwie i w każdej decyzji dnia!

MOJA DECYZJA:
„Panie Jezu Chryste, w Tobie oglądam chwałę i dobroć Ojca! Nie chcę iść żadną drogą bez Twojej obecności. Idź przed moim obliczem w każdym zadaniu tego dnia, bądź moim schronieniem w rozpadlinie skalnej i daj mojemu sercu odpoczynek w Tobie!”

MODLITWA NA 2 GRUDNIA 2026 R.
Wszechmogący Ojcze w niebie! Dziękujemy Ci za trzydziesty trzeci rozdział Księgi Wyjścia — za to, że po ludzkim upadku nie przekreślasz swojej obietnicy, za Namiot Zgromadzenia poza obozem, za rozmowę twarzą w twarz jak z przyjacielem oraz za bezcenną obietnicę: „Moje oblicze pójdzie przed tobą i dam ci odpoczynek”. Dziękujemy Ci, że Twoja chwała objawia się w całej Twojej dobroci i miłosierdziu.
Przepraszamy Cię, Panie, za dni, w których bardziej zależało nam na Twoich darach, sukcesie i wygodzie niż na Tobie samym. Przepraszamy za „ozdoby” pychy i rozproszenia, które odciągają nas od cichego spotkania z Tobą, oraz za próby kroczenia przez obowiązki o własnych siłach, bez pytania, czy Ty idziesz z nami.
Panie Jezu Chryste, Ty jesteś Słowem, które rozbiło swój namiot wśród nas, i Skałą, w której rozpadlinie znajdujemy bezpieczne schronienie. Oświeć nasze serca poznaniem Bożej chwały na Twoim obliczu, prowadź nas przez całą tę środę, daj nam głęboki odpoczynek i uczyń nas ludem wyróżnionym wyłącznie przez Twoją żywą obecność. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj cały rozdział Wj 33:1–23 w przekładzie UBG i podkreśl słowa „Moje oblicze pójdzie przed tobą i dam ci odpoczynek”.
[ ] 2. Wyznacz dziś swój „namiot spotkania”: konkretne miejsce i 15 minut wyłącznie z Bogiem, bez telefonu i rozproszeń.
[ ] 3. Powtórz w modlitwie słowa Mojżesza: „Jeśli twoje oblicze nie pójdzie z nami, nie wyprowadzaj nas stąd” — w konkretnej sprawie, która jest dziś przed Tobą.
[ ] 4. Zapisz trzy dowody Bożej dobroci, które widziałeś w ostatnim tygodniu, i podziękuj za nie przed Bogiem.
[ ] 5. Przeczytaj J 1:14–18 oraz 2 Kor 4:6 i zastanów się, jak chwała Chrystusa zmienia Twoje spojrzenie na dzisiejsze trudności.
[ ] 6. Rozwiąż wszystkie 20 pytań quizu z Wj 33, aby utrwalić historię Namiotu Zgromadzenia, modlitwy Mojżesza i rozpadliny skalnej.
[ ] 7. Oznacz Dzień 63 jako ukończony w Akademii i podziel się tą lekcją z kimś, kto czuje się dziś zmęczony i potrzebuje Bożego odpoczynku.

JUTRO — 3 GRUDNIA 2026 R.
DZIEŃ 64 — NOWE TABLICE I IMIĘ PANA: „BÓG MIŁOSIERNY I LITOŚCIWY” (WJ 34:1–35)
Jutro w trzydziestym czwartym rozdziale Księgi Wyjścia Mojżesz wyciosa dwie nowe kamienne tablice, a PAN zstąpi w obłoku i przejdzie przed nim, ogłaszając swoje imię: „PAN, PAN, Bóg miłosierny i litościwy, nieskory do gniewu, a bogaty w miłosierdzie i prawdę” — i zobaczymy, jak po czterdziestu dniach na górze zajaśniała skóra twarzy Mojżesza!
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 63 (12 sekcji)...');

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
  console.warn(`⚠️ Brak folderu Google Drive: ${gdriveOutputsDir}`);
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

// ── 5. BUDOWANIE PLIKU HTML LEKCJI (SZABLON DZIEŃ 62 = 21/21) ──
console.log('🌐 Generuję plik HTML lekcji Dnia 63 (4 ścieżki Clean URLs + kolejka)...');
const template62Path = path.join(REPO, 'akademia/kurscodzienny/dzien-62.html');
let html = fs.readFileSync(template62Path, 'utf8');

// 5.1 Meta, tytuły i social share
html = html.replace(
  /<title>Dzień 62: [^<]+<\/title>/,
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
  /kc_day_62_zloty_cielec_wstawiennictwo\.jpg(\?v=\d+)?/g,
  `${IMG_FILENAME}?v=20261202`
);

html = html.replace(/kurscodzienny%2Fdzien-62/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(
  /Z%20Bibli%C4%85%20za%20Pan%20Brat%20%E2%80%94%20Dzie%C5%84%2062[^"']+/g,
  encodeURIComponent(`Z Biblią za Pan Brat — Dzień ${DAY_NUM}: ${TITLE} (${READING})`)
);
html = html.replace(
  /Nie zatrzymuj tego poselstwa dla siebie\.[^<]+/,
  'Nie zatrzymuj tego poselstwa dla siebie. Jedno kliknięcie może przypomnieć komuś, że Bóg chce iść z nim przez każdy dzień, a Jego chwała jaśnieje na obliczu Jezusa Chrystusa.'
);

// 5.2 Nawigacja i okruszki
html = html.replace(
  /<span class="text-amber-400 font-semibold">Dzień 62<\/span>/,
  `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`
);

const nav62Regex =
  /<a href="\/akademia\/kurscodzienny\/dzien-61"[\s\S]*?<\/a>\s*(?:<a href="\/akademia\/kurscodzienny\/dzien-63"[\s\S]*?<\/a>|<span class="px-3 py-1\.5 rounded-lg bg-zinc-900\/50[\s\S]*?<\/span>\s*<\/span>)/;
const nav63Block = `<a href="/akademia/kurscodzienny/dzien-62" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień 62</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień 64 (Czwartek) →</span>
        </span>`;
if (!nav62Regex.test(html)) {
  throw new Error('Nie znaleziono bloku nawigacji Dnia 62 w szablonie');
}
html = html.replace(nav62Regex, nav63Block);

// 5.3 Hero i grafika
html = html.replace(/<span>Dzień 62 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/1 GRUDNIA 2026 • WTOREK/g, DATE_SHORT_UPPER);
html = html.replace(
  /<h1 class="[^"]+">[\s\S]*?<\/h1>/,
  `<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`
);
html = html.replace(
  /<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/,
  `<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`
);
html = html.replace(
  /alt="Dzień 62:[^"]*"/,
  `alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`
);
html = html.replace(
  /<span>Nicolas Poussin,[^<]*<\/span>/,
  `<span>${IMG_CAPTION}</span>`
);
html = html.replace(/Czytanie: Wj 32:1–35/g, `Czytanie: ${READING}`);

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
  `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 02.12.2026) -->`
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
            Dziś jest <strong class="text-white">Dzień 63</strong>: Księga Wyjścia, <strong class="text-brand-gold">${READING}</strong>. Po grzechu złotego cielca Bóg obiecuje ziemię, ale zapowiada, że sam nie pójdzie z ludem. Ten rozdział pokazuje Mojżesza, który woli pustynię z Bogiem niż ziemię obiecaną bez Niego, i jego najodważniejszą prośbę: „Ukaż mi swoją chwałę”.
          </p>
          <p>
            Zanim przejdziesz do komentarza, przeczytaj spokojnie dwadzieścia trzy wersety w przekładzie UBG. Zwróć uwagę na słowa „sam nie pójdę z tobą”, na rozmowę „twarzą w twarz, jak człowiek rozmawia ze swoim przyjacielem”, na odpowiedź „Moje oblicze pójdzie przed tobą” oraz na rozpadlinę skalną, w której Bóg ukrywa Mojżesza.
          </p>
          <a href="/mojabiblia?book=EXO&chapter=33" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 text-xs font-extrabold uppercase tracking-wider hover:from-amber-400 hover:to-amber-500 transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`
);

// 5.6 Tekst Pisma Świętego
html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Wj 32:1–35/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=EXO&chapter=32/g, `/mojabiblia?book=EXO&chapter=33`);
html = html.replace(/\/mojabiblia\?book=EXO&amp;chapter=32/g, `/mojabiblia?book=EXO&amp;chapter=33`);
html = html.replace(
  /<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/,
  `<div class="kc-prose-reading">\n        ${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n\n      <!-- KLUCZE JĘZYKOWE`
);

// 5.7 Klucze Językowe & Kody Stronga
const strongChips63 = `<span class="strong-chip"><span class="strong-id">H6440</span> <span class="strong-orig">פָּנִים (panim)</span> — oblicze, twarz, obecność — „twarzą w twarz”, „moje oblicze pójdzie” (Wj 33:11, 14–15, 20)</span>
          <span class="strong-chip"><span class="strong-id">H7453</span> <span class="strong-orig">רֵעַ (rea)</span> — przyjaciel, bliźni — „jak człowiek rozmawia ze swoim przyjacielem” (Wj 33:11)</span>
          <span class="strong-chip"><span class="strong-id">H168</span> <span class="strong-orig">אֹהֶל (ohel)</span> — namiot — Namiot Zgromadzenia rozbity poza obozem (Wj 33:7–10)</span>
          <span class="strong-chip"><span class="strong-id">H5716</span> <span class="strong-orig">עֲדִי (adi)</span> — ozdoba — lud zdejmuje ozdoby na znak żałoby (Wj 33:4–6)</span>
          <span class="strong-chip"><span class="strong-id">H2580</span> <span class="strong-orig">חֵן (chen)</span> — łaska, przychylność — „znalazłeś łaskę w moich oczach” (Wj 33:12–17)</span>
          <span class="strong-chip"><span class="strong-id">H5117</span> <span class="strong-orig">נוּחַ (nuach)</span> — odpocząć, dać odpoczynek — „dam ci odpoczynek” (Wj 33:14)</span>
          <span class="strong-chip"><span class="strong-id">H3519</span> <span class="strong-orig">כָּבוֹד (kavod)</span> — chwała, ciężar, wspaniałość — „ukaż mi twoją chwałę” (Wj 33:18, 22)</span>
          <span class="strong-chip"><span class="strong-id">H2898</span> <span class="strong-orig">טוּב (tuv)</span> — dobroć — „cała moja dobroć przejdzie przed twoją twarzą” (Wj 33:19)</span>
          <span class="strong-chip"><span class="strong-id">H6697</span> <span class="strong-orig">צוּר (tsur)</span> — skała — „staniesz na skale”, rozpadlina skalna (Wj 33:21–22)</span>`;

html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Wj 32:1–35\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(
  /Poniższe terminy hebrajskie tworzą osnowę teologiczną 32\. rozdziału Księgi Wyjścia[\s\S]*?<\/p>/,
  `Poniższe terminy hebrajskie tworzą osnowę teologiczną 33. rozdziału Księgi Wyjścia (oblicze i obecność Boga, przyjaźń, namiot, ozdoby, łaska, odpoczynek, chwała, dobroć i skała):</p>`
);
html = html.replace(
  /<div class="flex flex-wrap gap-2">[\s\S]*?<\/div>\s*<\/section>\s*<!-- THEOLOGICAL EXEGESIS/,
  `<div class="flex flex-wrap gap-2">\n          ${strongChips63}\n        </div>\n      </section>\n\n      <!-- THEOLOGICAL EXEGESIS`
);

// 5.8 Egzegeza (5 części, 45 punktów)
html = html.replace(
  /Pięć części studium Wj 32:1–35 \(45 punktów analitycznych\)/g,
  `Pięć części studium ${READING} (45 punktów analitycznych)`
);

const exegesis63 = `<!-- CZĘŚĆ I -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">I</span>
            OBIETNICA ZIEMI BEZ BOŻEJ OBECNOŚCI I ŻAŁOBA LUDU (WJ 33:1–6)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>1. Wierność Bożej przysiędze (Wj 33:1):</strong> Bóg pozostaje wierny słowu danemu Abrahamowi, Izaakowi i Jakubowi (por. Rdz 12:7; 26:3; 28:13) — grzech ludu nie unieważnia Jego obietnicy, choć zmienia warunki drogi.</p>
            <p><strong>2. „Poślę przed tobą Anioła” (Wj 33:2):</strong> Bóg nadal zapewnia ochronę w drodze i wyprowadzenie sześciu narodów Kanaanu, nawet wtedy, gdy wycofuje swoją bezpośrednią obecność ze środka obozu.</p>
            <p><strong>3. Ziemia „opływająca mlekiem i miodem” (Wj 33:3):</strong> Obraz obfitych darów, które człowiek mógłby otrzymać bez żywej bliskości samego Dawcy.</p>
            <p><strong>4. „Lecz sam nie pójdę z tobą” (Wj 33:3):</strong> Najcięższa wiadomość po złotym cielcu — Bóg stawia przed Izraelem lustro, pokazując, co naprawdę znaczy utrata Jego bliskości.</p>
            <p><strong>5. „Bym cię w drodze nie wytracił” (Wj 33:3, 5):</strong> Lud twardego karku (<em>qasheh oref</em>) w bezpośrednim sąsiedztwie absolutnej świętości Boga byłby narażony na sąd; Boży dystans jest zarazem ostrzeżeniem i aktem miłosierdzia.</p>
            <p><strong>6. „Gdy lud usłyszał te złe wieści, zasmucił się” (Wj 33:4):</strong> Po raz pierwszy po grzechu cielca widać szczery ból z powodu groźby utraty obecności Boga, a nie tylko lęk przed karą.</p>
            <p><strong>7. Zdjęcie ozdób przy górze Horeb (Wj 33:4–6):</strong> Złote ozdoby (<em>adi</em>) były wcześniej tworzywem na bałwana (Wj 32:2–3); ich odłożenie stanowi czytelny znak upamiętania i żałoby.</p>
            <p><strong>8. „Abym wiedział, co mam ci uczynić” (Wj 33:5):</strong> Bóg uważnie bada postawę ludu; szczera pokuta otwiera przestrzeń dla miłosierdzia.</p>
            <p><strong>9. „Rozdzierajcie serca, a nie szaty” (Jl 2:12–13):</strong> W świetle całego Pisma zewnętrzny gest zdjęcia ozdób ma wartość tylko wtedy, gdy towarzyszy mu skrucha serca.</p>
          </div>
        </div>

        <!-- CZĘŚĆ II -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
            NAMIOT ZGROMADZENIA POZA OBOZEM I ROZMOWA TWARZĄ W TWARZ (WJ 33:7–11)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>10. Namiot rozbity „poza obozem, z dala od obozu” (Wj 33:7):</strong> Zanim wzniesiono właściwy Przybytek, obóz splamiony bałwochwalstwem nie był miejscem spotkania z Bogiem; świętość wymagała wyjścia na zewnątrz.</p>
            <p><strong>11. „Każdy, kto chciał się poradzić PANA” (Wj 33:7):</strong> Choć Bóg nie mieszkał w środku obozu, nie zamknął dostępu do siebie — każdy, kto Go szukał, mógł wyjść do Namiotu Zgromadzenia.</p>
            <p><strong>12. Lud powstaje i patrzy za Mojżeszem (Wj 33:8):</strong> Postawa całego zgromadzenia u drzwi własnych namiotów wyraża narodziny czci, uwagi i tęsknoty za obecnością PANA.</p>
            <p><strong>13. Słup obłoku zstępuje u wejścia (Wj 33:9):</strong> Bóg potwierdza obecność przy namiocie poza obozem widzialnym znakiem obłoku chwały.</p>
            <p><strong>14. Cały lud oddaje pokłon (Wj 33:10):</strong> Miejsce dawnego pokłonu przed złotym cielcem zajmuje teraz cicha cześć oddawana żywemu Bogu u wejścia każdego namiotu.</p>
            <p><strong>15. „Twarzą w twarz, jak człowiek rozmawia ze swoim przyjacielem” (Wj 33:11):</strong> Zwrot <em>panim el-panim</em> oznacza bezpośrednią, osobową bliskość w rozmowie (por. Lb 12:8), przy zachowaniu tajemnicy z w. 20.</p>
            <p><strong>16. Wyjątkowa rola Mojżesza jako pośrednika (Wj 33:11; Pwt 34:10):</strong> Nie powstał później w Izraelu prorok podobny do Mojżesza, którego PAN znałby twarzą w twarz.</p>
            <p><strong>17. „Jozue, syn Nuna, młodzieniec, nie opuszczał namiotu” (Wj 33:11):</strong> Przyszły następca Mojżesza dojrzewa najpierw w ciszy Bożej obecności, zanim obejmie przywództwo.</p>
            <p><strong>18. Przyjaźń rozciągnięta na uczniów Jezusa (J 15:15):</strong> To, co pod Synajem było niezwykłym przywilejem Mojżesza, w Nowym Testamencie Jezus ofiaruje swoim uczniom: „Nazwałem was przyjaciółmi”.</p>
          </div>
        </div>

        <!-- CZĘŚĆ III -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
            MODLITWA O BOŻĄ OBECNOŚĆ I OBIETNICA ODPOCZYNKU (WJ 33:12–17)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>19. „Nie oznajmiłeś mi, kogo poślesz ze mną” (Wj 33:12):</strong> Mojżesz wraca do zapowiedzi Anioła (w. 2) — nie wystarcza mu sama instrukcja podróży, chce wiedzieć, Kto będzie mu towarzyszyć.</p>
            <p><strong>20. „Znam cię po imieniu, znalazłeś też łaskę” (Wj 33:12):</strong> Podwójna podstawa śmiałości w modlitwie — Bóg zna człowieka osobiście i obdarza go niezasłużoną przychylnością (<em>chen</em>; por. Iz 43:1).</p>
            <p><strong>21. „Ukaż mi, proszę, twoją drogę, żebym cię poznał” (Wj 33:13):</strong> Celem próśb Mojżesza nie jest techniczna mapa pustyni, lecz głębsze poznanie samego Boga.</p>
            <p><strong>22. „Zważ także, że ten naród jest twoim ludem” (Wj 33:13):</strong> Wierny wstawiennik wiąże swój los z losem ludu i przypomina Bogu, że Izrael należy do Niego (por. Wj 32:7, 11).</p>
            <p><strong>23. „Moje oblicze pójdzie przed tobą i dam ci odpoczynek” (Wj 33:14):</strong> Słowo <em>panim</em> („oblicze/obecność”) łączy się z <em>nuach</em> („odpoczynek”) — prawdziwy pokój rodzi się z bliskości Boga.</p>
            <p><strong>24. „Jeśli twoje oblicze nie pójdzie z nami, nie wyprowadzaj nas stąd” (Wj 33:15):</strong> Lepiej zostać na pustyni z Bogiem niż wejść do ziemi obiecanej bez Niego.</p>
            <p><strong>25. Wyróżnik ludu Bożego (Wj 33:16):</strong> Tym, co odróżnia Izraela od wszystkich narodów ziemi, nie jest potęga ani bogactwo, lecz obecność żywego Boga pośród niego.</p>
            <p><strong>26. „Uczynię także to, o czym mówiłeś” (Wj 33:17):</strong> Bóg przychyla się do wstawiennictwa Mojżesza i rozciąga obietnicę swojej obecności z wodza na cały lud.</p>
            <p><strong>27. „Przed twoim obliczem pełnia radości” (Ps 16:11):</strong> Modlitwa Mojżesza wyznacza duchowy nurt całego Psałterza — serce szuka Bożego oblicza ponad wszystko inne (Ps 27:8).</p>
          </div>
        </div>

        <!-- CZĘŚĆ IV -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
            „UKAŻ MI, PROSZĘ, TWOJĄ CHWAŁĘ” I ROZPADLINA SKALNA (WJ 33:18–23)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>28. Najodważniejsza prośba Mojżesza (Wj 33:18):</strong> Po otrzymaniu obietnicy obecności Mojżesz nie poprzestaje na niej, lecz pragnie poznać samego Boga jeszcze głębiej.</p>
            <p><strong>29. „Cała moja dobroć przejdzie przed twoją twarzą” (Wj 33:19):</strong> Bóg odpowiada na prośbę o chwałę (<em>kavod</em>), utożsamiając ją ze swoją dobrocią (<em>tuv</em>) — majestat Boga jest pełen łaskawości.</p>
            <p><strong>30. „Wypowiem imię PANA przed tobą” (Wj 33:19):</strong> Chwała Boża zostaje objawiona przez Słowo obwieszczające imię i charakter Boga (co rozwinie Wj 34:6–7).</p>
            <p><strong>31. „Zmiłuję się, nad kim się zmiłuję” (Wj 33:19; Rz 9:15):</strong> Miłosierdzie i litość są suwerennym darem wolnego Boga, a nie zapłatą za zasługi.</p>
            <p><strong>32. „Nie może człowiek ujrzeć mnie i pozostać przy życiu” (Wj 33:20):</strong> Pełnia nieskrytej chwały Bożej przekracza wytrzymałość śmiertelnego, grzesznego człowieka.</p>
            <p><strong>33. „Oto miejsce przy mnie, staniesz na skale” (Wj 33:21):</strong> Bóg sam wyznacza bezpieczne miejsce blisko siebie — inicjatywa ochrony leży po stronie Boga.</p>
            <p><strong>34. Rozpadlina skalna i zakrywająca dłoń (Wj 33:22):</strong> Ten sam Bóg, przed którego chwałą człowiek nie może ostać się sam, staje się dłonią osłaniającą Mojżesza w szczelinie skały.</p>
            <p><strong>35. „Ujrzysz mnie od tyłu, ale moje oblicze nie będzie widziane” (Wj 33:23):</strong> Mojżesz ogląda ślad przechodzącej chwały; w tym życiu poznanie Boga jest prawdziwe, lecz częściowe (1 Kor 13:12).</p>
            <p><strong>36. „Tą skałą był Chrystus” (1 Kor 10:4):</strong> Nowy Testament ukazuje skałę pustyni jako zapowiedź Chrystusa, w którym znajdujemy bezpieczne schronienie.</p>
          </div>
        </div>

        <!-- CZĘŚĆ V -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
            WYPEŁNIENIE W CHRYSTUSIE — CHWAŁA NA OBLICZU JEZUSA
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>37. „Słowo stało się ciałem i zamieszkało wśród nas” (J 1:14):</strong> Dosłownie: rozbiło namiot — w Jezusie Bóg idzie z nami jako Emmanuel.</p>
            <p><strong>38. „Oglądaliśmy jego chwałę” (J 1:14):</strong> To, o co prosił Mojżesz, uczniowie oglądali z bliska w Jezusie, pełnym łaski i prawdy.</p>
            <p><strong>39. Jednorodzony Syn objawił Ojca (J 1:17–18):</strong> Choć nikt nie mógł ujrzeć oblicza Boga i żyć (Wj 33:20), Syn stał się doskonałym objawieniem serca Ojca.</p>
            <p><strong>40. Poznanie chwały Bożej na obliczu Jezusa Chrystusa (2 Kor 4:6):</strong> Światło Ewangelii pozwala nam bezpiecznie patrzeć na Bożą chwałę w Zbawicielu.</p>
            <p><strong>41. Mojżesz na górze przemienienia (Mt 17:1–3):</strong> Mojżesz stanął obok przemienionego Jezusa i oglądał chwałę Syna — jego prośba z Wj 33 została wysłuchana w Chrystusie.</p>
            <p><strong>42. „Dam ci odpoczynek” spełnione w Jezusie (Mt 11:28; Hbr 4:9–10):</strong> Zaproszenie Jezusa przenosi obietnicę z Wj 33:14 na każdego utrudzonego człowieka.</p>
            <p><strong>43. „Wyjdźmy więc do niego poza obóz” (Hbr 13:12–13):</strong> Tak jak szukający PANA wychodzili do namiotu poza obozem (Wj 33:7), tak wierzący wychodzą do Jezusa cierpiącego poza bramą.</p>
            <p><strong>44. „Ja jestem z wami przez wszystkie dni” (Mt 28:20):</strong> Obietnica obecności, o którą błagał Mojżesz, dana każdemu uczniowi aż do skończenia świata.</p>
            <p><strong>45. „I będą oglądać jego oblicze” (Ap 22:4):</strong> To, czego Mojżesz nie mógł zobaczyć pod Synajem, zbawieni zobaczą w wieczności bez zasłony!</p>
          </div>
        </div>`;

html = html.replace(
  /<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/,
  `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">\n        ${exegesis63}\n        </div>\n      </section>\n\n      <!-- ── JEZUS W CENTRUM ── -->`
);

// 5.9 Jezus w Centrum (z poprawnym otwierającym <h3>!)
const jesus63 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Oblicze Boga, Nasza Skała i Przyjaciel, Który Idzie z Nami
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            <strong>1. Jezus Chrystus — Słowo, Które Rozbiło Namiot Wśród Nas (Wj 33:3, 7; J 1:14; Mt 1:23):</strong> Podczas gdy pod Synajem Bóg ostrzegał, że sam nie pójdzie pośród ludu, w Jezusie Chrystusie Bóg przyszedł jako Emmanuel — „Bóg z nami” — i rozbił swój namiot pośród ludzi.
          </p>
          <p>
            <strong>2. Jezus Chrystus — Chwała Boga Widziana na Jego Obliczu (Wj 33:18–20; J 1:14, 18; 2 Kor 4:6):</strong> Nikt nie może ujrzeć nieskrytego oblicza Boga i żyć, lecz Bóg zajaśniał w naszych sercach poznaniem swojej chwały właśnie na obliczu Jezusa Chrystusa.
          </p>
          <p>
            <strong>3. Jezus Chrystus — Przyjaciel, Który Rozmawia z Nami Otwarcie (Wj 33:11; J 15:15):</strong> Wyjątkowy przywilej Mojżesza, z którym PAN rozmawiał jak z przyjacielem, został w Chrystusie otwarty dla każdego ucznia trwającego w Jego Słowie.
          </p>
          <p>
            <strong>4. Jezus Chrystus — Skała, w Której Rozpadlinie Znajdujemy Schronienie (Wj 33:21–22; 1 Kor 10:4; Kol 3:3):</strong> Jak Mojżesz został ukryty w szczelinie skały pod dłonią Boga, tak nasze życie jest bezpiecznie ukryte z Chrystusem w Bogu.
          </p>
          <p>
            <strong>5. Jezus Chrystus — Ten, Który Daje Obiecany Odpoczynek (Wj 33:14; Mt 11:28–29; Hbr 4:9–10):</strong> Obietnica „Moje oblicze pójdzie przed tobą i dam ci odpoczynek” staje się osobistym zaproszeniem Jezusa do każdego utrudzonego serca.
          </p>
          <p>
            <strong>6. Jezus Chrystus — Towarzysz na Wszystkie Dni i Cel Naszej Nadziei (Wj 33:15–16; Mt 28:20; Ap 22:4):</strong> Zmartwychwstały Pan idzie z Kościołem przez wszystkie dni aż do wieczności, w której zbawieni będą oglądać Jego oblicze bez zasłony.
          </p>
          <div class="pt-2">
            <a href="/mojabiblia?book=EXO&chapter=33" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 text-xs font-extrabold uppercase tracking-wider hover:from-amber-400 hover:to-amber-500 transition shadow-lg min-h-[44px]">
              <i class="fa-solid fa-book-open"></i>
              <span>Czytaj ${READING}</span>
            </a>
          </div>
        </div>`;

html = html.replace(
  /(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/,
  `$1${jesus63}\n      $2`
);

// 5.10 Sprawdź w Biblii (12 zestawień z pytaniami)
const compare63 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Sprawdź w Biblii — 12 Wersetów Porównawczych (${READING})
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 33:3 → Mt 1:23 (Emmanuel — Bóg z nami)</strong>: Dlaczego obietnica ziemi bez obecności Boga była tak bolesna i jak Bóg rozwiązał problem naszej niegodności w Chrystusie?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 33:4–6 → Jk 4:8–10 (Uniżcie się przed Panem)</strong>: Na czym polega różnica między pustym lękiem przed konsekwencjami a prawdziwym smutkiem prowadzącym do upamiętania?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 33:7 → Hbr 13:12–13 (Wyjdźmy do Niego poza obóz)</strong>: Dlaczego Namiot Zgromadzenia stanął poza obozem i co dziś oznacza wyjście do Jezusa poza zgiełk świata?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 33:9 → Łk 9:34–35 (Obłok na górze przemienienia)</strong>: Co łączy słup obłoku u wejścia do namiotu z głosem Ojca z obłoku nad Synem na górze przemienienia?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 33:11 → J 15:15 (Nazwałem was przyjaciółmi)</strong>: Jakie warunki według Ewangelii Jana towarzyszą przyjaźni z Jezusem i jak buduje się ją w codzienności?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 33:12, 17 → J 10:3, 14 (Pasterz zna swoje owce po imieniu)</strong>: Co zmienia w Twojej modlitwie pewność, że Bóg zna Cię po imieniu?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 33:13 → J 14:6 (Ja jestem drogą, prawdą i życiem)</strong>: W jaki sposób modlitwa Mojżesza „ukaż mi swoją drogę, żebym cię poznał” wypełnia się w Jezusie?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 33:14 → Mt 11:28 (Ja wam dam odpoczynek)</strong>: Dlaczego odpoczynek duszy jest nierozłącznie związany z chodzeniem przed Bożym obliczem?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 33:15–16 → 2 Kor 6:16 (Jesteśmy świątynią Boga żywego)</strong>: Co powinno dziś wyróżniać lud Boży spośród otoczenia według obu tych fragmentów?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 33:18 → J 1:14 (Oglądaliśmy jego chwałę)</strong>: W jakich czynach i słowach Jezusa uczniowie zobaczyli chwałę pełną łaski i prawdy?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 33:20 → J 1:18; J 14:9 (Kto widzi Syna, widzi Ojca)</strong>: Jak Jezus godzi niedostępność Bożego oblicza dla śmiertelnego człowieka z pragnieniem poznania Ojca?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Wj 33:22 → 1 Kor 10:4 (Tą skałą był Chrystus)</strong>: Dlaczego człowiek nie może ostać się przed świętym Bogiem o własnych siłach i potrzebuje schronienia w Skale?</div>
        </div>`;

html = html.replace(
  /(<!-- ── SPRAWDŹ W BIBLII ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-magnifying-glass"><\/i>\s*<span>Porównaj wersety we własnym Piśmie Świętym<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── PRAWDA NA DZIŚ ── -->)/,
  `$1${compare63}\n      $2`
);

// 5.11 Prawda na dziś
const truth63 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          8 Prawd z Dnia 63 — obecność Boga, odpoczynek i Jego chwała — co zmienia się w moim patrzeniu
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. Boże dary bez Bożej obecności nie wystarczą:</strong> Mojżesz wolał pustynię z Bogiem niż ziemię obiecaną bez Niego.</p>
          <p>• <strong>2. Prawdziwy żal za grzech widać w czynach:</strong> Lud odłożył ozdoby, z których wcześniej uczynił bożka.</p>
          <p>• <strong>3. Bóg pozostaje dostępny dla każdego, kto Go szuka:</strong> „Każdy, kto chciał się poradzić PANA, wychodził do namiotu”.</p>
          <p>• <strong>4. Bóg pragnie relacji z człowiekiem, nie tylko chłodnej procedury:</strong> Rozmawiał z Mojżeszem twarzą w twarz jak z przyjacielem.</p>
          <p>• <strong>5. Bóg zna Cię po imieniu:</strong> Twoja modlitwa trafia do Kogoś, kto zna Cię osobiście i obdarza łaską.</p>
          <p>• <strong>6. Obecność Boga daje prawdziwy odpoczynek:</strong> „Moje oblicze pójdzie przed tobą i dam ci odpoczynek”.</p>
          <p>• <strong>7. Chwała Boga objawia się przede wszystkim jako dobroć i miłosierdzie:</strong> Majestat Pana nie miażdży skruszonego serca, lecz osłania je swoją dłonią.</p>
          <p>• <strong>8. Chwałę, której Mojżesz nie mógł zobaczyć w pełni, oglądamy na obliczu Jezusa Chrystusa (2 Kor 4:6).</strong></p>
        </div>`;

html = html.replace(
  /(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/,
  `$1${truth63}\n      $2`
);

// 5.12 Pomyśl
const questions63 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Refleksja Osobista — Spójrz w Światło Słowa (${READING})
        </h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Czy w Twoim życiu bardziej zależy Ci na Bożych darach i rozwiązanych problemach, czy na żywej obecności samego Boga?</p>
          <p>2. Czy masz swój codzienny „namiot spotkania” — stałe miejsce i czas bez rozproszeń, w którym szukasz PANA?</p>
          <p>3. Co zmienia w Twojej modlitwie świadomość, że Bóg chce rozmawiać z Tobą jak z przyjacielem, a nie tylko wydawać rozkazy?</p>
          <p>4. Przed jaką drogą, rozmową lub decyzją stoisz dzisiaj, gdzie musisz powiedzieć: „Jeśli Ty nie pójdziesz ze mną, nie chcę iść sam”?</p>
          <p>5. Czy w swojej modlitwie prosisz Boga wyłącznie o instrukcje na dziś, czy także — jak Mojżesz — o głębsze poznanie Jego samego (Wj 33:13)?</p>
          <p>6. W jakim obszarze życia czujesz dziś największe zmęczenie i potrzebujesz odpoczynku płynącego z Bożej obecności (Wj 33:14)?</p>
          <p>7. Jakie dowody Bożej dobroci widziałeś w ostatnim czasie i w jaki sposób ukazują Ci one Jego chwałę?</p>
          <p>8. Co zmienia w Twoim patrzeniu na Boga prawda, że Jego chwała jaśnieje na obliczu Jezusa Chrystusa i że w Nim jesteś bezpieczny jak w rozpadlinie skalnej?</p>
        </div>`;

html = html.replace(
  /(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/,
  `$1${questions63}\n      $2`
);

// 5.13 Quiz nagłówek
html = html.replace(/20 Pytań z Wj 32 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Wj 33 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Wj 32/g, `Po przeczytaniu Wj 33`);

// 5.14 Twoja decyzja
const decision63 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Wybierz Bożą Obecność Ponad Wszystko!
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            Trzydziesty trzeci rozdział Księgi Wyjścia pokazuje człowieka, który rozumie, co jest najcenniejsze w życiu wiary. Mojżesz mógł otrzymać ziemię opływającą mlekiem i miodem oraz pomoc Anioła, a jednak odmówił drogi bez obecności samego Boga: „Jeśli twoje oblicze nie pójdzie z nami, nie wyprowadzaj nas stąd”. A gdy usłyszał obietnicę odpoczynku, poprosił o jeszcze głębsze poznanie Pana: „Ukaż mi, proszę, twoją chwałę”.
          </p>
          <p>
            Podejmij dziś świadomą decyzję: nie zadowalaj się samymi darami Boga ani pośpieszną religijnością. Wyznacz swój „namiot spotkania”, odłóż to, co odciąga Twoje serce od PANA, i szukaj Jego chwały oraz odpoczynku na obliczu Jezusa Chrystusa — w Słowie, w modlitwie i w każdej decyzji dnia!
          </p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">
              „Panie Jezu Chryste, w Tobie oglądam chwałę i dobroć Ojca! Nie chcę iść żadną drogą bez Twojej obecności. Idź przed moim obliczem w każdym zadaniu tego dnia, bądź moim schronieniem w rozpadlinie skalnej i daj mojemu sercu odpoczynek w Tobie!”
            </p>
          </div>
        </div>`;

html = html.replace(
  /(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/,
  `$1${decision63}\n      $2`
);

// 5.15 Modlitwa (3 akapity wg Wytycznych GPT)
html = html.replace(/<span>Modlitwa na 1 grudnia<\/span>/g, `<span>Modlitwa na 2 grudnia</span>`);
const prayer63 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Modlitwa o Bożą Obecność, Odpoczynek i Poznanie Jego Chwały
        </h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          <p>
            Wszechmogący Ojcze w niebie! Dziękujemy Ci za trzydziesty trzeci rozdział Księgi Wyjścia — za to, że po ludzkim upadku nie przekreślasz swojej obietnicy, za Namiot Zgromadzenia poza obozem, za rozmowę twarzą w twarz jak z przyjacielem oraz za bezcenną obietnicę: „Moje oblicze pójdzie przed tobą i dam ci odpoczynek”. Dziękujemy Ci, że Twoja chwała objawia się w całej Twojej dobroci i miłosierdziu.
          </p>
          <p>
            Przepraszamy Cię, Panie, za dni, w których bardziej zależało nam na Twoich darach, sukcesie i wygodzie niż na Tobie samym. Przepraszamy za „ozdoby” pychy i rozproszenia, które odciągają nas od cichego spotkania z Tobą, oraz za próby kroczenia przez obowiązki o własnych siłach, bez pytania, czy Ty idziesz z nami.
          </p>
          <p>
            Panie Jezu Chryste, Ty jesteś Słowem, które rozbiło swój namiot wśród nas, i Skałą, w której rozpadlinie znajdujemy bezpieczne schronienie. Oświeć nasze serca poznaniem Bożej chwały na Twoim obliczu, prowadź nas przez całą tę środę, daj nam głęboki odpoczynek i uczyń nas ludem wyróżnionym wyłącznie przez Twoją żywą obecność. Amen!
          </p>
        </div>`;

html = html.replace(
  /(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/,
  `$1${prayer63}\n      $2`
);

// 5.16 Zadania na dziś (7 zadań)
const tasks63 = `<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>1. Przeczytaj cały rozdział Wj 33:1–23 w przekładzie UBG i podkreśl słowa „Moje oblicze pójdzie przed tobą i dam ci odpoczynek”.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>2. Wyznacz dziś swój „namiot spotkania”: konkretne miejsce i 15 minut wyłącznie z Bogiem, bez telefonu i rozproszeń.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>3. Powtórz w modlitwie słowa Mojżesza: „Jeśli twoje oblicze nie pójdzie z nami, nie wyprowadzaj nas stąd” — w konkretnej sprawie, która jest dziś przed Tobą.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>4. Zapisz trzy dowody Bożej dobroci, które widziałeś w ostatnim tygodniu, i podziękuj za nie przed Bogiem.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>5. Przeczytaj J 1:14–18 oraz 2 Kor 4:6 i zauważ, jak chwała Chrystusa zmienia Twoje spojrzenie na dzisiejsze trudności.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>6. Rozwiąż wszystkie 20 pytań quizu z Wj 33, aby utrwalić historię Namiotu Zgromadzenia, modlitwy Mojżesza i rozpadliny skalnej.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>7. Oznacz Dzień 63 jako ukończony i podziel się tą lekcją z kimś, kto czuje się dziś zmęczony i potrzebuje Bożego odpoczynku.</span>
          </label>`;

html = html.replace(
  /(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/,
  `$1${tasks63}\n        $2`
);

// 5.17 Zapowiedź: Jutro (Dzień 64)
const tomorrow63 = `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
        <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
          JUTRO — 3 GRUDNIA 2026
        </div>
        <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
          DZIEŃ 64 — NOWE TABLICE I IMIĘ PANA: „BÓG MIŁOSIERNY I LITOŚCIWY” (Wj 34:1–35)
        </h3>
        <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4 font-serif">
          Dzień 64: W trzydziestym czwartym rozdziale Księgi Wyjścia Mojżesz wyciosa nowe tablice, a PAN przejdzie przed nim, wołając: „PAN, PAN, Bóg miłosierny i litościwy, nieskory do gniewu, a bogaty w miłosierdzie i prawdę” — i zobaczymy, jak zajaśniała twarz Mojżesza!
        </p>
        <div class="flex items-center gap-3 flex-wrap">
          <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
            <span>Dostępne od północy (3 grudnia 2026)</span>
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
  `<!-- ── ZAPOWIEDŹ: JUTRO ── -->\n      ${tomorrow63}`
);

// 5.18 JavaScript: QUIZ_DATA (20 pytań), DAY_KEY, completeDay63, TTS
const quizJsItems = quizItems.map(({ q, a, c }) => ({ q, a, c }));
const quizData63 = `// ── QUIZ LOGIC (20 PYTAŃ Z WJ 33:1–23) ──\n    const QUIZ_DATA = ${JSON.stringify(quizJsItems, null, 6)};`;

html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData63);
html = html.replace(
  /Doskonale! Znasz na wskroś 32\. rozdział Księgi Wyjścia!/g,
  `Doskonale! Znasz na wskroś 33. rozdział Księgi Wyjścia!`
);

html = html.replace(/kc_day62_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day62'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay62/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 62 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 62 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(
  /new SpeechSynthesisUtterance\("[^"]+"\)/,
  `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Wyjścia 33:14.")`
);

// Zapis 4 ścieżek Clean URLs w Akademii i Kursach dla Dnia 63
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
console.log('✅ Zapisano 4 ścieżki Clean URLs dla Dnia 63.');

// Zapis / synchronizacja paczki przedpublikacyjnej w kolejka-publikacji/kurs-codzienny/2026-12-02/
fs.mkdirSync(path.join(QUEUE_DIR, 'obrazy'), { recursive: true });
if (!fs.existsSync(queueImgPath)) {
  fs.copyFileSync(repoImgPath, queueImgPath);
}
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
        opis: 'Mojżesz rozmawia z PANEM w Namiocie Zgromadzenia twarzą w twarz, prosi o Bożą obecność i o ukazanie chwały, a Bóg stawia go w rozpadlinie skalnej (Wj 33:1–23)',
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
