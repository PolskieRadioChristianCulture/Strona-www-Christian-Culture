import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharp = require('sharp');
const { chromium } = require('playwright');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(import.meta.dirname, '..');
const SCRATCH = 'C:\\Users\\czark\\.gemini\\antigravity\\brain\\db144fde-c11f-407d-ac06-6b4bec418097\\scratch\\book_review_v3_4';
const ARTIFACT_DIR = 'C:\\Users\\czark\\.gemini\\antigravity\\brain\\db144fde-c11f-407d-ac06-6b4bec418097';

const SRC_MD = path.join(SCRATCH, 'Jak_sie_narobic_i_nie_zarobic_manuskrypt_v3_4.md');
const SRC_COVER = 'C:\\Users\\czark\\.gemini\\antigravity\\brain\\db144fde-c11f-407d-ac06-6b4bec418097\\.user_uploaded\\media_1796775798162_0f873850.jpg';

const OUT_DATA_DIR = path.join(ROOT, 'data', 'ksiazki', 'jak-sie-narobic-i-nie-zarobic');
const OUT_MD = path.join(OUT_DATA_DIR, 'manuskrypt-v4-0.md');
const OUT_CHAPTERS_JSON = path.join(OUT_DATA_DIR, 'chapters.json');

const OUT_COVER_2D = path.join(ROOT, 'assets', 'jak-sie-narobic-i-nie-zarobic-okladka-2d.jpg');
const OUT_COVER_440 = path.join(ROOT, 'assets', 'jak-sie-narobic-i-nie-zarobic-okladka-440.webp');
const OUT_OG = path.join(ROOT, 'assets', 'jak-sie-narobic-i-nie-zarobic-og.jpg');
const OUT_PDF = path.join(ROOT, 'assets', 'jak-sie-narobic-i-nie-zarobic.pdf');
const OUT_EPUB = path.join(ROOT, 'assets', 'jak-sie-narobic-i-nie-zarobic.epub');
const OUT_ZIP = path.join(ARTIFACT_DIR, 'Jak_sie_narobic_i_nie_zarobic_FINAL_v4_0.zip');

const PARTS = [
  { roman: 'I', title: 'CZĘŚĆ I — Przyszłość zaczyna się w domu', oldIds: ['1', '2', '3', '3A', '3B'] },
  { roman: 'II', title: 'CZĘŚĆ II — Małe nawyki, wielkie konsekwencje', oldIds: ['4', '5', '6'] },
  { roman: 'III', title: 'CZĘŚĆ III — Niewidzialni złodzieje sukcesu', oldIds: ['7', '8', '9'] },
  { roman: 'IV', title: 'CZĘŚĆ IV — Kim jesteś, gdy nikt nie patrzy?', oldIds: ['10', '10A', '11', '12', '12A', '12B'] },
  { roman: 'V', title: 'CZĘŚĆ V — Jak świadomie zmieniać życie?', oldIds: ['12C', '13', '14', '15', '16', '16A'] },
  { roman: 'VI', title: 'CZĘŚĆ VI — Talenty i ekonomia codzienności', oldIds: ['17', '18', '18A', '18B', '18C', '19', '19A', '20', '20A', '20B', '20C', '20D', '20E'] },
  { roman: 'VII', title: 'CZĘŚĆ VII — Gdy misja kosztuje', oldIds: ['21', '22', '23', '24'] },
  { roman: 'VIII', title: 'CZĘŚĆ VIII — Sukces, który przetrwa wieczność', oldIds: ['25', '26', '27', '27A', '27B', '28', '29', '30'] }
];

