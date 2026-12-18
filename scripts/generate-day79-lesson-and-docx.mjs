#!/usr/bin/env node
/**
 * Generator Dnia 79 Kursu Codziennego „Z Biblią za Pan Brat” (18 grudnia 2026 r., Piątek)
 * KSIĘGA KAPŁAŃSKA — Rozdział 9 (Kpł 9:1–24, UBG-2025)
 *
 * Generuje komplet materiałów według Wytycznych GPT (12 sekcji, 45 pkt egzegetycznych,
 * chrystocentryzm, studium porównawcze, 20 pytań quizu z odpowiedziami, decyzja, modlitwa, 7 zadań)
 * oraz Standardu Antigravity (pakiet 5 wersji rozważań, DOCX na Google Drive, Pulpit i do kolejki,
 * 4 ścieżki Clean URLs w Akademii oraz paczka bufora kolejka-publikacji/kurs-codzienny/2026-12-18/).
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
const DAY_NUM = 79;
const PREV_DAY = 78;
const NEXT_DAY = 80;
const DATE_STR = '2026-12-18';
const DATE_FORMATTED = '18 GRUDNIA 2026 R. (PIĄTEK)';
const DATE_SHORT_UPPER = '18 GRUDNIA 2026 • PIĄTEK';
const BOOK = 'KSIĘGA KAPŁAŃSKA';
const READING = 'Kpł 9:1–24';
const TITLE = 'PIERWSZA SŁUŻBA ÓSMEGO DNIA, CHWAŁA PANA I OGIEŃ Z NIEBA NA OŁTARZ';
const SUBTITLE =
  'Po siedmiu dniach konsekracji następuje dzień działania: ofiary za kapłanów i za lud, podwójne błogosławieństwo oraz ogień sprzed PANA zapalający służbę uwielbienia (Kpł 9:1–24)';
const MEMORY_REF = 'Księga Kapłańska 9:24 (UBG)';
const MEMORY_VERSE_QUOTE =
  'I wyszedł ogień sprzed PANA, i strawił na ołtarzu ofiarę całopalną oraz tłuszcz. A gdy cały lud to ujrzał, krzyknął z radości i upadł na twarz.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'Dziewiąty rozdział Księgi Kapłańskiej ukazuje przejście od siedmiodniowego przygotowania do pierwszego dnia publicznej posługi: „ósmego dnia” Aaron najpierw składa ofiarę za własne grzechy (Kpł 9:7–11), a dopiero potem wstawia się za Izraelem przez ofiary za grzech, całopalenie, ofiarę pokarmową i pojednawczą (w. 15–21). Gdy Mojżesz i Aaron błogosławią lud, Bóg odpowiada widzialnym znakiem: ukazuje się chwała PANA, a ogień sprzed PANA trawi ofiarę na ołtarzu, budząc okrzyk radości i głęboką cześć całego zgromadzenia (w. 23–24). W Nowym Testamencie nasz bezgrzeszny Arcykapłan Jezus Chrystus wszedł raz do samego nieba przez własną krew (Hbr 9:11–14, 24–28), błogosławi Kościół, a w naszych sercach zapala ogień Ducha Świętego, abyśmy składali własne życie jako „ofiarę żywą, świętą, przyjemną Bogu” (Rz 12:1)!';

const IMG_FILENAME = 'kc_day_79_chwala_pana_i_ogien_na_oltarzu.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2026) — Księga Kapłańska 9:1–24 (UBG)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const lev09 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bible/ubg-2025/LEV-009.json'), 'utf8'));
if (!lev09.verses || lev09.verses.length !== 24) {
  throw new Error(`Nieoczekiwana liczba wersetów w LEV-009.json: ${lev09.verses?.length}`);
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const buildVersesParagraphsHtml = () =>
  lev09.verses
    .map((v) => `          <p><sup class="text-amber-400 font-bold mr-1">${v.number}</sup>${escapeHtml(v.text.trim())}</p>`)
    .join('\n');

// ── WERSJA 1 (TTS): ZERO CYFR, ZERO ZNAKÓW MARKDOWNOWYCH ──
const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Siedemdziesiąty Dziewiąty

Czy wiesz, co dokładnie dzieje się wtedy, gdy po siedmiu dniach cichego czekania przychodzi wreszcie ósmy dzień i człowiek z wiarą wykonuje krok po kroku to, co powiedział Bóg?

Zatrzymaj się na chwilę w ten piątkowy poranek, osiemnastego grudnia dwa tysiące dwudziestego szóstego roku. Po całym tygodniu pracy, obowiązków i różnych napięć często pytamy, czy nasza codzienna wierność naprawdę ma znaczenie i czy Bóg jeszcze odpowiada żywym ogniem na zwykłe ludzkie posłuszeństwo. Tato, dlaczego w dziewiątym rozdziale Księgi Kapłańskiej każesz Aaronowi najpierw oczyścić samego siebie przy ołtarzu, a dopiero potem podnieść ręce nad ludem i posyłasz swój ogień z nieba dopiero po posłusznym dopełnieniu całej służby?

Dziewiąty rozdział Księgi Kapłańskiej otwiera przed nami wielką kulminację pierwszego etapu księgi! Po siedmiu dniach milczącej straży przy wejściu do Namiotu Zgromadzenia nadchodzi ósmy dzień, początek publicznej służby kapłańskiej. Już w czwartym i szóstym wersecie Mojżesz przekazuje Izraelowi obietnicę, od której drży serce: dziś PAN wam się ukaże, i ukaże się wam chwała PANA! Jednak porządek Boży jest niezwykle trzeźwy i pokorny. W siódmym wersecie Mojżesz mówi do Aarona: zbliż się do ołtarza i złóż najpierw swoją ofiarę za grzech i swoje całopalenie, dokonując przebłagania za siebie, a dopiero potem złóż ofiarę za lud! Aaron z pomocą swoich synów zabija cielca za siebie, maże krwią rogi ołtarza i składa barana całopalenia. Następnie przystępuje do ofiar za cały Izrael: składa kozła za grzech, jednoroczne całopalenie, garść ofiary pokarmowej z oliwą obok porannej ofiary oraz wołu i barana na ofiary pojednawcze, kołysząc mostki i prawą łopatkę przed obliczem Boga. Gdy wszystko zostało wykonane dokładnie według Słowa, Aaron podnosi ręce ku ludowi i błogosławi go w dwudziestym drugim wersecie. Następnie Mojżesz i Aaron razem wchodzą do Namiotu Zgromadzenia, wychodzą i wspólnie błogosławią zgromadzenie w dwudziestym trzecim wersecie. Wtedy rozsuwają się zasłony codzienności: chwała PANA ukazuje się całemu ludowi, a sprzed oblicza PANA wychodzi ogień i trawi na ołtarzu ofiarę całopalną oraz tłuszcz! W jednej chwili cały Izrael krzyczy z radości i upada na twarz w świętej czci!

Psychologia dojrzałej służby potwierdza tę kolejność: nikt nie uniesie ciężaru pomagania innym, jeśli sam najpierw nie przyjdzie po łaskę i oczyszczenie; a prawdziwa radość rodzi się tam, gdzie znika ludzkie udawanie i zostaje samo posłuszeństwo.

Prawda Nowego Testamentu rozświetla ten ósmy dzień osobą Jezusa Chrystusa! W dziewiątym rozdziale Listu do Hebrajczyków czytamy, że nasz bezgrzeszny Arcykapłan nie musiał składać ofiar za własne grzechy jak Aaron. Przez Ducha wiecznego Jezus ofiarował Bogu samego siebie bez skazy, aby oczyścić nasze sumienie z martwych uczynków do służby Bogu żywemu! Wstępując do nieba podniósł ręce i błogosławił uczniów, a w dniu Pięćdziesiątnicy zesłał ogień Ducha Świętego, abyś Ty i ja w dwunastym rozdziale Listu do Rzymian w pierwszym wersecie składali swoje ciała jako ofiarę żywą, świętą i miłą Bogu!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„I wyszedł ogień sprzed PANA, i strawił na ołtarzu ofiarę całopalną oraz tłuszcz. A gdy cały lud to ujrzał, krzyknął z radości i upadł na twarz.” (Księga Kapłańska, rozdział dziewiąty, werset dwudziesty czwarty, UBG)

Zadanie Taktyczne:
Przeczytaj dziś spokojnie cały dziewiąty rozdział Księgi Kapłańskiej razem z dziewiątym rozdziałem Listu do Hebrajczyków wersetami od jedenastego do czternastego oraz dwudziestym czwartym rozdziałem Ewangelii Łukasza wersetem pięćdziesiątym. Zanim zaczniesz dziś działać dla innych, podziękuj Jezusowi za oczyszczenie własnego serca i sumienia Jego krwią, a potem pobłogosław przynajmniej jedną osobę w swoim domu lub pracy dobrym słowem pokoju.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Ojcze chwały i świętego ognia, dziękuję Ci za ósmy dzień w dziewiątym rozdziale Księgi Kapłańskiej, który leczy serce z religijnej pychy i pokazuje, że Twoje błogosławieństwo płynie na drogę wiernego posłuszeństwa! Panie Jezu Chryste, nasz bezgrzeszny Arcykapłanie, Ty nie potrzebowałeś ofiary za własny grzech, lecz złożyłeś samego siebie za nas raz na zawsze, by oczyścić nasze sumienia. Ześlij dziś świeży ogień Ducha Świętego na mój dom, moje relacje i całą moją pracę w ten piątek, abym wielbił Cię z radością i w pokornej czci. Tobie chwała na wieki. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Zbuduj dziś swoje życie według wiernego wzoru Pisma Świętego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się światłem Ewangelii z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech chwała PANA rozjaśni ten piątek nad Twoją głową, niech podniesione ręce Jezusa Chrystusa otoczą Twój dom pokojem, a święty ogień Ducha napełni Twoje serce wdzięcznością i radością. Dobrego dnia! Podaj dalej.`;

if (/\d/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera cyfry!');
}
if (/[*_#`]/.test(v1TtsText)) {
  throw new Error('BŁĄD STANDARDU TTS: Wersja 1 zawiera znaki Markdown!');
}

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 79 (18 grudnia 2026 r., Piątek)
📖 Księga Kapłańska 9:1–24: Pierwsza Służba Ósmego Dnia, Chwała PANA i Ogień z Nieba na Ołtarz

Po siedmiu dniach milczącej konsekracji nadchodzi „ósmy dzień” — początek publicznej posługi i ogień sprzed PANA zstępujący na ołtarz!

W 79. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) otwieramy 9. rozdział Księgi Kapłańskiej (Kpł 9:1–24: https://polskieradio.cc/mojabiblia?book=LEV&chapter=9). Zobacz porządek Bożej służby:
1️⃣ Najpierw pokora pośrednika (Kpł 9:7–14): zanim Aaron wstawi się za ludem, sam składa ofiarę za własny grzech i całopalenie — w przeciwieństwie do naszego bezgrzeszego Arcykapłana Jezusa Chrystusa, który raz na zawsze ofiarował samego siebie (Hbr 9:11–14)!
2️⃣ Ofiary za Izrael i podwójne błogosławieństwo (Kpł 9:15–23): po złożeniu ofiar ludu Aaron podnosi ręce ku zgromadzeniu, a następnie wspólnie z Mojżeszem wychodzi z Namiotu Zgromadzenia, aby pobłogosławić naród (por. Łk 24:50).
3️⃣ Chwała PANA i ogień sprzed PANA (Kpł 9:23–24): Bóg odpowiada widzialnym ogniem trawiącym całopalenie, a cały lud reaguje równocześnie okrzykiem radości i pokornym upadkiem na twarz (por. Dz 2:3–4; Rz 12:1)!

Jezus mówi dziś do Ciebie:
• „I wyszedł ogień sprzed PANA, i strawił na ołtarzu ofiarę całopalną oraz tłuszcz. A gdy cały lud to ujrzał, krzyknął z radości i upadł na twarz.” (Kpł 9:24, UBG)
• „To o ileż bardziej krew Chrystusa, który przez Ducha wiecznego ofiarował Bogu samego siebie bez skazy, oczyści wasze sumienie z martwych uczynków, by służyć Bogu żywemu?” (Hbr 9:14, UBG)

Zadanie Taktyczne:
• Czytaj: Kpł 9:1–24 oraz Hbr 9:11–14, Łk 24:50 i Rz 12:1–2.
• Wierz: Tam, gdzie jest posłuszeństwo Słowu i ofiara Jezusa w centrum, Bóg sam zapala ołtarz swoją obecnością.
• Działaj: Przyjdź najpierw sam po oczyszczenie i łaskę Chrystusa, a potem pobłogosław dziś jedną osobę pokojem i dobrym słowem.

Studiuj pełny tekst UBG, 10 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-79

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 79 (Kpł 9:24/Hbr 9:14): Bóg zapala posłuszny ołtarz swoją chwałą — złóż Mu dziś siebie jako żywą ofiarę! Czytaj Kpł 9: polskieradio.cc/akademia/kurscodzienny/dzien-79`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Nowoczesne, eleganckie studio Christian Culture TV w głębokiej czerni (#000000) i szlachetnym złocie Champagne Gold (#C4A35A / #D4AF37). Na wielkoformatowym ekranie za prowadzącymi dziedziniec Namiotu Zgromadzenia o wschodzie słońca ósmego dnia: Mojżesz i Aaron z podniesionymi rękami w błogosławieństwie przed brązowym ołtarzem, z nieba zstępuje jasny, czysty słup ognia PANA w obłoku kadzidła, a zgromadzony lud Izraela pada na twarz w pełnym zachwytu uwielbieniu. Tytuł na ekranie: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 79: PIERWSZA SŁUŻBA ÓSMEGO DNIA, CHWAŁA PANA I OGIEŃ Z NIEBA NA OŁTARZ (KPŁ 9:1–24)”.

[INTRO: OD SIEDMIU DNI STRAŻY DO ÓSMEGO DNIA CHWAŁY]
Noemi: Błogosławionego piątkowego poranka! Witamy serdecznie wszystkich widzów Christian Culture TV w siedemdziesiątym dziewiątym dniu naszego kursu „Z Biblią za Pan Brat”! Wczoraj w ósmym rozdziale Księgi Kapłańskiej towarzyszyliśmy Aaronowi i jego synom podczas obmycia, namaszczenia oliwą i siedmiu dni wiernej straży przed PANEM. Dziś otwieramy rozdział dziewiąty — nadchodzi „ósmy dzień”, pierwszy dzień żywej służby i wielkie objawienie chwały PANA!
Sara: Witaj Noemi, witamy Was wszystkich! Już pierwsze sześć wersetów Kpł 9 stawia przed nami poruszającą obietnicę: dwukrotnie — w wersetach czwartym i szóstym — Mojżesz mówi całemu zgromadzeniu: „bo dziś PAN wam się ukaże” i „ukaże się wam chwała PANA”! Bóg nigdy nie zostawia posłusznego oczekiwania bez odpowiedzi!

[ANALIZA PROBLEMOWA: NAJPIERW POKORA KAPŁANA, POTEM BŁOGOSŁAWIEŃSTWO I OGIEŃ (*KAWOD* I *ESZ*)]
Noemi: Zatrzymajmy się na kolejności z wersetu siódmego, bo jest ona niezwykle uzdrawiająca dla każdego przywódcy i rodzica: „Zbliż się do ołtarza i złóż swoją ofiarę za grzech i swoje całopalenie, i dokonaj przebłagania za siebie i lud”. Aaron nie staje przed Izraelem jako człowiek bezbłędny! Najpierw sam podchodzi z cielcem za własny grzech (w. 8–14), a dopiero potem wstawia się za całym narodem przez kozła za grzech, całopalenie, garść ofiary pokarmowej i ofiary pojednawcze (w. 15–21)!
Sara: A zobaczmy finał w wersetach dwudziestym drugim do dwudziestego czwartego! Najpierw Aaron podnosi ręce w stronę ludu i błogosławi go (w. 22). Potem Mojżesz i Aaron wchodzą razem do Namiotu Zgromadzenia, wychodzą i ponownie błogosławią lud (w. 23). I wtedy ukazuje się chwała PANA (*kawod*, H3519), a sprzed PANA wychodzi ogień (*esz*, H0784) i trawi ofiarę na ołtarzu!
Noemi: A reakcja całego ludu w wersecie dwudziestym czwartym jest dwutorowa: „krzyknął z radości (*ranan*, H7442) i upadł na twarz”! Prawdziwe spotkanie z Bogiem zawsze rodzi jednocześnie wielką radość i najgłębszą pokorę!

[SŁOWO ROZKAZU: JEZUS CHRYSTUS — BEZGRZESZNY ARCYKAPŁAN I OGIEŃ DUCHA]
Sara: W dziewiątym rozdziale Listu do Hebrajczyków (Hbr 9:11–14) widzimy, jak Jezus Chrystus wypełnia Kpł 9 i nieskończenie je przewyższa! Jezus nie potrzebował cielca za własny grzech. Przez Ducha wiecznego ofiarował Bogu samego siebie bez skazy, aby oczyścić nasze sumienie z martwych uczynków do służby Bogu żywemu!
Noemi: I tak jak Aaron podniósł ręce w błogosławieństwie przed zstąpieniem ognia, tak Jezus w Łk 24:50 podniósł ręce nad uczniami podczas Wniebowstąpienia, a w dniu Pięćdziesiątnicy (Dz 2:3–4) posłał ogień Ducha Świętego, aby nasze życie stało się „ofiarą żywą, świętą, przyjemną Bogu” (Rz 12:1)!

[ZADANIE TAKTYCZNE: CZYTAJ, WIERZ, DZIAŁAJ]
Noemi: Jak przeżyć dziewiąty rozdział Księgi Kapłańskiej w ten piątek?
• Czytaj: cały rozdział Kpł 9:1–24 oraz Hbr 9:11–14, Łk 24:50 i Rz 12:1–2.
• Wierz: Bóg dotrzymuje obietnicy spotkania i sam zapala ołtarz tam, gdzie posłuszeństwo idzie w parze z wiarą w ofiarę Chrystusa!
• Działaj: przyjdź najpierw sam pod krzyż po świeże oczyszczenie sumienia, a potem wypowiedz dziś słowo błogosławieństwa i pokoju nad bliską osobą!

[MANIFEST: MODLITWA BOJOWA]
Sara: Módlmy się wspólnie! Panie chwały i świętego ognia, dziękujemy Ci za ósmy dzień z Księgi Kapłańskiej, który leczy nas z pychy i uczy pokornego stania przed Twoim ołtarzem!
Noemi: Panie Jezu Chryste, nasz bezgrzeszny Arcykapłanie! Dziękujemy za Twoją krew oczyszczającą nasze sumienia raz na zawsze. Ześlij świeży ogień Ducha Świętego na nasze domy, pracę i zbory w ten piątek, abyśmy wielbili Cię z radością i upadali przed Tobą w szczerej czci! W imieniu Jezusa. Amen!

[OUTRO: BŁOGOSŁAWIEŃSTWO I WZROST]
Sara: Niech ten grudniowy piątek rozbłyśnie nad Wami blaskiem chwały PANA, pokojem błogosławiących rąk Jezusa i żarem Jego Ducha!
Noemi: Czytaj, wierz, działaj. Dla Jezusa! A już jutro w osiemdziesiątym dniu naszego kursu otworzymy dziesiąty rozdział Księgi Kapłańskiej o wstrząsającym ostrzeżeniu przed „obcym ogniem” Nadaba i Abihu oraz o świętości służby przed PANEM!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: ÓSMY DZIEŃ SŁUŻBY, CHWAŁA PANA (*KAWOD*) I OGIEŃ SPRZED OBLICZA BOGA — KSIĘGA KAPŁAŃSKA 9
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 18 grudnia 2026 r.

Dziewiąty rozdział Księgi Kapłańskiej (Kpł 9:1–24) dokumentuje inauguracyjny „ósmy dzień” publicznej służby Aarona i jego synów bezpośrednio po siedmiodniowym okresie konsekracji (Kpł 8:33–35). Tekst łączy surową uczciwość w sprawie słabości samych pośredników, precyzyjną liturgię czterech głównych ofiar za lud oraz nadprzyrodzoną teofanię chwały PANA i ognia zstępującego na ołtarz (Kpł 9:23–24). W teologii Listu do Hebrajczyków (Hbr 9:11–14) scena ta stanowi bezpośrednie tło dla ukazania jednorazowej, bezgrzesznej ofiary Jezusa Chrystusa.

1. Obietnica ósmego dnia i kolejność oczyszczenia samego pośrednika (Kpł 9:1–14)
> „Zbliż się do ołtarza i złóż swoją ofiarę za grzech i swoje całopalenie, i dokonaj przebłagania za siebie i lud.” — Księga Kapłańska 9:7 (UBG)

Inauguracja posługi zaczyna się „ósmego dnia” — w biblijnej symbolice liczbie nowego początku po pełnym siedmiodniowym cyklu. Mojżesz wzywa Aarona, jego synów i starszych Izraela, zapowiadając dwukrotnie cel zgromadzenia: objawienie się chwały PANA (*kawod*, Strong H3519; Kpł 9:4, 6). Zanim jednak Aaron wstawi się za narodem, musi złożyć młodego cielca na ofiarę za grzech (*chattat*, H2403) i barana na całopalenie (*olah*, H5930) za samego siebie (Kpł 9:2, 7–14). Pismo wyklucza w ten sposób duchowy elitaryzm: ziemski pośrednik stoi na równi z ludem w potrzebie przebłagania (por. Hbr 5:1–3).

2. Służba za Izrael, podwójne błogosławieństwo i teofania ognia (Kpł 9:15–24)
> „I wyszedł ogień sprzed PANA, i strawił na ołtarzu ofiarę całopalną oraz tłuszcz. A gdy cały lud to ujrzał, krzyknął z radości i upadł na twarz.” — Księga Kapłańska 9:24 (UBG)

W drugiej części dnia Aaron składa komplet ofiar w imieniu całego zgromadzenia: kozła na ofiarę za grzech, całopalenie, garść ofiary pokarmowej (*mincha*, H4503) obok porannego całopalenia oraz wołu i barana na ofiary pojednawcze (*szelamim*, H8002), których mostki i prawą łopatkę kołysze jako *tenufah* (H8573) przed PANEM (Kpł 9:15–21). Po zejściu od ołtarza Aaron podnosi ręce i błogosławi (*barak*, H1288) lud (w. 22), a następnie wspólnie z Mojżeszem wchodzi do Namiotu Zgromadzenia, po czym obaj wychodzą i błogosławią Izraela (w. 23). Odpowiedzią Boga na wierne posłuszeństwo jest widzialne objawienie chwały PANA oraz ogień (*esz*, H0784) wychodzący sprzed PANA, który trawi ofiarę na ołtarzu. Zgromadzenie odpowiada równoczesnym okrzykiem radości (*ranan*, H7442) i pokornym upadkiem na twarz (w. 24).

3. Przejście od cienia Kpł 9 do rzeczywistości Hbr 9 i Pięćdziesiątnicy
> „To o ileż bardziej krew Chrystusa, który przez Ducha wiecznego ofiarował Bogu samego siebie bez skazy, oczyści wasze sumienie z martwych uczynków, by służyć Bogu żywemu?” — List do Hebrajczyków 9:14 (UBG)

Nowy Testament kontrastuje powtarzalną służbę Aarona z doskonałością Jezusa Chrystusa (Hbr 9:11–14, 24–28): jako bezgrzeszny Arcykapłan nie potrzebował ofiary za siebie, lecz własną krwią wszedł raz na zawsze do niebieskiego Przybytku. Gest błogosławiących rąk Aarona znajduje swoje dopełnienie we Wniebowstąpieniu Chrystusa (Łk 24:50–51), a zstąpienie ognia na ołtarz zapowiada wylanie ognia Ducha Świętego w dzień Pięćdziesiątnicy (Dz 2:3–4) oraz wezwanie do składania ciał jako „ofiary żywej, świętej, przyjemnej Bogu” (Rz 12:1).

📌 PODSUMOWANIE REDAKCYJNE CCN:
Księga Kapłańska 9:1–24 uczy, że Boży ogień nie zstępuje na duchową improwizację ani pychę, lecz na pokorne, uporządkowane posłuszeństwo Słowu, w którym najpierw sami szukamy przebaczenia pod krzyżem Chrystusa, by potem nieść Jego błogosławieństwo innym.

🌐 Źródła i serwisy pokrewne: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

// ── QUIZ: 20 PYTAŃ Z KPŁ 9:1–24 (100% ZGODNE Z UBG-2025) ──
const quizItems = [
  {
    q: '1. Którego dnia po siedmiu dniach konsekracji rozpoczyna się służba opisana w Kpł 9:1?',
    a: [
      'Pierwszego dnia miesiąca',
      'Ósmego dnia',
      'Czternastego dnia',
      'Po czterdziestu dniach',
    ],
    c: 1,
    note: 'Kpł 9:1 rozpoczyna się w „ósmym dniu” bezpośrednio po siedmiodniowym poświęceniu z Kpł 8:33–35.',
  },
  {
    q: '2. Kogo Mojżesz wezwał na początku dziewiątego rozdziału (Kpł 9:1)?',
    a: [
      'Wyłącznie strażników bramy',
      'Aarona, jego synów i starszych Izraela',
      'Kupców z Egiptu',
      'Jedynie dwunastu zwiadowców',
    ],
    c: 1,
    note: 'Kpł 9:1: „Mojżesz wezwał Aarona, jego synów i starszych Izraela”.',
  },
  {
    q: '3. Co Aaron miał najpierw przygotować dla siebie samego według Kpł 9:2?',
    a: [
      'Siedem gołębi bez skazy',
      'Młodego cielca na ofiarę za grzech i barana na całopalenie, oba bez skazy',
      'Złotą kadzielnicę z mirrą',
      'Kosz przaśnego jęczmienia',
    ],
    c: 1,
    note: 'Kpł 9:2 wskazuje młodego cielca na ofiarę za grzech i barana na całopalenie dla Aarona.',
  },
  {
    q: '4. Jakie ofiary mieli przynieść synowie Izraela na ten uroczysty dzień (Kpł 9:3–4)?',
    a: [
      'Wyłącznie dziesięcinę ze srebra',
      'Kozła na ofiarę za grzech, jednoroczne cielca i barana na całopalenie, wołu i barana na ofiary pojednawcze oraz ofiarę pokarmową z oliwą',
      'Jednego ptaka na całe pokolenie',
      'Same wiązki pszenicy bez ofiar krwawych',
    ],
    c: 1,
    note: 'Kpł 9:3–4 wylicza komplet ofiar ludu: za grzech, całopalną, pojednawcze oraz pokarmową zmieszaną z oliwą.',
  },
  {
    q: '5. Jaką uroczystą obietnicę ogłosił Mojżesz całemu zgromadzeniu w Kpł 9:4 oraz 9:6?',
    a: [
      'Że spadnie obfity deszcz na pustynię',
      'Że dziś PAN im się ukaże i ukaże się im chwała PANA',
      'Że powrócą w jednej chwili nad Morze Czerwone',
      'Że otrzymają odpoczynek bez składania ofiar',
    ],
    c: 1,
    note: 'Obietnica brzmi dwukrotnie: „bo dziś PAN wam się ukaże” (w. 4) oraz „ukaże się wam chwała PANA” (w. 6).',
  },
  {
    q: '6. W jakiej kolejności Aaron miał składać ofiary według polecenia Mojżesza w Kpł 9:7?',
    a: [
      'Najpierw za lud, a dopiero wieczorem za siebie',
      'Najpierw swoją ofiarę za grzech i całopalenie dla przebłagania za siebie i lud, a potem ofiarę ludu',
      'Wyłącznie ofiarę pokarmową bez krwi',
      'Tylko za starszych Izraela',
    ],
    c: 1,
    note: 'Kpł 9:7 uczy pokory pośrednika: najpierw przebłaganie za siebie, a dopiero potem służba ofiarna za lud.',
  },
  {
    q: '7. Co Aaron zrobił z krwią swojego cielca za grzech w Kpł 9:9?',
    a: [
      'Wylał ją całą na piasek poza obozem',
      'Umoczył palec we krwi, pomazał nią rogi ołtarza, a resztę krwi wylał u podstawy ołtarza',
      'Przechował ją w kadzi miedzianej',
      'Pokropił nią namioty starszych',
    ],
    c: 1,
    note: 'Kpł 9:9 opisuje pomazanie rogów ołtarza palcem i wylanie reszty krwi u jego podstawy.',
  },
  {
    q: '8. Co spalono na ołtarzu, a co poza obozem z ofiary za grzech Aarona (Kpł 9:10–11)?',
    a: [
      'Wszystko zjedli synowie Aarona w namiocie',
      'Tłuszcz, nerki i płat tłuszczu na wątrobie spalono na ołtarzu, natomiast mięso i skórę spalono w ogniu poza obozem',
      'Skórę położono na skrzynię przymierza',
      'Mięso rozdano ludowi przed Namiotem',
    ],
    c: 1,
    note: 'Kpł 9:10–11 rozdziela tłuszcz spalony na ołtarzu od mięsa i skóry spalonych poza obozem (por. Hbr 13:11–12).',
  },
  {
    q: '9. Kto podawał Aaronowi krew i części ofiary całopalnej w Kpł 9:12–13?',
    a: [
      'Starsi Izraela z pokolenia Judy',
      'Synowie Aarona',
      'Dwaj strażnicy ze wschodniej bramy',
      'Posłańcy z Midianu',
    ],
    c: 1,
    note: 'W Kpł 9:9, 12, 13 i 18 synowie Aarona aktywnie asystują ojcu przy podawaniu krwi i części ofiarnych.',
  },
  {
    q: '10. Które części ofiary całopalnej Aaron obmył przed spaleniem na ołtarzu w Kpł 9:14?',
    a: [
      'Tylko rogi i kopyta',
      'Wnętrzności oraz nogi',
      'Wyłącznie skórę i mostek',
      'Samą głowę barana',
    ],
    c: 1,
    note: 'Kpł 9:14: „Obmył też wnętrzności oraz nogi i spalił je z ofiarą całopalną na ołtarzu”.',
  },
  {
    q: '11. Jakie zwierzę złożył Aaron jako ofiarę za grzech za lud w Kpł 9:15?',
    a: [
      'Białego gołębia',
      'Kozła przeznaczonego na ofiarę za grzech za lud',
      'Drugiego młodego cielca',
      'Owce z pustyni Paran',
    ],
    c: 1,
    note: 'Kpł 9:15: „Wziął kozła przeznaczonego na ofiarę za grzech za lud, zabił go i złożył na ofiarę za grzech”.',
  },
  {
    q: '12. Obok jakiej stałej ofiary spalono pełną garść ofiary pokarmowej w Kpł 9:17?',
    a: [
      'Obok ofiary nowiu księżyca',
      'Oprócz ofiary całopalnej porannej',
      'Po zachodzie słońca przy bramie',
      'Dopiero po zakończeniu tygodnia',
    ],
    c: 1,
    note: 'Kpł 9:17 zaznacza, że spalenie ofiary pokarmowej odbyło się oprócz stałej ofiary całopalnej porannej.',
  },
  {
    q: '13. Co pokropił Aaron krwią wołu i barana ofiary pojednawczej za lud (Kpł 9:18)?',
    a: [
      'Zasłonę wejścia do obozu',
      'Ołtarz dokoła',
      'Sztandary dwunastu plemion',
      'Namiot Mojżesza',
    ],
    c: 1,
    note: 'Kpł 9:18: „synowie Aarona podali mu krew, którą pokropił ołtarz dokoła”.',
  },
  {
    q: '14. Co synowie Aarona włożyli na mostkach przed spaleniem tłuszczu na ołtarzu (Kpł 9:19–20)?',
    a: [
      'Kosze z owocami granatu',
      'Tłuszcz z wołu i barana, ogon, tłuszcz pokrywający wnętrzności, nerki oraz płat tłuszczu na wątrobie',
      'Kawałki miedzi i drewna akacjowego',
      'Sól i dwa przaśne podpłomyki',
    ],
    c: 1,
    note: 'Kpł 9:19–20 opisuje złożenie tłuszczu na mostkach, po czym Aaron spalił tłuszcz na ołtarzu.',
  },
  {
    q: '15. Które części ofiary pojednawczej Aaron kołysał na ofiarę kołysaną przed PANEM (Kpł 9:21)?',
    a: [
      'Głowę i obie nogi',
      'Mostki oraz prawą łopatkę',
      'Skórę i rogi wołu',
      'Tylko ogon barana',
    ],
    c: 1,
    note: 'Kpł 9:21: „Mostki zaś i prawą łopatkę Aaron kołysał na ofiarę kołysaną przed PANEM, jak Mojżesz nakazał”.',
  },
  {
    q: '16. Co zrobił Aaron po złożeniu ofiary za grzech, całopalnej i pojednawczej, zanim zszedł z ołtarza (Kpł 9:22)?',
    a: [
      'Opuścił dziedziniec bez słowa',
      'Podniósł ręce w stronę ludu i pobłogosławił go',
      'Zasłonił twarz popiołem',
      'Wezwał sędziów do spisania ludu',
    ],
    c: 1,
    note: 'Kpł 9:22: „Aaron podniósł ręce w stronę ludu i pobłogosławił go, a po złożeniu ofiary... zszedł na dół”.',
  },
  {
    q: '17. Kto wszedł razem do Namiotu Zgromadzenia, a potem wyszedł i pobłogosławił lud w Kpł 9:23?',
    a: [
      'Jozue i Kaleb',
      'Mojżesz i Aaron',
      'Nadab i Abihu',
      'Miriam i starsi',
    ],
    c: 1,
    note: 'Kpł 9:23: „Wtedy Mojżesz i Aaron weszli do Namiotu Zgromadzenia, potem wyszli i pobłogosławili lud”.',
  },
  {
    q: '18. Co ukazało się całemu ludowi i co wydarzyło się na ołtarzu w Kpł 9:23–24?',
    a: [
      'Spadł ulewny deszcz i zgasił żar',
      'Ukazała się chwała PANA, a wyszedł ogień sprzed PANA i strawił na ołtarzu ofiarę całopalną oraz tłuszcz',
      'Pojawiły się dwa kamienne ołtarze',
      'Złote naczynia uniosły się nad ziemię',
    ],
    c: 1,
    note: 'Kpł 9:23–24 opisuje objawienie chwały PANA oraz ogień sprzed PANA trawiący całopalenie i tłuszcz.',
  },
  {
    q: '19. Jaka była natychmiastowa podwójna reakcja całego ludu w Kpł 9:24?',
    a: [
      'Ucieczka w stronę pustyni i milczenie',
      'Krzyknął z radości i upadł na twarz',
      'Zaczął spór o podział mięsa',
      'Zgasił pochodnie w namiotach',
    ],
    c: 1,
    note: 'Kpł 9:24 kończy rozdział głębokim akordem uwielbienia: lud „krzyknął z radości i upadł na twarz”.',
  },
  {
    q: '20. Jak List do Hebrajczyków 9:11–14 ukazuje doskonałe wypełnienie Kpł 9 w Jezusie Chrystusie?',
    a: [
      'Twierdzi, że Jezus potrzebował powtarzanych ofiar ze zwierząt każdego roku',
      'Ukazuje, że bezgrzeszny Chrystus przez Ducha wiecznego ofiarował Bogu samego siebie bez skazy, aby oczyścić nasze sumienie z martwych uczynków do służby Bogu żywemu',
      'Uczy, że Nowy Testament nie zna żadnego pośrednictwa Chrystusa',
      'Stawia ziemskie ofiary wyżej od krzyża Golgoty',
    ],
    c: 1,
    note: 'Hbr 9:11–14 wskazuje na jedyną, doskonałą ofiarę Jezusa Chrystusa przez własną krew dla oczyszczenia sumienia.',
  },
];

// ── PEŁNA LEKCJA TEKSTOWA (DOCX + kc-day79-lesson.txt) — 12 SEKCJI, 45 PKT EGZEGEZY ──
const lessonDocxText = `Z BIBLIĄ ZA PAN BRAT — DZIEŃ ${DAY_NUM}
${BOOK}: ${READING} (UBG-2025)
${TITLE}
${DATE_FORMATTED}

TEKST PAMIĘCIOWY:
${MEMORY_VERSE}

MYŚL PRZEWODNIA:
${THEME}

ZANIM OTWORZYSZ BIBLIĘ
Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie 66 ksiąg Biblii — miesiąc po miesiącu, księga po księdze, każdego dnia jeden fragment Pisma.
Dziś jest Dzień ${DAY_NUM}: ${BOOK}, ${READING}. Zanim przejdziesz do komentarza, przeczytaj powoli dwadzieścia cztery wersety dziewiątego rozdziału Księgi Kapłańskiej w przekładzie UBG. Zwróć uwagę na trzy etapy tego przełomowego „ósmego dnia”: pokorne oczyszczenie najpierw samego Aarona (w. 1–14), wstawienniczą służbę ofiarną za cały lud (w. 15–21) oraz podwójne błogosławieństwo ukoronowane objawieniem chwały PANA i ogniem zstępującym z nieba na ołtarz (w. 22–24).

TEKST PISMA ŚWIĘTEGO (${READING} — UBG-2025)
${lev09.verses.map((v) => `${v.number}. ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (${READING})
• H3519 — כָּבוֹד (kawod): chwała, ciężar majestatu i widzialna obecność PANA (Kpł 9:6, 23)
• H0784 — אֵשׁ (esz): ogień wychodzący sprzed PANA na znak przyjęcia ofiary (Kpł 9:24)
• H7442 — רָנַן (ranan): radosny, głośny okrzyk uwielbienia całego ludu (Kpł 9:24)
• H1288 — בָּרַךְ (barak): błogosławić — podniesione ręce Aarona i wspólne błogosławieństwo z Mojżeszem (Kpł 9:22–23)
• H5930 — עֹלָה (olah): ofiara całopalna całkowicie oddana Bogu na ołtarzu (Kpł 9:2, 12, 24)
• H2403 — חַטָּאת (chattat): ofiara za grzech składana najpierw za Aarona, potem za lud (Kpł 9:2, 8, 15)
• H8002 — שֶׁלֶם (szelem / szelamim): ofiary pojednawcze wyrażające pokój i wspólnotę z Bogiem (Kpł 9:4, 18)
• H8573 — תְּנוּפָה (tenufah): ofiara kołysana przed PANEM (mostki i prawa łopatka, Kpł 9:21)
• H3722 — כָּפַר (kafar): dokonać przebłagania i pojednania przy ołtarzu (Kpł 9:7)
• H5307 — נָפַל (nafal): upaść na twarz w świętej bojaźni i głębokiej czci (Kpł 9:24)

ANALIZA EGZEGETYCZNA: 5 CZĘŚCI — 45 PUNKTÓW STUDIUM (KPŁ 9:1–24)

CZĘŚĆ I — „ÓSMY DZIEŃ” I OBIETNICA CHWAŁY PANA (KPŁ 9:1–6)
1. Kpł 9:1: „A ósmego dnia Mojżesz wezwał Aarona, jego synów i starszych Izraela” — po siedmiu dniach cichej konsekracji (Kpł 8:33–35) „ósmy dzień” otwiera nowy etap: publiczną służbę kapłańską wobec przedstawicieli całego narodu!
2. Kpł 9:1: Obecność starszych Izraela potwierdza, że liturgia ołtarza nie jest prywatnym przywilejem klanu, lecz służbą dla całej wspólnoty przymierza.
3. Kpł 9:2: „Weź sobie młodego cielca na ofiarę za grzech i barana na całopalenie, oba bez skazy” — zanim Aaron weźmie dary ludu, sam przygotowuje najkosztowniejsze zwierzęta bez żadnej wady fizycznej za siebie samego.
4. Kpł 9:2: Połączenie ofiary za grzech (*chattat*, H2403) i całopalenia (*olah*, H5930) wyznacza stałą drogę ucznia: najpierw przebaczenie winy, potem całkowite oddanie życia Bogu.
5. Kpł 9:3: „A do synów Izraela powiesz: Weźcie kozła z kóz na ofiarę za grzech oraz cielca i barana, jednoroczne i bez skazy, na całopalenie” — lud zostaje włączony w pełną odpowiedzialność i udział w ofiarach Przymierza.
6. Kpł 9:4: „Także wołu i barana na ofiary pojednawcze (*szelamim*, H8002)... i ofiarę pokarmową zmieszaną z oliwą” — wszystkie główne rodzaje ofiar z Kpł 1–7 zbiegają się tego dnia w jedną harmonijną symfonię pojednania i dziękczynienia!
7. Kpł 9:4: „bo dziś PAN wam się ukaże” — Bóg zaprasza naród do oczekiwania żywego spotkania, a nie suchego rytuału.
8. Kpł 9:5: „I przyprowadzili to, co Mojżesz rozkazał... A cały lud zbliżył się i stanął przed PANEM” — jedność i gotowość całego zgromadzenia stającego w skupieniu przed obliczem Boga.
9. Kpł 9:6: „Oto co PAN nakazał wam uczynić; a ukaże się wam chwała PANA (*kawod*, H3519)” — Boża chwała odpowiada tam, gdzie najpierw jest wierne wykonanie Bożego rozkazu!

CZĘŚĆ II — NAJPIERW POKORA KAPŁANA: OFIARA ZA SIEBIE SAMEGO (KPŁ 9:7–14)
10. Kpł 9:7: „Zbliż się do ołtarza i złóż swoją ofiarę za grzech i swoje całopalenie, i dokonaj przebłagania (*kafar*, H3722) za siebie i lud” — po tygodniu bezczynności przy wejściu do Namiotu Aaron słyszy wezwanie do pierwszego samodzielnego kroku.
11. Kpł 9:7: Kolejność „za siebie, a potem za lud” stanowi antidotum na każdą pychę przywódczą: nauczyciel i duszpasterz sami żyją wyłącznie z przebaczającej łaski (Hbr 5:1–3).
12. Kpł 9:8: „Aaron zbliżył się więc do ołtarza i zabił cielca na ofiarę za grzech za siebie” — pierwsze dzieło rąk nowego arcykapłana to jawne wyznanie własnej potrzeby miłosierdzia przed całym obozem!
13. Kpł 9:9: „synowie Aarona podali mu krew, a on umoczył swój palec we krwi i pomazał nią rogi ołtarza, a resztę krwi wylał u podstawy ołtarza” — młodsze pokolenie uczy się służby u boku ojca, a krew poświęca cały ołtarz od podstawy aż po rogi mocy.
14. Kpł 9:10: „Ale tłuszcz, nerki i płat tłuszczu na wątrobie z ofiary za grzech spalił na ołtarzu, jak PAN rozkazał Mojżeszowi” — to, co najgłębsze i najbogatsze wewnątrz, wznosi się ku Bogu.
15. Kpł 9:11: „Mięso zaś i skórę spalił w ogniu poza obozem” — Aaron nie spożywa mięsa z ofiary za własny grzech; całkowite usunięcie grzechu odbywa się poza obozem (por. Hbr 13:11–12).
16. Kpł 9:12: „Zabił też ofiarę całopalną, a synowie Aarona podali mu krew, którą pokropił ołtarz dokoła” — po oczyszczeniu winy przychodzi czas na radosne, całkowite oddanie siebie Bogu.
17. Kpł 9:13: „Przynieśli mu też ofiarę całopalną podzieloną na części wraz z głową, a on spalił to na ołtarzu” — głowa symbolizuje myśli, decyzje i cały umysł oddany pod panowanie Boga.
18. Kpł 9:14: „Obmył też wnętrzności oraz nogi i spalił je z ofiarą całopalną na ołtarzu” — oczyszczone motywacje wewnętrzne i codzienne drogi postępowania płoną razem dla chwały PANA!

CZĘŚĆ III — OFIARA ZA CAŁY LUD I SŁUŻBA POJEDNANIA (KPŁ 9:15–21)
19. Kpł 9:15: „Potem przyprowadził ofiarę ludu. Wziął kozła przeznaczonego na ofiarę za grzech za lud, zabił go i złożył na ofiarę za grzech, tak jak poprzednio” — dopiero oczyszczony pośrednik wstawia się skutecznie za grzechy całego zgromadzenia!
20. Kpł 9:15: Wyrażenie „tak jak poprzednio” dowodzi, że dla kapłana i dla ludu obowiązuje ta sama miara Bożej sprawiedliwości i ten sam koszt przebłagania.
21. Kpł 9:16: „Przyprowadził też ofiarę całopalną i uczynił z nią według przepisu” — wierność Bożemu regulaminowi chroni służbę przed ludzką improwizacją (co za chwilę stanie się bolesną lekcją w Kpł 10!).
22. Kpł 9:17: „Przyprowadził też ofiarę pokarmową. Wziął z niej pełną garść i spalił na ołtarzu, oprócz ofiary całopalnej porannej” — nawet w dzień wielkiej inauguracji codzienna poranna modlitwa i stała ofiara nie zostają pominięte!
23. Kpł 9:18: „Zabił też wołu i barana jako ofiarę pojednawczą za lud. I synowie Aarona podali mu krew, którą pokropił ołtarz dokoła” — kulminacją ludzkich ofiar staje się pokój z Bogiem i radość wspólnoty.
24. Kpł 9:19: „Podali mu także tłuszcz z wołu i barana, ogon, tłuszcz pokrywający wnętrzności oraz nerki i płat tłuszczu na wątrobie” — najlepsze części ofiar pojednawczych zostają oddzielone wyłącznie dla Boga.
25. Kpł 9:20: „Włożyli też tłuszcz na mostkach, a on spalił tłuszcz na ołtarzu” — staranne przygotowanie każdego elementu daru przez współpracujących kapłanów.
26. Kpł 9:21: „Mostki zaś i prawą łopatkę Aaron kołysał na ofiarę kołysaną (*tenufah*, H8573) przed PANEM, jak Mojżesz nakazał” — gest kołysania w stronę przybytku oznacza oddanie Bogu miłości serca (mostek) oraz siły pracy (prawa łopatka).
27. Kpł 9:15–21: Przez wszystkie cztery rodzaje ofiar (za grzech, całopalną, pokarmową, pojednawczą) Izrael uczy się pełnego alfabetu życia z Bogiem: pokuty, oddania, wdzięczności i wspólnoty!

CZĘŚĆ IV — PODWÓJNE BŁOGOSŁAWIEŃSTWO, CHWAŁA PANA I OGIEŃ Z NIEBA (KPŁ 9:22–24)
28. Kpł 9:22: „Potem Aaron podniósł ręce w stronę ludu i pobłogosławił go (*barak*, H1288)” — pierwsza publiczna czynność arcykapłana po zejściu z ołtarza: nie groźba ani duma, lecz podniesione ręce łaski i pokoju (por. Lb 6:24–26)!
29. Kpł 9:22: „a po złożeniu ofiary za grzech, ofiary całopalnej i ofiary pojednawczej zszedł na dół” — błogosławieństwo zawsze opiera się na dokonanym pojednaniu przez krew ofiary.
30. Kpł 9:23: „Wtedy Mojżesz i Aaron weszli do Namiotu Zgromadzenia, potem wyszli i pobłogosławili lud” — jedność proroczego Słowa (Mojżesz) oraz kapłańskiego wstawiennictwa (Aaron) poprzedza zstąpienie chwały.
31. Kpł 9:23: Wspólne wejście do Namiotu i wyjście z błogosławieństwem przypomina obraz samego Arcykapłana wchodzącego do świątyni przed Bogiem i wychodzącego z pokojem do oczekującego ludu (Hbr 9:24, 28).
32. Kpł 9:23: „I chwała PANA (*kawod*, H3519) ukazała się całemu ludowi” — obietnica z wersetu czwartego i szóstego wypełnia się co do joty na oczach całego Izraela!
33. Kpł 9:24: „I wyszedł ogień (*esz*, H0784) sprzed PANA, i strawił na ołtarzu ofiarę całopalną oraz tłuszcz” — Bóg sam zapala święty ogień przyjęcia ofiary, ten sam ogień, który kapłani mieli odtąd strzec nieustannie według Kpł 6:12–13!
34. Kpł 9:24: „A gdy cały lud to ujrzał, krzyknął z radości (*ranan*, H7442) i upadł na twarz (*nafal*, H5307)” — idealna równowaga biblijnego uwielbienia: ekstatyczna radość z łaski Boga połączona z najgłębszą czcią i pokorą na twarzy!
35. Kpł 9:24: Święty ogień z nieba staje się w historii Izraela znakiem zatwierdzenia przymierza (por. Sdz 6:21; 1 Krl 18:38; 2 Krn 7:1).
36. Kpł 9:22–24: Prawdziwy ogień pochodzi z góry od PANA, nigdy z ludzkiej manipulacji — ludzkim zadaniem jest posłusznie przygotować ołtarz i czekać na Jego chwałę!

CZĘŚĆ V — CHRYSTOCENTRYZM I OGIEŃ DUCHA W NOWYM TESTAMENCIE (KPŁ 9 → NOWY TESTAMENT)
37. Hbr 9:11–12: Jezus Chrystus jako Arcykapłan dóbr przyszłych wszedł nie z krwią kozłów i cielców, lecz przez własną krew raz na zawsze do Miejsca Najświętszego, zdobywając wieczne odkupienie!
38. Hbr 9:14: Krew Chrystusa, który przez Ducha wiecznego ofiarował Bogu samego siebie bez skazy, oczyszcza nasze sumienie z martwych uczynków, abyśmy służyli Bogu żywemu.
39. Hbr 5:1–3; 7:27: Aaron musiał najpierw składać cielca za własne grzechy (Kpł 9:7–8); bezgrzeszny Syn Boży nie potrzebował ofiary za siebie, lecz złożył siebie samego za lud raz na zawsze!
40. Hbr 9:24, 28: Tak jak Mojżesz i Aaron weszli do Namiotu Zgromadzenia, a potem wyszli błogosławić lud (Kpł 9:23), tak Chrystus wszedł do samego nieba przed oblicze Boga za nami i powróci dla zbawienia tych, którzy Go oczekują!
41. Łk 24:50–51: Podczas Wniebowstąpienia Pan Jezus podniósł swoje przebite ręce i pobłogosławił uczniów dokładnie gestem Aarona z Kpł 9:22 — i błogosławiąc, został uniesiony do nieba!
42. Dz 2:3–4: Po błogosławieństwie Wniebowstąpienia i cichym czekaniu w Wieczerniku zstąpił ogień Pięćdziesiątnicy — języki jakby z ognia spoczęły na każdym uczniu, zapalając żywy ołtarz Kościoła!
43. Rz 12:1: W świetle ofiar z Kpł 9 apostoł Paweł wzywa wierzących, aby złożyli swoje ciała jako „ofiarę żywą, świętą, przyjemną Bogu” — to nasza rozumna służba Boża.
44. Ps 2:11; Ap 4:10–11: Postawa ludu z Kpł 9:24 („krzyknął z radości i upadł na twarz”) jest zapowiedzią niebiańskiej liturgii, w której radość zbawienia idzie w parze ze składaniem koron przed tronem Baranka.
45. Hbr 12:28–29: Przyjmując w ten piątek niewzruszone królestwo w Chrystusie, trwajmy w wdzięczności i służmy Bogu w sposób Jemu miły z nabożną czcią i bojaźnią, bo nasz Bóg jest ogniem trawiącym!

JEZUS W CENTRUM (6 WGLĄDÓW CHRYSTOCENTRYCZNYCH)
1. Jezus Chrystus — Bezgrzeszny Arcykapłan Ponad Aaronem (Kpł 9:7–8; Hbr 7:27; Hbr 9:11–14): Podczas gdy Aaron najpierw drżał przy ołtarzu ze względu na własny grzech, Święty Syn Boży złożył czystą ofiarę samego Siebie raz na zawsze, oczyszczając nasze sumienia!
2. Jezus Chrystus — Ofiara Za Grzech, Całopalenie i Pokój w Jednej Osobie (Kpł 9:15–21; Ef 2:14; Kol 1:20): Wszystkie cztery rodzaje ofiar z ósmego dnia znajdują swoje pełne spełnienie na krzyżu Golgoty!
3. Jezus Chrystus — Podniesione Ręce Błogosławieństwa nad Uczniami (Kpł 9:22; Łk 24:50–51): Jak Aaron zstępujący od ołtarza, tak Zmartwychwstały Pan uniósł ręce nad Kościołem, pozostawiając nad nami nieprzerwane błogosławieństwo łaski.
4. Jezus Chrystus — Pośrednik Wchodzący do Niebieskiego Przybytku (Kpł 9:23; Hbr 9:24, 28): Wszedł do samej świątyni Ojca, wstawia się za nami i wyjdzie w chwale na spotkanie wszystkich, którzy Go wyglądają.
5. Jezus Chrystus — Chrzczący Ogniem Ducha Świętego (Kpł 9:24; Mt 3:11; Dz 2:3–4): Ogień zstępujący z nieba na ołtarz zapowiada dzień Pięćdziesiątnicy, w którym Zbawiciel rozpala żywe serca uczniów do radosnego świadectwa!
6. Jezus Chrystus — Pan Naszego Życia Jako Żywej Ofiary (Kpł 9:24; Rz 12:1): Wdzięczność za Boży ogień przebaczenia przemienia cały nasz piątek w radosne, pokorne uwielbienie na ołtarzu codzienności!

SPRAWDŹ W BIBLII — STUDIUM PORÓWNAWCZE (12 ZESTAWIEŃ)
• Kpł 9:1 → Kpł 8:33–35; J 20:19, 26 (Ósmy dzień nowego początku): Dlaczego publiczna posługa Aarona i zmartwychwstanie Jezusa otwierają nowy rozdział właśnie „ósmego dnia”?
• Kpł 9:4, 6 → Wj 16:10; Wj 40:34 (Obietnica chwały PANA): Kiedy Bóg zapowiada widzialne objawienie swojej chwały zgromadzonemu ludowi?
• Kpł 9:7–8 → Hbr 5:1–3; Hbr 7:27 (Ofiara za siebie i za lud): Na czym polega przepaść między słabością ludzkich kapłanów a bezgrzesznością Jezusa?
• Kpł 9:11 → Kpł 8:17; Hbr 13:11–13 (Spalenie poza obozem): Jak cierpienie Jezusa za bramą Jerozolimy wypełnia obrzęd ofiary za grzech?
• Kpł 9:14 → Ps 51:8, 12; Ef 5:26 (Obmycie wnętrzności i nóg): Czego uczy nas mycie wnętrza i dróg przed złożeniem życia na ołtarzu?
• Kpł 9:17 → Lb 28:3–4; Kpł 6:12 (Oprócz całopalenia porannego): Dlaczego nawet wielkie święto nie znosi wierności codziennemu porankowi z Bogiem?
• Kpł 9:21 → Kpł 7:30–34; Ef 6:10 (Mostek i prawa łopatka przed PANEM): Dlaczego ofiara pojednawcza łączy uczucia serca (mostek) z mocą działania (łopatka)?
• Kpł 9:22 → Lb 6:24–26; Łk 24:50–51 (Podniesione ręce błogosławieństwa): Jak kapłańskie błogosławieństwo Aarona staje się obrazem Wniebowstąpienia Chrystusa?
• Kpł 9:23 → Hbr 9:24, 28 (Wejście i wyjście ze świątyni): Co oznacza dla wierzących pewność, że Chrystus stoi przed Ojcem i znów się ukaże?
• Kpł 9:24 → 1 Krl 18:38; 2 Krn 7:1; Dz 2:3–4 (Ogień sprzed PANA): W jakich momentach historii zbawienia Bóg sam zsyła ogień potwierdzający przyjęcie ofiary?
• Kpł 9:24 → Ps 2:11; Ap 4:10–11 (Radość i upadek na twarz): Jak połączyć żywą radość uwielbienia z głęboką bojaźnią przed świętym Bogiem?
• Kpł 9:1–24 → Rz 12:1–2; Hbr 12:28–29 (Żywa ofiara i cześć): Jak przełożyć chwałę Kpł 9 na konkretne decyzje tego grudniowego piątku?

PRAWDA NA DZIŚ (8 ZASAD — CO ZMIENIA SIĘ W MOIM PATRZENIU)
• 1. Po każdym „tygodniu” cichego przygotowania w szkole Boga nadchodzi „ósmy dzień” owocnej służby (Kpł 9:1).
• 2. Nie zaczynam służby ludziom bez pokornego przyjścia z własnym sercem po łaskę i oczyszczenie Chrystusa (Kpł 9:7; Hbr 9:14).
• 3. Dokładne posłuszeństwo Słowu Bożemu zawsze poprzedza objawienie Bożej chwały (Kpł 9:6, 23).
• 4. Wielkie wydarzenia duchowe nie zwalniają mnie z codziennej porannej modlitwy („oprócz ofiary całopalnej porannej”, Kpł 9:17).
• 5. Oddaję Bogu jednocześnie swoje serce (mostek) i codzienną pracę rąk (prawą łopatkę) jako ofiarę dziękczynną (Kpł 9:21).
• 6. Żyję pod otwartym niebem błogosławiących rąk Jezusa Chrystusa, mojego Arcykapłana (Kpł 9:22; Łk 24:50).
• 7. Prawdziwy ogień uwielbienia przychodzi od Ducha Świętego, a nie z ludzkiej presji czy sensacji (Kpł 9:24; Dz 2:3–4).
• 8. Moja codzienna postawa przed Bogiem łączy radosny okrzyk wdzięczności z pokorą na twarzy w każdy piątek (Kpł 9:24; Rz 12:1)!

POMYŚL — PYTANIA DO SERCA (8 PYTAŃ)
1. Czy w swojej służbie lub obowiązkach pamiętasz o kolejności z Kpł 9:7 — by najpierw samemu przyjść do Jezusa po oczyszczenie sumienia, zanim zaczniesz pomagać innym?
2. Co dziś w Twoim życiu jest jak „ósmy dzień” — przejście od długiego przygotowania do odważnego kroku posłuszeństwa?
3. Czy czekasz na objawienie chwały i obecności Boga w zwykłych zadaniach dnia tak jak lud stojący przed Namiotem (Kpł 9:4–6)?
4. Czy pamiętasz, by mimo ważnych wyzwań nigdy nie pomijać swojej „porannej ofiary” modlitwy i Słowa (Kpł 9:17)?
5. Czym w tym tygodniu są Twoje „mostek i prawa łopatka” — uczucia i konkretny wysiłek, które chcesz pokołysać w wdzięczności przed PANEM (Kpł 9:21)?
6. Komu możesz dziś przekazać ciepłe, szczere błogosławieństwo pokoju w imieniu Chrystusa (Kpł 9:22)?
7. Czy w Twoim uwielbieniu Boga jest miejsce zarówno na szczery okrzyk radości, jak i na cichą pokorę „na twarzy” przed Jego świętością (Kpł 9:24)?
8. Co musisz dziś położyć na ołtarzu jako „ofiarę żywą” (Rz 12:1), aby ogień Ducha Świętego mógł swobodnie płonąć w Twoim domu?

MAŁY QUIZ WIEDZY BIBLIJNEJ (20 PYTAŃ Z KPŁ 9:1–24)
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
Dziewiąty rozdział Księgi Kapłańskiej ukazuje drogę od cichego czuwania do żywej obecności Boga: pokora pośrednika oczyszczonego krwią Baranka, posłuszeństwo Słowu, jedność w modlitwie i gotowość na zstąpienie Bożego ognia!

Podejmij dziś osobistą decyzję w ten grudniowy piątek: stań przed Jezusem najpierw z własnym sercem po świeżą łaskę oczyszczenia, złóż Mu cały dzień jako żywą ofiarę i pobłogosław ludzi wokół siebie Jego pokojem!

MOJA DECYZJA:
„Panie Jezu Chryste, mój bezgrzeszny Arcykapłanie! Dziękuję Ci, że przez Ducha wiecznego ofiarowałeś Bogu samego Siebie raz na zawsze, aby oczyścić moje sumienie z martwych uczynków do służby Bogu żywemu. Dzisiaj przyjmuję Twoje błogosławieństwo, kładę moje serce, czas i pracę na Twój ołtarz jako ofiarę żywą i proszę Cię o czysty ogień Ducha Świętego na cały ten dzień!”

MODLITWA NA 18 GRUDNIA 2026 R.
Ojcze chwały i majestatu! Dziękujemy Ci za ósmy dzień z dziewiątego rozdziału Księgi Kapłańskiej, który przypomina nam, że po czasie cichego przygotowania wyprowadzasz nas do służby i dotrzymujesz obietnicy swojej obecności pośród posłusznego ludu.
Przepraszamy Cię za każdą próbę pomagania innym o własnych siłach, bez uprzedniego przyjścia pod krzyż Chrystusa po przebaczenie i pokorę, oraz za chwile, w których traciliśmy głód Twojej chwały i czci.
Panie Jezu Chryste, nasz bezgrzeszny Arcykapłanie, podnieś nad nami swoje błogosławiące ręce, oczyść nasze sumienia Twoją krwią i ześlij ogień Ducha Świętego na nasze serca, rodziny i zbory przez cały ten piątek. Amen!

ZADANIE NA DZIŚ (7 ZADAŃ TAKTYCZNYCH)
[ ] 1. Przeczytaj cały rozdział Kpł 9:1–24 w przekładzie UBG i zapamiętaj werset Kpł 9:24 o ogniu sprzed PANA oraz radości i pokorze ludu.
[ ] 2. Przeczytaj Hbr 9:11–14, Hbr 9:24–28, Łk 24:50–51, Dz 2:3–4 oraz Rz 12:1–2, odkrywając doskonałość arcykapłaństwa Jezusa Chrystusa.
[ ] 3. Zanim zaczniesz dzisiejsze obowiązki, przyjdź sam na krótką, szczerą modlitwę wdzięczności i wyznania przed krzyżem Chrystusa (Kpł 9:7).
[ ] 4. Nie pomiń swojej „porannej ofiary”: zatrzymaj się na 10 minut lektury Słowa i uwielbienia mimo piątkowego tempa dnia (Kpł 9:17).
[ ] 5. Oddaj dziś świadomie Bogu w modlitwie „mostek i prawą łopatkę” — zarówno swoje troski serca, jak i konkretną pracę rąk (Kpł 9:21).
[ ] 6. Wypowiedz dziś słowo szczerego błogosławieństwa i pokoju wobec domownika, współpracownika lub przyjaciela potrzebującego otuchy (Kpł 9:22).
[ ] 7. Rozwiąż wszystkie 20 pytań quizu z Kpł 9 i oznacz Dzień 79 jako ukończony w Akademii Biblijnej.

JUTRO — 19 GRUDNIA 2026 R.
DZIEŃ 80 — OBCY OGIEŃ NADABA I ABIHU ORAZ ŚWIĘTOŚĆ SŁUŻBY PRZED PANEM (KPŁ 10:1–20)
Jutro w dziesiątym rozdziale Księgi Kapłańskiej zobaczymy wstrząsający kontrast po chwale Dnia 79: tragiczne ostrzeżenie przed „obcym ogniem” synów Aarona, Boże wezwanie do rozróżniania między świętym a pospolitym oraz głęboką lekcję trzeźwej służby przed obliczem świętego Boga (Kpł 10:1–20)!
`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 79 (12 sekcji, 45 pkt)...');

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

// ── GRAFIKA DNIA 79 (unikalna w kolejce + images/academy/daily/) ──
const queueImgPathPre = path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME);
const repoImgPath = path.join(REPO, IMG_REL_PATH);
if (!fs.existsSync(queueImgPathPre)) {
  throw new Error(`Brak obrazu dziennego Dnia 79 w kolejce: ${queueImgPathPre}`);
}
const imgBuf = fs.readFileSync(queueImgPathPre);
fs.mkdirSync(path.dirname(repoImgPath), { recursive: true });
fs.writeFileSync(repoImgPath, imgBuf);
console.log(`✅ Zsynchronizowano grafikę Dnia 79: ${repoImgPath} (md5=${crypto.createHash('md5').update(imgBuf).digest('hex')})`);

// ── BUDOWANIE STRONY HTML LEKCJI DNIA 79 (NA BAZIE WZORCA DZIEN-78) ──
console.log('🌐 Generuję plik HTML lekcji Dnia 79 (4 ścieżki Clean URLs + kolejka-publikacji)...');
let html = fs.readFileSync(path.join(REPO, 'akademia/kurscodzienny/dzien-78.html'), 'utf8');

html = html.replace(/<title>Dzień 78: [^<]+<\/title>/, `<title>Dzień ${DAY_NUM}: ${TITLE} (${READING}) | Z Biblią za Pan Brat | LUMINA Bible Academy</title>`);
html = html.replace(/<meta name="description" content="[^"]+"[^>]*>/, `<meta name="description" content="Dzień ${DAY_NUM} Kursu Codziennego Pisma Świętego „Z Biblią za Pan Brat”. ${BOOK} ${READING}: ${SUBTITLE}" />`);
html = html.replace(/<link rel="canonical" href="[^"]*"[^>]*>/, `<link rel="canonical" href="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:url" content="[^"]*"[^>]*>/, `<meta property="og:url" content="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:description" content="[^"]*"[^>]*>/, `<meta property="og:description" content="${SUBTITLE}" />`);
html = html.replace(/kc_day_78_poswiecenie_kaplanow_namaszczenie\.jpg(\?v=\d+)?/g, `${IMG_FILENAME}?v=20261218`);
html = html.replace(/kurscodzienny%2Fdzien-78/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(/share=dzien-78/g, `share=dzien-${DAY_NUM}`);
html = html.replace(/Dzie%C5%84%2078%3A/g, `Dzie%C5%84%20${DAY_NUM}%3A`);
html = html.replace(/<span class="text-amber-400 font-semibold">Dzień 78<\/span>/, `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`);

const navBlockRegex = /<a href="\/akademia\/kurscodzienny\/dzien-77"[\s\S]*?<\/span>\s*<\/span>\s*<\/div>/;
if (!navBlockRegex.test(html)) throw new Error('Brak bloku nawigacji w dzien-78.html');
html = html.replace(
  navBlockRegex,
  `<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień ${PREV_DAY}</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień ${NEXT_DAY} (Sobota) →</span>
        </span>
      </div>`
);

html = html.replace(/<span>Dzień 78 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/17 GRUDNIA 2026 • CZWARTEK/g, DATE_SHORT_UPPER);
html = html.replace(/<h1 class="[^"]+">[\s\S]*?<\/h1>/, `<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`);
html = html.replace(/<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/, `<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`);
html = html.replace(/alt="Dzień 78:[^"]*"/, `alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`);
html = html.replace(/<span>Ilustracja biblijna Christian Culture Academy \(2026\) —[^<]*<\/span>/, `<span>${IMG_CAPTION}</span>`);
html = html.replace(/Czytanie: Kpł 8:1–36/g, `Czytanie: ${READING}`);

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
html = html.replace(/<!-- LESSON BODY CONTENT[^>]*-->/, `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 18.12.2026) -->`);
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
            Dziś jest <strong class="text-white">Dzień ${DAY_NUM}</strong>: dziewiąty rozdział Księgi Kapłańskiej, <strong class="text-brand-gold">${READING}</strong>. Po siedmiu dniach milczącej straży i konsekracji w ósmym rozdziale nadchodzi uroczysty „ósmy dzień” — początek publicznej służby kapłańskiej, ukoronowany objawieniem chwały PANA oraz ogniem zstępującym z nieba na ołtarz!
          </p>
          <p>
            Zanim przejdziesz do komentarza, przeczytaj powoli dwadzieścia cztery wersety w przekładzie UBG. Zwróć uwagę na kolejność z w. 7 (najpierw ofiara za siebie, potem za lud), podwójne błogosławieństwo z w. 22–23 oraz reakcję całego Izraela na ogień sprzed PANA z w. 24!
          </p>
          <a href="/mojabiblia?book=LEV&chapter=9" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`
);

html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Kpł 8:1–36/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=LEV&chapter=8/g, `/mojabiblia?book=LEV&chapter=9`);
html = html.replace(/\/mojabiblia\?book=LEV&amp;chapter=8/g, `/mojabiblia?book=LEV&amp;chapter=9`);
html = html.replace(
  /<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/,
  `<div class="kc-prose-reading">\n${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n\n      <!-- KLUCZE JĘZYKOWE`
);

html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Kpł 8:1–36\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(
  /Poniższe terminy hebrajskie tworzą osnowę teologiczną 8\. rozdziału Księgi Kapłańskiej[\s\S]*?<\/p>/,
  `Poniższe terminy hebrajskie tworzą osnowę teologiczną 9. rozdziału Księgi Kapłańskiej (chwała PANA kawod, ogień esz, okrzyk radości ranan, błogosławieństwo barak, całopalenie olah, ofiara za grzech chattat, ofiara pojednawcza szelamim, ofiara kołysana tenufah, przebłaganie kafar oraz upadek na twarz nafal):</p>`
);
html = html.replace(
  /<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/,
  `<div class="flex flex-wrap gap-2">
          <span class="strong-chip"><span class="strong-id">H3519</span> <span class="strong-orig">כָּבוֹד (kawod)</span> — chwała i majestat obecności PANA ukazane ludowi (Kpł 9:6, 23)</span>
          <span class="strong-chip"><span class="strong-id">H0784</span> <span class="strong-orig">אֵשׁ (esz)</span> — ogień wychodzący sprzed PANA na znak przyjęcia ofiary (Kpł 9:24)</span>
          <span class="strong-chip"><span class="strong-id">H7442</span> <span class="strong-orig">רָנַן (ranan)</span> — radosny okrzyk uwielbienia całego zgromadzenia (Kpł 9:24)</span>
          <span class="strong-chip"><span class="strong-id">H1288</span> <span class="strong-orig">בָּרַךְ (barak)</span> — kapłańskie błogosławieństwo ludu przed objawieniem chwały (Kpł 9:22–23)</span>
          <span class="strong-chip"><span class="strong-id">H5930</span> <span class="strong-orig">עֹלָה (olah)</span> — całopalenie całkowicie oddane Bogu na ołtarzu (Kpł 9:2, 12, 24)</span>
          <span class="strong-chip"><span class="strong-id">H2403</span> <span class="strong-orig">חַטָּאת (chattat)</span> — ofiara za grzech najpierw za Aarona, potem za lud (Kpł 9:2, 8, 15)</span>
          <span class="strong-chip"><span class="strong-id">H8002</span> <span class="strong-orig">שֶׁלֶם (szelamim)</span> — ofiary pojednawcze pokoju i wspólnoty z Bogiem (Kpł 9:4, 18)</span>
          <span class="strong-chip"><span class="strong-id">H8573</span> <span class="strong-orig">תְּנוּפָה (tenufah)</span> — ofiara kołysana przed PANEM: mostki i prawa łopatka (Kpł 9:21)</span>
          <span class="strong-chip"><span class="strong-id">H3722</span> <span class="strong-orig">כָּפַר (kafar)</span> — dokonać przebłagania i pojednania przy ołtarzu (Kpł 9:7)</span>
          <span class="strong-chip"><span class="strong-id">H5307</span> <span class="strong-orig">נָפַל (nafal)</span> — upaść na twarz w świętej bojaźni i głębokiej czci (Kpł 9:24)</span>
        </div>
      </section>

      <!-- THEOLOGICAL EXEGESIS`
);

html = html.replace(/Pięć części studium Kpł 8:1–36 \(45 punktów analitycznych\)/g, `Pięć części studium ${READING} (45 punktów analitycznych)`);
html = html.replace(
  /<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/,
  `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">
        <!-- CZĘŚĆ I -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">I</span>
            „ÓSMY DZIEŃ” I OBIETNICA CHWAŁY PANA (KPŁ 9:1–6)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>1. Kpł 9:1:</strong> „A ósmego dnia Mojżesz wezwał Aarona, jego synów i starszych Izraela” — po siedmiu dniach straży „ósmy dzień” otwiera publiczną służbę wobec przywódców całego narodu!</p>
            <p><strong>2. Kpł 9:1:</strong> Obecność starszych Izraela dowodzi, że służba ołtarza jest jawna i służy całej wspólnocie Przymierza.</p>
            <p><strong>3. Kpł 9:2:</strong> „Weź sobie młodego cielca na ofiarę za grzech i barana na całopalenie, oba bez skazy” — zanim Aaron przyjmie dary narodu, przynosi najlepsze ofiary bez wady za samego siebie.</p>
            <p><strong>4. Kpł 9:2:</strong> Połączenie ofiary za grzech (<em>chattat</em>, H2403) i całopalenia (<em>olah</em>, H5930) wyznacza porządek wiary: najpierw przebaczenie winy, potem pełne oddanie życia.</p>
            <p><strong>5. Kpł 9:3:</strong> „A do synów Izraela powiesz: Weźcie kozła z kóz na ofiarę za grzech oraz cielca i barana, jednoroczne i bez skazy, na całopalenie” — cały lud włącza się w ofiary Przymierza.</p>
            <p><strong>6. Kpł 9:4:</strong> „Także wołu i barana na ofiary pojednawcze (<em>szelamim</em>, H8002)... i ofiarę pokarmową zmieszaną z oliwą” — wszystkie cztery główne ofiary spotykają się w jednej liturgii!</p>
            <p><strong>7. Kpł 9:4:</strong> „bo dziś PAN wam się ukaże” — Bóg zaprasza naród na żywe spotkanie z Jego obecnością, nie na pusty rytuał.</p>
            <p><strong>8. Kpł 9:5:</strong> „I przyprowadzili to, co Mojżesz rozkazał... A cały lud zbliżył się i stanął przed PANEM” — jedność zgromadzenia czekającego w skupieniu na Słowo i dzieło Boga.</p>
            <p><strong>9. Kpł 9:6:</strong> „Oto co PAN nakazał wam uczynić; a ukaże się wam chwała PANA (<em>kawod</em>, H3519)” — Boża chwała odpowiada tam, gdzie najpierw jest wierne posłuszeństwo!</p>
          </div>
        </div>

        <!-- CZĘŚĆ II -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">II</span>
            NAJPIERW POKORA KAPŁANA: OFIARA ZA SIEBIE SAMEGO (KPŁ 9:7–14)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>10. Kpł 9:7:</strong> „Zbliż się do ołtarza i złóż swoją ofiarę za grzech i swoje całopalenie, i dokonaj przebłagania (<em>kafar</em>, H3722) za siebie i lud” — wezwanie do pierwszego kroku posługi.</p>
            <p><strong>11. Kpł 9:7:</strong> Kolejność „za siebie, potem za lud” leczy z pychy przywódców: każdy sługa sam żyje wyłącznie z przebaczającej łaski (Hbr 5:1–3).</p>
            <p><strong>12. Kpł 9:8:</strong> „Aaron zbliżył się więc do ołtarza i zabił cielca na ofiarę za grzech za siebie” — pierwsze dzieło arcykapłana to pokorne wyznanie własnej potrzeby miłosierdzia!</p>
            <p><strong>13. Kpł 9:9:</strong> „synowie Aarona podali mu krew, a on umoczył swój palec we krwi i pomazał nią rogi ołtarza, a resztę krwi wylał u podstawy ołtarza” — wspólna służba pokoleń i poświęcenie ołtarza.</p>
            <p><strong>14. Kpł 9:10:</strong> „Ale tłuszcz, nerki i płat tłuszczu na wątrobie... spalił na ołtarzu, jak PAN rozkazał Mojżeszowi” — to, co najgłębsze wewnątrz, należy wyłącznie do Boga.</p>
            <p><strong>15. Kpł 9:11:</strong> „Mięso zaś i skórę spalił w ogniu poza obozem” — całkowite usunięcie grzechu poza obóz zapowiadające krzyż za bramą Jerozolimy (Hbr 13:11–12).</p>
            <p><strong>16. Kpł 9:12:</strong> „Zabił też ofiarę całopalną, a synowie Aarona podali mu krew, którą pokropił ołtarz dokoła” — po oczyszczeniu z winy następuje radosne, pełne oddanie Bogu.</p>
            <p><strong>17. Kpł 9:13:</strong> „Przynieśli mu też ofiarę całopalną podzieloną na części wraz z głową, a on spalił to na ołtarzu” — myśli, decyzje i cały umysł oddane PANU.</p>
            <p><strong>18. Kpł 9:14:</strong> „Obmył też wnętrzności oraz nogi i spalił je z ofiarą całopalną na ołtarzu” — czyste serce wewnątrz i czyste drogi życia na zewnątrz!</p>
          </div>
        </div>

        <!-- CZĘŚĆ III -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">III</span>
            OFIARA ZA CAŁY LUD I SŁUŻBA POJEDNANIA (KPŁ 9:15–21)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>19. Kpł 9:15:</strong> „Potem przyprowadził ofiarę ludu. Wziął kozła przeznaczonego na ofiarę za grzech za lud... tak jak poprzednio” — oczyszczony pośrednik wstawia się skutecznie za narodem!</p>
            <p><strong>20. Kpł 9:15:</strong> Słowa „tak jak poprzednio” pokazują tę samą miarę Bożej świętości i ten sam koszt przebłagania dla kapłana oraz dla ludu.</p>
            <p><strong>21. Kpł 9:16:</strong> „Przyprowadził też ofiarę całopalną i uczynił z nią według przepisu” — wierność Słowu chroni służbę przed ludzką samowolą (kontrast wobec Kpł 10).</p>
            <p><strong>22. Kpł 9:17:</strong> „Przyprowadził też ofiarę pokarmową. Wziął z niej pełną garść i spalił na ołtarzu, oprócz ofiary całopalnej porannej” — wielki dzień nie znosi codziennej modlitwy porannej!</p>
            <p><strong>23. Kpł 9:18:</strong> „Zabił też wołu i barana jako ofiarę pojednawczą za lud... pokropił ołtarz dokoła” — zwieńczeniem służby ofiarnej jest pokój i wspólnota z Bogiem.</p>
            <p><strong>24. Kpł 9:19:</strong> „Podali mu także tłuszcz z wołu i barana, ogon, tłuszcz pokrywający wnętrzności oraz nerki i płat tłuszczu na wątrobie” — oddanie PANU tego, co najlepsze.</p>
            <p><strong>25. Kpł 9:20:</strong> „Włożyli też tłuszcz na mostkach, a on spalił tłuszcz na ołtarzu” — harmonijna współpraca ojca i synów przy świętym ołtarzu.</p>
            <p><strong>26. Kpł 9:21:</strong> „Mostki zaś i prawą łopatkę Aaron kołysał na ofiarę kołysaną (<em>tenufah</em>, H8573) przed PANEM” — oddanie Bogu miłości serca (mostek) i siły pracy (łopatka).</p>
            <p><strong>27. Kpł 9:15–21:</strong> Cztery ofiary za lud tworzą cały alfabet wiary: pokutę za grzech, całkowite oddanie, wdzięczność pracy i pokój przy stole Boga!</p>
          </div>
        </div>

        <!-- CZĘŚĆ IV -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">IV</span>
            PODWÓJNE BŁOGOSŁAWIEŃSTWO, CHWAŁA PANA I OGIEŃ Z NIEBA (KPŁ 9:22–24)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>28. Kpł 9:22:</strong> „Potem Aaron podniósł ręce w stronę ludu i pobłogosławił go (<em>barak</em>, H1288)” — pierwszym słowem po zejściu z ołtarza jest błogosławieństwo łaski i pokoju (Lb 6:24–26)!</p>
            <p><strong>29. Kpł 9:22:</strong> „a po złożeniu ofiary za grzech, ofiary całopalnej i ofiary pojednawczej zszedł na dół” — błogosławieństwo spływa na fundamencie dokonanego pojednania.</p>
            <p><strong>30. Kpł 9:23:</strong> „Wtedy Mojżesz i Aaron weszli do Namiotu Zgromadzenia, potem wyszli i pobłogosławili lud” — jedność Słowa prorockiego i służby kapłańskiej przed zstąpieniem chwały.</p>
            <p><strong>31. Kpł 9:23:</strong> Wspólne wejście do świątyni i wyjście z pokojem zapowiada Chrystusa wstawiającego się za nami w niebie i powracającego w chwale (Hbr 9:24, 28).</p>
            <p><strong>32. Kpł 9:23:</strong> „I chwała PANA (<em>kawod</em>, H3519) ukazała się całemu ludowi” — obietnica z wersetów 4 i 6 wypełnia się dokładnie na oczach całego Izraela!</p>
            <p><strong>33. Kpł 9:24:</strong> „I wyszedł ogień (<em>esz</em>, H0784) sprzed PANA, i strawił na ołtarzu ofiarę całopalną oraz tłuszcz” — Bóg sam zapala święty ogień przyjęcia ofiary, podsycany odtąd w Kpł 6:12–13!</p>
            <p><strong>34. Kpł 9:24:</strong> „A gdy cały lud to ujrzał, krzyknął z radości (<em>ranan</em>, H7442) i upadł na twarz (<em>nafal</em>, H5307)” — idealna równowaga uwielbienia: żywa radość i najgłębsza cześć!</p>
            <p><strong>35. Kpł 9:24:</strong> Ogień z nieba na przygotowany ołtarz powraca w historii zbawienia jako pieczęć Przymierza (Sdz 6:21; 1 Krl 18:38; 2 Krn 7:1).</p>
            <p><strong>36. Kpł 9:22–24:</strong> Prawdziwy ogień pochodzi z góry od PANA; człowiek nie produkuje go manipulacją, lecz posłusznie przygotowuje ołtarz i ufa Słowu!</p>
          </div>
        </div>

        <!-- CZĘŚĆ V -->
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-3">
          <h3 class="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold text-xs flex items-center justify-center font-sans font-bold">V</span>
            CHRYSTOCENTRYZM I OGIEŃ DUCHA W NOWYM TESTAMENCIE (KPŁ 9 → NOWY TESTAMENT)
          </h3>
          <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 pl-2 border-l border-brand-gold/30">
            <p><strong>37. Hbr 9:11–12:</strong> Jezus jako Arcykapłan dóbr przyszłych wszedł przez własną krew raz na zawsze do Miejsca Najświętszego, zdobywając wieczne odkupienie!</p>
            <p><strong>38. Hbr 9:14:</strong> „To o ileż bardziej krew Chrystusa, który przez Ducha wiecznego ofiarował Bogu samego siebie bez skazy, oczyści wasze sumienie z martwych uczynków, by służyć Bogu żywemu?”</p>
            <p><strong>39. Hbr 5:1–3; 7:27:</strong> Aaron potrzebował cielca za własne grzechy (Kpł 9:7–8), lecz bezgrzeszny Jezus złożył siebie samego za lud raz na zawsze!</p>
            <p><strong>40. Hbr 9:24, 28:</strong> Jak Mojżesz i Aaron wyszli z Namiotu z błogosławieństwem (Kpł 9:23), tak Chrystus wstawia się przed Ojcem i ukaże się po raz drugi dla zbawienia wierzących!</p>
            <p><strong>41. Łk 24:50–51:</strong> Podczas Wniebowstąpienia Jezus podniósł ręce i pobłogosławił uczniów gestem Aarona z Kpł 9:22, otwierając czas radości i oczekiwania na moc z wysoka.</p>
            <p><strong>42. Dz 2:3–4:</strong> Po podniesionych rękach Zbawiciela zstąpił ogień Pięćdziesiątnicy — Duch Święty spoczął na uczniach jak języki ognia na żywym ołtarzu Kościoła!</p>
            <p><strong>43. Rz 12:1:</strong> W obliczu miłosierdzia Boga składamy dziś nasze ciała jako „ofiarę żywą, świętą, przyjemną Bogu” — to nasza rozumna służba w codzienności.</p>
            <p><strong>44. Ps 2:11; Ap 4:10–11:</strong> Radosny okrzyk i upadek na twarz z Kpł 9:24 stają się wzorem niebieskiej liturgii przed tronem Baranka.</p>
            <p><strong>45. Hbr 12:28–29:</strong> W ten grudniowy piątek trwajmy w wdzięczności i służmy Bogu z czcią i bojaźnią, bo nasz Bóg jest ogniem trawiącym i źródłem świętego zapału!</p>
          </div>
        </div>
        </div>
      </section>

      <!-- ── JEZUS W CENTRUM ── -->`
);

html = html.replace(
  /(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Jezus Chrystus — Bezgrzeszny Arcykapłan, Błogosławiące Ręce i Ogień Ducha Świętego
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            <strong>1. Jezus Chrystus — Bezgrzeszny Arcykapłan Ponad Aaronem (Kpł 9:7–8; Hbr 7:27; Hbr 9:11–14):</strong> Podczas gdy Aaron musiał najpierw złożyć cielca za własne grzechy, Jezus przez Ducha wiecznego ofiarował samego siebie bez skazy raz na zawsze, by oczyścić nasze sumienie!
          </p>
          <p>
            <strong>2. Jezus Chrystus — Pełnia Wszystkich Czterech Ofiar Ósmego Dnia (Kpł 9:15–21; Kol 1:20):</strong> Na krzyżu Golgoty połączył ofiarę za grzech, całkowite całopalenie, czystość chleba oraz pokój ofiar pojednawczych.
          </p>
          <p>
            <strong>3. Jezus Chrystus — Podniesione Ręce Błogosławieństwa nad Kościołem (Kpł 9:22; Łk 24:50–51):</strong> Jak Aaron schodzący od ołtarza, tak Zmartwychwstały Pan uniósł przebite ręce nad uczniami podczas Wniebowstąpienia, otaczając nas nieustającym pokojem.
          </p>
          <p>
            <strong>4. Jezus Chrystus — Pośrednik Wchodzący do Niebieskiego Przybytku (Kpł 9:23; Hbr 9:24, 28):</strong> Stanął przed obliczem Ojca w naszym imieniu i powróci w chwale dla wszystkich, którzy Go oczekują.
          </p>
          <p>
            <strong>5. Jezus Chrystus — Chrzczący Ogniem Ducha Świętego (Kpł 9:24; Mt 3:11; Dz 2:3–4):</strong> Ogień sprzed PANA trawiący ofiarę na ołtarzu zapowiada zstąpienie Ducha Świętego w dzień Pięćdziesiątnicy.
          </p>
          <p>
            <strong>6. Jezus Chrystus — Pan Naszego Życia Jako Żywej Ofiary (Kpł 9:24; Rz 12:1):</strong> Wdzięczność za Jego łaskę zapala w nas ogień pokornej, radosnej służby w każdy grudniowy piątek!
          </p>
          <div class="pt-2">
            <a href="/mojabiblia?book=LEV&chapter=9" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]">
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
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 9:1 → Kpł 8:33–35; J 20:19, 26 (Ósmy dzień nowego początku)</strong>: Dlaczego służba Aarona i Zmartwychwstanie otwierają nową erę właśnie ósmego dnia?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 9:4, 6 → Wj 16:10; Wj 40:34 (Obietnica chwały PANA)</strong>: Kiedy Bóg objawia swoją chwałę posłusznemu zgromadzeniu?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 9:7–8 → Hbr 5:1–3; Hbr 7:27 (Za siebie i za lud)</strong>: Na czym polega przepaść między słabością Aarona a bezgrzesznością Jezusa?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 9:11 → Kpł 8:17; Hbr 13:11–13 (Spalenie poza obozem)</strong>: Jak Golgota za bramą wypełnia symbol ofiary za grzech poza obozem?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 9:14 → Ps 51:8, 12; Ef 5:26 (Wnętrzności i nogi)</strong>: Czego uczy obmycie motywacji i kroków przed ołtarzem PANA?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 9:17 → Lb 28:3–4; Kpł 6:12 (Oprócz całopalenia porannego)</strong>: Dlaczego nawet wielkie święto nie znosi wierności porannej modlitwie?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 9:21 → Kpł 7:30–34; Ef 6:10 (Mostek i prawa łopatka)</strong>: Jak oddać Bogu zarówno uczucia serca, jak i moc codziennej pracy?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 9:22 → Lb 6:24–26; Łk 24:50–51 (Podniesione ręce)</strong>: Jak błogosławieństwo Aarona zapowiada Wniebowstąpienie Chrystusa?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 9:23 → Hbr 9:24, 28 (Wejście i wyjście ze świątyni)</strong>: Co daje nam pewność wstawiennictwa Jezusa przed obliczem Ojca?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 9:24 → 1 Krl 18:38; 2 Krn 7:1; Dz 2:3–4 (Ogień sprzed PANA)</strong>: Kiedy ogień Boży zstępuje na wiernie przygotowany ołtarz?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 9:24 → Ps 2:11; Ap 4:10–11 (Radość i upadek na twarz)</strong>: Jak połączyć radosny okrzyk uwielbienia z najgłębszą bojaźnią Bożą?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 9:1–24 → Rz 12:1–2; Hbr 12:28–29 (Żywa ofiara)</strong>: Jak przełożyć chwałę ósmego dnia na konkretne decyzje tego piątku?</div>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          8 Prawd z Dnia 79 — ósmy dzień posłuszeństwa, chwała i ogień — co zmienia się w moim patrzeniu
        </h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. Po każdym czasie cichej straży w szkole Boga nadchodzi „ósmy dzień” owocnej służby (Kpł 9:1).</strong></p>
          <p>• <strong>2. Nie służę innym bez pokornego przyjścia z własnym sercem po oczyszczenie Chrystusa (Kpł 9:7; Hbr 9:14).</strong></p>
          <p>• <strong>3. Dokładne posłuszeństwo Bożemu Słowu zawsze poprzedza objawienie Jego chwały (Kpł 9:6, 23).</strong></p>
          <p>• <strong>4. Wielkie wyzwania nie zwalniają mnie z codziennej porannej modlitwy i Słowa (Kpł 9:17).</strong></p>
          <p>• <strong>5. Oddaję PANU zarówno uczucia serca (mostek), jak i codzienną siłę pracy (prawą łopatkę — Kpł 9:21).</strong></p>
          <p>• <strong>6. Żyję pod podniesionymi rękami błogosławieństwa Jezusa, mojego Arcykapłana (Kpł 9:22; Łk 24:50).</strong></p>
          <p>• <strong>7. Prawdziwy ogień uwielbienia pochodzi z nieba od Ducha Świętego, nigdy z ludzkiej manipulacji (Kpł 9:24; Dz 2:3–4).</strong></p>
          <p>• <strong>8. Moja postawa przed Bogiem łączy radosny okrzyk wdzięczności z pokorą na twarzy w każdy piątek (Kpł 9:24; Rz 12:1)!</strong></p>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Refleksja Osobista — Spójrz w Światło Słowa (${READING})
        </h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Czy pamiętasz w swojej odpowiedzialności o kolejności z Kpł 9:7 — najpierw własne serce pod krzyż po łaskę, potem pomoc innym?</p>
          <p>2. Co dziś w Twoim życiu jest jak „ósmy dzień” — czas wyjścia z przygotowania do odważnego kroku wiary (Kpł 9:1)?</p>
          <p>3. Czy w codziennym zgiełku spodziewasz się spotkania z chwałą Boga, czy działasz już tylko z rutyny (Kpł 9:4–6)?</p>
          <p>4. Jak chronisz swoją „poranną ofiarę całopalną” Słowa i modlitwy pośród napiętego grafiku tygodnia (Kpł 9:17)?</p>
          <p>5. Czym w tym tygodniu są Twoje „mostek i prawa łopatka” kołysane z wdzięcznością przed PANEM (Kpł 9:21)?</p>
          <p>6. Komu możesz dziś zanieść szczere błogosławieństwo pokoju podniesionymi rękami służby (Kpł 9:22)?</p>
          <p>7. Czy w Twojej wierze jest miejsce równocześnie na szczerą radość uwielbienia i na pokorne padnięcie na twarz przed świętością Boga (Kpł 9:24)?</p>
          <p>8. Co położysz dziś na ołtarzu jako „ofiarę żywą” (Rz 12:1), prosząc o świeży ogień Ducha Świętego?</p>
        </div>
      $2`
);

html = html.replace(/20 Pytań z Kpł 8 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Kpł 9 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Kpł 8/g, `Po przeczytaniu Kpł 9`);

html = html.replace(
  /(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Przyjmuję Łaskę Arcykapłana i Składam Życie na Ołtarzu Bożego Ognia!
        </h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>
            Dziewiąty rozdział Księgi Kapłańskiej prowadzi nas od cichej straży do widzialnej odpowiedzi Boga: pokorne oczyszczenie sumienia we krwi Chrystusa, wierne wykonanie Słowa, wzajemne błogosławieństwo oraz ogień Ducha Świętego zapalający codzienność!
          </p>
          <p>
            Podejmij dziś osobistą decyzję w ten grudniowy piątek: stań najpierw przed Jezusem po świeże oczyszczenie serca, a potem złóż Mu swoje ciało, czas i relacje jako żywą ofiarę!
          </p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">
              „Panie Jezu Chryste, mój bezgrzeszny Arcykapłanie! Dziękuję Ci, że przez Ducha wiecznego ofiarowałeś Bogu samego Siebie bez skazy, aby oczyścić moje sumienie z martwych uczynków do służby Bogu żywemu. Dzisiaj przyjmuję Twoje błogosławieństwo, kładę moje serce, pracę i kroki na Twój ołtarz jako ofiarę żywą i proszę Cię o świeży ogień Ducha Świętego na cały ten piątek!”
            </p>
          </div>
        </div>
      $2`
);

html = html.replace(
  /(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/,
  `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">
          Modlitwa o Ogień Ducha Świętego, Czyste Sumienie i Błogosławieństwo Domu
        </h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          <p>
            Ojcze chwały i świętego ognia! Dziękujemy Ci za świadectwo ósmego dnia w dziewiątym rozdziale Księgi Kapłańskiej, w którym po czasie cichego oczekiwania wyprowadzasz swój lud do służby i odpowiadasz objawieniem swojej obecności.
          </p>
          <p>
            Przepraszamy Cię, Panie, za każdą próbę działania dla innych bez wcześniejszego przyjścia pod krzyż Chrystusa po przebaczenie i pokorę, oraz za chwile, w których traciliśmy pragnienie Twojej świętej chwały.
          </p>
          <p>
            Panie Jezu Chryste, nasz bezgrzeszny Arcykapłanie, podnieś nad nami swoje błogosławiące ręce, oczyść nasze sumienia Twoją krwią i ześlij ogień Ducha Świętego na nasze serca, domy i pracę przez cały ten piątek. Amen!
          </p>
        </div>
      $2`
);
html = html.replace(/<span>Modlitwa na 17 grudnia<\/span>/g, `<span>Modlitwa na 18 grudnia</span>`);

html = html.replace(
  /(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/,
  `$1<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>1. Przeczytaj cały rozdział Kpł 9:1–24 w przekładzie UBG i zapamiętaj werset Kpł 9:24 o ogniu sprzed PANA oraz radości i pokorze ludu.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>2. Przeczytaj Hbr 9:11–14, Hbr 9:24–28, Łk 24:50–51, Dz 2:3–4 oraz Rz 12:1–2, łącząc ołtarz Kpł 9 z dziełem Jezusa Chrystusa.</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>3. Zanim zaczniesz pomagać innym, przyjdź sam na cichą modlitwę oczyszczenia sumienia i wdzięczności pod krzyż Chrystusa (Kpł 9:7).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>4. Strzeż swojej codziennej „porannej ofiary”: znajdź 10 minut na Słowo Boże i modlitwę mimo piątkowego pośpiechu (Kpł 9:17).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>5. Oddaj dziś świadomie PANU w modlitwie „mostek i prawą łopatkę” — zarówno swoje troski serca, jak i konkretną pracę rąk (Kpł 9:21).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>6. Wypowiedz dziś słowo szczerego błogosławieństwa i pokoju wobec domownika, współpracownika lub przyjaciela potrzebującego otuchy (Kpł 9:22).</span>
          </label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition">
            <input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 rounded text-amber-500 focus:ring-amber-400">
            <span>7. Rozwiąż wszystkie 20 pytań quizu z Kpł 9 i oznacz Dzień 79 jako ukończony w Akademii Biblijnej.</span>
          </label>
        $2`
);

html = html.replace(
  /<section class="p-6 rounded-2xl bg-\[#0E121A\][\s\S]*?id="jutro"[\s\S]*?<\/section>/,
  `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
      <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
        JUTRO — 19 GRUDNIA
      </div>
      <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
        DZIEŃ 80 — OBCY OGIEŃ NADABA I ABIHU ORAZ ŚWIĘTOŚĆ SŁUŻBY PRZED PANEM (Kpł 10:1–20)
      </h3>
      <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4">
        Dzień 80: Jutro wstrząsające ostrzeżenie przed „obcym ogniem” synów Aarona, powaga Bożej świętości oraz nauka rozróżniania między świętym a pospolitym przed obliczem PANA (Kpł 10:1–20).
      </p>
      <div class="flex items-center gap-3 flex-wrap">
        <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
          <span>Dostępne od północy (19 grudnia 2026)</span>
        </span>
        <a href="/akademia/kurscodzienny" class="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-amber-300 hover:text-white text-xs font-bold transition min-h-[44px] flex items-center">
          ← Wróć do spisu kursu
        </a>
      </div>
    </section>`
);

const quizData79 = `// ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 9:1–24) ──\n    const QUIZ_DATA = ${JSON.stringify(quizItems.map(({ q, a, c }) => ({ q, a, c })), null, 6)};`;
html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData79);
html = html.replace(/Doskonale! Znasz na wskroś 8\. rozdział Księgi Kapłańskiej!/g, `Doskonale! Znasz na wskroś 9. rozdział Księgi Kapłańskiej!`);
html = html.replace(/kc_day78_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day78'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay78/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 78 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 78 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(
  /new SpeechSynthesisUtterance\("[^"]+"\)/,
  `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Kapłańska 9:24.")`
);
html = html.replace(/Dzień 78/g, `Dzień ${DAY_NUM}`);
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
        tytul: `Dzień ${DAY_NUM}: PIERWSZA SŁUŻBA ÓSMEGO DNIA, CHWAŁA PANA I OGIEŃ Z NIEBA NA OŁTARZ (${READING})`,
        opis: 'Po siedmiu dniach konsekracji następuje dzień służby: ofiary za kapłanów i za lud, podwójne błogosławieństwo oraz ogień sprzed PANA zapalający ołtarz (Kpł 9:1–24)',
      },
      szukaj: {
        opis: 'Kurs Codzienny Pisma Świętego — Dzień 79 (18 grudnia 2026). Księga Kapłańska 9:1–24: Ósmy dzień służby, chwała PANA i ogień na ołtarzu w świetle Hbr 9.',
        tagi: ['lekcja 79', 'ogień sprzed pana', 'chwała pana', 'aaron', 'mojżesz', 'kpł 9', 'księga kapłańska', 'arcykapłan'],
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

console.log('🎉 Wygenerowano kompletny pakiet Dnia 79 (DOCX, pakiet 5 wersji, 4 Clean URLs, kolejka 2026-12-18)!');
