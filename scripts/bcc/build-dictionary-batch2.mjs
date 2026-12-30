import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const STUDY_DIR = path.join(ROOT, 'data', 'bcc-study');
const TEXT_PACK_DIR = path.join(STUDY_DIR, 'text-pack');
const DICT_FILE = path.join(STUDY_DIR, 'ref', 'dictionary.json');

const meta = JSON.parse(fs.readFileSync(path.join(STUDY_DIR, 'meta.json'), 'utf8'));
const textPacks = new Map();
for (const b of meta.books) {
  textPacks.set(b.id, JSON.parse(fs.readFileSync(path.join(TEXT_PACK_DIR, `${b.id}.json`), 'utf8')));
}

function assertRefValid(refSpec, label) {
  const m = String(refSpec || '').trim().match(/^([1-3]?[A-Z]{2,3})\.(\d+)\.(\d+)(?:-(\d+))?$/);
  if (!m) throw new Error(`Invalid ref "${refSpec}" in ${label}`);
  const [, bookId, chStr, vStartStr, vEndStr] = m;
  const pack = textPacks.get(bookId);
  if (!pack) throw new Error(`Unknown book "${bookId}" in ${label}`);
  const chObj = pack.ch[chStr];
  if (!chObj) throw new Error(`Missing chapter ${bookId}.${chStr} in ${label}`);
  if (!chObj[vStartStr]) throw new Error(`Missing start verse ${bookId}.${chStr}.${vStartStr} in ${label}`);
  if (vEndStr && !chObj[vEndStr]) throw new Error(`Missing end verse ${bookId}.${chStr}.${vEndStr} in ${label}`);
}

