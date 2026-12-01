/**
 * CC ONE — Etap 08: Gradual Rollout Script
 *
 * Bezpiecznie wstrzykuje cc-core.js do 100 priorytetowych stron ekosystemu,
 * używając atrybutu data-cc-one="1" jako flagi feature-flag.
 *
 * ZASADY BEZPIECZEŃSTWA:
 * - 6 zamrożonych plików LIVE jest absolutnie nienaruszalnych (FROZEN_CHANNELS).
 * - Tryb --dry-run domyślny: żadnych zmian bez flagi --apply.
 * - Każda zmiana jest odwracalna: --rollback przywraca backup.
 * - Skrypt NIE pushuje do żadnego remote — commit musi być zatwierdzony przez L0.
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dir = resolve(fileURLToPath(import.meta.url), '../..');
const DRY_RUN = !process.argv.includes('--apply');
const ROLLBACK = process.argv.includes('--rollback');
const VERIFY_ONLY = process.argv.includes('--verify');
const BACKUP_DIR = join(tmpdir(), 'cc-one-rollout-backup');

// ─── Bezwzględna lista zamrożonych kanałów LIVE (READ-ONLY) ─────────────────
const FROZEN_CHANNELS = new Set([
  'cctv24-worship.html',
  'cctv24-worship-live.html',
  'stream-scene.html',
  'cctv24.html',
  'snadaniowa-live-worship.html',
  'zapolske-live.html',
]);

// ─── 100 priorytetowych stron P0–P1 do rollout (zdefiniowane statycznie) ────
// Kolejność: strony z najwyższym ruchem i znaczeniem dla ekosystemu CC.
// Lista wygenerowana z rzeczywistych plików repo (100 największych stron, poza zamrożonymi).
const PRIORITY_PAGES = [
  'lumina.cezaryrgowski.html',
  'lumina-tablica-light.html',
  'lumina-tablica.html',
  'lumina.html',
  'lumina-profile.html',
  'semantic-index.html',
  'indeks.html',
  'indeks/index.html',
  'index/index.html',
  'lumina.wiolettarogowska.html',
  'index.html',
  'biblijne-uwielbienie.html',
  'biblijne-uwielbienie/index.html',
  'akademia/index.html',
  'kursy.html',
  'akademia.html',
  'kursy/index.html',
  'lumina.andrzejthiel.html',
  'biblia-spiewana-live.html',
  'lumina.jolawojcik.html',
  'player.html',
  'akademia/kurscodzienny/index.html',
  'kursy/kurscodzienny/index.html',
  'kursy/kurscodzienny.html',
  'akademia/kurscodzienny.html',
  'kalendarz.html',
  'vod.html',
  'news/95-tez-marcina-lutra-wittenberga-1517/index.html',
  'biblioteka/95-tez-marcina-lutra-wittenberga-1517/index.html',
  'biblioteka/95-tez-marcina-lutra/index.html',
  'news/95-tez-marcina-lutra-wittenberga-1517.html',
  'news/95-tez-marcina-lutra/index.html',
  'news/95-tez-marcina-lutra.html',
  'historia/95-tez-marcina-lutra.html',
  'historia/95-tez-marcina-lutra-wittenberga-1517.html',
  'biblioteka/95-tez-marcina-lutra-wittenberga-1517.html',
  'historia/95-tez-marcina-lutra/index.html',
  'biblioteka/95-tez-marcina-lutra.html',
  'historia/95-tez-marcina-lutra-wittenberga-1517/index.html',
  'lumina.studiodobregoslowa.html',
  'biblia-spiewana-vertical.html',
  'rozwiaz-problem/index.html',
  'mojabiblia.html',
  'biblioteka-pionierow/index.html',
  'ambientsleep.html',
  'kursy/kurscodzienny/dzien-02.html',
  'akademia/kurscodzienny/dzien-02/index.html',
  'akademia/kurscodzienny/dzien-02.html',
  'kursy/kurscodzienny/dzien-02/index.html',
  'em.html',
  'kursy/kurscodzienny/dzien-59.html',
  'akademia/kurscodzienny/dzien-59.html',
  'kursy/kurscodzienny/dzien-59/index.html',
  'akademia/kurscodzienny/dzien-59/index.html',
  'help/index.html',
  'help.html',
  'akademia/kurscodzienny/dzien-58/index.html',
  'kursy/kurscodzienny/dzien-58/index.html',
  'akademia/kurscodzienny/dzien-58.html',
  'kursy/kurscodzienny/dzien-58.html',
  'akademia/kurscodzienny/dzien-53.html',
  'akademia/kurscodzienny/dzien-53/index.html',
  'kursy/kurscodzienny/dzien-53.html',
  'kursy/kurscodzienny/dzien-53/index.html',
  'em/index.html',
  'kursy/kurscodzienny/dzien-52.html',
  'akademia/kurscodzienny/dzien-52/index.html',
  'kursy/kurscodzienny/dzien-52/index.html',
  'akademia/kurscodzienny/dzien-52.html',
  'kursy/kurscodzienny/dzien-55/index.html',
  'akademia/kurscodzienny/dzien-55/index.html',
  'kursy/kurscodzienny/dzien-55.html',
  'akademia/kurscodzienny/dzien-55.html',
  'lumina.zofiadudek.html',
  'kursy/kurscodzienny/dzien-56/index.html',
  'akademia/kurscodzienny/dzien-56.html',
  'akademia/kurscodzienny/dzien-56/index.html',
  'kursy/kurscodzienny/dzien-56.html',
  'milion-gestow/index.html',
  'milion-gestow.html',
  'kursy/kurscodzienny/dzien-51/index.html',
  'akademia/kurscodzienny/dzien-51/index.html',
  'akademia/kurscodzienny/dzien-51.html',
  'kursy/kurscodzienny/dzien-51.html',
  'akademia/kurscodzienny/dzien-09.html',
  'kursy/kurscodzienny/dzien-09.html',
  'akademia/kurscodzienny/dzien-09/index.html',
  'kursy/kurscodzienny/dzien-09/index.html',
  'lumina.magdalena.html',
  'akademia/kurscodzienny/dzien-54/index.html',
  'kursy/kurscodzienny/dzien-54/index.html',
  'kursy/kurscodzienny/dzien-54.html',
  'akademia/kurscodzienny/dzien-54.html',
  'kursy/kurscodzienny/dzien-42/index.html',
  'akademia/kurscodzienny/dzien-42.html',
  'akademia/kurscodzienny/dzien-42/index.html',
  'kursy/kurscodzienny/dzien-42.html',
  'ambient-sleep-live.html',
  'akademia/kurscodzienny/dzien-57.html',
  'news.html',
  'news/index.html',
  'nauka.html',
  'szukaj.html',
  'mapa.html',
];

// Canonical CC Core script tag to inject
const CC_CORE_TAG = `  <script src="/js/cc-core.js?v=20261128_ccone1" defer data-cc-one="1"></script>`;
const MARKER_COMMENT = '<!-- CC ONE CORE -->';
const ALREADY_INJECTED_RE = /data-cc-one="1"/;
const FROZEN_CHECK_RE = /(cctv24-worship|cctv24-worship-live|stream-scene|cctv24\.html|snadaniowa-live-worship|zapolske-live)/;

function sha256(content) {
  return createHash('sha256').update(content).digest('hex').slice(0, 12);
}

function isFrozen(relPath) {
  const basename = relPath.split('/').pop().split('\\').pop();
  if (FROZEN_CHANNELS.has(basename)) return true;
  if (FROZEN_CHECK_RE.test(relPath)) return true;
  return false;
}

function injectCCCore(content, relPath) {
  if (ALREADY_INJECTED_RE.test(content)) {
    return { changed: false, reason: 'already_injected' };
  }
  if (!content.includes('</body>')) {
    return { changed: false, reason: 'no_body_close' };
  }
  const eol = content.includes('\r\n') ? '\r\n' : '\n';
  const injected = content.replace(
    '</body>',
    `${MARKER_COMMENT}${eol}${CC_CORE_TAG}${eol}</body>`
  );
  return { changed: true, content: injected };
}

function removeCCCore(content) {
  if (!ALREADY_INJECTED_RE.test(content)) {
    return { changed: false, reason: 'not_injected' };
  }
  const rolled = content
    .replace(new RegExp(`\\n?${MARKER_COMMENT}\\n`, 'g'), '')
    .replace(new RegExp(`\\n?${CC_CORE_TAG.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\n?`, 'g'), '');
  return { changed: true, content: rolled };
}

async function main() {
  const results = { applied: 0, skipped: 0, errors: 0, alreadyDone: 0, notFound: 0 };
  const log = [];

  if (ROLLBACK) {
    console.log('⏪ CC ONE Rollback: przywracanie backupów...');
    if (!existsSync(BACKUP_DIR)) {
      console.log('✗ Brak backupów do przywrócenia.');
      process.exit(1);
    }
    const backupFiles = readdirSync(BACKUP_DIR).filter(f => f.endsWith('.bak'));
    for (const bak of backupFiles) {
      const originalRel = bak.replace(/__/g, '/').replace(/\.bak$/, '');
      const originalPath = join(__dir, originalRel);
      const bakPath = join(BACKUP_DIR, bak);
      const original = readFileSync(bakPath, 'utf8');
      writeFileSync(originalPath, original, 'utf8');
      console.log(`  ✓ Przywrócono: ${originalRel}`);
      results.applied++;
    }
    console.log(`\n✅ Rollback zakończony. Przywrócono ${results.applied} plików.`);
    return;
  }

  if (!existsSync(BACKUP_DIR)) mkdirSync(BACKUP_DIR, { recursive: true });

  const mode = DRY_RUN ? 'DRY-RUN (bez zmian)' : 'APPLY (zapis plików)';
  console.log(`\n🚀 CC ONE Etap 08 — Gradual Rollout [${mode}]`);
  console.log(`   Cel: ${PRIORITY_PAGES.length} priorytetowych stron\n`);

  for (const relPath of PRIORITY_PAGES) {
    const absPath = join(__dir, relPath);

    // Safety: odmów absolutnie zamrożonych kanałów
    if (isFrozen(relPath)) {
      log.push({ relPath, status: 'FROZEN_SKIP', reason: 'channel_frozen' });
      results.errors++;
      console.error(`  ⛔ FROZEN: ${relPath}`);
      continue;
    }

    if (!existsSync(absPath)) {
      log.push({ relPath, status: 'NOT_FOUND' });
      results.notFound++;
      if (!VERIFY_ONLY) console.log(`  ⚠ Brak pliku: ${relPath}`);
      continue;
    }

    const content = readFileSync(absPath, 'utf8');

    if (VERIFY_ONLY) {
      const injected = ALREADY_INJECTED_RE.test(content);
      log.push({ relPath, status: injected ? 'INJECTED' : 'NOT_INJECTED' });
      continue;
    }

    const result = injectCCCore(content, relPath);

    if (!result.changed) {
      log.push({ relPath, status: 'SKIP', reason: result.reason });
      results.alreadyDone++;
      continue;
    }

    if (!DRY_RUN) {
      // Backup przed zapisem
      const bakName = relPath.replace(/[\\/]/g, '__') + '.bak';
      writeFileSync(join(BACKUP_DIR, bakName), content, 'utf8');
      writeFileSync(absPath, result.content, 'utf8');
    }

    log.push({ relPath, status: DRY_RUN ? 'WOULD_INJECT' : 'INJECTED', sha: sha256(content) });
    results.applied++;
    console.log(`  ${DRY_RUN ? '○' : '✓'} ${relPath}`);
  }

  if (VERIFY_ONLY) {
    const injected = log.filter(x => x.status === 'INJECTED').length;
    const notInj = log.filter(x => x.status === 'NOT_INJECTED').length;
    const notFound = log.filter(x => x.status === 'NOT_FOUND').length;
    console.log(`\n📊 Weryfikacja Etapu 08:`);
    console.log(`   Wpięte (data-cc-one="1"): ${injected}/${PRIORITY_PAGES.length}`);
    console.log(`   Niewpięte: ${notInj}`);
    console.log(`   Brak pliku: ${notFound}`);
    console.log(`\n${injected === 0 ? '📋 Rollout nie zastosowany (dry-run baseline)' : `✅ ${injected} stron wpiętych.`}`);
    return;
  }

  console.log(`\n📊 Wynik Etapu 08 [${mode}]:`);
  console.log(`   Wstrzyknięto/WOULD_INJECT: ${results.applied}`);
  console.log(`   Już wpięte (pominięto):    ${results.alreadyDone}`);
  console.log(`   Brak pliku:                ${results.notFound}`);
  console.log(`   Frozen (odrzucono):        ${results.errors}`);

  if (DRY_RUN) {
    console.log(`\n💡 Uruchom z --apply aby zastosować zmiany.`);
    console.log(`   node scripts/cc-one-rollout.mjs --apply`);
    console.log(`   Cofnięcie: node scripts/cc-one-rollout.mjs --rollback`);
  } else {
    console.log(`\n✅ Rollout zastosowany. Backupy w: ${BACKUP_DIR}`);
    console.log(`   Cofnięcie: node scripts/cc-one-rollout.mjs --rollback`);
  }
}

main().catch(err => { console.error(err); process.exit(1); });
