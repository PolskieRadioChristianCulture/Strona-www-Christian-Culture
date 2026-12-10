import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { loadBccData } from './validate-bcc.mjs';

const require = createRequire(import.meta.url);
const sharp = require('sharp');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PROMO_DIR = path.join(ROOT, 'data', 'bcc', 'promo');
const CANON_BASE = 'https://polskieradio.cc/biblia-christian-culture';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function wrapLines(text, maxChars) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length <= maxChars) {
      cur = (cur + ' ' + w).trim();
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

async function renderQuoteCard({ width, height, verseRef, quoteText, revision, statusLabel, outPath }) {
  const maxChars = width > height ? 46 : width === height ? 34 : 28;
  const lines = wrapLines(quoteText, maxChars);
  const fontSize = width > height ? 38 : width === height ? 40 : 44;
  const lineH = Math.round(fontSize * 1.42);
  const startY = Math.round(height / 2 - ((lines.length - 1) * lineH) / 2);

  const tspans = lines
    .map((ln, idx) => `<text x="${width / 2}" y="${startY + idx * lineH}" fill="#F7F5EF" font-family="serif" font-size="${fontSize}" text-anchor="middle">${esc(ln)}</text>`)
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect width="${width}" height="${height}" fill="#101519"/>
    <rect x="44" y="44" width="${width - 88}" height="${height - 88}" fill="none" stroke="#A77D48" stroke-width="2"/>
    <text x="${width / 2}" y="110" fill="#DFBE8A" font-family="sans-serif" font-size="22" font-weight="600" letter-spacing="3" text-anchor="middle">BIBLIA CHRISTIAN CULTURE</text>
    ${tspans}
    <text x="${width / 2}" y="${height - 130}" fill="#DFBE8A" font-family="sans-serif" font-size="24" text-anchor="middle">${esc(verseRef)} · v${esc(revision)} (${esc(statusLabel)})</text>
    <text x="${width / 2}" y="${height - 86}" fill="#B6B5AC" font-family="sans-serif" font-size="20" text-anchor="middle">polskieradio.cc/biblia-christian-culture</text>
  </svg>`;

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await sharp(Buffer.from(svg)).png().toFile(outPath);
}

export async function generatePromoPack() {
  const { chapters } = loadBccData();
  const jhn1 = chapters.find((c) => c.bookId === 'JHN' && c.chapter === 1);
  if (!jhn1) throw new Error('Missing JHN 1');

  const statusLabel = (jhn1.status === 'published' && jhn1.reviewStatus === 'verified')
    ? 'wydanie po niezależnej recenzji'
    : 'Wersja robocza, bez niezależnej recenzji';
  const canonicalUrl = `${CANON_BASE}/jana/1/`;
  const utmBase = `${canonicalUrl}?utm_medium=social&utm_campaign=bcc_launch&utm_content=jhn_01`;

  fs.mkdirSync(PROMO_DIR, { recursive: true });
  const card11 = path.join(PROMO_DIR, `jhn-01-v${jhn1.revision}-1x1.png`);
  const card916 = path.join(PROMO_DIR, `jhn-01-v${jhn1.revision}-9x16.png`);
  const card169 = path.join(PROMO_DIR, `jhn-01-v${jhn1.revision}-16x9.png`);

  const quote = jhn1.verses[0].text;
  await renderQuoteCard({ width: 1080, height: 1080, verseRef: 'J 1,1', quoteText: quote, revision: jhn1.revision, statusLabel, outPath: card11 });
  await renderQuoteCard({ width: 1080, height: 1920, verseRef: 'J 1,1', quoteText: quote, revision: jhn1.revision, statusLabel, outPath: card916 });
  await renderQuoteCard({ width: 1200, height: 675, verseRef: 'J 1,1', quoteText: quote, revision: jhn1.revision, statusLabel, outPath: card169 });

  const bundle = {
    schemaVersion: '1.0.0',
    bookId: 'JHN',
    chapter: 1,
    revision: jhn1.revision,
    status: jhn1.status,
    reviewStatus: jhn1.reviewStatus,
    autoPublishAllowed: false,
    queueStatus: jhn1.status === 'published' ? 'ready_l0_approved' : 'pending_l0_approval',
    canonicalUrl,
    utmTargets: {
      facebook: `${utmBase}&utm_source=facebook`,
      whatsapp: `${utmBase}&utm_source=whatsapp`,
      x: `${utmBase}&utm_source=x`,
      newsletter: `${utmBase}&utm_source=newsletter`
    },
    quoteRef: 'J 1,1',
    quote,
    shortCopy: `Ewangelia według Jana 1–5 (Biblia Christian Culture v${jhn1.revision} — ${statusLabel}). Przekład z języków oryginalnych z warstwą Studium, eksportami PDF/EPUB/TXT i Odsłuchem.`,
    downloads: {
      manifest: `${CANON_BASE}/exports/manifest.json`
    },
    cards: [
      `data/bcc/promo/jhn-01-v${jhn1.revision}-1x1.png`,
      `data/bcc/promo/jhn-01-v${jhn1.revision}-9x16.png`,
      `data/bcc/promo/jhn-01-v${jhn1.revision}-16x9.png`
    ]
  };

  const outJson = path.join(PROMO_DIR, `jhn-01-v${jhn1.revision}.json`);
  fs.writeFileSync(outJson, JSON.stringify(bundle, null, 2) + '\n', 'utf8');
  return bundle;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  generatePromoPack()
    .then((b) => console.log(JSON.stringify({ ok: true, revision: b.revision, cards: b.cards.length, autoPublishAllowed: b.autoPublishAllowed }, null, 2)))
    .catch((e) => {
      console.error('PROMO PACK FAILED:', e);
      process.exit(1);
    });
}
