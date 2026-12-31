#!/usr/bin/env node
/**
 * CC ONE — Etap 02: Single Source of Truth Sync Check for Search Catalogs
 * Ensures `szukaj/catalog.json` and `data/cc-search-index.json` remain identical
 * (eliminating catalog divergence without breaking legacy consumers).
 * Usage:
 *   node scripts/sync-search-index.mjs --check   (read-only CI check)
 *   node scripts/sync-search-index.mjs --sync    (syncs szukaj/catalog.json -> data/cc-search-index.json)
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const canonicalPath = path.join(ROOT, 'szukaj', 'catalog.json');
const mirrorPath = path.join(ROOT, 'data', 'cc-search-index.json');
const mode = process.argv.includes('--sync') ? 'sync' : 'check';

const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

let canonBuf = fs.readFileSync(canonicalPath);
const mirrorBuf = fs.existsSync(mirrorPath) ? fs.readFileSync(mirrorPath) : Buffer.alloc(0);

const canonObj = JSON.parse(canonBuf.toString('utf8'));
const canonCount = Array.isArray(canonObj.items) ? canonObj.items.length : null;
const canonCountValid = canonCount !== null && canonObj.totalItems === canonCount;

let mirrorCount = null;
let mirrorCountValid = false;
if (mirrorBuf.length > 0) {
  try {
    const mirrorObj = JSON.parse(mirrorBuf.toString('utf8'));
    mirrorCount = Array.isArray(mirrorObj.items) ? mirrorObj.items.length : null;
    mirrorCountValid = mirrorCount !== null && mirrorObj.totalItems === mirrorCount;
  } catch {
    mirrorCountValid = false;
  }
}

if (mode === 'sync') {
  if (canonCount === null) {
    console.error(JSON.stringify({ ok: false, mode, error: 'szukaj/catalog.json is missing an items array' }));
    process.exit(1);
  }
  const updatedFiles = [];
  if (!canonCountValid) {
    canonObj.totalItems = canonCount;
    const raw = canonBuf.toString('utf8');
    const updated = /"totalItems"\s*:\s*\d+/.test(raw)
      ? raw.replace(/"totalItems"\s*:\s*\d+/, `"totalItems": ${canonCount}`)
      : JSON.stringify(canonObj, null, 2) + '\n';
    canonBuf = Buffer.from(updated, 'utf8');
    fs.writeFileSync(canonicalPath, canonBuf);
    updatedFiles.push('szukaj/catalog.json');
  }
  const canonHash = sha(canonBuf);
  const mirrorHash = sha(mirrorBuf);
  if (canonHash !== mirrorHash || !mirrorCountValid) {
    fs.writeFileSync(mirrorPath, canonBuf);
    updatedFiles.push('data/cc-search-index.json');
  }
  console.log(JSON.stringify({ ok: true, mode, synced: true, totalItems: canonCount, updated: updatedFiles, sha256: canonHash, bytes: canonBuf.length }));
  process.exit(0);
}

const canonHash = sha(canonBuf);
const mirrorHash = sha(mirrorBuf);
const synced = canonHash === mirrorHash;

if (synced && canonCountValid && mirrorCountValid) {
  console.log(JSON.stringify({ ok: true, mode, synced: true, totalItems: canonCount, sha256: canonHash, bytes: canonBuf.length }));
  process.exit(0);
}

console.error(JSON.stringify({
  ok: false,
  mode,
  synced,
  canonicalSha256: canonHash,
  mirrorSha256: mirrorHash,
  canonicalTotalItems: canonObj.totalItems,
  canonicalItemsLength: canonCount,
  canonicalCountValid: canonCountValid,
  mirrorCountValid,
  mirrorItemsLength: mirrorCount,
}));
process.exit(1);
