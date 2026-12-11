#!/usr/bin/env node
/**
 * Generator Dnia 72 Kursu Codziennego „Z Biblią za Pan Brat” (11 grudnia 2026 r., Piątek)
 * KSIĘGA KAPŁAŃSKA — Rozdział 2 (Kpł 2:1–16, UBG-2025)
 * 5 wersji rozważań + DOCX + 4 ścieżki Clean URLs + rozwazania_baza.json + kolejka-publikacji
 */
import fs from 'node:fs';
import path from 'node:path';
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

const REPO = 'C:/Users/czark/Christian_Culture_Projekty/polskieradio-bcc-platform';
const DAY_NUM = 72;
const PREV_DAY = 71;
const NEXT_DAY = 73;
const DATE_STR = '2026-12-11';
const DATE_FORMATTED = '11 GRUDNIA 2026 R. (PIĄTEK)';
const DATE_SHORT_UPPER = '11 GRUDNIA 2026 • PIĄTEK';
const BOOK = 'KSIĘGA KAPŁAŃSKA';
const READING = 'Kpł 2:1–16';
const TITLE = 'OFIARA POKARMOWA: MĄKA PSZENNA, OLIWA, KADZIDŁO I SÓL PRZYMIERZA';
const SUBTITLE =
  'Bezkrwawy dar czystej pracy rąk ludzkich namaszczony oliwą i pachnący kadzidłem: bez zakwasu i miodu na ogniu, lecz zawsze z niezniszczalną solą przymierza Bożego';
const MEMORY_REF = 'Księga Kapłańska 2:13 (UBG)';
const MEMORY_VERSE_QUOTE =
  'Każdą z ofiar pokarmowych posolisz i nie pozbawisz soli przymierza twego Boga swej ofiary pokarmowej. Przy każdej twojej ofierze złożysz sól.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'Po całkowitym oddaniu życia w ofierze całopalnej (Kpł 1) Bóg wzywa swój lud do ofiary pokarmowej (*minchah*) złożonej z najczystszej mąki pszennej (*solet*), oliwy i kadzidła (Kpł 2:1–3). Część pamiątkowa (*azkarah*) płonie na ołtarzu jako miła woń dla PANA, a reszta karmi kapłanów jako rzecz najświętsza. Niezależnie od tego, czy dar pieczono w piecu, na blasze czy w kotle, miał być przaśny — wolny od zakwasu rozkładu i miodu łatwej fermentacji — oraz zawsze doprawiony solą przymierza Boga, znakiem nieprzemijającej wierności (Kpł 2:4–13; Lb 18:19). Prażone pierwociny kłosów dopełniają obrazu ofiary wdzięczności (Kpł 2:14–16). W Nowym Testamencie cała ta symbolika rozkwita w Jezusie Chrystusie — Chlebie Życia zstępującym z nieba (J 6:35), bezgrzesznym „przaśniku szczerości i prawdy” (1 Kor 5:7–8), namaszczonym oliwą Ducha Świętego (Łk 4:18) i zapowiadającym wierzących jako „sól ziemi” (Mt 5:13; Kol 4:6).';

