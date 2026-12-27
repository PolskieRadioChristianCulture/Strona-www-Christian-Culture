import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBccData, runBccValidation } from './validate-bcc.mjs';
import { isEligibleForPublicIndex } from './schema.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
import os from 'node:os';
import { buildSeries, loadStudies } from './sps/build.mjs';
const preview = process.argv.includes('--preview-sps');
const output = preview ? fs.mkdtempSync(path.join(process.env.SPS_PREVIEW_DIR || os.tmpdir(), 'bcc-preview-')) : ROOT;
const OUT_ROOT = path.join(output, 'biblia-christian-culture');
let studies = [];
const ORIGIN = 'https://polskieradio.cc';
const CANON_BASE = `${ORIGIN}/biblia-christian-culture`;

const PUBLIC_SLUG_BY_BOOK_ID = {
  GEN: '1-mojzeszowa',
  EXO: '2-mojzeszowa',
  LEV: '3-mojzeszowa',
  NUM: '4-mojzeszowa',
  DEU: '5-mojzeszowa',
  ACT: 'dzieje-apostolskie',
  GAL: 'galatow',
  REV: 'objawienie',
};

function getPublicSlug(book) {
  return (book && PUBLIC_SLUG_BY_BOOK_ID[book.bookId]) || (book && book.slug) || '';
}

function getChapterStatusLabel(ch) {
  if (ch && ch.status === 'published' && ch.reviewStatus === 'verified') {
    return 'Wydanie po niezależnej recenzji';
  }
  return 'Wersja robocza, bez niezależnej recenzji';
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function writeOut(relPath, content) {
  const full = path.join(OUT_ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

function loadExportManifest() {
  const mp = path.join(ROOT, 'biblia-christian-culture', 'exports', 'manifest.json');
  if (!fs.existsSync(mp)) return { files: [] };
  try {
    return JSON.parse(fs.readFileSync(mp, 'utf8'));
  } catch {
    return { files: [] };
  }
}

const GA4_SNIPPET = `  <script async src="https://www.googletagmanager.com/gtag/js?id=G-Y4EFTVBPE3"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config','G-Y4EFTVBPE3',(function(){try{var s=location.search,k='cc_team';if(/[?&]cc_team=1/.test(s))localStorage.setItem(k,'1');if(/[?&]cc_team=0/.test(s))localStorage.removeItem(k);if(localStorage.getItem(k)==='1'||/[?&]in_mcr=1/.test(s)||window.obsstudio)return{traffic_type:'internal'}}catch(e){}return{}})());
  </script><script src="/js/cc-analytics.js?v=20261026_1" defer></script>`;

const BOOK_SVG = `<picture class="bcc-bookart-wrap"><source srcset="/biblia-christian-culture/assets/images/bcc-makieta-3d.webp?v=20261210_6" type="image/webp" /><img class="bcc-bookart" src="/biblia-christian-culture/assets/images/bcc-makieta-3d.png?v=20261210_6" alt="Biblia Christian Culture — oficjalna makieta 3D w skórzanej oprawie" width="1200" height="1200" style="width:100%;height:auto" decoding="async" fetchpriority="high" /></picture>`;

function renderHead({ title, description, canonicalPath, robots, jsonLd }) {
  const canonicalUrl = `${CANON_BASE}${canonicalPath}`;
  const ogCoverUrl = `${CANON_BASE}/assets/images/bcc-okladka.jpg?v=20261210_2`;
  return `<!DOCTYPE html>
<html lang="pl" data-theme="paper">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#141513" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="robots" content="${esc(robots)}" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="manifest" href="/biblia-christian-culture/manifest.webmanifest" />
  <link rel="icon" type="image/png" href="/biblia-christian-culture/assets/images/bcc-logo.png?v=20261210_4" />
  <link rel="apple-touch-icon" href="/biblia-christian-culture/assets/images/bcc-logo.png?v=20261210_4" />

  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:image" content="${esc(ogCoverUrl)}" />
  <meta property="og:image:width" content="768" />
  <meta property="og:image:height" content="1024" />
  <meta property="og:locale" content="pl_PL" />
  <meta property="og:site_name" content="Biblia Christian Culture" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(ogCoverUrl)}" />

  <script>
    window._ccFundacjaRibbonInit=true;(function(){try{var t=localStorage.getItem('bcc_theme_v1');if(t==='paper'||t==='night'||t==='sepia')document.documentElement.setAttribute('data-theme',t);}catch(e){}})();
  </script>
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
${GA4_SNIPPET}
  <script src="/js/cc-core.js?v=20261128_ccone1" defer data-cc-one="1"></script>
  <script src="/js/cc-identity-core.js?v=20261128_ccone1" defer></script>
  <link rel="stylesheet" href="/biblia-christian-culture/css/bcc.css?v=20261227_wrap" />
  <script defer src="/biblia-christian-culture/js/bcc-reader.js?v=20261227_sps"></script>
</head>`;
}

function makeBreadcrumbJsonLd(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: it.name,
      item: it.url
    }))
  };
}

function makeBccFaqJsonLd() {
  return {
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Czym jest Biblia Christian Culture (BCC)?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Biblia Christian Culture to praca zbiorowa zespołu Christian Culture: przekład Pisma Świętego na współczesny język polski z języków oryginalnych (hebrajskiego, aramejskiego i greki koine), prowadzony według Konstytucji Translatorskiej BCC v1.0. Redaktorem prowadzącym jest Cezary Rogowski.'
        }
      },
      {
        '@type': 'Question',
        name: 'Z jakich źródeł oryginalnych powstaje przekład BCC?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Stary Testament tłumaczony jest bezpośrednio z tekstu hebrajskiego WLC / OSHB (openscriptures/morphhb, CC BY 4.0), a Nowy Testament z greckiego wydania SBLGNT z aparatem morfologicznym STEPBible (CC BY 4.0), bez przerabiania innych polskich lub angielskich przekładów.'
        }
      },
      {
        '@type': 'Question',
        name: 'Jakie warstwy zawiera każdy rozdział w Biblii Christian Culture?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Każdy rozdział ma cztery wyraźnie oddzielone warstwy: Przekład (czysty tekst Pisma Świętego), Oryginał (hebrajski RTL lub greka LTR, transliteracja i glosa dosłowna), Głębia (analiza słownictwa i warianty tekstualne) oraz Osobiście (oddzielna refleksja i modlitwa).'
        }
      },
      {
        '@type': 'Question',
        name: 'Czy Biblia Christian Culture i pliki PDF/EPUB/TXT są bezpłatne?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Tak. Czytnik online, czyste wersje HTML do czytników ekranu oraz wszystkie paczki do pobrania (PDF A5, PDF A4, EPUB 3, TXT w profilach czytelniczym i studyjnym) są całkowicie darmowe dla każdego.'
        }
      }
    ]
  };
}

function renderQuietTopbar({ bookLabel, isReader, revision }) {
  return `  <a class="skip-link" href="#main-content">Przejdź do treści</a>
  <div class="bcc-topbar">
    <div class="bcc-topbar-inner">
      <div class="bcc-topbar-left">
        <a class="bcc-top-btn bcc-topbar-brand" href="/biblia-christian-culture/">
          <img class="bcc-topbar-logo" src="/biblia-christian-culture/assets/images/bcc-logo.webp?v=20261210_4" alt="" width="26" height="26" />
          <span>BCC</span>
        </a>
        <button type="button" class="bcc-top-btn" id="bccBookDrawerBtn" aria-expanded="false" aria-controls="bccBookDrawer">${esc(bookLabel || 'Ewangelia Jana / 1')} ▾</button>
      </div>
      <div class="bcc-topbar-right">
        ${isReader ? `<div class="bcc-aa-wrap">
          <button type="button" class="bcc-top-btn" id="bccAaBtn" aria-expanded="false" aria-controls="bccAaPopover" aria-label="Ustawienia tekstu i motywu">Aa</button>
          <div class="bcc-aa-popover" id="bccAaPopover" hidden>
            <div class="bcc-aa-row">
              <span class="bcc-aa-label">Rozmiar tekstu</span>
              <div class="bcc-aa-btns">
                <button type="button" id="bccFontDown" aria-label="Zmniejsz rozmiar tekstu">A−</button>
                <button type="button" id="bccFontUp" aria-label="Zwiększ rozmiar tekstu">A+</button>
              </div>
            </div>
            <div class="bcc-aa-row">
              <span class="bcc-aa-label">Interlinia</span>
              <div class="bcc-aa-btns">
                <button type="button" data-set-lh="1.68" aria-pressed="false">Zwarta</button>
                <button type="button" data-set-lh="1.82" aria-pressed="true">Książkowa</button>
                <button type="button" data-set-lh="2.0" aria-pressed="false">Szeroka</button>
              </div>
            </div>
            <div class="bcc-aa-row">
              <span class="bcc-aa-label">Papier</span>
              <div class="bcc-aa-btns">
                <button type="button" data-set-theme="paper" aria-pressed="true">Jasny</button>
                <button type="button" data-set-theme="sepia" aria-pressed="false">Sepia</button>
                <button type="button" data-set-theme="night" aria-pressed="false">Ciemny</button>
              </div>
            </div>
          </div>
        </div>
        <button type="button" class="bcc-top-btn" id="bccFocusToggle" aria-pressed="false">Skupienie</button>
        <button type="button" class="bcc-top-btn" id="bccFullscreenToggle" aria-pressed="false">Pełny ekran</button>
        <button type="button" class="bcc-top-btn" id="bccAudioToggle" aria-expanded="false" aria-controls="bccAudioBar">Słuchaj</button>` : ''}
        <button type="button" class="bcc-top-btn" id="bccMenuDrawerBtn" aria-expanded="false" aria-controls="bccMenuDrawer" data-rev="${esc(revision || '0.4.0')}">Menu</button>
      </div>
    </div>
  </div>`;
}

function getBookFullName(book, firstChapter) {
  return (firstChapter && firstChapter.bookName) || book.name;
}

function renderPlannedCatalogDisclosure(booksCatalog, publishedBookIds = new Set(['JHN'])) {
  const planned = booksCatalog.books.filter((b) => !publishedBookIds.has(b.bookId));
  const ot = planned.filter((b) => String(b.testament || '').toLowerCase() === 'ot');
  const nt = planned.filter((b) => String(b.testament || '').toLowerCase() === 'nt');
  return `<details class="bcc-toc-disclosure">
        <summary>Katalog pozostałych ${planned.length} ksiąg kanonu (w przygotowaniu)</summary>
        <p class="bcc-toc-group-label">Stary Testament (${ot.length})</p>
        <div class="bcc-toc-planned-list">
          ${ot.map((b) => `<span>${esc(b.name)}</span>`).join('\n          ')}
        </div>
        <p class="bcc-toc-group-label">Nowy Testament (${nt.length} w przygotowaniu)</p>
        <div class="bcc-toc-planned-list">
          ${nt.map((b) => `<span>${esc(b.name)}</span>`).join('\n          ')}
        </div>
      </details>`;
}

function renderBookDrawer({ booksCatalog, publishedBooks = [] }) {
  const publishedBookIds = new Set(publishedBooks.map((pb) => pb.book.bookId));
  const booksHtml = publishedBooks.map(({ book, chapters: bookChapters, firstChapter }) => {
    const pubSlug = getPublicSlug(book);
    const fullName = getBookFullName(book, firstChapter);
    const maxReady = bookChapters.length ? Math.max(...bookChapters.map((c) => c.chapter)) : 0;
    const rows = bookChapters.map((c) => `      <a class="bcc-toc-row" href="/biblia-christian-culture/${esc(pubSlug)}/${c.chapter}/">
        <strong>${esc(fullName)} — ${esc(c.chapterTitle || `Rozdział ${c.chapter}`)}</strong>
        <span class="bcc-toc-meta">1–${c.verses.length} →</span>
      </a>`).join('\n');
    const isPsalms = book.bookId === 'PSA';
    const unitPlural = isPsalms ? 'psalmów' : 'rozdziałów';
    const unitSingle = isPsalms ? 'Psalm' : 'Rozdział';
    const upcomingCh = [];
    for (let i = maxReady + 1; i <= book.chapterCount; i++) {
      upcomingCh.push(`<span>${unitSingle} ${i}</span>`);
    }
    return `      <p class="bcc-status-note" style="margin:14px 0 8px;"><strong><a href="/biblia-christian-culture/${esc(pubSlug)}/">${esc(fullName)}</a></strong> (${bookChapters.length}/${book.chapterCount} ${unitPlural})</p>
${rows}${upcomingCh.length ? `
      <details class="bcc-toc-disclosure">
        <summary>Pozostałe ${isPsalms ? 'psalmy' : 'rozdziały'} (${maxReady + 1}–${book.chapterCount}) w przygotowaniu</summary>
        <div class="bcc-toc-planned-list">
          ${upcomingCh.join('\n          ')}
        </div>
      </details>` : ''}`;
  }).join('\n');
  return `  <div class="bcc-drawer-backdrop" id="bccBookDrawer" hidden>
    <div class="bcc-drawer" role="dialog" aria-modal="true" aria-labelledby="bccBookDrawerTitle">
      <div class="bcc-modal-head">
        <h2 id="bccBookDrawerTitle">Spis ksiąg i rozdziałów</h2>
        <button type="button" class="bcc-btn" data-close-modal="bccBookDrawer">Zamknij</button>
      </div>
${booksHtml}
      ${renderPlannedCatalogDisclosure(booksCatalog, publishedBookIds)}
    </div>
  </div>`;
}

