import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const OUT_DIR = path.join(ROOT, 'data', 'bcc-study');
const TEXT_PACK_DIR = path.join(OUT_DIR, 'text-pack');
const PL_DIR = path.join(OUT_DIR, 'concordance', 'pl');
const STRONG_DIR = path.join(OUT_DIR, 'concordance', 'strong');

const PUBLIC_SLUG_OVERRIDES = {
  GEN: '1-mojzeszowa',
  EXO: '2-mojzeszowa',
  LEV: '3-mojzeszowa',
  NUM: '4-mojzeszowa',
  DEU: '5-mojzeszowa',
  ACT: 'dzieje-apostolskie',
  GAL: 'galatow',
  REV: 'objawienie',
};

const POLISH_FOLD_MAP = {
  ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z',
  Ą: 'a', Ć: 'c', Ę: 'e', Ł: 'l', Ń: 'n', Ó: 'o', Ś: 's', Ź: 'z', Ż: 'z',
};

function foldPolish(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/g, (ch) => POLISH_FOLD_MAP[ch] || ch)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function getPlShardKey(word) {
  const folded = foldPolish(word);
  const first = folded[0] || '';
  if (first >= 'a' && first <= 'z') return first;
  return '0';
}

// Curated theological / biblical Polish lemma map (prefix/exact rules for key roots)
const THEOLOGICAL_LEMMAS = [
  ['bóg', /^(bóg|boga|bogu|bogiem|boże|bogowie|bogów|bogom|boży|boża|boże|bożego|bożej|bożym|bożych|bożemu)$/],
  ['pan', /^(pan|pana|panu|panem|panie|panowie|panów|pański|pańska|pańskie|pańskiego|pańskiej|pańskim)$/],
  ['jezus', /^(jezus|jezusa|jezusowi|jezusem|jezusie)$/],
  ['chrystus', /^(chrystus|chrystusa|chrystusowi|chrystusem|chrystusie|chrystusowy|chrystusowa|chrystusowe)$/],
  ['mesjasz', /^(mesjasz|mesjasza|mesjaszowi|mesjaszem|mesjaszu)$/],
  ['duch', /^(duch|ducha|duchowi|duchem|duchu|duchy|duchów|duchowy|duchowa|duchowe|duchowego|duchowej|duchowym)$/],
  ['słowo', /^(słowo|słowa|słowu|słowem|słowie|słów|słowom|słowami|słowach)$/],
  ['światłość', /^(światłość|światłości|światłością|światło|światła|światłu|światłem|świetle|świeci|świecić|świecą|oświeca|oświeci|rozświetla)$/],
  ['ciemność', /^(ciemność|ciemności|ciemnością|ciemnościach|ciemny|ciemna|ciemne|ciemnego|ciemnej)$/],
  ['miłość', /^(miłość|miłości|miłością|miłować|miłuje|miłują|miłuj|miłujcie|miłuję|miłujesz|miłował|umiłował|umiłowany|umiłowani|kochać|kocha|kocham)$/],
  ['wiara', /^(wiara|wiary|wierze|wiarę|wiarą|wierzyć|wierzy|wierzą|wierzę|wierzysz|wierzył|wierzyli|wierzący|wierzących|wierzącym|uwierzyć|uwierzy|uwierzyli|wierny|wierna|wierne|wierność|wierności)$/],
  ['łaska', /^(łaska|łaski|łasce|łaskę|łaską|łaskawy|łaskawa|łaskawe|łaskawość|łaskawości)$/],
  ['prawda', /^(prawda|prawdy|prawdzie|prawdę|prawdą|prawdziwy|prawdziwa|prawdziwe|prawdziwego|prawdziwej|prawdziwym|prawdziwie|zaprawdę)$/],
  ['życie', /^(życie|życia|życiu|życiem|żyć|żyje|żyją|żyję|żyjesz|żył|żyli|żywy|żywa|żywe|żywego|żywej|żywych|żywot|żywota|ożywi|ożywia)$/],
  ['śmierć', /^(śmierć|śmierci|śmiercią|umrzeć|umrze|umrą|umarł|umarli|umarłych|śmiertelny|śmiertelna|śmiertelne)$/],
  ['zbawienie', /^(zbawienie|zbawienia|zbawieniu|zbawieniem|zbawić|zbawi|zbawia|zbawiony|zbawieni|zbawiciel|zbawiciela|zbawicielu|zbawicielem)$/],
  ['przymierze', /^(przymierze|przymierza|przymierzu|przymierzem)$/],
  ['królestwo', /^(królestwo|królestwa|królestwu|królestwem|królestwie)$/],
  ['król', /^(król|króla|królowi|królem|królu|królowie|królów|królom|królami|królować|króluje|królewski|królewska|królewskie)$/],
  ['pokój', /^(pokój|pokoju|pokojem|pokojowi|pokojowy|pokojowe)$/],
  ['sprawiedliwość', /^(sprawiedliwość|sprawiedliwości|sprawiedliwością|sprawiedliwy|sprawiedliwa|sprawiedliwe|sprawiedliwego|sprawiedliwych|usprawiedliwienie|usprawiedliwiony|usprawiedliwieni|usprawiedliwia)$/],
  ['grzech', /^(grzech|grzechu|grzechem|grzechy|grzechów|grzechom|grzechami|grzechach|grzeszyć|grzeszy|grzeszą|zgrzeszył|zgrzeszyli|grzesznik|grzesznika|grzesznicy|grzeszników|grzeszny|grzeszna|grzeszne)$/],
  ['modlitwa', /^(modlitwa|modlitwy|modlitwie|modlitwę|modlitwą|modlitw|modlitwach|modlić|modli|modlą|modlę|modlił|modlili|módl|módlcie)$/],
  ['świątynia', /^(świątynia|świątyni|świątynię|świątynią|świątyń|przybytek|przybytku)$/],
  ['nadzieja', /^(nadzieja|nadziei|nadzieję|nadzieją)$/],
  ['serce', /^(serce|serca|sercu|sercem|serc|sercom|sercami|sercach)$/],
  ['niebo', /^(niebo|nieba|niebu|niebem|niebie|niebiosa|niebios|niebiosach|niebiosom|niebieski|niebieska|niebieskie|niebieskiego|niebieskiej|niebieskim)$/],
  ['ziemia', /^(ziemia|ziemi|ziemię|ziemią|ziem|ziemski|ziemska|ziemskie|ziemskiego|ziemskich)$/],
  ['człowiek', /^(człowiek|człowieka|człowiekowi|człowiekiem|człowieku|ludzie|ludzi|ludziom|ludźmi|ludziach|ludzki|ludzka|ludzkie|ludzkiego|ludzkich)$/],
  ['syn', /^(syn|syna|synowi|synem|synu|synowie|synów|synom|synami|synach)$/],
  ['ojciec', /^(ojciec|ojca|ojcu|ojcem|ojcze|ojcowie|ojców|ojcom|ojcami|ojcach|ojcowski|ojcowskiego)$/],
  ['prorok', /^(prorok|proroka|prorokowi|prorokiem|proroku|prorocy|proroków|prorokom|prorokami|prorokować|prorokuje|proroctwo|proroctwa)$/],
  ['apostoł', /^(apostoł|apostoła|apostołowi|apostołem|apostołowie|apostołów|apostołom|apostołami)$/],
  ['uczeń', /^(uczeń|ucznia|uczniowi|uczniem|uczniowie|uczniów|uczniom|uczniami|uczniach)$/],
  ['zgromadzenie', /^(zgromadzenie|zgromadzenia|zgromadzeniu|zgromadzeniem|zgromadzeń|kościół|kościoła|kościołowi|kościołem|kościele|kościoły|kościołów|zbór|zboru)$/],
  ['krzyż', /^(krzyż|krzyża|krzyżowi|krzyżem|krzyżu|ukrzyżować|ukrzyżował|ukrzyżowali|ukrzyżowany|ukrzyżowanego)$/],
  ['krew', /^(krew|krwi|krwią)$/],
  ['ofiara', /^(ofiara|ofiary|ofierze|ofiarę|ofiarą|ofiar|ofiarami|ofiarach|ofiarować|ofiarował|ofiaruje|ofiarują)$/],
  ['baranek', /^(baranek|baranka|barankowi|barankiem|baranku|baranki|baranków)$/],
  ['pasterz', /^(pasterz|pasterza|pasterzowi|pasterzem|pasterzu|pasterze|pasterzy|pasterzom|paść|pasie)$/],
  ['chwała', /^(chwała|chwały|chwale|chwałę|chwałą|chwalić|chwali|chwalą|chwalcie|uwielbiać|uwielbia|uwielbienie)$/],
  ['święty', /^(święty|święta|święte|świętego|świętej|świętym|świętych|świętemu|święci|świętość|świętości|uświęcenie|uświęca|uświęcony|poświęcić|poświęcony)$/],
  ['szabat', /^(szabat|szabatu|szabatowi|szabatem|szabacie|szabaty|szabatów|szabatach)$/],
  ['prawo', /^(prawo|prawa|prawu|prawem|prawie|praw|prawy|prawa|prawe|prawość|prawości)$/],
  ['przykazanie', /^(przykazanie|przykazania|przykazaniu|przykazaniem|przykazań|przykazaniom|przykazaniami|przykazaniach|przykazał)$/],
  ['błogosławieństwo', /^(błogosławieństwo|błogosławieństwa|błogosławieństw|błogosławić|błogosławi|błogosławił|błogosławiony|błogosławiona|błogosławieni|błogosławieni)$/],
  ['mądrość', /^(mądrość|mądrości|mądrością|mądry|mądra|mądre|mądrego|mądrych|mędrcy|mędrców)$/],
  ['radość', /^(radość|radości|radością|radować|raduje|radują|raduj|radujcie|radosny|radosna|radosne)$/],
  ['miłosierdzie', /^(miłosierdzie|miłosierdzia|miłosierdziu|miłosierdziem|miłosierny|miłosierna|miłosierne|zmiłuj|zmiłował|zmiłuje)$/],
  ['ewangelia', /^(ewangelia|ewangelii|ewangelię|ewangelią|dobra)$/],
  ['zmartwychwstanie', /^(zmartwychwstanie|zmartwychwstania|zmartwychwstaniu|zmartwychwstał|zmartwychwstać|zmartwychwstanie)$/],
  ['anioł', /^(anioł|anioła|aniołowi|aniołem|aniołowie|aniołów|aniołom|aniołami|anielski)$/],
  ['woda', /^(woda|wody|wodzie|wodę|wodą|wód|wodami|wodach)$/],
  ['ogień', /^(ogień|ognia|ogniowi|ogniem|ogniu|ognisty|ognista|ogniste)$/],
  ['droga', /^(droga|drogi|drodze|drogę|drogą|dróg|drogami|drogach)$/],
  ['dom', /^(dom|domu|domowi|domem|domy|domów|domom|domami|domach)$/],
  ['lud', /^(lud|ludu|ludowi|ludem|ludy|ludów|ludom|ludami|naród|narodu|narody|narodów|narodom|narodami|narodach)$/],
  ['izrael', /^(izrael|izraela|izraelowi|izraelem|izraelu|izraelita|izraelici|izraelitów|izraelski|izraelskiego)$/],
  ['juda', /^(juda|judy|judzie|judę|judą|judea|judei|judejczycy|judejczyków|żyd|żyda|żydzi|żydów)$/],
  ['jerozolima', /^(jerozolima|jerozolimy|jerozolimie|jerozolimę|jerozolimą|jeruzalem)$/],
  ['dawid', /^(dawid|dawida|dawidowi|dawidem|dawidzie|dawidowy)$/],
  ['mojżesz', /^(mojżesz|mojżesza|mojżeszowi|mojżeszem|mojżeszu)$/],
  ['abraham', /^(abraham|abrahama|abrahamowi|abrahamem|abrahamie|abram|abrama)$/],
  ['piotr', /^(piotr|piotra|piotrowi|piotrem|piotrze|kefas|kefasa)$/],
  ['paweł', /^(paweł|pawła|pawłowi|pawłem|pawle|szaweł|szawła)$/],
  ['jan', /^(jan|jana|janowi|janem|janie)$/],
];

