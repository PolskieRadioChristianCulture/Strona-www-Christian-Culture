#!/usr/bin/env node
/**
 * Generator Dnia 94 Kursu Codziennego „Z Biblią za Pan Brat” (2 stycznia 2027 r., Sobota)
 * TRZECIA KSIĘGA MOJŻESZOWA (KSIĘGA KAPŁAŃSKA) — Rozdział 24 (Kpł 24:1–23, Biblia Christian Culture BCC)
 *
 * Generuje komplet materiałów według Wytycznych GPT (12 obowiązkowych sekcji, 45 pkt egzegetycznych,
 * chrystocentryzm, studium porównawcze, 20 pytań quizu z odpowiedziami, decyzja, modlitwa, 7 zadań)
 * oraz Standardu Antigravity (pakiet 5 wersji rozważań, DOCX na Google Drive, Pulpit i do kolejki,
 * paczka bufora kolejka-publikacji/kurs-codzienny/2027-01-02/).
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
const DAY_NUM = 94;
const PREV_DAY = 93;
const NEXT_DAY = 95;
const DATE_STR = '2027-01-02';
const DATE_FORMATTED = '2 STYCZNIA 2027 R. (SOBOTA)';
const DATE_SHORT_UPPER = '2 STYCZNIA 2027 • SOBOTA';
const BOOK = 'TRZECIA KSIĘGA MOJŻESZOWA';
const BOOK_SUB = 'Księga Kapłańska';
const READING = 'Kpł 24:1–23';
const TITLE = 'CZYSTA OLIWA ŚWIECZNIKA, CHLEBY POKŁADNE I ŚWIĘTOŚĆ IMIENIA PANA';
const SUBTITLE =
  'Nieustanne światło czystej oliwy i dwanaście placków na czystym stole przed PANEM, surowa ochrona świętości Imienia oraz jedno sprawiedliwe prawo dla przybysza i rodowitego mieszkańca wypełnione w Jezusie Mesjaszu (Kpł 24:1–23; J 8:12; J 6:35; Mt 5:38–44)';
const MEMORY_REF = 'Trzecia Księga Mojżeszowa 24:22 (BCC)';
const MEMORY_VERSE_QUOTE =
  'Jedno prawo będziecie mieli: tak przybysz, jak rodowity mieszkaniec; gdyż Ja jestem PAN, wasz Bóg.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'Dwudziesty czwarty rozdział Trzeciej Księgi Mojżeszowej (Księgi Kapłańskiej) łączy w jedną całość codzienną służbę w Miejscu Świętym Przybytku oraz sprawiedliwość i świętość mowy pośród obozu Izraela. Najpierw Bóg nakazuje ludowi przynosić czystą, tłoczoną oliwę z oliwek, aby lampy czystego świecznika płonęły nieustannie przed PANEM od wieczora do rana (w. 1–4), a każdego szabatu na czystym stole układano dwanaście placków z najczystszej mąki z czystym kadzidłem na znak wiecznego przymierza między dwunastoma pokoleniami a Bogiem (w. 5–9). Następnie wstrząsający incydent bójki w obozie i bluźnierstwa Imieniu PANA przez syna Izraelitki i Egipcjanina odsłania, że świętość zaczyna się od czci dla Imienia Boga oraz szacunku dla życia i godności każdego człowieka (w. 10–23). W samym środku tego sądu Tora ustanawia zasadę proporcjonalności oraz równości wobec prawa: „Jedno prawo będziecie mieli: tak przybysz, jak rodowity mieszkaniec; gdyż Ja jestem PAN, wasz Bóg” (Kpł 24:22, BCC). W Nowym Testamencie cała ta teologia światła, chleba, świętego Imienia i sprawiedliwości wypełnia się w Jezusie Mesjaszu: On jest Światłością świata (J 8:12), żywym Chlebem z nieba (J 6:35, 51), Ten, któremu Ojciec dał Imię ponad wszelkie imię (Flp 2:9–11), oraz tym, który wyprowadza prawo ze spirali zemsty w zwycięstwo dobra nad złem (Mt 5:38–44; Rz 12:17–21; Ga 3:28)!';

const IMG_FILENAME = 'kc_day_94_czysta_oliwa_swiecznika_kpl_24.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2027) — Biblia Christian Culture (Kpł 24:1–23)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const bccLev24 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bcc/chapters/LEV/024.json'), 'utf8'));
if (!bccLev24.verses || bccLev24.verses.length !== 23) {
  throw new Error(`Nieoczekiwana liczba wersetów w data/bcc/chapters/LEV/024.json: ${bccLev24.verses?.length}`);
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const renderPericopeVerses = (start, end) =>
  bccLev24.verses
    .filter((v) => v.number >= start && v.number <= end)
    .map((v) => `            <p class="mb-2"><span class="verse-num">${v.number}</span>${escapeHtml(v.text.trim())}</p>`)
    .join('\n');

// ── WERSJA 1 (TTS): ZERO CYFR, ZERO ZNAKÓW MARKDOWNOWYCH ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Dziewięćdziesiąty Czwarty

Czy Twoje codzienne słowa, praca i modlitwa płoną czystym, nieustannym światłem przed Bogiem, czy tylko od święta przypominasz sobie o świętości Jego Imienia i godności każdego bliźniego?

Zatrzymaj się na chwilę w ten sobotni poranek, drugiego stycznia dwa tysiące dwudziestego siódmego roku. To drugi dzień nowego roku i dziewięćdziesiąty czwarty dzień naszej wspólnej podróży przez Pismo Święte. Wczoraj w dwudziestym trzecim rozdziale Trzeciej Księgi Mojżeszowej podziwialiśmy Boży kalendarz wyznaczonych czasów i świętych zgromadzeń. Dziś otwieramy dwudziesty czwarty rozdział, który przenosi nas ze świąt kalendarza do codziennej, nieustannej wierności wewnątrz Miejsca Świętego oraz pośród zwyczajnego życia w obozie. Tato, dziękujemy Ci za światło Twego Słowa, za chleb Twojej obecności i za sprawiedliwość, którą objawiłeś w Jezusie Mesjaszu!

Rozważmy dwudziesty czwarty rozdział Księgi Kapłańskiej w trzech mocnych obrazach. Po pierwsze, w wersetach od pierwszego do dziewiątego stajemy przed dwoma znakami nieustannej obecności w Namiocie Spotkania. Cały lud ma przynosić czystą, tłoczoną oliwę z oliwek, aby Aaron podtrzymywał światło lamp na czystym świeczniku przed Panem od wieczora do rana nieustannie. Obok świecznika na czystym stole układano co szabat dwanaście placków z najczystszej mąki wraz z czystym kadzidłem — po sześć w dwóch rzędach, na znak, że wszystkie dwanaście pokoleń stoi nieustannie w pamięci i przymierzu Boga! W Nowym Przymierzu Jezus Mesjasz ogłasza o sobie: Ja jestem światłością świata oraz Ja jestem Chlebem Życia! Światło oliwy i chleb przymierza wskazują wprost na Niego i na wierność Kościoła świecącego w ciemnościach świata.

Po drugie, w wersetach od dziesiątego do szesnastego oraz dwudziestego trzeciego widzimy nagły wybuch grzechu w obozie. Podczas bójki syn Izraelitki z pokolenia Dana i ojca Egipcjanina bluźni Imieniu i przeklina. Mojżesz nie działa w gniewie ani samosądzie — winnego osadzają pod strażą, aby rozstrzygnąć sprawę według rozkazu Pana. Wyrok uczy niezwykłej powagi języka: Imię Boga nie jest pustym słowem do rzucania w kłótni, lecz świętym objawieniem Stwórcy! Pan Jezus w Modlitwie Pańskiej uczy nas modlić się najpierw: niech się święci Twoje imię, a apostoł Paweł wyznaje, że Bóg darował Jezusowi imię ponad wszelkie imię!

Po trzecie, w wersetach od siedemnastego do dwudziestego drugiego Bóg wyznacza granice sprawiedliwego sądu: życie ludzkie jest bezcenne, szkoda materialna podlega sprawiedliwemu wynagrodzeniu, zasada złamanie za złamanie powstrzymuje prywatną zemstę i niekontrolowany odwet, a wszystko wieńczy wspaniała zasada równości przed prawem: Jedno prawo będziecie mieli: tak przybysz, jak rodowity mieszkaniec; gdyż Ja jestem PAN, wasz Bóg! Bóg nigdy nie pozwala na podwójne standardy dla swoich i obcych — w Chrystusie jesteśmy jednym ludem łaski i prawdy!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Jedno prawo będziecie mieli: tak przybysz, jak rodowity mieszkaniec; gdyż Ja jestem PAN, wasz Bóg.” (Trzecia Księga Mojżeszowa, rozdział dwudziesty czwarty, werset dwudziesty drugi, Biblia Christian Culture)

Zadanie Taktyczne:
Przeczytaj dziś cały dwudziesty czwarty rozdział Trzeciej Księgi Mojżeszowej oraz ósmy rozdział Ewangelii Jana i piąty rozdział Ewangelii Mateusza w przekładzie Biblia Christian Culture. Zwróć dziś szczególną uwagę na swój język: nie pozwól sobie na żadne lekkomyślne użycie Imienia Bożego ani przekleństwo w złości, a wobec osoby obcej lub słabszej okaż taką samą życzliwość i sprawiedliwość jak wobec najbliższych!

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Święty PANIE, Boże Światłości i Sprawiedliwości! Dziękujemy Ci za dwudziesty czwarty rozdział Trzeciej Księgi Mojżeszowej, który uczy nas nieustannej wierności przed Twoim obliczem. Przepraszamy Cię za chwile, gdy nasze światło przygasało przez duchowe lenistwo, gdy mówiliśmy o Tobie bez należytej czci albo gdy stosowaliśmy podwójną miarę wobec bliźnich i przybyszów. Panie Jezu Mesjaszu, Światłości świata i Chlebie Życia, napełniaj nas czystą oliwą Ducha Świętego, strzeż naszych ust przed złem i uczyń nas świadkami Twojej sprawiedliwości oraz miłosierdzia. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Wzrastaj w codziennej wierności, czystości mowy i sprawiedliwości Chrystusa przez sześćdziesiąt sześć miesięcy formacji w biblijnej akademii. Pamiętaj dziś, że ten sam Bóg, który wymaga świętości Imienia w obozie, sam daje nam w Jezusie światło dla kroków i chleb dla duszy!

Błogosławieństwo:
Niech czyste światło obecności Jezusa Mesjasza, pokarm Jego żywego Słowa, pokój w każdym słowie Twoich ust oraz sprawiedliwe serce strzegą Ciebie i Twojego domu przez całą tę sobotę. Błogosławionego dnia! Podaj dalej.`;

if (/\d/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera cyfry!');
}
if (/[*_#`]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera znaki Markdown!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 94 (2 stycznia 2027 r., Sobota)
📖 Trzecia Księga Mojżeszowa (Kpł 24:1–23, BCC): Czysta Oliwa Świecznika, Chleby Pokładne i Świętość Imienia PANA

Dlaczego Bóg stawia w jednym rozdziale nieustannie płonący świecznik oraz dwanaście placków pokładnych obok surowego sądu nad bluźnierstwem i obietnicy jednego prawa dla przybysza i rodowitego mieszkańca?

W 94. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) czytamy 24. rozdział Księgi Kapłańskiej w przekładzie Biblia Christian Culture (Kpł 24:1–23: https://polskieradio.cc/biblia-christian-culture/3-mojzeszowa/24/tekst). Odkryj 3 filary tej lekcji:
1️⃣ Czysta oliwa i dwanaście placków na czystym stole (Kpł 24:1–9): Tłoczona oliwa z oliwek od całego ludu zasilała lampy czystego świecznika nieustannie (tamid), a dwanaście placków z najczystszej mąki z kadzidłem przypominało każdego szabatu o przymierzu Boga ze wszystkimi dwunastoma pokoleniami. Jezus wypełnia oba znaki: „Ja jestem światłością świata” (J 8:12, BCC) oraz „Ja jestem Chlebem Życia” (J 6:35, BCC)!
2️⃣ Świętość Imienia PANA i opanowanie w sądzie (Kpł 24:10–16, 23): Gdy w bójce padło bluźnierstwo przeciw Imieniu, Mojżesz nie dopuścił do samosądu, lecz osadził winnego pod strażą przed rozkazem PANA. Bóg chroni cześć Swojego Imienia (Wj 20:7; Mt 6:9; Jk 3:9–10) i wzywa nas do wyznawania Jezusa jako Pana (Flp 2:9–11)!
3️⃣ Proporcjonalność prawa i równość przybysza z mieszkańcem (Kpł 24:17–22): Zasada „złamanie za złamanie, oko za oko” w sądzie Izraela ograniczała prywatną zemstę i eskalację przemocy, a Bóg zwieńczył ją nakazem: „Jedno prawo będziecie mieli: tak przybysz, jak rodowity mieszkaniec; gdyż Ja jestem PAN, wasz Bóg” (Kpł 24:22, BCC). W Chrystusie Jezus prowadzi nas jeszcze głębiej — ku zwyciężaniu zła dobrem (Mt 5:38–44; Rz 12:17–21; Ga 3:28)!

Jezus mówi dziś do Ciebie (BCC):
• „Jedno prawo będziecie mieli: tak przybysz, jak rodowity mieszkaniec; gdyż Ja jestem PAN, wasz Bóg.” (Kpł 24:22, BCC)
• „Ja jestem światłością świata. Kto idzie za Mną, na pewno nie będzie chodził w ciemności, lecz będzie miał światło życia.” (J 8:12, BCC)

Zadanie Taktyczne:
• Czytaj: Kpł 24:1–23 (BCC) oraz J 8:12; J 6:35, 48–51; Mt 5:14–16, 38–44; Mt 6:9; Flp 2:9–11, 15; Rz 12:17–21; Jk 3:9–10.
• Wierz: To Jezus jest czystym światłem i chlebem Twojego dnia — nie świecisz własną siłą, lecz oliwą Ducha Świętego i chlebem Jego Słowa!
• Działaj: Strzeż dzisiaj czystości swoich słów (zero przekleństw i pustego używania Imienia Bożego) i potraktuj osobę z zewnątrz („przybysza”) takim samym szacunkiem i sprawiedliwością jak najbliższego!

Studiuj pełny tekst BCC (23/23 wersety), 12 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-94

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 94 (Kpł 24:2, 22 BCC / J 8:12): Czysta oliwa świecznika, 12 chlebów pokładnych, cześć dla Imienia PANA i jedno prawo dla przybysza i mieszkańca — w Jezusie Światłości i Chlebie Życia! Czytaj: polskieradio.cc/akademia/kurscodzienny/dzien-94`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi wnętrze Miejsca Świętego w Przybytku przed haftowaną zasłoną Świadectwa: szczerozłoty siedmioramienny świecznik płonący ciepłym blaskiem czystej oliwy z oliwek po jednej stronie oraz czysty złocony stół z dwunastoma plackami w dwóch rzędach po sześć i wonnym kadzidłem po drugiej stronie (Kpł 24:2–8). Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 94: CZYSTA OLIWA ŚWIECZNIKA, CHLEBY POKŁADNE I ŚWIĘTOŚĆ IMIENIA PANA (KPŁ 24:1–23)”.

[INTRO: CODZIENNA WIARNYM ŚWIATŁEM I CHLEBEM OBECNOŚCI]
Noemi: Błogosławionej soboty, drugiego stycznia! Witamy Was serdecznie w studiu Christian Culture TV w dziewięćdziesiątym czwartym dniu naszego kursu „Z Biblią za Pan Brat”. Wczoraj w Nowy Rok poznaliśmy wielki kalendarz świąt z dwudziestego trzeciego rozdziału Księgi Kapłańskiej. Dziś wchodzimy do dwudziestego czwartego rozdziału w przekładzie Biblia Christian Culture — i zaglądamy zarówno do wnętrza Namiotu Spotkania, jak i na zwykły plac obozu Izraela!
Sara: Witaj Noemi, witamy Was drodzy widzowie! Zestawienie dwóch pozornie różnych części Kpł 24:1–23 jest niesamowicie pouczające: najpierw nieustanna czysta oliwa na świeczniku i dwanaście placków pokładnych przed Bogiem (w. 1–9), a zaraz potem prawdziwa historia bójki w obozie, bluźnierstwa Imieniu PANA oraz ustanowienie jednego sprawiedliwego prawa dla przybysza i rodowitego mieszkańca (w. 10–23)!

[ANALIZA PROBLEMOWA: OD ŚWIĘTEJ LAMPY DO CZYSTEGO JĘZYKA I RÓWNEGO PRAWA]
Noemi: Zobaczmy pierwszą część! „Rozkaż synom Izraela, aby przynieśli ci czystej oliwy z oliwek, tłoczonej, do światła, aby lampę wznoszono nieustannie” (Kpł 24:2, BCC). To nie kapłan sam produkował oliwę — cały lud przynosił ją ze swoich tłoczni, a Aaron ustawiał lampy od wieczora do rana nieustannie, i co szabat układał dwanaście placków w dwóch rzędach po sześć z czystym kadzidłem jako przymierze na wieki (Kpł 24:5–8, BCC)! Bóg pamięta o wszystkich dwunastu pokoleniach bez wyjątku!
Sara: A w drugiej części (w. 10–23) świętość ze świątyni spotyka się z prozą życia! W obozie wybuchła bójka i syn Izraelitki Szelomit oraz Egipcjanina „bluźnił Imieniu i przeklął” (Kpł 24:11, BCC). Zobaczcie mądrość Mojżesza: nie wydał pochopnego wyroku w emocjach, tylko „osadzili go pod strażą, aby rozstrzygnięto im według rozkazu PANA” (w. 12). Bóg potwierdził świętość Swojego Imienia, ochronił ludzkie życie i ustalił zasadę sądowej proporcjonalności („oko za oko” jako limit kary dla sędziów, nie prywatna zemsta!), kończąc złotą zasadą: „Jedno prawo będziecie mieli: tak przybysz, jak rodowity mieszkaniec; gdyż Ja jestem PAN, wasz Bóg” (Kpł 24:22, BCC)!

[SŁOWO ROZKAZU: JEZUS ŚWIATŁOŚCIĄ ŚWIATA, CHLEBEM ŻYCIA I PANEM PONAD WSZELKIE IMIĘ]
Noemi: Jak pięknie cały rozdział 24 prowadzi nas do Jezusa Mesjasza! Najpierw Pan Jezus staje wobec ludu i ogłasza: „Ja jestem światłością świata. Kto idzie za Mną, na pewno nie będzie chodził w ciemności, lecz będzie miał światło życia” (J 8:12, BCC), a do swoich uczniów mówi: „Wy jesteście światłem świata... Tak niech świeci wasze światło przed ludźmi” (Mt 5:14, 16, BCC)!
Sara: A po drugie, Jezus jest tym prawdziwym chlebem przed obliczem Ojca: „Ja jestem Chlebem Życia” (J 6:35, BCC) i „żywym Chlebem, który zstąpił z nieba” (J 6:51, BCC)! A w kwestii Imienia oraz sprawiedliwości? Bóg wywyższył Jezusa i „darował Mu imię ponad wszelkie imię” (Flp 2:9, BCC), a w Kazaniu na Górze Chrystus przeniósł nasze serca ze starej zasady odwetu w nową moc łaski: „Nie daj się zwyciężyć złu, lecz dobrem zwyciężaj zło” (Rz 12:21, BCC; Mt 5:38–44)!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jakie trzy kroki podejmiemy w tę sobotę, 2 stycznia?
• Czytaj: Kpł 24:1–23 (BCC) oraz J 8:12, J 6:35–51, Mt 5:14–16, 38–44, Flp 2:9–11 i Rz 12:17–21.
• Wierz: To Jezus jest czystą oliwą i chlebem Twojej duszy — w Nim nie chodzisz w ciemności i nie musisz się sam mścić!
• Działaj: Oczyść dziś swój język z lekkomyślnego używania Imienia Bożego oraz okaż równą życzliwość i sprawiedliwość osobie „przybyszowi” w Twoim otoczeniu!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się wspólnie! Święty PANIE, Boże Światłości i Prawdy! Dziękujemy Ci za dwudziesty czwarty rozdział Księgi Kapłańskiej, który przypomina nam o płomieniu czystej oliwy, chlebie przymierza oraz świętości Twojego Imienia. Przebacz nam każde słowo rzucone w gniewie, każdą lekkomyślność wobec Twojego Imienia i wszelką niesprawiedliwość wobec przybysza czy słabszego!
Noemi: Panie Jezu Mesjaszu, nasza Światłości i Chlebie Życia! Rozpal w nas na nowo czyste światło Ducha Świętego, ucz nas zwyciężać zło dobrem i spraw, aby w naszych domach i wspólnotach panowało Twoje sprawiedliwe, pełne łaski prawo. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech światło Chrystusa rozjaśnia każdy krok Waszej soboty i całego tego weekendu!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro, w niedzielę 3 stycznia i w dziewięćdziesiątym piątym dniu naszego kursu, otworzymy dwudziesty piąty rozdział Księgi Kapłańskiej — o Roku Szabatowym, Roku Jubileuszowym, wolności i Bożym Odkupicielu w Kpł 25:1–55 (BCC)!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: CZYSTA OLIWA ŚWIECZNIKA, CHLEBY POKŁADNE I JEDNO PRAWO DLA PRZYBYSZA (KPŁ 24:1–23, BCC)
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 2 stycznia 2027 r.

Dwudziesty czwarty rozdział Trzeciej Księgi Mojżeszowej (Kpł 24:1–23, Biblia Christian Culture) stanowi niezwykły pomost w strukturze Kodeksu Świętości. Po wielkim kalendarzu świąt (Kpł 23) następuje zestawienie dwóch pozornie odrębnych obrazów: nieustannej służby światła i chleba w Miejscu Świętym (w. 1–9) oraz konkretnego przypadku prawnego z życia obozu dotyczącego bluźnierstwa, ochrony życia i zasady równego prawa (w. 10–23). To połączenie uczy biblijnej jedności kultu i etyki: świętość przed Bogiem sprawdza się w mowie i sprawiedliwości wobec ludzi.

1. Nieustanne światło tłoczonej oliwy i dwanaście placków przymierza (Kpł 24:1–9)
> „Rozkaż synom Izraela, aby przynieśli ci czystej oliwy z oliwek, tłoczonej, do światła, aby lampę wznoszono nieustannie.” — Trzecia Księga Mojżeszowa 24:2 (BCC)

Kluczowym słowem pierwszych dziewięciu wersetów jest przysłówek *tamid* (H8548 — nieustannie, bez przerwy), powtórzony w w. 2, 3, 4 i 8. Cały Izrael dostarczał *szemen zajit zach katit* — najczystszej oliwy tłoczonej w moździerzu bez dymu i osadu, aby siedmioramienna menora (*menora*, H4501) płonęła przed zasłoną Świadectwa od wieczora do rana. Równolegle każdego szabatu układano na czystym stole dwanaście placków (*challot*, H2471 — symbol dwunastu pokoleń) w dwóch rzędach po sześć wraz z czystym kadzidłem (*lewona zakka*, H3828) „jako przypomnienie” (*leazkara*, H234), co tekst nazywa „przymierzem na wieki” (*berit olam*, w. 8).

2. Bluźnierstwo w obozie, proces pod strażą i świętość Imienia (Kpł 24:10–16, 23)
> „Kto bluźni imieniu PANA, bezwzględnie zostanie uśmiercony; całe zgromadzenie bezwzględnie go ukamienuje. Tak przybysz, jak rodowity mieszkaniec, gdy bluźni Imieniu, zostanie uśmiercony.” — Trzecia Księga Mojżeszowa 24:16 (BCC)

Werset 10–12 opisuje spór syna Izraelitki Szelomit i Egipcjanina z mężczyzną Izraelitą. Gdy winny „bluźnił Imieniu i przeklął” (*nakaw*, H5344; *kalal*, H7043), wspólnota nie dokonała samosądu, lecz osadziła go „pod strażą, aby rozstrzygnięto im według rozkazu PANA” (w. 12). Pismo podkreśla zarówno odpowiedzialność osobistą za mowę znieważającą Stwórcę (por. Wj 20:7; Mt 6:9; Jk 3:9–10), jak i obowiązek sprawiedliwego procesu sądowego opartego na Bożym prawie.

3. Proporcjonalność sądowa, jedno prawo i wypełnienie w Mesjaszu (Kpł 24:17–22 → NT)
> „Jedno prawo będziecie mieli: tak przybysz, jak rodowity mieszkaniec; gdyż Ja jestem PAN, wasz Bóg.” — Trzecia Księga Mojżeszowa 24:22 (BCC)

Fragment w. 17–22 rozróżnia bezcenne życie człowieka (w. 17, 21) od szkody majątkowej w zwierzęciu (w. 18, 21) i formułuje zasadę sądowej proporcjonalności *lex talionis* („złamanie za złamanie, oko za oko, ząb za ząb”, w. 20), która w starożytności chroniła słabszych przed nieograniczoną zemstą rodową i stanowiła nakaz dla sędziów, a nie przyzwolenie na prywatny odwet. Werset 22 ustanawia fundamentalną równość wobec prawa (*miszpat echad*, H4941) dla rodowitego mieszkańca (*ezrach*, H249) i przybysza (*ger*, H1616). W Nowym Testamencie Jezus Mesjasz objawia się jako „światłość świata” (J 8:12, BCC) oraz „Chleb Życia” (J 6:35, 51, BCC), otrzymuje „imię ponad wszelkie imię” (Flp 2:9–11, BCC), znosi spiralę zemsty wezwaniem do miłości nieprzyjaciół i zwyciężania zła dobrem (Mt 5:38–44; Rz 12:17–21, BCC) oraz jednoczy wszystkie narody w jednym ciele Chrystusa (Ga 3:28; Dz 10:34–35, BCC).

📌 PODSUMOWANIE REDAKCYJNE CCN:
Trzecia Księga Mojżeszowa 24:1–23 (BCC) uczy nieustannego trwania w Bożym świetle i chlebie przymierza, czci dla Imienia PANA oraz jednego, sprawiedliwego prawa bez względu na pochodzenie — wypełnionego w Jezusie Mesjaszu.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/biblia-christian-culture`;

// ── QUIZ: 20 PYTAŃ Z KPŁ 24:1–23 (100% ZGODNE Z BCC, ZRÓŻNICOWANE ODPOWIEDZI) ──
const quizItems = [
  {
    q: '1. Jaką oliwę mieli przynosić synowie Izraela do światła w Przybytku według Kpł 24:2 (BCC)?',
    a: [
      'Czystą oliwę z oliwek, tłoczoną, aby lampę wznoszono nieustannie',
      'Mieszaną oliwę z ziołami pustynnymi używaną tylko raz w roku',
      'Oliwę cedrową z Gór Libańskich na użytek samych pielgrzymów',
      'Dowolny olej roślinny zapalany wyłącznie w dzień świąteczny',
    ],
    c: 0,
    note: 'Kpł 24:2 (BCC): „Rozkaż synom Izraela, aby przynieśli ci czystej oliwy z oliwek, tłoczonej, do światła, aby lampę wznoszono nieustannie.”',
  },
  {
    q: '2. W którym miejscu i w jakich porach Aaron miał ustawiać lampę przed PANEM według Kpł 24:3–4 (BCC)?',
    a: [
      'Na dziedzińcu zewnętrznym przy bramie obozu tylko w południe',
      'Poza zasłoną Świadectwa w Namiocie Spotkania, na czystym świeczniku, od wieczora do rana nieustannie',
      'Wewnątrz Arki Przymierza za drugą zasłoną w całkowitej ciemności',
      'Na szczycie góry Synaj w każdy pierwszy dzień miesiąca',
    ],
    c: 1,
    note: 'Kpł 24:3–4 (BCC): Aaron ustawiał lampy na czystym świeczniku poza zasłoną Świadectwa od wieczora do rana przed PANEM nieustannie.',
  },
  {
    q: '3. Ile placków i z jakiego składnika należało upiec według Kpł 24:5 (BCC)?',
    a: [
      'Siedem placków z jęczmienia po jednym na każdy dzień tygodnia',
      'Czternaście placków z miodem i figami',
      'Dwanaście placków z najczystszej mąki, każdy z dwóch dziesiątych części',
      'Trzy duże bochny na zakwasie na ofiarę pokojową',
    ],
    c: 2,
    note: 'Kpł 24:5 (BCC): „Weź najczystszej mąki i upiecz z niej dwanaście placków; każdy placek będzie z dwóch dziesiątych części.”',
  },
  {
    q: '4. W jakim układzie miały leżeć dwanaście placków na czystym stole według Kpł 24:6 (BCC)?',
    a: [
      'W jednym kole wokół ołtarza kadzidlanego',
      'W trzech rzędach po cztery placki na miedzianym ołtarzu',
      'W czterech koszach pod zasłoną wejścia',
      'W dwa rzędy, po sześć w rzędzie, na czystym stole przed PANEM',
    ],
    c: 3,
    note: 'Kpł 24:6 (BCC): „Ułóż je w dwa rzędy, po sześć w rzędzie, na czystym stole przed PANEM.”',
  },
  {
    q: '5. Co należało położyć na każdym rzędzie chlebów i jakie było tego znaczenie według Kpł 24:7 (BCC)?',
    a: [
      'Czystego kadzidła — jako przypomnienie, ofiara ogniowa dla PANA',
      'Soli morskiej i oliwy — na pamiątkę przejścia przez Morze Czerwone',
      'Kłosów jęczmienia — na znak pierwszego żniwa wiosennego',
      'Złotych pierścieni — jako wotum starszych Izraela',
    ],
    c: 0,
    note: 'Kpł 24:7 (BCC): „Na każdym rzędzie połóż czystego kadzidła; będzie ono przy chlebie jako przypomnienie, ofiara ogniowa dla PANA.”',
  },
  {
    q: '6. Kiedy wymieniano i układano chleby pokładne przed PANEM według Kpł 24:8 (BCC)?',
    a: [
      'Raz w roku w Dniu Przebłagania',
      'Każdego szabatu, każdego szabatu, nieustannie — jako przymierze na wieki od synów Izraela',
      'Codziennie o zmierzchu przed zapaleniem lamp',
      'Co nów księżyca na początku każdego miesiąca',
    ],
    c: 1,
    note: 'Kpł 24:8 (BCC): „Każdego szabatu, każdego szabatu, będzie je układał przed PANEM nieustannie; od synów Izraela jest to przymierze na wieki.”',
  },
  {
    q: '7. Do kogo należały zdjęte ze stołu chleby i gdzie miały być spożywane według Kpł 24:9 (BCC)?',
    a: [
      'Do starszych z pokolenia Judy przed bramą obozu',
      'Do przybyszów i podróżnych w ich namiotach',
      'Do Aarona i jego synów; mieli je jeść w miejscu świętym, gdyż jest to najświętsza część z ofiar ogniowych PANA',
      'Musiały zostać całkowicie spalone na popiół poza obozem',
    ],
    c: 2,
    note: 'Kpł 24:9 (BCC): chleby należały do Aarona i jego synów jako najświętsza część i przydział na wieki spożywany w miejscu świętym.',
  },
  {
    q: '8. Kim był człowiek, który podczas bójki w obozie bluźnił Imieniu i przeklął (Kpł 24:10–11, BCC)?',
    a: [
      'Kapłanem z pokolenia Lewiego ze świątyni w Szilo',
      'Królem sąsiedniego narodu przybyłym z poselstwem',
      'Niewolnikiem z Jerycha schwytanym na pustyni',
      'Synem kobiety Izraelitki (Szelomit z pokolenia Dana) i mężczyzny Egipcjanina',
    ],
    c: 3,
    note: 'Kpł 24:10–11 (BCC): był to syn kobiety Izraelitki (Szelomit, córki Dibriego, z pokolenia Dana) oraz ojca Egipcjanina.',
  },
  {
    q: '9. Co uczyniono natychmiast po przyprowadzeniu bluźniercy do Mojżesza w Kpł 24:12 (BCC)?',
    a: [
      'Osadzili go pod strażą, aby rozstrzygnięto im według rozkazu PANA',
      'Wypędzono go od razu na pustynię bez rozpatrzenia sprawy',
      'Nałożono na niego karę pieniężną w srebrze świątynnym',
      'Pozwolono uczestnikom bójki samodzielnie wymierzyć odwet',
    ],
    c: 0,
    note: 'Kpł 24:12 (BCC): „Osadzili go pod strażą, aby rozstrzygnięto im według rozkazu PANA.” — wzór powstrzymania samosądu i czekania na sąd Boży.',
  },
  {
    q: '10. Kogo dotyczył nakaz wyprowadzenia bluźniercy poza obóz i położenia rąk na jego głowie w Kpł 24:14 (BCC)?',
    a: [
      'Wyłącznie arcykapłana Aarona w milczeniu',
      'Wszystkich, którzy słyszeli bluźnierstwo — mieli położyć ręce na jego głowie jako świadkowie przed wykonaniem wyroku przez całe zgromadzenie',
      'Jedynie starszych z pokolenia Dana',
      'Wyłącznie cudzoziemców mieszkających na skraju obozu',
    ],
    c: 1,
    note: 'Kpł 24:14 (BCC): „wszyscy, którzy słyszeli, niech położą ręce na jego głowie, a całe zgromadzenie niech go ukamienuje.”',
  },
  {
    q: '11. Czy nakaz ochrony imienia PANA przed bluźnierstwem w Kpł 24:16 (BCC) różnicował Izraelitę i przybysza?',
    a: [
      'Tak, dotyczył tylko rodowitych kapłanów w świątyni',
      'Tak, przybysz był całkowicie wyłączony spod tego prawa',
      'Nie — „Tak przybysz, jak rodowity mieszkaniec, gdy bluźni Imieniu, zostanie uśmiercony”',
      'Nie, ale przybysza karano jedynie opuszczeniem obozu na siedem dni',
    ],
    c: 2,
    note: 'Kpł 24:16 (BCC): odpowiedzialność za cześć dla Imienia PANA obejmowała jednakowo tak przybysza, jak rodowitego mieszkańca.',
  },
  {
    q: '12. Jak Kpł 24:17–18, 21 (BCC) rozróżnia między zabiciem człowieka a zabiciem zwierzęcia?',
    a: [
      'W obu przypadkach wystarczyła zwykła grzywna pieniężna',
      'Zwierzę traktowano wyżej niż człowieka z powodu pracy na roli',
      'Oba czyny nie podlegały żadnemu rozstrzygnięciu sądowemu',
      'Kto zabije jakąkolwiek osobę ludzką, zostanie uśmiercony; kto zabije zwierzę, wynagrodzi je: życie za życie (odszkodowanie majątkowe)',
    ],
    c: 3,
    note: 'Kpł 24:17–18, 21 (BCC) broni najwyższej świętości ludzkiego życia wobec wartości zwierzęcia, za które przysługuje zadośćuczynienie.',
  },
  {
    q: '13. Jaki był pierwotny sens formuły „złamanie za złamanie, oko za oko, ząb za ząb” w Kpł 24:19–20 (BCC)?',
    a: [
      'Sądowa zasada sprawiedliwej proporcjonalności — kara nie może przewyższać wyrządzonej szkody ani prowadzić do nieograniczonej prywatnej zemsty',
      'Zachęta, aby każdy sąsiad samodzielnie mścił się w złości na ulicy',
      'Przyzwolenie na dowolną zemstę całego rodu za drobne słowo',
      'Zakaz istnienia jakichkolwiek sądów i sędziów w Izraelu',
    ],
    c: 0,
    note: 'Kpł 24:19–20 (BCC) ustanawia miarę proporcjonalności w wyrokach sądowych (lex talionis), hamującą eskalację odwetu.',
  },
  {
    q: '14. Jak brzmi uroczysta zasada zamykająca prawo w Kpł 24:22 (BCC)?',
    a: [
      'Rodowity mieszkaniec ma zawsze pierwszeństwo przed przybyszem w każdym sporze',
      '„Jedno prawo będziecie mieli: tak przybysz, jak rodowity mieszkaniec; gdyż Ja jestem PAN, wasz Bóg”',
      'Każde pokolenie ustala własne wyroki niezależnie od Tory',
      'Przybysz odpowiada podwójnie za ten sam czyn co rodowity mieszkaniec',
    ],
    c: 1,
    note: 'Kpł 24:22 (BCC): Bóg ustanawia jedno prawo (miszpat echad) bez stronniczości wobec przybysza i mieszkańca.',
  },
  {
    q: '15. Jak Jezus Mesjasz wypełnia symbolikę czystego świecznika i światła z Kpł 24:1–4 w J 8:12 (BCC)?',
    a: [
      'Nakazując ugasić wszelkie światło w świątyni bez dawania nowego światła',
      'Mówiąc, że światło istnieje tylko w budynkach z kamienia',
      'Ogłaszając: „Ja jestem światłością świata. Kto idzie za Mną, na pewno nie będzie chodził w ciemności, lecz będzie miał światło życia”',
      'Twierdząc, że nikt na ziemi nie potrzebuje prowadzenia Boga',
    ],
    c: 2,
    note: 'J 8:12 (BCC): Jezus jest prawdziwą Światłością świata dającą wierzącym światło życia (por. także Mt 5:14–16).',
  },
  {
    q: '16. Co Jezus mówi o sobie w nawiązaniu do chleba przed Bogiem w J 6:35, 51 (BCC)?',
    a: [
      'Że jedynie chleb z egipskiej pszenicy zaspokaja duszę człowieka',
      'Że manna na pustyni dawała ludziom nieśmiertelność bez wiary',
      'Że chleby pokładne miały pozostać na zawsze jedyną drogą zbawienia',
      '„Ja jestem Chlebem Życia” i „żywym Chlebem, który zstąpił z nieba. Jeśli ktoś spożyje z tego chleba, będzie żył na wieki”',
    ],
    c: 3,
    note: 'J 6:35, 51 (BCC): Jezus jest Chlebem Życia zstępującym z nieba, dającym swoje ciało za życie świata.',
  },
  {
    q: '17. Do jakiego wydarzenia z chlebami pokładnymi odwołał się Jezus w Mt 12:3–4, 8 (BCC)?',
    a: [
      'Do Dawida i towarzyszy jedzących w głodzie chleby pokładne, ogłaszając: „Bo Syn Człowieka jest Panem szabatu”',
      'Do zburzenia murów Babilonu przez króla Cyrusa',
      'Do buntu w dolinie Jordanu w czasach Sędziów',
      'Do połowu ryb nad Jeziorem Galilejskim',
    ],
    c: 0,
    note: 'Mt 12:3–4, 8 (BCC): Jezus przypomina historię Dawida z chlebami pokładnymi i objawia swój autorytet jako Pan szabatu.',
  },
  {
    q: '18. Jakie Imię otrzymał Jezus od Ojca za swoje posłuszeństwo aż do śmierci na krzyżu według Flp 2:9–11 (BCC)?',
    a: [
      'Imię jednego z wielu ziemskich filozofów',
      '„Imię ponad wszelkie imię, aby na imię Jezusa zgięło się każde kolano... i każdy język wyznał, że Jezus Mesjasz jest Panem”',
      'Imię znane wyłącznie mieszkańcom jednego miasta',
      'Tytuł tymczasowego wysłannika bez władzy',
    ],
    c: 1,
    note: 'Flp 2:9–11 (BCC): Bóg darował Jezusowi imię ponad wszelkie imię, ku chwale Boga Ojca.',
  },
  {
    q: '19. Jak Jezus i apostoł Paweł prowadzą wierzących dalej w sprawie „oko za oko” (Kpł 24:20) w Mt 5:38–44 i Rz 12:17–21 (BCC)?',
    a: [
      'Zachęcając do podwójnej zemsty w tajemnicy przed sądem',
      'Pozwalając oddawać złem za zło przynajmniej raz w miesiącu',
      'Wzywając do porzucenia osobistej zemsty, miłości nieprzyjaciół i zasady: „Nie daj się zwyciężyć złu, lecz dobrem zwyciężaj zło”',
      'Znosząc wszelką odpowiedzialność za wyrządzone zło w społeczeństwie',
    ],
    c: 2,
    note: 'Mt 5:38–44 i Rz 12:17–21 (BCC) uczą, że chrześcijanin zostawia sąd Bogu i zwycięża zło dobrem.',
  },
  {
    q: '20. Jak w Nowym Przymierzu brzmi odpowiednik „jednego prawa dla przybysza i mieszkańca” (Kpł 24:22) w Ga 3:28 i Dz 10:34 (BCC)?',
    a: [
      'Zróżnicowanie praw i godności w Kościele według pochodzenia i majątku',
      'Wykluczenie narodów spoza Izraela z obietnicy Abrahama',
      'Podział wspólnoty na osobne stoły dla różnych warstw społecznych',
      '„Bóg nie jest stronniczy” oraz „nie ma Żyda ani Greka... wszyscy bowiem wy jesteście jednym w Mesjaszu Jezusie”',
    ],
    c: 3,
    note: 'Dz 10:34 i Ga 3:28 (BCC) potwierdzają, że przed Bogiem nie ma ludzi drugiej kategorii — wszyscy wierzący są jednym w Mesjaszu Jezusie.',
  },
];

// ── PEŁNA LEKCJA TEKSTOWA (DOCX + ARCHIWUM TXT — 12 OBOWIĄZKOWYCH SEKCJI, 45 PKT EGZEGEZY) ──
const lessonDocxText = `Z BIBLIĄ ZA PAN BRAT — DZIEŃ ${DAY_NUM} (${DATE_FORMATTED})
${BOOK} (${BOOK_SUB}): ${READING} — ${TITLE}
Werset pamięciowy: ${MEMORY_VERSE}

ZANIM OTWORZYSZ BIBLIĘ — PODRÓŻ PRZEZ 66 KSIĄG PISMA ŚWIĘTEGO
Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie 66 ksiąg Pisma Świętego — rozdział po rozdziale, dzień po dniu. Dziś jest Dzień ${DAY_NUM} (${DATE_FORMATTED}): drugiego dnia nowego roku otwieramy dwudziesty czwarty rozdział Trzeciej Księgi Mojżeszowej (${READING}, Biblia Christian Culture). Po wczorajszym wielkim kalendarzu świąt z rozdziału 23, Bóg kieruje nasz wzrok na codzienną, nieustanną wierność: najpierw do wnętrza Namiotu Spotkania, gdzie czysta oliwa z oliwek zasila świecznik, a dwanaście placków z kadzidłem spoczywa przed PANEM każdego szabatu (w. 1–9), a zaraz potem w środek obozu Izraela, gdzie wybuch bójki i bluźnierstwo Imieniu PANA stają się lekcją o świętości języka, wartości ludzkiego życia, sprawiedliwej proporcjonalności wyroków i jednym prawie dla przybysza oraz rodowitego mieszkańca (w. 10–23). Wszystko to znajduje swoją żywą pełnię w Jezusie Mesjaszu — naszej Światłości, naszym Chlebie Życia i naszym Sprawiedliwym Panu (J 8:12; J 6:35; Flp 2:9–11; Mt 5:38–44, BCC)!

TEKST PISMA ŚWIĘTEGO — ${READING} (BIBLIA CHRISTIAN CULTURE — BCC)
${bccLev24.verses.map((v) => `${v.number} ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (KPŁ 24:1–23)
• H8081 / H2134 / H3795 — שֶׁמֶן זָךְ כָּתִית (szemen zach katit): czysta, tłoczona oliwa z oliwek — uzyskiwana w moździerzu bez osadu i dymu, przeznaczona do światła w Przybytku (Kpł 24:2).
• H4501 / H5216 — מְנֹרָה / נֵר (menora / ner): czysty złoty świecznik oraz jego lampy płonące przed zasłoną Świadectwa (Kpł 24:2–4).
• H8548 — תָּמִיד (tamid): nieustannie, stale, bez przerwy — słowo powtórzone czterokrotnie w w. 2, 3, 4 i 8 jako znak wierności Boga i ludu.
• H6532 / H5715 — פָּרֹכֶת הָעֵדֻת (parochet ha-edut): zasłona Świadectwa oddzielająca Miejsce Święte od Miejsca Najświętszego z Arką Przymierza (Kpł 24:3).
• H2471 / H5560 — חַלּוֹת / סֹלֶת (challot / solet): dwanaście placków z najczystszej mąki układanych w dwa rzędy po sześć na czystym stole (Kpł 24:5–6).
• H3828 / H234 — לְבֹנָה / אַזְכָּרָה (lewona / azkara): czyste kadzidło składane na chlebach „jako przypomnienie” przed PANEM (Kpł 24:7).
• H1285 / H6944 — בְּרִית עוֹלָם / קֹדֶשׁ קָדָשִׁים (berit olam / kodesz kodaszim): przymierze na wieki oraz najświętsza część należąca do Aarona i jego synów (Kpł 24:8–9).
• H5344 / H8034 — נָקַב / הַשֵּׁם (nakaw / ha-Szem): przeszyć, znieważyć, bluźnić Imieniu — celowe zbezczeszczenie świętego Imienia PANA (Kpł 24:11, 16).
• H7043 — קָלַל (kalal): przeklinać, traktować jako lekkie lub wzgardzone — przeciwieństwo oddawania Bogu czci i chwały (Kpł 24:11, 14–15, 23).
• H1616 / H249 — גֵּר / אֶזְרָח (ger / ezrach): przybysz (cudzoziemiec mieszkający pośród Izraela) oraz rodowity mieszkaniec — zrównani wobec jednego Bożego prawa (Kpł 24:16, 22).
• H4941 — מִשְׁפַּט אֶחָד (miszpat echad): jedno prawo, jeden sprawiedliwy sąd — całkowity zakaz podwójnych standardów w wyrokach (Kpł 24:22).
• H5315 / H3971 — נֶפֶשׁ / מוּם (nefesz / mum): życie ludzkie oraz cielesne okaleczenie — chronione sprawiedliwą odpowiedzialnością przed Bogiem (Kpł 24:17–21).

ANALIZA EGZEGETYCZNA & FORMACJA TEOLOGICZNA (5 CZĘŚCI, 45 PUNKTÓW)

CZĘŚĆ I. CZYSTA TŁOCZONA OLIWA I NIEUSTANNE ŚWIATŁO ŚWIECZNIKA (KPŁ 24:1–4)
1. Kpł 24:1–2: „Rozkaż synom Izraela, aby przynieśli ci czystej oliwy z oliwek, tłoczonej, do światła, aby lampę wznoszono nieustannie” — światło w Namiocie Spotkania nie jest prywatnym hobby kapłanów; cały Izrael przynosi najczystszą oliwę, uczestnicząc wspólnie w służbie światła!
2. Kpł 24:2: Hebrajskie określenie katit (H3795, „tłoczonej”) oznaczało pierwszą, najczystszą oliwę wyciskaną delikatnie w moździerzu bez miażdżenia pestek w prasie — dawała jasny płomień bez dymu i sadzy. Bóg oczekuje w służbie czystości, a nie resztek.
3. Kpł 24:2–4: Kluczowe słowo tamid (H8548, „nieustannie”) pojawia się w trzech kolejnych wersetach (w. 2, 3, 4)! Wiara biblijna nie polega wyłącznie na zrywach wielkich świąt z rozdziału 23, lecz na nieustannym podtrzymywaniu płomienia każdego dnia i każdej nocy.
4. Kpł 24:3: „Poza zasłoną Świadectwa w Namiocie Spotkania Aaron będzie ją ustawiał od wieczora do rana przed PANEM nieustannie” — gdy zapada ciemność nocy, w domu Bożym światło płonie aż do świtu, świadcząc, że Ten, który strzeże Izraela, nie drzemie ani nie zasypia (por. Ps 121:4).
5. Kpł 24:3: „Jest to ustawa na wieki dla waszych pokoleń” — ciągłość światła miała być przekazywana z pokolenia na pokolenie jako żywe świadectwo wierności przymierza.
6. Kpł 24:4: „Na czystym świeczniku będzie ustawiał lampy przed PANEM nieustannie” — czysty złoty świecznik (menora, Wj 25:31–40) potrzebuje codziennej opieki i uzupełniania oliwy. Także nasze serce potrzebuje codziennego przyjścia przed oblicze PANA, by światło nie przygasło.
7. Kpł 24:1–4: Zwróć uwagę na kolejność: Bóg nie potrzebuje lampy, by widzieć w ciemności — to człowiek potrzebuje światła w miejscu spotkania z Bogiem, by widzieć drogę czystości i prawdy (por. Ps 119:105).
8. Kpł 24:1–4: W życiu codziennym „tłoczona oliwa” rodzi się często pod naciskiem prób i wiernego posłuszeństwa — właśnie wtedy w życiu wierzącego płonie najczystsze światło dla otoczenia!
9. Kpł 24:1–4: Kto od rana do wieczora dba o kontakt ze Słowem i modlitwą, niesie w ciemne miejsca świata spokojny, niezawodny blask obecności Boga.

CZĘŚĆ II. DWANAŚCIE PLACKÓW NA CZYSTYM STOLE I PRZYMIERZE NA WIEKI (KPŁ 24:5–9)
10. Kpł 24:5: „Weź najczystszej mąki i upiecz z niej dwanaście placków; każdy placek będzie z dwóch dziesiątych części” — dwanaście pokoleń Izraela było reprezentowanych przez dwanaście równych placków z najczystszej pszennej mąki (solet, H5560). Żadne pokolenie, nawet najmniejsze, nie było pominięte na stole PANA!
11. Kpł 24:5: Dwie dziesiąte efy na każdy placek to podwójna porcja w stosunku do codziennej miary manny (Wj 16:16) — przed Bogiem stół przymierza świadczy o Bożej obfitości i wiernym zaopatrzeniu.
12. Kpł 24:6: „Ułóż je w dwa rzędy, po sześć w rzędzie, na czystym stole przed PANEM” — symetria i porządek na czystym stole wyrażają pokój i godność Bożej obecności (por. 1 Kor 14:40).
13. Kpł 24:7: „Na każdym rzędzie połóż czystego kadzidła; będzie ono przy chlebie jako przypomnienie, ofiara ogniowa dla PANA” — chlebów nie spalano na ołtarzu; to czyste kadzidło spalane jako azkara (H234, „przypomnienie”) wznosiło wonny znak wdzięczności za cały lud przed Bogiem.
14. Kpł 24:8: „Każdego szabatu, każdego szabatu, będzie je układał przed PANEM nieustannie; od synów Izraela jest to przymierze na wieki” — dosłowne podwojenie „każdego szabatu, każdego szabatu” w hebrajskim tekście (odtworzone wiernie w BCC!) podkreśla rytm niezawodnej wierności co siedem dni.
15. Kpł 24:8: Nazwanie chlebów „przymierzem na wieki” (berit olam) pokazuje, że Bóg nigdy nie zapomina o wspólnocie stołu ze swoim ludem.
16. Kpł 24:9: „Będą należały do Aarona i jego synów; będą je jeść w miejscu świętym, gdyż jest to dla niego najświętsza część z ofiar ogniowych PANA, przydział na wieki” — po tygodniu obecności przed PANEM chleby stawały się świętym pokarmem sług Bożych w miejscu świętym (por. 1 Sm 21:4–6; Mt 12:3–4).
17. Kpł 24:5–9: Świecznik i stół chlebów stoją naprzeciw siebie w Miejscu Świętym: światło i chleb, Słowo i wspólnota, objawienie i posilenie zawsze idą w parze w drodze z Bogiem.
18. Kpł 24:5–9: W Nowym Testamencie stół dwunastu chlebów znajduje odpowiednik w Wieczerzy Pańskiej i jedności Kościoła karmiącego się jednym Chlebem (1 Kor 10:16–17; Łk 22:19).

CZĘŚĆ III. BÓJKA W OBOZIE, BLUŹNIERSTWO IMIENIU I SPRAWIEDLIWOŚĆ POD STRAŻĄ (KPŁ 24:10–16, 23)
19. Kpł 24:10: „Wyszedł syn kobiety Izraelitki, a on był synem Egipcjanina, pośród synów Izraela, i pobili się w obozie syn Izraelitki i mężczyzna Izraelita” — Pismo przechodzi nagle z ciszy świątyni na hałas kłótni w obozie, pokazując, że próba wiary rozgrywa się w zwykłych napięciach między ludźmi.
20. Kpł 24:10–11: Informacja o mieszanym pochodzeniu (matka z pokolenia Dana, ojciec Egipcjanin z wielkiego tłumu, który wyszedł z Egiptu, Wj 12:38) nie służy dyskryminacji — wręcz przeciwnie, za chwilę Bóg ogłosi jedno prawo dla przybysza i mieszkańca! Problemem nie było pochodzenie człowieka, lecz jego świadome bluźnierstwo.
21. Kpł 24:11: „Syn kobiety Izraelitki bluźnił Imieniu i przeklął; przyprowadzili go do Mojżesza. Imię jego matki: Szelomit, córka Dibriego, z pokolenia Dana” — użyto dwóch mocnych czasowników: nakaw (H5344 — przeszyć/znieważyć Imię) i kalal (H7043 — przeklinać). Ten, kto w kłótni sięga po Imię Boga, by rzucać klątwy, podnosi rękę na samego Stwórcę.
22. Kpł 24:12: „Osadzili go pod strażą, aby rozstrzygnięto im według rozkazu PANA” — niezwykła lekcja praworządności! Ani świadkowie, ani sam Mojżesz nie dokonują linczu w emocjach; oskarżony trafia pod straż, aż Bóg sam wyda jasny wyrok.
23. Kpł 24:13–14: „Wyprowadź bluźniercę poza obóz; wszyscy, którzy słyszeli, niech położą ręce na jego głowie, a całe zgromadzenie niech go ukamienuje” — położenie rąk przez wszystkich świadków oznaczało uroczyste wzięcie odpowiedzialności za prawdziwość świadectwa przed Bogiem i oczyszczenie obozu z ciężkiego grzechu.
24. Kpł 24:15: „Każdy, kto przeklina swojego Boga, poniesie swój grzech” — wina za grzech języka nie spada na przypadek ani na okoliczności kłótni; każdy człowiek ponosi odpowiedzialność za własne słowa (por. Mt 12:36–37).
25. Kpł 24:16: „Kto bluźni imieniu PANA, bezwzględnie zostanie uśmiercony... Tak przybysz, jak rodowity mieszkaniec, gdy bluźni Imieniu, zostanie uśmiercony” — świętość Imienia YHWH stoi ponad podziałami etnicznymi; zarówno mieszkaniec, jak przybysz podlegają temu samemu standardowi czci.
26. Kpł 24:23: „Synowie Izraela uczynili tak, jak PAN rozkazał Mojżeszowi” — surowość teokratycznego obozu Izraela w epoce Synaju uczy dzisiejszy Kościół nie samosądów (których Nowy Testament zabrania!), lecz głębokiej bojaźni przed lekkim traktowaniem Imienia Bożego i przed plugawieniem języka (Wj 20:7; Jk 3:9–10).
27. Kpł 24:10–16, 23: To, jak mówimy o Bogu w chwilach złości, kryzysu i konfliktu, odsłania prawdziwy stan naszego serca lepiej niż najpiękniejsze pieśni w sobotę.

CZĘŚĆ IV. ŚWIĘTOŚĆ ŻYCIA, PROPORCJONALNOŚĆ I JEDNO PRAWO DLA PRZYBYSZA (KPŁ 24:17–22)
28. Kpł 24:17: „Mężczyzna, który zabije jakąkolwiek osobę ludzką, bezwzględnie zostanie uśmiercony” — zwrot „jakąkolwiek osobę ludzką” (kol-nefesz adam) obejmuje każdego człowieka: wolnego i sługę, bogatego i ubogiego, rodowitego i przybysza, bo każdy nosi obraz Boga (Rdz 9:6).
29. Kpł 24:18: „Kto zabije zwierzę, wynagrodzi je: życie za życie” — Tora ostro odróżnia zbrodnię przeciw życiu ludzkiemu od szkody materialnej na zwierzęciu: za zabicie cudzego zwierzęcia należy się sprawiedliwe odszkodowanie, a nie kara śmierci!
30. Kpł 24:19–20: „złamanie za złamanie, oko za oko, ząb za ząb; jak spowodował okaleczenie człowieka, tak niech mu zostanie spowodowane” — prawo lex talionis było w starożytnym świecie wielką barierą chroniącą przed nieograniczoną zemstą (jak pieśń Lameka w Rdz 4:23–24!). Sąd nie może wymierzyć śmierci za wybite oko ani okaleczyć całego rodu za czyn jednej osoby.
31. Kpł 24:20: Warto podkreślić, że nakaz ten kierowano do publicznych sędziów Izraela (por. Wj 21:22–25; Pwt 19:21), a nie do prywatnych osób szukających odwetu na ulicy!
32. Kpł 24:21: Powtórzenie „Kto zabije zwierzę, wynagrodzi je, a kto zabije człowieka, zostanie uśmiercony” zamyka klamrę (chiazm z w. 17–18), utrwalając w pamięci sędziów nienaruszalną wartość osoby ludzkiej.
33. Kpł 24:22: „Jedno prawo będziecie mieli: tak przybysz, jak rodowity mieszkaniec; gdyż Ja jestem PAN, wasz Bóg” — jedno z najszlachetniejszych zdań starożytnego prawa! W starożytnych kodeksach pogańskich (np. Kodeks Hammurabiego) kary zależały od klasy społecznej; Bóg Izraela wprowadza pełną równość wobec prawa, opartą na Jego własnym charakterze („Ja jestem PAN, wasz Bóg”).
34. Kpł 24:22: Słowo miszpat echad („jedno prawo”) zakazuje stronniczości sądu zarówno na niekorzyść obcego, jak i na rzecz swojego znajomego (por. Kpł 19:15; Pwt 1:17).
35. Kpł 24:17–22: Dla chrześcijanina ten fragment jest fundamentem szacunku dla każdego życia ludzkiego, uczciwej naprawy szkód oraz sprawiedliwego traktowania mniejszości, migrantów i sąsiadów.
36. Kpł 24:1–23: Cały rozdział uczy równowagi: serce zapalone oliwą w obecności Boga przekłada się na czysty język, uczciwość w szkodach i jedno sprawiedliwe serce wobec każdego człowieka!

CZĘŚĆ V. CHRYSTOCENTRYZM — JEZUS ŚWIATŁOŚCIĄ, CHLEBEM ŻYCIA, ŚWIĘTYM IMIENIEM I ŁASKĄ (KPŁ 24 → NT)
37. J 8:12; Mt 5:14–16: Czysty świecznik z Kpł 24:1–4 znajduje żywe wypełnienie w Chrystusie: „Ja jestem światłością świata. Kto idzie za Mną, na pewno nie będzie chodził w ciemności, lecz będzie miał światło życia” (J 8:12, BCC). A dzięki Niemu uczniowie stają się światłem dla świata: „I nie zapalają lampy i nie stawiają jej pod korcem, lecz na świeczniku, i świeci wszystkim w domu. Tak niech świeci wasze światło przed ludźmi, aby widzieli wasze dobre czyny i chwalili waszego Ojca, który jest w niebiosach” (Mt 5:15–16, BCC)!
38. 2 Kor 4:6; Obj 1:12–13, 20: Paweł przypomina, że Bóg „zaświecił w naszych sercach ku oświeceniu poznania chwały Boga w obliczu Mesjasza” (2 Kor 4:6, BCC), a w Apokalipsie zmartwychwstały Chrystus przechadza się pośród „siedmiu złotych świeczników” — siedmiu zgromadzeń Kościoła (Obj 1:12–13, 20, BCC), dbając, by lampa wiary płonęła nieustannie!
39. J 6:35, 51; Mt 12:3–4, 8: Dwanaście chlebów pokładnych na czystym stole (Kpł 24:5–9) wskazuje na Tego, który karmi cały lud Boży: „Ja jestem Chlebem Życia. Kto przychodzi do Mnie, na pewno nie będzie łaknął” oraz „Ja jestem żywym Chlebem, który zstąpił z nieba. Jeśli ktoś spożyje z tego chleba, będzie żył na wieki” (J 6:35, 51, BCC). Sam Jezus przypomniał też Dawida jedzącego chleby pokładne, ogłaszając: „Bo Syn Człowieka jest Panem szabatu” (Mt 12:3–4, 8, BCC)!
40. 1 Kor 10:16–17; Łk 22:19: Przy stole Nowego Przymierza dwanaście placków znajduje jedność w jednym Chlebie — ciele Chrystusa łamanym za nas: „Ponieważ jeden chleb, my liczni jesteśmy jednym ciałem, wszyscy bowiem bierzemy udział w jednym chlebie” (1 Kor 10:17, BCC; Łk 22:19)!
41. Mt 6:9; Flp 2:9–11: Świętość Imienia z Kpł 24:11–16 staje się pierwszym wołaniem serca chrześcijanina: „Ojcze nasz, który jesteś w niebiosach, niech się święci Twoje imię” (Mt 6:9, BCC). A sam Jezus za swoje poniżenie aż do krzyża otrzymał od Ojca „imię ponad wszelkie imię, aby na imię Jezusa zgięło się każde kolano... i każdy język wyznał, że Jezus Mesjasz jest Panem, ku chwale Boga Ojca” (Flp 2:9–11, BCC)!
42. Jk 3:9–10; Mt 12:36–37: Apostoł Jakub piętnuje sprzeczność języka: „Nim błogosławimy Pana i Ojca i nim przeklinamy ludzi stworzonych na podobieństwo Boga. Z tych samych ust wychodzi błogosławieństwo i przekleństwo. Nie powinno tak być, bracia moi” (Jk 3:9–10, BCC) — w Chrystusie nasze usta są oczyszczone do błogosławieństwa!
43. Ga 3:13; 2 Kor 5:21: Jak bluźniercę wyprowadzono „poza obóz” (Kpł 24:14), tak niewinny Jezus został wyprowadzony poza bramę Jerozolimy i fałszywie oskarżony o bluźnierstwo, aby wziąć na Siebie przekleństwo grzechu za nas: „Mesjasz wykupił nas z przekleństwa Prawa, stawszy się za nas przekleństwem” (Ga 3:13, BCC; Hbr 13:12)!
44. Mt 5:38–44; Rz 12:17–21: W odniesieniu do „oko za oko i ząb za ząb” (Kpł 24:20) Pan Jezus wzywa uczniów Królestwa do rezygnacji z osobistego odwetu: „Słyszeliście, że powiedziano: »Oko za oko i ząb za ząb«. A Ja wam mówię: nie sprzeciwiajcie się złemu... miłujcie swoich nieprzyjaciół” (Mt 5:38–39, 44, BCC), a apostoł Paweł dopełnia: „Nie mścijcie się sami, umiłowani, lecz dajcie miejsce gniewowi... Nie daj się zwyciężyć złu, lecz dobrem zwyciężaj zło” (Rz 12:19, 21, BCC)!
45. Dz 10:34–35; Ga 3:28: Obietnica jednego prawa dla przybysza i mieszkańca (Kpł 24:22) rozkwita w Ewangelii dla wszystkich narodów: „Naprawdę pojmuję, że Bóg nie jest stronniczy” (Dz 10:34, BCC) oraz „nie ma Żyda ani Greka... wszyscy bowiem wy jesteście jednym w Mesjaszu Jezusie” (Ga 3:28, BCC)!

JEZUS W CENTRUM — 6 WGLĄDÓW CHRYSTOCENTRYCZNYCH
1. Jezus Chrystus — Światłość Świata i Pan Siedmiu Świeczników (Kpł 24:1–4; J 8:12; Obj 1:12–13, BCC): „Ja jestem światłością świata. Kto idzie za Mną, na pewno nie będzie chodził w ciemności, lecz będzie miał światło życia.”
2. Jezus Chrystus — Żywy Chleb Zstępujący z Nieba (Kpł 24:5–9; J 6:35, 51, BCC): „Ja jestem Chlebem Życia. Kto przychodzi do Mnie, na pewno nie będzie łaknął, a kto pokłada ufność we Mnie, nigdy nie będzie pragnął.”
3. Jezus Chrystus — Imię Ponad Wszelkie Imię (Kpł 24:11–16; Flp 2:9–11; Mt 6:9, BCC): „Dlatego też Bóg Go nadzwyczaj wywyższył i darował Mu imię ponad wszelkie imię, aby na imię Jezusa zgięło się każde kolano.”
4. Jezus Chrystus — Wyprowadzony Poza Obóz, By Wykupić Nas z Przekleństwa (Kpł 24:14; Ga 3:13, BCC): „Mesjasz wykupił nas z przekleństwa Prawa, stawszy się za nas przekleństwem.”
5. Jezus Chrystus — Ten, Który Zwycięża Odwet Mocą Przebaczenia (Kpł 24:19–20; Mt 5:38–44; Rz 12:21, BCC): „Nie daj się zwyciężyć złu, lecz dobrem zwyciężaj zło.”
6. Jezus Chrystus — Jedno Prawo Łaski Dla Przybysza i Rodowitego (Kpł 24:22; Ga 3:28; Dz 10:34, BCC): „Naprawdę pojmuję, że Bóg nie jest stronniczy” — „wszyscy bowiem wy jesteście jednym w Mesjaszu Jezusie.”

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 24:1–4 → Wj 27:20–21; J 8:12; Mt 5:14–16 (Czysta oliwa i nieustanne światło): Dlaczego światło świecznika miało płonąć od wieczora do rana nieustannie i jak świecimy dzisiaj jako uczniowie Jezusa?
• Kpł 24:3–4 → 2 Kor 4:6; Obj 1:12–13, 20 (Złote świeczniki pośród zgromadzeń): W jaki sposób Chrystus przechadza się pośród swoich zgromadzeń, podtrzymując płomień wiary?
• Kpł 24:5–9 → Wj 25:30; J 6:35, 48–51 (Dwanaście placków na czystym stole): Co symbolizowało dwanaście placków i dlaczego Jezus nazywa siebie żywym Chlebem z nieba?
• Kpł 24:8–9 → 1 Sm 21:4–6; Mt 12:3–8 (Chleby pokładne i Pan szabatu): Jak Jezus obronił uczniów przez odwołanie do chlebów pokładnych w domu Bożym?
• Kpł 24:7–9 → 1 Kor 10:16–17; Łk 22:19 (Przypomnienie i jeden chleb wspólnoty): Jak Wieczerza Pańska jednoczy wielu wierzących wokół jednego Chleba?
• Kpł 24:10–12 → Pwt 17:8–12 (Osadzenie pod strażą w oczekiwaniu na sąd Boży): Dlaczego Mojżesz nie pozwolił na samosąd po wybuchu bójki i bluźnierstwa?
• Kpł 24:11–16 → Wj 20:7; Mt 6:9; Flp 2:9–11 (Świętość Imienia PANA): Co znaczy uświęcać Imię Boga w codziennej mowie i wyznawaniu Jezusa jako Pana?
• Kpł 24:15–16 → Mt 12:36–37; Jk 3:9–10 (Odpowiedzialność za słowa i przeklinanie): Dlaczego z tych samych ust nie może płynąć jednocześnie błogosławieństwo Boga i przekleństwo ludzi?
• Kpł 24:14 → Ga 3:13; Hbr 13:12–13 (Wyprowadzenie poza obóz): Jak niewinny Mesjasz przyjął na siebie nasz wyrok poza bramą Jerozolimy?
• Kpł 24:17–18, 21 → Rdz 9:5–6; Wj 21:12–36 (Wartość życia ludzkiego a szkoda materialna): Dlaczego życie człowieka jest nieskończenie cenniejsze od własności i wymaga najwyższej ochrony?
• Kpł 24:19–20 → Mt 5:38–44; Rz 12:17–21 (Proporcjonalność w sądzie a wyrzeczenie się zemsty): Czym różni się sprawiedliwa miara sądu od prywatnej zemsty i jak Chrystus uczy nas zwyciężać zło dobrem?
• Kpł 24:22 → Kpł 19:33–34; Dz 10:34–35; Ga 3:28 (Jedno prawo dla przybysza i mieszkańca): Jak Bóg łamie wszelką stronniczość i uprzedzenia wobec cudzoziemców?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Moja wiara nie może gasnąć po świętach: potrzebuję codziennej „czystej oliwy” Słowa i modlitwy, by światło Chrystusa płonęło we mnie nieustannie (Kpł 24:2–4; J 8:12).
• 2. Bóg pamięta o całym Swoim ludzie: jak dwanaście placków w dwóch rzędach na czystym stole, tak każde pokolenie i każda osoba jest ważna przed Jego obliczem (Kpł 24:5–8).
• 3. Karmię duszę żywym Chlebem z nieba: Jezus Chrystus jest jedynym pokarmem, który naprawdę syci serce i daje życie wieczne (J 6:35, 51).
• 4. Moje słowa w gniewie sprawdzają moją cześć dla Boga: nie rzucam Imienia PANA na wiatr w kłótniach, żartach ani złości (Kpł 24:11–16; Wj 20:7; Jk 3:9–10).
• 5. Nie wymierzam samosądu w emocjach: uczę się zatrzymywać gniew i szukać Bożej mądrości oraz sprawiedliwości, zanim wydam wyrok o drugim człowieku (Kpł 24:12).
• 6. Życie każdego człowieka jest święte, a wyrządzone szkody trzeba uczciwie wynagradzać (Kpł 24:17–21).
• 7. Zostawiam zemstę Bogu: w osobistych krzywdach nie oddaję złem za zło, lecz zwyciężam zło dobrem na wzór Jezusa (Kpł 24:20; Mt 5:38–44; Rz 12:19–21).
• 8. Odrzucam podwójne standardy: przed Bogiem „przybysz” i „swój” mają jedno prawo, równą godność i otwarte drzwi do łaski Chrystusa (Kpł 24:22; Ga 3:28).

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Co dzisiaj zasila lampę Twojego serca — czy jest to czysta, tłoczona oliwa codziennego kontaktu z Bogiem, czy tylko dymiący pośpiech i wspomnienie dawnych świąt (Kpł 24:2)?
2. Czy wiesz, że w Jezusie Mesjaszu — żywym Chlebie z nieba — masz zawsze otwarty stół obecności Bożej w każdy szabat i każdy dzień tygodnia (Kpł 24:8; J 6:35)?
3. Jak brzmi Twoje mówienie o Bogu i o ludziach w chwilach napięcia, zmęczenia lub konfliktu — czy z Twoich ust płynie cześć dla Imienia PANA, czy bylejakość (Kpł 24:11; Jk 3:9–10)?
4. Czy potrafisz w sporze „zatrzymać sprawę przed Bogiem” jak Mojżesz (Kpł 24:12), zamiast reagować wybuchem i pochopnym osądem?
5. Czy istnieje w Twoim życiu jakaś materialna lub słowna krzywda, którą powinieneś uczciwie wynagrodzić bliźniemu (Kpł 24:18–21)?
6. Czy trzymasz w sercu chęć odwetu „oko za oko” za czyjeś raniące słowo, czy jesteś gotów oddać sąd Bogu i odpowiedzieć dobrem (Mt 5:38–44; Rz 12:19–21)?
7. Jak traktujesz w pracy, sąsiedztwie i kościele osoby obce, inne kulturowo lub nowo przybyłe — czy stosujesz wobec nich to samo sprawiedliwe i życzliwe prawo co wobec „swoich” (Kpł 24:22)?
8. W jaki konkretny sposób Twoje światło może dziś poświecić w domu lub wspólnocie tak, aby inni chwalili Ojca w niebiosach (Mt 5:16)?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 24:1–23 BCC)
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
Dwudziesty czwarty rozdział Trzeciej Księgi Mojżeszowej stawia nas między złotym blaskiem świecznika w Miejscu Świętym a sprawiedliwością mowy i czynów na placu codziennego obozu. Ten sam Bóg, który pragnie nieustannego światła czystej oliwy i dwunastu chlebów przymierza przed Sobą, strzeże świętości Swojego Imienia, broni wartości życia ludzkiego oraz ustanawia jedno, równe prawo dla przybysza i rodowitego mieszkańca.

Podejmij dziś osobistą decyzję, by karmić swoją duszę Chlebem Życia, płonąć światłem Chrystusa, szanować świętość Imienia PANA oraz traktować każdego człowieka Bożą sprawiedliwością i łaską!

MOJA DECYZJA:
„PANIE, mój Boże Światłości i Sprawiedliwości! Przyjmuję Jezusa Mesjasza jako moją Światłość i Chleb Życia. Postanawiam nieść każdego dnia czystą oliwę modlitwy i Słowa, strzec moich ust przed lekceważeniem Twojego świętego Imienia, porzucić osobisty odwet i stosować jedną, sprawiedliwą miarę szacunku wobec bliskiego i przybysza!”

MODLITWA NA 2 STYCZNIA 2027 R.
Święty PANIE, Boże nasz i Ojcze w Jezusie Mesjaszu! Dziękujemy Ci za dwudziesty czwarty rozdział Trzeciej Księgi Mojżeszowej, który prowadzi nas z blasku Namiotu Spotkania w sam środek naszej codziennej mowy i relacji.
Przepraszamy Cię za chwile, gdy światło naszej wiary przygasało, gdy używaliśmy Twojego Imienia bez należnej czci lub gdy ocenialiśmy obcych inną miarą niż samych siebie.
Panie Jezu Mesjaszu, Światłości świata, Chlebie Życia i Imię ponad wszelkie imię! Napełniaj nas czystą oliwą Ducha Świętego, oczyszczaj nasze usta do błogosławieństwa i ucz nas zwyciężać każde zło Twoim dobrem. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj uważnie wszystkie dwadzieścia trzy wersety Kpł 24:1–23 w przekładzie Biblia Christian Culture i zapamiętaj werset Kpł 24:22: „Jedno prawo będziecie mieli: tak przybysz, jak rodowity mieszkaniec; gdyż Ja jestem PAN, wasz Bóg.”
[ ] 2. Przeczytaj J 8:12, J 6:35, 48–51 oraz Mt 5:14–16 (BCC), odkrywając Jezusa jako Światłość świata i Chleb Życia.
[ ] 3. Przeczytaj Mt 5:38–44, Mt 6:9, Flp 2:9–11, Rz 12:17–21 oraz Jk 3:9–10 (BCC), oddając Bogu swój język i prawo do osądu.
[ ] 4. Zadbaj dziś o nieprzerwany kwadrans ciszy ze Słowem Bożym i modlitwą — daj swojemu sercu „czystą oliwę” na ten sobotni dzień.
[ ] 5. Zrób dzisiaj „post od lekkomyślnych słów” — świadomie unikaj narzekania, przeklinania i pustego wypowiadania Imienia Boga, błogosławiąc ludzi wokół.
[ ] 6. Okaż dziś konkretną życzliwość lub wsparcie osobie będącej „przybyszem” lub na uboczu w Twoim otoczeniu (Kpł 24:22; Ga 3:28).
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 24 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.

JUTRO — 3 STYCZNIA 2027 R.
DZIEŃ ${NEXT_DAY} — ROK SZABATOWY, ROK JUBILEUSZOWY I PRAWO ODKUPICIELA (KPŁ 25:1–55)
Jutro otworzymy dwudziesty piąty rozdział Trzeciej Księgi Mojżeszowej, w którym Bóg ogłasza odpoczynek ziemi w Roku Szabatowym oraz wielką trąbę wolności Roku Jubileuszowego — powrót dziedzictwa, umorzenie długów i obraz Jezusa Mesjasza jako naszego Odkupiciela (Kpł 25:1–55; Łk 4:18–19; Hbr 2:14–15, BCC).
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

// ── GRAFIKA DNIA 94 ──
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

// ── BUDOWANIE STRONY HTML LEKCJI DNIA 94 (STANDARD DNIA 1 + BCC + 12 SEKCJI + 45 PKT) ──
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
  <meta property="og:image" content="https://polskieradio.cc/${IMG_REL_PATH}?v=20270102" />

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
          src="/${IMG_REL_PATH}?v=20270102"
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
              Dzień ${DAY_NUM} z 2009 • Trzecia Księga Mojżeszowa (Księga Kapłańska), rozdział 24 z 27 • Przekład: Biblia Christian Culture (BCC). Zanim zaczniesz analizę, przeczytaj w całości dwadzieścia trzy wersety o czystej oliwie świecznika, dwunastu chlebach pokładnych, świętości Imienia PANA oraz jednym sprawiedliwym prawie dla przybysza i mieszkańca (Kpł 24:1–23).
            </p>
          </div>
          <div class="flex flex-wrap gap-2 shrink-0">
            <a href="/biblia-christian-culture/3-mojzeszowa/24/tekst/" class="px-4 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] text-white text-xs font-bold transition min-h-[44px] inline-flex items-center gap-2">
              <span>Czytaj Kpł 24 (BCC)</span>
              <i class="fa-solid fa-arrow-up-right-from-square"></i>
            </a>
            <a href="/mojabiblia?book=LEV&chapter=24" class="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 text-xs font-semibold transition min-h-[44px] inline-flex items-center gap-2">
              <i class="fa-solid fa-language"></i>
              <span>Porównaj w MojaBiblia</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- TEKST PISMA ŚWIĘTEGO (BCC 23/23) -->
    <section class="kc-card" id="tekst-pisma">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-brand-line">
        <div>
          <h2 class="text-xl sm:text-2xl font-display font-bold text-white">TEKST PISMA ŚWIĘTEGO</h2>
          <p class="text-xs text-amber-300/90 font-semibold">Biblia Christian Culture (BCC) • ${READING} (23/23 wersetów)</p>
        </div>
        <a href="/biblia-christian-culture/3-mojzeszowa/24/tekst/" class="text-xs text-amber-400 hover:text-amber-300 font-serif flex items-center gap-1.5 transition min-h-[44px]">
          <span>Otwórz pełny rozdział BCC</span>
          <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
        </a>
      </div>

      <div class="kc-prose-reading space-y-5">
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Czysta oliwa i lampy przed PANEM (1–4)</h3>
${renderPericopeVerses(1, 4)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Dwanaście placków na czystym stole (5–9)</h3>
${renderPericopeVerses(5, 9)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Syn Izraelitki, który bluźnił Imieniu (10–14)</h3>
${renderPericopeVerses(10, 14)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Jedno prawo dla przybysza i rodowitego mieszkańca (15–23)</h3>
${renderPericopeVerses(15, 23)}
        </div>
      </div>

      <div class="mt-6 pt-4 border-t border-brand-line text-xs text-zinc-400">
        <h3 class="font-bold text-amber-300 mb-2">Klucze Językowe &amp; Kody Stronga (${READING})</h3>
        <p class="mb-3">Poniższe terminy hebrajskie tworzą osnowę teologiczną 24. rozdziału Księgi Kapłańskiej:</p>
        <div class="flex flex-wrap gap-1">
          <span class="strong-chip"><span class="strong-id">H8081 / H3795</span> <span class="strong-orig">שֶׁמֶן זָךְ כָּתִית (szemen zach katit)</span> — czysta, tłoczona oliwa z oliwek do światła (w. 2)</span>
          <span class="strong-chip"><span class="strong-id">H4501 / H5216</span> <span class="strong-orig">מְנֹרָה / נֵר (menora / ner)</span> — czysty świecznik i jego lampy przed PANEM (w. 2–4)</span>
          <span class="strong-chip"><span class="strong-id">H8548</span> <span class="strong-orig">תָּמִיד (tamid)</span> — nieustannie, bez przerwy od wieczora do rana i co szabat (w. 2–4, 8)</span>
          <span class="strong-chip"><span class="strong-id">H6532 / H5715</span> <span class="strong-orig">פָּרֹכֶת הָעֵדֻת (parochet ha-edut)</span> — zasłona Świadectwa w Namiocie Spotkania (w. 3)</span>
          <span class="strong-chip"><span class="strong-id">H2471 / H5560</span> <span class="strong-orig">חַלּוֹת / סֹלֶת (challot / solet)</span> — dwanaście placków z najczystszej mąki (w. 5–6)</span>
          <span class="strong-chip"><span class="strong-id">H3828 / H234</span> <span class="strong-orig">לְבֹנָה / אַזְכָּרָה (lewona / azkara)</span> — czyste kadzidło jako przypomnienie przy chlebie (w. 7)</span>
          <span class="strong-chip"><span class="strong-id">H1285 / H6944</span> <span class="strong-orig">בְּרִית עוֹלָם (berit olam)</span> — przymierze na wieki, najświętsza część kapłańska (w. 8–9)</span>
          <span class="strong-chip"><span class="strong-id">H5344 / H8034</span> <span class="strong-orig">נָקַב / הַשֵּׁם (nakaw / ha-Szem)</span> — bluźnić / znieważać święte Imię PANA (w. 11, 16)</span>
          <span class="strong-chip"><span class="strong-id">H7043</span> <span class="strong-orig">קָלַל (kalal)</span> — przeklinać, lekceważyć świętość Boga (w. 11, 14–15, 23)</span>
          <span class="strong-chip"><span class="strong-id">H1616 / H249</span> <span class="strong-orig">גֵּר / אֶזְרָח (ger / ezrach)</span> — przybysz oraz rodowity mieszkaniec pod jednym prawem (w. 16, 22)</span>
          <span class="strong-chip"><span class="strong-id">H4941</span> <span class="strong-orig">מִשְׁפַּט אֶחָד (miszpat echad)</span> — jedno prawo, sprawiedliwość bez stronniczości (w. 22)</span>
          <span class="strong-chip"><span class="strong-id">H5315 / H3971</span> <span class="strong-orig">נֶפֶשׁ / מוּם (nefesz / mum)</span> — życie ludzkie oraz okaleczenie chronione prawem proporcjonalności (w. 17–21)</span>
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
          CZYSTA TŁOCZONA OLIWA I NIEUSTANNE ŚWIATŁO ŚWIECZNIKA (KPŁ 24:1–4)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>1. Kpł 24:1–2:</strong> „Rozkaż synom Izraela, aby przynieśli ci czystej oliwy z oliwek, tłoczonej, do światła, aby lampę wznoszono nieustannie” — cały lud Izraela uczestniczył w utrzymaniu światła przed PANEM; służba w Miejscu Świętym nie była odizolowana od daru serc całej wspólnoty.</p>
          <p><strong>2. Kpł 24:2:</strong> Słowo <em>katit</em> (H3795, „tłoczonej”) wskazywało na najczystszą oliwę wyciskaną w moździerzu przed zwykłym tłoczeniem — spalała się jasnym płomieniem bez dymu i sadzy. Bóg godzien jest najwyższej czystości naszego oddania.</p>
          <p><strong>3. Kpł 24:2–4:</strong> Przysłówek <em>tamid</em> (H8548, „nieustannie”) pada aż trzykrotnie w tych trzech wersetach! Po wielkich świętach z rozdziału 23 Pan uczy codziennej wierności bez przerw.</p>
          <p><strong>4. Kpł 24:3:</strong> „Poza zasłoną Świadectwa w Namiocie Spotkania Aaron będzie ją ustawiał od wieczora do rana przed PANEM nieustannie” — gdy noc otacza obóz, w domu Bożym płonie światło aż do świtu (por. Ps 121:4).</p>
          <p><strong>5. Kpł 24:3:</strong> „Jest to ustawa na wieki dla waszych pokoleń” — płomień miał być podtrzymywany z pokolenia na pokolenie jako znak żywego przymierza.</p>
          <p><strong>6. Kpł 24:4:</strong> „Na czystym świeczniku będzie ustawiał lampy przed PANEM nieustannie” — szczerozłota menora potrzebowała codziennego oczyszczania i świeżej oliwy. Tak samo nasze serce potrzebuje codziennego powrotu do Słowa i modlitwy.</p>
          <p><strong>7. Kpł 24:1–4:</strong> To nie Bóg potrzebuje lampy, by widzieć — to człowiek w miejscu spotkania z Bogiem potrzebuje światła, by widzieć drogę prawdy i czystości (Ps 119:105).</p>
          <p><strong>8. Kpł 24:1–4:</strong> Tak jak oliwa staje się czysta przez tłoczenie, tak w wierzącym próby znoszone w zaufaniu Bogu wydobywają najczystsze światło świadectwa.</p>
          <p><strong>9. Kpł 24:1–4:</strong> Codzienna wierność w małych rzeczach buduje jasność domu bardziej niż chwilowe emocje od święta.</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
          DWANAŚCIE PLACKÓW NA CZYSTYM STOLE I PRZYMIERZE NA WIEKI (KPŁ 24:5–9)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>10. Kpł 24:5:</strong> „Weź najczystszej mąki i upiecz z niej dwanaście placków; każdy placek będzie z dwóch dziesiątych części” — dwanaście placków z najczystszej mąki (<em>solet</em>, H5560) reprezentowało wszystkie dwanaście pokoleń Izraela przed Bogiem bez pominięcia żadnego.</p>
          <p><strong>11. Kpł 24:5:</strong> Dwie dziesiąte efy na każdy placek to podwójna miara w porównaniu z codziennym omerem manny (Wj 16:16) — stół PANA ogłasza Bożą hojność i zaopatrzenie.</p>
          <p><strong>12. Kpł 24:6:</strong> „Ułóż je w dwa rzędy, po sześć w rzędzie, na czystym stole przed PANEM” — harmonia dwóch równych rzędów wyraża ład, pokój i cześć w obecności Króla.</p>
          <p><strong>13. Kpł 24:7:</strong> „Na każdym rzędzie połóż czystego kadzidła; będzie ono przy chlebie jako przypomnienie, ofiara ogniowa dla PANA” — czyste kadzidło spalano jako <em>azkara</em> (H234, „przypomnienie”), unosząc dziękczynną woń za cały lud.</p>
          <p><strong>14. Kpł 24:8:</strong> „Każdego szabatu, każdego szabatu, będzie je układał przed PANEM nieustannie; od synów Izraela jest to przymierze na wieki” — podwojony zwrot „każdego szabatu, każdego szabatu” (wiernie oddany w BCC) podkreśla niezawodny rytm odnowy przymierza co siódmy dzień.</p>
          <p><strong>15. Kpł 24:8:</strong> Określenie „przymierze na wieki” (<em>berit olam</em>) przypomina, że Bóg nigdy nie zapomina o swoim ludzie i zaprasza go do stołu bliskości.</p>
          <p><strong>16. Kpł 24:9:</strong> „Będą należały do Aarona i jego synów; będą je jeść w miejscu świętym, gdyż jest to dla niego najświętsza część z ofiar ogniowych PANA, przydział na wieki” — po tygodniu przed Bogiem chleby karmiły sługi ołtarza w miejscu świętym (por. 1 Sm 21:4–6; Mt 12:3–4).</p>
          <p><strong>17. Kpł 24:5–9:</strong> Świecznik i stół chlebów stoją naprzeciw siebie w Miejscu Świętym: Boże światło i Boży chleb zawsze idą razem, karmiąc i oświecając lud przymierza.</p>
          <p><strong>18. Kpł 24:5–9:</strong> W Nowym Przymierzu te dwanaście placków znajduje spełnienie przy stole Wieczerzy Pańskiej i jedności jednego Chleba w Kościele (1 Kor 10:16–17; Łk 22:19).</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
          BÓJKA W OBOZIE, BLUŹNIERSTWO IMIENIU I SPRAWIEDLIWOŚĆ POD STRAŻĄ (KPŁ 24:10–16, 23)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>19. Kpł 24:10:</strong> „Wyszedł syn kobiety Izraelitki, a on był synem Egipcjanina, pośród synów Izraela, i pobili się w obozie syn Izraelitki i mężczyzna Izraelita” — z cichego wnętrza Przybytku przechodzimy nagle na plac sporu w obozie, gdzie wiara jest sprawdzana pośród ludzkich napięć.</p>
          <p><strong>20. Kpł 24:10–11:</strong> Wskazanie na mieszane pochodzenie (matka Szelomit z pokolenia Dana, ojciec Egipcjanin) nie piętnuje pochodzenia — w. 22 ogłosi wręcz równość przybysza i mieszkańca! Winą była pogarda dla Boga w bójce.</p>
          <p><strong>21. Kpł 24:11:</strong> „Syn kobiety Izraelitki bluźnił Imieniu i przeklął; przyprowadzili go do Mojżesza” — zestawienie słów <em>nakaw</em> (H5344 — znieważyć, przeszyć Imię) i <em>kalal</em> (H7043 — przeklinać) ukazuje ciężar znieważenia świętego Imienia PANA w gniewie.</p>
          <p><strong>22. Kpł 24:12:</strong> „Osadzili go pod strażą, aby rozstrzygnięto im według rozkazu PANA” — wzór powstrzymania samosądu! Nawet przy tak ciężkim czynie Mojżesz nie działa w pośpiechu emocji, lecz czeka na Boże rozstrzygnięcie.</p>
          <p><strong>23. Kpł 24:13–14:</strong> „Wyprowadź bluźniercę poza obóz; wszyscy, którzy słyszeli, niech położą ręce na jego głowie, a całe zgromadzenie niech go ukamienuje” — położenie rąk przez świadków zobowiązywało ich do pełnej prawdy przed Bogiem i oczyszczenia wspólnoty.</p>
          <p><strong>24. Kpł 24:15:</strong> „Każdy, kto przeklina swojego Boga, poniesie swój grzech” — okoliczności bójki ani zdenerwowanie nie zwalniają nikogo z osobistej odpowiedzialności za wypowiedziane słowa (por. Mt 12:36–37).</p>
          <p><strong>25. Kpł 24:16:</strong> „Kto bluźni imieniu PANA, bezwzględnie zostanie uśmiercony... Tak przybysz, jak rodowity mieszkaniec, gdy bluźni Imieniu, zostanie uśmiercony” — cześć dla Imienia Stwórcy obowiązuje wszystkich bez wyjątku i bez przywilejów.</p>
          <p><strong>26. Kpł 24:23:</strong> „Synowie Izraela uczynili tak, jak PAN rozkazał Mojżeszowi” — choć starotestamentowa kara teokratycznego obozu nie należy do praktyki Kościoła Nowego Przymierza, powaga trzeciego przykazania i czystości języka pozostaje nienaruszona (Wj 20:7; Jk 3:9–10).</p>
          <p><strong>27. Kpł 24:10–16, 23:</strong> Nasz język w sytuacji konfliktu pokazuje, czy naprawdę czcimy Imię PANA w głębi serca.</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
          ŚWIĘTOŚĆ ŻYCIA, PROPORCJONALNOŚĆ I JEDNO PRAWO DLA PRZYBYSZA (KPŁ 24:17–22)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>28. Kpł 24:17:</strong> „Mężczyzna, który zabije jakąkolwiek osobę ludzką, bezwzględnie zostanie uśmiercony” — wyrażenie „jakąkolwiek osobę ludzką” (<em>kol-nefesz adam</em>) chroni życie każdego człowieka niezależnie od statusu, gdyż każdy nosi Boży obraz (Rdz 9:6).</p>
          <p><strong>29. Kpł 24:18:</strong> „Kto zabije zwierzę, wynagrodzi je: życie za życie” — Tora wyraźnie rozdziela bezcenną wartość osoby ludzkiej od własności materialnej: za zwierzę należy się sprawiedliwe zadośćuczynienie, nie śmierć człowieka.</p>
          <p><strong>30. Kpł 24:19–20:</strong> „złamanie za złamanie, oko za oko, ząb za ząb; jak spowodował okaleczenie człowieka, tak niech mu zostanie spowodowane” — w starożytności zasada <em>lex talionis</em> ograniczała krwawą zemstę! Nie wolno było zabijać za złamanie ani mścić się nad całym rodem.</p>
          <p><strong>31. Kpł 24:20:</strong> Ten przepis stanowił normę dla sądów publicznych w Izraelu (Wj 21:22–25; Pwt 19:21), nigdy zaś zachętę do prywatnego samosądu.</p>
          <p><strong>32. Kpł 24:21:</strong> Powtórzenie rozróżnienia między szkodą na zwierzęciu a zabójstwem człowieka tworzy wyrazistą klamrę (w. 17–18 i 21), utrwalając najwyższą rangę ludzkiego życia.</p>
          <p><strong>33. Kpł 24:22:</strong> „Jedno prawo będziecie mieli: tak przybysz, jak rodowity mieszkaniec; gdyż Ja jestem PAN, wasz Bóg” — jedno z najbardziej przełomowych praw starożytności! W przeciwieństwie do pogańskich kodeksów klasowych Bóg wyklucza przywileje i dyskryminację przed sądem.</p>
          <p><strong>34. Kpł 24:22:</strong> Zasada „jednego prawa” (<em>miszpat echad</em>, H4941) wynika wprost ze świętości samego Boga: „gdyż Ja jestem PAN, wasz Bóg” (por. Kpł 19:15; Pwt 1:17).</p>
          <p><strong>35. Kpł 24:17–22:</strong> Dla ucznia Chrystusa to wezwanie do obrony każdego życia, uczciwego naprawiania szkód i traktowania cudzoziemca lub słabszego z pełną sprawiedliwością.</p>
          <p><strong>36. Kpł 24:1–23:</strong> Prawdziwa duchowość łączy żar modlitwy przy świeczniku z czystością języka i równą miarą wobec bliźniego.</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
          CHRYSTOCENTRYZM — JEZUS ŚWIATŁOŚCIĄ, CHLEBEM ŻYCIA, ŚWIĘTYM IMIENIEM I ŁASKĄ (KPŁ 24 → NT)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>37. J 8:12; Mt 5:14–16:</strong> Świecznik z czystą oliwą (Kpł 24:1–4) wskazuje na Jezusa: „Ja jestem światłością świata. Kto idzie za Mną, na pewno nie będzie chodził w ciemności, lecz będzie miał światło życia” (J 8:12, BCC), a On czyni nas światłem dla domu i świata (Mt 5:14–16, BCC)!</p>
          <p><strong>38. 2 Kor 4:6; Obj 1:12–13, 20:</strong> Bóg „zaświecił w naszych sercach ku oświeceniu poznania chwały Boga w obliczu Mesjasza” (2 Kor 4:6, BCC), a Chrystus przechadza się pośród „siedmiu złotych świeczników” — swoich zgromadzeń (Obj 1:12–13, 20, BCC)!</p>
          <p><strong>39. J 6:35, 51; Mt 12:3–4, 8:</strong> Dwanaście chlebów pokładnych (Kpł 24:5–9) znajduje pełnię w Jezusie: „Ja jestem Chlebem Życia” i „żywym Chlebem, który zstąpił z nieba” (J 6:35, 51, BCC). On sam przywołał przykład Dawida i chlebów pokładnych jako „Pan szabatu” (Mt 12:3–4, 8, BCC)!</p>
          <p><strong>40. 1 Kor 10:16–17; Łk 22:19:</strong> Przy stole Nowego Przymierza wszyscy wierzący uczestniczą w jednym Chlebie: „Ponieważ jeden chleb, my liczni jesteśmy jednym ciałem” (1 Kor 10:17, BCC; Łk 22:19)!</p>
          <p><strong>41. Mt 6:9; Flp 2:9–11:</strong> Cześć dla Imienia PANA (Kpł 24:11–16) trwa w modlitwie „niech się święci Twoje imię” (Mt 6:9, BCC) oraz w wyznaniu, że Bóg darował Jezusowi „imię ponad wszelkie imię, aby na imię Jezusa zgięło się każde kolano” (Flp 2:9–11, BCC)!</p>
          <p><strong>42. Jk 3:9–10; Mt 12:36–37:</strong> Jakub przypomina, że z tych samych ust nie może płynąć błogosławieństwo Ojca i przekleństwo ludzi stworzonych na Jego podobieństwo (Jk 3:9–10, BCC)!</p>
          <p><strong>43. Ga 3:13; Hbr 13:12:</strong> Bluźniercę wyprowadzono poza obóz (Kpł 24:14), a bezgrzeszny Jezus dobrowolnie wyszedł poza bramę, by ponieść sąd za nasze grzechy: „Mesjasz wykupił nas z przekleństwa Prawa, stawszy się za nas przekleństwem” (Ga 3:13, BCC)!</p>
          <p><strong>44. Mt 5:38–44; Rz 12:17–21:</strong> Ponad literą odwetu „oko za oko” (Kpł 24:20) Pan Jezus wzywa: „nie sprzeciwiajcie się złemu... miłujcie swoich nieprzyjaciół” (Mt 5:39, 44, BCC), a Paweł uczy: „Nie daj się zwyciężyć złu, lecz dobrem zwyciężaj zło” (Rz 12:21, BCC)!</p>
          <p><strong>45. Dz 10:34–35; Ga 3:28:</strong> „Jedno prawo” dla przybysza i mieszkańca (Kpł 24:22) znajduje spełnienie w Ewangelii bez stronniczości: „Bóg nie jest stronniczy” oraz „wszyscy bowiem wy jesteście jednym w Mesjaszu Jezusie” (Dz 10:34; Ga 3:28, BCC)!</p>
        </div>
      </article>
    </section>

    <!-- JEZUS W CENTRUM -->
    <section class="kc-card border-amber-500/25">
      <h2 class="text-2xl font-display font-bold text-amber-300 mb-4">Jezus w centrum — 6 wglądów chrystocentrycznych</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-zinc-200 leading-relaxed">
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">1. Światłość świata i Pan świeczników (Kpł 24:1–4)</strong>
          „Ja jestem światłością świata. Kto idzie za Mną, na pewno nie będzie chodził w ciemności, lecz będzie miał światło życia.” <span class="text-zinc-400">(J 8:12; Obj 1:12–13, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">2. Żywy Chleb zstępujący z nieba (Kpł 24:5–9)</strong>
          „Ja jestem Chlebem Życia. Kto przychodzi do Mnie, na pewno nie będzie łaknął, a kto pokłada ufność we Mnie, nigdy nie będzie pragnął.” <span class="text-zinc-400">(J 6:35, 51, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">3. Imię ponad wszelkie imię (Kpł 24:11–16)</strong>
          „Dlatego też Bóg Go nadzwyczaj wywyższył i darował Mu imię ponad wszelkie imię, aby na imię Jezusa zgięło się każde kolano.” <span class="text-zinc-400">(Flp 2:9–11; Mt 6:9, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">4. Wyprowadzony poza obóz dla naszego wykupu (Kpł 24:14)</strong>
          „Mesjasz wykupił nas z przekleństwa Prawa, stawszy się za nas przekleństwem, ponieważ napisano: Przeklęty każdy, kto wisi na drzewie.” <span class="text-zinc-400">(Ga 3:13, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">5. Zwycięzca odwetu przez łaskę i dobro (Kpł 24:19–20)</strong>
          „Słyszeliście, że powiedziano: »Oko za oko i ząb za ząb«. A Ja wam mówię... miłujcie swoich nieprzyjaciół.” „Nie daj się zwyciężyć złu, lecz dobrem zwyciężaj zło.” <span class="text-zinc-400">(Mt 5:38, 44; Rz 12:21, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">6. Jedno prawo łaski dla wszystkich (Kpł 24:22)</strong>
          „Naprawdę pojmuję, że Bóg nie jest stronniczy... wszyscy bowiem wy jesteście jednym w Mesjaszu Jezusie.” <span class="text-zinc-400">(Dz 10:34; Ga 3:28, BCC)</span>
        </div>
      </div>
    </section>

    <!-- SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE -->
    <section class="kc-card">
      <h2 class="text-2xl font-display font-bold text-white mb-2">Sprawdź w Biblii — studium porównawcze</h2>
      <p class="text-xs text-zinc-400 mb-5">Porównaj wersety z Kpł 24 z tekstami Pisma Świętego Starego i Nowego Testamentu (BCC):</p>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">1. Kpł 24:1–4 → Wj 27:20–21; J 8:12; Mt 5:14–16</strong>
          Dlaczego lampy czystego świecznika miały płonąć nieustannie i jak dzisiaj świeci światło Chrystusa przez Jego uczniów?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">2. Kpł 24:3–4 → 2 Kor 4:6; Obj 1:12–13, 20</strong>
          W jaki sposób Zmartwychwstały Jezus troszczy się o siedem złotych świeczników swoich zgromadzeń?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">3. Kpł 24:5–9 → Wj 25:30; J 6:35, 48–51</strong>
          Dlaczego dwanaście placków pokładnych leżało przed PANEM co szabat i jak wypełnia je Chleb Życia?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">4. Kpł 24:8–9 → 1 Sm 21:4–6; Mt 12:3–8</strong>
          Czego uczy odwołanie Jezusa do historii Dawida i chlebów pokładnych w rozmowie o szabacie?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">5. Kpł 24:7–9 → 1 Kor 10:16–17; Łk 22:19</strong>
          Jak udział w jednym Chlebie przy stole Pańskim buduje jedność wielu członków w jednym ciele?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">6. Kpł 24:10–12 → Pwt 17:8–12</strong>
          Dlaczego osadzenie oskarżonego pod strażą w oczekiwaniu na słowo PANA chroni sprawiedliwość przed samosądem?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">7. Kpł 24:11–16 → Wj 20:7; Mt 6:9; Flp 2:9–11</strong>
          Jak łączyć głęboką cześć dla Imienia Bożego z wyznawaniem, że Jezus Mesjasz jest Panem?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">8. Kpł 24:15–16 → Mt 12:36–37; Jk 3:9–10</strong>
          Dlaczego nasze codzienne słowa podlegają odpowiedzialności przed Bogiem i wymagają czystości serca?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">9. Kpł 24:14 → Ga 3:13; Hbr 13:12–13</strong>
          Co oznacza dla naszego zbawienia to, że Chrystus wycierpiał odrzucenie poza bramą obozu za nas?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">10. Kpł 24:17–18, 21 → Rdz 9:5–6; Wj 21:12–36</strong>
          Dlaczego Pismo Święte stawia ludzkie życie ponad wszelką szkodą majątkową?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">11. Kpł 24:19–20 → Mt 5:38–44; Rz 12:17–21</strong>
          Jak sądowa zasada proporcjonalności ustępuje w życiu ucznia Jezusa zwycięstwu dobra nad złem?
        </div>
        <div class="p-3.5 rounded-xl bg-zinc-900/60 border border-brand-line">
          <strong class="text-amber-300 block mb-1">12. Kpł 24:22 → Kpł 19:33–34; Dz 10:34–35; Ga 3:28</strong>
          W jaki sposób nakaz „jednego prawa” dla przybysza i rodowitego wyklucza wszelką stronniczość w Kościele?
        </div>
      </div>
    </section>

    <!-- PRAWDA NA DZIŚ -->
    <section class="kc-card border-emerald-500/20 bg-emerald-500/5">
      <h2 class="text-2xl font-display font-bold text-emerald-300 mb-4">Prawda na dziś — co zmienia się w moim patrzeniu</h2>
      <ul class="space-y-2.5 text-sm text-zinc-200 font-serif">
        <li>• <strong>1. Płomień mojej wiary ma świecić nieustannie:</strong> Codziennie zasilam serce czystą oliwą modlitwy i Słowa, a nie tylko od święta (Kpł 24:2–4; J 8:12).</li>
        <li>• <strong>2. Nikt nie jest zapomniany przed Bogiem:</strong> Jak dwanaście placków na czystym stole, każdy człowiek przymierza ma swoje miejsce przed PANEM (Kpł 24:5–8).</li>
        <li>• <strong>3. Karmię duszę Chlebem Życia:</strong> Nie szukam nasycenia w iluzjach świata — przychodzę do Jezusa, żywego Chleba z nieba (J 6:35, 51).</li>
        <li>• <strong>4. Strzegę czci Imienia PANA w mowie:</strong> Nawet w stresie i gniewie nie rzucam świętego Imienia lekkomyślnie i nie przeklinam bliźnich (Kpł 24:11–16; Jk 3:9–10).</li>
        <li>• <strong>5. Powstrzymuję samosąd emocji:</strong> Zanim wydam ostry wyrok w sporze, zatrzymuję serce przed Bogiem i szukam prawdy (Kpł 24:12).</li>
        <li>• <strong>6. Cenię każde życie i uczciwie naprawiam szkody:</strong> Każdy człowiek nosi Boży obraz, a wyrządzona strata wymaga rzetelnego zadośćuczynienia (Kpł 24:17–21).</li>
        <li>• <strong>7. Nie żyję prawem odwetu:</strong> Oddaję sprawiedliwy sąd Bogu i odpowiadam na krzywdę dobrem w mocy Chrystusa (Kpł 24:20; Mt 5:38–44; Rz 12:19–21).</li>
        <li>• <strong>8. Traktuję „przybysza” i „swojego” jedną miarą:</strong> Przed PANEM nie ma ludzi drugiej kategorii — wszyscy jesteśmy jednym w Mesjaszu Jezusie (Kpł 24:22; Ga 3:28).</li>
      </ul>
    </section>

    <!-- POMYŚL — PYTANIA DO SERCA -->
    <section class="kc-card">
      <h2 class="text-2xl font-display font-bold text-white mb-4">Pomyśl — 8 pytań osobistych do serca</h2>
      <ol class="space-y-3 text-sm sm:text-base text-zinc-300 font-serif list-decimal pl-5">
        <li>Czy w Twojej codzienności płonie czysta oliwa nieustannej obecności przed Bogiem, czy lampa wiary kopci przez pośpiech i brak modlitwy (Kpł 24:2)?</li>
        <li>Jak często karmisz swoją duszę Jezusem — Chlebem Życia (J 6:35) — w porównaniu z ilością czasu poświęcanego wiadomościom i rozrywce?</li>
        <li>Jak brzmią Twoje słowa, kiedy ktoś wyprowadza Cię z równowagi — czy okazujesz wtedy cześć dla Imienia Bożego i godności rozmówcy (Kpł 24:11; Jk 3:9–10)?</li>
        <li>Czy w trudnej relacji umiesz jak Mojżesz wstrzymać osąd „pod strażą” i zapytać najpierw PANA o prawdę (Kpł 24:12)?</li>
        <li>Czy jest w Twojej przeszłości albo teraźniejszości krzywda materialna lub słowna, którą trzeba uczciwie naprawić i wynagrodzić (Kpł 24:18–21)?</li>
        <li>Czy trzymasz w sercu chęć wyrównania rachunków „oko za oko” z kimś bliskim, czy pozwalasz Jezusowi uzdrowić Cię do przebaczenia (Mt 5:38–44)?</li>
        <li>Kogo w Twoim otoczeniu łatwo traktujesz z dystansem jako „obcego” lub „przybysza” i jak możesz okazać mu dziś pełną równość i życzliwość (Kpł 24:22)?</li>
        <li>W jakiej jednej sferze Twojego domu światło Chrystusa ma dziś zaświecić jaśniej, aby inni chwalili Ojca w niebiosach (Mt 5:16)?</li>
      </ol>
    </section>

    <!-- QUIZ INTERAKTYWNY (20 PYTAŃ Z KPŁ 24:1–23 BCC) -->
    <section class="kc-card border-brand-gold/30" id="quiz-section">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 class="text-2xl font-display font-bold text-white">Mały Quiz wiedzy biblijnej</h2>
          <p class="text-xs text-amber-300 font-semibold mt-1">20 pytań z Kpł 24:1–23 (Biblia Christian Culture — BCC)</p>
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
        Dwudziesty czwarty rozdział Trzeciej Księgi Mojżeszowej łączy złotą ciszę świecznika i dwunastu chlebów pokładnych w Miejscu Świętym z odwagą czystej mowy i sprawiedliwości w codziennym obozie. Bóg, który daje nam światło i chleb w Jezusie Mesjaszu, wzywa nas, abyśmy czcili Jego Imię, szanowali każde życie i stosowali jedno, sprawiedliwe prawo wobec przybysza i mieszkańca.
      </p>
      <div class="p-4 rounded-xl bg-black/40 border border-brand-gold/30 mb-4">
        <p class="text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">Moja Decyzja — Osobiste Wyznanie:</p>
        <p class="font-serif italic text-sm sm:text-base text-white">
          „PANIE, mój Boże Światłości i Sprawiedliwości! Przyjmuję Jezusa Mesjasza jako moją Światłość i Chleb Życia. Postanawiam nieść każdego dnia czystą oliwę modlitwy i Słowa, strzec moich ust przed lekceważeniem Twojego świętego Imienia, porzucić osobisty odwet i stosować jedną, sprawiedliwą miarę szacunku wobec bliskiego i przybysza!”
        </p>
      </div>
      <textarea id="kc-input-decision" rows="3" placeholder="Zapisz swoją osobistą decyzję na dziś..." class="w-full rounded-xl bg-zinc-900/80 border border-brand-line p-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"></textarea>
    </section>

    <!-- MODLITWA -->
    <section class="kc-card border-amber-500/25 bg-amber-500/5">
      <h2 class="text-2xl font-display font-bold text-amber-300 mb-3">Modlitwa na 2 stycznia 2027 r.</h2>
      <div class="font-serif italic text-base sm:text-lg text-zinc-100 leading-relaxed space-y-3">
        <p>„Święty PANIE, Boże nasz i Ojcze w Jezusie Mesjaszu! Dziękujemy Ci za dwudziesty czwarty rozdział Trzeciej Księgi Mojżeszowej, który prowadzi nas z blasku Namiotu Spotkania w sam środek naszej codziennej mowy i relacji.</p>
        <p>Przepraszamy Cię za chwile, gdy światło naszej wiary przygasało, gdy używaliśmy Twojego Imienia bez należnej czci lub gdy ocenialiśmy obcych inną miarą niż samych siebie.</p>
        <p>Panie Jezu Mesjaszu, Światłości świata, Chlebie Życia i Imię ponad wszelkie imię! Napełniaj nas czystą oliwą Ducha Świętego, oczyszczaj nasze usta do błogosławieństwa i ucz nas zwyciężać każde zło Twoim dobrem. Amen!”</p>
      </div>
    </section>

    <!-- ZADANIE NA DZIŚ & TWÓJ ZAPIS -->
    <section class="kc-card space-y-6">
      <div>
        <h2 class="text-2xl font-display font-bold text-white mb-2">Zadanie na dziś &amp; Twój Zapis (7 zadań taktycznych)</h2>
        <p class="text-sm text-zinc-300">Po przeczytaniu Kpł 24:1–23 (BCC) wykonaj dzisiejsze kroki formacji biblijnej:</p>
      </div>

      <div class="space-y-2.5 text-sm text-zinc-200 font-serif">
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 accent-amber-500" />
          <span>1. Przeczytaj uważnie wszystkie dwadzieścia trzy wersety Kpł 24:1–23 w przekładzie Biblia Christian Culture i zapamiętaj werset Kpł 24:22: „Jedno prawo będziecie mieli: tak przybysz, jak rodowity mieszkaniec; gdyż Ja jestem PAN, wasz Bóg.”</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 accent-amber-500" />
          <span>2. Przeczytaj J 8:12, J 6:35, 48–51 oraz Mt 5:14–16 (BCC), odkrywając Jezusa jako Światłość świata i Chleb Życia.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 accent-amber-500" />
          <span>3. Przeczytaj Mt 5:38–44, Mt 6:9, Flp 2:9–11, Rz 12:17–21 oraz Jk 3:9–10 (BCC), oddając Bogu swój język i prawo do osądu.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 accent-amber-500" />
          <span>4. Zadbaj dziś o nieprzerwany kwadrans ciszy ze Słowem Bożym i modlitwą — daj swojemu sercu „czystą oliwę” na ten sobotni dzień.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 accent-amber-500" />
          <span>5. Zrób dzisiaj „post od lekkomyślnych słów” — świadomie unikaj narzekania, przeklinania i pustego wypowiadania Imienia Boga, błogosławiąc ludzi wokół.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 accent-amber-500" />
          <span>6. Okaż dziś konkretną życzliwość lub wsparcie osobie będącej „przybyszem” lub na uboczu w Twoim otoczeniu (Kpł 24:22; Ga 3:28).</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 accent-amber-500" />
          <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 24 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.</span>
        </label>
      </div>

      <div class="grid sm:grid-cols-3 gap-3 text-sm text-zinc-200 pt-2 border-t border-brand-line">
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-read" class="mt-1 accent-amber-500" />
          <span>Przeczytałem cały fragment <a href="/mojabiblia?book=LEV&chapter=24" class="text-amber-300 underline hover:text-amber-200">Kpł 24</a> (BCC)</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-understood" class="mt-1 accent-amber-500" />
          <span>Zrozumiałem przesłanie o czystej oliwie, Chlebie Życia, świętości Imienia i jednym prawie w Mesjaszu</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-apply" class="mt-1 accent-amber-500" />
          <span>Wprowadzam w życie w tę sobotę</span>
        </label>
      </div>

      <div>
        <label for="kc-input-learned" class="block text-xs font-semibold text-amber-300 uppercase tracking-wider mb-2">Czego nauczyłem się dzisiaj?</label>
        <textarea id="kc-input-learned" rows="3" placeholder="Zapisz swoją refleksję z Kpł 24 (zapisuje się lokalnie w Twojej przeglądarce)..." class="w-full rounded-xl bg-zinc-900/80 border border-brand-line p-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"></textarea>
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
          <span class="text-xs font-mono uppercase tracking-widest text-brand-gold font-bold block mb-2">JUTRO — 3 STYCZNIA 2027 R. (NIEDZIELA)</span>
          <h3 class="text-xl font-bold text-white font-display mb-2">DZIEŃ ${NEXT_DAY} — ROK SZABATOWY, ROK JUBILEUSZOWY I PRAWO ODKUPICIELA (KPŁ 25:1–55)</h3>
          <p class="text-sm text-zinc-300 font-serif leading-relaxed">Jutro otworzymy dwudziesty piąty rozdział Trzeciej Księgi Mojżeszowej, w którym Bóg ogłasza odpoczynek ziemi w Roku Szabatowym, trąbę wolności Roku Jubileuszowego, umorzenie długów i powrót dziedzictwa wypełnione w Jezusie Mesjaszu — naszym Odkupicielu (Kpł 25:1–55; Łk 4:18–19; Hbr 2:14–15, BCC).</p>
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
    // ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 24:1–23 BCC) ──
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
        if (fb) fb.textContent = score === QUIZ_DATA.length ? 'Doskonała znajomość 24. rozdziału Księgi Kapłańskiej!' : 'Dobra robota! Warto jeszcze raz przejrzeć zaznaczone wersety.';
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
          const u = new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Trzecia Księga Mojżeszowa, rozdział 24, werset 22. Biblia Christian Culture.");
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
        opis: 'Kurs Codzienny Pisma Świętego — Dzień 94 (2 stycznia 2027). Trzecia Księga Mojżeszowa 24:1–23 (BCC): Czysta oliwa świecznika, dwanaście placków pokładnych na czystym stole, świętość Imienia PANA oraz jedno sprawiedliwe prawo dla przybysza i rodowitego mieszkańca wypełnione w Jezusie Mesjaszu (J 8:12; J 6:35; Flp 2:9–11; Mt 5:38–44).',
        tagi: ['lekcja 94', 'czysta oliwa', 'świecznik', 'chleby pokładne', 'świętość imienia', 'jedno prawo', 'przybysz', 'kpł 24', 'kpł 24:2', 'kpł 24:22', 'j 8:12', 'j 6:35', 'księga kapłańska', 'bcc'],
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
