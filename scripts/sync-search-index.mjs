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

const canonBuf = fs.readFileSync(canonicalPath);
const mirrorBuf = fs.existsSync(mirrorPath) ? fs.readFileSync(mirrorPath) : Buffer.alloc(0);

const canonHash = sha(canonBuf);
const mirrorHash = sha(mirrorBuf);

if (canonHash === mirrorHash) {
  console.log(JSON.stringify({ ok: true, mode, synced: true, sha256: canonHash, bytes: canonBuf.length }));
  process.exit(0);
}

if (mode === 'sync') {
  fs.writeFileSync(mirrorPath, canonBuf);
  console.log(JSON.stringify({ ok: true, mode, synced: true, updated: 'data/cc-search-index.json', sha256: canonHash }));
  process.exit(0);
}

console.error(JSON.stringify({ ok: false, mode, synced: false, canonicalSha256: canonHash, mirrorSha256: mirrorHash }));
process.exit(1);
