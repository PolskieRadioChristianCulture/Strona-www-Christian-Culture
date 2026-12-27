import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { packageEkoccArticle } from './package-ekocc-article.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

async function packageSlot(jsonRelPath, label) {
  const jsonPath = path.join(ROOT, jsonRelPath);
  const articleData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

  console.log(`\n🚀 Przygotowanie pakietu redakcyjnego EkoCC (${label})...`);
  console.log('Tytuł:', articleData.title);
  console.log('Meta title length:', articleData.seo.title.length, '| Meta description length:', articleData.seo.description.length);
  console.log('Slug:', articleData.slug);

  if (!fs.existsSync(articleData.imagePath)) {
    throw new Error(`Brak pliku grafiki 16:9 pod ścieżką: ${articleData.imagePath}`);
  }

  const desktopOut = 'C:\\Users\\czark\\Desktop';
  const driveOut = 'H:\\Mój dysk\\OA - orkiestracja Agentowa\\produkowane przez Agentów';

  const result = await packageEkoccArticle(articleData, desktopOut);

  if (fs.existsSync(driveOut)) {
    fs.copyFileSync(result.zipPath, path.join(driveOut, path.basename(result.zipPath)));
    fs.copyFileSync(result.docxPath, path.join(driveOut, path.basename(result.docxPath)));
    console.log(`☁️ Skopiowano pakiet ZIP i DOCX na Google Drive: ${driveOut}`);
  } else {
    throw new Error(`Katalog Google Drive niedostępny: ${driveOut}`);
  }

  console.log('📦 ZIP:', result.zipPath);
  console.log('📄 DOCX:', result.docxPath);
  console.log('📝 TXT:', result.txtPath);
  console.log('🔍 SEO:', result.seoPath);
  return result;
}

async function main() {
  const arg = process.argv[2] || 'all';
  if (arg === 'lp54' || arg === 'all') {
    await packageSlot('scripts/article-lp54-em-2026-12-27.json', 'Slot 54: 2026-12-27 — eM, Priorytet B, start 2026-12-19');
  }
  if (arg === 'lp60' || arg === 'all') {
    await packageSlot('scripts/article-lp60-em-2027-01-02.json', 'Slot 60: 2027-01-02 — eM, Priorytet A, start 2026-12-19');
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error('❌ Błąd przygotowania pakietu:', err);
    process.exit(1);
  });
}
