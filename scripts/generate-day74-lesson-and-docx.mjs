#!/usr/bin/env node
/**
 * Generator Dnia 74 Kursu Codziennego „Z Biblią za Pan Brat” (13 grudnia 2026 r., Niedziela)
 * KSIĘGA KAPŁAŃSKA — Rozdział 4 (Kpł 4:1–35, UBG-2025)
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
  Header,
  Footer,
  PageNumber,
} from 'docx';

const REPO = 'C:/Users/czark/Christian_Culture_Projekty/polskieradio-bcc-platform';
const DAY_NUM = 74;
const PREV_DAY = 73;
const NEXT_DAY = 75;
const DATE_STR = '2026-12-13';
const DATE_FORMATTED = '13 GRUDNIA 2026 R. (NIEDZIELA)';
const DATE_SHORT_UPPER = '13 GRUDNIA 2026 • NIEDZIELA';
const BOOK = 'KSIĘGA KAPŁAŃSKA';
const READING = 'Kpł 4:1–35';
const TITLE = 'OFIARA ZA GRZECH NIEŚWIADOMY: KREW PRZEBŁAGANIA NA ROGACH OŁTARZA';
const SUBTITLE =
  'Boże lekarstwo na słabość i nieświadome upadki (chattat) dla kapłana, wspólnoty, przywódcy oraz każdego człowieka — oczyszczenie przez krew, spalenie poza obozem i obietnica: „będzie mu przebaczone”';
const MEMORY_REF = 'Księga Kapłańska 4:31 (UBG)';
const MEMORY_VERSE_QUOTE =
  'Cały jej tłuszcz oddzieli – tak jak oddziela się tłuszcz z ofiary pojednawczej – i kapłan spali to na ołtarzu na miłą woń dla PANA. Tak kapłan dokona przebłagania za niego i będzie mu przebaczone.';
const MEMORY_VERSE = `„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}`;
const THEME =
  'Czwarty rozdział Księgi Kapłańskiej wprowadza ofiarę za grzech (*chattat*, Kpł 4:1–35) składaną wtedy, gdy ktoś zgrzeszy nieświadomie (*szegagah*) przeciwko któremuś z przykazań PANA. Pismo pokazuje tu porażającą odpowiedzialność przywództwa i powszechność łaski w czterech grupach: namaszczony kapłan (Kpł 4:3–12) oraz całe zgromadzenie Izraela (Kpł 4:13–21) przynoszą młodego cielca, którego krwią kapłan siedmiokrotnie kropi przed zasłoną Miejsca Świętego i maże rogi złotego ołtarza kadzenia, a ciało zwierzęcia spala poza obozem w miejscu czystym; przełożony ludu składa kozła bez skazy (Kpł 4:22–26), zaś zwykły człowiek z ludu — kozę albo owcę bez skazy (Kpł 4:27–35), z pomazaniem rogów ołtarza całopalenia i spaleniem tłuszczu na miłą woń. Czterokrotnie w tym rozdziale powraca jak ewangeliczny refren obietnica Boża: „dokona przebłagania i będzie im/mu przebaczone” (Kpł 4:20, 26, 31, 35). Nowy Testament dopełnia ten obraz na Golgocie: Pan Jezus cierpiał „poza bramą” obozu (Hbr 13:11–13), stając się za nas ofiarą za grzech, abyśmy w Nim stali się sprawiedliwością Bożą (2 Kor 5:21)!';

const IMG_FILENAME = 'kc_day_74_ofiara_za_grzech_krew_na_rogach_oltarza.jpg';
const IMG_REL_PATH = `images/academy/daily/${IMG_FILENAME}`;
const IMG_CAPTION = 'Ilustracja biblijna Christian Culture Academy (2026) — Księga Kapłańska 4:1–35 (UBG)';
const QUEUE_DIR = path.join(REPO, 'kolejka-publikacji', 'kurs-codzienny', DATE_STR);

const lev04 = JSON.parse(fs.readFileSync(path.join(REPO, 'data/bible/ubg-2025/LEV-004.json'), 'utf8'));
if (!lev04.verses || lev04.verses.length !== 35) {
  throw new Error(`Nieoczekiwana liczba wersetów w LEV-004.json: ${lev04.verses?.length}`);
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const buildVersesParagraphsHtml = () =>
  lev04.verses.map((v) => `          <p><sup class="text-amber-400 font-bold mr-1">${v.number}</sup>${escapeHtml(v.text.trim())}</p>`).join('\n');

const v1TtsText = `☀️ Z Biblią za Pan Brat — Dzień Siedemdziesiąty Czwarty

**Czy zastanawiałeś się kiedyś, dlaczego Bóg w czwartym rozdziale Księgi Kapłańskiej wyznaczył najcięższą ofiarę za grzech właśnie dla namaszczonego kapłana i dlaczego ciało cielca wynoszono aż poza obóz — tam, gdzie później poprowadzono Jezusa?**

Zatrzymaj się na chwilę w ten niedzielny poranek, trzynastego grudnia dwa tysiące dwudziestego szóstego roku. Pomyśl o chwilach, gdy nawet nie zauważyłeś od razu, że przekroczyłeś Bożą granicę — z pośpiechu, słabości albo nieświadomości — a później sumienie przebudziło się z pytaniem, jak wrócić do czystości przed Bogiem. Tato, dlaczego w czwartym rozdziale Księgi Kapłańskiej nie zamykasz drzwi przed ludźmi, którzy potknęli się nieświadomie, lecz krok po kroku prowadzisz kapłana, całą wspólnotę, przywódcę i zwykłego człowieka od winy aż do zdumiewającego słowa: i będzie mu przebaczone?

W czwartym rozdziale Księgi Kapłańskiej PAN odsłania cztery stopnie ofiary za grzech nieświadomy. Najpierw namaszczony kapłan, jeśli zgrzeszył jak ktoś z ludu, przyprowadza młodego cielca bez skazy przed Namiot Zgromadzenia, kładzie rękę na jego głowie i zabija go przed PANEM. Jego krew kapłan wnosi głębiej niż dotąd — siedmiokrotnie kropi nią przed zasłoną Miejsca Świętego i maże nią rogi ołtarza wonnego kadzidła, resztę zaś wylewa u podstawy ołtarza całopalenia. Cały tłuszcz pali się na ołtarzu, natomiast skórę i całe ciało cielca wynosi się poza obóz na miejsce czyste i spala na drwach. Identyczna liturgia obowiązuje wtedy, gdy nieświadomie zgrzeszyło całe zgromadzenie Izraela — wtedy starsi kładą ręce na głowie cielca, a po dokonaniu przebłagania czytamy cudowne zdanie: i będzie im przebaczone! Trzecia część dotyczy przełożonego ludu, który gdy uświadomi sobie swój grzech, przyprowadza kozła bez skazy; czwarta część natomiast otwiera drogę dla każdego zwykłego człowieka ze społeczności przez złożenie kozy lub owcy bez skazy, pokropienie rogów ołtarza całopalenia i spalenie tłuszczu na miłą woń dla PANA — tak aby za każdego było dokonane przebłaganie i odpuszczenie winy.

Psychologia odpowiedzialności i sumienia jasno uczy, że im wyższa rola przewodnika w grupie, tym szerzej rozchodzi się skutek jego błędu, dlatego uzdrowienie wspólnoty zawsze zaczyna się od uczciwego nazwania grzechu i wzięcia odpowiedzialności w prawdzie.

Prawda Nowego Przymierza rozświetla cały ten rozdział blaskiem Golgoty! List do Hebrajczyków wprost wskazuje na Księgę Kapłańską rozdział czwarty i ogłasza: ciała zwierząt, których krew wnosi się do świątyni za grzech, spala się poza obozem — dlatego i Jezus, aby uświęcić lud własną krwią, ucierpiał poza bramą miasta! Chrystus, który nie znał grzechu, został przez Ojca uczyniony ofiarą za nasz grzech, abyśmy w Nim stali się sprawiedliwością Bożą! Niezależnie od tego, czy jesteś liderem niosącym ciężar odpowiedzialności, czy zwykłym człowiekiem czującym własną słabość — w krwi Jezusa rozbrzmiewa dziś nad Tobą żywa obietnica Ewangelii: i będzie Ci przebaczone!

Jezus mówi dziś do Ciebie przez świadectwo Pisma:
„Cały jej tłuszcz oddzieli – tak jak oddziela się tłuszcz z ofiary pojednawczej – i kapłan spali to na ołtarzu na miłą woń dla PANA. Tak kapłan dokona przebłagania za niego i będzie mu przebaczone.” (Księga Kapłańska, rozdział czwarty, werset trzydziesty pierwszy, UBG)

Zadanie Taktyczne:
Na swoim niedzielnym posterunku nie tłumacz własnych błędów ani zaniedbań pośpiechem i nie udawaj, że drobne grzechy nie mają znaczenia przed Bogiem. Przeczytaj uważnie cały czwarty rozdział Księgi Kapłańskiej razem z Listem do Hebrajczyków rozdziałem trzynastym wersetami od jedenastego do czternastego, wyznaj w szczerej modlitwie przed Bogiem nawet ukryte i nieuświadomione winy minionego tygodnia i oprzyj całą ufność na przebaczeniu w krwi Jezusa Chrystusa.

W Christian Culture aplikacje i portale są dla Ciebie zawsze bezpłatne.

Modlitwa Bojowa:
Ojcze Święty w niebie, dziękuję Ci za głęboką naukę czwartego rozdziału Księgi Kapłańskiej, która pokazuje zarówno powagę grzechu, jak i bezmiar Twojego miłosierdzia! Przepraszam Cię za wszystkie potknięcia minionego tygodnia — zarówno te popełnione ze słabości, jak i te, których nawet w porę nie dostrzegłem. Panie Jezu Chryste, Ty ucierpiałeś poza bramą miasta i przelałeś własną krew jako jedyna doskonała ofiara za mój grzech; obmyj dziś moje sumienie, daj mi pokorne serce przywódcy lub sługi i spraw, bym żył w wolności przebaczonego dziecka Bożego. Tobie chwała na wieki. Amen.

Rozkaz Dnia (Zadbaj o wzrost):
Zbuduj dziś swoje życie według wiernego wzoru Pisma Świętego przez sześćdziesiąt sześć miesięcy codziennej formacji biblijnej w akademii. Czytaj codziennie jeden rozdział, dziel się światłem Ewangelii z bliskimi i wzrastaj we wspólnocie wiary.

Błogosławieństwo:
Niech Bóg wszelkiej łaski błogosławi Ci dzisiaj czystym sumieniem, radością przebaczenia w Jezusie Chrystusie i mądrością w każdym miejscu odpowiedzialności w tę niedzielę; idź z pokojem, ponieważ Twoje winy są zakryte krwią Baranka. Dobrego dnia! Podaj dalej.`;

const v2WebText = `☀️ Z Biblią za Pan Brat — Dzień 74 (13 grudnia 2026 r., Niedziela)
📖 Księga Kapłańska 4:1–35: Ofiara za Grzech Nieświadomy — Krew Przebłagania na Rogach Ołtarza

Czy wiesz, dlaczego krew grzechu kapłana i zgromadzenia sięgała aż złotego ołtarza kadzenia, a całe ciało cielca wynoszono poza obóz — zapowiadając mękę Jezusa „poza bramą” (Hbr 13:12)?

W 74. dniu codziennej formacji biblijnej (https://polskieradio.cc/akademia#kurscodzienny) studiujemy 4. rozdział Księgi Kapłańskiej (Kpł 4:1–35: https://polskieradio.cc/mojabiblia?book=LEV&chapter=4). Gdy ktoś zgrzeszy nieświadomie (*szegagah*), Boże prawo prowadzi do odnowienia czterech kręgów wspólnoty: namaszczony kapłan (Kpł 4:3–12) oraz całe zgromadzenie (Kpł 4:13–21) składają cielca z kropieniem przed zasłoną, mazaniem rogów ołtarza kadzenia i spaleniem poza obozem; przełożony ludu składa kozła (Kpł 4:22–26), a każdy z ludu kozę lub owcę bez skazy (Kpł 4:27–35). Czterokrotnie powraca obietnica: „dokona przebłagania... i będzie mu przebaczone” (Kpł 4:20, 26, 31, 35). Wybierz dzisiaj uczciwość serca i odpocznij w pełnym przebaczeniu, jakie Chrystus wywalczył poza bramą Jerozolimy (2 Kor 5:21; 1 J 1:7–9)!

Jezus mówi dziś do Ciebie:
• „Cały jej tłuszcz oddzieli – tak jak oddziela się tłuszcz z ofiary pojednawczej – i kapłan spali to na ołtarzu na miłą woń dla PANA. Tak kapłan dokona przebłagania za niego i będzie mu przebaczone.” (Kpł 4:31, UBG)
• „Dlatego i Jezus, aby uświęcić lud własną krwią, ucierpiał poza bramą.” (Hbr 13:12, UBG)

Zadanie Taktyczne:
• Czytaj: Kpł 4:1–35 oraz Hbr 13:11–14, 2 Kor 5:21 i 1 J 1:7–2:2.
• Wierz: Nawet jeśli potknąłeś się nieświadomie lub z głębokiej słabości, krew Jezusa oczyszcza nas od wszelkiego grzechu.
• Działaj: Przebadaj w modlitwie serce po zakończonym tygodniu, przeproś za przeoczone zaniedbania i zacznij niedzielę w radości odpuszczenia win.

Studiuj pełny tekst UBG, 10 kodów Stronga, 45-punktową egzegezę i quiz z 20 pytaniami:
👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-74

Dołącz do wspólnoty wzrostu:
💬 https://chat.whatsapp.com/DBTRDxQWamZDWaOkjupSt0
📻 Radio 24/7 i Biblia Audio: https://polskieradio.cc
💛 Wspieraj misję Słowa (WspieramTO): https://polskieradio.cc/wspieramto`;

const v3SmsText = `Dzień 74 (Kpł 4:31): „...Tak kapłan dokona przebłagania za niego i będzie mu przebaczone.” Czytaj Kpł 4:1–35: polskieradio.cc/akademia/kurscodzienny/dzien-74`;

const v4VideoText = `[OPRAWA GRAFICZNA & MUZYCZNA]
Studio Christian Culture TV w głębokiej czerni (#000000) i Champagne Gold (#C4A35A / #D4AF37). W tle Przybytek, ołtarz z rogami naznaczonymi krwią, baranek bez skazy i ołtarz kadzenia. Tytuł: „Z BIBLIĄ ZA PAN BRAT — DZIEŃ 74: OFIARA ZA GRZECH NIEŚWIADOMY — KREW NA ROGACH OŁTARZA (KPŁ 4:1–35)”.

[INTRO: GDY UŚWIADAMIAMY SOBIE GRZECH PRZEOCZONY]
Noemi: Błogosławionej niedzieli w 74. dniu kursu „Z Biblią za Pan Brat”! Dziś otwieramy Kpł 4 — Boże lekarstwo na grzech popełniony nieświadomie!
Sara: Hebrajskie *chattat* oznacza zarówno grzech, jak ofiarę oczyszczającą jego skutki!

[ANALIZA PROBLEMOWA: CZTERY KRĘGI ODPOWIEDZIALNOŚCI I SPALENIE POZA OBOZEM]
Noemi: Kapłan (w. 3–12), całe zgromadzenie (w. 13–21), przełożony (w. 22–26) i zwykły człowiek z ludu (w. 27–35) — wyższa rola niesie większą odpowiedzialność, a ciało cielca spala się poza obozem (w. 12, 21), co w Hbr 13:12 wprost wskazuje na mękę Jezusa poza bramą!
Sara: I aż czterokrotnie wraca obietnica z w. 20, 26, 31, 35: „dokona przebłagania i będzie mu przebaczone”!

[SŁOWO ROZKAZU & MODLITWA BOJOWA]
Noemi: 2 Kor 5:21 i 1 J 1:9 gwarantują oczyszczenie z wszelkiego grzechu każdemu, kto staje w prawdzie przed Bogiem!
Sara & Noemi: Panie Jezu Chryste, Ty ucierpiałeś poza bramą — obmyj dziś nasze sumienia swoją krwią i prowadź nas w pokoju! Amen. Czytaj, wierz, działaj! Jutro w Dniu 75 — Kpł 5:1–19!`;

const v5ArticleText = `🌐 CCN | WIADOMOŚCI Z KRAJU I ZE ŚWIATA / LEKSYKON BIBLIJNY
## @CCN: OFIARA ZA GRZECH NIEŚWIADOMY (*CHATTAT*), ODPOWIEDZIALNOŚĆ PRZYWÓDCÓW I MĘKA JEZUSA „POZA BRAMĄ” — KSIĘGA KAPŁAŃSKA 4
Autor: Cezary Rogowski, red. nacz. CCN News | Data publikacji: 13 grudnia 2026 r.

Czwarty rozdział Księgi Kapłańskiej (Kpł 4:1–35) ukazuje liturgię ofiary za grzech (*chattat*) popełniony z nieświadomości (*szegagah*). Namaszczony kapłan i całe zgromadzenie składają młodego cielca z siedmiokrotnym kropieniem przed zasłoną i mazaniem rogów ołtarza kadzenia oraz spaleniem poza obozem (Kpł 4:3–21; por. Hbr 13:11–13), przełożony składa kozła (w. 22–26), a każdy mieszkaniec z ludu kozę lub owcę bez skazy (w. 27–35), z czterokrotnym zapewnieniem: „i będzie mu przebaczone” (w. 20, 26, 31, 35). W Chrystusie Jezusie (2 Kor 5:21; 1 J 1:7–9) obietnica ta staje się pełnym oczyszczeniem sumienia!

🌐 Źródła: polskieradio.cc | polskieradio.cc/akademia | polskieradio.cc/mojabiblia`;

const quizItems = [
  { q: '1. Jakiego rodzaju grzechów dotyczy ofiara za grzech opisana w Kpł 4:2?', a: ['Wyłącznie celowego bałwochwalstwa w świątyni', 'Grzechu popełnionego nieświadomie przeciw któremuś z przykazań PANA', 'Kradzieży złota świątynnego z premedytacją', 'Niedopełnienia ślubów wojennych przez królów'], c: 1, note: 'Kpł 4:2 mówi o grzechu popełnionym nieświadomie przeciw któremuś z przykazań PANA.' },
  { q: '2. Jakie zwierzę miał złożyć jako ofiarę za swój grzech namaszczony kapłan według Kpł 4:3?', a: ['Parę synogarlic bez skazy', 'Młodego cielca bez skazy jako ofiarę za grzech', 'Kozę samicę z trzody', 'Baranka jednorocznego z mąką'], c: 1, note: 'Kpł 4:3 nakazuje młodemu kapłanowi złożyć młodego cielca bez skazy.' },
  { q: '3. Gdzie namaszczony kapłan zanosił nieco krwi cielca i ile razy kropił przed zasłoną (Kpł 4:5–6)?', a: ['Przed bramę obozu, raz na ziemię', 'Do Namiotu Zgromadzenia, kropiąc siedem razy przed zasłoną Miejsca Świętego', 'Na szczyt ołtarza zewnętrznego trzy razy', 'Do rzeki poza obozem pięć razy'], c: 1, note: 'Kpł 4:5–6: siedmiokrotne pokropienie przed zasłoną Miejsca Świętego.' },
  { q: '4. Co kapłan mazał krwią w Namiocie Zgromadzenia i gdzie wylewał resztę krwi w Kpł 4:7?', a: ['Drzwi zewnętrzne, resztę poza obozem', 'Rogi ołtarza wonnego kadzidła w Namiocie, resztę u podstawy ołtarza całopalenia', 'Wyłącznie kadzielnicę', 'Stoły chlebów pokładnych'], c: 1, note: 'Kpł 4:7: rogi ołtarza wonnego kadzidła i podstawa ołtarza całopalenia.' },
  { q: '5. Co działo się z tłuszczem cielca z ofiary za grzech kapłana (Kpł 4:8–10)?', a: ['Dzielono go między synów Aarona', 'Wyjmowano jak z ofiary pojednawczej i spalano na ołtarzu całopalenia', 'Zakopywano go w piasku', 'Oddawano lewitom jako dziesięcinę'], c: 1, note: 'Kpł 4:8–10: cały tłuszcz palono na ołtarzu całopalenia.' },
  { q: '6. Co czyniono ze skórą i całym mięsem cielca w Kpł 4:11–12?', a: ['Pieczeno je w namiotach kapłańskich', 'Wynoszonono całego cielca poza obóz na miejsce czyste, gdzie wysypuje się popiół, i spalano na drwach', 'Rozdawano mięso starszym', 'Spalano na złotym ołtarzu kadzenia'], c: 1, note: 'Kpł 4:12: wyniesienie całego cielca poza obóz na miejsce czyste i spalenie na ogniu.' },
  { q: '7. Kogo dotyczy sekcja Kpł 4:13–21 i kto wkładał ręce na głowę cielca?', a: ['Wyłącznie królów narodów', 'Całego zgromadzenia Izraela — ręce na głowie kładli starsi zgromadzenia', 'Jedynie kobiet z pokolenia Lewiego', 'Samych przybyszów bez starszych'], c: 1, note: 'Kpł 4:13–15: starsi zgromadzenia kładą ręce na głowie cielca.' },
  { q: '8. Co następowało w Kpł 4:14, „kiedy grzech, którego się dopuścili, wyjdzie na jaw”?', a: ['Zgromadzenie opuszczało obóz na 40 dni', 'Zgromadzenie składało młodego cielca jako ofiarę za grzech przed Namiotem Zgromadzenia', 'Sprawę ukrywano przed kapłanami', 'Zamykano Namiot na cały rok'], c: 1, note: 'Kpł 4:14: złożenie młodego cielca jako ofiary za grzech zgromadzenia.' },
  { q: '9. Jakie słowa zamykają przebłaganie za całe zgromadzenie w Kpł 4:20?', a: ['„Pozostaną pod próbą jeszcze siedem lat”', '„W ten sposób kapłan dokona za nich przebłagania i będzie im przebaczone”', '„Nie będą mogli składać całopaleń”', '„Każdy zapłaci okup ze srebra”'], c: 1, note: 'Kpł 4:20: „dokona za nich przebłagania i będzie im przebaczone”.' },
  { q: '10. Jakie zwierzę składał przełożony ludu po uświadomieniu sobie grzechu (Kpł 4:22–23)?', a: ['Dwa gołębie z pól', 'Kozła z kóz, samca bez skazy', 'Młodego cielca ze starszymi', 'Owcę samicę'], c: 1, note: 'Kpł 4:23: „kozła z kóz, samca bez skazy”.' },
  { q: '11. Których rogów ołtarza dotykała krew przy ofierze przełożonego i zwykłego człowieka (Kpł 4:25, 30, 34)?', a: ['Złotego ołtarza kadzenia', 'Rogów ołtarza całopalenia na dziedzińcu, a resztę krwi wylewano u podstawy ołtarza', 'Rogów Arki Przymierza', 'Kamiennych słupów obozu'], c: 1, note: 'Kpł 4:25, 30, 34: rogi ołtarza całopalenia i wylewanie reszty u podstawy.' },
  { q: '12. Jaka jest różnica w drodze krwi między ofiarą kapłana/zgromadzenia a przełożonego/ludu?', a: ['Za kapłana/zgromadzenie krew wnoszono przed zasłonę i na ołtarz kadzenia; za przełożonego/lud pozostawała przy ołtarzu całopalenia', 'Za kapłana nie używano krwi', 'Za lud wylewano krew na pustyni', 'Rytuały były identyczne bez wyjątku'], c: 0, note: 'Porównanie Kpł 4:5–7, 16–18 z Kpł 4:25, 30, 34.' },
  { q: '13. Jaką pierwszą ofiarę mógł złożyć zwykły człowiek spośród ludu (Kpł 4:27–28)?', a: ['Dorosłego wołu', 'Kozę z kóz, samicę bez skazy', 'Kozła samca', 'Baranka dwuletniego'], c: 1, note: 'Kpł 4:28 wymienia kozę, samicę bez skazy.' },
  { q: '14. Jakie drugie zwierzę mogła przynieść osoba z ludu w Kpł 4:32?', a: ['Cielca bez skazy', 'Owcę, samicę bez skazy', 'Dwie synogarlice', 'Jelenia'], c: 1, note: 'Kpł 4:32: „niech przyprowadzi samicę [owcę] bez skazy”.' },
  { q: '15. Na wzór której ofiary spalano tłuszcz owcy w Kpł 4:31 i 4:35?', a: ['Ofiary z pierwocin zboża', 'Tak jak oddziela się tłuszcz ofiary pojednawczej — na miłą woń dla PANA', 'Kadzidła poza obozem', 'Bez oddzielania tłuszczu'], c: 1, note: 'Kpł 4:31 i 4:35 wskazują bezpośrednio na sposób oddzielania tłuszczu z ofiary pojednawczej (Kpł 3).' },
  { q: '16. Co symbolizuje pomazanie „rogów ołtarza” krwią (Kpł 4:7, 25, 34)?', a: ['Zniszczenie ołtarza', 'Moc przebłagania, ratunek i azyl miłosierdzia Bożego', 'Znak końca roku rolniczego', 'Zakaz zbliżania się do Przybytku'], c: 1, note: 'Rogi ołtarza oznaczały siłę i schronienie w Bożej łasce.' },
  { q: '17. Jak List do Hebrajczyków 13:11–12 tłumaczy spalenie cielca „poza obozem” z Kpł 4:12, 21?', a: ['Jako sam przepis sanitarny', 'Jako zapowiedź Jezusa, który aby uświęcić lud własną krwią, ucierpiał poza bramą', 'Jako zakaz budowania miast', 'Jako koniec modlitwy w świątyni'], c: 1, note: 'Hbr 13:11–12 wprost cytuje ten motyw i łączy go z męką Chrystusa poza bramą.' },
  { q: '18. Co ogłasza 2 Kor 5:21 w świetle starotestamentowej ofiary za grzech?', a: ['Każdy sam musi dokonać przebłagania', 'Ojciec bezgrzesznego Chrystusa za nas grzechem (ofiarą *chattat*) uczynił, abyśmy stali się sprawiedliwością Bożą', 'Grzech nieświadomy nie wymaga odkupienia', 'Sprawiedliwość należy tylko do kapłanów'], c: 1, note: '2 Kor 5:21 ukazuje wymianę naszego grzechu na sprawiedliwość Bożą w Chrystusie.' },
  { q: '19. Jaką obietnicę daje 1 List Jana 1:9, gdy wyznajemy uświadomione grzechy?', a: ['Konieczność wielomiesięcznej pokuty', 'Bóg jest wierny i sprawiedliwy, aby przebaczyć grzechy i oczyścić nas z wszelkiej nieprawości', 'Przebaczenie dotyczy tylko przełożonych', 'Czystości sumienia nie da się odzyskać'], c: 1, note: '1 J 1:9 przedłuża obietnicę „będzie mu przebaczone” na każdego wyznającego grzech.' },
  { q: '20. Czego uczy kolejność czterech grup w Kpł 4 (kapłan → zgromadzenie → przełożony → lud)?', a: ['Błąd lidera nie ma znaczenia dla wspólnoty', 'Wyższa odpowiedzialność niesie większy ciężar skażenia, lecz łaska krwi ofiary otwiera przebaczenie każdemu', 'Zwykli ludzie nie mają dostępu do oczyszczenia', 'Bóg wybacza wyłącznie starszym'], c: 1, note: 'Kpł 4 łączy odpowiedzialność przywództwa z równym dla wszystkich dostępem do przebaczenia.' },
];

const lessonDocxText = `Z BIBLIĄ ZA PAN BRAT — DZIEŃ ${DAY_NUM}
KSIĘGA KAPŁAŃSKA: ${READING} (UBG-2025)
${TITLE}
${DATE_FORMATTED}

TEKST PAMIĘCIOWY:
${MEMORY_VERSE}

MYŚL PRZEWODNIA:
${THEME}

ZANIM OTWORZYSZ BIBLIĘ
Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie 66 ksiąg Biblii. Dziś Dzień ${DAY_NUM}: ${BOOK}, ${READING}. Zwróć uwagę na cztery grupy składające ofiarę za grzech nieświadomy, rolę krwi na rogach ołtarza oraz spalenie cielca poza obozem.

TEKST PISMA ŚWIĘTEGO (${READING} — UBG-2025)
${lev04.verses.map((v) => `${v.number}. ${v.text.trim()}`).join('\n')}

KLUCZE JĘZYKOWE & KODY STRONGA (${READING})
• H2403 — חַטָּאת (chattat): grzech / ofiara za grzech (Kpł 4:3, 8, 14)
• H7684 — שְׁגָגָה (szegagah): błąd popełniony nieświadomie (Kpł 4:2, 13, 22, 27)
• H4899 — מָשִׁיחַ (masziach): namaszczony kapłan (Kpł 4:3, 5, 16)
• H6532 — פָּרֹכֶת (paroket): zasłona Miejsca Świętego (Kpł 4:6, 17)
• H4196 — מִזְבֵּחַ (mizbeach): ołtarz kadzenia i całopalenia (Kpł 4:7, 25, 34)
• H7161 — קֶרֶן (keren): rogi ołtarza — moc ratunku i przebłagania (Kpł 4:7, 18, 25, 30, 34)
• H8210 — שָׁפַךְ (szafach): wylanie reszty krwi u podstawy ołtarza (Kpł 4:7, 34)
• H3722 — כָּפַר (kaphar): dokonać przebłagania, zakryć winę krwią (Kpł 4:20, 26, 31, 35)
• H5545 — סָלַח (salach): Boże przebaczenie i odpuszczenie grzechu (Kpł 4:20, 26, 31, 35)
• H2351 — חוּץ (chuc): „poza obóz” — proroczy cień Golgoty poza bramą (Kpł 4:12, 21; Hbr 13:12)

TWOJA DECYZJA & MODLITWA NA ${DATE_FORMATTED}
„Panie Jezu Chryste, Ty ucierpiałeś poza bramą miasta jako jedyna doskonała ofiara za mój grzech; wyznaję Ci przeoczenia minionego tygodnia i przyjmuję obietnicę: i będzie mu przebaczone. Amen!”`;

console.log('📄 Generuję profesjonalny plik Microsoft Word (.docx) dla Dnia 74...');
const doc = new Document({
  styles: { default: { document: { run: { font: 'Calibri', size: 22, color: '1A202C' } } } },
  sections: [{
    properties: { page: { margin: { top: 1200, bottom: 1200, left: 1200, right: 1200 } } },
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'BIBLIJNA AKADEMIA | Z BIBLIĄ ZA PAN BRAT', font: 'Calibri', size: 18, color: '718096', bold: true })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: `${BOOK} • DZIEŃ ${DAY_NUM} • ${DATE_STR}   |   Strona `, font: 'Calibri', size: 18, color: '718096' }), new TextRun({ children: [PageNumber.CURRENT], font: 'Calibri', size: 18, color: '718096' })] })] }) },
    children: lessonDocxText.split('\n\n').filter((b) => b.trim()).map((blk) =>
      new Paragraph({ spacing: { before: 100, after: 100 }, children: [new TextRun({ text: blk.trim(), font: 'Calibri', size: 22, color: '2D3748' })] })
    ),
  }],
});

const docxFilename = `Z_Biblia_za_Pan_Brat_Dzien_${DAY_NUM}_${DATE_STR}.docx`;
const docxBuffer = await Packer.toBuffer(doc);
for (const dir of ['H:/Mój dysk/OA - orkiestracja Agentowa/produkowane przez Agentów', 'C:/Users/czark/Desktop']) {
  if (fs.existsSync(dir)) {
    fs.writeFileSync(path.join(dir, docxFilename), docxBuffer);
    console.log(`✅ Zapisano DOCX: ${path.join(dir, docxFilename)}`);
  }
}

fs.mkdirSync(path.join(REPO, 'scripts/content'), { recursive: true });
fs.writeFileSync(path.join(REPO, `scripts/content/kc-day${DAY_NUM}-lesson.txt`), lessonDocxText, 'utf8');
fs.writeFileSync(path.join(REPO, `scripts/content/pakiet-day${DAY_NUM}-5wersji.md`), `# Dzień ${DAY_NUM}\n\n${v1TtsText}\n\n---\n\n${v2WebText}\n\n---\n\n${v3SmsText}\n\n---\n\n${v4VideoText}\n\n---\n\n${v5ArticleText}\n`, 'utf8');

const queueImgPathPre = path.join(QUEUE_DIR, 'obrazy', IMG_FILENAME);
if (!fs.existsSync(queueImgPathPre)) throw new Error(`Brak obrazu dziennego: ${queueImgPathPre}`);

let html = fs.readFileSync(path.join(REPO, 'akademia/kurscodzienny/dzien-73.html'), 'utf8');
html = html.replace(/<title>Dzień 73: [^<]+<\/title>/, `<title>Dzień ${DAY_NUM}: ${TITLE} (${READING}) | Z Biblią za Pan Brat | LUMINA Bible Academy</title>`);
html = html.replace(/<meta name="description" content="[^"]+"[^>]*>/, `<meta name="description" content="Dzień ${DAY_NUM} Kursu Codziennego Pisma Świętego „Z Biblią za Pan Brat”. ${BOOK} ${READING}: ${SUBTITLE}" />`);
html = html.replace(/<link rel="canonical" href="[^"]*"[^>]*>/, `<link rel="canonical" href="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:url" content="[^"]*"[^>]*>/, `<meta property="og:url" content="https://polskieradio.cc/akademia/kurscodzienny/dzien-${DAY_NUM}" />`);
html = html.replace(/<meta property="og:description" content="[^"]*"[^>]*>/, `<meta property="og:description" content="${SUBTITLE}" />`);
html = html.replace(/kc_day_73_ofiara_pojednanwcza_pokoj_szelamim\.jpg(\?v=\d+)?/g, `${IMG_FILENAME}?v=20261213`);
html = html.replace(/kurscodzienny%2Fdzien-73/g, `kurscodzienny%2Fdzien-${DAY_NUM}`);
html = html.replace(/share=dzien-73/g, `share=dzien-${DAY_NUM}`);
html = html.replace(/Dzie%C5%84%2073%3A/g, `Dzie%C5%84%20${DAY_NUM}%3A`);
html = html.replace(/<span class="text-amber-400 font-semibold">Dzień 73<\/span>/, `<span class="text-amber-400 font-semibold">Dzień ${DAY_NUM}</span>`);

const nav73Regex = /<a href="\/akademia\/kurscodzienny\/dzien-72"[\s\S]*?<\/span>\s*<\/span>\s*<\/div>/;
if (!nav73Regex.test(html)) throw new Error('Brak bloku nawigacji w dzien-73.html');
html = html.replace(nav73Regex, `<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">
          <i class="fa-solid fa-chevron-left text-[10px]"></i>
          <span>← Dzień ${PREV_DAY}</span>
        </a>
        <span class="px-3 py-1.5 rounded-lg bg-zinc-900/50 text-xs text-zinc-600 flex items-center gap-1.5 min-h-[44px]">
          <span>Dzień ${NEXT_DAY} (Poniedziałek) →</span>
        </span>
      </div>`);

html = html.replace(/<span>Dzień 73 z 2009<\/span>/g, `<span>Dzień ${DAY_NUM} z 2009</span>`);
html = html.replace(/12 GRUDNIA 2026 • SOBOTA/g, DATE_SHORT_UPPER);
html = html.replace(/<h1 class="[^"]+">[\s\S]*?<\/h1>/, `<h1 class="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">\n        ${TITLE}\n      </h1>`);
html = html.replace(/<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">[\s\S]*?<\/p>/, `<p class="text-lg sm:text-xl text-zinc-300 font-serif italic">\n        ${SUBTITLE}\n      </p>`);
html = html.replace(/alt="Dzień 73:[^"]*"/, `alt="Dzień ${DAY_NUM}: ${TITLE} (${READING})"`);
html = html.replace(/<span>Ilustracja biblijna Christian Culture Academy \(2026\) —[^<]*<\/span>/, `<span>${IMG_CAPTION}</span>`);
html = html.replace(/Czytanie: Kpł 3:1–17/g, `Czytanie: ${READING}`);

html = html.replace(/<!-- WERSET PAMIĘCIOWY Z KOPIOWANIEM -->[\s\S]*?<!-- MYŚL PRZEWODNIA -->/, `<!-- WERSET PAMIĘCIOWY Z KOPIOWANIEM -->
      <div class="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 flex items-start justify-between gap-4">
        <div class="space-y-1">
          <div class="text-xs uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5">
            <i class="fa-solid fa-bookmark"></i>
            <span>Werset do zapamiętania</span>
          </div>
          <p class="font-serif italic text-base sm:text-lg text-white">${MEMORY_VERSE_QUOTE}</p>
          <p class="text-xs text-zinc-400 font-semibold">— ${MEMORY_REF}</p>
        </div>
        <button onclick="navigator.clipboard.writeText('„${MEMORY_VERSE_QUOTE}” — ${MEMORY_REF}'); this.innerHTML = '<i class=\\'fa-solid fa-check\\'></i> Skopiowano'; setTimeout(() => this.innerHTML = '<i class=\\'fa-regular fa-copy\\'></i> Kopiuj', 2000);" class="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 shrink-0 min-h-[44px]" title="Kopiuj werset do schowka"><i class="fa-regular fa-copy"></i><span>Kopiuj</span></button>
      </div>
      <!-- MYŚL PRZEWODNIA -->`);

html = html.replace(/<strong class="text-brand-gold uppercase tracking-wider block mb-1">Myśl przewodnia lekcji:<\/strong>[\s\S]*?<\/div>/, `<strong class="text-brand-gold uppercase tracking-wider block mb-1">Myśl przewodnia lekcji:</strong>\n        ${THEME}\n      </div>`);
html = html.replace(/<!-- LESSON BODY CONTENT[^>]*-->/, `<!-- LESSON BODY CONTENT (Dzień ${DAY_NUM}, 13.12.2026) -->`);
html = html.replace(/<article class="kc-card">[\s\S]*?<\/article>/, `<article class="kc-card">
        <div class="flex items-center gap-3 text-amber-400 text-xs font-bold uppercase tracking-widest mb-3"><i class="fa-solid fa-compass"></i><span>Zanim otworzysz Biblię</span></div>
        <h2 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Podróż przez 66 Ksiąg Pisma Świętego</h2>
        <div class="space-y-4 text-sm sm:text-base leading-relaxed text-zinc-300 font-serif">
          <p>Kurs „Z Biblią za Pan Brat” prowadzi przez wszystkie <strong>66 ksiąg Biblii</strong> — miesiąc po miesiącu, księga po księdze, każdego dnia jeden fragment Pisma.</p>
          <p>Dziś jest <strong class="text-white">Dzień 74</strong>: czwarty rozdział Księgi Kapłańskiej, <strong class="text-brand-gold">${READING}</strong>. Bóg otwiera tu ofiarę za grzech popełniony nieświadomie (*chattat*) — od namaszczonego kapłana i całego zgromadzenia, przez przełożonego ludu, aż po każdego zwykłego członka społeczności.</p>
          <p>Zanim przejdziesz do komentarza, przeczytaj powoli trzydzieści pięć wersetów w przekładzie UBG. Zwróć uwagę na drogę krwi przed zasłonę i na rogi ołtarza, spalenie cielca poza obozem (Hbr 13:12) oraz powracającą czterokrotnie obietnicę: „i będzie mu przebaczone”.</p>
          <a href="/mojabiblia?book=LEV&chapter=4" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a>
        </div>
      </article>`);

html = html.replace(/<!-- SCRIPTURE SECTION[^>]*-->/, `<!-- SCRIPTURE SECTION (${READING}) -->`);
html = html.replace(/Uwspółcześniona Biblia Gdańska \(UBG\) • Kpł 3:1–17/g, `Uwspółcześniona Biblia Gdańska (UBG) • ${READING}`);
html = html.replace(/\/mojabiblia\?book=LEV&chapter=3/g, `/mojabiblia?book=LEV&chapter=4`);
html = html.replace(/\/mojabiblia\?book=LEV&amp;chapter=3/g, `/mojabiblia?book=LEV&amp;chapter=4`);
html = html.replace(/<div class="kc-prose-reading">[\s\S]*?<\/div>\s*<\/section>\s*<!-- KLUCZE JĘZYKOWE/, `<div class="kc-prose-reading">\n${buildVersesParagraphsHtml()}\n        </div>\n      </section>\n      <!-- KLUCZE JĘZYKOWE`);

html = html.replace(/Klucze Językowe &amp; Kody Stronga \(Kpł 3:1–17\)/g, `Klucze Językowe &amp; Kody Stronga (${READING})`);
html = html.replace(/Poniższe terminy hebrajskie tworzą osnowę teologiczną 3\. rozdziału Księgi Kapłańskiej[\s\S]*?<\/p>/, `Poniższe terminy hebrajskie tworzą osnowę teologiczną 4. rozdziału Księgi Kapłańskiej (ofiara za grzech chattat, grzech nieświadomy szegagah, zasłona, rogi ołtarza, przebłaganie kaphar i spalenie poza obozem):</p>`);
html = html.replace(/<div class="flex flex-wrap gap-2">[\s\S]*?<\/section>\s*<!-- THEOLOGICAL EXEGESIS/, `<div class="flex flex-wrap gap-2">
          <span class="strong-chip"><span class="strong-id">H2403</span> <span class="strong-orig">חַטָּאת (chattat)</span> — grzech lub ofiara za grzech (Kpł 4:3, 8, 14)</span>
          <span class="strong-chip"><span class="strong-id">H7684</span> <span class="strong-orig">שְׁגָגָה (szegagah)</span> — błąd nieświadomy (Kpł 4:2, 13, 22, 27)</span>
          <span class="strong-chip"><span class="strong-id">H4899</span> <span class="strong-orig">מָשִׁיחַ (masziach)</span> — namaszczony kapłan (Kpł 4:3, 5, 16)</span>
          <span class="strong-chip"><span class="strong-id">H6532</span> <span class="strong-orig">פָּרֹכֶת (paroket)</span> — zasłona Miejsca Świętego (Kpł 4:6, 17)</span>
          <span class="strong-chip"><span class="strong-id">H4196</span> <span class="strong-orig">מִזְבֵּחַ (mizbeach)</span> — ołtarz kadzenia i całopalenia</span>
          <span class="strong-chip"><span class="strong-id">H7161</span> <span class="strong-orig">קֶרֶן (keren)</span> — rogi ołtarza (Kpł 4:7, 25, 34)</span>
          <span class="strong-chip"><span class="strong-id">H8210</span> <span class="strong-orig">שָׁפַךְ (szafach)</span> — wylanie krwi u podstawy ołtarza</span>
          <span class="strong-chip"><span class="strong-id">H3722</span> <span class="strong-orig">כָּפַר (kaphar)</span> — dokonać przebłagania (Kpł 4:20, 26, 31, 35)</span>
          <span class="strong-chip"><span class="strong-id">H5545</span> <span class="strong-orig">סָלַח (salach)</span> — Boże przebaczenie (Kpł 4:20, 26, 31, 35)</span>
          <span class="strong-chip"><span class="strong-id">H2351</span> <span class="strong-orig">חוּץ (chuc)</span> — poza obóz (Kpł 4:12, 21; Hbr 13:12)</span>
        </div>\n      </section>\n      <!-- THEOLOGICAL EXEGESIS`);

html = html.replace(/Pięć części studium Kpł 3:1–17 \(45 punktów analitycznych\)/g, `Pięć części studium ${READING} (45 punktów analitycznych)`);
html = html.replace(/<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">[\s\S]*?<\/div>\s*<\/section>\s*<!-- ── JEZUS W CENTRUM ── -->/, `<div class="space-y-6 text-zinc-200 leading-relaxed font-serif text-sm sm:text-base">
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-2.5 text-xs sm:text-sm text-zinc-300"><h3 class="font-display font-bold text-base sm:text-lg text-amber-300">I. OFIARA KAPŁANA ORAZ KREW PRZED ZASŁONĄ (KPŁ 4:1–12)</h3><p><strong>1–9.</strong> Namaszczony kapłan składa młodego cielca bez skazy (w. 3); 7-krotne kropienie przed zasłoną (w. 6), mazanie rogów ołtarza kadzenia (w. 7) oraz spalenie ciała poza obozem (w. 12) zapowiadają Jezusa poza bramą (Hbr 13:12).</p></div>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-2.5 text-xs sm:text-sm text-zinc-300"><h3 class="font-display font-bold text-base sm:text-lg text-amber-300">II. GRZECH CAŁEGO ZGROMADZENIA IZRAELA (KPŁ 4:13–21)</h3><p><strong>10–18.</strong> Gdy ukryty błąd wyjdzie na jaw (w. 14), starsi kładą ręce na cielcu (w. 15), a po przebłaganiu rozbrzmiewa obietnica: „i będzie im przebaczone” (w. 20).</p></div>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-2.5 text-xs sm:text-sm text-zinc-300"><h3 class="font-display font-bold text-base sm:text-lg text-amber-300">III. ODPOWIEDZIALNOŚĆ PRZEŁOŻONEGO LUDU (KPŁ 4:22–26)</h3><p><strong>19–26.</strong> Przywódca po uświadomieniu sobie grzechu przyprowadza kozła bez skazy (w. 23); krew maże rogi ołtarza całopalenia i zostaje mu przebaczony grzech (w. 26).</p></div>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-2.5 text-xs sm:text-sm text-zinc-300"><h3 class="font-display font-bold text-base sm:text-lg text-amber-300">IV. OTWARTE DRZWI ŁASKI DLA KAŻDEGO Z LUDU (KPŁ 4:27–35)</h3><p><strong>27–35.</strong> Zwykły członek społeczności przynosi kozę lub owcę bez skazy (w. 28, 32), doświadcza miłej woni przebłagania i słyszy: „i będzie mu przebaczone” (w. 31, 35).</p></div>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 space-y-2.5 text-xs sm:text-sm text-zinc-300"><h3 class="font-display font-bold text-base sm:text-lg text-amber-300">V. WYPEŁNIENIE W JEZUSIE CHRYSTUSIE (HBR 13:11–13; 2 KOR 5:21; 1 J 1:9)</h3><p><strong>36–45.</strong> Bezgrzeszny Chrystus cierpiał poza bramą jako ofiara za nasz grzech, abyśmy w Nim stali się sprawiedliwością Bożą i mieli pewne oczyszczenie sumienia.</p></div>
        </div>\n      </section>\n      <!-- ── JEZUS W CENTRUM ── -->`);

html = html.replace(/(<!-- ── JEZUS W CENTRUM ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-cross"><\/i>\s*<span>Jezus w centrum<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── SPRAWDŹ W BIBLII ── -->)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Jezus Chrystus — Nasza Ofiara za Grzech i Arcykapłan Poza Bramą</h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p><strong>1. Arcykapłan Bez Skazy (Kpł 4:3; Hbr 7:26):</strong> Nie składa ofiary za własny grzech, dlatego skutecznie ratuje nas.</p>
          <p><strong>2. Cierpiący Poza Bramą (Kpł 4:12, 21; Hbr 13:12):</strong> Wyrzucony za mury miasta jak cielec za grzech ludu.</p>
          <p><strong>3. Otwierający Zasłonę i Modlitwę (Kpł 4:6–7; Hbr 9:12):</strong> Jego krew oczyszcza sumienie i ołtarz kadzenia.</p>
          <p><strong>4. Gwarant „Będzie Mu Przebaczone” (Kpł 4:20, 31, 35; 1 J 1:9):</strong> Każde wyznane potknięcie znika pod krzyżem.</p>
          <div class="pt-2"><a href="/mojabiblia?book=LEV&chapter=4" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition shadow-lg min-h-[44px]"><i class="fa-solid fa-book-open"></i><span>Czytaj ${READING}</span></a></div>
        </div>\n      $2`);

html = html.replace(/20 Pytań z Kpł 3 \(Sprawdź swoją wiedzę\)/g, `20 Pytań z Kpł 4 (Sprawdź swoją wiedzę)`);
html = html.replace(/Po przeczytaniu Kpł 3/g, `Po przeczytaniu Kpł 4`);
html = html.replace(/<span>Modlitwa na 12 grudnia<\/span>/g, `<span>Modlitwa na 13 grudnia</span>`);
html = html.replace(/(<!-- ── SPRAWDŹ W BIBLII ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-magnifying-glass"><\/i>\s*<span>Porównaj wersety we własnym Piśmie Świętym<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── PRAWDA NA DZIŚ ── -->)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Sprawdź w Biblii — 12 Wersetów Porównawczych (${READING})</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-300 font-serif">
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 4:2 → Ps 19:13; 1 Tm 1:13 (Grzech nieświadomy)</strong>: Dlaczego ukryty błąd wymaga oczyszczenia, gdy wyjdzie na jaw?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 4:3 → Jk 3:1; Łk 12:48 (Odpowiedzialność pasterza)</strong>: Dlaczego błąd kapłana obciążał zgromadzenie?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 4:6–7 → Hbr 9:12–14; Hbr 10:19–22 (Krew przed zasłoną)</strong>: Jak krew Jezusa otwiera dostęp do Ojca?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 4:11–12, 21 → Hbr 13:11–13 (Poza obozem)</strong>: Dlaczego Jezus cierpiał poza bramą Jerozolimy?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 4:13–15 → Dn 9:4–19; Ezd 9:6 (Grzech wspólnoty)</strong>: Jak starsi biorą odpowiedzialność za oczyszczenie domu Bożego?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 4:20, 26, 31, 35 → Ps 32:1–5 (Odpuszczenie)</strong>: Co daje pewność: „i będzie mu przebaczone”?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 4:22–26 → 2 Sm 12:1–13 (Przełożony wyznaje winę)</strong>: Czego uczy reakcja Dawida przed Natanem?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 4:27–35 → Jk 2:1–5; Dz 10:34 (Równość łaski)</strong>: Dlaczego każdy człowiek ma taki sam przystęp do przebaczenia?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 4:25, 30, 34 → 1 Krl 1:50; Ps 18:3 (Rogi ołtarza)</strong>: Dlaczego rogi ołtarza wiązano z Bożym ratunkiem?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 4:31, 35 → Kpł 3:5; Ef 5:2 (Miła woń)</strong>: Jak przebaczony człowiek staje się miłą wonią dla Boga?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 4:1–35 → 2 Kor 5:21; Rz 8:3 (Chrystus za nas)</strong>: Co znaczy, że Syn Boży stał się ofiarą *chattat*?</div>
          <div class="p-3 rounded-lg bg-black/40 border border-brand-line"><strong class="text-amber-300">Kpł 4:1–35 → 1 J 1:7–2:2 (Codzienne oczyszczenie)</strong>: Jak wracać z ufnością pod krzyż każdego dnia?</div>
        </div>\n      $2`);
html = html.replace(/(<!-- ── PRAWDA NA DZIŚ ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-lightbulb"><\/i>\s*<span>Prawda na dziś<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── POMYŚL ── -->)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">8 Prawd z Dnia 74 — ofiara za grzech i przebaczenie</h3>
        <div class="space-y-2.5 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>• <strong>1. Grzech nieświadomy nie znika od zapomnienia (Kpł 4:2, 14).</strong></p>
          <p>• <strong>2. Wyższa służba i odpowiedzialność wymagają większej pokory (Kpł 4:3, 22).</strong></p>
          <p>• <strong>3. Bóg odsłania błędy wspólnoty z miłości, aby je uleczyć (Kpł 4:14).</strong></p>
          <p>• <strong>4. Przebłaganie krwią Jezusa odblokowuje modlitwę („ołtarz kadzenia”, Kpł 4:7).</strong></p>
          <p>• <strong>5. Każdy człowiek przed ołtarzem ma równy dostęp do łaski (Kpł 4:27–35).</strong></p>
          <p>• <strong>6. Pan Jezus dobrowolnie ucierpiał „poza bramą” zamiast nas (Hbr 13:12).</strong></p>
          <p>• <strong>7. Czterokrotna pewność łaski brzmi jasno: „i będzie mu przebaczone” (Kpł 4:20, 26, 31, 35).</strong></p>
          <p>• <strong>8. Czyste sumienie płynie z wierności Boga przebaczającego wyznane winy (1 J 1:9).</strong></p>
        </div>\n      $2`);
html = html.replace(/(<!-- ── POMYŚL ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-heart"><\/i>\s*<span>Pytania do serca \(Pomyśl\)<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── QUIZ ── -->)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Refleksja Osobista — Spójrz w Światło Słowa (${READING})</h3>
        <div class="space-y-3 text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
          <p>1. Czy modlisz się o oczyszczenie z ukrytych potknięć (Ps 19:13), czy łatwo je zbywasz?</p>
          <p>2. Gdzie niesiesz odpowiedzialność za innych i czy dajesz przykład pokuty (Kpł 4:3, 22)?</p>
          <p>3. Co robisz w pierwszej chwili, gdy Słowo uświadamia Ci błąd (Kpł 4:23, 28)?</p>
          <p>4. Czy niezałatwiona wina nie hamuje dziś Twojej modlitwy (Kpł 4:7)?</p>
          <p>5. Czy przyjmujesz ze spokojem słowa: „i będzie mu przebaczone” (Kpł 4:31)?</p>
          <p>6. Co porusza Cię najbardziej w obrazie Jezusa wychodzącego poza bramę (Hbr 13:12)?</p>
          <p>7. Czy traktujesz najcichszych ludzi w Twoim otoczeniu z równym szacunkiem łaski (Kpł 4:27–35)?</p>
          <p>8. Za co chcesz najgłębiej podziękować Chrystusowi w tę niedzielę?</p>
        </div>\n      $2`);
html = html.replace(/(<!-- ── TWOJA DECYZJA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-flag-checkered"><\/i>\s*<span>Twoja decyzja<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── MODLITWA ── -->)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Wyjdź Poza Bramę do Jezusa i Przyjmij Czyste Sumienie!</h3>
        <div class="space-y-4 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed">
          <p>Czwarty rozdział Księgi Kapłańskiej łączy powagę sumienia z pełnym miłosierdziem: przez krew przebłagania Bóg cztery razy upewnia człowieka: „i będzie mu przebaczone”.</p>
          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/40 to-transparent border border-brand-gold/40">
            <h4 class="font-bold text-amber-300 mb-2 uppercase tracking-wide text-xs">Moja Decyzja — Osobiste Wyznanie:</h4>
            <p class="italic text-white">„Panie Jezu Chryste! Wyznaję Ci dziś błędy minionego tygodnia — także te nieświadome. Dziękuję, że ucierpiałeś poza bramą za mój grzech i przyjmuję Twój dar czystego sumienia!”</p>
          </div>
        </div>\n      $2`);
html = html.replace(/(<!-- ── MODLITWA ── -->\s*<section class="kc-card">\s*<div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">\s*<i class="fa-solid fa-hands-praying"><\/i>\s*<span>Modlitwa na [^<]+<\/span>\s*<\/div>\s*)[\s\S]*?(<\/section>\s*<!-- ── ZASTOSOWANIE I TWÓJ ZAPIS)/, `$1<h3 class="font-serif text-xl sm:text-2xl font-bold text-white mb-4">Modlitwa o Czyste Sumienie i Przebaczenie w Krwi Poza Bramą</h3>
        <div class="p-5 rounded-2xl bg-black/40 border border-brand-border/30 text-sm sm:text-base text-zinc-200 font-serif leading-relaxed space-y-3">
          <p>Ojcze Miłosierdzia, dziękujemy Ci za czwarty rozdział Księgi Kapłańskiej i czterokrotną obietnicę: „i będzie mu przebaczone”. Przepraszamy za grzechy nieświadome i pośpiech serca. Panie Jezu Chryste, obmyj nas krwią przelaną poza bramą miasta i daj czyste sumienie na nowy tydzień. Amen!</p>
        </div>\n      $2`);
html = html.replace(/(<p class="text-zinc-200 font-semibold mb-2">Wykonaj dzisiejsze kroki formacji biblijnej:<\/p>\s*)[\s\S]*?(<\/div>\s*<div class="space-y-4 pt-2">)/, `$1<label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition"><input type="checkbox" id="chk-task-1" onchange="toggleTaskState(1)" class="mt-1 rounded text-amber-500"><span>1. Przeczytaj Kpł 4:1–35 (UBG) i zapamiętaj werset Kpł 4:31.</span></label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition"><input type="checkbox" id="chk-task-2" onchange="toggleTaskState(2)" class="mt-1 rounded text-amber-500"><span>2. Przeczytaj Hbr 13:11–14, 2 Kor 5:21 i 1 J 1:7–2:2.</span></label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition"><input type="checkbox" id="chk-task-3" onchange="toggleTaskState(3)" class="mt-1 rounded text-amber-500"><span>3. Wyznaj przed Panem ukryte potknięcia tygodnia (Ps 19:13; 1 J 1:9).</span></label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition"><input type="checkbox" id="chk-task-4" onchange="toggleTaskState(4)" class="mt-1 rounded text-amber-500"><span>4. Zadbaj o pokorny przykład w miejscu odpowiedzialności (Kpł 4:3, 22).</span></label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition"><input type="checkbox" id="chk-task-5" onchange="toggleTaskState(5)" class="mt-1 rounded text-amber-500"><span>5. Uporządkuj dziś jedną zaległą sprawę relacji (Mt 5:23–24).</span></label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition"><input type="checkbox" id="chk-task-6" onchange="toggleTaskState(6)" class="mt-1 rounded text-amber-500"><span>6. Okaż łagodność potrzebującym wsparcia (Kpł 4:27–35).</span></label>
          <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-brand-line hover:border-brand-gold/40 cursor-pointer transition"><input type="checkbox" id="chk-task-7" onchange="toggleTaskState(7)" class="mt-1 rounded text-amber-500"><span>7. Rozwiąż 20 pytań quizu z Kpł 4 i oznacz Dzień 74 jako ukończony.</span></label>\n        $2`);
html = html.replace(/<section class="p-6 rounded-2xl bg-\[#0E121A\][\s\S]*?id="jutro"[\s\S]*?<\/section>/, `<section class="p-6 rounded-2xl bg-[#0E121A] border border-brand-line text-zinc-300" id="jutro">
        <div class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1">JUTRO — 14 GRUDNIA 2026</div>
        <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-2">DZIEŃ 75 — OFIARA POKUTNA ZA WINĘ, WYZNANIE GRZECHU I ZADOŚĆUCZYNIENIE (Kpł 5:1–19)</h3>
        <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4 font-serif">Dzień 75: Jutro w piątym rozdziale Księgi Kapłańskiej zobaczymy, jak łaska sięga także najuboższych (gołębie lub garść mąki!) oraz dlaczego pojednanie łączy wyznanie z naprawą szkody plus piątą częścią (Kpł 5:1–19).</p>
        <div class="flex items-center gap-3 flex-wrap">
          <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider min-h-[44px]"><span>Dostępne od północy (14 grudnia 2026)</span></span>
          <a href="/akademia/kurscodzienny" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-bold uppercase tracking-wider transition min-h-[44px]"><span>Spis wszystkich dni →</span></a>
          <a href="/wspieramto" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF7A00] hover:bg-[#FF8C33] active:bg-[#E66A00] text-white text-xs font-extrabold uppercase tracking-wider transition min-h-[44px]"><i class="fa-solid fa-heart"></i><span>WspieramTO — Budujemy Dom + Studio CC →</span></a>
        </div>
      </section>`);

const quizData74 = `// ── QUIZ LOGIC (20 PYTAŃ Z KPŁ 4:1–35) ──\n    const QUIZ_DATA = ${JSON.stringify(quizItems.map(({ q, a, c }) => ({ q, a, c })), null, 6)};`;
html = html.replace(/\/\/ ── QUIZ LOGIC[\s\S]*?const QUIZ_DATA = \[[\s\S]*?\];/, quizData74);
html = html.replace(/Doskonale! Znasz na wskroś 3\. rozdział Księgi Kapłańskiej!/g, `Doskonale! Znasz na wskroś 4. rozdział Księgi Kapłańskiej!`);
html = html.replace(/kc_day73_/g, `kc_day${DAY_NUM}_`);
html = html.replace(/DAY_KEY = 'kc_day73'/g, `DAY_KEY = 'kc_day${DAY_NUM}'`);
html = html.replace(/completeDay73/g, `completeDay${DAY_NUM}`);
html = html.replace(/Oznacz Dzień 73 jako ukończony/g, `Oznacz Dzień ${DAY_NUM} jako ukończony`);
html = html.replace(/Dzień 73 ukończony!/g, `Dzień ${DAY_NUM} ukończony!`);
html = html.replace(/new SpeechSynthesisUtterance\("[^"]+"\)/, `new SpeechSynthesisUtterance("${MEMORY_VERSE_QUOTE} Księga Kapłańska 4:31.")`);
html = html.replace(/Dzień 73/g, `Dzień ${DAY_NUM}`);
html = html.replace(
  new RegExp(`<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1\\.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1\\.5 min-h-\\[44px\\]">\\s*<i class="fa-solid fa-chevron-left text-\\[10px\\]"></i>\\s*<span>← Dzień ${DAY_NUM}</span>`),
  `<a href="/akademia/kurscodzienny/dzien-${PREV_DAY}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition flex items-center gap-1.5 min-h-[44px]">\n          <i class="fa-solid fa-chevron-left text-[10px]"></i>\n          <span>← Dzień ${PREV_DAY}</span>`
);

fs.mkdirSync(path.join(QUEUE_DIR, 'obrazy'), { recursive: true });
fs.writeFileSync(path.join(QUEUE_DIR, 'lekcja.html'), html, 'utf8');
fs.writeFileSync(path.join(QUEUE_DIR, 'meta.json'), JSON.stringify({
  data: DATE_STR,
  dzien: DAY_NUM,
  zatwierdzil: '@A001 + L0',
  zatwierdzono: new Date().toISOString(),
  karta: {
    tytul: `Dzień ${DAY_NUM}: OFIARA ZA GRZECH NIEŚWIADOMY — KREW PRZEBŁAGANIA NA ROGACH OŁTARZA`,
    opis: 'Boże lekarstwo na słabość i nieświadome upadki (chattat) dla kapłana, wspólnoty, przywódcy oraz każdego człowieka — krew na rogach ołtarza, spalenie poza obozem i obietnica przebaczenia (Kpł 4:1–35)',
  },
  szukaj: {
    opis: 'Kurs Codzienny Pisma Świętego — Dzień 74 (13 grudnia 2026). Księga Kapłańska 4:1–35: Ofiara za grzech nieświadomy (chattat), cztery kręgi odpowiedzialności, krew na rogach ołtarza i obietnica przebaczenia.',
    tagi: ['lekcja 74', 'ofiara za grzech', 'chattat', 'grzech nieświadomy', 'krew na rogach ołtarza', 'poza obozem', 'kpł 4', 'księga kapłańska'],
  },
  pozostalosciSprawdzone: true,
}, null, 2), 'utf8');

fs.writeFileSync(path.join(QUEUE_DIR, 'rozwazanie.json'), JSON.stringify({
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
}, null, 2), 'utf8');

console.log('🎉 Wygenerowano kompletny pakiet Dnia 74 w kolejka-publikacji/kurs-codzienny/' + DATE_STR);
