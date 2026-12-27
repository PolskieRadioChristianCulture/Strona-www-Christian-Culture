import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const STUDY_DIR = path.join(ROOT, 'data', 'bcc-study');
const TEXT_PACK_DIR = path.join(STUDY_DIR, 'text-pack');
const REF_DIR = path.join(STUDY_DIR, 'ref');

// Load all 66 BCC text-packs for strict 100% reference verification
const textPacks = new Map();
for (const file of fs.readdirSync(TEXT_PACK_DIR).filter((f) => f.endsWith('.json'))) {
  const pack = JSON.parse(fs.readFileSync(path.join(TEXT_PACK_DIR, file), 'utf8'));
  textPacks.set(pack.id, pack);
}

function assertRefValid(refSpec, contextLabel) {
  // Format: "GEN.1.1" or "MAT.3.13-17" or "ISA.53.3-7"
  const m = String(refSpec || '').trim().match(/^([1-3]?[A-Z]{2,3})\.(\d+)\.(\d+)(?:-(\d+))?$/);
  if (!m) throw new Error(`Invalid ref syntax "${refSpec}" in ${contextLabel}`);
  const [, bookId, chStr, vStartStr, vEndStr] = m;
  const pack = textPacks.get(bookId);
  if (!pack) throw new Error(`Unknown bookId "${bookId}" in "${refSpec}" (${contextLabel})`);
  const chObj = pack.ch[chStr];
  if (!chObj) throw new Error(`Missing chapter ${bookId}.${chStr} in "${refSpec}" (${contextLabel})`);
  const vStart = Number(vStartStr);
  const vEnd = vEndStr ? Number(vEndStr) : vStart;
  if (!chObj[String(vStart)]) {
    throw new Error(`Missing verse ${bookId}.${chStr}.${vStart} in "${refSpec}" (${contextLabel})`);
  }
  if (!chObj[String(vEnd)]) {
    throw new Error(`Missing end verse ${bookId}.${chStr}.${vEnd} in "${refSpec}" (${contextLabel})`);
  }
  return { bookId, ch: Number(chStr), vStart, vEnd };
}

function getVerseSnippet(refSpec) {
  const { bookId, ch, vStart } = assertRefValid(refSpec, 'snippet');
  const pack = textPacks.get(bookId);
  return pack.ch[String(ch)][String(vStart)] || '';
}

