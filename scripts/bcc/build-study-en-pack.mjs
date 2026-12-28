import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const STUDY_DIR = path.join(ROOT, 'data', 'bcc-study');
const OUT_DIR = path.join(STUDY_DIR, 'text-pack-en');
const EN_SRC_DIR = 'H:\\Mój dysk\\Książki Cezary Rogowski\\Bible Christian Culture EN';

// Map BCC book IDs to EN markdown filename prefixes on Google Drive
const EN_PREFIX = {
  GEN: 'genesis', EXO: 'exodus', LEV: 'leviticus', NUM: 'numbers', DEU: 'deuteronomy',
  JOS: 'joshua', JDG: 'judges', RUT: 'ruth', '1SA': '1-samuel', '2SA': '2-samuel',
  '1KI': '1-kings', '2KI': '2-kings', '1CH': '1-chronicles', '2CH': '2-chronicles',
  EZR: 'ezra', NEH: 'nehemiah', EST: 'esther', JOB: 'job', PSA: 'psalms',
  PRO: 'proverbs', ECC: 'ecclesiastes', SNG: 'song-of-songs', ISA: 'isaiah',
  JER: 'jeremiah', LAM: 'lamentations', EZK: 'ezekiel', DAN: 'daniel', HOS: 'hosea',
  JOL: 'joel', AMO: 'amos', OBA: 'obadiah', JON: 'jonah', MIC: 'micah',
  NAH: 'nahum', HAB: 'habakkuk', ZEP: 'zephaniah', HAG: 'haggai', ZEC: 'zechariah',
  MAL: 'malachi', MAT: 'matthew', MRK: 'mark', LUK: 'luke', JHN: 'john',
  ACT: 'acts', ROM: 'romans', '1CO': '1-corinthians', '2CO': '2-corinthians',
  GAL: 'galatians', EPH: 'ephesians', PHP: 'philippians', COL: 'colossians',
  '1TH': '1-thessalonians', '2TH': '2-thessalonians', '1TI': '1-timothy', '2TI': '2-timothy',
  TIT: 'titus', PHM: 'philemon', HEB: 'hebrews', JAS: 'james', '1PE': '1-peter',
  '2PE': '2-peter', '1JN': '1-john', '2JN': '2-john', '3JN': '3-john', JUD: 'jude',
  REV: 'revelation',
};

function main() {
  const t0 = Date.now();
  const meta = JSON.parse(fs.readFileSync(path.join(STUDY_DIR, 'meta.json'), 'utf8'));
  const allMd = fs.readdirSync(EN_SRC_DIR).filter((f) => f.endsWith('.md') && !f.startsWith('README'));

  const byPrefix = new Map();
  for (const f of allMd) {
    const m = f.match(/^(.+)-(\d+)\.md$/);
    if (!m) continue;
    const prefix = m[1];
    const chNum = Number(m[2]);
    if (!byPrefix.has(prefix)) byPrefix.set(prefix, []);
    byPrefix.get(prefix).push({ chNum, file: f });
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  let totalChapters = 0;
  let totalVerses = 0;
  let totalBytes = 0;
  const missing = [];

  for (const b of meta.books) {
    const pref = EN_PREFIX[b.id];
    const list = byPrefix.get(pref) || [];
    if (!list.length) {
      missing.push(`${b.id} (expected prefix: ${pref})`);
      continue;
    }
    list.sort((a, b2) => a.chNum - b2.chNum);
    const chMap = {};
    for (const item of list) {
      const txt = fs.readFileSync(path.join(EN_SRC_DIR, item.file), 'utf8');
      const layer1 = txt.split(/^##\s+Layer\s+II/m)[0] || txt;
      const vObj = {};
      for (const line of layer1.split(/\r?\n/)) {
        const vm = line.match(/^\*\*(\d+)\.\*\*\s+(.+)$/);
        if (vm) {
          vObj[vm[1]] = vm[2].trim();
          totalVerses += 1;
        }
      }
      chMap[String(item.chNum)] = vObj;
      totalChapters += 1;
    }

    const outPath = path.join(OUT_DIR, `${b.id}.json`);
    const payload = JSON.stringify({ id: b.id, lang: 'en', status: 'draft-pending-review', ch: chMap });
    fs.writeFileSync(outPath, payload, 'utf8');
    totalBytes += Buffer.byteLength(payload, 'utf8');
  }

  if (missing.length) {
    console.warn('MISSING prefixes:', missing);
    console.log('Available prefixes:', Array.from(byPrefix.keys()).sort().join(', '));
    process.exit(1);
  }

  meta.stats.bccEnBooks = meta.books.length;
  meta.stats.bccEnChapters = totalChapters;
  meta.stats.bccEnVerses = totalVerses;
  meta.generatedAt = new Date().toISOString();
  fs.writeFileSync(path.join(STUDY_DIR, 'meta.json'), JSON.stringify(meta), 'utf8');

  console.log(`[BCC EN Text-Pack] DONE in ${((Date.now() - t0) / 1000).toFixed(1)}s!`);
  console.log(`  Books: ${meta.books.length}/66 | Chapters: ${totalChapters} | Verses: ${totalVerses}`);
  console.log(`  Total JSON size: ${(totalBytes / 1024 / 1024).toFixed(2)} MB across 66 lazy-loaded files`);
}

main();
