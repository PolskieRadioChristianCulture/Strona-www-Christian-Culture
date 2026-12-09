import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBccData, runBccValidation } from './validate-bcc.mjs';
import { isEligibleForPublicIndex } from './schema.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT_ROOT = path.join(ROOT, 'biblia-christian-culture');
const ORIGIN = 'https://polskieradio.cc';
const CANON_BASE = `${ORIGIN}/biblia-christian-culture`;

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
  const mp = path.join(OUT_ROOT, 'exports', 'manifest.json');
  if (!fs.existsSync(mp)) return { files: [] };
  try {
    return JSON.parse(fs.readFileSync(mp, 'utf8'));
  } catch {
    return { files: [] };
  }
}

const ICONS = {
  book: '<svg class="bcc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
  sound: '<svg class="bcc-icon" viewBox="0 0 24 24" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
  download: '<svg class="bcc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  share: '<svg class="bcc-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
  heart: '<svg class="bcc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
  eye: '<svg class="bcc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
  note: '<svg class="bcc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  menu: '<svg class="bcc-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>'
};

const GA4_SNIPPET = `  <script async src="https://www.googletagmanager.com/gtag/js?id=G-Y4EFTVBPE3"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config','G-Y4EFTVBPE3',(function(){try{var s=location.search,k='cc_team';if(/[?&]cc_team=1/.test(s))localStorage.setItem(k,'1');if(/[?&]cc_team=0/.test(s))localStorage.removeItem(k);if(localStorage.getItem(k)==='1'||/[?&]in_mcr=1/.test(s)||window.obsstudio)return{traffic_type:'internal'}}catch(e){}return{}})());
  </script><script src="/js/cc-analytics.js?v=20261026_1" defer></script>`;

function renderHead({ title, description, canonicalPath, robots, jsonLd }) {
  const canonicalUrl = `${CANON_BASE}${canonicalPath}`;
  return `<!DOCTYPE html>
<html lang="pl" data-theme="paper">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#101519" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="robots" content="${esc(robots)}" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="manifest" href="/biblia-christian-culture/manifest.webmanifest" />
  <link rel="icon" type="image/png" href="/ccn-logo-square.png" />

  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:locale" content="pl_PL" />
  <meta property="og:site_name" content="Biblia Christian Culture · PolskieRadio.cc" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />

  <script>
    (function(){try{var t=localStorage.getItem('bcc_theme_v1');if(t==='paper'||t==='night'||t==='sepia')document.documentElement.setAttribute('data-theme',t);}catch(e){}})();
  </script>
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
${GA4_SNIPPET}
  <script src="/js/cc-core.js?v=20261128_ccone1" defer data-cc-one="1"></script>
  <script src="/js/cc-identity-core.js?v=20261128_ccone1" defer></script>
  <link rel="stylesheet" href="/biblia-christian-culture/css/bcc.css" />
  <script defer src="/biblia-christian-culture/js/bcc-reader.js"></script>
</head>`;
}

function renderHeader(activePath) {
  const nav = [
    { href: '/biblia-christian-culture/', label: 'Start' },
    { href: '/biblia-christian-culture/jana/', label: 'Ewangelia Jana' },
    { href: '/biblia-christian-culture/metodologia/', label: 'Metodologia' },
    { href: '/biblia-christian-culture/postepy/', label: 'Postępy' }
  ];
  return `  <a class="skip-link" href="#main-content">Przejdź do treści</a>
  <header class="bcc-header">
    <div class="bcc-wrap bcc-header-inner">
      <a class="bcc-brand" href="/biblia-christian-culture/">
        <span class="bcc-brand-mark">BCC</span>
        <span>Biblia Christian Culture</span>
      </a>
      <nav class="bcc-nav" aria-label="Nawigacja Biblia Christian Culture">
        ${nav
          .map((item) => {
            const current = activePath === item.href ? ' aria-current="page"' : '';
            return `<a class="bcc-nav-link" href="${item.href}"${current}>${esc(item.label)}</a>`;
          })
          .join('\n        ')}
        <button type="button" class="bcc-btn" id="bccMoreEcosystemBtn" aria-expanded="false" aria-controls="bccEcosystemModal">
          ${ICONS.menu}<span>Więcej CC</span>
        </button>
      </nav>
    </div>
  </header>`;
}

function renderFooter() {
  return `  <footer class="bcc-footer">
    <div class="bcc-wrap">
      <div class="bcc-footer-links">
        <a href="/biblia-christian-culture/">Start BCC</a>
        <a href="/biblia-christian-culture/jana/">Ewangelia Jana</a>
        <a href="/biblia-christian-culture/metodologia/">Metodologia</a>
        <a href="/biblia-christian-culture/postepy/">Postępy</a>
        <a href="/biblia-christian-culture/historia-zmian/">Historia zmian</a>
        <a href="/biblia-christian-culture/wspolpraca/">Współpraca</a>
        <a href="/biblia-christian-culture/zglos-uwage/">Zgłoś uwagę</a>
        <a href="/biblia-christian-culture/NOTICE">Licencje i atrybucja (NOTICE)</a>
      </div>
      <p style="margin:0 0 6px;">Biblia Christian Culture (BCC) — projekt osobistego przekładu Pisma Świętego z języków oryginalnych. Część ekosystemu <a href="/">Christian Culture / CC-ONE</a>.</p>
      <p style="margin:0;">Status podglądu: wersja robocza (bez niezależnej recenzji). Treść Pisma Świętego pozostaje wyraźnie oddzielona od przypisów, wariantów i rozważań.</p>
    </div>
  </footer>

  <div class="bcc-modal-backdrop" id="bccEcosystemModal" hidden>
    <div class="bcc-modal" role="dialog" aria-modal="true" aria-labelledby="bccEcoTitle">
      <div class="bcc-modal-head">
        <h2 id="bccEcoTitle">Ekosystem CC-ONE i konto czytelnika</h2>
        <button type="button" class="bcc-btn" data-close-modal="bccEcosystemModal" aria-label="Zamknij menu">Zamknij</button>
      </div>
      <p style="margin-top:0;color:var(--muted);font-size:0.9rem;">Czytanie i pobieranie BCC nie wymaga logowania. Zalogowanie przez wspólne konto Lumina pozwala wyłącznie opcjonalnie przenosić własne notatki i zakładki.</p>
      <div id="bccIdentityStatus" class="bcc-card" style="padding:12px 14px;font-size:0.88rem;">
        Stan sesji Lumina: sprawdzanie...
      </div>
      <div style="display:grid;gap:8px;margin-top:12px;">
        <a class="bcc-nav-link" href="/wyszukiwarka">Wyszukiwarka Christian Culture</a>
        <a class="bcc-nav-link" href="/sba">Scrolluj Biblię (Studium kontekstowe)</a>
        <a class="bcc-nav-link" href="/organizer">Bliżej Boga — Biblijny Organizer</a>
        <a class="bcc-nav-link" href="/ai/aplikacja">AI dla Jezusa</a>
        <a class="bcc-nav-link" href="/mess">Lumi Messenger</a>
        <a class="bcc-nav-link" href="/biblia-audio">Biblia Audio CC (klasyczne nagrania UBG — odrębny przekład)</a>
        <a class="bcc-nav-link" href="/audiobible/">English Audio Bible</a>
        <a class="bcc-nav-link" href="/player">Radio Christian Culture (Player)</a>
        <a class="bcc-nav-link" href="/wspieramto">Wspieram TO</a>
      </div>
      <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="bcc-btn" id="bccClearOfflineBtn">Wyczyść pamięć offline BCC</button>
      </div>
      <p id="bccOfflineStatus" class="bcc-status-msg" role="status" aria-live="polite"></p>
    </div>
  </div>`;
}

