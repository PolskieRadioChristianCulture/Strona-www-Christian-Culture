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
    <text x="400" y="700" fill="#B6B5AC" font-family="sans-serif" font-size="20" text-anchor="middle">Wersja ${esc(revision)} · ${esc(statusLabel)}</text>
    <text x="400" y="1060" fill="#B6B5AC" font-family="sans-serif" font-size="20" text-anchor="middle">polskieradio.cc/biblia-christian-culture</text>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

export function buildTxtContent({ book, chapters, profile, scopeLabel, canonicalUrl }) {
  const rev = chapters[0].revision;
  const statusLabel = chapters.every((c) => c.status === 'published')
    ? 'wydanie zatwierdzone'
    : 'propozycja robocza (przed niezależną recenzją)';
  const lines = [
    'BIBLIA CHRISTIAN CULTURE (BCC)',
    `${book.name} — ${scopeLabel}`,
    `Profil: ${profile} | Wersja: ${rev} | Status: ${statusLabel} | Data: ${chapters[0].updatedAt}`,
    `Adres kanoniczny: ${canonicalUrl}`,
    `Uwaga do źródeł: wybór podstawy tekstualnej i licencja końcowa oczekują na decyzję L0 (zob. NOTICE).`,
    '====================================================================',
    ''
  ];

  for (const ch of chapters) {
    lines.push(`${book.name}, Rozdział ${ch.chapter} (wersety ${ch.verses[0].number}–${ch.verses[ch.verses.length - 1].number} z ${ch.expectedVerseCount})`);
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
        lines.push('', '--- WARSTWA ORYGINAŁU (DO WERYFIKACJI) ---', '');
        for (const o of ch.originalLayer) {
          lines.push(`[${o.verseId}] ${o.greekFocus || o.hebrewFocus || ''}`);
          if (o.transliteration) lines.push(`Transliteracja: ${o.transliteration}`);
          if (o.literalGloss) lines.push(`Glos dosłowny: ${o.literalGloss}`);
          lines.push('');
        }
      }
      if (Array.isArray(ch.studyNotes) && ch.studyNotes.length) {
        lines.push('--- STUDIUM I ETYMOLOGIA (DO WERYFIKACJI) ---', '');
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

  if (profile === 'czytelnicze') {
    return `<section class="chapter-block">
      <h2>${esc(book.name)} — Rozdział ${ch.chapter}</h2>
      <p class="meta-line">Zakres: wersety ${ch.verses[0].number}–${ch.verses[ch.verses.length - 1].number} z ${ch.expectedVerseCount}</p>
      ${versesHtml}
      ${footnotesHtml}
      ${partialNote}
    </section>`;
  }

  const origHtml = (ch.verses || [])
    .map((v) => {
      const o = origById.get(v.sourceRefs?.[0]);
      if (!o) return '';
      const origText = o.greekFocus || o.hebrewFocus || '';
      const dir = o.direction === 'rtl' ? 'rtl' : 'ltr';
      const cls = o.language === 'he' ? 'hebrew-text' : 'greek-text';
      return `<div class="study-card">
        <p class="ref-tag">${esc(v.id)} · ${esc(o.verificationStatus || 'do weryfikacji')}</p>
        <p class="${cls}" dir="${dir}" lang="${esc(o.language || 'grc')}">${esc(origText)}</p>
        ${o.transliteration ? `<p class="translit"><em>${esc(o.transliteration)}</em></p>` : ''}
        ${o.literalGloss ? `<p class="gloss"><strong>Glos dosłowny:</strong> ${esc(o.literalGloss)}</p>` : ''}
      </div>`;
    })
    .join('\n');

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
    <h2>${esc(book.name)} — Rozdział ${ch.chapter}</h2>
    <p class="meta-line">Zakres: wersety ${ch.verses[0].number}–${ch.verses[ch.verses.length - 1].number} z ${ch.expectedVerseCount}</p>
    ${versesHtml}
    ${footnotesHtml}
    ${partialNote}
    ${origHtml ? `<h3>Warstwa oryginału (do weryfikacji)</h3>${origHtml}` : ''}
    ${studyHtml ? `<h3>Studium, etymologia i gramatyka</h3>${studyHtml}` : ''}
    ${variantHtml ? `<h3>Warianty i przypisy tekstualne</h3>${variantHtml}` : ''}
    ${reflHtml ? `<h3>Rozważanie osobiste (odrębne od przekładu)</h3>${reflHtml}` : ''}
  </section>`;
}

async function generatePdfBuffer({ browser, book, chapters, profile, format, scopeLabel, canonicalUrl, fontCss }) {
  const rev = chapters[0].revision;
  const statusLabel = chapters.every((c) => c.status === 'published')
    ? 'wydanie zatwierdzone'
    : 'propozycja robocza (bez niezależnej recenzji)';
  const bodyHtml = chapters.map((ch) => renderChapterBodyHtml(book, ch, profile)).join('\n');

  const html = `<!DOCTYPE html>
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
  <section class="title-page">
    <p class="kicker">Biblia Christian Culture (BCC) · Wydanie ${esc(profile)}</p>
    <h1>${esc(book.name)}</h1>
    <p class="sub">${esc(scopeLabel)} · Format ${esc(format)}</p>
    <div class="meta-box">
      <p style="margin:0 0 4px;"><strong>Wersja:</strong> ${esc(rev)} · <strong>Status:</strong> ${esc(statusLabel)} · <strong>Data:</strong> ${esc(chapters[0].updatedAt)}</p>
      <p style="margin:0 0 4px;"><strong>Adres kanoniczny:</strong> ${esc(canonicalUrl)}</p>
      <p style="margin:0;"><strong>Źródła i licencje:</strong> wybór podstawy tekstualnej oraz licencja końcowa przekładu oczekują na decyzję L0 (szczegóły w pliku NOTICE).</p>
    </div>
  </section>
  ${bodyHtml}
  <footer class="colophon">
    <p style="margin:0;">Biblia Christian Culture (BCC) · v${esc(rev)} · ${esc(statusLabel)} · Bezpłatnie do czytania i pobrania: ${esc(canonicalUrl)}</p>
  </footer>
</body>
</html>`;

  const page = await browser.newPage();
  try {
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const rawPdf = await page.pdf({
      format,
      printBackground: true,
      outline: true,
      displayHeaderFooter: true,
      headerTemplate: `<div style="width:100%;font-family:sans-serif;font-size:7pt;color:#666;padding:0 14mm;display:flex;justify-content:space-between;"><span>Biblia Christian Culture · ${esc(book.name)}</span><span>v${esc(rev)}</span></div>`,
      footerTemplate: `<div style="width:100%;font-family:sans-serif;font-size:7.5pt;color:#555;padding:0 14mm;display:flex;justify-content:space-between;"><span>${esc(canonicalUrl)}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`
    });
    const doc = await PDFDocument.load(rawPdf);
    return { buffer: Buffer.from(rawPdf), pageCount: doc.getPageCount() };
  } finally {
    await page.close();
  }
}

function generateEpubBuffer({ book, chapters, profile, scopeLabel, canonicalUrl, coverPng }) {
  const rev = chapters[0].revision;
  const statusLabel = chapters.every((c) => c.status === 'published')
    ? 'wydanie zatwierdzone'
    : 'propozycja robocza (bez niezależnej recenzji)';
  const fullTitle = `Biblia Christian Culture: ${book.name} (${scopeLabel}, ${profile})`;

  const epubCss = `body{font-family:Georgia,serif;line-height:1.68;color:#1a1c19;margin:5%;padding:0;}
h1,h2,h3{font-family:Georgia,serif;color:#111;}
.kicker,.meta-line,.ref-tag,.muted-note{font-family:sans-serif;font-size:0.82em;color:#585751;}
.v-num{font-family:sans-serif;font-size:0.72em;font-weight:bold;color:#7A5828;vertical-align:super;margin-right:0.25em;}
.verse-line{margin:0 0 0.65em;text-align:left;}
.study-card{border:1px solid #d5cebf;padding:0.65em 0.8em;margin:0 0 0.7em;border-radius:4px;}
.hebrew-text{text-align:right;}`;

  const manifestItems = [
    '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
    '<item id="css" href="style.css" media-type="text/css"/>',
    '<item id="cover-image" href="cover.png" media-type="image/png" properties="cover-image"/>',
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
    {
      name: 'OEBPS/cover.xhtml',
      data: `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="pl" lang="pl"><head><meta charset="utf-8"/><title>Okładka</title></head><body style="margin:0;text-align:center;"><p><img src="cover.png" alt="Okładka: ${esc(fullTitle)}"/></p></body></html>\n`
    },
    {
      name: 'OEBPS/title.xhtml',
      data: `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="pl" lang="pl"><head><meta charset="utf-8"/><title>${esc(fullTitle)}</title><link rel="stylesheet" type="text/css" href="style.css"/></head><body><p class="kicker">Biblia Christian Culture (BCC)</p><h1>${esc(book.name)}</h1><p class="meta-line">${esc(scopeLabel)} · Profil: ${esc(profile)} · Wersja: ${esc(rev)} (${esc(statusLabel)})</p><p class="meta-line">Data: ${esc(chapters[0].updatedAt)} · Kanoniczny adres: <a href="${esc(canonicalUrl)}">${esc(canonicalUrl)}</a></p><p class="muted-note">Wybór podstawy tekstualnej oraz licencja końcowa przekładu oczekują na decyzję L0.</p></body></html>\n`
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
    navLinks.push(`<li><a href="${fname}">${esc(book.name)} — Rozdział ${ch.chapter}</a></li>`);
  }

  const navXhtml = `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="pl" lang="pl"><head><meta charset="utf-8"/><title>Spis treści</title><link rel="stylesheet" type="text/css" href="style.css"/></head><body><nav epub:type="toc" id="toc"><h1>Spis treści</h1><ol>${navLinks.join('\n')}</ol></nav></body></html>\n`;
  zipEntries.push({ name: 'OEBPS/nav.xhtml', data: navXhtml });

  const uuidSeed = crypto.createHash('md5').update(`${book.bookId}-${scopeLabel}-${profile}-${rev}`).digest('hex');
  const uuid = `urn:uuid:${uuidSeed.slice(0, 8)}-${uuidSeed.slice(8, 12)}-${uuidSeed.slice(12, 16)}-${uuidSeed.slice(16, 20)}-${uuidSeed.slice(20, 32)}`;
  const opf = `<?xml version="1.0" encoding="utf-8"?>\n<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="bookid" version="3.0" xml:lang="pl"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="bookid">${uuid}</dc:identifier><dc:title>${esc(fullTitle)}</dc:title><dc:creator>Christian Culture</dc:creator><dc:publisher>Christian Culture</dc:publisher><dc:language>pl</dc:language><meta property="dcterms:modified">${chapters[0].updatedAt}T12:00:00Z</meta></metadata><manifest>${manifestItems.join('\n')}</manifest><spine>${spineItems.join('\n')}</spine></package>\n`;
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
  const rev = chapters[0].revision;
  const status = chapters.every((c) => c.status === 'published') ? 'published' : 'draft';
  const statusLabel = status === 'published' ? 'zatwierdzone' : 'propozycja robocza';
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
  const { booksCatalog, chapters } = loadBccData();
  const jhnBook = booksCatalog.books.find((b) => b.bookId === 'JHN');
  const jhnChapters = chapters.filter((c) => c.bookId === 'JHN').sort((a, b) => a.chapter - b.chapter);
  const jhn1 = jhnChapters[0];

  if (fs.existsSync(OUT_EXPORTS_DIR)) {
    for (const f of fs.readdirSync(OUT_EXPORTS_DIR)) {
      if (/\.(pdf|epub|txt)$/i.test(f)) fs.unlinkSync(path.join(OUT_EXPORTS_DIR, f));
    }
  }

  const allFiles = [];
  allFiles.push(
    ...(await exportChaptersSet({
      book: jhnBook,
      chapters: [jhn1],
      scopeSlug: 'jana-01',
      scopeLabel: `Rozdział 1 (wersety 1–${jhn1.verses.length} z ${jhn1.expectedVerseCount})`,
      canonicalUrl: `${CANON_BASE}/jana/1/`
    }))
  );

  allFiles.push(
    ...(await exportChaptersSet({
      book: jhnBook,
      chapters: jhnChapters,
      scopeSlug: 'jana-zakres-01-z-21',
      scopeLabel: `Zakres 1 z ${jhnBook.chapterCount} rozdziałów (J 1:1–${jhn1.verses.length})`,
      canonicalUrl: `${CANON_BASE}/jana/`,
      formats: ['pdf-a5', 'epub', 'txt']
    }))
  );

  const manifest = {
    schemaVersion: '1.0.0',
    generatedAt: new Date().toISOString(),
    edition: 'bcc-pl',
    revision: jhn1.revision,
    status: 'draft',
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
