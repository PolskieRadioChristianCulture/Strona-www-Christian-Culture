import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharp = require('sharp');
const { chromium } = require('playwright');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(import.meta.dirname, '..');
const ARTIFACT_DIR = 'C:\\Users\\czark\\.gemini\\antigravity\\brain\\db144fde-c11f-407d-ac06-6b4bec418097';
const SCRATCH = path.join(ARTIFACT_DIR, 'scratch', 'en_book');
const DESKTOP = 'C:\\Users\\czark\\Desktop';

const SRC_2D_BASE = path.join(ARTIFACT_DIR, '.user_uploaded', 'media_1796827743525_8f6579b2.jpg');
const SRC_3D_BASE = path.join(ARTIFACT_DIR, '.user_uploaded', 'media_1796827784980_b8c24779.jpg');
const SRC_CHAPTERS_JSON = path.join(ROOT, 'data', 'ksiazki', 'how-to-work-hard-and-still-earn-nothing', 'chapters.json');

const OUT_COVER_2D = path.join(ROOT, 'assets', 'how-to-work-hard-and-still-earn-nothing-cover-2d.jpg');
const OUT_COVER_440 = path.join(ROOT, 'assets', 'how-to-work-hard-and-still-earn-nothing-cover-440.webp');
const OUT_COVER_3D = path.join(ROOT, 'assets', 'how-to-work-hard-and-still-earn-nothing-cover-3d.jpg');
const OUT_OG = path.join(ROOT, 'assets', 'how-to-work-hard-and-still-earn-nothing-og.jpg');
const OUT_PDF = path.join(ROOT, 'assets', 'how-to-work-hard-and-still-earn-nothing.pdf');
const OUT_EPUB = path.join(ROOT, 'assets', 'how-to-work-hard-and-still-earn-nothing.epub');
const OUT_ZIP = path.join(ARTIFACT_DIR, 'How_to_Work_Hard_and_Still_Earn_Nothing_EN_FINAL.zip');
const OUT_MD = path.join(ROOT, 'data', 'ksiazki', 'how-to-work-hard-and-still-earn-nothing', 'manuscript-en.md');

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function htmlToPlainText(html) {
  return String(html || '')
    .replace(/<\/h[1-6]>/gi, '\n\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<li[^>]*>/gi, '- ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<hr[^>]*\/?>/gi, '\n---\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function buildCleanMarkdown(book) {
  const out = [
    `# ${book.title}`,
    `**${book.subtitle}**`,
    '',
    `Author: **${book.author}**`,
    `Publisher: **Christian Culture (https://polskieradio.cc)**`,
    '',
    '---',
    '',
  ];
  let lastPart = 0;
  for (const s of book.sections) {
    if (s.kind === 'chapter' && s.partIndex !== lastPart) {
      lastPart = s.partIndex;
      out.push(`# ${s.partTitle}`, '');
    }
    out.push(`## ${s.fullHeading}`, '', htmlToPlainText(s.html), '');
  }
  return out.join('\n').trim() + '\n';
}

async function generateImages() {
  // 1. Copy / optimize authentic 3D cover mockup supplied by owner
  await sharp(SRC_3D_BASE)
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(OUT_COVER_3D);

  // 2. Extract authentic monochrome framed portrait from 2D base (682x1024 -> box 23..232, 346..739)
  const portraitBuf = await sharp(SRC_2D_BASE)
    .extract({ left: 23, top: 346, width: 210, height: 394 })
    .resize(366, 686, { kernel: sharp.kernel.lanczos3 })
    .png()
    .toBuffer();
  const portraitDataUri = `data:image/png;base64,${portraitBuf.toString('base64')}`;

  // 3. Render pixel-exact 1200x1800 2D flat EN cover matching 3D title mockup
  const coverHtml = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@600;700&family=Playfair+Display:wght@800;900&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 1800px;
    background: #FFFFFF;
    color: #111111;
    overflow: hidden;
  }
  .cover {
    width: 1200px;
    height: 1800px;
    padding: 58px 56px 50px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    border: 2px solid #E5E7EB;
  }
  .top-rule-wrap {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 14px;
  }
  .top-rule {
    width: 750px;
    height: 7px;
    background: #111111;
  }
  .title-top {
    font-family: "Playfair Display", Georgia, "Times New Roman", serif;
    font-weight: 900;
    color: #CD0B14;
    text-transform: uppercase;
    letter-spacing: -0.025em;
    line-height: 0.94;
    font-size: 162px;
  }
  .title-top .row2 {
    font-size: 168px;
    display: block;
    margin-top: 8px;
  }
  .mid-row {
    display: grid;
    grid-template-columns: 374px 1fr;
    column-gap: 32px;
    align-items: stretch;
    margin-top: 22px;
  }
  .portrait-frame {
    width: 374px;
    height: 694px;
    border: 3px solid #111111;
    padding: 4px;
    background: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .portrait-frame img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .mid-right {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
  }
  .title-mid {
    font-family: "Playfair Display", Georgia, "Times New Roman", serif;
    font-weight: 900;
    color: #CD0B14;
    text-transform: uppercase;
    letter-spacing: -0.03em;
    line-height: 0.96;
  }
  .title-mid span {
    display: block;
  }
  .title-mid .l-and { font-size: 122px; }
  .title-mid .l-earn { font-size: 158px; margin-top: 4px; }
  .title-mid .l-nothing { font-size: 132px; margin-top: 6px; }
  .mid-rule {
    width: 100%;
    height: 7px;
    background: #111111;
    margin: 22px 0 20px;
  }
  .subtitle {
    font-family: "Oswald", "Arial Narrow", Impact, sans-serif;
    font-weight: 700;
    color: #111111;
    font-size: 56px;
    line-height: 1.08;
    letter-spacing: -0.01em;
  }
  .bottom-rule-mid {
    width: 100%;
    height: 7px;
    background: #111111;
    margin-top: auto;
  }
  .author-block {
    text-align: center;
    margin-top: 12px;
  }
  .author-name {
    font-family: "Playfair Display", Georgia, "Times New Roman", serif;
    font-weight: 900;
    color: #1E7D0A;
    text-transform: uppercase;
    line-height: 0.96;
    letter-spacing: -0.015em;
  }
  .author-name .first {
    display: block;
    font-size: 136px;
  }
  .author-name .last {
    display: block;
    font-size: 162px;
    margin-top: 4px;
  }
  .footer-rule {
    width: 100%;
    height: 8px;
    background: #111111;
    margin-top: 22px;
  }
</style></head>
<body>
  <div class="cover">
    <div>
      <div class="top-rule-wrap"><div class="top-rule"></div></div>
      <div class="title-top">
        <span>HOW TO</span>
        <span class="row2">WORK HARD</span>
      </div>
      <div class="mid-row">
        <div class="portrait-frame">
          <img src="${portraitDataUri}" alt="Cezary Rogowski" />
        </div>
        <div class="mid-right">
          <div class="title-mid">
            <span class="l-and">AND STILL</span>
            <span class="l-earn">EARN</span>
            <span class="l-nothing">NOTHING?</span>
          </div>
          <div class="mid-rule"></div>
          <div class="subtitle">In other words,<br />what’s really holding<br />you back from success.</div>
          <div class="bottom-rule-mid"></div>
        </div>
      </div>
    </div>
    <div class="author-block">
      <div class="author-name">
        <span class="first">CEZARY</span>
        <span class="last">ROGOWSKI</span>
      </div>
      <div class="footer-rule"></div>
    </div>
  </div>
</body></html>`;

  const browser = await chromium.launch({ headless: true });
  try {
    const coverPage = await browser.newPage({ viewport: { width: 1200, height: 1800 } });
    await coverPage.setContent(coverHtml, { waitUntil: 'networkidle' });
    await coverPage.screenshot({ path: OUT_COVER_2D, type: 'jpeg', quality: 92 });
    await coverPage.close();

    await sharp(OUT_COVER_2D)
      .resize(440, 660)
      .webp({ quality: 88 })
      .toFile(OUT_COVER_440);

    const cov3dB64 = fs.readFileSync(OUT_COVER_3D).toString('base64');
    const ogHtml = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px; height: 630px; overflow: hidden;
    background: radial-gradient(circle at 20% 20%, #241F14 0%, #0D0D11 65%, #070709 100%);
    color: #F4F4F5; font-family: "Segoe UI", Arial, sans-serif;
    display: flex; align-items: center; gap: 54px; padding: 48px 64px;
    border: 2px solid rgba(196,163,90,0.45);
  }
  .cov { height: 520px; width: auto; border-radius: 14px; box-shadow: 0 24px 60px rgba(0,0,0,0.75); border: 1px solid rgba(196,163,90,0.4); }
  .badge { display:inline-block; background:#DC2626; color:#fff; font-weight:800; font-size:16px; letter-spacing:0.12em; text-transform:uppercase; padding:8px 16px; border-radius:999px; margin-bottom:22px; }
  h1 { font-family: Georgia, serif; font-size:48px; line-height:1.12; color:#FFFFFF; margin-bottom:14px; }
  .sub { font-size:23px; color:#E2CC9A; margin-bottom:24px; font-weight:500; }
  .author { font-size:22px; font-weight:700; color:#4ADE80; letter-spacing:0.06em; text-transform:uppercase; margin-bottom:14px; }
  .stats { font-size:18px; color:#D4D4D8; line-height:1.45; }
  .brand { margin-top:26px; font-size:17px; color:#C4A35A; font-weight:600; letter-spacing:0.06em; }
</style></head>
<body>
  <img class="cov" src="data:image/jpeg;base64,${cov3dB64}" alt="" />
  <div>
    <div class="badge">NEW ENGLISH EDITION</div>
    <h1>How to Work Hard and Still Earn Nothing?</h1>
    <p class="sub">In other words, what’s really holding you back from success.</p>
    <div class="author">Cezary Rogowski</div>
    <p class="stats">Read online, download A5 PDF or EPUB<br/>Shared under Christian Culture’s voluntary mission donation model</p>
    <div class="brand">polskieradio.cc/en/how-to-work-hard-and-still-earn-nothing</div>
  </div>
</body></html>`;
    const ogPage = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await ogPage.setContent(ogHtml, { waitUntil: 'load' });
    await ogPage.screenshot({ path: OUT_OG, type: 'jpeg', quality: 90 });
    await ogPage.close();
  } finally {
    await browser.close();
  }
}