const NEW_ENTRIES = [
  // === TEOLOGIA (36 nowych) ===
  { id: 'abba', term: 'Abba (Ojcze)', cat: 'teologia', orig: 'אַבָּא / ἀββᾶ', strong: 'G0005', def: 'Aramejski, serdeczny i pełen zaufania zwrot dziecka do ojca. Jezus używał go w modlitwie do Boga, a Duch Święty pozwala wierzącym zwracać się do Boga w ten sam bliski sposób.', refs: ['MRK.14.36', 'ROM.8.15', 'GAL.4.6'] },
  { id: 'adopcja', term: 'Adopcja (Synostwo Boże)', cat: 'teologia', orig: 'υἱοθεσία', strong: 'G5206', def: 'Duchowe przyjęcie wierzącego do rodziny Boga z pełnią praw dziecka i dziedzica Chrystusa. Przynosi wolność od ducha lęku i pewność ojcowskiej miłości.', refs: ['ROM.8.15-17', 'GAL.4.5', 'EPH.1.5'] },
  { id: 'alfa-omega', term: 'Alfa i Omega', cat: 'teologia', orig: 'ἄλφα / ὠμέγα', strong: 'G0001', def: 'Pierwsza i ostatnia litera greckiego alfabetu — tytuł Boga i zmartwychwstałego Chrystusa wyrażający, że to On jest Początkiem, sensem i Finałem całej historii.', refs: ['REV.1.8', 'REV.21.6', 'REV.22.13'] },
  { id: 'bojazn-panska', term: 'Bojaźń Pańska', cat: 'teologia', orig: 'יִרְאַת יְהוָה', strong: 'H3374', def: 'Głęboka cześć, pokora i podziw wobec świętego Boga — nie paraliżujący lęk niewolnika, lecz początek mądrości i źródło zaufania.', refs: ['PRO.1.7', 'PRO.9.10', 'PSA.111.10'] },
  { id: 'chleb-zycia', term: 'Chleb Życia', cat: 'teologia', orig: 'ἄρτος τῆς ζωῆς', strong: 'G0740', def: 'Pierwsze wielkie „Ja jestem” Jezusa w Ewangelii Jana: Chrystus jest pokarmem duchowym przewyższającym mannę na pustyni, zaspokajającym głód duszy na wieczność.', refs: ['JHN.6.35', 'JHN.6.48-51'] },
  { id: 'cierpliwosc', term: 'Cierpliwość (Długomyślność)', cat: 'teologia', orig: 'אֶרֶךְ אַפַּיִם / μακροθυμία', strong: 'G3115', def: 'Cechuje charakter samego Boga, który nie wybucha gniewem, lecz daje czas na opamiętanie. W życiu wierzącego jest jednym z przejawów owocu Ducha.', refs: ['EXO.34.6', 'GAL.5.22', '2PE.3.9'] },
  { id: 'czlowiek-wewnetrzny', term: 'Człowiek wewnętrzny / Nowy człowiek', cat: 'teologia', orig: 'ἔσω ἄνθρωπος', strong: 'G0444', def: 'Odnowiona przez Ducha Świętego tożsamość wierzącego w Chrystusie, która wzrasta i odnawia się każdego dnia mimo starzenia się ciała.', refs: ['2CO.4.16', 'EPH.3.16', 'COL.3.10'] },
  { id: 'dary-ducha', term: 'Dary duchowe (Charyzmaty)', cat: 'teologia', orig: 'χάρισμα', strong: 'G5486', def: 'Niezasłużone uzdolnienia udzielane przez Ducha Świętego każdemu wierzącemu dla wspólnego dobra i budowania Kościoła.', refs: ['ROM.12.6-8', '1CO.12.4-7', '1PE.4.10'] },
  { id: 'dobro', term: 'Dobroć i Życzliwość', cat: 'teologia', orig: 'טוֹב / ἀγαθωσύνη', strong: 'G0019', def: 'Czynna szlachetność i troska o pomyślność drugiego człowieka, zakorzeniona w dobroci Stwórcy („zobaczył Bóg, że to było dobre”).', refs: ['GEN.1.31', 'PSA.23.6', 'GAL.5.22'] },
  { id: 'emmanuel', term: 'Emmanuel (Immanuel)', cat: 'teologia', orig: 'עִמָּנוּ אֵל', strong: 'H6005', def: 'Imię prorockie oznaczające „Bóg z nami”. Zapowiedziane u Izajasza 7:14 i wypełnione w narodzinach Jezusa Chrystusa.', refs: ['ISA.7.14', 'MAT.1.23'] },
  { id: 'godnosc-czlowieka', term: 'Godność człowieka (Imago Dei)', cat: 'teologia', orig: 'צֶלֶם אֱלֹהִים', strong: 'H6754', def: 'Prawda, że każda kobieta i każdy mężczyzna zostali stworzeni na obraz i podobieństwo Boga — co nadaje wszystkim ludziom równą, niezbywalną wartość.', refs: ['GEN.1.26-27', 'GEN.9.6', 'JAS.3.9'] },
  { id: 'krew-chrystusa', term: 'Krew Chrystusa (Krew Przymierza)', cat: 'teologia', orig: 'αἷμα', strong: 'G0129', def: 'Znak dobrowolnie oddanego życia Jezusa na krzyżu za grzechy świata; podstawa Nowego Przymierza, przebaczenia i oczyszczenia sumienia.', refs: ['MAT.26.28', 'EPH.1.7', '1JN.1.7'] },
  { id: 'lud-bozy', term: 'Lud Boży', cat: 'teologia', orig: 'עַם / λαός', strong: 'G2992', def: 'Wspólnota wybrana przez Boga z łaski — w ST Izrael, a w NT poszerzona przez Chrystusa o wierzących ze wszystkich narodów.', refs: ['EXO.19.5-6', '1PE.2.9-10'] },
  { id: 'madrosc', term: 'Mądrość (Chokma / Sofia)', cat: 'teologia', orig: 'חָכְמָה / σοφία', strong: 'H2451', def: 'Praktyczna umiejętność prawego i pięknego życia w zgodzie z wolą Boga — dar, o który każdy może prosić Ojca.', refs: ['PRO.1.7', '1CO.1.24', 'JAS.1.5'] },
  { id: 'maranatha', term: 'Maranatha', cat: 'teologia', orig: 'μαραναθά', strong: 'G3134', def: 'Aramejskie zawołanie pierwotnego Kościoła znaczące „Przyjdź, nasz Panie!” — modlitwa nadziei na powrót Chrystusa.', refs: ['1CO.16.22', 'REV.22.20'] },
  { id: 'nadzieja', term: 'Nadzieja (Tikwa / Elpis)', cat: 'teologia', orig: 'תִּקְוָה / ἐλπίς', strong: 'G1680', def: 'W Biblii nie jest niepewnym życzeniem, lecz niezłomnym oczekiwaniem opartym na wierności Boga i zmartwychwstaniu Chrystusa.', refs: ['JER.29.11', 'ROM.15.13', 'HEB.6.19'] },
  { id: 'nowe-narodzenie', term: 'Nowe narodzenie (z wysoka)', cat: 'teologia', orig: 'ἄνωθεν / παλιγγενεσία', strong: 'G0509', def: 'Duchowa odnowa dokonana przez Ducha Świętego, dzięki której człowiek otrzymuje nowe serce i wchodzi w żywą relację z Bogiem.', refs: ['JHN.3.3-7', 'TIT.3.5', '1PE.1.3'] },
  { id: 'odnowa-umyslu', term: 'Odnowa umysłu (Metamorfoza)', cat: 'teologia', orig: 'μεταμορφόω / ἀνακαίνωσις', strong: 'G3339', def: 'Głęboka przemiana sposobu myślenia, wartości i nawyków pod wpływem Ewangelii i Ducha Świętego.', refs: ['ROM.12.2', 'EPH.4.23'] },
  { id: 'opatrzność', term: 'Opatrzność Boża', cat: 'teologia', orig: 'רָאָה / προνοέω', strong: 'H7200', def: 'Wierna, mądra troska Boga o stworzenie i bieg historii — On potrafi obrócić ku dobru nawet to, co ludzie zamyślili na zło.', refs: ['GEN.50.20', 'MAT.6.26-33', 'ROM.8.28'] },
  { id: 'owoc-ducha', term: 'Owoc Ducha Świętego', cat: 'teologia', orig: 'καρπὸς τοῦ πνεύματος', strong: 'G2590', def: 'Dziewięć harmonijnych cech charakteru Chrystusa (miłość, radość, pokój, cierpliwość, życzliwość, dobroć, wierność, łagodność, opanowanie) dojrzewających w wierzącym.', refs: ['GAL.5.22-23'] },
  { id: 'pasterz-dobry', term: 'Pasterz (Roe / Poimen)', cat: 'teologia', orig: 'רֹעֶה / ποιμήν', strong: 'G4166', def: 'Obraz Boga troszczącego się o swój lud i tytuł służby w Kościele; najpełniej ucieleśniony w Jezusie, który oddał życie za owce.', refs: ['PSA.23.1', 'EZK.34.11-16', 'JHN.10.11'] },
  { id: 'pojednanie', term: 'Pojednanie', cat: 'teologia', orig: 'καταλλαγή', strong: 'G2643', def: 'Usunięcie przegrody wrogości między Bogiem a człowiekiem (oraz między ludźmi) przez pojednawczą śmierć Chrystusa na krzyżu.', refs: ['ROM.5.10-11', '2CO.5.18-20', 'EPH.2.14-16'] },
  { id: 'pokora', term: 'Pokora', cat: 'teologia', orig: 'עֲנָוָה / ταπεινοφροσύνη', strong: 'G5012', def: 'Prawdziwe poznanie siebie przed Bogiem i służebna postawa wobec innych — bez pogardy dla siebie i bez wywyższania się nad bliźniego.', refs: ['PHP.2.3-8', 'JAS.4.6', '1PE.5.5-6'] },
  { id: 'posluszenstwo', term: 'Posłuszeństwo wiary', cat: 'teologia', orig: 'שָׁמַע / ὑπακοή', strong: 'G5218', def: 'Hebrajskie „szama” oznacza jednocześnie słuchać i wprowadzać w czyn. Prawdziwe posłuszeństwo wypływa z miłości do Boga, nie z przymusu.', refs: ['1SA.15.22', 'JHN.14.15', 'ROM.1.5'] },
  { id: 'przebaczenie', term: 'Przebaczenie (Odpuścić dług)', cat: 'teologia', orig: 'סָלַח / ἀφίημι', strong: 'G0863', def: 'Zwolnienie winowajcy z ciężaru winy — dar Bożego miłosierdzia w Chrystusie, który uczy wierzących przebaczać także swoim dłużnikom.', refs: ['PSA.103.12', 'MAT.6.12-15', 'EPH.4.32'] },
  { id: 'radosc', term: 'Radość w Panu (Chara)', cat: 'teologia', orig: 'שִׂמְחָה / χαρά', strong: 'G5479', def: 'Głęboka pogoda ducha niezależna od trudnych okoliczności, płynąca z obecności Boga i pewności zbawienia.', refs: ['NEH.8.10', 'PHP.4.4', 'GAL.5.22'] },
  { id: 'skala', term: 'Skała / Kamień węgielny', cat: 'teologia', orig: 'צוּר / πέτρα', strong: 'H6697', def: 'Obraz niezachwianej stałości Boga i bezpieczeństwa, które daje budowanie życia na nauce Jezusa Chrystusa.', refs: ['PSA.18.2', 'PSA.118.22', 'MAT.7.24-25'] },
  { id: 'serce', term: 'Serce (Lew / Kardia)', cat: 'teologia', orig: 'לֵב / καρδία', strong: 'H3820', def: 'W Biblii nie tylko centrum uczuć, lecz cały ośrodek decyzji, myśli, woli i sumienia człowieka.', refs: ['PRO.4.23', 'JER.31.33', 'EZK.36.26'] },
  { id: 'sluga-panski', term: 'Sługa Pański (Ebed JHWH)', cat: 'teologia', orig: 'עֶבֶד יְהוָה', strong: 'H5650', def: 'Tytuł prorocki z czterech pieśni w Księdze Izajasza opisujący posłusznego, cierpiącego Mesjasza niosącego zbawienie narodom.', refs: ['ISA.42.1', 'ISA.53.4-5', 'MRK.10.45'] },
  { id: 'sumienie', term: 'Sumienie (Syneidesis)', cat: 'teologia', orig: 'συνείδησις', strong: 'G4893', def: 'Wewnętrzny głos rozeznania moralnego stworzony przez Boga; potrzebuje ciągłego formowania przez Słowo Boże i oczyszczenia przez łaskę.', refs: ['ROM.2.15', '1TI.1.5', 'HEB.9.14'] },
  { id: 'swiatlosc', term: 'Światłość (Or / Fos)', cat: 'teologia', orig: 'אוֹר / φῶς', strong: 'G5457', def: 'Symbol Bożej obecności, prawdy, czystości i życia. Jezus nazywa siebie Światłością świata, a swoich uczniów posyła, by świecili w ciemności.', refs: ['GEN.1.3', 'PSA.27.1', 'JHN.8.12', 'MAT.5.14'] },
  { id: 'uczniostwo', term: 'Uczniostwo (Uczeń)', cat: 'teologia', orig: 'μαθητής', strong: 'G3101', def: 'Codzienne chodzenie za Jezusem: uczenie się Jego drogi, naśladowanie Jego charakteru i pomoc innym w poznaniu Chrystusa.', refs: ['MAT.16.24', 'MAT.28.19-20', 'JHN.8.31-32'] },
  { id: 'wolnosc-w-chrystusie', term: 'Wolność w Chrystusie', cat: 'teologia', orig: 'ἐλευθερία', strong: 'G1657', def: 'Uwolnienie od niewoli grzechu, lęku i religijnego legalizmu — nie dla samowoli, lecz do radosnej służby w miłości.', refs: ['JHN.8.32-36', '2CO.3.17', 'GAL.5.1', 'GAL.5.13'] },
  { id: 'wspolnota', term: 'Wspólnota (Koinonia)', cat: 'teologia', orig: 'κοινωνία', strong: 'G2842', def: 'Braterstwo, głębokie uczestnictwo i wzajemna troska ludzi zjednoczonych w Chrystusie — jeden z czterech filarów pierwotnego Kościoła.', refs: ['ACT.2.42', '1JN.1.3', '1JN.1.7'] },
  { id: 'wytrwalosc', term: 'Wytrwałość (Cierpliwe trwanie)', cat: 'teologia', orig: 'ὑπομονή', strong: 'G5281', def: 'Zdolność niezłomnego trwania przy Bogu mimo prób, zmęczenia i sprzeciwu — owoc żywej nadziei.', refs: ['ROM.5.3-4', 'HEB.12.1-2', 'JAS.1.3-4'] },
  { id: 'zaufanie', term: 'Zaufanie Bogu (Batach)', cat: 'teologia', orig: 'בָּטַח', strong: 'H0982', def: 'Świadome oparcie całego ciężaru życia na wierności Boga zamiast wyłącznie na własnym rozumie i siłach.', refs: ['PRO.3.5-6', 'PSA.56.3', 'ISA.26.3-4'] },

  // === LITURGIA, KULT I ŻYCIE DUCHOWE (24 nowe) ===
  { id: 'alleluja', term: 'Alleluja (Hallelu-Jah)', cat: 'liturgia', orig: 'הַלְלוּ־יָהּ', strong: 'H1984', def: 'Hebrajskie wezwanie radości oznaczające „Chwalcie PANA!” — szczególnie częste w końcowych Psalmach i hymnach nieba w Apokalipsie.', refs: ['PSA.113.1', 'PSA.150.6', 'REV.19.1'] },
  { id: 'blogoslawienstwo-aaronowe', term: 'Błogosławieństwo Aaronowe', cat: 'liturgia', orig: 'יְבָרֶכְךָ יְהוָה', strong: 'H1288', def: 'Najstarsza modlitwa błogosławieństwa zapisana w Biblii (Lb 6:24–26), w której kapłani powierzali lud opiece, światłu i pokojowi Boga.', refs: ['NUM.6.24-26'] },
  { id: 'dziesiecina-hojnosc', term: 'Dziesięcina i Hojność serca', cat: 'liturgia', orig: 'מַעֲשֵׂר', strong: 'H4643', def: 'Biblijna zasada wdzięcznego dzielenia się dobrami dla wsparcia misji i potrzebujących — w NT podkreślona jako dobrowolny, radosny dar serca.', refs: ['MAL.3.10', '2CO.9.6-7'] },
  { id: 'eucharystia-wieczerza', term: 'Wieczerza Pańska (Łamanie chleba)', cat: 'liturgia', orig: 'εὐχαριστία', strong: 'G2169', def: 'Pamiątka ofiary Chrystusa ustanowiona w wieczór przed krzyżem — dziękczynienie (chleb i kielich) zapowiadające ucztę w Królestwie.', refs: ['LUK.22.19-20', '1CO.11.23-26'] },
  { id: 'goscinnosc', term: 'Gościnność', cat: 'liturgia', orig: 'φιλοξενία', strong: 'G5381', def: 'Dosłownie „miłość do obcego” — ważna praktyka biblijna wyrażająca serce Boga wobec przybyszów, wędrowców i braci w wierze.', refs: ['GEN.18.1-8', 'ROM.12.13', 'HEB.13.2'] },
  { id: 'hymn', term: 'Hymn / Psalm / Pieśń duchowa', cat: 'liturgia', orig: 'תְּהִלָּה / ψαλμός', strong: 'G5568', def: 'Śpiewana modlitwa uwielbienia, dziękczynienia, lamentu i nadziei; sposób na bogate zakorzenienie Słowa Chrystusa w sercu.', refs: ['EPH.5.19', 'COL.3.16', 'PSA.96.1'] },
  { id: 'kadzidlo', term: 'Kadzidło (Modlitwa świętych)', cat: 'liturgia', orig: 'קְטֹרֶת / θυμίαμα', strong: 'H7004', def: 'Wonnna ofiara spalana na złotym ołtarzu w Przybytku i Świątyni; w Psalmach i Apokalipsie symbol modlitw wznoszących się przed tron Boga.', refs: ['EXO.30.1-8', 'PSA.141.2', 'REV.8.3-4'] },
  { id: 'lamanie-chleba', term: 'Chleb powszedni', cat: 'liturgia', orig: 'לֶחֶם / ἄρτος', strong: 'G0740', def: 'Symbol codziennego zaopatrzenia Boga dla ciała i ducha; w Modlitwie Pańskiej uczy pokornej zależności od Ojca dzień po dniu.', refs: ['MAT.6.11', 'PRO.30.8'] },
  { id: 'menora', term: 'Menora (Złoty Świecznik)', cat: 'liturgia', orig: 'מְנוֹרָה', strong: 'H4501', def: 'Siedmioramienny świecznik ze złota oświetlający Miejsce Święte Przybytku; symbol światła Bożego, a w Apokalipsie siedmiu zborów Azji.', refs: ['EXO.25.31-37', 'REV.1.12-20'] },
  { id: 'modlitwa-panska', term: 'Modlitwa Pańska („Ojcze nasz”)', cat: 'liturgia', orig: 'πάτερ ἡμῶν', strong: 'G3962', def: 'Wzór modlitwy przekazany uczniom przez Jezusa — łączy uwielbienie świętego imienia Ojca z prostymi prośbami o Królestwo, chleb, przebaczenie i ochronę.', refs: ['MAT.6.9-13', 'LUK.11.2-4'] },
  { id: 'namiot-szałas', term: 'Święto Szałasów (Sukkot)', cat: 'liturgia', orig: 'סֻכּוֹת', strong: 'H5521', def: 'Jesienne święto radości i wdzięczności upamiętniające opiekę Boga nad Izraelem podczas wędrówki po pustyni.', refs: ['LEV.23.33-43', 'JHN.7.37-38'] },
  { id: 'namaszczenie', term: 'Namaszczenie olejem', cat: 'liturgia', orig: 'מָשַׁח / ἀλείφω', strong: 'H4886', def: 'Znak poświęcenia do służby Bożej (królów, kapłanów, proroków) oraz w NT znak modlitwy o uzdrowienie chorych i obecność Ducha Świętego.', refs: ['1SA.16.13', 'JAS.5.14', '1JN.2.27'] },
  { id: 'oltarz', term: 'Ołtarz', cat: 'liturgia', orig: 'מִזְבֵּחַ / θυσιαστήριον', strong: 'H4196', def: 'Miejsce składania ofiary, dziękczynienia i spotkania z Bogiem w ST; w NT wskazuje na krzyż Chrystusa i oddanie całego życia jako żywej ofiary.', refs: ['GEN.12.7', 'EXO.27.1', 'ROM.12.1'] },
  { id: 'post', term: 'Post', cat: 'liturgia', orig: 'צוּם / νηστεύω', strong: 'H6684', def: 'Dobrowolne powstrzymanie się od pokarmu na czas skupienia i modlitwy — nie sposób na kupienie Bożej łaski, lecz wyraz pokory i szukania Boga.', refs: ['ISA.58.6-7', 'MAT.6.16-18', 'ACT.13.2-3'] },
  { id: 'prawy-odpoczynek', term: 'Rok Jubileuszowy', cat: 'liturgia', orig: 'יוֹבֵל', strong: 'H3104', def: 'Co pięćdziesiąty rok w Izraelu ogłaszano wolność dla dłużników, zwrot ziemi i odpoczynek — proroczy obraz wyzwolenia przyniesionego przez Jezusa.', refs: ['LEV.25.8-13', 'LUK.4.18-19'] },
  { id: 'przekazywanie-rak', term: 'Nałożenie rąk', cat: 'liturgia', orig: 'סָמַךְ / ἐπίθεσις', strong: 'H5564', def: 'Widzialny gest błogosławieństwa, utożsamienia, modlitwy o uzdrowienie oraz posłania do służby misyjnej we wspólnocie.', refs: ['GEN.48.14', 'ACT.6.6', 'ACT.13.3'] },
  { id: 'psalterz', term: 'Psałterz (Księga Psalmów)', cat: 'liturgia', orig: 'תְּהִלִּים', strong: 'H8416', def: 'Śpiewnik i modlitewnik Biblii złożony ze 150 pieśni na każdą porę ludzkiego życia — od zachwytu i wdzięczności po łzy i lament.', refs: ['PSA.1.1-2', 'PSA.150.1-6'] },
  { id: 'swiadectwo', term: 'Świadectwo', cat: 'liturgia', orig: 'עֵדוּת / μαρτυρία', strong: 'G3141', def: 'Proste, uczciwe opowiedzenie innym o tym, co Bóg uczynił w Twoim życiu oraz o prawdzie Ewangelii Jezusa Chrystusa.', refs: ['ACT.1.8', '1JN.1.1-3', 'REV.12.11'] },
  { id: 'swieto-traby', term: 'Trąba / Szofar', cat: 'liturgia', orig: 'שׁוֹפָר', strong: 'H7782', def: 'Róg barani wzywający Izrael do zgromadzenia, czujności, pokuty i radości święta; obraz potężnego głosu Bożego i dnia przyjścia Pana.', refs: ['LEV.23.24', '1TH.4.16'] },
  { id: 'szema', term: 'Szema Izrael („Słuchaj, Izraelu”)', cat: 'liturgia', orig: 'שְׁמַע יִשְׂרָאֵל', strong: 'H8085', def: 'Najważniejsze wyznanie wiary w ST (Pwt 6:4–5): jeden jest PAN, a odpowiedzią człowieka jest miłość z całego serca, duszy i siły.', refs: ['DEU.6.4-5', 'MRK.12.29-30'] },
  { id: 'uwielbienie', term: 'Uwielbienie (W duchu i w prawdzie)', cat: 'liturgia', orig: 'προσκυνέω', strong: 'G4352', def: 'Oddawanie czci Bogu całym życiem — nie ograniczone do jednego budynku, lecz zakorzenione w szczerości serca i prawdzie Bożej.', refs: ['JHN.4.23-24', 'ROM.12.1', 'PSA.95.6'] },
  { id: 'wielbienie-lament', term: 'Lament (Modlitwa w bólu)', cat: 'liturgia', orig: 'קִינָה', strong: 'H7015', def: 'Uczciwe przyniesienie Bogu własnego żalu, pytań i łez bez udawania, że nic nie boli — kończące się zwykle odnowionym zaufaniem.', refs: ['PSA.13.1-6', 'LAM.3.21-24'] },
  { id: 'wstawiennictwo', term: 'Wstawiennictwo', cat: 'liturgia', orig: 'ἔντευξις', strong: 'G1783', def: 'Modlitwa w imieniu innych ludzi — przyjaciół, rodziny, prześladowanych i całych narodów; w niebie sam Chrystus wstawia się za swoimi.', refs: ['ROM.8.34', '1TI.2.1-4', 'HEB.7.25'] },
  { id: 'zlota-regula', term: 'Złota Reguła', cat: 'liturgia', orig: 'πάντα οὖν ὅσα ἐὰν θέλητε', strong: 'G2309', def: 'Praktyczne podsumowanie Prawa i Proroków przez Jezusa: „Wszystko, co chcecie, aby wam ludzie czynili, tak i wy im czyńcie”.', refs: ['MAT.7.12', 'LUK.6.31'] },

  // === PROROCTWO I APOKALIPTYKA (18 nowych) ===
  { id: 'antychryst', term: 'Antychryst (Przeciwnik)', cat: 'proroctwo', orig: 'ἀντίχριστος', strong: 'G0500', def: 'Greckie „anti” oznacza zarówno „przeciw”, jak i „zamiast”. Termin z Listów Jana ostrzega przed zwodniczą nauką negującą Wcielenie Jezusa Chrystusa.', refs: ['1JN.2.18', '1JN.2.22', '1JN.4.3'] },
  { id: 'armagedon', term: 'Armagedon (Har-Magedon)', cat: 'proroctwo', orig: 'Ἁρμαγεδών', strong: 'G0717', def: 'Symboliczne miejsce ostatecznego starcia duchowego w Apokalipsie (nawiązujące do doliny Megiddo), zakończonego zwycięstwem Baranka.', refs: ['REV.16.16', 'REV.19.19-21'] },
  { id: 'babilon-proroczy', term: 'Babilon (w proroctwie)', cat: 'proroctwo', orig: 'בָּבֶל / Βαβυλών', strong: 'H0894', def: 'Historyczna stolica wygnania Judy, a w Apokalipsie symbol światowego systemu pychy, bałwochwalstwa i ucisku przeciw ludowi Bożemu.', refs: ['JER.51.6', 'REV.14.8', 'REV.18.2-4'] },
  { id: 'drzewo-zycia', term: 'Drzewo Życia', cat: 'proroctwo', orig: 'עֵץ הַחַיִּים', strong: 'H6086', def: 'Obecne w ogrodzie Eden (Rdz 2) i ponownie po obu stronach rzeki życia w Nowym Jeruzalem (Obj 22) — symbol daru nieśmiertelności w Bogu.', refs: ['GEN.2.9', 'REV.2.7', 'REV.22.2'] },
  { id: 'dzien-pana', term: 'Dzień Pana (Jom JHWH)', cat: 'proroctwo', orig: 'יוֹם יְהוָה', strong: 'H3117', def: 'Zapowiedziany przez proroków czas Bożej interwencji w historii — dzień sądu nad złem i ostatecznego wyzwolenia wiernych.', refs: ['JOL.3.4', 'AMO.5.18', '2PE.3.10'] },
  { id: 'góra-oliwna', term: 'Góra Oliwna', cat: 'proroctwo', orig: 'הַר הַזֵּיתִים', strong: 'H2132', def: 'Wzgórze naprzeciw Jerozolimy: miejsce modlitwy Jezusa, mowy o czasach ostatecznych, wniebowstąpienia oraz proroctwa Zachariasza.', refs: ['ZEC.14.4', 'MAT.24.3', 'ACT.1.12'] },
  { id: 'ksiega-zycia', term: 'Księga Życia Baranka', cat: 'proroctwo', orig: 'βίβλος τῆς ζωῆς', strong: 'G0976', def: 'Obraz Bożej wiernej pamięci o wszystkich, którzy należą do Chrystusa i zostali ocaleni przez Jego łaskę.', refs: ['PHP.4.3', 'REV.3.5', 'REV.21.27'] },
  { id: 'nowe-jeruzalem', term: 'Nowe Jeruzalem', cat: 'proroctwo', orig: 'Ἰερουσαλὴμ καινή', strong: 'G2419', def: 'Miasto Boże zstępujące z nieba w Apokalipsie 21 — obraz odkupionej wspólnoty, w której Bóg mieszka ze swoim ludem bez bólu i łez.', refs: ['REV.21.2-4', 'REV.21.22-23'] },
  { id: 'pieczec-boza', term: 'Pieczęć Boża', cat: 'proroctwo', orig: 'חוֹתָם / σφραγίς', strong: 'G4973', def: 'Znak własności, ochrony i wierności — w NT pieczęcią dla wierzących jest Duch Święty dany jako zadatek dziedzictwa.', refs: ['EZK.9.4', 'EPH.1.13', 'REV.7.2-3'] },
  { id: 'przepowiednia-daniel', term: 'Proroctwa Daniela (4 imperia)', cat: 'proroctwo', orig: 'חֲלֹם / חֶזְוֵי', strong: 'H2493', def: 'Wizje posągu (Dn 2) i czterech bestii (Dn 7) ukazujące, że ludzkie mocarstwa przemijają, a jedynie wieczne Królestwo Syna Człowieczego trwa na zawsze.', refs: ['DAN.2.44', 'DAN.7.13-14'] },
  { id: 'przypowiesc', term: 'Przypowieść (Maszal / Parabole)', cat: 'proroctwo', orig: 'מָשָׁל / παραβολή', strong: 'G3850', def: 'Obrazowa historia z codziennego życia, która odkrywa głęboką prawdę o Królestwie Bożym i wzywa słuchacza do osobistej decyzji.', refs: ['MAT.13.10-13', 'LUK.15.3-7'] },
  { id: 'siedem-zborow', term: 'Siedem zborów Azji Mniejszej', cat: 'proroctwo', orig: 'ἑπτὰ ἐκκλησίαι', strong: 'G1577', def: 'Siedem historycznych Kościołów I wieku (Efez, Smyrna, Pergamon, Tiatyra, Sardes, Filadelfia, Laodycea), do których Chrystus kieruje listy w Obj 2–3.', refs: ['REV.1.11', 'REV.1.20'] },
  { id: 'sad-ostateczny', term: 'Sąd Boży', cat: 'proroctwo', orig: 'מִשְׁפָּט / κρίσις', strong: 'G2920', def: 'Sprawiedliwe i jawne rozliczenie dobra i zła przez Boga — dobra nowina dla uciśnionych i pewność, że zło nie będzie miało ostatniego słowa.', refs: ['ECC.12.14', 'ACT.17.31', 'REV.20.12'] },
  { id: 'syjon', term: 'Syjon', cat: 'proroctwo', orig: 'צִיּוֹן', strong: 'H6726', def: 'Wzgórze Dawida w Jerozolimie, w poezji biblijnej i proroctwach symbol miejsca obecności Boga, schronienia i duchowego miasta świętych.', refs: ['PSA.48.2', 'ISA.2.2-3', 'HEB.12.22'] },
  { id: 'szosty-znak', term: 'Siedem znaków w Ewangelii Jana', cat: 'proroctwo', orig: 'σημεῖον', strong: 'G4592', def: 'Siedem wybranych cudów Jezusa (od Kany po wskrzeszenie Łazarza), które nie są tylko pokazem mocy, lecz drogowskazami do wiary w Syna Bożego.', refs: ['JHN.2.11', 'JHN.20.30-31'] },
  { id: 'tysiaclecie', term: 'Tysiącletnie Królestwo (Millennium)', cat: 'proroctwo', orig: 'χίλια ἔτη', strong: 'G5507', def: 'Okres wymieniony w Apokalipsie 20 (w. 1–7), różnie rozumiany w głównych nurtach teologii chrześcijańskiej — zawsze wskazuje na ostateczny triumf Chrystusa.', refs: ['REV.20.4-6'] },
  { id: 'wizja-tronu', term: 'Wizja Tronu Bożego', cat: 'proroctwo', orig: 'כִּסֵּא / θρόνος', strong: 'G2362', def: 'Obrazy u Izajasza 6, Ezechiela 1, Daniela 7 i Apokalipsy 4 — zapewniają, że pośród ziemskiego chaosu tron wszechświata nie jest pusty.', refs: ['ISA.6.1-3', 'REV.4.2-3'] },
  { id: 'zielone-niebo', term: 'Nowe niebo i nowa ziemia', cat: 'proroctwo', orig: 'οὐρανὸς καινὸς καὶ γῆ καινή', strong: 'G2537', def: 'Prorocza obietnica Izajasza i finał Apokalipsy: pełna odnowa całego stworzenia przez Boga, koniec cierpienia i śmierci.', refs: ['ISA.65.17', '2PE.3.13', 'REV.21.1'] },

  // === HISTORIA, KULTURA I REALIA (22 nowe) ===
  { id: 'aramejski', term: 'Język aramejski', cat: 'historia', orig: 'אֲרָמִית', strong: 'H0762', def: 'Język semicki pokrewny hebrajskiemu, używany w częściach Ksiąg Ezdrasza i Daniela oraz w mowie codziennej Jezusa i apostołów w I wieku.', refs: ['DAN.2.4', 'MRK.5.41', 'MRK.15.34'] },
  { id: 'centurion', term: 'Setnik (Centurion)', cat: 'historia', orig: 'ἑκατόνταρχος', strong: 'G1543', def: 'Rzymski oficer dowodzący około setką żołnierzy. W NT wyróżniają się głęboką wiarą: setnik z Kafarnaum, spod krzyża i Korneliusz.', refs: ['MAT.8.5-10', 'MRK.15.39', 'ACT.10.1-2'] },
  { id: 'denar', term: 'Denar', cat: 'historia', orig: 'δηνάριον', strong: 'G1220', def: 'Rzymska srebrna moneta odpowiadająca dziennej dniówce robotnika — często używana w przypowieściach Jezusa i rozmowie o podatku.', refs: ['MAT.20.2', 'MAT.22.19-21'] },
  { id: 'diaspora', term: 'Diaspora (Rozproszenie)', cat: 'historia', orig: 'διασπορά', strong: 'G1290', def: 'Społeczności żydowskie żyjące poza Palestyną (w Babilonie, Egipcie, Azji Mniejszej, Grecji i Rzymie), od których często zaczynała się misja Pawła.', refs: ['JAS.1.1', '1PE.1.1'] },
  { id: 'efod', term: 'Efod', cat: 'historia', orig: 'אֵפוֹד', strong: 'H0646', def: 'Ozdobna szata kapłańska noszona przez arcykapłana Izraela wraz z pektorałem niosącym imiona dwunastu plemion.', refs: ['EXO.28.4-12'] },
  { id: 'grecki-koine', term: 'Greka koine', cat: 'historia', orig: 'κοινή', strong: 'G2839', def: 'Powszechny, zrozumiały język handlowy i codzienny świata śródziemnomorskiego w I wieku, w którym spisano cały Nowy Testament i Septuagintę.', refs: ['LUK.1.1-4', 'ACT.2.9-11'] },
  { id: 'kanon-biblii', term: 'Kanon Pisma Świętego (66 ksiąg)', cat: 'historia', orig: 'κανών', strong: 'G2583', def: 'Dosłownie „miara / trzcina miernicza” — zbiór 39 ksiąg Starego Testamentu i 27 ksiąg Nowego Testamentu uznawanych za natchnione Słowo Boże.', refs: ['2TI.3.16-17', '2PE.1.20-21'] },
  { id: 'kohelet', term: 'Kohelet (Kaznodzieja)', cat: 'historia', orig: 'קֹהֶלֶת', strong: 'H6953', def: 'Tytuł mędrca przemawiającego do zgromadzenia w Księdze Koheleta, który bada sens pracy, czasu i radości pod słońcem.', refs: ['ECC.1.1-2', 'ECC.12.13'] },
  { id: 'manuskrypt', term: 'Kodeks / Zwój / Papirus', cat: 'historia', orig: 'מְגִלָּה / βιβλίον', strong: 'H4039', def: 'Starożytne formy zapisu Pisma Świętego: zwoje pergaminowe (jak z Qumran), papirusy (𝔓52, 𝔓46) oraz wczesne księgi zwane kodeksami.', refs: ['JER.36.2', 'LUK.4.17', '2TI.4.13'] },
  { id: 'mira-frankincense', term: 'Mirra i Kadzidło (Dary Mędrców)', cat: 'historia', orig: 'μύρον / σμύρνα', strong: 'G4666', def: 'Cenne żywice aromatyczne używane w kulcie, lecznictwie i namaszczeniu pogrzebowym — dary złożone młodemu Królowi Jezusowi.', refs: ['MAT.2.11', 'JHN.19.39'] },
  { id: 'betel-dom-bozy', term: 'Betel („Dom Boży”)', cat: 'historia', orig: 'בֵּית־אֵל', strong: 'H1008', def: 'Historyczne miejsce na wyżynie Judzkiej, gdzie Jakub ujrzał we śnie drabinę sięgającą nieba i wyznał: „Prawdziwie PAN jest na tym miejscu”.', refs: ['GEN.28.16-19', 'GEN.35.1-3'] },
  { id: 'niewola-babilonska', term: 'Niewola Babilońska (Wygnanie)', cat: 'historia', orig: 'גּוֹלָה', strong: 'H1473', def: '70-letni okres po zburzeniu Jerozolimy (586 przed Chr.), w którym wykształciły się synagogi i dojrzała nadzieja prorocka powrotu.', refs: ['JER.25.11', 'JER.29.10', 'PSA.137.1'] },
  { id: 'osma-pieczęć', term: 'Arka Noego', cat: 'historia', orig: 'תֵּבָה', strong: 'H8392', def: 'Wielki statek-schronienie zbudowany przez Noego z Bożego polecenia (to samo hebrajskie słowo oznacza koszyk małego Mojżesza!).', refs: ['GEN.6.14', 'GEN.7.1', '1PE.3.20'] },
  { id: 'poborca-podatkow', term: 'Celnik (Poborca podatków)', cat: 'historia', orig: 'τελώνης', strong: 'G5057', def: 'Urzędnik ściągający opłaty dla władzy rzymskiej; często pogardzany przez otoczenie, lecz otoczony miłosierdziem i powołaniem Jezusa (np. Mateusz, Zacheusz).', refs: ['MAT.9.9-13', 'LUK.19.1-10'] },
  { id: 'pokolenie-lewiego', term: 'Dwanaście pokoleń Izraela', cat: 'historia', orig: 'שֵׁבֶט', strong: 'H7626', def: 'Dwanaście rodów wywodzących się od synów Jakuba (Izraela) — historyczny fundament narodu wybranego i symbol pełni ludu Bożego w Apokalipsie.', refs: ['GEN.49.28', 'REV.21.12'] },
  { id: 'qumran', term: 'Zwoje znad Morza Martwego (Qumran)', cat: 'historia', orig: 'מְגִלּוֹת', strong: 'H4039', def: 'Odkryte w latach 1947–1956 rękopisy z II w. przed Chr. – I w. po Chr. (w tym Wielki Zwój Izajasza), potwierdzające niezwykłą wierność przekazu ST.', refs: ['ISA.40.8', 'ISA.53.5'] },
  { id: 'samarytanin', term: 'Samarytanie', cat: 'historia', orig: 'Σαμαρίτης', strong: 'G4541', def: 'Mieszkańcy centralnego regionu między Judeą a Galileą. Jezus przełamywał głęboką wrogość kulturową, rozmawiając z Samarytanką i stawiając Miłosiernego Samarytanina za wzór miłości.', refs: ['LUK.10.30-37', 'JHN.4.7-14'] },
  { id: 'septuaginta', term: 'Septuaginta (LXX)', cat: 'historia', orig: 'ἑβδομήκοντα', strong: 'G1440', def: 'Najstarszy grecki przekład Starego Testamentu powstały w Aleksandrii (III–II w. przed Chr.), często cytowany przez autorów Nowego Testamentu.', refs: ['ISA.7.14', 'MAT.1.23'] },
  { id: 'talent', term: 'Talent (miara wagi i wartości)', cat: 'historia', orig: 'τάλαντον', strong: 'G5007', def: 'Ogromna jednostka wagi złota lub srebra (ok. 34 kg, wartość kilkunastu lat pracy); w przypowieści Jezusa uczy wiernego gospodarowania darami Boga.', refs: ['MAT.25.14-30'] },
  { id: 'uczeni-w-pismie', term: 'Uczeni w Piśmie (Sofrym)', cat: 'historia', orig: 'סֹפֵר / γραμματεύς', strong: 'G1122', def: 'Znawcy, kopiści i nauczyciele Prawa Mojżeszowego; niektórzy sprzeciwiali się Jezusowi, inni z podziwem uznawali mądrość Jego nauki.', refs: ['EZR.7.6', 'MRK.12.28-34'] },
  { id: 'wino-i-oliwa', term: 'Oliwa z oliwek', cat: 'historia', orig: 'שֶׁמֶן / ἔλαιον', strong: 'H8081', def: 'Podstawowy produkt życia codziennego w ziemi biblijnej: służyła do oświetlania lamp, leczenia ran, gotowania i namaszczania.', refs: ['PSA.23.5', 'LUK.10.34', 'MAT.25.1-4'] },
  { id: 'wieczernik', term: 'Pokój gościnny (Wieczernik)', cat: 'historia', orig: 'ἀνάγαιον', strong: 'G0508', def: 'Górna izba w domu jerozolimskim, gdzie Jezus spożył z uczniami Ostatnią Wieczerzę i gdzie apostołowie modlili się przed Pięćdziesiątnicą.', refs: ['MRK.14.15', 'ACT.1.13'] },
];

