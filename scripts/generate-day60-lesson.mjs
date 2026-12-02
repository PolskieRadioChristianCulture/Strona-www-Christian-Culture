// Dzień 60 Kursu Codziennego (Wj 30:1–38) — generator paczki do kolejki (wzór: generate-day59-lesson-and-docx.mjs).
// Zapisuje WYŁĄCZNIE paczkę w kolejka-publikacji/kurs-codzienny/2026-11-29/ (lekcja.html, rozwazanie.json, obrazy/).
// Publikację (4 ścieżki, spis, wyszukiwarka, mapa) robi scripts/kurs-codzienny/publikuj-dzien.mjs.
// Zatwierdzenie L0: Cezary Rogowski, 2026-11-29 11:49 („tak”).
import fs from 'node:fs';
import path from 'node:path';

const REPO = 'C:/Users/czark/Christian_Culture_Projekty/polskieradio.cc';
const DAY_NUM = 60;
const DATE_STR = '2026-11-29';
const DATE_FORMATTED = '29 LISTOPADA 2026 R. (NIEDZIELA)';
const DATE_SHORT_UPPER = '29 LISTOPADA 2026 • NIEDZIELA';
const BOOK = 'KSIĘGA WYJŚCIA';
const READING = 'Wj 30:1–38';
const TITLE = 'OŁTARZ KADZIDŁA, OKUP ZA DUSZĘ, UMYWALNIA I ŚWIĘTY OLEJEK NAMASZCZENIA';
const SUBTITLE =
  'Złoty ołtarz kadzidła przed zasłoną, pół sykla okupu za duszę (równe dla bogatego i ubogiego), miedziana kadź do obmywania rąk i nóg oraz święty olejek namaszczenia i święte kadzidło zastrzeżone dla PANA (Wj 30:1–38)';

const exo = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bible/ubg-2025/EXO-030.json'), 'utf8'));
const verses = exo.verses;
if (verses.length !== 38) throw new Error(`EXO-030: oczekiwano 38 wersetów, jest ${verses.length}`);
const vt = (n) => verses.find((v) => v.number === n).text.trim();

const MEMORY_VERSE_QUOTE = vt(7);
const MEMORY_REF = 'Księga Wyjścia 30:7 (UBG)';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;

const THEME =
  'Trzydziesty rozdział Księgi Wyjścia zamyka opis sprzętów Przybytku czterema darami, które strzegą dostępu do świętej obecności Boga. Złoty ołtarz kadzidła stoi tuż przed zasłoną i co rano oraz co wieczór napełnia Miejsce Święte ustawiczną wonią (Wj 30:1–10). Pół sykla okupu za duszę — ani więcej dla bogatego, ani mniej dla ubogiego — przypomina, że każde życie ma przed Bogiem tę samą wartość i tę samą potrzebę przebłagania (Wj 30:11–16). Miedziana kadź uczy, że do służby przystępuje się obmytym (Wj 30:17–21), a święty olejek namaszczenia i święte kadzidło, których nie wolno było naśladować dla siebie, pokazują, że to, co Boże, należy wyłącznie do Boga (Wj 30:22–38). Wszystko to wypełnia się w Jezusie Chrystusie: On żyje zawsze, aby się wstawiać za nami (Hbr 7:25), wydał siebie na okup za wszystkich (1 Tm 2:6), obmywa nas swoim Słowem i krwią (Hbr 10:22) i namaszcza Duchem Świętym (2 Kor 1:21–22).';

const IMG_FILENAME = 'kc_day_60_oltarz_kadzidla_okup_umywalnia.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION =
  'Ilustracja biblijna: złoty ołtarz kadzidła przed zasłoną Miejsca Najświętszego, miedziana kadź do obmywania i święty olejek namaszczenia — Wj 30:1–38';
const QUEUE_DIR = path.join(REPO, `kolejka-publikacji/kurs-codzienny/${DATE_STR}`);

const imgFullPath = path.join(REPO, IMG_REL_PATH);
if (!fs.existsSync(imgFullPath)) throw new Error(`Brak grafiki Dnia 60: ${imgFullPath}`);

// ── TEKST UBG W 4 SEKCJACH ──
const SECTIONS = [
  { heading: 'KSIĘGA WYJŚCIA 30:1–10 — Złoty ołtarz kadzidła przed zasłoną i ustawiczne kadzenie rano i wieczorem', from: 1, to: 10, extraClass: 'mb-4 pb-2 border-b border-brand-border/40' },
  { heading: 'KSIĘGA WYJŚCIA 30:11–16 — Pół sykla okupu za duszę podczas spisu: bogaty nie da więcej, ubogi nie da mniej', from: 11, to: 16, extraClass: 'my-6 pt-4 pb-2 border-b border-brand-border/40' },
  { heading: 'KSIĘGA WYJŚCIA 30:17–21 — Miedziana kadź do obmywania rąk i nóg kapłanów', from: 17, to: 21, extraClass: 'my-6 pt-4 pb-2 border-b border-brand-border/40' },
  { heading: 'KSIĘGA WYJŚCIA 30:22–38 — Święty olejek namaszczenia i święte kadzidło zastrzeżone dla PANA', from: 22, to: 38, extraClass: 'my-6 pt-4 pb-2 border-b border-brand-border/40' },
];
const versesHtml = SECTIONS.map((sec) => {
  const header = `<div class="${sec.extraClass}"><h3 class="font-bold text-amber-300 text-sm">${sec.heading}</h3></div>`;
  const ps = verses
    .filter((v) => v.number >= sec.from && v.number <= sec.to)
    .map((v) => `<p><span class="verse-num">30:${v.number}</span> ${v.text}</p>`)
    .join('\n        ');
  return `${header}\n        ${ps}`;
}).join('\n        ');

// ── 1. PAKIET 5 WERSJI ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Sześćdziesiąty

**Czy wiesz, że w samym sercu Przybytku, tuż przed zasłoną, każdego poranka i każdego wieczoru unosiła się wonna chmura kadzidła — jak modlitwa, która nigdy nie gaśnie?**

Zatrzymaj się w ten niedzielny poranek, dwudziestego dziewiątego listopada dwa tysiące dwudziestego szóstego roku. Zaczyna się nowy tydzień. Może niesiesz w sercu sprawy, o które modlisz się od dawna, i masz wrażenie, że Twoje słowa ulatują w pustkę. Tato, dlaczego tak łatwo zapominamy, że nasze modlitwy są przed Tobą jak wonne kadzidło, a Twój Syn wstawia się za nami nieustannie?

W trzydziestym rozdziale Księgi Wyjścia Bóg nakazuje Mojżeszowi wykonać mały, kwadratowy ołtarz z drewna akacjowego pokryty szczerym złotem i postawić go przed zasłoną, za którą stała arka świadectwa. Aaron miał palić na nim wonne kadzidło każdego ranka, gdy przygotowywał lampy, i każdego wieczoru, gdy je zapalał — ustawicznie, przez wszystkie pokolenia. Potem Bóg ustanawia okup za duszę: przy spisie każdy mężczyzna od dwudziestu lat wzwyż miał dać pół sykla, a bogaty nie mógł dać więcej, ubogi zaś nie mógł dać mniej. Między namiotem a ołtarzem stanęła miedziana kadź z wodą, w której kapłani obmywali ręce i nogi, zanim weszli do służby. Na końcu Bóg podaje skład świętego olejku namaszczenia z mirry, cynamonu, tataraku, kasji i oliwy oraz świętego kadzidła — i zastrzega, że nikomu nie wolno sporządzać ich dla siebie.

Psychologia nadziei i wytrwałości pokazuje, że człowiek, który regularnie wypowiada swoje troski i wdzięczność przed kimś, kto słucha, odzyskuje spokój i siłę. Rytm poranka i wieczoru porządkuje serce.

Prawda Królestwa uderza z wyzwalającą mocą: wszystkie te dary prowadzą wprost do naszego Pana Jezusa Chrystusa! On jest naszym Arcykapłanem, który żyje zawsze, aby się wstawiać za nami, a nasze modlitwy wznoszą się przed tron Boga jak kadzidło. On sam stał się okupem za wszystkich — za bogatego i za ubogiego tą samą ceną własnej krwi. On obmywa nas swoim Słowem, abyśmy mogli przystępować do Ojca z czystym sumieniem, i namaszcza nas Duchem Świętym, który jest pieczęcią należenia do Boga.

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Dlatego też może całkowicie zbawić tych, którzy przez niego przychodzą do Boga, bo zawsze żyje, aby wstawiać się za nimi.” (List do Hebrajczyków, rozdział siódmy, werset dwudziesty piąty, UBG)