function renderMissionSection({ bookName, bookId, slug, chapterNum, verseRange, manifestFiles }) {
  const scopeFiles = manifestFiles.length
    ? manifestFiles
    : [
        {
          label: 'Jana 1 (PDF A5 czytelniczy)',
          url: '/biblia-christian-culture/exports/bcc-jana-01-pl-czytelnicze-v0.1.0.pdf',
          format: 'PDF',
          profile: 'czytelnicze',
          bytes: 0
        },
        {
          label: 'Jana 1 (PDF A4 do druku)',
          url: '/biblia-christian-culture/exports/bcc-jana-01-pl-czytelnicze-a4-v0.1.0.pdf',
          format: 'PDF A4',
          profile: 'czytelnicze',
          bytes: 0
        },
        {
          label: 'Jana 1 (EPUB 3)',
          url: '/biblia-christian-culture/exports/bcc-jana-01-pl-czytelnicze-v0.1.0.epub',
          format: 'EPUB',
          profile: 'czytelnicze',
          bytes: 0
        },
        {
          label: 'Jana 1 (TXT do odsłuchu)',
          url: '/biblia-christian-culture/exports/bcc-jana-01-pl-czytelnicze-v0.1.0.txt',
          format: 'TXT',
          profile: 'czytelnicze',
          bytes: 0
        }
      ];
  const wspieramUrl = `/wspieramto?campaign=bcc_launch&book=${encodeURIComponent(bookId)}&chapter=${encodeURIComponent(String(chapterNum || 0))}&edition=bcc-pl`;
  const canonicalShareUrl = `${CANON_BASE}/${slug === 'projekt' ? '' : chapterNum ? `${slug}/${chapterNum}/` : `${slug}/`}`;

  return `  <section id="misja" class="bcc-mission-section" aria-labelledby="misja-heading">
    <div class="bcc-wrap">
      <div class="bcc-card" style="padding:clamp(18px,3vw,30px);">
        <p class="bcc-badge" style="margin:0 0 10px;">Współuczestnictwo · Dobrowolna misja</p>
        <h2 id="misja-heading" style="margin:0 0 8px;">Pomóż nieść Słowo dalej</h2>
        <p style="margin:0;color:var(--muted);max-width:68ch;">Pomóż tworzyć kolejne rozdziały i udostępniać Słowo bezpłatnie. Wszystkie formy wsparcia i modlitwy są całkowicie dobrowolne — tekst Pisma Świętego, odsłuch lokalny i pliki do pobrania zawsze pozostają otwarte bez opłat.</p>

        <div class="bcc-mission-grid">
          <article class="bcc-mission-item">
            <div>
              <h3>1. Obejmuję patronat</h3>
              <p>Obejmij opieką modlitewną lub dobrowolnym wsparciem konkretny rozdział, księgę albo cały projekt BCC. Patronat nie daje wpływu na treść przekładu.</p>
            </div>
            <button type="button" class="bcc-btn bcc-btn-accent" id="bccOpenPatronageBtn" data-scope="${esc(bookName)}${chapterNum ? ` ${chapterNum}` : ''}">${ICONS.heart}<span>Wybierz zakres patronatu</span></button>
          </article>

          <article class="bcc-mission-item">
            <div>
              <h3>2. Wspieram TO</h3>
              <p>Przejdź bezpośrednio do systemu wsparcia CC-ONE (Patronite, Zrzutka, przelew, BLIK) z zachowaniem kontekstu księgi bez Twoich danych w adresie.</p>
            </div>
            <a class="bcc-btn bcc-btn-accent" id="bccWspieramToLink" href="${wspieramUrl}">${ICONS.heart}<span>Przejdź do Wspieram TO ↗</span></a>
          </article>

          <article class="bcc-mission-item">
            <div>
              <h3>3. Modlę się</h3>
              <p>Intencja na dziś: o wierność oryginałowi, pokorę tłumaczy i recenzentów oraz otwarte serca czytelników Słowa.</p>
            </div>
            <button type="button" class="bcc-btn" id="bccPrayerBtn">Podejmij intencję modlitwy</button>
          </article>

          <article class="bcc-mission-item">
            <div>
              <h3>4. Podaję dalej / publikuj</h3>
              <p>Udostępnij czysty odnośnik, cytat z numerem wersji albo wygeneruj spokojną kartę cytatu do przekazania bliskim.</p>
            </div>
            <button type="button" class="bcc-btn" id="bccShareOpenBtn" data-share-url="${esc(canonicalShareUrl)}">${ICONS.share}<span>Udostępnij lub pobierz kartę</span></button>
          </article>

          <article class="bcc-mission-item" id="misja-pobieram">
            <div>
              <h3>5. Pobieram (PDF, EPUB, TXT)</h3>
              <p>Wydanie czytelnicze i studyjne z jednego zatwierdzonego źródła danych, bez blokad. Zakres ${esc(verseRange || 'dostępny')}.</p>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;" id="bccExportsQuickList">
              ${scopeFiles
                .slice(0, 4)
                .map((f) => `<a class="bcc-btn" href="${esc(f.url)}" download data-bcc-export-format="${esc(f.format)}">${ICONS.download}<span>${esc(f.label || f.format)}</span></a>`)
                .join('')}
            </div>
          </article>

          <article class="bcc-mission-item">
            <div>
              <h3>6. Słucham</h3>
              <p>Wbudowany lektor w przeglądarce (bez automatycznego startu) oraz przygotowany eksport do aplikacji ElevenReader.</p>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              <button type="button" class="bcc-btn" id="bccMissionListenBtn">${ICONS.sound}<span>Odsłuch i ElevenReader</span></button>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>

  <!-- Modale misyjne: Patronat, Modlitwa, Udostępnianie, ElevenReader -->
  <div class="bcc-modal-backdrop" id="bccPatronageModal" hidden>
    <div class="bcc-modal" role="dialog" aria-modal="true" aria-labelledby="bccPatronTitle">
      <div class="bcc-modal-head">
        <h3 id="bccPatronTitle">Obejmuję patronat BCC</h3>
        <button type="button" class="bcc-btn" data-close-modal="bccPatronageModal">Zamknij</button>
      </div>
      <p style="font-size:0.88rem;color:var(--muted);margin-top:0;">Patronat modlitewny i dobrowolne wsparcie materialne wyraźnie odróżniamy. Zadeklarowanie patronatu nie wpływa na brzmienie przekładu i nie stanowi jeszcze zaksięgowanej wpłaty (stany: <em>deklaracja → oczekuje na potwierdzenie → zweryfikowany → zakończony</em>). Christian Culture jest niezależną inicjatywą chrześcijańską (nie przypisuje sobie formalnego statusu fundacji tam, gdzie nie istnieje wpis KRS).</p>
      <div style="display:grid;gap:10px;margin-top:12px;">
        <label style="font-size:0.88rem;">Zakres patronatu
          <select id="bccPatronScope" class="bcc-select" style="width:100%;margin-top:4px;">
            <option value="chapter">Wybrany rozdział (Ewangelia Jana 1)</option>
            <option value="book">Księga (Ewangelia według Jana)</option>
            <option value="project">Cały projekt Biblia Christian Culture</option>
          </select>
        </label>
        <label style="font-size:0.88rem;">Forma zaangażowania
          <select id="bccPatronKind" class="bcc-select" style="width:100%;margin-top:4px;">
            <option value="prayer">Patronat modlitewny (bezpłatny)</option>
            <option value="financial_once">Wsparcie jednorazowe (Wspieram TO / Zrzutka)</option>
            <option value="financial_recurring">Wsparcie cykliczne (Patronite)</option>
          </select>
        </label>
        <label style="display:flex;gap:8px;align-items:center;font-size:0.88rem;min-height:44px;">
          <input type="checkbox" id="bccPatronAnon" checked />
          <span>Pozostaję anonimowy / bez publikacji nazwiska</span>
        </label>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;">
        <button type="button" class="bcc-btn bcc-btn-accent" id="bccPatronSaveDeclBtn">Zapisz deklarację lokalnie</button>
        <a class="bcc-btn" href="${wspieramUrl}" id="bccPatronGoSupport">Wspieram TO ↗</a>
        <a class="bcc-btn" href="https://patronite.pl/CRISTIANCULTURE" target="_blank" rel="noopener noreferrer" data-bcc-external="patronite">Patronite ↗</a>
        <a class="bcc-btn" href="https://zrzutka.pl/z/ChristianCulture" target="_blank" rel="noopener noreferrer" data-bcc-external="zrzutka">Zrzutka.pl ↗</a>
      </div>
      <p id="bccPatronResult" class="bcc-status-msg" role="status" aria-live="polite"></p>
    </div>
  </div>

  <div class="bcc-modal-backdrop" id="bccPrayerModal" hidden>
    <div class="bcc-modal" role="dialog" aria-modal="true" aria-labelledby="bccPrayerTitle">
      <div class="bcc-modal-head">
        <h3 id="bccPrayerTitle">Intencja modlitewna BCC</h3>
        <button type="button" class="bcc-btn" data-close-modal="bccPrayerModal">Zamknij</button>
      </div>
      <p style="margin-top:0;">Nie trzeba zakładać konta ani zostawiać danych, aby modlić się z nami o przekład Słowa, recenzentów i czytelników Ewangelii Jana.</p>
      <label style="display:flex;gap:8px;align-items:flex-start;font-size:0.88rem;margin:10px 0;">
        <input type="checkbox" id="bccPrayerConsent" />
        <span>Chcę dobrowolnie zapisać lokalne przypomnienie modlitwy wyłącznie w tej przeglądarce (żadne prywatne prośby ani deklaracje religijne nie są wysyłane publicznie ani do analityki reklamowej).</span>
      </label>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
        <button type="button" class="bcc-btn bcc-btn-accent" id="bccPrayerConfirmBtn">Zapisz lokalną pamięć modlitwy</button>
      </div>
      <p id="bccPrayerResult" class="bcc-status-msg" role="status" aria-live="polite"></p>
    </div>
  </div>

  <div class="bcc-modal-backdrop" id="bccShareModal" hidden>
    <div class="bcc-modal" role="dialog" aria-modal="true" aria-labelledby="bccShareTitle">
      <div class="bcc-modal-head">
        <h3 id="bccShareTitle">Podaj Słowo dalej</h3>
        <button type="button" class="bcc-btn" data-close-modal="bccShareModal">Zamknij</button>
      </div>
      <p style="margin-top:0;font-size:0.9rem;color:var(--muted);">Udostępnienie zewnętrzne zawiera wersję oraz oznaczenie statusu przekładu. Publikacje na prywatnych profilach wymagają Twojej świadomej akcji.</p>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
        <button type="button" class="bcc-btn bcc-btn-accent" id="bccNativeShareBtn">Udostępnij przez system</button>
        <button type="button" class="bcc-btn" id="bccCopyShareLinkBtn">Kopiuj link + cytat</button>
        <button type="button" class="bcc-btn" id="bccGenQuoteCardBtn">Wygeneruj kartę cytatu PNG</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <a class="bcc-btn" href="/mess" data-bcc-share-chan="lumi_messenger">Lumi Messenger</a>
        <a class="bcc-btn" id="bccShareWaLink" href="https://wa.me/?text=" target="_blank" rel="noopener noreferrer" data-bcc-share-chan="whatsapp">WhatsApp ↗</a>
        <a class="bcc-btn" id="bccShareFbLink" href="https://www.facebook.com/sharer/sharer.php?u=" target="_blank" rel="noopener noreferrer" data-bcc-share-chan="facebook">Facebook ↗</a>
        <a class="bcc-btn" id="bccShareXLink" href="https://x.com/intent/tweet?text=" target="_blank" rel="noopener noreferrer" data-bcc-share-chan="x">X ↗</a>
      </div>
      <p id="bccShareStatus" class="bcc-status-msg" role="status" aria-live="polite"></p>
    </div>
  </div>

  <div class="bcc-modal-backdrop" id="bccElevenModal" hidden>
    <div class="bcc-modal" role="dialog" aria-modal="true" aria-labelledby="bccElevenTitle">
      <div class="bcc-modal-head">
        <h3 id="bccElevenTitle">Słuchaj w ElevenReader</h3>
        <button type="button" class="bcc-btn" data-close-modal="bccElevenModal">Zamknij</button>
      </div>
      <p style="margin-top:0;font-size:0.9rem;color:var(--muted);">ElevenReader (Android, iOS, WWW) nie udostępnia publicznego deep-linku automatycznie importującego plik z zewnątrz. Najpewniejsza ścieżka zależy od urządzenia:</p>
      <ol style="font-size:0.88rem;line-height:1.6;padding-left:1.3em;">
        <li><strong>Android / iOS:</strong> użyj „Udostępnij plik EPUB / tekst” i wybierz aplikację ElevenReader albo pobierz plik EPUB i otwórz go w ElevenReader.</li>
        <li><strong>WWW (elevenreader.io):</strong> skopiuj czysty adres rozdziału lub pobierz plik EPUB/TXT i użyj w ElevenReader opcji „Paste a link” / importu pliku.</li>
      </ol>
      <p style="font-size:0.82rem;color:var(--muted);">Dostępność bezpłatnych godzin w aplikacji ElevenReader podlega limitom jej dostawcy; niezależny odsłuch TXT oraz lektor systemowy pozostają zawsze bezpłatne.</p>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">
        <button type="button" class="bcc-btn bcc-btn-accent" id="bccElevenShareEpubBtn">Udostępnij EPUB / link</button>
        <button type="button" class="bcc-btn" id="bccElevenCopyTextUrlBtn">Kopiuj adres czystego tekstu</button>
        <a class="bcc-btn" href="/biblia-christian-culture/exports/bcc-jana-01-pl-czytelnicze-v0.1.0.epub" download>Pobierz EPUB</a>
        <a class="bcc-btn" href="https://elevenreader.io/" target="_blank" rel="noopener noreferrer">Otwórz ElevenReader ↗</a>
      </div>
      <p id="bccElevenStatus" class="bcc-status-msg" role="status" aria-live="polite"></p>
    </div>
  </div>`;
}