// =========================================================================
// 1. SŁOWNIK BIBLIJNY CHRISTIAN CULTURE (66+ kluczowych haseł A-Ż)
// =========================================================================
const DICTIONARY = [
  { id: 'agape', term: 'Agape (Miłość Boża)', cat: 'teologia', orig: 'ἀγάπη', strong: 'G0026', def: 'Bezwarunkowa, ofiarna i wierna miłość Boga, której najpełniejszym objawieniem jest dar Jezusa Chrystusa na krzyżu. Nie zależy od zasług odbiorcy, lecz wynika z natury samego Boga („Bóg jest miłością”).', refs: ['1JN.4.8', 'JHN.3.16', 'ROM.5.8', '1CO.13.4-7'] },
  { id: 'amen', term: 'Amen', cat: 'liturgia', orig: 'אָמֵן / ἀμήν', strong: 'H0543 / G0281', def: 'Hebrajskie słowo pochodzące od rdzenia oznaczającego wierność, stałość i niezawodność („niech tak będzie”, „zaprawdę”). Jezus rozpoczynał nim uroczyste deklaracje prawdy („Zaprawdę, zaprawdę, mówię wam”), a Apokalipsa nazywa Chrystusa „Tym, który jest Amen”.', refs: ['DEU.27.15', 'JHN.1.51', '2CO.1.20', 'REV.3.14'] },
  { id: 'aniol', term: 'Anioł (Posłaniec Boży)', cat: 'teologia', orig: 'מַלְאָךְ / ἄγγελος', strong: 'H4397 / G0032', def: 'Dosłownie „posłaniec”. W Piśmie Świętym duchowe istoty stworzone przez Boga, służące przed Jego tronem, ogłaszające Boże wyroki i niosące pomoc dziedzicom zbawienia. Aniołowie nie przyjmują czci należnej wyłącznie Bogu.', refs: ['PSA.91.11', 'HEB.1.14', 'LUK.1.26-28', 'REV.22.8-9'] },
  { id: 'apokalipsa', term: 'Apokalipsa (Objawienie)', cat: 'proroctwo', orig: 'ἀποκάλυψις', strong: 'G0602', def: 'Dosłownie „odsłonięcie zasłony”, „objawienie”. Gatunek prorocko-wizyjny ukazujący dzieje świata z perspektywy tronu Bożego i ostateczne zwycięstwo Baranka nad złem — nie „katastrofę”, lecz nadzieję dla wiernych.', refs: ['REV.1.1-3', 'DAN.7.13-14', 'REV.21.1-5'] },
  { id: 'apostol', term: 'Apostoł', cat: 'historia', orig: 'ἀπόστολος', strong: 'G0652', def: 'Dosłownie „posłany z pełnomocnictwem”. W Nowym Testamencie przede wszystkim Dwunastu wybranych przez Jezusa oraz Paweł, naoczni świadkowie Zmartwychwstałego, na których nauczaniu (w Chrystusie jako kamieniu węgielnym) zbudowany jest Kościół.', refs: ['MAT.10.1-4', 'ACT.1.21-22', 'EPH.2.20', 'GAL.1.1'] },
  { id: 'arka-przymierza', term: 'Arka Przymierza', cat: 'liturgia', orig: 'אֲרוֹן הַבְּרִית', strong: 'H0727', def: 'Pozłacana skrzynia z drewna akacjowego umieszczona w Miejscu Najświętszym przybytku i Świątyni, z przebłagalnią (kaporet) osłoniętą skrzydłami cherubów. Zawierała tablice Dekalogu jako widzialny znak obecności i tronu Boga pośród Izraela.', refs: ['EXO.25.10-22', 'HEB.9.4-5', 'REV.11.19'] },
  { id: 'baranek-paschalny', term: 'Baranek Boga / Baranek Paschalny', cat: 'teologia', orig: 'שֶׂה / ἀμνός', strong: 'H7716 / G0286', def: 'W Starym Testamencie baranek bez skazy, którego krew ochroniła Izraela w noc wyjścia z Egiptu. W Nowym Testamencie centralny tytuł Jezusa Chrystusa („Oto Baranek Boga, Ten, który usuwa grzech świata!”) oraz zwycięskiego Zbawiciela w Apokalipsie.', refs: ['EXO.12.3-13', 'ISA.53.7', 'JHN.1.29', '1CO.5.7', 'REV.5.6-12'] },
  { id: 'blogoslawienstwo', term: 'Błogosławieństwo', cat: 'teologia', orig: 'בְּרָכָה / εὐλογία', strong: 'H1293 / G2129', def: 'Boże udzielenie życia, ochrony, łaski i duchowej pełni (nie magiczna formuła, lecz relacja z Bogiem przymierza). W Kazaniu na Górze (makarioi) opisuje stan głębokiego szczęścia ludzi należących do Królestwa Niebios.', refs: ['NUM.6.24-26', 'GEN.12.2-3', 'MAT.5.3-12', 'EPH.1.3'] },
  { id: 'chrzest', term: 'Chrzest (Zanurzenie)', cat: 'liturgia', orig: 'βάπτισμα / βαπτίζω', strong: 'G0908 / G0907', def: 'Dosłownie „zanurzenie”. Publiczny znak opamiętania, wiary i zjednoczenia z Jezusem Chrystusem w Jego śmierci dla grzechu i zmartwychwstaniu do nowego życia.', refs: ['MAT.28.19', 'ROM.6.3-5', 'ACT.2.38', 'GAL.3.27'] },
  { id: 'chwala', term: 'Chwała Boża (Kabod / Doksa)', cat: 'teologia', orig: 'כָּבוֹד / δόξα', strong: 'H3519 / G1391', def: 'Hebrajskie „kabod” oznacza dosłownie „ciężar”, majestat, wagę i promienną obecność Boga (obłok chwały w przybytku). W Nowym Testamencie chwała Ojca jaśnieje najpełniej w osobie i łasce Jezusa Chrystusa.', refs: ['EXO.33.18-19', 'ISA.6.3', 'JHN.1.14', '2CO.4.6'] },
  { id: 'dekalog', term: 'Dekalog (Dziesięć Słów)', cat: 'teologia', orig: 'עֲשֶׂרֶת הַדְּבָרִים', strong: 'H1697', def: 'Dziesięć przykazań nadanych przez Boga na górze Synaj i zapisanych na dwóch kamiennych tablicach. Zaczyna się od ewangelii wyzwolenia („Ja jestem Pan, twój Bóg, który wyprowadziłem cię z Egiptu”) i wyraża miłość do Boga (1–4) oraz bliźniego (5–10).', refs: ['EXO.20.1-17', 'DEU.5.6-21', 'MAT.22.37-40', 'ROM.13.8-10'] },
  { id: 'duch-swiety', term: 'Duch Święty (Ruach / Pneuma)', cat: 'teologia', orig: 'רוּחַ / πνεῦμα ἅγιον', strong: 'H7307 / G4151', def: 'Trzecia Osoba Boża: obecny przy stworzeniu, natchnął proroków, zamieszkuje w wierzących jako Pocieszyciel (Paraklet), przekonuje o grzechu, prowadzi do całej prawdy i rodzi w człowieku owoc Ducha.', refs: ['GEN.1.2', 'JHN.14.16-17', 'JHN.16.13', 'ACT.1.8', 'GAL.5.22-23'] },
  { id: 'dzien-panski', term: 'Dzień Pański', cat: 'proroctwo', orig: 'יוֹם יְהוָה / ἡμέρα κυρίου', strong: 'H3117 / G2250', def: 'Prorocki termin oznaczający zdecydowaną interwencję Boga w dziejach — sąd nad złem i ocalenie sprawiedliwych. W Nowym Testamencie kulminuje w chwalebnym powrocie Jezusa Chrystusa.', refs: ['JOL.3.4', 'AMO.5.18', '1TH.5.2', '2PE.3.10'] },
  { id: 'ekklesia', term: 'Kościół / Zgromadzenie (Ekklesia)', cat: 'teologia', orig: 'קָהָל / ἐκκλησία', strong: 'H6951 / G1577', def: 'Dosłownie „wywołani”, „zgromadzenie ludu”. Nie budynek z kamienia, lecz żywa wspólnota ludzi zjednoczonych wiarą w Jezusa Chrystusa — Jego Ciało, którego On sam jest Głową.', refs: ['MAT.16.18', 'ACT.2.42-47', '1CO.12.27', 'EPH.1.22-23'] },
  { id: 'ewangelia', term: 'Ewangelia (Dobra Nowina)', cat: 'teologia', orig: 'εὐαγγέλιον', strong: 'G2098', def: 'Radosne ogłoszenie królewskiego zwycięstwa. W Biblii przesłanie o tym, że Bóg w Jezusie Chrystusie umarł za nasze grzechy, zmartwychwstał i daje darmowe zbawienie każdemu, kto wierzy.', refs: ['MRK.1.14-15', 'ROM.1.16', '1CO.15.1-4', 'ISA.52.7'] },
  { id: 'faryzeusze', term: 'Faryzeusze', cat: 'historia', orig: 'Φαρισαῖος', strong: 'G5330', def: 'Wpływowe stronnictwo żydowskie w I wieku („oddzieleni”), gorliwie strzegące Prawa i tradycji ustnej starszych; wierzyli w zmartwychwstanie i aniołów. Jezus piętnował ich legalizm i obłudę, choć niektórzy (jak Nikodem czy Paweł) stali się Jego uczniami.', refs: ['MAT.23.23-28', 'JHN.3.1-2', 'ACT.23.6-8', 'PHP.3.5'] },
  { id: 'golgota', term: 'Golgota (Miejsce Czaszki)', cat: 'historia', orig: 'Γολγοθᾶ', strong: 'G1115', def: 'Aramejska nazwa wzgórza poza murami Jerozolimy (łac. Kalwaria), na którym rzymscy żołnierze ukrzyżowali Jezusa Chrystusa.', refs: ['MAT.27.33', 'MRK.15.22', 'JHN.19.17', 'HEB.13.12'] },
  { id: 'grzech', term: 'Grzech (Chybienie celu)', cat: 'teologia', orig: 'חַטָּאת / ἁμαρτία', strong: 'H2403 / G0266', def: 'Zarówno hebrajskie „chata”, jak i greckie „hamartia” oznaczają pierwotnie „chybienie celu”, zejście z drogi wyznaczonej przez Boga. Grzech jest naruszeniem Bożego Prawa i zerwaniem relacji z Bogiem, prowadzącym do śmierci — uzdrowionym przez ofiarę Chrystusa.', refs: ['GEN.4.7', 'ISA.59.2', 'ROM.3.23', 'ROM.6.23', '1JN.3.4'] },
  { id: 'hesed', term: 'Chesed (Łaska / Wierna Miłość)', cat: 'teologia', orig: 'חֶסֶד', strong: 'H2617', def: 'Jedno z najbogatszych słów Starego Testamentu: niezłomna wierność przymierzu, serdeczne miłosierdzie, czuła dobroć i lojalna miłość Boga trwająca na wieki.', refs: ['EXO.34.6-7', 'PSA.136.1', 'LAM.3.22-23', 'MIC.6.8'] },
  { id: 'hosanna', term: 'Hosanna', cat: 'liturgia', orig: 'הוֹשִׁיעָה נָּא / ὡσαννά', strong: 'H3467 / G5614', def: 'Hebrajskie wołanie z Psalmu 118:25 znaczące „Zbaw proszę!” / „Ratuj teraz!”, które stało się radosnym okrzykiem powitania Mesjasza podczas wjazdu Jezusa do Jerozolimy.', refs: ['PSA.118.25-26', 'MAT.21.9', 'JHN.12.13'] },
  { id: 'jahwe', term: 'JHWH (Jahwe / PAN)', cat: 'teologia', orig: 'יְהוָה', strong: 'H3068', def: 'Święty Tetragram — osobiste, przymierzowe Imię jedynego Boga Izraela objawione Mojżeszowi przy płonącym krzewie („JESTEM, KTÓRY JESTEM”). Wyraża samoistność, wieczność i żywą obecność Boga przy Jego ludzie.', refs: ['EXO.3.14-15', 'EXO.34.5-6', 'DEU.6.4', 'PSA.23.1'] },
  { id: 'kaplan', term: 'Kapłan i Arcykapłan', cat: 'liturgia', orig: 'כֹּהֵן / ἀρχιερεύς', strong: 'H3548 / G0749', def: 'Pośrednik ustanowiony do służby w świątyni i składania ofiar za lud (w ST z rodu Aarona). List do Hebrajczyków ukazuje Jezusa jako jedynego, wiecznego Arcykapłana według porządku Melchizedeka, a wszystkich wierzących jako „królewskie kapłaństwo”.', refs: ['EXO.28.1', 'HEB.4.14-16', 'HEB.7.24-27', '1PE.2.9'] },
  { id: 'krolestwo-boze', term: 'Królestwo Boże (Niebios)', cat: 'teologia', orig: 'מַלְכוּת / βασιλεία τοῦ θεοῦ', strong: 'H4438 / G0932', def: 'Centralny temat nauczania Jezusa: królewskie panowanie Boga w sercach ludzi („już teraz” w mocy Ewangelii) oraz Jego przyszłe, widzialne panowanie na nowej ziemi („jeszcze nie”).', refs: ['DAN.2.44', 'MAT.6.33', 'LUK.17.20-21', 'ROM.14.17', 'REV.11.15'] },
  { id: 'krzyz', term: 'Krzyż Chrystusa', cat: 'teologia', orig: 'σταυρός', strong: 'G4716', def: 'Rzymskie narzędzie haniebnej egzekucji, które przez dobrowolną ofiarę Jezusa stało się miejscem pojednania świata z Bogiem, rozbrojenia mocy zła oraz wzorem uczniostwa („niech weźmie swój krzyż”).', refs: ['MAT.16.24', '1CO.1.18', 'GAL.6.14', 'COL.2.14-15'] },
  { id: 'laska', term: 'Łaska (Charis)', cat: 'teologia', orig: 'חֵן / χάρις', strong: 'H2580 / G5485', def: 'Niezasłużona przychylność, życzliwość i zbawcza moc Boga darowana grzesznikowi wyłącznie za darmo przez Jezusa Chrystusa. Łaska nie jest przyzwoleniem na grzech, lecz wychowuje do nowego życia.', refs: ['JHN.1.14-17', 'EPH.2.8-9', 'ROM.5.20-21', 'TIT.2.11-12'] },
  { id: 'lewici', term: 'Lewici', cat: 'historia', orig: 'לֵוִי', strong: 'H3881', def: 'Potomkowie Lewiego, trzeciego syna Jakuba, oddzieleni do służby w przybytku i Świątyni, śpiewu liturgicznego i nauczania Prawa. Nie otrzymali terytorialnego dziedzictwa, bo „sam Pan był ich dziedzictwem”.', refs: ['NUM.3.5-9', 'DEU.10.8-9', 'NEH.8.7-8'] },
  { id: 'logos', term: 'Logos (Odwieczne Słowo)', cat: 'teologia', orig: 'λόγος', strong: 'G3056', def: 'W prologu Ewangelii Jana (J 1:1,14) tytuł odwiecznego Syna Bożego — stwórczej Mądrości i pełnego samoobjawienia Boga, który stał się ciałem i zamieszkał pośród ludzi.', refs: ['JHN.1.1', 'JHN.1.14', '1JN.1.1', 'REV.19.13'] },
  { id: 'manna', term: 'Manna (Chleb z nieba)', cat: 'historia', orig: 'מָן / μάννα', strong: 'H4478 / G3131', def: 'Cudowny pokarm zsyłany przez Boga Izraelitom każdego ranka przez 40 lat wędrówki po pustyni (z podwójną porcją w piątek przed szabatem). W Ewangelii Jana zapowiedź samego Jezusa — „Chleba Życia”.', refs: ['EXO.16.14-31', 'DEU.8.3', 'JHN.6.31-35'] },
  { id: 'mesjasz', term: 'Mesjasz / Chrystus (Namaszczony)', cat: 'teologia', orig: 'מָשִׁיחַ / Χριστός', strong: 'H4899 / G5547', def: 'Dosłownie „Namaszczony” (hebr. Masziach, gr. Christos). Obiecany w Starym Testamencie Król z rodu Dawida, Prorok i Kapłan, namaszczony Duchem Świętym do wyzwolenia ludzkości — wypełniony w Jezusie z Nazaretu.', refs: ['PSA.2.2', 'DAN.9.25', 'JHN.1.41', 'MAT.16.16'] },
  { id: 'metanoia', term: 'Opamiętanie / Nawrócenie (Metanoia)', cat: 'teologia', orig: 'שׁוּב / μετάνοια', strong: 'H7725 / G3341', def: 'Hebrajskie „szuw” oznacza zawrócenie z błędnej drogi ku Bogu; greckie „metanoia” to głęboka przemiana myślenia, serca i kierunku życia, będąca odpowiedzią na Bożą dobroć i głoszenie Ewangelii.', refs: ['ISA.55.7', 'MRK.1.15', 'ACT.3.19', 'ROM.2.4'] },
  { id: 'milosierdzie', term: 'Miłosierdzie (Rachamim / Eleos)', cat: 'teologia', orig: 'רַחֲמִים / ἔλεος', strong: 'H7356 / G1656', def: 'Hebrajskie słowo jest pokrewne „łonu matki” — wyraża głębokie, wzruszające współczucie Boga pochylającego się nad ludzką słabością i niedolą. Bóg wzywa swój lud do okazywania tego samego miłosierdzia bliźnim.', refs: ['PSA.103.8-13', 'MAT.5.7', 'LUK.10.36-37', 'JAS.2.13'] },
  { id: 'modlitwa', term: 'Modlitwa', cat: 'liturgia', orig: 'תְּפִלָּה / προσευχή', strong: 'H8605 / G4335', def: 'Szczera, osobista rozmowa człowieka z Bogiem Ojcem w imieniu Jezusa: uwielbienie, dziękczynienie, wyznanie grzechów, prośba i wstawiennictwo za innymi.', refs: ['MAT.6.9-13', 'PHP.4.6-7', '1TH.5.17', 'JAS.5.16'] },
  { id: 'namiot-spotkania', term: 'Przybytek (Namiot Spotkania)', cat: 'liturgia', orig: 'מִשְׁכָּן / σκηνή', strong: 'H4908 / G4633', def: 'Przenośna świątynia zbudowana pod Synajem według wzoru ukazanego Mojżeszowi: Dziedziniec (ołtarz i kadź), Miejsce Święte (świecznik, stół chlebów, ołtarz kadzidlany) i Miejsce Najświętsze (Arka). Zapowiedź Wcielenia („zamieszkał/rozbił namiot pośród nas” — J 1:14).', refs: ['EXO.25.8-9', 'EXO.40.34-38', 'JHN.1.14', 'HEB.8.1-5'] },
  { id: 'nowe-przymierze', term: 'Nowe Przymierze', cat: 'teologia', orig: 'בְּרִית חֲדָשָׁה / καινὴ διαθήκη', strong: 'H1285 / G1242', def: 'Zapowiedziane przez proroka Jeremiasza (Jr 31:31–34) i przypieczętowane krwią Jezusa Chrystusa: pełne odpuszczenie grzechów, bezpośrednie poznanie Boga oraz wpisanie Bożego Prawa przez Ducha Świętego w serce człowieka.', refs: ['JER.31.31-34', 'LUK.22.20', 'HEB.8.8-12', '2CO.3.6'] },
  { id: 'odkupienie', term: 'Odkupienie (Wykupienie)', cat: 'teologia', orig: 'גָּאַל / ἀπολύτρωσις', strong: 'H1350 / G0629', def: 'Wykupienie niewolnika lub utraconego dziedzictwa przez krewnego-odkupiciela (goel). W Nowym Testamencie oznacza wyzwolenie człowieka z niewoli grzechu i śmierci za cenę krwi Chrystusa.', refs: ['JOB.19.25', 'ISA.43.1', 'EPH.1.7', '1PE.1.18-19'] },
  { id: 'ofiara', term: 'Ofiara', cat: 'liturgia', orig: 'זֶבַח / θυσία', strong: 'H2077 / G2378', def: 'System ofiar starotestamentowych (całopalna, pokarmowa, pojednania, za grzech, za winę) uczył powagi grzechu i potrzeby zastępczego przebłagania. Wszystkie te cienie wypełniły się raz na zawsze w jednej doskonałej ofierze Chrystusa na krzyżu.', refs: ['LEV.17.11', 'PSA.51.16-17', 'HEB.10.10-14', 'ROM.12.1'] },
  { id: 'paraklet', term: 'Paraklet (Pocieszyciel / Orędownik)', cat: 'teologia', orig: 'παράκλητος', strong: 'G3875', def: 'Dosłownie „wezwany obok, aby pomóc” — obrońca, doradca, pocieszyciel. W Ewangelii Jana określa Ducha Świętego posłanego przez Ojca i Syna, a w 1 Jana 2:1 samego Jezusa wstawiającego się za nami u Ojca.', refs: ['JHN.14.16', 'JHN.14.26', 'JHN.15.26', '1JN.2.1'] },
  { id: 'paruzja', term: 'Powrót Chrystusa (Paruzja)', cat: 'proroctwo', orig: 'παρουσία', strong: 'G3952', def: 'Dosłownie „przyjście”, „uroczysta obecność króla”. Błogosławiona nadzieja Kościoła: osobisty, widzialny i chwalebny powrót Jezusa Chrystusa, zmartwychwstanie wierzących i ustanowienie wiecznego Królestwa.', refs: ['JHN.14.1-3', 'ACT.1.11', '1TH.4.15-17', 'TIT.2.13', 'REV.22.20'] },
  { id: 'pascha', term: 'Pascha (Pesach)', cat: 'liturgia', orig: 'פֶּסַח / πάσχα', strong: 'H6453 / G3957', def: 'Najważniejsze święto wyjścia z niewoli egipskiej (14 dnia miesiąca Nisan), upamiętniające ocalenie pierworodnych przez krew baranka. Jezus umarł właśnie w czasie Paschy jako nasza prawdziwa Pascha.', refs: ['EXO.12.11-14', 'LUK.22.15', '1CO.5.7'] },
  { id: 'pasterz', term: 'Dobry Pasterz', cat: 'teologia', orig: 'רֹעֶה / ποιμήν', strong: 'H7462 / G4166', def: 'Biblijny obraz czułej, ofiarnej opieki Boga nad Jego ludem („Pan jest moim pasterzem” — Ps 23). Jezus ogłosił się Dobrym Pasterzem, który zna swoje owce po imieniu i oddaje za nie swoje życie.', refs: ['PSA.23.1-4', 'EZK.34.11-16', 'JHN.10.11-15', '1PE.5.4'] },
  { id: 'piecdziesiatnica', term: 'Pięćdziesiątnica (Szawuot)', cat: 'liturgia', orig: 'שָׁבוּעוֹת / πεντηκοστή', strong: 'G4005', def: 'Święto Tygodni i żniw obchodzone 50 dni po Paschy (w tradycji związane też z nadaniem Prawa pod Synajem). W Dziejach Apostolskich 2 dzień wylania Ducha Świętego i narodzin misyjnego Kościoła.', refs: ['LEV.23.15-16', 'ACT.2.1-4', 'ACT.2.38-41'] },
  { id: 'pokoj-szalom', term: 'Szalom (Pokój Boży)', cat: 'teologia', orig: 'שָׁלוֹם / εἰρήνη', strong: 'H7965 / G1515', def: 'Nie tylko brak wojny, lecz pełnia, całość, pojednanie z Bogiem, wewnętrzna harmonia i rozkwit życia w Bożej obecności. Jezus jest Księciem Pokoju i dawcą pokoju przewyższającego wszelki rozum.', refs: ['NUM.6.26', 'ISA.9.5', 'JHN.14.27', 'ROM.5.1', 'PHP.4.7'] },
  { id: 'prawda', term: 'Prawda (Emet / Aletheia)', cat: 'teologia', orig: 'אֱמֶת / ἀλήθεια', strong: 'H0571 / G0225', def: 'W Biblii nie tylko abstrakcyjna zgodność zdań z faktami, ale przede wszystkim niezawodna wierność Boga i rzeczywistość odsłonięta w Słowie Bożym oraz w Osobie Jezusa („Ja jestem drogą, prawdą i życiem”).', refs: ['PSA.119.160', 'JHN.8.32', 'JHN.14.6', 'JHN.17.17'] },
  { id: 'prorok', term: 'Prorok (Nabi)', cat: 'proroctwo', orig: 'נָבִיא / προφήτης', strong: 'H5030 / G4396', def: 'Rzecznik powołany przez Boga do głoszenia Jego słowa w konkretnym momencie historii — nie tylko zapowiadania przyszłości, lecz przede wszystkim wzywania do wierności przymierzu, sprawiedliwości i opamiętania.', refs: ['DEU.18.18', 'AMO.3.7', 'HEB.1.1-2', '2PE.1.20-21'] },
  { id: 'przymierze', term: 'Przymierze (Berit / Diatheke)', cat: 'teologia', orig: 'בְּרִית / διαθήκη', strong: 'H1285 / G1242', def: 'Uroczysty, wiążący związek zainicjowany przez Boga z człowiekiem, oparty na łasce, obietnicy i wzajemnej wierności — strukturalna oś łącząca całą Biblię od Księgi Rodzaju po Apokalipsę.', refs: ['GEN.9.12-13', 'GEN.17.7', 'EXO.19.5-6', 'HEB.13.20'] },
  { id: 'rabin', term: 'Rabbi (Nauczyciel)', cat: 'historia', orig: 'ῥαββί', strong: 'G4461', def: 'Zaszczytny zwrot hebrajsko-aramejski oznaczający „mój mistrzu / mój nauczycielu”, używany wobec uczonych w Piśmie i często kierowany do Jezusa przez Jego uczniów.', refs: ['JHN.1.38', 'JHN.3.2', 'MAT.23.8'] },
  { id: 'saduceusze', term: 'Saduceusze', cat: 'historia', orig: 'Σαδδουκαῖος', strong: 'G4523', def: 'Arystokratyczne stronnictwo kapłańskie sprawujące kontrolę nad Świątynią w I wieku; uznawali za wiążący wyłącznie Pięcioksiąg i odrzucali wiarę w zmartwychwstanie oraz aniołów.', refs: ['MAT.22.23-32', 'ACT.23.8'] },
  { id: 'sanhedryn', term: 'Sanhedryn (Wysoka Rada)', cat: 'historia', orig: 'συνέδριον', strong: 'G4892', def: 'Najwyższa żydowska rada religijno-sądownicza w Jerozolimie (71 członków pod przewodnictwem arcykapłana), złożona z kapłanów, starszych i uczonych w Piśmie.', refs: ['MAT.26.59', 'ACT.4.15', 'ACT.5.27-29'] },
  { id: 'sela', term: 'Sela', cat: 'liturgia', orig: 'סֶלָה', strong: 'H5542', def: 'Starożytna wskazówka muzyczno-liturgiczna występująca 71 razy w Księdze Psalmów i 3 razy u Habakuka — najprawdopodobniej oznaczająca pauzę instrumentalną, podniesienie głosu lub chwilę cichej zadumy nad wypowiedzianą prawdą.', refs: ['PSA.3.2', 'PSA.46.7', 'HAB.3.3'] },
  { id: 'sprawiedliwosc', term: 'Sprawiedliwość i Usprawiedliwienie', cat: 'teologia', orig: 'צְדָקָה / δικαιοσύνη', strong: 'H6666 / G1343', def: 'Zgodność z charakterem Boga i wierność relacji przymierza. Usprawiedliwienie z wiary to sądowy akt Bożej łaski, w którym Bóg uznaje wierzącego za sprawiedliwego ze względu na doskonałe dzieło Chrystusa.', refs: ['GEN.15.6', 'ROM.3.21-26', 'ROM.5.1', '2CO.5.21'] },
  { id: 'syn-czlowieczy', term: 'Syn Człowieczy', cat: 'proroctwo', orig: 'בַּר אֱנָשׁ / υἱὸς τοῦ ἀνθρώπου', strong: 'G5207', def: 'Ulubiony autotytuł Jezusa (ponad 80 razy w Ewangeliach), łączący pełne człowieczeństwo i służbę cierpienia z boskim majestatem wizji Daniela 7:13–14 o Kimś przychodzącym na obłokach nieba.', refs: ['DAN.7.13-14', 'MRK.10.45', 'MAT.24.30', 'JHN.1.51'] },
  { id: 'synagoga', term: 'Synagoga', cat: 'historia', orig: 'συναγωγή', strong: 'G4864', def: 'Dom zgromadzenia, modlitwy i studium Pisma Świętego w lokalnych wspólnotach żydowskich (powstały szerzej po niewoli babilońskiej). Miejsce regularnego nauczania Jezusa w szabat oraz pierwszych kazań misyjnych Pawła.', refs: ['LUK.4.16-21', 'ACT.13.14-15', 'ACT.17.1-2'] },
  { id: 'szabat', term: 'Szabat (Odpoczynek Boży)', cat: 'liturgia', orig: 'שַׁבָּת / σάββατον', strong: 'H7676 / G4521', def: 'Siódmy dzień tygodnia pobłogosławiony i uświęcony przez Boga przy stworzeniu (Rdz 2:2–3), wpisany w czwarte przykazanie Dekalogu jako znak stworzenia, wyzwolenia i odpoczynku w Bogu. Jezus nazwał się „Panem szabatu” i przywrócił mu ducha miłosierdzia.', refs: ['GEN.2.2-3', 'EXO.20.8-11', 'ISA.58.13-14', 'MRK.2.27-28', 'HEB.4.9-10'] },
  { id: 'swiatynia', term: 'Świątynia Jerozolimska i Świątynia Ducha', cat: 'liturgia', orig: 'הֵיכָל / ναός', strong: 'H1964 / G3485', def: 'Dom Boży w Jerozolimie (Świątynia Salomona, a po niewoli Druga Świątynia). W Nowym Testamencie prawdziwą Świątynią staje się sam Jezus Chrystus, a przez Ducha Świętego — ciało wierzącego oraz wspólnota Kościoła.', refs: ['1KI.8.27-30', 'JHN.2.19-21', '1CO.3.16', '1CO.6.19', 'REV.21.22'] },
  { id: 'swietosc', term: 'Świętość i Uświęcenie', cat: 'teologia', orig: 'קֹדֶשׁ / ἁγιασμός', strong: 'H6944 / G0038', def: 'Pierwotnie „oddzielenie dla Boga”, pełna czystość moralna i przynależność do Stwórcy. Uświęcenie to trwające całe życie dzieło Ducha Świętego kształtujące w wierzącym charakter Chrystusa.', refs: ['LEV.19.2', 'ISA.6.3', '1TH.4.3', 'HEB.12.14', '1PE.1.15-16'] },
  { id: 'tora', term: 'Tora (Prawo / Pouczenie)', cat: 'teologia', orig: 'תּוֹרָה / νόμος', strong: 'H8451 / G3551', def: 'Hebrajskie „Tora” znaczy przede wszystkim „pouczenie, wskazówka ojca, nauczanie” (a także Pięcioksiąg Mojżeszowy). Prawo objawia świętą wolę Boga i wskazuje naszą potrzebę Zbawiciela — Jezus nie przyszedł go znieść, lecz wypełnić.', refs: ['PSA.1.2', 'PSA.19.7', 'MAT.5.17-18', 'ROM.7.12', 'GAL.3.24'] },
  { id: 'wiara', term: 'Wiara (Emuna / Pistis)', cat: 'teologia', orig: 'אֱמוּנָה / πίστις', strong: 'H0530 / G4102', def: 'Nie ślepe przypuszczenie, lecz ufne oparcie całego życia na wiarygodnym Bogu i Jego obietnicach. Hebrajska „emuna” oznacza również wierność i stałość; żywa wiara działa przez miłość.', refs: ['HAB.2.4', 'HEB.11.1', 'HEB.11.6', 'GAL.5.6', 'JAS.2.17'] },
  { id: 'zbawienie', term: 'Zbawienie (Ratunek / Ocalenie)', cat: 'teologia', orig: 'יְשׁוּעָה / σωτηρία', strong: 'H3444 / G4991', def: 'Kompleksowe dzieło Bożego ratunku od winy grzechu (usprawiedliwienie), mocy grzechu (uświęcenie) i ostatecznie obecności grzechu oraz śmierci (uwielbienie). Imię Jezus (Jeszua) znaczy „Jahwe zbawia”.', refs: ['ISA.12.2', 'MAT.1.21', 'ACT.4.12', 'EPH.2.8-10', 'ROM.10.9-10'] },
  { id: 'zmartwychwstanie', term: 'Zmartwychwstanie', cat: 'teologia', orig: 'ἀνάστασις', strong: 'G0386', def: 'Historyczne powstanie z martwych Jezusa Chrystusa trzeciego dnia — fundament wiary chrześcijańskiej i rękojmia przyszłego cielesnego zmartwychwstania wszystkich należących do Niego.', refs: ['DAN.12.2', 'JHN.11.25-26', '1CO.15.17-22', '1TH.4.14-16'] },
  { id: 'zyciewieczne', term: 'Życie Wieczne (Zoe Aionios)', cat: 'teologia', orig: 'ζωὴ αἰώνιος', strong: 'G2222', def: 'Nie tylko nieskończony czas trwania, ale jakość życia płynąca z osobistej więzi z Bogiem: „A na tym polega życie wieczne, aby poznali Ciebie, jedynego prawdziwego Boga, i Tego, którego posłałeś — Jezusa Chrystusa”.', refs: ['JHN.3.16', 'JHN.17.3', '1JN.5.11-13', 'ROM.6.23'] },
];