Zadanie Taktyczne:
W tę niedzielę zacznij i zakończ dzień krótką modlitwą jak poranne i wieczorne kadzidło. Rano wypowiedz przed Bogiem jedną prośbę i jedno podziękowanie, wieczorem wróć do nich i oddaj je Jezusowi. Pamiętaj, że Twoja wartość przed Bogiem nie zależy od zasobności portfela, bo On zapłacił za Ciebie tę samą cenę co za każdego człowieka.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Ojcze w niebie, dziękuję Ci za trzydziesty rozdział Księgi Wyjścia — za złoty ołtarz kadzidła, za okup za duszę, za kadź do obmycia i za święty olejek namaszczenia. Przepraszam Cię za dni, w których moja modlitwa gasła, a ja zapominałem, że Ty słuchasz. Panie Jezu Chryste, dziękuję Ci, że jesteś moim okupem i że zawsze żyjesz, aby wstawiać się za mną. Obmyj mnie swoim Słowem, napełnij Duchem Świętym i spraw, aby moje modlitwy były przed Tobą jak wonne kadzidło. Tobie chwała na wieki. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Buduj swoje życie według wiernego wzoru Pisma Świętego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się światłem Ewangelii z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech Pan, który słucha każdej szczerej modlitwy, przyjmie Twoje słowa jak wonne kadzidło; niech obmyje Twoje serce czystą wodą swego Słowa, namaści Cię pokojem Ducha Świętego i prowadzi przez cały nowy tydzień. Dobrego dnia! Podaj dalej.`;

if (/[0-9]/.test(v1TtsText)) throw new Error('BŁĄD STANDARD_PRODUKCYJNY: Wersja 1 TTS zawiera cyfry arabskie!');
if (/\b[IVXLCDM]+\b/.test(v1TtsText)) throw new Error('BŁĄD STANDARD_PRODUKCYJNY: Wersja 1 TTS zawiera cyfry rzymskie!');

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 60 (29 listopada 2026 r., Niedziela)
📖 Księga Wyjścia 30:1–38: Ołtarz Kadzidła, Okup za Duszę, Umywalnia i Święty Olejek Namaszczenia

Czy wiesz, dlaczego przy spisie Izraela bogaty nie mógł dać więcej, a ubogi mniej niż pół sykla — i dlaczego kadzidło płonęło przed zasłoną każdego ranka i wieczoru?

W 60. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) otwieramy 30. rozdział Księgi Wyjścia (Wj 30:1–38: https://polskieradio.cc/mojabiblia?book=EXO&chapter=30). Bóg nakazuje złoty ołtarz kadzidła przed zasłoną z ustawicznym kadzeniem rano i wieczorem (Wj 30:1–10), okup pół sykla za duszę — równy dla bogatego i ubogiego (Wj 30:11–16), miedzianą kadź do obmywania rąk i nóg kapłanów (Wj 30:17–21) oraz święty olejek namaszczenia i święte kadzidło, których nie wolno sporządzać dla siebie (Wj 30:22–38). Wybieraj dzisiaj świadomie: zacznij i zakończ dzień modlitwą, bo Jezus zawsze żyje, aby wstawiać się za Tobą!

Jezus mówi dziś do Ciebie:
• „${MEMORY_VERSE_QUOTE}” (Wj 30:7, UBG)
• „Dlatego też może całkowicie zbawić tych, którzy przez niego przychodzą do Boga, bo zawsze żyje, aby wstawiać się za nimi.” (Hbr 7:25, UBG)

Zadanie Taktyczne:
• Czytaj: Wj 30:1–38 oraz Hbr 7:23–27 i Obj 8:3–4.
• Wierz: Jezus Chrystus jest Twoim okupem i Arcykapłanem, a Twoja modlitwa jest przed Bogiem jak wonne kadzidło.
• Działaj: Rano i wieczorem oddaj Bogu jedną prośbę i jedno podziękowanie — Twoje duchowe „kadzidło” tego dnia.

Studiuj pełny tekst UBG, 9 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-60

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 60 (Wj 30:7): Kadzidło płonęło rano i wieczorem przed zasłoną. Jezus zawsze żyje, aby wstawiać się za Tobą (Hbr 7:25)! polskieradio.cc/akademia/kurscodzienny/dzien-60`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne studio Christian Culture TV w głębokiej czerni (#000000) i złocie Champagne Gold (#C4A35A). Na ekranie za prowadzącymi wnętrze Miejsca Świętego: mały złoty ołtarz kadzidła z czterema rogami przed haftowaną zasłoną, wonna smuga dymu, obok siedmioramienny świecznik, a na pierwszym planie miedziana kadź z wodą i flakon olejku. Tytuł: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 60: OŁTARZ KADZIDŁA, OKUP ZA DUSZĘ, UMYWALNIA I ŚWIĘTY OLEJEK NAMASZCZENIA (WJ 30:1–38)”.

[INTRO: OD KAPŁANÓW DO KADZIDŁA]
Noemi: Dzień dobry w niedzielny poranek! Witamy w sześćdziesiątym dniu kursu „Z Biblią za Pan Brat”! Wczoraj oglądaliśmy poświęcenie Aarona i jego synów, a dziś w trzydziestym rozdziale Księgi Wyjścia wchodzimy z nimi do Miejsca Świętego — przed złoty ołtarz kadzidła!
Sara: Witaj Noemi, witamy każdego z Was! Ten rozdział pokazuje cztery dary, bez których nie było służby: kadzidło modlitwy, okup za duszę, wodę obmycia i olejek namaszczenia.

[ANALIZA: KADZIDŁO, PÓŁ SYKLA I KADŹ]
Noemi: Spójrzmy na siódmy i ósmy werset: Aaron palił kadzidło każdego ranka, gdy przygotowywał lampy, i każdego wieczoru, gdy je zapalał. To ustawiczne kadzenie przed PANEM!
Sara: A w piętnastym wersecie jest zdanie, które mnie porusza: bogaty nie da więcej, a ubogi nie da mniej niż pół sykla. Przed Bogiem każda dusza ma tę samą cenę!
Noemi: Potem miedziana kadź — kapłani obmywali ręce i nogi, zanim weszli do namiotu albo podeszli do ołtarza, „aby nie pomarli”. A na końcu święty olejek z mirry, cynamonu, tataraku i kasji oraz święte kadzidło — zastrzeżone wyłącznie dla PANA.

[SŁOWO ROZKAZU: CHRYSTUS — NASZ OKUP I ORĘDOWNIK]
Sara: I tu cała Ewangelia! List do Hebrajczyków mówi, że Jezus zawsze żyje, aby wstawiać się za nami, a Objawienie pokazuje modlitwy świętych wznoszące się jak kadzidło przed tronem Boga.
Noemi: A apostoł Paweł pisze, że Chrystus wydał samego siebie na okup za wszystkich. Nie srebrem ani złotem zostaliśmy wykupieni, lecz drogocenną krwią Baranka!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jak przeżyć trzydziesty rozdział Księgi Wyjścia w tę niedzielę?
• Czytaj: trzydziesty rozdział Księgi Wyjścia oraz siódmy rozdział Listu do Hebrajczyków.
• Wierz: Jezus jest Twoim okupem i wstawia się za Tobą bez przerwy.
• Działaj: rano i wieczorem oddaj Bogu jedną prośbę i jedno podziękowanie!

[MANIFEST: MODLITWA BOJOWA]
Sara: Ojcze Niebieski, dziękujemy Ci za złoty ołtarz kadzidła, za okup za duszę, za wodę obmycia i za olejek namaszczenia.
Noemi: Panie Jezu Chryste, nasz Arcykapłanie, dziękujemy, że żyjesz, aby się za nami wstawiać. Niech nasze modlitwy będą przed Tobą jak wonne kadzidło przez cały ten tydzień. W imieniu Jezusa. Amen!

[OUTRO]
Sara: Niech pokój Boży wypełnia Twój dom od poranka aż do wieczora!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! Do zobaczenia jutro w trzydziestym pierwszym rozdziale Księgi Wyjścia!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: KADZIDŁO, OKUP I WODA OBMYCIA — TEOLOGIA KSIĘGI WYJŚCIA 30
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 29 listopada 2026 r.

Trzydziesty rozdział Księgi Wyjścia (Wj 30:1–38) domyka instrukcje dotyczące Przybytku. Po opisie sprzętów (Wj 25–27), szat (Wj 28) i poświęcenia kapłanów (Wj 29) tekst dodaje cztery elementy, które regulują dostęp do świętej obecności Boga: ołtarz kadzidła, okup za duszę, miedzianą kadź oraz święty olejek i kadzidło.

1. Złoty ołtarz kadzidła i ustawiczne kadzenie (Wj 30:1–10)
> „${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}

Ołtarz (*mizbeach*, מִזְבֵּחַ, Strong H4196) miał łokieć długości, łokieć szerokości i dwa łokcie wysokości, był z drewna akacjowego pokrytego szczerym złotem, z rogami i złotą listwą (Wj 30:1–5). Stał przed zasłoną, naprzeciw przebłagalni, „gdzie będę się z tobą spotykać” (Wj 30:6). Kadzidło (*qetoret*, קְטֹרֶת, Strong H7004) palono rano i wieczorem jako kadzenie ustawiczne (*tamid*, Strong H8548). Zakazano „obcego kadzidła” (Wj 30:9), a raz w roku na rogach ołtarza dokonywano przebłagania (*kipper*, כִּפֶּר, Strong H3722) krwią ofiary za grzech (Wj 30:10; por. Kpł 16).

2. Okup za duszę: pół sykla dla każdego (Wj 30:11–16)
> „${vt(15)}” — Księga Wyjścia 30:15 (UBG)

Przy spisie każdy od dwudziestego roku życia dawał okup (*kofer*, כֹּפֶר, Strong H3724) — pół sykla według sykla świątynnego (Wj 30:12–14). Równa stawka wyrażała równą wartość i równą potrzebę przebłagania każdej duszy. Zebrane srebro przeznaczono na służbę Namiotu Zgromadzenia jako pamiątkę (*zikkaron*, זִכָּרוֹן, Strong H2146) przed PANEM (Wj 30:16; por. Wj 38:25–28).

3. Miedziana kadź do obmywania (Wj 30:17–21)
Kadź (*kijjor*, כִּיּוֹר, Strong H3595) stała między Namiotem Zgromadzenia a ołtarzem. Kapłani obmywali (*rachac*, רָחַץ, Strong H7364) w niej ręce i nogi przed wejściem do namiotu i przed służbą przy ołtarzu, „aby nie pomarli” — jako wieczna ustawa (Wj 30:19–21).

4. Święty olejek namaszczenia i święte kadzidło (Wj 30:22–38)
Olejek (*szemen miszchat-qodesz*, por. Strong H4888) sporządzano z mirry, cynamonu, tataraku, kasji i oliwy (Wj 30:23–25). Namaszczano nim Przybytek, sprzęty i kapłanów (Wj 30:26–30). Nie wolno było wylewać go na ciało zwykłego człowieka ani sporządzać podobnego (Wj 30:32–33). Podobnie święte kadzidło z balsamu, onychy, galbanum i czystego kadzidła było „święte dla PANA” i nie mogło służyć prywatnej przyjemności (Wj 30:34–38).

5. Perspektywa Chrystocentryczna
Psalm 141:2 i Objawienie 5:8; 8:3–4 łączą kadzidło z modlitwą świętych. List do Hebrajczyków 7:25 ukazuje Chrystusa, który „zawsze żyje, aby wstawiać się” za nami. Okup za duszę znajduje spełnienie w Jezusie, który „wydał samego siebie na okup za wszystkich” (1 Tm 2:6; por. Mk 10:45; 1 P 1:18–19). Obmycie w kadzi zapowiada przystępowanie do Boga „z ciałem obmytym czystą wodą” (Hbr 10:22; por. J 13:10), a święte namaszczenie — namaszczenie Duchem Świętym (Dz 10:38; 2 Kor 1:21–22; 1 J 2:20).

📌 PODSUMOWANIE REDAKCYJNE CCN:
Księga Wyjścia 30:1–38 uczy, że dostęp do Boga jest darem, a nie zdobyczą: modlitwa wstawiennicza, okup, obmycie i namaszczenie pochodzą od Niego. W Jezusie Chrystusie wszystkie te dary zostały dane raz na zawsze każdemu, kto przez Niego przychodzi do Ojca.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

// ── 2. QUIZ: 20 PYTAŃ Z WJ 30 (zgodne z UBG) ──
const quizItems = [
  { q: '1. Do czego miał służyć ołtarz opisany na początku 30. rozdziału Księgi Wyjścia (Wj 30:1)?', a: ['Do składania całopaleń', 'Do spalania kadzidła', 'Do przechowywania tablic', 'Do obmywania kapłanów'], c: 1 },
  { q: '2. Z jakiego drewna wykonano ołtarz kadzidła (Wj 30:1)?', a: ['Z cedru libańskiego', 'Z oliwki', 'Z drewna akacjowego', 'Z cyprysu'], c: 2 },
  { q: '3. Jakie były wymiary ołtarza kadzidła (Wj 30:2)?', a: ['Łokieć długi, łokieć szeroki i dwa łokcie wysoki', 'Pięć łokci na pięć łokci i trzy wysoki', 'Dwa łokcie na łokieć i pół łokcia wysoki', 'Dziesięć łokci długi i pięć szeroki'], c: 0 },
  { q: '4. Czym pokryto ołtarz kadzidła, jego wierzch, ściany i rogi (Wj 30:3)?', a: ['Miedzią', 'Srebrem', 'Szczerym złotem', 'Skórami borsuczymi'], c: 2 },
  { q: '5. Gdzie należało postawić ołtarz kadzidła (Wj 30:6)?', a: ['Przy bramie dziedzińca', 'Przed zasłoną, za którą jest arka świadectwa', 'Obok kadzi na dziedzińcu', 'Za obozem'], c: 1 },
  { q: '6. Kiedy Aaron miał spalać wonne kadzidło na ołtarzu (Wj 30:7–8)?', a: ['Tylko w szabat', 'Raz w miesiącu przy nowiu', 'Każdego poranka i wieczorem, gdy przygotowywał i zapalał lampy', 'Tylko w Dniu Przebłagania'], c: 2 },
  { q: '7. Czego zakazano składać na ołtarzu kadzidła (Wj 30:9)?', a: ['Obcego kadzidła, całopalenia, ofiary pokarmowej i ofiary z płynów', 'Jedynie wody', 'Tylko soli', 'Niczego nie zakazano'], c: 0 },
  { q: '8. Jak często Aaron miał dokonywać przebłagania na rogach ołtarza kadzidła (Wj 30:10)?', a: ['Codziennie', 'Co tydzień', 'Raz do roku', 'Co siedem lat'], c: 2 },
  { q: '9. Co miał dać PANU każdy liczony podczas spisu, aby nie dotknęła ich plaga (Wj 30:12)?', a: ['Pierworodne jagnię', 'Okup za swą duszę', 'Dziesięcinę zboża', 'Złoty pierścień'], c: 1 },
  { q: '10. Ile wynosił okup każdego podlegającego spisowi (Wj 30:13)?', a: ['Pół sykla według sykla świątynnego', 'Trzydzieści syklów srebra', 'Jeden talent', 'Dwa sykle złota'], c: 0 },
  { q: '11. Ile ger liczył sykl według Wj 30:13?', a: ['Dziesięć ger', 'Dwadzieścia ger', 'Pięćdziesiąt ger', 'Sto ger'], c: 1 },
  { q: '12. Od jakiego wieku ofiarę dawał każdy podległy spisowi (Wj 30:14)?', a: ['Od trzynastego roku życia', 'Od dwudziestego roku życia wzwyż', 'Od trzydziestego roku życia', 'Od pięćdziesiątego roku życia'], c: 1 },
  { q: '13. Co Wj 30:15 mówi o bogatym i ubogim?', a: ['Bogaty da dwa razy więcej', 'Ubogi jest zwolniony z ofiary', 'Bogaty nie da więcej, a ubogi nie da mniej niż pół sykla', 'Każdy daje według uznania'], c: 2 },
  { q: '14. Na co przeznaczono pieniądze przebłagania (Wj 30:16)?', a: ['Na służbę Namiotu Zgromadzenia jako pamiątkę przed PANEM', 'Na zakup broni', 'Na utrzymanie Mojżesza', 'Na ucztę dla ludu'], c: 0 },
  { q: '15. Z jakiego materiału wykonano kadź do obmywania i jej podstawę (Wj 30:18)?', a: ['Ze złota', 'Ze srebra', 'Z miedzi', 'Z kamienia'], c: 2 },
  { q: '16. Gdzie postawiono kadź z wodą (Wj 30:18)?', a: ['W Miejscu Najświętszym', 'Między Namiotem Zgromadzenia a ołtarzem', 'Przy bramie obozu', 'Na górze Synaj'], c: 1 },
  { q: '17. Co Aaron i jego synowie obmywali w kadzi i dlaczego (Wj 30:19–21)?', a: ['Szaty, aby były białe', 'Naczynia ofiarne, aby lśniły', 'Ręce i nogi, aby nie pomarli', 'Twarz, aby jaśniała'], c: 2 },
  { q: '18. Które wonności wchodziły w skład świętego olejku namaszczenia (Wj 30:23–24)?', a: ['Mirra, wonny cynamon, ziele tataraku, kasja i oliwa z oliwek', 'Szafran, miód i wino', 'Kadzidło, sól i mąka', 'Aloes, nard i ocet'], c: 0 },
  { q: '19. Czego nie wolno było robić ze świętym olejkiem namaszczenia (Wj 30:32–33)?', a: ['Używać go do namaszczenia arki', 'Wylewać go na ciało człowieka i sporządzać podobnego', 'Namaszczać nim kapłanów', 'Przechowywać go w Przybytku'], c: 1 },
  { q: '20. Z jakich składników sporządzano święte kadzidło (Wj 30:34)?', a: ['Z mirry i aloesu', 'Z balsamu, onychy, wonnego galbanum i czystego kadzidła', 'Z cynamonu i kasji', 'Z cedru i hizopu'], c: 1 },
];

// ── 3. TREŚCI SEKCJI (wspólne dla HTML i TXT) ──
const STRONGS = [
  ['H4196', 'מִזְבֵּחַ (Mizbeach)', 'ołtarz — tu mały złoty ołtarz kadzidła przed zasłoną (Wj 30:1, 27)'],
  ['H7004', 'קְטֹרֶת (Qetoret)', 'kadzidło, wonny dym — obraz modlitwy wznoszącej się do Boga (Wj 30:7–8, 35)'],
  ['H8548', 'תָּמִיד (Tamid)', 'ustawiczność — kadzenie rano i wieczorem przez wszystkie pokolenia (Wj 30:8)'],
  ['H3722', 'כָּפַר (Kafar)', 'przebłagać, okryć winę — raz w roku na rogach ołtarza (Wj 30:10, 15–16)'],
  ['H3724', 'כֹּפֶר (Kofer)', 'okup, cena wykupu za duszę — pół sykla przy spisie (Wj 30:12)'],
  ['H2146', 'זִכָּרוֹן (Zikkaron)', 'pamiątka przed PANEM — srebro okupu na służbę namiotu (Wj 30:16)'],
  ['H3595', 'כִּיּוֹר (Kijjor)', 'kadź, umywalnia z miedzi między namiotem a ołtarzem (Wj 30:18, 28)'],
  ['H7364', 'רָחַץ (Rachac)', 'obmyć — ręce i nogi kapłanów przed służbą (Wj 30:19–21)'],
  ['H4888', 'מִשְׁחָה (Miszcha)', 'namaszczenie — święty olejek dla Przybytku i kapłanów (Wj 30:25, 31)'],
];

const EXEGESIS = [
  {
    roman: 'I', title: 'ZŁOTY OŁTARZ KADZIDŁA I USTAWICZNE KADZENIE (WJ 30:1–10)', points: [
      ['Ołtarz do spalania kadzidła (30:1)', 'Drugi ołtarz Przybytku nie służył do ofiar krwawych, lecz do wonnego kadzidła — obraz modlitwy (Ps 141:2).'],
      ['Drewno akacjowe (30:1)', 'Trwałe drewno pustyni, z którego zrobiono też arkę i stół — prosty materiał przemieniony przez złoto.'],
      ['Kwadratowy kształt i dwa łokcie wysokości (30:2)', 'Mały, lecz najwyższy z trzech sprzętów Miejsca Świętego — modlitwa wznosi się ponad codzienność.'],
      ['Rogi z tego samego materiału (30:2)', 'Rogi wyrażają moc; na nich dokonywano rocznego przebłagania (30:10).'],
      ['Pokrycie szczerym złotem (30:3)', 'Złoto oznacza świętość i chwałę — wszystko w bliskości zasłony jest złote.'],
      ['Złota listwa wokół (30:3)', 'Obramowanie strzeże tego, co położono na ołtarzu — kadzidło nie może się rozsypać.'],
      ['Pierścienie i drążki (30:4–5)', 'Ołtarz był przenośny: Bóg wędrował ze swoim ludem, a modlitwa towarzyszyła każdemu etapowi drogi.'],
      ['Miejsce przed zasłoną (30:6)', 'Ołtarz stał naprzeciw przebłagalni — najbliżej arki, „gdzie będę się z tobą spotykać”.'],
      ['Kadzenie rano i wieczorem (30:7–8)', 'Rytm ustawiczny (tamid) łączy kadzidło z lampami: światło i modlitwa trwają razem przez wszystkie pokolenia.'],
    ],
  },
  {
    roman: 'II', title: 'CZYSTOŚĆ KADZENIA I ROCZNE PRZEBŁAGANIE (WJ 30:9–10)', points: [
      ['Zakaz obcego kadzidła (30:9)', 'Bóg sam określa, jak się do Niego zbliżać — samowola w kulcie kosztowała życie Nadaba i Abihu (Kpł 10:1–2).'],
      ['Żadnych innych ofiar na tym ołtarzu (30:9)', 'Całopalenie, ofiara pokarmowa i z płynów miały swoje miejsce na dziedzińcu — tu tylko kadzidło.'],
      ['Przebłaganie raz do roku (30:10)', 'W Dniu Przebłagania krew ofiary za grzech dotykała rogów ołtarza (Kpł 16:18–19).'],
      ['Modlitwa potrzebuje przebłagania', 'Nawet miejsce modlitwy wymagało krwi — zbliżamy się do Boga dzięki ofierze, nie dzięki własnej zasłudze.'],
      ['„Najświętsza rzecz dla PANA” (30:10)', 'Ołtarz kadzidła należał do najświętszych sprzętów, bo stał najbliżej obecności Boga.'],
      ['Przez wszystkie pokolenia (30:8, 10)', 'Wierność modlitwy i przebłagania nie była jednorazowym zrywem, lecz stałym porządkiem życia Izraela.'],
      ['Kadzidło a modlitwa świętych', 'Obj 5:8 i 8:3–4 pokazują złote czasze kadzideł, „którymi są modlitwy świętych”.'],
      ['Zachariasz przy ołtarzu kadzidła (Łk 1:8–11)', 'Wieki później anioł ogłosił Zachariaszowi wysłuchaną modlitwę właśnie w godzinie kadzenia.'],
      ['Chrystus — wieczny Orędownik', 'Jezus zawsze żyje, aby wstawiać się za nami (Hbr 7:25; Rz 8:34).'],
    ],
  },
  {
    roman: 'III', title: 'OKUP ZA DUSZĘ — PÓŁ SYKLA DLA KAŻDEGO (WJ 30:11–16)', points: [
      ['Spis ludu (30:12)', 'Liczenie ludu należało do Boga; spis bez okupu groził plagą (por. 2 Sm 24).'],
      ['Okup za duszę (30:12)', 'Kofer to cena wykupu — życie człowieka należy do Boga i potrzebuje przebłagania.'],
      ['Pół sykla według sykla świątynnego (30:13)', 'Jedna, stała miara — sykl liczył dwadzieścia ger.'],
      ['Od dwudziestego roku życia (30:14)', 'Wiek dorosłości i zdolności do służby; każdy dorosły stawał przed Bogiem osobiście.'],
      ['Bogaty nie da więcej (30:15)', 'Bogactwo nie kupuje lepszej pozycji przed Bogiem.'],
      ['Ubogi nie da mniej (30:15)', 'Ubóstwo nie odbiera godności — każdy ma ten sam udział w przebłaganiu.'],
      ['Ofiara na przebłaganie za dusze (30:15–16)', 'Okup nie był podatkiem państwowym, lecz aktem pojednania z Bogiem.'],
      ['Srebro na służbę Namiotu (30:16)', 'Z tego srebra wykonano podstawy Przybytku (Wj 38:25–28) — przybytek stał na okupie ludu.'],
      ['Pamiątka przed PANEM (30:16)', 'Każdy kawałek srebra przypominał, że lud żyje dzięki łasce przebłagania.'],
    ],
  },
  {
    roman: 'IV', title: 'MIEDZIANA KADŹ DO OBMYWANIA (WJ 30:17–21)', points: [
      ['Kadź i podstawa z miedzi (30:18)', 'Według Wj 38:8 wykonano ją z luster kobiet służących u wejścia do namiotu.'],
      ['Między namiotem a ołtarzem (30:18)', 'Droga od ołtarza ofiary do miejsca służby prowadziła przez obmycie.'],
      ['Woda w kadzi (30:18)', 'Prosty element codzienności staje się nośnikiem świętego porządku.'],
      ['Ręce i nogi (30:19)', 'Ręce oznaczają czyny, nogi — drogę życia; oba wymagają oczyszczenia.'],
      ['Przed wejściem do namiotu (30:20)', 'Nie wchodzi się w obecność Boga z kurzem drogi.'],
      ['Przed służbą przy ołtarzu (30:20)', 'Także przy ofierze kapłan musiał być obmyty — czystość poprzedza służbę.'],
      ['„Aby nie pomarli” (30:20–21)', 'Dwukrotne ostrzeżenie pokazuje powagę świętości Boga.'],
      ['Wieczna ustawa (30:21)', 'Obowiązek obejmował Aarona i jego potomstwo przez wszystkie pokolenia.'],
      ['Obmycie w Chrystusie', 'Jezus obmywa uczniom nogi (J 13:10) i oczyszcza Kościół „obmyciem wodą przez słowo” (Ef 5:26; Hbr 10:22).'],
    ],
  },
  {
    roman: 'V', title: 'ŚWIĘTY OLEJEK NAMASZCZENIA I ŚWIĘTE KADZIDŁO (WJ 30:22–38)', points: [
      ['Najlepsze wonności (30:23)', 'Pięćset syklów mirry, po dwieście pięćdziesiąt cynamonu i tataraku — Bogu daje się to, co najlepsze.'],
      ['Kasja i hin oliwy (30:24)', 'Oliwa łączy wszystkie składniki w jedną wyborną maść.'],
      ['Dzieło zielarza (30:25)', 'Świętość nie wyklucza fachowości — olejek sporządzano z wielką starannością.'],
      ['Namaszczenie Przybytku i sprzętów (30:26–28)', 'Namiot, arka, stół, świecznik, oba ołtarze i kadź zostały oddzielone dla Boga.'],
      ['„Ktokolwiek się ich dotknie, musi być poświęcony” (30:29)', 'Świętość sprzętów wymagała czci i czystości od każdego, kto się zbliżał.'],
      ['Namaszczenie kapłanów (30:30)', 'Aaron i jego synowie zostali namaszczeni, aby sprawować urząd kapłański.'],
      ['Zakaz naśladowania olejku (30:32–33)', 'Tego, co Boże, nie wolno przerabiać na własny użytek ani wylewać na ciało zwykłego człowieka.'],
      ['Święte kadzidło z czterech wonności (30:34–36)', 'Balsam, onycha, galbanum i czyste kadzidło, dobrze mieszane, czyste i święte, kładzione przed świadectwem.'],
      ['„Nie sporządzicie dla siebie” (30:37–38)', 'Kult nie służy przyjemności człowieka; zapowiada namaszczenie Duchem, które należy do Boga (2 Kor 1:21–22; 1 J 2:20).'],
    ],
  },
];
if (EXEGESIS.reduce((s, p) => s + p.points.length, 0) !== 45) throw new Error('Egzegeza musi mieć 45 punktów');

const JESUS = [
  ['Jezus Chrystus — Arcykapłan, Który Zawsze Żyje, Aby się Wstawiać (Wj 30:7–8; Hebrajczyków 7:25)', 'Jak kadzidło płonęło przed zasłoną rano i wieczorem, tak Chrystus nieustannie wstawia się za nami przed Ojcem.'],
  ['Jezus Chrystus — Ten, Który Czyni Nasze Modlitwy Miłą Wonią (Wj 30:34–36; Objawienie 8:3–4)', 'Modlitwy świętych wznoszą się przed tron Boga jak dym kadzidła, bo przychodzą przez Niego.'],
  ['Jezus Chrystus — Okup za Wszystkich (Wj 30:12–15; 1 Tymoteusza 2:5–6; Marka 10:45)', 'Syn Człowieczy przyszedł, aby dać swoje życie na okup — tę samą cenę za bogatego i za ubogiego.'],
  ['Jezus Chrystus — Wykupił nas Nie Srebrem, lecz Krwią (Wj 30:16; 1 Piotra 1:18–19)', 'Srebro okupu było pamiątką; drogocenna krew Baranka jest rzeczywistym wykupem raz na zawsze.'],
  ['Jezus Chrystus — Ten, Który Obmywa (Wj 30:18–21; Jana 13:8–10; Hebrajczyków 10:22)', 'Przez Niego przystępujemy do Ojca z sercem oczyszczonym i ciałem obmytym czystą wodą.'],
  ['Jezus Chrystus — Pomazaniec, Który Namaszcza Duchem (Wj 30:25–30; Dzieje 10:38; 2 Koryntian 1:21–22)', 'Jezus jest Mesjaszem — Namaszczonym; w Nim także wierzący otrzymują namaszczenie i pieczęć Ducha Świętego.'],
];

const COMPARE = [
  ['Wj 30:1–6 → Hebrajczyków 9:3–4; Objawienie 8:3', 'Jak Nowy Testament opisuje złoty ołtarz kadzidła i jego bliskość tronu Boga?'],
  ['Wj 30:7–8 → Psalm 141:2; Łukasza 1:9–10', 'Co łączy godzinę kadzenia z modlitwą ludu?'],
  ['Wj 30:9 → Kapłańska 10:1–2', 'Dlaczego „obcy ogień” i obce kadzidło były tak groźne?'],
  ['Wj 30:10 → Kapłańska 16:18–19; Hebrajczyków 9:7', 'Jak roczne przebłaganie zapowiada jedną ofiarę Chrystusa?'],
  ['Wj 30:12 → 2 Samuela 24:1–15', 'Czego uczy historia spisu Dawida o powadze liczenia ludu?'],
  ['Wj 30:13–15 → Mateusza 17:24–27', 'Jak Jezus odniósł się do podatku na świątynię?'],
  ['Wj 30:15 → Dzieje 10:34; Jakuba 2:1–5', 'Co Pismo mówi o równości bogatego i ubogiego przed Bogiem?'],
  ['Wj 30:12, 16 → Marka 10:45; 1 Tymoteusza 2:6', 'Kto jest prawdziwym okupem za ludzi?'],
  ['Wj 30:16 → 1 Piotra 1:18–19', 'Dlaczego srebro i złoto nie mogą wykupić człowieka?'],
  ['Wj 30:18–21 → Jana 13:8–10; Efezjan 5:26', 'Jakie obmycie daje Chrystus swoim uczniom?'],
  ['Wj 30:25–30 → Łukasza 4:18; Dzieje 10:38', 'Jak namaszczenie kapłanów zapowiada namaszczenie Jezusa Duchem?'],
  ['Wj 30:32–38 → 2 Koryntian 1:21–22; 1 Jana 2:20, 27', 'Czym jest namaszczenie, które wierzący otrzymują od Boga?'],
];

const TRUTHS = [
  ['Moja modlitwa nie ginie w pustce', 'Jest przed Bogiem jak wonne kadzidło (Ps 141:2; Obj 8:4).'],
  ['Potrzebuję rytmu poranka i wieczoru', 'Ustawiczne kadzenie uczy mnie zaczynać i kończyć dzień z Bogiem.'],
  ['Nie zbliżam się do Boga „po swojemu”', 'Zakaz obcego kadzidła przypomina, że to Bóg wyznacza drogę — a jest nią Chrystus (J 14:6).'],
  ['Moja wartość przed Bogiem nie zależy od pieniędzy', 'Bogaty i ubogi płacili tę samą cenę — i za każdego Chrystus oddał to samo życie.'],
  ['Zostałem wykupiony drogo', 'Nie srebrem, lecz krwią Baranka — dlatego należę do Boga (1 Kor 6:20).'],
  ['Przed służbą potrzebuję obmycia', 'Wyznaję grzechy i przyjmuję oczyszczenie, zanim zabiorę się do pracy dla Boga (1 J 1:9).'],
  ['To, co święte, nie jest do mojej dyspozycji', 'Nie wykorzystuję Boga ani wiary dla własnej korzyści czy przyjemności.'],
  ['Jestem namaszczony Duchem do służby', 'Duch Święty jest pieczęcią i zadatkiem — On uzdalnia mnie do życia dla Boga.'],
];

const QUESTIONS = [
  'Jak wygląda dziś Twoje „poranne i wieczorne kadzidło” — czy masz stały czas modlitwy, czy modlisz się tylko w kryzysie?',
  'Czy wierzysz, że Jezus w tej chwili wstawia się za Tobą przed Ojcem (Hbr 7:25)? Co to zmienia w Twoim dniu?',
  'Czy w Twoim kulcie i modlitwie nie pojawiło się „obce kadzidło” — formy i motywacje, których Bóg nie oczekuje?',
  'Czy oceniasz siebie lub innych według zasobności portfela, skoro przed Bogiem każda dusza ma tę samą cenę?',
  'Co oznacza dla Ciebie zdanie: „zostałeś wykupiony nie srebrem ani złotem, lecz drogocenną krwią Chrystusa” (1 P 1:18–19)?',
  'Czy przed podjęciem służby (w kościele, w domu, w pracy) zatrzymujesz się, by przyjąć od Boga oczyszczenie?',
  'Czy nie traktujesz rzeczy świętych — Słowa, modlitwy, Bożego imienia — jak narzędzi do własnych celów?',
  'W jakiej konkretnej sprawie potrzebujesz dziś namaszczenia i mocy Ducha Świętego?',
];

const TASKS = [
  `Przeczytaj cały fragment <a href="/mojabiblia?book=EXO&chapter=30" class="text-amber-300 underline font-semibold">Wj 30:1–38</a> w przekładzie UBG oraz List do Hebrajczyków 7:23–27.`,
  'Zapamiętaj werset Wj 30:7 i przypomnij go sobie rano i wieczorem przy modlitwie.',
  'Rano wypowiedz przed Bogiem jedną prośbę i jedno podziękowanie; wieczorem wróć do nich i oddaj je Jezusowi.',
  'Przeczytaj Obj 8:3–4 i podziękuj Bogu, że Twoje modlitwy dochodzą do Jego tronu.',
  'Okaż dziś szacunek osobie, którą łatwo przeoczyć — pamiętając, że przed Bogiem każda dusza ma tę samą wartość (Wj 30:15).',
  'Rozwiąż wszystkich 20 pytań quizu z Wj 30, aby utrwalić ołtarz kadzidła, okup, kadź i święty olejek.',
  `Oznacz Dzień ${DAY_NUM} jako ukończony i podziel się tą lekcją z kimś, kto potrzebuje dziś zachęty do modlitwy.`,
];

const DECISION_P1 =
  'Trzydziesty rozdział Księgi Wyjścia pokazuje, że Bóg nie tylko pozwala się do siebie zbliżyć, ale sam przygotowuje drogę: daje miejsce modlitwy, okup za duszę, wodę obmycia i olejek namaszczenia. Nic z tego nie było ludzkim wynalazkiem — wszystko przyszło z Jego polecenia i wszystko wskazuje na Jezusa Chrystusa.';
const DECISION_P2 =
  'Podejmij dziś świadomą decyzję: przyjmij Jezusa jako swój okup i Orędownika, wróć do codziennego rytmu modlitwy rano i wieczorem oraz poproś o oczyszczenie i namaszczenie Duchem Świętym do służby w nowym tygodniu!';
const DECISION_VOW =
  '„Panie Jezu Chryste, mój Arcykapłanie i Okupie! Dziękuję Ci, że zapłaciłeś za mnie pełną cenę i że zawsze żyjesz, aby się za mną wstawiać. Oddaję Ci moje poranki i wieczory — niech moja modlitwa będzie przed Tobą jak wonne kadzidło. Obmyj mnie swoim Słowem i namaść Duchem Świętym, abym służył Ci czystym sercem!”';

const PRAYER = [
  'Wszechmogący Ojcze w niebie! Dziękujemy Ci za trzydziesty rozdział Księgi Wyjścia — za złoty ołtarz kadzidła płonący przed zasłoną, za okup za duszę równy dla każdego, za miedzianą kadź z wodą obmycia i za święty olejek namaszczenia. Dziękujemy, że słuchasz modlitw swojego ludu i przyjmujesz je jak wonne kadzidło.',
  'Przepraszamy Cię, Panie, za dni, w których nasza modlitwa gasła, za „obce kadzidło” naszych własnych pomysłów na pobożność i za każde ocenianie ludzi według bogactwa. Przepraszamy, że przystępowaliśmy do służby bez prośby o oczyszczenie.',
  'Panie Jezu Chryste, Ty jesteś naszym okupem i zawsze żyjesz, aby się za nami wstawiać. Obmyj nas swoim Słowem, namaść Duchem Świętym i spraw, aby cały ten nowy tydzień był od poranka do wieczora miłą wonią modlitwy i wdzięczności. Amen!',
];

const TOMORROW_TITLE = 'DZIEŃ 61 — BESALEEL I OHOLIAB NAPEŁNIENI DUCHEM, SZABAT JAKO ZNAK PRZYMIERZA ORAZ KAMIENNE TABLICE (Wj 31:1–18)';
const TOMORROW_TEXT =
  'Dzień 61: W trzydziestym pierwszym rozdziale Księgi Wyjścia poznamy Besaleela i Oholiaba, których Bóg napełnił swoim Duchem, mądrością i umiejętnością do budowy Przybytku, usłyszymy o szabacie jako wiecznym znaku przymierza między Bogiem a Izraelem i zobaczymy dwie kamienne tablice świadectwa zapisane palcem Bożym!';

// ── 4. TEKST LEKCJI (TXT) ──
const lessonText = `ZANIM OTWORZYSZ BIBLIĘ
Dziś jest Dzień ${DAY_NUM}: ${BOOK} ${READING}. ${THEME}

TEKST PISMA ŚWIĘTEGO (UBG — ${READING})
${verses.map((v) => `${v.number}. ${v.text}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA
${STRONGS.map(([id, orig, d]) => `• ${id} — ${orig}: ${d}.`).join('\n')}

ANALIZA EGZEGETYCZNA — 5 CZĘŚCI, 45 PUNKTÓW
${(() => { let n = 0; return EXEGESIS.map((p) => `CZĘŚĆ ${p.roman} — ${p.title}\n${p.points.map(([t, d]) => `${++n}. ${t}: ${d}`).join('\n')}`).join('\n\n'); })()}

JEZUS W CENTRUM
${JESUS.map(([t, d], i) => `${i + 1}. ${t}: ${d}`).join('\n')}

SPRAWDŹ W BIBLII
${COMPARE.map(([r, q]) => `• ${r}: ${q}`).join('\n')}

PRAWDA NA DZIŚ
${TRUTHS.map(([t, d], i) => `• ${i + 1}. ${t}: ${d}`).join('\n')}

POMYŚL
${QUESTIONS.map((q, i) => `${i + 1}. ${q}`).join('\n')}

QUIZ (20 PYTAŃ)
${quizItems.map((it) => `${it.q}\n${it.a.map((a, j) => `${'ABCD'[j]}. ${a}`).join('\n')}\nPoprawna: ${'ABCD'[it.c]}`).join('\n\n')}

TWOJA DECYZJA
${DECISION_P1}
${DECISION_P2}
${DECISION_VOW}

MODLITWA NA 29 LISTOPADA 2026 R.
${PRAYER.join('\n')}

ZADANIE NA DZIŚ
${TASKS.map((t, i) => `[ ] ${i + 1}. ${t.replace(/<[^>]+>/g, '')}`).join('\n')}

JUTRO — 30 LISTOPADA 2026 R.
${TOMORROW_TITLE}
${TOMORROW_TEXT}
`;
fs.mkdirSync(path.join(REPO, 'scripts/content'), { recursive: true });
fs.writeFileSync(path.join(REPO, `scripts/content/kc-day${DAY_NUM}-lesson.txt`), lessonText, 'utf8');
fs.writeFileSync(
  path.join(REPO, `scripts/content/pakiet-day${DAY_NUM}-5wersji.md`),
  `# PAKIET 5 WERSJI — DZIEŃ ${DAY_NUM} (${DATE_STR})\n## ${BOOK} ${READING} — ${TITLE}\n\n## WERSJA 1 (TTS)\n\n${v1TtsText}\n\n## WERSJA 2 (WWW)\n\n${v2WebText}\n\n## WERSJA 3 (SMS — archiwalnie)\n\n${v3SmsText}\n\n## WERSJA 4 (TV)\n\n${v4VideoText}\n\n## WERSJA 5 (CCN)\n\n${v5ArticleText}\n`,
  'utf8'
);

