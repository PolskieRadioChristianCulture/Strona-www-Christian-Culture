import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateBooksCatalog, validateChapterSnapshot } from './schema.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DATA_DIR = path.join(ROOT, 'data', 'bcc');

export function loadBccData() {
  const booksPath = path.join(DATA_DIR, 'books.json');
  const sourcesPath = path.join(DATA_DIR, 'sources.json');
  const changelogPath = path.join(DATA_DIR, 'changelog.json');
  const booksCatalog = JSON.parse(fs.readFileSync(booksPath, 'utf8'));
  const sources = JSON.parse(fs.readFileSync(sourcesPath, 'utf8'));
  const changelog = JSON.parse(fs.readFileSync(changelogPath, 'utf8'));

  const chaptersDir = path.join(DATA_DIR, 'chapters');
  const chapters = [];
  if (fs.existsSync(chaptersDir)) {
    for (const bookDir of fs.readdirSync(chaptersDir, { withFileTypes: true })) {
      if (!bookDir.isDirectory()) continue;
      const fullBookDir = path.join(chaptersDir, bookDir.name);
      for (const file of fs.readdirSync(fullBookDir).sort()) {
        if (!file.endsWith('.json')) continue;
        chapters.push(JSON.parse(fs.readFileSync(path.join(fullBookDir, file), 'utf8')));
      }
    }
  }

  return { booksCatalog, sources, changelog, chapters };
}

export function runBccValidation() {
  const { booksCatalog, sources, changelog, chapters } = loadBccData();
  const errors = [
    ...validateBooksCatalog(booksCatalog)
  ];

  if (!Array.isArray(sources.candidateBases) || sources.candidateBases.length === 0) {
    errors.push('sources.json missing candidateBases');
  }
  if (!Array.isArray(changelog.entries) || changelog.entries.length === 0) {
    errors.push('changelog.json missing entries');
  }
  for (const ch of chapters) {
    errors.push(...validateChapterSnapshot(ch, booksCatalog));
  }

  return {
    ok: errors.length === 0,
    errors,
    stats: {
      booksCount: booksCatalog.books.length,
      chaptersFiles: chapters.length,
      draftChapters: chapters.filter((c) => c.status === 'draft').length,
      publishedChapters: chapters.filter((c) => c.status === 'published').length
    }
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = runBccValidation();
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) {
    process.exit(1);
  }
}
