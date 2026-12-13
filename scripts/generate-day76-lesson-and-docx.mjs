#!/usr/bin/env node
/**
 * Generator Dnia 76 Kursu Codziennego „Z Biblią za Pan Brat” (15 grudnia 2026 r., Wtorek)
 * KSIĘGA KAPŁAŃSKA — Rozdział 6 (Kpł 6:1–30, UBG-2025)
 * Zapisuje WYŁĄCZNIE do kolejki bufora 72h: kolejka-publikacji/kurs-codzienny/2026-12-15/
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
const DAY_NUM = 76;
const PREV_DAY = 75;
const NEXT_DAY = 77;
const DATE_STR = '2026-12-15';
const DATE_FORMATTED = '15 GRUDNIA 2026 R. (WTOREK)';
const DATE_SHORT_UPPER = '15 GRUDNIA 2026 • WTOREK';
const BOOK = 'KSIĘGA KAPŁAŃSKA';
const READING = 'Kpł 6:1–30';
const TITLE = 'ZADOŚĆUCZYNIENIE BLIŹNIEMU I OGIEŃ NIEUSTAJĄCY NA OŁTARZU PANA';
const SUBTITLE =
  'Uczciwość wobec bliźniego w zwrocie szkody plus jedna piąta oraz prawo nieustannego ognia całopalenia, który nigdy nie gaśnie w sercu i Przybytku (Kpł 6:1–30)';
const MEMORY_REF = 'Księga Kapłańska 6:12–13 (UBG)';
const MEMORY_VERSE_QUOTE =
  'A ogień na ołtarzu będzie płonął nieustannie, nie będzie gaszony. Kapłan rozpali na nim drwa każdego ranka i położy na nim ofiarę całopalną, i spali na nim tłuszcz ofiar pojednawczych. Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'Szósty rozdział Księgi Kapłańskiej łączy dwa filary codziennej świętości: odpowiedzialność przed człowiekiem i ciągłość płomienia przed Bogiem! Najpierw (Kpł 6:1–7) Bóg nazywa po imieniu grzech wobec bliźniego — zatajenie depozytu, oszustwo, rabunek lub fałszywą przysięgę w sprawie zgubionej rzeczy — jako „przewinienie przeciwko PANU” (w. 2): nie można pojednać się z ołtarzem, dopóki nie odda się bliźniemu całej należności z dodatkiem jednej piątej (w. 5–7)! Następnie (Kpł 6:8–30) Bóg ustanawia prawo kapłańskiej służby przy ołtarzu: całopalenie płonie przez całą noc aż do rana, każdego poranka kapłan dokłada świeże drwa, a refren rozdziału brzmi dwukrotnie jak bicie serca Przymierza: „Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony” (w. 12–13). W Jezusie Chrystusie — naszym Arcykapłanie i Płomieniu Ducha (Rz 12:11; Mt 5:23–24) — uczciwa naprawa krzywd idzie zawsze w parze z żarem codziennej relacji z Bogiem!';

const IMG_FILENAME = 'kc_day_76_ogien_nieustajacy_na_oltarzu.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2026) — Księga Kapłańska 6:1–30 (UBG)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const lev06 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bible/ubg-2025/LEV-006.json'), 'utf8'));
if (!lev06.verses || lev06.verses.length !== 30) {
  throw new Error(`Nieoczekiwana liczba wersetów w LEV-006.json: ${lev06.verses?.length}`);
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const buildVersesParagraphsHtml = () =>
  lev06.verses.map((v) => `          <p><sup class="text-amber-400 font-bold mr-1">${v.number}</sup>${escapeHtml(v.text.trim())}</p>`).join('\n');

const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Siedemdziesiąty Szósty

**Czy wiesz, dlaczego Bóg w szóstym rozdziale Księgi Kapłańskiej nakazał dwukrotnie, aby ogień na ołtarzu nie gasł nigdy — ani w dzień, ani w noc — i połączył to z oddaniem krzywdy bliźniemu zanim jeszcze przyjdziesz na modlitwę?**

Zatrzymaj się w ten wtorkowy poranek, piętnastego grudnia dwa tysiące dwudziestego szóstego roku. Kiedy w grudniowym zabieganiu planujesz kolejne zadania, warto zadać sobie szczere pytanie o porządek serca. Tato, dlaczego najpierw wzywasz nas do uczciwości wobec drugiego człowieka przy pożyczonej rzeczy i zgubionym skarbie, a zaraz potem każesz kapłanowi rozkładać każdego poranka świeże drwa, żeby święty ogień na ołtarzu płonął nieprzerwanie?

Szósty rozdział Księgi Kapłańskiej otwiera potężna prawda: kto zataił powierzoną rzecz, oszukał bliźniego albo zaparł się znalezionej zguby (wersety od pierwszego do piątego), popełnił najpierw przewinienie przeciwko PANU! Kolejność naprawy jest w Biblii niezłomna: najpierw zwracasz całą należność i dokładasz jedną piątą temu, kogo skrzywdziłeś, w dniu swojej ofiary — i dopiero wtedy kapłan dokonuje za ciebie przebłagania (wersety piąty do siódmego). Zaraz potem rozdział przenosi wzrok na ołtarz całopalenia: przez całą noc do rana płonie ofiara, kapłan w lnianej szacie wynosi popiół poza obóz i każdego poranka dokłada nowego drewna, a refren powtarza się dwukrotnie w wersetach dwunastym i trzynastym: „Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony”. Również codzienna ofiara pokarmowa z oliwą i kadzidłem towarzyszy każdej służbie jako wyraz nieprzerwanej wdzięczności i oddania.

Psychologia relacji i duchowej wytrzymałości uczy dokładnie tego samego: nic tak szybko nie wygasza wewnętrznego ognia pokoju jak nienaprawiona krzywda wobec drugiego człowieka ani nic tak skutecznie nie chroni przed wypaleniem jak codzienny poranny rytm odnawiania drwa na ołtarzu serca.

Prawda Nowego Testamentu rozpala to wezwanie jeszcze jaśniej w osobie Jezusa Chrystusa! W Kazaniu na Górze (Ewangelia Mateusza rozdział piąty, wersety dwudziesty trzeci i dwudziesty czwarty) Pan Jezus cytuje dokładnie tę kolejność z szóstego rozdziału Księgi Kapłańskiej: zostaw dar przed ołtarzem i najpierw pojednaj się z bratem! A Apostoł Paweł w Liście do Rzymian rozdziale dwunastym wersecie jedenastym woła do nas: „W gorliwości nie ustawajcie, bądźcie płomiennego ducha, służcie Panu”. Chrystus dał na krzyżu ogień doskonałej ofiary raz na zawsze, a Duch Święty sprawia, że ogień wdzięczności nie gaśnie w nas nawet w najchłodniejsze grudniowe noce!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„A ogień na ołtarzu będzie płonął nieustannie, nie będzie gaszony. Kapłan rozpali na nim drwa każdego ranka i położy na nim ofiarę całopalną, i spali na nim tłuszcz ofiar pojednawczych. Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony.” (Księga Kapłańska, rozdział szósty, wersety dwunasty i trzynasty, UBG)

Zadanie Taktyczne:
Nie pozwól dziś wygasnąć porannemu ogniowi serca przez pośpiech ani nie odkładaj naprawy drobnej krzywdy wobec najbliższych czy współpracowników. Przeczytaj cały szósty rozdział Księgi Kapłańskiej oraz List do Rzymian rozdział dwunasty werset jedenasty, usuń „popiół” dawnych żalów i dołóż dziś rano świeże drwo Słowa Bożego oraz wdzięczności.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Ojcze światła i ognia nieustającego, dziękuję Ci za szósty rozdział Księgi Kapłańskiej, który przypomina, że prawdziwa pobożność zaczyna się od uczciwości wobec bliźniego i trwa przez codzienną wierność przy Twoim ołtarzu! Przepraszam Cię za chwile duchowego chłodu, za zaniedbanie porannej rozmowy z Tobą i za każdą sprawę wobec ludzi, którą odłożyłem na później. Panie Jezu Chryste, Ty jesteś ogniem miłości, który nie gaśnie; oczyść dziś moje serce z popiołu zniechęcenia, naucz naprawiać krzywdy z hojnością i utrzymuj płomień Ducha Świętego żywy w każdym momencie tego wtorku. Tobie chwała na wieki. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Zbuduj dziś swoje życie według wiernego wzoru Pisma Świętego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się światłem Ewangelii z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech PAN ognia niegasnącego błogosławi Ci dzisiaj czystym sumieniem w relacjach z ludźmi, świeżą siłą każdego poranka i pokojem Chrystusa, który ogrzewa Twój dom oraz służbę. Dobrego dnia! Podaj dalej.`;

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 76 (15 grudnia 2026 r., Wtorek)
📖 Księga Kapłańska 6:1–30: Zadośćuczynienie Bliźniemu i Ogień Nieustający na Ołtarzu PANA

Czy wiesz, dlaczego Kpł 6 zestawia zwrot szkody bliźniemu + 1/5 z nakazem: „Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony” (Kpł 6:12–13)?

W 76. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) studiujemy 6. rozdział Księgi Kapłańskiej (Kpł 6:1–30: https://polskieradio.cc/mojabiblia?book=LEV&chapter=6). Pierwsza część (w. 1–7) stawia sprawę ostro: oszustwo lub zatajenie rzeczy bliźniego to grzech przeciwko PANU — zanim kapłan dokona przebłagania, winowajca oddaje całą szkodę plus jedną piątą bezpośrednio pokrzywdzonemu (Mt 5:23–24). Druga część (w. 8–30) opisuje nieustanny ogień ołtarza: kapłan wynosi popiół i każdego ranka dokłada świeże drwa, aby święty płomień nigdy nie zgasł (Rz 12:11)!

Jezus mówi dziś do Ciebie:
• „A ogień na ołtarzu będzie płonął nieustannie, nie będzie gaszony...” (Kpł 6:12–13, UBG)
• „W gorliwości nie ustawajcie, bądźcie płomiennego ducha, służcie Panu.” (Rz 12:11, UBG)

Zadanie Taktyczne:
• Czytaj: Kpł 6:1–30 oraz Mt 5:23–24, Rz 12:11 i 1 Tes 5:19.
• Wierz: Ogień rozpalony przez Boga na ołtarzu łaski płonie wiernie — naszym zadaniem jest codziennie dokładać drwa i usuwać popiół.
• Działaj: Napraw dziś szkodę lub nieporozumienie wobec bliźniego i odnów poranną chwilę z Bogiem.

Studiuj pełny tekst UBG, kody Stronga, egzegezę i quiz:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-76

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 76 (Kpł 6:13): „Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony.” Czytaj Kpł 6:1–30: polskieradio.cc/akademia/kurscodzienny/dzien-76`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Studio Christian Culture TV w głębokiej czerni (#000000) i Champagne Gold (#C4A35A). W tle dziedziniec Namiotu Zgromadzenia o świcie: miedziany ołtarz z czterema rogami i niegasnący złoty płomień na cedrowych polanach. Tytuł: „DZIEŃ 76: ZADOŚĆUCZYNIENIE BLIŹNIEMU I OGIEŃ NIEUSTAJĄCY NA OŁTARZU (KPŁ 6:1–30)”.

[TREŚĆ]
Noemi i Sara: Od uczciwego zwrotu powierzonej rzeczy i jednej piątej naddatku (w. 1–7), aż po dwukrotny nakaz Boga: „Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony” (w. 12–13)! Usuwaj popiół i dokładaj drwa każdego ranka (Rz 12:11). Czytaj, wierz, działaj! Jutro w Dniu 77 — Kpł 7:1–38!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: RESTYTUCJA WOBEC BLIŹNIEGO (+1/5) ORAZ PRAWO OGNIOWE OŁTARZA — KSIĘGA KAPŁAŃSKA 6
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 15 grudnia 2026 r.

Szósty rozdział Księgi Kapłańskiej (Kpł 6:1–30) ukazuje nierozerwalną więź między etyką społeczną a liturgią ołtarza: zatajenie depozytu czy szkody wobec bliźniego wymaga pełnego zwrotu z 20-procentowym naddatkiem przed ofiarą (w. 1–7), a sam ołtarz całopalenia ma płonąć nieprzerwanie dniem i nocą (w. 12–13), zapowiadając gorliwość ducha w Nowym Testamencie (Rz 12:11).

🌐 Źródła: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

const quizItems = [
  { q: '1. Jak Kpł 6:2 nazywa oszukanie lub zatajenie powierzonej rzeczy wobec bliźniego?', a: ['Drobny błąd sąsiedzki bez znaczenia religijnego', 'Przewinieniem przeciwko PANU', 'Sprawą wyłącznie dla straży miejskiej', 'Zwykłym przypadkiem losowym'], c: 1, note: 'Kpł 6:2 wprost uczy, że krzywda wyrządzona bliźniemu jest przewinieniem przeciwko PANU.' },
  { q: '2. Jakie sytuacje nieuczciwości wymienia Kpł 6:2–3?', a: ['Niesprawiedliwą cenę zboża w Egipcie', 'Zaparcie się rzeczy powierzonej lub oddanej do przechowania, zrabowanie, oszustwo, zatajenie znalezionej zguby i fałszywą przysięgę', 'Zbyt długą podróż w szabat', 'Brak pieczęci królewskiej'], c: 1, note: 'Kpł 6:2–3 wylicza depozyt, przechowanie, rabunek, oszustwo oraz znalezioną zgubę.' },
  { q: '3. Co winowajca z Kpł 6:4–5 musiał zwrócić pokrzywdzonemu?', a: ['Połowę wartości po roku', 'Całą należność powiększoną o jedną piątą (20%)', 'Tylko przeprosiny bez zwrotu', 'Jedną dziesiątą wartości'], c: 1, note: 'Kpł 6:5: „Zwróci całą należność i dołoży do niej jedną piątą”.' },
  { q: '4. KIEDY należało oddać należność z jedną piątą według Kpł 6:5?', a: ['Miesiąc po złożeniu ofiary', 'W dniu swojej ofiary za przewinienie — oddając wprost temu, do kogo to należało', 'Dopiero w roku jubileuszowym', 'Nigdy, jeśli zapomniało się imienia'], c: 1, note: 'Kpł 6:5 podkreśla oddanie właścicielowi w dniu ofiary za przewinienie (por. Mt 5:23–24).' },
  { q: '5. Jaką ofiarę przyprowadzał potem winowajca do kapłana w Kpł 6:6?', a: ['Dwa młode byki', 'Barana z trzody bez skazy na ofiarę za przewinienie według oszacowania', 'Srebrny świecznik', 'Gołębia polnego'], c: 1, note: 'Kpł 6:6 nakazuje przyprowadzić barana bez skazy na ofiarę za przewinienie.' },
  { q: '6. Co było warunkiem przebłagania i przebaczenia w Kpł 6:7?', a: ['Ukrycie nazwiska pokrzywdzonego', 'Zadośćuczynienie człowiekowi + ofiara przebłagalna przed PANEM', 'Siedem dni milczenia', 'Ucieczka do miasta schronienia'], c: 1, note: 'Naprawa krzywdy ludzkiej i ofiara przebłagalna dają pełne przebaczenie (w. 5–7).' },
  { q: '7. Do kogo PAN zwraca się od wersetu Kpł 6:8–9?', a: ['Do króla Judy', 'Do Mojżesza z prawem dla Aarona i jego synów (kapłanów) dotyczącym całopalenia', 'Do starszych pokolenia Dana', 'Do posłańców z Filistei'], c: 1, note: 'Kpł 6:8–30 daje szczegółowe instrukcje kapłańskie („prawo całopalenia”, pokarmowej i za grzech).' },
  { q: '8. Jak długo ofiara całopalna miała płonąć na ołtarzu według Kpł 6:9?', a: ['Tylko w południe przez godzinę', 'Przez całą noc aż do rana — bez przerwy', 'Raz w miesiącu w nów księżyca', 'Tylko przez pięć dni'], c: 1, note: 'Kpł 6:9 mówi o całopaleniu palonym przez całą noc aż do rana.' },
  { q: '9. Jakie szaty zakładał kapłan przed zebraniem popiołu z ołtarza w Kpł 6:10?', a: ['Zbroję z brązu', 'Lnianą szatę i na ciało lniane spodnie', 'Fioletowy płaszcz królewski', 'Szatę z wielbłądziej sierści'], c: 1, note: 'Kpł 6:10 nakazuje godną lnianą szatę kapłańską i lniane spodnie.' },
  { q: '10. Dlaczego przed wyniesieniem popiołu za obóz kapłan zdejmował lniane szaty i przebierał się w inne (Kpł 6:11)?', a: ['Żeby sprzedać je na targu', 'Dla zachowania świętości szat służby świątynnej oraz porządku poza obozem na czystym miejscu', 'Ponieważ było bardzo zimno w nocy', 'Aby ukryć tożsamość'], c: 1, note: 'Kpł 6:11 chroni świętość szat liturgicznych i wskazuje „czyste miejsce” poza obozem.' },
  { q: '11. Co kapłan musiał czynić na ołtarzu każdego ranka (Kpł 6:12)?', a: ['Zalewać ołtarz wodą i zaczynać od zera w przyszłym tygodniu', 'Rozpalić na nim drwa każdego ranka, położyć całopalenie i spalić tłuszcz ofiar pojednawczych', 'Zamknąć bramę Przybytku na cały dzień', 'Opuścić dziedziniec o wschodzie słońca'], c: 1, note: 'Codzienna wierność rutyny poranka: świeże drwa na tym samym nieugaszonym ogniu.' },
  { q: '12. Jakie zdanie jest powtórzone dwukrotnie w Kpł 6:12 i 6:13?', a: ['Ołtarz należy przenosić co siedem dni', '„Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony.”', 'Tylko starsi mogą patrzeć na dym', 'Wodę należy wylewać o północy'], c: 1, note: 'Dwukrotny refren (tamid lo tichbe) w Kpł 6:12–13.' },
  { q: '13. Co oznaczają słowa „nieustannie” (hebr. tamid) i „nie będzie gaszony” dla wierzącego dziś?', a: ['Że wolno modlić się tylko raz w roku', 'Nieprzerwaną ciągłość łaski Bożej oraz codzienną gorliwość modlitwy i Słowa (Rz 12:11; 1 Tes 5:17)', 'Że trzeba spać przy ognisku w lesie', 'Że Bóg działa wyłącznie nocą'], c: 1, note: 'Ogień raz rozpalony z nieba podtrzymuje się codziennym dokładaniem drewna wiary.' },
  { q: '14. Kogo dotyczy prawo ofiary pokarmowej w Kpł 6:14–16?', a: ['Tylko cudzoziemców spoza obozu', 'Synów Aarona składających garść mąki z oliwą i kadzidłem na miłą woń dla PANA oraz jedzących resztę bez zakwasu', 'Rzemieślników kujących srebro', 'Pasterzy kóz'], c: 1, note: 'Kpł 6:14–16 opisuje pamiątkę na ołtarzu i udział kapłanów na dziedzińcu Namiotu.' },
  { q: '15. Dlaczego reszty ofiary pokarmowej z Kpł 6:17 NIE wolno było piec na zakwasie?', a: ['Bo zabrakło soli w obozie', 'Ponieważ była to rzecz najświętsza — jak ofiara za grzech i za przewinienie — a brak zakwasu oznacza czystość bez zepsucia', 'Ponieważ piece nie działały rano', 'Żeby szybciej wystygła'], c: 1, note: 'Kpł 6:17 podkreśla: jest to rzecz najświętsza (kodesz kodaszim).' },
  { q: '16. Kto mógł spożywać tę część ofiary pokarmowej w Kpł 6:18?', a: ['Każdy mężczyzna spośród synów Aarona na miejscu świętym', 'Wszyscy kupcy z pustyni', 'Żołnierze po wygranej bitwie', 'Nikt w Izraelu'], c: 1, note: 'Kpł 6:18 mówi o mężczyznach z rodu kapłańskiego Aarona (ustawa wieczna).' },
  { q: '17. Czym różniła się ofiara pokarmowa składana w dniu namaszczenia samego kapłana w Kpł 6:20–23?', a: ['Składano jej połowę rano, połowę wieczorem i w całości spalano ją na ołtarzu — kapłan jej nie jadł', 'Składano ją z samego miodu', 'Oddawano ją mieszkańcom Jerycha', 'Pito ją jako napój winny'], c: 0, note: 'Kpł 6:22–23: „cała będzie spalona... Nie może być spożywana”.' },
  { q: '18. Gdzie według Kpł 6:25 zabijano ofiarę za grzech?', a: ['Poza murami miasta w dolinie', 'Na tym samym miejscu przed PANEM, gdzie zabijano ofiarę całopalną', 'Na górze Karmel', 'Nad brzegiem Nilu'], c: 1, note: 'Kpł 6:25 zachowuje jedność świętego miejsca przed ołtarzem PANA.' },
  { q: '19. Co należało zrobić z naczyniami po gotowaniu mięsa ofiary za grzech w Kpł 6:28?', a: ['Sprzedać je podróżnym', 'Gliniane naczynie stłuc, a miedziane wyszorować i wypłukać wodą', 'Zakopać pod ołtarzem', 'Pomazać oliwą'], c: 1, note: 'Gliniane wchłania świętą wilgoć — zostaje stłuczone; miedziane da się dokładnie wyszorować i wypłukać.' },
  { q: '20. Jakie słowo Nowego Testamentu z 1 Tes 5:19 oraz Mt 5:23–24 spina cały 6. rozdział Księgi Kapłańskiej?', a: ['„Unikaj sąsiadów i nie zapalaj lamp”', '„Ducha nie gaście” (ogień nieustający) i „Najpierw idź, pojednaj się z bratem” (zadośćuczynienie)', '„Nie wracaj nigdy do świątyni”', '„Odłóż prawdę na przyszły rok”'], c: 1, note: 'Kpł 6 uczy harmonii: czystego pojednania z bliźnim oraz niegasnącego płomienia Ducha przed Bogiem.' },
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
${lev06.verses.map((v) => `${v.number}. ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (${READING})
• H8548 — תָּמִיד (tamid): nieustannie, ciągle, bez przerwy (Kpł 6:13, 20)
• H3518 — כָּבָה (kabah): zgasnąć, zostać ugaszonym („nie będzie gaszony”, Kpł 6:12–13)
• H2549 — חֲמִישִׁית (chamiszit): piąta część (20%) dodawana przy naprawie szkody bliźniemu (Kpł 6:5)
• H6944 — קֹדֶשׁ קָדָשִׁים (kodesz kodaszim): rzecz najświętsza (Kpł 6:17, 25, 29)`;

console.log('📄 Generuję DOCX Dnia 76 oraz pliki kolejki bufora 72h...');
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
html = html.replace(/kc_day_74_ofiara_za_grzech_krew_na_rogach_oltarza\.jpg(\?v=\d+)?/g, `${IMG_FILENAME}?v=20261215`);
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
          <span>Dzień ${NEXT_DAY} (Środa) →</span>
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
html = html.replace(/<!-- LESSON BODY CONTENT[^>]*-->/, `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 15.12.2026) -->`);
html = html.replace(/<article class="kc-card">[\s\S]*?<\/article>/, `<article class="kc-card">
        <div class="flex items-center gap-3 text-amber-400 text-xs font-bold uppercase tracking-widest mb-3"><i class="fa-solid fa-compass"></i><span>Zanim otworzysz Biblię</span></div>
        <h2 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Podróż przez 66 Ksiąg Pisma Świętego</h2>
        <div class="space-y-4 text-sm sm:text-base leading-relaxed text-zinc-300 font-serif">
          <p>Dziś jest <strong class="text-white">Dzień 76</strong>: szósty rozdział Księgi Kapłańskiej, <strong class="text-brand-gold">${READING}</strong>. Bóg splata tu dwie niepodzielne rzeczywistości wiary: najpierw uczciwą naprawę szkody wobec bliźniego (+1/5), zanim złożysz ofiarę na ołtarzu, a potem dwukrotne wezwanie: „Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony”.</p>
          <a href="/mojabiblia?book=LEV&chapter=6" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`);
html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Kpł 4:1–35/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=LEV&chapter=4/g, `/mojabiblia?book=LEV&chapter=6`);
html = html.replace(/\/mojabiblia\?book=LEV&amp;chapter=4/g, `/mojabiblia?book=LEV&amp;chapter=6`);
html = html.replace(/<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/, `<div class="kc-prose-reading">\n${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n      <!-- KLUCZE JĘZYKOWE`);
html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Kpł 4:1–35\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(/<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/, `<div class="flex flex-wrap gap-2">
          <span class="strong-chip"><span class="strong-id">H8548</span> <span class="strong-orig">תָּמִיד (tamid)</span> — nieustannie, ciągle na ołtarzu (Kpł 6:13, 20)</span>
          <span class="strong-chip"><span class="strong-id">H3518</span> <span class="strong-orig">כָּבָה (kabah)</span> — zgasnąć („nie będzie gaszony”, Kpł 6:12–13)</span>
          <span class="strong-chip"><span class="strong-id">H2549</span> <span class="strong-orig">חֲמִישִׁית (chamiszit)</span> — jedna piąta (20%) zwrotu bliźniemu (Kpł 6:5)</span>
          <span class="strong-chip"><span class="strong-id">H6944</span> <span class="strong-orig">קֹדֶשׁ קָדָשִׁים (kodesz kodaszim)</span> — rzecz najświętsza (Kpł 6:17, 25)</span>
          <span class="strong-chip"><span class="strong-id">H817</span> <span class="strong-orig">אָשָׁם (aszam)</span> — wina i zadośćuczynienie (Kpł 6:5–6)</span>
        </div>\n      </section>\n      <!-- THEOLOGICAL EXEGESIS`);
html = html.replace(/Pięć części studium Kpł 4:1–35 \(45 punktów analitycznych\)/g, `Pięć części studium ${READING} (45 punktów analitycznych)`);
html = html.replace(/<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/, `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-2.5 text-xs sm:text-sm text-zinc-300"><h3 class="font-display font-bold text-base sm:text-lg text-amber-300">I. UCZCIWOŚĆ WOBEC BLIŹNIEGO JAKO SŁUŻBA PRZED PANEM (KPŁ 6:1–7)</h3><p><strong>1–11.</strong> Zatajenie depozytu, znaleziona zguba czy fałszywa przysięga przeciwko bliźniemu są najpierw przewinieniem przeciwko PANU; zwrot należności plus jedna piąta następuje przed przebłaganiem (w. 5–7).</p></div>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-2.5 text-xs sm:text-sm text-zinc-300"><h3 class="font-display font-bold text-base sm:text-lg text-amber-300">II. PRAWO CAŁOPALENIA I OGIEŃ NIEUSTAJĄCY NA OŁTARZU (KPŁ 6:8–13)</h3><p><strong>12–23.</strong> Całopalenie płonie przez całą noc aż do rana; kapłan wynosi popiół w lnianej szacie i każdego poranka dokłada świeże drwa: „Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony”.</p></div>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-2.5 text-xs sm:text-sm text-zinc-300"><h3 class="font-display font-bold text-base sm:text-lg text-amber-300">III. OFIARA POKARMOWA Z OLIWĄ I NAMASZCZENIE KAPŁANA (KPŁ 6:14–23)</h3><p><strong>24–35.</strong> Codzienna ofiara pokarmowa bez zakwasu wyraża czystość poświęcenia; w dniu namaszczenia kapłana składano jej połowę rano, połowę wieczorem i spalano w całości przed PANEM.</p></div>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-2.5 text-xs sm:text-sm text-zinc-300"><h3 class="font-display font-bold text-base sm:text-lg text-amber-300">IV–V. CHRYSTUS ARCYKAPŁANEM OGNIEM NIEGASNĄCYM (MT 5:23–24; RZ 12:11)</h3><p><strong>36–45.</strong> Jezus przypomniał kolejność z Kpł 6:5 w Kazaniu na Górze (najpierw pojednanie z bratem, potem dar na ołtarzu), a Duch Święty podtrzymuje w nas płomień wierności bez wypalenia.</p></div>
        </div>\n      </section>\n      <!-- ── JEZUS W CENTRUM ── -->`);
html = html.replace(/(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Jezus Chrystus — Pojednanie z Bratem i Ogień Ducha, Który Nie Gaśnie</h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p><strong>1. Dar i Pojednanie (Kpł 6:5–7; Mt 5:23–24):</strong> Gdy Chrystus wzywa, by przed ołtarzem najpierw pojednać się z bratem, potwierdza wprost porządek szóstego rozdziału Księgi Kapłańskiej.</p>
          <p><strong>2. Niegasnący Płomień Miłości (Kpł 6:12–13; Rz 12:11; 1 Tes 5:19):</strong> Chrystus złożył ofiarę raz na zawsze, a w nas codziennie podtrzymuje żar Ducha Świętego mimo zimnych nocy świata.</p>
          <div class="pt-2"><a href="/mojabiblia?book=LEV&chapter=6" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a></div>
        </div>\n      $2`);
html = html.replace(/(<!-- ── SPRAWDŹ W BIBLII ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-magnifying-glass"><\/i>\s*<span>Porównaj wersety we własnym Piśmie Świętym<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── PRAWDA NA DZIŚ ── -->)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Sprawdź w Biblii — 12 Wersetów Porównawczych (${READING})</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 6:2–5 → Mt 5:23–24; Łk 19:8</strong>: Dlaczego Bóg łączy zadośćuczynienie bliźniemu z czystą modlitwą?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 6:12–13 → Rz 12:11; 1 Tes 5:19</strong>: Jak codziennie dokładać drwa, by nie gasić Ducha?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 6:17 → 1 Kor 5:7–8; Mt 16:6</strong>: Dlaczego w ofierze przed Bogiem nie ma miejsca na zakwas obłudy?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 6:20 → Ps 5:4; Ps 141:2</strong>: Dlaczego służba kapłana obejmowała zarówno poranek, jak i wieczór?</div>
        </div>\n      $2`);
html = html.replace(/(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">8 Prawd z Dnia 76 — Czyste Ręce i Niegasnący Ogień</h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. Krzywda wobec człowieka jest sprawą między nami a samym Bogiem (Kpł 6:2).</strong></p>
          <p>• <strong>2. Naprawa szkody i jedna piąta naddatku poprzedzają dar na ołtarzu (Kpł 6:5; Mt 5:24).</strong></p>
          <p>• <strong>3. Nocne czuwanie ofiary i poranne dokładanie drew chronią przed duchowym wygaśnięciem (Kpł 6:9–13).</strong></p>
          <p>• <strong>4. Niegasnący ogień Ducha podtrzymuje w nas codzienną wdzięczność w Chrystusie (Rz 12:11).</strong></p>
        </div>\n      $2`);
html = html.replace(/(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Refleksja Osobista (${READING})</h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Czy jest w Twoim otoczeniu zaległa sprawa, pożyczona rzecz lub słowo do naprawienia jeszcze przed wieczorną modlitwą (Kpł 6:5)?</p>
          <p>2. Co w Twojej porannej rutynie stanowi „świeże drwa” podtrzymujące ogień serca, aby nigdy nie zgasł (Kpł 6:12–13)?</p>
        </div>\n      $2`);
html = html.replace(/(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Nie Pozwolę Zgasnąć Ogniowi na Ołtarzu Serca!</h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p class="italic text-white">„Panie Jezu Chryste, wynoszę z serca popiół zniechęcenia, naprawiam krzywdy wobec bliźnich i dokładam dziś świeże drwa Twojego Słowa, by mój ogień dla Ciebie nigdy nie zgasł!”</p>
        </div>\n      $2`);
html = html.replace(/(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Modlitwa o Ogień Nieustający i Uczciwość Serca</h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed"><p>Ojcze ognia niegasnącego, dziękujemy za lekcję uczciwości wobec ludzi i porannej wierności przy Twoim ołtarzu. Rozpal w nas płomień Ducha Świętego, niech nie zgaśnie w żadnej próbie! Amen!</p></div>\n      $2`);
html = html.replace(/(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/, `$1<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line cursor-pointer"><input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500"><span>1. Przeczytaj Kpł 6:1–30 (UBG) i zapamiętaj Kpł 6:12–13 o ogniu nieustającym.</span></label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line cursor-pointer"><input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500"><span>2. Przeczytaj Mt 5:23–24 oraz Rz 12:11, łącząc pojednanie z żarem Ducha.</span></label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line cursor-pointer"><input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500"><span>3. Sprawdź, czy komuś nie zalegasz z oddaniem rzeczy lub dobrego słowa, i ureguluj to dziś.</span></label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line cursor-pointer"><input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500"><span>4. Rozwiąż 20 pytań quizu z Kpł 6 i oznacz Dzień 76 jako ukończony.</span></label>\n        $2`);
html = html.replace(/20 Pytań z Kpł 4 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Kpł 6 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Kpł 4/g, `Po przeczytaniu Kpł 6`);
html = html.replace(/<span>Modlitwa na 13 grudnia<\/span>/g, `<span>Modlitwa na 15 grudnia</span>`);
html = html.replace(/<section class="p-6 rounded-2xl bg-\[#0E121A\][\s\S]*?id="jutro"[\s\S]*?<\/section>/, `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
        <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">JUTRO — 16 GRUDNIA 2026</div>
        <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">DZIEŃ 77 — OFIARA POJEDNAWCZA WDZIĘCZNOŚCI I WSPÓLNOTY PRZED PANEM (Kpł 7:1–38)</h3>
        <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4 font-serif">Dzień 77: Jutro zwieńczenie praw ofiarnych Księgi Kapłańskiej — uczta pojednania i dziękczynienia w obecności samego Boga (Kpł 7:1–38).</p>
        <div class="flex items-center gap-3 flex-wrap">
          <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]"><span>Dostępne od północy (16 grudnia 2026)</span></span>
          <a href="/akademia/kurscodzienny" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-bold uppercase tracking-wider transition min-h-[44px]"><span>Spis wszystkich dni →</span></a>
          <a href="/wspieramto" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition min-h-[44px]"><i class="fa-solid fa-heart"></i><span>WspieramTO — Budujemy Dom + Studio CC →</span></a>
        </div>
      </section>`);

const quizData76 = `// ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 6:1–30) ──\n    const QUIZ_DATA = ${JSON.stringify(quizItems.map(({ q, a, c }) => ({ q, a, c })), null, 6)};`;
html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData76);
html = html.replace(/Doskonale! Znasz na wskroś 4\. rozdział Księgi Kapłańskiej!/g, `Doskonale! Znasz na wskroś 6. rozdział Księgi Kapłańskiej!`);
html = html.replace(/kc_day74_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day74'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay74/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 74 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 74 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(/new SpeechSynthesisUtterance\("[^"]+"\)/, `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Kapłańska 6:12–13.")`);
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
    tytul: `Dzień ${DAY_NUM}: ZADOŚĆUCZYNIENIE BLIŹNIEMU I OGIEŃ NIEUSTAJĄCY NA OŁTARZU (KPŁ 6:1–30)`,
    opis: 'Uczciwość wobec bliźniego w zwrocie szkody plus jedna piąta oraz prawo nieustannego ognia całopalenia na ołtarzu (Kpł 6:1–30)',
  },
  szukaj: {
    opis: 'Kurs Codzienny Pisma Świętego — Dzień 76 (15 grudnia 2026). Księga Kapłańska 6:1–30: Zadośćuczynienie bliźniemu z dodatkiem 1/5 oraz ogień nieustający na ołtarzu.',
    tagi: ['lekcja 76', 'ogień nieustający', 'tamid', 'zadośćuczynienie', 'ołtarz', 'kpł 6', 'księga kapłańska'],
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
console.log('✅ Zapisano kompletny pakiet bufora 72h Dnia 76 w kolejka-publikacji/kurs-codzienny/' + DATE_STR);
