import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { loadBccData, runBccValidation } from './validate-bcc.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT_EXPORTS_DIR = path.join(ROOT, 'biblia-christian-culture', 'exports');
const OFFICIAL_COVER_PNG = path.join(ROOT, 'biblia-christian-culture', 'assets', 'images', 'bcc-okladka.png');
const OFFICIAL_COVER_JPG = path.join(ROOT, 'biblia-christian-culture', 'assets', 'images', 'bcc-okladka.jpg');
const OFFICIAL_LOGO_PNG = path.join(ROOT, 'biblia-christian-culture', 'assets', 'images', 'bcc-logo.png');
const OFFICIAL_LOGO_JPG = path.join(ROOT, 'biblia-christian-culture', 'assets', 'images', 'bcc-logo.jpg');
const OFFICIAL_QR_PNG = path.join(ROOT, 'biblia-christian-culture', 'assets', 'images', 'bcc-qr.png');
const OFFICIAL_QR_JPG = path.join(ROOT, 'biblia-christian-culture', 'assets', 'images', 'bcc-qr.jpg');
const FONTS_DIR = path.join(ROOT, 'biblia-christian-culture', 'assets', 'fonts');
const CANON_BASE = 'https://polskieradio.cc/biblia-christian-culture';
const SCRATCH_EPUBCHECK_ROOT = 'C:\\Users\\czark\\.gemini\\antigravity\\brain\\db144fde-c11f-407d-ac06-6b4bec418097\\scratch\\tools\\epubcheck';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

