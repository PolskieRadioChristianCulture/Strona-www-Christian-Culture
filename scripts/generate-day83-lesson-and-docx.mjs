#!/usr/bin/env node
/**
 * Generator Bufora Dnia 83 Kursu Codziennego „Z Biblią za Pan Brat” (22 grudnia 2026 r., Wtorek)
 * KSIĘGA KAPŁAŃSKA — Rozdział 13 (Kpł 13:1–59, UBG-2025)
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
} from 'docx';

const REPO = 'C:/Users/czark/Christian_Culture_Projekty/polskieradio.cc';
const DAY_NUM = 83;
const PREV_DAY = 82;
const DATE_STR = '2026-12-22';
const DATE_FORMATTED = '22 GRUDNIA 2026 R. (WTOREK)';
const DATE_SHORT_UPPER = '22 GRUDNIA 2026 • WTOREK';
const BOOK = 'KSIĘGA KAPŁAŃSKA';
const READING = 'Kpł 13:1–59';
const TITLE = 'PRAWO O TRĄDZIE, ROZEZNAWANIU SKAŻENIA I UZDROWICIELU JEZUSIE';
const SUBTITLE =
  'Troska o zdrowie całej wspólnoty, cierpliwe rozeznanie kapłana w kwarantannie i zdumiewające współczucie Jezusa, który dotknął trędowatego i rzekł: „Chcę, bądź oczyszczony!” (Kpł 13:1–59; Mt 8:2–3)';
const MEMORY_REF = 'Ewangelia Mateusza 8:3 / Księga Kapłańska 13:13 (UBG)';
const MEMORY_VERSE_QUOTE =
  'A Jezus wyciągnął rękę, dotknął go i powiedział: Chcę, bądź oczyszczony! I natychmiast jego trąd został oczyszczony.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — Ewangelia Mateusza 8:3 (UBG)`;
const THEME =
  'Trzynasty rozdział Księgi Kapłańskiej liczy pięćdziesiąt dziewięć wersetów i uczy uważnego, odpowiedzialnego rozeznawania chorób skóry oraz pleśni na szatach (Kpł 13:1–59). Kapłan nie wydawał pochopnych wyroków — stosował siedmiodniową obserwację, aby nikogo nie skrzywdzić i chronić obóz przed zakażeniem. Na tym tle jeszcze wyraźniej jaśnieje cud z Ewangelii Mateusza 8:2–3: Jezus nie cofnął się przed trędowatym, lecz wyciągnął rękę, dotknął go i przywrócił zarówno zdrowie, jak i miejsce we wspólnocie!';

const IMG_FILENAME = 'kc_day_83_uzdrowienie_i_powrot_do_wspolnoty.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2026) — Księga Kapłańska 13:1–59 (UBG)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const lev13 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bible/ubg-2025/LEV-013.json'), 'utf8'));
if (!lev13.verses || lev13.verses.length !== 59) {
  throw new Error(`Nieoczekiwana liczba wersetów w LEV-013.json: ${lev13.verses?.length}`);
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/&gt;/g, '&gt;').replace(/>/g, '&gt;');
const buildVersesParagraphsHtml = () =>
  lev13.verses
    .map((v) => `          <p><sup class="text-amber-400 font-bold mr-1">${v.number}</sup>${escapeHtml(v.text.trim())}</p>`)
    .join('\n');

const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Osiemdziesiąty Trzeci

Czy zastanawiałeś się kiedyś, dlaczego w trzynastym rozdziale Księgi Kapłańskiej Bóg nakazuje kapłanom prowadzić tak dokładne i cierpliwe badania znamion choroby, a na koniec pokazuje, że jedyną drogą powrotu dla trędowatego będzie spotkanie z Tym, który sam zechce go dotknąć i oczyścić?

Zatrzymaj się na chwilę w ten wtorkowy poranek, dwudziestego drugiego grudnia dwa tysiące dwudziestego szóstego roku. Trzynasty rozdział Księgi Kapłańskiej jest długi — liczy aż pięćdziesiąt dziewięć wersetów. Dla wielu czytelników bywa trudny, bo mówi o wysypkach, owrzodzeniach, kwarantannie poza obozem i sprawdzaniu szat. Tato, czego uczysz nas dzisiaj przez tak szczegółowe przepisy sanitarne i wspólnotowe?

Przeczytajmy ten rozdział z uważnością serca. Po pierwsze, kapłan miał badać chorego bez uprzedzeń i pośpiechu: gdy objawy nie były jednoznaczne, zamykał go na siedem dni, a potem badał ponownie (Kpł 13:4–5). Chroniono w ten sposób zarówno zdrowie całego obozu Izraela, jak i samego człowieka przed pochopnym wykluczeniem. Po drugie, w wersetach od czterdziestego piątego do czterdziestego szóstego widzimy dramatyczną samotność trędowatego, który musiał mieszkać osobno poza obozem. Ta zewnętrzna choroba stała się w Piśmie Świętym czytelnym obrazem grzechu — skażenia, które oddziela człowieka od wspólnoty i którego sam człowiek nie potrafi wyleczyć własną siłą.

Medycyna i zdrowie publiczne od wieków potwierdzają mądrość kwarantanny i wczesnej obserwacji w ograniczaniu chorób zakaźnych — w starożytnym świecie Izrael otrzymał zasady higieny i ochrony wspólnoty, które wyprzedzały swoją epokę.

Prawda Nowego Testamentu rozświetla ten rozdział z niezwykłą mocą! Gdy trędowaty podszedł do Jezusa i powiedział: „Panie, jeśli chcesz, możesz mnie oczyścić”, Pan nie uciekł w obawie przed nieczystością. Ewangelia Mateusza w rozdziale ósmym, wersecie trzecim mówi: „A Jezus wyciągnął rękę, dotknął go i powiedział: Chcę, bądź oczyszczony! I natychmiast jego trąd został oczyszczony”. Zamiast zarazić się nieczystością, Święty Syn Boży przekazał choremu Swoją czystość, zdrowie i powrót do rodziny!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„A Jezus wyciągnął rękę, dotknął go i powiedział: Chcę, bądź oczyszczony! I natychmiast jego trąd został oczyszczony.” (Ewangelia Mateusza, rozdział ósmy, werset trzeci, UBG)

Zadanie Taktyczne:
Przeczytaj dziś trzynasty rozdział Księgi Kapłańskiej oraz Ewangelię Mateusza, rozdział ósmy, wersety od pierwszego do czwartego. Jeśli znasz osobę samotną, chorą lub zepchniętą na margines, okaż jej dzisiaj konkretne dobro, rozmowę i modlitwę.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Panie Jezu Chryste, Ty wyciągasz rękę tam, gdzie inni się odwracają, i oczyszczasz serce z wszelkiego skażenia grzechu. Dziękujemy Ci za Twoją troskę o nasze zdrowie i wspólnotę. Ucz nas roztropności, cierpliwego rozeznawania oraz odwagi, by nieść Twoją miłość ludziom samotnym i potrzebującym. Amen.

Błogosławieństwo:
Niech oczyszczająca łaska i bliskość Pana Jezusa Chrystusa strzegą dziś Twojego serca, ciała i domu. Dobrego wtorku! Podaj dalej.`;

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 83 (22 grudnia 2026 r., Wtorek)
📖 Księga Kapłańska 13:1–59: Prawo o Trądzie, Rozeznawaniu Skażenia i Uzdrowicielu Jezusie (Mt 8:2–3)

W 83. dniu kursu (https://polskieradio.cc/akademia#kurscodzienny) czytamy Kpł 13:1–59 (https://polskieradio.cc/mojabiblia?book=LEV&chapter=13). Cierpliwa ochrona wspólnoty ze Starego Testamentu prowadzi nas wprost pod wyciągniętą dłoń Chrystusa: „Chcę, bądź oczyszczony!” (Mt 8:3).

Studiuj pełny tekst UBG, kody Stronga i quiz:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-83`;

const v3SmsText =
  'Dzień 83 (Kpł 13 / Mt 8:3): Jezus wyciągnął rękę, dotknął trędowatego i rzekł: „Chcę, bądź oczyszczony!”. Nie bój się przyjść do Niego. polskieradio.cc/akademia/kurscodzienny/dzien-83';

const v4VideoText =
  'Dlaczego w Kpł 13 kapłan nie potępiał od razu, lecz badał przez 7 dni — i jak to prowadzi wprost do cudu Jezusa w Mt 8:3? Zobacz w 60 sekund!';

const v5ArticleText = `PRAWO O TRĄDZIE W KPŁ 13 A DOTYK JEZUSA W MT 8:2–3
Trzynasty rozdział Księgi Kapłańskiej pokazuje roztropną ochronę zdrowia całego obozu poprzez kwarantannę i siedmiodniową obserwację, a Ewangelia Mateusza 8:3 ukazuje Chrystusa, który Słowem i dotykiem przywraca wykluczonych do życia we wspólnocie.`;

const quizItems = [
  { q: 'Ile wersetów liczy 13. rozdział Księgi Kapłańskiej?', a: ['59 wersetów', '8 wersetów', '24 wersety', '15 wersetów'], c: 0 },
  { q: 'Do kogo PAN przemówił na początku Kpł 13:1?', a: ['Do Mojżesza i Aarona', 'Tylko do Jozuego', 'Do króla Saula', 'Do Dawida'], c: 0 },
  { q: 'Kto oceniał znamiona choroby skóry w Izraelu według Kpł 13:2–3?', a: ['Kapłan Aaron lub jeden z jego synów kapłanów', 'Dowódca wojska', 'Poborca podatków', 'Kupiec z bram miasta'], c: 0 },
  { q: 'Na ile dni zamykano osobę do obserwacji, jeśli znamię nie było jednoznaczne (w. 4–5)?', a: ['Na siedem dni', 'Na jeden dzień', 'Na dziewięćdziesiąt dni', 'Na cały rok'], c: 0 },
  { q: 'Jakie dwie decyzje podejmował kapłan po sprawdzeniu znamienia?', a: ['Uznawał za czystego lub nieczystego', 'Nakładał grzywnę w srebrze lub złocie', 'Wysyłał do Egiptu', 'Kazał budować nowy namiot'], c: 0 },
  { q: 'Co robił kapłan, gdy objaw nie rozszerzył się po siedmiu dniach (w. 5–6)?', a: ['Badał ponownie siódmego dnia, a przy bladym znamieniu uznawał za czystego', 'Zamykał w ciemnej jaskini na zawsze', 'Spalał cały obóz', 'Wypędzał rodzinę'], c: 0 },
  { q: 'Kiedy zakażona osoba stawała się czysta po wypraniu szat (w. 6)?', a: ['Gdy plama zbladła i nie rozszerzyła się na skórze', 'Po trzech dniach postu bez wody', 'Po zapłaceniu daniny', 'Po przejściu przez rzekę'], c: 0 },
  { q: 'Czego dotyczyły wersety Kpł 13:47–59 oprócz chorób skóry człowieka?', a: ['Plagi trądu (pleśni/grzyba) na szatach wełnianych, lnianych i przedmiotach skórzanych', 'Zatrucia wody w rzekach', 'Budowy murów Jerycha', 'Podziału ziemi Kanaan'], c: 0 },
  { q: 'Gdzie mieszkał człowiek uznany za trędowatego według Kpł 13:46?', a: ['Osobno, poza obozem', 'W samym środku Namiotu Zgromadzenia', 'Na dworze królewskim', 'W świątyni'], c: 0 },
  { q: 'Jaki główny cel praktyczny miała zasada kwarantanny z Kpł 13?', a: ['Ochrona zdrowia całej wspólnoty i uniknięcie pochopnych wyroków', 'Ukaranie ubogich', 'Zbiórka złota', 'Zakaz modlitwy'], c: 0 },
  { q: 'Co według wersetu 45 robił trędowaty w czasach Starego Testamentu?', a: ['Ostrzegał innych wołając „Nieczysty, nieczysty!”, aby nikt się nie zaraził', 'Wchodził na uczty weselne', 'Zatajał chorobę przed sąsiadami', 'Pełnił służbę przy ołtarzu'], c: 0 },
  { q: 'Czego w Nowym Testamencie używa się jako obrazu trądu wymagającego oczyszczenia?', a: ['Grzechu oddzielającego człowieka od Boga i wspólnoty, z którego tylko Chrystus oczyszcza', 'Zwykłego kataru', 'Bogactwa materialnego', 'Umiejętności czytania'], c: 0 },
  { q: 'Co zrobił Jezus, gdy przyszedł do Niego trędowaty w Mt 8:3?', a: ['Wyciągnął rękę, dotknął go i rzekł: „Chcę, bądź oczyszczony!”', 'Uciekł na drugą stronę ulicy', 'Kazał mu wrócić za miesiąc', 'Odmówił pomocy'], c: 0 },
  { q: 'Kiedy trędowaty z Ewangelii Mateusza 8:3 został oczyszczony?', a: ['Natychmiast po słowie i dotyku Jezusa', 'Po siedmiu latach', 'Dopiero po powrocie do Galilei', 'Nie został uzdrowiony'], c: 0 },
  { q: 'Dokąd Jezus odesłał uzdrowionego w Mt 8:4 na świadectwo?', a: ['Aby ukazał się kapłanowi i złożył dar nakazany przez Mojżesza', 'Do Rzymu przed cesarza', 'Na pustynię na trzydzieści dni', 'Do Aten'], c: 0 },
  { q: 'Którą księgę Nowego Testamentu łączymy z dzisiejszym Kpł 13 w lekcji Dnia 83?', a: ['Ewangelię Mateusza 8:1–4', 'Księgę Objawienia 22', 'List do Filemona', 'Dzieje Apostolskie 28'], c: 0 },
  { q: 'Jakie hebrajskie słowo oznacza „nieczysty” w Kpł 13?', a: ['Tame (H2931)', 'Baruch (H1288)', 'Chasid (H2623)', 'Kadosz (H6918)'], c: 0 },
  { q: 'Jakie hebrajskie słowo oznacza „czysty” w Kpł 13?', a: ['Tahor (H2889)', 'Ra (H7451)', 'Chata (H2398)', 'Awen (H0205)'], c: 0 },
  { q: 'Co oznacza wypranie skażonej szaty i ponowne badanie po siedmiu dniach (w. 54)?', a: ['Cierpliwe rozróżnienie między trwałym zniszczeniem a tym, co da się uratować', 'Natychmiastowe wyrzucenie wszystkiego bez sprawdzenia', 'Brak troski o mienie', 'Obojętność kapłana'], c: 0 },
  { q: 'Jaka jest główna prawda duchowa Dnia 83?', a: ['Bóg chroni wspólnotę mądrym rozeznaniem, a Jezus z miłością dotyka i uzdrawia tych, których świat odsunął', 'Chorzy nie mają wstępu do modlitwy', 'Stary Testament zaprzecza miłosierdziu', 'Kwarantanna była bezcelowa'], c: 0 },
];

const templatePath = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', '2026-12-21', 'lekcja.html');
let html = fs.readFileSync(templatePath, 'utf8');

html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>Dzień ${DAY_NUM}: ${TITLE} (${READING}) | Z Biblią za Pan Brat — Christian Culture</title>`);
html = html.replace(
  /<meta name="description" content="[^"]*">/,
  `<meta name="description" content="Kurs Codzienny Dzień ${DAY_NUM} (${DATE_STR}): ${READING} — ${TITLE}. Studium UBG-2025, kody Stronga, quiz i modlitwa.">`
);
html = html.replace(/dzien-82/g, `dzien-${DAY_NUM}`);
html = html.replace(/Dzień 82/g, `Dzień ${DAY_NUM}`);
html = html.replace(/DZIEŃ 82/g, `DZIEŃ ${DAY_NUM}`);
html = html.replace(/21 GRUDNIA 2026 • PONIEDZIAŁEK/g, DATE_SHORT_UPPER);
html = html.replace(/21 grudnia 2026/g, '22 grudnia 2026');
html = html.replace(/21 grudnia/g, '22 grudnia');
html = html.replace(/kc_day82_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day82'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay82/g, `completeDay${DAY_NUM}`);
html = html.replace(/dzien-81/g, `dzien-${PREV_DAY}`);
html = html.replace(/← Dzień 81/g, `← Dzień ${PREV_DAY}`);
html = html.replace(/kc_day_82_oczyszczenie_po_narodzinach\.jpg/g, IMG_FILENAME);
html = html.replace(/Kpł 12:1–8/g, READING);
html = html.replace(/Kpł 12:/g, 'Kpł 13:');
html = html.replace(/Kpł 12\b/g, 'Kpł 13');
html = html.replace(/KPŁ 12:/g, 'KPŁ 13:');
html = html.replace(/KPŁ 12\b/g, 'KPŁ 13');
html = html.replace(/LEV-012/g, 'LEV-013');
html = html.replace(/book=LEV&amp;chapter=12/g, 'book=LEV&amp;chapter=13');
html = html.replace(/book=LEV&chapter=12/g, 'book=LEV&chapter=13');
html = html.replace(/12\. rozdział Księgi Kapłańskiej/g, '13. rozdział Księgi Kapłańskiej');
html = html.replace(/82\. dniu/g, '83. dniu');
html = html.replace(/Dnia 82/g, `Dnia ${DAY_NUM}`);
html = html.replace(/Dzie%C5%84%2082/g, `Dzie%C5%84%20${DAY_NUM}`);

html = html.replace(
  /(<h1 class="font-serif text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight mb-4">)[\s\S]*?(<\/h1>)/,
  `$1Dzień ${DAY_NUM}: ${TITLE}$2`
);
html = html.replace(
  /(<p class="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-3xl mb-6">)[\s\S]*?(<\/p>)/,
  `$1${SUBTITLE}$2`
);
html = html.replace(/Ilustracja biblijna Christian Culture Academy \(2026\) — [^<]+/g, IMG_CAPTION);

html = html.replace(
  /(<!-- ── ZŁOTY WERSET ── -->[\s\S]*?<blockquote[^>]*>)[\s\S]*?(<\/blockquote>)/,
  `$1„${MEMORY_VERSE_QUOTE}”$2`
);
html = html.replace(
  /(<!-- ── ZŁOTY WERSET ── -->[\s\S]*?<figcaption[^>]*>)[\s\S]*?(<\/figcaption>)/,
  `$1— ${MEMORY_REF}$2`
);
html = html.replace(
  /new SpeechSynthesisUtterance\("[^"]+"\)/,
  `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Ewangelia Mateusza 8:3.")`
);

html = html.replace(
  /(<div id="bible-text-container"[^>]*>\s*)[\s\S]*?(\s*<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE)/,
  `$1${buildVersesParagraphsHtml()}$2`
);

html = html.replace(
  /<!-- KLUCZE JĘZYKOWE & KODY STRONGA -->[\s\S]*?<\/section>/,
  `<!-- KLUCZE JĘZYKOWE & KODY STRONGA -->
      <section class="kc-card">
        <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-gold mb-4">
          <i class="fa-solid fa-spell-check text-amber-400"></i>
          <span>Klucze Językowe &amp; Kody Stronga (Kpł 13:1–59)</span>
        </div>
        <p class="text-xs text-zinc-300 mb-4 leading-relaxed font-serif">
          Terminy hebrajskie i greckie budujące przesłanie 13. rozdziału Księgi Kapłańskiej i Mt 8:3 (trąd tsaraat, kapłan kohen, zamykać na obserwację sagar, nieczysty tame, czysty tahor, dotknąć haptomai):</p>
        <div class="flex flex-wrap gap-2">
          <span class="strong-chip"><span class="strong-id">H6883</span> <span class="strong-orig">צָרַעַת (tsaraat)</span> — choroba skóry lub skażenie szat wymagające odłączenia (Kpł 13:2, 47)</span>
          <span class="strong-chip"><span class="strong-id">H3548</span> <span class="strong-orig">כֹּהֵן (kohen)</span> — kapłan badający znamię z cierpliwością i odpowiedzialnością (Kpł 13:2–6)</span>
          <span class="strong-chip"><span class="strong-id">H5462</span> <span class="strong-orig">סָגַר (sagar)</span> — zamknąć na siedem dni obserwacji przed decyzją (Kpł 13:4–5)</span>
          <span class="strong-chip"><span class="strong-id">H2931</span> <span class="strong-orig">טָמֵא (tame)</span> — nieczysty rytualnie lub zakaźny dla obozu (Kpł 13:3, 45)</span>
          <span class="strong-chip"><span class="strong-id">H2889</span> <span class="strong-orig">טָהוֹר (tahor)</span> — czysty i przywrócony do społeczności (Kpł 13:6, 13)</span>
          <span class="strong-chip"><span class="strong-id">G680</span> <span class="strong-orig">ἅπτομαι (haptomai)</span> — dotknąć; Chrystus wyciąga rękę ku trędowatemu (Mt 8:3)</span>
        </div>
      </section>`
);

html = html.replace(
  /<section class="p-6 rounded-2xl bg-\[#0E121A\][\s\S]*?id="jutro"[\s\S]*?<\/section>/,
  `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
      <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">
        JUTRO — 23 GRUDNIA
      </div>
      <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">
        DZIEŃ 84 — OBRZĘD OCZYSZCZENIA TRĘDOWATEGO I POWRÓT DO ŻYCIA (Kpł 14:1–57)
      </h3>
      <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4">
        Dzień 84: Jutro piękny obraz oczyszczenia dwoma ptakami, wodą źródlaną i krwią — zapowiedź śmierci i zmartwychwstania Chrystusa przywracających grzesznika Bogu (Kpł 14:1–57).
      </p>
      <div class="flex items-center gap-3 flex-wrap">
        <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]">
          <span>Dostępne od północy (23 grudnia 2026)</span>
        </span>
        <a href="/akademia/kurscodzienny" class="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-amber-300 hover:text-white text-xs font-bold transition min-h-[44px] flex items-center">
          ← Wróć do spisu kursu
        </a>
      </div>
    </section>`
);

const quizData83 = `// ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 13:1–59) ──\n    const QUIZ_DATA = ${JSON.stringify(quizItems.map(({ q, a, c }) => ({ q, a, c })), null, 6)};`;
html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData83);
html = html.replace(/cc-daily-course-share\.js\?v=[\w.-]+/g, 'cc-daily-course-share.js?v=20261203_svg3');

fs.mkdirSync(path.join(QUEUE_DIR, 'obrazy'), { recursive: true });
fs.writeFileSync(path.join(QUEUE_DIR, 'lekcja.html'), html, 'utf8');
fs.writeFileSync(
  path.join(QUEUE_DIR, 'meta.json'),
  JSON.stringify(
    {
      data: DATE_STR,
      dzien: DAY_NUM,
      zatwierdzil: '@A001 + Prezes CC',
      zatwierdzono: new Date().toISOString(),
      karta: {
        tytul: `Dzień ${DAY_NUM}: ${TITLE} (${READING})`,
        opis: 'Rozeznawanie choroby i troska o wspólnotę w Kpł 13 oraz dotyk Jezusa oczyszczający trędowatego w Mt 8:3',
      },
      szukaj: {
        opis: 'Kurs Codzienny Pisma Świętego — Dzień 83 (22 grudnia 2026). Księga Kapłańska 13:1–59: Prawo o trądzie, rozeznawaniu skażenia i Uzdrowicielu Jezusie.',
        tagi: ['lekcja 83', 'trąd', 'oczyszczenie', 'kpł 13', 'mt 8:3', 'księga kapłańska', 'ubg'],
      },
      pozostalosciSprawdzone: true,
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

const doc = new Document({
  sections: [
    {
      children: [
        new Paragraph({
          text: `☀️ Z Biblią za Pan Brat — Dzień ${DAY_NUM} (${DATE_FORMATTED})`,
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
        }),
        new Paragraph({
          children: [new TextRun({ text: `${TITLE} (${READING})`, bold: true, size: 24 })],
          spacing: { after: 200 },
        }),
        new Paragraph({ text: MEMORY_VERSE, spacing: { after: 200 } }),
        new Paragraph({ text: 'WERSJA 1 — PORANNA / APLIKACJA (TTS)', heading: HeadingLevel.HEADING_2 }),
        ...v1TtsText.split('\n\n').map((p) => new Paragraph({ text: p, spacing: { after: 120 } })),
        new Paragraph({ text: 'WERSJA 2 — WWW / WHATSAPP', heading: HeadingLevel.HEADING_2 }),
        new Paragraph({ text: v2WebText, spacing: { after: 160 } }),
        new Paragraph({ text: 'WERSJA 3 — SMS / KRÓTKA', heading: HeadingLevel.HEADING_2 }),
        new Paragraph({ text: v3SmsText, spacing: { after: 160 } }),
        new Paragraph({ text: 'WERSJA 4 — WIDEO / SHORTS', heading: HeadingLevel.HEADING_2 }),
        new Paragraph({ text: v4VideoText, spacing: { after: 160 } }),
        new Paragraph({ text: 'WERSJA 5 — ARTYKUŁ CCN', heading: HeadingLevel.HEADING_2 }),
        new Paragraph({ text: v5ArticleText, spacing: { after: 160 } }),
      ],
    },
  ],
});

const docxBuf = await Packer.toBuffer(doc);
const docxName = `Z_Biblia_za_Pan_Brat_Dzien_${DAY_NUM}_${DATE_STR}.docx`;
fs.writeFileSync(path.join(QUEUE_DIR, docxName), docxBuf);
const desktopDir = 'C:/Users/czark/Desktop/Rozważania_Kurs_Codzienny';
if (fs.existsSync(desktopDir)) fs.writeFileSync(path.join(desktopDir, docxName), docxBuf);
const gdriveDir = 'H:/Mój dysk/Kurs Codzienny Z Biblią za Pan Brat';
if (fs.existsSync(gdriveDir)) fs.writeFileSync(path.join(gdriveDir, docxName), docxBuf);

console.log(`✅ Wygenerowano bufor Dnia ${DAY_NUM} (${DATE_STR}) w ${QUEUE_DIR} + ${docxName}`);
