#!/usr/bin/env node
/**
 * Generator Dnia 81 Kursu Codziennego „Z Biblią za Pan Brat” (20 grudnia 2026 r., Niedziela)
 * KSIĘGA KAPŁAŃSKA — Rozdział 11 (Kpł 11:1–47, UBG-2025)
 *
 * Generuje komplet materiałów według Wytycznych GPT (12 sekcji, 45 pkt egzegetycznych,
 * chrystocentryzm, studium porównawcze, 20 pytań quizu z odpowiedziami, decyzja, modlitwa, 7 zadań)
 * oraz Standardu Antigravity (pakiet 5 wersji rozważań, DOCX na Google Drive, Pulpit i do kolejki,
 * 4 ścieżki Clean URLs w Akademii oraz paczka bufora kolejka-publikacji/kurs-codzienny/2026-12-20/).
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
const DAY_NUM = 81;
const PREV_DAY = 80;
const NEXT_DAY = 82;
const DATE_STR = '2026-12-20';
const DATE_FORMATTED = '20 GRUDNIA 2026 R. (NIEDZIELA)';
const DATE_SHORT_UPPER = '20 GRUDNIA 2026 • NIEDZIELA';
const BOOK = 'KSIĘGA KAPŁAŃSKA';
const READING = 'Kpł 11:1–47';
const TITLE = 'CZYSTE I NIECZYSTE — BĄDŹCIE ŚWIĘTYMI, BO JA JESTEM ŚWIĘTY';
const SUBTITLE =
  'Świętość Boga w codziennym życiu: rozróżnianie między tym, co czyste, a tym, co nieczyste przy stole i w domu oraz wezwanie: „Bądźcie świętymi, bo ja jestem święty” (Kpł 11:1–47)';
const MEMORY_REF = 'Księga Kapłańska 11:45 (UBG)';
const MEMORY_VERSE_QUOTE =
  'Gdyż ja jestem PAN, który was wyprowadził z ziemi Egiptu, aby być waszym Bogiem. Bądźcie więc świętymi, bo ja jestem święty.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'Jedenasty rozdział Księgi Kapłańskiej przenosi świętość z dziedzińca Przybytku wprost na codzienny stół i do każdego domu Izraela. Po ustanowieniu i ostrzeżeniu kapłanów (Kpł 8–10) PAN uczy cały lud rozróżniać między nieczystym a czystym (Kpł 11:47). Zwierzęta lądowe o rozdzielonym kopycie i racicach oraz przeżuwające (w. 3), stworzenia wodne z płetwami i łuskami (w. 9), wybrane ptactwo i szarańcze (w. 21–22) oraz zasady higieny chroniące dom przed skażeniem śmiercią (w. 24–40) przypominają w najzwyklejszych chwilach dnia o przymierzu z Bogiem, który wyprowadził Izraela z Egiptu (w. 44–45). W Nowym Testamencie Jezus Chrystus oczyszcza ludzkie serce i ogłasza wszystkie pokarmy czystymi (Mk 7:18–19), a Piotr uczy się w widzeniu, by nikogo nie uważać za nieczystego (Dz 10:15) — lecz wezwanie „Bądźcie świętymi, bo ja jestem święty” pozostaje żywym fundamentem życia w Chrystusie (1 P 1:15–16)!';

const IMG_FILENAME = 'kc_day_81_swietosc_codziennosci.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2026) — Księga Kapłańska 11:1–47 (UBG)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const lev11 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bible/ubg-2025/LEV-011.json'), 'utf8'));
if (!lev11.verses || lev11.verses.length !== 47) {
  throw new Error(`Nieoczekiwana liczba wersetów w LEV-011.json: ${lev11.verses?.length}`);
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const buildVersesParagraphsHtml = () =>
  lev11.verses
    .map((v) => `          <p><sup class="text-amber-400 font-bold mr-1">${v.number}</sup>${escapeHtml(v.text.trim())}</p>`)
    .join('\n');

// ── WERSJA 1 (TTS): ZERO CYFR, ZERO ZNAKÓW MARKDOWNOWYCH ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Osiemdziesiąty Pierwszy

Czy zastanawiałeś się kiedyś, dlaczego Bóg po uroczystych rozdziałach o ołtarzu i służbie kapłanów wchodzi nagle w jedenastym rozdziale Księgi Kapłańskiej w tak przyziemne szczegóły, jak to, co człowiek kładzie na stole, jakich naczyń używa w kuchni i czego dotyka w zwykłym dniu?

Zatrzymaj się na chwilę w ten niedzielny poranek, dwudziestego grudnia dwa tysiące dwudziestego szóstego roku. Bardzo łatwo podzielić życie na niedzielną godzinę pobożności oraz całą resztę tygodnia, w której kierujemy się już wyłącznie własnym przyzwyczajeniem. Tato, dlaczego zaraz po nakazie rozróżniania między tym, co święte, a tym, co pospolite, otwierasz przed całym ludem tak dokładną mapę codzienności i powtarzasz dwukrotnie: bądźcie świętymi, bo ja jestem święty?

Jedenasty rozdział Księgi Kapłańskiej odsłania piękno Bożej troski o cały naród. W pierwszych ośmiu wersetach PAN przemawia do Mojżesza i Aarona, wskazując na zwierzęta lądowe: można jeść tylko te, które mają jednocześnie rozdzielone kopyto i racice oraz przeżuwają, jak bydło czy owce, a unikać wielbłąda, królika, zająca i świni, które spełniają tylko jeden z tych warunków albo nie przeżuwają. W wersetach od dziewiątego do dwunastego w morzach i rzekach dozwolone są stworzenia mające płetwy i łuski. Dalej, w wersetach od trzynastego do dwudziestego trzeciego, Bóg wymienia ptaki drapieżne i padlinożerne, a spośród owadów dopuszcza jedynie skaczącą szarańczę i konika polnego. Od dwudziestego czwartego do czterdziestego trzeciego wersetu czytamy o czystości w domu: o ochronie wody, studni, naczyń i ziarna do siewu przed kontaktem z padliną, co chroniło rodziny przed chorobami i przypominało o głębokim kontraście między życiem a śmiercią. A w wersetach czterdziestym czwartym i czterdziestym piątym PAN odsłania najgłębsze serce całego prawa: On sam wyprowadził swój lud z ziemi Egiptu, aby być ich Bogiem, i dlatego wzywa go, by żył w świętości godnej swojego Odkupiciela!

Psychologia nawyku i medycyna publiczna potwierdzają tę mądrość: zdrowie wspólnoty oraz spójność charakteru nie rodzą się od rzadkich deklaracji, lecz z codziennych, konsekwentnych wyborów w prostych sprawach — przy stole, w higienie relacji i w tym, czym karmimy nasze serca.

Prawda Nowego Testamentu pokazuje wspaniałe wypełnienie tego rozdziału w Jezusie Chrystusie! W Ewangelii Marka w rozdziale siódmym, wersetach osiemnastym i dziewiętnastym, Pan Jezus wyjaśnia, że nie to, co z zewnątrz wchodzi do ust, kala człowieka, lecz złe myśli i grzech wypływające z wnętrza serca — i w ten sposób ogłasza wszystkie pokarmy czystymi. W Dziejach Apostolskich w rozdziale dziesiątym, wersecie piętnastym, Bóg przekonuje apostoła Piotra, aby tego, co Bóg oczyścił, nie nazywał pospolitym ani nieczystym, otwierając drzwi Ewangelii dla wszystkich narodów! A w Pierwszym Liście Piotra w rozdziale pierwszym, wersetach piętnastym i szesnastym, Duch Święty przypomina wprost słowa z jedenastego rozdziału Księgi Kapłańskiej: jak Ten, który was powołał, jest święty, tak i wy bądźcie świętymi w całym swoim postępowaniu!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Gdyż ja jestem PAN, który was wyprowadził z ziemi Egiptu, aby być waszym Bogiem. Bądźcie więc świętymi, bo ja jestem święty.” (Księga Kapłańska, rozdział jedenasty, werset czterdziesty piąty, UBG)

Zadanie Taktyczne:
Przeczytaj dziś spokojnie cały jedenasty rozdział Księgi Kapłańskiej oraz Pierwszy List Piotra, rozdział pierwszy, wersety od trzynastego do dziewiętnastego i siódmy rozdział Ewangelii Marka, wersety od czternastego do dwudziestego trzeciego. Zbadaj swoje serce w tę niedzielę: czym karmisz swój umysł i oczy w mediach oraz rozmowach i wybierz to, co prowadzi do czystości przed Bogiem.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Święty Boże, który wyprowadziłeś nas z niewoli grzechu i ciemności przez krew Jezusa Chrystusa, abyś był naszym Bogiem! Dziękujemy Ci, że nie zostawiasz naszej codzienności samej sobie, ale uczysz nas odróżniać to, co buduje życie, od tego, co je zatruwa. Oczyść moje serce, moje myśli, mój stół i moje rozmowy, abym w tę niedzielę nie dzielił wiary na niedzielę i resztę tygodnia, lecz żył w pięknej, radosnej świętości Twojego Ducha. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Buduj swoje życie na fundamencie Słowa Bożego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się Ewangelią z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech pokój, czystość serca i święta obecność Pana Jezusa Chrystusa strzegą dziś Twojego domu oraz każdej zwykłej godziny tej niedzieli. Dobrego dnia! Podaj dalej.`;

if (/\d/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera cyfry!');
}
if (/[*_#`]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera znaki Markdown!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 81 (20 grudnia 2026 r., Niedziela)
📖 Księga Kapłańska 11:1–47: Czyste i Nieczyste — „Bądźcie świętymi, bo ja jestem święty”

Świętość nie kończy się na progu świątyni — w Kpł 11 Bóg wchodzi w najzwyklejszą codzienność domu, stołu i ludzkich wyborów!

W 81. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) czytamy 11. rozdział Księgi Kapłańskiej (Kpł 11:1–47: https://polskieradio.cc/mojabiblia?book=LEV&chapter=11). Zobacz 3 filary tej lekcji:
1️⃣ Rozróżnianie w codzienności (Kpł 11:1–23, 47): kryteria dla zwierząt lądowych, wodnych, ptaków i owadów uczyły Izraela przy każdym posiłku uważności i oddzielenia od padlinożerstwa oraz kultów pogańskich.
2️⃣ Ochrona życia przed skażeniem (Kpł 11:24–40): troska o wodę, źródła, naczynia i ziarno do siewu chroniła zdrowie obozu i budowała wrażliwość na granicę między życiem a śmiercią.
3️⃣ Wypełnienie w Chrystusie i wezwanie do świętości (Mk 7:18–19; Dz 10:15; 1 P 1:15–16): Jezus oczyścił wszystkie pokarmy i zniósł mur między narodami, ale serce przykazania z Kpł 11:45 — „Bądźcie świętymi, bo ja jestem święty” — trwa na wieki!

Jezus mówi dziś do Ciebie:
• „Gdyż ja jestem PAN, który was wyprowadził z ziemi Egiptu, aby być waszym Bogiem. Bądźcie więc świętymi, bo ja jestem święty.” (Kpł 11:45, UBG)
• „Lecz jak ten, który was powołał, jest święty, tak i wy bądźcie świętymi we wszelkim swoim postępowaniu;” (1 P 1:15, UBG)

Zadanie Taktyczne:
• Czytaj: Kpł 11:1–47 oraz Mk 7:14–23, Dz 10:9–16 i 1 P 1:13–19.
• Wierz: Świętość to nie ciężar zakazów, lecz odpowiedź wdzięczności na miłość Boga, który wykupił nas z niewoli w Jezusie Chrystusie!
• Działaj: Przyjrzyj się dziś temu, czym karmisz swoje serce (treści, rozmowy, nawyki), i odetnij jedną rzecz, która wprowadza duchową nieczystość.

Studiuj pełny tekst UBG, 10 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-81

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 81 (Kpł 11:45 / 1 P 1:15): Bóg wyprowadził Cię z niewoli, abyś był święty w całej codzienności! Czytaj Kpł 11: polskieradio.cc/akademia/kurscodzienny/dzien-81`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi słoneczny, kamienny stół biblijnego domu w świetle poranka: przez płócienne zasłony wpadają czyste promienie słońca na przaśny chleb, oliwę w glinianej miseczce, figi, owoc granatu i dzban czystej wody — symbol świętości przeniesionej z ołtarza w zwykłą codzienność rodziny. Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 81: CZYSTE I NIECZYSTE — BĄDŹCIE ŚWIĘTYMI, BO JA JESTEM ŚWIĘTY (KPŁ 11:1–47)”.

[INTRO: OD ŚWIĘTOŚCI PRZYBYTKU DO ŚWIĘTOŚCI PRZY STOLE]
Noemi: Błogosławionej niedzieli! Witamy wszystkich widzów Christian Culture TV w osiemdziesiątym pierwszym dniu naszego kursu „Z Biblią za Pan Brat”! Wczoraj w dziesiątym rozdziale Księgi Kapłańskiej słyszeliśmy powołanie kapłanów do rozróżniania między tym, co święte a pospolite, oraz między czystym a nieczystym. Dziś, w rozdziale jedenastym, to wielkie rozróżnianie schodzi ze stopni ołtarza prosto do kuchni i codziennego życia każdego domu w Izraelu!
Sara: Witaj Noemi, witamy Was serdecznie! W Kpł 11:1–47 Bóg prowadzi swój lud bardzo konkretnie: uczy, co wolno jeść ze zwierząt lądowych, wodnych, ptaków i owadów, jak chronić naczynia, wodę i ziarno przed kontaktem ze śmiercią — i aż dwukrotnie w wersetach 44 i 45 wyjaśnia najważniejszy powód: „Bądźcie świętymi, bo ja jestem święty”!

[ANALIZA PROBLEMOWA: CZYSTE (*TAHOR*), NIECZYSTE (*TAME*) I ROZRÓŻNIANIE (*BADAL*)]
Noemi: Wielu czytelników pyta dziś: po co w Biblii aż tyle szczegółów o kopytach, płetwach, łuskach, ptakach drapieżnych i glinianych naczyniach? Zauważmy dwa wymiary. Po pierwsze, w świecie starożytnym naród izraelski otrzymał wyjątkowe zasady higieny i ochrony przed chorobami przenoszonymi przez padlinę i wodę! Po drugie, była to codzienna pedagogika wiary: słowo *badal* (H0914) — „rozróżniać” między *tahor* (czystym, H2889) a *tame* (nieczystym, H2931) — uczyło, że nie wszystko, co spotykamy w świecie, służy naszemu życiu!
Sara: Zwróćmy też uwagę na klucz z wersetu 45: Bóg nie mówi „bądźcie świętymi, to wtedy was wyzwolę z Egiptu”. Kolejność łaski jest odwrotna! „Ja jestem PAN, który was wyprowadził z ziemi Egiptu, aby być waszym Bogiem. Bądźcie więc świętymi, bo ja jestem święty”! Najpierw jest wyzwolenie i przymierze łaski, a dopiero potem styl życia będący odpowiedzią wdzięczności!

[SŁOWO ROZKAZU: JEZUS CHRYSTUS — CZYSTOŚĆ SERCA I ŚWIĘTOŚĆ W NOWYM TESTAMENCIE]
Noemi: A jak patrzy na Kpł 11 Nowy Testament? W Ewangelii Marka 7:18–19 Pan Jezus sięga głębiej niż zewnętrzny talerz: wyjaśnia, że to, co naprawdę kala człowieka, wychodzi z serca — i w ten sposób ogłasza wszystkie pokarmy czystymi! A w Dziejach Apostolskich 10:15 Bóg mówi Piotrowi: „Tego, co Bóg oczyścił, nie uważaj za nieczyste”, otwierając Kościół na wszystkie narody ziemi!
Sara: Czy to oznacza, że wezwanie z Kpł 11:44–45 straciło moc? W żadnym wypadku! Apostoł Piotr w 1 Liście Piotra 1:15–16 cytuje ten właśnie werset dla uczniów Jezusa: „jak ten, który was powołał, jest święty, tak i wy bądźcie świętymi we wszelkim swoim postępowaniu”! Dziś nie mierzymy świętości rodzajem mięsa na talerzu (Rz 14:17), lecz tym, czym karmimy nasze serce, myśli, słowa i relacje!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jak przeżyć to przesłanie w tę grudniową niedzielę?
• Czytaj: cały rozdział Kpł 11:1–47 oraz Mk 7:14–23, Dz 10:9–16 i 1 P 1:13–19.
• Wierz: Jezus nie zniósł powołania do świętości — On oczyścił Twoje serce swoją krwią i dał Ci Ducha Świętego, aby każda chwila zwykłego dnia należała do Boga!
• Działaj: spójrz dziś na swoją „duchową dietę” — obrazy, treści, rozmowy i nawyki — i świadomie zamień jedną nieczystą lub bezwartościową rzecz na karmienie się Słowem Bożym!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się! Święty Boże, który wyprowadziłeś nas z niewoli grzechu przez śmierć i zmartwychwstanie Jezusa Chrystusa, dziękujemy Ci, że chcesz być obecny nie tylko w świątyni, ale i przy naszym codziennym stole!
Noemi: Panie Jezu Chryste, Ty oczyszczasz ludzkie serce z wszelkiego zła. Uwolnij nasze domy od duchowego zanieczyszczenia, naucz nas mądrze rozróżniać między tym, co buduje, a tym, co niszczy, i spraw, byśmy w tę niedzielę oraz przez cały tydzień odbijali Twoją świętość w prostocie i radości. W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech ten niedzielny poranek napełni Was czystością sumienia, mądrością Słowa i pokojem Chrystusa w każdym zakątku Waszego domu!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro w osiemdziesiątym drugim dniu naszego kursu otworzymy krótki, lecz niezwykle czuły dwunasty rozdział Księgi Kapłańskiej o ochronie matki po narodzinach dziecka i o ofierze dwóch synogarlic ubogich — dokładnie tej, którą złożyli Maria i Józef po narodzinach Pana Jezusa!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: CZYSTE I NIECZYSTE (*TAHOR* I *TAME*) ORAZ WEZWANIE „BĄDŹCIE ŚWIĘTYMI” — KSIĘGA KAPŁAŃSKA 11
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 20 grudnia 2026 r.

Jedenasty rozdział Księgi Kapłańskiej (Kpł 11:1–47) stanowi przejście w strukturze księgi: po ustanowieniu służby ołtarza (Kpł 1–7) i poświęceniu kapłanów (Kpł 8–10) Tora zwraca się do całego zgromadzenia Izraela, wprowadzając prawo o zwierzętach czystych i nieczystych oraz ochronie domu przed skażeniem zwłokami. Całość wieńczy jedno z najbardziej cytowanych zdań całej Biblii: „Bądźcie więc świętymi, bo ja jestem święty” (Kpł 11:44–45; por. 1 P 1:15–16).

1. Teologia codzienności i hebrajskie rozróżnianie (*badal*) w Kpł 11:1–23
> „Dla rozróżnienia między nieczystym a czystym, między zwierzętami, które można jeść, a których jeść nie wolno.” — Księga Kapłańska 11:47 (UBG)

Hebrajskie pojęcia *tahor* (H2889, czysty) i *tame* (H2931, nieczysty) nie dzielą przyrody na „dobrą” i „złą” moralnie — sam Bóg w Rdz 1 uznał całe stworzenie za bardzo dobre. Rozróżnienie (*badal*, H0914) pełniło funkcję przymierzowej pedagogiki oraz ochrony zdrowia: zwierzęta lądowe o rozdzielonych kopytach (*paras*, H6536) i przeżuwające (*gera*, H1625), ryby z płetwami (*senappir*, H5579) i łuskami (*kaskeset*, H7193), a także wykluczenie ptaków padlinożernych i drapieżnych (w. 13–19) uczyło naród codziennej uważności na granicę między życiem a śmiercią oraz odróżniało stół Izraela od pogańskich rytuałów ofiarnych sąsiednich ludów.

2. Higiena obozu, naczynia, źródła wody i łaska wyprowadzenia (Kpł 11:24–45)
> „Gdyż ja jestem PAN, który was wyprowadził z ziemi Egiptu, aby być waszym Bogiem. Bądźcie więc świętymi, bo ja jestem święty.” — Księga Kapłańska 11:45 (UBG)

Druga połowa rozdziału (w. 24–43) opisuje procedury ochrony przedmiotów domowych: porowate naczynia gliniane po kontakcie z padliną podlegały rozbiciu (w. 33), podczas gdy źródła wody i studnie pozostawały czyste (w. 36), a suche ziarno siewne zachowywało czystość w przeciwieństwie do ziarna namoczonego (w. 37–38). W warstwie praktycznej przepisy te ograniczały skażenie bakteriologiczne w gęstym obozie pustynnym. W warstwie teologicznej werset 45 przypomina jednak porządek łaski: najpierw nastąpiło odkupienie z Egiptu, a wezwanie do świętości (*kadosz*, H6918) jest odpowiedzią wdzięczności przynależnego Bogu ludu.

3. Chrystusowe wypełnienie: czystość serca i powszechne powołanie do świętości
> „Lecz jak ten, który was powołał, jest święty, tak i wy bądźcie świętymi we wszelkim swoim postępowaniu;” — 1 List Piotra 1:15 (UBG)

Nowy Testament wyraźnie rozróżnia rytualne cienie pokarmowe od niezmiennego powołania do świętości. Pan Jezus w Mk 7:18–19 wykazał, że prawdziwa nieczystość pochodzi z ludzkiego serca, i ogłosił wszystkie pokarmy czystymi. W Dz 10:15 i Rz 14:17 Bóg zniósł bariery pokarmowe między Żydami a poganami, ukazując, że „królestwo Boże to nie pokarm i napój, ale sprawiedliwość, pokój i radość w Duchu Świętym”. Jednocześnie 1 P 1:15–16 wprost przenosi nakaz Kpł 11:44–45 na cały Kościół Chrystusa jako wezwanie do świętości myśli, mowy i codziennego postępowania.

📌 PODSUMOWANIE REDAKCYJNE CCN:
Księga Kapłańska 11:1–47 uczy, że dla wierzącego nie ma strefy neutralnej między świętym a pospolitym: choć w Chrystusie rytualne przepisy pokarmowe wygasły jako cień przyszłości, wezwanie „Bądźcie świętymi, bo ja jestem święty” nadal kształtuje czystość ludzkiego serca, domu i codziennych wyborów.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

// ── QUIZ: 20 PYTAŃ Z KPŁ 11:1–47 (100% ZGODNE Z UBG-2025) ──
const quizItems = [
  {
    q: '1. Do kogo PAN przemówił na początku 11. rozdziału Księgi Kapłańskiej (Kpł 11:1)?',
    a: [
      'Do Mojżesza i Aarona',
      'Wyłącznie do Jozuego',
      'Do starszych pokolenia Judy',
      'Do faraona w Egipcie',
    ],
    c: 0,
    note: 'Kpł 11:1 zaczyna się słowami: „Potem PAN przemówił do Mojżesza i Aarona”.',
  },
  {
    q: '2. Jakie dwie cechy musiało spełniać zwierzę lądowe, aby Izraelici mogli je jeść (Kpł 11:3)?',
    a: [
      'Musiało mieć rogi i długą sierść',
      'Musiało mieć rozdzielone kopyta i racice oraz przeżuwać',
      'Musiało żyć w górach i mieć brązowe futro',
      'Musiało być starsze niż trzy lata',
    ],
    c: 1,
    note: 'Kpł 11:3 wymaga obu cech jednocześnie: rozdzielone kopyto i racice oraz przeżuwanie.',
  },
  {
    q: '3. Które zwierzęta wymieniono w Kpł 11:4–6 jako przeżuwające, ale niemające rozdzielonego kopyta (nieczyste)?',
    a: [
      'Owca, koza i wół',
      'Wielbłąd, królik i zając',
      'Jeleń, sarna i koziorożec',
      'Koń, osioł i muł',
    ],
    c: 1,
    note: 'Kpł 11:4–6 wymienia kolejno wielbłąda, królika oraz zająca.',
  },
  {
    q: '4. Dlaczego świnia była uznana za nieczystą w Kpł 11:7?',
    a: [
      'Bo nie ma kopyt ani racic',
      'Bo choć ma rozdzielone kopyto i racice, to nie przeżuwa',
      'Bo żyje wyłącznie w rzekach',
      'Bo posiada skrzydła',
    ],
    c: 1,
    note: 'Kpł 11:7 wyjaśnia: ma rozdzielone kopyto i racice, ale nie przeżuwa.',
  },
  {
    q: '5. Czego oprócz jedzenia mięsa zakazano w Kpł 11:8 w odniesieniu do zwierząt nieczystych?',
    a: [
      'Patrzenia na nie z daleka',
      'Dotykania ich padliny',
      'Wspominania ich nazw w pieśniach',
      'Przechodzenia przez pustynię',
    ],
    c: 1,
    note: 'Kpł 11:8: „Nie będziecie jeść ich mięsa ani dotykać ich padliny – będą dla was nieczyste”.',
  },
  {
    q: '6. Jakie dwie cechy musiały posiadać stworzenia wodne, aby były dozwolone do jedzenia (Kpł 11:9)?',
    a: [
      'Długi ogon i wąsy',
      'Płetwy i łuski',
      'Twardą skorupę i szczypce',
      'Biały kolor i duże rozmiary',
    ],
    c: 1,
    note: 'Kpł 11:9: „wszystko, co w wodach – w morzach i rzekach – ma płetwy i łuski”.',
  },
  {
    q: '7. Jak nazwano w Kpł 11:10–12 stworzenia wodne pozbawione płetw lub łusek?',
    a: [
      'Największym przysmakiem królów',
      'Obrzydliwością (hebr. szekec)',
      'Darem ofiarnym dla lewitów',
      'Pożywieniem na czas postu',
    ],
    c: 1,
    note: 'Kpł 11:10–12 powtarza trzykrotnie, że będą obrzydliwością i nie wolno jeść ich mięsa.',
  },
  {
    q: '8. Jaka wspólna cecha charakteryzuje większość ptaków zakazanych w Kpł 11:13–19 (orzeł, sęp, kruk, sowa, ścierwnik)?',
    a: [
      'Są to ptaki drapieżne, padlinożerne lub nocne żywiące się krwią i mięsem innych stworzeń',
      'Wszystkie są ptakami domowymi znoszącymi jaja',
      'Nie potrafią latać nad ziemią',
      'Śpiewają wyłącznie o poranku',
    ],
    c: 0,
    note: 'Lista ptaków nieczystych z Kpł 11:13–19 obejmuje drapieżniki i padlinożerców (oraz nietoperza).',
  },
  {
    q: '9. Który skrzydlaty gatunek owadów był wyjątkiem dozwolonym do jedzenia w Kpł 11:21–22?',
    a: [
      'Mucha i komar według ich rodzaju',
      'Owady mające z tyłu przedłużone odnóża do skakania: szarańcza, szarańcza pustynna, skoczek i konik polny',
      'Pszczoła, osa i szerszeń',
      'Wszystkie chrząszcze pełzające',
    ],
    c: 1,
    note: 'Kpł 11:21–22 zezwala na jedzenie czterech rodzajów skaczących prostoskrzydłych (szarańcza itp.).',
  },
  {
    q: '10. Jak długo był nieczysty człowiek, który dotknął padliny zwierząt nieczystych według Kpł 11:24–28?',
    a: [
      'Przez cały rok bez powrotu do obozu',
      'Aż do wieczora (a noszący ją miał dodatkowo uprać swoje szaty)',
      'Tylko przez pięć minut',
      'Przez siedemdziesiąt dni',
    ],
    c: 1,
    note: 'Kpł 11:24–25, 27–28 przewiduje nieczystość aż do wieczora oraz wypranie szat w razie noszenia padliny.',
  },
  {
    q: '11. Co należało zrobić z drewnianym naczyniem, szatą, skórą lub workiem, na który upadło coś zdechłego (Kpł 11:32)?',
    a: [
      'Spalić wszystko na środku obozu',
      'Włożyć do wody i uznać za nieczyste aż do wieczora; potem będzie czyste',
      'Oddać sąsiednim narodom',
      'Zakopać w piasku na czterdzieści lat',
    ],
    c: 1,
    note: 'Kpł 11:32 rozróżnia przedmioty z drewna, skóry i tkanin (do obmycia w wodzie) od gliny.',
  },
  {
    q: '12. Co nakazano uczynić z glinianym naczyniem, do którego wpadła padlina drobnego zwierzęcia (Kpł 11:33)?',
    a: [
      'Otrzeć suchym płótnem i używać dalej',
      'Uznać je wraz z zawartością za nieczyste, a naczynie rozbić',
      'Wystawić na słońce na dwie godziny',
      'Pomalować czerwoną farbą',
    ],
    c: 1,
    note: 'Kpł 11:33: nieszkliwiona porowata glina wchłaniała skażenie, więc naczynie należało rozbić.',
  },
  {
    q: '13. Co według Kpł 11:36 pozostawało czyste mimo kontaktu z padliną, choć sam przedmiot, który jej dotknął, był nieczysty?',
    a: [
      'Źródło i studnie, zbiorniki wody',
      'Wszystkie gliniane dzbany',
      'Piece i paleniska domowe',
      'Ziarno zalane wodą',
    ],
    c: 0,
    note: 'Kpł 11:36 chroni naturalne zasoby wody: „Lecz źródło i studnie, zbiorniki wody, będą czyste”.',
  },
  {
    q: '14. Jaka różnica zachodziła w Kpł 11:37–38 między ziarnem suchym do siewu a ziarnem zmoczonym wodą?',
    a: [
      'Żadna — oba należało spalić',
      'Suche ziarno do siewu pozostawało czyste, a ziarno zmoczone wodą stawało się nieczyste',
      'Ziarno zmoczone było czyste, a suche nieczyste',
      'Oba oddawano wyłącznie bydłu',
    ],
    c: 1,
    note: 'Kpł 11:37–38: wilgoć ułatwia przenikanie skażenia, natomiast suche ziarno siewne pozostaje czyste.',
  },
  {
    q: '15. Jakie wezwanie stanowi teologiczny szczyt rozdziału w Kpł 11:44–45?',
    a: [
      '„Bądźcie najbogatszym narodem ziemi”',
      '„Uświęcajcie się więc i bądźcie świętymi, bo ja jestem święty”',
      '„Zbudujcie wysokie mury z cegły”',
      '„Zapomnijcie o wyjściu z Egiptu”',
    ],
    c: 1,
    note: 'Kpł 11:44–45 dwukrotnie wzywa do świętości zakorzenionej w charakterze samego PANA.',
  },
  {
    q: '16. Do jakiego wielkiego czynu zbawczego Bóg odwołuje się w Kpł 11:45 jako do fundamentu świętości?',
    a: [
      'Do wyprowadzenia Izraela z ziemi Egiptu, aby być ich Bogiem',
      'Do zdobycia Babilonu',
      'Do zbudowania wieży Babel',
      'Do zawarcia pokoju z Filistynami',
    ],
    c: 0,
    note: 'Kpł 11:45: „Gdyż ja jestem PAN, który was wyprowadził z ziemi Egiptu, aby być waszym Bogiem”.',
  },
  {
    q: '17. Jakie trzy słowa opisują cel całego rozdziału w podsumowaniu Kpł 11:47?',
    a: [
      '„Dla rozróżnienia między nieczystym a czystym”',
      '„Dla zdobycia przewagi wojennej”',
      '„Dla powiększenia podatków królewskich”',
      '„Dla zamykania domów przed gośćmi”',
    ],
    c: 0,
    note: 'Kpł 11:47 podsumowuje: „Dla rozróżnienia między nieczystym a czystym, między zwierzętami, które można jeść, a których jeść nie wolno”.',
  },
  {
    q: '18. Czego uczy Pan Jezus w Ewangelii Marka 7:18–19 w odniesieniu do pokarmów?',
    a: [
      'Że jedzenie brudnymi rękami potępia duszę na wieki',
      'Że to, co z zewnątrz wchodzi do ust, nie kala człowieka, lecz to, co wychodzi z jego serca — ogłaszając wszystkie pokarmy czystymi',
      'Że serce ludzkie jest z natury bezgrzeszne',
      'Że nie trzeba troszczyć się o czystość życia',
    ],
    c: 1,
    note: 'Mk 7:18–19 wskazuje na serce jako źródło prawdziwego skalania i ogłasza wszystkie pokarmy czystymi.',
  },
  {
    q: '19. Jakie słowa usłyszał apostoł Piotr w widzeniu przed spotkaniem z Korneliuszem (Dz 10:15)?',
    a: [
      '„Nie wchodź nigdy do domu poganina”',
      '„Tego, co Bóg oczyścił, ty nie uważaj za nieczyste”',
      '„Wróć natychmiast na pustynię Synaj”',
      '„Złóż całopalenie z wielbłąda”',
    ],
    c: 1,
    note: 'Dz 10:15 objawia, że Bóg w Chrystusie zniósł mur podziału i otworzył zbawienie dla wszystkich narodów.',
  },
  {
    q: '20. Który list Nowego Testamentu wprost cytuje nakaz „Bądźcie świętymi, bo ja jestem święty” z Kpł 11:44–45?',
    a: [
      'Pierwszy List Piotra 1:15–16',
      'List do Filemona 1:1',
      'Trzeci List Jana 1:14',
      'Księga Rodzaju 50:26',
    ],
    c: 0,
    note: '1 P 1:15–16 bezpośrednio przywołuje Kpł 11:44–45 jako wezwanie dla całego życia chrześcijanina.',
  },
];

// ── PEŁNA LEKCJA TEKSTOWA (DOCX + ARCHIWUM TXT — 12 OBOWIĄZKOWYCH SEKCJI, 45 PKT EGZEGEZY) ──
const lessonDocxText = `Z BIBLIĄ ZA PAN BRAT — DZIEŃ ${DAY_NUM} (${DATE_FORMATTED})
${BOOK}: ${READING} — ${TITLE}
Werset pamięciowy: ${MEMORY_VERSE}

ZANIM OTWORZYSZ BIBLIĘ — PODRÓŻ PRZEZ 66 KSIĄG PISMA ŚWIĘTEGO
Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie 66 ksiąg Pisma Świętego — rozdział po rozdziale, dzień po dniu. Dziś jest Dzień ${DAY_NUM} (${DATE_FORMATTED}): otwieramy jedenasty rozdział Księgi Kapłańskiej (Kpł 11:1–47). Po ustanowieniu służby ołtarza (Kpł 1–7) oraz poświęceniu i przestrodze dla kapłanów (Kpł 8–10) PAN zwraca się teraz do całego zgromadzenia Izraela. Słowo o rozróżnianiu między czystym a nieczystym przenosi obecność Bożą z Namiotu Zgromadzenia wprost na rodzinny stół, do kuchni, naczyń i studni! Przeczytaj uważnie wszystkie czterdzieści siedem wersetów w przekładzie UBG, wypatrując dwóch osi: mądrości ochrony życia przed śmiercią i skażeniem (w. 1–43) oraz wspaniałego szczytu łaski z wersetów 44–45: „Bądźcie więc świętymi, bo ja jestem święty”.

TEKST PISMA ŚWIĘTEGO — ${READING} (UBG-2025)
${lev11.verses.map((v) => `${v.number} ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (KPŁ 11:1–47)
• H2889 — טָהוֹר (tahor): czysty rytualnie, moralnie oraz zdatny do uczestnictwa w kulcie i wspólnocie (Kpł 11:36, 37, 47).
• H2931 — טָמֵא (tame): nieczysty, skażony przez kontakt ze śmiercią lub zakazanym stworzeniem (Kpł 11:4–8, 24–47).
• H8263 — שֶׁקֶץ (szekec): obrzydliwość, stworzenie wyłączone ze stołu ludu przymierza (Kpł 11:10–13, 20, 41–42).
• H6918 — קָדוֹשׁ (kadosz): święty, oddzielony i odbijający czysty charakter Boga Izraela (Kpł 11:44–45).
• H6942 — קָדַשׁ (kadasz): uświęcać się, poświęcać Bogu całą codzienność (Kpł 11:44).
• H0914 — בָּדַל (badal): rozróżniać, wyznaczać wyraźną granicę między czystym a nieczystym (Kpł 11:47).
• H6536 — פָּרַס (paras): rozdzielać kopyto, symbol stabilnego i pewnego kroku w codziennym życiu (Kpł 11:3–7, 26).
• H1625 — גֵּרָה (gera): pokarm przeżuwany, klasyczny obraz wielokrotnego rozważania Bożego Słowa (Kpł 11:3–7, 26).
• H5579 — סְנַפִּיר (senappir): płetwa dająca kierunek i sterowność przeciw prądowi wód (Kpł 11:9–12).
• H7193 — קַשְׂקֶשֶׂת (kaskeset): łuska stanowiąca naturalną tarczę ochronną stworzeń wodnych (Kpł 11:9–12).

ANALIZA EGZEGETYCZNA & FORMACJA TEOLOGICZNA (5 CZĘŚCI, 45 PUNKTÓW)

CZĘŚĆ I. ŚWIĘTOŚĆ PRZY CODZIENNYM STOLE I ZWIERZĘTA LĄDOWE (KPŁ 11:1–8)
1. Kpł 11:1: „Potem PAN przemówił do Mojżesza i Aarona” — Bóg włącza Aarona po jego stracie z Kpł 10 i kieruje prawo do całego narodu przez obu przywódców.
2. Kpł 11:2: „Powiedzcie synom Izraela: Oto są zwierzęta, które będziecie mogli jeść” — Bóg zaczyna od pozwolenia i obfitego zaopatrzenia, a nie od samych zakazów (por. Rdz 9:3).
3. Kpł 11:3: „Wszystkie zwierzęta, które mają rozdzielone kopyta i racice oraz przeżuwają – je możecie jeść” — podwójne kryterium (paras, H6536 oraz gera, H1625) łatwo rozpoznawalne nawet przez proste rodziny bez laboratoriów.
4. Kpł 11:3: Dawni komentatorzy widzieli tu piękny symbol duchowy: przeżuwanie to cierpliwe rozważanie Słowa Bożego (Ps 1:2), a rozdzielone racice to pewny, prosty krok w codziennym postępowaniu!
5. Kpł 11:4–6: Wielbłąd, królik i zając „choć przeżuwają, nie mają rozdzielonego kopyta” — sama znajomość pojęć religijnych bez spójnych czynów nie wystarcza przed Bogiem.
6. Kpł 11:7: Świnia „choć ma rozdzielone kopyto i racice, ale nie przeżuwa” — zewnętrzna aktywność bez karmienia serca Słowem Bożym również nie buduje pełnej dojrzałości.
7. Kpł 11:7–8: Wykluczenie wieprzowiny i padliny w klimacie Bliskiego Wschodu chroniło przed pasożytami (np. włośnicą) oraz odróżniało stół Izraela od pogańskich uczt ofiarnych w Egipcie i Kanaanie.
8. Kpł 11:8: „Nie będziecie jeść ich mięsa ani dotykać ich padliny” — nieczystość wiąże się z bezpośrednim zetknięciem ze śmiercią, która weszła na świat przez grzech (Rdz 3).
9. Kpł 11:1–8: Każdy zwykły posiłek przypominał Izraelicie o przymierzu z Bogiem, ucząc samokontroli, wdzięczności i uważności nawet przy jedzeniu i piciu (1 Kor 10:31).

CZĘŚĆ II. STWORZENIA WODNE, PTACTWO I OWADY — ŁAD STWORZENIA (KPŁ 11:9–23)
10. Kpł 11:9: „To będziecie jeść spośród wszystkiego, co żyje w wodach: wszystko, co... ma płetwy i łuski” — jasne, praktyczne kryterium (senappir, H5579 oraz kaskeset, H7193).
11. Kpł 11:10–12: „Wszystko zaś, co nie ma płetw ani łusek... będzie dla was obrzydliwością (szekec, H8263)” — stworzenia żyjące w mule na dnie (węgorze, skorupiaki, mięczaki) często kumulowały toksyny i pasożyty w wodach pozbawionych chłodzenia.
12. Kpł 11:9–12: W symbolicznym czytaniu płetwy to zdolność płynięcia pod prąd świata, a łuski to zbroja chroniąca przed skażeniem otoczenia (Ef 6:11–13).
13. Kpł 11:13–19: Lista ptaków nieczystych obejmuje około dwudziestu gatunków drapieżnych, padlinożernych i nocnych (orzeł, orłosęp, rybołów, sęp, kania, kruk, struś, sowa, ścierwnik, nietoperz).
14. Kpł 11:13–19: Te ptaki żywią się mięsem z krwią i rozkładającą się padliną — a krew jest symbolem życia zastrzeżonym wyłącznie dla Boga na ołtarzu przebłagania (Kpł 17:11).
15. Kpł 11:13–19: Zarazem w ekosystemie przyrody ptaki padlinożerne pełnią ważną funkcję „służby sanitarnej” oczyszczającej ziemię, lecz nie stanowią pokarmu człowieka!
16. Kpł 11:20–21: „Wszelkie skrzydlate owady chodzące na czterech odnóżach będą dla was obrzydliwością”, z wyjątkiem owadów posiadających z tyłu przedłużone odnóża do skakania.
17. Kpł 11:22: „szarańcza... szarańcza pustynna... skoczek i konik polny” — to dokładnie ten prosty, skromny pokarm pustyni, którym później żywił się Jan Chrzciciel (Mt 3:4).
18. Kpł 11:23: Zasada czystości uczyła Izraela, że nie wszystko, co lata lub pełza w naturze, ma trafić do domu jako pokarm — granica kształtuje wolność od żądzy i chaosu.

CZĘŚĆ III. OCHRONA DOMU, NACZYŃ, WODY I ZIARNA PRZED ŚMIERCIĄ (KPŁ 11:24–40)
19. Kpł 11:24–25: „Każdy, kto dotknie ich padliny, będzie nieczysty aż do wieczora; a ktokolwiek będzie nosił ich padlinę, upierze swoje szaty” — Bóg nie potępia człowieka na stałe, lecz daje łaskawą i prostą drogę oczyszczenia.
20. Kpł 11:26–28: Nieczystość rytualna trwała do zachodu słońca i wymagała prania odzieży — doskonały mechanizm przerywania łańcucha zakażeń bakteryjnych w obozie!
21. Kpł 11:29–31: „spośród zwierząt, które pełzają po ziemi: łasica, mysz, żółw... jeż, jaszczurka, tchórz, ślimak i kret” — drobne stworzenia łatwo wpadające do domowych naczyń w namiotach.
22. Kpł 11:32: Przedmioty z drewna, szaty, skóry i worki, na które upadła padlina, należało obmyć w wodzie i odczekać do wieczora — bez bezsensownego niszczenia mienia, które dało się uratować.
23. Kpł 11:33: „Wszelkie zaś gliniane naczynie, do którego wpadnie którekolwiek z nich... będzie nieczyste, a naczynie rozbijecie” — nieszkliwiona glina miała mikropory wchłaniające jad rozkładu i nie dała się zdezynfekować wodą!
24. Kpł 11:34–35: Pokarm, woda z takiego naczynia oraz skażony piec lub palenisko podlegały usunięciu — zdrowie rodziny i czystość kuchni miały wyższą wartość niż cena glinianego garnka.
25. Kpł 11:36: „Lecz źródło i studnie, zbiorniki wody, będą czyste” — Bóg okazuje niezwykłą mądrość praktyczną i miłosierdzie, nie odcinając pustynnego obozu od życiodajnych źródeł wody!
26. Kpł 11:37–38: Suche ziarno do siewu pozostaje czyste, ale ziarno zmoczone wodą staje się nieczyste — wilgoć przenosi skażenie i pleśń, podczas gdy suche ziarno zachowuje życie do zasiewu.
27. Kpł 11:39–40: Nawet śmierć czystego zwierzęcia z przyczyn naturalnych wymagała ostrożności i obmycia szat — cały system przypominał, że śmierć jest intruzem obcym Bożemu życiu.

CZĘŚĆ IV. „BĄDŹCIE ŚWIĘTYMI, BO JA JESTEM ŚWIĘTY” — FUNDAMENT ŁASKI (KPŁ 11:41–47)
28. Kpł 11:41–43: „Nie plugawcie siebie samych... i nie zanieczyszczajcie się nimi” — Bóg dba o ludzką godność i uczy szacunku wobec ciała stworzonego na Jego obraz.
29. Kpł 11:44: „Gdyż ja jestem PAN, wasz Bóg. Uświęcajcie się więc i bądźcie świętymi, bo ja jestem święty” — świętość nie jest wymyślną ascezą, lecz odzwierciedleniem charakteru samego Boga!
30. Kpł 11:45: „Gdyż ja jestem PAN, który was wyprowadził z ziemi Egiptu, aby być waszym Bogiem” — kluczowa kolejność Ewangelii w Starym Testamencie: najpierw wybawienie z niewoli, potem świętość życia!
31. Kpł 11:45: Izrael nie stawał się święty, aby zasłużyć na wyjście z Egiptu; został wykupiony z łaski, aby teraz żyć jako lud należący do Świętego Boga (por. Wj 19:4–6).
32. Kpł 11:44–45: Powtórzenie słowa kadosz (H6918) aż trzy razy w dwóch wersetach wyznacza bijące serce całej Księgi Kapłańskiej.
33. Kpł 11:46–47: „To jest prawo... Dla rozróżnienia (badal, H0914) między nieczystym a czystym” — dojrzała wiara nie boi się jasnych granic i nazwania rzeczy po imieniu.
34. Kpł 11:47: Zwróć uwagę na kolejność: kapłan w Kpł 10:10 uczy lud rozróżniania, a w Kpł 11:47 cały lud ma osobiście stosować to rozróżnianie w codziennych decyzjach!
35. Kpł 11:1–47: Warto też pamiętać, że „nieczystość” w Kpł 11 nie była złem moralnym równym grzechowi (np. dotknięcie padliny przy pochówku czy sprzątaniu czyniło tylko rytualnie nieczystym do wieczora), lecz widzialną szkołą życia w bliskości Świętego.
36. Kpł 11:44–47: W Bożym królestwie nawet kuchnia, stół i porządek domu mogą stać się miejscem uwielbienia, jeśli człowiek pamięta, do Kogo należy!

CZĘŚĆ V. CHRYSTOCENTRYZM I NOWE PRZYMIERZE (KPŁ 11 → NOWY TESTAMENT)
37. Mk 7:14–19: Pan Jezus wyjaśnia tłumowi i uczniom istotę czystości: nic, co z zewnątrz wchodzi do człowieka, nie może go skalać, lecz złe myśli, pycha i grzech wychodzące z serca — „I w ten sposób uznał wszystkie pokarmy za czyste”.
38. Mk 7:20–23: Chrystus pogłębia naukę Kpł 11: Bóg nie pragnie jedynie sterylnej kuchni przy zgorzkniałym sercu, lecz serca odrodzonego i czystego od wewnątrz!
39. Dz 10:9–16, 28: W widzeniu płótna z różnymi zwierzętami Bóg objawia Piotrowi: „Tego, co Bóg oczyścił, nie uważaj za nieczyste” — rytualna bariera pokarmów ustaje, bo Ewangelia otwiera się na wszystkie narody świata!
40. Dz 15:8–11; Kol 2:16–17: Apostołowie potwierdzają, że przepisy pokarmowe były pedagogicznym cieniem, a ciałem i rzeczywistością jest sam Chrystus.
41. Rz 14:17: Apostoł Paweł podsumowuje wolność Nowego Przymierza: „Bo królestwo Boże to nie pokarm i napój, ale sprawiedliwość, pokój i radość w Duchu Świętym”.
42. Tt 1:15; 1 Tm 4:4–5: „Wszystko, co Bóg stworzył, jest dobre i nie należy niczego odrzucać, jeśli przyjmuje się z dziękczynieniem; jest bowiem uświęcane przez Słowo Boże i modlitwę”.
43. Hbr 9:13–14: Skoro zewnętrzne obmycia z Prawa przywracały czystość ciała, o ileż bardziej krew Chrystusa oczyszcza nasze sumienie z martwych uczynków do służby żywemu Bogu!
44. 1 P 1:15–16: Duch Święty bezpośrednio cytuje Kpł 11:44–45 w Nowym Testamencie: „jak ten, który was powołał, jest święty, tak i wy bądźcie świętymi we wszelkim swoim postępowaniu”!
45. 2 Kor 6:17–7:1: W tę grudniową niedzielę przyjmijmy wezwanie Apostoła: oczyszczajmy siebie od wszelkiego skażenia ciała i ducha, dopełniając uświęcenia w bojaźni Bożej dzięki obietnicom Chrystusa!

JEZUS W CENTRUM — 6 WGLĄDÓW CHRYSTOCENTRYCZNYCH
1. Jezus Chrystus — Ten, Który Oczyszcza Źródło Serca (Kpł 11:44; Mk 7:18–19): Zamiast poprzestać na zewnętrznej selekcji pokarmów, Zbawiciel sięga do ludzkiego serca i leczy prawdziwe źródło nieczystości.
2. Jezus Chrystus — Nasz Wykupiciel z Prawdziwego Egiptu Grzechu (Kpł 11:45; Kol 1:13–14): Tak jak Bóg wyprowadził Izraela z Egiptu, aby dać mu świętość, tak Jezus wykupił nas własną krwią z niewoli grzechu, byśmy żyli jako Jego święty lud!
3. Jezus Chrystus — Ten, Który Otwiera Królestwo Wszystkim Narodom (Kpł 11:47; Dz 10:15, 34–35): Przez krzyż obalił mur podziału między Żydami a poganami, aby każdego człowieka przyjąć do Bożej rodziny przez wiarę.
4. Jezus Chrystus — Doskonała Czystość w Kontrakcie ze Śmiercią (Kpł 11:24–31; Łk 7:14; Mt 8:3): W Prawie dotknięcie śmierci czyniło człowieka nieczystym; gdy Jezus dotykał chorych lub zmarłych, Jego święte życie zwyciężało chorobę i śmierć!
5. Jezus Chrystus — Zródło Żywej Wody i Czystego Sumienia (Kpł 11:36; J 4:14; Hbr 9:14): Tak jak źródło pozostawało czyste, tak Duch Chrystusa w wierzącym staje się źródłem nieprzerwanej świeżości i oczyszczenia sumienia.
6. Jezus Chrystus — Nasz Wzór Świętości w Całym Postępowaniu (Kpł 11:44–45; 1 P 1:15–16): W Nim wezwanie „Bądźcie świętymi, bo ja jestem święty” przestaje być ciężarem Prawa, a staje się owocem nowej natury i wdzięczności!

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 11:3 → Ps 1:1–3 (Przeżuwanie i rozdzielone racice): Jak codzienne rozważanie Słowa Bożego kształtuje pewny krok człowieka sprawiedliwego?
• Kpł 11:8 → 2 Kor 6:17–7:1 (Nie dotykać nieczystości): Jakie granice duchowej higieny chronią dziś serce ucznia Chrystusa?
• Kpł 11:9–12 → Ef 6:11–14 (Płetwy i łuski): Dlaczego chrześcijanin potrzebuje zarówno kierunku pod prąd świata, jak i zbroi Bożej?
• Kpł 11:22 → Mt 3:4 (Szarańcza jako pokarm ubogich): Jak skromność życia Jana Chrzciciela wyrażała wierność Prawu?
• Kpł 11:32–33 → 2 Tm 2:20–21 (Naczynia czyste i skażone): Co oznacza dziś być „naczyniem do użytku zaszczytnego, poświęconym”?
• Kpł 11:36 → J 7:37–39 (Czyste źródło wody): Dlaczego źródło wody żywej nie ulega zepsuciu, gdy płynie z łaski Boga?
• Kpł 11:37–38 → 1 P 1:23 (Ziarno siewne): Jak czyste i niezniszczalne nasienie Słowa Bożego wydaje owoc nowego życia?
• Kpł 11:44–45 → Wj 19:4–6 (Wykupieni na własność PANA): Dlaczego świętość zawsze wynika z wcześniejszego wybawienia z łaski?
• Kpł 11:44–45 → 1 P 1:15–16 (Święci we wszelkim postępowaniu): W jaki sposób Nowy Testament zachowuje serce Kpł 11 dla każdego wierzącego?
• Kpł 11:47 → Hbr 5:14 (Rozróżnianie dobra i zła): Jak ćwiczone zmysły duchowe pomagają odróżniać prawdę od fałszu?
• Kpł 11:1–23 → Mk 7:18–19; Dz 10:15 (Oczyszczenie wszystkich pokarmów): Dlaczego Jezus przeniósł punkt ciężkości z talerza na serce?
• Kpł 11:1–47 → Rz 14:17; 1 Tm 4:4–5 (Królestwo Boże i wdzięczność): Jak łączyć ewangeliczną wolność z bojaźnią Bożą i dziękczynieniem?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Dla Boga nie ma w moim życiu „strefy neutralnej”: świętość obejmuje nie tylko modlitwę, ale także stół, pracę, odpoczynek i dom (Kpł 11:44–45).
• 2. Moja świętość nie jest zapłatą za zbawienie, lecz radosną odpowiedzią na to, że Pan wyprowadził mnie z niewoli grzechu (Kpł 11:45).
• 3. Przeżuwam Słowo Boże w sercu i stawiam konsekwentne kroki posłuszeństwa w codziennych decyzjach (Kpł 11:3; Ps 1:2).
• 4. Dbam o mądrą higienę ciała i umysłu, usuwając ze swojego domu wszystko, co zatruwa zdrowie i sumienie (Kpł 11:33–35).
• 5. Strzegę czystości swojego serca, bo Jezus pokazał, że prawdziwe skalanie rodzi się z myśli, słów i intencji wnętrza (Mk 7:18–23).
• 6. Nie patrzę z pogardą na żadnego człowieka — w Chrystusie Ewangelia otwiera drzwi ludziom ze wszystkich narodów (Dz 10:15, 34).
• 7. W duchowej wolności przyjmuję dary Boże z wdzięcznością, modlitwą i umiarem, nie czyniąc z wolności okazji do grzechu (1 Tm 4:4–5; Rz 14:17).
• 8. W tę grudniową niedzielę zapraszam Ducha Świętego, aby uczył mnie wyraźnie rozróżniać między tym, co buduje wiarę, a tym, co ją osłabia (Kpł 11:47; 1 P 1:15–16)!

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Czy Twoja wiara kończy się po niedzielnym nabożeństwie, czy też kształtuje Twoje zwykłe wybory przy stole, w rozmowach i pracy (Kpł 11:44)?
2. Czy pamiętasz, że Bóg wzywa Cię do świętości jako Ten, który najpierw wyprowadził Cię z niewoli swojej łaski (Kpł 11:45)?
3. Czym w tym tygodniu najczęściej „karmiłeś” swój umysł — Słowem Bożym czy treściami przynoszącymi niepokój, gniew lub nieczystość (Mk 7:21–23)?
4. Czy są w Twoim domu lub telefonie „naczynia” pełne złych nawyków, z których warto dziś zrezygnować dla czystości serca (Kpł 11:33)?
5. Czy w relacjach z innymi ludźmi kierujesz się uprzedzeniami, czy sercem Chrystusa z Dz 10:15?
6. Jak łączysz w codzienności dwie cechy z Kpł 11:3 — uważne rozważanie Biblii oraz konsekwentne kroki w czynach?
7. Czy dziękujesz Bogu z radością przed codziennym posiłkiem, uświęcając Go Słowem Bożym i modlitwą (1 Tm 4:4–5)?
8. W jakiej jednej praktycznej decyzji tej niedzieli możesz pokazać w rodzinie, że należysz do Świętego Boga (1 P 1:15–16)?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 11:1–47)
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
Jedenasty rozdział Księgi Kapłańskiej uczy nas, że Bóg jest blisko nawet naszych najzwyklejszych codziennych spraw. Gdy Chrystus wykupił nas z niewoli grzechu, nie zostawił nas bez kierunku — zaprosił nas do życia w czystości serca, mądrym rozróżnianiu i radosnej świętości na co dzień!

Podejmij dziś osobistą decyzję w tę grudniową niedzielę: zaproś Pana Jezusa do swojego serca, stołu i domu, aby całe Twoje postępowanie odbijało Jego świętość i łaskę!

MOJA DECYZJA:
„Panie Jezu Chryste! Dziękuję Ci, że wyrwałeś mnie z niewoli grzechu i oczyściłeś moje serce swoją krwią, abym należał do Boga żywego. W tę niedzielę odrzucam podział na chwile pobożne i zwykłą codzienność. Postanawiam strzec czystości swoich myśli, słów, mediów i relacji, mądrze rozróżniać między dobrem a złem oraz żyć na co dzień tak, jak podoba się Tobie — bo Ty jesteś święty!”

MODLITWA NA 20 GRUDNIA 2026 R.
Święty Boże, nasz Ojcze i Odkupicielu! Dziękujemy Ci za jedenasty rozdział Księgi Kapłańskiej, który przypomina nam, że Twoja troska obejmuje całego człowieka — od głębi serca po codzienny stół i porządek domu.
Przepraszamy Cię za wszystkie chwile, gdy karmiliśmy nasze umysły i oczy tym, co osłabia wiarę, albo gdy oddzielaliśmy niedzielną modlitwę od zwykłego tygodnia.
Panie Jezu Chryste, oczyść nasze serca przez moc Twojej krwi i napełnij nas Duchem Świętym, abyśmy umieli mądrze rozróżniać to, co czyste, od tego, co niszczy duszę, i szli przez ten tydzień w pokoju oraz świętości. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj cały rozdział Kpł 11:1–47 w przekładzie UBG i zapamiętaj werset Kpł 11:45 („Bądźcie więc świętymi, bo ja jestem święty”).
[ ] 2. Przeczytaj Mk 7:14–23, Dz 10:9–16, Rz 14:17, Hbr 9:13–14 oraz 1 P 1:13–19, aby zobaczyć wypełnienie Kpł 11 w Jezusie Chrystusie.
[ ] 3. Zrób dziś spokojny przegląd swojej „duchowej diety” (media, rozmowy, lektury) i usuń jedną rzecz, która wprowadza niepokój lub duchową nieczystość.
[ ] 4. Podziękuj Bogu wspólnie z rodziną przed niedzielnym posiłkiem, pamiętając o słowach 1 Tm 4:4–5 o uświęceniu przez Słowo Boże i modlitwę.
[ ] 5. Zapisz w swoim dzienniku jedno praktyczne postanowienie, jak wniesiesz świętość i pokój Boga w nadchodzący tydzień pracy lub nauki.
[ ] 6. Podziel się z jedną bliską osobą wersetem Kpł 11:45 lub 1 P 1:15–16, zachęcając ją do odkrywania obecności Boga w zwykłych chwilach dnia.
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 11 i oznacz Dzień 81 jako ukończony w Akademii Biblijnej.

JUTRO — 21 GRUDNIA 2026 R.
DZIEŃ 82 — OCZYSZCZENIE PO NARODZINACH ŻYCIA I OFIARA WDZIĘCZNOŚCI UBOGICH (KPŁ 12:1–8)
Jutro w dwunastym rozdziale Księgi Kapłańskiej zobaczymy czułą troskę Boga o matkę, nowo narodzone dziecko oraz rodziny o skromnych środkach: przepis o ofierze dwóch synogarlic zamiast baranka (Kpł 12:8), który ponad tysiąc lat później wypełnili Maria i Józef po narodzinach Pana Jezusa w świątyni (Łk 2:22–24)!
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 81 (12 sekcji, 45 pkt)...');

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

// ── GRAFIKA DNIA 81 (istniejąca unikalna grafika w images/academy/daily/) ──
const repoImgPath = path.join(REPO, IMG_REL_PATH);
if (!fs.existsSync(repoImgPath)) {
  throw new Error(`Brak obrazu dziennego Dnia 81 w repo: ${repoImgPath}`);
}
const imgBuf = fs.readFileSync(repoImgPath);
console.log(`✅ Zweryfikowano grafikę Dnia 81: ${repoImgPath} (${imgBuf.length} B, md5=${crypto.createHash('md5').update(imgBuf).digest('hex')})`);

// ── BUDOWANIE STRONY HTML LEKCJI DNIA 81 (NA BAZIE WZORCA DZIEN-80) ──
console.log('🌐 Generuję plik HTML lekcji Dnia 81 (4 ścieżki Clean URLs + kolejka-publikacji)...');
let html = fs.readFileSync(path.join(REPO, 'akademia/kurscodzienny/dzien-80.html'), 'utf8');

html = html.replace(/<title>Dzień 80: [^<]+<\/title>/, `<title>Dzień ${DAY_NUM}: ${TITLE} (${READING}) | Z Biblią za Pan Brat | LUMINA Bible Academy</title>`);
html = html.replace(/<meta name="description" content="[^"]+"[^>]*>/, `<meta name="description" content="Dzień ${DAY_NUM} Kursu Codziennego Pisma Świętego „Z Biblią za Pan Brat”. ${BOOK} ${READING}: ${SUBTITLE}" />`);
html = html.replace(/<link rel="canonical" href="[^"]*"[^>]*>/, `<link rel="canonical" href="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:url" content="[^"]*"[^>]*>/, `<meta property="og:url" content="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:description" content="[^"]*"[^>]*>/, `<meta property="og:description" content="${SUBTITLE}" />`);
html = html.replace(/kc_day_80_obcy_ogien_i_swietosc_sluzby\.jpg(\?v=\d+)?/g, `${IMG_FILENAME}?v=20261220`);
html = html.replace(/kurscodzienny%2Fdzien-80/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(/share=dzien-80/g, `share=dzien-${DAY_NUM}`);
html = html.replace(/Dzie%C5%84%2080%3A/g, `Dzie%C5%84%20${DAY_NUM}%3A`);
html = html.replace(/<span class="text-amber-400 font-semibold">Dzień 80<\/span>/, `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`);

const navBlockRegex = /<a href="\/akademia\/kurscodzienny\/dzien-79"[\s\S]*?<\/span>\s*<\/span>\s*<\/div>/;
if (!navBlockRegex.test(html)) throw new Error('Brak bloku nawigacji w dzien-80.html');
html = html.replace(
  navBlockRegex,
  `<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień ${PREV_DAY}</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień ${NEXT_DAY} (Poniedziałek) →</span>
        </span>
      </div>`
);

html = html.replace(/<span>Dzień 80 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/19 GRUDNIA 2026 • SOBOTA/g, DATE_SHORT_UPPER);
html = html.replace(/<h1 class="[^"]+">[\s\S]*?<\/h1>/, `<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`);
html = html.replace(/<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/, `<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`);
html = html.replace(/alt="Dzień 80:[^"]*"/, `alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`);
html = html.replace(/<span>Ilustracja biblijna Christian Culture Academy \(2026\) —[^<]*<\/span>/, `<span>${IMG_CAPTION}</span>`);
html = html.replace(/Czytanie: Kpł 10:1–20/g, `Czytanie: ${READING}`);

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
html = html.replace(/<!-- LESSON BODY CONTENT[^>]*-->/, `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 20.12.2026) -->`);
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
            Dziś jest <strong class="text-white">Dzień ${DAY_NUM}</strong>: jedenasty rozdział Księgi Kapłańskiej, <strong class="text-brand-gold">${READING}</strong>. Po ustanowieniu służby ołtarza oraz wezwaniu kapłanów do rozróżniania w rozdziale dziesiątym Bóg wchodzi w zwykłą codzienność każdego izraelskiego domu, ucząc troski o czyste pokarmy, zdrowie, wodę i życie w Jego świętości!
          </p>
          <p>
            Zanim przejdziesz do egzegezy, przeczytaj powoli czterdzieści siedem wersetów w przekładzie UBG. Zwróć uwagę na kryteria dla stworzeń ziemi, wód i powietrza (w. 1–23), mądrą ochronę domu i źródeł wody przed skażeniem (w. 24–40) oraz podwójne wezwanie z wersetów 44–45: „Bądźcie więc świętymi, bo ja jestem święty”!
          </p>
          <a href="/mojabiblia?book=LEV&chapter=11" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`
);

html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Kpł 10:1–20/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=LEV&chapter=10/g, `/mojabiblia?book=LEV&chapter=11`);
html = html.replace(/\/mojabiblia\?book=LEV&amp;chapter=10/g, `/mojabiblia?book=LEV&amp;chapter=11`);
html = html.replace(
  /<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/,
  `<div class="kc-prose-reading">\n${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n\n      <!-- KLUCZE JĘZYKOWE`
);

html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Kpł 10:1–20\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(
  /Poniższe terminy hebrajskie tworzą osnowę teologiczną 10\. rozdziału Księgi Kapłańskiej[\s\S]*?<\/p>/,
  `Poniższe terminy hebrajskie tworzą osnowę teologiczną 11. rozdziału Księgi Kapłańskiej (czysty tahor, nieczysty tame, obrzydliwość szekec, święty kadosz, uświęcać się kadasz, rozróżniać badal, rozdzielać kopyto paras, przeżuwać gera, płetwa senappir oraz łuska kaskeset):</p>`
);
html = html.replace(
  /<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/,
  `<div class="flex flex-wrap gap-2">
          <span class="strong-chip"><span class="strong-id">H2889</span> <span class="strong-orig">טָהוֹר (tahor)</span> — czysty rytualnie i zdatny do wspólnoty w obozie (Kpł 11:36, 37, 47)</span>
          <span class="strong-chip"><span class="strong-id">H2931</span> <span class="strong-orig">טָמֵא (tame)</span> — nieczysty, skażony przez kontakt ze śmiercią (Kpł 11:4–8, 24–47)</span>
          <span class="strong-chip"><span class="strong-id">H8263</span> <span class="strong-orig">שֶׁקֶץ (szekec)</span> — obrzydliwość, stworzenie wyłączone ze stołu Izraela (Kpł 11:10–13, 20, 41–42)</span>
          <span class="strong-chip"><span class="strong-id">H6918</span> <span class="strong-orig">קָדוֹשׁ (kadosz)</span> — święty, oddzielony i odbijający charakter Boga (Kpł 11:44–45)</span>
          <span class="strong-chip"><span class="strong-id">H6942</span> <span class="strong-orig">קָדַשׁ (kadasz)</span> — uświęcać się i poświęcać Bogu w codzienności (Kpł 11:44)</span>
          <span class="strong-chip"><span class="strong-id">H0914</span> <span class="strong-orig">בָּדַל (badal)</span> — rozróżniać między czystym a nieczystym (Kpł 11:47)</span>
          <span class="strong-chip"><span class="strong-id">H6536</span> <span class="strong-orig">פָּרַס (paras)</span> — rozdzielać kopyto, pewny i prosty krok życia (Kpł 11:3–7, 26)</span>
          <span class="strong-chip"><span class="strong-id">H1625</span> <span class="strong-orig">גֵּרָה (gera)</span> — pokarm przeżuwany, symbol rozważania Słowa (Kpł 11:3–7, 26)</span>
          <span class="strong-chip"><span class="strong-id">H5579</span> <span class="strong-orig">סְנַפִּיר (senappir)</span> — płetwa nadająca kierunek przeciw prądowi wód (Kpł 11:9–12)</span>
          <span class="strong-chip"><span class="strong-id">H7193</span> <span class="strong-orig">קַשְׂקֶשֶׂת (kaskeset)</span> — łuska chroniąca ciało w głębinie (Kpł 11:9–12)</span>
        </div>
      </section>

      <!-- THEOLOGICAL EXEGESIS`
);

html = html.replace(/Pięć części studium Kpł 10:1–20 \(45 punktów analitycznych\)/g, `Pięć części studium ${READING} (45 punktów analitycznych)`);
html = html.replace(
  /<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/,
  `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">
        <!-- CZĘŚĆ I -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">I</span>
            ŚWIĘTOŚĆ PRZY CODZIENNYM STOLE I ZWIERZĘTA LĄDOWE (KPŁ 11:1–8)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>1. Kpł 11:1:</strong> „Potem PAN przemówił do Mojżesza i Aarona” — Bóg włącza Aarona po jego żałobie i kieruje instrukcję do całego ludu przez obu przywódców.</p>
            <p><strong>2. Kpł 11:2:</strong> „Oto są zwierzęta, które będziecie mogli jeść” — Bóg zaczyna od pozwolenia i obfitego zaopatrzenia, a nie od samych zakazów (por. Rdz 9:3).</p>
            <p><strong>3. Kpł 11:3:</strong> „Wszystkie zwierzęta, które mają rozdzielone kopyta i racice oraz przeżuwają – je możecie jeść” — podwójne kryterium (<em>paras</em>, H6536 i <em>gera</em>, H1625) rozpoznawalne przez każdą rodzinę.</p>
            <p><strong>4. Kpł 11:3:</strong> Klasyczny symbol duchowy: przeżuwanie to cierpliwe rozważanie Słowa (Ps 1:2), a rozdzielone racice to pewny, prosty krok posłuszeństwa!</p>
            <p><strong>5. Kpł 11:4–6:</strong> Wielbłąd, królik i zając „choć przeżuwają, nie mają rozdzielonego kopyta” — sama teoria pobożności bez spójnych czynów nie wystarcza.</p>
            <p><strong>6. Kpł 11:7:</strong> Świnia „choć ma rozdzielone kopyto i racice, ale nie przeżuwa” — sama aktywność bez karmienia serca Słowem Bożym też jest niepełna.</p>
            <p><strong>7. Kpł 11:7–8:</strong> Zakaz wieprzowiny w gorącym klimacie chronił przed pasożytami i odróżniał stół Izraela od pogańskich uczt ofiarnych w Egipcie i Kanaanie.</p>
            <p><strong>8. Kpł 11:8:</strong> „Nie będziecie jeść ich mięsa ani dotykać ich padliny” — nieczystość wiąże się z kontaktem ze śmiercią, skutkiem upadku stworzenia (Rdz 3).</p>
            <p><strong>9. Kpł 11:1–8:</strong> Nawet codzienny posiłek przypominał o przymierzu z Bogiem, ucząc samokontroli i wdzięczności (por. 1 Kor 10:31).</p>
          </div>
        </div>

        <!-- CZĘŚĆ II -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
            STWORZENIA WODNE, PTACTWO I OWADY — ŁAD STWORZENIA (KPŁ 11:9–23)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>10. Kpł 11:9:</strong> „wszystko, co w wodach – w morzach i rzekach – ma płetwy i łuski” — przejrzysta zasada (<em>senappir</em>, H5579 i <em>kaskeset</em>, H7193).</p>
            <p><strong>11. Kpł 11:10–12:</strong> Stworzenia bez płetw i łusek (<em>szekec</em>, H8263) — gatunki żyjące w mule na dnie (węgorze, skorupiaki, mięczaki) często gromadziły toksyny i pasożyty.</p>
            <p><strong>12. Kpł 11:9–12:</strong> Płetwy wskazują na zdolność płynięcia pod prąd świata, a łuski na ochronną zbroję wiary pośród wzburzonego otoczenia (Ef 6:11–13).</p>
            <p><strong>13. Kpł 11:13–19:</strong> Lista ptaków zakazanych obejmuje około dwudziestu gatunków drapieżnych, padlinożernych i nocnych (orzeł, sęp, kruk, sowa, ścierwnik, nietoperz).</p>
            <p><strong>14. Kpł 11:13–19:</strong> Ptaki te żywią się krwią i padliną — a krew należy do życia i jest zastrzeżona na ołtarz przebłagania (Kpł 17:11).</p>
            <p><strong>15. Kpł 11:13–19:</strong> W ekosystemie padlinożercy pełnią pożyteczną funkcję oczyszczania ziemi, lecz nie stanowią pokarmu dla człowieka!</p>
            <p><strong>16. Kpł 11:20–21:</strong> Skrzydlate owady są obrzydliwością, z wyjątkiem tych, które mają z tyłu przedłużone odnóża do skakania po ziemi.</p>
            <p><strong>17. Kpł 11:22:</strong> „szarańcza... szarańcza pustynna... skoczek i konik polny” — to dokładnie ten prosty pokarm pustyni, którym żywił się Jan Chrzciciel (Mt 3:4).</p>
            <p><strong>18. Kpł 11:23:</strong> Wyraźne granice uczyły Izraela wolności od chaosu i ślepej żądzy nawet w świecie przyrody.</p>
          </div>
        </div>

        <!-- CZĘŚĆ III -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
            OCHRONA DOMU, NACZYŃ, WODY I ZIARNA PRZED ŚMIERCIĄ (KPŁ 11:24–40)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>19. Kpł 11:24–25:</strong> Kto dotknie padliny, jest nieczysty aż do wieczora, a kto ją nosi, upierze szaty — łaskawa i prosta droga powrotu do czystości.</p>
            <p><strong>20. Kpł 11:26–28:</strong> Obmycie szat i kwarantanna do wieczora skutecznie przerywały łańcuchy zakażeń w gęstym obozie Izraela!</p>
            <p><strong>21. Kpł 11:29–31:</strong> Lista drobnych stworzeń (łasica, mysz, żółw, jeż, jaszczurka, tchórz, ślimak, kret) — zwierzęta często wpadające do otwartych naczyń.</p>
            <p><strong>22. Kpł 11:32:</strong> Przedmioty drewniane, szaty, skóry i worki wkładano do wody i oczyszczano do wieczora bez bezcelowego niszczenia mienia.</p>
            <p><strong>23. Kpł 11:33:</strong> „Wszelkie zaś gliniane naczynie, do którego wpadnie którekolwiek z nich... naczynie rozbijecie” — porowata glina wchłaniała skażenie i nie dała się wyparzyć wodą!</p>
            <p><strong>24. Kpł 11:34–35:</strong> Skażony pokarm, woda i uszkodzony piec podlegały usunięciu — życie i zdrowie rodziny znaczą więcej niż gliniany garnek.</p>
            <p><strong>25. Kpł 11:36:</strong> „Lecz źródło i studnie, zbiorniki wody, będą czyste” — Bóg z miłosierdziem chroni naturalne źródła wody życiodajnej na pustyni!</p>
            <p><strong>26. Kpł 11:37–38:</strong> Suche ziarno siewne pozostaje czyste, podczas gdy ziarno namoczone wodą staje się nieczyste — wilgoć przenosi pleśń i skażenie.</p>
            <p><strong>27. Kpł 11:39–40:</strong> Nawet padnięte zwierzę z gatunków czystych wymaga ostrożności i wyprania szat — śmierć pozostaje obca Bożemu życiu.</p>
          </div>
        </div>

        <!-- CZĘŚĆ IV -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
            „BĄDŹCIE ŚWIĘTYMI, BO JA JESTEM ŚWIĘTY” — FUNDAMENT ŁASKI (KPŁ 11:41–47)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>28. Kpł 11:41–43:</strong> „Nie plugawcie siebie samych” — Boże przykazania strzegą godności człowieka stworzonego na obraz Stwórcy.</p>
            <p><strong>29. Kpł 11:44:</strong> „Uświęcajcie się więc i bądźcie świętymi, bo ja jestem święty” — świętość jest odbiciem charakteru samego Boga!</p>
            <p><strong>30. Kpł 11:45:</strong> „Gdyż ja jestem PAN, który was wyprowadził z ziemi Egiptu, aby być waszym Bogiem” — najpierw odkupienie z niewoli, potem święty styl życia!</p>
            <p><strong>31. Kpł 11:45:</strong> Izrael nie zdobywał zbawienia dietą; został wykupiony z łaski, aby w wdzięczności żyć jak naród Świętego (Wj 19:4–6).</p>
            <p><strong>32. Kpł 11:44–45:</strong> Potrójne słowo <em>kadosz</em> (H6918) w dwóch wersetach stanowi teologiczne serce całej Księgi Kapłańskiej.</p>
            <p><strong>33. Kpł 11:46–47:</strong> „Dla rozróżnienia (<em>badal</em>, H0914) między nieczystym a czystym” — dojrzała wiara nie rozmywa granic dobra i zła.</p>
            <p><strong>34. Kpł 11:47:</strong> To, czego w Kpł 10:10 mieli uczyć kapłani, w Kpł 11:47 staje się codzienną odpowiedzialnością każdej rodziny!</p>
            <p><strong>35. Kpł 11:1–47:</strong> Nieczystość rytualna nie była złem moralnym równym grzechowi, lecz namacalną szkołą wrażliwości na bliskość Boga żywego.</p>
            <p><strong>36. Kpł 11:44–47:</strong> Przy stole, w kuchni i w codziennych nawykach cały dom staje się przestrzenią uwielbienia Pana!</p>
          </div>
        </div>

        <!-- CZĘŚĆ V -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
            CHRYSTOCENTRYZM I NOWE PRZYMIERZE (KPŁ 11 → NOWY TESTAMENT)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>37. Mk 7:14–19:</strong> Jezus wyjaśnia, że nie pokarm z zewnątrz kala człowieka, lecz grzech wychodzący z serca — „I w ten sposób uznał wszystkie pokarmy za czyste”.</p>
            <p><strong>38. Mk 7:20–23:</strong> Zbawiciel pogłębia Kpł 11: Bóg pragnie odrodzonego i czystego serca, nie samej zewnętrznej higieny bez miłości.</p>
            <p><strong>39. Dz 10:9–16, 28:</strong> W widzeniu Piotra Bóg objawia: „Tego, co Bóg oczyścił, nie uważaj za nieczyste” — Ewangelia otwiera się na wszystkie narody!</p>
            <p><strong>40. Dz 15:8–11; Kol 2:16–17:</strong> Przepisy o pokarmach były cieniem rzeczy przyszłych, a rzeczywistością i wypełnieniem jest sam Chrystus.</p>
            <p><strong>41. Rz 14:17:</strong> „Bo królestwo Boże to nie pokarm i napój, ale sprawiedliwość, pokój i radość w Duchu Świętym”.</p>
            <p><strong>42. Tt 1:15; 1 Tm 4:4–5:</strong> Wszystko, co Bóg stworzył, jest dobre i uświęca się przez Słowo Boże oraz modlitwę dziękczynienia.</p>
            <p><strong>43. Hbr 9:13–14:</strong> O ileż bardziej krew Chrystusa oczyszcza nasze sumienie z martwych uczynków do służby żywemu Bogu!</p>
            <p><strong>44. 1 P 1:15–16:</strong> Apostoł Piotr wprost cytuje Kpł 11:44–45: „jak ten, który was powołał, jest święty, tak i wy bądźcie świętymi we wszelkim swoim postępowaniu”!</p>
            <p><strong>45. 2 Kor 6:17–7:1:</strong> W tę grudniową niedzielę oczyszczajmy siebie od wszelkiego skażenia ciała i ducha, dopełniając uświęcenia w bojaźni Bożej!</p>
          </div>
        </div>
        </div>
      </section>

      <!-- ── JEZUS W CENTRUM ── -->`
);

html = html.replace(
  /(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Jezus Chrystus — Ten, Który Oczyszcza Serce i Daje Świętość w Codzienności
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            <strong>1. Jezus Chrystus — Ten, Który Oczyszcza Źródło Serca (Kpł 11:44; Mk 7:18–19):</strong> Zamiast poprzestać na zewnętrznej selekcji pokarmów, Zbawiciel sięga do ludzkiego serca i leczy prawdziwe źródło duchowego skalania.
          </p>
          <p>
            <strong>2. Jezus Chrystus — Nasz Wykupiciel z Prawdziwego Egiptu Grzechu (Kpł 11:45; Kol 1:13–14):</strong> Jak Bóg najpierw wykupił Izraela z Egiptu, aby dać mu świętość, tak Chrystus wyzwolił nas swoją krwią, byśmy żyli jako Jego lud!
          </p>
          <p>
            <strong>3. Jezus Chrystus — Ten, Który Otwiera Królestwo Wszystkim Narodom (Kpł 11:47; Dz 10:15, 34–35):</strong> Przez krzyż obalił mur podziału między Żydami a poganami, przyjmując każdego człowieka przez wiarę.
          </p>
          <p>
            <strong>4. Jezus Chrystus — Doskonała Czystość Zwyciężająca Śmierć (Kpł 11:24–31; Mt 8:3; Łk 7:14):</strong> W Prawie dotyk śmierci czynił nieczystym; gdy Jezus dotykał chorych lub zmarłych, Jego życie przynosiło uzdrowienie!
          </p>
          <p>
            <strong>5. Jezus Chrystus — Źródło Żywej Wody i Czystego Sumienia (Kpł 11:36; J 4:14; Hbr 9:14):</strong> Tak jak naturalne źródło pozostaje czyste, tak krew i Duch Chrystusa oczyszczają sumienie z martwych uczynków.
          </p>
          <p>
            <strong>6. Jezus Chrystus — Wzór Świętości w Całym Postępowaniu (Kpł 11:44–45; 1 P 1:15–16):</strong> W Nim wezwanie „Bądźcie świętymi, bo ja jestem święty” staje się radosnym owocem nowego życia w tę grudniową niedzielę!
          </p>
          <div class="pt-2">
            <a href="/mojabiblia?book=LEV&chapter=11" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]">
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
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 11:3 → Ps 1:1–3 (Przeżuwanie i rozdzielone racice)</strong>: Jak codzienne rozważanie Słowa Bożego kształtuje pewny krok człowieka sprawiedliwego?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 11:8 → 2 Kor 6:17–7:1 (Nie dotykać nieczystości)</strong>: Jakie granice duchowej higieny chronią dziś serce ucznia Chrystusa?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 11:9–12 → Ef 6:11–14 (Płetwy i łuski)</strong>: Dlaczego wierzący potrzebuje kierunku pod prąd świata oraz Bożej zbroi?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 11:22 → Mt 3:4 (Szarańcza na pustyni)</strong>: Jak skromność życia Jana Chrzciciela wyrażała wierność Prawu?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 11:32–33 → 2 Tm 2:20–21 (Naczynia czyste i skażone)</strong>: Co znaczy być „naczyniem poświęconym i zdatnym dla Pana”?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 11:36 → J 7:37–39 (Czyste źródło wody)</strong>: Dlaczego źródło wody żywej nie ulega zepsuciu, gdy płynie z łaski Boga?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 11:37–38 → 1 P 1:23 (Ziarno siewne)</strong>: Jak niezniszczalne ziarno Słowa Bożego rodzi trwałe życie?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 11:44–45 → Wj 19:4–6 (Wykupieni z Egiptu)</strong>: Dlaczego świętość zawsze wypływa z wcześniejszego wybawienia z łaski?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 11:44–45 → 1 P 1:15–16 (Święci we wszelkim postępowaniu)</strong>: Jak Nowy Testament zachowuje serce Kpł 11 dla Kościoła?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 11:47 → Hbr 5:14 (Rozróżnianie dobra i zła)</strong>: Jak ćwiczone zmysły duchowe pomagają rozróżniać prawdę od fałszu?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 11:1–23 → Mk 7:18–19; Dz 10:15 (Oczyszczenie pokarmów)</strong>: Dlaczego Jezus przeniósł akcent z talerza na serce?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 11:1–47 → Rz 14:17; 1 Tm 4:4–5 (Wolność i dziękczynienie)</strong>: Jak łączyć wolność w Chrystusie z bojaźnią Bożą w tę niedzielę?</div>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          8 Prawd z Dnia 81 — świętość codzienności i czystość serca — co zmienia się w moim patrzeniu
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. Dla Boga nie ma w moim życiu „strefy neutralnej”: świętość obejmuje nie tylko modlitwę, ale także stół, pracę, odpoczynek i dom (Kpł 11:44–45).</strong></p>
          <p>• <strong>2. Moja świętość nie jest zapłatą za zbawienie, lecz radosną odpowiedzią na to, że Pan wyprowadził mnie z niewoli grzechu (Kpł 11:45).</strong></p>
          <p>• <strong>3. Przeżuwam Słowo Boże w sercu i stawiam konsekwentne kroki posłuszeństwa w codziennych decyzjach (Kpł 11:3; Ps 1:2).</strong></p>
          <p>• <strong>4. Dbam o mądrą higienę ciała i umysłu, usuwając ze swojego domu wszystko, co zatruwa zdrowie i sumienie (Kpł 11:33–35).</strong></p>
          <p>• <strong>5. Strzegę czystości swojego serca, bo Jezus pokazał, że prawdziwe skalanie rodzi się z myśli, słów i intencji wnętrza (Mk 7:18–23).</strong></p>
          <p>• <strong>6. Nie patrzę z pogardą na żadnego człowieka — w Chrystusie Ewangelia otwiera drzwi ludziom ze wszystkich narodów (Dz 10:15, 34).</strong></p>
          <p>• <strong>7. W duchowej wolności przyjmuję dary Boże z wdzięcznością, modlitwą i umiarem, nie czyniąc z wolności okazji do grzechu (1 Tm 4:4–5; Rz 14:17).</strong></p>
          <p>• <strong>8. W tę grudniową niedzielę zapraszam Ducha Świętego, aby uczył mnie wyraźnie rozróżniać między tym, co buduje wiarę, a tym, co ją osłabia (Kpł 11:47; 1 P 1:15–16)!</strong></p>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Refleksja Osobista — Spójrz w Światło Słowa (${READING})
        </h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Czy Twoja wiara kończy się po niedzielnym nabożeństwie, czy też kształtuje Twoje zwykłe wybory przy stole, w rozmowach i pracy (Kpł 11:44)?</p>
          <p>2. Czy pamiętasz, że Bóg wzywa Cię do świętości jako Ten, który najpierw wyprowadził Cię z niewoli swojej łaski (Kpł 11:45)?</p>
          <p>3. Czym w tym tygodniu najczęściej „karmiłeś” swój umysł — Słowem Bożym czy treściami przynoszącymi niepokój, gniew lub nieczystość (Mk 7:21–23)?</p>
          <p>4. Czy są w Twoim domu lub telefonie „naczynia” pełne złych nawyków, z których warto dziś zrezygnować dla czystości serca (Kpł 11:33)?</p>
          <p>5. Czy w relacjach z innymi ludźmi kierujesz się uprzedzeniami, czy sercem Chrystusa z Dz 10:15?</p>
          <p>6. Jak łączysz w codzienności dwie cechy z Kpł 11:3 — uważne rozważanie Biblii oraz konsekwentne kroki w czynach?</p>
          <p>7. Czy dziękujesz Bogu z radością przed codziennym posiłkiem, uświęcając Go Słowem Bożym i modlitwą (1 Tm 4:4–5)?</p>
          <p>8. W jakiej jednej praktycznej decyzji tej niedzieli możesz pokazać w rodzinie, że należysz do Świętego Boga (1 P 1:15–16)?</p>
        </div>
      $2`
);

html = html.replace(/20 Pytań z Kpł 10 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Kpł 11 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Kpł 10/g, `Po przeczytaniu Kpł 11`);

html = html.replace(
  /(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Wnoszę Świętość Boga w Moje Codzienne Życie, Stół i Dom!
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            Jedenasty rozdział Księgi Kapłańskiej uczy nas, że Bóg jest blisko nawet naszych najzwyklejszych codziennych spraw. Gdy Chrystus wykupił nas z niewoli grzechu, nie zostawił nas bez kierunku — zaprosił nas do życia w czystości serca, mądrym rozróżnianiu i radosnej świętości na co dzień!
          </p>
          <p>
            Podejmij dziś osobistą decyzję w tę grudniową niedzielę: zaproś Pana Jezusa do swojego serca, stołu i domu, aby całe Twoje postępowanie odbijało Jego świętość i łaskę!
          </p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">
              „Panie Jezu Chryste! Dziękuję Ci, że wyrwałeś mnie z niewoli grzechu i oczyściłeś moje serce swoją krwią, abym należał do Boga żywego. W tę niedzielę odrzucam podział na chwile pobożne i zwykłą codzienność. Postanawiam strzec czystości swoich myśli, słów, mediów i relacji, mądrze rozróżniać między dobrem a złem oraz żyć na co dzień tak, jak podoba się Tobie — bo Ty jesteś święty!”
            </p>
          </div>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Modlitwa o Czystość Serca i Świętość Codziennego Życia
        </h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          <p>
            Święty Boże, nasz Ojcze i Odkupicielu! Dziękujemy Ci za jedenasty rozdział Księgi Kapłańskiej, który przypomina nam, że Twoja troska obejmuje całego człowieka — od głębi serca po codzienny stół i porządek domu.
          </p>
          <p>
            Przepraszamy Cię za wszystkie chwile, gdy karmiliśmy nasze umysły i oczy tym, co osłabia wiarę, albo gdy oddzielaliśmy niedzielną modlitwę od zwykłego tygodnia.
          </p>
          <p>
            Panie Jezu Chryste, oczyść nasze serca przez moc Twojej krwi i napełnij nas Duchem Świętym, abyśmy umieli mądrze rozróżniać to, co czyste, od tego, co niszczy duszę, i szli przez ten tydzień w pokoju oraz świętości. Amen!
          </p>
        </div>
      $2`
);
html = html.replace(/<span>Modlitwa na 19 grudnia<\/span>/g, `<span>Modlitwa na 20 grudnia</span>`);

html = html.replace(
  /(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/,
  `$1<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>1. Przeczytaj cały rozdział Kpł 11:1–47 w przekładzie UBG i zapamiętaj werset Kpł 11:45 („Bądźcie więc świętymi, bo ja jestem święty”).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>2. Przeczytaj Mk 7:14–23, Dz 10:9–16, Rz 14:17, Hbr 9:13–14 oraz 1 P 1:13–19, łącząc Kpł 11 z Ewangelią Jezusa Chrystusa.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>3. Zrób dziś spokojny przegląd swojej „duchowej diety” (media, rozmowy, lektury) i usuń jedną rzecz wprowadzającą duchową nieczystość.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>4. Podziękuj Bogu wspólnie z rodziną przed niedzielnym posiłkiem, pamiętając o słowach 1 Tm 4:4–5 o uświęceniu przez Słowo i modlitwę.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>5. Zapisz poniżej jedno praktyczne postanowienie, jak wniesiesz świętość i pokój Boga w nadchodzący tydzień pracy lub nauki.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>6. Podziel się z jedną bliską osobą wersetem Kpł 11:45 lub 1 P 1:15–16, zachęcając ją do odkrywania Boga w zwykłych chwilach dnia.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 11 i oznacz Dzień 81 jako ukończony w Akademii Biblijnej.</span>
          </label>
        $2`
);

html = html.replace(
  /<section class="p-6 rounded-2xl bg-\[#0E121A\][\s\S]*?id="jutro"[\s\S]*?<\/section>/,
  `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
      <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
        JUTRO — 21 GRUDNIA
      </div>
      <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
        DZIEŃ 82 — OCZYSZCZENIE PO NARODZINACH ŻYCIA I OFIARA WDZIĘCZNOŚCI UBOGICH (Kpł 12:1–8)
      </h3>
      <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4">
        Dzień 82: Jutro czuła opieka Boga nad matką i nowo narodzonym dzieckiem oraz przepis o ofierze dwóch synogarlic zamiast baranka — dokładnie ten sam, który wypełnili Maria i Józef po narodzinach Jezusa (Kpł 12:1–8; Łk 2:22–24).
      </p>
      <div class="flex items-center gap-3 flex-wrap">
        <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
          <span>Dostępne od północy (21 grudnia 2026)</span>
        </span>
        <a href="/akademia/kurscodzienny" class="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-amber-300 hover:text-white text-xs font-bold transition min-h-[44px] flex items-center">
          ← Wróć do spisu kursu
        </a>
      </div>
    </section>`
);

const quizData81 = `// ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 11:1–47) ──\n    const QUIZ_DATA = ${JSON.stringify(quizItems.map(({ q, a, c }) => ({ q, a, c })), null, 6)};`;
html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData81);
html = html.replace(/Doskonale! Znasz na wskroś 10\. rozdział Księgi Kapłańskiej!/g, `Doskonale! Znasz na wskroś 11. rozdział Księgi Kapłańskiej!`);
html = html.replace(/kc_day80_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day80'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay80/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 80 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 80 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(
  /new SpeechSynthesisUtterance\("[^"]+"\)/,
  `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Kapłańska 11:45.")`
);
html = html.replace(/Dzień 80/g, `Dzień ${DAY_NUM}`);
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
        opis: 'Kurs Codzienny Pisma Świętego — Dzień 81 (20 grudnia 2026). Księga Kapłańska 11:1–47: Czyste i nieczyste w codzienności, ochrona domu oraz wezwanie „Bądźcie świętymi, bo ja jestem święty”.',
        tagi: ['lekcja 81', 'czyste i nieczyste', 'świętość codzienności', 'kpł 11', 'księga kapłańska', 'ubg'],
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

console.log('🎉 Wygenerowano kompletny pakiet Dnia 81 (DOCX, pakiet 5 wersji, 4 Clean URLs, kolejka 2026-12-20)!');