function buildLandingPage({ booksCatalog, chapters, manifestFiles, robots }) {
  const otBooks = booksCatalog.books.filter((b) => b.testament === 'ot');
  const ntBooks = booksCatalog.books.filter((b) => b.testament === 'nt');
  const publishedChapters = chapters.filter(isEligibleForPublicIndex);
  const draftVerses = chapters.reduce((s, c) => s + (c.status === 'draft' ? c.verses.length : 0), 0);
  const publishedVerses = publishedChapters.reduce((s, c) => s + c.verses.length, 0);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: 'Biblia Christian Culture (BCC)',
    alternateName: 'List miłości. Słowo prawdy. Wezwanie do życia.',
    inLanguage: 'pl',
    url: `${CANON_BASE}/`,
    publisher: { '@type': 'Organization', name: 'Christian Culture', url: ORIGIN },
    description: 'Osobisty przekład Pisma Świętego z języków oryginalnych.'
  };

  return `${renderHead({
    title: 'Biblia Christian Culture (BCC) — Osobisty przekład Pisma Świętego',
    description: 'List miłości. Słowo prawdy. Wezwanie do życia. Osobisty przekład Pisma Świętego z hebrajskiego, aramejskiego i greki.',
    canonicalPath: '/',
    robots,
    jsonLd
  })}
<body>
${renderHeader('/biblia-christian-culture/')}
  <main id="main-content">
    <section class="bcc-hero" aria-labelledby="bcc-hero-title">
      <div class="bcc-wrap">
        <p class="bcc-hero-kicker">Christian Culture · Nowy polski przekład</p>
        <h1 id="bcc-hero-title">Biblia Christian Culture</h1>
        <p class="bcc-hero-subtitle">List miłości. Słowo prawdy. Wezwanie do życia.</p>
        <p class="bcc-hero-caption">Osobisty przekład Pisma Świętego z języków oryginalnych. Czułość Ojcowskiego serca. Ostrość obosiecznego miecza. Wierność oryginałowi.</p>
        <div class="bcc-hero-actions">
          <a class="bcc-btn bcc-btn-hero" href="/biblia-christian-culture/jana/1/">${ICONS.book}<span>Otwórz Ewangelię Jana</span></a>
          <a class="bcc-btn bcc-btn-ghost" href="/biblia-christian-culture/jana/1/" id="bccContinueLink" hidden>Kontynuuj ostatni rozdział</a>
          <a class="bcc-btn bcc-btn-ghost" href="/biblia-christian-culture/metodologia/">Metodologia przekładu</a>
        </div>
        <div class="bcc-status-strip">
          <span>Publikacja zatwierdzona: <strong>${publishedVerses}</strong> / 31 102 wersetów · <strong>${publishedChapters.length}</strong> / 1 189 rozdziałów</span>
          <span>Podgląd roboczy (bez recenzji): <strong>${draftVerses}</strong> wersetów (J 1:1–5)</span>
          <span>Księgi w kanonie: <strong>66</strong></span>
        </div>
      </div>
    </section>

    <section class="bcc-section" aria-labelledby="manifest-title">
      <div class="bcc-wrap">
        <div class="bcc-draft-banner">
          <strong>Status etapu roboczego:</strong> Publikujemy wyłącznie sprawdzone fragmenty krok po kroku. Pierwszym przygotowywanym tekstem jest <em>Ewangelia według Jana 1:1–5</em> — wyraźnie oznaczona jako propozycja robocza do weryfikacji recenzentów i akceptacji L0.
        </div>
        <h2 id="manifest-title">Po co powstaje ten przekład</h2>
        <p style="max-width:66ch;">Chcemy umożliwić czytelnikowi spotkanie ze Słowem jako listem miłości Ojca do córki i syna: miłości czułej, ale nie pobłażliwej; bliskiej, lecz świętej; pocieszającej, lecz również ostrzegającej, korygującej i wzywającej do decyzji.</p>
        <p style="max-width:66ch;color:var(--muted);">Kiedy Słowo przytula — niech przytula. Kiedy ostrzega — niech ostrzega. Kiedy tnie — niech tnie. Kiedy uzdrawia — niech uzdrawia. Narracja, poezja, proroctwo, prawo i argumentacja zachowują własny charakter bez wygładzania ponad oryginał.</p>
      </div>
    </section>

    <section class="bcc-section" aria-labelledby="canon-title">
      <div class="bcc-wrap">
        <h2 id="canon-title">Spis 66 ksiąg</h2>
        <p style="color:var(--muted);margin-top:0;">Pierwszą otwieraną księgą jest Ewangelia według Jana. Pozostałe 65 ksiąg znajduje się na ścieżce przygotowań redakcyjnych.</p>

        <h3 style="margin-top:24px;">Nowy Testament (27 ksiąg)</h3>
        <div class="bcc-books-grid">
          ${ntBooks
            .map((b) => {
              const ready = b.bookId === 'JHN';
              if (ready) {
                return `<a class="bcc-book-tile is-active" href="/biblia-christian-culture/jana/"><strong>${esc(b.name)}</strong><span>W przygotowaniu · podgląd J 1:1–5 (${b.chapterCount} rozdz.)</span></a>`;
              }
              return `<div class="bcc-book-tile is-planned"><strong>${esc(b.name)}</strong><span>Planowana (${b.chapterCount} rozdz.)</span></div>`;
            })
            .join('\n          ')}
        </div>

        <h3 style="margin-top:28px;">Stary Testament (39 ksiąg)</h3>
        <div class="bcc-books-grid">
          ${otBooks
            .map((b) => `<div class="bcc-book-tile is-planned"><strong>${esc(b.name)}</strong><span>Planowana (${b.chapterCount} rozdz.)</span></div>`)
            .join('\n          ')}
        </div>
      </div>
    </section>

${renderMissionSection({
  bookName: 'Biblia Christian Culture',
  bookId: 'JHN',
  slug: 'jana',
  chapterNum: 1,
  verseRange: 'J 1:1–5 (podgląd roboczy)',
  manifestFiles
})}
  </main>
${renderFooter()}
</body>
</html>\n`;
}

