#!/usr/bin/env node
/**
 * Generator edycji A5 (148 × 210 mm) organizera „Bliżej Boga 2027” do druku dwustronnego.
 * Produkuje:
 * - organizer/blizej-boga-2027-styczen-a5.pdf (otwarty podgląd stycznia — 40 stron A5)
 * - organizer/private-assets/blizej-boga-2027-pelny-a5.pdf (pełne wydanie roczne — dokładnie 396 stron A5)
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { PDFDocument } from 'pdf-lib';
import {
  MONTH_NAMES_PL,
  MONTH_NAMES_GENITIVE_PL,
  WEEKDAY_NAMES_PL,
  WEEKDAY_SHORT_SUN_FIRST,
  HABIT_LABELS,
  ANNUAL_GOAL_FIELDS,
  MONTHLY_PLAN_FIELDS,
  getMonthlyReflectionQuestions,
  getDaysInMonth2027,
  getMonthFirstWeekdaySunFirst,
  formatOrganizerDate,
  parseOrganizerDate,
  getDailyBiblePlanSlice
} from '../../organizer/organizer-plan.js';
import { ECOSYSTEM_QR_ITEMS, buildQrSvgString } from '../../organizer/organizer-qr.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function loadQrCodeCtor() {
  const qrSrc = fs.readFileSync(path.join(ROOT, 'js', 'vendor-qrcode.min.js'), 'utf8');
  const ctx = {
    window: {},
    navigator: { userAgent: 'node' },
    document: {
      documentElement: { tagName: 'HTML' },
      createElement: () => ({ style: {} })
    }
  };
  vm.runInNewContext(qrSrc + '; globalThis.__QR = QRCode;', ctx);
  return ctx.__QR;
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderLines(count) {
  return Array.from({ length: count }, () => '<div class="write-line"></div>').join('');
}

function renderFooter(pageNum) {
  return `<footer class="p-footer"><span>Polskie Radio Christian Culture | polskieradio.cc</span><strong>${pageNum}</strong></footer>`;
}

function buildMiniCalendarHtml(monthIdx, compact = false) {
  const headers = WEEKDAY_SHORT_SUN_FIRST.map(
    (w, i) => `<span class="wd${i === 6 ? ' sab' : ''}">${w}</span>`
  ).join('');
  const firstWd = getMonthFirstWeekdaySunFirst(monthIdx);
  const blanks = Array.from({ length: firstWd }, () => '<span></span>').join('');
  const daysCount = getDaysInMonth2027(monthIdx);
  let cells = '';
  for (let d = 1; d <= daysCount; d++) {
    const wd = (firstWd + d - 1) % 7;
    cells += `<span class="day${wd === 6 ? ' sab' : ''}">${d}</span>`;
  }
  return `<div class="cal-grid${compact ? ' compact' : ''}">${headers}${blanks}${cells}</div>`;
}

function buildPdfHtml({ monthsToRender, QRCodeCtor }) {
  let pageNum = 0;
  const pages = [];
  const nextPage = () => ++pageNum;

  const qrSvgCache = new Map();
  const getQr = (url) => {
    if (!qrSvgCache.has(url)) {
      qrSvgCache.set(url, buildQrSvgString(url, { QRCodeCtor, quietZone: 4 }));
    }
    return qrSvgCache.get(url);
  };

  // Page 1: Cover
  {
    const p = nextPage();
    pages.push(`
      <section class="page cover-page">
        <div class="top-bar"><span class="eyebrow">BLIŻEJ BOGA 2027</span><span class="tag">EDYCJA DO DRUKU</span></div>
        <div class="cover-main">
          <div class="kicker">BIBLIJNY ORGANIZER</div>
          <h1>BLIŻEJ BOGA<br><span class="orange">2027</span></h1>
          <p class="motto">Z Bogiem planuj. Z Bogiem działaj. Z Bogiem wzrastaj.</p>
          <div class="rule"></div>
          <div class="cover-qr-box">
            <div class="qr-wrap">${getQr('https://polskieradio.cc/organizer')}</div>
            <div class="qr-meta"><strong>Organizer online</strong><small>polskieradio.cc/organizer</small></div>
          </div>
        </div>
        ${renderFooter(p)}
      </section>
    `);
  }

  // Page 2: Jak korzystać
  {
    const p = nextPage();
    pages.push(`
      <section class="page">
        <div class="top-bar"><span class="eyebrow">JAK KORZYSTAĆ</span><span class="tag">Bliżej Boga 2027</span></div>
        <h2>Rok z Jezusem</h2>
        <div class="howto-list">
          <div class="howto-item"><strong>Rano:</strong> Przeczytaj wyznaczone rozdziały z rocznego planu czytania Biblii oraz dzisiejsze rozważanie „Z Biblią za pan brat”. Zapisz osobiste wnioski i krótką modlitwę.</div>
          <div class="howto-item"><strong>W ciągu dnia:</strong> Wybierz trzy najważniejsze priorytety dnia i realizuj je w duchu pokoju oraz służby bliźnim.</div>
          <div class="howto-item"><strong>Wieczorem:</strong> Odznacz nawyki dnia, zapisz wdzięczność Bogu i krótkie podsumowanie wieczorne.</div>
          <div class="howto-item"><strong>Co miesiąc:</strong> Na stronie otwierającej miesiąc wpisz cele i ważne daty, a na końcu miesiąca zatrzymaj się przy 5 pytaniach refleksyjnych.</div>
          <div class="howto-item"><strong>Szabat (Sobota):</strong> Piątek przypomina o przygotowaniu do szabatu, a sobota o odpoczynku i spotkaniu z Bogiem do zachodu słońca.</div>
          <div class="howto-item"><strong>Druk:</strong> Format A5 (148 × 210 mm), dwustronnie, obrót po długiej krawędzi.</div>
          <div class="howto-item"><strong>Rozważania online:</strong> „Z Biblią za pan brat” — aktualne treści dostępne na <em>polskieradio.cc/akademia</em>.</div>
        </div>
        <div class="owner-box">
          <div class="sec-lbl">Ten organizer należy do:</div>
          ${renderLines(3)}
        </div>
        ${renderFooter(p)}
      </section>
    `);
  }

  // Page 3: Cele roczne
  {
    const p = nextPage();
    const fieldsHtml = ANNUAL_GOAL_FIELDS.map((f) => `
      <div class="field-block">
        <div class="sec-lbl">${escapeHtml(f.label)}</div>
        ${renderLines(2)}
      </div>
    `).join('');
    pages.push(`
      <section class="page">
        <div class="top-bar"><span class="eyebrow">CELE ROCZNE</span><span class="tag">2027</span></div>
        <h2>Moje cele na 2027</h2>
        ${fieldsHtml}
        ${renderFooter(p)}
      </section>
    `);
  }

  // Page 4: Kalendarz roczny 2027
  {
    const p = nextPage();
    const grids = MONTH_NAMES_PL.map((mName, mIdx) => `
      <div class="mini-month-card">
        <div class="mini-title">${escapeHtml(mName)}</div>
        ${buildMiniCalendarHtml(mIdx, true)}
      </div>
    `).join('');
    pages.push(`
      <section class="page">
        <div class="top-bar"><span class="eyebrow">KALENDARZ ROCZNY</span><span class="tag">365 dni • Nd–So</span></div>
        <h2>2027</h2>
        <div class="year-grid-12">${grids}</div>
        ${renderFooter(p)}
      </section>
    `);
  }

  // Months (1 or all 12)
  for (const mIdx of monthsToRender) {
    const mName = MONTH_NAMES_PL[mIdx];

    // Month Plan Page
    {
      const p = nextPage();
      const planBlocks = MONTHLY_PLAN_FIELDS.map((f) => `
        <div class="field-block">
          <div class="sec-lbl">${escapeHtml(f.label)}</div>
          ${renderLines(3)}
        </div>
      `).join('');
      pages.push(`
        <section class="page">
          <div class="top-bar"><span class="eyebrow">PLAN MIESIĄCA</span><span class="tag">${escapeHtml(mName)} 2027</span></div>
          <h2>${escapeHtml(mName)} 2027</h2>
          <div class="month-cal-box">${buildMiniCalendarHtml(mIdx, false)}</div>
          ${planBlocks}
          ${renderFooter(p)}
        </section>
      `);
    }

    // Daily Pages for this month
    const daysCount = getDaysInMonth2027(mIdx);
    for (let d = 1; d <= daysCount; d++) {
      const p = nextPage();
      const dateStr = formatOrganizerDate(mIdx + 1, d);
      const parsed = parseOrganizerDate(dateStr);
      const slice = getDailyBiblePlanSlice(parsed.dayIndex);
      const sabLabel = parsed.weekday === 5
        ? 'Przygotowanie do szabatu'
        : parsed.weekday === 6
          ? 'Szabat do zachodu słońca'
          : '';
      const habitsHtml = HABIT_LABELS.map((h) => `<div class="chk-item"><span class="box"></span><span>${escapeHtml(h)}</span></div>`).join('');

      pages.push(`
        <section class="page daily-page">
          <div class="top-bar">
            <span class="eyebrow">DZIEŃ ${String(parsed.dayNumber).padStart(3, '0')} / 365</span>
            <span class="tag${sabLabel ? ' sab-tag' : ''}">${sabLabel ? escapeHtml(sabLabel) : 'Bliżej Boga 2027'}</span>
          </div>
          <div class="day-head">
            <h2>${d} ${escapeHtml(MONTH_NAMES_GENITIVE_PL[mIdx])}</h2>
            <span class="wd-sub">${escapeHtml(WEEKDAY_NAMES_PL[parsed.weekday])} • 2027</span>
          </div>

          <div class="bible-box">
            <div class="bible-top"><span class="eyebrow">ROCZNY PLAN CZYTANIA BIBLII</span><span class="chk-inline"><span class="box"></span> Przeczytane</span></div>
            <div class="bible-ref">${escapeHtml(slice.text)}</div>
          </div>

          <div class="field-block compact-block">
            <div class="sec-lbl">Z Biblią za pan brat • osobiste wnioski</div>
            ${renderLines(3)}
          </div>

          <div class="two-col-print">
            <div class="field-block compact-block">
              <div class="sec-lbl">Modlitwa</div>
              ${renderLines(3)}
            </div>
            <div class="field-block compact-block">
              <div class="sec-lbl">Wdzięczność</div>
              ${renderLines(3)}
            </div>
          </div>

          <div class="field-block compact-block">
            <div class="sec-lbl">Trzy priorytety dnia</div>
            <div class="prio-row"><span class="box"></span><div class="write-line"></div></div>
            <div class="prio-row"><span class="box"></span><div class="write-line"></div></div>
            <div class="prio-row"><span class="box"></span><div class="write-line"></div></div>
          </div>

          <div class="field-block compact-block">
            <div class="sec-lbl">Codzienne nawyki</div>
            <div class="habits-print">${habitsHtml}</div>
          </div>

          <div class="field-block compact-block">
            <div class="sec-lbl">Rodzina, służba, finanse i rozwój</div>
            ${renderLines(2)}
          </div>

          <div class="field-block compact-block">
            <div class="sec-lbl">Wieczorne podsumowanie</div>
            ${renderLines(2)}
          </div>
          ${renderFooter(p)}
        </section>
      `);
    }

    // Month Summary Page
    {
      const p = nextPage();
      const summaryQuestions = getMonthlyReflectionQuestions('neutral').map((q) => `
        <div class="field-block">
          <div class="sec-lbl">${escapeHtml(q.label)}</div>
          ${renderLines(3)}
        </div>
      `).join('');
      pages.push(`
        <section class="page">
          <div class="top-bar"><span class="eyebrow">PODSUMOWANIE MIESIĄCA</span><span class="tag">${escapeHtml(mName)} 2027</span></div>
          <h2>${escapeHtml(mName)} • refleksja</h2>
          ${summaryQuestions}
          ${renderFooter(p)}
        </section>
      `);
    }
  }

  // Last 3 pages: QR Ecosystem (4 + 4 + 2 = 10 items)
  const chunks = [
    ECOSYSTEM_QR_ITEMS.slice(0, 4),
    ECOSYSTEM_QR_ITEMS.slice(4, 8),
    ECOSYSTEM_QR_ITEMS.slice(8, 10)
  ];
  for (let i = 0; i < chunks.length; i++) {
    const p = nextPage();
    const cards = chunks[i].map((item) => `
      <div class="qr-card-print">
        <div class="qr-wrap">${getQr(item.url)}</div>
        <strong>${escapeHtml(item.title)}</strong>
        <small>${escapeHtml(item.subtitle)}</small>
      </div>
    `).join('');
    pages.push(`
      <section class="page">
        <div class="top-bar"><span class="eyebrow">EKOSYSTEM CHRISTIAN CULTURE</span><span class="tag">${i + 1} / 3</span></div>
        <h2>Zeskanuj i korzystaj</h2>
        <div class="qr-grid-4">${cards}</div>
        ${i === 2 ? '<p class="closing-motto">Z Bogiem planuj. Z Bogiem działaj. Z Bogiem wzrastaj. — Polskie Radio Christian Culture</p>' : ''}
        ${renderFooter(p)}
      </section>
    `);
  }

  return `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8" />
<title>Bliżej Boga 2027 — Edycja A5 do druku</title>
<style>
@page { size: 148mm 210mm; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: #fff; color: #151515; font-family: Arial, "Segoe UI", system-ui, sans-serif; font-size: 8.4pt; line-height: 1.32; }
.page { width: 148mm; height: 210mm; padding: 9.5mm 10.5mm 11mm; position: relative; break-after: page; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
.page:last-child { break-after: auto; page-break-after: auto; }
.top-bar { display: flex; justify-content: space-between; align-items: center; border-bottom: 0.45mm solid #dedede; padding-bottom: 1.6mm; margin-bottom: 2.2mm; }
.eyebrow { font-size: 7.2pt; font-weight: 800; letter-spacing: 0.9pt; color: #c44d00; text-transform: uppercase; }
.tag { font-size: 7pt; color: #525252; font-weight: 700; }
.sab-tag { color: #c44d00; }
h1 { margin: 2mm 0 2mm; font-size: 23pt; line-height: 1.08; font-weight: 800; letter-spacing: 0.3pt; }
h1 .orange { color: #f97316; }
h2 { margin: 0 0 2mm; font-size: 13pt; line-height: 1.18; font-weight: 800; }
.cover-page { justify-content: space-between; }
.cover-main { margin: auto 0; }
.kicker { font-size: 8pt; font-weight: 800; letter-spacing: 1.5pt; color: #525252; margin-bottom: 2mm; }
.motto { font-size: 10pt; font-weight: 600; color: #333; margin: 2mm 0 4mm; }
.rule { width: 24mm; height: 1mm; background: #f97316; margin: 3mm 0 6mm; }
.cover-qr-box { display: inline-flex; align-items: center; gap: 4mm; border: 0.35mm solid #dedede; border-radius: 2.5mm; padding: 3mm 4mm; background: #fafafa; }
.cover-qr-box .qr-wrap { width: 24mm; height: 24mm; }
.qr-wrap svg { width: 100%; height: 100%; display: block; }
.qr-meta strong { display: block; font-size: 9pt; }
.qr-meta small { color: #525252; font-size: 7.6pt; }
.howto-list { display: flex; flex-direction: column; gap: 2.4mm; margin-top: 2mm; font-size: 8.2pt; }
.howto-item { padding: 1.8mm 2.4mm; border-left: 0.8mm solid #f97316; background: #fafafa; }
.owner-box { margin-top: auto; margin-bottom: 4mm; }
.field-block { margin-bottom: 2.2mm; }
.compact-block { margin-bottom: 1.7mm; }
.sec-lbl { font-size: 7.8pt; font-weight: 700; color: #222; margin-bottom: 0.6mm; }
.write-line { height: 5.2mm; border-bottom: 0.25mm solid #b8b8b8; }
.day-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 1.6mm; }
.day-head h2 { margin: 0; font-size: 13.5pt; }
.wd-sub { font-size: 8.2pt; color: #525252; font-weight: 700; }
.bible-box { border: 0.35mm solid #dedede; border-left: 0.9mm solid #f97316; border-radius: 1.5mm; padding: 1.8mm 2.5mm; background: #fafafa; margin-bottom: 2mm; }
.bible-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.8mm; }
.bible-ref { font-size: 8.4pt; font-weight: 700; color: #151515; }
.chk-inline, .chk-item { display: inline-flex; align-items: center; gap: 1.4mm; font-size: 7.4pt; font-weight: 600; }
.box { display: inline-block; width: 3.1mm; height: 3.1mm; border: 0.32mm solid #333; border-radius: 0.5mm; flex-shrink: 0; }
.two-col-print { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; }
.prio-row { display: flex; align-items: flex-end; gap: 2mm; }
.prio-row .box { margin-bottom: 0.7mm; }
.prio-row .write-line { flex: 1; height: 4.8mm; }
.habits-print { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1.3mm 2mm; padding: 1.2mm 0; }
.cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.6mm; text-align: center; font-size: 7.6pt; }
.cal-grid .wd { font-weight: 800; color: #525252; padding-bottom: 0.8mm; border-bottom: 0.2mm solid #e5e5e5; }
.cal-grid .sab { color: #c44d00; font-weight: 800; }
.cal-grid .day { padding: 0.8mm 0; }
.cal-grid.compact { font-size: 6.2pt; gap: 0.2mm; }
.cal-grid.compact .day { padding: 0.2mm 0; }
.year-grid-12 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; margin-top: 1.5mm; }
.mini-month-card { border: 0.25mm solid #dedede; border-radius: 1.4mm; padding: 1.6mm; background: #fafafa; }
.mini-title { font-size: 7.5pt; font-weight: 800; margin-bottom: 0.8mm; }
.month-cal-box { border: 0.3mm solid #dedede; border-radius: 1.8mm; padding: 2.2mm; background: #fafafa; margin-bottom: 3mm; }
.qr-grid-4 { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; margin-top: 3mm; }
.qr-card-print { border: 0.3mm solid #dedede; border-radius: 2mm; padding: 3mm; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 1.5mm; background: #fafafa; }
.qr-card-print .qr-wrap { width: 31mm; height: 31mm; background: #fff; padding: 1mm; border: 0.2mm solid #e5e5e5; }
.qr-card-print strong { font-size: 8.5pt; }
.qr-card-print small { font-size: 7pt; color: #525252; word-break: break-all; }
.closing-motto { margin-top: 6mm; font-size: 8.5pt; font-weight: 700; text-align: center; color: #444; }
.p-footer { position: absolute; bottom: 5.5mm; left: 10.5mm; right: 10.5mm; border-top: 0.25mm solid #dedede; padding-top: 1.2mm; display: flex; justify-content: space-between; font-size: 6.9pt; color: #525252; }
</style>
</head>
<body>${pages.join('\n')}</body>
</html>`;
}

async function generatePdfFile({ page, html, outputPath, expectedPages }) {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: outputPath,
    width: '148mm',
    height: '210mm',
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' }
  });
  const pdfBytes = fs.readFileSync(outputPath);
  const doc = await PDFDocument.load(pdfBytes);
  const count = doc.getPageCount();
  if (count !== expectedPages) {
    throw new Error(`Nieprawidłowa liczba stron w ${outputPath}: oczekiwano ${expectedPages}, uzyskano ${count}`);
  }
  const p0 = doc.getPage(0);
  return {
    outputPath: path.relative(ROOT, outputPath).replace(/\\/g, '/'),
    pages: count,
    widthPt: Number(p0.getWidth().toFixed(2)),
    heightPt: Number(p0.getHeight().toFixed(2)),
    sizeBytes: pdfBytes.length,
    sizeMB: Number((pdfBytes.length / (1024 * 1024)).toFixed(2))
  };
}

async function main() {
  const QRCodeCtor = loadQrCodeCtor();
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();

    const janHtml = buildPdfHtml({ monthsToRender: [0], QRCodeCtor });
    const janInfo = await generatePdfFile({
      page,
      html: janHtml,
      outputPath: path.join(ROOT, 'organizer/blizej-boga-2027-styczen-a5.pdf'),
      expectedPages: 40 // 4 intro + (1 plan + 31 days + 1 summary) + 3 QR pages
    });

    const fullHtml = buildPdfHtml({
      monthsToRender: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
      QRCodeCtor
    });
    const fullInfo = await generatePdfFile({
      page,
      html: fullHtml,
      outputPath: path.join(ROOT, 'organizer/private-assets/blizej-boga-2027-pelny-a5.pdf'),
      expectedPages: 396 // 4 intro + 12 plans + 365 days + 12 summaries + 3 QR pages
    });

    console.log(JSON.stringify({ ok: true, januaryPdf: janInfo, fullYearPdf: fullInfo }, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
