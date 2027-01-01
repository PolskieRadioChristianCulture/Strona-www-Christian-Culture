#!/usr/bin/env node
/**
 * Generator Dnia 93 Kursu Codziennego „Z Biblią za Pan Brat” (1 stycznia 2027 r., Piątek — Nowy Rok)
 * TRZECIA KSIĘGA MOJŻESZOWA (KSIĘGA KAPŁAŃSKA) — Rozdział 23 (Kpł 23:1–44, Biblia Christian Culture BCC)
 *
 * Generuje komplet materiałów według Wytycznych GPT (12 obowiązkowych sekcji, 45 pkt egzegetycznych,
 * chrystocentryzm, studium porównawcze, 20 pytań quizu z odpowiedziami, decyzja, modlitwa, 7 zadań)
 * oraz Standardu Antigravity (pakiet 5 wersji rozważań, DOCX na Google Drive, Pulpit i do kolejki,
 * paczka bufora kolejka-publikacji/kurs-codzienny/2027-01-01/ oraz 4 ścieżki Clean URLs).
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
const DAY_NUM = 93;
const PREV_DAY = 92;
const NEXT_DAY = 94;
const DATE_STR = '2027-01-01';
const DATE_FORMATTED = '1 STYCZNIA 2027 R. (PIĄTEK)';
const DATE_SHORT_UPPER = '1 STYCZNIA 2027 • PIĄTEK';
const BOOK = 'TRZECIA KSIĘGA MOJŻESZOWA';
const BOOK_SUB = 'Księga Kapłańska';
const READING = 'Kpł 23:1–44';
const TITLE = 'WYZNACZONE CZASY PANA I ŚWIĘTE ZGROMADZENIA';
const SUBTITLE =
  'Boży kalendarz łaski u progu nowego roku: szabat odpoczynku, Pascha i Przaśniki, snop pierwocin, Pięćdziesiątnica, pokłosie dla ubogich, trąbienie, Dzień Przebłagania i Święto Namiotów wypełnione w Jezusie Mesjaszu (Kpł 23:1–44; 1 Kor 5:7; 1 Kor 15:20; Kol 2:16–17)';
const MEMORY_REF = 'Trzecia Księga Mojżeszowa 23:3 (BCC)';
const MEMORY_VERSE_QUOTE =
  'Przez sześć dni będzie wykonywana praca, a siódmego dnia szabat uroczystego odpoczynku, święte zgromadzenie; żadnej pracy nie wykonujcie. Jest to szabat dla PANA we wszystkich waszych siedzibach.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'Pierwszego dnia roku 2027 dwudziesty trzeci rozdział Trzeciej Księgi Mojżeszowej (Księgi Kapłańskiej) otwiera przed nami Boży kalendarz zbawienia — „wyznaczone czasy PANA” (moadej YHWH) oraz „święte zgromadzenia” (mikraej kodesz). Gdy świat układa noworoczne plany wokół pośpiechu i własnych ambicji, Stwórca uczy swój lud, że czas należy do Niego! Wszystko zaczyna się od rytmu każdego tygodnia — szabatu uroczystego odpoczynku (w. 3), a następnie rozwija w siedmiu dorocznych świętach tworzących proroczą mapę historii odkupienia: wiosenne święta Paschy, Przaśników, Snopu Pierwocin i Pięćdziesiątnicy (w. 4–21) oraz jesienne święta Trąbienia, Dnia Przebłagania i Święta Namiotów (w. 23–44). Pośrodku kalendarza świąt Bóg umieszcza nakaz pozostawienia skraju pola i pokłosia dla ubogiego oraz przybysza (w. 22) — bo prawdziwa cześć przed Bogiem zawsze otwiera dłonie wobec potrzebujących! Cały ten porządek jest „cieniem rzeczy przyszłych, ciałem zaś jest Mesjasz” (Kol 2:17, BCC): Chrystus jest naszą Paschą (1 Kor 5:7), Pierwociną zmartwychwstałych (1 Kor 15:20), Dawcą Ducha w dniu Pięćdziesiątnicy (Dz 2:1–4), Arcykapłanem wchodzącym z własną krwią raz na zawsze (Hbr 9:12) i Przybytkiem Boga pośród ludzi (J 7:37–38; Obj 21:3)!';

const IMG_FILENAME = 'kc_day_93_wyznaczone_czasy_pana_kpl_23.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2027) — Biblia Christian Culture (Kpł 23:1–44)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const bccLev23 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bcc/chapters/LEV/023.json'), 'utf8'));
if (!bccLev23.verses || bccLev23.verses.length !== 44) {
  throw new Error(`Nieoczekiwana liczba wersetów w data/bcc/chapters/LEV/023.json: ${bccLev23.verses?.length}`);
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const renderPericopeVerses = (start, end) =>
  bccLev23.verses
    .filter((v) => v.number >= start && v.number <= end)
    .map((v) => `            <p class="mb-2"><span class="verse-num">${v.number}</span>${escapeHtml(v.text.trim())}</p>`)
    .join('\n');

// ── WERSJA 1 (TTS): ZERO CYFR, ZERO ZNAKÓW MARKDOWNOWYCH ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Dziewięćdziesiąty Trzeci

Czy układając kalendarz swojego nowego roku, oddajesz Bogu jedynie przypadkowe okruchy wolnych chwil, czy zapraszasz Stwórcę, aby On sam wyznaczył rytm Twojej pracy, odpoczynku, wdzięczności i świętowania?

Zatrzymaj się na chwilę w ten piątkowy, noworoczny poranek, pierwszego stycznia dwa tysiące dwudziestego siódmego roku. To pierwszy dzień nowego roku i dziewięćdziesiąty trzeci dzień naszej codziennej podróży przez Pismo Święte. Wczoraj w dwudziestym drugim rozdziale Trzeciej Księgi Mojżeszowej widzieliśmy świętość darów bez skazy składanych na ołtarzu Pana. Dziś otwieramy dwudziesty trzeci rozdział, w którym Bóg ogłasza swoje wyznaczone czasy oraz święte zgromadzenia. Tato, dziękujemy Ci za dar nowego roku, za każdy poranek Twojej łaski i za Jezusa Mesjasza, w którym wszystkie obietnice i święta Pisma znajdują swoje żywe wypełnienie!

Rozważmy dwudziesty trzeci rozdział Księgi Kapłańskiej w trzech wielkich obrazach. Po pierwsze, w wersetach od pierwszego do ósmego Bóg zaczyna swój kalendarz od tygodniowego odpoczynku i wiosennego wybawienia. Sześć dni pracy zwieńczonych siódmym dniem szabatu uroczystego odpoczynku uczy nas, że nasza wartość nie płynie z nieustannego pośpiechu, lecz z przynależności do Pana! Zaraz potem wiosną następują Pascha czternastego dnia pierwszego miesiąca oraz siedem dni Święta Przaśników — pamiątka nocy, w której krew baranka ocaliła Izraela, a w Nowym Przymierzu Jezus Mesjasz stał się naszą Paschą ofiarowaną za nas!

Po drugie, w wersetach od dziewiątego do dwudziestego drugiego otwiera się radosny czas żniw i troski o ubogich. Nazajutrz po szabacie kapłan unosił przed Panem snop pierwocin jęczmienia, a po pięćdziesięciu dniach, w Święto Tygodni zwane Pięćdziesiątnicą, składano dwa chleby z nowego ziarna. Jakże cudownie wypełniło się to w Jezusie! Chrystus powstał z martwych jako pierwszy snop i pierwocina tych, którzy zasnęli, a pięćdziesiąt dni później w dniu Pięćdziesiątnicy zesłał Ducha Świętego na zgromadzonych uczniów! A dokładnie w środku rozdziału o świętach Bóg dopisał ciche przykazanie miłosierdzia: nie dożynaj do końca skraju pola i nie zbieraj pokłosia — zostaw je ubogiemu i przybyszowi! Prawdziwa pobożność zawsze pamięta o głodnym sąsiedzie.

Po trzecie, w wersetach od dwudziestego trzeciego do czterdziestego czwartego następuje wielki finał siódmego miesiąca: Pamiątka Trąbienia budząca sumienia, uroczysty Dzień Przebłagania oraz siedmiodniowe Święto Namiotów pełne radości z palmowych gałązek i zamieszkania w szałasach na pamiątkę wyjścia z Egiptu. W Jezusie Mesjaszu te obrazy ożywają w pełnym blasku: On jest naszym Arcykapłanem, który raz na zawsze wszedł do nieba z własną krwią, by oczyścić nasze sumienia, On przyjdzie z powrotem przy dźwięku trąby Bożej i On w ostatnim dniu Święta Namiotów zawołał, że z wnętrza wierzących popłyną rzeki wody żywej, aż w wieczności zamieszka z nami na zawsze!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Przez sześć dni będzie wykonywana praca, a siódmego dnia szabat uroczystego odpoczynku, święte zgromadzenie; żadnej pracy nie wykonujcie. Jest to szabat dla PANA we wszystkich waszych siedzibach.” (Trzecia Księga Mojżeszowa, rozdział dwudziesty trzeci, werset trzeci, Biblia Christian Culture)

Zadanie Taktyczne:
Przeczytaj dziś cały dwudziesty trzeci rozdział Trzeciej Księgi Mojżeszowej oraz drugi rozdział Listu do Kolosan w przekładzie Biblia Christian Culture. W ten noworoczny dzień poświęć piętnaście minut na zaplanowanie swojego tygodnia tak, aby czas na Słowo Boże, odpoczynek w Panu oraz życzliwą pomoc dla kogoś potrzebującego miał w nim stałe, pierwsze miejsce!

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Wszechmogący PANIE, Władco czasów i pokoleń! Dziękujemy Ci za dwudziesty trzeci rozdział Trzeciej Księgi Mojżeszowej i za pierwszy poranek nowego roku, w który wprowadzasz nas Twoim pokojem. Wybacz nam, gdy dawaliśmy się zniewolić gorączce bez Bożego odpoczynku i zapominaliśmy o ubogim na skraju naszego pola. Panie Jezu Mesjaszu, nasza Pascho, Pierwocino zmartwychwstania i Dawco Ducha Świętego, bądź Panem każdego tygodnia i każdego miesiąca tego roku, napełniaj nas rzekami wody żywej i prowadź nas ku wiecznemu przybytkowi z Bogiem. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Wzrastaj w mądrości Bożego kalendarza przez sześćdziesiąt sześć miesięcy formacji w biblijnej akademii. Pamiętaj dziś, że odpoczynek, dziękczynienie i świętowanie w Mesjaszu są darem łaski, w którym Chrystus jest prawdziwym ciałem wszystkich starotestamentowych cieni!

Błogosławieństwo:
Niech pokój i radość Jezusa Mesjasza, siła do mądrej pracy, głęboki odpoczynek dla duszy oraz szczodre serce wobec bliźnich towarzyszą Tobie i całemu Twojemu domowi w ten piątek, pierwszego stycznia i przez cały nowy rok. Błogosławionego Nowego Roku! Podaj dalej.`;

if (/\d/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera cyfry!');
}
if (/[*_#`]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera znaki Markdown!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 93 (1 stycznia 2027 r., Piątek — Nowy Rok)
📖 Trzecia Księga Mojżeszowa (Kpł 23:1–44, BCC): Wyznaczone Czasy PANA i Święte Zgromadzenia

Czy układając kalendarz na rok 2027, powierzasz swój czas Bogu — od cotygodniowego odpoczynku aż po pamięć o ubogim na skraju pola?

W 93. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) czytamy w Nowy Rok 23. rozdział Księgi Kapłańskiej w przekładzie Biblia Christian Culture (Kpł 23:1–44: https://polskieradio.cc/biblia-christian-culture/3-mojzeszowa/23/tekst). Odkryj 3 filary tej lekcji:
1️⃣ Tygodniowy szabat i święta wiosenne — Pascha, Przaśniki, Pierwociny i Pięćdziesiątnica (Kpł 23:1–21): Po sześciu dniach pracy Bóg wyznacza siódmego dnia „szabat uroczystego odpoczynku” (w. 3), a potem wiosenne kamienie milowe zbawienia: Paschę i Przaśniki (w. 4–8), Snop Pierwocin (w. 9–14) i Święto Pięćdziesiątnicy (w. 15–21). W Nowym Testamencie wypełnia je Mesjasz: nasza Pascha (1 Kor 5:7), Pierwocina zmartwychwstałych (1 Kor 15:20) i Dawca Ducha Świętego (Dz 2:1–4)!
2️⃣ Pokłosie dla ubogiego i przybysza w sercu świąt (Kpł 23:22): „nie dożynaj do końca skraju twojego pola podczas żniw i nie zbieraj pokłosia twojego żniwa; zostaw je ubogiemu i przybyszowi” (Kpł 23:22, BCC). Świętowanie przed PANEM zawsze otwiera rękę dla słabszych!
3️⃣ Święta jesienne — Trąbienie, Przebłaganie i Namioty (Kpł 23:23–44 → NT): Pamiątka trąbienia (w. 23–25), Dzień Przebłagania (w. 26–32) oraz radosne Święto Namiotów (w. 33–43) kierują nasz wzrok ku jednorazowej ofierze Chrystusa (Hbr 9:12, 24), powrotowi Pana przy głosie trąby Boga (1 Tes 4:16) oraz rzekom wody żywej płynącym z wiary w Jezusa (J 7:37–38)!

Jezus mówi dziś do Ciebie (BCC):
• „Przez sześć dni będzie wykonywana praca, a siódmego dnia szabat uroczystego odpoczynku, święte zgromadzenie; żadnej pracy nie wykonujcie. Jest to szabat dla PANA we wszystkich waszych siedzibach.” (Kpł 23:3, BCC)
• „Niech więc nikt was nie sądzi w jedzeniu ani w piciu, ani co do święta, nowiu czy szabatów, które są cieniem rzeczy przyszłych, ciałem zaś jest Mesjasz.” (Kol 2:16–17, BCC)

Zadanie Taktyczne:
• Czytaj: Kpł 23:1–44 (BCC) oraz Kol 2:16–17; 1 Kor 5:7–8; 1 Kor 15:20–23; Dz 2:1–4; Hbr 4:9–10; Hbr 9:11–14; J 7:37–39; Obj 21:3.
• Wierz: Wszystkie wyznaczone czasy Boga znajdują swój sens i pełnię w Jezusie Mesjaszu — w Nim masz odpoczynek duszy, pojednanie i żywą nadzieję!
• Działaj: W pierwszy dzień roku 2027 zaplanuj w swoim tygodniu stały rytm Słowa i odpoczynku przed PANEM oraz zostaw konkretne „pokłosie” dobra dla osoby samotnej lub potrzebującej!

Studiuj pełny tekst BCC (44/44 wersety), 12 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-93

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 93 (Kpł 23:3 BCC / Kol 2:17): Boży kalendarz na Nowy Rok — od szabatu odpoczynku po Paschę, Pierwociny i Święto Namiotów w Mesjaszu! Zostaw też „pokłosie” dobra dla potrzebujących: polskieradio.cc/akademia/kurscodzienny/dzien-93`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi uroczysty świt na pustyni Synaj: namiot spotkania w złotym świetle poranka, a na pierwszym planie snop pierwocin jęczmienia, dwa chleby pszenne, gałązki oliwne i palmowe z owocami cytrusowymi oraz dwie srebrne trąby obok szałasu z gałęzi (Kpł 23:2, 11, 17, 24, 40). Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 93: WYZNACZONE CZASY PANA I ŚWIĘTE ZGROMADZENIA (KPŁ 23:1–44)”.

[INTRO: NOWY ROK W RYTMIE BOŻEGO KALENDARZA]
Noemi: Błogosławionego Nowego Roku! Witamy Was serdecznie w ten piątkowy poranek, pierwszego stycznia dwa tysiące dwudziestego siódmego roku, w studiu Christian Culture TV oraz w dziewięćdziesiątym trzecim dniu naszej podróży „Z Biblią za Pan Brat”. Wczoraj w dwudziestym drugim rozdziale Księgi Kapłańskiej mówiliśmy o świętych darach i ofiarach bez skazy. A dziś, dokładnie w pierwszy dzień nowego roku, Bóg otwiera przed nami swój własny kalendarz — dwudziesty trzeci rozdział Księgi Kapłańskiej w przekładzie Biblia Christian Culture!
Sara: Witaj Noemi, błogosławionego pierwszego stycznia, drodzy widzowie! Trudno wyobrazić sobie lepszy tekst na Nowy Rok niż Kpł 23:1–44! Gdy cały świat układa postanowienia i wyścigi z czasem, Stwórca mówi do nas przez Mojżesza: „Wyznaczone czasy PANA, które będziecie ogłaszać jako święte zgromadzenia — oto są Moje wyznaczone czasy” (Kpł 23:2, BCC). To Bóg jest Panem naszego kalendarza!

[ANALIZA PROBLEMOWA: OD SZABATU DO ŚWIĘTA NAMIOTÓW I POKŁOSIA]
Noemi: Zobaczmy tę niesamowitą architekturę czasu w Kpł 23! Wszystko zaczyna się od cotygodniowego rytmu: „Przez sześć dni będzie wykonywana praca, a siódmego dnia szabat uroczystego odpoczynku, święte zgromadzenie” (Kpł 23:3, BCC). A dalej rozpościera się siedem wielkich świąt roku! Wiosną mamy Paschę (w. 5), Święto Przaśników (w. 6–8), Snop Pierwocin unoszony nazajutrz po szabacie (w. 10–14) oraz Pięćdziesiątnicę — odliczenie pięćdziesięciu dni i złożenie dwóch nowych chlebów (w. 15–21)!
Sara: Ale spójrzmy na werset dwudziesty drugi, który Bóg umieścił dokładnie w sercu tego kalendarza świąt! „Gdy będziecie zbierać żniwo waszej ziemi, nie dożynaj do końca skraju twojego pola podczas żniw i nie zbieraj pokłosia twojego żniwa; zostaw je ubogiemu i przybyszowi. Ja jestem PAN, wasz Bóg” (Kpł 23:22, BCC)! Bóg przypomina nam, że żadne święto nie jest prawdziwe, jeśli zamykamy serce i spichlerz przed potrzebującym! A jesienią siódmego miesiąca przychodzą trzy kolejne święta: Pamiątka Trąbienia (w. 24), Dzień Przebłagania — jedyny dzień umartwienia dusz i pojednania (w. 27–32) — i na koniec siedem dni radosnego Święta Namiotów pod gałęziami palmowymi, wspominających wyjście z Egiptu (w. 34–43)!

[SŁOWO ROZKAZU: CIEMNOŚĆ CIENI I PEŁNIA W MESJASZU]
Noemi: Dlaczego cały ten kalendarz jest tak głęboko chrześcijański? Apostoł Paweł wyjaśnia to jednym zdaniem w Kol 2:16–17 (BCC): wszystkie święta, nowie i szabaty „są cieniem rzeczy przyszłych, ciałem zaś jest Mesjasz”! Każde święto z Kpł 23 to proroczy portret Jezusa!
Sara: Zobaczmy tę precyzję Boga! Jezus umarł dokładnie jako nasza Pascha — „nasza Pascha bowiem została ofiarowana — Mesjasz” (1 Kor 5:7, BCC)! Zmartwychwstał w dzień unoszenia snopu pierwocin: „Teraz zaś Mesjasz został wzbudzony z martwych, jako pierwocina tych, którzy zasnęli” (1 Kor 15:20, BCC)! Pięćdziesiąt dni później, dokładnie w dniu Pięćdziesiątnicy, zstąpił Duch Święty (Dz 2:1–4, BCC)! W Dniu Przebłagania nasz Arcykapłan wszedł „przez własną krew... raz na zawsze do świętych, znalazłszy wieczne odkupienie” (Hbr 9:12, BCC)! A w Święto Namiotów Jezus zawołał: „Jeśli ktoś pragnie, niech przychodzi do Mnie i niech pije!” (J 7:37, BCC), zapowiadając dzień, gdy usłyszymy: „Oto przybytek Boga z ludźmi” (Obj 21:3, BCC)!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jakie trzy kroki podejmiemy w ten pierwszy dzień roku, 1 stycznia?
• Czytaj: Kpł 23:1–44 (BCC) oraz Kol 2:16–17, 1 Kor 5:7–8, 1 Kor 15:20–23, Dz 2:1–4, Hbr 9:11–14 i J 7:37–39.
• Wierz: Jezus Mesjasz jest prawdziwym ciałem wszystkich świąt PANA — w Nim masz odpoczynek duszy, przebłaganie i żywą nadzieję!
• Działaj: Uporządkuj swój kalendarz tygodnia z miejscem dla Boga i odpoczynku oraz zostaw dziś konkretne „pokłosie” dobra dla osoby ubogiej, chorej albo samotnej!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się wspólnie u progu roku 2027! Wszechmogący PANIE, Władco czasów i wieczności! Dziękujemy Ci za dwudziesty trzeci rozdział Księgi Kapłańskiej i za dar nowego roku, który przyjmujemy z Twojej ręki. Wybacz nam dni przeżyte w nerwowym pośpiechu bez Twojego odpoczynku i chwile, w których wycinaliśmy nasze pole do ostatniego kłosa, zapominając o ubogim i przybyszu!
Noemi: Panie Jezu Mesjaszu, nasza Pascho, Pierwocino zmartwychwstania, nasz Arcykapłanie i Dawco Ducha Świętego! Napełniaj nas w całym 2027 roku rzekami wody żywej, ucz nas świętowania w szczerości i prawdzie oraz prowadź nas aż do dnia, gdy przy dźwięku trąby Boga staniemy w Twoim wiecznym przybytku. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech pokój, światło Słowa i radość z obecności Mesjasza wypełniają cały Wasz 2027 rok!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro, w sobotę 2 stycznia i w dziewięćdziesiątym czwartym dniu naszego kursu, otworzymy dwudziesty czwarty rozdział Księgi Kapłańskiej — o czystej oliwie świecznika, dwunastu plackach pokładnych i świętości Imienia PANA w Kpł 24:1–23 (BCC)!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: WYZNACZONE CZASY PANA I ŚWIĘTE ZGROMADZENIA (KPŁ 23:1–44, BCC) — BOŻY KALENDARZ ODKUPIENIA W MESJASZU
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 1 stycznia 2027 r.

Dwudziesty trzeci rozdział Trzeciej Księgi Mojżeszowej (Kpł 23:1–44, Biblia Christian Culture) jest jedynym miejscem w całym Pięcioksięgu, które zestawia w jednym pełnym kalendarzu zarówno cotygodniowy szabat, jak i siedem dorocznych „wyznaczonych czasów PANA” (*moadej YHWH*, H4150). Ogłoszony symbolicznie na łamach kursu „Z Biblią za Pan Brat” w pierwszym dniu nowego roku 2027, rozdział ten odsłania teologię czasu: historia nie jest chaotycznym ciągiem przypadków, lecz uporządkowaną pedagogią Bożej łaski prowadzącą do Jezusa Mesjasza.

1. Szabat odpoczynku i wiosenny cykl odkupienia (Kpł 23:1–21)
> „Przez sześć dni będzie wykonywana praca, a siódmego dnia szabat uroczystego odpoczynku, święte zgromadzenie; żadnej pracy nie wykonujcie. Jest to szabat dla PANA we wszystkich waszych siedzibach.” — Trzecia Księga Mojżeszowa 23:3 (BCC)

Kalendarz otwiera cotygodniowy *szabat szabbaton* (H7676 / H7677) i *mikra-kodesz* (H4744 / H6944 — święte zgromadzenie), przypominający, że odpoczynek jest darem Stwórcy, a nie luksusem po wyczerpaniu wszystkich sił (por. Hbr 4:9–10; Mt 11:28, BCC). Następnie wiosną następują cztery etapy: Pascha (*Pesach*, H6453; w. 5), Święto Przaśników (w. 6–8), Snop Pierwocin (*omer reszit*, H6016 / H7225) unoszony „nazajutrz po szabacie” (w. 10–14) oraz Święto Tygodni po odliczeniu pięćdziesięciu dni z dwoma chlebami na zakwasie (w. 15–21). Nowy Testament odczytuje ten ciąg jako dokładny zapis dzieła Chrystusa: śmierć Baranka Paschy (1 Kor 5:7, BCC), zmartwychwstanie jako „pierwociny tych, którzy zasnęli” (1 Kor 15:20, BCC) oraz wylanie Ducha Świętego w dzień Pięćdziesiątnicy (Dz 2:1–4, BCC).

2. Etyka skraju pola: troska o ubogiego i przybysza (Kpł 23:22)
> „Gdy będziecie zbierać żniwo waszej ziemi, nie dożynaj do końca skraju twojego pola podczas żniw i nie zbieraj pokłosia twojego żniwa; zostaw je ubogiemu i przybyszowi. Ja jestem PAN, wasz Bóg.” — Trzecia Księga Mojżeszowa 23:22 (BCC)

Umieszczenie przepisu o *peah* (H6285 — skraj pola) i *leket* (H3951 — pokłosie) dokładnie pomiędzy Świętem Tygodni a cyklem jesiennym (por. Kpł 19:9–10; Rt 2:2–17) pokazuje jedność kultu i miłosierdzia. Człowiek radujący się z Bożego błogosławieństwa plonów zostawia margines swojego zysku dla *ani* (H6041 — ubogiego) i *ger* (H1616 — przybysza).

3. Jesienne święta finału: Trąbienie, Dzień Przebłagania i Namioty (Kpł 23:23–44 → NT)
> „W namiotach mieszkajcie przez siedem dni; każdy rodowity mieszkaniec w Izraelu niech mieszka w namiotach, aby wasze pokolenia wiedziały, że w namiotach kazałem mieszkać synom Izraela, gdy wyprowadziłem ich z ziemi Egiptu. Ja jestem PAN, wasz Bóg.” — Trzecia Księga Mojżeszowa 23:42–43 (BCC)

Siódmy miesiąc otwiera „pamiątka trąbienia” (*zichron terua*, H2146 / H8643; w. 24), dziesiątego dnia przypada *Jom ha-Kippurim* (Dzień Przebłagania, w. 27–32) z wezwaniem do umartwienia dusz i powstrzymania wszelkiej pracy, a od piętnastego dnia trwa siedmiodniowe Święto Namiotów (*Chag ha-Sukkot*, H5521; w. 34–43) z ósmym dniem uroczystego zakończenia (*aceret*, H6116; w. 36). W Chrystusie wszystkie te „cienie rzeczy przyszłych” spotykają swoje „ciało” (Kol 2:17, BCC): jednorazowe przebłaganie dokonane własną krwią Mesjasza w niebiańskiej świątyni (Hbr 9:12, 24, BCC), eschatologiczne zgromadzenie przy „trąbie Boga” (1 Tes 4:16, BCC) oraz obietnica rzek wody żywej wypowiedziana w wielkim dniu Święta Namiotów (J 7:37–38, BCC) prowadząca do przybytku Boga z ludźmi w Nowym Jeruzalem (Obj 21:3, BCC).

📌 PODSUMOWANIE REDAKCYJNE CCN:
Trzecia Księga Mojżeszowa 23:1–44 (BCC) uczy, że czas człowieka nabiera sensu w rytmie Bożych wyznaczonych czasów — w odpoczynku, wdzięczności, miłosierdziu dla ubogich oraz w pełnym zaufaniu Jezusowi Mesjaszowi, w którym wypełnia się każde święto Pisma.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/biblia-christian-culture`;

// ── QUIZ: 20 PYTAŃ Z KPŁ 23:1–44 (100% ZGODNE Z BCC, ZRÓŻNICOWANE ODPOWIEDZI) ──
const quizItems = [
  {
    q: '1. Jak nazywa Kpł 23:2 (BCC) święta ustanowione przez Boga w 23. rozdziale Księgi Kapłańskiej?',
    a: [
      'Zwyczajami rolniczymi starszych z Jerycha',
      'Wyznaczonymi czasami PANA i świętymi zgromadzeniami',
      'Tymczasowymi obrzędami dla samych pielgrzymów na pustyni',
      'Świętami handlowymi miast nadmorskich',
    ],
    c: 1,
    note: 'Kpł 23:2 (BCC): „Wyznaczone czasy PANA, które będziecie ogłaszać jako święte zgromadzenia — oto są Moje wyznaczone czasy:”.',
  },
  {
    q: '2. Jakie święto otwiera listę wyznaczonych czasów PANA w Kpł 23:3 (BCC)?',
    a: [
      'Coroczne Święto Namiotów',
      'Miesięczny nów księżyca',
      'Cotygodniowy szabat uroczystego odpoczynku siódmego dnia',
      'Dzień poświęcenia murów obozu',
    ],
    c: 2,
    note: 'Kpł 23:3 (BCC) stawia na pierwszym miejscu cotygodniowy rytm pracy i odpoczynku: „a siódmego dnia szabat uroczystego odpoczynku, święte zgromadzenie; żadnej pracy nie wykonujcie”.',
  },
  {
    q: '3. Kiedy według Kpł 23:5 (BCC) przypadała Pascha dla PANA?',
    a: [
      'W pierwszym miesiącu, czternastego dnia miesiąca, o zmierzchu',
      'W trzecim miesiącu, pierwszego dnia o świcie',
      'W siódmym miesiącu, dziesiątego dnia w południe',
      'W dwunastym miesiącu, ostatniej nocy roku',
    ],
    c: 0,
    note: 'Kpł 23:5 (BCC): „W pierwszym miesiącu, czternastego dnia miesiąca, o zmierzchu, Pascha dla PANA.”',
  },
  {
    q: '4. Ile dni trwało Święto Przaśników rozpoczynające się piętnastego dnia pierwszego miesiąca według Kpł 23:6–8 (BCC)?',
    a: [
      'Trzy dni',
      'Pięć dni',
      'Czterdzieści dni',
      'Siedem dni, ze świętym zgromadzeniem pierwszego i siódmego dnia',
    ],
    c: 3,
    note: 'Kpł 23:6–8 (BCC): przez siedem dni jedzono przaśne chleby, a pierwszego i siódmego dnia zwoływano święte zgromadzenie bez pracy służebnej.',
  },
  {
    q: '5. Co Izraelici mieli przynieść kapłanowi po wejściu do ziemi obiecanej i zebraniu pierwszego żniwa według Kpł 23:10–11 (BCC)?',
    a: [
      'Dziesięć wozów suchego drewna cedrowego',
      'Snop pierwocin swojego żniwa, który kapłan unosił przed PANEM nazajutrz po szabacie',
      'Srebrną czarę z pustyni Synaj',
      'Dwa kosze suszonych fig z doliny Jordanu',
    ],
    c: 1,
    note: 'Kpł 23:10–11 (BCC): kapłan unosił snop pierwocin przed PANEM nazajutrz po szabacie, aby lud znalazł przychylność.',
  },
  {
    q: '6. Jaką ofiarę ze zwierzęcia należało złożyć w dniu uniesienia snopu pierwocin według Kpł 23:12 (BCC)?',
    a: [
      'Baranka bez skazy, rocznego, na całopalenie dla PANA',
      'Dwa gołębie z górskiej skały',
      'Siedem kozłów bez ofiary z pokarmów',
      'Starego wołu po zakończeniu orki',
    ],
    c: 0,
    note: 'Kpł 23:12 (BCC): „W dniu, gdy uniesiecie snop, złóżcie baranka bez skazy, rocznego, na całopalenie dla PANA.”',
  },
  {
    q: '7. Czego nie wolno było jeść aż do dnia przyniesienia ofiary pierwocin według Kpł 23:14 (BCC)?',
    a: [
      'Mleka koziego i miodu leśnego',
      'Solonych ryb z wybrzeża',
      'Chleba, prażonego ziarna ani świeżych kłosów z nowego plonu',
      'Oliwek i winogron z zeszłego roku',
    ],
    c: 2,
    note: 'Kpł 23:14 (BCC) uczy pierwszeństwa Boga: nowe zbiory nie były spożywane, dopóki pierwszy snop nie został oddany PANU.',
  },
  {
    q: '8. Ile dni należało odliczyć od dnia przyniesienia snopu uniesienia do nowej ofiary z pokarmów według Kpł 23:15–16 (BCC)?',
    a: [
      'Dwanaście dni',
      'Czterdzieści dni',
      'Sto dni',
      'Siedem pełnych tygodni — pięćdziesiąt dni (Pięćdziesiątnica)',
    ],
    c: 3,
    note: 'Kpł 23:15–16 (BCC): „odliczcie pięćdziesiąt dni i złóżcie nową ofiarę z pokarmów dla PANA.”',
  },
  {
    q: '9. Jaki wyjątkowy szczegół wyróżniał dwa chleby uniesienia przynoszone pięćdziesiątego dnia według Kpł 23:17 (BCC)?',
    a: [
      'Były upieczone na zakwasie jako pierwociny dla PANA',
      'Były pieczone wyłącznie z jęczmienia bez użycia ognia',
      'Musiały być przechowywane przez cały rok w skrzyni',
      'Składano je tylko z rąk obcych posłów',
    ],
    c: 0,
    note: 'Kpł 23:17 (BCC): „będą z dwóch dziesiątych części najczystszej mąki, upieczone na zakwasie, jako pierwociny dla PANA.”',
  },
  {
    q: '10. Kogo nakazuje wspomóc werset Kpł 23:22 (BCC), umieszczony pośrodku kalendarza świąt?',
    a: [
      'Wyłącznie najbogatszych kupców karawanowych',
      'Ubogiego i przybysza — przez niedożynanie skraju pola i zostawianie pokłosia',
      'Jedynie żołnierzy wracających z dalekiej wyprawy',
      'Budowniczych murów w obcych miastach',
    ],
    c: 1,
    note: 'Kpł 23:22 (BCC): „zostaw je ubogiemu i przybyszowi. Ja jestem PAN, wasz Bóg”.',
  },
  {
    q: '11. Co obchodzono pierwszego dnia siódmego miesiąca według Kpł 23:24–25 (BCC)?',
    a: [
      'Post w namiotach przez siedem dni',
      'Wspomnienie budowy wieży na równinie',
      'Uroczysty odpoczynek — pamiątkę trąbienia, święte zgromadzenie i ofiarę ogniową',
      'Wybór dwunastu sędziów nad Jordanem',
    ],
    c: 2,
    note: 'Kpł 23:24 (BCC): „W siódmym miesiącu, pierwszego dnia miesiąca, będziecie mieli uroczysty odpoczynek, pamiątkę trąbienia, święte zgromadzenie.”',
  },
  {
    q: '12. Którego dnia przypadał Dzień Przebłagania i co było jego szczególną postawą serca według Kpł 23:27–28 (BCC)?',
    a: [
      'Pierwszego dnia pierwszego miesiąca, przy uczcie z nowego wina',
      'Dwudziestego dnia piątego miesiąca, przy zbiorze winogron',
      'Piętnastego dnia siódmego miesiąca, przy śpiewie pielgrzymów',
      'Dziesiątego dnia siódmego miesiąca — święte zgromadzenie, umartwienie dusz i powstrzymanie się od wszelkiej pracy',
    ],
    c: 3,
    note: 'Kpł 23:27–28 (BCC): jedyny dzień postu i skruchy w kalendarzu Tory, „gdyż jest to Dzień Przebłagania, aby dokonano za was przebłagania przed PANEM, waszym Bogiem”.',
  },
  {
    q: '13. W jaki sposób według Kpł 23:32 (BCC) liczono czas świętowania Dnia Przebłagania?',
    a: [
      'Dziewiątego dnia miesiąca wieczorem, od wieczora do wieczora',
      'Od południa dziesiątego dnia do południa dnia jedenastego',
      'Wyłącznie w godzinach porannych przed wschodem słońca',
      'Od północy do północy według zegara słonecznego',
    ],
    c: 0,
    note: 'Kpł 23:32 (BCC): „Dziewiątego dnia miesiąca wieczorem, od wieczora do wieczora, świętujcie wasz szabat.”',
  },
  {
    q: '14. Od którego dnia siódmego miesiąca i jak długo trwało Święto Namiotów według Kpł 23:34–36 (BCC)?',
    a: [
      'Od pierwszego dnia przez trzy dni',
      'Od piętnastego dnia przez siedem dni, z ósmym dniem uroczystego zakończenia',
      'Od dziesiątego dnia przez dwa dni',
      'Od dwudziestego piątego dnia przez czternaście dni',
    ],
    c: 1,
    note: 'Kpł 23:34–36 (BCC): siedem dni Święta Namiotów od 15. dnia siódmego miesiąca oraz ósmy dzień uroczystego zakończenia (aceret).',
  },
  {
    q: '15. Jakie rośliny mieli wziąć Izraelici pierwszego dnia Święta Namiotów i co im nakazano w Kpł 23:40 (BCC)?',
    a: [
      'Tylko suche trzciny i ciernie pustynne w ciszy',
      'Wyłącznie kłosy jęczmienia i gorzkie zioła',
      'Owoc pięknego drzewa, gałęzie palmowe, gałąź gęstego drzewa i wierzby znad potoku — aby radować się przed PANEM przez siedem dni',
      'Kamienie z koryta rzeki na pamiątkę potopu',
    ],
    c: 2,
    note: 'Kpł 23:40 (BCC) wzywa do siedmiodniowej radości przed PANEM z owocami i gałęziami dziękczynienia za plon ziemi.',
  },
  {
    q: '16. Co miały przypominać przyszłym pokoleniom szałasy/namioty w Kpł 23:42–43 (BCC)?',
    a: [
      'Wojny z królami Asyrii za panowania Dawida',
      'Budowę pierwszego portu nad Morzem Czerwonym',
      'Okres suszy w czasach Abrahama',
      'Że Bóg kazał mieszkać synom Izraela w namiotach, gdy wyprowadził ich z ziemi Egiptu',
    ],
    c: 3,
    note: 'Kpł 23:43 (BCC): „aby wasze pokolenia wiedziały, że w namiotach kazałem mieszkać synom Izraela, gdy wyprowadziłem ich z ziemi Egiptu.”',
  },
  {
    q: '17. Jak apostoł Paweł opisuje relację między starotestamentowymi świętami i szabatami a Mesjaszem w Kol 2:16–17 (BCC)?',
    a: [
      'Są „cieniem rzeczy przyszłych, ciałem zaś jest Mesjasz”',
      'Nie mają żadnego znaczenia proroczego w Piśmie Świętym',
      'Zostały napisane wyłącznie dla aniołów w niebie',
      'Są ważniejsze od wiary w zmartwychwstanie Chrystusa',
    ],
    c: 0,
    note: 'Kol 2:17 (BCC): „które są cieniem rzeczy przyszłych, ciałem zaś jest Mesjasz.”',
  },
  {
    q: '18. Które święto z Kpł 23 znajduje bezpośrednie wypełnienie w zmartwychwstaniu Jezusa według 1 Kor 15:20 (BCC)?',
    a: [
      'Pamiątka trąbienia na początku jesieni',
      'Snop pierwocin — „Teraz zaś Mesjasz został wzbudzony z martwych, jako pierwocina tych, którzy zasnęli”',
      'Dzień Przebłagania bez zmartwychwstania',
      'Niedziela poprzedzająca wyjście z Egiptu',
    ],
    c: 1,
    note: '1 Kor 15:20 (BCC) wprost nazywa zmartwychwstałego Chrystusa „pierwociną tych, którzy zasnęli” (por. Kpł 23:10–11).',
  },
  {
    q: '19. Co uczynił Jezus „w ostatnim, wielkim dniu święta” Namiotów według J 7:37–39 (BCC)?',
    a: [
      'Zamknął bramy świątyni przed pielgrzymami z Galilei',
      'Nakazał zbudować nowy ołtarz ze złota poza miastem',
      'Stanął i zawołał: „Jeśli ktoś pragnie, niech przychodzi do Mnie i niech pije!” — zapowiadając dar Ducha Świętego',
      'Zabrał ze sobą jedynie dziesięciu uczonych w Piśmie na pustynię',
    ],
    c: 2,
    note: 'J 7:37–39 (BCC): w wielkim dniu Święta Namiotów Jezus ogłasza, że z wnętrza wierzących Mu popłyną rzeki wody żywej — dar Ducha Świętego.',
  },
  {
    q: '20. Co pozostaje dla ludu Boga w Chrystusie według Hbr 4:9–10 (BCC)?',
    a: [
      'Nieustanny lęk przed sądem bez żadnej pewności',
      'Obowiązek corocznych podróży do Egiptu',
      'Powrót do składania ofiar ze zwierząt w namiocie na pustyni',
      '„Szabatowy odpoczynek dla ludu Boga” — wejście w odpoczynek od własnych dzieł w dziele Mesjasza',
    ],
    c: 3,
    note: 'Hbr 4:9–10 (BCC): „A zatem pozostaje szabatowy odpoczynek dla ludu Boga. Kto bowiem wszedł do Jego odpoczynku, i sam odpoczął od swoich dzieł, jak Bóg od swoich.”',
  },
];

// ── PEŁNA LEKCJA TEKSTOWA (DOCX + ARCHIWUM TXT — 12 OBOWIĄZKOWYCH SEKCJI, 45 PKT EGZEGEZY) ──
const lessonDocxText = `Z BIBLIĄ ZA PAN BRAT — DZIEŃ ${DAY_NUM} (${DATE_FORMATTED})
${BOOK} (${BOOK_SUB}): ${READING} — ${TITLE}
Werset pamięciowy: ${MEMORY_VERSE}

ZANIM OTWORZYSZ BIBLIĘ — PODRÓŻ PRZEZ 66 KSIĄG PISMA ŚWIĘTEGO
Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie 66 ksiąg Pisma Świętego — rozdział po rozdziale, dzień po dniu. Dziś jest Dzień ${DAY_NUM} (${DATE_FORMATTED}): pierwszego dnia nowego roku 2027 otwieramy dwudziesty trzeci rozdział Trzeciej Księgi Mojżeszowej (${READING}, Biblia Christian Culture). Gdy wczoraj w dwudziestym drugim rozdziale patrzyliśmy na świętość darów składanych przed PANEM, dziś Bóg porządkuje sam czas swojego ludu! Rozdział ten jest pełnym kalendarzem „wyznaczonych czasów PANA” (moadej YHWH) i „świętych zgromadzeń” (mikraej kodesz): od cotygodniowego szabatu odpoczynku, przez wiosenny cykl Paschy, Przaśników, Snopu Pierwocin i Pięćdziesiątnicy, przez przykazanie zostawienia pokłosia ubogiemu i przybyszowi, aż po jesienne święta Trąbienia, Dnia Przebłagania i Święta Namiotów. A wszystko to prowadzi prosto do Jezusa Mesjasza, który jest „ciałem” każdego z tych proroczych cieni (Kol 2:16–17; 1 Kor 5:7; 1 Kor 15:20; Hbr 9:12; J 7:37–38, BCC)!

TEKST PISMA ŚWIĘTEGO — ${READING} (BIBLIA CHRISTIAN CULTURE — BCC)
${bccLev23.verses.map((v) => `${v.number} ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (KPŁ 23:1–44)
• H4150 — מוֹעֵד (moed / l.mn. moadim): wyznaczony czas / spotkanie w porze wyznaczonej przez Boga — nie przypadkowa data, lecz termin wyznaczony przez Stwórcę (Kpł 23:2, 4, 37, 44).
• H4744 — מִקְרָא קֹדֶשׁ (mikra kodesz): święte zgromadzenie / zwołanie ludu na spotkanie z PANEM i Jego Słowem (Kpł 23:2–4, 7–8, 21, 24, 27, 35–37).
• H7676 / H7677 — שַׁבָּת / שַׁבָּתוֹן (szabat / szabbaton): uroczysty odpoczynek / ustanie od pracy — siódmy dzień oraz uroczyste święta powstrzymania pracy służebnej (Kpł 23:3, 11, 15–16, 24, 32, 38–39).
• H6453 — פֶּסַח (Pesach): Pascha / ominięcie — pamiątka krwi baranka chroniącej domy Izraela w noc wyjścia z Egiptu (Kpł 23:5).
• H4682 — מַצּוֹת (maccot): przaśniki / niekwaszone chleby — znak pośpiechu wybawienia i czystości bez zakwasu obłudy (Kpł 23:6).
• H6016 / H7225 — עֹמֶר רֵאשִׁית (omer reszit): snop pierwocin — pierwszy kłos żniwa unoszony przed PANEM nazajutrz po szabacie (Kpł 23:10–12, 15).
• H8573 — תְּנוּפָה (tenufa): uniesienie / ofiara kołysania — gest oddania plonu przed obliczem PANA (Kpł 23:15, 17, 20).
• H1061 — בִּכּוּרִים (bikkurim): pierwociny nowych zbiorów w dniu Pięćdziesiątnicy — dwa chleby na zakwasie (Kpł 23:17, 20).
• H6285 / H3951 — פֵּאָה / לֶקֶט (peah / leket): skraj pola / pokłosie — część plonu zostawiona ubogiemu i przybyszowi (Kpł 23:22).
• H2146 / H8643 — זִכְרוֹן תְּרוּעָה (zichron terua): pamiątka trąbienia / radosnego lub ostrzegawczego alarmu rogu (Kpł 23:24).
• H3725 / H6031 — יוֹם הַכִּפֻּרִים / עָנָה (Jom ha-Kippurim / ana): Dzień Przebłagania oraz ukorzenie / umartwienie duszy przed Bogiem (Kpł 23:27–32).
• H5521 / H6116 — סֻכָּה / עֲצֶרֶת (sukka / aceret): szałas/namiot z gałęzi oraz uroczyste zgromadzenie zamknięcia ósmego dnia (Kpł 23:34, 36, 42–43).

ANALIZA EGZEGETYCZNA & FORMACJA TEOLOGICZNA (5 CZĘŚCI, 45 PUNKTÓW)

CZĘŚĆ I. WYZNACZONE CZASY PANA, SZABAT, PASCHA I PRZAŚNIKI (KPŁ 23:1–8)
1. Kpł 23:1–2: „Wyznaczone czasy PANA (moadej YHWH, H4150), które będziecie ogłaszać jako święte zgromadzenia — oto są Moje wyznaczone czasy” — Bóg dwukrotnie podkreśla, że święte terminy są „Moje”! To nie człowiek wymyśla kalendarz dostępu do Boga, lecz Bóg zaprasza lud na wyznaczone przez siebie spotkania!
2. Kpł 23:2: Termin mikra kodesz (H4744, „święte zgromadzenie”) oznacza publiczne zwołanie wspólnoty: wiara biblijna nigdy nie zamyka się wyłącznie w prywatnej samotności, lecz gromadzi lud wokół Słowa i ołtarza.
3. Kpł 23:3: „Przez sześć dni będzie wykonywana praca, a siódmego dnia szabat uroczystego odpoczynku, święte zgromadzenie; żadnej pracy nie wykonujcie” — w pierwszy dzień nowego roku Bóg stawia szabat przed wszystkimi innymi świętami! Zanim zaplanujesz wielkie cele, pamiętaj, że praca ma granicę wyznaczoną przez Stwórcę.
4. Kpł 23:3: „Jest to szabat dla PANA we wszystkich waszych siedzibach” — nawet gdy nie stoisz w świątyni, w każdym domu i mieście czas siódmego dnia należy do odpoczynku w PANU (por. Wj 20:8–11; Pwt 5:12–15).
5. Kpł 23:4–5: „W pierwszym miesiącu, czternastego dnia miesiąca, o zmierzchu, Pascha dla PANA” — rok biblijny rozpoczyna się wiosną od pamięci o wyzwoleniu z niewoli! Kalendarz ludu Bożego zawsze mierzy czas od łaski ocalenia przez krew baranka (Wj 12:2–13).
6. Kpł 23:5: Wyrażenie „o zmierzchu” (dosł. „między wieczorami”, ben ha-arbajim) wyznaczało godzinę zabicia baranka paschalnego — tę samą porę, o której Jezus Mesjasz oddał ducha na krzyżu Golgoty!
7. Kpł 23:6: „A piętnastego dnia tego miesiąca Święto Przaśników dla PANA; przez siedem dni jedzcie przaśne chleby” — po nocy wyzwolenia następuje cały tydzień czystego życia bez starego zakwasu (por. 1 Kor 5:7–8).
8. Kpł 23:7–8: Pierwszy i siódmy dzień Święta Przaśników to święte zgromadzenia bez „pracy służebnej” (melechet awoda) — Bóg otacza cały tydzień świętowania klamrą modlitwy i odpoczynku od codziennego mozołu.
9. Kpł 23:1–8: W pierwszym dniu 2027 roku uczymy się od Boga, że dobry plan roku łączy pracowitość sześciu dni, odpoczynek zaufania oraz pamięć o cenie naszego wykupienia!

CZĘŚĆ II. SNOP PIERWOCIN, PIĘĆDZIESIĄTNICA I POKŁOSIE DLA UBOGIEGO (KPŁ 23:9–22)
10. Kpł 23:9–10: „Gdy wejdziecie do ziemi, którą Ja wam daję, i zbierzecie jej żniwo, przynieście kapłanowi snop pierwocin (omer reszit) waszego żniwa” — przepisy te Bóg daje na pustyni, zanim jeszcze zobaczyli pierwsze pola w Kanaanie! Boże obietnice są pewne jeszcze przed żniwem.
11. Kpł 23:11: „On uniesie snop przed PANEM, abyście znaleźli przychylność; nazajutrz po szabacie kapłan go uniesie” — uniesienie pierwszego snopu jęczmienia następowało w pierwszy dzień po szabacie tygodnia Paschy (niedzielę), zapowiadając dokładnie dzień zmartwychwstania Chrystusa!
12. Kpł 23:12–13: Razem ze snopem składano rocznego baranka bez skazy, najczystszej mąki z oliwą i wino na ofiarę z napoju — wdzięczność za chleb ziemi zawsze łączyła się z ofiarą pojednania.
13. Kpł 23:14: „Chleba ani prażonego ziarna, ani świeżych kłosów nie jedzcie aż do tego właśnie dnia, aż przyniesiecie ofiarę waszego Boga” — Bóg uczy, by pierwszy owoc każdego błogosławieństwa oddać Stwórcy, zanim sami zaczniemy z niego korzystać (por. Prz 3:9–10).
14. Kpł 23:15–16: „Odliczcie sobie od nazajutrz po szabacie... siedem pełnych tygodni. Aż do nazajutrz po siódmym szabacie odliczcie pięćdziesiąt dni i złóżcie nową ofiarę z pokarmów dla PANA” — stąd grecka nazwa Pięćdziesiątnica (Pentekoste), łącząca Paschę ze żniwami pszenicy!
15. Kpł 23:17: „przynieście dwa chleby uniesienia; będą z dwóch dziesiątych części najczystszej mąki, upieczone na zakwasie, jako pierwociny dla PANA” — wyjątkowo chleby te pieczono na zakwasie! Teologowie od dawna widzą w dwóch chlebach zapowiedź Kościoła złożonego z Żydów i narodów świata, wciąż noszących ludzką słabość, lecz przyjętych przed Bogiem dzięki ofiarom towarzyszącym (w. 18–20).
16. Kpł 23:18–20: Siedem baranków bez skazy, cielec, dwa barany, kozioł za grzech i dwa baranki ofiary pojednania świadczyły, że nawet radość żniw potrzebuje łaski przebaczenia!
17. Kpł 23:21: „Tego właśnie dnia ogłosicie święte zgromadzenie... Jest to ustawa na wieki we wszystkich waszych siedzibach” — po odliczeniu siedmiu tygodni cały lud świętował z wdzięcznością.
18. Kpł 23:22: „Gdy będziecie zbierać żniwo waszej ziemi, nie dożynaj do końca skraju twojego pola podczas żniw i nie zbieraj pokłosia twojego żniwa; zostaw je ubogiemu i przybyszowi. Ja jestem PAN, wasz Bóg” — Bóg celowo wplata to przykazanie miłosierdzia między święta! Nie ma prawdziwego kultu bez dzielenia się z ubogim i przybyszem (por. Rt 2:2–17; Jk 1:27).
19. Kpł 23:22: Pozostawienie pokłosia uczy też pokory wobec własności: nawet Twoje pole, praca i dochód w roku 2027 mają zostawiać miejsce dla łaski i pomocy potrzebującym!

CZĘŚĆ III. PAMIĄTKA TRĄBIENIA I UROCZYSTY DZIEŃ PRZEBŁAGANIA (KPŁ 23:23–32)
20. Kpł 23:23–24: „W siódmym miesiącu, pierwszego dnia miesiąca, będziecie mieli uroczysty odpoczynek, pamiątkę trąbienia (zichron terua, H2146 / H8643), święte zgromadzenie” — początek siódmego miesiąca otwierał jesienny cykl świąt uroczystym dźwiękiem trąb (Lb 10:1–10; Lb 29:1).
21. Kpł 23:24–25: Dźwięk rogu (szofaru) wzywał lud do duchowej czujności, pamięci o przymierzu Króla oraz przygotowania serc przed zbliżającym się Dniem Przebłagania!
22. Kpł 23:26–27: „Jednak dziesiątego dnia tego siódmego miesiąca jest Dzień Przebłagania (Jom ha-Kippurim, H3725); będziecie mieli święte zgromadzenie, umartwiajcie wasze dusze i złóżcie ofiarę ogniową dla PANA” — po dniach trąbienia przychodzi najgłębsze oczyszczenie sumienia całego narodu (por. Kpł 16:1–34).
23. Kpł 23:27: Wezwanie „umartwiajcie wasze dusze” (winnitem et-nafszotejchem, H6031) oznaczało pokorny post, skruchę i uznanie przed Bogiem, że grzech nie jest błahostką.
24. Kpł 23:28: „Żadnej pracy nie wykonujcie tego właśnie dnia, gdyż jest to Dzień Przebłagania, aby dokonano za was przebłagania przed PANEM, waszym Bogiem” — człowiek nie odkupuje siebie własną pracą! W dniu przebłagania lud odpoczywa i ufa dziełu pojednania dokonanemu przez Arcykapłana.
25. Kpł 23:29–30: „Każda osoba, która tego właśnie dnia się nie umartwi, zostanie odcięta spośród swojego ludu. Każda osoba, która tego właśnie dnia wykona jakąkolwiek pracę, tę osobę Ja zgładzę” — lekceważenie Bożego dnia pojednania i próba „dorobienia” własnej zasługi oddzielały od przymierza łaski.
26. Kpł 23:31–32: „Jest to dla was szabat uroczystego odpoczynku; umartwiajcie wasze dusze. Dziewiątego dnia miesiąca wieczorem, od wieczora do wieczora, świętujcie wasz szabat” — biblijna doba świętowania zaczyna się wieczorem, o zachodzie słońca, ucząc, że Bóg wyprowadza światło z ciemności (por. Rdz 1:5).
27. Kpł 23:23–32: W życiu wierzącego radość z Bożej łaski zawsze idzie w parze z trzeźwą skruchą serca i rezygnacją z polegania na własnych uczynkach!

CZĘŚĆ IV. ŚWIĘTO NAMIOTÓW, GAŁĄZKI RADOŚCI I PAMIĘĆ WYJŚCIA Z EGIPTU (KPŁ 23:33–44)
28. Kpł 23:33–34: „Piętnastego dnia tego siódmego miesiąca jest Święto Namiotów (Chag ha-Sukkot) przez siedem dni dla PANA” — pięć dni po pokucie Dnia Przebłagania przychodzi najbardziej radosne święto całego roku! Pokuta w Bogu zawsze owocuje radością.
29. Kpł 23:35–36: Pierwszego dnia święte zgromadzenie, siedem dni ofiar ogniowych, a „ósmego dnia będziecie mieli święte zgromadzenie... jest to uroczyste zakończenie (aceret, H6116); żadnej pracy służebnej nie wykonujcie” — ósmy dzień wykracza poza siedmiodniowy cykl tego świata ku wieczności!
30. Kpł 23:37–38: Wszystkie „wyznaczone czasy PANA” uzupełniały codzienne szabaty oraz indywidualne dary, śluby i dobrowolne ofiary wdzięczności (por. Kpł 22:18–29).
31. Kpł 23:39–40: „weźcie sobie owoc pięknego drzewa, gałęzie palmowe, gałąź gęstego drzewa i wierzby znad potoku i radujcie się przed PANEM, waszym Bogiem, przez siedem dni” — Bóg nie tylko pozwala na radość, lecz wprost nakazuje radować się przed Nim po zebraniu plonów!
32. Kpł 23:40: Połączenie pięknych owoców, palm i wierzb znad potoku zamieniało cały lud w żywy chór dziękczynienia za Bożą wierność nad każdym rokiem (por. Ps 118:24–27; J 12:13).
33. Kpł 23:41–42: „W namiotach mieszkajcie przez siedem dni; każdy rodowity mieszkaniec w Izraelu niech mieszka w namiotach” — nawet król i bogacz w kamiennym domu wychodzili na tydzień pod dach z gałęzi, by nie zapomnieć, że są pielgrzymami zależnymi od Boga!
34. Kpł 23:43: „aby wasze pokolenia wiedziały, że w namiotach kazałem mieszkać synom Izraela, gdy wyprowadziłem ich z ziemi Egiptu. Ja jestem PAN, wasz Bóg” — przekazywanie pamięci o wybawieniu dzieciom i wnukom jest obowiązkiem każdego pokolenia (por. Pwt 6:20–25).
35. Kpł 23:44: „Mojżesz ogłosił synom Izraela wyznaczone czasy PANA” — sługa Boży wiernie przekazał cały kalendarz, niczego nie ujmując ani nie zmieniając.
36. Kpł 23:33–44: Nowy rok 2027 zaprasza nas, abyśmy w codziennych domach pamiętali, że ten świat jest naszym namiotem pielgrzyma, a Bóg sam jest naszym schronieniem i radością!

CZĘŚĆ V. CHRYSTOCENTRYZM — MESJASZ CIAŁEM WSZYSTKICH ŚWIĄT PANA (KPŁ 23 → NOWY TESTAMENT)
37. Kol 2:16–17: Apostoł Paweł podaje natchniony klucz do całego 23. rozdziału Księgi Kapłańskiej: „Niech więc nikt was nie sądzi w jedzeniu ani w piciu, ani co do święta, nowiu czy szabatów, które są cieniem rzeczy przyszłych, ciałem zaś jest Mesjasz” (BCC)! Każde z siedmiu świąt rzucało cień, który wskazuje na Jezusa!
38. Hbr 4:9–10; Mt 11:28–30: Cotygodniowy szabat (Kpł 23:3) prowadzi nas do Jezusa, który woła: „Przyjdźcie do Mnie wszyscy utrudzeni i obciążeni, a Ja dam wam odpoczynek” (Mt 11:28, BCC), dlatego „pozostaje szabatowy odpoczynek dla ludu Boga” w zbawieniu z łaski (Hbr 4:9–10, BCC)!
39. 1 Kor 5:7–8: Pascha i Przaśniki (Kpł 23:5–8) wypełniły się na krzyżu: „Wyczyśćcie stary zakwas, abyście byli nowym ciastem, tak jak jesteście przaśni; nasza Pascha bowiem została ofiarowana — Mesjasz. Świętujmy więc... w przaśnikach szczerości i prawdy” (BCC)!
40. 1 Kor 15:20, 23: Snop pierwocin unoszony nazajutrz po szabacie (Kpł 23:10–11) zapowiadał poranek wielkanocny: „Teraz zaś Mesjasz został wzbudzony z martwych, jako pierwocina tych, którzy zasnęli. Każdy zaś w swoim porządku: pierwocina Mesjasz, potem ci, którzy należą do Mesjasza, przy Jego przyjściu” (BCC)!
41. Dz 2:1–4, 38–39: Pięćdziesiąt dni po zmartwychwstaniu, dokładnie „gdy nadszedł dzień Pięćdziesiątnicy” (Kpł 23:15–21), Zmartwychwstały Pan zesłał Ducha Świętego, gromadząc pierwsze żniwo dusz z Żydów i wszystkich narodów ziemi (Dz 2:1, 4, BCC)!
42. 1 Tes 4:16–17; Mt 24:31: Pamiątka trąbienia na początku jesieni (Kpł 23:24) kieruje nasz wzrok na powrót Króla: „ponieważ sam Pan na rozkaz, na głos archanioła i na trąbę Boga zstąpi z nieba, a zmarli w Mesjaszu powstaną najpierw” (1 Tes 4:16, BCC)!
43. Hbr 9:11–12, 24; Hbr 10:19–22: Dzień Przebłagania (Kpł 23:27–32) zyskał wieczne wypełnienie, gdy Mesjasz „nie przez krew kozłów i cieląt, lecz przez własną krew wszedł raz na zawsze do świętych, znalazłszy wieczne odkupienie... do samego nieba, by teraz ukazać się przed obliczem Boga za nas” (Hbr 9:12, 24, BCC)!
44. J 7:37–39: Podczas Święta Namiotów (Kpł 23:34–40) „w ostatnim zaś, wielkim dniu święta Jezus stanął i zawołał, mówiąc: «Jeśli ktoś pragnie, niech przychodzi do Mnie i niech pije! Kto pokłada ufność we Mnie — jak powiedziało Pismo — rzeki wody żywej popłyną z jego wnętrza»” (BCC)!
45. Obj 21:3–5; Ga 4:4–5: Ostateczne spełnienie Święta Namiotów wybrzmi w Nowym Jeruzalem: „Oto przybytek Boga z ludźmi, i będzie przebywał z nimi, i oni będą Jego ludami, i sam Bóg będzie z nimi” (Obj 21:3, BCC) — bo „gdy zaś przyszła pełnia czasu, Bóg wysłał swojego Syna” (Ga 4:4, BCC), aby cały czas należał do Niego!

JEZUS W CENTRUM — 6 WGLĄDÓW CHRYSTOCENTRYCZNYCH
1. Jezus Chrystus — Ciało Wszystkich Świąt i Nasz Odpoczynek (Kpł 23:2–3; Kol 2:17; Mt 11:28, BCC): „które są cieniem rzeczy przyszłych, ciałem zaś jest Mesjasz.” „Przyjdźcie do Mnie wszyscy utrudzeni i obciążeni, a Ja dam wam odpoczynek.”
2. Jezus Chrystus — Nasza Pascha Ofiarowana za Nas (Kpł 23:5–8; 1 Kor 5:7–8, BCC): „nasza Pascha bowiem została ofiarowana — Mesjasz. Świętujmy więc nie w starym zakwasie ani w zakwasie złości i niegodziwości, lecz w przaśnikach szczerości i prawdy.”
3. Jezus Chrystus — Pierwocina Zmartwychwstania i Dawca Pięćdziesiątnicy (Kpł 23:10–21; 1 Kor 15:20; Dz 2:1–4, BCC): „Teraz zaś Mesjasz został wzbudzony z martwych, jako pierwocina tych, którzy zasnęli.”
4. Jezus Chrystus — Król Przychodzący przy Dźwięku Trąby Boga (Kpł 23:24; 1 Tes 4:16, BCC): „ponieważ sam Pan na rozkaz, na głos archanioła i na trąbę Boga zstąpi z nieba, a zmarli w Mesjaszu powstaną najpierw.”
5. Jezus Chrystus — Arcykapłan Dnia Przebłagania Raz na Zawsze (Kpł 23:27–32; Hbr 9:12, 24, BCC): „przez własną krew wszedł raz na zawsze do świętych, znalazłszy wieczne odkupienie... by teraz ukazać się przed obliczem Boga za nas.”
6. Jezus Chrystus — Źródło Wody Żywej i Wieczny Przybytek Boga z Ludźmi (Kpł 23:34–43; J 7:37–38; Obj 21:3, BCC): „Jeśli ktoś pragnie, niech przychodzi do Mnie i niech pije!” „Oto przybytek Boga z ludźmi, i będzie przebywał z nimi.”

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 23:2 → Kol 2:16–17; Ga 4:4–5 (Wyznaczone czasy i pełnia czasu): W jaki sposób Boży kalendarz świąt był cieniem wskazującym na Jezusa Mesjasza?
• Kpł 23:3 → Wj 20:8–11; Mt 11:28–30; Hbr 4:9–10 (Szabat uroczystego odpoczynku): Czym różni się szabatowy odpoczynek w Chrystusie od gonitwy i zmęczenia tego świata?
• Kpł 23:5–8 → Wj 12:5–13; 1 Kor 5:7–8 (Pascha i Święto Przaśników): Dlaczego po ofierze Baranka Paschy następuje siedmiodniowe wezwanie do szczerości i prawdy bez starego zakwasu?
• Kpł 23:10–14 → 1 Kor 15:20–23; Prz 3:9–10 (Snop pierwocin): Dlaczego zmartwychwstanie Chrystusa nazajutrz po szabacie stanowi gwarancję zmartwychwstania wszystkich wierzących?
• Kpł 23:15–21 → Dz 2:1–4, 38–39 (Pięćdziesiątnica i dwa chleby): Jak wylanie Ducha Świętego pięćdziesiąt dni po zmartwychwstaniu zjednoczyło Żydów i narody w jedno ciało?
• Kpł 23:22 → Kpł 19:9–10; Rt 2:2–17; Jk 1:27 (Skraj pola i pokłosie): Dlaczego Bóg wpisał troskę o ubogiego i przybysza w sam środek rozdziału o świętach?
• Kpł 23:24–25 → Lb 10:1–10; 1 Tes 4:16–17 (Pamiątka trąbienia): Co budzi w sercu chrześcijanina dźwięk trąby Bożej ogłaszającej bliskość Króla?
• Kpł 23:27–32 → Kpł 16:29–34; Hbr 9:11–14, 24 (Dzień Przebłagania): Dlaczego w Dniu Przebłagania nakazano powstrzymać wszelką własną pracę i zaufać dziełu Arcykapłana?
• Kpł 23:34–36 → Pwt 16:13–17; Obj 7:9–10 (Święto Namiotów i gałązki palmowe): Jak ziemska radość Święta Namiotów zapowiada chór zbawionych z palmami w rękach przed tronem Baranka?
• Kpł 23:37–40 → J 7:37–39 (Wielki dzień święta i woda żywa): Co miał na myśli Jezus, wołając o rzekach wody żywej podczas ostatniego dnia Święta Namiotów?
• Kpł 23:42–43 → 2 Kor 5:1–4; Hbr 11:9–10; Obj 21:3 (Mieszkanie w namiotach): Jak pamięć o namiotach na pustyni uczy nas pielgrzymiej wolności wobec doczesnych dóbr?
• Kpł 23:44 → Mt 28:19–20; Dz 20:27 (Wierność w ogłoszeniu całego planu Boga): Dlaczego słudzy Boży są powołani do ogłaszania całego Bożego poselstwa bez wybiórczości?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Mój czas w roku 2027 należy do Boga: planuję tygodnie i miesiące wokół spotkania z PANEM, a nie wokół wiecznego pośpiechu (Kpł 23:2–3).
• 2. Odpoczynek nie jest lenistwem, lecz aktem wiary: zatrzymując się w dzień Pański, wyznaję, że to Bóg podtrzymuje mój dom i pracę (Kpł 23:3; Hbr 4:9–10).
• 3. Moje nowe życie zaczyna się od krwi Baranka Paschy: w Chrystusie jestem bezpieczny i powołany do oczyszczenia ze starego zakwasu goryczy (Kpł 23:5–8; 1 Kor 5:7–8).
• 4. Zmartwychwstały Jezus jest Pierwszym Snopem mojego zmartwychwstania: śmierć nie ma ostatniego słowa nad moim życiem ani nad moimi bliskimi (Kpł 23:10–11; 1 Kor 15:20).
• 5. Duch Święty wylany w Pięćdziesiątnicę uzdalnia mnie do życia Słowem Bożym na co dzień, nie o własnych siłach (Kpł 23:15–21; Dz 2:1–4).
• 6. Nie „dożynam do końca” mojego czasu i budżetu: zawsze zostawiam na skraju mojego życia miejsce dla ubogiego, samotnego i przybysza (Kpł 23:22).
• 7. Zatrzymuję się w pokorze przed krzyżem Dnia Przebłagania: nie próbuję sam zapracować na zbawienie, lecz przyjmuję jednorazową ofiarę Jezusa (Kpł 23:27–32; Hbr 9:12).
• 8. Żyję w świecie jak w namiocie pielgrzyma — pełen wdzięczności za dzisiejsze plony i wpatrzony w przybytek Boga z ludźmi (Kpł 23:40–43; Obj 21:3).

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Jak wygląda Twój cotygodniowy rytm sześciu dni pracy i siódmego dnia uroczystego odpoczynku przed PANEM — czy w minionym roku w Twoim tygodniu było prawdziwe miejsce na zatrzymanie duszy (Kpł 23:3)?
2. Co w nowym roku 2027 chcesz uporządkować jako swój „pierwszy snop” oddany Bogu na samym początku dnia, tygodnia i dochodu (Kpł 23:10–14)?
3. Kto znajduje się dziś na skraju Twojego „pola” jako ubogi, starszy lub przybysz, dla którego możesz celowo zostawić konkretne „pokłosie” czasu, życzliwości i pomocy (Kpł 23:22)?
4. Czy dźwięk „pamiątki trąbienia” (Kpł 23:24) budzi w Tobie gotowość na spotkanie z powracającym Jezusem Mesjaszem (1 Tes 4:16)?
5. Czy wierzysz naprawdę, że w Jezusie dokonało się pełne Przebłaganie za Twoje grzechy raz na zawsze, czy wciąż próbujesz „zapracować” na przyjęcie u Boga własnymi uczynkami (Kpł 23:28; Hbr 9:12)?
6. Za jakie konkretne owoce Bożej opieki w minionym roku chcesz się dziś szczerze „radować przed PANEM” jak w Święto Namiotów (Kpł 23:40)?
7. W jaki sposób przekażesz w 2027 roku pamięć o Bożym wybawieniu młodszemu pokoleniu w Twojej rodzinie lub wspólnocie (Kpł 23:43)?
8. Które z wezwań Jezusa z wielkiego dnia Święta Namiotów — „Jeśli ktoś pragnie, niech przychodzi do Mnie i niech pije!” (J 7:37) — potrzebujesz przyjąć właśnie dziś?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 23:1–44 BCC)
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
Dwudziesty trzeci rozdział Trzeciej Księgi Mojżeszowej zaprasza nas w Nowy Rok 2027 do odkrycia świętej architektury Bożego czasu. Od cotygodniowego szabatu odpoczynku, przez wiosenne święta Paschy, Przaśników, Snopu Pierwocin i Pięćdziesiątnicy, aż po jesienne Trąbienie, Dzień Przebłagania i Święto Namiotów — każdy punkt tego kalendarza jest cieniem wskazującym na Jezusa Mesjasza! A w samym jego centrum Bóg postawił cichy nakaz troski o ubogiego i przybysza na skraju pola.

Podejmij dziś osobistą decyzję, aby oddać Bogu kalendarz całego roku 2027 i żyć w rytmie Jego łaski, odpoczynku i szczodrego miłosierdzia!

MOJA DECYZJA:
„PANIE, Władco mojego czasu i całego roku 2027! Oddaję Ci mój kalendarz, moją pracę i mój odpoczynek. Dziękuję Ci, że Jezus Mesjasz jest moją Paschą, Pierwociną mojego zmartwychwstania, Dawcą Ducha Świętego i Arcykapłanem mego wiecznego pojednania. Postanawiam nie dożynać życia do ostatniego kłosa wyłącznie dla siebie, lecz zostawiać w każdym tygodniu miejsce na spotkanie z Tobą oraz pomoc dla potrzebujących!”

MODLITWA NA 1 STYCZNIA 2027 R.
Wszechmogący PANIE, Boże i Ojcze nasz w Jezusie Mesjaszu! Dziękujemy Ci za dwudziesty trzeci rozdział Trzeciej Księgi Mojżeszowej i za pierwszy poranek nowego roku 2027, w który wchodzimy pod osłoną Twojej wierności.
Wybacz nam wszystkie chwile, gdy biegliśmy przez tygodnie bez Bożego odpoczynku, zapominaliśmy o ubogim na skraju naszego pola albo szukaliśmy pokoju poza Twoim słowem.
Panie Jezu Mesjaszu, w którym wszystkie wyznaczone czasy PANA stają się żywym ciałem i prawdą! Napełniaj nas Twoim Duchem Świętym, odnawiaj nas wodą żywą płynącą od Ciebie i prowadź nas bezpiecznie przez każdy dzień tego roku aż do dnia, gdy na głos Twojej trąby staniemy w wiecznym przybytku Boga z ludźmi. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj uważnie wszystkie czterdzieści cztery wersety Kpł 23:1–44 w przekładzie Biblia Christian Culture i zapamiętaj werset Kpł 23:3: „Przez sześć dni będzie wykonywana praca, a siódmego dnia szabat uroczystego odpoczynku, święte zgromadzenie; żadnej pracy nie wykonujcie. Jest to szabat dla PANA we wszystkich waszych siedzibach.”
[ ] 2. Przeczytaj Kol 2:16–17, 1 Kor 5:7–8 oraz 1 Kor 15:20–23 (BCC), widząc w Chrystusie pełnię Paschy i Pierwocin.
[ ] 3. Przeczytaj Dz 2:1–4, Hbr 9:11–14, J 7:37–39 oraz Obj 21:3 (BCC), powierzając swój rok 2027 prowadzeniu Ducha Świętego.
[ ] 4. Zaplanuj w swoim kalendarzu na rok 2027 stałą godzinę na codzienne Słowo Boże oraz cotygodniowy czas odpoczynku i zgromadzenia przed PANEM (Kpł 23:3).
[ ] 5. Zostaw dziś lub w tym pierwszym tygodniu roku konkretne „pokłosie” ze swojego „pola” dla osoby ubogiej, samotnej albo przybysza (Kpł 23:22).
[ ] 6. Podziel się na WhatsAppie lub Tablicy LUMINA wersetem Kpł 23:3 lub Kol 2:17 (BCC) wraz z noworocznym błogosławieństwem!
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 23 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.

JUTRO — 2 STYCZNIA 2027 R.
DZIEŃ ${NEXT_DAY} — CZYSTA OLIWA ŚWIECZNIKA, CHLEBY POKŁADNE I ŚWIĘTOŚĆ IMIENIA PANA (KPŁ 24:1–23)
Jutro otworzymy dwudziesty czwarty rozdział Trzeciej Księgi Mojżeszowej, w którym Bóg ustanawia nieustanne światło czystego świecznika i dwanaście placków na czystym stole, a następnie ostrzega przed bluźnierstwem Imieniu i ogłasza jedno sprawiedliwe prawo dla rodowitego mieszkańca i przybysza (Kpł 24:1–23; J 8:12; J 6:35, BCC).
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
              text: `${BOOK} (${BOOK_SUB.toUpperCase()}) • MIESIĄC 4 • DZIEŃ ${DAY_NUM}`,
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

// ── GRAFIKA DNIA 93 ──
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

// ── BUDOWANIE STRONY HTML LEKCJI DNIA 93 (STANDARD DNIA 1 + BCC + 12 SEKCJI + 45 PKT) ──
console.log(`🌐 Generuję plik HTML lekcji Dnia ${DAY_NUM} (paczka kolejka-publikacji/${DATE_STR} + 4 ścieżki Clean URLs)...`);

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
  <meta property="og:image" content="https://polskieradio.cc/${IMG_REL_PATH}?v=20270101" />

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
          <span>Dzień ${NEXT_DAY} (Sobota) →</span>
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
          src="/${IMG_REL_PATH}?v=20270101"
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
              Dzień ${DAY_NUM} z 2009 • Trzecia Księga Mojżeszowa (Księga Kapłańska), rozdział 23 z 27 • Przekład: Biblia Christian Culture (BCC). Zanim zaczniesz analizę, przeczytaj w całości czterdzieści cztery wersety o Bożym kalendarzu świąt — od szabatu, Paschy, Przaśników, Snopu Pierwocin i Pięćdziesiątnicy po pokłosie dla ubogich, Trąbienie, Dzień Przebłagania i Święto Namiotów (Kpł 23:1–44).
            </p>
          </div>
          <div class="flex flex-wrap gap-2 shrink-0">
            <a href="/biblia-christian-culture/3-mojzeszowa/23/tekst/" class="px-4 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] text-white text-xs font-bold transition min-h-[44px] inline-flex items-center gap-2">
              <span>Czytaj Kpł 23 (BCC)</span>
              <i class="fa-solid fa-arrow-up-right-from-square"></i>
            </a>
            <a href="/mojabiblia?book=LEV&chapter=23" class="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 text-xs font-semibold transition min-h-[44px] inline-flex items-center gap-2">
              <i class="fa-solid fa-language"></i>
              <span>Porównaj w MojaBiblia</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- TEKST PISMA ŚWIĘTEGO (BCC 44/44) -->
    <section class="kc-card" id="tekst-pisma">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-brand-line">
        <div>
          <h2 class="text-xl sm:text-2xl font-display font-bold text-white">TEKST PISMA ŚWIĘTEGO</h2>
          <p class="text-xs text-amber-300/90 font-semibold">Biblia Christian Culture (BCC) • ${READING} (44/44 wersetów)</p>
        </div>
        <a href="/biblia-christian-culture/3-mojzeszowa/23/tekst/" class="text-xs text-amber-400 hover:text-amber-300 font-serif flex items-center gap-1.5 transition min-h-[44px]">
          <span>Otwórz pełny rozdział BCC</span>
          <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
        </a>
      </div>

      <div class="kc-prose-reading space-y-5">
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Wyznaczone czasy PANA i szabat (1–3)</h3>
${renderPericopeVerses(1, 3)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Pascha i Święto Przaśników (4–8)</h3>
${renderPericopeVerses(4, 8)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Snop pierwocin (9–14)</h3>
${renderPericopeVerses(9, 14)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Liczenie pięćdziesięciu dni i nowa ofiara z pokarmów (15–21)</h3>
${renderPericopeVerses(15, 21)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Pokłosie dla ubogiego i przybysza (22)</h3>
${renderPericopeVerses(22, 22)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Pamiątka trąbienia (23–25)</h3>
${renderPericopeVerses(23, 25)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Dzień Przebłagania (26–32)</h3>
${renderPericopeVerses(26, 32)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Święto Namiotów (33–44)</h3>
${renderPericopeVerses(33, 44)}
        </div>
      </div>

      <div class="mt-6 pt-4 border-t border-brand-line text-xs text-zinc-400">
        <h3 class="font-bold text-amber-300 mb-2">Klucze Językowe &amp; Kody Stronga (${READING})</h3>
        <p class="mb-3">Poniższe terminy hebrajskie tworzą osnowę teologiczną 23. rozdziału Księgi Kapłańskiej:</p>
        <div class="flex flex-wrap gap-1">
          <span class="strong-chip"><span class="strong-id">H4150</span> <span class="strong-orig">מוֹעֵד (moed)</span> — wyznaczony czas i spotkanie ustalone przez PANA (w. 2, 4, 37, 44)</span>
          <span class="strong-chip"><span class="strong-id">H4744</span> <span class="strong-orig">מִקְרָא קֹדֶשׁ (mikra kodesz)</span> — święte zgromadzenie zwołane przez Boga (w. 2–4, 7–8, 21, 24, 27, 35–37)</span>
          <span class="strong-chip"><span class="strong-id">H7676 / H7677</span> <span class="strong-orig">שַׁבָּת / שַׁבָּתוֹן (szabat / szabbaton)</span> — uroczysty odpoczynek i ustanie pracy (w. 3, 24, 32, 39)</span>
          <span class="strong-chip"><span class="strong-id">H6453</span> <span class="strong-orig">פֶּסַח (Pesach)</span> — Pascha, pamiątka krwi baranka ratującej przed sądem (w. 5)</span>
          <span class="strong-chip"><span class="strong-id">H4682</span> <span class="strong-orig">מַצּוֹת (maccot)</span> — przaśne chleby wolności bez starego zakwasu (w. 6)</span>
          <span class="strong-chip"><span class="strong-id">H6016 / H7225</span> <span class="strong-orig">עֹמֶר רֵאשִׁית (omer reszit)</span> — snop pierwocin żniwa unoszony przed PANEM (w. 10–12)</span>
          <span class="strong-chip"><span class="strong-id">H8573</span> <span class="strong-orig">תְּנוּפָה (tenufa)</span> — dar uniesienia przed obliczem PANA (w. 15, 17, 20)</span>
          <span class="strong-chip"><span class="strong-id">H1061</span> <span class="strong-orig">בִּכּוּרִים (bikkurim)</span> — pierwociny chlebów w dniu Pięćdziesiątnicy (w. 17, 20)</span>
          <span class="strong-chip"><span class="strong-id">H6285 / H3951</span> <span class="strong-orig">פֵּאָה / לֶקֶט (peah / leket)</span> — skraj pola i pokłosie dla ubogiego i przybysza (w. 22)</span>
          <span class="strong-chip"><span class="strong-id">H2146 / H8643</span> <span class="strong-orig">זִכְרוֹן תְּרוּעָה (zichron terua)</span> — pamiątka trąbienia budząca lud (w. 24)</span>
          <span class="strong-chip"><span class="strong-id">H3725 / H6031</span> <span class="strong-orig">כִּפֻּרִים / עָנָה (Kippurim / ana)</span> — Dzień Przebłagania i ukorzenie duszy (w. 27–32)</span>
          <span class="strong-chip"><span class="strong-id">H5521 / H6116</span> <span class="strong-orig">סֻכָּה / עֲצֶרֶת (sukka / aceret)</span> — namiot z gałęzi oraz uroczyste zakończenie ósmego dnia (w. 34, 36, 42)</span>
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
          WYZNACZONE CZASY PANA, SZABAT, PASCHA I PRZAŚNIKI (KPŁ 23:1–8)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>1. Kpł 23:1–2:</strong> „Wyznaczone czasy PANA (<em>moadej YHWH</em>, H4150), które będziecie ogłaszać jako święte zgromadzenia — oto są Moje wyznaczone czasy” — Bóg nazywa te terminy „Moimi”, bo to Stwórca wyznacza spotkania ze sobą, nie ludzka samowola!</p>
          <p><strong>2. Kpł 23:2:</strong> Określenie <em>mikra kodesz</em> (H4744, „święte zgromadzenie”) pokazuje, że lud Boży nie żyje w izolacji — wiara gromadzi nas wspólnie przed obliczem PANA.</p>
          <p><strong>3. Kpł 23:3:</strong> „Przez sześć dni będzie wykonywana praca, a siódmego dnia szabat uroczystego odpoczynku, święte zgromadzenie; żadnej pracy nie wykonujcie” — u progu nowego roku szabat stoi na czele kalendarza, ucząc, że człowiek nie jest niewolnikiem ciągłego pośpiechu.</p>
          <p><strong>4. Kpł 23:3:</strong> „Jest to szabat dla PANA we wszystkich waszych siedzibach” — świętość czasu dotyczy każdego domu i codziennej przestrzeni, nie tylko namiotu zgromadzenia (por. Wj 20:8–11).</p>
          <p><strong>5. Kpł 23:4–5:</strong> „W pierwszym miesiącu, czternastego dnia miesiąca, o zmierzchu, Pascha dla PANA” — biblijny rok zaczyna się wiosną od pamiątki nocy, gdy krew baranka ocaliła Izraela z niewoli (Wj 12:2–13).</p>
          <p><strong>6. Kpł 23:5:</strong> Zwrot „o zmierzchu” (dosł. „między wieczorami”) wyznaczał porę zabicia baranka paschalnego — tę samą godzinę, o której Jezus Mesjasz umarł na krzyżu Golgoty.</p>
          <p><strong>7. Kpł 23:6:</strong> „A piętnastego dnia tego miesiąca Święto Przaśników dla PANA; przez siedem dni jedzcie przaśne chleby” — po wybawieniu przychodzi tydzień czystości bez starego zakwasu (por. 1 Kor 5:7–8).</p>
          <p><strong>8. Kpł 23:7–8:</strong> Pierwszy i siódmy dzień Święta Przaśników wykluczają „pracę służebną”, otaczając cały tydzień wolności ramą uwielbienia i odpoczynku.</p>
          <p><strong>9. Kpł 23:1–8:</strong> W Nowy Rok 2027 Bóg przypomina, że dobry rytm życia łączy rzetelną pracę sześciu dni, odpoczynek ufności oraz pamięć o cenie naszego wykupienia.</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
          SNOP PIERWOCIN, PIĘĆDZIESIĄTNICA I POKŁOSIE DLA UBOGIEGO (KPŁ 23:9–22)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>10. Kpł 23:9–10:</strong> „Gdy wejdziecie do ziemi, którą Ja wam daję, i zbierzecie jej żniwo, przynieście kapłanowi snop pierwocin (<em>omer reszit</em>) waszego żniwa” — obietnica żniwa brzmi na pustyni, zanim lud posadził choćby jedno ziarno w Kanaanie!</p>
          <p><strong>11. Kpł 23:11:</strong> „On uniesie snop przed PANEM, abyście znaleźli przychylność; nazajutrz po szabacie kapłan go uniesie” — dzień po szabacie tygodnia Paschy (niedziela) stał się dokładnym znakiem poranka zmartwychwstania Chrystusa!</p>
          <p><strong>12. Kpł 23:12–13:</strong> Uniesieniu snopu towarzyszył roczny baranek bez skazy oraz ofiara z pokarmów i napoju — wdzięczność za chleb ziemi zawsze łączy się z łaską ofiary.</p>
          <p><strong>13. Kpł 23:14:</strong> „Chleba ani prażonego ziarna, ani świeżych kłosów nie jedzcie aż do tego właśnie dnia, aż przyniesiecie ofiarę waszego Boga” — pierwszy owoc każdego plonu należy najpierw do Dawcy (por. Prz 3:9–10).</p>
          <p><strong>14. Kpł 23:15–16:</strong> „Odliczcie sobie od nazajutrz po szabacie... siedem pełnych tygodni. Aż do nazajutrz po siódmym szabacie odliczcie pięćdziesiąt dni i złóżcie nową ofiarę z pokarmów dla PANA” — to biblijne źródło Pięćdziesiątnicy!</p>
          <p><strong>15. Kpł 23:17:</strong> „przynieście dwa chleby uniesienia; będą z dwóch dziesiątych części najczystszej mąki, upieczone na zakwasie, jako pierwociny dla PANA” — dwa chleby na zakwasie zapowiadały wspólnotę Żydów i pogan przyjętych przed Bogiem w jednym Kościele dzięki ofiarom pojednania (w. 18–20).</p>
          <p><strong>16. Kpł 23:18–20:</strong> Siedem baranków, cielec, dwa barany, kozioł za grzech i dwa baranki ofiary pojednania przypominały, że także radosne żniwo opiera się na przebaczeniu grzechów.</p>
          <p><strong>17. Kpł 23:21:</strong> „Tego właśnie dnia ogłosicie święte zgromadzenie... Jest to ustawa na wieki we wszystkich waszych siedzibach” — całe zgromadzenie świętowało finał odliczania pięćdziesięciu dni.</p>
          <p><strong>18. Kpł 23:22:</strong> „Gdy będziecie zbierać żniwo waszej ziemi, nie dożynaj do końca skraju twojego pola podczas żniw i nie zbieraj pokłosia twojego żniwa; zostaw je ubogiemu i przybyszowi. Ja jestem PAN, wasz Bóg” — Bóg celowo umieścił troskę o ubogich w samym środku kalendarza świąt (por. Rt 2:2–17; Jk 1:27)!</p>
          <p><strong>19. Kpł 23:22:</strong> Pozostawienie skraju pola (<em>peah</em>) uczy nas w roku 2027, że Boże błogosławieństwo zawsze zostawia miejsce na szczodrość wobec słabszego sąsiada i przybysza.</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
          PAMIĄTKA TRĄBIENIA I UROCZYSTY DZIEŃ PRZEBŁAGANIA (KPŁ 23:23–32)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>20. Kpł 23:23–24:</strong> „W siódmym miesiącu, pierwszego dnia miesiąca, będziecie mieli uroczysty odpoczynek, pamiątkę trąbienia (<em>zichron terua</em>, H2146 / H8643), święte zgromadzenie” — dźwięk trąb otwierał jesienną kulminację roku świętego (Lb 29:1).</p>
          <p><strong>21. Kpł 23:24–25:</strong> Głos rogu (szofaru) wzywał sumienia do przebudzenia przed nadchodzącym Dniem Przebłagania — przypominał, że Król słucha i woła swój lud.</p>
          <p><strong>22. Kpł 23:26–27:</strong> „Jednak dziesiątego dnia tego siódmego miesiąca jest Dzień Przebłagania (<em>Jom ha-Kippurim</em>, H3725); będziecie mieli święte zgromadzenie, umartwiajcie wasze dusze i złóżcie ofiarę ogniową dla PANA” — dzień najwyższego oczyszczenia świątyni i ludu (Kpł 16).</p>
          <p><strong>23. Kpł 23:27:</strong> Nakaz „umartwiajcie wasze dusze” (<em>ana</em>, H6031) wzywał do szczerego postu, skruchy i odwrócenia się od samowystarczalności wobec świętości Boga.</p>
          <p><strong>24. Kpł 23:28:</strong> „Żadnej pracy nie wykonujcie tego właśnie dnia, gdyż jest to Dzień Przebłagania, aby dokonano za was przebłagania przed PANEM, waszym Bogiem” — odpuszczenia win nie wypracowuje człowiek; lud odpoczywa i ufa służbie Arcykapłana!</p>
          <p><strong>25. Kpł 23:29–30:</strong> „Każda osoba, która tego właśnie dnia się nie umartwi, zostanie odcięta spośród swojego ludu. Każda osoba, która tego właśnie dnia wykona jakąkolwiek pracę, tę osobę Ja zgładzę” — odrzucenie skruchy i próba własnej zapłaty odcinały od przymierza.</p>
          <p><strong>26. Kpł 23:31–32:</strong> „Dziewiątego dnia miesiąca wieczorem, od wieczora do wieczora, świętujcie wasz szabat” — Boży dzień zaczyna się od zmierzchu, bo w ciemności nocy Bóg zapowiada już świt łaski (Rdz 1:5).</p>
          <p><strong>27. Kpł 23:23–32:</strong> Prawdziwa pobożność łączy radosne uwielbienie z głęboką pokorą wobec krzyża Chrystusa i rezygnacją z własnych zasług.</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
          ŚWIĘTO NAMIOTÓW, GAŁĄZKI RADOŚCI I PAMIĘĆ WYJŚCIA Z EGIPTU (KPŁ 23:33–44)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>28. Kpł 23:33–34:</strong> „Piętnastego dnia tego siódmego miesiąca jest Święto Namiotów (<em>Chag ha-Sukkot</em>) przez siedem dni dla PANA” — zaledwie pięć dni po Dniu Przebłagania Bóg wlewa w lud najradośniejsze święto całego roku!</p>
          <p><strong>29. Kpł 23:35–36:</strong> Siedem dni ofiar wieńczy „ósmy dzień... uroczyste zakończenie” (<em>aceret</em>, H6116) — znak nowego stworzenia i wieczności wykraczającej poza siedmiodniowy tydzień.</p>
          <p><strong>30. Kpł 23:37–38:</strong> Wszystkie „wyznaczone czasy PANA” uzupełniały cotygodniowe szabaty oraz osobiste dary, śluby i dobrowolne ofiary wdzięczności (Kpł 22:18–29).</p>
          <p><strong>31. Kpł 23:39–40:</strong> „weźcie sobie owoc pięknego drzewa, gałęzie palmowe, gałąź gęstego drzewa i wierzby znad potoku i radujcie się przed PANEM, waszym Bogiem, przez siedem dni” — Bóg nie tłumi radości, lecz nakazuje świętować obfitość Jego darów!</p>
          <p><strong>32. Kpł 23:40:</strong> Palmy i wierzby znad potoku tworzyły procesję chwały przypominającą, że woda i plon ziemi płyną ze stwórczej ręki PANA (por. Ps 118:24–27; J 12:13).</p>
          <p><strong>33. Kpł 23:41–42:</strong> „W namiotach mieszkajcie przez siedem dni; każdy rodowity mieszkaniec w Izraelu niech mieszka w namiotach” — wyjście z wygodnych domów pod gałęzie szałasu uczyło, że każdy z nas jest pielgrzymem zależnym od Boga.</p>
          <p><strong>34. Kpł 23:43:</strong> „aby wasze pokolenia wiedziały, że w namiotach kazałem mieszkać synom Izraela, gdy wyprowadziłem ich z ziemi Egiptu. Ja jestem PAN, wasz Bóg” — przekazywanie wiary dzieciom jest jednym z głównych celów Bożego kalendarza (Pwt 6:20–25).</p>
          <p><strong>35. Kpł 23:44:</strong> „Mojżesz ogłosił synom Izraela wyznaczone czasy PANA” — sługa przekazał ludowi całą wolę Boga wiernie i bez skrótów.</p>
          <p><strong>36. Kpł 23:33–44:</strong> W nowy rok 2027 wchodzimy ze świadomością pielgrzyma: doczesne mury przemijają, lecz obecność PANA jest naszym pewnym schronieniem!</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
          CHRYSTOCENTRYZM — MESJASZ CIAŁEM WSZYSTKICH ŚWIĄT PANA (KPŁ 23 → NOWY TESTAMENT)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>37. Kol 2:16–17:</strong> Paweł daje klucz do całego rozdziału 23: „Niech więc nikt was nie sądzi w jedzeniu ani w piciu, ani co do święta, nowiu czy szabatów, które są cieniem rzeczy przyszłych, ciałem zaś jest Mesjasz” (BCC)!</p>
          <p><strong>38. Hbr 4:9–10; Mt 11:28–30:</strong> Szabat (Kpł 23:3) prowadzi do zaproszenia Jezusa: „Przyjdźcie do Mnie wszyscy utrudzeni i obciążeni, a Ja dam wam odpoczynek” (Mt 11:28, BCC), bo „pozostaje szabatowy odpoczynek dla ludu Boga” (Hbr 4:9, BCC)!</p>
          <p><strong>39. 1 Kor 5:7–8:</strong> Pascha i Przaśniki (Kpł 23:5–8) wypełniły się pod krzyżem: „nasza Pascha bowiem została ofiarowana — Mesjasz. Świętujmy więc... w przaśnikach szczerości i prawdy” (BCC)!</p>
          <p><strong>40. 1 Kor 15:20, 23:</strong> Snop pierwocin (Kpł 23:10–11) zapowiadał poranek wielkanocny: „Teraz zaś Mesjasz został wzbudzony z martwych, jako pierwocina tych, którzy zasnęli” (BCC)!</p>
          <p><strong>41. Dz 2:1–4, 38–39:</strong> W dniu Pięćdziesiątnicy (Kpł 23:15–21) Zmartwychwstały Pan zesłał Ducha Świętego, gromadząc pierwsze żniwo uczniów spośród wszystkich narodów (Dz 2:1, 4, BCC)!</p>
          <p><strong>42. 1 Tes 4:16–17:</strong> Pamiątka trąbienia (Kpł 23:24) kieruje wzrok ku powrotowi Pana: „ponieważ sam Pan na rozkaz, na głos archanioła i na trąbę Boga zstąpi z nieba, a zmarli w Mesjaszu powstaną najpierw” (BCC)!</p>
          <p><strong>43. Hbr 9:11–12, 24:</strong> Dzień Przebłagania (Kpł 23:27–32) wypełnił się raz na zawsze, gdy Mesjasz „przez własną krew wszedł raz na zawsze do świętych, znalazłszy wieczne odkupienie... do samego nieba, by teraz ukazać się przed obliczem Boga za nas” (BCC)!</p>
          <p><strong>44. J 7:37–39:</strong> W wielkim dniu Święta Namiotów (Kpł 23:34–40) Jezus zawołał: „Jeśli ktoś pragnie, niech przychodzi do Mnie i niech pije! Kto pokłada ufność we Mnie — jak powiedziało Pismo — rzeki wody żywej popłyną z jego wnętrza” (BCC)!</p>
          <p><strong>45. Obj 21:3–5; Ga 4:4–5:</strong> Święto Namiotów osiągnie wieczność w Nowym Jeruzalem: „Oto przybytek Boga z ludźmi, i będzie przebywał z nimi” (Obj 21:3, BCC) — bo w „pełni czasu” Bóg posłał swojego Syna, aby odkupić czas i nas na zawsze!</p>
        </div>
      </article>
    </section>

    <!-- JEZUS W CENTRUM -->
    <section class="kc-card border-amber-500/25">
      <h2 class="text-2xl font-display font-bold text-amber-300 mb-4">Jezus w centrum — 6 wglądów chrystocentrycznych</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-zinc-200 leading-relaxed">
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">1. Ciało wszystkich świąt i nasz odpoczynek (Kpł 23:2–3)</strong>
          „które są cieniem rzeczy przyszłych, ciałem zaś jest Mesjasz.” „Przyjdźcie do Mnie wszyscy utrudzeni i obciążeni, a Ja dam wam odpoczynek.” <span class="text-zinc-400">(Kol 2:17; Mt 11:28, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">2. Nasza Pascha ofiarowana za nas (Kpł 23:5–8)</strong>
          „Wyczyśćcie stary zakwas... nasza Pascha bowiem została ofiarowana — Mesjasz. Świętujmy więc... w przaśnikach szczerości i prawdy.” <span class="text-zinc-400">(1 Kor 5:7–8, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">3. Pierwocina zmartwychwstania i Dawca Ducha (Kpł 23:10–21)</strong>
          „Teraz zaś Mesjasz został wzbudzony z martwych, jako pierwocina tych, którzy zasnęli.” <span class="text-zinc-400">(1 Kor 15:20; Dz 2:1–4, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">4. Król przychodzący przy trąbie Boga (Kpł 23:24)</strong>
          „ponieważ sam Pan na rozkaz, na głos archanioła i na trąbę Boga zstąpi z nieba, a zmarli w Mesjaszu powstaną najpierw.” <span class="text-zinc-400">(1 Tes 4:16, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">5. Arcykapłan Dnia Przebłagania raz na zawsze (Kpł 23:27–32)</strong>
          „przez własną krew wszedł raz na zawsze do świętych, znalazłszy wieczne odkupienie... by teraz ukazać się przed obliczem Boga za nas.” <span class="text-zinc-400">(Hbr 9:12, 24, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">6. Źródło wody żywej i przybytek Boga z ludźmi (Kpł 23:34–43)</strong>
          „Jeśli ktoś pragnie, niech przychodzi do Mnie i niech pije!” „Oto przybytek Boga z ludźmi, i będzie przebywał z nimi.” <span class="text-zinc-400">(J 7:37; Obj 21:3, BCC)</span>
        </div>
      </div>
    </section>

    <!-- SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE -->
    <section class="kc-card">
      <h2 class="text-2xl font-display font-bold text-white mb-2">Sprawdź w Biblii — studium porównawcze</h2>
      <p class="text-xs text-zinc-400 mb-5">Porównaj wersety z Kpł 23 z tekstami Pisma Świętego Starego i Nowego Testamentu (BCC):</p>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">1. Kpł 23:2 → Kol 2:16–17; Ga 4:4–5</strong>
          W jaki sposób Boży kalendarz świąt był cieniem wskazującym na Jezusa Mesjasza i pełnię czasu?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">2. Kpł 23:3 → Wj 20:8–11; Mt 11:28–30; Hbr 4:9–10</strong>
          Czym różni się szabatowy odpoczynek dla ludu Boga w Chrystusie od gorączkowego pośpiechu?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">3. Kpł 23:5–8 → Wj 12:5–13; 1 Kor 5:7–8</strong>
          Dlaczego po ofierze Baranka Paschy następuje wezwanie do świętowania w szczerości i prawdzie?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">4. Kpł 23:10–14 → 1 Kor 15:20–23; Prz 3:9–10</strong>
          Dlaczego zmartwychwstanie Jezusa nazajutrz po szabacie gwarantuje zmartwychwstanie wierzących?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">5. Kpł 23:15–21 → Dz 2:1–4, 38–39</strong>
          Jak zesłanie Ducha Świętego pięćdziesiąt dni po zmartwychwstaniu zjednoczyło ludy wokół Chrystusa?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">6. Kpł 23:22 → Kpł 19:9–10; Rt 2:2–17; Jk 1:27</strong>
          Dlaczego Bóg wpisał pozostawienie pokłosia ubogiemu i przybyszowi w sam środek rozdziału o świętach?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">7. Kpł 23:24–25 → Lb 10:1–10; 1 Tes 4:16–17</strong>
          Jak pamiątka trąbienia zapowiada powrót Pana i zgromadzenie wierzących?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">8. Kpł 23:27–32 → Kpł 16:29–34; Hbr 9:11–14, 24</strong>
          Dlaczego w Dniu Przebłagania zakazano wszelkiej własnej pracy, kierując wzrok na Arcykapłana?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">9. Kpł 23:34–36 → Pwt 16:13–17; Obj 7:9–10</strong>
          Jak radość Święta Namiotów z palmami zapowiada tłum zbawionych przed tronem Baranka?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">10. Kpł 23:37–40 → J 7:37–39</strong>
          Co objawił Jezus, wołając o rzekach wody żywej w wielkim dniu Święta Namiotów?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">11. Kpł 23:42–43 → 2 Kor 5:1–4; Obj 21:3</strong>
          Jak pamięć o namiotach na pustyni uczy pielgrzymiej wolności w drodze do Nowego Jeruzalem?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">12. Kpł 23:44 → Mt 28:19–20; Dz 20:27</strong>
          Dlaczego Mojżesz ogłosił ludowi wszystkie wyznaczone czasy PANA bez pominięcia któregokolwiek?
        </div>
      </div>
    </section>

    <!-- PRAWDA NA DZIŚ -->
    <section class="kc-card border-emerald-500/20 bg-emerald-500/5">
      <h2 class="text-2xl font-display font-bold text-emerald-300 mb-4">Prawda na dziś — co zmienia się w moim patrzeniu</h2>
      <ul class="space-y-2.5 text-sm text-zinc-200 font-serif">
        <li>• <strong>1. Mój czas w roku 2027 należy do Boga:</strong> Układam kalendarz wokół spotkań z PANEM i Jego Słowem, a nie wokół gorączkowego biegu (Kpł 23:2–3).</li>
        <li>• <strong>2. Odpoczynek jest wyznaniem wiary:</strong> Zatrzymując się przed Bogiem, ufam, że to On podtrzymuje mój dom i pracę (Kpł 23:3; Hbr 4:9–10).</li>
        <li>• <strong>3. Żyję pod osłoną Baranka Paschy:</strong> W Chrystusie zostałem wykupiony z niewoli i oczyszczam dom ze starego zakwasu (Kpł 23:5–8; 1 Kor 5:7–8).</li>
        <li>• <strong>4. Śmierć nie ma ostatniego słowa:</strong> Zmartwychwstały Jezus jest Pierwszym Snopem mojego zmartwychwstania (Kpł 23:10–11; 1 Kor 15:20).</li>
        <li>• <strong>5. Idę przez rok w mocy Pięćdziesiątnicy:</strong> Nie służę Bogu w osamotnieniu, lecz w prowadzeniu Ducha Świętego (Kpł 23:15–21; Dz 2:1–4).</li>
        <li>• <strong>6. Nie dożynam pola do ostatniego kłosa:</strong> Zawsze zostawiam w swoim czasie i budżecie „pokłosie” dla ubogiego i przybysza (Kpł 23:22).</li>
        <li>• <strong>7. Nie kupuję zbawienia własną pracą:</strong> W Dniu Przebłagania Jezus wszedł za mnie do nieba raz na zawsze z własną krwią (Kpł 23:27–32; Hbr 9:12).</li>
        <li>• <strong>8. Idę przez świat jak pielgrzym w namiocie:</strong> Cieszę się darami dziś i wypatruję przybytku Boga z ludźmi (Kpł 23:40–43; Obj 21:3).</li>
      </ul>
    </section>

    <!-- POMYŚL — PYTANIA DO SERCA -->
    <section class="kc-card">
      <h2 class="text-2xl font-display font-bold text-white mb-4">Pomyśl — 8 pytań osobistych do serca</h2>
      <ol class="space-y-3 text-sm sm:text-base text-zinc-300 font-serif list-decimal pl-5">
        <li>Jak wygląda Twój cotygodniowy rytm sześciu dni pracy i siódmego dnia uroczystego odpoczynku przed PANEM — czy w minionym roku miałeś czas na zatrzymanie duszy (Kpł 23:3)?</li>
        <li>Co w nowym roku 2027 chcesz złożyć Bogu jako swój „pierwszy snop” na początku dnia, tygodnia i owoców Twojej pracy (Kpł 23:10–14)?</li>
        <li>Kto stoi dziś na skraju Twojego „pola” jako ubogi, samotny albo przybysz, dla którego możesz celowo zostawić konkretne „pokłosie” dobra (Kpł 23:22)?</li>
        <li>Czy zapowiedź dźwięku trąby Boga budzi w Twoim sercu czujność i radosną tęsknotę za powrotem Jezusa (Kpł 23:24; 1 Tes 4:16)?</li>
        <li>Czy naprawdę odpoczywasz w jednorazowej ofierze Jezusa z Dnia Przebłagania, czy wciąż próbujesz spłacać winy własnym wysiłkiem (Kpł 23:28; Hbr 9:12)?</li>
        <li>Za jakie dary Bożej dobroci z minionego roku chcesz się dziś szczerze „radować przed PANEM” jak w Święto Namiotów (Kpł 23:40)?</li>
        <li>Jak przekażesz pamięć o Bożym ratunku dzieciom, wnukom lub bliskim w ciągu nadchodzącego roku (Kpł 23:43)?</li>
        <li>Z jakim pragnieniem przychodzisz dziś do Jezusa wołającego: „Jeśli ktoś pragnie, niech przychodzi do Mnie i niech pije!” (J 7:37)?</li>
      </ol>
    </section>

    <!-- QUIZ INTERAKTYWNY (20 PYTAŃ Z KPŁ 23:1–44 BCC) -->
    <section class="kc-card border-brand-gold/30" id="quiz-section">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 class="text-2xl font-display font-bold text-white">Mały Quiz wiedzy biblijnej</h2>
          <p class="text-xs text-amber-300 font-semibold mt-1">20 pytań z Kpł 23:1–44 (Biblia Christian Culture — BCC)</p>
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
        Dwudziesty trzeci rozdział Trzeciej Księgi Mojżeszowej zaprasza nas w pierwszy dzień roku 2027 do oddania Bogu własnego kalendarza. Od cotygodniowego szabatu odpoczynku, przez wiosenne święta Paschy, Przaśników, Snopu Pierwocin i Pięćdziesiątnicy, aż po jesienne Trąbienie, Dzień Przebłagania i Święto Namiotów — wszystkie te wyznaczone czasy są proroczym cieniem wskazującym na Jezusa Mesjasza! A w samym ich centrum stoi wezwanie, by zostawiać pokłosie ubogiemu i przybyszowi.
      </p>
      <div class="p-4 rounded-xl bg-black/40 border border-brand-gold/30 mb-4">
        <p class="text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">Moja Decyzja — Osobiste Wyznanie:</p>
        <p class="font-serif italic text-sm sm:text-base text-white">
          „PANIE, Władco mojego czasu i całego roku 2027! Oddaję Ci mój kalendarz, moją pracę i mój odpoczynek. Dziękuję Ci, że Jezus Mesjasz jest moją Paschą, Pierwociną mojego zmartwychwstania, Dawcą Ducha Świętego i Arcykapłanem mego wiecznego pojednania. Postanawiam nie dożynać życia do ostatniego kłosa wyłącznie dla siebie, lecz zostawiać w każdym tygodniu miejsce na spotkanie z Tobą oraz pomoc dla potrzebujących!”
        </p>
      </div>
      <textarea id="kc-input-decision" rows="3" placeholder="Zapisz swoją osobistą decyzję na dziś..." class="w-full rounded-xl bg-zinc-900/80 border border-brand-line p-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"></textarea>
    </section>

    <!-- MODLITWA -->
    <section class="kc-card border-amber-500/25 bg-amber-500/5">
      <h2 class="text-2xl font-display font-bold text-amber-300 mb-3">Modlitwa na 1 stycznia 2027 r.</h2>
      <div class="font-serif italic text-base sm:text-lg text-zinc-100 leading-relaxed space-y-3">
        <p>„Wszechmogący PANIE, Boże i Ojcze nasz w Jezusie Mesjaszu! Dziękujemy Ci za dwudziesty trzeci rozdział Trzeciej Księgi Mojżeszowej oraz za pierwszy poranek nowego roku 2027, w który wchodzimy pod osłoną Twojej wierności.</p>
        <p>Wybacz nam wszystkie chwile, gdy biegliśmy przez tygodnie bez Bożego odpoczynku, zapominaliśmy o ubogim na skraju naszego pola albo szukaliśmy pokoju poza Twoim słowem.</p>
        <p>Panie Jezu Mesjaszu, w którym wszystkie wyznaczone czasy PANA stają się żywym ciałem i prawdą! Napełniaj nas Twoim Duchem Świętym, odnawiaj nas wodą żywą płynącą od Ciebie i prowadź nas bezpiecznie przez każdy dzień tego roku aż do dnia, gdy na głos Twojej trąby staniemy w wiecznym przybytku Boga z ludźmi. Amen!”</p>
      </div>
    </section>

    <!-- ZADANIE NA DZIŚ & TWÓJ ZAPIS -->
    <section class="kc-card space-y-6">
      <div>
        <h2 class="text-2xl font-display font-bold text-white mb-2">Zadanie na dziś &amp; Twój Zapis (7 zadań taktycznych)</h2>
        <p class="text-sm text-zinc-300">Po przeczytaniu Kpł 23:1–44 (BCC) wykonaj dzisiejsze kroki formacji biblijnej:</p>
      </div>

      <div class="space-y-2.5 text-sm text-zinc-200 font-serif">
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 accent-amber-500" />
          <span>1. Przeczytaj uważnie wszystkie czterdzieści cztery wersety Kpł 23:1–44 w przekładzie Biblia Christian Culture i zapamiętaj werset Kpł 23:3: „Przez sześć dni będzie wykonywana praca, a siódmego dnia szabat uroczystego odpoczynku, święte zgromadzenie; żadnej pracy nie wykonujcie. Jest to szabat dla PANA we wszystkich waszych siedzibach.”</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 accent-amber-500" />
          <span>2. Przeczytaj Kol 2:16–17, 1 Kor 5:7–8 oraz 1 Kor 15:20–23 (BCC), widząc w Chrystusie pełnię Paschy i Pierwocin.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 accent-amber-500" />
          <span>3. Przeczytaj Dz 2:1–4, Hbr 9:11–14, J 7:37–39 oraz Obj 21:3 (BCC), powierzając swój rok 2027 prowadzeniu Ducha Świętego.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 accent-amber-500" />
          <span>4. Zaplanuj w swoim kalendarzu na rok 2027 stałą godzinę na codzienne Słowo Boże oraz cotygodniowy czas odpoczynku i zgromadzenia przed PANEM (Kpł 23:3).</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 accent-amber-500" />
          <span>5. Zostaw dziś lub w pierwszym tygodniu roku konkretne „pokłosie” ze swojego „pola” dla osoby ubogiej, samotnej albo przybysza (Kpł 23:22).</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 accent-amber-500" />
          <span>6. Podziel się na WhatsAppie lub Tablicy LUMINA wersetem Kpł 23:3 lub Kol 2:17 (BCC) wraz z noworocznym błogosławieństwem!</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 accent-amber-500" />
          <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 23 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.</span>
        </label>
      </div>

      <div class="grid sm:grid-cols-3 gap-3 text-sm text-zinc-200 pt-2 border-t border-brand-line">
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-read" class="mt-1 accent-amber-500" />
          <span>Przeczytałem cały fragment <a href="/mojabiblia?book=LEV&chapter=23" class="text-amber-300 underline hover:text-amber-200">Kpł 23</a> (BCC)</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-understood" class="mt-1 accent-amber-500" />
          <span>Zrozumiałem przesłanie o wyznaczonych czasach PANA wypełnionych w Jezusie Mesjaszu</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-apply" class="mt-1 accent-amber-500" />
          <span>Wprowadzam w życie w ten piątek</span>
        </label>
      </div>

      <div>
        <label for="kc-input-learned" class="block text-xs font-semibold text-amber-300 uppercase tracking-wider mb-2">Czego nauczyłem się dzisiaj?</label>
        <textarea id="kc-input-learned" rows="3" placeholder="Zapisz swoją refleksję z Kpł 23 (zapisuje się lokalnie w Twojej przeglądarce)..." class="w-full rounded-xl bg-zinc-900/80 border border-brand-line p-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"></textarea>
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
          <span class="text-xs font-mono uppercase tracking-widest text-brand-gold font-bold block mb-2">JUTRO — 2 STYCZNIA 2027 R. (SOBOTA)</span>
          <h3 class="text-xl font-bold text-white font-display mb-2">DZIEŃ ${NEXT_DAY} — CZYSTA OLIWA ŚWIECZNIKA, CHLEBY POKŁADNE I ŚWIĘTOŚĆ IMIENIA PANA (KPŁ 24:1–23)</h3>
          <p class="text-sm text-zinc-300 font-serif leading-relaxed">Jutro otworzymy dwudziesty czwarty rozdział Trzeciej Księgi Mojżeszowej, który ukazuje nieustanne światło czystego świecznika i dwanaście placków pokładnych przed PANEM oraz ostrzega przed bluźnierstwem Imieniu i ustanawia jedno sprawiedliwe prawo dla przybysza i rodowitego mieszkańca (Kpł 24:1–23; J 8:12; J 6:35, BCC).</p>
        </div>
      </div>
    </section>
  </main>

  <!-- ── FOOTER ── -->
  <footer class="mt-auto border-t border-brand-line bg-[#07090E] py-8 px-4 text-center text-xs text-zinc-500">
    <div class="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
      <div>
        <span class="font-display font-bold text-brand-gold">LUMINA BIBLE ACADEMY</span>
        <span>• Z Biblią za Pan Brat © 2026–2027</span>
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
    // ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 23:1–44 BCC) ──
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
        if (fb) fb.textContent = score === QUIZ_DATA.length ? 'Doskonała znajomość 23. rozdziału Księgi Kapłańskiej!' : 'Dobra robota! Warto jeszcze raz przejrzeć zaznaczone wersety.';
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
          const u = new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Trzecia Księga Mojżeszowa, rozdział 23, werset 3. Biblia Christian Culture.");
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
        opis: 'Kurs Codzienny Pisma Świętego — Dzień 93 (1 stycznia 2027). Trzecia Księga Mojżeszowa 23:1–44 (BCC): Wyznaczone czasy PANA i święte zgromadzenia — szabat odpoczynku, Pascha i Przaśniki, snop pierwocin, Pięćdziesiątnica, pokłosie dla ubogich, trąbienie, Dzień Przebłagania oraz Święto Namiotów wypełnione w Jezusie Mesjaszu (1 Kor 5:7; 1 Kor 15:20; Kol 2:16–17).',
        tagi: ['lekcja 93', 'wyznaczone czasy', 'święte zgromadzenia', 'szabat', 'pascha', 'pięćdziesiątnica', 'święto namiotów', 'kpł 23', 'kpł 23:3', 'kpł 23:22', 'kol 2:17', '1 kor 15:20', 'księga kapłańska', 'bcc'],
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