function getPsalmsBooksLabel(maxCh) {
  if (maxCh >= 150) return 'cały Psałterz';
  if (maxCh >= 106) return 'Księgi I–IV Psałterza';
  if (maxCh >= 89) return 'Księgi I–III Psałterza';
  if (maxCh >= 72) return 'Księgi I–II Psałterza';
  if (maxCh >= 41) return 'Księga I Psałterza';
  return 'wybór';
}

function renderMenuDrawer(psaCount = 72) {
  return `  <div class="bcc-drawer-backdrop" id="bccMenuDrawer" hidden>
    <div class="bcc-drawer" role="dialog" aria-modal="true" aria-labelledby="bccMenuDrawerTitle">
      <div class="bcc-modal-head">
        <h2 id="bccMenuDrawerTitle">Biblia Christian Culture</h2>
        <button type="button" class="bcc-btn" data-close-modal="bccMenuDrawer">Zamknij</button>
      </div>
      <nav aria-label="Nawigacja projektu" style="display:grid;gap:8px;margin-bottom:20px;">
        <a class="bcc-btn" style="justify-content:flex-start;" href="/biblia-christian-culture/">Strona główna BCC</a>
        <a class="bcc-btn" style="justify-content:flex-start;" href="/biblia-christian-culture/studium/">Centrum Studiowania (Konkordancja · Studium)</a>
        ${studies.length ? '<a class="bcc-btn" href="/SłowopoSłowie/">Słowo po Słowie</a>' : ''}
        <a class="bcc-btn" style="justify-content:flex-start;" href="/biblia-christian-culture/psalmy/">Księga Psalmów (1–${psaCount})</a>
        <a class="bcc-btn" style="justify-content:flex-start;" href="/biblia-christian-culture/jana/">Ewangelia według Jana (1–21)</a>
        <a class="bcc-btn" style="justify-content:flex-start;" href="/biblia-christian-culture/1-jana/">Pierwszy List Jana (1–5)</a>
        <a class="bcc-btn" style="justify-content:flex-start;" href="/biblia-christian-culture/jana/1/tekst/">Czysty HTML do czytników</a>
        <a class="bcc-btn" style="justify-content:flex-start;" href="/biblia-christian-culture/metodologia/">Metodologia i źródła</a>
        <a class="bcc-btn" style="justify-content:flex-start;" href="/biblia-christian-culture/postepy/">Postępy prac</a>
        <a class="bcc-btn" style="justify-content:flex-start;" href="/biblia-christian-culture/historia-zmian/">Historia zmian</a>
        <a class="bcc-btn" style="justify-content:flex-start;" href="/biblia-christian-culture/wspolpraca/">Współpraca i recenzja</a>
        <a class="bcc-btn" style="justify-content:flex-start;" href="/biblia-christian-culture/zglos-uwage/">Zgłoś uwagę</a>
      </nav>
      <div style="border-top:1px solid var(--line);padding-top:16px;margin-bottom:18px;">
        <p class="bcc-eyebrow" style="margin:0 0 8px;">Konto i tryb offline</p>
        <p id="bccIdentityStatus" class="bcc-status-note" style="margin-bottom:10px;">Czytasz bez logowania.</p>
        <button type="button" class="bcc-btn bcc-btn-primary" id="bccMenuLoginBtn" style="width:100%;margin-bottom:8px;">Zaloguj się w BCC</button>
        <button type="button" class="bcc-btn" id="bccMenuLogoutBtn" hidden style="width:100%;margin-bottom:8px;">Wyloguj się</button>
        <button type="button" class="bcc-btn" id="bccClearOfflineBtn" style="width:100%;">Wyczyść pamięć offline BCC</button>
        <p id="bccOfflineStatus" class="bcc-status-msg" role="status" aria-live="polite"></p>
      </div>
      <div style="border-top:1px solid var(--line);padding-top:16px;">
        <p class="bcc-eyebrow" style="margin:0 0 8px;">Ekosystem Christian Culture</p>
        <div style="display:grid;gap:6px;">
          <a class="bcc-btn" style="justify-content:flex-start;" href="/wyszukiwarka">Wyszukiwarka CC</a>
          <a class="bcc-btn" style="justify-content:flex-start;" href="/sba">Scrolluj Biblię (Studium)</a>
          <a class="bcc-btn" style="justify-content:flex-start;" href="/organizer">Bliżej Boga — Organizer</a>
          <a class="bcc-btn" style="justify-content:flex-start;" href="/ai/aplikacja">AI dla Jezusa</a>
          <a class="bcc-btn" style="justify-content:flex-start;" href="/mess">Lumi Messenger</a>
          <a class="bcc-btn" style="justify-content:flex-start;" href="/biblia-audio">Biblia Audio CC (UBG)</a>
          <a class="bcc-btn" style="justify-content:flex-start;" href="/wspieramto">wspieramTO</a>
        </div>
      </div>
    </div>
  </div>`;
}