function buildJohnBookPage({ jhnBook, jhn1, manifestFiles, robots }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: 'Ewangelia według Jana — Biblia Christian Culture (BCC)',
    inLanguage: 'pl',
    url: `${CANON_BASE}/jana/`,
    bookEdition: `Robocza v${jhn1.revision}`,
    isAccessibleForFree: true
  };

  const chapterChips = [];
  for (let i = 1; i <= jhnBook.chapterCount; i++) {
    if (i === 1) {
      chapterChips.push(
        `<a class="bcc-chapter-chip is-ready" href="/biblia-christian-culture/jana/1/"><span>Rozdział 1</span><small>Roboczy 1:1–5</small></a>`
      );
    } else {
      chapterChips.push(
        `<div class="bcc-chapter-chip" aria-disabled="true"><span>Rozdział ${i}</span><small>W przygotowaniu</small></div>`
      );
    }
  }

  return `${renderHead({
    title: 'Ewangelia według Jana — Biblia Christian Culture (BCC)',
    description: 'Opis księgi, status przekładu, spis rozdziałów oraz eksport dostępnego zakresu Ewangelii według Jana w Biblii Christian Culture.',
    canonicalPath: '/jana/',
    robots,
    jsonLd
  })}
<body>
${renderHeader('/biblia-christian-culture/jana/')}
  <main id="main-content">
    <div class="bcc-wrap">
      <nav class="bcc-breadcrumbs" aria-label="Ścieżka nawigacji">
        <a href="/biblia-christian-culture/">Biblia Christian Culture</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Ewangelia według Jana</span>
      </nav>
    </div>

    <section class="bcc-hero" aria-labelledby="jhn-hero-title">
      <div class="bcc-wrap">
        <p class="bcc-hero-kicker">Nowy Testament · Pierwsza księga projektu</p>
        <h1 id="jhn-hero-title">Ewangelia według Jana</h1>
        <p class="bcc-hero-subtitle">Zakres dostępny w podglądzie roboczym: rozdział 1, wersety 1–5 z 21 rozdziałów.</p>
        <p class="bcc-hero-caption">Dalsze wersety rozdziału 1 oraz rozdziały 2–21 znajdują się w przygotowaniu i nie są generowane automatycznie ani indeksowane przed zatwierdzeniem.</p>
        <div class="bcc-hero-actions">
          <a class="bcc-btn bcc-btn-hero" href="/biblia-christian-culture/jana/1/">${ICONS.book}<span>Czytaj Jana 1 (wersety 1–5)</span></a>
          <a class="bcc-btn bcc-btn-ghost" href="/biblia-christian-culture/jana/1/tekst/">Czysty HTML do czytników</a>
        </div>
      </div>
    </section>

    <section class="bcc-section" aria-labelledby="jhn-chapters-title">
      <div class="bcc-wrap">
        <div class="bcc-draft-banner">
          <strong>Status księgi:</strong> Zakres dostępny w podglądzie to <strong>1:1–5 z 21 rozdziałów</strong> (wersja robocza <code>v${esc(jhn1.revision)}</code>, bez niezależnej recenzji). Nie stanowi pełnej księgi.
        </div>
        <h2 id="jhn-chapters-title">Rozdziały Ewangelii Jana (21)</h2>
        <div class="bcc-chapters-grid">
          ${chapterChips.join('\n          ')}
        </div>
      </div>
    </section>

${renderMissionSection({
  bookName: 'Ewangelia według Jana',
  bookId: 'JHN',
  slug: 'jana',
  chapterNum: 1,
  verseRange: 'Jana 1:1–5 (zakres 1 z 21 rozdziałów)',
  manifestFiles
})}
  </main>
${renderFooter()}
</body>
</html>\n`;
}