function atomicWriteBuffer(destPath, buf) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const tmpPath = `${destPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, buf);
  fs.renameSync(tmpPath, destPath);
}

// Pure-Node ZIP archive builder (EPUB 3 compliant: mimetype uncompressed at offset 0)
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export function buildEpubZipBuffer(entries) {
  // entries: [{ name: 'mimetype', data: Buffer, store: true }, ...]
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const raw = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data, 'utf8');
    const isStore = Boolean(entry.store);
    const compressed = isStore ? raw : zlib.deflateRawSync(raw, { level: 9 });
    const method = isStore ? 0 : 8;
    const crc = crc32(raw);

    const local = Buffer.alloc(30 + nameBuf.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4); // version needed
    local.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    nameBuf.copy(local, 30);

    localChunks.push(local, compressed);

    const central = Buffer.alloc(46 + nameBuf.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(raw.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    nameBuf.copy(central, 46);

    centralChunks.push(central);
    offset += local.length + compressed.length;
  }

  const centralDir = Buffer.concat(centralChunks);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localChunks, centralDir, eocd]);
}

function inlineFontsCss() {
  const cssPath = path.join(FONTS_DIR, 'fonts.css');
  if (!fs.existsSync(cssPath)) return '';
  let css = fs.readFileSync(cssPath, 'utf8');
  return css.replace(/url\(\/biblia-christian-culture\/assets\/fonts\/([^)]+)\)/g, (m, file) => {
    const fp = path.join(FONTS_DIR, file);
    if (!fs.existsSync(fp)) return m;
    const b64 = fs.readFileSync(fp).toString('base64');
    return `url(data:font/woff2;base64,${b64})`;
  });
}

async function generateCoverPngBuffer({ title, subtitle, scopeLabel, revision, statusLabel }) {
  if (fs.existsSync(OFFICIAL_COVER_PNG)) {
    return fs.readFileSync(OFFICIAL_COVER_PNG);
  }
  const sharp = require('sharp');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1200" viewBox="0 0 800 1200">
    <rect width="800" height="1200" fill="#101519"/>
    <rect x="44" y="44" width="712" height="1112" fill="none" stroke="#A77D48" stroke-width="2"/>
    <text x="400" y="190" fill="#DFBE8A" font-family="sans-serif" font-size="22" font-weight="600" letter-spacing="4" text-anchor="middle">BIBLIA CHRISTIAN CULTURE</text>
    <text x="400" y="390" fill="#F7F5EF" font-family="serif" font-size="52" font-weight="700" text-anchor="middle">${esc(title)}</text>
    <text x="400" y="470" fill="#D5D2C8" font-family="serif" font-size="26" text-anchor="middle">${esc(subtitle)}</text>
    <line x1="250" y1="560" x2="550" y2="560" stroke="#A77D48" stroke-width="2"/>
    <text x="400" y="640" fill="#DFBE8A" font-family="sans-serif" font-size="24" text-anchor="middle">${esc(scopeLabel)}</text>
    <text x="400" y="700" fill="#B6B5AC" font-family="sans-serif" font-size="20" text-anchor="middle">Osobisty przekład Pisma Świętego</text>
    <text x="400" y="1060" fill="#B6B5AC" font-family="sans-serif" font-size="20" text-anchor="middle">polskieradio.cc/biblia-christian-culture</text>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

function resolveExportStatusLabel(chapters) {
  const allPublished = chapters.every((c) => c.status === 'published');
  const allVerified = chapters.every((c) => c.reviewStatus === 'verified');
  if (allPublished && allVerified) return 'wydanie zatwierdzone po niezależnej recenzji';
  return 'Wersja robocza, bez niezależnej recenzji';
}

function getChapterUnitLabel(book, chNum) {
  return book && book.bookId === 'PSA' ? `Psalm ${chNum}` : `Rozdział ${chNum}`;
}

function compareSemver(a, b) {
  const pa = String(a || '0.0.0').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '0.0.0').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  }
  return 0;
}

function resolveLatestRevision(chapters) {
  return chapters.reduce((best, ch) => (compareSemver(ch.revision, best) > 0 ? ch.revision : best), chapters[0].revision);
}

function resolveLatestUpdatedAt(chapters) {
  return chapters.reduce((best, ch) => (String(ch.updatedAt || '') > String(best || '') ? ch.updatedAt : best), chapters[0].updatedAt);
}

export function buildTxtContent({ book, chapters, profile, scopeLabel, canonicalUrl }) {
  const lines = [
    'BIBLIA CHRISTIAN CULTURE (BCC)',
    `${book.name} — ${scopeLabel}`,
    `Wydanie ${profile}`,
    `Adres kanoniczny: ${canonicalUrl}`,
    'Wydanie bezpłatne: Biblia Christian Culture jest całkowicie za darmo (Mt 10,8).',
    'Fundacja i dobrowolne wsparcie misji: https://polskieradio.cc/fundacja/ | https://polskieradio.cc/wspieraj | BLIK: 537 137 043 | Zrzutka: https://zrzutka.pl/z/ChristianCulture | Patronite: https://patronite.pl/CRISTIANCULTURE | Revolut: https://revolut.me/christianculture',
    `Podstawa tekstualna: WLC / OSHB (ST) oraz SBLGNT / STEPBible (NT).`,
    '====================================================================',
    ''
  ];

  for (const ch of chapters) {
    lines.push(`${book.name}, ${getChapterUnitLabel(book, ch.chapter)} (wersety ${ch.verses[0].number}–${ch.verses[ch.verses.length - 1].number} z ${ch.expectedVerseCount})`);
    if (ch.superscription && ch.superscription.text) {
      lines.push(`Nagłówek: ${ch.superscription.text}`);
    }
    lines.push('');
    for (const v of ch.verses) {
      if (v.pericope) {
        lines.push(`--- ${v.pericope} ---`);
      }
      const fn = v.footnoteRef ? ` [${v.footnoteRef}]` : '';
      lines.push(`${v.number}. ${v.text}${fn}`);
    }
    if (Array.isArray(ch.footnotes) && ch.footnotes.length) {
      lines.push('');
      for (const f of ch.footnotes) {
        lines.push(`[${f.number}] ${f.text}`);
      }
    }
    if (ch.verses.length < ch.expectedVerseCount) {
      lines.push('');
      lines.push(`[Pozostałe wersety ${ch.verses.length + 1}–${ch.expectedVerseCount} są w przygotowaniu redakcyjnym.]`);
    }

    if (profile === 'studyjne') {
      if (Array.isArray(ch.originalLayer) && ch.originalLayer.length) {
        lines.push('', '--- WARSTWA ORYGINAŁU ---', '');
        for (const o of ch.originalLayer) {
          lines.push(`[${o.verseId}] ${o.greekFocus || o.hebrewFocus || ''}`);
          if (o.transliteration) lines.push(`Transliteracja: ${o.transliteration}`);
          if (o.literalGloss) lines.push(`Glos dosłowny: ${o.literalGloss}`);
          lines.push('');
        }
      }
      if (Array.isArray(ch.studyNotes) && ch.studyNotes.length) {
        lines.push('--- STUDIUM I ETYMOLOGIA ---', '');
        for (const s of ch.studyNotes) {
          lines.push(`• ${s.term} (${s.verseRefs.join(', ')}): ${s.summary}`);
        }
        lines.push('');
      }
      if (Array.isArray(ch.variants) && ch.variants.length) {
        lines.push('--- WARIANTY TEKSTUALNE ---', '');
        for (const va of ch.variants) {
          lines.push(`• ${va.title}: ${va.note}`);
        }
        lines.push('');
      }
      if (Array.isArray(ch.reflections) && ch.reflections.length) {
        lines.push('--- ROZWAŻANIE OSOBISTE (ODRĘBNE OD TEKSTU BIBLIJNEGO) ---', '');
        for (const r of ch.reflections) {
          lines.push(`Pytanie: ${r.question}`);
          lines.push(r.guidance);
          lines.push(`Modlitwa: ${r.prayerFocus}`);
        }
        lines.push('');
      }
    }
    lines.push('====================================================================', '');
  }

  lines.push(`Czytaj online lub przekaż dalej bezpłatnie: ${canonicalUrl}`);
  return Buffer.from(lines.join('\n'), 'utf8');
}

function renderChapterBodyHtml(book, ch, profile) {
  const origById = new Map((ch.originalLayer || []).map((o) => [o.id, o]));
  const chunks = [];
  let curPara = [];
  const flushPara = () => {
    if (curPara.length) {
      chunks.push(`<p class="verse-line">${curPara.join(' ')}</p>`);
      curPara = [];
    }
  };
  for (const v of ch.verses) {
    if (v.pericope) {
      flushPara();
      chunks.push(`<h3 class="pericope">${esc(v.pericope)}</h3>`);
    } else if (v.paragraphStart) {
      flushPara();
    }
    const fn = v.footnoteRef ? `<sup>[${v.footnoteRef}]</sup>` : '';
    curPara.push(`<span class="v-num">${v.number}</span>${esc(v.text)}${fn}`);
  }
  flushPara();
  const versesHtml = chunks.join('\n');
  const footnotesHtml = (ch.footnotes || []).length
    ? `<div class="muted-note" style="margin-top:10px;border-top:1px solid #DDD6C8;padding-top:6px;">${ch.footnotes.map((f) => `[${f.number}] ${esc(f.text)}`).join(' · ')}</div>`
    : '';

  const partialNote =
    ch.verses.length < ch.expectedVerseCount
      ? `<p class="muted-note">Wersety ${ch.verses.length + 1}–${ch.expectedVerseCount} są w przygotowaniu redakcyjnym.</p>`
      : '';

  const supHtml = ch.superscription && ch.superscription.text
    ? `<p class="muted-note" style="font-style:italic;margin:4px 0 10px;">${esc(ch.superscription.text)}</p>`
    : '';
  const chHeading = `${esc(book.name)} — ${esc(getChapterUnitLabel(book, ch.chapter))}`;

  if (profile === 'czytelnicze') {
    return `<section class="chapter-block">
      <h2>${chHeading}</h2>
      <p class="meta-line">Zakres: wersety ${ch.verses[0].number}–${ch.verses[ch.verses.length - 1].number} z ${ch.expectedVerseCount}</p>
      ${supHtml}
      ${versesHtml}
      ${footnotesHtml}
      ${partialNote}
    </section>`;
  }

  const origEntries = [];
  const supOrig = origById.get(`original.${ch.bookId}.${ch.chapter}.0`);
  if (supOrig) {
    origEntries.push({ ref: `${ch.bookId}.${ch.chapter}.0 (nagłówek)`, o: supOrig });
  }
  for (const v of ch.verses || []) {
    const o = origById.get(v.sourceRefs?.[0]);
    if (o) origEntries.push({ ref: v.id, o });
  }

  const origHtml = origEntries
    .map(({ ref, o }) => {
      const origText = o.greekFocus || o.hebrewFocus || '';
      const dir = o.direction === 'rtl' ? 'rtl' : 'ltr';
      const cls = o.language === 'he' ? 'hebrew-text' : 'greek-text';
      return `<div class="study-card">
        <p class="ref-tag">${esc(ref)} · ${esc(o.verificationStatus || 'do weryfikacji')}</p>
        <p class="${cls}" dir="${dir}" lang="${esc(o.language || 'grc')}">${esc(origText)}</p>
        ${o.transliteration ? `<p class="translit"><em>${esc(o.transliteration)}</em></p>` : ''}
        ${o.literalGloss ? `<p class="gloss"><strong>Glosa dosłowna:</strong> ${esc(o.literalGloss)}</p>` : ''}
      </div>`;
    })
    .join('\n');

  const origHeading = ch.sourceEditionId === 'wlc-oshb'
    ? 'Warstwa oryginału (WLC / OSHB)'
    : 'Warstwa oryginału (SBLGNT / STEPBible)';

  const studyHtml = (ch.studyNotes || [])
    .map(
      (s) => `<div class="study-card">
      <p class="ref-tag">${esc(s.term)} · ${esc(s.verseRefs.join(', '))}</p>
      <p>${esc(s.summary)}</p>
    </div>`
    )
    .join('\n');

  const variantHtml = (ch.variants || [])
    .map(
      (va) => `<div class="study-card">
      <p class="ref-tag">${esc(va.title)}</p>
      <p>${esc(va.note)}</p>
    </div>`
    )
    .join('\n');

  const reflHtml = (ch.reflections || [])
    .map(
      (r) => `<div class="study-card">
      <p class="ref-tag">${esc(r.label)}</p>
      <p><strong>${esc(r.question)}</strong></p>
      <p>${esc(r.guidance)}</p>
      <p><em>Modlitwa:</em> ${esc(r.prayerFocus)}</p>
    </div>`
    )
    .join('\n');

  return `<section class="chapter-block">
    <h2>${chHeading}</h2>
    <p class="meta-line">Zakres: wersety ${ch.verses[0].number}–${ch.verses[ch.verses.length - 1].number} z ${ch.expectedVerseCount}</p>
    ${supHtml}
    ${versesHtml}
    ${footnotesHtml}
    ${partialNote}
    ${origHtml ? `<h3>${origHeading}</h3>${origHtml}` : ''}
    ${studyHtml ? `<h3>Studium, etymologia i gramatyka</h3>${studyHtml}` : ''}
    ${variantHtml ? `<h3>Warianty i przypisy tekstualne</h3>${variantHtml}` : ''}
    ${reflHtml ? `<h3>Rozważanie osobiste (odrębne od przekładu)</h3>${reflHtml}` : ''}
  </section>`;
}

function renderFrontPagesHtml({ format, book, profile, scopeLabel, rev, statusLabel, updatedAt, canonicalUrl, fontCss }) {
  const isA5 = format === 'A5';
  const wMm = isA5 ? 148 : 210;
  const hMm = isA5 ? 210 : 297;
  const coverB64 = fs.existsSync(OFFICIAL_COVER_JPG)
    ? fs.readFileSync(OFFICIAL_COVER_JPG).toString('base64')
    : fs.existsSync(OFFICIAL_COVER_PNG)
      ? fs.readFileSync(OFFICIAL_COVER_PNG).toString('base64')
      : '';
  const coverMime = fs.existsSync(OFFICIAL_COVER_JPG) ? 'image/jpeg' : 'image/png';
  const logoB64 = fs.existsSync(OFFICIAL_LOGO_PNG)
    ? fs.readFileSync(OFFICIAL_LOGO_PNG).toString('base64')
    : fs.existsSync(OFFICIAL_LOGO_JPG)
      ? fs.readFileSync(OFFICIAL_LOGO_JPG).toString('base64')
      : '';
  const logoMime = fs.existsSync(OFFICIAL_LOGO_PNG) ? 'image/png' : 'image/jpeg';
  const qrB64 = fs.existsSync(OFFICIAL_QR_PNG)
    ? fs.readFileSync(OFFICIAL_QR_PNG).toString('base64')
    : fs.existsSync(OFFICIAL_QR_JPG)
      ? fs.readFileSync(OFFICIAL_QR_JPG).toString('base64')
      : '';
  const qrMime = fs.existsSync(OFFICIAL_QR_PNG) ? 'image/png' : 'image/jpeg';

  return `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8" />
