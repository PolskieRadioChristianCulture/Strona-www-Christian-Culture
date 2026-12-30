#!/usr/bin/env node
/**
 * Generator Dnia 91 Kursu Codziennego „Z Biblią za Pan Brat” (30 grudnia 2026 r., Środa)
 * TRZECIA KSIĘGA MOJŻESZOWA (KSIĘGA KAPŁAŃSKA) — Rozdział 21 (Kpł 21:1–24, Biblia Christian Culture BCC)
 *
 * Generuje komplet materiałów według Wytycznych GPT (12 obowiązkowych sekcji, 45 pkt egzegetycznych,
 * chrystocentryzm, studium porównawcze, 20 pytań quizu z odpowiedziami, decyzja, modlitwa, 7 zadań)
 * oraz Standardu Antigravity (pakiet 5 wersji rozważań, DOCX na Google Drive, Pulpit i do kolejki,
 * oraz paczka bufora kolejka-publikacji/kurs-codzienny/2026-12-30/).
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
const DAY_NUM = 91;
const PREV_DAY = 90;
const NEXT_DAY = 92;
const DATE_STR = '2026-12-30';
const DATE_FORMATTED = '30 GRUDNIA 2026 R. (ŚRODA)';
const DATE_SHORT_UPPER = '30 GRUDNIA 2026 • ŚRODA';
const BOOK = 'TRZECIA KSIĘGA MOJŻESZOWA';
const BOOK_SUB = 'Księga Kapłańska';
const READING = 'Kpł 21:1–24';
const TITLE = 'ŚWIĘTOŚĆ KAPŁAŃSTWA I SŁUŻBY PRZY OŁTARZU';
const SUBTITLE =
  'Powaga posługi synów Aarona, namaszczenie największego kapłana, zakaz bezczeszczenia chleba Boga, łaska stołu dla sług ze skazą oraz doskonałe Arcykapłaństwo Jezusa Mesjasza (Kpł 21:1–24; Hbr 7:26–27; 1 P 2:5, 9)';
const MEMORY_REF = 'Trzecia Księga Mojżeszowa 21:8 (BCC)';
const MEMORY_VERSE_QUOTE =
  'Uświęcisz go, gdyż to on składa chleb twojego Boga; będzie dla ciebie święty, gdyż Ja, PAN, który was uświęcam, jestem święty.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'Dwudziesty pierwszy rozdział Trzeciej Księgi Mojżeszowej (Księgi Kapłańskiej) przenosi naszą uwagę z całego ludu na tych, którzy stoją najbliżej ołtarza — na kapłanów, synów Aarona, oraz na „kapłana największego”. Bóg nie zwalnia liderów duchowych z wymagań; przeciwnie, im bliżej miejsca świętego stoi sługa, tym bardziej jego życie prywatne, żałoba, małżeństwo i rodzina świadczą o świętości Bożego imienia (w. 1–9). Kapłan największy, na którego głowę wylano olej namaszczenia, nie może nawet opuścić świątyni ani rozedrzeć szat w żałobie po ojcu i matce, bo nosi na sobie poświęcenie Boga (w. 10–15). W ostatniej części rozdziału Bóg zabrania kapłanom ze skazą cielesną przystępowania do zasłony i ołtarza, lecz natychmiast otacza ich niezwykłą troską: „Chleb swojego Boga, z najświętszych i ze świętych darów, może jeść” (Kpł 21:22, BCC) — niedoskonałość ciała nie odbiera godności przy stole Ojca! Cały rozdział otwiera się na wspaniałą prawdę Nowego Przymierza: żaden ziemski kapłan nie był wolny od słabości i śmierci, dlatego Bóg posłał nam Jezusa Mesjasza — Arcykapłana „świętego, niewinnego, nieskalanego, oddzielonego od grzeszników” (Hbr 7:26, BCC), który przez własną krew otworzył nam drogę do miejsca świętego (Hbr 9:12; 10:19–20) i uczynił z nas „królewskie kapłaństwo” (1 P 2:9; Ap 1:6, BCC)!';

const IMG_FILENAME = 'kc_day_91_swietosc_kaplanstwa_kpl_21.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2026) — Biblia Christian Culture (Kpł 21:1–24)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const bccLev21 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bcc/chapters/LEV/021.json'), 'utf8'));
if (!bccLev21.verses || bccLev21.verses.length !== 24) {
  throw new Error(`Nieoczekiwana liczba wersetów w data/bcc/chapters/LEV/021.json: ${bccLev21.verses?.length}`);
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const renderPericopeVerses = (start, end) =>
  bccLev21.verses
    .filter((v) => v.number >= start && v.number <= end)
    .map((v) => `            <p class="mb-2"><span class="verse-num">${v.number}</span>${escapeHtml(v.text.trim())}</p>`)
    .join('\n');

// ── WERSJA 1 (TTS): ZERO CYFR, ZERO ZNAKÓW MARKDOWNOWYCH ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Dziewięćdziesiąty Pierwszy

Czy zastanawiałeś się kiedyś, dlaczego w dwudziestym pierwszym rozdziale Trzeciej Księgi Mojżeszowej Bóg stawia kapłanom surowsze wymagania niż całemu ludowi, a jednocześnie kapłanowi ze skazą cielesną zapewnia z całą czułością prawo do jedzenia najświętszego chleba ze stołu Boga?

Zatrzymaj się na chwilę w ten środowy poranek, trzydziestego grudnia dwa tysiące dwudziestego szóstego roku. Zbliżamy się do końca roku i wchodzimy w dziewięćdziesiąty pierwszy dzień naszego wspólnego studium Pisma Świętego. Wczoraj w dwudziestym rozdziale widzieliśmy powagę świętego oddzielenia całego Izraela od bałwochwalstwa i okultyzmu. Dziś Pan kieruje światło wprost na tych, którzy stoją przy samym ołtarzu. Im bliżej Bożego tronu stoi sługa, tym większa jest jego odpowiedzialność za imię Boga! Tato, dziękujemy Ci, że w Jezusie Mesjaszu dałeś nam jedynego Arcykapłana bez żadnej skazy, który wprowadza nas do Twojej obecności i czyni nas żywą świątynią oraz świętym kapłaństwem!

Rozważmy dwudziesty pierwszy rozdział Księgi Kapłańskiej w trzech głębokich obrazach. Po pierwsze, w wersetach od pierwszego do dziewiątego Pan wyznacza granice dla codziennego życia i żałoby kapłanów. Kapłan nie mógł czynić się nieczystym przy obcych zmarłych, a wyjątek dotyczył jedynie najbliższej rodziny: matki, ojca, syna, córki, brata i niezamężnej siostry. Nie wolno mu było stosować pogańskich znaków rozpaczy, takich jak golenie łysiny czy nacinanie ciała, a w małżeństwie miał strzec świętości swojej posługi. Dlaczego? Ponieważ to oni składają ofiary ogniowe Pana, chleb swojego Boga, i mają reprezentować życie oraz świętość żywego Stwórcy!

Po drugie, w wersetach od dziesiątego do piętnastego staje przed nami kapłan największy, czyli arcykapłan, na którego głowę wylano olej namaszczenia. Jego służba wymagała tak całkowitego poświęcenia, że nie wolno mu było rozwichrzyć włosów ani rozedrzeć szat w znak żałoby, ani opuszczać miejsca świętego nawet z powodu śmierci ojca lub matki. W tym surowym obrazie widzimy zapowiedź Tego, który nigdy nie porzuci swego powołania — naszego wielkiego Arcykapłana, Jezusa Syna Bożego! List do Hebrajczyków mówi z zachwytem, że takiego właśnie Arcykapłana nam przystało: świętego, niewinnego, nieskalanego, oddzielonego od grzeszników i wywyższonego ponad niebiosa!

Po trzecie, w wersetach od szesnastego do dwudziestego czwartego Tora podaje przepisy o kapłanach ze skazą cielesną. Kto miał ułomność lub chorobę skóry, nie mógł zbliżać się do zasłony ani do ołtarza, aby nie osłabić widzialnego znaku doskonałości Bożego przybytku. Ale zwróć uwagę na niezwykle wzruszający werset dwudziesty drugi: chleb swojego Boga, z najświętszych i ze świętych darów, może jeść! Bóg nigdy nie odrzuca cierpiącego człowieka od wspólnoty i utrzymania przy Swoim stole! W Nowym Przymierzu Pan Jezus sam poniósł na krzyżu każdą naszą skazę i winę, rozdarł zasłonę świątyni i otworzył nam drogę nową i żywą w Swojej krwi, aby każdy wierzący mógł z czystym sumieniem służyć Bogu żywemu!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Uświęcisz go, gdyż to on składa chleb twojego Boga; będzie dla ciebie święty, gdyż Ja, PAN, który was uświęcam, jestem święty.” (Trzecia Księga Mojżeszowa, rozdział dwudziesty pierwszy, werset ósmy, Biblia Christian Culture)

Zadanie Taktyczne:
Przeczytaj dziś cały dwudziesty pierwszy rozdział Trzeciej Księgi Mojżeszowej oraz siódmy rozdział Listu do Hebrajczyków od wersetu dwudziestego czwartego do dwudziestego ósmego w przekładzie Biblia Christian Culture. Zastanów się w ciszy, gdzie Bóg powierzył Ci służbę i wpływ na innych — w domu, w pracy lub we wspólnocie — i okaż dziś serdeczną gościnność lub wsparcie komuś, kto z powodu słabości albo samotności czuje się odsunięty na bok!

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Święty PANIE, Boże nasz i Ojcze w Jezusie Mesjaszu! Dziękujemy Ci za dwudziesty pierwszy rozdział Trzeciej Księgi Mojżeszowej, który uczy nas szacunku do świętej służby i przypomina o Twojej czułej trosce dla każdego przy Twoim stole. Przepraszamy Cię za chwile lekkomyślności w służbie, za szukanie poklasku zamiast czystości serca i za wszelką obojętność wobec ludzi zmagających się ze słabością. Panie Jezu, nasz doskonały Arcykapłanie, który własną krwią wszedłeś raz na zawsze do miejsca świętego, uświęć nasze życie i uczyń nas wiernym królewskim kapłaństwem na chwałę Twojego imienia. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Wzrastaj w czystej wierze i odpowiedzialnej służbie przez sześćdziesiąt sześć miesięcy formacji w biblijnej akademii. Pamiętaj dziś, że godność sługi nie opiera się na ludzkiej bezbłędności, lecz na doskonałym Arcykapłanie, który raz na zawsze wstawia się za nami przed tronem Ojca.

Błogosławieństwo:
Niech czystość serca, pokój obecności Jezusa Mesjasza oraz łaska naszego doskonałego Arcykapłana strzegą Ciebie i całego Twojego domu przez cały ten środowy dzień. Błogosławionego dnia! Podaj dalej.`;

if (/\d/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera cyfry!');
}
if (/[*_#`]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera znaki Markdown!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 91 (30 grudnia 2026 r., Środa)
📖 Trzecia Księga Mojżeszowa (Kpł 21:1–24, BCC): Świętość Kapłaństwa i Służby przy Ołtarzu

Dlaczego Bóg stawia kapłanom w Kpł 21 wyższe wymagania niż reszcie ludu, a zarazem kapłanowi ze skazą cielesną zapewnia z całą troską: „Chleb swojego Boga, z najświętszych i ze świętych darów, może jeść” (Kpł 21:22, BCC)?

W 91. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) czytamy 21. rozdział Księgi Kapłańskiej w przekładzie Biblia Christian Culture (Kpł 21:1–24: https://polskieradio.cc/biblia-christian-culture/3-mojzeszowa/21/tekst). Odkryj 3 filary tej lekcji:
1️⃣ Świętość w życiu codziennym, żałobie i domu kapłana (Kpł 21:1–9): Kapłan składający „chleb swojego Boga” ma unikać pogańskich rytuałów żałoby (w. 5) i dbać o czystość małżeństwa (w. 7–9). W centrum brzmi obietnica: „Ja, PAN, który was uświęcam, jestem święty” (w. 8)!
2️⃣ Kapłan największy pod namaszczeniem (Kpł 21:10–15): Arcykapłan noszący „poświęcenie oleju namaszczenia” nie rozdziera szat i nie opuszcza miejsca świętego (w. 10–12). Jego niezłomna służba zapowiada Jezusa, który raz na zawsze wszedł do niebiańskiego przybytku (Hbr 9:11–12).
3️⃣ Czysty znak ołtarza, miejsce przy stole i królewskie kapłaństwo (Kpł 21:16–24 → NT): Niedoskonałość ciała wyłączała z posługi przy ołtarzu (w. 17–23), ale nie od stołu Ojca (w. 22)! W Nowym Przymierzu Jezus Mesjasz — Arcykapłan „święty, niewinny, nieskalany” (Hbr 7:26, BCC) — otworzył nam drogę przez zasłonę (Hbr 10:19–22) i uczynił z nas „królewskie kapłaństwo” (1 P 2:5, 9; Ap 1:6, BCC)!

Jezus mówi dziś do Ciebie (BCC):
• „Uświęcisz go, gdyż to on składa chleb twojego Boga; będzie dla ciebie święty, gdyż Ja, PAN, który was uświęcam, jestem święty.” (Kpł 21:8, BCC)
• „Takiego bowiem arcykapłana nam przystało: świętego, niewinnego, nieskalanego, oddzielonego od grzeszników i wywyższonego ponad niebiosa.” (Hbr 7:26, BCC)

Zadanie Taktyczne:
• Czytaj: Kpł 21:1–24 (BCC) oraz Hbr 7:24–28; Hbr 4:14–16; Hbr 9:11–14; Hbr 10:19–22; 1 P 2:4–10 i Ap 1:5–6.
• Wierz: Twoja bliskość z Bogiem nie zależy od ludzkiej doskonałości — jej fundamentem jest krew i wstawiennictwo Jezusa, naszego wiecznego Arcykapłana!
• Działaj: Szanuj i wspieraj duchowych opiekunów w modlitwie oraz okaż dziś konkretne serce osobie, która z powodu słabości lub samotności czuje się odsunięta na margines!

Studiuj pełny tekst BCC, 10 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-91

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 91 (Kpł 21:8 BCC / Hbr 7:26): „Ja, PAN, który was uświęcam, jestem święty” — powaga służby przy ołtarzu, miejsce przy stole i nasz doskonały Arcykapłan Jezus! Czytaj: polskieradio.cc/akademia/kurscodzienny/dzien-91`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi uroczysty świt na dziedzińcu Przybytku na pustyni Synaj: ołtarz z brązu, złoty świecznik i ciężka zasłona Miejsca Świętego skąpana w złotym świetle Szekiny, a obok czyste szaty kapłańskie i złote naczynie z olejem namaszczenia (Kpł 21:8, 10, 22). Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 91: ŚWIĘTOŚĆ KAPŁAŃSTWA I SŁUŻBY PRZY OŁTARZU (KPŁ 21:1–24)”.

[INTRO: BLISKOŚĆ OŁTARZA I GODNOŚĆ PRZY STOLE]
Noemi: Błogosławionej środy, trzydziestego grudnia! Witamy Was serdecznie w studiu Christian Culture TV w dziewięćdziesiątym pierwszym dniu naszej codziennej podróży „Z Biblią za Pan Brat”. Wczoraj w dwudziestym rozdziale Księgi Kapłańskiej czytaliśmy o świętości oddzielenia całego ludu przymierza. Dziś zaglądamy za dziedziniec Namiotu Spotkania — do dwudziestego pierwszego rozdziału w przekładzie Biblia Christian Culture, gdzie Bóg mówi o świętości samych kapłanów!
Sara: Witaj Noemi, witamy Was drodzy widzowie! Kpł 21 to niezwykle głęboki rozdział o przywództwie i służbie. Pokazuje dwa oblicza Bożego charakteru: z jednej strony bezkompromisową powagę wobec tych, którzy składają „chleb swojego Boga” (Kpł 21:6, 8, BCC), a z drugiej — niezwykłą troskę o kapłanów ze skazą cielesną, którym Bóg mówi: przy ołtarzu nie staniesz, ale „Chleb swojego Boga, z najświętszych i ze świętych darów, może jeść” (Kpł 21:22, BCC)!

[ANALIZA PROBLEMOWA: OD SYNÓW AARONA DO ARCYKAPŁANA]
Noemi: Spójrzmy na trzy sekcje Kpł 21! W wersetach 1–9 kapłani, synowie Aarona, mają strzec świętości nawet w żałobie i w wyborze żony: zakaz pogańskiego nacinania ciała i golenia brody (w. 5) odcina ich od kultu śmierci, a werset 8 przypomina: „Uświęcisz go, gdyż to on składa chleb twojego Boga... gdyż Ja, PAN, który was uświęcam, jestem święty” (BCC)!
Sara: W wersetach 10–15 widzimy „kapłana największego”, na którego głowę wylano olej namaszczenia. Nie wolno mu rozwichrzyć włosów, rozedrzeć szat ani wyjść z miejsca świętego nawet przy śmierci rodziców (w. 10–12)! A od wersetu 16 do 24 Tora wyłącza kapłanów ze skazą cielesną od służby przy ołtarzu i zasłonie, by symbol doskonałości przed Bogiem pozostał nienaruszony — zarazem gwarantując im pełne prawo do najświętszego chleba ze stołu PANA (w. 22)!

[SŁOWO ROZKAZU: JEZUS MESJASZ — ARCYKAPŁAN ŚWIĘTY I NIESKALANY]
Noemi: Jak te wymagania prowadzą nas prosto do Ewangelii? Każdy ziemski arcykapłan ze Starego Przymierza był człowiekiem mającym słabość i śmiertelność (Hbr 7:28). Dlatego List do Hebrajczyków 7:26–27 (BCC) ogłasza z triumfem: „Takiego bowiem arcykapłana nam przystało: świętego, niewinnego, nieskalanego, oddzielonego od grzeszników i wywyższonego ponad niebiosa... to bowiem uczynił raz na zawsze, ofiarowawszy samego siebie”!
Sara: A skoro nasz Arcykapłan Jezus Mesjasz rozdarł zasłonę Swoim ciałem (Mt 27:51; Hbr 10:19–20) i wszedł przez własną krew do miejsca świętego (Hbr 9:12), to my wszyscy — oczyszczeni Jego krwią — stajemy się „królewskim kapłaństwem” i „domem duchowym”, aby składać duchowe ofiary miłe Bogu (1 P 2:5, 9; Ap 1:6; Rz 12:1, BCC)!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jakie trzy kroki podejmiemy w tę środę, 30 grudnia?
• Czytaj: Kpł 21:1–24 (BCC) oraz Hbr 7:24–28, Hbr 9:11–14, Hbr 10:19–22 i 1 P 2:4–10.
• Wierz: To nie nasza bezbłędność daje nam przystęp do Boga, lecz jedyna ofiara Jezusa — Arcykapłana bez skazy!
• Działaj: Módl się dziś za pasterzy i liderów wiary oraz zaproś do wspólnego stołu lub rozmowy kogoś, kto czuje się słaby lub zapomniany!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się wspólnie! Święty PANIE, Boże nasz i Ojcze! Dziękujemy Ci za słowo z dwudziestego pierwszego rozdziału Księgi Kapłańskiej, które uczy nas czci dla Twojej świętości i wdzięczności za doskonałe kapłaństwo Jezusa Mesjasza. Oczyść nasze serca z powierzchownej służby i pychy, abyśmy nie bezcześcili Twojego imienia naszym postępowaniem!
Noemi: Panie Jezu, wielki Arcykapłanie, który zawsze żyjesz, by wstawiać się za nami! Przez Twoją krew przystępujemy dziś ze śmiałością do tronu łaski, oddając nasze ciała jako ofiarę żywą, świętą i miłą Bogu. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech miłosierdzie i łaska naszego Arcykapłana Jezusa Chrystusa towarzyszą Wam i Waszym rodzinom przez całą środę!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro, w ostatnim dniu roku i w dziewięćdziesiątym drugim dniu naszego kursu, otworzymy dwudziesty drugi rozdział Księgi Kapłańskiej — o szacunku dla świętych darów i ofiarach bez skazy w Kpł 22:1–33 (BCC)!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: ŚWIĘTOŚĆ KAPŁAŃSTWA I SŁUŻBY PRZY OŁTARZU (KPŁ 21:1–24, BCC) — DLACZEGO BÓG CHRONIŁ ZNAK DOSKONAŁOŚCI PRZED ZASŁONĄ I OŁTARZEM?
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 30 grudnia 2026 r.

Dwudziesty pierwszy rozdział Trzeciej Księgi Mojżeszowej (Kpł 21:1–24, Biblia Christian Culture) przenosi refleksję Kodeksu Świętości z powszechnego powołania ludu (Kpł 19–20) na szczególną odpowiedzialność kapłanów — synów Aarona i „kapłana największego”. Tora wyznacza tu jasną regułę duchowego przywództwa: im bliżej świętej obecności Boga służy człowiek, tym większa spoczywa na nim troska, by nie zbezcześcić imienia PANA.

1. Żałoba, małżeństwo i codzienna czystość kapłana (Kpł 21:1–9)
> „Uświęcisz go, gdyż to on składa chleb twojego Boga; będzie dla ciebie święty, gdyż Ja, PAN, który was uświęcam, jestem święty.” — Trzecia Księga Mojżeszowa 21:8 (BCC)

Kapłani (hebr. *kohen*, H3548) mogli okazywać żałobę wyłącznie przy najbliższych krewnych (matce, ojcu, synu, córce, bracie i niezamężnej siostrze, w. 2–3), z kategorycznym zakazem pogańskich praktyk golenia głowy, skraju brody i nacinania ciała (w. 5; por. Pwt 14:1; Ez 44:20). Ich służba polegała na składaniu „chleba swojego Boga” (*lechem Elohim*, w. 6, 8), dlatego nie mogli przez nieporządek życia rodzinnego *zbezcześcić* (*chalal*, H2490) świętego imienia PANA.

2. Kapłan największy i poświęcenie oleju namaszczenia (Kpł 21:10–15)
> „Nie wyjdzie z miejsca świętego i nie zbezcześci miejsca świętego swojego Boga, gdyż poświęcenie oleju namaszczenia jego Boga jest na nim. Ja jestem PAN.” — Trzecia Księga Mojżeszowa 21:12 (BCC)

Dla „kapłana największego” (*hakohen hagadol*, w. 10), na którego głowę wylano olej namaszczenia (*szemen hamiszcha*, H8081 / H4888), wymagania były jeszcze wyższe: nie wolno mu było rozwichrzyć włosów ani rozedrzeć szat, a nawet przy śmierci ojca i matki nie opuszczał miejsca świętego (w. 10–12). Jego osoba nosiła *nezer* (H5145) — widzialne poświęcenie i koronę służby Bożej.

3. Kapłan ze skazą cielesną przy stole Boga i wypełnienie w Mesjaszu (Kpł 21:16–24 → NT)
> „Chleb swojego Boga, z najświętszych i ze świętych darów, może jeść. Tylko do zasłony nie wejdzie i do ołtarza nie przystąpi, gdyż ma skazę, aby nie zbezcześcić Moich miejsc świętych, gdyż Ja jestem PAN, który je uświęcam.” — Trzecia Księga Mojżeszowa 21:22–23 (BCC)

Przepisy o wyłączeniu kapłanów ze skazą (*mum*, H3971; w. 17–23) od ołtarza i zasłony (*parochet*, H6532) miały charakter typologiczny: niedoskonały sługa nie mógł pełnić roli widzialnego znaku nieskazitelnego Pośrednika, lecz Bóg wyraźnie chronił jego godność i utrzymanie przy najświętszym stole (w. 22). W Nowym Testamencie zapowiedź ta osiąga pełnię w Jezusie Mesjaszu — Arcykapłanie „świętym, niewinnym, nieskalanym, oddzielonym od grzeszników” (Hbr 7:26, BCC), który własną krwią wszedł raz na zawsze do miejsca świętego (Hbr 9:12; 10:19–22) i uczynił wszystkich wierzących „królewskim kapłaństwem” składającym Bogu duchowe ofiary (1 P 2:5, 9; Ap 1:6; Rz 12:1, BCC).

📌 PODSUMOWANIE REDAKCYJNE CCN:
Trzecia Księga Mojżeszowa 21:1–24 (BCC) łączy najwyższy szacunek dla służby przed ołtarzem z czułą troską o godność słabych przy Bożym stole, wskazując wprost na doskonałe Arcykapłaństwo Jezusa Mesjasza.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/biblia-christian-culture`;

// ── QUIZ: 20 PYTAŃ Z KPŁ 21:1–24 (100% ZGODNE Z BCC, ZRÓŻNICOWANE ODPOWIEDZI) ──
const quizItems = [
  {
    q: '1. Ile wersetów liczy 21. rozdział Trzeciej Księgi Mojżeszowej (Księgi Kapłańskiej)?',
    a: ['20 wersetów', '24 wersety', '27 wersetów', '33 wersety'],
    c: 1,
    note: 'Kpł 21:1–24 liczy dokładnie 24 wersety poświęcone świętości kapłanów, kapłana największego oraz służby przy ołtarzu.',
  },
  {
    q: '2. Do kogo kieruje Bóg przepisy z Kpł 21:1 (BCC)?',
    a: [
      'Do kapłanów, synów Aarona',
      'Wyłącznie do kupców i rzemieślników w mieście',
      'Jedynie do posłańców spoza obozu',
      'Tylko do najstarszych z pokolenia Judy',
    ],
    c: 0,
    note: 'Kpł 21:1 (BCC): „PAN rzekł do Mojżesza: Powiedz kapłanom, synom Aarona...”',
  },
  {
    q: '3. Z powodu których zmarłych zwykły kapłan (syn Aarona) mógł uczynić się nieczystym według Kpł 21:2–3 (BCC)?',
    a: [
      'Z powodu każdego mieszkańca sąsiedniej wioski',
      'Wyłącznie z powodu przywódcy wojska po bitwie',
      'Z powodu najbliższych krewnych: matki, ojca, syna, córki, brata oraz niezamężnej siostry dziewicy',
      'Z powodu wszystkich członków swojego pokolenia bez wyjątku',
    ],
    c: 2,
    note: 'Kpł 21:2–3 (BCC) ogranicza kontakt kapłana ze zmarłym wyłącznie do najbliższej rodziny, w tym siostry, która nie należała do mężczyzny.',
  },
  {
    q: '4. Jakich pogańskich znaków żałoby zakazuje kapłanom werset Kpł 21:5 (BCC)?',
    a: [
      'Wspólnej modlitwy w ciszy pod namiotem',
      'Zasłonięcia twarzy szalem przed wschodem słońca',
      'Postu trwającego od rana do wieczora',
      'Robienia łysiny na głowie, golenia skraju brody oraz robienia nacięć na swoim ciele',
    ],
    c: 3,
    note: 'Kpł 21:5 (BCC) zabrania pogańskich okaleczeń i obrzędów żałobnych z szacunku dla Bożego stworzenia i służby.',
  },
  {
    q: '5. Jakim określeniem Kpł 21:6 (BCC) nazywa ofiary ogniowe PANA składane przez kapłanów?',
    a: [
      '„Chlebem swojego Boga” (hebr. lechem Elohim)',
      '„Podatkiem pokoleń”',
      '„Zwyczajem ojców z Egiptu”',
      '„Skarbem kupców pustyni”',
    ],
    c: 0,
    note: 'Kpł 21:6 (BCC): „gdyż to oni składają ofiary ogniowe PANA, chleb swojego Boga; będą więc święci.”',
  },
  {
    q: '6. Jakich kobiet nie wolno było pojąć za żonę zwykłemu kapłanowi według Kpł 21:7 (BCC)?',
    a: [
      'Kobiety pochodzącej z innego miasta w Izraelu',
      'Kobiety nierządnej, zbezczeszczonej ani odprawionej przez jej męża',
      'Kobiety pracującej przy wypieku chleba',
      'Kobiety starszej o rok od niego',
    ],
    c: 1,
    note: 'Kpł 21:7 (BCC) wymagał czystości domu kapłańskiego, „gdyż kapłan jest święty dla swojego Boga”.',
  },
  {
    q: '7. Jak brzmi uzasadnienie z wersetu pamięciowego Kpł 21:8 (BCC)?',
    a: [
      '„bo lud tak postanowił na zgromadzeniu starszych”',
      '„ponieważ namiot stoi po zachodniej stronie góry”',
      '„gdyż to on składa chleb twojego Boga; będzie dla ciebie święty, gdyż Ja, PAN, który was uświęcam, jestem święty”',
      '„aby podróż przez pustynię trwała krócej niż rok”',
    ],
    c: 2,
    note: 'Kpł 21:8 (BCC) wiąże powagę kapłana ze świętością samego PANA, który uświęca swój lud.',
  },
  {
    q: '8. Kogo bezcześciła córka kapłana, jeśli zaczęła uprawiać nierząd według Kpł 21:9 (BCC)?',
    a: [
      'Wyłącznie strażników bramy miejskiej',
      'Jedynie kupców przychodzących z północy',
      'Swoich sąsiadów z drugiego końca obozu',
      'Swojego ojca — niosącego świętą posługę przed Bogiem',
    ],
    c: 3,
    note: 'Kpł 21:9 (BCC): „Córka kapłana, jeśli zacznie uprawiać nierząd, bezcześci swojego ojca; zostanie spalona w ogniu.”',
  },
  {
    q: '9. Jak Kpł 21:10 (BCC) określa arcykapłana i znaki jego ustanowienia?',
    a: [
      '„Kapłan największy spośród swoich braci, na którego głowę wylano olej namaszczenia i którego rękę napełniono, aby nosił szaty”',
      '„Najmłodszy ze strażników namiotu”',
      '„Sędzia podróżujący po miastach Lewitów”',
      '„Pisarz prowadzący spisy plonów”',
    ],
    c: 0,
    note: 'Kpł 21:10 (BCC) opisuje namaszczenie głowy olejem oraz „napełnienie ręki” do noszenia świętych szat.',
  },
  {
    q: '10. Czego nie wolno było uczynić „kapłanowi największemu” na znak żałoby według Kpł 21:10 (BCC)?',
    a: [
      'Zjeść wieczornego posiłku w domu',
      'Rozwichrzyć włosów na głowie ani rozedrzeć swoich szat',
      'Usiąść przy studni na dziedzińcu',
      'Zapalić świecznika o zmierzchu',
    ],
    c: 1,
    note: 'Kpł 21:10 (BCC): „et-roszo lo jifra u-wgadaw lo jifrom” — nie rozwichrzy włosów na głowie i nie rozedrze swoich szat.',
  },
  {
    q: '11. Czy „kapłan największy” mógł wyjść z miejsca świętego i uczynić się nieczystym z powodu śmierci ojca lub matki według Kpł 21:11–12 (BCC)?',
    a: [
      'Tak, na trzydzieści dni żałoby poza obozem',
      'Tak, jeśli zastąpił go sąsiad z innego pokolenia',
      'Nie — nie wejdzie przy żadnym zmarłym ani nie wyjdzie z miejsca świętego, bo jest na nim poświęcenie oleju namaszczenia',
      'Tak, w każdy pierwszy dzień nowego miesiąca',
    ],
    c: 2,
    note: 'Kpł 21:11–12 (BCC) ukazuje wyłączne oddanie kapłana największego służbie w miejscu świętym.',
  },
  {
    q: '12. Jaką kobietę miał wziąć za żonę „kapłan największy” według Kpł 21:13–14 (BCC)?',
    a: [
      'Kobietę wybraną spośród sąsiednich narodów',
      'Dowolną wdowę z miasta lewickiego',
      'Kobietę odprawioną przez pierwszego męża',
      'Tylko dziewicę spośród swojego ludu',
    ],
    c: 3,
    note: 'Kpł 21:13–14 (BCC): „tylko dziewicę spośród swojego ludu weźmie za żonę”.',
  },
  {
    q: '13. Dlaczego kapłan największy nie miał bezcześcić swojego potomstwa według Kpł 21:15 (BCC)?',
    a: [
      '„gdyż Ja jestem PAN, który go uświęcam”',
      '„aby nie stracić plonów ze swojej winnicy”',
      '„ponieważ namiot miał być przeniesiony nad morze”',
      '„ze względu na układ zawarty z królami północy”',
    ],
    c: 0,
    note: 'Kpł 21:15 (BCC) kończy część o kapłanie największym pieczęcią: „gdyż Ja jestem PAN, który go uświęcam”.',
  },
  {
    q: '14. Co Kpł 21:17–21 (BCC) zarządza w sprawie mężczyzny z potomstwa Aarona, który ma skazę cielesną (hebr. mum)?',
    a: [
      'Zostaje na zawsze wykluczony z całego obozu Izraela',
      'Nie przystąpi do zasłony ani do ołtarza, aby składać ofiary ogniowe i chleb swojego Boga',
      'Musi natychmiast oddać cały swój majątek lewitom',
      'Nie wolno mu rozmawiać z nikim ze swojego pokolenia',
    ],
    c: 1,
    note: 'Kpł 21:17–21 (BCC) wyłącza kapłana ze skazą jedynie z publicznej czynności przy ołtarzu i zasłonie, zachowując symbol doskonałości ofiary.',
  },
  {
    q: '15. Jakie przykłady skaz cielesnych wymienia tekst w Kpł 21:18–20 (BCC)?',
    a: [
      'Wyłącznie brak znajomości trzech języków obcych',
      'Jedynie siwe włosy i niski wzrost powyżej pięćdziesiątego roku życia',
      'M.in. ślepotę, kulawiznę, oszpeconą twarz, złamaną nogę lub rękę, garb, bielmo na oku, świerzb czy liszaj',
      'Nierozpoznanie wszystkich ziół rosnących na Synaju',
    ],
    c: 2,
    note: 'Kpł 21:18–20 (BCC) wymienia szereg widocznych uszkodzeń i chorób ciała wykluczających z posługi bezpośrednio przy ołtarzu.',
  },
  {
    q: '16. Co niezwykle łaskawego gwarantuje kapłanowi ze skazą cielesną werset Kpł 21:22 (BCC)?',
    a: [
      'Że może po trzydziestu dniach samodzielnie rozkazać innym kapłanom',
      'Że otrzyma podwójną dziesięcinę srebra co kwartał',
      'Że zostanie zwolniony z czytania Tory',
      'Że „chleb swojego Boga, z najświętszych i ze świętych darów, może jeść”',
    ],
    c: 3,
    note: 'Kpł 21:22 (BCC) zapewnia kapłanowi ze skazą pełne utrzymanie i wspólnotę stołu przed Bogiem!',
  },
  {
    q: '17. Do jakich dwóch świętych miejsc nie mógł przystąpić kapłan ze skazą według Kpł 21:23 (BCC)?',
    a: [
      'Do zasłony (parochet) oraz do ołtarza (mizbeach), aby nie zbezcześcić Bożych miejsc świętych',
      'Do studni przy bramie oraz do spichlerza ziarna',
      'Do namiotów pokolenia Rubena oraz do rzeki Jordan',
      'Do drogi prowadzącej na górę Karmel',
    ],
    c: 0,
    note: 'Kpł 21:23 (BCC): „Tylko do zasłony nie wejdzie i do ołtarza nie przystąpi, gdyż ma skazę, aby nie zbezcześcić Moich miejsc świętych”.',
  },
  {
    q: '18. Jak List do Hebrajczyków 7:26–27 (BCC) opisuje doskonałość Jezusa jako naszego Arcykapłana w porównaniu z kapłanami Tory?',
    a: [
      'Twierdzi, że Jezus potrzebuje składać ofiary każdego ranka także za własne grzechy',
      'Ogłasza Go świętym, niewinnym, nieskalanym, oddzielonym od grzeszników, który raz na zawsze ofiarował samego siebie',
      'Uznaje Go za jednego z wielu śmiertelnych następców rodu Lewiego',
      'Zamyka Mu wstęp do niebiańskiego miejsca świętego',
    ],
    c: 1,
    note: 'Hbr 7:26–27 (BCC) ukazuje w Chrystusie spełnienie najwyższych wymagań z Kpł 21 bez żadnej ludzkiej skazy.',
  },
  {
    q: '19. Co oznacza rozdarcie zasłony i ofiara krwi Jezusa w Hbr 9:12 oraz Hbr 10:19–22 (BCC)?',
    a: [
      'Że nikt już nie ma dostępu do modlitwy przed Bogiem',
      'Że dawne ofiary ze zwierząt muszą trwać wiecznie',
      'Że przez krew Jezusa i drogę otwartą przez zasłonę mamy śmiałość wejścia do miejsc świętych z oczyszczonym sumieniem',
      'Że służba Boża należy wyłącznie do aniołów w niebie',
    ],
    c: 2,
    note: 'Hbr 10:19–20 (BCC): „Mając więc, bracia, śmiałość wejścia do miejsc świętych w krwi Jezusa, którą otworzył nam jako drogę nową i żywą przez zasłonę”.',
  },
  {
    q: '20. Jakim kapłaństwem stali się wszyscy wierzący w Jezusa Mesjasza według 1 P 2:5, 9 i Ap 1:6 (BCC)?',
    a: [
      'Widzami stojącymi na stałe daleko poza dziedzińcem',
      'Tylko milczącymi słuchaczami dawnych pieśni',
      'Ludem bez prawa do składania duchowych ofiar dziękczynienia',
      'Świętym i królewskim kapłaństwem, budowanym jako dom duchowy, aby składać duchowe ofiary miłe Bogu przez Jezusa Mesjasza',
    ],
    c: 3,
    note: '1 P 2:5, 9 (BCC) i Ap 1:6 (BCC) pokazują, że każdy odkupiony przez krew Jezusa ma zaszczyt służyć Bogu w królewskim kapłaństwie.',
  },
];

// ── PEŁNA LEKCJA TEKSTOWA (DOCX + ARCHIWUM TXT — 12 OBOWIĄZKOWYCH SEKCJI, 45 PKT EGZEGEZY) ──
const lessonDocxText = `Z BIBLIĄ ZA PAN BRAT — DZIEŃ ${DAY_NUM} (${DATE_FORMATTED})
${BOOK} (${BOOK_SUB}): ${READING} — ${TITLE}
Werset pamięciowy: ${MEMORY_VERSE}

ZANIM OTWORZYSZ BIBLIĘ — PODRÓŻ PRZEZ 66 KSIĄG PISMA ŚWIĘTEGO
Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie 66 ksiąg Pisma Świętego — rozdział po rozdziale, dzień po dniu. Dziś jest Dzień ${DAY_NUM} (${DATE_FORMATTED}): otwieramy dwudziesty pierwszy rozdział Trzeciej Księgi Mojżeszowej (${READING}, Biblia Christian Culture). Wczoraj w dwudziestym rozdziale zobaczyliśmy świętość oddzielenia całego ludu przymierza od bałwochwalstwa i okultyzmu. Dziś Pan kieruje spojrzenie w głąb dziedzińca Namiotu Spotkania — na kapłanów, synów Aarona, oraz na „kapłana największego”. Rozdział pokazuje z jednej strony wysokie wymagania wobec tych, którzy składają „chleb swojego Boga”, a z drugiej — poruszającą łaskę wobec kapłanów ze skazą cielesną, którym nie wolno stać przy ołtarzu, lecz zawsze wolno jeść chleb Bożego stołu (Kpł 21:22, BCC). Całość prowadzi prosto do Jezusa Mesjasza, Arcykapłana bez żadnej skazy, który otworzył nam zasłonę i uczynił nas królewskim kapłaństwem!

TEKST PISMA ŚWIĘTEGO — ${READING} (BIBLIA CHRISTIAN CULTURE — BCC)
${bccLev21.verses.map((v) => `${v.number} ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (KPŁ 21:1–24)
• H3548 — כֹּהֵן (kohen): kapłan — pośrednik z rodu Aarona ustanowiony do służby przed ołtarzem PANA (Kpł 21:1, 9, 10, 21).
• H5315 — נֶפֶשׁ (nefesz): dusza / osoba / ciało zmarłego — kontakt ze śmiercią niosący rytualną nieczystość sprzeczną ze służbą Boga żywego (Kpł 21:1, 11).
• H2930 — טָמֵא (tame): stać się nieczystym — rytualne oddalenie od sfery świętej (Kpł 21:1, 3, 4, 11).
• H2490 — חָלַל (chalal): zbezcześcić / sprowadzić do poziomu pospolitości — utrata świadectwa o Bożej świętości (Kpł 21:4, 6, 9, 12, 15, 23).
• H3899 / H430 — לֶחֶם אֱלֹהִים (lechem Elohim): chleb Boga — ofiary ogniowe składane PANU i wspólnota Jego stołu (Kpł 21:6, 8, 17, 21, 22).
• H6918 / H6942 — קָדוֹשׁ / קָדַשׁ (kadosz / kadasz): święty / uświęcać — Bóg jako Źródło świętości sług („Ja, PAN, który was uświęcam”, Kpł 21:8, 15, 23).
• H3548 / H1419 — הַכֹּהֵן הַגָּדוֹל (hakohen hagadol): kapłan największy — arcykapłan noszący pełnię reprezentacji Izraela przed Bogiem (Kpł 21:10).
• H8081 / H4888 — שֶׁמֶן הַמִּשְׁחָה (szemen hamiszcha): olej namaszczenia — znak wybrania i uzdolnienia przez Ducha Bożego (Kpł 21:10, 12).
• H5145 — נֵזֶר (nezer): poświęcenie / korona — widzialny znak oddania Bogu spoczywający na arcykapłanie (Kpł 21:12).
• H3971 — מוּם (mum): skaza cielesna — fizyczny brak wyłączający z posługi przy ołtarzu jako znaku doskonałości, lecz nie ze wspólnoty stołu (Kpł 21:17–23).
• H6532 / H4196 — פָּרֹכֶת / מִזְבֵּחַ (parochet / mizbeach): zasłona i ołtarz — centrum obecności i przebłagania w Przybytku (Kpł 21:23).

ANALIZA EGZEGETYCZNA & FORMACJA TEOLOGICZNA (5 CZĘŚCI, 45 PUNKTÓW)

CZĘŚĆ I. KAPŁANI, ŻAŁOBA I CODZIENNA ŚWIĘTOŚĆ PRZY SŁUŻBIE (KPŁ 21:1–6)
1. Kpł 21:1: „PAN rzekł do Mojżesza: Powiedz kapłanom, synom Aarona...” — Bóg nie kieruje tych słów przeciw kapłanom, lecz w trosce o czystość posługi, na której opierało się życie duchowe całego narodu.
2. Kpł 21:1–3: „Nikt nie uczyni się nieczystym z powodu zmarłego spośród swojego ludu, chyba że z powodu bliskiego krewnego, najbliższego mu: z powodu swojej matki, swojego ojca, swojego syna, swojej córki i swojego brata, i z powodu swojej siostry dziewicy” — Bóg pozwala kapłanowi na naturalną żałobę rodzinną, zachowując zarazem dystans wobec obcych pochówków.
3. Kpł 21:1–4: Dlaczego śmierć powodowała nieczystość rytualną (tame, H2930)? Ponieważ Bóg jest Dawcą życia, a śmierć stanowi skutek upadku i grzechu; sługa stojący w świątyni żywego Boga miał uosabiać nadzieję życia, nie kult grobów.
4. Kpł 21:4: „Jako mąż pośród swojego ludu nie uczyni się nieczystym, aby się zbezcześcić (chalal, H2490)” — przywódca duchowy nie może bezmyślnie mieszać swojego powołania ze zwyczajami tłumu, które zamazują granicę między tym, co święte, a tym, co pospolite.
5. Kpł 21:5: „Nie będą robić łysiny na swojej głowie, nie będą golić skraju swojej brody i na swoim ciele nie będą robić nacięć” — w starożytnym Kanaanie wyrywanie włosów, kaleczenie skóry i krwawe znaki na ciele należały do pogańskich rytuałów rozpaczy (por. Pwt 14:1; 1 Krl 18:28; Ez 44:20).
6. Kpł 21:5: Ciało kapłana nosi obraz Stwórcy i pieczęć przymierza; wierzący nie ma prawa niszczyć swojego ciała w imię rozpaczy, gdyż Bóg ma władzę nawet nad śmiercią!
7. Kpł 21:6: „Będą święci dla swojego Boga i nie zbezczeszczą imienia swojego Boga, gdyż to oni składają ofiary ogniowe PANA, chleb swojego Boga” — im bliżej ołtarza stoi sługa, tym bardziej jego życie staje się żywym komentarzem do imienia Boga (por. Kpł 10:3).
8. Kpł 21:6: Określenie „chleb swojego Boga” (lechem Elohim) nie oznaczało, jak w mitologiach pogańskich, że Bóg potrzebuje pożywienia; była to metafora świętej wspólnoty ołtarza i przyjmowania darów ludu przez PANA.
9. Kpł 21:1–6: Współczesna lekcja dla każdego sługi Chrystusa jest jasna: kto głosi Słowo i modli się z innymi, ten musi pilnować, by jego prywatne reakcje na stratę i emocje nie zaciemniały Ewangelii zmartwychwstania!

CZĘŚĆ II. DOM KAPŁANA, MAŁŻEŃSTWO I OBIETNICA UŚWIĘCENIA (KPŁ 21:7–9)
10. Kpł 21:7: „Nie wezmą kobiety nierządnej ani zbezczeszczonej i nie wezmą kobiety odprawionej przez jej męża, gdyż kapłan jest święty dla swojego Boga” — Tora pokazuje, że nie da się oddzielić publicznej służby przy ołtarzu od ładu i czystości własnego małżeństwa!
11. Kpł 21:7: W Nowym Testamencie zasada spójności domu i służby wraca w wymaganiach wobec nadzorców i starszych zgromadzenia: „Opiekun więc ma być nienaganny, mąż jednej żony... dobrze przewodniczący własnemu domowi” (1 Tm 3:2, 4; Tt 1:7–8, BCC).
12. Kpł 21:8: „Uświęcisz go, gdyż to on składa chleb twojego Boga; będzie dla ciebie święty” — odpowiedzialność spoczywa nie tylko na samym kapłanie, lecz także na całym ludu: zgromadzenie ma szanować powagę służby duchowej i modlić się o czystość swoich przewodników!
13. Kpł 21:8: „gdyż Ja, PAN, który was uświęcam, jestem święty” — po raz kolejny w Księdze Kapłańskiej (por. Kpł 20:8) w samym centrum nakazów wybrzmiewa obietnica łaski: to sam PAN jest naszym Uświęcicielem!
14. Kpł 21:8: Świętość sługi nigdy nie płynie z jego ludzkiej pychy ani poczucia wyższości — płynie ze wspólnoty ze Świętym Bogiem, który sam uświęca zarówno kapłana, jak i cały lud.
15. Kpł 21:9: „Córka kapłana, jeśli zacznie uprawiać nierząd, bezcześci swojego ojca” — w patriarchalnej strukturze starożytnego domu jawny grzech w rodzinie kapłańskiej uderzał w autorytet ołtarza i zaufanie ludu do świątyni.
16. Kpł 21:9: Surowe sankcje teokratyczne Starego Przymierza przypominały o śmiertelnej powadze grzechu w bliskości świątyni (por. synowie Helego w 1 Sm 2:12–17), natomiast w Nowym Przymierzu Kościół odpowiada dyscypliną miłości, wezwaniem do pokuty i odbudową w Chrystusie.
17. Kpł 21:7–9: Rodzina sługi nie jest wystawą „idealnych bezgrzesznych ludzi”, ale przestrzenią, w której łaska i uczciwość w codzienności muszą iść w parze ze słowem głoszonym w zgromadzeniu.
18. Kpł 21:8: Werset pamięciowy przypomina nam dziś, że każde prawdziwe posługiwanie zaczyna się od zdania: „PAN, który was uświęcam”.

CZĘŚĆ III. KAPŁAN NAJWIĘKSZY — NAMASZCZENIE PONAD ZIEMSKĄ ŻAŁOBĘ (KPŁ 21:10–15)
19. Kpł 21:10: „Kapłan największy spośród swoich braci, na którego głowę wylano olej namaszczenia i którego rękę napełniono, aby nosił szaty” — arcykapłan (hakohen hagadol) nosił na sobie szczególne namaszczenie (por. Wj 29:7; Ps 133:2) i święty diadem z wyrytym napisem „Święty dla PANA” (Wj 28:36–38, BCC).
20. Kpł 21:10: „nie rozwichrzy włosów na głowie i nie rozedrze swoich szat” — w przeciwieństwie do zwykłych ludzi wyrażających rozpacz przez rozpuszczenie włosów i rozdzieranie ubrań (por. Kpł 10:6), kapłan największy nie mógł rozrywać świętych szat symbolizujących jedność dwunastu pokoleń na jego sercu!
21. Kpł 21:10: Zobacz niezwykłą scenę z procesu Jezusa: ziemski arcykapłan Kajfasz w gniewie rozdarł swoje szaty (Mt 26:65), łamiąc wprost nakaz z Kpł 21:10 — w chwili, gdy stał przed Nim prawdziwy, nieskalany Arcykapłan Nowego Przymierza!
22. Kpł 21:11–12: „Nie wejdzie przy żadnym zmarłym; ani z powodu swojego ojca, ani z powodu swojej matki nie uczyni się nieczystym. Nie wyjdzie z miejsca świętego i nie zbezcześci miejsca świętego swojego Boga” — służba wstawiennictwa za całym narodem nie mogła zostać przerwana nawet w godzinie najgłębszego rodzinnego smutku!
23. Kpł 21:12: „gdyż poświęcenie (nezer, H5145) oleju namaszczenia jego Boga jest na nim. Ja jestem PAN” — kto nosi namaszczenie Boże, tego pierwszą i nadrzędną lojalnością jest obecność w miejscu świętym i wierność powierzonej misji (por. Łk 9:59–60).
24. Kpł 21:13–14: „Weźmie kobietę w jej dziewictwie. Wdowy, odprawionej, zbezczeszczonej ani nierządnicy — tych nie weźmie; tylko dziewicę spośród swojego ludu weźmie za żonę” — wymóg jeszcze ściślejszy niż dla zwykłego kapłana zapowiadał czystą i niepodzielną relację Oblubieńca Mesjasza z Jego odkupionym Kościołem (2 Kor 11:2; Ef 5:25–27).
25. Kpł 21:15: „Nie zbezcześci swojego potomstwa pośród swojego ludu, gdyż Ja jestem PAN, który go uświęcam” — ciągłość czystego kapłaństwa miała strzec kolejnych pokoleń przed skażeniem, choć historia pokazała, że każdy ziemski arcykapłan był śmiertelny i potrzebował odkupienia!
26. Kpł 21:10–15: Im wyższe powołanie w Królestwie Bożym, tym większe samoograniczenie z miłości do Pana i powierzonych dusz — duchowy autorytet nie polega na przywilejach, lecz na gotowości do ofiarnego oddania.
27. Kpł 21:10–15: Wszystkie te wymagania były jak rama wskazująca na Jednego, kto nigdy się nie splamił i nigdy nie opuścił powierzonej Mu służby zbawienia: na Jezusa Chrystusa!

CZĘŚĆ IV. SKAZA CIELESNA, ZNAK DOSKONAŁOŚCI I ŁASKA PRZY STOLE BOGA (KPŁ 21:16–24)
28. Kpł 21:16–17: „Mężczyzna z twojego potomstwa, przez ich pokolenia, który ma skazę (mum, H3971), nie zbliży się, aby składać chleb swojego Boga” — czy ten przepis oznacza, że Bóg gardził ludźmi niepełnosprawnymi? Absolutnie NIE!
29. Kpł 21:18–21: Katalog dwunastu widocznych ułomności i chorób (ślepota, kulawizna, oszpecenie twarzy, asymetria kończyn, złamanie nogi lub ręki, garb, karłowatość, bielmo na oku, świerzb, liszaj, zmiażdżone jądra) odpowiadał wymogowi z Kpł 22:19–25, gdzie również zwierzę ofiarne musiało być bez skazy.
30. Kpł 21:17–21: W całym Starym Przymierzu Przybytek i jego liturgia były „przypowieścią na tamten czas” (Hbr 9:9): ponieważ ołtarz i kapłan mieli wskazywać na doskonałego, bezgrzesznego Mesjasza, widzialne znaki przy zasłonie i ołtarzu musiały zachowywać symbol pełni i nieskazitelności.
31. Kpł 21:22: „Chleb swojego Boga, z najświętszych i ze świętych darów, może jeść” — oto jedno z najczulszych i najbardziej niespodziewanych zdań w całej Księdze Kapłańskiej!
32. Kpł 21:22: Kapłan z ułomnością cielesną NIE był uznany za nieczystego grzesznika ani wygnany z domu Bożego! Zachowywał pełną godność syna Aarona, pełne utrzymanie i dostęp do NAJŚWIĘTSZYCH darów stołu Pańskiego!
33. Kpł 21:23: „Tylko do zasłony (parochet, H6532) nie wejdzie i do ołtarza (mizbeach, H4196) nie przystąpi, gdyż ma skazę, aby nie zbezcześcić Moich miejsc świętych, gdyż Ja jestem PAN, który je uświęcam” — rozróżnienie między służbą symboliczną przed zasłoną a uczestnictwem w stole Boga uczy nas ogromnej mądrości duszpasterskiej!
34. Kpł 21:22–23: Bóg nigdy nie odrzuca cierpiących, chorych czy słabych fizycznie od Swojego stołu! Co więcej, w Nowym Testamencie to właśnie „ubodzy i kalecy, i ślepi, i chromi” są zaproszeni na wielką ucztę Królestwa (Łk 14:21), a w Chrystusie każda wewnętrzna i zewnętrzna rana zostaje objęta łaską!
35. Kpł 21:24: „Mojżesz powiedział to Aaronowi, jego synom i wszystkim synom Izraela” — standard świętości służby nie był tajemnicą zamkniętą w zakrystii; był jawnie znany całemu ludowi dla przejrzystości i ochrony wspólnoty.
36. Kpł 21:16–24: Pomiędzy rygorem znaku a czułością stołu Bóg objawia swoje serce: jest nieskończenie święty i zarazem pełen ojcowskiego miłosierdzia dla każdego słabego dziecka!

CZĘŚĆ V. CHRYSTOCENTRYZM — ARCYKAPŁAN BEZ SKAZY I KRÓLEWSKIE KAPŁAŃSTWO WIERZĄCYCH (KPŁ 21 → NOWY TESTAMENT)
37. Hbr 7:26–28: Wszystko, czego żądał Kpł 21 od kapłana największego i od sług bez skazy, a czego żaden syn Aarona nie potrafił w pełni utrzymać, spełnia się w Jezusie: „Takiego bowiem arcykapłana nam przystało: świętego, niewinnego, nieskalanego, oddzielonego od grzeszników i wywyższonego ponad niebiosa, który nie ma codziennej potrzeby, jak arcykapłani, składać ofiar najpierw za własne grzechy, potem za grzechy ludu; to bowiem uczynił raz na zawsze, ofiarowawszy samego siebie” (BCC)!
38. Hbr 4:14–16: Choć Jezus jest bez grzechu i bez skazy, nie jest zimny wobec naszych zranień: „Nie mamy bowiem arcykapłana niezdolnego współczuć naszym słabościom, lecz kuszonego we wszystkim na podobieństwo, bez grzechu. Przystępujmy więc ze śmiałością do tronu łaski, abyśmy otrzymali miłosierdzie i znaleźli łaskę ku pomocy w stosownej porze” (BCC)!
39. Hbr 9:11–14: Jak arcykapłan w Kpł 21:12 nie opuszczał miejsca świętego, tak Chrystus „przez większy i doskonalszy namiot... i przez własną krew wszedł raz na zawsze do świętych, znalazłszy wieczne odkupienie... oczyści nasze sumienie od martwych dzieł, by służyć Bogu żywemu” (BCC)!
40. Mt 27:50–51; Hbr 10:19–22: Zasłona (parochet), za którą w Kpł 21:23 nie mógł wejść człowiek ze skazą, w chwili śmierci Jezusa „rozdarła się na dwoje, od góry do dołu” (Mt 27:51, BCC)! Dziś „mając więc, bracia, śmiałość wejścia do miejsc świętych w krwi Jezusa, którą otworzył nam jako drogę nową i żywą przez zasłonę, to jest Jego ciało... przystępujmy ze szczerym sercem” (Hbr 10:19–22, BCC)!
41. Kol 1:22; Ef 5:25–27: Kto przez wiarę należy do Jezusa, jest w Nim oczyszczony z duchowych skaz: Mesjasz „pojednał w ciele Jego ciała przez śmierć, aby postawić was świętych, bez skazy i bez zarzutu przed sobą” (Kol 1:22, BCC), i przygotowuje Kościół „święty i bez skazy” (Ef 5:27, BCC)!
42. 1 P 2:4–5, 9–10: W Chrystusie kapłaństwo nie należy już tylko do jednego rodu z Lewiego: „i sami jak żywe kamienie jesteście budowani jako dom duchowy, ku świętemu kapłaństwu, aby składać duchowe ofiary, miłe Bogu przez Jezusa Mesjasza... Wy zaś jesteście rodem wybranym, królewskim kapłaństwem, narodem świętym, ludem na własność” (BCC)!
43. Ap 1:5–6; Ap 5:9–10: Pieśń odkupionych głosi na wieki chwałę Jezusa, który „uwolnił nas z naszych grzechów swoją krwią — i uczynił nas królestwem, kapłanami Bogu i swojemu Ojcu” (Ap 1:5–6, BCC)!
44. Rz 12:1–2; 2 Tm 2:20–21: Jak zatem wygląda dzisiejsza służba przy ołtarzu? Apostoł Paweł prosi: „abyście oddali swoje ciała jako ofiarę żywą, świętą, miłą Bogu — waszą rozumną służbę” (Rz 12:1, BCC), stając się „naczyniem do celów zaszczytnych, uświęconym, użytecznym dla Pana domu” (2 Tm 2:21, BCC)!
45. 1 Kor 3:16–17; 1 Kor 6:19–20: Każdy wierzący nosi teraz w sobie obecność Boga żywego jako świątynia Ducha Świętego — dlatego cześć dla Bożego imienia i czystość życia z Kpł 21:6–8 są dziś powołaniem każdego ucznia Jezusa!

JEZUS W CENTRUM — 6 WGLĄDÓW CHRYSTOCENTRYCZNYCH
1. Jezus Chrystus — Arcykapłan Święty, Niewinny i Nieskalany (Kpł 21:10–15; Hbr 7:26–27, BCC): „Takiego bowiem arcykapłana nam przystało: świętego, niewinnego, nieskalanego, oddzielonego od grzeszników i wywyższonego ponad niebiosa... to bowiem uczynił raz na zawsze, ofiarowawszy samego siebie.”
2. Jezus Chrystus — Arcykapłan Współczujący Naszym Słabościom (Kpł 21:17–22; Hbr 4:15–16, BCC): „Nie mamy bowiem arcykapłana niezdolnego współczuć naszym słabościom, lecz kuszonego we wszystkim na podobieństwo, bez grzechu. Przystępujmy więc ze śmiałością do tronu łaski.”
3. Jezus Chrystus — Pośrednik Otwierający Zasłonę Swoją Krwią (Kpł 21:23; Hbr 10:19–20, BCC): „Mając więc, bracia, śmiałość wejścia do miejsc świętych w krwi Jezusa, którą otworzył nam jako drogę nową i żywą przez zasłonę, to jest Jego ciało.”
4. Jezus Chrystus — Chleb Życia i Stół Najświętszych Darów dla Słabych (Kpł 21:22; Kol 1:22, BCC): „pojednał w ciele Jego ciała przez śmierć, aby postawić was świętych, bez skazy i bez zarzutu przed sobą.”
5. Jezus Chrystus — Oblubieniec Czyniący Zgromadzenie Świętym i Bez Skazy (Kpł 21:13–14; Ef 5:25–27, BCC): „Mesjasz umiłował zgromadzenie i wydał samego siebie za nie, aby je uświęcić, oczyściwszy obmyciem wody w słowie... aby było święte i bez skazy.”
6. Jezus Chrystus — Król Ustanawiający Nas Świętym i Królewskim Kapłaństwem (Kpł 21:6, 8; 1 P 2:5, 9; Ap 1:6, BCC): „uwolnił nas z naszych grzechów swoją krwią — i uczynił nas królestwem, kapłanami Bogu i swojemu Ojcu.”

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 21:1–4 → Kpł 10:1–3; Ez 44:25 (Świętość w bliskości Boga): Dlaczego od sług stojących blisko ołtarza Bóg wymaga szczególnej wierności wobec życia i świętości Swojego imienia?
• Kpł 21:5 → Pwt 14:1; Ez 44:20 (Zakaz pogańskich znaków żałoby): Dlaczego kapłani i synowie Boga nie mieli okaleczać ciała ani naśladować pogańskich rytuałów rozpaczy?
• Kpł 21:6, 8 → Wj 19:6; 1 P 2:5 (Chleb Boga i duchowe ofiary): Jak służba składania chleba Boga w Starym Przymierzu znajduje wypełnienie w duchowych ofiarach składanych przez Jezusa Mesjasza?
• Kpł 21:7–9 → 1 Tm 3:2–5; Tt 1:7–8 (Spójność domu i przywództwa): Dlaczego Pismo Święte łączy powagę duchowej posługi z czystością małżeństwa i troską o własny dom?
• Kpł 21:8 → Kpł 20:8; J 17:19 (PAN, który uświęca): W jaki sposób poświęcenie samego Jezusa staje się źródłem prawdziwego uświęcenia dla Jego uczniów?
• Kpł 21:10–12 → Wj 28:36–38; Wj 29:7 (Namaszczenie kapłana największego): Co symbolizował olej namaszczenia na głowie arcykapłana i złota blaszka z napisem „Święty dla PANA”?
• Kpł 21:10 → Mt 26:65; Hbr 7:26 (Rozdarte szaty Kajfasza a nieskalany Mesjasz): Jak dramatyczny kontrast między Kajfaszem a Jezusem objawia zmianę kapłaństwa?
• Kpł 21:13–14 → Ef 5:25–27 (Czysta oblubienica): Jak czystość małżeństwa kapłana największego zapowiada miłość Chrystusa do Jego Kościoła?
• Kpł 21:17–21 → Hbr 7:26–28; Hbr 9:13–14 (Skaza ludzka a doskonałość Chrystusa): Dlaczego prawo ze swoimi cieniami potrzebowało sług bez widocznej skazy, a dopiero krew Chrystusa oczyszcza sumienie?
• Kpł 21:22 → Łk 14:21; Hbr 4:15–16 (Miejsce przy stole dla słabych): Jak czułe prawo kapłana ze skazą do jedzenia najświętszego chleba zapowiada otwarty stół łaski w Ewangelii?
• Kpł 21:23 → Mt 27:51; Hbr 10:19–22 (Zasłona rozdarta z góry na dół): Co zmieniło się dla każdego wierzącego w chwili, gdy Jezus otworzył nam drogę przez zasłonę?
• Kpł 21:1–24 → Rz 12:1–2; Ap 1:5–6; Ap 5:9–10 (Królewskie kapłaństwo wierzących): Co w praktyce oznacza dziś oddawanie własnego ciała jako żywej, świętej ofiary dla Boga?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Moje podejście do służby Bogu staje się poważne i radosne: nie jestem przypadkowym widzem, lecz w Jezusie Mesjaszu należę do „królewskiego kapłaństwa” (1 P 2:9, BCC).
• 2. Im bliżej służby i odpowiedzialności duchowej stoję, tym bardziej strzegę swojej codziennej uczciwości, żałoby, relacji i domu — aby nie bezcześcić imienia Boga (Kpł 21:6–8).
• 3. Moim jedynym doskonałym Arcykapłanem nie jest żaden śmiertelny człowiek, lecz Jezus — święty, niewinny, nieskalany i zawsze żyjący, by wstawiać się za mną (Hbr 7:25–26).
• 4. Gdy przeżywam ból lub żałobę, nie szukam ucieczki w rozpaczy bez nadziei ani w pogańskich znakach — powierzam stratę Bogu życia i zmartwychwstania (Kpł 21:5; Hbr 4:15–16).
• 5. Modlę się o pastorów, duchownych i liderów służby oraz szanuję ciężar ich powołania („Uświęcisz go”, Kpł 21:8) zamiast lekkomyślnej krytyki.
• 6. Żadna moja fizyczna słabość, choroba ani ograniczenie nie wyklucza mnie ze stołu Ojca — w Chrystusie mam pełne prawo do najświętszego chleba łaski (Kpł 21:22; Kol 1:22).
• 7. Zasłona świątyni została rozdarta przez ciało Jezusa (Mt 27:51; Hbr 10:19–20) — mogę dziś przystępować ze śmiałością do tronu łaski w każdej potrzebie!
• 8. Moje ciało, słowa i codzienna praca są żywą świątynią Ducha Świętego i ofiarą miłą Bogu (Rz 12:1; 1 Kor 6:19–20).

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Czy pamiętasz na co dzień, że przez wiarę w Jezusa Mesjasza jesteś członkiem „świętego i królewskiego kapłaństwa” (1 P 2:5, 9), a Twoje życie reprezentuje imię Boga przed światem?
2. W jakiej dziedzinie Twojego życia prywatnego — rozmów, domu lub odpoczynku — Duch Święty zaprasza Cię dziś do większej spójności ze służbą przed Bogiem (Kpł 21:6–8)?
3. Czy modlisz się regularnie o duchownych, kaznodziejów i liderów wspólnot, pamiętając o wysokich wymaganiach i pokusach, jakie niesie bliskość ołtarza (Kpł 21:8; 1 Tm 3:2)?
4. Co czujesz w sercu, czytając obietnicę z Kpł 21:22, że kapłan ze skazą „chleb swojego Boga, z najświętszych i ze świętych darów, może jeść”?
5. Czy w Twojej rodzinie lub wspólnocie nie odsunąłeś czasem kogoś chorego, słabszego lub pokiereszowanego przez życie od ciepła wspólnego stołu?
6. Co zmienia w Twoich chwilach zwątpienia prawda z Hbr 7:26, że Jezus jako Arcykapłan jest całkowicie „święty, niewinny, nieskalany” i raz na zawsze złożył doskonałą ofiarę za Ciebie?
7. Czy korzystasz z otwartej drogi przez zasłonę (Hbr 10:19–22) z odwagą i szczerym sercem, czy wciąż stoisz daleko z powodu poczucia własnej niedoskonałości?
8. Jak konkretnie oddasz dziś Bogu swoje ciało, czas i decyzje jako „ofiarę żywą, świętą, miłą Bogu” (Rz 12:1) u progu zakończenia tego roku?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 21:1–24 BCC)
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
Dwudziesty pierwszy rozdział Trzeciej Księgi Mojżeszowej prowadzi nas od cieni dawnego ołtarza prosto w ramiona Jezusa Chrystusa — naszego jedynego, bezgrzesznego i współczującego Arcykapłana. On nie tylko spełnił każde wymaganie świętości z Kpł 21, ale przez Swoją krew rozdarł zasłonę i zaprosił nas — mimo wszystkich naszych ludzkich słabości — do najświętszego stołu Ojca oraz do służby w królewskim kapłaństwie!

Podejmij dziś osobistą decyzję, aby przystępować z wdzięcznością do tronu łaski, strzec czci Bożego imienia w codzienności i otaczać miłością słabszych przy wspólnym stole!

MOJA DECYZJA:
„PANIE, mój święty Boże i Ojcze! Dziękuję Ci, że nie zostawiłeś nas na zewnątrz zasłony, lecz posłałeś Jezusa Mesjasza — Arcykapłana świętego, niewinnego i nieskalanego, który jedną ofiarą otworzył mi śmiały przystęp do miejsca świętego! Wyznaję przed Tobą moje słabości i proszę: uświęcaj moje serce, dom i codzienną służbę, abym nigdy nie bezcześcił Twojego imienia i zawsze miał otwarte miejsce przy stole dla słabszych i samotnych!”

MODLITWA NA 30 GRUDNIA 2026 R.
Święty PANIE, Boże nasz i Ojcze w niebie! Dziękujemy Ci za dwudziesty pierwszy rozdział Trzeciej Księgi Mojżeszowej — za powagę świętej służby przy ołtarzu i za poruszającą troskę o każdego przy Twoim stole: „Chleb swojego Boga, z najświętszych i ze świętych darów, może jeść”.
Przepraszamy Cię za wszelką powierzchowność w wierze, za brak modlitwy o pasterzy i liderów oraz za chwile, gdy przez słabość zapominaliśmy o godności królewskiego kapłaństwa.
Panie Jezu Mesjaszu, nasz wielki Arcykapłanie bez skazy, który przez własną krew otworzyłeś drogę nową i żywą przez zasłonę, oczyść nasze sumienie od martwych dzieł i prowadź nas w tę środę do radosnej, czystej służby Bogu żywemu. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj uważnie wszystkie dwadzieścia cztery wersety Kpł 21:1–24 w przekładzie Biblia Christian Culture i zapamiętaj werset Kpł 21:8: „Uświęcisz go, gdyż to on składa chleb twojego Boga; będzie dla ciebie święty, gdyż Ja, PAN, który was uświęcam, jestem święty.”
[ ] 2. Przeczytaj Hbr 7:24–28, Hbr 4:14–16 oraz Hbr 9:11–14 (BCC), dziękując Jezusowi, że jako doskonały Arcykapłan nieustannie wstawia się za Tobą przed Ojcem.
[ ] 3. Przeczytaj Hbr 10:19–22, 1 P 2:4–10 oraz Ap 1:5–6 (BCC), prosząc Ducha Świętego o odwagę do służby w królewskim kapłaństwie wierzących.
[ ] 4. Pomódl się dziś imiennie za duchownych, pastorów i głosicieli Słowa Bożego (m.in. z parafii, wspólnoty lub radia Christian Culture), aby Bóg strzegł ich serc, rodzin i służby.
[ ] 5. Zastosuj czułość wersetu Kpł 21:22 w praktyce: napisz, zadzwoń lub zaproś do stołu osobę chorą, starszą lub czującą się na marginesie.
[ ] 6. Podziel się na WhatsAppie lub Tablicy LUMINA wersetem Kpł 21:8 lub Hbr 7:26 (BCC), przypominając znajomym o otwartej drodze do tronu łaski!
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 21 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.

JUTRO — 31 GRUDNIA 2026 R.
DZIEŃ 92 — ŚWIĘTE DARY I OFIARY BEZ SKAZY PRZED PANEM (KPŁ 22:1–33)
Jutro w ostatnim dniu roku otworzymy dwudziesty drugi rozdział Trzeciej Księgi Mojżeszowej, który uczy szacunku dla świętych darów oraz ukazuje wymóg ofiary doskonałej bez skazy — prowadzący prosto do Baranka Bożego bez skazy, Jezusa Chrystusa (Kpł 22:20–21, 32; 1 P 1:19, BCC).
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
              text: `${BOOK} (${BOOK_SUB.toUpperCase()}) • MIESIĄC 3 • DZIEŃ ${DAY_NUM}`,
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

// ── GRAFIKA DNIA 91 ──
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

// ── BUDOWANIE STRONY HTML LEKCJI DNIA 91 (STANDARD DNIA 1 + BCC + 12 SEKCJI + 45 PKT) ──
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
  <meta property="og:image" content="https://polskieradio.cc/${IMG_REL_PATH}?v=20261230" />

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
          <span>Dzień ${NEXT_DAY} (Czwartek) →</span>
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
          src="/${IMG_REL_PATH}?v=20261230"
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
              Dzień ${DAY_NUM} z 2009 • Trzecia Księga Mojżeszowa (Księga Kapłańska), rozdział 21 z 27 • Przekład: Biblia Christian Culture (BCC). Zanim zaczniesz analizę, przeczytaj w całości dwadzieścia cztery wersety o świętości kapłaństwa, namaszczeniu największego kapłana, godności słabych przy stole PANA oraz obietnicy: „Ja, PAN, który was uświęcam, jestem święty” (Kpł 21:8).
            </p>
          </div>
          <div class="flex flex-wrap gap-2 shrink-0">
            <a href="/biblia-christian-culture/3-mojzeszowa/21/tekst/" class="px-4 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] text-white text-xs font-bold transition min-h-[44px] inline-flex items-center gap-2">
              <span>Czytaj Kpł 21 (BCC)</span>
              <i class="fa-solid fa-arrow-up-right-from-square"></i>
            </a>
            <a href="/mojabiblia?book=LEV&chapter=21" class="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 text-xs font-semibold transition min-h-[44px] inline-flex items-center gap-2">
              <i class="fa-solid fa-language"></i>
              <span>Porównaj w MojaBiblia</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- TEKST PISMA ŚWIĘTEGO (BCC 24/24) -->
    <section class="kc-card" id="tekst-pisma">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-brand-line">
        <div>
          <h2 class="text-xl sm:text-2xl font-display font-bold text-white">TEKST PISMA ŚWIĘTEGO</h2>
          <p class="text-xs text-amber-300/90 font-semibold">Biblia Christian Culture (BCC) • ${READING} (24/24 wersetów)</p>
        </div>
        <a href="/biblia-christian-culture/3-mojzeszowa/21/tekst/" class="text-xs text-amber-400 hover:text-amber-300 font-serif flex items-center gap-1.5 transition min-h-[44px]">
          <span>Otwórz pełny rozdział BCC</span>
          <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
        </a>
      </div>

      <div class="kc-prose-reading space-y-5">
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Kapłani i zmarli (1–6)</h3>
${renderPericopeVerses(1, 6)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Małżeństwo kapłana i córka kapłana (7–9)</h3>
${renderPericopeVerses(7, 9)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Kapłan największy (10–15)</h3>
${renderPericopeVerses(10, 15)}
        </div>
        <div class="space-y-1.5">
          <h3 class="text-sm font-bold text-amber-300/90 uppercase tracking-wider pt-2">Kapłani ze skazą cielesną (16–24)</h3>
${renderPericopeVerses(16, 24)}
        </div>
      </div>

      <div class="mt-6 pt-4 border-t border-brand-line text-xs text-zinc-400">
        <h3 class="font-bold text-amber-300 mb-2">Klucze Językowe &amp; Kody Stronga (${READING})</h3>
        <p class="mb-3">Poniższe terminy hebrajskie tworzą osnowę teologiczną 21. rozdziału Księgi Kapłańskiej:</p>
        <div class="flex flex-wrap gap-1">
          <span class="strong-chip"><span class="strong-id">H3548</span> <span class="strong-orig">כֹּהֵן (kohen)</span> — kapłan ustanowiony do służby przed ołtarzem (w. 1, 9, 10, 21)</span>
          <span class="strong-chip"><span class="strong-id">H5315</span> <span class="strong-orig">נֶפֶשׁ (nefesz)</span> — zmarły / dusza, kontakt ze śmiercią (w. 1, 11)</span>
          <span class="strong-chip"><span class="strong-id">H2930</span> <span class="strong-orig">טָמֵא (tame)</span> — stać się nieczystym rytualnie (w. 1, 3, 4, 11)</span>
          <span class="strong-chip"><span class="strong-id">H2490</span> <span class="strong-orig">חָלַל (chalal)</span> — zbezcześcić, sprowadzić świętość do pospolitości (w. 4, 6, 9, 12, 15, 23)</span>
          <span class="strong-chip"><span class="strong-id">H3899 / H430</span> <span class="strong-orig">לֶחֶם אֱלֹהִים (lechem Elohim)</span> — chleb Boga składany na ołtarzu i jedzony w świętości (w. 6, 8, 17, 21–22)</span>
          <span class="strong-chip"><span class="strong-id">H6918 / H6942</span> <span class="strong-orig">קָדוֹשׁ / קָדַשׁ (kadosz / kadasz)</span> — święty; PAN, który uświęca (w. 6–8, 15, 23)</span>
          <span class="strong-chip"><span class="strong-id">H3548 / H1419</span> <span class="strong-orig">הַכֹּהֵן הַגָּדוֹל (hakohen hagadol)</span> — kapłan największy (arcykapłan, w. 10)</span>
          <span class="strong-chip"><span class="strong-id">H8081 / H4888</span> <span class="strong-orig">שֶׁמֶן הַמִּשְׁחָה (szemen hamiszcha)</span> — olej namaszczenia (w. 10, 12)</span>
          <span class="strong-chip"><span class="strong-id">H5145</span> <span class="strong-orig">נֵזֶר (nezer)</span> — poświęcenie / korona oddania Bogu (w. 12)</span>
          <span class="strong-chip"><span class="strong-id">H3971</span> <span class="strong-orig">מוּם (mum)</span> — skaza cielesna wyłączająca z ołtarza, nie ze stołu (w. 17–23)</span>
          <span class="strong-chip"><span class="strong-id">H6532 / H4196</span> <span class="strong-orig">פָּרֹכֶת / מִזְבֵּחַ (parochet / mizbeach)</span> — zasłona i ołtarz (w. 23)</span>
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
          KAPŁANI, ŻAŁOBA I CODZIENNA ŚWIĘTOŚĆ PRZY SŁUŻBIE (KPŁ 21:1–6)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>1. Kpł 21:1:</strong> „PAN rzekł do Mojżesza: Powiedz kapłanom, synom Aarona...” — Bóg ustanawia szczególne standardy dla sług przy ołtarzu nie po to, by ich od siebie oddalić, lecz by chronić czystość pośrednictwa całego narodu.</p>
          <p><strong>2. Kpł 21:1–3:</strong> „Nikt nie uczyni się nieczystym z powodu zmarłego spośród swojego ludu, chyba że z powodu bliskiego krewnego... swojej matki, swojego ojca, swojego syna, swojej córki i swojego brata, i swojej siostry dziewicy” — Tora szanuje naturalny ból rodzinny, wyznaczając jednocześnie granice wobec obcych pochówków.</p>
          <p><strong>3. Kpł 21:1–4:</strong> Kontakt ze zmarłym czynił nieczystym rytualnie (<em>tame</em>, H2930), ponieważ służba przed żywym Bogiem była świadectwem życia przeciw królestwu śmierci.</p>
          <p><strong>4. Kpł 21:4:</strong> „Jako mąż pośród swojego ludu nie uczyni się nieczystym, aby się zbezcześcić (<em>chalal</em>, H2490)” — duchowy przewodnik nie może ulegać obyczajom zacierającym granicę między świętością a pospolitością.</p>
          <p><strong>5. Kpł 21:5:</strong> „Nie będą robić łysiny na swojej głowie, nie będą golić skraju swojej brody i na swoim ciele nie będą robić nacięć” — zakaz odcinał Izrael od pogańskich obrzędów rozpaczy i kultu zmarłych (por. Pwt 14:1; Ez 44:20).</p>
          <p><strong>6. Kpł 21:5:</strong> Ciało kapłana nosi pieczęć Stwórcy; wierzący nawet w najgłębszej żałobie nie rani własnego ciała jak ktoś pozbawiony nadziei zmartwychwstania.</p>
          <p><strong>7. Kpł 21:6:</strong> „Będą święci dla swojego Boga i nie zbezczeszczą imienia swojego Boga, gdyż to oni składają ofiary ogniowe PANA, chleb swojego Boga” — im bliżej ołtarza stoimy, tym wyraźniej nasze postępowanie świadczy o Bożym imieniu (por. Kpł 10:3).</p>
          <p><strong>8. Kpł 21:6:</strong> Określenie „chleb swojego Boga” (<em>lechem Elohim</em>) wyrażało zaszczyt służby przy świętym stole Przymierza, a nie mitologiczne „karmienie bóstwa”.</p>
          <p><strong>9. Kpł 21:1–6:</strong> W każdej epoce sługa Boga uczy się przeżywać ludzkie straty z godnością i wiarą, by nie zaciemniać świadectwa o Bogu żywych!</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
          DOM KAPŁANA, MAŁŻEŃSTWO I OBIETNICA UŚWIĘCENIA (KPŁ 21:7–9)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>10. Kpł 21:7:</strong> „Nie wezmą kobiety nierządnej ani zbezczeszczonej i nie wezmą kobiety odprawionej przez jej męża, gdyż kapłan jest święty dla swojego Boga” — publiczna służba w świątyni nie może być oderwana od czystości życia rodzinnego.</p>
          <p><strong>11. Kpł 21:7:</strong> Ten sam fundament spójności domu wraca w Nowym Testamencie: nadzorca zgromadzenia ma być nienaganny i „dobrze przewodniczący własnemu domowi” (1 Tm 3:2, 4; Tt 1:7–8, BCC).</p>
          <p><strong>12. Kpł 21:8:</strong> „Uświęcisz go, gdyż to on składa chleb twojego Boga; będzie dla ciebie święty” — cały lud miał szanować powagę służby ołtarza i wspierać duchownych modlitwą zamiast lekkomyślnego osądu.</p>
          <p><strong>13. Kpł 21:8:</strong> „gdyż Ja, PAN, który was uświęcam, jestem święty” — w sercu wymagań ponownie brzmi obietnica łaski: to sam PAN uświęca sługę i zgromadzenie!</p>
          <p><strong>14. Kpł 21:8:</strong> Świętość przywódcy nigdy nie rodzi się z wyższości nad ludem — jej jedynym źródłem jest więź ze Świętym Bogiem.</p>
          <p><strong>15. Kpł 21:9:</strong> „Córka kapłana, jeśli zacznie uprawiać nierząd, bezcześci swojego ojca” — jawne zepsucie w domu kapłańskim podważało zaufanie całego ludu do świętości przybytku (por. 1 Sm 2:12–17).</p>
          <p><strong>16. Kpł 21:9:</strong> Surowe kary teokratyczne Starego Przymierza ukazywały ciężar grzechu przy ołtarzu; w Nowym Przymierzu Kościół stosuje dyscyplinę pasterską nastawioną na pokutę i uzdrowienie serca.</p>
          <p><strong>17. Kpł 21:7–9:</strong> Dom sługi nie ma być maską pozornej perfekcji, lecz miejscem uczciwej wiary, wierności i wzajemnego szacunku.</p>
          <p><strong>18. Kpł 21:8:</strong> Nasza codzienna wierność w domu i wspólnocie opiera się na słowie wersetu pamięciowego: „Ja, PAN, który was uświęcam, jestem święty”.</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
          KAPŁAN NAJWIĘKSZY — NAMASZCZENIE PONAD ZIEMSKĄ ŻAŁOBĘ (KPŁ 21:10–15)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>19. Kpł 21:10:</strong> „Kapłan największy spośród swoich braci, na którego głowę wylano olej namaszczenia (<em>szemen hamiszcha</em>, H8081/H4888) i którego rękę napełniono, aby nosił szaty” — arcykapłan nosił olej namaszczenia i świętą blaszkę z napisem „Święty dla PANA” (Wj 28:36–38; Wj 29:7, BCC).</p>
          <p><strong>20. Kpł 21:10:</strong> „nie rozwichrzy włosów na głowie i nie rozedrze swoich szat” — nie wolno mu było rozrywać świętych szat niosących na sercu imiona dwunastu pokoleń Izraela.</p>
          <p><strong>21. Kpł 21:10:</strong> Uderzające spełnienie: podczas sądu nad Jezusem arcykapłan Kajfasz rozdarł swoje szaty (Mt 26:65), łamiąc Kpł 21:10 w obliczu prawdziwego Arcykapłana bez skazy!</p>
          <p><strong>22. Kpł 21:11–12:</strong> „Nie wejdzie przy żadnym zmarłym; ani z powodu swojego ojca, ani z powodu swojej matki nie uczyni się nieczystym. Nie wyjdzie z miejsca świętego” — wstawiennictwo za całym ludem miało pierwszeństwo nawet przed rodzinnym pogrzebem (por. Łk 9:59–60).</p>
          <p><strong>23. Kpł 21:12:</strong> „gdyż poświęcenie (<em>nezer</em>, H5145) oleju namaszczenia jego Boga jest na nim. Ja jestem PAN” — namaszczenie Boże ustanawia najwyższą lojalność wobec miejsca świętego.</p>
          <p><strong>24. Kpł 21:13–14:</strong> „Weźmie kobietę w jej dziewictwie... tylko dziewicę spośród swojego ludu weźmie za żonę” — ten szczególny wymóg zapowiadał niepodzielną miłość Chrystusa do Jego czystej oblubienicy, Kościoła (Ef 5:25–27, BCC).</p>
          <p><strong>25. Kpł 21:15:</strong> „Nie zbezcześci swojego potomstwa pośród swojego ludu, gdyż Ja jestem PAN, który go uświęcam” — żaden śmiertelny arcykapłan nie zdołał utrzymać tej doskonałości przez wszystkie pokolenia, aż przyszedł Mesjasz!</p>
          <p><strong>26. Kpł 21:10–15:</strong> Prawdziwe przywództwo przed Bogiem mierzy się nie większą swobodą dla siebie, lecz większą dyscypliną oddania dla dobra powierzonych ludzi.</p>
          <p><strong>27. Kpł 21:10–15:</strong> Każdy rys kapłana największego wskazuje proroczo na Jezusa Chrystusa, który nigdy nie porzucił misji odkupienia!</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
          SKAZA CIELESNA, ZNAK DOSKONAŁOŚCI I ŁASKA PRZY STOLE BOGA (KPŁ 21:16–24)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>28. Kpł 21:16–17:</strong> „Mężczyzna z twojego potomstwa, przez ich pokolenia, który ma skazę (<em>mum</em>, H3971), nie zbliży się, aby składać chleb swojego Boga” — czy Bóg odrzucał tu wartość człowieka z niepełnosprawnością? Stanowczo NIE!</p>
          <p><strong>29. Kpł 21:18–21:</strong> Lista dwunastu widocznych ułomności i chorób (ślepota, kulawizna, oszpecenie, asymetria, złamania, garb, bielmo, świerzb, liszaj) odpowiadała symbolice ofiary bez skazy z Kpł 22:19–25.</p>
          <p><strong>30. Kpł 21:17–21:</strong> Ponieważ cały Przybytek był „przypowieścią na tamten czas” (Hbr 9:9) ukazującą doskonałego, bezgrzesznego Zbawiciela, widzialny znak przy ołtarzu i zasłonie miał wyrażać nieskazitelną pełnię.</p>
          <p><strong>31. Kpł 21:22:</strong> „Chleb swojego Boga, z najświętszych i ze świętych darów, może jeść” — oto jedno z najbardziej wzruszających zdań całej Księgi Kapłańskiej!</p>
          <p><strong>32. Kpł 21:22:</strong> Kapłan ze skazą cielesną NIE tracił synostwa, utrzymania ani wspólnoty stołu! Miał prawo spożywać nawet najświętsze dary przed PANEM!</p>
          <p><strong>33. Kpł 21:23:</strong> „Tylko do zasłony (<em>parochet</em>, H6532) nie wejdzie i do ołtarza (<em>mizbeach</em>, H4196) nie przystąpi, gdyż ma skazę, aby nie zbezcześcić Moich miejsc świętych” — ograniczenie dotyczyło wyłącznie symbolicznego znaku przed zasłoną, nigdy godności przy stole Ojca.</p>
          <p><strong>34. Kpł 21:22–23:</strong> W Ewangelii Chrystus zaprasza na ucztę Królestwa właśnie „ubogich i kaleczych, i ślepych, i chromych” (Łk 14:21), zdejmując poczucie odrzucenia!</p>
          <p><strong>35. Kpł 21:24:</strong> „Mojżesz powiedział to Aaronowi, jego synom i wszystkim synom Izraela” — zasady służby były jawne dla całego zgromadzenia dla przejrzystości i ochrony słabszych.</p>
          <p><strong>36. Kpł 21:16–24:</strong> Rozdział łączy majestat świętego ołtarza z czułym sercem Ojca otwierającego stół dla każdego swojego dziecka!</p>
        </div>
      </article>

      <article class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
        <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
          CHRYSTOCENTRYZM — ARCYKAPŁAN BEZ SKAZY I KRÓLEWSKIE KAPŁAŃSTWO WIERZĄCYCH (KPŁ 21 → NOWY TESTAMENT)
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed pl-2 border-l border-brand-gold/30">
          <p><strong>37. Hbr 7:26–28:</strong> „Takiego bowiem arcykapłana nam przystało: świętego, niewinnego, nieskalanego, oddzielonego od grzeszników i wywyższonego ponad niebiosa... to bowiem uczynił raz na zawsze, ofiarowawszy samego siebie” (BCC) — Jezus Mesjasz wypełnia Kpł 21 bez żadnej ludzkiej słabości!</p>
          <p><strong>38. Hbr 4:14–16:</strong> Choć bez grzechu, nasz Arcykapłan zna nasze cierpienia: „Nie mamy bowiem arcykapłana niezdolnego współczuć naszym słabościom, lecz kuszonego we wszystkim na podobieństwo, bez grzechu. Przystępujmy więc ze śmiałością do tronu łaski” (BCC)!</p>
          <p><strong>39. Hbr 9:11–14:</strong> Jezus „przez własną krew wszedł raz na zawsze do świętych, znalazłszy wieczne odkupienie”, aby oczyścić nasze sumienie od martwych dzieł do służby Bogu żywemu (BCC)!</p>
          <p><strong>40. Mt 27:50–51; Hbr 10:19–22:</strong> Zasłona (<em>parochet</em>), za którą w Kpł 21:23 nie wchodził nikt ze skazą, rozdarła się przy śmierci Jezusa! Dziś mamy „śmiałość wejścia do miejsc świętych w krwi Jezusa, którą otworzył nam jako drogę nową i żywą przez zasłonę, to jest Jego ciało” (Hbr 10:19–20, BCC)!</p>
          <p><strong>41. Kol 1:22; Ef 5:25–27:</strong> W Chrystusie każda duchowa skaza zostaje usunięta: Bóg „pojednał w ciele Jego ciała przez śmierć, aby postawić was świętych, bez skazy i bez zarzutu przed sobą” (Kol 1:22, BCC)!</p>
          <p><strong>42. 1 P 2:4–5, 9–10:</strong> Wszyscy wierzący zostają budowani „jako dom duchowy, ku świętemu kapłaństwu, aby składać duchowe ofiary, miłe Bogu przez Jezusa Mesjasza... Wy zaś jesteście rodem wybranym, królewskim kapłaństwem, narodem świętym, ludem na własność” (BCC)!</p>
          <p><strong>43. Ap 1:5–6; Ap 5:9–10:</strong> Chrystus „uwolnił nas z naszych grzechów swoją krwią — i uczynił nas królestwem, kapłanami Bogu i swojemu Ojcu” (Ap 1:5–6, BCC)!</p>
          <p><strong>44. Rz 12:1–2; 2 Tm 2:20–21:</strong> Codzienna służba królewskiego kapłaństwa polega na oddaniu swoich ciał „jako ofiary żywej, świętej, miłej Bogu” oraz oczyszczeniu siebie na „naczynie do celów zaszczytnych, uświęcone, użyteczne dla Pana domu” (BCC)!</p>
          <p><strong>45. 1 Kor 3:16–17; 1 Kor 6:19–20:</strong> Jesteśmy świątynią Ducha Świętego i zostaliśmy kupieni za cenę krwi Mesjasza — dlatego świętość z Kpł 21:6–8 staje się radosnym stylem życia każdego ucznia Jezusa!</p>
        </div>
      </article>
    </section>

    <!-- JEZUS W CENTRUM -->
    <section class="kc-card border-amber-500/25">
      <h2 class="text-2xl font-display font-bold text-amber-300 mb-4">Jezus w centrum — 6 wglądów chrystocentrycznych</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-zinc-200 leading-relaxed">
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">1. Arcykapłan święty, niewinny i nieskalany (Kpł 21:10–15)</strong>
          „Takiego bowiem arcykapłana nam przystało: świętego, niewinnego, nieskalanego, oddzielonego od grzeszników i wywyższonego ponad niebiosa.” <span class="text-zinc-400">(Hbr 7:26, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">2. Arcykapłan współczujący naszym słabościom (Kpł 21:17–22)</strong>
          „Nie mamy bowiem arcykapłana niezdolnego współczuć naszym słabościom, lecz kuszonego we wszystkim na podobieństwo, bez grzechu. Przystępujmy więc ze śmiałością do tronu łaski.” <span class="text-zinc-400">(Hbr 4:15–16, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">3. Pośrednik otwierający zasłonę Swoją krwią (Kpł 21:23)</strong>
          „Mając więc, bracia, śmiałość wejścia do miejsc świętych w krwi Jezusa, którą otworzył nam jako drogę nową i żywą przez zasłonę, to jest Jego ciało.” <span class="text-zinc-400">(Hbr 10:19–20, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">4. Pojednanie stawiające nas bez skazy przed Bogiem (Kpł 21:22)</strong>
          „teraz zaś pojednał w ciele Jego ciała przez śmierć, aby postawić was świętych, bez skazy i bez zarzutu przed sobą.” <span class="text-zinc-400">(Kol 1:22, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">5. Oblubieniec oczyszczający zgromadzenie Słowem (Kpł 21:13–14)</strong>
          „Mesjasz umiłował zgromadzenie i wydał samego siebie za nie, aby je uświęcić, oczyściwszy obmyciem wody w słowie... aby było święte i bez skazy.” <span class="text-zinc-400">(Ef 5:25–27, BCC)</span>
        </div>
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-brand-line">
          <strong class="text-amber-300 block mb-1">6. Król ustanawiający z nas królewskie kapłaństwo (Kpł 21:6, 8)</strong>
          „Temu, który nas miłuje i uwolnił nas z naszych grzechów swoją krwią — i uczynił nas królestwem, kapłanami Bogu i swojemu Ojcu — Jemu chwała i moc na wieki wieków.” <span class="text-zinc-400">(Ap 1:5–6, BCC; por. 1 P 2:5, 9)</span>
        </div>
      </div>
    </section>

    <!-- SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE -->
    <section class="kc-card">
      <div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">
        <i class="fa-solid fa-magnifying-glass"></i>
        <span>Porównaj wersety we własnym Piśmie Świętym</span>
      </div>
      <h2 class="text-xl sm:text-2xl font-display font-bold text-white mb-4">
        Sprawdź w Biblii — 12 Wersetów Porównawczych (Kpł 21:1–24)
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 21:1–4 → Kpł 10:1–3; Ez 44:25 (Świętość w bliskości Boga)</strong>: Dlaczego od sług stojących blisko ołtarza Bóg wymaga szczególnej wierności wobec życia i Swojego imienia?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 21:5 → Pwt 14:1; Ez 44:20 (Zakaz pogańskich znaków żałoby)</strong>: Dlaczego synowie Boga nie mieli okaleczać ciała ani naśladować pogańskich rytuałów rozpaczy?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 21:6, 8 → Wj 19:6; 1 P 2:5 (Chleb Boga i duchowe ofiary)</strong>: Jak składanie chleba Boga w Torze znajduje wypełnienie w duchowych ofiarach składanych przez Jezusa Mesjasza?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 21:7–9 → 1 Tm 3:2–5; Tt 1:7–8 (Spójność domu i posługi)</strong>: Dlaczego Pismo Święte łączy duchową posługę z czystością małżeństwa i troską o własny dom?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 21:8 → Kpł 20:8; J 17:19 (PAN, który uświęca)</strong>: W jaki sposób poświęcenie samego Jezusa staje się źródłem prawdziwego uświęcenia dla Jego uczniów?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 21:10–12 → Wj 28:36–38; Wj 29:7 (Namaszczenie kapłana największego)</strong>: Co symbolizował olej namaszczenia na głowie arcykapłana i napis „Święty dla PANA”?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 21:10 → Mt 26:65; Hbr 7:26 (Rozdarte szaty Kajfasza a Mesjasz)</strong>: Jak kontrast między Kajfaszem a Jezusem objawia przejście do doskonałego kapłaństwa?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 21:13–14 → Ef 5:25–27 (Czysta oblubienica)</strong>: Jak wymaganie czystego małżeństwa arcykapłana zapowiada miłość Chrystusa do Jego Kościoła?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 21:17–21 → Hbr 7:26–28; Hbr 9:13–14 (Znak doskonałości a krew Chrystusa)</strong>: Dlaczego cienie prawa potrzebowały symbolu bez skazy, a krew Chrystusa oczyszcza sumienie?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 21:22 → Łk 14:21; Hbr 4:15–16 (Miejsce przy stole dla słabych)</strong>: Jak prawo kapłana ze skazą do jedzenia najświętszego chleba zapowiada otwarty stół łaski w Ewangelii?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 21:23 → Mt 27:51; Hbr 10:19–22 (Zasłona rozdarta z góry na dół)</strong>: Co zmieniło się dla każdego wierzącego, gdy Jezus otworzył drogę przez zasłonę?</div>
        <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 21:1–24 → Rz 12:1–2; Ap 1:5–6 (Królewskie kapłaństwo wierzących)</strong>: Co oznacza dziś oddawanie własnego ciała jako żywej, świętej i miłej ofiary Bogu?</div>
      </div>
    </section>

    <!-- PRAWDA NA DZIŚ -->
    <section class="kc-card">
      <h2 class="text-2xl font-display font-bold text-white mb-4">Prawda na dziś — 8 zasad (co zmienia się w moim patrzeniu)</h2>
      <ul class="space-y-2.5 text-sm sm:text-base text-zinc-200 list-disc list-inside font-serif">
        <li>Moje spojrzenie na służbę Bogu staje się poważne i wdzięczne: w Jezusie Mesjaszu należę do „królewskiego kapłaństwa” (1 P 2:9, BCC).</li>
        <li>Im bliżej odpowiedzialności duchowej stoję, tym bardziej strzegę spójności domu, relacji i słów, aby nie bezcześcić imienia Boga (Kpł 21:6–8).</li>
        <li>Moim jedynym doskonałym Arcykapłanem nie jest żaden śmiertelny człowiek, lecz Jezus — święty, niewinny, nieskalany i zawsze żyjący, by wstawiać się za mną (Hbr 7:25–26).</li>
        <li>W bólu i żałobie nie szukam ucieczki w rozpaczy bez nadziei — powierzam stratę Bogu życia i zmartwychwstania (Kpł 21:5; Hbr 4:15–16).</li>
        <li>Modlę się o pasterzy, duchownych i liderów służby oraz szanuję ciężar ich powołania („Uświęcisz go”, Kpł 21:8) zamiast lekkomyślnego krytykanctwa.</li>
        <li>Żadna moja fizyczna słabość, choroba ani ograniczenie nie wyklucza mnie ze stołu Ojca — w Chrystusie mam pełne prawo do najświętszego chleba łaski (Kpł 21:22; Kol 1:22).</li>
        <li>Zasłona świątyni została rozdarta przez ciało Jezusa (Mt 27:51; Hbr 10:19–20) — mogę dziś przystępować ze śmiałością do tronu łaski w każdej potrzebie!</li>
        <li>Moje ciało, słowa i codzienna praca są żywą świątynią Ducha Świętego i ofiarą miłą Bogu (Rz 12:1; 1 Kor 6:19–20).</li>
      </ul>
    </section>

    <!-- PYTANIA DO SERCA -->
    <section class="kc-card">
      <h2 class="text-2xl font-display font-bold text-white mb-4">Pomyśl — 8 pytań do serca</h2>
      <ol class="space-y-3 text-sm sm:text-base text-zinc-200 list-decimal list-inside font-serif">
        <li>Czy pamiętasz na co dzień, że przez wiarę w Jezusa jesteś częścią „świętego i królewskiego kapłaństwa” (1 P 2:5, 9), a Twoje życie reprezentuje imię Boga?</li>
        <li>W jakiej dziedzinie Twojego życia prywatnego — rozmów, domu lub odpoczynku — Duch Święty zaprasza Cię dziś do większej spójności ze służbą przed Bogiem (Kpł 21:6–8)?</li>
        <li>Czy modlisz się regularnie o duchownych, kaznodziejów i liderów wspólnot, pamiętając o ciężarze odpowiedzialności przed ołtarzem (Kpł 21:8; 1 Tm 3:2)?</li>
        <li>Co porusza Cię w obietnicy z Kpł 21:22, że kapłan ze skazą „chleb swojego Boga, z najświętszych i ze świętych darów, może jeść”?</li>
        <li>Czy w Twojej rodzinie lub wspólnocie nie odsunąłeś czasem kogoś chorego, starszego lub pokiereszowanego przez życie od ciepła wspólnego stołu?</li>
        <li>Co zmienia w Twoich chwilach zwątpienia prawda z Hbr 7:26, że Jezus jako Arcykapłan jest całkowicie „święty, niewinny, nieskalany” i złożył jedyną ofiarę za Ciebie?</li>
        <li>Czy korzystasz z otwartej drogi przez zasłonę (Hbr 10:19–22) ze szczerym sercem, czy wciąż stoisz na dystans z powodu poczucia własnej niedoskonałości?</li>
        <li>Jak konkretnie oddasz dziś Bogu swoje ciało, czas i decyzje jako „ofiarę żywą, świętą, miłą Bogu” (Rz 12:1) u progu zakończenia tego roku?</li>
      </ol>
    </section>

    <!-- QUIZ -->
    <section class="kc-card" id="quiz-section">
      <h2 class="text-2xl font-display font-bold text-white mb-2">Mały quiz wiedzy biblijnej (20 pytań)</h2>
      <p class="text-xs text-zinc-400 mb-6">Sprawdź swoją uważność z lektury: 20 Pytań z Kpł 21 (Biblia Christian Culture).</p>
      <div id="quiz-container" class="space-y-5"></div>
      <div id="quiz-result" class="hidden mt-6 p-5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-center">
        <p id="quiz-score-text" class="text-lg font-bold text-amber-300"></p>
        <p id="quiz-feedback" class="text-sm text-zinc-300 mt-1"></p>
      </div>
    </section>

    <!-- TWOJA DECYZJA -->
    <section class="kc-card border-brand-gold/25">
      <h2 class="text-2xl font-display font-bold text-brand-gold mb-3">Twoja decyzja</h2>
      <p class="text-sm sm:text-base text-zinc-200 font-serif leading-relaxed mb-4">
        Dwudziesty pierwszy rozdział Trzeciej Księgi Mojżeszowej prowadzi nas od cieni dawnego ołtarza prosto w ramiona Jezusa Chrystusa — naszego jedynego, bezgrzesznego i współczującego Arcykapłana. On nie tylko spełnił każde wymaganie świętości z Kpł 21, ale przez Swoją krew rozdarł zasłonę i zaprosił nas — mimo wszystkich naszych ludzkich słabości — do najświętszego stołu Ojca oraz do służby w królewskim kapłaństwie!
      </p>
      <div class="p-4 rounded-xl bg-black/40 border border-brand-gold/30 mb-4">
        <p class="text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">Moja Decyzja — Osobiste Wyznanie:</p>
        <p class="font-serif italic text-sm sm:text-base text-white">
          „PANIE, mój święty Boże i Ojcze! Dziękuję Ci, że nie zostawiłeś nas na zewnątrz zasłony, lecz posłałeś Jezusa Mesjasza — Arcykapłana świętego, niewinnego i nieskalanego, który jedną ofiarą otworzył mi śmiały przystęp do miejsca świętego! Wyznaję przed Tobą moje słabości i proszę: uświęcaj moje serce, dom i codzienną służbę, abym nigdy nie bezcześcił Twojego imienia i zawsze miał otwarte miejsce przy stole dla słabszych i samotnych!”
        </p>
      </div>
      <textarea id="kc-input-decision" rows="3" placeholder="Zapisz swoją osobistą decyzję na dziś..." class="w-full rounded-xl bg-zinc-900/80 border border-brand-line p-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"></textarea>
    </section>

    <!-- MODLITWA -->
    <section class="kc-card border-amber-500/25 bg-amber-500/5">
      <h2 class="text-2xl font-display font-bold text-amber-300 mb-3">Modlitwa na 30 grudnia 2026 r.</h2>
      <div class="font-serif italic text-base sm:text-lg text-zinc-100 leading-relaxed space-y-3">
        <p>„Święty PANIE, Boże nasz i Ojcze w niebie! Dziękujemy Ci za dwudziesty pierwszy rozdział Trzeciej Księgi Mojżeszowej — za powagę świętej służby przy ołtarzu i za poruszającą troskę o każdego przy Twoim stole: „Chleb swojego Boga, z najświętszych i ze świętych darów, może jeść”.</p>
        <p>Przepraszamy Cię za wszelką powierzchowność w wierze, za brak modlitwy o pasterzy i liderów oraz za chwile, gdy przez słabość zapominaliśmy o godności królewskiego kapłaństwa.</p>
        <p>Panie Jezu Mesjaszu, nasz wielki Arcykapłanie bez skazy, który przez własną krew otworzyłeś drogę nową i żywą przez zasłonę, oczyść nasze sumienie od martwych dzieł i prowadź nas w tę środę do radosnej, czystej służby Bogu żywemu. Amen!”</p>
      </div>
    </section>

    <!-- ZADANIE NA DZIŚ & TWÓJ ZAPIS -->
    <section class="kc-card space-y-6">
      <div>
        <h2 class="text-2xl font-display font-bold text-white mb-2">Zadanie na dziś &amp; Twój Zapis (7 zadań taktycznych)</h2>
        <p class="text-sm text-zinc-300">Po przeczytaniu Kpł 21:1–24 (BCC) wykonaj dzisiejsze kroki formacji biblijnej:</p>
      </div>

      <div class="space-y-2.5 text-sm text-zinc-200 font-serif">
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 accent-amber-500" />
          <span>1. Przeczytaj uważnie wszystkie dwadzieścia cztery wersety Kpł 21:1–24 w przekładzie Biblia Christian Culture i zapamiętaj werset Kpł 21:8: „Uświęcisz go, gdyż to on składa chleb twojego Boga; będzie dla ciebie święty, gdyż Ja, PAN, który was uświęcam, jestem święty.”</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 accent-amber-500" />
          <span>2. Przeczytaj Hbr 7:24–28, Hbr 4:14–16 oraz Hbr 9:11–14 (BCC), dziękując Jezusowi, że jako doskonały Arcykapłan nieustannie wstawia się za Tobą przed Ojcem.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 accent-amber-500" />
          <span>3. Przeczytaj Hbr 10:19–22, 1 P 2:4–10 oraz Ap 1:5–6 (BCC), prosząc Ducha Świętego o odwagę do służby w królewskim kapłaństwie wierzących.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 accent-amber-500" />
          <span>4. Pomódl się dziś imiennie za duchownych, pastorów i głosicieli Słowa Bożego, aby Bóg strzegł ich serc, rodzin i służby.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 accent-amber-500" />
          <span>5. Zastosuj czułość wersetu Kpł 21:22 w praktyce: napisz, zadzwoń lub zaproś do stołu osobę chorą, starszą lub czującą się na marginesie.</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 accent-amber-500" />
          <span>6. Podziel się na WhatsAppie lub Tablicy LUMINA wersetem Kpł 21:8 lub Hbr 7:26 (BCC), przypominając znajomym o otwartej drodze do tronu łaski!</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 accent-amber-500" />
          <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 21 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.</span>
        </label>
      </div>

      <div class="grid sm:grid-cols-3 gap-3 text-sm text-zinc-200 pt-2 border-t border-brand-line">
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-read" class="mt-1 accent-amber-500" />
          <span>Przeczytałem cały fragment <a href="/mojabiblia?book=LEV&chapter=21" class="text-amber-300 underline hover:text-amber-200">Kpł 21</a> (BCC)</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-understood" class="mt-1 accent-amber-500" />
          <span>Zrozumiałem przesłanie o świętości kapłaństwa i doskonałym Arcykapłanie Jezusie</span>
        </label>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-brand-line cursor-pointer min-h-[44px]">
          <input type="checkbox" id="chk-apply" class="mt-1 accent-amber-500" />
          <span>Wprowadzam w życie w tę środę</span>
        </label>
      </div>

      <div>
        <label for="kc-input-learned" class="block text-xs font-semibold text-amber-300 uppercase tracking-wider mb-2">Czego nauczyłem się dzisiaj?</label>
        <textarea id="kc-input-learned" rows="3" placeholder="Zapisz swoją refleksję z Kpł 21 (zapisuje się lokalnie w Twojej przeglądarce)..." class="w-full rounded-xl bg-zinc-900/80 border border-brand-line p-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"></textarea>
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
          <span class="text-xs font-mono uppercase tracking-widest text-brand-gold font-bold block mb-2">JUTRO — 31 GRUDNIA 2026 R. (CZWARTEK)</span>
          <h3 class="text-xl font-bold text-white font-display mb-2">DZIEŃ ${NEXT_DAY} — ŚWIĘTE DARY I OFIARY BEZ SKAZY PRZED PANEM (KPŁ 22:1–33)</h3>
          <p class="text-sm text-zinc-300 font-serif leading-relaxed">Jutro w czwartek otworzymy dwudziesty drugi rozdział Księgi Kapłańskiej — o szacunku dla świętych darów oraz o wymogu doskonałej ofiary bez skazy wskazującej na Baranka Bożego, Jezusa Chrystusa (Kpł 22:20–21, 32; 1 P 1:19, BCC).</p>
        </div>
      </div>
    </section>
  </main>

  <!-- ── FOOTER ── -->
  <footer class="mt-auto border-t border-brand-line bg-[#07090E] py-8 px-4 text-center text-xs text-zinc-500">
    <div class="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
      <div>
        <span class="font-display font-bold text-brand-gold">LUMINA BIBLE ACADEMY</span>
        <span>• Z Biblią za Pan Brat © 2026</span>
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
    // ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 21:1–24 BCC) ──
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
        if (fb) fb.textContent = score === QUIZ_DATA.length ? 'Doskonała znajomość 21. rozdziału Księgi Kapłańskiej!' : 'Dobra robota! Warto jeszcze raz przejrzeć zaznaczone wersety.';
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
          const u = new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Trzecia Księga Mojżeszowa, rozdział 21, werset 8. Biblia Christian Culture.");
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
        opis: 'Kurs Codzienny Pisma Świętego — Dzień 91 (30 grudnia 2026). Trzecia Księga Mojżeszowa 21:1–24 (BCC): Świętość kapłaństwa i służby przy ołtarzu — powaga posługi synów Aarona, namaszczenie kapłana największego, godność sług ze skazą przy stole PANA oraz doskonałe Arcykapłaństwo Jezusa Mesjasza (Hbr 7:26–27; Hbr 10:19–20; 1 P 2:5, 9).',
        tagi: ['lekcja 91', 'świętość kapłaństwa', 'arcykapłan', 'kpł 21', 'kpł 21:8', 'kpł 21:22', 'hbr 7:26', 'hbr 10:19', '1 p 2:9', 'księga kapłańska', 'bcc'],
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