function buildJohnChapter1Page({ jhn1, manifestFiles, robots }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: 'Ewangelia według Jana 1 (wersety 1–5) — Biblia Christian Culture',
    inLanguage: 'pl',
    version: jhn1.revision,
    url: `${CANON_BASE}/jana/1/`,
    isAccessibleForFree: true
  };

  const origById = new Map(jhn1.originalLayer.map((o) => [o.id, o]));
  const studyById = new Map(jhn1.studyNotes.map((s) => [s.id, s]));
  const varById = new Map(jhn1.variants.map((v) => [v.id, v]));

  const versesHtml = jhn1.verses
    .map((v) => {
      return `<div class="bcc-verse" id="w${v.number}" tabindex="0" role="button" aria-label="Werset ${v.number}: otwórz opcje wersetu" data-verse-id="${esc(v.id)}" data-verse-num="${v.number}" data-verse-text="${esc(v.text)}"><span class="bcc-verse-num">${v.number}</span><span class="bcc-verse-text">${esc(v.text)}</span><span class="bcc-verse-marker" data-verse-badge="${esc(v.id)}"></span></div>`;
    })
    .join('\n          ');

  const originalHtml = jhn1.verses
    .map((v) => {
      const o = origById.get(v.sourceRefs[0]);
      if (!o) return '';
      return `<article class="bcc-card">
        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <strong>J 1,${v.number}</strong>
          <span class="bcc-badge">${esc(o.verificationStatus)}</span>
        </div>
        <p class="bcc-greek" lang="grc" dir="ltr" style="margin:0 0 8px;">${esc(o.greekFocus)}</p>
        <p style="margin:0 0 6px;color:var(--accent);font-size:0.92rem;"><em>${esc(o.transliteration)}</em></p>
        <p style="margin:0;color:var(--ink-soft);font-size:0.94rem;"><strong>Glos dosłowny:</strong> ${esc(o.literalGloss)}</p>
      </article>`;
    })
    .join('\n          ');

  const studyHtml = `
    <p class="bcc-status-msg" style="margin-bottom:14px;">Warstwa badawcza i warianty są wyraźnie oddzielone od tekstu przekładu. Każde hasło wymaga końcowej weryfikacji filologicznej i polonistycznej.</p>
    ${jhn1.studyNotes
      .map(
        (s) => `<article class="bcc-card">
        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <h3 style="margin:0;" lang="grc">${esc(s.term)}</h3>
          <span class="bcc-badge">${esc(s.status)}</span>
        </div>
        <p style="margin:0 0 6px;">${esc(s.summary)}</p>
        <p style="margin:0;font-size:0.84rem;color:var(--muted);">Odniesienia: ${esc(s.verseRefs.join(', '))}</p>
      </article>`
      )
      .join('\n    ')}
    <h3>Warianty i uwagi tekstualne</h3>
    ${jhn1.variants
      .map(
        (va) => `<article class="bcc-card">
        <h4 style="margin:0 0 6px;">${esc(va.title)}</h4>
        <p style="margin:0;">${esc(va.note)}</p>
      </article>`
      )
      .join('\n    ')}`;

  const personalHtml = `
    <p class="bcc-status-msg" style="margin-bottom:14px;">Komentarz osobisty, pytanie do refleksji i modlitwa nigdy nie udają natchnionego tekstu biblijnego.</p>
    ${jhn1.reflections
      .map(
        (r) => `<article class="bcc-card">
        <span class="bcc-badge" style="margin-bottom:10px;">${esc(r.label)}</span>
        <h3 style="margin:0 0 10px;">${esc(r.question)}</h3>
        <p style="margin:0 0 10px;">${esc(r.guidance)}</p>
        <blockquote style="margin:12px 0 0;padding-left:14px;border-left:2px solid var(--accent-border);color:var(--muted);"><em>Modlitwa:</em> ${esc(r.prayerFocus)}</blockquote>
      </article>`
      )
      .join('\n    ')}`;

  return `${renderHead({
    title: 'Ewangelia według Jana 1 (wersety 1–5) — Biblia Christian Culture',
    description: 'Czytnik Ewangelii według Jana 1:1–5 w przekładzie Biblia Christian Culture: warstwy Oryginał, Głębia i Osobiście, odsłuch oraz eksport PDF/EPUB/TXT.',
    canonicalPath: '/jana/1/',
    robots,
    jsonLd
  })}
<body>
${renderHeader('/biblia-christian-culture/jana/')}
  <button type="button" class="bcc-btn bcc-btn-accent bcc-focus-exit" id="bccFocusExitBtn">Wyjdź z trybu skupienia</button>

  <main id="main-content">
    <div id="bccReaderRoot"
      data-book-id="JHN"
      data-slug="jana"
      data-chapter="1"
      data-revision="${esc(jhn1.revision)}"
      data-status="${esc(jhn1.status)}"
      data-coverage="${esc(jhn1.coverage)}"
      data-verse-range="1–5 z ${jhn1.expectedVerseCount}">

      <div class="bcc-wrap">
        <nav class="bcc-breadcrumbs" aria-label="Ścieżka nawigacji">
          <a href="/biblia-christian-culture/">Biblia Christian Culture</a>
          <span aria-hidden="true">/</span>
          <a href="/biblia-christian-culture/jana/">Ewangelia według Jana</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Rozdział 1</span>
        </nav>

        <div class="bcc-chapter-top">
          <span class="bcc-badge">Propozycja robocza v${esc(jhn1.revision)} · wersety 1–5 z ${jhn1.expectedVerseCount} · bez niezależnej recenzji</span>
          <a class="bcc-quick-jump" href="#misja">Pomóż nieść Słowo dalej ↓</a>
        </div>
      </div>

      <div class="bcc-reader-bar" id="bccReaderBar" role="region" aria-label="Narzędzia czytelnika">
        <div class="bcc-wrap bcc-reader-bar-inner">
          <div class="bcc-bar-group">
            <label for="bccChapterJump" class="skip-link">Wybierz rozdział</label>
            <select id="bccChapterJump" class="bcc-select" aria-label="Wybierz księgę i rozdział">
              <option value="/biblia-christian-culture/jana/1/" selected>Ewangelia Jana 1 (1–5)</option>
              <option value="/biblia-christian-culture/jana/">Ewangelia Jana — spis 21 rozdziałów</option>
              <option value="/biblia-christian-culture/">Wszystkie 66 ksiąg</option>
            </select>
            <button type="button" class="bcc-btn" id="bccFontDown" aria-label="Zmniejsz rozmiar tekstu">A-</button>
            <button type="button" class="bcc-btn" id="bccFontUp" aria-label="Zwiększ rozmiar tekstu">A+</button>
          </div>

          <div class="bcc-bar-group" role="group" aria-label="Motyw czytnika">
            <button type="button" class="bcc-btn" data-set-theme="paper" aria-pressed="true">Jasny</button>
            <button type="button" class="bcc-btn" data-set-theme="sepia" aria-pressed="false">Sepia</button>
            <button type="button" class="bcc-btn" data-set-theme="night" aria-pressed="false">Ciemny</button>
          </div>

          <div class="bcc-bar-group">
            <button type="button" class="bcc-btn" id="bccAudioToggle" aria-expanded="false" aria-controls="bccAudioBar">${ICONS.sound}<span>Słuchaj</span></button>
            <button type="button" class="bcc-btn" id="bccElevenOpen">ElevenReader</button>
            <a class="bcc-btn" href="#misja-pobieram">${ICONS.download}<span>Pobierz</span></a>
            <button type="button" class="bcc-btn" id="bccFocusToggle" aria-pressed="false">${ICONS.eye}<span>Skupienie</span></button>
          </div>
        </div>
      </div>

      <div class="bcc-reading-wrap">
        <div class="bcc-audio-bar" id="bccAudioBar" hidden>
          <button type="button" class="bcc-btn bcc-btn-accent" id="bccAudioPlayBtn">Odtwórz</button>
          <button type="button" class="bcc-btn" id="bccAudioPauseBtn">Pauza</button>
          <button type="button" class="bcc-btn" id="bccAudioStopBtn">Stop</button>
          <label style="font-size:0.84rem;display:inline-flex;align-items:center;gap:6px;">Tempo
            <select id="bccAudioRate" class="bcc-select">
              <option value="0.85">0.85×</option>
              <option value="0.98" selected>1.0×</option>
              <option value="1.15">1.15×</option>
              <option value="1.3">1.3×</option>
            </select>
          </label>
          <label style="font-size:0.84rem;display:inline-flex;align-items:center;gap:6px;">Głos
            <select id="bccAudioVoice" class="bcc-select" style="max-width:200px;"></select>
          </label>
          <p id="bccAudioStatus" class="bcc-status-msg" style="flex:1 1 100%;" role="status" aria-live="polite">Wybierz „Odtwórz”, aby odsłuchać bieżący zakres od wybranego wersetu. Nigdy nie odtwarzamy automatycznie.</p>
        </div>

        <article class="bcc-reader-paper" aria-labelledby="bcc-ch-title">
          <h1 id="bcc-ch-title">Ewangelia według Jana — Rozdział 1</h1>
          <p class="bcc-chapter-subtitle">Podgląd roboczy wersetów 1–5 (z ${jhn1.expectedVerseCount}) · wydanie ${esc(jhn1.revision)} · <a href="/biblia-christian-culture/jana/1/tekst/" style="color:var(--accent);">czysty HTML</a></p>

          <div class="bcc-layers-tabs" role="tablist" aria-label="Warstwy czytania">
            <button type="button" class="bcc-tab-btn" role="tab" id="tab-przeklad" aria-selected="true" aria-controls="panel-przeklad" data-layer="przeklad">Przekład</button>
            <button type="button" class="bcc-tab-btn" role="tab" id="tab-oryginal" aria-selected="false" aria-controls="panel-oryginal" data-layer="oryginal">Oryginał</button>
            <button type="button" class="bcc-tab-btn" role="tab" id="tab-glebia" aria-selected="false" aria-controls="panel-glebia" data-layer="glebia">Głębia</button>
            <button type="button" class="bcc-tab-btn" role="tab" id="tab-osobiscie" aria-selected="false" aria-controls="panel-osobiscie" data-layer="osobiscie">Osobiście</button>
          </div>

          <section id="panel-przeklad" class="bcc-layer-panel" role="tabpanel" aria-labelledby="tab-przeklad">
            <div class="bcc-scripture-flow">
              ${versesHtml}
            </div>

            <div class="bcc-verse-menu" id="bccVerseMenu" hidden>
              <div class="bcc-verse-menu-head">
                <strong id="bccVerseMenuTitle">J 1,1</strong>
                <button type="button" class="bcc-btn" id="bccVerseMenuClose">Zamknij</button>
              </div>
              <div class="bcc-verse-actions">
                <button type="button" class="bcc-btn bcc-btn-accent" id="bccVerseCopyBtn">Kopiuj z odniesieniem</button>
                <button type="button" class="bcc-btn" id="bccVerseShareBtn">${ICONS.share}<span>Udostępnij</span></button>
                <button type="button" class="bcc-btn" id="bccVerseHighlightBtn">Podkreśl</button>
                <button type="button" class="bcc-btn" id="bccVerseBookmarkBtn">Zakładka</button>
                <button type="button" class="bcc-btn" id="bccVerseNoteToggleBtn">${ICONS.note}<span>Notatka</span></button>
                <button type="button" class="bcc-btn" id="bccVerseListenFromBtn">${ICONS.sound}<span>Czytaj od tego wersetu</span></button>
                <button type="button" class="bcc-btn" id="bccVerseStudyBtn">Przejdź do Głębi</button>
                <a class="bcc-btn" id="bccVerseFeedbackLink" href="/biblia-christian-culture/zglos-uwage/?verse=JHN.1.1&amp;rev=${esc(jhn1.revision)}">Zgłoś uwagę</a>
              </div>
              <div class="bcc-note-editor" id="bccNoteEditor" hidden>
                <label for="bccNoteInput" style="font-size:0.86rem;font-weight:600;display:block;margin-bottom:6px;">Prywatna notatka (zapisywana lokalnie na urządzeniu)</label>
                <textarea id="bccNoteInput" class="bcc-textarea" placeholder="Twoja własna notatka do tego wersetu..."></textarea>
                <div style="display:flex;gap:8px;margin-top:8px;">
                  <button type="button" class="bcc-btn bcc-btn-accent" id="bccNoteSaveBtn">Zapisz notatkę</button>
                  <button type="button" class="bcc-btn" id="bccNoteDeleteBtn">Usuń</button>
                </div>
              </div>
              <p id="bccVerseFeedbackMsg" class="bcc-status-msg" role="status" aria-live="polite"></p>
            </div>

            <div class="bcc-in-prep">
              <strong>Wersety 6–51 rozdziału 1 są w przygotowaniu redakcyjnym.</strong><br />
              Nie uzupełniamy ich automatycznie ani bez weryfikacji redaktora prowadzącego. Możesz <a href="/biblia-christian-culture/wspolpraca/">dołączyć do grona recenzentów i modlących się</a> lub <a href="#misja">wesprzeć dalsze prace</a>.
            </div>
          </section>

          <section id="panel-oryginal" class="bcc-layer-panel" role="tabpanel" aria-labelledby="tab-oryginal" hidden>
            <p class="bcc-status-msg" style="margin-bottom:14px;">Tekst grecki (LTR), transliteracja i glos dosłowny wymagają końcowej weryfikacji wybranej podstawy tekstualnej przez L0.</p>
            ${originalHtml}
          </section>

          <section id="panel-glebia" class="bcc-layer-panel" role="tabpanel" aria-labelledby="tab-glebia" hidden>
            ${studyHtml}
          </section>

          <section id="panel-osobiscie" class="bcc-layer-panel" role="tabpanel" aria-labelledby="tab-osobiscie" hidden>
            ${personalHtml}
          </section>

          <nav class="bcc-chapter-pager" aria-label="Nawigacja rozdziału">
            <a class="bcc-btn" href="/biblia-christian-culture/jana/">← Spis rozdziałów Jana</a>
            <span style="font-size:0.86rem;color:var(--muted);">Rozdział 1 · propozycja robocza 1:1–5</span>
            <span class="bcc-btn" aria-disabled="true" style="opacity:0.55;cursor:default;">Rozdział 2: w przygotowaniu</span>
          </nav>
        </article>
      </div>

${renderMissionSection({
  bookName: 'Ewangelia według Jana',
  bookId: 'JHN',
  slug: 'jana',
  chapterNum: 1,
  verseRange: 'Jana 1:1–5 (zakres 1–5 z 51 wersetów)',
  manifestFiles
})}
    </div>
  </main>
${renderFooter()}
</body>
</html>\n`;
}

