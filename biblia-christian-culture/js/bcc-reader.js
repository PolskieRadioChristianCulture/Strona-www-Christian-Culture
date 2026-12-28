/* Biblia Christian Culture (BCC) — Art Direction 2.0: Reader, Aa Typography, Drawers, Audio & Mission */
(function () {
  'use strict';

  var THEME_KEY = 'bcc_theme_v1';
  var FONT_KEY = 'bcc_font_px_v1';
  var LINE_HEIGHT_KEY = 'bcc_line_height_v1';
  var LAST_READ_KEY = 'bcc_last_read_v1';
  var ANNOT_KEY = 'bcc_user_annotations_v1';
  var PROPOSALS_KEY = 'bcc_community_proposals_v1';
  var PATRON_DECL_KEY = 'bcc_patron_declarations_v1';
  var PRAYER_REMINDER_KEY = 'bcc_prayer_reminder_v1';
  var THEMES = ['paper', 'sepia', 'night'];

  function trackBcc(eventName, params) {
    try {
      var safe = Object.assign({}, params || {});
      delete safe.note;
      delete safe.prayerText;
      delete safe.email;
      delete safe.phone;
      delete safe.verse;
      delete safe.verse_ref;
      delete safe.verse_text;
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
    var first = backdrop.querySelector('button, a, select, input, textarea');
    if (first) first.focus();
  }

  function closeModal(id) {
    var backdrop = document.getElementById(id);
    if (backdrop) backdrop.hidden = true;
  }

  function wireGlobalOverlays() {
    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeModal(btn.getAttribute('data-close-modal'));
      });
    });

    document.querySelectorAll('.bcc-modal-backdrop, .bcc-drawer-backdrop').forEach(function (bd) {
      bd.addEventListener('click', function (e) {
        if (e.target === bd) bd.hidden = true;
      });
    });

    var menuBtn = document.getElementById('bccMenuDrawerBtn');
    if (menuBtn) {
      menuBtn.addEventListener('click', function () {
        openModal('bccMenuDrawer');
        menuBtn.setAttribute('aria-expanded', 'true');
      });
    }

    var bookDrawerBtn = document.getElementById('bccBookDrawerBtn');
    if (bookDrawerBtn) {
      bookDrawerBtn.addEventListener('click', function () {
        openModal('bccBookDrawer');
        bookDrawerBtn.setAttribute('aria-expanded', 'true');
      });
    }

    var aaBtn = document.getElementById('bccAaBtn');
    var aaPop = document.getElementById('bccAaPopover');
    if (aaBtn && aaPop) {
      aaBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var next = !aaPop.hidden;
        aaPop.hidden = next;
        aaBtn.setAttribute('aria-expanded', next ? 'false' : 'true');
      });
      document.addEventListener('click', function (e) {
        var mobAa = document.getElementById('bccMobileAaBtn');
        if (!aaPop.hidden && !aaPop.contains(e.target) && e.target !== aaBtn && e.target !== mobAa) {
          aaPop.hidden = true;
          aaBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        document.querySelectorAll('.bcc-modal-backdrop:not([hidden]), .bcc-drawer-backdrop:not([hidden])').forEach(function (bd) {
          bd.hidden = true;
        });
        if (aaPop && !aaPop.hidden) {
          aaPop.hidden = true;
          if (aaBtn) aaBtn.setAttribute('aria-expanded', 'false');
        }
        if (document.body.classList.contains('bcc-focus')) {
          document.body.classList.remove('bcc-focus');
          var ft = document.getElementById('bccFocusToggle');
          if (ft) {
            ft.setAttribute('aria-pressed', 'false');
            ft.textContent = 'Skupienie';
          }
        }
        if (document.body.classList.contains('bcc-fullscreen')) {
          document.body.classList.remove('bcc-fullscreen');
          var fst = document.getElementById('bccFullscreenToggle');
          if (fst) {
            fst.setAttribute('aria-pressed', 'false');
            fst.textContent = 'Pełny ekran';
          }
          if (document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen().catch(function () {});
          }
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
    try { localStorage.setItem(THEME_KEY, chosen); } catch (_) {}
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

    var primaryCta = document.getElementById('bccPrimaryCta');
    if (primaryCta) {
      var saved = loadJson(LAST_READ_KEY, null);
      if (saved && saved.url && saved.label) {
        primaryCta.href = saved.url;
        primaryCta.textContent = 'Kontynuuj: ' + saved.label + ' \u2192';
        primaryCta.setAttribute('data-returning', '1');
      }
    }
  }

  var liveAuthUser = null;
  var liveAuthProfile = null;
  var luminaDbModPromise = null;
  var luminaAuthWired = false;
  var authUiListeners = [];

  function notifyAuthUi() {
    authUiListeners.forEach(function (fn) {
      try { fn(); } catch (_) {}
    });
  }

  function getCurrentIdentitySession() {
    if (liveAuthUser && liveAuthUser.uid) {
      return {
        authenticated: true,
        uid: liveAuthUser.uid,
        name: (liveAuthProfile && liveAuthProfile.name) || liveAuthUser.displayName || liveAuthUser.email || 'Czytelnik',
        email: liveAuthUser.email || ''
      };
    }
    var ci = window.CCIdentity;
    if (ci && typeof ci.getVerifiedSession === 'function') {
      var vs = ci.getVerifiedSession();
      if (vs && vs.authenticated && vs.user && vs.user.uid) {
        return {
          authenticated: true,
          uid: vs.user.uid,
          name: vs.user.name || vs.user.displayName || vs.user.email || 'Czytelnik',
          email: vs.user.email || ''
        };
      }
    }
    return null;
  }

  function ensureLuminaDb() {
    if (!luminaDbModPromise) {
      luminaDbModPromise = import('/lumina-db.js?v=20261013_notifsafe1')
        .then(async function (mod) {
          if (mod && typeof mod.ensureDbReady === 'function') {
            await mod.ensureDbReady();
          }
          if (mod && !luminaAuthWired && typeof mod.onAuthChange === 'function') {
            luminaAuthWired = true;
            mod.onAuthChange(function (user, profile) {
              liveAuthUser = user || null;
              liveAuthProfile = profile || null;
              notifyAuthUi();
            });
          }
          if (mod && typeof mod.getCurrentUser === 'function') {
            liveAuthUser = mod.getCurrentUser() || liveAuthUser;
          }
          if (mod && typeof mod.getCurrentProfile === 'function') {
            liveAuthProfile = mod.getCurrentProfile() || liveAuthProfile;
          }
          return mod;
        });
    }
    return luminaDbModPromise;
  }

  function initIdentityAndOffline() {
    var statusEl = document.getElementById('bccIdentityStatus');
    var menuLoginBtn = document.getElementById('bccMenuLoginBtn');
    var menuLogoutBtn = document.getElementById('bccMenuLogoutBtn');
    var authGuestBox = document.getElementById('bccAuthGuestBox');
    var authSignedBox = document.getElementById('bccAuthSignedInBox');
    var authUserLabel = document.getElementById('bccAuthUserLabel');
    var authStatus = document.getElementById('bccAuthStatus');
    var authGoogleBtn = document.getElementById('bccAuthGoogleBtn');
    var authEmailForm = document.getElementById('bccAuthEmailForm');
    var authNameWrap = document.getElementById('bccAuthNameWrap');
    var authNameInput = document.getElementById('bccAuthName');
    var authEmailInput = document.getElementById('bccAuthEmail');
    var authPassInput = document.getElementById('bccAuthPassword');
    var authConsentWrap = document.getElementById('bccAuthConsentWrap');
    var authConsentInput = document.getElementById('bccAuthConsent');
    var authSubmitBtn = document.getElementById('bccAuthSubmitBtn');
    var authModeToggle = document.getElementById('bccAuthModeToggle');
    var authLogoutBtn = document.getElementById('bccAuthLogoutBtn');
    var isRegisterMode = false;

    function updateIdentityUi() {
      var sess = getCurrentIdentitySession();
      if (statusEl) {
        statusEl.textContent = sess
          ? 'Zalogowano jako ' + sess.name + ' — możesz proponować wersje wersetów bez opuszczania tej strony.'
          : 'Czytasz bez logowania (zakładki i notatki pozostają lokalnie w urządzeniu).';
      }
      if (menuLoginBtn) menuLoginBtn.hidden = Boolean(sess);
      if (menuLogoutBtn) menuLogoutBtn.hidden = !sess;
      if (authGuestBox) authGuestBox.hidden = Boolean(sess);
      if (authSignedBox) authSignedBox.hidden = !sess;
      if (authUserLabel && sess) authUserLabel.textContent = sess.name + (sess.email ? ' (' + sess.email + ')' : '');
    }

    function setAuthMode(regMode) {
      isRegisterMode = Boolean(regMode);
      if (authNameWrap) authNameWrap.hidden = !isRegisterMode;
      if (authConsentWrap) authConsentWrap.hidden = !isRegisterMode;
      if (authPassInput) authPassInput.setAttribute('autocomplete', isRegisterMode ? 'new-password' : 'current-password');
      if (authSubmitBtn) authSubmitBtn.textContent = isRegisterMode ? 'Załóż konto i zaloguj' : 'Zaloguj przez e-mail';
      if (authModeToggle) authModeToggle.textContent = isRegisterMode ? 'Masz już konto? Zaloguj się' : 'Nie masz konta? Załóż konto tutaj';
      if (authStatus) authStatus.textContent = '';
    }

    authUiListeners.push(updateIdentityUi);
    updateIdentityUi();
    setAuthMode(false);

    if (window.CCIdentity && typeof window.CCIdentity.subscribe === 'function') {
      window.CCIdentity.subscribe(function () {
        notifyAuthUi();
      });
    }
    window.addEventListener('lumina-auth-state', function (e) {
      var detail = (e && e.detail) || {};
      liveAuthUser = detail.user || null;
      liveAuthProfile = detail.profile || null;
      notifyAuthUi();
    });

    if (window.CCIdentity && typeof window.CCIdentity.getCachedProfileHint === 'function' && window.CCIdentity.getCachedProfileHint()) {
      ensureLuminaDb().then(notifyAuthUi).catch(function () {});
    }

    if (menuLoginBtn) {
      menuLoginBtn.addEventListener('click', function () {
        closeModal('bccMenuDrawer');
        if (authStatus) authStatus.textContent = '';
        openModal('bccAuthModal');
      });
    }
    if (authModeToggle) {
      authModeToggle.addEventListener('click', function () {
        setAuthMode(!isRegisterMode);
      });
    }
    if (authGoogleBtn) {
      authGoogleBtn.addEventListener('click', function () {
        if (authStatus) authStatus.textContent = 'Łączenie z kontem Google na tej stronie...';
        ensureLuminaDb()
          .then(function (mod) {
            if (!mod || typeof mod.loginWithGoogle !== 'function') {
              throw new Error('Moduł logowania nie jest dostępny w tej chwili.');
            }
            return mod.loginWithGoogle();
          })
          .then(function (res) {
            if (res && res.isRedirecting) return;
            if (!res) {
              if (authStatus) authStatus.textContent = 'Logowanie przez Google zostało anulowane.';
              return;
            }
            liveAuthUser = res.user || liveAuthUser;
            liveAuthProfile = res.profile || liveAuthProfile;
            notifyAuthUi();
            closeModal('bccAuthModal');
            trackBcc('bcc_inpage_login', { method: 'google' });
          })
          .catch(function (err) {
            if (authStatus) authStatus.textContent = 'Nie udało się zalogować przez Google: ' + ((err && err.message) || 'spróbuj ponownie lub użyj e-maila.');
          });
      });
    }
    if (authEmailForm) {
      authEmailForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = (authEmailInput && authEmailInput.value || '').trim();
        var password = (authPassInput && authPassInput.value) || '';
        var displayName = (authNameInput && authNameInput.value || '').trim();
        if (!email || password.length < 6) {
          if (authStatus) authStatus.textContent = 'Podaj poprawny adres e-mail i hasło (minimum 6 znaków).';
          return;
        }
        if (isRegisterMode) {
          if (displayName.length < 2) {
            if (authStatus) authStatus.textContent = 'Wpisz imię lub podpis publiczny (minimum 2 znaki).';
            return;
          }
          if (authConsentInput && !authConsentInput.checked) {
            if (authStatus) authStatus.textContent = 'Zaznacz akceptację polityki prywatności, aby założyć konto.';
            return;
          }
        }
        if (authStatus) authStatus.textContent = isRegisterMode ? 'Tworzenie konta na tej stronie...' : 'Logowanie na tej stronie...';
        ensureLuminaDb()
          .then(function (mod) {
            if (isRegisterMode) {
              return mod.registerWithEmail(email, password, { name: displayName });
            }
            return mod.loginWithEmail(email, password);
          })
          .then(function (res) {
            if (res && res.user) {
              liveAuthUser = res.user;
              liveAuthProfile = res.profile || liveAuthProfile;
            }
            if (authPassInput) authPassInput.value = '';
            notifyAuthUi();
            closeModal('bccAuthModal');
            trackBcc('bcc_inpage_login', { method: isRegisterMode ? 'register_email' : 'email' });
          })
          .catch(function (err) {
            if (authStatus) authStatus.textContent = 'Błąd logowania: ' + ((err && err.message) || 'sprawdź dane i spróbuj ponownie.');
          });
      });
    }

    function handleSignOut() {
      Promise.resolve()
        .then(function () { return luminaDbModPromise ? luminaDbModPromise : null; })
        .then(function (mod) {
          if (mod && typeof mod.logoutUser === 'function') return mod.logoutUser();
          return null;
        })
        .catch(function () {})
        .finally(function () {
          liveAuthUser = null;
          liveAuthProfile = null;
          if (window.CCIdentity && typeof window.CCIdentity.logoutAllTabs === 'function') {
            window.CCIdentity.logoutAllTabs({ skipLuminaDb: true }).catch(function () {});
          }
          notifyAuthUi();
          closeModal('bccAuthModal');
        });
    }
    if (menuLogoutBtn) menuLogoutBtn.addEventListener('click', handleSignOut);
    if (authLogoutBtn) authLogoutBtn.addEventListener('click', handleSignOut);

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

  function formatExportMeta(f) {
    var scopeTitle = f.scopeLabel || f.label || f.filename;
    scopeTitle = scopeTitle
      .replace(/\s*\((czytelnicze|studyjne)\).*$/i, '')
      .replace(/\s*·\s*(PDF A5|PDF A4|EPUB 3|EPUB|TXT).*$/i, '')
      .trim();
    var subText = f.profile === 'studyjne'
      ? 'Wydanie studyjne (oryginał, glosy, przypisy)'
      : 'Wydanie czytelnicze';
    var kb = f.bytes ? Math.max(1, Math.round(f.bytes / 1024)) : 0;
    var sizeText = kb >= 1024 ? ((kb / 1024).toFixed(1) + ' MB') : (kb ? (kb + ' KB') : '');
    var badge = (f.format || 'PLIK') + (sizeText ? ' · ' + sizeText : '');
    return { title: scopeTitle, sub: subText, badge: badge };
  }

  function initExportsManifest() {
    var listEl = document.getElementById('bccExportsModalList');
    var tabs = Array.from(document.querySelectorAll('.bcc-export-tab[data-export-tab]'));
    var activeProfile = 'czytelnicze';
    var cachedFiles = [];

    function renderList() {
      if (!listEl || !cachedFiles.length) return;
      listEl.innerHTML = '';
      var bookScope = listEl.getAttribute('data-book-scope') || 'ALL';
      var scoped = bookScope && bookScope !== 'ALL'
        ? cachedFiles.filter(function (f) { return !f.bookId || f.bookId === bookScope; })
        : cachedFiles;
      if (!scoped.length) scoped = cachedFiles;
      var filtered = scoped.filter(function (f) {
        return !f.profile || f.profile === activeProfile;
      });
      if (!filtered.length) filtered = scoped;
      filtered.forEach(function (f) {
        var meta = formatExportMeta(f);
        var a = document.createElement('a');
        a.className = 'bcc-export-item';
        a.href = f.url;
        a.setAttribute('download', '');
        a.setAttribute('data-bcc-export-format', f.format || '');
        a.setAttribute('data-bcc-export-profile', f.profile || '');
        var titleWrap = document.createElement('span');
        titleWrap.className = 'bcc-export-title';
        var strong = document.createElement('strong');
        strong.textContent = meta.title;
        var sub = document.createElement('span');
        sub.className = 'bcc-export-sub';
        sub.textContent = meta.sub;
        titleWrap.appendChild(strong);
        titleWrap.appendChild(sub);
        var badge = document.createElement('span');
        badge.className = 'bcc-export-badge';
        badge.textContent = meta.badge;
        a.appendChild(titleWrap);
        a.appendChild(badge);
        a.addEventListener('click', function () {
          trackBcc('bcc_export', { format: f.format, profile: f.profile, scope: f.scope, revision: f.revision });
        });
        listEl.appendChild(a);
      });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        activeProfile = tab.getAttribute('data-export-tab') || 'czytelnicze';
        tabs.forEach(function (t) {
          t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
        });
        renderList();
      });
    });

    fetch('/biblia-christian-culture/exports/manifest.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (manifest) {
        if (!manifest || !Array.isArray(manifest.files) || !manifest.files.length) return;
        cachedFiles = manifest.files;
        renderList();
      })
      .catch(function () {});
  }

  function initMissionActions(readerContext) {
    var openPatron = document.getElementById('bccOpenPatronageBtn');
    if (openPatron) {
      openPatron.addEventListener('click', function () { openModal('bccPatronageModal'); });
    }

    var openExports = document.getElementById('bccOpenExportsModalBtn');
    if (openExports) {
      openExports.addEventListener('click', function () { openModal('bccExportsModal'); });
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
          patronRes.textContent = 'Zapisano lokalną deklarację („deklaracja”). Ewentualna wpłata finansowa weryfikowana jest osobno w systemie wsparcia i nigdy nie wpływa na tekst przekładu.';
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
          if (resEl) resEl.textContent = 'Zaznacz świadomą zgodę powyżej, aby zapisać lokalne przypomnienie, albo módl się bez żadnego zapisu.';
          return;
        }
        saveJson(PRAYER_REMINDER_KEY, { enabled: true, updatedAt: new Date().toISOString() });
        if (resEl) resEl.textContent = 'Zapisano lokalnie w tej przeglądarce. Żadne dane osobowe ani treści modlitw nie opuszczają urządzenia.';
        trackBcc('bcc_prayer_save', {
          book: readerContext.bookId || 'JHN',
          chapter: readerContext.chapter || 1
        });
      });
    }

    var qrDl = document.getElementById('bccQrDownloadLink');
    if (qrDl) {
      qrDl.addEventListener('click', function () {
        trackBcc('bcc_qr_download', {
          book: readerContext.bookId || 'JHN',
          chapter: readerContext.chapter || 1
        });
      });
    }

    var shareOpen = document.getElementById('bccShareOpenBtn');
    var rev = readerContext.revision || '0.4.0';
    var activeShare = null;

    function resolveShareDefaults() {
      var readerRoot = document.getElementById('bccReaderRoot');
      var chNum = Number(
        (readerContext && readerContext.chapter) ||
        (readerRoot && readerRoot.getAttribute('data-chapter')) ||
        (shareOpen && shareOpen.getAttribute('data-share-chapter')) ||
        1
      );
      if (!chNum || isNaN(chNum)) chNum = 1;
      var bkId = String(
        (readerContext && readerContext.bookId) ||
        (readerRoot && readerRoot.getAttribute('data-book-id')) ||
        (shareOpen && shareOpen.getAttribute('data-share-book')) ||
        'JHN'
      ).toUpperCase();
      var sRef =
        (readerContext && readerContext.shortRef) ||
        (readerRoot && readerRoot.getAttribute('data-short-ref')) ||
        (shareOpen && shareOpen.getAttribute('data-share-short-ref')) ||
        ('J ' + chNum);
      var slug =
        (readerContext && readerContext.slug) ||
        (readerRoot && readerRoot.getAttribute('data-slug')) ||
        'jana';
      var padCh = String(chNum).length < 2 ? ('0' + chNum) : String(chNum);
      var utmContent =
        (shareOpen && shareOpen.getAttribute('data-share-utm-content')) ||
        (bkId.toLowerCase() + '_' + padCh);
      var selectedVerseEl = document.querySelector('.bcc-v.is-selected[data-verse-num]');
      if (selectedVerseEl) {
        var vNum = selectedVerseEl.getAttribute('data-verse-num');
        var vTxt = selectedVerseEl.getAttribute('data-verse-text') || '';
        return {
          quote: '„' + vTxt + '” — ' + sRef + ',' + vNum + ' (Biblia Christian Culture)',
          url: 'https://polskieradio.cc/biblia-christian-culture/' + slug + '/' + chNum + '/#w' + vNum,
          utmContent: bkId.toLowerCase() + '_' + padCh
        };
      }
      var firstVerseEl = document.querySelector('.bcc-v[data-verse-num="1"]') || document.querySelector('.bcc-v[data-verse-num]');
      var fallbackQuote = firstVerseEl
        ? ('„' + (firstVerseEl.getAttribute('data-verse-text') || '') + '” — ' + sRef + ',' + (firstVerseEl.getAttribute('data-verse-num') || '1') + ' (Biblia Christian Culture)')
        : ('„Na początku już istniało Słowo. I Słowo było z Bogiem. I Bogiem było Słowo.” — J 1,1 (Biblia Christian Culture)');
      return {
        quote: (shareOpen && shareOpen.getAttribute('data-share-quote')) || fallbackQuote,
        url: (shareOpen && shareOpen.getAttribute('data-share-url')) || window.location.href.split('#')[0],
        utmContent: utmContent
      };
    }

    function appendQueryBeforeHash(rawUrl, queryStr) {
      var hashIdx = rawUrl.indexOf('#');
      var preHash = hashIdx >= 0 ? rawUrl.slice(0, hashIdx) : rawUrl;
      var hashPart = hashIdx >= 0 ? rawUrl.slice(hashIdx) : '';
      var sep = preHash.indexOf('?') >= 0 ? '&' : '?';
      return preHash + sep + queryStr + hashPart;
    }

    function prepareShareLinks(customQuote, customUrl, customUtmContent) {
      var defaults = resolveShareDefaults();
      var baseUrl = customUrl || defaults.url;
      var quote = customQuote || defaults.quote;
      var utmContent = customUtmContent || defaults.utmContent;
      var utmTail = 'utm_medium=social&utm_campaign=bcc_launch&utm_content=' + encodeURIComponent(utmContent);

      var wa = document.getElementById('bccShareWaLink');
      var fb = document.getElementById('bccShareFbLink');
      var xl = document.getElementById('bccShareXLink');
      if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent(quote + ' ' + appendQueryBeforeHash(baseUrl, 'utm_source=whatsapp&' + utmTail));
      if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(appendQueryBeforeHash(baseUrl, 'utm_source=facebook&' + utmTail));
      if (xl) xl.href = 'https://x.com/intent/tweet?text=' + encodeURIComponent(quote + ' ' + appendQueryBeforeHash(baseUrl, 'utm_source=x&' + utmTail));
      activeShare = { baseUrl: baseUrl, quote: quote, utmContent: utmContent };
      return activeShare;
    }

    activeShare = prepareShareLinks();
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
        if (navigator.clipboard) {
          navigator.clipboard.writeText(activeShare.quote + ' — ' + activeShare.baseUrl).then(function () {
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
          ctx.fillStyle = '#141513';
          ctx.fillRect(0, 0, 1080, 1080);
          ctx.strokeStyle = '#84662D';
          ctx.lineWidth = 2;
          ctx.strokeRect(48, 48, 984, 984);
          ctx.fillStyle = '#D3B77C';
          ctx.font = '600 22px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('BIBLIA CHRISTIAN CULTURE', 540, 130);
          ctx.fillStyle = '#EEE9DF';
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
          ctx.fillStyle = '#BCB3A4';
          ctx.font = '20px sans-serif';
          ctx.fillText('polskieradio.cc/biblia-christian-culture', 540, 960);

          var a = document.createElement('a');
          a.href = canvas.toDataURL('image/png');
          a.download = 'bcc-karta-cytatu-v' + rev + '.png';
          a.click();
          if (shareStatus) shareStatus.textContent = 'Wygenerowano i pobrano kartę cytatu PNG.';
          trackBcc('bcc_share', { method: 'quote_card_png' });
        } catch (_) {
          if (shareStatus) shareStatus.textContent = 'Nie udało się wygenerować karty PNG.';
        }
      });
    }

    document.querySelectorAll('[data-bcc-share-chan]').forEach(function (a) {
      a.addEventListener('click', function () {
        trackBcc('bcc_share', { method: a.getAttribute('data-bcc-share-chan') });
      });
    });

    var elevenOpen = document.getElementById('bccElevenOpen');
    var elevenMission = document.getElementById('bccMissionElevenBtn');
    [elevenOpen, elevenMission].forEach(function (btn) {
      if (btn) {
        btn.addEventListener('click', function () {
          openModal('bccElevenModal');
          trackBcc('bcc_listen_click', { method: 'elevenreader_modal' });
        });
      }
    });

    var elevenCopy = document.getElementById('bccElevenCopyTextUrlBtn');
    var elevenSt = document.getElementById('bccElevenStatus');
    var elevenModal = document.getElementById('bccElevenModal');
    var elevenDlLink = document.getElementById('bccElevenDownloadEpubLink');
    var cleanTextUrl =
      (readerContext && readerContext.cleanTextUrl) ||
      (elevenModal && elevenModal.getAttribute('data-clean-text-url')) ||
      'https://polskieradio.cc/biblia-christian-culture/jana/1/tekst/';
    var elevenEpubUrl =
      (readerContext && readerContext.epubUrl) ||
      (elevenModal && elevenModal.getAttribute('data-epub-url')) ||
      (elevenDlLink && elevenDlLink.getAttribute('href')) ||
      ('/biblia-christian-culture/exports/bcc-jana-01-pl-czytelnicze-v' + rev + '.epub');
    var elevenTitle =
      'Biblia Christian Culture — ' +
      ((readerContext && readerContext.bookName && readerContext.chapter)
        ? (readerContext.bookName + ' ' + readerContext.chapter)
        : ((elevenModal && elevenModal.getAttribute('data-book-label')) || 'Jana 1'));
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
        var epubFilename = (elevenEpubUrl.split('/').pop() || ('bcc-' + (readerContext && readerContext.slug || 'jana') + '.epub'));
        fetch(elevenEpubUrl)
          .then(function (r) {
            if (!r.ok) throw new Error('EPUB HTTP ' + r.status);
            return r.blob();
          })
          .then(function (blob) {
            var file = new File([blob], epubFilename, { type: 'application/epub+zip' });
            if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
              return navigator.share({ title: elevenTitle, files: [file] }).then(function () {
                if (elevenSt) elevenSt.textContent = 'Przekazano plik EPUB do systemowego udostępniania.';
              });
            }
            if (navigator.share) {
              return navigator.share({ title: elevenTitle, url: cleanTextUrl }).then(function () {
                if (elevenSt) elevenSt.textContent = 'Udostępniono link rozdziału.';
              });
            }
            if (navigator.clipboard) {
              return navigator.clipboard.writeText(cleanTextUrl).then(function () {
                if (elevenSt) elevenSt.textContent = 'Skopiowano adres czystego tekstu do wklejenia w ElevenReader.';
              });
            }
          })
          .catch(function () {
            if (elevenSt) elevenSt.textContent = 'Użyj przycisku „Pobierz EPUB” lub skopiuj adres czystego tekstu.';
          });
      });
    }

    return { prepareShareLinks: prepareShareLinks };
  }

  function initReader() {
    var root = document.getElementById('bccReaderRoot');
    if (!root) return {};

    var revision = root.getAttribute('data-revision') || '0.4.1';
    var status = root.getAttribute('data-status') || 'draft';
    var parsedBookId = root.getAttribute('data-book-id') || 'JHN';
    var parsedSlug = root.getAttribute('data-slug') || 'jana';
    var parsedChapter = Number(root.getAttribute('data-chapter') || 1);
    var parsedBookName = root.getAttribute('data-book-name') || (parsedBookId === '1JN' ? '1 List Jana' : 'Ewangelia Jana');
    var ctx = {
      bookId: parsedBookId,
      bookName: parsedBookName,
      slug: parsedSlug,
      chapter: parsedChapter,
      shortRef: root.getAttribute('data-short-ref') || ('J ' + parsedChapter),
      cleanTextUrl: root.getAttribute('data-clean-text-url') || ('https://polskieradio.cc/biblia-christian-culture/' + parsedSlug + '/' + parsedChapter + '/tekst/'),
      epubUrl: root.getAttribute('data-epub-url') || '',
      txtUrl: root.getAttribute('data-txt-url') || ('/biblia-christian-culture/exports/bcc-' + parsedSlug + '-01-pl-czytelnicze-v' + revision + '.txt'),
      revision: revision
    };

    saveJson(LAST_READ_KEY, {
      url: '/biblia-christian-culture/' + ctx.slug + '/' + ctx.chapter + '/',
      label: ctx.bookName + ' ' + ctx.chapter,
      revision: revision
    });

    trackBcc('bcc_chapter_view', {
      book: ctx.bookId,
      chapter: ctx.chapter,
      revision: revision,
      status: status
    });

    // Rozmiar czcionki i interlinia (Aa)
    var flow = document.querySelector('.bcc-verses');
    var fontPx = Number(localStorage.getItem(FONT_KEY) || 0);
    if (fontPx >= 16 && fontPx <= 36 && flow) {
      flow.style.setProperty('--bcc-font-px', fontPx + 'px');
    } else {
      fontPx = window.innerWidth <= 720 ? 20 : 22;
    }

    function setFontPx(px) {
      fontPx = Math.max(16, Math.min(36, px));
      if (flow) flow.style.setProperty('--bcc-font-px', fontPx + 'px');
      try { localStorage.setItem(FONT_KEY, String(fontPx)); } catch (_) {}
    }

    var downBtn = document.getElementById('bccFontDown');
    var upBtn = document.getElementById('bccFontUp');
    if (downBtn) downBtn.addEventListener('click', function () { setFontPx(fontPx - 2); });
    if (upBtn) upBtn.addEventListener('click', function () { setFontPx(fontPx + 2); });

    var savedLh = localStorage.getItem(LINE_HEIGHT_KEY);
    function applyLineHeight(val) {
      if (!val || !flow) return;
      flow.style.setProperty('--bcc-line-height', val);
      try { localStorage.setItem(LINE_HEIGHT_KEY, val); } catch (_) {}
      document.querySelectorAll('[data-set-lh]').forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-set-lh') === val ? 'true' : 'false');
      });
    }
    if (savedLh) applyLineHeight(savedLh);
    document.querySelectorAll('[data-set-lh]').forEach(function (btn) {
      btn.addEventListener('click', function () { applyLineHeight(btn.getAttribute('data-set-lh')); });
    });

    // Tryb skupienia i pełnoekranowa lektura
    var focusToggle = document.getElementById('bccFocusToggle');
    var fullscreenToggle = document.getElementById('bccFullscreenToggle');
    var focusExit = document.getElementById('bccFocusExitBtn');

    function syncExitLabel() {
      if (!focusExit) return;
      focusExit.textContent = document.body.classList.contains('bcc-fullscreen')
        ? 'Wyjdź z pełnego ekranu'
        : 'Wyjdź ze skupienia';
    }

    function setFocusMode(on) {
      document.body.classList.toggle('bcc-focus', on);
      if (focusToggle) {
        focusToggle.setAttribute('aria-pressed', on ? 'true' : 'false');
        focusToggle.textContent = on ? 'Wyjdź ze skupienia' : 'Skupienie';
      }
      syncExitLabel();
      if (on && root) root.scrollIntoView({ block: 'start' });
    }

    function setFullscreenMode(on) {
      document.body.classList.toggle('bcc-fullscreen', on);
      if (fullscreenToggle) {
        fullscreenToggle.setAttribute('aria-pressed', on ? 'true' : 'false');
        fullscreenToggle.textContent = on ? 'Zamknij pełny ekran' : 'Pełny ekran';
      }
      syncExitLabel();
      if (on) {
        if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(function () {});
        }
        if (root) root.scrollIntoView({ block: 'start' });
      } else if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    }

    if (focusToggle) focusToggle.addEventListener('click', function () { setFocusMode(!document.body.classList.contains('bcc-focus')); });
    if (fullscreenToggle) fullscreenToggle.addEventListener('click', function () { setFullscreenMode(!document.body.classList.contains('bcc-fullscreen')); });
    if (focusExit) {
      focusExit.addEventListener('click', function () {
        setFocusMode(false);
        setFullscreenMode(false);
      });
    }
    document.addEventListener('fullscreenchange', function () {
      if (!document.fullscreenElement && document.body.classList.contains('bcc-fullscreen')) {
        setFullscreenMode(false);
      }
    });

    // Eksponowanie patronatu dopiero po zakończeniu lektury rozdziału + pasek postępu czytania i pomiar GA4
    var missionPostRead = document.querySelector('.bcc-mission-postread');
    var endSentinel = document.getElementById('bccChapterEndSentinel');
    var progressBar = document.getElementById('bccReadProgress');
    var chapterEnteredAt = Date.now();
    var readCompleteTracked = false;

    function maybeTrackReadComplete(pct) {
      if (readCompleteTracked) return;
      if (pct >= 85 && (Date.now() - chapterEnteredAt) >= 8000) {
        readCompleteTracked = true;
        trackBcc('bcc_chapter_read_complete', {
          book: ctx.bookId,
          chapter: ctx.chapter,
          revision: revision
        });
      }
    }

    function updateReadProgress() {
      var doc = document.documentElement;
      var maxScroll = Math.max(1, (doc.scrollHeight || 1) - (window.innerHeight || 1));
      var pct = Math.max(0, Math.min(100, Math.round((window.scrollY / maxScroll) * 100)));
      if (progressBar) progressBar.style.width = pct + '%';
      maybeTrackReadComplete(pct);
    }
    window.addEventListener('scroll', updateReadProgress, { passive: true });
    updateReadProgress();

    if (missionPostRead) {
      if (endSentinel && 'IntersectionObserver' in window) {
        var obs = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              missionPostRead.classList.add('is-revealed');
              maybeTrackReadComplete(100);
              obs.disconnect();
            }
          });
        }, { rootMargin: '0px 0px -40px 0px', threshold: 0.05 });
        obs.observe(endSentinel);
      } else {
        missionPostRead.classList.add('is-revealed');
      }
    }

    // 4 warstwy: Przekład, Oryginał, Głębia, Osobiście
    var tabs = Array.from(document.querySelectorAll('[role="tab"][data-layer]'));
    function activateLayer(layerName, shouldTrack) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-layer') === layerName;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (shouldTrack !== false) {
        trackBcc('bcc_layer_toggle', { book: ctx.bookId, chapter: ctx.chapter, layer: layerName });
      }
    }
    tabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () { activateLayer(tab.getAttribute('data-layer'), true); });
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

    // Interakcja na wersecie
    var verseEls = Array.from(document.querySelectorAll('.bcc-v[data-verse-id]'));
    var menuEl = document.getElementById('bccVerseMenu');
    var menuTitle = document.getElementById('bccVerseMenuTitle');
    var fbMsg = document.getElementById('bccVerseFeedbackMsg');
    var noteEditor = document.getElementById('bccNoteEditor');
    var noteInput = document.getElementById('bccNoteInput');
    var propPanel = document.getElementById('bccProposalPanel');
    var propToggleBtn = document.getElementById('bccVerseProposeBtn');
    var propAltList = document.getElementById('bccVerseAlternativesList');
    var propAuthGate = document.getElementById('bccProposalAuthGate');
    var propLoginBtn = document.getElementById('bccProposalLoginBtn');
    var propForm = document.getElementById('bccProposalForm');
    var propAuthorEl = document.getElementById('bccProposalAuthor');
    var propText = document.getElementById('bccProposalText');
    var propRationale = document.getElementById('bccProposalRationale');
    var propConfirm = document.getElementById('bccProposalConfirm');
    var propStatus = document.getElementById('bccProposalStatus');
    var quotePreviewEl = document.getElementById('bccVerseQuotePreview');
    var activeVerseEl = null;
    var approvedProposalsMap = {};

    function getAnnotations() { return loadJson(ANNOT_KEY, {}); }
    function getLocalProposals() { return loadJson(PROPOSALS_KEY, {}); }

    function getCombinedProposalsCount(verseId) {
      var pub = Array.isArray(approvedProposalsMap[verseId]) ? approvedProposalsMap[verseId].length : 0;
      var loc = Array.isArray(getLocalProposals()[verseId]) ? getLocalProposals()[verseId].length : 0;
      return pub + loc;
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
          if (rec.bookmark) tags.push('zakładka');
          if (rec.note) tags.push('notatka');
          var altCount = getCombinedProposalsCount(id);
          if (altCount > 0) tags.push(altCount + ' alt.');
          badge.textContent = tags.length ? '(' + tags.join(', ') + ')' : '';
        }
      });
    }
    refreshVerseBadges();

    function syncProposalAuthUi() {
      var sess = getCurrentIdentitySession();
      if (sess) {
        if (propAuthGate) propAuthGate.hidden = true;
        if (propForm) propForm.hidden = false;
        if (propAuthorEl) propAuthorEl.textContent = sess.name || 'Zalogowany czytelnik';
      } else {
        if (propAuthGate) propAuthGate.hidden = false;
        if (propForm) propForm.hidden = true;
      }
    }
    authUiListeners.push(syncProposalAuthUi);
    syncProposalAuthUi();
    if (propLoginBtn) {
      propLoginBtn.addEventListener('click', function () {
        var st = document.getElementById('bccAuthStatus');
        if (st) st.textContent = '';
        openModal('bccAuthModal');
      });
    }

    function renderVerseProposals(verseId) {
      if (!propAltList) return;
      propAltList.innerHTML = '';
      var pubList = Array.isArray(approvedProposalsMap[verseId]) ? approvedProposalsMap[verseId] : [];
      var locList = Array.isArray(getLocalProposals()[verseId]) ? getLocalProposals()[verseId] : [];

      if (!pubList.length && !locList.length) {
        var empty = document.createElement('p');
        empty.className = 'bcc-status-note';
        empty.textContent = 'Brak zatwierdzonych propozycji społeczności dla tego wersetu. Zaloguj się na tej stronie, aby zaproponować własne brzmienie.';
        propAltList.appendChild(empty);
        return;
      }

      pubList.forEach(function (item) {
        var card = document.createElement('article');
        card.className = 'bcc-alt-card';
        var meta = document.createElement('div');
        meta.className = 'bcc-alt-meta';
        var badge = document.createElement('span');
        badge.className = 'bcc-alt-badge';
        badge.textContent = 'Alternatywa społeczności (zatwierdzona L0)';
        var who = document.createElement('span');
        who.textContent = item.authorName || 'Czytelnik BCC';
        meta.appendChild(badge);
        meta.appendChild(who);
        var txt = document.createElement('p');
        txt.className = 'bcc-alt-text';
        txt.textContent = item.text || '';
        card.appendChild(meta);
        card.appendChild(txt);
        if (item.rationale) {
          var rat = document.createElement('p');
          rat.className = 'bcc-alt-rationale';
          rat.textContent = item.rationale;
          card.appendChild(rat);
        }
        propAltList.appendChild(card);
      });

      locList.forEach(function (item, idx) {
        var card = document.createElement('article');
        card.className = 'bcc-alt-card';
        var meta = document.createElement('div');
        meta.className = 'bcc-alt-meta';
        var badge = document.createElement('span');
        badge.className = 'bcc-alt-badge';
        badge.textContent = 'Twoja propozycja robocza (oczekuje na moderację L0)';
        var who = document.createElement('span');
        who.textContent = item.authorName || 'Ty';
        meta.appendChild(badge);
        meta.appendChild(who);
        var txt = document.createElement('p');
        txt.className = 'bcc-alt-text';
        txt.textContent = item.text || '';
        card.appendChild(meta);
        card.appendChild(txt);
        if (item.rationale) {
          var rat = document.createElement('p');
          rat.className = 'bcc-alt-rationale';
          rat.textContent = item.rationale;
          card.appendChild(rat);
        }
        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'bcc-btn';
        delBtn.style.marginTop = '8px';
        delBtn.textContent = 'Usuń szkic propozycji';
        delBtn.addEventListener('click', function () {
          var store = getLocalProposals();
          var arr = Array.isArray(store[verseId]) ? store[verseId] : [];
          arr.splice(idx, 1);
          if (arr.length) store[verseId] = arr;
          else delete store[verseId];
          saveJson(PROPOSALS_KEY, store);
          refreshVerseBadges();
          renderVerseProposals(verseId);
        });
        card.appendChild(delBtn);
        propAltList.appendChild(card);
      });
    }

    fetch('/biblia-christian-culture/data/community-proposals.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (payload) {
        if (!payload || !Array.isArray(payload.proposals)) return;
        var map = {};
        payload.proposals.forEach(function (p) {
          if (!p || !p.verseId) return;
          if (!map[p.verseId]) map[p.verseId] = [];
          map[p.verseId].push(p);
        });
        approvedProposalsMap = map;
        refreshVerseBadges();
        if (activeVerseEl) renderVerseProposals(activeVerseEl.getAttribute('data-verse-id'));
      })
      .catch(function () {});

    function syncVerseActionStates(rec) {
      var hl = document.getElementById('bccVerseHighlightBtn');
      var bm = document.getElementById('bccVerseBookmarkBtn');
      var nt = document.getElementById('bccVerseNoteToggleBtn');
      if (hl) {
        hl.textContent = rec.highlight ? 'Usuń podkreślenie' : 'Podkreśl';
        hl.setAttribute('aria-pressed', rec.highlight ? 'true' : 'false');
      }
      if (bm) {
        bm.textContent = rec.bookmark ? 'Usuń zakładkę' : 'Zakładka';
        bm.setAttribute('aria-pressed', rec.bookmark ? 'true' : 'false');
      }
      if (nt) {
        nt.textContent = rec.note ? 'Edytuj notatkę' : 'Notatka / Pisanie';
      }
    }

    function selectVerse(el) {
      verseEls.forEach(function (v) { v.classList.remove('is-selected'); });
      activeVerseEl = el;
      if (!el || !menuEl) return;
      el.classList.add('is-selected');
      var hostPara = el.closest('.bcc-para');
      if (hostPara && hostPara.parentNode) {
        hostPara.parentNode.insertBefore(menuEl, hostPara.nextSibling);
      }
      var id = el.getAttribute('data-verse-id');
      var num = el.getAttribute('data-verse-num');
      var txt = el.getAttribute('data-verse-text') || '';
      var rec = getAnnotations()[id] || {};
      menuEl.querySelectorAll('[data-study-verse]').forEach(function (link) {
        link.hidden = link.dataset.studyVerse !== id;
      });
      if (menuTitle) menuTitle.textContent = ctx.shortRef + ',' + num + ' · Biblia Christian Culture';
      if (quotePreviewEl) {
        quotePreviewEl.textContent = '„' + (txt.length > 180 ? txt.slice(0, 177).trim() + '…' : txt) + '”';
      }
      syncVerseActionStates(rec);
      var fbLink = document.getElementById('bccVerseFeedbackLink');
      if (fbLink) fbLink.href = '/biblia-christian-culture/zglos-uwage/?verse=' + encodeURIComponent(id) + '&rev=' + encodeURIComponent(revision);
      if (noteInput) noteInput.value = rec.note || '';
      if (noteEditor) noteEditor.hidden = !rec.note;
      if (propPanel) {
        var hasAlt = getCombinedProposalsCount(id) > 0;
        propPanel.hidden = !hasAlt;
      }
      if (propStatus) propStatus.textContent = '';
      syncProposalAuthUi();
      renderVerseProposals(id);
      if (fbMsg) fbMsg.textContent = '';
      menuEl.hidden = false;
      try {
        window.dispatchEvent(new CustomEvent('bcc:verse-selected', {
          detail: { el: el, verseId: id, verseNum: Number(num), verseText: txt, ctx: ctx }
        }));
      } catch (_) {}
      trackBcc('bcc_verse_action', { action: 'open', book: ctx.bookId, chapter: ctx.chapter });
    }

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuEl && !menuEl.hidden) {
        var anyOpenOverlay = document.querySelector('.bcc-modal-backdrop:not([hidden]), .bcc-drawer-backdrop:not([hidden])');
        if (!anyOpenOverlay) {
          menuEl.hidden = true;
          verseEls.forEach(function (v) { v.classList.remove('is-selected'); });
        }
      }
    });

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

    function focusLinkedVerse() {
      if (!/^#w\d+$/.test(location.hash)) return;
      var verse = document.getElementById(location.hash.slice(1));
      if (!verse || !verse.matches('.bcc-v')) return;
      verse.focus({preventScroll:true});
      verse.scrollIntoView({block:'center'});
    }
    window.addEventListener('pageshow', focusLinkedVerse);
    window.addEventListener('hashchange', focusLinkedVerse);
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
        var citation = '„' + txt + '” — ' + ctx.shortRef + ',' + num + ' (Biblia Christian Culture) https://polskieradio.cc/biblia-christian-culture/' + ctx.slug + '/' + ctx.chapter + '/#w' + num;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(citation).then(function () {
            if (fbMsg) fbMsg.textContent = 'Skopiowano werset z odniesieniem i wersją.';
            trackBcc('bcc_share', { method: 'verse_copy', book: ctx.bookId, chapter: ctx.chapter });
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
        syncVerseActionStates(all[id] || {});
        if (fbMsg) fbMsg.textContent = all[id].highlight ? 'Podkreślono werset.' : 'Usunięto podkreślenie.';
        trackBcc('bcc_verse_action', { action: 'highlight', book: ctx.bookId, chapter: ctx.chapter });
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
        syncVerseActionStates(all[id] || {});
        if (fbMsg) fbMsg.textContent = all[id].bookmark ? 'Dodano zakładkę lokalną.' : 'Usunięto zakładkę.';
        trackBcc('bcc_verse_action', { action: 'bookmark', book: ctx.bookId, chapter: ctx.chapter });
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
    if (propToggleBtn && propPanel) {
      propToggleBtn.addEventListener('click', function () {
        propPanel.hidden = !propPanel.hidden;
        if (!propPanel.hidden && activeVerseEl) {
          syncProposalAuthUi();
          renderVerseProposals(activeVerseEl.getAttribute('data-verse-id'));
          if (propText && propForm && !propForm.hidden) propText.focus();
        }
      });
    }
    if (propForm) {
      propForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!activeVerseEl) return;
        var sess = getCurrentIdentitySession();
        if (!sess) {
          syncProposalAuthUi();
          return;
        }
        var wording = (propText && propText.value || '').trim();
        var rationale = (propRationale && propRationale.value || '').trim();
        if (wording.length < 4) {
          if (propStatus) propStatus.textContent = 'Wpisz proponowane brzmienie wersetu (minimum 4 znaki).';
          return;
        }
        if (propConfirm && !propConfirm.checked) {
          if (propStatus) propStatus.textContent = 'Zaznacz potwierdzenie, że propozycja ma charakter sugestii społecznościowej.';
          return;
        }
        var id = activeVerseEl.getAttribute('data-verse-id');
        var num = activeVerseEl.getAttribute('data-verse-num');
        var store = getLocalProposals();
        if (!Array.isArray(store[id])) store[id] = [];
        store[id].push({
          verseId: id,
          verseRef: ctx.shortRef + ',' + num,
          authorName: sess.name || sess.displayName || 'Czytelnik Lumina',
          authorUid: sess.uid || null,
          text: wording,
          rationale: rationale,
          status: 'pending_l0',
          createdAt: new Date().toISOString()
        });
        saveJson(PROPOSALS_KEY, store);
        if (propText) propText.value = '';
        if (propRationale) propRationale.value = '';
        if (propConfirm) propConfirm.checked = false;
        var payloadText = '[BCC Propozycja] ' + ctx.shortRef + ',' + num + ' (' + id + ', v' + revision + ') | Autor: ' + (sess.name || sess.displayName || 'Czytelnik') + ' | Brzmienie: „' + wording + '”' + (rationale ? ' | Uzasadnienie: ' + rationale : '');
        if (navigator.clipboard) navigator.clipboard.writeText(payloadText).catch(function () {});
        refreshVerseBadges();
        renderVerseProposals(id);
        if (propStatus) {
          propStatus.textContent = 'Zapisano propozycję do kolejki moderacji L0 (i skopiowano do schowka). Publicznie pojawi się po zatwierdzeniu przez redakcję.';
        }
        trackBcc('bcc_proposal_draft', { book: ctx.bookId, chapter: ctx.chapter });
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
        syncVerseActionStates(all[id] || {});
        if (fbMsg) fbMsg.textContent = 'Zapisano prywatną notatkę lokalnie.';
        trackBcc('bcc_verse_action', { action: 'note_save', book: ctx.bookId, chapter: ctx.chapter });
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
        syncVerseActionStates(all[id] || {});
        if (fbMsg) fbMsg.textContent = 'Usunięto notatkę.';
      });
    }

    var origJump = document.getElementById('bccVerseOrigBtn');
    if (origJump) {
      origJump.addEventListener('click', function () {
        activateLayer('oryginal');
        var targetId = activeVerseEl ? ('orig-' + activeVerseEl.getAttribute('data-verse-id')) : '';
        var origCard = targetId ? document.getElementById(targetId) : null;
        var panel = document.getElementById('panel-oryginal');
        if (origCard) origCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

    var personalJump = document.getElementById('bccVersePersonalBtn');
    if (personalJump) {
      personalJump.addEventListener('click', function () {
        activateLayer('osobiscie');
        var panel = document.getElementById('panel-osobiscie');
        if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    // Wbudowany odsłuch (Web Speech API)
    var audioToggle = document.getElementById('bccAudioToggle');
    var audioBar = document.getElementById('bccAudioBar');
    var playBtn = document.getElementById('bccAudioPlayBtn');
    var pauseBtn = document.getElementById('bccAudioPauseBtn');
    var stopBtn = document.getElementById('bccAudioStopBtn');
    var rateSel = document.getElementById('bccAudioRate');
    var voiceSel = document.getElementById('bccAudioVoice');
    var audioStatus = document.getElementById('bccAudioStatus');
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
      clearSpeakingHighlight();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      if (audioStatus) audioStatus.textContent = 'Odsłuch zatrzymany.';
    }

    var listenActiveSec = 0;
    var fired60 = false;
    var fired300 = false;
    var listenTimer = window.setInterval(function () {
      try {
        if ('speechSynthesis' in window && window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
          listenActiveSec += 1;
          if (!fired60 && listenActiveSec >= 60) {
            fired60 = true;
            trackBcc('bcc_listen_60s', { book: ctx.bookId, chapter: ctx.chapter, method: 'webspeech' });
          }
          if (!fired300 && listenActiveSec >= 300) {
            fired300 = true;
            trackBcc('bcc_listen_300s', { book: ctx.bookId, chapter: ctx.chapter, method: 'webspeech' });
          }
        }
      } catch (_) {}
    }, 1000);

    function speakFromIndex(idx) {
      if (!('speechSynthesis' in window)) {
        if (audioStatus) {
          audioStatus.innerHTML = 'Ta przeglądarka nie obsługuje lektora. Skorzystaj z <a href="' + ctx.txtUrl + '" download>pliku TXT</a> lub ElevenReader.';
        }
        return;
      }
      var voices = window.speechSynthesis.getVoices() || [];
      window.speechSynthesis.cancel();
      stopRequested = false;

      function nextVerse(i) {
        if (stopRequested || i >= verseEls.length) {
          clearSpeakingHighlight();
          if (!stopRequested && audioStatus) audioStatus.textContent = 'Zakończono odsłuch rozdziału.';
          return;
        }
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
        if (audioStatus) audioStatus.textContent = 'Czytanie: ' + ctx.shortRef + ',' + el.getAttribute('data-verse-num');
        utter.onend = function () { if (!stopRequested) nextVerse(i + 1); };
        utter.onerror = function () {
          clearSpeakingHighlight();
          if (audioStatus) audioStatus.textContent = 'Nie udało się odtworzyć głosu — skorzystaj z TXT lub ElevenReader.';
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
        trackBcc('bcc_listen_click', { method: 'webspeech', book: ctx.bookId, chapter: ctx.chapter });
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
        trackBcc('bcc_listen_click', { method: 'webspeech_from_verse', book: ctx.bookId, chapter: ctx.chapter });
      });
    }

    // Dolny pasek mobilny + gest swipe lewo/prawo między rozdziałami
    var mobBookBtn = document.getElementById('bccMobileBookBtn');
    if (mobBookBtn) {
      mobBookBtn.addEventListener('click', function () { openModal('bccBookDrawer'); });
    }
    var mobAaBtn = document.getElementById('bccMobileAaBtn');
    if (mobAaBtn) {
      mobAaBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var aaPop = document.getElementById('bccAaPopover');
        var aaBtn = document.getElementById('bccAaBtn');
        if (aaPop) {
          var next = !aaPop.hidden;
          aaPop.hidden = next;
          if (aaBtn) aaBtn.setAttribute('aria-expanded', next ? 'false' : 'true');
          if (!aaPop.hidden) window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }
    var mobListenBtn = document.getElementById('bccMobileListenBtn');
    if (mobListenBtn && audioBar) {
      mobListenBtn.addEventListener('click', function () {
        audioBar.hidden = false;
        if (audioToggle) audioToggle.setAttribute('aria-expanded', 'true');
        if ('speechSynthesis' in window && window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
          window.speechSynthesis.pause();
          if (audioStatus) audioStatus.textContent = 'Wstrzymano odtwarzanie.';
        } else {
          var idx = activeVerseEl ? verseEls.indexOf(activeVerseEl) : 0;
          speakFromIndex(idx >= 0 ? idx : 0);
          trackBcc('bcc_listen_click', { method: 'mobile_bar_webspeech', book: ctx.bookId, chapter: ctx.chapter });
        }
      });
    }

    var swipeSurface = document.querySelector('.bcc-verses');
    var prevUrl = root.getAttribute('data-prev-url') || '';
    var nextUrl = root.getAttribute('data-next-url') || '';
    if (swipeSurface && (prevUrl || nextUrl)) {
      var sx = 0;
      var sy = 0;
      swipeSurface.addEventListener('touchstart', function (e) {
        if (!e.changedTouches || !e.changedTouches.length) return;
        sx = e.changedTouches[0].clientX;
        sy = e.changedTouches[0].clientY;
      }, { passive: true });
      swipeSurface.addEventListener('touchend', function (e) {
        if (!e.changedTouches || !e.changedTouches.length) return;
        if (document.querySelector('.bcc-modal-backdrop:not([hidden]), .bcc-drawer-backdrop:not([hidden])')) return;
        var sel = window.getSelection && window.getSelection();
        if (sel && String(sel.toString() || '').trim()) return;
        var dx = e.changedTouches[0].clientX - sx;
        var dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 75 && Math.abs(dx) > Math.abs(dy) * 2.2) {
          if (dx > 0 && prevUrl) window.location.href = prevUrl;
          else if (dx < 0 && nextUrl) window.location.href = nextUrl;
        }
      }, { passive: true });
    }

    window.addEventListener('pagehide', function () {
      clearInterval(listenTimer);
      stopSpeech();
    });
    window.__bccReaderBridge = {
      ctx: ctx,
      getActiveVerseEl: function () { return activeVerseEl; },
      getAnnotations: getAnnotations,
      saveAnnotations: function (all) {
        saveJson(ANNOT_KEY, all);
        refreshVerseBadges();
        if (activeVerseEl) syncVerseActionStates(all[activeVerseEl.getAttribute('data-verse-id')] || {});
      },
      refreshVerseBadges: refreshVerseBadges
    };
    if (!document.getElementById('bccStudiumBridgeScript')) {
      var bridgeScript = document.createElement('script');
      bridgeScript.id = 'bccStudiumBridgeScript';
      bridgeScript.src = '/biblia-christian-culture/js/bcc-studium-bridge.js?v=20261228_c47';
      bridgeScript.defer = true;
      document.head.appendChild(bridgeScript);
    }
    return Object.assign(ctx, {
      onShareActiveVerse: function (missionTools) {
        var shareBtn = document.getElementById('bccVerseShareBtn');
        if (shareBtn) {
          shareBtn.addEventListener('click', function () {
            if (!activeVerseEl) return;
            var num = activeVerseEl.getAttribute('data-verse-num');
            var txt = activeVerseEl.getAttribute('data-verse-text');
            var chNum = Number(ctx.chapter || 1);
            var padCh = String(chNum).length < 2 ? ('0' + chNum) : String(chNum);
            var utmContent = String(ctx.bookId || 'JHN').toLowerCase() + '_' + padCh;
            missionTools.prepareShareLinks(
              '„' + txt + '” — ' + ctx.shortRef + ',' + num + ' (Biblia Christian Culture)',
              'https://polskieradio.cc/biblia-christian-culture/' + ctx.slug + '/' + chNum + '/#w' + num,
              utmContent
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
      var ref = vInput ? vInput.value.trim() : 'JHN.1.1';
      var rev = rInput ? rInput.value.trim() : '0.4.0';
      var cat = (document.getElementById('bccFbCategory') && document.getElementById('bccFbCategory').value) || 'filologia';
      var summary = '[BCC Uwaga] ' + ref + ' (v' + rev + ', ' + cat + '): ' + body;
      if (navigator.clipboard) navigator.clipboard.writeText(summary).catch(function () {});
      if (st) st.textContent = 'Przygotowano treść zgłoszenia redakcyjnego (skopiowano do schowka). Uwaga nie zmienia tekstu automatycznie bez przeglądu redakcyjnego.';
    });
  }

  wireGlobalOverlays();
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
