#!/usr/bin/env node
/**
 * Generator Dnia 88 Kursu Codziennego „Z Biblią za Pan Brat” (27 grudnia 2026 r., Niedziela)
 * TRZECIA KSIĘGA MOJŻESZOWA (KSIĘGA KAPŁAŃSKA) — Rozdział 18 (Kpł 18:1–30, Biblia Christian Culture BCC)
 *
 * Generuje komplet materiałów według Wytycznych GPT (12 obowiązkowych sekcji, 45 pkt egzegetycznych,
 * chrystocentryzm, studium porównawcze, 20 pytań quizu z odpowiedziami, decyzja, modlitwa, 7 zadań)
 * oraz Standardu Antigravity (pakiet 5 wersji rozważań, DOCX na Google Drive, Pulpit i do kolejki,
 * 4 ścieżki Clean URLs w Akademii oraz paczka bufora kolejka-publikacji/kurs-codzienny/2026-12-27/).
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
const DAY_NUM = 88;
const PREV_DAY = 87;
const NEXT_DAY = 89;
const DATE_STR = '2026-12-27';
const DATE_FORMATTED = '27 GRUDNIA 2026 R. (NIEDZIELA)';
const DATE_SHORT_UPPER = '27 GRUDNIA 2026 • NIEDZIELA';
const BOOK = 'TRZECIA KSIĘGA MOJŻESZOWA';
const BOOK_SUB = 'Księga Kapłańska';
const READING = 'Kpł 18:1–30';
const TITLE = 'ŚWIĘTOŚĆ MAŁŻEŃSTWA, RODZINY I WIERNOŚĆ PRZYMIERZU';
const SUBTITLE =
  'Boże granice chroniące dom, małżeństwo i niewinność dzieci pośród zwyczajów Egiptu i Kanaanu, powaga czystości obyczajowej oraz odnowienie serca przez Ducha Świętego w Jezusie Mesjaszu (Kpł 18:1–30; Ef 5:25–27; Hbr 13:4)';
const MEMORY_REF = 'Trzecia Księga Mojżeszowa 18:5 (BCC)';
const MEMORY_VERSE_QUOTE =
  'Strzeżcie Moich ustaw i Moich sądów, które człowiek czyni i żyje przez nie. Ja jestem PAN.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'Osiemnasty rozdział Trzeciej Księgi Mojżeszowej (Księgi Kapłańskiej) stawia odkupiony naród dokładnie pomiędzy przeszłością w Egipcie a przyszłością w Kanaanie, wzywając do wyraźnego rozgraniczenia: „Nie postępujcie według czynów ziemi egipskiej... i nie postępujcie według czynów ziemi kananejskiej... Moje sądy wykonujcie i Moich ustaw strzeżcie... które człowiek czyni i żyje przez nie. Ja jestem PAN” (Kpł 18:3–5, BCC). Pięciokrotna pieczęć „Ja jestem PAN” lub „Ja jestem PAN, wasz Bóg” przypomina, że Boże przykazania o czystości rodziny, nienaruszalności pokrewieństwa, ochronie małżeństwa, zakazie składania dzieci Molochowi i zachowaniu ładu stworzenia nie są zbiorem arbitralnych ograniczeń, lecz murem obronnym chroniącym ludzką godność, bezbronne dzieci i przyszłość narodu. Ziemia odpowiada na moralny rozkład aż po odrzucenie mieszkańców (w. 24–28), a ta sama miara obowiązuje tubylca i przybysza (w. 26). W Nowym Testamencie Jezus Mesjasz nie obniża Bożego standardu, lecz sięga do korzenia ludzkiego serca (Mt 5:8, 27–28; Mt 19:4–6), bierze na siebie przekleństwo Prawa (Ga 3:12–13), oczyszcza Oblubienicę i czyni nasze ciało świątynią Ducha Świętego, abyśmy żyli w uświęceniu i czci (Ef 5:25–27; 1 Kor 6:18–20; Hbr 13:4)!';

const IMG_FILENAME = 'kc_day_88_swietosc_malzenstwa_przymierze.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2026) — Biblia Christian Culture (Kpł 18:1–30)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const bccLev18 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bcc/chapters/LEV/018.json'), 'utf8'));
if (!bccLev18.verses || bccLev18.verses.length !== 30) {
  throw new Error(`Nieoczekiwana liczba wersetów w data/bcc/chapters/LEV/018.json: ${bccLev18.verses?.length}`);
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const renderPericopeVerses = (start, end) =>
  bccLev18.verses
    .filter((v) => v.number >= start && v.number <= end)
    .map((v) => `            <p class="mb-2"><span class="verse-num">${v.number}</span>${escapeHtml(v.text.trim())}</p>`)
    .join('\n');

// ── WERSJA 1 (TTS): ZERO CYFR, ZERO ZNAKÓW MARKDOWNOWYCH ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Osiemdziesiąty Ósmy

Czy zastanawiałeś się kiedyś, dlaczego w osiemnastym rozdziale Trzeciej Księgi Mojżeszowej Bóg tak stanowczo ostrzega swój lud przed zwyczajami zarówno dawnego Egiptu, jak i nadchodzącego Kanaanu, mówiąc: Strzeżcie Moich ustaw i Moich sądów, które człowiek czyni i żyje przez nie — i w jaki sposób te trzydzieści wersetów chroni świętość małżeństwa, bezpieczeństwo rodziny oraz niewinność dzieci aż po nasze życie w Jezusie Mesjaszu?

Zatrzymaj się na chwilę w ten niedzielny poranek, dwudziestego siódmego grudnia dwa tysiące dwudziestego szóstego roku. Wczoraj w siedemnastym rozdziale uczyliśmy się czci dla krwi i jednego ołtarza łaski przed Namiotem Spotkania. Dziś Bóg prowadzi nas dalej, w głąb Kodeksu Świętości, do samego wnętrza ludzkich domów i relacji! Tato, dziękujemy Ci, że Twoje granice nie odbierają człowiekowi wolności, lecz bronią miłości, godności kobiet, małżeństwa i najsłabszych dzieci przed przemocą zepsutego świata!

Rozważmy ten rozdział w trzech jasnych obrazach. Po pierwsze, w wersetach od pierwszego do piątego Bóg stawia Izraela między dwiema kulturami: za nimi jest Egipt, w którym mieszkali, a przed nimi Kanaan, do którego wchodzą. Obie te krainy miały własne obyczaje i ustawodawstwo, które normalizowały krzywdę w rodzinie i duchowy upadek. Pan mówi do ludu: nie naśladujcie ani dawnych nawyków niewoli, ani mody pogańskiego sąsiedztwa! Moje ustawy są drogą życia: kto je czyni, żyje przez nie! A pieczęć Ja jestem PAN, wasz Bóg rozbrzmiewa tu jako przypomnienie, że moralność domu nie zależy od opinii większości, lecz od świętego charakteru Stwórcy.

Po drugie, w wersetach od szóstego do dwudziestego trzeciego Słowo Boże stawia wyraźny mur ochronny wokół kręgu rodzinnego i czystości ciała. W starożytnych domach wielopokoleniowych najbliżsi krewni mieszkali pod jednym dachem, dlatego Bóg precyzyjnie wylicza granice pokrewieństwa i powinowactwa, aby nikt silniejszy nie wykorzystywał bezbronnych w cieniu rodzinnej bliskości. Dalej Bóg zabrania zdrady małżeńskiej z żoną bliźniego, surowo zakazuje przeprowadzania dzieci dla Molocha — okrutnego pogańskiego kultu odbierającego życie najmłodszym — i potwierdza porządek płci stworzony na początku w Edenie. Bóg strzeże rodziny jako sanktuarium wierności i życia!

Po trzecie, w wersetach od dwudziestego czwartego do trzydziestego pojawia się poruszające ostrzeżenie: sama ziemia nie znosi bezprawia i moralnego skażenia, dlatego może wyrzucić swoich mieszkańców — niezależnie od tego, czy są tubylcami, czy przybyszami! Ale Ewangelia daje nam dzisiaj wspaniałą nadzieję! Pan Jezus Mesjasz doskonale wypełnił Boże Prawo, wziął na siebie na krzyżu wyrok za nasze grzechy, a kobiecie przyłapanej na grzechu powiedział: I Ja cię nie potępiam; idź i odtąd już nie grzesz! Duch Święty czyni dziś nasze ciała swoją świątynią i uczy nas szacunku dla małżeństwa oraz czystości serca.

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Strzeżcie Moich ustaw i Moich sądów, które człowiek czyni i żyje przez nie. Ja jestem PAN.” (Trzecia Księga Mojżeszowa, rozdział osiemnasty, werset piąty, Biblia Christian Culture)

Zadanie Taktyczne:
Przeczytaj dziś cały osiemnasty rozdział Trzeciej Księgi Mojżeszowej oraz piąty rozdział Listu do Efezjan i trzynasty rozdział Listu do Hebrajczyków w przekładzie Biblia Christian Culture. Nazwij w sercu jedną granicę moralną, która chroni Twoje małżeństwo, rodzinę lub czystość sumienia przed kompromisem z otoczeniem, i podziękuj Bogu za dar wierności.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
PANIE nasz i Ojcze niebieski, Stwórco małżeństwa i Obrońco rodziny! Dziękujemy Ci za osiemnasty rozdział Trzeciej Księgi Mojżeszowej i za to, że Twoje ustawy są drogą życia, a nie ciężarem. Wybacz nam każdy moment, w którym ulegaliśmy myśleniu tego świata, lekkim żartom z grzechu lub obojętności wobec czystości serca. Jezu Mesjaszu, który umiłowałeś Kościół i oddałeś za niego samego siebie, obmyj nas w Swoim Słowie, strzeż naszych domów, chroń dzieci przed wszelkim złem i uzdolnij nas przez Ducha Świętego do wierności, miłości i czystości na Twoją chwałę. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Buduj swój dom na skale Słowa Bożego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Szanuj małżeństwo, broń niewinności najmłodszych i nie pozwalaj, by wzorce zepsutego świata zastępowały Bożą prawdę w Twojej rodzinie.

Błogosławieństwo:
Niech pokój Jezusa Mesjasza, siła Ducha Świętego do czystego życia oraz Boża ochrona nad Twoim domem i bliskimi towarzyszą Ci przez całą dzisiejszą niedzielę. Błogosławionego dnia! Podaj dalej.`;

if (/\d/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera cyfry!');
}
if (/[*_#`]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera znaki Markdown!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 88 (27 grudnia 2026 r., Niedziela)
📖 Trzecia Księga Mojżeszowa (Kpł 18:1–30, BCC): Świętość Małżeństwa, Rodziny i Wierność Przymierzu

Dlaczego Bóg w Kpł 18 postawił Izraela pomiędzy zwyczajami Egiptu a praktykami Kanaanu, wyznaczył wyraźne granice czystości w rodzinie oraz ogłosił: „Strzeżcie Moich ustaw i Moich sądów, które człowiek czyni i żyje przez nie. Ja jestem PAN”?

W 88. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) czytamy 18. rozdział Księgi Kapłańskiej w przekładzie Biblia Christian Culture (Kpł 18:1–30: https://polskieradio.cc/biblia-christian-culture/3-mojzeszowa/18/tekst). Odkryj 3 filary tej lekcji:
1️⃣ Między Egiptem a Kanaanem — ustawy PANA jako droga życia (Kpł 18:1–5): Lud Boży nie może kopiować ani dawnych nawyków niewoli, ani obyczajów świata, do którego wchodzi. Przykazania PANA nie odbierają życia — one je strzegą: „człowiek czyni i żyje przez nie” (w. 5)!
2️⃣ Mur ochronny wokół rodziny, małżeństwa i dzieci (Kpł 18:6–23): Zakazy bliskich związków rodzinnych chroniły słabszych pod wspólnym dachem, zakaz cudzołóstwa i ofiar z dzieci dla Molocha (w. 21) bronił godności życia, a wierność ładowi stworzenia strzegła przymierza (por. Mt 19:4–6; Hbr 13:4)!
3️⃣ Odpowiedzialność narodów i odnowienie w Mesjaszu (Kpł 18:24–30): Ta sama miara świętości obowiązuje tubylca i przybysza (w. 26). W Chrystusie nie jesteśmy pozostawieni pod wyrokiem Prawa — Jezus bierze nasze przekleństwo (Ga 3:13), przebacza skruszonym (J 8:11) i czyni nasze ciało świątynią Ducha Świętego (1 Kor 6:19–20)!

Jezus mówi dziś do Ciebie (BCC):
• „Strzeżcie Moich ustaw i Moich sądów, które człowiek czyni i żyje przez nie. Ja jestem PAN.” (Kpł 18:5, BCC)
• „Albo czy nie wiecie, że wasze ciało jest świątynią Ducha Świętego, który jest w was, którego macie od Boga, i nie należycie do siebie samych?” (1 Kor 6:19, BCC)

Zadanie Taktyczne:
• Czytaj: Kpł 18:1–30 (BCC) oraz Mt 5:8, 27–28; Mt 19:4–6; Ef 5:25–27; 1 Kor 6:18–20 i Hbr 13:4.
• Wierz: Boże granice nie są wrogiem szczęścia — w Chrystusie Duch Święty uzdalnia nas do prawdziwej czystości, wierności i miłości bez obłudy!
• Działaj: Nazwij i umocnij dziś jedną konkretną granicę chroniącą Twoje małżeństwo, czystość serca lub pokój w Twoim domu.

Studiuj pełny tekst BCC, 10 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-88

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 88 (Kpł 18:5 BCC / Hbr 13:4): Świętość małżeństwa i rodziny — ustawy PANA chronią życie, dom i czystość serca w Mesjaszu! Czytaj: polskieradio.cc/akademia/kurscodzienny/dzien-88`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi słoneczny poranek na skraju obozu Izraela przed ziemią Kanaan: kamienny próg rodzinnego namiotu w złotym świetle brzasku, rozwinięty zwój Tory i czysta oliwna lampka symbolizująca Boże granice strzegące ogniska domowego oraz wiary pokoleń (Kpł 18:3–5, 26). Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 88: ŚWIĘTOŚĆ MAŁŻEŃSTWA, RODZINY I WIERNOŚĆ PRZYMIERZU (KPŁ 18:1–30)”.

[INTRO: OD ŚWIĘTOŚCI OŁTARZA DO ŚWIĘTOŚCI DOMU]
Noemi: Błogosławionej niedzieli dwudziestego siódmego grudnia! Witamy Was serdecznie w studiu Christian Culture TV w osiemdziesiątym ósmym dniu naszego codziennego kursu „Z Biblią za Pan Brat”. Wczoraj w rozdziale siedemnastym stanęliśmy u wejścia do Namiotu Spotkania przed jedynym Ołtarzem łaski, a dziś w osiemnastym rozdziale Księgi Kapłańskiej w przekładzie Biblia Christian Culture wchodzimy do samego wnętrza rodzinnego domu!
Sara: Witaj Noemi, witamy Was drodzy widzowie! Osiemnasty rozdział Księgi Kapłańskiej to jeden z najbardziej bezkompromisowych i zarazem najbardziej opiekuńczych tekstów Tory. Bóg stawia swój naród dokładnie pomiędzy dwoma światami — przeszłością Egiptu i pokusą Kanaanu — i ogłasza, że świętość ludu przymierza musi być widoczna przede wszystkim w miłości, wierności i ochronie najsłabszych w rodzinie!

[ANALIZA PROBLEMOWA: EGIPT, KANAAN I MUR OCHRONNY WOKÓŁ RODZINY]
Noemi: Spójrzmy na wersety 1–5! Bóg przypomina Izraelowi: „Nie postępujcie według czynów ziemi egipskiej, w której mieszkaliście, i nie postępujcie według czynów ziemi kananejskiej, do której was wprowadzam... Moje sądy wykonujcie i Moich ustaw strzeżcie... które człowiek czyni i żyje przez nie. Ja jestem PAN” (Kpł 18:3–5, BCC). Zobaczcie ten piękny klucz: Boże przykazania nie są martwym regulaminem — są drogą życia! „Człowiek czyni je i żyje przez nie”!
Sara: A w wersetach 6–23 widzimy, przed czym ten mur obronny chroni: przed wykorzystywaniem bliskich w wielopokoleniowym domu, przed zdradą małżeńską, przed okrutnym kultem Molocha, któremu pogańskie narody oddawały własne dzieci (w. 21), oraz przed odejściem od ładu stworzenia ustanowionego przez Boga w Księdze Rodzaju! W wersetach 24–30 pada też potężna przestroga: gdy zło staje się normą prawną i kulturową całego społeczeństwa, sama ziemia zostaje skalana — i ta sama miara obowiązuje zarówno tubylca, jak i przybysza (w. 26)!

[SŁOWO ROZKAZU: OD PRAWA DO ŁASKI — JEZUS ODNAWIA SERCE I DOM]
Noemi: A jak Nowy Testament przyjmuje to wezwanie? W Ga 3:12–13 Apostoł Paweł cytuje wprost Kpł 18:5 i przypomina, że żaden człowiek o własnych siłach nie zachował Prawa bez skazy — dlatego „Mesjasz wykupił nas z przekleństwa Prawa, stawszy się za nas przekleństwem” (BCC)! Najpierw potrzebujemy przebaczenia i wolności w krzyżu Chrystusa — jak kobieta z J 8:11, której Jezus powiedział: „I Ja cię nie potępiam. Idź i odtąd już nie grzesz”!
Sara: A kiedy Jezus nam przebacza, Duch Święty wchodzi do naszego wnętrza i przemienia nasze pragnienia! W 1 Kor 6:19–20 słyszymy: „wasze ciało jest świątynią Ducha Świętego... uwielbiajcie więc Boga w waszym ciele”, a w Ef 5:25–27 małżeństwo staje się żywym obrazem miłości Mesjasza do Kościoła! I dokładnie tak jak w Kpł 18:26, na Soborze Jerozolimskim w Dz 15:20, 29 Apostołowie przypomnieli wierzącym z pogan o powstrzymywaniu się od nierządu i bałwochwalstwa!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jakie trzy kroki podejmiemy w tę niedzielę, 27 grudnia?
• Czytaj: Kpł 18:1–30 (BCC) oraz Mt 19:4–6, Ef 5:25–27, 1 Kor 6:18–20 i Hbr 13:4.
• Wierz: Boże granice nie odbierają radości — one chronią Twoje małżeństwo, Twoje dzieci i pokój sumienia przed zniszczeniem!
• Działaj: nazwij dziś jedną konkretną granicę w swoim domu, medialnych nawykach albo relacjach, która strzeże czystości i wierności, i podziękuj Bogu za Swoją rodzinę!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się razem! PANIE Boże, Stwórco małżeństwa i Obrońco rodziny! Dziękujemy Ci za mądrość Twoich ustaw z osiemnastego rozdziału Księgi Kapłańskiej. Wybacz nam każdy kompromis z obyczajami tego świata i ulecz każde zranione serce mocą Twojej łaski!
Noemi: Panie Jezu Mesjaszu! Ty znasz słabość człowieka i nie odrzucasz skruszonego serca, lecz mówisz: „Idź i odtąd już nie grzesz”. Wylej na nasze domy Ducha Świętego, chroń nasze małżeństwa i dzieci przed wszelkim złem i naucz nas uwielbiać Ciebie czystym życiem każdego dnia. W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech pokój Bożego przymierza, wierna miłość w Waszych domach i radość z czystego sumienia towarzyszą Wam przez całą tę niedzielę!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro, w poniedziałek i w osiemdziesiątym dziewiątym dniu naszego kursu, otworzymy słynny dziewiętnasty rozdział Księgi Kapłańskiej: „Bądźcie święci, gdyż Ja, PAN, wasz Bóg, jestem święty” oraz przykazanie miłości bliźniego z Kpł 19:18 (BCC)!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: ŚWIĘTOŚĆ MAŁŻEŃSTWA, RODZINY I WIERNOŚĆ PRZYMIERZU (KPŁ 18:1–30, BCC) — DLACZEGO BOŻE GRANICE DAJĄ ŻYCIE?
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 27 grudnia 2026 r.

Osiemnasty rozdział Trzeciej Księgi Mojżeszowej (Kpł 18:1–30, Biblia Christian Culture) stanowi serce moralno-społeczne tzw. Kodeksu Świętości (Kpł 17–26). Bezpośrednio po uregulowaniu kultu i świętości krwi w Kpł 17 Tora wkracza w najintymniejszą sferę życia człowieka: więzi rodzinne, małżeństwo, ochronę dzieci i odpowiedzialność całego narodu przed Bogiem.

1. Pomiędzy Egiptem a Kanaanem — ustawy PANA jako źródło życia (Kpł 18:1–5)
> „Strzeżcie Moich ustaw i Moich sądów, które człowiek czyni i żyje przez nie. Ja jestem PAN.” — Trzecia Księga Mojżeszowa 18:5 (BCC)

Rozdział otwiera wyraźne wezwanie do duchowej i etycznej niezależności od dominujących kultur regionu: Izrael ma nie postępować ani według czynów ziemi egipskiej, ani według ustaw ziemi kananejskiej (w. 3). Kluczowe pojęcia — *chukkah* (H2708, „ustawa/granica”) oraz *miszpat* (H4941, „sąd/prawo sprawiedliwe”) — nie są przedstawione jako ciężar, lecz jako przestrzeń życia (*chajah*, H2425). Apostoł Paweł nawiąże do Kpł 18:5 w Rz 10:5 oraz Ga 3:12–13, ukazując, że pełnię sprawiedliwości i wyzwolenie spod przekleństwa Prawa przynosi wyłącznie Jezus Mesjasz.

2. Mur ochronny wokół rodziny, małżeństwa i niewinności dzieci (Kpł 18:6–23)
> „Nikt nie zbliży się do żadnej krewnej swojego ciała, aby odsłonić nagość. Ja jestem PAN.” — Trzecia Księga Mojżeszowa 18:6 (BCC)

W centrum rozdziału (w. 6–18) biblijny idiom „odsłaniać nagość” (*galah erwah*, H1540 / H6172) wyznacza nienaruszalną granicę chroniącą kobiety, dzieci i starszych w rozbudowanych, wielopokoleniowych domach Izraela. W wersetach 19–23 zakaz obejmuje dalej cudzołóstwo z żoną bliźniego (w. 20), ofiary z dzieci dla Molocha (*Molech*, H4432; w. 21) oraz naruszenie porządku płci i stworzenia określane jako *toewah* (H8441, „obrzydliwość”; w. 22) i *tewel* (H8397, „przewrotność”; w. 23). Wszystko to chroni rodzinę jako podstawową wspólnotę przymierza (por. Mt 19:4–6; Hbr 13:4).

3. Jedna miara dla tubylca i przybysza oraz odnowienie w Duchu Świętym (Kpł 18:24–30)
> „Wy zaś strzeżcie Moich ustaw i Moich sądów i nie czyńcie żadnej z tych obrzydliwości, ani tubylec, ani przybysz mieszkający pośród was” — Trzecia Księga Mojżeszowa 18:26 (BCC)

Zakończenie rozdziału ukazuje uniwersalną odpowiedzialność moralną przed Stwórcą: ziemia zostaje skalana nie przez obrzędowe błędy, lecz przez głębokie zepsucie obyczajów niszczących rodzinę i życie, a sprawiedliwość Boża nie czyni wyjątku dla żadnego narodu (w. 24–29). W Nowym Przymierzu Dz 15:20, 29 (BCC) potwierdza trwałość wezwania do czystości także dla nawróconych z pogan, a Ewangelia ukazuje moc Ducha Świętego, który obmywa grzesznika, podnosi z upadku (J 8:11) i czyni ciało wierzącego świątynią Boga (1 Kor 6:19–20; 1 Tes 4:3–7).

📌 PODSUMOWANIE REDAKCYJNE CCN:
Trzecia Księga Mojżeszowa 18:1–30 (BCC) przypomina, że trwałość społeczeństwa i wolność serca zaczynają się od wierności Bożym granicom w domu — a prawdziwą czystość i miłość bez obłudy rodzi w nas łaska Jezusa Mesjasza.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/biblia-christian-culture`;

// ── QUIZ: 20 PYTAŃ Z KPŁ 18:1–30 (100% ZGODNE Z BCC, ZRÓŻNICOWANE ODPOWIEDZI) ──
const quizItems = [
  {
    q: '1. Ile wersetów liczy 18. rozdział Trzeciej Księgi Mojżeszowej (Księgi Kapłańskiej)?',
    a: ['20 wersetów', '30 wersetów', '16 wersetów', '37 wersetów'],
    c: 1,
    note: 'Kpł 18:1–30 liczy dokładnie 30 wersetów o świętości rodziny, małżeństwa i wierności przymierzu.',
  },
  {
    q: '2. Jakimi słowami Bóg przedstawia się synom Izraela na początku i na końcu rozdziału (Kpł 18:2, 4, 30)?',
    a: [
      '„Ja jestem PAN, wasz Bóg”',
      '„Ja jestem Królem na Syjonie”',
      '„Ja jestem Panem zastępów nad rzeką”',
      '„Ja jestem Stwórcą gwiazd”',
    ],
    c: 0,
    note: 'Formuła „Ja jestem PAN, wasz Bóg” (w. 2, 4, 30) oraz „Ja jestem PAN” (w. 5, 6, 21) pieczętuje cały rozdział.',
  },
  {
    q: '3. Czynów jakich dwóch krain Izrael nie może naśladować według Kpł 18:3 (BCC)?',
    a: [
      'Babilonu i Asyrii',
      'Edomu i Moabu',
      'Ziemi egipskiej, w której mieszkali, oraz ziemi kananejskiej, do której Bóg ich wprowadza',
      'Grecji i Rzymu',
    ],
    c: 2,
    note: 'Kpł 18:3 (BCC): „Nie postępujcie według czynów ziemi egipskiej... i nie postępujcie według czynów ziemi kananejskiej...”.',
  },
  {
    q: '4. Co według Kpł 18:5 (werset pamięciowy, BCC) daje człowiekowi strzeżenie ustaw i sądów PANA?',
    a: [
      'Złote korony od narodów',
      'Uwolnienie od wszelkiej pracy fizycznej',
      'Władzę nad miastami Egiptu',
      'Życie: „które człowiek czyni i żyje przez nie”',
    ],
    c: 3,
    note: 'Kpł 18:5 (BCC): „Strzeżcie Moich ustaw i Moich sądów, które człowiek czyni i żyje przez nie. Ja jestem PAN.”',
  },
  {
    q: '5. Jaka ogólna zasada rodzinna otwiera szczegółową listę zakazów w Kpł 18:6 (BCC)?',
    a: [
      '„Nikt nie zbliży się do żadnej krewnej swojego ciała, aby odsłonić nagość. Ja jestem PAN.”',
      '„Każdy mężczyzna poślubi kobietę ze swojego pokolenia”',
      '„Nikt nie opuści domu ojca przed trzydziestym rokiem życia”',
      '„Wszystkie pola zostaną podzielone losowaniem”',
    ],
    c: 0,
    note: 'Kpł 18:6 (BCC) ustanawia naczelną barierę chroniącą bliskość krewnych w domu.',
  },
  {
    q: '6. Dlaczego w Kpł 18:7–18 wielokrotnie pojawia się biblijne wyrażenie „odsłaniać nagość”?',
    a: [
      'Odnosi się wyłącznie do szycia szat kapłańskich',
      'Oznacza naruszenie granic seksualnych i pożycia cielesnego z krewnymi lub powinowatymi',
      'Dotyczy wyłącznie zakazu kąpieli w rzece',
      'Opisuje budowę murów obozu na pustyni',
    ],
    c: 1,
    note: 'Hebrajski idiom „galah erwah” oznacza wejście w relację seksualną naruszającą święte granice domu.',
  },
  {
    q: '7. Kogo wprost chronią zakazy z Kpł 18:7–8?',
    a: [
      'Wyłącznie sąsiadów z innego pokolenia',
      'Tylko królów i sędziów',
      'Ojca, matkę oraz żonę ojca (macochę)',
      'Jedynie kupców przybywających z daleka',
    ],
    c: 2,
    note: 'Kpł 18:7–8 (BCC) chroni relację z matką, ojcem oraz żoną ojca („jest nagością twojego ojca”).',
  },
  {
    q: '8. Co Kpł 18:9 mówi o siostrze — córce ojca albo córce matki, urodzonej w domu albo poza domem?',
    a: [
      'Można ją poślubić, jeśli urodziła się poza domem',
      'Zakaz dotyczy wyłącznie siostry urodzonej w tym samym namiocie',
      'Przepis obowiązuje tylko w siódmym roku',
      'Nie wolno odsłaniać jej nagości w żadnym wypadku',
    ],
    c: 3,
    note: 'Kpł 18:9 (BCC) obejmuje ochroną zarówno siostrę rodzoną, jak i przyrodnią — niezależnie od miejsca urodzenia.',
  },
  {
    q: '9. Jakie pokolenie zstępnych chroni Kpł 18:10 („córki swojego syna albo córki swojej córki”)?',
    a: [
      'Wnuczki — „bo są twoją nagością”',
      'Wyłącznie dorosłych sąsiadów',
      'Tylko przybranych sług',
      'Jedynie dalekich krewnych ze Wschodu',
    ],
    c: 0,
    note: 'Kpł 18:10 (BCC) bezwzględnie chroni wnuczki przed nadużyciem ze strony starszych w rodzie.',
  },
  {
    q: '10. Jak Kpł 18:12–16 rozciąga ochronę na szerszy krąg rodziny?',
    a: [
      'Zezwala na małżeństwo z żoną brata ojca i synową',
      'Zabrania naruszania granic wobec siostry ojca, siostry matki, żony stryja, synowej oraz żony brata',
      'Dotyczy wyłącznie mieszkańców Jerozolimy',
      'Znosi wszelkie granice po śmierci rodziców',
    ],
    c: 1,
    note: 'Kpł 18:12–16 (BCC) strzeże czystości i zaufania w relacjach z ciotkami, synową i bratową.',
  },
  {
    q: '11. Jakim mocnym słowem Kpł 18:17 (BCC) nazywa poślubienie kobiety oraz jej córki lub wnuczki?',
    a: [
      '„Drobne uchybienie”',
      '„Zwyczaj pustynny”',
      '„Są krewnymi, jest to niegodziwość”',
      '„Sprawa do rozstrzygnięcia przez los”',
    ],
    c: 2,
    note: 'Kpł 18:17 (BCC) określa takie pomieszanie więzi rodzinnych słowem „niegodziwość” (hebr. zimmah).',
  },
  {
    q: '12. Czego zabrania Kpł 18:18 (BCC) w odniesieniu do dwóch sióstr?',
    a: [
      'Mieszkania w sąsiednich namiotach',
      'Wspólnego wypiekania chleba przaśnego',
      'Dziedziczenia ziemi po ojcu',
      'Brania kobiety jako drugiej żony obok jej siostry za jej życia',
    ],
    c: 3,
    note: 'Kpł 18:18 (BCC) chroni więź między siostrami przed rywalizacją i poniżeniem w jednym małżeństwie (por. historia Lei i Racheli).',
  },
  {
    q: '13. Czego dotyczy przykazanie z Kpł 18:20 (BCC): „Z żoną swojego bliźniego nie kładź się...”?',
    a: [
      'Zakazu cudzołóstwa, które kala i niszczy małżeństwo bliźniego',
      'Zakazu wspólnej pracy na polu',
      'Zakazu pożyczania ziarna przed żniwami',
      'Nakazu budowania wyższych murów w mieście',
    ],
    c: 0,
    note: 'Kpł 18:20 (BCC) potwierdza siódme przykazanie Dekalogu (Wj 20:14) o nienaruszalności małżeństwa bliźniego.',
  },
  {
    q: '14. Jakiego okrutnego kultu pogańskiego zabrania Kpł 18:21 (BCC)?',
    a: [
      'Składania ofiar z kadzidła w lesie',
      'Oddawania swojego potomstwa, aby przeprowadzić je dla Molocha i bezcześcić imię Boga',
      'Budowania łodzi rybackich nad rzeką',
      'Śpiewania pieśni podczas zbioru winogron',
    ],
    c: 1,
    note: 'Kpł 18:21 (BCC) kategorycznie zabrania składania dzieci w ofierze Molochowi (por. Pwt 18:10; Kpł 20:2–3).',
  },
  {
    q: '15. Jakie dwa nakazy ładu stworzenia zamykają katalog zakazów w Kpł 18:22–23 (BCC)?',
    a: [
      'Zakaz jedzenia ryb bez łusek oraz noszenia dwóch rodzajów nici',
      'Zakaz siania dwóch rodzajów nasion na jednym polu',
      'Zakaz współżycia mężczyzny z mężczyzną jak z kobietą (obrzydliwość) oraz zakaz obcowania ze zwierzęciem (przewrotność)',
      'Nakaz opuszczania obozu przed zachodem słońca',
    ],
    c: 2,
    note: 'Kpł 18:22–23 (BCC) potwierdza Boży porządek stworzenia mężczyzny i kobiety z Rdz 1:27 i 2:24 (por. Rz 1:26–27).',
  },
  {
    q: '16. Co według Kpł 18:25, 28 (BCC) dzieje się z ziemią, gdy jej mieszkańcy kalają ją tymi obrzydliwościami?',
    a: [
      'Ziemia rodzi podwójny plon każdego roku',
      'Nic się nie zmienia w dziejach narodów',
      'Ziemia zamienia się w bezkresne morze',
      'Ziemia zostaje skalana, Bóg nawiedza jej winę i ziemia wyrzuca swoich mieszkańców',
    ],
    c: 3,
    note: 'Kpł 18:25, 28 (BCC) ukazuje, że wypędzenie ludów Kanaanu było sprawiedliwym sądem nad głębokim zepsuciem moralnym, a ta sama zasada dotyczyła Izraela.',
  },
  {
    q: '17. Kogo poza tubylcem obejmuje nakaz strzeżenia Bożych ustaw w Kpł 18:26 (BCC)?',
    a: [
      'Przybysza mieszkającego pośród nich',
      'Wyłącznie arcykapłana',
      'Tylko strażników bram miejskich',
      'Nikogo więcej — przybysze mogli czynić wszystko',
    ],
    c: 0,
    note: 'Kpł 18:26 (BCC): „ani tubylec, ani przybysz mieszkający pośród was” — przed Bogiem panuje jedna miara moralna.',
  },
  {
    q: '18. Jak Apostoł Paweł wyjaśnia w Liście do Galacjan 3:12–13 (BCC) relację między Kpł 18:5 a dziełem Jezusa Mesjasza?',
    a: [
      'Twierdzi, że nikt nigdy nie potrzebował Zbawiciela',
      'Cytuje Kpł 18:5 („Kto je uczynił, żyć będzie w nich”) i ogłasza, że Mesjasz wykupił nas z przekleństwa Prawa, stawszy się za nas przekleństwem',
      'Mówi, że przykazania dotyczyły tylko aniołów',
      'Odrzuca wartość Starego Testamentu',
    ],
    c: 1,
    note: 'Ga 3:12–13 (BCC): ponieważ nikt z nas nie wypełnił Prawa doskonale, Mesjasz poniósł za nas wyrok na drzewie krzyża.',
  },
  {
    q: '19. Jakim słowem Jezusa w J 8:11 (BCC) oraz nauczaniem Pawła w 1 Kor 6:18–20 (BCC) Nowy Testament łączy łaskę z wezwaniem do czystości?',
    a: [
      'Jezus zezwala na dowolne grzechy, bo łaska znosi odpowiedzialność',
      'Człowiek ma sam zapracować na przebaczenie przez pielgrzymki',
      'Jezus mówi: „I Ja cię nie potępiam. Idź i odtąd już nie grzesz”, a Paweł przypomina: „wasze ciało jest świątynią Ducha Świętego... uwielbiajcie więc Boga w waszym ciele”',
      'Czystość dotyczy wyłącznie świątyni kamiennej',
    ],
    c: 2,
    note: 'Łaska Jezusa najpierw uwalnia od potępienia (J 8:11), a Duch Święty przemienia ciało i serce do życia ku Bożej chwale (1 Kor 6:19–20, BCC).',
  },
  {
    q: '20. Jaka jest główna prawda chrystocentryczna o małżeństwie i czystości na podstawie Kpł 18 i Ef 5:25–27, 31–32 (BCC)?',
    a: [
      'Małżeństwo jest wyłącznie umową handlową bez znaczenia duchowego',
      'Współczesne obyczaje zawsze wyprzedzają Słowo Boże',
      'Ciało ludzkie należy tylko do nas i nie ma związku z Bogiem',
      'Boże granice chronią rodzinę, a wierne małżeństwo mężczyzny i kobiety jest wielką tajemnicą wskazującą na miłość Mesjasza i Jego uświęconego Kościoła',
    ],
    c: 3,
    note: 'Ef 5:25–27, 31–32 (BCC) oraz Hbr 13:4 ukazują najwyższą godność małżeństwa odkupionego i strzeżonego przez Chrystusa.',
  },
];

// ── PEŁNA LEKCJA TEKSTOWA (DOCX + ARCHIWUM TXT — 12 OBOWIĄZKOWYCH SEKCJI, 45 PKT EGZEGEZY) ──
const lessonDocxText = `Z BIBLIĄ ZA PAN BRAT — DZIEŃ ${DAY_NUM} (${DATE_FORMATTED})
${BOOK} (${BOOK_SUB}): ${READING} — ${TITLE}
Werset pamięciowy: ${MEMORY_VERSE}

ZANIM OTWORZYSZ BIBLIĘ — PODRÓŻ PRZEZ 66 KSIĄG PISMA ŚWIĘTEGO
Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie 66 ksiąg Pisma Świętego — rozdział po rozdziale, dzień po dniu. Dziś jest Dzień ${DAY_NUM} (${DATE_FORMATTED}): otwieramy osiemnasty rozdział Trzeciej Księgi Mojżeszowej (${READING}, Biblia Christian Culture). Po wczorajszej nauce o świętości krwi i jednym ołtarzu łaski (Kpł 17) Kodeks Świętości wkracza do naszych domów, małżeństw i codziennych decyzji moralnych. Izrael stoi pomiędzy wspomnieniami Egiptu a wyzwaniami Kanaanu, słysząc jednoznaczny głos Stwórcy: „Strzeżcie Moich ustaw i Moich sądów, które człowiek czyni i żyje przez nie. Ja jestem PAN” (Kpł 18:5, BCC). Ten rozdział broni godności kobiety, wierności małżeńskiej, bezbronnych dzieci oraz ładu stworzenia — a w Nowym Testamencie prowadzi nas prosto do Chrystusa, który wykupił nas z przekleństwa Prawa (Ga 3:13), oczyszcza Oblubienicę Słowem (Ef 5:26) i czyni nasze ciała świątynią Ducha Świętego (1 Kor 6:19)!

TEKST PISMA ŚWIĘTEGO — ${READING} (BIBLIA CHRISTIAN CULTURE — BCC)
${bccLev18.verses.map((v) => `${v.number} ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (KPŁ 18:1–30)
• H2708 — חֻקָּה (chukkah): ustawa, wyryta w kamieniu granica Bożego porządku dająca życie (Kpł 18:3–5, 26, 30).
• H4941 — מִשְׁפָּט (miszpat): sąd, sprawiedliwe rozstrzygnięcie Boga chroniące słabszych w społeczności (Kpł 18:4–5, 26).
• H2425 — חָיָה (chajah): żyć, zachować prawdziwe życie i błogosławieństwo w przymierzu z Bogiem (Kpł 18:5).
• H1540 / H6172 — גָּלָה עֶרְוָה (galah erwah): odsłonić nagość — biblijny idiom oznaczający wejście w intymną relację cielesną i naruszenie granic domu (Kpł 18:6–19).
• H7607 — שְׁאֵר (szeer): bliska krewna / ciało z własnego rodu, objęte bezwzględną ochroną przed wykorzystaniem (Kpł 18:6, 12–13).
• H2154 — זִמָּה (zimmah): niegodziwość, podstępne pogwałcenie więzi rodzinnych (Kpł 18:17).
• H4432 — מֹלֶךְ (Molech): pogański bożek, któremu narody składały własne dzieci w ofierze — czyn surowo zakazany pod karą bezczeszczenia imienia Boga (Kpł 18:21).
• H8441 — תּוֹעֵבָה (toewah): obrzydliwość — coś głęboko odrażającego dla Świętego Boga i niszczącego ład stworzenia (Kpł 18:22, 26–27, 29–30).
• H8397 — תֶּבֶל (tewel): przewrotność, zhańbienie porządku natury przez przekroczenie granic między człowiekiem a zwierzęciem (Kpł 18:23).
• H6958 / H3772 — קִיא / כָּרַת (qi / karat): „wyrzucić” (o ziemi nieznoszącej bezprawia, w. 25, 28) oraz „odciąć” spośród ludu przymierza (w. 29).

ANALIZA EGZEGETYCZNA & FORMACJA TEOLOGICZNA (5 CZĘŚCI, 45 PUNKTÓW)

CZĘŚĆ I. POMIĘDZY EGIPTEM A KANAANEM — USTAWY PANA JAKO DROGA ŻYCIA (KPŁ 18:1–5)
1. Kpł 18:1–2: „Przemów do synów Izraela i powiedz im: Ja jestem PAN, wasz Bóg” — moralność rodziny nie wynika z parlamentarnych kompromisów, lecz wypływa ze świętości i wierności samego Stwórcy!
2. Kpł 18:2, 4, 5, 6, 21, 30: Sześciokrotnie w trzydziestu wersetach powraca uroczysta pieczęć „Ja jestem PAN” albo „Ja jestem PAN, wasz Bóg” — każde przykazanie ma za sobą osobisty autorytet Odkupiciela z Synaju.
3. Kpł 18:3: „Nie postępujcie według czynów ziemi egipskiej, w której mieszkaliście, i nie postępujcie według czynów ziemi kananejskiej, do której was wprowadzam” — w starożytnym Egipcie zdarzały się małżeństwa w obrębie najbliższej rodziny (nawet królewskie), a Kanaan słynął z kultowej prostytucji i ofiar z dzieci!
4. Kpł 18:3: „nie chodźcie według ich ustaw” — nawet gdy nieprawość zostaje wpisana w „ustawy” i zwyczaje potężnego państwa lub modnego otoczenia, lud Boży ma wyższe powołanie!
5. Kpł 18:4: „Moje sądy (miszpat, H4941) wykonujcie i Moich ustaw (chukkah, H2708) strzeżcie, aby według nich chodzić” — w Biblii wiara nigdy nie kończy się na teorii; jest „chodzeniem” dzień po dniu w świetle Słowa.
6. Kpł 18:5: „Strzeżcie Moich ustaw i Moich sądów, które człowiek czyni i żyje (chajah, H2425) przez nie” — to werset przełomowy: Bóg nie daje granic po to, by zatruć radość człowieka, lecz aby uchronić życie, zaufanie, zdrowie i przyszłość pokoleń!
7. Kpł 18:5: Zauważmy uniwersalne słowo „człowiek” (hebr. ha-adam) — zasady te odzwierciedlają mądrość Stwórcy dla całej ludzkości, nie tylko dla wąskiej grupy kapłanów.
8. Kpł 18:1–5: Izrael miał zostać ludem odrębnym — ani zniewolonym nawykami przeszłości (Egipt), ani uwiedzionym kulturą nowego miejsca (Kanaan). To dokładnie obraz chrześcijanina żyjącego w świecie, ale nie ze świata (Rz 12:2)!
9. Kpł 18:1–5: Pierwszy krok ku zdrowej rodzinie zaczyna się od uznania, kto jest Panem naszego domu — zanim pojawi się pierwszy zakaz, brzmi obietnica: „Ja jestem PAN, wasz Bóg”.

CZĘŚĆ II. MUR OCHRONNY WOKÓŁ RODZINY — ZAKAZANE ZWIĄZKI Z KREWNYMI (KPŁ 18:6–18)
10. Kpł 18:6: „Nikt nie zbliży się do żadnej krewnej swojego ciała (szeer, H7607), aby odsłonić nagość (galah erwah)” — w rozległych namiotach i domach starożytności razem mieszkały trzy lub cztery pokolenia; ten zakaz chronił bezbronne kobiety i dzieci przed wykorzystaniem przez silniejszych krewnych.
11. Kpł 18:7: „Nagości swojego ojca i nagości swojej matki nie odsłaniaj; jest twoją matką, nie odsłaniaj jej nagości” — szacunek wobec rodziców oznacza bezwarunkową ochronę ich godności i małżeństwa (por. historia Chama w Rdz 9:22–25).
12. Kpł 18:8: „Nagości żony swojego ojca nie odsłaniaj; jest nagością twojego ojca” — macocha zasługuje na taki sam respekt jak rodzona matka (tragiczny kontrast z grzechem Rubena w Rdz 35:22 oraz buntem Absaloma w 2 Sm 16:21–22, a w NT surowo napiętnowane w 1 Kor 5:1).
13. Kpł 18:9: „Nagości swojej siostry, córki swojego ojca albo córki swojej matki, urodzonej w domu albo urodzonej poza domem, nie odsłaniaj ich nagości” — ochrona obejmuje siostry rodzone i przyrodnie, niezależnie od statusu prawnego matki.
14. Kpł 18:10: „Nagości córki swojego syna albo córki swojej córki nie odsłaniaj ich nagości, bo są twoją nagością” — dziadek nie ma prawa wykorzystywać wnuczki; młodsze pokolenie ma w domu gwarancję bezpieczeństwa!
15. Kpł 18:11: Powtórna ochrona córki żony ojca urodzonej z ojca (wzmocnienie ochrony siostry przyrodniej w małżeństwach wielopokoleniowych) — w każdej strukturze rodzinnej Bóg staje po stronie czystości relacji (por. tragedia Tamar w 2 Sm 13).
16. Kpł 18:12–13: „Nagości siostry swojego ojca... siostry swojej matki nie odsłaniaj” — wcześniejsze w dziejach ludzkości małżeństwa w obrębie bliskiej rodziny (jak Amram i Jochebed w Wj 6:20 przed nadaniem Tory) zostają tu definitywnie zamknięte dla ochrony biologicznej i moralnej narodu.
17. Kpł 18:14: „Nagości brata swojego ojca nie odsłaniaj; nie zbliżaj się do jego żony, jest twoją ciotką” — ochrona obejmuje nie tylko więzy krwi, lecz także powinowactwo nabyte przez małżeństwo.
18. Kpł 18:15: „Nagości swojej synowej nie odsłaniaj; jest żoną twojego syna” — Tora chroni młodą kobietę wchodzącą do domu męża przed nadużyciem władzy ze strony teścia (por. gorzka lekcja Judy i Tamar w Rdz 38).
19. Kpł 18:16: „Nagości żony swojego brata nie odsłaniaj; jest nagością twojego brata” — nawet gdy później prawo lewiratu w Pwt 25:5–6 przewidywało opiekę nad bezdzietną wdową po śmierci brata, za życia brata wszelka relacja była ciężkim grzechem (to właśnie to przykazanie przypomniał Jan Chrzciciel Herodowi w Mk 6:18!).
20. Kpł 18:17: „Nagości kobiety i jej córki nie odsłaniaj... są krewnymi, jest to niegodziwość (zimmah, H2154)” — zakaz rywalizacji pokoleń i traktowania matki oraz jej córki lub wnuczki jako obiektu pożądania jednego mężczyzny.
21. Kpł 18:18: „Kobiety nie bierz jako drugiej żony obok jej siostry... za jej życia” — przypomnienie bolesnego rozbicia i cierpienia Racheli oraz Lei w domu Jakuba (Rdz 29–30); tam, gdzie Bóg stopniowo przygotowuje serce Izraela do ideału jednego małżeństwa z Rdz 2:24, już tu chroni siostrzaną miłość przed rywalizacją!

CZĘŚĆ III. ŚWIĘTOŚĆ MAŁŻEŃSTWA, OCHRONA DZIECI PRZED MOLOCHEM I ŁAD STWORZENIA (KPŁ 18:19–23)
22. Kpł 18:19: „Do kobiety w nieczystości jej miesięcznego krwawienia nie zbliżaj się” — prawo wnosi nawet w intymność małżeńską czas szacunku, wstrzemięźliwości, troski o zdrowie kobiety i pamięci o symbolice krwi jako życia z Kpł 17!
23. Kpł 18:20: „Z żoną swojego bliźniego nie kładź się, aby wylać nasienie i stać się przez nią nieczystym” — siódme przykazanie Dekalogu („Nie cudzołóż”, Wj 20:14) broni każdego małżeństwa w sąsiedztwie przed zdradą, kłamstwem i rozbiciem dzieciom domu.
24. Kpł 18:21: „Ze swojego potomstwa nie dawaj, aby przeprowadzić je dla Molocha (Molech, H4432), i nie bezcześć imienia swojego Boga. Ja jestem PAN” — dlaczego zakaz składania dzieci w ofierze stoi dokładnie pośród praw o seksualności i rodzinie? Ponieważ tam, gdzie człowiek porzuca Boże granice w miłości i małżeństwie, ostatecznie ofiarą padają bezbronne dzieci!
25. Kpł 18:21: W kulcie Molocha rodzice składali swoje dzieci na ofiarę w ogniu w zamian za pomyślność, urodzaj lub bezpieczeństwo (por. Pwt 18:10; Kpł 20:2–3). Bóg mówi jasno: takie traktowanie dzieci znieważa święte imię Stwórcy!
26. Kpł 18:21: Dziś nie stawia się miedzianych posągów Molocha, lecz każda kultura, która poświęca życie lub dobro dzieci na ołtarzu własnej wygody, kariery czy egoizmu, powtarza ten sam grzech — a Bóg wzywa nas do bezkompromisowej obrony każdego dziecka!
27. Kpł 18:22: „Z mężczyzną nie kładź się jak z kobietą; jest to obrzydliwość (toewah, H8441)” — Pismo Święte konsekwentnie od Rdz 1:27 i 2:24 aż po Rz 1:26–27 i 1 Kor 6:9–11 potwierdza, że Bożym planem dla jedności płciowej jest przymierze jednego mężczyzny i jednej kobiety.
28. Kpł 18:22: Zauważmy też równowagę biblijną: ten sam Bóg, który nazywa grzech po imieniu jako *toewah*, jednocześnie przypomina w 1 Kor 6:11, że każdy grzesznik może zostać „obmyty, uświęcony i usprawiedliwiony w imieniu Pana Jezusa Mesjasza i w Duchu naszego Boga”! Prawda bez nienawiści i miłość bez kompromisu z grzechem — oto droga Chrystusa!
29. Kpł 18:23: „Z żadnym zwierzęciem nie kładź się... kobieta nie stanie przed zwierzęciem... jest to przewrotność (tewel, H8397)” — Bóg strzeże godności człowieka jako istoty stworzonej na Jego obraz (Rdz 1:26–27), stawiając absolutną granicę przed zatraceniem różnicy między człowiekiem a światem zwierząt.
30. Kpł 18:19–23: Cała ta sekcja pokazuje, że nasze ciało, pożądanie, małżeństwo i rodzicielstwo nie są strefą prywatną wyjętą spod panowania Boga — należą do Tego, który nas stworzył!

CZĘŚĆ IV. ODPOWIEDZIALNOŚĆ ZIEMI ORAZ JEDNA MIARA DLA TUBYLCA I PRZYBYSZA (KPŁ 18:24–30)
31. Kpł 18:24: „Nie kalajcie się tym wszystkim, bo tym wszystkim skalały się narody, które wypędzam przed wami” — historia narodów nie toczy się w moralnej próżni; istnieje Boży sąd nad cywilizacjami niszczącymi rodzinę i życie niewinnych.
32. Kpł 18:25, 28: „Ziemia została skalana; nawiedzę jej winę na niej i ziemia wyrzuci (qi, H6958) swoich mieszkańców” — niezwykła personifikacja stworzenia! Ziemia obiecana nie jest własnością człowieka na bezwarunkowy kredyt, lecz darem powierzonym pod warunkiem posłuszeństwa Stwórcy (por. Rz 8:19–22).
33. Kpł 18:26: „Wy zaś strzeżcie Moich ustaw i Moich sądów i nie czyńcie żadnej z tych obrzydliwości, ani tubylec, ani przybysz mieszkający pośród was” — przed Bogiem nie ma podwójnych standardów etycznych: prawo chroniące rodzinę obowiązuje na równi obywatela i przybysza!
34. Kpł 18:27–28: Izrael nie jest lepszy z natury od Kananejczyków — gdyby postępował tak samo jak oni, spotkałby go ten sam sąd wygnania (co niestety potwierdziła później historia upadku Samarii i Jerozolimy!).
35. Kpł 18:29: „Bo każdy, kto uczyni którąkolwiek z tych obrzydliwości, dusze czyniące zostaną odcięte (karat, H3772) spośród swojego ludu” — trwanie w zatwardziałym grzechu bez pokuty odcina człowieka od wspólnoty życia i przymierza.
36. Kpł 18:30: „Strzeżcie Mojego nakazu, aby nie czynić ustaw obrzydliwości, które czyniono przed wami, i nie kalajcie się nimi. Ja jestem PAN, wasz Bóg” — finał spina cały rozdział jak klamra i prowadzi wprost do Kpł 19 („Bądźcie święci, gdyż Ja, PAN, wasz Bóg, jestem święty”)!

CZĘŚĆ V. CHRYSTOCENTRYZM — MESJASZ WYPEŁNIŁ PRAWO, ODNOWIŁ MAŁŻEŃSTWO I CZYNI NAS ŚWIĄTYNIĄ DUCHA (KPŁ 18 → NOWY TESTAMENT)
37. Ga 3:12–13; Rz 10:5: Apostoł Paweł cytuje wprost Kpł 18:5 w Ga 3:12 („Kto je uczynił, żyć będzie w nich”, BCC) — i natychmiast ukazuje Ewangelię: ponieważ żaden grzesznik nie spełnił Prawa doskonale, „Mesjasz wykupił nas z przekleństwa Prawa, stawszy się za nas przekleństwem” (Ga 3:13, BCC)!
38. Mt 19:4–6; Rdz 2:24: Gdy faryzeusze pytali o małżeństwo, Pan Jezus wrócił ponad zepsute zwyczaje świata do pierwotnego zamysłu Ojca: „Stwórca od początku uczynił ich mężczyzną i kobietą... Co więc Bóg złączył, człowiek niech nie rozdziela” (Mt 19:4, 6, BCC)!
39. Mt 5:8, 27–28: Jezus nie unieważnia Kpł 18:20, lecz sięga głębiej — do samego serca: „każdy, kto patrzy na kobietę, aby jej pożądać, już z nią cudzołożył w swoim sercu... Szczęśliwi czystego serca, bo oni będą oglądać Boga” (BCC)!
40. J 8:11; Tt 2:11–14: W spotkaniu z kobietą pochwyconą na cudzołóstwie Chrystus pokazuje pełnię łaski i prawdy razem: „I Ja cię nie potępiam. Idź i odtąd już nie grzesz” (J 8:11, BCC) — bo Jego łaska „wychowuje nas, abyśmy, wyrzekłszy się bezbożności i światowych pożądań, żyli w obecnym wieku opanowanie, sprawiedliwie i pobożnie” (Tt 2:12, BCC)!
41. Ef 5:25–27, 31–32: Najwyższa godność małżeństwa zostaje objawiona w Chrystusie: „Mężowie, miłujcie żony, jak i Mesjasz umiłował zgromadzenie i wydał samego siebie za nie, aby je uświęcić, oczyściwszy obmyciem wody w słowie” (BCC) — dom chrześcijański odbija wierną miłość Mesjasza do Kościoła!
42. 1 Kor 6:18–20: Dlaczego czystość ciała jest tak święta w Nowym Przymierzu? „Albo czy nie wiecie, że wasze ciało jest świątynią Ducha Świętego... Zostaliście bowiem kupieni za cenę; uwielbiajcie więc Boga w waszym ciele” (BCC)!
43. 1 Tes 4:3–7; Hbr 13:4: „To bowiem jest wolą Boga: wasze uświęcenie, abyście powstrzymywali się od nierządu... nie w namiętności pożądania, jak narody, które nie znają Boga” (1 Tes 4:3, 5, BCC) oraz „Małżeństwo niech będzie czczone przez wszystkich, a łoże nieskalane” (Hbr 13:4, BCC)!
44. Dz 15:20, 29: Na Soborze Jerozolimskim Apostołowie przenieśli dokładnie zasady dla „przybysza” z Kpł 17–18 na wierzących z pogan, wzywając ich, by powstrzymywali się „od ofiar składanych bożkom, od krwi, od tego, co uduszone, i od nierządu” (BCC)!
45. Rz 12:1–2; 1 P 1:15–16: Zamiast dopasowywać się do Egiptu i Kanaanu naszych czasów, oddajmy nasze ciała „jako ofiarę żywą, świętą, miłą Bogu”, przemieniając się przez odnowienie umysłu w Chrystusie (Rz 12:1–2, BCC)!

JEZUS W CENTRUM — 6 WGLĄDÓW CHRYSTOCENTRYCZNYCH
1. Jezus Chrystus — Ten, Który Wypełnił Prawo Życia i Wykupił Nas z Przekleństwa (Kpł 18:5; Ga 3:12–13, BCC): „Prawo zaś nie jest z wiary, lecz: Kto je uczynił, żyć będzie w nich. Mesjasz wykupił nas z przekleństwa Prawa, stawszy się za nas przekleństwem.”
2. Jezus Chrystus — Stróż Pierwotnego Porządku Stworzenia i Małżeństwa (Kpł 18:20, 22; Mt 19:4–6, BCC): „Stwórca od początku uczynił ich mężczyzną i kobietą... Co więc Bóg złączył, człowiek niech nie rozdziela.”
3. Jezus Chrystus — Lekarz Serca Przemieniający Pragnienia od Wewnątrz (Kpł 18:20; Mt 5:8, 28, BCC): „Szczęśliwi czystego serca, bo oni będą oglądać Boga” oraz „każdy, kto patrzy na kobietę, aby jej pożądać, już z nią cudzołożył w swoim sercu.”
4. Jezus Chrystus — Zbawiciel Przebaczający Upadek i Posyłający do Nowego Życia (Kpł 18:29; J 8:11; Tt 2:14, BCC): „I Ja cię nie potępiam. Idź i odtąd już nie grzesz” — On wydał siebie, aby oczyścić lud gorliwy w dobrych uczynkach.
5. Jezus Chrystus — Oblubieniec Uświęcający Swój Dom i Rodzinę Słowem (Kpł 18:6–18; Ef 5:25–27, BCC): „Mężowie, miłujcie żony, jak i Mesjasz umiłował zgromadzenie i wydał samego siebie za nie, aby je uświęcić, oczyściwszy obmyciem wody w słowie.”
6. Jezus Chrystus — Pan Naszego Ciała jako Świątyni Ducha Świętego (Kpł 18:24–30; 1 Kor 6:19–20, BCC): „wasze ciało jest świątynią Ducha Świętego... Zostaliście bowiem kupieni za cenę; uwielbiajcie więc Boga w waszym ciele.”

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 18:3 → Rz 12:2 (Nie naśladować Egiptu i Kanaanu): Jak wezwanie „nie upodabniajcie się do tego wieku” rozwija przestrogę Tory przed ustawami sąsiednich narodów?
• Kpł 18:5 → Ga 3:12–13; Rz 10:5 (Żyć przez ustawy / odkupienie w Mesjaszu): Dlaczego Apostoł Paweł cytuje Kpł 18:5, by pokazać, że potrzebujemy łaski Chrystusa?
• Kpł 18:6–18 → 1 Kor 5:1; Mk 6:18 (Nienaruszalne granice domu): Jak Nowy Testament potwierdza powagę granic rodzinnych z Kpł 18 w karceniu grzechu Heroda i zboru w Koryncie?
• Kpł 18:18 → Rdz 29:16–30 (Siostry jako rywalki): W jaki sposób dramat rodziny Jakuba potwierdza mądrość zakazu z Kpł 18:18?
• Kpł 18:20 → Wj 20:14; Mt 5:27–28 (Czystość małżeństwa i oczu): Jak Jezus pogłębia siódme przykazanie od czynu fizycznego aż do czystości serca?
• Kpł 18:21 → Pwt 18:10; Kpł 20:2–3 (Ochrona dzieci przed Molochem): Dlaczego kult Molocha był w oczach Boga zbezczeszczeniem Jego świętego imienia?
• Kpł 18:22 → Rdz 1:27; 2:24; Rz 1:26–27 (Boży ład stworzenia): W jaki sposób Pismo Święte łączy Boży projekt płciowości z przymierzem mężczyzny i kobiety?
• Kpł 18:22–23 → 1 Kor 6:9–11 (Prawda i moc oczyszczenia): Co zmienia w naszym podejściu fakt, że Apostoł po wymienieniu ciężkich grzechów ogłasza: „a takimi niektórzy z was byli, lecz zostaliście obmyci”?
• Kpł 18:24–28 → Kpł 20:22–24 (Ziemia wyrzuca mieszkańców): Dlaczego Bóg powtarza przestrogę o ziemi dwa rozdziały później?
• Kpł 18:26 → Dz 15:20, 29 (Tubylec i przybysz — Sobór Jerozolimski): Dlaczego Apostołowie zastosowali przestrogi dla przybyszów z Kpł 17–18 do chrześcijan z pogan?
• Kpł 18:6–20 → Hbr 13:4; Ef 5:25–27 (Godność małżeństwa): Jak krzyż Jezusa podnosi małżeństwo ze zwykłej umowy do obrazu miłości Mesjasza?
• Kpł 18:1–30 → 1 Tes 4:3–7; 1 Kor 6:18–20 (Uświęcenie ciała): Co oznacza w praktyce posiadanie własnego ciała „w uświęceniu i czci”?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Przykazania Boże nie są wrogiem mojej wolności — to „ustawy, które człowiek czyni i żyje przez nie” (Kpł 18:5).
• 2. Nie porównuję swojego domu ze zwyczajami „Egiptu” ani „Kanaanu” — wzorem dla mojej rodziny jest Słowo Boże, a nie aktualna moda świata (Kpł 18:3; Rz 12:2).
• 3. Dom i rodzina mają być najbezpieczniejszym miejscem na ziemi, wolnym od przemocy, nadużyć i wykorzystywania słabszych (Kpł 18:6–18).
• 4. Wierność w małżeństwie zaczyna się w oczach, myślach i codziennej czci wobec współmałżonka (Kpł 18:20; Mt 5:28; Hbr 13:4).
• 5. Każde dziecko jest cennym darem Stwórcy — nigdy nie poświęcam życia ani dobra dzieci bożkom wygody, kariery czy egoizmu (Kpł 18:21).
• 6. Łączę biblijną wierność prawdzie o ładzie stworzenia z głęboką pokorą i miłosierdziem Chrystusa wobec każdego grzesznika pragnącego odnowienia (Kpł 18:22; J 8:11; 1 Kor 6:11).
• 7. Moje ciało nie jest moją prywatną własnością do dowolnego użytku — zostało kupione za cenę krwi Jezusa i jest świątynią Ducha Świętego (1 Kor 6:19–20).
• 8. Gdy upadam, nie ukrywam grzechu w ciemności „Egiptu”, lecz przychodzę do oczyszczenia w Mesjaszu, aby „odtąd już nie grzeszyć” (J 8:11; Tt 2:11–12).

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. W jakiej sferze Twojego życia lub domu zakradł się kompromis ze zwyczajami „Egiptu” (dawnych nawyków) albo „Kanaanu” (presji współczesnego otoczenia) z Kpł 18:3?
2. Czy patrzysz na Boże granice jak na przykry zakaz, czy jak na ochronę życia: „które człowiek czyni i żyje przez nie” (Kpł 18:5)?
3. Czy Twoje słowa, postawy i granice sprawiają, że Twoi bliscy — małżonek, dzieci, rodzice, krewni — czują się przy Tobie całkowicie bezpieczni i szanowani (Kpł 18:6–18)?
4. Czego strzeżesz w swoich oczach, ekranach i myślach, aby zachować czyste serce i wierność według Mt 5:8, 28?
5. Czy w codziennym pośpiechu nie stawiasz czasem czasu, ambicji lub spokoju ponad rzeczywistą opieką i modlitwą o dzieci oraz młode pokolenie (Kpł 18:21)?
6. Czy pamiętasz, że Twoje ciało jest świątynią Ducha Świętego (1 Kor 6:19) — co to zmienia w sposobie, w jaki odpoczywasz, mówisz i traktujesz siebie oraz innych?
7. Czy potrafisz jednocześnie trwać niewzruszenie przy biblijnej prawdzie (Kpł 18:22–26) i okazywać ludziom zagubionym cierpliwą miłość Jezusa wskazującą na wyjście z grzechu (J 8:11)?
8. O jakie jedno konkretne odnowienie czystości i wierności w Twojej rodzinie chcesz dzisiaj poprosić Pana w niedzielnej modlitwie?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 18:1–30 BCC)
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
Osiemnasty rozdział Trzeciej Księgi Mojżeszowej przypomina nam w tę grudniową niedzielę, że świętość zaczyna się nie od wielkich haseł na ulicy, lecz od wierności, czystości i ochrony słabszych za progiem własnego domu. Bóg nie zostawia nas między zwyczajami Egiptu a pokusą Kanaanu bez drogowskazu — mówi z ojcowską troską: „Strzeżcie Moich ustaw i Moich sądów, które człowiek czyni i żyje przez nie” (Kpł 18:5, BCC).

Podejmij dziś decyzję o budowaniu swojego domu i serca na Bożych granicach, w mocy przebaczenia i Ducha Świętego danego nam w Jezusie Mesjaszu!

MOJA DECYZJA:
„PANIE, mój Boże i Ojcze! Dziękuję Ci, że Twoje ustawy chronią życie, małżeństwo, czystość serca i bezpieczeństwo dzieci. Wyznaję przed Tobą każdą chwilę, gdy ulegałem wzorcom tego świata zamiast Twojemu Słowu. W imieniu Jezusa Mesjasza, który wykupił mnie z przekleństwa Prawa i uczynił moje ciało świątynią Ducha Świętego, wybieram dziś wierność, prawdę i czystość w moim domu!”

MODLITWA NA 27 GRUDNIA 2026 R.
Święty PANIE, nasz Boże, Stwórco rodziny i Obrońco niewinnych! Dziękujemy Ci za trzydzieści wersetów osiemnastego rozdziału Trzeciej Księgi Mojżeszowej, które stawiają wyraźny mur miłości i sprawiedliwości wokół naszych domów.
Przepraszamy Cię za każdy grzech serca, myśli i czynów, za każde uleganie duchowi tego wieku oraz za wszystkie sytuacje, w których ludzkie zwyczaje stawialiśmy ponad Twoim Słowem.
Panie Jezu Mesjaszu, który umiłowałeś Kościół i oddałeś za niego samego siebie, obmyj nas Słowem łaski, ulecz zranione relacje w naszych rodzinach, broń dzieci przed wszelkim złem współczesnego świata i prowadź nas przez tę niedzielę w pokoju oraz czystości Ducha Świętego. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj uważnie wszystkie trzydzieści wersetów Kpł 18:1–30 w przekładzie Biblia Christian Culture i zapamiętaj werset Kpł 18:5: „Strzeżcie Moich ustaw i Moich sądów, które człowiek czyni i żyje przez nie. Ja jestem PAN.”
[ ] 2. Przeczytaj Ga 3:12–14, Mt 19:4–6 oraz Ef 5:25–27, dziękując Jezusowi za odkupienie i odnowienie Bożego obrazu małżeństwa oraz rodziny.
[ ] 3. Przeczytaj 1 Kor 6:18–20 oraz 1 Tes 4:3–7, oddając Bogu na nowo swoje ciało, oczy, myśli i media, z których korzystasz.
[ ] 4. Nazwij dziś w rozmowie lub modlitwie jedną konkretną granicę, która chroni pokój, wierność i bezpieczeństwo Twoich bliskich (Kpł 18:6–21).
[ ] 5. Módl się dziś szczególnie o ochronę dzieci i młodzieży w Polsce oraz na świecie przed przemocą, wykorzystaniem i zepsuciem obyczajowym (Kpł 18:21).
[ ] 6. Podziel się na WhatsAppie lub Tablicy LUMINA wersetem Kpł 18:5 (BCC): Boże przykazania nie ograniczają życia, lecz chronią je i pozwalają żyć w pokoju!
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 18 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.

JUTRO — 28 GRUDNIA 2026 R.
DZIEŃ 89 — „BĄDŹCIE ŚWIĘCI” I MIŁOŚĆ BLIŹNIEGO W CODZIENNOŚCI (KPŁ 19:1–37)
Jutro w poniedziałek otworzymy dziewiętnasty rozdział Trzeciej Księgi Mojżeszowej — jedno z najsłynniejszych miejsc Starego Testamentu: „Bądźcie święci, gdyż Ja, PAN, wasz Bóg, jestem święty” oraz wezwanie, które zacytował Pan Jezus jako drugie najważniejsze przykazanie: „kochaj twojego bliźniego jak siebie samego” (Kpł 19:2, 18; BCC).
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 88 (12 sekcji, 45 pkt)...');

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

// ── GRAFIKA DNIA 88 ──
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

// ── BUDOWANIE STRONY HTML LEKCJI DNIA 88 (STANDARD DNIA 1 + BCC + 12 SEKCJI + 45 PKT) ──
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
  <meta property="og:image" content="https://polskieradio.cc/${IMG_REL_PATH}?v=20261227" />

  <!-- Fonts: Cinzel, Playfair Display, Plus Jakarta Sans, Lora, Inter -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;900&family=Inter:wght@300;400;500;600;700&family=Lora:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Playfair+Display:ital,wght@0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />

  <!-- Shared Lumina Courses CSS -->
  <link rel="stylesheet" href="/css/lumina-courses.css?v=20261225_orange3" />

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
          <span>Dzień ${NEXT_DAY} (Poniedziałek) →</span>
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
          src="/${IMG_REL_PATH}?v=20261227"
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
              Dzień ${DAY_NUM} z 2009 • Trzecia Księga Mojżeszowa (Księga Kapłańska), rozdział 18 z 27 • Przekład: Biblia Christian Culture (BCC). Po ustanowieniu jednego ołtarza i świętości krwi (rozdz. 17) Bóg strzeże ogniska domowego, małżeństwa oraz bezbronnych dzieci pośród zwyczajów Egiptu i Kanaanu: „Strzeżcie Moich ustaw i Moich sądów, które człowiek czyni i żyje przez nie” (Kpł 18:5).
            </p>
          </div>
          <div class="flex flex-wrap gap-2 shrink-0">
            <a href="/biblia-christian-culture/3-mojzeszowa/18/tekst/" class="px-4 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] text-white text-xs font-bold transition min-h-[44px] inline-flex items-center gap-2">
              <span>Czytaj Kpł 18 (BCC)</span>
              <i class="fa-solid fa-arrow-up-right-from-square"></i>
            </a>
            <a href="/mojabiblia?book=LEV&chapter=18" class="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 text-xs font-semibold transition min-h-[44px] inline-flex items-center gap-2">
              <i class="fa-solid fa-language"></i>
              <span>Porównaj w MojaBiblia</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- TEKST PISMA ŚWIĘTEGO (BCC 30/30) -->
    <section class="kc-card" id="tekst-pisma">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-brand-line">
        <div>
          <h2 class="text-xl sm:text-2xl font-display font-bold text-white">TEKST PISMA ŚWIĘTEGO</h2>
          <p class="text-xs text-amber-300/90 font-semibold">Biblia Christian Culture (BCC) • ${READING} (30/30 wersetów)</p>
        </div>
        <a href="/biblia-christian-culture/3-mojzeszowa/18/tekst/" class="text-xs text-amber-400 hover:text-amber-300 font-serif flex items-center gap-1.5 transition min-h-[44px]">
          <span>Otwórz pełny rozdział BCC</span>
          <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
        </a>
      </div>

      <div class="kc-prose-reading space-y-5">
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Nie według czynów Egiptu i Kanaanu (1–5)</h3>
${renderPericopeVerses(1, 5)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Zakazane związki z krewnymi (6–18)</h3>
${renderPericopeVerses(6, 18)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Dalsze zakazy chroniące małżeństwo, dzieci i ład stworzenia (19–23)</h3>
${renderPericopeVerses(19, 23)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Ziemia wyrzuca mieszkańców i nakaz strzeżenia (24–30)</h3>
${renderPericopeVerses(24, 30)}
        </div>
      </div>

      <div class="mt-6 pt-4 border-t border-brand-line text-xs text-zinc-400">
        <h3 class="font-bold text-amber-300 mb-2">Klucze Językowe &amp; Kody Stronga (${READING})</h3>
        <p class="mb-3">Poniższe terminy hebrajskie tworzą osnowę teologiczną 18. rozdziału Księgi Kapłańskiej:</p>
        <div class="flex flex-wrap gap-1">
          <span class="strong-chip"><span class="strong-id">H2708</span> <span class="strong-orig">חֻקָּה (chukkah)</span> — ustawa, wyryta granica Bożego porządku (w. 3–5, 26, 30)</span>
          <span class="strong-chip"><span class="strong-id">H4941</span> <span class="strong-orig">מִשְׁפָּט (miszpat)</span> — sąd, sprawiedliwe prawo chroniące słabszych (w. 4–5, 26)</span>
          <span class="strong-chip"><span class="strong-id">H2425</span> <span class="strong-orig">חָיָה (chajah)</span> — żyć przez wierność Bożym przykazaniom (w. 5)</span>
          <span class="strong-chip"><span class="strong-id">H1540 / H6172</span> <span class="strong-orig">גָּלָה עֶרְוָה (galah erwah)</span> — odsłonić nagość, naruszyć granice domu (w. 6–19)</span>
          <span class="strong-chip"><span class="strong-id">H7607</span> <span class="strong-orig">שְׁאֵר (szeer)</span> — bliska krewna z własnego ciała i rodu (w. 6, 12–13)</span>
          <span class="strong-chip"><span class="strong-id">H2154</span> <span class="strong-orig">זִמָּה (zimmah)</span> — niegodziwość, podstępne pogwałcenie więzi (w. 17)</span>
          <span class="strong-chip"><span class="strong-id">H4432</span> <span class="strong-orig">מֹלֶךְ (Molech)</span> — bożek, któremu zakazano oddawać dzieci (w. 21)</span>
          <span class="strong-chip"><span class="strong-id">H8441</span> <span class="strong-orig">תּוֹעֵבָה (toewah)</span> — obrzydliwość niszcząca Boży ład (w. 22, 26–30)</span>
          <span class="strong-chip"><span class="strong-id">H8397</span> <span class="strong-orig">תֶּבֶל (tewel)</span> — przewrotność, zhańbienie porządku natury (w. 23)</span>
          <span class="strong-chip"><span class="strong-id">H6958 / H3772</span> <span class="strong-orig">קִיא / כָּרַת (qi / karat)</span> — wyrzucenie z ziemi i odcięcie z ludu (w. 25, 28–29)</span>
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
          POMIĘDZY EGIPTEM A KANAANEM — USTAWY PANA JAKO DROGA ŻYCIA (KPŁ 18:1–5)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>1. Kpł 18:1–2:</strong> „Przemów do synów Izraela i powiedz im: Ja jestem PAN, wasz Bóg” — moralność rodziny nie wynika z parlamentarnych kompromisów, lecz wypływa ze świętości i wierności samego Stwórcy!</p>
          <p><strong>2. Kpł 18:2, 4–6, 21, 30:</strong> Sześciokrotnie w trzydziestu wersetach powraca uroczysta pieczęć „Ja jestem PAN” albo „Ja jestem PAN, wasz Bóg” — każde przykazanie ma za sobą osobisty autorytet Odkupiciela z Synaju.</p>
          <p><strong>3. Kpł 18:3:</strong> „Nie postępujcie według czynów ziemi egipskiej, w której mieszkaliście, i nie postępujcie według czynów ziemi kananejskiej, do której was wprowadzam” — w Egipcie zdarzały się małżeństwa w obrębie najbliższej rodziny, a Kanaan słynął z kultowej prostytucji i ofiar z dzieci.</p>
          <p><strong>4. Kpł 18:3:</strong> „nie chodźcie według ich ustaw” — nawet gdy nieprawość zostaje wpisana w „ustawy” i zwyczaje potężnego państwa lub modnego otoczenia, lud Boży ma wyższe powołanie!</p>
          <p><strong>5. Kpł 18:4:</strong> „Moje sądy (<em>miszpat</em>, H4941) wykonujcie i Moich ustaw (<em>chukkah</em>, H2708) strzeżcie, aby według nich chodzić” — w Biblii wiara nigdy nie kończy się na teorii; jest codziennym „chodzeniem” w świetle Słowa.</p>
          <p><strong>6. Kpł 18:5:</strong> „Strzeżcie Moich ustaw i Moich sądów, które człowiek czyni i żyje (<em>chajah</em>, H2425) przez nie” — Bóg nie daje granic po to, by zatruć radość człowieka, lecz aby uchronić życie, zaufanie, zdrowie i przyszłość pokoleń!</p>
          <p><strong>7. Kpł 18:5:</strong> Zauważmy uniwersalne słowo „człowiek” (hebr. <em>ha-adam</em>) — zasady te odzwierciedlają mądrość Stwórcy dla całej ludzkości, nie tylko dla wąskiej grupy kapłanów.</p>
          <p><strong>8. Kpł 18:1–5:</strong> Izrael miał zostać ludem odrębnym — ani zniewolonym nawykami przeszłości (Egipt), ani uwiedzionym kulturą nowego miejsca (Kanaan). To obraz chrześcijanina żyjącego w świecie, ale nie ze świata (Rz 12:2)!</p>
          <p><strong>9. Kpł 18:1–5:</strong> Pierwszy krok ku zdrowej rodzinie zaczyna się od uznania, kto jest Panem naszego domu — zanim pojawi się pierwszy zakaz, brzmi obietnica: „Ja jestem PAN, wasz Bóg”.</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
          MUR OCHRONNY WOKÓŁ RODZINY — ZAKAZANE ZWIĄZKI Z KREWNYMI (KPŁ 18:6–18)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>10. Kpł 18:6:</strong> „Nikt nie zbliży się do żadnej krewnej swojego ciała (<em>szeer</em>, H7607), aby odsłonić nagość (<em>galah erwah</em>)” — w rozległych namiotach i domach starożytności razem mieszkały trzy lub cztery pokolenia; ten zakaz chronił bezbronne kobiety i dzieci przed wykorzystaniem.</p>
          <p><strong>11. Kpł 18:7:</strong> „Nagości swojego ojca i nagości swojej matki nie odsłaniaj; jest twoją matką, nie odsłaniaj jej nagości” — szacunek wobec rodziców oznacza bezwarunkową ochronę ich godności i małżeństwa (por. Rdz 9:22–25).</p>
          <p><strong>12. Kpł 18:8:</strong> „Nagości żony swojego ojca nie odsłaniaj; jest nagością twojego ojca” — macocha zasługuje na taki sam respekt jak rodzona matka (tragiczny kontrast z grzechem Rubena w Rdz 35:22 oraz buntem Absaloma w 2 Sm 16:21–22, a w NT napiętnowane w 1 Kor 5:1).</p>
          <p><strong>13. Kpł 18:9:</strong> „Nagości swojej siostry, córki swojego ojca albo córki swojej matki, urodzonej w domu albo urodzonej poza domem, nie odsłaniaj ich nagości” — ochrona obejmuje siostry rodzone i przyrodnie, niezależnie od statusu matki.</p>
          <p><strong>14. Kpł 18:10:</strong> „Nagości córki swojego syna albo córki swojej córki nie odsłaniaj ich nagości, bo są twoją nagością” — dziadek nie ma prawa wykorzystywać wnuczki; młodsze pokolenie ma w domu gwarancję bezpieczeństwa!</p>
          <p><strong>15. Kpł 18:11:</strong> Powtórna ochrona córki żony ojca urodzonej z ojca wzmacnia barierę ochronną dla siostry przyrodniej w rodzinach wielopokoleniowych (por. tragedia Tamar w 2 Sm 13).</p>
          <p><strong>16. Kpł 18:12–13:</strong> „Nagości siostry swojego ojca... siostry swojej matki nie odsłaniaj” — wcześniejsze małżeństwa w kręgu bliskiej rodziny sprzed nadania Tory (jak Amram i Jochebed w Wj 6:20) zostają tu definitywnie zamknięte dla ochrony biologicznej i moralnej narodu.</p>
          <p><strong>17. Kpł 18:14:</strong> „Nagości brata swojego ojca nie odsłaniaj; nie zbliżaj się do jego żony, jest twoją ciotką” — ochrona obejmuje nie tylko więzy krwi, lecz także powinowactwo nabyte przez małżeństwo.</p>
          <p><strong>18. Kpł 18:15:</strong> „Nagości swojej synowej nie odsłaniaj; jest żoną twojego syna” — Tora chroni młodą kobietę wchodzącą do domu męża przed nadużyciem władzy ze strony teścia (por. lekcja Judy i Tamar w Rdz 38).</p>
          <p><strong>19. Kpł 18:16:</strong> „Nagości żony swojego brata nie odsłaniaj; jest nagością twojego brata” — za życia brata wszelka taka relacja była ciężkim grzechem (to właśnie to przykazanie przypomniał Jan Chrzciciel Herodowi w Mk 6:18!).</p>
          <p><strong>20. Kpł 18:17:</strong> „Nagości kobiety i jej córki nie odsłaniaj... są krewnymi, jest to niegodziwość (<em>zimmah</em>, H2154)” — zakaz rywalizacji pokoleń i traktowania matki oraz jej córki lub wnuczki jako obiektu pożądania jednego mężczyzny.</p>
          <p><strong>21. Kpł 18:18:</strong> „Kobiety nie bierz jako drugiej żony obok jej siostry... za jej życia” — przypomnienie bolesnego rozbicia Racheli i Lei w domu Jakuba (Rdz 29–30); prawo chroni siostrzaną miłość przed rywalizacją i poniżeniem.</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
          ŚWIĘTOŚĆ MAŁŻEŃSTWA, OCHRONA DZIECI PRZED MOLOCHEM I ŁAD STWORZENIA (KPŁ 18:19–23)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>22. Kpł 18:19:</strong> „Do kobiety w nieczystości jej miesięcznego krwawienia nie zbliżaj się” — prawo wnosi nawet w intymność małżeńską czas szacunku, wstrzemięźliwości, troski o zdrowie kobiety i pamięci o symbolice krwi z Kpł 17.</p>
          <p><strong>23. Kpł 18:20:</strong> „Z żoną swojego bliźniego nie kładź się, aby wylać nasienie i stać się przez nią nieczystym” — siódme przykazanie Dekalogu (Wj 20:14) broni każdego małżeństwa w sąsiedztwie przed zdradą, kłamstwem i rozbiciem domu.</p>
          <p><strong>24. Kpł 18:21:</strong> „Ze swojego potomstwa nie dawaj, aby przeprowadzić je dla Molocha (<em>Molech</em>, H4432), i nie bezcześć imienia swojego Boga. Ja jestem PAN” — tam, gdzie człowiek porzuca Boże granice w miłości i małżeństwie, ostatecznie ofiarą padają bezbronne dzieci!</p>
          <p><strong>25. Kpł 18:21:</strong> W kulcie Molocha rodzice składali swoje dzieci na ofiarę w ogniu w zamian za pomyślność lub bezpieczeństwo (por. Pwt 18:10; Kpł 20:2–3). Bóg mówi jasno: takie traktowanie dzieci znieważa święte imię Stwórcy!</p>
          <p><strong>26. Kpł 18:21:</strong> Dziś nie stawia się miedzianych posągów Molocha, lecz każda kultura poświęcająca życie lub dobro dzieci na ołtarzu wygody i egoizmu powtarza ten grzech — a Bóg wzywa nas do obrony każdego dziecka!</p>
          <p><strong>27. Kpł 18:22:</strong> „Z mężczyzną nie kładź się jak z kobietą; jest to obrzydliwość (<em>toewah</em>, H8441)” — Pismo Święte konsekwentnie od Rdz 1:27 i 2:24 aż po Rz 1:26–27 potwierdza, że Bożym planem dla jedności płciowej jest przymierze jednego mężczyzny i jednej kobiety.</p>
          <p><strong>28. Kpł 18:22:</strong> Zauważmy też równowagę Ewangelii: w 1 Kor 6:11 Apostoł po wymienieniu ciężkich grzechów ogłasza, że każdy grzesznik może zostać „obmyty, uświęcony i usprawiedliwiony w imieniu Pana Jezusa Mesjasza i w Duchu naszego Boga”!</p>
          <p><strong>29. Kpł 18:23:</strong> „Z żadnym zwierzęciem nie kładź się... kobieta nie stanie przed zwierzęciem... jest to przewrotność (<em>tewel</em>, H8397)” — Bóg strzeże godności człowieka stworzonego na Jego obraz (Rdz 1:26–27), stawiając wyraźną granicę przed zatraceniem godności stworzenia.</p>
          <p><strong>30. Kpł 18:19–23:</strong> Cała ta sekcja ukazuje, że ciało, pożądanie, małżeństwo i rodzicielstwo nie są strefą wyjętą spod panowania Boga — należą do Tego, który nas stworzył!</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
          ODPOWIEDZIALNOŚĆ ZIEMI ORAZ JEDNA MIARA DLA TUBYLCA I PRZYBYSZA (KPŁ 18:24–30)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>31. Kpł 18:24:</strong> „Nie kalajcie się tym wszystkim, bo tym wszystkim skalały się narody, które wypędzam przed wami” — historia narodów nie toczy się w moralnej próżni; istnieje Boży sąd nad cywilizacjami niszczącymi rodzinę i życie niewinnych.</p>
          <p><strong>32. Kpł 18:25, 28:</strong> „Ziemia została skalana; nawiedzę jej winę na niej i ziemia wyrzuci (<em>qi</em>, H6958) swoich mieszkańców” — ziemia nie jest własnością człowieka na bezwarunkowy kredyt, lecz darem powierzonym pod warunkiem posłuszeństwa Stwórcy (por. Rz 8:19–22).</p>
          <p><strong>33. Kpł 18:26:</strong> „Wy zaś strzeżcie Moich ustaw i Moich sądów i nie czyńcie żadnej z tych obrzydliwości, ani tubylec, ani przybysz mieszkający pośród was” — przed Bogiem panuje jedna miara moralna dla obywatela i przybysza!</p>
          <p><strong>34. Kpł 18:27–28:</strong> Izrael nie jest lepszy z natury od Kananejczyków — gdyby postępował tak samo jak oni, spotkałby go ten sam sąd wygnania (co potwierdziła późniejsza historia Samarii i Jerozolimy).</p>
          <p><strong>35. Kpł 18:29:</strong> „Bo każdy, kto uczyni którąkolwiek z tych obrzydliwości, dusze czyniące zostaną odcięte (<em>karat</em>, H3772) spośród swojego ludu” — trwanie w zatwardziałym grzechu bez pokuty odcina człowieka od wspólnoty życia.</p>
          <p><strong>36. Kpł 18:30:</strong> „Strzeżcie Mojego nakazu, aby nie czynić ustaw obrzydliwości, które czyniono przed wami, i nie kalajcie się nimi. Ja jestem PAN, wasz Bóg” — finał spina rozdział jak klamra i otwiera drogę do Kpł 19 („Bądźcie święci, gdyż Ja, PAN, wasz Bóg, jestem święty”)!</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
          CHRYSTOCENTRYZM — MESJASZ WYPEŁNIŁ PRAWO, ODNOWIŁ MAŁŻEŃSTWO I CZYNI NAS ŚWIĄTYNIĄ DUCHA (KPŁ 18 → NOWY TESTAMENT)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>37. Ga 3:12–13; Rz 10:5:</strong> Apostoł Paweł cytuje wprost Kpł 18:5 w Ga 3:12 („Kto je uczynił, żyć będzie w nich”, BCC) i ogłasza Ewangelię: ponieważ żaden grzesznik nie spełnił Prawa doskonale, „Mesjasz wykupił nas z przekleństwa Prawa, stawszy się za nas przekleństwem” (Ga 3:13, BCC)!</p>
          <p><strong>38. Mt 19:4–6; Rdz 2:24:</strong> Gdy pytano Jezusa o małżeństwo, wrócił ponad zepsute zwyczaje świata do pierwotnego zamysłu Ojca: „Stwórca od początku uczynił ich mężczyzną i kobietą... Co więc Bóg złączył, człowiek niech nie rozdziela” (Mt 19:4, 6, BCC)!</p>
          <p><strong>39. Mt 5:8, 27–28:</strong> Jezus nie unieważnia Kpł 18:20, lecz sięga do korzenia serca: „każdy, kto patrzy na kobietę, aby jej pożądać, już z nią cudzołożył w swoim sercu... Szczęśliwi czystego serca, bo oni będą oglądać Boga” (BCC)!</p>
          <p><strong>40. J 8:11; Tt 2:11–14:</strong> W spotkaniu z kobietą pochwyconą na cudzołóstwie Chrystus łączy łaskę i prawdę: „I Ja cię nie potępiam. Idź i odtąd już nie grzesz” (J 8:11, BCC) — bo Jego łaska wychowuje nas do życia w czystości i pobożności (Tt 2:12)!</p>
          <p><strong>41. Ef 5:25–27, 31–32:</strong> Najwyższa godność małżeństwa zostaje objawiona w Chrystusie: „Mężowie, miłujcie żony, jak i Mesjasz umiłował zgromadzenie i wydał samego siebie za nie, aby je uświęcić, oczyściwszy obmyciem wody w słowie” (BCC)!</p>
          <p><strong>42. 1 Kor 6:18–20:</strong> Dlaczego czystość ciała jest tak święta w Nowym Przymierzu? „Albo czy nie wiecie, że wasze ciało jest świątynią Ducha Świętego... Zostaliście bowiem kupieni za cenę; uwielbiajcie więc Boga w waszym ciele” (BCC)!</p>
          <p><strong>43. 1 Tes 4:3–7; Hbr 13:4:</strong> „To bowiem jest wolą Boga: wasze uświęcenie, abyście powstrzymywali się od nierządu... nie w namiętności pożądania, jak narody, które nie znają Boga” (1 Tes 4:3, 5, BCC) oraz „Małżeństwo niech będzie czczone przez wszystkich, a łoże nieskalane” (Hbr 13:4, BCC)!</p>
          <p><strong>44. Dz 15:20, 29:</strong> Na Soborze Jerozolimskim Apostołowie przenieśli zasady dla „przybysza” z Kpł 17–18 na wierzących z pogan, wzywając ich, by powstrzymywali się „od ofiar składanych bożkom, od krwi, od tego, co uduszone, i od nierządu” (BCC)!</p>
          <p><strong>45. Rz 12:1–2; 1 P 1:15–16:</strong> Zamiast dopasowywać się do Egiptu i Kanaanu naszych czasów, oddajmy nasze ciała „jako ofiarę żywą, świętą, miłą Bogu”, przemieniając się przez odnowienie umysłu w Chrystusie (Rz 12:1–2, BCC)!</p>
        </div>
      </article>
    </section>

    <!-- JEZUS W CENTRUM -->
    <section class="kc-card border-amber-500/25">
      <h2 class="text-2xl font-display font-bold text-amber-300 mb-4">Jezus w centrum — 6 wglądów chrystocentrycznych</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-zinc-200 leading-relaxed">
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">1. Wykupienie z przekleństwa Prawa (Kpł 18:5)</strong>
          „Prawo zaś nie jest z wiary, lecz: Kto je uczynił, żyć będzie w nich. Mesjasz wykupił nas z przekleństwa Prawa, stawszy się za nas przekleństwem” <span class="text-zinc-400">(Ga 3:12–13, BCC)</span>.
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">2. Stróż pierwotnego ładu małżeństwa (Kpł 18:20, 22)</strong>
          „Stwórca od początku uczynił ich mężczyzną i kobietą... Co więc Bóg złączył, człowiek niech nie rozdziela.” <span class="text-zinc-400">(Mt 19:4, 6, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">3. Lekarz serca i czystości spojrzenia (Kpł 18:20)</strong>
          „Szczęśliwi czystego serca, bo oni będą oglądać Boga.” <span class="text-zinc-400">(Mt 5:8, BCC; por. Mt 5:28)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">4. Przebaczenie i wezwanie do nowego życia (Kpł 18:29)</strong>
          „I Ja cię nie potępiam. Idź i odtąd już nie grzesz.” <span class="text-zinc-400">(J 8:11, BCC; por. Tt 2:11–14)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">5. Oblubieniec uświęcający dom Słowem (Kpł 18:6–18)</strong>
          „Mężowie, miłujcie żony, jak i Mesjasz umiłował zgromadzenie i wydał samego siebie za nie, aby je uświęcić, oczyściwszy obmyciem wody w słowie” <span class="text-zinc-400">(Ef 5:25–26, BCC)</span>.
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">6. Ciało jako świątynia Ducha Świętego (Kpł 18:24–30)</strong>
          „wasze ciało jest świątynią Ducha Świętego... Zostaliście bowiem kupieni za cenę; uwielbiajcie więc Boga w waszym ciele.” <span class="text-zinc-400">(1 Kor 6:19–20, BCC)</span>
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
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 18:3 → Rz 12:2 (Nie naśladować Egiptu i Kanaanu)</strong>: Jak wezwanie „nie upodabniajcie się do tego wieku” rozwija przestrogę Tory przed ustawami sąsiednich narodów?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 18:5 → Ga 3:12–13; Rz 10:5 (Żyć przez ustawy)</strong>: Dlaczego Apostoł Paweł cytuje Kpł 18:5, by pokazać, że potrzebujemy odkupienia w Chrystusie?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 18:6–18 → 1 Kor 5:1; Mk 6:18 (Granice domu)</strong>: Jak Nowy Testament potwierdza powagę granic rodzinnych z Kpł 18 w nauczaniu Jana Chrzciciela i Pawła?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 18:18 → Rdz 29:16–30 (Siostry w jednym domu)</strong>: W jaki sposób bolesna historia Racheli i Lei potwierdza mądrość zakazu z Kpł 18:18?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 18:20 → Wj 20:14; Mt 5:27–28 (Czystość serca)</strong>: Jak Jezus pogłębia siódme przykazanie od czynu fizycznego aż do czystości spojrzenia i myśli?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 18:21 → Pwt 18:10; Kpł 20:2–3 (Ochrona dzieci)</strong>: Dlaczego oddawanie dzieci Molochowi było w oczach Boga zbezczeszczeniem Jego świętego imienia?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 18:22 → Rdz 1:27; 2:24; Rz 1:26–27 (Ład stworzenia)</strong>: W jaki sposób Pismo Święte łączy Boży projekt płciowości z przymierzem mężczyzny i kobiety?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 18:22–23 → 1 Kor 6:9–11 (Prawda i oczyszczenie)</strong>: Co zmienia fakt, że Apostoł po wymienieniu ciężkich grzechów ogłasza: „lecz zostaliście obmyci”?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 18:24–28 → Kpł 20:22–24 (Ziemia wyrzuca mieszkańców)</strong>: Dlaczego Bóg powtarza przestrogę o odpowiedzialności ziemi dwa rozdziały później?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 18:26 → Dz 15:20, 29 (Sobór Jerozolimski)</strong>: Dlaczego Apostołowie zastosowali przestrogi dla przybyszów z Kpł 17–18 do chrześcijan z pogan?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 18:6–20 → Hbr 13:4; Ef 5:25–27 (Godność małżeństwa)</strong>: Jak krzyż Jezusa podnosi małżeństwo do obrazu miłości Mesjasza i Kościoła?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 18:1–30 → 1 Tes 4:3–7; 1 Kor 6:18–20 (Uświęcenie ciała)</strong>: Co oznacza w praktyce posiadanie własnego ciała „w uświęceniu i czci”?</div>
      </div>
    </section>

    <!-- PRAWDA NA DZIŚ -->
    <section class="kc-card">
      <h2 class="text-2xl font-display font-bold text-white mb-4">Prawda na dziś — 8 zasad (co zmienia się w moim patrzeniu)</h2>
      <ul class="space-y-2.5 text-sm sm:text-base text-zinc-200 list-disc list-inside font-serif">
        <li>Przykazania Boże nie są wrogiem mojej wolności — to „ustawy, które człowiek czyni i żyje przez nie” (Kpł 18:5).</li>
        <li>Nie porównuję swojego domu ze zwyczajami „Egiptu” ani „Kanaanu” — wzorem dla mojej rodziny jest Słowo Boże, a nie aktualna moda świata (Kpł 18:3; Rz 12:2).</li>
        <li>Dom i rodzina mają być najbezpieczniejszym miejscem na ziemi, wolnym od przemocy, nadużyć i wykorzystywania słabszych (Kpł 18:6–18).</li>
        <li>Wierność w małżeństwie zaczyna się w oczach, myślach i codziennej czci wobec współmałżonka (Kpł 18:20; Mt 5:28; Hbr 13:4).</li>
        <li>Każde dziecko jest cennym darem Stwórcy — nigdy nie poświęcam życia ani dobra dzieci bożkom wygody, kariery czy egoizmu (Kpł 18:21).</li>
        <li>Łączę biblijną wierność prawdzie o ładzie stworzenia z głęboką pokorą i miłosierdziem Chrystusa wobec każdego grzesznika pragnącego odnowienia (Kpł 18:22; J 8:11; 1 Kor 6:11).</li>
        <li>Moje ciało nie jest moją prywatną własnością do dowolnego użytku — zostało kupione za cenę krwi Jezusa i jest świątynią Ducha Świętego (1 Kor 6:19–20).</li>
        <li>Gdy upadam, nie ukrywam grzechu w ciemności „Egiptu”, lecz przychodzę do oczyszczenia w Mesjaszu, aby „odtąd już nie grzeszyć” (J 8:11; Tt 2:11–12).</li>
      </ul>
    </section>

    <!-- PYTANIA DO SERCA -->
    <section class="kc-card">
      <h2 class="text-2xl font-display font-bold text-white mb-4">Pomyśl — 8 pytań do serca</h2>
      <ol class="space-y-3 text-sm sm:text-base text-zinc-200 list-decimal list-inside font-serif">
        <li>W jakiej sferze Twojego życia lub domu zakradł się kompromis ze zwyczajami „Egiptu” (dawnych nawyków) albo „Kanaanu” (presji współczesnego otoczenia) z Kpł 18:3?</li>
        <li>Czy patrzysz na Boże granice jak na przykry zakaz, czy jak na ochronę życia: „które człowiek czyni i żyje przez nie” (Kpł 18:5)?</li>
        <li>Czy Twoje słowa, postawy i granice sprawiają, że Twoi bliscy — małżonek, dzieci, rodzice, krewni — czują się przy Tobie całkowicie bezpieczni i szanowani (Kpł 18:6–18)?</li>
        <li>Czego strzeżesz w swoich oczach, ekranach i myślach, aby zachować czyste serce i wierność według Mt 5:8, 28?</li>
        <li>Czy w codziennym pośpiechu nie stawiasz czasem czasu, ambicji lub spokoju ponad rzeczywistą opieką i modlitwą o dzieci oraz młode pokolenie (Kpł 18:21)?</li>
        <li>Czy pamiętasz, że Twoje ciało jest świątynią Ducha Świętego (1 Kor 6:19) — co to zmienia w sposobie, w jaki odpoczywasz, mówisz i traktujesz siebie oraz innych?</li>
        <li>Czy potrafisz jednocześnie trwać niewzruszenie przy biblijnej prawdzie (Kpł 18:22–26) i okazywać ludziom zagubionym cierpliwą miłość Jezusa wskazującą na wyjście z grzechu (J 8:11)?</li>
        <li>O jakie jedno konkretne odnowienie czystości i wierności w Twojej rodzinie chcesz dzisiaj poprosić Pana w niedzielnej modlitwie?</li>
      </ol>
    </section>

    <!-- QUIZ -->
    <section class="kc-card" id="quiz-section">
      <h2 class="text-2xl font-display font-bold text-white mb-2">Mały quiz wiedzy biblijnej (20 pytań)</h2>
      <p class="text-xs text-zinc-400 mb-6">Sprawdź swoją uważność z lektury: 20 Pytań z Kpł 18 (Biblia Christian Culture).</p>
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
        Osiemnasty rozdział Trzeciej Księgi Mojżeszowej przypomina nam w tę grudniową niedzielę, że świętość zaczyna się nie od wielkich haseł na ulicy, lecz od wierności, czystości i ochrony słabszych za progiem własnego domu. Bóg nie zostawia nas między zwyczajami Egiptu a pokusą Kanaanu bez drogowskazu — mówi z ojcowską troską: „Strzeżcie Moich ustaw i Moich sądów, które człowiek czyni i żyje przez nie” (Kpł 18:5, BCC).
      </p>
      <div class="p-4 rounded-xl bg-black/40 border border-brand-gold/30 mb-4">
        <p class="text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">Moja Decyzja — Osobiste Wyznanie:</p>
        <p class="font-serif italic text-sm sm:text-base text-white">
          „PANIE, mój Boże i Ojcze! Dziękuję Ci, że Twoje ustawy chronią życie, małżeństwo, czystość serca i bezpieczeństwo dzieci. Wyznaję przed Tobą każdą chwilę, gdy ulegałem wzorcom tego świata zamiast Twojemu Słowu. W imieniu Jezusa Mesjasza, który wykupił mnie z przekleństwa Prawa i uczynił moje ciało świątynią Ducha Świętego, wybieram dziś wierność, prawdę i czystość w moim domu!”
        </p>
      </div>
      <textarea id="kc-input-decision" rows="3" placeholder="Zapisz swoją osobistą decyzję na dziś..." class="w-full rounded-xl bg-zinc-900/80 border border-brand-line p-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"></textarea>
    </section>

    <!-- MODLITWA -->
    <section class="kc-card border-amber-500/25 bg-amber-500/5">
      <h2 class="text-2xl font-display font-bold text-amber-300 mb-3">Modlitwa na 27 grudnia 2026 r.</h2>
      <div class="font-serif italic text-base sm:text-lg text-zinc-100 leading-relaxed space-y-3">
        <p>„Święty PANIE, nasz Boże, Stwórco rodziny i Obrońco niewinnych! Dziękujemy Ci za trzydzieści wersetów osiemnastego rozdziału Trzeciej Księgi Mojżeszowej, które stawiają wyraźny mur miłości i sprawiedliwości wokół naszych domów.</p>
        <p>Przepraszamy Cię za każdy grzech serca, myśli i czynów, za każde uleganie duchowi tego wieku oraz za wszystkie sytuacje, w których ludzkie zwyczaje stawialiśmy ponad Twoim Słowem.</p>
        <p>Panie Jezu Mesjaszu, który umiłowałeś Kościół i oddałeś za niego samego siebie, obmyj nas Słowem łaski, ulecz zranione relacje w naszych rodzinach, broń dzieci przed wszelkim złem współczesnego świata i prowadź nas przez tę niedzielę w pokoju oraz czystości Ducha Świętego. Amen!”</p>
      </div>
    </section>

    <!-- ZADANIE NA DZIŚ & TWÓJ ZAPIS -->
    <section class="kc-card space-y-6">
      <div>
        <h2 class="text-2xl font-display font-bold text-white mb-2">Zadanie na dziś &amp; Twój Zapis (7 zadań taktycznych)</h2>
        <p class="text-sm text-zinc-300">Po przeczytaniu Kpł 18:1–30 (BCC) wykonaj dzisiejsze kroki formacji biblijnej:</p>
      </div>

      <div class="space-y-2.5 text-sm text-zinc-200 font-serif">
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 accent-amber-500" />
          <span>1. Przeczytaj uważnie wszystkie trzydzieści wersetów Kpł 18:1–30 w przekładzie Biblia Christian Culture i zapamiętaj werset Kpł 18:5: „Strzeżcie Moich ustaw i Moich sądów, które człowiek czyni i żyje przez nie. Ja jestem PAN.”</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 accent-amber-500" />
          <span>2. Przeczytaj Ga 3:12–14, Mt 19:4–6 oraz Ef 5:25–27, dziękując Jezusowi za odkupienie i odnowienie Bożego obrazu małżeństwa oraz rodziny.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 accent-amber-500" />
          <span>3. Przeczytaj 1 Kor 6:18–20 oraz 1 Tes 4:3–7, oddając Bogu na nowo swoje ciało, oczy, myśli i media, z których korzystasz.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 accent-amber-500" />
          <span>4. Nazwij dziś w rozmowie lub modlitwie jedną konkretną granicę, która chroni pokój, wierność i bezpieczeństwo Twoich bliskich (Kpł 18:6–21).</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 accent-amber-500" />
          <span>5. Módl się dziś szczególnie o ochronę dzieci i młodzieży w Polsce oraz na świecie przed przemocą, wykorzystaniem i zepsuciem obyczajowym (Kpł 18:21).</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 accent-amber-500" />
          <span>6. Podziel się na WhatsAppie lub Tablicy LUMINA wersetem Kpł 18:5 (BCC): Boże przykazania nie ograniczają życia, lecz chronią je i pozwalają żyć w pokoju!</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 accent-amber-500" />
          <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 18 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.</span>
        </label>
      </div>

      <div class="grid sm:grid-cols-3 gap-3 text-sm text-zinc-200 pt-2 border-t border-brand-line">
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-read" class="mt-1 accent-amber-500" />
          <span>Przeczytałem cały fragment <a href="/mojabiblia?book=LEV&chapter=18" class="text-amber-300 underline hover:text-amber-200">Kpł 18</a> (BCC)</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-understood" class="mt-1 accent-amber-500" />
          <span>Zrozumiałem przesłanie o świętości małżeństwa i rodziny</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-apply" class="mt-1 accent-amber-500" />
          <span>Wprowadzam w życie w tę niedzielę</span>
        </label>
      </div>

      <div>
        <label for="kc-input-learned" class="block text-xs font-semibold text-amber-300 uppercase tracking-wider mb-2">Czego nauczyłem się dzisiaj?</label>
        <textarea id="kc-input-learned" rows="3" placeholder="Zapisz swoją refleksję z Kpł 18 (zapisuje się lokalnie w Twojej przeglądarce)..." class="w-full rounded-xl bg-zinc-900/80 border border-brand-line p-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"></textarea>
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
          <span class="text-xs font-mono uppercase tracking-widest text-brand-gold font-bold block mb-2">JUTRO — 28 GRUDNIA 2026 R. (PONIEDZIAŁEK)</span>
          <h3 class="text-xl font-bold text-white font-display mb-2">DZIEŃ ${NEXT_DAY} — „BĄDŹCIE ŚWIĘCI” I MIŁOŚĆ BLIŹNIEGO W CODZIENNOŚCI (KPŁ 19:1–37)</h3>
          <p class="text-sm text-zinc-300 font-serif leading-relaxed">Jutro w poniedziałek otworzymy dziewiętnasty rozdział Księgi Kapłańskiej — jedno z najsłynniejszych miejsc Tory: „Bądźcie święci, gdyż Ja, PAN, wasz Bóg, jestem święty” oraz wezwanie, które Jezus wskazał jako drugie największe przykazanie: „kochaj twojego bliźniego jak siebie samego” (Kpł 19:2, 18; BCC).</p>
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
  <script src="/js/cc-course-theme.js?v=20261225_orange3" defer></script>
  <script src="/js/cc-daily-course-share.js?v=20261203_svg3" defer></script>

  <script>
    // ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 18:1–30 BCC) ──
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
        if (fb) fb.textContent = score === QUIZ_DATA.length ? 'Doskonała znajomość 18. rozdziału Księgi Kapłańskiej!' : 'Dobra robota! Warto jeszcze raz przejrzeć zaznaczone wersety.';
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
          const u = new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Trzecia Księga Mojżeszowa, rozdział 18, werset 5. Biblia Christian Culture.");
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
        opis: 'Kurs Codzienny Pisma Świętego — Dzień 88 (27 grudnia 2026). Trzecia Księga Mojżeszowa 18:1–30 (BCC): Świętość małżeństwa, ochrona rodziny i dzieci pośród zwyczajów Egiptu i Kanaanu oraz odnowienie w Jezusie Mesjaszu (Ga 3:12–13; Ef 5:25–27; Hbr 13:4).',
        tagi: ['lekcja 88', 'świętość małżeństwa', 'rodzina', 'kpł 18', 'kpł 18:5', 'ef 5:25', 'hbr 13:4', '1 kor 6:19', 'księga kapłańska', 'bcc'],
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
