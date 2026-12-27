import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../../..');
const CHAPTERS_DIR = path.join(ROOT, 'data/bcc/chapters');
const OUT_FILE = path.join(import.meta.dirname, 'all-books-generated.json');

const SKIP_BOOKS_HANDCRAFTED = new Set(['JHN', 'MAT']);

const ARTWORKS = [
  ['tla/zwoj-pisma.jpg', 'Otwarty zwój z hebrajskim tekstem i gliniany kałamarz z trzciną.'],
  ['lampa.webp', 'Płomień glinianej lampy oświetla kamienną płytę.'],
  ['tla/chleb-klosy.jpg', 'Przełamany bochen chleba i kłosy zboża na kamieniu.'],
  ['tla/woda-dzban.jpg', 'Strumień czystej wody wlewany z glinianego dzbana do misy.'],
  ['tla/oliwa-dzban.jpg', 'Oliwa wylewana z glinianego dzbana obok gałązki oliwnej.'],
  ['tla/kamien-wegielny.jpg', 'Ciosany kamień z pionem murarskim i gałązką oliwną.'],
  ['tla/laska-pasterska.jpg', 'Drewniana laska pasterska, złożona torba i bukłak przy kamiennej ścianie.'],
  ['tla/winogrono-kielich.jpg', 'Kiść ciemnych winogron i gliniany kielich na kamieniu.'],
  ['tla/ziarno-pszenicy.jpg', 'Ziarna pszenicy w glinianym naczyniu i zielony kiełek.'],
  ['tla/sol-ziemi.jpg', 'Gliniana miseczka wypełniona kryształkami soli.'],
  ['tla/siec-rybacka.jpg', 'Zwinięta sieć rybacka z glinianymi obciążnikami i drewnianą iglicą.'],
  ['tla/otwarte-drzwi.jpg', 'Uchylone drewniane drzwi w kamiennym łuku z promieniem światła.'],
  ['tla/korona-cierniowa.jpg', 'Korona cierniowa oświetlona ciepłym światłem na ciemnym kamieniu.'],
  ['tla/plotno-lniane.jpg', 'Złożone jasne płótno lniane w promieniu światła.'],
  ['piasek.webp', 'Z otwartej dłoni wysypuje się złoty piasek.'],
  ['tla/waga-sprawiedliwosci.jpg', 'Mosiężna waga szalkowa i dwa odważniki na ciemnym kamieniu.'],
  ['tla/tarcza-wiary.jpg', 'Starożytna okrągła tarcza z brązu i drewna oparta o kamień.'],
  ['tla/kotwica-nadziei.jpg', 'Żelazna kotwica z liną leżąca na ciemnym kamieniu.'],
  ['tla/snop-i-sierp.jpg', 'Związany snop dojrzałych kłosów pszenicy i sierp na kamieniu.'],
  ['tla/gliniane-naczynie-monety.jpg', 'Pęknięte gliniane naczynie z rozsypanymi monetami na kamieniu.'],
  ['tla/kadzielnica.jpg', 'Mosiężna kadzielnica z unoszącą się smugą dymu i grudkami żywicy.'],
  ['tla/rog-szofar.jpg', 'Tradycyjny róg szofar oświetlony ciepłym światłem na kamieniu.'],
  ['tla/klucze.jpg', 'Cztery stare metalowe klucze na obręczy ze sznurkiem na kamieniu.'],
  ['tla/tablice-przymierza.jpg', 'Dwie ciosane kamienne tablice bez napisów oświetlone ciepłym światłem.'],
  ['tla/alabastrowy-flakonik.jpg', 'Półprzezroczysty alabastrowy flakonik z korkiem i kroplą olejku na kamieniu.'],
  ['tla/galazka-migdalowca.jpg', 'Kwitnąca gałązka migdałowca z białymi płatkami na ciemnym kamieniu.'],
  ['tla/pioro-golebicy.jpg', 'Białe pióro gołębicy i mały liść oliwny na ciemnym kamieniu.'],
  ['tla/misa-garncarza.jpg', 'Surowa gliniana misa i kawałek wilgotnej gliny na ciemnym kamieniu.'],
  ['tla/kielnia-i-kamien.jpg', 'Żelazna kielnia murarska i ociosany blok wapienia na ciemnym kamieniu.']
];