// =========================================================================
// 2. KONKORDANCJA TEMATYCZNA I TOPIKI BIBLIJNE (24 wielkie tematy ST + NT)
// =========================================================================
const TOPICS = [
  { id: 'zbawienie-laska', title: 'Zbawienie i darmowa łaska Boga', cat: 'Ewangelia i zbawienie', strongs: ['G4991', 'G5485', 'H3444'], summary: 'Zbawienie jest darem Bożej łaski przyjętym przez wiarę w Jezusa Chrystusa, a nie zapłatą za ludzkie zasługi; owocuje nowym życiem i dobrymi czynami.', ot: ['ISA.53.4-6', 'ISA.55.1-3', 'PSA.103.8-12'], nt: ['JHN.3.16', 'ROM.3.23-25', 'EPH.2.8-10', 'ACT.4.12', 'TIT.3.4-7'] },
  { id: 'bog-charakter', title: 'Charakter Boga: Miłość, Świętość i Wierność', cat: 'Bóg i Trójca', strongs: ['H3068', 'H2617', 'G0026'], summary: 'Bóg Biblii jest jednocześnie nieskończenie świętym Stwórcą i pełnym współczucia, wiernym Ojcem, którego istotą jest miłość.', ot: ['EXO.34.6-7', 'PSA.145.8-9', 'ISA.6.3', 'MAL.3.6'], nt: ['JHN.1.18', '1JN.4.8-10', 'HEB.13.8', 'JAS.1.17'] },
  { id: 'chrystus-osoba', title: 'Osoba i dzieło Jezusa Chrystusa', cat: 'Bóg i Trójca', strongs: ['G2424', 'G5547', 'G3056'], summary: 'Odwieczne Słowo, prawdziwy Bóg i prawdziwy Człowiek, jedyny Pośrednik, Zbawiciel, Arcykapłan i Król królów.', ot: ['ISA.9.5-6', 'MIC.5.1', 'PSA.110.1'], nt: ['JHN.1.1-4', 'JHN.1.14', 'PHP.2.5-11', 'COL.1.15-20', 'HEB.1.1-3'] },
  { id: 'duch-swiety-moc', title: 'Duch Święty, dary i owoc Ducha', cat: 'Bóg i Trójca', strongs: ['H7307', 'G4151', 'G3875'], summary: 'Duch Święty odradza serce, prowadzi do prawdy, uzdalnia do świadectwa i kształtuje w wierzącym miłość, radość, pokój oraz panowanie nad sobą.', ot: ['JOL.3.1-2', 'EZK.36.26-27', 'ZEC.4.6'], nt: ['JHN.14.16-17', 'ACT.1.8', 'ROM.8.9-16', 'GAL.5.22-25'] },
  { id: 'wiara-ufnosc', title: 'Wiara i ufność w chwilach próby', cat: 'Życie z Bogiem', strongs: ['H0530', 'G4102'], summary: 'Wiara polega na zaufaniu Bożym obietnicom nawet wtedy, gdy okoliczności wydają się przeczyć widzialnym faktom.', ot: ['GEN.15.6', 'PRO.3.5-6', 'ISA.41.10', 'HAB.2.4'], nt: ['HEB.11.1-6', 'MRK.9.23-24', 'ROM.10.17', '2CO.5.7'] },
  { id: 'modlitwa-relacja', title: 'Modlitwa, wytrwałość i słuchanie Boga', cat: 'Życie z Bogiem', strongs: ['H8605', 'G4335'], summary: 'Pismo zaprasza do nieustannej, szczerej modlitwy w imieniu Jezusa — z ufnością, że Ojciec słyszy i odpowiada według swojej mądrości.', ot: ['PSA.34.15', 'JER.29.12-13', 'DAN.6.11'], nt: ['MAT.6.6-13', 'MAT.7.7-11', 'PHP.4.6-7', '1JN.5.14-15'] },
  { id: 'milosc-blizni', title: 'Miłość do Boga i bliźniego', cat: 'Relacje i etyka', strongs: ['G0026', 'H0157'], summary: 'Całe Prawo i Prorocy sprowadzają się do miłości Boga z całego serca i miłości bliźniego jak samego siebie — aż po miłość nieprzyjaciół.', ot: ['DEU.6.4-5', 'LEV.19.18', 'PRO.10.12'], nt: ['MAT.22.37-40', 'JHN.13.34-35', '1CO.13.1-8', '1JN.3.16-18'] },
  { id: 'przebaczenie', title: 'Przebaczenie, skrucha i pojednanie', cat: 'Relacje i etyka', strongs: ['G0863', 'H5545'], summary: 'Bóg hojnie przebacza skruszonemu sercu i wzywa swoich uczniów, aby tą samą miarą przebaczali innym.', ot: ['PSA.32.1-5', 'PSA.51.1-10', 'ISA.1.18'], nt: ['MAT.6.12-15', 'MAT.18.21-22', 'EPH.4.32', '1JN.1.9'] },
  { id: 'malzenstwo-rodzina', title: 'Małżeństwo, rodzina i wychowanie', cat: 'Relacje i etyka', strongs: ['H0802', 'G1062'], summary: 'Małżeństwo ustanowione przy stworzeniu jest przymierzem wierności, wzajemnego szacunku i ofiarnej miłości odbijającej miłość Chrystusa do Kościoła.', ot: ['GEN.2.24', 'PRO.22.6', 'DEU.6.6-7', 'MAL.2.14-16'], nt: ['MAT.19.4-6', 'EPH.5.21-33', 'EPH.6.1-4', 'COL.3.18-21'] },
  { id: 'cierpienie-nadzieja', title: 'Cierpienie, pocieszenie i nadzieja', cat: 'Próby i pocieszenie', strongs: ['G1680', 'G3874'], summary: 'Biblia nie banalizuje bólu — ukazuje Boga bliskiego złamanym sercom, który potrafi wyprowadzić dobro z próby i otrze kiedyś każdą łzę.', ot: ['PSA.23.4', 'PSA.34.18-19', 'ISA.43.2', 'LAM.3.22-26'], nt: ['ROM.8.18', 'ROM.8.28', '2CO.1.3-5', '2CO.4.16-18', 'REV.21.4'] },
  { id: 'pokoj-lek', title: 'Pokój Boży i wolność od lęku', cat: 'Próby i pocieszenie', strongs: ['H7965', 'G1515'], summary: 'Jednym z najczęstszych wezwań w Piśmie jest „Nie bój się, bo Ja jestem z tobą”. Prawdziwy pokój płynie z obecności Chrystusa.', ot: ['JOS.1.9', 'PSA.27.1', 'PSA.46.1-2', 'ISA.26.3'], nt: ['JHN.14.27', 'JHN.16.33', 'PHP.4.6-7', '2TI.1.7'] },
  { id: 'szabat-odpoczynek', title: 'Szabat i Boży odpoczynek', cat: 'Przymierze i Prawo', strongs: ['H7676', 'G4521'], summary: 'Dar czasu od Stwórcy: zatrzymanie biegu pracy, radość z Bożych dzieł, uwielbienie i przedsmak wiecznego odpoczynku w Chrystusie.', ot: ['GEN.2.2-3', 'EXO.20.8-11', 'DEU.5.12-15', 'ISA.58.13-14'], nt: ['MRK.2.27-28', 'LUK.4.16', 'MAT.11.28-30', 'HEB.4.9-10'] },
  { id: 'prawo-ewangelia', title: 'Prawo Boże i Ewangelia łaski', cat: 'Przymierze i Prawo', strongs: ['H8451', 'G3551', 'G2098'], summary: 'Prawo jest święte i dobre jako lustro charakteru Boga, lecz nie zbawia o własnych siłach — prowadzi do Chrystusa, który wypisuje je w sercu wierzącego.', ot: ['PSA.19.7-10', 'PSA.119.97', 'JER.31.33'], nt: ['MAT.5.17-19', 'ROM.3.31', 'ROM.8.1-4', 'GAL.3.24'] },
  { id: 'przymierze-boze', title: 'Przymierze i wierność Boga w historii', cat: 'Przymierze i Prawo', strongs: ['H1285', 'G1242'], summary: 'Od obietnicy w Edenie, przez Noego, Abrahama, Synaj i Dawida aż po Nowe Przymierze w Chrystusie — Bóg pozostaje wierny swojemu słowu.', ot: ['GEN.9.12-15', 'GEN.12.1-3', 'EXO.19.5-6', '2SA.7.12-16'], nt: ['LUK.22.20', 'GAL.3.29', 'HEB.8.6-10', 'HEB.13.20'] },
  { id: 'powrot-chrystusa', title: 'Powrót Chrystusa i Nowa Ziemia', cat: 'Proroctwo i wieczność', strongs: ['G3952', 'G0386'], summary: 'Historia zmierza nie ku nicości, lecz ku chwalebnemu powrotowi Jezusa, zmartwychwstaniu i odnowieniu całego stworzenia bez grzechu i śmierci.', ot: ['ISA.65.17', 'DAN.7.13-14', 'DAN.12.2-3'], nt: ['JHN.14.1-3', 'ACT.1.11', '1TH.4.16-18', '2PE.3.13', 'REV.21.1-5'] },
  { id: 'smierc-zmartwychwstanie', title: 'Śmierć jako sen i nadzieja zmartwychwstania', cat: 'Proroctwo i wieczność', strongs: ['G0386', 'G2837'], summary: 'Pismo Święte ukazuje śmierć jako stan nieświadomego snu, a jedyną i pewną nadzieję życia wiecznego w zmartwychwstaniu z mocy Chrystusa.', ot: ['PSA.146.4', 'ECC.9.5', 'JOB.19.25-27', 'DAN.12.2'], nt: ['JHN.11.11-14', 'JHN.11.25-26', '1CO.15.20-26', '1CO.15.51-55'] },
  { id: 'slowo-boze', title: 'Pismo Święte — natchnienie i moc Słowa', cat: 'Życie z Bogiem', strongs: ['G3056', 'H1697'], summary: 'Słowo Boże jest żywe, skuteczne i natchnione przez Boga — służy jako lampa dla stóp, pokarm duchowy i ostateczne kryterium prawdy.', ot: ['PSA.119.105', 'ISA.40.8', 'ISA.55.10-11'], nt: ['MAT.4.4', '2TI.3.16-17', 'HEB.4.12', '2PE.1.20-21'] },
  { id: 'madrosc-rozeznanie', title: 'Mądrość Boża i podejmowanie decyzji', cat: 'Życie z Bogiem', strongs: ['H2451', 'G4678'], summary: 'Początkiem mądrości jest bojaźń Pańska; Bóg obiecuje szczodrze obdarzać mądrością każdego, kto prosi Go z wiarą.', ot: ['PRO.1.7', 'PRO.2.6', 'PRO.9.10', '1KI.3.9'], nt: ['JAS.1.5', 'JAS.3.17', 'COL.2.3', '1CO.1.30'] },
  { id: 'pokusa-walka', title: 'Walka duchowa i zwycięstwo nad pokusą', cat: 'Próby i pocieszenie', strongs: ['G3986'], summary: 'Wierzący nie walczy o własnych siłach — Bóg nie dopuszcza pokusy ponad siły, daje drogę wyjścia i uzbraja w pełną zbroję Bożą.', ot: ['GEN.39.9', 'PSA.119.11', 'ZEC.3.2'], nt: ['MAT.4.1-11', '1CO.10.13', 'EPH.6.10-18', 'JAS.4.7', '1PE.5.8-9'] },
  { id: 'misja-swiadectwo', title: 'Misja, ewangelizacja i bycie światłością', cat: 'Kościół i misja', strongs: ['G2098', 'G3144'], summary: 'Każdy uczeń Jezusa jest posłany, by życiem i słowem nieść światu dobrą nowinę o Królestwie oraz czynić uczniami wszystkie narody.', ot: ['PSA.96.3', 'ISA.6.8', 'ISA.49.6'], nt: ['MAT.5.14-16', 'MAT.28.18-20', 'ACT.1.8', '2CO.5.18-20', 'REV.14.6-7'] },
  { id: 'kosciol-jednosc', title: 'Wspólnota Kościoła, jedność i służba', cat: 'Kościół i misja', strongs: ['G1577', 'G2842'], summary: 'Kościół jest rodziną Boga i jednym Ciałem o wielu darach — powołanym do wzajemnego budowania, noszenia ciężarów i pokornej służby.', ot: ['PSA.133.1', 'ECC.4.9-10'], nt: ['JHN.17.20-21', 'ACT.2.42-47', '1CO.12.12-27', 'GAL.6.2', 'HEB.10.24-25'] },
  { id: 'wdziecznosc-radosc', title: 'Wdzięczność, radość i uwielbienie', cat: 'Życie z Bogiem', strongs: ['G5479', 'H3034'], summary: 'Chrześcijańska radość nie zależy od zmiennych emocji, lecz od zakorzenienia w Panu i postawy wdzięczności w każdym położeniu.', ot: ['NEH.8.10', 'PSA.100.1-5', 'PSA.118.24', 'HAB.3.17-18'], nt: ['PHP.4.4', '1TH.5.16-18', 'ROM.15.13', 'JHN.15.11'] },
  { id: 'hojnosc-zarzadzanie', title: 'Pieniądze, hojność i mądre zarządzanie', cat: 'Relacje i etyka', strongs: ['G5485'], summary: 'Wszystko należy do Stwórcy, a człowiek jest szafarzem. Pismo przestrzega przed chciwością i błogosławi radosną hojność wobec potrzebujących.', ot: ['PSA.24.1', 'PRO.3.9-10', 'PRO.11.24-25', 'MAL.3.10'], nt: ['MAT.6.19-24', 'LUK.6.38', '2CO.9.6-8', '1TI.6.6-10'] },
  { id: 'stworzenie-zdrowie', title: 'Stworzenie, troska o ciało i świątynia Ducha', cat: 'Życie z Bogiem', strongs: ['H1254', 'G3485'], summary: 'Świat i ludzkie ciało są dobrym dziełem Stwórcy; troska o zdrowie, umiar i wdzięczność za stworzenie oddają chwałę Bogu.', ot: ['GEN.1.1', 'GEN.1.27-31', 'PSA.19.1', 'PSA.139.13-14'], nt: ['1CO.6.19-20', '1CO.10.31', '3JN.1.2', 'REV.14.7'] },
];