const POLISH_SUFFIXES = [
  'ościami', 'ościach', 'ościom', 'owości', 'owanie', 'owania', 'owaniu', 'owaniem',
  'iciela', 'icieli', 'iciel', 'stwa', 'stwo', 'stwu', 'stwem', 'stwie', 'stw',
  'ością', 'ości', 'ość', 'ami', 'ach', 'ego', 'emu', 'owi', 'iem', 'iej',
  'ych', 'ymi', 'owej', 'owym', 'owy', 'owa', 'owe', 'ący', 'ąca', 'ące', 'ących',
  'ali', 'ała', 'ało', 'ał', 'eli', 'iła', 'ił', 'yła', 'ył', 'ać', 'ić', 'yć', 'eć',
  'ów', 'om', 'em', 'ie', 'iu', 'ią', 'ię', 'ej', 'ym', 'ą', 'ę', 'a', 'e', 'i', 'o', 'u', 'y',
];

function computePolishLemma(word) {
  for (const [lemma, rx] of THEOLOGICAL_LEMMAS) {
    if (rx.test(word)) return lemma;
  }
  if (word.length <= 4) return word;
  for (const suf of POLISH_SUFFIXES) {
    if (word.endsWith(suf) && word.length - suf.length >= 4) {
      return word.slice(0, word.length - suf.length);
    }
  }
  return word;
}

function normalizeStrongCode(raw) {
  if (!raw) return null;
  const m = String(raw).trim().toUpperCase().match(/^([GH])0*(\d+)/);
  if (!m) return null;
  const num = parseInt(m[2], 10);
  if (!Number.isFinite(num) || num <= 0) return null;
  return `${m[1]}${String(num).padStart(4, '0')}`;
}

