#!/usr/bin/env node
/**
 * Generator Dnia 87 Kursu Codziennego „Z Biblią za Pan Brat” (26 grudnia 2026 r., Sobota / Szabat)
 * TRZECIA KSIĘGA MOJŻESZOWA (KSIĘGA KAPŁAŃSKA) — Rozdział 17 (Kpł 17:1–16, Biblia Christian Culture BCC)
 *
 * Generuje komplet materiałów według Wytycznych GPT (12 obowiązkowych sekcji, 45 pkt egzegetycznych,
 * chrystocentryzm, studium porównawcze, 20 pytań quizu z odpowiedziami, decyzja, modlitwa, 7 zadań)
 * oraz Standardu Antigravity (pakiet 5 wersji rozważań, DOCX na Google Drive, Pulpit i do kolejki,
 * 4 ścieżki Clean URLs w Akademii oraz paczka bufora kolejka-publikacji/kurs-codzienny/2026-12-26/).
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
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
const DAY_NUM = 87;
const PREV_DAY = 86;
const NEXT_DAY = 88;
const DATE_STR = '2026-12-26';
const DATE_FORMATTED = '26 GRUDNIA 2026 R. (SOBOTA)';
const DATE_SHORT_UPPER = '26 GRUDNIA 2026 • SOBOTA';
const BOOK = 'TRZECIA KSIĘGA MOJŻESZOWA';
const BOOK_SUB = 'Księga Kapłańska';
const READING = 'Kpł 17:1–16';
const TITLE = 'ŚWIĘTOŚĆ KRWI I JEDNO MIEJSCE OFIARY';
const SUBTITLE =
  'Jedno miejsce składania ofiar u wejścia do Namiotu Spotkania, wyłączność dla PANA, głęboka teologia krwi jako nośnika życia oraz zakaz spożywania krwi — proroczy fundament jedynej ofiary Jezusa Mesjasza (Kpł 17:1–16; Hbr 9:12, 22; Hbr 13:12)';
const MEMORY_REF = 'Trzecia Księga Mojżeszowa 17:11 (BCC)';
const MEMORY_VERSE_QUOTE =
  'Bo dusza ciała jest we krwi, a Ja dałem ją wam na ołtarzu, aby dokonywać przebłagania za wasze dusze, bo krew dokonuje przebłagania przez duszę.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'Siedemnasty rozdział Trzeciej Księgi Mojżeszowej (Księgi Kapłańskiej) otwiera drugą część księgi — Kodeks Świętości (Kpł 17–26) — bezpośrednio po liturgii Wielkiego Dnia Przebłagania z rozdziału szesnastego (Kpł 17:1–16, BCC). W szesnastu zwięzłych, lecz niezwykle doniosłych wersetach Bóg ustanawia dwie nierozerwalne zasady przymierza: po pierwsze, wszystkie ofiary wspólnoty i całopalenia zarówno tubylca, jak i przybysza muszą być przynoszone wyłącznie do jednego wyznaczonego miejsca — przed wejście do Namiotu Spotkania, aby położyć kres samowolnym ofiarom „na otwartym polu” i duchowemu nierządowi wobec „kozłów” (w. 1–9). Po drugie, Bóg objawia powód absolutnego zakazu spożywania krwi: „Bo dusza ciała jest we krwi, a Ja dałem ją wam na ołtarzu, aby dokonywać przebłagania za wasze dusze, bo krew dokonuje przebłagania przez duszę” (w. 11, BCC). Krew nie należy do ludzkiego stołu, lecz do Bożego ołtarza jako znak życia darowanego na okup za duszę. Cały ten rozdział kieruje nasz wzrok na Golgotę i do Listu do Hebrajczyków: istnieje tylko jeden ołtarz zbawienia — krzyż Jezusa Mesjasza — i tylko Jego drogocenna krew raz na zawsze oczyszcza sumienie i otwiera nam drogę do Ojca (Hbr 9:12, 22; 1 P 1:18–19; J 14:6)!';

const IMG_FILENAME = 'kc_day_87_swietosc_krwi_jedno_miejsce.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2026) — Biblia Christian Culture (Kpł 17:1–16)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const bccLev17 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bcc/chapters/LEV/017.json'), 'utf8'));
if (!bccLev17.verses || bccLev17.verses.length !== 16) {
  throw new Error(`Nieoczekiwana liczba wersetów w data/bcc/chapters/LEV/017.json: ${bccLev17.verses?.length}`);
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const renderPericopeVerses = (start, end) =>
  bccLev17.verses
    .filter((v) => v.number >= start && v.number <= end)
    .map((v) => `            <p class="mb-2"><span class="verse-num">${v.number}</span>${escapeHtml(v.text.trim())}</p>`)
    .join('\n');

// ── WERSJA 1 (TTS): ZERO CYFR, ZERO ZNAKÓW MARKDOWNOWYCH ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Osiemdziesiąty Siódmy

Czy zastanawiałeś się kiedyś, dlaczego w siedemnastym rozdziale Trzeciej Księgi Mojżeszowej Bóg tak stanowczo zakazał składania ofiar poza wejściem do Namiotu Spotkania i wyjaśnił tajemnicę krwi słowami: bo dusza ciała jest we krwi, a Ja dałem ją wam na ołtarzu — i w jaki sposób te szesnaście wersetów zapowiada jedyny ołtarz Golgoty oraz drogocenną krew Pana Jezusa Mesjasza?

Zatrzymaj się na chwilę w ten sobotni poranek, dwudziestego szóstego grudnia dwa tysiące dwudziestego szóstego roku. Wczoraj, w Dniu Przebłagania z szesnastego rozdziału, oglądaliśmy arcykapłana wchodzącego w białym lnie za zasłonę. Dziś przekraczamy próg drugiej części Księgi Kapłańskiej, nazywanej Kodeksem Świętości! Skoro Bóg przebaczył nam i oczyścił nas przed Swoim obliczem, jak mamy teraz żyć na co dzień? Tato, dziękujemy Ci, że uczysz nas czci dla każdego daru życia i strzeżesz naszych serc przed fałszywymi ołtarzami tego świata!

Rozważmy ten rozdział w trzech jasnych obrazach. Po pierwsze, w wersetach od pierwszego do dziewiątego Bóg ustanawia jedno jedyne miejsce ofiary: wejście do Namiotu Spotkania, przed Przybytkiem PANA. Dotychczas niektórzy Izraelici składali ofiary na otwartym polu i zaczęli oddawać cześć kozłom, czyli pustynnym bożkom, co Pismo nazywa wprost duchowym nierządem. Bóg chroni swój lud przed rozproszeniem kultu i bałwochwalstwem! Dotyczy to na równi rodowitego Izraelity i przybysza mieszkającego pośród ludu. W Nowym Przymierzu tę samą prawdę wyraża Pan Jezus: Ja jestem drogą i prawdą, i życiem; nikt nie przychodzi do Ojca inaczej, jak tylko przeze Mnie! Nie ma wielu równorzędnych dróg zbawienia na otwartym polu ludzkich pomysłów — istnieje jeden ołtarz łaski, krzyż Jezusa Mesjasza!

Po drugie, w wersetach od dziesiątego do dwunastego pojawia się jedno z najważniejszych zdań teologicznych całego Starego Testamentu: Bo dusza ciała jest we krwi, a Ja dałem ją wam na ołtarzu, aby dokonywać przebłagania za wasze dusze, bo krew dokonuje przebłagania przez duszę. Dlaczego Bóg zakazał spożywania krwi? Ponieważ krew nie jest zwykłym płynem ani kulinarnym dodatkiem — w biblijnym ujęciu jest widzialnym znakiem życia danego od Stwórcy oraz świętym narzędziem odkupienia na ołtarzu! To nie człowiek wymyślił przebłaganie, lecz sam Bóg mówi: Ja dałem ją wam na ołtarzu! Zbawienie jest od początku do końca inicjatywą miłującego Boga!

Po trzecie, w wersetach od trzynastego do szesnastego prawo obejmuje nawet codzienne polowanie i posiłki z dala od obozu. Gdy Izraelita albo przybysz upolował czystą zwierzynę łowną lub ptaka, musiał wylać krew i przykryć ją ziemią, okazując szacunek Dawcy życia. A gdyby ktoś zjadł padlinę albo zwierzę rozszarpane, musiał wyprać szaty i wykąpać się w wodzie, aby zachować czystość przed Bogiem. List do Hebrajczyków przypomina nam dzisiaj, że bez przelania krwi nie ma przebłagania — ale nie chodziło o krew byków czy kozłów, lecz o krew Jezusa Mesjasza, która oczyszcza nasze sumienie od martwych dzieł, byśmy służyli Bogu żywemu!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Bo dusza ciała jest we krwi, a Ja dałem ją wam na ołtarzu, aby dokonywać przebłagania za wasze dusze, bo krew dokonuje przebłagania przez duszę.” (Trzecia Księga Mojżeszowa, rozdział siedemnasty, werset jedenasty, Biblia Christian Culture)

Zadanie Taktyczne:
Przeczytaj dziś cały siedemnasty rozdział Trzeciej Księgi Mojżeszowej oraz dziewiąty i trzynasty rozdział Listu do Hebrajczyków w przekładzie Biblia Christian Culture. Zastanów się, czy w Twoim życiu nie pojawiły się jakieś ołtarze na otwartym polu — sprawy, którym składasz czas i zaufanie zamiast Chrystusowi — i złóż je dzisiaj przed jednym Panem!

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
PANIE nasz i Zbawicielu, Jezu Mesjaszu! Dziękujemy Ci za słowo z siedemnastego rozdziału Trzeciej Księgi Mojżeszowej, które objawia świętość życia i moc Twojej krwi danej nam na ołtarzu z miłości Ojca. Przepraszamy za każde chwile, gdy nasze serce błądziło po otwartym polu ludzkich złudzeń i szukało pocieszenia poza Twoją obecnością. Obmyj nasze sumienia z martwych dzieł, naucz nas wdzięczności za każdy oddech i spraw, abyśmy całym życiem oddawali chwałę Tobie — jedynej Drodze, Prawdzie i Życiu. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Buduj swoje życie na fundamencie Słowa Bożego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Szanuj świętość ludzkiego życia, chroń serce przed duchowym rozproszeniem i opowiadaj innym o jedynym ołtarzu łaski w Jezusie Mesjaszu.

Błogosławieństwo:
Niech pokój Jezusa Mesjasza, czystość sumienia obmytego Jego krwią i głęboki szacunek dla Bożego daru życia towarzyszą Ci przez całą dzisiejszą sobotę. Błogosławionego dnia! Podaj dalej.`;

if (/\d/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera cyfry!');
}
if (/[*_#`]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera znaki Markdown!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 87 (26 grudnia 2026 r., Sobota)
📖 Trzecia Księga Mojżeszowa (Kpł 17:1–16, BCC): Świętość Krwi i Jedno Miejsce Ofiary

Dlaczego Bóg w Kpł 17 zakazał składania ofiar „na otwartym polu”, nakazał przychodzić wyłącznie do wejścia do Namiotu Spotkania i ogłosił: „Bo dusza ciała jest we krwi, a Ja dałem ją wam na ołtarzu”?

W 87. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) czytamy 17. rozdział Księgi Kapłańskiej w przekładzie Biblia Christian Culture (Kpł 17:1–16: https://polskieradio.cc/biblia-christian-culture/3-mojzeszowa/17/tekst). Odkryj 3 filary tej lekcji:
1️⃣ Jedno miejsce ofiary i ochrona przed bożkami (Kpł 17:1–9): Wszelkie ofiary tubylca i przybysza musiały trafiać przed wejście do Namiotu Spotkania, by Izrael nie błądził „na otwartym polu”, składając ofiary kozłom. W Nowym Przymierzu mamy jeden ołtarz łaski — krzyż Jezusa Mesjasza (J 14:6; Hbr 13:10–13)!
2️⃣ „Dusza ciała jest we krwi” — dar Boga na ołtarzu (Kpł 17:10–12): Krew jest nośnikiem życia i wyłącznym środkiem przebłagania: „Ja dałem ją wam na ołtarzu, aby dokonywać przebłagania za wasze dusze” (w. 11). To Bóg daje krew na okup, a w pełni wypełnia to Jezus własną krwią (Hbr 9:12, 22; Rz 3:25)!
3️⃣ Szacunek dla życia nawet w codziennym posiłku (Kpł 17:13–16): Myśliwy wylewał krew zwierzyny i przykrywał ją ziemią, a zjedzenie padliny wymagało wyprania szat i kąpieli — cześć wobec Stwórcy sięga aż po nasz stół (por. Dz 15:20, 29).

Jezus mówi dziś do Ciebie (BCC):
• „Bo dusza ciała jest we krwi, a Ja dałem ją wam na ołtarzu, aby dokonywać przebłagania za wasze dusze, bo krew dokonuje przebłagania przez duszę.” (Kpł 17:11, BCC)
• „I niemal wszystko krwią jest oczyszczane według Prawa, a bez przelania krwi nie ma przebaczenia.” (Hbr 9:22, BCC)

Zadanie Taktyczne:
• Czytaj: Kpł 17:1–16 (BCC) oraz Hbr 9:11–14, 22; Hbr 13:10–13; Rz 3:24–25 i Dz 15:20, 29.
• Wierz: Zbawienie nie spoczywa na wielu ludzkich ołtarzach — krew Jezusa Mesjasza raz na zawsze oczyszcza Twoje sumienie!
• Działaj: Odłóż dziś jedną sprawę, której ufasz bardziej niż Bogu („ołtarz na otwartym polu”), i okaż szacunek darowi życia oraz pokoju w swoim domu.

Studiuj pełny tekst BCC, 10 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-87

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 87 (Kpł 17:11 BCC / Hbr 9:22): Jedno miejsce ofiary i świętość krwi — Bóg dał nam krew Jezusa na ołtarzu dla oczyszczenia duszy! Czytaj: polskieradio.cc/akademia/kurscodzienny/dzien-87`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi dziedziniec starożytnego Namiotu Spotkania na pustyni Synaj o złotym brzasku: miedziany ołtarz z czterema rogami tuż przed zasłoną Przybytku, delikatny obłok dymu kadzielnego wznoszący się w promieniach porannego słońca, miedziana misa i czyste lniane szaty kapłańskie na tle obozu Izraela (Kpł 17:4–6, 11). Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 87: ŚWIĘTOŚĆ KRWI I JEDNO MIEJSCE OFIARY (KPŁ 17:1–16)”.

[INTRO: OD DNIA PRZEBŁAGANIA DO ŚWIĘTEJ CODZIENNOŚCI]
Noemi: Błogosławionej soboty dwudziestego szóstego grudnia! Witamy Was bardzo serdecznie w studiu Christian Culture TV w osiemdziesiątym siódmym dniu naszego codziennego kursu „Z Biblią za Pan Brat”. Wczoraj w szesnastym rozdziale Księgi Kapłańskiej stanęliśmy w samym centrum księgi podczas Wielkiego Dnia Przebłagania, a dziś otwieramy rozdział siedemnasty — początek wielkiego Kodeksu Świętości w Biblii Christian Culture!
Sara: Witaj Noemi, witamy Was drodzy widzowie! Zwróćmy uwagę na tę kolejność: najpierw Bóg w Kpł 16 dokonuje przebłagania i oczyszczenia ludu, a dopiero potem w Kpł 17–26 uczy, jak ma wyglądać życie odkupionego narodu! W szesnastu wersetach rozdziału siedemnastego mamy dwa potężne przykazania o życiu i czci Boga: jedno wyznaczone miejsce ofiary u wejścia do Namiotu Spotkania oraz absolutna świętość krwi jako nośnika życia!

[ANALIZA PROBLEMOWA: KONIEC Z OŁTARZAMI NA OTWARTYM POLU ORAZ TEOLOGIA KRWI]
Noemi: Spójrzmy najpierw na wersety 1–9. Dlaczego Bóg zakazał zarzynania zwierząt ofiarnych w obozie albo poza obozem bez przyniesienia ich przed wejście do Namiotu Spotkania? Werset 5 i 7 odkrywają gorzką prawdę o ludzkim sercu: Izraelici zaczęli składać swoje ofiary „na otwartym polu”... „kozłom, za którymi uprawiają nierząd” (*seirim*, H8163)! Gdy oddawanie czci Bogu odrywa się od centrum wyznaczonego przez Słowo Boże, człowiek błyskawicznie wpada w bałwochwalstwo i prywatne religie według własnego gustu!
Sara: A teraz zobaczmy werset 11 — jeden z najbardziej przełomowych wersetów całej Biblii w przekładzie Biblia Christian Culture: „Bo dusza ciała jest we krwi, a Ja dałem ją wam na ołtarzu, aby dokonywać przebłagania za wasze dusze, bo krew dokonuje przebłagania przez duszę”! Zwróćcie uwagę na słowa: **„Ja dałem ją wam na ołtarzu”**! To nie człowiek wymyślił ofiarę, aby przekupić Boga — to sam Bóg wyznaczył ołtarz i podarował środek pojednania! I dokładnie dlatego ani Izraelita, ani przybysz nie mógł traktować krwi jak zwykłego pokarmu: krew należy do ołtarza i życia, a nawet myśliwy na polowaniu musiał ją wylać i przykryć ziemią (w. 13)!

[SŁOWO ROZKAZU: JEDEN OŁTARZ GOLGOTY I KREW NOWEGO PRZYMIERZA]
Noemi: Jak pięknie ten rozdział prowadzi nas do Pana Jezusa! W J 14:6 Jezus mówi wprost: „Ja jestem drogą i prawdą, i życiem. Nikt nie przychodzi do Ojca inaczej, jak tylko przeze Mnie”. A w Hbr 9:12 i 22 czytamy: „bez przelania krwi nie ma przebaczenia”, lecz Mesjasz „przez własną krew wszedł raz na zawsze do świętych, znalazłszy wieczne odkupienie”!
Sara: I w Hbr 13:10–13 Apostoł przypomina: „Mamy ołtarz, z którego nie mają prawa jeść ci, którzy służą namiotowi... Dlatego i Jezus, aby uświęcić lud własną krwią, cierpiał poza bramą”! Dziś nie przynosimy zwierząt pod Namiot Spotkania — naszym jedynym ołtarzem łaski jest krzyż Chrystusa, a każdy posiłek i każdy dzień naszego życia ma wyrażać cześć wobec Dawcy wszelkiego życia (Dz 15:20, 29; 1 P 1:18–19)!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jakie trzy kroki podejmiemy w tę sobotę, 26 grudnia?
• Czytaj: Kpł 17:1–16 w Biblii Christian Culture oraz Hbr 9:11–14, 22; Hbr 13:10–13 i Rz 3:24–25.
• Wierz: to sam Bóg dał Ci krew Jezusa Mesjasza na ołtarzu Golgoty — Twoje przebaczenie spoczywa na Jego darze, a nie na Twojej sile!
• Działaj: sprawdź, czy nie budujesz w sercu własnych ołtarzy „na otwartym polu” — bożków wygody, lęku lub opinii ludzi — i wróć całym sercem przed oblicze jednego Pana!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się razem! PANIE Boże, Stwórco i Obrońco życia! Dziękujemy Ci za siedemnasty rozdział Księgi Kapłańskiej i za niezwykłą łaskę z wersetu jedenastego: sam dałeś nam krew przebłagania na ołtarzu, abyśmy żyli i byli wolni od winy!
Noemi: Panie Jezu Mesjaszu, jedyny nasz Ołtarzu i Arcykapłanie! Oczyść nasze sumienia Twoją drogocenną krwią, strzeż naszych serc przed wszelkimi bożkami na otwartym polu i naucz nas czcić każde ludzkie życie jako Twój święty dar. W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech pokój krwi przymierza i wdzięczność za dar życia towarzyszą Wam przez cały ten sobotni dzień!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro, w niedzielę i w osiemdziesiątym ósmym dniu naszego kursu, otworzymy osiemnasty rozdział Księgi Kapłańskiej — bezkompromisowe wezwanie do świętości małżeństwa, czystości rodziny i wierności Bożemu przymierzu pośród zepsutego świata (Kpł 18:1–30, BCC)!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: ŚWIĘTOŚĆ KRWI I JEDNO MIEJSCE OFIARY (KPŁ 17:1–16, BCC) — DLACZEGO „DUSZA CIAŁA JEST WE KRWI”?
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 26 grudnia 2026 r.

Siedemnasty rozdział Trzeciej Księgi Mojżeszowej (Kpł 17:1–16, Biblia Christian Culture) pełni rolę bramy do tzw. Kodeksu Świętości (Kpł 17–26). Bezpośrednio po Wielkim Dniu Przebłagania (Kpł 16) Tora określa fundamentalny porządek codziennego życia ludu przymierza: centralizację kultu przy wejściu do Namiotu Spotkania oraz teologię krwi jako widzialnego znaku życia i wyłącznego narzędzia przebłagania.

1. Jedno miejsce ofiary i przestroga przed kultem na otwartym polu (Kpł 17:1–9)
> „Aby synowie Izraela przynosili swoje ofiary, które składają na otwartym polu, i przynosili je PANU, do wejścia do Namiotu Spotkania, do kapłana, i składali je jako ofiary wspólnoty PANU.” — Trzecia Księga Mojżeszowa 17:5 (BCC)

W pierwszej części rozdziału (w. 1–9) Bóg zabrania zabijania zwierząt ofiarnych (*szachat*, H7819) poza wejściem do Namiotu Spotkania (*petach ohel moed*). W realiach pustyni i późniejszego osiedlenia rozproszenie miejsc składania ofiar „na otwartym polu” prowadziło bezpośrednio do synkretyzmu — składania ofiar *seirim* (H8163, „kozłom”, pustynnym bożkom; w. 7), co tekst piętnuje jako duchowy nierząd (*zanah*, H2181). Prawo to obowiązuje na równi rodowitego Izraelitę i przybysza (*ger*, H1616; w. 8–9), zapowiadając późniejsze rozwinięcie w Pwt 12:5, 13–14 oraz nowotestamentową jedyność zbawienia w Chrystusie (J 14:6; Hbr 13:10–13).

2. „Bo dusza ciała jest we krwi” — teologiczne serce Kpł 17:11 (Kpł 17:10–12)
> „Bo dusza ciała jest we krwi, a Ja dałem ją wam na ołtarzu, aby dokonywać przebłagania za wasze dusze, bo krew dokonuje przebłagania przez duszę.” — Trzecia Księga Mojżeszowa 17:11 (BCC)

Werset jedenasty jest jednym z najbardziej doniosłych wersetów soteriologicznych Starego Testamentu. Hebrajskie *nefesz* (H5315, „dusza/życie”) zostaje nierozerwalnie powiązane z krwią (*dam*, H1818; por. Rdz 9:4–6). Zakaz spożywania krwi nie jest kaprysem kulinarnym, lecz ochroną znaku życia, który sam Bóg zarezerwował dla ołtarza: **„Ja dałem ją wam na ołtarzu”**. Przebłaganie (*kipper*, H3722) nie jest ludzką próbą udobruchania Boga, lecz darem ustanowionym przez samego PANA. Na tej właśnie prawdzie opiera się nauka Listu do Hebrajczyków 9:22 („a bez przelania krwi nie ma przebaczenia”, BCC) oraz Rzymian 3:25 o Mesjaszu Jezusie jako przebłaganiu „przez wiarę w Jego krwi”.

3. Szacunek wobec życia przy polowaniu i przestroga przed padliną (Kpł 17:13–16)
> „Każdy człowiek spośród synów Izraela i spośród przybyszów mieszkających pośród nich, który upoluje zwierzynę łowną albo ptaka, który się jada, wyleje jego krew i przykryje ją ziemią.” — Trzecia Księga Mojżeszowa 17:13 (BCC)

Ostatnie cztery wersety rozciągają zasadę czci dla życia także na zwierzynę łowną z dala od świątyni (w. 13–14) oraz na przypadkowe spożycie padliny lub zwierzęcia rozszarpanego (w. 15–16). Nawet w warunkach myśliwskich krew musiała zostać wylana i przykryta ziemią (*afar*, H6083), przypominając o Bogu jako jedynym Właścicielu wszelkiego stworzenia. Sobór Jerozolimski potwierdził duchowy i kulturowy szacunek wobec tej granicy w Dz 15:20, 29 (BCC), wzywając nawróconych z pogan do powstrzymywania się od bałwochwalstwa, tego, co uduszone, i od krwi.

📌 PODSUMOWANIE REDAKCYJNE CCN:
Trzecia Księga Mojżeszowa 17:1–16 (BCC) uczy, że życie należy wyłącznie do Stwórcy, prawdziwy kult ma jedno centrum ustanowione przez Boga, a krew przymierza jest darem łaski danym na ołtarzu — w pełni wypełnionym w ofierze Jezusa Mesjasza.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/biblia-christian-culture`;

// ── QUIZ: 20 PYTAŃ Z KPŁ 17:1–16 (100% ZGODNE Z BCC, ZRÓŻNICOWANE ODPOWIEDZI) ──
const quizItems = [
  {
    q: '1. Ile wersetów liczy 17. rozdział Trzeciej Księgi Mojżeszowej (Księgi Kapłańskiej)?',
    a: ['16 wersetów', '24 wersety', '34 wersety', '12 wersetów'],
    c: 0,
    note: 'Kpł 17:1–16 składa się z 16 wersetów rozpoczynających Kodeks Świętości (Kpł 17–26).',
  },
  {
    q: '2. Do kogo Mojżesz miał przemówić na polecenie PANA na początku Kpł 17:2?',
    a: [
      'Wyłącznie do starszych pokolenia Judy',
      'Do Aarona, do jego synów i do wszystkich synów Izraela',
      'Jedynie do Lewitów niosących arkę',
      'Do przybyszów z Egiptu poza obozem',
    ],
    c: 1,
    note: 'Kpł 17:2 (BCC): „Przemów do Aarona, do jego synów i do wszystkich synów Izraela...”.',
  },
  {
    q: '3. Jakie trzy zwierzęta wymienione są w Kpł 17:3 przy zakazie zarzynania poza wyznaczonym miejscem?',
    a: [
      'Wielbłąd, osioł i gołąb',
      'Jeleń, gazela i przepiórka',
      'Wół, jagnię i koza',
      'Baran, synogarlica i koń',
    ],
    c: 2,
    note: 'Kpł 17:3 (BCC): „który zarżnie wołu albo jagnię, albo kozę w obozie albo zarżnie poza obozem...”.',
  },
  {
    q: '4. Dokąd należało przynieść zwierzę, aby złożyć ofiarę PANU według Kpł 17:4–5?',
    a: [
      'Na szczyt najbliższego wzgórza',
      'Na otwarte pole z dala od namiotów',
      'Pod bramę obozu od strony wschodniej',
      'Do wejścia do Namiotu Spotkania, przed Przybytek PANA, do kapłana',
    ],
    c: 3,
    note: 'Kpł 17:4–5 (BCC) ustanawia jedno centrum kultu: wejście do Namiotu Spotkania przed Przybytkiem PANA.',
  },
  {
    q: '5. Jaka była konsekwencja zabicia zwierzęcia ofiarnego bez przyniesienia go przed Namiot Spotkania (Kpł 17:4)?',
    a: [
      'Krew będzie poczytana temu człowiekowi; krew przelał i zostanie odcięty spośród swojego ludu',
      'Musiał jedynie zapłacić drobną grzywnę ze srebra',
      'Pozostawał nieczysty tylko przez jeden dzień do wieczora',
      'Mógł złożyć dwie synogarlice w następnym miesiącu',
    ],
    c: 0,
    note: 'Kpł 17:4 (BCC): samowolne przelanie krwi poza ołtarzem PANA było traktowane jak wina krwi i skutkowało odcięciem.',
  },
  {
    q: '6. Jako jakiego rodzaju ofiary synowie Izraela mieli składać u wejścia do Namiotu Spotkania zwierzęta zabijane dotąd na polu (Kpł 17:5)?',
    a: [
      'Jako ofiary kadzielne z mirry',
      'Jako ofiary wspólnoty PANU',
      'Jako ofiary z pierwocin pszenicy',
      'Jako ofiary pokarmowe bez krwi',
    ],
    c: 1,
    note: 'Kpł 17:5 (BCC): „i składali je jako ofiary wspólnoty PANU” (hebr. szelamim).',
  },
  {
    q: '7. Co kapłan czynił z krwią i tłuszczem ofiary wspólnoty przy ołtarzu PANA (Kpł 17:6)?',
    a: [
      'Przykrywał krew piaskiem, a tłuszcz rozdawał ludowi',
      'Wylewał krew do rzeki, a tłuszcz wynosił poza obóz',
      'Pokropił krwią ołtarz PANA u wejścia do Namiotu Spotkania i spalił tłuszcz jako miłą woń PANU',
      'Przechowywał krew w glinianych dzbanach przez siedem dni',
    ],
    c: 2,
    note: 'Kpł 17:6 (BCC): krew szła na ołtarz PANA, a tłuszcz płonął jako miła woń PANU.',
  },
  {
    q: '8. Komu według Kpł 17:7 nie wolno było już dłużej składać ofiar rzeźnych?',
    a: [
      'Gwiazdom na wschodzie nieba',
      'Złotemu cielcowi z pustyni',
      'Faraonowi i bóstwom Nilu',
      'Kozłom (pustynnym bożkom), za którymi uprawiają nierząd',
    ],
    c: 3,
    note: 'Kpł 17:7 (BCC): „Nie będą już składać swoich ofiar kozłom, za którymi uprawiają nierząd”.',
  },
  {
    q: '9. Kogo oprócz ludzi z domu Izraela obejmował nakaz przynoszenia ofiar całopalnych przed wejście do Namiotu Spotkania (Kpł 17:8)?',
    a: [
      'Przybyszów, którzy mieszkają pośród nich',
      'Wyłącznie kapłanów z rodu Aarona',
      'Jedynie królów sąsiednich narodów',
      'Nikogo więcej — przybysze byli zwolnieni',
    ],
    c: 0,
    note: 'Kpł 17:8 (BCC): „Każdy człowiek z domu Izraela i spośród przybyszów, którzy mieszkają pośród nich...”.',
  },
  {
    q: '10. Co zapowiada Bóg przeciw każdej duszy z domu Izraela lub przybyszów jedzącej jakąkolwiek krew (Kpł 17:10)?',
    a: [
      'Wyłącznie nakaz siedmiodniowej kwarantanny poza namiotem',
      '„Zwrócę Moje oblicze przeciw duszy jedzącej krew i odetnę ją spośród jej ludu”',
      'Nakaz ogolenia głowy i wyprania szat siódmego dnia',
      'Obowiązek przyniesienia baranka ósmego dnia',
    ],
    c: 1,
    note: 'Kpł 17:10 (BCC) wyraża surową sankcję przymierza za spożywanie krwi.',
  },
  {
    q: '11. Jakie fundamentalne wyjaśnienie teologiczne podaje PAN w Kpł 17:11 (werset pamięciowy)?',
    a: [
      'Krew należy zakopać w świątyni, bo inaczej ziemia przestanie rodzić',
      'Krew ma wartość tylko dla kapłanów w dniu świątecznym',
      '„Bo dusza ciała jest we krwi, a Ja dałem ją wam na ołtarzu, aby dokonywać przebłagania za wasze dusze, bo krew dokonuje przebłagania przez duszę”',
      'Krew jest symbolem bogactwa narodów na pustyni',
    ],
    c: 2,
    note: 'Kpł 17:11 (BCC) łączy krew z duszą/życiem oraz wskazuje, że to sam Bóg dał ją na ołtarzu dla przebłagania.',
  },
  {
    q: '12. Kto w Kpł 17:11 jest dawcą krwi przebłagania na ołtarzu?',
    a: [
      'Rada starszych Izraela',
      'Mojżesz i Aaron na prośbę ludu',
      'Każdy właściciel stada z własnej inicjatywy',
      'Sam PAN („a Ja dałem ją wam na ołtarzu”)',
    ],
    c: 3,
    note: 'Przebłaganie jest inicjatywą łaski Boga: „Ja dałem ją wam na ołtarzu” (Kpł 17:11, BCC).',
  },
  {
    q: '13. Co powinien zrobić Izraelita lub przybysz, który upoluje zwierzynę łowną albo ptaka jadalnego (Kpł 17:13)?',
    a: [
      'Wylać jego krew i przykryć ją ziemią',
      'Ugotować zwierzę razem z krwią w zamkniętym naczyniu',
      'Przynieść krew z pustyni do domu i zachować na pamiątkę',
      'Zostawić zwierzę nieupuszczone pod drzewem',
    ],
    c: 0,
    note: 'Kpł 17:13 (BCC): „wyleje jego krew i przykryje ją ziemią” — na znak szacunku dla życia danego przez Boga.',
  },
  {
    q: '14. Jakie zdanie zostaje trzykrotnie podkreślone w Kpł 17:11 i 17:14 jako podstawa zakazu jedzenia krwi?',
    a: [
      '„Krew jest tylko dla wojowników”',
      '„Dusza wszelkiego ciała jest jego krwią”',
      '„Woda jest starsza niż krew”',
      '„Ogień trawi wszelkie ciało”',
    ],
    c: 1,
    note: 'Kpł 17:14 (BCC): „Bo dusza wszelkiego ciała — jego krew jest jego duszą...”.',
  },
  {
    q: '15. Co miała uczynić osoba (tubylec lub przybysz), która zjadła padlinę albo zwierzę rozszarpane (Kpł 17:15)?',
    a: [
      'Nic nie czynić, jeśli nie widział jej kapłan',
      'Złożyć dwa młode byki ósmego dnia',
      'Wyprać swoje szaty, wykąpać się w wodzie i być nieczysta do wieczora, a potem czysta',
      'Przenieść się na siedem lat poza obóz',
    ],
    c: 2,
    note: 'Kpł 17:15 (BCC) wskazuje konkretne oczyszczenie: pranie szat, kąpiel w wodzie i wieczorną granicę.',
  },
  {
    q: '16. Co groziło osobie z Kpł 17:16, która po zjedzeniu padliny nie wyprała szat ani nie wykąpała ciała?',
    a: [
      'Nic jej nie groziło po upływie tygodnia',
      'Wystarczyło posypać głowę popiołem',
      'Zostawała uwolniona od winy automatycznie o świcie',
      '„Poniesie swoją winę”',
    ],
    c: 3,
    note: 'Kpł 17:16 (BCC): „Jeśli nie wypierze i ciała nie wykąpie, poniesie swoją winę”.',
  },
  {
    q: '17. Jak List do Hebrajczyków 9:22 (BCC) streszcza zasadę objawioną w Kpł 17:11?',
    a: [
      '„I niemal wszystko krwią jest oczyszczane według Prawa, a bez przelania krwi nie ma przebaczenia”',
      '„Każda ofiara z ziarna zastępuje krew”',
      '„Wystarczy dobra intencja bez ofiary”',
      '„Człowiek sam może dokonać za siebie przebłagania”',
    ],
    c: 0,
    note: 'Hbr 9:22 (BCC) bezpośrednio potwierdza konieczność przelania krwi dla przebaczenia grzechów.',
  },
  {
    q: '18. Kto według Listu do Hebrajczyków 9:12 i 13:12 (BCC) stał się naszym jedynym Ołtarzem i doskonałą Ofiarą?',
    a: [
      'Aaron i jego następcy w Jerozolimie',
      'Jezus Mesjasz, który własną krwią wszedł raz na zawsze do świętych i cierpiał poza bramą, aby uświęcić lud',
      'Każdy pobożny pielgrzym na pustyni',
      'Mojżesz na górze Synaj',
    ],
    c: 1,
    note: 'Hbr 9:12; 13:12 (BCC): Jezus własną krwią znalazł wieczne odkupienie i jest naszym prawdziwym Ołtarzem (Hbr 13:10).',
  },
  {
    q: '19. Jaką decyzję podjął Sobór Jerozolimski w Dziejach Apostolskich 15:20, 29 (BCC) w nawiązaniu do zasad Kpł 17 dla przybyszów?',
    a: [
      'Wprowadził obowiązek składania codziennych ofiar ze zwierząt w synagogach',
      'Pozwolił wierzącym uczestniczyć w ucztach ku czci bożków',
      'Wezwał, by powstrzymywać się od ofiar składanych bożkom, od krwi, od tego, co uduszone, i od nierządu',
      'Zniósł wszelki szacunek wobec życia ludzkiego i zwierzęcego',
    ],
    c: 2,
    note: 'Dz 15:20, 29 (BCC) odzwierciedla dokładnie cztery zakazy dla przybysza z Kpł 17–18 (bożki, krew, padlina/uduszone, nierząd).',
  },
  {
    q: '20. Jakie jest główne przesłanie Chrystocentryczne 17. rozdziału Księgi Kapłańskiej dla chrześcijanina dzisiaj?',
    a: [
      'Możemy wybierać dowolne religie i własne drogi do Boga na otwartym polu',
      'Zbawienie można kupić srebrem, złotem albo własną pobożnością',
      'Życie ludzkie nie ma znaczenia po upadku w Edenie',
      'Istnieje jedno miejsce pojednania — krzyż Jezusa Mesjasza (J 14:6) — a Jego drogocenna krew bez skazy (1 P 1:18–19) darowana z łaski oczyszcza nas z każdego grzechu (1 J 1:7)',
    ],
    c: 3,
    note: 'Kpł 17 uczy wyłączności Bożego ołtarza oraz wartości życia wykupionego drogocenną krwią Mesjasza.',
  },
];

// ── PEŁNA LEKCJA TEKSTOWA (DOCX + ARCHIWUM TXT — 12 OBOWIĄZKOWYCH SEKCJI, 45 PKT EGZEGEZY) ──
const lessonDocxText = `Z BIBLIĄ ZA PAN BRAT — DZIEŃ ${DAY_NUM} (${DATE_FORMATTED})
${BOOK} (${BOOK_SUB}): ${READING} — ${TITLE}
Werset pamięciowy: ${MEMORY_VERSE}

ZANIM OTWORZYSZ BIBLIĘ — PODRÓŻ PRZEZ 66 KSIĄG PISMA ŚWIĘTEGO
Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie 66 ksiąg Pisma Świętego — rozdział po rozdziale, dzień po dniu. Dziś jest Dzień ${DAY_NUM} (${DATE_FORMATTED}): otwieramy siedemnasty rozdział Trzeciej Księgi Mojżeszowej (${READING}, Biblia Christian Culture). Po Wielkim Dniu Przebłagania z rozdziału szesnastego wkraczamy do drugiej części księgi — tzw. Kodeksu Świętości (Kpł 17–26). Rozdział siedemnasty odpowiada na fundamentalne pytanie odkupionego ludu: gdzie wolno składać ofiary Bogu i dlaczego krew jest święta? W szesnastu zwięzłych wersetach Bóg zamyka samowolne ołtarze „na otwartym polu”, wzywa tubylca i przybysza przed jedno wejście do Namiotu Spotkania i objawia jedno z największych zdań całej Biblii: „Bo dusza ciała jest we krwi, a Ja dałem ją wam na ołtarzu, aby dokonywać przebłagania za wasze dusze” (Kpł 17:11, BCC). Ten rozdział prowadzi prosto na Golgotę — do jedynego Ołtarza i drogocennej krwi Jezusa Mesjasza (Hbr 9:12, 22; Hbr 13:10–13; J 14:6)!

TEKST PISMA ŚWIĘTEGO — ${READING} (BIBLIA CHRISTIAN CULTURE — BCC)
${bccLev17.verses.map((v) => `${v.number} ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (KPŁ 17:1–16)
• H7819 — שָׁחַט (szachat): zarżnąć zwierzę na ofiarę lub pokarm — czynność objęta ścisłym prawem świętości (Kpł 17:3).
• H6607 / H0168 / H4150 — פֶּתַח אֹהֶל מוֹעֵד (petach ohel moed): wejście do Namiotu Spotkania — jedyne wyznaczone przez Boga miejsce ofiar (Kpł 17:4–6, 9).
• H8002 — שְׁלָמִים (szelamim): ofiara wspólnoty / pokoju składana przed PANEM jako wyraz pojednania (Kpł 17:5).
• H8163 — שְׂעִירִם (seirim): kozły — pustynne bożki i demony wyobrażane pod postacią kozłów, którym zakazano ofiar (Kpł 17:7).
• H2181 — זָנָה (zanah): uprawiać nierząd duchowy — biblijne określenie zdrady przymierza przez bałwochwalstwo (Kpł 17:7).
• H3772 — כָּרַת (karat): odciąć spośród ludu — utrata wspólnoty przymierza za lekceważenie krwi i ołtarza (Kpł 17:4, 9, 10, 14).
• H1818 — דָּם (dam): krew — widzialny znak życia i wyłączny środek przebłagania na ołtarzu PANA (Kpł 17:4, 6, 10–14).
• H5315 — נֶפֶשׁ (nefesz): dusza, życie wszelkiego ciała zamieszkujące we krwi (Kpł 17:10–12, 14–15).
• H3722 — כָּפַר (kipper): dokonywać przebłagania, zakryć winę duszy darem krwi na ołtarzu (Kpł 17:11).
• H1616 — גֵּר (ger): przybysz mieszkający pośród Izraela — objęty tym samym prawem jednego ołtarza i świętości życia (Kpł 17:8, 10, 12–13, 15).

ANALIZA EGZEGETYCZNA & FORMACJA TEOLOGICZNA (5 CZĘŚCI, 45 PUNKTÓW)

CZĘŚĆ I. JEDNO MIEJSCE OFIARY I OCHRONA PRZED „OTWARTYM POLEM” (KPŁ 17:1–7)
1. Kpł 17:1–2: „Przemów do Aarona, do jego synów i do wszystkich synów Izraela” — po raz pierwszy w tej części księgi nakaz trafia równocześnie do kapłanów i całego ludu, bo świętość życia dotyczy każdego domu.
2. Kpł 17:3: „Każdy człowiek z domu Izraela, który zarżnie wołu albo jagnię, albo kozę w obozie albo zarżnie poza obozem...” — wszystkie trzy główne gatunki zwierząt ofiarnych z Kpł 1–7 zostają objęte jednolitą dyscypliną.
3. Kpł 17:4: „a nie przyniesie go do wejścia do Namiotu Spotkania (petach ohel moed)... krew będzie poczytana temu człowiekowi; krew przelał i człowiek ten zostanie odcięty (karat, H3772)” — na pustyni mięso jadalne z tych trzech gatunków było niemal zawsze połączone z ofiarą wspólnoty.
4. Kpł 17:4: Dlaczego Bóg nazwał samowolne zabicie zwierzęcia „przelaniem krwi”? Ponieważ w sercu człowieka pozbawione kontroli zabijanie łatwo prowadziło do lekceważenia życia oraz tajemnych obrzędów pogańskich.
5. Kpł 17:5: „Aby synowie Izraela przynosili swoje ofiary, które składają na otwartym polu... i składali je jako ofiary wspólnoty (szelamim, H8002) PANU” — „otwarte pole” poza nadzorem Przybytku stawało się strefą duchowego kompromisu!
6. Kpł 17:6: „Kapłan pokropi krwią ołtarz PANA u wejścia do Namiotu Spotkania i spali tłuszcz jako miłą woń PANU” — krew i tłuszcz wracały do jedynego prawowitego ołtarza jako cześć należna Bogu Stwórcy.
7. Kpł 17:7: „Nie będą już składać swoich ofiar kozłom (seirim, H8163), za którymi uprawiają nierząd (zanah, H2181)” — hebrajskie słowo oznacza kosmate bożki pustyni; prywatne ołtarze nie były neutralne, lecz szybko otwierały drzwi mrocznym mocom!
8. Kpł 17:7: „Będzie to dla nich ustawa wieczna na ich pokolenia” — zasada jednego centrum oddawania czci Bogu przygotowywała nakaz z Pwt 12:5, 13–14 oraz wyłączność Chrystusa w Nowym Testamencie.
9. Kpł 17:1–7: Gdy później Izrael wszedł do rozległej Ziemi Obiecanej, Pwt 12:15 pozwoliło na świecki ubój na pokarm z dala od świątyni (z obowiązkiem wylania krwi na ziemię), lecz zasada jednego ołtarza ofiarnego pozostała niewzruszona na zawsze!

CZĘŚĆ II. JEDNA USTAWA DLA TUBYLCA I PRZYBYSZA — WYŁĄCZNOŚĆ OŁTARZA (KPŁ 17:8–9)
10. Kpł 17:8: „Każdy człowiek z domu Izraela i spośród przybyszów (ger, H1616), którzy mieszkają pośród nich, który złoży ofiarę całopalną albo ofiarę...” — przepis rozszerza się także na ofiary całopalne oraz na cudzoziemców osiadłych wśród ludu!
11. Kpł 17:8: Pięciokrotne powtórzenie słowa „przybysz” w tym krótkim rozdziale (w. 8, 10, 12, 13, 15) dowodzi, że Bóg od samego początku otwierał obóz na inne narody, poddając je jednak tej samej prawdzie i ochronie przed bałwochwalstwem.
12. Kpł 17:9: „a nie przyniesie jej do wejścia do Namiotu Spotkania, aby uczynić ją PANU, człowiek ten zostanie odcięty od swojego ludu” — nawet ofiara złożona w dobrej intencji, ale w miejscu wybranym samowolnie poza Słowem Boga, jest buntem, a nie posłuszeństwem!
13. Kpł 17:8–9: Porównajmy to z tragicznym przykładem króla Saula w 1 Sm 13:8–14 lub synów Aarona z Kpł 10:1–2: Bóg ceni posłuszeństwo ponad ludzką improwizację religijną.
14. Kpł 17:8–9: Jedno wejście do Namiotu Spotkania było jedynym miejscem przebłagania — uczyło Izraela, że człowiek nie dyktuje Bogu warunków pojednania.
15. Kpł 17:8–9: Ta sama brama stała otworem dla każdego — bogatego księcia, ubogiego Izraelity i przybysza z obcego narodu.
16. Kpł 17:8–9: Zakaz „otwartego pola” przypomina dzisiaj, że wiara biblijna nie jest dowolną mieszanką prywatnych wierzeń, lecz trzymaniem się jedynego fundamentu położonego przez Boga (1 Kor 3:11).
17. Kpł 17:8–9: Jedność miejsca ofiary budowała także jedność całego narodu wokół jednego Boga — zapowiedź jednego Kościoła zgromadzonego wokół jednego Zbawiciela (Ef 4:4–6).
18. Kpł 17:8–9: Kto omijał wejście do Namiotu Spotkania, sam odcinał się od źródła życia — podobnie jak ten, kto dziś odrzuca jedynego Pośrednika (1 Tm 2:5; J 14:6).

CZĘŚĆ III. „DUSZA CIAŁA JEST WE KRWI” — TEOLOGIA PRZEBŁAGANIA (KPŁ 17:10–12)
19. Kpł 17:10: „który będzie jadł jakąkolwiek krew, zwrócę Moje oblicze przeciw duszy jedzącej krew i odetnę ją spośród jej ludu” — Bóg osobiście staje jako Obrońca świętości krwi, używając najmocniejszego ostrzeżenia w Pięcioksięgu („zwrócę Moje oblicze przeciw...”).
20. Kpł 17:10: Dlaczego starożytne narody piły krew lub jadły surowe mięso z krwią? Wierzyły w magiczne przejęcie siły życia lub uprawiały rytuały wróżbiarskie (por. Kpł 19:26; 1 Sm 14:32–34).
21. Kpł 17:11: „Bo dusza (nefesz, H5315) ciała jest we krwi (dam, H1818)” — po raz pierwszy po Rdz 9:4 Pismo podaje tak przejrzyste teologiczne uzasadnienie: krew niesie w sobie życie nadane przez samego Stwórcę!
22. Kpł 17:11: „a Ja dałem ją wam na ołtarzu, aby dokonywać przebłagania (kipper, H3722) za wasze dusze” — oto bijące serce biblijnej nauki o odkupieniu! To nie człowiek wręcza Bogu łapówkę; to sam Bóg wyznacza i daje środek pojednania na ołtarzu!
23. Kpł 17:11: „bo krew dokonuje przebłagania przez duszę” — życie oddane zamiast życia! Niewinne życie złożone na ołtarzu staje w miejscu winnego grzesznika, który zasłużył na śmierć (Rz 6:23).
24. Kpł 17:11: Słowo „przebłaganie” (*kipper*, H3722) oznacza zakrycie winy, oczyszczenie i pojednanie stron przed obliczem Świętego Boga — dokładnie to, co dzień wcześniej ukazała liturgia Kpł 16!
25. Kpł 17:12: „Dlatego powiedziałem synom Izraela: Żadna dusza spośród was nie będzie jadła krwi i przybysz mieszkający pośród was nie będzie jadł krwi” — zakaz krwi wypływa z dwóch powodów naraz: szacunku dla życia stworzenia oraz czci dla ołtarza przebłagania!
26. Kpł 17:10–12: Kiedy ktoś zlekceważył krew, zamieniał święty znak odkupienia w pospolity posiłek — przestrogę tę powtarza Nowy Testament w mocnych słowach Hbr 10:29!
27. Kpł 17:10–12: W całej Biblii krew nie symbolizuje śmierci dla samej śmierci, lecz bezcenny koszt życia oddanego w miłości za uratowanie drugiego człowieka.

CZĘŚĆ IV. ZWIERZYNA ŁOWNA, PRZYKRYCIE KRWI ZIEMIĄ I PADLINA (KPŁ 17:13–16)
28. Kpł 17:13: „który upoluje zwierzynę łowną albo ptaka, który się jada, wyleje jego krew i przykryje ją ziemią” — dzikich zwierząt nie składano na ołtarzu, a jednak ich krew nadal należała do Stwórcy!
29. Kpł 17:13: Przykrycie wylanej krwi ziemią (*afar*, H6083) było prostym, codziennym gestem pokory myśliwego na pustyni: „To życie nie należy do mnie, oddaję je z czcią Bogu i ziemi”.
30. Kpł 17:13: W Księdze Powtórzonego Prawa 12:16 i 23–24 Bóg rozszerza tę samą zasadę na każdy domowy stół w Kanaanie: „wylejesz ją na ziemię jak wodę”.
31. Kpł 17:14: „Bo dusza wszelkiego ciała — jego krew jest jego duszą” — trzykrotne powtórzenie tej prawdy w wersetach 11 i 14 wbija ją głęboko w pamięć pokoleń: żadne życie nie jest tanie!
32. Kpł 17:15: „Każda dusza, która zje padlinę albo zwierzę rozszarpane, czy to tubylec, czy przybysz, wypierze swoje szaty, wykąpie się w wodzie i będzie nieczysta do wieczora, a potem czysta” — w zwierzęciu padłym lub rozszarpanym przez drapieżniki krew nie została należycie spuszczona, a rozkład stanowił też realne zagrożenie zdrowotne!
33. Kpł 17:15: Zauważmy miłosierdzie i realizm prawa: w Pwt 14:21 padlina była zakazana dla Izraela, natomiast tu — gdy głodny wędrowiec lub nieświadomy człowiek jednak ją zjadł — nie podlegał wyroku śmierci, lecz obrzędowemu oczyszczeniu wodą i praniu szat.
34. Kpł 17:16: „Jeśli nie wypierze i ciała nie wykąpie, poniesie swoją winę” — lekceważenie drogi oczyszczenia wyznaczonej przez Boga czyni człowieka odpowiedzialnym za własny upór!
35. Kpł 17:13–16: Zarówno na ołtarzu, jak i przy ognisku myśliwego pośrodku pól człowiek pamięta, że Bóg widzi nasz stosunek do stworzenia, pokarmu, zdrowia i życia.
36. Kpł 17:1–16: Zakończenie rozdziału 17 stanowi idealny pomost do rozdziału 18 (świętość relacji małżeńskich i rodzinnych): najpierw cześć dla Boga i dla krwi/życia, a następnie czystość domu i przymierza!

CZĘŚĆ V. CHRYSTOCENTRYZM — JEDYNY OŁTARZ GOLGOTY I KREW NOWEGO PRZYMIERZA (KPŁ 17 → NOWY TESTAMENT)
37. J 14:6; Dz 4:12: Jedno wejście do Namiotu Spotkania (Kpł 17:4–9) znajduje swoje pełne wypełnienie w słowach Jezusa: „Ja jestem drogą i prawdą, i życiem. Nikt nie przychodzi do Ojca inaczej, jak tylko przeze Mnie” (J 14:6, BCC)!
38. Hbr 9:22; Rz 3:24–25: Werset Kpł 17:11 jest teologicznym fundamentem Ewangelii: „bez przelania krwi nie ma przebaczenia” (Hbr 9:22, BCC), a Bóg ustanowił Mesjasza Jezusa „przebłaganiem przez wiarę w Jego krwi” (Rz 3:25, BCC)!
39. Hbr 9:11–14; Hbr 10:10–14: Krew zwierząt była tylko cieniem wskazującym na Tego, który „przez własną krew wszedł raz na zawsze do świętych, znalazłszy wieczne odkupienie” (Hbr 9:12, BCC) i „jedną bowiem ofiarą udoskonalił na zawsze uświęcanych” (Hbr 10:14, BCC)!
40. Hbr 13:10–13: „Mamy ołtarz, z którego nie mają prawa jeść ci, którzy służą namiotowi... Dlatego i Jezus, aby uświęcić lud własną krwią, cierpiał poza bramą” (BCC) — nasz jedyny ołtarz to krzyż Jezusa!
41. 1 P 1:18–19; Rz 5:8–9: Nie jesteśmy wykupieni srebrem ani złotem, „lecz drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy” (1 P 1:19, BCC), a „usprawiedliwieni teraz w Jego krwi, będziemy przez Niego ocaleni od gniewu” (Rz 5:9, BCC)!
42. J 6:53–56; Mt 26:28: Dlaczego w Starym Przymierzu zakazano picia krwi zwierząt (Kpł 17:10–14), a przy Ostatniej Wieczerzy Jezus mówi o kielichu Nowego Przymierza i o „piciu Jego krwi” (J 6:53–56, BCC)? Ponieważ życie zwierząt nie mogło dać nikomu życia wiecznego — tylko sam Syn Boży przez wiarę w Jego ofiarę daje nam udział w Swoim wiecznym życiu!
43. Dz 15:20, 29: Na Soborze Jerozolimskim Apostołowie — nawiązując wprost do praw dla przybysza z Kpł 17–18 — wzywali nawróconych z pogan, by powstrzymywali się „od ofiar składanych bożkom, od krwi, od tego, co uduszone, i od nierządu” (BCC), potwierdzając harmonię Pisma!
44. 1 J 1:7; Hbr 10:29: „a krew Jezusa, Jego Syna, oczyszcza nas z każdego grzechu” (1 J 1:7, BCC) — nigdy nie traktujmy tej świętej krwi przymierza jak rzeczy pospolitej!
45. Ap 1:5; Ap 5:9: W wieczności zabrzmi pieśń odkupionych przed Barankiem: „zostałeś zabity i wykupiłeś dla Boga swoją krwią ludzi z każdego pokolenia i języka, i ludu, i narodu” (Ap 5:9, BCC)!

JEZUS W CENTRUM — 6 WGLĄDÓW CHRYSTOCENTRYCZNYCH
1. Jezus Chrystus — Jedno Miejsce Spotkania z Ojcem (Kpł 17:4–9; J 14:6, BCC): „Ja jestem drogą i prawdą, i życiem. Nikt nie przychodzi do Ojca inaczej, jak tylko przeze Mnie.” — Koniec z błąkaniem się po samowolnych ołtarzach na otwartym polu!
2. Jezus Chrystus — Nasz Jedyny Ołtarz Poza Bramą (Kpł 17:4–6; Hbr 13:10, 12, BCC): „Mamy ołtarz, z którego nie mają prawa jeść ci, którzy służą namiotowi... Dlatego i Jezus, aby uświęcić lud własną krwią, cierpiał poza bramą.”
3. Jezus Chrystus — Baranek Nieskalany, Którego Krew Została Dana przez Boga (Kpł 17:11; Rz 3:25; 1 P 1:19, BCC): Bóg sam ustanowił Go „przebłaganiem przez wiarę w Jego krwi”, wykupując nas „drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy”.
4. Jezus Chrystus — Ten, Który Raz na Zawsze Wszedł do Świętych (Kpł 17:11; Hbr 9:12, 22, BCC): „Bez przelania krwi nie ma przebaczenia”, a Mesjasz „przez własną krew wszedł raz na zawsze do świętych, znalazłszy wieczne odkupienie”.
5. Jezus Chrystus — Dawca Wiecznego Życia w Swojej Krwi (Kpł 17:11, 14; J 6:54, BCC): Podczas gdy krew zwierząt niosła tylko życie doczesne, Jezus ogłasza: „Kto spożywa Moje ciało i pije Moją krew, ma życie wieczne, a Ja go wskrzeszę w dniu ostatecznym”.
6. Jezus Chrystus — Ten, Który Uwalnia i Wykupuje Każdy Naród (Kpł 17:8; 1 J 1:7; Ap 5:9, BCC): Zbawiciel tubylca i przybysza, który „wykupiłeś dla Boga swoją krwią ludzi z każdego pokolenia i języka, i ludu, i narodu”.

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 17:3–5 → Pwt 12:5, 13–14 (Jedno miejsce ofiary): Dlaczego Bóg zakazał składania całopaleń „w każdym miejscu, które zobaczysz”, wskazując jedno wybrane miejsce?
• Kpł 17:4–9 → J 14:6 (Jedyna droga do Ojca): Jak jedyne wejście do Namiotu Spotkania zapowiada wyłączność Jezusa jako jedynego Pośrednika do Ojca?
• Kpł 17:7 → 1 Kor 10:20–21 (Ofiary kozłom / bożkom): Dlaczego Apostoł Paweł przestrzega przed łączeniem stołu Pańskiego ze stołem demonów?
• Kpł 17:8–15 → Ef 2:13–19 (Tubylec i przybysz): Jak pięciokrotne włączenie „przybysza” w Kpł 17 zapowiada przyjęcie pogan do domu Bożego przez krew Mesjasza?
• Kpł 17:10–14 → Rdz 9:4–6 (Krew jest życiem): Jak zakaz spożywania krwi dany Noemu po potopie wiąże się z obroną godności każdego ludzkiego życia?
• Kpł 17:11 → Hbr 9:22 (Bez przelania krwi): Dlaczego w Bożym porządku sprawiedliwości i łaski to właśnie krew dokonuje przebłagania za duszę?
• Kpł 17:11 → Rz 3:24–25 („Ja dałem ją wam na ołtarzu”): Co zmienia fakt, że to sam Bóg daje krew przebłagania, zamiast czekać na ludzkie zasługi?
• Kpł 17:11 → Hbr 9:11–14 (Krew Mesjasza oczyszcza sumienie): Czym różniło się obrzędowe oczyszczenie ciała przez krew zwierząt od oczyszczenia sumienia przez krew Chrystusa?
• Kpł 17:11–14 → J 6:53–56 (Ciało i krew Syna Człowieczego): Dlaczego zakaz spożywania krwi zwierzęcej w Torze rozjaśnia duchowy sens słów Jezusa o życiu wiecznym w Jego krwi?
• Kpł 17:13 → Pwt 12:16, 23–24 (Wylanie krwi na ziemię): Czego uczy nakaz przykrycia wylanej krwi ziemią o codziennej wdzięczności i pokorze wobec Stwórcy?
• Kpł 17:10–15 → Dz 15:20, 29 (Sobór Jerozolimski): Dlaczego Apostołowie powtórzyli cztery przestrogi z Kpł 17–18 w liście do Kościołów z pogan?
• Kpł 17:4–6 → Hbr 13:10–13 (Nasz ołtarz poza bramą): Co oznacza dla nas dzisiaj wezwanie: „Mamy ołtarz... Wyjdźmy więc do Niego poza obóz”?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Oddawanie czci Bogu ma jedno centrum ustanowione przez Słowo — nie buduję własnych ołtarzy „na otwartym polu” według chwilowych nastrojów (Kpł 17:4–5; J 14:6).
• 2. Każde bałwochwalstwo, przesąd lub zabobon jest w oczach Boga duchową zdradą — nie mieszam wiary w Chrystusa z pustymi bożkami tego świata (Kpł 17:7; 1 Kor 10:20).
• 3. Moje zbawienie jest darem inicjatywy Boga: to On sam powiedział „Ja dałem ją wam na ołtarzu” i oddał Swojego Syna jako przebłaganie (Kpł 17:11; Rz 3:25).
• 4. Życie ludzkie i całe stworzenie pochodzą od Boga — traktuję swoje ciało, zdrowie oraz życie bliźnich z najwyższym szacunkiem i wdzięcznością (Kpł 17:11, 14; Rdz 9:5–6).
• 5. Przed Bogiem nie ma podziału na lepszego „tubylca” i gorszego „przybysza” — każdego obowiązuje ta sama świętość i ta sama łaska krzyża (Kpł 17:8–15; Ap 5:9).
• 6. Czczę drogocenną krew Jezusa Mesjasza i nigdy nie traktuję Jego łaski powierzchownie ani jak rzeczy pospolitej (1 P 1:18–19; Hbr 10:29).
• 7. Nawet w zwyczajnych sprawach — przy stole, w pracy i w odpoczynku — żyję przed obliczem Dawcy życia (Kpł 17:13–15; Dz 15:29).
• 8. Gdy zgrzeszę lub zbłądzę, natychmiast przychodzę do drogi oczyszczenia w Chrystusie, zamiast zwlekać i „ponosić swoją winę” w uporze (Kpł 17:16; 1 J 1:7).

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Czy w Twoim życiu duchowym istnieje „otwarte pole” — miejsce poza Bożym Słowem, gdzie próbujesz układać własne zasady wiary i pocieszenia (Kpł 17:5)?
2. Czy pamiętasz, że nie Ty musisz ubłagać niechętnego Boga — to sam Bóg mówi z miłością: „Ja dałem ją wam na ołtarzu” (Kpł 17:11; Rz 5:8)?
3. Czy w codziennym pośpiechu potrafisz zatrzymać się z wdzięcznością nad tym, że każde bicie serca i każdy oddech są darem Stwórcy (Kpł 17:14)?
4. Czy w swoim sercu nie zostawiasz ukrytego miejsca dla współczesnych „kozków” — bożków pieniądza, kontroli, horoskopów, lęku lub ludzkiego poklasku (Kpł 17:7)?
5. Czy traktujesz „przybysza” — obcego, nowego w zborze, człowieka innego pochodzenia — z taką samą równością i szacunkiem jak Bóg w Kpł 17:8–15?
6. Co sprawia, że krew Jezusa Mesjasza jest dla Ciebie naprawdę „drogocenna” (1 P 1:19), a nie tylko utartym słowem z pieśni?
7. Czy po upadku natychmiast korzystasz z oczyszczenia w Chrystusie, czy zwlekasz z uporem jak człowiek z Kpł 17:16?
8. W jaki konkretny sposób możesz dzisiaj wyjść z Jezusem „poza obóz” (Hbr 13:13), dając odważne świadectwo o jedynym Zbawicielu?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 17:1–16 BCC)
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
Siedemnasty rozdział Trzeciej Księgi Mojżeszowej stawia przed nami klarowny wybór: albo rozproszymy swoje serce na „otwartym polu” ludzkich bożków i samowoli, albo przyjdziemy do jednego miejsca wyznaczonego przez Boga — przed Ołtarz łaski, na którym sam Ojciec podarował nam życie i przebłaganie w krwi swojego Syna, Jezusa Mesjasza!

Podejmij dziś w sobotę decyzję wierności i czci dla życia: porzuć wszelkie zastępcze ołtarze i oprzyj całe swoje zbawienie oraz codzienność na jedynym Pośredniku, Jezusie Chrystusie!

MOJA DECYZJA:
„PANIE, mój Boże i Stwórco życia! Dziękuję Ci, że nie zostawiłeś mnie na otwartym polu własnych złudzeń, lecz wskazałeś jedno miejsce pojednania — krzyż mojego Pana Jezusa Mesjasza. Wierzę, że to Ty sam dałeś Jego drogocenną krew na ołtarzu przebłagania za moją duszę. Odrzucam wszelkie fałszywe podpory i bożki tego świata, czczę każdy dar życia i powierzam Ci cały mój dzisiejszy dzień!”

MODLITWA NA 26 GRUDNIA 2026 R.
Święty PANIE, Stwórco wszelkiego ciała i Dawco życia! Dziękujemy Ci za szesnaście wersetów siedemnastego rozdziału Trzeciej Księgi Mojżeszowej, które tak jasno ukazują nam świętość życia we krwi oraz jedyność Twojego ołtarza.
Dziękujemy Ci, Jezu Mesjaszu, że cierpiałeś poza bramą i przez własną, nieskalaną krew wszedłeś raz na zawsze do miejsca świętego, aby oczyścić nasze sumienia od martwych dzieł.
Strzeż naszych serc przed każdym duchowym rozproszeniem i bałwochwalstwem „na otwartym polu”, naucz nas głębokiego szacunku dla życia każdego człowieka — od poczęcia po starość — oraz prowadź nas w pokoju i wierności w tę grudniową sobotę. Przez Jezusa, naszego Pana i Arcykapłana. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj wszystkie szesnaście wersetów Kpł 17:1–16 w przekładzie Biblia Christian Culture i zapamiętaj werset Kpł 17:11: „Bo dusza ciała jest we krwi, a Ja dałem ją wam na ołtarzu...”.
[ ] 2. Przeczytaj Hbr 9:11–14, 22 oraz Hbr 13:10–13, porównując wejście do Namiotu Spotkania z jedynym Ołtarzem Chrystusa poza bramą.
[ ] 3. Przeczytaj Dz 15:20, 29 i 1 P 1:18–19, dziękując Bogu za wykupienie drogocenną krwią Mesjasza bez skazy i bez zmazy.
[ ] 4. Nazwij w cichej modlitwie jedną rzecz, której ufasz lub składasz czas zamiast Bogu („ołtarz na otwartym polu”), i złóż ją przed Panem Jezusem.
[ ] 5. Okaż dzisiaj praktyczny szacunek darowi życia: zatroszcz się o zdrowie, wdzięczność przy posiłku i życzliwość wobec „przybysza” lub osoby z zewnątrz (Kpł 17:8–15).
[ ] 6. Podziel się na WhatsAppie lub Tablicy LUMINA odkryciem z Kpł 17:11 (BCC): przebłaganie nie pochodzi z naszych wysiłków, lecz od Boga, który dał nam krew na ołtarzu!
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 17 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.

JUTRO — 27 GRUDNIA 2026 R.
DZIEŃ 88 — ŚWIĘTOŚĆ MAŁŻEŃSTWA, RODZINY I WIERNOŚĆ PRZYMIERZU (KPŁ 18:1–30)
Jutro w niedzielę w osiemnastym rozdziale Trzeciej Księgi Mojżeszowej przejdziemy do Bożych granic w życiu małżeńskim i rodzinnym: dlaczego Bóg powołuje swój lud do czystości obyczajowej pośród zwyczajów Egiptu i Kanaanu oraz jak Święty Duch odnawia godność domu w Chrystusie (Kpł 18:1–30; BCC).
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 87 (12 sekcji, 45 pkt)...');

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
                  text: `${BOOK_SUB.toUpperCase()} • DZIEŃ ${DAY_NUM} • ${DATE_STR}   |   Strona `,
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
              text: `${BOOK} (${BOOK_SUB.toUpperCase()}) • MIESIĄC 3 • DZIEŃ ${DAY_NUM}`,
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
              text: `${DATE_FORMATTED}   |   Czytanie: ${READING} (BCC)`,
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
## ${BOOK} ${READING} (BCC) — ${TITLE}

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

const docxFilename = `Z_Biblia_za_Pan_Brat_Dzien_${DAY_NUM}_${DATE_STR}.docx`;
const docxBuffer = await Packer.toBuffer(doc);
const targetDirs = [
  'H:/Mój dysk/OA - orkiestracja Agentowa/produkowane przez Agentów',
  'C:/Users/czark/Desktop',
  QUEUE_DIR,
];
for (const dir of targetDirs) {
  fs.mkdirSync(dir, { recursive: true });
  const outPath = path.join(dir, docxFilename);
  fs.writeFileSync(outPath, docxBuffer);
  console.log(`✅ Zapisano DOCX: ${outPath} (${docxBuffer.length} bajtów)`);
}

fs.mkdirSync(path.join(REPO, 'scripts/content'), { recursive: true });
fs.writeFileSync(path.join(REPO, `scripts/content/pakiet-day${DAY_NUM}-5wersji.md`), pakiet5wersji, 'utf8');
fs.writeFileSync(path.join(REPO, `scripts/content/kc-day${DAY_NUM}-lesson.txt`), lessonDocxText, 'utf8');
console.log(`✅ Zapisano pakiet-day${DAY_NUM}-5wersji.md oraz kc-day${DAY_NUM}-lesson.txt`);

// ── GRAFIKA DNIA 87 ──
const queueImgPath = path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME);
const repoImgPath = path.join(REPO, IMG_REL_PATH);
if (!fs.existsSync(queueImgPath) && !fs.existsSync(repoImgPath)) {
  throw new Error(`Brak obrazu dziennego Dnia ${DAY_NUM}: ${repoImgPath}`);
}
if (fs.existsSync(queueImgPath) && !fs.existsSync(repoImgPath)) {
  fs.mkdirSync(path.dirname(repoImgPath), { recursive: true });
  fs.copyFileSync(queueImgPath, repoImgPath);
} else if (fs.existsSync(repoImgPath) && !fs.existsSync(queueImgPath)) {
  fs.mkdirSync(path.dirname(queueImgPath), { recursive: true });
  fs.copyFileSync(repoImgPath, queueImgPath);
}
const imgBuf = fs.readFileSync(repoImgPath);
console.log(`✅ Zweryfikowano grafikę Dnia ${DAY_NUM}: ${repoImgPath} (${imgBuf.length} B, md5=${crypto.createHash('md5').update(imgBuf).digest('hex')})`);

// ── BUDOWANIE STRONY HTML LEKCJI DNIA 87 (STANDARD DNIA 1 + BCC + 12 SEKCJI + 45 PKT) ──
console.log(`🌐 Generuję plik HTML lekcji Dnia ${DAY_NUM} (4 ścieżki Clean URLs + kolejka-publikacji)...`);

const html = `<!DOCTYPE html>
<html lang="pl" class="dark scroll-smooth">
<head>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-Y4EFTVBPE3"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config','G-Y4EFTVBPE3',(function(){try{var s=location.search,k='cc_team';if(/[?&]cc_team=1/.test(s))localStorage.setItem(k,'1');if(/[?&]cc_team=0/.test(s))localStorage.removeItem(k);if(localStorage.getItem(k)==='1'||/[?&]in_mcr=1/.test(s)||window.obsstudio)return{traffic_type:'internal'}}catch(e){}return{}})());
</script><script src="/js/cc-analytics.js?v=20261026_1" defer></script>

  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>Dzień ${DAY_NUM}: ${TITLE} (${READING}) | Z Biblią za Pan Brat | LUMINA Bible Academy</title>
  <meta name="description" content="Dzień ${DAY_NUM} Kursu Codziennego Pisma Świętego „Z Biblią za Pan Brat”. ${BOOK} ${READING} (Biblia Christian Culture): ${SUBTITLE}" />
  <link rel="canonical" href="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />
  <meta property="og:url" content="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />
  <meta property="og:title" content="Dzień ${DAY_NUM}: ${TITLE} (${READING})" />
  <meta property="og:description" content="${SUBTITLE}" />
  <meta property="og:image" content="https://polskieradio.cc/${IMG_REL_PATH}?v=20261226" />

  <!-- Fonts: Cinzel, Playfair Display, Plus Jakarta Sans, Lora, Inter -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;900&family=Inter:wght@300;400;500;600;700&family=Lora:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Playfair+Display:ital,wght@0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />

  <!-- Shared Lumina Courses CSS -->
  <link rel="stylesheet" href="/css/lumina-courses.css?v=20261225_orange2" />

  <!-- Tailwind CDN fallback -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            'brand-gold': '#C4A35A',
            'brand-gold-light': '#E2CC9A',
            'brand-gold-dark': '#8E6E32',
            'brand-dark': '#060A10',
            'brand-navy': '#0A121E',
            'brand-panel': '#0F1A2A',
            'brand-border': 'rgba(196,163,90,0.22)',
            'brand-line': 'rgba(255,255,255,0.08)'
          },
          fontFamily: {
            serif: ['Lora', 'Georgia', 'serif'],
            display: ['Cinzel', 'Playfair Display', 'serif'],
            sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', 'sans-serif']
          }
        }
      }
    }
  </script>

  <style>
    body { background: #07090E; color: #f1f5f9; }
    .ak-header { background: rgba(7,9,14,0.95); backdrop-filter: blur(16px); border-bottom: 1px solid rgba(196,163,90,0.18); position: sticky; top: 0; z-index: 50; }
    .ak-header #reader-font-label,
    .ak-header #tts-btn-text,
    .ak-header .theme-toggle-label,
    .ak-header #ccTopSubLink .sr-only,
    .ak-header #ccTopSubLink span:not(:first-child),
    .ak-header a[href*="patronite"] .sr-only,
    .ak-header a[href*="patronite"] span:not(:first-child),
    .ak-header #cc-auth-nav-container span { display: none !important; }
    @media (min-width: 640px) {
      .ak-header #reader-font-label,
      .ak-header #tts-btn-text,
      .ak-header .theme-toggle-label,
      .ak-header #ccTopSubLink span:not(.sr-only),
      .ak-header a[href*="patronite"] span:not(.sr-only),
      .ak-header #cc-auth-nav-container span { display: inline !important; }
    }
    .kc-card {
      background: #0D1522;
      border: 1px solid rgba(196,163,90,0.22);
      border-radius: 1.25rem;
      padding: 1.5rem;
      position: relative;
    }
    @media (min-width: 640px) {
      .kc-card { padding: 2rem; }
    }
    .kc-prose-reading {
      font-family: 'Lora', Georgia, serif;
      font-size: 1.0625rem;
      line-height: 1.85;
      color: #e2e8f0;
    }
    .kc-prose-reading p { margin-bottom: 1rem; }
    .verse-num {
      color: #C4A35A;
      font-weight: 700;
      font-size: 0.85em;
      margin-right: 0.35rem;
    }
    .strong-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.25rem 0.65rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      background: rgba(196,163,90,0.12);
      border: 1px solid rgba(196,163,90,0.3);
      color: #E2CC9A;
      margin: 0.2rem;
    }
    .strong-chip .strong-id { color: #f59e0b; font-weight: 700; }
    .strong-chip .strong-orig { font-style: italic; }
  </style>
</head>
<body class="font-sans antialiased text-zinc-100 selection:bg-amber-500/30 selection:text-amber-200">

  <!-- TOP HEADER (wzór Dnia 1) -->
  <header class="ak-header">
    <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
      <div class="flex items-center gap-3 sm:gap-4">
        <a href="/akademia/kurscodzienny" class="flex items-center gap-2.5 min-h-[44px]" title="Powrót do Kursu Codziennego">
          <span class="text-amber-400 text-lg">🎓</span>
          <div class="flex items-center gap-2">
            <span class="font-display text-sm font-bold text-brand-gold tracking-widest">LUMINA</span>
            <span class="text-xs font-semibold text-zinc-400 hidden md:inline ak-header-brand-sub">BIBLE ACADEMY</span>
          </div>
        </a>
        <span class="text-zinc-700 hidden md:inline ak-header-slash">/</span>
        <a href="/akademia/kurscodzienny" class="text-xs font-semibold text-amber-200/90 hover:text-amber-300 whitespace-nowrap hidden md:inline ak-header-course-title">
          Z Biblią za Pan Brat
        </a>
      </div>

      <div class="flex items-center gap-2 sm:gap-3">
        <button type="button" id="btn-reader-font" onclick="toggleReaderFont()" class="kc-reader-pill" title="Zmień krój pisma: Lora (Książkowa szeryfowa) / Inter (Ekranowa bezszeryfowa)">
          <i class="fa-solid fa-font text-amber-400 text-xs"></i>
          <span id="reader-font-label" class="sr-only font-semibold">Krój: Lora</span>
        </button>

        <button type="button" id="btn-theme-toggle" onclick="toggleCourseTheme()" class="kc-reader-pill cin-btn-theme" title="Przełącz motyw (Jasny / Ciemny)" aria-label="Przełącz motyw">
          <i class="fa-solid fa-sun text-amber-400 text-xs theme-toggle-icon"></i>
        </button>

        <div class="hidden md:flex items-center rounded-full border border-zinc-800 bg-zinc-900/80 p-0.5 text-xs text-zinc-400">
          <button type="button" onclick="adjustFontSize(-1)" class="w-8 h-8 flex items-center justify-center rounded-full hover:text-white hover:bg-zinc-800 transition" title="Mniejszy tekst">A-</button>
          <button type="button" onclick="adjustFontSize(1)" class="w-8 h-8 flex items-center justify-center rounded-full hover:text-white hover:bg-zinc-800 font-bold transition" title="Większy tekst">A+</button>
        </div>

        <button type="button" id="btn-audio-tts" onclick="toggleAudioLesson()" class="w-[38px] h-[38px] min-w-[38px] min-h-[38px] p-0 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-300 text-xs font-bold hover:bg-amber-500/20 transition flex items-center justify-center" title="Słuchaj lekcji z lektorem">
          <i class="fa-solid fa-volume-high text-xs" id="tts-icon"></i>
          <span id="tts-btn-text" class="sr-only">Słuchaj Audio</span>
        </button>

        <a href="https://patronite.pl/osobowoscplus" target="_blank" rel="noopener noreferrer" class="w-[38px] h-[38px] min-w-[38px] min-h-[38px] p-0 rounded-full border border-rose-500/30 text-rose-400 text-xs font-semibold hover:bg-rose-500/10 inline-flex items-center justify-center" title="Wspieraj Misję Christian Culture" aria-label="Wspieraj Misję Christian Culture"><span>❤️</span><span class="sr-only">Wspieraj</span></a>
        <div id="cc-auth-nav-container" class="cc-auth-widget-container"></div>
      </div>
    </div>
  </header>

  <!-- BREADCRUMBS & TOP NAV -->
  <nav class="border-b border-brand-line bg-brand-navy/60 text-xs">
    <div class="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between text-zinc-400">
      <div class="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap py-1">
        <a href="/akademia" class="hover:text-amber-400">Akademia</a>
        <span>&gt;</span>
        <a href="/akademia/kurscodzienny" class="hover:text-amber-400">Kurs Codzienny</a>
        <span>&gt;</span>
        <span class="text-zinc-500">Księga Kapłańska</span>
        <span>&gt;</span>
        <span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>
      </div>
      <div class="flex items-center gap-2">
        <a href="/akademia/kurscodzienny" class="text-zinc-400 hover:text-white px-2 py-1 min-h-[32px] flex items-center">Spis Dni</a>
        <span class="text-zinc-700">|</span>
        <a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień ${PREV_DAY}</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień ${NEXT_DAY} (Niedziela) →</span>
        </span>
      </div>
    </div>
  </nav>

  <!-- HERO SECTION -->
  <main class="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8">
    <div class="space-y-4">
      <div class="flex items-center justify-between gap-3 flex-wrap">
        <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-semibold">
          <i class="fa-solid fa-calendar-day"></i>
          <span>Dzień ${DAY_NUM} z 2009</span>
          <span class="text-zinc-600">•</span>
          <span>Trzecia Księga Mojżeszowa</span>
        </span>
        <span class="text-xs text-zinc-400 font-mono">${DATE_SHORT_UPPER}</span>
      </div>

      <h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">
        ${TITLE}
      </h1>

      <p class="text-lg sm:text-xl text-zinc-300 font-serif italic">
        ${SUBTITLE}
      </p>

      <div class="flex items-center gap-3 pt-2">
        <button id="kcJumpShareBtn" type="button" onclick="const el=document.getElementById('ccDailyShare')||document.getElementById('patronat-lekcji');if(el)el.scrollIntoView({behavior:'smooth'});" class="px-4 py-2 rounded-xl bg-brand-gold hover:bg-brand-gold-light text-zinc-950 text-xs font-bold transition flex items-center gap-2 shadow min-h-[44px]">
          <i class="fa-solid fa-arrow-down"></i>
          <span>Podziel się tą lekcją ↓</span>
        </button>
      </div>

      <!-- ILUSTRACJA 16:9 -->
      <div class="relative rounded-2xl overflow-hidden border border-brand-border/40 shadow-2xl bg-brand-navy">
        <img
          src="/${IMG_REL_PATH}?v=20261226"
          alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"
          class="w-full aspect-video object-cover"
          loading="eager"
        />
        <div class="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent text-xs text-zinc-300 flex items-center justify-between gap-2 flex-wrap">
          <span>${IMG_CAPTION}</span>
          <span class="text-brand-gold font-mono font-semibold">Czytanie: ${READING}</span>
        </div>
      </div>

      <!-- WERSET PAMIĘCIOWY (BCC) -->
      <section class="kc-card border-brand-gold/30 bg-gradient-to-br from-amber-500/10 via-transparent to-transparent">
        <div class="flex items-start justify-between gap-4">
          <div class="space-y-2">
            <div class="text-xs uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5">
              <i class="fa-solid fa-bookmark"></i>
              <span>Werset do zapamiętania</span>
            </div>
            <blockquote class="font-serif italic text-base sm:text-lg text-white">
              „${MEMORY_VERSE_QUOTE}”
            </blockquote>
            <p class="text-xs text-zinc-400 font-semibold">— ${MEMORY_REF}</p>
          </div>
          <button
            type="button"
            onclick="navigator.clipboard.writeText('„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}'); this.innerHTML = '<i class=\\'fa-solid fa-check\\'></i> Skopiowano'; setTimeout(() => this.innerHTML = '<i class=\\'fa-regular fa-copy\\'></i> Kopiuj', 2000);"
            class="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 shrink-0 min-h-[44px]"
            title="Kopiuj werset do schowka"
          >
            <i class="fa-regular fa-copy"></i>
            <span>Kopiuj</span>
          </button>
        </div>
      </section>
    </div>

    <!-- MYŚL PRZEWODNIA + WSTĘP -->
    <section class="space-y-6">
      <div class="kc-card space-y-4">
        <h2 class="text-xl font-display font-bold text-brand-gold">Myśl przewodnia</h2>
        <p class="text-zinc-200 font-serif text-lg leading-relaxed">
          ${THEME}
        </p>
      </div>

      <div class="kc-card bg-gradient-to-r from-brand-navy to-brand-panel border-brand-gold/25">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="space-y-1.5">
            <h2 class="text-lg font-display font-bold text-white flex items-center gap-2">
              <i class="fa-solid fa-compass text-brand-gold"></i>
              <span>Zanim otworzysz Biblię — Podróż przez 66 Ksiąg Pisma Świętego</span>
            </h2>
            <p class="text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
              Dzień ${DAY_NUM} z 2009 • Trzecia Księga Mojżeszowa (Księga Kapłańska), rozdział 17 z 27 • Przekład: Biblia Christian Culture (BCC). Bezpośrednio po Dniu Przebłagania (rozdz. 16) rozpoczyna się Kodeks Świętości (rozdz. 17–26): poznaj zakaz samowolnych ołtarzy na otwartym polu oraz tajemnicę słów: „Bo dusza ciała jest we krwi, a Ja dałem ją wam na ołtarzu” (Kpł 17:11).
            </p>
          </div>
          <div class="flex flex-wrap gap-2 shrink-0">
            <a href="/biblia-christian-culture/3-mojzeszowa/17/tekst/" class="px-4 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] text-white text-xs font-bold transition min-h-[44px] inline-flex items-center gap-2">
              <span>Czytaj Kpł 17 (BCC)</span>
              <i class="fa-solid fa-arrow-up-right-from-square"></i>
            </a>
            <a href="/mojabiblia?book=LEV&chapter=17" class="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 text-xs font-semibold transition min-h-[44px] inline-flex items-center gap-2">
              <i class="fa-solid fa-language"></i>
              <span>Porównaj w MojaBiblia</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- TEKST PISMA ŚWIĘTEGO (BCC 16/16) -->
    <section class="kc-card" id="tekst-pisma">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-brand-line">
        <div>
          <h2 class="text-xl sm:text-2xl font-display font-bold text-white">TEKST PISMA ŚWIĘTEGO</h2>
          <p class="text-xs text-amber-300/90 font-semibold">Biblia Christian Culture (BCC) • ${READING} (16/16 wersetów)</p>
        </div>
        <a href="/biblia-christian-culture/3-mojzeszowa/17/tekst/" class="text-xs text-amber-400 hover:text-amber-300 font-serif flex items-center gap-1.5 transition min-h-[44px]">
          <span>Otwórz pełny rozdział BCC</span>
          <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
        </a>
      </div>

      <div class="kc-prose-reading space-y-5">
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Jedno miejsce składania ofiar (1–7)</h3>
${renderPericopeVerses(1, 7)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Ofiary całopalne i zakaz krwi (8–14)</h3>
${renderPericopeVerses(8, 14)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Padlina i zwierzę rozszarpane (15–16)</h3>
${renderPericopeVerses(15, 16)}
        </div>
      </div>

      <div class="mt-6 pt-4 border-t border-brand-line text-xs text-zinc-400">
        <h3 class="font-bold text-amber-300 mb-2">Klucze Językowe &amp; Kody Stronga (${READING})</h3>
        <p class="mb-3">Poniższe terminy hebrajskie tworzą osnowę teologiczną 17. rozdziału Księgi Kapłańskiej:</p>
        <div class="flex flex-wrap gap-1">
          <span class="strong-chip"><span class="strong-id">H7819</span> <span class="strong-orig">שָׁחַט (szachat)</span> — zarżnąć zwierzę na ofiarę lub pokarm (w. 3)</span>
          <span class="strong-chip"><span class="strong-id">H6607</span> <span class="strong-orig">פֶּתַח אֹהֶל מוֹעֵד (petach ohel moed)</span> — wejście do Namiotu Spotkania (w. 4–6, 9)</span>
          <span class="strong-chip"><span class="strong-id">H8002</span> <span class="strong-orig">שְׁלָמִים (szelamim)</span> — ofiara wspólnoty składana PANU (w. 5)</span>
          <span class="strong-chip"><span class="strong-id">H8163</span> <span class="strong-orig">שְׂעִירִם (seirim)</span> — kozły, bożki pustynne (w. 7)</span>
          <span class="strong-chip"><span class="strong-id">H2181</span> <span class="strong-orig">זָנָה (zanah)</span> — uprawiać nierząd duchowy przez bałwochwalstwo (w. 7)</span>
          <span class="strong-chip"><span class="strong-id">H3772</span> <span class="strong-orig">כָּרַת (karat)</span> — odciąć spośród ludu przymierza (w. 4, 9, 10, 14)</span>
          <span class="strong-chip"><span class="strong-id">H1818</span> <span class="strong-orig">דָּם (dam)</span> — krew, nośnik życia i znak przebłagania (w. 4, 6, 10–14)</span>
          <span class="strong-chip"><span class="strong-id">H5315</span> <span class="strong-orig">נֶפֶשׁ (nefesz)</span> — dusza, życie wszelkiego ciała we krwi (w. 10–12, 14–15)</span>
          <span class="strong-chip"><span class="strong-id">H3722</span> <span class="strong-orig">כָּפַר (kipper)</span> — dokonywać przebłagania na ołtarzu (w. 11)</span>
          <span class="strong-chip"><span class="strong-id">H1616</span> <span class="strong-orig">גֵּר (ger)</span> — przybysz mieszkający pośród Izraela (w. 8, 10, 12–13, 15)</span>
        </div>
      </div>
    </section>

    <!-- 5 CZĘŚCI LEKCJI (45 PUNKTÓW EGZEGETYCZNYCH) -->
    <section class="kc-card space-y-6">
      <div class="border-b border-brand-line pb-3">
        <h2 class="text-2xl font-display font-bold text-white">Analiza egzegetyczna i formacja teologiczna</h2>
        <p class="text-xs text-amber-300/90 font-semibold mt-1">5 części studium ${READING} (45 punktów analitycznych • Biblia Christian Culture)</p>
      </div>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">I</span>
          JEDNO MIEJSCE OFIARY I OCHRONA PRZED „OTWARTYM POLEM” (KPŁ 17:1–7)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>1. Kpł 17:1–2:</strong> „Przemów do Aarona, do jego synów i do wszystkich synów Izraela” — po raz pierwszy w tej części księgi nakaz trafia równocześnie do kapłanów i całego ludu, bo świętość życia dotyczy każdego domu.</p>
          <p><strong>2. Kpł 17:3:</strong> „Każdy człowiek z domu Izraela, który zarżnie wołu albo jagnię, albo kozę w obozie albo zarżnie poza obozem...” — wszystkie trzy główne gatunki zwierząt ofiarnych z Kpł 1–7 zostają objęte jednolitą dyscypliną.</p>
          <p><strong>3. Kpł 17:4:</strong> „a nie przyniesie go do wejścia do Namiotu Spotkania (<em>petach ohel moed</em>)... krew będzie poczytana temu człowiekowi; krew przelał i człowiek ten zostanie odcięty (<em>karat</em>, H3772)” — na pustyni mięso tych zwierząt było niemal zawsze połączone z ofiarą wspólnoty.</p>
          <p><strong>4. Kpł 17:4:</strong> Dlaczego samowolne zabicie zwierzęcia nazwano „przelaniem krwi”? Ponieważ w sercu człowieka pozbawione kontroli zabijanie łatwo prowadziło do lekceważenia życia oraz tajemnych obrzędów pogańskich.</p>
          <p><strong>5. Kpł 17:5:</strong> „Aby synowie Izraela przynosili swoje ofiary, które składają na otwartym polu... i składali je jako ofiary wspólnoty (<em>szelamim</em>, H8002) PANU” — „otwarte pole” poza nadzorem Przybytku stawało się strefą duchowego kompromisu!</p>
          <p><strong>6. Kpł 17:6:</strong> „Kapłan pokropi krwią ołtarz PANA u wejścia do Namiotu Spotkania i spali tłuszcz jako miłą woń PANU” — krew i tłuszcz wracały do jedynego prawowitego ołtarza jako cześć należna Bogu Stwórcy.</p>
          <p><strong>7. Kpł 17:7:</strong> „Nie będą już składać swoich ofiar kozłom (<em>seirim</em>, H8163), za którymi uprawiają nierząd (<em>zanah</em>, H2181)” — prywatne ołtarze nie były neutralne, lecz szybko otwierały drzwi mrocznym mocom!</p>
          <p><strong>8. Kpł 17:7:</strong> „Będzie to dla nich ustawa wieczna na ich pokolenia” — zasada jednego centrum oddawania czci Bogu przygotowywała nakaz z Pwt 12:5, 13–14 oraz wyłączność Chrystusa w Nowym Testamencie.</p>
          <p><strong>9. Kpł 17:1–7:</strong> Gdy później Izrael wszedł do Ziemi Obiecanej, Pwt 12:15 pozwoliło na świecki ubój na pokarm z dala od świątyni (z wylaniem krwi na ziemię), lecz zasada jednego ołtarza ofiarnego pozostała niewzruszona na zawsze!</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
          JEDNA USTAWA DLA TUBYLCA I PRZYBYSZA — WYŁĄCZNOŚĆ OŁTARZA (KPŁ 17:8–9)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>10. Kpł 17:8:</strong> „Każdy człowiek z domu Izraela i spośród przybyszów (<em>ger</em>, H1616), którzy mieszkają pośród nich, który złoży ofiarę całopalną albo ofiarę...” — przepis rozszerza się na ofiary całopalne oraz cudzoziemców osiadłych wśród ludu.</p>
          <p><strong>11. Kpł 17:8:</strong> Pięciokrotne powtórzenie słowa „przybysz” w tym krótkim rozdziale (w. 8, 10, 12, 13, 15) dowodzi, że Bóg od początku otwierał obóz na inne narody, poddając je tej samej prawdzie i ochronie.</p>
          <p><strong>12. Kpł 17:9:</strong> „a nie przyniesie jej do wejścia do Namiotu Spotkania, aby uczynić ją PANU, człowiek ten zostanie odcięty od swojego ludu” — nawet ofiara złożona w dobrej intencji, ale poza Słowem Boga, jest buntem, a nie posłuszeństwem.</p>
          <p><strong>13. Kpł 17:8–9:</strong> Porównajmy to z przykładem króla Saula w 1 Sm 13:8–14 lub synów Aarona z Kpł 10:1–2: Bóg ceni posłuszeństwo ponad ludzką improwizację religijną.</p>
          <p><strong>14. Kpł 17:8–9:</strong> Jedno wejście do Namiotu Spotkania było jedynym miejscem przebłagania — uczyło Izraela, że człowiek nie dyktuje Bogu warunków pojednania.</p>
          <p><strong>15. Kpł 17:8–9:</strong> Ta sama brama stała otworem dla każdego — bogatego księcia, ubogiego Izraelity i przybysza z obcego narodu.</p>
          <p><strong>16. Kpł 17:8–9:</strong> Zakaz „otwartego pola” przypomina dzisiaj, że wiara biblijna nie jest dowolną mieszanką prywatnych wierzeń, lecz trzymaniem się jedynego fundamentu położonego przez Boga (1 Kor 3:11).</p>
          <p><strong>17. Kpł 17:8–9:</strong> Jedność miejsca ofiary budowała jedność całego narodu wokół jednego Boga — zapowiedź jednego Kościoła zgromadzonego wokół jednego Zbawiciela (Ef 4:4–6).</p>
          <p><strong>18. Kpł 17:8–9:</strong> Kto omijał wejście do Namiotu Spotkania, sam odcinał się od źródła życia — podobnie jak ten, kto dziś odrzuca jedynego Pośrednika (1 Tm 2:5; J 14:6).</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
          „DUSZA CIAŁA JEST WE KRWI” — TEOLOGIA PRZEBŁAGANIA (KPŁ 17:10–12)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>19. Kpł 17:10:</strong> „który będzie jadł jakąkolwiek krew, zwrócę Moje oblicze przeciw duszy jedzącej krew i odetnę ją spośród jej ludu” — Bóg osobiście staje jako Obrońca świętości krwi, używając najmocniejszego ostrzeżenia w Pięcioksięgu.</p>
          <p><strong>20. Kpł 17:10:</strong> Starożytne narody piły krew lub jadły surowe mięso z krwią, wierząc w magiczne przejęcie siły życia albo uprawiając wróżbiarstwo (por. Kpł 19:26; 1 Sm 14:32–34).</p>
          <p><strong>21. Kpł 17:11:</strong> „Bo dusza (<em>nefesz</em>, H5315) ciała jest we krwi (<em>dam</em>, H1818)” — po raz pierwszy po Rdz 9:4 Pismo podaje tak przejrzyste uzasadnienie: krew niesie życie nadane przez samego Stwórcę!</p>
          <p><strong>22. Kpł 17:11:</strong> „a Ja dałem ją wam na ołtarzu, aby dokonywać przebłagania (<em>kipper</em>, H3722) za wasze dusze” — oto bijące serce biblijnej nauki o odkupieniu! To nie człowiek wręcza Bogu łapówkę; to sam Bóg daje środek pojednania na ołtarzu!</p>
          <p><strong>23. Kpł 17:11:</strong> „bo krew dokonuje przebłagania przez duszę” — życie oddane zamiast życia! Niewinne życie złożone na ołtarzu staje w miejscu winnego grzesznika, który zasłużył na śmierć (Rz 6:23).</p>
          <p><strong>24. Kpł 17:11:</strong> Słowo „przebłaganie” (<em>kipper</em>, H3722) oznacza zakrycie winy, oczyszczenie i pojednanie przed obliczem Świętego Boga — dokładnie to, co dzień wcześniej ukazała liturgia Kpł 16.</p>
          <p><strong>25. Kpł 17:12:</strong> „Żadna dusza spośród was nie będzie jadła krwi i przybysz mieszkający pośród was nie będzie jadł krwi” — zakaz krwi wypływa z dwóch powodów: szacunku dla życia stworzenia oraz czci dla ołtarza przebłagania.</p>
          <p><strong>26. Kpł 17:10–12:</strong> Kto lekceważył krew, zamieniał święty znak odkupienia w pospolity posiłek — przestrogę tę powtarza Nowy Testament w mocnych słowach Hbr 10:29!</p>
          <p><strong>27. Kpł 17:10–12:</strong> W całej Biblii krew nie symbolizuje śmierci dla samej śmierci, lecz bezcenny koszt życia oddanego w miłości za uratowanie drugiego człowieka.</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
          ZWIERZYNA ŁOWNA, PRZYKRYCIE KRWI ZIEMIĄ I PADLINA (KPŁ 17:13–16)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>28. Kpł 17:13:</strong> „który upoluje zwierzynę łowną albo ptaka, który się jada, wyleje jego krew i przykryje ją ziemią” — dzikich zwierząt nie składano na ołtarzu, a jednak ich krew nadal należała do Stwórcy!</p>
          <p><strong>29. Kpł 17:13:</strong> Przykrycie wylanej krwi ziemią (<em>afar</em>, H6083) było codziennym gestem pokory myśliwego na pustyni: to życie nie należy do mnie, oddaję je z czcią Bogu i ziemi.</p>
          <p><strong>30. Kpł 17:13:</strong> W Księdze Powtórzonego Prawa 12:16 i 23–24 Bóg rozszerza tę samą zasadę na każdy domowy stół w Kanaanie: „wylejesz ją na ziemię jak wodę”.</p>
          <p><strong>31. Kpł 17:14:</strong> „Bo dusza wszelkiego ciała — jego krew jest jego duszą” — trzykrotne powtórzenie tej prawdy w wersetach 11 i 14 wbija ją głęboko w pamięć pokoleń: żadne życie nie jest tanie!</p>
          <p><strong>32. Kpł 17:15:</strong> „Każda dusza, która zje padlinę albo zwierzę rozszarpane... wypierze swoje szaty, wykąpie się w wodzie i będzie nieczysta do wieczora, a potem czysta” — w takim zwierzęciu krew nie została spuszczona, a rozkład zagrażał zdrowiu.</p>
          <p><strong>33. Kpł 17:15:</strong> Widać tu miłosierdzie prawa: gdy wędrowiec lub nieświadomy człowiek zjadł padlinę, nie podlegał wyrokowi śmierci, lecz konkretnemu oczyszczeniu wodą i praniu szat.</p>
          <p><strong>34. Kpł 17:16:</strong> „Jeśli nie wypierze i ciała nie wykąpie, poniesie swoją winę” — lekceważenie drogi oczyszczenia wyznaczonej przez Boga czyni człowieka odpowiedzialnym za własny upór!</p>
          <p><strong>35. Kpł 17:13–16:</strong> Zarówno na ołtarzu, jak i przy ognisku myśliwego pośrodku pól człowiek pamięta, że Bóg widzi nasz stosunek do stworzenia, pokarmu, zdrowia i życia.</p>
          <p><strong>36. Kpł 17:1–16:</strong> Zakończenie rozdziału 17 stanowi idealny pomost do rozdziału 18 (świętość małżeństwa i rodziny): najpierw cześć dla Boga i dla krwi/życia, a następnie czystość domu i przymierza!</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
          CHRYSTOCENTRYZM — JEDYNY OŁTARZ GOLGOTY I KREW NOWEGO PRZYMIERZA (KPŁ 17 → NOWY TESTAMENT)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>37. J 14:6; Dz 4:12:</strong> Jedno wejście do Namiotu Spotkania (Kpł 17:4–9) wypełnia się w słowach Jezusa: „Ja jestem drogą i prawdą, i życiem. Nikt nie przychodzi do Ojca inaczej, jak tylko przeze Mnie” (J 14:6, BCC)!</p>
          <p><strong>38. Hbr 9:22; Rz 3:24–25:</strong> Kpł 17:11 jest fundamentem Ewangelii: „bez przelania krwi nie ma przebaczenia” (Hbr 9:22, BCC), a Bóg ustanowił Mesjasza Jezusa „przebłaganiem przez wiarę w Jego krwi” (Rz 3:25, BCC)!</p>
          <p><strong>39. Hbr 9:11–14; Hbr 10:10–14:</strong> Krew zwierząt była cieniem wskazującym na Tego, który „przez własną krew wszedł raz na zawsze do świętych, znalazłszy wieczne odkupienie” (Hbr 9:12, BCC) i „jedną bowiem ofiarą udoskonalił na zawsze uświęcanych” (Hbr 10:14, BCC)!</p>
          <p><strong>40. Hbr 13:10–13:</strong> „Mamy ołtarz, z którego nie mają prawa jeść ci, którzy służą namiotowi... Dlatego i Jezus, aby uświęcić lud własną krwią, cierpiał poza bramą” (BCC) — nasz jedyny ołtarz to krzyż Jezusa!</p>
          <p><strong>41. 1 P 1:18–19; Rz 5:8–9:</strong> Zostaliśmy wykupieni „drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy” (1 P 1:19, BCC), a „usprawiedliwieni teraz w Jego krwi, będziemy przez Niego ocaleni od gniewu” (Rz 5:9, BCC)!</p>
          <p><strong>42. J 6:53–56; Mt 26:28:</strong> Zakaz picia krwi zwierząt (Kpł 17:10–14) rozjaśnia słowa Jezusa o piciu Jego krwi (J 6:53–56, BCC): krew zwierząt nie dawała życia wiecznego — tylko Syn Boży przez wiarę w Jego ofiarę daje nam udział w Swoim wiecznym życiu!</p>
          <p><strong>43. Dz 15:20, 29:</strong> Na Soborze Jerozolimskim Apostołowie — nawiązując do Kpł 17–18 — wzywali nawróconych z pogan, by powstrzymywali się „od ofiar składanych bożkom, od krwi, od tego, co uduszone, i od nierządu” (BCC).</p>
          <p><strong>44. 1 J 1:7; Hbr 10:29:</strong> „a krew Jezusa, Jego Syna, oczyszcza nas z każdego grzechu” (1 J 1:7, BCC) — nigdy nie traktujmy tej świętej krwi przymierza jak rzeczy pospolitej!</p>
          <p><strong>45. Ap 1:5; Ap 5:9:</strong> W wieczności zabrzmi pieśń odkupionych przed Barankiem: „zostałeś zabity i wykupiłeś dla Boga swoją krwią ludzi z każdego pokolenia i języka, i ludu, i narodu” (Ap 5:9, BCC)!</p>
        </div>
      </article>
    </section>

    <!-- JEZUS W CENTRUM -->
    <section class="kc-card border-amber-500/25">
      <h2 class="text-2xl font-display font-bold text-amber-300 mb-4">Jezus w centrum — 6 wglądów chrystocentrycznych</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-zinc-200 leading-relaxed">
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">1. Jedno miejsce spotkania z Ojcem (Kpł 17:4–9)</strong>
          „Mówi mu Jezus: „Ja jestem drogą i prawdą, i życiem. Nikt nie przychodzi do Ojca inaczej, jak tylko przeze Mnie.” <span class="text-zinc-400">(J 14:6, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">2. Nasz jedyny Ołtarz poza bramą (Kpł 17:4–6)</strong>
          „Mamy ołtarz, z którego nie mają prawa jeść ci, którzy służą namiotowi... Dlatego i Jezus, aby uświęcić lud własną krwią, cierpiał poza bramą.” <span class="text-zinc-400">(Hbr 13:10, 12, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">3. Przebłaganie dane przez Boga (Kpł 17:11)</strong>
          „którego Bóg ustanowił przebłaganiem przez wiarę w Jego krwi...” <span class="text-zinc-400">(Rz 3:25, BCC)</span> oraz „drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy” <span class="text-zinc-400">(1 P 1:19, BCC)</span>.
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">4. Raz na zawsze za zasłoną (Kpł 17:11)</strong>
          „I niemal wszystko krwią jest oczyszczane według Prawa, a bez przelania krwi nie ma przebaczenia.” <span class="text-zinc-400">(Hbr 9:22, BCC; por. Hbr 9:12)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">5. Życie wieczne w krwi Syna (Kpł 17:11, 14)</strong>
          „Kto spożywa Moje ciało i pije Moją krew, ma życie wieczne, a Ja go wskrzeszę w dniu ostatecznym.” <span class="text-zinc-400">(J 6:54, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">6. Odkupienie tubylca i przybysza (Kpł 17:8)</strong>
          „zostałeś zabity i wykupiłeś dla Boga swoją krwią ludzi z każdego pokolenia i języka, i ludu, i narodu” <span class="text-zinc-400">(Ap 5:9, BCC; por. 1 J 1:7)</span>.
        </div>
      </div>
    </section>

    <!-- SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE -->
    <section class="kc-card">
      <div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">
        <i class="fa-solid fa-magnifying-glass"></i>
        <span>Porównaj wersety we własnym Piśmie Świętym</span>
      </div>
      <h2 class="text-xl sm:text-2xl font-display font-bold text-white mb-4">
        Sprawdź w Biblii — 12 Wersetów Porównawczych (${READING})
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 17:3–5 → Pwt 12:5, 13–14 (Jedno miejsce ofiary)</strong>: Dlaczego Bóg zakazał składania całopaleń „w każdym miejscu, które zobaczysz”, wskazując jedno miejsce wybrane przez Siebie?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 17:4–9 → J 14:6 (Jedyna droga do Ojca)</strong>: Jak jedyne wejście do Namiotu Spotkania zapowiada wyłączność Jezusa jako jedynego Pośrednika do Ojca?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 17:7 → 1 Kor 10:20–21 (Ofiary kozłom / bożkom)</strong>: Dlaczego Apostoł Paweł przestrzega przed łączeniem stołu Pańskiego ze stołem demonów?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 17:8–15 → Ef 2:13–19 (Tubylec i przybysz)</strong>: Jak pięciokrotne włączenie „przybysza” w Kpł 17 zapowiada przyjęcie pogan do domu Bożego przez krew Mesjasza?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 17:10–14 → Rdz 9:4–6 (Krew jest życiem)</strong>: Jak zakaz spożywania krwi dany Noemu wiąże się z obroną godności każdego ludzkiego życia?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 17:11 → Hbr 9:22 (Bez przelania krwi)</strong>: Dlaczego w Bożym porządku sprawiedliwości i łaski to właśnie krew dokonuje przebłagania za duszę?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 17:11 → Rz 3:24–25 („Ja dałem ją wam na ołtarzu”)</strong>: Co zmienia fakt, że to sam Bóg daje krew przebłagania, zamiast czekać na ludzkie zasługi?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 17:11 → Hbr 9:11–14 (Oczyszczenie sumienia)</strong>: Czym różniło się obrzędowe oczyszczenie ciała przez krew zwierząt od oczyszczenia sumienia przez krew Chrystusa?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 17:11–14 → J 6:53–56 (Ciało i krew Syna)</strong>: Dlaczego zakaz spożywania krwi zwierzęcej rozjaśnia duchowy sens słów Jezusa o życiu wiecznym w Jego krwi?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 17:13 → Pwt 12:16, 23–24 (Wylanie krwi na ziemię)</strong>: Czego uczy nakaz przykrycia wylanej krwi ziemią o codziennej wdzięczności i pokorze wobec Stwórcy?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 17:10–15 → Dz 15:20, 29 (Sobór Jerozolimski)</strong>: Dlaczego Apostołowie powtórzyli cztery przestrogi z Kpł 17–18 w liście do Kościołów z pogan?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 17:4–6 → Hbr 13:10–13 (Ołtarz poza bramą)</strong>: Co oznacza dla nas dzisiaj wezwanie: „Mamy ołtarz... Wyjdźmy więc do Niego poza obóz”?</div>
      </div>
    </section>

    <!-- PRAWDA NA DZIŚ -->
    <section class="kc-card">
      <h2 class="text-2xl font-display font-bold text-white mb-4">Prawda na dziś — 8 zasad (co zmienia się w moim patrzeniu)</h2>
      <ul class="space-y-2.5 text-sm sm:text-base text-zinc-200 list-disc list-inside font-serif">
        <li>Oddawanie czci Bogu ma jedno centrum ustanowione przez Słowo — nie buduję własnych ołtarzy „na otwartym polu” według chwilowych nastrojów (Kpł 17:4–5; J 14:6).</li>
        <li>Każde bałwochwalstwo, przesąd lub zabobon jest w oczach Boga duchową zdradą — nie mieszam wiary w Chrystusa z bożkami tego świata (Kpł 17:7; 1 Kor 10:20).</li>
        <li>Moje zbawienie jest darem inicjatywy Boga: to On sam powiedział „Ja dałem ją wam na ołtarzu” i oddał Swojego Syna jako przebłaganie (Kpł 17:11; Rz 3:25).</li>
        <li>Życie ludzkie i całe stworzenie pochodzą od Boga — traktuję swoje ciało, zdrowie oraz życie bliźnich z najwyższym szacunkiem i wdzięcznością (Kpł 17:11, 14; Rdz 9:5–6).</li>
        <li>Przed Bogiem nie ma podziału na lepszego „tubylca” i gorszego „przybysza” — każdego obowiązuje ta sama świętość i ta sama łaska krzyża (Kpł 17:8–15; Ap 5:9).</li>
        <li>Czczę drogocenną krew Jezusa Mesjasza i nigdy nie traktuję Jego łaski powierzchownie ani jak rzeczy pospolitej (1 P 1:18–19; Hbr 10:29).</li>
        <li>Nawet w zwyczajnych sprawach codzienności — przy stole, w pracy i w odpoczynku — żyję przed obliczem Dawcy życia (Kpł 17:13–15; Dz 15:29).</li>
        <li>Gdy zgrzeszę lub zbłądzę, natychmiast przychodzę do drogi oczyszczenia w Chrystusie, zamiast zwlekać i „ponosić swoją winę” w uporze (Kpł 17:16; 1 J 1:7).</li>
      </ul>
    </section>

    <!-- PYTANIA DO SERCA -->
    <section class="kc-card">
      <h2 class="text-2xl font-display font-bold text-white mb-4">Pomyśl — 8 pytań do serca</h2>
      <ol class="space-y-3 text-sm sm:text-base text-zinc-200 list-decimal list-inside font-serif">
        <li>Czy w Twoim życiu duchowym istnieje „otwarte pole” — miejsce poza Bożym Słowem, gdzie próbujesz układać własne zasady wiary i pocieszenia (Kpł 17:5)?</li>
        <li>Czy pamiętasz, że nie Ty musisz ubłagać niechętnego Boga — to sam Bóg mówi z miłością: „Ja dałem ją wam na ołtarzu” (Kpł 17:11; Rz 5:8)?</li>
        <li>Czy w codziennym pośpiechu potrafisz zatrzymać się z wdzięcznością nad tym, że każde bicie serca i każdy oddech są darem Stwórcy (Kpł 17:14)?</li>
        <li>Czy w swoim sercu nie zostawiasz ukrytego miejsca dla współczesnych „kozków” — bożków pieniądza, kontroli, horoskopów, lęku lub ludzkiego poklasku (Kpł 17:7)?</li>
        <li>Czy traktujesz „przybysza” — obcego, nowego we wspólnocie, człowieka innego pochodzenia — z taką samą równością i szacunkiem jak Bóg w Kpł 17:8–15?</li>
        <li>Co sprawia, że krew Jezusa Mesjasza jest dla Ciebie naprawdę „drogocenna” (1 P 1:19), a nie tylko utartym słowem z pieśni?</li>
        <li>Czy po upadku natychmiast korzystasz z oczyszczenia w Chrystusie, czy zwlekasz z uporem jak człowiek z Kpł 17:16?</li>
        <li>W jaki konkretny sposób możesz dzisiaj wyjść z Jezusem „poza obóz” (Hbr 13:13), dając odważne świadectwo o jedynym Zbawicielu?</li>
      </ol>
    </section>

    <!-- QUIZ -->
    <section class="kc-card" id="quiz-section">
      <h2 class="text-2xl font-display font-bold text-white mb-2">Mały quiz wiedzy biblijnej (20 pytań)</h2>
      <p class="text-xs text-zinc-400 mb-6">Sprawdź swoją uważność z lektury: 20 Pytań z Kpł 17 (Biblia Christian Culture).</p>
      <div id="quiz-container" class="space-y-5"></div>
      <div id="quiz-result" class="hidden mt-6 p-5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-center">
        <p id="quiz-score-text" class="text-lg font-bold text-amber-300"></p>
        <p id="quiz-feedback" class="text-sm text-zinc-300 mt-1"></p>
      </div>
    </section>

    <!-- TWOJA DECYZJA -->
    <section class="kc-card border-brand-gold/25">
      <h2 class="text-2xl font-display font-bold text-brand-gold mb-3">Twoja decyzja</h2>
      <p class="text-sm sm:text-base text-zinc-200 font-serif leading-relaxed mb-4">
        Siedemnasty rozdział Trzeciej Księgi Mojżeszowej stawia przed nami klarowny wybór: albo rozproszymy swoje serce na „otwartym polu” ludzkich bożków i samowoli, albo przyjdziemy do jednego miejsca wyznaczonego przez Boga — przed Ołtarz łaski, na którym sam Ojciec podarował nam życie i przebłaganie w krwi swojego Syna, Jezusa Mesjasza!
      </p>
      <div class="p-4 rounded-xl bg-black/40 border border-brand-gold/30 mb-4">
        <p class="text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">Moja Decyzja — Osobiste Wyznanie:</p>
        <p class="font-serif italic text-sm sm:text-base text-white">
          „PANIE, mój Boże i Stwórco życia! Dziękuję Ci, że nie zostawiłeś mnie na otwartym polu własnych złudzeń, lecz wskazałeś jedno miejsce pojednania — krzyż mojego Pana Jezusa Mesjasza. Wierzę, że to Ty sam dałeś Jego drogocenną krew na ołtarzu przebłagania za moją duszę. Odrzucam wszelkie fałszywe podpory i bożki tego świata, czczę każdy dar życia i powierzam Ci cały mój dzisiejszy dzień!”
        </p>
      </div>
      <textarea id="kc-input-decision" rows="3" placeholder="Zapisz swoją osobistą decyzję na dziś..." class="w-full rounded-xl bg-zinc-900/80 border border-brand-line p-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"></textarea>
    </section>

    <!-- MODLITWA -->
    <section class="kc-card border-amber-500/25 bg-amber-500/5">
      <h2 class="text-2xl font-display font-bold text-amber-300 mb-3">Modlitwa na 26 grudnia 2026 r.</h2>
      <div class="font-serif italic text-base sm:text-lg text-zinc-100 leading-relaxed space-y-3">
        <p>„Święty PANIE, Stwórco wszelkiego ciała i Dawco życia! Dziękujemy Ci za szesnaście wersetów siedemnastego rozdziału Trzeciej Księgi Mojżeszowej, które tak jasno ukazują nam świętość życia we krwi oraz jedyność Twojego ołtarza.</p>
        <p>Dziękujemy Ci, Jezu Mesjaszu, że cierpiałeś poza bramą i przez własną, nieskalaną krew wszedłeś raz na zawsze do miejsca świętego, aby oczyścić nasze sumienia od martwych dzieł.</p>
        <p>Strzeż naszych serc przed każdym duchowym rozproszeniem i bałwochwalstwem „na otwartym polu”, naucz nas głębokiego szacunku dla życia każdego człowieka — od poczęcia po starość — oraz prowadź nas w pokoju i wierności w tę grudniową sobotę. Przez Jezusa, naszego Pana i Arcykapłana. Amen!”</p>
      </div>
    </section>

    <!-- ZADANIE NA DZIŚ & TWÓJ ZAPIS -->
    <section class="kc-card space-y-6">
      <div>
        <h2 class="text-2xl font-display font-bold text-white mb-2">Zadanie na dziś &amp; Twój Zapis (7 zadań taktycznych)</h2>
        <p class="text-sm text-zinc-300">Po przeczytaniu Kpł 17:1–16 (BCC) wykonaj dzisiejsze kroki formacji biblijnej:</p>
      </div>

      <div class="space-y-2.5 text-sm text-zinc-200 font-serif">
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 accent-amber-500" />
          <span>1. Przeczytaj wszystkie szesnaście wersetów Kpł 17:1–16 w przekładzie Biblia Christian Culture i zapamiętaj werset Kpł 17:11: „Bo dusza ciała jest we krwi, a Ja dałem ją wam na ołtarzu...”.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 accent-amber-500" />
          <span>2. Przeczytaj Hbr 9:11–14, 22 oraz Hbr 13:10–13, porównując wejście do Namiotu Spotkania z jedynym Ołtarzem Chrystusa poza bramą.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 accent-amber-500" />
          <span>3. Przeczytaj Dz 15:20, 29 oraz 1 P 1:18–19, dziękując Bogu za wykupienie drogocenną krwią Mesjasza bez skazy i bez zmazy.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 accent-amber-500" />
          <span>4. Nazwij w cichej modlitwie jedną sprawę, której ufasz lub składasz czas zamiast Bogu („ołtarz na otwartym polu”), i złóż ją przed Panem Jezusem.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 accent-amber-500" />
          <span>5. Okaż dzisiaj praktyczny szacunek darowi życia: zatroszcz się o zdrowie, wdzięczność przy posiłku i życzliwość wobec „przybysza” lub osoby z zewnątrz (Kpł 17:8–15).</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 accent-amber-500" />
          <span>6. Podziel się na WhatsAppie lub Tablicy LUMINA odkryciem z Kpł 17:11 (BCC): przebłaganie nie pochodzi z naszych wysiłków, lecz od Boga, który dał nam krew na ołtarzu!</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 accent-amber-500" />
          <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 17 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.</span>
        </label>
      </div>

      <div class="grid sm:grid-cols-3 gap-3 text-sm text-zinc-200 pt-2 border-t border-brand-line">
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-read" class="mt-1 accent-amber-500" />
          <span>Przeczytałem cały fragment <a href="/mojabiblia?book=LEV&chapter=17" class="text-amber-300 underline hover:text-amber-200">Kpł 17</a> (BCC)</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-understood" class="mt-1 accent-amber-500" />
          <span>Zrozumiałem przesłanie o jednym ołtarzu i krwi</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-apply" class="mt-1 accent-amber-500" />
          <span>Wprowadzam w życie w tę sobotę</span>
        </label>
      </div>

      <div>
        <label for="kc-input-learned" class="block text-xs font-semibold text-amber-300 uppercase tracking-wider mb-2">Czego nauczyłem się dzisiaj?</label>
        <textarea id="kc-input-learned" rows="3" placeholder="Zapisz swoją refleksję z Kpł 17 (zapisuje się lokalnie w Twojej przeglądarce)..." class="w-full rounded-xl bg-zinc-900/80 border border-brand-line p-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"></textarea>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button id="btn-complete-day" type="button" onclick="completeDay${DAY_NUM}()" class="px-6 py-3 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] text-white font-bold text-sm transition shadow-lg min-h-[44px] flex items-center gap-2">
          <i class="fa-solid fa-check-circle"></i>
          <span>Oznacz Dzień ${DAY_NUM} jako ukończony</span>
        </button>
        <span id="completion-status" class="text-xs text-zinc-400"></span>
      </div>
    </section>

    <section class="p-6 rounded-2xl bg-gradient-to-br from-[#121722] to-[#0E121A] border border-amber-500/30 text-zinc-300 shadow-xl" id="kontakt-duchowny">
      <div class="flex flex-col md:flex-row items-center justify-between gap-6">
        <div class="flex items-center gap-4 text-center sm:text-left">
          <div class="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-2xl text-amber-300 shrink-0 shadow-lg">
            <i class="fa-solid fa-hands-praying"></i>
          </div>
          <div>
            <span class="text-[11px] font-bold uppercase tracking-widest text-amber-400 block mb-1">Duchowe wsparcie • Rozmowa</span>
            <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-1">Możesz na ten temat porozmawiać z duchownym</h3>
            <p class="text-xs sm:text-sm text-zinc-300">Duchowny: <strong class="text-white font-semibold">Mariusz</strong> • <span class="text-amber-200 font-mono font-semibold">+48 608 337 477</span></p>
          </div>
        </div>
        <div class="flex items-center gap-3 w-full sm:w-auto justify-center shrink-0">
          <a href="tel:+48608337477" class="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 font-bold text-xs uppercase tracking-wider shadow-lg hover:from-amber-400 hover:to-amber-500 min-h-[44px] transition">
            <i class="fa-solid fa-phone"></i>
            <span>Zadzwoń</span>
          </a>
          <a href="sms:+48608337477" class="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-200 hover:text-white hover:border-amber-400 font-bold text-xs uppercase tracking-wider min-h-[44px] transition">
            <i class="fa-solid fa-comment-sms"></i>
            <span>Wyślij SMS</span>
          </a>
        </div>
      </div>
    </section>

    <!-- ── WEZWANIE DO DZIAŁANIA: ZOSTAŃ PATRONEM TEJ LEKCJI ── -->
    <section id="patronat-lekcji" class="kc-card border-amber-500/30 bg-gradient-to-br from-[#12100a] via-[#0E121A] to-[#07090E] shadow-xl">
      <div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">
        <i class="fa-solid fa-crown text-amber-400" aria-hidden="true"></i>
        <span>Patronat nad Słowem • Wezwanie do działania</span>
      </div>
      <h2 class="text-xl sm:text-2xl font-bold text-white mb-2">Zostań patronem tej lekcji</h2>
      <p class="text-zinc-300 text-sm leading-relaxed mb-6">
        Wszystkie materiały i lekcje w Christian Culture są w 100% bezpłatne. Możesz jednak zostać patronem tej lekcji i ponieść Boże Słowo dalej na 3 proste sposoby:
      </p>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="p-4 rounded-2xl bg-zinc-900/80 border border-amber-500/20 flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-2.5 mb-2">
              <span class="w-6 h-6 rounded-full bg-amber-400 text-black font-extrabold text-xs flex items-center justify-center shrink-0">1</span>
              <h3 class="font-bold text-white text-sm">Udostępnij w mediach</h3>
            </div>
            <p class="text-xs text-zinc-400 mb-4">Dotrzyj do swoich znajomych i społeczności w sieci.</p>
          </div>
          <a href="/tablica?share=dzien-${DAY_NUM}" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-xs hover:bg-amber-500/30 transition min-h-[44px]">
            <img src="/images/lumina/lumina-icon-transparent.png" alt="LUMINA" class="w-5 h-5 object-contain shrink-0" width="20" height="20" aria-hidden="true" /> <span>Udostępnij na Tablicy</span>
          </a>
        </div>

        <div class="p-4 rounded-2xl bg-zinc-900/80 border border-amber-500/20 flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-2.5 mb-2">
              <span class="w-6 h-6 rounded-full bg-amber-400 text-black font-extrabold text-xs flex items-center justify-center shrink-0">2</span>
              <h3 class="font-bold text-white text-sm">Wyślij kilku znajomym</h3>
            </div>
            <p class="text-xs text-zinc-400 mb-4">Przekaż link bliskim, którzy potrzebują dziś zachęty.</p>
          </div>
          <a href="https://wa.me/?text=Z%20Bibli%C4%85%20za%20Pan%20Brat%20%E2%80%94%20Dzie%C5%84%20${DAY_NUM}%3A%20https%3A%2F%2Fpolskieradio.cc%2Fakademia%2Fkurscodzienny%2Fdzien-${DAY_NUM}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs hover:bg-emerald-500/30 transition min-h-[44px]">
            <i class="fa-brands fa-whatsapp text-sm" aria-hidden="true"></i> Wyślij na WhatsApp
          </a>
        </div>

        <div class="p-4 rounded-2xl bg-zinc-900/80 border border-amber-500/20 flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-2.5 mb-2">
              <span class="w-6 h-6 rounded-full bg-amber-400 text-black font-extrabold text-xs flex items-center justify-center shrink-0">3</span>
              <h3 class="font-bold text-white text-sm">Przekaż uznanie (finansowe)</h3>
            </div>
            <p class="text-xs text-zinc-400 mb-4">Wesprzyj nagrania lektora TTS, studio i technologię misji.</p>
          </div>
          <a href="https://patronite.pl/osobowoscplus" target="_blank" rel="noopener noreferrer" class="w-[38px] h-[38px] min-w-[38px] min-h-[38px] p-0 rounded-full border border-rose-500/30 text-rose-400 text-xs font-semibold hover:bg-rose-500/10 inline-flex items-center justify-center" title="Wspieraj Misję Christian Culture" aria-label="Wspieraj Misję Christian Culture"><span>❤️</span><span class="sr-only">Wspieraj</span></a>
        </div>
      </div>
    </section>

    <!-- ── ZAPOWIEDŹ: JUTRO ── -->
    <section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span class="text-xs font-mono uppercase tracking-widest text-brand-gold font-bold block mb-2">JUTRO — 27 GRUDNIA 2026 R. (NIEDZIELA)</span>
          <h3 class="text-xl font-bold text-white font-display mb-2">DZIEŃ ${NEXT_DAY} — ŚWIĘTOŚĆ MAŁŻEŃSTWA, RODZINY I WIERNOŚĆ PRZYMIERZU (KPŁ 18:1–30)</h3>
          <p class="text-sm text-zinc-300 font-serif leading-relaxed">Jutro w niedzielę przejdziemy do osiemnastego rozdziału Księgi Kapłańskiej: dlaczego Bóg stawia wyraźne granice chroniące małżeństwo i rodzinę pośród zwyczajów Egiptu i Kanaanu oraz jak Święty Duch odnawia godność domu w Jezusie Mesjaszu (Kpł 18:1–30; BCC).</p>
        </div>
      </div>
    </section>
  </main>

  <!-- ── FOOTER ── -->
  <footer class="mt-auto border-t border-brand-line bg-[#07090E] py-8 px-4 text-center text-xs text-zinc-500">
    <div class="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
      <div>
        <span class="font-display font-bold text-brand-gold">LUMINA BIBLE ACADEMY</span>
        <span>• Z Biblią za Pan Brat © 2026</span>
      </div>
      <div class="flex items-center gap-4">
        <a href="/akademia" class="hover:text-amber-300">Akademia</a>
        <a href="/mojabiblia" class="hover:text-amber-300">Biblia Online</a>
        <a href="/lumina" class="hover:text-amber-300">Społeczność LUMINA</a>
      </div>
    </div>
  </footer>

  <!-- PRZYCISK DO GÓRY -->
  <button id="backToTopBtn" type="button" onclick="window.scrollTo({top: 0, behavior: 'smooth'})" class="fixed bottom-6 right-6 w-12 h-12 rounded-full bg-brand-gold text-zinc-950 font-bold shadow-xl flex items-center justify-center hover:bg-brand-gold-light transition z-40 min-h-[44px] min-w-[44px]" title="Do góry">
    <i class="fa-solid fa-arrow-up"></i>
  </button>

  <!-- SKRYPTY LEKCJI (wzór Dnia 1) -->
  <script src="/js/cc-global-auth.js?v=20261007_auth_v2" defer></script>
  <script src="/js/cc-course-theme.js?v=20261223_czytelny2" defer></script>
  <script src="/js/cc-daily-course-share.js?v=20261203_svg3" defer></script>

  <script>
    // ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 17:1–16 BCC) ──
    const QUIZ_DATA = ${JSON.stringify(quizItems, null, 6)};
    const DAY_KEY = 'kc_day${DAY_NUM}';
    const userAnswers = {};

    function renderQuiz() {
      const container = document.getElementById('quiz-container');
      if (!container) return;
      container.innerHTML = QUIZ_DATA.map((item, qIdx) => {
        const opts = item.a.map((opt, oIdx) =>
          \`<button type="button" onclick="selectAnswer(\${qIdx}, \${oIdx})" id="q\${qIdx}_o\${oIdx}" class="w-full text-left px-4 py-2.5 rounded-xl bg-zinc-900/70 border border-zinc-800 hover:border-amber-400/50 text-sm text-zinc-200 transition min-h-[44px]">\${String.fromCharCode(65 + oIdx)}. \${opt}</button>\`
        ).join('');
        return \`<div class="p-4 rounded-xl bg-zinc-900/40 border border-brand-line space-y-2.5">
          <p class="font-semibold text-white text-sm sm:text-base">\${item.q}</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">\${opts}</div>
          <p id="q\${qIdx}_note" class="hidden text-xs text-amber-300/90 font-serif pt-1"></p>
        </div>\`;
      }).join('');
    }

    function selectAnswer(qIdx, oIdx) {
      const q = QUIZ_DATA[qIdx];
      userAnswers[qIdx] = oIdx;
      q.a.forEach((_, idx) => {
        const btn = document.getElementById(\`q\${qIdx}_o\${idx}\`);
        if (!btn) return;
        btn.className = 'w-full text-left px-4 py-2.5 rounded-xl border text-sm transition min-h-[44px] ';
        if (idx === q.c) {
          btn.className += 'bg-emerald-500/20 border-emerald-500 text-emerald-200 font-semibold';
        } else if (idx === oIdx && oIdx !== q.c) {
          btn.className += 'bg-rose-500/20 border-rose-500 text-rose-200';
        } else {
          btn.className += 'bg-zinc-900/50 border-zinc-800 text-zinc-400';
        }
      });
      const noteEl = document.getElementById(\`q\${qIdx}_note\`);
      if (noteEl && q.note) {
        noteEl.textContent = q.note;
        noteEl.classList.remove('hidden');
      }
      if (Object.keys(userAnswers).length === QUIZ_DATA.length) {
        let score = 0;
        QUIZ_DATA.forEach((item, idx) => { if (userAnswers[idx] === item.c) score++; });
        const resultBox = document.getElementById('quiz-result');
        const scoreText = document.getElementById('quiz-score-text');
        const fb = document.getElementById('quiz-feedback');
        if (resultBox) resultBox.classList.remove('hidden');
        if (scoreText) scoreText.textContent = \`Twój wynik: \${score} / \${QUIZ_DATA.length}\`;
        if (fb) fb.textContent = score === QUIZ_DATA.length ? 'Doskonała znajomość 17. rozdziału Księgi Kapłańskiej!' : 'Dobra robota! Warto jeszcze raz przejrzeć zaznaczone wersety.';
        try { localStorage.setItem(DAY_KEY + '_quiz', String(score)); } catch (e) {}
      }
    }
    window.selectAnswer = selectAnswer;

    function toggleTaskState(idx) {
      try {
        const chk = document.getElementById('chk-task-' + idx);
        if (chk) localStorage.setItem(DAY_KEY + '_task_' + idx, chk.checked ? '1' : '0');
      } catch (e) {}
    }
    window.toggleTaskState = toggleTaskState;

    function completeDay${DAY_NUM}() {
      try {
        localStorage.setItem(DAY_KEY + '_completed', 'true');
        localStorage.setItem(DAY_KEY + '_learned', (document.getElementById('kc-input-learned')?.value) || '');
        localStorage.setItem(DAY_KEY + '_decision', (document.getElementById('kc-input-decision')?.value) || '');
        localStorage.setItem(DAY_KEY + '_chk_read', document.getElementById('chk-read')?.checked ? '1' : '0');
        localStorage.setItem(DAY_KEY + '_chk_understood', document.getElementById('chk-understood')?.checked ? '1' : '0');
        localStorage.setItem(DAY_KEY + '_chk_apply', document.getElementById('chk-apply')?.checked ? '1' : '0');
      } catch (e) {}
      const status = document.getElementById('completion-status');
      const btn = document.getElementById('btn-complete-day');
      if (status) status.textContent = 'Zapisano! Dzień ${DAY_NUM} ukończony.';
      if (btn) btn.innerHTML = '<i class="fa-solid fa-check-double"></i> <span>Dzień ${DAY_NUM} ukończony</span>';
    }
    window.completeDay${DAY_NUM} = completeDay${DAY_NUM};

    function loadSavedState() {
      try {
        if (localStorage.getItem(DAY_KEY + '_completed') === 'true') {
          const status = document.getElementById('completion-status');
          const btn = document.getElementById('btn-complete-day');
          if (status) status.textContent = 'Zapisano! Dzień ${DAY_NUM} ukończony.';
          if (btn) btn.innerHTML = '<i class="fa-solid fa-check-double"></i> <span>Dzień ${DAY_NUM} ukończony</span>';
        }
        const learned = localStorage.getItem(DAY_KEY + '_learned');
        if (learned && document.getElementById('kc-input-learned')) document.getElementById('kc-input-learned').value = learned;
        const decision = localStorage.getItem(DAY_KEY + '_decision');
        if (decision && document.getElementById('kc-input-decision')) document.getElementById('kc-input-decision').value = decision;
        if (localStorage.getItem(DAY_KEY + '_chk_read') === '1' && document.getElementById('chk-read')) document.getElementById('chk-read').checked = true;
        if (localStorage.getItem(DAY_KEY + '_chk_understood') === '1' && document.getElementById('chk-understood')) document.getElementById('chk-understood').checked = true;
        if (localStorage.getItem(DAY_KEY + '_chk_apply') === '1' && document.getElementById('chk-apply')) document.getElementById('chk-apply').checked = true;
        for (let i = 1; i <= 7; i++) {
          if (localStorage.getItem(DAY_KEY + '_task_' + i) === '1') {
            const chk = document.getElementById('chk-task-' + i);
            if (chk) chk.checked = true;
          }
        }
      } catch (e) {}
    }

    function toggleAudioLesson() {
      const btnText = document.getElementById('tts-btn-text');
      if (window.speechSynthesis) {
        if (window.speechSynthesis.speaking) {
          window.speechSynthesis.cancel();
          if (btnText) btnText.textContent = 'Lektor';
        } else {
          const u = new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Trzecia Księga Mojżeszowa, rozdział 17, werset 11. Biblia Christian Culture.");
          u.lang = 'pl-PL';
          u.onend = () => { if (btnText) btnText.textContent = 'Lektor'; };
          window.speechSynthesis.speak(u);
          if (btnText) btnText.textContent = 'Pauza';
        }
      }
    }
    window.toggleAudioLesson = toggleAudioLesson;

    function toggleReaderFont() {
      const reading = document.querySelector('.kc-prose-reading');
      if (!reading) return;
      reading.style.fontFamily = reading.style.fontFamily.includes('Lora')
        ? 'Inter, system-ui, sans-serif'
        : 'Lora, Georgia, serif';
    }
    window.toggleReaderFont = toggleReaderFont;

    let currentFontSize = 1.0625;
    function adjustFontSize(delta) {
      const reading = document.querySelector('.kc-prose-reading');
      if (!reading) return;
      currentFontSize = Math.max(0.875, Math.min(1.5, currentFontSize + delta * 0.0625));
      reading.style.fontSize = currentFontSize + 'rem';
    }
    window.adjustFontSize = adjustFontSize;

    function toggleCourseTheme() {
      document.documentElement.classList.toggle('dark');
    }
    window.toggleCourseTheme = toggleCourseTheme;

    document.addEventListener('DOMContentLoaded', () => {
      renderQuiz();
      loadSavedState();
    });
  </script>
</body>
</html>
`;

// ── ZAPIS DO KOLEJKI BUFORA + 4 ŚCIEŻEK CLEAN URLs ──
fs.mkdirSync(path.join(QUEUE_DIR, 'obrazy'), { recursive: true });
fs.writeFileSync(path.join(QUEUE_DIR, 'lekcja.html'), html, 'utf8');
fs.writeFileSync(
  path.join(QUEUE_DIR, 'meta.json'),
  JSON.stringify(
    {
      data: DATE_STR,
      dzien: DAY_NUM,
      zatwierdzil: '@A001 + Prezes Christian Culture — Cezary Rogowski',
      zatwierdzono: new Date().toISOString(),
      karta: {
        tytul: `Dzień ${DAY_NUM}: ${TITLE} (${READING})`,
        opis: SUBTITLE,
      },
      szukaj: {
        opis: 'Kurs Codzienny Pisma Świętego — Dzień 87 (26 grudnia 2026). Trzecia Księga Mojżeszowa 17:1–16 (BCC): Świętość krwi i jedno miejsce ofiary u wejścia do Namiotu Spotkania, zakaz spożywania krwi oraz jedyny ołtarz Jezusa Mesjasza (Hbr 9:12, 22; Hbr 13:10–13).',
        tagi: ['lekcja 87', 'świętość krwi', 'jedno miejsce ofiary', 'kpł 17', 'hbr 9:22', 'hbr 13:12', 'j 14:6', 'księga kapłańska', 'bcc'],
      },
      pozostalosciSprawdzone: false,
    },
    null,
    2
  ),
  'utf8'
);
fs.writeFileSync(
  path.join(QUEUE_DIR, 'rozwazanie.json'),
  JSON.stringify(
    {
      id: `day${DAY_NUM}_${DATE_STR}`,
      day: DAY_NUM,
      date: DATE_STR,
      dateFormatted: DATE_FORMATTED,
      title: `☀️ Z Biblią za Pan Brat — Dzień ${DAY_NUM}: ${TITLE}`,
      book: 'KSIĘGA KAPŁAŃSKA',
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
    },
    null,
    2
  ),
  'utf8'
);

const cleanPaths = [
  `akademia/kurscodzienny/dzien-${DAY_NUM}.html`,
  `akademia/kurscodzienny/dzien-${DAY_NUM}/index.html`,
  `kursy/kurscodzienny/dzien-${DAY_NUM}.html`,
  `kursy/kurscodzienny/dzien-${DAY_NUM}/index.html`,
];
for (const rel of cleanPaths) {
  const full = path.join(REPO, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, 'utf8');
  console.log(`✅ Zapisano Clean URL: ${rel}`);
}

console.log(`🎉 Wygenerowano kompletny pakiet Dnia ${DAY_NUM} (DOCX, pakiet 5 wersji, 4 Clean URLs, kolejka ${DATE_STR})!`);