// =========================================================================
// 3. SYNOPSA 4 EWANGELII + ZESTAWIENIA (Proroctwa, Cuda/Przypowieści, Przymierza)
// =========================================================================
const SYNOPSIS_PERICOPES = [
  { id: 'prolog-wcielenie', cat: 'Początek i dzieciństwo', title: 'Odwieczne Słowo i narodziny Jezusa', summary: 'Boskie pochodzenie Jezusa, zwiastowanie oraz narodziny w Betlejem.', refs: { MAT: 'MAT.1.18-25', MRK: 'MRK.1.1', LUK: 'LUK.2.1-14', JHN: 'JHN.1.1-14' } },
  { id: 'jan-chrzciciel', cat: 'Początek i dzieciństwo', title: 'Służba Jana Chrzciciela — głos na pustyni', summary: 'Zapowiedź Mesjasza wypełniająca proroctwo Izajasza 40:3.', refs: { MAT: 'MAT.3.1-12', MRK: 'MRK.1.2-8', LUK: 'LUK.3.1-18', JHN: 'JHN.1.19-28' } },
  { id: 'chrzest-jezusa', cat: 'Początek służby', title: 'Chrzest Jezusa w Jordanie', summary: 'Zstąpienie Ducha Świętego jak gołębica i głos Ojca z nieba: „Ty jesteś moim Synem umiłowanym”.', refs: { MAT: 'MAT.3.13-17', MRK: 'MRK.1.9-11', LUK: 'LUK.3.21-22', JHN: 'JHN.1.29-34' } },
  { id: 'kuszenie-pustynia', cat: 'Początek służby', title: 'Kuszenie Jezusa na pustyni', summary: 'Czterdzieści dni postu i zwycięstwo Jezusa nad pokusami słowem z Księgi Powtórzonego Prawa.', refs: { MAT: 'MAT.4.1-11', MRK: 'MRK.1.12-13', LUK: 'LUK.4.1-13', JHN: null } },
  { id: 'powolanie-uczniow', cat: 'Początek służby', title: 'Powołanie pierwszych uczniów', summary: 'Szymon Piotr, Andrzej, Jakub i Jan porzucają sieci i idą za Jezusem.', refs: { MAT: 'MAT.4.18-22', MRK: 'MRK.1.16-20', LUK: 'LUK.5.1-11', JHN: 'JHN.1.35-42' } },
  { id: 'pan-szabatu', cat: 'Nauczanie i spory', title: 'Jezus — Pan Szabatu (kłosy i uzdrowienie)', summary: 'Szabat został ustanowiony dla człowieka, a nie człowiek dla szabatu — wolno w szabat czynić dobro.', refs: { MAT: 'MAT.12.1-14', MRK: 'MRK.2.23-28', LUK: 'LUK.6.1-11', JHN: 'JHN.5.8-17' } },
  { id: 'kazanie-na-gorze', cat: 'Nauczanie i spory', title: 'Błogosławieństwa (Kazanie na Górze / na Równinie)', summary: 'Konstytucja Królestwa Niebios: ubodzy w duchu, cisi, miłosierni i czystego serca.', refs: { MAT: 'MAT.5.1-12', MRK: null, LUK: 'LUK.6.20-26', JHN: null } },
  { id: 'modlitwa-panska', cat: 'Nauczanie i spory', title: 'Modlitwa Pańska („Ojcze nasz”)', summary: 'Wzór modlitwy ucznia: uświęcenie Imienia, przyjście Królestwa, chleb powszedni i przebaczenie.', refs: { MAT: 'MAT.6.9-13', MRK: null, LUK: 'LUK.11.2-4', JHN: null } },
  { id: 'siewca', cat: 'Przypowieści', title: 'Przypowieść o siewcy i czterech rodzajach gleby', summary: 'Różne odpowiedzi ludzkiego serca na ziarno Słowa Bożego.', refs: { MAT: 'MAT.13.1-9', MRK: 'MRK.4.1-9', LUK: 'LUK.8.4-8', JHN: null } },
  { id: 'uciszenie-burzy', cat: 'Cuda Jezusa', title: 'Uciszenie burzy na Jeziorze Galilejskim', summary: 'Jezus jednym słowem ucisza wicher i fale, ukazując boską władzę nad żywiołami.', refs: { MAT: 'MAT.8.23-27', MRK: 'MRK.4.35-41', LUK: 'LUK.8.22-25', JHN: null } },
  { id: 'nakarmienie-5000', cat: 'Cuda Jezusa', title: 'Nakarmienie pięciu tysięcy', summary: 'Jedyny cud opisany we wszystkich czterech Ewangeliach — pięć chlebów, dwie ryby i dwanaście koszy ułomków.', refs: { MAT: 'MAT.14.13-21', MRK: 'MRK.6.30-44', LUK: 'LUK.9.10-17', JHN: 'JHN.6.1-14' } },
  { id: 'chodzenie-po-wodzie', cat: 'Cuda Jezusa', title: 'Jezus chodzi po wodzie', summary: '„Odwagi! Ja jestem, nie bójcie się!” — obecność Jezusa pośród nocnej burzy.', refs: { MAT: 'MAT.14.22-33', MRK: 'MRK.6.45-52', LUK: null, JHN: 'JHN.6.16-21' } },
  { id: 'wyznanie-piotra', cat: 'Objawienie tożsamości', title: 'Wyznanie Piotra pod Cezareą Filipową', summary: 'Punkt zwrotny Ewangelii: „Ty jesteś Mesjaszem, Synem Boga żywego”.', refs: { MAT: 'MAT.16.13-20', MRK: 'MRK.8.27-30', LUK: 'LUK.9.18-21', JHN: 'JHN.6.68-69' } },
  { id: 'przemienienie', cat: 'Objawienie tożsamości', title: 'Przemienienie na górze', summary: 'Zapowiedź chwały Królestwa w obecności Mojżesza, Eliasza oraz Piotra, Jakuba i Jana.', refs: { MAT: 'MAT.17.1-9', MRK: 'MRK.9.2-10', LUK: 'LUK.9.28-36', JHN: null } },
  { id: 'najwieksze-przykazanie', cat: 'Nauczanie i spory', title: 'Największe przykazanie (Miłość Boga i bliźniego)', summary: 'Podsumowanie całego Prawa i Proroków w przykazaniu miłości.', refs: { MAT: 'MAT.22.34-40', MRK: 'MRK.12.28-34', LUK: 'LUK.10.25-28', JHN: 'JHN.13.34-35' } },
  { id: 'wjazd-jerozolima', cat: 'Wielki Tydzień', title: 'Uroczysty wjazd do Jerozolimy', summary: 'Wypełnienie proroctwa Zachariasza 9:9 i okrzyk tłumów: „Hosanna Synowi Dawida!”.', refs: { MAT: 'MAT.21.1-11', MRK: 'MRK.11.1-11', LUK: 'LUK.19.28-40', JHN: 'JHN.12.12-19' } },
  { id: 'oczyszczenie-swiatyni', cat: 'Wielki Tydzień', title: 'Oczyszczenie Świątyni', summary: '„Mój dom będzie nazwany domem modlitwy dla wszystkich narodów”.', refs: { MAT: 'MAT.21.12-16', MRK: 'MRK.11.15-18', LUK: 'LUK.19.45-48', JHN: 'JHN.2.13-17' } },
  { id: 'mowa-oliwna', cat: 'Wielki Tydzień', title: 'Mowa na Górze Oliwnej o znakach powrotu', summary: 'Zapowiedź zburzenia Świątyni, prześladowań, głoszenia Ewangelii światu i powrotu Syna Człowieczego.', refs: { MAT: 'MAT.24.3-14', MRK: 'MRK.13.3-13', LUK: 'LUK.21.7-19', JHN: null } },
  { id: 'ostatnia-wieczerza', cat: 'Męka Pańska', title: 'Ostatnia Wieczerza i Nowe Przymierze', summary: 'Ustanowienie Wieczerzy Pańskiej (chleb i kielich Nowego Przymierza) oraz umycie nóg uczniom.', refs: { MAT: 'MAT.26.26-30', MRK: 'MRK.14.22-26', LUK: 'LUK.22.14-20', JHN: 'JHN.13.1-17' } },
  { id: 'getsemani', cat: 'Męka Pańska', title: 'Modlitwa w ogrodzie Getsemani', summary: '„Nie moja wola, lecz Twoja niech się stanie” — udręka i posłuszeństwo przed aresztowaniem.', refs: { MAT: 'MAT.26.36-46', MRK: 'MRK.14.32-42', LUK: 'LUK.22.39-46', JHN: 'JHN.18.1-11' } },
  { id: 'ukrzyzowanie', cat: 'Męka Pańska', title: 'Ukrzyżowanie i śmierć Jezusa na Golgocie', summary: 'Ofiara Baranka Bożego, rozdarcie zasłony Świątyni i wyznanie setnika: „Prawdziwie Ten był Synem Boga”.', refs: { MAT: 'MAT.27.32-54', MRK: 'MRK.15.21-39', LUK: 'LUK.23.33-47', JHN: 'JHN.19.16-30' } },
  { id: 'zmartwychwstanie', cat: 'Zmartwychwstanie i posłanie', title: 'Pusty grób i Zmartwychwstanie Jezusa', summary: 'Poranek pierwszego dnia tygodnia: kamień odsunięty i wieść „Powstał z martwych!”.', refs: { MAT: 'MAT.28.1-10', MRK: 'MRK.16.1-8', LUK: 'LUK.24.1-12', JHN: 'JHN.20.1-18' } },
  { id: 'wielki-nakaz', cat: 'Zmartwychwstanie i posłanie', title: 'Wielki Nakaz Misyjny i rozesłanie uczniów', summary: '„Idźcie więc i czyńcie uczniami wszystkie narody… A oto Ja jestem z wami po wszystkie dni” (w tekście krytycznym SBLGNT Mk 16 kończy się na w. 8).', refs: { MAT: 'MAT.28.16-20', MRK: null, LUK: 'LUK.24.44-49', JHN: 'JHN.20.21-23' } },
];

