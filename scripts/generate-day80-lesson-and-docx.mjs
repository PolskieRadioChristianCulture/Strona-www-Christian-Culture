#!/usr/bin/env node
/**
 * Generator Dnia 80 Kursu Codziennego „Z Biblią za Pan Brat” (19 grudnia 2026 r., Sobota)
 * KSIĘGA KAPŁAŃSKA — Rozdział 10 (Kpł 10:1–20, UBG-2025)
 *
 * Generuje komplet materiałów według Wytycznych GPT (12 sekcji, 45 pkt egzegetycznych,
 * chrystocentryzm, studium porównawcze, 20 pytań quizu z odpowiedziami, decyzja, modlitwa, 7 zadań)
 * oraz Standardu Antigravity (pakiet 5 wersji rozważań, DOCX na Google Drive, Pulpit i do kolejki,
 * 4 ścieżki Clean URLs w Akademii oraz paczka bufora kolejka-publikacji/kurs-codzienny/2026-12-19/).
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
const DAY_NUM = 80;
const PREV_DAY = 79;
const NEXT_DAY = 81;
const DATE_STR = '2026-12-19';
const DATE_FORMATTED = '19 GRUDNIA 2026 R. (SOBOTA)';
const DATE_SHORT_UPPER = '19 GRUDNIA 2026 • SOBOTA';
const BOOK = 'KSIĘGA KAPŁAŃSKA';
const READING = 'Kpł 10:1–20';
const TITLE = 'OBCY OGIEŃ PRZED PANEM — NADAB I ABIHU ORAZ ŚWIĘTOŚĆ SŁUŻBY';
const SUBTITLE =
  'Po ogniu błogosławieństwa przychodzi przestroga: Nadab i Abihu składają „obcy ogień”, a Bóg uczy rozróżniać między tym, co święte, a tym, co pospolite (Kpł 10:1–20)';
const MEMORY_REF = 'Księga Kapłańska 10:3 (UBG)';
const MEMORY_VERSE_QUOTE =
  'Wówczas Mojżesz powiedział do Aarona: Oto co PAN powiedział: W tych, którzy zbliżają się do mnie, będę uświęcony i będę uwielbiony przed całym ludem. I Aaron zamilkł.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'Dziesiąty rozdział Księgi Kapłańskiej stawia nas wobec wstrząsającego kontrastu zaraz po chwale ósmego dnia: Nadab i Abihu biorą własne kadzielnice i ofiarują przed PANEM „obcy ogień, którego im nie nakazał” (Kpł 10:1–2). Słowo Mojżesza przypomina fundament wszelkiej służby: „W tych, którzy zbliżają się do mnie, będę uświęcony” (w. 3), a ocaleli kapłani zostają wezwani do trzeźwości umysłu oraz rozróżniania między tym, co święte, a tym, co pospolite (w. 9–11). W Nowym Testamencie Jezus Chrystus wzywa nas, abyśmy oddawali Ojcu cześć w duchu i w prawdzie (J 4:23–24) oraz służyli Bogu tak, jak Mu się to podoba — z czcią i bojaźnią, bo nasz Bóg jest ogniem trawiącym (Hbr 12:28–29).';

const IMG_FILENAME = 'kc_day_80_obcy_ogien_i_swietosc_sluzby.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2026) — Księga Kapłańska 10:1–20 (UBG)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const lev10 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bible/ubg-2025/LEV-010.json'), 'utf8'));
if (!lev10.verses || lev10.verses.length !== 20) {
  throw new Error(`Nieoczekiwana liczba wersetów w LEV-010.json: ${lev10.verses?.length}`);
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const buildVersesParagraphsHtml = () =>
  lev10.verses
    .map((v) => `          <p><sup class="text-amber-400 font-bold mr-1">${v.number}</sup>${escapeHtml(v.text.trim())}</p>`)
    .join('\n');

// ── WERSJA 1 (TTS): ZERO CYFR, ZERO ZNAKÓW MARKDOWNOWYCH ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Osiemdziesiąty

Czy zastanawiałeś się kiedyś, dlaczego w służbie Bogu sama religijna gorliwość i dobre chęci nigdy nie wystarczają, jeśli człowiek omija wyraźne Słowo Boga i wnosi przed ołtarz własny pomysł zamiast posłuszeństwa?

Zatrzymaj się na chwilę w ten sobotni poranek, dziewiętnastego grudnia dwa tysiące dwudziestego szóstego roku. Po całym tygodniu pracy łatwo wpaść w rutynę, w której modlitwa staje się tylko nawykiem, a duchowość dobiera się według własnej wygody. Tato, dlaczego zaraz po chwale ósmego dnia w dziewiątym rozdziale Księgi Kapłańskiej zapisujesz w dziesiątym rozdziale tak przejmującą lekcję o Nadabie i Abihu, którzy złożyli przed Tobą obcy ogień, a w zamian uczysz nas trzeźwości, bojaźni i rozróżniania tego, co święte?

Dziesiąty rozdział Księgi Kapłańskiej przynosi nagły i wstrząsający kontrast. Jeszcze przed chwilą ogień sprzed PANA pochłonął ofiarę z łaski, a teraz dwaj najstarsi synowie Aarona, Nadab i Abihu, biorą każdy swoją kadzielnicę, wkładają do nich ogień, nakładają kadzidła i ofiarują przed PANEM obcy ogień, którego im nie nakazał. Wtedy wyszedł ogień sprzed PANA i pochłonął ich, i pomarli przed PANEM. W tej ciężkiej chwili Mojżesz przypomina zrozpaczonemu ojcu słowo samego Boga zapisane w trzecim wersecie: w tych, którzy zbliżają się do mnie, będę uświęcony i będę uwielbiony przed całym ludem. I Aaron zamilkł. Ciała obu braci wyniesiono poza obóz w ich tunikach, a Aaron, Eleazar i Itamar nie mogli porzucić wejścia do Namiotu Zgromadzenia, bo spoczywała na nich oliwa namaszczenia. Następnie w wersetach od ósmego do jedenastego PAN przekazuje kapłanom wieczną ustawę trzeźwości: mają nie pić wina ani mocnego napoju podczas służby, aby zawsze zachować jasność umysłu, rozróżniać między tym, co święte, a tym, co pospolite, między nieczystym a czystym, oraz nauczać Izraela wszystkich ustaw Pańskich. A w finale rozdziału, od szesnastego do dwudziestego wersetu, gdy Mojżesz pyta o spalonego kozła za grzech, Aaron z głębokim bólem serca odpowiada uczciwie, a Mojżesz uznaje jego odpowiedź za słuszną. Bóg nie szuka bezdusznych robotów, lecz serc trzeźwych, pokornych i całkowicie wiernych Jego Słowu.

Psychologia odpowiedzialności duchowej potwierdza tę prawdę: im bliżej źródła mocy i zaufania stoi człowiek, tym większa jest waga jego trzeźwości, pokory i poszanowania granic, bo samowola u przywódcy rani całą wspólnotę.

Prawda Nowego Testamentu rozświetla ten rozdział w Ewangelii Jana oraz w Liście do Hebrajczyków! Pan Jezus w czwartym rozdziale Ewangelii Jana w wersetach dwudziestym trzecim i dwudziestym czwartym mówi jasno, że Ojciec szuka prawdziwych czcicieli, którzy będą Go czcić w duchu i w prawdzie, bez ludzkich wymysłów z piętnastego rozdziału Ewangelii Mateusza. A w dwunastym rozdziale Listu do Hebrajczyków w wersetach dwudziestym ósmym i dwudziestym dziewiątym czytamy, że otrzymując królestwo niezachwiane, mamy łaskę, przez którą możemy służyć Bogu tak, jak Mu się to podoba, z czcią i bojaźnią, bo nasz Bóg jest ogniem trawiącym! W Chrystusie ogień sądu nie spada na nas, bo On sam przyjął ogień Bożej sprawiedliwości na krzyżu, abyśmy my w trzeźwości Ducha Świętego służyli Mu czystym sercem.

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Wówczas Mojżesz powiedział do Aarona: Oto co PAN powiedział: W tych, którzy zbliżają się do mnie, będę uświęcony i będę uwielbiony przed całym ludem. I Aaron zamilkł.” (Księga Kapłańska, rozdział dziesiąty, werset trzeci, UBG)

Zadanie Taktyczne:
Przeczytaj dziś spokojnie cały dziesiąty rozdział Księgi Kapłańskiej razem z dwunastym rozdziałem Listu do Hebrajczyków wersetami dwudziestym ósmym i dwudziestym dziewiątym oraz czwartym rozdziałem Ewangelii Jana wersetami dwudziestym trzecim i dwudziestym czwartym. Zatrzymaj się na szczerym rachunku sumienia i sprawdź, w jakiej sferze swojego domu, pracy albo modlitwy potrzebujesz dziś większej trzeźwości i jednoznacznego rozróżnienia między tym, co święte, a tym, co pospolite.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Święty Boże, który mieszkasz w światłości niedostępnej i jesteś ogniem trawiącym, dziękuję Ci za przejmujące słowo z dziesiątego rozdziału Księgi Kapłańskiej! Przepraszam Cię za każdą chwilę duchowej rutyny, lekceważenia Twojego Słowa i wnoszenia własnego, obcego ognia zamiast pokornego posłuszeństwa. Panie Jezu Chryste, Ty jesteś jedyną drogą do Ojca i moim doskonałym Arcykapłanem. Napełnij mnie trzeźwością Ducha Świętego, naucz mnie mądrze rozróżniać między tym, co święte, a tym, co pospolite, i daj mi służyć Tobie w tę sobotę z czcią, bojaźnią i czystą radością. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Zbuduj dziś swoje życie według wiernego wzoru Pisma Świętego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się światłem Ewangelii z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech świętość, trzeźwość umysłu i ojcowska łaska Pana Jezusa Chrystusa strzegą dziś Twojego serca oraz całego Twojego domu, prowadząc Cię do czystego uwielbienia w duchu i w prawdzie. Dobrego dnia! Podaj dalej.`;

if (/\d/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera cyfry!');
}
if (/[*_#`]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera znaki Markdown!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 80 (19 grudnia 2026 r., Sobota)
📖 Księga Kapłańska 10:1–20: Obcy Ogień przed PANEM — Nadab i Abihu oraz Świętość Służby

Zaraz po ogniu błogosławieństwa z Kpł 9 przychodzi wstrząsająca przestroga: w bliskości Boga nie ma miejsca na samowolę, lecz na cześć, trzeźwość i posłuszeństwo Słowu!

W 80. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) czytamy 10. rozdział Księgi Kapłańskiej (Kpł 10:1–20: https://polskieradio.cc/mojabiblia?book=LEV&chapter=10). Zobacz 3 filary tej lekcji:
1️⃣ Przestroga przed „obcym ogniem” (Kpł 10:1–3): Nadab i Abihu wnoszą ogień, „którego im PAN nie nakazał”. Bóg objawia zasadę bliskości: „W tych, którzy zbliżają się do mnie, będę uświęcony i będę uwielbiony przed całym ludem”.
2️⃣ Trzeźwość i rozróżnianie (Kpł 10:8–11): kapłan ma zachować jasny umysł, aby „rozróżniać między tym, co święte, a tym, co pospolite, między tym, co nieczyste, a tym, co czyste” i uczyć lud ustaw PANA (por. Ef 5:18).
3️⃣ Służba w duchu i w prawdzie w Chrystusie (J 4:23–24; Hbr 12:28–29): w Jezusie mamy łaskę, by służyć Bogu tak, jak Mu się to podoba — z czcią i bojaźnią, bo nasz Bóg jest ogniem trawiącym!

Jezus mówi dziś do Ciebie:
• „Wówczas Mojżesz powiedział do Aarona: Oto co PAN powiedział: W tych, którzy zbliżają się do mnie, będę uświęcony i będę uwielbiony przed całym ludem. I Aaron zamilkł.” (Kpł 10:3, UBG)
• „Dlatego otrzymując królestwo niezachwiane, miejmy łaskę, przez którą możemy służyć Bogu tak, jak mu się to podoba, z czcią i bojaźnią. Nasz Bóg bowiem jest ogniem trawiącym.” (Hbr 12:28–29, UBG)

Zadanie Taktyczne:
• Czytaj: Kpł 10:1–20 oraz Hbr 12:28–29, J 4:23–24 i 1 P 1:15–16.
• Wierz: Świętość Boga nie jest przeszkodą dla bliskości, lecz ochroną czystości naszego uwielbienia w Jezusie Chrystusie.
• Działaj: Odłóż dziś w jednej konkretnej sprawie własny kaprys lub rutynę i oddaj Bogu cześć dokładnie według Jego Słowa.

Studiuj pełny tekst UBG, 10 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-80

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 80 (Kpł 10:3/Hbr 12:28–29): W tych, którzy zbliżają się do Boga, On jest uświęcony — służ Mu trzeźwo, z czcią i według Słowa! Czytaj Kpł 10: polskieradio.cc/akademia/kurscodzienny/dzien-80`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi wnętrze wejścia do Namiotu Zgromadzenia o zmierzchu: za rozchyloną zasłoną płonie czysty, pionowy słup złotego światła nad ołtarzem kadzenia, a na kamiennej posadzce dziedzińca na pierwszym planie leżą dwie przewrócone miedziane kadzielnice z tlącym się dymem — poruszający symbol „obcego ognia” Nadaba i Abihu. Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 80: OBCY OGIEŃ PRZED PANEM — NADAB I ABIHU ORAZ ŚWIĘTOŚĆ SŁUŻBY (KPŁ 10:1–20)”.

[INTRO: OD OGNIA CHWAŁY DO PRZESTROGI PRZED OBCYM OGNIEM]
Noemi: Błogosławionego sobotniego poranka! Witamy wszystkich widzów Christian Culture TV w osiemdziesiątym dniu naszego kursu „Z Biblią za Pan Brat”! Wczoraj w dziewiątym rozdziale Księgi Kapłańskiej widzieliśmy wielkie święto ósmego dnia, gdy ogień sprzed PANA zstąpił na ołtarz i cały lud krzyknął z radości. Dziś otwieramy rozdział dziesiąty — i od pierwszego wersetu przechodzimy do jednego z najpoważniejszych ostrzeżeń w całym Starym Testamencie!
Sara: Witaj Noemi, witamy Was serdecznie! W Kpł 10:1–2 najstarsi synowie Aarona, Nadab i Abihu, dopiero co konsekrowani kapłani, biorą własne kadzielnice, wkładają ogień oraz kadzidło i ofiarują przed PANEM „obcy ogień, którego im nie nakazał”. W tym samym momencie wychodzi ogień sprzed PANA — dokładnie tak jak wczoraj na ofiarę — ale tym razem pochłania ich samych!

[ANALIZA PROBLEMOWA: CO ZNACZY „OBCY OGIEŃ” (*ESZ ZARAH*) I ZASADA UŚWIĘCENIA (*KADASZ* / *BADAL*)]
Noemi: Zatrzymajmy się przy tych dwóch słowach z wersetu pierwszego: „obcy ogień” — po hebrajsku *esz zarah* (H0784 i H2114). Nie chodzi o przypadek techniczny, ale o samowolę w obecności świętego Boga: zrobienie czegoś w kulcie po swojemu, bez Bożego nakazu, poza czasem, miejscem lub sposobem wyznaczonym przez PANA!
Sara: I spójrzmy na werset trzeci, który staje się kluczem całego rozdziału: „W tych, którzy zbliżają się do mnie, będę uświęcony (*kadasz*, H6942) i będę uwielbiony (*kawad*, H3513) przed całym ludem. I Aaron zamilkł (*damam*, H1826)”. Czym bliżej Bożej obecności stoi człowiek, tym większa odpowiedzialność! A w wersetach od dziewiątego do jedenastego PAN dodaje ustawę o trzeźwości umysłu: kapłani nie mogą pić wina ani mocnego napoju przed wejściem do Namiotu, aby zawsze umieć rozróżniać (*badal*, H0914) między tym, co święte (*kodesz*, H6944), a tym, co pospolite (*chol*, H2455)!
Noemi: A zauważmy jeszcze niezwykłą delikatność w końcówce rozdziału (w. 16–20)! Kiedy Mojżesz gniewa się za spalenie kozła ofiary za grzech, Aaron odpowiada z ojcowskim bólem: „taka rzecz mnie spotkała. Gdybym dziś spożył ofiarę za grzech, czy to by się spodobało PANU?” — i Mojżesz uznaje jego odpowiedź za słuszną! Bóg wymaga posłuszeństwa, lecz zna też ciężar złamanego serca!

[SŁOWO ROZKAZU: JEZUS CHRYSTUS — CZEŚĆ W DUCHU I W PRAWDZIE ORAZ ŁASKA DO BOJAŹNI BOŻEJ]
Sara: W Ewangelii Jana 4:23–24 Jezus objawia, czego szuka Ojciec: prawdziwych czcicieli, którzy czczą Go „w duchu i w prawdzie”, a nie według samowolnych przykazań ludzkich (Mt 15:8–9)!
Noemi: A w Liście do Hebrajczyków 12:28–29 czytamy słowa, które wprost łączą Nowy Testament z Kpł 10: „miejmy łaskę, przez którą możemy służyć Bogu tak, jak mu się to podoba, z czcią i bojaźnią. Nasz Bóg bowiem jest ogniem trawiącym”! Jezus poniósł ogień Bożego sądu na krzyżu Golgoty, abyśmy dziś, napełnieni Duchem zamiast winem tego świata (Ef 5:18), stali przed Bogiem czyści, trzeźwi i wdzięczni!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jak odpowiedzieć na przesłanie Kpł 10:1–20 w tę sobotę?
• Czytaj: cały rozdział Kpł 10:1–20 oraz Hbr 12:28–29, J 4:23–24 i 1 P 1:15–16.
• Wierz: Bóg wzywa Cię do świętości i trzeźwości nie po to, by Cię przestraszyć, lecz by chronić prawdę i czystość Twojej więzi z Nim w Chrystusie!
• Działaj: sprawdź dziś w cichej modlitwie, czy w Twoim uwielbieniu lub codziennych decyzjach nie wkradł się „obcy ogień” rutyny albo samowoli — i świadomie oddaj Bogu pierwsze miejsce według Jego Słowa!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się razem! Święty i sprawiedliwy Boże, dziękujemy Ci za wstrząsającą, ale głęboko uzdrawiającą lekcję dziesiątego rozdziału Księgi Kapłańskiej, która uczy nas bojaźni Bożej i szacunku do Twojego Słowa!
Noemi: Panie Jezu Chryste, Ty wziąłeś na siebie ogień sądu i otworzyłeś nam bezpieczną drogę do Ojca. Oczyść nasze sumienia z rutyny i samowoli, napełnij nas trzeźwością Ducha Świętego i naucz nas mądrze rozróżniać między tym, co święte, a tym, co pospolite w tę sobotę i w każdy dzień. W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech ten grudniowy sobotni poranek przyniesie Wam trzeźwy pokój, głęboką cześć dla Słowa Bożego i radość czystego serca w Jezusie Chrystusie!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro w osiemdziesiątym pierwszym dniu naszego kursu otworzymy jedenasty rozdział Księgi Kapłańskiej o tym, co czyste i nieczyste w codzienności, oraz o wezwaniu samego Boga: „Bądźcie świętymi, bo Ja jestem święty”!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: „OBCY OGIEŃ” (*ESZ ZARAH*), TRZEŹWOŚĆ SŁUŻBY I ROZRÓŻNIANIE ŚWIĘTOŚCI — KSIĘGA KAPŁAŃSKA 10
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 19 grudnia 2026 r.

Dziesiąty rozdział Księgi Kapłańskiej (Kpł 10:1–20) opisuje dramatyczny incydent bezpośrednio po inauguracji służby kapłańskiej w Kpł 9: dwaj najstarsi synowie Aarona, Nadab i Abihu, wnoszą przed PANA „obcy ogień, którego im nie nakazał” i giną od ognia sprzed PANA (Kpł 10:1–2; por. Lb 3:4). Na tle tej tragedii Bóg formułuje ponadczasową zasadę duchowej odpowiedzialności (w. 3), ustanawia zakaz alkoholu podczas służby oraz powierza kapłanom zadanie rozróżniania między tym, co święte, a tym, co pospolite (w. 8–11).

1. Anatomia „obcego ognia” i zasada uświęcenia w bliskości Boga (Kpł 10:1–7)
> „Wówczas Mojżesz powiedział do Aarona: Oto co PAN powiedział: W tych, którzy zbliżają się do mnie, będę uświęcony i będę uwielbiony przed całym ludem. I Aaron zamilkł.” — Księga Kapłańska 10:3 (UBG)

Hebrajscy komentatorzy zwracają uwagę, że grzech Nadaba i Abihu nie polegał na otwartym bałwochwalstwie obcym bogom, lecz na samowoli wewnątrz kultu JHWH: użyciu własnych kadzielnic (*machtah*, H4289) oraz „obcego ognia” (*esz zarah*; H0784 + H2114a *zur* — obcy, nieupoważniony, sprzeczny z nakazem). Werset trzeci objawia zasadę *qiddusz ha-Szem*: im bliżej ołtarza stoi człowiek (*kadasz*, H6942), tym bardziej Bóg musi być w nim uświęcony i uwielbiony (*kawad*, H3513) przed ludem. Milczenie Aarona (*damam*, H1826a) i zakaz przerywania służby mimo żałoby (w. 6–7) podkreślają prymat powołania nad prywatnym rozpaczą, gdy na kapłanach spoczywa oliwa namaszczenia.

2. Ustawa trzeźwości, rozróżnianie (*badal*) i uczciwość sumienia (Kpł 10:8–20)
> „Abyście mogli rozróżniać między tym, co święte, a tym, co pospolite, między tym, co nieczyste, a tym, co czyste; I abyście nauczali synów Izraela wszystkich ustaw, które PAN nakazał im przez Mojżesza.” — Księga Kapłańska 10:10–11 (UBG)

Kolejność słów w Kpł 10:8–11 nie jest przypadkowa: najpierw PAN kieruje bezpośrednio do Aarona nakaz powstrzymania się od wina (*jajin*, H3196) i mocnego napoju (*szechar*, H7941) podczas służby w Namiocie Zgromadzenia, ponieważ jasność osądu jest warunkiem rozróżniania (*badal*, H0914) między świętym (*kodesz*, H6944) a pospolitym (*chol*, H2455) oraz nauczania (*jarah*, H3384b) całego Izraela. Druga część rozdziału (w. 12–20) ukazuje z kolei mądrość pastoralną: gdy pogrążony w żałobie Aaron nie spożył mięsa kozła za grzech, by nie naruszyć spójności serca przed PANEM (w. 19), Mojżesz „uznał to za słuszne” (w. 20) — Bóg broni bowiem przed samowolą, ale nie żąda bezdusznego formalizmu.

3. Nowy Testament: służba w duchu i w prawdzie z czcią i bojaźnią
> „Dlatego otrzymując królestwo niezachwiane, miejmy łaskę, przez którą możemy służyć Bogu tak, jak mu się to podoba, z czcią i bojaźnią. Nasz Bóg bowiem jest ogniem trawiącym.” — List do Hebrajczyków 12:28–29 (UBG)

W Nowym Przymierzu każdy wierzący należy do „świętego i królewskiego kapłaństwa” (1 P 2:5, 9). Pan Jezus przestrzega przed czcią opartą wyłącznie na ludzkich przykazaniach przy sercu dalekim od Boga (Mt 15:8–9) i wzywa do oddawania czci Ojcu „w duchu i w prawdzie” (J 4:23–24). List do Hebrajczyków 12:28–29 wprost odwołuje się do powagi ognia z Tory, przypominając, że łaska Ewangelii nie znosi czci i bojaźni Bożej, lecz właśnie umożliwia służbę Bogu tak, jak Mu się to podoba — w trzeźwości napełnienia Duchem Świętym (Ef 5:18; 1 P 1:15–16).

📌 PODSUMOWANIE REDAKCYJNE CCN:
Księga Kapłańska 10:1–20 jest ostrzeżeniem dla każdego pokolenia ludzi wierzących: autentyczna pobożność nie polega na wymyślaniu własnych dróg do Boga ani na duchowym znieczuleniu, lecz na trzeźwym rozróżnianiu tego, co święte, i posłusznej czci zakorzenionej w łasce Jezusa Chrystusa.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

// ── QUIZ: 20 PYTAŃ Z KPŁ 10:1–20 (100% ZGODNE Z UBG-2025) ──
const quizItems = [
  {
    q: '1. Kim byli Nadab i Abihu w Kpł 10:1?',
    a: [
      'Dwaj synowie Aarona',
      'Synowie Mojżesza',
      'Starsi z pokolenia Judy',
      'Synowie Uzziela',
    ],
    c: 0,
    note: 'Kpł 10:1 przedstawia ich jako dwóch najstarszych synów Aarona (por. Wj 6:23).',
  },
  {
    q: '2. Co wzięli Nadab i Abihu, zanim złożyli ofiarę w Kpł 10:1?',
    a: [
      'Złote trąby i olej namaszczenia',
      'Każdy swoją kadzielnicę, ogień oraz kadzidło',
      'Baranka bez skazy z pola',
      'Dwie tablice świadectwa',
    ],
    c: 1,
    note: 'Kpł 10:1: „wzięli każdy swoją kadzielnicę, włożyli do nich ogień, nałożyli na nie kadzidła”.',
  },
  {
    q: '3. Co stanowiło istotę wykroczenia Nadaba i Abihu w Kpł 10:1?',
    a: [
      'Przyszli bez sandałów na dziedziniec',
      'Ofiarowali przed PANEM obcy ogień, którego im nie nakazał',
      'Nie podali krwi starszym Izraela',
      'Złożyli ofiarę wieczorem zamiast rano',
    ],
    c: 1,
    note: 'Tekst UBG podkreśla: „ofiarowali przed PANEM obcy ogień, którego im nie nakazał”.',
  },
  {
    q: '4. Co wydarzyło się natychmiast po złożeniu obcego ognia w Kpł 10:2?',
    a: [
      'Zasłona Namiotu zamknęła się przed nimi',
      'Wyszedł ogień sprzed PANA i pochłonął ich, i pomarli przed PANEM',
      'Zostali wysłani poza obóz na siedem dni',
      'Woda z kadzi miedzianej zalała dziedziniec',
    ],
    c: 1,
    note: 'Ten sam ogień sprzed PANA, który w Kpł 9:24 przyjął posłuszną ofiarę, w Kpł 10:2 osądził samowolę.',
  },
  {
    q: '5. Jakie słowo PANA przekazał Mojżesz Aaronowi zaraz po śmierci jego synów (Kpł 10:3)?',
    a: [
      '„W tych, którzy zbliżają się do mnie, będę uświęcony i będę uwielbiony przed całym ludem”',
      '„Zbudujcie natychmiast nowy ołtarz na górze Synaj”',
      '„Każdy kapłan może wybierać własną porę kadzenia”',
      '„Zamknijcie Namiot Zgromadzenia na czterdzieści dni”',
    ],
    c: 0,
    note: 'Kpł 10:3 zawiera fundamentalną zasadę świętości bliskości Boga.',
  },
  {
    q: '6. Jak zareagował Aaron na słowa Mojżesza w zakończeniu wersetu Kpł 10:3?',
    a: [
      'Wygłosił długą mowę obronną',
      'I Aaron zamilkł',
      'Uciekł z obozu Izraela',
      'Rozdarł swoje kapłańskie szaty',
    ],
    c: 1,
    note: 'Kpł 10:3 kończy się poruszającym zdaniem: „I Aaron zamilkł” (hebr. damam).',
  },
  {
    q: '7. Kogo wezwał Mojżesz w Kpł 10:4, aby wynieśli ciała Nadaba i Abihu?',
    a: [
      'Eleazara i Itamara',
      'Miszaela i Elsafana, synów Uzziela, stryja Aarona',
      'Jozuego i Kaleba',
      'Dwunastu naczelników pokoleń',
    ],
    c: 1,
    note: 'Kpł 10:4–5: kuzyni z rodu Kehatytów, Miszael i Elsafan, wynieśli ich w tunikach poza obóz.',
  },
  {
    q: '8. Dokąd i w czym wyniesiono ciała zmarłych kapłanów (Kpł 10:4–5)?',
    a: [
      'Do wnętrza Miejsca Najświętszego w białych płótnach',
      'Sprzed świątyni poza obóz w ich tunikach',
      'Na szczyt góry Horeb w drewnianych skrzyniach',
      'Do namiotu Mojżesza bez okrycia',
    ],
    c: 1,
    note: 'Kpł 10:5: „wynieśli ich w ich tunikach poza obóz, jak Mojżesz nakazał”.',
  },
  {
    q: '9. Czego Mojżesz zabronił Aaronowi, Eleazarowi i Itamarowi w Kpł 10:6?',
    a: [
      'Odzywania się do kogokolwiek przez rok',
      'Obnażania głów i rozdzierania szat jako publicznych gestów żałoby',
      'Składania porannej ofiary całopalnej',
      'Noszenia lnianych tunik',
    ],
    c: 1,
    note: 'Kpł 10:6 zakazuje im zewnętrznych znaków żałoby, aby nie pomarli i aby gniew nie spadł na zgromadzenie.',
  },
  {
    q: '10. Kto według Kpł 10:6 miał opłakiwać ten pożar, który PAN rozpalił?',
    a: [
      'Tylko Aaron i jego córki',
      'Bracia, czyli cały dom Izraela',
      'Wyłącznie strażnicy z pokolenia Lewiego',
      'Nikt nie mógł zapłakać w całym obozie',
    ],
    c: 1,
    note: 'Kpł 10:6: „Lecz wasi bracia, cały dom Izraela, niech opłakują ten pożar, który PAN rozpalił”.',
  },
  {
    q: '11. Dlaczego Aaron, Eleazar i Itamar nie mogli odejść od wejścia do Namiotu Zgromadzenia (Kpł 10:7)?',
    a: [
      'Bo padał gęsty deszcz na pustyni',
      'Ponieważ oliwa namaszczenia PANA była na nich',
      'Bo nie mieli dokąd wrócić',
      'Ponieważ trwała budowa muru obozu',
    ],
    c: 1,
    note: 'Kpł 10:7 wskazuje na oliwę namaszczenia PANA jako znak publicznego powołania ponad prywatną żałobą.',
  },
  {
    q: '12. Do kogo bezpośrednio przemówił PAN w Kpł 10:8–9?',
    a: [
      'Do Aarona',
      'Do Miszaela i Elsafana',
      'Do całego zgromadzenia przez trąby',
      'Do królów okolicznych narodów',
    ],
    c: 0,
    note: 'W całym dziesiątym rozdziale jest to jedyny raz, gdy Kpł 10:8 notuje: „Następnie PAN powiedział do Aarona”.',
  },
  {
    q: '13. Czego PAN zabronił Aaronowi i jego synom podczas wchodzenia do Namiotu Zgromadzenia (Kpł 10:9)?',
    a: [
      'Jedzenia przaśnego chleba',
      'Picia wina ani mocnego napoju',
      'Wchodzenia w ciągu dnia',
      'Noszenia napierśnika sądu',
    ],
    c: 1,
    note: 'Kpł 10:9 ustanawia wieczną ustawę trzeźwości podczas pełnienia służby kapłańskiej.',
  },
  {
    q: '14. Jakie dwa główne zadania wymieniono w Kpł 10:10–11 jako cel zakazu alkoholu podczas służby?',
    a: [
      'Budowa nowych namiotów i zbieranie podatku',
      'Rozróżnianie między świętym a pospolitym (oraz nieczystym a czystym) i nauczanie synów Izraela wszystkich ustaw PANA',
      'Prowadzenie wojen i spis ludności',
      'Szycie zasłon oraz rzeźbienie drewna',
    ],
    c: 1,
    note: 'Kpł 10:10–11 łączy trzeźwość z duchowym rozeznaniem (badal) i wiernym nauczaniem Słowa (jarah).',
  },
  {
    q: '15. Jak i gdzie Aaron oraz jego ocaleli synowie mieli spożywać pozostałą ofiarę pokarmową (Kpł 10:12–13)?',
    a: [
      'Z zakwasem w swoich prywatnych namiotach',
      'Bez zakwasu przy ołtarzu, w miejscu świętym, bo jest rzeczą najświętszą',
      'Poza obozem razem z przybyszami',
      'Dopiero po siedmiu dniach postu',
    ],
    c: 1,
    note: 'Kpł 10:12–13 mówi o spożywaniu ofiary pokarmowej bez zakwasu w miejscu świętym przy ołtarzu.',
  },
  {
    q: '16. Kto wraz z Aaronem i jego synami mógł spożywać mostek kołysania i łopatkę wzniesienia w miejscu czystym (Kpł 10:14)?',
    a: [
      'Również jego córki z nim',
      'Tylko najstarsi synowie',
      'Jedynie prorocy z innego pokolenia',
      'Żaden członek rodziny poza arcykapłanem',
    ],
    c: 0,
    note: 'Kpł 10:14 wyraźnie obejmuje synów i córki kapłana („w miejscu czystym, ty, twoi synowie i twoje córki z tobą”).',
  },
  {
    q: '17. Co wzbudziło gniew Mojżesza wobec Eleazara i Itamara w Kpł 10:16–18?',
    a: [
      'Że nie zapalili świecznika przed nocą',
      'Że kozioł na ofiarę za grzech został spalony zamiast zostać zjedzony na miejscu świętym',
      'Że opuścili obóz bez pozwolenia',
      'Że podali ludziom zakwaszony chleb',
    ],
    c: 1,
    note: 'Ponieważ krwi tego kozła nie wniesiono do miejsca świętego (w. 18), kapłani mieli go zjeść, by nosić nieprawość ludu.',
  },
  {
    q: '18. Jak Aaron wyjaśnił Mojżeszowi powód niezjedzenia ofiary za grzech w dniu tragedii (Kpł 10:19)?',
    a: [
      'Powiedział, że zapomnieli o przepisie Mojżesza',
      'Wskazał na nieszczęście, które go spotkało tego dnia, i zapytał: „Gdybym dziś spożył ofiarę za grzech, czy to by się spodobało PANU?”',
      'Oskarżył starszych Izraela o kradzież ofiary',
      'Twierdził, że kozioł miał skazę',
    ],
    c: 1,
    note: 'Aaron odwołał się do stanu swojego pogrążonego w żałobie serca i sumienia przed obliczem Boga.',
  },
  {
    q: '19. Jak Mojżesz przyjął odpowiedź Aarona w Kpł 10:20?',
    a: [
      'Odrzucił ją i ukarał Aarona',
      'Gdy Mojżesz to usłyszał, uznał to za słuszne',
      'Nakazał złożyć dziesięć nowych ofiar',
      'Zwołał sąd nad całym obozem',
    ],
    c: 1,
    note: 'Kpł 10:20: „Gdy Mojżesz to usłyszał, uznał to za słuszne” — pokorne uznanie głębszego ducha Prawa.',
  },
  {
    q: '20. Jak List do Hebrajczyków 12:28–29 i Ewangelia Jana 4:24 oświetlają przesłanie Kpł 10 dla chrześcijan?',
    a: [
      'Uczą, że w Nowym Testamencie można służyć Bogu byle jak i bez bojaźni',
      'Wzywają do czczenia Ojca w duchu i w prawdzie oraz służenia Bogu tak, jak Mu się to podoba — z czcią i bojaźnią, bo nasz Bóg jest ogniem trawiącym',
      'Twierdzą, że Pismo Święte przestało wyznaczać granice między dobrem a złem',
      'Znoszą potrzebę trzeźwości umysłu w życiu wierzącego',
    ],
    c: 1,
    note: 'Hbr 12:28–29 i J 4:23–24 ukazują, że łaska w Chrystusie prowadzi do głębokiej czci, prawdy i bojaźni Bożej.',
  },
];

// ── PEŁNA LEKCJA TEKSTOWA (DOCX + ARCHIWUM TXT — 12 OBOWIĄZKOWYCH SEKCJI, 45 PKT EGZEGEZY) ──
const lessonDocxText = `Z BIBLIĄ ZA PAN BRAT — DZIEŃ ${DAY_NUM} (${DATE_FORMATTED})
${BOOK}: ${READING} — ${TITLE}
Werset pamięciowy: ${MEMORY_VERSE}

ZANIM OTWORZYSZ BIBLIĘ — PODRÓŻ PRZEZ 66 KSIĄG PISMA ŚWIĘTEGO
Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie 66 ksiąg Pisma Świętego — rozdział po rozdziale, dzień po dniu. Dziś jest Dzień ${DAY_NUM} (${DATE_FORMATTED}): otwieramy dziesiąty rozdział Księgi Kapłańskiej (Kpł 10:1–20). Po wielkiej radości ósmego dnia z rozdziału dziewiątego, w którym ogień sprzed PANA potwierdził posłuszną służbę Aarona, dziesiąty rozdział stawia nas wobec wstrząsającej lekcji: dwaj synowie Aarona, Nadab i Abihu, wnoszą przed ołtarz „obcy ogień, którego im nie nakazał”. Przeczytaj uważnie cały tekst w przekładzie UBG, zwracając uwagę na trzy osie: zasadę bliskości Boga (w. 3), wezwanie do trzeźwości i rozróżniania (w. 8–11) oraz głęboką uczciwość sumienia w żałobie (w. 16–20).

TEKST PISMA ŚWIĘTEGO — ${READING} (UBG-2025)
${lev10.verses.map((v) => `${v.number} ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (KPŁ 10:1–20)
• H2114a — זור (zur / obcy, zarah): obcy, nieautoryzowany, sprzeczny z wyraźnym Bożym nakazem (Kpł 10:1).
• H0784 — אֵשׁ (esz): ogień — najpierw ogień ludzkiej samowoli w kadzielnicach, a potem ogień sądu sprzed PANA (Kpł 10:1–2).
• H4289 — מַחְתָּה (machtah): kadzielnica, naczynie do przenoszenia rozżarzonych węgli przed PANEM (Kpł 10:1).
• H7004 — קְטֹרֶת (ketoret): kadzidło ofiarne, które w świątyni wolno było zapalać wyłącznie według rozkazu Boga (Kpł 10:1).
• H6942 — קָדַשׁ (kadasz): być uświęconym, oddzielonym i potraktowanym jako święty w bliskości służby (Kpł 10:3).
• H3513 — כָּבֵד (kawad): być uwielbionym, otoczonym należną wagą i czcią przed całym ludem (Kpł 10:3).
• H1826a — דָּמַם (damam): zamilknąć w pokorze i głębokim poddaniu wobec świętego wyroku Boga (Kpł 10:3).
• H3196 / H7941 — יַיִן / שֵׁכָר (jajin / szechar): wino i mocny napój zakazane kapłanom wchodzącym na służbę (Kpł 10:9).
• H0914 — בָּדַל (badal): rozróżniać, oddzielać to, co święte (kodesz, H6944), od tego, co pospolite (chol, H2455), i czyste (tahor, H2889) od nieczystego (tame, H2931) (Kpł 10:10).
• H3384b — יָרָה (jarah): nauczać, wskazywać drogę i przekazywać ludowi wszystkie ustawy PANA (Kpł 10:11).

ANALIZA EGZEGETYCZNA & FORMACJA TEOLOGICZNA (5 CZĘŚCI, 45 PUNKTÓW)

CZĘŚĆ I. OBCY OGIEŃ NADABA I ABIHU ORAZ SĄD SPRZED PANA (KPŁ 10:1–2)
1. Kpł 10:1: „A Nadab i Abihu, synowie Aarona, wzięli każdy swoją kadzielnicę” — dwaj najstarsi synowie arcykapłana, którzy widzieli chwałę Bożą na górze Synaj (Wj 24:1, 9–11), podejmują działanie z własnej inicjatywy.
2. Kpł 10:1: Określenie „każdy swoją kadzielnicę” wskazuje na indywidualną samowolę oderwaną od wspólnego porządku przekazanego przez Mojżesza i Aarona.
3. Kpł 10:1: „włożyli do nich ogień, nałożyli na nie kadzidła” — użyli zewnętrznie pobożnych rekwizytów świątynnych, lecz bez posłuszeństwa Słowu co do źródła ognia (por. Kpł 16:12 — ogień musiał pochodzić z ołtarza całopalenia).
4. Kpł 10:1: „i ofiarowali przed PANEM obcy ogień (esz zarah), którego im nie nakazał” — kluczowe oskarżenie całego rozdziału brzmi: Bóg im tego nie nakazał!
5. Kpł 10:1: W kulcie Boga żywego brak zakazu nie jest pozwoleniem na dowolność; prawdziwa cześć opiera się na wyraźnym objawieniu Bożej woli.
6. Kpł 10:2: „Wtedy wyszedł ogień sprzed PANA i pochłonął ich, i pomarli przed PANEM” — ten sam święty ogień, który w Kpł 9:24 przyjął ofiarę posłuszeństwa, teraz spala samowolę.
7. Kpł 10:2: Uderzające słowo „pomarli przed PANEM” przypomina, że miejsce najbliższe Bożej chwały wymaga największej powagi serca (por. Dz 5:1–11).
8. Lb 3:4: Późniejsza relacja Tory potwierdza ten fakt i dopowiada szczegół: Nadab i Abihu „odeszli bez potomków”, co zamknęło ich linię kapłańską na rzecz Eleazara i Itamara.
9. Kpł 10:1–2: Bóg chronił w samym zarodku czystość kultu Izraela, aby naród nie zamienił służby świętemu Bogu w ludzki improwizowany teatr!

CZĘŚĆ II. UŚWIĘCENIE W BLISKOŚCI BOGA, MILCZENIE AARONA I SŁUŻBA PONAD ŻAŁOBĄ (KPŁ 10:3–7)
10. Kpł 10:3: „Oto co PAN powiedział: W tych, którzy zbliżają się do mnie, będę uświęcony (kadasz, H6942)” — Mojżesz tłumaczy tragedię słowem Boga: im bliżej tronu stoimy, tym wyraźniej musimy szanować Jego świętość!
11. Kpł 10:3: „i będę uwielbiony (kawad, H3513) przed całym ludem” — postawa przywódców duchowych kształtuje obraz Boga w oczach całej wspólnoty; prywatna lekkomyślność w służbie publicznej podważa chwałę PANA.
12. Kpł 10:3: „I Aaron zamilkł (damam, H1826a)” — w tej wstrząsającej ciszy ojciec nie buntuje się przeciw sprawiedliwości Boga, choć jego serce krwawi po stracie dwóch pierworodnych synów.
13. Kpł 10:3: Milczenie Aarona jest wyrazem głębokiej czci (por. Ps 39:10; Ps 46:11): są chwile, gdy wiara nie dyskutuje z majestatem Stwórcy, lecz zgina kolana przed Jego prawdą.
14. Kpł 10:4: „Mojżesz wezwał Miszaela i Elsafana, synów Uzziela, stryja Aarona” — ojcowie i bracia nie dotykają zwłok, aby zachować rytualną czystość służby; pomagają bliscy krewni z rodu Lewiego.
15. Kpł 10:5: „Podeszli więc i wynieśli ich w ich tunikach poza obóz” — nawet kapłańskie tuniki stały się świadectwem powagi sądu poza obozem.
16. Kpł 10:6: „Nie obnażajcie swoich głów ani nie rozdzierajcie swoich szat, abyście nie pomarli” — Mojżesz strzeże Aarona, Eleazara i Itamara przed gestem publicznego buntu lub rozpaczy odrywającej ich od powierzonego urzędu.
17. Kpł 10:6: „Lecz wasi bracia, cały dom Izraela, niech opłakują ten pożar, który PAN rozpalił” — Bóg nie zabrania łez całej wspólnocie; oddziela jedynie publiczny urząd kapłański od rytuałów prywatnej żałoby.
18. Kpł 10:7: „Nie odchodźcie od wejścia do Namiotu Zgromadzenia... ponieważ oliwa namaszczenia PANA jest na was” — namaszczenie Bożego Ducha i powołanie stawiają służbę PANU ponad osobistą wygodą i emocjami.

CZĘŚĆ III. USTAWA TRZEŹWOŚCI, ROZRÓŻNIANIE ŚWIĘTEGO OD POSPOLITEGO I NAUCZANIE LUDU (KPŁ 10:8–11)
19. Kpł 10:8: „Następnie PAN powiedział do Aarona” — to niezwykły znak łaski: po tej strasznej stracie Bóg przemawia bezpośrednio do samego Aarona, potwierdzając jego dalsze powołanie!
20. Kpł 10:9: „Nie pij wina (jajin, H3196) ani mocnego napoju (szechar, H7941), ani ty, ani twoi synowie z tobą, gdy będziecie wchodzić do Namiotu Zgromadzenia” — bezwzględny wymóg trzeźwości umysłu na służbie.
21. Kpł 10:9: Wielu dawnych komentatorów dostrzega w tym sąsiedztwie aluzję, że odurzenie lub lekkomyślne zamroczenie mogło przyczynić się do zuchwałego czynu Nadaba i Abihu.
22. Kpł 10:9: „To będzie ustawa wieczna dla wszystkich waszych pokoleń” — odpowiedzialność przywódców i sług Słowa za trzeźwy umysł obowiązuje w każdej epoce (por. Prz 31:4–5; 1 Tm 3:2–3).
23. Kpł 10:10: „Abyście mogli rozróżniać (badal, H0914) między tym, co święte (kodesz), a tym, co pospolite (chol)” — pierwsze powołanie duchowe to ostra, jasna granica moralna i duchowa!
24. Kpł 10:10: „między tym, co nieczyste (tame), a tym, co czyste (tahor)” — sługa Boga nie rozmywa Bożych kryteriów w imię popularności ani zmęczenia, lecz strzeże czystości życia i nauki (por. Ez 22:26; 44:23).
25. Kpł 10:11: „I abyście nauczali (jarah, H3384b) synów Izraela wszystkich ustaw, które PAN nakazał im przez Mojżesza” — kapłani są nauczycielami Tory; nie wolno wybierać z Pisma tylko wygodnych fragmentów („wszystkich ustaw”).
26. Kpł 10:10–11: Bez trzeźwości serca zanika zdolność rozeznawania, a bez rozeznawania nie można wiernie nauczać innych ludzi drogi Bożej.
27. Kpł 10:8–11: Słowo Boga bezpośrednio po kryzysie nie pogrąża Aarona w poczuciu winy, lecz wyposaża go w jasne zasady ochrony pozostałych przy życiu synów!

CZĘŚĆ IV. ŚWIĘTE CZĘŚCI OFIAR, SPALENIE KOZŁA ZA GRZECH I UCZCIWOŚĆ SUMIENIA AARONA (KPŁ 10:12–20)
28. Kpł 10:12: „Weźcie ofiarę pokarmową, która pozostała z ofiar ogniowych PANA, i jedzcie ją bez zakwasu przy ołtarzu” — mimo żałoby codzienna służba i Boże zaopatrzenie dla kapłanów trwają dalej.
29. Kpł 10:13: „Będziecie ją spożywać w miejscu świętym, bo jest to część należna tobie i twoim synom” — święty dar wymaga świętego miejsca spożywania (por. Kpł 6:9–11).
30. Kpł 10:14: „Także mostek kołysania i łopatkę wzniesienia będziecie spożywać w miejscu czystym, ty, twoi synowie i twoje córki z tobą” — Bóg troszczy się o cały dom kapłana, włącznie z córkami!
31. Kpł 10:15: Przypomnienie „na mocy ustawy wiecznej, tak jak PAN rozkazał” pokazuje, że nawet po bolesnym sądzie Boże obietnice przymierza nie wygasają.
32. Kpł 10:16: „Potem Mojżesz pilnie szukał kozła na ofiarę za grzech, ale okazało się, że został on już spalony” — Mojżesz bada wierność ocalałych synów w strachu przed kolejnym sądem nad obozem.
33. Kpł 10:17–18: Mojżesz wyjaśnia sens obrzędu: kapłani jedzą ofiarę za grzech w miejscu świętym, „abyście nosili nieprawość całego ludu, abyście dokonali za niego przebłagania (kafar) przed PANEM”.
34. Kpł 10:19: Aaron broni Eleazara i Itamara z niezwykłą pokorą i prawdą serca: „Oto dziś... taka rzecz mnie spotkała. Gdybym dziś spożył ofiarę za grzech, czy to by się spodobało PANU?”
35. Kpł 10:19: Jedzenie świętej ofiary w radosnej wspólnocie przy głębokim, świeżym złamaniu żałoby byłoby zewnętrznym rytuałem sprzecznym z prawdą serca przed Bogiem!
36. Kpł 10:20: „Gdy Mojżesz to usłyszał, uznał to za słuszne” — dojrzały przywódca umie przyznać rację bratu, gdy posłuszeństwo duchowi Prawa przewyższa mechaniczną literę!

CZĘŚĆ V. CHRYSTOCENTRYZM I SŁUŻBA NOWEGO PRZYMIERZA (KPŁ 10 → NOWY TESTAMENT)
37. J 4:23–24: Jezus uczy Samarytankę, że Ojciec szuka prawdziwych czcicieli, którzy oddają Mu cześć „w duchu i w prawdzie” — nie w obcym ogniu ludzkich tradycji, lecz w prawdzie Jego Słowa i mocy Ducha.
38. Mt 15:8–9: Zbawiciel demaskuje „obcy ogień” faryzejskiej pobożności: czczenie wargami przy sercu dalekim od Boga i nauczanie ludzkich przykazań zamiast Bożego Słowa.
39. Hbr 12:28–29: Apostoł wprost przywołuje grozę świętości Boga z Synaju i Kpł 10: „miejmy łaskę, przez którą możemy służyć Bogu tak, jak mu się to podoba, z czcią i bojaźnią. Nasz Bóg bowiem jest ogniem trawiącym”.
40. Ga 3:13; 2 Kor 5:21: Dlaczego ogień sprawiedliwości nie trawi dziś grzesznego człowieka, który przychodzi z wiarą? Bo Jezus Chrystus na krzyżu Golgoty przyjął w nasze miejsce pełny żar sądu Bożego!
41. Hbr 7:26–27; Hbr 9:14: W przeciwieństwie do Nadaba i Abihu, Jezus był całkowicie posłuszny Ojcu aż do śmierci i złożył samego siebie w czystym ogniu Ducha wiecznego!
42. 1 P 2:5, 9: W Chrystusie wszyscy wierzący stanowią „święte kapłaństwo” i „królewskie kapłaństwo”, powołane do składania duchowych ofiar przyjemnych Bogu przez Jezusa Chrystusa.
43. Ef 5:18: Nakaz trzeźwości kapłanów z Kpł 10:9 znajduje swoje nowotestamentowe dopełnienie w wezwaniu: „nie upijajcie się winem, w którym jest rozwiązłość, ale bądźcie napełnieni Duchem”.
44. 1 P 1:15–16: Świętość nie jest przywilejem samej elity duchownych, ale powołaniem każdego ucznia Jezusa we wszelkim postępowaniu.
45. Rz 12:1–2: W tę grudniową sobotę złóżmy Bogu samych siebie jako ofiarę rozumną i posłuszną Jego Słowu, prosząc Ducha Świętego o jasność rozeznawania między tym, co święte, a tym, co pospolite!

JEZUS W CENTRUM — 6 WGLĄDÓW CHRYSTOCENTRYCZNYCH
1. Jezus Chrystus — Czysty i Posłuszny Arcykapłan (Kpł 10:1–3; J 8:29): Nadab i Abihu wnieśli obcy ogień bez nakazu Ojca, natomiast Jezus zawsze czynił to, co się podoba Ojcu, i nie szukał własnej chwały.
2. Jezus Chrystus — Baranek Przyjmujący Ogień Sądu za Nas (Kpł 10:2; Iz 53:5; 2 Kor 5:21): Ogień sprzed PANA pochłonął nieposłusznych synów Aarona; na Golgocie Chrystus przyjął nasz sąd, abyśmy mogli zbliżać się do świętego Boga w pokoju!
3. Jezus Chrystus — Nauczyciel Czczenia Ojca w Duchu i w Prawdzie (Kpł 10:1, 10–11; J 4:23–24; Mt 15:8–9): Odrzuca każdy „obcy ogień” pustej tradycji i powierzchownego rytuału, prowadząc serce do prawdziwej czci.
4. Jezus Chrystus — Nasz Pośrednik Noszący Nieprawość Ludu (Kpł 10:17; Hbr 9:28): Aaron i synowie mieli nosić nieprawość zgromadzenia symbolicznie przez spożycie ofiary; Jezus naprawdę wziął nasze grzechy na swoje ciało na drzewie krzyża (1 P 2:24).
5. Jezus Chrystus — Źródło Trzeźwości i Napełnienia Duchem (Kpł 10:9–10; Ef 5:18; 1 P 5:8): Zamiast zamroczenia światem daje nam trzeźwy umysł i Ducha Świętego do rozróżniania prawdy od fałszu.
6. Jezus Chrystus — Ten, Który Rozumie Złamane Serce (Kpł 10:19–20; Hbr 4:15): Tak jak Mojżesz uznał ból Aarona, tak nasz Arcykapłan współczuje naszym słabościom i przyjmuje szczerą pokorę ponad martwy formalizm!

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 10:1 → Kpł 16:12; Lb 3:4 (Obcy ogień): Skąd miał pochodzić prawowity ogień do kadzielnicy i jak kończy się samowola w kulcie?
• Kpł 10:2 → Kpł 9:24; Dz 5:1–11 (Sąd w bliskości Bożej obecności): Dlaczego ten sam Bóg, który błogosławi posłusznych, osądza obłudę i samowolę w zgromadzeniu?
• Kpł 10:3 → Ez 36:23; Ps 46:11 (Będę uświęcony i milczenie): Co znaczy, że Bóg jest uświęcony w tych, którzy są najbliżej Niego?
• Kpł 10:6–7 → Mt 8:21–22; Łk 9:60 (Powołanie ponad prywatną żałobą): Kiedy wierność Bożemu namaszczeniu ma pierwszeństwo przed ludzkimi obrzędami?
• Kpł 10:9 → Prz 31:4–5; 1 Tm 3:2–3; Ef 5:18 (Trzeźwość sługi): Dlaczego trzeźwość umysłu jest fundamentem duchowego przywództwa i służby?
• Kpł 10:10 → Ez 22:26; Ez 44:23 (Rozróżniać święte i pospolite): Jakie są skutki zacierania granicy między dobrem a złem w narodzie?
• Kpł 10:11 → Pwt 33:10; 2 Tm 4:2 (Nauczać wszystkich ustaw): Dlaczego powołaniem sługi Bożego jest wierne przekazywanie całej nauki Pisma?
• Kpł 10:14 → Lb 18:11; Kpł 7:31–34 (Część dla synów i córek): Jak Bóg okazuje sprawiedliwą troskę o całą rodzinę swoich sług?
• Kpł 10:17 → Iz 53:4–6; 1 P 2:24 (Noszenie nieprawości ludu): Jak służba arcykapłańska wskazuje na zastępczą ofiarę Jezusa Chrystusa?
• Kpł 10:19–20 → Oz 6:6; Mt 12:7 (Miłosierdzie nad formalizmem): Kiedy szczere sumienie przed Bogiem znaczy więcej niż mechaniczne wykonanie obrzędu?
• Kpł 10:1–3 → J 4:23–24; Mt 15:8–9 (Prawdziwi czciciele): Na czym polega oddawanie czci Bogu „w duchu i w prawdzie”?
• Kpł 10:1–20 → Hbr 12:28–29; 1 P 1:15–16 (Cześć i bojaźń Boża): Jak żyć w radości łaski, nie tracąc świętej bojaźni przed ogniem trawiącym?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Gorliwość bez posłuszeństwa Słowu Bożemu jest „obcym ogniem”, a nie prawdziwą służbą Bogu (Kpł 10:1).
• 2. Im bliżej Boga stoję w modlitwie, rodzinie i wspólnocie, tym bardziej Bóg ma być we mnie uświęcony (Kpł 10:3).
• 3. W bolesnych chwilach potrafię zamilknąć z czcią przed Bogiem zamiast wybuchnąć buntem przeciw Jego sprawiedliwości (Kpł 10:3).
• 4. Nie pozwalam, aby prywatne nastroje czy presja świata oderwały mnie od wierności powołaniu Bożemu (Kpł 10:7).
• 5. Strzegę trzeźwości umysłu i serca, unikając wszystkiego, co otępia moją czujność duchową (Kpł 10:9; Ef 5:18).
• 6. Odważnie rozróżniam w codziennym życiu to, co święte, od tego, co pospolite i nieczyste (Kpł 10:10).
• 7. Przyjmuję całe Słowo Boże, nie wycinając z niego niewygodnych wersetów o świętości i bojaźni (Kpł 10:11; Hbr 12:28–29).
• 8. W Jezusie Chrystusie łączę szczerą prawdę serca z pokorną czcią przed Bogiem w tę grudniową sobotę (Kpł 10:19–20; J 4:24)!

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Czy w Twoim życiu duchowym pojawiły się zwyczaje lub przekonania przyjęte „po swojemu”, bez zakorzenienia w Słowie Bożym (Kpł 10:1)?
2. Czy ludzie wokół Ciebie widzą w Twojej postawie, że Bóg jest dla Ciebie naprawdę święty i godny czci (Kpł 10:3)?
3. Jak reagujesz w chwilach niezrozumiałego bólu lub straty: czy umiesz jak Aaron zamilknąć z pokorną ufnością przed Bogiem (Kpł 10:3)?
4. Co dziś najbardziej próbuje zamroczyć Twoją duchową trzeźwość i jasność decyzji (Kpł 10:9; Ef 5:18)?
5. W jakiej konkretnej dziedzinie — rozmowach, rozrywce, finansach czy czasie sobotnim — musisz znów wyraźnie oddzielić to, co święte, od tego, co pospolite (Kpł 10:10)?
6. Czy w swojej rodzinie lub otoczeniu przekazujesz pełną prawdę Bożego Słowa, czy tylko łagodne półprawdy (Kpł 10:11)?
7. Czy Twoja modlitwa i udział w nabożeństwie są szczere przed Bogiem (Kpł 10:19), czy bywają tylko mechanicznym nawykiem?
8. Czy dziękujesz dziś Jezusowi za to, że wziął na siebie ogień sądu na krzyżu, abyś mógł służyć Ojcu z wdzięcznością, czcią i bojaźnią (Hbr 12:28–29)?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 10:1–20)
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
Dziesiąty rozdział Księgi Kapłańskiej uczy nas bezcennej lekcji: Bóg nie potrzebuje naszego „obcego ognia” samowoli, improwizacji ani duchowego zamroczenia. Bóg szuka ludzi trzeźwych, pokornych i całkowicie wiernych Jego Słowu, którzy w Jezusie Chrystusie służą Mu z czcią i bojaźnią!

Podejmij dziś osobistą decyzję w tę grudniową sobotę: zbadaj swoje serce w świetle Słowa, odrzuć każdy „obcy ogień” rutyny i samowoli oraz oddaj Bogu cześć w duchu i w prawdzie!

MOJA DECYZJA:
„Panie Jezu Chryste, mój święty Arcykapłanie! Dziękuję Ci, że na krzyżu Golgoty przyjąłeś ogień sądu za moje grzechy, abym dziś miał przystęp do Ojca w pokoju. W tę sobotę wyrzekam się wszelkiego „obcego ognia” samowoli i rutyny. Postanawiam służyć Ci z trzeźwym umysłem, z czcią i bojaźnią Bożą oraz jasno rozróżniać między tym, co święte, a tym, co pospolite w moim domu i pracy!”

MODLITWA NA 19 GRUDNIA 2026 R.
Święty i sprawiedliwy Boże, który jesteś ogniem trawiącym! Dziękujemy Ci za wstrząsające, lecz pełne miłości ostrzeżenie z dziesiątego rozdziału Księgi Kapłańskiej, które chroni nasze serca przed lekkomyślnością i pychą w Twojej obecności.
Przepraszamy Cię za każdy raz, gdy próbowaliśmy przybliżać się do Ciebie na własnych warunkach, mieszając to, co święte, z tym, co pospolite, albo pełniąc służbę z rutyny bez bojaźni Bożej.
Panie Jezu Chryste, napełnij nas dziś trzeźwością Ducha Świętego, daj nam światło do mądrego rozróżniania dobra i zła i prowadź nasze rodziny w tę sobotę do czystego uwielbienia Ojca w duchu i w prawdzie. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj cały rozdział Kpł 10:1–20 w przekładzie UBG i zapamiętaj werset Kpł 10:3 o uświęceniu Boga w tych, którzy zbliżają się do Niego.
[ ] 2. Przeczytaj Hbr 12:28–29, J 4:23–24, Mt 15:8–9, Ef 5:18 oraz 1 P 1:15–16, łącząc przestrogę Kpł 10 z łaską i czcią w Chrystusie.
[ ] 3. Zrób dziś 5-minutowy rachunek sumienia: w której jednej sprawie kierowałeś się ostatnio własnym przyzwyczajeniem zamiast wyraźnego Słowa Bożego (Kpł 10:1)?
[ ] 4. Zadbaj o trzeźwość umysłu i serca: odłóż dziś na godzinę rozpraszacze i spędź ten czas w ciszy przed Bogiem oraz z rodziną (Kpł 10:9; Ef 5:18).
[ ] 5. Nazwij w swoim notatniku jedną konkretną granicę między tym, co święte, a tym, co pospolite, której chcesz od dziś świadomie strzec w swoim domu (Kpł 10:10).
[ ] 6. Podziel się z jedną bliską osobą wersetem Hbr 12:28–29 lub myślą przewodnią z Dnia 80, zachęcając ją do wierności Słowu Bożemu.
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 10 i oznacz Dzień 80 jako ukończony w Akademii Biblijnej.

JUTRO — 20 GRUDNIA 2026 R.
DZIEŃ 81 — CZYSTE I NIECZYSTE — BĄDŹCIE ŚWIĘTYMI, BO JA JESTEM ŚWIĘTY (KPŁ 11:1–47)
Jutro w jedenastym rozdziale Księgi Kapłańskiej zobaczymy praktyczne rozwinięcie zadania z Kpł 10:10: rozróżnianie między tym, co czyste i nieczyste w codziennym życiu, troska Boga o zdrowie ludu oraz wielkie wezwanie powtórzone w Nowym Testamencie: „Bądźcie świętymi, bo Ja jestem święty” (Kpł 11:44–45; 1 P 1:15–16)!
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 80 (12 sekcji, 45 pkt)...');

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

// ── GRAFIKA DNIA 80 (unikalna w kolejce + images/academy/daily/) ──
const queueImgPathPre = path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME);
const repoImgPath = path.join(REPO, IMG_REL_PATH);
if (!fs.existsSync(queueImgPathPre)) {
  throw new Error(`Brak obrazu dziennego Dnia 80 w kolejce: ${queueImgPathPre}`);
}
const imgBuf = fs.readFileSync(queueImgPathPre);
fs.mkdirSync(path.dirname(repoImgPath), { recursive: true });
fs.writeFileSync(repoImgPath, imgBuf);
console.log(`✅ Zsynchronizowano grafikę Dnia 80: ${repoImgPath} (md5=${crypto.createHash('md5').update(imgBuf).digest('hex')})`);

// ── BUDOWANIE STRONY HTML LEKCJI DNIA 80 (NA BAZIE WZORCA DZIEN-79) ──
console.log('🌐 Generuję plik HTML lekcji Dnia 80 (4 ścieżki Clean URLs + kolejka-publikacji)...');
let html = fs.readFileSync(path.join(REPO, 'akademia/kurscodzienny/dzien-79.html'), 'utf8');

html = html.replace(/<title>Dzień 79: [^<]+<\/title>/, `<title>Dzień ${DAY_NUM}: ${TITLE} (${READING}) | Z Biblią za Pan Brat | LUMINA Bible Academy</title>`);
html = html.replace(/<meta name="description" content="[^"]+"[^>]*>/, `<meta name="description" content="Dzień ${DAY_NUM} Kursu Codziennego Pisma Świętego „Z Biblią za Pan Brat”. ${BOOK} ${READING}: ${SUBTITLE}" />`);
html = html.replace(/<link rel="canonical" href="[^"]*"[^>]*>/, `<link rel="canonical" href="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:url" content="[^"]*"[^>]*>/, `<meta property="og:url" content="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:description" content="[^"]*"[^>]*>/, `<meta property="og:description" content="${SUBTITLE}" />`);
html = html.replace(/kc_day_79_chwala_pana_i_ogien_na_oltarzu\.jpg(\?v=\d+)?/g, `${IMG_FILENAME}?v=20261219`);
html = html.replace(/kurscodzienny%2Fdzien-79/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(/share=dzien-79/g, `share=dzien-${DAY_NUM}`);
html = html.replace(/Dzie%C5%84%2079%3A/g, `Dzie%C5%84%20${DAY_NUM}%3A`);
html = html.replace(/<span class="text-amber-400 font-semibold">Dzień 79<\/span>/, `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`);

const navBlockRegex = /<a href="\/akademia\/kurscodzienny\/dzien-78"[\s\S]*?<\/span>\s*<\/span>\s*<\/div>/;
if (!navBlockRegex.test(html)) throw new Error('Brak bloku nawigacji w dzien-79.html');
html = html.replace(
  navBlockRegex,
  `<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień ${PREV_DAY}</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień ${NEXT_DAY} (Niedziela) →</span>
        </span>
      </div>`
);

html = html.replace(/<span>Dzień 79 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/18 GRUDNIA 2026 • PIĄTEK/g, DATE_SHORT_UPPER);
html = html.replace(/<h1 class="[^"]+">[\s\S]*?<\/h1>/, `<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`);
html = html.replace(/<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/, `<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`);
html = html.replace(/alt="Dzień 79:[^"]*"/, `alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`);
html = html.replace(/<span>Ilustracja biblijna Christian Culture Academy \(2026\) —[^<]*<\/span>/, `<span>${IMG_CAPTION}</span>`);
html = html.replace(/Czytanie: Kpł 9:1–24/g, `Czytanie: ${READING}`);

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
html = html.replace(/<!-- LESSON BODY CONTENT[^>]*-->/, `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 19.12.2026) -->`);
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
            Dziś jest <strong class="text-white">Dzień ${DAY_NUM}</strong>: dziesiąty rozdział Księgi Kapłańskiej, <strong class="text-brand-gold">${READING}</strong>. Zaraz po chwale ósmego dnia i ogniu błogosławieństwa w dziewiątym rozdziale otwiera się przejmujący kontrast: dwaj synowie Aarona wnoszą przed PANA „obcy ogień, którego im nie nakazał”, a Bóg objawia powagę bliskości i wzywa kapłanów do trzeźwości oraz rozróżniania tego, co święte!
          </p>
          <p>
            Zanim przejdziesz do egzegezy, przeczytaj powoli dwadzieścia wersetów w przekładzie UBG. Zwróć uwagę na słowo o uświęceniu i milczenie Aarona (w. 3), wieczną ustawę trzeźwości i rozróżniania (w. 9–11) oraz szczerą rozmowę Aarona z Mojżeszem o koźle za grzech (w. 16–20)!
          </p>
          <a href="/mojabiblia?book=LEV&chapter=10" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`
);

html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Kpł 9:1–24/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=LEV&chapter=9/g, `/mojabiblia?book=LEV&chapter=10`);
html = html.replace(/\/mojabiblia\?book=LEV&amp;chapter=9/g, `/mojabiblia?book=LEV&amp;chapter=10`);
html = html.replace(
  /<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/,
  `<div class="kc-prose-reading">\n${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n\n      <!-- KLUCZE JĘZYKOWE`
);

html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Kpł 9:1–24\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(
  /Poniższe terminy hebrajskie tworzą osnowę teologiczną 9\. rozdziału Księgi Kapłańskiej[\s\S]*?<\/p>/,
  `Poniższe terminy hebrajskie tworzą osnowę teologiczną 10. rozdziału Księgi Kapłańskiej (obcy ogień esz zarah, kadzielnica machtah, kadzidło ketoret, uświęcenie kadasz, uwielbienie kawad, milczenie damam, wino i napój jajin i szechar, rozróżnianie badal, świętość kodesz oraz nauczanie jarah):</p>`
);
html = html.replace(
  /<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/,
  `<div class="flex flex-wrap gap-2">
          <span class="strong-chip"><span class="strong-id">H2114a</span> <span class="strong-orig">זוּר (zur / zarah)</span> — obcy, nieautoryzowany, sprzeczny z nakazem Boga (Kpł 10:1)</span>
          <span class="strong-chip"><span class="strong-id">H0784</span> <span class="strong-orig">אֵשׁ (esz)</span> — ogień: samowoli ludzkiej i sądu sprzed oblicza PANA (Kpł 10:1–2)</span>
          <span class="strong-chip"><span class="strong-id">H4289</span> <span class="strong-orig">מַחְתָּה (machtah)</span> — kadzielnica wzięta przez każdego z braci na własną rękę (Kpł 10:1)</span>
          <span class="strong-chip"><span class="strong-id">H7004</span> <span class="strong-orig">קְטֹרֶת (ketoret)</span> — kadzidło ofiarne zastrzeżone dla Bożego porządku (Kpł 10:1)</span>
          <span class="strong-chip"><span class="strong-id">H6942</span> <span class="strong-orig">קָדַשׁ (kadasz)</span> — być uświęconym w tych, którzy zbliżają się do PANA (Kpł 10:3)</span>
          <span class="strong-chip"><span class="strong-id">H3513</span> <span class="strong-orig">כָּבֵד (kawad)</span> — być uwielbionym i otoczonym należną czcią przed ludem (Kpł 10:3)</span>
          <span class="strong-chip"><span class="strong-id">H1826a</span> <span class="strong-orig">דָּמַם (damam)</span> — zamilknąć w pokorze przed sprawiedliwością Boga (Kpł 10:3)</span>
          <span class="strong-chip"><span class="strong-id">H3196 / H7941</span> <span class="strong-orig">יַיִן / שֵׁכָר (jajin / szechar)</span> — wino i mocny napój zakazane podczas służby (Kpł 10:9)</span>
          <span class="strong-chip"><span class="strong-id">H0914</span> <span class="strong-orig">בָּדַל (badal)</span> — rozróżniać między tym, co święte (<em>kodesz</em>, H6944), a pospolitym (<em>chol</em>, H2455) (Kpł 10:10)</span>
          <span class="strong-chip"><span class="strong-id">H3384b</span> <span class="strong-orig">יָרָה (jarah)</span> — nauczać Izraela wszystkich ustaw Pańskich (Kpł 10:11)</span>
        </div>
      </section>

      <!-- THEOLOGICAL EXEGESIS`
);

html = html.replace(/Pięć części studium Kpł 9:1–24 \(45 punktów analitycznych\)/g, `Pięć części studium ${READING} (45 punktów analitycznych)`);
html = html.replace(
  /<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/,
  `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">
        <!-- CZĘŚĆ I -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">I</span>
            OBCY OGIEŃ NADABA I ABIHU ORAZ SĄD SPRZED PANA (KPŁ 10:1–2)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>1. Kpł 10:1:</strong> „A Nadab i Abihu, synowie Aarona, wzięli każdy swoją kadzielnicę” — najstarsi synowie arcykapłana, świadkowie chwały z Wj 24:9–11, działają na własną rękę.</p>
            <p><strong>2. Kpł 10:1:</strong> Zwrot „każdy swoją kadzielnicę” podkreśla indywidualną samowolę oderwaną od porządku wyznaczonego przez Mojżesza i Aarona.</p>
            <p><strong>3. Kpł 10:1:</strong> „włożyli do nich ogień, nałożyli na nie kadzidła” — użyli świątynnych naczyń i kadzidła, lecz nie zaczerpnęli ognia z Bożego ołtarza (por. Kpł 16:12).</p>
            <p><strong>4. Kpł 10:1:</strong> „i ofiarowali przed PANEM obcy ogień (<em>esz zarah</em>, H0784 + H2114a), którego im nie nakazał” — rozstrzygające oskarżenie: Bóg im tego nie polecił!</p>
            <p><strong>5. Kpł 10:1:</strong> W służbie świętemu Bogu brak wyraźnego nakazu nie jest zgodą na dowolność; kult opiera się na posłuszeństwie Słowu.</p>
            <p><strong>6. Kpł 10:2:</strong> „Wtedy wyszedł ogień sprzed PANA i pochłonął ich, i pomarli przed PANEM” — ten sam ogień, który wczoraj przyjął ofiarę, teraz osądza samowolę.</p>
            <p><strong>7. Kpł 10:2:</strong> Słowa „pomarli przed PANEM” przypominają, że przy ołtarzu Bóg nie toleruje obłudy ani lekceważenia Jego majestatu (por. Dz 5:1–11).</p>
            <p><strong>8. Lb 3:4:</strong> Późniejszy zapis Tory potwierdza ten sąd i dodaje: Nadab i Abihu „odeszli bez potomków”, a urząd przeszli Eleazar i Itamar.</p>
            <p><strong>9. Kpł 10:1–2:</strong> Od samego początku służby kapłańskiej Bóg strzeże Izraela przed zamianą objawionej wiary w ludzką improwizację!</p>
          </div>
        </div>

        <!-- CZĘŚĆ II -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
            UŚWIĘCENIE W BLISKOŚCI BOGA, MILCZENIE AARONA I SŁUŻBA PONAD ŻAŁOBĄ (KPŁ 10:3–7)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>10. Kpł 10:3:</strong> „W tych, którzy zbliżają się do mnie, będę uświęcony (<em>kadasz</em>, H6942)” — im bliżej tronu Boga stoi sługa, tym większa jest powaga Jego świętości!</p>
            <p><strong>11. Kpł 10:3:</strong> „i będę uwielbiony (<em>kawad</em>, H3513) przed całym ludem” — postępowanie przywódców buduje albo podważa cześć Boga w całej wspólnocie.</p>
            <p><strong>12. Kpł 10:3:</strong> „I Aaron zamilkł (<em>damam</em>, H1826a)” — mimo bólu ojca po utracie dwóch synów, Aaron nie oskarża Boga o niesprawiedliwość.</p>
            <p><strong>13. Kpł 10:3:</strong> Milczenie Aarona to głęboka pokora wiary (por. Ps 39:10; Ps 46:11) wobec świętego wyroku Stwórcy.</p>
            <p><strong>14. Kpł 10:4:</strong> „Mojżesz wezwał Miszaela i Elsafana, synów Uzziela, stryja Aarona” — ocaleli kapłani zachowują czystość służby, a pochówek przejmują krewni z pokolenia Lewiego.</p>
            <p><strong>15. Kpł 10:5:</strong> „Podeszli więc i wynieśli ich w ich tunikach poza obóz” — nawet kapłańskie tuniki świadczą o powadze przestrogi poza obozem.</p>
            <p><strong>16. Kpł 10:6:</strong> „Nie obnażajcie swoich głów ani nie rozdzierajcie swoich szat, abyście nie pomarli” — zakaz publicznych gestów buntu czy rozpaczy odrywających od urzędu.</p>
            <p><strong>17. Kpł 10:6:</strong> „Lecz wasi bracia, cały dom Izraela, niech opłakują ten pożar, który PAN rozpalił” — wspólnota może szczerze płakać; służba ołtarza pozostaje jednak na straży.</p>
            <p><strong>18. Kpł 10:7:</strong> „Nie odchodźcie od wejścia do Namiotu Zgromadzenia... ponieważ oliwa namaszczenia PANA jest na was” — Boże powołanie stoi ponad prywatną wygodą.</p>
          </div>
        </div>

        <!-- CZĘŚĆ III -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
            USTAWA TRZEŹWOŚCI, ROZRÓŻNIANIE ŚWIĘTEGO OD POSPOLITEGO I NAUCZANIE LUDU (KPŁ 10:8–11)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>19. Kpł 10:8:</strong> „Następnie PAN powiedział do Aarona” — w samym środku bólu Bóg przemawia bezpośrednio do Aarona, potwierdzając łaskę i dalsze powołanie!</p>
            <p><strong>20. Kpł 10:9:</strong> „Nie pij wina (<em>jajin</em>, H3196) ani mocnego napoju (<em>szechar</em>, H7941)... gdy będziecie wchodzić do Namiotu Zgromadzenia” — bezwzględna trzeźwość na służbie.</p>
            <p><strong>21. Kpł 10:9:</strong> Połączenie tej ustawy z tragedią synów Aarona wskazuje, jak groźne jest zamroczenie umysłu i zuchwałość przy świętych rzeczach.</p>
            <p><strong>22. Kpł 10:9:</strong> „To będzie ustawa wieczna dla wszystkich waszych pokoleń” — wymóg trzeźwości przywódców nie przemija z czasem (Prz 31:4–5; 1 Tm 3:2–3).</p>
            <p><strong>23. Kpł 10:10:</strong> „Abyście mogli rozróżniać (<em>badal</em>, H0914) między tym, co święte (<em>kodesz</em>, H6944), a tym, co pospolite (<em>chol</em>, H2455)” — jasne granice duchowe!</p>
            <p><strong>24. Kpł 10:10:</strong> „między tym, co nieczyste (<em>tame</em>, H2931), a tym, co czyste (<em>tahor</em>, H2889)” — sługa Boga nie rozmywa prawdy w imię popularności (Ez 22:26; 44:23).</p>
            <p><strong>25. Kpł 10:11:</strong> „I abyście nauczali (<em>jarah</em>, H3384b) synów Izraela wszystkich ustaw, które PAN nakazał im przez Mojżesza” — obowiązek wiernego nauczania całego Słowa.</p>
            <p><strong>26. Kpł 10:10–11:</strong> Bez trzeźwego serca zanika zdolność rozeznania, a bez rozeznania nie da się uczyć wspólnoty drogi Bożej.</p>
            <p><strong>27. Kpł 10:8–11:</strong> Zamiast zostawić rodzinę w lęku, Bóg daje jej jasne przykazania chroniące życie i przyszłą posługę!</p>
          </div>
        </div>

        <!-- CZĘŚĆ IV -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
            ŚWIĘTE CZĘŚCI OFIAR, SPALENIE KOZŁA ZA GRZECH I UCZCIWOŚĆ SUMIENIA AARONA (KPŁ 10:12–20)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>28. Kpł 10:12:</strong> „Weźcie ofiarę pokarmową, która pozostała z ofiar ogniowych PANA, i jedzcie ją bez zakwasu przy ołtarzu” — codzienne zaopatrzenie i porządek trwają mimo kryzysu.</p>
            <p><strong>29. Kpł 10:13:</strong> „Będziecie ją spożywać w miejscu świętym, bo jest to część należna tobie i twoim synom” — święty dar spożywa się wyłącznie w świętej przestrzeni (Kpł 6:9–11).</p>
            <p><strong>30. Kpł 10:14:</strong> „Także mostek kołysania i łopatkę wzniesienia będziecie spożywać w miejscu czystym, ty, twoi synowie i twoje córki z tobą” — Bóg troszczy się także o córki kapłana!</p>
            <p><strong>31. Kpł 10:15:</strong> „na mocy ustawy wiecznej, tak jak PAN rozkazał” — sąd nad nieposłuszeństwem nie unieważnia przymierza łaski dla wiernych.</p>
            <p><strong>32. Kpł 10:16:</strong> „Potem Mojżesz pilnie szukał kozła na ofiarę za grzech, ale okazało się, że został on już spalony” — troska Mojżesza, by uniknąć kolejnego błędu.</p>
            <p><strong>33. Kpł 10:17–18:</strong> Spożycie ofiary za grzech w miejscu świętym służyło temu, „abyście nosili nieprawość całego ludu, abyście dokonali za niego przebłagania (<em>kafar</em>) przed PANEM”.</p>
            <p><strong>34. Kpł 10:19:</strong> Aaron pyta z głębi zranionego serca: „Oto dziś... taka rzecz mnie spotkała. Gdybym dziś spożył ofiarę za grzech, czy to by się spodobało PANU?”</p>
            <p><strong>35. Kpł 10:19:</strong> Spożywanie świętej ofiary przy ciężkim bólu żałoby mogłoby stać się zewnętrzną grą pozorów obcą prawdzie serca przed Bogiem.</p>
            <p><strong>36. Kpł 10:20:</strong> „Gdy Mojżesz to usłyszał, uznał to za słuszne” — prawdziwa wierność Słowa ceni szczere sumienie ponad bezduszny formalizm (Oz 6:6)!</p>
          </div>
        </div>

        <!-- CZĘŚĆ V -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
            CHRYSTOCENTRYZM I SŁUŻBA NOWEGO PRZYMIERZA (KPŁ 10 → NOWY TESTAMENT)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>37. J 4:23–24:</strong> Ojciec szuka prawdziwych czcicieli, którzy czczą Go „w duchu i w prawdzie” — bez obcego ognia ludzkich wymysłów.</p>
            <p><strong>38. Mt 15:8–9:</strong> Jezus przestrzega przed pustym kultem warg przy sercu dalekim od Boga i przed zastępowaniem Słowa przykazaniami ludzkimi.</p>
            <p><strong>39. Hbr 12:28–29:</strong> „miejmy łaskę, przez którą możemy służyć Bogu tak, jak mu się to podoba, z czcią i bojaźnią. Nasz Bóg bowiem jest ogniem trawiącym” — bezpośrednie echo Kpł 10!</p>
            <p><strong>40. Ga 3:13; 2 Kor 5:21:</strong> Dlaczego ogień świętości nie pochłania dziś skruszonego grzesznika? Bo Jezus Chrystus wziął na krzyżu żar Bożego sądu w nasze miejsce!</p>
            <p><strong>41. Hbr 7:26–27; Hbr 9:14:</strong> W przeciwieństwie do synów Aarona, Jezus był bezgrzeszny i posłuszny Ojcu aż do końca, ofiarując siebie przez Ducha wiecznego.</p>
            <p><strong>42. 1 P 2:5, 9:</strong> W Chrystusie cały Kościół stanowi „święte i królewskie kapłaństwo”, powołane do składania duchowych ofiar przyjemnych Bogu.</p>
            <p><strong>43. Ef 5:18:</strong> Nakaz trzeźwości kapłańskiej z Kpł 10:9 spełnia się w wezwaniu: „nie upijajcie się winem... ale bądźcie napełnieni Duchem”!</p>
            <p><strong>44. 1 P 1:15–16:</strong> Boże wezwanie do świętości obejmuje całe postępowanie ucznia Chrystusa, nie tylko niedzielną godzinę modlitwy.</p>
            <p><strong>45. Rz 12:1–2:</strong> W tę grudniową sobotę służmy Bogu trzeźwo, czysto i posłusznie Jego Słowu, strzegąc wyraźnej granicy między świętym a pospolitym!</p>
          </div>
        </div>
        </div>
      </section>

      <!-- ── JEZUS W CENTRUM ── -->`
);

html = html.replace(
  /(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Jezus Chrystus — Posłuszny Arcykapłan, Ogień Łaski i Cześć w Duchu i w Prawdzie
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            <strong>1. Jezus Chrystus — Arcykapłan Doskonale Posłuszny Ojcu (Kpł 10:1–3; J 8:29):</strong> Nadab i Abihu wnieśli obcy ogień bez nakazu Boga, natomiast Jezus zawsze czynił to, co się podoba Ojcu, i nigdy nie szukał własnej chwały.
          </p>
          <p>
            <strong>2. Jezus Chrystus — Ten, Który Przyjął Ogień Sądu za Nas (Kpł 10:2; Iz 53:5; 2 Kor 5:21):</strong> Na Golgocie Chrystus wziął na siebie żar Bożej sprawiedliwości przeciw grzechowi, abyśmy mogli zbliżać się do świętego Boga bezpiecznie i w pokoju!
          </p>
          <p>
            <strong>3. Jezus Chrystus — Nauczyciel Oddawania Czci w Duchu i w Prawdzie (Kpł 10:1, 10–11; J 4:23–24; Mt 15:8–9):</strong> Zbawiciel odrzuca „obcy ogień” ludzkich tradycji i zaprasza nasze serce do prawdziwej czci zakorzenionej w Jego Słowu.
          </p>
          <p>
            <strong>4. Jezus Chrystus — Pośrednik Noszący Nieprawość Ludu (Kpł 10:17; 1 P 2:24):</strong> Kapłani mieli nosić nieprawość Izraela symbolicznie przy ołtarzu; Chrystus naprawdę poniósł nasze grzechy w swoim ciele na krzyżu.
          </p>
          <p>
            <strong>5. Jezus Chrystus — Dawca Trzeźwości Ducha Świętego (Kpł 10:9–10; Ef 5:18; 1 P 5:8):</strong> Zamiast duchowego otępienia obdarza wierzących trzeźwym umysłem i mądrością do rozróżniania między świętym a pospolitym.
          </p>
          <p>
            <strong>6. Jezus Chrystus — Arcykapłan Rozumiejący Złamane Serce (Kpł 10:19–20; Hbr 4:15):</strong> Jak Mojżesz uznał ból sumienia Aarona, tak Jezus współczuje naszym słabościom i przyjmuje szczere serce ponad pusty formalizm w tę grudniową sobotę!
          </p>
          <div class="pt-2">
            <a href="/mojabiblia?book=LEV&chapter=10" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]">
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
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 10:1 → Kpł 16:12; Lb 3:4 (Obcy ogień)</strong>: Skąd miał pochodzić prawowity ogień do kadzielnicy i jakie były skutki samowoli?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 10:2 → Kpł 9:24; Dz 5:1–11 (Sąd w bliskości Boga)</strong>: Dlaczego ten sam Bóg, który błogosławi posłuszeństwo, osądza obłudę w kościele?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 10:3 → Ez 36:23; Ps 46:11 (Będę uświęcony i milczenie)</strong>: Co znaczy, że Bóg jest uświęcony w tych, którzy są blisko Niego?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 10:6–7 → Mt 8:21–22; Łk 9:60 (Namaszczenie ponad żałobą)</strong>: Kiedy wierność Bożemu powołaniu staje ponad ludzkimi obrzędami?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 10:9 → Prz 31:4–5; 1 Tm 3:2–3; Ef 5:18 (Trzeźwość sługi)</strong>: Dlaczego jasność i trzeźwość umysłu są warunkiem mądrej służby?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 10:10 → Ez 22:26; Ez 44:23 (Rozróżniać święte i pospolite)</strong>: Co się dzieje, gdy przywódcy przestają oddzielać święte od pospolitego?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 10:11 → Pwt 33:10; 2 Tm 4:2 (Nauczać wszystkich ustaw)</strong>: Dlaczego sługa Boży ma przekazywać całe Słowo bez skracania?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 10:14 → Lb 18:11; Kpł 7:31–34 (Część dla synów i córek)</strong>: Jak Bóg troszczy się o całą rodzinę swoich sług?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 10:17 → Iz 53:4–6; 1 P 2:24 (Noszenie nieprawości ludu)</strong>: Jak służba kapłańska wskazuje na zastępczą ofiarę Jezusa Chrystusa?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 10:19–20 → Oz 6:6; Mt 12:7 (Sumienie nad formalizmem)</strong>: Kiedy szczere serce przed Bogiem waży więcej niż martwa litera obrzędu?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 10:1–3 → J 4:23–24; Mt 15:8–9 (Prawdziwi czciciele)</strong>: Na czym polega oddawanie czci Bogu „w duchu i w prawdzie”?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 10:1–20 → Hbr 12:28–29; 1 P 1:15–16 (Cześć i bojaźń Boża)</strong>: Jak łączyć radość łaski ze świętą bojaźnią w tę sobotę?</div>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          8 Prawd z Dnia 80 — świętość bliskości, trzeźwość i rozróżnianie — co zmienia się w moim patrzeniu
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. Gorliwość bez posłuszeństwa Słowu Bożemu jest „obcym ogniem”, a nie prawdziwą służbą Bogu (Kpł 10:1).</strong></p>
          <p>• <strong>2. Im bliżej Boga stoję w modlitwie, rodzinie i wspólnocie, tym bardziej Bóg ma być we mnie uświęcony (Kpł 10:3).</strong></p>
          <p>• <strong>3. W bolesnych chwilach potrafię zamilknąć z pokorą przed Bogiem zamiast wybuchnąć buntem (Kpł 10:3).</strong></p>
          <p>• <strong>4. Nie pozwalam, aby prywatne nastroje czy presja świata oderwały mnie od wierności powołaniu (Kpł 10:7).</strong></p>
          <p>• <strong>5. Strzegę trzeźwości umysłu i serca, unikając wszystkiego, co otępia moją czujność duchową (Kpł 10:9; Ef 5:18).</strong></p>
          <p>• <strong>6. Odważnie rozróżniam w codziennym życiu to, co święte, od tego, co pospolite i nieczyste (Kpł 10:10).</strong></p>
          <p>• <strong>7. Przyjmuję całe Słowo Boże, nie wycinając z niego wersetów o świętości i bojaźni Bożej (Kpł 10:11; Hbr 12:28–29).</strong></p>
          <p>• <strong>8. W Jezusie Chrystusie łączę szczerą prawdę serca z pokorną czcią przed Bogiem w tę grudniową sobotę (Kpł 10:19–20; J 4:24)!</strong></p>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Refleksja Osobista — Spójrz w Światło Słowa (${READING})
        </h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Czy w Twoim życiu duchowym pojawiły się zwyczaje przyjęte „po swojemu”, bez zakorzenienia w Słowie Bożym (Kpł 10:1)?</p>
          <p>2. Czy ludzie wokół Ciebie widzą w Twojej postawie, że Bóg jest dla Ciebie naprawdę święty i godny czci (Kpł 10:3)?</p>
          <p>3. Jak reagujesz w chwilach niezrozumiałego bólu lub straty: czy umiesz jak Aaron zamilknąć z ufnością przed Bogiem (Kpł 10:3)?</p>
          <p>4. Co dziś najbardziej próbuje zamroczyć Twoją duchową trzeźwość i jasność decyzji (Kpł 10:9; Ef 5:18)?</p>
          <p>5. W jakiej konkretnej dziedzinie — rozmowach, rozrywce, finansach czy czasie sobotnim — musisz znów wyraźnie oddzielić święte od pospolitego (Kpł 10:10)?</p>
          <p>6. Czy w swojej rodzinie lub otoczeniu przekazujesz pełną prawdę Bożego Słowa, czy tylko wygodne półprawdy (Kpł 10:11)?</p>
          <p>7. Czy Twoja modlitwa i służba są szczere przed Bogiem (Kpł 10:19), czy bywają tylko mechanicznym nawykiem?</p>
          <p>8. Czy dziękujesz dziś Jezusowi za to, że wziął na siebie ogień sądu na krzyżu, abyś mógł służyć Ojcu z wdzięcznością, czcią i bojaźnią (Hbr 12:28–29)?</p>
        </div>
      $2`
);

html = html.replace(/20 Pytań z Kpł 9 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Kpł 10 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Kpł 9/g, `Po przeczytaniu Kpł 10`);

html = html.replace(
  /(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Odrzucam „Obcy Ogień” i Służę Bogu Trzeźwo w Duchu i w Prawdzie!
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            Dziesiąty rozdział Księgi Kapłańskiej uczy nas bezcennej lekcji: Bóg nie potrzebuje naszego „obcego ognia” samowoli, improwizacji ani duchowego zamroczenia. Bóg szuka ludzi trzeźwych, pokornych i wiernych Jego Słowu, którzy w Jezusie Chrystusie służą Mu z czcią i bojaźnią!
          </p>
          <p>
            Podejmij dziś osobistą decyzję w tę grudniową sobotę: zbadaj serce w świetle Słowa, odrzuć każdy „obcy ogień” rutyny i samowoli oraz oddaj Bogu cześć w duchu i w prawdzie!
          </p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">
              „Panie Jezu Chryste, mój święty Arcykapłanie! Dziękuję Ci, że na krzyżu Golgoty przyjąłeś ogień sądu za moje grzechy, abym dziś miał przystęp do Ojca w pokoju. W tę sobotę wyrzekam się wszelkiego „obcego ognia” samowoli i rutyny. Postanawiam służyć Ci z trzeźwym umysłem, z czcią i bojaźnią Bożą oraz jasno rozróżniać między tym, co święte, a tym, co pospolite w moim domu i pracy!”
            </p>
          </div>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Modlitwa o Świętą Cześć, Trzeźwość Ducha i Czyste Uwielbienie Ojca
        </h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          <p>
            Święty i sprawiedliwy Boże, który jesteś ogniem trawiącym! Dziękujemy Ci za wstrząsające, lecz pełne miłości ostrzeżenie z dziesiątego rozdziału Księgi Kapłańskiej, które chroni nasze serca przed lekkomyślnością i pychą w Twojej obecności.
          </p>
          <p>
            Przepraszamy Cię za każdy raz, gdy próbowaliśmy przybliżać się do Ciebie na własnych warunkach, mieszając to, co święte, z tym, co pospolite, albo pełniąc służbę z rutyny bez bojaźni Bożej.
          </p>
          <p>
            Panie Jezu Chryste, napełnij nas dziś trzeźwością Ducha Świętego, daj nam światło do mądrego rozróżniania dobra i zła i prowadź nasze rodziny w tę sobotę do czystego uwielbienia Ojca w duchu i w prawdzie. Amen!
          </p>
        </div>
      $2`
);
html = html.replace(/<span>Modlitwa na 18 grudnia<\/span>/g, `<span>Modlitwa na 19 grudnia</span>`);

html = html.replace(
  /(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/,
  `$1<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>1. Przeczytaj cały rozdział Kpł 10:1–20 w przekładzie UBG i zapamiętaj werset Kpł 10:3 o uświęceniu Boga w tych, którzy zbliżają się do Niego.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>2. Przeczytaj Hbr 12:28–29, J 4:23–24, Mt 15:8–9, Ef 5:18 oraz 1 P 1:15–16, łącząc przestrogę Kpł 10 z łaską i czcią w Chrystusie.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>3. Zrób dziś 5-minutowy rachunek sumienia: w której jednej sprawie kierowałeś się ostatnio własnym przyzwyczajeniem zamiast Słowa Bożego (Kpł 10:1)?</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>4. Zadbaj o trzeźwość umysłu i serca: odłóż dziś na godzinę rozpraszacze i spędź ten czas w ciszy przed Bogiem oraz z rodziną (Kpł 10:9; Ef 5:18).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>5. Nazwij w swoim zapisie jedną konkretną granicę między tym, co święte, a tym, co pospolite, której chcesz od dziś świadomie strzec (Kpł 10:10).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>6. Podziel się z jedną bliską osobą wersetem Hbr 12:28–29 lub myślą przewodnią z Dnia 80, zachęcając ją do wierności Słowu Bożemu.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 10 i oznacz Dzień 80 jako ukończony w Akademii Biblijnej.</span>
          </label>
        $2`
);

html = html.replace(
  /<section class="p-6 rounded-2xl bg-\[#0E121A\][\s\S]*?id="jutro"[\s\S]*?<\/section>/,
  `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
      <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
        JUTRO — 20 GRUDNIA
      </div>
      <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
        DZIEŃ 81 — CZYSTE I NIECZYSTE — BĄDŹCIE ŚWIĘTYMI, BO JA JESTEM ŚWIĘTY (Kpł 11:1–47)
      </h3>
      <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4">
        Dzień 81: Jutro praktyczne rozwinięcie rozróżniania w codziennym życiu: prawo o czystym i nieczystym, ochrona domu oraz wezwanie „Bądźcie świętymi, bo Ja jestem święty” (Kpł 11:1–47; 1 P 1:15–16).
      </p>
      <div class="flex items-center gap-3 flex-wrap">
        <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
          <span>Dostępne od północy (20 grudnia 2026)</span>
        </span>
        <a href="/akademia/kurscodzienny" class="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-amber-300 hover:text-white text-xs font-bold transition min-h-[44px] flex items-center">
          ← Wróć do spisu kursu
        </a>
      </div>
    </section>`
);

const quizData80 = `// ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 10:1–20) ──\n    const QUIZ_DATA = ${JSON.stringify(quizItems.map(({ q, a, c }) => ({ q, a, c })), null, 6)};`;
html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData80);
html = html.replace(/Doskonale! Znasz na wskroś 9\. rozdział Księgi Kapłańskiej!/g, `Doskonale! Znasz na wskroś 10. rozdział Księgi Kapłańskiej!`);
html = html.replace(/kc_day79_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day79'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay79/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 79 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 79 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(
  /new SpeechSynthesisUtterance\("[^"]+"\)/,
  `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Kapłańska 10:3.")`
);
html = html.replace(/Dzień 79/g, `Dzień ${DAY_NUM}`);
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
        opis: 'Po ogniu błogosławieństwa przychodzi przestroga: Nadab i Abihu składają „obcy ogień”, a Bóg uczy rozróżniać między tym, co święte, a tym, co pospolite (Kpł 10:1–20)',
      },
      szukaj: {
        opis: 'Kurs Codzienny Pisma Świętego — Dzień 80 (19 grudnia 2026). Księga Kapłańska 10:1–20: Obcy ogień Nadaba i Abihu, uświęcenie w bliskości Boga oraz rozróżnianie świętości i pospolitości.',
        tagi: ['lekcja 80', 'obcy ogień', 'nadab i abihu', 'świętość służby', 'kpł 10', 'księga kapłańska', 'ubg'],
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

console.log('🎉 Wygenerowano kompletny pakiet Dnia 80 (DOCX, pakiet 5 wersji, 4 Clean URLs, kolejka 2026-12-19)!');
