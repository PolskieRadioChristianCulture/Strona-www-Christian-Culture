/**
 * ══════════════════════════════════════════════════════════════════════════
 * CC POLONIA & GLOBAL HUB — ZEWER DLA POLONII ŚWIATOWEJ I ODBIORCY EN
 * Dyrektywa L0: 29.10.2026 — Dostosowanie do odbiorcy EN i Polonii na świecie
 * ══════════════════════════════════════════════════════════════════════════
 * - Zegar 4 głównych stref Polonii: Warszawa, Londyn, Nowy Jork, Chicago
 * - Elegancki, dostępny przełącznik języka PL | EN (WCAG 2.2 AA, min. 44px)
 * - Bezpieczna analityka GA4: rejestracja obecności ośrodków Polonii
 * - Płynne tłumaczenie kluczowych elementów interfejsu (in-place i18n)
 * ══════════════════════════════════════════════════════════════════════════
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'cc_user_lang_choice';
  var COOKIE_NAME = 'cc_lang_pref';

  // 1. ZEGAR CZASU ŚWIATOWEGO POLONII
  var DIASPORA_HUBS = [
    { id: 'waw', name: 'Warszawa', flag: '🇵🇱', tz: 'Europe/Warsaw', label: 'Polska' },
    { id: 'lon', name: 'Londyn', flag: '🇬🇧', tz: 'Europe/London', label: 'UK & Irlandia' },
    { id: 'nyc', name: 'Nowy Jork', flag: '🇺🇸', tz: 'America/New_York', label: 'USA Wschód' },
    { id: 'chi', name: 'Chicago', flag: '🇺🇸', tz: 'America/Chicago', label: 'USA Midwest' }
  ];

  function formatTime(tz) {
    try {
      return new Intl.DateTimeFormat('pl-PL', {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(new Date());
    } catch (_) {
      return '--:--:--';
    }
  }

  function initPoloniaClocks() {
    // Dyrektywa Dowódcy: Zegar Polonii został usunięty, aby nie zasłaniał transmisji wideo na polskieradio.cc
    try {
      var containers = document.querySelectorAll('[data-cc-polonia-clock], .cc-polonia-clock-wrap');
      containers.forEach(function (el) { el.remove(); });
    } catch (_) {}
  }

  // 2. LOGIKA JĘZYKA (PL | EN)
  function getCurrentLang() {
    var m = location.pathname.match(/^\/(en|de|es|pt|fr|uk|ru|ar|zh|hi|bn|id|ur|sw)(\/|$)/);
    if (m) return m[1];
    if (window.CCHomeLanguage) return window.CCHomeLanguage.get();
    try {
      var choice = localStorage.getItem(STORAGE_KEY);
      if (choice === 'en' || choice === 'pl') return choice;
      if (localStorage.getItem('lumina_lang') === 'en') return 'en';
    } catch (_) {}
    return 'pl';
  }

  function setLanguage(lang) {
    var homes = { pl: '/', en: '/en/', de: '/de/', es: '/es/', pt: '/pt/', fr: '/fr/', uk: '/uk/', ru: '/ru/', ar: '/ar/', zh: '/zh/', hi: '/hi/', bn: '/bn/', id: '/id/', ur: '/ur/', sw: '/sw/' };
    if (!homes[lang]) return;
    var onHome = /^\/(index\.html)?$/.test(location.pathname) || /^\/(en|de|es|pt|fr|uk|ru|ar|zh|hi|bn|id|ur|sw)\/?(index\.html)?$/.test(location.pathname);
    if ((lang !== 'pl' && lang !== 'en') || onHome) {
      try { localStorage.setItem(STORAGE_KEY, lang); } catch (_) {}
      location.href = homes[lang];
      return;
    }
    if (window.CCHomeLanguage) {
      window.CCHomeLanguage.choose(lang);
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, lang);
      localStorage.setItem('lumina_lang', lang);
      if (lang === 'en') {
        sessionStorage.setItem('lumina_explicit_en', '1');
        document.cookie = COOKIE_NAME + '=en; path=/; max-age=31536000; SameSite=Lax';
        document.cookie = 'googtrans=/pl/en; path=/;';
      } else {
        sessionStorage.removeItem('lumina_explicit_en');
        document.cookie = COOKIE_NAME + '=pl; path=/; max-age=31536000; SameSite=Lax';
        document.cookie = 'googtrans=/pl/pl; path=/;';
      }
    } catch (_) {}

    document.documentElement.lang = lang;

    if (window.ccTrackPolonia) {
      window.ccTrackPolonia('language_switch', { to_lang: lang });
    }

    applyTranslations(lang);
    updateSwitcherButtons(lang);

    try {
      window.dispatchEvent(new CustomEvent('ccLanguageChanged', { detail: { lang: lang } }));
    } catch (_) {}
  }

  // Słownik tłumaczeń dla 3 kluczowych stron
  var DICTIONARY = {
    // index.html
    'main_listen_live': { pl: 'SŁUCHAJ NA ŻYWO', en: 'LISTEN LIVE' },
    'main_live_badge': { pl: 'TERAZ:', en: 'NOW:' },
    'main_next_badge': { pl: 'NASTĘPNIE', en: 'NEXT' },
    'main_menu_title': { pl: 'Centrum nawigacyjne chrześcijańskiego radia, telewizji, mediów i usług', en: 'Navigation center for Christian radio, TV, media & ministry' },
    'main_channels_btn': { pl: 'Wszystkie Kanały Radiowe', en: 'All Radio Channels' },
    'main_search_ph': { pl: 'Czego szukasz w ekosystemie Christian Culture?', en: 'Search Christian Culture ecosystem...' },
    'main_diaspora_welcome': { pl: 'Pozdrawiamy Polonię na całym świecie', en: 'Welcoming our global Polish diaspora & international friends' },
    
    // master-live.html
    'master_unmute': { pl: 'KLIKNIJ W DOWOLNYM MIEJSCU, ABY WŁĄCZYĆ DŹWIĘK TRANSMISJI NA ŻYWO', en: 'CLICK ANYWHERE TO UNMUTE 24/7 LIVE BROADCAST' },
    'master_live_badge': { pl: 'NA ŻYWO', en: 'LIVE' },
    'master_now_broadcasting': { pl: 'TERAZ W EMISJI', en: 'ON AIR NOW' },
    'master_bible_singing': { pl: 'BIBLIA ŚPIEWANA & WORSHIP 24/7', en: 'SINGING BIBLE & WORSHIP 24/7' },
    'master_bible_sub': { pl: 'Całodobowa transmisja Słowa Bożego i pieśni chwały', en: '24/7 broadcast of God\'s Word and songs of praise' },
    'master_dekalog_title': { pl: 'Boży Dekalog', en: 'The Ten Commandments' },
    
    // player.html
    'player_hero_title': { pl: 'Biblia czytana <span class="gold-gradient-text">24 godziny</span> na dobę, 7 dni w tygodniu.', en: 'Scripture proclaimed <span class="gold-gradient-text">24 hours</span> a day, 7 days a week.' },
    'player_hero_subtitle': { pl: 'Doświadczaj żywego Słowa Bożego bez przerw, w doskonałej jakości studyjnej lektora.', en: 'Experience the living Word of God continuously in pristine studio voiceover quality.' },
    'player_play': { pl: 'Odtwarzaj', en: 'Play' },
    'player_pause': { pl: 'Pauza', en: 'Pause' },
    'player_stations_title': { pl: 'Stacje Radiowe & Strumienie na Żywo', en: 'Radio Stations & Live Streams' },
    'player_stations_sub': { pl: 'Radio na żywo i playlisty', en: 'Live radio & playlists' },
    'player_verse_title': { pl: 'Słowo Dnia', en: 'Word of the Day' },
    'player_open_bible': { pl: 'Otwórz w Biblii', en: 'Open in Scripture' }
  };

  function applyTranslations(lang) {
    var isEn = lang === 'en';

    // 1. Elementy z atrybutem data-cc-i18n
    document.querySelectorAll('[data-cc-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-cc-i18n');
      if (DICTIONARY[key]) {
        el.innerHTML = DICTIONARY[key][isEn ? 'en' : 'pl'];
      }
    });

    // 2. Elementy z bezpośrednim data-cc-i18n-en i data-cc-i18n-pl
    document.querySelectorAll('[data-cc-i18n-en]').forEach(function (el) {
      if (!el.hasAttribute('data-cc-i18n-pl')) {
        el.setAttribute('data-cc-i18n-pl', el.innerHTML);
      }
      el.innerHTML = isEn ? el.getAttribute('data-cc-i18n-en') : el.getAttribute('data-cc-i18n-pl');
    });

    // 3. Specjalne dopasowania per strona
    // Wywołanie dedykowanego i18n dla master-live.html
    if (typeof window.updateMasterLiveLanguage === 'function') {
      try {
        window.updateMasterLiveLanguage(lang);
      } catch (e) {
        console.warn('updateMasterLiveLanguage error:', e);
      }
    }

    // Strona master-live.html: banner unmute
    var unmuteBanner = document.querySelector('#masterUnmuteBanner span');
    if (unmuteBanner) {
      unmuteBanner.textContent = isEn
        ? 'CLICK ANYWHERE TO UNMUTE 24/7 LIVE BROADCAST'
        : 'KLIKNIJ W DOWOLNYM MIEJSCU, ABY WŁĄCZYĆ DŹWIĘK TRANSMISJI NA ŻYWO';
    }

    // Strona player.html: hero badge & play button
    var heroSub = document.getElementById('hero-subtitle');
    if (heroSub && !heroSub.hasAttribute('data-cc-i18n-pl')) {
      heroSub.setAttribute('data-cc-i18n-pl', heroSub.innerHTML);
      heroSub.setAttribute('data-cc-i18n-en', 'Experience the living Word of God continuously in pristine studio voiceover quality.');
    }
    if (heroSub) {
      heroSub.innerHTML = isEn ? heroSub.getAttribute('data-cc-i18n-en') : heroSub.getAttribute('data-cc-i18n-pl');
    }

    var heroTitle = document.getElementById('hero-title');
    if (heroTitle && !heroTitle.hasAttribute('data-cc-i18n-pl')) {
      heroTitle.setAttribute('data-cc-i18n-pl', heroTitle.innerHTML);
      heroTitle.setAttribute('data-cc-i18n-en', 'Scripture proclaimed <span class="gold-gradient-text">24 hours</span> a day, 7 days a week.');
    }
    if (heroTitle) {
      heroTitle.innerHTML = isEn ? heroTitle.getAttribute('data-cc-i18n-en') : heroTitle.getAttribute('data-cc-i18n-pl');
    }

    var heroPlayLabel = document.getElementById('hero-play-label');
    if (heroPlayLabel) {
      var isPlaying = heroPlayLabel.textContent === 'Pauza' || heroPlayLabel.textContent === 'Pause';
      heroPlayLabel.textContent = isPlaying ? (isEn ? 'Pause' : 'Pauza') : (isEn ? 'Play' : 'Odtwarzaj');
    }

    // Odświeżenie zegarów po zmianie języka
    var poloniaLabels = document.querySelectorAll('.cc-polonia-clock-wrap > span:first-child');
    poloniaLabels.forEach(function (lbl) {
      lbl.innerHTML = '<i class="fa-solid fa-earth-americas" style="font-size:12px;"></i> ' + (isEn ? 'Global Polonia Clock:' : 'Czas Polonii:');
    });
  }

  function updateSwitcherButtons(lang) {
    document.querySelectorAll('.cc-jezyki-label').forEach(function (el) {
      el.textContent = ({ pl: 'Języki', en: 'Languages', de: 'Sprachen', es: 'Idiomas', pt: 'Idiomas', fr: 'Langues', uk: 'Мови', ru: 'Языки', ar: 'اللغات', zh: '语言', hi: 'भाषाएँ', bn: 'ভাষা', id: 'Bahasa', ur: 'زبانیں', sw: 'Lugha' })[lang] || 'Języki';
    });
    document.querySelectorAll('button.cc-jezyki-item').forEach(function (item) {
      var active = item.getAttribute('data-lang') === lang;
      item.setAttribute('aria-checked', active ? 'true' : 'false');
      if (active) item.setAttribute('aria-current', 'true'); else item.removeAttribute('aria-current');
    });
    document.querySelectorAll('.cc-lang-pill-btn').forEach(function (btn) {
      var target = btn.getAttribute('data-lang');
      var isActive = target === lang;
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      if (isActive) {
        btn.style.background = '#d4af37';
        btn.style.color = '#0a0a0f';
        btn.style.fontWeight = '800';
        btn.style.boxShadow = '0 2px 8px rgba(212, 175, 55, 0.35)';
      } else {
        btn.style.background = 'transparent';
        btn.style.color = '#cbd5e1';
        btn.style.fontWeight = '600';
        btn.style.boxShadow = 'none';
      }
    });
  }

  var CC_LANGUAGES = [
    { code: 'pl', name: 'Polski', active: true },
    { code: 'en', name: 'English', active: true },
    { code: 'de', name: 'Deutsch', active: true },
    { code: 'es', name: 'Español', active: true },
    { code: 'pt', name: 'Português', active: true },
    { code: 'fr', name: 'Français', active: true },
    { code: 'uk', name: 'Українська', active: true },
    { code: 'ru', name: 'Русский', active: true },
    { code: 'ar', name: 'العربية', active: true },
    { code: 'zh', name: '中文', active: true },
    { code: 'hi', name: 'हिन्दी', active: true },
    { code: 'bn', name: 'বাংলা', active: true },
    { code: 'id', name: 'Bahasa Indonesia', active: true },
    { code: 'ur', name: 'اردو', active: true },
    { code: 'sw', name: 'Kiswahili', active: true }
  ];

  function ccJezykiEnabled() {
    try {
      if (/[?&]jezyki=0(?:&|$)/.test(location.search)) {
        localStorage.setItem('cc_jezyki_off', '1');
        return false;
      }
      if (/[?&]jezyki=1(?:&|$)/.test(location.search)) {
        localStorage.removeItem('cc_jezyki_off');
        return true;
      }
      return localStorage.getItem('cc_jezyki_off') !== '1';
    } catch (_) { return true; }
  }

  function ccJezykiStyles() {
    if (document.getElementById('cc-jezyki-styles')) return;
    var style = document.createElement('style');
    style.id = 'cc-jezyki-styles';
    style.textContent = [
      '.cc-jezyki-wrap{position:relative;display:flex;align-items:center}',
      '.cc-jezyki-btn{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,122,0,.65);background:#0a0a0a;color:#fff;font:700 14px/1 system-ui,sans-serif;cursor:pointer}',
      '.cc-jezyki-btn:hover,.cc-jezyki-btn:focus-visible{border-color:#ff7a00;outline:2px solid rgba(255,122,0,.45);outline-offset:2px}',
      '.cc-jezyki-btn svg{width:18px;height:18px;fill:none;stroke:#ff7a00;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}',
      '.cc-jezyki-panel{position:absolute;top:calc(100% + 10px);right:0;z-index:10000;width:min(320px,88vw);max-height:min(70vh,560px);overflow:auto;background:#0a0a0a;color:#fff;border:1px solid rgba(255,122,0,.55);border-radius:18px;padding:10px;box-shadow:0 18px 50px rgba(0,0,0,.45)}',
      '.cc-jezyki-panel[hidden]{display:none}',
      '.cc-jezyki-head{display:flex;align-items:center;justify-content:space-between;padding:6px 8px 10px;font:800 15px system-ui,sans-serif}',
      '.cc-jezyki-close{width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:#fff;font-size:22px;cursor:pointer}',
      '.cc-jezyki-item{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:8px 10px;border:0;border-radius:12px;background:transparent;color:#fff;text-align:left;font:600 16px system-ui,sans-serif;cursor:pointer;box-sizing:border-box}',
      'button.cc-jezyki-item:hover,button.cc-jezyki-item:focus-visible{background:rgba(255,122,0,.16);outline:2px solid rgba(255,122,0,.5)}',
      '.cc-jezyki-item[aria-current="true"]{background:rgba(255,122,0,.2)}',
      '.cc-jezyki-dot{width:9px;height:9px;border-radius:50%;background:#ff7a00;flex:none;visibility:hidden}',
      '.cc-jezyki-item[aria-current="true"] .cc-jezyki-dot{visibility:visible}',
      '.cc-jezyki-code{margin-left:auto;color:#ff7a00;font-size:12px;font-weight:800;letter-spacing:.06em}',
      '.cc-jezyki-soon{opacity:.62;cursor:default}',
      '.cc-jezyki-soon small{margin-left:auto;color:#fff;font-size:12px}',
      '@media (max-width:640px){.cc-jezyki-btn{padding:0 11px}.cc-jezyki-panel{position:fixed;left:12px;right:12px;bottom:12px;top:auto;width:auto;max-height:76vh}}'
    ].join('');
    document.head.appendChild(style);
  }

  function renderLanguageSwitchers() {
    var targets = document.querySelectorAll('[data-cc-lang-switcher]');
    var current = getCurrentLang();

    if (!ccJezykiEnabled()) {
      targets.forEach(function (target) {
        target.innerHTML = [
          '<div class="cc-lang-toggle" role="group" aria-label="Wybór języka / Language selection">',
          '<button type="button" class="cc-lang-pill-btn" data-lang="pl" aria-label="Język Polski" aria-pressed="' + (current === 'pl' ? 'true' : 'false') + '">PL</button>',
          '<button type="button" class="cc-lang-pill-btn" data-lang="en" aria-label="English Language" aria-pressed="' + (current === 'en' ? 'true' : 'false') + '">EN</button>',
          '</div>'
        ].join('');
        target.querySelectorAll('.cc-lang-pill-btn').forEach(function (btn) {
          btn.addEventListener('click', function () { setLanguage(this.getAttribute('data-lang')); });
        });
      });
      updateSwitcherButtons(current);
      return;
    }

    ccJezykiStyles();
    var LABELS = { pl: 'Języki', en: 'Languages', de: 'Sprachen', es: 'Idiomas', pt: 'Idiomas', fr: 'Langues', uk: 'Мови', ru: 'Языки', ar: 'اللغات', zh: '语言', hi: 'भाषाएँ', bn: 'ভাষা', id: 'Bahasa', ur: 'زبانیں', sw: 'Lugha' }; var label = LABELS[current] || 'Języki';
    var soon = current === 'en' ? 'coming soon' : 'wkrótce';
    var globe = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z"/></svg>';
    var chevron = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:14px;height:14px"><path d="m6 9 6 6 6-6"/></svg>';

    targets.forEach(function (target, idx) {
      var panelId = 'cc-jezyki-panel-' + idx;
      var items = CC_LANGUAGES.map(function (lang) {
        if (lang.active) {
          return '<button type="button" role="menuitemradio" class="cc-jezyki-item" data-lang="' + lang.code + '" lang="' + lang.code + '" aria-checked="' + (current === lang.code ? 'true' : 'false') + '"' + (current === lang.code ? ' aria-current="true"' : '') + '><span class="cc-jezyki-dot" aria-hidden="true"></span><span>' + lang.name + '</span><span class="cc-jezyki-code">' + lang.code.toUpperCase() + '</span></button>';
        }
        return '<div class="cc-jezyki-item cc-jezyki-soon" aria-disabled="true" lang="' + lang.code + '"><span class="cc-jezyki-dot" aria-hidden="true"></span><span>' + lang.name + '</span><small>' + soon + '</small></div>';
      }).join('');

      target.innerHTML =
        '<div class="cc-jezyki-wrap">' +
          '<button type="button" class="cc-jezyki-btn" aria-haspopup="menu" aria-expanded="false" aria-controls="' + panelId + '">' + globe + '<span class="cc-jezyki-label">' + label + '</span>' + chevron + '</button>' +
          '<div class="cc-jezyki-panel" id="' + panelId + '" role="menu" aria-label="' + label + '" hidden>' +
            '<div class="cc-jezyki-head"><span>' + label + '</span><button type="button" class="cc-jezyki-close" aria-label="' + (current === 'en' ? 'Close' : 'Zamknij') + '">×</button></div>' +
            items +
          '</div>' +
        '</div>';

      var btn = target.querySelector('.cc-jezyki-btn');
      var panel = target.querySelector('.cc-jezyki-panel');
      function closePanel(refocus) {
        panel.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
        document.removeEventListener('click', onOutside, true);
        document.removeEventListener('keydown', onKey, true);
        if (refocus) btn.focus();
      }
      function onOutside(ev) { if (!target.contains(ev.target)) closePanel(false); }
      function onKey(ev) { if (ev.key === 'Escape') closePanel(true); }
      btn.addEventListener('click', function () {
        var open = panel.hidden;
        panel.hidden = !open;
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) {
          document.addEventListener('click', onOutside, true);
          document.addEventListener('keydown', onKey, true);
          var first = panel.querySelector('button.cc-jezyki-item');
          if (first) first.focus();
        } else {
          document.removeEventListener('click', onOutside, true);
          document.removeEventListener('keydown', onKey, true);
        }
      });
      target.querySelector('.cc-jezyki-close').addEventListener('click', function () { closePanel(true); });
      target.querySelectorAll('button.cc-jezyki-item').forEach(function (item) {
        item.addEventListener('click', function () {
          setLanguage(this.getAttribute('data-lang'));
          closePanel(true);
        });
      });
    });
  }

  // 3. AUTO-START I ANALITYKA POLONII
  function boot() {
  // Auto-load Universal Multilingual TTS Reader
  if (!document.getElementById('ccUniversalTtsScript') && !window.CCUniversalTTS && typeof document !== 'undefined') {
    var ttsScript = document.createElement('script');
    ttsScript.id = 'ccUniversalTtsScript';
    ttsScript.src = '/js/cc-universal-tts.js?v=20261029_1';
    document.head.appendChild(ttsScript);
  }

    initPoloniaClocks();
    renderLanguageSwitchers();

    var current = getCurrentLang();
    if (window.CCHomeLanguage) {
      document.documentElement.lang = current;
      updateSwitcherButtons(current);
    }
    if (current === 'en') {
      applyTranslations('en');
    }

    // Rejestracja obecności Polonii (raz na sesję)
    try {
      if (!sessionStorage.getItem('cc_polonia_tracked')) {
        sessionStorage.setItem('cc_polonia_tracked', '1');
        if (window.ccTrackPolonia) {
          window.ccTrackPolonia('session_start', { lang: current });
        }
      }
    } catch (_) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.ccSetLanguage = setLanguage;
  window.ccGetCurrentLang = getCurrentLang;
})();