const MESSIANIC_PROPHECIES = [
  { id: 'pr-eden', theme: 'Potomek niewiasty miażdżący węża', otRef: 'GEN.3.15', ntRef: 'GAL.4.4-5', note: 'Protoewangelia — pierwsza obietnica odkupienia po upadku.' },
  { id: 'pr-abraham', theme: 'Błogosławieństwo dla wszystkich narodów', otRef: 'GEN.12.3', ntRef: 'GAL.3.8', note: 'Przymierze z Abrahamem wypełnione w Chrystusie.' },
  { id: 'pr-juda', theme: 'Berło królewskie z pokolenia Judy', otRef: 'GEN.49.10', ntRef: 'REV.5.5', note: 'Lew z pokolenia Judy — prawowity Król narodów.' },
  { id: 'pr-prorok', theme: 'Prorok podobny do Mojżesza', otRef: 'DEU.18.15', ntRef: 'ACT.3.22-23', note: 'Ostateczny pośrednik objawienia Bożego.' },
  { id: 'pr-dawid', theme: 'Wieczny tron potomka Dawida', otRef: '2SA.7.12-13', ntRef: 'LUK.1.32-33', note: 'Przymierze Dawidowe: Jego Królestwu nie będzie końca.' },
  { id: 'pr-betlejem', theme: 'Narodziny Władcy w Betlejem Efrata', otRef: 'MIC.5.1', ntRef: 'MAT.2.1-6', note: 'Wskazanie konkretnego miasteczka narodzin Mesjasza.' },
  { id: 'pr-emmanuel', theme: 'Znak Emmanuela — „Bóg z nami”', otRef: 'ISA.7.14', ntRef: 'MAT.1.22-23', note: 'Narodziny z dziewicy i obecność Boga pośród ludzi.' },
  { id: 'pr-dziecie', theme: 'Dziecię nam się narodziło — Książę Pokoju', otRef: 'ISA.9.5-6', ntRef: 'LUK.2.11', note: 'Królewskie tytuły Mesjasza: Cudowny Doradca, Bóg Mocny.' },
  { id: 'pr-poprzednik', theme: 'Głos wołającego na pustyni', otRef: 'ISA.40.3', ntRef: 'JHN.1.23', note: 'Służba Jana Chrzciciela przygotowująca drogę Panu.' },
  { id: 'pr-sluga', theme: 'Namaszczony do głoszenia ubogim Dobrej Nowiny', otRef: 'ISA.61.1-2', ntRef: 'LUK.4.18-21', note: 'Manifest programowy Jezusa w synagodze w Nazarecie.' },
  { id: 'pr-wjazd', theme: 'Król przybywający łagodnie na oślęciu', otRef: 'ZEC.9.9', ntRef: 'MAT.21.4-5', note: 'Wypełnione przy wjeździe do Jerozolimy.' },
  { id: 'pr-srebrniki', theme: 'Wyceniony na trzydzieści srebrników', otRef: 'ZEC.11.12-13', ntRef: 'MAT.26.15', note: 'Zdrada Judasza i zakup pola garncarza.' },
  { id: 'pr-cierpiacy', theme: 'Przebity za nasze grzechy i milczący jak baranek', otRef: 'ISA.53.5-7', ntRef: '1PE.2.22-25', note: 'Zastępcza ofiara Cierpiącego Sługi Pańskiego.' },
  { id: 'pr-ps22', theme: '„Boże mój, czemuś Mnie opuścił” i losowanie szat', otRef: 'PSA.22.1', ntRef: 'MAT.27.46', note: 'Psalm 22 zapowiada także przebicie rąk i nóg (w. 16–18).' },
  { id: 'pr-przebity', theme: 'Spojrzą na Tego, którego przebili', otRef: 'ZEC.12.10', ntRef: 'JHN.19.34-37', note: 'Przebicie boku Jezusa włócznią rzymskiego żołnierza.' },
  { id: 'pr-zmartwychwstanie', theme: 'Święty nie ujrzy zepsucia (Zmartwychwstanie)', otRef: 'PSA.16.10', ntRef: 'ACT.2.27-31', note: 'Kazanie Piotra w dniu Pięćdziesiątnicy.' },
  { id: 'pr-kamien', theme: 'Kamień odrzucony stał się kamieniem węgielnym', otRef: 'PSA.118.22', ntRef: 'MAT.21.42', note: 'Chrystus jako fundament Kościoła.' },
  { id: 'pr-kaplan', theme: 'Kapłan na wieki według porządku Melchizedeka', otRef: 'PSA.110.4', ntRef: 'HEB.7.17', note: 'Nieprzemijające kapłaństwo wstawiennicze Chrystusa.' },
  { id: 'pr-nowe-przymierze', theme: 'Nowe Przymierze wypisane w sercach', otRef: 'JER.31.31-33', ntRef: 'HEB.8.8-10', note: 'Prawo Boże w sercu i pełne przebaczenie grzechów.' },
  { id: 'pr-obloki', theme: 'Syn Człowieczy przychodzący na obłokach nieba', otRef: 'DAN.7.13-14', ntRef: 'MRK.14.62', note: 'Zapowiedź wiecznego panowania i powrotu Chrystusa.' },
];