function getStrongBucket(code) {
  const prefix = code[0];
  const num = parseInt(code.slice(1), 10);
  const bucket = Math.floor(num / 1000);
  return `${prefix}${bucket}`;
}

function sampleVersesEvenly(verses, maxLen) {
  if (verses.length <= maxLen) return verses;
  const out = [];
  const step = verses.length / maxLen;
  for (let i = 0; i < maxLen; i++) {
    out.push(verses[Math.floor(i * step)]);
  }
  return out;
}

function tokenizePolish(text) {
  const raw = String(text || '').toLowerCase();
  const matches = raw.match(/[a-ząćęłńóśźż]{2,}/g);
  return matches || [];
}

function cleanShortGloss(str) {
  if (!str) return '';
  return String(str).replace(/\s+/g, ' ').trim().slice(0, 120);
}

function cleanDefinition(str) {
  if (!str) return '';
  return String(str).replace(/\s+/g, ' ').trim().slice(0, 420);
}

function mapPosCode(pos) {
  const s = String(pos || '').toLowerCase();
  if (!s) return 'other';
  if (s.includes('czasownik') || s.includes(':v') || s.startsWith('v-') || s.includes('verb')) return 'verb';
  if (s.includes('rzeczownik') || s.includes(':n-') || s.startsWith('n-') || s.includes('noun') || s.includes('imię własne') || s.includes('n:n-')) return 'noun';
  if (s.includes('przymiotnik') || s.includes(':a') || s.includes('adj')) return 'adj';
  if (s.includes('przysłówek') || s.includes('adv')) return 'adv';
  if (s.includes('przyimek') || s.includes('prep')) return 'prep';
  if (s.includes('zaimek') || s.includes('pron')) return 'pron';
  if (s.includes('spójnik') || s.includes('conj')) return 'conj';
  return 'other';
}

