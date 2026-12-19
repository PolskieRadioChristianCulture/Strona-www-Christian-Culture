/**
 * LUMINA — „Poznajmy się bliżej”: wszyscy członkowie społeczności (2026-10-11)
 * Zdjęcie profilowe użytkownika; zastępcze logo LUMINA wyłącznie w ostateczności.
 * Strażnik Standardów Christian Culture • 2026-10-07
 *
 * Wcześniej karuzela pokazywała stałą listę 10 kont, w większości logotypów marek
 * (Radio CC, CC TV, CC Men…), a profile bez zdjęcia — logo LUMINA.
 * Teraz: członkowie społeczności z uzupełnionym profilem i prawdziwym zdjęciem
 * (jednorazowy odczyt, stała kolejność w czasie wizyty) + osoby oficjalne z prawdziwą twarzą.
 */
(function () {
    'use strict';
    if (window.getLuminaCarouselPeople) return;

    var OFFICIAL_PEOPLE = [
        { name: 'Cezary Rogowski',   slug: 'cezaryrgowski',    tag: 'Założyciel CC',        avatar: '/avatar_cezary_official.jpg',   verified: true },
        { name: 'Wioletta Rogowska', slug: 'wiolettarogowska', tag: 'Ewangelizacja',        avatar: '/avatar_wioletta_official.jpg', verified: true },
        { name: 'Andrzej Thiel',     slug: 'andrzejthiel',     tag: 'Słowo na każdy dzień', avatar: '/avatar_andrzej_thiel.jpg',     verified: true }
    ];
    var FALLBACK_AVATAR = '/images/lumina-avatar-zastepczy.jpg';
    var community = [];
    window.LUMINA_CAROUSEL_FALLBACK_AVATAR = FALLBACK_AVATAR;
    // Gdy zdjęcie się nie wczyta — logo LUMINA (karta zostaje; nikt nie znika z karuzeli).
    window.luminaCarouselAvatarFallback = function (img) {
        if (!img || img.getAttribute('data-fallback') === '1') return;
        img.setAttribute('data-fallback', '1');
        img.src = FALLBACK_AVATAR;
    };

    function esc(v) {
        return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    window.getLuminaCarouselPeople = function () {
        var seen = {};
        var list = [];
        community.forEach(function (p) {
            if (!p) return;
            var s = String(p.slug || '').toLowerCase().replace(/^u_/, '');
            var n = String(p.name || '').toLowerCase();
            if (s === 'zbyszekgieron' || s === 'zbyszek' || n.includes('zbyszek') || n.includes('gieroń') || n.includes('gieron')) return;
            if (seen[p.slug]) return;
            seen[p.slug] = true;
            // Prywatność (etap 1): gość dostaje tylko imię i region, bez nazwiska i miasta.
            var guest = !document.body || document.body.classList.contains('user-is-guest');
            var priv = window.LuminaPrivacy;
            list.push({
                name: esc(guest && priv ? priv.firstName(p.name) : p.name),
                slug: encodeURIComponent(p.slug),
                tag: esc(guest && priv ? priv.region(p.city) : (p.city || 'Społeczność LUMINA')),
                avatar: esc(p.avatar || FALLBACK_AVATAR),
                verified: guest ? false : !!p.verified
            });
        });
        // Osoby oficjalne zawsze obecne (jeśli nie przyszły już z bazy) — na początku listy.
        var official = OFFICIAL_PEOPLE.filter(function (p) {
            var s = String(p.slug || '').toLowerCase().replace(/^u_/, '');
            var n = String(p.name || '').toLowerCase();
            if (s === 'zbyszekgieron' || s === 'zbyszek' || n.includes('zbyszek') || n.includes('gieroń') || n.includes('gieron')) return false;
            return !seen[p.slug];
        });
        var guestNow = !document.body || document.body.classList.contains('user-is-guest');
        var privNow = window.LuminaPrivacy;
        var officialOut = (guestNow && privNow) ? official.map(function (p) {
            return { name: privNow.firstName(p.name), slug: p.slug, tag: 'Społeczność LUMINA', avatar: p.avatar, verified: false };
        }) : official;
        return officialOut.concat(list);
    };

    function load(attempt) {
        var db = window.LuminaDB;
        if (!db || typeof db.getCommunityCarouselProfiles !== 'function') {
            if ((attempt || 0) < 40) setTimeout(function () { load((attempt || 0) + 1); }, 250);
            return;
        }
        db.getCommunityCarouselProfiles(60).then(function (people) {
            if (!Array.isArray(people) || !people.length) return;
            community = people;
            try { window.dispatchEvent(new CustomEvent('lumina:carousel-people')); } catch (e) {}
            if (typeof window.renderFeed === 'function') {
                clearTimeout(window.__luminaPeopleRenderTimer);
                window.__luminaPeopleRenderTimer = setTimeout(window.renderFeed, 120);
            }
        }).catch(function () {});
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { load(0); }, { once: true });
    } else {
        load(0);
    }
})();

