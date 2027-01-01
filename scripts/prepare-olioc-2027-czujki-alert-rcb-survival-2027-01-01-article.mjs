import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { packageEkoccArticle } from './package-ekocc-article.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

async function main() {
  const jsonPath = path.join(ROOT, 'scripts/article-olioc-2027-czujki-alert-rcb-survival-2027-01-01.json');
  const articleData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

  console.log('🚀 Przygotowanie pakietu redakcyjnego EkoCC (CCN Survival & Bezpieczeństwo Domu — Alert RCB / OLiOC 2027–2031 / Czujki KG PSP, 2027-01-01)...');
  console.log('Tytuł:', articleData.title);
  console.log('SEO Title length:', articleData.seo.title.length, '| Meta Description length:', articleData.seo.description.length);
  console.log('Slug:', articleData.slug);

  if (articleData.seo.title.length < 45 || articleData.seo.title.length > 65) {
    throw new Error(`SEO Title poza zakresem 45–65 znaków: ${articleData.seo.title.length}`);
  }
  if (articleData.seo.description.length < 130 || articleData.seo.description.length > 160) {
    throw new Error(`Meta Description poza zakresem 130–160 znaków: ${articleData.seo.description.length}`);
  }
  if (!fs.existsSync(articleData.imagePath)) {
    throw new Error(`Brak pliku grafiki 16:9 pod ścieżką: ${articleData.imagePath}`);
  }

  const desktopOut = 'C:\\Users\\czark\\Desktop';
  const driveOut = 'H:\\Mój dysk\\OA - orkiestracja Agentowa\\produkowane przez Agentów';

  const result = await packageEkoccArticle(articleData, desktopOut);

  if (fs.existsSync(driveOut)) {
    fs.copyFileSync(result.zipPath, path.join(driveOut, path.basename(result.zipPath)));
    fs.copyFileSync(result.docxPath, path.join(driveOut, path.basename(result.docxPath)));
    fs.copyFileSync(result.txtPath, path.join(driveOut, path.basename(result.txtPath)));
    fs.copyFileSync(result.seoPath, path.join(driveOut, path.basename(result.seoPath)));
    const imgExt = path.extname(articleData.imagePath) || '.jpg';
    const driveImgName = `${result.baseName}${imgExt}`;
    fs.copyFileSync(articleData.imagePath, path.join(driveOut, driveImgName));
    console.log(`☁️ Skopiowano kompletny pakiet (ZIP, DOCX, TXT, SEO.txt, 16:9 ${imgExt}) na Google Drive: ${driveOut}`);
  } else {
    throw new Error(`Katalog Google Drive niedostępny: ${driveOut}`);
  }

  console.log('\n============================================================');
  console.log('🎉 PAKIET ARTYKUŁU EkoCC PRZYGOTOWANY POMYŚLNIE!');
  console.log('Status: Do autoryzacji autora i akceptacji wydawcy — Prezes Christian Culture — Cezary Rogowski (Bramka T4)');
  console.log('============================================================');
  console.log('📦 Plik ZIP (Pulpit + Drive):', result.zipPath);
  console.log('📄 Plik DOCX (Pulpit + Drive):', result.docxPath);
  console.log('📝 Plik TXT (Drive):', path.join(driveOut, path.basename(result.txtPath)));
  console.log('🔍 Plik SEO (Drive):', path.join(driveOut, path.basename(result.seoPath)));
  console.log('============================================================\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error('❌ Błąd przygotowania pakietu:', err);
    process.exit(1);
  });
}