const CHAPTER_MAP = new Map();
let newNumSeq = 0;
PARTS.forEach((part, partIdx) => {
  for (const oldId of part.oldIds) {
    newNumSeq += 1;
    CHAPTER_MAP.set(oldId, {
      newNum: newNumSeq,
      partIndex: partIdx + 1,
      partTitle: part.title
    });
  }
});

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatInlineHtml(text, linkUrls = true) {
  let out = escapeXml(text);
  // Italic-bold, bold, italic
  out = out.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  out = out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[\s(„>])\*([^\s*][^*]*?[^\s*]|[^\s*])\*(?=[\s.,;:!?)"”<]|$)/g, '$1<em>$2</em>');
  if (linkUrls) {
    out = out.replace(/(https?:\/\/[^\s<)]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
  }
  return out;
}

function markdownBodyToHtml(lines) {
  const html = [];
  let i = 0;
  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed) {
      i += 1;
      continue;
    }
    if (trimmed === '---') {
      html.push('<hr class="scene-break" />');
      i += 1;
      continue;
    }
    if (trimmed.startsWith('#### ')) {
      html.push(`<h4>${formatInlineHtml(trimmed.slice(5), false)}</h4>`);
      i += 1;
      continue;
    }
    if (trimmed.startsWith('### ')) {
      html.push(`<h3>${formatInlineHtml(trimmed.slice(4), false)}</h3>`);
      i += 1;
      continue;
    }
    if (trimmed.startsWith('&gt; ') || trimmed.startsWith('> ')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      html.push(`<blockquote><p>${quoteLines.map((l) => formatInlineHtml(l)).join('<br />')}</p></blockquote>`);
      continue;
    }
    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(`<li>${formatInlineHtml(lines[i].trim().replace(/^[-*]\s+/, ''))}</li>`);
        i += 1;
      }
      html.push(`<ul>${items.join('')}</ul>`);
      continue;
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(`<li>${formatInlineHtml(lines[i].trim().replace(/^\d+\.\s+/, ''))}</li>`);
        i += 1;
      }
      html.push(`<ol>${items.join('')}</ol>`);
      continue;
    }
    // Subtitle directly under chapter heading
    if (/^\*[^*]+\*$/.test(trimmed) && html.length === 0) {
      html.push(`<p class="chapter-subtitle">${formatInlineHtml(trimmed.slice(1, -1), false)}</p>`);
      i += 1;
      continue;
    }
    html.push(`<p>${formatInlineHtml(trimmed)}</p>`);
    i += 1;
  }
  return html.join('\n');
}

function cleanChapterLines(lines, chapterLabel, chapterTitle) {
  const kept = [];
  const sources = [];
  let inBearNotes = false;
  let inSourcesHeading = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();

    if (/^###\s+Nota źródłowa do historii Beara Gryllsa/i.test(trimmed)) {
      inBearNotes = true;
      continue;
    }
    if (inBearNotes) {
      if (/^\[BG\d+\]/.test(trimmed)) {
        sources.push(trimmed.replace(/^\[BG\d+\]\s*/, 'Bear Grylls — '));
        continue;
      }
      if (/^Uwaga dla redakcji:/i.test(trimmed)) {
        inBearNotes = false;
        continue;
      }
      if (!trimmed) continue;
      inBearNotes = false;
    }

    if (/^#{3,4}\s+Źródła i uwagi do weryfikacji wydawniczej/i.test(trimmed)) {
      inSourcesHeading = true;
      continue;
    }
    if (inSourcesHeading) {
      if (!trimmed) continue;
      sources.push(trimmed);
      inSourcesHeading = false;
      continue;
    }

    if (/^\*?Źródła do weryfikacji wydawniczej:\*?/i.test(trimmed)) {
      const cleaned = trimmed
        .replace(/^\*?Źródła do weryfikacji wydawniczej:\*?\s*/i, '')
        .trim();
      if (cleaned) sources.push(cleaned);
      continue;
    }

    if (/^Nota do weryfikacji wydawniczej:/i.test(trimmed)) {
      const cleaned = trimmed
        .replace(/^Nota do weryfikacji wydawniczej:\s*/i, '')
        .replace(/\s*Nie przypisujemy[^.]*\./g, '')
        .trim();
      if (cleaned) sources.push(cleaned);
      continue;
    }

    if (/^Uwaga dla redakcji:/i.test(trimmed)) {
      continue;
    }

    kept.push(line);
  }

  // Trim trailing blank lines or "---" at chapter end
  while (kept.length > 0 && (!kept[kept.length - 1].trim() || kept[kept.length - 1].trim() === '---')) {
    kept.pop();
  }
  while (kept.length > 0 && !kept[0].trim()) {
    kept.shift();
  }

  return { kept, sources };
}

