/* Biblia Christian Culture (BCC) — Czytnik, warstwy, odsłuch, ElevenReader, integracja misyjna i CC-ONE */
(function () {
  'use strict';

  var THEME_KEY = 'bcc_theme_v1';
  var FONT_KEY = 'bcc_font_px_v1';
  var LAST_READ_KEY = 'bcc_last_read_v1';
  var ANNOT_KEY = 'bcc_user_annotations_v1';
  var PATRON_DECL_KEY = 'bcc_patron_declarations_v1';
  var PRAYER_REMINDER_KEY = 'bcc_prayer_reminder_v1';

  var THEMES = ['paper', 'sepia', 'night'];

  function trackBcc(eventName, params) {
    try {
      // Nigdy nie wysyłamy prywatnych notatek, intencji modlitewnych ani danych osobowych.
      var safe = Object.assign({}, params || {});
      delete safe.note;
      delete safe.prayerText;
      delete safe.email;
      delete safe.phone;
      if (typeof window.ccTrack === 'function') {
        window.ccTrack(eventName, safe);
      } else if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, safe);
      }
    } catch (_) {}
  }

  function loadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (_) {
      return false;
    }
  }

  function openModal(id) {
    var backdrop = document.getElementById(id);
    if (!backdrop) return;
    backdrop.hidden = false;
    var firstBtn = backdrop.querySelector('button, a, select, input, textarea');
    if (firstBtn) firstBtn.focus();
  }

  function closeModal(id) {
    var backdrop = document.getElementById(id);
    if (backdrop) backdrop.hidden = true;
  }

  function wireGlobalModals() {
    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeModal(btn.getAttribute('data-close-modal'));
      });
    });

    document.querySelectorAll('.bcc-modal-backdrop').forEach(function (bd) {
      bd.addEventListener('click', function (e) {
        if (e.target === bd) bd.hidden = true;
      });
    });

    var moreBtn = document.getElementById('bccMoreEcosystemBtn');
    if (moreBtn) {
      moreBtn.addEventListener('click', function () {
        openModal('bccEcosystemModal');
        moreBtn.setAttribute('aria-expanded', 'true');
      });
    }

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        document.querySelectorAll('.bcc-modal-backdrop:not([hidden])').forEach(function (bd) {
          bd.hidden = true;
        });
        if (moreBtn) moreBtn.setAttribute('aria-expanded', 'false');
        if (document.body.classList.contains('bcc-focus-mode')) {
          document.body.classList.remove('bcc-focus-mode');
          var ft = document.getElementById('bccFocusToggle');
          if (ft) ft.setAttribute('aria-pressed', 'false');
        }
      }
    });
  }

  function syncThemeButtons(theme) {
    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      var on = btn.getAttribute('data-set-theme') === theme;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function applyTheme(theme) {
    var chosen = THEMES.indexOf(theme) >= 0 ? theme : 'paper';
    document.documentElement.setAttribute('data-theme', chosen);
    try {
      localStorage.setItem(THEME_KEY, chosen);
    } catch (_) {}
    syncThemeButtons(chosen);
  }

  function initThemeAndContinue() {
    var cur = document.documentElement.getAttribute('data-theme') || 'paper';
    syncThemeButtons(cur);

    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyTheme(btn.getAttribute('data-set-theme'));
      });
    });

    var cont = document.getElementById('bccContinueLink');
    if (cont) {
      var saved = loadJson(LAST_READ_KEY, null);
      if (saved && saved.url && saved.label) {
        cont.href = saved.url;
        cont.textContent = 'Kontynuuj: ' + saved.label;
        cont.hidden = false;
      }
    }
  }

  function initIdentityAndOffline() {
    var statusEl = document.getElementById('bccIdentityStatus');
    function updateIdentityUi() {
      if (!statusEl) return;
      var ci = window.CCIdentity;
      if (ci && typeof ci.getSession === 'function') {
        var sess = ci.getSession();
        if (sess && sess.authenticated) {
          statusEl.textContent = 'Zalogowano w Lumina (' + (sess.name || 'Czytelnik') + ') — opcjonalna synchronizacja notatek w tej sesji jest gotowa.';
          return;
        }
      }
      statusEl.innerHTML = 'Czytasz bez logowania (notatki i zakładki pozostają lokalnie w tej przeglądarce). <a href="/lumina-login" style="color:var(--accent);">Zaloguj przez Lumina</a>';
    }
    updateIdentityUi();
    if (window.CCIdentity && typeof window.CCIdentity.onChange === 'function') {
      window.CCIdentity.onChange(updateIdentityUi);
    }

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker
          .register('/biblia-christian-culture/sw.js', { scope: '/biblia-christian-culture/' })
          .catch(function () {});
      });
    }

    var clearBtn = document.getElementById('bccClearOfflineBtn');
    var offMsg = document.getElementById('bccOfflineStatus');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (navigator.serviceWorker && navigator.serviceWorker.controller) {
          navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_BCC_CACHE' });
        }
        if (window.caches) {
          window.caches.keys().then(function (keys) {
            return Promise.all(
              keys.filter(function (k) { return k.indexOf('bcc-platform-') === 0; }).map(function (k) { return window.caches.delete(k); })
            );
          }).then(function () {
            if (offMsg) offMsg.textContent = 'Pamięć offline BCC została wyczyszczona.';
          });
        } else if (offMsg) {
          offMsg.textContent = 'Pamięć lokalna oczyszczona.';
        }
      });
    }
  }

  function initExportsManifest() {
    var quick = document.getElementById('bccExportsQuickList');
    if (!quick) return;
    fetch('/biblia-christian-culture/exports/manifest.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (manifest) {
        if (!manifest || !Array.isArray(manifest.files) || !manifest.files.length) return;
        quick.innerHTML = manifest.files
          .map(function (f) {
            var kb = f.bytes ? ' (' + Math.max(1, Math.round(f.bytes / 1024)) + ' KB)' : '';
            var a = document.createElement('a');
            a.className = 'bcc-btn';
            a.href = f.url;
            a.setAttribute('download', '');
            a.setAttribute('data-bcc-export-format', f.format);
            a.textContent = f.label + kb;
            a.addEventListener('click', function () {
              trackBcc('bcc_export', { format: f.format, profile: f.profile, scope: f.scope, revision: f.revision });
            });
            return a;
          })
          .reduce(function (frag, node) {
            frag.appendChild(node);
            return frag;
          }, document.createDocumentFragment());
      })
      .catch(function () {});

    quick.querySelectorAll('[data-bcc-export-format]').forEach(function (a) {
      a.addEventListener('click', function () {
        trackBcc('bcc_export', { format: a.getAttribute('data-bcc-export-format') || 'unknown' });
      });
    });
  }

  function initMissionActions(readerContext) {
    var openPatron = document.getElementById('bccOpenPatronageBtn');
    if (openPatron) {
      openPatron.addEventListener('click', function () {
        openModal('bccPatronageModal');
      });
    }

    var saveDecl = document.getElementById('bccPatronSaveDeclBtn');
    var patronRes = document.getElementById('bccPatronResult');
    if (saveDecl) {
      saveDecl.addEventListener('click', function () {
        var scopeEl = document.getElementById('bccPatronScope');
        var kindEl = document.getElementById('bccPatronKind');
        var anonEl = document.getElementById('bccPatronAnon');
        var scope = scopeEl ? scopeEl.value : 'chapter';
        var kind = kindEl ? kindEl.value : 'prayer';
        var anon = anonEl ? Boolean(anonEl.checked) : true;
        var list = loadJson(PATRON_DECL_KEY, []);
        list.push({
          scope: scope,
          kind: kind,
          anonymous: anon,
          status: 'deklaracja',
          recordedAt: new Date().toISOString()
        });
        saveJson(PATRON_DECL_KEY, list);
        if (patronRes) {
          patronRes.textContent = 'Zapisano lokalną deklarację („deklaracja”). Ewentualna wpłata finansowa weryfikowana jest osobno w zewnętrznym systemie wsparcia i nigdy nie wpływa na tekst przekładu.';
        }
        trackBcc('bcc_patronage_click', { scope: scope, kind: kind, anonymous: anon });
      });
    }

    var wspLink = document.getElementById('bccWspieramToLink');
    if (wspLink) {
      wspLink.addEventListener('click', function () {
        trackBcc('bcc_support_click', {
          book: readerContext.bookId || 'JHN',
          chapter: readerContext.chapter || 1,
          edition: 'bcc-pl'
        });
      });
    }
    var patronSupp = document.getElementById('bccPatronGoSupport');
    if (patronSupp) {
      patronSupp.addEventListener('click', function () {
        trackBcc('bcc_support_click', {
          source: 'patronage_modal',
          book: readerContext.bookId || 'JHN',
          chapter: readerContext.chapter || 1
        });
      });
    }

    // Nigdy nie emitujemy fałszywej konwersji bcc_donation_confirmed po kliknięciu
    document.querySelectorAll('[data-bcc-external]').forEach(function (lnk) {
      lnk.addEventListener('click', function () {
        trackBcc('bcc_patronage_click', { channel: lnk.getAttribute('data-bcc-external') });
      });
    });

    var prayerBtn = document.getElementById('bccPrayerBtn');
    if (prayerBtn) {
      prayerBtn.addEventListener('click', function () {
        var existing = loadJson(PRAYER_REMINDER_KEY, null);
        var consentCb = document.getElementById('bccPrayerConsent');
        var resEl = document.getElementById('bccPrayerResult');
        if (consentCb && existing && existing.enabled) consentCb.checked = true;
        if (resEl) resEl.textContent = existing && existing.enabled ? 'Lokalna pamięć modlitwy jest włączona na tym urządzeniu.' : '';
        openModal('bccPrayerModal');
      });
    }

    var prayerConfirm = document.getElementById('bccPrayerConfirmBtn');
    if (prayerConfirm) {
      prayerConfirm.addEventListener('click', function () {
        var consentCb = document.getElementById('bccPrayerConsent');
        var resEl = document.getElementById('bccPrayerResult');
        if (!consentCb || !consentCb.checked) {
          if (resEl) resEl.textContent = 'Zaznacz świadomą zgodę powyżej, aby zapisać lokalne przypomnienie, albo módl się po prostu bez żadnego zapisu.';
          return;
        }
        saveJson(PRAYER_REMINDER_KEY, { enabled: true, updatedAt: new Date().toISOString() });
        if (resEl) resEl.textContent = 'Zapisano lokalnie w tej przeglądarce. Żadne dane osobowe ani treści modlitw nie opuszczają urządzenia.';
      });
    }

    var shareOpen = document.getElementById('bccShareOpenBtn');
    function prepareShareLinks(customQuote, customUrl) {
      var baseUrl = customUrl || (shareOpen && shareOpen.getAttribute('data-share-url')) || window.location.href.split('#')[0];
      var quote = customQuote || '„Na początku już istniało Słowo. Słowo było z Bogiem i Bogiem było Słowo.” — J 1,1 (BCC v0.1.0, wersja robocza)';
      var utmTail = 'utm_medium=social&utm_campaign=bcc_launch&utm_content=jhn_01';
      var sep = baseUrl.indexOf('?') >= 0 ? '&' : '?';

      var wa = document.getElementById('bccShareWaLink');
      var fb = document.getElementById('bccShareFbLink');
      var xl = document.getElementById('bccShareXLink');
      if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent(quote + ' ' + baseUrl + sep + 'utm_source=whatsapp&' + utmTail);
      if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(baseUrl + sep + 'utm_source=facebook&' + utmTail);
      if (xl) xl.href = 'https://x.com/intent/tweet?text=' + encodeURIComponent(quote + ' ' + baseUrl + sep + 'utm_source=x&' + utmTail);
      return { baseUrl: baseUrl, quote: quote };
    }

    var activeShare = prepareShareLinks();
    if (shareOpen) {
      shareOpen.addEventListener('click', function () {
        activeShare = prepareShareLinks();
        openModal('bccShareModal');
      });
    }

    var nativeBtn = document.getElementById('bccNativeShareBtn');
    var shareStatus = document.getElementById('bccShareStatus');
    if (nativeBtn) {
      nativeBtn.addEventListener('click', function () {
        if (navigator.share) {
          navigator.share({
            title: 'Biblia Christian Culture',
            text: activeShare.quote,
            url: activeShare.baseUrl
          }).then(function () {
            if (shareStatus) shareStatus.textContent = 'Udostępniono.';
            trackBcc('bcc_share', { method: 'web_share' });
          }).catch(function () {});
        } else if (navigator.clipboard) {
          navigator.clipboard.writeText(activeShare.quote + ' — ' + activeShare.baseUrl).then(function () {
            if (shareStatus) shareStatus.textContent = 'Skopiowano cytat wraz z odnośnikiem i wersją.';
            trackBcc('bcc_share', { method: 'clipboard' });
          });
        }
      });
    }

    var copyShareBtn = document.getElementById('bccCopyShareLinkBtn');
    if (copyShareBtn) {
      copyShareBtn.addEventListener('click', function () {
        var payload = activeShare.quote + ' — ' + activeShare.baseUrl;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(payload).then(function () {
            if (shareStatus) shareStatus.textContent = 'Skopiowano do schowka.';
            trackBcc('bcc_share', { method: 'clipboard' });
          });
        }
      });
    }

    var genCardBtn = document.getElementById('bccGenQuoteCardBtn');
    if (genCardBtn) {
      genCardBtn.addEventListener('click', function () {
        try {
          var canvas = document.createElement('canvas');
          canvas.width = 1080;
          canvas.height = 1080;
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#101519';
          ctx.fillRect(0, 0, 1080, 1080);
          ctx.strokeStyle = '#A77D48';
          ctx.lineWidth = 3;
          ctx.strokeRect(48, 48, 984, 984);
          ctx.fillStyle = '#DFBE8A';
          ctx.font = '600 24px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('BIBLIA CHRISTIAN CULTURE', 540, 130);
          ctx.fillStyle = '#F7F5EF';
          ctx.font = '40px Georgia, serif';
          var words = activeShare.quote.split(' ');
          var line = '';
          var y = 390;
          for (var i = 0; i < words.length; i++) {
            var test = (line + ' ' + words[i]).trim();
            if (test.length > 34 && line) {
              ctx.fillText(line, 540, y);
              y += 58;
              line = words[i];
            } else {
              line = test;
            }
          }
          if (line) ctx.fillText(line, 540, y);
          ctx.fillStyle = '#B6B5AC';
          ctx.font = '22px sans-serif';
          ctx.fillText('polskieradio.cc/biblia-christian-culture', 540, 960);

          var a = document.createElement('a');
          a.href = canvas.toDataURL('image/png');
          a.download = 'bcc-karta-cytatu-v0.1.0.png';
          a.click();
          if (shareStatus) shareStatus.textContent = 'Wygenerowano i pobrano kartę cytatu PNG.';
          trackBcc('bcc_share', { method: 'quote_card_png' });
        } catch (_) {
          if (shareStatus) shareStatus.textContent = 'Nie udało się wygenerować karty PNG w tej przeglądarce.';
        }
      });
    }

    document.querySelectorAll('[data-bcc-share-chan]').forEach(function (a) {
      a.addEventListener('click', function () {
        trackBcc('bcc_share', { method: a.getAttribute('data-bcc-share-chan') });
      });
    });

    var elevenOpen = document.getElementById('bccElevenOpen');
    var missionListen = document.getElementById('bccMissionListenBtn');
    if (elevenOpen) {
      elevenOpen.addEventListener('click', function () {
        openModal('bccElevenModal');
        trackBcc('bcc_listen_click', { method: 'elevenreader_modal' });
      });
    }
    if (missionListen) {
      missionListen.addEventListener('click', function () {
        var bar = document.getElementById('bccAudioBar');
        if (bar) {
          bar.hidden = false;
          openModal('bccElevenModal');
        } else {
          openModal('bccElevenModal');
        }
        trackBcc('bcc_listen_click', { method: 'mission_listen' });
      });
    }

    var elevenCopy = document.getElementById('bccElevenCopyTextUrlBtn');
    var elevenSt = document.getElementById('bccElevenStatus');
    var cleanTextUrl = 'https://polskieradio.cc/biblia-christian-culture/jana/1/tekst/';
    if (elevenCopy) {
      elevenCopy.addEventListener('click', function () {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(cleanTextUrl).then(function () {
            if (elevenSt) elevenSt.textContent = 'Skopiowano adres czystego tekstu: ' + cleanTextUrl;
          });
        }
      });
    }

    var elevenShare = document.getElementById('bccElevenShareEpubBtn');
    if (elevenShare) {
      elevenShare.addEventListener('click', function () {
        var epubUrl = '/biblia-christian-culture/exports/bcc-jana-01-pl-czytelnicze-v0.1.0.epub';
        fetch(epubUrl)
          .then(function (r) { return r.blob(); })
          .then(function (blob) {
            var file = new File([blob], 'bcc-jana-01-pl-czytelnicze-v0.1.0.epub', { type: 'application/epub+zip' });
            if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
              return navigator.share({ title: 'Biblia Christian Culture — Jana 1', files: [file] }).then(function () {
                if (elevenSt) elevenSt.textContent = 'Przekazano plik EPUB do systemowego menu udostępniania.';
              });
            }
            if (navigator.share) {
              return navigator.share({ title: 'Biblia Christian Culture — Jana 1', url: cleanTextUrl }).then(function () {
                if (elevenSt) elevenSt.textContent = 'Udostępniono link rozdziału.';
              });
            }
            if (navigator.clipboard) {
              return navigator.clipboard.writeText(cleanTextUrl).then(function () {
                if (elevenSt) elevenSt.textContent = 'Przeglądarka nie obsługuje bezpośredniego udostępniania pliku — skopiowano adres czystego tekstu do wklejenia w ElevenReader.';
              });
            }
          })
          .catch(function () {
            if (elevenSt) elevenSt.textContent = 'Użyj przycisku „Pobierz EPUB” lub skopiuj adres czystego tekstu powyżej.';
          });
      });
    }

    return { prepareShareLinks: prepareShareLinks };
  }

  function initReader() {
    var root = document.getElementById('bccReaderRoot');
    if (!root) return {};

    var revision = root.getAttribute('data-revision') || '0.1.0';
    var status = root.getAttribute('data-status') || 'draft';
    var ctx = {
      bookId: root.getAttribute('data-book-id') || 'JHN',
      slug: root.getAttribute('data-slug') || 'jana',
      chapter: Number(root.getAttribute('data-chapter') || 1),
      revision: revision
    };

    saveJson(LAST_READ_KEY, {
      url: '/biblia-christian-culture/' + ctx.slug + '/' + ctx.chapter + '/',
      label: 'Ewangelia Jana ' + ctx.chapter,
      revision: revision
    });

    trackBcc('bcc_chapter_view', {
      book: ctx.bookId,
      chapter: ctx.chapter,
      revision: revision,
      status: status
    });

    var jump = document.getElementById('bccChapterJump');
    if (jump) {
      jump.addEventListener('change', function () {
        if (jump.value) window.location.href = jump.value;
      });
    }

    // Rozmiar czcionki (16px – 36px)
    var flow = document.querySelector('.bcc-scripture-flow');
    var fontPx = Number(localStorage.getItem(FONT_KEY) || 21);
    fontPx = Math.max(16, Math.min(36, fontPx || 21));
    function applyFont() {
      if (flow) flow.style.setProperty('--bcc-font-size', fontPx + 'px');
      try { localStorage.setItem(FONT_KEY, String(fontPx)); } catch (_) {}
    }
    applyFont();
    var downBtn = document.getElementById('bccFontDown');
    var upBtn = document.getElementById('bccFontUp');
    if (downBtn) downBtn.addEventListener('click', function () { fontPx = Math.max(16, fontPx - 2); applyFont(); });
    if (upBtn) upBtn.addEventListener('click', function () { fontPx = Math.min(36, fontPx + 2); applyFont(); });

    // Tryb skupienia
    var focusToggle = document.getElementById('bccFocusToggle');
    var focusExit = document.getElementById('bccFocusExitBtn');
    function setFocusMode(on) {
      document.body.classList.toggle('bcc-focus-mode', on);
      if (focusToggle) focusToggle.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (focusToggle) focusToggle.addEventListener('click', function () { setFocusMode(!document.body.classList.contains('bcc-focus-mode')); });
    if (focusExit) focusExit.addEventListener('click', function () { setFocusMode(false); });

    // 4 warstwy: Przekład, Oryginał, Głębia, Osobiście
    var tabs = Array.from(document.querySelectorAll('[role="tab"][data-layer]'));
    function activateLayer(layerName) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-layer') === layerName;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
    }
    tabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () { activateLayer(tab.getAttribute('data-layer')); });
      tab.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') {
          var next = tabs[(idx + 1) % tabs.length];
          activateLayer(next.getAttribute('data-layer'));
          next.focus();
        } else if (e.key === 'ArrowLeft') {
          var prev = tabs[(idx - 1 + tabs.length) % tabs.length];
          activateLayer(prev.getAttribute('data-layer'));
          prev.focus();
        }
      });
    });

    // Adnotacje wersetów (podkreślenia, zakładki, prywatne notatki)
    var verseEls = Array.from(document.querySelectorAll('.bcc-verse[data-verse-id]'));
    var menuEl = document.getElementById('bccVerseMenu');
    var menuTitle = document.getElementById('bccVerseMenuTitle');
    var fbMsg = document.getElementById('bccVerseFeedbackMsg');
    var noteEditor = document.getElementById('bccNoteEditor');
    var noteInput = document.getElementById('bccNoteInput');
    var activeVerseEl = null;

    function getAnnotations() {
      return loadJson(ANNOT_KEY, {});
    }

    function refreshVerseBadges() {
      var data = getAnnotations();
      verseEls.forEach(function (el) {
        var id = el.getAttribute('data-verse-id');
        var rec = data[id] || {};
        el.classList.toggle('is-highlighted', Boolean(rec.highlight));
        var badge = el.querySelector('[data-verse-badge]');
        if (badge) {
          var tags = [];
          if (rec.bookmark) tags.push('Zakładka');
          if (rec.note) tags.push('Notatka');
          badge.textContent = tags.length ? '[' + tags.join(' · ') + ']' : '';
        }
      });
    }
    refreshVerseBadges();

    function selectVerse(el) {
      verseEls.forEach(function (v) { v.classList.remove('is-selected'); });
      activeVerseEl = el;
      if (!el || !menuEl) return;
      el.classList.add('is-selected');
      var id = el.getAttribute('data-verse-id');
      var num = el.getAttribute('data-verse-num');
      var rec = getAnnotations()[id] || {};
      if (menuTitle) menuTitle.textContent = 'J 1,' + num + ' · BCC v' + revision + ' (' + (status === 'published' ? 'zatwierdzona' : 'wersja robocza') + ')';
      var fbLink = document.getElementById('bccVerseFeedbackLink');
      if (fbLink) fbLink.href = '/biblia-christian-culture/zglos-uwage/?verse=' + encodeURIComponent(id) + '&rev=' + encodeURIComponent(revision);
      if (noteInput) noteInput.value = rec.note || '';
      if (noteEditor) noteEditor.hidden = !rec.note;
      if (fbMsg) fbMsg.textContent = '';
      menuEl.hidden = false;
    }

    verseEls.forEach(function (el) {
      var pressTimer = null;
      el.addEventListener('click', function () { selectVerse(el); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectVerse(el);
        }
      });
      el.addEventListener('touchstart', function () {
        pressTimer = setTimeout(function () { selectVerse(el); }, 480);
      }, { passive: true });
      el.addEventListener('touchend', function () {
        if (pressTimer) clearTimeout(pressTimer);
      });
    });

    var closeMenu = document.getElementById('bccVerseMenuClose');
    if (closeMenu) {
      closeMenu.addEventListener('click', function () {
        if (menuEl) menuEl.hidden = true;
        verseEls.forEach(function (v) { v.classList.remove('is-selected'); });
      });
    }

    var copyVerseBtn = document.getElementById('bccVerseCopyBtn');
    if (copyVerseBtn) {
      copyVerseBtn.addEventListener('click', function () {
        if (!activeVerseEl) return;
        var num = activeVerseEl.getAttribute('data-verse-num');
        var txt = activeVerseEl.getAttribute('data-verse-text');
        var citation = '„' + txt + '” — J 1,' + num + ' (Biblia Christian Culture v' + revision + ', ' + (status === 'published' ? 'wydanie zatwierdzone' : 'wersja robocza') + ') https://polskieradio.cc/biblia-christian-culture/jana/1/#w' + num;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(citation).then(function () {
            if (fbMsg) fbMsg.textContent = 'Skopiowano werset z odniesieniem i wersją.';
            trackBcc('bcc_share', { method: 'verse_copy', verse: activeVerseEl.getAttribute('data-verse-id') });
          });
        }
      });
    }

    var hlBtn = document.getElementById('bccVerseHighlightBtn');
    if (hlBtn) {
      hlBtn.addEventListener('click', function () {
        if (!activeVerseEl) return;
        var id = activeVerseEl.getAttribute('data-verse-id');
        var all = getAnnotations();
        all[id] = all[id] || {};
        all[id].highlight = !all[id].highlight;
        saveJson(ANNOT_KEY, all);
        refreshVerseBadges();
        if (fbMsg) fbMsg.textContent = all[id].highlight ? 'Podkreślono werset.' : 'Usunięto podkreślenie.';
      });
    }

    var bmBtn = document.getElementById('bccVerseBookmarkBtn');
    if (bmBtn) {
      bmBtn.addEventListener('click', function () {
        if (!activeVerseEl) return;
        var id = activeVerseEl.getAttribute('data-verse-id');
        var all = getAnnotations();
        all[id] = all[id] || {};
        all[id].bookmark = !all[id].bookmark;
        saveJson(ANNOT_KEY, all);
        refreshVerseBadges();
        if (fbMsg) fbMsg.textContent = all[id].bookmark ? 'Dodano zakładkę lokalną.' : 'Usunięto zakładkę.';
      });
    }

    var noteToggle = document.getElementById('bccVerseNoteToggleBtn');
    var noteSave = document.getElementById('bccNoteSaveBtn');
    var noteDel = document.getElementById('bccNoteDeleteBtn');
    if (noteToggle && noteEditor) {
      noteToggle.addEventListener('click', function () {
        noteEditor.hidden = !noteEditor.hidden;
        if (!noteEditor.hidden && noteInput) noteInput.focus();
      });
    }
    if (noteSave) {
      noteSave.addEventListener('click', function () {
        if (!activeVerseEl || !noteInput) return;
        var id = activeVerseEl.getAttribute('data-verse-id');
        var all = getAnnotations();
        all[id] = all[id] || {};
        all[id].note = noteInput.value.trim();
        saveJson(ANNOT_KEY, all);
        refreshVerseBadges();
        if (fbMsg) fbMsg.textContent = 'Zapisano prywatną notatkę lokalnie.';
      });
    }
    if (noteDel) {
      noteDel.addEventListener('click', function () {
        if (!activeVerseEl) return;
        var id = activeVerseEl.getAttribute('data-verse-id');
        var all = getAnnotations();
        if (all[id]) {
          delete all[id].note;
          saveJson(ANNOT_KEY, all);
        }
        if (noteInput) noteInput.value = '';
        refreshVerseBadges();
        if (fbMsg) fbMsg.textContent = 'Usunięto notatkę.';
      });
    }

    var studyJump = document.getElementById('bccVerseStudyBtn');
    if (studyJump) {
      studyJump.addEventListener('click', function () {
        activateLayer('glebia');
        var panel = document.getElementById('panel-glebia');
        if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    // Wbudowany odsłuch (Web Speech API) — wyłącznie po akcji użytkownika
    var audioToggle = document.getElementById('bccAudioToggle');
    var audioBar = document.getElementById('bccAudioBar');
    var playBtn = document.getElementById('bccAudioPlayBtn');
    var pauseBtn = document.getElementById('bccAudioPauseBtn');
    var stopBtn = document.getElementById('bccAudioStopBtn');
    var rateSel = document.getElementById('bccAudioRate');
    var voiceSel = document.getElementById('bccAudioVoice');
    var audioStatus = document.getElementById('bccAudioStatus');
    var speakingIndex = -1;
    var stopRequested = false;

    function clearSpeakingHighlight() {
      verseEls.forEach(function (v) { v.classList.remove('is-speaking'); });
    }

    function populateVoices() {
      if (!voiceSel || !('speechSynthesis' in window)) return;
      var voices = window.speechSynthesis.getVoices() || [];
      var plVoices = voices.filter(function (v) { return /^pl/i.test(v.lang || ''); });
      var list = plVoices.length ? plVoices : voices;
      voiceSel.innerHTML = '';
      if (!list.length) {
        var opt = document.createElement('option');
        opt.value = '';
        opt.textContent = 'Brak głosu systemowego PL';
        voiceSel.appendChild(opt);
        return;
      }
      list.forEach(function (v, i) {
        var opt = document.createElement('option');
        opt.value = v.name;
        opt.textContent = v.name + ' (' + v.lang + ')';
        if (i === 0) opt.selected = true;
        voiceSel.appendChild(opt);
      });
    }

    if ('speechSynthesis' in window) {
      populateVoices();
      window.speechSynthesis.addEventListener('voiceschanged', populateVoices);
    }

    function stopSpeech() {
      stopRequested = true;
      speakingIndex = -1;
      clearSpeakingHighlight();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (audioStatus) audioStatus.textContent = 'Odsłuch zatrzymany.';
    }

    function speakFromIndex(idx) {
      if (!('speechSynthesis' in window)) {
        if (audioStatus) {
          audioStatus.innerHTML = 'Ta przeglądarka nie obsługuje wbudowanego lektora. Skorzystaj z <a href="/biblia-christian-culture/exports/bcc-jana-01-pl-czytelnicze-v0.1.0.txt" download>pliku TXT</a> lub ElevenReader.';
        }
        return;
      }
      var voices = window.speechSynthesis.getVoices() || [];
      var hasPl = voices.some(function (v) { return /^pl/i.test(v.lang || ''); });
      if (!hasPl && audioStatus) {
        audioStatus.textContent = 'Uwaga: brak polskiego głosu systemowego w urządzeniu — przeglądarka użyje głosu domyślnego lub pobierz plik TXT / ElevenReader.';
      }
      window.speechSynthesis.cancel();
      stopRequested = false;

      function nextVerse(i) {
        if (stopRequested || i >= verseEls.length) {
          clearSpeakingHighlight();
          if (!stopRequested && audioStatus) audioStatus.textContent = 'Zakończono odsłuch dostępnego zakresu.';
          speakingIndex = -1;
          return;
        }
        speakingIndex = i;
        var el = verseEls[i];
        clearSpeakingHighlight();
        el.classList.add('is-speaking');
        var utter = new SpeechSynthesisUtterance(el.getAttribute('data-verse-text') || '');
        utter.lang = 'pl-PL';
        utter.rate = Number(rateSel ? rateSel.value : 0.98) || 0.98;
        if (voiceSel && voiceSel.value) {
          var chosenVoice = voices.find(function (v) { return v.name === voiceSel.value; });
          if (chosenVoice) utter.voice = chosenVoice;
        }
        if (audioStatus) audioStatus.textContent = 'Odtwarzanie: J 1,' + el.getAttribute('data-verse-num');
        utter.onend = function () {
          if (!stopRequested) nextVerse(i + 1);
        };
        utter.onerror = function () {
          clearSpeakingHighlight();
          if (audioStatus) audioStatus.textContent = 'Nie udało się odtworzyć głosu systemowego — skorzystaj z pliku TXT lub ElevenReader.';
        };
        window.speechSynthesis.speak(utter);
      }

      nextVerse(Math.max(0, idx));
    }

    if (audioToggle && audioBar) {
      audioToggle.addEventListener('click', function () {
        var nextHidden = !audioBar.hidden;
        audioBar.hidden = nextHidden;
        audioToggle.setAttribute('aria-expanded', nextHidden ? 'false' : 'true');
        if (!nextHidden && !('speechSynthesis' in window) && audioStatus) {
          audioStatus.innerHTML = 'Wbudowany lektor niedostępny w tej przeglądarce — użyj ElevenReader lub <a href="/biblia-christian-culture/exports/bcc-jana-01-pl-czytelnicze-v0.1.0.txt" download>TXT</a>.';
        }
      });
    }
    if (playBtn) {
      playBtn.addEventListener('click', function () {
        if ('speechSynthesis' in window && window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
          return;
        }
        var startIdx = activeVerseEl ? verseEls.indexOf(activeVerseEl) : 0;
        speakFromIndex(startIdx >= 0 ? startIdx : 0);
        trackBcc('bcc_listen_click', { method: 'webspeech', verse: activeVerseEl ? activeVerseEl.getAttribute('data-verse-id') : 'JHN.1.1' });
      });
    }
    if (pauseBtn) {
      pauseBtn.addEventListener('click', function () {
        if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
          window.speechSynthesis.pause();
          if (audioStatus) audioStatus.textContent = 'Wstrzymano odtwarzanie.';
        }
      });
    }
    if (stopBtn) stopBtn.addEventListener('click', stopSpeech);

    var listenFromBtn = document.getElementById('bccVerseListenFromBtn');
    if (listenFromBtn) {
      listenFromBtn.addEventListener('click', function () {
        if (audioBar) audioBar.hidden = false;
        var idx = activeVerseEl ? verseEls.indexOf(activeVerseEl) : 0;
        speakFromIndex(idx >= 0 ? idx : 0);
        trackBcc('bcc_listen_click', { method: 'webspeech_from_verse', verse: activeVerseEl ? activeVerseEl.getAttribute('data-verse-id') : 'JHN.1.1' });
      });
    }

    window.addEventListener('pagehide', stopSpeech);
    return Object.assign(ctx, {
      onShareActiveVerse: function (missionTools) {
        var shareBtn = document.getElementById('bccVerseShareBtn');
        if (shareBtn) {
          shareBtn.addEventListener('click', function () {
            if (!activeVerseEl) return;
            var num = activeVerseEl.getAttribute('data-verse-num');
            var txt = activeVerseEl.getAttribute('data-verse-text');
            missionTools.prepareShareLinks(
              '„' + txt + '” — J 1,' + num + ' (BCC v' + revision + ', wersja robocza)',
              'https://polskieradio.cc/biblia-christian-culture/jana/1/#w' + num
            );
            openModal('bccShareModal');
          });
        }
      }
    });
  }

  function initFeedbackForm() {
    var form = document.getElementById('bccFeedbackForm');
    if (!form) return;
    var qp = new URLSearchParams(window.location.search);
    var vInput = document.getElementById('bccFbVerse');
    var rInput = document.getElementById('bccFbRev');
    if (vInput && qp.get('verse')) vInput.value = qp.get('verse').slice(0, 40);
    if (rInput && qp.get('rev')) rInput.value = qp.get('rev').slice(0, 20);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var body = (document.getElementById('bccFbBody') && document.getElementById('bccFbBody').value || '').trim();
      var st = document.getElementById('bccFbStatus');
      if (body.length < 6) {
        if (st) st.textContent = 'Opisz proszę treść uwagi (minimum 6 znaków).';
        return;
      }
      var ref = (vInput ? vInput.value.trim() : 'JHN.1.1');
      var rev = (rInput ? rInput.value.trim() : '0.1.0');
      var cat = (document.getElementById('bccFbCategory') && document.getElementById('bccFbCategory').value) || 'filologia';
      var summary = '[BCC Uwaga] ' + ref + ' (v' + rev + ', ' + cat + '): ' + body;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(summary).catch(function () {});
      }
      if (st) {
        st.textContent = 'Przygotowano treść zgłoszenia redakcyjnego (skopiowano do schowka). Uwaga nie modyfikuje automatycznie tekstu przekładu bez przeglądu redakcyjnego.';
      }
    });
  }

  wireGlobalModals();
  initThemeAndContinue();
  initIdentityAndOffline();
  initExportsManifest();
  var ctx = initReader();
  var missionTools = initMissionActions(ctx);
  if (ctx && typeof ctx.onShareActiveVerse === 'function') {
    ctx.onShareActiveVerse(missionTools);
  }
  initFeedbackForm();
})();