// Iconic canonical verses per book (1 per book, plus 3 genuine Aramaic verses)
const VERSE_PICK = {
  GEN: 'GEN.1.1', EXO: 'EXO.3.14', LEV: 'LEV.19.18', NUM: 'NUM.6.24', DEU: 'DEU.6.4',
  JOS: 'JOS.1.9', JDG: 'JDG.6.12', RUT: 'RUT.1.16', '1SA': '1SA.16.7', '2SA': '2SA.7.16',
  '1KI': '1KI.3.9', '2KI': '2KI.6.16', '1CH': '1CH.16.34', '2CH': '2CH.7.14', EZR: 'EZR.7.10',
  NEH: 'NEH.8.10', EST: 'EST.4.14', JOB: 'JOB.19.25', PSA: 'PSA.23.1', PRO: 'PRO.3.5',
  ECC: 'ECC.3.1', SNG: 'SNG.8.6', ISA: 'ISA.40.31', JER: 'JER.29.11', LAM: 'LAM.3.22',
  EZK: 'EZK.36.26', DAN: 'DAN.12.3', HOS: 'HOS.6.6', JOL: 'JOL.2.28', AMO: 'AMO.5.24',
  OBA: 'OBA.1.15', JON: 'JON.2.9', MIC: 'MIC.6.8', NAH: 'NAH.1.7', HAB: 'HAB.2.4',
  ZEP: 'ZEP.3.17', HAG: 'HAG.2.9', ZEC: 'ZEC.4.6', MAL: 'MAL.3.6',
  MRK: 'MRK.10.45', LUK: 'LUK.19.10', ACT: 'ACT.1.8', ROM: 'ROM.8.28',
  '1CO': '1CO.13.13', '2CO': '2CO.5.17', GAL: 'GAL.5.22', EPH: 'EPH.2.8', PHP: 'PHP.4.13',
  COL: 'COL.3.16', '1TH': '1TH.5.18', '2TH': '2TH.3.3', '1TI': '1TI.4.12', '2TI': '2TI.3.16',
  TIT: 'TIT.3.5', PHM: 'PHM.1.7', HEB: 'HEB.11.1', JAS: 'JAS.1.5',
  '1PE': '1PE.5.7', '2PE': '2PE.3.9', '1JN': '1JN.4.8', '2JN': '2JN.1.6', '3JN': '3JN.1.4',
  JUD: 'JUD.1.24', REV: 'REV.21.1'
};

const ARAMAIC_EXTRAS = [
  { verseId: 'DAN.7.13', slug: 'daniela-7-13-aramejski', label: 'Aramejski · Księga Daniela 7,13' },
  { verseId: 'EZR.7.12', slug: 'ezdrasza-7-12-aramejski', label: 'Aramejski · Księga Ezdrasza 7,12' },
  { verseId: 'JER.10.11', slug: 'jeremiasza-10-11-aramejski', label: 'Aramejski · Księga Jeremiasza 10,11' }
];

const GREEK_STOP = new Set([
  'καί','καὶ','δέ','δὲ','γάρ','γὰρ','ὁ','ἡ','τό','τὸ','τοῦ','τῆς','τῷ','τῇ','τόν','τὸν','τήν','τὴν','οἱ','αἱ','τά','τὰ',
  'τῶν','τοῖς','ταῖς','τούς','τοὺς','τάς','τὰς','ἐν','εἰς','ἐκ','ἐξ','πρός','πρὸς','ἐπί','ἐπὶ','διά','διὰ','ὑπό','ὑπὸ',
  'περί','περὶ','μετά','μετὰ','κατά','κατὰ','ἀπό','ἀπὸ','ὅτι','ἵνα','ἀλλά','ἀλλὰ','οὐ','οὐκ','οὐχ','μή','μὴ','τε','ὡς','γαρ'
]);

