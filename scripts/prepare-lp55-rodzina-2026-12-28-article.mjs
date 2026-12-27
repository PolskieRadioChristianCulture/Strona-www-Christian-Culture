import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { packageEkoccArticle } from './package-ekocc-article.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

async function main() {
  const jsonPath = path.join(ROOT, 'scripts/article-lp55-rodzina-2026-12-28.json');
  const articleData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

  console.log('\n🚀 Przygotowanie pakietu redakcyjnego EkoCC (Slot 55: 2026-12-28 — RODZINA, Priorytet B, start 2026-12-20)...');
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
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error('❌ Błąd przygotowania pakietu LP 55:', err);
    process.exit(1);
  });
}
