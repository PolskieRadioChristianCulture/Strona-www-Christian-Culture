import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { buildEpubZipBuffer } from './export-bcc.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const STUDY_DIR = path.join(ROOT, 'data', 'bcc-study');
const TEXT_PACK_DIR = path.join(STUDY_DIR, 'text-pack');
const EXPORTS_DIR = path.join(ROOT, 'biblia-christian-culture', 'exports');
const MANIFEST_FILE = path.join(EXPORTS_DIR, 'manifest.json');
const COVER_JPG = path.join(ROOT, 'biblia-christian-culture', 'assets', 'images', 'bcc-okladka.jpg');

const OUT_FILENAME = 'bcc-cala-biblia-66-ksiag-pl-audio-ready-v0.78.0.epub';
const OUT_PATH = path.join(EXPORTS_DIR, OUT_FILENAME);

function escXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function main() {
  const t0 = Date.now();
  const meta = JSON.parse(fs.readFileSync(path.join(STUDY_DIR, 'meta.json'), 'utf8'));
  const coverBuf = fs.existsSync(COVER_JPG) ? fs.readFileSync(COVER_JPG) : null;

  const entries = [
    { name: 'mimetype', data: Buffer.from('application/epub+zip', 'ascii'), store: true },
    {
      name: 'META-INF/container.xml',
      data: `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`,
    },
    {
      name: 'OEBPS/style.css',
      data: `body { font-family: Georgia, serif; line-height: 1.65; margin: 1.2em; color: #1b1a17; }
h1 { font-size: 1.7em; text-align: center; margin: 1.2em 0 0.6em; page-break-before: always; }
h2 { font-size: 1.2em; margin: 1.4em 0 0.5em; color: #6e521c; }
p { margin: 0 0 0.7em; text-align: left; }
.meta { font-size: 0.92em; color: #4a453c; text-align: center; }
.cover-page { text-align: center; page-break-after: always; }
.cover-page img { max-width: 100%; height: auto; }`,
    },
  ];

  const manifestItems = [
    `<item id="css" href="style.css" media-type="text/css"/>`,
    `<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>`,
  ];
  const spineItems = [];
  const navLinks = [];

  if (coverBuf) {
    entries.push({ name: 'OEBPS/cover.jpg', data: coverBuf });
    manifestItems.push(`<item id="cover-img" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>`);
    entries.push({
      name: 'OEBPS/cover.xhtml',
      data: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="pl" lang="pl">
<head><meta charset="utf-8"/><title>Biblia Christian Culture — wydanie audio</title><link rel="stylesheet" href="style.css"/></head>
<body class="cover-page"><img src="cover.jpg" alt="Biblia Christian Culture"/></body>
</html>`,
    });
    manifestItems.push(`<item id="cover" href="cover.xhtml" media-type="application/xhtml+xml"/>`);
    spineItems.push(`<itemref idref="cover"/>`);
  }

  // Title / Colophon page
  entries.push({
    name: 'OEBPS/title.xhtml',
    data: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="pl" lang="pl">
<head><meta charset="utf-8"/><title>Biblia Christian Culture</title><link rel="stylesheet" href="style.css"/></head>
<body>
<h1>Biblia Christian Culture</h1>
<p class="meta">Wydanie 66 ksiąg Starego i Nowego Testamentu — profil audio do czytania na głos (bez numerów wersetów w tekście mówionym).</p>
<p class="meta">Biblia Christian Culture jest pracą zbiorową zespołu Christian Culture. Redaktorem prowadzącym jest Cezary Rogowski.</p>
<p class="meta">Wersja: 0.78.0 · Licencja i nota wydawnicza: polskieradio.cc/biblia-christian-culture/NOTICE</p>
</body>
</html>`,
  });
  manifestItems.push(`<item id="title" href="title.xhtml" media-type="application/xhtml+xml"/>`);
  spineItems.push(`<itemref idref="title"/>`);

  let totalVerses = 0;
  let totalChapters = 0;

  for (const b of meta.books) {
    const pack = JSON.parse(fs.readFileSync(path.join(TEXT_PACK_DIR, `${b.id}.json`), 'utf8'));
    const chNums = Object.keys(pack.ch).map(Number).sort((a, b2) => a - b2);
    const sections = [];

    for (const chNum of chNums) {
      totalChapters += 1;
      const vObj = pack.ch[String(chNum)] || {};
      const vNums = Object.keys(vObj).map(Number).sort((a, b2) => a - b2);
      const sentences = [];
      for (const vn of vNums) {
        const txt = String(vObj[String(vn)] || '').trim();
        if (!txt) continue;
        totalVerses += 1;
        // Clean pure spoken prose (no verse numbers inline!)
        sentences.push(txt);
      }
      // Join into natural spoken paragraphs (max ~6 verses per paragraph for smooth TTS pacing)
      const paras = [];
      for (let i = 0; i < sentences.length; i += 6) {
        paras.push(`<p>${escXml(sentences.slice(i, i + 6).join(' '))}</p>`);
      }
      sections.push(`<h2>Rozdział ${chNum}.</h2>\n${paras.join('\n')}`);
    }

    const fileId = `book-${String(b.order).padStart(2, '0')}`;
    const href = `${fileId}.xhtml`;
    entries.push({
      name: `OEBPS/${href}`,
      data: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="pl" lang="pl">
<head><meta charset="utf-8"/><title>${escXml(b.name)}</title><link rel="stylesheet" href="style.css"/></head>
<body>
<h1>${escXml(b.name)}</h1>
${sections.join('\n')}
</body>
</html>`,
    });
    manifestItems.push(`<item id="${fileId}" href="${href}" media-type="application/xhtml+xml"/>`);
    spineItems.push(`<itemref idref="${fileId}"/>`);
    navLinks.push(`<li><a href="${href}">${escXml(b.name)}</a></li>`);
  }

  entries.push({
    name: 'OEBPS/nav.xhtml',
    data: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="pl" lang="pl">
<head><meta charset="utf-8"/><title>Spis ksiąg</title><link rel="stylesheet" href="style.css"/></head>
<body>
<nav epub:type="toc" id="toc">
  <h1>Spis ksiąg</h1>
  <ol>
    ${navLinks.join('\n    ')}
  </ol>
</nav>
</body>
</html>`,
  });

  const nowIso = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  entries.push({
    name: 'OEBPS/content.opf',
    data: `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="pl">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="uid">urn:christian-culture:bcc-pl-audio-ready:v0.78.0</dc:identifier>
    <dc:title>Biblia Christian Culture (Audio-Ready, 66 ksiąg)</dc:title>
    <dc:creator>Zespół Christian Culture (red. Cezary Rogowski)</dc:creator>
    <dc:language>pl</dc:language>
    <dc:publisher>Christian Culture</dc:publisher>
    <dc:description>Kompletne wydanie 66 ksiąg Biblii Christian Culture (1 189 rozdziałów) przygotowane specjalnie do odsłuchu głosowego w czytnikach i aplikacjach audio (bez numerów wersetów w tekście mówionym).</dc:description>
    <meta property="dcterms:modified">${nowIso}</meta>
  </metadata>
  <manifest>
    ${manifestItems.join('\n    ')}
  </manifest>
  <spine>
    ${spineItems.join('\n    ')}
  </spine>
</package>`,
  });

  const epubBuf = buildEpubZipBuffer(entries);
  fs.mkdirSync(EXPORTS_DIR, { recursive: true });
  fs.writeFileSync(OUT_PATH, epubBuf);
  const sha = sha256Buffer(epubBuf);

  // Register in manifest.json (idempotent replace)
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
  const entryRecord = {
    filename: OUT_FILENAME,
    url: `/biblia-christian-culture/exports/${OUT_FILENAME}`,
    format: 'EPUB 3',
    profile: 'audio-ready',
    scope: 'cala-biblia-66-ksiag',
    scopeLabel: 'Cała Biblia (66 ksiąg) — wydanie Audio-Ready (ElevenReader PL)',
    revision: '0.78.0',
    bytes: epubBuf.length,
    sha256: sha,
    books: meta.books.length,
    chapters: totalChapters,
    verses: totalVerses,
  };
  manifest.files = (manifest.files || []).filter((f) => f.filename !== OUT_FILENAME);
  manifest.files.unshift(entryRecord);
  manifest.filesCount = manifest.files.length;
  manifest.generatedAt = new Date().toISOString();
  fs.writeFileSync(MANIFEST_FILE, JSON.stringify(manifest, null, 2), 'utf8');

  console.log(`[BCC Audio-Ready EPUB 3] DONE in ${((Date.now() - t0) / 1000).toFixed(2)}s!`);
  console.log(`  File: ${OUT_FILENAME} (${(epubBuf.length / 1024 / 1024).toFixed(2)} MB)`);
  console.log(`  Content: ${meta.books.length} books / ${totalChapters} chapters / ${totalVerses} verses (ZERO inline verse numbers!)`);
  console.log(`  SHA-256: ${sha}`);
}

main();
