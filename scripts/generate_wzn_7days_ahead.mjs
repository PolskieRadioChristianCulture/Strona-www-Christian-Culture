#!/usr/bin/env node
/**
 * ============================================================================
 * WIADOMOŚĆ Z NIEBA — GENERATOR BUFORA GRAFIK 7 DNI DO PRZODU (BCC)
 * Generuje brakujące karty 1:1 (1080×1080 JPG) na kolejne 7 dni względem
 * dzisiejszej daty (Europe/Warsaw), wyłącznie z wersetów Biblii Christian
 * Culture (BCC) i z obowiązkową ochroną przed sierotkami na końcu linijki.
 *
 * Użycie:
 *   node scripts/generate_wzn_7days_ahead.mjs            (brakujące +1..+7)
 *   node scripts/generate_wzn_7days_ahead.mjs --force    (przerenderuj +1..+7)
 *   node scripts/generate_wzn_7days_ahead.mjs --days 7 --include-today
 * ============================================================================
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateWiadomoscZNiebaCard } from './generate_wiadomosc_z_nieba_card.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OVERRIDES_PATH = path.join(ROOT, 'wiadomosci-z-nieba', 'bcc-overrides.json');
const OUT_DIR = path.join(ROOT, 'images', 'social', 'yt-community');
const BCC_DIR = path.join(ROOT, 'data', 'bcc', 'chapters');

const args = process.argv.slice(2);
const FORCE = args.includes('--force');
const INCLUDE_TODAY = args.includes('--include-today');
const daysIdx = args.indexOf('--days');
const DAYS_AHEAD = daysIdx !== -1 ? Math.max(1, Number(args[daysIdx + 1]) || 7) : 7;

function addDaysWarsaw(offset) {
  const todayStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw' }).format(new Date());
  const [y, m, d] = todayStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + offset, 12, 0, 0));
  return dt.toISOString().slice(0, 10);
}

function verifyAgainstBcc(entry) {
  const chFile = path.join(BCC_DIR, entry.bccBook, `${String(entry.chapter).padStart(3, '0')}.json`);
  if (!fs.existsSync(chFile)) {
    throw new Error(`Brak pliku źródłowego BCC: ${chFile}`);
  }
  const ch = JSON.parse(fs.readFileSync(chFile, 'utf8'));
  const expected = entry.verses.map((vNum) => {
    const v = ch.verses.find((x) => (x.verseNumber || x.number || x.n) === vNum) || ch.verses[vNum - 1];
    if (!v) throw new Error(`Brak wersetu ${vNum} w ${chFile}`);
    return String(v.text).trim();
  }).join(' ');
  const actual = String(entry.text || '').trim();
  if (actual !== expected) {
    throw new Error(
      `Niezgodność tekstu BCC dla ${entry.runDate} (${entry.referencePl})!\nOczekiwano: ${expected}\nWpisano:    ${actual}`
    );
  }
  return expected;
}

async function main() {
  if (!fs.existsSync(OVERRIDES_PATH)) {
    throw new Error(`Brak pliku ${OVERRIDES_PATH}`);
  }
  const overrides = JSON.parse(fs.readFileSync(OVERRIDES_PATH, 'utf8'));
  const entriesByDate = new Map((overrides.entries || []).map((e) => [e.runDate, e]));

  const startOffset = INCLUDE_TODAY ? 0 : 1;
  const targets = [];
  for (let i = startOffset; i <= DAYS_AHEAD; i++) {
    targets.push(addDaysWarsaw(i));
  }

  console.log(`📅 Sprawdzanie bufora Wiadomość z Nieba (${targets[0]} .. ${targets[targets.length - 1]})`);
  const generated = [];
  const skipped = [];
  const missingOverrides = [];

  for (const ymd of targets) {
    const outFile = path.join(OUT_DIR, `wiadomosc_z_nieba_${ymd}.jpg`);
    if (!FORCE && fs.existsSync(outFile) && fs.statSync(outFile).size > 20_000) {
      skipped.push(ymd);
      console.log(`⏭️  ${ymd}: grafika już istnieje (${outFile})`);
      continue;
    }

    const entry = entriesByDate.get(ymd);
    if (!entry) {
      missingOverrides.push(ymd);
      console.warn(`⚠️  ${ymd}: brak wpisu BCC w bcc-overrides.json — uzupełnij z data/bcc/chapters!`);
      continue;
    }

    // Bezwzględna weryfikacja dosłowności wobec Biblii Christian Culture
    const verifiedText = verifyAgainstBcc(entry);
    const dayObj = {
      runDate: ymd,
      verse: {
        referencePl: entry.referencePl,
        text: verifiedText,
        translation: 'BCC',
      },
    };

    const res = await generateWiadomoscZNiebaCard(ymd, {
      outPath: outFile,
      overrideDay: dayObj,
      allowRemoteFetch: false,
    });
    generated.push(res);
  }

  console.log(`\n📊 Podsumowanie bufora 7 dni:`);
  console.log(`   Wygenerowane: ${generated.length}`);
  console.log(`   Już gotowe:   ${skipped.length}`);
  console.log(`   Brak BCC:     ${missingOverrides.length}${missingOverrides.length ? ' (' + missingOverrides.join(', ') + ')' : ''}`);

  if (missingOverrides.length > 0 && process.env.WZN_ALLOW_MISSING !== '1') {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('❌ Błąd generatora 7 dni WZN:', err.message);
  process.exit(1);
});