// Curated extended biblical people & places for rich Concordance Type 8 (Imion i miejsc)
const EXTRA_ENTITIES = [
  { id: 'person-adam', type: 'person', namePl: 'Adam', nameEn: 'Adam', original: 'אָדָם / Ἀδάμ', strong: 'H0121 / G0076', role: 'Pierwszy człowiek', era: 'Stworzenie', patterns: ['adam', 'adama', 'adamowi', 'adamem'], description: 'Pierwszy człowiek stworzony na obraz Boga; głowa rodzaju ludzkiego, zestawiany przez Pawła z Chrystusem jako „ostatnim Adamem”.' },
  { id: 'person-eve', type: 'person', namePl: 'Ewa', nameEn: 'Eve', original: 'חַוָּה / Εὕα', strong: 'H2332 / G2096', role: 'Matka wszystkich żyjących', era: 'Stworzenie', patterns: ['ewa', 'ewy', 'ewie', 'ewę', 'ewą'], description: 'Pierwsza kobieta, żona Adama i matka wszystkich żyjących (Rdz 3:20).' },
  { id: 'person-noah', type: 'person', namePl: 'Noe', nameEn: 'Noah', original: 'נֹחַ / Νῶε', strong: 'H5146 / G3575', role: 'Sprawiedliwy budowniczy arki', era: 'Potop', patterns: ['noe', 'noego', 'noemu', 'noem'], description: 'Sprawiedliwy mąż, z którym Bóg zawarł przymierze tęczy po potopie (Rdz 6–9; Hbr 11:7).' },
  { id: 'person-sarah', type: 'person', namePl: 'Sara (Saraj)', nameEn: 'Sarah', original: 'שָׂרָה / Σάρρα', strong: 'H8283 / G4564', role: 'Matka narodów, żona Abrahama', era: 'Patriarchowie', patterns: ['sara', 'sary', 'sarze', 'sarę', 'sarą', 'saraj'], description: 'Żona Abrahama i matka Izaaka, synka obietnicy (Rdz 17–21; Hbr 11:11).' },
  { id: 'person-isaac', type: 'person', namePl: 'Izaak', nameEn: 'Isaac', original: 'יִצְחָק / Ἰσαάκ', strong: 'H3327 / G2464', role: 'Patriarcha, syn obietnicy', era: 'Patriarchowie', patterns: ['izaak', 'izaaka', 'izaakowi', 'izaakiem', 'izaaku'], description: 'Syn Abrahama i Sary, dziedzic przymierza, ojciec Jakuba i Ezawa.' },
  { id: 'person-jacob', type: 'person', namePl: 'Jakub (Izrael)', nameEn: 'Jacob / Israel', original: 'יַעֲקֹב / Ἰακώβ', strong: 'H3290 / G2384', role: 'Patriarcha, ojciec 12 pokoleń', era: 'Patriarchowie', patterns: ['jakub', 'jakuba', 'jakubowi', 'jakubem', 'jakubie'], description: 'Syn Izaaka i Rebeki, nazwany Izraelem po walce nad potokiem Jabbok; ojciec dwunastu pokoleń.' },
  { id: 'person-joseph', type: 'person', namePl: 'Józef (syn Jakuba)', nameEn: 'Joseph', original: 'יוֹסֵף / Ἰωσήφ', strong: 'H3130 / G2501', role: 'Rządca Egiptu, syn Jakuba', era: 'Patriarchowie', patterns: ['józef', 'józefa', 'józefowi', 'józefem', 'józefie'], description: 'Syn Jakuba i Racheli sprzedany do Egiptu, użyty przez Boga do ocalenia rodziny przed głodem (Rdz 37–50).' },
  { id: 'person-aaron', type: 'person', namePl: 'Aaron', nameEn: 'Aaron', original: 'אַהֲרֹן / Ἀαρών', strong: 'H0175 / G0002', role: 'Pierwszy arcykapłan Izraela', era: 'Wyjście i Pustynia', patterns: ['aaron', 'aarona', 'aaronowi', 'aaronem', 'aaronie'], description: 'Starszy brat Mojżesza z pokolenia Lewiego, pierwszy arcykapłan Izraela.' },
  { id: 'person-joshua', type: 'person', namePl: 'Jozue', nameEn: 'Joshua', original: 'יְהוֹשֻׁעַ / Ἰησοῦς', strong: 'H3091 / G2424', role: 'Następca Mojżesza, wódz Izraela', era: 'Ziemia Obiecana', patterns: ['jozue', 'jozuego', 'jozuemu', 'jozuem'], description: 'Syn Nuna, wierny sługa Mojżesza, który wprowadził Izrael do Ziemi Obiecanej.' },
  { id: 'person-ruth', type: 'person', namePl: 'Rut', nameEn: 'Ruth', original: 'רוּת / Ῥούθ', strong: 'H7327 / G4503', role: 'Moabitka, prababka Dawida', era: 'Sędziowie', patterns: ['rut'], description: 'Wierna Moabitka, żona Booza, prababka króla Dawida i przodkini Jezusa (Mt 1:5).' },
  { id: 'person-samuel', type: 'person', namePl: 'Samuel', nameEn: 'Samuel', original: 'שְׁמוּאֵל / Σαμουήλ', strong: 'H8050 / G4545', role: 'Prorok i ostatni sędzia', era: 'Sędziowie / Monarchia', patterns: ['samuel', 'samuela', 'samuelowi', 'samuelem', 'samuelu'], description: 'Syn Anny oddany na służbę Bogu; prorok, który namaścił Saula i Dawida na królów Izraela.' },
  { id: 'person-saul', type: 'person', namePl: 'Saul (król)', nameEn: 'King Saul', original: 'שָׁאוּל / Σαούλ', strong: 'H7586 / G4549', role: 'Pierwszy król Izraela', era: 'Zjednoczone Królestwo', patterns: ['saul', 'saula', 'saulowi', 'saulem', 'saulu'], description: 'Syn Kisza z pokolenia Beniamina, pierwszy namaszczony król Izraela.' },
  { id: 'person-solomon', type: 'person', namePl: 'Salomon', nameEn: 'Solomon', original: 'שְׁלֹמֹה / Σολομών', strong: 'H8010 / G4672', role: 'Król Izraela, budowniczy Świątyni', era: 'Zjednoczone Królestwo', patterns: ['salomon', 'salomona', 'salomonowi', 'salomonem', 'salomonie'], description: 'Syn Dawida i Batszeby, słynący z Bożej mądrości, budowniczy pierwszej Świątyni w Jerozolimie.' },
  { id: 'person-elijah', type: 'person', namePl: 'Eliasz', nameEn: 'Elijah', original: 'אֵלִיָּהוּ / Ἠλίας', strong: 'H0452 / G2243', role: 'Prorok z Tiszbe', era: 'Podzielone Królestwo', patterns: ['eliasz', 'eliasza', 'eliaszowi', 'eliaszem', 'eliaszu'], description: 'Prorok walczący z kultem Baala (góra Karmel), wzięty żywcem do nieba w ognistym rydwanie.' },
  { id: 'person-elisha', type: 'person', namePl: 'Elizeusz', nameEn: 'Elisha', original: 'אֱלִישָׁע / Ἐλισαῖος', strong: 'H0477 / G1666', role: 'Prorok, następca Eliasza', era: 'Podzielone Królestwo', patterns: ['elizeusz', 'elizeusza', 'elizeuszowi', 'elizeuszem'], description: 'Uczeń i następca proroka Eliasza, który otrzymał podwójną miarę jego ducha.' },
  { id: 'person-isaiah', type: 'person', namePl: 'Izajasz', nameEn: 'Isaiah', original: 'יְשַׁעְיָהוּ / Ἠσαΐας', strong: 'H3470 / G2268', role: 'Prorok w Jerozolimie', era: 'Podzielone Królestwo', patterns: ['izajasz', 'izajasza', 'izajaszowi', 'izajaszem'], description: 'Wielki prorok Judy, autor proroctw o Emmanuelu i Cierpiącym Słudze Pańskim (Iz 53).' },
  { id: 'person-jeremiah', type: 'person', namePl: 'Jeremiasz', nameEn: 'Jeremiah', original: 'יִרְמְיָהוּ / Ἰερεμίας', strong: 'H3414 / G2408', role: 'Prorok Nowego Przymierza', era: 'Niewola Babilońska', patterns: ['jeremiasz', 'jeremiasza', 'jeremiaszowi', 'jeremiaszem'], description: 'Prorok z Anatot wzywający Judę do opamiętania, zwiastun Nowego Przymierza (Jr 31:31).' },
  { id: 'person-ezekiel', type: 'person', namePl: 'Ezechiel', nameEn: 'Ezekiel', original: 'יְחֶזְקֵאל', strong: 'H3168', role: 'Kapłan i prorok na wygnaniu', era: 'Niewola Babilońska', patterns: ['ezechiel', 'ezechiela', 'ezechielowi', 'ezechiela'], description: 'Prorok posłany do wygnańców nad rzeką Kebar; autor wizji doliny suchych kości i nowego serca.' },
  { id: 'person-daniel', type: 'person', namePl: 'Daniel', nameEn: 'Daniel', original: 'דָּנִיֵּאל / Δανιήλ', strong: 'H1840 / G1158', role: 'Prorok w Babilonie i Persji', era: 'Niewola Babilońska', patterns: ['daniel', 'daniela', 'danielowi', 'danielem', 'danielu'], description: 'Wierny mąż Boży na dworze babilońskim i perskim, odbiorca kluczowych proroctw apokaliptycznych.' },
  { id: 'person-job', type: 'person', namePl: 'Hiob', nameEn: 'Job', original: 'אִיּוֹב / Ἰώβ', strong: 'H0347 / G2492', role: 'Sprawiedliwy z ziemi Uc', era: 'Patriarchowie', patterns: ['hiob', 'hioba', 'hiobowi', 'hiobem', 'hiobie'], description: 'Mąż nienaganny i bogobojny, wzór wytrwałości w próbie cierpienia (Jk 5:11).' },
  { id: 'person-esther', type: 'person', namePl: 'Estera (Hadassa)', nameEn: 'Esther', original: 'אֶסְתֵּר', strong: 'H0635', role: 'Królowa Persji', era: 'Po wygnaniu', patterns: ['estera', 'estery', 'esterze', 'esterę', 'esterą'], description: 'Żydowska królowa w Suzie, która z odwagą wstawiła się za ocaleniem swojego ludu.' },
  { id: 'person-john', type: 'person', namePl: 'Jan (Chrzciciel i Apostoł)', nameEn: 'John', original: 'Ἰωάννης', strong: 'G2491', role: 'Prorok / Apostoł i Ewangelista', era: 'Nowy Testament', patterns: ['jan', 'jana', 'janowi', 'janem', 'janie'], description: 'Imię dwóch kluczowych postaci NT: Jana Chrzciciela (poprzednika Mesjasza) oraz Jana Apostoła, autora Ewangelii, trzech listów i Apokalipsy.' },
  { id: 'person-timothy', type: 'person', namePl: 'Tymoteusz', nameEn: 'Timothy', original: 'Τιμόθεος', strong: 'G5095', role: 'Współpracownik Pawła, pasterz', era: 'Wczesny Kościół', patterns: ['tymoteusz', 'tymoteusza', 'tymoteuszowi', 'tymoteuszem', 'tymoteuszu'], description: 'Duchowy syn apostoła Pawła, adresat dwóch listów pasterskich, sługa zboru w Efezie.' },
  { id: 'person-barnabas', type: 'person', namePl: 'Barnaba', nameEn: 'Barnabas', original: 'Βαρνάβας', strong: 'G0921', role: 'Syn Pocieszenia, misjonarz', era: 'Wczesny Kościół', patterns: ['barnaba', 'barnaby', 'barnabie', 'barnabę', 'barnabą'], description: 'Lewita z Cypru, pierwszy towarzysz misyjny Pawła, znany z zachęty i hojności.' },
  { id: 'place-egypt', type: 'place', namePl: 'Egipt', nameEn: 'Egypt', original: 'מִצְרַיִם / Αἴγυπτος', strong: 'H4714 / G0125', placeType: 'country', lat: 30.0444, lon: 31.2357, patterns: ['egipt', 'egiptu', 'egiptowi', 'egiptem', 'egipcie', 'egipski', 'egipskiej', 'egipcjanie'], description: 'Kraj nad Nilem, miejsce pobytu i wyjścia Izraela pod wodzą Mojżesza oraz schronienia Świętej Rodziny.' },
  { id: 'place-babylon', type: 'place', namePl: 'Babilon', nameEn: 'Babylon', original: 'בָּבֶל / Βαβυλών', strong: 'H0894 / G0897', placeType: 'city', lat: 32.5364, lon: 44.4208, patterns: ['babilon', 'babilonu', 'babilonem', 'babilonie', 'babiloński', 'babilońskiego'], description: 'Stolica imperium nad Eufratem, miejsce wygnania Judy oraz symboliczny obraz buntu przeciw Bogu w Apokalipsie.' },
  { id: 'place-israel', type: 'place', namePl: 'Izrael', nameEn: 'Israel', original: 'יִשְׂרָאֵל / Ἰσραήλ', strong: 'H3478 / G2474', placeType: 'region', lat: 31.95, lon: 35.2, patterns: ['izrael', 'izraela', 'izraelowi', 'izraelem', 'izraelu', 'izraelski', 'izraelici', 'izraelitów'], description: 'Lud przymierza wywodzący się od patriarchy Jakuba oraz ziemia obiecana przez Boga.' },
  { id: 'place-judah', type: 'place', namePl: 'Juda / Judea', nameEn: 'Judah / Judea', original: 'יְהוּדָה / Ἰουδαία', strong: 'H3063 / G2449', placeType: 'region', lat: 31.55, lon: 35.1, patterns: ['juda', 'judy', 'judzie', 'judę', 'judea', 'judei', 'judeę'], description: 'Pokolenie i południowe królestwo ze stolicą w Jerozolimie; linia królewska Dawida i Mesjasza.' },
  { id: 'place-zion', type: 'place', namePl: 'Syjon', nameEn: 'Zion', original: 'צִיּוֹן / Σιών', strong: 'H6726 / G4622', placeType: 'mountain', lat: 31.7717, lon: 35.2292, patterns: ['syjon', 'syjonu', 'syjonie', 'syjonem', 'syjonowi'], description: 'Wzgórze w Jerozolimie (Miasto Dawida), poetycki i prorocki symbol Bożego zamieszkania pośród Jego ludu.' },
  { id: 'place-galilee', type: 'place', namePl: 'Galilea', nameEn: 'Galilee', original: 'גָּלִיל / Γαλιλαία', strong: 'H1551 / G1056', placeType: 'region', lat: 32.8, lon: 35.5, patterns: ['galilea', 'galilei', 'galileę', 'galileą', 'galilejski', 'galilejskiego'], description: 'Północna kraina Izraela, główny obszar nauczania, uzdrowień i powołania uczniów przez Jezusa.' },
  { id: 'place-samaria', type: 'place', namePl: 'Samaria', nameEn: 'Samaria', original: 'שֹׁמְרוֹן / Σαμάρεια', strong: 'H8111 / G4540', placeType: 'region', lat: 32.276, lon: 35.195, patterns: ['samaria', 'samarii', 'samarię', 'samarią', 'samarytanin', 'samarytanka', 'samarytanie'], description: 'Historyczna stolica północnego królestwa oraz kraina między Judeą a Galileą (J 4; Dz 8).' },
  { id: 'place-canaan', type: 'place', namePl: 'Kanaan', nameEn: 'Canaan', original: 'כְּנַעַן / Χαναάν', strong: 'H3667 / G5477', placeType: 'region', lat: 32.0, lon: 35.25, patterns: ['kanaan', 'kanaanu', 'kanaanie', 'kananejczyków'], description: 'Starożytna nazwa Ziemi Obiecanej danej potomstwu Abrahama, Izaaka i Jakuba.' },
  { id: 'place-damascus', type: 'place', namePl: 'Damaszek', nameEn: 'Damascus', original: 'דַּמֶּשֶׂק / Δαμασκός', strong: 'H1834 / G1154', placeType: 'city', lat: 33.5138, lon: 36.2765, patterns: ['damaszek', 'damaszku', 'damaszkiem'], description: 'Starożytna stolica Aramu/Syrii; w drodze do Damaszku Szaweł z Tarsu spotkał zmartwychwstałego Jezusa.' },
  { id: 'place-rome', type: 'place', namePl: 'Rzym', nameEn: 'Rome', original: 'Ῥώμη', strong: 'G4516', placeType: 'city', lat: 41.9028, lon: 12.4964, patterns: ['rzym', 'rzymu', 'rzymie', 'rzymem', 'rzymian', 'rzymianie'], description: 'Stolica Cesarstwa Rzymskiego, adresat Listu do Rzymian i miejsce ostatniego świadectwa Pawła.' },
  { id: 'place-ephesus', type: 'place', namePl: 'Efez', nameEn: 'Ephesus', original: 'Ἔφεσος', strong: 'G2181', placeType: 'city', lat: 37.939, lon: 27.341, patterns: ['efez', 'efezu', 'efezie', 'efezem', 'efezjan'], description: 'Ważny ośrodek misyjny w Azji Mniejszej, adresat Listu do Efezjan i pierwszego listu w Apokalipsie (Obj 2:1–7).' },
  { id: 'place-corinth', type: 'place', namePl: 'Korynt', nameEn: 'Corinth', original: 'Κόρινθος', strong: 'G2882', placeType: 'city', lat: 37.906, lon: 22.880, patterns: ['korynt', 'koryntu', 'koryncie', 'koryntem', 'koryntian'], description: 'Portowe miasto w Achai, gdzie Paweł założył liczny zbór i skierował do niego dwa obszerne listy.' },
  { id: 'place-jericho', type: 'place', namePl: 'Jerycho', nameEn: 'Jericho', original: 'יְרִיחוֹ / Ἰεριχώ', strong: 'H3405 / G2410', placeType: 'city', lat: 31.861, lon: 35.461, patterns: ['jerycho', 'jerycha', 'jerychu', 'jerychem'], description: 'Jedno z najstarszych miast świata w dolinie Jordanu; zdobyte przez Jozuego, odwiedzane przez Jezusa (Zacheusz, Bartymeusz).' },
];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeJson(filePath, data) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(data), 'utf8');
}