const IMG_FILENAME = 'kc_day_72_ofiara_pokarmowa_sol_przymierza.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2026) — Księga Kapłańska 2:1–16 (UBG)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const lev02 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bible/ubg-2025/LEV-002.json'), 'utf8'));
if (!lev02.verses || lev02.verses.length !== 16) {
  throw new Error(`Nieoczekiwana liczba wersetów w LEV-002.json: ${lev02.verses?.length}`);
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildVersesParagraphsHtml() {
  return lev02.verses
    .map(
      (v) =>
        `          <p><sup class="text-amber-400 font-bold mr-1">${v.number}</sup>${escapeHtml(v.text.trim())}</p>`
    )
    .join('\n');
}

const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Siedemdziesiąty Drugi

**Czy wiesz, dlaczego do bezkrwawej ofiary z najczystszej mąki pszennej i oliwy nie wolno było dodać ani odrobiny zakwasu lub miodu na ołtarz, a jednocześnie przy każdej ofierze musiała znaleźć się sól przymierza Boga?**

Zatrzymaj się w ten piątkowy poranek, jedenastego grudnia dwa tysiące dwudziestego szóstego roku. Pomyśl przez chwilę o swojej codziennej pracy, chlebie powszednim, rozmowach i wysiłku rąk, które łatwo oddzielamy od modlitwy i świątyni. Kiedy wczoraj otwieraliśmy Księgę Kapłańską, poznaliśmy całopalenie jako pełne oddanie serca. Dziś Bóg w drugim rozdziale dotyka codziennego pokarmu człowieka i pyta: Tato, dlaczego tak bardzo troszczysz się o czystość daru z naszych rąk i każesz połączyć delikatną mąkę z oliwą, kadzidłem oraz trwałą solą przymierza?

W drugim rozdziale Księgi Kapłańskiej PAN uczy zasad ofiary pokarmowej, która wyraża wdzięczność za chleb, owoce ziemi i błogosławieństwo codziennej pracy. Kto składa taki dar, przynosi najczystszą mąkę pszenną, polewa ją czystą oliwą i kładzie na niej wonne kadzidło. Kapłan bierze jedną pełną garść tej mąki z oliwą oraz całe kadzidło i spala je na ołtarzu jako pamiątkę i miłą woń dla PANA, a reszta staje się świętym pokarmem dla Aarona i jego synów. Ten dar może być także upieczony w piecu jako przaśne placki lub cienkie podpłomyki namaszczone oliwą, przygotowany na płaskiej blasze albo usmażony w głębokim naczyniu — potem połamany w kawałki i znów polany oliwą. Dwie rzeczy objęto jednak surowym zakazem na ogniu ołtarza: nie wolno było spalać zakwasu ani miodu, bo łatwo ulegają one psuciu i fermentacji. Zamiast nich każda ofiara pokarmowa oraz każdy dar składany Bogu musiał być posolony solą przymierza Boga — znakiem trwałości, czystości i wierności, która nie rdzewieje wraz z emocjami. Na koniec rozdział ukazuje ofiarę z pierwocin młodego zboża: prażone na ogniu kłosy zmiażdżone, z oliwą i kadzidłem, składane Bogu z tego, co pierwsze i najlepsze.

Psychologia pracy i sensu codzienności potwierdza, że ludzkie zmęczenie zamienia się w pokój serca wtedy, gdy nasz zwyczajny trud nie pozostaje bezimienny, lecz zostaje świadomie przeżyty w wdzięczności i rzetelności przed Stwórcą.

Prawda Królestwa ukazuje tutaj pełnię blasku Ewangelii! Jezus Chrystus jest prawdziwym Chlebem Życia, który zstąpił z nieba! W Nim połączyła się najczystsza, równomiernie zmielona doskonałość bezgrzesznego człowieczeństwa — wolnego od jakiegokolwiek zakwasu grzechu i obłudy — z pełnym namaszczeniem oliwą Ducha Świętego i miłą wonią posłuszeństwa aż po złamanie na krzyżu dla naszego zbawienia! Co więcej, sam PAN mówi do swoich uczniów: wy jesteście solą ziemi! Nie słodkim miodem chwilowego zachwytu, który szybko kiśnie w próbach, ale czystym słowem przymierza i życiem zaprawionym łaską Chrystusa, które chroni świat przed zepsuciem i przynosi Bogu pierwsze owoce wdzięczności w ten piątek!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Gdy ktoś zechce złożyć PANU ofiarę pokarmową, niech jego ofiara będzie z mąki pszennej. Niech poleje ją oliwą i położy na niej kadzidła.” (Księga Kapłańska, rozdział drugi, werset pierwszy, UBG)
„Każdą z ofiar pokarmowych posolisz i nie pozbawisz soli przymierza twego Boga swej ofiary pokarmowej. Przy każdej twojej ofierze złożysz sól.” (Księga Kapłańska, rozdział drugi, werset trzynasty, UBG)

Zadanie Taktyczne:
Na swoim piątkowym posterunku odmów pokusy rozdzielania wiary od codziennej pracy, uczciwości w słowie i zwykłych obowiązków domowych, pamiętając, że nawet najprostszy posiłek i trud rąk może stać się darem przed PANEM. Przeczytaj dziś uważnie cały drugi rozdział Księgi Kapłańskiej, podziękuj Jezusowi za Jego bezgrzeszne ciało złamane jako Chleb Życia i wnieś dzisiaj w jedną konkretną rozmowę czystość prawdy zaprawioną pokojem i solą łaski.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Ojcze w niebie, dziękuję Ci za chleb powszedni, siłę do pracy oraz za głęboki obraz ofiary pokarmowej w drugim rozdziale Księgi Kapłańskiej! Przepraszam Cię za chwile narzekania przy codziennych obowiązkach, za zakwas goryczy czy obłudy oraz za płytkie obietnice bez stałości serca. Panie Jezu Chryste, najczystszy Chlebie Życia namaszczony Duchem Świętym, oczyść dziś moje motywacje z wszelkiego zakwasu grzechu, uczyń moją pracę i mowę solą Twojego przymierza i naucz mnie oddawać Ci najpierw pierwsze owoce mojego dnia w ten piątek. Tobie chwała na wieki. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Zbuduj dziś swoje życie według wiernego wzoru Pisma Świętego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się światłem Ewangelii z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech PAN zastępów błogosławi Ci dzisiaj chlebem pokoju i stałością swojego wiecznego przymierza w ten piątek; niech Twoja praca i Twoje słowa niosą czystą woń miłości i prawdy Jezusa Chrystusa. Dobrego dnia! Podaj dalej.`;

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 72 (11 grudnia 2026 r., Piątek)
📖 Księga Kapłańska 2:1–16: Ofiara Pokarmowa — Mąka Pszenna, Oliwa, Kadzidło i Sól Przymierza

Czy wiesz, dlaczego do bezkrwawej ofiary pokarmowej z czystej mąki pszennej i oliwy nie wolno było dodać zakwasu ani miodu na ołtarz, a jednocześnie przy każdej ofierze obowiązkowo należało złożyć „sól przymierza twego Boga”?

W 72. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) czytamy 2. rozdział Księgi Kapłańskiej (Kpł 2:1–16: https://polskieradio.cc/mojabiblia?book=LEV&chapter=2). Bezpośrednio po ofierze całopalnej Bóg ustanawia ofiarę pokarmową (*minchah*) złożoną z najczystszej mąki pszennej, polanej oliwą i zwieńczonej kadzidłem — bądź upieczonej jako przaśne placki na różne sposoby i połamanej przed ołtarzem (Kpł 2:1–10). Pełna garść pamiątkowa płonie dla PANA jako miła woń, a reszta żywi kapłanów. Bóg zakazuje palenia na ołtarzu zakwasu i miodu — symboli zepsucia i niestałej słodyczy — nakazując za to każdą ofiarę doprawić „solą przymierza” (Kpł 2:11–13) oraz przynosić prażone pierwociny kłosów (Kpł 2:14–16). Wybieraj dzisiaj świadomie: oddaj swoją codzienną pracę w czystości bez zakwasu grzechu i pozwól, by Jezus Chrystus — bezgrzeszny Chleb Życia (J 6:35) — uczynił Twoje słowa i czyny solą wiecznego przymierza (Kol 4:6)!

Jezus mówi dziś do Ciebie:
• „Każdą z ofiar pokarmowych posolisz i nie pozbawisz soli przymierza twego Boga swej ofiary pokarmowej. Przy każdej twojej ofierze złożysz sól.” (Kpł 2:13, UBG)
• „Wasza mowa niech będzie zawsze uprzejma, przyprawiona solą, abyście wiedzieli, jak macie każdemu odpowiedzieć.” (Kol 4:6, UBG)

Zadanie Taktyczne:
• Czytaj: Kpł 2:1–16 oraz J 6:32–35, 1 Kor 5:6–8 i Kol 4:5–6.
• Wierz: Twoja codzienna praca, chleb i zwykłe obowiązki nie są poza sferą Boga — w Chrystusie stają się czystą ofiarą dziękczynienia namaszczoną Duchem Świętym.
• Działaj: W piątek usuń z serca wszelki „zakwas” narzekania i fałszu oraz wnieś w dom i pracę stałość słowa dotrzymanego przed Bogiem i ludźmi.

Studiuj pełny tekst UBG, 10 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-72

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 72 (Kpł 2:13): „Każdą z ofiar pokarmowych posolisz i nie pozbawisz soli przymierza twego Boga swej ofiary pokarmowej.” Czytaj dziś Kpł 2:1–16: polskieradio.cc/akademia/kurscodzienny/dzien-72`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi cichy ołtarz Przybytku o poranku: gliniana misa najczystszej mąki pszennej, strumień złocistej oliwy z dzbana, kryształki białej soli przymierza, żywiczne ziarna kadzidła i prażone złote kłosy pszenicy w promieniach wschodzącego słońca. Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 72: OFIARA POKARMOWA — MĄKA, OLIWA, KADZIDŁO I SÓL PRZYMIERZA (KPŁ 2:1–16)”.

[INTRO: OD OŁTARZA DO CODZIENNEGO CHLEBA]
Noemi: Dzień dobry w piątkowy poranek! Witamy serdecznie wszystkich widzów Christian Culture TV w siedemdziesiątym drugim dniu naszego kursu „Z Biblią za Pan Brat”! Wczoraj weszliśmy w Księgę Kapłańską przez ofiarę całopalną, a dziś w rozdziale drugim staje przed nami ofiara z chleba i ziarna naszej codziennej pracy!
Sara: Witaj Noemi, witamy Was wszystkich! W ofierze pokarmowej nie ma krwi — są w niej dary ziemi i ludzkich rąk: czysta mąka pszenna, oliwa, kadzidło i sól przymierza. I w każdym szczególe tej liturgii ukryty jest niesamowity portret Jezusa Chrystusa!

[ANALIZA PROBLEMOWA: CZYSTA MĄKA, BRAK ZAKWASU I SÓL PRZYMIERZA]
Noemi: Spójrzmy na składniki z Kpł 2:1! Najczystsza, równomiernie przesiana mąka pszenna, polana oliwą i przykryta białym kadzidłem! Kapłan pali garść pamiątkową na ołtarzu na miłą woń dla PANA, a reszta żywi sługi Bożych w świętości! Nawet jeśli człowiek piecze przaśne placki w piecu, na blasze lub w kotle — wszystko zostaje przełamane i oblane oliwą!
Sara: A teraz najważniejszy kontrast wersetów jedenastego i trzynastego! Bóg stanowczo mówi: na ołtarz nie wolno kłaść zakwasu ani miodu! Dlaczego? Bo zakwas powoduje fermentację i rozkład — w Biblii to obraz grzechu i obłudy! A miód to sztuczna, nietrwała słodycz ludzkiego pochlebstwa, która w ogniu szybko czernieje i przypala się!
Noemi: Zamiast tego w wersecie trzynastym rozbrzmiewa żelazny nakaz: „Nie pozwolisz, aby w twojej ofierze pokarmowej zabrakło soli przymierza twego Boga”! Sól przymierza oznacza wierność, czystość i trwałość, która nie wyparowuje z pierwszym kryzysem!

[SŁOWO ROZKAZU: JEZUS CHLEB ŻYCIA I NASZA MOWA ZAPRAWIONA SOLĄ]
Sara: Jezus mówi o sobie: „Ja jestem chlebem życia”! On był absolutnie doskonałą, czystą mąką bez cienia zakwasu grzechu, namaszczoną oliwą Ducha Świętego od chwili wcielenia! Złamany na krzyżu, oddał samego siebie jako słodką woń dla Ojca i wykupił nas krwią wiecznego przymierza!
Noemi: A teraz w Listach do Koryntian i Kolosan czytamy, że także my mamy wyrzucić stary zakwas złości, świętując życie w przaśnikach szczerości i prawdy, i sprawić, by nasza mowa była zawsze uprzejma — przyprawiona solą!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Co warto wdrożyć dziś w piątek?
• Czytaj: cały drugi rozdział Księgi Kapłańskiej oraz Ewangelię Jana rozdział szósty (wersety od trzydziestego drugiego do trzydziestego piątego) i List do Kolosan rozdział czwarty.
• Wierz: Twoja praca zawodowa, pieczenie chleba, opieka nad rodziną — wszystko to pod Bożą ręką staje się czystą ofiarą dziękczynienia!
• Działaj: wyrzuć dziś ze swoich słów zakwas ironii czy kłamstwa i dopraw jedną trudną rozmowę solą łaski, prawdy i wierności!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się razem! Ojcze Niebieski, dziękujemy Ci za dar powszedniego chleba, za pracę naszych rąk i za to, że zapraszasz całą naszą codzienność przed swój ołtarz!
Noemi: Panie Jezu Chryste, Chlebie Życia bez zakwasu grzechu! Dziękujemy, że zostałeś namaszczony Duchem i złamany za nas. Oczyść dziś nasze serca ze wszelkiego fałszu, wlej oliwę Twojego Ducha i dopraw nasze życie solą przymierza Twojego Boga w ten piątek. W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech każdy dzisiejszy trud przyniesie Wam pokój i świadomość Bożej bliskości!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro w siedemdziesiątym trzecim dniu kursu otworzymy trzeci rozdział Księgi Kapłańskiej o ofierze pojednawczej pokoju przed PANEM!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: OFIARA POKARMOWA (*MINCHAH*), ZAKAZ ZAKWASU I MIODU ORAZ TEOLOGIA SOLI PRZYMIERZA — KSIĘGA KAPŁAŃSKA 2
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 11 grudnia 2026 r.

Drugi rozdział Księgi Kapłańskiej (Kpł 2:1–16) przedstawia szczegółowe prawo bezkrwawej ofiary pokarmowej (*minchah*), stanowiącej w świątynnym kulcie Izraela stałe dopełnienie całopalenia. Podczas gdy rozdział pierwszy koncentrował się na przebłaganiu i oddaniu samego życia, rozdział drugi wprowadza do sfery sakralnej owoc ludzkiej pracy i chleb powszedni, wyznaczając jednocześnie wyrazistą granicę między tym, co ulega fermentacji i rozkładowi, a nieprzemijającą solą Bożego przymierza.

1. Struktura ofiary *minchah* i część pamiątkowa (*azkarah*, Kpł 2:1–10)
> „Gdy ktoś zechce złożyć PANU ofiarę pokarmową, niech jego ofiara będzie z mąki pszennej. Niech poleje ją oliwą i położy na niej kadzidła.” — Księga Kapłańska 2:1 (UBG)

Hebrajski termin *minchah* (מִנְחָה, Strong H4503) oznaczał pierwotnie hołd lub podarek składany suwerenowi na znak uznania jego panowania i wdzięczności za opiekę (por. Rdz 4:3–5). Dar musiał pochodzić z „czystej mąki” (*solet*, סֹלֶת, Strong H5560) — najdelikatniejszej, wielokrotnie przesiewanej mąki pszennej z samego jądra ziarna. Oblana czystą oliwą (*shemen*, שֶׁמֶן, Strong H8081) i przykryta białym kadzidłem (*levonah*, לְבֹנָה, Strong H3828), stawała się najświętszym pokarmem w Przybytku: kapłan spalał na ołtarzu pełną garść jako „pamiątkę” (*azkarah*, אַזְכָּרָה, Strong H234), a cała reszta należała do Aarona i jego synów. Ten sam porządek obejmował dary wypiekane w piecu, smażone na płaskiej blasze lub gotowane w kotle (w. 4–10) — łamane na kawałki przed polaniem oliwą.

2. Teologiczny zakaz zakwasu i miodu na ogniu ołtarza (Kpł 2:11–12)
> „Żadna ofiara pokarmowa, jaką będziecie składać PANU, nie będzie przygotowywana z zakwasem, bo żadnego zakwasu ani żadnego miodu nie będziecie spalać na ofiarę ogniową dla PANA.” — Księga Kapłańska 2:11 (UBG)

Zakaz spalania zakwasu (*seor*, שְׂאֹר, Strong H7603) i miodu (*devash*, דְּבַשׁ, Strong H1706) na ołtarzu nie wynikał z pogardy wobec samego stworzenia (w. 12 wprost dopuszcza je jako dar pierwocin dla kapłanów), lecz z ich właściwości chemicznych w ogniu. Zakwas wywołuje fermentację kojarzoną konsekwentnie w Biblii z zepsuciem, grzechem i obłudą (por. Wj 12:15; Mt 16:6; 1 Kor 5:6–8). Miód daktylowy lub pszczeli pod wpływem wysokiego żaru karmelizuje, przypala się i dymi gryzącym swądem zamiast „miłej woni”, symbolizując nietrwałą, sentymentalną pobożność bez wierności.

3. „Sól przymierza twego Boga” i pierwociny kłosów (Kpł 2:13–16)
> „Każdą z ofiar pokarmowych posolisz i nie pozbawisz soli przymierza twego Boga swej ofiary pokarmowej. Przy każdej twojej ofierze złożysz sól.” — Księga Kapłańska 2:13 (UBG)

Sól (*melach*, מֶלַח, Strong H4417) w kulturze starożytnego Bliskiego Wschodu konserwowała pokarm, powstrzymywała rozkład i przypieczętowywała nierozerwalne pakty przyjaźni. Określenie „sól przymierza” (*melach berit*, מֶלַח בְּרִית, por. Lb 18:19; 2 Krn 13:5) przypominało Izraelowi przy każdej bez wyjątku ofierze — zarówno roślinnej, jak i krwawej — o niezmiennej wierności Boga oraz wezwaniu człowieka do nieskażonej prawości. Całość rozdziału wieńczy ofiara z pierwocin (*bikkurim*, בִּכּוּרִים, Strong H1061): zielonych kłosów prażonych nad ogniem i zmiażdżonych razem z oliwą oraz kadzidłem (w. 14–16), oddających Bogu najświeższy początek żniwa.

4. Perspektywa Chrystocentryczna: Jezus jako bezgrzeszny Chleb Życia
Cała ofiara pokarmowa z Kpł 2 zapowiada święte człowieczeństwo i służbę Jezusa Chrystusa: bezgrzesznego i równomiernego jak najczystsza mąka *solet* bez cienia zakwasu grzechu (Hbr 4:15), namaszczonego oliwą Ducha Świętego od chwili poczęcia i chrztu w Jordanie (Łk 4:18; Dz 10:38), zmiażdżonego w ogniu cierpienia dla naszego zbawienia (Iz 53:10; 1 Kor 11:24) i zmartwychwstałego jako „pierwocina tych, którzy zasnęli” (1 Kor 15:20). W odpowiedzi na Jego dzieło Kościół zostaje wezwany, by usunąć „stary zakwas” złości i przywrócić światu smak słowa „przyprawionego solą” Ewangelii (Mt 5:13; 1 Kor 5:7–8; Kol 4:6).

📌 PODSUMOWANIE REDAKCYJNE CCN:
Księga Kapłańska 2:1–16 uświęca codzienną pracę, pożywienie i wierność słowa ludzkiego. Odrzucając fermentację zakwasu i przypalony dym miodu, uczy trwałości „soli przymierza” i prowadzi wzrok wierzących ku Jezusowi Chrystusowi — bezgrzesznemu Chlebowi Życia, w którym każdy zwykły dzień pracy może stać się miłą wonią przed Ojcem.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

// ── 2. QUIZ: 20 PYTAŃ Z KPŁ 2:1–16 (100% ZGODNE Z UBG-2025) ──
const quizItems = [
  {
    q: '1. Z jakiego podstawowego składnika miała pochodzić nieupieczona ofiara pokarmowa składana PANU według Kpł 2:1?',
    a: [
      'Z kaszy jęczmiennej zmieszanej z wodą źródlaną',
      'Z czystej mąki pszennej polanej oliwą, z włożonym na nią kadzidłem',
      'Z chleba żytniego posypanego ziołami polnymi',
      'Z prażonego prosa zmieszanego z miodem leśnym',
    ],
    c: 1,
    note: 'Kpł 2:1: „Gdy ktoś zechce złożyć PANU ofiarę pokarmową, niech jego ofiara będzie z mąki pszennej. Niech poleje ją oliwą i położy na niej kadzidła.”',
  },
  {
    q: '2. Jaką część surowej ofiary pokarmowej kapłan spalał na ołtarzu według Kpł 2:2?',
    a: [
      'Dokładnie połowę mąki oraz połowę kadzidła',
      'Całą mąkę przyniesioną przez ofiarującego',
      'Pełną garść czystej mąki z oliwą oraz całe kadzidło jako jej pamiątkę',
      'Wyłącznie samo kadzidło bez dotykania mąki',
    ],
    c: 2,
    note: 'Kpł 2:2: „...a kapłan weźmie stamtąd pełną garść tej mąki pszennej wraz z oliwą i całym kadzidłem i spali to na ołtarzu jako pamiątkę...”',
  },
  {
    q: '3. Do kogo należała reszta ofiary pokarmowej po spaleniu pamiątki na ołtarzu (Kpł 2:3)?',
    a: [
      'Wracano ją z powrotem właścicielowi przed Namiotem',
      'Rozdawano ją wyłącznie przechodniom przy bramie obozu',
      'Należała do Aarona i jego synów jako rzecz najświętsza z ofiar ogniowych PANA',
      'Zakopywano ją w ziemi na wschód od ołtarza',
    ],
    c: 2,
    note: 'Kpł 2:3: „To zaś, co zostanie z tej ofiary pokarmowej, będzie dla Aarona i jego synów. Jest to najświętsza część z ofiar ogniowych dla PANA.”',
  },
  {
    q: '4. Jakie dwa rodzaje pieczywa wymieniono dla ofiary pokarmowej pieczonej w piecu (Kpł 2:4)?',
    a: [
      'Chleb na zakwasie i słodkie bułki miodowe',
      'Przaśne placki z czystej mąki zmieszane z oliwą albo przaśne podpłomyki namaszczone oliwą',
      'Suchary jęczmienne i chleb z dodatkiem wina',
      'Wyłącznie chleb z dwunastu ziół pustynnych',
    ],
    c: 1,
    note: 'Kpł 2:4 wymienia przaśne placki z czystej mąki zmieszane z oliwą albo przaśne podpłomyki namaszczone oliwą.',
  },
  {
    q: '5. W jaki sposób należało przyrządzić ofiarę pokarmową smażoną na patelni lub blasze według Kpł 2:5?',
    a: [
      'Miała być z czystej mąki z zakwasem, obłożona zielem gorzkim',
      'Miała być z czystej mąki zmieszanej z oliwą, przaśna',
      'Miała być pieczona wyłącznie w ogniu z miodem',
      'Miała pozostać zupełnie sucha bez kropli oliwy',
    ],
    c: 1,
    note: 'Kpł 2:5: „Jeśli zaś będziesz składał ofiarę pokarmową smażoną na patelni, niech będzie ona z mąki pszennej niezakwaszonej, zmieszanej z oliwą.”',
  },
  {
    q: '6. Co trzeba było zrobić z upieczonym na patelni darem pokarmowym przed złożeniem go jako ofiarę (Kpł 2:6)?',
    a: [
      'Spalić go w jednym niepodzielonym kawałku pod zasłoną',
      'Połamać na kawałki i polać oliwą',
      'Wymoczyć w czystej wodzie z kadzi miedzianej',
      'Zostawić pod gołym niebem na trzy dni',
    ],
    c: 1,
    note: 'Kpł 2:6: „Połamiesz ją na kawałki i polejesz oliwą. To jest ofiara pokarmowa.”',
  },
  {
    q: '7. Jak wyglądała trzecia forma przygotowania upieczonego daru opisana w Kpł 2:7?',
    a: [
      'Ofiara gotowana w koszu z wikliny',
      'Ofiara pokarmowa w kotle z czystej mąki i oliwy',
      'Ofiara pieczona bezpośrednio na gorących kamieniach',
      'Ofiara suszona na wietrze pustynnym',
    ],
    c: 1,
    note: 'Kpł 2:7: „A jeśli będziesz składał ofiarę pokarmową gotowaną w rondlu, niech ona będzie z mąki pszennej z oliwą.”',
  },
  {
    q: '8. Komu ofiarujący przynosił przyrządzoną ofiarę pokarmową z pieca, patelni lub kotła (Kpł 2:8)?',
    a: [
      'Najbliższemu starszemu swego pokolenia',
      'Przyniesie ją PANU, a po podaniu jej kapłanowi ten zaniesie ją do ołtarza',
      'Bezpośrednio na środek Miejsca Najświętszego',
      'Strażnikom bramy obozu lewickiego',
    ],
    c: 1,
    note: 'Kpł 2:8: „I przyniesiesz PANU ofiarę pokarmową tak przyrządzoną. Oddasz ją kapłanowi, a on odniesie ją do ołtarza.”',
  },
  {
    q: '9. Co kapłan pobierał z upieczonej ofiary pokarmowej, aby spalić na ołtarzu jako miłą woń dla PANA (Kpł 2:9)?',
    a: [
      'Wszystkie okruchy pozostałe po spożyciu przez lud',
      'Wyłącznie skórkę z wierzchu bez miąższu',
      'Jej pamiątkę',
      'Dwie trzecie całego naczynia',
    ],
    c: 2,
    note: 'Kpł 2:9: „I kapłan weźmie z tej ofiary pokarmowej część na pamiątkę i spali na ołtarzu. To jest ofiara ogniowa, miła woń dla PANA.”',
  },
  {
    q: '10. Jak w Kpł 2:10 zostaje powtórzony i potwierdzony status reszty upieczonej ofiary pokarmowej?',
    a: [
      'Jako zwykły posiłek dla gości przebywających w obozie',
      'Będzie należeć do Aarona i jego synów; to rzecz najświętsza z ofiar ogniowych PANA',
      'Musi zostać spalona poza obozem przed zachodem słońca',
      'Służy wyłącznie jako zapas podróżny dla Lewitów',
    ],
    c: 1,
    note: 'Kpł 2:10: „To zaś, co pozostanie z ofiary pokarmowej, będzie należeć do Aarona i jego synów. Jest to najświętsza część z ofiar ogniowych dla PANA.”',
  },
  {
    q: '11. Jakich dwóch substancji stanowczo nie wolno było spalić na ofiarę ogniową dla PANA według Kpł 2:11?',
    a: [
      'Soli i oliwy z oliwek',
      'Kadzidła i zmiażdżonej pszenicy',
      'Zakwasu i miodu',
      'Czystej wody i popiołu',
    ],
    c: 2,
    note: 'Kpł 2:11: „...bo żadnego zakwasu ani żadnego miodu nie będziecie spalać na ofiarę ogniową dla PANA.”',
  },
  {
    q: '12. W jakiej roli zakwas oraz miód mogły jednak zostać przyniesione PANU mimo zakazu spalania ich na ołtarzu (Kpł 2:12)?',
    a: [
      'Jako ofiara całopalna w dniu nowiu księżyca',
      'Jako ofiara z pierwocin, ale nie złożą ich na ołtarz na miłą woń',
      'Wyłącznie jako kadzidło przed Świętym Miejscem',
      'W żaden sposób nie wolno ich było wnosić do kraju',
    ],
    c: 1,
    note: 'Kpł 2:12: „Możecie je składać PANU jako ofiarę pierwocin, ale nie będziecie ich kłaść na ołtarzu na miłą woń.”',
  },
  {
    q: '13. Czego nie mogło zabraknąć w żadnej ofierze pokarmowej i przy wszystkich ofiarach według Kpł 2:13?',
    a: [
      'Kadzidła z Egiptu',
      'Soli przymierza twego Boga',
      'Miodu z gór Judy',
      'Zakwasu z zeszłorocznych żniw',
    ],
    c: 1,
    note: 'Kpł 2:13: „Każdą z ofiar pokarmowych posolisz i nie pozbawisz soli przymierza twego Boga swej ofiary pokarmowej. Przy każdej twojej ofierze złożysz sól.”',
  },
  {
    q: '14. Co ma złożyć człowiek, który chce złożyć PANU ofiarę pokarmową z pierwocin według Kpł 2:14?',
    a: [
      'Owoce granatu oraz figi suszone na słońcu',
      'Zielone kłosy prażone w ogniu, ziarno wykruszone z pełnych kłosów',
      'Stary chleb zachowany przez siedem dni w koszu',
      'Niekoszone trawy znad rzeki Jordan',
    ],
    c: 1,
    note: 'Kpł 2:14: „...to złożysz świeże kłosy prażone na ogniu, zboże wykruszone ze świeżych kłosów jako ofiarę pokarmową z twoich pierwszych plonów;”',
  },
  {
    q: '15. Jak należało opatrzyć dar ze świeżych prażonych kłosów przed oddaniem go kapłanowi (Kpł 2:15)?',
    a: [
      'Zalać go miodem i pozostawić bez oliwy',
      'Polać go oliwą i włożyć na niego kadzidło',
      'Związać go w snopki bez dotykania ognia',
      'Zanurzyć go całkowicie w occie winnym',
    ],
    c: 1,
    note: 'Kpł 2:15: „Nalejesz na nią oliwy i położysz na nią kadzidła. To jest ofiara pokarmowa.”',
  },
  {
    q: '16. Co dokładnie spalał kapłan z ofiary z pierwocin kłosów według końcowego wersetu Kpł 2:16?',
    a: [
      'Wyłącznie samą oliwę bez kłosów',
      'Jego pamiątkę z wykruszonego ziarna i jego oliwy wraz z całym jego kadzidłem jako ofiarę ogniową dla PANA',
      'Połowę ziarna oraz sól bez kadzidła',
      'Wyłącznie słomę pozostałą po wykruszeniu kłosów',
    ],
    c: 1,
    note: 'Kpł 2:16: „Wtedy kapłan spali na pamiątkę trochę jej wykruszonego zboża i oliwy wraz z całym jej kadzidłem. To jest ofiara ogniowa dla PANA.”',
  },
  {
    q: '17. Co w Nowym Testamencie symbolizuje zakwas w przestrogach Jezusa i apostoła Pawła (Mt 16:6; 1 Kor 5:7–8)?',
    a: [
      'Duchową czystość i nieskażoność ludu',
      'Obłudę, fałszywą naukę oraz złość i przewrotność, które trzeba usunąć',
      'Słodki odpoczynek po ciężkim tygodniu pracy',
      'Obowiązkowy dodatek do każdej modlitwy wierzącego',
    ],
    c: 1,
    note: '1 Kor 5:7–8 wzywa wierzących, by wyrzucić stary zakwas złości i przewrotności i świętować w przaśnikach szczerości i prawdy.',
  },
  {
    q: '18. Jakie określenie samego Jezusa Chrystusa w Ewangelii Jana 6:35 nawiązuje wprost do pokarmu dawanego przez Boga?',
    a: [
      '„Ja jestem miód z dzikiej skały”',
      '„Ja jestem chlebem życia”',
      '„Ja jestem zakwasem nowego świata”',
      '„Ja jestem kamieniem pustyni”',
    ],
    c: 1,
    note: 'J 6:35: „I odpowiedział im Jezus: Ja jestem chlebem życia. Kto przychodzi do mnie, nigdy nie będzie łaknął...”',
  },
  {
    q: '19. Do jakiej cechy z Kpł 2:13 wzywa apostoł Paweł wierzących w Liście do Kolosan 4:6?',
    a: [
      'Aby ich mowa była słodka jak miód dla pochlebców',
      'Aby ich mowa była zawsze uprzejma, przyprawiona solą',
      'Aby mówili jak najrzadziej przy obcych ludziach',
      'Aby składali raz w tygodniu bochenek pszenny',
    ],
    c: 1,
    note: 'Kol 4:6: „Wasza mowa niech będzie zawsze uprzejma, przyprawiona solą, abyście wiedzieli, jak macie każdemu odpowiedzieć.”',
  },
  {
    q: '20. Które z poniższych stwierdzeń najtrafniej oddaje główne przesłanie 2. rozdziału Księgi Kapłańskiej?',
    a: [
      'Bóg interesuje się wyłącznie ofiarami ze zwierząt i nie przyjmuje płodów ziemi',
      'Codzienny chleb i praca ludzkich rąk należą do Boga, mają być wolne od zakwasu fałszu oraz zawsze zaprawione trwałą solą Bożego przymierza',
      'Miód i zakwas stanowiły najwyższą ofiarę paloną na ołtarzu całopalenia',
      'Kapłanom nie wolno było spożywać niczego z ofiar pokarmowych ludu',
    ],
    c: 1,
    note: 'Kpł 2:1–16 poświęca Bogu chleb i plon pracy rąk (minchah), wyklucza fermentację na ogniu i ustanawia sól przymierza przy każdej ofierze.',
  },
];

// ── 3. BUDOWANIE PEŁNEJ WERSJI LEKCJI DO PLIKU WORD (.DOCX) ──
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
Dziś jest Dzień ${DAY_NUM}: ${BOOK}, ${READING}. Zanim przejdziesz do komentarza, przeczytaj powoli szesnaście wersetów rozdziału w przekładzie UBG i zwróć uwagę na składniki daru pokarmowego oraz tajemnicę soli przymierza.

TEKST PISMA ŚWIĘTEGO (${READING} — UBG-2025)
${lev02.verses.map((v) => `${v.number}. ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (${READING})
• H4503 — מִנְחָה (minchah): dar, hołd wdzięczności, bezkrwawa ofiara pokarmowa dla Króla (Kpł 2:1–16)
• H5560 — סֹלֶת (solet): najczystsza, równomiernie przesiana mąka pszenna (Kpł 2:1, 2, 4, 5, 7)
• H8081 — שֶׁמֶן (shemen): czysta oliwa z oliwek wylana na mąkę i placki (Kpł 2:1–7, 15)
• H3828 — לְבֹנָה (levonah): białe, wonne kadzidło kładzione na dar pamiątkowy (Kpł 2:1, 2, 15, 16)
• H234 — אַזְכָּרָה (azkarah): część pamiątkowa ofiary spalana na ołtarzu dla PANA (Kpł 2:2, 9, 16)
• H7603 — שְׂאֹר (seor): zakwas powodujący fermentację, zakazany w ogniu ołtarza (Kpł 2:11)
• H1706 — דְּבַשׁ (devash): miód pszczeli lub owocowy przypalający się na żarze, wykluczony z ołtarza (Kpł 2:11)
• H4417 — מֶלַח (melach): sól konserwująca przed zepsuciem i pieczętująca pokój (Kpł 2:13)
• H1285 — בְּרִית (berit): przymierze wieczne — wyrażone tu frazą „sól przymierza twego Boga” (Kpł 2:13)
• H1061 — בִּכּוּרִים (bikkurim): pierwociny żniwa — świeże kłosy prażone i wykruszone dla PANA (Kpł 2:12, 14)

ANALIZA EGZEGETYCZNA: 5 CZĘŚCI — 45 PUNKTÓW STUDIUM (KPŁ 2:1–16)

CZĘŚĆ I — DAR Z CZYSTEJ MĄKI, OLIWY I KADZIDŁA ORAZ PAMIĄTKA DLA PANA (KPŁ 2:1–3)
1. Kpł 2:1: „A gdy ktoś (dusza, nefesz) zechce złożyć PANU ofiarę pokarmową” — słowo nefesz podkreśla osobiste zaangażowanie nawet najuboższego człowieka, którego nie było stać na cielec ani owcę, ale przynosił owoc pracy swoich rąk.
2. Kpł 2:1: Minchah — słowo to oznaczało w świecie biblijnym hołd oddawany królowi w uznaniu jego panowania (Rdz 4:3; 1 Sm 10:27); po oddaniu samego siebie w całopaleniu (Kpł 1) wierzący oddaje PANU swój powszedni chleb.
3. Kpł 2:1: „czysta mąka” (solet) — najbielsza, miałko zmielona mąka pszenna pozbawiona grubych otrąb; obraz doskonałego, spójnego i pozbawionego szorstkiej skazy charakteru.
4. Kpł 2:1: „poleje ją oliwą” (shemen) — oliwa zawsze symbolizuje w Piśmie obecność i namaszczenie Ducha Świętego (1 Sm 16:13; Iz 61:1; Zach 4:2–6).
5. Kpł 2:1: „włoży na nią kadzidło” (levonah) — żywica wydzielająca słodką woń dopiero w żarze próby; modlitwa i posłuszeństwo wznoszące się ku niebu (Ps 141:2; Ap 5:8).
6. Kpł 2:2: Kapłan nabiera pełną garść mąki z oliwą, ale całe kadzidło — cały aromat uwielbienia należy wyłącznie do Boga.
7. Kpł 2:2: „pamiątka” (azkarah) — słowo pochodzące od „pamiętać” (zakar): ofiarujący przypomina przed Bogiem przymierze wdzięczności, a Bóg z radością przyjmuje dar swego ludu (por. Dz 10:4).
8. Kpł 2:2: „ofiara ogniowa, miła woń dla PANA” — ta sama akceptacja, co przy dorodnym cielcu z Kpł 1:9! Bóg nie gardzi skromnym chlebem wdzięczności.
9. Kpł 2:3: „Reszta zaś... będzie należeć do Aarona i do jego synów; to jest rzecz najświętsza” — wspieranie tych, którzy służą przy ołtarzu, sam Bóg nazywa tu rzeczą najświętszą (1 Kor 9:13–14).

CZĘŚĆ II — DARY PIECZONE W PIECU, NA PATELNI I W KOTLE: JEDNOŚĆ PRZEZ PRÓBĘ OGNIA (KPŁ 2:4–10)
10. Kpł 2:4: Ofiara pokarmowa może zostać upieczona w domu lub przyrządzona w naczyniu przed przyniesieniem jej kapłanowi — codzienna kuchnia i dom stają się przedsionkiem świątyni.
11. Kpł 2:4: „przaśne placki z czystej mąki zmieszane z oliwą” — w człowieczeństwie Jezusa Duch Święty nie działa tylko na powierzchni, lecz przenika całą naturę od poczęcia (Mt 1:20; Łk 1:35).
12. Kpł 2:4: „przaśne podpłomyki namaszczone oliwą” — cieńsze placki z oliwą nałożoną z wierzchu dopełniają obrazu namaszczenia Duchem do publicznej służby (Dz 10:38).
13. Kpł 2:5: „na patelni (płaskiej blasze)” — różne formy przyrządzania odpowiadają zamożności i możliwościom kuchni wędrujących na pustyni rodzin Izraela.
14. Kpł 2:6: „Połamiesz ją na kawałki i polejesz ją oliwą” — upieczony bochen zostaje przełamany przed ofiarowaniem, przypominając przełamanie ciała Chrystusa na krzyżu i na Ostatniej Wieczerzy (Mt 26:26; 1 Kor 11:24).
15. Kpł 2:7: „ofiara pokarmowa w kotle (głębokim naczyniu)” — trzy różne narzędzia (piec zamknięty, otwarta płyta, głęboki kocioł) ukazują różnorodność doświadczeń i prób ognia, przez które Bóg kształtuje wierzących (1 P 1:7).
16. Kpł 2:8: „przyniesiesz... dla PANA; a gdy ją podasz kapłanowi, ten zaniesie ją do ołtarza” — osobista droga wiary współpracuje z ustanowionym pośrednictwem kapłańskim.
17. Kpł 2:9: Spalenie garści pamiątkowej na ołtarzu zamienia codzienny posiłek w akt kultu, przypominając, że każdy kęs chleba pochodzi z rąk Stwórcy.
18. Kpł 2:10: Powtórne potwierdzenie udziału dla Aarona i jego synów chroniło posługę lewicką i stanowiło wyraz jedności wspólnoty przy wspólnym chlebie przed Bogiem.

CZĘŚĆ III — BEZWZGLĘDNY ZAKAZ ZAKWASU I MIODU NA OŁTARZU (KPŁ 2:11–12)
19. Kpł 2:11: „Żadnej ofiary pokarmowej... nie będziecie przyrządzać z zakwasem” — choć przaśność nakazano już w w. 4–5, werset jedenasty podnosi ją do rangi nieprzekraczalnej normy całego kultu ofiarnego.
20. Kpł 2:11: Zakwas (*seor*) powoduje ukryte pęcznienie i fermentację — dlatego Pismo czyni z niego stały znak obłudy, pychy, złości oraz skażonej nauki (Mt 16:6–12; 1 Kor 5:6–8).
21. Kpł 2:11: „ani żadnego miodu na ofiarę ogniową dla PANA” — miód daktylowy i pszczeli był naturalnym przysmakiem (Wj 3:8), ale wrzucony na żar pali się gęstym, gorzkim dymem zamiast czystej woni kadzidła.
22. Kpł 2:11: Duchowe ostrzeżenie miodu: łatwo mylić emocjonalne, słodkie uniesienie z prawdziwym ogniem poświęcenia — w próbie kryzysu sztuczna słodycz znika i pozostawia swąd.
23. Kpł 2:11: W kulcie pogańskim wokół Izraela celowo palono chleb na zakwasie i miód ku czci bóstw — Bóg całkowicie oddziela nabożeństwo swojego ludu od tamtych praktyk.
24. Kpł 2:12: „Jako ofiarę z pierwocin możecie je składać PANU, ale nie złożą ich na ołtarz” — zakaz nie oznacza, że miód czy zakwaszony chleb były nieczyste w jedzeniu! Kapłani mogli przyjmować je jako dary wdzięczności (por. Kpł 7:13; 23:17).
25. Kpł 2:12: Rozróżnienie między codzienną radością ze stworzenia (1 Tm 4:4) a świętością ognia na ołtarzu ukazuje trzeźwą mądrość Bożego prawa.
26. Kpł 2:11–12: Wszystko, co stawia się bezpośrednio przed sądem Bożego ognia, musi być wolne od fermentacji rozkładu (1 Kor 3:12–15).

CZĘŚĆ IV — TAJEMNICA SOLI PRZYMIERZA BOGA I PIERWOCINY PRAŻONYCH KŁOSÓW (KPŁ 2:13–16)
27. Kpł 2:13: „Każdą swoją ofiarę pokarmową posolisz solą” — to najmocniej podkreślony werset całego rozdziału, powtórzony aż trzykrotnie w jednym zdaniu!
28. Kpł 2:13: „nie pozwolisz, aby w twojej ofiarze pokarmowej zabrakło soli przymierza twego Boga” — frazę „sól przymierza” (por. Lb 18:19; 2 Krn 13:5) znano jako symbol umowy tak nienaruszalnej, jak niezmienna jest sama sól mineralna.
29. Kpł 2:13: Sól powstrzymuje gnicie, oczyszcza rany i nadaje smak — dlatego stanowi przeciwieństwo zakwasu fermentacji z w. 11!
30. Kpł 2:13: „ze wszystkimi swoimi ofiarami złożysz sól” — nakaz rozciąga się z darów pokarmowych także na wszystkie ofiary krwawe (por. Ez 43:24; Mk 9:49).
31. Kpł 2:14: „ofiarę pokarmową z twoich pierwocin — zielone kłosy prażone w ogniu” — nawet zanim zboże całkowicie wyschło na żniwa, Izraelita mógł przynieść pierwszy plon z pola w radosnej wdzięczności (Wj 23:19; Prz 3:9).
32. Kpł 2:14–15: Prażone kłosy są zmiażdżone („ziarno wykruszone”), polane oliwą i przykryte kadzidłem — dopiero ziarno przełamane i poddane żarowi uwalnia swój pokarm i woń.
33. Kpł 2:16: Ostatnie słowo rozdziału brzmi ponownie: „pamiątka... jako ofiara ogniowa dla PANA” — całe nasze życie od pierwszego kłosa młodości aż po chleb codziennej pracy ma być zachowane przez wierność Bogu.
34. Kpł 2:13–16: Kontrast trzech smaków w Kpł 2: gorycz przypalonego miodu, psucie zakwasu i czysta, trwała moc soli przymierza.
35. Kpł 2:1–16: Połączenie bezkrwawego daru pracy (Kpł 2) z krwawą ofiarą przebłagalną (Kpł 1) ukazuje pełnię życia ucznia: najpierw pojednanie krwią Chrystusa, potem codzienna wdzięczność i czystość służby!

CZĘŚĆ V — JEZUS CHRYSTUS I KOŚCIÓŁ W ŚWIETLE OFIARY POKARMOWEJ (ST → NT)
36. J 6:35, 51: „Ja jestem chlebem życia... który zstąpił z nieba” — cała doskonałość czystej mąki pszennej (*solet*) z Kpł 2:1 wskazuje prosto na ciało i człowieczeństwo Syna Bożego!
37. Łk 4:18; Dz 10:38: Jezus został „namaszczony Duchem Świętym i mocą” — prawdziwa „oliwa” rozdziału drugiego spoczywa na Nim bez miary (J 3:34).
38. Hbr 4:15; 1 P 2:22: Bez zakwasu grzechu! Jezus był wypróbowany we wszystkim oprócz grzechu — żaden ogień pokus nie odkrył w Nim cienia skazy ani obłudy (J 8:46; J 14:30).
39. 1 Kor 11:23–24; Iz 53:10: Ziarno pszenicy starte w żarnach, ciasto poddane ogniowi pieca i placki połamane na kawałki (Kpł 2:6) obrazują Chrystusa przechodzącego przez ogień Getsemani i Golgoty: „To jest ciało moje za was wydane”.
40. 1 Kor 15:20, 23: „Chrystus zmartwychwstał jako pierwocina tych, którzy zasnęli” — prażone kłosy z Kpł 2:14 osiągają chwałę w pustym grobie niedzielnego poranka!
41. 1 Kor 5:7–8: Kościół jest wezwany do „wyrzucenia starego zakwasu”, ponieważ „Chrystus, nasza Pascha, został ofiarowany za nas”, abyśmy żyli w „przaśnikach szczerości i prawdy”.
42. Mt 5:13; Mk 9:50: „Wy jesteście solą ziemi... miejcie sól w samych sobie i zachowujcie pokój między sobą” — wierzący przejmują świadectwo soli przymierza!
43. Kol 4:6: „Wasza mowa niech będzie zawsze uprzejma, przyprawiona solą” — codzienne rozmowy uczniów Chrystusa mają chronić prawdę, nie psując relacji zakwasem plotki ani pochlebstwem miodu.
44. Jk 1:18; Rz 15:16: Samych odkupionych Pismo nazywa „pierwocinami Bożych stworzeń” i „ofiarą miłą, uświęconą przez Ducha Świętego”.
45. Flp 4:18; Hbr 13:16: Wspieranie ubogich oraz sług Ewangelii przy ołtarzu Słowa (Kpł 2:3, 10) zostaje nazwane wprost „przyjemną wonią, ofiarą miłą Bogu”!

JEZUS W CENTRUM (6 WGLĄDÓW CHRYSTOCENTRYCZNYCH)
1. Jezus Chrystus — Bezgrzeszny Chleb Życia (Kpł 2:1, 11; J 6:35): Równomierna, biała mąka bez zakwasu zapowiada nieskazitelne człowieczeństwo Syna Bożego, który nie uczynił grzechu.
2. Jezus Chrystus — Namaszczony Oliwą Ducha (Kpł 2:1, 4; Łk 4:18): Całe ziemskie życie Pana było zmieszane z Duchem Świętym i namaszczone Jego mocą ku zbawieniu zagubionych.
3. Jezus Chrystus — Złamany na Krzyżu w Ogniu Próby (Kpł 2:6, 14; 1 Kor 11:24): Tak jak upieczony placek łamano na kawałki i oblewano oliwą, tak Zbawiciel wydał swoje ciało dla życia świata.
4. Jezus Chrystus — Najczystsza Woń Posłuszeństwa (Kpł 2:2, 9; Ef 5:2): Całe „kadzidło” Jego doskonałego posłuszeństwa Ojcu wzniosło się przed tron nieba jako miła woń.
5. Jezus Chrystus — Pierwocina Zmartwychwstania (Kpł 2:14–16; 1 Kor 15:20): Ziarno, które przeszło przez ogień i śmierć, przyniosło nowy plon nieśmiertelnego życia.
6. Jezus Chrystus — Ten, Który Czyni Nas Solą Przymierza (Kpł 2:13; Mt 5:13; Kol 4:6): Przez Swoje przymierze zachowuje nas od rozkładu świata i daje smak prawdy naszym słowom.

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 2:1 → Rdz 4:3–5 (Pierwsze *minchah* w Biblii): Dlaczego Bóg przyjął ofiarę Abla wraz z nim samym, a nie wejrzał na dar Kaina?
• Kpł 2:1, 15 → Łk 4:18; Dz 10:38 (Mąka zmieszana i polana oliwą): Co oznacza namaszczenie Chrystusa Duchem Świętym bez miary?
• Kpł 2:1, 11 → J 6:32–35, 51 (Manna i Chleb Życia): Jak bezgrzeszna natura Jezusa odpowiada czystej mące *solet* pozbawionej zakwasu?
• Kpł 2:2, 9, 16 → Ps 141:2; Ap 8:3–4 (Kadzidło pamiątkowe): Dlaczego całe kadzidło płonęło wyłącznie dla Boga jako obraz modlitw świętych?
• Kpł 2:3, 10 → 1 Kor 9:13–14; Flp 4:18 (Część dla sług przy ołtarzu): Jak Bóg troszczył się o kapłanów poprzez święte dary wdzięczności ludu?
• Kpł 2:6 → Mt 26:26; 1 Kor 11:24 (Przełamany chleb): Co łączy połamane kawałki placka z Kpł 2:6 ze Stołem Pańskim?
• Kpł 2:11 → Wj 12:15; Mt 16:6–12 (Zakwas obłudy i fałszu): Przed jakim „zakwasem” przestrzegał Jezus swoich uczniów w Ewangeliach?
• Kpł 2:11 → 1 Kor 5:6–8 (Przaśniki szczerości i prawdy): Jak wyrzucić „stary zakwas” z osobistego życia oraz wspólnoty wiary?
• Kpł 2:11–12 → Prz 25:16, 27; Kpł 7:13 (Miód i chleb pierwocin): Dlaczego Bóg nie zakazał jedzenia miodu, a jednak zabronił spalania go na ogniu ołtarza?
• Kpł 2:13 → Lb 18:19; 2 Krn 13:5 („Przymierze soli na wieki”): Co oznaczała w Starym Testamencie nierozerwalność przymierza zawartego na soli?
• Kpł 2:13 → Mt 5:13; Mk 9:49–50; Kol 4:6 (Sól ziemi i sól mowy): Jak dziś praktycznie chronić swoje słowa przed mdłym kompromisem i rozkładem?
• Kpł 2:14–16 → J 12:24; 1 Kor 15:20–23 (Prażone kłosy pierwocin): Dlaczego ziarno pszenicy musi przejść przez śmierć i ogień, aby wydać obfity plon?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Moja codzienna praca i zwykły chleb mogą stać się prawdziwą modlitwą wdzięczności przed Bogiem (*minchah*, Kpł 2:1).
• 2. Nie muszę być zamożny, aby mój dar pachniał jak miła woń dla PANA — nawet garść mąki z oliwą ma przed Nim wartość równą cielcowi (Kpł 2:2).
• 3. Bóg patrzy nie tylko na efekt moich działań, ale na czystość „mąki” moich intencji i uczciwość charakteru.
• 4. Ukryty zakwas obłudy, plotki i gorzkiego narzekania niszczy nawet najpobożniejszy gest — wyrzucam go ze swojego domu dzisiaj (1 Kor 5:7–8).
• 5. Sentymentalna, powierzchowna „słodycz miodu” bez wierności szybko znika w ogniu próby — potrzebuję stałości przymierza Boga (Kpł 2:11, 13).
• 6. Moje obietnice w małżeństwie, pracy i kościele muszą mieć smak „soli przymierza” — wierność, na której można polegać bez strachu o zepsucie.
• 7. Zamiast oddawać Bogu resztki zużytego dnia, składam Mu z radością „pierwociny” poranka i najświeższe siły (Kpł 2:14).
• 8. Wspieranie głosicieli Słowa oraz potrzebujących ze swojej pracy to rzecz najświętsza w oczach samego PANA (Kpł 2:3, 10; Flp 4:18).

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Czy swoją codzienną pracę, naukę i obowiązki w domu traktujesz jako „ofiarę pokarmową” dla PANA, czy jako świecką strefę oddzieloną od wiary (Kpł 2:1)?
2. Czy w Twoim sposobie mówienia o innych ludziach jest czysta „oliwa” pokoju i zachęty, czy raczej ukryty „zakwas” uszczypliwości i ironii (Kpł 2:11; Kol 4:6)?
3. Czy Twoje oddanie Chrystusowi nie przypomina czasami „miodu” — gorącego i słodkiego tylko wtedy, gdy wszystko idzie po Twojej myśli?
4. Jaką jedną obietnicę lub relację musisz dziś doprawić „solą przymierza” — cierpliwą wiernością, prawdą i dotrzymaniem słowa (Kpł 2:13)?
5. Kiedy przechodzisz przez życiowy „piec”, „patelnię” albo „kocioł” (Kpł 2:4–7), czy pozwalasz Bogu rozkruszyć pychę, aby uwolnić świeży zapach oliwy Ducha?
6. Co w tym tygodniu jest dla Ciebie „pierwociną” czasu i dochodu, którą z radością przeznaczasz dla Boga i drugiego człowieka (Kpł 2:14; Prz 3:9)?
7. Czy pamiętasz, że przez spożywanie Jezusa — Chleba Życia (J 6:35) — sam stajesz się solą chroniącą Twoje środowisko przed duchowym zepsuciem (Mt 5:13)?
8. Który obraz z drugiego rozdziału Księgi Kapłańskiej najmocniej poruszył dziś Twoje serce: czysta mąka, oliwa, zakaz zakwasu, czy sól przymierza?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 2:1–16)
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
Drugi rozdział Księgi Kapłańskiej uczy nas, że przed obliczem Boga każdy z pozoru zwyczajny trud — mąka, chleb, praca naszych rąk i słowo naszych ust — może stać się świętą ofiarą miłej woni! Jednocześnie Bóg ostrzega nas przed dwoma groźnymi wrogami duchowej dojrzałości: zakwasem ukrytego grzechu oraz nietrwałym miodem chwilowych emocji, wzywając nas do życia przenikniętego niezniszczalną solą Jego przymierza.

Podejmij dziś osobistą decyzję w ten piątek: odrzuć ze swojego serca stary zakwas obłudy i goryczy, przyjmij Jezusa jako bezgrzeszny Chleb Życia i przypraw dzisiejsze słowa oraz czyny solą wiecznego przymierza!

MOJA DECYZJA:
„Panie Jezu Chryste! Dziękuję Ci, że jako nieskazitelny Chleb Życia bez zakwasu grzechu zostałeś namaszczony Oliwą Ducha i złamany na krzyżu za moje grzechy. Oddaję Ci dziś moją codzienną pracę, czas i mowę jako ofiarę pokarmową wdzięczności. Wyrzucam z serca wszelki zakwas fałszu i chcę nieść ludziom wokół smak Twojej łaski, prawdy i stałości przymierza!”

MODLITWA NA 11 GRUDNIA 2026 R.
Wszechmogący i wierny Ojcze w niebie! Dziękujemy Ci za dzisiejsze Słowo z drugiego rozdziału Księgi Kapłańskiej, które uświęca codzienną pracę ludzkich rąk i nasz powszedni chleb. Dziękujemy Ci, że przyjmujesz nie tylko wielkie ofiary, ale również garść najczystszej mąki skropionej oliwą i złączonej z wonnością szczerej modlitwy.
Przepraszamy Cię, Panie, za każdy ukryty zakwas narzekania, zazdrości i dwulicowości w naszym sercu, a także za powierzchowne uniesienia, które szybko gasły wobec prób życia. Oczyść nas w ogniu Twojego Ducha Świętego i spraw, by w naszych domach oraz rozmowach nigdy nie zabrakło soli Twojego przymierza.
Panie Jezu Chryste, Chlebie Życia i Pierwocino Zmartwychwstałych, bądź dziś smakiem, siłą i czystością naszych rąk oraz ust. Niech ten piątek stanie się przed Tobą żywym podziękowaniem i czystym świadectwem Twojej łaski. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj cały rozdział Kpł 2:1–16 w przekładzie UBG i zapamiętaj werset Kpł 2:13 o soli przymierza twego Boga.
[ ] 2. Przeczytaj fragmenty J 6:32–35, 1 Kor 5:6–8 oraz Kol 4:5–6, łącząc obraz ofiary pokarmowej z Chlebem Życia i czystą mową ucznia.
[ ] 3. Oddaj Bogu poranną „garść pamiątkową” swojego piątku — przed rozpoczęciem pracy lub nauki powierz PANU swoje ręce i plan dnia (Kpł 2:2).
[ ] 4. Usuń świadomie jeden „zakwas” z dzisiejszego dnia: powstrzymaj się od narzekania, uszczypliwej uwagi albo półprawdy w rozmowie (Kpł 2:11).
[ ] 5. Zastosuj zasadę „mowy przyprawionej solą” (Kol 4:6) — napisz lub powiedz dziś komuś jedną budującą, szczerą i pełną pokoju wiadomość.
[ ] 6. Okaż wdzięczność ze swoich „pierwocin” — podziel się dzisiaj dobrem, czasem lub pomocą z potrzebującą osobą bądź wesprzyj dzieło Ewangelii (Kpł 2:3, 14).
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 2 i oznacz Dzień 72 jako ukończony w Akademii Biblijnej.

JUTRO — 12 GRUDNIA 2026 R.
DZIEŃ 73 — OFIARA POJEDNAWCZA (OFIARA POKOJU): WSPÓLNOTA STOŁU PRZED PANEM (KPŁ 3:1–17)
Jutro w trzecim rozdziale Księgi Kapłańskiej poznamy radosną ofiarę pojednawczą pokoju (*szelamim*), w której Bóg, kapłan i człowiek razem radują się wspólnym posiłkiem przy ołtarzu pojednania (Kpł 3:1–17)!
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 72 (12 sekcji)...');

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

const gdriveOutputsDir = 'H:/Mój dysk/OA - orkiestracja Agentowa/produkowane przez Agentów';
const desktopDir = 'C:/Users/czark/Desktop';
const docxFilename = `Z_Biblia_za_Pan_Brat_Dzien_${DAY_NUM}_${DATE_STR}.docx`;
const docxBuffer = await Packer.toBuffer(doc);
if (fs.existsSync(gdriveOutputsDir)) {
  const gdriveOutPath = path.join(gdriveOutputsDir, docxFilename);
  fs.writeFileSync(gdriveOutPath, docxBuffer);
  console.log(`✅ Zapisano plik DOCX na Google Drive: ${gdriveOutPath} (${docxBuffer.length} bajtów)`);
}
if (fs.existsSync(desktopDir)) {
  const desktopOutPath = path.join(desktopDir, docxFilename);
  fs.writeFileSync(desktopOutPath, docxBuffer);
  console.log(`✅ Zapisano plik DOCX na Desktop: ${desktopOutPath} (${docxBuffer.length} bajtów)`);
}

fs.mkdirSync(path.join(REPO, 'scripts/content'), { recursive: true });
fs.writeFileSync(path.join(REPO, `scripts/content/pakiet-day${DAY_NUM}-5wersji.md`), pakiet5wersji, 'utf8');
fs.writeFileSync(path.join(REPO, `scripts/content/kc-day${DAY_NUM}-lesson.txt`), lessonDocxText, 'utf8');
console.log(`✅ Zapisano pakiet-day${DAY_NUM}-5wersji.md i kc-day${DAY_NUM}-lesson.txt`);

const repoImgPath = path.join(REPO, IMG_REL_PATH);
const queueImgPathPre = path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME);
if (!fs.existsSync(repoImgPath) && !fs.existsSync(queueImgPathPre)) {
  throw new Error(`Brak obrazu dziennego Dnia 72: ${repoImgPath}`);
}

console.log('🌐 Generuję plik HTML lekcji Dnia 72 (4 ścieżki Clean URLs + kolejka)...');
const template71Path = path.join(REPO, 'akademia/kurscodzienny/dzien-71.html');
let html = fs.readFileSync(template71Path, 'utf8');

// 5.1 Meta, tytuły i social share
html = html.replace(
  /<title>Dzień 71: [^<]+<\/title>/,
  `<title>Dzień ${DAY_NUM}: ${TITLE} (${READING}) | Z Biblią za Pan Brat | LUMINA Bible Academy</title>`
);
html = html.replace(
  /<meta name="description" content="[^"]+"[^>]*>/,
  `<meta name="description" content="Dzień ${DAY_NUM} Kursu Codziennego Pisma Świętego „Z Biblią za Pan Brat”. ${BOOK} ${READING}: ${SUBTITLE}" />`
);
html = html.replace(
  /<link rel="canonical" href="[^"]*"[^>]*>/,
  `<link rel="canonical" href="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`
);
html = html.replace(
  /<meta property="og:url" content="[^"]*"[^>]*>/,
  `<meta property="og:url" content="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`
);
html = html.replace(
  /<meta property="og:description" content="[^"]*"[^>]*>/,
  `<meta property="og:description" content="${SUBTITLE}" />`
);
html = html.replace(/kc_day_71_glos_pana_ofiara_calopalna\.jpg(\?v=\d+)?/g, `${IMG_FILENAME}?v=20261211`);
html = html.replace(/kurscodzienny%2Fdzien-71/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(/share=dzien-71/g, `share=dzien-${DAY_NUM}`);
html = html.replace(/Dzie%C5%84%2071%3A/g, `Dzie%C5%84%20${DAY_NUM}%3A`);

// 5.2 Nawigacja i okruszki
html = html.replace(
  /<span class="text-amber-400 font-semibold">Dzień 71<\/span>/,
  `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`
);

const nav71Regex =
  /<a href="\/akademia\/kurscodzienny\/dzien-70"[\s\S]*?<\/span>\s*<\/span>\s*<\/div>/;
const nav72Block = `<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień ${PREV_DAY}</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień ${NEXT_DAY} (Sobota) →</span>
        </span>
      </div>`;
if (!nav71Regex.test(html)) {
  throw new Error('Nie znaleziono bloku nawigacji Dnia 71 w szablonie');
}
html = html.replace(nav71Regex, nav72Block);

// 5.3 Hero i grafika
html = html.replace(/<span>Dzień 71 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/10 GRUDNIA 2026 • CZWARTEK/g, DATE_SHORT_UPPER);
html = html.replace(
  /<h1 class="[^"]+">[\s\S]*?<\/h1>/,
  `<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`
);
html = html.replace(
  /<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/,
  `<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`
);
html = html.replace(/alt="Dzień 71:[^"]*"/, `alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`);
html = html.replace(
  /<span>Ilustracja biblijna Christian Culture Academy \(2026\) —[^<]*<\/span>/,
  `<span>${IMG_CAPTION}</span>`
);
html = html.replace(/Czytanie: Kpł 1:1–17/g, `Czytanie: ${READING}`);

