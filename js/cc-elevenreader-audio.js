/**
 * Christian Culture — Integracja ElevenReader (Audiobooki za darmo 0 zł)
 * Automatycznie dodaje przycisk „🎧 Słuchaj w ElevenReader” przy książkach (EPUB/PDF),
 * obsługuje bezpośrednie udostępnianie do aplikacji (Android/iOS Web Share API),
 * kopiowanie linku 1 kliknięciem, otwieranie ElevenReader (Google Play / Web) oraz śledzenie GA4.
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || window.__ccElevenReaderInit) return;
  window.__ccElevenReaderInit = true;

  var GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=com.elevenlabs.reader';
  var WEB_APP_URL = 'https://elevenreader.io';
  var ORIGIN = 'https://polskieradio.cc';

  var BOOKS = [
    {
      slug: 'jak-sie-narobic-i-nie-zarobic',
      title: 'Jak się narobić i nie zarobić?',
      author: 'Cezary Rogowski',
      epub: '/assets/jak-sie-narobic-i-nie-zarobic.epub',
      pdf: '/assets/jak-sie-narobic-i-nie-zarobic.pdf',
      match: /jak-sie-narobic-i-nie-zarobic/i
    },
    {
      slug: 'jak-znalezc-czas-na-wszystko',
      title: 'Jak znaleźć czas na wszystko?',
      author: 'Cezary Rogowski',
      epub: '/assets/jak-znalezc-czas-na-wszystko.epub',
      pdf: '/assets/jak-znalezc-czas-na-wszystko.pdf',
      match: /jak-znalezc-czas-na-wszystko/i
    },
    {
      slug: 'pokonac-goliata',
      title: 'Pokonać Goliata',
      author: 'Cezary Rogowski',
      pdf: '/assets/Pokonac_Goliata_Nowe_Wydanie_2026_PREMIUM.pdf',
      match: /pokonac[_-]goliata/i
    },
    {
      slug: 'kod-zrodlowy',
      title: 'Kod Źródłowy Duszy',
      author: 'Cezary Rogowski',
      pdf: '/assets/kod-zrodlowy.pdf',
      match: /kod-zrodlowy|\/kod(\.html|\/|$)/i
    },
    {
      slug: 'u-boku-diabla',
      title: 'U Boku Diabła',
      author: 'Cezary Rogowski',
      pdf: '/assets/u-boku-diabla.pdf',
      match: /u-boku-diabla/i
    },
    {
      slug: 'bog-jest-miloscia',
      title: 'Bóg Jest Miłością',
      author: 'Cezary Rogowski',
      pdf: '/assets/bog-jest-miloscia.pdf',
      match: /bog-jest-miloscia/i
    },
    {
      slug: 'prawda-bez-filtra',
      title: 'Prawda Bez Filtra',
      author: 'Wioletta Rogowska',
      pdf: '/tresci-18plus/prawda-bez-filtra.pdf',
      match: /prawda-bez-filtra/i
    },
    {
      slug: 'pismo-swiete-ubg',
      title: 'Pismo Święte (UBG)',
      author: 'Przekład UBG',
      pdf: '/bible/Pismo_Swiete_UBG.pdf',
      match: /Pismo_Swiete_UBG\.pdf/i
    },
    {
      slug: 'biblia-warszawska',
      title: 'Biblia Warszawska',
      author: 'Przekład BW',
      pdf: '/Biblia_Warszawska_PL.pdf',
      match: /Biblia_Warszawska_PL\.pdf/i
    }
  ];

  function track(eventName, params) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, Object.assign({
          event_category: 'audiobook_elevenreader',
          page_path: window.location.pathname
        }, params || {}));
      }
    } catch (_) {}
  }

  function absUrl(path) {
    if (!path) return ORIGIN;
    if (/^https?:\/\//i.test(path)) return path;
    return ORIGIN + (path.charAt(0) === '/' ? path : '/' + path);
  }

  function findBookByTextOrHref(href) {
    var s = String(href || '');
    for (var i = 0; i < BOOKS.length; i++) {
      if (BOOKS[i].match.test(s)) return BOOKS[i];
    }
    return null;
  }

  function injectStyles() {
    if (document.getElementById('cc-er-styles')) return;
    var st = document.createElement('style');
    st.id = 'cc-er-styles';
    st.textContent = [
      '@keyframes ccErPulse{0%,100%{box-shadow:0 0 0 0 rgba(255,122,0,.62),0 6px 20px rgba(255,122,0,.35)}55%{box-shadow:0 0 0 10px rgba(255,122,0,0),0 8px 24px rgba(255,122,0,.45)}}',
      '@keyframes ccErBell{0%,72%,100%{transform:rotate(0deg) scale(1)}76%{transform:rotate(-16deg) scale(1.12)}80%{transform:rotate(14deg) scale(1.12)}84%{transform:rotate(-12deg) scale(1.08)}88%{transform:rotate(8deg) scale(1.04)}92%{transform:rotate(0deg) scale(1)}}',
      '.cc-er-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 18px;border-radius:999px;border:1.5px solid #FFD08A;background:linear-gradient(135deg,#FF7A00 0%,#E65C00 100%);color:#fff;font-family:inherit;font-size:.9rem;font-weight:800;cursor:pointer;text-decoration:none;transition:background .15s ease,transform .12s ease;line-height:1.2;animation:ccErPulse 2.4s ease-in-out infinite;letter-spacing:.01em}',
      '.cc-er-btn:hover{background:linear-gradient(135deg,#FF8C33 0%,#FF6A00 100%);transform:translateY(-1px)}',
      '.cc-er-btn:active{background:#E66A00;transform:scale(.98)}',
      '.cc-er-icon{display:inline-block;transform-origin:top center;animation:ccErBell 3.2s ease-in-out infinite}',
      '.cc-er-btn--subtle{border-radius:10px;padding:0 14px;font-size:.86rem}',
      '@media (prefers-reduced-motion:reduce){.cc-er-btn,.cc-er-icon{animation:none !important}}',
      '.cc-er-banner{max-width:980px;margin:20px auto;padding:16px 20px;border-radius:16px;background:linear-gradient(135deg,#18181D 0%,#262015 100%);border:1px solid rgba(196,163,90,.45);color:#fff;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;box-sizing:border-box}',
      '.cc-er-banner-copy{flex:1 1 280px}',
      '.cc-er-banner-kicker{font-size:.74rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#E2CC9A;margin:0 0 4px}',
      '.cc-er-banner-title{font-size:1.05rem;font-weight:800;margin:0 0 4px;color:#fff}',
      '.cc-er-banner-desc{font-size:.88rem;line-height:1.45;margin:0;color:rgba(255,255,255,.84)}',
      '.cc-er-backdrop{position:fixed;inset:0;z-index:99999;background:rgba(10,10,14,.72);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px}',
      '.cc-er-modal{width:100%;max-width:480px;background:#fff;color:#171717;border-radius:20px;padding:24px;box-shadow:0 24px 64px rgba(0,0,0,.35);border:1px solid #E8E3D8;position:relative;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}',
      '.cc-er-close{position:absolute;top:12px;right:12px;width:44px;height:44px;border-radius:999px;border:1px solid #E8E3D8;background:#FAF8F4;color:#171717;font-size:1.25rem;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}',
      '.cc-er-close:hover{background:#EFE9DC}',
      '.cc-er-modal h3{margin:0 44px 6px 0;font-size:1.18rem;line-height:1.25}',
      '.cc-er-modal-sub{margin:0 0 16px;font-size:.9rem;color:#555;line-height:1.45}',
      '.cc-er-steps{display:flex;flex-direction:column;gap:10px;margin:0 0 16px}',
      '.cc-er-step{background:#FAF8F4;border:1px solid #E8E3D8;border-radius:12px;padding:12px 14px;font-size:.88rem;line-height:1.45;color:#262626}',
      '.cc-er-step strong{color:#171717}',
      '.cc-er-actions{display:flex;flex-direction:column;gap:10px}',
      '.cc-er-link-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 16px;border-radius:10px;border:1px solid #E8E3D8;background:#FAF8F4;color:#171717;font-size:.9rem;font-weight:700;text-decoration:none;cursor:pointer;width:100%;box-sizing:border-box}',
      '.cc-er-link-btn:hover{border-color:#C4A35A;background:#F3ECE0}',
      '.cc-er-toast{margin-top:10px;font-size:.84rem;font-weight:700;color:#166534;min-height:1.2em;text-align:center}'
    ].join('');
    document.head.appendChild(st);
  }

  function openModal(book) {
    injectStyles();
    var existing = document.getElementById('cc-er-backdrop');
    if (existing) existing.remove();

    var primaryFile = book.epub || book.pdf;
    var primaryUrl = absUrl(primaryFile);
    var formatLabel = book.epub ? 'EPUB (najlepszy do ElevenReader)' : 'PDF';

    var backdrop = document.createElement('div');
    backdrop.id = 'cc-er-backdrop';
    backdrop.className = 'cc-er-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Słuchaj w ElevenReader: ' + book.title);

    var modal = document.createElement('div');
    modal.className = 'cc-er-modal';
    modal.innerHTML =
      '<button type="button" class="cc-er-close" aria-label="Zamknij okno">&times;</button>' +
      '<h3>🎧 ' + book.title + '</h3>' +
      '<p class="cc-er-modal-sub">Słuchaj tej książki jako darmowego audiobooka (0 zł) w aplikacji <strong>ElevenReader</strong> na telefonie lub w przeglądarce.</p>' +
      '<div class="cc-er-steps">' +
        '<div class="cc-er-step"><strong>1. Pobierz plik lub skopiuj link:</strong> pobierz ' + formatLabel + ' albo skopiuj bezpośredni adres książki.</div>' +
        '<div class="cc-er-step"><strong>2. Otwórz w ElevenReader:</strong> wybierz pobrany plik (<em>Otwórz za pomocą → ElevenReader</em>) lub wklej link w aplikacji i włącz lektora.</div>' +
      '</div>' +
      '<div class="cc-er-actions">' +
        (typeof navigator !== 'undefined' && typeof navigator.share === 'function'
          ? '<button type="button" class="cc-er-btn" data-er-action="share">📲 Wyślij bezpośrednio do ElevenReader</button>'
          : '') +
        '<a class="cc-er-btn" href="' + primaryUrl + '" download data-er-action="download">⬇️ Pobierz ' + formatLabel + ' (0 zł)</a>' +
        (book.epub && book.pdf
          ? '<a class="cc-er-link-btn" href="' + absUrl(book.pdf) + '" download data-er-action="download_pdf">📄 Pobierz także wersję PDF</a>'
          : '') +
        '<button type="button" class="cc-er-link-btn" data-er-action="copy">📋 Skopiuj link do wklejenia w ElevenReader</button>' +
        '<a class="cc-er-link-btn" href="' + GOOGLE_PLAY_URL + '" target="_blank" rel="noopener noreferrer" data-er-action="google_play">▶️ Otwórz / Pobierz ElevenReader (Google Play) ↗</a>' +
        '<a class="cc-er-link-btn" href="' + WEB_APP_URL + '" target="_blank" rel="noopener noreferrer" data-er-action="web_app">🌐 Otwórz ElevenReader w przeglądarce ↗</a>' +
      '</div>' +
      '<div class="cc-er-toast" aria-live="polite"></div>';

    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);

    var toast = modal.querySelector('.cc-er-toast');
    var close = function () {
      backdrop.remove();
      document.removeEventListener('keydown', onKey);
    };
    var onKey = function (ev) { if (ev.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    modal.querySelector('.cc-er-close').addEventListener('click', close);
    backdrop.addEventListener('click', function (ev) { if (ev.target === backdrop) close(); });

    var shareBtn = modal.querySelector('[data-er-action="share"]');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        track('elevenreader_open', { book_slug: book.slug, method: 'web_share', file_format: book.epub ? 'epub' : 'pdf' });
        navigator.share({
          title: book.title + ' — Christian Culture',
          text: 'Otwórz w ElevenReader jako darmowy audiobook: ' + book.title,
          url: primaryUrl
        }).catch(function () {});
      });
    }

    var copyBtn = modal.querySelector('[data-er-action="copy"]');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        track('elevenreader_open', { book_slug: book.slug, method: 'copy_link', file_format: book.epub ? 'epub' : 'pdf' });
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(primaryUrl).then(function () {
            toast.textContent = '✅ Link skopiowany! Wklej go w ElevenReader (Dodaj link).';
          }).catch(function () {
            toast.textContent = primaryUrl;
          });
        } else {
          toast.textContent = primaryUrl;
        }
      });
    }

    modal.querySelectorAll('a[data-er-action]').forEach(function (lnk) {
      lnk.addEventListener('click', function () {
        track('elevenreader_open', {
          book_slug: book.slug,
          method: lnk.getAttribute('data-er-action'),
          file_format: book.epub ? 'epub' : 'pdf'
        });
      });
    });
  }

  function launchBook(book) {
    track('elevenreader_open', {
      book_slug: book.slug,
      method: 'button_click',
      file_format: book.epub ? 'epub' : 'pdf'
    });
    openModal(book);
  }

  function createButton(book, subtle) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = subtle ? 'cc-er-btn cc-er-btn--subtle' : 'cc-er-btn';
    btn.setAttribute('data-cc-er-bound', book.slug);
    btn.setAttribute('aria-label', 'Słuchaj ' + book.title + ' jako audiobooka w ElevenReader za darmo');
    btn.innerHTML = '<span class="cc-er-icon" aria-hidden="true">🎧</span><span>Słuchaj (Audiobook 0 zł)</span>';
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      launchBook(book);
    });
    return btn;
  }

  function enhancePage() {
    injectStyles();

    // 1. Karty książek, wyróżniona karta Hero książki, karuzela i sekcje pobrań (/sklep, /ksiazki-autora)
    var links = document.querySelectorAll('a[href]');
    links.forEach(function (a) {
      var href = a.getAttribute('href') || '';
      var isFile = /\.(pdf|epub)(\?|$|#)/i.test(href);
      var book = findBookByTextOrHref(href);
      if (!book) return;
      // Nie dodawaj przycisku w śródtekstowych linkach w akapitach (np. w opisie kroków darowizny)
      if (!isFile && a.closest('p, span, li') && !a.closest('.cc-book-cta-row, .cc-card-actions, .book-actions, .cta-row')) return;
      if (isFile && a.closest('.cc-donation-step')) return;

      var actionWrap = a.closest('.cc-book-cta-row, .cc-card-actions, .book-actions, .book-cta, .actions, .cta-row');
      var card = a.closest('article, .book-card, .cc-digital-card, .cc-book-slide, .cc-featured-book, .book-feature') || actionWrap;
      if (!card) return;
      if (card.querySelector('[data-cc-er-bound="' + book.slug + '"]')) return;

      var host = actionWrap || card.querySelector('.cc-book-cta-row, .cc-card-actions, .book-actions, .book-cta, .actions, .cta-row') || card;
      var isHeroRow = Boolean(host.classList && host.classList.contains('cc-book-cta-row'));
      var btn = createButton(book, !isHeroRow);
      if (isHeroRow && host.children.length >= 1) {
        host.insertBefore(btn, host.children[1]);
      } else {
        host.appendChild(btn);
      }
    });

    // 2. Dedykowana strona pojedynczej książki (np. /jak-sie-narobic-i-nie-zarobic, /pokonac-goliata itd.)
    var currentBook = findBookByTextOrHref(window.location.pathname);
    if (currentBook && !document.getElementById('cc-er-page-banner')) {
      var banner = document.createElement('section');
      banner.id = 'cc-er-page-banner';
      banner.className = 'cc-er-banner';
      banner.setAttribute('aria-label', 'Słuchaj jako audiobooka w ElevenReader');
      banner.innerHTML =
        '<div class="cc-er-banner-copy">' +
          '<p class="cc-er-banner-kicker">🎧 Audiobook za darmo (0 zł) • ElevenReader</p>' +
          '<p class="cc-er-banner-title">Słuchaj „' + currentBook.title + '” jako audiobooka</p>' +
          '<p class="cc-er-banner-desc">Otwórz książkę bezpośrednio w darmowej aplikacji ElevenReader (EPUB/PDF → Audio) i słuchaj w drodze lub w domu.</p>' +
        '</div>';
      banner.appendChild(createButton(currentBook, false));
      var targetHost = document.querySelector('main') || document.body;
      if (targetHost.firstChild) {
        targetHost.insertBefore(banner, targetHost.firstChild);
      } else {
        targetHost.appendChild(banner);
      }
    }
  }

  window.ccElevenReader = {
    open: launchBook,
    books: BOOKS
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhancePage);
  } else {
    enhancePage();
  }
})();
