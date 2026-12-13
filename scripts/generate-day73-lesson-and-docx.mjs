#!/usr/bin/env node
/**
 * Generator Dnia 73 Kursu Codziennego „Z Biblią za Pan Brat” (12 grudnia 2026 r., Sobota)
 * KSIĘGA KAPŁAŃSKA — Rozdział 3 (Kpł 3:1–17, UBG-2025)
 * 5 wersji rozważań + DOCX + pakiet kolejka-publikacji/kurs-codzienny/2026-12-12/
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
const DAY_NUM = 73;
const PREV_DAY = 72;
const NEXT_DAY = 74;
const DATE_STR = '2026-12-12';
const DATE_FORMATTED = '12 GRUDNIA 2026 R. (SOBOTA)';
const DATE_SHORT_UPPER = '12 GRUDNIA 2026 • SOBOTA';
const BOOK = 'KSIĘGA KAPŁAŃSKA';
const READING = 'Kpł 3:1–17';
const TITLE = 'OFIARA POJEDNAWCZA (OFIARA POKOJU): WSPÓLNOTA STOŁU PRZED PANEM';
const SUBTITLE =
  'Radosny dar przymierza (szelamim), w którym krew gładzi winę, najlepszy tłuszcz spala się jako miła woń dla Boga, a odkupiony człowiek zasiada do wspólnej uczty pokoju przed PANEM';
const MEMORY_REF = 'Księga Kapłańska 3:16 (UBG)';
const MEMORY_VERSE_QUOTE =
  'I kapłan spali to na ołtarzu. To jest pokarm ofiary ogniowej na miłą woń. Wszelki bowiem tłuszcz należy do PANA.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'Trzeci rozdział Księgi Kapłańskiej objawia ofiarę pojednawczą, czyli ofiarę pokoju (*szelamim* od hebr. *szalom* — pełnia, harmonia, pojednanie; Kpł 3:1–17). Podczas gdy całopalenie (Kpł 1) oddawało całość Bogu, a ofiara pokarmowa (Kpł 2) poświęcała codzienny chleb pracy, ofiara pojednawcza mogła pochodzić z bydła, owiec lub kóz — samca albo samicy bez skazy — i prowadziła do wspólnej uczty pojednanego człowieka z Bogiem i kapłanem. Najpierw złożenie ręki na głowie i pokropienie krwią ołtarza otwierały dostęp do Świętego (Kpł 3:2, 8, 13), następnie zaś całe najlepsze bogactwo daru — tłuszcz okrywający wnętrzności, nerki, lędźwie, płat wątroby oraz ogon owcy — spalano na ołtarzu jako „pokarm ofiary ogniowej na miłą woń” dla samego PANA (Kpł 3:3–5, 9–11, 14–16). Rozdział kończy się wieczną ustawą zakazującą spożywania tłuszczu i krwi (Kpł 3:17). W Nowym Testamencie to Jezus Chrystus jest „naszym pokojem” (Ef 2:14), który zawarł pokój przez krew swojego krzyża (Kol 1:20) i zaprasza nas do wspólnoty Stołu Pańskiego oraz życia, w którym wszystko, co najlepsze, należy do PANA!';

const IMG_FILENAME = 'kc_day_73_ofiara_pojednanwcza_pokoj_szelamim.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2026) — Księga Kapłańska 3:1–17 (UBG)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const lev03 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bible/ubg-2025/LEV-003.json'), 'utf8'));
if (!lev03.verses || lev03.verses.length !== 17) {
  throw new Error(`Nieoczekiwana liczba wersetów w LEV-003.json: ${lev03.verses?.length}`);
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildVersesParagraphsHtml() {
  return lev03.verses
    .map(
      (v) =>
        `          <p><sup class="text-amber-400 font-bold mr-1">${v.number}</sup>${escapeHtml(v.text.trim())}</p>`
    )
    .join('\n');
}

const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Siedemdziesiąty Trzeci

**Czy wiesz, dlaczego ofiara pojednawcza była jedyną ofiarą rzeźną, z której po spaleniu całego tłuszczu na ołtarzu sam ofiarujący razem z rodziną zasiadał do radosnej uczty przed Bogiem, i dlaczego to właśnie szabatowy spokój tak głęboko wyraża jej treść?**

Zatrzymaj się w ten sobotni poranek, dwunastego grudnia dwa tysiące dwudziestego szóstego roku. Pomyśl przez chwilę o ludzkim pragnieniu prawdziwego pokoju — nie chwilowej przerwy między kłopotami, lecz głębokiego pojednania serca z Bogiem, ze sobą samym oraz z najbliższymi przy wspólnym stole. Tato, dlaczego w trzecim rozdziale Księgi Kapłańskiej po krwawym całopaleniu i ofierze chleba zapraszasz nas właśnie do ofiary pokoju, w której krew zmywa barierę grzechu, najlepszy tłuszcz unosi się na ołtarzu dla Ciebie, a potem sam dzielisz się z człowiekiem świętym posiłkiem wspólnoty?

W trzecim rozdziale Księgi Kapłańskiej PAN przekazuje prawa ofiary pojednawczej, zwanej także ofiarą pokoju. Jeśli ktoś zechce ją złożyć ze stada bydła — samca albo samicę bez skazy — kładzie rękę na głowie ofiary u wejścia do Namiotu Zgromadzenia, a kapłani kropią jej krwią ołtarz dokoła. Z tej ofiary nie pali się całego zwierzęcia jak przy całopaleniu; dla Boga oddaje się całe wnętrze bogactwa i siły — tłuszcz okrywający wnętrzności, obie nerki z tłuszczem lędźwi oraz płat tłuszczu na wątrobie. Synowie Aarona spalają tę część bezpośrednio na płonącym całopaleniu jako miłą woń dla PANA. Ten sam święty porządek obejmuje ofiarę pojednawczą z trzody owiec — wraz z tłustym ogonem odciętym przy samej kości ogonowej — oraz z kóz. Na zakończenie Bóg wypowiada podwójną, uroczystą zasadę: wszelki tłuszcz należy wyłącznie do PANA, a we wszystkich mieszkaniach Izraela przez pokolenia nie wolno spożywać ani tłuszczu, ani krwi, ponieważ życie i chwała należą do Stwórcy.

Psychologia relacji i wspólnego stołu potwierdza, że prawdziwe bezpieczeństwo i radość rodzą się tam, gdzie znika lęk przed oskarżeniem, a pojednane osoby potrafią usiąść razem w pokoju, wdzięczności i wzajemnym zaufaniu.

Prawda Królestwa rozbrzmiewa tu czystą muzyką Ewangelii! Apostoł Paweł ogłasza o Jezusie Chrystusie: On bowiem jest naszym pokojem! Przez krew Swojego krzyża Jezus zawarł trwały pokój między świętym Bogiem a grzesznym człowiekiem! To On spalił na ołtarzu Golgoty całe najcenniejsze bogactwo posłusznego życia jako miłą woń dla Ojca, abyśmy my — przebaczeni i odkupieni — nie stali już jak skazańcy daleko przed bramą, lecz zostali zaproszeni do Stołu Pańskiego i szabatowego odpoczynku w bliskości Boga! W tę sobotę pamiętaj, że najcenniejszy czas, pierwsza energia serca i całe bogactwo wdzięczności należą do PANA, a z Niego spływa pokój przewyższający wszelki rozum!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„A jeśli ktoś będzie chciał złożyć ofiarę pojednawczą, a byłaby ze stada – czy to samca, czy samicę – niech złoży ją bez skazy przed PANEM.” (Księga Kapłańska, rozdział trzeci, werset pierwszy, UBG)
„I kapłan spali to na ołtarzu. To jest pokarm ofiary ogniowej na miłą woń. Wszelki bowiem tłuszcz należy do PANA.” (Księga Kapłańska, rozdział trzeci, werset szesnasty, UBG)

Zadanie Taktyczne:
Na swoim sobotnim posterunku odmów pokusy noszenia w sercu starej urazy albo lęku przed Bogiem i oprzyj się w pełni na pokoju zawartym przez krew Jezusa Chrystusa. Przeczytaj dziś uważnie cały trzeci rozdział Księgi Kapłańskiej, podziękuj Bogu za dar szabatowego wytchnienia i uczyń konkretny krok pojednania przy rodzinnym stole lub przez szczerą wiadomość pokoju do bliskiej osoby.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Ojcze w niebie, dziękuję Ci za wspaniały obraz ofiary pokoju z trzeciego rozdziału Księgi Kapłańskiej oraz za zaproszenie do wspólnoty z Tobą! Przepraszam Cię za chwile, gdy zatrzymywałem to, co najlepsze w moim życiu, wyłącznie dla własnych planów, oraz za brak przebaczenia i pokoju w relacjach z bliskimi. Panie Jezu Chryste, Ty jesteś naszym pokojem i jedynym Pośrednikiem przez krew krzyża; przyjmuję dziś Twoje pojednanie, oddaję Ci wszystko, co we mnie najlepsze, i proszę o głęboki pokój w tę sobotę dla mojego serca i domu. Tobie chwała na wieki. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Zbuduj dziś swoje życie według wiernego wzoru Pisma Świętego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się światłem Ewangelii z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech PAN pokoju błogosławi Ci dzisiaj pełnią pojednania, szabatowym wyciszeniem i radością obecności Jezusa Chrystusa w ten sobotni dzień; niech z Twojego domu wznosi się ku niebu miła woń wdzięczności i pokoju. Dobrego dnia! Podaj dalej.`;

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 73 (12 grudnia 2026 r., Sobota)
📖 Księga Kapłańska 3:1–17: Ofiara Pojednawcza (Ofiara Pokoju) — Wspólnota Stołu przed PANEM

Czy wiesz, dlaczego ofiara pojednawcza (*szelamim*) jest symbolem pełnego pokoju z Bogiem i dlaczego po pokropieniu ołtarza krwią cały najlepszy tłuszcz spalał się na ogniu jako własność samego PANA?

W 73. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) studiujemy 3. rozdział Księgi Kapłańskiej (Kpł 3:1–17: https://polskieradio.cc/mojabiblia?book=LEV&chapter=3). Bóg podaje szczegółowe zasady ofiary pojednawczej ze stada bydła, owiec lub kóz — samca albo samicy bez skazy (Kpł 3:1, 6, 12). Po położeniu ręki na głowie daru i pokropieniu ołtarza krwią kapłani oddzielają tłuszcz okrywający wnętrzności, obie nerki, lędźwie, płat na wątrobie (oraz tłusty ogon przy owcy) i spalają je na drwach całopalenia jako miłą woń (Kpł 3:3–5, 9–11, 14–16). Rozdział zamyka wieczna ustawa przypominająca, że wszelki tłuszcz należy do PANA i ani tłuszczu, ani krwi nie wolno spożywać (Kpł 3:16–17). Wybieraj dzisiaj świadomie: wejdź w pokój, który Jezus Chrystus wywalczył przez krew krzyża (Kol 1:20; Ef 2:14), oddaj Mu to, co najlepsze, i świętuj wspólnotę z Ojcem oraz ludźmi wokół!

Jezus mówi dziś do Ciebie:
• „I kapłan spali to na ołtarzu. To jest pokarm ofiary ogniowej na miłą woń. Wszelki bowiem tłuszcz należy do PANA.” (Kpł 3:16, UBG)
• „On bowiem jest naszym pokojem, on, który oboje uczynił jednym i zburzył stojący pośrodku mur wrogości;” (Ef 2:14, UBG)

Zadanie Taktyczne:
• Czytaj: Kpł 3:1–17 oraz Ef 2:13–18, Kol 1:19–22 i Rz 5:1–2.
• Wierz: W Jezusie Chrystusie masz nie tylko darowanie kary, lecz także otwarte zaproszenie do pokoju i radości wspólnego stołu przed Ojcem.
• Działaj: W sobotę oddaj Bogu pierwsze i najlepsze owoce swojego odpoczynku oraz zrób życzliwy krok pokoju wobec kogoś w rodzinie lub zborze.

Studiuj pełny tekst UBG, 10 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-73

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 73 (Kpł 3:16): „I kapłan spali to na ołtarzu. To jest pokarm ofiary ogniowej na miłą woń. Wszelki bowiem tłuszcz należy do PANA.” Czytaj Kpł 3:1–17: polskieradio.cc/akademia/kurscodzienny/dzien-73`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi dziedziniec Przybytku o spokojnym szabatowym brzasku: baranek bez skazy obok gałązki oliwnej i przaśnych chlebów wspólnego stołu, a w tle płonący ołtarz miedziany z unoszącym się ku niebu srebrzystym dymem miłej woni. Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 73: OFIARA POJEDNAWCZA (OFIARA POKOJU) — WSPÓLNOTA STOŁU PRZED PANEM (KPŁ 3:1–17)”.

[INTRO: OD PRZEBŁAGANIA DO UCZTY POKOJU]
Noemi: Błogosławionego, spokojnego sobotniego poranka! Witamy bardzo serdecznie wszystkich widzów Christian Culture TV w siedemdziesiątym trzecim dniu naszego kursu „Z Biblią za Pan Brat”! W rozdziale pierwszym widzieliśmy pełne oddanie całopalenia, w drugim chleb codziennej pracy z solą przymierza, a dziś w rozdziale trzecim Bóg prowadzi nas do radosnej ofiary pokoju!
Sara: Witaj Noemi, witamy Was wszystkich! W języku hebrajskim ofiara pojednawcza nosi piękną nazwę *szelamim* — od słowa *szalom*, które oznacza pełnię pokoju, zdrowia i pojednania! I właśnie tutaj po złożeniu części Bożej człowiek zasiadał przed PANEM do wspólnego posiłku pokoju!

[ANALIZA PROBLEMOWA: BEZ SKAZY, KREW PRZEBŁAGANIA I NAJLEPSZE DLA PANA]
Noemi: Spójrzmy na trzy zwierzęta wymienione w Kpł 3: bydło (w. 1–5), owca (w. 6–11) oraz koza (w. 12–16) — tym razem samiec albo samica, zawsze bez skazy! Ofiarujący znowu kładzie rękę na głowie daru, a synowie Aarona kropią ołtarz krwią dokoła, bo nigdy nie ma prawdziwego pokoju bez oczyszczenia z winy!
Sara: A potem dzieje się coś niezwykłego! Cały tłuszcz — czyli to, co w starożytnym Izraelu uchodziło za najszlachetniejszą, najbogatszą część zwierzęcia wraz z nerkami i płatem na wątrobie — kapłani spalają na już płonącym całopaleniu! Biblia mówi wprost w wersecie szesnastym: „Wszelki bowiem tłuszcz należy do PANA”!
Noemi: Zauważmy też ten detal z wersetu piątego: tłuszcz ofiary pokoju kładzie się *na* ofiarze całopalnej! Pokój i wspólnota stołu wyrastają bezpośrednio na fundamencie jedynej doskonałej ofiary krzyża! A końcowy zakaz spożywania tłuszczu i krwi z wersetu siedemnastego strzeże świętej prawdy, że życie i najlepsze bogactwo zawsze należą wyłącznie do Stwórcy!

[SŁOWO ROZKAZU: JEZUS — NASZ POKÓJ I STÓŁ POJEDNANIA]
Sara: W Liście do Efezjan apostoł Paweł pisze wprost o Jezusie: „On bowiem jest naszym pokojem”! A w Liście do Kolosan dodaje, że Bóg przez Niego pojednał wszystko ze sobą, „wprowadziwszy pokój przez krew jego krzyża”!
Noemi: Gdy Chrystus staje się naszym pokojem, nie stoimy już przed Bogiem w przerażeniu jak obcy, ale jako usprawiedliwieni z wiary mamy pokój z Bogiem (Rz 5:1) i wolny wstęp do wspólnoty przy Jego stole!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jak przeżyć trzeci rozdział Księgi Kapłańskiej w tę sobotę?
• Czytaj: cały trzeci rozdział Księgi Kapłańskiej oraz List do Efezjan rozdział drugi (wersety od trzynastego do osiemnastego) i List do Kolosan rozdział pierwszy.
• Wierz: dzięki krwi Jezusa Chrystusa między Tobą a Ojcem Niebieskim panuje pokój — możesz usiąść przed Nim bez lęku w ten szabat!
• Działaj: oddaj Bogu w modlitwie najcenniejsze godziny dzisiejszego dnia i wnieś pokój pojednania w swój dom i relacje!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się razem! Ojcze Niebieski, dziękujemy Ci za dar ofiary pokoju oraz za to, że nie poprzestajesz na samym przebaczeniu, ale zapraszasz nas do radosnej wspólnoty z Tobą!
Noemi: Panie Jezu Chryste, Ty jesteś naszym pokojem! Dziękujemy, że przez krew Twojego krzyża zburzyłeś mur wrogości i otworzyłeś nam drogę do Ojca. Przyjmujemy Twój pokój w tę sobotę, oddajemy Ci to, co najlepsze w naszym sercu, i prosimy, uczyń nasze domy miejscem pojednania. W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech sobotnia obecność Pana napełni Wasze domy ciszą, radością i pokojem!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro w siedemdziesiątym czwartym dniu kursu przeczytamy czwarty rozdział Księgi Kapłańskiej o ofierze za grzech nieświadomy i krwi na rogach ołtarza!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: OFIARA POJEDNAWCZA (*SZELAMIM*), TEOLOGIA WSPÓLNOTY STOŁU I ZAKAZ KRWI ORAZ TŁUSZCZU — KSIĘGA KAPŁAŃSKA 3
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 12 grudnia 2026 r.

Trzeci rozdział Księgi Kapłańskiej (Kpł 3:1–17) opisuje liturgię ofiary pojednawczej, określanej w tradycji biblijnej jako ofiara pokoju (*zevach szelamim*). Po całkowitym oddaniu Bogu w całopaleniu (*olah*, Kpł 1) oraz uświęceniu ludzkiej pracy i chleba w ofierze pokarmowej (*minchah*, Kpł 2), trzeci akt kultu izraelskiego objawia cel zbawienia: przywróconą komunię i radosne biesiadowanie pojednanego człowieka przed obliczem PANA.

1. *Szelamim* — dar pojednania z bydła, owiec lub kóz (Kpł 3:1–2, 6–8, 12–13)
> „A jeśli ktoś będzie chciał złożyć ofiarę pojednawczą, a byłaby ze stada – czy to samca, czy samicę – niech złoży ją bez skazy przed PANEM.” — Księga Kapłańska 3:1 (UBG)

Hebrajskie słowo *szelamim* (שְׁלָמִים, Strong H8002) pochodzi od rdzenia *szalom* (שָׁלוֹם, Strong H7965) oznaczającego pełnię, całość, przyjaźń i przywróconą harmonię przymierza. W odróżnieniu od całopalenia (wyłącznie samiec), tutaj do ołtarza wolno było przyprowadzić zarówno samca, jak i samicę — zawsze jednak „bez skazy” (*tamim*, תָּמִים, Strong H8549). Ofiarujący opierał mocno dłoń (*samakh*) na głowie zwierzęcia i zabijał je u wejścia do Namiotu Zgromadzenia, a kapłani kropili krwią (*dam*) ołtarz dokoła — fundamentem wszelkiego pokoju pozostaje bowiem pojednanie przez przelaną krew.

2. Spalenie tłuszczu (*chelev*) na ofierze całopalnej — „wszelki tłuszcz należy do PANA” (Kpł 3:3–5, 9–11, 14–16)
> „I kapłan spali to na ołtarzu. To jest pokarm ofiary ogniowej na miłą woń. Wszelki bowiem tłuszcz należy do PANA.” — Księga Kapłańska 3:16 (UBG)

Niezależnie od gatunku zwierzęcia na ołtarzu spalano dokładnie wydzielone narządy wewnętrzne kojarzone w języku biblijnym z najgłębszym siedliskiem energii życiowej i uczuć: tłuszcz okrywający wnętrzności (*chelev*, חֵלֶב, Strong H2459), obie nerki (*kelajot*, כְּלָיוֹת, Strong H3629), płat na wątrobie (w Kpł 3:9 w przypadku owcy także cały tłusty ogon) oraz tłuszcz na lędźwiach. Szczególnie znaczący jest nakaz z Kpł 3:5, aby część Bogu przeznaczoną spalać *na* drwach płonącego całopalenia — społeczność pokoju nigdy nie zastępuje ofiary przebłagania, lecz bezpośrednio na niej spoczywa. Nazwanie tego daru „pokarmem ofiary ogniowej” (*lechem iszzeh*, לֶחֶם אִשֶּׁה) nie sugeruje fizycznych potrzeb Bóstwa (por. Ps 50:12–13), lecz obrazowo ukazuje przyjęcie wspólnej uczty przymierza (część dla Boga na ołtarzu, część dla kapłana i reszta — jak rozwija Kpł 7:15–34 — do radosnego spożycia przez ofiarującego i jego dom).

3. Wieczna ustawa o krwi i tłuszczu oraz wypełnienie w Chrystusie (Kpł 3:17; Ef 2:14; Kol 1:20)
> „To jest wieczna ustawa dla waszych pokoleń, we wszystkich waszych mieszkaniach: Nie będziecie jeść żadnego tłuszczu ani żadnej krwi.” — Księga Kapłańska 3:17 (UBG)

Zakaz spożywania krwi (*dam*) i tłuszczu ofiarnego (*chelev*) zakorzeniony jest w uznaniu Boskiego prawa własności nad życiem (Rdz 9:4; Kpł 17:11) oraz nad tym, co w stworzeniu najcenniejsze i najbogatsze. W Nowym Testamencie cała liturgia *szelamim* osiąga swoją pełnię w Jezusie Chrystusie: On „jest naszym pokojem” (Ef 2:14), pojednał niebo z ziemią „przez krew swojego krzyża” (Kol 1:20), a przez usprawiedliwienie z wiary wprowadził wierzących w trwały „pokój z Bogiem” (Rz 5:1) oraz do stołu wspólnoty z Bogiem i Kościołem (1 Kor 10:16–18).

📌 PODSUMOWANIE REDAKCYJNE CCN:
Księga Kapłańska 3:1–17 uczy, że biblijne zbawienie nie kończy się na samym darowaniu winy — prowadzi prosto do stołu pokoju przed PANEM. Oddając Bogu najlepszy „tłuszcz” naszego życia i krwi Chrystusa zawdzięczając pokój, stajemy się ludem pojednanym z Ojcem i z braćmi.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

// ── 2. QUIZ: 20 PYTAŃ Z KPŁ 3:1–17 (100% ZGODNE Z UBG-2025) ──
const quizItems = [
  {
    q: '1. Jakie zwierzę ze stada bydła można było złożyć jako ofiarę pojednawczą według Kpł 3:1?',
    a: [
      'Wyłącznie pierworodnego samca poniżej roku',
      'Samca albo samicę, byle były bez skazy przed PANEM',
      'Tylko dwie synogarlice lub dwa młode gołębie',
      'Wyłącznie trzy letnie cielce bez znaków',
    ],
    c: 1,
    note: 'Kpł 3:1: „A jeśli ktoś będzie chciał złożyć ofiarę pojednawczą, a byłaby ze stada – czy to samca, czy samicę – niech złoży ją bez skazy przed PANEM.”',
  },
  {
    q: '2. Co ofiarujący miał uczynić przed zabiciem zwierzęcia ofiary pojednawczej i gdzie kapłani kropili jego krwią (Kpł 3:2)?',
    a: [
      'Uwolnić zwierzę na pustynię po modlitwie starszych',
      'Położyć rękę na głowie ofiary, zabić ją przed wejściem do Namiotu Zgromadzenia, a kapłani pokropią krwią z wierzchu dokoła ołtarz',
      'Wynieść zwierzę poza obóz na zachód od przybytku',
      'Wylać całą krew do kadzi miedzianej bez kropienia ołtarza',
    ],
    c: 1,
    note: 'Kpł 3:2: „I położy rękę na głowie swojej ofiary, i zabije ją przed wejściem do Namiotu Zgromadzenia. I synowie Aarona, kapłani, pokropią krwią z wierzchu dokoła ołtarz.”',
  },
  {
    q: '3. Które części ofiary pojednawczej ze stada należało oddzielić i złożyć PANU jako ofiarę ogniową według Kpł 3:3–4?',
    a: [
      'Wyłącznie głowę, skórę i przednie łopatki',
      'Tłuszcz okrywający wnętrzności i cały tłuszcz na nich, obie nerki z tłuszczem na nich i na lędźwiach oraz płat tłuszczu na wątrobie',
      'Całe mięso wraz ze szpikiem i kośćmi udowymi',
      'Samo serce oraz nogi obmyte wodą z kadzi',
    ],
    c: 1,
    note: 'Kpł 3:3–4 wymienia tłuszcz okrywający wnętrzności, cały tłuszcz na nich, obie nerki z tłuszczem na nich i na lędźwiach oraz płat tłuszczu na wątrobie.',
  },
  {
    q: '4. Na czym synowie Aarona mieli spalić tłuszcz ofiary pojednawczej według Kpł 3:5?',
    a: [
      'Na osobnym kamiennym ołtarzu poza bramą',
      'Na ołtarzu razem z ofiarą całopalną, która jest na drwach leżących na ogniu',
      'W złotym naczyniu przed Arką Świadectwa',
      'Wyłącznie na popiele z dnia poprzedniego bez ognia',
    ],
    c: 1,
    note: 'Kpł 3:5: „I synowie Aarona spalą to na ołtarzu razem z ofiarą całopalną, która jest na drwach leżących na ogniu. To jest ofiara ogniowa na miłą woń dla PANA.”',
  },
  {
    q: '5. Jakie zasady dotyczące płci i jakości ofiary obowiązywały przy ofierze pojednawczej z trzody (Kpł 3:6)?',
    a: [
      'Mogła pochodzić wyłącznie z dzikiego stada',
      'Zarówno samiec, jak i samica bez skazy',
      'Wyłącznie samica powyżej trzeciego roku życia',
      'Zwierzę nie musiało być badane pod kątem skazy',
    ],
    c: 1,
    note: 'Kpł 3:6: „Jeśli zaś jego ofiara na ofiarę pojednawczą dla PANA będzie z trzody, czy to samiec, czy samica, niech złoży ją bez skazy.”',
  },
  {
    q: '6. Jakie dwie pierwsze części składało się przy ofierze pojednawczej z owcy (Kpł 3:7–8)?',
    a: [
      'Złożenie owcy przed PANEM, położenie ręki na głowie, zabicie przed Namiotem i pokropienie ołtarza jej krwią',
      'Spalenie wełny na dziedzińcu i wpuszczenie owcy na łąkę',
      'Oddanie żywej owcy do stada Lewitów',
      'Obmycie owcy oliwą bez użycia ołtarza',
    ],
    c: 0,
    note: 'Kpł 3:7–8 opisuje dokładnie te same kroki przyjęcia, położenia ręki i pokropienia ołtarza krwią.',
  },
  {
    q: '7. Jaki dodatkowy element z owcy — nieobecny przy bydle i kozie — należało odciąć i spalić dla PANA według Kpł 3:9?',
    a: [
      'Przednią prawą nogę',
      'Cały ogon, który odetnie przy samej kości ogonowej',
      'Całą wełnę z grzbietu zwierzęcia',
      'Oba rogi baranka',
    ],
    c: 1,
    note: 'Kpł 3:9: „...jej tłuszcz, cały ogon, który odetnie przy samej kości ogonowej, tłuszcz okrywający wnętrzności oraz cały tłuszcz na wnętrznościach;”',
  },
  {
    q: '8. Jakie części obok tłustego ogona oddzielano i spalano przy ofierze pojednawczej z owcy (Kpł 3:10)?',
    a: [
      'Obie nerki z tłuszczem na nich i na lędźwiach oraz płat tłuszczu na wątrobie',
      'Same uszy i racice przednie',
      'Mięśnie grzbietu bez tłuszczu',
      'Wyłącznie skórę i pierś zwierzęcia',
    ],
    c: 0,
    note: 'Kpł 3:10 powtarza oddzielenie obu nerek z tłuszczem na nich i na lędźwiach oraz płata tłuszczu na wątrobie.',
  },
  {
    q: '9. Jakim szczególnym wyrażeniem określono spaloną część owcy w Kpł 3:11?',
    a: [
      '„To jest ofiara pokutna za grzech narodu”',
      '„To jest pokarm ofiary ogniowej dla PANA”',
      '„To jest podarek podróżny dla wędrowców”',
      '„To jest pieczęć wygnania poza obóz”',
    ],
    c: 1,
    note: 'Kpł 3:11: „I kapłan spali to na ołtarzu. To jest pokarm ofiary ogniowej dla PANA.”',
  },
  {
    q: '10. Jakie trzecie zwierzę lądowe opisano jako dar na ofiarę pojednawczą w Kpł 3:12?',
    a: [
      'Młodego wielbłąda',
      'Kozę',
      'Gazelę pustynną',
      'Jelenia z gór Synaju',
    ],
    c: 1,
    note: 'Kpł 3:12: „Jeśli zaś jego ofiara będzie kozą, niech złoży ją przed PANEM.”',
  },
  {
    q: '11. Kto zabijał kozę, a kto kropił ołtarz jej krwią według Kpł 3:13?',
    a: [
      'Kapłan przy ołtarzu kadzenia, a krwią kropiono wyłącznie zasłonę',
      'Ofiarujący zabijał ją po położeniu ręki na jej głowie przed Namiotem Zgromadzenia, a synowie Aarona kropili jej krwią ołtarz dokoła',
      'Starszyzna obozu w bramie zachodniej',
      'Wyłącznie arcykapłan raz w roku w dniu odkupienia',
    ],
    c: 1,
    note: 'Kpł 3:13: „Położy rękę na jej głowie i zabije ją przed Namiotem Zgromadzenia. I synowie Aarona pokropią jej krwią ołtarz dokoła.”',
  },
  {
    q: '12. Które części kozy trafiały na ogień ołtarza według Kpł 3:14–15?',
    a: [
      'Tylko kości udowe i kopyta',
      'Tłuszcz okrywający wnętrzności, cały tłuszcz na wnętrznościach, obie nerki z tłuszczem na nich i na lędźwiach oraz płat tłuszczu na wątrobie',
      'Wyłącznie skóra kozia do pokrycia namiotu',
      'Mięso ugotowane w rondlu z ziołami',
    ],
    c: 1,
    note: 'Kpł 3:14–15 wymienia identyczny zestaw najcenniejszych części wewnętrznych i tłuszczu dla PANA.',
  },
  {
    q: '13. Jakie fundamentalne zdanie o własności Boga zamyka opis spalenia na ołtarzu w Kpł 3:16?',
    a: [
      '„Wszelkie srebro ziemi należy do świątyni”',
      '„To jest pokarm ofiary ogniowej na miłą woń. Wszelki bowiem tłuszcz należy do PANA.”',
      '„Kto składa ofiarę, ma pościć przez siedem dni”',
      '„Każda ofiara pojednawcza jest spalana w całości na popiół”',
    ],
    c: 1,
    note: 'Kpł 3:16: „I kapłan spali to na ołtarzu. To jest pokarm ofiary ogniowej na miłą woń. Wszelki bowiem tłuszcz należy do PANA.”',
  },
  {
    q: '14. Co Kpł 3:17 nazywa „wieczną ustawą dla waszych pokoleń, we wszystkich waszych mieszkaniach”?',
    a: [
      'Nakaz budowania ołtarzy na wszystkich wzgórzach',
      '„Nie będziecie jeść żadnego tłuszczu ani żadnej krwi.”',
      'Nakaz składania wyłącznie bydła w każdym miesiącu',
      'Zakaz spożywania chleba przaśnego w domach',
    ],
    c: 1,
    note: 'Kpł 3:17: „To jest wieczna ustawa dla waszych pokoleń, we wszystkich waszych mieszkaniach: Nie będziecie jeść żadnego tłuszczu ani żadnej krwi.”',
  },
  {
    q: '15. Jakie znaczenie ma hebrajska nazwa ofiary pojednawczej (*szelamim*) w porównaniu z całopaleniem (*olah*)?',
    a: [
      'Wskazuje na pokój (*szalom*) i wspólnotę stołu z Bogiem oraz ludźmi po złożeniu tłuszczu na ołtarzu',
      'Oznacza karę wygnania z obozu Izraela',
      'Była to wyłącznie ofiara roślinna bez użycia krwi',
      'Nie wymagała żadnego udziału kapłanów synów Aarona',
    ],
    c: 0,
    note: 'Rdzeń „szalom” wyraża pełnię pokoju i przyjaźni z Bogiem; po spaleniu Bożej części na ołtarzu resztę spożywano radośnie przed PANEM (Kpł 7:15).',
  },
  {
    q: '16. Dlaczego w Kpł 3:5 tłuszcz ofiary pojednawczej palono „razem z ofiarą całopalną”?',
    a: [
      'Bo nie wolno było rozpalać drugiego ognia obok ołtarza',
      'Bo wszelka radość pokoju i wspólnoty z Bogiem opiera się bezpośrednio na fundamencie przebłagania i oddania całopalenia',
      'Ponieważ ofiara pojednawcza nie miała żadnej wartości bez kozy',
      'Żeby skrócić czas pracy kapłanów w poranek szabatu',
    ],
    c: 1,
    note: 'Ofiara pokoju opiera się na już złożonym całopaleniu (Kpł 3:5), tak jak nasz pokój z Bogiem wyrasta z krzyża Chrystusa (Kol 1:20).',
  },
  {
    q: '17. Jakim tytułem apostoł Paweł określa Jezusa Chrystusa w Liście do Efezjan 2:14 w odniesieniu do ofiary pokoju?',
    a: [
      '„On bowiem jest nowym zakonodawcą z Synaju”',
      '„On bowiem jest naszym pokojem”',
      '„On bowiem jest cieniem świątyni kamiennej”',
      '„On bowiem przyniósł same prawa obrzędowe”',
    ],
    c: 1,
    note: 'Ef 2:14: „On bowiem jest naszym pokojem, on, który oboje uczynił jednym i zburzył stojący pośrodku mur wrogości;”',
  },
  {
    q: '18. W jaki sposób według Kol 1:20 Bóg wprowadził trwały pokój między sobą a stworzeniem?',
    a: [
      'Przez mądre prawa społeczne nadane w Atenach',
      'Przez krew krzyża Jezusa Chrystusa',
      'Przez coroczne pielgrzymki na górę Horeb',
      'Przez całkowite zniesienie wspólnoty przy stole',
    ],
    c: 1,
    note: 'Kol 1:20: „I żeby przez niego pojednać wszystko ze sobą, wprowadziwszy pokój przez krew jego krzyża...”',
  },
  {
    q: '19. Co zgodnie z Rz 5:1 otrzymujemy natychmiast, gdy zostajemy usprawiedliwieni z wiary w Jezusa Chrystusa?',
    a: [
      'Jedynie tymczasowe odroczenie sądu na rok',
      '„Mamy pokój z Bogiem przez naszego Pana Jezusa Chrystusa;”',
      'Prawo do zatrzymywania najlepszych darów dla siebie',
      'Obowiązek składania krwawych ofiar w każdym tygodniu',
    ],
    c: 1,
    note: 'Rz 5:1: „Będąc więc usprawiedliwieni z wiary, mamy pokój z Bogiem przez naszego Pana Jezusa Chrystusa;”',
  },
  {
    q: '20. Jaką najważniejszą duchową prawdę praktyczną wnosi Kpł 3:1–17 w nasze sobotnie życie z Bogiem?',
    a: [
      'Wystarczy zachować dystans przed bramą przybytku i nigdy nie siadać przed PANEM',
      'Prawdziwy pokój z Bogiem i ludźmi wypływa z oczyszczającej krwi ofiary, oddania Bogu tego, co w nas najlepsze, oraz radosnej wspólnoty przy Jego stole',
      'Można budować pokój bez przebaczenia i bez krwi krzyża',
      'Bóg przyjmuje wyłącznie resztki, pozostawiając tłuszcz dla człowieka',
    ],
    c: 1,
    note: 'Kpł 3:1–17 uczy fundamentu krwi (w. 2, 8, 13), oddania PANU wszystkiego, co najlepsze (w. 16), oraz świętej uczty pokoju przed Bogiem.',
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
Dziś jest Dzień ${DAY_NUM}: ${BOOK}, ${READING}. Zanim przejdziesz do komentarza, przeczytaj powoli siedemnaście wersetów rozdziału w przekładzie UBG i zwróć uwagę na rolę krwi, spalenie najlepszego tłuszczu wyłącznie dla PANA oraz końcową wieczną ustawę w wersecie siedemnastym.

TEKST PISMA ŚWIĘTEGO (${READING} — UBG-2025)
${lev03.verses.map((v) => `${v.number}. ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (${READING})
• H8002 — שְׁלָמִים (szelamim): ofiara pojednawcza, dar pokoju, spełnienia i przyjaźni przymierza (Kpł 3:1, 3, 6, 9)
• H7965 — שָׁלוֹם (szalom): pełnia pokoju, całość, pojednanie i błogosławiona zgoda z Bogiem (por. Sdz 6:24)
• H8549 — תָּמִים (tamim): bez skazy, nienaganny, całkowity w jakości przed PANEM (Kpł 3:1, 6)
• H5564 — סָמַךְ (samakh): oprzeć mocno dłoń na głowie ofiary w akcie osobistego utożsamienia (Kpł 3:2, 8, 13)
• H1818 — דָּם (dam): krew życia kropiona dokoła ołtarza jako podstawa pojednania (Kpł 3:2, 8, 13, 17)
• H2459 — חֵלֶב (chelev): tłuszcz — najbogatsza, najszlachetniejsza część należąca wyłącznie do Boga (Kpł 3:3–4, 9–10, 14–17)
• H3629 — כְּלָיוֹת (kelajot): nerki — w biblijnej antropologii siedziba głębokich myśli i sumienia (Kpł 3:4, 10, 15; Ps 16:7)
• H7381 — רֵיחַ נִיחֹחַ (reiach nichoach): miła, kojąca woń wznosząca się z ołtarza dla PANA (Kpł 3:5, 16)
• H3899 — לֶחֶם (lechem): „pokarm” (dosł. chleb) ofiary ogniowej przyjmowany przez PANA w uczcie przymierza (Kpł 3:11, 16)
• H2708 — חֻקַּת עוֹלָם (chukkat olam): wieczna ustawa dla wszystkich pokoleń o świętości krwi i tłuszczu (Kpł 3:17)

ANALIZA EGZEGETYCZNA: 5 CZĘŚCI — 45 PUNKTÓW STUDIUM (KPŁ 3:1–17)

CZĘŚĆ I — OFIARA POKOJU ZE STADA BYDŁA ORAZ FUNDAMENT KRWI NA CAŁOPALENIU (KPŁ 3:1–5)
1. Kpł 3:1: „ofiara pojednawcza” (*zevach szelamim*, H2077 + H8002) — w Kpł 1 wszystko płonęło dla Boga, w Kpł 3 część spala się dla PANA, a człowiek zasiada z rodziną do uczty radości (Kpł 7:15)!
2. Kpł 3:1: „czy to samca, czy samicę” — w odróżnieniu od całopalenia (wyłącznie samiec), tutaj Bóg rozszerza dopuszczalność także na samicę, czyniąc wspólnotę jeszcze bliższą.
3. Kpł 3:1: „niech złoży ją bez skazy przed PANEM” — pojednanie i pokój nigdy nie mogą opierać się na wybrakowanym darze; świętość Boga nie obniża wymagań czystości (*tamim*).
4. Kpł 3:2: „I położy rękę na głowie swojej ofiary” — ten sam gest wsparcia dłoni (*samakh*) łączy człowieka z niewinną ofiarą zanim popłynie jej krew.
5. Kpł 3:2: „pokropią krwią z wierzchu dokoła ołtarz” — zanim człowiek zje posiłek pojednania, ołtarz zostaje naznaczony krwią; przyjaźń z Bogiem zawsze wyrasta z przebłagania!
6. Kpł 3:3: Oddzielenie całego tłuszczu pokrywającego wnętrzności (*chelev*) — Bogu oddajemy bogactwo życia i skryte centrum istnienia, nie powierzchowne pozory.
7. Kpł 3:4: „Obie nerki... na lędźwiach, i płat tłuszczu na wątrobie” — „nerki” w Biblii to symbol najskrytszych pragnień i sumienia (Ps 26:2; Jr 17:10), oddanych Bogu przed ucztą.
8. Kpł 3:5: „spalą to na ołtarzu razem z ofiarą całopalną, która jest na drwach” — poranne całopalenie już płonęło jako fundament, na którym rozbłyskuje pokój!
9. Kpł 3:5: „ofiara ogniowa na miłą woń dla PANA” — pojednany grzesznik przynosi Ojcu nie lęk, lecz radość wspólnego zachwytu (So 3:17).

CZĘŚĆ II — OFIARA POKOJU Z TRZODY OWIEC: PIĘKNO OGONA PRZY KOŚCI OGONOWEJ (KPŁ 3:6–11)
10. Kpł 3:6: Jeśli rodzina była mniej zamożna lub wybierała trzodę, Bóg przyjmował z równą radością owcę albo kozę bez skazy — wartość pokoju jest ta sama!
11. Kpł 3:7: „Jeśli składa owcę... niech złoży ją przed PANEM” — przywołanie obrazu potulnego baranka bez oporu wskazuje wprost na cichego Zbawiciela (Iz 53:7).
12. Kpł 3:8: Ponowne powtórzenie położenia ręki oraz pokropienia krwią chroni Izraela przed traktowaniem wspólnoty z Bogiem lekkomyślnie lub bez pośrednictwa krwi.
13. Kpł 3:9: „cały ogon, który odetnie przy samej kości ogonowej” — u syryjsko-palestyńskiej owcy szerokoogoniastej właśnie ogon był najcenniejszym, najsmaczniejszym źródłem tłuszczu!
14. Kpł 3:9–10: Skrupulatne wyliczenie każdej części tłustej uczy uczciwości: człowiek nie chowa po cichu najlepszych kąsków stołu dla siebie z pominięciem PANA.
15. Kpł 3:11: „To jest pokarm ofiary ogniowej dla PANA” (*lechem iszzeh*) — antropomorficzny język „pokarmu” podkreśla osobistą więź, jak przy wspólnym stole przyjaciół przymierza (por. Wj 24:11).
16. Kpł 3:11: Psalm 50:12–13 wyjaśnia tę metaforę: Bóg nie jest głodny mięsa — pragnie serca pełnego dziękczynienia i dotrzymanych ślubów (Ps 50:14)!
17. Kpł 3:6–11: Zarówno mała owca, jak wielki cielec dają ten sam przywilej stołu przed PANEM (Kpł 7:15–16).
18. Kpł 3:11: To, co w człowieku najsłodsze i najbogatsze, dojrzewa dopiero wtedy, gdy najpierw wzniesie się w ogniu oddania Bogu!

CZĘŚĆ III — OFIARA POKOJU Z KOZY I POWSZECHNOŚĆ DOSTĘPU DO POJEDNANIA (KPŁ 3:12–16)
19. Kpł 3:12: „Jeśli zaś jego ofiara będzie kozą, niech złoży ją przed PANEM” — trzecia możliwość otwiera stół pojednania każdej rodzinie pasterskiej w obozie.
20. Kpł 3:13: Identyczny nakaz nałożenia ręki, zabicia przed Namiotem i pokropienia ołtarza krwią potwierdza, że droga zbawienia nigdy się nie zmienia mimo różnic zewnętrznych.
21. Kpł 3:14–15: Trzecie dokładne powtórzenie spalenia tłuszczu wnętrzności, obu nerek i płata wątroby podkreśla wagę oddania centrum emocji i woli Bogu.
22. Kpł 3:16: „I kapłan spali to na ołtarzu. To jest pokarm ofiary ogniowej na miłą woń.” — miła woń pojednania łączy wszystkie trzy działy rozdziału.
23. Kpł 3:16: „Wszelki bowiem tłuszcz należy do PANA” — jedno krótkie zdanie uświęca szafarstwo całego życia: Bogu oddaję pierwociny i pełnię najlepszych chwil, nie ostatki!
24. Kpł 3:1–16: Zwróć uwagę na strukturę rozdziału: trzykrotnie powtórzone wezwanie bez skazy i trzykrotny akcent na krew i tłuszcz dla PANA tworzy nierozerwalną symetrię świętości.
25. Kpł 3:1–16: Kogo łączył posiłek ofiary pojednawczej (według uzupełnienia w Kpł 7)? Boga (część na ołtarzu), kapłana (pierś i łopatka) oraz ofiarującego wraz z rodziną, sługami i lewitą (Pwt 12:18)!
26. Kpł 3:16: Pokój nie polega jedynie na braku wojny — biblijne *szalom* to aktywna radość wspólnego stołu w obecności Stwórcy!

CZĘŚĆ IV — WIECZNA USTAWA O KRWI I TŁUSZCZU ORAZ ŚWIĘTOŚĆ ŻYCIA (KPŁ 3:17)
27. Kpł 3:17: „To jest wieczna ustawa dla waszych pokoleń” — prawo nie ogranicza się do samego obozu pustynnego, lecz wyznacza trwałą zasadę czci w każdym pokoleniu.
28. Kpł 3:17: „we wszystkich waszych mieszkaniach” — stół domowy i codzienna kuchnia noszą pamięć o ołtarzu w Przybytku; wiara kształtuje także prywatne domy!
29. Kpł 3:17: „Nie będziecie jeść żadnego tłuszczu” — chodziło o tłuszcz ofiarny (*chelev*) z bydła, owiec i kóz przeznaczonych na ołtarz (por. Kpł 7:23–25), oddany PANU jako znak czci.
30. Kpł 3:17: „ani żadnej krwi” — zakaz powtórzony od czasów Noego (Rdz 9:4), rozwinięty w Kpł 17:11 („dusza ciała jest we krwi”) i przypomniany Kościołowi pogan w Dz 15:20, 29!
31. Kpł 3:17: Krew reprezentuje życie dane przez Boga i cenę odkupienia — człowiek nigdy nie jest właścicielem cudzego ani nawet własnego życia, lecz szafarzem przed Stwórcą (1 Kor 6:19–20).
32. Kpł 3:17: Zarówno cześć dla najlepszego bogactwa (tłuszcz), jak dla świętości życia (krew) strzegły Izraela przed pogańskimi biesiadami ofiarnymi i okrucieństwem.
33. Kpł 3:17: W sobotni dzień odpoczynku pamięć o prawach Stwórcy przypomina nam, że czas, zdrowie i dom należą w pierwszej kolejności do Niego.
34. Kpł 3:1–17: Trzy rozdziały otwarcia Księgi Kapłańskiej układają się w duchową podróż: oddanie życia (Kpł 1) → chleb codziennej wierności (Kpł 2) → radosna uczta pokoju (Kpł 3)!
35. Kpł 3:1–17: Nie da się uczciwie świętować Kpł 3 (pokoju) z pominięciem Kpł 1 (krzyża i przebłagania)!

CZĘŚĆ V — JEZUS CHRYSTUS NASZYM POKOJEM I STÓŁ NOWEGO PRZYMIERZA (ST → NT)
36. Ef 2:14–17: „On bowiem jest naszym pokojem” — Jezus Chrystus w swoim ciele zburzył mur wrogości między Bogiem a człowiekiem oraz między Żydem a poganinem!
37. Kol 1:20: Bóg postanowił „wprowadziwszy pokój przez krew jego krzyża” pojednać wszystko ze sobą — tak dokładnie spełniło się kropienie krwią w Kpł 3:2, 8, 13!
38. Rz 5:1–2: „Będąc więc usprawiedliwieni z wiary, mamy pokój z Bogiem przez naszego Pana Jezusa Chrystusa” — pokój z Kpł 3 jest pierwszym owocem usprawiedliwienia!
39. Flp 4:7: „A pokój Boży, który przewyższa wszelki rozum, będzie strzegł waszych serc i myśli w Chrystusie Jezusie” — hebrajskie *szalom* przenika wnętrze wierzących.
40. 1 Kor 10:16–18; Łk 22:19–20: Wieczerza Pańska jest nową ucztą pokoju przy stole Chrystusa („kielich... to nowe przymierze we krwi mojej”).
41. Ap 3:20: „Oto stoję u drzwi i kołaczę... wejdę do niego i będę z nim wieczerzał, a on ze mną” — zmartwychwstały Jezus osobiście zaprasza nas na ucztę pojednania!
42. Mt 5:9; Hbr 12:14: Kto sam doznał pokoju z Bogiem w Chrystusie, ten staje się pokój czyniącym w rodzinie, zborze i świecie!
43. Mt 5:23–24: Zanim złożysz dar na ołtarzu, idź i najpierw pojednaj się ze swoim bratem — oto żywe zastosowanie Kpł 3 w ustach Jezusa!
44. Rz 14:17: „Albowiem królestwo Boże to nie pokarm i napój, lecz sprawiedliwość, pokój i radość w Duchu Świętym.”
45. J 14:27: „Pokój zostawiam wam, mój pokój daję wam... Niech się nie trwoży wasze serce ani się nie lęka!”

JEZUS W CENTRUM (6 WGLĄDÓW CHRYSTOCENTRYCZNYCH)
1. Jezus Chrystus — Nasz Pokój (*Szelamim*, Kpł 3:1; Ef 2:14): On sam jest pełnią pojednania i zburzył mur dzielący grzesznika od świętego Boga.
2. Jezus Chrystus — Krew Krzyża Gładząca Wrogość (Kpł 3:2, 8, 13; Kol 1:20): Tak jak krew na ołtarzu poprzedzała ucztę, tak Jego krew otworzyła nam pokój z Ojcem.
3. Jezus Chrystus — Najlepsze Bogactwo Oddane Ojcu (Kpł 3:5, 16; Flp 2:8): Pan nie zatrzymał niczego dla siebie — spalił całe bogactwo miłości i posłuszeństwa na ołtarzu Golgoty.
4. Jezus Chrystus — Stojący przy Drzwiach ku Wspólnej Uczcie (Kpł 3:11; Ap 3:20): Po zakończonym dziele zaprasza nas, aby wieczerzać razem z nami w komunii Ducha.
5. Jezus Chrystus — Zburzenie Murów Między Braćmi (Kpł 3:1–17; Ef 2:15–16): Przy Jego stole pokoju bogaty z cielcem i uboższy z kozą stają się jedną rodziną Ojca.
6. Jezus Chrystus — Ten, Który Chroni Świętość Życia (Kpł 3:17; J 10:10): Oddał Swoją krew, aby dać nam życie wieczne i nauczyć szacunku wobec życia każdego bliźniego.

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 3:1 → Ef 2:14–18 (Ofiara pokoju a Chrystus): Dlaczego Jezus został nazwany wprost naszym pokojem?
• Kpł 3:2, 8, 13 → Kol 1:20; Rz 5:1 (Krew poprzedza ucztę): Dlaczego prawdziwe pojednanie z Bogiem wymaga najpierw przelania krwi na ołtarzu?
• Kpł 3:5 → Kpł 1:9; Hbr 10:12 (Tłuszcz na całopaleniu): Jak ofiara pokoju spoczywa zawsze na fundamencie całkowitej ofiary krzyża?
• Kpł 3:3–4, 14–15 → Ps 26:2; Prz 23:26 (Nerki i wnętrzności dla PANA): Co w naszym życiu odpowiada „tłuszczowi i nerkom” oddawanym wyłącznie Bogu?
• Kpł 3:9 → Iz 53:7 (Owca i baranek bez skazy): Dlaczego Jezus milczał jak baranek prowadzony na rzeź, niosąc nam pokój?
• Kpł 3:11, 16 → Ps 50:12–15; 1 Kor 10:16–18 (Pokarm przymierza): Co oznacza biblijny język wspólnego stołu z Bogiem?
• Kpł 3:16 → Prz 3:9–10; Ml 1:8 („Wszelki tłuszcz należy do PANA”): Czy oddajemy Bogu to, co w naszym tygodniu najlepsze, czy jedynie resztki sił?
• Kpł 3:17 → Rdz 9:4; Kpł 17:11; Dz 15:20, 29 (Świętość krwi): Dlaczego zakaz jedzenia krwi przewija się od Przymierza z Noem aż po Sobór Jerozolimski?
• Kpł 3:1–17 → Kpł 7:15–21, 28–34 (Uczta dziękczynna przed PANEM): Kto zasiadał do wspólnego posiłku z ofiary pojednawczej?
• Kpł 3:1–17 → Mt 5:23–24 (Dar i pojednanie z bratem): Dlaczego Pan Jezus uzależnił złożenie daru przed ołtarzem od zgody z bliźnim?
• Kpł 3:1–17 → Ap 3:20; Ap 19:9 (Uczta weselna Baranka): Ku jakiej wiecznej wieczerzy z Bogiem prowadzi nas cała ofiara pojednawcza?
• Kpł 3:1–17 → J 14:27; Flp 4:7 (Pokój przewyższający rozum): Jak żyć sobotnim pokojem Chrystusa pośród codziennych zawirowań świata?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Chrystus jest moim pokojem: nie muszę własnym strachem zarabiać na przychylność Ojca (Ef 2:14; Rz 5:1).
• 2. Pokój z Bogiem rodzi radość przy stole, a nie ponurą religijność — zbawienie prowadzi do wspólnoty z PANEM (Kpł 3:11).
• 3. Wszelki „tłuszcz” — moje najlepsze myśli, poranne siły i pierwociny czasu — należy w pierwszej kolejności do PANA (Kpł 3:16).
• 4. Prawdziwe pojednanie wymaga uczciwości przed Bogiem (ręka na ofierze i krew na ołtarzu), nigdy zamiatania grzechu pod dywan (Kpł 3:2).
• 5. Każdy człowiek przed stołem Chrystusa jest tak samo cenny — od właściciela dużego stada po rodzinę z jedną kozą (Kpł 3:1, 6, 12).
• 6. Życie każdego człowieka jest święte, bo krew należy wyłącznie do Stwórcy (Kpł 3:17; Kpł 17:11).
• 7. Nie mogę świętować pokoju z Bogiem na ustach, jeśli pielęgnuję złość przeciwko bratu w sercu (Mt 5:23–24).
• 8. Sobota to dzień Bożego pokoju i wdzięcznej obecności przy stole z rodziną oraz ze Zbawicielem!

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Czy wierzysz dzisiaj w głębi serca, że dzięki krwi Jezusa Chrystusa naprawdę „masz pokój z Bogiem” (Rz 5:1), czy nadal żyjesz w ukrytym lęku przed Nim?
2. Co w Twoim obecnym tygodniu stanowiło „najlepszy tłuszcz” (pierwszy czas, uwaga, świeża energia) — komu tak naprawdę to oddałeś (Kpł 3:16)?
3. Czy Twoje serce („nerki i wnętrzności”) jest oczyszczone i spokojne przed PANEM, gdy zbliżasz się do modlitwy w tę sobotę (Kpł 3:4)?
4. Czy w Twoich relacjach rodzinnych albo we wspólnocie wiary jest osoba, wobec której trzeba dzisiaj zrobić krok z Mt 5:24 — wyciągnąć rękę ku pojednaniu?
5. Jak dzisiaj przy sobotnim stole rodzinnym możesz wnieść atmosferę prawdziwego *szalom* — wdzięczności, wyciszenia i budującej rozmowy o Bogu?
6. Co uczy Cię fakt, że w Kpł 3:5 tłuszcz pokoju spala się bezpośrednio *na* ogniu całopalenia?
7. Czy szanujesz Bożą własność swojego życia, ciała i zdrowia tak, jak uczy wieczna ustawa z Kpł 3:17 i 1 Kor 6:19?
8. Co w tym trzecim rozdziale Księgi Kapłańskiej przynosi dzisiaj Twojej duszy najwięcej pokoju?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 3:1–17)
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
Trzeci rozdział Księgi Kapłańskiej otwiera przed nami najjaśniejszą perspektywę kultu w Przybytku: pojednany grzesznik nie zatrzymuje się w przerażeniu u bramy, ale po pokropieniu ołtarza krwią i spaleniu najbogatszej części dla samego PANA zostaje zaproszony do stołu radości i pokoju! Jezus Chrystus stał się raz na zawsze naszym Pokojem (*szelamim*), wprowadzając zgodę przez krew Swojego krzyża.

Podejmij dziś osobistą decyzję w ten sobotni dzień: przyjmij w pełni pokój z Bogiem w Jezusie Chrystusie, oddaj PANU najlepsze bogactwo serca i uczyń swój dom stołem pojednania!

MOJA DECYZJA:
„Panie Jezu Chryste! Dziękuję Ci, że przez krew Twojego krzyża stałeś się moim trwałym pokojem z Ojcem Niebieskim! Przychodzę dziś do Twojego stołu nie przez własne zasługi, lecz oparty wyłącznie na Twojej ofierze bez skazy. Oddaję Ci to, co we mnie najlepsze — moje myśli, serce, czas i sobotni odpoczynek — i chcę nieść Twój pokój każdemu w moim domu i wokół!”

MODLITWA NA 12 GRUDNIA 2026 R.
Wszechmogący i wierny Ojcze w niebie! Dziękujemy Ci za dzisiejsze Słowo z trzeciego rozdziału Księgi Kapłańskiej o ofierze pojednawczej i pokoju, który płynie z Twojego serca ku ludziom. Dziękujemy Ci, że otwierasz przed nami stół wspólnoty oraz że przez krew Jezusa Chrystusa nikt, kto przychodzi z wiarą, nie zostaje odesłany od Namiotu Zgromadzenia.
Przepraszamy Cię, Panie, za chwile niepokoju, niewiary i lęku, gdy wątpiliśmy w Twoje przebaczenie, a także za zatrzymywanie najlepszych sił i czasu wyłącznie dla samych siebie zamiast oddawać je Tobie. Zmyj wszelką gorycz i urazę w naszych sercach i uzdolnij nas do prawdziwego przebaczania w naszych rodzinach.
Panie Jezu Chryste, nasz doskonały Pokoju i Pośredniku przed tronem łaski, wypełnij dzisiejszą sobotę Swoją obecnością, pobłogosław wspólne chwile przy stole z najbliższymi i zachowaj nasze dusze w pokoju przewyższającym wszelki rozum. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj cały rozdział Kpł 3:1–17 w przekładzie UBG i zapamiętaj werset Kpł 3:16 o ofierze ogniowej na miłą woń i własności PANA.
[ ] 2. Przeczytaj fragmenty Ef 2:13–18, Kol 1:19–22 oraz Rz 5:1–2, łącząc starotestamentową ofiarę pokoju z dziełem krzyża Jezusa Chrystusa.
[ ] 3. Oddaj PANU dzisiaj w szczerej modlitwie „najlepszy tłuszcz” tej soboty — pełną uwagę podczas nabożeństwa, modlitwy i lektury Słowa (Kpł 3:16).
[ ] 4. Uczyń świadomy krok pokoju w relacji z kimś bliskim: przeproś, przebacz dawną urazę lub napisz serdeczne słowo pojednania przed końcem dnia (Mt 5:23–24).
[ ] 5. Zadbaj o atmosferę *szalom* przy wspólnym posiłku rodzinnym — podziękuj głośno Bogu za chleb powszedni, zdrowie i bliskich (Kpł 3:11).
[ ] 6. Okaż wdzięczność za świętość daru życia (Kpł 3:17) poprzez troskę o odpoczynek duszy i ciała oraz życzliwość wobec kogoś potrzebującego wsparcia.
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 3 i oznacz Dzień 73 jako ukończony w Akademii Biblijnej.

JUTRO — 13 GRUDNIA 2026 R.
DZIEŃ 74 — OFIARA ZA GRZECH NIEŚWIADOMY: KREW PRZEBŁAGANIA NA ROGACH OŁTARZA (KPŁ 4:1–35)
Jutro w czwartym rozdziale Księgi Kapłańskiej zobaczymy, jak Bóg przywraca czystość kapłanowi, wspólnocie, przywódcy i zwykłemu człowiekowi po grzechu popełnionym z nieświadomości (Kpł 4:1–35)!
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 73 (12 sekcji)...');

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

const queueImgPathPre = path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME);
if (!fs.existsSync(queueImgPathPre)) {
  throw new Error(`Brak obrazu dziennego Dnia 73 w kolejce: ${queueImgPathPre}`);
}

console.log('🌐 Generuję plik HTML lekcji Dnia 73 (kolejka-publikacji -> publikuj-dzien.mjs)...');
const template72Path = path.join(REPO, 'akademia/kurscodzienny/dzien-72.html');
let html = fs.readFileSync(template72Path, 'utf8');

// 5.1 Meta, tytuły i social share
html = html.replace(
  /<title>Dzień 72: [^<]+<\/title>/,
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
html = html.replace(/kc_day_72_ofiara_pokarmowa_sol_przymierza\.jpg(\?v=\d+)?/g, `${IMG_FILENAME}?v=20261212`);
html = html.replace(/kurscodzienny%2Fdzien-72/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(/share=dzien-72/g, `share=dzien-${DAY_NUM}`);
html = html.replace(/Dzie%C5%84%2072%3A/g, `Dzie%C5%84%20${DAY_NUM}%3A`);

// 5.2 Nawigacja i okruszki
html = html.replace(
  /<span class="text-amber-400 font-semibold">Dzień 72<\/span>/,
  `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`
);

const nav72Regex =
  /<a href="\/akademia\/kurscodzienny\/dzien-71"[\s\S]*?<\/span>\s*<\/span>\s*<\/div>/;
const nav73Block = `<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień ${PREV_DAY}</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień ${NEXT_DAY} (Niedziela) →</span>
        </span>
      </div>`;
if (!nav72Regex.test(html)) {
  throw new Error('Nie znaleziono bloku nawigacji Dnia 72 w szablonie');
}
html = html.replace(nav72Regex, nav73Block);

// 5.3 Hero i grafika
html = html.replace(/<span>Dzień 72 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/11 GRUDNIA 2026 • PIĄTEK/g, DATE_SHORT_UPPER);
html = html.replace(
  /<h1 class="[^"]+">[\s\S]*?<\/h1>/,
  `<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`
);
html = html.replace(
  /<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/,
  `<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`
);
html = html.replace(/alt="Dzień 72:[^"]*"/, `alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`);
html = html.replace(
  /<span>Ilustracja biblijna Christian Culture Academy \(2026\) —[^<]*<\/span>/,
  `<span>${IMG_CAPTION}</span>`
);
html = html.replace(/Czytanie: Kpł 2:1–16/g, `Czytanie: ${READING}`);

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
html = html.replace(/<!-- LESSON BODY CONTENT[^>]*-->/, `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 12.12.2026) -->`);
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
            Dziś jest <strong class="text-white">Dzień 73</strong>: trzeci rozdział Księgi Kapłańskiej, <strong class="text-brand-gold">${READING}</strong>. Po całopaleniu (Kpł 1) oraz darze chleba (Kpł 2) PAN otwiera przed Izraelem radosną ofiarę pojednawczą pokoju (*szelamim*), w której po złożeniu krwi i najlepszego tłuszczu człowiek zasiada przed Bogiem do wspólnej uczty!
          </p>
          <p>
            Zanim przejdziesz do komentarza, przeczytaj powoli siedemnaście wersetów w przekładzie UBG. Zwróć uwagę na trzy rodzaje zwierząt bez skazy (bydło, owce, kozy), spalenie tłuszczu na ogniu całopalenia oraz wieczną ustawę w wersecie siedemnastym.
          </p>
          <a href="/mojabiblia?book=LEV&chapter=3" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`
);

// 5.6 Tekst Pisma Świętego
html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Kpł 2:1–16/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=LEV&chapter=2/g, `/mojabiblia?book=LEV&chapter=3`);
html = html.replace(/\/mojabiblia\?book=LEV&amp;chapter=2/g, `/mojabiblia?book=LEV&amp;chapter=3`);
html = html.replace(
  /<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/,
  `<div class="kc-prose-reading">\n        ${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n\n      <!-- KLUCZE JĘZYKOWE`
);

// 5.7 Klucze Językowe & Kody Stronga
const strongChips73 = `<span class="strong-chip"><span class="strong-id">H8002</span> <span class="strong-orig">שְׁלָמִים (szelamim)</span> — ofiara pojednawcza, dar pokoju i przyjaźni przymierza (Kpł 3:1–9)</span>
          <span class="strong-chip"><span class="strong-id">H7965</span> <span class="strong-orig">שָׁלוֹם (szalom)</span> — pełnia pokoju, całość i pojednanie z Bogiem</span>
          <span class="strong-chip"><span class="strong-id">H8549</span> <span class="strong-orig">תָּמִים (tamim)</span> — bez skazy, nienaganny przed obliczem PANA (Kpł 3:1, 6)</span>
          <span class="strong-chip"><span class="strong-id">H5564</span> <span class="strong-orig">סָמַךְ (samakh)</span> — oprzeć rękę na głowie ofiary (Kpł 3:2, 8, 13)</span>
          <span class="strong-chip"><span class="strong-id">H1818</span> <span class="strong-orig">דָּם (dam)</span> — krew pokropiona dokoła ołtarza ku pokojowi (Kpł 3:2, 8, 13, 17)</span>
          <span class="strong-chip"><span class="strong-id">H2459</span> <span class="strong-orig">חֵלֶב (chelev)</span> — najlepszy tłuszcz należący wyłącznie do PANA (Kpł 3:3–17)</span>
          <span class="strong-chip"><span class="strong-id">H3629</span> <span class="strong-orig">כְּלָיוֹת (kelajot)</span> — nerki — biblijna siedziba wnętrza i sumienia (Kpł 3:4, 10, 15)</span>
          <span class="strong-chip"><span class="strong-id">H7381</span> <span class="strong-orig">רֵיחַ נִיחֹחַ (reiach nichoach)</span> — miła woń przed obliczem Boga (Kpł 3:5, 16)</span>
          <span class="strong-chip"><span class="strong-id">H3899</span> <span class="strong-orig">לֶחֶם (lechem)</span> — „pokarm” ofiary ogniowej przymierza dla PANA (Kpł 3:11, 16)</span>
          <span class="strong-chip"><span class="strong-id">H2708</span> <span class="strong-orig">חֻקַּת עוֹלָם (chukkat olam)</span> — wieczna ustawa o świętości krwi i tłuszczu (Kpł 3:17)</span>`;

html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Kpł 2:1–16\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(
  /Poniższe terminy hebrajskie tworzą osnowę teologiczną 2\. rozdziału Księgi Kapłańskiej[\s\S]*?<\/p>/,
  `Poniższe terminy hebrajskie tworzą osnowę teologiczną 3. rozdziału Księgi Kapłańskiej (ofiara pokoju szelamim, brak skazy, oparcie dłoni, krew, najlepszy tłuszcz, nerki, miła woń, pokarm przymierza i wieczna ustawa):</p>`
);
html = html.replace(
  /<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/,
  `<div class="flex flex-wrap gap-2">\n          ${strongChips73}\n        </div>\n      </section>\n\n      <!-- THEOLOGICAL EXEGESIS`
);

// 5.8 Egzegeza (5 części, 45 punktów)
html = html.replace(
  /Pięć części studium Kpł 2:1–16 \(45 punktów analitycznych\)/g,
  `Pięć części studium ${READING} (45 punktów analitycznych)`
);

const exegesis73 = `<!-- CZĘŚĆ I -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">I</span>
            OFIARA POKOJU ZE STADA BYDŁA ORAZ FUNDAMENT KRWI NA CAŁOPALENIU (KPŁ 3:1–5)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>1. Kpł 3:1:</strong> „ofiara pojednawcza” (<em>szelamim</em>, H8002) — jedyna z ofiar rzeźnych, z której ofiarujący wraz z rodziną zasiadał do wspólnego posiłku radości przed PANEM (Kpł 7:15).</p>
            <p><strong>2. Kpł 3:1:</strong> „czy to samca, czy samicę” — rozszerzenie na obie płcie jeszcze mocniej ukazuje otwartość wspólnoty przymierza.</p>
            <p><strong>3. Kpł 3:1:</strong> „niech złoży ją bez skazy przed PANEM” — prawdziwy pokój nigdy nie rodzi się z bylejakości; ofiara musi pozostać nieskazitelna (<em>tamim</em>).</p>
            <p><strong>4. Kpł 3:2:</strong> „I położy rękę na głowie swojej ofiary” — mocne oparcie dłoni łączy wierzącego z ofiarą zastępczą.</p>
            <p><strong>5. Kpł 3:2:</strong> „pokropią krwią z wierzchu dokoła ołtarz” — fundamentem pokoju i stołu jest zawsze wylana krew oczyszczenia.</p>
            <p><strong>6. Kpł 3:3:</strong> Oddzielenie tłuszczu okrywającego wnętrzności (<em>chelev</em>) — Bogu oddajemy bogactwo życia i skryte centrum serca.</p>
            <p><strong>7. Kpł 3:4:</strong> „Obie nerki... na lędźwiach, i płat tłuszczu na wątrobie” — nerki w Biblii symbolizują sumienie i najgłębsze pragnienia oddane Bogu.</p>
            <p><strong>8. Kpł 3:5:</strong> „spalą to na ołtarzu razem z ofiarą całopalną” — pokój wyrasta bezpośrednio na fundamencie płonącego całopalenia!</p>
            <p><strong>9. Kpł 3:5:</strong> „ofiara ogniowa na miłą woń dla PANA” — pojednanie budzi zachwyt i pokój także w sercu Boga (So 3:17).</p>
          </div>
        </div>

        <!-- CZĘŚĆ II -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
            OFIARA POKOJU Z TRZODY OWIEC: NAJCENNIEJSZE BOGACTWO DLA PANA (KPŁ 3:6–11)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>10. Kpł 3:6:</strong> Ofiara z trzody daje mniej zamożnym rodzinom dokładnie taki sam dostęp do wspólnoty stołu przed PANEM.</p>
            <p><strong>11. Kpł 3:7:</strong> „Jeśli składa owcę... niech złoży ją przed PANEM” — pokorna owca bez buntu zapowiada Baranka Bożego (Iz 53:7).</p>
            <p><strong>12. Kpł 3:8:</strong> Ponowny nakaz położenia ręki i pokropienia ołtarza krwią chroni Izraela przed spłycaniem kosztu pokoju.</p>
            <p><strong>13. Kpł 3:9:</strong> „cały ogon, który odetnie przy samej kości ogonowej” — u owcy szerokoogoniastej najcenniejsza część tłuszczowa należała wyłącznie Bogu.</p>
            <p><strong>14. Kpł 3:9–10:</strong> Dokładne oddzielenie organów tłustych uczy uczciwego szafarstwa bez ukrywania najlepszych cząstek dla siebie.</p>
            <p><strong>15. Kpł 3:11:</strong> „To jest pokarm ofiary ogniowej dla PANA” (<em>lechem iszzeh</em>) — obraz wspólnej biesiady przymierza przy ołtarzu (por. Wj 24:11).</p>
            <p><strong>16. Kpł 3:11:</strong> Psalm 50:12–14 wyjaśnia ten symbol: Bóg nie potrzebuje mięsa — pragnie dziękczynienia i wiernego serca.</p>
            <p><strong>17. Kpł 3:6–11:</strong> Równość łaski: skromna owca zapewnia tę samą komunię z Bogiem co dorodny byk z Kpł 3:1.</p>
            <p><strong>18. Kpł 3:11:</strong> Pierwsze i najlepsze zawsze wznosi się ku niebu, zanim człowiek usiądzie do własnego posiłku.</p>
          </div>
        </div>

        <!-- CZĘŚĆ III -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
            OFIARA Z KOZY I POWSZECHNOŚĆ STOŁU PRZED PANEM (KPŁ 3:12–16)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>19. Kpł 3:12:</strong> „Jeśli zaś jego ofiara będzie kozą” — trzecia kategoria potwierdza troskę Boga o każdą rodzinę obozu.</p>
            <p><strong>20. Kpł 3:13:</strong> Ten sam nakaz nałożenia ręki, zabicia przed Namiotem i pokropienia krwią ukazuje niezmienność Bożej drogi łaski.</p>
            <p><strong>21. Kpł 3:14–15:</strong> Trzecie powtórzenie oddania tłuszczu wnętrzności, nerek i wątroby podkreśla oddanie centrum motywacji Bogu.</p>
            <p><strong>22. Kpł 3:16:</strong> „To jest pokarm ofiary ogniowej na miłą woń.” — pojednany świat staje się miłą wonią dla Stwórcy.</p>
            <p><strong>23. Kpł 3:16:</strong> „Wszelki bowiem tłuszcz należy do PANA” — kluczowa deklaracja własności: to, co najlepsze w dniu i sercu, jest Boże!</p>
            <p><strong>24. Kpł 3:1–16:</strong> Trzy identyczne sekcje bez żadnych półśrodków tworzą nierozerwalną pieczęć pokoju z Bogiem.</p>
            <p><strong>25. Kpł 3:1–16:</strong> W uczcie ofiary pojednawczej (Kpł 7) uczestniczą razem Bóg, kapłan, rodzina i lewita — obraz jedności Kościoła!</p>
            <p><strong>26. Kpł 3:16:</strong> Pokój biblijny (*szalom*) nie jest pustką ciszy, lecz pełnią radości przed obliczem Stwórcy.</p>
          </div>
        </div>

        <!-- CZĘŚĆ IV -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
            WIECZNA USTAWA O KRWI I TŁUSZCZU WE WSZYSTKICH MIESZKANIACH (KPŁ 3:17)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>27. Kpł 3:17:</strong> „To jest wieczna ustawa dla waszych pokoleń” — świętość życia nie wygasa po wyjściu z pustyni.</p>
            <p><strong>28. Kpł 3:17:</strong> „we wszystkich waszych mieszkaniach” — stół rodzinny pamięta o ołtarzu Boga przez cały tydzień.</p>
            <p><strong>29. Kpł 3:17:</strong> Zakaz spożywania tłuszczu ofiarnego uczył rezygnacji z przywłaszczania sobie tego, co należało do PANA (Kpł 7:23–25).</p>
            <p><strong>30. Kpł 3:17:</strong> „ani żadnej krwi” — zakaz dany od czasów Noego (Rdz 9:4; Kpł 17:11) i potwierdzony Kościołowi w Dz 15:20, 29.</p>
            <p><strong>31. Kpł 3:17:</strong> Krew jest nośnikiem życia danego przez Boga oraz ceną odkupienia — nie jesteśmy panami życia, lecz szafarzami.</p>
            <p><strong>32. Kpł 3:17:</strong> Odrzucenie krwawych biesiad pogańskich strzegło ludu przed brutalnością i okultyzmem otoczenia.</p>
            <p><strong>33. Kpł 3:17:</strong> W szabat pamięć o tym, co Boże, odrywa nas od pogoni za zyskiem ku dziękczynieniu Stwórcy.</p>
            <p><strong>34. Kpł 3:1–17:</strong> Trzy otwierające rozdziały Kapłańskiej prowadzą od krzyża (Kpł 1) przez codzienną służbę (Kpł 2) do uczty pokoju (Kpł 3).</p>
            <p><strong>35. Kpł 3:1–17:</strong> Nie istnieje autentyczny pokój duszy bez pojednania przez krew Baranka!</p>
          </div>
        </div>

        <!-- CZĘŚĆ V -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
            JEZUS CHRYSTUS NASZYM POKOJEM I STÓŁ NOWEGO PRZYMIERZA (ST → NT)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>36. Ef 2:14–17:</strong> „On bowiem jest naszym pokojem” — Chrystus zburzył mur wrogości i zwiastował pokój dalekim oraz bliskim.</p>
            <p><strong>37. Kol 1:20:</strong> Ojciec pojednał wszystko ze sobą, „wprowadziwszy pokój przez krew jego krzyża” — wypełnienie Kpł 3:2, 8, 13!</p>
            <p><strong>38. Rz 5:1–2:</strong> Usprawiedliwieni z wiary mamy trwały pokój z Bogiem i śmiały przystęp do łaski.</p>
            <p><strong>39. Flp 4:7:</strong> Pokój Boży przewyższający wszelki rozum strzeże serc i myśli wierzących w Jezusie.</p>
            <p><strong>40. 1 Kor 10:16–18; Łk 22:20:</strong> Wieczerza Pańska jest nową ucztą wspólnoty z Bogiem w krwi nowego przymierza.</p>
            <p><strong>41. Ap 3:20:</strong> Zmartwychwstały Jezus kołacze do drzwi serca, aby wieczerzać razem z nami!</p>
            <p><strong>42. Mt 5:9; Hbr 12:14:</strong> Dzieci Boże żyją pokojem i czynią pokój w swoich domach oraz wspólnotach.</p>
            <p><strong>43. Mt 5:23–24:</strong> Zanim złożysz dar na ołtarzu, idź najpierw i pojednaj się z bratem — żywe echo Kpł 3!</p>
            <p><strong>44. Rz 14:17:</strong> Królestwo Boże to sprawiedliwość, pokój i radość w Duchu Świętym.</p>
            <p><strong>45. J 14:27:</strong> „Pokój zostawiam wam, mój pokój daję wam... Niech się nie trwoży wasze serce!”</p>
          </div>
        </div>`;

html = html.replace(
  /<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/,
  `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">\n        ${exegesis73}\n        </div>\n      </section>\n\n      <!-- ── JEZUS W CENTRUM ── -->`
);

// 5.9 Jezus w Centrum
const jesus73 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Jezus Chrystus — Nasz Pokój i Gospodarz Stołu Nowego Przymierza
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            <strong>1. Jezus Chrystus — Nasz Pokój (*Szelamim*, Kpł 3:1; Ef 2:14):</strong> On sam jest naszym pokojem, zburzył w Swoim ciele mur wrogości i przyniósł całkowite pojednanie z Bogiem Ojcem.
          </p>
          <p>
            <strong>2. Jezus Chrystus — Pokój Zwarty Przez Krew Krzyża (Kpł 3:2, 8, 13; Kol 1:20):</strong> Tak jak krew na ołtarzu otwierała dostęp do uczty pojednawczej, tak Jego przelana krew gładzi barierę winy raz na zawsze.
          </p>
          <p>
            <strong>3. Jezus Chrystus — Najcenniejsze Bogactwo Oddane Ojcu (Kpł 3:5, 16; Flp 2:8):</strong> Syn Boży nie zatrzymał dla siebie niczego — wydał całą pełnię posłusznego serca na drwach krzyża jako miłą woń.
          </p>
          <p>
            <strong>4. Jezus Chrystus — Zasiadający z Nami do Wspólnego Stołu (Kpł 3:11; Ap 3:20):</strong> Zmartwychwstały Pan zaprasza odkupionych nie do dystansu strachu, lecz do radosnej wieczerzy komunii.
          </p>
          <p>
            <strong>5. Jezus Chrystus — Jedność Braci przy Jednym Ołtarzu (Kpł 3:1–17; Ef 2:16):</strong> W Nim każdy ma równy przystęp do pokoju Ojca, bez względu na pochodzenie czy zamożność.
          </p>
          <p>
            <strong>6. Jezus Chrystus — Dawca Życia i Pan Naszego Szafarstwa (Kpł 3:17; J 10:10):</strong> Przez Swoją świętą krew obdarza nas życiem wiecznym i wzywa, by najlepsze siły dnia oddawać Bogu.
          </p>
          <div class="pt-2">
            <a href="/mojabiblia?book=LEV&chapter=3" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]">
              <i class="fa-solid fa-book-open"></i>
              <span>Czytaj ${READING}</span>
            </a>
          </div>
        </div>`;

html = html.replace(
  /(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/,
  `$1${jesus73}\n      $2`
);

// 5.10 Sprawdź w Biblii (12 zestawień)
const compare73 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Sprawdź w Biblii — 12 Wersetów Porównawczych (${READING})
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 3:1 → Ef 2:14–18 (Nasz Pokój)</strong>: Dlaczego apostoł Paweł nazywa samego Chrystusa naszym pokojem?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 3:2, 8, 13 → Kol 1:20 (Pokój przez krew)</strong>: Dlaczego droga pojednania z Bogiem prowadzi zawsze przez przelaną krew krzyża?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 3:5 → Kpł 1:9; Hbr 10:12 (Spalenie na całopaleniu)</strong>: Jak nasza radość pokoju spoczywa na fundamencie jedynej ofiary Syna Bożego?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 3:3–4 → Ps 26:2; Prz 23:26 (Nerki i wnętrze dla Boga)</strong>: Co w moim sercu stanowi najgłębsze „wnętrze”, które należy do PANA?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 3:9 → Iz 53:7; 1 P 1:19 (Owca i Baranek bez skazy)</strong>: Jak cichy baranek ofiarny z Kpł 3 zapowiada posłuszeństwo Jezusa?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 3:11, 16 → Ps 50:12–15 (Pokarm ofiary ogniowej)</strong>: Czego naprawdę pragnie Bóg, gdy przyjmuje dar dziękczynienia swojego ludu?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 3:16 → Prz 3:9; Ml 1:8 („Wszelki tłuszcz należy do PANA”)</strong>: Czy oddaję Bogu pierwociny mojego czasu, czy jedynie zmęczone resztki?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 3:17 → Rdz 9:4; Kpł 17:11; Dz 15:29 (Zakaz krwi)</strong>: Dlaczego Bóg chronił świętość krwi w obu Testamentach?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 3:1–17 → Kpł 7:15–18 (Wspólny stół dziękczynienia)</strong>: Kogo jednoczył radosny posiłek z ofiary pojednawczej przed PANEM?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 3:1–17 → Mt 5:23–24 (Zgoda z bratem)</strong>: Dlaczego Jezus kazał najpierw pojednać się z bliźnim przed złożeniem daru?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 3:1–17 → Ap 3:20; Ap 19:9 (Wieczerza Baranka)</strong>: Ku jakiej ostatecznej wspólnocie z Chrystusem zmierza cała historia zbawienia?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 3:1–17 → Rz 5:1; J 14:27 (Pokój w codzienności)</strong>: Jak zachować pokój przewyższający rozum pośród trosk tego tygodnia?</div>
        </div>`;

html = html.replace(
  /(<!-- ── SPRAWDŹ W BIBLII ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-magnifying-glass"><\/i>\s*<span>Porównaj wersety we własnym Piśmie Świętym<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── PRAWDA NA DZIŚ ── -->)/,
  `$1${compare73}\n      $2`
);

// 5.11 Prawda na dziś
const truth73 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          8 Prawd z Dnia 73 — ofiara pojednawcza i pokój z Bogiem — co zmienia się w moim patrzeniu
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. Jezus Chrystus sam jest moim pokojem z Ojcem:</strong> Usprawiedliwiony z wiary nie stoję przed Bogiem jak wróg, lecz jak zaproszone dziecko (Ef 2:14; Rz 5:1).</p>
          <p>• <strong>2. Wiara prowadzi do wspólnego stołu radości:</strong> Prawdziwa pobożność nie jest chłodnym lękiem, ale przyjaźnią z PANEM (Kpł 3:11).</p>
          <p>• <strong>3. To, co w moim dniu najlepsze, należy do PANA:</strong> Bogu oddaję pierwszy czas, uwagę i siły („wszelki tłuszcz”, Kpł 3:16).</p>
          <p>• <strong>4. Pokój wyrasta wyłącznie z krwi przebłagania (Kpł 3:2, 5; Kol 1:20).</strong></p>
          <p>• <strong>5. Równość stołu przed Bogiem przekreśla pychę i podziały między ludźmi (Kpł 3:1, 6, 12).</strong></p>
          <p>• <strong>6. Życie ludzkie jest święte i należy wyłącznie do Stwórcy (Kpł 3:17; Kpł 17:11).</strong></p>
          <p>• <strong>7. Pojednanie z Bogiem zobowiązuje do wyciągnięcia ręki zgody wobec brata (Mt 5:23–24).</strong></p>
          <p>• <strong>8. Szabatowy dzień wyciszenia jest żywym przedsmakiem wiecznej uczty pokoju w Królestwie Ojca (Ap 3:20).</strong></p>
        </div>`;

html = html.replace(
  /(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/,
  `$1${truth73}\n      $2`
);

// 5.12 Pomyśl
const questions73 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Refleksja Osobista — Spójrz w Światło Słowa (${READING})
        </h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Czy wierzysz dzisiaj spokojnie, że dzięki krwi Jezusa Chrystusa naprawdę „masz pokój z Bogiem” (Rz 5:1), czy nadal boisz się do Niego zbliżyć?</p>
          <p>2. Co w Twoim tygodniu stanowiło „najlepszy tłuszcz” (świeży czas, energię, decyzje) i czy oddałeś go świadomie Bogu (Kpł 3:16)?</p>
          <p>3. Czy Twoje serce („nerki i wnętrzności”) jest oczyszczone i wolne od ukrytej goryczy w tę sobotę (Kpł 3:4)?</p>
          <p>4. Z kim w rodzinie lub zborze warto dziś zrobić krok pokoju zgodnie z Mt 5:23–24, aby Twój stół pozostał czysty?</p>
          <p>5. Co dziś możesz wnieść przy wspólnym sobotnim stole, by domownicy poczuli pokój *szalom* zamiast pośpiechu?</p>
          <p>6. Dlaczego w Kpł 3:5 tłuszcz ofiary pokoju kładzie się właśnie *na* płonącym całopaleniu?</p>
          <p>7. W jaki sposób szanujesz swoje życie i zdrowie jako własność Stwórcy przypomnianą w Kpł 3:17?</p>
          <p>8. Który obraz trzeciego rozdziału Księgi Kapłańskiej najmocniej umocnił dzisiaj Twoje serce?</p>
        </div>`;

html = html.replace(
  /(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/,
  `$1${questions73}\n      $2`
);

// 5.13 Quiz nagłówek
html = html.replace(/20 Pytań z Kpł 2 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Kpł 3 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Kpł 2/g, `Po przeczytaniu Kpł 3`);

// 5.14 Twoja decyzja
const decision73 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Przyjmij Pokój w Krwi Chrystusa i Usiądź przy Jego Stole!
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            Trzeci rozdział Księgi Kapłańskiej przypomina, że celem krzyża jest nie tylko darowanie kary, ale żywa wspólnota radości i pokoju przed obliczem Ojca. Gdy na fundamencie całopalenia krew otwiera dostęp do świętego stołu, a wszystko, co najlepsze, wznosi się ku Bogu jako miła woń, człowiek odzyskuje prawdziwe *szalom*.
          </p>
          <p>
            Podejmij dziś osobistą decyzję w ten sobotni dzień: przyjmij w pełni pokój z Bogiem przez Jezusa Chrystusa, oddaj PANU najlepsze bogactwo swojego serca i stań się budowniczym zgody w swoim domu!
          </p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">
              „Panie Jezu Chryste! Dziękuję Ci, że przez krew Twojego krzyża stałeś się moim trwałym pokojem z Ojcem Niebieskim! Przychodzę dziś do Twojego stołu nie przez własne zasługi, lecz oparty wyłącznie na Twojej ofierze bez skazy. Oddaję Ci to, co we mnie najlepsze — moje myśli, serce, czas i sobotni odpoczynek — i chcę nieść Twój pokój każdemu w moim domu i wokół!”
            </p>
          </div>
        </div>`;

html = html.replace(
  /(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/,
  `$1${decision73}\n      $2`
);

// 5.15 Modlitwa
html = html.replace(/<span>Modlitwa na 11 grudnia<\/span>/g, `<span>Modlitwa na 12 grudnia</span>`);
const prayer73 = `<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Modlitwa o Pokój w Krwi Krzyża i Wspólnotę Stołu z PANEM
        </h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          <p>
            Wszechmogący i wierny Ojcze w niebie! Dziękujemy Ci za dzisiejsze Słowo z trzeciego rozdziału Księgi Kapłańskiej o ofierze pojednawczej oraz za zaproszenie do Twojego stołu pokoju. Dziękujemy Ci, że dzięki ofierze Jezusa Chrystusa mur wrogości został zburzony, a każdy przychodzący z wiarą może radować się Twoją bliskością.
          </p>
          <p>
            Przepraszamy Cię, Panie, za chwile niepokoju, niewiary i zatrzymywania dla siebie najlepszych sił dnia oraz za brak zgody w relacjach z bliźnimi. Oczyść nasze wnętrza, ulecz dawne urazy i naucz nas oddawać Tobie pierwociny naszego serca oraz czasu.
          </p>
          <p>
            Panie Jezu Chryste, nasz Pokoju i Pośredniku przed Ojcem, pobłogosław dzisiejszą sobotę Swoją obecnością, umocnij nasze rodziny przy wspólnym stole i zachowaj nasze serca w pokoju przewyższającym wszelki rozum. Amen!
          </p>
        </div>`;

html = html.replace(
  /(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/,
  `$1${prayer73}\n      $2`
);

// 5.16 Zadania na dziś (7 zadań)
const tasks73 = `<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>1. Przeczytaj cały rozdział Kpł 3:1–17 w przekładzie UBG i zapamiętaj werset Kpł 3:16 o własności PANA.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>2. Przeczytaj fragmenty Ef 2:13–18, Kol 1:19–22 oraz Rz 5:1–2 o pokoju z Bogiem przez krew Chrystusa.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>3. Oddaj PANU dzisiaj najlepsze bogactwo tej soboty — uważną modlitwę, wdzięczność i skupienie w nabożeństwie (Kpł 3:16).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>4. Zrób konkretny krok pojednania lub życzliwości wobec bliskiej osoby zgodnie z Mt 5:23–24.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>5. Podziękuj głośno przy rodzinnym stole za obecność Boga, pokój serca i wspólnotę w domu (Kpł 3:11).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>6. Okaż praktyczną troskę o odpoczynek, zdrowie i pomoc komuś samotnemu w duchu szabatowego *szalom* (Kpł 3:17).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 3 i oznacz Dzień 73 jako ukończony w Akademii Biblijnej.</span>
          </label>`;

html = html.replace(
  /(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/,
  `$1${tasks73}\n        $2`
);

// 5.17 Zapowiedź: Jutro (Dzień 74)
const tomorrow73 = `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
        <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
          JUTRO — 13 GRUDNIA 2026
        </div>
        <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
          DZIEŃ 74 — OFIARA ZA GRZECH NIEŚWIADOMY: KREW PRZEBŁAGANIA NA ROGACH OŁTARZA (Kpł 4:1–35)
        </h3>
        <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4 font-serif">
          Dzień 74: Jutro w czwartym rozdziale Księgi Kapłańskiej zobaczymy drogę oczyszczenia z grzechu nieświadomego dla kapłana, całego zgromadzenia, przełożonego oraz zwykłego człowieka — przez krew na rogach ołtarza i poza obozem (Kpł 4:1–35)!
        </p>
        <div class="flex items-center gap-3 flex-wrap">
          <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
            <span>Dostępne od północy (13 grudnia 2026)</span>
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
  tomorrow73
);

// 5.18 JavaScript: QUIZ_DATA, DAY_KEY, completeDay73, TTS
const quizJsItems = quizItems.map(({ q, a, c }) => ({ q, a, c }));
const quizData73 = `// ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 3:1–17) ──\n    const QUIZ_DATA = ${JSON.stringify(quizJsItems, null, 6)};`;

html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData73);
html = html.replace(
  /Doskonale! Znasz na wskroś 2\. rozdział Księgi Kapłańskiej!/g,
  `Doskonale! Znasz na wskroś 3. rozdział Księgi Kapłańskiej!`
);
html = html.replace(/kc_day72_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day72'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay72/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 72 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 72 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(
  /new SpeechSynthesisUtterance\("[^"]+"\)/,
  `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Kapłańska 3:16.")`
);
html = html.replace(/Dzień 72/g, `Dzień ${DAY_NUM}`);

// Przywróć w pasku nawigacji poprawny link wstecz do Dnia 72
html = html.replace(
  new RegExp(`<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1\\.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1\\.5 min-h-\\[44px\\]">\\s*<i class="fa-solid fa-chevron-left text-\\[10px\\]"></i>\\s*<span>← Dzień ${DAY_NUM}</span>`),
  `<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">\n          <i class="fa-solid fa-chevron-left text-[10px]"></i>\n          <span>← Dzień ${PREV_DAY}</span>`
);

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
        tytul: `Dzień ${DAY_NUM}: OFIARA POJEDNAWCZA (OFIARA POKOJU) — WSPÓLNOTA STOŁU PRZED PANEM`,
        opis: 'Radosny dar przymierza (szelamim), w którym krew gładzi winę, najlepszy tłuszcz spala się jako miła woń dla Boga, a odkupiony człowiek zasiada przed PANEM (Kpł 3:1–17)',
      },
      szukaj: {
        opis: 'Kurs Codzienny Pisma Świętego — Dzień 73 (12 grudnia 2026). Księga Kapłańska 3:1–17: Ofiara pojednawcza pokoju (szelamim), krew na ołtarzu, własność tłuszczu dla PANA i święta ustawa o krwi.',
        tagi: ['lekcja 73', 'ofiara pojednawcza', 'ofiara pokoju', 'szelamim', 'szalom', 'tłuszcz', 'krew', 'kpł 3', 'księga kapłańska']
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

console.log('🎉 Wygenerowano kompletny pakiet Dnia 73 w kolejka-publikacji/kurs-codzienny/' + DATE_STR);
