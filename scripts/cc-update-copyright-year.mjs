#!/usr/bin/env node
/**
 * Bezpieczna aktualizacja roku copyright w plikach HTML ekosystemu Christian Culture
 * (© 2026 -> © 2026–2027, &copy; 2026 -> &copy; 2026–2027).
 * Nigdy nie podwaja istniejących zakresów `2026–2027` i nigdy nie zmienia `datePublished`.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SKIP_DIRS = new Set(['.git', 'node_modules', '.pages-release', 'dist', 'build', '.wrangler']);

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, out);
    else if (ent.isFile() && ent.name.toLowerCase().endsWith('.html')) out.push(full);
  }
  return out;
}

const files = walk(ROOT);
let changedFiles = 0;
let replacements = 0;

for (const file of files) {
  const orig = fs.readFileSync(file, 'utf8');
  let count = 0;
  let next = orig.replace(/(©\s*)2026(?![–\-]\s*20\d{2}|\d)/g, (_, prefix) => {
    count++;
    return `${prefix}2026–2027`;
  });
  next = next.replace(/(&copy;\s*)2026(?![–\-]\s*20\d{2}|\d)/gi, (_, prefix) => {
    count++;
    return `${prefix}2026–2027`;
  });
  if (count > 0 && next !== orig) {
    fs.writeFileSync(file, next, 'utf8');
    changedFiles++;
    replacements += count;
  }
}

// Targeted 2027 title updates (keeping historical articles untouched)
const titleFixes = [
  ['aktualnosci.html', 'Oficjalne Sprawozdanie Misyjne — Sierpień 2026', 'Aktualności i Sprawozdania Misyjne 2026–2027'],
  ['kalendarz.html', 'Kreator Kalendarza Ściennego 2027 / 2026', 'Kreator Kalendarza Ściennego 2027'],
  ['admin/ccn-seo-control.html', 'SEO &amp; AI Search 2026', 'SEO &amp; AI Search 2027'],
];
let titleCount = 0;
for (const [rel, from, to] of titleFixes) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  const orig = fs.readFileSync(full, 'utf8');
  if (orig.includes(from)) {
    fs.writeFileSync(full, orig.replace(from, to), 'utf8');
    titleCount++;
    console.log(`Updated title in ${rel}: "${from}" -> "${to}"`);
  }
}

console.log(`Done: scanned ${files.length} HTML files, updated ${changedFiles} files (${replacements} copyright occurrences, ${titleCount} titles).`);
