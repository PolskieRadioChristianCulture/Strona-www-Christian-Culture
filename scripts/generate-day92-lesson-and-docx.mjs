#!/usr/bin/env node
/**
 * Generator Dnia 92 Kursu Codziennego „Z Biblią za Pan Brat” (31 grudnia 2026 r., Czwartek)
 * TRZECIA KSIĘGA MOJŻESZOWA (KSIĘGA KAPŁAŃSKA) — Rozdział 22 (Kpł 22:1–33, Biblia Christian Culture BCC)
 *
 * Generuje komplet materiałów według Wytycznych GPT (12 obowiązkowych sekcji, 45 pkt egzegetycznych,
 * chrystocentryzm, studium porównawcze, 20 pytań quizu z odpowiedziami, decyzja, modlitwa, 7 zadań)
 * oraz Standardu Antigravity (pakiet 5 wersji rozważań, DOCX na Google Drive, Pulpit i do kolejki,
 * paczka bufora kolejka-publikacji/kurs-codzienny/2026-12-31/ oraz 4 ścieżki Clean URLs).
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
const DAY_NUM = 92;
const PREV_DAY = 91;
const NEXT_DAY = 93;
const DATE_STR = '2026-12-31';
const DATE_FORMATTED = '31 GRUDNIA 2026 R. (CZWARTEK)';
const DATE_SHORT_UPPER = '31 GRUDNIA 2026 • CZWARTEK';
const BOOK = 'TRZECIA KSIĘGA MOJŻESZOWA';
const BOOK_SUB = 'Księga Kapłańska';
const READING = 'Kpł 22:1–33';
const TITLE = 'ŚWIĘTE DARY I OFIARY BEZ SKAZY PRZED PANEM';
const SUBTITLE =
  'Cześć dla świętych darów Izraela, czystość domu kapłańskiego, wymóg ofiary bez skazy, czułość Stwórcy wobec młodego i matki oraz Baranek Boży bez skazy, Jezus Mesjasz (Kpł 22:1–33; 1 P 1:18–19; Hbr 9:14; Rz 12:1)';
const MEMORY_REF = 'Trzecia Księga Mojżeszowa 22:21 (BCC)';
const MEMORY_VERSE_QUOTE =
  'Jeśli ktoś składa PANU ofiarę pokoju, wypełniając ślub albo jako dobrowolny dar, z bydła albo z trzody, będzie bez skazy, aby została przyjęta; żadnej skazy w niej nie będzie.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'W ostatnim dniu roku 2026 dwudziesty drugi rozdział Trzeciej Księgi Mojżeszowej (Księgi Kapłańskiej) zamyka bezpośrednią naukę o świętości kapłanów i ołtarza przejmującym pytaniem skierowanym do każdego z nas: czy przynosimy Bogu i ludziom to, co najcenniejsze i bez skazy, czy jedynie resztki? Najpierw Bóg strzeże czci „świętych darów” (w. 1–16): kapłan w stanie nieczystości nie może ich dotykać, dopóki nie obmyje się wodą i nie zajdzie słońce (w. 6–7), a wspólnota stołu obejmuje również domowników kapłana i powracającą wdowę bez potomstwa (w. 11–13). Następnie Tora mówi wprost o samym darze ofiarnym całego ludu (w. 17–25): żadne zwierzę ślepe, złamane, okaleczone czy zepsute nie może stanąć na ołtarzu PANA — Bóg nie przyjmuje „odpadków” ofiarowanych z pogardy (por. Ml 1:7–14)! Pośrodku przepisów o ofiarach rozbrzmiewa niezwykła czułość Stwórcy wobec życia: nowo narodzone cielę, jagnię lub koźlę ma pozostać siedem dni przy swojej matce, a matki i młodego nie wolno zabijać tego samego dnia (w. 27–28). Cały rozdział zamyka radosna „ofiara dziękczynna” (w. 29–30) i wyznanie: „Nie bezcześćcie Mojego świętego imienia; będę uświęcony pośród synów Izraela. Ja jestem PAN, który was uświęcam, który wyprowadziłem was z ziemi Egiptu, aby być waszym Bogiem” (Kpł 22:32–33, BCC). A w Nowym Testamencie wszystkie te cienie prowadzą na Golgotę: zostaliśmy wykupieni „drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy” (1 P 1:19, BCC), który ofiarował samego siebie nieskalanego Bogu (Hbr 9:14), abyśmy u progu nowego roku oddali nasze ciała jako „ofiarę żywą, świętą, miłą Bogu” (Rz 12:1, BCC)!';

const IMG_FILENAME = 'kc_day_92_swiete_dary_bez_skazy_kpl_22.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2026) — Biblia Christian Culture (Kpł 22:1–33)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const bccLev22 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bcc/chapters/LEV/022.json'), 'utf8'));
if (!bccLev22.verses || bccLev22.verses.length !== 33) {
  throw new Error(`Nieoczekiwana liczba wersetów w data/bcc/chapters/LEV/022.json: ${bccLev22.verses?.length}`);
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const renderPericopeVerses = (start, end) =>
  bccLev22.verses
    .filter((v) => v.number >= start && v.number <= end)
    .map((v) => `            <p class="mb-2"><span class="verse-num">${v.number}</span>${escapeHtml(v.text.trim())}</p>`)
    .join('\n');

// ── WERSJA 1 (TTS): ZERO CYFR, ZERO ZNAKÓW MARKDOWNOWYCH ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Dziewięćdziesiąty Drugi

Czy zastanawiałeś się kiedyś, kończąc stary rok i stając u progu nowego, czy przynosisz Bogu to, co masz najcenniejsze i bez skazy, czy może próbujesz oddać Mu jedynie resztki swojego czasu, sił i wdzięczności?

Zatrzymaj się na chwilę w ten czwartkowy poranek, trzydziestego pierwszego grudnia dwa tysiące dwudziestego szóstego roku. To ostatni dzień roku i dziewięćdziesiąty drugi dzień naszego codziennego studium Pisma Świętego. Wczoraj w dwudziestym pierwszym rozdziale Trzeciej Księgi Mojżeszowej widzieliśmy świętość powołania kapłanów oraz niezwykłą łaskę stołu dla sług ze skazą cielesną. Dziś otwieramy rozdział dwudziesty drugi, który przenosi nas ze służby samego kapłana na świętość darów składanych na ołtarzu Pana. Tato, dziękujemy Ci za cały mijający rok Twojej wierności i za Jezusa Mesjasza — naszego Baranka bez skazy i bez zmazy, który przez własną krew otworzył nam dostęp do Twojej obecności!

Rozważmy dwudziesty drugi rozdział Księgi Kapłańskiej w trzech głębokich obrazach. Po pierwsze, w wersetach od pierwszego do szesnastego Bóg uczy głębokiego szacunku dla świętych darów Izraela. Kapłan obciążony nieczystością nie mógł lekkomyślnie przystępować do tego, co lud poświęcił Bogu, dopóki nie obmył ciała wodą i nie zaszło słońce. Jednocześnie Pan zadbał o bliskość domu: ze świętego chleba mogli jeść domownicy kapłana, a nawet owdowiała albo opuszczona córka bez potomstwa, gdy wracała pod dach swojego ojca! Bóg strzeże świętości ołtarza, a zarazem otacza opieką bezbronnych.

Po drugie, w wersetach od siedemnastego do dwudziestego piątego Pan kieruje słowo do całego Izraela oraz do przybyszów: każda ofiara całopalna, ślub i dobrowolny dar mają być bez skazy! Nie wolno przynosić przed oblicze Króla stworzeń ślepych, złamanych, okaleczonych czy poranionych. Dlaczego? Ponieważ dar złożony Bogu mówi prawdę o naszym sercu! Jeśli oddajemy Stwórcy coś wybrakowanego, jakby było Mu wszystko jedno, mówimy w duchu, że Boży stół jest godny pogardy. Ale prawdziwa cześć oddaje Bogu to, co czyste, całe i najlepsze!

Po trzecie, w wersetach od dwudziestego szóstego do trzydziestego trzeciego jaśnieją czułość Boga oraz radość ofiary dziękczynnej. Nowo narodzone cielę, jagnię lub koźlę miało zostać przez siedem dni przy swojej matce, a matki i młodego nie wolno było zabijać tego samego dnia — Stwórca szanuje więź życia nawet w świecie zwierząt! Zaraz po tym Tora wzywa do ofiary dziękczynnej zjadanej w radosnej wspólnocie tego samego dnia, kończąc pieczęcią zbawienia: Ja jestem Pan, który was uświęcam i wyprowadziłem was z ziemi Egiptu, aby być waszym Bogiem! W Nowym Przymierzu wszystko to prowadzi nas wprost pod krzyż Jezusa: zostaliśmy wykupieni nie zniszczalnym srebrem ani złotem, lecz drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Jeśli ktoś składa PANU ofiarę pokoju, wypełniając ślub albo jako dobrowolny dar, z bydła albo z trzody, będzie bez skazy, aby została przyjęta; żadnej skazy w niej nie będzie.” (Trzecia Księga Mojżeszowa, rozdział dwudziesty drugi, werset dwudziesty pierwszy, Biblia Christian Culture)

Zadanie Taktyczne:
Przeczytaj dziś cały dwudziesty drugi rozdział Trzeciej Księgi Mojżeszowej oraz pierwszy rozdział Pierwszego Listu Piotra od wersetu osiemnastego do dwudziestego pierwszego w przekładzie Biblia Christian Culture. Zanim wybije północ i zakończy się ten rok, zatrzymaj się na piętnaście minut wdzięczności i oddaj komuś w swoim otoczeniu coś naprawdę cennego ze swojego czasu, uwagi albo pomocy — nie z resztek, lecz z tego, co masz najlepszego!

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Święty PANIE, Boże nasz i Ojcze w Jezusie Mesjaszu! Dziękujemy Ci za dwudziesty drugi rozdział Trzeciej Księgi Mojżeszowej i za każdy dzień mijającego roku, w którym prowadziłeś nas Twoją łaską z ziemi niewoli ku wolności dzieci Bożych. Przepraszamy Cię za wszystkie chwile, gdy przynosiliśmy Ci resztki naszego dnia, pośpiech bez uwagi i modlitwę bez serca. Panie Jezu, Baranku Boga bez skazy i bez zmazy, który wydałeś samego siebie za nas Bogu na woń przyjemną, oczyść nasze sumienie Twoją krwią, abyśmy w nadchodzącym roku złożyli nasze ciała i decyzje jako ofiarę żywą, świętą i miłą Tobie. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Wzrastaj w czystej wierze i wdzięczności przez sześćdziesiąt sześć miesięcy formacji w biblijnej akademii. Pamiętaj dziś, że nasza służba nigdy nie spłaca długu za zbawienie, lecz jest radosną ofiarą dziękczynną za doskonały dar Baranka Bożego!

Błogosławieństwo:
Niech pokój Jezusa Mesjasza, wdzięczność za mijający rok oraz światło nowego początku w łasce Ojca wypełnią Ciebie i cały Twój dom w ten czwartek, trzydziestego pierwszego grudnia. Błogosławionego dnia i szczęśliwego wejścia w nowy rok z Bogiem! Podaj dalej.`;

if (/\d/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera cyfry!');
}
if (/[*_#`]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera znaki Markdown!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 92 (31 grudnia 2026 r., Czwartek)
📖 Trzecia Księga Mojżeszowa (Kpł 22:1–33, BCC): Święte Dary i Ofiary Bez Skazy Przed PANEM

Czy u progu ostatniego dnia roku przynosisz Bogu i ludziom to, co masz najlepsze i bez skazy, czy tylko resztki czasu i uwagi?

W 92. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) czytamy 22. rozdział Księgi Kapłańskiej w przekładzie Biblia Christian Culture (Kpł 22:1–33: https://polskieradio.cc/biblia-christian-culture/3-mojzeszowa/22/tekst). Odkryj 3 filary tej lekcji:
1️⃣ Cześć dla świętych darów i troska o dom (Kpł 22:1–16): Kapłan nieczysty nie może dotykać darów PANA aż do obmycia i zachodu słońca (w. 6–7), lecz w domu kapłana chleb ten karmi także powracającą wdowę bez potomstwa (w. 13). Bóg chroni zarazem świętość ołtarza i bezpieczeństwo słabszych!
2️⃣ Ofiary bez skazy przed Królem (Kpł 22:17–25): „Nie składajcie niczego, co ma skazę, gdyż nie zostanie przyjęte za was” (Kpł 22:20, BCC). Bóg odrzuca duchową bylejakość (por. Ml 1:7–14), bo każda starotestamentowa ofiara była zapowiedzią nieskazitelnego Mesjasza!
3️⃣ Czułość Stwórcy, ofiara dziękczynna i Baranek bez skazy (Kpł 22:26–33 → NT): Siedem dni młodego przy matce (w. 27–28) oraz radosna ofiara dziękczynna (w. 29–30) prowadzą do wyznania: „Ja jestem PAN, który was uświęcam, który wyprowadziłem was z ziemi Egiptu” (w. 32–33). W Nowym Testamencie zostaliśmy wykupieni „drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy” (1 P 1:19, BCC; Hbr 9:14)!

Jezus mówi dziś do Ciebie (BCC):
• „Jeśli ktoś składa PANU ofiarę pokoju, wypełniając ślub albo jako dobrowolny dar, z bydła albo z trzody, będzie bez skazy, aby została przyjęta; żadnej skazy w niej nie będzie.” (Kpł 22:21, BCC)
• „wiedząc, że nie rzeczami zniszczalnymi, srebrem albo złotem, zostaliście wykupieni... lecz drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy.” (1 P 1:18–19, BCC)

Zadanie Taktyczne:
• Czytaj: Kpł 22:1–33 (BCC) oraz 1 P 1:18–21; J 1:29; Hbr 9:13–14; Hbr 10:10–14; Ef 5:2; Rz 12:1–2; Ps 50:14, 23.
• Wierz: To nie nasza bezgrzeszność kupuje przyjęcie u Boga — zostaliśmy wykupieni i uświęceni przez doskonałą ofiarę Jezusa, Baranka bez skazy!
• Działaj: Na zakończenie roku 2026 złóż Bogu „ofiarę dziękczynienia” (Ps 50:23) i okaż komuś konkretną pomoc lub uważną obecność z tego, co masz najlepszego — nie z resztek!

Studiuj pełny tekst BCC, 12 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-92

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 92 (Kpł 22:21 BCC / 1 P 1:19): Wykupieni drogocenną krwią Baranka bez skazy! Zakończ rok ofiarą dziękczynienia i oddaj Bogu to, co najlepsze: polskieradio.cc/akademia/kurscodzienny/dzien-92`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi uroczysty poranek na dziedzińcu Przybytku na pustyni Synaj: biały, nieskazitelny baranek bez skazy w złotym świetle poranka obok ołtarza z brązu i złotych naczyń ze świętymi darami (Kpł 22:21, 29, 32). Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 92: ŚWIĘTE DARY I OFIARY BEZ SKAZY PRZED PANEM (KPŁ 22:1–33)”.

[INTRO: SYLWESTER PRZED OŁTARZEM WDZIĘCZNOŚCI]
Noemi: Błogosławionego czwartku, trzydziestego pierwszego grudnia! Witamy Was serdecznie w studiu Christian Culture TV w ostatnim dniu 2026 roku i w dziewięćdziesiątym drugim dniu naszej podróży „Z Biblią za Pan Brat”. Wczoraj w dwudziestym pierwszym rozdziale Księgi Kapłańskiej mówiliśmy o świętości samych kapłanów i czułej trosce o słabszych przy Bożym stole. Dziś otwieramy rozdział dwudziesty drugi w przekładzie Biblia Christian Culture — o szacunku dla świętych darów i o ofiarach bez skazy!
Sara: Witaj Noemi, witamy Was drodzy widzowie! Jakże poruszający to fragment na zakończenie roku! Kpł 22 zadaje nam proste, ale przenikliwe pytanie: czy przynosimy Bogu to, co najlepsze, czy resztki? Bóg przypomina najpierw o czystości przy świętych darach (w. 1–16), a potem kieruje słowo do całego ludu: „Nie składajcie niczego, co ma skazę, gdyż nie zostanie przyjęte za was” (Kpł 22:20, BCC)!

[ANALIZA PROBLEMOWA: OD ŚWIĘTYCH DARÓW DO CZUŁOŚCI STWÓRCY]
Noemi: Zobaczmy trzy obrazy z Kpł 22! W wersetach 1–16 kapłani mają strzec się przed bezczeszczeniem świętych darów (w. 2, 9): w nieczystości muszą się obmyć wodą i poczekać do zachodu słońca (w. 6–7). Ale zobaczcie tę rodzinną troskę w wersecie 13: jeśli córka kapłana zostanie wdową albo odprawioną bez dzieci i wróci do domu ojca, „może jeść z chleba swojego ojca” (BCC)! Świętość nigdy nie oznacza bezduszności!
Sara: W wersetach 17–25 czytamy o ofiarach bez skazy (*tamim*): zwierzęta ślepe, złamane, okaleczone czy zepsute nie mogą trafić na ołtarz PANA (w. 20–24). A potem w wersetach 26–33 pojawia się niezwykła czułość: nowo narodzone cielę, jagnię czy koźlę ma przez siedem dni pozostać przy matce, a matki i młodego nie wolno zabić jednego dnia (w. 27–28)! Całość wieńczy radosna „ofiara dziękczynna” (w. 29–30) i słowa: „Ja jestem PAN, który was uświęcam, który wyprowadziłem was z ziemi Egiptu” (w. 32–33, BCC)!

[SŁOWO ROZKAZU: BARANEK BEZ SKAZY I OFIARA ŻYWA]
Noemi: Dlaczego Stary Testament z tak wielkim naciskiem mówił o baranku bez skazy? Bo każda z tych ofiar zapowiadała Jedynego, który nie miał żadnego grzechu! Kiedy Jan Chrzciciel zobaczył Jezusa, zawołał: „Oto Baranek Boga, Ten, który usuwa grzech świata!” (J 1:29, BCC). A apostoł Piotr przypomina nam, że zostaliśmy wykupieni „drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy” (1 P 1:19, BCC)!
Sara: List do Hebrajczyków dodaje, że „krew Mesjasza, który przez Ducha wiecznego ofiarował samego siebie nieskalanego Bogu, oczyści nasze sumienie od martwych dzieł, by służyć Bogu żywemu” (Hbr 9:14, BCC)! Skoro On oddał za nas wszystko, co najdoskonalsze, to w odpowiedzi Paweł zachęca nas w Rz 12:1 (BCC), abyśmy oddali nasze ciała „jako ofiarę żywą, świętą, miłą Bogu — waszą rozumną służbę”!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jakie trzy kroki podejmiemy w ten ostatni dzień roku, 31 grudnia?
• Czytaj: Kpł 22:1–33 (BCC) oraz 1 P 1:18–21, J 1:29, Hbr 9:13–14, Hbr 10:10–14 i Rz 12:1–2.
• Wierz: Nasze przyjęcie przed Bogiem opiera się wyłącznie na doskonałej ofierze Jezusa — Baranka bez skazy!
• Działaj: Podziękuj Bogu za cały rok 2026 i podaruj dziś komuś uważny czas, rozmowę albo realną pomoc z tego, co masz najlepsze — nie z resztek!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się wspólnie! Święty PANIE, Boże nasz i Ojcze! Dziękujemy Ci za dwudziesty drugi rozdział Księgi Kapłańskiej i za cały mijający rok Twojej wierności i cierpliwości nad nami. Wybacz nam chwile, gdy dawaliśmy Ci powierzchowną uwagę i resztki naszego dnia, a cześć dla Twojego świętego imienia spychaliśmy na margines!
Noemi: Panie Jezu, Baranku Boga bez skazy i bez zmazy, który wydałeś samego siebie za nas na woń przyjemną! Oczyść nasze sumienia Twoją krwią i przyjmij u progu nowego roku nasze serca, czas i służbę jako radosną ofiarę dziękczynienia. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech pokój i wdzięczność w Chrystusie towarzyszą Wam w ten sylwestrowy dzień oraz przez cały nadchodzący nowy rok!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro, w Nowy Rok, 1 stycznia i w dziewięćdziesiątym trzecim dniu naszego kursu, otworzymy dwudziesty trzeci rozdział Księgi Kapłańskiej — o wyznaczonych czasach PANA, szabacie i świętych zgromadzeniach w Kpł 23:1–44 (BCC)!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: ŚWIĘTE DARY I OFIARY BEZ SKAZY PRZED PANEM (KPŁ 22:1–33, BCC) — OD CZEŚCI DLA STOŁU BOGA DO BARANKA BEZ SKAZY
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 31 grudnia 2026 r.

Dwudziesty drugi rozdział Trzeciej Księgi Mojżeszowej (Kpł 22:1–33, Biblia Christian Culture) stanowi bezpośrednie dopełnienie przepisów o świętości kapłaństwa (Kpł 21) i zamyka sekcję poświęconą czystości ołtarza w sercu Kodeksu Świętości. Jeśli rozdział 21 skupiał się na osobie sługi przy ołtarzu, to rozdział 22 kieruje uwagę na świętość samych „świętych darów” (*kodaszim*, H6944) oraz wymóg doskonałości ofiar składanych przez cały Izrael.

1. Ochrona świętych darów i troska o dom kapłański (Kpł 22:1–16)
> „Będą strzec Mojego nakazu i nie poniosą za to grzechu, i nie umrą przez to, jeśli to zbezczeszczą. Ja jestem PAN, który ich uświęcam.” — Trzecia Księga Mojżeszowa 22:9 (BCC)

Kapłani zostali wezwani, aby w stanie nieczystości rytualnej (*tuma*, H2932) trzymać się z dala (*nazar*, H5144) od świętych darów Izraela i nie bezcześcić (*chalal*, H2490) świętego imienia PANA (w. 2–3). Oczyszczenie wymagało obmycia ciała wodą i odczekania do zachodu słońca (*taher*, H2891; w. 6–7). Jednocześnie Tora wyznacza granice wspólnoty stołu: „obcy” (*zar*, H2114) nie może spożywać świętego daru (w. 10), lecz domownicy kapłana oraz owdowiała lub odprawiona bezdzietna córka powracająca do domu ojca zachowują pełne prawo do chleba domu (w. 11–13).

2. Ofiary bez skazy (*tamim*) i odrzucenie bylejakości (Kpł 22:17–25)
> „Jeśli ktoś składa PANU ofiarę pokoju, wypełniając ślub albo jako dobrowolny dar, z bydła albo z trzody, będzie bez skazy, aby została przyjęta; żadnej skazy w niej nie będzie.” — Trzecia Księga Mojżeszowa 22:21 (BCC)

Zarówno Izraelita, jak i przybysz składający ofiarę na całopalenie lub ofiarę pokoju (*zewach szelamim*) mieli przynieść dar *tamim* (H8549 — bez skazy, cały, nieskazitelny), aby został przyjęty (*leracon*, H7522; w. 18–21). Katalog wykluczonych wad (*mum*, H3971; w. 22–25) — od ślepoty i złamań po choroby skóry i okaleczenia — koresponduje z późniejszym proroctwem Malachiasza (Ml 1:7–14, BCC), który piętnował składanie Bogu tego, co wybrakowane i wzgardzone.

3. Czułość wobec stworzenia, ofiara dziękczynna i wypełnienie w Mesjaszu (Kpł 22:26–33 → NT)
> „Nie bezcześćcie Mojego świętego imienia; będę uświęcony pośród synów Izraela. Ja jestem PAN, który was uświęcam, który wyprowadziłem was z ziemi Egiptu, aby być waszym Bogiem. Ja jestem PAN.” — Trzecia Księga Mojżeszowa 22:32–33 (BCC)

Na uwagę zasługuje etyczny wymiar wersetów 27–28: nowo narodzone cielę, jagnię lub koźlę miało pozostać siedem dni przy swojej matce, a zabicie matki i młodego jednego dnia było zakazane (por. Wj 22:29; Pwt 22:6–7). Rozdział kończy wezwanie do ofiary dziękczynnej (*zewach toda*, H8426; w. 29–30) oraz przypomnienie wyjścia z Egiptu jako fundamentu uświęcenia (w. 31–33). W Nowym Testamencie cała typologia ofiary bez skazy znajduje pełnię w Jezusie Mesjaszu — „Baranku Boga, Tym, który usuwa grzech świata” (J 1:29, BCC), którego „drogocenną krwią, jak baranka bez skazy i bez zmazy” zostaliśmy wykupieni (1 P 1:18–19, BCC; Hbr 9:14; 10:10–14) i wezwani do oddania własnego życia jako żywej, świętej ofiary Bogu (Rz 12:1–2, BCC).

📌 PODSUMOWANIE REDAKCYJNE CCN:
Trzecia Księga Mojżeszowa 22:1–33 (BCC) uczy czci dla świętości Boga, odrzucenia duchowej bylejakości oraz wdzięczności zakorzenionej w odkupieniu przez Baranka bez skazy, Jezusa Mesjasza.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/biblia-christian-culture`;

// ── QUIZ: 20 PYTAŃ Z KPŁ 22:1–33 (100% ZGODNE Z BCC, ZRÓŻNICOWANE ODPOWIEDZI) ──
const quizItems = [
  {
    q: '1. Ile wersetów zawiera 22. rozdział Trzeciej Księgi Mojżeszowej (Księgi Kapłańskiej)?',
    a: ['24 wersety', '27 wersetów', '33 wersety', '40 wersetów'],
    c: 2,
    note: 'Kpł 22:1–33 liczy dokładnie 33 wersety podzielone na cztery perykopy: święte dary (1–9), kto może je jeść (10–16), ofiary bez skazy (17–25) oraz młode zwierzę i ofiara dziękczynna (26–33).',
  },
  {
    q: '2. Od czego mieli trzymać się z dala Aaron i jego synowie w stanie nieczystości według Kpł 22:2–3 (BCC)?',
    a: [
      'Od świętych darów synów Izraela, aby nie bezcześcić świętego imienia PANA',
      'Od pracy przy budowie murów Jerozolimy',
      'Od głoszenia Tory starszym z pokolenia Judy',
      'Od zbierania manny każdego siódmego dnia',
    ],
    c: 0,
    note: 'Kpł 22:2–3 (BCC) wzywa kapłanów, by w nieczystości nie zbliżali się do świętych darów uświęcanych PANU.',
  },
  {
    q: '3. Jakie źródła nieczystości wykluczające czasowo ze spożywania świętych darów wymienia Kpł 22:4–5 (BCC)?',
    a: [
      'Wyłącznie daleką podróż morską i post przez trzy dni',
      'Trąd, wyciek, dotknięcie nieczystego przez zmarłego, wyjście nasienia oraz dotknięcie pełzającego zwierzęcia lub człowieka nieczystego',
      'Jedynie spożycie chleba bez soli o poranku',
      'Wyłącznie rozmowę z podróżnym z innego miasta',
    ],
    c: 1,
    note: 'Kpł 22:4–5 (BCC) wymienia konkretne stany rytualnej nieczystości wymagające oczyszczenia przed przystąpieniem do świętych darów.',
  },
  {
    q: '4. Co musiał uczynić kapłan po kontakcie z nieczystością, zanim znów mógł jeść święte dary według Kpł 22:6–7 (BCC)?',
    a: [
      'Opuścić obóz na czterdzieści dni i złożyć siedem byków',
      'Zapłacić dziesięcinę srebra do skarbca namiotu',
      'Złożyć przysięgę przed starszymi na szczycie góry',
      'Obmyć swoje ciało wodą i zaczekać, aż zajdzie słońce, gdy stanie się czysty',
    ],
    c: 3,
    note: 'Kpł 22:6–7 (BCC): „chyba że obmyje swoje ciało wodą. Gdy zajdzie słońce, będzie czysty, a potem może jeść święte dary, gdyż to jest jego chleb.”',
  },
  {
    q: '5. Czego kapłanowi nie wolno było jeść według Kpł 22:8 (BCC)?',
    a: [
      'Padliny ani rozszarpanego zwierzęcia, aby nie uczynić się przez nie nieczystym',
      'Chleba przaśnego i gorzkich ziół w czasie Paschy',
      'Świeżych fig i winogron z winnicy',
      'Mięsa z baranka złożonego w ofierze dziękczynnej',
    ],
    c: 0,
    note: 'Kpł 22:8 (BCC) przypomina zakaz jedzenia padliny i zwierzęcia rozszarpanego przez drapieżnika (por. Wj 22:30).',
  },
  {
    q: '6. Jak brzmi pieczęć ostrzeżenia i obietnicy z Kpł 22:9 (BCC)?',
    a: [
      '„Niech każdy wybiera sam, co jest słuszne w jego oczach”',
      '„Będą strzec Mojego nakazu i nie poniosą za to grzechu... Ja jestem PAN, który ich uświęcam”',
      '„Tylko starsi rodu mają obowiązek strzec ołtarza”',
      '„Służba przy darach trwa jedynie przez pierwszy rok wędrówki”',
    ],
    c: 1,
    note: 'Kpł 22:9 (BCC) łączy wierne strzeżenie Bożego nakazu (*miszmeret*) z przypomnieniem: „Ja jestem PAN, który ich uświęcam”.',
  },
  {
    q: '7. Kto NIE mógł jeść ze świętych darów według Kpł 22:10 (BCC)?',
    a: [
      'Sam arcykapłan po zakończeniu służby wieczornej',
      'Synowie Aarona mieszkający w obozie',
      'Żaden obcy, przybysz u kapłana ani najemnik',
      'Niemowlęta karmione mlekiem matki',
    ],
    c: 2,
    note: 'Kpł 22:10 (BCC): „Żaden obcy nie będzie jadł świętego daru; przybysz u kapłana i najemnik nie będą jedli świętego daru.”',
  },
  {
    q: '8. Kto spośród domowników kapłana mógł jeść z jego chleba według Kpł 22:11 (BCC)?',
    a: [
      'Wyłącznie jego sąsiedzi z innego pokolenia podczas święta',
      'Jedynie kupcy przybywający z karawaną',
      'Każdy przechodzień zatrzymujący się przy bramie obozu',
      'Osoba nabyta przez kapłana za pieniądze oraz urodzeni w jego domu',
    ],
    c: 3,
    note: 'Kpł 22:11 (BCC) włącza w utrzymanie stołu tych, którzy trwale należeli do domu kapłana.',
  },
  {
    q: '9. W jakiej sytuacji córka kapłana powracająca do domu ojca mogła znów jeść z jego chleba według Kpł 22:12–13 (BCC)?',
    a: [
      'Gdy została wdową albo odprawioną, bez potomstwa, i wróciła do domu swojego ojca jak w swojej młodości',
      'Gdy wyszła za mąż za zamożnego przybysza spoza Izraela',
      'Gdy zamieszkała w oddalonym mieście handlowym nad morzem',
      'Nigdy — po ślubie na zawsze traciła prawo powrotu do domu ojca',
    ],
    c: 0,
    note: 'Kpł 22:12–13 (BCC) pokazuje niezwykłą opiekę Bożą nad bezdzietną wdową lub opuszczoną córką powracającą pod opiekę ojca.',
  },
  {
    q: '10. Jakie zadośćuczynienie nakazuje Kpł 22:14 (BCC) człowiekowi, który nieświadomie zjadł święty dar?',
    a: [
      'Musi oddać połowę swojego majątku w srebrze',
      'Odda kapłanowi święty dar i doda do niego piątą część',
      'Zostaje wygnany na siedem lat poza ziemię Izraela',
      'Nie musi niczego zwracać ani naprawiać',
    ],
    c: 1,
    note: 'Kpł 22:14 (BCC): „Jeśli ktoś nieświadomie zje święty dar, doda do niego piątą część i odda kapłanowi święty dar.”',
  },
  {
    q: '11. Do kogo kieruje PAN przepisy o ofiarach bez skazy w Kpł 22:18 (BCC)?',
    a: [
      'Wyłącznie do pokolenia Lewiego',
      'Jedynie do królów narodów sąsiednich',
      'Do Aarona, jego synów i wszystkich synów Izraela — każdego z domu Izraela i spośród przybyszów w Izraelu',
      'Tylko do najstarszych budowniczych przybytku',
    ],
    c: 2,
    note: 'Kpł 22:18 (BCC) obejmuje zarówno synów Izraela, jak i przybyszów składających dobrowolne dary lub śluby PANU.',
  },
  {
    q: '12. Jakie musi być zwierzę składane na całopalenie lub ofiarę pokoju według Kpł 22:19–21 (BCC)?',
    a: [
      'Dowolne zwierzę wybrane spośród najsłabszych w stadzie',
      'Wyłącznie ptak złapany na pustyni o północy',
      'Zwierzę starsze niż dwadzieścia lat po chorobie',
      'Bez skazy (tamim) — żadnej skazy w nim nie będzie, aby zostało przyjęte',
    ],
    c: 3,
    note: 'Kpł 22:20–21 (BCC): „Nie składajcie niczego, co ma skazę, gdyż nie zostanie przyjęte za was... będzie bez skazy, aby została przyjęta.”',
  },
  {
    q: '13. Jakich zwierząt z wadami zabrania składać na ołtarzu PANA werset Kpł 22:22 (BCC)?',
    a: [
      'Ślepego, złamanego, okaleczonego, z wrzodem, ze świerzbem albo z liszajem',
      'Białego baranka z czystego stada pasterzy',
      'Młodego koziołka po ukończeniu ósmego dnia życia',
      'Dorodnego cielca bez żadnej wady cielesnej',
    ],
    c: 0,
    note: 'Kpł 22:22 (BCC) wymienia wyraźnie sześć wad wykluczających ofiarę na ołtarzu PANA.',
  },
  {
    q: '14. Co Kpł 22:23 (BCC) mówi o byku lub owcy z nadmiernie długą albo zbyt krótką kończyną?',
    a: [
      'Muszą zostać natychmiast spalone jako ofiara za grzech całego narodu',
      'Można je złożyć jako dobrowolny dar, ale jako ślub nie zostaną przyjęte',
      'Są jedyną ofiarą wymaganą w Dniu Przebłagania',
      'Wolno je składać wyłącznie na ołtarzach innych narodów',
    ],
    c: 1,
    note: 'Kpł 22:23 (BCC) odróżnia dobrowolny dar od uroczystego ślubu wymagającego pełnej doskonałości (*tamim*).',
  },
  {
    q: '15. Czy wolno było składać zepsute zwierzęta ze skazą otrzymane „z ręki cudzoziemca” według Kpł 22:25 (BCC)?',
    a: [
      'Tak, jeśli cudzoziemiec pochodził z dalekiego kraju',
      'Tak, w każdy pierwszy dzień nowego miesiąca',
      'Nie — „gdyż ich zepsucie jest w nich, skaza jest w nich; nie zostaną przyjęte za was”',
      'Tak, pod warunkiem złożenia dodatkowego kadzidła',
    ],
    c: 2,
    note: 'Kpł 22:25 (BCC) uczy, że Boży standard ołtarza jest niezmienny bez względu na to, skąd pochodzi dar.',
  },
  {
    q: '16. Ile dni nowo narodzone cielę, jagnię albo koźlę musiało pozostać przy swojej matce według Kpł 22:27 (BCC)?',
    a: [
      'Jeden dzień od chwili narodzin',
      'Trzy dni przed wschodem słońca',
      'Czterdzieści dni w oddzielnej zagrodzie',
      'Siedem dni przy swojej matce — dopiero od ósmego dnia i dalej mogło zostać przyjęte jako ofiara',
    ],
    c: 3,
    note: 'Kpł 22:27 (BCC): „będzie siedem dni przy swojej matce, a od ósmego dnia i dalej zostanie przyjęte jako ofiara, ofiara ogniowa dla PANA.”',
  },
  {
    q: '17. Czego zabrania krótki, niezwykle poruszający przepis z Kpł 22:28 (BCC)?',
    a: [
      'Zabijania krowy ani owcy razem z jej młodym tego samego dnia',
      'Picie mleka koziego w okresie żniw',
      'Prowadzenia trzody przez dolinę przed zmierzchem',
      'Strzyżenia owiec w porze wiosennej',
    ],
    c: 0,
    note: 'Kpł 22:28 (BCC): „Krowy ani owcy nie zabijajcie jej i jej młodego tego samego dnia” — znak troski Stwórcy o życie.',
  },
  {
    q: '18. Jak należało postąpić z mięsem ofiary dziękczynnej według Kpł 22:29–30 (BCC)?',
    a: [
      'Przechować je w dzbanach aż do ósmego dnia',
      'Zjeść tego samego dnia i nie zostawiać z niego nic do rana',
      'Oddać w całości kupcom przy bramie obozu',
      'Zakopać poza granicami pustyni Synaj',
    ],
    c: 1,
    note: 'Kpł 22:30 (BCC) podkreśla radość bieżącej wspólnoty i zaufanie Bogu każdego dnia: „Zjedzona zostanie tego samego dnia; nic z niej nie zostawiajcie do rana.”',
  },
  {
    q: '19. Jakie wielkie wydarzenie z historii zbawienia przywołuje Kpł 22:32–33 (BCC) na zakończenie rozdziału?',
    a: [
      'Budowę wieży w dolinie Szinear',
      'Zbudowanie świątyni przez Salomona w Jerozolimie',
      'Wyprowadzenie Izraela z ziemi Egiptu, aby PAN był ich Bogiem i uświęcał swój lud',
      'Powrót z wygnania za panowania króla Cyrusa',
    ],
    c: 2,
    note: 'Kpł 22:32–33 (BCC): „Ja jestem PAN, który was uświęcam, który wyprowadziłem was z ziemi Egiptu, aby być waszym Bogiem.”',
  },
  {
    q: '20. Kto według 1 P 1:18–19 i Hbr 9:14 (BCC) jest doskonałą ofiarą bez skazy, która wykupiła nas i oczyszcza nasze sumienie?',
    a: [
      'Każdy pielgrzym składający srebro i złoto w świątyni',
      'Ziemski arcykapłan przynoszący krew kozłów każdego roku',
      'Człowiek próbujący sam zapracować na własną doskonałość',
      'Jezus Mesjasz — Baranek bez skazy i bez zmazy, który przez Ducha wiecznego ofiarował samego siebie nieskalanego Bogu',
    ],
    c: 3,
    note: '1 P 1:19 (BCC) i Hbr 9:14 (BCC) wskazują na drogocenną krew Jezusa Mesjasza jako jedyną doskonałą ofiarę bez skazy.',
  },
];

// ── PEŁNA LEKCJA TEKSTOWA (DOCX + ARCHIWUM TXT — 12 OBOWIĄZKOWYCH SEKCJI, 45 PKT EGZEGEZY) ──
const lessonDocxText = `Z BIBLIĄ ZA PAN BRAT — DZIEŃ ${DAY_NUM} (${DATE_FORMATTED})
${BOOK} (${BOOK_SUB}): ${READING} — ${TITLE}
Werset pamięciowy: ${MEMORY_VERSE}

ZANIM OTWORZYSZ BIBLIĘ — PODRÓŻ PRZEZ 66 KSIĄG PISMA ŚWIĘTEGO
Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie 66 ksiąg Pisma Świętego — rozdział po rozdziale, dzień po dniu. Dziś jest Dzień ${DAY_NUM} (${DATE_FORMATTED}): w ostatnim dniu roku 2026 otwieramy dwudziesty drugi rozdział Trzeciej Księgi Mojżeszowej (${READING}, Biblia Christian Culture). W dwudziestym pierwszym rozdziale widzieliśmy powagę służby kapłanów i łaskę stołu dla sług ze skazą cielesną. Dziś Bóg kieruje naszą uwagę na świętość samych darów składanych na Jego ołtarzu: uczy szacunku dla tego, co poświęcone PANU, strzeże domu kapłańskiego, odrzuca wybrakowane ofiary jako wyraz pogardy dla Stwórcy, objawia czułość wobec nowo narodzonych stworzeń i wzywa do radosnej ofiary dziękczynnej. Całość prowadzi prosto do Jezusa Mesjasza — Baranka Bożego bez skazy i bez zmazy (1 P 1:19; J 1:29; Hbr 9:14, BCC)!

TEKST PISMA ŚWIĘTEGO — ${READING} (BIBLIA CHRISTIAN CULTURE — BCC)
${bccLev22.verses.map((v) => `${v.number} ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (KPŁ 22:1–33)
• H5144 — נָזַר (nazar): trzymać się z dala / oddzielić w czci — ostrożność kapłanów w nieczystości wobec darów PANA (Kpł 22:2).
• H6944 / H6942 — קֹדֶשׁ / קָדַשׁ (kodesz / kadasz): święte dary / uświęcać — rzeczy poświęcone Bogu oraz Bóg jako Ten, który uświęca lud (Kpł 22:2–4, 6–7, 9–16, 32).
• H2490 — חָלַל (chalal): zbezcześcić / pospolitować — traktowanie Bożego imienia i świętych darów bez należytej czci (Kpł 22:2, 9, 15, 32).
• H2932 / H2930 — טֻמְאָה / טָמֵא (tuma / tame): nieczystość / stać się nieczystym — rytualne oddalenie wymagające obmycia (Kpł 22:3–6, 8).
• H2891 — טָהֵר (taher): stać się czystym — przywrócenie do służby i stołu po obmyciu wodą i zachodzie słońca (Kpł 22:4, 7).
• H4931 — מִשְׁמֶרֶת (miszmeret): powierzony nakaz / święta straż — odpowiedzialność sług strzegących Bożego słowa (Kpł 22:9).
• H2114 — זָר (zar): obcy — osoba spoza domu kapłańskiego niemająca prawa do daru ołtarza (Kpł 22:10, 12–13).
• H8641 — תְּרוּמָה (teruma): dar ofiarny / dar wzniesiony — wydzielona część ofiar oddana PANU i utrzymaniu służby (Kpł 22:12, 15).
• H8549 — תָּמִים (tamim): bez skazy / cały, doskonały — warunek przyjęcia ofiary zapowiadający bezgrzesznego Mesjasza (Kpł 22:19, 21).
• H3971 — מוּם (mum): skaza / wada — brak wyłączający zwierzę z ołtarza jako znaku doskonałości (Kpł 22:20, 21, 25).
• H7522 / H7521 — רָצוֹן (racon): przyjęcie / upodobanie Boże — cel prawdziwej ofiary składanej ze szczerego serca (Kpł 22:19–21, 23, 25, 27, 29).
• H8426 — תּוֹדָה (toda): ofiara dziękczynna / wyznanie chwały — radosne świętowanie Bożego ratunku (Kpł 22:29).

ANALIZA EGZEGETYCZNA & FORMACJA TEOLOGICZNA (5 CZĘŚCI, 45 PUNKTÓW)

CZĘŚĆ I. ŚWIĘTE DARY I CZYSTOŚĆ KAPŁANÓW PRZED OBLICZEM PANA (KPŁ 22:1–9)
1. Kpł 22:1–2: „Powiedz Aaronowi i jego synom, aby trzymali się z dala od świętych darów synów Izraela i nie bezcześcili Mojego świętego imienia, które oni uświęcają dla Mnie. Ja jestem PAN” — nawet rzeczy ofiarowane przez lud należą najpierw do Boga, dlatego kapłani są jedynie ich szafarzami, nie właścicielami!
2. Kpł 22:2: Czasownik nazar (H5144, „trzymać się z dala”) wskazuje na święty dystans pełen bojaźni Bożej: kto nie jest gotowy duchowo i rytualnie, nie dotyka darów lekkomyślnie (por. 1 Kor 11:27–29).
3. Kpł 22:3: „każdy mężczyzna z waszego potomstwa, który zbliży się do świętych darów... a jego nieczystość jest na nim, ta osoba zostanie odcięta sprzed Mojego oblicza” — rutyna przy ołtarzu nie daje nikomu immunitetu; bliskość służby nie zwalnia z posłuszeństwa!
4. Kpł 22:4–5: Lista przyczyn nieczystości (trąd, wyciek, kontakt ze zmarłym, nasienie, dotknięcie pełzającego stworzenia lub osoby nieczystej) obejmowała naturalne sytuacje życia w obozie, ale przypominała o granicy między sferą przemijania a sferą Świętego Boga.
5. Kpł 22:6: „osoba, która tego dotknie, będzie nieczysta do wieczora i nie będzie jadła świętych darów, chyba że obmyje swoje ciało wodą” — obmycie wodą uczyło, że powrót do świętych rzeczy dokonuje się przez oczyszczenie ustanowione przez Boga, nie przez ludzkie przyzwyczajenie.
6. Kpł 22:7: „Gdy zajdzie słońce, będzie czysty, a potem może jeść święte dary, gdyż to jest jego chleb” — Bóg nie zamyka grzesznika ani słabego człowieka na zawsze w nieczystości; zachód słońca przynosił odnowienie i powrót do stołu!
7. Kpł 22:8: „Padliny ani rozszarpanego zwierzęcia nie będzie jadł, aby się przez nie nie uczynić nieczystym. Ja jestem PAN” — kapłan miał strzec nawet codziennego pożywienia, bo cały jego styl życia należał do Boga żywego (por. Wj 22:30).
8. Kpł 22:9: „Będą strzec Mojego nakazu (miszmeret, H4931) i nie poniosą za to grzechu... Ja jestem PAN, który ich uświęcam” — wierność Bożemu słowu chroni przed sądem, a źródłem wszelkiej świętości pozostaje sam PAN.
9. Kpł 22:1–9: Dla wierzących Nowego Przymierza jest to wezwanie do szczerego rachunku sumienia przed przystąpieniem do Słowa, modlitwy i Wieczerzy Pańskiej.
10. Kpł 22:7: Obraz oczyszczenia wodą i nowego poranka po zachodzie słońca zapowiada odkupienie przez Słowo i obmycie sumienia krwią Chrystusa (Ef 5:26; Hbr 10:22).

CZĘŚĆ II. KTO MOŻE JEŚĆ ŚWIĘTE DARY I TROSKA O DOM KAPŁANA (KPŁ 22:10–16)
11. Kpł 22:10: „Żaden obcy (zar, H2114) nie będzie jadł świętego daru; przybysz u kapłana i najemnik nie będą jedli świętego daru” — dary ołtarza nie były zwykłą zapłatą handlową za dniówkę najemnika ani towarem dla przypadkowych gości.
12. Kpł 22:11: „Jeśli kapłan nabędzie osobę za pieniądze, ona może jeść z niego; urodzeni w jego domu mogą jeść z jego chleba” — ten, kto stał się częścią domu kapłana, dzielił stół domu! W Chrystusie „zostaliście kupieni za cenę” Jego krwi (1 Kor 6:20) i jako domownicy Boga mamy dostęp do chleba łaski!
13. Kpł 22:12: „Córka kapłana, jeśli wyjdzie za obcego mężczyznę, nie będzie jadła z daru ofiarnego świętych darów” — poprzez małżeństwo wchodziła pod opiekę i utrzymanie rodu męża.
14. Kpł 22:13: „Jeśli córka kapłana będzie wdową albo odprawioną, bez potomstwa, i wróci do domu swojego ojca jak w swojej młodości, może jeść z chleba swojego ojca” — oto niezwykła czułość Tory! Kobieta osamotniona i pozbawiona wsparcia miała zawsze otwarte drzwi i chleb w domu swojego ojca!
15. Kpł 22:13: W Bożej wspólnocie świętość nigdy nie służy za wymówkę do porzucenia wdów czy opuszczonych dzieci — dom ojca pozostaje bezpiecznym schronieniem w godzinie straty (por. Łk 15:20–24; 1 Tm 5:3–8).
16. Kpł 22:14: „Jeśli ktoś nieświadomie zje święty dar, doda do niego piątą część i odda kapłanowi święty dar” — nawet nieumyślne naruszenie tego, co poświęcone Bogu, uczyło rzetelności i naprawiania szkody (por. Kpł 5:16).
17. Kpł 22:15–16: „Nie zbezczeszczą świętych darów synów Izraela... i nie obciążą ich winą wymagającą ofiary za przewinienie... gdyż Ja jestem PAN, który je uświęcam” — pasterze i słudzy mają pilnować, by przez swoją niedbałość nie wciągać całego ludu w poczucie chaosu i grzechu.
18. Kpł 22:10–16: Świętość ołtarza łączy odpowiedzialność zarządcy z głęboką gościnnością dla domowników wiary.
19. Kpł 22:11–13: Prawdziwe bezpieczeństwo duszy płynie z przynależności do domu Ojca Niebieskiego przez wiarę w Jezusa Mesjasza!

CZĘŚĆ III. OFIARY BEZ SKAZY I ODRZUCENIE DUCHOWEJ BYLEJAKOŚCI (KPŁ 22:17–25)
20. Kpł 22:17–19: „Każdy mężczyzna z domu Izraela i spośród przybyszów w Izraelu, który składa swoją ofiarę... aby została przyjęta za was: bez skazy (tamim, H8549), samiec z bydła, z owiec albo z kóz” — Bóg otwiera ołtarz także dla przybysza z innych narodów, stawiając przed wszystkimi ten sam wysoki standard szacunku!
21. Kpł 22:20: „Nie składajcie niczego, co ma skazę (mum, H3971), gdyż nie zostanie przyjęte za was” — Bóg jasno mówi, że nie każda forma religijności jest Mu miła; ofiara bez czci dla Majestatycznego Króla nie przynosi błogosławieństwa.
22. Kpł 22:21: Werset pamięciowy: „Jeśli ktoś składa PANU ofiarę pokoju, wypełniając ślub albo jako dobrowolny dar, z bydła albo z trzody, będzie bez skazy, aby została przyjęta; żadnej skazy w niej nie będzie” — zarówno obietnice złożone Bogu w trudnej chwili, jak i dobrowolna wdzięczność zasługują na to, co najlepsze!
23. Kpł 22:22: „Ślepego, złamanego, okaleczonego, z wrzodem, ze świerzbem albo z liszajem — nie składajcie tych PANU” — dlaczego ludzie próbowali oddawać zwierzęta chore? Bo chcieli zachować zdrowe stado dla siebie, a Bogu dać to, czego i tak żal nie było stracić!
24. Kpł 22:22: Prorok Malachiasz po wiekach zdemaskował tę samą obłudę: „Przynosicie ślepe na ofiarę: Nie ma zła?... Przynieś to, proszę, swojemu namiestnikowi... Przeklęty oszust, który ma w swoim stadzie samca, a ślubuje i składa ofiarę zepsutą Panu; bo Ja jestem wielkim Królem” (Ml 1:8, 14, BCC)!
25. Kpł 22:23: „Byka albo owcę z nadmiernie długą albo zbyt krótką kończyną możesz złożyć jako dobrowolny dar, ale jako ślub nie zostanie przyjęte” — Bóg rozróżnia dobrowolny odruch hojności od uroczystego ślubu, gdzie zobowiązanie wobec Stwórcy wymaga nieskazitelności.
26. Kpł 22:24: „Zwierzęcia ze zmiażdżonymi, zgniecionymi, oderwanymi albo wyciętymi jądrami nie składajcie PANU; w waszej ziemi tego nie czyńcie” — Tora chroni integralność stworzenia i zakazuje okrutnego okaleczania zwierząt (por. Kpł 21:20).
27. Kpł 22:25: „Z ręki cudzoziemca nie składajcie chleba waszego Boga z żadnej z tych rzeczy, gdyż ich zepsucie jest w nich, skaza jest w nich” — nawet dar kupiony lub ofiarowany z zewnątrz nie może być pretekstem do obniżenia czci na ołtarzu PANA!
28. Kpł 22:17–25: W ostatnim dniu roku zapytaj swoje serce: czy Bóg otrzymuje ode mnie pierwszą godzinę, pierwszą uwagę i szczere oddanie, czy zmęczone okruchy na końcu dnia?
29. Kpł 22:19–21: Wymóg „bez skazy” (tamim) był pedagogiem prowadzącym lud do zrozumienia, że człowiek nigdy nie uzbiera dość doskonałych darów — potrzebuje Baranka Bożego bez skazy!

CZĘŚĆ IV. CZUŁOŚĆ STWÓRCY WOBEC MŁODEGO I RADOŚĆ OFIARY DZIĘKCZYNNEJ (KPŁ 22:26–33)
30. Kpł 22:26–27: „Gdy urodzi się cielec, jagnię albo koźlę, będzie siedem dni przy swojej matce, a od ósmego dnia i dalej zostanie przyjęte jako ofiara” — Stwórca szanuje pierwszy tydzień życia i naturalną więź młodego zwierzęcia z matką, wpisując rytm siódmego i ósmego dnia (por. Kpł 12:3; Wj 22:29) w kalendarz łaski!
31. Kpł 22:28: „Krowy ani owcy nie zabijajcie jej i jej młodego tego samego dnia” — prawo Boże przeciwstawia się bezdusznej chciwości i okrucieństwu; Ten, kto stworzył świat, widzi cierpienie nawet najcichszych stworzeń (por. Pwt 22:6–7; Prz 12:10).
32. Kpł 22:29: „Gdy składacie PANU ofiarę dziękczynną (zewach toda, H8426), składajcie ją tak, aby została przyjęta za was” — wdzięczność Bogu nie jest chaotycznym gestem na pokaz, ale świadomym oddaniem chwały Zbawicielowi (por. Ps 50:14, 23; Ps 116:17).
33. Kpł 22:30: „Zjedzona zostanie tego samego dnia; nic z niej nie zostawiajcie do rana. Ja jestem PAN” — uczta dziękczynienia jednoczyła rodzinę, ubogich i kapłanów tego samego dnia w radosnym zaufaniu, że Bóg zatroszczy się również o jutro!
34. Kpł 22:31: „Strzeżcie Moich przykazań i wypełniajcie je. Ja jestem PAN” — prawdziwe dziękczynienie wyraża się nie tylko w pieśni, lecz w wiernym posłuszeństwie na co dzień.
35. Kpł 22:32: „Nie bezcześćcie Mojego świętego imienia; będę uświęcony pośród synów Izraela. Ja jestem PAN, który was uświęcam” — imię Boga zostaje uwielbione wśród narodów wtedy, gdy Jego lud żyje w czystości, uczciwości i wdzięczności.
36. Kpł 22:33: „który wyprowadziłem was z ziemi Egiptu, aby być waszym Bogiem. Ja jestem PAN” — posłuszeństwo nigdy nie jest ceną za wyjście z niewoli; ono jest radosną odpowiedzią ludu, który Bóg już odkupił i uczynił swoim!
37. Kpł 22:26–33: Zakończenie roku w duchu wersetów 29–33 to spojrzenie wstecz na każdy ratunek Boży z wyznaniem: to PAN wyprowadził mnie z niewoli i prowadzi w nowy rok!

CZĘŚĆ V. CHRYSTOCENTRYZM — BARANEK BOŻY BEZ SKAZY I OFIARA ŻYWA (KPŁ 22 → NOWY TESTAMENT)
38. J 1:29; Wj 12:5: Każde zwierzę bez skazy (tamim) z Kpł 22:19–21 oraz baranek paschalny z Wj 12:5 wskazywały na jednego Zbawiciela, o którym Jan Chrzciciel zawołał: „Oto Baranek Boga, Ten, który usuwa grzech świata!” (J 1:29, BCC).
39. 1 P 1:18–20: Apostoł Piotr wprost cytuje język Księgi Kapłańskiej 22: „wiedząc, że nie rzeczami zniszczalnymi, srebrem albo złotem, zostaliście wykupieni z waszego próżnego postępowania przekazanego przez ojców, lecz drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy, przewidzianego przed założeniem świata, a objawionego w czasach ostatecznych ze względu na was” (BCC)!
40. Hbr 9:13–14: W przeciwieństwie do dawnych ofiar oczyszczających jedynie zewnętrznie, „o ileż bardziej krew Mesjasza, który przez Ducha wiecznego ofiarował samego siebie nieskalanego Bogu, oczyści nasze sumienie od martwych dzieł, by służyć Bogu żywemu” (BCC)!
41. Hbr 10:10, 12, 14: Dawne ofiary ze zwierząt powtarzano bez końca, natomiast w Jezusie „jesteśmy uświęceni przez ofiarę ciała Jezusa Mesjasza raz na zawsze... Jedną bowiem ofiarą udoskonalił na zawsze uświęcanych” (BCC)!
42. Ef 5:2, 25–27: Miłość Jezusa stała się najdoskonalszym darem dla Boga i dla nas: „Mesjasz umiłował nas i wydał samego siebie za nas jako daninę i ofiarę Bogu na woń przyjemną” (Ef 5:2, BCC), aby postawić przed sobą zgromadzenie „święte i bez skazy” (Ef 5:27, BCC)!
43. 1 Kor 5:7; 1 Kor 10:16–17: „nasza Pascha bowiem została ofiarowana — Mesjasz” (1 Kor 5:7, BCC), a jedząc jeden chleb przy stole Pana, stajemy się jedną wspólnotą Jego ciała i krwi, oczyszczoną ze starego zakwasu obłudy!
44. Rz 12:1–2: W odpowiedzi na doskonałą ofiarę Jezusa nie składamy już zwierząt na ołtarzu z brązu — Paweł woła: „Zachęcam was więc, bracia, przez miłosierdzie Boga, abyście oddali swoje ciała jako ofiarę żywą, świętą, miłą Bogu — waszą rozumną służbę” (BCC)!
45. Hbr 13:15; Ps 50:23: Na przełomie starego i nowego roku nasza codzienna ofiara dziękczynienia (zewach toda) staje się owocem warg wyznających imię Jezusa oraz gotowością do czynienia dobra i dzielenia się z potrzebującymi!

JEZUS W CENTRUM — 6 WGLĄDÓW CHRYSTOCENTRYCZNYCH
1. Jezus Chrystus — Baranek Boga Bez Skazy i Bez Zmazy (Kpł 22:19–21; 1 P 1:18–19; J 1:29, BCC): „zostaliście wykupieni... drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy.”
2. Jezus Chrystus — Nieskalana Ofiara Oczyszczająca Sumienie (Kpł 22:6–7, 20; Hbr 9:14, BCC): „krew Mesjasza, który przez Ducha wiecznego ofiarował samego siebie nieskalanego Bogu, oczyści nasze sumienie od martwych dzieł, by służyć Bogu żywemu.”
3. Jezus Chrystus — Jednorazowe Uświęcenie na Zawsze (Kpł 22:9, 32; Hbr 10:10, 14, BCC): „W tej woli jesteśmy uświęceni przez ofiarę ciała Jezusa Mesjasza raz na zawsze. Jedną bowiem ofiarą udoskonalił na zawsze uświęcanych.”
4. Jezus Chrystus — Dar Miłości na Woń Przyjemną Bogu (Kpł 22:21, 29; Ef 5:2, 27, BCC): „Mesjasz umiłował nas i wydał samego siebie za nas jako daninę i ofiarę Bogu na woń przyjemną.”
5. Jezus Chrystus — Wybawiciel Wyprowadzający z Niewoli Grzechu (Kpł 22:33; 1 Kor 5:7, BCC): „nasza Pascha bowiem została ofiarowana — Mesjasz.”
6. Jezus Chrystus — Pan, Któremu Składamy Żywą Ofiarę Dziękczynienia (Kpł 22:29–30; Rz 12:1–2, BCC): „oddali swoje ciała jako ofiarę żywą, świętą, miłą Bogu — waszą rozumną służbę.”

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 22:1–3 → Kpł 10:1–3; 1 Kor 11:27–29 (Cześć dla świętych darów): Dlaczego bliskość służby nie chroni przed odpowiedzialnością, gdy ktoś lekceważy świętość stołu Bożego?
• Kpł 22:6–7 → Ef 5:26; Hbr 10:22 (Obmycie wodą i zachód słońca): W jaki sposób rytualne obmycie wodą zapowiada oczyszczenie serca i sumienia przez Słowo i krew Jezusa?
• Kpł 22:8 → Wj 22:30; Dz 15:20 (Czystość życia sługi): Dlaczego Bóg wyznaczał sługom ołtarza granice nawet w codziennym pożywieniu?
• Kpł 22:11–13 → Łk 15:20–24; 1 Tm 5:3–8 (Bezpieczny dom Ojca dla wdowy i domowników): Jak troska o bezdzietną wdowę powracającą do domu ojca odbija serce Boga wobec samotnych i osłabionych?
• Kpł 22:14 → Kpł 5:16; Łk 19:8 (Naprawienie szkody z piątą częścią): Dlaczego nawet nieświadomy błąd w rzeczach poświęconych Bogu wzywał do uczciwego zadośćuczynienia?
• Kpł 22:17–21 → Wj 12:5; Pwt 15:21; Pwt 17:1 (Ofiara bez skazy tamim): Dlaczego w całej Torze powraca bezwzględny wymóg składania Bogu ofiary wolnej od skazy?
• Kpł 22:22–25 → Ml 1:7–8, 13–14 (Ostrzeżenie przed pogardą dla ołtarza): Jak prorok Malachiasz demaskuje próbę oddawania Bogu tego, co chore, ślepe i zepsute?
• Kpł 22:27–28 → Wj 22:29; Pwt 22:6–7 (Siedem dni przy matce i szacunek dla życia): Co prawo o młodym przy matce mówi o wrażliwości Stwórcy wobec stworzenia?
• Kpł 22:29–30 → Ps 50:14, 23; Ps 116:17 (Ofiara dziękczynienia toda): Dlaczego Bóg przyjmuje dziękczynienie połączone z posłuszeństwem i dzieleniem się tego samego dnia?
• Kpł 22:19–21 → J 1:29; 1 P 1:18–20 (Baranek Boży bez skazy): W jaki sposób cała symbolika ofiar bez skazy znajduje swoje wypełnienie w Jezusie Mesjaszu?
• Kpł 22:20–21 → Hbr 9:13–14; Hbr 10:10–14 (Sumienie oczyszczone raz na zawsze): Czym różni się jednorazowa ofiara nieskalanego Mesjasza od powtarzanych ofiar ze zwierząt?
• Kpł 22:32–33 → Rz 12:1–2; Ef 5:2 (Wolność z Egiptu i żywa ofiara): Dlaczego uświęcenie wypływa z wdzięczności za już dokonane wybawienie?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Przestaję traktować modlitwę, Słowo i czas dla Boga jak resztki po wszystkim innym — wielki Król zasługuje na to, co najlepsze i bez skazy (Kpł 22:20–21; Ml 1:14).
• 2. Moja akceptacja u Ojca nie opiera się na mojej doskonałości, lecz na drogocennej krwi Jezusa Mesjasza, Baranka bez skazy i bez zmazy (1 P 1:19).
• 3. Gdy czuję się duchowo ubrudzony lub zmęczony, nie ukrywam się w cynizmie — przychodzę do obmycia w słowie i krwi Jezusa, oczekując nowego poranka łaski (Kpł 22:6–7; Hbr 10:22).
• 4. Świętość wiary wyraża się także w trosce o słabszych, wdowy, samotnych domowników i całe Boże stworzenie (Kpł 22:13, 27–28).
• 5. Jeśli w czymkolwiek nieświadomie skrzywdziłem drugiego człowieka lub zaniedbałem święte sprawy, mam odwagę naprawić szkodę z nawiązką (Kpł 22:14).
• 6. Prawdziwa wdzięczność za mijający rok 2026 nie czeka na „kiedyś” — dzieli się radością i chlebem z innymi jeszcze dzisiaj (Kpł 22:29–30).
• 7. Moje posłuszeństwo nie kupuje mi wyjścia z Egiptu — ono jest radosnym znakiem, że PAN już mnie wyzwolił i uświęca (Kpł 22:32–33).
• 8. Wchodzę w nowy rok z decyzją z Rz 12:1: oddaję Bogu moje ciało, decyzje i talenty jako ofiarę żywą, świętą i miłą Panu!

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Patrząc na mijający rok 2026, co oddawałeś Bogu na pierwszym miejscu, a w jakich obszarach dostawał od Ciebie jedynie „resztki” czasu, sił i uwagi (Kpł 22:20–22; Ml 1:8)?
2. Czy pamiętasz w chwilach zwątpienia, że Twoje sumienie zostało oczyszczone nie Twoim wysiłkiem, lecz krwią Jezusa Mesjasza — Baranka bez skazy i bez zmazy (1 P 1:19; Hbr 9:14)?
3. Czy traktujesz powierzone Ci służby, Słowo Boże i spotkania wiary z czcią, czy wkradła się w nie rutyna i pospolitość (Kpł 22:2, 9)?
4. Kto w Twojej rodzinie lub otoczeniu przypomina dziś powracającą wdowę lub osobę osamotnioną z Kpł 22:13, potrzebującą bezpiecznego miejsca przy stole?
5. Czy pamiętasz o naprawieniu szkody, jeśli nawet nieumyślnie kogoś zawiodłeś (Kpł 22:14)?
6. Co uczy Cię o sercu Stwórcy przepis z Kpł 22:27–28 o siedmiu dniach młodego przy matce i szacunku dla życia?
7. Za jakie trzy konkretne cuda lub wybawienia „z ziemi Egiptu” w roku 2026 chcesz złożyć Bogu dziś szczerą ofiarę dziękczynienia (Kpł 22:29, 33; Ps 50:23)?
8. Jak w praktyce będzie wyglądać Twoja „ofiara żywa, święta, miła Bogu” (Rz 12:1) w pierwszym tygodniu nowego roku?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 22:1–33 BCC)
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
Dwudziesty drugi rozdział Trzeciej Księgi Mojżeszowej stawia nas w ostatnim dniu roku przed dwiema wielkimi prawdami: Bogu należy się to, co czyste, pełne szacunku i bez skazy — a jednocześnie jedynym, kto może stanąć przed Nim jako doskonała ofiara bez zmazy, jest Jezus Mesjasz, Baranek Boży! On oddał za nas samego siebie, abyśmy uwolnieni z niewoli grzechu żyli w czystości, wdzięczności i trosce o słabszych.

Podejmij dziś osobistą decyzję, aby zakończyć rok ofiarą dziękczynienia i oddać Panu swoje najlepsze siły, serce i czas jako żywą, świętą ofiarę!

MOJA DECYZJA:
„PANIE, mój święty Boże i Ojcze! Dziękuję Ci za cały rok 2026 i za to, że wykupiłeś mnie drogocenną krwią Jezusa Mesjasza — Baranka bez skazy i bez zmazy! Przepraszam za każdą duchową bylejakość i dawanie Ci resztek mojego dnia. Dziś uroczyście oddaję Ci moje ciało, serce, czas i decyzje nadchodzącego roku jako ofiarę żywą, świętą i miłą Tobie!”

MODLITWA NA 31 GRUDNIA 2026 R.
Święty PANIE, Boże nasz i Ojcze w niebie! Dziękujemy Ci za dwudziesty drugi rozdział Trzeciej Księgi Mojżeszowej oraz za cały rok 2026 Twojej wierności, cierpliwości i ochrony nad nami i naszymi domami.
Przepraszamy Cię za chwile, gdy zbliżaliśmy się do świętych spraw z lekkomyślnością albo przynosiliśmy na ołtarz naszej codzienności zmęczone resztki zamiast szczerego oddania.
Panie Jezu Mesjaszu, Baranku Boga bez skazy i bez zmazy, który przez Ducha wiecznego ofiarowałeś samego siebie nieskalanego Bogu, oczyść nasze sumienia Twoją krwią i wprowadź nas w nowy rok pełnych wdzięczności, czystości serca i miłości wobec potrzebujących. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj uważnie wszystkie trzydzieści trzy wersety Kpł 22:1–33 w przekładzie Biblia Christian Culture i zapamiętaj werset Kpł 22:21: „Jeśli ktoś składa PANU ofiarę pokoju, wypełniając ślub albo jako dobrowolny dar, z bydła albo z trzody, będzie bez skazy, aby została przyjęta; żadnej skazy w niej nie będzie.”
[ ] 2. Przeczytaj 1 P 1:18–21, J 1:29 oraz Hbr 9:13–14 (BCC), dziękując Jezusowi za wykupienie Jego drogocenną krwią Baranka bez skazy.
[ ] 3. Przeczytaj Hbr 10:10–14, Ef 5:2 oraz Rz 12:1–2 (BCC), powierzając Bogu w modlitwie cały nadchodzący rok 2027.
[ ] 4. Spisz przed północą co najmniej pięć konkretnych powodów do dziękczynienia Bogu za mijający rok 2026 (Kpł 22:29; Ps 50:23).
[ ] 5. Podaruj dziś komuś (osobie starszej, samotnej lub potrzebującej w rodzinie) coś wartościowego z tego, co masz najlepsze — swój czas, rozmowę albo realną pomoc, nie resztki.
[ ] 6. Podziel się na WhatsAppie lub Tablicy LUMINA wersetem Kpł 22:21 lub 1 P 1:19 (BCC), życząc bliskim błogosławionego wejścia w nowy rok z Jezusem!
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 22 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.

JUTRO — 1 STYCZNIA 2027 R.
DZIEŃ 93 — WYZNACZONE CZASY PANA I ŚWIĘTE ZGROMADZENIA (KPŁ 23:1–44)
Jutro w Nowy Rok otworzymy dwudziesty trzeci rozdział Trzeciej Księgi Mojżeszowej, który ukazuje Boży kalendarz świąt i wyznaczonych czasów — od szabatu, Paschy i pierwocin aż po Pięćdziesiątnicę, Dzień Przebłagania i Święto Namiotów, wypełnione w Jezusie Mesjaszu (Kpł 23:1–44; 1 Kor 5:7; 1 Kor 15:20, BCC).
`;

console.log(`📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia ${DAY_NUM} (12 sekcji, 45 pkt)...`);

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
  try {
    fs.mkdirSync(dir, { recursive: true });
    const outPath = path.join(dir, docxFilename);
    fs.writeFileSync(outPath, docxBuffer);
    console.log(`✅ Zapisano DOCX: ${outPath} (${docxBuffer.length} bajtów)`);
  } catch (err) {
    console.warn(`⚠️ Pominięto zapis DOCX do ${dir}: ${err.message}`);
  }
}

fs.mkdirSync(path.join(REPO, 'scripts/content'), { recursive: true });
fs.writeFileSync(path.join(REPO, `scripts/content/pakiet-day${DAY_NUM}-5wersji.md`), pakiet5wersji, 'utf8');
fs.writeFileSync(path.join(REPO, `scripts/content/kc-day${DAY_NUM}-lesson.txt`), lessonDocxText, 'utf8');
console.log(`✅ Zapisano pakiet-day${DAY_NUM}-5wersji.md oraz kc-day${DAY_NUM}-lesson.txt`);

// ── GRAFIKA DNIA 92 ──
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

// ── BUDOWANIE STRONY HTML LEKCJI DNIA 92 (STANDARD DNIA 1 + BCC + 12 SEKCJI + 45 PKT) ──
console.log(`🌐 Generuję plik HTML lekcji Dnia ${DAY_NUM} (paczka kolejka-publikacji/${DATE_STR})...`);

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
  <meta property="og:image" content="https://polskieradio.cc/${IMG_REL_PATH}?v=20261231" />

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
          <span>Dzień ${NEXT_DAY} (Piątek) →</span>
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
          src="/${IMG_REL_PATH}?v=20261231"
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
              Dzień ${DAY_NUM} z 2009 • Trzecia Księga Mojżeszowa (Księga Kapłańska), rozdział 22 z 27 • Przekład: Biblia Christian Culture (BCC). Zanim zaczniesz analizę, przeczytaj w całości trzydzieści trzy wersety o świętych darach Izraela, trosce o dom kapłański, ofiarach bez skazy, siedmiu dniach młodego przy matce oraz radosnej ofierze dziękczynnej (Kpł 22:1–33).
            </p>
          </div>
          <div class="flex flex-wrap gap-2 shrink-0">
            <a href="/biblia-christian-culture/3-mojzeszowa/22/tekst/" class="px-4 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] text-white text-xs font-bold transition min-h-[44px] inline-flex items-center gap-2">
              <span>Czytaj Kpł 22 (BCC)</span>
              <i class="fa-solid fa-arrow-up-right-from-square"></i>
            </a>
            <a href="/mojabiblia?book=LEV&chapter=22" class="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 text-xs font-semibold transition min-h-[44px] inline-flex items-center gap-2">
              <i class="fa-solid fa-language"></i>
              <span>Porównaj w MojaBiblia</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- TEKST PISMA ŚWIĘTEGO (BCC 33/33) -->
    <section class="kc-card" id="tekst-pisma">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-brand-line">
        <div>
          <h2 class="text-xl sm:text-2xl font-display font-bold text-white">TEKST PISMA ŚWIĘTEGO</h2>
          <p class="text-xs text-amber-300/90 font-semibold">Biblia Christian Culture (BCC) • ${READING} (33/33 wersetów)</p>
        </div>
        <a href="/biblia-christian-culture/3-mojzeszowa/22/tekst/" class="text-xs text-amber-400 hover:text-amber-300 font-serif flex items-center gap-1.5 transition min-h-[44px]">
          <span>Otwórz pełny rozdział BCC</span>
          <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
        </a>
      </div>

      <div class="kc-prose-reading space-y-5">
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Święte dary i czystość (1–9)</h3>
${renderPericopeVerses(1, 9)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Kto może jeść święte dary (10–16)</h3>
${renderPericopeVerses(10, 16)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Ofiary bez skazy (17–25)</h3>
${renderPericopeVerses(17, 25)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Młode zwierzę i ofiara dziękczynna (26–33)</h3>
${renderPericopeVerses(26, 33)}
        </div>
      </div>

      <div class="mt-6 pt-4 border-t border-brand-line text-xs text-zinc-400">
        <h3 class="font-bold text-amber-300 mb-2">Klucze Językowe &amp; Kody Stronga (${READING})</h3>
        <p class="mb-3">Poniższe terminy hebrajskie tworzą osnowę teologiczną 22. rozdziału Księgi Kapłańskiej:</p>
        <div class="flex flex-wrap gap-1">
          <span class="strong-chip"><span class="strong-id">H5144</span> <span class="strong-orig">נָזַר (nazar)</span> — trzymać się z dala w czci wobec świętych darów (w. 2)</span>
          <span class="strong-chip"><span class="strong-id">H6944 / H6942</span> <span class="strong-orig">קֹדֶשׁ / קָדַשׁ (kodesz / kadasz)</span> — święte dary; PAN, który uświęca (w. 2–16, 32)</span>
          <span class="strong-chip"><span class="strong-id">H2490</span> <span class="strong-orig">חָלַל (chalal)</span> — zbezcześcić, sprowadzić świętość do pospolitości (w. 2, 9, 15, 32)</span>
          <span class="strong-chip"><span class="strong-id">H2932 / H2930</span> <span class="strong-orig">טֻמְאָה / טָמֵא (tuma / tame)</span> — nieczystość wymagająca obmycia (w. 3–6, 8)</span>
          <span class="strong-chip"><span class="strong-id">H2891</span> <span class="strong-orig">טָהֵר (taher)</span> — stać się czystym po obmyciu wodą i zachodzie słońca (w. 4, 7)</span>
          <span class="strong-chip"><span class="strong-id">H4931</span> <span class="strong-orig">מִשְׁמֶרֶת (miszmeret)</span> — powierzony nakaz i święta straż (w. 9)</span>
          <span class="strong-chip"><span class="strong-id">H2114</span> <span class="strong-orig">זָר (zar)</span> — obcy spoza domu kapłańskiego (w. 10, 12–13)</span>
          <span class="strong-chip"><span class="strong-id">H8641</span> <span class="strong-orig">תְּרוּמָה (teruma)</span> — dar ofiarny wzniesiony dla PANA (w. 12, 15)</span>
          <span class="strong-chip"><span class="strong-id">H8549</span> <span class="strong-orig">תָּמִים (tamim)</span> — bez skazy, całkowity i doskonały (w. 19, 21)</span>
          <span class="strong-chip"><span class="strong-id">H3971</span> <span class="strong-orig">מוּם (mum)</span> — skaza wykluczająca ofiarę z ołtarza (w. 20, 21, 25)</span>
          <span class="strong-chip"><span class="strong-id">H7522</span> <span class="strong-orig">רָצוֹן (racon)</span> — upodobanie i przyjęcie daru przez Boga (w. 19–21, 23, 25, 27, 29)</span>
          <span class="strong-chip"><span class="strong-id">H8426</span> <span class="strong-orig">תּוֹדָה (toda)</span> — ofiara dziękczynna i wyznanie wdzięczności (w. 29)</span>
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
          ŚWIĘTE DARY I CZYSTOŚĆ KAPŁANÓW PRZED OBLICZEM PANA (KPŁ 22:1–9)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>1. Kpł 22:1–2:</strong> „Powiedz Aaronowi i jego synom, aby trzymali się z dala od świętych darów synów Izraela i nie bezcześcili Mojego świętego imienia, które oni uświęcają dla Mnie” — dary ludu należą najpierw do Boga, dlatego kapłani są jedynie ich odpowiedzialnymi szafarzami.</p>
          <p><strong>2. Kpł 22:2:</strong> Czasownik <em>nazar</em> (H5144) uczy świętej ostrożności: nie wolno zbliżać się do tego, co poświęcone Bogu, w sposób rutynowy i niedbały (por. 1 Kor 11:27–29).</p>
          <p><strong>3. Kpł 22:3:</strong> „każdy mężczyzna z waszego potomstwa, który zbliży się do świętych darów... a jego nieczystość jest na nim, ta osoba zostanie odcięta sprzed Mojego oblicza” — bliskość służby nie zwalnia z posłuszeństwa!</p>
          <p><strong>4. Kpł 22:4–5:</strong> Lista nieczystości (trąd, wyciek, kontakt ze zmarłym, nasienie, pełzające zwierzęta) przypominała, że sługa przed Bogiem żywych potrzebuje wyraźnego oczyszczenia ze sfery rozkładu.</p>
          <p><strong>5. Kpł 22:6:</strong> „osoba, która tego dotknie, będzie nieczysta do wieczora i nie będzie jadła świętych darów, chyba że obmyje swoje ciało wodą” — powrót do stołu dokonuje się przez Boże oczyszczenie, nie przez przemilczenie sprawy.</p>
          <p><strong>6. Kpł 22:7:</strong> „Gdy zajdzie słońce, będzie czysty, a potem może jeść święte dary, gdyż to jest jego chleb” — Bóg wyznacza kres nieczystości; zachód słońca przynosił odnowienie i powrót do wspólnoty!</p>
          <p><strong>7. Kpł 22:8:</strong> „Padliny ani rozszarpanego zwierzęcia nie będzie jadł, aby się przez nie nie uczynić nieczystym” — cześć dla Boga obejmuje nawet codzienne wybory przy stole (por. Wj 22:30).</p>
          <p><strong>8. Kpł 22:9:</strong> „Będą strzec Mojego nakazu (<em>miszmeret</em>, H4931) i nie poniosą za to grzechu... Ja jestem PAN, który ich uświęcam” — wierność Słowu chroni przed upadkiem, a uświęcenie pochodzi od samego PANA.</p>
          <p><strong>9. Kpł 22:1–9:</strong> W Nowym Przymierzu werset ten zachęca każdego wierzącego do szczerej modlitwy i badania serca przed Słowem i Wieczerzą Pańską.</p>
          <p><strong>10. Kpł 22:7:</strong> Obraz obmycia wodą i nowego poranka po zachodzie słońca zapowiada odnowienie sumienia przez Słowo i krew Chrystusa (Ef 5:26; Hbr 10:22).</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
          KTO MOŻE JEŚĆ ŚWIĘTE DARY I TROSKA O DOM KAPŁANA (KPŁ 22:10–16)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>11. Kpł 22:10:</strong> „Żaden obcy (<em>zar</em>, H2114) nie będzie jadł świętego daru; przybysz u kapłana i najemnik nie będą jedli świętego daru” — dary ołtarza nie mogły służyć jako tania zapłata handlowa dla najemników.</p>
          <p><strong>12. Kpł 22:11:</strong> „Jeśli kapłan nabędzie osobę za pieniądze, ona może jeść z niego; urodzeni w jego domu mogą jeść z jego chleba” — domownicy jedzą chleb domu! W Chrystusie jesteśmy kupieni Jego krwią (1 Kor 6:20) i przyjęci do stołu Ojca!</p>
          <p><strong>13. Kpł 22:12:</strong> „Córka kapłana, jeśli wyjdzie za obcego mężczyznę, nie będzie jadła z daru ofiarnego świętych darów” — po ślubie wchodziła pod opiekę i utrzymanie rodu męża.</p>
          <p><strong>14. Kpł 22:13:</strong> „Jeśli córka kapłana będzie wdową albo odprawioną, bez potomstwa, i wróci do domu swojego ojca jak w swojej młodości, może jeść z chleba swojego ojca” — Bóg chroni osamotnioną kobietę i gwarantuje jej bezpieczny powrót do chleba domu ojca!</p>
          <p><strong>15. Kpł 22:13:</strong> Prawdziwa świętość nigdy nie zamyka drzwi przed wdową i opuszczonym człowiekiem — dom Ojca pozostaje schronieniem w godzinie bólu (por. Łk 15:20–24; 1 Tm 5:3–8).</p>
          <p><strong>16. Kpł 22:14:</strong> „Jeśli ktoś nieświadomie zje święty dar, doda do niego piątą część i odda kapłanowi święty dar” — nawet nieumyślne naruszenie wymagało uczciwego naprawienia szkody (por. Kpł 5:16).</p>
          <p><strong>17. Kpł 22:15–16:</strong> „Nie zbezczeszczą świętych darów synów Izraela... i nie obciążą ich winą wymagającą ofiary za przewinienie... gdyż Ja jestem PAN, który je uświęcam” — pasterze mają strzec czystości posługi, aby nie wciągać ludu w zamęt grzechu.</p>
          <p><strong>18. Kpł 22:10–16:</strong> Tora łączy tu niezwykłą dyscyplinę zarządczą z ciepłem rodzinnej odpowiedzialności za najsłabszych domowników.</p>
          <p><strong>19. Kpł 22:11–13:</strong> Najgłębsze bezpieczeństwo człowieka rodzi się z przynależności do domu Ojca Niebieskiego przez wiarę w Jezusa!</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
          OFIARY BEZ SKAZY I ODRZUCENIE DUCHOWEJ BYLEJAKOŚCI (KPŁ 22:17–25)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>20. Kpł 22:17–19:</strong> „Każdy mężczyzna z domu Izraela i spośród przybyszów w Izraelu... aby została przyjęta za was: bez skazy (<em>tamim</em>, H8549), samiec z bydła, z owiec albo z kóz” — przybysz ma równy przystęp do ołtarza i ten sam standard szacunku wobec Boga!</p>
          <p><strong>21. Kpł 22:20:</strong> „Nie składajcie niczego, co ma skazę (<em>mum</em>, H3971), gdyż nie zostanie przyjęte za was” — Bóg nie przyjmuje pozornych darów składanych bez szacunku dla Jego majestatu.</p>
          <p><strong>22. Kpł 22:21:</strong> Werset pamięciowy: „Jeśli ktoś składa PANU ofiarę pokoju, wypełniając ślub albo jako dobrowolny dar, z bydła albo z trzody, będzie bez skazy, aby została przyjęta; żadnej skazy w niej nie będzie” — zarówno obietnica, jak i dobrowolna wdzięczność zasługują na to, co najlepsze!</p>
          <p><strong>23. Kpł 22:22:</strong> „Ślepego, złamanego, okaleczonego, z wrzodem, ze świerzbem albo z liszajem — nie składajcie tych PANU” — Bóg zabrania chciwego odruch oddawania na ołtarz zwierząt, które w stadzie były bezużyteczne.</p>
          <p><strong>24. Kpł 22:22:</strong> Prorok Malachiasz zdemaskował to wprost: „Przynosicie ślepe na ofiarę: Nie ma zła?... Przeklęty oszust, który ma w swoim stadzie samca, a ślubuje i składa ofiarę zepsutą Panu; bo Ja jestem wielkim Królem” (Ml 1:8, 14, BCC)!</p>
          <p><strong>25. Kpł 22:23:</strong> „Byka albo owcę z nadmiernie długą albo zbyt krótką kończyną możesz złożyć jako dobrowolny dar, ale jako ślub nie zostanie przyjęte” — Bóg odróżnia dobrowolną hojność od uroczystego ślubu wymagającego nieskazitelnej pełni.</p>
          <p><strong>26. Kpł 22:24:</strong> „Zwierzęcia ze zmiażdżonymi, zgniecionymi, oderwanymi albo wyciętymi jądrami nie składajcie PANU; w waszej ziemi tego nie czyńcie” — Tora chroni integralność stworzenia i zakazuje okaleczania.</p>
          <p><strong>27. Kpł 22:25:</strong> „Z ręki cudzoziemca nie składajcie chleba waszego Boga z żadnej z tych rzeczy, gdyż ich zepsucie jest w nich, skaza jest w nich” — nawet dar z zewnątrz nie może obniżać standardu czci przed PANEM!</p>
          <p><strong>28. Kpł 22:17–25:</strong> U progu nowego roku warto uczciwie zapytać: czy Bóg otrzymuje ode mnie pierwszą uwagę i szczere serce, czy zmęczone resztki?</p>
          <p><strong>29. Kpł 22:19–21:</strong> Wymóg <em>tamim</em> („bez skazy”) uczył Izraela, że żaden człowiek nie ma w sobie dość doskonałości — wszyscy potrzebujemy Baranka Bożego bez skazy!</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
          CZUŁOŚĆ STWÓRCY WOBEC MŁODEGO I RADOŚĆ OFIARY DZIĘKCZYNNEJ (KPŁ 22:26–33)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>30. Kpł 22:26–27:</strong> „Gdy urodzi się cielec, jagnię albo koźlę, będzie siedem dni przy swojej matce, a od ósmego dnia i dalej zostanie przyjęte jako ofiara” — Stwórca szanuje pierwszy tydzień życia i więź nowo narodzonego zwierzęcia z matką (por. Wj 22:29).</p>
          <p><strong>31. Kpł 22:28:</strong> „Krowy ani owcy nie zabijajcie jej i jej młodego tego samego dnia” — prawo Boże przeciwstawia się okrucieństwu i bezduszności wobec stworzenia (por. Pwt 22:6–7; Prz 12:10).</p>
          <p><strong>32. Kpł 22:29:</strong> „Gdy składacie PANU ofiarę dziękczynną (<em>zewach toda</em>, H8426), składajcie ją tak, aby została przyjęta za was” — wdzięczność Bogu ma kształt świadomego wyznania Jego chwały (por. Ps 50:14, 23; Ps 116:17).</p>
          <p><strong>33. Kpł 22:30:</strong> „Zjedzona zostanie tego samego dnia; nic z niej nie zostawiajcie do rana. Ja jestem PAN” — wspólny posiłek dziękczynienia w jednym dniu uczył dzielenia się z bliźnimi i zaufania o jutro!</p>
          <p><strong>34. Kpł 22:31:</strong> „Strzeżcie Moich przykazań i wypełniajcie je. Ja jestem PAN” — prawdziwe dziękczynienie zawsze owocuje wiernym posłuszeństwem na co dzień.</p>
          <p><strong>35. Kpł 22:32:</strong> „Nie bezcześćcie Mojego świętego imienia; będę uświęcony pośród synów Izraela. Ja jestem PAN, który was uświęcam” — Boże imię świeci wśród narodów przez wierne i czyste życie ludu Bożego.</p>
          <p><strong>36. Kpł 22:33:</strong> „który wyprowadziłem was z ziemi Egiptu, aby być waszym Bogiem. Ja jestem PAN” — posłuszeństwo nie kupuje wybawienia; jest radosną odpowiedzią tych, których Bóg już uratował!</p>
          <p><strong>37. Kpł 22:26–33:</strong> W ostatnim dniu roku słowa te stają się hymnem pamięci: to PAN wyprowadził nas z niewoli i prowadzi w nowy rozdział życia!</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
          CHRYSTOCENTRYZM — BARANEK BOŻY BEZ SKAZY I OFIARA ŻYWA (KPŁ 22 → NOWY TESTAMENT)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>38. J 1:29; Wj 12:5:</strong> Każde zwierzę bez skazy (<em>tamim</em>) z Kpł 22 oraz baranek paschalny z Wj 12:5 wskazywały na Chrystusa: „Oto Baranek Boga, Ten, który usuwa grzech świata!” (J 1:29, BCC).</p>
          <p><strong>39. 1 P 1:18–20:</strong> „wiedząc, że nie rzeczami zniszczalnymi, srebrem albo złotem, zostaliście wykupieni z waszego próżnego postępowania przekazanego przez ojców, lecz drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy” (BCC) — Piotr bezpośrednio wyjaśnia sens Kpł 22!</p>
          <p><strong>40. Hbr 9:13–14:</strong> „o ileż bardziej krew Mesjasza, który przez Ducha wiecznego ofiarował samego siebie nieskalanego Bogu, oczyści nasze sumienie od martwych dzieł, by służyć Bogu żywemu” (BCC)!</p>
          <p><strong>41. Hbr 10:10, 12, 14:</strong> Zamiast niekończących się ofiar ołtarza „jesteśmy uświęceni przez ofiarę ciała Jezusa Mesjasza raz na zawsze... Jedną bowiem ofiarą udoskonalił na zawsze uświęcanych” (BCC)!</p>
          <p><strong>42. Ef 5:2, 25–27:</strong> „Mesjasz umiłował nas i wydał samego siebie za nas jako daninę i ofiarę Bogu na woń przyjemną” (Ef 5:2, BCC), aby oczyścić Kościół i postawić go „święty i bez skazy” (Ef 5:27, BCC)!</p>
          <p><strong>43. 1 Kor 5:7; 1 Kor 10:16–17:</strong> „nasza Pascha bowiem została ofiarowana — Mesjasz” (1 Kor 5:7, BCC), a uczestnictwo w jednym chlebie czyni nas jedną wspólnotą miłości przy stole Pana!</p>
          <p><strong>44. Rz 12:1–2:</strong> Skoro Baranek bez skazy oddał siebie za nas, „oddali swoje ciała jako ofiarę żywą, świętą, miłą Bogu — waszą rozumną służbę” (Rz 12:1, BCC) w odnowieniu umysłu!</p>
          <p><strong>45. Ps 50:23; Hbr 13:15:</strong> Na przełomie roku 2026 i 2027 składamy Bogu ofiarę dziękczynienia w uwielbieniu imienia Jezusa oraz w konkretnym dobru czynionym bliźnim!</p>
        </div>
      </article>
    </section>

    <!-- JEZUS W CENTRUM -->
    <section class="kc-card border-amber-500/25">
      <h2 class="text-2xl font-display font-bold text-amber-300 mb-4">Jezus w centrum — 6 wglądów chrystocentrycznych</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-zinc-200 leading-relaxed">
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">1. Baranek Boga bez skazy i bez zmazy (Kpł 22:19–21)</strong>
          „zostaliście wykupieni... drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy.” <span class="text-zinc-400">(1 P 1:18–19; J 1:29, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">2. Nieskalana ofiara oczyszczająca sumienie (Kpł 22:6–7, 20)</strong>
          „krew Mesjasza, który przez Ducha wiecznego ofiarował samego siebie nieskalanego Bogu, oczyści nasze sumienie od martwych dzieł, by służyć Bogu żywemu.” <span class="text-zinc-400">(Hbr 9:14, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">3. Jednorazowe uświęcenie na zawsze (Kpł 22:9, 32)</strong>
          „W tej woli jesteśmy uświęceni przez ofiarę ciała Jezusa Mesjasza raz na zawsze. Jedną bowiem ofiarą udoskonalił na zawsze uświęcanych.” <span class="text-zinc-400">(Hbr 10:10, 14, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">4. Dar miłości na woń przyjemną Bogu (Kpł 22:21, 29)</strong>
          „Mesjasz umiłował nas i wydał samego siebie za nas jako daninę i ofiarę Bogu na woń przyjemną.” <span class="text-zinc-400">(Ef 5:2, 27, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">5. Nasza Pascha i Wybawiciel z niewoli (Kpł 22:33)</strong>
          „Wyczyśćcie stary zakwas... nasza Pascha bowiem została ofiarowana — Mesjasz.” <span class="text-zinc-400">(1 Kor 5:7, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">6. Pan, któremu składamy żywą ofiarę dziękczynienia (Kpł 22:29–30)</strong>
          „Zachęcam was więc, bracia, przez miłosierdzie Boga, abyście oddali swoje ciała jako ofiarę żywą, świętą, miłą Bogu — waszą rozumną służbę.” <span class="text-zinc-400">(Rz 12:1, BCC)</span>
        </div>
      </div>
    </section>

    <!-- SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE -->
    <section class="kc-card">
      <h2 class="text-2xl font-display font-bold text-white mb-2">Sprawdź w Biblii — studium porównawcze</h2>
      <p class="text-xs text-zinc-400 mb-5">Porównaj wersety z Kpł 22 z tekstami Pisma Świętego Starego i Nowego Testamentu (BCC):</p>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">1. Kpł 22:1–3 → Kpł 10:1–3; 1 Kor 11:27–29</strong>
          Dlaczego bliskość służby nie chroni przed odpowiedzialnością przy lekceważeniu świętości stołu Pana?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">2. Kpł 22:6–7 → Ef 5:26; Hbr 10:22</strong>
          Jak rytualne obmycie wodą zapowiada oczyszczenie serca i sumienia przez Słowo i krew Jezusa?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">3. Kpł 22:8 → Wj 22:30; Dz 15:20</strong>
          Dlaczego Bóg wyznaczał sługom ołtarza granice nawet w codziennym pożywieniu?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">4. Kpł 22:11–13 → Łk 15:20–24; 1 Tm 5:3–8</strong>
          Jak troska o bezdzietną wdowę powracającą do domu ojca odbija serce Boga wobec samotnych?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">5. Kpł 22:14 → Kpł 5:16; Łk 19:8</strong>
          Dlaczego nawet nieświadomy błąd w rzeczach poświęconych Bogu wzywał do uczciwego zadośćuczynienia?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">6. Kpł 22:17–21 → Wj 12:5; Pwt 15:21; Pwt 17:1</strong>
          Dlaczego w całej Torze powraca bezwzględny wymóg składania Bogu ofiary wolnej od skazy?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">7. Kpł 22:22–25 → Ml 1:7–8, 13–14</strong>
          Jak prorok Malachiasz demaskuje próbę oddawania Bogu tego, co ślepe, kulawe i zepsute?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">8. Kpł 22:27–28 → Wj 22:29; Pwt 22:6–7</strong>
          Co prawo o siedmiu dniach młodego przy matce mówi o wrażliwości Stwórcy wobec stworzenia?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">9. Kpł 22:29–30 → Ps 50:14, 23; Ps 116:17</strong>
          Dlaczego Bóg przyjmuje ofiarę dziękczynienia połączoną z posłuszeństwem i dzieleniem się?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">10. Kpł 22:19–21 → J 1:29; 1 P 1:18–20</strong>
          W jaki sposób cała symbolika ofiar bez skazy znajduje swoje wypełnienie w Jezusie Mesjaszu?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">11. Kpł 22:20–21 → Hbr 9:13–14; Hbr 10:10–14</strong>
          Czym różni się jednorazowa ofiara nieskalanego Mesjasza od powtarzanych ofiar ze zwierząt?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">12. Kpł 22:32–33 → Rz 12:1–2; Ef 5:2</strong>
          Dlaczego uświęcenie i żywa ofiara wypływają z wdzięczności za już dokonane wybawienie?
        </div>
      </div>
    </section>

    <!-- PRAWDA NA DZIŚ -->
    <section class="kc-card border-emerald-500/20 bg-emerald-500/5">
      <h2 class="text-2xl font-display font-bold text-emerald-300 mb-4">Prawda na dziś — co zmienia się w moim patrzeniu</h2>
      <ul class="space-y-2.5 text-sm text-zinc-200 font-serif">
        <li>• <strong>1. Bóg zasługuje na to, co najlepsze:</strong> Przestaję oddawać Bogu zmęczone resztki dnia — Król zasługuje na pierwszą uwagę i czyste serce (Kpł 22:20–21; Ml 1:14).</li>
        <li>• <strong>2. Jestem wykupiony krwią bez skazy:</strong> Moje przyjęcie przed Ojcem opiera się na drogocennej krwi Jezusa Mesjasza, Baranka bez skazy i bez zmazy (1 P 1:19).</li>
        <li>• <strong>3. Zachód słońca przynosi odnowienie:</strong> Gdy upadam lub czuję zmęczenie ducha, przychodzę do obmycia w słowie i krwi Jezusa, zamiast chować się przed Bogiem (Kpł 22:6–7; Hbr 10:22).</li>
        <li>• <strong>4. Świętość jest pełna czułości:</strong> Dbam o samotnych, wdowy, domowników i Boże stworzenie — Bóg widzi także najmniejszych (Kpł 22:13, 27–28).</li>
        <li>• <strong>5. Naprawiam błędy z odwagą:</strong> Jeśli nawet nieumyślnie kogoś zawiodłem, nie chowam głowy w piasek, lecz naprawiam szkodę z nawiązką (Kpł 22:14).</li>
        <li>• <strong>6. Wdzięczność działa już dziś:</strong> Zakończenie roku 2026 staje się ucztą dziękczynienia przeżywaną we wspólnocie i hojności tego samego dnia (Kpł 22:29–30).</li>
        <li>• <strong>7. Wybawienie poprzedza posłuszeństwo:</strong> Służę Bogu nie ze strachu niewolnika, lecz z wdzięczności za wyprowadzenie z mojego Egiptu (Kpł 22:32–33).</li>
        <li>• <strong>8. Wchodzę w nowy rok jako żywa ofiara:</strong> Oddaję Bogu moje ciało, czas i decyzje na rok 2027 jako rozumną, świętą służbę (Rz 12:1).</li>
      </ul>
    </section>

    <!-- POMYŚL — PYTANIA DO SERCA -->
    <section class="kc-card">
      <h2 class="text-2xl font-display font-bold text-white mb-4">Pomyśl — 8 pytań osobistych do serca</h2>
      <ol class="space-y-3 text-sm sm:text-base text-zinc-300 font-serif list-decimal pl-5">
        <li>Patrząc na mijający rok 2026, co oddawałeś Bogu na pierwszym miejscu, a w jakich obszarach dostawał od Ciebie jedynie „resztki” czasu, sił i uwagi (Kpł 22:20–22; Ml 1:8)?</li>
        <li>Czy pamiętasz w chwilach zwątpienia, że Twoje sumienie zostało oczyszczone nie Twoim wysiłkiem, lecz krwią Jezusa Mesjasza — Baranka bez skazy i bez zmazy (1 P 1:19; Hbr 9:14)?</li>
        <li>Czy traktujesz powierzone Ci służby, Słowo Boże i spotkania wiary z czcią, czy wkradła się w nie rutyna i pospolitość (Kpł 22:2, 9)?</li>
        <li>Kto w Twojej rodzinie lub otoczeniu przypomina dziś powracającą wdowę lub osobę osamotnioną z Kpł 22:13, potrzebującą bezpiecznego miejsca przy stole?</li>
        <li>Czy pamiętasz o naprawieniu szkody, jeśli nawet nieumyślnie kogoś zawiodłeś (Kpł 22:14)?</li>
        <li>Co uczy Cię o sercu Stwórcy przepis z Kpł 22:27–28 o siedmiu dniach młodego przy matce i szacunku dla życia?</li>
        <li>Za jakie trzy konkretne cuda lub wybawienia „z ziemi Egiptu” w roku 2026 chcesz złożyć Bogu dziś szczerą ofiarę dziękczynienia (Kpł 22:29, 33; Ps 50:23)?</li>
        <li>Jak w praktyce będzie wyglądać Twoja „ofiara żywa, święta, miła Bogu” (Rz 12:1) w pierwszym tygodniu nowego roku?</li>
      </ol>
    </section>

    <!-- QUIZ INTERAKTYWNY (20 PYTAŃ Z KPŁ 22:1–33 BCC) -->
    <section class="kc-card border-brand-gold/30" id="quiz-section">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 class="text-2xl font-display font-bold text-white">Mały Quiz wiedzy biblijnej</h2>
          <p class="text-xs text-amber-300 font-semibold mt-1">20 pytań z ${READING} (Biblia Christian Culture — BCC)</p>
        </div>
        <span class="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold">Sprawdź zrozumienie</span>
      </div>
      <div id="quiz-container" class="space-y-5"></div>
      <div id="quiz-result" class="mt-6 hidden p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-center">
        <p id="quiz-score-text" class="text-lg font-bold text-amber-300"></p>
        <p id="quiz-feedback" class="text-sm text-zinc-300 mt-1"></p>
      </div>
    </section>

    <!-- TWOJA DECYZJA -->
    <section class="kc-card border-brand-gold/25">
      <h2 class="text-2xl font-display font-bold text-brand-gold mb-3">Twoja decyzja</h2>
      <p class="text-sm sm:text-base text-zinc-200 font-serif leading-relaxed mb-4">
        Dwudziesty drugi rozdział Trzeciej Księgi Mojżeszowej stawia nas w ostatnim dniu roku przed dwiema wielkimi prawdami: Bogu należy się to, co czyste, pełne szacunku i bez skazy — a jednocześnie jedynym, kto może stanąć przed Nim jako doskonała ofiara bez zmazy, jest Jezus Mesjasz, Baranek Boży! On oddał za nas samego siebie, abyśmy uwolnieni z niewoli grzechu żyli w czystości, wdzięczności i trosce o słabszych.
      </p>
      <div class="p-4 rounded-xl bg-black/40 border border-brand-gold/30 mb-4">
        <p class="text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">Moja Decyzja — Osobiste Wyznanie:</p>
        <p class="font-serif italic text-sm sm:text-base text-white">
          „PANIE, mój święty Boże i Ojcze! Dziękuję Ci za cały rok 2026 i za to, że wykupiłeś mnie drogocenną krwią Jezusa Mesjasza — Baranka bez skazy i bez zmazy! Przepraszam za każdą duchową bylejakość i dawanie Ci resztek mojego dnia. Dziś uroczyście oddaję Ci moje ciało, serce, czas i decyzje nadchodzącego roku jako ofiarę żywą, świętą i miłą Tobie!”
        </p>
      </div>
      <textarea id="kc-input-decision" rows="3" placeholder="Zapisz swoją osobistą decyzję na dziś..." class="w-full rounded-xl bg-zinc-900/80 border border-brand-line p-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"></textarea>
    </section>

    <!-- MODLITWA -->
    <section class="kc-card border-amber-500/25 bg-amber-500/5">
      <h2 class="text-2xl font-display font-bold text-amber-300 mb-3">Modlitwa na 31 grudnia 2026 r.</h2>
      <div class="font-serif italic text-base sm:text-lg text-zinc-100 leading-relaxed space-y-3">
        <p>„Święty PANIE, Boże nasz i Ojcze w niebie! Dziękujemy Ci za dwudziesty drugi rozdział Trzeciej Księgi Mojżeszowej oraz za cały rok 2026 Twojej wierności, cierpliwości i ochrony nad nami i naszymi domami.</p>
        <p>Przepraszamy Cię za chwile, gdy zbliżaliśmy się do świętych spraw z lekkomyślnością albo przynosiliśmy na ołtarz naszej codzienności zmęczone resztki zamiast szczerego oddania.</p>
        <p>Panie Jezu Mesjaszu, Baranku Boga bez skazy i bez zmazy, który przez Ducha wiecznego ofiarowałeś samego siebie nieskalanego Bogu, oczyść nasze sumienia Twoją krwią i wprowadź nas w nowy rok pełnych wdzięczności, czystości serca i miłości wobec potrzebujących. Amen!”</p>
      </div>
    </section>

    <!-- ZADANIE NA DZIŚ & TWÓJ ZAPIS -->
    <section class="kc-card space-y-6">
      <div>
        <h2 class="text-2xl font-display font-bold text-white mb-2">Zadanie na dziś &amp; Twój Zapis (7 zadań taktycznych)</h2>
        <p class="text-sm text-zinc-300">Po przeczytaniu Kpł 22:1–33 (BCC) wykonaj dzisiejsze kroki formacji biblijnej:</p>
      </div>

      <div class="space-y-2.5 text-sm text-zinc-200 font-serif">
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 accent-amber-500" />
          <span>1. Przeczytaj uważnie wszystkie trzydzieści trzy wersety Kpł 22:1–33 w przekładzie Biblia Christian Culture i zapamiętaj werset Kpł 22:21: „Jeśli ktoś składa PANU ofiarę pokoju, wypełniając ślub albo jako dobrowolny dar, z bydła albo z trzody, będzie bez skazy, aby została przyjęta; żadnej skazy w niej nie będzie.”</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 accent-amber-500" />
          <span>2. Przeczytaj 1 P 1:18–21, J 1:29 oraz Hbr 9:13–14 (BCC), dziękując Jezusowi za wykupienie Jego drogocenną krwią Baranka bez skazy.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 accent-amber-500" />
          <span>3. Przeczytaj Hbr 10:10–14, Ef 5:2 oraz Rz 12:1–2 (BCC), powierzając Bogu w modlitwie cały nadchodzący rok 2027.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 accent-amber-500" />
          <span>4. Spisz przed północą co najmniej pięć konkretnych powodów do dziękczynienia Bogu za mijający rok 2026 (Kpł 22:29; Ps 50:23).</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 accent-amber-500" />
          <span>5. Podaruj dziś komuś (osobie starszej, samotnej lub potrzebującej w rodzinie) coś wartościowego z tego, co masz najlepsze — swój czas, rozmowę albo realną pomoc, nie resztki.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 accent-amber-500" />
          <span>6. Podziel się na WhatsAppie lub Tablicy LUMINA wersetem Kpł 22:21 lub 1 P 1:19 (BCC), życząc bliskim błogosławionego wejścia w nowy rok z Jezusem!</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 accent-amber-500" />
          <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 22 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.</span>
        </label>
      </div>

      <div class="grid sm:grid-cols-3 gap-3 text-sm text-zinc-200 pt-2 border-t border-brand-line">
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-read" class="mt-1 accent-amber-500" />
          <span>Przeczytałem cały fragment <a href="/mojabiblia?book=LEV&chapter=22" class="text-amber-300 underline hover:text-amber-200">Kpł 22</a> (BCC)</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-understood" class="mt-1 accent-amber-500" />
          <span>Zrozumiałem przesłanie o świętych darach i Baranku bez skazy, Jezusie Mesjaszu</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-apply" class="mt-1 accent-amber-500" />
          <span>Wprowadzam w życie w ten czwartek</span>
        </label>
      </div>

      <div>
        <label for="kc-input-learned" class="block text-xs font-semibold text-amber-300 uppercase tracking-wider mb-2">Czego nauczyłem się dzisiaj?</label>
        <textarea id="kc-input-learned" rows="3" placeholder="Zapisz swoją refleksję z Kpł 22 (zapisuje się lokalnie w Twojej przeglądarce)..." class="w-full rounded-xl bg-zinc-900/80 border border-brand-line p-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"></textarea>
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
          <span class="text-xs font-mono uppercase tracking-widest text-brand-gold font-bold block mb-2">JUTRO — 1 STYCZNIA 2027 R. (PIĄTEK)</span>
          <h3 class="text-xl font-bold text-white font-display mb-2">DZIEŃ ${NEXT_DAY} — WYZNACZONE CZASY PANA I ŚWIĘTE ZGROMADZENIA (KPŁ 23:1–44)</h3>
          <p class="text-sm text-zinc-300 font-serif leading-relaxed">Jutro w Nowy Rok otworzymy dwudziesty trzeci rozdział Księgi Kapłańskiej — o Bożym kalendarzu świąt, szabacie, Paschy, pierwocinach i Święcie Namiotów wskazujących na Jezusa Mesjasza (Kpł 23:1–44; 1 Kor 5:7; 1 Kor 15:20, BCC).</p>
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
    // ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 22:1–33 BCC) ──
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
        if (fb) fb.textContent = score === QUIZ_DATA.length ? 'Doskonała znajomość 22. rozdziału Księgi Kapłańskiej!' : 'Dobra robota! Warto jeszcze raz przejrzeć zaznaczone wersety.';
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
          const u = new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Trzecia Księga Mojżeszowa, rozdział 22, werset 21. Biblia Christian Culture.");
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

// ── ZAPIS DO KOLEJKI BUFORA ──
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
        opis: 'Kurs Codzienny Pisma Świętego — Dzień 92 (31 grudnia 2026). Trzecia Księga Mojżeszowa 22:1–33 (BCC): Święte dary i ofiary bez skazy przed PANEM — cześć dla darów Izraela, troska o dom kapłański, wymóg ofiary tamim bez skazy, siedem dni młodego przy matce, ofiara dziękczynna oraz Baranek Boży bez skazy, Jezus Mesjasz (1 P 1:18–19; Hbr 9:14; Rz 12:1).',
        tagi: ['lekcja 92', 'święte dary', 'ofiary bez skazy', 'baranek bez skazy', 'kpł 22', 'kpł 22:21', 'kpł 22:32', '1 p 1:19', 'hbr 9:14', 'rz 12:1', 'księga kapłańska', 'bcc'],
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

console.log(`🎉 Wygenerowano kompletny pakiet Dnia ${DAY_NUM} (DOCX, pakiet 5 wersji, kolejka ${DATE_STR})!`);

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
