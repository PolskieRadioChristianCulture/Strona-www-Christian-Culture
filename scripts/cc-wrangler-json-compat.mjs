// Zgodność importów JSON z wranglerem 3.x (esbuild 0.17) używanym przez
// Cloudflare Pages do bundlowania _worker.js.
//
// Źródła w repozytorium używają nowoczesnych atrybutów importu:
//   import dane from './dane.json' with { type: 'json' };
// Tego zapisu nie parsuje esbuild 0.17 z wranglera 3.114.17, dlatego
// budowanie na Cloudflare wymagało obejścia `sed` zamieniającego `with`
// na `assert`. Odwrotna zamiana w źródłach nie jest bezpieczna: Node 22/24
// (CI i lokalne testy `node --test`) odrzuca składnię `assert`
// (SyntaxError: Unexpected identifier 'assert').
//
// Dlatego transformacja odbywa się wyłącznie na kopii wydania
// (.pages-release) w scripts/build-pages-release.mjs: źródła zostają
// nowoczesne i działają w Node, a kopia trafiająca do wranglera używa
// zapisu `assert`, który esbuild 0.17 bundluje poprawnie (JSON jest
// wbudowywany w paczkę workera, składnia nie dociera do runtime'u).
//
// Gdy Cloudflare Pages przejdzie na wranglera 4.x (esbuild >= 0.24,
// obsługuje atrybuty importu), ten moduł i jego wywołanie można usunąć.

const JSON_IMPORT_ATTRIBUTE = /(\.json['"]\s+)with(\s*\{\s*type\s*:\s*(['"])json\3\s*\})/g;

/**
 * Zamienia atrybuty importu JSON `with { type: 'json' }` na
 * `assert { type: 'json' }` w treści pliku JavaScript przeznaczonego
 * do bundlowania przez wranglera 3.x. Pozostała treść bez zmian.
 *
 * @param {string} source treść pliku .js
 * @returns {string} treść po transformacji (ta sama, gdy brak dopasowań)
 */
export function applyWranglerJsonImportCompat(source) {
  if (typeof source !== 'string') return source;
  return source.replace(JSON_IMPORT_ATTRIBUTE, '$1assert$2');
}