function parseSourceManuscript() {
  const raw = fs.readFileSync(SRC_MD, 'utf8');
  const allLines = raw.split(/\r?\n/);

  const h2Indices = [];
  for (let i = 0; i < allLines.length; i += 1) {
    if (allLines[i].startsWith('## ')) {
      h2Indices.push(i);
    }
  }

  const sections = [];
  for (let idx = 0; idx < h2Indices.length; idx += 1) {
    const start = h2Indices[idx];
    const end = idx + 1 < h2Indices.length ? h2Indices[idx + 1] : allLines.length;
    const heading = allLines[start].slice(3).trim();
    if (heading === 'Spis treści') continue;
    sections.push({
      rawHeading: heading,
      bodyLines: allLines.slice(start + 1, end)
    });
  }

  if (sections.length !== 50) {
    throw new Error(`Expected 50 sections (Wstęp + 48 chapters + Epilog), got ${sections.length}`);
  }

  const processed = [];
  const collectedBib = [];

  for (const sec of sections) {
    if (sec.rawHeading.startsWith('Wstęp.')) {
      const title = sec.rawHeading.replace(/^Wstęp\.\s*/, '').trim();
      const { kept } = cleanChapterLines(sec.bodyLines, 'Wstęp', title);
      processed.push({
        id: 'wstep',
        kind: 'front',
        partIndex: 0,
        partTitle: null,
        label: 'Wstęp',
        title,
        fullHeading: `Wstęp. ${title}`,
        lines: kept
      });
      continue;
    }
    if (sec.rawHeading.startsWith('Epilog.')) {
      const title = sec.rawHeading.replace(/^Epilog\.\s*/, '').trim();
      const { kept } = cleanChapterLines(sec.bodyLines, 'Epilog', title);
      processed.push({
        id: 'epilog',
        kind: 'back',
        partIndex: 9,
        partTitle: null,
        label: 'Epilog',
        title,
        fullHeading: `Epilog. ${title}`,
        lines: kept
      });
      continue;
    }

    const match = sec.rawHeading.match(/^Rozdział\s+(\d+[A-E]?)\.\s*(.+)$/);
    if (!match) {
      throw new Error(`Unrecognized chapter heading: ${sec.rawHeading}`);
    }
    const oldId = match[1];
    const title = match[2].trim();
    const mapped = CHAPTER_MAP.get(oldId);
    if (!mapped) {
      throw new Error(`No mapping for chapter id: ${oldId}`);
    }
    const label = `Rozdział ${mapped.newNum}`;
    const fullHeading = `${label}. ${title}`;
    const { kept, sources } = cleanChapterLines(sec.bodyLines, label, title);
    if (sources.length > 0) {
      collectedBib.push({
        label,
        title,
        items: sources
      });
    }
    processed.push({
      id: `rozdzial-${mapped.newNum}`,
      kind: 'chapter',
      newNum: mapped.newNum,
      partIndex: mapped.partIndex,
      partTitle: mapped.partTitle,
      label,
      title,
      fullHeading,
      lines: kept
    });
  }

  // Append clean Bibliography section
  const bibLines = [
    'Poniżej zestawiono wybrane źródła biograficzne, raporty oraz odniesienia historyczne wykorzystane w poszczególnych rozdziałach książki:',
    ''
  ];
  for (const entry of collectedBib) {
    bibLines.push(`### ${entry.label}. ${entry.title}`);
    bibLines.push('');
    for (const item of entry.items) {
      bibLines.push(`- ${item}`);
    }
    bibLines.push('');
  }
  processed.push({
    id: 'bibliografia',
    kind: 'back',
    partIndex: 9,
    partTitle: null,
    label: 'Bibliografia',
    title: 'Wybrane źródła i przypisy',
    fullHeading: 'Bibliografia i wybrane źródła',
    lines: bibLines
  });

  return processed;
}

function buildCleanMarkdown(sections) {
  const md = [
    '# JAK SIĘ NAROBIĆ I NIE ZAROBIĆ?',
    '*Czyli rzecz o tym, co odbiera Ci sukces*',
    '**Cezary Rogowski**',
    '',
    'Wydanie I — pełne wydanie autorskie (v4.0) • Christian Culture, 2026',
    '',
    '## Spis treści',
    ''
  ];

  let lastPart = 0;
  for (const s of sections) {
    if (s.kind === 'chapter' && s.partIndex !== lastPart) {
      lastPart = s.partIndex;
      md.push(`### ${s.partTitle}`);
      md.push('');
    }
    md.push(`- ${s.fullHeading}`);
  }
  md.push('');

  lastPart = 0;
  for (const s of sections) {
    if (s.kind === 'chapter' && s.partIndex !== lastPart) {
      lastPart = s.partIndex;
      md.push('---');
      md.push('');
      md.push(`# ${s.partTitle}`);
      md.push('');
    }
    md.push(`## ${s.fullHeading}`);
    md.push('');
    md.push(...s.lines);
    md.push('');
  }

  const output = md.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';

  // Strict editorial cleanliness assertions
  const forbidden = [
    /weryfikacji wydawniczej/i,
    /Uwaga dla redakcji/i,
    /pierwszej redakcji/i,
    /Rozdział\s+\d+[A-E]\b/
  ];
  for (const rx of forbidden) {
    const m = output.match(rx);
    if (m) {
      throw new Error(`Clean manuscript validation failed on pattern ${rx}: matched "${m[0]}"`);
    }
  }
  return output;
}