const MIRACLES_PARABLES = [
  { id: 'mp-kana', kind: 'cud', title: 'Przemiana wody w wino w Kanie Galilejskiej', ref: 'JHN.2.1-11', focus: 'Pierwszy znak Jezusa — radość nowego przymierza i objawienie chwały.' },
  { id: 'mp-paralityk', kind: 'cud', title: 'Uzdrowienie paralityka spuszczonego przez dach', ref: 'MRK.2.1-12', focus: 'Władza Syna Człowieczego do odpuszczania grzechów i uzdrawiania ciała.' },
  { id: 'mp-setnik', kind: 'cud', title: 'Uzdrowienie sługi setnika na odległość', ref: 'MAT.8.5-13', focus: 'Wiara poganina oparta wyłącznie na autorytecie słowa Jezusa.' },
  { id: 'mp-jair', kind: 'cud', title: 'Wskrzeszenie córki Jaira i uzdrowienie kobiety', ref: 'MRK.5.21-43', focus: '„Nie bój się, tylko wierz!” — władza Jezusa nad chorobą i śmiercią.' },
  { id: 'mp-burza', kind: 'cud', title: 'Uciszenie burzy na Jeziorze Galilejskim', ref: 'MRK.4.35-41', focus: 'Suwerenność Stwórcy nad chaosem i lękiem uczniów.' },
  { id: 'mp-5000', kind: 'cud', title: 'Nakarmienie pięciu tysięcy', ref: 'JHN.6.1-14', focus: 'Jezus jako Chleb Życia nasycający duchowy i fizyczny głód.' },
  { id: 'mp-niewidomy', kind: 'cud', title: 'Uzdrowienie niewidomego od urodzenia', ref: 'JHN.9.1-12', focus: 'Jezus jako Światłość świata otwierająca oczy fizyczne i duchowe.' },
  { id: 'mp-lazarz', kind: 'cud', title: 'Wskrzeszenie Łazarza w Betanii', ref: 'JHN.11.38-44', focus: '„Ja jestem zmartwychwstaniem i życiem” — zapowiedź ostatecznego zwycięstwa nad grobem.' },
  { id: 'mp-dziesieciu', kind: 'cud', title: 'Oczyszczenie dziesięciu trędowatych', ref: 'LUK.17.11-19', focus: 'Wdzięczność Samarytanina i zbawiająca wiara.' },
  { id: 'mp-polow', kind: 'cud', title: 'Cudowny połów ryb po Zmartwychwstaniu', ref: 'JHN.21.1-11', focus: 'Obfitość misji prowadzonej na słowo Zmartwychwstałego Pana.' },
  { id: 'mp-siewca', kind: 'przypowiesc', title: 'Przypowieść o siewcy', ref: 'MAT.13.3-9', focus: 'Cztery postawy serca wobec słuchanego Słowa Bożego.' },
  { id: 'mp-perla', kind: 'przypowiesc', title: 'Skarb ukryty w roli i drogocenna perła', ref: 'MAT.13.44-46', focus: 'Niezrównana wartość Królestwa Niebios, dla którego warto oddać wszystko.' },
  { id: 'mp-samarytanin', kind: 'przypowiesc', title: 'Miłosierny Samarytanin', ref: 'LUK.10.29-37', focus: 'Prawdziwa miłość bliźniego przekracza uprzedzenia etniczne i religijne.' },
  { id: 'mp-owca', kind: 'przypowiesc', title: 'Zgubiona owca i zgubiona drachma', ref: 'LUK.15.3-10', focus: 'Radość nieba z jednego grzesznika, który się nawraca.' },
  { id: 'mp-syn', kind: 'przypowiesc', title: 'Syn marnotrawny i miłosierny Ojciec', ref: 'LUK.15.11-32', focus: 'Bóg wybiegający naprzeciw skruszonemu dziecku i ostrzeżenie przed pychą starszego brata.' },
  { id: 'mp-faryzeusz', kind: 'przypowiesc', title: 'Faryzeusz i celnik w świątyni', ref: 'LUK.18.9-14', focus: 'Usprawiedliwienie należy do pokornego serca wołającego o łaskę, nie do samousprawiedliwienia.' },
  { id: 'mp-panny', kind: 'przypowiesc', title: 'Dziesięć panien', ref: 'MAT.25.1-13', focus: 'Czujność duchowa i osobista relacja z Bogiem (oliwa Ducha) przed powrotem Oblubieńca.' },
  { id: 'mp-talenty', kind: 'przypowiesc', title: 'Przypowieść o talentach', ref: 'MAT.25.14-30', focus: 'Wierne i odpowiedzialne pomnażanie darów powierzonych przez Pana.' },
];

const COVENANTS = [
  { id: 'cov-eden', name: 'Przymierze Stworzenia i Obietnica w Edenie', mediator: 'Adam i Ewa', sign: 'Drzewo życia / Szabat / Obietnica potomka', ref: 'GEN.3.15', summary: 'Bóg stwarza człowieka na swój obraz, daje błogosławieństwo szabatu (Rdz 2:2–3), a po upadku od razu ogłasza pierwszą obietnicę Odkupiciela.' },
  { id: 'cov-noah', name: 'Przymierze Noego (Powszechne)', mediator: 'Noe i całe stworzenie', sign: 'Tęcza na obłoku', ref: 'GEN.9.12-15', summary: 'Wieczna obietnica zachowania ładu natury i niezniszczenia już nigdy ziemi wodami potopu.' },
  { id: 'cov-abraham', name: 'Przymierze Abrahamowe (Obietnicy)', mediator: 'Abraham', sign: 'Obrzezanie (w NT: obrzezanie serca)', ref: 'GEN.12.1-3', summary: 'Obietnica potomstwa, ziemi i błogosławieństwa dla wszystkich narodów ziemi — wypełniona w Jezusie Chrystusie (Ga 3:16).' },
  { id: 'cov-sinai', name: 'Przymierze Synajskie (Mojżeszowe)', mediator: 'Mojżesz i Izrael', sign: 'Dekalog, Szabat i krew przymierza', ref: 'EXO.19.5-6', summary: 'Izrael powołany na „królestwo kapłanów i naród święty”; Prawo i służba świątynna jako przewodnik wskazujący na Chrystusa.' },
  { id: 'cov-david', name: 'Przymierze Dawidowe (Królewskie)', mediator: 'Król Dawid', sign: 'Tron i dom Dawida na wieki', ref: '2SA.7.12-16', summary: 'Obietnica wiecznego Królestwa w potomku Dawida, wypełniona w zmartwychwstałym Mesjaszu Jezusie.' },
  { id: 'cov-new', name: 'Nowe Przymierze w Chrystusie', mediator: 'Jezus Chrystus', sign: 'Krew Chrystusa / Wieczerza Pańska / Duch Święty', ref: 'JER.31.31-34', summary: 'Lepsze przymierze oparte na jednorazowej ofierze Jezusa: pełne odpuszczenie grzechów i wpisanie Bożego Prawa przez Ducha w serce człowieka (Hbr 8:6–12).' },
];