<style>
${fontCss}
@page {
  size: ${format};
  margin: 0;
}
* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  background: #0B0B0A;
  color: #EFE8D8;
  font-family: "Literata", Georgia, serif;
}
.cover-sheet {
  width: ${wMm}mm;
  height: ${hMm}mm;
  background: #0B0B0A;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  page-break-after: always;
}
.cover-sheet img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}
.info-sheet {
  width: ${wMm}mm;
  height: ${hMm}mm;
  background: #0B0B0A;
  padding: ${isA5 ? '9mm' : '13mm'};
  display: flex;
  overflow: hidden;
}
.gold-frame {
  flex: 1;
  border: 1.4pt solid #C9A45C;
  padding: ${isA5 ? '2.4mm' : '3.2mm'};
  display: flex;
}
.gold-frame-inner {
  flex: 1;
  border: 0.7pt solid rgba(201, 164, 92, 0.55);
  padding: ${isA5 ? '4.5mm 6mm' : '8mm 11mm'};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  text-align: center;
}
.top-emblem {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${isA5 ? '1.5mm' : '2.8mm'};
}
.top-logo {
  width: ${isA5 ? '21mm' : '30mm'};
  height: ${isA5 ? '21mm' : '30mm'};
  object-fit: contain;
  display: block;
}
.brand-kicker {
  font-family: "Inter", sans-serif;
  font-size: ${isA5 ? '7pt' : '8.5pt'};
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: #D3B16B;
  margin: 0;
}
.doc-title {
  font-family: "Cormorant Garamond", "Literata", Georgia, serif;
  font-weight: 500;
  font-size: ${isA5 ? '18pt' : '25pt'};
  line-height: 1.12;
  color: #E7C983;
  margin: 0;
}
.doc-sub {
  font-family: "Literata", Georgia, serif;
  font-style: italic;
  font-size: ${isA5 ? '9.2pt' : '11.5pt'};
  color: #D9D0BE;
  margin: ${isA5 ? '1.5mm' : '2.5mm'} 0 0;
}
.meta-pill {
  font-family: "Inter", sans-serif;
  font-size: ${isA5 ? '7.2pt' : '8.6pt'};
  color: #B9AF9B;
  margin-top: ${isA5 ? '1.5mm' : '2.5mm'};
}
.free-box {
  padding: ${isA5 ? '3.5mm 4.5mm' : '5.5mm 8mm'};
  border-top: 0.7pt solid rgba(201, 164, 92, 0.4);
  border-bottom: 0.7pt solid rgba(201, 164, 92, 0.4);
}
.free-box h2 {
  font-family: "Inter", sans-serif;
  font-size: ${isA5 ? '7.8pt' : '9.5pt'};
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #E7C983;
  margin: 0 0 ${isA5 ? '1.8mm' : '2.5mm'};
}
.free-box p {
  font-size: ${isA5 ? '8.4pt' : '10.2pt'};
  line-height: 1.5;
  color: #ECE5D6;
  margin: 0;
}
.support-card {
  background: #141310;
  border: 0.8pt solid rgba(201, 164, 92, 0.55);
  border-radius: 3pt;
  padding: ${isA5 ? '4mm 4.5mm' : '6.5mm 8mm'};
  text-align: left;
}
.support-card h3 {
  font-family: "Inter", sans-serif;
  font-size: ${isA5 ? '7.6pt' : '9.2pt'};
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #D3B16B;
  margin: 0 0 ${isA5 ? '2mm' : '3mm'};
  text-align: center;
}
.support-intro {
  font-size: ${isA5 ? '7.8pt' : '9.4pt'};
  line-height: 1.45;
  color: #D8D0C0;
  margin: 0 0 ${isA5 ? '2.5mm' : '4mm'};
  text-align: center;
}
.support-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${isA5 ? '2mm 3.5mm' : '3mm 5mm'};
  font-family: "Inter", sans-serif;
  font-size: ${isA5 ? '7pt' : '8.4pt'};
  line-height: 1.4;
}
.support-item {
  border-left: 1.5pt solid #C9A45C;
  padding-left: ${isA5 ? '2.2mm' : '3mm'};
  color: #EFE8D8;
}
.support-item strong {
  display: block;
  color: #E7C983;
  font-size: ${isA5 ? '6.8pt' : '8pt'};
  letter-spacing: 0.04em;
}
.support-full {
  grid-column: 1 / -1;
}
.bottom-note {
  font-family: "Inter", sans-serif;
  font-size: ${isA5 ? '6.4pt' : '7.6pt'};
  line-height: 1.4;
  color: #9E9583;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${isA5 ? '3mm' : '5mm'};
  text-align: left;
  border-top: 0.6pt solid rgba(201, 164, 92, 0.35);
  padding-top: ${isA5 ? '2.8mm' : '4mm'};
}
.qr-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
}
.qr-box img {
  width: ${isA5 ? '18mm' : '25mm'};
  height: ${isA5 ? '18mm' : '25mm'};
  display: block;
  border: 0.6pt solid rgba(201, 164, 92, 0.5);
  border-radius: 2pt;
}
.qr-box span {
  font-size: ${isA5 ? '5.4pt' : '6.6pt'};
  color: #D3B16B;
  margin-top: 1mm;
}
</style>
</head>
<body>
  <section class="cover-sheet">
    ${coverB64 ? `<img src="data:${coverMime};base64,${coverB64}" alt="Okładka Biblia Christian Culture" />` : ''}
  </section>
  <section class="info-sheet">
    <div class="gold-frame">
      <div class="gold-frame-inner">
        <div class="top-emblem">
          ${logoB64 ? `<img class="top-logo" src="data:${logoMime};base64,${logoB64}" alt="Logo Biblia Christian Culture" />` : '<p class="brand-kicker">Biblia Christian Culture</p>'}
          <h1 class="doc-title">${esc(book.name)}</h1>
          <p class="doc-sub">${esc(scopeLabel)}</p>
          <div class="meta-pill">Wydanie ${esc(profile)}</div>
        </div>

        <div class="free-box">
          <h2>Słowo Boże całkowicie za darmo</h2>
          <p>„Darmo otrzymaliście, darmo dawajcie” (Mt 10,8). Ten przekład Pisma Świętego — tak jak Radio Christian Culture 24/7, Biblia Audio i Akademia Biblijna — jest udostępniany bezpłatnie dla każdego człowieka, dla wzrostu wiary i bliskiej relacji z Bogiem.</p>
        </div>

        <div class="support-card">
          <h3>Fundacja Christian Culture i Dobrowolne Wsparcie</h3>
          <p class="support-intro">Jeśli to Słowo buduje Twoje życie, możesz dobrowolnie wesprzeć rozwój przekładu oraz inicjatywę <strong>Fundacji Christian Culture</strong> (polskieradio.cc/fundacja):</p>
          <div class="support-grid">
            <div class="support-item"><strong>BLIK na telefon</strong>537 137 043</div>
            <div class="support-item"><strong>Strona wsparcia</strong>polskieradio.cc/wspieraj</div>
            <div class="support-item"><strong>Zrzutka.pl</strong>zrzutka.pl/z/ChristianCulture</div>
            <div class="support-item"><strong>Patronite / Revolut</strong>patronite.pl/CRISTIANCULTURE<br/>revolut.me/christianculture</div>
            <div class="support-item support-full"><strong>Przelew misyjny (treści biblijne i aplikacje · odbiorca: Cezary Rogowski)</strong>PLN: 48 2910 0006 0000 0000 0527 2629 &nbsp;|&nbsp; EUR / GBP / USD IBAN: LT23 3250 0920 7156 6231</div>
          </div>
        </div>

        <div class="bottom-note">
          <div>
            <div>Strona główna i aktualizacje: <strong style="color:#E7C983;">${esc(canonicalUrl)}</strong></div>
            <div>Podstawa tekstualna: WLC / OSHB (ST) oraz SBLGNT / STEPBible (NT).</div>
          </div>
          ${qrB64 ? `<div class="qr-box"><img src="data:${qrMime};base64,${qrB64}" alt="Kod QR do strony Biblia Christian Culture" /><span>Zeskanuj QR</span></div>` : ''}
        </div>
      </div>
    </div>
  </section>
