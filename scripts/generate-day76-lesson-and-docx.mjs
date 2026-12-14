#!/usr/bin/env node
/**
 * Generator Dnia 76 Kursu Codziennego „Z Biblią za Pan Brat” (15 grudnia 2026 r., Wtorek)
 * KSIĘGA KAPŁAŃSKA — Rozdział 6 (Kpł 6:1–30, UBG-2025)
 *
 * Generuje komplet materiałów według Wytycznych GPT (12 sekcji, 45 pkt egzegetycznych,
 * chrystocentryzm, studium porównawcze, 20 pytań quizu z odpowiedziami, decyzja, modlitwa, 7 zadań)
 * oraz Standardu Antigravity (pakiet 5 wersji rozważań, DOCX na Google Drive i Pulpit,
 * 4 ścieżki Clean URLs w Akademii oraz paczka bufora kolejka-publikacji/kurs-codzienny/2026-12-15/).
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
  'Szósty rozdział Księgi Kapłańskiej łączy dwa filary codziennej świętości: odpowiedzialność przed człowiekiem i ciągłość płomienia przed Bogiem! Najpierw (Kpł 6:1–7) Bóg nazywa po imieniu grzech wobec bliźniego — zatajenie rzeczy powierzonej, oszustwo, rabunek lub fałszywą przysięgę w sprawie znalezionej zguby — jako „przewinienie przeciwko PANU” (w. 2): nie można szukać przebłagania przy ołtarzu, dopóki nie odda się bliźniemu całej należności z dodatkiem jednej piątej w dniu swojej ofiary (w. 5–7)! Następnie (Kpł 6:8–30) Bóg przekazuje Aaronowi i jego synom prawa codziennej służby ofiarnej: całopalenie płonie na ołtarzu przez całą noc aż do rana, kapłan w lnianej szacie wynosi popiół na czyste miejsce i każdego poranka dokłada świeże drwa, a dwukrotny refren brzmi jak bicie serca Przymierza: „Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony” (w. 12–13). Towarzyszą temu prawo bezkwasowej ofiary pokarmowej (w. 14–18), codzienna ofiara kapłańska rano i wieczorem spalana w całości (w. 19–23) oraz święte prawo ofiary za grzech (w. 24–30). W Jezusie Chrystusie (Mt 5:23–24; Rz 12:11; Hbr 7:27) czyste pojednanie z bratem staje się warunkiem wolnego uwielbienia, a Duch Święty utrzymuje niegasnący żar miłości!';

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
  lev06.verses
    .map((v) => `          <p><sup class="text-amber-400 font-bold mr-1">${v.number}</sup>${escapeHtml(v.text.trim())}</p>`)
    .join('\n');

// ── WERSJA 1 (TTS): ZERO CYFR, ZERO ZNAKÓW MARKDOWNOWYCH ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Siedemdziesiąty Szósty

Czy wiesz, dlaczego Bóg w szóstym rozdziale Księgi Kapłańskiej nakazał dwukrotnie, aby ogień na ołtarzu płonął nieustannie i nigdy nie gasł — ani w dzień, ani w noc — i połączył ten płomień z oddaniem krzywdy bliźniemu zanim jeszcze staniesz przed ołtarzem?

Zatrzymaj się na chwilę w ten wtorkowy poranek, piętnastego grudnia dwa tysiące dwudziestego szóstego roku. W codziennym biegu spraw między pracą, domem i zobowiązaniami bardzo łatwo rozdzielić sferę modlitwy od zwykłej uczciwości wobec ludzi albo pozwolić, by poranny zapał serca powoli wystygł pod warstwą wczorajszego popiołu. Tato, dlaczego najpierw nazywasz oszukanie lub zatajenie rzeczy bliźniego przewinieniem przeciwko Tobie samemu, a zaraz potem powierzasz kapłanom poranną służbę wynoszenia popiołu i dokładania świeżych drew, aby święty ogień na ołtarzu nigdy nie zgasł?

Szósty rozdział Księgi Kapłańskiej zaczyna się od poruszającej lekcji o sprawiedliwości społecznej: jeśli ktoś zaprze się wobec bliźniego rzeczy powierzonej lub oddanej do przechowania, albo przywłaszczy rzecz znalezioną, albo przysięga fałszywie w wersetach od pierwszego do trzeciego — Bóg mówi wprost w wersecie drugim, że ten człowiek popełnił przewinienie przeciwko PANU! I kolejność naprawy jest niezłomna: zanim kapłan dokona przebłagania baranem bez skazy, winowajca zwraca całą należność i dokłada do niej jedną piątą, oddając to prosto w ręce pokrzywdzonego w dniu swojej ofiary w wersetach piątym do siódmego! Zaraz potem od wersetu ósmego Bóg zwraca się do Aarona i jego synów z prawami codziennej służby przy ołtarzu. Ofiara całopalna płonie przez całą noc aż do rana w wersecie dziewiątym, kapłan w lnianej szacie i lnianych spodniach zbiera popiół, a potem przebiera się w inne szaty i wynosi go za obóz na czyste miejsce w wersetach dziesiątym i jedenastym. Każdego poranka rozpala na ołtarzu nowe drwa, a dwukrotny refren rozbrzmiewa w wersetach dwunastym i trzynastym jak rytm serca Przymierza: ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony! Obok niego trwa bezkwasowa ofiara pokarmowa z oliwą i kadzidłem, codzienna ofiara kapłańska składana po połowie rano i wieczorem na znak całkowitego oddania oraz święte prawo ofiary za grzech chroniące czystość służby aż po szorowanie i wyparzanie naczyń!

Psychologia sumienia i duchowej wytrwałości potwierdza tę samą prawdę: nic tak skutecznie nie gasi wewnętrznego pokoju jak nienaprawiona krzywda wobec drugiego człowieka, i nic tak nie chroni przed wypaleniem jak codzienny, cichy rytm porządkowania popiołu i podsycania ognia wiary każdego ranka.

Prawda Nowego Testamentu rozpala ten obraz w osobie Jezusa Chrystusa! W Kazaniu na Górze, w piątym rozdziale Ewangelii Mateusza, wersetach dwudziestym trzecim i dwudziestym czwartym, Pan Jezus przywołuje wprost porządek z szóstego rozdziału Księgi Kapłańskiej: jeśli przynosisz dar przed ołtarz i przypomnisz sobie, że brat ma coś przeciwko Tobie, zostaw dar, idź najpierw pojednaj się z bratem, a potem wróć i złóż swój dar! Sam Chrystus jest jednocześnie Barankiem, który złożył jedyną i doskonałą ofiarę za nasze winy raz na zawsze, oraz najwyższym Arcykapłanem, który posyła Ducha Świętego, aby płomień Bożej miłości nigdy nie wygasł w naszych sercach. To dlatego apostoł Paweł w dwunastym rozdziale Listu do Rzymian w wersecie jedenastym zachęca nas: w gorliwości nie ustawajcie, bądźcie płomiennego ducha, służcie Panu!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„A ogień na ołtarzu będzie płonął nieustannie, nie będzie gaszony. Kapłan rozpali na nim drwa każdego ranka i położy na nim ofiarę całopalną, i spali na nim tłuszcz ofiar pojednawczych. Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony.” (Księga Kapłańska, rozdział szósty, wersety dwunasty i trzynasty, UBG)

Zadanie Taktyczne:
Nie odkładaj dziś naprawy zaległej sprawy wobec bliźniego ani nie pozwól, by zabieganie przykryło Twój poranny ołtarz modlitwy warstwą popiołu. Przeczytaj dziś uważnie cały szósty rozdział Księgi Kapłańskiej razem z piątym rozdziałem Ewangelii Mateusza wersetami dwudziestym trzecim i dwudziestym czwartym oraz dwunastym rozdziałem Listu do Rzymian wersetem jedenastym, ureguluj uczciwie choć jedną sprawę wobec drugiego człowieka i dołóż dzisiaj świeże drwo Słowa oraz wdzięczności.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Ojcze światła i ognia nieustającego, dziękuję Ci za szósty rozdział Księgi Kapłańskiej, który przypomina, że droga do Twojego ołtarza prowadzi przez uczciwość wobec bliźniego, a wierność wiary wymaga codziennego dokładania drew każdego poranka! Przepraszam Cię za chwile duchowego chłodu, za popiół zniechęcenia, którego nie wyniosłem w modlitwie, i za każdą sprawę między mną a drugim człowiekiem odkładaną na później. Panie Jezu Chryste, nasz wieczny Arcykapłanie, oczyść moje serce Swoją krwią, daj mi pokorę pojednania z braćmi i rozpal na nowo niegasnący płomień Ducha Świętego na cały ten wtorek. Tobie chwała na wieki. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Zbuduj dziś swoje życie według wiernego wzoru Pisma Świętego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się światłem Ewangelii z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech PAN ognia niegasnącego błogosławi Ci dzisiaj czystym sumieniem wobec ludzi, odwagą szczerego pojednania i świeżym żarem Bożej obecności w każdym kroku tego wtorku. Dobrego dnia! Podaj dalej.`;

if (/\d/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera cyfry!');
}
if (/[*_#`]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera znaki Markdown!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 76 (15 grudnia 2026 r., Wtorek)
📖 Księga Kapłańska 6:1–30: Zadośćuczynienie Bliźniemu i Ogień Nieustający na Ołtarzu PANA

Czy wiesz, dlaczego Kpł 6 zestawia zwrot szkody bliźniemu + 1/5 z dwukrotnym nakazem: „Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony” (Kpł 6:12–13)?

W 76. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) studiujemy 6. rozdział Księgi Kapłańskiej (Kpł 6:1–30: https://polskieradio.cc/mojabiblia?book=LEV&chapter=6). Bóg łączy tu dwie nierozerwalne rzeczywistości:
1️⃣ Zadośćuczynienie człowiekowi jako służbę przed Bogiem (Kpł 6:1–7): kto zaparł się depozytu, oszukał bliźniego lub przywłaszczył zgubę, zawinił najpierw przeciwko PANU — zanim przyprowadzi barana ofiarnego, zwraca całą należność i dokłada jedną piątą (20%) prosto pokrzywdzonemu (por. Mt 5:23–24)!
2️⃣ Ogień nieustający na ołtarzu (Kpł 6:8–30): całopalenie płonie przez całą noc aż do rana, kapłan wynosi popiół i każdego ranka rozpala świeże drwa, bo święty ogień nie może zgasnąć (Kpł 6:12–13; Rz 12:11)!

Jezus mówi dziś do Ciebie:
• „A ogień na ołtarzu będzie płonął nieustannie, nie będzie gaszony. Kapłan rozpali na nim drwa każdego ranka i położy na nim ofiarę całopalną, i spali na nim tłuszcz ofiar pojednawczych. Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony.” (Kpł 6:12–13, UBG)
• „W gorliwości nie ustawajcie, bądźcie płomiennego ducha, służcie Panu.” (Rz 12:11, UBG)

Zadanie Taktyczne:
• Czytaj: Kpł 6:1–30 oraz Mt 5:23–24, Rz 12:11 i 1 Tes 5:19.
• Wierz: Ogień Bożej łaski rozpalony przez Chrystusa nigdy nie gaśnie — naszym zadaniem jest codziennie usuwać popiół zniechęcenia i dokładać świeże drwa modlitwy.
• Działaj: Oddaj dziś bliźniemu to, co zalegało (rzecz, przeprosiny lub życzliwość z naddatkiem 1/5), zanim wieczorem staniesz do modlitwy.

Studiuj pełny tekst UBG, 10 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-76

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 76 (Kpł 6:12–13): „A ogień na ołtarzu będzie płonął nieustannie, nie będzie gaszony.” Czytaj Kpł 6:1–30: polskieradio.cc/akademia/kurscodzienny/dzien-76`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi dziedziniec Namiotu Zgromadzenia o wschodzie słońca: miedziany ołtarz całopalenia z czterema rogami, na którym płonie wysoki, czysty złoty płomień na świeżo ułożonych polanach drewna, a w delikatnym porannym świetle widoczne są lniane zasłony dziedzińca. Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 76: ZADOŚĆUCZYNIENIE BLIŹNIEMU I OGIEŃ NIEUSTAJĄCY NA OŁTARZU (KPŁ 6:1–30)”.

[INTRO: OD UCZCIWOŚCI WOBEC BLIŹNIEGO DO PŁONĄCEGO OŁTARZA]
Noemi: Błogosławionego wtorkowego poranka! Witamy serdecznie wszystkich widzów Christian Culture TV w siedemdziesiątym szóstym dniu naszego kursu „Z Biblią za Pan Brat”! Wczoraj w piątym rozdziale Księgi Kapłańskiej widzieliśmy łaskę otwartą dla najuboższych aż po garść mąki i zasadę ofiary *aszam*, a dziś w rozdziale szóstym Bóg idzie krok dalej: łączy zadośćuczynienie człowiekowi z niegasnącym ogniem na ołtarzu!
Sara: Witaj Noemi, witamy Was wszystkich! Już pierwsze wersety Kpł 6:1–7 stawiają niezwykle trzeźwą diagnozę: kto zaparł się rzeczy powierzonej, oszukał bliźniego albo zataił znalezioną zgubę, ten popełnił „przewinienie przeciwko PANU” (w. 2)! Nie da się oddzielić pobożności w świątyni od uczciwości w codziennym życiu!

[ANALIZA PROBLEMOWA: ZWROT + 1/5 ORAZ OGIEŃ NIEUSTAJĄCY (*TAMID LO TICHBE*)]
Noemi: Zwróćmy uwagę na kolejność z wersetów piątego i szóstego! Zanim kapłan złoży barana bez skazy na przebłaganie, winowajca oddaje całą należność i dokłada jedną piątą — prosto temu, do kogo ta rzecz należała, i to w dniu swojej ofiary! Dokładnie tę samą kolejność cytuje później Pan Jezus w Mt 5:23–24: zostaw dar przed ołtarzem i najpierw pojednaj się z bratem!
Sara: A od wersetu ósmego Bóg daje Mojżeszowi instrukcje dla Aarona i jego synów: całopalenie płonie na ołtarzu przez całą noc aż do rana (w. 9), kapłan w lnianej szacie zbiera popiół, wynosi go na czyste miejsce poza obóz (w. 10–11) i każdego ranka rozpala na ołtarzu świeże drwa!
Noemi: I wtedy pada dwukrotny refren rozdziału w Kpł 6:12–13: „Ogień będzie płonął na ołtarzu nieustannie (*tamid*), nie będzie gaszony (*lo tichbe*)”! Do tego dochodzi bezkwasowa ofiara pokarmowa (w. 14–18), codzienna ofiara kapłańska spalana rano i wieczorem w całości (w. 19–23) oraz święta troska o naczynia i szaty przy ofierze za grzech (w. 24–30)!

[SŁOWO ROZKAZU: JEZUS CHRYSTUS — NASZ ARCYKAPŁAN I PŁOMIEŃ DUCHA]
Sara: Bóg rozpalił pierwszy ogień z nieba, ale kapłan miał obowiązek codziennie usuwać popiół i dokładać nowe drwa! Tak samo w Nowym Testamencie: Chrystus złożył doskonałą ofiarę raz na zawsze (Hbr 7:27), a nam apostoł Paweł mówi w Rz 12:11: „W gorliwości nie ustawajcie, bądźcie płomiennego ducha, służcie Panu” oraz w 1 Tes 5:19: „Ducha nie gaście”!
Noemi: Popiół wczorajszych zmartwień nie może zdusić dzisiejszego płomienia wdzięczności!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jak przeżyć szósty rozdział Księgi Kapłańskiej w ten wtorek?
• Czytaj: cały rozdział Kpł 6:1–30 oraz Mt 5:23–24, Rz 12:11 i 1 Tes 5:19.
• Wierz: Boży ogień łaski w Chrystusie nie gaśnie — każdego ranka masz dostęp do świeżej siły Ducha!
• Działaj: ureguluj dziś zaległą sprawę lub dobre słowo wobec bliźniego i usuń popiół zniechęcenia przez poranną modlitwę!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się razem! Ojcze światła i ognia nieustającego, dziękujemy Ci za szósty rozdział Księgi Kapłańskiej, który uczy nas czystych rąk wobec bliźniego i codziennej wierności przy Twoim ołtarzu!
Noemi: Panie Jezu Chryste, nasz Arcykapłanie! Przepraszamy za sprawy odkładane w relacjach i za chwile oziębłości serca. Rozpal na nowo płomień Twojego Ducha w naszych domach, niech ogień wdzięczności i służby nigdy nie gaśnie! W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech ten grudniowy wtorek upłynie Wam w cieple niegasnącego ognia Bożej obecności i pokoju czystego sumienia!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro w siedemdziesiątym siódmym dniu kursu otworzymy siódmy rozdział Księgi Kapłańskiej o prawach ofiary za przewinienie oraz o dziękczynnej uczcie ofiary pojednawczej przed PANEM!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: RESTYTUCJA WOBEC BLIŹNIEGO (+1/5) ORAZ PRAWO OGNIA NIEUSTAJĄCEGO (*TAMID*) — KSIĘGA KAPŁAŃSKA 6
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 15 grudnia 2026 r.

Szósty rozdział Księgi Kapłańskiej (Kpł 6:1–30) tworzy jedno z najbardziej wyrazistych w całym Starym Testamencie połączeń etyki społecznej i teologii nieprzerwanej modlitwy. Pierwsza część (Kpł 6:1–7) stawia znak równości między krzywdą wyrządzoną sąsiadowi a przewinieniem przeciwko samemu Bogu, wymagając pełnego zwrotu z 20-procentowym naddatkiem przed złożeniem ofiary. Druga część (Kpł 6:8–30) przekazuje kapłanom szczegółowe ustawy (*torah*) codziennych ofiar, których centrum stanowi dwukrotny nakaz utrzymywania wiecznego płomienia na ołtarzu całopalenia.

1. Oszustwo wobec bliźniego jako grzech przeciwko PANU i priorytet restytucji (Kpł 6:1–7)
> „Zwróci całą należność i dołoży do niej jedną piątą, i odda temu, do kogo to należało, w dniu swojej ofiary za przewinienie.” — Księga Kapłańska 6:5 (UBG)

Tekst wylicza bardzo przyziemne przestępstwa majątkowe: zaparcie się rzeczy powierzonej lub depozytu (*pikkadon*, Strong H6487), zrabowanie, wyłudzenie, zatajenie znalezionej zguby oraz złożenie fałszywej przysięgi w tej sprawie (Kpł 6:2–3). Pismo definiuje takie zachowanie jednoznacznie jako *ma'al* (מַעַל, H4604) — wiarołomne przewinienie przeciwko PANU (Kpł 6:2). Pobożność rytualna nie może służyć za parawan dla nieuczciwości: dlatego zwrot mienia powiększony o jedną piątą (*chamiszit*, H2549) musi trafić wprost do rąk właściciela w dniu składania barana ofiarnego (Kpł 6:5–6). Jezus Chrystus potwierdził ten porządek wprost w Kazaniu na Górze (Mt 5:23–24).

2. Ogień nieustający (*tamid*), wynoszenie popiołu i codzienna wierność kapłanów (Kpł 6:8–13)
> „A ogień na ołtarzu będzie płonął nieustannie, nie będzie gaszony. Kapłan rozpali na nim drwa każdego ranka i położy na nim ofiarę całopalną, i spali na nim tłuszcz ofiar pojednawczych. Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony.” — Księga Kapłańska 6:12–13 (UBG)

Od wersetu ósmego (w hebrajskim układzie rozdziału) rozpoczyna się blok instrukcji kapłańskich. Nocne całopalenie (*olah*, H5930) utrzymuje żar od zmierzchu aż do świtu (Kpł 6:9). O poranku kapłan w lnianej szacie zbiera popiół (*deszen*, H1880), następnie zmienia odzież, wynosi popiół na czyste miejsce poza obozem (Kpł 6:10–11) i układa świeże drwa na ołtarzu. Hebrajskie sformułowanie *tamid lo tichbe* („nieustannie, nie będzie gaszony”, Strong H8548 + H3518) powraca dwukrotnie (Kpł 6:12–13): choć Bóg sam zsyła ogień przymierza (Kpł 9:24), człowiek zostaje powołany do codziennej dyscypliny oczyszczania popiołu i podsycania płomienia.

3. Świętość ofiary pokarmowej, ofiara namaszczenia i czystość ofiary za grzech (Kpł 6:14–30)
> „I każda kapłańska ofiara pokarmowa będzie spalona w całości. Nie może być spożywana.” — Księga Kapłańska 6:23 (UBG)

Końcowe sekcje rozdziału regulują ofiarę pokarmową (*mincha*, H4503) składaną bez zakwasu przez synów Aarona (Kpł 6:14–18), szczególną codzienną ofiarę kapłańską (połowa rano, połowa wieczorem, spalana w całości na dowód, że pośrednik nie odkupuje sam siebie — Kpł 6:19–23) oraz rygor czystości ofiary za grzech, obejmujący pranie opryskanej szaty oraz tłuczenie glinianych i szorowanie miedzianych naczyń (Kpł 6:24–30). W Nowym Testamencie wszystkie te cienie znajdują wypełnienie w doskonałej, raz na zawsze złożonej ofierze Jezusa Chrystusa (Hbr 7:27; Hbr 10:12) oraz w wezwaniu do życia czystego bez „zakwasu złości” (1 Kor 5:7–8) i do nieustannej gorliwości Ducha Świętego (Rz 12:11; 1 Tes 5:19).

📌 PODSUMOWANIE REDAKCYJNE CCN:
Księga Kapłańska 6:1–30 uczy Kościół dwudziestego pierwszego wieku prostej, lecz wymagającej prawdy: nie ma prawdziwego kultu bez naprawienia krzywdy wobec bliźniego i nie ma trwałej gorliwości bez codziennego oczyszczania serca z popiołu oraz dokładania świeżego drewna Słowa Bożego.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

// ── QUIZ: 20 PYTAŃ Z KPŁ 6:1–30 (100% ZGODNE Z UBG-2025) ──
const quizItems = [
  {
    q: '1. Jak Księga Kapłańska 6:2 określa oszustwo lub zaparcie się rzeczy powierzonej wobec bliźniego?',
    a: [
      'Jako drobną sprawę sąsiedzką bez związku z Bogiem',
      'Jako popełnienie przewinienia przeciwko PANU',
      'Jako wykroczenie karane wyłącznie postem',
      'Jako czyn dopuszczalny w handlu',
    ],
    c: 1,
    note: 'Kpł 6:2 uczy wprost: krzywda materialna wobec bliźniego jest przewinieniem przeciwko PANU.',
  },
  {
    q: '2. Jakie rodzaje wykroczeń wobec bliźniego wyliczają wersety Kpł 6:2–3?',
    a: [
      'Jedynie późny przyjazd do Jerozolimy',
      'Zaparcie się rzeczy powierzonej lub oddanej do przechowania, rabunek, oszustwo, zatajenie znalezionej zguby i fałszywą przysięgę',
      'Brak nowej szaty na święto',
      'Budowę namiotu bez zgody starszych',
    ],
    c: 1,
    note: 'Kpł 6:2–3 obejmuje depozyt, przechowanie, rabunek, oszustwo oraz znalezioną zgubę wraz z fałszywą przysięgą.',
  },
  {
    q: '3. Co według Kpł 6:4–5 musiał zwrócić winowajca okradzionemu lub oszukanemu bliźniemu?',
    a: [
      'Połowę wartości po roku oczekiwania',
      'Całą należność powiększoną o jedną piątą (20%)',
      'Jedynie słowne przeprosiny w bramie',
      'Dziesiątą część wartości w zbożu',
    ],
    c: 1,
    note: 'Kpł 6:5: „Zwróci całą należność i dołoży do niej jedną piątą”.',
  },
  {
    q: '4. Komu i kiedy należało oddać zwracaną należność wraz z jedną piątą naddatku (Kpł 6:5)?',
    a: [
      'Kapłanowi w kolejnym roku jubileuszowym',
      'Temu, do kogo to należało — bezpośrednio w dniu swojej ofiary za przewinienie',
      'Kupcom na targu w Hebronie',
      'Wyłącznie po siedmiu miesiącach',
    ],
    c: 1,
    note: 'Kpł 6:5 wymaga zwrotu bezpośrednio prawowitemu właścicielowi w dniu składania ofiary za przewinienie.',
  },
  {
    q: '5. Jakie zwierzę miał przyprowadzić winowajca do kapłana jako ofiarę za przewinienie w Kpł 6:6?',
    a: [
      'Młodego wołu z Egiptu',
      'Barana z trzody bez skazy według oszacowania Mojżesza',
      'Dwie synogarlice bez wyceny',
      'Kozła jednorocznego',
    ],
    c: 1,
    note: 'Kpł 6:6 nakazuje przyprowadzić PANU barana z trzody bez skazy na ofiarę za przewinienie.',
  },
  {
    q: '6. Jaki był skutek połączenia restytucji bliźniemu oraz przebłagania przez kapłana w Kpł 6:7?',
    a: [
      'Sprawa pozostawała nierozstrzygnięta przez siedem lat',
      'Kapłan dokonywał przebłagania przed PANEM i było mu przebaczone wszystko, przez co stał się winny',
      'Winowajca tracił prawo powrotu do obozu',
      'Miał obowiązek zapłacić podwójny podatek',
    ],
    c: 1,
    note: 'Kpł 6:7 gwarantuje pełne przebaczenie po uczciwym naprawieniu szkody i dokonaniu przebłagania.',
  },
  {
    q: '7. Do kogo PAN kieruje pouczenia od wersetu Kpł 6:8–9?',
    a: [
      'Do królów sąsiednich narodów',
      'Do Mojżesza, aby rozkazał Aaronowi i jego synom (kapłanom) prawo całopalenia',
      'Wyłącznie do strażników bram miejskich',
      'Do posłańców z Midianu',
    ],
    c: 1,
    note: 'Od Kpł 6:8 do końca rozdziału 7 Bóg przekazuje instrukcje liturgiczne dla kapłanów.',
  },
  {
    q: '8. Jak długo ofiara całopalna miała płonąć na ołtarzu według Kpł 6:9?',
    a: [
      'Przez dwie godziny po południu',
      'Przez całą noc aż do rana — przy nieustannie płonącym ogniu',
      'Tylko w dzień szabatu',
      'Raz w miesiącu podczas nowiu',
    ],
    c: 1,
    note: 'Kpł 6:9 mówi o całopaleniu palonym przez całą noc aż do rana na niegasnącym ogniu.',
  },
  {
    q: '9. Jakie szaty musiał włożyć kapłan przy zbieraniu popiołu z ołtarza w Kpł 6:10?',
    a: [
      'Zbroję z brązu i pas skórzany',
      'Swoją lnianą szatę i na ciało lniane spodnie',
      'Płaszcz z purpury królewskiej',
      'Szatę z sierści wielbłądziej',
    ],
    c: 1,
    note: 'Kpł 6:10 nakazuje godną, czystą lnianą szatę kapłańską oraz lniane spodnie.',
  },
  {
    q: '10. Co kapłan robił z szatami przed wyniesieniem popiołu za obóz i dokąd ten popiół wynosił (Kpł 6:11)?',
    a: [
      'Zostawiał popiół w Miejscu Najświętszym',
      'Zdejmował swoje szaty, ubierał się w inne i wynosił popiół za obóz, na czyste miejsce',
      'Wrzucał popiół do rzeki Jordan',
      'Rozdawał popiół podróżnym przy bramie',
    ],
    c: 1,
    note: 'Kpł 6:11 chroni świętość szat liturgicznych i nakazuje wyniesienie popiołu za obóz na czyste miejsce.',
  },
  {
    q: '11. Co kapłan musiał czynić przy ołtarzu każdego ranka według Kpł 6:12?',
    a: [
      'Zalewać żar wodą i gasić płomień',
      'Rozpalić na nim drwa każdego ranka, położyć ofiarę całopalną i spalić tłuszcz ofiar pojednawczych',
      'Przenosić ołtarz na górę Synaj',
      'Zamykać dziedziniec do zachodu słońca',
    ],
    c: 1,
    note: 'Kpł 6:12 wymaga codziennej porannej wierności: dokładania drew, całopalenia i tłuszczu ofiar pojednawczych.',
  },
  {
    q: '12. Jakie zdanie brzmi dwukrotnie w Kpł 6:12 oraz Kpł 6:13?',
    a: [
      '„Drwa należy wybierać tylko raz do roku”',
      '„Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony.”',
      '„Popiół wolno zostawić na ołtarzu”',
      '„Tylko w południe wolno zapalić pochodnię”',
    ],
    c: 1,
    note: 'Dwukrotny refren Kpł 6:12–13 podkreśla bezwzględną ciągłość ognia Bożego (*tamid lo tichbe*).',
  },
  {
    q: '13. Z jakimi składnikami kapłan spalał pamiątkę ofiary pokarmowej w Kpł 6:15?',
    a: [
      'Z miodem i zakwasem chlebowym',
      'Z garścią mąki wraz z oliwą i całym kadzidłem na miłą woń dla PANA',
      'Z octem winnym i ziołami',
      'Z samą wodą źródlaną',
    ],
    c: 1,
    note: 'Kpł 6:15 łączy garść mąki z oliwą oraz całym kadzidłem jako pamiątkę na miłą woń dla PANA.',
  },
  {
    q: '14. Gdzie i w jakiej formie Aaron i jego synowie jedli pozostałą część ofiary pokarmowej (Kpł 6:16–17)?',
    a: [
      'Na zakwasie w swoich prywatnych namiotach',
      'Bez zakwasu na miejscu świętym — na dziedzińcu Namiotu Zgromadzenia, ponieważ jest to rzecz najświętsza',
      'Wspólnie z kupcami poza obozem',
      'Surową przed ołtarzem',
    ],
    c: 1,
    note: 'Kpł 6:16–17 zakazuje zakwasu i wskazuje dziedziniec Namiotu Zgromadzenia jako miejsce święte.',
  },
  {
    q: '15. Kto mógł spożywać resztę ofiar ogniowych z Kpł 6:18 i co stawało się z tym, kto ich dotknął?',
    a: [
      'Każdy przechodzień z pustyni',
      'Każdy mężczyzna spośród synów Aarona; każdy, kto ich dotknie, będzie poświęcony',
      'Wyłącznie dowódcy oddziałów',
      'Nikt nie mógł ich dotykać ani jeść',
    ],
    c: 1,
    note: 'Kpł 6:18 ustanawia wieczną ustawę dla mężczyzn z rodu kapłańskiego Aarona oraz świętość kontaktu z ofiarami.',
  },
  {
    q: '16. Kiedy i w jakiej ilości składano ofiarę Aarona i jego synów w dniu namaszczenia (Kpł 6:20–21)?',
    a: [
      'Raz w roku w ilości pełnego wozu pszenicy',
      'Dziesiątą część efy mąki pszennej jako nieustanną ofiarę pokarmową — połowę rano, połowę wieczorem, przyrządzoną na patelni z oliwą',
      'Siedem snopów jęczmienia w południe',
      'Tylko wieczorem w postaci wina',
    ],
    c: 1,
    note: 'Kpł 6:20–21 nakazuje 1/10 efy mąki podzieloną na połowę poranną i wieczorną na patelni z oliwą.',
  },
  {
    q: '17. Czym różniła się kapłańska ofiara pokarmowa z Kpł 6:22–23 od zwykłej ofiary pokarmowej ludu?',
    a: [
      'Kapłan zabierał ją w całości do domu',
      'Była spalona w całości na ołtarzu i nie mogła być spożywana',
      'Pieczono ją na zakwasie',
      'Dzielono ją między wszystkie pokolenia',
    ],
    c: 1,
    note: 'Kpł 6:23 stwierdza stanowczo: „I każda kapłańska ofiara pokarmowa będzie spalona w całości. Nie może być spożywana”.',
  },
  {
    q: '18. Gdzie według Kpł 6:25 zabijano ofiarę za grzech?',
    a: [
      'Na zewnątrz obozu, z dala od ołtarza',
      'Na tym samym miejscu przed PANEM, gdzie zabijana była ofiara całopalna',
      'W namiocie każdego pokolenia',
      'Na szczycie góry Karmel',
    ],
    c: 1,
    note: 'Kpł 6:25 wyznacza to samo święte miejsce przed PANEM, podkreślając, że ofiara za grzech jest rzeczą najświętszą.',
  },
  {
    q: '19. Co należało zrobić z naczyniami po gotowaniu mięsa ofiary za grzech oraz z opryskaną szatą (Kpł 6:27–28)?',
    a: [
      'Szatę spalić, a naczynie gliniane sprzedać',
      'Opryskaną szatę wyprać na miejscu świętym, naczynie gliniane stłuc, a miedziane wyszorować i wypłukać wodą',
      'Zostawić wszystko bez czyszczenia',
      'Zakopać oba naczynia pod ołtarzem',
    ],
    c: 1,
    note: 'Kpł 6:27–28 daje niezwykle precyzyjne przepisy ochrony świętości: pranie szaty, stłuczenie porowatej gliny oraz wyszorowanie i wypłukanie miedzi.',
  },
  {
    q: '20. Które dwa wersety Nowego Testamentu najpełniej łączą przesłanie Kpł 6:1–30 o zadośćuczynieniu i niegasnącym ogniu?',
    a: [
      'Mt 5:23–24 („najpierw pojednaj się ze swoim bratem”) oraz Rz 12:11 / 1 Tes 5:19 („bądźcie płomiennego ducha”, „Ducha nie gaście”)',
      'Dz 17:21 oraz Ap 3:15',
      'Mt 2:1 oraz J 21:25',
      'Łk 1:5 oraz Kol 4:18',
    ],
    c: 0,
    note: 'Jezus w Mt 5:23–24 potwierdza priorytet pojednania przed ołtarzem, a apostoł Paweł w Rz 12:11 i 1 Tes 5:19 wzywa do niegasnącego płomienia Ducha.',
  },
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
Dziś jest Dzień ${DAY_NUM}: ${BOOK}, ${READING}. Zanim przejdziesz do komentarza, przeczytaj powoli trzydzieści wersetów szóstego rozdziału Księgi Kapłańskiej w przekładzie UBG. Zwróć uwagę na dwie wielkie części rozdziału: zadośćuczynienie bliźniemu wraz z piątą częścią naddatku przed ofiarą przebłagania (w. 1–7) oraz prawa codziennej służby przy ołtarzu na czele z dwukrotnym nakazem: „Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony” (w. 8–30).

TEKST PISMA ŚWIĘTEGO (${READING} — UBG-2025)
${lev06.verses.map((v) => `${v.number}. ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (${READING})
• H8548 — תָּמִיד (tamid): nieustannie, ciągle, bez przerwy — ogień na ołtarzu i codzienna ofiara (Kpł 6:13, 20)
• H3518 — כָּבָה (kabah): zgasnąć, zostać ugaszonym („nie będzie gaszony”, Kpł 6:9, 12, 13)
• H4604 — מַעַל (ma'al): wiarołomstwo, przewinienie przeciwko PANU przez skrzywdzenie bliźniego (Kpł 6:2)
• H6487 — פִּקָּדוֹן (pikkadon): depozyt, rzecz powierzona do przechowania bliźniemu (Kpł 6:2, 4)
• H2549 — חֲמִישִׁית (chamiszit): jedna piąta (20%) dodawana przy naprawie szkody bliźniemu (Kpł 6:5)
• H5930 — עֹלָה (olah): ofiara całopalna płonąca przez całą noc na ołtarzu (Kpł 6:9, 12, 25)
• H1880 — דֶּשֶׁן (deszen): tłusty popiół z całopalenia wynoszony za obóz na czyste miejsce (Kpł 6:10, 11)
• H4503 — מִנְחָה (mincha): ofiara pokarmowa z mąki, oliwy i kadzidła bez zakwasu (Kpł 6:14, 15, 20, 21, 23)
• H6944 — קֹדֶשׁ (kodesz / kodesz kodaszim): świętość, rzecz najświętsza zastrzeżona dla służby Bożej (Kpł 6:17, 25, 29)
• H5545 — סָלַח (salach): Boże przebaczenie udzielone po restytucji i przebłaganiu (Kpł 6:7)

ANALIZA EGZEGETYCZNA: 5 CZĘŚCI — 45 PUNKTÓW STUDIUM (KPŁ 6:1–30)

CZĘŚĆ I — ZADOŚĆUCZYNIENIE BLIŹNIEMU JAKO SPRAWA PRZED SAMYM PANEM (KPŁ 6:1–7)
1. Kpł 6:1–2: „popełni przewinienie przeciwko PANU przez to, że zaprze się wobec bliźniego...” — Bóg nie oddziela relacji z Sobą od uczciwości wobec drugiego człowieka; krzywda sąsiada to wiarołomstwo (*ma'al*, H4604) wobec samego Boga!
2. Kpł 6:2: „rzeczy powierzonej (*pikkadon*, H6487) lub oddanej do przechowania, lub zrabowanej, albo... oszukał bliźniego” — Biblia obejmuje ochroną zarówno zaufanie prywatnego depozytu, jak uczciwość w interesach.
3. Kpł 6:3: „znalazł rzecz zgubioną i zaprzeczał temu lub przysięgał fałszywie” — przywłaszczenie cudzej zguby pod pozorem „znalezione – moje” i zasłanianie się kłamliwą przysięgą są grzechem przed Bogiem.
4. Kpł 6:4: „Skoro więc tak zgrzeszył i stał się winnym, zwróci...” — gdy sumienie przebudzone Słowem uznaje winę, pierwszym krokiem nie jest ucieczka w pobożne frazesy, lecz oddanie cudzej własności!
5. Kpł 6:5: „Zwróci całą należność i dołoży do niej jedną piątą” — naddatek 20% (*chamiszit*, H2549) uczy, że sprawiedliwa skrucha wynagradza także stratę czasu, zaufania i pokoju pokrzywdzonego.
6. Kpł 6:5: „i odda temu, do kogo to należało, w dniu swojej ofiary za przewinienie” — restytucja następuje dokładnie w tym samym dniu i trafia wprost do poszkodowanego, a nie anonimowo do skarbony!
7. Kpł 6:6: „A do kapłana przyprowadzi PANU ofiarę za swoje przewinienie: barana z trzody bez skazy” — naprawa szkody wobec człowieka jest konieczna, ale nie zastępuje przebłagalnej ofiary przed Bogiem: potrzebujemy jednego i drugiego!
8. Kpł 6:7: „I kapłan dokona za niego przebłagania przed PANEM, i będzie mu przebaczone” (*salach*, H5545) — po pojednaniu z bliźniem i złożeniu ofiary Bóg zdejmuje cały ciężar winy.
9. Kpł 6:1–7: Ten fragment zamyka wielką sekcję o ofierze *aszam* (rozpoczętą w Kpł 5:14) i stanowi bezpośrednie tło dla słów Jezusa w Mt 5:23–24 o pozostawieniu daru przed ołtarzem, by najpierw pojednać się z bratem!

CZĘŚĆ II — PRAWO CAŁOPALENIA NOCNEGO I OGIEŃ NIEUSTAJĄCY NA OŁTARZU (KPŁ 6:8–13)
10. Kpł 6:8–9: „Rozkaż Aaronowi i jego synom: Takie jest prawo całopalenia” — od wersetu 8 Bóg daje kapłanom wewnętrzny regulamin służby przy ołtarzu (*torah* ofiar).
11. Kpł 6:9: „będzie palone na ołtarzu przez całą noc aż do rana” — nawet gdy cały obóz Izraela śpi w ciemnościach nocy, na ołtarzu nieustannie wznosi się woń poświęcenia dla PANA!
12. Kpł 6:9: „a ogień na ołtarzu nieustannie będzie płonął” — pierwsza zapowiedź ciągłości: służba Boża nie jest sezonową emocją, lecz stałą obecnością łaski.
13. Kpł 6:10: „kapłan włoży swoją lnianą szatę i na swoje ciało lniane spodnie” — nawet zwykła, codzienna praca przy popiele odbywa się w szatach czystości, godności i czci przed PANEM!
14. Kpł 6:10: „oraz zbierze popiół (*deszen*, H1880) z całopalenia... i wysypie go obok ołtarza” — popiół świadczy o ofierze naprawdę przyjętej i spalonej, lecz nie może zalegać na ruszcie i dusić nowego płomienia!
15. Kpł 6:11: „Potem zdejmie swe szaty i ubierze się w inne, i wyniesie popiół za obóz, na czyste miejsce” — święte szaty przybytku nie mieszają się ze sferą poza obozem, a nawet popiół ołtarza traktuje się z szacunkiem.
16. Kpł 6:12: „Kapłan rozpali na nim drwa każdego ranka” — ogień był z nieba (Kpł 9:24), ale codzienne dokładanie drew zależało od porannej wierności człowieka!
17. Kpł 6:12: „i położy na nim ofiarę całopalną, i spali na nim tłuszcz ofiar pojednawczych” — poranne całopalenie stanowiło fundament dnia, na którym płonęły kolejne ofiary wdzięczności ludu.
18. Kpł 6:12–13: „Ogień będzie płonął na ołtarzu nieustannie (*tamid*, H8548), nie będzie gaszony (*lo tichbe*, H3518)” — dwukrotne powtórzenie w dwóch kolejnych wersetach czyni z tego absolutny imperatyw całego rozdziału!
19. Kpł 6:8–13: Duchowa lekcja poranka: kto nie wynosi wczorajszego popiołu i nie dokłada rano świeżego drewna Słowa Bożego, ryzykuje wygaśnięcie żaru w dzień próby!

CZĘŚĆ III — PRAWO BEZKWASOWEJ OFIARY POKARMOWEJ (*MINCHA*) I DZIAŁ KAPŁANÓW (KPŁ 6:14–18)
20. Kpł 6:14: „Takie jest prawo ofiary pokarmowej (*mincha*, H4503): Synowie Aarona będą ją składać przed PANEM” — po ofierze całopalenia przychodzi prawo ofiary wdzięczności z pracy ludzkich rąk.
21. Kpł 6:15: „weźmie garść mąki... wraz z oliwą i całym kadzidłem... i spali to na ołtarzu jako pamiątkę na miłą woń dla PANA” — całe kadzidło idzie dla Boga, a pamiątka na ogniu oddaje Bogu pierwszeństwo przed posiłkiem sług.
22. Kpł 6:16: „A to, co z niej zostanie, będą jeść Aaron i jego synowie” — Bóg troszczy się o materialne utrzymanie tych, którzy służą przy Jego ołtarzu (1 Kor 9:13–14).
23. Kpł 6:16–17: „Będzie to spożywane bez zakwasu na miejscu świętym... Nie będą tego piec na zakwasie” — brak zakwasu oznacza czystość motywów i brak fermentu obłudy przed świętym Bogiem (1 Kor 5:7–8).
24. Kpł 6:17: „jest to rzecz najświętsza (*kodesz kodaszim*), tak jak ofiara za grzech i ofiara za przewinienie” — nawet zwykły chleb ofiarny przy ołtarzu nosi pieczęć najwyższej świętości.
25. Kpł 6:18: „Każdy mężczyzna spośród synów Aarona będzie to spożywać. Jest to ustawa wieczna” — jedność i równe prawo wspólnoty kapłańskiej w Bożym zaopatrzeniu.
26. Kpł 6:18: „Każdy, kto ich dotknie, będzie poświęcony” — świętość darów Bożych wymaga pełnego oddania i bojaźni Bożej od każdego, kto zbliża się do służby.
27. Kpł 6:14–18: Dziedziniec Namiotu Zgromadzenia staje się miejscem wspólnej świętej uczty sług żyjących z łaski ołtarza.

CZĘŚĆ IV — OFIARA NAMASZCZENIA KAPŁANA I ŚWIĘTOŚĆ OFIARY ZA GRZECH (KPŁ 6:19–30)
28. Kpł 6:19–20: „Taka jest ofiara Aarona i jego synów... w dniu swego namaszczenia: dziesiąta część efy mąki pszennej jako nieustanna ofiara pokarmowa” — powołanie kapłańskie zaczynało się i trwało w codziennym geście oddania.
29. Kpł 6:20: „połowa jej rano, a połowa wieczorem” — dzień sługi Bożego ma dwie złote klamry: poranną i wieczorną modlitwę oraz ofiarę serca (Ps 5:4; Ps 141:2).
30. Kpł 6:21: „przyrządzona na patelni z oliwą... smażoną i będziesz składać w kawałkach... na miłą woń dla PANA” — staranność przygotowania daru wyraża szacunek dla Boga, przed którym się staje.
31. Kpł 6:22–23: „cała będzie spalona... Nie może być spożywana” — kapłan nie może żywić się własną ofiarą za siebie; w całości należy ona do Boga, wskazując, że ziemscy kapłani także potrzebowali łaski z zewnątrz!
32. Kpł 6:24–25: „Takie jest prawo ofiary za grzech: Na miejscu, gdzie będzie zabijana ofiara całopalna, zostanie zabita przed PANEM ofiara za grzech” — pojednanie z grzechu i całkowite oddanie spotykają się w tym samym miejscu krzyża!
33. Kpł 6:26: „Kapłan, który będzie ją składał za grzech, będzie ją jeść... na miejscu świętym” — spożycie części ofiary za grzech przez kapłana symbolizowało wzięcie winy ludu i utożsamienie pośrednika z potrzebującym (Oz 4:8).
34. Kpł 6:27: „A jeśli szata będzie opryskana jej krwią, wypierzesz na miejscu świętym to, co zostało opryskane” — krew przebłagania jest tak cenna i święta, że nawet jej ślad na szacie nie może być wyniesiony w nieładzie poza dziedziniec.
35. Kpł 6:28: „A naczynie gliniane, w którym ją gotowano, zostanie stłuczone. A jeśli była gotowana w naczyniu miedzianym, zostanie wyszorowane i wypłukane wodą” — porowata glina wchłania świętość nieodwracalnie, miedź poddaje się oczyszczeniu: Bóg uczy bezkompromisowej higieny świętości!
36. Kpł 6:29–30: „A żadna ofiara za grzech, której krew wnosi się do Namiotu Zgromadzenia... nie będzie jedzona, lecz zostanie spalona w ogniu” — krew wniesiona do świątyni oznaczała najgłębsze przebłaganie, którego obrazem stała się ofiara Chrystusa poza obozem (Hbr 13:11–12).

CZĘŚĆ V — CHRYSTOCENTRYZM I ŻAR NOWEGO TESTAMENTU (KPŁ 6 → NOWY TESTAMENT)
37. Mt 5:23–24: Jezus wprost potwierdza Kpł 6:5: „Zostaw tam swój dar przed ołtarzem i idź najpierw pojednaj się ze swoim bratem, a potem przyjdź i złóż swój dar” — pojednanie idzie przed liturgią!
38. Łk 19:8: Zacheusz w spotkaniu z Jezusem spełnia z nawiązką prawo Kpł 6:5 — oddaje oszukanym poczwórnie i połowę majątku ubogim.
39. Hbr 7:27; 10:11–14: W przeciwieństwie do synów Aarona, którzy musieli składać własne ofiary rano i wieczorem (Kpł 6:20–23), bezgrzeszny Jezus złożył jedną doskonałą ofiarę raz na zawsze!
40. Hbr 13:11–12: Tak jak ofiary z krwią wniesioną do świątyni spalano poza obozem (Kpł 6:30), tak Jezus ucierpiał za bramą Jerozolimy, aby własną krwią uświęcić lud.
41. Rz 12:11: „W gorliwości nie ustawajcie, bądźcie płomiennego ducha, służcie Panu” — nowotestamentowe echo Kpł 6:12–13 o niegasnącym ogniu na ołtarzu!
42. 1 Tes 5:19; 2 Tm 1:6: „Ducha nie gaście” oraz „rozniecaj na nowo dar łaski Bożej” — codzienne dokładanie drew modlitwy i Słowa chroni płomień Ducha Świętego.
43. 1 Kor 5:7–8: Jak ofiara pokarmowa z Kpł 6:17 była wolna od zakwasu, tak wierzący świętują w przaśności szczerości i prawdy w Chrystusie.
44. 1 J 1:7; Ap 1:5: Obmycie krwią Jezusa spełnia zapowiedź czystości z Kpł 6:27–28, czyniąc z nas królestwo i kapłanów Bogu Ojcu.
45. Ps 5:4; Ps 141:2: W ten grudniowy wtorek rozpocznij dzień od wyłożenia świeżych drew wiary rano i trwaj przy niegasnącym ogniu Chrystusa aż do wieczora!

JEZUS W CENTRUM (6 WGLĄDÓW CHRYSTOCENTRYCZNYCH)
1. Jezus Chrystus — Nasze Pojednanie z Bratem i Ojcem (Kpł 6:2–7; Mt 5:23–24): On sam jest Barankiem przebłagania i zarazem uczy, że pojednanie z bliźnim jest bramą czystej modlitwy przed ołtarzem.
2. Jezus Chrystus — Wieczny Ogień Miłości, Który Nie Gaśnie (Kpł 6:12–13; Rz 12:11): Na krzyżu złożył doskonałą ofiarę całopalną, a przez Ducha Świętego podtrzymuje w nas nieustanny płomień wiary w ciemności nocy świata.
3. Jezus Chrystus — Bezgrzeszny Arcykapłan Ponad Ofiarą Namaszczenia (Kpł 6:20–23; Hbr 7:27): Podczas gdy Aaron składał ofiarę za siebie każdego poranka i wieczora, bezgrzeszny Syn Boży raz na zawsze ofiarował Samego Siebie za nas!
4. Jezus Chrystus — Chleb Bez Zakwasu Szczerości i Prawdy (Kpł 6:14–18; 1 Kor 5:7–8): On jest czystą ofiarą pokarmową i Chlebem Życia, w którym nie ma żadnego zakwasu obłudy.
5. Jezus Chrystus — Ofiara za Grzech Spalona Poza Obozem (Kpł 6:30; Hbr 13:11–12): Wyszedł za bramę Golgoty, wnosząc własną krew do niebieskiej świątyni, aby otworzyć nam wieczny przystęp do Ojca.
6. Jezus Chrystus — Ten, Który Oczyszcza Naczynia Naszego Życia (Kpł 6:27–28; 2 Tm 2:21): Jak naczynia służby w Przybytku, tak nasze serca obmywa Słowem i krwią, czyniąc je naczyniami zaszczytnymi dla każdego dobrego dzieła!

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 6:2–5 → Mt 5:23–24 (Naprawa krzywdy przed darem): Dlaczego Bóg uzależnia przyjęcie daru na ołtarzu od wcześniejszego pojednania z bliźnim?
• Kpł 6:5 → Łk 19:8; Wj 22:1–4 (Zwrot z piątą częścią): Jak nawrócone serce Zacheusza przerasta nawet normę 20% naddatku?
• Kpł 6:6–7 → Iz 53:10; Kol 2:14 (Baran ofiary *aszam*): Dlaczego oprócz oddania szkody człowiekowi potrzebna jest ofiara przebłagania przed Bogiem?
• Kpł 6:9 → Ps 134:1–2; Łk 2:37 (Całopalenie przez całą noc): Co oznacza nocna ciągłość chwały na ołtarzu w godzinach ciemności?
• Kpł 6:10–11 → Flp 3:13–14 (Wynoszenie popiołu poza obóz): Dlaczego nawet popiół dawnych ofiar należy usunąć, by zrobić miejsce świeżym drwom?
• Kpł 6:12–13 → Rz 12:11; 1 Tes 5:19 (Ogień nieustający *tamid*): Jak codziennie dokładać drewna modlitwy, by nie gasić Ducha Świętego?
• Kpł 6:14–17 → 1 Kor 5:7–8; Mt 16:6 (Ofiara bez zakwasu): Przed jakim „zakwasem” w myśleniu i relacjach ostrzega Pismo?
• Kpł 6:16–18 → 1 Kor 9:13–14 (Udział kapłanów przy ołtarzu): Jak Bóg ustanowił troskę o tych, którzy służą Ewangelią?
• Kpł 6:20–23 → Ps 5:4; Ps 141:2; Hbr 7:27 (Rano i wieczorem): Dlaczego ofiara kapłańska obejmowała oba krańce dnia i dlaczego Jezus złożył jedną ofiarę raz na zawsze?
• Kpł 6:27–28 → Ef 5:26; 2 Kor 7:1 (Pranie szat i czystość naczyń): Jak Słowo Boże oczyszcza codzienne „naczynia” naszego serca?
• Kpł 6:30 → Hbr 13:11–13 (Krew w świątyni i wyjście za obóz): Jak Golgota wypełnia przepis o ofierze za grzech spalonej poza obozem?
• Kpł 6:1–30 → 2 Tm 1:6 (Rozniecanie daru Bożego): Jak utrzymać czyste sumienie i gorący płomień służby w środku zabieganego tygodnia?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Każda nieuczciwość wobec bliźniego — także przywłaszczenie zguby czy przetrzymanie powierzonej rzeczy — jest przewinieniem przeciwko samemu Bogu (Kpł 6:2–3).
• 2. Pojednanie z człowiekiem i naprawa szkody idą zawsze przed moją modlitwą na ołtarzu (Kpł 6:5; Mt 5:23–24).
• 3. Oddaję cudzą własność i naprawiam krzywdy z „piątą częścią” serdecznego naddatku, a nie z łaski na siłę (Kpł 6:5).
• 4. Nawet zwykłe poranne wynoszenie popiołu wymaga czystości serca i szacunku dla obecności Boga (Kpł 6:10–11).
• 5. Ogień łaski pochodzi od Boga, ale poranne dokładanie drew Słowa i modlitwy jest moją codzienną odpowiedzialnością (Kpł 6:12–13).
• 6. Wczorajsze zwycięstwa lub wczorajsze żale to popiół — nie mogą przytłumić dzisiejszego płomienia (Kpł 6:10–13).
• 7. Moje dni mają poranną i wieczorną klamrę oddania Bogu w czystości bez zakwasu obłudy (Kpł 6:17, 20).
• 8. W Jezusie Chrystusie mam doskonałego Arcykapłana i moc Ducha, by płonąć miłością w każdy wtorek bez wypalenia (Rz 12:11)!

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Czy istnieje w Twoim życiu rzecz pożyczona, znaleziona, niedopowiedziana sprawa lub drobna krzywda wobec bliźniego, którą trzeba oddać przed kolejną modlitwą (Kpł 6:2–5)?
2. Dlaczego Bóg nazwał oszustwo wobec sąsiada wprost „przewinieniem przeciwko PANU” (Kpł 6:2)?
3. Co stanowi w Twoim życiu „popiół z wczoraj”, który trzeba dzisiaj wynieść poza obóz, by nie tłumił nowego ognia (Kpł 6:10–11)?
4. Co jest Twoim „świeżym drewnem każdego ranka” — jakie konkretne nawyki Słowa i modlitwy podtrzymują Twój ogień serca (Kpł 6:12–13)?
5. Dlaczego w Kpł 6:12–13 nakaz niegaszenia ognia powtarza się dwukrotnie, a w czym najbardziej grozi Ci dziś duchowe oziębnięcie?
6. Gdzie do Twojego „chleba służby” próbuje zakraść się zakwas obłudy, zgorzknienia lub szukania ludzkiej chwały (Kpł 6:17; 1 Kor 5:8)?
7. Jak rozumiesz fakt, że ofiara kapłańska w Kpł 6:20–23 była dzielona na rano i wieczór oraz spalana w całości — co to mówi o doskonałości Chrystusa (Hbr 7:27)?
8. Komu możesz dziś zanieść światło i ciepło Chrystusowego ognia w swoim domu lub pracy?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 6:1–30)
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
Szósty rozdział Księgi Kapłańskiej stawia przed nami jasną drogę żywej wiary: czyste ręce wobec ludzi i niegasnący płomień przed Bogiem! Nie da się płonąć dla Chrystusa z nierozliczoną krzywdą w plecaku ani utrzymać ognia w sercu bez porannego dokładania drew Słowa Bożego.

Podejmij dziś osobistą decyzję w ten grudniowy wtorek: oczyść serce z popiołu wczorajszych obciążeń, pojednaj się z bliźnim tam, gdzie trzeba coś oddać lub naprawić, i rozpal na nowo swój poranny ołtarz dla Jezusa!

MOJA DECYZJA:
„Panie Jezu Chryste! Dziękuję Ci, że jesteś moim doskonałym Arcykapłanem i jedyną ofiarą złożoną raz na zawsze poza obozem. Dzisiaj postanawiam nie chować przed Tobą ani jednej nierozliczonej sprawy z ludźmi — chcę zwracać i naprawiać krzywdy z nadmiarem Twojej miłości! Wynoszę z serca popiół zniechęcenia i każdego poranka dokładam świeże drwa Twojego Słowa, aby ogień Ducha Świętego płonął we mnie nieustannie i nigdy nie gasł!”

MODLITWA NA 15 GRUDNIA 2026 R.
Ojcze światła i ognia nieustającego! Dziękujemy Ci za szósty rozdział Księgi Kapłańskiej, który z jednej strony wzywa nas do bezkompromisowej uczciwości wobec bliźniego i zwrotu szkody z naddatkiem piątej części, a z drugiej powierza nam święty nakaz, aby ogień na Twoim ołtarzu płonął nieustannie i nigdy nie był gaszony.
Przepraszamy Cię, Panie, za chwile, gdy próbowaliśmy oddzielać modlitwę od codziennej rzetelności w relacjach i sprawach materialnych, oraz za każdy poranek, w którym zabrakło nam czasu na usunięcie popiołu i dołożenie świeżych drew Twojego Słowa.
Panie Jezu Chryste, nasz Baranku i wieczny Arcykapłanie, obmyj dziś nasze sumienia Swoją krwią, daj odwagę pojednania z każdym bratem i rozpal w naszych domach oraz pracy niegasnący żar Ducha Świętego przez cały ten wtorek. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj cały rozdział Kpł 6:1–30 w przekładzie UBG i zapamiętaj wersety Kpł 6:12–13 o ogniu nieustającym na ołtarzu.
[ ] 2. Przeczytaj Mt 5:23–24, Rz 12:11, 1 Tes 5:19 oraz Hbr 7:27 i Hbr 13:11–12, łącząc ołtarz z osobą Jezusa Chrystusa.
[ ] 3. Sprawdź swoje relacje i zobowiązania: czy nie zalegasz ze zwrotem rzeczy, pieniędzy lub dobrego słowa — ureguluj to dziś z naddatkiem życzliwości (Kpł 6:5; Mt 5:24).
[ ] 4. Wyznacz dziś i jutro rano stałe 10–15 minut na usunięcie „popiołu” zniechęcenia oraz dołożenie świeżych drew Pisma i modlitwy (Kpł 6:10–13).
[ ] 5. Zadbaj o poranną i wieczorną klamrę dnia: krótka modlitwa oddania na start wtorku i dziękczynienie przed snem (Kpł 6:20).
[ ] 6. Odrzuć dziś wszelki „zakwas” obłudy, narzekania lub półprawd w rozmowach w domu i w pracy (Kpł 6:17; 1 Kor 5:8).
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 6 i oznacz Dzień 76 jako ukończony w Akademii Biblijnej.

JUTRO — 16 GRUDNIA 2026 R.
DZIEŃ 77 — PRAWA OFIAR DZIĘKCZYNNYCH, ŚLUBOWANYCH I ŚWIĘTA UCZTA PRZED PANEM (KPŁ 7:1–38)
Jutro w siódmym rozdziale Księgi Kapłańskiej zobaczymy zwieńczenie praw ofiarnych — radosną ucztę ofiary pojednawczej z chlebami wdzięczności, ostrzeżenie przed nieczystością przy stole Pana oraz udział kapłanów w obecności samego Boga (Kpł 7:1–38)!
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 76 (12 sekcji, 45 pkt)...');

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

// ── GRAFIKA DNIA 76 (unikalna w queue + images/academy/daily/) ──
const queueImgPathPre = path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME);
const repoImgPath = path.join(REPO, IMG_REL_PATH);
if (!fs.existsSync(queueImgPathPre)) {
  throw new Error(`Brak obrazu dziennego Dnia 76 w kolejce: ${queueImgPathPre}`);
}
const imgBuf = fs.readFileSync(queueImgPathPre);
fs.mkdirSync(path.dirname(repoImgPath), { recursive: true });
fs.writeFileSync(repoImgPath, imgBuf);
console.log(`✅ Zsynchronizowano grafikę Dnia 76: ${repoImgPath} (md5=${crypto.createHash('md5').update(imgBuf).digest('hex')})`);

// ── BUDOWANIE STRONY HTML LEKCJI DNIA 76 (NA BAZIE WZORCA DZIEN-75) ──
console.log('🌐 Generuję plik HTML lekcji Dnia 76 (4 ścieżki Clean URLs + kolejka-publikacji)...');
let html = fs.readFileSync(path.join(REPO, 'akademia/kurscodzienny/dzien-75.html'), 'utf8');

html = html.replace(/<title>Dzień 75: [^<]+<\/title>/, `<title>Dzień ${DAY_NUM}: ${TITLE} (${READING}) | Z Biblią za Pan Brat | LUMINA Bible Academy</title>`);
html = html.replace(/<meta name="description" content="[^"]+"[^>]*>/, `<meta name="description" content="Dzień ${DAY_NUM} Kursu Codziennego Pisma Świętego „Z Biblią za Pan Brat”. ${BOOK} ${READING}: ${SUBTITLE}" />`);
html = html.replace(/<link rel="canonical" href="[^"]*"[^>]*>/, `<link rel="canonical" href="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:url" content="[^"]*"[^>]*>/, `<meta property="og:url" content="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:description" content="[^"]*"[^>]*>/, `<meta property="og:description" content="${SUBTITLE}" />`);
html = html.replace(/kc_day_75_ofiara_pokutna_laska_i_zadoscuczynienie\.jpg(\?v=\d+)?/g, `${IMG_FILENAME}?v=20261215`);
html = html.replace(/kurscodzienny%2Fdzien-75/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(/share=dzien-75/g, `share=dzien-${DAY_NUM}`);
html = html.replace(/Dzie%C5%84%2075%3A/g, `Dzie%C5%84%20${DAY_NUM}%3A`);
html = html.replace(/<span class="text-amber-400 font-semibold">Dzień 75<\/span>/, `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`);

const navBlockRegex = /<a href="\/akademia\/kurscodzienny\/dzien-74"[\s\S]*?<\/span>\s*<\/span>\s*<\/div>/;
if (!navBlockRegex.test(html)) throw new Error('Brak bloku nawigacji w dzien-75.html');
html = html.replace(
  navBlockRegex,
  `<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień ${PREV_DAY}</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień ${NEXT_DAY} (Środa) →</span>
        </span>
      </div>`
);

html = html.replace(/<span>Dzień 75 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/14 GRUDNIA 2026 • PONIEDZIAŁEK/g, DATE_SHORT_UPPER);
html = html.replace(/<h1 class="[^"]+">[\s\S]*?<\/h1>/, `<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`);
html = html.replace(/<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/, `<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`);
html = html.replace(/alt="Dzień 75:[^"]*"/, `alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`);
html = html.replace(/<span>Ilustracja biblijna Christian Culture Academy \(2026\) —[^<]*<\/span>/, `<span>${IMG_CAPTION}</span>`);
html = html.replace(/Czytanie: Kpł 5:1–19/g, `Czytanie: ${READING}`);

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
html = html.replace(/<!-- LESSON BODY CONTENT[^>]*-->/, `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 15.12.2026) -->`);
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
            Dziś jest <strong class="text-white">Dzień ${DAY_NUM}</strong>: szósty rozdział Księgi Kapłańskiej, <strong class="text-brand-gold">${READING}</strong>. Bóg łączy tu dwie niepodzielne zasady codziennej świętości: zwrot szkody bliźniemu plus jedną piątą przed złożeniem ofiary (w. 1–7) oraz dwukrotny nakaz dla kapłanów: „Ogień będzie płonął na ołtarzu nieustannie, nie będzie gaszony” (w. 8–30)!
          </p>
          <p>
            Zanim przejdziesz do komentarza, przeczytaj powoli trzydzieści wersetów w przekładzie UBG. Zwróć uwagę na kolejność pojednania z w. 5–7, na poranny obowiązek wynoszenia popiołu i dokładania drew z w. 10–13 oraz na czystość ofiar z w. 14–30.
          </p>
          <a href="/mojabiblia?book=LEV&chapter=6" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`
);

html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Kpł 5:1–19/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=LEV&chapter=5/g, `/mojabiblia?book=LEV&chapter=6`);
html = html.replace(/\/mojabiblia\?book=LEV&amp;chapter=5/g, `/mojabiblia?book=LEV&amp;chapter=6`);
html = html.replace(
  /<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/,
  `<div class="kc-prose-reading">\n${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n\n      <!-- KLUCZE JĘZYKOWE`
);

html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Kpł 5:1–19\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(
  /Poniższe terminy hebrajskie tworzą osnowę teologiczną 5\. rozdziału Księgi Kapłańskiej[\s\S]*?<\/p>/,
  `Poniższe terminy hebrajskie tworzą osnowę teologiczną 6. rozdziału Księgi Kapłańskiej (nieustannie tamid, nie gaszony kabah, przewinienie ma'al, depozyt pikkadon, piąta część chamiszit, całopalenie olah, popiół deszen, ofiara pokarmowa mincha, rzecz najświętsza kodesz oraz przebaczenie salach):</p>`
);
html = html.replace(
  /<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/,
  `<div class="flex flex-wrap gap-2">
          <span class="strong-chip"><span class="strong-id">H8548</span> <span class="strong-orig">תָּמִיד (tamid)</span> — nieustannie, ciągle na ołtarzu i w ofierze (Kpł 6:13, 20)</span>
          <span class="strong-chip"><span class="strong-id">H3518</span> <span class="strong-orig">כָּבָה (kabah)</span> — zgasnąć („nie będzie gaszony”, Kpł 6:9, 12, 13)</span>
          <span class="strong-chip"><span class="strong-id">H4604</span> <span class="strong-orig">מַעַל (ma'al)</span> — wiarołomstwo wobec PANA przez skrzywdzenie bliźniego (Kpł 6:2)</span>
          <span class="strong-chip"><span class="strong-id">H6487</span> <span class="strong-orig">פִּקָּדוֹן (pikkadon)</span> — rzecz powierzona do przechowania (Kpł 6:2, 4)</span>
          <span class="strong-chip"><span class="strong-id">H2549</span> <span class="strong-orig">חֲמִישִׁית (chamiszit)</span> — jedna piąta (20%) zwrotu bliźniemu (Kpł 6:5)</span>
          <span class="strong-chip"><span class="strong-id">H5930</span> <span class="strong-orig">עֹלָה (olah)</span> — całopalenie płonące przez całą noc aż do rana (Kpł 6:9, 12, 25)</span>
          <span class="strong-chip"><span class="strong-id">H1880</span> <span class="strong-orig">דֶּשֶׁן (deszen)</span> — popiół wynoszony poza obóz na czyste miejsce (Kpł 6:10–11)</span>
          <span class="strong-chip"><span class="strong-id">H4503</span> <span class="strong-orig">מִנְחָה (mincha)</span> — ofiara pokarmowa bez zakwasu i codzienna ofiara kapłanów (Kpł 6:14–23)</span>
          <span class="strong-chip"><span class="strong-id">H6944</span> <span class="strong-orig">קֹדֶשׁ (kodesz)</span> — rzecz najświętsza zastrzeżona dla służby Bożej (Kpł 6:17, 25, 29)</span>
          <span class="strong-chip"><span class="strong-id">H5545</span> <span class="strong-orig">סָלַח (salach)</span> — Boże przebaczenie po naprawie krzywdy i przebłaganiu (Kpł 6:7)</span>
        </div>
      </section>

      <!-- THEOLOGICAL EXEGESIS`
);

html = html.replace(/Pięć części studium Kpł 5:1–19 \(45 punktów analitycznych\)/g, `Pięć części studium ${READING} (45 punktów analitycznych)`);
html = html.replace(
  /<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/,
  `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">
        <!-- CZĘŚĆ I -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">I</span>
            ZADOŚĆUCZYNIENIE BLIŹNIEMU JAKO SPRAWA PRZED SAMYM PANEM (KPŁ 6:1–7)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>1. Kpł 6:1–2:</strong> „popełni przewinienie przeciwko PANU przez to, że zaprze się wobec bliźniego...” — Bóg nie oddziela kultu od etyki; skrzywdzenie sąsiada to wiarołomstwo (<em>ma'al</em>, H4604) wobec samego Boga!</p>
            <p><strong>2. Kpł 6:2:</strong> „rzeczy powierzonej (<em>pikkadon</em>, H6487) lub oddanej do przechowania, lub zrabowanej, albo... oszukał bliźniego” — Pismo chroni zaufanie prywatnych depozytów i uczciwość w interesach.</p>
            <p><strong>3. Kpł 6:3:</strong> „znalazł rzecz zgubioną i zaprzeczał temu lub przysięgał fałszywie” — przywłaszczenie cudzej zguby i kłamliwa przysięga podlegają tej samej winie.</p>
            <p><strong>4. Kpł 6:4:</strong> „Skoro więc tak zgrzeszył i stał się winnym, zwróci...” — przebudzone sumienie nie szuka wymówek, lecz oddaje cudzą własność!</p>
            <p><strong>5. Kpł 6:5:</strong> „Zwróci całą należność i dołoży do niej jedną piątą” — naddatek 20% (<em>chamiszit</em>, H2549) wynagradza stratę czasu, spokoju i zaufania.</p>
            <p><strong>6. Kpł 6:5:</strong> „i odda temu, do kogo to należało, w dniu swojej ofiary za przewinienie” — zwrot następuje natychmiast i wprost pokrzywdzonemu.</p>
            <p><strong>7. Kpł 6:6:</strong> „A do kapłana przyprowadzi PANU ofiarę za swoje przewinienie: barana z trzody bez skazy” — restytucja przed ludźmi i przebłaganie przed Bogiem są nierozerwalne.</p>
            <p><strong>8. Kpł 6:7:</strong> „I kapłan dokona za niego przebłagania przed PANEM, i będzie mu przebaczone” (<em>salach</em>, H5545) — pełne uwolnienie sumienia.</p>
            <p><strong>9. Kpł 6:1–7:</strong> Ten akapit przygotowuje bezpośrednio słowa Jezusa w Mt 5:23–24 o zostawieniu daru przed ołtarzem, by najpierw pojednać się z bratem!</p>
          </div>
        </div>

        <!-- CZĘŚĆ II -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
            PRAWO CAŁOPALENIA NOCNEGO I OGIEŃ NIEUSTAJĄCY NA OŁTARZU (KPŁ 6:8–13)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>10. Kpł 6:8–9:</strong> „Rozkaż Aaronowi i jego synom: Takie jest prawo całopalenia” — od wersetu 8 rozpoczyna się szczegółowy regulamin służby kapłańskiej.</p>
            <p><strong>11. Kpł 6:9:</strong> „będzie palone na ołtarzu przez całą noc aż do rana” — gdy obóz śpi, z ołtarza nieprzerwanie wznosi się poświęcenie przed PANEM.</p>
            <p><strong>12. Kpł 6:9:</strong> „a ogień na ołtarzu nieustannie będzie płonął” — obecność i łaska Boga nie są sezonowe, lecz trwają nieprzerwanie.</p>
            <p><strong>13. Kpł 6:10:</strong> „kapłan włoży swoją lnianą szatę i na swoje ciało lniane spodnie” — codzienne sprzątanie popiołu odbywa się z pełną godnością i czcią przed PANEM.</p>
            <p><strong>14. Kpł 6:10:</strong> „oraz zbierze popiół (<em>deszen</em>, H1880)... i wysypie go obok ołtarza” — popiół wczorajszych ofiar nie może zatykać rusztu i dusić nowego płomienia.</p>
            <p><strong>15. Kpł 6:11:</strong> „zdejmie swe szaty i ubierze się w inne, i wyniesie popiół za obóz, na czyste miejsce” — porządek oddzielenia służby świętej od przestrzeni poza obozem.</p>
            <p><strong>16. Kpł 6:12:</strong> „Kapłan rozpali na nim drwa każdego ranka” — ogień był z nieba (Kpł 9:24), lecz poranna wierność człowieka podtrzymywała płomień świeżym drewnem!</p>
            <p><strong>17. Kpł 6:12:</strong> „położy na nim ofiarę całopalną, i spali na nim tłuszcz ofiar pojednawczych” — poranne oddanie stanowi bazę dla wszystkich ofiar dnia.</p>
            <p><strong>18. Kpł 6:12–13:</strong> „Ogień będzie płonął na ołtarzu nieustannie (<em>tamid</em>, H8548), nie będzie gaszony (<em>lo tichbe</em>, H3518)” — dwukrotny refren Przymierza!</p>
            <p><strong>19. Kpł 6:8–13:</strong> Kto rano nie wynosi popiołu i nie dokłada drew Słowa Bożego, naraża serce na wygaśnięcie żaru w ciągu dnia.</p>
          </div>
        </div>

        <!-- CZĘŚĆ III -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
            PRAWO BEZKWASOWEJ OFIARY POKARMOWEJ (*MINCHA*) I DZIAŁ KAPŁANÓW (KPŁ 6:14–18)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>20. Kpł 6:14:</strong> „Takie jest prawo ofiary pokarmowej (<em>mincha</em>, H4503): Synowie Aarona będą ją składać przed PANEM” — owoc ludzkiej pracy poświęcony Bogu.</p>
            <p><strong>21. Kpł 6:15:</strong> „weźmie garść mąki... wraz z oliwą i całym kadzidłem... na miłą woń dla PANA” — całe kadzidło należy wyłącznie do Boga jako pamiątka na ołtarzu.</p>
            <p><strong>22. Kpł 6:16:</strong> „A to, co z niej zostanie, będą jeść Aaron i jego synowie” — Bóg troszczy się o utrzymanie sług Przybytku z darów ołtarza (1 Kor 9:13–14).</p>
            <p><strong>23. Kpł 6:16–17:</strong> „Będzie to spożywane bez zakwasu na miejscu świętym... Nie będą tego piec na zakwasie” — czystość motywów bez fermentu obłudy (1 Kor 5:7–8).</p>
            <p><strong>24. Kpł 6:17:</strong> „jest to rzecz najświętsza (<em>kodesz kodaszim</em>), tak jak ofiara za grzech i ofiara za przewinienie” — powaga i świętość codziennego chleba przed Bogiem.</p>
            <p><strong>25. Kpł 6:18:</strong> „Każdy mężczyzna spośród synów Aarona będzie to spożywać. Jest to ustawa wieczna” — jedność wspólnoty kapłańskiej przy jednym stole łaski.</p>
            <p><strong>26. Kpł 6:18:</strong> „Każdy, kto ich dotknie, będzie poświęcony” — bliskość świętych spraw wymaga osobistego oddania i bojaźni Bożej.</p>
            <p><strong>27. Kpł 6:14–18:</strong> Dziedziniec Namiotu Zgromadzenia staje się szkołą wdzięczności i świętej wspólnoty sług.</p>
          </div>
        </div>

        <!-- CZĘŚĆ IV -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
            OFIARA NAMASZCZENIA KAPŁANA I ŚWIĘTOŚĆ OFIARY ZA GRZECH (KPŁ 6:19–30)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>28. Kpł 6:19–20:</strong> „Taka jest ofiara Aarona i jego synów... w dniu swego namaszczenia: dziesiąta część efy mąki pszennej” — służba zaczyna się i trwa w codziennym oddaniu.</p>
            <p><strong>29. Kpł 6:20:</strong> „połowa jej rano, a połowa wieczorem” — poranna i wieczorna klamra każdego dnia sługi Bożego (Ps 5:4; Ps 141:2).</p>
            <p><strong>30. Kpł 6:21:</strong> „przyrządzona na patelni z oliwą... składana w kawałkach... na miłą woń dla PANA” — staranność w służbie wyraża miłość do Stwórcy.</p>
            <p><strong>31. Kpł 6:22–23:</strong> „cała będzie spalona... Nie może być spożywana” — ziemscy kapłani nie zbawiali siebie samych, lecz w całości oddawali dar Bogu.</p>
            <p><strong>32. Kpł 6:24–25:</strong> „Na miejscu, gdzie będzie zabijana ofiara całopalna, zostanie zabita przed PANEM ofiara za grzech” — przebaczenie i oddanie spotykają się w jednym miejscu krzyża.</p>
            <p><strong>33. Kpł 6:26:</strong> „Kapłan, który będzie ją składał za grzech, będzie ją jeść... na miejscu świętym” — kapłan utożsamia się ze złożoną ofiarą w służbie pojednania.</p>
            <p><strong>34. Kpł 6:27:</strong> „jeśli szata będzie opryskana jej krwią, wypierzesz na miejscu świętym to, co zostało opryskane” — najwyższy szacunek dla każdej kropli krwi przebłagania.</p>
            <p><strong>35. Kpł 6:28:</strong> „naczynie gliniane... zostanie stłuczone. A jeśli była gotowana w naczyniu miedzianym, zostanie wyszorowane i wypłukane wodą” — bezkompromisowa czystość naczyń służby Bożej.</p>
            <p><strong>36. Kpł 6:29–30:</strong> „żadna ofiara za grzech, której krew wnosi się do Namiotu Zgromadzenia... nie będzie jedzona, lecz zostanie spalona w ogniu” — zapowiedź ofiary Chrystusa poza obozem (Hbr 13:11–12).</p>
          </div>
        </div>

        <!-- CZĘŚĆ V -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
            CHRYSTOCENTRYZM I ŻAR NOWEGO TESTAMENTU (KPŁ 6 → NOWY TESTAMENT)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>37. Mt 5:23–24:</strong> „Zostaw tam swój dar przed ołtarzem i idź najpierw pojednaj się ze swoim bratem” — Chrystus potwierdza priorytet z Kpł 6:5!</p>
            <p><strong>38. Łk 19:8:</strong> Zacheusz idzie jeszcze dalej niż jedna piąta z Kpł 6:5, oddając oszukanym poczwórnie i połowę majątku ubogim.</p>
            <p><strong>39. Hbr 7:27; 10:11–14:</strong> W odróżnieniu od kapłanów składających ofiarę codziennie (Kpł 6:20), bezgrzeszny Jezus złożył jedną doskonałą ofiarę raz na zawsze!</p>
            <p><strong>40. Hbr 13:11–12:</strong> Jak ofiara z Kpł 6:30 była spalana poza obozem, tak Jezus cierpiał poza bramą Jerozolimy, aby własną krwią uświęcić swój lud.</p>
            <p><strong>41. Rz 12:11:</strong> „W gorliwości nie ustawajcie, bądźcie płomiennego ducha, służcie Panu” — żywe wypełnienie nakazu o niegasnącym ogniu (Kpł 6:12–13).</p>
            <p><strong>42. 1 Tes 5:19; 2 Tm 1:6:</strong> „Ducha nie gaście” oraz „rozniecaj na nowo dar łaski Bożej” — codzienne dokładanie drew modlitwy i Pisma Świętego.</p>
            <p><strong>43. 1 Kor 5:7–8:</strong> Bez zakwasu z Kpł 6:17 — świętujemy w przaśności szczerości i prawdy w Chrystusie.</p>
            <p><strong>44. 1 J 1:7; Ap 1:5:</strong> Krew Jezusa oczyszcza szaty i naczynia naszego życia lepiej niż woda obmycia w Kpł 6:27–28.</p>
            <p><strong>45. Ps 5:4; Ps 141:2:</strong> W ten grudniowy wtorek zacznij od świeżych drew wiary o poranku i nieś czysty płomień Chrystusa aż do wieczora!</p>
          </div>
        </div>
        </div>
      </section>

      <!-- ── JEZUS W CENTRUM ── -->`
);

html = html.replace(
  /(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Jezus Chrystus — Pojednanie z Bratem, Wieczny Arcykapłan i Ogień Niegasnący
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            <strong>1. Jezus Chrystus — Nasze Pojednanie z Bratem i Ojcem (Kpł 6:2–7; Mt 5:23–24):</strong> Uczy, że nie da się rozdzielić czystej modlitwy przy ołtarzu od uczciwej naprawy krzywdy wobec bliźniego.
          </p>
          <p>
            <strong>2. Jezus Chrystus — Wieczny Ogień Miłości, Który Nie Gaśnie (Kpł 6:12–13; Rz 12:11):</strong> Złożył na krzyżu ofiarę raz na zawsze, a przez Ducha Świętego podtrzymuje w nas niegasnący żar wiary nawet w ciemnościach nocy.
          </p>
          <p>
            <strong>3. Jezus Chrystus — Bezgrzeszny Arcykapłan Ponad Ofiarą Namaszczenia (Kpł 6:20–23; Hbr 7:27):</strong> Podczas gdy synowie Aarona musieli składać własną ofiarę rano i wieczorem, Święty Syn Boży złożył samego Siebie za nas!
          </p>
          <p>
            <strong>4. Jezus Chrystus — Chleb Bez Zakwasu Szczerości i Prawdy (Kpł 6:14–18; 1 Kor 5:7–8):</strong> Jest czystą ofiarą pokarmową i Chlebem Życia bez żadnego zakwasu obłudy.
          </p>
          <p>
            <strong>5. Jezus Chrystus — Ofiara za Grzech Spalona Poza Obozem (Kpł 6:30; Hbr 13:11–12):</strong> Wyszedł za bramę Golgoty z własną krwią, by otworzyć nam pewną drogę do świątyni Ojca.
          </p>
          <p>
            <strong>6. Jezus Chrystus — Ten, Który Oczyszcza Naczynia Naszego Życia (Kpł 6:27–28; 2 Tm 2:21):</strong> Zmywa z nas wszelki brud Słowem i krwią, czyniąc nas gotowymi do świętej służby każdego ranka!
          </p>
          <div class="pt-2">
            <a href="/mojabiblia?book=LEV&chapter=6" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]">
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
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 6:2–5 → Mt 5:23–24 (Naprawa krzywdy przed darem)</strong>: Dlaczego Bóg uzależnia dar na ołtarzu od wcześniejszego pojednania z bratem?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 6:5 → Łk 19:8; Wj 22:1–4 (Zwrot z piątą częścią)</strong>: Jak nawrócone serce Zacheusza przerasta normę 20% naddatku?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 6:6–7 → Iz 53:10; Kol 2:14 (Baran ofiary *aszam*)</strong>: Dlaczego oprócz zwrotu człowiekowi potrzebne jest przebłaganie przed Bogiem?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 6:9 → Ps 134:1–2; Łk 2:37 (Całopalenie przez całą noc)</strong>: Co oznacza nocna ciągłość czuwania przed PANEM?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 6:10–11 → Flp 3:13–14 (Wynoszenie popiołu poza obóz)</strong>: Dlaczego wczorajszy popiół musi być wyniesiony przed porannym ogniem?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 6:12–13 → Rz 12:11; 1 Tes 5:19 (Ogień nieustający *tamid*)</strong>: Jak codziennie dokładać drew, by nie gasić Ducha?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 6:14–17 → 1 Kor 5:7–8; Mt 16:6 (Ofiara bez zakwasu)</strong>: Przed jakim „zakwasem” obłudy i złości ostrzega Pismo?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 6:16–18 → 1 Kor 9:13–14 (Udział kapłanów)</strong>: Jak Bóg troszczy się o sługi ołtarza Ewangelii?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 6:20–23 → Ps 5:4; Hbr 7:27 (Rano i wieczorem)</strong>: Jak poranna i wieczorna ofiara wskazuje na jedyną ofiarę Jezusa?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 6:27–28 → Ef 5:26; 2 Kor 7:1 (Szaty i naczynia)</strong>: Jak Słowo Boże oczyszcza naczynia naszego serca?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 6:30 → Hbr 13:11–13 (Spalenie poza obozem)</strong>: Jak Golgota wypełnia przepis o ofierze za grzech poza obozem?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 6:1–30 → 2 Tm 1:6 (Rozniecanie daru Bożego)</strong>: Jak zachować gorący płomień służby w zabiegany wtorek?</div>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          8 Prawd z Dnia 76 — zadośćuczynienie bliźniemu i ogień nieustający — co zmienia się w moim patrzeniu
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. Każda nieuczciwość wobec bliźniego — także zatajenie zguby czy depozytu — jest przewinieniem przeciwko samemu Bogu (Kpł 6:2–3).</strong></p>
          <p>• <strong>2. Naprawa krzywdy i pojednanie z człowiekiem poprzedzają moją modlitwę przed ołtarzem (Kpł 6:5; Mt 5:23–24).</strong></p>
          <p>• <strong>3. Oddaję należność z „piątą częścią” serdecznego naddatku, a nie niechętnie (Kpł 6:5).</strong></p>
          <p>• <strong>4. Nawet poranne wynoszenie popiołu wymaga czystości i szacunku dla obecności Boga (Kpł 6:10–11).</strong></p>
          <p>• <strong>5. Ogień łaski pochodzi od Boga, lecz poranne dokładanie drew Słowa jest moją codzienną służbą (Kpł 6:12–13).</strong></p>
          <p>• <strong>6. Wczorajszy popiół nie może przytłumić dzisiejszego płomienia modlitwy (Kpł 6:10–13).</strong></p>
          <p>• <strong>7. Mój dzień ma poranną i wieczorną klamrę oddania Bogu w szczerości bez zakwasu (Kpł 6:17, 20).</strong></p>
          <p>• <strong>8. W Jezusie Chrystusie mam doskonałego Arcykapłana i moc Ducha, by płonąć miłością w każdy wtorek (Rz 12:11)!</strong></p>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Refleksja Osobista — Spójrz w Światło Słowa (${READING})
        </h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Czy istnieje w Twoim otoczeniu pożyczona rzecz, znaleziona zguba lub sprawa wymagająca naprawienia przed wieczorną modlitwą (Kpł 6:2–5)?</p>
          <p>2. Dlaczego Bóg nazwał oszustwo wobec bliźniego wprost „przewinieniem przeciwko PANU” (Kpł 6:2)?</p>
          <p>3. Co stanowi w Twoim sercu „popiół z wczoraj”, który trzeba dzisiaj wynieść poza obóz, by nie tłumił nowego ognia (Kpł 6:10–11)?</p>
          <p>4. Jakie konkretne nawyki poranka są Twoim „świeżym drewnem” podtrzymującym ogień wiary każdego dnia (Kpł 6:12–13)?</p>
          <p>5. W jakiej sferze życia najbardziej grozi Ci obecnie duchowe oziębnięcie mimo dwukrotnego nakazu: „Ogień nie będzie gaszony”?</p>
          <p>6. Gdzie do Twojej służby próbuje zakraść się „zakwas” obłudy, narzekania lub szukania uznania ludzi (Kpł 6:17; 1 Kor 5:8)?</p>
          <p>7. Co mówi Ci o doskonałości Jezusa fakt, że Aaron musiał składać własną ofiarę rano i wieczorem, a Chrystus złożył jedną ofiarę raz na zawsze (Hbr 7:27)?</p>
          <p>8. Komu zaniesiesz dziś ciepło Chrystusowego ognia w domu, pracy lub wspólnocie?</p>
        </div>
      $2`
);

html = html.replace(/20 Pytań z Kpł 5 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Kpł 6 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Kpł 5/g, `Po przeczytaniu Kpł 6`);

html = html.replace(
  /(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Czyste Ręce Wobec Bliźniego i Niegasnący Ogień na Ołtarzu Serca!
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            Szósty rozdział Księgi Kapłańskiej stawia przed nami jasną drogę żywej wiary: czyste ręce wobec ludzi i niegasnący płomień przed Bogiem! Nie da się płonąć dla Chrystusa z nierozliczoną krzywdą ani utrzymać ognia w sercu bez porannego dokładania drew Słowa Bożego.
          </p>
          <p>
            Podejmij dziś osobistą decyzję w ten grudniowy wtorek: oczyść serce z popiołu zniechęcenia, pojednaj się tam, gdzie trzeba coś oddać lub naprawić, i rozpal na nowo swój poranny ołtarz dla Jezusa!
          </p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">
              „Panie Jezu Chryste! Dziękuję Ci, że jesteś moim doskonałym Arcykapłanem i jedyną ofiarą złożoną raz na zawsze poza obozem. Dzisiaj postanawiam nie chować przed Tobą nierozliczonych spraw z ludźmi — chcę zwracać i naprawiać krzywdy z nadmiarem Twojej miłości! Wynoszę z serca popiół zniechęcenia i każdego poranka dokładam świeże drwa Twojego Słowa, aby ogień Ducha Świętego płonął we mnie nieustannie i nigdy nie gasł!”
            </p>
          </div>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Modlitwa o Ogień Nieustający, Czyste Sumienie i Odwagę Pojednania
        </h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          <p>
            Ojcze światła i ognia nieustającego! Dziękujemy Ci za szósty rozdział Księgi Kapłańskiej, który wzywa nas do uczciwości wobec bliźniego i zwrotu szkody z naddatkiem piątej części, a zarazem powierza nam nakaz, by ogień na Twoim ołtarzu płonął nieustannie i nigdy nie był gaszony.
          </p>
          <p>
            Przepraszamy Cię, Panie, za chwile, gdy oddzielaliśmy modlitwę od codziennej rzetelności wobec ludzi, oraz za poranki, w których brakowało czasu na usunięcie popiołu i dołożenie świeżych drew Twojego Słowa.
          </p>
          <p>
            Panie Jezu Chryste, nasz Baranku i wieczny Arcykapłanie, obmyj dziś nasze sumienia Swoją krwią, daj odwagę pojednania z braćmi i rozpal niegasnący żar Ducha Świętego w całym tym wtorku. Amen!
          </p>
        </div>
      $2`
);
html = html.replace(/<span>Modlitwa na 14 grudnia<\/span>/g, `<span>Modlitwa na 15 grudnia</span>`);

html = html.replace(
  /(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/,
  `$1<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>1. Przeczytaj cały rozdział Kpł 6:1–30 w przekładzie UBG i zapamiętaj wersety Kpł 6:12–13 o ogniu nieustającym na ołtarzu.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>2. Przeczytaj Mt 5:23–24, Rz 12:11, 1 Tes 5:19 oraz Hbr 7:27 i Hbr 13:11–12, łącząc ołtarz z osobą Jezusa Chrystusa.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>3. Sprawdź swoje zobowiązania: czy nie zalegasz ze zwrotem rzeczy, pieniędzy lub dobrego słowa — ureguluj to dziś z naddatkiem życzliwości (Kpł 6:5; Mt 5:24).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>4. Wyznacz dziś i jutro rano stałe 10–15 minut na usunięcie „popiołu” zniechęcenia oraz dołożenie świeżych drew Słowa i modlitwy (Kpł 6:10–13).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>5. Zadbaj o poranną i wieczorną klamrę dnia: krótka modlitwa oddania na start wtorku i dziękczynienie przed snem (Kpł 6:20).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>6. Odrzuć dziś wszelki „zakwas” obłudy, narzekania lub półprawd w rozmowach w domu i w pracy (Kpł 6:17; 1 Kor 5:8).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 6 i oznacz Dzień 76 jako ukończony w Akademii Biblijnej.</span>
          </label>
        $2`
);

html = html.replace(
  /<section class="p-6 rounded-2xl bg-\[#0E121A\][\s\S]*?id="jutro"[\s\S]*?<\/section>/,
  `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
      <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
        JUTRO — 16 GRUDNIA
      </div>
      <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
        DZIEŃ 77 — PRAWA OFIAR DZIĘKCZYNNYCH, ŚLUBOWANYCH I ŚWIĘTA UCZTA PRZED PANEM (Kpł 7:1–38)
      </h3>
      <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4">
        Dzień 77: Jutro w siódmym rozdziale Księgi Kapłańskiej zobaczymy zwieńczenie praw ofiarnych — radosną ucztę ofiary pojednawczej z chlebami wdzięczności oraz udział kapłanów przed obliczem samego Boga (Kpł 7:1–38).
      </p>
      <div class="flex items-center gap-3 flex-wrap">
        <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
          <span>Dostępne od północy (16 grudnia 2026)</span>
        </span>
        <a href="/akademia/kurscodzienny" class="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-amber-300 hover:text-white text-xs font-bold transition min-h-[44px] flex items-center">
          ← Wróć do spisu kursu
        </a>
      </div>
    </section>`
);

const quizData76 = `// ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 6:1–30) ──\n    const QUIZ_DATA = ${JSON.stringify(quizItems.map(({ q, a, c }) => ({ q, a, c })), null, 6)};`;
html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData76);
html = html.replace(/Doskonale! Znasz na wskroś 5\. rozdział Księgi Kapłańskiej!/g, `Doskonale! Znasz na wskroś 6. rozdział Księgi Kapłańskiej!`);
html = html.replace(/kc_day75_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day75'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay75/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 75 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 75 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(
  /new SpeechSynthesisUtterance\("[^"]+"\)/,
  `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Kapłańska 6:12–13.")`
);
html = html.replace(/Dzień 75/g, `Dzień ${DAY_NUM}`);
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

console.log('🎉 Wygenerowano kompletny pakiet Dnia 76 (DOCX, pakiet 5 wersji, 4 Clean URLs, kolejka 2026-12-15)!');
