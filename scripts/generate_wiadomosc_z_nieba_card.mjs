/**
 * ============================================================================
 * WIADOMOŚĆ Z NIEBA — AUTOMATYCZNY GENERATOR KARTY 1:1 (1080×1080 JPG)
 * Odwzorowuje 1:1 oficjalny projekt z /wiadomosc-z-nieba/wiadomosc.js
 * na szablonie L0 (/images/wiadomosc-z-nieba/szablon-1x1.jpg) z wersetem UBG-2025.
 *
 * Użycie:
 *   node scripts/generate_wiadomosc_z_nieba_card.mjs              (dzisiejsza data)
 *   node scripts/generate_wiadomosc_z_nieba_card.mjs --date 2026-11-26
 * ============================================================================
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const DATA_PATH = path.join(ROOT, 'wiadomosc-z-nieba', 'data.json');
export const TEMPLATE_PATH = path.join(ROOT, 'images', 'wiadomosc-z-nieba', 'szablon-1x1.jpg');
const OUT_DIR = path.join(ROOT, 'images', 'social', 'yt-community');
const LIVE_DATA_URL = 'https://polskieradio.cc/wiadomosc-z-nieba/data.json';

function todayWarsaw() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw' }).format(new Date());
}

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function extractValidDay(data, ymd) {
  const entry = (data?.tenDays || []).find((d) => d?.runDate === ymd);
  const text = String(entry?.verse?.text || '').trim();
  const ref = String(entry?.verse?.referencePl || entry?.verse?.reference || '').trim();
  if (!entry || !text || !ref) return null;
  return entry;
}

export async function findWiadomoscZNiebaEntry(ymd, { allowRemoteFetch = true, dataPath = DATA_PATH, syncLocal = false } = {}) {
  let localData = null;
  if (fs.existsSync(dataPath)) {
    try {
      localData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
      const foundLocal = extractValidDay(localData, ymd);
      if (foundLocal) return foundLocal;
    } catch {
      localData = null;
    }
  }

  if (allowRemoteFetch) {
    try {
      const res = await fetch(`${LIVE_DATA_URL}?v=${Date.now()}`, { signal: AbortSignal.timeout(15000) });
      if (res.ok) {
        const remoteData = await res.json();
        const foundRemote = extractValidDay(remoteData, ymd);
        if (foundRemote) {
          if (syncLocal && Array.isArray(remoteData?.tenDays)) {
            fs.mkdirSync(path.dirname(dataPath), { recursive: true });
            fs.writeFileSync(dataPath, JSON.stringify(remoteData, null, 2), 'utf8');
          }
          return foundRemote;
        }
      }
    } catch {
      // handled cleanly by missing entry throw below
    }
  }

  return null;
}

export async function generateWiadomoscZNiebaCard(targetDate = null, { outPath = null, allowRemoteFetch = true, dataPath = DATA_PATH, overrideDay = null } = {}) {
  const ymd = targetDate || todayWarsaw();
  if (!fs.existsSync(TEMPLATE_PATH)) throw new Error(`Brak szablonu 1:1: ${TEMPLATE_PATH}`);

  const day = overrideDay || await findWiadomoscZNiebaEntry(ymd, { allowRemoteFetch, dataPath, syncLocal: true });
  if (!day || !day.verse?.text || !(day.verse?.referencePl || day.verse?.reference)) {
    throw new Error(`Nie znaleziono wpisu Wiadomość z Nieba z pełnym wersetem dla daty ${ymd} (lokalnie ani LIVE)`);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const finalOut = outPath || path.join(OUT_DIR, `wiadomosc_z_nieba_${ymd}.jpg`);
  const tplBase64 = fs.readFileSync(TEMPLATE_PATH).toString('base64');

  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1080 } });
    await page.setContent(`<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Cormorant+Garamond:ital,wght@0,600;1,600&family=Inter:wght@500;600&display=swap" rel="stylesheet" />
  <style>html,body{margin:0;padding:0;background:#000;overflow:hidden;}</style>
</head>
<body>
  <canvas id="c" width="1080" height="1080"></canvas>
</body>
</html>`, { waitUntil: 'networkidle' });

    const renderResult = await page.evaluate(async ({ tplBase64, verseTextRaw, referencePl, translationLabel }) => {
      await document.fonts.ready;
      // Wymuszenie podzbioru latin-ext (ą ć ę ł ń ó ś ź ż) — bez tego polskie znaki
      // renderują się czcionką zastępczą (grubsze, proste litery w kursywie).
      const PL_GLYPHS = 'ąćęłńóśźżĄĆĘŁŃÓŚŹŻ„”—–AaZz';
      await Promise.all([
        document.fonts.load('italic 600 48px "Cormorant Garamond"', PL_GLYPHS),
        document.fonts.load('600 28px "Cinzel"', PL_GLYPHS),
        document.fonts.load('600 22px "Cinzel"', PL_GLYPHS),
        document.fonts.load('500 20px "Inter"', PL_GLYPHS),
      ]).catch(() => {});
      await document.fonts.ready;

      const img = await new Promise((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = reject;
        i.src = 'data:image/jpeg;base64,' + tplBase64;
      });

      const ORPHAN_RE = /^(?:[aiowuz]|do|na|od|po|ze|za|że|by|to|co|ku|we|ni|aż|bo|no|tu|te|ta|ma|mi|ci|się|nie|ale|czy|lub|dla|nad|pod|bez|jak|gdy|kto|ani|już|tak|też|gdyż|lecz|oraz|przy|przed|przez|wobec)$/i;

      function bindPolishOrphans(text) {
        const raw = String(text || '').replace(/\s+([—–])/g, '\u00A0$1');
        const tokens = raw.split(/ +/);
        if (tokens.length < 2) return raw;
        let out = tokens[0];
        for (let i = 1; i < tokens.length; i++) {
          const prevPlain = tokens[i - 1].replace(/^[„"'(]+|[.,;:!?…"')]+$/g, '');
          const prevEndsClause = /[.,;:!?…]$/.test(tokens[i - 1]);
          const isOrphan = !prevEndsClause && (prevPlain.length === 1 || ORPHAN_RE.test(prevPlain));
          out += (isOrphan ? '\u00A0' : ' ') + tokens[i];
        }
        return out;
      }

      function wrapLines(ctx, text, maxWidth) {
        // Łamiemy WYŁĄCZNIE po zwykłej spacji (nigdy po spacji niełamliwej \u00A0)
        const words = bindPolishOrphans(text).split(' ');
        const lines = [];
        let line = '';
        for (const w of words) {
          const test = line ? `${line} ${w}` : w;
          if (ctx.measureText(test).width > maxWidth && line) {
            lines.push(line);
            line = w;
          } else {
            line = test;
          }
        }
        if (line) lines.push(line);
        return lines;
      }

      function findOrphans(lines) {
        const found = [];
        for (let i = 0; i < lines.length - 1; i++) {
          const lastTok = lines[i].trim().split(/[\s\u00A0]+/).pop() || '';
          if (/[.,;:!?…]$/.test(lastTok)) continue;
          const plain = lastTok.replace(/^[„"'(]+|[.,;:!?…"')]+$/g, '');
          if (plain && (plain.length === 1 || ORPHAN_RE.test(plain))) {
            found.push({ line: i + 1, word: plain });
          }
        }
        return found;
      }

      const S = 1080;
      const canvas = document.getElementById('c');
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, S, S);

      const boxX = Math.round(S * 0.44);
      const boxY = Math.round(S * 0.22);
      const boxW = Math.round(S * 0.52);
      const boxH = Math.round(S * 0.64);
      const beforeData = ctx.getImageData(boxX, boxY, boxW, boxH).data;

      const x = S * 0.45;
      const w = S * 0.50;
      const top = S * 0.23;
      const bottom = S * 0.83;
      const verseText = `„${verseTextRaw}”`;

      let size = 50;
      let lines = [];
      let lh = 64;
      for (; size >= 26; size -= 2) {
        ctx.font = `italic 600 ${size}px "Cormorant Garamond", Georgia, serif`;
        lines = wrapLines(ctx, verseText, w);
        lh = size * 1.28;
        if (lines.length * lh + 160 <= bottom - top) break;
      }

      const blockH = 60 + lines.length * lh + 30 + 70;
      let y = top + Math.max(0, (bottom - top - blockH) / 2);

      ctx.textBaseline = 'top';
      ctx.fillStyle = '#ff3b3b';
      ctx.font = '600 22px "Cinzel", Georgia, serif';
      ctx.letterSpacing = '5px';
      ctx.fillText('MASZ NOWĄ WIADOMOŚĆ', x, y);
      ctx.letterSpacing = '0px';

      const grad = ctx.createLinearGradient(x, 0, x + 100, 0);
      grad.addColorStop(0, '#ff3b3b');
      grad.addColorStop(1, 'rgba(255,59,59,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y + 40, 100, 4);

      y += 60;
      ctx.font = `italic 600 ${size}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0,0,0,.8)';
      ctx.shadowBlur = 12;
      for (const l of lines) {
        ctx.fillText(l, x, y);
        y += lh;
      }

      ctx.shadowBlur = 0;
      y += 30;
      ctx.fillStyle = '#d9d9de';
      ctx.font = '600 28px "Cinzel", Georgia, serif';
      ctx.fillText(referencePl, x, y);

      ctx.fillStyle = '#9a9aa3';
      ctx.font = '500 20px "Inter", system-ui, sans-serif';
      ctx.fillText(translationLabel, x, y + 40);

      const afterData = ctx.getImageData(boxX, boxY, boxW, boxH).data;
      let changedPixels = 0;
      for (let i = 0; i < beforeData.length; i += 4) {
        const diff =
          Math.abs(afterData[i] - beforeData[i]) +
          Math.abs(afterData[i + 1] - beforeData[i + 1]) +
          Math.abs(afterData[i + 2] - beforeData[i + 2]);
        if (diff > 45) changedPixels++;
      }

      const dataUrl = canvas.toDataURL('image/jpeg', 0.94);
      const orphans = findOrphans(lines);
      return {
        jpgBase64: dataUrl.split(',')[1],
        changedPixels,
        lineCount: lines.length,
        lines: lines.map((l) => l.replace(/\u00A0/g, ' ')),
        orphans,
        fontSize: size
      };
    }, {
      tplBase64,
      verseTextRaw: String(day.verse.text).trim(),
      referencePl: String(day.verse.referencePl || day.verse.reference).trim(),
      translationLabel: day.verse.translation === 'BCC'
        ? 'Biblia Christian Culture (BCC)'
        : (day.verse.translation ? `Biblia ${day.verse.translation}` : 'Biblia Christian Culture (BCC)')
    });

    if (!renderResult || renderResult.changedPixels < 2500 || renderResult.lineCount < 1) {
      throw new Error(
        `Wygenerowana karta Wiadomość z Nieba (${ymd}) nie przeszła kontroli pikseli tekstu (changedPixels=${renderResult?.changedPixels ?? 0})`
      );
    }

    const outBuf = Buffer.from(renderResult.jpgBase64, 'base64');
    const tplBuf = fs.readFileSync(TEMPLATE_PATH);
    if (sha256Buffer(outBuf) === sha256Buffer(tplBuf)) {
      throw new Error(`Wygenerowana karta (${ymd}) jest identyczna z pustym szablonem szablon-1x1.jpg!`);
    }

    if (renderResult.orphans && renderResult.orphans.length > 0) {
      throw new Error(
        `Wykryto sierotki typograficzne na końcu linii (${ymd}): ${JSON.stringify(renderResult.orphans)}`
      );
    }

    fs.writeFileSync(finalOut, outBuf);
    console.log(`✅ Wygenerowano kartę 1:1 Wiadomość z Nieba (${ymd}): ${finalOut} (changedPixels=${renderResult.changedPixels}, font=${renderResult.fontSize}px, orphans=0)`);
    return {
      ok: true,
      date: ymd,
      path: finalOut,
      changedPixels: renderResult.changedPixels,
      lines: renderResult.lines,
      orphans: renderResult.orphans,
      reference: day.verse.referencePl || day.verse.reference,
      text: day.verse.text
    };
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && process.argv[1].includes('generate_wiadomosc_z_nieba_card')) {
  const args = process.argv.slice(2);
  let targetDate = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--date' && args[i + 1]) targetDate = args[++i];
  }
  generateWiadomoscZNiebaCard(targetDate)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Błąd generowania karty:', err.message);
      process.exit(1);
    });
}