// ── 5. HTML LEKCJI (SZABLON: DZIEŃ 59) ──
const T = 'akademia/kurscodzienny/dzien-59.html';
let html = fs.readFileSync(path.join(REPO, T), 'utf8').replace(/\r\n/g, '\n');
const must = (re, rep, label) => {
  if (!re.test(html)) throw new Error(`Szablon Dnia 59: brak elementu „${label}”`);
  re.lastIndex = 0;
  html = html.replace(re, rep);
};
const esc = (s) => s.replace(/\$/g, '$$$$'); // bezpieczne dla String.replace

must(/<title>Dzień 59: [^<]+<\/title>/, esc(`<title>Dzień ${DAY_NUM}: ${TITLE} (${READING}) | Z Biblią za Pan Brat | LUMINA Bible Academy</title>`), 'title');
must(/<meta name="description" content="[^"]+"[^>]*>/, esc(`<meta name="description" content="Dzień ${DAY_NUM} Kursu Codziennego Pisma Świętego „Z Biblią za Pan Brat”. ${BOOK} ${READING}: ${SUBTITLE}" />`), 'description');
must(/<link rel="canonical" href="[^"]*"[^>]*>/, `<link rel="canonical" href="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`, 'canonical');
must(/<meta property="og:url" content="[^"]*"[^>]*>/, `<meta property="og:url" content="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`, 'og:url');
html = html.replace(/<meta property="og:title" content="[^"]*"[^>]*>/, esc(`<meta property="og:title" content="Dzień ${DAY_NUM}: ${TITLE} (${READING}) | Z Biblią za Pan Brat" />`));
must(/<meta property="og:description" content="[^"]*"[^>]*>/, esc(`<meta property="og:description" content="${SUBTITLE}" />`), 'og:description');
html = html.replace(/kc_day_59_poswiecenie_kaplanow_calopalenie\.jpg(\?v=\d+)?/g, `${IMG_FILENAME}?v=20261129`);
html = html.replace(/kurscodzienny%2Fdzien-59/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(/Z%20Bibli%C4%85%20za%20Pan%20Brat%20%E2%80%94%20Dzie%C5%84%2059[^"']+/g, encodeURIComponent(`Z Biblią za Pan Brat — Dzień ${DAY_NUM}: ${TITLE} (${READING})`));
html = html.replace(
  /Jedno kliknięcie może przypomnieć komuś, że Bóg przez ofiarę Jezusa Chrystusa otworzył żywą drogę pojednania i pragnie zamieszkać pośród swojego ludu\./,
  'Jedno kliknięcie może przypomnieć komuś, że jego modlitwa jest przed Bogiem jak wonne kadzidło, a Jezus Chrystus zawsze żyje, aby się za nim wstawiać.'
);

must(/<span class="text-amber-400 font-semibold">Dzień 59<\/span>/, `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`, 'okruszek');
must(
  /<a href="\/akademia\/kurscodzienny\/dzien-58"[\s\S]*?<\/a>\s*<span class="px-3 py-1\.5 rounded-lg bg-zinc-900\/50[\s\S]*?<\/span>\s*<\/span>/,
  `<a href="/akademia/kurscodzienny/dzien-59" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień 59</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień 61 (Poniedziałek) →</span>
        </span>`,
  'nawigacja'
);

html = html.replace(/<span>Dzień 59 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/28 LISTOPADA 2026 • SOBOTA/g, DATE_SHORT_UPPER);
must(/<h1 class="[^"]+">[\s\S]*?<\/h1>/, esc(`<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`), 'h1');
must(/<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/, esc(`<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`), 'podtytuł');
html = html.replace(/alt="Dzień 59:[^"]*"/g, esc(`alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`));
html = html.replace(/<span>Ilustracja biblijna:[^<]*<\/span>/, esc(`<span>${IMG_CAPTION}</span>`));
html = html.replace(/Czytanie: Wj 29:1–46/g, `Czytanie: ${READING}`);

const memAttr = MEMORY_VERSE_QUOTE.replace(/'/g, '’');
must(
  /<!-- WERSET PAMIĘCIOWY Z KOPIOWANIEM -->[\s\S]*?<!-- MYŚL PRZEWODNIA -->/,
  esc(`<!-- WERSET PAMIĘCIOWY Z KOPIOWANIEM -->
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
          onclick="navigator.clipboard.writeText('„${memAttr}” — ${MEMORY_REF}'); this.innerHTML = '<i class=\\'fa-solid fa-check\\'></i> Skopiowano'; setTimeout(() => this.innerHTML = '<i class=\\'fa-regular fa-copy\\'></i> Kopiuj', 2000);"
          class="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 shrink-0 min-h-[44px]"
          title="Kopiuj werset do schowka"
        >
          <i class="fa-regular fa-copy"></i>
          <span>Kopiuj</span>
        </button>
      </div>

      <!-- MYŚL PRZEWODNIA -->`),
  'werset pamięciowy'
);
must(
  /<strong class="text-brand-gold uppercase tracking-wider block mb-1">Myśl przewodnia lekcji:<\/strong>[\s\S]*?<\/div>/,
  esc(`<strong class="text-brand-gold uppercase tracking-wider block mb-1">Myśl przewodnia lekcji:</strong>\n        ${THEME}\n      </div>`),
  'myśl przewodnia'
);

html = html.replace(/<!-- LESSON BODY CONTENT[^>]*-->/, `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 29.11.2026) -->`);
must(
  /<article class="kc-card">[\s\S]*?<\/article>/,
  esc(`<article class="kc-card">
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
            Dziś jest <strong class="text-white">Dzień ${DAY_NUM}</strong>: Księga Wyjścia, <strong class="text-brand-gold">${READING}</strong>. Po poświęceniu kapłanów Bóg dopełnia wyposażenie Przybytku: złoty ołtarz kadzidła, okup za duszę, miedzianą kadź do obmywania oraz święty olejek namaszczenia i święte kadzidło.
          </p>
          <p>
            Zanim przejdziesz do komentarza, przeczytaj spokojnie trzydzieści osiem wersetów w przekładzie UBG. Zwróć uwagę na rytm kadzenia rano i wieczorem, na zdanie o bogatym i ubogim, na ostrzeżenie „aby nie pomarli” oraz na zakaz sporządzania świętego olejku i kadzidła dla siebie.
          </p>
          <a href="/mojabiblia?book=EXO&chapter=30" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 text-xs font-extrabold uppercase tracking-wider hover:from-amber-400 hover:to-amber-500 transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`),
  'zanim otworzysz'
);

html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Wj 29:1–46/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=EXO&chapter=29/g, '/mojabiblia?book=EXO&chapter=30');
html = html.replace(/\/mojabiblia\?book=EXO&amp;chapter=29/g, '/mojabiblia?book=EXO&amp;chapter=30');
must(
  /<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/,
  esc(`<div class="kc-prose-reading">\n        ${versesHtml}\n        </div>\n      </section>\n\n      <!-- KLUCZE JĘZYKOWE`),
  'tekst UBG'
);

const strongChips = STRONGS.map(
  ([id, orig, d]) => `<span class="strong-chip"><span class="strong-id">${id}</span> <span class="strong-orig">${orig}</span> — ${d}</span>`
).join('\n          ');
html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Wj 29:1–46\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(
  /Poniższe terminy hebrajskie tworzą osnowę teologiczną 29\. rozdziału Księgi Wyjścia[\s\S]*?<\/p>/,
  'Poniższe terminy hebrajskie tworzą osnowę teologiczną 30. rozdziału Księgi Wyjścia (ołtarz i kadzidło, ustawiczność, przebłaganie i okup, pamiątka, kadź i obmycie oraz święte namaszczenie):</p>'
);
must(
  /<div class="flex flex-wrap gap-2">[\s\S]*?<\/div>\s*<\/section>\s*<!-- THEOLOGICAL EXEGESIS/,
  esc(`<div class="flex flex-wrap gap-2">\n          ${strongChips}\n        </div>\n      </section>\n\n      <!-- THEOLOGICAL EXEGESIS`),
  'kody Stronga'
);

html = html.replace(/Pięć części studium Wj 29:1–46 \(45 punktów analitycznych\)/g, `Pięć części studium ${READING} (45 punktów analitycznych)`);
let pn = 0;
const exegesisHtml = EXEGESIS.map(
  (p) => `<!-- CZĘŚĆ ${p.roman} -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">${p.roman}</span>
            ${p.title}
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            ${p.points.map(([t, d]) => `<p><strong>${++pn}. ${t}:</strong> ${d}</p>`).join('\n            ')}
          </div>
        </div>`
).join('\n\n        ');
must(
  /<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/,
  esc(`<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">\n        ${exegesisHtml}\n        </div>\n      </section>\n\n      <!-- ── JEZUS W CENTRUM ── -->`),
  'egzegeza'
);

const sectionRe = (marker, icon, label, nextMarker) =>
  new RegExp(
    `(<!-- ── ${marker} ── -->\\s*<section class="kc-card">\\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\\s*<i class="fa-solid ${icon}"><\\/i>\\s*<span>${label}<\\/span>\\s*<\\/div>\\s*)[\\s\\S]*?(<\\/section>\\s*<!-- ── ${nextMarker})`
  );
const putSection = (re, body, label) => must(re, (_m, a, b) => `${a}${body}\n      ${b}`, label);

putSection(
  sectionRe('JEZUS W CENTRUM', 'fa-cross', 'Jezus w centrum', 'SPRAWDŹ W BIBLII ── -->'),
  `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Nasz Orędownik, Okup, Ten, Który Obmywa, i Pomazaniec
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          ${JESUS.map(([t, d], i) => `<p>\n            <strong>${i + 1}. ${t}:</strong> ${d}\n          </p>`).join('\n          ')}
          <div class="pt-2">
            <a href="/mojabiblia?book=EXO&chapter=30" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 text-xs font-extrabold uppercase tracking-wider hover:from-amber-400 hover:to-amber-500 transition shadow-lg min-h-[44px]">
              <i class="fa-solid fa-book-open"></i>
              <span>Czytaj ${READING}</span>
            </a>
          </div>
        </div>`,
  'Jezus w centrum'
);
putSection(
  sectionRe('SPRAWDŹ W BIBLII', 'fa-magnifying-glass', 'Porównaj wersety we własnym Piśmie Świętym', 'PRAWDA NA DZIŚ ── -->'),
  `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Sprawdź w Biblii — 12 Wersetów Porównawczych (${READING})
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
          ${COMPARE.map(([r, q]) => `<div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">${r}</strong>: ${q}</div>`).join('\n          ')}
        </div>`,
  'Sprawdź w Biblii'
);
putSection(
  sectionRe('PRAWDA NA DZIŚ', 'fa-lightbulb', 'Prawda na dziś', 'POMYŚL ── -->'),
  `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          8 Zasad Modlitwy, Okupu, Obmycia i Namaszczenia — co zmienia się w moim patrzeniu
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          ${TRUTHS.map(([t, d], i) => `<p>• <strong>${i + 1}. ${t}:</strong> ${d}</p>`).join('\n          ')}
        </div>`,
  'Prawda na dziś'
);
putSection(
  sectionRe('POMYŚL', 'fa-heart', 'Pytania do serca \\(Pomyśl\\)', 'QUIZ ── -->'),
  `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Refleksja Osobista — Spójrz w Światło Słowa (${READING})
        </h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          ${QUESTIONS.map((q, i) => `<p>${i + 1}. ${q}</p>`).join('\n          ')}
        </div>`,
  'Pomyśl'
);
html = html.replace(/20 Pytań z Wj 29 \(Sprawdź swoją wiedzę\)/g, '20 Pytań z Wj 30 (Sprawdź swoją wiedzę)');
html = html.replace(/Po przeczytaniu Wj 29/g, 'Po przeczytaniu Wj 30');
putSection(
  sectionRe('TWOJA DECYZJA', 'fa-flag-checkered', 'Twoja decyzja', 'MODLITWA ── -->'),
  `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Przyjmij Chrystusa jako Okup i Orędownika, Wróć do Rytmu Modlitwy i Poproś o Namaszczenie!
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            ${DECISION_P1}
          </p>
          <p>
            ${DECISION_P2}
          </p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">
              ${DECISION_VOW}
            </p>
          </div>
        </div>`,
  'Twoja decyzja'
);
html = html.replace(/<span>Modlitwa na 28 listopada<\/span>/g, '<span>Modlitwa na 29 listopada</span>');
must(
  /(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/,
  (_m, a, b) => `${a}<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Modlitwa o Wierność w Modlitwie, Oczyszczenie i Namaszczenie Duchem Świętym
        </h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          ${PRAYER.map((p) => `<p>\n            ${p}\n          </p>`).join('\n          ')}
        </div>\n      ${b}`,
  'Modlitwa'
);
must(
  /(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/,
  (_m, a, b) => `${a}${TASKS.map(
    (t, i) => `<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-${i + 1}" onchange="toggleTaskState(${i + 1})" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>${i + 1}. ${t}</span>
          </label>`
  ).join('\n          ')}\n        ${b}`,
  'Zadania'
);
must(
  /<!-- ── ZAPOWIEDŹ: JUTRO ── -->\s*<section class="p-6 rounded-2xl bg-\[#0E121A\][\s\S]*?<\/section>/,
  esc(`<!-- ── ZAPOWIEDŹ: JUTRO ── -->
      <section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
        <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
          JUTRO — 30 LISTOPADA 2026
        </div>
        <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
          ${TOMORROW_TITLE}
        </h3>
        <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4 font-serif">
          ${TOMORROW_TEXT}
        </p>
        <div class="flex items-center gap-3 flex-wrap">
          <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
            <span>Dostępne od północy (30 listopada 2026)</span>
          </span>
          <a href="/akademia/kurscodzienny" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-bold uppercase tracking-wider transition min-h-[44px]">
            <span>Spis wszystkich dni →</span>
          </a>
          <a href="/wspieramto" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition min-h-[44px]">
            <i class="fa-solid fa-heart"></i>
            <span>WspieramTO — Budujemy Dom + Studio CC →</span>
          </a>
        </div>
      </section>`),
  'Jutro'
);

const quizJs = `// ── QUIZ LOGIC (20 PYTAŃ Z WJ 30:1–38) ──\n    const QUIZ_DATA = ${JSON.stringify(quizItems, null, 6)};`;
must(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, esc(quizJs), 'QUIZ_DATA');
html = html.replace(/Doskonale! Znasz na wskroś 29\. rozdział Księgi Wyjścia!/g, 'Doskonale! Znasz na wskroś 30. rozdział Księgi Wyjścia!');
html = html.replace(/kc_day59_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day59'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay59/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 59 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 59 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(/new SpeechSynthesisUtterance\("[^"]+"\)/, `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE.replace(/"/g, '')} Księga Wyjścia 30:7.")`);

// Kontrola resztek Dnia 59 (poza paskiem nawigacji)
const leftovers = html
  .split('\n')
  .map((l, i) => [i + 1, l])
  .filter(([, l]) => /(Wj 29|29:45|kc_day_?59|chapter=29|POŚWIĘCENIE AARONA)/.test(l));
if (leftovers.length) {
  console.error(leftovers.slice(0, 15).map(([n, l]) => `${n}: ${l.trim().slice(0, 140)}`).join('\n'));
  throw new Error(`Pozostałości Dnia 59 w lekcji: ${leftovers.length} wierszy`);
}

// ── 6. ZAPIS PACZKI ──
fs.mkdirSync(path.join(QUEUE_DIR, 'obrazy'), { recursive: true });
fs.copyFileSync(imgFullPath, path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME));
fs.writeFileSync(path.join(QUEUE_DIR, 'lekcja.html'), html.replace(/\n/g, '\r\n'), 'utf8');

const rozwazanie = {
  id: `ref_day${DAY_NUM}_${DATE_STR}`,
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
  imageUrl: `/${IMG_REL_PATH}`,
  authorName: 'Cezary Rogowski',
  authorUid: 'admin',
  authorSlug: 'cezaryrgowski',
  publishedAt: `${DATE_STR}T00:00:00.000Z`,
  status: 'approved_l0_2026-11-29',
};
fs.writeFileSync(path.join(QUEUE_DIR, 'rozwazanie.json'), JSON.stringify(rozwazanie, null, 2), 'utf8');

const metaPath = path.join(QUEUE_DIR, 'meta.json');
const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
meta.karta = {
  tytul: `Dzień ${DAY_NUM}: ${TITLE}`,
  opis: 'Złoty ołtarz kadzidła przed zasłoną, pół sykla okupu za duszę (równe dla bogatego i ubogiego), miedziana kadź do obmywania oraz święty olejek namaszczenia i kadzidło.',
};
fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2), 'utf8');

console.log(`✅ Paczka Dnia ${DAY_NUM} gotowa: ${QUEUE_DIR} (lekcja.html, rozwazanie.json, meta.json, obrazy/${IMG_FILENAME})`);
