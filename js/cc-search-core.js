/**
 * ══════════════════════════════════════════════════════════════════════════════
 * CC ONE — ETAP 02: JEDEN CC SEARCH (@w — WSPÓLNY KONTRAKT WYSZUKIWANIA)
 * Plik: /js/cc-search-core.js
 *
 * - Jeden deterministyczny silnik i ranking dla wszystkich punktów dostępu:
 *   /wyszukiwarka, /szukaj, LUMINA, /sba, /ai, /player, /mojabiblia.
 * - Obsługuje adaptery domenowe (np. profile LUMINA, Biblia, Śpiewnik) z domyślnym
 *   filtrem kontekstu strony, bez odcinania pozostałych kategorii ekosystemu.
 * - Bezwzględne filtrowanie wyników prywatnych/wycofanych przed zwróceniem odpowiedzi.
 * - Kanonizacja URL (np. lumina-profile.html?u=<slug>) oraz synchronizacja historii
 *   wyszukiwań między kartami przez CCCore.
 * ══════════════════════════════════════════════════════════════════════════════
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.CCSearchCore = factory(root);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (global) {
  'use strict';

  var VERSION = '1.0.0';
  var RECENTS_KEY = 'cc_recent_searches';
  var ENGINE_KEY = 'cc_search_engine';
  var DEFAULT_CATALOG_URLS = ['/szukaj/catalog.json', '/data/cc-search-index.json'];

  var catalogItems = [];
  var catalogLoaded = false;
  var adapters = new Map(); // name -> { category, providerFn }

  /**
   * Jedyny kanoniczny normalizator języka PL/EN w ekosystemie CC.
   */
  function normalizeQuery(str) {
    if (!str) return '';
    return String(str)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ł/g, 'l')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Kanonizuje adresy profili i usuwa zbędny sufiks .html dla ścieżek kanonicznych.
   */
  function canonicalizeUrl(url, item) {
    var raw = String(url || '').trim();
    if (!raw && item && item.slug) {
      return '/lumina-profile.html?u=' + encodeURIComponent(item.slug);
    }
    // Reguła L: stare pliki lumina.<slug>.html -> kanoniczny renderer lumina-profile.html?u=<slug>
    var legacyMatch = raw.match(/^(?:https?:\/\/polskieradio\.cc)?\/?lumina\.([a-z0-9_-]+)\.html$/i);
    if (legacyMatch && legacyMatch[1]) {
      return '/lumina-profile.html?u=' + encodeURIComponent(legacyMatch[1].toLowerCase());
    }
    return raw || '/';
  }

  /**
   * Twarda bramka prywatności — zasoby prywatne, wycofane lub wymagające uprawnień
   * są odfiltrowywane PRZED zwróceniem odpowiedzi.
   */
  function isItemAllowed(item, viewer) {
    if (!item || typeof item !== 'object') return false;
    if (item.withdrawn === true || item.deleted === true || item.status === 'withdrawn') return false;
    var vis = String(item.visibility || 'public').toLowerCase();
    if (vis === 'private' || vis === 'internal' || vis === 'draft') {
      if (!viewer || !viewer.authenticated || !viewer.uid) return false;
      if (item.ownerUid && item.ownerUid === viewer.uid) return true;
      if (Array.isArray(item.allowedUids) && item.allowedUids.indexOf(viewer.uid) !== -1) return true;
      return false;
    }
    if (item.sourceType === 'prayer_intention' || item.aiAllowed === false) {
      return false;
    }
    if (/mission\s*control/i.test(String(item.title || '')) || String(item.url || '').indexOf('/ccMC') !== -1) {
      return false;
    }
    return true;
  }

  function registerAdapter(name, def) {
    if (!name || !def || typeof def.search !== 'function') {
      throw new Error('CCSearchCore.registerAdapter requires name and search(normQuery, options) function');
    }
    adapters.set(String(name), {
      name: String(name),
      category: String(def.category || 'community'),
      search: def.search
    });
    return true;
  }

  function setCatalog(items) {
    catalogItems = Array.isArray(items) ? items.slice() : [];
    catalogLoaded = true;
    return catalogItems.length;
  }

  async function ensureCatalogLoaded(options) {
    options = options || {};
    if (catalogLoaded && catalogItems.length > 0 && !options.force) {
      return catalogItems;
    }
    if (global && global.__ccSearchCatalog && Array.isArray(global.__ccSearchCatalog.items)) {
      setCatalog(global.__ccSearchCatalog.items);
      return catalogItems;
    }
    var fetchImpl = options.fetchImpl || (typeof global.fetch === 'function' ? global.fetch.bind(global) : null);
    if (!fetchImpl) return catalogItems;
    var urls = options.catalogUrls || DEFAULT_CATALOG_URLS;
    for (var i = 0; i < urls.length; i++) {
      try {
        var res = await fetchImpl(urls[i], { cache: 'default' });
        if (!res.ok) continue;
        var data = await res.json();
        var list = Array.isArray(data) ? data : (Array.isArray(data.items) ? data.items : []);
        if (list.length > 0) {
          setCatalog(list);
          return catalogItems;
        }
      } catch (_) {}
    }
    return catalogItems;
  }

  function scoreCatalogItem(item, normQ, words, preferredCategory) {
    var title = normalizeQuery(item.title || item.name || '');
    var desc = normalizeQuery(item.description || item.bio || item.job || '');
    var tags = normalizeQuery(Array.isArray(item.tags) ? item.tags.join(' ') : (item.tags || ''));
    var aliases = normalizeQuery(Array.isArray(item.aliases) ? item.aliases.join(' ') : '');
    var url = normalizeQuery(item.url || '');

    var score = 0;
    if (title === normQ) score += 120;
    else if (title.indexOf(normQ) === 0) score += 85;
    else if (title.indexOf(normQ) !== -1) score += 55;

    if (aliases && aliases.indexOf(normQ) !== -1) score += 70;
    if (tags && tags.indexOf(normQ) !== -1) score += 35;
    if (desc && desc.indexOf(normQ) !== -1) score += 20;
    if (url && url.indexOf(normQ) !== -1) score += 15;

    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (w.length < 2) continue;
      if (title.indexOf(w) !== -1) score += 28;
      else if (tags.indexOf(w) !== -1 || aliases.indexOf(w) !== -1) score += 18;
      else if (desc.indexOf(w) !== -1) score += 8;
    }

    if (score > 0 && preferredCategory && preferredCategory !== 'all' && item.category === preferredCategory) {
      score += 12; // Kontekst strony podbija kategorię, ale NIE odcina pozostałych wyników!
    }
    return score;
  }

  /**
   * Deterministyczne wyszukiwanie wspólne dla całego ekosystemu.
   * Te same parametry + uprawnienia = identyczne ID i identyczna kolejność wyników.
   */
  function search(query, options) {
    options = options || {};
    var normQ = normalizeQuery(query);
    if (!normQ) {
      return { query: '', normalizedQuery: '', category: options.category || 'all', total: 0, items: [] };
    }
    var words = normQ.split(' ').filter(Boolean);
    var filterCat = options.category || 'all';
    var preferredCat = options.defaultCategory || 'all';
    var limit = typeof options.limit === 'number' && options.limit > 0 ? Math.min(options.limit, 100) : 25;
    var viewer = options.viewer || null;

    var rawCandidates = [];

    // 1. Główny katalog CC
    for (var i = 0; i < catalogItems.length; i++) {
      var ci = catalogItems[i];
      if (!isItemAllowed(ci, viewer)) continue;
      if (filterCat !== 'all' && ci.category !== filterCat) continue;
      var sc = scoreCatalogItem(ci, normQ, words, preferredCat);
      if (sc > 0) {
        var canonical = canonicalizeUrl(ci.url, ci);
        rawCandidates.push({
          id: String(ci.id || canonical),
          title: ci.title || ci.name || '',
          description: ci.description || ci.bio || '',
          category: ci.category || 'general',
          url: canonical,
          source: ci.source || 'catalog',
          score: sc,
          meta: ci
        });
      }
    }

    // 2. Zarejestrowane adaptery domenowe (np. LUMINA profiles, Biblia, Śpiewnik)
    adapters.forEach(function (adapter) {
      if (filterCat !== 'all' && adapter.category !== filterCat) return;
      try {
        var extra = adapter.search(normQ, { words: words, viewer: viewer, rawQuery: query }) || [];
        for (var j = 0; j < extra.length; j++) {
          var item = extra[j];
          if (!isItemAllowed(item, viewer)) continue;
          var score = typeof item.score === 'number'
            ? item.score
            : scoreCatalogItem(item, normQ, words, preferredCat);
          if (score > 0) {
            var canonUrl = canonicalizeUrl(item.url, item);
            rawCandidates.push({
              id: String(item.id || canonUrl),
              title: item.title || item.name || '',
              description: item.description || item.bio || item.job || '',
              category: item.category || adapter.category,
              url: canonUrl,
              source: 'adapter:' + adapter.name,
              score: score,
              meta: item
            });
          }
        }
      } catch (_) {}
    });

    // 3. Deduplikacja po kanonicznym URL / ID (wygrywa wyższy score) + stabilne deterministyczne sortowanie
    var dedupMap = new Map();
    for (var k = 0; k < rawCandidates.length; k++) {
      var cand = rawCandidates[k];
      var dedupKey = cand.url.toLowerCase();
      var prev = dedupMap.get(dedupKey);
      if (!prev || cand.score > prev.score) {
        dedupMap.set(dedupKey, cand);
      }
    }

    var sorted = Array.from(dedupMap.values()).sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.id.localeCompare(b.id);
    });

    return {
      query: String(query),
      normalizedQuery: normQ,
      category: filterCat,
      defaultCategory: preferredCat,
      total: sorted.length,
      items: sorted.slice(0, limit)
    };
  }

  function getRecentSearches() {
    try {
      var raw = global.localStorage && global.localStorage.getItem(RECENTS_KEY);
      var parsed = JSON.parse(raw || '[]');
      return Array.isArray(parsed) ? parsed.filter(function (x) { return typeof x === 'string' && x.trim(); }).slice(0, 10) : [];
    } catch (_) {
      return [];
    }
  }

  function saveRecentSearch(query) {
    var q = String(query || '').trim();
    if (q.length < 2) return getRecentSearches();
    var list = getRecentSearches().filter(function (item) { return item.toLowerCase() !== q.toLowerCase(); });
    list.unshift(q);
    var next = list.slice(0, 10);
    try {
      if (global.localStorage) global.localStorage.setItem(RECENTS_KEY, JSON.stringify(next));
    } catch (_) {}
    if (global.CCCore && typeof global.CCCore.emit === 'function') {
      global.CCCore.emit('cc:search:history', { items: next }, { crossTab: true });
    }
    return next;
  }

  function clearRecentSearches() {
    try {
      if (global.localStorage) global.localStorage.removeItem(RECENTS_KEY);
    } catch (_) {}
    if (global.CCCore && typeof global.CCCore.emit === 'function') {
      global.CCCore.emit('cc:search:history', { items: [] }, { crossTab: true });
    }
  }

  function open(query, options) {
    options = options || {};
    if (query) saveRecentSearch(query);
    if (global.CCOmniSearch && typeof global.CCOmniSearch.open === 'function') {
      global.CCOmniSearch.open(query || '');
      return Promise.resolve({ ok: true, engine: 'CCOmniSearch' });
    }
    if (global.CCCore && typeof global.CCCore.loadService === 'function') {
      return global.CCCore.loadService('cc-search').then(function (res) {
        if (res.ok && global.CCOmniSearch && typeof global.CCOmniSearch.open === 'function') {
          global.CCOmniSearch.open(query || '');
          return { ok: true, engine: 'CCOmniSearch' };
        }
        return { ok: false, fallbackUrl: '/wyszukiwarka?q=' + encodeURIComponent(query || '') };
      });
    }
    return Promise.resolve({ ok: false, fallbackUrl: '/wyszukiwarka?q=' + encodeURIComponent(query || '') });
  }

  return Object.freeze({
    VERSION: VERSION,
    RECENTS_KEY: RECENTS_KEY,
    ENGINE_KEY: ENGINE_KEY,
    normalizeQuery: normalizeQuery,
    canonicalizeUrl: canonicalizeUrl,
    isItemAllowed: isItemAllowed,
    registerAdapter: registerAdapter,
    setCatalog: setCatalog,
    ensureCatalogLoaded: ensureCatalogLoaded,
    search: search,
    getRecentSearches: getRecentSearches,
    saveRecentSearch: saveRecentSearch,
    clearRecentSearches: clearRecentSearches,
    open: open
  });
});