async function generateImages() {
  await sharp(SRC_COVER)
    .resize(1200, 1800, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .jpeg({ quality: 92 })
    .toFile(OUT_COVER_2D);
  await sharp(SRC_COVER)
    .resize(440, 660, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .webp({ quality: 88 })
    .toFile(OUT_COVER_440);

  // Use Chromium to render crisp 1200x630 OpenGraph JPEG with Polish typography
  const covBase64 = fs.readFileSync(OUT_COVER_2D).toString('base64');
  const ogHtml = `<!DOCTYPE html>
<html lang="pl">
<head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1200px;height:630px;background:#0B0B0D;color:#FFFFFF;font-family:Georgia,serif;display:flex;align-items:center;padding:44px 56px;gap:48px;border:4px solid #C4A35A;}
.cov{width:348px;height:522px;border-radius:10px;overflow:hidden;border:2px solid rgba(196,163,90,0.65);box-shadow:0 20px 50px rgba(0,0,0,0.75);flex-shrink:0;background:#fff;}
.cov img{width:100%;height:100%;object-fit:contain;display:block;}
.meta{display:flex;flex-direction:column;gap:18px;font-family:'Segoe UI',Arial,sans-serif;}
.kicker{display:inline-block;align-self:flex-start;padding:7px 16px;border-radius:999px;background:#DC2626;color:#FFFFFF;font-size:15px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;}
h1{font-family:Georgia,serif;font-size:52px;line-height:1.1;color:#FFFFFF;letter-spacing:-0.01em;}
.sub{font-size:24px;line-height:1.35;color:#E2CC9A;font-weight:600;}
.author{font-size:24px;font-weight:800;color:#4ADE80;letter-spacing:0.06em;text-transform:uppercase;margin-top:4px;}
.stats{font-size:19px;color:#D4D4D8;line-height:1.5;margin-top:8px;}
.brand{margin-top:14px;display:inline-flex;align-items:center;gap:12px;font-size:18px;font-weight:700;color:#FF8C33;}
</style></head>
<body>
  <div class="cov"><img src="data:image/jpeg;base64,${covBase64}" alt="" /></div>
  <div class="meta">
    <span class="kicker">NOWOŚĆ • WYDANIE FINALNE 2026</span>
    <h1>Jak się narobić i nie zarobić?</h1>
    <p class="sub">Czyli rzecz o tym, co odbiera Ci sukces</p>
    <div class="author">Cezary Rogowski</div>
    <p class="stats">8 części • 48 rozdziałów • Czytaj online, PDF i EPUB<br/>Udostępniana w modelu dobrowolnej darowizny na misję</p>
    <div class="brand">polskieradio.cc/jak-sie-narobic-i-nie-zarobic</div>
  </div>
</body></html>`;

  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.setContent(ogHtml, { waitUntil: 'load' });
    await page.screenshot({ path: OUT_OG, type: 'jpeg', quality: 90 });
  } finally {
    await browser.close();
  }
}

async function generatePdf(sections) {
  const covBase64 = fs.readFileSync(OUT_COVER_2D).toString('base64');
  let lastPart = 0;
  const tocRows = [];
  const bodyChunks = [];

  for (const s of sections) {
    if (s.kind === 'chapter' && s.partIndex !== lastPart) {
      lastPart = s.partIndex;
      tocRows.push(`<li class="toc-part">${escapeXml(s.partTitle)}</li>`);
    }
    tocRows.push(`<li class="toc-item"><a href="#${s.id}">${escapeXml(s.fullHeading)}</a></li>`);
  }

  lastPart = 0;
  for (const s of sections) {
    if (s.kind === 'chapter' && s.partIndex !== lastPart) {
      lastPart = s.partIndex;
      const [partCode, ...rest] = s.partTitle.split('—');
      bodyChunks.push(`
        <section class="part-page">
          <div class="part-label">${escapeXml(partCode.trim())}</div>
          <h1 class="part-title">${escapeXml(rest.join('—').trim())}</h1>
          <div class="part-rule"></div>
        </section>
      `);
    }
    const sectionHtml = markdownBodyToHtml(s.lines);
    bodyChunks.push(`
      <article class="chapter-block" id="${s.id}">
        <div class="ch-kicker">${escapeXml(s.label)}</div>
        <h2>${escapeXml(s.title)}</h2>
        ${sectionHtml}
      </article>
    `);
  }

  const printHtml = `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8" />
<title>Jak się narobić i nie zarobić? — Cezary Rogowski</title>
<style>
  @page {
    size: A5;
    margin: 18mm 16mm 18mm 16mm;
  }
  @page :first {
    margin: 0;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 0;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 10pt;
    line-height: 1.56;
    color: #141414;
    background: #FFFFFF;
  }
  .cover-page {
    width: 148mm;
    height: 210mm;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #FFFFFF;
    page-break-after: always;
    overflow: hidden;
  }
  .cover-page img {
    width: 148mm;
    height: 210mm;
    object-fit: cover;
    display: block;
  }
  .title-page, .colophon-page, .toc-page, .part-page, .chapter-block {
    page-break-before: always;
  }
  .title-page {
    padding-top: 32mm;
    text-align: center;
  }
  .title-page .tp-author {
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 11pt;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: #15803D;
    font-weight: 700;
    margin-bottom: 12mm;
  }
  .title-page h1 {
    font-size: 24pt;
    line-height: 1.15;
    margin: 0 0 6mm;
    color: #B91C1C;
  }
  .title-page .tp-sub {
    font-size: 13pt;
    font-style: italic;
    color: #27272A;
    margin: 0 0 28mm;
  }
  .title-page .tp-pub {
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 9pt;
    letter-spacing: 0.08em;
    color: #52525B;
    border-top: 1px solid #C4A35A;
    display: inline-block;
    padding-top: 4mm;
  }
  .colophon-page {
    padding-top: 90mm;
    font-size: 8.8pt;
    color: #3F3F46;
    line-height: 1.65;
  }
  .colophon-page p { margin: 0 0 3mm; }
  .toc-page h2 {
    font-size: 16pt;
    margin: 0 0 6mm;
    padding-bottom: 2mm;
    border-bottom: 1.5px solid #C4A35A;
  }
  .toc-list {
    list-style: none;
    padding: 0;
    margin: 0;
    font-size: 8.6pt;
    line-height: 1.42;
  }
  .toc-part {
    font-family: "Segoe UI", Arial, sans-serif;
    font-weight: 700;
    font-size: 8.4pt;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #854D0E;
    margin-top: 3.5mm;
    margin-bottom: 1mm;
    page-break-after: avoid;
  }
  .toc-item { margin-bottom: 0.8mm; }
  .toc-item a { color: #18181B; text-decoration: none; }
  .part-page {
    padding-top: 52mm;
    text-align: center;
  }
  .part-label {
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 10pt;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: #A08040;
    margin-bottom: 4mm;
  }
  .part-title {
    font-size: 20pt;
    line-height: 1.25;
    color: #111111;
    margin: 0 auto 6mm;
    max-width: 102mm;
  }
  .part-rule {
    width: 28mm;
    height: 1.5pt;
    background: #C4A35A;
    margin: 0 auto;
  }
  .ch-kicker {
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 8.5pt;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #A08040;
    margin-bottom: 2mm;
  }
  .chapter-block h2 {
    font-size: 16pt;
    line-height: 1.24;
    margin: 0 0 5mm;
    color: #111111;
    page-break-after: avoid;
  }
  .chapter-subtitle {
    font-style: italic;
    color: #52525B;
    margin: -2mm 0 5mm !important;
    font-size: 9.8pt;
    page-break-after: avoid;
  }
  .chapter-block h3 {
    font-size: 11.4pt;
    line-height: 1.3;
    margin: 6mm 0 2.5mm;
    color: #18181B;
    page-break-after: avoid;
  }
  .chapter-block h4 {
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 9.5pt;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin: 5mm 0 2mm;
    color: #854D0E;
    page-break-after: avoid;
  }
  .chapter-block p {
    margin: 0 0 2.8mm;
    text-align: justify;
    hyphens: auto;
    orphans: 3;
    widows: 3;
  }
  .chapter-block ul, .chapter-block ol {
    margin: 2mm 0 3.5mm 5mm;
    padding-left: 4mm;
  }
  .chapter-block li {
    margin-bottom: 1.5mm;
    orphans: 2;
    widows: 2;
  }
  .chapter-block blockquote {
    border-left: 2pt solid #C4A35A;
    padding-left: 4mm;
    margin: 3.5mm 0;
    color: #27272A;
    font-style: italic;
  }
  .chapter-block a { color: #1D4ED8; word-break: break-word; }
  hr.scene-break { border: 0; border-top: 0.6pt solid #D4D4D8; margin: 5mm auto; width: 40%; }
</style>
</head>
<body>
  <div class="cover-page"><img src="data:image/jpeg;base64,${covBase64}" alt="Okładka książki Jak się narobić i nie zarobić?" /></div>
  <section class="title-page">
    <div class="tp-author">Cezary Rogowski</div>
    <h1>JAK SIĘ NAROBIĆ<br/>I NIE ZAROBIĆ?</h1>
    <p class="tp-sub">Czyli rzecz o tym, co odbiera Ci sukces</p>
    <div class="tp-pub">Christian Culture • PolskieRadio.cc • Wydanie I (2026)</div>
  </section>
  <section class="colophon-page">
    <p><strong>Jak się narobić i nie zarobić? Czyli rzecz o tym, co odbiera Ci sukces</strong></p>
    <p>Autor: <strong>Cezary Rogowski</strong></p>
    <p>Wydanie I (wersja 4.0), Christian Culture, 2026</p>
    <p>Strona książki i czytnik online: https://polskieradio.cc/jak-sie-narobic-i-nie-zarobic</p>
    <p>Półka książek autora: https://polskieradio.cc/ksiazki-autora</p>
    <p>Książka udostępniana w modelu dobrowolnej darowizny na cele misyjne Christian Culture (https://polskieradio.cc/wspieraj). Materiały historyczne i ekonomiczne mają charakter edukacyjny i formacyjny.</p>
    <p>© 2026 Cezary Rogowski • Wszelkie prawa zastrzeżone. Możesz bezpłatnie dzielić się tą publikacją w całości bez zmian treści.</p>
  </section>
  <section class="toc-page">
    <h2>Spis treści</h2>
    <ul class="toc-list">${tocRows.join('')}</ul>
  </section>
  ${bodyChunks.join('\n')}
</body>
</html>`;

  const printHtmlPath = path.join(SCRATCH, '_print_book_v4.html');
  fs.writeFileSync(printHtmlPath, printHtml, 'utf8');

  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(`file:///${printHtmlPath.replace(/\\/g, '/')}`, { waitUntil: 'load' });
    await page.pdf({
      path: OUT_PDF,
      format: 'A5',
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: '<div style="width:100%;font-size:7pt;font-family:Georgia,serif;color:#71717A;padding:0 16mm;display:flex;justify-content:space-between;"><span>Cezary Rogowski</span><span>Jak się narobić i nie zarobić?</span></div>',
      footerTemplate: '<div style="width:100%;font-size:8pt;font-family:Georgia,serif;color:#52525B;text-align:center;"><span class="pageNumber"></span></div>'
    });
  } finally {
    await browser.close();
  }

  const pdfBytes = fs.readFileSync(OUT_PDF);
  const pdfDoc = await PDFDocument.load(pdfBytes);
  return { pageCount: pdfDoc.getPageCount(), byteLength: pdfBytes.length };
}

