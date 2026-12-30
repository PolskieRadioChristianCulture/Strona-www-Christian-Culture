/**
 * LUMINA — prywatność profili przed zalogowaniem (etap 1.1, 2026-12-30)
 * Wspólny moduł dla lumina.html, lumina-profile.html i profili statycznych.
 * Gość widzi wyłącznie: imię, przedział wieku i region. Po potwierdzeniu
 * zalogowania (nie-anonimowego) oryginały wracają z pamięci (WeakMap).
 * UWAGA: warstwa prezentacji. Prawdziwe zamknięcie danych wymaga etapu
 * backendowego (API karuzeli, reguły Firestore) — osobna decyzja.
 */
(function () {
    'use strict';
    if (window.LuminaPrivacy) return;

    var REGION_BY_CITY = {
        'kraków': 'Małopolska', 'krakow': 'Małopolska',
        'warszawa': 'Mazowsze',
        'lublin': 'Lubelszczyzna',
        'żywiec': 'Śląsk', 'zywiec': 'Śląsk',
        'ostrowiec świętokrzyski': 'Świętokrzyskie', 'ostrowiec swietokrzyski': 'Świętokrzyskie',
        'poznań': 'Wielkopolska', 'poznan': 'Wielkopolska',
        'sieradz': 'Łódzkie', 'piła': 'Wielkopolska', 'pila': 'Wielkopolska',
        'gdańsk': 'Pomorze', 'gdansk': 'Pomorze',
        'wrocław': 'Dolny Śląsk', 'wroclaw': 'Dolny Śląsk',
        'szczecin': 'Pomorze Zachodnie', 'bydgoszcz': 'Kujawsko-Pomorskie',
        'katowice': 'Śląsk', 'białystok': 'Podlasie', 'bialystok': 'Podlasie',
        'rzeszów': 'Podkarpacie', 'rzeszow': 'Podkarpacie',
        'olsztyn': 'Warmia i Mazury', 'opole': 'Opolszczyzna',
        'kielce': 'Świętokrzyskie', 'toruń': 'Kujawsko-Pomorskie', 'torun': 'Kujawsko-Pomorskie',
        'new york': 'USA', 'londyn': 'Wielka Brytania', 'london': 'Wielka Brytania',
        'uk': 'Wielka Brytania', 'polska': 'Polska', 'cała polska': 'Polska'
    };
    var MISSION_SLUGS = ['radiocc', 'cctv', 'ccmen', 'ccwomen', 'studiodobregoslowa',
        'osobowoscplus', 'lumina', 'bibliaaudio', 'jolawojcik'];

    function isGuest() {
        // Fail-closed: gościem jest każdy bez potwierdzonego zalogowania.
        if (!document.body) return true;
        return !document.body.classList.contains('user-is-authenticated');
    }
    function firstName(name) {
        var clean = String(name || '').replace(/,.*$/, '').trim();
        clean = clean.replace(/[„"“”«»].*$/, '').trim();
        return (clean.split(/\s+/)[0] || 'Członek społeczności');
    }
    function ageRange(age) {
        var a = parseInt(age, 10);
        if (!a || a < 18 || a > 110) return '';
        var lo = Math.floor(a / 10) * 10;
        return lo + '–' + (lo + 9) + ' lat';
    }
    function region(city) {
        var c = String(city || '').split(/[•·|]/)[0].replace(/📍/g, '').split(',')[0].trim().toLowerCase();
        if (!c) return 'Polska';
        if (REGION_BY_CITY[c]) return REGION_BY_CITY[c];
        for (var k in REGION_BY_CITY) { if (c.indexOf(k) !== -1) return REGION_BY_CITY[k]; }
        return 'Polska';
    }
    function isMissionPage() {
        var path = (location.pathname || '').toLowerCase();
        for (var i = 0; i < MISSION_SLUGS.length; i++) {
            if (path.indexOf('lumina.' + MISSION_SLUGS[i]) !== -1) return true;
        }
        var nameEl = document.getElementById('userNameEl');
        var n = nameEl ? nameEl.textContent.toLowerCase() : '';
        return n.indexOf('christian culture') !== -1 || n.indexOf('portal lumina') !== -1 ||
            n.indexOf('studio dobrego słowa') !== -1 || n.indexOf('osobowość +') !== -1;
    }

    window.LuminaPrivacy = { isGuest: isGuest, firstName: firstName, ageRange: ageRange, region: region };

    var originals = new WeakMap();
    function remember(el, key, value) {
        var rec = originals.get(el) || {};
        if (!(key in rec)) rec[key] = value;
        originals.set(el, rec);
    }
    function sanitizeTextEl(el, newText) {
        if (!el) return;
        remember(el, 'html', el.innerHTML);
        if (el.textContent !== newText) el.textContent = newText;
    }
    function sanitizeAttr(el, attr, newValue) {
        if (!el || !el.hasAttribute(attr)) return;
        remember(el, 'attr:' + attr, el.getAttribute(attr));
        if (el.getAttribute(attr) !== newValue) el.setAttribute(attr, newValue);
    }
    function hideEl(el) {
        if (!el) return;
        remember(el, 'display', el.style.display);
        if (el.style.display !== 'none') el.style.display = 'none';
    }

    function sanitizeCard(card) {
        if (!card || card.classList.contains('video-card')) return;
        var slug = (card.getAttribute('data-profile-slug') || '').toLowerCase();
        if (MISSION_SLUGS.indexOf(slug) !== -1) { card.setAttribute('data-lumina-guest-sanitized', '1'); return; }
        var nameEl = card.querySelector('.card-name');
        var rawName = nameEl ? nameEl.textContent : '';
        var ageMatch = rawName.match(/,\s*(\d{1,3})\s*$/);
        var range = ageMatch ? ageRange(ageMatch[1]) : '';
        // Karta już zamaskowana u źródła ma przedział zamiast dokładnego wieku.
        var rangeMatch = rawName.match(/,\s*(\d{2}–\d{2} lat)\s*$/);
        if (!range && rangeMatch) range = rangeMatch[1];
        sanitizeTextEl(nameEl, firstName(rawName) + (range ? ', ' + range : ''));
        var cityEl = card.querySelector('.card-city, .card-location');
        if (cityEl) sanitizeTextEl(cityEl, '📍 ' + region(cityEl.textContent));
        sanitizeTextEl(card.querySelector('.card-desc'), 'Zaloguj się, aby zobaczyć pełny profil.');
        var badge = card.querySelector('.card-new-badge');
        if (badge) sanitizeTextEl(badge, 'SPOŁECZNOŚĆ');
        var tag = card.querySelector('.card-preview-tag');
        if (tag) hideEl(tag);
        card.querySelectorAll('img[alt]').forEach(function (img) { sanitizeAttr(img, 'alt', firstName(rawName)); });
        card.querySelectorAll('[title]').forEach(function (el) { sanitizeAttr(el, 'title', 'Profil w społeczności LUMINA'); });
        card.querySelectorAll('button[onclick]').forEach(function (btn) {
            var oc = btn.getAttribute('onclick') || '';
            if (/toggleLike|handleCarouselFollowClick/.test(oc)) sanitizeAttr(btn, 'onclick', 'return false;');
        });
        card.setAttribute('data-lumina-guest-sanitized', '1');
    }

    var originalTitle = null;
    function sanitizeProfileHeader() {
        var nameEl = document.getElementById('userNameEl');
        if (!nameEl || isMissionPage()) return;
        var rawName = nameEl.textContent || '';
        var disp = firstName(rawName);
        sanitizeTextEl(nameEl, disp);
        var ageCity = document.getElementById('userAgeCityEl');
        if (ageCity) {
            var raw = ageCity.textContent || '';
            var ageMatch = raw.match(/\((\d{1,3})\s*lat/);
            var range = ageMatch ? ageRange(ageMatch[1]) : '';
            var rangeMatch = raw.match(/\((\d{2}–\d{2} lat)\)/);
            if (!range && rangeMatch) range = rangeMatch[1];
            sanitizeTextEl(ageCity, '📍 ' + region(raw) + (range ? ' (' + range + ')' : ''));
        }
        sanitizeTextEl(document.getElementById('userStatusEl'), 'Społeczność LUMINA');
        sanitizeTextEl(document.getElementById('userGoalEl'), 'Zaloguj się, aby zobaczyć pełny profil.');
        sanitizeTextEl(document.getElementById('userBioFull'), 'Zaloguj się, aby zobaczyć pełny profil.');
        hideEl(document.getElementById('userMatchEl'));
        hideEl(document.getElementById('faithBadgesBar'));
        if (originalTitle === null) originalTitle = document.title;
        var maskedTitle = disp + ' – Profil LUMINA | Christian Culture';
        if (document.title !== maskedTitle) document.title = maskedTitle;
        var pageTitle = document.getElementById('pageTitle');
        if (pageTitle && pageTitle.textContent !== maskedTitle) {
            remember(pageTitle, 'html', pageTitle.innerHTML);
            pageTitle.textContent = maskedTitle;
        }
        document.body.setAttribute('data-lumina-guest-sanitized', '1');
    }

    function restoreEl(el) {
        var rec = originals.get(el);
        if (!rec) return;
        if ('html' in rec) el.innerHTML = rec.html;
        if ('display' in rec) el.style.display = rec.display;
        Object.keys(rec).forEach(function (k) {
            if (k.indexOf('attr:') === 0) el.setAttribute(k.slice(5), rec[k]);
        });
        originals.delete(el);
    }
    function restoreAll() {
        document.querySelectorAll('[data-lumina-guest-sanitized]').forEach(function (root) {
            root.removeAttribute('data-lumina-guest-sanitized');
            restoreEl(root);
            root.querySelectorAll('*').forEach(restoreEl);
        });
        ['userNameEl', 'userAgeCityEl', 'userStatusEl', 'userGoalEl', 'userBioFull',
         'userMatchEl', 'faithBadgesBar', 'pageTitle'].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) restoreEl(el);
        });
        if (originalTitle !== null && document.title !== originalTitle) document.title = originalTitle;
    }

    var applying = false;
    function apply() {
        if (applying || !document.body) return;
        applying = true;
        try {
            if (isGuest()) {
                document.querySelectorAll('.profile-card[data-profile-slug]').forEach(sanitizeCard);
                sanitizeProfileHeader();
            } else {
                restoreAll();
            }
        } finally { applying = false; }
    }

    // Mostek autoryzacji: klasy na podstawie potwierdzonego użytkownika Firebase.
    // Do czasu potwierdzenia = gość (fail-closed). Nie opieramy się na localStorage.
    var authBound = false;
    function bindAuth(attempt) {
        if (authBound) return;
        var db = window.LuminaDB;
        if (db && typeof db.onAuthChange === 'function') {
            authBound = true;
            db.onAuthChange(function (user) {
                var authed = !!(user && !user.isAnonymous);
                var wasGuest = isGuest();
                document.body.classList.toggle('user-is-authenticated', authed);
                document.body.classList.toggle('user-is-guest', !authed);
                apply();
                if (wasGuest !== isGuest()) {
                    // Przebuduj karuzelę i profil w nowym stanie widoczności.
                    try { window._lastGeneratedBaseSet = null; } catch (e) {}
                    if (typeof window.syncAllProfilesToCarousel === 'function') {
                        try { window.syncAllProfilesToCarousel(); } catch (e) {}
                    }
                    if (typeof window.renderProfile === 'function') {
                        try { window.renderProfile(); } catch (e) {}
                    }
                    apply();
                }
            });
            return;
        }
        if ((attempt || 0) < 60) setTimeout(function () { bindAuth((attempt || 0) + 1); }, 500);
    }

    function start() {
        if (!document.body.classList.contains('user-is-authenticated') &&
            !document.body.classList.contains('user-is-guest')) {
            document.body.classList.add('user-is-guest');
        }
        apply();
        bindAuth(0);
        var timer = 0;
        var obs = new MutationObserver(function () {
            clearTimeout(timer);
            timer = setTimeout(apply, 60);
        });
        obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
})();