// =========================================================================
// 4. WPROWADZENIA DO WSZYSTKICH 66 KSIĄG BIBLII (Encyklopedia Kanonu)
// =========================================================================
const BOOKS_INTRO_LIST = [
  ['GEN','Pięcioksiąg','Mojżesz (tradycja)','ok. XV w. przed Chr.','Narracja teologiczno-historyczna','Stworzenie, upadek, potop i początek historii przymierza z patriarchami (Abraham, Izaak, Jakub, Józef).','1–11 Dzieje pierwotne · 12–50 Dzieje patriarchów','GEN.1.1'],
  ['EXO','Pięcioksiąg','Mojżesz','ok. XV w. przed Chr.','Narracja historyczna i Prawo','Wyzwolenie Izraela z Egiptu, przymierze pod Synajem, Dekalog oraz zbudowanie przybytku Bożej obecności.','1–18 Wyjście z Egiptu · 19–24 Synaj i Dekalog · 25–40 Przybytek','EXO.20.2-3'],
  ['LEV','Pięcioksiąg','Mojżesz','ok. XV w. przed Chr.','Prawo liturgiczne i moralne','Świętość Boga i droga zbliżania się grzesznego człowieka do Niego przez ofiary, czystość i miłość bliźniego.','1–16 System ofiar i Dzień Pojednania · 17–27 Kodeks świętości','LEV.19.2'],
  ['NUM','Pięcioksiąg','Mojżesz','ok. XV w. przed Chr.','Narracja historyczna i spis','Czterdzieści lat wędrówki przez pustynię: wierność Boga wobec niewierności ludu i przygotowanie nowego pokolenia.','1–10 Synaj · 11–25 Pustynia · 26–36 Równiny Moabu','NUM.6.24-26'],
  ['DEU','Pięcioksiąg','Mojżesz','ok. XV w. przed Chr.','Mowy przymierza i Prawo','Trzy pożegnalne mowy Mojżesza przed wejściem do Ziemi Obiecanej: wezwanie do miłości jedynego Boga („Słuchaj, Izraelu!”).','1–4 Historia łaski · 5–26 Odnowienie Prawa · 27–34 Błogosławieństwa i testament','DEU.6.4-5'],
  ['JOS','Księgi Historyczne','Jozue / redakcja prorocka','ok. XIV–XI w. przed Chr.','Historia teologiczna','Wierność Bożych obietnic: przejście przez Jordan, zdobycie i podział Ziemi Obiecanej oraz wybór służby Panu.','1–12 Wejście do Kanaanu · 13–21 Podział ziemi · 22–24 Przymierze w Sychem','JOS.1.9'],
  ['JDG','Księgi Historyczne','Tradycja: Samuel','ok. XI w. przed Chr.','Historia cykliczna','Dramatyczny cykl odstępstwa, ucisku, wołania o ratunek i wybawienia przez sędziów — obraz potrzeby sprawiedliwego Króla.','1–2 Wprowadzenie · 3–16 Dzieje 12 sędziów · 17–21 Epilog chaosu','JDG.21.25'],
  ['RUT','Księgi Historyczne','Tradycja: Samuel','ok. XI–X w. przed Chr.','Opowiadanie historyczne','Wierna miłość (chesed) Moabitki Rut i Odkupiciela (Booza) — zapowiedź przyjęcia pogan do rodziny Mesjasza.','1 Decyzja Rut · 2–3 Spotkanie z Boozem · 4 Wykupienie i rodowód Dawida','RUT.1.16'],
  ['1SA','Księgi Historyczne','Samuel, Natan, Gad','ok. X w. przed Chr.','Historia monarchii','Przejście od epoki sędziów do królestwa: służba Samuela, tragiczne panowanie Saula i namaszczenie Dawida.','1–7 Samuel · 8–15 Król Saul · 16–31 Wzrost Dawida','1SA.16.7'],
  ['2SA','Księgi Historyczne','Natan, Gad (kronikarze)','ok. X w. przed Chr.','Historia monarchii','Panowanie króla Dawida, ustanowienie Jerozolimy, wieczne Przymierze Dawidowe (rozdz. 7) oraz bolesne skutki grzechu.','1–10 Triumf i Przymierze · 11–20 Upadek i próby · 21–24 Epilog','2SA.7.16'],
  ['1KI','Księgi Historyczne','Tradycja: Jeremiasz / prorocy','ok. VI w. przed Chr.','Historia królestwa','Świetność Salomona i budowa Świątyni, rozłam na Izrael i Judę oraz odważna służba proroka Eliasza.','1–11 Salomon · 12–16 Podzielone królestwo · 17–22 Eliasz','1KI.8.27'],
  ['2KI','Księgi Historyczne','Tradycja: Jeremiasz / prorocy','ok. VI w. przed Chr.','Historia królestwa','Służba Elizeusza, upadek Samarii (722 przed Chr.), reformy Ezechiasza i Jozjasza aż po wygnanie babilońskie (586 przed Chr.).','1–17 Izrael i Elizeusz · 18–25 Dzieje Judy do niewoli','2KI.17.13'],
  ['1CH','Księgi Historyczne','Tradycja: Ezdrasz (Kronikarz)','ok. V w. przed Chr.','Historia liturgiczno-teologiczna','Spojrzenie na historię z perspektywy powrotu z wygnania: rodowody od Adama oraz panowanie Dawida i przygotowanie kultu Świątyni.','1–9 Rodowody · 10–29 Król Dawid i organizacja świątyni','1CH.16.34'],
  ['2CH','Księgi Historyczne','Tradycja: Ezdrasz (Kronikarz)','ok. V w. przed Chr.','Historia liturgiczno-teologiczna','Dzieje Świątyni Salomona i królów Judy: błogosławieństwo wierności, odnowa duchowa i dekret Cyrusa o powrocie.','1–9 Salomon i Świątynia · 10–36 Królowie Judy do dekretu Cyrusa','2CH.7.14'],
  ['EZR','Księgi Historyczne','Ezdrasz','ok. V w. przed Chr.','Kronika powrotu','Powrót wygnańców z Babilonu, odbudowa Drugiej Świątyni oraz duchowa reforma oparta na nauczaniu Prawa Bożego.','1–6 Odbudowa Świątyni · 7–10 Misja i reforma Ezdrasza','EZR.7.10'],
  ['NEH','Księgi Historyczne','Nehemiasz','ok. V w. przed Chr.','Pamiętnik i historia','Odbudowa murów Jerozolimy w 52 dni, odczytanie Tory przez Ezdrasza oraz radosne odnowienie przymierza.','1–7 Odbudowa murów · 8–13 Odnowa duchowa i przymierze','NEH.8.10'],
  ['EST','Księgi Historyczne','Autor nieznany (perski dwór)','ok. V w. przed Chr.','Narracja historyczna','Ukryta opatrzność Boga ratującego swój lud przed zagładą w Imperium Perskim poprzez odwagę królowej Estery i Mardocheusza.','1–2 Estera królową · 3–5 Spisek Hamana · 6–10 Ocalenie i święto Purim','EST.4.14'],
  ['JOB','Poetyckie i Mądrościowe','Autor nieznany (epoka patriarchów)','starożytność biblijna','Poemat mądrościowy (dialog)','Najgłębsza refleksja nad cierpieniem niewinnego człowieka, granicami ludzkiego poznania i spotkaniem z suwerennym Stwórcą.','1–2 Próba Hioba · 3–37 Dialogi · 38–42 Odpowiedź Boga i przywrócenie','JOB.19.25'],
  ['PSA','Poetyckie i Mądrościowe','Dawid, Asaf, synowie Koracha, Mojżesz i in.','XV–V w. przed Chr.','Poezja liturgiczna (150 pieśni)','Śpiewnik i modlitewnik ludu Bożego obejmujący pełną paletę ludzkich uczuć: lament, skruchę, ufność, dziękczynienie i proroctwa mesjańskie.','5 ksiąg: I (1–41) · II (42–72) · III (73–89) · IV (90–106) · V (107–150)','PSA.23.1'],
  ['PRO','Poetyckie i Mądrościowe','Salomon, Agur, Lemuel','ok. X–VII w. przed Chr.','Literatura mądrościowa','Praktyczna mądrość codziennego życia zakorzeniona w bojaźni Pańskiej: relacje, uczciwość, mowa, praca i rodzina.','1–9 Pochwała Mądrości · 10–29 Przysłowia · 30–31 Słowa Agura i dzielna kobieta','PRO.3.5-6'],
  ['ECC','Poetyckie i Mądrościowe','Kohelet (tradycja: Salomon)','ok. X–V w. przed Chr.','Refleksja filozoficzno-mądrościowa','Uczciwe badanie ulotności życia „pod słońcem” prowadzące do konkluzji: bój się Boga i przestrzegaj Jego przykazań.','1–2 Próba mądrości i przyjemności · 3–11 Czas i realizm · 12 Finał','ECC.12.13'],
  ['SNG','Poetyckie i Mądrościowe','Salomon','ok. X w. przed Chr.','Poemat liryczny','Piękno wiernej, czystej miłości małżeńskiej jako daru Stwórcy — odczytywane również jako obraz miłości Boga i Chrystusa do Jego ludu.','1–3 Zakochanie i zaślubiny · 4–7 Rozkwit miłości · 8 Pieczęć miłości','SNG.8.6-7'],
  ['ISA','Prorocy Więksi','Izajasz syn Amosa','ok. 740–680 przed Chr.','Proroctwo i poezja','„Piąta Ewangelia”: świętość Boga, sąd nad pychą narodów, obietnica Emmanuela, Cierpiącego Sługi (rozdz. 53) oraz Nowych Niebios i Nowej Ziemi.','1–39 Księga sądu i nadziei · 40–66 Księga pocieszenia i chwały','ISA.53.5'],
  ['JER','Prorocy Więksi','Jeremiasz (z Barucha)','ok. 627–580 przed Chr.','Proroctwo i biografia','Płaczący prorok ostatnich dni Judy: wezwanie do szczerego nawrócenia i wielka obietnica Nowego Przymierza wypisanego w sercach (rozdz. 31).','1–25 Ostrzeżenia · 26–45 Prześladowania i Nowe Przymierze · 46–52 Narody','JER.31.33'],
  ['LAM','Prorocy Więksi','Tradycja: Jeremiasz','ok. 586 przed Chr.','Pieśni żałobne (akrostychy)','Pięć poruszających elegii po zburzeniu Jerozolimy — w samym środku żałoby rozbłyska wyznanie: „Nie wyczerpały się litości Pana”.','1–2 Żałoba · 3 Nadzieja w miłosierdziu · 4–5 Modlitwa o odnowienie','LAM.3.22-23'],
  ['EZK','Prorocy Więksi','Ezechiel (kapłan na wygnaniu)','ok. 593–571 przed Chr.','Proroctwo wizyjne','Majestat chwały Bożej poza granicami ziemi, osobista odpowiedzialność człowieka, nowe serce z ciała, dolina suchych kości i nowa świątynia.','1–24 Sąd nad Jerozolimą · 25–32 Narody · 33–48 Odnowa i wizja','EZK.36.26'],
  ['DAN','Prorocy Więksi','Daniel','ok. VI w. przed Chr.','Narracja dworska i apokaliptyka','Wierność Bogu na obczyźnie oraz panoramiczne proroctwa o następstwie mocarstw, sądzie i wiecznym Królestwie Syna Człowieczego.','1–6 Próby wierności · 7–12 Wizje prorockie dziejów i końca','DAN.7.13-14'],
  ['HOS','Prorocy Mniejsi','Ozeasz','ok. 755–715 przed Chr.','Proroctwo symboliczne','Małżeństwo proroka jako przejmujący obraz bolesnej, ale nieustępliwej, przebaczającej miłości Boga do niewiernego Izraela.','1–3 Rodzina znakiem · 4–13 Zarzuty przymierza · 14 Obietnica uzdrowienia','HOS.6.6'],
  ['JOL','Prorocy Mniejsi','Joel','ok. IX–V w. przed Chr.','Proroctwo liturgiczno-eschatologiczne','Plaga szarańczy jako wezwanie do rozdarcia serc (nie szat), zapowiedź Dnia Pańskiego i wylania Ducha Świętego na wszelkie ciało.','1–2 Plaga i pokuta · 3 Wylanie Ducha · 4 Sąd narodów i odnowa','JOL.3.1'],
  ['AMO','Prorocy Mniejsi','Amos (pasterz z Tekoa)','ok. 760 przed Chr.','Proroctwo społeczne','Bezkompromisowe wołanie o sprawiedliwość społeczną i autentyczną pobożność zamiast pustego rytuału.','1–2 Wyroki na narody · 3–6 Mowy o sprawiedliwości · 7–9 Wizje i odbudowa','AMO.5.24'],
  ['OBA','Prorocy Mniejsi','Abdiasz','ok. VI w. przed Chr.','Wyrocznia prorocka (1 rozdział)','Najkrótsza księga ST: sąd nad pychą Edomu za brak braterskiej solidarności oraz obietnica, że „Królestwo będzie należeć do Pana”.','w. 1–14 Sąd nad Edomem · w. 15–21 Dzień Pański i zwycięstwo','OBA.1.21'],
  ['JON','Prorocy Mniejsi','Jonasz','ok. VIII w. przed Chr.','Narracja prorocka','Uciekający prorok i nawrócenie pogańskiej Niniwy — lekcja o uniwersalnym miłosierdziu Boga dla wszystkich narodów.','1 Ucieczka · 2 Modlitwa · 3 Nawrócenie Niniwy · 4 Lekcja współczucia','JON.4.2'],
  ['MIC','Prorocy Mniejsi','Micheasz z Moreszet','ok. 735–700 przed Chr.','Proroctwo','Krytyka wyzysku i fałszywych przywódców, proroctwo o narodzinach Mesjasza w Betlejem oraz definicja prawdziwej pobożności (Mi 6:8).','1–3 Sąd · 4–5 Królestwo i Betlejem · 6–7 Proces przymierza i przebaczenie','MIC.6.8'],
  ['NAH','Prorocy Mniejsi','Nahum z Elkosz','ok. 660–612 przed Chr.','Poemat prorocki','Pocieszenie dla uciemiężonych: Bóg jest cierpliwy, lecz sprawiedliwie kładzie kres okrutnemu imperium asyryjskiej Niniwy.','1 Majestat i dobroć Boga · 2–3 Upadek Niniwy','NAH.1.7'],
  ['HAB','Prorocy Mniejsi','Habakuk','ok. 608–600 przed Chr.','Dialog modlitewny i hymn','Uczciwe pytania proroka „Dlaczego zło triumfuje?” prowadzące do kluczowej prawdy: „Sprawiedliwy żyć będzie ze swojej wiary”.','1–2 Pytania i odpowiedzi Boga · 3 Hymn niezłomnej radości','HAB.2.4'],
  ['ZEP','Prorocy Mniejsi','Sofoniasz','ok. 630 przed Chr.','Proroctwo','Ostrzeżenie przed Dniem Pańskim przechodzące w jeden z najczulszych obrazów Boga radującego się pieśnią nad odkupioną Resztą.','1–2 Dzień sądu · 3 Oczyszczenie i śpiew Boga nad ludem','ZEP.3.17'],
  ['HAG','Prorocy Mniejsi','Aggeusz','520 przed Chr.','Proroctwo odbudowy','Wezwanie powracających z wygnania do uporządkowania priorytetów i dokończenia odbudowy Świątyni z obietnicą: „Ja jestem z wami”.','1 Wezwanie do pracy · 2 Większa chwała przyszłego domu','HAG.2.9'],
  ['ZEC','Prorocy Mniejsi','Zachariasz','ok. 520–480 przed Chr.','Wizje i proroctwa mesjańskie','Osiem nocnych wizji zachęty oraz bogate zapowiedzi Mesjasza: Króla na oślęciu, Dobrego Pasterza wycenionego na 30 srebrników i Przebitego.','1–6 Osiem wizji · 7–8 Post i pokój · 9–14 Proroctwa mesjańskie','ZEC.4.6'],
  ['MAL','Prorocy Mniejsi','Malachiasz','ok. 440 przed Chr.','Dysputy prorockie','Ostatni głos Starego Testamentu: wezwanie do szczerego kultu, wierności małżeńskiej, hojności i oczekiwania na Słońce Sprawiedliwości.','1–2 Wierność kultu i małżeństwa · 3 Posłaniec, dziesięcina i Dzień Pański','MAL.3.6'],
  ['MAT','Ewangelie','Mateusz (Lewi, apostoł)','ok. 50–70 po Chr.','Ewangelia (biografia teologiczna)','Jezus jako obiecany Mesjasz i Król Izraela wypełniający Pisma ST — z pięcioma wielkimi mowami, w tym Kazaniem na Górze.','1–4 Przyjście Króla · 5–25 Nauczanie i znaki · 26–28 Męka, Zmartwychwstanie i Misja','MAT.28.19-20'],
  ['MRK','Ewangelie','Jan Marek (towarzysz Piotra)','ok. 55–65 po Chr.','Ewangelia (dynamiczna narracja)','Najkrótsza i najbardziej dynamiczna Ewangelia: Jezus jako Syn Boży i Cierpiący Sługa, który przyszedł oddać życie na okup za wielu.','1–8 Służba mocy w Galilei · 9–16 Droga krzyża i pusty grób','MRK.10.45'],
  ['LUK','Ewangelie','Łukasz (lekarz, historyk)','ok. 60–65 po Chr.','Ewangelia historyczna','Starannie zbadana relacja ukazująca Jezusa jako Zbawiciela wszystkich ludzi — pełnego współczucia dla ubogich, kobiet, chorych i pogan.','1–4 Narodziny i początek · 5–19 Służba i przypowieści · 20–24 Jerozolima i Zmartwychwstanie','LUK.19.10'],
  ['JHN','Ewangelie','Jan Apostoł','ok. 85–95 po Chr.','Ewangelia teologiczna','Głęboka medytacja nad bóstwem Jezusa (7 znaków i 7 deklaracji „Ja jestem”), napisana „abyście wierzyli, że Jezus jest Mesjaszem, Synem Boga”.','1 Prolog · 2–12 Księga Znaków · 13–17 Mowa pożegnalna · 18–21 Chwała krzyża','JHN.20.31'],
  ['ACT','Dzieje Apostolskie','Łukasz','ok. 62–65 po Chr.','Historia pierwotnego Kościoła','Działanie Ducha Świętego przez apostołów: od Jerozolimy, przez Judeę i Samarię, aż po Rzym i krańce ziemi.','1–7 Jerozolima · 8–12 Judea i Samaria · 13–28 Podróże Pawła do Rzymu','ACT.1.8'],
  ['ROM','Listy Pawła','Apostoł Paweł','ok. 57 po Chr.','List teologiczny','Najpełniejszy systematyczny wykład Ewangelii: powszechność grzechu, usprawiedliwienie z wiary, życie w Duchu, wierność Boga wobec Izraela i etyka miłości.','1–8 Doktryna zbawienia · 9–11 Boży plan · 12–16 Praktyczne życie','ROM.1.16'],
  ['1CO','Listy Pawła','Apostoł Paweł','ok. 55 po Chr.','List duszpasterski','Mądre rozwiązywanie kryzysów zboru (podziały, etyka, małżeństwo, dary Ducha), zwieńczone Hymnem o Miłości (rozdz. 13) i traktatem o Zmartwychwstaniu (rozdz. 15).','1–6 Jedność i czystość · 7–14 Pytania zboru i miłość · 15–16 Zmartwychwstanie','1CO.13.13'],
  ['2CO','Listy Pawła','Apostoł Paweł','ok. 55–56 po Chr.','List osobisto-apologetyczny','Najbardziej osobisty list Pawła o mocy Bożej doskonalącej się w ludzkiej słabości, służbie pojednania i radosnej hojności.','1–7 Służba pojednania · 8–9 Hojność · 10–13 Siła w słabości','2CO.12.9'],
  ['GAL','Listy Pawła','Apostoł Paweł','ok. 49–55 po Chr.','List polemiczny','Wielka karta chrześcijańskiej wolności: zbawienie wyłącznie przez wiarę w Chrystusa (bez legalizmu) oraz życie prowadzone owocem Ducha.','1–2 Autorytet Ewangelii · 3–4 Wiara zamiast uczynków · 5–6 Wolność w Duchu','GAL.2.20'],
  ['EPH','Listy Pawła','Apostoł Paweł','ok. 60–62 po Chr.','List teologiczno-eklezjologiczny','Kosmiczna chwała Chrystusa, bogactwo łaski w Nim, jedność Żydów i pogan w jednym Ciele oraz zbroja Boża w walce duchowej.','1–3 Nasze bogactwo w Chrystusie · 4–6 Nasze chodzenie w jedności i świetle','EPH.2.8-9'],
  ['PHP','Listy Pawła','Apostoł Paweł','ok. 61–62 po Chr.','List radości i przyjaźni','Napisany z więzienia hymn niezłomnej radości w Panu, zawiera słynny hymn o uniżeniu i wywyższeniu Chrystusa (Flp 2:5–11).','1 Radość w próbie · 2 Pokora Chrystusa · 3 Bieg do celu · 4 Pokój Boży','PHP.4.13'],
  ['COL','Listy Pawła','Apostoł Paweł','ok. 60–62 po Chr.','List chrystologiczny','Absolutna wyższość i pełnia Jezusa Chrystusa jako Stwórcy i Głowy Kościoła wobec wszelkich ludzkich filozofii i mistycyzmów.','1–2 Pełnia w Chrystusie · 3–4 Nowy człowiek i relacje','COL.1.15-17'],
  ['1TH','Listy Pawła','Apostoł Paweł','ok. 51 po Chr.','List zachęty i eschatologii','Jeden z najwcześniejszych listów NT: pochwała żywej wiary, wezwanie do uświęcenia oraz pocieszenie nadzieją powrotu Chrystusa.','1–3 Wdzięczność i więź · 4–5 Uświęcenie i powrót Pana','1TH.4.16-17'],
  ['2TH','Listy Pawła','Apostoł Paweł','ok. 51–52 po Chr.','List korygująco-eschatologiczny','Wyjaśnienie znaków poprzedzających Dzień Pański oraz wezwanie do wytrwałej, uczciwej pracy bez gorączkowych spekulacji.','1 Wytrwałość · 2 Znaki przed Dniem Pańskim · 3 Modlitwa i praca','2TH.3.3'],
  ['1TI','Listy Pawła','Apostoł Paweł','ok. 62–64 po Chr.','List pasterski','Wskazówki dla młodego lidera zboru w Efezie: zdrowa nauka, modlitwa, kwalifikacje starszych i diakonów oraz bogobojność z poprzestawaniem na małym.','1 Zdrowa nauka · 2–3 Porządek zboru · 4–6 Charakter sługi','1TI.2.5'],
  ['2TI','Listy Pawła','Apostoł Paweł','ok. 66–67 po Chr.','Testament apostolski','Ostatni list Pawła przed męczeństwem: wezwanie do odwagi, wiernego głoszenia natchnionego Pisma i ukończenia biegu wiary.','1–2 Odwaga i wierność · 3 Natchnione Pismo · 4 Dobry bój ukończony','2TI.3.16-17'],
  ['TIT','Listy Pawła','Apostoł Paweł','ok. 63–65 po Chr.','List pasterski','Organizacja zborów na Krecie i harmonia między zbawczą łaską Boga a pięknym życiem pełnym dobrych uczynków.','1 Starsi zboru · 2 Łaska wychowująca · 3 Dobre czyny','TIT.2.11-12'],
  ['PHM','Listy Pawła','Apostoł Paweł','ok. 60–62 po Chr.','List osobisty (1 rozdział)','Mistrzowskie wstawiennictwo za zbiegłym niewolnikiem Onezymem — Ewangelia przemienia relacje społeczne w braterstwo w Chrystusie.','w. 1–7 Pozdrowienie · w. 8–21 Prośba o przyjęcie jak brata · w. 22–25 Finał','PHM.1.15-16'],
  ['HEB','Listy Powszechne','Autor nieznany (krąg apostolski)','ok. 65–69 po Chr.','Kazanie teologiczne','Wyższość Jezusa Chrystusa nad aniołami, Mojżeszem i dawnym kapłaństwem; galeria bohaterów wiary (rozdz. 11) i wezwanie do wytrwałości.','1–10 Arcykapłan Nowego Przymierza · 11–13 Wiara i wytrwałość','HEB.4.14-16'],
  ['JAS','Listy Powszechne','Jakub (brat Pański)','ok. 45–50 po Chr.','List mądrościowo-praktyczny','„Księga Przysłów Nowego Testamentu”: autentyczna wiara potwierdza się w próbach, opanowaniu języka, trosce o ubogich i posłuszeństwie Słowu.','1 Próby i Słowo · 2 Wiara i uczynki · 3–5 Język, pokora i modlitwa','JAS.1.22'],
  ['1PE','Listy Powszechne','Apostoł Piotr','ok. 62–64 po Chr.','List pocieszenia w próbie','Żywa nadzieja i tożsamość wierzących jako „królewskiego kapłaństwa” pośród niezrozumienia i prześladowań w świecie.','1–2 Żywa nadzieja i tożsamość · 3–5 Święte życie w cierpieniu','1PE.2.9'],
  ['2PE','Listy Powszechne','Apostoł Piotr','ok. 65–67 po Chr.','List pożegnalny i ostrzegawczy','Wzrastanie w łasce i poznaniu Chrystusa, pewność słowa prorockiego, ostrzeżenie przed fałszywymi nauczycielami i oczekiwanie nowej ziemi.','1 Wzrost i Słowo · 2 Fałszywi nauczyciele · 3 Dzień Pański','2PE.3.9'],
  ['1JN','Listy Powszechne','Apostoł Jan','ok. 85–95 po Chr.','List pewności zbawienia','Chodzenie w światłości, sprawdzian prawdy o wcielonym Chrystusie, braterska miłość i pewność posiadania życia wiecznego.','1–2 Światłość i prawda · 3–4 Dzieci Boga i miłość · 5 Zwycięstwo wiary','1JN.4.8'],
  ['2JN','Listy Powszechne','Apostoł Jan','ok. 85–95 po Chr.','List osobisty (1 rozdział)','Zwięzłe wezwanie do chodzenia w prawdzie i miłości przy jednoczesnym rozeznaniu wobec zwodzicieli przeczących wcieleniu Chrystusa.','w. 1–6 Prawda i miłość · w. 7–13 Czujność doktrynalna','2JN.1.6'],
  ['3JN','Listy Powszechne','Apostoł Jan','ok. 85–95 po Chr.','List osobisty (1 rozdział)','Pochwała gościnności Gajusa współpracującego z prawdą i przestroga przed żądzą władzy Diotrefesa.','w. 1–8 Wierny Gajus · w. 9–15 Diotrefes i Demetriusz','3JN.1.4'],
  ['JUD','Listy Powszechne','Juda (brat Jakuba)','ok. 65–80 po Chr.','List apologetyczny (1 rozdział)','Gorący apel o walkę o wiarę raz na zawsze przekazaną świętym oraz jedna z najpiękniejszych doksologii w całej Biblii.','w. 1–16 Walka o wiarę · w. 17–25 Budowanie się i doksologia','JUD.1.24-25'],
  ['REV','Apokalipsa','Apostoł Jan (na wyspie Patmos)','ok. 95 po Chr.','Proroctwo apokaliptyczne i list','Odsłonięcie chwały zmartwychwstałego Chrystusa: listy do 7 zborów, pieczęcie, trąby, wielki bój, ostateczne zwycięstwo Baranka i Nowe Jeruzalem.','1–3 Siedem zborów · 4–14 Tron i wielki bój · 15–22 Zwycięstwo i Nowa Ziemia','REV.21.4'],
];

