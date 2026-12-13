import assert from 'node:assert/strict';
import test from 'node:test';
import { applyWranglerJsonImportCompat } from './cc-wrangler-json-compat.mjs';

// Dokładne linie importów JSON występujące w repozytorium (stan: main
// 887055a5c03d79c0b27ba595d912c48caf1021f6). Pliki bundlowane przez
// wranglera z kopii .pages-release: services/ai-dla-jezusa/*.js oraz
// data/cc-search-rag-service.js. scripts/cc-channel-numbering.mjs nie
// trafia do wydania (scripts/ i *.mjs są blokowane przez
// cc-release-files.mjs), ale transformacja ma być dla niego nieszkodliwa.
const REPO_JSON_IMPORTS = [
  "import registry from '../data/cc-channels.json' with { type: 'json' };",
  "import booksMetadata from '../../data/bible/bible_books_metadata.json' with { type: 'json' };",
  "import glossPlDict from '../../data/bible/glosy-pl.json' with { type: 'json' };",
  "import ragRegistryData from './bible-rag-registry.json' with { type: 'json' };",
  "import searchIndexData from '../../data/cc-search-index.json' with { type: 'json' };",
  "import bibleRagData from '../../data/bible-rag-registry.json' with { type: 'json' };",
  "import bibliaAudioCatalog from '../../biblia-audio/data/catalog.json' with { type: 'json' };",
  "import uwielbieniePlaylist from '../../data/biblijne-uwielbienie-playlist.json' with { type: 'json' };",
  "import ccChannelsData from '../../data/cc-channels.json' with { type: 'json' };",
];

test('zamienia with na assert we wszystkich importach JSON z repozytorium', () => {
  for (const line of REPO_JSON_IMPORTS) {
    const transformed = applyWranglerJsonImportCompat(line);
    assert.equal(transformed, line.replace(' with {', ' assert {'), line);
    assert.ok(!transformed.includes(' with {'), line);
  }
});

test('obsługuje cudzysłowy i inny odstęp', () => {
  assert.equal(
    applyWranglerJsonImportCompat('import x from "./x.json" with {type: "json"};'),
    'import x from "./x.json" assert {type: "json"};',
  );
});

test('nie rusza kodu bez atrybutu importu JSON', () => {
  const source = [
    "import fs from 'node:fs';",
    "const napis = 'with { type: json } w tekście, nie w imporcie';",
    'function withJson() { return { with: true }; }',
    "import dane from './dane.json';",
  ].join('\n');
  assert.equal(applyWranglerJsonImportCompat(source), source);
});

test('jest idempotentna', () => {
  const once = applyWranglerJsonImportCompat(REPO_JSON_IMPORTS[0]);
  assert.equal(applyWranglerJsonImportCompat(once), once);
});