function renderMissionAndModals({ bookId, bookName, fullBookName, chapterNum, slug, revision, manifestFiles, firstVerseText, postRead, shortRef, isLanding = false }) {
  const resolvedChapter = Math.max(1, Number(chapterNum || 1));
  const resolvedBookId = String(bookId || 'JHN').toUpperCase();
  const resolvedBookLabel = bookName || (resolvedBookId === '1JN' ? '1 List Jana' : 'Ewangelia Jana');
  const resolvedFullBookName = fullBookName || (resolvedBookId === '1JN' ? 'Pierwszy List Jana' : 'Ewangelia według Jana');
  const resolvedShortRef = shortRef || (resolvedBookId === 'JHN' ? `J ${resolvedChapter}` : `${resolvedBookId} ${resolvedChapter}`);
  const shareUtmContent = `${resolvedBookId.toLowerCase()}_${String(resolvedChapter).padStart(2, '0')}`;
  const wspieramUrl = `/wspieramto?campaign=bcc_launch&book=${encodeURIComponent(resolvedBookId)}&chapter=${encodeURIComponent(String(resolvedChapter))}&edition=bcc-pl`;
  const canonicalShareUrl = `${CANON_BASE}/${slug === 'projekt' ? '' : chapterNum ? `${slug}/${chapterNum}/` : `${slug}/`}`;
  const cleanTextShareUrl = `${CANON_BASE}/${slug === 'projekt' ? 'jana/1' : `${slug}/${resolvedChapter}`}/tekst/`;
  const shareQuote = `„${firstVerseText || ''}” — ${resolvedShortRef},1 (Biblia Christian Culture)`;
  const utmTail = `utm_medium=social&utm_campaign=bcc_launch&utm_content=${shareUtmContent}`;
  const shareSep = canonicalShareUrl.indexOf('?') >= 0 ? '&' : '?';
  const waInitialHref = `https://wa.me/?text=${encodeURIComponent(`${shareQuote} ${canonicalShareUrl}${shareSep}utm_source=whatsapp&${utmTail}`)}`;
  const fbInitialHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`${canonicalShareUrl}${shareSep}utm_source=facebook&${utmTail}`)}`;
  const xInitialHref = `https://x.com/intent/tweet?text=${encodeURIComponent(`${shareQuote} ${canonicalShareUrl}${shareSep}utm_source=x&${utmTail}`)}`;
  const scopedManifestFiles = isLanding
    ? manifestFiles
    : manifestFiles.filter((f) => !f.bookId || f.bookId === resolvedBookId);
  const activeManifestFiles = scopedManifestFiles.length ? scopedManifestFiles : manifestFiles;
  const fallbackExports = activeManifestFiles.length
    ? activeManifestFiles
    : [
        { bookId: resolvedBookId, label: `Rozdział 1 (czytelnicze) · PDF A5`, scopeLabel: 'Rozdział 1', profile: 'czytelnicze', format: 'PDF A5', url: `/biblia-christian-culture/exports/bcc-${slug}-01-pl-czytelnicze-v${revision}.pdf`, bytes: 0 },
        { bookId: resolvedBookId, label: `Rozdział 1 (czytelnicze) · PDF A4`, scopeLabel: 'Rozdział 1', profile: 'czytelnicze', format: 'PDF A4', url: `/biblia-christian-culture/exports/bcc-${slug}-01-pl-czytelnicze-a4-v${revision}.pdf`, bytes: 0 },
        { bookId: resolvedBookId, label: `Rozdział 1 (czytelnicze) · EPUB 3`, scopeLabel: 'Rozdział 1', profile: 'czytelnicze', format: 'EPUB', url: `/biblia-christian-culture/exports/bcc-${slug}-01-pl-czytelnicze-v${revision}.epub`, bytes: 0 },
        { bookId: resolvedBookId, label: `Rozdział 1 (czytelnicze) · TXT`, scopeLabel: 'Rozdział 1', profile: 'czytelnicze', format: 'TXT', url: `/biblia-christian-culture/exports/bcc-${slug}-01-pl-czytelnicze-v${revision}.txt`, bytes: 0 }
      ];
  const bookOnlyFiles = manifestFiles.filter((f) => !f.bookId || f.bookId === resolvedBookId);
  const latestRangeEpub =
    bookOnlyFiles.find((f) => f.format === 'EPUB' && f.profile === 'czytelnicze' && /zakres/i.test(f.scope || f.filename || '')) ||
    bookOnlyFiles.find((f) => f.format === 'EPUB' && f.profile === 'czytelnicze') ||
    manifestFiles.find((f) => f.format === 'EPUB' && f.profile === 'czytelnicze');
  const latestRangeEpubUrl = (latestRangeEpub && latestRangeEpub.url) || `/biblia-christian-culture/exports/bcc-${slug}-01-pl-czytelnicze-v${revision}.epub`;
  const exportsScopeAttr = isLanding ? 'ALL' : resolvedBookId;

  return `  <section id="misja" class="bcc-mission${postRead ? ' bcc-mission-postread' : ''}" aria-labelledby="misja-heading">
    <h2 id="misja-heading">Pomóż nieść Słowo dalej.</h2>
    <p class="bcc-status-note">Słowo dostępne dla każdego, niezależnie od wsparcia.</p>
    <div class="bcc-actions">
      <button type="button" class="bcc-btn" id="bccOpenPatronageBtn">Obejmuję patronat</button>
      <a class="bcc-btn" id="bccWspieramToLink" href="${wspieramUrl}">wspieramTO</a>
      <button type="button" class="bcc-btn" id="bccPrayerBtn">Modlę się</button>
      <button type="button" class="bcc-btn" id="bccShareOpenBtn" data-share-url="${esc(canonicalShareUrl)}" data-share-quote="${esc(shareQuote)}" data-share-book="${esc(resolvedBookId)}" data-share-chapter="${resolvedChapter}" data-share-short-ref="${esc(resolvedShortRef)}" data-share-utm-content="${esc(shareUtmContent)}">Podaję dalej</button>
      <button type="button" class="bcc-btn" id="bccOpenExportsModalBtn">PDF / EPUB / TXT</button>
      <button type="button" class="bcc-btn" id="bccMissionElevenBtn">ElevenReader</button>
    </div>
    <div class="bcc-qr-strip">
      <a href="/biblia-christian-culture/assets/images/bcc-qr.png?v=20261210_6" download="biblia-christian-culture-qr.png" aria-label="Pobierz oficjalny kod QR do Biblii Christian Culture">
        <picture>
          <source srcset="/biblia-christian-culture/assets/images/bcc-qr.webp?v=20261210_6" type="image/webp" />
          <img class="bcc-qr-img" src="/biblia-christian-culture/assets/images/bcc-qr.png?v=20261210_6" alt="Kod QR do strony Biblia Christian Culture" width="84" height="84" loading="lazy" />
        </picture>
      </a>
      <div style="font-size:13px;line-height:1.45;">
        <strong style="display:block;color:var(--ink);">Kod QR do naszej Biblii</strong>
        <span style="color:var(--muted);">Zeskanuj lub pobierz, aby otworzyć <code>polskieradio.cc/biblia-christian-culture</code></span>
      </div>
    </div>
  </section>

  <footer class="bcc-footer">
    <div class="bcc-footer-links">
      <a href="/biblia-christian-culture/">Start</a>
      <a href="/biblia-christian-culture/psalmy/">Księga Psalmów</a>
      <a href="/biblia-christian-culture/jana/1/">Ewangelia Jana 1</a>
      <a href="/biblia-christian-culture/1-jana/1/">1 List Jana 1</a>
      <a href="/biblia-christian-culture/metodologia/">Metodologia</a>
      <a href="/biblia-christian-culture/postepy/">Postępy</a>
      <a href="/biblia-christian-culture/historia-zmian/">Historia zmian</a>
      <a href="/biblia-christian-culture/wspolpraca/">Współpraca</a>
      <a href="/biblia-christian-culture/zglos-uwage/">Zgłoś uwagę</a>
      <a href="/biblia-christian-culture/NOTICE">Licencje (NOTICE)</a>
    </div>
    <div>BIBLIA CHRISTIAN CULTURE</div>
  </footer>

  <!-- Modale: Patronat, Modlitwa, Udostępnianie, Eksporty, ElevenReader -->
  <div class="bcc-modal-backdrop" id="bccPatronageModal" hidden>
    <div class="bcc-modal" role="dialog" aria-modal="true" aria-labelledby="bccPatronTitle">
      <div class="bcc-modal-head">
        <h3 id="bccPatronTitle">Obejmuję patronat</h3>
        <button type="button" class="bcc-btn" data-close-modal="bccPatronageModal">Zamknij</button>
      </div>
      <p class="bcc-status-note" style="margin-bottom:14px;">Patronat modlitewny i wsparcie materialne wyraźnie rozróżniamy. Patronat nie daje wpływu na brzmienie przekładu (stany: <em>deklaracja → oczekuje na potwierdzenie → zweryfikowany → zakończony</em>).</p>
      <div style="display:grid;gap:12px;">
        <label style="font-size:13px;">Zakres
          <select id="bccPatronScope" class="bcc-select" style="margin-top:4px;">
            <option value="chapter">${esc(resolvedBookLabel)} — ${resolvedBookId === 'PSA' ? `Psalm ${resolvedChapter}` : `Rozdział ${resolvedChapter}`}</option>
            <option value="book">${esc(resolvedFullBookName)}</option>
            <option value="project">Cały projekt Biblia Christian Culture</option>
          </select>
        </label>
        <label style="font-size:13px;">Forma zaangażowania
          <select id="bccPatronKind" class="bcc-select" style="margin-top:4px;">
            <option value="prayer">Patronat modlitewny (bezpłatny)</option>
            <option value="financial_once">Wsparcie jednorazowe (wspieramTO / Zrzutka)</option>
            <option value="financial_recurring">Wsparcie cykliczne (Patronite)</option>
          </select>
        </label>
        <label style="display:flex;gap:8px;align-items:center;font-size:13px;min-height:44px;">
          <input type="checkbox" id="bccPatronAnon" checked />
          <span>Pozostaję anonimowy</span>
        </label>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;">
        <button type="button" class="bcc-btn bcc-btn-primary" id="bccPatronSaveDeclBtn">Zapisz deklarację lokalnie</button>
        <a class="bcc-btn" href="${wspieramUrl}" id="bccPatronGoSupport">wspieramTO ↗</a>
        <a class="bcc-btn" href="https://patronite.pl/CRISTIANCULTURE" target="_blank" rel="noopener noreferrer" data-bcc-external="patronite">Patronite ↗</a>
        <a class="bcc-btn" href="https://zrzutka.pl/z/ChristianCulture" target="_blank" rel="noopener noreferrer" data-bcc-external="zrzutka">Zrzutka.pl ↗</a>
      </div>
      <p id="bccPatronResult" class="bcc-status-msg" role="status" aria-live="polite"></p>
    </div>
  </div>

  <div class="bcc-modal-backdrop" id="bccPrayerModal" hidden>
    <div class="bcc-modal" role="dialog" aria-modal="true" aria-labelledby="bccPrayerTitle">
      <div class="bcc-modal-head">
        <h3 id="bccPrayerTitle">Modlę się za przekład</h3>
        <button type="button" class="bcc-btn" data-close-modal="bccPrayerModal">Zamknij</button>
      </div>
      <p class="bcc-status-note" style="margin-bottom:12px;">Intencja: o wierność oryginałowi, światło Ducha Świętego, mądrość recenzentów i otwarte serca czytelników. Nie trzeba zakładać konta ani zostawiać danych.</p>
      <label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;margin-bottom:12px;">
        <input type="checkbox" id="bccPrayerConsent" />
        <span>Zgadzam się na zapisanie lokalnego przypomnienia w tej przeglądarce (żadne intencje ani dane osobowe nie są wysyłane na zewnątrz).</span>
      </label>
      <button type="button" class="bcc-btn bcc-btn-primary" id="bccPrayerConfirmBtn">Zapisz lokalną pamięć modlitwy</button>
      <p id="bccPrayerResult" class="bcc-status-msg" role="status" aria-live="polite"></p>
    </div>
  </div>

  <div class="bcc-modal-backdrop" id="bccShareModal" hidden>
    <div class="bcc-modal" role="dialog" aria-modal="true" aria-labelledby="bccShareTitle">
      <div class="bcc-modal-head">
        <h3 id="bccShareTitle">Podaj Słowo dalej</h3>
        <button type="button" class="bcc-btn" data-close-modal="bccShareModal">Zamknij</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
        <button type="button" class="bcc-btn bcc-btn-primary" id="bccNativeShareBtn">Udostępnij</button>
        <button type="button" class="bcc-btn" id="bccCopyShareLinkBtn">Kopiuj link i cytat</button>
        <button type="button" class="bcc-btn" id="bccGenQuoteCardBtn">Karta cytatu PNG</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
        <a class="bcc-btn" href="/mess" data-bcc-share-chan="lumi_messenger">Lumi Messenger</a>
        <a class="bcc-btn" id="bccShareWaLink" href="${esc(waInitialHref)}" target="_blank" rel="noopener noreferrer" data-bcc-share-chan="whatsapp">WhatsApp ↗</a>
        <a class="bcc-btn" id="bccShareFbLink" href="${esc(fbInitialHref)}" target="_blank" rel="noopener noreferrer" data-bcc-share-chan="facebook">Facebook ↗</a>
        <a class="bcc-btn" id="bccShareXLink" href="${esc(xInitialHref)}" target="_blank" rel="noopener noreferrer" data-bcc-share-chan="x">X ↗</a>
      </div>
      <div style="display:flex;align-items:center;gap:12px;padding-top:12px;border-top:1px solid var(--line);">
        <picture>
          <source srcset="/biblia-christian-culture/assets/images/bcc-qr.webp?v=20261210_6" type="image/webp" />
          <img class="bcc-qr-img" src="/biblia-christian-culture/assets/images/bcc-qr.png?v=20261210_6" alt="Kod QR do Biblii Christian Culture" width="84" height="84" loading="lazy" />
        </picture>
        <div style="font-size:13px;line-height:1.45;">
          <strong style="display:block;">Udostępnij kodem QR</strong>
          <a id="bccQrDownloadLink" href="/biblia-christian-culture/assets/images/bcc-qr.png?v=20261210_6" download="biblia-christian-culture-qr.png" style="color:var(--gold);">Pobierz kod QR (PNG) ↓</a>
        </div>
      </div>
      <p id="bccShareStatus" class="bcc-status-msg" role="status" aria-live="polite"></p>
    </div>
  </div>

  <div class="bcc-modal-backdrop" id="bccExportsModal" hidden>
    <div class="bcc-modal" role="dialog" aria-modal="true" aria-labelledby="bccExportsTitle">
      <div class="bcc-modal-head">
        <h3 id="bccExportsTitle">Wydania do pobrania<span style="display:block;font-family:var(--sans);font-size:13px;font-weight:500;color:var(--gold);margin-top:4px;letter-spacing:0.04em;">(PDF, EPUB 3, TXT)</span></h3>
        <button type="button" class="bcc-btn" data-close-modal="bccExportsModal">Zamknij</button>
      </div>
      <p class="bcc-status-note" style="margin-bottom:12px;">Wszystkie pliki generowane z jednego źródła. Wydania studyjne zawierają tekst oryginalny (hebrajski lub grecki), glosy i przypisy.</p>
      <div class="bcc-export-tabs" role="tablist" aria-label="Profil wydania">
        <button type="button" class="bcc-export-tab" role="tab" id="bccExportTabReader" data-export-tab="czytelnicze" aria-selected="true">Czytelnicze</button>
        <button type="button" class="bcc-export-tab" role="tab" id="bccExportTabStudy" data-export-tab="studyjne" aria-selected="false">Studyjne</button>
      </div>
      <div id="bccExportsModalList" data-book-scope="${esc(exportsScopeAttr)}" style="display:grid;gap:8px;">
        ${fallbackExports
          .filter((f) => !f.profile || f.profile === 'czytelnicze')
          .map((f) => {
            const title = (f.scopeLabel || f.label || '').replace(/\s*\((czytelnicze|studyjne)\).*$/i, '').trim();
            const kb = f.bytes ? Math.max(1, Math.round(f.bytes / 1024)) : 0;
            const sizeBadge = kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : (kb ? `${kb} KB` : '');
            const badge = `${f.format || 'PLIK'}${sizeBadge ? ' · ' + sizeBadge : ''}`;
            return `<a class="bcc-export-item" href="${esc(f.url)}" download data-bcc-export-format="${esc(f.format || '')}" data-bcc-export-profile="${esc(f.profile || 'czytelnicze')}"><span class="bcc-export-title"><strong>${esc(title)}</strong><span class="bcc-export-sub">Wydanie czytelnicze</span></span><span class="bcc-export-badge">${esc(badge)}</span></a>`;
          })
          .join('\n        ')}
      </div>
    </div>
  </div>

  <div class="bcc-modal-backdrop" id="bccElevenModal" data-clean-text-url="${esc(cleanTextShareUrl)}" data-epub-url="${esc(latestRangeEpubUrl)}" data-book-label="${esc(resolvedBookLabel)} ${resolvedChapter}" hidden>
    <div class="bcc-modal" role="dialog" aria-modal="true" aria-labelledby="bccElevenTitle">
      <div class="bcc-modal-head">
        <h3 id="bccElevenTitle">Słuchaj w ElevenReader</h3>
        <button type="button" class="bcc-btn" data-close-modal="bccElevenModal">Zamknij</button>
      </div>
      <p class="bcc-status-note" style="margin-bottom:12px;">Aplikacja ElevenReader (Android, iOS, WWW) przyjmuje import pliku EPUB z urządzenia lub wklejenie adresu URL czystego tekstu („Paste a link”).</p>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <button type="button" class="bcc-btn bcc-btn-primary" id="bccElevenShareEpubBtn">Udostępnij EPUB / link</button>
        <button type="button" class="bcc-btn" id="bccElevenCopyTextUrlBtn">Kopiuj adres czystego tekstu</button>
        <a class="bcc-btn" id="bccElevenDownloadEpubLink" href="${esc(latestRangeEpubUrl)}" download>Pobierz EPUB</a>
        <a class="bcc-btn" href="https://elevenreader.io/" target="_blank" rel="noopener noreferrer">Otwórz ElevenReader ↗</a>
      </div>
      <p id="bccElevenStatus" class="bcc-status-msg" role="status" aria-live="polite"></p>
    </div>
  </div>

  <div class="bcc-modal-backdrop" id="bccAuthModal" hidden>
    <div class="bcc-modal" role="dialog" aria-modal="true" aria-labelledby="bccAuthTitle">
      <div class="bcc-modal-head">
        <h3 id="bccAuthTitle">Konto Christian Culture — bez opuszczania Biblii</h3>
        <button type="button" class="bcc-btn" data-close-modal="bccAuthModal">Zamknij</button>
      </div>
      <p class="bcc-status-note" style="margin-bottom:14px;">Logowanie odbywa się bezpośrednio na tej stronie — zachowujesz swój rozdział i zaznaczony werset.</p>
      <div id="bccAuthGuestBox">
        <button type="button" class="bcc-btn bcc-btn-primary" id="bccAuthGoogleBtn" style="width:100%;">Zaloguj przez Google</button>
        <div class="bcc-auth-divider"><span>lub e-mail i hasło</span></div>
        <form id="bccAuthEmailForm" novalidate style="display:grid;gap:10px;">
          <div id="bccAuthNameWrap" hidden>
            <label style="font-size:13px;display:block;">Imię lub podpis publiczny
              <input type="text" id="bccAuthName" class="bcc-input" maxlength="80" autocomplete="name" placeholder="Np. Jan Kowalski" style="margin-top:4px;" />
            </label>
          </div>
          <label style="font-size:13px;display:block;">Adres e-mail
            <input type="email" id="bccAuthEmail" class="bcc-input" autocomplete="email" required placeholder="twoj@email.pl" style="margin-top:4px;" />
          </label>
          <label style="font-size:13px;display:block;">Hasło
            <input type="password" id="bccAuthPassword" class="bcc-input" autocomplete="current-password" minlength="6" required placeholder="Minimum 6 znaków" style="margin-top:4px;" />
          </label>
          <div id="bccAuthConsentWrap" hidden>
            <label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;min-height:44px;padding-top:6px;">
              <input type="checkbox" id="bccAuthConsent" />
              <span>Akceptuję <a href="/polityka-prywatnosci" target="_blank" rel="noopener noreferrer" style="color:var(--gold);text-decoration:underline;">politykę prywatności</a> konta Christian Culture / LUMINA.</span>
            </label>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px;">
            <button type="submit" class="bcc-btn bcc-btn-primary" id="bccAuthSubmitBtn">Zaloguj przez e-mail</button>
            <button type="button" class="bcc-btn" id="bccAuthModeToggle">Nie masz konta? Załóż konto tutaj</button>
          </div>
        </form>
      </div>
      <div id="bccAuthSignedInBox" hidden style="display:grid;gap:12px;">
        <p class="bcc-status-note">Zalogowano jako: <strong id="bccAuthUserLabel">Czytelnik</strong>.</p>
        <button type="button" class="bcc-btn" id="bccAuthLogoutBtn" style="justify-self:start;">Wyloguj się</button>
      </div>
      <p id="bccAuthStatus" class="bcc-status-msg" role="status" aria-live="polite"></p>
    </div>
  </div>`;
}

