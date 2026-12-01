#!/usr/bin/env node
/**
 * CC ONE — Etap 09: Canonical Script Version Drift Cleanup & CI Check
 *
 * Eliminuje dryf ?v= dla kluczowych współdzielonych skryptów EkoCC na stronach HTML,
 * z zachowaniem:
 * - Twardego wykluczenia 6 zamrożonych kanałów LIVE (READ-ONLY)
 * - Twardego wykluczenia katalogów budowanych/backupowych/kolejki publikacji
 * - Trybu --dry-run (domyślny), --apply (zapis), --check (CI fail-closed)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APPLY = process.argv.includes('--apply');
const CHECK = process.argv.includes('--check');

export const FROZEN_LIVE_FILES = new Set([
  'cctv24-worship.html',
  'cctv24-worship-live.html',
  'stream-scene.html',
  'cctv24.html',
  'snadaniowa-live-worship.html',
  'zapolske-live.html'
]);

const EXCLUDE_DIRS = new Set([
  '.git',
  'node_modules',
  '.pages-release',
  '.wrangler',
  '.cache',
  'dist',
  'build',
  '.venv',
  '__pycache__',
  'kolejka-publikacji'
]);

const EXCLUDE_EXACT_PATHS = new Set([
  'rozwiaz-problem/index.html' // generowany z scripts/rozwiaz-problem/template.html
]);

// Kanoniczne wersje dla 9 kluczowych skryptów + 7 nowych modułów CC ONE
export const CANONICAL_VERSIONS = Object.freeze({
  // 7 modułów CC ONE (zero dryfu od dnia 1)
  'js/cc-core.js': 'v=20261128_ccone1',
  'js/cc-identity-core.js': 'v=20261128_ccone1',
  'js/cc-search-core.js': 'v=20261128_ccone2',
  'js/cc-messenger-launcher.js': 'v=20261128_ccone3',
  'js/cc-ai-everywhere.js': 'v=20261128_ccone4',
  'js/cc-prefs-core.js': 'v=20261128_ccone6',
  'js/cc-notifications-core.js': 'v=20261128_ccone6',
  // 9 ujednoliconych skryptów współdzielonych (Etap 09)
  'js/cc-mobile-edge.js': 'v=20261119_gold3',
  'components/cc-omni-search.js': 'v=20261128_1',
  'components/cc-wspieramto-modal.js': 'v=20261127_wt4',
  'js/cc-favorites.js': 'v=20261120_fav4',
  'js/cc-analytics.js': 'v=20261026_1',
  'js/cc-course-theme.js': 'v=20261008_desktop_icons_v3',
  'js/lumina-theme-manager.js': 'v=20261007_guardian2',
  'js/lumina-comments-engine.js': 'v=20261007_guardian2',
  'js/lumina-support-project.js': 'v=20260921_support_project_v3'
});

function walkHtml(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (EXCLUDE_DIRS.has(entry.name) || entry.name.startsWith('.')) continue;
      walkHtml(path.join(dir, entry.name), results);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(ROOT, full).replace(/\\/g, '/');
      if (FROZEN_LIVE_FILES.has(entry.name) || FROZEN_LIVE_FILES.has(rel)) continue;
      if (EXCLUDE_EXACT_PATHS.has(rel)) continue;
      if (rel.toLowerCase().includes('backup')) continue;
      results.push({ full, rel });
    }
  }
  return results;
}

export function scanAndSyncVersions({ apply = false } = {}) {
  const files = walkHtml(ROOT);
  const drifts = [];
  let filesModified = 0;
  let replacementsTotal = 0;

  // Build regexes once per script
  const rules = Object.entries(CANONICAL_VERSIONS).map(([scriptPath, canonicalQuery]) => {
    const escaped = scriptPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Match src="/js/foo.js..." or src="js/foo.js..." or src="../js/foo.js..."
    const re = new RegExp(`(src=["'])((?:\\/|\\.\\.\\/|\\.\\/)*${escaped})(?:\\?([^"']*))?(["'])`, 'g');
    return { scriptPath, canonicalQuery, re };
  });

  for (const { full, rel } of files) {
    const orig = fs.readFileSync(full, 'utf8');
    let next = orig;
    let fileChanged = false;

    for (const { scriptPath, canonicalQuery, re } of rules) {
      re.lastIndex = 0;
      next = next.replace(re, (match, p1, p2, query, p4) => {
        if (query === canonicalQuery) return match;
        drifts.push({ file: rel, script: scriptPath, found: query || '(none)', expected: canonicalQuery });
        fileChanged = true;
        replacementsTotal++;
        return `${p1}${p2}?${canonicalQuery}${p4}`;
      });
    }

    if (fileChanged) {
      filesModified++;
      if (apply) {
        fs.writeFileSync(full, next, 'utf8');
      }
    }
  }

  return { scannedFiles: files.length, filesModified, replacementsTotal, drifts };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const res = scanAndSyncVersions({ apply: APPLY });
  const byScript = {};
  for (const d of res.drifts) {
    byScript[d.script] = (byScript[d.script] || 0) + 1;
  }
  console.log(JSON.stringify({
    mode: CHECK ? 'check' : APPLY ? 'apply' : 'dry-run',
    scannedFiles: res.scannedFiles,
    filesWithDrift: res.filesModified,
    replacementsTotal: res.replacementsTotal,
    byScript
  }, null, 2));

  if (CHECK && res.drifts.length > 0) {
    console.error(`\n❌ Wykryto ${res.drifts.length} naruszeń dryfu ?v= dla kanonicznych skryptów CC ONE!`);
    process.exit(1);
  }
}