// 5.4 Werset pamięciowy i Myśl przewodnia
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

// 5.5 Zanim otworzysz Biblię
html = html.replace(/<!-- LESSON BODY CONTENT[^>]*-->/, `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 11.12.2026) -->`);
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
            Dziś jest <strong class="text-white">Dzień 72</strong>: drugi rozdział Księgi Kapłańskiej, <strong class="text-brand-gold">${READING}</strong>. Po krwawym całopaleniu z rozdziału pierwszego PAN wkracza ze Swoim prawem w sferę codziennego chleba i pracy ludzkich rąk, ustanawiając bezkrwawą ofiarę pokarmową z najczystszej mąki pszennej, oliwy i kadzidła.
          </p>
          <p>
            Zanim przejdziesz do komentarza, przeczytaj powoli szesnaście wersetów w przekładzie UBG. Zwróć uwagę na zakaz spalania zakwasu i miodu na ołtarzu, na trzykrotnie powtórzony nakaz złożenia soli przymierza Boga oraz na ofiarę ze świeżych, prażonych kłosów pierwocin.
          </p>
          <a href="/mojabiblia?book=LEV&chapter=2" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`
);

// 5.6 Tekst Pisma Świętego
html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Kpł 1:1–17/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=LEV&chapter=1/g, `/mojabiblia?book=LEV&chapter=2`);
html = html.replace(/\/mojabiblia\?book=LEV&amp;chapter=1/g, `/mojabiblia?book=LEV&amp;chapter=2`);
html = html.replace(
  /<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/,
  `<div class="kc-prose-reading">\n        ${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n\n      <!-- KLUCZE JĘZYKOWE`
);

// 5.7 Klucze Językowe & Kody Stronga
const strongChips72 = `<span class="strong-chip"><span class="strong-id">H4503</span> <span class="strong-orig">מִנְחָה (minchah)</span> — dar, hołd wdzięczności, bezkrwawa ofiara pokarmowa (Kpł 2:1–16)</span>
          <span class="strong-chip"><span class="strong-id">H5560</span> <span class="strong-orig">סֹלֶת (solet)</span> — najczystsza, równomiernie przesiana mąka pszenna (Kpł 2:1–7)</span>
          <span class="strong-chip"><span class="strong-id">H8081</span> <span class="strong-orig">שֶׁמֶן (shemen)</span> — czysta oliwa z oliwek na mące i plackach (Kpł 2:1–7, 15)</span>
          <span class="strong-chip"><span class="strong-id">H3828</span> <span class="strong-orig">לְבֹנָה (levonah)</span> — wonne kadzidło kładzione na dar pamiątkowy (Kpł 2:1–2, 15–16)</span>
          <span class="strong-chip"><span class="strong-id">H234</span> <span class="strong-orig">אַזְכָּרָה (azkarah)</span> — pamiątka spalana na ołtarzu na miłą woń (Kpł 2:2, 9, 16)</span>
          <span class="strong-chip"><span class="strong-id">H7603</span> <span class="strong-orig">שְׂאֹר (seor)</span> — zakwas fermentacji wykluczony z ołtarza (Kpł 2:11)</span>
          <span class="strong-chip"><span class="strong-id">H1706</span> <span class="strong-orig">דְּבַשׁ (devash)</span> — miód przypalający się na żarze, wykluczony z ognia (Kpł 2:11)</span>
          <span class="strong-chip"><span class="strong-id">H4417</span> <span class="strong-orig">מֶלַח (melach)</span> — sól oczyszczająca i chroniąca przed rozkładem (Kpł 2:13)</span>
          <span class="strong-chip"><span class="strong-id">H1285</span> <span class="strong-orig">בְּרִית (berit)</span> — przymierze wieczne: „sól przymierza twego Boga” (Kpł 2:13)</span>
          <span class="strong-chip"><span class="strong-id">H1061</span> <span class="strong-orig">בִּכּוּרִים (bikkurim)</span> — pierwociny żniwa i prażone kłosy zboża (Kpł 2:12, 14)</span>`;

html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Kpł 1:1–17\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(
  /Poniższe terminy hebrajskie tworzą osnowę teologiczną 1\. rozdziału Księgi Kapłańskiej[\s\S]*?<\/p>/,
  `Poniższe terminy hebrajskie tworzą osnowę teologiczną 2. rozdziału Księgi Kapłańskiej (dar wdzięczności, najczystsza mąka, oliwa, kadzidło, część pamiątkowa, zakaz zakwasu i miodu, sól przymierza oraz pierwociny):</p>`
);
html = html.replace(
  /<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/,
  `<div class="flex flex-wrap gap-2">\n          ${strongChips72}\n        </div>\n      </section>\n\n      <!-- THEOLOGICAL EXEGESIS`
);

// 5.8 Egzegeza (5 części, 45 punktów)
html = html.replace(
  /Pięć części studium Kpł 1:1–17 \(45 punktów analitycznych\)/g,
  `Pięć części studium ${READING} (45 punktów analitycznych)`
);

const exegesis72 = `<!-- CZĘŚĆ I -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">I</span>
            DAR Z CZYSTEJ MĄKI, OLIWY I KADZIDŁA ORAZ PAMIĄTKA DLA PANA (KPŁ 2:1–3)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>1. Kpł 2:1:</strong> „A gdy ktoś zechce złożyć PANU ofiarę pokarmową” — słowo <em>nefesz</em> podkreśla osobiste serce także ubogiego człowieka przynoszącego plon swojej pracy.</p>
            <p><strong>2. Kpł 2:1:</strong> <em>Minchah</em> (H4503) — hołd wdzięczności oddawany Królowi; po oddaniu życia w całopaleniu (Kpł 1) człowiek oddaje PANU swój powszedni chleb.</p>
            <p><strong>3. Kpł 2:1:</strong> „z czystej mąki” (<em>solet</em>, H5560) — miałka, najbielsza mąka pszenna bez grubych otrąb jako obraz nieskażonego charakteru.</p>
            <p><strong>4. Kpł 2:1:</strong> „poleje ją oliwą” (<em>shemen</em>, H8081) — oliwa ukazuje obecność i namaszczenie Ducha Świętego (Łk 4:18; Zach 4:2–6).</p>
            <p><strong>5. Kpł 2:1:</strong> „włoży na nią kadzidło” (<em>levonah</em>, H3828) — żywica wydzielająca słodką woń dopiero w ogniu próby; symbol czystej modlitwy (Ps 141:2).</p>
            <p><strong>6. Kpł 2:2:</strong> Kapłan nabiera pełną garść mąki z oliwą, ale spala <em>całe</em> kadzidło — cała woń uwielbienia należy wyłącznie do Boga.</p>
            <p><strong>7. Kpł 2:2:</strong> „pamiątka” (<em>azkarah</em>, H234) — spalone ziarno przypomina przed PANEM przymierze wdzięczności (por. Dz 10:4).</p>
            <p><strong>8. Kpł 2:2:</strong> „ofiara ogniowa, miła woń dla PANA” — ta sama akceptacja łaski co przy dorodnym cielcu z Kpł 1:9.</p>
            <p><strong>9. Kpł 2:3:</strong> „Reszta... będzie należeć do Aarona i do jego synów; to jest rzecz najświętsza” — wspieranie sług ołtarza jest rzeczą świętą przed Bogiem (1 Kor 9:13–14).</p>
          </div>
        </div>

        <!-- CZĘŚĆ II -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
            DARY PIECZONE W PIECU, NA PATELNI I W KOTLE: PRZEŁAMANE W OLIWIE (KPŁ 2:4–10)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>10. Kpł 2:4:</strong> Ofiara mogła być przygotowana w domu w piecu — kuchnia i codzienny stół stają się przedsionkiem świątyni.</p>
            <p><strong>11. Kpł 2:4:</strong> „przaśne placki z czystej mąki zmieszane z oliwą” — Duch Święty przenika całą naturę Chrystusa od wcielenia (Mt 1:20).</p>
            <p><strong>12. Kpł 2:4:</strong> „przaśne podpłomyki namaszczone oliwą” — warstwa oliwy z zewnątrz dopełnia obrazu namaszczenia mocą do publicznej służby (Dz 10:38).</p>
            <p><strong>13. Kpł 2:5:</strong> „na patelni” — prosta płyta obozowa umożliwiała przyniesienie daru każdemu wędrującemu przez pustynię.</p>
            <p><strong>14. Kpł 2:6:</strong> „Połamiesz ją na kawałki i polejesz ją oliwą” — złamany chleb zapowiada ciało Chrystusa wydane za świat (Mt 26:26; 1 Kor 11:24).</p>
            <p><strong>15. Kpł 2:7:</strong> „w kotle” — piec, płaska blacha i kocioł obrazują różne próby ognia, w jakich Bóg oczyszcza i hartuje uczniów (1 P 1:7).</p>
            <p><strong>16. Kpł 2:8:</strong> „przyniesiesz... dla PANA; a gdy ją podasz kapłanowi, ten zaniesie ją do ołtarza” — osobiste oddanie współpracuje z kapłańskim pośrednictwem.</p>
            <p><strong>17. Kpł 2:9:</strong> Spalenie pamiątki na ołtarzu zamienia codzienny posiłek w dziękczynienie za dar stworzenia.</p>
            <p><strong>18. Kpł 2:10:</strong> Święty dział dla Aarona i jego synów jednoczy lud i kapłanów wokół jednego chleba przed Bogiem.</p>
          </div>
        </div>

        <!-- CZĘŚĆ III -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
            BEZWZGLĘDNY ZAKAZ ZAKWASU I MIODU NA OGNIU OŁTARZA (KPŁ 2:11–12)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>19. Kpł 2:11:</strong> „Żadnej ofiary pokarmowej... nie będziecie przyrządzać z zakwasem” — przaśność staje się nieprzekraczalną regułą ołtarza.</p>
            <p><strong>20. Kpł 2:11:</strong> Zakwas (<em>seor</em>) oznacza w Pismie ukrytą fermentację grzechu, obłudy, pychy i fałszywej nauki (Mt 16:6–12; 1 Kor 5:6–8).</p>
            <p><strong>21. Kpł 2:11:</strong> „ani żadnego miodu na ofiarę ogniową” — miód daktylowy lub pszczeli w żarze karmelizuje i dymi gorzkim swądem zamiast miłej woni.</p>
            <p><strong>22. Kpł 2:11:</strong> Ostrzeżenie duchowe miodu: sentymentalna „słodycz” emocji szybko znika w ogniu próby, jeśli brak jej stałości prawdy.</p>
            <p><strong>23. Kpł 2:11:</strong> W kultach pogańskich spalano chleb kwaszony i miód — Izrael zostaje oddzielony od obcych praktyk bałwochwalczych.</p>
            <p><strong>24. Kpł 2:12:</strong> „Jako ofiarę z pierwocin możecie je składać PANU, ale nie złożą ich na ołtarz” — wolno je było dawać w darze pokarmowym (por. Kpł 23:17), lecz nigdy nie palić.</p>
            <p><strong>25. Kpł 2:12:</strong> Bóg nie potępia miodu jako dobrego pokarmu na ziemi (Wj 3:8; 1 Tm 4:4), lecz chroni symbolikę ognia ołtarzowego.</p>
            <p><strong>26. Kpł 2:11–12:</strong> To, co staje przed Bożym ogniem sądu i chwały, musi być wolne od rozkładu i pozornego blichtru (1 Kor 3:12–15).</p>
          </div>
        </div>

        <!-- CZĘŚĆ IV -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
            SÓL PRZYMIERZA TWEGO BOGA I PIERWOCINY PRAŻONYCH KŁOSÓW (KPŁ 2:13–16)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>27. Kpł 2:13:</strong> „Każdą swoją ofiarę pokarmową posolisz solą” — trzykrotny nakaz soli podkreśla jej kluczowe znaczenie w całym rozdziale.</p>
            <p><strong>28. Kpł 2:13:</strong> „nie pozwolisz, aby... zabrakło soli przymierza twego Boga” — niezniszczalna pieczęć wiecznej wierności (por. Lb 18:19; 2 Krn 13:5).</p>
            <p><strong>29. Kpł 2:13:</strong> Sól powstrzymuje zepsucie i oczyszcza — jest dokładnym przeciwieństwem rozkładu zakwasu z w. 11.</p>
            <p><strong>30. Kpł 2:13:</strong> „ze wszystkimi swoimi ofiarami złożysz sól” — nakaz obejmuje także wszystkie ofiary krwawe (por. Ez 43:24; Mk 9:49).</p>
            <p><strong>31. Kpł 2:14:</strong> „ofiarę pokarmową z twoich pierwocin — zielone kłosy prażone w ogniu” — Bogu oddajemy to, co świeże i pierwsze ze zbioru (Prz 3:9).</p>
            <p><strong>32. Kpł 2:14–15:</strong> „ziarno wykruszone z pełnych kłosów... polejesz go oliwą” — dopiero ziarno złamane i prażone uwalnia pełnię swego daru.</p>
            <p><strong>33. Kpł 2:16:</strong> Ostatni werset zamyka cykl ponownie słowem o pamiątce i miłej woni dla PANA — od pierwszego kłosa aż po upieczony chleb.</p>
            <p><strong>34. Kpł 2:13–16:</strong> Trzy smaki rozdziału: fermentacja zakwasu, przypalony miód i czysta, trwała moc soli przymierza.</p>
            <p><strong>35. Kpł 2:1–16:</strong> Po krwawym pojednaniu z Kpł 1 przychodzi uświęcenie powszedniego dnia i rąk ludzkich w Kpł 2.</p>
          </div>
        </div>

        <!-- CZĘŚĆ V -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
            JEZUS CHRYSTUS JAKO CHLEB ŻYCIA I KOŚCIÓŁ JAKO SÓL ZIEMI (ST → NT)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>36. J 6:35, 51:</strong> „Ja jestem chlebem życia... który zstąpił z nieba” — doskonałość czystej mąki pszennej wypełnia się w Jezusie Chrystusie!</p>
            <p><strong>37. Łk 4:18; J 3:34:</strong> Syn Boży był „namaszczony” oliwą Ducha Świętego bez miary od poczęcia aż po chrzest i posługę.</p>
            <p><strong>38. Hbr 4:15; 1 P 2:22:</strong> Żadnego zakwasu grzechu! Jezus był wypróbowany jak ziarno na ogniu, lecz pozostał bez grzechu i podstępu.</p>
            <p><strong>39. 1 Kor 11:24; Iz 53:10:</strong> Ziarno zmielone i chleb połamany na kawałki obrazują ciało Chrystusa wydane i złamane na Golgocie za nas.</p>
            <p><strong>40. 1 Kor 15:20:</strong> „Chrystus zmartwychwstał jako pierwocina tych, którzy zasnęli” — prażone kłosy z Kpł 2:14 wskazują na triumf wielkanocnego poranka!</p>
            <p><strong>41. 1 Kor 5:7–8:</strong> „Wyrzućcie stary zakwas... Chrystus, nasza Pascha, został ofiarowany za nas” — życie ucznia jest świętem szczerości i prawdy.</p>
            <p><strong>42. Mt 5:13; Mk 9:50:</strong> „Wy jesteście solą ziemi... miejcie sól w samych sobie” — wierzący stają się świadkami nieprzemijającego przymierza.</p>
            <p><strong>43. Kol 4:6:</strong> „Wasza mowa niech będzie zawsze uprzejma, przyprawiona solą” — prawda z miłością chroni relacje przed rozkładem plotek i pochlebstwa.</p>
            <p><strong>44. Jk 1:18; Rz 15:16:</strong> Odrodzeni Słowem stają się „pierwocinami Bożych stworzeń” i czystą ofiarą uświęconą przez Ducha Świętego.</p>
            <p><strong>45. Flp 4:18; 1 Kor 9:13–14:</strong> Dobroczynność i wsparcie dla sług Słowa pozostają przed Bogiem najświętszą ofiarą miłej woni.</p>
          </div>
        </div>`;

html = html.replace(
  /<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/,
  `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">\n        ${exegesis72}\n        </div>\n      </section>\n\n      <!-- ── JEZUS W CENTRUM ── -->`
);