function generateEpubAndZip(sections) {
  const epubDir = path.join(SCRATCH, '_epub_v4_build');
  fs.rmSync(epubDir, { recursive: true, force: true });
  const metaInf = path.join(epubDir, 'META-INF');
  const oebps = path.join(epubDir, 'OEBPS');
  fs.mkdirSync(metaInf, { recursive: true });
  fs.mkdirSync(oebps, { recursive: true });

  fs.writeFileSync(path.join(epubDir, 'mimetype'), 'application/epub+zip', 'ascii');
  fs.writeFileSync(
    path.join(metaInf, 'container.xml'),
    `<?xml version="1.0" encoding="utf-8"?>\n<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>\n`,
    'utf8'
  );

  fs.copyFileSync(OUT_COVER_2D, path.join(oebps, 'cover.jpg'));

  const epubCss = `body{font-family:Georgia,serif;line-height:1.62;color:#1a1a1a;margin:5%;padding:0;}
h1{font-size:1.7em;color:#b91c1c;line-height:1.2;margin-bottom:0.4em;}
h2{font-size:1.35em;color:#111;line-height:1.25;margin:0 0 0.7em;}
h3{font-size:1.1em;color:#222;margin:1.2em 0 0.4em;}
h4{font-size:0.95em;text-transform:uppercase;letter-spacing:0.05em;color:#854d0e;margin:1em 0 0.4em;}
.kicker{font-family:sans-serif;font-size:0.78em;text-transform:uppercase;letter-spacing:0.12em;color:#854d0e;font-weight:bold;margin-bottom:0.3em;}
.chapter-subtitle{font-style:italic;color:#555;margin-top:0;margin-bottom:1.1em;}
p{margin:0 0 0.75em;text-align:justify;}
ul,ol{margin:0.4em 0 0.8em 1.2em;padding-left:0.8em;}
li{margin-bottom:0.3em;}
blockquote{border-left:3px solid #C4A35A;padding-left:0.9em;margin:0.9em 0;font-style:italic;}
.part-banner{background:#faf7f0;border-left:4px solid #C4A35A;padding:0.7em 0.9em;margin-bottom:1.2em;}
.part-banner small{display:block;font-family:sans-serif;font-size:0.72em;letter-spacing:0.1em;text-transform:uppercase;color:#854d0e;font-weight:bold;}
.part-banner strong{font-size:1.05em;color:#111;}
hr.scene-break{border:0;border-top:1px solid #d4d4d8;width:40%;margin:1.3em auto;}
a{color:#1d4ed8;word-break:break-word;}`;
  fs.writeFileSync(path.join(oebps, 'style.css'), epubCss, 'utf8');

  fs.writeFileSync(
    path.join(oebps, 'cover.xhtml'),
    `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="pl" lang="pl"><head><meta charset="utf-8"/><title>Okładka</title><style>body{margin:0;padding:0;text-align:center;background:#fff;}img{max-width:100%;max-height:100vh;height:auto;}</style></head><body><img src="cover.jpg" alt="Okładka książki Jak się narobić i nie zarobić?"/></body></html>\n`,
    'utf8'
  );

  fs.writeFileSync(
    path.join(oebps, 'title.xhtml'),
    `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="pl" lang="pl"><head><meta charset="utf-8"/><title>Strona tytułowa</title><link rel="stylesheet" type="text/css" href="style.css"/></head><body><div style="text-align:center;margin-top:18%;"><p class="kicker" style="text-align:center;">Cezary Rogowski</p><h1>JAK SIĘ NAROBIĆ<br/>I NIE ZAROBIĆ?</h1><p class="chapter-subtitle" style="text-align:center;">Czyli rzecz o tym, co odbiera Ci sukces</p><p style="text-align:center;font-size:0.9em;color:#555;margin-top:2.5em;">Wydanie I (wersja 4.0) • Christian Culture, 2026<br/>polskieradio.cc/jak-sie-narobic-i-nie-zarobic</p></div></body></html>\n`,
    'utf8'
  );

  const manifestItems = [
    '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
    '<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>',
    '<item id="css" href="style.css" media-type="text/css"/>',
    '<item id="cover-image" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>',
    '<item id="coverpage" href="cover.xhtml" media-type="application/xhtml+xml"/>',
    '<item id="titlepage" href="title.xhtml" media-type="application/xhtml+xml"/>'
  ];
  const spineItems = [
    '<itemref idref="coverpage"/>',
    '<itemref idref="titlepage"/>',
    '<itemref idref="nav"/>'
  ];
  const navTopItems = [];
  const ncxNavPoints = [];

  let currentPart = 0;
  let currentPartChildren = [];
  let partStartHref = '';
  let currentPartTitle = '';

  function flushPartNav() {
    if (!currentPartTitle) return;
    navTopItems.push(`<li><a href="${partStartHref}">${escapeXml(currentPartTitle)}</a><ol>${currentPartChildren.join('')}</ol></li>`);
    currentPartTitle = '';
    currentPartChildren = [];
    partStartHref = '';
  }

  sections.forEach((s, idx) => {
    const file = `sec_${String(idx + 1).padStart(2, '0')}.xhtml`;
    const id = `s${idx + 1}`;
    let banner = '';
    if (s.kind === 'chapter' && s.partIndex !== currentPart) {
      flushPartNav();
      currentPart = s.partIndex;
      currentPartTitle = s.partTitle;
      partStartHref = file;
      const [partCode, ...rest] = s.partTitle.split('—');
      banner = `<div class="part-banner"><small>${escapeXml(partCode.trim())}</small><strong>${escapeXml(rest.join('—').trim())}</strong></div>`;
    } else if (s.kind !== 'chapter') {
      flushPartNav();
    }

    const xhtml = `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="pl" lang="pl">
<head><meta charset="utf-8"/><title>${escapeXml(s.fullHeading)}</title><link rel="stylesheet" type="text/css" href="style.css"/></head>
<body>
${banner}
<p class="kicker">${escapeXml(s.label)}</p>
<h2>${escapeXml(s.title)}</h2>
${markdownBodyToHtml(s.lines)}
</body>
</html>\n`;
    fs.writeFileSync(path.join(oebps, file), xhtml, 'utf8');

    manifestItems.push(`<item id="${id}" href="${file}" media-type="application/xhtml+xml"/>`);
    spineItems.push(`<itemref idref="${id}"/>`);

    const li = `<li><a href="${file}">${escapeXml(s.fullHeading)}</a></li>`;
    if (s.kind === 'chapter') {
      currentPartChildren.push(li);
    } else {
      navTopItems.push(li);
    }
    ncxNavPoints.push(`<navPoint id="np_${idx + 1}" playOrder="${idx + 1}"><navLabel><text>${escapeXml(s.fullHeading)}</text></navLabel><content src="${file}"/></navPoint>`);
  });
  flushPartNav();

  const navXhtml = `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="pl" lang="pl">
<head><meta charset="utf-8"/><title>Spis treści</title><link rel="stylesheet" type="text/css" href="style.css"/></head>
<body><nav epub:type="toc" id="toc" xmlns:epub="http://www.idpf.org/2007/ops"><h1>Spis treści</h1><ol>${navTopItems.join('\n')}</ol></nav></body>
</html>\n`;
  fs.writeFileSync(path.join(oebps, 'nav.xhtml'), navXhtml, 'utf8');

  const bookUuid = 'urn:uuid:cc202612-0901-4a8e-9c31-777000400001';
  const tocNcx = `<?xml version="1.0" encoding="utf-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
<head><meta name="dtb:uid" content="${bookUuid}"/><meta name="dtb:depth" content="1"/></head>
<docTitle><text>Jak się narobić i nie zarobić?</text></docTitle>
<navMap>${ncxNavPoints.join('\n')}</navMap>
</ncx>\n`;
  fs.writeFileSync(path.join(oebps, 'toc.ncx'), tocNcx, 'utf8');

  const opf = `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="bookid" version="3.0" xml:lang="pl">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="bookid">${bookUuid}</dc:identifier>
<dc:title>Jak się narobić i nie zarobić? Czyli rzecz o tym, co odbiera Ci sukces</dc:title>
<dc:creator>Cezary Rogowski</dc:creator>
<dc:publisher>Christian Culture</dc:publisher>
<dc:language>pl</dc:language>
<dc:description>Praktyczna książka o pracy, nawykach, odpowiedzialności, finansach i chrześcijańskiej nadziei. Wydanie finalne v4.0 (8 części, 48 rozdziałów).</dc:description>
<meta property="dcterms:modified">2026-12-09T01:30:00Z</meta>
<meta name="cover" content="cover-image"/>
</metadata>
<manifest>${manifestItems.join('\n')}</manifest>
<spine toc="ncx">${spineItems.join('\n')}</spine>
</package>\n`;
  fs.writeFileSync(path.join(oebps, 'content.opf'), opf, 'utf8');

  const psZipScript = path.join(SCRATCH, '_pack_v4.ps1');
  const psBody = `
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$epubDir = '${epubDir}'
$outEpub = '${OUT_EPUB}'
$outZip = '${OUT_ZIP}'
if (Test-Path $outEpub) { Remove-Item $outEpub -Force }
if (Test-Path $outZip) { Remove-Item $outZip -Force }

$zf = [System.IO.Compression.ZipFile]::Open($outEpub, [System.IO.Compression.ZipArchiveMode]::Create)
[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zf, (Join-Path $epubDir 'mimetype'), 'mimetype', [System.IO.Compression.CompressionLevel]::NoCompression) | Out-Null
Get-ChildItem -Path $epubDir -Recurse -File | Sort-Object FullName | ForEach-Object {
  $rel = $_.FullName.Substring($epubDir.Length + 1).Replace('\\', '/')
  if ($rel -ne 'mimetype') {
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zf, $_.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
}
$zf.Dispose()

$bf = [System.IO.Compression.ZipFile]::Open($outZip, [System.IO.Compression.ZipArchiveMode]::Create)
[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bf, '${OUT_EPUB}', 'Jak_sie_narobic_i_nie_zarobic_FINAL_v4_0.epub', [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bf, '${OUT_PDF}', 'Jak_sie_narobic_i_nie_zarobic_FINAL_v4_0.pdf', [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bf, '${OUT_MD}', 'Jak_sie_narobic_i_nie_zarobic_manuskrypt_v4_0.md', [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bf, '${OUT_COVER_2D}', 'Jak_sie_narobic_i_nie_zarobic_okladka_2D_1200x1800.jpg', [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
$bf.Dispose()

Write-Output ('EPUB_BYTES=' + (Get-Item $outEpub).Length)
Write-Output ('BUNDLE_BYTES=' + (Get-Item $outZip).Length)
`;
  fs.writeFileSync(psZipScript, psBody, 'utf8');
  execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psZipScript], { stdio: 'inherit' });
}