// Validate 100% of citations & uniqueness
const existing = JSON.parse(fs.readFileSync(DICT_FILE, 'utf8'));
const seenIds = new Set(existing.entries.map((e) => e.id));
const seenTerms = new Set(existing.entries.map((e) => e.term.toLowerCase()));

for (const e of NEW_ENTRIES) {
  if (seenIds.has(e.id)) throw new Error(`Duplicate id: ${e.id}`);
  if (seenTerms.has(e.term.toLowerCase())) throw new Error(`Duplicate term: ${e.term}`);
  seenIds.add(e.id);
  seenTerms.add(e.term.toLowerCase());
  e.refs.forEach((r) => assertRefValid(r, `dict:${e.id}`));
}

const merged = existing.entries.concat(NEW_ENTRIES).sort((a, b) =>
  a.term.localeCompare(b.term, 'pl', { sensitivity: 'base' })
);

fs.writeFileSync(DICT_FILE, JSON.stringify({ schemaVersion: '1.0.0', count: merged.length, entries: merged }), 'utf8');

meta.stats.dictionaryTerms = merged.length;
meta.generatedAt = new Date().toISOString();
fs.writeFileSync(path.join(STUDY_DIR, 'meta.json'), JSON.stringify(meta), 'utf8');

console.log(`[BCC Dictionary Batch 2] DONE!`);
console.log(`  Total dictionary entries: ${merged.length} (added ${NEW_ENTRIES.length} new terms)`);
console.log(`  100% Bible citations verified against 31,076 BCC PL verses!`);
console.log(`  File size: ${(fs.statSync(DICT_FILE).size / 1024).toFixed(1)} KB`);
