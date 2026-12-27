#!/usr/bin/env node
/**
 * Generator Dnia 84 Kursu Codziennego „Z Biblią za Pan Brat” (23 grudnia 2026 r., Środa)
 * KSIĘGA KAPŁAŃSKA — Rozdział 14 (Kpł 14:1–57, UBG-2025)
 *
 * Generuje komplet materiałów według Wytycznych GPT (12 obowiązkowych sekcji, 45 pkt egzegetycznych,
 * chrystocentryzm, studium porównawcze, 20 pytań quizu z odpowiedziami, decyzja, modlitwa, 7 zadań)
 * oraz Standardu Antigravity (pakiet 5 wersji rozważań, DOCX na Google Drive, Pulpit i do kolejki,
 * 4 ścieżki Clean URLs w Akademii oraz paczka bufora kolejka-publikacji/kurs-codzienny/2026-12-23/).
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
const DAY_NUM = 84;
const PREV_DAY = 83;
const NEXT_DAY = 85;
const DATE_STR = '2026-12-23';
const DATE_FORMATTED = '23 GRUDNIA 2026 R. (ŚRODA)';
const DATE_SHORT_UPPER = '23 GRUDNIA 2026 • ŚRODA';
const BOOK = 'KSIĘGA KAPŁAŃSKA';
const READING = 'Kpł 14:1–57';
const TITLE = 'OBRZĘD OCZYSZCZENIA TRĘDOWATEGO I POWRÓT DO ŻYCIA';
const SUBTITLE =
  'Dwa żywe ptaki nad wodą źródlaną, pomazanie krwią i oliwą ucha, ręki i nogi, łaska dla ubogich oraz troska o czystość domu — proroczy obraz śmierci, zmartwychwstania i przywrócenia grzesznika przez Jezusa Chrystusa (Kpł 14:1–57; Rz 4:25)';
const MEMORY_REF = 'Księga Kapłańska 14:7 (UBG)';
const MEMORY_VERSE_QUOTE =
  'I pokropi siedem razy oczyszczającego się od trądu, i uzna go za czystego, a żywego ptaka wypuści na otwarte pole.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'Czternasty rozdział Księgi Kapłańskiej liczy pięćdziesiąt siedem wersetów i przedstawia jeden z najgłębszych w całym Starym Testamencie obrazów odkupienia, uzdrowienia i powrotu wykluczonego człowieka do wspólnoty z Bogiem (Kpł 14:1–57). Ponieważ trędowaty nie mógł wejść do obozu, to kapłan wychodził poza obóz na jego spotkanie (w. 3). Obrzęd z dwoma ptakami nad glinianym naczyniem i wodą źródlaną (w. 4–7) zwiastuje krzyż i pusty grób Chrystusa: jeden ptak ginie, a drugi — zanurzony w jego krwi i żywej wodzie — wzbija się wolny na otwarte pole (Rz 4:25; J 19:34). Ósmego dnia, w dzień nowego początku, kapłan kropi i namaszcza krwią ofiary za przewinienie oraz oliwą prawe ucho, prawy kciuk i wielki palec prawej nogi uzdrowionego (w. 14–18) — dokładnie tak, jak konsekrowano kapłanów (Wj 29:20) — a ubogim zapewnia ten sam dar łaski za dwie synogarlice lub dwa gołębie (w. 21–32). Druga część rozdziału (w. 33–57) uczy odpowiedzialności za zdrowie i czystość naszych domów w Ziemi Obiecanej. Cały rozdział ukazuje Zbawiciela, który wychodzi poza obóz, obmywa nas Swoją krwią i pieczętuje Duchem Świętym (1 J 1:7; Ef 1:13)!';

const IMG_FILENAME = 'kc_day_84_obrzed_oczyszczenia_dwa_ptaki.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2026) — Księga Kapłańska 14:1–57 (UBG)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const lev14 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bible/ubg-2025/LEV-014.json'), 'utf8'));
if (!lev14.verses || lev14.verses.length !== 57) {
  throw new Error(`Nieoczekiwana liczba wersetów w LEV-014.json: ${lev14.verses?.length}`);
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const buildVersesParagraphsHtml = () =>
  lev14.verses
    .map((v) => `          <p><sup class="text-amber-400 font-bold mr-1">${v.number}</sup>${escapeHtml(v.text.trim())}</p>`)
    .join('\n');

// ── WERSJA 1 (TTS): ZERO CYFR, ZERO ZNAKÓW MARKDOWNOWYCH ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Osiemdziesiąty Czwarty

Czy zastanawiałeś się kiedyś, dlaczego w czternastym rozdziale Księgi Kapłańskiej kapłan sam wychodził poza obóz na spotkanie z uzdrowionym trędowatym, brał dwa żywe ptaki, drewno cedrowe, karmazyn i hizop nad wodą źródlaną, a ósmego dnia namaszczał krwią i oliwą ucho, rękę i stopę człowieka — i w jaki sposób cały ten obrzęd jest jednym z najjaśniejszych proroctw o śmierci i zmartwychwstaniu Pana Jezusa Chrystusa?

Zatrzymaj się na chwilę w ten środowy poranek, dwudziestego trzeciego grudnia dwa tysiące dwudziestego szóstego roku. W poprzednim rozdziale poznaliśmy surowe, ale pełne troski prawo rozeznawania skażenia oraz bolesną izolację chorego poza obozem. Dziś otwieramy pięćdziesiąt siedem wersetów czternastego rozdziału Księgi Kapłańskiej, który brzmi jak wielka pieśń powrotu do życia! Tato, dziękujemy Ci, że nigdy nie zostawiasz wykluczonego człowieka na zawsze za bramą, lecz sam wychodzisz do niego z drogą oczyszczenia i pojednania.

Przeczytajmy ten rozdział sercem uważnym na każdy szczegół Ewangelii. Po pierwsze, w wersetach od pierwszego do siódmego widzimy niezwykłą inicjatywę Boga: chory nie mógł przekroczyć granicy obozu, dlatego to kapłan wychodzi poza obóz! Tam bierze dwa żywe, czyste ptaki, drewno cedrowe, karmazyn i hizop. Jeden ptak zostaje zabity nad glinianym naczyniem i nad płynącą wodą źródlaną. Następnie żywy ptak, razem z cedrem, karmazynem i hizopem, zostaje zanurzony we krwi zabitego ptaka zmieszanej ze źródlaną wodą. Kapłan kropi oczyszczającego się siedem razy, ogłasza go czystym i wypuszcza żywego ptaka na otwarte pole! Pomyśl o tym poruszającym obrazie: gliniane naczynie mówi o kruchym człowieczeństwie Jezusa, woda i krew przypominają Jego przebity bok na Golgocie, zabity ptak wskazuje na Jego śmierć za nasze grzechy, a ptak niosący ślad krwi w wolnym locie ku niebu ogłasza Jego zmartwychwstanie i naszą wolność!

Po drugie, w wersetach od ósmego do trzydziestego drugiego odkrywamy cudowne przywrócenie godności człowieka. Po siedmiu dniach odosobnienia i dokładnym obmyciu następuje dzień ósmy — w Piśmie Świętym dzień nowego stworzenia i nowego początku. Kapłan składa ofiarę za przewinienie, a jej krwią pomazuje koniuszek prawego ucha, kciuk prawej ręki i wielki palec prawej nogi oczyszczonego. Następnie dokładnie w tych samych miejscach, na śladzie krwi, kładzie oliwę namaszczenia, a resztę wylewa na głowę! To dokładnie taki sam gest jak przy święceniu kapłanów! W Chrystusie grzesznik nie wraca jako obywatel drugiej kategorii — najpierw zostaje obmyty krwią Baranka, a potem namaszczony Duchem Świętym do słuchania Słowa, wiernej służby i chodzenia drogami Boga. A jeśli kogoś nie było stać na bogate ofiary, Bóg w swojej dobroci przyjmował dwie synogarlice lub dwa młode gołębie, udzielając ubogim dokładnie tej samej krwi, tej samej oliwy i tego samego przebłagania!

Po trzecie, w wersetach od trzydziestego trzeciego do pięćdziesiątego siódmego Bóg troszczy się o nasze domy w Ziemi Obiecanej. Jeśli na ścianach pojawiała się złośliwa pleśń, kapłan najpierw kazał opróżnić dom, aby ocalić dobytek rodziny, potem nakazywał wymianę skażonych kamieni i tynku, a gdy skażenie wracało — zburzenie domu dla ochrony mieszkańców. Jeśli jednak dom został uzdrowiony, oczyszczano go tym samym obrzędem dwóch ptaków i wody źródlanej. Niech w ten grudniowy poranek zarówno nasze serca, jak i nasze domy napełni wdzięczność za pełnię Bożego zbawienia!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„I pokropi siedem razy oczyszczającego się od trądu, i uzna go za czystego, a żywego ptaka wypuści na otwarte pole.” (Księga Kapłańska, rozdział czternasty, werset siódmy, UBG)

Zadanie Taktyczne:
Przeczytaj dziś czternasty rozdział Księgi Kapłańskiej oraz List do Rzymian, rozdział czwarty, werset dwudziesty piąty i Ewangelię Łukasza, rozdział siedemnasty, wersety od jedenastego do dziewiętnastego. Podziękuj Jezusowi za Jego krew i Ducha Świętego, którzy oczyszczają Twoje sumienie i przywracają Ci wolność dziecka Bożego.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Panie Jezu Chryste, nasz Najwyższy Kapłanie i Zbawicielu! Dziękujemy Ci, że nie czekałeś biernie za bramą nieba, lecz sam wyszedłeś poza obóz, przyjąłeś kruche gliniane naczynie naszego człowieczeństwa i oddałeś życie, abyśmy jak wypuszczony ptak mogli żyć w wolności dzieci Bożych. Dziękujemy Ci za krew oczyszczającą nasze ucho, rękę i stopę oraz za oliwę Ducha Świętego, która spoczywa na fundamencie Twojej łaski. Uczyń nasze domy miejscem pokoju, zdrowia i Twojej obecności w ten przedświąteczny czas. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Buduj swoje życie na fundamencie Słowa Bożego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, pamiętaj o ubogich i potrzebujących wokół siebie i dziel się dobrą nowiną o oczyszczeniu w Chrystusie.

Błogosławieństwo:
Niech wolność odkupienia, pokój Chrystusa i światło Ducha Świętego strzegą dzisiaj Twojego serca i całego Twojego domu. Dobrego dnia! Podaj dalej.`;

if (/\d/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera cyfry!');
}
if (/[*_#`]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera znaki Markdown!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 84 (23 grudnia 2026 r., Środa)
📖 Księga Kapłańska 14:1–57: Obrzęd Oczyszczenia Trędowatego i Powrót do Życia

Czy wiesz, dlaczego w Kpł 14 kapłan osobiście wychodził poza obóz z dwoma żywymi ptakami nad wodą źródlaną — i jak ten poruszający obrzęd zapowiada śmierć, zmartwychwstanie i namaszczenie Duchem Świętym w Jezusie Chrystusie?

W 84. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) czytamy 14. rozdział Księgi Kapłańskiej (Kpł 14:1–57: https://polskieradio.cc/mojabiblia?book=LEV&chapter=14). Odkryj 3 filary tej lekcji:
1️⃣ Dwa ptaki i wyjście poza obóz (Kpł 14:1–7): Chory nie mógł wejść do obozu, więc kapłan wychodził do niego. Jeden ptak ginął nad glinianym naczyniem i wodą źródlaną, a drugi — zanurzony w krwi zabitego — wzbijał się na otwarte pole: wspaniały obraz Chrystusa wydanego na śmierć i wskrzeszonego dla naszego usprawiedliwienia (Rz 4:25; J 19:34).
2️⃣ Krew i oliwa ósmego dnia oraz łaska dla ubogich (Kpł 14:8–32): Ósmego dnia kapłan pomazywał krwią prawe ucho, prawy kciuk i wielki palec prawej nogi, a potem na ślad krwi kładł oliwę! Najpierw usprawiedliwienie przez krew Jezusa, potem pieczęć Ducha Świętego (Ef 1:13). A ubogi przynoszący dwie synogarlice lub dwa gołębie otrzymywał tę samą pełnię łaski!
3️⃣ Czystość domu w Ziemi Obiecanej (Kpł 14:33–57): Bóg troszczył się nawet o zdrowie ścian i mieszkań Izraela — ucząc najpierw ratować dobytek, naprawiać to, co skażone, a usuwać tylko złośliwe zepsucie zagrażające rodzinie.

Jezus mówi dziś do Ciebie:
• „I pokropi siedem razy oczyszczającego się od trądu, i uzna go za czystego, a żywego ptaka wypuści na otwarte pole.” (Kpł 14:7, UBG)
• „Który został wydany za nasze grzechy i wskrzeszony dla naszego usprawiedliwienia.” (Rz 4:25, UBG)

Zadanie Taktyczne:
• Czytaj: Kpł 14:1–57 oraz Mt 8:4, Rz 4:25, J 19:34 i Łk 17:11–19.
• Wierz: Dzięki ofierze Chrystusa jesteś całkowicie oczyszczony, przywrócony do społeczności Ojca i namaszczony do nowego życia!
• Działaj: Zadbaj dzisiaj o pokój i porządek w swoim domu oraz okaż hojne serce komuś uboższemu lub samotnemu przed Świętami.

Studiuj pełny tekst UBG, 10 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-84

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 84 (Kpł 14 / Rz 4:25): Jeden ptak zabity, drugi wolny nad wodą żywą — krew i zmartwychwstanie Jezusa przywracają Cię do życia! Czytaj: polskieradio.cc/akademia/kurscodzienny/dzien-84`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi poranny krajobraz poza starożytnym obozem Izraela: gliniane naczynie ze źródlaną wodą, gałązka hizopu, drewno cedrowe, szkarłatna nić oraz czysty ptak wznoszący się w promieniach złotego świtu na otwarte pole (Kpł 14:4–7; Rz 4:25). Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 84: OBRZĘD OCZYSZCZENIA TRĘDOWATEGO I POWRÓT DO ŻYCIA (KPŁ 14:1–57)”.

[INTRO: OD IZOLACJI POZA OBOZEM DO RADOŚCI POWROTU]
Noemi: Błogosławionej środy! Witamy Was bardzo serdecznie w studiu Christian Culture TV w osiemdziesiątym czwartym dniu naszego codziennego kursu „Z Biblią za Pan Brat”! Wczoraj w trzynastym rozdziale Księgi Kapłańskiej zobaczyliśmy dramat człowieka, który z powodu zakaźnej plagi musiał opuścić obóz i mieszkać osobno. Dziś otwieramy rozdział czternasty — pięćdziesiąt siedem wersetów o tym, jak Bóg przeprowadza uzdrowionego z powrotem do życia, wspólnoty i świątyni!
Sara: Witaj Noemi, witamy Was drodzy widzowie! Ktoś mógłby pomyśleć, że po przepisach o diagnozie choroby nastąpi zwykła notatka medyczna. A tymczasem Bóg opisuje w Kpł 14 jeden z najbardziej poruszających, proroczych obrazów Ewangelii w całym Starym Testamencie! Zwróćmy uwagę już na werset trzeci: trędowaty nie mógł wejść do obozu, więc to kapłan wychodził poza obóz, żeby wyjść mu naprzeciw! Dokładnie tak zrobił nasz Pan Jezus Chrystus, który przyszedł szukać i zbawić to, co zginęło.

[ANALIZA PROBLEMOWA: DWA PTAKI NAD WODĄ ŻYWĄ, KREW I OLIWA ÓSMEGO DNIA ORAZ ŁASKA DLA UBOGICH]
Noemi: Przyjrzyjmy się trzem kluczowym scenom tego rozdziału. Pierwsza to obrzęd z wersetów 4–7: dwa żywe, czyste ptaki (*cippor*, H6833), drewno cedrowe (*erez*, H0730), karmazyn (*szani*, H8144) i hizop (*ezow*, H0231). Jeden ptak zostaje zabity nad glinianym naczyniem i źródlaną wodą (*majim chajjim*), a żywy ptak zostaje zanurzony we krwi zabitego i po siedmiokrotnym pokropieniu wypuszczony na otwarte pole! Dwa ptaki opisują jedno dzieło Chrystusa: jeden umiera w kruchym naczyniu człowieczeństwa (por. J 19:34 — krew i woda!), a drugi nosi znak tej krwi w zmartwychwstaniu (Rz 4:25)!
Sara: Druga scena to werset 14–18 oraz troska o ubogich z wersetów 21–32! Ósmego dnia — w dzień nowego początku — kapłan bierze krew ofiary za przewinienie (*aszam*, H0817) i pomazuje nią prawe ucho, prawy kciuk i wielki palec prawej nogi oczyszczonego. A potem wylewa oliwę (*szemen*, H8081) dokładnie na ślad krwi! Zobaczcie tę Bożą kolejność: najpierw krew Chrystusa przebaczająca grzechy, a na niej namaszczenie Duchem Świętym (Ef 1:13)! I co niezwykłe: ubogi, którego nie było stać na trzy owce, mógł przynieść dwie synogarlice albo dwa gołębie, a otrzymywał dokładnie tę samą krew i dokładnie to samo namaszczenie! W Chrystusie nie ma podziału na biednych i bogatych!

[SŁOWO ROZKAZU: JEZUS PRZYWRACA GODNOŚĆ I OCZYSZCZA NAWET NASZE DOMY]
Noemi: A w trzeciej części rozdziału (Kpł 14:33–57) czytamy o złośliwej pladze na ścianach domów w ziemi Kanaan. Zanim kapłan wszedł ocenić mury, kazał opróżnić dom, aby uchronić dobytek rodziny (w. 36), nakazywał wymianę skażonych kamieni i tynku, a jeśli plaga nie wracała — oczyszczał dom tym samym znakiem dwóch ptaków, krwi i wody! Bóg chce, by nie tylko nasze serca, lecz także nasze domy i codzienne relacje były czyste, zdrowe i bezpieczne!
Sara: Kiedy Pan Jezus uzdrowił trędowatego w Mt 8:4 i Łk 17:14, posłał go do kapłana, aby złożył świadectwo według Kpł 14. Dziś nie potrzebujemy już ofiar ze zwierząt, bo Chrystus raz na zawsze przelał własną krew i zmartwychwstał, byśmy żyli w pełni wolności (1 J 1:7; Hbr 9:13–14)!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Co wprowadzimy w życie w tę przedświąteczną środę?
• Czytaj: wszystkie 57 wersetów Kpł 14:1–57 w UBG oraz Rz 4:25, J 19:34 i Łk 17:11–19.
• Wierz: krew Jezusa Chrystusa oczyszcza Twoje sumienie raz na zawsze, a Jego Duch Święty namaszcza Twoje ucho, ręce i kroki do nowego życia!
• Działaj: zadbaj dziś o pokój w swoim domu i okaż konkretne wsparcie osobie uboższej lub starszej przed Świętami!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się razem! Panie Jezu Chryste, Ty sam wyszedłeś poza obóz na nasze spotkanie i oddałeś życie nad wodą źródlaną łaski, abyśmy jak żywy ptak wzbili się ku wolności! Dziękujemy Ci za Twoją najdroższą krew i oliwę Ducha Świętego.
Noemi: Oczyść dzisiaj nasze myśli, słowa, dłonie i kroki, a nasze domy uczyń bezpieczną przystanią Twojej miłości i pokoju w tę grudniową środę. W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech świadomość pełni odkupienia i równości w łasce Bożej przyniesie Wam dzisiaj głęboką radość i odwagę!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro w osiemdziesiątym piątym dniu naszego kursu otworzymy trzydzieści trzy wersety piętnastego rozdziału Księgi Kapłańskiej o świętości źródeł życia oraz o niezwykłej wierze kobiety z Ewangelii Marka 5:25–34, która dotknęła skraju szaty Jezusa i została natychmiast uzdrowiona (Kpł 15:1–33)!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: DWA PTAKI, KREW I OLIWA W KPŁ 14:1–57 — STAROTESTAMENTOWA IKONA ZMARTWYCHWSTANIA
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 23 grudnia 2026 r.

Czternasty rozdział Księgi Kapłańskiej (Kpł 14:1–57) stanowi liturgiczne i duchowe dopełnienie rozdziału trzynastego. Podczas gdy Kpł 13 ukazywało bolesną konieczność izolacji chorego „poza obozem”, Kpł 14 otwiera przed czytelnikiem drogę powrotu do wspólnoty i świątyni. Niezwykła symbolika dwóch ptaków nad wodą źródlaną, pomazania krwią i oliwą ósmego dnia oraz ochrony ubogich i domostw czyni z tego tekstu jeden z najbardziej wyrazistych typów odkupienia chrystocentrycznego w całym Pięcioksięgu.

1. Kapłan wychodzi poza obóz: dwa ptaki nad glinianym naczyniem (Kpł 14:1–7)
> „I pokropi siedem razy oczyszczającego się od trądu, i uzna go za czystego, a żywego ptaka wypuści na otwarte pole.” — Księga Kapłańska 14:7 (UBG)

Pierwsze zdumienie budzi już werset 3: to nie chory przychodzi do ołtarza, lecz kapłan wychodzi poza obóz, ponieważ człowiek dotknięty trądem nie mógł przekroczyć granicy społeczności. W obrzędzie używano dwóch czystych, żywych ptaków (*cippor*, H6833), drewna cedrowego (*erez*, H0730), karmazynu (*szani*, H8144) oraz hizopu (*ezow*, H0231). Jednego ptaka zabijano nad glinianym naczyniem (*keli cheres*) ze źródlaną wodą (*majim chajjim*), a żywego ptaka zanurzano w tej krwi i wodzie, po czym po siedmiokrotnym pokropieniu wypuszczano na wolność. W teologii Nowego Testamentu oba ptaki razem ukazują jedno zbawcze dzieło Chrystusa: śmierć w kruchym „naczyniu” ludzkiego ciała (2 Kor 4:7; J 19:34 — krew i woda z przebitego boku) oraz zmartwychwstanie niosące zwycięstwo w otwartą przestrzeń życia (Rz 4:25).

2. Ósmy dzień, krew pod oliwą i równość ubogich (Kpł 14:8–32)
> „A z reszty oliwy, która jest na jego dłoni, kapłan pomaże koniuszek prawego ucha oczyszczającego się, kciuk jego prawej ręki i wielki palec jego prawej nogi nad miejscem pomazanym krwią ofiary za przewinienie.” — Księga Kapłańska 14:17 (UBG)

Po siedmiu dniach kwarantanny domowej i pełnym obmyciu, ósmego dnia — w dniu symbolizującym nowy początek — następowała konsekracja uzdrowionego. Gest pomazania prawego ucha, kciuka prawej ręki i wielkiego palca prawej nogi krwią ofiary za przewinienie (*aszam*, H0817) powtarza dokładnie rytuał ustanowienia kapłanów z Wj 29:20 i Kpł 8:23–24. Jeszcze ważniejsza jest kolejność z wersetów 14–18: oliwa namaszczenia (*szemen*, H8081) nie była nakładana na gołą skórę, lecz dokładnie **na miejsce pomazane krwią**. Odpowiada to porządkowi Ewangelii: najpierw usprawiedliwienie przez krew Baranka, a na tym fundamencie pieczęć Ducha Świętego (Ef 1:13; 1 J 1:7). Co więcej, w wersetach 21–32 Tora chroni ubogich — choć zamiast trzech owiec mogli przynieść dwie synogarlice lub dwa gołębie, otrzymywali dokładnie tę samą krew i oliwę na ucho, rękę i stopę.

3. Skażenie ścian w Ziemi Obiecanej i troska o dom (Kpł 14:33–57)
> „Wówczas kapłan każe opróżnić dom, zanim sam wejdzie, aby obejrzeć tę plagę, żeby się nie zanieczyściło to wszystko, co jest w domu.” — Księga Kapłańska 14:36 (UBG)

Ostatnia sekcja rozdziału (w. 33–57) przenosi Izraela do przyszłych domów w Kanaanie. Zanim kapłan zbadał zielonkawe lub czerwonawe wgłębienia na murach (toksyczną pleśń niszczącą tynk i kamień), nakazywał opróżnienie wnętrza, by ocalić mienie rodziny. Stosowano siedmiodniowe zamknięcie, wymianę kamieni oraz nowe otynkowanie, a dopiero przy nawrocie złośliwej plagi — wyburzenie domu (w. 40–45). Uzdrowiony dom oczyszczano tym samym obrzędem dwóch ptaków (w. 49–53), ucząc, że świętość Boga obejmuje zarówno wnętrze człowieka, jak i środowisko życia całej rodziny.

📌 PODSUMOWANIE REDAKCYJNE CCN:
Księga Kapłańska 14:1–57 ukazuje Boga, który nie zatrzymuje się na diagnozie choroby, lecz sam wychodzi poza obóz, by oczyścić, podnieść, uświęcić i przywrócić człowieka oraz jego dom do pełni życia przez ofiarę i zmartwychwstanie Jezusa Chrystusa.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

// ── QUIZ: 20 PYTAŃ Z KPŁ 14:1–57 (100% ZGODNE Z UBG-2025, ZRÓŻNICOWANE ODPOWIEDZI) ──
const quizItems = [
  {
    q: '1. Ile wersetów liczy 14. rozdział Księgi Kapłańskiej?',
    a: ['57 wersetów', '24 wersety', '40 wersetów', '72 wersety'],
    c: 0,
    note: 'Kpł 14:1–57 składa się z dokładnie 57 wersetów o oczyszczeniu trędowatego i domu.',
  },
  {
    q: '2. Dokąd wychodził kapłan, aby spotkać się z trędowatym w dniu jego oczyszczenia (Kpł 14:3)?',
    a: ['Do miejsca najświętszego przy arce', 'Poza obóz', 'Do Egiptu', 'Na górę Synaj'],
    c: 1,
    note: 'Kpł 14:3: „A kapłan wyjdzie poza obóz. Jeśli kapłan zobaczy, że plaga trądu została uleczona na trędowatym”.',
  },
  {
    q: '3. Jakie cztery przedmioty należało wziąć do pierwszego obrzędu oczyszczenia w Kpł 14:4?',
    a: [
      'Dwa woły, kadzidło, złoty kielich i sól',
      'Siedem baranków, oliwę i przaśny chleb',
      'Dwa żywe i czyste ptaki, drewno cedrowe, karmazyn i hizop',
      'Trzy synogarlice, mirrę i len',
    ],
    c: 2,
    note: 'Kpł 14:4 wymienia: dwa żywe i czyste ptaki, drewno cedrowe, karmazyn i hizop.',
  },
  {
    q: '4. Nad jakim naczyniem i nad jaką wodą zabijano jednego z ptaków w Kpł 14:5?',
    a: [
      'Nad miedzianym ołtarzem i oliwą',
      'Nad złotą misą i winem',
      'Nad kamiennym stołem i wodą morską',
      'Nad naczyniem glinianym, nad wodą źródlaną',
    ],
    c: 3,
    note: 'Kpł 14:5: „I kapłan każe zabić jednego ptaka nad naczyniem glinianym, nad wodą źródlaną”.',
  },
  {
    q: '5. W czym kapłan maczał żywego ptaka, drewno cedrowe, karmazyn i hizop (Kpł 14:6)?',
    a: [
      'We krwi ptaka zabitego nad źródlaną wodą',
      'W oliwie z oliwek zmieszanej z miodem',
      'W popiele z jałówki bez wody',
      'W słonej wodzie morskiej',
    ],
    c: 0,
    note: 'Kpł 14:6: „umoczy to wszystko z żywym ptakiem we krwi ptaka zabitego nad źródlaną wodą”.',
  },
  {
    q: '6. Ile razy kapłan kropił oczyszczającego się od trądu i co czynił z żywym ptakiem (Kpł 14:7)?',
    a: [
      'Trzy razy kropił, a żywego ptaka zamykał w klatce',
      'Pokropił siedem razy i uznał go za czystego, a żywego ptaka wypuścił na otwarte pole',
      'Dziesięć razy kropił i oddawał ptaka starszym ludu',
      'Raz kropił i składał żywego ptaka na ołtarzu',
    ],
    c: 1,
    note: 'Kpł 14:7: „I pokropi siedem razy oczyszczającego się od trądu, i uzna go za czystego, a żywego ptaka wypuści na otwarte pole”.',
  },
  {
    q: '7. Po wejściu do obozu przez ile dni oczyszczony mieszkał jeszcze poza swoim namiotem (Kpł 14:8)?',
    a: ['Przez jeden dzień', 'Przez trzy dni', 'Przez siedem dni', 'Przez czterdzieści dni'],
    c: 2,
    note: 'Kpł 14:8: „Potem wejdzie do obozu i będzie mieszkał przez siedem dni poza swoim namiotem”.',
  },
  {
    q: '8. Co dokładnie golił oczyszczony siódmego dnia przed praniem szat i kąpielą (Kpł 14:9)?',
    a: [
      'Tylko same końcówki włosów',
      'Tylko brodę bez ruszania głowy',
      'Nic nie golił siódmego dnia',
      'Wszystkie swoje włosy: głowę, brodę, brwi nad oczami i wszystkie inne włosy',
    ],
    c: 3,
    note: 'Kpł 14:9 nakazuje pełne zgolenie wszystkich włosów, wypranie szat i obmycie ciała w wodzie.',
  },
  {
    q: '9. Którego dnia oczyszczony przynosił ofiary przed wejście do Namiotu Zgromadzenia (Kpł 14:10)?',
    a: ['Ósmego dnia', 'Dziesiątego dnia', 'Pierwszego dnia', 'Dwudziestego dnia'],
    c: 0,
    note: 'Kpł 14:10: „Ósmego dnia weźmie dwa baranki bez skazy i jedną owcę jednoroczną bez skazy...”.',
  },
  {
    q: '10. Jakie części ciała oczyszczanego kapłan pomazywał krwią ofiary za przewinienie (Kpł 14:14)?',
    a: [
      'Czoło, lewą dłoń i lewe kolano',
      'Koniuszek prawego ucha, kciuk prawej ręki i wielki palec prawej nogi',
      'Oba ramiona i szyję',
      'Tylko serce i dłonie',
    ],
    c: 1,
    note: 'Kpł 14:14 powtarza dokładny gest konsekracji kapłanów (por. Wj 29:20; Kpł 8:23–24).',
  },
  {
    q: '11. Na jakiej dłoni kapłan nalewał oliwę i na jakim miejscu na ciele oczyszczanego ją kładł (Kpł 14:15–17)?',
    a: [
      'Na prawej dłoni, kładł na czole zamiast krwi',
      'Wylewał do naczynia i nie dotykał chorego',
      'Na lewej dłoni, a potem pomazywał ucho, kciuk i wielki palec nogi nad miejscem pomazanym krwią',
      'Na obu dłoniach i wylewał na ziemię',
    ],
    c: 2,
    note: 'Kpł 14:17: oliwa spoczywała dokładnie „nad miejscem pomazanym krwią ofiary za przewinienie” — a resztę wylewano na głowę (w. 18).',
  },
  {
    q: '12. Jaką ulgę przewidział Bóg dla człowieka ubogiego, którego nie było stać na trzy owce (Kpł 14:21–22)?',
    a: [
      'Zwalniał go zupełnie z przyjścia do Namiotu Zgromadzenia',
      'Kazał mu pożyczyć pieniądze od sąsiadów na procent',
      'Nakazywał mu pracować przez siedem lat w świątyni',
      'Mógł przynieść jednego baranka, jedną dziesiątą efy mąki, log oliwy oraz dwie synogarlice albo dwa młode gołębie',
    ],
    c: 3,
    note: 'Kpł 14:21–22 troszczy się o ubogiego, zapewniając mu to samo przebłaganie i pomazanie krwią oraz oliwą (w. 25–31).',
  },
  {
    q: '13. Co działo się z pomazaniem krwią i oliwą w przypadku ubogiego (Kpł 14:25–29)?',
    a: [
      'Otrzymywał dokładnie takie samo pomazanie ucha, kciuka, wielkiego palca nogi i głowy jak bogaty',
      'Nie otrzymywał ani krwi, ani oliwy',
      'Pomazywano mu wyłącznie dłonie',
      'Musiał czekać cały rok na decyzję kapłana',
    ],
    c: 0,
    note: 'W łasce Bożej status materialny nie umniejsza pełni oczyszczenia i namaszczenia (Kpł 14:25–29).',
  },
  {
    q: '14. Co kapłan nakazywał zrobić z domem w ziemi Kanaan, zanim wszedł obejrzeć podejrzaną plagę (Kpł 14:36)?',
    a: [
      'Natychmiast zburzyć wszystkie ściany bez wchodzenia',
      'Kazał opróżnić dom, aby nie zanieczyściło się nic z dobytku wewnątrz',
      'Zamknąć rodzinę razem z dobytkiem na miesiąc',
      'Spalić meble przed wejściem',
    ],
    c: 1,
    note: 'Kpł 14:36: „kapłan każe opróżnić dom, zanim sam wejdzie, aby obejrzeć tę plagę, żeby się nie zanieczyściło to wszystko, co jest w domu”.',
  },
  {
    q: '15. Jak wyglądała plaga trądu na ścianach domu i na ile dni zamykano dom do obserwacji (Kpł 14:37–38)?',
    a: [
      'Białe rysy bez głębokości; na jeden dzień',
      'Czarny pył od dymu; na czterdzieści dni',
      'Dołki zielonkawe lub czerwonawe głębsze niż ściana; na siedem dni',
      'Pęknięcie od trzęsienia ziemi; na rok',
    ],
    c: 2,
    note: 'Kpł 14:37–38 opisuje zielonkawe lub czerwonawe wgłębienia na ścianach oraz siedmiodniowe zamknięcie domu.',
  },
  {
    q: '16. Co robiono z domem, gdy po siedmiu dniach plaga rozszerzyła się na ścianach (Kpł 14:40–42)?',
    a: [
      'Przykrywano ściany zasłoną bez naprawy',
      'Malowano plamę czerwoną farbą',
      'Sprzedawano dom przybyszowi',
      'Wyrywano skażone kamienie poza miasto, oskrobywano dom wewnątrz i wstawiano nowe kamienie oraz nowy tynk',
    ],
    c: 3,
    note: 'Kpł 14:40–42 nakazywało usunięcie skażonego budulca i gruntowną renowację ścian.',
  },
  {
    q: '17. Kiedy ostatecznie burzono skażony dom i wynoszono jego materiał poza miasto (Kpł 14:43–45)?',
    a: [
      'Gdy po wyrwaniu kamieni, oskrobaniu i nowym otynkowaniu plaga znów wróciła i rozszerzyła się',
      'Natychmiast po pierwszym zgłoszeniu właściciela',
      'Gdy dom był zbudowany z drewna cedrowego',
      'Co siedem lat w roku jubileuszowym',
    ],
    c: 0,
    note: 'Kpł 14:43–45: dopiero nawrót po gruntownej naprawie dowodził „złośliwego trądu” wymagającego zburzenia.',
  },
  {
    q: '18. Jak oczyszczano dom, w którym po tynkowaniu plaga ustąpiła (Kpł 14:48–53)?',
    a: [
      'Wyłącznie kadzidłem z mirry',
      'Tym samym obrzędem dwóch ptaków, wody źródlanej, drewna cedrowego, hizopu i karmazynu',
      'Samą solą rozsypaną na podłodze',
      'Przez złożenie dziesięciu wołów',
    ],
    c: 1,
    note: 'Kpł 14:49–53 stosuje wobec uzdrowionego domu identyczny symbol oczyszczenia przez śmierć i wolność.',
  },
  {
    q: '19. Jak obrzęd dwóch ptaków z Kpł 14:4–7 zapowiada dzieło Pana Jezusa Chrystusa w Nowym Testamencie?',
    a: [
      'Oba ptaki symbolizują dwie różne świątynie',
      'Obrzęd miał jedynie znaczenie ozdobne bez sensu duchowego',
      'Zabity ptak nad wodą źródlaną zapowiada śmierć Chrystusa (krew i woda, J 19:34), a żywy ptak wypuszczony na wolność — Jego zmartwychwstanie (Rz 4:25)',
      'Wskazuje na konieczność ucieczki z Jerozolimy na pustynię',
    ],
    c: 2,
    note: 'Jeden ptak umiera, a drugi — noszący ślad jego krwi — żyje i wzlatuje w wolność (Rz 4:25; Hbr 9:13–14).',
  },
  {
    q: '20. Jaka jest główna prawda teologiczna kolejności pomazania w Kpł 14:14–18 (najpierw krew, potem oliwa na krwi)?',
    a: [
      'Oliwa ma zastępować krew u ludzi pobożnych',
      'Człowiek najpierw musi sam siebie uzdrowić dobrymi uczynkami',
      'Krew i oliwa są zarezerwowane tylko dla mieszkańców Jerozolimy',
      'Najpierw grzesznik zostaje usprawiedliwiony krwią Chrystusa, a dopiero na fundamencie Jego krwi otrzymuje namaszczenie Duchem Świętym',
    ],
    c: 3,
    note: 'Kpł 14:17–18 wyraźnie stawia krew przed oliwą: najpierw ofiara Jezusa, potem pieczęć Ducha Świętego (Ef 1:13; 1 J 1:7).',
  },
];

// ── PEŁNA LEKCJA TEKSTOWA (DOCX + ARCHIWUM TXT — 12 OBOWIĄZKOWYCH SEKCJI, 45 PKT EGZEGEZY) ──
const lessonDocxText = `Z BIBLIĄ ZA PAN BRAT — DZIEŃ ${DAY_NUM} (${DATE_FORMATTED})
${BOOK}: ${READING} — ${TITLE}
Werset pamięciowy: ${MEMORY_VERSE}

ZANIM OTWORZYSZ BIBLIĘ — PODRÓŻ PRZEZ 66 KSIĄG PISMA ŚWIĘTEGO
Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie 66 ksiąg Pisma Świętego — rozdział po rozdziale, dzień po dniu. Dziś jest Dzień ${DAY_NUM} (${DATE_FORMATTED}): otwieramy czternasty rozdział Księgi Kapłańskiej (${READING}). Po prawie rozpoznawania chorób skóry i bolesnym wykluczeniu trędowatego poza obóz z rozdziału trzynastego, Bóg odsłania dzisiaj cudowną drogę oczyszczenia, pojednania i powrotu do życia! W pięćdziesięciu siedmiu wersetach zobaczymy kapłana wychodzącego poza obóz na spotkanie chorego, poruszający obrzęd z dwoma ptakami nad wodą źródlaną, pomazanie krwią i oliwą prawego ucha, kciuka i wielkiego palca nogi ósmego dnia, pełną łaskę dla ubogich oraz troskę o czystość domów w Ziemi Obiecanej. Cały ten rozdział jest jednym z najjaśniejszych w Starym Testamencie proroctw o śmierci i zmartwychwstaniu Pana Jezusa Chrystusa (Mt 8:4; J 19:34; Rz 4:25; Ef 1:13)!

TEKST PISMA ŚWIĘTEGO — ${READING} (UBG-2025)
${lev14.verses.map((v) => `${v.number} ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (KPŁ 14:1–57)
• H6883 — צָרַעַת (tsaraat): plaga trądu u człowieka lub zakaźne skażenie na ścianach domu (Kpł 14:2, 34).
• H6833 — צִפּוֹר (cippor): ptak czysty — dwa ptaki użyte w obrzędzie oczyszczenia (Kpł 14:4–7, 49–53).
• H0730 — אֶרֶז (erez): drewno cedrowe — symbol trwałości i niezniszczalności (Kpł 14:4, 6).
• H8144 — שָׁנִי (szani): karmazyn, nić szkarłatna — znak królewskiej krwi ofiary (Kpł 14:4, 6).
• H0231 — אֵזוֹב (ezow): hizop — roślina służąca do kropienia krwią i wodą oczyszczenia (Kpł 14:4, 6; Ps 51:9).
• H2416 — חַי (chaj): żywy — „woda źródlana / żywa” (majim chajjim) oraz „żywy ptak” (Kpł 14:5–6).
• H2891 — טָהֵר (taher): oczyścić, ogłosić czystym po pokropieniu i ofierze (Kpł 14:7–9, 20).
• H0817 — אָשָׁם (aszam): ofiara za przewinienie — baranek składany ósmego dnia (Kpł 14:12–14).
• H8081 — שֶׁמֶן (szemen): oliwa namaszczenia — nakładana na miejsce pomazane krwią (Kpł 14:15–18).
• H3722 — כָּפַר (kipper): dokonać przebłagania, przykryć winę przed obliczem PANA (Kpł 14:18–20, 53).

ANALIZA EGZEGETYCZNA & FORMACJA TEOLOGICZNA (5 CZĘŚCI, 45 PUNKTÓW)

CZĘŚĆ I. KAPŁAN WYCHODZI POZA OBÓZ — OBRZĘD Z DWOMA PTAKAMI NAD WODĄ ŻYWĄ (KPŁ 14:1–7)
1. Kpł 14:1–2: „Takie będzie prawo dotyczące trędowatego w dniu jego oczyszczenia: będzie przyprowadzony do kapłana” — Bóg nie kończy na diagnozie choroby, lecz sam ustanawia drogę powrotu do społeczności.
2. Kpł 14:3: „A kapłan wyjdzie poza obóz” — ponieważ chory nie mógł wejść do świętego zgromadzenia, to kapłan opuszcza obóz i idzie na jego spotkanie! Wspaniały obraz Wcielenia i misji Jezusa (Łk 19:10; Flp 2:6–8).
3. Kpł 14:3: Kapłan najpierw sprawdza, czy „plaga trądu została uleczona na trędowatym” — w dawnym Izraelu uzdrowienie przychodziło wyłącznie od Boga, a kapłan jedynie je stwierdzał i przywracał człowieka wspólnocie.
4. Kpł 14:4: Cztery elementy obrzędu: dwa żywe i czyste ptaki (cippor, H6833), drewno cedrowe (erez, H0730), karmazyn (szani, H8144) i hizop (ezow, H0231) — wszystko dostępne nawet w trudnych warunkach pustyni.
5. Kpł 14:5: „kapłan każe zabić jednego ptaka nad naczyniem glinianym, nad wodą źródlaną” — gliniane naczynie wskazuje na kruche człowieczeństwo (2 Kor 4:7), a płynąca „woda żywa” (majim chajjim) na strumień Ducha i oczyszczenia (J 19:34).
6. Kpł 14:6: Żywy ptak zostaje razem z cedrem, karmazynem i hizopem zanurzony we krwi zabitego ptaka — wina i śmiertelna cena jednego ptaka stają się podstawą ocalenia drugiego!
7. Kpł 14:7: „I pokropi siedem razy oczyszczającego się od trądu, i uzna go za czystego (taher, H2891)” — siedmiokrotne pokropienie oznacza pełnię, doskonałość i nieodwołalność Bożego oczyszczenia (por. Ps 51:9).
8. Kpł 14:7: „a żywego ptaka wypuści na otwarte pole” — gdy ptak unosi na skrzydłach ślad krwi zabitego towarzysza ku błękitowi nieba, cały obóz widzi żywą przypowieść o śmierci Chrystusa za grzechy i Jego zmartwychwstaniu dla naszego usprawiedliwienia (Rz 4:25)!
9. Kpł 14:1–7: Tak jak ptak wypuszczony na wolność nie wraca już do klatki, tak człowiek oczyszczony przez Chrystusa zostaje uwolniony z niewoli potępienia (J 8:36; Ga 5:1).

CZĘŚĆ II. OBMYCIE, ÓSMY DZIEŃ NOWEGO POCZĄTKU ORAZ KREW POD OLIWĄ (KPŁ 14:8–20)
10. Kpł 14:8: „upierze swoje szaty, ogoli wszystkie swoje włosy, umyje się wodą i będzie czysty. Potem wejdzie do obozu i będzie mieszkał przez siedem dni poza swoim namiotem” — powrót do rodziny odbywa się mądrze i stopniowo, z poszanowaniem higieny i ochrony najbliższych.
11. Kpł 14:9: „A siódmego dnia ogoli wszystkie swoje włosy, głowę, brodę i brwi nad swoimi oczami... wypierze swoje szaty i obmyje swoje ciało w wodzie” — całkowite odcięcie dawnych śladów skażenia przypomina prawdę o nowym stworzeniu (2 Kor 5:17).
12. Kpł 14:10–11: „Ósmego dnia weźmie dwa baranki bez skazy i jedną owcę jednoroczną bez skazy...” — w Biblii ósmy dzień wykracza poza siedmiodniowy tydzień stworzenia i wskazuje na poranek zmartwychwstania Chrystusa (Łk 24:1; J 20:26).
13. Kpł 14:11: „kapłan dokonujący oczyszczenia postawi człowieka... przed PANEM, u wejścia do Namiotu Zgromadzenia” — dawny wygnaniec zza obozu staje teraz osobiście przed samym obliczem Boga!
14. Kpł 14:12–13: Pierwszym darem jest ofiara za przewinienie (aszam, H0817) kołysana przed PANEM razem z logiem oliwy — winy i szkody wyrządzone przez chorobę lub grzech zostają zadośćuczynione przed Bogiem.
15. Kpł 14:14: „kapłan weźmie nieco krwi z ofiary za przewinienie i pomaże nią koniuszek prawego ucha oczyszczającego się, kciuk jego prawej ręki i wielki palec jego prawej nogi” — to identyczny obrzęd jak przy konsekracji Aarona i jego synów (Wj 29:20; Kpł 8:23–24)!
16. Kpł 14:14: Jakież to poruszające: były trędowaty nie wraca jako obywatel drugiej kategorii! Bóg przez krew poświęca jego ucho (aby słuchał Słowa), jego rękę (aby służył) i jego stopę (aby chodził drogą świętości) na wzór królewskiego kapłaństwa (1 P 2:9)!
17. Kpł 14:15–17: Kapłan kropi siedem razy oliwą (szemen, H8081) przed PANEM, a potem pomazuje ucho, kciuk i wielki palec nogi „nad miejscem pomazanym krwią ofiary za przewinienie” — oliwa Ducha Świętego spoczywa wyłącznie tam, gdzie najpierw dotknęła krew odkupienia (Ef 1:13; 2 Kor 1:21–22)!
18. Kpł 14:18–20: Reszta oliwy zostaje wylana na głowę, a ofiary za grzech, całopalna i pokarmowa dokonują pełnego przebłagania (kipper, H3722) — człowiek wraca do domu całkowicie czysty i pojednany z Bogiem.

CZĘŚĆ III. ŁASKA DLA UBOGICH — ŻADEN BIEDAK NIE JEST WYKLUCZONY (KPŁ 14:21–32)
19. Kpł 14:21: „Jeśli jednak jest on tak ubogi, że nie stać go na to...” — Bóg Izraela nie tworzy elitarnego systemu tylko dla zamożnych; widzi puste ręce ubogiego i sam wychodzi mu naprzeciw!
20. Kpł 14:21–22: Zamiast trzech owiec i trzech dziesiątych efy mąki ubogi przynosi jednego baranka na ofiarę za przewinienie, jedną dziesiątą efy mąki, log oliwy oraz dwie synogarlice albo dwa młode gołębie — dokładnie tę samą parę ptaków, którą złożyła później Maryja i Józef (Łk 2:22–24; por. Kpł 12:8).
21. Kpł 14:23–24: Tak samo jak bogaty, człowiek ubogi stawia się ósmego dnia przed wejściem do Namiotu Zgromadzenia, a kapłan kołysze jego dar przed PANEM z równą powagą i szacunkiem.
22. Kpł 14:25: Kapłan zabija baranka ofiary za przewinienie i pomazuje krwią koniuszek prawego ucha, kciuk prawej ręki i wielki palec prawej nogi ubogiego — w cenie odkupienia nie ma żadnej zniżki ani gorszej jakości!
23. Kpł 14:26–29: Kapłan kropi siedem razy oliwą przed PANEM i kładzie ją na ślad krwi na uchu, ręce i nodze oraz na głowę ubogiego — Duch Święty spoczywa na najbiedniejszym z równą mocą co na księciu Izraela!
24. Kpł 14:30–31: Dwie synogarlice lub dwa gołębie stają się ofiarą za grzech i ofiarą całopalną razem z ofiarą pokarmową — Bóg przyjmuje to, „na co go było stać”, bo prawdziwą wartość daru mierzy serce i posłuszeństwo (Mk 12:41–44).
25. Kpł 14:32: „To jest prawo dotyczące tego, na którym będzie plaga trądu, a którego nie stać na ofiarę za swoje oczyszczenie” — Bóg zamyka tę sekcję wyraźną gwarancją prawną dla ludzi o skromnych środkach.
26. Kpł 14:21–32: W świetle Ewangelii każdy człowiek jest duchowo „ubogi”, bo nikogo nie stać na wykupienie własnej duszy (Ps 49:8–9; Mt 5:3) — dlatego sam Chrystus stał się naszą Ofiarą bez ceny i bez pieniędzy (Iz 55:1; 1 P 1:18–19)!
27. Kpł 14:21–32: Wspólnota Kościoła musi strzec tego samego ducha: nigdy nie wolno różnicować szacunku i miłości wobec ludzi ze względu na ich stan posiadania (Jk 2:1–5; Ga 3:28).

CZĘŚĆ IV. PLAGA W DOMU W ZIEMI KANAAN — ODPOWIEDZIALNOŚĆ ZA MIEJSCE ŻYCIA (KPŁ 14:33–57)
28. Kpł 14:33–34: „Gdy wejdziecie do ziemi Kanaan, którą daję wam w posiadanie, a ja dopuszczę plagę trądu na jakimś domu z waszej posiadłości” — zanim Izrael zdobył choćby jedno miasto w Kanaanie, Bóg uczy, że świętość obejmuje także przyszłe domy z kamienia!
29. Kpł 14:35: „właściciel domu przyjdzie i powie kapłanowi: Zdaje mi się, jakby plaga trądu jest w moim domu” — odpowiedzialny gospodarz nie ukrywa niebezpiecznego grzyba czy pleśni ze wstydu lub oszczędności, lecz zgłasza problem od razu!
30. Kpł 14:36: „kapłan każe opróżnić dom, zanim sam wejdzie, aby obejrzeć tę plagę, żeby się nie zanieczyściło to wszystko, co jest w domu” — niezwykła mądrość praktyczna i życzliwość: prawo chroni naczynia, żywność i sprzęty rodziny przed niepotrzebną stratą!
31. Kpł 14:37–39: Zielonkawe lub czerwonawe wgłębienia na ścianach (toksyczna pleśń ścienna) powodowały zamknięcie domu na siedem dni — znowu cierpliwe badanie przed jakąkolwiek decyzją o zniszczeniu.
32. Kpł 14:40–42: Gdy plaga rosła, wyrywano tylko skażone kamienie, oskrobywano tynk wewnątrz i wstawiano inne kamienie oraz nowy tynk — najpierw ratunek i naprawa tego, co jeszcze można ocalić!
33. Kpł 14:43–45: Jeśli jednak skażenie odradzało się po naprawie, był to „złośliwy trąd w domu” — wtedy należało dom zburzyć i wynieść gruz poza miasto dla ocalenia zdrowia mieszkańców (por. 1 Kor 3:16–17; 2 Kor 5:1).
34. Kpł 14:46–47: Kto wszedł, spał lub jadł w zamkniętym domu, musiał wyprać szaty i oczyścić się do wieczora — środowisko, w którym przebywamy i z którego czerpiemy pokarm, realnie na nas wpływa (1 Kor 15:33).
35. Kpł 14:48–53: Jeśli po tynkowaniu plaga ustąpiła, kapłan ogłaszał dom czystym i dokonywał przebłagania tym samym obrzędem dwóch ptaków, wody źródlanej, drewna cedrowego, hizopu i karmazynu!
36. Kpł 14:54–57: „Aby pouczać, kiedy coś jest nieczyste, a kiedy czyste. To jest prawo dotyczące trądu” — uroczysty epilog rozdziałów trzynastego i czternastego wskazuje, że całe życie człowieka — ciało, ubranie i dom — należy do świętego Boga!

CZĘŚĆ V. CHRYSTOCENTRYZM — DWA PTAKI, KREW, DUCH ŚWIĘTY I NOWY DOM BOŻY (KPŁ 14 → NOWY TESTAMENT)
37. Mt 8:4; Mk 1:44; Łk 5:14: Po natychmiastowym uzdrowieniu trędowatego Pan Jezus posyła go do kapłana: „ofiaruj za swoje oczyszczenie to, co nakazał Mojżesz, na świadectwo dla nich” — Jezus potwierdził wagę Kpł 14, by kapłani rozpoznali przyjście Mesjasza!
38. Łk 17:11–19: Dziesięciu trędowatych posłanych przez Jezusa do kapłanów według Kpł 14 zostało oczyszczonych w drodze — a wdzięczny Samarytanin wrócił wprost do Jezusa, bo rozpoznał w Nim prawdziwego Arcykapłana!
39. J 19:34; 1 J 5:6: Gdy rzymski żołnierz przebił bok Jezusa na krzyżu, „natychmiast wypłynęła krew i woda” — gliniane naczynie Jego ciała (2 Kor 4:7) wydało podwójny strumień oczyszczenia, zapowiedziany w Kpł 14:5!
40. Rz 4:25; 1 Kor 15:3–4: Dwa ptaki z Kpł 14:4–7 nie oznaczają dwóch Chrystusów, lecz jedno doskonałe dzieło Zbawiciela: zabity ptak wskazuje na Jego śmierć za nasze grzechy, a żywy ptak noszący znak krwi ku niebu — na Jego zmartwychwstanie i wniebowstąpienie!
41. Ps 51:9; Hbr 9:13–14: Dawid wołał po grzechu: „Oczyść mnie hizopem, a będę czysty” (Ps 51:9), a List do Hebrajczyków wyjaśnia, że o ileż bardziej „krew Chrystusa... oczyści wasze sumienie z martwych uczynków, abyście służyli Bogu żywemu”!
42. Ef 1:13; 2 Kor 1:21–22; 1 Kor 6:11: Dokładna kolejność z Kpł 14:14–18 (najpierw krew na uchu, ręce i nodze, potem oliwa na tej samej krwi!) jest fundamentem nauki o zbawieniu: najpierw obmycie krwią Jezusa z łaski przez wiarę, a na tej podstawie pieczęć i namaszczenie Duchem Świętym!
43. Łk 24:1; J 20:1, 26; Kol 2:11–12: „Ósmy dzień” z Kpł 14:10 i 23 zwiastuje dzień po szabacie — poranek Zmartwychwstania Jezusa, początek nowego stworzenia i nowego życia w Chrystusie!
44. 1 P 2:4–5; 2 Kor 5:1–4: Jak skażony dom był burzony i odnawiany nowymi kamieniami (Kpł 14:42–45), tak zburzenie naszego śmiertelnego „namiotu” ustępuje miejsca wiecznej budowli od Boga i Kościołowi z „żywych kamieni”!
45. Ap 1:5–6; Ap 21:3–5: Ten, który „umiłował nas i obmył nas z naszych grzechów swoją krwią, i uczynił nas królami i kapłanami Bogu”, wprowadzi swój lud do Nowego Jeruzalem, gdzie nie będzie już żadnej choroby, wykluczenia ani śmierci!

JEZUS W CENTRUM — 6 WGLĄDÓW CHRYSTOCENTRYCZNYCH
1. Jezus Chrystus — Kapłan Wychodzący Poza Obóz (Kpł 14:3; Flp 2:6–8): Nie czekał, aż sami zdołamy się uzdrowić i wejść przed tron Boga, lecz pierwszy wyszedł poza bramy nieba i obozu, by nas odnaleźć i oczyścić!
2. Jezus Chrystus — Ofiarowany i Zmartwychwstały w Obrzędzie Dwóch Ptaków (Kpł 14:4–7; Rz 4:25): W Jego przebitym boku (krew i woda, J 19:34) oraz pustym grobie wypełnił się znak zabitego ptaka i ptaka wznoszącego się na wolność!
3. Jezus Chrystus — Ten, Który Krew Stawia Przed Oliwą (Kpł 14:14–18; Ef 1:13): Najpierw obmywa nasze ucho, ręce i kroki własną krwią przebaczenia, a potem na tym bezpiecznym fundamencie namaszcza nas Duchem Świętym do służby!
4. Jezus Chrystus — Przyjaciel Ubogich i Bezsilnych (Kpł 14:21–32; 2 Kor 8:9): Będąc bogatym, dla nas stał się ubogim, aby nikt nie był wykluczony z pełni oczyszczenia i godności dziecka Bożego.
5. Jezus Chrystus — Pan Naszego Ósmego Dnia i Nowego Życia (Kpł 14:10; J 20:1): Jego zmartwychwstanie otworzyło dla wierzących poranek nowego stworzenia, w którym dawne potępienie przeminęło na zawsze.
6. Jezus Chrystus — Budowniczy i Stróż Czystego Domu (Kpł 14:33–53; 1 P 2:5): Oczyszcza nie tylko pojedyncze sumienia, ale pragnie uzdrawiać nasze rodziny, domy i zbór, usuwając skażenie grzechu i odbudowując na żywych kamieniach.

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 14:3 → Łk 19:10 (Wyjście poza obóz): Dlaczego to kapłan musiał wyjść do chorego poza obóz i jak czyni to dziś Jezus wobec zagubionych?
• Kpł 14:4–7 → Ps 51:9 (Hizop i pokropienie): Co miał na myśli Dawid, modląc się: „Oczyść mnie hizopem, a będę czysty”?
• Kpł 14:5 → J 19:34; 1 J 5:6 (Krew i woda): Jak zabicie ptaka nad wodą źródlaną łączy się z wodą i krwią z przebitego boku Chrystusa?
• Kpł 14:6–7 → Rz 4:25 (Śmierć i zmartwychwstanie): W jaki sposób dwa ptaki razem tworzą pełny obraz naszego usprawiedliwienia w Chrystusie?
• Kpł 14:8–9 → 2 Kor 5:17 (Całkowite odnowienie): Czego uczy podwójne obmycie i ogolenie o radykalnym zerwaniu z dawnym życiem?
• Kpł 14:10 → J 20:1, 26 (Ósmy dzień): Dlaczego kulminacja oczyszczenia przypadała właśnie na dzień ósmy — pierwszy po szabacie?
• Kpł 14:14 → Wj 29:20; Kpł 8:23 (Ucho, ręka, stopa): Dlaczego były trędowaty otrzymuje dokładnie ten sam znak krwi co arcykapłan Aaron?
• Kpł 14:17–18 → Ef 1:13; 2 Kor 1:21–22 (Krew a potem oliwa): Dlaczego oliwa Ducha Świętego była kładziona dokładnie na ślad krwi, a nigdy zamiast niej?
• Kpł 14:21–22 → Łk 2:22–24 (Ofiara ubogich): Jakie świadectwo daje fakt, że Maryja i Józef przynieśli do świątyni parę synogarlic lub gołębi?
• Kpł 14:25–31 → Ga 3:28; Jk 2:1–5 (Równość w łasce): Dlaczego w Bożym oczyszczeniu ubogi otrzymywał dokładnie tę samą krew i oliwę co bogaty?
• Kpł 14:35–45 → 1 Kor 3:16–17 (Czystość domu): Jak roztropna walka ze skażeniem ścian przekłada się na strzeżenie czystości naszych domów i serc?
• Kpł 14:4–7 → Mt 8:4; Łk 17:14 (Świadectwo dla kapłanów): Dlaczego Pan Jezus posyłał uzdrowionych trędowatych do kapłanów zgodnie z Prawem Mojżesza?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Bóg nie zostawia nikogo na stałe za bramą: Jezus sam wychodzi poza obóz, by oczyścić moje serce i przywrócić mnie do domu Ojca (Kpł 14:3; Łk 19:10).
• 2. Moje zbawienie opiera się na śmierci i zmartwychwstaniu Chrystusa — jak żywy ptak niosący znak krwi ku niebu, żyję w darowanej wolności (Kpł 14:7; Rz 4:25).
• 3. Przez krew Jezusa jestem nie tylko uleczony, ale konsekrowany jak kapłan: moje ucho słucha Boga, moje ręce Mu służą, a stopy idą Jego drogą (Kpł 14:14; 1 P 2:9).
• 4. Najpierw łaska przebaczenia we krwi Chrystusa, potem moc i namaszczenie Ducha Świętego — nigdy nie odwracam tego porządku Ewangelii (Kpł 14:17; Ef 1:13).
• 5. W oczach Boga wartość człowieka nie zależy od portfela — ubogi i bogaty otrzymują dokładnie tę samą pełnię łaski (Kpł 14:21–32; Ga 3:28).
• 6. Dzień po dniu zrywam z pozostałościami dawnego skażenia, pielęgnując czystość myśli, mowy i codziennych wyborów (Kpł 14:8–9; 2 Kor 5:17).
• 7. Jestem odpowiedzialny za duchowe i zdrowotne bezpieczeństwo mojego domu — nie ukrywam „pleśni” kompromisu w ścianach codzienności (Kpł 14:35–45).
• 8. W ten przedświąteczny czas pamiętam, że Chrystus przyjął ubóstwo glinianego naczynia, abym ja stał się bogatym dziedzicem Jego królestwa (Kpł 14:5; 2 Kor 8:9)!

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Czy pamiętasz chwilę, w której to Pan Jezus pierwszy wyszedł poza obóz Twojego wstydu i grzechu, aby wyjść Ci naprzeciw (Kpł 14:3)?
2. Czy żyjesz dziś w wolności „wypuszczonego ptaka” na otwarte pole, czy pozwalasz poczuciu winy trzymać Cię w dawnej klatce (Kpł 14:7; Rz 8:1)?
3. Do jakich treści otwierasz dzisiaj swoje prawe ucho, czym zajmujesz swoje ręce i dokąd prowadzą Cię Twoje stopy (Kpł 14:14)?
4. Czy budujesz swoje życie duchowe na fundamencie krwi Jezusa i namaszczenia Duchem Świętym, zamiast próbować zasłużyć na miłość Boga własnym wysiłkiem (Kpł 14:17)?
5. Czy we wspólnocie i przed Świętami traktujesz osoby uboższe z taką samą godnością i troską, z jaką czynił to Bóg w Kpł 14:21–32?
6. Czy w Twoim domu lub mieszkaniu jest jakiś ukryty obszar — spór, zły nawyk albo toksyczna treść — który jak plaga na ścianie wymaga szczerego oczyszczenia (Kpł 14:35–42)?
7. Jak możesz dzisiaj okazać cierpliwą mądrość kapłana z wersetu 36, chroniąc najbliższych przed szkodą zamiast niszczyć wszystko w gniewie?
8. Co z czternastego rozdziału Księgi Kapłańskiej najbardziej budzi dziś Twoją wdzięczność przed Świętami?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 14:1–57)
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
Czternasty rozdział Księgi Kapłańskiej jest jednym z najpiękniejszych świadectw o tym, że Bóg nigdy nie cieszy się z wykluczenia człowieka, lecz sam przygotowuje drogę pełnego powrotu do życia! Kapłan wychodzi poza obóz; nad glinianym naczyniem i wodą źródlaną ginie jeden ptak, aby drugi — zanurzony we krwi — wzniósł się wolny na otwarte pole; a ósmego dnia krew i oliwa poświęcają całe ciało od ucha po stopy, otwierając serce na służbę Bogu na równi bogatym i ubogim.

Podejmij dziś w środę decyzję wdzięczności i oddania: przyjmij wolność kupioną krwią i zmartwychwstaniem Jezusa Chrystusa i poświęć Mu swoje ucho, ręce, kroki oraz cały swój dom!

MOJA DECYZJA:
„Panie Jezu Chryste! Dziękuję Ci, że sam wyszedłeś poza obóz na moje spotkanie i otworzyłeś mi drogę do domu Ojca! Wierzę, że Twoja śmierć i Twoje zmartwychwstanie oczyściły mnie raz na zawsze. Oddaję Ci dzisiaj moje prawe ucho, aby słuchało Twojego Słowa, moje ręce, aby służyły z miłością, i moje stopy, aby kroczyły w Twojej światłości. Oczyszczaj moje serce i cały mój dom Twoją łaską!”

MODLITWA NA 23 GRUDNIA 2026 R.
Święty i Miłosierny Boże, Ojcze naszego Pana Jezusa Chrystusa! Dziękujemy Ci za pięćdziesiąt siedem wersetów czternastego rozdziału Księgi Kapłańskiej, które jak zwierciadło odbijają piękno Ewangelii: Twoje wyjście poza obóz, krew i wodę źródlaną, wolny lot żywego ptaka oraz troskę o najuboższych i nasze domy.
Dziękujemy Ci, Panie Jezu, że w Swoim kruchym człowieczeństwie oddałeś życie za nasze grzechy i zmartwychwstałeś ósmego dnia dla naszego usprawiedliwienia.
Poświęć dzisiaj nasze uszy na słuchanie Twojego głosu, nasze dłonie do czynienia dobra i nasze drogi do chodzenia w prawdzie. Strzeż naszych mieszkań od wszelkiego zła, daj pokój naszym rodzinom i uczyń nas hojnymi wobec potrzebujących w ten grudniowy dzień. Przez Jezusa Chrystusa, naszego Pana. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj wszystkie pięćdziesiąt siedem wersetów Kpł 14:1–57 w przekładzie UBG i zapamiętaj werset Kpł 14:7 o siedmiokrotnym pokropieniu i wypuszczeniu żywego ptaka.
[ ] 2. Przeczytaj Mt 8:4, Łk 17:11–19, J 19:34 oraz Rz 4:25, śledząc związek między obrzędem z dwóch ptaków a śmiercią i zmartwychwstaniem Chrystusa.
[ ] 3. W krótkiej modlitwie poświęć dzisiaj Bogu swoje „prawe ucho, prawy kciuk i wielki palec prawej nogi” (Kpł 14:14) — słuchanie, pracę i kierunek życia.
[ ] 4. Rozejrzyj się po swoim domu lub relacjach rodzinnych: uporządkuj przed Świętami jedną zaniedbaną sprawę, by zapanowały czystość i pokój (Kpł 14:35–48).
[ ] 5. Pamiętaj o ubogich z Kpł 14:21–32: wesprzyj dzisiaj dyskretnie osobę w trudniejszej sytuacji dobrym słowem, posiłkiem albo drobnym darem.
[ ] 6. Podziel się na WhatsAppie lub Tablicy LUMINA odkryciem symboliki dwóch ptaków i kolejności „najpierw krew, potem oliwa” z Kpł 14!
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 14 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.

JUTRO — 24 GRUDNIA 2026 R.
DZIEŃ 85 — ŚWIĘTOŚĆ ŹRÓDEŁ ŻYCIA I DOTYK WIARY (KPŁ 15:1–33)
Jutro w czwartek (Wigilia) w piętnastym rozdziale Księgi Kapłańskiej zobaczymy Bożą troskę o godność i czystość w sferze intymnej oraz ludzką bezsilność wobec przewlekłego krwotoku — a wszystko to doprowadzi nas do wzruszającej sceny z Ewangelii Marka 5:25–34, gdy cierpiąca kobieta dotknęła płaszcza Jezusa i natychmiast została uleczona!
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 84 (12 sekcji, 45 pkt)...');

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

// ── GRAFIKA DNIA 84 (unikalna grafika z kolejki -> images/academy/daily/) ──
const queueImgPath = path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME);
const repoImgPath = path.join(REPO, IMG_REL_PATH);
if (!fs.existsSync(queueImgPath) && !fs.existsSync(repoImgPath)) {
  throw new Error(`Brak obrazu dziennego Dnia 84: ${repoImgPath}`);
}
if (fs.existsSync(queueImgPath)) {
  fs.mkdirSync(path.dirname(repoImgPath), { recursive: true });
  fs.copyFileSync(queueImgPath, repoImgPath);
} else {
  fs.mkdirSync(path.dirname(queueImgPath), { recursive: true });
  fs.copyFileSync(repoImgPath, queueImgPath);
}
const imgBuf = fs.readFileSync(repoImgPath);
console.log(`✅ Zweryfikowano grafikę Dnia 84: ${repoImgPath} (${imgBuf.length} B, md5=${crypto.createHash('md5').update(imgBuf).digest('hex')})`);

// ── BUDOWANIE STRONY HTML LEKCJI DNIA 84 (NA BAZIE WZORCA DZIEN-83) ──
console.log('🌐 Generuję plik HTML lekcji Dnia 84 (4 ścieżki Clean URLs + kolejka-publikacji)...');
let html = fs.readFileSync(path.join(REPO, 'akademia/kurscodzienny/dzien-83.html'), 'utf8').replace(/\r\n/g, '\n');

html = html.replace(/<title>Dzień 83: [^<]+<\/title>/, `<title>Dzień ${DAY_NUM}: ${TITLE} (${READING}) | Z Biblią za Pan Brat | LUMINA Bible Academy</title>`);
html = html.replace(/<meta name="description" content="[^"]+"[^>]*>/, `<meta name="description" content="Dzień ${DAY_NUM} Kursu Codziennego Pisma Świętego „Z Biblią za Pan Brat”. ${BOOK} ${READING}: ${SUBTITLE}" />`);
html = html.replace(/<link rel="canonical" href="[^"]*"[^>]*>/, `<link rel="canonical" href="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:url" content="[^"]*"[^>]*>/, `<meta property="og:url" content="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:description" content="[^"]*"[^>]*>/, `<meta property="og:description" content="${SUBTITLE}" />`);
html = html.replace(/kc_day_83_uzdrowienie_i_powrot_do_wspolnoty\.jpg(\?v=\d+)?/g, `${IMG_FILENAME}?v=20261223`);
html = html.replace(/kurscodzienny%2Fdzien-83/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(/share=dzien-83/g, `share=dzien-${DAY_NUM}`);
html = html.replace(/Dzie%C5%84%2083%3A/g, `Dzie%C5%84%20${DAY_NUM}%3A`);
html = html.replace(/Dzie%C5%84%2083/g, `Dzie%C5%84%20${DAY_NUM}`);
html = html.replace(/<span class="text-amber-400 font-semibold">Dzień 83<\/span>/, `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`);

const navBlockRegex = /<a href="\/akademia\/kurscodzienny\/dzien-82"[\s\S]*?<\/span>\s*<\/span>\s*<\/div>/;
if (!navBlockRegex.test(html)) throw new Error('Brak bloku nawigacji w dzien-83.html');
html = html.replace(
  navBlockRegex,
  `<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień ${PREV_DAY}</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień ${NEXT_DAY} (Czwartek) →</span>
        </span>
      </div>`
);

html = html.replace(/<span>Dzień 83 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/22 GRUDNIA 2026 • WTOREK/g, DATE_SHORT_UPPER);
html = html.replace(/<h1 class="[^"]+">[\s\S]*?<\/h1>/, `<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`);
html = html.replace(/<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/, `<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`);
html = html.replace(/alt="Dzień 83:[^"]*"/, `alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`);
html = html.replace(/<span>Ilustracja biblijna Christian Culture Academy \(2026\) —[^<]*<\/span>/, `<span>${IMG_CAPTION}</span>`);
html = html.replace(/Czytanie: Kpł 13:1–59/g, `Czytanie: ${READING}`);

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
html = html.replace(/<!-- LESSON BODY CONTENT[^>]*-->/, `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 23.12.2026) -->`);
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
            Dziś jest <strong class="text-white">Dzień ${DAY_NUM}</strong>: czternasty rozdział Księgi Kapłańskiej, <strong class="text-brand-gold">${READING}</strong>. Po prawie rozpoznawania chorób skóry i wykluczeniu trędowatego poza obóz z poprzedniego rozdziału Bóg otwiera przed nami drogę oczyszczenia, powrotu do domu, namaszczenia krwią i oliwą ósmego dnia oraz troski o czystość domów w Ziemi Obiecanej!
          </p>
          <p>
            Czytaj ten rozdział uważnie w przekładzie UBG: zobaczysz w obrzędzie dwóch ptaków nad wodą źródlaną poruszające proroctwo o śmierci oraz zmartwychwstaniu Pana Jezusa Chrystusa (Rz 4:25; J 19:34) oraz dowód równej łaski Boga dla ubogich i bogatych!
          </p>
          <a href="/mojabiblia?book=LEV&chapter=14" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`
);

html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Kpł 13:1–59/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=LEV&chapter=13/g, `/mojabiblia?book=LEV&chapter=14`);
html = html.replace(/\/mojabiblia\?book=LEV&amp;chapter=13/g, `/mojabiblia?book=LEV&amp;chapter=14`);
html = html.replace(
  /<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/,
  `<div class="kc-prose-reading">\n${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n\n      <!-- KLUCZE JĘZYKOWE`
);

html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Kpł 13:1–59\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(
  /Poniższe terminy hebrajskie i greckie tworzą osnowę teologiczną 13\. rozdziału Księgi Kapłańskiej[\s\S]*?<\/p>/,
  `Poniższe terminy hebrajskie tworzą osnowę teologiczną 14. rozdziału Księgi Kapłańskiej (plaga tsaraat, ptak czysty cippor, drewno cedrowe erez, karmazyn szani, hizop ezow, woda żywa chaj, oczyścić taher, ofiara za przewinienie aszam, oliwa szemen oraz przebłaganie kipper):</p>`
);
html = html.replace(
  /<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/,
  `<div class="flex flex-wrap gap-2">
          <span class="strong-chip"><span class="strong-id">H6883</span> <span class="strong-orig">צָרַעַת (tsaraat)</span> — plaga trądu u człowieka lub zakaźne skażenie domu (Kpł 14:2, 34)</span>
          <span class="strong-chip"><span class="strong-id">H6833</span> <span class="strong-orig">צִפּוֹר (cippor)</span> — czysty ptak; dwa ptaki w obrzędzie oczyszczenia (Kpł 14:4–7)</span>
          <span class="strong-chip"><span class="strong-id">H0730</span> <span class="strong-orig">אֶרֶז (erez)</span> — drewno cedrowe symbolizujące trwałość (Kpł 14:4, 6)</span>
          <span class="strong-chip"><span class="strong-id">H8144</span> <span class="strong-orig">שָׁנִי (szani)</span> — karmazyn, nić szkarłatna wskazująca na krew ofiary (Kpł 14:4, 6)</span>
          <span class="strong-chip"><span class="strong-id">H0231</span> <span class="strong-orig">אֵזוֹב (ezow)</span> — hizop używany do kropienia krwią i wodą (Kpł 14:4, 6; Ps 51:9)</span>
          <span class="strong-chip"><span class="strong-id">H2416</span> <span class="strong-orig">חַי (chaj)</span> — żywy; „woda źródlana” i „żywy ptak” na wolność (Kpł 14:5–6)</span>
          <span class="strong-chip"><span class="strong-id">H2891</span> <span class="strong-orig">טָהֵר (taher)</span> — oczyścić, ogłosić czystym przed PANEM (Kpł 14:7–9, 20)</span>
          <span class="strong-chip"><span class="strong-id">H0817</span> <span class="strong-orig">אָשָׁם (aszam)</span> — ofiara za przewinienie składana ósmego dnia (Kpł 14:12–14)</span>
          <span class="strong-chip"><span class="strong-id">H8081</span> <span class="strong-orig">שֶׁמֶן (szemen)</span> — oliwa namaszczenia kładziona na ślad krwi (Kpł 14:15–18)</span>
          <span class="strong-chip"><span class="strong-id">H3722</span> <span class="strong-orig">כָּפַר (kipper)</span> — dokonać przebłagania i pojednania przed PANEM (Kpł 14:18–20, 53)</span>
        </div>
      </section>

      <!-- THEOLOGICAL EXEGESIS`
);

html = html.replace(/Pięć części studium Kpł 13:1–59 \(45 punktów analitycznych\)/g, `Pięć części studium ${READING} (45 punktów analitycznych)`);
html = html.replace(
  /<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/,
  `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">
        <!-- CZĘŚĆ I -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">I</span>
            KAPŁAN WYCHODZI POZA OBÓZ — DWA PTAKI NAD WODĄ ŻYWĄ (KPŁ 14:1–7)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>1. Kpł 14:1–2:</strong> „Takie będzie prawo dotyczące trędowatego w dniu jego oczyszczenia” — Bóg nie poprzestaje na diagnozie skażenia, lecz ustanawia drogę pełnego powrotu.</p>
            <p><strong>2. Kpł 14:3:</strong> „A kapłan wyjdzie poza obóz” — ponieważ chory nie mógł wejść do obozu, to kapłan sam idzie poza bramę na jego spotkanie (por. Łk 19:10; Flp 2:6–8).</p>
            <p><strong>3. Kpł 14:3:</strong> Kapłan sprawdza, że „plaga trądu została uleczona” — uzdrowienie przychodziło od Boga, a kapłan oficjalnie przywracał człowieka do życia we wspólnocie.</p>
            <p><strong>4. Kpł 14:4:</strong> Cztery znaki obrzędu: dwa żywe czyste ptaki (<em>cippor</em>, H6833), drewno cedrowe (<em>erez</em>, H0730), karmazyn (<em>szani</em>, H8144) i hizop (<em>ezow</em>, H0231).</p>
            <p><strong>5. Kpł 14:5:</strong> „każe zabić jednego ptaka nad naczyniem glinianym, nad wodą źródlaną” — glina mówi o kruchym człowieczeństwie (2 Kor 4:7), a żywa woda z krwią zapowiada przebity bok Chrystusa (J 19:34).</p>
            <p><strong>6. Kpł 14:6:</strong> Żywy ptak zostaje zanurzony we krwi zabitego ptaka — ofiara jednego staje się źródłem wolności drugiego!</p>
            <p><strong>7. Kpł 14:7:</strong> „I pokropi siedem razy oczyszczającego się od trądu, i uzna go za czystego (<em>taher</em>, H2891)” — siedmiokrotność oznacza doskonałość i pewność przebaczenia (Ps 51:9).</p>
            <p><strong>8. Kpł 14:7:</strong> „a żywego ptaka wypuści na otwarte pole” — ptak unoszący ślad krwi w wolnym locie ku niebu zwiastuje śmierć i zmartwychwstanie Chrystusa dla naszego usprawiedliwienia (Rz 4:25)!</p>
            <p><strong>9. Kpł 14:1–7:</strong> Kto został obmyty przez Chrystusa, jest jak ptak uwolniony na otwartą przestrzeń Bożej łaski (J 8:36; Ga 5:1).</p>
          </div>
        </div>

        <!-- CZĘŚĆ II -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
            OBMYCIE, ÓSMY DZIEŃ NOWEGO POCZĄTKU ORAZ KREW POD OLIWĄ (KPŁ 14:8–20)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>10. Kpł 14:8:</strong> Po wypraniu szat, ogoleniu i kąpieli człowiek wchodzi do obozu, lecz przez siedem dni mieszka poza własnym namiotem — roztropne, stopniowe przywrócenie do domu.</p>
            <p><strong>11. Kpł 14:9:</strong> Siódmego dnia goli wszystkie włosy (głowę, brodę, brwi) i ponownie się obmywa — całkowite zerwanie z dawną nieczystością, obraz nowego stworzenia (2 Kor 5:17).</p>
            <p><strong>12. Kpł 14:10–11:</strong> „Ósmego dnia weźmie dwa baranki bez skazy i jedną owcę jednoroczną bez skazy...” — ósmy dzień to biblijny znak nowego stworzenia i poranka zmartwychwstania (Łk 24:1)!</p>
            <p><strong>13. Kpł 14:11:</strong> „postawi człowieka, który ma być oczyszczony... przed PANEM, u wejścia do Namiotu Zgromadzenia” — dawny wygnaniec staje teraz blisko Bożej obecności.</p>
            <p><strong>14. Kpł 14:12–13:</strong> Złożenie baranka jako ofiary za przewinienie (<em>aszam</em>, H0817) i kołysanie go wraz z oliwą przed PANEM — zadośćuczynienie przed obliczem Boga.</p>
            <p><strong>15. Kpł 14:14:</strong> „pomaże nią koniuszek prawego ucha oczyszczającego się, kciuk jego prawej ręki i wielki palec jego prawej nogi” — ten sam znak co przy wyświęcaniu kapłanów (Wj 29:20; Kpł 8:23)!</p>
            <p><strong>16. Kpł 14:14:</strong> Były trędowaty wraca jako uświęcony sługa Boga: jego ucho ma słuchać Słowa, ręka ma służyć, a stopa chodzić ścieżkami PANA (1 P 2:9)!</p>
            <p><strong>17. Kpł 14:15–17:</strong> Kapłan kropi siedem razy oliwą (<em>szemen</em>, H8081) i pomazuje ucho, kciuk oraz palec nogi „nad miejscem pomazanym krwią” — Duch Święty spoczywa wyłącznie na fundamencie krwi Chrystusa (Ef 1:13)!</p>
            <p><strong>18. Kpł 14:18–20:</strong> Wylanie reszty oliwy na głowę oraz ofiara za grzech, całopalna i pokarmowa dokonują pełnego przebłagania (<em>kipper</em>, H3722): „i będzie on czysty”!</p>
          </div>
        </div>

        <!-- CZĘŚĆ III -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
            ŁASKA DLA UBOGICH — ŻADEN BIEDAK NIE JEST WYKLUCZONY (KPŁ 14:21–32)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>19. Kpł 14:21:</strong> „Jeśli jednak jest on tak ubogi, że nie stać go na to...” — Boże prawo nie zamyka drzwi świątyni przed ludźmi o pustych kieszeniach!</p>
            <p><strong>20. Kpł 14:21–22:</strong> Zamiast trzech owiec ubogi przynosi jednego baranka, mniejszą miarę mąki, log oliwy oraz dwie synogarlice albo dwa młode gołębie — jak później Maryja i Józef (Łk 2:22–24).</p>
            <p><strong>21. Kpł 14:23–24:</strong> Ubogi staje ósmego dnia przed Namiotem Zgromadzenia, a kapłan kołysze jego dar przed PANEM z identycznym szacunkiem.</p>
            <p><strong>22. Kpł 14:25:</strong> Krew baranka pomazuje prawe ucho, kciuk i wielki palec nogi ubogiego — w cenie odkupienia nie ma „tańszej” wersji łaski!</p>
            <p><strong>23. Kpł 14:26–29:</strong> Kapłan kropi siedem razy oliwą i kładzie ją na ślad krwi oraz na głowę ubogiego — to samo namaszczenie Duchem Świętym dla biednego i zamożnego!</p>
            <p><strong>24. Kpł 14:30–31:</strong> Dwie synogarlice lub dwa gołębie dopełniają przebłagania — Bóg liczy nie wysokość sumy, lecz wiarę i oddanie serca (Mk 12:41–44).</p>
            <p><strong>25. Kpł 14:32:</strong> „To jest prawo dotyczące tego... którego nie stać na ofiarę za swoje oczyszczenie” — pisemna ochrona najsłabszych w samym sercu Tory.</p>
            <p><strong>26. Kpł 14:21–32:</strong> Wobec świętości Boga wszyscy jesteśmy duchowo ubogimi żebrakami (Mt 5:3; Ps 49:8–9), którym Chrystus darował zbawienie „bez pieniędzy i bez ceny” (Iz 55:1)!</p>
            <p><strong>27. Kpł 14:21–32:</strong> Zbór Chrystusa ma obowiązek traktować ubogich z równą czcią i miłością bez stronniczości (Jk 2:1–5; Ga 3:28).</p>
          </div>
        </div>

        <!-- CZĘŚĆ IV -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
            PLAGA W DOMU W ZIEMI KANAAN — ODPOWIEDZIALNOŚĆ ZA MIEJSCE ŻYCIA (KPŁ 14:33–57)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>28. Kpł 14:33–34:</strong> „Gdy wejdziecie do ziemi Kanaan... a ja dopuszczę plagę trądu na jakimś domu” — Bóg wychowuje naród do życia w stałych domostwach, zanim jeszcze wszedł do Ziemi Obiecanej.</p>
            <p><strong>29. Kpł 14:35:</strong> „właściciel domu przyjdzie i powie kapłanowi: Zdaje mi się, jakby plaga trądu jest w moim domu” — mądry gospodarz nie zataja toksycznej pleśni na ścianach!</p>
            <p><strong>30. Kpł 14:36:</strong> „kapłan każe opróżnić dom, zanim sam wejdzie... żeby się nie zanieczyściło to wszystko, co jest w domu” — pełna taktu ochrona sprzętów i mienia rodziny!</p>
            <p><strong>31. Kpł 14:37–39:</strong> Zielonkawe lub czerwonawe wgłębienia na murach prowadzą do siedmiodniowego zamknięcia domu w celu rzetelnej obserwacji.</p>
            <p><strong>32. Kpł 14:40–42:</strong> Jeśli plaga rośnie, usuwa się zarażone kamienie poza miasto, oskrobuje wnętrze oraz wstawia inne kamienie i nowy tynk — szansa na gruntowną odnowę domu.</p>
            <p><strong>33. Kpł 14:43–45:</strong> Jeśli skażenie wraca mimo naprawy, dom trzeba zburzyć dla dobra mieszkańców — podobnie nieuleczalnego buntu zepsucia nie wolno tylko zamalowywać (1 Kor 3:16–17).</p>
            <p><strong>34. Kpł 14:46–47:</strong> Kto wszedł, spał lub jadł w zamkniętym domu, musiał wyprać szaty — otoczenie i duchowa atmosfera domu kształtują człowieka (1 Kor 15:33).</p>
            <p><strong>35. Kpł 14:48–53:</strong> Uzdrowiony po tynkowaniu dom oczyszcza się tym samym obrzędem dwóch ptaków, wody źródlanej, cedru, hizopu i karmazynu — pokój Boży wraca pod dach!</p>
            <p><strong>36. Kpł 14:54–57:</strong> „Aby pouczać, kiedy coś jest nieczyste, a kiedy czyste” — uroczyste zwieńczenie traktatu Kpł 13–14 o świętości całego życia ludu Bożego.</p>
          </div>
        </div>

        <!-- CZĘŚĆ V -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
            CHRYSTOCENTRYZM — DWA PTAKI, KREW, DUCH ŚWIĘTY I NOWY DOM BOŻY (KPŁ 14 → NOWY TESTAMENT)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>37. Mt 8:4; Mk 1:44; Łk 5:14:</strong> Po uzdrowieniu trędowatego Jezus posłał go do kapłana z darem według Kpł 14 „na świadectwo dla nich” — wypełnienie Prawa potwierdzało Jego mesjańską moc!</p>
            <p><strong>38. Łk 17:11–19:</strong> Dziesięciu trędowatych posłanych według Kpł 14 doznało oczyszczenia w drodze, a uzdrowiony Samarytanin oddał chwałę samemu Jezusowi.</p>
            <p><strong>39. J 19:34; 1 J 5:6:</strong> Z przebitego boku Chrystusa na krzyżu wypłynęła „krew i woda” — wypełnienie znaku glinianego naczynia i źródlanej wody z Kpł 14:5!</p>
            <p><strong>40. Rz 4:25; 1 Kor 15:3–4:</strong> Zabity ptak oznacza śmierć Chrystusa za nasze grzechy, a żywy ptak ze śladem krwi wzlatujący na otwarte pole — Jego zmartwychwstanie dla naszego usprawiedliwienia!</p>
            <p><strong>41. Ps 51:9; Hbr 9:13–14:</strong> Modlitwa „Oczyść mnie hizopem” spełnia się we krwi Chrystusa, która jedyna oczyszcza sumienie z martwych uczynków.</p>
            <p><strong>42. Ef 1:13; 2 Kor 1:21–22; 1 Kor 6:11:</strong> Kolejność „najpierw krew, potem oliwa na krwi” (Kpł 14:14–18) głosi Ewangelię: najpierw przebaczenie przez wiarę, potem pieczęć Ducha Świętego!</p>
            <p><strong>43. Łk 24:1; J 20:1, 26:</strong> „Ósmy dzień” oczyszczenia (Kpł 14:10) zwiastuje pierwszy dzień po szabacie — poranek Zmartwychwstania Jezusa!</p>
            <p><strong>44. 1 P 2:4–5; 2 Kor 5:1:</strong> Nowe kamienie i odbudowa domu (Kpł 14:42) zapowiadają Kościół z „żywych kamieni” oraz wieczne mieszkanie u Boga.</p>
            <p><strong>45. Ap 1:5–6; Ap 21:3–5:</strong> Chrystus obmył nas z grzechów Swoją krwią, uczynił nas królestwem i kapłanami Bogu i wprowadzi nas do domu wolnego od wszelkiej plagi i śmierci!</p>
          </div>
        </div>
        </div>
      </section>

      <!-- ── JEZUS W CENTRUM ── -->`
);

html = html.replace(
  /(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Jezus Chrystus — Kapłan Wychodzący Poza Obóz, Zabity i Zmartwychwstały dla Naszej Wolności
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            <strong>1. Jezus Chrystus — Kapłan Wychodzący Poza Obóz (Kpł 14:3; Łk 19:10):</strong> Gdy człowiek wykluczony nie miał prawa przekroczyć bramy, On sam zszedł z nieba i wyszedł poza obóz, by nas odnaleźć i podnieść!
          </p>
          <p>
            <strong>2. Jezus Chrystus — Śmierć i Zmartwychwstanie w Znaku Dwóch Ptaków (Kpł 14:4–7; Rz 4:25):</strong> Gliniane naczynie Jego człowieczeństwa wydało krew i wodę na Golgocie (J 19:34), a zmartwychwstanie otworzyło nam niebo jak wypuszczonemu ptakowi!
          </p>
          <p>
            <strong>3. Jezus Chrystus — Dawca Krwi Przed Oliwą Ducha Świętego (Kpł 14:14–18; Ef 1:13):</strong> Najpierw oczyszcza nasze ucho, ręce i kroki własną krwią przebaczenia, a potem na tej krwi pieczętuje nas Duchem Świętym do służby kapłańskiej!
          </p>
          <p>
            <strong>4. Jezus Chrystus — Równa Łaska dla Ubogich i Bezsilnych (Kpł 14:21–32; 2 Kor 8:9):</strong> Stał się dla nas ubogim, aby nikt z powodu braku sił czy środków nie pozostał poza pełnią oczyszczenia!
          </p>
          <p>
            <strong>5. Jezus Chrystus — Pan Naszego Ósmego Dnia (Kpł 14:10; J 20:1):</strong> W poranek zmartwychwstania rozpoczął nowe stworzenie, w którym dawna nieczystość przeminęła raz na zawsze!
          </p>
          <p>
            <strong>6. Jezus Chrystus — Stróż i Odnawiacz Naszych Domów (Kpł 14:33–53; 1 P 2:5):</strong> Oczyszcza nie tylko sumienia, lecz także nasze rodziny i relacje, budując swój żywy dom w tę grudniową środę!
          </p>
          <div class="pt-2">
            <a href="/mojabiblia?book=LEV&chapter=14" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]">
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
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 14:3 → Łk 19:10 (Wyjście poza obóz)</strong>: Dlaczego kapłan musiał wyjść do chorego poza obóz i jak czyni to Jezus wobec zagubionych?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 14:4–7 → Ps 51:9 (Hizop i pokropienie)</strong>: Co miał na myśli Dawid, modląc się: „Oczyść mnie hizopem, a będę czysty”?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 14:5 → J 19:34; 1 J 5:6 (Krew i woda)</strong>: Jak zabicie ptaka nad wodą źródlaną łączy się z krwią i wodą z boku Chrystusa?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 14:6–7 → Rz 4:25 (Dwa ptaki a Pascha)</strong>: W jaki sposób oba ptaki razem ukazują śmierć i zmartwychwstanie Jezusa?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 14:8–9 → 2 Kor 5:17 (Nowe stworzenie)</strong>: Czego uczy podwójne obmycie i ogolenie o całkowitym zerwaniu z przeszłością?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 14:10 → J 20:1, 26 (Ósmy dzień)</strong>: Dlaczego punkt kulminacyjny oczyszczenia przypadał właśnie na ósmy dzień — pierwszy po szabacie?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 14:14 → Wj 29:20 (Ucho, ręka, stopa)</strong>: Dlaczego były trędowaty otrzymuje dokładnie ten sam znak krwi co arcykapłan Aaron?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 14:17–18 → Ef 1:13 (Krew przed oliwą)</strong>: Dlaczego oliwę Ducha Świętego kładziono dokładnie na ślad krwi, a nigdy zamiast niej?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 14:21–22 → Łk 2:22–24 (Ofiara ubogich)</strong>: Co mówi fakt, że Maryja i Józef przynieśli do świątyni parę synogarlic lub gołębi?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 14:25–31 → Ga 3:28; Jk 2:1–5 (Równość w łasce)</strong>: Dlaczego w oczyszczeniu ubogi otrzymywał tę samą krew i oliwę co bogaty?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 14:35–45 → 1 Kor 3:16–17 (Czystość domu)</strong>: Jak walka ze skażeniem ścian uczy strzeżenia duchowej czystości naszych domów?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 14:4–7 → Mt 8:4; Łk 17:14 (Świadectwo)</strong>: Dlaczego Pan Jezus posyłał uzdrowionych do kapłanów zgodnie z Prawem Mojżesza?</div>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          8 Prawd z Dnia ${DAY_NUM} — dwa ptaki, krew pod oliwą i powrót do życia — co zmienia się w moim patrzeniu
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. Bóg nie zostawia nikogo na stałe za bramą: Jezus sam wyszedł poza obóz, aby mnie odnaleźć i oczyścić (Kpł 14:3; Łk 19:10).</strong></p>
          <p>• <strong>2. Moje zbawienie opiera się na śmierci i zmartwychwstaniu Chrystusa — żyję w darowanej wolności jak wypuszczony ptak (Kpł 14:7; Rz 4:25).</strong></p>
          <p>• <strong>3. Przez krew Baranka jestem poświęcony do służby: moje ucho słucha Boga, ręce Mu służą, a stopy idą Jego drogą (Kpł 14:14; 1 P 2:9).</strong></p>
          <p>• <strong>4. Najpierw przebaczenie we krwi Jezusa, potem namaszczenie Duchem Świętym — nigdy nie odwracam kolejności Ewangelii (Kpł 14:17; Ef 1:13).</strong></p>
          <p>• <strong>5. Przed Bogiem ubogi i bogaty otrzymują tę samą pełnię łaski — wartość człowieka nie zależy od portfela (Kpł 14:21–32; Ga 3:28).</strong></p>
          <p>• <strong>6. Codziennie zrywam z pozostałościami dawnego skażenia, pielęgnując czystość myśli, mowy i wyborów (Kpł 14:8–9; 2 Kor 5:17).</strong></p>
          <p>• <strong>7. Jestem odpowiedzialny za zdrową i czystą atmosferę mojego domu — nie ukrywam „pleśni” kompromisu w ścianach codzienności (Kpł 14:35–45).</strong></p>
          <p>• <strong>8. W tę przedświąteczną środę dziękuję Jezusowi, że przyjął kruche naczynie człowieczeństwa, abym stał się dziedzicem życia (Kpł 14:5; 2 Kor 8:9)!</strong></p>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Refleksja Osobista — Spójrz w Światło Słowa (${READING})
        </h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Czy pamiętasz chwilę, gdy to Jezus pierwszy wyszedł poza obóz Twojego wstydu, aby wyjść Ci naprzeciw (Kpł 14:3)?</p>
          <p>2. Czy żyjesz dziś w wolności „wypuszczonego ptaka” na otwarte pole, czy pozwalasz poczuciu winy trzymać Cię w dawnej klatce (Kpł 14:7; Rz 8:1)?</p>
          <p>3. Do jakich treści otwierasz dzisiaj swoje prawe ucho, czym zajmujesz ręce i dokąd prowadzą Cię Twoje stopy (Kpł 14:14)?</p>
          <p>4. Czy budujesz swoją pobożność na fundamencie krwi Jezusa i namaszczenia Duchem Świętym, zamiast próbować zasłużyć na łaskę (Kpł 14:17)?</p>
          <p>5. Czy przed Świętami traktujesz osoby uboższe z taką samą godnością i troską, z jaką czynił to Bóg w Kpł 14:21–32?</p>
          <p>6. Czy w Twoim domu lub relacjach jest jakiś ukryty obszar — spór, zły nawyk lub toksyczna treść — wymagający szczerego oczyszczenia (Kpł 14:35–42)?</p>
          <p>7. Jak możesz dziś okazać mądrość kapłana z wersetu 36, chroniąc najbliższych przed szkodą zamiast reagować gniewem?</p>
          <p>8. Co z czternastego rozdziału Księgi Kapłańskiej najbardziej budzi dziś Twoją wdzięczność przed Świętami?</p>
        </div>
      $2`
);

html = html.replace(/20 Pytań z Kpł 13 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Kpł 14 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Kpł 13/g, `Po przeczytaniu Kpł 14`);

html = html.replace(
  /(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Przyjmuję Wolność Wypuszczonego Ptaka i Poświęcam Bogu Ucho, Ręce, Kroki oraz Dom!
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            Czternasty rozdział Księgi Kapłańskiej pokazuje Boga, który nie chce śmierci ani wiecznej izolacji człowieka, lecz sam wychodzi poza obóz, by przywrócić go do pełni życia! Zabity ptak nad wodą źródlaną oraz żywy ptak unoszący ślad krwi ku niebu ogłaszają odkupienie i zmartwychwstanie Jezusa Chrystusa, a krew pod oliwą poświęca całe ciało od ucha po stopy — bez różnicy między bogatym a ubogim!
          </p>
          <p>
            Podejmij dziś w środę decyzję wdzięczności i oddania: przyjmij oczyszczenie krwią Baranka, otwórz serce na Ducha Świętego i zaproś Chrystusa do każdego pomieszczenia swojego domu!
          </p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">
              „Panie Jezu Chryste! Dziękuję Ci, że sam wyszedłeś poza obóz na moje spotkanie i otworzyłeś mi drogę do domu Ojca! Wierzę, że Twoja śmierć i Twoje zmartwychwstanie oczyściły mnie raz na zawsze. Oddaję Ci dzisiaj moje prawe ucho, aby słuchało Twojego Słowa, moje ręce, aby służyły z miłością, i moje stopy, aby kroczyły w Twojej światłości. Oczyszczaj moje serce i cały mój dom Twoją łaską!”
            </p>
          </div>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Modlitwa o Wolność Odkupienia, Namaszczenie i Pokój Domu
        </h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          <p>
            Święty i Miłosierny Boże, Ojcze naszego Pana Jezusa Chrystusa! Dziękujemy Ci za pięćdziesiąt siedem wersetów czternastego rozdziału Księgi Kapłańskiej, które ukazują Twoje wyjście poza obóz, krew i wodę źródlaną, wolny lot żywego ptaka oraz troskę o najuboższych i nasze domy.
          </p>
          <p>
            Dziękujemy Ci, Panie Jezu, że w Swoim kruchym człowieczeństwie oddałeś życie za nasze grzechy i zmartwychwstałeś ósmego dnia dla naszego usprawiedliwienia.
          </p>
          <p>
            Poświęć dzisiaj nasze uszy na słuchanie Twojego głosu, nasze dłonie do czynienia dobra i nasze drogi do chodzenia w prawdzie. Strzeż naszych mieszkań od wszelkiego zła, daj pokój naszym rodzinom i uczyń nas hojnymi wobec potrzebujących w ten grudniowy dzień. Przez Jezusa Chrystusa, naszego Pana. Amen!
          </p>
        </div>
      $2`
);
html = html.replace(/<span>Modlitwa na 22 grudnia<\/span>/g, `<span>Modlitwa na 23 grudnia</span>`);

html = html.replace(
  /(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/,
  `$1<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>1. Przeczytaj wszystkie pięćdziesiąt siedem wersetów Kpł 14:1–57 w przekładzie UBG i zapamiętaj werset Kpł 14:7 o siedmiokrotnym pokropieniu i wypuszczeniu żywego ptaka.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>2. Przeczytaj Mt 8:4, Łk 17:11–19, J 19:34 oraz Rz 4:25, łącząc obrzęd dwóch ptaków ze śmiercią i zmartwychwstaniem Chrystusa.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>3. W krótkiej modlitwie poświęć dzisiaj Bogu swoje „prawe ucho, prawy kciuk i wielki palec prawej nogi” (Kpł 14:14) — słuchanie, służbę i drogę.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>4. Rozejrzyj się po swoim domu lub relacjach rodzinnych: uporządkuj przed Świętami jedną zaniedbaną sprawę dla pokoju i czystości (Kpł 14:35–48).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>5. Pamiętaj o ubogich z Kpł 14:21–32: wesprzyj dzisiaj dyskretnie osobę w trudniejszej sytuacji dobrym słowem, posiłkiem albo drobnym darem.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>6. Podziel się na WhatsAppie lub Tablicy LUMINA odkryciem symboliki dwóch ptaków oraz kolejności „najpierw krew, potem oliwa” z Kpł 14.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 14 i oznacz Dzień ${DAY_NUM} jako ukończony w Akademii Biblijnej.</span>
          </label>
        $2`
);

html = html.replace(
  /<section class="p-6 rounded-2xl bg-\[#0E121A\][\s\S]*?id="jutro"[\s\S]*?<\/section>/,
  `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
      <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
        JUTRO — 24 GRUDNIA
      </div>
      <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
        DZIEŃ 85 — ŚWIĘTOŚĆ ŹRÓDEŁ ŻYCIA I DOTYK WIARY (Kpł 15:1–33)
      </h3>
      <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4">
        Dzień 85: Jutro w czwartek (Wigilia) w piętnastym rozdziale Księgi Kapłańskiej zobaczymy Bożą troskę o czystość i godność w sferze życia oraz wzruszające uzdrowienie kobiety dotykającej szaty Jezusa w Ewangelii Marka 5:25–34 (Kpł 15:1–33).
      </p>
      <div class="flex items-center gap-3 flex-wrap">
        <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
          <span>Dostępne od północy (24 grudnia 2026)</span>
        </span>
        <a href="/akademia/kurscodzienny" class="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-amber-300 hover:text-white text-xs font-bold transition min-h-[44px] flex items-center">
          ← Wróć do spisu kursu
        </a>
      </div>
    </section>`
);

const quizData84 = `// ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 14:1–57) ──\n    const QUIZ_DATA = ${JSON.stringify(quizItems.map(({ q, a, c }) => ({ q, a, c })), null, 6)};`;
html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData84);
html = html.replace(/Doskonale! Znasz na wskroś 13\. rozdział Księgi Kapłańskiej!/g, `Doskonale! Znasz na wskroś 14. rozdział Księgi Kapłańskiej!`);
html = html.replace(/kc_day83_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day83'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay83/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 83 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 83 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(
  /new SpeechSynthesisUtterance\("[^"]+"\)/,
  `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Kapłańska 14:7.")`
);
html = html.replace(/Dzień 83/g, `Dzień ${DAY_NUM}`);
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
        opis: 'Kurs Codzienny Pisma Świętego — Dzień 84 (23 grudnia 2026). Księga Kapłańska 14:1–57: Obrzęd oczyszczenia dwoma ptakami nad wodą źródlaną, pomazanie krwią i oliwą, łaska dla ubogich oraz czystość domu (Rz 4:25; Ef 1:13).',
        tagi: ['lekcja 84', 'oczyszczenie', 'dwa ptaki', 'krew i oliwa', 'ubodzy', 'kpł 14', 'rz 4:25', 'księga kapłańska', 'ubg'],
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

console.log('🎉 Wygenerowano kompletny pakiet Dnia 84 (DOCX, pakiet 5 wersji, 4 Clean URLs, kolejka 2026-12-23)!');