// 5.9 Jezus w Centrum
const jesus72 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Bezgrzeszny Chleb Życia, Namaszczony Oliwą i Sól Wiecznego Przymierza
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            <strong>1. Jezus Chrystus — Najczystsza Mąka bez Zakwasu Grzechu (Kpł 2:1, 11; J 6:35; 1 P 2:22):</strong> W Jego człowieczeństwie nie było żadnej domieszki obłudy ani skazy — stanowi równomierny, doskonały dar dla Ojca i Chleb Życia dla głodnego świata.
          </p>
          <p>
            <strong>2. Jezus Chrystus — Namaszczony Oliwą Ducha Świętego (Kpł 2:1, 4; Łk 4:18; Dz 10:38):</strong> Tak jak mąkę mieszano z oliwą i polewano nią placki, tak Bóg udzielił swojemu Synowi Ducha Świętego bez miary.
          </p>
          <p>
            <strong>3. Jezus Chrystus — Chleb Przełamany w Ogniu Krzyża (Kpł 2:6, 14; 1 Kor 11:24):</strong> Jak upieczone ciasto łamano na kawałki i prażono kłosy na ogniu, tak Pan wydał samego siebie za życie świata, abyśmy żyli z Jego ofiary.
          </p>
          <p>
            <strong>4. Jezus Chrystus — Woń Kadzidła Modlitwy i Posłuszeństwa (Kpł 2:2, 9; Ef 5:2):</strong> Całe życie i posłuszeństwo Chrystusa aż do śmierci krzyżowej wzniosło się przed tron Ojca jako najczystsza pamiątka miłej woni.
          </p>
          <p>
            <strong>5. Jezus Chrystus — Pierwocina Zmartwychwstałych (Kpł 2:14–16; 1 Kor 15:20):</strong> Ziarno, które przeszło przez ogień cierpienia i śmierć, stało się pierwszym, nieśmiertelnym kłosem nowego stworzenia.
          </p>
          <p>
            <strong>6. Jezus Chrystus — Ten, Który Czyni Nas Solą Przymierza (Kpł 2:13; Mt 5:13; Kol 4:6):</strong> Włączając nas w nowe przymierze swojej krwi, chroni nasze serca przed rozkładem i posyła nas z mową przyprawioną solą łaski.
          </p>
          <div class="pt-2">
            <a href="/mojabiblia?book=LEV&chapter=2" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]">
              <i class="fa-solid fa-book-open"></i>
              <span>Czytaj ${READING}</span>
            </a>
          </div>
        </div>`;

html = html.replace(
  /(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/,
  `$1${jesus72}\n      $2`
);

// 5.10 Sprawdź w Biblii (12 zestawień)
const compare72 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Sprawdź w Biblii — 12 Wersetów Porównawczych (${READING})
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 2:1 → Rdz 4:3–5 (Pierwsze minchah)</strong>: Dlaczego Bóg przyjął ofiarę Abla wraz z nim samym, a nie wejrzał na dar z płodów ziemi Kaina?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 2:1, 15 → Łk 4:18; Dz 10:38 (Oliwa Ducha)</strong>: Co ukazuje połączenie czystej mąki pszennej z wylaną oliwą w życiu Mesjasza?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 2:1, 11 → J 6:32–35, 51 (Chleb Życia)</strong>: Jak bezgrzeszne człowieczeństwo Jezusa odpowiada czystej mące solet pozbawionej zakwasu?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 2:2, 9 → Ps 141:2; Ap 8:3–4 (Kadzidło pamiątkowe)</strong>: Dlaczego całe kadzidło spalano wyłącznie dla Boga jako obraz modlitw świętych?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 2:3, 10 → 1 Kor 9:13–14 (Część dla sług)</strong>: Dlaczego wsparcie dla sług Bożych Pismo nazywa wprost „rzeczą najświętszą”?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 2:6 → Mt 26:26; 1 Kor 11:24 (Przełamany chleb)</strong>: Co łączy połamane kawałki placka polane oliwą ze Stołem Pańskim?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 2:11 → Wj 12:15; Mt 16:6–12 (Zakwas obłudy)</strong>: Przed jakim zakwasem ostrzegał Jezus swoich uczniów i dlaczego zakazano go na ołtarzu?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 2:11 → 1 Kor 5:6–8 (Przaśniki prawdy)</strong>: Jak wygląda codzienne wyrzucanie starego zakwasu złości i przewrotności w Kościele?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 2:11–12 → Prz 25:16; 1 Tm 4:4 (Miód i pierwociny)</strong>: Dlaczego zakaz spalania miodu na ogniu nie czynił go zakazanym na stole ludzkim?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 2:13 → Lb 18:19; 2 Krn 13:5 (Przymierze soli)</strong>: Co w całym Pismie Świętym symbolizuje niezniszczalne „przymierze soli na wieki”?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 2:13 → Mt 5:13; Kol 4:6 (Sól ziemi i mowy)</strong>: Jak przyprawiać swoje słowa solą łaski, zamiast poddawać się mdłym kompromisom?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 2:14–16 → J 12:24; 1 Kor 15:20 (Pierwociny)</strong>: Dlaczego ziarno pszenicy musi przejść przez śmierć i żar, by stać się pierwociną życia?</div>
        </div>`;