function groupVersesIntoParagraphs(verses) {
  const blocks = [];
  let curPara = [];

  function flushPara() {
    if (curPara.length) {
      blocks.push({ type: 'para', verses: curPara });
      curPara = [];
    }
  }

  for (const v of verses) {
    if (v.pericope) {
      flushPara();
      blocks.push({ type: 'pericope', title: v.pericope });
    } else if (v.paragraphStart) {
      flushPara();
    }
    curPara.push(v);
  }
  flushPara();
  return blocks;
}

function buildLandingPage({ booksCatalog, publishedBooks, jhn1, manifestFiles, robots }) {
  const firstVerseText = jhn1.verses[0].text;
  const heroSentence = firstVerseText.split('.')[0].trim() + '.';
  const heroHeadingHtml = esc(heroSentence).replace(/^(\S+\s+\S+\s+\S+)\s+/, '$1<br />');
  const publishedBookIds = new Set(publishedBooks.map((pb) => pb.book.bookId));
  const allPublishedChapters = publishedBooks.flatMap(({ book, chapters, firstChapter }) =>
    chapters.map((c) => ({ book, c, fullName: getBookFullName(book, firstChapter) }))
  );
  const tocRowsHtml = publishedBooks.map(({ book, chapters, firstChapter }) => {
    const pubSlug = getPublicSlug(book);
    const fullName = getBookFullName(book, firstChapter);
    const isPsalms = book.bookId === 'PSA';
    const unitMeta = isPsalms ? 'psalmów' : 'rozdz.';
    const introRow = `<a class="bcc-toc-row" href="/biblia-christian-culture/${esc(pubSlug)}/">
        <strong>${esc(fullName)} — Spis księgi</strong>
        <span class="bcc-toc-meta">${chapters.length}/${book.chapterCount} ${unitMeta} →</span>
      </a>`;
    if (isPsalms && chapters.length > 21) {
      const highlightNums = [1, 23, 51, chapters[chapters.length - 1].chapter].filter((n, idx, arr) => arr.indexOf(n) === idx && chapters.some((c) => c.chapter === n));
      const highlightRows = highlightNums
        .map((n) => chapters.find((c) => c.chapter === n))
        .map((c) => `<a class="bcc-toc-row" href="/biblia-christian-culture/${esc(pubSlug)}/${c.chapter}/">
        <strong>${esc(fullName)} — ${esc(c.chapterTitle || `Psalm ${c.chapter}`)}</strong>
        <span class="bcc-toc-meta">Wersety 1–${c.verses.length} →</span>
      </a>`).join('\n      ');
      const allLinks = chapters.map((c) => `<a class="bcc-toc-row" href="/biblia-christian-culture/${esc(pubSlug)}/${c.chapter}/">
        <strong>${esc(fullName)} — ${esc(c.chapterTitle || `Psalm ${c.chapter}`)}</strong>
        <span class="bcc-toc-meta">Wersety 1–${c.verses.length} →</span>
      </a>`).join('\n        ');
      return `${introRow}\n      ${highlightRows}\n      <details class="bcc-toc-book-disclosure" style="margin:8px 0 18px;">
        <summary style="cursor:pointer;color:var(--gold);font-size:14px;padding:10px 0;">Rozwiń wszystkie dostępne psalmy (1–${chapters.length} · ${getPsalmsBooksLabel(chapters.length)})</summary>
        <div style="margin-top:8px;">
        ${allLinks}
        </div>
      </details>`;
    }
    const chRows = chapters.map((c) => `<a class="bcc-toc-row" href="/biblia-christian-culture/${esc(pubSlug)}/${c.chapter}/">
        <strong>${esc(fullName)} — ${esc(c.chapterTitle || `Rozdział ${c.chapter}`)}</strong>
        <span class="bcc-toc-meta">Wersety 1–${c.verses.length} →</span>
      </a>`).join('\n      ');
    return `${introRow}\n      ${chRows}`;
  }).join('\n      ');

  const psaEntry = publishedBooks.find((x) => x.book.bookId === 'PSA');
  const psaMax = psaEntry ? psaEntry.chapters.length : 0;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        name: 'Biblia Christian Culture (BCC)',
        alternateName: 'List miłości. Słowo prawdy. Wezwanie do życia.',
        description: `${heroSentence} Kompletny przekład wszystkich 66 ksiąg Pisma Świętego (1 189 rozdziałów) z języków oryginalnych (WLC / OSHB oraz SBLGNT / STEPBible) — Stary i Nowy Testament.`,
        inLanguage: 'pl',
        isAccessibleForFree: true,
        url: `${CANON_BASE}/`,
        publisher: { '@type': 'Organization', name: 'Christian Culture', url: ORIGIN },
        hasPart: allPublishedChapters.map(({ book, c, fullName }) => ({
          '@type': 'Chapter',
          name: `${fullName} — ${c.chapterTitle || `Rozdział ${c.chapter}`}`,
          position: c.chapter,
          url: `${CANON_BASE}/${getPublicSlug(book)}/${c.chapter}/`
        }))
      },
      makeBccFaqJsonLd()
    ]
  };

  return `${renderHead({
    title: 'Biblia Christian Culture (BCC) — Osobisty przekład Pisma Świętego',
    description: `${heroSentence} Osobisty przekład Pisma Świętego z języków oryginalnych — Księga Psalmów (1–${psaMax}), Ewangelia według Jana i Pierwszy List Jana.`,
    canonicalPath: '/',
    robots,
    jsonLd
  })}
<body>
  <a class="skip-link" href="#main-content">Przejdź do treści</a>
  <header class="bcc-hero">
    <nav class="bcc-hero-nav" aria-label="Nawigacja główna">
      <a class="bcc-brand" href="/biblia-christian-culture/">
        <img class="bcc-brand-logo" src="/biblia-christian-culture/assets/images/bcc-logo.webp?v=20261210_4" alt="" width="38" height="38" />
        <span>Biblia Christian Culture</span>
      </a>
      <div class="bcc-navlinks">
        <a href="/biblia-christian-culture/jana/1/">Czytaj</a>
        <a href="/biblia-christian-culture/studium/">Studium</a>
        ${studies.length ? '<a href="/SłowopoSłowie/">Słowo po Słowie</a>' : ''}
        <a href="#manifest">O przekładzie</a>
        <button type="button" id="bccMenuDrawerBtn" aria-expanded="false" aria-controls="bccMenuDrawer">Menu</button>
      </div>
    </nav>
    <div class="bcc-scene">
      <div class="bcc-fade-in">
        <div class="bcc-eyebrow">Przekład z języków oryginalnych</div>
        <h1>${heroHeadingHtml}</h1>
        <p class="bcc-hero-sub">Ewangelia według Jana 1:1</p>
        <div class="bcc-hero-actions">
          <a class="bcc-hero-cta" id="bccPrimaryCta" href="/biblia-christian-culture/jana/1/">Otwórz Biblię &nbsp;→</a>
        </div>
      </div>
      ${BOOK_SVG}
    </div>
  </header>

  <main id="main-content">
    <section class="bcc-manifest" id="manifest">
      <div class="bcc-eyebrow">Biblia Christian Culture</div>
      <h2>List miłości. Słowo prawdy.<br />Wezwanie do życia.</h2>
      <p>Czułość Ojcowskiego serca. Ostrość obosiecznego miecza. Wierność oryginałowi.</p>
    </section>

    <section class="bcc-manifest" id="autorstwo" aria-labelledby="autorstwo-heading">
      <div class="bcc-eyebrow">Autorstwo i redakcja</div>
      <h2 id="autorstwo-heading">Praca zbiorowa</h2>
      <p>Biblia Christian Culture jest pracą zbiorową zespołu Christian Culture. Redaktorem prowadzącym jest Cezary Rogowski. Przekład obejmuje sześćdziesiąt sześć ksiąg Pisma Świętego.</p>
    </section>

    <section class="bcc-toc-section" id="spis" aria-labelledby="spis-title">
      <div class="bcc-eyebrow">Spis ksiąg</div>
      <h2 id="spis-title">Dostępny zakres</h2>
      ${tocRowsHtml}
      <a class="bcc-toc-row" href="/biblia-christian-culture/metodologia/">
        <strong>Metodologia i podstawa tekstualna</strong>
        <span class="bcc-toc-meta">Konstytucja translatorska i źródła →</span>
      </a>
      ${renderPlannedCatalogDisclosure(booksCatalog, publishedBookIds)}
    </section>

${renderMissionAndModals({
  bookId: 'JHN',
  bookName: 'Ewangelia Jana',
  fullBookName: 'Ewangelia według Jana',
  chapterNum: 1,
  slug: 'jana',
  shortRef: jhn1.shortRef || 'J 1',
  revision: jhn1.revision,
  manifestFiles,
  firstVerseText,
  postRead: false,
  isLanding: true
})}
  </main>
${renderBookDrawer({ booksCatalog, publishedBooks })}
${renderMenuDrawer()}
</body>
</html>\n`;
}