async function main() {
  fs.mkdirSync(OUT_DATA_DIR, { recursive: true });
  const sections = parseSourceManuscript();
  const cleanMd = buildCleanMarkdown(sections);
  fs.writeFileSync(OUT_MD, cleanMd, 'utf8');

  const chaptersJson = sections.map((s) => ({
    id: s.id,
    kind: s.kind,
    partIndex: s.partIndex,
    partTitle: s.partTitle,
    label: s.label,
    title: s.title,
    fullHeading: s.fullHeading,
    html: markdownBodyToHtml(s.lines)
  }));
  fs.writeFileSync(OUT_CHAPTERS_JSON, JSON.stringify({
    title: 'Jak się narobić i nie zarobić?',
    subtitle: 'Czyli rzecz o tym, co odbiera Ci sukces',
    author: 'Cezary Rogowski',
    edition: 'Wydanie I (v4.0) • Christian Culture 2026',
    parts: PARTS.map((p, idx) => ({ index: idx + 1, title: p.title })),
    sections: chaptersJson
  }, null, 2), 'utf8');

  await generateImages();
  const pdfMeta = await generatePdf(sections);
  generateEpubAndZip(sections);

  console.log(`✅ CLEAN_MD: ${OUT_MD} (${cleanMd.split(/\s+/).filter(Boolean).length} words)`);
  console.log(`✅ CHAPTERS_JSON: ${OUT_CHAPTERS_JSON} (${chaptersJson.length} sections)`);
  console.log(`✅ PDF: ${OUT_PDF} (${pdfMeta.pageCount} pages, ${pdfMeta.byteLength} B)`);
}

main().catch((err) => {
  console.error('❌ BUILD FAILED:', err);
  process.exit(1);
});