function buildJohnChapter1CleanTextPage({ jhn1, robots }) {
  const versesList = jhn1.verses
    .map((v) => `      <li id="w${v.number}" value="${v.number}">${esc(v.text)}</li>`)
    .join('\n');

  return `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Ewangelia według Jana 1:1–5 — czysty tekst | Biblia Christian Culture v${esc(jhn1.revision)}</title>
  <meta name="description" content="Czysty dokument HTML z roboczym zakresem Ewangelii według Jana 1:1–5 w przekładzie Biblia Christian Culture, bez szumu nawigacyjnego." />
  <meta name="robots" content="${esc(robots)}" />
  <link rel="canonical" href="${CANON_BASE}/jana/1/tekst/" />
  <link rel="stylesheet" href="/biblia-christian-culture/assets/fonts/fonts.css" />
  <style>
    body{margin:0 auto;max-width:66ch;padding:28px 20px;background:#F7F5EF;color:#20231F;font-family:"Literata",Georgia,serif;line-height:1.75;font-size:19px;}
    header{border-bottom:1px solid rgba(32,35,31,0.18);padding-bottom:14px;margin-bottom:22px;}
    h1{margin:0 0 8px;font-size:1.75rem;}
    .meta{font-family:"Inter",sans-serif;font-size:0.86rem;color:#585751;margin:0;}
    ol.verses{padding-left:1.4em;margin:0 0 28px;}
    ol.verses li{margin-bottom:0.8em;}
    footer{border-top:1px solid rgba(32,35,31,0.18);padding-top:14px;font-family:"Inter",sans-serif;font-size:0.84rem;color:#585751;}
    a{color:#7A5828;}
  </style>
</head>
<body>
  <header>
    <h1>Ewangelia według Jana — Rozdział 1 (wersety 1–5 z ${jhn1.expectedVerseCount})</h1>
    <p class="meta">Wydanie: <strong>Biblia Christian Culture (BCC)</strong> · Wersja: <code>${esc(jhn1.revision)}</code> · Status: <strong>propozycja robocza (bez niezależnej recenzji)</strong> · Data: ${esc(jhn1.updatedAt)}</p>
    <p class="meta">Czytnik interaktywny: <a href="/biblia-christian-culture/jana/1/">https://polskieradio.cc/biblia-christian-culture/jana/1/</a></p>
  </header>
  <main>
    <ol class="verses">
${versesList}
    </ol>
    <p class="meta">Wersety 6–51 znajdują się w przygotowaniu redakcyjnym.</p>
  </main>
  <footer>
    <p>Źródło kanoniczne: https://polskieradio.cc/biblia-christian-culture/jana/1/ · Status podstawy tekstualnej i atrybucji: <a href="/biblia-christian-culture/NOTICE">NOTICE</a>.</p>
  </footer>
</body>
</html>\n`;
}

