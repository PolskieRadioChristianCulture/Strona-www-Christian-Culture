/**
 * LUMINA THEME MANAGER (Master Light & Dark Edition Controller)
 * Christian Culture Ecosystem 2026
 * Handles instant FOIT-free theme initialization, floating theme switcher mount,
 * local storage synchronization across tabs, and responsive ergonomic placement.
 */
(function() {
    'use strict';

    function getPreferredTheme() {
        try {
            // Strony generowane w wariancie jasnym (np. lumina-tablica-light.html) blokują motyw.
            var lock = document.documentElement && document.documentElement.getAttribute('data-lumina-theme-lock');
            if (lock === 'light' || lock === 'dark') return lock;
            if (typeof window !== 'undefined' && window.location && typeof window.location.pathname === 'string' && window.location.pathname.includes('/mess')) {
                return 'dark';
            }
            var urlParam = new URLSearchParams(window.location.search).get('theme');
            if (urlParam === 'light' || urlParam === 'dark') return urlParam;
            var stored = localStorage.getItem('lumina_theme');
            if (stored === 'light' || stored === 'dark') return stored;
        } catch(e) {}
        return 'light'; // Domyślnie Tryb Jasny (Warm Ivory & Champagne Gold Luxury)
    }

    function applyLuminaTheme(theme, savePreference) {
        if (typeof document !== 'undefined' && document.body && document.body.classList && document.body.classList.contains('lumi-standalone')) {
            document.documentElement.setAttribute('data-lumina-theme', 'dark');
            document.body.classList.remove('theme-lumina-light');
            return;
        }
        var isLight = theme === 'light';
        if (isLight) {
            document.documentElement.setAttribute('data-lumina-theme', 'light');
            if (document.body) document.body.classList.add('theme-lumina-light');
        } else {
            document.documentElement.setAttribute('data-lumina-theme', 'dark');
            if (document.body) document.body.classList.remove('theme-lumina-light');
        }

        if (savePreference) {
            try {
                localStorage.setItem('lumina_theme', isLight ? 'light' : 'dark');
            } catch(e) {}
        }

        try {
            var heroImg = document.getElementById('heroBgImg') || document.querySelector('.hero-bg img');
            if (heroImg && heroImg.getAttribute('data-cc-hero-rotacja')) {
                /* Rotacja hero v5 sama zarządza zdjęciami — motyw nie rusza src. */
            } else if (heroImg && heroImg.getAttribute('data-cc-hero-fixed')) {
                var fixedSrc = 'assets/lumina-hero-czarka-1632.svg?v=20261231_1632';
                if (!heroImg.src.endsWith(fixedSrc)) heroImg.src = fixedSrc;
            } else if (heroImg) {
                var targetSrc = isLight ? 'assets/lumina-hero-light-20261003.webp' : 'assets/lumina-hero-20261003.webp';
                if (!heroImg.src.endsWith(targetSrc)) {
                    heroImg.src = targetSrc;
                }
            }
        } catch(e) {}

        updateSwitcherUI(isLight);

        try {
            window.dispatchEvent(new CustomEvent('luminathemechange', { detail: { theme: isLight ? 'light' : 'dark' } }));
        } catch(e) {}
    }

    function toggleLuminaTheme() {
        var isLight = document.documentElement.getAttribute('data-lumina-theme') === 'light' || 
                      (document.body && document.body.classList.contains('theme-lumina-light'));
        applyLuminaTheme(isLight ? 'dark' : 'light', true);
    }

    function updateSwitcherUI(isLight) {
        var btn = document.getElementById('luminaThemeSwitchBtn');
        if (!btn) return;
        var icon = document.getElementById('luminaThemeIcon') || btn.querySelector('.theme-icon');
        var label = document.getElementById('luminaThemeLabel') || btn.querySelector('span');
        if (label) {
            label.style.display = 'none';
        }

        if (isLight) {
            btn.classList.add('is-light');
            if (icon) icon.className = 'fa-solid fa-sun theme-icon';
            btn.setAttribute('title', 'Przełącz na motyw ciemny');
            btn.setAttribute('aria-label', 'Przełącz na motyw ciemny');
        } else {
            btn.classList.remove('is-light');
            if (icon) icon.className = 'fa-solid fa-moon theme-icon';
            btn.setAttribute('title', 'Przełącz na motyw jasny');
            btn.setAttribute('aria-label', 'Przełącz na motyw jasny');
        }
    }

    function ensureSwitcherMounted() {
        // Strony pełnoekranowe (np. Rolki) nie potrzebują przełącznika motywu — zasłaniał tam przyciski.
        var rootEl = document.documentElement;
        if (rootEl && typeof rootEl.hasAttribute === 'function' && rootEl.hasAttribute('data-no-theme-switch')) {
            var stray = document.getElementById('luminaThemeSwitchBtn');
            if (stray && typeof stray.remove === 'function') stray.remove();
            return;
        }
        if (document.getElementById('luminaThemeSwitchBtn')) {
            var currentIsLight = document.documentElement.getAttribute('data-lumina-theme') === 'light' || 
                                 (document.body && document.body.classList.contains('theme-lumina-light'));
            updateSwitcherUI(currentIsLight);
            return;
        }

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lumina-theme-switch-pill';
        btn.id = 'luminaThemeSwitchBtn';
        btn.setAttribute('title', 'Przełącz motyw (Jasny / Ciemny)');
        btn.setAttribute('aria-label', 'Przełącz motyw');
        btn.innerHTML = '<i class="fa-solid fa-sun theme-icon" id="luminaThemeIcon"></i>';
        
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            toggleLuminaTheme();
        });

        var headerSlot = document.body.classList.contains('lumina-profile-standard')
            ? document.querySelector('.nav-right-actions, .lumina-nav-actions')
            : null;
        if (headerSlot) {
            headerSlot.appendChild(btn);
        } else {
            document.body.appendChild(btn);
        }

        var currentIsLight = document.documentElement.getAttribute('data-lumina-theme') === 'light' || 
                             (document.body && document.body.classList.contains('theme-lumina-light'));
        updateSwitcherUI(currentIsLight);
    }

    // Expose globals
    window.applyLuminaTheme = applyLuminaTheme;
    window.toggleLuminaTheme = toggleLuminaTheme;

    // Immediate execution on load to prevent FOIT
    var initialTheme = getPreferredTheme() || 'light';
    if (initialTheme === 'dark') {
        document.documentElement.setAttribute('data-lumina-theme', 'dark');
    } else {
        document.documentElement.setAttribute('data-lumina-theme', 'light');
    }

    // DOM Ready handler
    function onDOMLoaded() {
        var pref = getPreferredTheme() || 'light';
        applyLuminaTheme(pref, false);
        ensureSwitcherMounted();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', onDOMLoaded);
    } else {
        onDOMLoaded();
    }

    // Synchronize across tabs
    window.addEventListener('storage', function(e) {
        if (e.key === 'lumina_theme' && (e.newValue === 'light' || e.newValue === 'dark')) {
            applyLuminaTheme(e.newValue, false);
        }
    });
})();
