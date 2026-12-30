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
    var tracked = new Set();
    function remember(el, key, value) {
        tracked.add(el);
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


    var MISSION_WORDS = ['christian culture','portal lumina','studio dobrego','osobowość','radio cc','cc men','cc women','cc tv','lumina','logo','avatar','awatar','profil','kurs','świadectwo','biblia','player','infolinia','kalendarz','mojabiblia','alleluja','dom modlitwy','patronat','kod źródłowy'];
    function looksLikePersonName(text) {
        var t = String(text || '').trim();
        if (!t || t.length > 60) return false;
        var low = t.toLowerCase();
        for (var i = 0; i < MISSION_WORDS.length; i++) if (low.indexOf(MISSION_WORDS[i]) !== -1) return false;
        var words = t.replace(/[^\p{L}\s-]/gu, ' ').trim().split(/\s+/).filter(Boolean);
        return words.length >= 2 && words.every(function (w) { return /^\p{Lu}/u.test(w); });
    }
    function sanitizeNameEl(el) {
        if (!el) return;
        // Zachowaj elementy potomne (np. ikona weryfikacji, tag) — maskuj tylko pierwszy węzeł tekstowy.
        for (var i = 0; i < el.childNodes.length; i++) {
            var node = el.childNodes[i];
            if (node.nodeType === 3 && node.textContent.trim()) {
                var raw = node.textContent;
                if (looksLikePersonName(raw) || /,\s*\d{1,3}\s*$/.test(raw.trim())) {
                    remember(el, 'textnode:' + i, raw);
                    var ageMatch = raw.match(/,\s*(\d{1,3})\s*$/);
                    var range = ageMatch ? ageRange(ageMatch[1]) : '';
                    node.textContent = raw.replace(raw.trim(), firstName(raw) + (range ? ', ' + range : ''));
                }
                break;
            }
        }
    }
    function sanitizeFeedAndSuggestions() {
        // Feed / Tablica / komentarze: autor tylko imię.
        document.querySelectorAll('.post-author-name, .author-name, .lmh-post-name, .fb-story-author, .comment-author-name, .comment-author, .chat-author-name').forEach(sanitizeNameEl);
        // Podpowiedzi znajomych / polecane osoby: imię + region zamiast nazwiska i miasta.
        document.querySelectorAll('.lmh-card-name, [class*="suggest"] [class*="name"], [class*="friend"] [class*="name"], [class*="people"] [class*="name"], [class*="recommend"] [class*="name"]').forEach(sanitizeNameEl);
        document.querySelectorAll('.lmh-card-tag, [class*="suggest"] [class*="city"], [class*="suggest"] [class*="location"], [class*="friend"] [class*="city"], [class*="friend"] [class*="location"], [class*="people"] [class*="city"], [class*="recommend"] [class*="city"]').forEach(function (el) {
            var raw = el.textContent || '';
            if (raw.trim() && raw.trim().length < 80) sanitizeTextEl(el, region(raw));
        });
        // Alty awatarów i tytuły: bez nazwiska gościa.
        document.querySelectorAll('img[alt]').forEach(function (img) {
            var alt = img.getAttribute('alt') || '';
            if (looksLikePersonName(alt)) sanitizeAttr(img, 'alt', firstName(alt));
        });
        document.querySelectorAll('[title]').forEach(function (el) {
            var t = el.getAttribute('title') || '';
            var m = t.match(/^(Profil:\s*|Przejdź do profilu:\s*)(.+)$/);
            if (m && looksLikePersonName(m[2].replace(/\s*✨\s*$/, ''))) {
                sanitizeAttr(el, 'title', m[1] + firstName(m[2]));
            }
        });
        document.querySelectorAll('[aria-label]').forEach(function (el) {
            var t = el.getAttribute('aria-label') || '';
            if (looksLikePersonName(t)) sanitizeAttr(el, 'aria-label', firstName(t));
        });
        // Dane autora w atrybutach data-* feeda.
        document.querySelectorAll('[data-author-name]').forEach(function (el) {
            var t = el.getAttribute('data-author-name') || '';
            if (looksLikePersonName(t)) sanitizeAttr(el, 'data-author-name', firstName(t));
        });
    }

    function restoreEl(el) {
        var rec = originals.get(el);
        if (!rec) return;
        if ('html' in rec) el.innerHTML = rec.html;
        if ('display' in rec) el.style.display = rec.display;
        Object.keys(rec).forEach(function (k) {
            if (k.indexOf('attr:') === 0) el.setAttribute(k.slice(5), rec[k]);
            if (k.indexOf('textnode:') === 0) {
                var node = el.childNodes[parseInt(k.slice(9), 10)];
                if (node && node.nodeType === 3) node.textContent = rec[k];
            }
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
        tracked.forEach(restoreEl);
        tracked.clear();
    }

    var applying = false;
    function apply() {
        if (applying || !document.body) return;
        applying = true;
        try {
            if (isGuest()) {
                document.querySelectorAll('.profile-card[data-profile-slug]').forEach(sanitizeCard);
                sanitizeProfileHeader();
                sanitizeFeedAndSuggestions();
            } else {
                restoreAll();
            }
        } finally { applying = false; }
    }

    window.LuminaPrivacy.apply = apply;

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
                if (!authed) {
                    // Wylogowanie: natychmiast usuń widok członka i wymuś przebudowę karuzeli w wersji gościa.
                    var mh = document.getElementById('luminaMemberHome');
                    if (mh) mh.remove();
                    try { window._lastGeneratedBaseSet = null; } catch (e) {}
                }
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
