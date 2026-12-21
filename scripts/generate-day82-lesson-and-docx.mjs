#!/usr/bin/env node
/**
 * Generator Dnia 82 Kursu Codziennego „Z Biblią za Pan Brat” (21 grudnia 2026 r., Poniedziałek)
 * KSIĘGA KAPŁAŃSKA — Rozdział 12 (Kpł 12:1–8, UBG-2025)
 *
 * Generuje komplet materiałów według Wytycznych GPT (12 sekcji, 45 pkt egzegetycznych,
 * chrystocentryzm, studium porównawcze, 20 pytań quizu z odpowiedziami, decyzja, modlitwa, 7 zadań)
 * oraz Standardu Antigravity (pakiet 5 wersji rozważań, DOCX na Google Drive, Pulpit i do kolejki,
 * 4 ścieżki Clean URLs w Akademii oraz paczka bufora kolejka-publikacji/kurs-codzienny/2026-12-21/).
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
const DAY_NUM = 82;
const PREV_DAY = 81;
const NEXT_DAY = 83;
const DATE_STR = '2026-12-21';
const DATE_FORMATTED = '21 GRUDNIA 2026 R. (PONIEDZIAŁEK)';
const DATE_SHORT_UPPER = '21 GRUDNIA 2026 • PONIEDZIAŁEK';
const BOOK = 'KSIĘGA KAPŁAŃSKA';
const READING = 'Kpł 12:1–8';
const TITLE = 'OCZYSZCZENIE PO NARODZINACH ŻYCIA I OFIARA WDZIĘCZNOŚCI UBOGICH';
const SUBTITLE =
  'Opieka Boga nad matką i nowo narodzonym dzieckiem, obrzezanie ósmego dnia oraz ofiara baranka lub dwóch synogarlic — dokładnie ta sama, którą złożyli Józef i Maria za Jezusa (Kpł 12:1–8; Łk 2:22–24)';
const MEMORY_REF = 'Księga Kapłańska 12:8 (UBG)';
const MEMORY_VERSE_QUOTE =
  'A jeśli nie może przynieść baranka, to przyniesie dwie synogarlice lub dwa młode gołębie: jednego na całopalenie, a drugiego na ofiarę za grzech. I kapłan dokona za nią przebłagania i będzie czysta.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'Dwunasty rozdział Księgi Kapłańskiej ma zaledwie osiem wersetów, lecz kryje w sobie niezwykłą czułość Boga wobec rodziny, macierzyństwa i ludzi o skromnych środkach. Po narodzinach dziecka matka otrzymuje ochronny czas odpoczynku i regeneracji (łącznie czterdzieści dni po synu i osiemdziesiąt po córce), a ósmego dnia chłopiec zostaje włączony w przymierze Abrahama (Kpł 12:3; Rdz 17:12). Gdy kończy się czas oczekiwania, matka przynosi przed Namiot Zgromadzenia rocznego baranka na całopalenie i młodego gołębia lub synogarlicę na ofiarę za grzech — lecz jeśli nie stać jej na baranka, PAN z otwartym sercem przyjmuje dwie synogarlice albo dwa młode gołębie (Kpł 12:8). Ponad tysiąc lat później dokładnie tę ofiarę ubogich złożyli w świątyni Maria i Józef po narodzinach Pana Jezusa (Łk 2:22–24), aby Ten, który przyszedł jako „Baranek Boży” (J 1:29), stał się Bogiem bliskim najprostszym rodzinom i wykupił nas spod Prawa (Ga 4:4–5)!';

const IMG_FILENAME = 'kc_day_82_oczyszczenie_po_narodzinach.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2026) — Księga Kapłańska 12:1–8 (UBG)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const lev12 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bible/ubg-2025/LEV-012.json'), 'utf8'));
if (!lev12.verses || lev12.verses.length !== 8) {
  throw new Error(`Nieoczekiwana liczba wersetów w LEV-012.json: ${lev12.verses?.length}`);
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const buildVersesParagraphsHtml = () =>
  lev12.verses
    .map((v) => `          <p><sup class="text-amber-400 font-bold mr-1">${v.number}</sup>${escapeHtml(v.text.trim())}</p>`)
    .join('\n');

// ── WERSJA 1 (TTS): ZERO CYFR, ZERO ZNAKÓW MARKDOWNOWYCH ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Osiemdziesiąty Drugi

Czy zastanawiałeś się kiedyś, dlaczego Bóg w dwunastym rozdziale Księgi Kapłańskiej zapisuje specjalne prawo dla ubogich matek, które nie mogą pozwolić sobie na drogiego baranka, pozwalając im przynieść zaledwie dwie synogarlice lub dwa młode gołębie — i dlaczego ten właśnie werset pojawia się bezpośrednio przy narodzinach Pana Jezusa w Ewangelii Łukasza?

Zatrzymaj się na chwilę w ten poniedziałkowy poranek, dwudziestego pierwszego grudnia dwa tysiące dwudziestego szóstego roku. Dwunasty rozdział Księgi Kapłańskiej liczy zaledwie osiem krótkich wersetów, a często bywa pomijany przy szybkim czytaniu Pisma. Tato, dlaczego zaraz po przepisach o czystym i nieczystym pokarmie otwierasz przed nami obraz narodzin dziecka, czasu ochrony dla młodej matki i ofiary wdzięczności w świątyni?

Przeczytajmy ten krótki rozdział z uważnością serca. W pierwszych pięciu wersetach PAN przemawia do Mojżesza i ustanawia okres oczyszczenia po urodzeniu chłopca oraz po urodzeniu dziewczynki. W starożytnym świecie taki przepis był również potężną ochroną dla młodej matki przed pośpiechem i nadmiernymi obowiązkami, dając jej spokojny czas na regenerację sił i budowanie więzi z noworodkiem. W wersecie trzecim pojawia się ósmy dzień — znak przymierza z Abrahamem, przypominający, że nowe życie od samego początku należy do Boga żywego. Dalej, w wersetach od szóstego do siódmego, po zakończeniu dni oczekiwania matka przychodzi przed wejście do Namiotu Zgromadzenia z rocznym barankiem na całopalenie oraz młodym gołębiem lub synogarlicą na ofiarę za grzech, aby kapłan dokonał za nią przebłagania przed PANEM. A w wersecie ósmym jaśnieje szczególna delikatność Stwórcy: jeśli jej nie stać na baranka, ma przynieść zaledwie dwie synogarlice lub dwa młode gołębie — i Bóg z pełną akceptacją przyjmuje tę skromną ofiarę, ogłaszając ją całkowicie czystą!

Psychologia rodziny i współczesna medycyna potwierdzają tę starożytną mądrość: pierwsze tygodnie po narodzinach dziecka to czas połogu i szczególnej wrażliwości, który wymaga wyciszenia, ochrony przed przeciążeniem oraz mądrego wsparcia bliskich, aby matka i dziecko mogły bezpiecznie zbudować fundament zdrowia i pokoju.

Prawda Nowego Testamentu rozświetla ten rozdział jednym z najbardziej poruszających momentów Ewangelii! W Ewangelii Łukasza w rozdziale drugim, wersetach od dwudziestego drugiego do dwudziestego czwartego, czytamy, że gdy według Prawa Mojżesza minęły dni oczyszczenia Marii, przynieśli małego Jezusa do Jerozolimy, aby Go stawić przed Panem i złożyć ofiarę — dokładnie parę synogarlic albo dwa gołąbki! Stwórca wszechświata przyszedł na świat w skromnej rodzinie, która skorzystała z Bożego przepisu dla ubogich z dwunastego rozdziału Księgi Kapłańskiej. Apostoł Paweł wyjaśnia w Liście do Galacjan, że Syn Boży narodził się z kobiety i pod Prawem, aby wykupić nas spod Prawa, a w Drugim Liście do Koryntian przypomina, że Ten, który był bogaty, dla nas stał się ubogim, abyśmy Jego ubóstwem zostali ubogaceni i obmyci krwią prawdziwego Baranka Bożego!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„A jeśli nie może przynieść baranka, to przyniesie dwie synogarlice lub dwa młode gołębie: jednego na całopalenie, a drugiego na ofiarę za grzech. I kapłan dokona za nią przebłagania i będzie czysta.” (Księga Kapłańska, rozdział dwunasty, werset ósmy, UBG)

Zadanie Taktyczne:
Przeczytaj dziś uważnie cały dwunasty rozdział Księgi Kapłańskiej oraz Ewangelię Łukasza, rozdział drugi, wersety od dwudziestego pierwszego do dwudziestego czwartego. Podziękuj Bogu za dar życia, za swoją mamę i rodzinę oraz za to, że w świątyni Boga nigdy nie decyduje zasobność portfela, lecz pokorne i wdzięczne serce.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Ojcze Miłosierdzia i Stwórco każdego życia! Dziękujemy Ci za dwunasty rozdział Księgi Kapłańskiej, który odsłania Twoją czułą troskę o matki, dzieci i ludzi o skromnych możliwościach. Dziękujemy Ci za Pana Jezusa Chrystusa, który wszedł w ubóstwo naszego świata i został złożony jako doskonały Baranek Boży, aby nas oczyścić z każdego grzechu. Ucz nas wdzięczności za dar życia, szacunku wobec rodziców oraz cierpliwej troski o słabszych w ten poniedziałek. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Buduj swoje życie na fundamencie Słowa Bożego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się Ewangelią z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech czuła opieka, pokój i łaska Pana Jezusa Chrystusa strzegą dziś Twojego domu, Twojej rodziny i każdej godziny tego poniedziałku. Dobrego dnia! Podaj dalej.`;

if (/\d/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera cyfry!');
}
if (/[*_#`]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera znaki Markdown!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 82 (21 grudnia 2026 r., Poniedziałek)
📖 Księga Kapłańska 12:1–8: Oczyszczenie po Narodzinach Życia i Ofiara Wdzięczności Ubogich

Czy wiesz, skąd Maria i Józef wiedzieli, że po narodzinach Pana Jezusa mogą przynieść do świątyni parę synogarlic zamiast baranka? Właśnie z Kpł 12:8 — krótkiego rozdziału pełnego Bożej czułości wobec matki, dziecka i ubogich!

W 82. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) czytamy 12. rozdział Księgi Kapłańskiej (Kpł 12:1–8: https://polskieradio.cc/mojabiblia?book=LEV&chapter=12). Zobacz 3 filary tej lekcji:
1️⃣ Ochrona matki i dziecka w przymierzu (Kpł 12:1–5): po narodzinach dziecka Bóg wyznacza okres wyciszenia i regeneracji (40 dni po synu, 80 po córce), a ósmego dnia chłopiec otrzymuje znak przymierza z Abrahamem (Rdz 17:12).
2️⃣ Ofiara przebłagania i wdzięczności (Kpł 12:6–7): po upływie dni oczyszczenia matka przynosiła całopalenie i ofiarę za grzech, ucząc, że nawet najradośniejsze chwile życia potrzebują Bożego przebłagania i oczyszczenia.
3️⃣ Przywilej ubogich wypełniony przez Jezusa (Kpł 12:8; Łk 2:22–24; 2 Kor 8:9): jeśli rodziny nie stać na baranka, Bóg przyjmuje dwie synogarlice lub dwa młode gołębie — dokładnie z tej ulgi skorzystali Józef i Maria, gdy przynosili małego Jezusa do Jerozolimy!

Jezus mówi dziś do Ciebie:
• „A jeśli nie może przynieść baranka, to przyniesie dwie synogarlice lub dwa młode gołębie: jednego na całopalenie, a drugiego na ofiarę za grzech. I kapłan dokona za nią przebłagania i będzie czysta.” (Kpł 12:8, UBG)
• „Znacie bowiem łaskę naszego Pana Jezusa Chrystusa, że będąc bogatym, dla was stał się ubogim, abyście wy zostali ubogaceni jego ubóstwem.” (2 Kor 8:9, UBG)

Zadanie Taktyczne:
• Czytaj: Kpł 12:1–8 oraz Łk 2:21–24, Ga 4:4–5 i 2 Kor 8:9.
• Wierz: Bóg nie mierzy wartości Twojego serca wysokością ofiary ani stanem konta — przyjmuje pokorną wdzięczność i obmywa nas krwią Baranka Bożego!
• Działaj: Podziękuj dziś swojej mamie lub bliskiej osobie za troskę o życie i wesprzyj dobrym słowem lub pomocą młodą rodzinę albo osobę żyjącą skromnie.

Studiuj pełny tekst UBG, 10 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-82

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 82 (Kpł 12:8 / Łk 2:24): Bóg przyjmuje dwie synogarlice ubogich — dokładnie tę ofiarę złożyli Maria i Józef za Jezusa! Czytaj Kpł 12: polskieradio.cc/akademia/kurscodzienny/dzien-82`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi cichy, jasny dziedziniec przy Namiocie Zgromadzenia w świetle grudniowego poranka: skromna gliniana misa i dwie białe synogarlice niesione w prostych, spracowanych dłoniach — obraz czułego przepisu z Kpł 12:8, który po wiekach powtórzył się w świątyni jerozolimskiej w Łk 2:22–24. Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 82: OCZYSZCZENIE PO NARODZINACH ŻYCIA I OFIARA WDZIĘCZNOŚCI UBOGICH (KPŁ 12:1–8)”.

[INTRO: MAŁY ROZDZIAŁ O WIELKIM SERCU BOGA]
Noemi: Błogosławionego poniedziałku! Witamy serdecznie wszystkich widzów Christian Culture TV w osiemdziesiątym drugim dniu naszego kursu „Z Biblią za Pan Brat”! Po wczorajszym, obszernym rozdziale jedenastym o świętości w codzienności domu i stołu otwieramy dziś najkrótszy rozdział Księgi Kapłańskiej — Kpł 12:1–8. Ma zaledwie osiem wersetów, ale kryje jedną z najbardziej wzruszających więzi między Starym a Nowym Testamentem!
Sara: Witaj Noemi, witamy Was z całego serca! Na pierwszy rzut oka Kpł 12 wygląda jak techniczna instrukcja dotycząca połogu i ofiary matki po urodzeniu dziecka. Ale kiedy zatrzymamy się nad wersetem ósmym i otworzymy drugi rozdział Ewangelii Łukasza, zobaczymy przed sobą dokładnie tę scenę, w której Maria i Józef stoją w świątyni z nowo narodzonym Jezusem na rękach!

[ANALIZA PROBLEMOWA: OCHRONA MATKI (*TOHARAH*), ÓSMY DZIEŃ I OFIARA UBOGICH (*TOR*)]
Noemi: Przyjrzyjmy się trzem kluczom tego rozdziału. Po pierwsze, po narodzinach dziecka Bóg wyznacza kobiecie czas odłączenia i oczyszczenia (*toharah*, H2893) — łącznie czterdzieści dni po synu i osiemdziesiąt po córce. W starożytnym świecie oznaczało to nie karę, lecz ochronę młodej matki przed ciężką pracą i presją otoczenia, by mogła odzyskać siły oraz otoczyć opieką noworodka! A ósmego dnia chłopiec otrzymywał znak przymierza z Abrahamem (Kpł 12:3; Rdz 17:12).
Sara: Po drugie, spójrzmy na ofiary w wersetach 6–8. Standardową ofiarą był roczny baranek na całopalenie (*olah*, H5930) oraz młody gołąb lub synogarlica na ofiarę za grzech (*chattat*, H2403). Ale w wersecie ósmym Bóg mówi: „A jeśli nie może przynieść baranka, to przyniesie dwie synogarlice (*tor*, H8449) lub dwa młode gołębie... I kapłan dokona za nią przebłagania (*kafar*, H3722) i będzie czysta”! Bóg otwiera drzwi świątyni tak samo szeroko przed ubogą matką, jak przed królową!

[SŁOWO ROZKAZU: JEZUS CHRYSTUS — SYN BOŻY POD PRAWEM I BARANEK UBOGICH]
Noemi: A teraz spójrzmy na Łk 2:22–24! Gdy według Prawa Mojżesza minęły dni oczyszczenia Marii, rodzice Jezusa przynieśli Go do Jerozolimy i złożyli „parę synogarlic albo dwa gołąbki”! Dlaczego nie baranka? Bo Maria i Józef nie należeli do zamożnej elity — skorzystali z Bożej ulgi dla ubogich z Kpł 12:8!
Sara: Zobaczmy tę głębię Ewangelii z Ga 4:4–5 i 2 Kor 8:9: Syn Boży, Bóg bogaty w chwałę nieba, narodził się z kobiety i pod Prawem w skromnej rodzinie, dla której baranek ofiarny był zbyt drogi — ponieważ On sam przyszedł na ziemię jako Baranek Boży gładzący grzech świata (J 1:29), by swoim ubóstwem ubogacić każdego z nas!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Co wyniesiemy z tej lekcji na cały poniedziałek?
• Czytaj: cały krótki rozdział Kpł 12:1–8 oraz Łk 2:21–24, Ga 4:4–5 i 2 Kor 8:9.
• Wierz: przed Bogiem nigdy nie liczy się bogactwo ofiary ani pozycja społeczna — Liczy się pokorne, wdzięczne serce i wiara w Jezusa Chrystusa!
• Działaj: okaż dziś wdzięczność swojej mamie lub bliskim za dar życia i pomóż konkretnym gestem komuś, kto żyje skromnie albo opiekuje się małym dzieckiem!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się! Ojcze Niebieski, Ty z czułością troszczysz się o każdą matkę, każde dziecko i każdą rodzinę bez względu na zasobność portfela. Dziękujemy Ci za dar życia i za Twoją łaskę w Prawie Mojżeszowym!
Noemi: Panie Jezu Chryste, Ty stałeś się dla nas ubogi i wszedłeś pod Prawo, aby nas wykupić i oczyścić Swoją krwią jako Baranek Boży. Dziękujemy Ci za to, że przyjmujesz naszą zwykłą codzienność i uświęcasz nasze domy. Błogosław dzisiaj każdej rodzinie, młodym mamom i osobom samotnym. W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech świadomość, że Chrystus przyszedł dla zwykłych, prostych ludzi, napełni Was dziś ogromnym pokojem i wdzięcznością!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro w osiemdziesiątym trzecim dniu naszego kursu otworzymy pięćdziesiąt dziewięć wersetów trzynastego rozdziału Księgi Kapłańskiej o roztropnym rozeznawaniu chorób, ochronie wspólnoty i niezwykłym dotknięciu Jezusa, który rzekł trędowatemu: „Chcę, bądź oczyszczony!” (Mt 8:3)!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: OFIARA UBOGICH W KPŁ 12:8 A NARODZINY JEZUSA CHRYSTUSA W ŁK 2:22–24
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 21 grudnia 2026 r.

Dwunasty rozdział Księgi Kapłańskiej (Kpł 12:1–8) jest najkrótszym rozdziałem w całej księdze, lecz zajmuje wyjątkowe miejsce w teologii biblijnej obu Testamentów. Po przepisach o czystych i nieczystych pokarmach (Kpł 11) Tora kieruje uwagę na początek ludzkiego życia, ochronny czas odpoczynku i oczyszczenia matki (*toharah*), włączenie dziecka w przymierze ósmego dnia oraz zadziwiającą klauzulę społeczną z wersetu ósmego: przyjęcie dwóch synogarlic zamiast baranka od rodzin ubogich — przepis wypełniony dosłownie przez Marię i Józefa w Ewangelii Łukasza 2:22–24.

1. Prawna ochrona macierzyństwa i przymierze ósmego dnia (Kpł 12:1–5)
> „A ósmego dnia zostanie obrzezany jego napletek.” — Księga Kapłańska 12:3 (UBG)

W starożytnym Izraelu okres nieczystości rytualnej po porodzie — siedem dni plus trzydzieści trzy dni po synu (łącznie czterdzieści dni) oraz czternaście plus sześćdziesiąt sześć dni po córce (łącznie osiemdziesiąt dni) — nie był moralnym napiętnowaniem macierzyństwa, które Pismo Święte nazywa błogosławieństwem (Ps 127:3; Ps 139:13–14). Czas odłączenia od zgromadzenia chronił kobietę przed presją prac rolnych i religijnych obowiązków, dając przestrzeń na regenerację fizjologiczną i więź z niemowlęciem. Z kolei obrzezanie ósmego dnia (hebr. *mul*, H4135) włączało chłopca w przymierze Abrahama (*berit*, H1285; por. Rdz 17:12), wyprzedzając jeszcze złożenie ofiary oczyszczenia przez matkę.

2. Ofiara przebłagania i klauzula miłosierdzia dla ubogich (Kpł 12:6–8)
> „A jeśli nie może przynieść baranka, to przyniesie dwie synogarlice lub dwa młode gołębie: jednego na całopalenie, a drugiego na ofiarę za grzech. I kapłan dokona za nią przebłagania i będzie czysta.” — Księga Kapłańska 12:8 (UBG)

Po wypełnieniu dni oczyszczenia matka przynosiła przed wejście do Namiotu Zgromadzenia rocznego baranka (*kebesz*, H3532) na całopalenie (*olah*, H5930) oraz młodego gołębia lub synogarlicę (*tor*, H8449) na ofiarę za grzech (*chattat*, H2403). Obecność ofiary za grzech przy narodzinach przypomina o biblijnej prawdzie o dziedziczonej grzeszności rodzaju ludzkiego (Ps 51:7; Rz 5:12) i powszechnej potrzebie przebłagania (*kafar*, H3722). Jednocześnie werset ósmy chroni ubogie rodziny przed wykluczeniem z kultu: gdy brakuje środków na baranka, wystarczają dwa niedrogie ptaki, a kapłan ogłasza matkę w pełni czystą (*taher*, H2891).

3. Świadectwo Ewangelii: Maria, Józef i Baranek Boży w świątyni (Łk 2:21–24; 2 Kor 8:9)
> „I żeby złożyć ofiarę według tego, co zostało powiedziane w Prawie Pana, parę synogarlic albo dwa gołąbki.” — Ewangelia Łukasza 2:24 (UBG)

Ewangelista Łukasz precyzyjnie dokumentuje posłuszeństwo ziemskich rodziców Jezusa wobec Kpł 12: ósmego dnia chłopiec został obrzezany i otrzymał imię Jezus (Łk 2:21), a po upływie czterdziestu dni oczyszczenia Maria i Józef przynieśli do świątyni parę synogarlic albo dwa gołąbki (Łk 2:22–24). Ten historyczny detal potwierdza skromne warunki materialne rodziny z Nazaretu oraz teologię Wcielenia z Ga 4:4–5 i 2 Kor 8:9: Ten, który był bogaty, stał się ubogim i wszedł pod Prawo jako prawdziwy Baranek Boży (J 1:29; 1 P 1:18–19), aby ubogacić grzeszników swoim odkupieniem.

📌 PODSUMOWANIE REDAKCYJNE CCN:
Księga Kapłańska 12:1–8 pokazuje, że Bóg troszczy się zarówno o świętość swojego Przymierza, jak i o fizyczną regenerację matki oraz godność ubogich. Przepis z Kpł 12:8 stanowi jeden z najbardziej wymownych dowodów spójności obu Testamentów — w świątyni jerozolimskiej skorzystała z niego rodzina samego Zbawiciela świata.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

// ── QUIZ: 20 PYTAŃ Z KPŁ 12:1–8 (100% ZGODNE Z UBG-2025) ──
const quizItems = [
  {
    q: '1. Ile wersetów liczy cały 12. rozdział Księgi Kapłańskiej?',
    a: ['8 wersetów', '20 wersetów', '47 wersetów', '59 wersetów'],
    c: 0,
    note: 'Kpł 12:1–8 liczy dokładnie 8 wersetów i jest najkrótszym rozdziałem Księgi Kapłańskiej.',
  },
  {
    q: '2. Do kogo PAN przemówił na początku 12. rozdziału Księgi Kapłańskiej (Kpł 12:1)?',
    a: ['Do Mojżesza', 'Do Jozuego', 'Do króla Dawida', 'Do faraona'],
    c: 0,
    note: 'Kpł 12:1: „I PAN przemówił do Mojżesza:”.',
  },
  {
    q: '3. Przez ile dni kobieta była nieczysta bezpośrednio po urodzeniu chłopca według Kpł 12:2?',
    a: ['Przez trzy dni', 'Przez siedem dni', 'Przez trzydzieści dni', 'Przez sto dni'],
    c: 1,
    note: 'Kpł 12:2: „Jeśli kobieta pocznie i urodzi chłopca, będzie nieczysta przez siedem dni”.',
  },
  {
    q: '4. Do jakiego znanego już okresu przyrównano te pierwsze siedem dni z Kpł 12:2?',
    a: [
      'Do dni jej odłączenia z powodu jej miesięcznej słabości',
      'Do siedmiu lat głodu w Egipcie',
      'Do siedmiu dni oblężenia Jerycha',
      'Do święta Szałasów',
    ],
    c: 0,
    note: 'Kpł 12:2 porównuje ten czas do dni odłączenia z powodu miesięcznej słabości.',
  },
  {
    q: '5. Którego dnia po narodzinach chłopca dokonywano obrzezania (Kpł 12:3)?',
    a: ['Pierwszego dnia', 'Ósmego dnia', 'Dwudziestego dnia', 'Czterdziestego dnia'],
    c: 1,
    note: 'Kpł 12:3: „A ósmego dnia zostanie obrzezany jego napletek”.',
  },
  {
    q: '6. Ile dni po pierwszych siedmiu dniach kobieta pozostawała we krwi swego oczyszczenia po synu (Kpł 12:4)?',
    a: [
      'Przez trzydzieści trzy dni (łącznie czterdzieści dni)',
      'Przez dziesięć dni',
      'Przez pięćdziesiąt dni',
      'Przez sto dni',
    ],
    c: 0,
    note: 'Kpł 12:4: „Potem ona pozostanie przez trzydzieści trzy dni we krwi swego oczyszczenia” (7 + 33 = 40 dni).',
  },
  {
    q: '7. Czego nie wolno było robić kobiecie w okresie oczyszczenia opisanym w Kpł 12:4?',
    a: [
      'Nie mogła dotknąć żadnej świętej rzeczy ani wejść do świątyni, aż wypełnią się dni jej oczyszczenia',
      'Nie mogła opiekować się swoim dzieckiem',
      'Nie mogła pić wody ze studni',
      'Nie mogła rozmawiać z mężem',
    ],
    c: 0,
    note: 'Kpł 12:4 wyłączało jedynie dotykanie świętych rzeczy i wchodzenie do świątyni na czas regeneracji.',
  },
  {
    q: '8. Jak długo trwała pierwsza faza nieczystości po urodzeniu dziewczynki według Kpł 12:5?',
    a: ['Przez dwa tygodnie (czternaście dni)', 'Przez dwa dni', 'Przez pięć dni', 'Przez jeden miesiąc'],
    c: 0,
    note: 'Kpł 12:5: „A jeśli urodzi dziewczynkę, będzie nieczysta przez dwa tygodnie, jak podczas jej odłączenia”.',
  },
  {
    q: '9. Ile dni po dwóch tygodniach kobieta pozostawała we krwi swego oczyszczenia po urodzeniu dziewczynki (Kpł 12:5)?',
    a: [
      'Przez trzydzieści trzy dni',
      'Przez sześćdziesiąt sześć dni (łącznie osiemdziesiąt dni)',
      'Przez dwanaście dni',
      'Przez rok',
    ],
    c: 1,
    note: 'Kpł 12:5: „Potem pozostanie przez sześćdziesiąt sześć dni we krwi swego oczyszczenia” (14 + 66 = 80 dni).',
  },
  {
    q: '10. Dokąd matka przynosiła swoją ofiarę po wypełnieniu dni oczyszczenia (Kpł 12:6)?',
    a: [
      'Do kapłana przed wejście do Namiotu Zgromadzenia',
      'Na szczyt góry Synaj',
      'Nad brzeg Jordanu',
      'Na plac targowy miasta',
    ],
    c: 0,
    note: 'Kpł 12:6 wskazuje: „przyniesie do kapłana przed wejście do Namiotu Zgromadzenia”.',
  },
  {
    q: '11. Jaką standardową ofiarę na całopalenie wymieniono w Kpł 12:6?',
    a: ['Rocznego baranka', 'Dziesięć wołów', 'Trzy kozy', 'Dzban oliwy z kadzidłem'],
    c: 0,
    note: 'Kpł 12:6: „rocznego baranka na całopalenie”.',
  },
  {
    q: '12. Jaką ofiarę za grzech przynoszono obok rocznego baranka w Kpł 12:6?',
    a: [
      'Młodego gołębia lub synogarlicę',
      'Cielca z bydła',
      'Kozła ofiarnego',
      'Srebrną monetę',
    ],
    c: 0,
    note: 'Kpł 12:6: „i młodego gołębia lub synogarlicę na ofiarę za grzech”.',
  },
  {
    q: '13. Kto składał tę ofiarę przed PANEM i dokonywał przebłagania za matkę (Kpł 12:7)?',
    a: ['Kapłan', 'Sąsiadka z obozu', 'Naczelnik plemienia', 'Sędzia miejski'],
    c: 0,
    note: 'Kpł 12:7: „Ten złoży to w ofierze przed PANEM i dokona za nią przebłagania; i tak będzie oczyszczona”.',
  },
  {
    q: '14. Co werset Kpł 12:8 pozwalał przynieść matce, jeśli nie mogła przynieść baranka?',
    a: [
      'Dwie synogarlice lub dwa młode gołębie',
      'Garść pszenicznej mąki bez ofiary za grzech',
      'Kamień z pustyni',
      'Nie mogła przystąpić do oczyszczenia',
    ],
    c: 0,
    note: 'Kpł 12:8: „to przyniesie dwie synogarlice lub dwa młode gołębie: jednego na całopalenie, a drugiego na ofiarę za grzech”.',
  },
  {
    q: '15. Jak dzielono dwa ptaki przyniesione w ramach ulgi dla ubogich w Kpł 12:8?',
    a: [
      'Jeden na całopalenie, a drugi na ofiarę za grzech',
      'Oba na ofiarę biesiadną',
      'Jeden dla kapłana do domu, drugi do wypuszczenia na wolność',
      'Oba jako dar pokarmowy',
    ],
    c: 0,
    note: 'Kpł 12:8 zachowuje oba wymiary teologiczne ofiary: całopalenie (oddanie Bogu) oraz ofiarę za grzech (przebłaganie).',
  },
  {
    q: '16. Z jakim wcześniejszym przymierzem wiąże się obrzezanie ósmego dnia z Kpł 12:3?',
    a: [
      'Z przymierzem zawartym przez Boga z Abrahamem (Rdz 17:12)',
      'Z przymierzem zawartym z królem Salomonem',
      'Z budową murów Jerycha',
      'Z niewolą babilońską',
    ],
    c: 0,
    note: 'Rdz 17:12 ustanowił obrzezanie ósmego dnia życia znakiem przymierza Boga z Abrahamem i jego potomstwem.',
  },
  {
    q: '17. Kto w Nowym Testamencie wypełnił Kpł 12:1–8 po narodzinach Pana Jezusa?',
    a: [
      'Maria i Józef w Jerozolimie (Łk 2:21–24)',
      'Król Herod i jego dworzanie',
      'Poncjusz Piłat',
      'Uczeni z Aten',
    ],
    c: 0,
    note: 'Łk 2:21–24 opisuje obrzezanie Jezusa ósmego dnia oraz złożenie pary synogarlic albo dwóch gołąbków po dniach oczyszczenia.',
  },
  {
    q: '18. Co ujawnia fakt, że Maria i Józef przynieśli parę synogarlic (Łk 2:24)?',
    a: [
      'Że skorzystali z przepisu dla ubogich z Kpł 12:8, bo rodzina Jezusa żyła skromnie',
      'Że w Jerozolimie obowiązywał zakaz hodowli owiec',
      'Że Józef nie znał Księgi Kapłańskiej',
      'Że Maria złożyła ofiarę królewską ze złota',
    ],
    c: 0,
    note: 'Skorzystanie z klauzuli z Kpł 12:8 świadczy o ubóstwie rodziny Jezusa — zgodnie z 2 Kor 8:9.',
  },
  {
    q: '19. Jak Apostoł Paweł opisuje wejście Chrystusa pod Prawo w Ga 4:4–5?',
    a: [
      'Bóg posłał swego Syna, zrodzonego z kobiety, zrodzonego pod prawem, aby wykupił tych, którzy byli pod prawem',
      'Chrystus nigdy nie podlegał Prawu Mojżeszowemu',
      'Prawo służyło wyłącznie aniołom',
      'Usynowienie można kupić za baranka',
    ],
    c: 0,
    note: 'Ga 4:4–5 wiąże narodziny Jezusa z kobiety i pod Prawem bezpośrednio z naszym wykupieniem i usynowieniem.',
  },
  {
    q: '20. Jaka jest główna prawda duchowa Dnia 82 (Kpł 12:1–8)?',
    a: [
      'Bóg z czułością chroni macierzyństwo i rodzinę oraz z łaską przyjmuje ubogich dzięki doskonałej ofierze Baranka Bożego — Jezusa Chrystusa',
      'Tylko bogate ofiary mają pełną ważność przed Bogiem',
      'Narodziny dziecka są grzechem moralnym',
      'Krótki rozdział nie wnosi nic do Ewangelii',
    ],
    c: 0,
    note: 'Kpł 12:1–8 ukazuje troskę Boga o nowe życie, ochronę matki oraz równy dostęp ubogich do przebłagania, wypełniony w Chrystusie.',
  },
];

// ── PEŁNA LEKCJA TEKSTOWA (DOCX + ARCHIWUM TXT — 12 OBOWIĄZKOWYCH SEKCJI, 45 PKT EGZEGEZY) ──
const lessonDocxText = `Z BIBLIĄ ZA PAN BRAT — DZIEŃ ${DAY_NUM} (${DATE_FORMATTED})
${BOOK}: ${READING} — ${TITLE}
Werset pamięciowy: ${MEMORY_VERSE}

ZANIM OTWORZYSZ BIBLIĘ — PODRÓŻ PRZEZ 66 KSIĄG PISMA ŚWIĘTEGO
Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie 66 ksiąg Pisma Świętego — rozdział po rozdziale, dzień po dniu. Dziś jest Dzień ${DAY_NUM} (${DATE_FORMATTED}): otwieramy dwunasty rozdział Księgi Kapłańskiej (${READING}). Po prawie o pokarmach czystych i nieczystych w jedenastym rozdziale Bóg dotyka tutaj samego początku ludzkiego życia — narodzin dziecka, okresu odpoczynku i oczyszczenia matki oraz włączenia niemowlęcia w przymierze. Choć Kpł 12 liczy zaledwie osiem wersetów, kryje w sobie klejnot, który rozświetli się w całej pełni w Ewangelii Łukasza 2:21–24: klauzulę miłosierdzia dla ubogich z wersetu ósmego! Przeczytaj te osiem wersetów spokojnie w przekładzie UBG i zobacz, jak Stary i Nowy Testament łączą się w osobie Pana Jezusa Chrystusa.

TEKST PISMA ŚWIĘTEGO — ${READING} (UBG-2025)
${lev12.verses.map((v) => `${v.number} ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (KPŁ 12:1–8)
• H3205 — יָלַד (jalad): rodzić, wydać na świat nowe życie jako dar Stwórcy (Kpł 12:2, 5, 7).
• H2893 — טָהֳרָה (toharah): okres oczyszczenia, regeneracji i powrotu do zgromadzenia po porodzie (Kpł 12:4–6).
• H2891 — טָהֵר (taher): być czystym, odnowionym i przywróconym do pełnego udziału w kulcie (Kpł 12:7–8).
• H4135 — מוּל (mul): obrzezać ósmego dnia na znak przymierza z Bogiem Abrahama (Kpł 12:3).
• H1285 — בְּרִית (berit): przymierze łaski łączące pokolenia ludu Bożego (por. Rdz 17:12; Kpł 12:3).
• H3532 — כֶּבֶשׂ (kebesz): roczny baranek składany na całopalenie, zapowiedź Baranka Bożego (Kpł 12:6, 8).
• H8449 — תּוֹר (tor): synogarlica — skromny ptak ofiarny przyjęty od ubogich rodzin (Kpł 12:6, 8; Łk 2:24).
• H3123 — יוֹנָה (jona): młody gołąb w ofierze oczyszczenia i pojednania (Kpł 12:6, 8).
• H5930 — עֹלָה (olah): całopalenie — ofiara całkowitego oddania i wdzięczności przed PANEM (Kpł 12:6, 8).
• H2403 / H3722 — חַטָּאת (chattat) / כָּפַר (kafar): ofiara za grzech oraz dokonanie przebłagania przez kapłana (Kpł 12:6–8).

ANALIZA EGZEGETYCZNA & FORMACJA TEOLOGICZNA (5 CZĘŚCI, 45 PUNKTÓW)

CZĘŚĆ I. NARODZINY ŻYCIA, OCHRONA MATKI I PRZYMIERZE ÓSMEGO DNIA (KPŁ 12:1–3)
1. Kpł 12:1: „I PAN przemówił do Mojżesza” — po przepisach o świecie stworzonym Bóg przechodzi do sanktuarium ludzkiego życia i rodziny.
2. Kpł 12:2: „Jeśli kobieta pocznie i urodzi chłopca” — macierzyństwo w całej Biblii jest błogosławieństwem (Rdz 1:28; Ps 127:3), a Bóg troszczy się o kobietę w momencie największego wysiłku.
3. Kpł 12:2: „będzie nieczysta przez siedem dni; jak w dniach jej odłączenia z powodu swej miesięcznej słabości” — nieczystość rytualna nie jest winą moralną, lecz statusem czasowego wyłączenia z obowiązków publicznych i kultowych.
4. Kpł 12:2: Rytualne wyłączenie związane z upływem krwi przypomina, że krew jest siedliskiem życia (Kpł 17:11), a po porodzie organizm matki potrzebuje ciszy i ochrony.
5. Kpł 12:2: W społeczeństwie patriarchalnym takie prawo działało na korzyść kobiety: chroniło ją przed powrotem do ciężkiej pracy w polu nazajutrz po porodzie!
6. Kpł 12:3: „A ósmego dnia zostanie obrzezany jego napletek” — w sam środek prawa o matce Bóg wpisuje włączenie syna w przymierze Abrahama (Rdz 17:12).
7. Kpł 12:3: Zwróć uwagę na kolejność Bożą: najpierw siedem dni fizycznej stabilizacji noworodka i matki, a dokładnie ósmego dnia — w dniu pełnej gotowości organizmu (zgodnym ze szczytem krzepliwości krwi!) — akt przymierza (mul, H4135).
8. Kpł 12:3: Obrzezanie ósmego dnia dokonywało się zanim matka ukończyła okres oczyszczenia — dziecko nie musiało czekać na własne narodziny wiary dorosłych, by zostać objęte obietnicą rodziny.
9. Kpł 12:1–3: Początek nowego życia w Izraelu otoczony był jednocześnie troską medyczno-rodzinną oraz znakiem przynależności do żywego Boga!

CZĘŚĆ II. CZAS REGENERACJI PO SYNU I PO CÓRCE — MĄDROŚĆ OKRESU OCZYSZCZENIA (KPŁ 12:4–5)
10. Kpł 12:4: „Potem ona pozostanie przez trzydzieści trzy dni we krwi swego oczyszczenia” — po siedmiu dniach ścisłej izolacji następują trzydzieści trzy dni spokojnej rekonwalescencji (razem czterdzieści dni).
11. Kpł 12:4: „nie dotknie żadnej świętej rzeczy ani nie wejdzie do świątyni” — matka nie była wygnana z domu ani z obozu (w przeciwieństwie do późniejszych przepisów o trądzie w Kpł 13), jedynie zwolniona z pielgrzymki i służby przy Przybytku!
12. Kpł 12:4: Hebrajskie słowo toharah (H2893) oznacza „oczyszczenie” — proces stopniowego powrotu do pełni sił i wspólnoty kultowej.
13. Kpł 12:4: Czterdzieści dni połogu stanowi do dziś w położnictwie naturalny, biologiczny okres gojenia się ciała kobiety i budowania więzi z niemowlęciem!
14. Kpł 12:5: „A jeśli urodzi dziewczynkę, będzie nieczysta przez dwa tygodnie... Potem pozostanie przez sześćdziesiąt sześć dni” — po córce czas odpoczynku i ochrony podwaja się do czternastu plus sześćdziesięciu sześciu dni (łącznie osiemdziesiąt dni).
15. Kpł 12:5: Starożytny Bliski Wschód często traktował narodziny córki jako powód do rozczarowania; w Bożym Prawie to właśnie matka dziewczynki otrzymuje podwójny okres ochrony przed przeciążeniem pracą i presją!
16. Kpł 12:5: Komentatorzy zauważają także wymiar teologiczny: skoro dziewczynka nie przechodziła obrzezania ósmego dnia, dłuższy czas w domu otaczał matkę i córkę szczególną osłoną, a także przygotowywał przyszłą matkę pokoleń w Izraelu.
17. Kpł 12:4–5: Bóg uczy cały dom cierpliwości: w pośpiesznym świecie wyznacza rytm odpoczynku po narodzinach nowego człowieka, zanim rodzina ruszy z uroczystościami do świątyni.
18. Kpł 12:4–5: Tam, gdzie pojawia się nowe życie, Boże prawo zawsze chroni najsłabszych — matkę po wysiłku porodu oraz bezbronne niemowlę!

CZĘŚĆ III. OFIARA WDZIĘCZNOŚCI I PRZEBŁAGANIA PRZED NAMIOTEM ZGROMADZENIA (KPŁ 12:6–7)
19. Kpł 12:6: „A gdy wypełnią się dni jej oczyszczenia po synu lub po córce, przyniesie do kapłana przed wejście do Namiotu Zgromadzenia” — droga matki po połogu prowadzi nie do samotności, lecz na spotkanie z żywym Bogiem!
20. Kpł 12:6: Zauważ jedność wartości dziecka w oczach Boga: niezależnie od tego, czy narodził się syn, czy córka, ofiara przed PANEM jest identyczna (roczny baranek i gołąb lub synogarlica)!
21. Kpł 12:6: Pierwszym darem jest „roczny baranek (kebesz, H3532) na całopalenie (olah, H5930)” — wyraz całkowitej wdzięczności za ocalenie życia matki, dar dziecka i oddanie przyszłości rodziny w ręce Stwórcy.
22. Kpł 12:6: Drugim darem jest „młody gołąb lub synogarlica na ofiarę za grzech (chattat, H2403)” — dlaczego przy tak radosnym wydarzeniu potrzebna była ofiara za grzech?
23. Kpł 12:6: Ofiara za grzech nie oznaczała, że poczęcie czy poród w małżeństwie jest grzechem (Bóg sam nakazał „bądźcie płodni”, Rdz 1:28); przypominała jednak, że każde nowe pokolenie przychodzi na świat skażony upadkiem (Ps 51:7; Rz 5:12) i potrzebuje Bożego przebłagania!
24. Kpł 12:7: „Ten złoży to w ofierze przed PANEM i dokona za nią przebłagania (kafar, H3722)” — człowiek nie oczyszcza się własną siłą; potrzebuje ustanowionego przez Boga pośrednika kapłańskiego.
25. Kpł 12:7: „i tak będzie oczyszczona (taher, H2891) od upływu swojej krwi” — słowo kapłana oparte na krwi ofiary przywracało kobiecie pełną radość udziału w świątyni i świętach Izraela.
26. Kpł 12:7: „Takie jest prawo dla tej, która urodziła chłopca lub dziewczynkę” — Boże słowo obejmuje każdą matkę w Izraelu bez wyjątku.
27. Kpł 12:6–7: Macierzyństwo i rodzina nie są oddzielone od ołtarza łaski — cały dom wzrasta zdrowo wtedy, gdy wdzięczność za życie łączy się z pokornym powierzeniem się Bożemu przebaczeniu!

CZĘŚĆ IV. PRZYWILEJ UBOGICH — DWIE SYNOGARLICE ZAMIAST BARANKA (KPŁ 12:8)
28. Kpł 12:8: „A jeśli nie może przynieść baranka, to przyniesie dwie synogarlice lub dwa młode gołębie” — dosłownie z hebrajskiego: „jeśli jej ręka nie dosięga wystarczającej wartości na owieczkę”.
29. Kpł 12:8: W starożytnym Izraelu roczny baranek był sporym wydatkiem dla ubogiej rodziny rzemieślnika lub wyrobnika; synogarlice (tor, H8449) i gołębie (jona, H3123) były powszechnie dostępne za ułamek tej ceny.
30. Kpł 12:8: Zauważ wrażliwość Bożego Prawa: Bóg nie mówi ubogiej kobiecie „pożycz pieniądze na baranka” ani „zostań poza świątynią, dopóki się nie dorobisz”. On sam obniża próg materialny do dwóch małych ptaków!
31. Kpł 12:8: Podobną ulgę dla ubogich widzieliśmy wcześniej w Kpł 5:7, 11 — w Bożym sercu miłosierdzie wobec ubogich jest stałą zasadą przymierza (por. Pwt 15:7–11; Prz 19:17).
32. Kpł 12:8: „jednego na całopalenie, a drugiego na ofiarę za grzech” — choć cena zewnętrzna była znacznie mniejsza, struktura duchowa pozostawała identyczna: całkowite oddanie Bogu i przebłaganie!
33. Kpł 12:8: Bóg nigdy nie redukuje Ewangelii przebłagania; redukuje jedynie barierę finansową, aby najbiedniejszy miał identyczny dostęp do oczyszczenia przed PANEM jak najzamożniejszy!
34. Kpł 12:8: „I kapłan dokona za nią przebłagania i będzie czysta” — wyrok Boży jest tak samo pełny, ważny i ostateczny po ofierze dwóch gołębi, jak po ofierze baranka!
35. Kpł 12:8: Ten jeden werset uczy Kościół Chrystusa bezcennej lekcji: w domu Bożym nigdy nie wolno mierzyć wartości człowieka, matki ani rodziny grubością portfela (Jk 2:1–5).
36. Kpł 12:8: Kto ma odwagę przynieść Bogu szczerą wdzięczność ze swoich skromnych możliwości, ten otrzymuje pełnię Bożej czystości i pokoju!

CZĘŚĆ V. CHRYSTOCENTRYZM — MARIA, JÓZEF I JEZUS POD PRAWEM (KPŁ 12 → NOWY TESTAMENT)
37. Łk 2:21: W ósmym dniu po narodzinach w Betlejem spełnia się Kpł 12:3: „A gdy minęło osiem dni i należało obrzezać dziecko, nadano mu imię Jezus, którym nazwał je anioł, zanim się poczęło w łonie”.
38. Łk 2:22–23: Po czterdziestu dniach (7 + 33 z Kpł 12:2, 4) Maria i Józef udają się z małym Jezusem do Jerozolimy, aby wypełnić prawo oczyszczenia matki oraz poświęcenia pierworodnego syna (Wj 13:2).
39. Łk 2:24: „I żeby złożyć ofiarę według tego, co zostało powiedziane w Prawie Pana, parę synogarlic albo dwa gołąbki” — Ewangelista Łukasz dosłownie przywołuje przepis dla ubogich z Kpł 12:8!
40. Łk 2:24: To bezcenny szczegół historyczny: ziemska rodzina Zbawiciela nie była bogata — zanim pojawili się mędrcy ze swoimi darami, cieśla Józef i Maria przynieśli do świątyni ofiarę ludzi niezamożnych!
41. 2 Kor 8:9: Apostoł Paweł ujmuje ten cud jednym zdaniem: „Znacie bowiem łaskę naszego Pana Jezusa Chrystusa, że będąc bogatym, dla was stał się ubogim, abyście wy zostali ubogaceni jego ubóstwem”!
42. Ga 4:4–5: Dlaczego bezgrzeszny Syn Boży pozwolił, by Maria i Józef złożyli za Niego ofiarę według Kpł 12? „Lecz gdy nadeszła pełnia czasu, Bóg posłał swego Syna, zrodzonego z kobiety, zrodzonego pod prawem; Aby wykupił tych, którzy byli pod prawem, abyśmy dostąpili usynowienia”.
43. Hbr 2:14, 17: Jezus stał się uczestnikiem ciała i krwi oraz we wszystkim upodobnił się do braci, aby zostać miłosiernym i wiernym najwyższym kapłanem dla przebłagania za grzechy ludu!
44. J 1:29; 1 P 1:18–19: Maria i Józef nie mogli wówczas przynieść rocznego baranka, bo to sam Jezus trzymany w ramionach Symeona był jedynym „Barankiem Bożym, który gładzi grzech świata” — Barankiem niewinnym i nieskalanym, który wykupił nas własną krwią!
45. Kol 2:11–12: W Chrystusie cień obrzezania ósmego dnia wypełnił się w duchowym obrzezaniu serca i nowym życiu przez wiarę w Tego, który powstał z martwych — dziś przed każdym ubogim i bogatym stoi otwarty dostęp do łaski!

JEZUS W CENTRUM — 6 WGLĄDÓW CHRYSTOCENTRYCZNYCH
1. Jezus Chrystus — Ten, Który Przyjął Nasze Ubóstwo (Kpł 12:8; Łk 2:24; 2 Kor 8:9): Król królów narodził się w rodzinie korzystającej z ofiary ubogich, aby nikt z nas nie czuł się zbyt mały lub zbyt biedny dla Boga.
2. Jezus Chrystus — Syn Zrodzony Pod Prawem dla Naszego Wykupienia (Kpł 12:3–6; Ga 4:4–5): Wypełnił co do joty wszystkie wymogi Prawa od ósmego dnia życia, aby wyprowadzić nas do wolności dzieci Bożych!
3. Jezus Chrystus — Prawdziwy Baranek Boży Zastępujący Ptaki Cienia (Kpł 12:6–8; J 1:29; 1 P 1:18–19): To, co Maria przyniosła w dwóch synogarlicach jako znak, Jezus wypełnił na krzyżu Golgoty jako jednorazowa, doskonała ofiara za grzech.
4. Jezus Chrystus — Miłosierny Arcykapłan Przebłagania (Kpł 12:7; Hbr 2:17): Dawny kapłan ogłaszał czystość na podstawie krwi zwierząt; Chrystus jako Arcykapłan ogłasza nasze sumienie czystym na podstawie własnej krwi!
5. Jezus Chrystus — Ten, Który Uświęca Każdą Rodzinę i Nowe Życie (Kpł 12:2–5; Mk 10:14): Bóg, który chronił matkę i niemowlę na pustyni, jako Jezus brał dzieci w ramiona i błogosławił im.
6. Jezus Chrystus — Dawca Duchowego Obrzezania Serca (Kpł 12:3; Kol 2:11–12): Zewnętrzny znak ósmego dnia wskazuje na wewnętrzną odnowę serca dokonywaną przez Ducha Świętego w każdym wierzącym.

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 12:2–5 → Ps 139:13–14 (Cud poczęcia i narodzin): Jak Biblia łączy troskę o czystość z uwielbieniem Stwórcy za dar życia w łonie matki?
• Kpł 12:3 → Rdz 17:12 (Ósmy dzień przymierza): Dlaczego Bóg wyznaczył właśnie ósmy dzień na włączenie syna w przymierze Abrahama?
• Kpł 12:3 → Kol 2:11–12 (Obrzezanie Chrystusa): Jak obrzezanie serca w Nowym Przymierzu wypełnia starotestamentowy znak?
• Kpł 12:6 → Wj 13:2 (Poświęcenie pierworodnego): Jak dwa przepisy — o oczyszczeniu matki i wykupieniu pierworodnego — spotykają się w Łk 2:22–24?
• Kpł 12:6–7 → Ps 51:7 (Potrzeba oczyszczenia serca): Dlaczego człowiek od samych narodzin potrzebuje oczyszczającej łaski Bożego przebłagania?
• Kpł 12:8 → Kpł 5:7, 11 (Prawo dla niezamożnych): Jak w całej Księdze Kapłańskiej Bóg znosi finansowe bariery dostępu do przebaczenia?
• Kpł 12:8 → Łk 2:22–24 (Ofiara Marii i Józefa): O czym świadczy para synogarlic złożona przez rodziców Jezusa w świątyni jerozolimskiej?
• Kpł 12:8 → 2 Kor 8:9 (Bogaty stał się ubogim): W jaki sposób ubóstwo narodzin Jezusa staje się źródłem naszego duchowego bogactwa?
• Kpł 12:6–8 → J 1:29; 1 P 1:18–19 (Baranek Boży): Dlaczego Jezus jest jedynym doskonałym Barankiem bez skazy?
• Kpł 12:2–7 → Ga 4:4–5 (Zrodzony pod Prawem): Co zyskaliśmy dzięki temu, że Syn Boży wszedł w pełną solidarność z ludzką rodziną pod Prawem?
• Kpł 12:7 → Hbr 2:14, 17 (Kapłan przebłagania): Dlaczego Arcykapłan Jezus musiał przyjąć ludzkie ciało i krew, aby nam pomóc?
• Kpł 12:8 → Jk 2:1–5 (Brak stronniczości wobec ubogich): Jak Kościół ma traktować ludzi o skromnych możliwościach materialnych?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Dla Boga nie ma krótkich ani „niepotrzebnych” stron Biblii: osiem wersetów Kpł 12 odsłania wielką miłość Stwórcy do matki, dziecka i ubogich (Kpł 12:1–8).
• 2. Macierzyństwo i początek życia zasługują na cierpliwą ochronę, wyciszenie i wsparcie całej rodziny, a nie na pośpiech i przeciążenie (Kpł 12:2–5).
• 3. Moja wartość przed Bogiem nigdy nie zależy od stanu konta ani rozmiaru daru — Bóg przyjmuje dwie synogarlice ubogiego z równą łaską jak baranka bogatego (Kpł 12:8).
• 4. Nawet w najpiękniejszych chwilach życia pamiętam, że jestem grzesznikiem potrzebującym Bożego przebłagania i łaski Chrystusa (Kpł 12:6–7).
• 5. Jezus Chrystus naprawdę wszedł w skromność ludzkiego domu i pod Prawo, abym nigdy nie myślał, że Bóg jest daleko od codziennych trosk materialnych (Łk 2:24; 2 Kor 8:9).
• 6. Gdy widzę dziecko lub młodą rodzinę, modlę się o nich i uczę się błogosławić nowe pokolenie mądrością Słowa Bożego (Kpł 12:3; Rdz 17:12).
• 7. We wspólnocie wiary odrzucam wszelką stronniczość wobec ludzi uboższych, naśladując łaskawość mojego Pana (Kpł 12:8; Jk 2:1–5).
• 8. W ten grudniowy poniedziałek dziękuję Bogu za Jego Syna, prawdziwego Baranka Bożego, który wykupił mnie na zawsze z niewoli Prawa i grzechu (Ga 4:4–5; J 1:29)!

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Czy zdarzało Ci się omijać krótkie rozdziały Starego Testamentu takie jak Kpł 12, zanim odkryłeś ich głęboki związek z Ewangelią Jezusa (Łk 2:22–24)?
2. Czy w Twoim domu młode mamy, rodzice oraz osoby osłabione mają przestrzeń na odpoczynek i regenerację bez presji (Kpł 12:2–5)?
3. Czy wierzysz naprawdę, że Bóg słyszy Twoją skromną modlitwę i przyjmuje małe możliwości Twojego serca z taką samą miłością jak wielkie dary (Kpł 12:8)?
4. Co mówi Twojemu sercu fakt, że Stwórca świata przyszedł na ziemię w rodzinie, której nie było stać na baranka ofiarnego (Łk 2:24; 2 Kor 8:9)?
5. Czy pamiętasz, by dziękować Bogu za swoich rodziców i dar życia, który otrzymałeś z Jego rąk (Ps 139:13–14)?
6. Czy nie oceniasz innych ludzi w kościele lub pracy przez pryzmat zamożności zamiast przez serce Boże z Kpł 12:8 i Jk 2:5?
7. Czy Twoje dzieci, bliscy lub młodsi przyjaciele widzą w Tobie świadectwo przymierza z Bogiem przekazywane z pokolenia na pokolenie (Kpł 12:3)?
8. Za co konkretnego w swoim domu i historii życia chcesz dziś podziękować Barankowi Bożemu, Jezusowi Chrystusowi (J 1:29)?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 12:1–8)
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
Dwunasty rozdział Księgi Kapłańskiej pokazuje nam serce Boga, który nie gardzi małą ofiarą, chroni słabszych i posyła własnego Syna w skromne progi ludzkiej rodziny. Dziś w ten poniedziałek przed świętami nie musimy przynosić Bogu kosztownych zasług — wystarczy przyjść z wiarą do Baranka Bożego, który już dokonał pełnego oczyszczenia!

Podejmij dziś osobistą decyzję wdzięczności i pokory: podziękuj za dar życia, odpuść porównywanie się z zamożniejszymi i otwórz swoje serce na obecność Chrystusa w Twojej rodzinie!

MOJA DECYZJA:
„Panie Jezu Chryste! Dziękuję Ci, że nie wzgardziłeś ubóstwem ludzkiego domu i narodziłeś się pod Prawem, aby nas wykupić i oczyścić swoją krwią jako Baranek Boży. W ten poniedziałek przynoszę Ci to, co mam — swoją wdzięczność, prostą wiarę i codzienne sprawy mojej rodziny. Postanawiam szanować każde życie, okazywać troskę słabszym i nigdy nie wątpić, że dla Ciebie liczy się czystość serca!”

MODLITWA NA 21 GRUDNIA 2026 R.
Ojcze Miłosierdzia i Stwórco wszelkiego życia! Dziękujemy Ci za osiem wersetów dwunastego rozdziału Księgi Kapłańskiej, w których ukryłeś tak wielką czułość dla matek, dzieci i rodzin o skromnych środkach.
Dziękujemy Ci, że ponad tysiąc lat po nadaniu tego prawa Maria i Józef mogli stanąć w świątyni z parą synogarlic i złożyć w Twoje ręce Tego, który stał się naszym Zbawicielem i prawdziwym Barankiem Bożym.
Panie Jezu Chryste, strzeż dzisiaj naszych domów, błogosław młodym rodzicom i osobom samotnym, oczyść nasze sumienia Twoją łaską i naucz nas wdzięczności za każdy dzień życia. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj wszystkie osiem wersetów Kpł 12:1–8 w przekładzie UBG i zapamiętaj werset Kpł 12:8 o ofierze ubogich.
[ ] 2. Przeczytaj Łk 2:21–24, Ga 4:4–5, Hbr 2:14–17 oraz 2 Kor 8:9, łącząc Kpł 12 z narodzinami Pana Jezusa Chrystusa.
[ ] 3. Zadzwoń lub napisz dziś do swojej mamy, taty albo bliskiej osoby i podziękuj za troskę o Twoje życie.
[ ] 4. Pomódl się dzisiaj imiennie za jedną młodą rodzinę, kobietę w ciąży lub mamę wychowującą małe dzieci, prosząc Boga o ochronę i odpoczynek dla niej.
[ ] 5. Zapisz poniżej w swoim dzienniku jedną rzecz, z której możesz okazać dziś dyskretną pomoc osobie żyjącej skromniej od Ciebie.
[ ] 6. Podziel się na WhatsAppie lub Tablicy LUMINA odkryciem związku między Kpł 12:8 a Łk 2:24.
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 12 i oznacz Dzień 82 jako ukończony w Akademii Biblijnej.

JUTRO — 22 GRUDNIA 2026 R.
DZIEŃ 83 — PRAWO O TRĄDZIE, ROZEZNAWANIU SKAŻENIA I UZDROWICIELU JEZUSIE (KPŁ 13:1–59)
Jutro we wtorek w trzynastym rozdziale Księgi Kapłańskiej zobaczymy odpowiedzialną ochronę wspólnoty przed chorobami zakaźnymi i siedmiodniową obserwację kapłanów — na tle której jeszcze mocniej jaśnieje wyciągnięta dłoń Jezusa z Ewangelii Mateusza 8:3: „Chcę, bądź oczyszczony!”
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 82 (12 sekcji, 45 pkt)...');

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

// ── GRAFIKA DNIA 82 (istniejąca unikalna grafika w images/academy/daily/) ──
const repoImgPath = path.join(REPO, IMG_REL_PATH);
if (!fs.existsSync(repoImgPath)) {
  throw new Error(`Brak obrazu dziennego Dnia 82 w repo: ${repoImgPath}`);
}
const imgBuf = fs.readFileSync(repoImgPath);
console.log(`✅ Zweryfikowano grafikę Dnia 82: ${repoImgPath} (${imgBuf.length} B, md5=${crypto.createHash('md5').update(imgBuf).digest('hex')})`);

// ── BUDOWANIE STRONY HTML LEKCJI DNIA 82 (NA BAZIE WZORCA DZIEN-81) ──
console.log('🌐 Generuję plik HTML lekcji Dnia 82 (4 ścieżki Clean URLs + kolejka-publikacji)...');
let html = fs.readFileSync(path.join(REPO, 'akademia/kurscodzienny/dzien-81.html'), 'utf8').replace(/\r\n/g, '\n');

html = html.replace(/<title>Dzień 81: [^<]+<\/title>/, `<title>Dzień ${DAY_NUM}: ${TITLE} (${READING}) | Z Biblią za Pan Brat | LUMINA Bible Academy</title>`);
html = html.replace(/<meta name="description" content="[^"]+"[^>]*>/, `<meta name="description" content="Dzień ${DAY_NUM} Kursu Codziennego Pisma Świętego „Z Biblią za Pan Brat”. ${BOOK} ${READING}: ${SUBTITLE}" />`);
html = html.replace(/<link rel="canonical" href="[^"]*"[^>]*>/, `<link rel="canonical" href="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:url" content="[^"]*"[^>]*>/, `<meta property="og:url" content="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:description" content="[^"]*"[^>]*>/, `<meta property="og:description" content="${SUBTITLE}" />`);
html = html.replace(/kc_day_81_swietosc_codziennosci\.jpg(\?v=\d+)?/g, `${IMG_FILENAME}?v=20261221`);
html = html.replace(/kurscodzienny%2Fdzien-81/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(/share=dzien-81/g, `share=dzien-${DAY_NUM}`);
html = html.replace(/Dzie%C5%84%2081%3A/g, `Dzie%C5%84%20${DAY_NUM}%3A`);
html = html.replace(/Dzie%C5%84%2081/g, `Dzie%C5%84%20${DAY_NUM}`);
html = html.replace(/<span class="text-amber-400 font-semibold">Dzień 81<\/span>/, `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`);

const navBlockRegex = /<a href="\/akademia\/kurscodzienny\/dzien-80"[\s\S]*?<\/span>\s*<\/span>\s*<\/div>/;
if (!navBlockRegex.test(html)) throw new Error('Brak bloku nawigacji w dzien-81.html');
html = html.replace(
  navBlockRegex,
  `<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień ${PREV_DAY}</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień ${NEXT_DAY} (Wtorek) →</span>
        </span>
      </div>`
);

html = html.replace(/<span>Dzień 81 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/20 GRUDNIA 2026 • NIEDZIELA/g, DATE_SHORT_UPPER);
html = html.replace(/<h1 class="[^"]+">[\s\S]*?<\/h1>/, `<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`);
html = html.replace(/<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/, `<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`);
html = html.replace(/alt="Dzień 81:[^"]*"/, `alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`);
html = html.replace(/<span>Ilustracja biblijna Christian Culture Academy \(2026\) —[^<]*<\/span>/, `<span>${IMG_CAPTION}</span>`);
html = html.replace(/Czytanie: Kpł 11:1–47/g, `Czytanie: ${READING}`);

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
html = html.replace(/<!-- LESSON BODY CONTENT[^>]*-->/, `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 21.12.2026) -->`);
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
            Dziś jest <strong class="text-white">Dzień ${DAY_NUM}</strong>: dwunasty rozdział Księgi Kapłańskiej, <strong class="text-brand-gold">${READING}</strong>. Zaraz po prawie o czystych i nieczystych pokarmach Bóg zwraca spojrzenie na początek życia ludzkiego: narodziny dziecka, ochronny czas odpoczynku i oczyszczenia matki oraz włączenie syna w przymierze ósmego dnia!
          </p>
          <p>
            Zanim przejdziesz do egzegezy, przeczytaj powoli wszystkie osiem wersetów w przekładzie UBG. Zwróć szczególną uwagę na werset ósmy: jeśli rodziny nie stać na rocznego baranka, Bóg z miłosierdziem przyjmuje dwie synogarlice lub dwa młode gołębie — dokładnie tę samą ofiarę, którą po wiekach złożyli Maria i Józef po narodzinach Pana Jezusa (Łk 2:22–24)!
          </p>
          <a href="/mojabiblia?book=LEV&chapter=12" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`
);

html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Kpł 11:1–47/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=LEV&chapter=11/g, `/mojabiblia?book=LEV&chapter=12`);
html = html.replace(/\/mojabiblia\?book=LEV&amp;chapter=11/g, `/mojabiblia?book=LEV&amp;chapter=12`);
html = html.replace(
  /<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/,
  `<div class="kc-prose-reading">\n${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n\n      <!-- KLUCZE JĘZYKOWE`
);

html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Kpł 11:1–47\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(
  /Poniższe terminy hebrajskie tworzą osnowę teologiczną 11\. rozdziału Księgi Kapłańskiej[\s\S]*?<\/p>/,
  `Poniższe terminy hebrajskie tworzą osnowę teologiczną 12. rozdziału Księgi Kapłańskiej (rodzić jalad, oczyszczenie toharah, czysty taher, obrzezać mul, przymierze berit, baranek kebesz, synogarlica tor, młody gołąb jona, całopalenie olah oraz przebłaganie kafar):</p>`
);
html = html.replace(
  /<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/,
  `<div class="flex flex-wrap gap-2">
          <span class="strong-chip"><span class="strong-id">H3205</span> <span class="strong-orig">יָלַד (jalad)</span> — rodzić, wydać na świat nowe życie jako dar Boga (Kpł 12:2, 5, 7)</span>
          <span class="strong-chip"><span class="strong-id">H2893</span> <span class="strong-orig">טָהֳרָה (toharah)</span> — czas oczyszczenia, regeneracji i powrotu do zgromadzenia (Kpł 12:4–6)</span>
          <span class="strong-chip"><span class="strong-id">H2891</span> <span class="strong-orig">טָהֵר (taher)</span> — czysty i przywrócony do pełnej wspólnoty świątyni (Kpł 12:7–8)</span>
          <span class="strong-chip"><span class="strong-id">H4135</span> <span class="strong-orig">מוּל (mul)</span> — obrzezać ósmego dnia na znak przymierza (Kpł 12:3)</span>
          <span class="strong-chip"><span class="strong-id">H1285</span> <span class="strong-orig">בְּרִית (berit)</span> — przymierze łaski z Abrahamem i pokoleniami Izraela (Rdz 17:12; Kpł 12:3)</span>
          <span class="strong-chip"><span class="strong-id">H3532</span> <span class="strong-orig">כֶּבֶשׂ (kebesz)</span> — roczny baranek ofiary całopalnej (Kpł 12:6, 8)</span>
          <span class="strong-chip"><span class="strong-id">H8449</span> <span class="strong-orig">תּוֹר (tor)</span> — synogarlica, ofiara ubogich przyjęta przez Pana (Kpł 12:6, 8; Łk 2:24)</span>
          <span class="strong-chip"><span class="strong-id">H3123</span> <span class="strong-orig">יוֹנָה (jona)</span> — młody gołąb ofiary oczyszczenia (Kpł 12:6, 8)</span>
          <span class="strong-chip"><span class="strong-id">H5930</span> <span class="strong-orig">עֹלָה (olah)</span> — całopalenie wdzięczności i oddania Bogu (Kpł 12:6, 8)</span>
          <span class="strong-chip"><span class="strong-id">H3722</span> <span class="strong-orig">כָּפַר (kafar)</span> — dokonać przebłagania przez kapłana przed PANEM (Kpł 12:7–8)</span>
        </div>
      </section>

      <!-- THEOLOGICAL EXEGESIS`
);

html = html.replace(/Pięć części studium Kpł 11:1–47 \(45 punktów analitycznych\)/g, `Pięć części studium ${READING} (45 punktów analitycznych)`);
html = html.replace(
  /<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/,
  `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">
        <!-- CZĘŚĆ I -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">I</span>
            NARODZINY ŻYCIA, OCHRONA MATKI I PRZYMIERZE ÓSMEGO DNIA (KPŁ 12:1–3)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>1. Kpł 12:1:</strong> „I PAN przemówił do Mojżesza” — po przepisach o świecie stworzonym Bóg przechodzi do sanktuarium ludzkiego życia i rodziny.</p>
            <p><strong>2. Kpł 12:2:</strong> „Jeśli kobieta pocznie i urodzi chłopca” — macierzyństwo w całej Biblii jest błogosławieństwem (Rdz 1:28; Ps 127:3), a Bóg otacza matkę szczególną troską.</p>
            <p><strong>3. Kpł 12:2:</strong> „będzie nieczysta przez siedem dni; jak w dniach jej odłączenia” — nieczystość rytualna nie jest grzechem moralnym, lecz czasowym zwolnieniem z obowiązków publicznych i kultowych.</p>
            <p><strong>4. Kpł 12:2:</strong> Nawiązanie do upływu krwi przypomina, że krew jest siedliskiem życia (Kpł 17:11), a organizm po porodzie potrzebuje spokoju oraz ochrony.</p>
            <p><strong>5. Kpł 12:2:</strong> W starożytnym świecie taki nakaz chronił kobietę przed natychmiastowym powrotem do ciężkiej pracy w polu i gospodarstwie!</p>
            <p><strong>6. Kpł 12:3:</strong> „A ósmego dnia zostanie obrzezany jego napletek” — w środek prawa o matce Bóg wpisuje znak przymierza Abrahama (Rdz 17:12).</p>
            <p><strong>7. Kpł 12:3:</strong> Najpierw siedem dni stabilizacji noworodka, a dokładnie ósmego dnia — w optymalnym momencie krzepliwości krwi — znak <em>mul</em> (H4135).</p>
            <p><strong>8. Kpł 12:3:</strong> Obrzezanie ósmego dnia następowało jeszcze przed zakończeniem okresu matki: dziecko od początku wchodziło w krąg obietnicy Bożej.</p>
            <p><strong>9. Kpł 12:1–3:</strong> Początek ludzkiego życia w Izraelu łączył mądrą opiekę fizjologiczną ze znakiem przynależności do żywego Boga!</p>
          </div>
        </div>

        <!-- CZĘŚĆ II -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
            CZAS REGENERACJI PO SYNU I PO CÓRCE — MĄDROŚĆ OKRESU OCZYSZCZENIA (KPŁ 12:4–5)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>10. Kpł 12:4:</strong> „Potem ona pozostanie przez trzydzieści trzy dni we krwi swego oczyszczenia” — po siedmiu dniach następuje czas spokojnej rekonwalescencji (razem 40 dni).</p>
            <p><strong>11. Kpł 12:4:</strong> „nie dotknie żadnej świętej rzeczy ani nie wejdzie do świątyni” — matka nie była wygnana z domu ani obozu, lecz zwolniona z podróży i służby w Przybytku!</p>
            <p><strong>12. Kpł 12:4:</strong> Hebrajskie <em>toharah</em> (H2893) opisuje łagodny proces przywracania pełni sił i powrotu do uroczystości zgromadzenia.</p>
            <p><strong>13. Kpł 12:4:</strong> Czterdzieści dni połogu stanowi do dziś naturalny, medycznie potwierdzony czas regeneracji organizmu matki oraz więzi z niemowlęciem!</p>
            <p><strong>14. Kpł 12:5:</strong> „A jeśli urodzi dziewczynkę, będzie nieczysta przez dwa tygodnie... Potem pozostanie przez sześćdziesiąt sześć dni” — łącznie 80 dni ochrony po córce.</p>
            <p><strong>15. Kpł 12:5:</strong> W kulturach starożytnych narodziny dziewczynki bywały niedoceniane; w Prawie Boga matka córki otrzymuje podwójny okres wytchnienia i opieki!</p>
            <p><strong>16. Kpł 12:5:</strong> Ponieważ córka nie przechodziła obrzezania ósmego dnia, dłuższy czas w domu otaczał matkę i dziewczynkę szczególną osłoną rodzinną.</p>
            <p><strong>17. Kpł 12:4–5:</strong> Stwórca uczy dom cierpliwości: najpierw spokojny odpoczynek i troska o niemowlę, a dopiero potem uroczysta podróż do świątyni.</p>
            <p><strong>18. Kpł 12:4–5:</strong> W Bożym ładzie pojawienie się nowego życia zawsze wiąże się z prawną i duchową ochroną najsłabszych!</p>
          </div>
        </div>

        <!-- CZĘŚĆ III -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
            OFIARA WDZIĘCZNOŚCI I PRZEBŁAGANIA PRZED NAMIOTEM ZGROMADZENIA (KPŁ 12:6–7)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>19. Kpł 12:6:</strong> „przyniesie do kapłana przed wejście do Namiotu Zgromadzenia” — droga matki po połogu prowadzi na radosne spotkanie z żywym Bogiem!</p>
            <p><strong>20. Kpł 12:6:</strong> Niezależnie od tego, czy urodził się syn, czy córka, wartość ofiary przed PANEM jest dokładnie taka sama: Bóg jednakowo ceni każde dziecko!</p>
            <p><strong>21. Kpł 12:6:</strong> „rocznego baranka (<em>kebesz</em>, H3532) na całopalenie (<em>olah</em>, H5930)” — dar całkowitej wdzięczności za ocalenie życia i oddanie przyszłości dziecka Bogu.</p>
            <p><strong>22. Kpł 12:6:</strong> „i młodego gołębia lub synogarlicę na ofiarę za grzech (<em>chattat</em>, H2403)” — dlaczego nawet po radosnych narodzinach potrzebna jest ofiara za grzech?</p>
            <p><strong>23. Kpł 12:6:</strong> Macierzyństwo jest darem Boga (Rdz 1:28), lecz każde pokolenie rodzi się w świecie skażonym upadkiem (Ps 51:7; Rz 5:12) i potrzebuje Bożego przebłagania!</p>
            <p><strong>24. Kpł 12:7:</strong> „Ten złoży to w ofierze przed PANEM i dokona za nią przebłagania (<em>kafar</em>, H3722)” — oczyszczenie płynie z ofiary złożonej przez kapłana, nie z własnych zasług.</p>
            <p><strong>25. Kpł 12:7:</strong> „i tak będzie oczyszczona (<em>taher</em>, H2891) od upływu swojej krwi” — kobieta wraca w pełni do radości świątyni i wspólnoty Izraela.</p>
            <p><strong>26. Kpł 12:7:</strong> „Takie jest prawo dla tej, która urodziła chłopca lub dziewczynkę” — każda matka w Izraelu ma zagwarantowany ten sam przystęp do łaski.</p>
            <p><strong>27. Kpł 12:6–7:</strong> Dom i ołtarz łączą się ze sobą: wdzięczność za dar życia najpełniej wyraża się w pokornym zaufaniu Bożemu przebaczeniu!</p>
          </div>
        </div>

        <!-- CZĘŚĆ IV -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
            PRZYWILEJ UBOGICH — DWIE SYNOGARLICE ZAMIAST BARANKA (KPŁ 12:8)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>28. Kpł 12:8:</strong> „A jeśli nie może przynieść baranka, to przyniesie dwie synogarlice lub dwa młode gołębie” — dosłownie: „jeśli jej ręka nie dosięga na baranka”.</p>
            <p><strong>29. Kpł 12:8:</strong> Roczny baranek był dużym wydatkiem dla ubogiej rodziny; synogarlice (<em>tor</em>, H8449) i młode gołębie (<em>jona</em>, H3123) kosztowały zaledwie ułamek ceny!</p>
            <p><strong>30. Kpł 12:8:</strong> Bóg nie mówi ubogim „zapożyczcie się na baranka” ani „czekajcie przed bramą” — On sam obniża wymaganie do dwóch małych ptaków!</p>
            <p><strong>31. Kpł 12:8:</strong> Podobną wrażliwość widzieliśmy w Kpł 5:7, 11 — troska o niezamożnych jest stałą cechą Bożego przymierza (Pwt 15:7–11).</p>
            <p><strong>32. Kpł 12:8:</strong> „jednego na całopalenie, a drugiego na ofiarę za grzech” — mniejsza wartość materialna nie zmniejsza duchowego znaczenia oddania i przebłagania!</p>
            <p><strong>33. Kpł 12:8:</strong> Bóg nigdy nie umniejsza wagi przebaczenia — usuwa jedynie barierę majątkową, by biedny stał przed Nim na równi z bogatym!</p>
            <p><strong>34. Kpł 12:8:</strong> „I kapłan dokona za nią przebłagania i będzie czysta” — wyrok oczyszczenia po dwóch synogarlicach jest absolutnie pełny i ostateczny!</p>
            <p><strong>35. Kpł 12:8:</strong> Ten werset uczy Kościół Chrystusa bezcennej zasady: w Bożym domu nigdy nie wolno oceniać ludzi przez pryzmat zamożności (Jk 2:1–5).</p>
            <p><strong>36. Kpł 12:8:</strong> Kto przynosi Bogu szczerą wdzięczność z tego, co naprawdę ma, odchodzi z pełnią Bożego pokoju i czystości!</p>
          </div>
        </div>

        <!-- CZĘŚĆ V -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
            CHRYSTOCENTRYZM — MARIA, JÓZEF I JEZUS POD PRAWEM (KPŁ 12 → NOWY TESTAMENT)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>37. Łk 2:21:</strong> W ósmym dniu po narodzinach w Betlejem spełnia się Kpł 12:3: obrzezanie Dzieciątka i nadanie imienia Jezus („PAN zbawia”).</p>
            <p><strong>38. Łk 2:22–23:</strong> Po czterdziestu dniach (Kpł 12:2, 4) Maria i Józef przynoszą Jezusa do Jerozolimy, aby wypełnić dni oczyszczenia i stawić pierworodnego przed Panem (Wj 13:2).</p>
            <p><strong>39. Łk 2:24:</strong> „I żeby złożyć ofiarę według tego, co zostało powiedziane w Prawie Pana, parę synogarlic albo dwa gołąbki” — bezpośrednie spełnienie klauzuli ubogich z Kpł 12:8!</p>
            <p><strong>40. Łk 2:24:</strong> Ten szczegół potwierdza skromne warunki materialne rodziny Józefa i Marii w chwili prezentacji Pana w świątyni.</p>
            <p><strong>41. 2 Kor 8:9:</strong> „Znacie bowiem łaskę naszego Pana Jezusa Chrystusa, że będąc bogatym, dla was stał się ubogim, abyście wy zostali ubogaceni jego ubóstwem”!</p>
            <p><strong>42. Ga 4:4–5:</strong> „Bóg posłał swego Syna, zrodzonego z kobiety, zrodzonego pod prawem; Aby wykupił tych, którzy byli pod prawem, abyśmy dostąpili usynowienia”.</p>
            <p><strong>43. Hbr 2:14, 17:</strong> Syn Boży przyjął ciało i krew, aby stać się miłosiernym i wiernym Arcykapłanem dla przebłagania za grzechy ludu.</p>
            <p><strong>44. J 1:29; 1 P 1:18–19:</strong> Maria nie przyniosła rocznego baranka, ponieważ to sam Jezus na jej rękach był jedynym „Barankiem Bożym, który gładzi grzech świata”!</p>
            <p><strong>45. Kol 2:11–12:</strong> W Chrystusie obrzezanie ósmego dnia wypełnia się w obrzezaniu serca i nowym życiu przez wiarę — dostęp do Boga jest darmowy dla każdego!</p>
          </div>
        </div>
        </div>
      </section>

      <!-- ── JEZUS W CENTRUM ── -->`
);

html = html.replace(
  /(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Jezus Chrystus — Ten, Który Wszedł w Ubóstwo Rodziny i Jest Barankiem Bożym
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            <strong>1. Jezus Chrystus — Ten, Który Przyjął Nasze Ubóstwo (Kpł 12:8; Łk 2:24; 2 Kor 8:9):</strong> Król wszechświata narodził się w rodzinie korzystającej z ofiary ubogich, aby żaden człowiek nie czuł się zbyt biedny lub niegodny łaski.
          </p>
          <p>
            <strong>2. Jezus Chrystus — Syn Zrodzony Pod Prawem dla Naszego Wykupienia (Kpł 12:3–6; Ga 4:4–5):</strong> Wypełnił Prawo od ósmego dnia życia, aby wykupić nas spod ciężaru zakonu i podarować usynowienie!
          </p>
          <p>
            <strong>3. Jezus Chrystus — Prawdziwy Baranek Boży Zastępujący Ptaki Cienia (Kpł 12:6–8; J 1:29; 1 P 1:18–19):</strong> To, co Maria złożyła w dwóch synogarlicach jako znak, Jezus wypełnił własną krwią na krzyżu Golgoty!
          </p>
          <p>
            <strong>4. Jezus Chrystus — Miłosierny Arcykapłan Przebłagania (Kpł 12:7; Hbr 2:17):</strong> Kapłan w świątyni ogłaszał czystość rytualną na mocy ofiary zwierząt; Chrystus oczyszcza nasze sumienie na wieki!
          </p>
          <p>
            <strong>5. Jezus Chrystus — Obrońca Matki, Dziecka i Każdego Życia (Kpł 12:2–5; Mk 10:14):</strong> Bóg, który chronił kobiety po porodzie w Izraelu, jako Jezus brał dzieci w ramiona i błogosławił im.
          </p>
          <p>
            <strong>6. Jezus Chrystus — Dawca Duchowego Obrzezania Serca (Kpł 12:3; Kol 2:11–12):</strong> Znak ósmego dnia prowadzi nas do odnowy serca przez wiarę i moc Ducha Świętego w ten grudniowy poniedziałek!
          </p>
          <div class="pt-2">
            <a href="/mojabiblia?book=LEV&chapter=12" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]">
              <i class="fa-solid fa-book-open"></i>
              <span>Czytaj ${READING}</span>
            </a>
          </div>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── SPRAWDŹ W BIBLII ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-magnifying-glass"><\/i>\s*<span>Porównaj wersety we własnym Piśmie Świętym<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── PRAWDA NA DZIŚ ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Sprawdź w Biblii — 12 Wersetów Porównawczych (${READING})
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 12:2–5 → Ps 139:13–14 (Cud poczęcia i narodzin)</strong>: Jak Biblia łączy troskę o czystość z uwielbieniem Boga za dar życia?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 12:3 → Rdz 17:12 (Ósmy dzień przymierza)</strong>: Dlaczego Bóg wyznaczył ósmy dzień na włączenie syna w przymierze Abrahama?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 12:3 → Kol 2:11–12 (Obrzezanie Chrystusa)</strong>: Jak obrzezanie serca w Nowym Przymierzu wypełnia starotestamentowy znak?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 12:6 → Wj 13:2 (Poświęcenie pierworodnego)</strong>: Jak oczyszczenie matki i poświęcenie pierworodnego spotykają się w Łk 2:22–24?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 12:6–7 → Ps 51:7 (Potrzeba oczyszczenia)</strong>: Dlaczego każdy człowiek od narodzin potrzebuje Bożego przebłagania i obmycia?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 12:8 → Kpł 5:7, 11 (Prawo dla niezamożnych)</strong>: Jak w Księdze Kapłańskiej Bóg znosi finansowe bariery dostępu do przebaczenia?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 12:8 → Łk 2:22–24 (Ofiara Marii i Józefa)</strong>: O czym świadczy para synogarlic złożona przez ziemskich rodziców Jezusa?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 12:8 → 2 Kor 8:9 (Bogaty stał się ubogim)</strong>: Jak ubóstwo narodzin Chrystusa staje się źródłem naszego duchowego bogactwa?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 12:6–8 → J 1:29; 1 P 1:18–19 (Baranek Boży)</strong>: Dlaczego jedynie Jezus jest Barankiem niewinnym i nieskalanym?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 12:2–7 → Ga 4:4–5 (Zrodzony pod Prawem)</strong>: Co zyskaliśmy dzięki wejściu Syna Bożego pod Prawo dla naszego wykupienia?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 12:7 → Hbr 2:14, 17 (Kapłan przebłagania)</strong>: Dlaczego Arcykapłan Jezus stał się uczestnikiem naszego ciała i krwi?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 12:8 → Jk 2:1–5 (Godność ubogich)</strong>: Jak Kościół ma przyjmować i szanować ludzi o skromnych środkach materialnych?</div>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          8 Prawd z Dnia ${DAY_NUM} — troska o matkę, rodzinę i ofiara ubogich — co zmienia się w moim patrzeniu
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. Dla Boga nie ma „pomniejszych” stron Biblii: osiem wersetów Kpł 12 odsłania wielką miłość Stwórcy do matki, dziecka i ubogich (Kpł 12:1–8).</strong></p>
          <p>• <strong>2. Macierzyństwo i początek życia zasługują na cierpliwą ochronę, wyciszenie i wsparcie całej rodziny, a nie na pośpiech (Kpł 12:2–5).</strong></p>
          <p>• <strong>3. Moja wartość przed Bogiem nigdy nie zależy od stanu konta — Bóg przyjmuje dwie synogarlice ubogiego z równą łaską jak baranka bogatego (Kpł 12:8).</strong></p>
          <p>• <strong>4. Nawet w najpiękniejszych chwilach życia pamiętam, że potrzebuję Bożego przebłagania i łaski Chrystusa (Kpł 12:6–7).</strong></p>
          <p>• <strong>5. Jezus Chrystus wszedł w skromność ludzkiego domu i pod Prawo, abym nigdy nie myślał, że Bóg jest daleko od moich trosk (Łk 2:24; 2 Kor 8:9).</strong></p>
          <p>• <strong>6. Gdy spotykam młodą rodzinę lub dziecko, modlę się o nich i błogosławię nowe pokolenie mądrością Słowa Bożego (Kpł 12:3).</strong></p>
          <p>• <strong>7. We wspólnocie wiary odrzucam stronniczość wobec ludzi uboższych, naśladując łaskawość mojego Pana (Kpł 12:8; Jk 2:1–5).</strong></p>
          <p>• <strong>8. W ten grudniowy poniedziałek dziękuję Bogu za Jego Syna, prawdziwego Baranka Bożego, który wykupił mnie z niewoli grzechu (Ga 4:4–5; J 1:29)!</strong></p>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Refleksja Osobista — Spójrz w Światło Słowa (${READING})
        </h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Czy zdarzało Ci się omijać krótkie rozdziały takie jak Kpł 12, zanim odkryłeś ich głęboki związek z Ewangelią Jezusa (Łk 2:22–24)?</p>
          <p>2. Czy w Twoim domu młode mamy, rodzice i osoby osłabione mają przestrzeń na odpoczynek i regenerację bez presji (Kpł 12:2–5)?</p>
          <p>3. Czy wierzysz naprawdę, że Bóg słyszy Twoją skromną modlitwę i przyjmuje małe możliwości Twojego serca z taką samą miłością jak wielkie dary (Kpł 12:8)?</p>
          <p>4. Co mówi Twojemu sercu fakt, że Stwórca świata przyszedł na ziemię w rodzinie, której nie było stać na baranka ofiarnego (Łk 2:24; 2 Kor 8:9)?</p>
          <p>5. Czy pamiętasz, by dziękować Bogu za swoich rodziców i dar życia, który otrzymałeś z Jego rąk (Ps 139:13–14)?</p>
          <p>6. Czy nie oceniasz innych ludzi w kościele lub pracy przez pryzmat zamożności zamiast przez serce Boże z Kpł 12:8 i Jk 2:5?</p>
          <p>7. Czy Twoje dzieci, bliscy lub młodsi przyjaciele widzą w Tobie świadectwo przymierza z Bogiem przekazywane z pokolenia na pokolenie (Kpł 12:3)?</p>
          <p>8. Za co konkretnego w swoim domu i historii życia chcesz dziś podziękować Barankowi Bożemu, Jezusowi Chrystusowi (J 1:29)?</p>
        </div>
      $2`
);

html = html.replace(/20 Pytań z Kpł 11 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Kpł 12 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Kpł 11/g, `Po przeczytaniu Kpł 12`);

html = html.replace(
  /(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Przynoszę Bogu Wdzięczne Serce i Ufam Barankowi Bożemu!
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            Dwunasty rozdział Księgi Kapłańskiej pokazuje nam serce Boga, który nie gardzi małą ofiarą, chroni słabszych i posyła własnego Syna w skromne progi ludzkiej rodziny. Dziś w ten poniedziałek przed świętami nie musimy przynosić Bogu kosztownych zasług — wystarczy przyjść z wiarą do Baranka Bożego, który już dokonał pełnego oczyszczenia!
          </p>
          <p>
            Podejmij dziś osobistą decyzję wdzięczności i pokory: podziękuj za dar życia, odpuść porównywanie się z zamożniejszymi i otwórz swoje serce na obecność Chrystusa w Twojej rodzinie!
          </p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">
              „Panie Jezu Chryste! Dziękuję Ci, że nie wzgardziłeś ubóstwem ludzkiego domu i narodziłeś się pod Prawem, aby nas wykupić i oczyścić swoją krwią jako Baranek Boży. W ten poniedziałek przynoszę Ci to, co mam — swoją wdzięczność, prostą wiarę i codzienne sprawy mojej rodziny. Postanawiam szanować każde życie, okazywać troskę słabszym i nigdy nie wątpić, że dla Ciebie liczy się czystość serca!”
            </p>
          </div>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Modlitwa o Wdzięczność za Dar Życia i Pokorę przed Bogiem
        </h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          <p>
            Ojcze Miłosierdzia i Stwórco wszelkiego życia! Dziękujemy Ci za osiem wersetów dwunastego rozdziału Księgi Kapłańskiej, w których ukryłeś tak wielką czułość dla matek, dzieci i rodzin o skromnych środkach.
          </p>
          <p>
            Dziękujemy Ci, że ponad tysiąc lat po nadaniu tego prawa Maria i Józef mogli stanąć w świątyni z parą synogarlic i złożyć w Twoje ręce Tego, który stał się naszym Zbawicielem i prawdziwym Barankiem Bożym.
          </p>
          <p>
            Panie Jezu Chryste, strzeż dzisiaj naszych domów, błogosław młodym rodzicom i osobom samotnym, oczyść nasze sumienia Twoją łaską i naucz nas wdzięczności za każdy dzień życia. Amen!
          </p>
        </div>
      $2`
);
html = html.replace(/<span>Modlitwa na 20 grudnia<\/span>/g, `<span>Modlitwa na 21 grudnia</span>`);

html = html.replace(
  /(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/,
  `$1<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>1. Przeczytaj wszystkie osiem wersetów Kpł 12:1–8 w przekładzie UBG i zapamiętaj werset Kpł 12:8 o ofierze ubogich.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>2. Przeczytaj Łk 2:21–24, Ga 4:4–5, Hbr 2:14–17 oraz 2 Kor 8:9, łącząc Kpł 12 z narodzinami Pana Jezusa Chrystusa.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>3. Zadzwoń lub napisz dziś do swojej mamy, taty albo bliskiej osoby i podziękuj za troskę o Twoje życie.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>4. Pomódl się dzisiaj imiennie za jedną młodą rodzinę, kobietę w ciąży lub mamę wychowującą małe dzieci, prosząc Boga o ochronę.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>5. Zapisz poniżej w swoim dzienniku jedną rzecz, z której możesz okazać dziś dyskretną pomoc osobie żyjącej skromniej od Ciebie.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>6. Podziel się na WhatsAppie lub Tablicy LUMINA odkryciem związku między Kpł 12:8 a Łk 2:24.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 12 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.</span>
          </label>
        $2`
);

html = html.replace(
  /<section class="p-6 rounded-2xl bg-\[#0E121A\][\s\S]*?id="jutro"[\s\S]*?<\/section>/,
  `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
      <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
        JUTRO — 22 GRUDNIA
      </div>
      <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
        DZIEŃ 83 — PRAWO O TRĄDZIE, ROZEZNAWANIU SKAŻENIA I UZDROWICIELU JEZUSIE (Kpł 13:1–59)
      </h3>
      <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4">
        Dzień 83: Jutro we wtorek rozdział o odpowiedzialnej ochronie wspólnoty, cierpliwej obserwacji kapłanów i uzdrawiającej dłoni Jezusa, który dotknął trędowatego i rzekł: „Chcę, bądź oczyszczony!” (Kpł 13:1–59; Mt 8:2–3).
      </p>
      <div class="flex items-center gap-3 flex-wrap">
        <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
          <span>Dostępne od północy (22 grudnia 2026)</span>
        </span>
        <a href="/akademia/kurscodzienny" class="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-amber-300 hover:text-white text-xs font-bold transition min-h-[44px] flex items-center">
          ← Wróć do spisu kursu
        </a>
      </div>
    </section>`
);

const quizData82 = `// ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 12:1–8) ──\n    const QUIZ_DATA = ${JSON.stringify(quizItems.map(({ q, a, c }) => ({ q, a, c })), null, 6)};`;
html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData82);
html = html.replace(/Doskonale! Znasz na wskroś 11\. rozdział Księgi Kapłańskiej!/g, `Doskonale! Znasz na wskroś 12. rozdział Księgi Kapłańskiej!`);
html = html.replace(/kc_day81_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day81'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay81/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 81 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 81 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(
  /new SpeechSynthesisUtterance\("[^"]+"\)/,
  `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Kapłańska 12:8.")`
);
html = html.replace(/Dzień 81/g, `Dzień ${DAY_NUM}`);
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
        opis: 'Kurs Codzienny Pisma Świętego — Dzień 82 (21 grudnia 2026). Księga Kapłańska 12:1–8: Oczyszczenie po narodzinach życia, obrzezanie ósmego dnia oraz ofiara dwóch synogarlic ubogich wypełniona w Łk 2:22–24.',
        tagi: ['lekcja 82', 'oczyszczenie', 'synogarlice', 'ofiara ubogich', 'kpł 12', 'łk 2:24', 'księga kapłańska', 'ubg'],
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

console.log('🎉 Wygenerowano kompletny pakiet Dnia 82 (DOCX, pakiet 5 wersji, 4 Clean URLs, kolejka 2026-12-21)!');
