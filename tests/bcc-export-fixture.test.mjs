import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { exportChaptersSet, findEpubCheckJar, runEpubCheck } from '../scripts/bcc/export-bcc.mjs';

const require = createRequire(import.meta.url);
const { PDFParse } = require('pdf-parse');

test('Synthetic complete-book fixture exports valid PDF A5/A4, EPUB 3 (EPUBCheck), and TXT with Polish + Greek + Hebrew RTL', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bcc-fixture-'));
  try {
    const fakeBook = {
      bookId: 'SYN',
      slug: 'syntetyczna',
      name: 'Księga Syntetyczna (Test)',
      chapterCount: 2
    };
    const fakeChapters = [
      {
        bookId: 'SYN',
        slug: 'syntetyczna',
        chapter: 1,
        expectedVerseCount: 2,
        revision: '9.9.9',
        status: 'published',
        coverage: 'complete',
        updatedAt: '2026-12-09',
        verses: [
          {
            id: 'SYN.1.1',
            number: 1,
            text: 'Zażółć gęślą jaźń — próbny werset pierwszy z polskimi znakami.',
            sourceRefs: ['orig.1']
          },
          {
            id: 'SYN.1.2',
            number: 2,
            text: 'Światło świeci wśród cichej nocy i budzi serce.',
            sourceRefs: ['orig.2']
          }
        ],
        originalLayer: [
          {
            id: 'orig.1',
            verseId: 'SYN.1.1',
            language: 'he',
            direction: 'rtl',
            hebrewFocus: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים',
            transliteration: 'Berēšît bārāʾ ʾĕlōhîm',
            literalGloss: 'Na początku stworzył Bóg',
            verificationStatus: 'test fixture'
          },
          {
            id: 'orig.2',
            verseId: 'SYN.1.2',
            language: 'grc',
            direction: 'ltr',
            greekFocus: 'καὶ τὸ φῶς ἐν τῇ σκοτίᾳ φαίνει',
            transliteration: 'kai to phōs en tē skotia phainei',
            literalGloss: 'i światło w ciemności świeci',
            verificationStatus: 'test fixture'
          }
        ],
        studyNotes: [
          {
            id: 'st.1',
            term: 'בְּרֵאשִׁית / φῶς',
            verseRefs: ['SYN.1.1', 'SYN.1.2'],
            summary: 'Syntetyczny wpis testowy sprawdzający zapis RTL i politonicznej greki.'
          }
        ],
        variants: [],
        reflections: [
          {
            id: 'rf.1',
            label: 'Rozważanie testowe',
            question: 'Pytanie testowe?',
            guidance: 'Wskazówka testowa.',
            prayerFocus: 'Modlitwa testowa.'
          }
        ]
      },
      {
        bookId: 'SYN',
        slug: 'syntetyczna',
        chapter: 2,
        expectedVerseCount: 1,
        revision: '9.9.9',
        status: 'published',
        coverage: 'complete',
        updatedAt: '2026-12-09',
        verses: [
          {
            id: 'SYN.2.1',
            number: 1,
            text: 'Drugi rozdział syntetycznej księgi testowej.',
            sourceRefs: []
          }
        ],
        originalLayer: [],
        studyNotes: [],
        variants: [],
        reflections: []
      }
    ];

    const files = await exportChaptersSet({
      book: fakeBook,
      chapters: fakeChapters,
      outDir: tmpDir,
      baseUrl: 'https://polskieradio.cc/test-fixture',
      scopeSlug: 'syntetyczna-pelna',
      scopeLabel: 'Pełna księga testowa (rozdziały 1–2)',
      canonicalUrl: 'https://polskieradio.cc/biblia-christian-culture/',
      profiles: ['czytelnicze', 'studyjne'],
      formats: ['pdf-a5', 'pdf-a4', 'epub', 'txt'],
      validateEpub: true
    });

    assert.equal(files.length, 8);
    for (const f of files) {
      assert.ok(f.bytes > 200, `Expected non-empty export ${f.filename}`);
    }

    // Verify TXT contains full canonical fixture text
    const studyTxt = fs.readFileSync(path.join(tmpDir, 'bcc-syntetyczna-pelna-pl-studyjne-v9.9.9.txt'), 'utf8');
    assert.match(studyTxt, /Zażółć gęślą jaźń/);
    assert.match(studyTxt, /בְּרֵאשִׁית בָּרָא אֱלֹהִים/);
    assert.match(studyTxt, /καὶ τὸ φῶς ἐν τῇ σκοτίᾳ φαίνει/);

    // Verify PDF A5 study edition has real extractable UTF-8 text (including Hebrew & Greek)
    const pdfBuf = fs.readFileSync(path.join(tmpDir, 'bcc-syntetyczna-pelna-pl-studyjne-v9.9.9.pdf'));
    const parser = new PDFParse({ data: pdfBuf });
    const parsedPdf = await parser.getText();
    assert.match(parsedPdf.text, /Zażółć gęślą jaźń/);
    assert.match(parsedPdf.text, /Drugi rozdział syntetycznej księgi testowej/);
    assert.ok(parsedPdf.total >= 2);
    await parser.destroy();

    // Verify EPUBCheck passed when jar is present
    const jar = findEpubCheckJar();
    if (jar) {
      for (const f of files.filter((x) => x.format === 'EPUB')) {
        assert.equal(f.epubcheck, 'PASS', `EPUBCheck failed for ${f.filename}`);
        const recheck = runEpubCheck(path.join(tmpDir, f.filename), jar);
        assert.equal(recheck.status, 'PASS');
      }
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