function main() {
  const startedAt = Date.now();
  console.log('[BCC Study Stage 1] Starting static dataset build...');

  const booksFile = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'bcc', 'books.json'), 'utf8'));
  const booksList = booksFile.books || [];

  // Clean output directory to avoid stale shards
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  ensureDir(TEXT_PACK_DIR);
  ensureDir(PL_DIR);
  ensureDir(STRONG_DIR);

  const bookCatalog = [];
  const plWords = new Map(); // word -> { c, l, bc: {}, v: [] }
  const textPackIndex = new Map(); // bookId -> { ch: { "1": { "1": text } } }

  let totalBccChapters = 0;
  let totalBccVerses = 0;
  let totalUbgChapters = 0;

  for (const book of booksList) {
    const bookId = book.bookId;
    const publicSlug = PUBLIC_SLUG_OVERRIDES[bookId] || book.slug;
    const publicDir = path.join(ROOT, 'biblia-christian-culture', publicSlug);
    if (!fs.existsSync(publicDir)) {
      throw new Error(`Public directory missing for ${bookId}: ${publicDir}`);
    }

    const chDir = path.join(ROOT, 'data', 'bcc', 'chapters', bookId);
    const chFiles = fs.readdirSync(chDir)
      .filter((f) => /^\d+\.json$/.test(f))
      .sort((a, b) => parseInt(a, 10) - parseInt(b, 10));

    const chaptersMap = {};
    let bookVerseCount = 0;
    let shortAbbrev = bookId;

    for (const chFile of chFiles) {
      const chJson = JSON.parse(fs.readFileSync(path.join(chDir, chFile), 'utf8'));
      const chNum = Number(chJson.chapter || parseInt(chFile, 10));
      if (chNum === 1 && chJson.shortRef) {
        shortAbbrev = String(chJson.shortRef).replace(/\s+\d+$/, '').trim();
      }

      const ubgPath = path.join(ROOT, 'data', 'bible', 'ubg-2025', `${bookId}-${String(chNum).padStart(3, '0')}.json`);
      if (fs.existsSync(ubgPath)) totalUbgChapters += 1;

      const vMap = {};
      const verses = Array.isArray(chJson.verses) ? chJson.verses : [];
      for (const v of verses) {
        const vNum = Number(v.number);
        const text = String(v.text || '').trim();
        if (!vNum || !text) continue;
        vMap[String(vNum)] = text;
        bookVerseCount += 1;
        totalBccVerses += 1;

        const ref = `${bookId}.${chNum}.${vNum}`;
        const tokens = tokenizePolish(text);
        const seenInVerse = new Set();
        for (const tok of tokens) {
          let entry = plWords.get(tok);
          if (!entry) {
            entry = { c: 0, l: computePolishLemma(tok), bc: {}, v: [] };
            plWords.set(tok, entry);
          }
          entry.c += 1;
          entry.bc[bookId] = (entry.bc[bookId] || 0) + 1;
          if (!seenInVerse.has(tok)) {
            seenInVerse.add(tok);
            entry.v.push(ref);
          }
        }
      }
      chaptersMap[String(chNum)] = vMap;
      totalBccChapters += 1;
    }

    const pack = {
      id: bookId,
      slug: publicSlug,
      name: book.name,
      short: shortAbbrev,
      t: book.testament,
      ch: chaptersMap,
    };
    writeJson(path.join(TEXT_PACK_DIR, `${bookId}.json`), pack);
    textPackIndex.set(bookId, pack);

    bookCatalog.push({
      id: bookId,
      order: book.order,
      slug: publicSlug,
      name: book.name,
      short: shortAbbrev,
      t: book.testament,
      ch: chFiles.length,
      v: bookVerseCount,
    });
  }

  console.log(`[BCC Study Stage 1] Built 66 text packs: ${totalBccChapters} chapters, ${totalBccVerses} BCC verses, ${plWords.size} unique PL words.`);

  // Write Polish Concordance Shards (a..z + 0)
  const plBuckets = new Map();
  for (const [word, entry] of plWords.entries()) {
    const key = getPlShardKey(word);
    if (!plBuckets.has(key)) plBuckets.set(key, []);
    plBuckets.get(key).push([word, entry]);
  }

  const plShardSummary = {};
  const MAX_PL_VERSES = 450;
  for (const [shardKey, items] of [...plBuckets.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    items.sort((a, b) => a[0].localeCompare(b[0], 'pl'));
    const wordsObj = {};
    const lemmasObj = {};
    for (const [word, entry] of items) {
      wordsObj[word] = {
        c: entry.c,
        l: entry.l,
        bc: entry.bc,
        v: sampleVersesEvenly(entry.v, MAX_PL_VERSES),
      };
      if (!lemmasObj[entry.l]) lemmasObj[entry.l] = [];
      lemmasObj[entry.l].push(word);
    }
    // Keep only multi-form lemmas in lemmasObj (singletons are already in wordsObj)
    const compactLemmas = {};
    for (const [lem, forms] of Object.entries(lemmasObj)) {
      if (forms.length >= 2) compactLemmas[lem] = forms;
    }
    writeJson(path.join(PL_DIR, `${shardKey}.json`), {
      shard: shardKey,
      count: items.length,
      words: wordsObj,
      lemmas: compactLemmas,
    });
    plShardSummary[shardKey] = {
      count: items.length,
      top: [...items]
        .filter(([w]) => w.length >= 4)
        .sort((a, b) => b[1].c - a[1].c)
        .slice(0, 12)
        .map(([w, e]) => [w, e.c]),
    };
  }
  console.log(`[BCC Study Stage 1] Wrote ${plBuckets.size} PL concordance shards.`);

  // Build Strong's / Hebrew / Greek Concordance from interlinear data + Lexicon G/H + glosy-pl
  const lexG = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'bible', 'lexicon', 'G.json'), 'utf8'));
  const lexH = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'bible', 'lexicon', 'H.json'), 'utf8'));
  const glosyPl = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'bible', 'glosy-pl.json'), 'utf8'));

  const strongMap = new Map(); // normalizedCode -> { o, t, l, p, pc, g, d, e, c, bc, v, mMap }
  function seedLexicon(lexObj) {
    for (const [rawCode, item] of Object.entries(lexObj)) {
      const code = normalizeStrongCode(rawCode || item.strong);
      if (!code) continue;
      if (strongMap.has(code)) continue;
      const polishGloss = cleanShortGloss(glosyPl[code] || '');
      const defPl = cleanDefinition(item.definitionPl || '');
      const kjvDef = cleanShortGloss(item.kjvDef || '');
      strongMap.set(code, {
        o: String(item.original || '').trim(),
        t: String(item.translit || '').trim(),
        l: String(item.original || '').trim(),
        p: String(item.partOfSpeech || '').trim(),
        pc: mapPosCode(item.partOfSpeech),
        g: polishGloss || kjvDef,
        d: defPl,
        e: kjvDef,
        c: 0,
        bc: {},
        v: [],
        mMap: new Map(),
      });
    }
  }
  seedLexicon(lexG);
  seedLexicon(lexH);

  let totalInterlinearVerses = 0;
  let totalInterlinearTokens = 0;
  const bibleDir = path.join(ROOT, 'data', 'bible');
  const interlinearFiles = fs.readdirSync(bibleDir)
    .filter((f) => /^[A-Z0-9]{3}_\d+\.json$/.test(f))
    .sort();

  for (const file of interlinearFiles) {
    const data = JSON.parse(fs.readFileSync(path.join(bibleDir, file), 'utf8'));
    const bookId = String(data.bookId || file.split('_')[0]).toUpperCase();
    const chNum = Number(data.chapter || parseInt(file.split('_')[1], 10));
    const verses = Array.isArray(data.verses) ? data.verses : [];

    for (const vObj of verses) {
      const vNum = Number(vObj.verse);
      const ref = `${bookId}.${chNum}.${vNum}`;
      const tokens = Array.isArray(vObj.interlinear) ? vObj.interlinear : [];
      if (tokens.length) totalInterlinearVerses += 1;
      const seenCodes = new Set();

      for (const tok of tokens) {
        totalInterlinearTokens += 1;
        const code = normalizeStrongCode(tok.strong);
        if (!code) continue;

        let entry = strongMap.get(code);
        if (!entry) {
          const polishGloss = cleanShortGloss(glosyPl[code] || tok.gloss || '');
          entry = {
            o: String(tok.lemma || tok.original || '').trim(),
            t: String(tok.translit || '').trim(),
            l: String(tok.lemma || tok.original || '').trim(),
            p: '',
            pc: mapPosCode(tok.morph),
            g: polishGloss,
            d: '',
            e: cleanShortGloss(tok.gloss || ''),
            c: 0,
            bc: {},
            v: [],
            mMap: new Map(),
          };
          strongMap.set(code, entry);
        }
        if (!entry.o && tok.original) entry.o = String(tok.original).trim();
        if (!entry.t && tok.translit) entry.t = String(tok.translit).trim();
        if (!entry.l && tok.lemma) entry.l = String(tok.lemma).trim();
        if (!entry.g && tok.gloss) entry.g = cleanShortGloss(tok.gloss);

        entry.c += 1;
        entry.bc[bookId] = (entry.bc[bookId] || 0) + 1;
        if (tok.morph) {
          const m = String(tok.morph).trim();
          entry.mMap.set(m, (entry.mMap.get(m) || 0) + 1);
        }
        if (!seenCodes.has(code)) {
          seenCodes.add(code);
          entry.v.push(ref);
        }
      }
    }
  }

  // Write Strong's bucket shards + compact strong-index.json
  const strongBuckets = new Map();
  const strongSearchRows = []; // [code, orig, translit, shortGloss, posCode, count]
  const MAX_STRONG_VERSES = 400;
  let uniqueStrongUsed = 0;

  for (const [code, entry] of [...strongMap.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    if (entry.c > 0) uniqueStrongUsed += 1;
    const bucket = getStrongBucket(code);
    if (!strongBuckets.has(bucket)) strongBuckets.set(bucket, {});
    const topMorphs = [...entry.mMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([m]) => m);

    strongBuckets.get(bucket)[code] = {
      o: entry.o,
      t: entry.t,
      l: entry.l,
      p: entry.p,
      pc: entry.pc,
      g: entry.g,
      d: entry.d,
      e: entry.e,
      c: entry.c,
      bc: entry.bc,
      m: topMorphs,
      v: sampleVersesEvenly(entry.v, MAX_STRONG_VERSES),
    };

    if (entry.c > 0 || glosyPl[code]) {
      strongSearchRows.push([
        code,
        entry.o,
        entry.t,
        (entry.g || entry.e || '').slice(0, 52),
        entry.pc,
        entry.c,
      ]);
    }
  }

  const strongShardSummary = {};
  for (const [bucket, obj] of [...strongBuckets.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    writeJson(path.join(STRONG_DIR, `${bucket}.json`), {
      bucket,
      count: Object.keys(obj).length,
      entries: obj,
    });
    strongShardSummary[bucket] = Object.keys(obj).length;
  }

  // Sort strongSearchRows by count desc so popular entries surface first
  strongSearchRows.sort((a, b) => b[5] - a[5] || a[0].localeCompare(b[0]));
  writeJson(path.join(OUT_DIR, 'concordance', 'strong-index.json'), {
    count: strongSearchRows.length,
    rows: strongSearchRows,
  });

  console.log(`[BCC Study Stage 1] Wrote ${strongBuckets.size} Strong shards (${strongMap.size} total entries, ${uniqueStrongUsed} used in corpus, ${totalInterlinearTokens} tokens).`);

  // Build Entities (Concordance Type 8: Imion i miejsc)
  const theoPeople = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'bible-scholar', 'theographic', 'people.json'), 'utf8'));
  const theoPlaces = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'bible-scholar', 'theographic', 'places.json'), 'utf8'));

  const entityMap = new Map();
  function defaultPatternsForName(namePl) {
    const base = String(namePl || '')
      .replace(/\([^)]*\)/g, '')
      .replace(/^(Apostoł|Król|Prorok|Rzeka|Góra|Jezioro|Morze|Miasto)\s+/i, '')
      .trim()
      .toLowerCase();
    const parts = base.split(/[\s,/]+/).filter((w) => w.length >= 3);
    const out = new Set();
    for (const p of parts) {
      out.add(p);
      if (p.endsWith('a') && p.length >= 4) {
        const stem = p.slice(0, -1);
        out.add(stem + 'y');
        out.add(stem + 'ę');
        out.add(stem + 'ą');
        out.add(stem + 'ie');
        out.add(stem + 'i');
      } else if (p.length >= 4) {
        out.add(p + 'a');
        out.add(p + 'u');
        out.add(p + 'owi');
        out.add(p + 'em');
        out.add(p + 'ie');
      }
    }
    return [...out];
  }

  for (const p of theoPeople) {
    entityMap.set(p.id, {
      id: p.id,
      type: 'person',
      namePl: p.namePl,
      nameEn: p.nameEn || '',
      original: p.original || '',
      strong: p.strong || '',
      role: p.role || '',
      era: p.era || '',
      description: p.description || '',
      keyRefs: Array.isArray(p.references) ? p.references : [],
      patterns: defaultPatternsForName(p.namePl),
    });
  }
  for (const pl of theoPlaces) {
    entityMap.set(pl.id, {
      id: pl.id,
      type: 'place',
      namePl: pl.namePl,
      nameEn: pl.nameEn || '',
      original: pl.original || '',
      strong: pl.strong || '',
      placeType: pl.type || 'place',
      lat: pl.lat ?? null,
      lon: pl.lon ?? null,
      description: pl.description || '',
      keyRefs: Array.isArray(pl.references) ? pl.references : [],
      patterns: defaultPatternsForName(pl.namePl),
    });
  }
  for (const ex of EXTRA_ENTITIES) {
    if (!entityMap.has(ex.id)) {
      entityMap.set(ex.id, ex);
    }
  }

  // Enrich every entity with exact BCC word hits & Strong's hits
  const entitiesOut = [];
  for (const ent of entityMap.values()) {
    const bc = {};
    const verseSet = new Set();
    let totalCount = 0;

    // 1. Match via Strong's codes if provided
    const strongCodes = String(ent.strong || '')
      .split(/[/,\s]+/)
      .map(normalizeStrongCode)
      .filter(Boolean);

    // 2. Match via Polish patterns in plWords
    const matchedForms = new Set();
    for (const pat of (ent.patterns || [])) {
      const entry = plWords.get(pat);
      if (entry) {
        matchedForms.add(pat);
        totalCount += entry.c;
        for (const [bId, cnt] of Object.entries(entry.bc)) {
          bc[bId] = (bc[bId] || 0) + cnt;
        }
        for (const vRef of entry.v) verseSet.add(vRef);
      }
    }

    // Fallback to Strong's counts if Polish word didn't match (e.g. variant spelling)
    if (totalCount === 0 && strongCodes.length > 0) {
      for (const sc of strongCodes) {
        const se = strongMap.get(sc);
        if (se && se.c > 0) {
          totalCount += se.c;
          for (const [bId, cnt] of Object.entries(se.bc)) {
            bc[bId] = (bc[bId] || 0) + cnt;
          }
          for (const vRef of se.v) verseSet.add(vRef);
        }
      }
    }

    const sortedVerses = [...verseSet];
    entitiesOut.push({
      id: ent.id,
      type: ent.type,
      namePl: ent.namePl,
      nameEn: ent.nameEn || '',
      original: ent.original || '',
      strong: ent.strong || '',
      role: ent.role || ent.placeType || '',
      era: ent.era || '',
      lat: ent.lat ?? null,
      lon: ent.lon ?? null,
      description: ent.description || '',
      keyRefs: ent.keyRefs || [],
      c: totalCount,
      bc,
      v: sampleVersesEvenly(sortedVerses, 250),
    });
  }

  entitiesOut.sort((a, b) => b.c - a.c || a.namePl.localeCompare(b.namePl, 'pl'));
  writeJson(path.join(OUT_DIR, 'concordance', 'entities.json'), {
    count: entitiesOut.length,
    entities: entitiesOut,
  });

  // Read xrefs summary
  const xrefIndexPath = path.join(ROOT, 'data', 'bible-scholar', 'xrefs', 'index.json');
  const xrefIndex = fs.existsSync(xrefIndexPath) ? JSON.parse(fs.readFileSync(xrefIndexPath, 'utf8')) : { totalEdges: 344799 };

  // Write meta.json
  const meta = {
    schemaVersion: '1.0.0',
    stage: 'etap-1-fundament',
    generatedAt: new Date().toISOString(),
    stats: {
      books: bookCatalog.length,
      chapters: totalBccChapters,
      bccVerses: totalBccVerses,
      ubgChapters: totalUbgChapters,
      interlinearVerses: totalInterlinearVerses,
      interlinearTokens: totalInterlinearTokens,
      xrefEdges: Number(xrefIndex.totalEdges || 344799),
      lexiconG: Object.keys(lexG).length,
      lexiconH: Object.keys(lexH).length,
      lexiconTotal: Object.keys(lexG).length + Object.keys(lexH).length,
      glosyPl: Object.keys(glosyPl).length,
      uniqueWordsPl: plWords.size,
      uniqueStrongUsed,
      entities: entitiesOut.length,
    },
    books: bookCatalog,
    plShards: plShardSummary,
    strongShards: strongShardSummary,
    provenanceLevels: [
      { id: 'source', label: 'Poziom 1 · Tekst źródłowy', desc: 'Kanon 66 ksiąg: WLC/OSHB (hebrajski ST), SBLGNT/STEPBible (grecki NT) oraz przekłady BCC PL i UBG-2025.' },
      { id: 'linguistic', label: 'Poziom 2 · Analiza językowa', desc: 'Konkordancja (8 typów), numeracja Stronga, morfologia i leksykony (20 194 haseł) — wsparcie lektury, nie zamiennik kontekstu.' },
      { id: 'context', label: 'Poziom 3 · Kontekst i powiązania', desc: '344 799 odsyłaczy biblijnych (OpenBible), postaci i miejsca (Theographic) — Pismo wyjaśniane przez Pismo.' },
      { id: 'interpretation', label: 'Poziom 4 · Interpretacja i studium', desc: 'Opracowania redakcyjne (np. seria „Słowo po Słowie”) — wyraźnie oddzielone od tekstu natchnionego.' },
      { id: 'reflection', label: 'Poziom 5 · Refleksja i notatki — NIE-PISMO', desc: 'Twoje prywatne notatki, podkreślenia i Dziennik Studium Indukcyjnego (przechowywane wyłącznie lokalnie w przeglądarce).' },
    ],
    licenses: [
      { id: 'bcc-pl', name: 'Biblia Christian Culture (BCC PL)', license: 'Christian Culture — przekład własny (66 ksiąg / 1 189 rozdziałów)', url: '/biblia-christian-culture/NOTICE' },
      { id: 'ubg-2025', name: 'Uwspółcześniona Biblia Gdańska (UBG-2025)', license: '© Fundacja Wrota Nadziei / Logos Media · CC BY-ND 4.0 (tekst bez modyfikacji)', url: 'https://creativecommons.org/licenses/by-nd/4.0/' },
      { id: 'openbible-xrefs', name: 'OpenBible Cross-References (344 799)', license: 'OpenBible.info · CC BY 4.0', url: 'https://www.openbible.info/labs/cross-references/' },
      { id: 'wlc-oshb', name: 'Open Scriptures Hebrew Bible (WLC / OSHB)', license: 'CC BY 4.0', url: 'https://hb.openscriptures.org/' },
      { id: 'sblgnt', name: 'SBL Greek New Testament (SBLGNT)', license: '© 2010 Society of Biblical Literature & Logos Bible Software', url: 'https://sblgnt.com/' },
      { id: 'stepbible', name: 'STEPBible Lexicons & Morphology (Tyndale House Cambridge)', license: 'CC BY 4.0', url: 'https://www.stepbible.org/' },
      { id: 'theographic', name: 'Theographic Bible Metadata', license: 'CC BY-SA 4.0', url: 'https://github.com/robertrouse/theographic-bible-metadata' },
    ],
  };

  writeJson(path.join(OUT_DIR, 'meta.json'), meta);

  // Inventory generated files & sizes
  let totalFiles = 0;
  let totalBytes = 0;
  let maxFile = { rel: '', bytes: 0 };
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else {
        totalFiles += 1;
        const size = fs.statSync(full).size;
        totalBytes += size;
        if (size > maxFile.bytes) maxFile = { rel: path.relative(OUT_DIR, full), bytes: size };
      }
    }
  }
  walk(OUT_DIR);

  const elapsed = ((Date.now() - startedAt) / 1000).toFixed(2);
  console.log(`[BCC Study Stage 1] DONE in ${elapsed}s!`);
  console.log(`  Files generated: ${totalFiles}`);
  console.log(`  Total size:      ${(totalBytes / 1024 / 1024).toFixed(2)} MB`);
  console.log(`  Largest file:    ${maxFile.rel} (${(maxFile.bytes / 1024).toFixed(1)} KB)`);
  console.log(`  Entities:        ${entitiesOut.length}`);
}

main();