html = html.replace(
  /(<!-- ── SPRAWDŹ W BIBLII ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-magnifying-glass"><\/i>\s*<span>Porównaj wersety we własnym Piśmie Świętym<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── PRAWDA NA DZIŚ ── -->)/,
  `$1${compare72}\n      $2`
);

// 5.11 Prawda na dziś
const truth72 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          8 Prawd z Dnia 72 — ofiara pokarmowa i sól przymierza — co zmienia się w moim patrzeniu
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. Moja codzienna praca i powszedni chleb należą do Boga:</strong> Zwykły trud rąk staje się prawdziwą ofiarą wdzięczności przed PANEM (Kpł 2:1).</p>
          <p>• <strong>2. Bóg przyjmuje z radością także skromny dar:</strong> Garść mąki z oliwą ma przed ołtarzem tę samą miłą woń co najdroższe stado (Kpł 2:2).</p>
          <p>• <strong>3. Liczy się czystość intencji i rzetelność charakteru:</strong> Tak jak czysta mąka <em>solet</em>, moja służba nie powinna kryć grubych resztek obłudy.</p>
          <p>• <strong>4. Wyrzucam z serca ukryty zakwas narzekania, plotki i dwulicowości (1 Kor 5:7–8; Kpł 2:11).</strong></p>
          <p>• <strong>5. Chwilowa słodycz emocji („miód”) nie zastąpi wierności przymierza w ogniu prób (Kpł 2:11, 13).</strong></p>
          <p>• <strong>6. Moje słowo i relacje mają smak soli przymierza:</strong> Chronię dom i rozmowy przed rozkładem prawdą oraz uprzejmością łaski (Kol 4:6).</p>
          <p>• <strong>7. Oddaję Bogu pierwociny mojego piątku i sił, a nie dopiero wypalone resztki po dniu (Kpł 2:14).</strong></p>
          <p>• <strong>8. Wspieranie głosicieli Ewangelii i potrzebujących ze swojej pracy jest w oczach Boga rzeczą najświętszą (Kpł 2:3, 10; Flp 4:18).</strong></p>
        </div>`;

html = html.replace(
  /(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/,
  `$1${truth72}\n      $2`
);

// 5.12 Pomyśl
const questions72 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Refleksja Osobista — Spójrz w Światło Słowa (${READING})
        </h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Czy swoją codzienną pracę, naukę i zwykłe obowiązki w domu przynosisz Bogu jako „ofiarę pokarmową” wdzięczności, czy dzielisz życie na „święte” i „świeckie” (Kpł 2:1)?</p>
          <p>2. Jaki „zakwas” rozkładu — gorycz, uszczypliwość, zazdrość czy drobne kłamstwo — próbuje dzisiaj po cichu spulchnić Twoje myśli i słowa (Kpł 2:11; 1 Kor 5:8)?</p>
          <p>3. Czy Twoja miłość do Chrystusa przypomina czasami „miód” — jest gorąca tylko dopóki okoliczności pozostają wygodne — czy opiera się na twardej „soli przymierza” (Kpł 2:13)?</p>
          <p>4. Jaką jedną obietnicę daną Bogu, współmałżonkowi lub bliskim musisz dziś posolić stałą wiernością bez zwlekania?</p>
          <p>5. Gdy Bóg prowadzi Cię przez duchowy „piec”, „patelnię” albo „kocioł” (Kpł 2:4–7), czy pozwalasz Mu połamać Twoją samowolę i oblać Cię na nowo oliwą Ducha?</p>
          <p>6. Co w ten piątek jest Twoją „pierwociną” — pierwszym kwadransem uwagi, pierwszym gestem dobroci albo częścią zarobku oddaną dla królestwa Bożego (Kpł 2:14)?</p>
          <p>7. W jakiej konkretnej rozmowie dzisiaj możesz zastosować wezwanie Kol 4:6: „Wasza mowa niech będzie zawsze uprzejma, przyprawiona solą”?</p>
          <p>8. Co najbardziej zachwyciło Cię dzisiaj w bezkrwawym obrazie Chleba Życia w drugim rozdziale Księgi Kapłańskiej?</p>
        </div>`;

html = html.replace(
  /(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/,
  `$1${questions72}\n      $2`
);

// 5.13 Quiz nagłówek
html = html.replace(/20 Pytań z Kpł 1 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Kpł 2 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Kpł 1/g, `Po przeczytaniu Kpł 2`);

// 5.14 Twoja decyzja
const decision72 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Oddaj PANU Chleb Codziennej Pracy z Solą Przymierza — Bez Zakwasu!
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            Drugi rozdział Księgi Kapłańskiej uwalnia naszą codzienność ze złudzenia, że zwykły tydzień pracy nie ma znaczenia dla nieba. Dla Boga najczystsza mąka naszych wysiłków zmieszana z oliwą Ducha Świętego i kadzidłem modlitwy staje się miłą wonią na Jego ołtarzu — pod jednym warunkiem: nie mieszamy jej z zakwasem złości i obłudy ani nietrwałym miodem chwilowych uniesień, lecz zachowujemy nieprzemijającą sól przymierza.
          </p>
          <p>
            Podejmij dziś osobistą decyzję w ten piątek: posil się Jezusem jako bezgrzesznym Chlebem Życia i nieś w swój dom, pracę i mowę czystość prawdy zaprawioną solą łaski!
          </p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">
              „Panie Jezu Chryste! Dziękuję Ci, że jako nieskazitelny Chleb Życia bez zakwasu grzechu zostałeś namaszczony Oliwą Ducha i złamany na krzyżu za moje grzechy. Oddaję Ci dziś moją codzienną pracę, czas i mowę jako ofiarę pokarmową wdzięczności. Wyrzucam z serca wszelki zakwas fałszu i chcę nieść ludziom wokół smak Twojej łaski, prawdy i stałości przymierza!”
            </p>
          </div>
        </div>`;

html = html.replace(
  /(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/,
  `$1${decision72}\n      $2`
);

// 5.15 Modlitwa
html = html.replace(/<span>Modlitwa na 10 grudnia<\/span>/g, `<span>Modlitwa na 11 grudnia</span>`);
const prayer72 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Modlitwa o Czystość Codziennej Pracy i Sól Przymierza w Mowie
        </h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          <p>
            Wszechmogący i wierny Ojcze w niebie! Dziękujemy Ci za dzisiejsze Słowo z drugiego rozdziału Księgi Kapłańskiej, które uświęca naszą codzienną pracę i powszedni chleb. Dziękujemy Ci, że nie wymagasz jedynie wielkich rzeczy, ale przyjmujesz z radością nawet garść najczystszej mąki naszych rąk namaszczoną oliwą Twojego Ducha Świętego i połączoną z kadzidłem modlitwy.
          </p>
          <p>
            Przepraszamy Cię, Panie, za wszelki zakwas narzekania, zazdrości, obmowy czy obłudy w naszym sercu oraz za powierzchowne uniesienia, które szybko gasły w ogniu prób. Wypal w nas to, co ulega rozkładowi, i spraw, aby w naszych domach, decyzjach i relacjach nigdy nie zabrakło soli Twojego przymierza.
          </p>
          <p>
            Panie Jezu Chryste, Chlebie Życia bez cienia skazy i Pierwocino Zmartwychwstałych, nasyć dziś naszą duszę Swoim Słowem i uczyń nasze słowa oraz czyny czystym światłem i solą Ewangelii w ten piątek. Amen!
          </p>
        </div>`;

html = html.replace(
  /(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/,
  `$1${prayer72}\n      $2`
);

// 5.16 Zadania na dziś (7 zadań)
const tasks72 = `<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>1. Przeczytaj cały rozdział Kpł 2:1–16 w przekładzie UBG i zapamiętaj werset Kpł 2:13 o soli przymierza twego Boga.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>2. Przeczytaj fragmenty J 6:32–35, 1 Kor 5:6–8 oraz Kol 4:5–6, łącząc obraz ofiary pokarmowej z Chlebem Życia i czystą mową ucznia.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>3. Oddaj Bogu poranną „garść pamiątkową” swojego piątku — przed rozpoczęciem pracy lub nauki powierz PANU swoje ręce i plan dnia (Kpł 2:2).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>4. Usuń świadomie jeden „zakwas” z dzisiejszego dnia: powstrzymaj się od narzekania, uszczypliwej uwagi albo półprawdy w rozmowie (Kpł 2:11).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>5. Zastosuj zasadę „mowy przyprawionej solą” (Kol 4:6) — napisz lub powiedz dziś komuś jedną budującą, szczerą i pełną pokoju wiadomość.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>6. Okaż wdzięczność ze swoich „pierwocin” — podziel się dzisiaj dobrem, czasem lub pomocą z potrzebującą osobą bądź wesprzyj dzieło Ewangelii (Kpł 2:3, 14).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 2 i oznacz Dzień 72 jako ukończony w Akademii Biblijnej.</span>
          </label>`;

html = html.replace(
  /(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/,
  `$1${tasks72}\n        $2`
);

// 5.17 Zapowiedź: Jutro (Dzień 73)
const tomorrow72 = `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
        <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
          JUTRO — 12 GRUDNIA 2026
        </div>
        <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
          DZIEŃ 73 — OFIARA POJEDNAWCZA (OFIARA POKOJU): WSPÓLNOTA STOŁU PRZED PANEM (Kpł 3:1–17)
        </h3>
        <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4 font-serif">
          Dzień 73: Jutro w trzecim rozdziale Księgi Kapłańskiej poznamy radosną ofiarę pojednawczą pokoju (<em>szelamim</em>), w której Bóg, kapłan i człowiek razem radują się wspólnym posiłkiem przy ołtarzu pojednania (Kpł 3:1–17)!
        </p>
        <div class="flex items-center gap-3 flex-wrap">
          <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
            <span>Dostępne od północy (12 grudnia 2026)</span>
          </span>
          <a href="/akademia/kurscodzienny" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-bold uppercase tracking-wider transition min-h-[44px]">
            <span>Spis wszystkich dni →</span>
          </a>
          <a href="/wspieramto" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition min-h-[44px]">
            <i class="fa-solid fa-heart"></i>
            <span>WspieramTO — Budujemy Dom + Studio CC →</span>
          </a>
        </div>
      </section>`;

html = html.replace(
  /<section class="p-6 rounded-2xl bg-\[#0E121A\][\s\S]*?id="jutro"[\s\S]*?<\/section>/,
  tomorrow72
);

// 5.18 JavaScript: QUIZ_DATA, DAY_KEY, completeDay72, TTS
const quizJsItems = quizItems.map(({ q, a, c }) => ({ q, a, c }));
const quizData72 = `// ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 2:1–16) ──\n    const QUIZ_DATA = ${JSON.stringify(quizJsItems, null, 6)};`;

html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData72);
html = html.replace(
  /Doskonale! Znasz na wskroś 1\. rozdział Księgi Kapłańskiej!/g,
  `Doskonale! Znasz na wskroś 2. rozdział Księgi Kapłańskiej!`
);
html = html.replace(/kc_day71_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day71'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay71/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 71 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 71 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(
  /new SpeechSynthesisUtterance\("[^"]+"\)/,
  `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Kapłańska 2:13.")`
);
html = html.replace(/Dzień 71/g, `Dzień ${DAY_NUM}`);

// Przywróć w pasku nawigacji poprawny link wstecz do Dnia 71
html = html.replace(
  new RegExp(`<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1\\.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1\\.5 min-h-\\[44px\\]">\\s*<i class="fa-solid fa-chevron-left text-\\[10px\\]"></i>\\s*<span>← Dzień ${DAY_NUM}</span>`),
  `<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">\n          <i class="fa-solid fa-chevron-left text-[10px]"></i>\n          <span>← Dzień ${PREV_DAY}</span>`
);

// Zapis paczki przedpublikacyjnej kolejka-publikacji/kurs-codzienny/2026-12-11/ (publikację do repo wykonuje publikuj-dzien.mjs)
const queueImgPath = path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME);
fs.mkdirSync(path.join(QUEUE_DIR, 'obrazy'), { recursive: true });
if (fs.existsSync(repoImgPath)) {
  fs.copyFileSync(repoImgPath, queueImgPath);
} else if (!fs.existsSync(queueImgPath)) {
  throw new Error(`Brak obrazu Dnia 72 w repo ani w kolejce: ${queueImgPath}`);
}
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
        tytul: `Dzień ${DAY_NUM}: OFIARA POKARMOWA — MĄKA PSZENNA, OLIWA, KADZIDŁO I SÓL PRZYMIERZA`,
        opis: 'Bezkrwawy dar z czystej mąki pszennej, oliwy i kadzidła, bez zakwasu i miodu na ogniu, lecz zawsze z niezniszczalną solą przymierza Boga (Kpł 2:1–16)',
      },
      szukaj: {
        opis: 'Kurs Codzienny Pisma Świętego — Dzień 72 (11 grudnia 2026). Księga Kapłańska 2:1–16: Bezkrwawy dar czystej mąki pszennej, oliwy i kadzidła, zakaz zakwasu i miodu na ogniu oraz sól przymierza Boga.',
        tagi: ['lekcja 72', 'ofiara pokarmowa', 'sól przymierza', 'mąka pszenna', 'oliwa', 'kadzidło', 'zakwas', 'miód', 'kpł 2', 'księga kapłańska']
      },
      pozostalosciSprawdzone: true,
    },
    null,
    2
  ),
  'utf8'
);

const rozwazanieJson = {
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
};
fs.writeFileSync(path.join(QUEUE_DIR, 'rozwazanie.json'), JSON.stringify(rozwazanieJson, null, 2), 'utf8');

console.log('🎉 Wygenerowano kompletny pakiet Dnia 72 w kolejka-publikacji/kurs-codzienny/' + DATE_STR);