</body>
</html>`;
}

async function generatePdfBuffer({ browser, book, chapters, profile, format, scopeLabel, canonicalUrl, fontCss }) {
  const rev = resolveLatestRevision(chapters);
  const statusLabel = resolveExportStatusLabel(chapters);
  const bodyHtml = chapters.map((ch) => renderChapterBodyHtml(book, ch, profile)).join('\n');

  const frontHtml = renderFrontPagesHtml({
    format,
    book,
    profile,
    scopeLabel,
    rev,
    statusLabel,
    updatedAt: resolveLatestUpdatedAt(chapters),
    canonicalUrl,
    fontCss
  });

  const bodyDocHtml = `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8" />
<title>${esc(book.name)} — Biblia Christian Culture</title>
<style>
${fontCss}
@page {
  size: ${format};
  margin: ${format === 'A5' ? '16mm 14mm 18mm' : '20mm 20mm 22mm'};
}
body {
  background: #FFFFFF;
  color: #1A1C19;
  font-family: "Literata", "Noto Serif", Georgia, serif;
  font-size: ${format === 'A5' ? '10.4pt' : '11.2pt'};
  line-height: 1.65;
  margin: 0;
}
.title-page {
  padding-top: 24mm;
  padding-bottom: 10mm;
  border-bottom: 1px solid #C8C1B4;
  margin-bottom: 12mm;
  page-break-after: always;
}
.kicker {
  font-family: "Inter", sans-serif;
  font-size: 8.5pt;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #7A5828;
  margin: 0 0 8px;
}
h1 {
  font-size: ${format === 'A5' ? '20pt' : '24pt'};
  margin: 0 0 8px;
  color: #111111;
}
.sub {
  font-size: 11pt;
  color: #4A4D47;
  margin: 0 0 18px;
}
.meta-box {
  font-family: "Inter", sans-serif;
  font-size: 8.5pt;
  color: #3D403A;
  border-left: 2px solid #A77D48;
  padding-left: 10px;
}
h2 {
  font-size: ${format === 'A5' ? '14pt' : '16pt'};
  margin: 0 0 6px;
  color: #111111;
  break-after: avoid;
}
h3 {
  font-family: "Inter", sans-serif;
  font-size: 10pt;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #7A5828;
  margin: 14px 0 8px;
  break-after: avoid;
}
h3.pericope {
  font-family: "Literata", Georgia, serif;
  font-weight: 400;
  font-size: 11.5pt;
  text-transform: none;
  letter-spacing: 0;
  color: #84662D;
  margin: 14px 0 6px;
  break-after: avoid;
}
.meta-line, .muted-note {
  font-family: "Inter", sans-serif;
  font-size: 8.5pt;
  color: #585751;
}
.verse-line {
  margin: 0 0 0.55em;
  text-align: left;
  break-inside: avoid;
}
.v-num {
  font-family: "Inter", sans-serif;
  font-size: 0.72em;
  font-weight: 700;
  color: #7A5828;
  vertical-align: super;
  margin-right: 3px;
}
.study-card {
  border: 1px solid #DDD6C8;
  border-radius: 4px;
  padding: 8px 10px;
  margin-bottom: 8px;
  break-inside: avoid;
}
.study-card p { margin: 0 0 4px; font-size: 9.2pt; }
.ref-tag { font-family: "Inter", sans-serif; font-weight: 600; color: #7A5828; font-size: 8.4pt !important; }
.greek-text { font-family: "Literata", "Noto Serif", serif; font-size: 10.5pt !important; direction: ltr; }
.hebrew-text { font-family: "Noto Serif Hebrew", serif; font-size: 12pt !important; direction: rtl; text-align: right; }
.chapter-block { margin-bottom: 14mm; }
.colophon {
  margin-top: 14mm;
  padding-top: 8px;
  border-top: 1px solid #DDD6C8;
  font-family: "Inter", sans-serif;
  font-size: 8pt;
  color: #585751;
}
</style>
</head>
<body>
  ${bodyHtml}
  <footer class="colophon">
    <p style="margin:0;">Biblia Christian Culture · Bezpłatnie do czytania i pobrania: ${esc(canonicalUrl)} · Wsparcie misji i Fundacji: https://polskieradio.cc/wspieraj (BLIK 537 137 043)</p>
  </footer>
</body>
</html>`;

  const frontPage = await browser.newPage();
  const bodyPage = await browser.newPage();
  try {
    await frontPage.setContent(frontHtml, { waitUntil: 'load' });
    await frontPage.evaluate(() => document.fonts.ready);
    const frontPdf = await frontPage.pdf({
      format,
      printBackground: true,
      displayHeaderFooter: false,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' }
    });

    await bodyPage.setContent(bodyDocHtml, { waitUntil: 'load' });
    await bodyPage.evaluate(() => document.fonts.ready);
    const bodyPdf = await bodyPage.pdf({
      format,
      printBackground: true,
      outline: true,
      displayHeaderFooter: true,
      headerTemplate: `<div style="width:100%;font-family:sans-serif;font-size:7pt;color:#666;padding:0 14mm;display:flex;justify-content:space-between;"><span>Biblia Christian Culture · ${esc(book.name)}</span><span>Wydanie ${esc(profile)}</span></div>`,
      footerTemplate: `<div style="width:100%;font-family:sans-serif;font-size:7.5pt;color:#555;padding:0 14mm;display:flex;justify-content:space-between;"><span>${esc(canonicalUrl)}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`
    });

    const outDoc = await PDFDocument.create();
    const frontDoc = await PDFDocument.load(frontPdf);
    const bodyDoc = await PDFDocument.load(bodyPdf);
    for (const pg of await outDoc.copyPages(frontDoc, frontDoc.getPageIndices())) {
      outDoc.addPage(pg);
    }
    for (const pg of await outDoc.copyPages(bodyDoc, bodyDoc.getPageIndices())) {
      outDoc.addPage(pg);
    }
    const mergedBytes = Buffer.from(await outDoc.save());
    return { buffer: mergedBytes, pageCount: outDoc.getPageCount(), frontPageCount: frontDoc.getPageCount() };
  } finally {
    await frontPage.close();
    await bodyPage.close();
  }
}

function generateEpubBuffer({ book, chapters, profile, scopeLabel, canonicalUrl, coverPng }) {
  const rev = resolveLatestRevision(chapters);
  const statusLabel = resolveExportStatusLabel(chapters);
  const fullTitle = `Biblia Christian Culture: ${book.name} (${scopeLabel}, ${profile})`;

  const epubCss = `body{font-family:Georgia,serif;line-height:1.68;color:#1a1c19;margin:5%;padding:0;}
h1,h2,h3{font-family:Georgia,serif;color:#111;}
.kicker,.meta-line,.ref-tag,.muted-note{font-family:sans-serif;font-size:0.82em;color:#585751;}
.v-num{font-family:sans-serif;font-size:0.72em;font-weight:bold;color:#7A5828;vertical-align:super;margin-right:0.25em;}
.verse-line{margin:0 0 0.65em;text-align:left;}
.study-card{border:1px solid #d5cebf;padding:0.65em 0.8em;margin:0 0 0.7em;border-radius:4px;}
.hebrew-text{text-align:right;font-size:1.15em;line-height:1.85;}
.bcc-front-wrap{background-color:#0B0B0A;color:#EFE8D8;border:2px solid #C9A45C;padding:1.2em;text-align:center;}
.bcc-front-inner{border:1px solid #8A6D3B;padding:1.2em 1em;}
.bcc-front-kicker{font-family:sans-serif;font-size:0.78em;letter-spacing:0.2em;text-transform:uppercase;color:#D3B16B;margin:0 0 0.5em;}
.bcc-front-title{font-family:Georgia,serif;color:#E7C983;margin:0.2em 0;font-size:1.7em;}
.bcc-front-sub{font-style:italic;color:#D9D0BE;margin:0 0 0.6em;}
.bcc-front-free{border-top:1px solid #8A6D3B;border-bottom:1px solid #8A6D3B;padding:0.9em 0.4em;margin:1em 0;color:#EFE8D8;}
.bcc-front-free h2{color:#E7C983;font-family:sans-serif;font-size:0.9em;letter-spacing:0.12em;text-transform:uppercase;margin:0 0 0.4em;}
.bcc-front-support{background-color:#141310;border:1px solid #8A6D3B;padding:0.9em;margin:1em 0;text-align:left;color:#EFE8D8;}
.bcc-front-support h3{color:#D3B16B;font-family:sans-serif;font-size:0.88em;letter-spacing:0.1em;text-transform:uppercase;margin:0 0 0.5em;text-align:center;}
.bcc-front-support a{color:#E7C983;}`;

  const hasLogoPng = fs.existsSync(OFFICIAL_LOGO_PNG);
  const hasQrPng = fs.existsSync(OFFICIAL_QR_PNG);
  const manifestItems = [
    '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
    '<item id="css" href="style.css" media-type="text/css"/>',
    '<item id="cover-image" href="cover.png" media-type="image/png" properties="cover-image"/>',
    ...(hasLogoPng ? ['<item id="bcc-logo-img" href="logo.png" media-type="image/png"/>'] : []),
    ...(hasQrPng ? ['<item id="bcc-qr-img" href="qr.png" media-type="image/png"/>'] : []),
    '<item id="coverpage" href="cover.xhtml" media-type="application/xhtml+xml"/>',
    '<item id="titlepage" href="title.xhtml" media-type="application/xhtml+xml"/>'
  ];
  const spineItems = [
    '<itemref idref="coverpage"/>',
    '<itemref idref="titlepage"/>'
  ];
  const navLinks = [
    '<li><a href="title.xhtml">Strona tytułowa i informacje</a></li>'
  ];
  const zipEntries = [
    { name: 'mimetype', data: Buffer.from('application/epub+zip', 'ascii'), store: true },
    {
      name: 'META-INF/container.xml',
      data: `<?xml version="1.0" encoding="utf-8"?>\n<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/package.opf" media-type="application/oebps-package+xml"/></rootfiles></container>\n`
    },
    { name: 'OEBPS/style.css', data: epubCss },
    { name: 'OEBPS/cover.png', data: coverPng },
    ...(hasLogoPng ? [{ name: 'OEBPS/logo.png', data: fs.readFileSync(OFFICIAL_LOGO_PNG) }] : []),
    ...(hasQrPng ? [{ name: 'OEBPS/qr.png', data: fs.readFileSync(OFFICIAL_QR_PNG) }] : []),
    {
      name: 'OEBPS/cover.xhtml',
      data: `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="pl" lang="pl"><head><meta charset="utf-8"/><title>Okładka</title></head><body style="margin:0;padding:0;background-color:#0B0B0A;text-align:center;"><p style="margin:0;"><img src="cover.png" alt="Okładka: ${esc(fullTitle)}" style="max-width:100%;height:auto;"/></p></body></html>\n`
    },
    {
      name: 'OEBPS/title.xhtml',
      data: `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="pl" lang="pl"><head><meta charset="utf-8"/><title>${esc(fullTitle)}</title><link rel="stylesheet" type="text/css" href="style.css"/></head><body style="margin:3%;background-color:#0B0B0A;color:#EFE8D8;"><div class="bcc-front-wrap"><div class="bcc-front-inner">${hasLogoPng ? '<p style="margin:0 0 0.4em;"><img src="logo.png" alt="Logo Biblia Christian Culture" style="width:120px;height:120px;"/></p>' : '<p class="bcc-front-kicker">Biblia Christian Culture</p>'}<h1 class="bcc-front-title">${esc(book.name)}</h1><p class="bcc-front-sub">${esc(scopeLabel)}</p><p class="meta-line" style="color:#B9AF9B;">Wydanie ${esc(profile)}</p><div class="bcc-front-free"><h2>Słowo Boże całkowicie za darmo</h2><p>„Darmo otrzymaliście, darmo dawajcie” (Mt 10,8). Ten przekład Pisma Świętego — podobnie jak Radio Christian Culture 24/7, Biblia Audio i Akademia Biblijna — jest i pozostanie całkowicie bezpłatny dla każdego człowieka.</p></div><div class="bcc-front-support"><h3>Fundacja Christian Culture i Dobrowolne Wsparcie</h3><p style="margin:0 0 0.5em;">Możesz dobrowolnie wesprzeć rozwój przekładu, serwery oraz inicjatywę <a href="https://polskieradio.cc/fundacja/">Fundacji Christian Culture</a>:</p><p style="margin:0 0 0.35em;"><strong>BLIK na telefon:</strong> 537 137 043</p><p style="margin:0 0 0.35em;"><strong>Strona wsparcia:</strong> <a href="https://polskieradio.cc/wspieraj">https://polskieradio.cc/wspieraj</a></p><p style="margin:0 0 0.35em;"><strong>Zrzutka.pl:</strong> <a href="https://zrzutka.pl/z/ChristianCulture">https://zrzutka.pl/z/ChristianCulture</a></p><p style="margin:0 0 0.35em;"><strong>Patronite:</strong> <a href="https://patronite.pl/CRISTIANCULTURE">https://patronite.pl/CRISTIANCULTURE</a></p><p style="margin:0 0 0.35em;"><strong>Revolut:</strong> <a href="https://revolut.me/christianculture">https://revolut.me/christianculture</a></p><p style="margin:0;"><strong>Przelew misyjny (treści biblijne i aplikacje · Cezary Rogowski):</strong><br/>PLN: 48 2910 0006 0000 0000 0527 2629<br/>EUR / GBP / USD IBAN: LT23 3250 0920 7156 6231</p></div>${hasQrPng ? '<p style="margin:0.8em 0 0.3em;"><img src="qr.png" alt="Kod QR do strony Biblia Christian Culture" style="width:128px;height:128px;"/></p>' : ''}<p class="meta-line" style="color:#9E9583;">Kanoniczny adres: <a href="${esc(canonicalUrl)}" style="color:#E7C983;">${esc(canonicalUrl)}</a><br/>Podstawa tekstualna: WLC / OSHB (ST) oraz SBLGNT / STEPBible (NT).</p></div></div></body></html>\n`
    }
  ];

  for (const ch of chapters) {
    const fname = `ch_${String(ch.chapter).padStart(3, '0')}.xhtml`;
    const id = `ch${ch.chapter}`;
    const body = renderChapterBodyHtml(book, ch, profile);
    const xhtml = `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="pl" lang="pl"><head><meta charset="utf-8"/><title>${esc(book.name)} ${ch.chapter}</title><link rel="stylesheet" type="text/css" href="style.css"/></head><body>${body}<p class="muted-note">Czytaj online lub podaj dalej: <a href="${esc(canonicalUrl)}">${esc(canonicalUrl)}</a></p></body></html>\n`;
    zipEntries.push({ name: `OEBPS/${fname}`, data: xhtml });
    manifestItems.push(`<item id="${id}" href="${fname}" media-type="application/xhtml+xml"/>`);
    spineItems.push(`<itemref idref="${id}"/>`);
    navLinks.push(`<li><a href="${fname}">${esc(book.name)} — ${esc(getChapterUnitLabel(book, ch.chapter))}</a></li>`);
  }

  const navXhtml = `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="pl" lang="pl"><head><meta charset="utf-8"/><title>Spis treści</title><link rel="stylesheet" type="text/css" href="style.css"/></head><body><nav epub:type="toc" id="toc"><h1>Spis treści</h1><ol>${navLinks.join('\n')}</ol></nav></body></html>\n`;
  zipEntries.push({ name: 'OEBPS/nav.xhtml', data: navXhtml });

  const uuidSeed = crypto.createHash('md5').update(`${book.bookId}-${scopeLabel}-${profile}-${rev}`).digest('hex');
  const uuid = `urn:uuid:${uuidSeed.slice(0, 8)}-${uuidSeed.slice(8, 12)}-${uuidSeed.slice(12, 16)}-${uuidSeed.slice(16, 20)}-${uuidSeed.slice(20, 32)}`;
  const opf = `<?xml version="1.0" encoding="utf-8"?>\n<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="bookid" version="3.0" xml:lang="pl"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="bookid">${uuid}</dc:identifier><dc:title>${esc(fullTitle)}</dc:title><dc:creator>Christian Culture</dc:creator><dc:publisher>Christian Culture</dc:publisher><dc:language>pl</dc:language><meta property="dcterms:modified">${resolveLatestUpdatedAt(chapters)}T12:00:00Z</meta></metadata><manifest>${manifestItems.join('\n')}</manifest><spine>${spineItems.join('\n')}</spine></package>\n`;
  zipEntries.push({ name: 'OEBPS/package.opf', data: opf });

  return buildEpubZipBuffer(zipEntries);
}

export function findEpubCheckJar() {
  if (process.env.EPUBCHECK_JAR && fs.existsSync(process.env.EPUBCHECK_JAR)) {
    return process.env.EPUBCHECK_JAR;
  }
  if (fs.existsSync(SCRATCH_EPUBCHECK_ROOT)) {
    const stack = [SCRATCH_EPUBCHECK_ROOT];
    while (stack.length) {
      const dir = stack.pop();
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) stack.push(full);
        else if (entry.name === 'epubcheck.jar') return full;
      }
    }
  }
  return null;
}

export function runEpubCheck(epubPath, jarPath = findEpubCheckJar()) {
  if (!jarPath) return { checked: false, status: 'BLOCKED', reason: 'epubcheck.jar not found' };
  const out = execFileSync('java', ['-jar', jarPath, epubPath], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  return { checked: true, status: 'PASS', output: out.trim() };
}

export async function exportChaptersSet({
  book,
  chapters,
  outDir = OUT_EXPORTS_DIR,
  baseUrl = `${CANON_BASE}/exports`,
  scopeSlug,
  scopeLabel,
  canonicalUrl,
  profiles = ['czytelnicze', 'studyjne'],
  formats = ['pdf-a5', 'pdf-a4', 'epub', 'txt'],
  validateEpub = true
}) {
  fs.mkdirSync(outDir, { recursive: true });
  const fontCss = inlineFontsCss();
  const rev = resolveLatestRevision(chapters);
  const status = chapters.every((c) => c.status === 'published') ? 'published' : 'draft';
  const statusLabel = resolveExportStatusLabel(chapters);
  const coverPng = await generateCoverPngBuffer({
    title: book.name,
    subtitle: 'Biblia Christian Culture',
    scopeLabel,
    revision: rev,
    statusLabel
  });

  const needsPdf = formats.includes('pdf-a5') || formats.includes('pdf-a4');
  const browser = needsPdf ? await chromium.launch({ headless: true }) : null;
  const epubJar = validateEpub ? findEpubCheckJar() : null;
  const files = [];

  try {
    for (const profile of profiles) {
      if (formats.includes('txt')) {
        const name = `bcc-${scopeSlug}-pl-${profile}-v${rev}.txt`;
        const full = path.join(outDir, name);
        atomicWriteBuffer(full, buildTxtContent({ book, chapters, profile, scopeLabel, canonicalUrl }));
        files.push({
          bookId: book.bookId,
          bookName: book.name,
          filename: name,
          label: `${scopeLabel} (${profile}) · TXT`,
          scope: scopeSlug,
          scopeLabel,
          profile,
          format: 'TXT',
          mime: 'text/plain; charset=utf-8',
          revision: rev,
          status,
          bytes: fs.statSync(full).size,
          sha256: sha256File(full),
          url: `${baseUrl}/${name}`
        });
      }

      if (formats.includes('epub')) {
        const name = `bcc-${scopeSlug}-pl-${profile}-v${rev}.epub`;
        const full = path.join(outDir, name);
        atomicWriteBuffer(full, generateEpubBuffer({ book, chapters, profile, scopeLabel, canonicalUrl, coverPng }));
        const ec = validateEpub ? runEpubCheck(full, epubJar) : { checked: false, status: 'SKIPPED' };
        files.push({
          bookId: book.bookId,
          bookName: book.name,
          filename: name,
          label: `${scopeLabel} (${profile}) · EPUB 3`,
          scope: scopeSlug,
          scopeLabel,
          profile,
          format: 'EPUB',
          mime: 'application/epub+zip',
          revision: rev,
          status,
          epubcheck: ec.status,
          bytes: fs.statSync(full).size,
          sha256: sha256File(full),
          url: `${baseUrl}/${name}`
        });
      }

      if (formats.includes('pdf-a5')) {
        const name = `bcc-${scopeSlug}-pl-${profile}-v${rev}.pdf`;
        const full = path.join(outDir, name);
        const { buffer, pageCount } = await generatePdfBuffer({
          browser,
          book,
          chapters,
          profile,
          format: 'A5',
          scopeLabel,
          canonicalUrl,
          fontCss
        });
        atomicWriteBuffer(full, buffer);
        files.push({
          bookId: book.bookId,
          bookName: book.name,
          filename: name,
          label: `${scopeLabel} (${profile}) · PDF A5`,
          scope: scopeSlug,
          scopeLabel,
          profile,
          format: 'PDF A5',
          mime: 'application/pdf',
          revision: rev,
          status,
          pages: pageCount,
          bytes: fs.statSync(full).size,
          sha256: sha256File(full),
          url: `${baseUrl}/${name}`
        });
      }

      if (formats.includes('pdf-a4')) {
        const name = `bcc-${scopeSlug}-pl-${profile}-a4-v${rev}.pdf`;
        const full = path.join(outDir, name);
        const { buffer, pageCount } = await generatePdfBuffer({
          browser,
          book,
          chapters,
          profile,
          format: 'A4',
          scopeLabel,
          canonicalUrl,
          fontCss
        });
        atomicWriteBuffer(full, buffer);
        files.push({
          bookId: book.bookId,
          bookName: book.name,
          filename: name,
          label: `${scopeLabel} (${profile}) · PDF A4`,
          scope: scopeSlug,
          scopeLabel,
          profile,
          format: 'PDF A4',
          mime: 'application/pdf',
          revision: rev,
          status,
          pages: pageCount,
          bytes: fs.statSync(full).size,
          sha256: sha256File(full),
          url: `${baseUrl}/${name}`
        });
      }
    }
  } finally {
    if (browser) await browser.close();
  }

  return files;
}

export async function buildAllOfficialExports() {
  const val = runBccValidation();
  if (!val.ok) throw new Error('Validation failed: ' + val.errors.join('\n'));
  const { booksCatalog, chapters, changelog } = loadBccData();
  const jhnBook = booksCatalog.books.find((b) => b.bookId === 'JHN');
  const jhnChapters = chapters.filter((c) => c.bookId === 'JHN').sort((a, b) => a.chapter - b.chapter);
  const jhn1 = jhnChapters[0];

  if (fs.existsSync(OUT_EXPORTS_DIR)) {
    for (const f of fs.readdirSync(OUT_EXPORTS_DIR)) {
      if (/\.(pdf|epub|txt)$/i.test(f)) fs.unlinkSync(path.join(OUT_EXPORTS_DIR, f));
    }
  }

  const allFiles = [];
  const booksWithChapters = [...booksCatalog.books]
    .sort((a, b) => a.order - b.order)
    .map((book) => ({
      book,
      chapters: chapters.filter((c) => c.bookId === book.bookId && c.status === 'published').sort((a, b) => a.chapter - b.chapter)
    }))
    .filter((entry) => entry.chapters.length > 0);

  for (const { book, chapters: bookChapters } of booksWithChapters) {
    const ch1 = bookChapters[0];
    const shortPrefix = (ch1.shortRef || `${book.bookId} 1`).replace(/\s+\d+$/, '');
    const bookPrefix = book.bookId === 'JHN' ? '' : `${book.name} — `;
    const unitSingle = book.bookId === 'PSA' ? 'Psalm 1' : 'Rozdział 1';
    const unitPlural = book.bookId === 'PSA' ? 'psalmów' : 'rozdziałów';

    allFiles.push(
      ...(await exportChaptersSet({
        book,
        chapters: [ch1],
        scopeSlug: `${book.slug}-01`,
        scopeLabel: `${bookPrefix}${unitSingle} (wersety 1–${ch1.verses.length} z ${ch1.expectedVerseCount})`,
        canonicalUrl: `${CANON_BASE}/${book.slug}/1/`
      }))
    );

    const maxCh = bookChapters[bookChapters.length - 1];
    const totalBookVerses = bookChapters.reduce((acc, c) => acc + c.verses.length, 0);
    const padMax = String(maxCh.chapter).padStart(2, '0');
    const padCount = String(book.chapterCount).padStart(2, '0');
    const rangeSlug = maxCh.chapter > 1
      ? `${book.slug}-zakres-01-${padMax}-z-${padCount}`
      : `${book.slug}-zakres-01-z-${padCount}`;
    const rangeLabel = maxCh.chapter > 1
      ? `${bookPrefix}Zakres 1–${maxCh.chapter} z ${book.chapterCount} ${unitPlural} (${shortPrefix} 1–${maxCh.chapter} · ${totalBookVerses} wersetów)`
      : `${bookPrefix}Zakres 1 z ${book.chapterCount} ${unitPlural} (${shortPrefix} 1:1–${ch1.verses.length})`;

    allFiles.push(
      ...(await exportChaptersSet({
        book,
        chapters: bookChapters,
        scopeSlug: rangeSlug,
        scopeLabel: rangeLabel,
        canonicalUrl: `${CANON_BASE}/${book.slug}/`,
        formats: ['pdf-a5', 'pdf-a4', 'epub', 'txt']
      }))
    );
  }

  const allPublishedChapters = booksWithChapters.flatMap((b) => b.chapters);
  const manifest = {
    schemaVersion: '1.0.0',
    generatedAt: new Date().toISOString(),
    edition: 'bcc-pl',
    revision: (changelog && changelog.latestRevision) || jhn1.revision,
    status: allPublishedChapters.every((c) => c.status === 'published') ? 'published' : 'draft',
    reviewStatus: allPublishedChapters.every((c) => c.reviewStatus === 'verified') ? 'verified' : 'pending',
    filesCount: allFiles.length,
    files: allFiles
  };
  atomicWriteBuffer(path.join(OUT_EXPORTS_DIR, 'manifest.json'), Buffer.from(JSON.stringify(manifest, null, 2) + '\n', 'utf8'));
  return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildAllOfficialExports()
    .then((m) => {
      console.log(JSON.stringify({ ok: true, filesCount: m.filesCount, epubChecks: m.files.filter((f) => f.format === 'EPUB').map((f) => ({ name: f.filename, epubcheck: f.epubcheck })) }, null, 2));
    })
    .catch((err) => {
      console.error('EXPORT FAILED:', err);
      process.exit(1);
    });
}