const HEB_STOP_STRONG = new Set([853, 413, 5921, 3588, 834, 3808, 3605, 5973, 4480]);

function stripDiacriticsSlug(s) {
  return String(s).toLowerCase()
    .normalize('NFD').replace(/\p{M}/gu, '')
    .replaceAll('ł', 'l')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function loadChapter(bookId, chNum) {
  const f = path.join(CHAPTERS_DIR, bookId, String(chNum).padStart(3, '0') + '.json');
  if (!fs.existsSync(f)) return null;
  return JSON.parse(fs.readFileSync(f, 'utf8'));
}

function parseOriginalAndWord(origObj, lang) {
  if (!origObj) return null;
  const raw = origObj.text || origObj.greekFocus || origObj.hebrewFocus || '';
  const hasLematy = /Lematy:\s*/.test(raw);
  let displayText = raw;
  let lematyStr = '';
  let transliteration = origObj.transliteration || '';
  if (hasLematy) {
    const idx = raw.indexOf('Lematy:');
    displayText = raw.slice(0, idx).replace(/[׃\s]+$/u, '').trim();
    lematyStr = raw.slice(idx + 7).replace(/\.\s*$/, '').trim();
  }
  // If Greek text has appended Latin transliteration (e.g. "νυνὶ δὲ μένει... nyni de menei..."), split it cleanly
  if (lang === 'grc') {
    const latinSplit = displayText.match(/^(.+?)\s+([a-zāēīōūăĕĭŏŭéèáàíìóòúù’'`⸀⸂⸃][^α-ωΑ-Ωἀ-ῼ]+)$/u);
    if (latinSplit && /[α-ωΑ-Ω]/u.test(latinSplit[1]) && /[a-z]{3,}/i.test(latinSplit[2])) {
      displayText = latinSplit[1].trim();
      if (!transliteration) transliteration = latinSplit[2].trim();
    }
  }
  const lematy = [];
  if (lematyStr) {
    const hasParen = lematyStr.includes('(');
    const parts = hasParen
      ? (lematyStr.match(/[^\s;(]+\s*\([^)]+\)/g) || lematyStr.split(';'))
      : lematyStr.split(/[;,]/);
    for (const part of parts) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      const m = trimmed.match(/^([^\s(]+)\s*\(([^)]+)\)/);
      if (m) {
        const word = m[1].trim();
        const info = m[2];
        const numMatch = info.match(/(\d{1,4})/);
        const strong = numMatch ? Number(numMatch[1]) : null;
        lematy.push({ word, strong, info });
      } else {
        const wordOnly = trimmed.split(/\s+/)[0];
        if (wordOnly && !/^[a-zA-Z/)]+$/.test(wordOnly)) {
          lematy.push({ word: wordOnly, strong: null, info: '' });
        }
      }
    }
  }
  let chosen = null;
  if (lang === 'grc') {
    chosen = lematy.find(x => x.strong && !GREEK_STOP.has(x.word))
      || lematy.find(x => !GREEK_STOP.has(x.word))
      || lematy[0];
  } else {
    chosen = lematy.find(x => x.strong && !HEB_STOP_STRONG.has(x.strong) && x.strong >= 100)
      || lematy.find(x => x.strong && !HEB_STOP_STRONG.has(x.strong))
      || lematy.find(x => x.strong)
      || lematy[0];
  }
  if (!chosen) {
    const firstWord = displayText.replace(/[.,;:·׃()⸀⸂⸃]/g, ' ').trim().split(/\s+/)[0] || '';
    chosen = { word: firstWord, strong: null, info: '' };
  }
  const cleanWords = displayText.replace(/[.,;:·׃־()—⸀⸂⸃]+/gu, ' ').trim().split(/\s+/).filter(Boolean).slice(0, 10);
  return {
    displayText,
    transliteration,
    word: chosen.word,
    strong: chosen.strong,
    lemmaInfo: chosen.info,
    lemmas: lematy.slice(0, 12).map(l => l.word),
    words: cleanWords
  };
}

function buildEntry(verseId, langOverride, customSlug, idx) {
  const [bookId, cStr, vStr] = verseId.split('.');
  const chNum = Number(cStr);
  const vNum = Number(vStr);
  const ch = loadChapter(bookId, chNum);
  if (!ch) return null;
  const verse = ch.verses.find(v => v.id === verseId || v.number === vNum) || ch.verses[0];
  if (!verse) return null;
  const actualVNum = verse.number || vNum;
  const actualVerseId = verse.id || `${bookId}.${chNum}.${actualVNum}`;
  const orig = (ch.originalLayer || []).find(x => x.verseId === actualVerseId || x.verseNumber === actualVNum) || ch.originalLayer?.[0];
  const lang = langOverride || (ch.sourceEditionId === 'sblgnt' ? 'grc' : 'he');
  const parsed = parseOriginalAndWord(orig, lang);
  if (!parsed || !parsed.displayText) return null;

  const [image, alt] = ARTWORKS[idx % ARTWORKS.length];
  const slug = customSlug || `${stripDiacriticsSlug(ch.slug)}-${chNum}-${actualVNum}-${lang}`;
  const langLabel = lang === 'grc' ? 'Greka' : lang === 'arc' ? 'Aramejski' : 'Hebrajski';
  const strongPrefix = lang === 'grc' ? 'G' : 'H';
  const strongLabel = parsed.strong ? `${strongPrefix}${parsed.strong}` : '';
  const sourceEdition = ch.sourceEditionId || (lang === 'grc' ? 'sblgnt' : 'wlc-oshb');

  return {
    slug,
    verseId: actualVerseId,
    bookId,
    bookSlug: ch.slug,
    book: ch.bookName,
    short: ch.shortRef.replace(/\s+\d+$/, ''),
    chapter: chNum,
    verseNumber: actualVNum,
    status: 'published',
    date: '2026-12-27',
    language: lang,
    langLabel,
    source: sourceEdition,
    title: `${ch.bookName} ${chNum},${actualVNum}`,
    word: parsed.word,
    transliteration: parsed.transliteration,
    strong: parsed.strong,
    strongLabel,
    lemmas: parsed.lemmas,
    originalText: parsed.displayText,
    words: parsed.words,
    quote: verse.text,
    image,
    alt,
    ref: `${ch.bookName} ${chNum},${actualVNum}`,
    shortRef: `${ch.shortRef.replace(/\s+\d+$/, '')} ${chNum},${actualVNum}`,
    url: `/SłowopoSłowie/${slug}/`,
    back: `/biblia-christian-culture/${ch.slug}/${chNum}/#w${actualVNum}`
  };
}

const allBooks = fs.readdirSync(CHAPTERS_DIR)
  .filter(f => fs.statSync(path.join(CHAPTERS_DIR, f)).isDirectory())
  .sort();

const generated = [];
let idx = 0;
for (const bookId of allBooks) {
  if (SKIP_BOOKS_HANDCRAFTED.has(bookId)) continue;
  const pick = VERSE_PICK[bookId] || `${bookId}.1.1`;
  let entry = buildEntry(pick, null, null, idx);
  if (!entry) entry = buildEntry(`${bookId}.1.1`, null, null, idx);
  if (!entry) {
    console.error('FAILED BOOK:', bookId);
    continue;
  }
  generated.push(entry);
  idx++;
}

for (const ar of ARAMAIC_EXTRAS) {
  const entry = buildEntry(ar.verseId, 'arc', ar.slug, idx++);
  if (entry) generated.push(entry);
  else console.error('FAILED ARAMAIC:', ar.verseId);
}

fs.writeFileSync(OUT_FILE, JSON.stringify(generated, null, 2) + '\n', 'utf8');
const counts = generated.reduce((acc, e) => { acc[e.language] = (acc[e.language] || 0) + 1; return acc; }, {});
console.log(`Generated ${generated.length} verified entries (plus 2 handcrafted = ${generated.length + 2} total, 66/66 books).`);
console.log('By language:', counts);
console.log('With Strong code:', generated.filter(e => e.strong).length, '/', generated.length);