function buildMethodologyPage({ sources, robots }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Metodologia i konstytucja translatorska — Biblia Christian Culture',
    url: `${CANON_BASE}/metodologia/`
  };

  return `${renderHead({
    title: 'Metodologia przekładu — Biblia Christian Culture (BCC)',
    description: 'Zasady translatorskie, proces redakcyjny, przykład metodologiczny Ap 3:15–16 oraz kandydaci podstaw tekstualnych i licencje.',
    canonicalPath: '/metodologia/',
    robots,
    jsonLd
  })}
<body>
${renderHeader('/biblia-christian-culture/metodologia/')}
  <main id="main-content" class="bcc-wrap" style="padding-bottom:44px;">
    <nav class="bcc-breadcrumbs" aria-label="Ścieżka nawigacji">
      <a href="/biblia-christian-culture/">Biblia Christian Culture</a>
      <span aria-hidden="true">/</span>
      <span aria-current="page">Metodologia</span>
    </nav>
    <h1>Konstytucja translatorska i warsztat BCC</h1>
    <p style="max-width:68ch;">Przekład powstaje z języków oryginalnych (hebrajski, aramejski, grecki) bez przerabiania cudzych polskich tłumaczeń i bez dopisywania własnych interpretacji w tekst natchniony.</p>

    <section class="bcc-card">
      <h2>Kolejność pracy nad każdym fragmentem</h2>
      <p>Tekst źródłowy → analiza morfologiczna i składniowa → znaczenie w kontekście i etymologia → warianty rękopiśmienne → przekład dosłowny → propozycja BCC → kontrola semantyczna i emocjonalna → niezależna recenzja → zatwierdzenie L0 → publikacja z wersją i dziennikiem zmian.</p>
    </section>

    <section class="bcc-card">
      <span class="bcc-badge" style="margin-bottom:8px;">Przykład metodologiczny · wymaga recenzji · nie jest opublikowanym rozdziałem</span>
      <h2>Apokalipsa Jana 3:15–16 (zachowanie rejestru oryginału)</h2>
      <p>Greckie <span class="bcc-greek" lang="grc">μέλλω σε ἐμέσαι</span> (czasownik <em>ἐμέω</em>) oznacza bliskość zwymiotowania — nie jest to łagodne „splunięcie”.</p>
      <blockquote style="margin:12px 0;padding-left:14px;border-left:2px solid var(--accent-border);">„Znam twoje czyny. Nie jesteś ani zimny, ani gorący. Obyś był zimny albo gorący! Lecz ponieważ jesteś letni, ani gorący, ani zimny, jestem bliski tego, by zwymiotować cię z moich ust.”</blockquote>
      <p style="margin-bottom:0;font-size:0.9rem;color:var(--muted);">Zestawiane w studium z Ap 3:19: miłość, napomnienie i wezwanie do nawrócenia, bez dopisywania komentarza do samego tekstu wersetu.</p>
    </section>

    <section class="bcc-card">
      <h2>Kandydaci podstaw tekstualnych i licencje (do wyboru L0)</h2>
      <div class="bcc-table-wrap">
        <table class="bcc-table">
          <thead>
            <tr><th>Źródło</th><th>Zakres</th><th>Licencja i warunki</th><th>Status L0</th></tr>
          </thead>
          <tbody>
            ${sources.candidateBases
              .map(
                (s) =>
                  `<tr><td><strong>${esc(s.name)}</strong></td><td>${esc(s.scope)}</td><td>${esc(s.license)} — ${esc(s.redistributionWebPdfEpub)}</td><td>${esc(s.l0SelectionStatus)}</td></tr>`
              )
              .join('\n            ')}
          </tbody>
        </table>
      </div>
    </section>
  </main>
${renderFooter()}
</body>
</html>\n`;
}

function buildProgressPage({ booksCatalog, chapters, robots }) {
  const publishedChapters = chapters.filter(isEligibleForPublicIndex);
  const draftVerses = chapters.reduce((s, c) => s + (c.status !== 'published' ? c.verses.length : 0), 0);
  const pubVerses = publishedChapters.reduce((s, c) => s + c.verses.length, 0);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Postępy prac — Biblia Christian Culture',
    url: `${CANON_BASE}/postepy/`
  };

  return `${renderHead({
    title: 'Postępy projektu — Biblia Christian Culture (BCC)',
    description: 'Rzeczywisty postęp przekładu Biblia Christian Culture: osobno wersety zatwierdzone, podgląd roboczy oraz księgi kanonu.',
    canonicalPath: '/postepy/',
    robots,
    jsonLd
  })}
<body>
${renderHeader('/biblia-christian-culture/postepy/')}
  <main id="main-content" class="bcc-wrap" style="padding-bottom:44px;">
    <nav class="bcc-breadcrumbs" aria-label="Ścieżka nawigacji">
      <a href="/biblia-christian-culture/">Biblia Christian Culture</a>
      <span aria-hidden="true">/</span>
      <span aria-current="page">Postępy</span>
    </nav>
    <h1>Postępy przekładu</h1>
    <p style="max-width:66ch;">Liczby podajemy uczciwie i rozdzielamy stan zatwierdzony od podglądu roboczego. Fragment J 1:1–5 nie jest liczony jako ukończony rozdział.</p>

    <div class="bcc-mission-grid">
      <div class="bcc-card">
        <h3>Opublikowane wersety (L0)</h3>
        <p style="font-size:2rem;margin:0;font-family:'Literata',serif;color:var(--accent);">${pubVerses} / ${booksCatalog.totalExpectedVerses}</p>
        <p style="margin:6px 0 0;font-size:0.86rem;color:var(--muted);">Zatwierdzone rozdziały: ${publishedChapters.length} / ${booksCatalog.totalChapters}</p>
      </div>
      <div class="bcc-card">
        <h3>Podgląd roboczy (bez recenzji)</h3>
        <p style="font-size:2rem;margin:0;font-family:'Literata',serif;">${draftVerses}</p>
        <p style="margin:6px 0 0;font-size:0.86rem;color:var(--muted);">Ewangelia Jana 1:1–5 (5 z 51 wersetów rozdziału)</p>
      </div>
      <div class="bcc-card">
        <h3>Księgi w kanonie</h3>
        <p style="font-size:2rem;margin:0;font-family:'Literata',serif;">66</p>
        <p style="margin:6px 0 0;font-size:0.86rem;color:var(--muted);">27 NT (1 w pracach) · 39 ST (planowane)</p>
      </div>
    </div>
  </main>
${renderFooter()}
</body>
</html>\n`;
}