function buildBookPage({ booksCatalog, book, bookChapters, firstChapter, publishedBooks, manifestFiles, robots }) {
  const fullBookName = getBookFullName(book, firstChapter);
  const firstVerseText = firstChapter.verses[0].text;
  const maxReady = bookChapters.length ? Math.max(...bookChapters.map((c) => c.chapter)) : 1;
  const totalReadyVerses = bookChapters.reduce((acc, c) => acc + c.verses.length, 0);
  const remainingCount = Math.max(0, book.chapterCount - maxReady);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Book',
        name: `${fullBookName} — Biblia Christian Culture (BCC)`,
        inLanguage: 'pl',
        url: `${CANON_BASE}/${book.slug}/`,
        bookEdition: `v${firstChapter.revision} (${maxReady}/${book.chapterCount} rozdziałów, ${totalReadyVerses} wersetów)`,
        isAccessibleForFree: true,
        publisher: { '@type': 'Organization', name: 'Christian Culture', url: ORIGIN },
        hasPart: bookChapters.map((c) => ({
          '@type': 'Chapter',
          name: `${fullBookName} — ${c.chapterTitle || `Rozdział ${c.chapter}`}`,
          position: c.chapter,
          url: `${CANON_BASE}/${book.slug}/${c.chapter}/`
        })),
        encoding: manifestFiles.filter((f) => f.bookId === book.bookId).length
          ? manifestFiles.filter((f) => f.bookId === book.bookId).slice(0, 8).map((f) => ({
            '@type': 'MediaObject',
            encodingFormat: f.mime || f.format,
            contentUrl: f.url.startsWith('http') ? f.url : `${ORIGIN}${f.url}`,
            name: f.label
          }))
          : undefined
      },
      makeBreadcrumbJsonLd([
        { name: 'Christian Culture', url: ORIGIN },
        { name: 'Biblia Christian Culture', url: `${CANON_BASE}/` },
        { name: fullBookName, url: `${CANON_BASE}/${book.slug}/` }
      ])
    ]
  };

  const isPsalms = book.bookId === 'PSA';
  const unitSingle = isPsalms ? 'Psalm' : 'Rozdział';
  const unitPlural = isPsalms ? 'psalmów' : 'rozdziałów';
  const upcomingChapters = [];
  for (let i = maxReady + 1; i <= book.chapterCount; i++) {
    upcomingChapters.push(`<span>${unitSingle} ${i}</span>`);
  }

  return `${renderHead({
    title: `${fullBookName} — Biblia Christian Culture (BCC)`,
    description: `Spis ${unitPlural}, status przekładu i czytanie księgi: ${fullBookName} w Biblii Christian Culture.`,
    canonicalPath: `/${book.slug}/`,
    robots,
    jsonLd
  })}
<body>
${renderQuietTopbar({ bookLabel: book.name || fullBookName, isReader: false, revision: firstChapter.revision })}
  <main id="main-content" class="bcc-editorial">
    <div style="display:flex;flex-wrap:wrap;gap:28px;align-items:center;margin-bottom:24px;">
      <picture style="flex:0 0 auto;">
        <source srcset="/biblia-christian-culture/assets/images/bcc-okladka.webp?v=20261210_2" type="image/webp" />
        <img class="bcc-cover-thumb" src="/biblia-christian-culture/assets/images/bcc-okladka.jpg?v=20261210_2" alt="Oficjalna okładka Biblia Christian Culture" width="768" height="1024" decoding="async" />
      </picture>
      <div style="flex:1 1 280px;">
        <div class="bcc-eyebrow">${book.testament === 'ot' ? 'Stary Testament' : 'Nowy Testament'}</div>
        <h1>${esc(fullBookName)}</h1>
        <p class="bcc-status-note">Dostępny zakres: <strong>${isPsalms ? `Psalmy 1–${maxReady} — ${getPsalmsBooksLabel(maxReady)}` : `Rozdziały 1–${maxReady}`} (${totalReadyVerses} wersetów)</strong>.</p>
        <div style="margin:20px 0 0;display:flex;flex-wrap:wrap;gap:10px;">
          <a class="bcc-btn bcc-btn-primary" href="/biblia-christian-culture/${esc(book.slug)}/1/">Czytaj ${isPsalms ? 'Psalm 1' : 'Rozdział pierwszy'} →</a>
          <a class="bcc-btn" href="/biblia-christian-culture/${esc(book.slug)}/${maxReady}/">Najnowszy: ${unitSingle} ${maxReady} →</a>
        </div>
      </div>
    </div>
    <h2>${isPsalms ? 'Psalmy księgi' : 'Rozdziały księgi'}</h2>
    ${bookChapters.map((c) => `<a class="bcc-toc-row" href="/biblia-christian-culture/${esc(book.slug)}/${c.chapter}/">
      <strong>${esc(c.chapterTitle || `${unitSingle} ${c.chapter}`)}</strong>
      <span class="bcc-toc-meta">Wersety 1–${c.verses.length} →</span>
    </a>`).join('\n    ')}
    ${remainingCount > 0 ? `<details class="bcc-toc-disclosure">
      <summary>Pozostałe ${remainingCount} ${unitPlural} ${esc(fullBookName)} (${maxReady + 1}–${book.chapterCount} w przygotowaniu)</summary>
      <div class="bcc-toc-planned-list">
        ${upcomingChapters.join('\n        ')}
      </div>
    </details>` : `<p class="bcc-status-note" style="margin-top:16px;"><strong>${esc(fullBookName)} (${book.chapterCount}/${book.chapterCount} ${unitPlural} · ${totalReadyVerses} wersetów).</strong>${manifestFiles.some((f) => f.bookId === book.bookId) ? ' Możesz pobrać całą księgę jako EPUB 3, PDF A5/A4 lub TXT poniżej.' : ''}</p>`}
  </main>
${renderMissionAndModals({
  bookId: book.bookId,
  bookName: book.name,
  fullBookName,
  chapterNum: 1,
  slug: book.slug,
  shortRef: firstChapter.shortRef || `${book.bookId} 1`,
  revision: firstChapter.revision,
  manifestFiles,
  firstVerseText,
  postRead: false
})}
${renderBookDrawer({ booksCatalog, publishedBooks })}
${renderMenuDrawer()}
</body>
</html>\n`;
}