function build() {
  const t0 = Date.now();
  fs.mkdirSync(REF_DIR, { recursive: true });

  // 1. Validate & enrich Dictionary
  const dictOut = DICTIONARY.map((entry) => {
    entry.refs.forEach((r) => assertRefValid(r, `dictionary:${entry.id}`));
    return entry;
  }).sort((a, b) => a.term.localeCompare(b.term, 'pl'));

  // 2. Validate Topics
  const topicsOut = TOPICS.map((t) => {
    t.ot.forEach((r) => assertRefValid(r, `topic-ot:${t.id}`));
    t.nt.forEach((r) => assertRefValid(r, `topic-nt:${t.id}`));
    return t;
  });

  // 3. Validate Synopsis, Prophecies, Miracles/Parables, Covenants
  const synOut = SYNOPSIS_PERICOPES.map((p) => {
    for (const [bk, r] of Object.entries(p.refs)) {
      if (r) assertRefValid(r, `synopsis:${p.id}:${bk}`);
    }
    return p;
  });
  const prophOut = MESSIANIC_PROPHECIES.map((p) => {
    assertRefValid(p.otRef, `prophecy-ot:${p.id}`);
    assertRefValid(p.ntRef, `prophecy-nt:${p.id}`);
    return p;
  });
  const mpOut = MIRACLES_PARABLES.map((m) => {
    assertRefValid(m.ref, `miracle-parable:${m.id}`);
    return m;
  });
  const covOut = COVENANTS.map((c) => {
    assertRefValid(c.ref, `covenant:${c.id}`);
    return c;
  });

  // 4. Validate & enrich 66 Book Introductions
  if (BOOKS_INTRO_LIST.length !== 66) {
    throw new Error(`Expected 66 book intros, got ${BOOKS_INTRO_LIST.length}`);
  }
  const booksIntroOut = BOOKS_INTRO_LIST.map(([id, section, author, period, genre, theme, outline, keyRef]) => {
    const pack = textPacks.get(id);
    if (!pack) throw new Error(`Unknown book in BOOKS_INTRO_LIST: ${id}`);
    assertRefValid(keyRef, `book-intro:${id}`);
    return {
      id,
      slug: pack.slug,
      name: pack.name,
      short: pack.short,
      testament: pack.t,
      chapters: Object.keys(pack.ch).length,
      section,
      author,
      period,
      genre,
      theme,
      outline,
      keyRef,
      keyVerseText: getVerseSnippet(keyRef),
    };
  });

  // Write the 4 compact JSON files
  const dictFile = path.join(REF_DIR, 'dictionary.json');
  const topicsFile = path.join(REF_DIR, 'topics.json');
  const synopsisFile = path.join(REF_DIR, 'synopsis.json');
  const booksIntroFile = path.join(REF_DIR, 'books-intro.json');

  fs.writeFileSync(dictFile, JSON.stringify({ schemaVersion: '1.0.0', count: dictOut.length, entries: dictOut }), 'utf8');
  fs.writeFileSync(topicsFile, JSON.stringify({ schemaVersion: '1.0.0', count: topicsOut.length, topics: topicsOut }), 'utf8');
  fs.writeFileSync(synopsisFile, JSON.stringify({
    schemaVersion: '1.0.0',
    counts: {
      pericopes: synOut.length,
      prophecies: prophOut.length,
      miraclesParables: mpOut.length,
      covenants: covOut.length,
    },
    pericopes: synOut,
    prophecies: prophOut,
    miraclesParables: mpOut,
    covenants: covOut,
  }), 'utf8');
  fs.writeFileSync(booksIntroFile, JSON.stringify({ schemaVersion: '1.0.0', count: booksIntroOut.length, books: booksIntroOut }), 'utf8');

  // Update meta.json with Stage 2 stats cleanly
  const metaPath = path.join(STUDY_DIR, 'meta.json');
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  meta.stage = 'etap-2-wiedza';
  meta.generatedAt = new Date().toISOString();
  meta.stats.dictionaryTerms = dictOut.length;
  meta.stats.topics = topicsOut.length;
  meta.stats.synopsisPericopes = synOut.length;
  meta.stats.messianicProphecies = prophOut.length;
  meta.stats.miraclesParables = mpOut.length;
  meta.stats.covenants = covOut.length;
  meta.stats.bookIntros = booksIntroOut.length;
  fs.writeFileSync(metaPath, JSON.stringify(meta), 'utf8');

  const files = [dictFile, topicsFile, synopsisFile, booksIntroFile];
  const totalKB = files.reduce((acc, f) => acc + fs.statSync(f).size, 0) / 1024;
  console.log(`[BCC Study Stage 2] DONE in ${((Date.now() - t0) / 1000).toFixed(2)}s!`);
  console.log(`  100% Bible citations verified against 31,076 BCC verses!`);
  console.log(`  Dictionary: ${dictOut.length} terms | Topics: ${topicsOut.length} | Synopsis: ${synOut.length} | Prophecies: ${prophOut.length} | Miracles/Parables: ${mpOut.length} | Covenants: ${covOut.length} | Book Intros: ${booksIntroOut.length}/66`);
  console.log(`  Files added: 4 (${totalKB.toFixed(1)} KB total)`);
}

build();
