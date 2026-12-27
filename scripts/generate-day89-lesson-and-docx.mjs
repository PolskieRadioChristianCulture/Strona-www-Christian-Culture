#!/usr/bin/env node
/**
 * Generator Dnia 89 Kursu Codziennego „Z Biblią za Pan Brat” (28 grudnia 2026 r., Poniedziałek)
 * TRZECIA KSIĘGA MOJŻESZOWA (KSIĘGA KAPŁAŃSKA) — Rozdział 19 (Kpł 19:1–37, Biblia Christian Culture BCC)
 *
 * Generuje komplet materiałów według Wytycznych GPT (12 obowiązkowych sekcji, 45 pkt egzegetycznych,
 * chrystocentryzm, studium porównawcze, 20 pytań quizu z odpowiedziami, decyzja, modlitwa, 7 zadań)
 * oraz Standardu Antigravity (pakiet 5 wersji rozważań, DOCX na Google Drive, Pulpit i do kolejki,
 * 4 ścieżki Clean URLs w Akademii oraz paczka bufora kolejka-publikacji/kurs-codzienny/2026-12-28/).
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
const DAY_NUM = 89;
const PREV_DAY = 88;
const NEXT_DAY = 90;
const DATE_STR = '2026-12-28';
const DATE_FORMATTED = '28 GRUDNIA 2026 R. (PONIEDZIAŁEK)';
const DATE_SHORT_UPPER = '28 GRUDNIA 2026 • PONIEDZIAŁEK';
const BOOK = 'TRZECIA KSIĘGA MOJŻESZOWA';
const BOOK_SUB = 'Księga Kapłańska';
const READING = 'Kpł 19:1–37';
const TITLE = '„BĄDŹCIE ŚWIĘCI” I MIŁOŚĆ BLIŹNIEGO W CODZIENNOŚCI';
const SUBTITLE =
  'Powołanie do świętości Boga w domu, na polu, w sądzie, w handlu i wobec przybysza, wielkie przykazanie miłości bliźniego oraz pełnia prawa wolności w Jezusie Mesjaszu (Kpł 19:1–37; Mt 22:37–40; 1 P 1:15–16)';
const MEMORY_REF = 'Trzecia Księga Mojżeszowa 19:18 (BCC)';
const MEMORY_VERSE_QUOTE =
  'Nie mścij się i nie chowaj urazy do synów twojego ludu, lecz kochaj twojego bliźniego jak siebie samego. Ja jestem PAN.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'Dziewiętnasty rozdział Trzeciej Księgi Mojżeszowej (Księgi Kapłańskiej) jest jednym z najbardziej niezwykłych i praktycznych szczytów całej Tory. Zaczyna się od majestatu samego Boga: „Bądźcie święci, gdyż Ja, PAN, wasz Bóg, jestem święty” (Kpł 19:2, BCC), a już chwilę później pokazuje, że biblijna świętość nie zamyka się w murach świątyni — ona wchodzi do kuchni, na pole żniwne, do sądu, na targ i w relacje rodzinne! W jednym rozdziale stają obok siebie: cześć dla rodziców i szabat (w. 3), pokłosie zostawione ubogiemu i przybyszowi (w. 9–10), zakaz kłamstwa, wyzysku pracownika i krzywdy wobec głuchego oraz ślepego (w. 11–14), bezstronny sąd i zakaz oszczerstwa (w. 15–16), rozkaz upominania bez nienawiści w sercu i złoty szczyt etyki biblijnej: „kochaj twojego bliźniego jak siebie samego” (w. 17–18, BCC), czystość od wróżbiarstwa (w. 26, 31), powstanie przed siwizną (w. 32), równa miłość do przybysza (w. 33–34) oraz rzetelne wagi i miary (w. 35–36). W Nowym Testamencie Jezus Mesjasz wskazuje Kpł 19:18 jako drugie najważniejsze przykazanie, na którym obok miłości Boga zawisa całe Prawo i Prorocy (Mt 22:37–40), Paweł i Jakub ogłaszają je wypełnieniem Prawa i prawem królewskim (Rz 13:8–10; Ga 5:14; Jk 2:8), a Piotr przypomina wezwanie z Kpł 19:2 odkupionym drogocenną krwią Mesjasza (1 P 1:15–19)!';

const IMG_FILENAME = 'kc_day_89_badzcie_swieci_milosc_blizniego.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2026) — Biblia Christian Culture (Kpł 19:1–37)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const bccLev19 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bcc/chapters/LEV/019.json'), 'utf8'));
if (!bccLev19.verses || bccLev19.verses.length !== 37) {
  throw new Error(`Nieoczekiwana liczba wersetów w data/bcc/chapters/LEV/019.json: ${bccLev19.verses?.length}`);
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const renderPericopeVerses = (start, end) =>
  bccLev19.verses
    .filter((v) => v.number >= start && v.number <= end)
    .map((v) => `            <p class="mb-2"><span class="verse-num">${v.number}</span>${escapeHtml(v.text.trim())}</p>`)
    .join('\n');

// ── WERSJA 1 (TTS): ZERO CYFR, ZERO ZNAKÓW MARKDOWNOWYCH ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Osiemdziesiąty Dziewiąty

Czy zastanawiałeś się kiedyś, dlaczego w dziewiętnastym rozdziale Trzeciej Księgi Mojżeszowej Bóg łączy wzniosłe wezwanie Bądźcie święci, gdyż Ja, PAN, wasz Bóg, jestem święty z tak bardzo ziemskimi sprawami jak terminowa wypłata dla pracownika, zostawienie kłosów dla ubogiego, uczciwa waga na targu, szacunek dla starszych i rozkaz kochaj twojego bliźniego jak siebie samego?

Zatrzymaj się na chwilę w ten poniedziałkowy poranek, dwudziestego ósmego grudnia dwa tysiące dwudziestego szóstego roku. Wczoraj w osiemnastym rozdziale widzieliśmy mur ochronny strzegący małżeństwa, rodziny i niewinności dzieci. Dziś Pan prowadzi nas o krok dalej: pokazuje, jak świętość Przymierza ma bić jak żywe serce pośród zwykłego tygodnia pracy, rozmów, sąsiedztwa i troski o słabszych! Tato, dziękujemy Ci, że Twoja świętość nie jest chłodnym odizolowaniem od ludzi, lecz światłem miłości i sprawiedliwości, które przez Jezusa Mesjasza przemienia każdy nasz dzień!

Rozważmy ten wspaniały rozdział w trzech jasnych obrazach. Po pierwsze, w wersetach od pierwszego do dziesiątego Bóg wzywa całe zgromadzenie — nie tylko kapłanów — słowami: Bądźcie święci, gdyż Ja, PAN, wasz Bóg, jestem święty. I od razu tłumaczy, od czego taka świętość się zaczyna: od bojaźni wobec matki i ojca, od strzeżenia szabatu, od odwrócenia się od bożków, od czystej wdzięczności w ofierze wspólnoty oraz od hojności przy żniwach! Rolnik nie miał wyżynać pól i winnic do gołej ziemi, lecz zostawiać skraj pola i opadłe owoce ubogiemu i przybyszowi. Prawdziwa pobożność zawsze ma otwarte ręce dla potrzebujących!

Po drugie, w wersetach od jedenastego do dwudziestego piątego Tora zagląda do ludzkiego serca, słów i rąk. Zakazuje kradzieży, kłamstwa, przysięgania fałszywie na Boże imię, zatrzymywania zapłaty najemnika do rana i zastawiania pułapek na głuchego czy ślepego. Dalej zabrania stronniczości w sądzie — zarówno na korzyść wielkiego, jak i przeciw prawdzie na rzecz ubogiego — zakazuje plotek i oszczerstw, a na końcu wzywa do odważnej, mądrej miłości: nie chowaj nienawiści w sercu, upomnij bliźniego szczerze zamiast nosić urazę, nie mścij się, lecz kochaj twojego bliźniego jak siebie samego! Świętość bez uczciwości w pracy i bez przebaczenia w sercu byłaby pustą maską.

Po trzecie, w wersetach od dwudziestego szóstego do trzydziestego siódmego Bóg strzeże codzienności przed zabobonem, wróżbiarstwem i niesprawiedliwością społeczną. Nakazuje powstawać przed siwizną i czcić starca, kochać przybysza jak samego siebie — pamiętając, że Izrael sam był przybyszem w Egipcie — i trzymać sprawiedliwe wagi, odważniki oraz miary. A w Nowym Testamencie Pan Jezus stawia przykazanie miłości bliźniego z dziewiętnastego rozdziału Księgi Kapłańskiej zaraz obok miłości do Boga jako fundament całego Prawa i Proroków! Apostoł Paweł dodaje, że miłość bliźniemu zła nie czyni, więc wypełnieniem Prawa jest miłość, a Piotr przypomina, że do tej świętości zostaliśmy wykupieni nie złotem, lecz drogocenną krwią Mesjasza, Baranka bez skazy!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Nie mścij się i nie chowaj urazy do synów twojego ludu, lecz kochaj twojego bliźniego jak siebie samego. Ja jestem PAN.” (Trzecia Księga Mojżeszowa, rozdział dziewiętnasty, werset osiemnasty, Biblia Christian Culture)

Zadanie Taktyczne:
Przeczytaj dziś cały dziewiętnasty rozdział Trzeciej Księgi Mojżeszowej oraz dwudziesty drugi rozdział Ewangelii Mateusza od wersetu trzydziestego czwartego do czterdziestego w przekładzie Biblia Christian Culture. Wybierz dziś jedną konkretną osobę — bliską, starszą, sąsiada albo kogoś potrzebującego — i okaż jej rzetelną, cichą życzliwość bez szukania rewanżu czy poklasku.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Święty PANIE, Boże nasz i Ojcze w Jezusie Mesjaszu! Dziękujemy Ci za dziewiętnasty rozdział Trzeciej Księgi Mojżeszowej, który uczy nas, że Twoja świętość przemienia codzienne rozmowy, pracę, finanse i relacje z ludźmi. Przepraszamy Cię za każdą chowaną urazę, ostre słowo, brak hojności dla potrzebujących i niesprawiedliwą miarę w ocenianiu innych. Panie Jezu, który umiłowałeś nas pierwszy i oddałeś za nas Swoje życie, wlej w nasze serca przez Ducha Świętego czystą miłość do Boga i bliźniego, abyśmy żyli rzetelnie, uczciwie i święcie na chwałę Twojego imienia. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Ucz się łączyć czystą wiarę z rzetelną codziennością przez sześćdziesiąt sześć miesięcy formacji w biblijnej akademii. Pamiętaj w pracy, domu i rozmowach, że miłość do Boga staje się widzialna w uczciwej wadze, czystym języku, szacunku dla starszych i otwartym sercu dla bliźniego.

Błogosławieństwo:
Niech świętość i łagodność Jezusa Mesjasza, prowadzenie Ducha Świętego oraz pokój serca wolnego od urazy towarzyszą Ci przez cały ten poniedziałek i nowy tydzień. Błogosławionego dnia! Podaj dalej.`;

if (/\d/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera cyfry!');
}
if (/[*_#`]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera znaki Markdown!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 89 (28 grudnia 2026 r., Poniedziałek)
📖 Trzecia Księga Mojżeszowa (Kpł 19:1–37, BCC): „Bądźcie święci” i Miłość Bliźniego w Codzienności

Dlaczego Bóg w Kpł 19 stawia obok siebie majestatyczne wezwanie „Bądźcie święci, gdyż Ja, PAN, wasz Bóg, jestem święty” (w. 2) i tak konkretne nakazy jak zostawienie pokłosia ubogiemu, wypłata dla pracownika przed zmrokiem, rzetelne wagi oraz rozkaz „kochaj twojego bliźniego jak siebie samego” (w. 18)?

W 89. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) czytamy 19. rozdział Księgi Kapłańskiej w przekładzie Biblia Christian Culture (Kpł 19:1–37: https://polskieradio.cc/biblia-christian-culture/3-mojzeszowa/19/tekst). Odkryj 3 filary tej lekcji:
1️⃣ Świętość w domu, na polu i przy stole (Kpł 19:1–10): Świętość dotyczy całego zgromadzenia i zaczyna się od czci dla matki i ojca, wierności szabatowi, odrzucenia bożków oraz hojności przy żniwach (pozostawienie skraju pola i opadłych owoców winnicy ubogiemu i przybyszowi)!
2️⃣ Uczciwość słowa, sprawiedliwość w sądzie i miłość zamiast urazy (Kpł 19:11–25): Tora zabrania kradzieży, kłamstwa, wyzysku najemnika (w. 13), krzywdy wobec głuchego i ślepego (w. 14), stronniczego sądu i oszczerstwa (w. 15–16). Zamiast mścić się lub nosić urazę w sercu, mamy szczerze upomnieć brata i kochać bliźniego jak siebie samego (w. 17–18)!
3️⃣ Rzetelność codzienności i pełnia w Jezusie Mesjaszu (Kpł 19:26–37): Czystość od wróżbiarstwa (w. 26, 31), powstanie przed siwizną (w. 32), równa miłość do przybysza (w. 33–34) i sprawiedliwe wagi (w. 35–36) prowadzą prosto do Ewangelii! Jezus wskazuje Kpł 19:18 jako drugie wielkie przykazanie (Mt 22:39), a Paweł i Piotr pokazują, że wykupieni krwią Mesjasza żyjemy w świętości i miłości przez Ducha Świętego (Rz 13:8–10; Ga 5:14; 1 P 1:15–19)!

Jezus mówi dziś do Ciebie (BCC):
• „Nie mścij się i nie chowaj urazy do synów twojego ludu, lecz kochaj twojego bliźniego jak siebie samego. Ja jestem PAN.” (Kpł 19:18, BCC)
• „Drugie zaś podobne jest do niego: Będziesz miłował swojego bliźniego jak siebie samego. Na tych dwóch przykazaniach zawisa całe Prawo i Prorocy.” (Mt 22:39–40, BCC)

Zadanie Taktyczne:
• Czytaj: Kpł 19:1–37 (BCC) oraz Mt 22:34–40; Mt 5:43–48; Rz 13:8–10; Ga 5:13–14; Jk 2:8–9 i 1 P 1:15–19.
• Wierz: Świętość w Chrystusie nie oddala nas od ludzi — daje nam odkupione serce zdolne kochać prawdą, uczciwością i miłosierdziem!
• Działaj: Zostaw dziś swoje „pokłosie” — wykonaj jeden konkretny gest dobra, rzetelności lub pojednania wobec bliźniego, starca albo przybysza bez czekania na rewanż.

Studiuj pełny tekst BCC, 10 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-89

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 89 (Kpł 19:18 BCC / Mt 22:39): „Bądźcie święci” i kochaj bliźniego jak siebie samego — świętość Boga przemienia pracę, słowa i serce w Jezusie! Czytaj: polskieradio.cc/akademia/kurscodzienny/dzien-89`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi słoneczny poniedziałkowy poranek nad biblijnym polem pszenicy: nieskoszony pas kłosów przy brzegu pola i kosz winogron dla ubogich, a na pierwszym planie na drewnianym stole przed kamiennym progiem domu brązowa waga szalkowa z kamiennymi odważnikami oraz otwarty zwój Tory (Kpł 19:9–10, 35–36). Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 89: „BĄDŹCIE ŚWIĘCI” I MIŁOŚĆ BLIŹNIEGO W CODZIENNOŚCI (KPŁ 19:1–37)”.

[INTRO: ŚWIĘTOŚĆ, KTÓRA WCHODZI W PONIEDZIAŁEK]
Noemi: Błogosławionego poniedziałku, dwudziestego ósmego grudnia! Witamy Was serdecznie w studiu Christian Culture TV w osiemdziesiątym dziewiątym dniu naszego codziennego kursu „Z Biblią za Pan Brat”. Wczoraj w osiemnastym rozdziale Księgi Kapłańskiej zobaczyliśmy granice chroniące małżeństwo i rodzinę. A dziś otwieramy słynny rozdział dziewiętnasty w przekładzie Biblia Christian Culture — tekst, który wchodzi prosto w zwykły poniedziałek pracy, handlu i rozmów!
Sara: Witaj Noemi, witamy Was drodzy widzowie! Dziewiętnasty rozdział Księgi Kapłańskiej zaczyna się od jednego z najpotężniejszych zdań Starego Testamentu: „Bądźcie święci, gdyż Ja, PAN, wasz Bóg, jestem święty” (Kpł 19:2, BCC). Zwróćmy uwagę, że Bóg nie kieruje tych słów tylko do arcykapłana w Świątyni — kieruje je do „całego zgromadzenia synów Izraela”! Świętość Boga ma być widoczna w zwykłym życiu każdego z nas!

[ANALIZA PROBLEMOWA: OD POKŁOSIA NA POLU DO SZCZYTU MIŁOŚCI BLIŹNIEGO]
Noemi: Zobaczcie, jak bardzo konkretny jest Bóg w tym rozdziale! Zaraz po czci dla rodziców, szabacie i odrzuceniu bożków (w. 3–4) oraz przyjętej ofierze wspólnoty (w. 5–8), przechodzimy na pole i do winnicy: nie wyżynaj do końca skraju pola i nie zbieraj wszystkiego — zostaw pokłosie ubogiemu i przybyszowi (w. 9–10)! Świętość w Biblii nigdy nie jest egoistyczna — zawsze zostawia miejsce dla drugiego człowieka!
Sara: A od wersetu jedenastego Tora przechodzi do etyki pracy, języka i serca! Nie kradnij i nie kłam (w. 11). Wypłać najemnikowi zapłatę przed porankiem (w. 13). Nie przeklinaj głuchego i nie stawiaj przeszkody przed ślepym (w. 14). Bądź bezstronny w sądzie i nie chodź jako oszczerca (w. 15–16). I wtedy przychodzi kulminacja z wersetów 17–18: nie nienawidź brata w sercu, szczerze go upomnij, nie mścij się, nie chowaj urazy, „lecz kochaj twojego bliźniego jak siebie samego” (BCC)! A dalej jeszcze: odrzuć wróżby i zabobony (w. 26, 31), wstań przed siwizną starca (w. 32), kochaj przybysza jak siebie samego (w. 34) i pilnuj sprawiedliwych wag oraz miar (w. 35–36)!

[SŁOWO ROZKAZU: OD KPŁ 19 DO EWANGELII — JEZUS WYPEŁNIA PRAWO MIŁOŚCI]
Noemi: I jak wspaniale ten rozdział rozbrzmiewa w Nowym Testamencie! Kiedy znawca Prawa zapytał Jezusa o największe przykazanie, nasz Pan zacytował miłość Boga z Pwt 6:5, a zaraz potem Kpł 19:18: „Drugie zaś podobne jest do niego: Będziesz miłował swojego bliźniego jak siebie samego. Na tych dwóch przykazaniach zawisa całe Prawo i Prorocy” (Mt 22:39–40, BCC)! A w przypowieści o Miłosiernym Samarytaninie (Łk 10:27–37) Jezus pokazał, że bliźnim jest każdy potrzebujący na naszej drodze!
Sara: A skąd brać siłę do tak wysokiej świętości? Apostoł Piotr cytuje wprost Kpł 19:2 w 1 P 1:15–19 (BCC): „Świętymi bądźcie, ponieważ Ja jestem święty” — ale od razu przypomina, że zostaliśmy wykupieni „drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy”! Nie pracujemy na zbawienie uczynkami Prawa, lecz jako dzieci odkupione krwią Jezusa wydajemy owoc Ducha Świętego, którym jest miłość, radość i pokój (Ga 5:14, 22; Rz 13:8–10; Jk 2:8)!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jakie trzy kroki podejmiemy w ten poniedziałek, 28 grudnia?
• Czytaj: Kpł 19:1–37 (BCC) oraz Mt 22:34–40, Rz 13:8–10, Ga 5:13–14 i 1 P 1:15–19.
• Wierz: Świętość w Mesjaszu nie polega na unikaniu ludzi, lecz na niesieniu Bożej prawdy, uczciwości i miłości w zwykłe sprawy tygodnia!
• Działaj: Zostaw dziś swoje „pokłosie” — okaż cichą, konkretną pomoc osobie starszej, sąsiadowi lub komuś w potrzebie i pilnuj uczciwej miary w pracy oraz słowach!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się razem! Święty PANIE, Boże Abrahama, Izaaka i Jakuba! Dziękujemy Ci za dziewiętnasty rozdział Księgi Kapłańskiej i za to, że wzywasz nas do świętości zakorzenionej w Twoim charakterze. Wybacz nam każdą chowaną urazę, obojętność wobec słabszych, ostre słowa i brak rzetelności w małych sprawach!
Noemi: Panie Jezu Mesjaszu! Ty doskonale wypełniłeś przykazanie miłości Boga i bliźniego, oddając za nas swoje życie na krzyżu. Wypełnij nasze serca Duchem Świętym, naucz nas przebaczać, szanować starszych, troszczyć się o potrzebujących i świadczyć o Tobie uczciwością każdego dnia. W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech miłość Chrystusa, czystość serca bez urazy i Boże błogosławieństwo w pracy prowadzą Was przez cały ten poniedziałek!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro, we wtorek i w dziewięćdziesiątym dniu naszego kursu, otworzymy dwudziesty rozdział Księgi Kapłańskiej — o świętości oddzielenia dla Boga i powadze przestrogi przed bałwochwalstwem w Kpł 20:1–27 (BCC)!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: „BĄDŹCIE ŚWIĘCI” I MIŁOŚĆ BLIŹNIEGO W CODZIENNOŚCI (KPŁ 19:1–37, BCC) — JAK ŚWIĘTOŚĆ PRZEMIENIA PRACĘ, SĄD I SĄSIEDZTWO?
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 28 grudnia 2026 r.

Dziewiętnasty rozdział Trzeciej Księgi Mojżeszowej (Kpł 19:1–37, Biblia Christian Culture) uchodzi wśród biblistów za etyczne i duchowe centrum całego Pięcioksięgu. Nieprzypadkowo łączy on w jednej spójnej całości wszystkie dziesięć przykazań Dekalogu z życiem codziennym: od relacji z Bogiem i rodzicami, przez sprawiedliwość gospodarczą, aż po słynne przykazanie miłości bliźniego z Kpł 19:18.

1. Świętość całego ludu jako odblask natury Stwórcy (Kpł 19:1–10)
> „Przemów do całego zgromadzenia synów Izraela i powiedz im: Bądźcie święci, gdyż Ja, PAN, wasz Bóg, jestem święty.” — Trzecia Księga Mojżeszowa 19:2 (BCC)

Kluczowe hebrajskie pojęcie *kadosz* (H6918, „święty/oddzielony”) nie oznacza w Kpł 19 ucieczki od społeczeństwa, lecz odwzorowanie charakteru Boga w codziennych więziach. Już w pierwszych dziesięciu wersetach obok czci dla matki i ojca (*jare*, H3372), wierności szabatowi (w. 3) i odrzucenia bożków (*elil*, H457; w. 4) pojawia się system ochrony ubogich: pozostawienie nieskoszonego skraju pola (*leket*, H3951) oraz opadłych winogron (*peret*, H6528) dla biednego i przybysza (*ger*, H1616; w. 9–10).

2. Uczciwość słowa, zakaz wyzysku i złota reguła serca (Kpł 19:11–25)
> „Nie mścij się i nie chowaj urazy do synów twojego ludu, lecz kochaj twojego bliźniego jak siebie samego. Ja jestem PAN.” — Trzecia Księga Mojżeszowa 19:18 (BCC)

W wersetach 11–18 Tora reguluje etykę pracy (zakaz przetrzymywania zapłaty najemnika do rana, w. 13), ochronę osób z niepełnosprawnością (zakaz przeklinania głuchego i stawiania przeszkody przed ślepym, w. 14), bezstronność sądów wobec biednego i bogatego (w. 15) oraz czystość mowy (zakaz oszczerstwa, w. 16). Nakaz miłości bliźniego (*ahaw*, H157; w. 18) poprzedza wezwanie do szczerego upomnienia (*hocheach tochiach*, H3198; w. 17) — Biblia odrzuca zarówno bierną nienawiść w sercu, jak i mściwość.

3. Przybysz, siwizna, sprawiedliwe wagi i wypełnienie w Chrystusie (Kpł 19:26–37)
> „Drugie zaś podobne jest do niego: Będziesz miłował swojego bliźniego jak siebie samego. Na tych dwóch przykazaniach zawisa całe Prawo i Prorocy.” — Ewangelia Mateusza 22:39–40 (BCC)

Zakończenie rozdziału wzywa do odrzucenia wróżbiarstwa i okultyzmu (w. 26, 31), okazania czci starszemu pokoleniu przez powstanie przed siwizną (w. 32), objęcia przybysza identycznym przykazaniem miłości „jak siebie samego” (w. 33–34) oraz używania sprawiedliwych wag, odważników i miar (*cedek*, H6664; w. 35–36). W Nowym Przymierzu Pan Jezus stawia Kpł 19:18 w samym centrum Ewangelii (Mt 22:39–40; Łk 10:27–37), Apostołowie nazywają je wypełnieniem Prawa i prawem królewskim (Rz 13:8–10; Ga 5:14; Jk 2:8), a Piotr łączy wezwanie do świętości z odkupieniem dokonanym krwią Mesjasza (1 P 1:15–19, BCC).

📌 PODSUMOWANIE REDAKCYJNE CCN:
Trzecia Księga Mojżeszowa 19:1–37 (BCC) uczy, że prawdziwa duchowość sprawdzana jest nie przez deklaracje, lecz przez rzetelność w pracy, hojność wobec potrzebujących, szacunek dla starszych i miłość bliźniego zrodzoną z łaski Jezusa Mesjasza.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/biblia-christian-culture`;

// ── QUIZ: 20 PYTAŃ Z KPŁ 19:1–37 (100% ZGODNE Z BCC, ZRÓŻNICOWANE ODPOWIEDZI) ──
const quizItems = [
  {
    q: '1. Ile wersetów liczy 19. rozdział Trzeciej Księgi Mojżeszowej (Księgi Kapłańskiej)?',
    a: ['27 wersetów', '37 wersetów', '30 wersetów', '22 wersety'],
    c: 1,
    note: 'Kpł 19:1–37 liczy dokładnie 37 wersetów o świętości Boga w życiu codziennym i miłości bliźniego.',
  },
  {
    q: '2. Do kogo Bóg kieruje nakaz z Kpł 19:2 (BCC): „Bądźcie święci, gdyż Ja, PAN, wasz Bóg, jestem święty”?',
    a: [
      'Do całego zgromadzenia synów Izraela',
      'Wyłącznie do arcykapłana w Świątyni',
      'Tylko do sędziów przy bramie miasta',
      'Jedynie do starszych plemienia Lewiego',
    ],
    c: 0,
    note: 'Kpł 19:2 (BCC): „Przemów do całego zgromadzenia synów Izraela...” — świętość jest powołaniem całego ludu Bożego.',
  },
  {
    q: '3. Jakie dwa nakazy otwierają szczegółowe wezwanie do świętości w Kpł 19:3 (BCC)?',
    a: [
      'Składanie dziesięciny z ziół oraz budowa wież',
      'Post przez siedem dni oraz milczenie o poranku',
      'Bojaźń (cześć) wobec matki i ojca oraz strzeżenie Bożych szabatów',
      'Zakaz żeglugi po morzu oraz noszenia płaszczy',
    ],
    c: 2,
    note: 'Kpł 19:3 (BCC): „Każdy z was niech się boi swojej matki i swojego ojca i strzeżcie Moich szabatów. Ja jestem PAN, wasz Bóg.”',
  },
  {
    q: '4. Przed czym ostrzega Kpł 19:4 (BCC) zaraz po przykazaniu o rodzicach i szabacie?',
    a: [
      'Przed podróżowaniem w porze deszczowej',
      'Przed sadzeniem winnic na wzgórzach',
      'Przed budowaniem domów z cegły',
      'Przed zwracaniem się do bożków i czynieniem bogów odlanych',
    ],
    c: 3,
    note: 'Kpł 19:4 (BCC): „Nie zwracajcie się do bożków i nie czyńcie sobie bogów odlanych. Ja jestem PAN, wasz Bóg.”',
  },
  {
    q: '5. Jak długo można było spożywać ofiarę wspólnoty według Kpł 19:5–8 (BCC)?',
    a: [
      'W dniu ofiary i nazajutrz, a to, co pozostanie do trzeciego dnia, miało zostać spalone w ogniu',
      'Przez cały tydzień aż do następnego szabatu',
      'Wyłącznie o północy w dniu następnym',
      'Przez trzydzieści dni w domu kapłana',
    ],
    c: 0,
    note: 'Kpł 19:6–7 (BCC): spożywanie w trzecim dniu czyniło ofiarę „rzeczą zepsutą”, nieprzyjętą przez Boga.',
  },
  {
    q: '6. Dla kogo według Kpł 19:9–10 (BCC) rolnik miał zostawiać skraj pola, pokłosie żniwa i opadłe owoce winnicy?',
    a: [
      'Wyłącznie dla ptaków niebieskich',
      'Dla ubogiego i przybysza',
      'Tylko dla kupców z dalekich krain',
      'Dla żołnierzy strzegących granic',
    ],
    c: 1,
    note: 'Kpł 19:10 (BCC): „zostaw je ubogiemu i przybyszowi. Ja jestem PAN, wasz Bóg.”',
  },
  {
    q: '7. Czego zakazuje Kpł 19:11–12 (BCC) w relacjach z bliźnim oraz w posługiwaniu się imieniem Boga?',
    a: [
      'Pożyczania narzędzi przed żniwami',
      'Wspólnego spożywania chleba w mieście',
      'Kradzieży, fałszywego zaprzeczania, kłamstwa oraz fałszywego przysięgania na imię PANA',
      'Podpisywania umów na kamiennych tablicach',
    ],
    c: 2,
    note: 'Kpł 19:11–12 (BCC) wiąże uczciwość między ludźmi z czcią dla świętego imienia Bożego.',
  },
  {
    q: '8. Co według Kpł 19:13 (BCC) nie może pozostać u pracodawcy aż do rana?',
    a: [
      'Narzędzia rzemieślnicze z brązu',
      'Naczynia gliniane z winnicy',
      'Płaszcz podróżnego z sąsiedniego miasta',
      'Zapłata najemnika',
    ],
    c: 3,
    note: 'Kpł 19:13 (BCC): „Nie uciskaj twojego bliźniego i nie rabuj. Zapłata najemnika nie pozostanie u ciebie do rana.”',
  },
  {
    q: '9. Jak Kpł 19:14 (BCC) chroni osoby z niepełnosprawnościami w społeczności?',
    a: [
      'Zabrania przeklinania głuchego oraz kładzenia przeszkody przed ślepym',
      'Nakazuje im opuścić obóz na czas żniw',
      'Zwalnia ich jedynie od pracy na polu',
      'Dotyczy wyłącznie czasu świąt jesiennych',
    ],
    c: 0,
    note: 'Kpł 19:14 (BCC): „Nie przeklinaj głuchego i przed ślepym nie kładź przeszkody, lecz bój się twojego Boga. Ja jestem PAN.”',
  },
  {
    q: '10. Na czym polega sprawiedliwe sądzenie bliźniego według Kpł 19:15 (BCC)?',
    a: [
      'Na faworyzowaniu najbogatszych obywateli',
      'Na unikaniu stronniczości zarówno wobec ubogiego, jak i wobec wielkiego (możnego)',
      'Na automatycznym uniewinnianiu członków własnego rodu',
      'Na rozstrzyganiu sporów wyłącznie za pomocą losów',
    ],
    c: 1,
    note: 'Kpł 19:15 (BCC): „nie okazuj stronniczości ubogiemu i nie czcij oblicza wielkiego; sprawiedliwie sądź twojego bliźniego.”',
  },
  {
    q: '11. Jakich dwóch grzechów przeciw życiu i czci bliźniego zabrania Kpł 19:16 (BCC)?',
    a: [
      'Milczenia w zgromadzeniu oraz spóźniania się na modlitwę',
      'Budowania murów wyższych niż sąsiad',
      'Chodzenia jako oszczerca wśród ludu oraz stawania przeciw krwi bliźniego',
      'Handlowania oliwą po zachodzie słońca',
    ],
    c: 2,
    note: 'Kpł 19:16 (BCC): „Nie chodź jako oszczerca wśród twojego ludu; nie stawaj przeciw krwi twojego bliźniego.”',
  },
  {
    q: '12. Co nakazuje Kpł 19:17 (BCC) zamiast skrytej nienawiści wobec brata w sercu?',
    a: [
      'Zerwanie wszelkich relacji na siedem lat',
      'Milczące obserwowanie jego upadku z daleka',
      'Publiczne wyszydzenie w bramie miasta',
      'Szczere i stanowcze upomnienie bliźniego, aby nie ponieść z jego powodu grzechu',
    ],
    c: 3,
    note: 'Kpł 19:17 (BCC): „Nie nienawidź twojego brata w twoim sercu; bezwzględnie upominaj twojego bliźniego, abyś nie poniósł z jego powodu grzechu.”',
  },
  {
    q: '13. Jak brzmi słynny werset pamięciowy z Kpł 19:18 (BCC)?',
    a: [
      '„Nie mścij się i nie chowaj urazy do synów twojego ludu, lecz kochaj twojego bliźniego jak siebie samego. Ja jestem PAN.”',
      '„Oko za oko, ząb za ząb na placu przed świątynią.”',
      '„Kochaj tylko swoich przyjaciół, a obcych omijaj z daleka.”',
      '„Kto zbiera podwójne żniwo, ten niech zatrzyma wszystko dla swego domu.”',
    ],
    c: 0,
    note: 'Kpł 19:18 (BCC) łączy zakaz zemsty i chowania urazy z pozytywnym przykazaniem miłości bliźniego jak siebie samego.',
  },
  {
    q: '14. Co Kpł 19:23–25 (BCC) nakazuje w odniesieniu do nowo zasadzonego drzewa owocowego?',
    a: [
      'Można jeść owoce już w pierwszym miesiącu',
      'Przez trzy lata owoc nie jest jedzony, w czwartym roku jest święty dla PANA, a w piątym roku lud je jego owoc',
      'Wszystkie drzewa owocowe należy ścinać po trzech latach',
      'Owoce wolno zbierać wyłącznie nocą',
    ],
    c: 1,
    note: 'Kpł 19:23–25 (BCC) uczy wdzięczności i oddania pierwocin Bogu, aby pomnożył się plon dla człowieka.',
  },
  {
    q: '15. Czego zakazują Kpł 19:26, 28, 31 (BCC) w dziedzinie kultów pogańskich i praktyk okultystycznych?',
    a: [
      'Noszenia lnianych szat podczas upałów',
      'Śpiewania psalmów przy pracy na roli',
      'Jedzenia z krwią, wróżenia, czarów, nacięć na ciele za zmarłego, tatuażu oraz zwracania się do duchów zmarłych i wróżbitów',
      'Rozmawiania z sąsiadami podczas świąt',
    ],
    c: 2,
    note: 'Kpł 19:26, 28, 31 (BCC) wyraźnie oddziela lud PANA od pogańskiego okultyzmu, magii i żałobnych okaleczeń.',
  },
  {
    q: '16. Jaką postawę wobec starszego pokolenia nakazuje Kpł 19:32 (BCC)?',
    a: [
      'Pozostawianie starszych na skraju obozu',
      'Zakaz zadawania pytań osobom starszym',
      'Ograniczenie szacunku tylko do własnych rodziców',
      'Powstanie przed siwizną i oddanie czci obliczu starca w bojaźni Bożej',
    ],
    c: 3,
    note: 'Kpł 19:32 (BCC): „Przed siwizną wstań i czcij oblicze starca, a bój się twojego Boga. Ja jestem PAN.”',
  },
  {
    q: '17. Jak Izrael ma traktować przybysza mieszkającego w jego ziemi według Kpł 19:33–34 (BCC)?',
    a: [
      'Nie uciskać go, traktować jak rodowitego i kochać go jak siebie samego, pamiętając pobyt w Egipcie',
      'Nakładać na niego podwójne ciężary bez prawa do odpoczynku',
      'Odbierać mu plony w pierwszym dniu żniwa',
      'Traktować go życzliwie tylko przez trzy dni',
    ],
    c: 0,
    note: 'Kpł 19:34 (BCC) rozciąga przykazanie „kochaj go jak siebie samego” również na przybysza!',
  },
  {
    q: '18. Czego wymagają Kpł 19:35–36 (BCC) w sferze handlu i codziennych rozliczeń?',
    a: [
      'Stosowania innych miar dla przyjaciół, a innych dla obcych',
      'Sprawiedliwych wag, odważników, sprawiedliwej efy i sprawiedliwego hinu bez oszustwa',
      'Całkowitego zakazu handlu zbożem i oliwą',
      'Używania wyłącznie złotych monet z Egiptu',
    ],
    c: 1,
    note: 'Kpł 19:35–36 (BCC) przypomina, że uczciwa miara w handlu jest wyrazem czci dla PANA, który wyprowadził lud z Egiptu.',
  },
  {
    q: '19. Jak Pan Jezus w Mt 22:37–40 (BCC) oraz Apostoł Paweł w Rz 13:8–10 i Ga 5:14 (BCC) odnoszą się do Kpł 19:18?',
    a: [
      'Uznają to przykazanie za nieistotne dla uczniów',
      'Ograniczają je wyłącznie do mieszkańców Jerozolimy',
      'Jezus stawia je jako drugie wielkie przykazanie obok miłości Boga, a Paweł nazywa miłość wypełnieniem całego Prawa',
      'Zastępują miłość samą wiedzą filozoficzną',
    ],
    c: 2,
    note: 'Mt 22:39–40 (BCC): „Na tych dwóch przykazaniach zawisa całe Prawo i Prorocy”; Rz 13:10 (BCC): „wypełnieniem więc Prawa jest miłość.”',
  },
  {
    q: '20. W jaki sposób 1 List Piotra 1:15–19 (BCC) łączy wezwanie „Świętymi bądźcie” z Kpł 19:2 z Ewangelią Jezusa?',
    a: [
      'Mówi, że człowiek o własnych siłach zasługuje na niebo bez krzyża',
      'Twierdzi, że świętość zależy od zamożności materialnej',
      'Ogranicza świętość do powstrzymania się od pracy fizycznej',
      'Przypomina, że zostaliśmy wykupieni nie złotem ani srebrem, lecz drogocenną krwią Mesjasza, dlatego mamy być świętymi w całym postępowaniu',
    ],
    c: 3,
    note: '1 P 1:15–19 (BCC) zakorzenia świętość wierzących w uprzednim odkupieniu przez krew Jezusa Mesjasza.',
  },
];

// ── PEŁNA LEKCJA TEKSTOWA (DOCX + ARCHIWUM TXT — 12 OBOWIĄZKOWYCH SEKCJI, 45 PKT EGZEGEZY) ──
const lessonDocxText = `Z BIBLIĄ ZA PAN BRAT — DZIEŃ ${DAY_NUM} (${DATE_FORMATTED})
${BOOK} (${BOOK_SUB}): ${READING} — ${TITLE}
Werset pamięciowy: ${MEMORY_VERSE}

ZANIM OTWORZYSZ BIBLIĘ — PODRÓŻ PRZEZ 66 KSIĄG PISMA ŚWIĘTEGO
Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie 66 ksiąg Pisma Świętego — rozdział po rozdziale, dzień po dniu. Dziś jest Dzień ${DAY_NUM} (${DATE_FORMATTED}): otwieramy dziewiętnasty rozdział Trzeciej Księgi Mojżeszowej (${READING}, Biblia Christian Culture). Po wczorajszym wezwaniu o świętość małżeństwa i ochronę rodziny (Kpł 18) Bóg wprowadza nas do serca Kodeksu Świętości. Na progu nowego tygodnia słuchamy słów skierowanych nie do garstki duchownych, lecz do całego zgromadzenia: „Bądźcie święci, gdyż Ja, PAN, wasz Bóg, jestem święty” (Kpł 19:2, BCC). Ten jeden rozdział pokazuje, jak obecność Świętego Boga przemienia relację z rodzicami, pracę rolnika, wypłatę najemnika, życzliwość dla osób z niepełnosprawnością, bezstronność sądu, szacunek dla starszych, miłość do przybysza, sprawiedliwe wagi na rynku i wreszcie rozkaz, który Pan Jezus postawił na samym szczycie etyki biblijnej: „kochaj twojego bliźniego jak siebie samego” (Kpł 19:18; Mt 22:39, BCC)!

TEKST PISMA ŚWIĘTEGO — ${READING} (BIBLIA CHRISTIAN CULTURE — BCC)
${bccLev19.verses.map((v) => `${v.number} ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (KPŁ 19:1–37)
• H6918 — קָדוֹשׁ (kadosz): święty — oddzielony od zła, całkowicie poświęcony Bogu i odbijający Jego dobroć oraz sprawiedliwość (Kpł 19:2).
• H3372 — יָרֵא (jare): bać się / okazywać głęboką cześć — postawa szacunku wobec rodziców, ochrony bezbronnych, miejsca świętego i osób starszych przed obliczem Boga (Kpł 19:3, 14, 30, 32).
• H7676 — שַׁבָּת (szabbat): szabat — dzień świętego odpoczynku i pamięci o Stwórcy oraz Odkupicielu (Kpł 19:3, 30).
• H457 — אֱלִיל (elil): bożek, marność, „nicestwo” — puste obrazy stworzenia przeciwstawione żywemu PANU (Kpł 19:4).
• H8002 — שְׁלָמִים (szelamim): ofiara wspólnoty / pokoju — radosny posiłek pojednania z Bogiem i bliźnimi (Kpł 19:5).
• H3951 / H6528 — לֶקֶט / פֶּרֶט (leket / peret): pokłosie zboża i opadłe grona winnicy pozostawione z miłosierdzia dla ubogiego i przybysza (Kpł 19:9–10).
• H5997 / H7453 — עָמִית / רֵעַ (amit / rea): bliźni, współziomek, towarzysz drogi — każdy człowiek powierzony naszej odpowiedzialności (Kpł 19:11, 13, 15–18).
• H3198 — הוֹכֵחַ תּוֹכִיחַ (hocheach tochiach): stanowczo i szczerze upomnieć bliźniego w prawdzie, zamiast chować w sercu cichą urazę (Kpł 19:17).
• H157 — אָהַב (ahaw): kochać / miłować czynną, wierną miłością — bliźniego oraz przybysza jak samego siebie (Kpł 19:18, 34).
• H1616 / H6664 — גֵּר / צֶדֶק (ger / cedek): przybysz otoczony równą miłością oraz sprawiedliwe wagi, odważniki, efa i hin w codziennym handlu (Kpł 19:10, 33–36).

ANALIZA EGZEGETYCZNA & FORMACJA TEOLOGICZNA (5 CZĘŚCI, 45 PUNKTÓW)

CZĘŚĆ I. ŚWIĘTOŚĆ CAŁEGO LUDU W DOMU, KULCIE I GOSPODARCE (KPŁ 19:1–10)
1. Kpł 19:1–2: „Przemów do całego zgromadzenia synów Izraela i powiedz im: Bądźcie święci (kadosz, H6918), gdyż Ja, PAN, wasz Bóg, jestem święty” — świętość nie jest przywilejem zamkniętej kasty, lecz powołaniem każdego członka ludu Bożego!
2. Kpł 19:2: Fundamentem etyki biblijnej nie jest lęk przed opinią ludzi ani abstrakcyjna filozofia, lecz sam charakter żywego Boga: jesteśmy powołani, aby odbijać w świecie Jego świętą miłość i prawość.
3. Kpł 19:2, 3, 4, 10, 12, 14, 16, 18, 25, 28, 30, 31, 32, 34, 36, 37: Szesnastokrotnie w jednym rozdziale brzmi pieczęć „Ja jestem PAN” lub „Ja jestem PAN, wasz Bóg” — każdy obszar życia od ołtarza aż po targowisko stoi wprost przed Jego obliczem!
4. Kpł 19:3: „Każdy z was niech się boi (jare, H3372) swojej matki i swojego ojca i strzeżcie Moich szabatów” — znamienne odwrócenie kolejności względem Wj 20:12: najpierw wymieniono matkę, a dopiero potem ojca, ucząc równego szacunku w domu!
5. Kpł 19:3–4: Szacunek dla rodziców, odpoczynek szabatu i odrzucenie bożków (elil, H457 — dosłownie „marności/nicestwa”) stoją tuż obok siebie, przypominając w zarysie pierwszą tablicę Dekalogu.
6. Kpł 19:5–8: Przepisy o ofierze wspólnoty (szelamim, H8002) podkreślają, że dar ma być złożony „tak, aby była przyjęta za was” — zepsute resztki z trzeciego dnia nie są godne stołu Świętego Boga, lecz prowadzą do odcięcia z ludu (w. 8).
7. Kpł 19:9: „Gdy będziecie żąć żniwo waszej ziemi, nie wyżynaj do końca skraju twojego pola i nie zbieraj pokłosia (leket, H3951) twojego żniwa” — własność prywatna w Biblii jest realna („twojego pola”), ale nigdy nie jest egoistyczna ani pozbawiona serca dla ubogich!
8. Kpł 19:10: „Twojej winnicy nie obrywaj do końca i opadłych owoców (peret, H6528) twojej winnicy nie zbieraj; zostaw je ubogiemu i przybyszowi (ger, H1616)” — Bóg uczy hojności przez mądre prawo pracy: ubogi i przybysz zachowują godność, zbierając plon własnymi rękami, a gospodarz uczy się wdzięczności (por. piękna historia Rut na polu Booza w Rt 2!).
9. Kpł 19:9–10: Zauważmy teologiczny porządek: zaraz po kulcie w świątyni (w. 5–8) Tora prowadzi nas na pole żniwne (w. 9–10), bo prawdziwa cześć dla Boga zawsze otwiera dłonie wobec potrzebujących.

CZĘŚĆ II. UCZCIWOŚĆ SŁOWA, OCHRONA SŁABSZYCH I SPRAWIEDLIWOŚĆ W SĄDZIE (KPŁ 19:11–16)
10. Kpł 19:11: „Nie kradnijcie, nie zaprzeczajcie fałszywie i nie kłamcie człowiek wobec swojego bliźniego” — zakaz kradzieży zostaje pogłębiony o zakaz ukrywania prawdy, oszustwa i krętactwa w relacjach sąsiedzkich.
11. Kpł 19:12: „Nie przysięgajcie fałszywie na Moje imię i nie bezcześć imienia twojego Boga” — kto powołuje się na Boga, aby uwiarygodnić kłamstwo albo wyzysk, znieważa święte imię Stwórcy (por. Mt 5:33–37).
12. Kpł 19:13: „Nie uciskaj twojego bliźniego i nie rabuj. Zapłata najemnika nie pozostanie u ciebie do rana” — w świecie starożytnym robotnik dniówkowy kupował z dziennej płacy chleb dla rodziny na ten sam wieczór; zwłoka z wypłatą była bezpośrednim ciosem w głód jego dzieci (por. Pwt 24:14–15; Jk 5:4)!
13. Kpł 19:14: „Nie przeklinaj głuchego i przed ślepym nie kładź przeszkody, lecz bój się twojego Boga” — Bóg staje jako osobisty Obrońca tych, którzy nie słyszą szyderstwa za plecami ani nie widzą podłożonej nogi: choć głuchy nie usłyszy, Bóg słyszy wszystko!
14. Kpł 19:15: „Nie czyńcie niesprawiedliwości w sądzie: nie okazuj stronniczości ubogiemu i nie czcij oblicza wielkiego; sprawiedliwie sądź twojego bliźniego” — niezwykła dojrzałość prawa Bożego! Sąd nie może ulegać ani przekupstwu możnego, ani fałszywej litości naginającej prawdę dla ubogiego — w obu wypadkach ginie sprawiedliwość.
15. Kpł 19:16: „Nie chodź jako oszczerca wśród twojego ludu” — dosłownie: „nie chodź jak obnośny handlarz plotkami” (hebr. rachil). Słowa raniące reputację bliźniego są w Torze postawione na równi z rozlewem krwi!
16. Kpł 19:16: „nie stawaj przeciw krwi twojego bliźniego. Ja jestem PAN” — nie wolno ani fałszywie oskarżać bliźniego na śmierć, ani biernie przyglądać się, gdy niewinnemu grozi zagłada (por. Prz 24:11–12).
17. Kpł 19:11–16: Zauważmy, że wszystkie te przykazania dotyczą spraw bardzo „poniedziałkowych”: umów, wypłat, rozmów w pracy, oceniania innych i reakcji na bezbronnych.
18. Kpł 19:11–16: Za każdym nakazem etycznym stoi nie zimny kodeks, lecz żywa bojaźń przed Bogiem: „bój się twojego Boga. Ja jestem PAN”.

CZĘŚĆ III. OD ZAKAZU NIENAWIŚCI DO ZŁOTEGO SZCZYTU MIŁOŚCI BLIŹNIEGO (KPŁ 19:17–25)
19. Kpł 19:17: „Nie nienawidź twojego brata w twoim sercu” — na wiele stuleci przed Kazaniem na Górze Tora sięga do niewidzialnego wnętrza człowieka: grzech nie zaczyna się od rękoczynu, lecz od cichej nienawiści pielęgnowanej w sercu (por. Mt 5:21–24; 1 J 3:15)!
20. Kpł 19:17: „bezwzględnie upominaj (hocheach tochiach, H3198) twojego bliźniego, abyś nie poniósł z jego powodu grzechu” — podwojony hebrajski czasownik wzywa do odważnej, szczerej rozmowy w cztery oczy zamiast obmawiania za plecami lub udawania, że nic się nie stało (por. Mt 18:15)!
21. Kpł 19:18: „Nie mścij się i nie chowaj urazy do synów twojego ludu, lecz kochaj (ahaw, H157) twojego bliźniego jak siebie samego. Ja jestem PAN” — oto jeden z najjaśniejszych diamentów całej Biblii! Prawdziwa miłość nie wypiera prawdy (w. 17), ale gasi zemstę i długą pamięć krzywdy (w. 18)!
22. Kpł 19:18: Co znaczy „jak siebie samego”? Każdy z nas naturalnie troszczy się o własne dobro, chleb, dobre imię i bezpieczeństwo — Bóg wzywa, by z taką samą troską i realizmem stawać po stronie dobra drugiego człowieka!
23. Kpł 19:19: „Strzeżcie Moich ustaw: twojego bydła nie krzyżuj z innym rodzajem; twojego pola nie obsiewaj dwoma rodzajami ziarna, a szata z dwóch rodzajów, z wełny i lnu, nie wejdzie na ciebie” — te symboliczne ustawy przypominały Izraelowi na co dzień w stroju i na polu, by nie mieszać świętości przymierza z pogaństwem (wyraz „wyraźnego rozgraniczenia”, por. 2 Kor 6:14–18).
24. Kpł 19:20–22: Nawet w bolesnej sytuacji dotyczącej zaręczonej niewolnicy Tora chroni ludzką godność i nie zostawia grzesznika bez drogi przebłagania: winny przynosi barana ofiary za winę do Namiotu Spotkania, „i będzie mu przebaczony grzech, który popełnił” — zapowiedź łaski w Mesjaszu!
25. Kpł 19:23–25: Drzewo owocowe w ziemi obiecanej przez trzy lata pozostaje nietknięte („nieobrzezane”), w czwartym roku cały jego plon jest świętym dziękczynieniem dla PANA, a w piątym roku pomnaża radość rolnika — lekcja cierpliwości i oddania Bogu pierwszych owoców!
26. Kpł 19:23–25: Nawet ekologia i sadownictwo w Izraelu uczyły, że ziemia należy do Stwórcy, a człowiek nie zjada wszystkiego od razu w pośpiechu chciwości.
27. Kpł 19:17–25: Od oczyszczenia serca z urazy po dziękczynienie za owoc ziemi — wszystko w życiu wierzącego ma służyć Bogu i ludziom.

CZĘŚĆ IV. CZYSTOŚĆ OD OKULTYZMU, CZEŚĆ DLA SIWIZNY, PRZYBYSZ I SPRAWIEDLIWE WAGI (KPŁ 19:26–37)
28. Kpł 19:26: „Nie jedzcie z krwią. Nie wróżcie i nie uprawiajcie czarów” — zaufanie do PANA wyklucza szukanie losu w gwiazdach, wróżbach, horoskopach czy magicznych praktykach (por. Pwt 18:10–12).
29. Kpł 19:27–28: Zakaz pogańskich rytuałów żałobnych — wycinania włosów i brody na wzór kultów umarłych, nacięć na ciele za zmarłego i znaków tatuażu — strzegł ciała ludzkiego przed okaleczaniem w rozpaczy i przed pieczęciami obcych bóstw!
30. Kpł 19:29: „Nie bezcześć twojej córki, czyniąc ją nierządnicą” — ojciec ma chronić godność i przyszłość swojej córki; tam, gdzie rodzice sprzedają dzieci grzechowi dla zysku, całe społeczeństwo pogrąża się w rozwiązłości.
31. Kpł 19:30: „Strzeżcie Moich szabatów i bójcie się Mojego miejsca świętego. Ja jestem PAN” — szabat i świątynia wracają jak rytmiczne serce całego rozdziału, odnawiając więź człowieka z Bogiem w pośrodku zajęć tygodnia.
32. Kpł 19:31: „Nie zwracajcie się do duchów zmarłych ani do wróżbitów; nie szukajcie ich, abyście nie stali się przez nich nieczystymi” — wywoływanie duchów i spirytyzm są duchowym cudzołóstwem wobec żywego Boga (por. 1 Sm 28; Iz 8:19–20).
33. Kpł 19:32: „Przed siwizną wstań i czcij oblicze starca, a bój się twojego Boga. Ja jestem PAN” — w kulturze czczącej wyłącznie młodość i siłę Bóg stawia wyraźny znak honoru dla doświadczenia, wieku i siwych włosów!
34. Kpł 19:33–34: „Przybysz, który mieszka z wami, będzie dla was jak rodowity spośród was; kochaj go jak siebie samego, gdyż przybyszami byliście w ziemi egipskiej” — to jeden z najbardziej poruszających momentów Starego Testamentu: dokładnie ten sam czasownik „kochaj jak siebie samego” z w. 18 obejmuje teraz obcego i przybysza, bo Izrael pamięta własną łaskę wyzwolenia z Egiptu!
35. Kpł 19:35–36: „Sprawiedliwe wagi, sprawiedliwe odważniki, sprawiedliwa efa i sprawiedliwy hin niech będą u was” — dwie różne miary w sklepie lub w interesach są w oczach PANA obrzydliwością (por. Prz 11:1; Prz 20:10), bo kradzież ukryta pod udaną rzetelnością uderza w zaufanie całego narodu!
36. Kpł 19:37: „Strzeżcie wszystkich Moich ustaw i wszystkich Moich praw i wypełniajcie je. Ja jestem PAN” — bez wybierania tylko wygodnych wersetów: cały człowiek dla całego Słowa Boga!

CZĘŚĆ V. CHRYSTOCENTRYZM — ŚWIĘTY BOŻY I PEŁNIA MIŁOŚCI W JEZUSIE MESJASZU (KPŁ 19 → NOWY TESTAMENT)
37. Mt 22:37–40; Mk 12:29–31: Gdy uczony w Piśmie zapytał o najważniejsze przykazanie w Prawie, Pan Jezus połączył Szema z Pwt 6:5 oraz wprost Kpł 19:18: „Drugie zaś podobne jest do niego: Będziesz miłował swojego bliźniego jak siebie samego. Na tych dwóch przykazaniach zawisa całe Prawo i Prorocy” (Mt 22:39–40, BCC)!
38. Łk 10:25–37: Na pytanie „A kto jest moim bliźnim?” Jezus odpowiedział przypowieścią o Miłosiernym Samarytaninie — łącząc Kpł 19:18 (miłość bliźniego) i Kpł 19:34 (miłość do obcego/przybysza) w jeden obraz miłosierdzia, które przekracza podziały narodowe i religijne!
39. Mt 5:43–48: Jezus oczyszcza Kpł 19:18 z ludzkich dopisków („i nienawidził swojego nieprzyjaciela”), mówiąc: „miłujcie swoich nieprzyjaciół i módlcie się za tych, którzy was prześladują... Bądźcie więc doskonali, jak doskonały jest wasz Ojciec niebieski” (BCC)!
40. J 13:34–35: Na Ostatniej Wieczerzy Chrystus podnosi miarę miłości z „jak siebie samego” jeszcze wyżej — do własnego krzyża: „Nowe przykazanie daję wam: abyście się wzajemnie miłowali — tak jak Ja was umiłowałem” (BCC)!
41. Rz 13:8–10; Ga 5:13–14: Apostoł Paweł dwukrotnie cytuje Kpł 19:18 jako streszczenie etyki Nowego Przymierza: „całe bowiem Prawo w jednym słowie zostało wypełnione, w tym: Będziesz miłował bliźniego swego jak siebie samego” (Ga 5:14, BCC) oraz „Miłość bliźniemu zła nie czyni; wypełnieniem więc Prawa jest miłość” (Rz 13:10, BCC)!
42. Ga 5:22–25: Człowiek o własnych siłach nie potrafi zachować wszystkich trzydziestu siedmiu wersetów Kpł 19 bez upadku — dlatego potrzebujemy usprawiedliwienia przez wiarę w Mesjasza i Ducha Świętego, którego owocem jest „miłość, radość, pokój, cierpliwość, uprzejmość, dobroć, wierność, łagodność, panowanie nad sobą” (BCC)!
43. Jk 2:8–9: Apostoł Jakub nazywa Kpł 19:18 „królewskim prawem”: „Jeśli jednak wypełniacie królewskie prawo według Pisma: Będziesz miłował bliźniego swego jak siebie samego, dobrze czynicie; jeśli zaś jesteście stronniczy, popełniacie grzech” (BCC) — dokładnie łącząc Kpł 19:15 i 19:18!
44. 1 P 1:15–19: Apostoł Piotr przytacza dosłownie Kpł 19:2 („Świętymi bądźcie, ponieważ Ja jestem święty”, BCC), lecz zakorzenia je w krzyżu: zostaliście wykupieni „drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy” — najpierw łaska odkupienia, potem święte postępowanie!
45. 1 J 4:19–21: „My miłujemy, ponieważ On pierwszy nas umiłował... kto miłuje Boga, niech miłuje także swojego brata” (BCC) — miłość do bliźniego z Kpł 19:18 jest żywą odpowiedzią na miłość Jezusa, który pierwszy oddał życie za nas!

JEZUS W CENTRUM — 6 WGLĄDÓW CHRYSTOCENTRYCZNYCH
1. Jezus Chrystus — Najwyższy Nauczyciel Prawa Miłości Boga i Bliźniego (Kpł 19:18; Mt 22:39–40, BCC): „Drugie zaś podobne jest do niego: Będziesz miłował swojego bliźniego jak siebie samego. Na tych dwóch przykazaniach zawisa całe Prawo i Prorocy.”
2. Jezus Chrystus — Miłosierny Samarytanin Przekraczający Granice Uprzedzeń (Kpł 19:34; Łk 10:36–37, BCC): „Który z tych trzech wydaje ci się bliźnim tego, który wpadł między zbójców? On zaś powiedział: Ten, który okazał mu miłosierdzie. Jezus powiedział mu: Idź i ty czyń podobnie.”
3. Jezus Chrystus — Święty Baranek Bez Skazy, Który Wykupił Nas Swoją Krwią (Kpł 19:2; 1 P 1:15–19, BCC): „Świętymi bądźcie, ponieważ Ja jestem święty... zostaliście wykupieni... drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy.”
4. Jezus Chrystus — Dawca Nowego Przykazania Miłości Krzyża (Kpł 19:18; J 13:34–35, BCC): „Nowe przykazanie daję wam: abyście się wzajemnie miłowali — tak jak Ja was umiłowałem... Po tym wszyscy poznają, że jesteście Moimi uczniami.”
5. Jezus Chrystus — Pełnia Prawa i Źródło Owocu Ducha w Wierzących (Kpł 19:18; Rz 13:10; Ga 5:14, 22, BCC): „Miłość bliźniemu zła nie czyni; wypełnieniem więc Prawa jest miłość”, a w Mesjaszu Duch Święty rodzi w nas prawdziwą dobroć i wierność!
6. Jezus Chrystus — Pan Królewskiego Prawa Bez Stronniczości (Kpł 19:15, 18; Jk 2:8, BCC): „Jeśli jednak wypełniacie królewskie prawo według Pisma: Będziesz miłował bliźniego swego jak siebie samego, dobrze czynicie.”

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 19:2 → 1 P 1:15–19 (Świętość odkupionych): Dlaczego Apostoł Piotr łączy cytat „Świętymi bądźcie, ponieważ Ja jestem święty” z drogocenną krwią Mesjasza?
• Kpł 19:3–4, 11–12 → Wj 20:2–17 (Dekalog w codzienności): Które przykazania Dekalogu rozpoznajesz bezpośrednio w dziewiętnastym rozdziale Księgi Kapłańskiej?
• Kpł 19:9–10 → Rt 2:2–17 (Pokłosie na polu Booza): Jak Booz w Księdze Rut wypełnił w praktyce prawo pokłosia z Kpł 19, opiekując się Rut i Noemi?
• Kpł 19:13 → Pwt 24:14–15; Jk 5:4 (Zapłata najemnika): Dlaczego Bóg tak ostro broni rzetelnego i terminowego wynagrodzenia pracownika?
• Kpł 19:15 → Jk 2:1–9 (Sąd bez stronniczości): Jak List Jakuba wyjaśnia związek między zakazem stronniczości wobec bogatego i ubogiego a królewskim prawem miłości?
• Kpł 19:17 → Mt 18:15 (Miłość, która upomina): Dlaczego szczere upomnienie brata w cztery oczy jest aktem miłości, a nie chowaniem urazy?
• Kpł 19:18 → Mt 22:37–40; Mk 12:28–34 (Dwa najważniejsze przykazania): Jak Pan Jezus połączył Pwt 6:5 i Kpł 19:18 w serce całego Prawa i Proroków?
• Kpł 19:18 → Mt 5:43–48 (Miłość nawet nieprzyjaciół): Jakie ludzkie zniekształcenie przykazania z Kpł 19:18 obnażył Jezus w Kazaniu na Górze?
• Kpł 19:18 → Rz 13:8–10; Ga 5:13–14 (Wypełnienie Prawa): Co to znaczy, że ten, kto miłuje drugiego w Duchu Świętym, wypełnił Prawo?
• Kpł 19:31 → Pwt 18:10–12; Iz 8:19–20 (Odrzucenie spirytyzmu): Dlaczego Bóg stawia wyraźną granicę między modlitwą do żywego Stwórcy a wróżbiarstwem i wywoływaniem duchów?
• Kpł 19:33–34 → Łk 10:25–37 (Kto jest moim bliźnim?): Jak przypowieść o Miłosiernym Samarytaninie urzeczywistnia nakaz miłości wobec przybysza z Kpł 19:34?
• Kpł 19:35–36 → Prz 11:1 (Sprawiedliwe wagi i miary): Dlaczego rzetelność w wagach, finansach i umowach jest w Biblii sprawą duchową i radością PANA?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Świętość nie polega na ucieczce od ludzi — prawdziwa świętość wchodzi w poniedziałek, w pracę, zakupy, rozmowy i troskę o słabszych (Kpł 19:2).
• 2. Moja pobożność jest wiarygodna wtedy, gdy zostawia „pokłosie” — konkretne miejsce, czas i wsparcie dla potrzebujących i obcych (Kpł 19:9–10).
• 3. Uczciwa płaca na czas, brak plotek i rzetelna miara w pracy są częścią mojego posłuszeństwa Bogu, tak samo jak modlitwa (Kpł 19:11–16, 35–36).
• 4. Gdy ktoś mnie zawiedzie, nie noszę w sercu cichego jadu urazy — rozmawiam szczerze i z miłością, szukając pokoju zamiast zemsty (Kpł 19:17–18; Mt 18:15).
• 5. Szacunek dla rodziców i powstanie przed siwizną starszych są w moim domu widzialnym znakiem bojaźni Bożej (Kpł 19:3, 32).
• 6. Nie szukam odpowiedzi w horoskopach, wróżbach ani zabobonach — moim jedynym światłem jest Słowo żywego Boga (Kpł 19:26, 31).
• 7. Przybysz, słabszy, głuchy i ślepy mają we mnie obrońcę i bliźniego, bo sam zostałem ocalony z niewoli grzechu łaską Chrystusa (Kpł 19:14, 33–34).
• 8. Świętość i miłość bliźniego rodzą się z dziękczynienia za krew Jezusa Mesjasza i z prowadzenia Ducha Świętego, a nie z dumnej chęci zasłużenia sobie na niebo (1 P 1:15–19; Ga 5:22).

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Czy w Twoim myśleniu „świętość” kojarzyła się dotąd z chłodnym dystansem, czy z gorącym sercem dla Boga i ludzi z Kpł 19?
2. Co w Twoim budżecie, czasie lub umiejętnościach może stać się w tym tygodniu „skrajem pola i pokłosiem” zostawionym dla ubogiego albo przybysza (Kpł 19:9–10)?
3. Czy Twoje słowa w pracy i w domu przechodzą próbę Kpł 19:11–16 (brak kłamstwa, brak plotek, terminowe zobowiązania, ochrona słabszych)?
4. Czy nosisz dziś w sercu ukrytą urazę lub chęć odwetu wobec kogoś, z kim zamiast cichej niechęci warto porozmawiać w duchu Kpł 19:17–18?
5. W jaki sposób okazujesz codzienny szacunek swoim rodzicom oraz osobom starszym w Twoim otoczeniu (Kpł 19:3, 32)?
6. Czy w Twoich nawykach, lekturach lub rozrywce nie pozostała żadna furtka dla przesądów, wróżb lub horoskopów, od których Bóg wzywa do pełnego oddzielenia (Kpł 19:26, 31)?
7. Kto w Twoim otoczeniu jest dziś „przybyszem” lub człowiekiem z marginesu, któremu możesz okazać serdeczną miłość Jezusa (Kpł 19:34; Łk 10:36–37)?
8. Jak świadomość, że zostałeś wykupiony drogocenną krwią Mesjasza (1 P 1:18–19), przemienia Twoją motywację do uczciwości i miłości w ten poniedziałek?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 19:1–37 BCC)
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
Dziewiętnasty rozdział Trzeciej Księgi Mojżeszowej przypomina nam na progu nowego tygodnia, że Bóg nie rozdziela wiary od codzienności. Ten sam PAN, który mówi: „Bądźcie święci, gdyż Ja, PAN, wasz Bóg, jestem święty” (Kpł 19:2, BCC), patrzy na nasze rozmowy, uczciwość w pracy, serce wolne od urazy, szacunek dla starszych i troskę o ubogich oraz przybyszów. W Jezusie Mesjaszu, który umiłował nas pierwszy i wykupił nas Swoją krwią (1 P 1:18–19), królewskie prawo miłości staje się nie ciężarem, lecz radosną drogą wolności!

Podejmij dziś osobistą decyzję, aby wejść w ten poniedziałek w świętości, uczciwości i czynnej miłości bliźniego!

MOJA DECYZJA:
„PANIE, mój święty Boże i Ojcze! Dziękuję Ci, że przez krew Jezusa Mesjasza powołałeś mnie do Twojej świętości i uwolniłeś od ciężaru urazy oraz egoizmu. Wyznaję przed Tobą każdą niesprawiedliwą miarę w sądach, każde ostre lub plotkarskie słowo i każdą chwilę obojętności wobec potrzebujących. W mocy Ducha Świętego wybieram dziś uczciwość w pracy, szacunek dla starszych, serce gotowe do przebaczenia i czynną miłość wobec mojego bliźniego oraz przybysza!”

MODLITWA NA 28 GRUDNIA 2026 R.
Święty PANIE, Boże nasz i Ojcze w niebie! Dziękujemy Ci za trzydzieści siedem wersetów dziewiętnastego rozdziału Trzeciej Księgi Mojżeszowej — za światło, które prowadzi nas z miejsca modlitwy prosto w obowiązki poniedziałku.
Przepraszamy Cię za każdą urazę noszoną w sercu, za niecierpliwe lub niesprawiedliwe słowa, za skąpstwo wobec potrzebujących i za każdy kompromis z przesądami lub nieuczciwością tego świata.
Panie Jezu Mesjaszu, który doskonale umiłowałeś Ojca i bliźniego aż po krzyż, napełnij nas dziś Twoim Duchem Świętym, abyśmy szanowali rodziców i starszych, trzymali sprawiedliwą miarę w pracy i potrafili kochać bliźniego jak siebie samego — tak jak Ty nas umiłowałeś. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj uważnie wszystkie trzydzieści siedem wersetów Kpł 19:1–37 w przekładzie Biblia Christian Culture i zapamiętaj werset Kpł 19:18: „Nie mścij się i nie chowaj urazy do synów twojego ludu, lecz kochaj twojego bliźniego jak siebie samego. Ja jestem PAN.”
[ ] 2. Przeczytaj Mt 22:34–40, Rz 13:8–10 oraz Ga 5:13–25, dziękując Jezusowi za wypełnienie Prawa i dar Ducha Świętego rodzącego miłość.
[ ] 3. Przeczytaj 1 P 1:13–25 oraz Jk 2:1–13, prosząc Boga o świętość w codziennym postępowaniu bez jakiejkolwiek stronniczości.
[ ] 4. Wykonaj dziś jeden konkretny gest „pokłosia” (Kpł 19:9–10, 34): pomóż cicho osobie potrzebującej, sąsiadowi, starszej osobie lub przybyszowi.
[ ] 5. Sprawdź swoje serce pod kątem urazy (Kpł 19:17–18): jeśli potrzebna jest szczera, pełna szacunku rozmowa lub modlitwa przebaczenia, podejmij ten krok już dziś.
[ ] 6. Podziel się na WhatsAppie lub Tablicy LUMINA wersetem Kpł 19:18 (BCC), zachęcając innych do świętości w codziennych sprawach tygodnia!
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 19 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.

JUTRO — 29 GRUDNIA 2026 R.
DZIEŃ 90 — ŚWIĘTOŚĆ ODDZIELENIA I PRZESTROGA PRZED BAŁWOCHWALSTWEM (KPŁ 20:1–27)
Jutro we wtorek otworzymy dwudziesty rozdział Trzeciej Księgi Mojżeszowej, który z powagą ukazuje konsekwencje oddawania dzieci Molochowi i okultyzmu oraz powtarza obietnicę przymierza: „Uświęcajcie się więc i bądźcie święci, gdyż Ja jestem PAN, wasz Bóg... Ja jestem PAN, który was uświęcam” (Kpł 20:7–8, BCC).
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
  fs.mkdirSync(dir, { recursive: true });
  const outPath = path.join(dir, docxFilename);
  fs.writeFileSync(outPath, docxBuffer);
  console.log(`✅ Zapisano DOCX: ${outPath} (${docxBuffer.length} bajtów)`);
}

fs.mkdirSync(path.join(REPO, 'scripts/content'), { recursive: true });
fs.writeFileSync(path.join(REPO, `scripts/content/pakiet-day${DAY_NUM}-5wersji.md`), pakiet5wersji, 'utf8');
fs.writeFileSync(path.join(REPO, `scripts/content/kc-day${DAY_NUM}-lesson.txt`), lessonDocxText, 'utf8');
console.log(`✅ Zapisano pakiet-day${DAY_NUM}-5wersji.md oraz kc-day${DAY_NUM}-lesson.txt`);

// ── GRAFIKA DNIA 89 ──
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

// ── BUDOWANIE STRONY HTML LEKCJI DNIA 89 (STANDARD DNIA 1 + BCC + 12 SEKCJI + 45 PKT) ──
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
  <meta property="og:image" content="https://polskieradio.cc/${IMG_REL_PATH}?v=20261228" />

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
          <span>Dzień ${NEXT_DAY} (Wtorek) →</span>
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
          src="/${IMG_REL_PATH}?v=20261228"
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
              Dzień ${DAY_NUM} z 2009 • Trzecia Księga Mojżeszowa (Księga Kapłańska), rozdział 19 z 27 • Przekład: Biblia Christian Culture (BCC). Zanim zaczniesz analizę, przeczytaj w całości wszystkie trzydzieści siedem wersetów o świętości w codziennym życiu i wielkim przykazaniu: „kochaj twojego bliźniego jak siebie samego” (Kpł 19:18).
            </p>
          </div>
          <div class="flex flex-wrap gap-2 shrink-0">
            <a href="/biblia-christian-culture/3-mojzeszowa/19/tekst/" class="px-4 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] text-white text-xs font-bold transition min-h-[44px] inline-flex items-center gap-2">
              <span>Czytaj Kpł 19 (BCC)</span>
              <i class="fa-solid fa-arrow-up-right-from-square"></i>
            </a>
            <a href="/mojabiblia?book=LEV&chapter=19" class="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 text-xs font-semibold transition min-h-[44px] inline-flex items-center gap-2">
              <i class="fa-solid fa-language"></i>
              <span>Porównaj w MojaBiblia</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- TEKST PISMA ŚWIĘTEGO (BCC 37/37) -->
    <section class="kc-card" id="tekst-pisma">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-brand-line">
        <div>
          <h2 class="text-xl sm:text-2xl font-display font-bold text-white">TEKST PISMA ŚWIĘTEGO</h2>
          <p class="text-xs text-amber-300/90 font-semibold">Biblia Christian Culture (BCC) • ${READING} (37/37 wersetów)</p>
        </div>
        <a href="/biblia-christian-culture/3-mojzeszowa/19/tekst/" class="text-xs text-amber-400 hover:text-amber-300 font-serif flex items-center gap-1.5 transition min-h-[44px]">
          <span>Otwórz pełny rozdział BCC</span>
          <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
        </a>
      </div>

      <div class="kc-prose-reading space-y-5">
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Bądźcie święci — rodzice, szabat i zakaz bożków (1–4)</h3>
${renderPericopeVerses(1, 4)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Ofiara wspólnoty i świętość daru (5–8)</h3>
${renderPericopeVerses(5, 8)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Pokłosie pola i winnicy dla ubogiego i przybysza (9–10)</h3>
${renderPericopeVerses(9, 10)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Uczciwość wobec bliźniego i miłość bez urazy (11–18)</h3>
${renderPericopeVerses(11, 18)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Ustawy ładu, ofiara za winę i owoc drzew (19–25)</h3>
${renderPericopeVerses(19, 25)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Zakazy wróżb, nacięć i cześć dla siwizny (26–32)</h3>
${renderPericopeVerses(26, 32)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Miłość do przybysza i sprawiedliwe wagi oraz miary (33–37)</h3>
${renderPericopeVerses(33, 37)}
        </div>
      </div>

      <div class="mt-6 pt-4 border-t border-brand-line text-xs text-zinc-400">
        <h3 class="font-bold text-amber-300 mb-2">Klucze Językowe &amp; Kody Stronga (${READING})</h3>
        <p class="mb-3">Poniższe terminy hebrajskie tworzą osnowę teologiczną 19. rozdziału Księgi Kapłańskiej:</p>
        <div class="flex flex-wrap gap-1">
          <span class="strong-chip"><span class="strong-id">H6918</span> <span class="strong-orig">קָדוֹשׁ (kadosz)</span> — święty, oddzielony dla Boga i Jego dobroci (w. 2)</span>
          <span class="strong-chip"><span class="strong-id">H3372</span> <span class="strong-orig">יָרֵא (jare)</span> — bojaźń i głęboka cześć dla rodziców, Boga i starca (w. 3, 14, 30, 32)</span>
          <span class="strong-chip"><span class="strong-id">H7676</span> <span class="strong-orig">שַׁבָּת (szabbat)</span> — szabat PANA jako znak przymierza (w. 3, 30)</span>
          <span class="strong-chip"><span class="strong-id">H457</span> <span class="strong-orig">אֱלִיל (elil)</span> — bożek, marność i nicestwo (w. 4)</span>
          <span class="strong-chip"><span class="strong-id">H8002</span> <span class="strong-orig">שְׁלָמִים (szelamim)</span> — ofiara wspólnoty i pokoju (w. 5)</span>
          <span class="strong-chip"><span class="strong-id">H3951 / H6528</span> <span class="strong-orig">לֶקֶט / פֶּרֶט (leket / peret)</span> — pokłosie zboża i opadłe winogrona dla potrzebujących (w. 9–10)</span>
          <span class="strong-chip"><span class="strong-id">H5997 / H7453</span> <span class="strong-orig">עָמִית / רֵעַ (amit / rea)</span> — bliźni, współbrat i sąsiad (w. 11, 13, 15–18)</span>
          <span class="strong-chip"><span class="strong-id">H3198</span> <span class="strong-orig">הוֹכֵחַ תּוֹכִיחַ (hocheach tochiach)</span> — stanowczo i szczerze upomnieć bez nienawiści (w. 17)</span>
          <span class="strong-chip"><span class="strong-id">H157</span> <span class="strong-orig">אָהַב (ahaw)</span> — kochać bliźniego oraz przybysza jak siebie samego (w. 18, 34)</span>
          <span class="strong-chip"><span class="strong-id">H1616 / H6664</span> <span class="strong-orig">גֵּר / צֶדֶק (ger / cedek)</span> — przybysz oraz sprawiedliwe wagi, odważniki i miary (w. 10, 33–36)</span>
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
          ŚWIĘTOŚĆ CAŁEGO LUDU W DOMU, KULCIE I GOSPODARCE (KPŁ 19:1–10)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>1. Kpł 19:1–2:</strong> „Przemów do całego zgromadzenia synów Izraela i powiedz im: Bądźcie święci (<em>kadosz</em>, H6918), gdyż Ja, PAN, wasz Bóg, jestem święty” — świętość nie jest przywilejem zamkniętej kasty, lecz powołaniem każdego członka ludu Bożego!</p>
          <p><strong>2. Kpł 19:2:</strong> Fundamentem etyki biblijnej nie jest lęk przed opinią ludzi ani abstrakcyjna filozofia, lecz sam charakter żywego Boga: mamy odbijać w świecie Jego świętą miłość i prawość.</p>
          <p><strong>3. Kpł 19:2–4, 10–37:</strong> Szesnastokrotnie w jednym rozdziale brzmi pieczęć „Ja jestem PAN” lub „Ja jestem PAN, wasz Bóg” — każdy obszar życia od ołtarza aż po targowisko stoi wprost przed Jego obliczem!</p>
          <p><strong>4. Kpł 19:3:</strong> „Każdy z was niech się boi (<em>jare</em>, H3372) swojej matki i swojego ojca i strzeżcie Moich szabatów” — znamienne wymienienie matki jako pierwszej względem Wj 20:12 uczy równego szacunku w domu.</p>
          <p><strong>5. Kpł 19:3–4:</strong> Szacunek dla rodziców, odpoczynek szabatu i odrzucenie bożków (<em>elil</em>, H457 — „marności/nicestwa”) stoją tuż obok siebie, przypominając pierwszą tablicę Dekalogu.</p>
          <p><strong>6. Kpł 19:5–8:</strong> Przepisy o ofierze wspólnoty (<em>szelamim</em>, H8002) podkreślają, że dar ma być przyjęty: zepsute resztki z trzeciego dnia nie są godne stołu Świętego Boga, lecz prowadzą do odcięcia z ludu (w. 8).</p>
          <p><strong>7. Kpł 19:9:</strong> „Gdy będziecie żąć żniwo waszej ziemi, nie wyżynaj do końca skraju twojego pola i nie zbieraj pokłosia (<em>leket</em>, H3951)” — własność prywatna w Biblii jest realna, lecz nigdy nie jest pozbawiona serca dla ubogich!</p>
          <p><strong>8. Kpł 19:10:</strong> „Twojej winnicy nie obrywaj do końca i opadłych owoców (<em>peret</em>, H6528) twojej winnicy nie zbieraj; zostaw je ubogiemu i przybyszowi (<em>ger</em>, H1616)” — ubogi zachowuje godność, zbierając plon własnymi rękami (por. Rut na polu Booza w Rt 2!).</p>
          <p><strong>9. Kpł 19:9–10:</strong> Zauważmy teologiczny porządek: zaraz po kulcie w świątyni (w. 5–8) Tora prowadzi nas na pole żniwne (w. 9–10), bo prawdziwa cześć dla Boga zawsze otwiera dłonie wobec potrzebujących.</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
          UCZCIWOŚĆ SŁOWA, OCHRONA SŁABSZYCH I SPRAWIEDLIWOŚĆ W SĄDZIE (KPŁ 19:11–16)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>10. Kpł 19:11:</strong> „Nie kradnijcie, nie zaprzeczajcie fałszywie i nie kłamcie człowiek wobec swojego bliźniego” — zakaz kradzieży zostaje pogłębiony o zakaz ukrywania prawdy, oszustwa i krętactwa w relacjach sąsiedzkich.</p>
          <p><strong>11. Kpł 19:12:</strong> „Nie przysięgajcie fałszywie na Moje imię i nie bezcześć imienia twojego Boga” — kto powołuje się na Boga, aby uwiarygodnić kłamstwo albo wyzysk, znieważa święte imię Stwórcy (por. Mt 5:33–37).</p>
          <p><strong>12. Kpł 19:13:</strong> „Nie uciskaj twojego bliźniego i nie rabuj. Zapłata najemnika nie pozostanie u ciebie do rana” — robotnik dniówkowy kupował z dziennej płacy chleb na ten sam wieczór; zwłoka z wypłatą godziła w byt jego dzieci (por. Pwt 24:14–15; Jk 5:4)!</p>
          <p><strong>13. Kpł 19:14:</strong> „Nie przeklinaj głuchego i przed ślepym nie kładź przeszkody, lecz bój się twojego Boga” — Bóg staje jako osobisty Obrońca tych, którzy nie słyszą szyderstwa za plecami ani nie widzą podłożonej nogi: On słyszy wszystko!</p>
          <p><strong>14. Kpł 19:15:</strong> „Nie czyńcie niesprawiedliwości w sądzie: nie okazuj stronniczości ubogiemu i nie czcij oblicza wielkiego; sprawiedliwie sądź twojego bliźniego” — sąd nie może ulegać ani przekupstwu możnego, ani fałszywej litości naginającej prawdę.</p>
          <p><strong>15. Kpł 19:16:</strong> „Nie chodź jako oszczerca wśród twojego ludu” — dosłownie: „jak obnośny handlarz plotkami” (hebr. <em>rachil</em>). Słowa raniące reputację bliźniego stoją w Torze na równi z rozlewem krwi!</p>
          <p><strong>16. Kpł 19:16:</strong> „nie stawaj przeciw krwi twojego bliźniego. Ja jestem PAN” — nie wolno ani fałszywie oskarżać bliźniego, ani biernie przyglądać się, gdy niewinnemu grozi zagłada (por. Prz 24:11–12).</p>
          <p><strong>17. Kpł 19:11–16:</strong> Wszystkie te przykazania dotyczą spraw bardzo „poniedziałkowych”: umów, wypłat, rozmów w pracy, oceniania innych i reakcji na bezbronnych.</p>
          <p><strong>18. Kpł 19:11–16:</strong> Za każdym nakazem etycznym stoi nie zimny kodeks, lecz żywa bojaźń przed Bogiem: „bój się twojego Boga. Ja jestem PAN”.</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
          OD ZAKAZU NIENAWIŚCI DO ZŁOTEGO SZCZYTU MIŁOŚCI BLIŹNIEGO (KPŁ 19:17–25)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>19. Kpł 19:17:</strong> „Nie nienawidź twojego brata w twoim sercu” — na wiele stuleci przed Kazaniem na Górze Tora sięga do niewidzialnego wnętrza: grzech zaczyna się od cichej nienawiści pielęgnowanej w sercu (por. Mt 5:21–24; 1 J 3:15)!</p>
          <p><strong>20. Kpł 19:17:</strong> „bezwzględnie upominaj (<em>hocheach tochiach</em>, H3198) twojego bliźniego, abyś nie poniósł z jego powodu grzechu” — podwojony czasownik wzywa do odważnej, szczerej rozmowy w cztery oczy zamiast obmawiania za plecami (por. Mt 18:15)!</p>
          <p><strong>21. Kpł 19:18:</strong> „Nie mścij się i nie chowaj urazy do synów twojego ludu, lecz kochaj (<em>ahaw</em>, H157) twojego bliźniego jak siebie samego. Ja jestem PAN” — prawdziwa miłość nie wypiera prawdy (w. 17), ale gasi zemstę i pamięć krzywdy (w. 18)!</p>
          <p><strong>22. Kpł 19:18:</strong> Co znaczy „jak siebie samego”? Każdy naturalnie troszczy się o własny chleb, dobre imię i bezpieczeństwo — Bóg wzywa, by z takim samym realizmem stawać po stronie dobra drugiego człowieka!</p>
          <p><strong>23. Kpł 19:19:</strong> Zakazy krzyżowania bydła, obsiewania pola dwoma rodzajami ziarna i noszenia szaty z wełny i lnu przypominały Izraelowi w codziennym stroju i na roli o wyraźnym oddzieleniu od pogaństwa (por. 2 Kor 6:14–18).</p>
          <p><strong>24. Kpł 19:20–22:</strong> Nawet w bolesnej sprawie zaręczonej niewolnicy Tora chroni ludzką godność i otwiera drogę przebłagania: winny przynosi barana ofiary za winę do Namiotu Spotkania, „i będzie mu przebaczony grzech, który popełnił”.</p>
          <p><strong>25. Kpł 19:23–25:</strong> Drzewo owocowe przez trzy lata pozostaje nietknięte („nieobrzezane”), w czwartym roku cały jego plon jest świętym chwaleniem PANA, a w piątym roku pomnaża radość rolnika — lekcja cierpliwości i oddania Bogu pierwocin!</p>
          <p><strong>26. Kpł 19:23–25:</strong> Nawet sadownictwo w Izraelu uczyło, że ziemia należy do Stwórcy, a człowiek nie zagarnia wszystkiego od razu w pośpiechu chciwości.</p>
          <p><strong>27. Kpł 19:17–25:</strong> Od oczyszczenia serca z urazy po dziękczynienie za owoc ziemi — wszystko w życiu wierzącego ma służyć Bogu i ludziom.</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
          CZYSTOŚĆ OD OKULTYZMU, CZEŚĆ DLA SIWIZNY, PRZYBYSZ I SPRAWIEDLIWE WAGI (KPŁ 19:26–37)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>28. Kpł 19:26:</strong> „Nie jedzcie z krwią. Nie wróżcie i nie uprawiajcie czarów” — zaufanie do PANA wyklucza szukanie losu w gwiazdach, wróżbach, horoskopach czy magicznych praktykach (por. Pwt 18:10–12).</p>
          <p><strong>29. Kpł 19:27–28:</strong> Zakaz pogańskich rytuałów żałobnych — wycinania włosów i brody, nacięć na ciele za zmarłego i znaków tatuażu — strzegł ciała ludzkiego przed okaleczaniem w rozpaczy i pieczęciami obcych bóstw!</p>
          <p><strong>30. Kpł 19:29:</strong> „Nie bezcześć twojej córki, czyniąc ją nierządnicą” — ojciec ma chronić godność i przyszłość córki; tam, gdzie rodzice sprzedają dzieci grzechowi dla zysku, całe społeczeństwo pogrąża się w rozwiązłości.</p>
          <p><strong>31. Kpł 19:30:</strong> „Strzeżcie Moich szabatów i bójcie się Mojego miejsca świętego. Ja jestem PAN” — szabat i świątynia wracają jak rytmiczne serce całego rozdziału, odnawiając więź człowieka z Bogiem w pośrodku zajęć tygodnia.</p>
          <p><strong>32. Kpł 19:31:</strong> „Nie zwracajcie się do duchów zmarłych ani do wróżbitów; nie szukajcie ich, abyście nie stali się przez nich nieczystymi” — wywoływanie duchów i spirytyzm są duchowym cudzołóstwem wobec żywego Boga (por. 1 Sm 28; Iz 8:19–20).</p>
          <p><strong>33. Kpł 19:32:</strong> „Przed siwizną wstań i czcij oblicze starca, a bój się twojego Boga. Ja jestem PAN” — w kulturze czczącej wyłącznie młodość i siłę Bóg stawia wyraźny znak honoru dla doświadczenia i wieku!</p>
          <p><strong>34. Kpł 19:33–34:</strong> „Przybysz, który mieszka z wami, będzie dla was jak rodowity spośród was; kochaj go jak siebie samego, gdyż przybyszami byliście w ziemi egipskiej” — dokładnie ten sam nakaz „kochaj jak siebie samego” z w. 18 obejmuje teraz przybysza!</p>
          <p><strong>35. Kpł 19:35–36:</strong> „Sprawiedliwe wagi, sprawiedliwe odważniki, sprawiedliwa efa i sprawiedliwy hin niech będą u was” — dwie różne miary w handlu są obrzydliwością dla PANA (por. Prz 11:1), bo niszczą zaufanie całego narodu!</p>
          <p><strong>36. Kpł 19:37:</strong> „Strzeżcie wszystkich Moich ustaw i wszystkich Moich praw i wypełniajcie je. Ja jestem PAN” — bez wybierania tylko wygodnych wersetów: cały człowiek dla całego Słowa Boga!</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
          CHRYSTOCENTRYZM — ŚWIĘTY BOŻY I PEŁNIA MIŁOŚCI W JEZUSIE MESJASZU (KPŁ 19 → NOWY TESTAMENT)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>37. Mt 22:37–40; Mk 12:29–31:</strong> Gdy zapytano o wielkie przykazanie, Pan Jezus połączył Szema z Pwt 6:5 oraz wprost Kpł 19:18: „Drugie zaś podobne jest do niego: Będziesz miłował swojego bliźniego jak siebie samego. Na tych dwóch przykazaniach zawisa całe Prawo i Prorocy” (Mt 22:39–40, BCC)!</p>
          <p><strong>38. Łk 10:25–37:</strong> Na pytanie „A kto jest moim bliźnim?” Jezus odpowiedział przypowieścią o Miłosiernym Samarytaninie — łącząc Kpł 19:18 i Kpł 19:34 w obraz miłosierdzia przekraczającego podziały narodowe i religijne!</p>
          <p><strong>39. Mt 5:43–48:</strong> Jezus oczyszcza Kpł 19:18 z ludzkich dopisków, mówiąc: „miłujcie swoich nieprzyjaciół i módlcie się za tych, którzy was prześladują... Bądźcie więc doskonali, jak doskonały jest wasz Ojciec niebieski” (BCC)!</p>
          <p><strong>40. J 13:34–35:</strong> Na Ostatniej Wieczerzy Chrystus podnosi miarę miłości aż do własnego krzyża: „Nowe przykazanie daję wam: abyście się wzajemnie miłowali — tak jak Ja was umiłowałem” (BCC)!</p>
          <p><strong>41. Rz 13:8–10; Ga 5:13–14:</strong> Apostoł Paweł dwukrotnie cytuje Kpł 19:18 jako streszczenie etyki Nowego Przymierza: „całe bowiem Prawo w jednym słowie zostało wypełnione, w tym: Będziesz miłował bliźniego swego jak siebie samego” (Ga 5:14, BCC) oraz „wypełnieniem więc Prawa jest miłość” (Rz 13:10, BCC)!</p>
          <p><strong>42. Ga 5:22–25:</strong> O własnych siłach nikt nie zachowa Kpł 19 bez skazy — dlatego potrzebujemy usprawiedliwienia przez wiarę w Mesjasza i Ducha Świętego, którego owocem jest „miłość, radość, pokój, cierpliwość, uprzejmość, dobroć, wierność, łagodność, panowanie nad sobą” (BCC)!</p>
          <p><strong>43. Jk 2:8–9:</strong> Apostoł Jakub nazywa Kpł 19:18 „królewskim prawem”: „Jeśli jednak wypełniacie królewskie prawo według Pisma: Będziesz miłował bliźniego swego jak siebie samego, dobrze czynicie; jeśli zaś jesteście stronniczy, popełniacie grzech” (BCC) — łącząc Kpł 19:15 i 19:18!</p>
          <p><strong>44. 1 P 1:15–19:</strong> Apostoł Piotr przytacza dosłownie Kpł 19:2 („Świętymi bądźcie, ponieważ Ja jestem święty”, BCC), zakorzeniając je w krzyżu: zostaliście wykupieni „drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy”!</p>
          <p><strong>45. 1 J 4:19–21:</strong> „My miłujemy, ponieważ On pierwszy nas umiłował... kto miłuje Boga, niech miłuje także swojego brata” (BCC) — miłość do bliźniego z Kpł 19:18 jest odpowiedzią na miłość Jezusa, który pierwszy oddał za nas życie!</p>
        </div>
      </article>
    </section>

    <!-- JEZUS W CENTRUM -->
    <section class="kc-card border-amber-500/25">
      <h2 class="text-2xl font-display font-bold text-amber-300 mb-4">Jezus w centrum — 6 wglądów chrystocentrycznych</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-zinc-200 leading-relaxed">
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">1. Najwyższy Nauczyciel miłości Boga i bliźniego (Kpł 19:18)</strong>
          „Drugie zaś podobne jest do niego: Będziesz miłował swojego bliźniego jak siebie samego. Na tych dwóch przykazaniach zawisa całe Prawo i Prorocy.” <span class="text-zinc-400">(Mt 22:39–40, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">2. Miłosierny Samarytanin dla obcych i pobitych (Kpł 19:34)</strong>
          „Który z tych trzech wydaje ci się bliźnim tego, który wpadł między zbójców? On zaś powiedział: Ten, który okazał mu miłosierdzie. Jezus powiedział mu: Idź i ty czyń podobnie.” <span class="text-zinc-400">(Łk 10:36–37, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">3. Baranek bez skazy dający podstawę świętości (Kpł 19:2)</strong>
          „Świętymi bądźcie, ponieważ Ja jestem święty... zostaliście wykupieni... drogocenną krwią Mesjasza, jak baranka bez skazy i bez zmazy.” <span class="text-zinc-400">(1 P 1:16, 18–19, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">4. Dawca Nowego Przykazania miłości krzyża (Kpł 19:18)</strong>
          „Nowe przykazanie daję wam: abyście się wzajemnie miłowali — tak jak Ja was umiłowałem, abyście i wy tak samo się wzajemnie miłowali.” <span class="text-zinc-400">(J 13:34, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">5. Wypełnienie Prawa i źródło owocu Ducha (Kpł 19:18)</strong>
          „Miłość bliźniemu zła nie czyni; wypełnieniem więc Prawa jest miłość.” <span class="text-zinc-400">(Rz 13:10, BCC; por. Ga 5:14, 22)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">6. Pan królewskiego prawa bez stronniczości (Kpł 19:15, 18)</strong>
          „Jeśli jednak wypełniacie królewskie prawo według Pisma: Będziesz miłował bliźniego swego jak siebie samego, dobrze czynicie.” <span class="text-zinc-400">(Jk 2:8, BCC)</span>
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
        Sprawdź w Biblii — 12 Wersetów Porównawczych (Kpł 19:1–37)
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 19:2 → 1 P 1:15–19 (Świętość odkupionych)</strong>: Dlaczego Apostoł Piotr łączy cytat „Świętymi bądźcie, ponieważ Ja jestem święty” z drogocenną krwią Mesjasza?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 19:3–4, 11–12 → Wj 20:2–17 (Dekalog w codzienności)</strong>: Które przykazania Dekalogu rozpoznajesz bezpośrednio w dziewiętnastym rozdziale Księgi Kapłańskiej?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 19:9–10 → Rt 2:2–17 (Pokłosie na polu Booza)</strong>: Jak Booz w Księdze Rut wypełnił w praktyce prawo pokłosia z Kpł 19, opiekując się Rut i Noemi?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 19:13 → Pwt 24:14–15; Jk 5:4 (Zapłata najemnika)</strong>: Dlaczego Bóg tak ostro broni rzetelnego i terminowego wynagrodzenia pracownika?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 19:15 → Jk 2:1–9 (Sąd bez stronniczości)</strong>: Jak List Jakuba wyjaśnia związek między zakazem stronniczości wobec bogatego i ubogiego a królewskim prawem miłości?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 19:17 → Mt 18:15 (Miłość, która upomina)</strong>: Dlaczego szczere upomnienie brata w cztery oczy jest aktem miłości, a nie chowaniem urazy?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 19:18 → Mt 22:37–40; Mk 12:28–34 (Dwa wielkie przykazania)</strong>: Jak Pan Jezus połączył Pwt 6:5 i Kpł 19:18 w serce całego Prawa i Proroków?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 19:18 → Mt 5:43–48 (Miłość nieprzyjaciół)</strong>: Jakie ludzkie zniekształcenie przykazania z Kpł 19:18 obnażył Jezus w Kazaniu na Górze?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 19:18 → Rz 13:8–10; Ga 5:13–14 (Wypełnienie Prawa)</strong>: Co to znaczy, że ten, kto miłuje drugiego w Duchu Świętym, wypełnił Prawo?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 19:31 → Pwt 18:10–12; Iz 8:19–20 (Odrzucenie spirytyzmu)</strong>: Dlaczego Bóg stawia wyraźną granicę między modlitwą do żywego Stwórcy a wróżbiarstwem i wywoływaniem duchów?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 19:33–34 → Łk 10:25–37 (Kto jest moim bliźnim?)</strong>: Jak przypowieść o Miłosiernym Samarytaninie urzeczywistnia nakaz miłości wobec przybysza z Kpł 19:34?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 19:35–36 → Prz 11:1 (Sprawiedliwe wagi i miary)</strong>: Dlaczego rzetelność w wagach, finansach i umowach jest w Biblii sprawą duchową i radością PANA?</div>
      </div>
    </section>

    <!-- PRAWDA NA DZIŚ -->
    <section class="kc-card">
      <h2 class="text-2xl font-display font-bold text-white mb-4">Prawda na dziś — 8 zasad (co zmienia się w moim patrzeniu)</h2>
      <ul class="space-y-2.5 text-sm sm:text-base text-zinc-200 list-disc list-inside font-serif">
        <li>Świętość nie polega na ucieczce od ludzi — prawdziwa świętość wchodzi w poniedziałek, w pracę, zakupy, rozmowy i troskę o słabszych (Kpł 19:2).</li>
        <li>Moja pobożność jest wiarygodna wtedy, gdy zostawia „pokłosie” — konkretne miejsce, czas i wsparcie dla potrzebujących i obcych (Kpł 19:9–10).</li>
        <li>Uczciwa płaca na czas, brak plotek i rzetelna miara w pracy są częścią mojego posłuszeństwa Bogu, tak samo jak modlitwa (Kpł 19:11–16, 35–36).</li>
        <li>Gdy ktoś mnie zawiedzie, nie noszę w sercu cichego jadu urazy — rozmawiam szczerze i z miłością, szukając pokoju zamiast zemsty (Kpł 19:17–18; Mt 18:15).</li>
        <li>Szacunek dla rodziców i powstanie przed siwizną starszych są w moim domu widzialnym znakiem bojaźni Bożej (Kpł 19:3, 32).</li>
        <li>Nie szukam odpowiedzi w horoskopach, wróżbach ani zabobonach — moim jedynym światłem jest Słowo żywego Boga (Kpł 19:26, 31).</li>
        <li>Przybysz, słabszy, głuchy i ślepy mają we mnie obrońcę i bliźniego, bo sam zostałem ocalony z niewoli grzechu łaską Chrystusa (Kpł 19:14, 33–34).</li>
        <li>Świętość i miłość bliźniego rodzą się z dziękczynienia za krew Jezusa Mesjasza i z prowadzenia Ducha Świętego, a nie z dumnej chęci zasłużenia sobie na niebo (1 P 1:15–19; Ga 5:22).</li>
      </ul>
    </section>

    <!-- PYTANIA DO SERCA -->
    <section class="kc-card">
      <h2 class="text-2xl font-display font-bold text-white mb-4">Pomyśl — 8 pytań do serca</h2>
      <ol class="space-y-3 text-sm sm:text-base text-zinc-200 list-decimal list-inside font-serif">
        <li>Czy w Twoim myśleniu „świętość” kojarzyła się dotąd z chłodnym dystansem, czy z gorącym sercem dla Boga i ludzi z Kpł 19?</li>
        <li>Co w Twoim budżecie, czasie lub umiejętnościach może stać się w tym tygodniu „skrajem pola i pokłosiem” zostawionym dla ubogiego albo przybysza (Kpł 19:9–10)?</li>
        <li>Czy Twoje słowa w pracy i w domu przechodzą próbę Kpł 19:11–16 (brak kłamstwa, brak plotek, terminowe zobowiązania, ochrona słabszych)?</li>
        <li>Czy nosisz dziś w sercu ukrytą urazę lub chęć odwetu wobec kogoś, z kim zamiast cichej niechęci warto porozmawiać w duchu Kpł 19:17–18?</li>
        <li>W jaki sposób okazujesz codzienny szacunek swoim rodzicom oraz osobom starszym w Twoim otoczeniu (Kpł 19:3, 32)?</li>
        <li>Czy w Twoich nawykach, lekturach lub rozrywce nie pozostała żadna furtka dla przesądów, wróżb lub horoskopów, od których Bóg wzywa do pełnego oddzielenia (Kpł 19:26, 31)?</li>
        <li>Kto w Twoim otoczeniu jest dziś „przybyszem” lub człowiekiem z marginesu, któremu możesz okazać serdeczną miłość Jezusa (Kpł 19:34; Łk 10:36–37)?</li>
        <li>Jak świadomość, że zostałeś wykupiony drogocenną krwią Mesjasza (1 P 1:18–19), przemienia Twoją motywację do uczciwości i miłości w ten poniedziałek?</li>
      </ol>
    </section>

    <!-- QUIZ -->
    <section class="kc-card" id="quiz-section">
      <h2 class="text-2xl font-display font-bold text-white mb-2">Mały quiz wiedzy biblijnej (20 pytań)</h2>
      <p class="text-xs text-zinc-400 mb-6">Sprawdź swoją uważność z lektury: 20 Pytań z Kpł 19 (Biblia Christian Culture).</p>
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
        Dziewiętnasty rozdział Trzeciej Księgi Mojżeszowej przypomina nam na progu nowego tygodnia, że Bóg nie rozdziela wiary od codzienności. Ten sam PAN, który mówi: „Bądźcie święci, gdyż Ja, PAN, wasz Bóg, jestem święty” (Kpł 19:2, BCC), patrzy na nasze rozmowy, uczciwość w pracy, serce wolne od urazy, szacunek dla starszych i troskę o ubogich oraz przybyszów. W Jezusie Mesjaszu, który umiłował nas pierwszy i wykupił nas Swoją krwią (1 P 1:18–19), królewskie prawo miłości staje się nie ciężarem, lecz radosną drogą wolności!
      </p>
      <div class="p-4 rounded-xl bg-black/40 border border-brand-gold/30 mb-4">
        <p class="text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">Moja Decyzja — Osobiste Wyznanie:</p>
        <p class="font-serif italic text-sm sm:text-base text-white">
          „PANIE, mój święty Boże i Ojcze! Dziękuję Ci, że przez krew Jezusa Mesjasza powołałeś mnie do Twojej świętości i uwolniłeś od ciężaru urazy oraz egoizmu. Wyznaję przed Tobą każdą niesprawiedliwą miarę w sądach, każde ostre lub plotkarskie słowo i każdą chwilę obojętności wobec potrzebujących. W mocy Ducha Świętego wybieram dziś uczciwość w pracy, szacunek dla starszych, serce gotowe do przebaczenia i czynną miłość wobec mojego bliźniego oraz przybysza!”
        </p>
      </div>
      <textarea id="kc-input-decision" rows="3" placeholder="Zapisz swoją osobistą decyzję na dziś..." class="w-full rounded-xl bg-zinc-900/80 border border-brand-line p-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"></textarea>
    </section>

    <!-- MODLITWA -->
    <section class="kc-card border-amber-500/25 bg-amber-500/5">
      <h2 class="text-2xl font-display font-bold text-amber-300 mb-3">Modlitwa na 28 grudnia 2026 r.</h2>
      <div class="font-serif italic text-base sm:text-lg text-zinc-100 leading-relaxed space-y-3">
        <p>„Święty PANIE, Boże nasz i Ojcze w niebie! Dziękujemy Ci za trzydzieści siedem wersetów dziewiętnastego rozdziału Trzeciej Księgi Mojżeszowej — za światło, które prowadzi nas z miejsca modlitwy prosto w obowiązki poniedziałku.</p>
        <p>Przepraszamy Cię za każdą urazę noszoną w sercu, za niecierpliwe lub niesprawiedliwe słowa, za skąpstwo wobec potrzebujących i za każdy kompromis z przesądami lub nieuczciwością tego świata.</p>
        <p>Panie Jezu Mesjaszu, który doskonale umiłowałeś Ojca i bliźniego aż po krzyż, napełnij nas dziś Twoim Duchem Świętym, abyśmy szanowali rodziców i starszych, trzymali sprawiedliwą miarę w pracy i potrafili kochać bliźniego jak siebie samego — tak jak Ty nas umiłowałeś. Amen!”</p>
      </div>
    </section>

    <!-- ZADANIE NA DZIŚ & TWÓJ ZAPIS -->
    <section class="kc-card space-y-6">
      <div>
        <h2 class="text-2xl font-display font-bold text-white mb-2">Zadanie na dziś &amp; Twój Zapis (7 zadań taktycznych)</h2>
        <p class="text-sm text-zinc-300">Po przeczytaniu Kpł 19:1–37 (BCC) wykonaj dzisiejsze kroki formacji biblijnej:</p>
      </div>

      <div class="space-y-2.5 text-sm text-zinc-200 font-serif">
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 accent-amber-500" />
          <span>1. Przeczytaj uważnie wszystkie trzydzieści siedem wersetów Kpł 19:1–37 w przekładzie Biblia Christian Culture i zapamiętaj werset Kpł 19:18: „Nie mścij się i nie chowaj urazy do synów twojego ludu, lecz kochaj twojego bliźniego jak siebie samego. Ja jestem PAN.”</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 accent-amber-500" />
          <span>2. Przeczytaj Mt 22:34–40, Rz 13:8–10 oraz Ga 5:13–25, dziękując Jezusowi za wypełnienie Prawa i dar Ducha Świętego rodzącego miłość.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 accent-amber-500" />
          <span>3. Przeczytaj 1 P 1:13–25 oraz Jk 2:1–13, prosząc Boga o świętość w codziennym postępowaniu bez jakiejkolwiek stronniczości.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 accent-amber-500" />
          <span>4. Wykonaj dziś jeden konkretny gest „pokłosia” (Kpł 19:9–10, 34): pomóż cicho osobie potrzebującej, sąsiadowi, starszej osobie lub przybyszowi.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 accent-amber-500" />
          <span>5. Sprawdź swoje serce pod kątem urazy (Kpł 19:17–18): jeśli potrzebna jest szczera, pełna szacunku rozmowa lub modlitwa przebaczenia, podejmij ten krok już dziś.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 accent-amber-500" />
          <span>6. Podziel się na WhatsAppie lub Tablicy LUMINA wersetem Kpł 19:18 (BCC), zachęcając innych do świętości w codziennych sprawach tygodnia!</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 accent-amber-500" />
          <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 19 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.</span>
        </label>
      </div>

      <div class="grid sm:grid-cols-3 gap-3 text-sm text-zinc-200 pt-2 border-t border-brand-line">
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-read" class="mt-1 accent-amber-500" />
          <span>Przeczytałem cały fragment <a href="/mojabiblia?book=LEV&chapter=19" class="text-amber-300 underline hover:text-amber-200">Kpł 19</a> (BCC)</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-understood" class="mt-1 accent-amber-500" />
          <span>Zrozumiałem przesłanie o świętości i miłości bliźniego</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-apply" class="mt-1 accent-amber-500" />
          <span>Wprowadzam w życie w ten poniedziałek</span>
        </label>
      </div>

      <div>
        <label for="kc-input-learned" class="block text-xs font-semibold text-amber-300 uppercase tracking-wider mb-2">Czego nauczyłem się dzisiaj?</label>
        <textarea id="kc-input-learned" rows="3" placeholder="Zapisz swoją refleksję z Kpł 19 (zapisuje się lokalnie w Twojej przeglądarce)..." class="w-full rounded-xl bg-zinc-900/80 border border-brand-line p-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"></textarea>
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
          <span class="text-xs font-mono uppercase tracking-widest text-brand-gold font-bold block mb-2">JUTRO — 29 GRUDNIA 2026 R. (WTOREK)</span>
          <h3 class="text-xl font-bold text-white font-display mb-2">DZIEŃ ${NEXT_DAY} — ŚWIĘTOŚĆ ODDZIELENIA I PRZESTROGA PRZED BAŁWOCHWALSTWEM (KPŁ 20:1–27)</h3>
          <p class="text-sm text-zinc-300 font-serif leading-relaxed">Jutro we wtorek otworzymy dwudziesty rozdział Księgi Kapłańskiej — poważne ostrzeżenie przed kultem Molocha i okultyzmem oraz obietnicę przymierza: „Uświęcajcie się więc i bądźcie święci, gdyż Ja jestem PAN, wasz Bóg... Ja jestem PAN, który was uświęcam” (Kpł 20:7–8, BCC).</p>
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
    // ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 19:1–37 BCC) ──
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
        if (fb) fb.textContent = score === QUIZ_DATA.length ? 'Doskonała znajomość 19. rozdziału Księgi Kapłańskiej!' : 'Dobra robota! Warto jeszcze raz przejrzeć zaznaczone wersety.';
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
          const u = new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Trzecia Księga Mojżeszowa, rozdział 19, werset 18. Biblia Christian Culture.");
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
        opis: 'Kurs Codzienny Pisma Świętego — Dzień 89 (28 grudnia 2026). Trzecia Księga Mojżeszowa 19:1–37 (BCC): „Bądźcie święci” i miłość bliźniego w codzienności — praca, pokłosie dla ubogich, sprawiedliwe wagi, szacunek dla starszych i przybysza oraz wypełnienie Prawa w Jezusie Mesjaszu (Mt 22:37–40; Rz 13:8–10; 1 P 1:15–19).',
        tagi: ['lekcja 89', 'bądźcie święci', 'miłość bliźniego', 'kpł 19', 'kpł 19:2', 'kpł 19:18', 'mt 22:39', '1 p 1:16', 'księga kapłańska', 'bcc'],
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