function buildChapterPage({ booksCatalog, publishedBooks, book, ch, prevCh, nextCh, manifestFiles, robots }) {
  const chTitle = ch.chapterTitle || `Rozdział ${ch.chapter}`;
  const fullBookName = getBookFullName(book, ch);
  const shortBookLabel = book.name || fullBookName;
  const chShortRef = ch.shortRef || `${ch.bookId} ${ch.chapter}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Chapter',
        name: `${fullBookName} — ${chTitle} | Biblia Christian Culture`,
        position: ch.chapter,
        inLanguage: 'pl',
        version: ch.revision,
        url: `${CANON_BASE}/${ch.slug}/${ch.chapter}/`,
        isAccessibleForFree: true,
        isPartOf: {
          '@type': 'Book',
          name: `${fullBookName} — Biblia Christian Culture`,
          url: `${CANON_BASE}/${ch.slug}/`
        }
      },
      makeBreadcrumbJsonLd([
        { name: 'Christian Culture', url: ORIGIN },
        { name: 'Biblia Christian Culture', url: `${CANON_BASE}/` },
        { name: fullBookName, url: `${CANON_BASE}/${ch.slug}/` },
        { name: chTitle, url: `${CANON_BASE}/${ch.slug}/${ch.chapter}/` }
      ])
    ]
  };

  const isHebrew = ch.sourceEditionId === 'wlc-oshb' || book.testament === 'ot';
  const isPsalms = book.bookId === 'PSA';
  const unitSingle = isPsalms ? 'Psalm' : 'Rozdział';
  const supHtml = ch.superscription && ch.superscription.text
    ? `<p class="bcc-status-note bcc-superscription" style="margin:0 0 18px;font-style:italic;">${esc(ch.superscription.text)}</p>`
    : '';
  const blocks = groupVersesIntoParagraphs(ch.verses);
  let supInserted = false;
  const proseHtml = blocks
    .map((blk) => {
      if (blk.type === 'pericope') {
        const out = `<h3 class="bcc-pericope">${esc(blk.title)}</h3>${!supInserted && supHtml ? `\n          ${supHtml}` : ''}`;
        supInserted = true;
        return out;
      }
      const spans = blk.verses
        .map((v) => {
          const fn = v.footnoteRef ? `<sup class="bcc-fn-ref"><a href="#fn${v.footnoteRef}" aria-label="Przypis ${v.footnoteRef}">[${v.footnoteRef}]</a></sup>` : '';
          return `<span class="bcc-v" id="w${v.number}" tabindex="0" role="button" aria-label="Werset ${v.number}: opcje wersetu" data-verse-id="${esc(v.id)}" data-verse-num="${v.number}" data-verse-text="${esc(v.text)}"><sup class="bcc-vnum">${v.number}</sup>${esc(v.text)}${fn}<span class="bcc-verse-mark" data-verse-badge="${esc(v.id)}"></span></span>`;
        })
        .join(' ');
      const prefix = !supInserted && supHtml ? `${supHtml}\n          ` : '';
      supInserted = true;
      return `${prefix}<p class="bcc-para">${spans}</p>`;
    })
    .join('\n          ');

  const footnotesHtml = (ch.footnotes || [])
    .map((f) => `<p id="fn${f.number}" style="margin:0 0 6px;"><strong>[${f.number}]</strong> ${esc(f.text)}</p>`)
    .join('\n          ');

  const origIntro = isHebrew
    ? 'Tekst hebrajski (RTL), transliteracja i glosa dosłowna ze zweryfikowanego korpusu WLC / OSHB (openscriptures/morphhb).'
    : 'Tekst grecki (LTR), transliteracja i glos dosłowny ze zweryfikowanego korpusu SBLGNT / STEPBible.';

  const origHtml = ch.originalLayer.length
    ? ch.originalLayer
      .map((o) => {
        const isHe = o.language === 'he' || Boolean(o.hebrewFocus);
        const origText = isHe ? (o.hebrewFocus || '') : (o.greekFocus || '');
        const origPara = isHe
          ? `<p class="bcc-hebrew" lang="he" dir="rtl" style="direction:rtl;text-align:right;font-family:var(--hebrew);font-size:1.25em;line-height:2;margin:0 0 8px;">${esc(origText)}</p>`
          : `<p class="bcc-greek" lang="grc" dir="ltr" style="margin:0 0 8px;">${esc(origText)}</p>`;
        const refLabel = o.verseId && o.verseId.endsWith('.0') ? `${o.verseId} (nagłówek)` : o.verseId;
        return `<article class="bcc-entry-block" id="orig-${esc(o.verseId)}">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
        <strong>${esc(refLabel)}</strong>
        <span class="bcc-tag">${esc(o.verificationStatus)}</span>
      </div>
      ${origPara}
      <p style="margin:0 0 6px;color:var(--gold);font-size:14px;"><em>${esc(o.transliteration)}</em></p>
      <p style="margin:0;color:var(--muted);font-size:14.5px;"><strong>Glosa dosłowna:</strong> ${esc(o.literalGloss)}</p>
    </article>`;
      })
      .join('\n          ')
    : `<p class="bcc-status-note">Warstwa oryginału dla tego ${isPsalms ? 'psalmu' : 'rozdziału'} jest w przygotowaniu.</p>`;

  const studyLang = isHebrew ? 'he' : 'grc';
  const studyHtml = `
    <p class="bcc-status-note" style="margin-bottom:18px;">Warstwa badawcza i warianty dla kluczowych pojęć (wyraźnie oddzielone od tekstu przekładu).</p>
    ${ch.studyNotes.length
      ? ch.studyNotes
        .map(
          (s) => `<article class="bcc-entry-block">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
        <strong lang="${studyLang}" style="font-family:var(--serif);font-size:18px;">${esc(s.term ?? s.title)}</strong>
        <span class="bcc-tag">${esc(s.status)}</span>
      </div>
      <p style="margin:0 0 6px;">${esc(s.summary ?? s.text)}</p>
      ${s.verseRefs?.length ? `<p style="margin:0;font-size:13px;color:var(--muted);">Odniesienia: ${esc(s.verseRefs.join(', '))}</p>` : ''}
    </article>`
        )
        .join('\n    ')
      : '<p class="bcc-status-note">Notatki leksykalne dla tego rozdziału są w przygotowaniu.</p>'}
    <h3 style="font-family:var(--serif);font-weight:400;color:var(--gold);margin-top:32px;">Warianty i uwagi tekstualne</h3>
    ${ch.variants.length
      ? ch.variants
        .map(
          (va) => `<article class="bcc-entry-block">
      <strong>${esc(va.title)}</strong>
      <p style="margin:6px 0 0;color:var(--muted);">${esc(va.note)}</p>
    </article>`
        )
        .join('\n    ')
      : '<p class="bcc-status-note">W tym rozdziale nie odnotowano rozbieżności wpływających na główny sens tekstu.</p>'}`;

  const personalHtml = `
    <p class="bcc-status-note" style="margin-bottom:18px;">Rozważanie osobiste i modlitwa są odrębne od tekstu biblijnego i nie mają statusu natchnionego Pisma.</p>
    ${ch.reflections.length
      ? ch.reflections
        .map(
          (r) => `<article class="bcc-entry-block">
      <div class="bcc-tag" style="margin-bottom:8px;">${esc(r.label)}</div>
      <h3 style="font-family:var(--serif);font-weight:400;font-size:23px;margin:0 0 10px;">${esc(r.question)}</h3>
      <p style="margin:0 0 12px;">${esc(r.guidance)}</p>
      <blockquote style="margin:14px 0 0;padding-left:16px;border-left:2px solid var(--gold);color:var(--muted);"><em>Modlitwa:</em> ${esc(r.prayerFocus)}</blockquote>
    </article>`
        )
        .join('\n    ')
      : '<p class="bcc-status-note">Rozważanie osobiste dla tego rozdziału jest w przygotowaniu.</p>'}`;

  const prevHtml = prevCh
    ? `<a class="bcc-btn" href="/biblia-christian-culture/${esc(ch.slug)}/${prevCh.chapter}/">← ${unitSingle} ${prevCh.chapter}</a>`
    : `<a class="bcc-btn" href="/biblia-christian-culture/${esc(ch.slug)}/">← Spis ${isPsalms ? 'psalmów' : 'rozdziałów'}</a>`;
  const nextHtml = nextCh
    ? `<a class="bcc-btn bcc-btn-primary" href="/biblia-christian-culture/${esc(ch.slug)}/${nextCh.chapter}/">${unitSingle} ${nextCh.chapter} →</a>`
    : ch.chapter >= book.chapterCount
      ? `<a class="bcc-btn" href="/biblia-christian-culture/${esc(ch.slug)}/">Spis ${isPsalms ? 'psalmów' : 'rozdziałów'} →</a>`
      : `<span>${unitSingle} ${ch.chapter + 1}: w przygotowaniu</span>`;

  const prevHref = prevCh ? `/biblia-christian-culture/${ch.slug}/${prevCh.chapter}/` : '';
  const nextHref = nextCh ? `/biblia-christian-culture/${ch.slug}/${nextCh.chapter}/` : '';

  const bookFiles = manifestFiles.filter((f) => !f.bookId || f.bookId === ch.bookId);
  const bookEpubEntry =
    bookFiles.find((f) => f.format === 'EPUB' && f.profile === 'czytelnicze' && /zakres/i.test(f.scope || f.filename || '')) ||
    bookFiles.find((f) => f.format === 'EPUB' && f.profile === 'czytelnicze');
  const bookTxtEntry =
    bookFiles.find((f) => f.format === 'TXT' && f.profile === 'czytelnicze' && /zakres/i.test(f.scope || f.filename || '')) ||
    bookFiles.find((f) => f.format === 'TXT' && f.profile === 'czytelnicze');
  const bookEpubUrl = (bookEpubEntry && bookEpubEntry.url) || `${CANON_BASE}/exports/bcc-${ch.slug}-01-pl-czytelnicze-v${ch.revision}.epub`;
  const bookTxtUrl = (bookTxtEntry && bookTxtEntry.url) || `${CANON_BASE}/exports/bcc-${ch.slug}-01-pl-czytelnicze-v${ch.revision}.txt`;
  const cleanTextUrl = `${CANON_BASE}/${ch.slug}/${ch.chapter}/tekst/`;

  return `${renderHead({
    title: `${fullBookName} — ${chTitle} | Biblia Christian Culture`,
    description: `${fullBookName}, rozdział ${ch.chapter} (wersety 1–${ch.verses.length}) w przekładzie Biblia Christian Culture. Czytnik książkowy, warstwy studium, odsłuch oraz PDF/EPUB/TXT.`,
    canonicalPath: `/${ch.slug}/${ch.chapter}/`,
    robots,
    jsonLd
  })}
<body class="bcc-is-reader">
  <div class="bcc-read-progress" id="bccReadProgress" aria-hidden="true"></div>
${renderQuietTopbar({ bookLabel: `${shortBookLabel} / ${ch.chapter}`, isReader: true, revision: ch.revision })}
  <button type="button" class="bcc-btn bcc-focus-exit" id="bccFocusExitBtn">Wyjdź ze skupienia</button>

  <main id="main-content" class="bcc-reader">
    <div id="bccReaderRoot"
      data-book-id="${esc(ch.bookId)}"
      data-book-name="${esc(shortBookLabel)}"
      data-slug="${esc(ch.slug)}"
      data-chapter="${ch.chapter}"
      data-short-ref="${esc(chShortRef)}"
      data-revision="${esc(ch.revision)}"
      data-status="${esc(ch.status)}"
      data-clean-text-url="${esc(cleanTextUrl)}"
      data-epub-url="${esc(bookEpubUrl)}"
      data-txt-url="${esc(bookTxtUrl)}"
      data-prev-url="${esc(prevHref)}"
      data-next-url="${esc(nextHref)}">

      <header class="bcc-chapter-head">
        <div class="bcc-eyebrow">${esc(fullBookName)}</div>
        <h1>${esc(chTitle)}</h1>
        <p class="bcc-status-note"><a href="/biblia-christian-culture/${esc(ch.slug)}/${ch.chapter}/tekst/">Czysty tekst do czytników</a></p>
      </header>

      <div class="bcc-audio-bar" id="bccAudioBar" hidden>
        <button type="button" class="bcc-btn bcc-btn-primary" id="bccAudioPlayBtn">Odtwórz</button>
        <button type="button" class="bcc-btn" id="bccAudioPauseBtn">Pauza</button>
        <button type="button" class="bcc-btn" id="bccAudioStopBtn">Stop</button>
        <label style="font-size:13px;display:inline-flex;align-items:center;gap:6px;">Tempo
          <select id="bccAudioRate" class="bcc-select" style="width:auto;">
            <option value="0.85">0.85×</option>
            <option value="0.98" selected>1.0×</option>
            <option value="1.15">1.15×</option>
            <option value="1.3">1.3×</option>
          </select>
        </label>
        <label style="font-size:13px;display:inline-flex;align-items:center;gap:6px;">Głos
          <select id="bccAudioVoice" class="bcc-select" style="width:auto;max-width:210px;"></select>
        </label>
        <button type="button" class="bcc-btn" id="bccElevenOpen">ElevenReader</button>
        <p id="bccAudioStatus" class="bcc-status-msg" style="flex:1 1 100%;" role="status" aria-live="polite">Odsłuch uruchamiany wyłącznie na życzenie (bez automatycznego odtwarzania).</p>
      </div>

      <div class="bcc-layers" role="tablist" aria-label="Warstwy czytania">
        <button type="button" class="bcc-layer-tab" role="tab" id="tab-przeklad" aria-selected="true" aria-controls="panel-przeklad" data-layer="przeklad">Przekład</button>
        <button type="button" class="bcc-layer-tab" role="tab" id="tab-oryginal" aria-selected="false" aria-controls="panel-oryginal" data-layer="oryginal">Oryginał</button>
        <button type="button" class="bcc-layer-tab" role="tab" id="tab-glebia" aria-selected="false" aria-controls="panel-glebia" data-layer="glebia">Głębia</button>
        <button type="button" class="bcc-layer-tab" role="tab" id="tab-osobiscie" aria-selected="false" aria-controls="panel-osobiscie" data-layer="osobiscie">Osobiście</button>
      </div>

      <section id="panel-przeklad" role="tabpanel" aria-labelledby="tab-przeklad">
        <div class="bcc-verses">
          ${proseHtml}
        </div>

        <div class="bcc-verse-menu" id="bccVerseMenu" hidden>
          <div class="bcc-verse-menu-head">
            <strong id="bccVerseMenuTitle">${esc(chShortRef)},1 · Biblia Christian Culture</strong>
            <button type="button" class="bcc-btn" id="bccVerseMenuClose">Zamknij</button>
          </div>
          ${studies.filter(e => ch.verses.some(v => v.id === e.verseId)).map(e =>
            '<a class="bcc-btn" hidden data-study-verse="' + esc(e.verseId) + '" href="' + esc(e.url) + '">Słowo po Słowie · ' + esc(e.title) + '</a>').join('')}
          <p class="bcc-verse-quote-preview" id="bccVerseQuotePreview"></p>
          <div class="bcc-verse-actions">
            <button type="button" class="bcc-btn bcc-btn-primary" id="bccVerseHighlightBtn" aria-pressed="false">Podkreśl</button>
            <button type="button" class="bcc-btn" id="bccVerseNoteToggleBtn">Notatka / Pisanie</button>
            <button type="button" class="bcc-btn" id="bccVerseProposeBtn">Zaproponuj wersję</button>
            <button type="button" class="bcc-btn" id="bccVerseListenFromBtn">Słuchaj stąd</button>
            <button type="button" class="bcc-btn" id="bccVerseBookmarkBtn" aria-pressed="false">Zakładka</button>
            <button type="button" class="bcc-btn" id="bccVerseCopyBtn">Kopiuj</button>
            <button type="button" class="bcc-btn" id="bccVerseShareBtn">Udostępnij</button>
            <button type="button" class="bcc-btn" id="bccVerseOrigBtn">Oryginał</button>
            <button type="button" class="bcc-btn" id="bccVerseStudyBtn">Studium</button>
            <button type="button" class="bcc-btn" id="bccVersePersonalBtn">Osobiście</button>
            <a class="bcc-btn" id="bccVerseFeedbackLink" href="/biblia-christian-culture/zglos-uwage/?verse=${esc(ch.bookId)}.${ch.chapter}.1&amp;rev=${esc(ch.revision)}">Zgłoś uwagę</a>
          </div>
          <div class="bcc-note-editor" id="bccNoteEditor" hidden>
            <label for="bccNoteInput" style="font-size:13px;display:block;margin-bottom:6px;">Prywatna notatka (zapisywana lokalnie na urządzeniu)</label>
            <textarea id="bccNoteInput" class="bcc-textarea" placeholder="Twoja notatka do tego wersetu..."></textarea>
            <div style="display:flex;gap:8px;margin-top:8px;">
              <button type="button" class="bcc-btn bcc-btn-primary" id="bccNoteSaveBtn">Zapisz notatkę</button>
              <button type="button" class="bcc-btn" id="bccNoteDeleteBtn">Usuń</button>
            </div>
          </div>
          <div class="bcc-proposal-panel" id="bccProposalPanel" hidden>
            <p class="bcc-status-note" style="margin:0 0 10px;">Alternatywy społeczności są oddzielone od tekstu BCC i nie stanowią natchnionego Pisma. Publicznie pojawiają się po zatwierdzeniu przez redakcję.</p>
            <div id="bccVerseAlternativesList" class="bcc-alt-list"></div>
            <div id="bccProposalAuthGate" class="bcc-alt-card">
              <p class="bcc-status-note" style="margin:0 0 10px;">Zaloguj się bezpośrednio na tej stronie (bez opuszczania Biblii), aby zaproponować własną wersję wersetu do przeglądu redakcyjnego.</p>
              <button type="button" class="bcc-btn bcc-btn-primary" id="bccProposalLoginBtn">Zaloguj się tutaj →</button>
            </div>
            <form id="bccProposalForm" hidden style="display:grid;gap:10px;">
              <div class="bcc-status-note">Autor zgłoszenia: <strong id="bccProposalAuthor">Czytelnik Lumina</strong></div>
              <label style="font-size:13px;">Proponowane brzmienie wersetu
                <textarea id="bccProposalText" class="bcc-textarea" maxlength="600" placeholder="Wpisz swoją propozycję brzmienia tego wersetu..." style="margin-top:4px;"></textarea>
              </label>
              <label style="font-size:13px;">Krótkie uzasadnienie językowe (opcjonalnie)
                <input type="text" id="bccProposalRationale" class="bcc-input" maxlength="400" placeholder="Np. odniesienie do oryginału lub rytm zdania" style="margin-top:4px;" />
              </label>
              <label style="display:flex;gap:8px;align-items:center;font-size:13px;min-height:44px;">
                <input type="checkbox" id="bccProposalConfirm" />
                <span>Rozumiem, że propozycja czytelnika jest wyłącznie głosem społeczności do moderacji redakcyjnej, a nie tekstem Biblii BCC.</span>
              </label>
              <button type="submit" class="bcc-btn bcc-btn-primary" id="bccProposalSubmitBtn" style="justify-self:start;">Wyślij propozycję do moderacji</button>
            </form>
            <p id="bccProposalStatus" class="bcc-status-msg" role="status" aria-live="polite"></p>
          </div>
          <p id="bccVerseFeedbackMsg" class="bcc-status-msg" role="status" aria-live="polite"></p>
        </div>

        <div class="bcc-footnotes">
          ${footnotesHtml}
        </div>
      </section>

      <section id="panel-oryginal" class="bcc-layer-flow" role="tabpanel" aria-labelledby="tab-oryginal" hidden>
        <p class="bcc-status-note" style="margin-bottom:16px;">${esc(origIntro)}</p>
        ${origHtml}
      </section>

      <section id="panel-glebia" class="bcc-layer-flow" role="tabpanel" aria-labelledby="tab-glebia" hidden>
        ${studyHtml}
      </section>

      <section id="panel-osobiscie" class="bcc-layer-flow" role="tabpanel" aria-labelledby="tab-osobiscie" hidden>
        ${personalHtml}
      </section>

      <nav class="bcc-pager" aria-label="Nawigacja między rozdziałami">
        ${prevHtml}
        <span>${esc(fullBookName)} ${ch.chapter} · 1–${ch.verses.length}</span>
        ${nextHtml}
      </nav>
      <div id="bccChapterEndSentinel" aria-hidden="true"></div>
    </div>
  </main>
  <nav class="bcc-mobile-bar" id="bccMobileBar" aria-label="Szybka nawigacja mobilna">
    ${prevHref
      ? `<a class="bcc-mobile-bar-btn" href="${esc(prevHref)}" aria-label="Poprzedni rozdział">← ${prevCh.chapter}</a>`
      : `<a class="bcc-mobile-bar-btn" href="/biblia-christian-culture/${esc(ch.slug)}/" aria-label="Spis rozdziałów">Spis</a>`}
    <button type="button" class="bcc-mobile-bar-btn" id="bccMobileBookBtn" aria-label="Księgi i rozdziały">Rozdz.</button>
    <button type="button" class="bcc-mobile-bar-btn is-primary" id="bccMobileListenBtn" aria-label="Słuchaj rozdziału">Słuchaj</button>
    <button type="button" class="bcc-mobile-bar-btn" id="bccMobileAaBtn" aria-label="Ustawienia tekstu Aa">Aa</button>
    ${nextHref
      ? `<a class="bcc-mobile-bar-btn" href="${esc(nextHref)}" aria-label="Następny rozdział">${nextCh.chapter} →</a>`
      : `<a class="bcc-mobile-bar-btn" href="/biblia-christian-culture/${esc(ch.slug)}/" aria-label="Cała księga">Spis</a>`}
  </nav>
${renderMissionAndModals({
  bookId: ch.bookId,
  bookName: shortBookLabel,
  fullBookName,
  chapterNum: ch.chapter,
  slug: ch.slug,
  shortRef: chShortRef,
  revision: ch.revision,
  manifestFiles,
  firstVerseText: ch.verses[0].text,
  postRead: true
})}
${renderBookDrawer({ booksCatalog, publishedBooks })}
${renderMenuDrawer()}
</body>
</html>\n`;
}

function buildChapterCleanTextPage({ ch, robots }) {
  const chTitle = ch.chapterTitle || `Rozdział ${ch.chapter}`;
  const fullBookName = ch.bookName || 'Ewangelia według Jana';
  const blocks = groupVersesIntoParagraphs(ch.verses);
  const supCleanHtml = ch.superscription && ch.superscription.text
    ? `<p class="meta" style="font-style:italic;">${esc(ch.superscription.text)}</p>\n    `
    : '';
  const body = blocks
    .map((b) => {
      if (b.type === 'pericope') return `<h2>${esc(b.title)}</h2>`;
      return `<p>${b.verses
        .map((v) => `<span id="w${v.number}"><sup>${v.number}</sup> ${esc(v.text)}${v.footnoteRef ? `<sup>[${v.footnoteRef}]</sup>` : ''}</span>`)
        .join(' ')}</p>`;
    })
    .join('\n    ');

  return `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(fullBookName)} — ${esc(chTitle)} | Biblia Christian Culture</title>
  <meta name="description" content="Czysty dokument HTML: ${esc(fullBookName)} ${ch.chapter}:1–${ch.verses.length} w przekładzie Biblia Christian Culture." />
  <meta name="robots" content="${esc(robots)}" />
  <link rel="canonical" href="${CANON_BASE}/${esc(ch.slug)}/${ch.chapter}/tekst/" />
  <link rel="stylesheet" href="/biblia-christian-culture/assets/fonts/fonts.css?v=20261209_5" />
  <style>
    body{margin:0 auto;max-width:66ch;padding:34px 20px;background:#F7F4ED;color:#24231F;font-family:"Literata",Georgia,serif;line-height:1.82;font-size:20px;}
    header{border-bottom:1px solid #D8D0C2;padding-bottom:16px;margin-bottom:26px;}
    h1{font-family:"Cormorant Garamond","Literata",Georgia,serif;font-weight:400;font-size:2.4rem;line-height:1.12;margin:0 0 8px;}
    h2{font-family:"Cormorant Garamond","Literata",Georgia,serif;font-weight:500;font-size:1.55rem;color:#84662D;margin:32px 0 12px;}
    .meta{font-family:"Inter",system-ui,sans-serif;font-size:13px;color:#686158;margin:4px 0;}
    sup{font-family:"Inter",system-ui,sans-serif;font-size:11px;color:#84662D;padding-right:4px;}
    footer{border-top:1px solid #D8D0C2;margin-top:34px;padding-top:16px;font-family:"Inter",system-ui,sans-serif;font-size:13px;color:#686158;}
    a{color:#84662D;}
  </style>
</head>
<body>
  <header>
    <h1>${esc(fullBookName)} — ${esc(chTitle)}</h1>
    <p class="meta">Biblia Christian Culture (BCC)</p>
    <p class="meta"><a href="/biblia-christian-culture/${esc(ch.slug)}/${ch.chapter}/">Otwórz czytnik interaktywny</a></p>
  </header>
  <main>
    ${supCleanHtml}${body}
    <hr style="border:0;border-top:1px solid #D8D0C2;margin:28px 0;" />
    ${(ch.footnotes || []).map((f) => `<p class="meta">[${f.number}] ${esc(f.text)}</p>`).join('\n    ')}
  </main>
  <footer>
    <p>Biblia Christian Culture · https://polskieradio.cc/biblia-christian-culture/ · <a href="/biblia-christian-culture/NOTICE">Licencje (NOTICE)</a></p>
  </footer>
</body>
</html>\n`;
}

function buildEditorialPage({ pathRel, activeLabel, heading, bodyHtml, booksCatalog, publishedBooks, revision, robots, desc, includeFaq = false }) {
  const graph = [
    {
      '@type': 'WebPage',
      name: `${heading} — Biblia Christian Culture`,
      description: desc,
      inLanguage: 'pl',
      url: `${CANON_BASE}${pathRel}`
    },
    makeBreadcrumbJsonLd([
      { name: 'Christian Culture', url: ORIGIN },
      { name: 'Biblia Christian Culture', url: `${CANON_BASE}/` },
      { name: heading, url: `${CANON_BASE}${pathRel}` }
    ])
  ];
  if (includeFaq) graph.push(makeBccFaqJsonLd());
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': graph
  };
  return `${renderHead({
    title: `${heading} — Biblia Christian Culture (BCC)`,
    description: desc,
    canonicalPath: pathRel,
    robots,
    jsonLd
  })}
<body>
${renderQuietTopbar({ bookLabel: activeLabel, isReader: false, revision })}
  <main id="main-content" class="bcc-editorial">
    <div class="bcc-eyebrow">Biblia Christian Culture</div>
    <h1>${esc(heading)}</h1>
    ${bodyHtml}
  </main>
  <footer class="bcc-footer">
    <div class="bcc-footer-links">
      <a href="/biblia-christian-culture/">Start</a>
      <a href="/biblia-christian-culture/psalmy/">Księga Psalmów</a>
      <a href="/biblia-christian-culture/jana/1/">Ewangelia Jana 1</a>
      <a href="/biblia-christian-culture/1-jana/1/">1 List Jana 1</a>
      <a href="/biblia-christian-culture/metodologia/">Metodologia</a>
      <a href="/biblia-christian-culture/postepy/">Postępy</a>
      <a href="/biblia-christian-culture/historia-zmian/">Historia zmian</a>
      <a href="/biblia-christian-culture/wspolpraca/">Współpraca</a>
      <a href="/biblia-christian-culture/zglos-uwage/">Zgłoś uwagę</a>
      <a href="/biblia-christian-culture/NOTICE">Licencje (NOTICE)</a>
    </div>
    <div>BIBLIA CHRISTIAN CULTURE</div>
  </footer>
${renderBookDrawer({ booksCatalog, publishedBooks })}
${renderMenuDrawer()}
</body>
</html>\n`;
}

export function buildBccSite() {
  const val = runBccValidation();
  if (!val.ok) throw new Error('BCC validation failed:\n' + val.errors.join('\n'));
  const { booksCatalog, sources, changelog, chapters } = loadBccData();
  const manifest = loadExportManifest();
  const manifestFiles = Array.isArray(manifest.files) ? manifest.files : [];

  const publishedBooks = [];
  for (const book of [...booksCatalog.books].sort((a, b) => a.order - b.order)) {
    const bookChapters = chapters
      .filter((c) => c.bookId === book.bookId && isEligibleForPublicIndex(c))
      .sort((a, b) => a.chapter - b.chapter);
    if (bookChapters.length > 0) {
      publishedBooks.push({
        book,
        chapters: bookChapters,
        firstChapter: bookChapters.find((c) => c.chapter === 1) || bookChapters[0]
      });
    }
  }
  const jhnEntry = publishedBooks.find((pb) => pb.book.bookId === 'JHN');
  const jhn1 = jhnEntry && jhnEntry.firstChapter;
  if (!jhnEntry || !jhn1) throw new Error('Missing JHN book or JHN 1 chapter');

  studies = loadStudies(publishedBooks.flatMap(b => b.chapters), preview);
  buildSeries(output, studies, preview);
  const anyPublished = chapters.some(isEligibleForPublicIndex);
  const robots = anyPublished ? 'index, follow' : 'noindex, nofollow';

  writeOut('index.html', buildLandingPage({ booksCatalog, publishedBooks, jhn1, manifestFiles, robots }));
  let builtPages = 6 + publishedBooks.length;
  for (const { book, chapters: bookChapters, firstChapter } of publishedBooks) {
    writeOut(`${book.slug}/index.html`, buildBookPage({ booksCatalog, book, bookChapters, firstChapter, publishedBooks, manifestFiles, robots }));
    for (let i = 0; i < bookChapters.length; i++) {
      const ch = bookChapters[i];
      const prevCh = i > 0 ? bookChapters[i - 1] : null;
      const nextCh = i < bookChapters.length - 1 ? bookChapters[i + 1] : null;
      writeOut(`${book.slug}/${ch.chapter}/index.html`, buildChapterPage({ booksCatalog, publishedBooks, book, ch, prevCh, nextCh, manifestFiles, robots }));
      writeOut(`${book.slug}/${ch.chapter}/tekst/index.html`, buildChapterCleanTextPage({ ch, robots }));
      builtPages += 2;
    }
  }

  const methBody = `
    <p>Przekład powstaje z hebrajskiego, aramejskiego i greki bez przerabiania istniejących polskich tłumaczeń i bez dopisywania własnych komentarzy w tekst wersetu.</p>

    <h2>Autorstwo i redakcja</h2>
    <p>Biblia Christian Culture jest pracą zbiorową zespołu Christian Culture. Redaktorem prowadzącym jest Cezary Rogowski. Przekład obejmuje sześćdziesiąt sześć ksiąg Pisma Świętego.</p>
    <h2>Kolejność pracy</h2>
    <p>Tekst źródłowy → analiza morfologiczna i składniowa → znaczenie w kontekście i etymologia → warianty → przekład dosłowny → propozycja BCC → kontrola semantyczna i emocjonalna → niezależna recenzja → zatwierdzenie przez Prezesa Christian Culture — Cezarego Rogowskiego → publikacja z wersją i dziennikiem zmian.</p>
    <h2>Przykład metodologiczny — Apokalipsa Jana 3:15–16</h2>
    <p class="bcc-status-note">Przykład wymaga recenzji i nie jest zatwierdzonym rozdziałem.</p>
    <p>Greckie <span class="bcc-greek" lang="grc">μέλλω σε ἐμέσαι</span> (czasownik <em>ἐμέω</em>) oznacza zamiar/bliskość zwymiotowania:</p>
    <blockquote style="margin:14px 0;padding-left:16px;border-left:2px solid var(--gold);">„Znam twoje czyny. Nie jesteś ani zimny, ani gorący. Obyś był zimny albo gorący! Lecz ponieważ jesteś letni, ani gorący, ani zimny, jestem bliski tego, by zwymiotować cię z moich ust.”</blockquote>
    <h2>Podstawy tekstualne przekładu</h2>
    <div class="bcc-table-wrap"><table class="bcc-table"><thead><tr><th>Źródło</th><th>Zakres</th><th>Licencja</th><th>Status zatwierdzenia</th></tr></thead><tbody>
    ${sources.candidateBases.map((s) => `<tr><td><strong>${esc(s.name)}</strong></td><td>${esc(s.scope)}</td><td>${esc(s.license)}</td><td>${esc(s.l0SelectionStatus)}</td></tr>`).join('')}
    </tbody></table></div>`;
  writeOut('metodologia/index.html', buildEditorialPage({
    pathRel: '/metodologia/',
    activeLabel: 'Metodologia',
    heading: 'Metodologia i źródła',
    bodyHtml: methBody,
    booksCatalog,
    publishedBooks,
    revision: changelog.latestRevision || jhn1.revision,
    robots,
    desc: 'Konstytucja translatorska, kolejność warsztatowa i podstawy tekstualne BCC.',
    includeFaq: true
  }));

  const pubChapters = chapters.filter(isEligibleForPublicIndex);
  const pubVerses = pubChapters.reduce((s, c) => s + c.verses.length, 0);
  const verifiedChaps = pubChapters.filter((c) => c.reviewStatus === 'verified');
  const draftChaps = chapters.filter((c) => c.status !== 'published');
  const draftVerses = draftChaps.reduce((s, c) => s + c.verses.length, 0);
  const booksSummary = publishedBooks.map(({ book, chapters: bc, firstChapter }) => `${getBookFullName(book, firstChapter)} 1–${bc.length}`).join('; ');
  const publishedBookNames = publishedBooks.map(({ book, firstChapter }) => getBookFullName(book, firstChapter)).join(', ');
  const remainingBooksCount = booksCatalog.books.length - publishedBooks.length;
  const postBody = `
    <p class="bcc-status-note">Postęp publikacji podajemy uczciwie, rozróżniając teksty opublikowane decyzją Prezesa Christian Culture — Cezarego Rogowskiego przed niezależną recenzją oraz wydania po niezależnej recenzji.</p>
    <div class="bcc-entry-block"><strong>Opublikowane (przed niezależną recenzją biblistyczną):</strong> ${pubVerses} / ${booksCatalog.totalExpectedVerses} wersetów · ${pubChapters.length} / ${booksCatalog.totalChapters} rozdziałów (${esc(booksSummary)}).</div>
    <div class="bcc-entry-block"><strong>Po niezależnej recenzji ludzkiej:</strong> ${verifiedChaps.length} / ${booksCatalog.totalChapters} rozdziałów.</div>
    ${draftChaps.length ? `<div class="bcc-entry-block"><strong>Szkice nieopublikowane:</strong> ${draftVerses} wersetów · ${draftChaps.length} rozdziałów.</div>` : ''}
    <div class="bcc-entry-block"><strong>Księgi w kanonie:</strong> 66 (${esc(publishedBookNames)} opublikowane; pozostałe ${remainingBooksCount} ksiąg w pracach redakcyjnych).</div>`;
  writeOut('postepy/index.html', buildEditorialPage({
    pathRel: '/postepy/',
    activeLabel: 'Postępy',
    heading: 'Postępy przekładu',
    bodyHtml: postBody,
    booksCatalog,
    publishedBooks,
    revision: changelog.latestRevision || jhn1.revision,
    robots,
    desc: 'Rzeczywisty stan prac nad Biblią Christian Culture.'
  }));

  const chgBody = changelog.entries.map((e) => `
    <article class="bcc-entry-block">
      <div class="bcc-tag">${esc(e.revision)} · ${esc(e.date)} · ${esc(e.status)} / recenzja: ${esc(e.reviewStatus)}</div>
      <p style="margin:6px 0;"><strong>${esc(e.scope)}</strong></p>
      <p style="margin:0 0 6px;">${esc(e.newReading)}</p>
      <p class="bcc-status-note">${esc(e.reason)}</p>
    </article>`).join('');
  writeOut('historia-zmian/index.html', buildEditorialPage({
    pathRel: '/historia-zmian/',
    activeLabel: 'Historia zmian',
    heading: 'Historia zmian i decyzji',
    bodyHtml: chgBody,
    booksCatalog,
    publishedBooks,
    revision: jhn1.revision,
    robots,
    desc: 'Rejestr wersji roboczych, korekt oraz statusów recenzji BCC.'
  }));

  const wspBody = `
    <p>Projekt zaprasza niezależnych specjalistów od języków biblijnych (greka, hebrajski, aramejski) oraz redaktorów języka polskiego, a także osoby wspierające modlitwą.</p>
    <div style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap;">
      <a class="bcc-btn bcc-btn-primary" href="/biblia-christian-culture/zglos-uwage/">Zgłoś gotowość recenzji / uwagę</a>
      <a class="bcc-btn" href="/wspieramto?campaign=bcc_launch&amp;edition=bcc-pl">wspieramTO</a>
    </div>`;
  writeOut('wspolpraca/index.html', buildEditorialPage({
    pathRel: '/wspolpraca/',
    activeLabel: 'Współpraca',
    heading: 'Współpraca i recenzenci',
    bodyHtml: wspBody,
    booksCatalog,
    publishedBooks,
    revision: jhn1.revision,
    robots,
    desc: 'Zaproszenie do niezależnej recenzji przekładu Biblia Christian Culture.'
  }));

  const fbBody = `
    <p class="bcc-status-note">Publiczne uwagi podlegają moderacji i nigdy nie zmieniają tekstu przekładu bez przeglądu redaktora oraz wpisu w historii zmian.</p>
    <form id="bccFeedbackForm" novalidate style="max-width:580px;margin-top:20px;display:grid;gap:14px;">
      <label style="font-size:13px;">Odniesienie (księga, rozdział, werset)<input type="text" id="bccFbVerse" class="bcc-input" value="JHN.1.1" maxlength="40" required style="margin-top:4px;" /></label>
      <label style="font-size:13px;">Wersja<input type="text" id="bccFbRev" class="bcc-input" value="${esc(jhn1.revision)}" maxlength="20" required style="margin-top:4px;" /></label>
      <label style="font-size:13px;">Kategoria
        <select id="bccFbCategory" class="bcc-select" style="margin-top:4px;">
          <option value="filologia">Znaczenie oryginału / wariant</option>
          <option value="polszczyzna">Polszczyzna i rytm</option>
          <option value="techniczna">Czytnik / dostępność</option>
          <option value="recenzja">Zgłoszenie recenzenta</option>
        </select>
      </label>
      <label style="font-size:13px;">Uwaga i uzasadnienie<textarea id="bccFbBody" class="bcc-textarea" required maxlength="2000" style="margin-top:4px;"></textarea></label>
      <button type="submit" class="bcc-btn bcc-btn-primary" style="justify-self:start;">Przygotuj zgłoszenie redakcyjne</button>
      <p id="bccFbStatus" class="bcc-status-msg" role="status" aria-live="polite"></p>
    </form>`;
  writeOut('zglos-uwage/index.html', buildEditorialPage({
    pathRel: '/zglos-uwage/',
    activeLabel: 'Zgłoś uwagę',
    heading: 'Zgłoś uwagę lub korektę',
    bodyHtml: fbBody,
    booksCatalog,
    publishedBooks,
    revision: jhn1.revision,
    robots,
    desc: 'Formularz zgłaszania uwag filologicznych, językowych i dostępnościowych BCC.'
  }));

  // SEO & AI Discovery Artifacts: biblia-christian-culture/llms.txt + sitemaps/bcc.xml
  const publishedBooksLine = publishedBooks.map(({ book, chapters: bc, firstChapter }) => {
    const vCount = bc.reduce((s, c) => s + c.verses.length, 0);
    return `${getBookFullName(book, firstChapter)} — rozdziały 1–${bc.length} z ${book.chapterCount} (${vCount} wersetów)`;
  }).join('; ');
  const llmsBookSections = publishedBooks.flatMap(({ book, chapters: bc, firstChapter }) => [
    `## Rozdziały: ${getBookFullName(book, firstChapter)} (czytnik + czysty HTML)`,
    `- **Spis rozdziałów**: ${CANON_BASE}/${book.slug}/`,
    ...bc.map((c) => `- **${c.shortRef || `${c.bookId} ${c.chapter}`} (${c.verses.length} wersetów)**: ${CANON_BASE}/${book.slug}/${c.chapter}/ | Czysty tekst: ${CANON_BASE}/${book.slug}/${c.chapter}/tekst/`),
    ''
  ]);
  const llmsLines = [
    '# Biblia Christian Culture (BCC) — Osobisty przekład Pisma Świętego z języków oryginalnych',
    `> Bezpłatny, bezpośredni przekład Pisma Świętego na współczesny język polski z tekstów oryginalnych: WLC / OSHB (hebrajski ST, openscriptures/morphhb, CC BY 4.0) oraz SBLGNT / STEPBible (grecki NT, CC BY 4.0). Motto: „Czułość Ojcowskiego serca. Ostrość obosiecznego miecza. Wierność oryginałowi.”`,
    '',
    '## Zakres i aktualny stan publikacji',
    `- **Kanon**: 66 ksiąg (${booksCatalog.totalChapters} rozdziałów)`,
    `- **Wersja aktualna**: v${changelog.latestRevision || jhn1.revision}`,
    `- **Opublikowane księgi**: ${publishedBooksLine}`,
    '- **Strona główna**: https://polskieradio.cc/biblia-christian-culture/',
    `- **Spis Księgi Psalmów (1–${(publishedBooks.find((x) => x.book.bookId === 'PSA')?.chapters.length) || 0}, ${getPsalmsBooksLabel((publishedBooks.find((x) => x.book.bookId === 'PSA')?.chapters.length) || 0)})**: https://polskieradio.cc/biblia-christian-culture/psalmy/`,
    '- **Spis rozdziałów Ewangelii Jana (1–21)**: https://polskieradio.cc/biblia-christian-culture/jana/',
    '- **Spis rozdziałów Pierwszego Listu Jana (1–5)**: https://polskieradio.cc/biblia-christian-culture/1-jana/',
    '- **Sitemap**: https://polskieradio.cc/sitemaps/bcc.xml',
    '',
    '## Cztery wyraźnie oddzielone warstwy',
    '1. **Warstwa I — Przekład**: czysty tekst Pisma Świętego bez dopisków i bez mieszania komentarza.',
    '2. **Warstwa II — Oryginał**: tekst hebrajski (RTL, WLC/OSHB) lub grecki (LTR, SBLGNT), transliteracja i glosa dosłowna dla każdego wersetu.',
    '3. **Warstwa III — Głębia**: analiza leksykalna, gramatyczna oraz warianty tekstualne (w tym Ketiv/Qere).',
    '4. **Warstwa IV — Osobiście**: refleksja duchowa i modlitwa wyraźnie oznaczone jako odrębne od tekstu biblijnego.',
    '',
    ...llmsBookSections,
    '## Bezpłatne wydania do pobrania (PDF A5/A4, EPUB 3, TXT)',
    `- **Manifest eksportów JSON**: ${CANON_BASE}/exports/manifest.json`,
    ...manifestFiles.map((f) => `- **${f.label}** (${f.format}): ${f.url.startsWith('http') ? f.url : `${ORIGIN}${f.url}`}`),
    '',
    '## Dokumentacja i metodologia',
    `- Metodologia i źródła: ${CANON_BASE}/metodologia/`,
    `- Postępy prac: ${CANON_BASE}/postepy/`,
    `- Historia zmian: ${CANON_BASE}/historia-zmian/`,
    `- Licencje i atrybucje: ${CANON_BASE}/NOTICE`
  ];
  writeOut('llms.txt', llmsLines.join('\n') + '\n');

  if (anyPublished) {
    const modDate = String(pubChapters.map((c) => c.updatedAt || '2026-12-10').sort().pop()).slice(0, 10);
    const sitemapUrls = [
      ...(studies.length ? ['/SłowopoSłowie/', ...studies.map(e => e.url)].map(url => ({
        loc: ORIGIN + encodeURI(url), priority: '0.7', changefreq: 'weekly'
      })) : []),
      { loc: `${CANON_BASE}/`, priority: '1.0', changefreq: 'daily' },
      ...publishedBooks.flatMap(({ book, chapters: bc }) => [
        { loc: `${CANON_BASE}/${book.slug}/`, priority: '0.95', changefreq: 'daily' },
        ...bc.flatMap((c) => [
          { loc: `${CANON_BASE}/${book.slug}/${c.chapter}/`, priority: '0.9', changefreq: 'weekly' },
          { loc: `${CANON_BASE}/${book.slug}/${c.chapter}/tekst/`, priority: '0.7', changefreq: 'weekly' }
        ])
      ]),
      { loc: `${CANON_BASE}/metodologia/`, priority: '0.7', changefreq: 'monthly' },
      { loc: `${CANON_BASE}/postepy/`, priority: '0.7', changefreq: 'daily' },
      { loc: `${CANON_BASE}/historia-zmian/`, priority: '0.6', changefreq: 'daily' },
      { loc: `${CANON_BASE}/wspolpraca/`, priority: '0.5', changefreq: 'monthly' },
      { loc: `${CANON_BASE}/zglos-uwage/`, priority: '0.4', changefreq: 'monthly' }
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls
      .map((u) => `  <url>\n    <loc>${esc(u.loc)}</loc>\n    <lastmod>${esc(modDate)}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`)
      .join('\n')}\n</urlset>\n`;
    const bccSitemapPath = path.join(output, 'sitemaps', 'bcc.xml');
    fs.mkdirSync(path.dirname(bccSitemapPath), { recursive: true });
    fs.writeFileSync(bccSitemapPath, xml, 'utf8');
  }

  return { ok: true, robots, pagesBuilt: builtPages, chaptersBuilt: pubChapters.length, revision: jhn1.revision };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (preview) console.log(output);
  console.log(JSON.stringify(buildBccSite(), null, 2));
}
