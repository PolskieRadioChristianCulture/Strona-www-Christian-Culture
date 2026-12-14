#!/usr/bin/env node
/**
 * Generator Dnia 75 Kursu Codziennego „Z Biblią za Pan Brat” (14 grudnia 2026 r., Poniedziałek)
 * KSIĘGA KAPŁAŃSKA — Rozdział 5 (Kpł 5:1–19, UBG-2025)
 *
 * Generuje komplet materiałów według Wytycznych GPT (12 sekcji, 45 pkt egzegetycznych,
 * chrystocentryzm, studium porównawcze, 20 pytań quizu z odpowiedziami, decyzja, modlitwa, 7 zadań)
 * oraz Standardu Antigravity (pakiet 5 wersji rozważań, DOCX na Google Drive i Pulpit,
 * 4 ścieżki Clean URLs w Akademii oraz paczka bufora kolejka-publikacji/kurs-codzienny/2026-12-14/).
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
const DAY_NUM = 75;
const PREV_DAY = 74;
const NEXT_DAY = 76;
const DATE_STR = '2026-12-14';
const DATE_FORMATTED = '14 GRUDNIA 2026 R. (PONIEDZIAŁEK)';
const DATE_SHORT_UPPER = '14 GRUDNIA 2026 • PONIEDZIAŁEK';
const BOOK = 'KSIĘGA KAPŁAŃSKA';
const READING = 'Kpł 5:1–19';
const TITLE = 'OFIARA POKUTNA ZA WINĘ, WYZNANIE GRZECHU I ZADOŚĆUCZYNIENIE Z DODATKIEM PIĄTEJ CZĘŚCI';
const SUBTITLE =
  'Łaska dla każdego sumienia i najuboższych (owca, dwie synogarlice lub garść czystej mąki) oraz zasada naprawy szkody w prawdzie i uczciwości (Kpł 5:1–19)';
const MEMORY_REF = 'Księga Kapłańska 5:5–6 (UBG)';
const MEMORY_VERSE_QUOTE =
  'Jeśli więc jest winny jednej z tych rzeczy, ma wyznać swój grzech; I przyprowadzi PANU ofiarę za przewinienie z powodu swego grzechu, który popełnił: samicę z trzody, owcę albo kozę na ofiarę za grzech, a kapłan dokona za niego przebłagania za jego grzech.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'Piąty rozdział Księgi Kapłańskiej rozwija ofiarę za grzech (Kpł 5:1–13) oraz wprowadza ofiarę za przewinienie / winę (*aszam*, Kpł 5:14–19). Pierwsza część demaskuje grzechy przemilczenia prawdy przez świadka (Kpł 5:1), nieświadomą nieczystość (Kpł 5:2–3) oraz pochopne przysięgi warg (Kpł 5:4), wymagając szczerego wyznania winy (*jadah*, Kpł 5:5) i ukazując zadziwiającą troskę Boga o ubogich: kogo nie stać na owcę lub kozę, przynosi dwie synogarlice albo dwa młode gołębie (Kpł 5:7–10), a najuboższy z ubogich — zaledwie dziesiątą część efy mąki pszennej bez oliwy i kadzidła (Kpł 5:11–13)! Druga część dotyczy szkód w rzeczach poświęconych PANU i nieświadomych przekroczeń przykazań: oprócz barana bez skazy winowajca oddaje całą wartość szkody i dokłada jedną piątą naddatku (Kpł 5:16). W Jezusie Chrystusie (Iz 53:10; Łk 19:8; 1 J 1:9) Bóg daje jednocześnie doskonałą ofiarę za winę (*aszam*) oraz serce gotowe naprawiać krzywdy wobec Boga i ludzi!';

const IMG_FILENAME = 'kc_day_75_ofiara_pokutna_laska_i_zadoscuczynienie.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2026) — Księga Kapłańska 5:1–19 (UBG)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const lev05 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bible/ubg-2025/LEV-005.json'), 'utf8'));
if (!lev05.verses || lev05.verses.length !== 19) {
  throw new Error(`Nieoczekiwana liczba wersetów w LEV-005.json: ${lev05.verses?.length}`);
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const buildVersesParagraphsHtml = () =>
  lev05.verses
    .map((v) => `          <p><sup class="text-amber-400 font-bold mr-1">${v.number}</sup>${escapeHtml(v.text.trim())}</p>`)
    .join('\n');

// ── WERSJA 1 (TTS): ZERO CYFR, ZERO ZNAKÓW MARKDOWNOWYCH ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Siedemdziesiąty Piąty

Czy wiesz, że w piątym rozdziale Księgi Kapłańskiej Bóg dopuścił nawet garść pszennej mąki od najuboższego człowieka jako ważną ofiarę za grzech — byle przyszła z otwartym wyznaniem winy — a przy szkodzie materialnej nakazał dodać jeszcze jedną piątą wartości?

Zatrzymaj się na chwilę w ten poniedziałkowy poranek, czternastego grudnia dwa tysiące dwudziestego szóstego roku. Rozpoczynając nowy tydzień pracy i relacji, pomyśl o sytuacjach, w których człowiek najchętniej chowa głowę w piasek: gdy przemilczy prawdę jako świadek, rzuci pochopną przysięgę bez zastanowienia albo wyrządzi szkodę, licząc, że nikt jej nie zauważy. Tato, dlaczego w piątym rozdziale Księgi Kapłańskiej otwierasz tak czule bramę przebaczenia najbiedniejszym ludziom w obozie, a zarazem uczysz nas odwagi wyznania winy i uczciwego naprawienia krzywdy z naddatkiem piątej części?

Piąty rozdział Księgi Kapłańskiej opisuje najpierw konkretne sytuacje codziennego życia: kto usłyszał przekleństwo i będąc świadkiem przemilczał sprawę w wersecie pierwszym, kto dotknął nieświadomie czegoś nieczystego albo złożył lekkomyślną przysięgę wargami w wersetach od drugiego do czwartego — gdy sobie to uświadomi, ma otwarcie wyznać swój grzech! I spójrz na piękno Bożego miłosierdzia: podstawowym darem była samica z trzody, owca albo koza w wersecie szóstym, ale jeśli kogoś nie było stać na owcę, przynosił dwie synogarlice lub dwa młode gołębie w wersecie siódmym; a jeśli kogoś nie było stać nawet na dwa ptaki, mógł przynieść dziesiątą część efy mąki pszennej bez oliwy i kadzidła w wersetach od jedenastego do trzynastego i słyszał tę samą obietnicę: i będzie mu przebaczony! W drugiej części rozdziału Bóg ustanawia ofiarę za przewinienie, zwaną po hebrajsku aszam: kto uchybił przy rzeczach poświęconych PANU, nie kończy na samych słowach — przynosi barana bez skazy według oszacowania w syklach srebra, oddaje całą wartość szkody i dokłada do tego jedną piątą!

Psychologia sumienia potwierdza, że samo ukrywanie winy paraliżuje zaufanie i odbiera spokój wewnętrzny, natomiast nazwanie prawdy po imieniu i czynna naprawa wyrządzonej krzywdy przynoszą prawdziwe uzdrowienie serca i relacji.

Prawda Nowego Testamentu odsłania w tym rozdziale serce Jezusa Chrystusa! Prorok Izajasz w rozdziale pięćdziesiątym trzecim, wersecie dziesiątym zapowiada Mesjasza dosłownie słowem z naszego rozdziału: Jego dusza złoży się jako aszam — ofiara za przewinienie! Sam Józef i Maryja przynieśli do świątyni parę synogarlic z piątego rozdziału Księgi Kapłańskiej, ponieważ Pan Jezus przyszedł na świat w skromnej rodzinie i zna każdą ludzką troskę. To dlatego Zacheusz po spotkaniu z Jezusem oddaje poczwórnie to, co skrzywdził, a Pan Jezus przez ofiarę krzyża bierze na siebie nasz dług, na który najubożsi nigdy by nie zarobili! W ten grudniowy poniedziałek masz w Chrystusie pełne przebaczenie bez barier finansowych i siłę, by żyć w uczciwości wobec Boga oraz ludzi!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Jeśli więc jest winny jednej z tych rzeczy, ma wyznać swój grzech; I przyprowadzi PANU ofiarę za przewinienie z powodu swego grzechu, który popełnił: samicę z trzody, owcę albo kozę na ofiarę za grzech, a kapłan dokona za niego przebłagania za jego grzech.” (Księga Kapłańska, rozdział piąty, wersety piąty i szósty, UBG)

Zadanie Taktyczne:
Na swoim poniedziałkowym posterunku nie przemilczaj prawdy tam, gdzie Bóg powierzył Ci świadectwo, i nie składaj słów bez pokrycia. Przeczytaj dziś uważnie cały piąty rozdział Księgi Kapłańskiej razem z Księgą Izajasza rozdziałem pięćdziesiątym trzecim wersetem dziesiątym i Ewangelią Łukasza rozdziałem dziewiętnastym wersetem ósmym, wyznaj przed Panem wszelkie zaniedbanie i jeśli komuś wyrządziłeś szkodę słowem lub rzeczą — oddaj i dodaj jeszcze szczere dobro ponad zwykłą miarę.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Ojcze łaski i prawdy, dziękuję Ci za piąty rozdział Księgi Kapłańskiej, który otwiera drogę oczyszczenia najuboższemu z nas, a jednocześnie wzywa do wyznania winy i uczciwego zadośćuczynienia! Przepraszam Cię za chwile milczenia z wygody, za pochopne słowa i każde zaniedbanie w sprawach poświęconych Tobie. Panie Jezu Chryste, Ty stałeś się za nas doskonałą ofiarą za przewinienie; obmyj dziś moje serce, naucz mnie pokory wyznania i daj odwagę naprawiać krzywdy z miłością w tym nowym tygodniu pracy. Tobie chwała na wieki. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Zbuduj dziś swoje życie według wiernego wzoru Pisma Świętego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się światłem Ewangelii z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech PAN prawdy i miłosierdzia błogosławi Ci dzisiaj w każdy poniedziałkowy krok odwagą czystego sumienia, wolnością w Chrystusie i radością budowania uczciwych relacji w domu oraz pracy. Dobrego dnia! Podaj dalej.`;

if (/\d/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDu TTS: Wersja 1 zawiera cyfry!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 75 (14 grudnia 2026 r., Poniedziałek)
📖 Księga Kapłańska 5:1–19: Ofiara Pokutna za Winę, Wyznanie Grzechu i Zadośćuczynienie z Dodatkiem Piątej Części

Czy wiesz, dlaczego Bóg w Kpł 5:11 przyjmował nawet garść mąki pszennej od najuboższych, lecz przy szkodzie wymagał pełnego zwrotu oraz jednej piątej naddatku?

W 75. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) studiujemy 5. rozdział Księgi Kapłańskiej (Kpł 5:1–19: https://polskieradio.cc/mojabiblia?book=LEV&chapter=5). Bóg uczy tu trzech kroków wolności sumienia: szczerego wyznania winy (Kpł 5:5 — gdy ktoś zataił świadectwo z w. 1, dotknął nieczystości z w. 2–3 lub pochopnie przysiągł w w. 4), otwartej łaski bez barier majątkowych (owca lub koza w w. 6 → dwie synogarlice lub dwa gołębie w w. 7 → dziesiąta część efy mąki w w. 11!) oraz ofiary za przewinienie (*aszam*, Kpł 5:14–19) z naprawą szkody i dołożeniem jednej piątej (Kpł 5:16). To proroctwo Izajasza 53:10 o Jezusie jako doskonałej ofierze za winę!

Jezus mówi dziś do Ciebie:
• „Jeśli więc jest winny jednej z tych rzeczy, ma wyznać swój grzech; I przyprowadzi PANU ofiarę za przewinienie z powodu swego grzechu, który popełnił: samicę z trzody, owcę albo kozę na ofiarę za grzech, a kapłan dokona za niego przebłagania za jego grzech.” (Kpł 5:5–6, UBG)
• „Jeśli wyznajemy nasze grzechy, Bóg jest wierny i sprawiedliwy, aby nam przebaczyć grzechy i oczyścić nas z wszelkiej nieprawości.” (1 J 1:9, UBG)

Zadanie Taktyczne:
• Czytaj: Kpł 5:1–19 oraz Iz 53:10, Łk 2:24, Łk 19:8 i 1 J 1:9.
• Wierz: Ubóstwo nigdy nie zamyka drzwi do Boga — Jezus spłacił dług naszej winy w pełni jako nasz *aszam*.
• Działaj: Zacznij poniedziałek w prawdzie, przeproś za przeoczoną winę, napraw zaległą szkodę i dołóż piątej części dobroci ponad miarę.

Studiuj pełny tekst UBG, 10 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-75

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 75 (Kpł 5:5–6): „Jeśli więc jest winny jednej z tych rzeczy, ma wyznać swój grzech; I przyprowadzi PANU ofiarę za przewinienie...” Czytaj Kpł 5:1–19: polskieradio.cc/akademia/kurscodzienny/dzien-75`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi dziedziniec Przybytku w ciepłym porannym świetle: para białych synogarlic, gliniana misa z najczystszą mąką pszenną bez oliwy i kadzidła oraz mosiężna waga świątynna z odważnikami srebra i oddzieloną piątą częścią przy ołtarzu miedzianym. Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 75: OFIARA POKUTNA ZA WINĘ, WYZNANIE GRZECHU I ZADOŚĆUCZYNIENIE (KPŁ 5:1–19)”.

[INTRO: OD UKRYWANIA WINY DO OTWARTEJ PRAWDY]
Noemi: Błogosławionego poniedziałkowego poranka! Witamy serdecznie wszystkich widzów Christian Culture TV w siedemdziesiątym piątym dniu naszego kursu „Z Biblią za Pan Brat”! Wczoraj w czwartym rozdziale Księgi Kapłańskiej widzieliśmy cztery kręgi odpowiedzialności i krew na rogach ołtarza, a dziś otwieramy rozdział piąty — niezwykle praktyczne Boże słowo na początek nowego tygodnia pracy!
Sara: Witaj Noemi, witamy Was wszystkich! Dzisiaj w Kpł 5 Bóg dotyka grzechów, o których na co dzień łatwo mówimy „to nic takiego”: milczenia świadka, nieświadomej nieczystości oraz lekkomyślnych obietnic! A odpowiedzią jest piękne słowo z wersetu piątego: *jadah* — otwarte wyznanie winy!

[ANALIZA PROBLEMOWA: ŁASKA BEZ BARIER MAJĄTKOWYCH I ZADOŚĆUCZYNIENIE + 1/5]
Noemi: Spójrzmy na dwie niesamowite rzeczy w tym rozdziale! Po pierwsze: troska Boga o ubogich w wersetach od szóstego do trzynastego! Zwykle składano owcę lub kozę (w. 6), ale jeśli kogoś nie było na nią stać, przynosił dwie synogarlice lub dwa gołębie (w. 7) — tak jak później Józef i Maryja w Łk 2:24! A gdyby ktoś nie miał nawet na ptaki, mógł przynieść zaledwie dziesiątą część efy czystej mąki bez oliwy i kadzidła (w. 11), i słyszał tę samą obietnicę z wersetu trzynastego: „i będzie mu przebaczony”!
Sara: A po drugie: ofiara za przewinienie (*aszam*) w wersetach od czternastego do dziewiętnastego! Gdy człowiek wyrządził szkodę przy rzeczach poświęconych PANU, nie wystarczyło powiedzieć „przepraszam”. Przynosił barana bez skazy, oddawał całą wartość szkody i dokładał jedną piątą — czyli dwadzieścia procent naddatku (Kpł 5:16)!
Noemi: Bóg nie oddziela duchowego przebaczenia od uczciwego naprawienia krzywdy! Gdy pojednujesz się z Bogiem, chcesz też oddać dług z naddatkiem dobra — dokładnie tak jak Zacheusz w Łk 19:8!

[SŁOWO ROZKAZU: JEZUS CHRYSTUS — NASZA OFIARA ZA PRZEWINIENIE (*ASZAM*)]
Sara: W Księdze Izajasza 53:10 prorok zapowiada Mesjasza dokładnie tym samym hebrajskim słowem z naszego rozdziału: Jego dusza złoży się jako *aszam* — ofiara za przewinienie!
Noemi: Jezus zapłacił dług, na który najuboższy człowiek nigdy by nie zapracował, abyśmy w 1 J 1:9 mogli śmiało wyznawać grzechy i chodzić w wolności czystego sumienia!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jak przeżyć piąty rozdział Księgi Kapłańskiej w ten poniedziałek?
• Czytaj: cały rozdział Kpł 5:1–19 oraz Iz 53:10, Łk 19:8 i 1 J 1:9.
• Wierz: ubóstwo ani przeszłe zaniedbania nie zamykają drzwi przed Bożą łaską — Jezus jest Twoim *aszam*!
• Działaj: nie przemilczaj prawdy tam, gdzie masz być świadkiem, dotrzymaj danego słowa i napraw dziś choć jedną zaległą sprawę z naddatkiem serca!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się razem! Ojcze łaski i prawdy, dziękujemy Ci za piąty rozdział Księgi Kapłańskiej, który z jednej strony pochyla się nad najuboższym człowiekiem, a z drugiej uczy nas uczciwej naprawy szkód!
Noemi: Panie Jezu Chryste, Ty jesteś naszą doskonałą ofiarą za przewinienie! Wyznajemy Ci nasze przemilczenia, pochopne słowa i zaniedbania. Obmyj nasze sumienia i daj nam odwagę czynić dobro z nadmiarem w tym tygodniu pracy. W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech poniedziałek zacznie się dla Was od pokoju czystego sumienia i radości w Jezusie Chrystusie!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro w siedemdziesiątym szóstym dniu kursu otworzymy szósty rozdział Księgi Kapłańskiej o zadośćuczynieniu bliźniemu i nieustającym ogniu na ołtarzu!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: OFIARA POKUTNA (*ASZAM*), ŁASKA BEZ BARIER MAJĄTKOWYCH I ETYKA ZADOŚĆUCZYNIENIA + 1/5 — KSIĘGA KAPŁAŃSKA 5
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 14 grudnia 2026 r.

Piąty rozdział Księgi Kapłańskiej (Kpł 5:1–19) jest jednym z najgłębszych świadectw biblijnego prawa łączącego wrażliwość społeczną na najuboższych z bezkompromisową uczciwością moralną. Z jednej strony tekst rozwija procedurę ofiary za grzech w sytuacjach codziennych uchybień (Kpł 5:1–13), otwierając przystęp do przebłagania nawet najbiedniejszym poprzez garść czystej mąki; z drugiej zaś wprowadza odrębną instytucję ofiary za przewinienie / winę (*aszam*, Kpł 5:14–19), w której warunkiem pokoju jest pełna restytucja powiększona o jedną piątą wartości szkody.

1. Grzech przemilczenia, pochopne przysięgi i obowiązek wyznania (*jadah*, Kpł 5:1–5)
> „Jeśli więc jest winny jednej z tych rzeczy, ma wyznać swój grzech;” — Księga Kapłańska 5:5 (UBG)

Rozdział otwierają trzy konkretne przykłady winy: świadek, który usłyszał przekleństwo lub wezwanie do złożenia świadectwa i je zataił (Kpł 5:1); osoba, która nieświadomie dotknęła nieczystości zwierzęcej lub ludzkiej i dowiedziała się o tym później (Kpł 5:2–3); oraz człowiek rzucający lekkomyślną przysięgę wargami (*bata*, H981) bez rozwagi (Kpł 5:4). W każdym z tych przypadków duchowy powrót do pokoju zaczyna się od otwartego wyznania winy (*jadah*, יָדָה, Strong H3034) zamiast chowania błędu pod pozorami pobożności (por. Ps 32:5; 1 J 1:9).

2. Stopniowanie daru ofiarnego — od owcy po garść mąki najuboższego (Kpł 5:6–13)
> „A jeśli nie stać go na dwie synogarlice lub dwa młode gołębie, niech ten, który zgrzeszył, przyniesie na swoją ofiarę dziesiątą część efy mąki pszennej na ofiarę za swój grzech. Nie naleje jednak na nią oliwy ani nie położy na nią kadzidła, gdyż jest to ofiara za grzech.” — Księga Kapłańska 5:11 (UBG)

Prawo Mojżeszowe wprowadza tu przełomową zasadę równości duchowej ponad podziałami majątkowymi. Podstawową ofiarą była samica z trzody — owca lub koza (Kpł 5:6). Dla mniej zamożnych przewidziano dwie synogarlice (*tor*, H8449) lub dwa młode gołębie — przy czym pierwszego ptaka składano za grzech przed całopaleniem (Kpł 5:7–10; właśnie z tego przepisu skorzystali Józef i Maryja w Łk 2:24). Dla najbiedniejszych dopuszczono dziesiątą część efy czystej mąki pszennej (*solet*, H5560) — celowo bez radosnej oliwy i kadzidła z Kpł 2, aby podkreślić powagę skruchy. Niezależnie od wielkości daru końcowy werdykt brzmiał identycznie: „i będzie mu przebaczony” (*salach*, H5545).

3. Ofiara za przewinienie (*aszam*), naddatek jednej piątej (*chamiszit*) i wypełnienie w Chrystusie (Kpł 5:14–19; Iz 53:10)
> „I odda kapłanowi za to, czym przewinił przy rzeczach poświęconych, i dołoży do tego jedną piątą. I kapłan dokona za niego przebłagania baranem, będącym ofiarą za przewinienie, a będzie mu przebaczone.” — Księga Kapłańska 5:16 (UBG)

Druga część rozdziału wprowadza hebrajski termin *aszam* (אָשָׁם, Strong H817) — ofiarę za przewinienie, związaną z naruszeniem świętej własności PANA lub nieświadomym uchybieniem przykazaniom (Kpł 5:14–19). Wymagała ona barana bez skazy oszacowanego w syklach srebra według sykla świątynnego, zwrotu szkody oraz dołożenia jednej piątej (*chamiszit*, H2549 = 20%) jako realnego zadośćuczynienia. W proroczym proroctwie sługi Pańskiego Izajasz użył dokładnie tego samego terminu *aszam*, ogłaszając, że Mesjasz złoży Swoją duszę jako ofiarę za przewinienie (Iz 53:10). W Ewangelii Łukasza 19:8 przemieniony Zacheusz dobrowolnie przekracza normę 1/5, oddając pokrzywdzonym aż poczwórnie — dowodząc, że prawdziwe spotkanie z Chrystusem rodzi zarówno pokój sumienia, jak uczciwą naprawę relacji.

📌 PODSUMOWANIE REDAKCYJNE CCN:
Księga Kapłańska 5:1–19 łączy najczulszą łaskę wobec ubogich z najwyższym standardem odpowiedzialności za prawdę i cudzą własność. W Jezusie Chrystusie (*aszam*, Iz 53:10) każdy ma otwarty dostęp do przebaczenia, a jednocześnie zostaje wezwany do życia w uczciwości i czynnym pojednaniu.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

// ── QUIZ: 20 PYTAŃ Z KPŁ 5:1–19 (100% ZGODNE Z UBG-2025) ──
const quizItems = [
  { q: '1. O jakim grzechu zaniechania mówi otwierający rozdział werset Kpł 5:1?', a: ['O spożyciu chleba bez obmycia rąk', 'Gdy ktoś usłyszał przekleństwo i będąc świadkiem lub wiedząc o tym, nie oznajmił prawdy', 'O niezłożeniu dziesięciny ze srebra w świątyni', 'O pracy podczas nocy paschalnej'], c: 1, note: 'Kpł 5:1 mówi o świadku, który widział lub dowiedział się o sprawie, a tego nie oznajmił.' },
  { q: '2. Jakich dwóch sytuacji nieczystości dotyczą wersety Kpł 5:2–3?', a: ['Budowy kamiennych murów obozu', 'Nieświadomego dotknięcia padliny nieczystego zwierzęcia lub jakiejkolwiek nieczystości ludzkiej, gdy potem się o tym dowie', 'Picia wina przed wejściem do Namiotu', 'Podróży w dzień szabatu'], c: 1, note: 'Kpł 5:2–3 wskazuje na nieświadome dotknięcie nieczystości zwierzęcej lub ludzkiej.' },
  { q: '3. Przed czym ostrzega Kpł 5:4 w mowie człowieka?', a: ['Przed śpiewaniem psalmów o poranku', 'Przed pochopną przysięgą wypowiedzianą wargami — że źle lub dobrze uczyni — bez pełnej świadomości', 'Przed nauczaniem Tory starszych', 'Przed modlitwą dziękczynną przy ołtarzu'], c: 1, note: 'Kpł 5:4 dotyczy pochopnej przysięgi wypowiedzianej wargami, gdy człowiek później ją sobie uświadomi.' },
  { q: '4. Co według Kpł 5:5 musiał uczynić winowajca jednej z tych rzeczy, zanim złożył ofiarę?', a: ['Zachować milczenie przez siedem dni', 'Wyznawać otwarcie swój grzech', 'Opuścić obóz Izraela na miesiąc', 'Zapłacić karę w miedzi bez wyznania'], c: 1, note: 'Kpł 5:5: „Jeśli więc jest winny jednej z tych rzeczy, ma wyznać swój grzech”.' },
  { q: '5. Jakie podstawowe zwierzę z trzody wymienia Kpł 5:6 jako ofiarę za grzech?', a: ['Dorosłego wołu ze stada', 'Samicę z trzody — owcę albo kozę na ofiarę za grzech', 'Dzikiego jelenia z gór', 'Barana dwuletniego z kadzidłem'], c: 1, note: 'Kpł 5:6 wymienia samicę z trzody, owcę albo kozę.' },
  { q: '6. Co Bóg dopuścił w Kpł 5:7 dla człowieka, którego nie było stać na owcę?', a: ['Wykluczenie ze wspólnoty aż do następnego roku', 'Dwie synogarlice lub dwa młode gołębie: jednego na ofiarę za grzech, a drugiego na całopalenie', 'Złoty pierścień złożony w skarbcu', 'Jedynie post o wodzie przez siedem dni'], c: 1, note: 'Kpł 5:7 obniża próg ofiary dla uboższych do dwóch synogarlic lub dwóch młodych gołębi.' },
  { q: '7. W jakiej kolejności kapłan składał dwa ptaki w Kpł 5:8–10 i co robił z głową pierwszego?', a: ['Najpierw całopalenie, potem ofiarę za grzech po odcięciu głowy', 'Najpierw ofiarę za grzech — ukręcając głowę przy szyi bez jej oddzielania — a drugiego na całopalenie', 'Wypuszczał pierwszego ptaka na pustynię', 'Spalał oba ptaki razem poza obozem'], c: 1, note: 'Kpł 5:8–10: najpierw ofiara za grzech (głowa ukręcona przy szyi, lecz nie oddzielona), potem całopalenie.' },
  { q: '8. Co kapłan czynił z krwią ptaka ofiarnego według Kpł 5:9?', a: ['Wylewał ją przed bramą obozu', 'Pokropił krwią ścianę ołtarza, a resztę krwi wycisnął u podstawy ołtarza', 'Zanosił ją do Namiotu Mojżesza', 'Mieszał ją z oliwą i mąką'], c: 1, note: 'Kpł 5:9: pokropienie ściany ołtarza i wyciśnięcie reszty krwi u podstawy ołtarza.' },
  { q: '9. Jakie jeszcze prostsze rozwiązanie przewidział Bóg w Kpł 5:11 dla najuboższych, których nie stać nawet na dwa ptaki?', a: ['Zwolnienie z obowiązku wyznania grzechu', 'Dziesiątą część efy mąki pszennej na ofiarę za swój grzech', 'Kamień polny z potoku', 'Gałązkę oliwną z pola'], c: 1, note: 'Kpł 5:11 dopuszcza 1/10 efy mąki pszennej jako ofiarę za grzech.' },
  { q: '10. Czego NIE wolno było dodawać do mąki w ofierze za grzech z Kpł 5:11 i dlaczego?', a: ['Wody ani soli, gdyż to dar podróżny', 'Oliwy ani kadzidła — „gdyż jest to ofiara za grzech”', 'Ziarna jęczmiennego, bo należy do lewitów', 'Popiołu z ołtarza'], c: 1, note: 'Kpł 5:11 zakazuje oliwy i kadzidła, odróżniając ją od radosnej ofiary pokarmowej (Kpł 2).' },
  { q: '11. Co działo się z mąką najuboższego po przyniesieniu do kapłana (Kpł 5:12–13)?', a: ['Mąkę rozrzucano poza obozem na wietrze', 'Kapłan nabierał pełną garść jako pamiątkę i spalał na ołtarzu, reszta była dla kapłana, a grzech był przebaczony', 'Zwracano całą mąkę bez spalania', 'Zakopywano ją pod progiem świątyni'], c: 1, note: 'Kpł 5:12–13: pełna garść jako pamiątka na ołtarzu, reszta dla kapłana i pewność przebaczenia.' },
  { q: '12. Kogo dotyczy nowa część rozdziału zaczynająca się w Kpł 5:14–15?', a: ['Wyłącznie cudzoziemców spoza obozu', 'Kogoś, kto popełnił przewinienie i zgrzeszył nieświadomie przy rzeczach poświęconych PANU', 'Jedynie dowódców wojska przed bitwą', 'Wyłącznie pasterzy bydła na pustyni'], c: 1, note: 'Kpł 5:15 wprowadza ofiarę za przewinienie (*aszam*) przy rzeczach poświęconych PANU.' },
  { q: '13. Jakie zwierzę oraz jaką wycenę nakazuje Kpł 5:15 przy ofierze za przewinienie?', a: ['Kozę samicę bez wyceny', 'Barana bez skazy z trzody oraz oszacowanie w syklach srebra według sykla świątynnego', 'Dwa gołębie z gniazda', 'Młodego cielca z pola'], c: 1, note: 'Kpł 5:15 wymaga barana bez skazy oraz oszacowania w syklach srebra według sykla świątynnego.' },
  { q: '14. Co oprócz zwrotu wartości szkody należało dołożyć w Kpł 5:16?', a: ['Jedną dziesiątą', 'Jedną piątą (20%) wartości szkody', 'Siedmiokrotną wartość w złocie', 'Nic ponad zwrot samej szkody'], c: 1, note: 'Kpł 5:16: „odda kapłanowi za to, czym przewinił przy rzeczach poświęconych, i dołoży do tego jedną piątą”.' },
  { q: '15. Na czym polega szczególny akcent hebrajskiego terminu *aszam* (Kpł 5:14–19) w porównaniu z samym *chattat*?', a: ['*Aszam* podkreśla dług, wyrządzoną szkodę i konieczność realnej restytucji z naddatkiem', 'W *aszam* nie wolno było wyznawać grzechu', '*Aszam* dotyczyło wyłącznie świąt żniw', 'Oba słowa oznaczają wyłącznie post'], c: 0, note: '*Aszam* (H817) łączy oczyszczenie przed Bogiem z wymierną naprawą szkody.' },
  { q: '16. Co ogłaszają wersety Kpł 5:17–19 o człowieku, który przekroczył nieświadomie którekolwiek z przykazań PANA?', a: ['Nieświadomość całkowicie znosi winę bez potrzeby ofiary', 'Staje się winny i obciążony nieprawością, lecz przez barana bez skazy otrzymuje przebłaganie i przebaczenie', 'Nie ma już powrotu do wspólnoty Izraela', 'Odpowiada wyłącznie przed starszyzną miasta'], c: 1, note: 'Kpł 5:17–19 pokazuje powagę nawet nieświadomej winy i pełną skuteczność przebłagania.' },
  { q: '17. Kto w Ewangelii Łukasza 2:24 skorzystał z prawa uboższych opisanego w Kpł 5:7?', a: ['Królowa Saby w Jerozolimie', 'Maryja i Józef przynoszący parę synogarlic lub dwa młode gołębie w świątyni', 'Setnik rzymski w Kafarnaum', 'Faryzeusz Nikodem'], c: 1, note: 'Łk 2:24 (por. Kpł 12:8 i Kpł 5:7) pokazuje skromny status rodziny ziemskiej Jezusa.' },
  { q: '18. Jakie proroctwo Księgi Izajasza 53:10 używa tego samego hebrajskiego słowa *aszam* z Kpł 5?', a: ['Opis budowy świątyni Salomona', 'Zapowiedź, że dusza Mesjasza złoży siebie jako ofiarę za przewinienie (*aszam*), spłacając nasz dług', 'Prawo o dziesięcinie ze zboża', 'Pieśń o przejściu przez Jordan'], c: 1, note: 'Iz 53:10 wprost określa Sługę Pańskiego hebrajskim terminem *aszam*.' },
  { q: '19. Która postać Nowego Testamentu (Łk 19:8) poszła jeszcze dalej niż zasada jednej piątej naddatku z Kpł 5:16?', a: ['Poncjusz Piłat', 'Zacheusz celnik, obiecujący oddać skrzywdzonym poczwórnie i rozdać połowę majątku', 'Annash arcykapłan', 'Król Agryppa'], c: 1, note: 'Zacheusz oddał poczwórnie — żywa ilustracja serca przemienionego łaską.' },
  { q: '20. Jakie dwie główne prawdy płyną z Kpł 5:1–19 na nowy tydzień?', a: ['Tylko zamożni mogą uzyskać przebaczenie', 'Bóg otwiera łaskę nawet najuboższemu przez wyznanie winy i ofiarę Chrystusa, a od przebaczonego człowieka oczekuje uczciwej naprawy szkód', 'Wystarczy zataić błąd przed ludźmi', 'Nie wolno nikomu naprawiać dawnych krzywd'], c: 1, note: 'Łaska bez barier majątkowych (w. 6–13) i etyka uczciwego zadośćuczynienia z naddatkiem (w. 16).' },
];

// ── PEŁNA LEKCJA 12-SEKCYJNA DO PLIKU WORD (.DOCX) & ARCHIWUM TEKSTOWEGO ──
const lessonDocxText = `Z BIBLIĄ ZA PAN BRAT — DZIEŃ ${DAY_NUM}
KSIĘGA KAPŁAŃSKA: ${READING} (UBG-2025)
${TITLE}
${DATE_FORMATTED}

TEKST PAMIĘCIOWY:
${MEMORY_VERSE}

MYŚL PRZEWODNIA:
${THEME}

ZANIM OTWORZYSZ BIBLIĘ
Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie 66 ksiąg Biblii — miesiąc po miesiącu, księga po księdze, każdego dnia jeden fragment Pisma.
Dziś jest Dzień ${DAY_NUM}: ${BOOK}, ${READING}. Zanim przejdziesz do komentarza, przeczytaj powoli dziewiętnaście wersetów piątego rozdziału Księgi Kapłańskiej w przekładzie UBG. Zwróć uwagę na trzy codzienne rodzaje grzechów z w. 1–4, obowiązek otwartego wyznania winy (w. 5), stopniowanie darów dla ubogich (owca → synogarlice → garść mąki, w. 6–13) oraz zasadę naprawienia szkody powiększonej o jedną piątą w ofierze za przewinienie (*aszam*, w. 14–19).

TEKST PISMA ŚWIĘTEGO (${READING} — UBG-2025)
${lev05.verses.map((v) => `${v.number}. ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (${READING})
• H817 — אָשָׁם (aszam): wina, dług przewinienia oraz ofiara za przewinienie wymagająca restytucji (Kpł 5:6, 7, 15, 16, 18, 19; Iz 53:10)
• H3034 — יָדָה (jadah): wyznać grzech otwarcie i szczerze przed Bogiem w prawdzie (Kpł 5:5; Ps 32:5)
• H2930 — טָמֵא (tame): nieczystość rytualna lub moralna zaciągnięta nawet nieświadomie (Kpł 5:2, 3)
• H981 — בָּטָא (bata): mówić pochopnie, rzucać lekkomyślną przysięgę wargami (Kpł 5:4)
• H8449 — תֹּר (tor): synogarlica — przystępny dar ofiarny dla uboższej rodziny (Kpł 5:7, 11; Łk 2:24)
• H5560 — סֹלֶת (solet): najczystsza mąka pszenna — dar najuboższego bez oliwy i kadzidła (Kpł 5:11)
• H352 — אַיִל (ajil): baran bez skazy składany przy ofierze za przewinienie (Kpł 5:15, 16, 18)
• H6944 — קֹדֶשׁ (kodesz): rzeczy święte, poświęcone PANU oraz sykiel świątynny (Kpł 5:15, 16)
• H2549 — חֲמִישִׁית (chamiszit): jedna piąta (20%) dokładana do zwrotu wyrządzonej szkody (Kpł 5:16)
• H5545 — סָלַח (salach): Boże odpuszczenie i przebaczenie winy (Kpł 5:10, 13, 16, 18)

ANALIZA EGZEGETYCZNA: 5 CZĘŚCI — 45 PUNKTÓW STUDIUM (KPŁ 5:1–19)

CZĘŚĆ I — GRZECH PRZEMILCZENIA, NIECZYSTOŚĆ, POCHOPNE PRZYSIĘGI I WYZNANIE WINY (KPŁ 5:1–5)
1. Kpł 5:1: „usłyszał przekleństwo i był tego świadkiem... a tego nie oznajmił” — Bóg nazywa grzechem bierne zatajenie prawdy tam, gdzie wezwano Cię na świadka; milczenie z wygody bywa współudziałem w krzywdzie!
2. Kpł 5:1: „będzie obciążony nieprawością” — odpowiedzialność za wspólnotę nakazuje uczciwie stawać po stronie prawdy (por. Prz 29:24; Ef 4:25).
3. Kpł 5:2: „dotknął czegoś nieczystego... a nie jest tego świadomy” — skażenie z otoczenia dotyka człowieka nawet wtedy, gdy nie szukał zła celowo, i wymaga oczyszczenia po uświadomieniu.
4. Kpł 5:3: „dotknął jakiejkolwiek nieczystości ludzkiej... a potem się o tym dowie, będzie winny” — gdy światło Słowa lub sumienie odkryje ukryty brud, nie wolno zbywać go wzruszeniem ramion.
5. Kpł 5:4: „przysiągł, mówiąc wargami... a nie jest tego świadomy” — hebr. *bata* (H981) opisuje słowa rzucone na wiatr pod wpływem emocji lub próżności (por. Mt 5:33–37; Koh 5:4–5).
6. Kpł 5:4: Bóg traktuje poważnie nawet obietnicę złożoną nieuważnie — chrześcijanin waży swoje słowa i szanuje dane słowo (Ps 15:4).
7. Kpł 5:5: „Jeśli więc jest winny jednej z tych rzeczy, ma wyznać swój grzech” — hebr. *jadah* (H3034) to pierwszy, niezastąpiony próg łaski: koniec wymówek i nazywanie winy po imieniu!
8. Kpł 5:5: Bez osobistego wyznania grzechu żadna zewnętrzna ceremonia nie uzdrawia sumienia (Prz 28:13; Ps 32:3–5).
9. Kpł 5:1–5: Zauważ jedność rozdziału: od winy w sądzie (w. 1), przez nieczystość codzienności (w. 2–3), aż po mowę ust (w. 4) — całe życie podlega światłu Bożej prawdy!

CZĘŚĆ II — STOPNIOWANIE ŁASKI: OWCA, KOZA LUB PARA PTAKÓW DLA UBOGICH (KPŁ 5:6–10)
10. Kpł 5:6: „przyprowadzi PANU ofiarę za przewinienie... samicę z trzody, owcę albo kozę” — podstawowy dar pojednania wymagał kosztu i przypominał o ciężarze winy.
11. Kpł 5:6: „a kapłan dokona za niego przebłagania” — sam grzesznik wyznaje winę, lecz przebłagania dokonuje wyznaczony pośrednik przed PANEM.
12. Kpł 5:7: „A jeśli nie stać go na owcę, niech przyniesie PANU... dwie synogarlice lub dwa młode gołębie” — Bóg nigdy nie buduje barier finansowych na drodze do przebaczenia!
13. Kpł 5:7: „jednego na ofiarę za grzech, a drugiego na całopalenie” — niezwykle ważna kolejność teologiczna: najpierw usunięcie winy (ofiara za grzech), dopiero potem radosne oddanie życia Bogu (całopalenie)!
14. Kpł 5:8: „najpierw złoży to, co ma być na ofiarę za grzech, i ukręci jego głowę przy szyi, ale jej nie oddzieli” — poszanowanie drobnego daru ubogiego przy ołtarzu jest tak samo staranne jak przy wielkim cielcu.
15. Kpł 5:9: „pokropi krwią... ścianę ołtarza, a resztę krwi wyciśnie u podstawy ołtarza” — nawet kilka kropel krwi ptaka świadczy o świętości życia i konieczności przebłagania (Hbr 9:22).
16. Kpł 5:10: „Drugiego zaś złoży jako całopalenie według przepisu” — po wyznaniu i przebłaganiu uboższy wierzący staje przed PANEM w pełni oddania na równi z najbogatszym!
17. Kpł 5:10: „i będzie mu przebaczony” (*salach*, H5545) — Bóg pieczętuje skromną ofiarę pełnym słowem uniewinnienia!
18. Kpł 5:7–10: To właśnie z tego przepisu skorzystali Józef i Maryja po narodzinach Pana Jezusa (Łk 2:24) — Syn Boży narodził się w rodzinie korzystającej z łaski dla ubogich!

CZĘŚĆ III — GARŚĆ MĄKI NAJUBOŻSZEGO I RÓWNOŚĆ ŁASKI PRZED OŁTARZEM (KPŁ 5:11–13)
19. Kpł 5:11: „A jeśli nie stać go na dwie synogarlice... niech przyniesie... dziesiątą część efy mąki pszennej” — ok. 2 litry zwykłej mąki codziennego chleba dawały dostęp do przebaczenia najbiedniejszym z biednych!
20. Kpł 5:11: „Nie naleje jednak na nią oliwy ani nie położy na nią kadzidła, gdyż jest to ofiara za grzech” — brak radosnej oliwy i pachnącego kadzidła (z Kpł 2) odróżniał akt skruchy za grzech od świątecznego dziękczynienia!
21. Kpł 5:11: Nawet bez przelewu krwi własnego ptaka dar najuboższego spala się na płonącym już krwawym ołtarzu całopalenia — każda łaska opiera się na krwi Baranka!
22. Kpł 5:12: „kapłan nabierze z niej pełną garść jako pamiątkę i spali ją na ołtarzu” — pamięć Boża nie gardzi garścią mąki biedaka, gdy niesie ją skruszone serce (Ps 51:19).
23. Kpł 5:13: „I kapłan dokona za niego przebłagania... i będzie mu przebaczony” — identyczne zapewnienie jak po cielcu kapłana w Kpł 4!
24. Kpł 5:13: „Reszta zaś będzie dla kapłana, jak przy ofierze pokarmowej” — Bóg jednocześnie chroni utrzymanie sług świątyni i godność ubogiego ofiarodawcy.
25. Kpł 5:6–13: Trzy progi majątkowe (owca → gołębie → mąka) uczą Kościół, że zbawienie nie zależy od zamożności, lecz od prawdy serca!
26. Kpł 5:11–13: Bóg żąda od każdego jedynie według tego, co posiada, nigdy ponad miarę — jednocześnie nie zwalnia z osobistego uznania winy przed PANEM (2 Kor 8:12).
27. Kpł 5:1–13: Pierwsza część rozdziału zamyka naukę o ofierze za grzech bezcenną prawdą: nikt w Izraelu nie może powiedzieć „jestem za biedny na Boże miłosierdzie”!

CZĘŚĆ IV — OFIARA ZA PRZEWINIENIE (*ASZAM*) I NAPRAWA SZKODY PLUS PIĄTA CZĘŚĆ (KPŁ 5:14–19)
28. Kpł 5:14: „PAN powiedział jeszcze do Mojżesza” — nowa formuła wprowadza czwartą główną ofiarę Księgi Kapłańskiej: ofiarę za przewinienie / winę (*aszam*, H817).
29. Kpł 5:15: „zgrzeszy nieświadomie przy rzeczach poświęconych PANU” — chodzi np. o pomyłkowe naruszenie dziesięciny, pierwocin lub własności Przybytku; własność Boga i ludzi nie może ginąć pod płaszczykiem „nie wiedziałem”.
30. Kpł 5:15: „barana bez skazy z trzody oraz twoje oszacowanie w syklach srebra według sykla świątynnego” — w *aszam* wycenia się konkretną szkodę miarą uczciwej sprawiedliwości świątynnej!
31. Kpł 5:16: „odda kapłanowi za to, czym przewinił... i dołoży do tego jedną piątą” — biblijna zasada zadośćuczynienia: nie tylko oddaj to, co zabrałeś lub zepsułeś, ale dodaj 20% rekompensaty (*chamiszit*, H2549)!
32. Kpł 5:16: „a będzie mu przebaczone” — gdy wyznanie łączy się z naprawą szkody i baranem przebłagania, pokój wraca zarówno przed Bogiem, jak we wspólnocie!
33. Kpł 5:17: „przekroczy nieświadomie którekolwiek z przykazań PANA... stanie się winny i będzie obciążony nieprawością” — Bóg strzeże powagi Swojego prawa także w nieświadomych przekroczeniach, by uczyć czujnego sumienia.
34. Kpł 5:18: „A kapłan dokona za niego przebłagania za jego uchybienie... i będzie mu przebaczone” — w chwilach niepewności sumienia Bóg nie zostawia wierzącego w dręczącym lęku, lecz daje pewną drogę pokoju.
35. Kpł 5:19: „Jest to ofiara za przewinienie, gdyż w istocie zawinił przeciwko PANU” — każdy grzech przeciw świętości lub bliźniemu jest najpierw naruszeniem relacji z samym PANEM (por. Ps 51:6)!

CZĘŚĆ V — JEZUS CHRYSTUS NASZĄ OFIARĄ ZA WINĘ (*ASZAM*) I OWOC RESTYTUCJI (ST → NT)
36. Iz 53:10: Prorok Izajasz zapowiada Mesjasza dosłownie słowem z naszego rozdziału: „Gdy złożysz jego duszę jako ofiarę za grzech [hebr. *aszam*]...” — Jezus stał się naszym *aszam* na krzyżu!
37. Łk 2:24; 2 Kor 8:9: Syn Boży, dla którego złożono dwie synogarlice z Kpł 5:7, „stał się ubogim dla was, będąc bogatym, abyście wy stali się bogaci przez jego ubóstwo”.
38. 1 J 1:9: „Jeśli wyznajemy nasze grzechy, Bóg jest wierny i sprawiedliwy, aby nam przebaczyć grzechy...” — echo Kpł 5:5 i czterokrotnego *salach*!
39. Łk 19:8: Zacheusz po spotkaniu z Jezusem idzie dalej niż 1/5 z Kpł 5:16 — oddaje skrzywdzonym poczwórnie i połowę majątku ubogim; łaska rodzi hojną naprawę szkód!
40. Mt 5:23–24: „idź najpierw i pojednaj się ze swoim bratem, a potem przyjdź i złóż swój dar” — Chrystus podtrzymuje porządek z Kpł 5:16!
41. Ps 32:1–5: „Wyznam PANU swoje występki – a Ty odpuściłeś winę mego grzechu” — błogosławieństwo serca uwolnionego od chowania winy!
42. Prz 29:24; Ef 4:25: Odrzućmy kłamstwo i przemilczenie świadka (Kpł 5:1), mówiąc prawdę w miłości jako członkowie jednego Ciała!
43. Mt 5:37: „Niech wasza mowa będzie: Tak, tak; nie, nie” — lekarstwo Jezusa na lekkomyślne przysięgi warg z Kpł 5:4!
44. Kol 2:14: Chrystus „wymazał obciążający nas zapis dłużny” — spłacił dług naszej winy (*aszam*), którego sami nie mogliśmy wyrównać!
45. Hbr 4:16: Zbliżajmy się z odwagą do tronu łaski w ten grudniowy poniedziałek — bez względu na stan konta, z sercem gotowym wyznać prawdę i czynić dobro ponad miarę!

JEZUS W CENTRUM (6 WGLĄDÓW CHRYSTOCENTRYCZNYCH)
1. Jezus Chrystus — Nasza Doskonała Ofiara za Przewinienie (*Aszam*, Kpł 5:15–19; Iz 53:10): On sam spłacił cały nasz dług wobec świętości Ojca i wymazał zapis dłużny na krzyżu (Kol 2:14).
2. Jezus Chrystus — Bratem Najuboższych przy Świątyni (Kpł 5:7–13; Łk 2:24): Przyniesiony w dzieciństwie z darem dwóch synogarlic zna cenę codziennego chleba i otwiera łaskę bez barier majątkowych.
3. Jezus Chrystus — Prawda Demaskująca Milczenie i Pochopne Słowa (Kpł 5:1, 4; Mt 5:37): Uczy nas odwagi świadectwa i prostoty serca, w którym słowo „tak” znaczy tak.
4. Jezus Chrystus — Oczyszczający Sumienie Przez Wyznanie (Kpł 5:5; 1 J 1:9): Gdy wyznajemy grzech w świetle krzyża, Jego wierna krew zmywa winę natychmiast i całkowicie.
5. Jezus Chrystus — Przemieniający Serce do Hojnej Naprawy Krzywd (Kpł 5:16; Łk 19:8): Kto doświadczył przebaczenia Chrystusa jak Zacheusz, oddaje dług z naddatkiem piątej części i szczerego serca.
6. Jezus Chrystus — Najwyższy Kapłan Odblokowujący Modlitwę i Służbę (Kpł 5:10, 13, 18): Najpierw oczyszcza z grzechu, a następnie włącza nas w codzienne całopalenie wdzięcznego życia!

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 5:1 → Prz 29:24; Ef 4:25 (Świadek i prawda): Dlaczego ukrywanie prawdy przez świadka jest grzechem przed Bogiem?
• Kpł 5:2–3 → 2 Kor 7:1; Ps 19:13 (Nieczystość nieświadoma): Dlaczego wierzący prosi Boga o oczyszczenie także z ukrytych uchybień?
• Kpł 5:4 → Mt 5:33–37; Koh 5:4–5 (Pochopne przysięgi): Jak unikać rzucania słów bez pokrycia w emocjach?
• Kpł 5:5 → Ps 32:5; Prz 28:13; 1 J 1:9 (Wyznanie winy *jadah*): Dlaczego wyznanie grzechu otwiera drzwi miłosierdzia, a ukrywanie wysusza duszę?
• Kpł 5:7–10 → Łk 2:24; 2 Kor 8:9 (Dwie synogarlice): Co mówi o Bogu fakt, że Ziemska Rodzina Jezusa złożyła dar ubogich?
• Kpł 5:11–13 → Ps 51:19; Jk 2:5 (Garść mąki najuboższego): Dlaczego Bóg przyjął nawet skromną mąkę bez oliwy i kadzidła jako ważną ofiarę?
• Kpł 5:14–16 → Lb 5:6–8 (Ofiara za przewinienie *aszam*): Jak Prawo łączy modlitwę o przebaczenie z konkretną naprawą szkody?
• Kpł 5:16 → Łk 19:8; Mt 5:23–24 (Dodatek jednej piątej): Dlaczego prawdziwa pokuta oddaje więcej, niż zabrano?
• Kpł 5:17–19 → Iz 53:10; Kol 2:14 (Chrystus jako *aszam*): Jak Jezus spłacił dług naszej winy na Golgocie?
• Kpł 5:19 → Ps 51:6 (Wina przeciwko PANU): Dlaczego każde naruszenie przykazania jest ostatecznie sprawą między nami a samym Bogiem?
• Kpł 5:1–19 → 1 J 1:7–2:2 (Rzecznik u Ojca): Kto broni wierzącego i oczyszcza sumienie, gdy uświadomimy sobie nowy błąd?
• Kpł 5:1–19 → Flp 4:8; Rz 12:17 (Uczciwość poniedziałku): Jak nieść prawość i naprawę relacji w nowy tydzień pracy?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Wyznanie grzechu (*jadah*) nie jest upokorzeniem przed wrogiem, lecz powrotem do łaskawego Ojca (Kpł 5:5; 1 J 1:9).
• 2. Milczenie tam, gdzie Bóg powierzył mi świadectwo prawdy, także obciąża sumienie (Kpł 5:1).
• 3. Moje słowa i obietnice są święte — nie rzucam pochopnych przysiąg w pośpiechu (Kpł 5:4; Mt 5:37).
• 4. Ubóstwo materialne lub słabość nigdy nie wykluczają mnie z obecności i przebaczenia Boga (Kpł 5:7–13).
• 5. Prawdziwe przebaczenie i pokuta zawsze łączą się z uczciwym naprawieniem wyrządzonej szkody (Kpł 5:16).
• 6. Chrześcijanin oddaje dług z „piątą częścią” naddatku — hojnością, życzliwością i uczciwością ponad minimum (Łk 19:8).
• 7. Jezus Chrystus sam złożył Swoją duszę jako *aszam*, abym nie tonął w długu winy (Iz 53:10).
• 8. Zaczynam poniedziałek w wolności czystego sumienia i radosnej uczciwości wobec Boga oraz ludzi!

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Czy w ostatnim czasie zdarzyło Ci się przemilczeć prawdę z wygody lub lęku przed reakcją otoczenia, choć wiedziałeś, jak było naprawdę (Kpł 5:1)?
2. Czy pamiętasz pochopne słowa lub niezrealizowane obietnice rzucone w emocjach, które wymagają dziś uporządkowania (Kpł 5:4)?
3. Czy nazywasz swój grzech szczerze przed Bogiem (*jadah*, Kpł 5:5), czy szukasz wymówek i zrzucasz winę na okoliczności?
4. Co porusza Twoje serce w obrazie Boga przyjmującego garść mąki najuboższego z tą samą obietnicą: „i będzie mu przebaczony” (Kpł 5:11–13)?
5. Czy pamiętasz konkretną osobę lub sprawę Bożą, wobec której trzeba dzisiaj zastosować zasadę zwrotu plus jednej piątej dobra (Kpł 5:16)?
6. Dlaczego w Kpł 5:7–10 najpierw składa się ofiarę za grzech, a dopiero potem całopalenie — jak wpływa to na Twoją modlitwę?
7. W jaki sposób prawda o Jezusie jako naszym *aszam* (Iz 53:10) uwalnia Cię dziś od paraliżującego poczucia winy?
8. Jaką jedną sprawę sumienia lub relacji chcesz wyprostować już dzisiaj na początku nowego tygodnia?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 5:1–19)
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
Piąty rozdział Księgi Kapłańskiej uczy bezcennej równowagi Ewangelii: Bóg schodzi z łaską aż do garści mąki najuboższego, lecz równocześnie nie pozwala chować winy pod dywan ani lekceważyć wyrządzonych krzywd. W Jezusie Chrystusie masz doskonałą ofiarę za przewinienie (*aszam*), a zarazem siłę, aby wyznać prawdę i naprawić to, co zostało naruszone — jeszcze z naddatkiem piątej części miłości!

Podejmij dziś osobistą decyzję w ten poniedziałkowy dzień: stań przed Bogiem w pełnej prawdzie, przyjmij oczyszczenie w krwi Chrystusa i wyprostuj choć jedną sprawę z hojnym sercem!

MOJA DECYZJA:
„Panie Jezu Chryste! Wyznaję Ci dzisiaj szczerze każdą winę przemilczenia, pochopnych słów i nieświadomych zaniedbań. Dziękuję Ci, że złożyłeś Siebie jako doskonałą ofiarę za przewinienie (*aszam*) i otworzyłeś drogę łaski nawet najuboższemu. Obmyj moje sumienie i prowadź mnie dzisiaj do uczciwej naprawy szkód z nadmiarem Twojej dobroci!”

MODLITWA NA 14 GRUDNIA 2026 R.
Ojcze łaski i sprawiedliwości! Dziękujemy Ci za piąty rozdział Księgi Kapłańskiej, w którym tak czule troszczysz się o najuboższego człowieka, przyjmując nawet parę synogarlic czy garść mąki z otwartym wyznaniem winy, a jednocześnie wzywasz do prawości i zadośćuczynienia z dodatkiem piątej części.
Przepraszamy Cię, Panie, za chwile wygodnego milczenia, gdy należało stanąć w prawdzie, za pochopne obietnice warg oraz za wszelkie uchybienia w rzeczach poświęconych Tobie i w relacjach z bliźnimi.
Panie Jezu Chryste, nasza Ofiaro za przewinienie i Bracie najuboższych, obmyj dzisiaj nasze sumienia Swoją krwią, daj nam czyste usta i uczciwe dłonie w tym nowym tygodniu pracy, aby każdy krok przynosił Ci chwałę. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj cały rozdział Kpł 5:1–19 w przekładzie UBG i zapamiętaj wersety Kpł 5:5–6 o wyznaniu grzechu i ofierze za przewinienie.
[ ] 2. Przeczytaj Iz 53:10, Łk 2:24, Łk 19:8 oraz 1 J 1:9, łącząc ofiarę *aszam* i dar ubogich z dziełem Jezusa Chrystusa.
[ ] 3. Wyznaj szczerze w modlitwie każdą przeoczoną winę, milczenie lub pochopną obietnicę minionego tygodnia (Kpł 5:1–5).
[ ] 4. Zwróć dziś pożyczoną rzecz, przeproś za zaniedbanie lub napraw wyrządzoną szkodę z serdecznym gestem ponad miarę — „jedną piątą” dobra (Kpł 5:16).
[ ] 5. Zadbaj dziś w pracy i rozmowach o prostą, uczciwą mowę bez pochopnych deklaracji (Kpł 5:4; Mt 5:37).
[ ] 6. Okaż dyskretną życzliwość lub wsparcie komuś uboższemu albo przeoczonemu w swoim otoczeniu (Kpł 5:7–13).
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 5 i oznacz Dzień 75 jako ukończony w Akademii Biblijnej.

JUTRO — 15 GRUDNIA 2026 R.
DZIEŃ 76 — PRAWA OFIAR, OGIEŃ NIEUSTAJĄCY NA OŁTARZU I ZADOŚĆUCZYNIENIE BLIŹNIEMU (KPŁ 6:1–30)
Jutro w szóstym rozdziale Księgi Kapłańskiej zobaczymy nakaz zadośćuczynienia bliźniemu wraz z piątą częścią naddatku oraz święty ogień na ołtarzu, który „ma stale płonąć i nigdy nie gasnąć” (Kpł 6:1–30)!
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 75 (12 sekcji)...');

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
          .slice(3)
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

// ── GRAFIKA DNIA 75 (unikalna w queue + images/academy/daily/) ──
const queueImgPathPre = path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME);
const repoImgPath = path.join(REPO, IMG_REL_PATH);
if (!fs.existsSync(queueImgPathPre)) {
  throw new Error(`Brak obrazu dziennego Dnia 75 w kolejce: ${queueImgPathPre}`);
}
const imgBuf = fs.readFileSync(queueImgPathPre);
fs.mkdirSync(path.dirname(repoImgPath), { recursive: true });
fs.writeFileSync(repoImgPath, imgBuf);
console.log(`✅ Zsynchronizowano grafikę Dnia 75: ${repoImgPath} (md5=${crypto.createHash('md5').update(imgBuf).digest('hex')})`);

// ── BUDOWANIE STRONY HTML LEKCJI DNIA 75 (NA BAZIE WZORCA DZIEN-73) ──
console.log('🌐 Generuję plik HTML lekcji Dnia 75 (4 ścieżki Clean URLs + kolejka-publikacji)...');
let html = fs.readFileSync(path.join(REPO, 'akademia/kurscodzienny/dzien-73.html'), 'utf8');

html = html.replace(/<title>Dzień 73: [^<]+<\/title>/, `<title>Dzień ${DAY_NUM}: ${TITLE} (${READING}) | Z Biblią za Pan Brat | LUMINA Bible Academy</title>`);
html = html.replace(/<meta name="description" content="[^"]+"[^>]*>/, `<meta name="description" content="Dzień ${DAY_NUM} Kursu Codziennego Pisma Świętego „Z Biblią za Pan Brat”. ${BOOK} ${READING}: ${SUBTITLE}" />`);
html = html.replace(/<link rel="canonical" href="[^"]*"[^>]*>/, `<link rel="canonical" href="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:url" content="[^"]*"[^>]*>/, `<meta property="og:url" content="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:description" content="[^"]*"[^>]*>/, `<meta property="og:description" content="${SUBTITLE}" />`);
html = html.replace(/kc_day_73_ofiara_pojednanwcza_pokoj_szelamim\.jpg(\?v=\d+)?/g, `${IMG_FILENAME}?v=20261214`);
html = html.replace(/kurscodzienny%2Fdzien-73/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(/share=dzien-73/g, `share=dzien-${DAY_NUM}`);
html = html.replace(/Dzie%C5%84%2073%3A/g, `Dzie%C5%84%20${DAY_NUM}%3A`);
html = html.replace(/<span class="text-amber-400 font-semibold">Dzień 73<\/span>/, `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`);

const navBlockRegex = /<a href="\/akademia\/kurscodzienny\/dzien-72"[\s\S]*?<\/span>\s*<\/span>\s*<\/div>/;
if (!navBlockRegex.test(html)) throw new Error('Brak bloku nawigacji w dzien-73.html');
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

html = html.replace(/<span>Dzień 73 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/12 GRUDNIA 2026 • SOBOTA/g, DATE_SHORT_UPPER);
html = html.replace(/<h1 class="[^"]+">[\s\S]*?<\/h1>/, `<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`);
html = html.replace(/<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/, `<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`);
html = html.replace(/alt="Dzień 73:[^"]*"/, `alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`);
html = html.replace(/<span>Ilustracja biblijna Christian Culture Academy \(2026\) —[^<]*<\/span>/, `<span>${IMG_CAPTION}</span>`);
html = html.replace(/Czytanie: Kpł 3:1–17/g, `Czytanie: ${READING}`);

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
html = html.replace(/<!-- LESSON BODY CONTENT[^>]*-->/, `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 14.12.2026) -->`);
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
            Dziś jest <strong class="text-white">Dzień ${DAY_NUM}</strong>: piąty rozdział Księgi Kapłańskiej, <strong class="text-brand-gold">${READING}</strong>. Bóg uczy tu odwagi otwartego wyznania winy (*jadah*), łaski dostępnej nawet dla najuboższych (owca → dwie synogarlice → garść czystej mąki) oraz ofiary za przewinienie (*aszam*) z naprawą szkody i dodaniem jednej piątej!
          </p>
          <p>
            Zanim przejdziesz do komentarza, przeczytaj powoli dziewiętnaście wersetów w przekładzie UBG. Zwróć uwagę na trzy przykłady uchybień z w. 1–4, trzy stopnie daru z w. 6–13 oraz zasadę zwrotu plus piątej części z w. 16.
          </p>
          <a href="/mojabiblia?book=LEV&chapter=5" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`
);

html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Kpł 3:1–17/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=LEV&chapter=3/g, `/mojabiblia?book=LEV&chapter=5`);
html = html.replace(/\/mojabiblia\?book=LEV&amp;chapter=3/g, `/mojabiblia?book=LEV&amp;chapter=5`);
html = html.replace(
  /<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/,
  `<div class="kc-prose-reading">\n${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n\n      <!-- KLUCZE JĘZYKOWE`
);

html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Kpł 3:1–17\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(
  /Poniższe terminy hebrajskie tworzą osnowę teologiczną 3\. rozdziału Księgi Kapłańskiej[\s\S]*?<\/p>/,
  `Poniższe terminy hebrajskie tworzą osnowę teologiczną 5. rozdziału Księgi Kapłańskiej (wyznanie winy jadah, nieczystość tame, pochopna przysięga bata, synogarlice tor, mąka solet, baran ajil, ofiara za przewinienie aszam, naddatek chamiszit oraz przebaczenie salach):</p>`
);
html = html.replace(
  /<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/,
  `<div class="flex flex-wrap gap-2">
          <span class="strong-chip"><span class="strong-id">H817</span> <span class="strong-orig">אָשָׁם (aszam)</span> — wina i ofiara za przewinienie wymagająca restytucji (Kpł 5:6, 15, 19; Iz 53:10)</span>
          <span class="strong-chip"><span class="strong-id">H3034</span> <span class="strong-orig">יָדָה (jadah)</span> — wyznać otwarcie swój grzech w prawdzie (Kpł 5:5)</span>
          <span class="strong-chip"><span class="strong-id">H2930</span> <span class="strong-orig">טָמֵא (tame)</span> — nieczystość zaciągnięta nawet nieświadomie (Kpł 5:2–3)</span>
          <span class="strong-chip"><span class="strong-id">H981</span> <span class="strong-orig">בָּטָא (bata)</span> — rzucić pochopną przysięgę wargami (Kpł 5:4)</span>
          <span class="strong-chip"><span class="strong-id">H8449</span> <span class="strong-orig">תֹּר (tor)</span> — synogarlica dla uboższego daru (Kpł 5:7, 11; Łk 2:24)</span>
          <span class="strong-chip"><span class="strong-id">H5560</span> <span class="strong-orig">סֹלֶת (solet)</span> — czysta mąka pszenna najuboższego bez oliwy i kadzidła (Kpł 5:11)</span>
          <span class="strong-chip"><span class="strong-id">H352</span> <span class="strong-orig">אַיִל (ajil)</span> — baran bez skazy w ofierze za przewinienie (Kpł 5:15, 16, 18)</span>
          <span class="strong-chip"><span class="strong-id">H6944</span> <span class="strong-orig">קֹדֶשׁ (kodesz)</span> — rzeczy poświęcone PANU i sykiel świątynny (Kpł 5:15–16)</span>
          <span class="strong-chip"><span class="strong-id">H2549</span> <span class="strong-orig">חֲמִישִׁית (chamiszit)</span> — jedna piąta (20%) naddatku przy naprawie szkody (Kpł 5:16)</span>
          <span class="strong-chip"><span class="strong-id">H5545</span> <span class="strong-orig">סָלַח (salach)</span> — Boże przebaczenie („i będzie mu przebaczone”, Kpł 5:10, 13, 16, 18)</span>
        </div>
      </section>

      <!-- THEOLOGICAL EXEGESIS`
);

html = html.replace(/Pięć części studium Kpł 3:1–17 \(45 punktów analitycznych\)/g, `Pięć części studium ${READING} (45 punktów analitycznych)`);
html = html.replace(
  /<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/,
  `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">
        <!-- CZĘŚĆ I -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">I</span>
            GRZECH PRZEMILCZENIA, NIECZYSTOŚĆ, POCHOPNE PRZYSIĘGI I WYZNANIE WINY (KPŁ 5:1–5)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>1. Kpł 5:1:</strong> „usłyszał przekleństwo i był tego świadkiem... a tego nie oznajmił” — Bóg nazywa grzechem bierne zatajenie prawdy; milczenie z wygody bywa współudziałem w krzywdzie!</p>
            <p><strong>2. Kpł 5:1:</strong> „będzie obciążony nieprawością” — odpowiedzialność za wspólnotę wzywa do stawania w prawdzie (Prz 29:24; Ef 4:25).</p>
            <p><strong>3. Kpł 5:2:</strong> „dotknął czegoś nieczystego... a nie jest tego świadomy” — skażenie dotyka człowieka także nieumyślnie i wymaga oczyszczenia po uświadomieniu.</p>
            <p><strong>4. Kpł 5:3:</strong> „dotknął jakiejkolwiek nieczystości ludzkiej... a potem się o tym dowie, będzie winny” — gdy Słowo odkrywa ukryty brud, nie zbywamy go wymówką.</p>
            <p><strong>5. Kpł 5:4:</strong> „przysiągł, mówiąc wargami” (<em>bata</em>, H981) — Bóg ostrzega przed słowami rzucanymi lekkomyślnie w emocjach lub pośpiechu (Mt 5:33–37).</p>
            <p><strong>6. Kpł 5:4:</strong> Złamana lub nieprzemyślana obietnica obciąża sumienie — człowiek Boży waży swoje słowo i dotrzymuje zobowiązań (Ps 15:4).</p>
            <p><strong>7. Kpł 5:5:</strong> „Jeśli więc jest winny jednej z tych rzeczy, ma wyznać swój grzech” (<em>jadah</em>, H3034) — otwarte wyznanie winy to pierwszy próg łaski!</p>
            <p><strong>8. Kpł 5:5:</strong> Bez nazwania grzechu po imieniu żaden obrzęd zewnętrzny nie przywraca spokoju duszy (Ps 32:3–5; Prz 28:13).</p>
            <p><strong>9. Kpł 5:1–5:</strong> Całe życie — w sądzie (w. 1), codziennym otoczeniu (w. 2–3) i mowie ust (w. 4) — stoi przed obliczem świętego Boga.</p>
          </div>
        </div>

        <!-- CZĘŚĆ II -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
            STOPNIOWANIE ŁASKI: OWCA, KOZA LUB PARA PTAKÓW DLA UBOGICH (KPŁ 5:6–10)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>10. Kpł 5:6:</strong> „samicę z trzody, owcę albo kozę na ofiarę za grzech” — podstawowy dar przypomina o powadze winy przed Bogiem.</p>
            <p><strong>11. Kpł 5:6:</strong> „a kapłan dokona za niego przebłagania” — winowajca wyznaje grzech, lecz przebłagania dokonuje wyznaczony pośrednik przed PANEM.</p>
            <p><strong>12. Kpł 5:7:</strong> „A jeśli nie stać go na owcę... dwie synogarlice lub dwa młode gołębie” — Bóg nigdy nie stawia barier majątkowych na drodze do przebaczenia!</p>
            <p><strong>13. Kpł 5:7:</strong> „jednego na ofiarę za grzech, a drugiego na całopalenie” — najpierw usunięcie winy, potem oddanie życia Bogu!</p>
            <p><strong>14. Kpł 5:8:</strong> „ukręci jego głowę przy szyi, ale jej nie oddzieli” — drobny dar ubogiego jest traktowany przy ołtarzu z taką samą starannością jak wielki cielec.</p>
            <p><strong>15. Kpł 5:9:</strong> „pokropi krwią... ścianę ołtarza, a resztę krwi wyciśnie u podstawy ołtarza” — nawet kilka kropel krwi świadczy o cenie przebłagania.</p>
            <p><strong>16. Kpł 5:10:</strong> „Drugiego zaś złoży jako całopalenie według przepisu” — po przebaczeniu uboższy wierzący stoi przed PANEM w pełnym oddaniu.</p>
            <p><strong>17. Kpł 5:10:</strong> „i będzie mu przebaczony” (<em>salach</em>, H5545) — Bóg pieczętuje skromną ofiarę pełnym uniewinnieniem!</p>
            <p><strong>18. Kpł 5:7–10:</strong> To z tego przepisu skorzystali Józef i Maryja w świątyni (Łk 2:24) — Jezus przyszedł w domu korzystającym z daru ubogich!</p>
          </div>
        </div>

        <!-- CZĘŚĆ III -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
            GARŚĆ MĄKI NAJUBOŻSZEGO I RÓWNOŚĆ ŁASKI PRZED OŁTARZEM (KPŁ 5:11–13)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>19. Kpł 5:11:</strong> „dziesiątą część efy mąki pszennej” — ok. dwa litry codziennej mąki dawały dostęp do przebaczenia najbiedniejszym!</p>
            <p><strong>20. Kpł 5:11:</strong> „Nie naleje jednak na nią oliwy ani nie położy na nią kadzidła, gdyż jest to ofiara za grzech” — brak symboli radości (z Kpł 2) podkreślał skruchę za winę.</p>
            <p><strong>21. Kpł 5:11:</strong> Garść mąki spalała się na już płonącym krwawym ołtarzu całopalenia — każda łaska wyrasta z krwi ofiary!</p>
            <p><strong>22. Kpł 5:12:</strong> „kapłan nabierze z niej pełną garść jako pamiątkę i spali ją na ołtarzu” — Bóg nie gardzi skruszonym darem biedaka (Ps 51:19).</p>
            <p><strong>23. Kpł 5:13:</strong> „i będzie mu przebaczony” — identyczna pewność jak po młodym cielcu kapłana w Kpł 4!</p>
            <p><strong>24. Kpł 5:13:</strong> „Reszta zaś będzie dla kapłana” — Bóg łączy ochronę godności ubogiego z utrzymaniem sług Przybytku.</p>
            <p><strong>25. Kpł 5:6–13:</strong> Trzy progi (owca → gołębie → mąka) dowodzą, że zbawienie nigdy nie zależy od stanu konta!</p>
            <p><strong>26. Kpł 5:11–13:</strong> Bóg przyjmuje dar według tego, co człowiek posiada (2 Kor 8:12), lecz zawsze oczekuje prawdy wyznania.</p>
            <p><strong>27. Kpł 5:1–13:</strong> Nikt w Izraelu nie mógł powiedzieć „jestem za biedny na Boże przebaczenie”!</p>
          </div>
        </div>

        <!-- CZĘŚĆ IV -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
            OFIARA ZA PRZEWINIENIE (*ASZAM*) I NAPRAWA SZKODY PLUS PIĄTA CZĘŚĆ (KPŁ 5:14–19)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>28. Kpł 5:14:</strong> Nowa formuła wprowadza czwarty typ ofiar: ofiarę za przewinienie / winę (<em>aszam</em>, H817).</p>
            <p><strong>29. Kpł 5:15:</strong> „zgrzeszy nieświadomie przy rzeczach poświęconych PANU” — własność Boża (dziesięcina, pierwociny, dary) wymaga realnej ochrony nawet po pomyłce.</p>
            <p><strong>30. Kpł 5:15:</strong> „barana bez skazy z trzody oraz twoje oszacowanie w syklach srebra według sykla świątynnego” — miara uczciwości świątynnej wycenia szkodę.</p>
            <p><strong>31. Kpł 5:16:</strong> „odda kapłanowi... i dołoży do tego jedną piątą” (<em>chamiszit</em>, H2549 = 20%) — biblijna restytucja daje więcej niż samo wyrównanie!</p>
            <p><strong>32. Kpł 5:16:</strong> „a będzie mu przebaczone” — wyznanie winy połączone z naprawą szkody i baranem ofiarnym przywraca pełny pokój.</p>
            <p><strong>33. Kpł 5:17:</strong> „przekroczy nieświadomie którekolwiek z przykazań PANA... stanie się winny” — świętość Prawa strzeże czujności sumienia.</p>
            <p><strong>34. Kpł 5:18:</strong> „A kapłan dokona za niego przebłagania za jego uchybienie... i będzie mu przebaczone” — w wątpliwościach sumienia Bóg daje pewną drogę ratunku.</p>
            <p><strong>35. Kpł 5:19:</strong> „Jest to ofiara za przewinienie, gdyż w istocie zawinił przeciwko PANU” — każde uchybienie dotyka najpierw relacji z samym Bogiem (Ps 51:6)!</p>
          </div>
        </div>

        <!-- CZĘŚĆ V -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
            JEZUS CHRYSTUS NASZĄ OFIARĄ ZA WINĘ (*ASZAM*) I OWOC RESTYTUCJI (ST → NT)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>36. Iz 53:10:</strong> Prorok używa dokładnie terminu z Kpł 5: dusza Mesjasza składa się jako <em>aszam</em> — ofiara za przewinienie!</p>
            <p><strong>37. Łk 2:24; 2 Kor 8:9:</strong> Jezus, za którego złożono dwie synogarlice, stał się ubogi dla nas, abyśmy w Nim stali się bogaci!</p>
            <p><strong>38. 1 J 1:9:</strong> „Jeśli wyznajemy nasze grzechy, Bóg jest wierny i sprawiedliwy, aby nam przebaczyć” — żywe echo Kpł 5:5 i *salach*!</p>
            <p><strong>39. Łk 19:8:</strong> Zacheusz po spotkaniu z Jezusem idzie dalej niż 1/5 z Kpł 5:16 — oddaje skrzywdzonym poczwórnie i połowę majątku ubogim!</p>
            <p><strong>40. Mt 5:23–24:</strong> „idź najpierw i pojednaj się ze swoim bratem, a potem przyjdź i złóż swój dar” — Chrystus potwierdza priorytet naprawy szkód!</p>
            <p><strong>41. Ps 32:1–5:</strong> „Wyznam PANU swoje występki – a Ty odpuściłeś winę mego grzechu” — wolność duszy porzucającej ukrywanie błędu.</p>
            <p><strong>42. Prz 29:24; Ef 4:25:</strong> Odrzućmy milczenie z wygody (Kpł 5:1), mówiąc prawdę w miłości w domu i w pracy.</p>
            <p><strong>43. Mt 5:37:</strong> „Niech wasza mowa będzie: Tak, tak; nie, nie” — Chrystusowa odpowiedź na pochopne przysięgi z Kpł 5:4.</p>
            <p><strong>44. Kol 2:14:</strong> Jezus „wymazał obciążający nas zapis dłużny” — spłacił dług naszej winy (*aszam*) przybity do krzyża!</p>
            <p><strong>45. Hbr 4:16:</strong> Zbliżajmy się z odwagą do tronu łaski w ten poniedziałek — w prawdzie wyznania i gotowości czynienia dobra ponad miarę!</p>
          </div>
        </div>
        </div>
      </section>

      <!-- ── JEZUS W CENTRUM ── -->`
);

html = html.replace(
  /(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Jezus Chrystus — Nasza Ofiara za Przewinienie (*Aszam*) i Brat Najuboższych
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            <strong>1. Jezus Chrystus — Nasza Doskonała Ofiara za Przewinienie (*Aszam*, Kpł 5:15–19; Iz 53:10):</strong> Złożył Swoją duszę jako *aszam*, aby wymazać nasz dług winy i przybić go do krzyża (Kol 2:14).
          </p>
          <p>
            <strong>2. Jezus Chrystus — Brat Najuboższych przy Świątyni (Kpł 5:7–13; Łk 2:24):</strong> Za Niego złożono parę synogarlic z Kpł 5:7; On zna trud skromnego domu i otwiera łaskę bez barier finansowych.
          </p>
          <p>
            <strong>3. Jezus Chrystus — Prawda Demaskująca Milczenie i Pochopne Słowa (Kpł 5:1, 4; Mt 5:37):</strong> Uczy odwagi uczciwego świadectwa oraz prostego słowa „tak, tak; nie, nie”.
          </p>
          <p>
            <strong>4. Jezus Chrystus — Oczyszczający Sumienie Przez Wyznanie (Kpł 5:5; 1 J 1:9):</strong> Gdy stajemy w prawdzie wyznania, Jego wierna krew natychmiast zmywa winę i przywraca pokój.
          </p>
          <p>
            <strong>5. Jezus Chrystus — Przemieniający Serce do Hojnej Naprawy Krzywd (Kpł 5:16; Łk 19:8):</strong> Spotkanie z Nim rodzi w sercu hojność Zacheusza — oddawanie długów z nadmiarem piątej części miłości.
          </p>
          <p>
            <strong>6. Jezus Chrystus — Arcykapłan Odblokowujący Codzienne Oddanie Bogu (Kpł 5:10, 13, 18):</strong> Najpierw usuwa winę, a następnie prowadzi nas do życia wdzięcznego całopalenia!
          </p>
          <div class="pt-2">
            <a href="/mojabiblia?book=LEV&chapter=5" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]">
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
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 5:1 → Prz 29:24; Ef 4:25 (Świadek i prawda)</strong>: Dlaczego zatajenie prawdy przez świadka jest grzechem przed Bogiem?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 5:2–3 → 2 Kor 7:1; Ps 19:13 (Nieczystość nieświadoma)</strong>: Dlaczego wierzący prosi o oczyszczenie także z ukrytych błędów?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 5:4 → Mt 5:33–37; Koh 5:4–5 (Pochopne przysięgi)</strong>: Jak chronić się przed rzucaniem obietnic w emocjach?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 5:5 → Ps 32:5; Prz 28:13; 1 J 1:9 (Wyznanie winy)</strong>: Dlaczego otwarte wyznanie grzechu uwalnia serce od ciężaru?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 5:7–10 → Łk 2:24; 2 Kor 8:9 (Dwie synogarlice)</strong>: Co mówi o sercu Jezusa fakt, że Jego rodzina złożyła dar ubogich?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 5:11–13 → Ps 51:19; Jk 2:5 (Garść mąki)</strong>: Dlaczego Bóg przyjął skromną mąkę bez oliwy i kadzidła jako ważną ofiarę?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 5:14–16 → Lb 5:6–8 (Ofiara *aszam*)</strong>: Jak Prawo łączy modlitwę o przebaczenie z uczciwą naprawą szkody?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 5:16 → Łk 19:8; Mt 5:23–24 (Dodatek jednej piątej)</strong>: Dlaczego nawrócone serce oddaje dług z naddatkiem?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 5:17–19 → Iz 53:10; Kol 2:14 (Chrystus jako *aszam*)</strong>: W jaki sposób Jezus spłacił dług naszej winy na krzyżu?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 5:19 → Ps 51:6 (Zawinił przeciwko PANU)</strong>: Dlaczego każde wykroczenie dotyka najpierw relacji z Bogiem?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 5:1–19 → 1 J 1:7–2:2 (Rzecznik u Ojca)</strong>: Kto oczyszcza nasze sumienie, gdy uświadamiamy sobie nowe potknięcie?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 5:1–19 → Flp 4:8; Rz 12:17 (Uczciwość w poniedziałek)</strong>: Jak żyć w prawości i hojnym pojednaniu od początku tygodnia?</div>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          8 Prawd z Dnia 75 — wyznanie winy, łaska dla ubogich i zadośćuczynienie — co zmienia się w moim patrzeniu
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. Wyznanie grzechu (*jadah*) nie jest porażką, lecz bramą powrotu do Ojca (Kpł 5:5; 1 J 1:9).</strong></p>
          <p>• <strong>2. Przemilczenie prawdy tam, gdzie mam być świadkiem, także obciąża sumienie (Kpł 5:1).</strong></p>
          <p>• <strong>3. Moje obietnice i słowa są ważne przed Bogiem — nie rzucam ich pochopnie (Kpł 5:4; Mt 5:37).</strong></p>
          <p>• <strong>4. Brak środków materialnych nigdy nie zamyka nikomu drogi do Bożego przebaczenia (Kpł 5:7–13).</strong></p>
          <p>• <strong>5. Szczera skrucha wobec Boga zawsze idzie w parze z naprawą wyrządzonej szkody (Kpł 5:16).</strong></p>
          <p>• <strong>6. Uczeń Jezusa oddaje długi z naddatkiem piątej części — hojnością ponad obowiązek (Łk 19:8).</strong></p>
          <p>• <strong>7. Chrystus sam złożył duszę jako *aszam*, biorąc na siebie cały mój dług (Iz 53:10).</strong></p>
          <p>• <strong>8. Zaczynam poniedziałek w wolności czystego sumienia i uczciwości wobec Boga oraz ludzi!</strong></p>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Refleksja Osobista — Spójrz w Światło Słowa (${READING})
        </h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Czy zdarzało Ci się przemilczeć prawdę dla świętego spokoju, mimo że wiedziałeś, jak było naprawdę (Kpł 5:1)?</p>
          <p>2. Czy pamiętasz pochopną obietnicę rzuconą w emocjach, którą warto dziś uczciwie uporządkować (Kpł 5:4)?</p>
          <p>3. Czy nazywasz własne błędy szczerze przed Bogiem (*jadah*, Kpł 5:5), zamiast szukać wymówek?</p>
          <p>4. Co mówi Ci o charakterze Boga fakt, że przyjął nawet garść mąki najuboższego z tą samą obietnicą: „i będzie mu przebaczony” (Kpł 5:11–13)?</p>
          <p>5. Wobec kogo warto dzisiaj zastosować zasadę zwrotu plus piątej części — serdecznego dobra ponad zwykłą miarę (Kpł 5:16)?</p>
          <p>6. Dlaczego w Kpł 5:7–10 najpierw składa się ofiarę za grzech, a potem całopalenie?</p>
          <p>7. Jak świadomość, że Chrystus stał się Twoim *aszam* (Iz 53:10), uwalnia Cię dziś od paraliżującego lęku?</p>
          <p>8. Jaką jedną sprawę sumienia lub relacji wyprostujesz w ten poniedziałek?</p>
        </div>
      $2`
);

html = html.replace(/20 Pytań z Kpł 3 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Kpł 5 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Kpł 3/g, `Po przeczytaniu Kpł 5`);

html = html.replace(
  /(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Wyznaj Winę w Prawdzie i Napraw Krzywdę z Naddatkiem Piątej Części!
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            Piąty rozdział Księgi Kapłańskiej łączy najczulszą łaskę wobec najuboższych z jasnym wezwaniem do prawdy i naprawienia wyrządzonych szkód. W Jezusie Chrystusie masz doskonałą ofiarę za przewinienie (*aszam*), a zarazem siłę, aby żyć w czystości sumienia.
          </p>
          <p>
            Podejmij dziś osobistą decyzję w ten poniedziałek: wyznaj otwarcie to, co obciąża serce, przyjmij pełne przebaczenie w Chrystusie i wyprostuj choć jedną sprawę z hojnym sercem!
          </p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">
              „Panie Jezu Chryste! Wyznaję Ci dzisiaj szczerze każdą winę przemilczenia, pochopnych słów i nieświadomych zaniedbań. Dziękuję Ci, że złożyłeś Siebie jako doskonałą ofiarę za przewinienie (*aszam*) i otworzyłeś drogę łaski nawet najuboższemu. Obmyj moje sumienie i prowadź mnie dzisiaj do uczciwej naprawy szkód z nadmiarem Twojej dobroci!”
            </p>
          </div>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Modlitwa o Odwagę Wyznania, Łaskę dla Ubogich i Zadośćuczynienie
        </h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          <p>
            Ojcze łaski i sprawiedliwości! Dziękujemy Ci za piąty rozdział Księgi Kapłańskiej, w którym pochylasz się nad najuboższym człowiekiem — przyjmując nawet parę synogarlic czy garść mąki z otwartym wyznaniem winy — a zarazem uczysz nas uczciwej naprawy szkód z dodatkiem piątej części.
          </p>
          <p>
            Przepraszamy Cię, Panie, za chwile wygodnego milczenia, gdy należało stanąć w prawdzie, za pochopne słowa oraz za każde zaniedbanie w rzeczach poświęconych Tobie i w relacjach z bliźnimi.
          </p>
          <p>
            Panie Jezu Chryste, nasza Ofiaro za przewinienie i Bracie najuboższych, obmyj dzisiaj nasze sumienia Swoją krwią, daj nam czyste usta i uczciwe dłonie w tym nowym tygodniu pracy. Amen!
          </p>
        </div>
      $2`
);
html = html.replace(/<span>Modlitwa na 12 grudnia<\/span>/g, `<span>Modlitwa na 14 grudnia</span>`);

html = html.replace(
  /(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/,
  `$1<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>1. Przeczytaj cały rozdział Kpł 5:1–19 w przekładzie UBG i zapamiętaj wersety Kpł 5:5–6 o wyznaniu grzechu i ofierze za przewinienie.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>2. Przeczytaj Iz 53:10, Łk 2:24, Łk 19:8 oraz 1 J 1:9 o Chrystusie jako ofierze *aszam* i przemianie Zacheusza.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>3. Wyznaj szczerze przed PANEM każdą winę przemilczenia, pochopnych słów lub nieświadomego zaniedbania (Kpł 5:1–5).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>4. Zwróć dziś pożyczoną rzecz, przeproś za zaniedbanie lub napraw wyrządzoną szkodę z dodatkiem serca ponad miarę (Kpł 5:16).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>5. Zadbaj dziś w pracy i rozmowach o prostą, prawdziwą mowę bez pochopnych obietnic (Kpł 5:4; Mt 5:37).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>6. Okaż dyskretną życzliwość lub wsparcie komuś uboższemu albo przeoczonemu wokół Ciebie (Kpł 5:7–13).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 5 i oznacz Dzień 75 jako ukończony w Akademii Biblijnej.</span>
          </label>
        $2`
);

html = html.replace(
  /<section class="p-6 rounded-2xl bg-\[#0E121A\][\s\S]*?id="jutro"[\s\S]*?<\/section>/,
  `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
      <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
        JUTRO — 15 GRUDNIA
      </div>
      <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
        DZIEŃ 76 — PRAWA OFIAR, OGIEŃ NIEUSTAJĄCY NA OŁTARZU I ZADOŚĆUCZYNIENIE BLIŹNIEMU (Kpł 6:1–30)
      </h3>
      <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4">
        Dzień 76: Jutro w szóstym rozdziale Księgi Kapłańskiej zobaczymy prawo oddania bliźniemu wraz z piątą częścią naddatku oraz święty ogień na ołtarzu, który „ma stale płonąć i nigdy nie gasnąć” (Kpł 6:1–30).
      </p>
      <div class="flex items-center gap-3 flex-wrap">
        <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
          <span>Dostępne od północy (15 grudnia 2026)</span>
        </span>
        <a href="/akademia/kurscodzienny" class="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-amber-300 hover:text-white text-xs font-bold transition min-h-[44px] flex items-center">
          ← Wróć do spisu kursu
        </a>
      </div>
    </section>`
);

const quizData75 = `// ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 5:1–19) ──\n    const QUIZ_DATA = ${JSON.stringify(quizItems.map(({ q, a, c }) => ({ q, a, c })), null, 6)};`;
html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData75);
html = html.replace(/Doskonale! Znasz na wskroś 3\. rozdział Księgi Kapłańskiej!/g, `Doskonale! Znasz na wskroś 5. rozdział Księgi Kapłańskiej!`);
html = html.replace(/kc_day73_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day73'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay73/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 73 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 73 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(
  /new SpeechSynthesisUtterance\("[^"]+"\)/,
  `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Kapłańska 5:5–6.")`
);
html = html.replace(/Dzień 73/g, `Dzień ${DAY_NUM}`);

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
      zatwierdzil: '@A001 + L0',
      zatwierdzono: new Date().toISOString(),
      karta: {
        tytul: `Dzień ${DAY_NUM}: OFIARA POKUTNA ZA WINĘ, WYZNANIE GRZECHU I ZADOŚĆUCZYNIENIE (KPŁ 5:1–19)`,
        opis: 'Łaska dla każdego sumienia i najuboższych (owca, dwie synogarlice lub garść czystej mąki) oraz zasada naprawy szkody plus piąta część (Kpł 5:1–19)',
      },
      szukaj: {
        opis: 'Kurs Codzienny Pisma Świętego — Dzień 75 (14 grudnia 2026). Księga Kapłańska 5:1–19: Wyznanie grzechu, łaska dla najuboższych i ofiara za przewinienie (aszam) z dodaniem piątej części.',
        tagi: ['lekcja 75', 'ofiara pokutna', 'aszam', 'wyznanie grzechu', 'zadośćuczynienie', 'kpł 5', 'księga kapłańska'],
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

console.log('🎉 Wygenerowano kompletny pakiet Dnia 75 (DOCX, pakiet 5 wersji, 4 Clean URLs, kolejka 2026-12-14)!');