/**
 * LUMINA — prywatność profili przed zalogowaniem (etap 1 porządków, 2026-12-19)
 * Gość widzi na kartach wyłącznie: imię, przedział wieku (jeśli wiek znany)
 * i region. Nazwisko, miasto, stan cywilny, intencja, dokładny wiek i data
 * urodzenia są ukrywane w DOM; po zalogowaniu oryginał wraca z pamięci
 * (WeakMap — nic wrażliwego nie trafia do atrybutów DOM).
 * UWAGA: to warstwa prezentacji. Dane nadal istnieją w HTML/JS i w Firestore
 * (lumina_profiles: allow read if true) — prawdziwe ograniczenie wymaga
 * backendu/reguł (patrz wiadomość JOMA etapu 1). Nie usuwa to potrzeby
 * czyszczenia statycznych kart w lumina.html.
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

    function isGuest() {
        // body.user-is-guest jest domyślną klasą w lumina.html i jest zdejmowana
        // dopiero po potwierdzeniu zalogowania — bezpieczny kierunek błędu.
        if (!document.body) return true;
        if (document.body.classList.contains('user-is-authenticated')) return false;
        return document.body.classList.contains('user-is-guest');
    }
    function firstName(name) {
        var clean = String(name || '').replace(/,.*$/, '').trim();
        clean = clean.replace(/[„"“”«»].*$/, '').trim(); // np. Mariusz „Złota Rączka”
        return (clean.split(/\s+/)[0] || 'Członek społeczności');
    }
    function ageRange(age) {
        var a = parseInt(age, 10);
        if (!a || a < 18 || a > 110) return ''; // brak/niepewny wiek: nie zgadujemy
        var lo = Math.floor(a / 10) * 10;
        return lo + '–' + (lo + 9) + ' lat';
    }
    function region(city) {
        var c = String(city || '').split(/[•·|]/)[0].replace(/📍/g, '').split(',')[0].trim().toLowerCase();
        if (!c) return 'Polska';
        if (REGION_BY_CITY[c]) return REGION_BY_CITY[c];
        for (var k in REGION_BY_CITY) { if (c.indexOf(k) !== -1) return REGION_BY_CITY[k]; }
        return 'Polska'; // nieznane miasto nie wychodzi do gościa
    }

    window.LuminaPrivacy = { isGuest: isGuest, firstName: firstName, ageRange: ageRange, region: region };

    var originals = new WeakMap(); // element -> {html} albo {attr, value}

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

    function sanitizeCard(card) {
        if (!card || card.classList.contains('video-card')) return;
        var nameEl = card.querySelector('.card-name');
        var rawName = nameEl ? nameEl.textContent : '';
        var ageMatch = rawName.match(/,\s*(\d{1,3})\s*$/);
        var range = ageMatch ? ageRange(ageMatch[1]) : '';
        var display = firstName(rawName) + (range ? ', ' + range : '');
        sanitizeTextEl(nameEl, display); // usuwa też niespójne ikony weryfikacji
        var cityEl = card.querySelector('.card-city, .card-location');
        if (cityEl) sanitizeTextEl(cityEl, '📍 ' + region(cityEl.textContent));
        // Opis zawiera stan cywilny/intencję („wdowa, szukam…”) — dla gościa generyczny.
        sanitizeTextEl(card.querySelector('.card-desc'), 'Zaloguj się, aby zobaczyć pełny profil.');
        // Spójna odznaka dla gościa; usuwa m.in. „🌐ż Wdowa”, „KOBIETY CC”, „GAS SAFE”.
        var badge = card.querySelector('.card-new-badge');
        if (badge) sanitizeTextEl(badge, 'SPOŁECZNOŚĆ');
        var tag = card.querySelector('.card-preview-tag');
        if (tag) { remember(tag, 'display', tag.style.display); tag.style.display = 'none'; }
        card.querySelectorAll('img[alt]').forEach(function (img) { sanitizeAttr(img, 'alt', firstName(rawName)); });
        card.querySelectorAll('[title]').forEach(function (el) { sanitizeAttr(el, 'title', 'Profil w społeczności LUMINA'); });
        // Handlery z pełnym nazwiskiem w atrybucie (toggleLike/follow) — gość i tak
        // nie może ich użyć (ukryte CSS), a atrybut nie może zdradzać nazwiska.
        card.querySelectorAll('button[onclick]').forEach(function (btn) {
            var oc = btn.getAttribute('onclick') || '';
            if (/toggleLike|handleCarouselFollowClick/.test(oc)) sanitizeAttr(btn, 'onclick', 'return false;');
        });
        card.setAttribute('data-lumina-guest-sanitized', '1');
    }

    function restoreAll() {
        document.querySelectorAll('[data-lumina-guest-sanitized]').forEach(function (card) {
            card.removeAttribute('data-lumina-guest-sanitized');
            card.querySelectorAll('*').forEach(function (el) {
                var rec = originals.get(el);
                if (!rec) return;
                if ('html' in rec) el.innerHTML = rec.html;
                if ('display' in rec) el.style.display = rec.display;
                Object.keys(rec).forEach(function (k) {
                    if (k.indexOf('attr:') === 0) el.setAttribute(k.slice(5), rec[k]);
                });
                originals.delete(el);
            });
        });
    }

    var applying = false;
    function apply() {
        if (applying) return;
        applying = true;
        try {
            if (isGuest()) {
                document.querySelectorAll('.profile-card[data-profile-slug]').forEach(sanitizeCard);
            } else {
                restoreAll();
            }
        } finally { applying = false; }
    }

    function start() {
        apply();
        // Karty dokładane dynamicznie (Firestore) i zmiana stanu logowania.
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
