/**
 * CC & LUMINA COURSE THEME CONTROLLER (Light & Dark Edition)
 * Christian Culture Ecosystem 2026
 * Handles instant FOIT-free theme initialization, top bar toggle button injection,
 * localStorage synchronization across tabs and seamless switching between
 * Deep Obsidian Dark and Warm Ivory Luxury Light editions across all courses and lessons.
 */
(function() {
  'use strict';

  if (window.CCCourseThemeLoaded) {
    return;
  }
  window.CCCourseThemeLoaded = true;
  window.CCCourseTheme = true;

  var _lastToggleTime = 0;

  function getStoredTheme() {
    try {
      var param = new URLSearchParams(window.location.search).get('theme');
      if (param === 'light' || param === 'dark') return param;
      var stored = localStorage.getItem('lumina_theme');
      if (stored === 'light' || stored === 'dark') return stored;
    } catch(e) {}
    // Jeśli nie wybrano inaczej, kursy domyślnie zachowują dark (chyba że użytkownik wybrał light w LUMINA)
    return 'dark';
  }

  function applyCourseTheme(theme, savePreference) {
    var isLight = theme === 'light';
    var root = document.documentElement;
    var body = document.body;

    if (isLight) {
      root.setAttribute('data-lumina-theme', 'light');
      root.classList.remove('dark');
      root.classList.add('light');
      if (body) body.classList.add('theme-lumina-light');
    } else {
      root.setAttribute('data-lumina-theme', 'dark');
      root.classList.remove('light');
      root.classList.add('dark');
      if (body) body.classList.remove('theme-lumina-light');
    }

    if (savePreference) {
      try {
        localStorage.setItem('lumina_theme', isLight ? 'light' : 'dark');
      } catch(e) {}
    }

    updateThemeButtonsUI(isLight);

    try {
      window.dispatchEvent(new CustomEvent('luminathemechange', { detail: { theme: isLight ? 'light' : 'dark' } }));
    } catch(e) {}
  }

  function toggleCourseTheme() {
    var now = Date.now();
    if (now - _lastToggleTime < 300) {
      return;
    }
    _lastToggleTime = now;
    var currentIsLight = document.documentElement.getAttribute('data-lumina-theme') === 'light' ||
                         document.documentElement.classList.contains('light');
    applyCourseTheme(currentIsLight ? 'dark' : 'light', true);
  }

  function updateThemeButtonsUI(isLight) {
    var btns = document.querySelectorAll('#btn-theme-toggle, .btn-course-theme-toggle, .cin-btn-theme-toggle');
    btns.forEach(function(btn) {
      bindButtonEvents(btn);
      var icon = btn.querySelector('.theme-toggle-icon, i');
      var label = btn.querySelector('.theme-toggle-label, span.theme-text');

      if (isLight) {
        btn.setAttribute('title', 'Przełącz na motyw ciemny');
        btn.setAttribute('aria-label', 'Przełącz na motyw ciemny');
        if (icon) {
          icon.className = 'fa-solid fa-moon text-amber-500 text-xs theme-toggle-icon';
        }
      } else {
        btn.setAttribute('title', 'Przełącz na motyw jasny');
        btn.setAttribute('aria-label', 'Przełącz na motyw jasny');
        if (icon) {
          icon.className = 'fa-solid fa-sun text-amber-400 text-xs theme-toggle-icon';
        }
      }
      if (label) {
        label.remove();
      }
    });
  }

  function ensureStylesAttached() {
    var existingCss = document.querySelector('link[href*="lumina-courses.css"]');
    if (existingCss && existingCss.href.indexOf('20261223_czytelny1') === -1) {
      existingCss.href = '/css/lumina-courses.css?v=20261223_czytelny1';
    }
    if (!existingCss) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.id = 'ccLuminaCoursesCss';
      link.href = '/css/lumina-courses.css?v=20261223_czytelny1';
      document.head.appendChild(link);
    }
  }

  function bindButtonEvents(btn) {
    if (!btn || btn._themeBound) return;
    btn._themeBound = true;
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      toggleCourseTheme();
    });
  }

  function ensureThemeButtonMounted() {
    // 1. Sprawdź wszystkie istniejące przyciski na stronie i podepnij zdarzenia
    var existingBtns = document.querySelectorAll('#btn-theme-toggle, .btn-course-theme-toggle, .cin-btn-theme-toggle');
    if (existingBtns.length > 0) {
      existingBtns.forEach(bindButtonEvents);
      var isLight = document.documentElement.getAttribute('data-lumina-theme') === 'light';
      updateThemeButtonsUI(isLight);
      return;
    }

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btn-theme-toggle';
    btn.className = 'kc-reader-pill cin-btn-theme';
    btn.title = 'Przełącz motyw (Jasny / Ciemny)';
    btn.setAttribute('aria-label', 'Przełącz motyw');
    btn.style.cssText = 'width: 38px !important; height: 38px !important; min-width: 38px !important; min-height: 38px !important; padding: 0 !important; justify-content: center !important; align-items: center !important; display: inline-flex !important; border-radius: 9999px !important; box-sizing: border-box !important; flex-shrink: 0 !important; cursor: pointer !important; position: relative !important; touch-action: manipulation !important;';
    btn.innerHTML = '<i class="fa-solid fa-sun text-amber-400 text-xs theme-toggle-icon"></i>';
    bindButtonEvents(btn);

    // 2. Automatyczny montaż w .ak-header obok #btn-reader-font (Lekcje Kursu Codziennego)
    var fontBtn = document.getElementById('btn-reader-font');
    if (fontBtn && fontBtn.parentElement) {
      fontBtn.insertAdjacentElement('afterend', btn);
      updateThemeButtonsUI(document.documentElement.getAttribute('data-lumina-theme') === 'light');
      return;
    }

    // 3. Montaż w .cin-header / .cin-topbar przed .cin-btn-support (Akademia & Apokalipsa / 28 Kroków)
    var supportBtn = document.querySelector('.cin-btn-support');
    if (supportBtn && supportBtn.parentElement) {
      supportBtn.insertAdjacentElement('beforebegin', btn);
      updateThemeButtonsUI(document.documentElement.getAttribute('data-lumina-theme') === 'light');
      return;
    }

    // 4. Montaż w .ak-header przed linkiem Patronite (np. akademia/kurscodzienny/index.html)
    var patroniteBtn = document.querySelector('.ak-header a[href*="patronite"]');
    if (patroniteBtn && patroniteBtn.parentElement) {
      patroniteBtn.insertAdjacentElement('beforebegin', btn);
      updateThemeButtonsUI(document.documentElement.getAttribute('data-lumina-theme') === 'light');
      return;
    }

    // 5. Montaż przed kontenerem logowania cc-auth-nav-container
    var authContainer = document.getElementById('cc-auth-nav-container');
    if (authContainer && authContainer.parentElement) {
      authContainer.insertAdjacentElement('beforebegin', btn);
      updateThemeButtonsUI(document.documentElement.getAttribute('data-lumina-theme') === 'light');
      return;
    }
  }

  function ensureBackToTopMounted() {
    if (!document.body) return;
    var btn = document.getElementById('backToTopBtn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'backToTopBtn';
      btn.className = 'back-to-top';
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Przewiń do góry');
      btn.title = 'Przewiń do góry';
      btn.innerHTML = '<i class="fa-solid fa-arrow-up" aria-hidden="true"></i>';
      document.body.appendChild(btn);
    } else {
      if (!btn.getAttribute('aria-label')) btn.setAttribute('aria-label', 'Przewiń do góry');
      if (!btn.title) btn.title = 'Przewiń do góry';
      if (!btn.firstElementChild) {
        btn.innerHTML = '<i class="fa-solid fa-arrow-up" aria-hidden="true"></i>';
      }
    }
    if (btn._scrollBound) return;
    btn._scrollBound = true;

    btn.addEventListener('click', function(e) {
      e.preventDefault();
      if (typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.documentElement.scrollTop = 0;
        if (document.body) document.body.scrollTop = 0;
      }
    });

    function onScroll() {
      var scrollY = window.pageYOffset || document.documentElement.scrollTop || window.scrollY || 0;
      if (scrollY > 300) {
        btn.classList.add('visible');
      } else {
        btn.classList.remove('visible');
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Global API
  window.toggleCourseTheme = toggleCourseTheme;
  window.applyCourseTheme = applyCourseTheme;
  window.CCCourseTheme = true;

  // Natychmiastowe ustawienie motywu przed malowaniem (Anti-FOIT)
  var initial = getStoredTheme();
  if (initial === 'light') {
    document.documentElement.setAttribute('data-lumina-theme', 'light');
    document.documentElement.classList.remove('dark');
    document.documentElement.classList.add('light');
    if (document.body) document.body.classList.add('theme-lumina-light');
  } else {
    document.documentElement.setAttribute('data-lumina-theme', 'dark');
    document.documentElement.classList.remove('light');
    document.documentElement.classList.add('dark');
    if (document.body) document.body.classList.remove('theme-lumina-light');
  }

  // DOM Loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      ensureStylesAttached();
      applyCourseTheme(getStoredTheme(), false);
      ensureThemeButtonMounted();
      ensureBackToTopMounted();
    });
  } else {
    ensureStylesAttached();
    applyCourseTheme(initial, false);
    ensureThemeButtonMounted();
    ensureBackToTopMounted();
  }

  // Delegated event listener for instant responsiveness on any click/tap
  document.addEventListener('click', function(e) {
    var btn = e.target && e.target.closest && e.target.closest('#btn-theme-toggle, .btn-course-theme-toggle, .cin-btn-theme-toggle');
    if (btn) {
      e.preventDefault();
      toggleCourseTheme();
    }
  }, true);

  // Synchronizacja między kartami przeglądarki
  window.addEventListener('storage', function(e) {
    if (e.key === 'lumina_theme' && (e.newValue === 'light' || e.newValue === 'dark')) {
      applyCourseTheme(e.newValue, false);
    }
  });
})();
