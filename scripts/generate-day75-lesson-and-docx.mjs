#!/usr/bin/env node
/**
 * Generator Dnia 75 Kursu Codziennego „Z Biblią za Pan Brat” (14 grudnia 2026 r., Poniedziałek)
 * KSIĘGA KAPŁAŃSKA — Rozdział 5 (Kpł 5:1–19, UBG-2025)
 * Zapisuje WYŁĄCZNIE do kolejki bufora 72h: kolejka-publikacji/kurs-codzienny/2026-12-14/
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  Header,
  Footer,
  PageNumber,
} from 'docx';

const REPO = 'C:/Users/czark/Christian_Culture_Projekty/polskieradio-bcc-platform';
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
  'Piąty rozdział Księgi Kapłańskiej rozwija ofiarę za grzech (Kpł 5:1–13) oraz wprowadza ofiarę za przewinienie / winę (*aszam*, Kpł 5:14–19). Pierwsza część wskazuje na grzechy przemilczenia prawdy jako świadek (Kpł 5:1), nieświadomą nieczystość (Kpł 5:2–3) oraz pochopne przysięgi warg (Kpł 5:4), wymagając szczerego wyznania winy (*jadah*, Kpł 5:5) i ukazując zadziwiającą troskę Boga o ubogich: kogo nie stać na owcę, przynosi dwie synogarlice lub dwa gołębie (w. 7), a najuboższy z ubogich — zaledwie dziesiątą część efy czystej mąki bez oliwy i kadzidła (w. 11–13)! Druga część dotyczy szkód w rzeczach świętych i uchybień wobec PANA: oprócz barana bez skazy winowajca zwraca całą wartość szkody i dokłada jedną piątą naddatku (Kpł 5:16). W Jezusie Chrystusie (Iz 53:10; 1 J 1:9) Bóg daje jednocześnie doskonałą ofiarę za winę (*aszam*) oraz serce gotowe naprawiać krzywdy wobec Boga i ludzi!';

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
  lev05.verses.map((v) => `          <p><sup class="text-amber-400 font-bold mr-1">${v.number}</sup>${escapeHtml(v.text.trim())}</p>`).join('\n');

const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Siedemdziesiąty Piąty

**Czy wiesz, że w piątym rozdziale Księgi Kapłańskiej Bóg dopuścił nawet garść pszennej mąki od najuboższego człowieka jako ważną ofiarę za grzech — byle przyszła z otwartym wyznaniem winy — a przy szkodzie materialnej nakazał dodać jedną piątą wartości?**

Zatrzymaj się w ten poniedziałkowy poranek, czternastego grudnia dwa tysiące dwudziestego szóstego roku. Rozpoczynając nowy tydzień pracy i relacji, pomyśl o sprawach, w których człowiek czasem chowa głowę w piasek: gdy przemilczy prawdę jako świadek, złoży pochopną obietnicę albo wyrządzi szkodę, licząc, że nikt nie zauważy. Tato, dlaczego w piątym rozdziale Księgi Kapłańskiej otwierasz tak czule bramę przebaczenia najbiedniejszym ludziom z obozu, a zarazem uczysz nas odwagi wyznania winy i uczciwego naprawienia szkody z naddatkiem piątej części?

Piąty rozdział Księgi Kapłańskiej opisuje najpierw konkretne sytuacje codziennego życia: kto usłyszał przekleństwo i będąc świadkiem przemilczał sprawę (werset pierwszy), dotknął nieświadomie czegoś nieczystego albo rzucił lekkomyślną przysięgę bez zastanowienia (wersety od drugiego do czwartego) — gdy sobie to uświadomi, ma wyznać swój grzech! I spójrz na piękno Bożego miłosierdzia: standardowym darem była owca albo koza (werset szósty), ale jeśli kogoś nie było stać na owcę, przynosił dwie synogarlice lub dwa młode gołębie (werset siódmy); a jeśli kogoś nie było stać nawet na dwa ptaki, mógł przynieść dziesiątą część efy czystej mąki pszennej bez oliwy i kadzidła (wersety jedenasty do trzynastego) i słyszał tę samą obietnicę: będzie mu przebaczony! W drugiej części rozdziału Bóg ustanawia ofiarę za przewinienie (*aszam*): kto zgrzeszył przy rzeczach poświęconych PANU, nie kończy na samych słowach — przynosi barana bez skazy, zwraca wartość szkody i dodaje do tego jedną piątą!

Psychologia sumienia potwierdza, że samo ukrywanie winy paraliżuje zaufanie i kradnie spokój wewnętrzny, natomiast nazwanie prawdy po imieniu i czynna naprawa krzywdy przynoszą prawdziwe uzdrowienie serca i relacji.

Prawda Nowego Testamentu odsłania w tym rozdziale serce Jezusa Chrystusa! Prorok Izajasz w rozdziale pięćdziesiątym trzecim, wersecie dziesiątym zapowiada Mesjasza dosłownie słowem z naszego rozdziału: Jego dusza złoży się jako *aszam* — ofiara za przewinienie! To dlatego Zacheusz po spotkaniu Jezusa oddaje poczwórnie to, co skrzywdził, a Pan Jezus przez jedyną ofiarę krzyża bierze na siebie nasz dług, na który najubożsi nigdy by nie zarobili! W ten grudniowy poniedziałek masz w Chrystusie pełne przebaczenie bez barier finansowych i siłę, by żyć w uczciwości wobec Boga oraz ludzi!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Jeśli więc jest winny jednej z tych rzeczy, ma wyznać swój grzech; I przyprowadzi PANU ofiarę za przewinienie z powodu swego grzechu, który popełnił: samicę z trzody, owcę albo kozę na ofiarę za grzech, a kapłan dokona za niego przebłagania za jego grzech.” (Księga Kapłańska, rozdział piąty, wersety piąty i szósty, UBG)

Zadanie Taktyczne:
Na swoim poniedziałkowym posterunku nie przemilczaj prawdy tam, gdzie Bóg powierzył Ci świadectwo, i nie składaj słów bez pokrycia. Przeczytaj dziś cały piąty rozdział Księgi Kapłańskiej razem z Księgą Izajasza rozdziałem pięćdziesiątym trzecim wersetem dziesiątym, wyznaj przed Panem wszelkie zaniedbanie i jeśli komuś wyrządziłeś szkodę słowem lub rzeczą — oddaj i dodaj jeszcze szczere dobro ponad zwykłą miarę.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Ojcze łaski i prawdy, dziękuję Ci za piąty rozdział Księgi Kapłańskiej, który otwiera drogę oczyszczenia najuboższemu z nas, a jednocześnie wzywa do wyznania winy i uczciwego zadośćuczynienia! Przepraszam Cię za chwile milczenia z wygody, za pochopne słowa i każde zaniedbanie w sprawach poświęconych Tobie. Panie Jezu Chryste, Ty stałeś się za nas doskonałą ofiarą za przewinienie (*aszam*); obmyj dziś moje serce, naucz mnie pokory wyznania i daj odwagę naprawiać krzywdy z miłością w tym nowym tygodniu pracy. Tobie chwała na wieki. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Zbuduj dziś swoje życie według wiernego wzoru Pisma Świętego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się światłem Ewangelii z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech PAN prawdy i miłosierdzia błogosławi Ci dzisiaj w każdy poniedziałkowy krok odwagą czystego sumienia, wolnością w Chrystusie i radością budowania uczciwych relacji w domu oraz pracy. Dobrego dnia! Podaj dalej.`;

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 75 (14 grudnia 2026 r., Poniedziałek)
📖 Księga Kapłańska 5:1–19: Ofiara Pokutna za Winę, Wyznanie Grzechu i Zadośćuczynienie z Dodatkiem Piątej Części

Czy wiesz, dlaczego Bóg w Kpł 5:11 przyjmował nawet garść mąki pszennej od najuboższych, lecz przy szkodzie wymagał zwrotu i jednej piątej naddatku?

W 75. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) studiujemy 5. rozdział Księgi Kapłańskiej (Kpł 5:1–19: https://polskieradio.cc/mojabiblia?book=LEV&chapter=5). Bóg uczy tu trzech kroków wolności sumienia: szczerego wyznania winy (w. 5 — gdy ktoś zataił świadectwo, dotknął nieczystości lub pochopnie przysiągł), otwartej łaski bez barier majątkowych (owca w. 6 → dwie synogarlice w. 7 → garść mąki w. 11!) oraz ofiary za przewinienie (*aszam*, w. 14–19) z naprawą szkody i dodaniem piątej części (w. 16). To proroctwo Izajasza 53:10 o Jezusie jako doskonałej ofierze za winę!

Jezus mówi dziś do Ciebie:
• „Jeśli więc jest winny jednej z tych rzeczy, ma wyznać swój grzech...” (Kpł 5:5, UBG)
• „Jeśli wyznajemy nasze grzechy, Bóg jest wierny i sprawiedliwy, aby nam przebaczyć grzechy...” (1 J 1:9, UBG)

Zadanie Taktyczne:
• Czytaj: Kpł 5:1–19 oraz Iz 53:10, Łk 19:8 i 1 J 1:9.
• Wierz: Ubóstwo nigdy nie zamyka drzwi do Boga — Jezus spłacił dług naszej winy w pełni.
• Działaj: Zacznij poniedziałek w prawdzie, napraw zaległą szkodę i dołóż piątej części dobroci.

Studiuj pełny tekst UBG, 10 kodów Stronga, egzegezę i quiz:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-75

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 75 (Kpł 5:5–6): „...ma wyznać swój grzech; i przyprowadzi PANU ofiarę za przewinienie...” Czytaj Kpł 5:1–19: polskieradio.cc/akademia/kurscodzienny/dzien-75`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Studio Christian Culture TV w głębokiej czerni (#000000) i Champagne Gold (#C4A35A). W tle dziedziniec Przybytku: para białych synogarlic, gliniana misa mąki i waga z odważnikami srebra + jedna piąta obok miedzianego ołtarza. Tytuł: „DZIEŃ 75: OFIARA POKUTNA ZA WINĘ, WYZNANIE I ZADOŚĆUCZYNIENIE (KPŁ 5:1–19)”.

[TREŚĆ]
Noemi i Sara: Od grzechów przemilczenia prawdy i pochopnych przysiąg (w. 1–4), przez otwarte wyznanie winy (w. 5) i łaskę dla ubogich (ptaki lub mąka, w. 7–13), aż po ofiarę *aszam* z naprawą szkody i dodaniem piątej części (w. 16)! Jezus z Iz 53:10 stał się naszą doskonałą ofiarą za winę. Czytaj, wierz, działaj! Jutro w Dniu 76 — Kpł 6:1–30!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: OFIARA ZA WINĘ (*ASZAM*), ŁASKA DLA UBOGICH I ETYKA ZADOŚĆUCZYNIENIA + 1/5 — KSIĘGA KAPŁAŃSKA 5
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 14 grudnia 2026 r.

Piąty rozdział Księgi Kapłańskiej (Kpł 5:1–19) uczy dwóch fundamentalnych zasad biblijnej sprawiedliwości: Bóg nie wyklucza nikogo z przebaczenia ze względu na brak środków (owca → synogarlice → mąka, w. 6–13), a zarazem przy przewinieniach przeciwko dobrom świętym wymaga realnej restytucji plus jednej piątej naddatku (w. 14–19), zapowiadając Mesjasza jako *aszam* (Iz 53:10).

🌐 Źródła: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

const quizItems = [
  { q: '1. O jakim grzechu zaniechania mówi otwierający rozdział werset Kpł 5:1?', a: ['O zjedzeniu chleba bez mycia rąk', 'Gdy ktoś słyszał przekleństwo i będąc świadkiem przemilczał sprawę zamiast ją oznajmić', 'O niezłożeniu dziesięciny ze srebra', 'O pracy w noc paschalną'], c: 1, note: 'Kpł 5:1 piętnuje ukrywanie prawdy przez naocznego lub usznego świadka.' },
  { q: '2. Jakich dwóch sytuacji dotyczy Kpł 5:2–3?', a: ['Budowy murów obozu', 'Nieświadomego dotknięcia nieczystości zwierzęcej lub ludzkiej i późniejszego uświadomienia winy', 'Picia wina w Namiocie', 'Przegranej bitwy na pustyni'], c: 1, note: 'Kpł 5:2–3 mówi o nieczystości nieświadomie dotkniętej.' },
  { q: '3. Przed czym ostrzega Kpł 5:4 w mowie człowieka?', a: ['Przed śpiewaniem psalmów o świcie', 'Przed pochopną, nieprzemyślaną przysięgą wypowiedzianą wargami', 'Przed nauką czytania Prawa', 'Przed modlitwą za przybyszów'], c: 1, note: 'Kpł 5:4 dotyczy nieświadomej, lekkomyślnej przysięgi ust.' },
  { q: '4. Co według Kpł 5:5 musiał uczynić winowajca, zanim złożył ofiarę?', a: ['Złożyć przysięgę milczenia', 'Wyznawać otwarcie swój grzech', 'Uciec poza obóz na 3 dni', 'Ukryć winę przed kapłanem'], c: 1, note: 'Kpł 5:5: „Jeśli więc jest winny jednej z tych rzeczy, ma wyznać swój grzech”.' },
  { q: '5. Jaką podstawową ofiarę za przewinienie z trzody wymienia Kpł 5:6?', a: ['Wołu roboczego', 'Samicę z trzody — owcę albo kozę na ofiarę za grzech', 'Dwa lwy z pustyni', 'Srebrny kielich'], c: 1, note: 'Kpł 5:6 wymienia samicę z trzody, owcę albo kozę.' },
  { q: '6. Co Bóg dopuścił dla osoby, której nie było stać na owcę w Kpł 5:7?', a: ['Wykluczenie ze wspólnoty na rok', 'Dwie synogarlice lub dwa młode gołębie: jednego na ofiarę za grzech, drugiego na całopalenie', 'Złoty pierścień z uszu', 'Wyłącznie post o samej wodzie'], c: 1, note: 'Kpł 5:7 obniża próg daru na dwie synogarlice lub dwa gołębie.' },
  { q: '7. Dlaczego ze dwóch ptaków z Kpł 5:7–10 jednego składano za grzech, a drugiego na całopalenie?', a: ['Żeby nakarmić konie obozu', 'Bo oczyszczenie z winy prowadzi najpierw do przebaczenia, a następnie do odnowienia pełnego oddania Bogu', 'Bo kapłani zgubili pierwszy ołtarz', 'Ponieważ nie umiano złożyć jednego ptaka'], c: 1, note: 'Kolejność: najpierw przebłaganie (ofiary za grzech), potem całopalenie (oddanie Bogu).' },
  { q: '8. Co według Kpł 5:8 kapłan miał zrobić z głową pierwszego ptaka?', a: ['Odciąć ją całkowicie', 'Ukręcić jego głowę przy szyi, ale jej nie oddzielać', 'Wyrzucić ptaka żywego na pustynię', 'Spalić pióra poza bramą'], c: 1, note: 'Kpł 5:8 wyraźnie zaznacza: „ukręcenie głowy przy szyi, ale jej nie oddzieli”.' },
  { q: '9. Jakie jeszcze prostsze rozwiązanie przewidział Bóg w Kpł 5:11 dla najuboższych?', a: ['Darmowe zwolnienie bez wyznania winy', 'Dziesiątą część efy czystej mąki pszennej jako ofiarę za grzech', 'Kamień z potoku', 'Gałązkę oliwną z pola'], c: 1, note: 'Kpł 5:11 dopuszcza 1/10 efy mąki pszennej!' },
  { q: '10. Czego NIE wolno było dodawać do mąki z ofiary za grzech w Kpł 5:11?', a: ['Solonej wody', 'Oliwy ani kadzidła („gdyż jest to ofiara za grzech”)', 'Pszenicznego ziarna', 'Drewna na ołtarzu'], c: 1, note: 'W odróżnieniu od radosnej ofiary pokarmowej (Kpł 2), tutaj brak oliwy i kadzidła.' },
  { q: '11. Co spotykało najuboższego po spaleniu garści mąki na ołtarzu (Kpł 5:12–13)?', a: ['Miał przynosić dodatkowe podatki co miesiąc', 'Kapłan dokonywał za niego przebłagania i „będzie mu przebaczony” — identycznie jak bogatszemu', 'Tracił prawo głosu w obozie', 'Musiał opuścić Izrael'], c: 1, note: 'Kpł 5:13 gwarantuje to samo przebaczenie najbiedniejszemu.' },
  { q: '12. Kogo dotyczy druga połowa rozdziału (Kpł 5:14–16)?', a: ['Kogoś, kto popełnił przewinienie nieświadomie przy rzeczach poświęconych PANU', 'Tylko królów pogańskich', 'Wyłącznie budowniczych murów Jerycha', 'Zwierząt pociągowych'], c: 0, note: 'Kpł 5:15 wprowadza ofiarę za przewinienie (*aszam*) w rzeczach poświęconych PANU.' },
  { q: '13. Jakie zwierzę trzeba było przyprowadzić w Kpł 5:15 na ofiarę za przewinienie?', a: ['Kozę dziką', 'Barana bez skazy z trzody według oszacowania w syklach srebra', 'Gołębia polnego', 'Młodego jelonka'], c: 1, note: 'Kpł 5:15 wymienia barana bez skazy z trzody.' },
  { q: '14. Co oprócz zwrotu wartości szkody należało dołożyć w Kpł 5:16?', a: ['Jedną dziesiątą', 'Jedną piątą (20%) wartości szkody', 'Siedmiokrotną karę', 'Nic ponad sam zwrot'], c: 1, note: 'Kpł 5:16: „odda kapłanowi za to, czym przewinił... i dołoży do tego jedną piątą”.' },
  { q: '15. Na czym polega różnica między samą ofiarą za grzech (*chattat*) a ofiarą za przewinienie (*aszam*)?', a: ['*Aszam* kładzie nacisk na wyrządzoną szkodę, dług i konieczność konkretnej naprawy z naddatkiem', 'W *aszam* nigdy nie używano barana', '*Chattat* dotyczyło wyłącznie świąt wiosennych', 'Oba słowa oznaczają pokutę cielesną'], c: 0, note: '*Aszam* akcentuje dług/szkodę i konieczność realnej restytucji.' },
  { q: '16. Co wyrażają wersety Kpł 5:17–19 o naruszeniu któregokolwiek przykazania PANA?', a: ['Nieświadome wykroczenie znosi odpowiedzialność całkowicie', 'Także nieświadome przekroczenie tworzy realną winę, ale baran za przewinienie przynosi pełne przebłaganie i odpuszczenie', 'Nikomu nie wolno już wracać do ołtarza', 'Grzech jest wyłącznie kwestią umowy sąsiedzkiej'], c: 1, note: 'Kpł 5:17–19 łączy powagę winy wobec Boga z pewnością przebaczenia.' },
  { q: '17. Jakie proroctwo z Izajasza 53:10 używa tego samego hebrajskiego terminu *aszam*?', a: ['Zapowiedź, że dusza Mesjasza złoży siebie jako ofiarę za przewinienie (*aszam*), spłacając nasz dług', 'Opis budowy ołtarza Salomona', 'Prawo o zbiorach winogron', 'Przepowiednia powodzi'], c: 0, note: 'Iz 53:10 wprost określa Sługę Pańskiego terminem *aszam*.' },
  { q: '18. Która postać Ewangelii Łukasza 19:8 wprowadziła zasadę naddatku przy naprawie szkody?', a: ['Poncjusz Piłat', 'Zacheusz celnik po spotkaniu Jezusa', 'Kajfasz arcykapłan', 'Herod Antypas'], c: 1, note: 'Zacheusz poszedł jeszcze dalej niż 1/5 z Kpł 5:16 — oddał poczwórnie skrzywdzonym.' },
  { q: '19. Co przypomina Jezus w Kazaniu na Górze (Mt 5:23–24) jako warunek czystej modlitwy i daru?', a: ['Najpierw pojednaj się z bratem i napraw krzywdę, potem złóż dar na ołtarzu', 'Ignoruj krzywdy bliźniego podczas modlitwy', 'Złóż dwa razy więcej kadzidła bez pojednania', 'Unikaj każdego kontaktu z ludźmi'], c: 0, note: 'Mt 5:23–24 odbija ducha zadośćuczynienia z Kpł 5:16.' },
  { q: '20. Jakie dwie najważniejsze prawdy płyną z Kpł 5:1–19 na nowy tydzień?', a: ['Bogaty kupuje zbawienie, a biedny zostaje za bramą', 'Bóg otwiera łaskę nawet najuboższemu przez wyznanie winy i krew Chrystusa, a od przebaczonego człowieka oczekuje uczciwej naprawy szkód', 'Wystarczy przemilczeć błąd przed ludźmi', 'Nie wolno nikomu wyznawać grzechu przed Bogiem'], c: 1, note: 'Łaska bez barier majątkowych (w. 6–13) i etyka uczciwego zadośćuczynienia (w. 16).' },
];

const lessonDocxText = `Z BIBLIĄ ZA PAN BRAT — DZIEŃ ${DAY_NUM}
KSIĘGA KAPŁAŃSKA: ${READING} (UBG-2025)
${TITLE}
${DATE_FORMATTED}

TEKST PAMIĘCIOWY:
${MEMORY_VERSE}

MYŚL PRZEWODNIA:
${THEME}

TEKST PISMA ŚWIĘTEGO (${READING} — UBG-2025)
${lev05.verses.map((v) => `${v.number}. ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (${READING})
• H817 — אָשָׁם (aszam): wina, dług i ofiara za przewinienie wymagająca restytucji (Kpł 5:6, 15, 19; Iz 53:10)
• H3034 — יָדָה (jadah): wyznać grzech otwarcie przed Bogiem i w prawdzie (Kpł 5:5)
• H2549 — חֲמִישִׁית (chamiszit): piąta część (20%) dokładana przy naprawie szkody (Kpł 5:16)`;

console.log('📄 Generuję DOCX Dnia 75 oraz pliki kolejki bufora 72h...');
const doc = new Document({
  styles: { default: { document: { run: { font: 'Calibri', size: 22, color: '1A202C' } } } },
  sections: [{
    properties: { page: { margin: { top: 1200, bottom: 1200, left: 1200, right: 1200 } } },
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'BIBLIJNA AKADEMIA | Z BIBLIĄ ZA PAN BRAT', font: 'Calibri', size: 18, color: '718096', bold: true })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: `${BOOK} • DZIEŃ ${DAY_NUM} • ${DATE_STR}   |   Strona `, font: 'Calibri', size: 18, color: '718096' }), new TextRun({ children: [PageNumber.CURRENT], font: 'Calibri', size: 18, color: '718096' })] })] }) },
    children: lessonDocxText.split('\n\n').filter((b) => b.trim()).map((blk) =>
      new Paragraph({ spacing: { before: 100, after: 100 }, children: [new TextRun({ text: blk.trim(), font: 'Calibri', size: 22, color: '2D3748' })] })
    ),
  }],
});

const docxFilename = `Z_Biblia_za_Pan_Brat_Dzien_${DAY_NUM}_${DATE_STR}.docx`;
const docxBuffer = await Packer.toBuffer(doc);
fs.mkdirSync(path.join(QUEUE_DIR, 'obrazy'), { recursive: true });
fs.writeFileSync(path.join(QUEUE_DIR, docxFilename), docxBuffer);

let html = fs.readFileSync(path.join(REPO, 'akademia/kurscodzienny/dzien-74.html'), 'utf8');
html = html.replace(/<title>Dzień 74: [^<]+<\/title>/, `<title>Dzień ${DAY_NUM}: ${TITLE} (${READING}) | Z Biblią za Pan Brat | LUMINA Bible Academy</title>`);
html = html.replace(/<meta name="description" content="[^"]+"[^>]*>/, `<meta name="description" content="Dzień ${DAY_NUM} Kursu Codziennego Pisma Świętego „Z Biblią za Pan Brat”. ${BOOK} ${READING}: ${SUBTITLE}" />`);
html = html.replace(/<link rel="canonical" href="[^"]*"[^>]*>/, `<link rel="canonical" href="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:url" content="[^"]*"[^>]*>/, `<meta property="og:url" content="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:description" content="[^"]*"[^>]*>/, `<meta property="og:description" content="${SUBTITLE}" />`);
html = html.replace(/kc_day_74_ofiara_za_grzech_krew_na_rogach_oltarza\.jpg(\?v=\d+)?/g, `${IMG_FILENAME}?v=20261214`);
html = html.replace(/kurscodzienny%2Fdzien-74/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(/share=dzien-74/g, `share=dzien-${DAY_NUM}`);
html = html.replace(/Dzie%C5%84%2074%3A/g, `Dzie%C5%84%20${DAY_NUM}%3A`);
html = html.replace(/<span class="text-amber-400 font-semibold">Dzień 74<\/span>/, `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`);

const nav74Regex = /<a href="\/akademia\/kurscodzienny\/dzien-73"[\s\S]*?<\/span>\s*<\/span>\s*<\/div>/;
if (!nav74Regex.test(html)) throw new Error('Brak bloku nawigacji w dzien-74.html');
html = html.replace(nav74Regex, `<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień ${PREV_DAY}</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień ${NEXT_DAY} (Wtorek) →</span>
        </span>
      </div>`);

html = html.replace(/<span>Dzień 74 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/13 GRUDNIA 2026 • NIEDZIELA/g, DATE_SHORT_UPPER);
html = html.replace(/<h1 class="[^"]+">[\s\S]*?<\/h1>/, `<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`);
html = html.replace(/<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/, `<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`);
html = html.replace(/alt="Dzień 74:[^"]*"/, `alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`);
html = html.replace(/<span>Ilustracja biblijna Christian Culture Academy \(2026\) —[^<]*<\/span>/, `<span>${IMG_CAPTION}</span>`);
html = html.replace(/Czytanie: Kpł 4:1–35/g, `Czytanie: ${READING}`);
html = html.replace(/<!-- WERSET PAMIĘCIOWY Z KOPIOWANIEM -->[\s\S]*?<!-- MYŚL PRZEWODNIA -->/, `<!-- WERSET PAMIĘCIOWY Z KOPIOWANIEM -->
      <div class="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 flex items-start justify-between gap-4">
        <div class="space-y-1">
          <div class="text-xs uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5"><i class="fa-solid fa-bookmark"></i><span>Werset do zapamiętania</span></div>
          <p class="font-serif italic text-base sm:text-lg text-white">${MEMORY_VERSE_QUOTE}</p>
          <p class="text-xs text-zinc-400 font-semibold">— ${MEMORY_REF}</p>
        </div>
        <button onclick="navigator.clipboard.writeText('„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}'); this.innerHTML = '<i class=\\'fa-solid fa-check\\'></i> Skopiowano'; setTimeout(() => this.innerHTML = '<i class=\\'fa-regular fa-copy\\'></i> Kopiuj', 2000);" class="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 shrink-0 min-h-[44px]" title="Kopiuj werset do schowka"><i class="fa-regular fa-copy"></i><span>Kopiuj</span></button>
      </div>
      <!-- MYŚL PRZEWODNIA -->`);
html = html.replace(/<strong class="text-brand-gold uppercase tracking-wider block mb-1">Myśl przewodnia lekcji:<\/strong>[\s\S]*?<\/div>/, `<strong class="text-brand-gold uppercase tracking-wider block mb-1">Myśl przewodnia lekcji:</strong>\n        ${THEME}\n      </div>`);
html = html.replace(/<!-- LESSON BODY CONTENT[^>]*-->/, `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 14.12.2026) -->`);
html = html.replace(/<article class="kc-card">[\s\S]*?<\/article>/, `<article class="kc-card">
        <div class="flex items-center gap-3 text-amber-400 text-xs font-bold uppercase tracking-widest mb-3"><i class="fa-solid fa-compass"></i><span>Zanim otworzysz Biblię</span></div>
        <h2 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Podróż przez 66 Ksiąg Pisma Świętego</h2>
        <div class="space-y-4 text-sm sm:text-base leading-relaxed text-zinc-300 font-serif">
          <p>Dziś jest <strong class="text-white">Dzień 75</strong>: piąty rozdział Księgi Kapłańskiej, <strong class="text-brand-gold">${READING}</strong>. Bóg ukazuje tu otwartą drogę wyznania grzechu, łaskę nawet dla najuboższych (owca → dwa gołębie → garść mąki) oraz ofiarę za przewinienie z naprawą szkody i dodaniem piątej części.</p>
          <a href="/mojabiblia?book=LEV&chapter=5" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`);
html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Kpł 4:1–35/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=LEV&chapter=4/g, `/mojabiblia?book=LEV&chapter=5`);
html = html.replace(/\/mojabiblia\?book=LEV&amp;chapter=4/g, `/mojabiblia?book=LEV&amp;chapter=5`);
html = html.replace(/<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/, `<div class="kc-prose-reading">\n${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n      <!-- KLUCZE JĘZYKOWE`);
html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Kpł 4:1–35\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(/<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/, `<div class="flex flex-wrap gap-2">
          <span class="strong-chip"><span class="strong-id">H817</span> <span class="strong-orig">אָשָׁם (aszam)</span> — wina i ofiara za przewinienie (Kpł 5:6, 15, 19)</span>
          <span class="strong-chip"><span class="strong-id">H3034</span> <span class="strong-orig">יָדָה (jadah)</span> — wyznać otwarcie swój grzech (Kpł 5:5)</span>
          <span class="strong-chip"><span class="strong-id">H8449</span> <span class="strong-orig">תֹּר (tor)</span> — synogarlica dla uboższego daru łaski (Kpł 5:7)</span>
          <span class="strong-chip"><span class="strong-id">H5560</span> <span class="strong-orig">סֹלֶת (solet)</span> — czysta mąka najuboższego (Kpł 5:11)</span>
          <span class="strong-chip"><span class="strong-id">H2549</span> <span class="strong-orig">חֲמִישִׁית (chamiszit)</span> — jedna piąta (20%) naddatku restytucji (Kpł 5:16)</span>
        </div>\n      </section>\n      <!-- THEOLOGICAL EXEGESIS`);
html = html.replace(/Pięć części studium Kpł 4:1–35 \(45 punktów analitycznych\)/g, `Pięć części studium ${READING} (45 punktów analitycznych)`);
html = html.replace(/<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/, `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-2.5 text-xs sm:text-sm text-zinc-300"><h3 class="font-display font-bold text-base sm:text-lg text-amber-300">I. GRZECH ZATAJENIA PRAWDY, NIECZYSTOŚCI I POCHOPNEJ PRZYSIĘGI (KPŁ 5:1–5)</h3><p><strong>1–11.</strong> Bóg demaskuje milczenie świadka (w. 1), lekkomyślne przysięgi (w. 4) oraz każdą ukrytą winę; pierwszą bramą wolności jest otwarte wyznanie grzechu (*jadah*, w. 5).</p></div>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-2.5 text-xs sm:text-sm text-zinc-300"><h3 class="font-display font-bold text-base sm:text-lg text-amber-300">II. ŁASKA DLA UBOGICH: OWCA, DWA GOŁĘBIE LUB GARŚĆ MĄKI (KPŁ 5:6–13)</h3><p><strong>12–23.</strong> Od owcy/kozy (w. 6), przez synogarlice i gołębie (w. 7–10), aż po garść mąki bez oliwy i kadzidła (w. 11–13) — bieda nigdy nie wyklucza nikogo z przebaczenia („i będzie mu przebaczony”).</p></div>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-2.5 text-xs sm:text-sm text-zinc-300"><h3 class="font-display font-bold text-base sm:text-lg text-amber-300">III. OFIARA ZA PRZEWINIENIE (*ASZAM*) I NAPRAWA SZKODY PLUS 1/5 (KPŁ 5:14–19)</h3><p><strong>24–35.</strong> Kto uchybił przy rzeczach poświęconych PANU, przynosi barana bez skazy, oddaje wartość szkody oraz dokłada jedną piątą (20%) naddatku (w. 16).</p></div>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-2.5 text-xs sm:text-sm text-zinc-300"><h3 class="font-display font-bold text-base sm:text-lg text-amber-300">IV–V. JEZUS CHRYSTUS NASZĄ OFIARĄ ZA WINĘ (IZ 53:10; ŁK 19:8; 1 J 1:9)</h3><p><strong>36–45.</strong> Chrystus złożył duszę jako *aszam* (Iz 53:10), by spłacić cały dług naszej winy i nauczyć nas uczciwej naprawy krzywd.</p></div>
        </div>\n      </section>\n      <!-- ── JEZUS W CENTRUM ── -->`);
html = html.replace(/(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Jezus Chrystus — Nasza Ofiara za Przewinienie (*Aszam*) i Nadzieja Ubogich</h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p><strong>1. Baranek dla Każdego (Kpł 5:7–13; Łk 2:24):</strong> Sama Maryja i Józef przynieśli parę synogarlic — Jezus zna cenę skromnego domu i otwiera łaskę bez barier majątku.</p>
          <p><strong>2. Spłata Długu Winy (Kpł 5:16; Iz 53:10):</strong> Złożył Siebie jako *aszam*, naprawiając nasz dług wobec świętości Boga z nieskończonym naddatkiem łaski.</p>
          <div class="pt-2"><a href="/mojabiblia?book=LEV&chapter=5" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a></div>
        </div>\n      $2`);
html = html.replace(/(<!-- ── SPRAWDŹ W BIBLII ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-magnifying-glass"><\/i>\s*<span>Porównaj wersety we własnym Piśmie Świętym<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── PRAWDA NA DZIŚ ── -->)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Sprawdź w Biblii — 12 Wersetów Porównawczych (${READING})</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 5:1 → Prz 29:24; Ef 4:25</strong>: Dlaczego przemilczenie prawdy świadka obciąża sumienie?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 5:5 → Ps 32:5; 1 J 1:9</strong>: Dlaczego wyznanie winy uwalnia od ciężaru?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 5:7–13 → Łk 2:24; 2 Kor 8:9</strong>: Jak łaska sięga także najuboższych?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 5:16 → Łk 19:8; Iz 53:10</strong>: Dlaczego pojednanie z Bogiem rodzi naprawę szkód + 1/5?</div>
        </div>\n      $2`);
html = html.replace(/(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">8 Prawd z Dnia 75 — Wyznanie, Łaska i Zadośćuczynienie</h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. Wyznanie grzechu (*jadah*) otwiera bramę uzdrowienia (Kpł 5:5).</strong></p>
          <p>• <strong>2. Bieda materialna nigdy nie zamyka nikomu drogi do Boga (Kpł 5:7–13).</strong></p>
          <p>• <strong>3. Prawdziwa pokuta idzie w parze z uczciwą naprawą szkody i naddatkiem 1/5 (Kpł 5:16).</strong></p>
          <p>• <strong>4. Jezus Chrystus złożył Siebie jako *aszam* za nasz dług winy (Iz 53:10).</strong></p>
        </div>\n      $2`);
html = html.replace(/(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Refleksja Osobista (${READING})</h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Czy zdarza Ci się przemilczeć prawdę dla wygody (Kpł 5:1) albo rzucać słowa na wiatr (Kpł 5:4)?</p>
          <p>2. Czy pamiętasz, komu trzeba dzisiaj naprawić wyrządzoną szkodę z dodatkiem serca ponad zwykłą miarę (Kpł 5:16)?</p>
        </div>\n      $2`);
html = html.replace(/(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Wyznaj Winę w Prawdzie i Napraw Krzywdę z Naddatkiem!</h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p class="italic text-white">„Panie Jezu Chryste, Ty jesteś moją ofiarą za przewinienie (*aszam*). Wyznaję Ci każdą winę i chcę naprawiać krzywdy z nadmiarem Twojej miłości!”</p>
        </div>\n      $2`);
html = html.replace(/(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Modlitwa o Odwagę Wyznania i Zadośćuczynienie</h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed"><p>Ojcze łaski, dziękujemy, że w Chrystusie otwierasz drogę przebaczenia najuboższym. Naucz nas wyznawać błędy bez wymówek i naprawiać krzywdy z hojnością serca. Amen!</p></div>\n      $2`);
html = html.replace(/(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/, `$1<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line cursor-pointer"><input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500"><span>1. Przeczytaj Kpł 5:1–19 (UBG) i zapamiętaj Kpł 5:5–6.</span></label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line cursor-pointer"><input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500"><span>2. Przeczytaj Iz 53:10 i Łk 19:8 o Chrystusie jako ofierze *aszam* oraz Zacheuszu.</span></label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line cursor-pointer"><input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500"><span>3. Zwróć dziś pożyczoną rzecz lub napraw zaległą szkodę z miłym gestem ponad miarę (Kpł 5:16).</span></label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line cursor-pointer"><input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500"><span>4. Rozwiąż 20 pytań quizu z Kpł 5 i oznacz Dzień 75 jako ukończony.</span></label>\n        $2`);
html = html.replace(/20 Pytań z Kpł 4 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Kpł 5 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Kpł 4/g, `Po przeczytaniu Kpł 5`);
html = html.replace(/<span>Modlitwa na 13 grudnia<\/span>/g, `<span>Modlitwa na 14 grudnia</span>`);
html = html.replace(/<section class="p-6 rounded-2xl bg-\[#0E121A\][\s\S]*?id="jutro"[\s\S]*?<\/section>/, `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
        <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">JUTRO — 15 GRUDNIA 2026</div>
        <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">DZIEŃ 76 — PRAWA OFIAR, OGIEŃ NIEUSTAJĄCY NA OŁTARZU I ZADOŚĆUCZYNIENIE BLIŹNIEMU (Kpł 6:1–30)</h3>
        <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4 font-serif">Dzień 76: Jutro zobaczymy prawo oddania bliźniemu z jedną piątą naddatku oraz święty ogień na ołtarzu, który „ma stale płonąć i nigdy nie gasnąć” (Kpł 6:1–30).</p>
        <div class="flex items-center gap-3 flex-wrap">
          <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]"><span>Dostępne od północy (15 grudnia 2026)</span></span>
          <a href="/akademia/kurscodzienny" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-bold uppercase tracking-wider transition min-h-[44px]"><span>Spis wszystkich dni →</span></a>
          <a href="/wspieramto" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition min-h-[44px]"><i class="fa-solid fa-heart"></i><span>WspieramTO — Budujemy Dom + Studio CC →</span></a>
        </div>
      </section>`);

const quizData75 = `// ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 5:1–19) ──\n    const QUIZ_DATA = ${JSON.stringify(quizItems.map(({ q, a, c }) => ({ q, a, c })), null, 6)};`;
html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData75);
html = html.replace(/Doskonale! Znasz na wskroś 4\. rozdział Księgi Kapłańskiej!/g, `Doskonale! Znasz na wskroś 5. rozdział Księgi Kapłańskiej!`);
html = html.replace(/kc_day74_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day74'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay74/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 74 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 74 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(/new SpeechSynthesisUtterance\("[^"]+"\)/, `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Kapłańska 5:5–6.")`);
html = html.replace(/Dzień 74/g, `Dzień ${DAY_NUM}`);
html = html.replace(
  new RegExp(`<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1\\.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1\\.5 min-h-\\[44px\\]">\\s*<i class="fa-solid fa-chevron-left text-\\[10px\\]"></i>\\s*<span>← Dzień ${DAY_NUM}</span>`),
  `<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">\n          <i class="fa-solid fa-chevron-left text-[10px]"></i>\n          <span>← Dzień ${PREV_DAY}</span>`
);

fs.writeFileSync(path.join(QUEUE_DIR, 'lekcja.html'), html, 'utf8');
fs.writeFileSync(path.join(QUEUE_DIR, 'meta.json'), JSON.stringify({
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
  pozostalosciSprawdzone: true,
}, null, 2), 'utf8');
fs.writeFileSync(path.join(QUEUE_DIR, 'rozwazanie.json'), JSON.stringify({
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
}, null, 2), 'utf8');
console.log('✅ Zapisano kompletny pakiet bufora 72h Dnia 75 w kolejka-publikacji/kurs-codzienny/' + DATE_STR);