async function generatePdf(book) {
  const covBase64 = fs.readFileSync(OUT_COVER_2D).toString('base64');
  let lastPart = 0;
  const tocRows = [];
  const bodyChunks = [];

  for (const s of book.sections) {
    if (s.kind === 'chapter' && s.partIndex !== lastPart) {
      lastPart = s.partIndex;
      tocRows.push(`<li class="toc-part">${escapeXml(s.partTitle)}</li>`);
    }
    tocRows.push(`<li class="toc-item"><a href="#${s.id}">${escapeXml(s.fullHeading)}</a></li>`);
  }

  lastPart = 0;
  for (const s of book.sections) {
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
    bodyChunks.push(`
      <article class="chapter-block" id="${s.id}">
        <div class="ch-kicker">${escapeXml(s.label)}</div>
        <h2>${escapeXml(s.title)}</h2>
        ${s.html}
      </article>
    `);
  }

  const printHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>How to Work Hard and Still Earn Nothing? — Cezary Rogowski</title>
<style>
  @page { size: A5; margin: 18mm 16mm 18mm 16mm; }
  @page :first { margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 0; font-family: Georgia, "Times New Roman", serif; font-size: 10pt; line-height: 1.56; color: #141414; background: #FFFFFF; }
  .cover-page { width: 148mm; height: 210mm; display: flex; align-items: center; justify-content: center; background: #FFFFFF; page-break-after: always; overflow: hidden; }
  .cover-page img { width: 148mm; height: 210mm; object-fit: cover; display: block; }
  .title-page, .colophon-page, .toc-page, .part-page, .chapter-block { page-break-before: always; }
  .title-page { padding-top: 30mm; text-align: center; }
  .title-page .tp-author { font-family: "Segoe UI", Arial, sans-serif; font-size: 11pt; letter-spacing: 0.16em; text-transform: uppercase; color: #15803D; font-weight: 700; margin-bottom: 12mm; }
  .title-page h1 { font-size: 22pt; line-height: 1.15; margin: 0 0 6mm; color: #B91C1C; }
  .title-page .tp-sub { font-size: 12.5pt; font-style: italic; color: #27272A; margin: 0 0 26mm; }
  .title-page .tp-pub { font-family: "Segoe UI", Arial, sans-serif; font-size: 9pt; letter-spacing: 0.08em; color: #52525B; border-top: 1px solid #C4A35A; display: inline-block; padding-top: 4mm; }
  .colophon-page { padding-top: 86mm; font-size: 8.8pt; color: #3F3F46; line-height: 1.65; }
  .colophon-page p { margin: 0 0 3mm; }
  .toc-page h2 { font-size: 16pt; margin: 0 0 6mm; padding-bottom: 2mm; border-bottom: 1.5px solid #C4A35A; }
  .toc-list { list-style: none; padding: 0; margin: 0; font-size: 8.5pt; line-height: 1.4; }
  .toc-part { font-family: "Segoe UI", Arial, sans-serif; font-weight: 700; font-size: 8.2pt; text-transform: uppercase; letter-spacing: 0.05em; color: #854D0E; margin-top: 3.4mm; margin-bottom: 1mm; page-break-after: avoid; }
  .toc-item { margin-bottom: 0.8mm; }
  .toc-item a { color: #18181B; text-decoration: none; }
  .part-page { padding-top: 52mm; text-align: center; }
  .part-label { font-family: "Segoe UI", Arial, sans-serif; font-size: 10pt; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: #A08040; margin-bottom: 4mm; }
  .part-title { font-size: 20pt; line-height: 1.25; color: #111111; margin: 0 auto 6mm; max-width: 102mm; }
  .part-rule { width: 28mm; height: 1.5pt; background: #C4A35A; margin: 0 auto; }
  .ch-kicker { font-family: "Segoe UI", Arial, sans-serif; font-size: 8.5pt; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #A08040; margin-bottom: 2mm; }
  .chapter-block h2 { font-size: 16pt; line-height: 1.24; margin: 0 0 5mm; color: #111111; page-break-after: avoid; }
  .chapter-subtitle { font-style: italic; color: #52525B; margin: -2mm 0 5mm !important; font-size: 9.8pt; page-break-after: avoid; }
  .chapter-block h3 { font-size: 11.4pt; line-height: 1.3; margin: 6mm 0 2.5mm; color: #18181B; page-break-after: avoid; }
  .chapter-block h4 { font-family: "Segoe UI", Arial, sans-serif; font-size: 9.5pt; text-transform: uppercase; letter-spacing: 0.05em; margin: 5mm 0 2mm; color: #854D0E; page-break-after: avoid; }
  .chapter-block p { margin: 0 0 2.8mm; text-align: justify; hyphens: auto; orphans: 3; widows: 3; }
  .chapter-block ul, .chapter-block ol { margin: 2mm 0 3.5mm 5mm; padding-left: 4mm; }
  .chapter-block li { margin-bottom: 1.5mm; orphans: 2; widows: 2; }
  .chapter-block blockquote { border-left: 2pt solid #C4A35A; padding-left: 4mm; margin: 3.5mm 0; color: #27272A; font-style: italic; }
  .chapter-block a { color: #1D4ED8; word-break: break-word; }
  hr.scene-break { border: 0; border-top: 0.6pt solid #D4D4D8; margin: 5mm auto; width: 40%; }
</style>
</head>
<body>
  <div class="cover-page"><img src="data:image/jpeg;base64,${covBase64}" alt="Cover of How to Work Hard and Still Earn Nothing?" /></div>
  <section class="title-page">
    <div class="tp-author">Cezary Rogowski</div>
    <h1>HOW TO WORK HARD<br/>AND STILL EARN NOTHING?</h1>
    <p class="tp-sub">In other words, what’s really holding you back from success.</p>
    <div class="tp-pub">Christian Culture • PolskieRadio.cc • First English Edition (2026)</div>
  </section>
  <section class="colophon-page">
    <p><strong>How to Work Hard and Still Earn Nothing? In other words, what’s really holding you back from success.</strong></p>
    <p>Author: <strong>Cezary Rogowski</strong></p>
    <p>First English Edition, Christian Culture, 2026</p>
    <p>Online Reader &amp; Edition Page: https://polskieradio.cc/en/how-to-work-hard-and-still-earn-nothing</p>
    <p>Original Polish Edition: https://polskieradio.cc/jak-sie-narobic-i-nie-zarobic</p>
    <p>Shared under the voluntary mission donation model supporting Christian Culture (https://polskieradio.cc/wspieramto?lang=en). Historical and economic material is provided for educational and formative purposes.</p>
    <p>© 2026 Cezary Rogowski • All rights reserved. You may freely share this publication in full without altering its text.</p>
  </section>
  <section class="toc-page">
    <h2>Table of Contents</h2>
    <ul class="toc-list">${tocRows.join('')}</ul>
  </section>
  ${bodyChunks.join('\n')}
</body>
</html>`;

  const printHtmlPath = path.join(SCRATCH, '_print_book_en.html');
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
      headerTemplate: '<div style="width:100%;font-size:7pt;font-family:Georgia,serif;color:#71717A;padding:0 16mm;display:flex;justify-content:space-between;"><span>Cezary Rogowski</span><span>How to Work Hard and Still Earn Nothing?</span></div>',
      footerTemplate: '<div style="width:100%;font-size:8pt;font-family:Georgia,serif;color:#52525B;text-align:center;"><span class="pageNumber"></span></div>',
    });
  } finally {
    await browser.close();
  }

  const pdfBytes = fs.readFileSync(OUT_PDF);
  const pdfDoc = await PDFDocument.load(pdfBytes);
  return { pageCount: pdfDoc.getPageCount(), byteLength: pdfBytes.length };
}

function generateEpubAndZip(book) {
  const epubDir = path.join(SCRATCH, '_epub_en_build');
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
h1{font-size:1.65em;color:#b91c1c;line-height:1.2;margin-bottom:0.4em;}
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
    `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en" lang="en"><head><meta charset="utf-8"/><title>Cover</title><style>body{margin:0;padding:0;text-align:center;background:#fff;}img{max-width:100%;max-height:100vh;height:auto;}</style></head><body><img src="cover.jpg" alt="Book Cover: How to Work Hard and Still Earn Nothing?"/></body></html>\n`,
    'utf8'
  );

  fs.writeFileSync(
    path.join(oebps, 'title.xhtml'),
    `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en" lang="en"><head><meta charset="utf-8"/><title>Title Page</title><link rel="stylesheet" type="text/css" href="style.css"/></head><body><div style="text-align:center;margin-top:18%;"><p class="kicker" style="text-align:center;">Cezary Rogowski</p><h1>HOW TO WORK HARD<br/>AND STILL EARN NOTHING?</h1><p class="chapter-subtitle" style="text-align:center;">In other words, what’s really holding you back from success.</p><p style="text-align:center;font-size:0.9em;color:#555;margin-top:2.5em;">First English Edition • Christian Culture, 2026<br/>polskieradio.cc/en/how-to-work-hard-and-still-earn-nothing</p></div></body></html>\n`,
    'utf8'
  );

  const manifestItems = [
    '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
    '<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>',
    '<item id="css" href="style.css" media-type="text/css"/>',
    '<item id="cover-image" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>',
    '<item id="coverpage" href="cover.xhtml" media-type="application/xhtml+xml"/>',
    '<item id="titlepage" href="title.xhtml" media-type="application/xhtml+xml"/>',
  ];
  const spineItems = [
    '<itemref idref="coverpage"/>',
    '<itemref idref="titlepage"/>',
    '<itemref idref="nav"/>',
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

  book.sections.forEach((s, idx) => {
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

    const bodyXhtml = String(s.html || '')
      .replace(/<br\s*>/gi, '<br />')
      .replace(/<hr([^>]*)>/gi, (m, attrs) => (m.endsWith('/>') ? m : `<hr${attrs} />`));

    const xhtml = `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en" lang="en">
<head><meta charset="utf-8"/><title>${escapeXml(s.fullHeading)}</title><link rel="stylesheet" type="text/css" href="style.css"/></head>
<body>
${banner}
<p class="kicker">${escapeXml(s.label)}</p>
<h2>${escapeXml(s.title)}</h2>
${bodyXhtml}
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
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en" lang="en">
<head><meta charset="utf-8"/><title>Table of Contents</title><link rel="stylesheet" type="text/css" href="style.css"/></head>
<body><nav epub:type="toc" id="toc" xmlns:epub="http://www.idpf.org/2007/ops"><h1>Table of Contents</h1><ol>${navTopItems.join('\n')}</ol></nav></body>
</html>\n`;
  fs.writeFileSync(path.join(oebps, 'nav.xhtml'), navXhtml, 'utf8');

  const bookUuid = 'urn:uuid:cc202612-0902-4a8e-9c31-777000400002';
  const tocNcx = `<?xml version="1.0" encoding="utf-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
<head><meta name="dtb:uid" content="${bookUuid}"/><meta name="dtb:depth" content="1"/></head>
<docTitle><text>How to Work Hard and Still Earn Nothing?</text></docTitle>
<navMap>${ncxNavPoints.join('\n')}</navMap>
</ncx>\n`;
  fs.writeFileSync(path.join(oebps, 'toc.ncx'), tocNcx, 'utf8');

  const opf = `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/opf" unique-identifier="bookid" version="3.0" xml:lang="en">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="bookid">${bookUuid}</dc:identifier>
<dc:title>How to Work Hard and Still Earn Nothing? In other words, what’s really holding you back from success.</dc:title>
<dc:creator>Cezary Rogowski</dc:creator>
<dc:publisher>Christian Culture</dc:publisher>
<dc:language>en</dc:language>
<dc:description>A practical Christian guide on work, habits, stewardship, personal finance, and eternal purpose by Cezary Rogowski.</dc:description>
<meta property="dcterms:modified">2026-12-09T15:00:00Z</meta>
<meta name="cover" content="cover-image"/>
</metadata>
<manifest>${manifestItems.join('\n')}</manifest>
<spine toc="ncx">${spineItems.join('\n')}</spine>
</package>\n`;
  fs.writeFileSync(path.join(oebps, 'content.opf'), opf, 'utf8');

  const psZipScript = path.join(SCRATCH, '_pack_en.ps1');
  const deskPdf = path.join(DESKTOP, 'How_to_Work_Hard_and_Still_Earn_Nothing_EN.pdf');
  const deskEpub = path.join(DESKTOP, 'How_to_Work_Hard_and_Still_Earn_Nothing_EN.epub');
  const deskZip = path.join(DESKTOP, 'How_to_Work_Hard_and_Still_Earn_Nothing_EN_FINAL.zip');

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
[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bf, '${OUT_EPUB}', 'How_to_Work_Hard_and_Still_Earn_Nothing_EN.epub', [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bf, '${OUT_PDF}', 'How_to_Work_Hard_and_Still_Earn_Nothing_EN.pdf', [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bf, '${OUT_MD}', 'How_to_Work_Hard_and_Still_Earn_Nothing_manuscript_EN.md', [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bf, '${OUT_COVER_2D}', 'How_to_Work_Hard_and_Still_Earn_Nothing_cover_2D_1200x1800.jpg', [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bf, '${OUT_COVER_3D}', 'How_to_Work_Hard_and_Still_Earn_Nothing_cover_3D.jpg', [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
$bf.Dispose()

Copy-Item -LiteralPath '${OUT_PDF}' -Destination '${deskPdf}' -Force
Copy-Item -LiteralPath '${OUT_EPUB}' -Destination '${deskEpub}' -Force
Copy-Item -LiteralPath '${OUT_ZIP}' -Destination '${deskZip}' -Force

Write-Output ('EPUB_BYTES=' + (Get-Item $outEpub).Length)
Write-Output ('BUNDLE_BYTES=' + (Get-Item $outZip).Length)
`;
  fs.writeFileSync(psZipScript, psBody, 'utf8');
  execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psZipScript], { stdio: 'inherit' });
}

async function main() {
  const book = JSON.parse(fs.readFileSync(SRC_CHAPTERS_JSON, 'utf8'));
  const cleanMd = buildCleanMarkdown(book);
  fs.writeFileSync(OUT_MD, cleanMd, 'utf8');

  await generateImages();
  const pdfMeta = await generatePdf(book);
  generateEpubAndZip(book);

  console.log(`✅ MANUSCRIPT_MD: ${OUT_MD} (${cleanMd.split(/\s+/).filter(Boolean).length} words)`);
  console.log(`✅ PDF: ${OUT_PDF} (${pdfMeta.pageCount} pages, ${pdfMeta.byteLength} B)`);
}

main().catch((err) => {
  console.error('❌ BUILD FAILED:', err);
  process.exit(1);
});