function buildChangelogPage({ changelog, robots }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Historia zmian — Biblia Christian Culture',
    url: `${CANON_BASE}/historia-zmian/`
  };

  return `${renderHead({
    title: 'Historia zmian i decyzji — Biblia Christian Culture (BCC)',
    description: 'Rejestr wersji, korekt redakcyjnych, statusów recenzji i decyzji w Biblii Christian Culture.',
    canonicalPath: '/historia-zmian/',
    robots,
    jsonLd
  })}
<body>
${renderHeader('/biblia-christian-culture/historia-zmian/')}
  <main id="main-content" class="bcc-wrap" style="padding-bottom:44px;">
    <nav class="bcc-breadcrumbs" aria-label="Ścieżka nawigacji">
      <a href="/biblia-christian-culture/">Biblia Christian Culture</a>
      <span aria-hidden="true">/</span>
      <span aria-current="page">Historia zmian</span>
    </nav>
    <h1>Historia zmian i decyzji redakcyjnych</h1>
    <p style="max-width:66ch;color:var(--muted);">Każda zmiana brzmienia zachowuje poprzednią wersję, uzasadnienie, datę i niezależny status recenzji. Dostępne jest wycofanie wersji (rollback).</p>
    ${changelog.entries
      .map(
        (e) => `<article class="bcc-card">
        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <strong>${esc(e.revision)} · ${esc(e.date)}</strong>
          <span class="bcc-badge">${esc(e.status)} / recenzja: ${esc(e.reviewStatus)}</span>
        </div>
        <p style="margin:0 0 6px;"><strong>Zakres:</strong> ${esc(e.scope)}</p>
        <p style="margin:0 0 6px;"><strong>Zapis:</strong> ${esc(e.newReading)}</p>
        <p style="margin:0;color:var(--muted);font-size:0.9rem;">${esc(e.reason)}</p>
      </article>`
      )
      .join('\n    ')}
  </main>
${renderFooter()}
</body>
</html>\n`;
}

function buildCollaborationPage({ robots }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Współpraca — Biblia Christian Culture',
    url: `${CANON_BASE}/wspolpraca/`
  };

  return `${renderHead({
    title: 'Współpraca i recenzenci — Biblia Christian Culture (BCC)',
    description: 'Zaproszenie do niezależnej recenzji greki, hebrajskiego, aramejskiego, polszczyzny oraz wsparcia modlitewnego i patronackiego BCC.',
    canonicalPath: '/wspolpraca/',
    robots,
    jsonLd
  })}
<body>
${renderHeader('/biblia-christian-culture/wspolpraca/')}
  <main id="main-content" class="bcc-wrap" style="padding-bottom:44px;">
    <nav class="bcc-breadcrumbs" aria-label="Ścieżka nawigacji">
      <a href="/biblia-christian-culture/">Biblia Christian Culture</a>
      <span aria-hidden="true">/</span>
      <span aria-current="page">Współpraca</span>
    </nav>
    <h1>Współpraca merytoryczna i recenzja</h1>
    <p style="max-width:66ch;">Projekt szuka niezależnych recenzentów języków biblijnych (greka koine, hebrajski, aramejski) oraz redaktorów polszczyzny. AI służy wyłącznie jako narzędzie pomocnicze warsztatu i nie zastępuje recenzentów ani decyzji redaktora prowadzącego.</p>
    <div class="bcc-card">
      <h2>Jak dołączyć</h2>
      <p>Prześlij zgłoszenie przez formularz uwag i propozycji współpracy (z podaniem zakresu: filologia klasyczna/biblijna, korekta polszczyzny lub weryfikacja źródeł) albo skontaktuj się przez oficjalne kanały Christian Culture.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a class="bcc-btn bcc-btn-accent" href="/biblia-christian-culture/zglos-uwage/">Zgłoś gotowość recenzji / uwagę</a>
        <a class="bcc-btn" href="/wspieramto?campaign=bcc_launch&amp;edition=bcc-pl">Wspieram TO</a>
      </div>
    </div>
  </main>
${renderFooter()}
</body>
</html>\n`;
}

function buildFeedbackPage({ robots }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Zgłoś uwagę — Biblia Christian Culture',
    url: `${CANON_BASE}/zglos-uwage/`
  };

  return `${renderHead({
    title: 'Zgłoś uwagę do przekładu — Biblia Christian Culture (BCC)',
    description: 'Formularz merytorycznego zgłaszania uwag filologicznych, językowych i technicznych do przekładu BCC.',
    canonicalPath: '/zglos-uwage/',
    robots,
    jsonLd
  })}
<body>
${renderHeader('/biblia-christian-culture/zglos-uwage/')}
  <main id="main-content" class="bcc-wrap" style="padding-bottom:44px;">
    <nav class="bcc-breadcrumbs" aria-label="Ścieżka nawigacji">
      <a href="/biblia-christian-culture/">Biblia Christian Culture</a>
      <span aria-hidden="true">/</span>
      <span aria-current="page">Zgłoś uwagę</span>
    </nav>
    <h1>Zgłoś uwagę lub korektę</h1>
    <p style="max-width:66ch;color:var(--muted);">Publiczne uwagi podlegają moderacji redakcyjnej i nigdy nie zmieniają tekstu przekładu bezpośrednio bez przeglądu oraz wpisu w historii zmian.</p>
    <form class="bcc-card" id="bccFeedbackForm" novalidate style="max-width:640px;">
      <div style="display:grid;gap:12px;">
        <label style="font-size:0.9rem;">Odniesienie (księga, rozdział, werset)
          <input type="text" id="bccFbVerse" class="bcc-input" value="JHN.1.1" maxlength="40" required style="margin-top:4px;" />
        </label>
        <label style="font-size:0.9rem;">Wersja dokumentu
          <input type="text" id="bccFbRev" class="bcc-input" value="0.1.0" maxlength="20" required style="margin-top:4px;" />
        </label>
        <label style="font-size:0.9rem;">Kategoria uwagi
          <select id="bccFbCategory" class="bcc-select" style="width:100%;margin-top:4px;">
            <option value="filologia">Znaczenie oryginału / wariant rękopiśmienny</option>
            <option value="polszczyzna">Polszczyzna, rytm, czytelność</option>
            <option value="techniczna">Błąd dostępności / czytnika / eksportu</option>
            <option value="recenzja">Zgłoszenie do zespołu recenzentów</option>
          </select>
        </label>
        <label style="font-size:0.9rem;">Treść uwagi i uzasadnienie
          <textarea id="bccFbBody" class="bcc-textarea" required maxlength="2000" placeholder="Opisz proponowaną uwagę i podstawę..." style="margin-top:4px;"></textarea>
        </label>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="submit" class="bcc-btn bcc-btn-accent">Przygotuj zgłoszenie redakcyjne</button>
        </div>
        <p id="bccFbStatus" class="bcc-status-msg" role="status" aria-live="polite"></p>
      </div>
    </form>
  </main>
${renderFooter()}
</body>
</html>\n`;
}

export function buildBccSite() {
  const val = runBccValidation();
  if (!val.ok) {
    throw new Error('BCC data validation failed:\n' + val.errors.join('\n'));
  }
  const { booksCatalog, sources, changelog, chapters } = loadBccData();
  const manifest = loadExportManifest();
  const manifestFiles = Array.isArray(manifest.files) ? manifest.files : [];

  const anyPublished = chapters.some(isEligibleForPublicIndex);
  const robots = anyPublished ? 'index, follow' : 'noindex, nofollow';

  const jhnBook = booksCatalog.books.find((b) => b.bookId === 'JHN');
  const jhn1 = chapters.find((c) => c.bookId === 'JHN' && c.chapter === 1);
  if (!jhnBook || !jhn1) {
    throw new Error('Missing canonical JHN book or JHN chapter 1 data');
  }

  writeOut('index.html', buildLandingPage({ booksCatalog, chapters, manifestFiles, robots }));
  writeOut('jana/index.html', buildJohnBookPage({ jhnBook, jhn1, manifestFiles, robots }));
  writeOut('jana/1/index.html', buildJohnChapter1Page({ jhn1, manifestFiles, robots }));
  writeOut('jana/1/tekst/index.html', buildJohnChapter1CleanTextPage({ jhn1, robots }));
  writeOut('metodologia/index.html', buildMethodologyPage({ sources, robots }));
  writeOut('postepy/index.html', buildProgressPage({ booksCatalog, chapters, robots }));
  writeOut('historia-zmian/index.html', buildChangelogPage({ changelog, robots }));
  writeOut('wspolpraca/index.html', buildCollaborationPage({ robots }));
  writeOut('zglos-uwage/index.html', buildFeedbackPage({ robots }));

  return {
    ok: true,
    robots,
    pagesBuilt: 9,
    revision: jhn1.revision
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const res = buildBccSite();
  console.log(JSON.stringify(res, null, 2));
}
