#!/usr/bin/env node
/**
 * Generator Dnia 85 Kursu Codziennego „Z Biblią za Pan Brat” (24 grudnia 2026 r., Czwartek)
 * KSIĘGA KAPŁAŃSKA — Rozdział 15 (Kpł 15:1–33, UBG-2025)
 *
 * Generuje komplet materiałów według Wytycznych GPT (12 obowiązkowych sekcji, 45 pkt egzegetycznych,
 * chrystocentryzm, studium porównawcze, 20 pytań quizu z odpowiedziami, decyzja, modlitwa, 7 zadań)
 * oraz Standardu Antigravity (pakiet 5 wersji rozważań, DOCX na Google Drive, Pulpit i do kolejki,
 * 4 ścieżki Clean URLs w Akademii oraz paczka bufora kolejka-publikacji/kurs-codzienny/2026-12-24/).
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
const DAY_NUM = 85;
const PREV_DAY = 84;
const NEXT_DAY = 86;
const DATE_STR = '2026-12-24';
const DATE_FORMATTED = '24 GRUDNIA 2026 R. (CZWARTEK)';
const DATE_SHORT_UPPER = '24 GRUDNIA 2026 • CZWARTEK';
const BOOK = 'KSIĘGA KAPŁAŃSKA';
const READING = 'Kpł 15:1–33';
const TITLE = 'ŚWIĘTOŚĆ ŹRÓDEŁ ŻYCIA I DOTYK WIARY';
const SUBTITLE =
  'Prawa oczyszczenia ciała, wody źródlanej i ochrony Przybytku Pańskiego pośród obozu — od ludzkiej słabości w Księdze Kapłańskiej 15 do uzdrawiającego dotknięcia szaty Jezusa w Ewangelii Marka 5:25–34 (Kpł 15:1–33; Hbr 10:22)';
const MEMORY_REF = 'Księga Kapłańska 15:13 (UBG)';
const MEMORY_VERSE_QUOTE =
  'A gdy chory na wyciek zostanie oczyszczony od swego wycieku, odliczy sobie siedem dni na swoje oczyszczenie, wypierze swe szaty i obmyje swoje ciało źródlaną wodą, i będzie czysty.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'Piętnasty rozdział Księgi Kapłańskiej liczy trzydzieści trzy wersety i z niezwykłą delikatnością, powagą oraz troską porządkuje temat ludzkiej fizjologii, chorób upływu, intymności małżeńskiej oraz czystości przed obliczem Boga (Kpł 15:1–33). Pismo Święte pokazuje, że sfera ciała i źródeł życia nie jest ani brudna sama w sobie, ani wyjęta spod Bożego spojrzenia: normalne współżycie małżeńskie (w. 18) i naturalny cykl kobiety (w. 19) nie są grzechem moralnym, lecz chwilową nieczystością obrzędową przypominającą o kruchości śmiertelnego ciała wobec absolutnej świętości Boga mieszkającego pośród obozu (w. 31). Rozdział zestawia cztery sytuacje — przewlekły wyciek mężczyzny (w. 1–15), zwykły wypływ nasienia i pożycie małżeńskie (w. 16–18), miesięczne krwawienie kobiety (w. 19–24) oraz wieloletni lub przedłużony upływ krwi (w. 25–30) — wskazując drogę oczyszczenia przez wodę źródlaną i ofiarę dwóch synogarlic lub gołębi ósmego dnia. W Nowym Testamencie cała ta teologia rozkwita w Ewangeliach: cierpiąca od dwunastu lat na upływ krwi kobieta z Ewangelii Marka 5:25–34 dotyka w wierze szaty Jezusa, a Jego świętość nie ulega skażeniu — przeciwnie, moc Żywego Boga natychmiast ją uzdrawia i czyni z niej umiłowaną córkę Królestwa!';

const IMG_FILENAME = 'kc_day_85_zrodla_zycia_dotyk_wiary.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2026) — Księga Kapłańska 15:1–33 (UBG)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const lev15 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bible/ubg-2025/LEV-015.json'), 'utf8'));
if (!lev15.verses || lev15.verses.length !== 33) {
  throw new Error(`Nieoczekiwana liczba wersetów w LEV-015.json: ${lev15.verses?.length}`);
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const buildVersesParagraphsHtml = () =>
  lev15.verses
    .map((v) => `          <p><sup class="text-amber-400 font-bold mr-1">${v.number}</sup>${escapeHtml(v.text.trim())}</p>`)
    .join('\n');

// ── WERSJA 1 (TTS): ZERO CYFR, ZERO ZNAKÓW MARKDOWNOWYCH ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Osiemdziesiąty Piąty

Czy zastanawiałeś się kiedyś, dlaczego w piętnastym rozdziale Księgi Kapłańskiej Bóg tak dokładnie reguluje kwestie ludzkiej cielesności, obmycia w wodzie źródlanej oraz ochrony Przybytku Pańskiego pośród obozu — i w jaki sposób te trzydzieści trzy wersety otwierają nam oczy na niezwykły cud uzdrowienia kobiety cierpiącej na krwotok, która z wiarą dotknęła szaty Pana Jezusa Chrystusa?

Zatrzymaj się na chwilę w ten czwartkowy poranek, dwudziestego czwartego grudnia dwa tysiące dwudziestego szóstego roku. Dzień przed pamiątką narodzin Zbawiciela stajemy przed prawdą o Bogu, który zamieszkał pośród swojego ludu. W trzydziestym pierwszym wersecie czytamy, że Pan pragnie chronić swój Przybytek, który jest wśród Izraela. Tato, dziękujemy Ci, że nie gardzisz naszą ludzką słabością i codziennością, lecz uczysz nas szacunku dla ciała, czystości sumienia i zaufania Twojej uzdrawiającej obecności!

Przeczytajmy ten rozdział z wielką uważnością i szacunkiem. Po pierwsze, w wersetach od pierwszego do piętnastego Bóg opisuje przewlekłą chorobę mężczyzny związaną z wyciekiem z ciała. Pismo Święte nie zostawia chorego w pogardzie, lecz wprowadza jasne zasady higieny sanitarnej i troski o sąsiadów: obmywanie rąk, pranie szat, rozbicie skażonego naczynia glinianego i opłukanie drewnianego. A gdy choroba ustąpi, po siedmiu dniach człowiek obmywa się w płynącej wodzie źródlanej i ósmego dnia przynosi dwie synogarlice lub dwa młode gołębie — prostą ofiarę dostępną także dla ubogiego!

Po drugie, w wersetach od szesnastego do dwudziestego czwartego dostrzegamy piękny, biblijny realizm wobec codziennego życia małżeńskiego i naturalnego cyklu kobiety. Normalne pożycie małżeńskie i comiesięczne krwawienie nie są tu nazwane grzechem moralnym! Obmycie wodą i oczekiwanie do wieczora przypominały Izraelowi, że Bóg jest dawcą wszelkiego życia, a ciało ludzkie — nawet w najbardziej intymnych chwilach — należy do świętego Stwórcy. W świecie starożytnego Wschodu narody czciły bożków płodności w wyuzdanych rytuałach, tymczasem Bóg Izraela otoczył intymność godnością, dyskrecją i czystością.

Po trzecie, w wersetach od dwudziestego piątego do trzydziestego trzeciego pojawia się sytuacja niezwykle dramatyczna: kobieta cierpiąca na wieloletni, nieustający upływ krwi. Według prawa wszystko, czego dotknęła, stawało się nieczyste aż do wieczora, a ona sama nie mogła wejść do Przybytku. I oto po wiekach w Ewangelii Marka w piątym rozdziale pojawia się kobieta cierpiąca na tę samą chorobę od dwunastu długich lat! Wydała cały majątek na lekarzy, a było coraz gorzej. Lecz gdy usłyszała o Jezusie, powiedziała w sercu: Jeśli dotknę choćby jego szaty, będę zdrowa! I wydarzyło się coś odwracającego cały dawny porządek: jej nieczystość nie splamiła Jezusa, lecz czystość i moc Boża z Jezusa natychmiast ją uzdrowiła! A On spojrzał na nią z miłością i nazwał ją swoją córką!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„A gdy chory na wyciek zostanie oczyszczony od swego wycieku, odliczy sobie siedem dni na swoje oczyszczenie, wypierze swe szaty i obmyje swoje ciało źródlaną wodą, i będzie czysty.” (Księga Kapłańska, rozdział piętnasty, werset trzynasty, Uwspółcześniona Biblia Gdańska)

Zadanie Taktyczne:
Przeczytaj dziś piętnasty rozdział Księgi Kapłańskiej oraz Ewangelię Marka, rozdział piąty, wersety od dwudziestego piątego do trzydziestego czwartego, a także List do Hebrajczyków, rozdział dziesiąty, werset dwudziesty drugi. Podziękuj Jezusowi za to, że Jego dotyk i krew oczyszczają nie tylko ciało, ale przede wszystkim ludzkie serce i sumienie!

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Panie Jezu Chryste, nasz Lekarzu i Święty Zbawicielu! Dziękujemy Ci, że w piętnastym rozdziale Księgi Kapłańskiej uczysz nas troski o czystość, godność i świętość naszego ciała jako Twojej świątyni. Dziękujemy Ci za wodę żywą Twojego Ducha oraz za tę wspaniałą prawdę z Ewangelii Marka, że żaden wstyd, żadna przewlekła niemoc ani żadne wykluczenie nie są silniejsze od Twojej miłości. Dotykamy dzisiaj wiarą Twojej szaty i prosimy: obmyj nasze serca, ulecz zranione relacje i spraw, aby w naszych domach zamieszkał Twój pokój w ten przedświąteczny czas. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Buduj swoje życie na fundamencie Słowa Bożego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Szanuj swoje ciało jako świątynię Ducha Świętego, strzeż czystości w małżeństwie i myślach oraz przyprowadzaj w modlitwie do Jezusa tych, którzy od lat zmagają się z ukrytym cierpieniem.

Błogosławieństwo:
Niech pokój Jezusa, czystość sumienia i strumień żywej wody Ducha Świętego napełnią dziś Twoje serce i cały Twój dom. Błogosławionego czwartku i pięknej Wigilii! Podaj dalej.`;

if (/\d/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera cyfry!');
}
if (/[*_#`]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera znaki Markdown!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 85 (24 grudnia 2026 r., Czwartek)
📖 Księga Kapłańska 15:1–33: Świętość Źródeł Życia i Dotyk Wiary

Czy wiesz, jak rozdział o nieczystości ciała w Kpł 15 przygotował scenę dla jednego z najczulszych cudów Jezusa — uzdrowienia kobiety cierpiącej od 12 lat na krwotok w Ewangelii Marka 5:25–34?

W 85. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) czytamy 15. rozdział Księgi Kapłańskiej (Kpł 15:1–33: https://polskieradio.cc/mojabiblia?book=LEV&chapter=15). Zobacz 3 filary tej lekcji:
1️⃣ Higiena, szacunek i woda źródlana (Kpł 15:1–15): Bóg chroni społeczność przed zakaźnymi wyciekami, nakazuje mycie rąk, pranie szat i obmycie w „wodzie żywej” (źródlanej), a ósmego dnia przyjmuje dwie synogarlice lub dwa gołębie — dar dostępny dla każdego!
2️⃣ Godność małżeństwa i rytmu życia (Kpł 15:16–24): Naturalne pożycie małżeńskie ani cykl kobiety nie są w Biblii grzechem moralnym! Obmycie przypominało o świętości Boga mieszkającego pośród obozu i chroniło przed pogańskim kultem płodności.
3️⃣ Od wykluczenia w Kpł 15:25–31 do dotyku wiary w Mk 5:25–34: Kobieta z wieloletnim upływem krwi była obrzędowo nieczysta i odizolowana od Przybytku. Gdy jednak w wierze dotknęła szaty Jezusa, Jej choroba nie splamiła Mesjasza — to Jego świętość ją uzdrowiła!

Jezus mówi dziś do Ciebie:
• „A gdy chory na wyciek zostanie oczyszczony od swego wycieku, odliczy sobie siedem dni na swoje oczyszczenie, wypierze swe szaty i obmyje swoje ciało źródlaną wodą, i będzie czysty.” (Kpł 15:13, UBG)
• „Córko, twoja wiara cię uzdrowiła, idź w pokoju i bądź uzdrowiona ze swojej choroby.” (Mk 5:34, UBG)

Zadanie Taktyczne:
• Czytaj: Kpł 15:1–33 oraz Mk 5:25–34, Hbr 10:22, 1 Kor 6:19–20 i 1 Tes 4:3–4.
• Wierz: Jezus nie boi się Twojej słabości ani wstydu — w Nim masz oczyszczenie sumienia i godność dziecka Bożego!
• Działaj: Przywitaj ten świąteczny wieczór w pokoju serca, czystości myśli i życzliwości wobec bliskich oraz samotnych.

Studiuj pełny tekst UBG, 10 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-85

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 85 (Kpł 15 / Mk 5:34): Krew i niemoc nie plamią Jezusa — Jego dotyk uzdrawia, a Przybytek Boga jest wśród nas! Czytaj: polskieradio.cc/akademia/kurscodzienny/dzien-85`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi dziedziniec przed wejściem do starożytnego Namiotu Spotkania o złotym świcie: krystaliczna woda źródlana przelewająca się przez kamienne naczynie do obmyć, dwie białe synogarlice oraz złoty promień światła na skraju lnianej szaty z niebieską nicią (Kpł 15:13–14, 31; Mk 5:27–34). Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 85: ŚWIĘTOŚĆ ŹRÓDEŁ ŻYCIA I DOTYK WIARY (KPŁ 15:1–33)”.

[INTRO: DLACZEGO BÓG MIESZKAJĄCY WŚRÓD NAS TROSZCZY SIĘ TAKŻE O CIAŁO?]
Noemi: Błogosławionego czwartku i pięknego poranka dwudziestego czwartego grudnia! Witamy Was serdecznie w studiu Christian Culture TV w osiemdziesiątym piątym dniu naszego kursu „Z Biblią za Pan Brat”. Wczoraj w Kpł 14 zobaczyliśmy wielką pieśń powrotu trędowatego do życia, a dziś otwieramy trzydzieści trzy wersety rozdziału piętnastego — fragmentu często pomijanego przy publicznym czytaniu, a kryjącego zdumiewające światło Ewangelii!
Sara: Witaj Noemi, witamy Was kochani widzowie! Rzeczywiście, Kpł 15 mówi wprost o męskiej i kobiecej fizjologii, o pożyciu małżeńskim, o przewlekłych wyciekach i krwotokach. Ktoś mógłby zapytać: po co w księdze świętości tak szczegółowe przepisy? Odpowiedź daje sam Bóg w wersecie 31: „gdy zanieczyszczają mój przybytek, który jest wśród nich”! Święty Bóg rozbił Swój Namiot w samym środku naszego ludzkiego życia — i uczy, że nasze ciało jest świętą przestrzenią, a nie prywatną własnością bez znaczenia!

[ANALIZA PROBLEMOWA: WODA ŻYWA, GODNOŚĆ MAŁŻEŃSTWA ORAZ CUD W EWANGELII MARKA 5]
Noemi: Zwróćmy uwagę na trzy kluczowe myśli tego rozdziału. Po pierwsze: Bóg odróżnia chorobę i naturalną fizjologię od grzechu! W wersetach 16–24 zwykłe pożycie małżeńskie i comiesięczny cykl kobiety nie wiążą się z żadną ofiarą za grzech — wymagają jedynie obmycia wodą i odpoczynku do wieczora (*erew*). Pismo Święte z jednej strony uczy szacunku oraz higieny (*majim chajjim* — woda źródlana z w. 13), a z drugiej strony chroni Izraela przed wulgarnymi kultami płodności sąsiednich narodów.
Sara: Po drugie: zobaczmy dramat z wersetów 25–30 — kobietę cierpiącą na przewlekły upływ krwi (*zow dam*) poza czasem miesięcznym! Przez cały czas choroby wszystko, czego dotknęła — posłanie, krzesło, drugi człowiek — stawało się nieczyste aż do wieczora. A teraz otwórzmy Ewangelię Marka 5:25–34! Kobieta cierpiąca na ten właśnie upływ krwi przez dwanaście lat wydała wszystko na lekarzy i była wykluczona ze społeczności. Podeszła w tłumie od tyłu i pomyślała: „Jeśli dotknę choćby jego szaty, będę zdrowa”. Według zwykłej logiki Kpł 15:27 to Jezus powinien stać się nieczysty aż do wieczora! Ale stało się coś dokładnie odwrotnego: święta moc Żywego Boga popłynęła z Jezusa do niej i w jednej sekundzie zamknęła źródło jej krwotoku!

[SŁOWO ROZKAZU: TWOJE CIAŁO JEST ŚWIĄTYNIĄ DUCHA ŚWIĘTEGO]
Noemi: Pan Jezus nie odepchnął tej kobiety za złamanie izolacji — odwrócił się, nazwał ją „Córką” i powiedział: „Córko, twoja wiara cię uzdrowiła, idź w pokoju” (Mk 5:34)! A List do Hebrajczyków 10:22 wzywa nas dziś na podstawie tych obmyć: „Zbliżmy się ze szczerym sercem, w pełni wiary, mając serca oczyszczone od złego sumienia i ciało obmyte czystą wodą”!
Sara: I w 1 Kor 6:19–20 Apostoł Paweł dodaje: „wasze ciało jest świątynią Ducha Świętego... Wysławiajcie więc Boga w waszym ciele i w waszym duchu”! W ten przedświąteczny dzień, wspominając przyjście Jezusa na świat, pamiętajmy: Ten, który stworzył ciało, sam przyjął ciało, aby nas oczyścić i zamieszkać w nas na wieki!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jakie trzy kroki podejmiemy dziś, 24 grudnia?
• Czytaj: Kpł 15:1–33 w UBG oraz Mk 5:25–34, Hbr 10:22 i 1 Kor 6:19–20.
• Wierz: żadna długoletnia rana, wstyd ani ludzka bezsilność nie powstrzyma łaski Jezusa, gdy wyciągasz ku Niemu rękę wiary!
• Działaj: okaż dziś czułość i szacunek najbliższym przy wigilijnym stole i otocz modlitwą tych, którzy cierpią w samotności!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się razem! Panie Jezu Chryste, Święty Boże, który zstąpiłeś do naszego obozu i zamieszkałeś wśród nas! Dziękujemy Ci, że znasz każdą naszą słabość, a w Twoich oczach ludzkie ciało, małżeństwo i źródła życia mają wielką godność.
Noemi: Dotykamy się dzisiaj wiarą Twojej szaty! Obmyj nasze serca ze złego sumienia, uświęć nasze myśli i ciała jako świątynię Ducha Świętego oraz wlej pokój w nasze domy na całe Święta. W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech świadomość, że Bóg jest z nami i dotyka nas z miłością, przyniesie Wam dzisiaj głęboki pokój i radość!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro, w Boże Narodzenie i w osiemdziesiątym szóstym dniu naszego kursu, otworzymy jeden z najsolenniejszych rozdziałów całej Biblii — szesnasty rozdział Księgi Kapłańskiej o Wielkim Dniu Pojednania (Jom Kippur), arcykapłanie wchodzącym za zasłonę i dwóch kozłach zapowiadających doskonałą ofiarę Jezusa Chrystusa (Kpł 16:1–34)!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: ŚWIĘTOŚĆ CIAŁA, WODA ŹRÓDLANA I CUD Z EWANGELII MARKA 5 — TEOLOGIA KPŁ 15:1–33
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 24 grudnia 2026 r.

Piętnasty rozdział Księgi Kapłańskiej (Kpł 15:1–33) zamyka wielki blok praw o czystości rytualnej (Kpł 11–15), bezpośrednio poprzedzając liturgię Dnia Pojednania w rozdziale szesnastym. Choć współczesnemu czytelnikowi przepisy o upływach fizjologicznych mogą wydawać się surowe lub wyłącznie sanitarne, wnikliwa analiza tekstu hebrajskiego odsłania głęboką teologię stworzenia, szacunku dla ludzkiej godności, ochrony małżeństwa przed pogańskim kultem płodności oraz bezpośrednie tło dla uzdrowienia kobiety z Ewangelii Marka 5:25–34.

1. Higiena społeczna, „woda żywa” i brak wstydu przed Stwórcą (Kpł 15:1–18)
> „A gdy chory na wyciek zostanie oczyszczony od swego wycieku, odliczy sobie siedem dni na swoje oczyszczenie, wypierze swe szaty i obmyje swoje ciało źródlaną wodą, i będzie czysty.” — Księga Kapłańska 15:13 (UBG)

Pierwsza część rozdziału dotyczy przewlekłego wycieku mężczyzny (*zow*, H2101) — prawdopodobnie zakaźnej infekcji układu moczowo-płciowego (w. 1–15) — oraz zwykłego wypływu nasienia i pożycia małżeńskiego (w. 16–18). W pierwszym przypadku prawo chroni otoczenie przed przenoszeniem choroby przez posłanie, siodło, nieumyte ręce czy porowate gliniane naczynia (w. 4–12). Po wyzdrowieniu wymagane było siedmiodniowe odczekanie, obmycie w płynącej „wodzie żywej” (*majim chajjim*, w. 13) oraz złożenie dwóch synogarlic lub gołębi ósmego dnia (w. 14–15). Natomiast w wersetach 16–18 normalne współżycie małżonków nie wiąże się z żadną ofiarą przebłagalną — wystarczy obmycie wodą i wieczorny odpoczynek. Pismo nie demonizuje seksualności w małżeństwie (por. Hbr 13:4), lecz wyznacza wyraźną granicę między codziennością biologiczną a liturgią Przybytku, chroniąc Izraela przed kananejskimi rytuałami sakralnej prostytucji.

2. Cykl kobiety, przewlekły krwotok i tło Ewangelii Marka 5:25–34 (Kpł 15:19–30)
> „Jeśli kobieta będzie miała upływ krwi przez wiele dni poza czasem swej nieczystości albo jeśli upływ krwi będzie trwał dłużej niż czas jej odłączenia, wtedy będzie nieczysta przez wszystkie dni upływu jej nieczystości jak w czasie jej odłączenia.” — Księga Kapłańska 15:25 (UBG)

Wersety 19–24 opisują comiesięczne oczyszczenie kobiety (*nidda*, H5079), również bez winy moralnej i bez ofiary ze zwierząt. Diametralnie inaczej wygląda sytuacja z wersetów 25–30: kobieta cierpiąca na patologiczny, wieloletni upływ krwi pozostawała w ciągłym stanie nieczystości obrzędowej, nie mogła uczestniczyć w zgromadzeniach przy Przybytku, a dotknięcie jej rzeczy przenosiło nieczystość aż do wieczora (w. 27). Właśnie ten przepis tłumaczy drżenie dwunastoletniej cierpiącej z Ewangelii Marka 5:25–34. Gdy ukradkiem dotknęła szaty Jezusa, według litery Kpł 15:27 to Nauczyciel miał stać się nieczysty. Stało się jednak odwrotnie: świętość Chrystusa okazała się silniejsza od ludzkiej niemocy — strumień krwi ustał natychmiast, a Jezus publicznie przywrócił jej godność słowami: „Córko, twoja wiara cię uzdrowiła, idź w pokoju” (Mk 5:34, UBG).

3. Cel całego rozdziału: Przybytek Świętego Boga pośród ludu (Kpł 15:31–33)
> „Tak będziecie odłączać synów Izraela od ich nieczystości, aby nie pomarli w swojej nieczystości, gdy zanieczyszczają mój przybytek, który jest wśród nich.” — Księga Kapłańska 15:31 (UBG)

Werset 31 podaje teologiczny klucz do całego rozdziału: troska o czystość nie wynika z odrazy Boga do ludzkiego ciała, lecz z faktu, że Najświętszy Bóg wybrał zamieszkanie *pośród* swojego ludu (*miszkan*, H4908). W Nowym Przymierzu tę obecność dopełnia Chrystus — Immanuel (J 1:14) — oraz zamieszkanie Ducha Świętego w wierzących, których ciała stają się żywą świątynią Boga (1 Kor 6:19–20; Hbr 10:22).

📌 PODSUMOWANIE REDAKCYJNE CCN:
Księga Kapłańska 15:1–33 uczy, że świętość Boga obejmuje także najbardziej dyskretne obszary ludzkiego ciała, małżeństwa i zdrowia — a w Jezusie Chrystusie Boża czystość nie ucieka przed naszą słabością, lecz leczy ją jednym dotykiem wiary.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

// ── QUIZ: 20 PYTAŃ Z KPŁ 15:1–33 (100% ZGODNE Z UBG-2025, ZRÓŻNICOWANE ODPOWIEDZI) ──
const quizItems = [
  {
    q: '1. Ile wersetów liczy 15. rozdział Księgi Kapłańskiej?',
    a: ['33 wersety', '20 wersetów', '45 wersetów', '57 wersetów'],
    c: 0,
    note: 'Kpł 15:1–33 składa się z 33 wersetów o czystości ciała i ochronie Przybytku.',
  },
  {
    q: '2. Do kogo przemówił PAN na początku 15. rozdziału Księgi Kapłańskiej (Kpł 15:1)?',
    a: ['Wyłącznie do Jozuego', 'Do Mojżesza i Aarona', 'Do starszych pokolenia Judy', 'Do Miriam i Aarona'],
    c: 1,
    note: 'Kpł 15:1: „Potem PAN powiedział do Mojżesza i Aarona”.',
  },
  {
    q: '3. Na czym polegała nieczystość mężczyzny z Kpł 15:2–3?',
    a: [
      'Na zjedzeniu zakazanego owocu',
      'Na dotknięciu suchego kamienia',
      'Na tym, że jego ciało wypuszczało wyciek albo zatrzymywało wyciek',
      'Na pracy fizycznej w polu',
    ],
    c: 2,
    note: 'Kpł 15:3 obejmuje zarówno sączenie się wycieku, jak i jego patologiczne zatrzymanie.',
  },
  {
    q: '4. Co stawało się z posłaniem i każdym przedmiotem, na którym siedział mężczyzna chory na wyciek (Kpł 15:4)?',
    a: [
      'Pozostawały zawsze czyste',
      'Należało je spalić ogniem tego samego dnia',
      'Przekazywano je sąsiadom',
      'Stawały się nieczyste',
    ],
    c: 3,
    note: 'Kpł 15:4 ostrzega przed przenoszeniem zakażenia poprzez posłanie i siedzisko chorego.',
  },
  {
    q: '5. Co musiał uczynić człowiek, który dotknął posłania lub ciała chorego na wyciek (Kpł 15:5–7)?',
    a: [
      'Wyprać swoje szaty, umyć się w wodzie i pozostać nieczysty aż do wieczora',
      'Opuścić obóz na czterdzieści dni',
      'Złożyć w ofierze trzy owce',
      'Ogolić głowę i brodę',
    ],
    c: 0,
    note: 'Kpł 15:5–7 nakazuje proste i skuteczne środki higieny: pranie szat, kąpiel i odczekanie do wieczora.',
  },
  {
    q: '6. Kiedy dotknięcie przez mężczyznę chorego na wyciek czyniło drugą osobę nieczystą według Kpł 15:11?',
    a: [
      'Tylko w dzień szabatu',
      'Gdy chory dotknął kogoś, nie umywszy wcześniej swoich rąk w wodzie',
      'Wyłącznie w czasie podróży na wielbłądzie',
      'Tylko wtedy, gdy rozmawiał głośno',
    ],
    c: 1,
    note: 'Kpł 15:11 podkreśla znaczenie mycia rąk w wodzie dla ochrony zdrowia innych osób.',
  },
  {
    q: '7. Jak należało postąpić z naczyniem glinianym i z naczyniem drewnianym dotkniętym przez chorego na wyciek (Kpł 15:12)?',
    a: [
      'Oba wyrzucić na pustynię',
      'Gliniane umyć w wodzie, a drewniane spalić',
      'Naczynie gliniane miało być stłuczone, a każde drewniane naczynie umyte wodą',
      'Oba pomazać oliwą',
    ],
    c: 2,
    note: 'Porowata glina wchłaniała skażenie bez możliwości pełnego umycia, dlatego naczynie gliniane tłuczono (Kpł 15:12).',
  },
  {
    q: '8. Ile dni odliczał uzdrowiony z wycieku po wyzdrowieniu i w jakiej wodzie obmywał swoje ciało (Kpł 15:13)?',
    a: [
      'Trzy dni; w słonej wodzie morskiej',
      'Dziesięć dni; w ciepłej wodzie z misy',
      'Czternaście dni; w wodzie deszczowej',
      'Siedem dni; wyprał szaty i obmył swoje ciało źródlaną wodą',
    ],
    c: 3,
    note: 'Kpł 15:13: „odliczy sobie siedem dni na swoje oczyszczenie, wypierze swe szaty i obmyje swoje ciało źródlaną wodą, i będzie czysty”.',
  },
  {
    q: '9. Jaką ofiarę przynosił uzdrowiony z wycieku ósmego dnia przed wejście do Namiotu Zgromadzenia (Kpł 15:14–15)?',
    a: [
      'Dwie synogarlice albo dwa młode gołębie — jedną na ofiarę za grzech, a drugą na całopalenie',
      'Jednego byka i dziesięć baranków',
      'Złoty kadzielnik i kadzidło',
      'Siedem kozłów ofiarnych',
    ],
    c: 0,
    note: 'Bóg wyznaczył prostą i dostępną nawet dla ubogich ofiarę dwóch ptaków (Kpł 15:14–15).',
  },
  {
    q: '10. Co nakazywało prawo w przypadku zwykłego wypływu nasienia lub małżeńskiego pożycia (Kpł 15:16–18)?',
    a: [
      'Złożenie ofiary ze zwierząt przez siedem dni',
      'Obmycie całego ciała w wodzie, wypranie skażonej szaty lub skóry i pozostanie nieczystym aż do wieczora',
      'Opuszczenie obozu na miesiąc',
      'Zakaz spożywania chleba przez trzy dni',
    ],
    c: 1,
    note: 'Kpł 15:16–18 nie nakazuje tu żadnej ofiary za grzech — małżeńska bliskość nie jest grzechem, lecz wymagała obmycia przed kultem.',
  },
  {
    q: '11. Ile dni trwała obrzędowa nieczystość kobiety w czasie jej zwykłego miesięcznego upływu krwi (Kpł 15:19)?',
    a: ['Trzy dni', 'Czternaście dni', 'Siedem dni', 'Trzydzieści dni'],
    c: 2,
    note: 'Kpł 15:19: „przez siedem dni będzie w swojej nieczystości”.',
  },
  {
    q: '12. Do jakiej pory był nieczysty ktoś, kto dotknął posłania lub siedziska kobiety w czasie jej zwykłego cyklu (Kpł 15:21–23)?',
    a: [
      'Przez siedem lat',
      'Przez trzy dni',
      'Przez cały miesiąc',
      'Aż do wieczora (po wypraniu szat i obmyciu wodą)',
    ],
    c: 3,
    note: 'Kpł 15:21–23 wskazuje na obmycie wodą, pranie szat i ustanie nieczystości wraz z wieczorem.',
  },
  {
    q: '13. Co mówi Kpł 15:24 o mężczyźnie, który położył się z kobietą w czasie jej nieczystości miesięcznej?',
    a: [
      'Będzie on nieczysty przez siedem dni, a każde posłanie, na którym się położy, będzie nieczyste',
      'Nie podlega żadnej uwadze prawa',
      'Będzie nieczysty tylko przez jedną godzinę',
      'Musi natychmiast opuścić swoje plemię na zawsze',
    ],
    c: 0,
    note: 'Kpł 15:24 chroni kobietę i uczy mężczyznę powściągliwości oraz troski o jej zdrowie (por. Kpł 18:19).',
  },
  {
    q: '14. Czym różniła się sytuacja opisana w Kpł 15:25 od zwykłego cyklu miesięcznego?',
    a: [
      'Dotyczyła wyłącznie dzieci w obozie',
      'Kobieta miała upływ krwi przez wiele dni poza czasem swej nieczystości lub dłużej niż czas odłączenia',
      'Dotyczyła jedynie podróży morskich',
      'Trwała zawsze dokładnie jeden dzień',
    ],
    c: 1,
    note: 'Kpł 15:25 opisuje przewlekły, nienaturalny krwotok trwający poza zwykłym okresem.',
  },
  {
    q: '15. Jak długo kobieta z przewlekłym upływem krwi pozostawała w stanie nieczystości obrzędowej (Kpł 15:25)?',
    a: [
      'Tylko pierwszego ranka',
      'Zawsze dokładnie siedem godzin',
      'Przez wszystkie dni upływu swojej nieczystości, tak jak w czasie odłączenia',
      'Wyłącznie w święta pielgrzymie',
    ],
    c: 2,
    note: 'Przewlekły upływ utrzymywał kobietę w długotrwałej izolacji od Namiotu Zgromadzenia (Kpł 15:25–27).',
  },
  {
    q: '16. Co miała uczynić kobieta, gdy została oczyszczona z przewlekłego upływu krwi (Kpł 15:28–30)?',
    a: [
      'Nie czynić nic i natychmiast wejść do Miejsca Najświętszego',
      'Przynieść dwanaście wołów',
      'Złożyć w ofierze złoty pierścień',
      'Odliczyć sobie siedem dni, a ósmego dnia przynieść kapłanowi dwie synogarlice lub dwa młode gołębie',
    ],
    c: 3,
    note: 'Kpł 15:28–30 zapewnia jej tę samą drogę pojednania i powrotu do społeczności co mężczyźnie z w. 13–15.',
  },
  {
    q: '17. Jaki jest główny powód teologiczny wszystkich przepisów tego rozdziału podany w Kpł 15:31?',
    a: [
      'Aby nie pomarli w swojej nieczystości, gdy zanieczyszczają Przybytek PANA, który jest wśród nich',
      'Aby kapłani mieli więcej pracy w sądzie',
      'Aby podzielić Izraelitów na lepszych i gorszych',
      'Aby całkowicie zakazać małżeństw w Izraelu',
    ],
    c: 0,
    note: 'Kpł 15:31 ukazuje klucz: święty Bóg mieszka w swoim Przybytku pośród swojego ludu.',
  },
  {
    q: '18. Która historia z Ewangelii stanowi bezpośrednie wypełnienie i odwrócenie prawa z Kpł 15:25–27?',
    a: [
      'Budowa wieży w Siloe',
      'Uzdrowienie kobiety cierpiącej od dwunastu lat na upływ krwi po dotknięciu szaty Jezusa (Mk 5:25–34)',
      'Wesele w Kanie Galilejskiej',
      'Rozmnożenie chleba na pustkowiu',
    ],
    c: 1,
    note: 'Kobieta z Mk 5:25–34 cierpiała dokładnie na upływ krwi z Kpł 15:25 — dotknięcie Jezusa nie splamiło Go, lecz uzdrowiło ją natychmiast!',
  },
  {
    q: '19. Co uczynił Pan Jezus, gdy uzdrowiona kobieta drżąca ze strachu upadła przed Nim i wyznała prawdę (Mk 5:33–34)?',
    a: [
      'Skarcił ją za wyjście z domu i odesłał na kwarantannę',
      'Odmówił rozmowy przed całym tłumem',
      'Nazwał ją „Córką” i powiedział: „twoja wiara cię uzdrowiła, idź w pokoju”',
      'Kazał uczniom oddalić ją od łodzi',
    ],
    c: 2,
    note: 'Mk 5:34 pokazuje czułość Mesjasza, który przywraca godność i pełny pokój.',
  },
  {
    q: '20. Jak List do Hebrajczyków 10:22 oraz 1 Kor 6:19–20 stosują naukę Kpł 15 do życia wierzących w Nowym Przymierzu?',
    a: [
      'Nakazują codzienne składanie gołębi przed domem',
      'Twierdzą, że ciało ludzkie nie ma już żadnego znaczenia',
      'Uczą, że czystość dotyczy wyłącznie starych budynków z kamienia',
      'Wzywają, by zbliżać się do Boga z sercem oczyszczonym od złego sumienia i ciałem obmytym czystą wodą, pamiętając, że nasze ciało jest świątynią Ducha Świętego',
    ],
    c: 3,
    note: 'Hbr 10:22 i 1 Kor 6:19–20 łączą duchowe obmycie krwią Chrystusa z godnością naszego ciała jako świątyni Ducha Świętego.',
  },
];

// ── PEŁNA LEKCJA TEKSTOWA (DOCX + ARCHIWUM TXT — 12 OBOWIĄZKOWYCH SEKCJI, 45 PKT EGZEGEZY) ──
const lessonDocxText = `Z BIBLIĄ ZA PAN BRAT — DZIEŃ ${DAY_NUM} (${DATE_FORMATTED})
${BOOK}: ${READING} — ${TITLE}
Werset pamięciowy: ${MEMORY_VERSE}

ZANIM OTWORZYSZ BIBLIĘ — PODRÓŻ PRZEZ 66 KSIĄG PISMA ŚWIĘTEGO
Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie 66 ksiąg Pisma Świętego — rozdział po rozdziale, dzień po dniu. Dziś jest Dzień ${DAY_NUM} (${DATE_FORMATTED}): otwieramy piętnasty rozdział Księgi Kapłańskiej (${READING}). Po rozdziałach o pokarmach (Kpł 11), macierzyństwie (Kpł 12) i trądzie (Kpł 13–14) Bóg dotyka dziś jednej z najbardziej intymnych, a zarazem często przemilczanych dziedzin ludzkiego życia: zdrowia fizjologicznego, czystości seksualnej, cyklu kobiety oraz przewlekłych chorób upływu. Klucz całego rozdziału kryje się w wersecie 31: święty Bóg mieszka w Swoim Przybytku pośród swojego ludu! Właśnie w tle Kpł 15:25–30 rozgrywa się w Ewangelii Marka 5:25–34 jeden z najbardziej poruszających cudów Jezusa — uzdrowienie kobiety cierpiącej od dwunastu lat na krwotok, która z wiarą dotknęła Jego szaty!

TEKST PISMA ŚWIĘTEGO — ${READING} (UBG-2025)
${lev15.verses.map((v) => `${v.number} ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (KPŁ 15:1–33)
• H2100 — זוּב (zuw): płynąć, wyciekać, mieć upływ z ciała (Kpł 15:2, 19, 25).
• H2101 — זוֹב (zow): wyciek, upływ cielesny — chorobowy lub krwisty (Kpł 15:2–3, 13, 25).
• H2930 — טָמֵא (tame): być nieczystym obrzędowo, niezdolnym do wejścia do Przybytku przed oczyszczeniem (Kpł 15:2, 5, 16, 19).
• H4904 — מִשְׁכָּב (miszkaw): posłanie, łoże — miejsce odpoczynku i potencjalnego przenoszenia zakażenia (Kpł 15:4–5, 20–26).
• H3526 — כָּבַס (kabas): prać, dokładnie oczyszczać szaty w wodzie (Kpł 15:5–8, 13, 17, 21).
• H7364 — רָחַץ (rachac): obmywać ciało wodą dla przywrócenia czystości (Kpł 15:5–8, 13, 16, 18).
• H4325 / H2416 — מַיִם חַיִּים (majim chajjim): woda źródlana / „woda żywa”, płynąca (Kpł 15:13; por. J 7:38).
• H5079 — נִדָּה (nidda): odłączenie, okresowa nieczystość miesięczna kobiety (Kpł 15:19–26).
• H4908 — מִשְׁכָּן (miszkan): Przybytek, Namiot mieszkania Boga pośród ludu (Kpł 15:31).
• H3722 — כָּפַר (kipper): dokonać przebłagania i przywrócić do społeczności z Bogiem (Kpł 15:15, 30).

ANALIZA EGZEGETYCZNA & FORMACJA TEOLOGICZNA (5 CZĘŚCI, 45 PUNKTÓW)

CZĘŚĆ I. CHOROBA WYCIEKU, OCHRONA BLIŹNICH I WODA ŹRÓDLANA (KPŁ 15:1–15)
1. Kpł 15:1: „Potem PAN powiedział do Mojżesza i Aarona” — Bóg nie wstydzi się mówić o ludzkim ciele; to On je stworzył i ustanowił mądre granice dla naszego dobra.
2. Kpł 15:2: „Jeśli mężczyzna ma wyciek (zow, H2101) ze swego ciała, to jest on nieczysty” — dotyczy przewlekłej, chorobowej wydzieliny (infekcji), odróżnionej od zwykłego pożycia (w. 16–18).
3. Kpł 15:3: Nieczystość trwa zarówno wtedy, gdy ciało „wypuszcza wyciek”, jak i gdy chorobowo „zatrzymuje wyciek” — objaw choroby uczy pokory wobec kruchości naszego ciała po upadku (Rdz 3).
4. Kpł 15:4–6: Posłanie (miszkaw, H4904) i siedzisko chorego przenosiły nieczystość — w świecie pozbawionym antybiotyków Boże prawo chroniło obóz przed epidemiami zakażeń!
5. Kpł 15:7–10: Dotknięcie chorego, jego śliny lub siodła wymagało wyprania szat (kabas, H3526), obmycia wodą (rachac, H7364) i odczekania do wieczora — szacunek dla wspólnoty wymaga ostrożności i higieny.
6. Kpł 15:11: „Każdy też, kogo dotknie chory na wyciek, który nie umył swoich rąk w wodzie...” — Biblia wyprzedziła współczesną medycynę o tysiące lat, nakazując mycie rąk w bieżącej wodzie!
7. Kpł 15:12: „A naczynie gliniane, którego dotknie chory na wyciek, będzie stłuczone, a każde drewniane naczynie będzie umyte wodą” — porowata glina wchłania drobnoustroje, natomiast twarde drewno dało się dokładnie opłukać.
8. Kpł 15:13: „odliczy sobie siedem dni na swoje oczyszczenie, wypierze swe szaty i obmyje swoje ciało źródlaną wodą (majim chajjim), i będzie czysty” — sama stojąca woda nie wystarcza; potrzebna jest świeża, płynąca woda życia!
9. Kpł 15:14: „Ósmego dnia weźmie sobie dwie synogarlice albo dwa młode gołębie, przyjdzie przed PANA do wejścia do Namiotu Zgromadzenia” — znowu dzień ósmy jako dzień powrotu i odnowy (por. Kpł 14:10).
10. Kpł 15:15: „jednego na ofiarę za grzech, a drugiego na ofiarę całopalną. Tak dokona kapłan przebłagania (kipper, H3722)” — nawet po uzdrowieniu fizycznym człowiek wraca do społeczności przez pojednanie przed obliczem Boga.
11. Kpł 15:1–15: Uderza fakt, że w tym przypadku chory nie musiał mieszkać „poza obozem” jak w Kpł 13, lecz z dyscypliną higieny pozostawał w domu — Boże prawo łączy realizm sanitarny z troską o więzi rodzinne.

CZĘŚĆ II. ŚWIĘTOŚĆ MAŁŻEŃSTWA I MĘSKIEJ CZYSTOŚCI W CODZIENNOŚCI (KPŁ 15:16–18)
12. Kpł 15:16: „Jeśli mężczyźnie wypłynie nasienie obcowania, obmyje w wodzie całe swe ciało i będzie nieczysty aż do wieczora” — nawet fizjologiczny wypływ bez obecności drugiej osoby przypomina o potrzebie obmycia przed zbliżeniem do sfery sakralnej.
13. Kpł 15:17: „Każda też szata i każda skóra, na których będzie nasienie obcowania, będą wyprane wodą i będą nieczyste aż do wieczora” — uczy czystości zewnętrznej i porządku w życiu osobistym.
14. Kpł 15:18: „Dotyczy to także kobiety, z którą obcuje mężczyzna mający wypływ nasienia obcowania: oboje umyją się w wodzie i będą nieczyści aż do wieczora” — uwaga! Nie ma tu żadnej ofiary za grzech, żadnego potępienia, żadnego zawstydzania!
15. Kpł 15:18: Dlaczego małżonkowie są „nieczyści aż do wieczora”? Nie dlatego, że zbliżenie małżeńskie jest grzechem — przecież Bóg sam je pobłogosławił w Rdz 1:28 i nazwał „jednym ciałem” w Rdz 2:24 (por. Hbr 13:4)!
16. Kpł 15:16–18: Czasowe oddzielenie od Przybytku do wieczora stanowiło potężną barierę przeciwko kananejskim kultom płodności, gdzie seksualność mieszano ze świątynnym bałwochwalstwem.
17. Kpł 15:16–18: Uczy także, że każde wyjście życiodajnej energii ze śmiertelnego ciała przypomina o naszym stanie po upadku i kieruje wzrok ku Bogu, który jest nieskażonym Źródłem Życia.
18. Kpł 15:16–18: Dla mężczyzny to lekcja samoopanowania i czystości: w Chrystusie „każdy z was umiał utrzymać swoje naczynie w świętości i poszanowaniu” (1 Tes 4:3–5).

CZĘŚĆ III. CYKLICZNY RYTUAŁ KOBIETY I OCHRONA JEJ GODNOŚCI (KPŁ 15:19–24)
19. Kpł 15:19: „A jeśli kobieta ma upływ, a jest to upływ krwi z jej ciała, to przez siedem dni będzie w swojej nieczystości (nidda, H5079)” — comiesięczny rytm ciała kobiety jest zjawiskiem naturalnym, nie wymagającym ofiary za grzech.
20. Kpł 15:19–23: Krew w Biblii jest nośnikiem życia (Kpł 17:11); jej utrata jest symbolem przemijania i śmiertelności, stąd siedmiodniowa przerwa w kulcie świątynnym i codzienne reguły ostrożności wokół posłania i siedziska.
21. Kpł 15:19–23: W praktyce to prawo chroniło kobietę w starożytnym domu: zapewniało jej siedem dni wytchnienia, poszanowania jej prywatności i ochrony przed ciężkimi pracami lub naciskiem otoczenia.
22. Kpł 15:21–23: Dotknięcie posłania lub siedziska kobiety nie wymagało złożenia ofiary ani wygnania — wystarczało pranie szat, obmycie wodą i wieczór jako naturalny koniec dnia.
23. Kpł 15:24: „A jeśli mężczyzna położy się z nią, a jej nieczystość będzie na nim, to będzie on nieczysty przez siedem dni” — prawo jednoznacznie wymagało od męża szacunku, delikatności i cierpliwości wobec cyklu żony (por. Kpł 18:19; 1 P 3:7).
24. Kpł 15:19–24: Zarówno mężczyzna (w. 16–18), jak i kobieta (w. 19–24) są objęci symetryczną troską Boga — Pismo Święte nie obarcza wyłącznie kobiety ciężarem cielesności, lecz uczy oboje wzajemnej czci.
25. Kpł 15:19–24: Zwykłe cykle życia ludzkiego kończyły się po upływie czasu bez przebłagania krwią zwierząt — dopiero długotrwałe, chorobowe rozregulowanie krwi (w. 25–30) domagało się ofiary na ołtarzu.

CZĘŚĆ IV. PRZEWLEKŁY KRWOTOK, ÓSMY DZIEŃ I OCHRONA PRZYBYTKU (KPŁ 15:25–33)
26. Kpł 15:25: „Jeśli kobieta będzie miała upływ krwi przez wiele dni poza czasem swej nieczystości... będzie nieczysta przez wszystkie dni upływu jej nieczystości” — opis ciężkiej, przewlekłej choroby krwotocznej, pozbawiającej sił i dostępu do zgromadzenia.
27. Kpł 15:26–27: Posłanie, krzesło i każdy przedmiot stawały się nieczyste każdego dnia choroby — pomyśl, jak samotna musiała czuć się kobieta cierpiąca na taką dolegliwość przez lata!
28. Kpł 15:28: „A gdy będzie oczyszczona ze swego upływu, odliczy sobie siedem dni, a potem będzie czysta” — ten sam schemat pełnego siedmiodniowego potwierdzenia zdrowia co w w. 13.
29. Kpł 15:29–30: „A dnia ósmego weźmie sobie dwie synogarlice lub dwa młode gołębie i przyniesie je kapłanowi... tak dokona kapłan przebłagania za nią przed PANEM” — najniższa, najbardziej przystępna ofiara bez względu na zamożność.
30. Kpł 15:31: „Tak będziecie odłączać synów Izraela od ich nieczystości, aby nie pomarli w swojej nieczystości, gdy zanieczyszczają mój przybytek, który jest wśród nich” — oto serce teologii całego rozdziału!
31. Kpł 15:31: Słowo „mój przybytek” (miszkan, H4908) oznacza miejsce stałego zamieszkania Boga pośród Jego ludu (por. Wj 25:8). Świętość nie jest daleką abstrakcją — Bóg jest pośród nas!
32. Kpł 15:31: Lekceważenie granicy między naszym upadłym stanem a Bożą świętością prowadziło do duchowej śmierci (por. Kpł 10:1–3) — dlatego zasady czystości były w istocie aktem miłosierdzia chroniącym życie Izraela!
33. Kpł 15:32–33: Uroczyste podsumowanie czterech kategorii (przewlekły wyciek mężczyzny, wypływ nasienia, cykl kobiety, przewlekły upływ kobiety oraz współżycie w czasie nieczystości) zamyka cały blok praw czystości z Kpł 11–15.
34. Kpł 15:32–33: Pięć rozdziałów (Kpł 11–15) prowadzi bezpośrednio do rozdziału 16 (Wielki Dzień Pojednania), ucząc, że człowiek sam z siebie nie usunie wszystkich codziennych skażeń — potrzebuje Arcykapłana i doskonałej ofiary!
35. Kpł 15:1–33: Boże Słowo nie zamyka oczu na medyczne, higieniczne ani intymne realia życia — uświęca codzienność, wyprowadzając ją ze sfery tabu i wstydu przed oblicze łaskawego Stwórcy.
36. Kpł 15:1–33: Kto szanuje ciało stworzone przez Boga, ten uczy się także wdzięczności za dar życia i zdrowia każdego dnia.

CZĘŚĆ V. CHRYSTOCENTRYZM — DOTYK WIARY, RZEKI WODY ŻYWEJ I ŚWIĄTYNIA DUCHA (KPŁ 15 → NOWY TESTAMENT)
37. Mk 5:25–28; Łk 8:43–44; Mt 9:20–22: Kobieta cierpiąca od dwunastu lat na upływ krwi z Kpł 15:25 wydała wszystko na lekarzy i nie śmiała prosić wprost — podeszła od tyłu i powiedziała: „Jeśli dotknę choćby jego szaty, będę zdrowa”!
38. Mk 5:29–30; Kpł 15:27: Według prawa dotknięcie kobiety z upływem krwi czyniło czystego nieczystym aż do wieczora. Tymczasem przy dotknięciu Jezusa następuje święte odwrócenie: moc wyszła z Niego, wysuszyła źródło krwotoku i nieczystość nie dotknęła Zbawiciela!
39. Mk 5:33–34: Gdy drżąca ze strachu wyznała całą prawdę, Jezus nie potępił jej za wejście w tłum, lecz nazwał ją jedyną w Ewangeliach osobą określoną czułym słowem „Córko”: „Córko, twoja wiara cię uzdrowiła, idź w pokoju i bądź uzdrowiona ze swojej choroby”!
40. J 1:14; Kpł 15:31: Jak Przybytek (miszkan) stał pośród obozu Izraela, tak „Słowo stało się ciałem i zamieszkało (dosł. rozbiło namiot) wśród nas” — Jezus jest Bogiem z nami, który nie ucieka przed naszą słabością!
41. J 7:37–39; Ez 36:25: Zapowiedź „wody źródlanej / żywej” z Kpł 15:13 wypełnia się w obietnicy Ducha Świętego i nowego serca: „I pokropię was czystą wodą, i będziecie czyści” (Ez 36:25) oraz „rzeki wody żywej popłyną z jego wnętrza” (J 7:38)!
42. Hbr 10:19–22: Autor Listu do Hebrajczyków nawiązuje wprost do obmyć kapłańskich i Kpł 15: „Zbliżmy się ze szczerym sercem, w pełni wiary, mając serca oczyszczone od złego sumienia i ciało obmyte czystą wodą”!
43. 1 Kor 6:19–20; Hbr 13:4: Skoro „wasze ciało jest świątynią Ducha Świętego... Wysławiajcie więc Boga w waszym ciele i w waszym duchu”, to biblijna troska o czystość w małżeństwie i powstrzymanie się od nierządu jest wyrazem miłości do Zbawiciela, który nas drogo kupił!
44. 2 Kor 7:1; 1 J 1:7: „oczyśćmy się z wszelkiego brudu ciała i ducha, dopełniając uświęcenia w bojaźni Bożej” (2 Kor 7:1), pamiętając, że nie rytuały wody, lecz „krew Jezusa Chrystusa, jego Syna, oczyszcza nas z wszelkiego grzechu” (1 J 1:7).
45. Ap 21:3–4; Ap 22:1–2: W Nowym Jeruzalem wypełni się ostatecznie obietnica Kpł 15:31: „Oto przybytek Boga z ludźmi, i zamieszka z nimi”, popłynie czysta rzeka wody życia, a wszelka choroba, łza i ból przeminą na wieki!

JEZUS W CENTRUM — 6 WGLĄDÓW CHRYSTOCENTRYCZNYCH
1. Jezus Chrystus — Ten, Którego Świętość Pokonuje Każdą Nieczystość (Kpł 15:25–27; Mk 5:27–29): Kobieta z krwotokiem nie przekazała Mu swojej niemocy; to Jego życiodajna moc natychmiast ją uzdrowiła!
2. Jezus Chrystus — Przyjaciel Odtrąconych i Cierpiących w Ciszy (Kpł 15:25; Mk 5:34): Zatrzymał się w drodze do domu dostojnika Jaira, by spojrzeć na wykluczoną kobietę i przywrócić jej imię „Córki” oraz pokój serca.
3. Jezus Chrystus — Prawdziwy Przybytek Boga Pośród Ludu (Kpł 15:31; J 1:14): Sam rozbił namiot wśród śmiertelnych ludzi, aby uświęcić nasze życie i otworzyć nam bezpieczny dostęp do Ojca.
4. Jezus Chrystus — Dawca Wody Żywej i Czystego Sumienia (Kpł 15:13; J 7:38; Hbr 10:22): Obmycie w wodzie źródlanej było cieniem Jego Ducha Świętego i krwi, które oczyszczają nawet głębię naszego sumienia.
5. Jezus Chrystus — Pan Naszego Ciała i Świętości Małżeństwa (Kpł 15:18; 1 Kor 6:19–20; Hbr 13:4): Wykupił całe nasze jestestwo — ciało i ducha — przywracając intymności godność, wierność i błogosławieństwo Stwórcy.
6. Jezus Chrystus — Najwyższy Arcykapłan Bez Ofiary ze Zwierząt (Kpł 15:14–15, 29–30; Hbr 9:14): Zamiast dwóch gołębi ósmego dnia ofiarował samego Siebie, abyśmy już nigdy nie żyli pod brzemieniem potępienia.

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 15:2–12 → Mk 7:15–23 (Czystość zewnętrzna a serce): Dlaczego przepisy sanitarne Starego Przymierza chroniły ciało, ale dopiero Jezus oczyszcza serce?
• Kpł 15:13 → Ez 36:25 (Woda źródlana / czysta woda): Jak prorok Ezechiel łączy obmycie wodą z darem nowego serca i Ducha Bożego?
• Kpł 15:13 → J 7:37–39 (Woda żywa): Co miał na myśli Jezus, obiecując wierzącym „rzeki wody żywej”?
• Kpł 15:13 → Hbr 10:22 (Serce i ciało): W jaki sposób List do Hebrajczyków łączy szczere serce, czyste sumienie i obmyte ciało?
• Kpł 15:14–15 → Łk 2:24 (Dwie synogarlice lub dwa gołębie): Dlaczego Bóg dopuścił tę samą prostą ofiarę ptaków dla ubogich i uzdrowionych?
• Kpł 15:16–18 → Hbr 13:4 (Godność małżeństwa): Jak Kpł 15:18 potwierdza, że pożycie małżeńskie jest czyste i godne czci, a nie grzeszne?
• Kpł 15:16–18 → 1 Tes 4:3–5 (Naczynie w świętości): Jak Paweł uczy panowania nad własnym ciałem w świętości i poszanowaniu?
• Kpł 15:19–24 → 1 P 3:7 (Szacunek dla żony): W jaki sposób prawo z Kpł 15:24 uczy męża delikatności, cierpliwości i czci wobec żony?
• Kpł 15:25–27 → Mk 5:25–34 (12 lat krwotoku): Dlaczego dotknięcie szaty Jezusa zadziałało dokładnie odwrotnie niż przenoszenie nieczystości z Kpł 15:27?
• Kpł 15:31 → J 1:14 (Przybytek wśród nas): Jak obietnica mieszkania Boga w Przybytku z Kpł 15:31 spełnia się w Wcieleniu Syna Bożego?
• Kpł 15:31 → 1 Kor 6:19–20 (Świątynia Ducha Świętego): Skoro to nasze ciało stało się świątynią Ducha, jak powinno wyglądać nasze codzienne postępowanie?
• Kpł 15:31 → Ap 21:3 (Przybytek Boga z ludźmi): Jakie wieczne wypełnienie tej prawdy oglądamy na ostatnich stronach Apokalipsy?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Święty Bóg mieszka pośród swojego ludu — moje codzienne życie i ciało nie są obojętne dla mojej relacji z Bogiem (Kpł 15:31; 1 Kor 6:19–20).
• 2. Biblia nie wstydzi się ludzkiej fizjologii i uczy mądrej troski o higienę, zdrowie oraz ochronę najbliższych (Kpł 15:4–12).
• 3. Bóg odróżnia chorobę i naturalny cykl ciała od grzechu — małżeństwo i jego intymność są darem Stwórcy, godnym czci i wierności (Kpł 15:18; Hbr 13:4).
• 4. Gdy zmagam się z długotrwałą niemocą, chorobą lub poczuciem wykluczenia, pamiętam kobietę z Mk 5:25–34: dotknięcie wiarą Jezusa uzdrawia i podnosi!
• 5. Świętość Chrystusa jest mocniejsza niż ludzki wstyd i słabość — On nie ucieka przed zranionym człowiekiem, lecz nazywa go dzieckiem Bożym (Mk 5:34).
• 6. Prawdziwe oczyszczenie przychodzi przez krew Chrystusa i „wodę żywą” Ducha Świętego, usuwając nieczyste sumienie (Kpł 15:13; Hbr 10:22; 1 J 1:7).
• 7. Moje ciało należy do Pana, który drogo je kupił — dlatego strzegę czystości oczu, myśli i relacji przed wszelkimi namiastkami świata (1 Tes 4:3–5).
• 8. W ten wigilijny dzień raduję się prawdą o Immanuelu: „Przybytek Boga z ludźmi” narodził się w ciele, aby zamieszkać wśród nas na wieki (J 1:14; Ap 21:3)!

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Czy traktujesz swoje ciało i zdrowie jak świątynię Ducha Świętego powierzoną Ci przez Boga, czy jak prywatną własność bez odpowiedzialności (Kpł 15:31; 1 Kor 6:19–20)?
2. Czy w sferze intymności i relacji żyjesz biblijną godnością i czystością, z dala od kłamstw kultury wyzysku i pornografii (Kpł 15:18; 1 Tes 4:3–5)?
3. Czy zmagasz się dziś z jakimś wieloletnim cierpieniem, wstydem lub „ukrytym krwotokiem duszy”, o którym boisz się opowiedzieć nawet najbliższym (Mk 5:25–26)?
4. Co powstrzymuje Cię przed tym, by właśnie dzisiaj w cichej modlitwie wyciągnąć rękę wiary i dotknąć skraju szaty Pana Jezusa (Mk 5:27–28)?
5. Czy w domu i małżeństwie okazujesz delikatność, cierpliwość i ochronę fizyczną oraz emocjonalną drugiej osobie (Kpł 15:24; 1 P 3:7)?
6. Czy dbasz o „mycie rąk” w przenośni i dosłownie — o higienę duchową, ostrożność przed zatruwaniem innych złym słowem, goryczą czy pokusą (Kpł 15:11; Hbr 12:15)?
7. Czy zbliżasz się do Boga „ze szczerym sercem, w pełni wiary”, zamiast ukrywać przed Nim swoją słabość (Hbr 10:22)?
8. Za jaki dotyk Bożej łaski w tym roku chcesz szczególnie podziękować Jezusowi w ten wigilijny wieczór?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 15:1–33)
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
Piętnasty rozdział Księgi Kapłańskiej uczy nas patrzenia na własne ciało, zdrowie, małżeństwo i wspólnotę w świetle obecności Świętego Boga pośród swojego ludu (Kpł 15:31). Choć w Starym Przymierzu słabość i krwotok zamykały drogę do Przybytku, w Jezusie Chrystusie Boża czystość wychodzi nam naprzeciw: dotyk wiary kobiety z Ewangelii Marka 5:25–34 przemienia wykluczenie w uzdrowienie, pokój i pełne przyjęcie przez Ojca!

Podejmij dziś w czwartek (Wigilię) decyzję wiary i czystości: oddaj Bogu swoje ciało, serce i wszystkie ukryte zmagania, dotykając szaty Zbawiciela!

MOJA DECYZJA:
„Panie Jezu Chryste! Dziękuję Ci, że znasz moją kruchość i nie odwracasz się ode mnie w mojej niemocy! Wyciągam dziś rękę wiary, aby dotknąć Twojej szaty. Oczyść moje sumienie Swoją krwią, napełnij moje serce wodą żywą Ducha Świętego i uczyń moje ciało oraz mój dom świętym miejscem Twojej obecności. Pragnę uwielbiać Cię w ciele i w duchu, bo należę do Ciebie!”

MODLITWA NA 24 GRUDNIA 2026 R.
Wszechmogący i Święty Boże, który rozbiłeś Swój Przybytek pośród naszego śmiertelnego obozu! Dziękujemy Ci za trzydzieści trzy wersety piętnastego rozdziału Księgi Kapłańskiej, w których chronisz zdrowie ludzkie, otaczasz godnością małżeństwo i prowadzisz cierpiących ku wodzie źródlanej oczyszczenia.
Dziękujemy Ci, Panie Jezu Chryste, że nie bałeś się dotyku wykluczonej kobiety z Ewangelii Marka i że Twoja świętość przemienia naszą słabość w pokój i uzdrowienie.
Oczyść dziś nasze serca od wszelkiego brudu ciała i ducha, strzeż naszych małżeństw i rodzin, ulecz tych, którzy cierpią w samotności, i napełnij ten wigilijny wieczór światłem Twojej obecności. Przez Jezusa Chrystusa, naszego Pana. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj wszystkie trzydzieści trzy wersety Kpł 15:1–33 w przekładzie UBG i zapamiętaj werset Kpł 15:13 o siedmiu dniach oczyszczenia i obmyciu źródlaną wodą.
[ ] 2. Przeczytaj uważnie Ewangelię Marka 5:25–34 oraz Hbr 10:22, dziękując Jezusowi za to, że Jego moc oczyszcza sumienie i ciało.
[ ] 3. Przeczytaj 1 Kor 6:19–20 i 1 Tes 4:3–5, odnawiając w modlitwie postanowienie czystości wzroku, myśli i relacji jako świątynia Ducha Świętego.
[ ] 4. Jeśli zmagasz się z ukrytym cierpieniem, wstydem lub troską zdrowotną — oddaj tę sprawę Bogu w szczerej modlitwie i nie wahaj się poszukać mądrej pomocy medycznej lub duszpasterskiej.
[ ] 5. Zadbaj dziś przed wigilijną wieczerzą o pokój, czystość słowa i serdeczną delikatność wobec domowników, zwłaszcza starszych i słabszych (Kpł 15:24; 1 P 3:7).
[ ] 6. Podziel się na WhatsAppie lub Tablicy LUMINA odkryciem z Kpł 15:31 i Mk 5:34: w Chrystusie świętość Boga zwycięża każdą ludzką nieczystość!
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 15 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.

JUTRO — 25 GRUDNIA 2026 R.
DZIEŃ 86 — WIELKI DZIEŃ POJEDNANIA I ARCYKAPŁAN ZA ZASŁONĄ (KPŁ 16:1–34)
Jutro w piątek (Boże Narodzenie) otworzymy jeden z najważniejszych rozdziałów całej Biblii — szesnasty rozdział Księgi Kapłańskiej o Dniu Pojednania (Jom Kippur), wejściu arcykapłana za zasłonę z krwią ofiary, dwóch kozłach — dla PANA i na pustynię (Azazel) — oraz o pełnym zgładzeniu grzechów ludu w Chrystusie (Kpł 16:1–34; Hbr 9:11–14)!
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 85 (12 sekcji, 45 pkt)...');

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

// ── GRAFIKA DNIA 85 (unikalna grafika z kolejki -> images/academy/daily/) ──
const queueImgPath = path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME);
const repoImgPath = path.join(REPO, IMG_REL_PATH);
if (!fs.existsSync(queueImgPath) && !fs.existsSync(repoImgPath)) {
  throw new Error(`Brak obrazu dziennego Dnia 85: ${repoImgPath}`);
}
if (fs.existsSync(queueImgPath)) {
  fs.mkdirSync(path.dirname(repoImgPath), { recursive: true });
  fs.copyFileSync(queueImgPath, repoImgPath);
} else {
  fs.mkdirSync(path.dirname(queueImgPath), { recursive: true });
  fs.copyFileSync(repoImgPath, queueImgPath);
}
const imgBuf = fs.readFileSync(repoImgPath);
console.log(`✅ Zweryfikowano grafikę Dnia 85: ${repoImgPath} (${imgBuf.length} B, md5=${crypto.createHash('md5').update(imgBuf).digest('hex')})`);

// ── BUDOWANIE STRONY HTML LEKCJI DNIA 85 (NA BAZIE WZORCA DZIEN-84) ──
console.log('🌐 Generuję plik HTML lekcji Dnia 85 (4 ścieżki Clean URLs + kolejka-publikacji)...');
let html = fs.readFileSync(path.join(REPO, 'akademia/kurscodzienny/dzien-84.html'), 'utf8').replace(/\r\n/g, '\n');

html = html.replace(/<title>Dzień 84: [^<]+<\/title>/, `<title>Dzień ${DAY_NUM}: ${TITLE} (${READING}) | Z Biblią za Pan Brat | LUMINA Bible Academy</title>`);
html = html.replace(/<meta name="description" content="[^"]+"[^>]*>/, `<meta name="description" content="Dzień ${DAY_NUM} Kursu Codziennego Pisma Świętego „Z Biblią za Pan Brat”. ${BOOK} ${READING}: ${SUBTITLE}" />`);
html = html.replace(/<link rel="canonical" href="[^"]*"[^>]*>/, `<link rel="canonical" href="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:url" content="[^"]*"[^>]*>/, `<meta property="og:url" content="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:description" content="[^"]*"[^>]*>/, `<meta property="og:description" content="${SUBTITLE}" />`);
html = html.replace(/kc_day_84_obrzed_oczyszczenia_dwa_ptaki\.jpg(\?v=\d+)?/g, `${IMG_FILENAME}?v=20261224`);
html = html.replace(/kurscodzienny%2Fdzien-84/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(/share=dzien-84/g, `share=dzien-${DAY_NUM}`);
html = html.replace(/Dzie%C5%84%2084%3A/g, `Dzie%C5%84%20${DAY_NUM}%3A`);
html = html.replace(/Dzie%C5%84%2084/g, `Dzie%C5%84%20${DAY_NUM}`);
html = html.replace(/<span class="text-amber-400 font-semibold">Dzień 84<\/span>/, `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`);

const navBlockRegex = /<a href="\/akademia\/kurscodzienny\/dzien-83"[\s\S]*?<\/span>\s*<\/span>\s*<\/div>/;
if (!navBlockRegex.test(html)) throw new Error('Brak bloku nawigacji w dzien-84.html');
html = html.replace(
  navBlockRegex,
  `<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień ${PREV_DAY}</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień ${NEXT_DAY} (Piątek) →</span>
        </span>
      </div>`
);

html = html.replace(/<span>Dzień 84 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/23 GRUDNIA 2026 • ŚRODA/g, DATE_SHORT_UPPER);
html = html.replace(/<h1 class="[^"]+">[\s\S]*?<\/h1>/, `<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`);
html = html.replace(/<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/, `<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`);
html = html.replace(/alt="Dzień 84:[^"]*"/, `alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`);
html = html.replace(/<span>Ilustracja biblijna Christian Culture Academy \(2026\) —[^<]*<\/span>/, `<span>${IMG_CAPTION}</span>`);
html = html.replace(/Czytanie: Kpł 14:1–57/g, `Czytanie: ${READING}`);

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
html = html.replace(/<!-- LESSON BODY CONTENT[^>]*-->/, `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 24.12.2026) -->`);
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
            Dziś jest <strong class="text-white">Dzień ${DAY_NUM}</strong>: piętnasty rozdział Księgi Kapłańskiej, <strong class="text-brand-gold">${READING}</strong>. Po prawach dotyczących pokarmów (Kpł 11), macierzyństwa (Kpł 12) oraz trądu (Kpł 13–14) Bóg uczy o świętości naszego ciała, trosce o higienę, godności życia małżeńskiego oraz ochronie Przybytku Pańskiego pośród obozu (w. 31)!
          </p>
          <p>
            Czytaj ten rozdział uważnie w przekładzie UBG: w opisie przewlekłego upływu krwi z wersetów 25–30 odkryjesz poruszające tło cudu z Ewangelii Marka 5:25–34, gdy cierpiąca od dwunastu lat kobieta dotknęła z wiarą szaty Jezusa i zamiast Go zanieczyścić — została natychmiast uzdrowiona!
          </p>
          <a href="/mojabiblia?book=LEV&chapter=15" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`
);

html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Kpł 14:1–57/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=LEV&chapter=14/g, `/mojabiblia?book=LEV&chapter=15`);
html = html.replace(/\/mojabiblia\?book=LEV&amp;chapter=14/g, `/mojabiblia?book=LEV&amp;chapter=15`);
html = html.replace(
  /<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/,
  `<div class="kc-prose-reading">\n${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n\n      <!-- KLUCZE JĘZYKOWE`
);

html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Kpł 14:1–57\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(
  /Poniższe terminy hebrajskie tworzą osnowę teologiczną 14\. rozdziału Księgi Kapłańskiej[\s\S]*?<\/p>/,
  `Poniższe terminy hebrajskie tworzą osnowę teologiczną 15. rozdziału Księgi Kapłańskiej (upływ zuw/zow, nieczystość obrzędowa tame, posłanie miszkaw, pranie kabas, obmycie rachac, woda źródlana majim chajjim, cykl nidda, Przybytek miszkan oraz przebłaganie kipper):</p>`
);
html = html.replace(
  /<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/,
  `<div class="flex flex-wrap gap-2">
          <span class="strong-chip"><span class="strong-id">H2100</span> <span class="strong-orig">זוּב (zuw)</span> — płynąć, mieć upływ z ciała (Kpł 15:2, 19, 25)</span>
          <span class="strong-chip"><span class="strong-id">H2101</span> <span class="strong-orig">זוֹב (zow)</span> — wyciek cielesny, choroba upływu (Kpł 15:2–3, 13, 25)</span>
          <span class="strong-chip"><span class="strong-id">H2930</span> <span class="strong-orig">טָמֵא (tame)</span> — nieczystość obrzędowa oddzielająca od Przybytku (Kpł 15:2, 5, 19)</span>
          <span class="strong-chip"><span class="strong-id">H4904</span> <span class="strong-orig">מִשְׁכָּב (miszkaw)</span> — posłanie, łoże wymagające ochrony (Kpł 15:4–5, 20–26)</span>
          <span class="strong-chip"><span class="strong-id">H3526</span> <span class="strong-orig">כָּבַס (kabas)</span> — dokładnie wyprać szaty w wodzie (Kpł 15:5–8, 13, 17)</span>
          <span class="strong-chip"><span class="strong-id">H7364</span> <span class="strong-orig">רָחַץ (rachac)</span> — obmyć całe ciało w wodzie (Kpł 15:5–8, 13, 16, 18)</span>
          <span class="strong-chip"><span class="strong-id">H2416</span> <span class="strong-orig">מַיִם חַיִּים (majim chajjim)</span> — płynąca woda źródlana / „żywa” (Kpł 15:13; J 7:38)</span>
          <span class="strong-chip"><span class="strong-id">H5079</span> <span class="strong-orig">נִדָּה (nidda)</span> — okresowe odłączenie miesięczne kobiety (Kpł 15:19–26)</span>
          <span class="strong-chip"><span class="strong-id">H4908</span> <span class="strong-orig">מִשְׁכָּן (miszkan)</span> — Przybytek PANA zamieszkały wśród Izraela (Kpł 15:31)</span>
          <span class="strong-chip"><span class="strong-id">H3722</span> <span class="strong-orig">כָּפַר (kipper)</span> — dokonać przebłagania i przywrócić czystość (Kpł 15:15, 30)</span>
        </div>
      </section>

      <!-- THEOLOGICAL EXEGESIS`
);

html = html.replace(/Pięć części studium Kpł 14:1–57 \(45 punktów analitycznych\)/g, `Pięć części studium ${READING} (45 punktów analitycznych)`);
html = html.replace(
  /<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/,
  `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">
        <!-- CZĘŚĆ I -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">I</span>
            CHOROBA WYCIEKU, OCHRONA BLIŹNICH I WODA ŹRÓDLANA (KPŁ 15:1–15)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>1. Kpł 15:1:</strong> „Potem PAN powiedział do Mojżesza i Aarona” — Bóg bez wstydu obejmuje swoją mądrością również ludzką fizjologię, bo to On jest Stwórcą ciała.</p>
            <p><strong>2. Kpł 15:2:</strong> „Jeśli mężczyzna ma wyciek (<em>zow</em>, H2101) ze swego ciała, to jest on nieczysty” — dotyczy przewlekłej choroby zakaźnej, odróżnionej od zwykłego pożycia z w. 16–18.</p>
            <p><strong>3. Kpł 15:3:</strong> Nieczystość trwa niezależnie od tego, czy ciało sączy wyciek, czy chorobowo go zatrzymuje — ludzka niemoc przypomina o skutkach upadku (Rdz 3).</p>
            <p><strong>4. Kpł 15:4–6:</strong> Posłanie (<em>miszkaw</em>, H4904) i siedzisko chorego przenosiły nieczystość — w świecie bez antybiotyków prawo Boże chroniło rodziny przed chorobami zakaźnymi.</p>
            <p><strong>5. Kpł 15:7–10:</strong> Dotknięcie chorego, jego śliny lub siodła wymagało wyprania szat (<em>kabas</em>, H3526), kąpieli (<em>rachac</em>, H7364) i odczekania do wieczora.</p>
            <p><strong>6. Kpł 15:11:</strong> „Każdy też, kogo dotknie chory na wyciek, który nie umył swoich rąk w wodzie...” — Biblia wyprzedziła medycynę o tysiąclecia, nakazując mycie rąk w bieżącej wodzie!</p>
            <p><strong>7. Kpł 15:12:</strong> „A naczynie gliniane... będzie stłuczone, a każde drewniane naczynie będzie umyte wodą” — porowata glina wchłaniała skażenie, podczas gdy twarde drewno dało się opłukać.</p>
            <p><strong>8. Kpł 15:13:</strong> „odliczy sobie siedem dni na swoje oczyszczenie, wypierze swe szaty i obmyje swoje ciało źródlaną wodą (<em>majim chajjim</em>)” — potrzebna była świeża, płynąca woda życia!</p>
            <p><strong>9. Kpł 15:14:</strong> „Ósmego dnia weźmie sobie dwie synogarlice albo dwa młode gołębie” — dzień ósmy oznacza nowy początek, a skromna ofiara jest dostępna dla każdego.</p>
            <p><strong>10. Kpł 15:15:</strong> Kapłan składa jedną ofiarę za grzech i jedną całopalną, dokonując przebłagania (<em>kipper</em>, H3722) przed obliczem PANA.</p>
            <p><strong>11. Kpł 15:1–15:</strong> W przeciwieństwie do trędowatego z Kpł 13, chory nie był wyganiany poza obóz — z zachowaniem higieny pozostawał wśród bliskich.</p>
          </div>
        </div>

        <!-- CZĘŚĆ II -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
            ŚWIĘTOŚĆ MAŁŻEŃSTWA I MĘSKIEJ CZYSTOŚCI W CODZIENNOŚCI (KPŁ 15:16–18)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>12. Kpł 15:16:</strong> Zwykły wypływ nasienia wymagał obmycia całego ciała wodą i odczekania do wieczora — przypomnienie o czystości przed wejściem do strefy świątynnej.</p>
            <p><strong>13. Kpł 15:17:</strong> Każda szata i skóra podlegała wypraniu wodą — Biblia uczy codziennej schludności i dyscypliny.</p>
            <p><strong>14. Kpł 15:18:</strong> „Dotyczy to także kobiety, z którą obcuje mężczyzna... oboje umyją się w wodzie i będą nieczyści aż do wieczora” — brak jakiejkolwiek ofiary za grzech!</p>
            <p><strong>15. Kpł 15:18:</strong> Pożycie małżeńskie nie jest grzechem — sam Bóg pobłogosławił je w Rdz 1:28 i 2:24 (por. Hbr 13:4: „Małżeństwo jest godne czci u wszystkich i łoże nieskalane”).</p>
            <p><strong>16. Kpł 15:16–18:</strong> Wieczorna granica oddzielała intymność małżonków od kultu świątynnego, chroniąc Izraela przed kananejskimi rytuałami sakralnej prostytucji.</p>
            <p><strong>17. Kpł 15:16–18:</strong> Każda utrata mocy życiowej przypomina śmiertelnemu człowiekowi o dystansie wobec nieskończonego Stwórcy Życia.</p>
            <p><strong>18. Kpł 15:16–18:</strong> W Nowym Testamencie wezwanie to brzmi jasno: „aby każdy z was umiał utrzymać swoje naczynie w świętości i poszanowaniu” (1 Tes 4:3–5).</p>
          </div>
        </div>

        <!-- CZĘŚĆ III -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
            CYKLICZNY RYTUAŁ KOBIETY I OCHRONA JEJ GODNOŚCI (KPŁ 15:19–24)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>19. Kpł 15:19:</strong> „A jeśli kobieta ma upływ, a jest to upływ krwi z jej ciała, to przez siedem dni będzie w swojej nieczystości (<em>nidda</em>, H5079)” — naturalny cykl bez winy moralnej i bez ofiary.</p>
            <p><strong>20. Kpł 15:19–23:</strong> W Biblii krew symbolizuje życie (Kpł 17:11), stąd siedmiodniowe wyłączenie z liturgii oraz zasady ochrony posłania i siedziska.</p>
            <p><strong>21. Kpł 15:19–23:</strong> W praktyce prawo to zapewniało kobiecie siedem dni szanowanego wytchnienia i prywatności w realiach wielopokoleniowego domu.</p>
            <p><strong>22. Kpł 15:21–23:</strong> Dotknięcie rzeczy wymagało jedynie prania szat, obmycia wodą i zakończenia dnia o zmierzchu.</p>
            <p><strong>23. Kpł 15:24:</strong> „A jeśli mężczyzna położy się z nią, a jej nieczystość będzie na nim, to będzie on nieczysty przez siedem dni” — prawo nakazywało mężowi powściągliwość i troskę o żonę (Kpł 18:19; 1 P 3:7).</p>
            <p><strong>24. Kpł 15:19–24:</strong> Zestawienie obok siebie sytuacji mężczyzny (w. 16–18) i kobiety (w. 19–24) pokazuje równy szacunek Boga dla obojga.</p>
            <p><strong>25. Kpł 15:19–24:</strong> Zwykłe cykle biologiczne kończyły się po upływie czasu bez ofiary ze zwierząt — inaczej niż patologiczny krwotok w kolejnej sekcji.</p>
          </div>
        </div>

        <!-- CZĘŚĆ IV -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
            PRZEWLEKŁY KRWOTOK, ÓSMY DZIEŃ I OCHRONA PRZYBYTKU (KPŁ 15:25–33)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>26. Kpł 15:25:</strong> Kobieta mająca upływ krwi przez wiele dni poza czasem zwykłym była nieczysta przez wszystkie dni swojej choroby — bolesna próba fizyczna i społeczna.</p>
            <p><strong>27. Kpł 15:26–27:</strong> Posłanie, krzesło i każdy kontakt podlegały ciągłemu oczyszczaniu — jak ogromna musiała być tęsknota takiej kobiety za uzdrowieniem i powrotem do wspólnoty!</p>
            <p><strong>28. Kpł 15:28:</strong> „A gdy będzie oczyszczona ze swego upływu, odliczy sobie siedem dni, a potem będzie czysta” — symetryczna droga powrotu jak w w. 13.</p>
            <p><strong>29. Kpł 15:29–30:</strong> Ósmego dnia przynosiła dwie synogarlice lub dwa młode gołębie — najbardziej dostępną ofiarę za grzech i całopalenie, aby kapłan dokonał za nią przebłagania.</p>
            <p><strong>30. Kpł 15:31:</strong> „Tak będziecie odłączać synów Izraela od ich nieczystości, aby nie pomarli w swojej nieczystości, gdy zanieczyszczają mój przybytek, który jest wśród nich” — klucz całego rozdziału!</p>
            <p><strong>31. Kpł 15:31:</strong> <em>Miszkan</em> (H4908) to Przybytek Boga pośród obozu (Wj 25:8) — święty Bóg naprawdę zamieszkał w centrum naszego życia.</p>
            <p><strong>32. Kpł 15:31:</strong> Oddzielenie od nieczystości było aktem miłosierdzia chroniącym ludzi przed lekceważeniem chwały Świętego Boga (por. Kpł 10:1–3).</p>
            <p><strong>33. Kpł 15:32–33:</strong> Uroczyste podsumowanie czterech przypadków zamyka cały cykl praw czystości z rozdziałów 11–15.</p>
            <p><strong>34. Kpł 15:32–33:</strong> Cały ten blok prowadzi prosto do rozdziału 16 (Wielki Dzień Pojednania) — skoro nieustannie dotykamy granic kruchości, potrzebujemy doskonałego Arcykapłana!</p>
            <p><strong>35. Kpł 15:1–33:</strong> Pismo wyprowadza tematy cielesności ze sfery tabu i wstydu przed światło łaskawego Stwórcy.</p>
            <p><strong>36. Kpł 15:1–33:</strong> Pielęgnowanie czystości ciała, zdrowia i domu jest praktycznym wyrazem czci dla Dawcy życia.</p>
          </div>
        </div>

        <!-- CZĘŚĆ V -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
            CHRYSTOCENTRYZM — DOTYK WIARY, RZEKI WODY ŻYWEJ I ŚWIĄTYNIA DUCHA (KPŁ 15 → NOWY TESTAMENT)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>37. Mk 5:25–28; Łk 8:43–44:</strong> Kobieta cierpiąca od dwunastu lat na upływ krwi z Kpł 15:25 wydała wszystko na lekarzy i powiedziała z wiarą: „Jeśli dotknę choćby jego szaty, będę zdrowa”!</p>
            <p><strong>38. Mk 5:29–30; Kpł 15:27:</strong> Według Kpł 15:27 dotknięcie Jezusa powinno uczynić Go nieczystym aż do wieczora — tymczasem moc Żywego Boga popłynęła z Jezusa do niej i natychmiast zatrzymała krwotok!</p>
            <p><strong>39. Mk 5:33–34:</strong> Zamiast ją skarcić, Pan Jezus nazwał ją z czułością „Córką”: „Córko, twoja wiara cię uzdrowiła, idź w pokoju i bądź uzdrowiona ze swojej choroby”!</p>
            <p><strong>40. J 1:14; Kpł 15:31:</strong> Jak Przybytek (<em>miszkan</em>) stał wśród Izraela, tak „Słowo stało się ciałem i zamieszkało (rozbiło namiot) wśród nas” — Immanuel, Bóg z nami!</p>
            <p><strong>41. J 7:37–39; Ez 36:25:</strong> „Woda źródlana / żywa” z Kpł 15:13 zapowiada obmycie przez Ducha Świętego: „I pokropię was czystą wodą, i będziecie czyści” (Ez 36:25) oraz „rzeki wody żywej” (J 7:38)!</p>
            <p><strong>42. Hbr 10:19–22:</strong> List do Hebrajczyków nawiązuje wprost do Kpł 15: „Zbliżmy się ze szczerym sercem, w pełni wiary, mając serca oczyszczone od złego sumienia i ciało obmyte czystą wodą”!</p>
            <p><strong>43. 1 Kor 6:19–20; Hbr 13:4:</strong> „Wasze ciało jest świątynią Ducha Świętego... Wysławiajcie więc Boga w waszym ciele i w waszym duchu” — nasze ciało należy do Tego, który drogo nas wykupił!</p>
            <p><strong>44. 2 Kor 7:1; 1 J 1:7:</strong> „Oczyśćmy się z wszelkiego brudu ciała i ducha” (2 Kor 7:1), pamiętając, że nie obrzędy, lecz „krew Jezusa Chrystusa, jego Syna, oczyszcza nas z wszelkiego grzechu” (1 J 1:7).</p>
            <p><strong>45. Ap 21:3–4; Ap 22:1–2:</strong> W Nowym Jeruzalem zabrzmi ostateczne spełnienie Kpł 15:31: „Oto przybytek Boga z ludźmi”, popłynie rzeka wody życia, a cierpienie zniknie na zawsze!</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ── JEZUS W CENTRUM ── -->`
);

html = html.replace(
  /(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">[\s\S]*?<h3[^>]*>)[\s\S]*?(<\/h3>\s*<div class="space-y-4[^>]*>)[\s\S]*?(<div class="pt-2">)/,
  `$1
          Jezus Chrystus — Święty Przybytek Pośród Nas, Którego Dotyk Uzdrawia i Oczyszcza
        $2
          <p>
            <strong>1. Jezus Chrystus — Ten, Którego Świętość Pokonuje Nieczystość (Kpł 15:25–27; Mk 5:27–29):</strong> Kobieta cierpiąca od dwunastu lat nie splamiła Mesjasza swoim dotknięciem — to Jego moc uzdrowienia natychmiast ją obmyła!
          </p>
          <p>
            <strong>2. Jezus Chrystus — Czuły Obrońca Cierpiących w Ciszy (Kpł 15:25; Mk 5:34):</strong> Zatrzymał tłum, aby podnieść kobietę z lęku i wstydu, nazywając ją „Córką” i posyłając w pokoju!
          </p>
          <p>
            <strong>3. Jezus Chrystus — Prawdziwy Przybytek Boga Wśród Nas (Kpł 15:31; J 1:14):</strong> Wcielony Syn Boży rozbił swój namiot wśród śmiertelnych ludzi, aby uświęcić nas od środka!
          </p>
          <p>
            <strong>4. Jezus Chrystus — Źródło Wody Żywej i Czystego Sumienia (Kpł 15:13; J 7:38; Hbr 10:22):</strong> Woda źródlana wskazywała na Ducha Świętego i krew Chrystusa oczyszczającą serce ze złego sumienia!
          </p>
          <p>
            <strong>5. Jezus Chrystus — Pan Naszego Ciała i Świętości Małżeństwa (Kpł 15:18; 1 Kor 6:19–20; Hbr 13:4):</strong> Wykupił ciało i ducha, przywracając małżeństwu i czystości blask Bożego projektu!
          </p>
          <p>
            <strong>6. Jezus Chrystus — Doskonała Ofiara Zamiast Dwóch Gołębi (Kpł 15:14–15, 29–30; Hbr 9:14):</strong> Sam stał się naszą ofiarą przebłagania, otwierając nam bezpieczną drogę do Ojca w ten wigilijny czas!
          </p>
          $3`
);
html = html.replace(/<span>Czytaj Kpł 14:1–57<\/span>/g, `<span>Czytaj ${READING}</span>`);

html = html.replace(
  /(<!-- ── SPRAWDŹ W BIBLII ── -->\s*<section class="kc-card">[\s\S]*?<h3[^>]*>)[\s\S]*?(<\/h3>\s*<div class="grid[^>]*>)[\s\S]*?(<\/div>\s*<\/section>\s*<!-- ── PRAWDA NA DZIŚ ── -->)/,
  `$1
          Sprawdź w Biblii — 12 Wersetów Porównawczych (${READING})
        $2
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 15:2–12 → Mk 7:15–23 (Higiena a serce)</strong>: Dlaczego prawa sanitarne chroniły ciało, ale prawdziwa czystość zaczyna się od serca?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 15:13 → Ez 36:25 (Woda źródlana)</strong>: Jak Ezechiel łączy pokropienie czystą wodą z darem nowego serca i Ducha?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 15:13 → J 7:37–39 (Woda żywa)</strong>: Co zapowiadała obietnica Jezusa, że z wnętrza wierzących popłyną rzeki wody żywej?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 15:13 → Hbr 10:22 (Ciało i sumienie)</strong>: Jak List do Hebrajczyków łączy szczere serce, czyste sumienie i obmyte ciało?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 15:14–15 → Łk 2:24 (Dwie synogarlice)</strong>: Dlaczego Bóg wyznaczył prostą i dostępną dla każdego ofiarę z dwóch ptaków?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 15:18 → Hbr 13:4 (Godność małżeństwa)</strong>: Jak Kpł 15:18 potwierdza, że małżeńska bliskość nie jest grzechem, lecz darem Stwórcy?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 15:16–18 → 1 Tes 4:3–5 (Święte naczynie)</strong>: W jaki sposób Paweł wzywa wierzących do panowania nad ciałem w czystości i szacunku?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 15:24 → 1 P 3:7 (Troska o żonę)</strong>: Jak nakaz z Kpł 15:24 uczy męża cierpliwości, czułości i ochrony zdrowia żony?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 15:25–27 → Mk 5:25–34 (12 lat krwotoku)</strong>: Dlaczego dotknięcie szaty Jezusa uzdrowiło kobietę zamiast zanieczyścić Zbawiciela?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 15:31 → J 1:14 (Przybytek wśród nas)</strong>: Jak zamieszkanie Boga w Przybytku z Kpł 15:31 wypełnia się w przyjściu Jezusa na świat?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 15:31 → 1 Kor 6:19–20 (Świątynia Ducha)</strong>: Co zmienia świadomość, że Twoje ciało jest świątynią Ducha Świętego?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 15:31 → Ap 21:3 (Przybytek z ludźmi)</strong>: Jak wygląda ostateczne wypełnienie obietnicy Bożej bliskości w wieczności?</div>
        $3`
);

html = html.replace(
  /(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">[\s\S]*?<h3[^>]*>)[\s\S]*?(<\/h3>\s*<div class="space-y-2\.5[^>]*>)[\s\S]*?(<\/div>\s*<\/section>\s*<!-- ── POMYŚL ── -->)/,
  `$1
          8 Prawd z Dnia ${DAY_NUM} — świętość ciała, woda żywa i dotyk wiary — co zmienia się w moim patrzeniu
        $2
          <p>• <strong>1. Święty Bóg mieszka pośród swojego ludu — moje codzienne życie i ciało mają dla Niego wielkie znaczenie (Kpł 15:31; 1 Kor 6:19–20).</strong></p>
          <p>• <strong>2. Biblia nie wstydzi się fizjologii i uczy odpowiedzialnej troski o higienę, zdrowie i bezpieczeństwo innych (Kpł 15:4–12).</strong></p>
          <p>• <strong>3. Bóg odróżnia chorobę i naturalny cykl od grzechu — małżeństwo jest godne czci i wolne od fałszywego wstydu (Kpł 15:18; Hbr 13:4).</strong></p>
          <p>• <strong>4. W obliczu wieloletniego cierpienia pamiętam kobietę z Mk 5:25–34: dotknięcie szaty Jezusa otwiera drogę uzdrowienia i pokoju!</strong></p>
          <p>• <strong>5. Świętość Chrystusa jest silniejsza niż ludzki wstyd — On nie odrzuca zranionego człowieka, lecz nazywa go dzieckiem Bożym (Mk 5:34).</strong></p>
          <p>• <strong>6. Ostateczne oczyszczenie przychodzi przez krew Jezusa i wodę żywą Ducha Świętego, dając czyste sumienie (Kpł 15:13; Hbr 10:22).</strong></p>
          <p>• <strong>7. Ponieważ zostałem drogo wykupiony, strzegę mojego ciała, oczu i relacji w świętości i poszanowaniu (1 Tes 4:3–5).</strong></p>
          <p>• <strong>8. W ten wigilijny czwartek dziękuję Jezusowi, że zamieszkał wśród nas w ludzkim ciele, abyśmy mieli przystęp do Ojca (J 1:14)!</strong></p>
        $3`
);

html = html.replace(
  /(<!-- ── POMYŚL ── -->\s*<section class="kc-card">[\s\S]*?<h3[^>]*>)[\s\S]*?(<\/h3>\s*<div class="space-y-3[^>]*>)[\s\S]*?(<\/div>\s*<\/section>\s*<!-- ── QUIZ ── -->)/,
  `$1
          Refleksja Osobista — Spójrz w Światło Słowa (${READING})
        $2
          <p>1. Czy traktujesz swoje ciało i zdrowie jak świątynię Ducha Świętego powierzoną Ci przez Boga, czy jak sprawę obojętną dla wiary (Kpł 15:31; 1 Kor 6:19–20)?</p>
          <p>2. Czy w sferze intymności i relacji żyjesz biblijną godnością oraz czystością, z dala od kłamstw współczesnej kultury (Kpł 15:18; 1 Tes 4:3–5)?</p>
          <p>3. Czy nosisz w sobie jakieś długotrwałe cierpienie, wstyd lub „ukryty krwotok duszy”, o którym trudno Ci mówić innym (Mk 5:25–26)?</p>
          <p>4. Co powstrzymuje Cię przed tym, by właśnie dzisiaj w szczerej modlitwie wyciągnąć rękę wiary do Pana Jezusa (Mk 5:27–28)?</p>
          <p>5. Czy w domu i małżeństwie okazujesz delikatność, cierpliwość oraz troskę o fizyczne i emocjonalne dobro bliskich (Kpł 15:24; 1 P 3:7)?</p>
          <p>6. Czy dbasz o „mycie rąk” w przenośni i dosłownie — o higienę duchową, chroniąc innych przed goryczą czy złym przykładem (Kpł 15:11; Hbr 12:15)?</p>
          <p>7. Czy zbliżasz się do Boga „ze szczerym sercem, w pełni wiary”, zamiast uciekać przed Nim w lęku (Hbr 10:22)?</p>
          <p>8. Za jaki dotyk Bożej łaski w mijającym roku chcesz szczególnie podziękować Zbawicielowi w ten wigilijny wieczór?</p>
        $3`
);

html = html.replace(/20 Pytań z Kpł 14 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Kpł 15 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Kpł 14/g, `Po przeczytaniu Kpł 15`);

html = html.replace(
  /(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Dotykam Szaty Jezusa Wiarą i Oddaję Mu Moje Ciało jako Świątynię Ducha Świętego!
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            Piętnasty rozdział Księgi Kapłańskiej uczy nas, że Święty Bóg mieszka w samym środku naszego życia (Kpł 15:31). Choć w Starym Przymierzu słabość i krwotok oddzielały od Przybytku, w Jezusie Chrystusie Boża czystość wychodzi nam naprzeciw: dotyk wiary kobiety z Ewangelii Marka 5:25–34 przemienia wieloletnią izolację w uzdrowienie, pokój i pełne przyjęcie!
          </p>
          <p>
            Podejmij dziś w czwartek (Wigilię) decyzję wiary i czystości: oddaj Jezusowi swoje ciało, sumienie oraz wszystkie ukryte zmagania i uwielbiaj Go w swoim domu!
          </p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">
              „Panie Jezu Chryste! Dziękuję Ci, że znasz moją kruchość i nie odwracasz się ode mnie w mojej niemocy! Wyciągam dziś rękę wiary, aby dotknąć Twojej szaty. Oczyść moje sumienie Swoją krwią, napełnij moje serce wodą żywą Ducha Świętego i uczyń moje ciało oraz mój dom świętym miejscem Twojej obecności. Pragnę uwielbiać Cię w ciele i w duchu, bo należę do Ciebie!”
            </p>
          </div>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Modlitwa o Czystość Świątyni Ciała, Uzdrowienie i Pokój Wigilijny
        </h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          <p>
            Wszechmogący i Święty Boże, który rozbiłeś Swój Przybytek pośród naszego śmiertelnego obozu! Dziękujemy Ci za trzydzieści trzy wersety piętnastego rozdziału Księgi Kapłańskiej, w których chronisz zdrowie ludzkie, otaczasz godnością małżeństwo i prowadzisz cierpiących ku wodzie źródlanej oczyszczenia.
          </p>
          <p>
            Dziękujemy Ci, Panie Jezu Chryste, że nie bałeś się dotyku wykluczonej kobiety z Ewangelii Marka i że Twoja świętość przemienia naszą słabość w pokój i uzdrowienie.
          </p>
          <p>
            Oczyść dziś nasze serca od wszelkiego brudu ciała i ducha, strzeż naszych małżeństw i rodzin, ulecz tych, którzy cierpią w samotności, i napełnij ten wigilijny wieczór światłem Twojej obecności. Przez Jezusa Chrystusa, naszego Pana. Amen!
          </p>
        </div>
      $2`
);
html = html.replace(/<span>Modlitwa na 23 grudnia<\/span>/g, `<span>Modlitwa na 24 grudnia</span>`);

html = html.replace(
  /(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/,
  `$1<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>1. Przeczytaj wszystkie trzydzieści trzy wersety Kpł 15:1–33 w przekładzie UBG i zapamiętaj werset Kpł 15:13 o siedmiu dniach oczyszczenia i obmyciu źródlaną wodą.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>2. Przeczytaj uważnie Ewangelię Marka 5:25–34 oraz Hbr 10:22, dziękując Jezusowi za to, że Jego moc oczyszcza sumienie i ciało.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>3. Przeczytaj 1 Kor 6:19–20 i 1 Tes 4:3–5, odnawiając w modlitwie postanowienie czystości wzroku, myśli i relacji jako świątynia Ducha Świętego.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>4. Jeśli zmagasz się z ukrytym cierpieniem lub troską zdrowotną — oddaj tę sprawę Bogu i nie wahaj się poszukać mądrej pomocy medycznej lub duszpasterskiej.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>5. Zadbaj dziś przed wigilijną wieczerzą o pokój, czystość słowa i serdeczną delikatność wobec domowników, zwłaszcza starszych i słabszych (Kpł 15:24; 1 P 3:7).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>6. Podziel się na WhatsAppie lub Tablicy LUMINA odkryciem z Kpł 15:31 i Mk 5:34: w Chrystusie świętość Boga zwycięża każdą ludzką nieczystość.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 15 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.</span>
          </label>
        $2`
);

html = html.replace(
  /<section class="p-6 rounded-2xl bg-\[#0E121A\][\s\S]*?id="jutro"[\s\S]*?<\/section>/,
  `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
      <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
        JUTRO — 25 GRUDNIA
      </div>
      <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
        DZIEŃ 86 — WIELKI DZIEŃ POJEDNANIA I ARCYKAPŁAN ZA ZASŁONĄ (Kpł 16:1–34)
      </h3>
      <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4">
        Dzień 86: Jutro w piątek (Boże Narodzenie) w szesnastym rozdziale Księgi Kapłańskiej poznamy uroczystą liturgię Dnia Pojednania (Jom Kippur), wejście arcykapłana za zasłonę z krwią ofiary oraz symbolikę dwóch kozłów zapowiadających doskonałe pojednanie dokonane przez Jezusa Chrystusa (Kpł 16:1–34; Hbr 9:11–14).
      </p>
      <div class="flex items-center gap-3 flex-wrap">
        <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
          <span>Dostępne od północy (25 grudnia 2026)</span>
        </span>
        <a href="/akademia/kurscodzienny" class="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-amber-300 hover:text-white text-xs font-bold transition min-h-[44px] flex items-center">
          ← Wróć do spisu kursu
        </a>
      </div>
    </section>`
);

const quizData85 = `// ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 15:1–33) ──\n    const QUIZ_DATA = ${JSON.stringify(quizItems.map(({ q, a, c }) => ({ q, a, c })), null, 6)};`;
html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData85);
html = html.replace(/Doskonale! Znasz na wskroś 14\. rozdział Księgi Kapłańskiej!/g, `Doskonale! Znasz na wskroś 15. rozdział Księgi Kapłańskiej!`);
html = html.replace(/kc_day84_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day84'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay84/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 84 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 84 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(
  /new SpeechSynthesisUtterance\("[^"]+"\)/,
  `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Kapłańska 15:13.")`
);
html = html.replace(/Dzień 84/g, `Dzień ${DAY_NUM}`);
html = html.replace(
  `<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień ${DAY_NUM}</span>`,
  `<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień ${PREV_DAY}</span>`
);

// Wersja skryptu udostępniania zgodnie z publikuj-dzien.mjs
html = html.replace(/cc-daily-course-share\.js\?v=[\w.-]+/g, 'cc-daily-course-share.js?v=20261203_svg3');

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
        opis: 'Kurs Codzienny Pisma Świętego — Dzień 85 (24 grudnia 2026). Księga Kapłańska 15:1–33: Prawa oczyszczenia ciała, woda źródlana, godność małżeństwa, ochrona Przybytku oraz uzdrowienie kobiety dotykającej szaty Jezusa (Mk 5:25–34; Hbr 10:22).',
        tagi: ['lekcja 85', 'świętość ciała', 'woda źródlana', 'dotyk wiary', 'mk 5:25-34', 'kpł 15', 'hbr 10:22', 'księga kapłańska', 'ubg'],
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

console.log('🎉 Wygenerowano kompletny pakiet Dnia 85 (DOCX, pakiet 5 wersji, 4 Clean URLs, kolejka 2026-12-24)!');
