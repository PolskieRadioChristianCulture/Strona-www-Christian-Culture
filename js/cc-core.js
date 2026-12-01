/**
 * ══════════════════════════════════════════════════════════════════════════════
 * CC ONE — ETAP 01: CC SHARED CORE & APP REGISTRY (WARSTWA KONTRAKTÓW, NIE MONOLIT)
 * Plik: /js/cc-core.js
 *
 * - Lekki bootstrapper kontraktów (<10 KB), ZERO zewnętrznych zależności, ZERO kosztów.
 * - Kanoniczny rejestr wersji zasobów (eliminacja dryfu ?v= między stronami).
 * - Rejestr możliwości usług (CC App Registry) + kontrola stanu zdrowia.
 * - Szyna zdarzeń (EventBus) z synchronizacją między kartami (BroadcastChannel + storage fallback).
 * - Leniwe ładowanie modułów (lazy-loading) z izolacją awarii (błąd 1 usługi nie blokuje strony).
 * ══════════════════════════════════════════════════════════════════════════════
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.CCCore = factory(root);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (global) {
  'use strict';

  var VERSION = '1.0.0';
  var CHANNEL_NAME = 'cc_one_core_v1';
  var STORAGE_BRIDGE_KEY = 'cc_one_event_bridge_v1';

  /**
   * Kanoniczne wersje współdzielonych skryptów (jeden rejestr = koniec dryfu ?v=).
   */
  var ASSET_VERSIONS = Object.freeze({
    'cc-core': '/js/cc-core.js?v=20261128_ccone1',
    'cc-identity': '/js/cc-identity-core.js?v=20261128_ccone1',
    'cc-pro': '/js/cc-pro-manager.js?v=20261128_ccone5',
    'cc-search': '/components/cc-omni-search.js?v=20261128_1',
    'cc-search-core': '/js/cc-search-core.js?v=20261128_ccone2',
    'lumi-messenger': '/js/cc-chat-integration.js?v=20261120_prayer40dm',
    'cc-messenger-launcher': '/js/cc-messenger-launcher.js?v=20261128_ccone3',
    'ai-dla-jezusa': '/js/cc-ai-everywhere.js?v=20261128_ccone4',
    'cc-prefs': '/js/cc-prefs-core.js?v=20261128_ccone6',
    'cc-notifications': '/js/cc-notifications-core.js?v=20261128_ccone6',
    'wspieramto': '/components/cc-wspieramto-modal.js?v=20261127_wt4',
    'cc-navigation': '/js/cc-mobile-edge.js?v=20261119_gold3',
    'cc-favorites': '/js/cc-favorites.js?v=20261120_fav4',
    'cc-tts': '/js/cc-universal-tts.js?v=20261128_ccone1',
    'cc-theme': '/js/lumina-theme-manager.js?v=20261007_guardian2',
    'cc-language': '/js/ekocc-i18n-core.js?v=20261128_ccone1',
    'cc-share': '/js/lumina-share.js?v=20261128_ccone1',
    'cc-analytics': '/js/cc-analytics.js?v=20261026_1'
  });

  var DEFAULT_FLAGS = {
    CC_ONE_CORE: true,
    CC_ONE_SERVER_PRO: true,
    CC_ONE_UNIFIED_IDENTITY: true,
    CC_ONE_UNIFIED_SEARCH: false,
    CC_ONE_UNIFIED_MESS: false,
    CC_ONE_AI_EVERYWHERE: false
  };

  var flagOverrides = {};
  var services = new Map();
  var healthMap = new Map();
  var loadPromises = new Map();
  var eventListeners = new Map();
  var broadcastChannel = null;
  var tabId = 'tab_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);

  // Podstawowe kontrakty P0 rejestrowane synchronicznie przy starcie
  var BOOTSTRAP_SERVICES = [
    { id: 'cc-search', code: '01', name: 'CC Search', priority: 'P0', canonicalUrl: '/wyszukiwarka', script: ASSET_VERSIONS['cc-search'], globalName: 'CCOmniSearch', capabilities: ['search', 'suggest', 'filter'] },
    { id: 'lumi-messenger', code: '02', name: 'Lumi Messenger', priority: 'P0', canonicalUrl: '/mess', script: ASSET_VERSIONS['lumi-messenger'], globalName: 'CCUnifiedChat', capabilities: ['dm', 'rooms', 'unread'] },
    { id: 'ai-dla-jezusa', code: '03', name: 'AI dla Jezusa', priority: 'P0', canonicalUrl: '/ai/aplikacja', script: null, globalName: null, capabilities: ['chat', 'scripture_study', 'context_actions'] },
    { id: 'cc-identity', code: '04', name: 'CC Identity', priority: 'P0', canonicalUrl: '/lumina-login', script: ASSET_VERSIONS['cc-identity'], globalName: 'CCIdentity', capabilities: ['session', 'verify', 'logout_all_tabs'] },
    { id: 'cc-pro', code: '05', name: 'CC PRO', priority: 'P0', canonicalUrl: '/wspieramto/panel', script: ASSET_VERSIONS['cc-pro'], globalName: 'CCProManager', capabilities: ['entitlements', 'server_verify', 'badges'] },
    { id: 'wspieramto', code: '06', name: 'wspieramTO', priority: 'P0', canonicalUrl: '/wspieramto', script: ASSET_VERSIONS['wspieramto'], globalName: 'CCWspieramTo', capabilities: ['patronage', 'support_modal', 'panel'] },
    { id: 'cc-app-registry', code: '30', name: 'CC App Registry', priority: 'P0', canonicalUrl: '/test/cc-one/', script: ASSET_VERSIONS['cc-core'], globalName: 'CCCore', capabilities: ['registry', 'lazy_load', 'event_bus', 'health'] }
  ];

  function initChannel() {
    if (typeof global.BroadcastChannel === 'function') {
      try {
        broadcastChannel = new global.BroadcastChannel(CHANNEL_NAME);
        if (typeof broadcastChannel.unref === 'function') {
          broadcastChannel.unref();
        }
        broadcastChannel.onmessage = function (ev) {
          var msg = ev && ev.data;
          if (!msg || msg.sender === tabId || !msg.event) return;
          dispatchLocal(msg.event, msg.payload, { remote: true, sender: msg.sender });
        };
      } catch (_) {
        broadcastChannel = null;
      }
    }
    if (typeof global.addEventListener === 'function') {
      global.addEventListener('storage', function (ev) {
        if (ev.key !== STORAGE_BRIDGE_KEY || !ev.newValue) return;
        try {
          var msg = JSON.parse(ev.newValue);
          if (!msg || msg.sender === tabId || !msg.event) return;
          dispatchLocal(msg.event, msg.payload, { remote: true, sender: msg.sender });
        } catch (_) {}
      });
    }
  }

  function dispatchLocal(eventName, payload, meta) {
    var set = eventListeners.get(eventName);
    if (set) {
      set.forEach(function (fn) {
        try { fn(payload, meta || { remote: false, sender: tabId }); } catch (_) {}
      });
    }
    var wildcard = eventListeners.get('*');
    if (wildcard) {
      wildcard.forEach(function (fn) {
        try { fn({ event: eventName, payload: payload, meta: meta || { remote: false, sender: tabId } }); } catch (_) {}
      });
    }
  }

  function on(eventName, handler) {
    if (typeof handler !== 'function') return function () {};
    if (!eventListeners.has(eventName)) eventListeners.set(eventName, new Set());
    eventListeners.get(eventName).add(handler);
    return function off() {
      var set = eventListeners.get(eventName);
      if (set) set.delete(handler);
    };
  }

  function emit(eventName, payload, options) {
    options = options || {};
    dispatchLocal(eventName, payload, { remote: false, sender: tabId });
    if (options.crossTab !== false) {
      var envelope = { event: eventName, payload: payload, sender: tabId, ts: Date.now() };
      if (broadcastChannel) {
        try { broadcastChannel.postMessage(envelope); } catch (_) {}
      }
      try {
        if (typeof global.localStorage !== 'undefined') {
          global.localStorage.setItem(STORAGE_BRIDGE_KEY, JSON.stringify(envelope));
          global.localStorage.removeItem(STORAGE_BRIDGE_KEY);
        }
      } catch (_) {}
    }
  }

  function getFlags() {
    var runtime = (global && global.__CC_ONE_FLAGS__) || {};
    var out = {};
    var keys = Object.keys(DEFAULT_FLAGS);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (typeof flagOverrides[k] === 'boolean') {
        out[k] = flagOverrides[k];
      } else if (typeof runtime[k] === 'boolean') {
        out[k] = runtime[k];
      } else {
        out[k] = DEFAULT_FLAGS[k];
      }
    }
    return Object.freeze(out);
  }

  function isFlagEnabled(name) {
    var flags = getFlags();
    return Boolean(flags[name]);
  }

  function setFlag(name, value) {
    if (!Object.prototype.hasOwnProperty.call(DEFAULT_FLAGS, name)) return false;
    flagOverrides[name] = Boolean(value);
    emit('cc:flags:changed', { flag: name, value: flagOverrides[name] }, { crossTab: false });
    return true;
  }

  function registerService(def) {
    if (!def || typeof def !== 'object' || !def.id) {
      throw new Error('CCCore.registerService requires an object with id');
    }
    var clean = {
      id: String(def.id).trim(),
      code: def.code ? String(def.code) : null,
      name: String(def.name || def.id).trim(),
      priority: def.priority || 'P2',
      canonicalUrl: def.canonicalUrl || '/',
      script: def.script || ASSET_VERSIONS[def.id] || null,
      globalName: def.globalName || null,
      version: def.version || VERSION,
      owner: def.owner || 'CC Shared Core',
      capabilities: Array.isArray(def.capabilities) ? def.capabilities.slice() : []
    };
    services.set(clean.id, clean);
    if (!healthMap.has(clean.id)) {
      var alreadyLoaded = clean.globalName && global && global[clean.globalName];
      healthMap.set(clean.id, {
        status: alreadyLoaded ? 'READY' : 'IDLE',
        updatedAt: new Date().toISOString(),
        error: null
      });
    }
    return clean;
  }

  function getService(id) {
    return services.get(String(id || '').trim()) || null;
  }

  function listServices(filter) {
    var arr = Array.from(services.values());
    if (!filter) return arr;
    return arr.filter(function (s) {
      if (filter.priority && s.priority !== filter.priority) return false;
      if (filter.capability && s.capabilities.indexOf(filter.capability) === -1) return false;
      return true;
    });
  }

  function hasCapability(cap) {
    var arr = Array.from(services.values());
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].capabilities.indexOf(cap) !== -1) return true;
    }
    return false;
  }

  function setHealth(id, status, errorMsg) {
    var entry = {
      status: status,
      updatedAt: new Date().toISOString(),
      error: errorMsg ? String(errorMsg) : null
    };
    healthMap.set(id, entry);
    emit('cc:service:health', { id: id, health: entry }, { crossTab: false });
    return entry;
  }

  function getHealth(id) {
    if (id) return healthMap.get(id) || { status: 'UNKNOWN', updatedAt: null, error: null };
    var out = {};
    healthMap.forEach(function (v, k) { out[k] = v; });
    return out;
  }

  /**
   * Leniwe ładowanie usługi z izolacją awarii i limitem czasu.
   * Błąd lub timeout NIE rzuca nieobsłużonego wyjątku psującego stronę — zwraca { ok: false, status: 'DEGRADED', error }.
   */
  function loadService(id, options) {
    options = options || {};
    var timeoutMs = typeof options.timeoutMs === 'number' ? options.timeoutMs : 6000;
    var svc = getService(id);
    if (!svc) {
      return Promise.resolve({ ok: false, id: id, status: 'DEGRADED', error: 'Service not registered' });
    }
    if (svc.globalName && global && global[svc.globalName]) {
      setHealth(id, 'READY', null);
      return Promise.resolve({ ok: true, id: id, status: 'READY', instance: global[svc.globalName] });
    }
    if (loadPromises.has(id)) {
      return loadPromises.get(id);
    }

    // Custom loader injection (useful in tests or non-DOM environments)
    var loader = options.loader || null;
    if (!loader && !svc.script) {
      setHealth(id, 'DEGRADED', 'No script registered for lazy load');
      return Promise.resolve({ ok: false, id: id, status: 'DEGRADED', error: 'No script registered for lazy load' });
    }

    setHealth(id, 'LOADING', null);

    var task = new Promise(function (resolve) {
      var settled = false;
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        loadPromises.delete(id);
        setHealth(id, 'DEGRADED', 'Load timeout (' + timeoutMs + 'ms)');
        resolve({ ok: false, id: id, status: 'DEGRADED', error: 'Load timeout' });
      }, timeoutMs);

      function doneOk(inst) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        setHealth(id, 'READY', null);
        resolve({ ok: true, id: id, status: 'READY', instance: inst || (svc.globalName ? global[svc.globalName] : true) });
      }

      function doneFail(err) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        loadPromises.delete(id);
        var msg = (err && err.message) ? err.message : String(err || 'Load error');
        setHealth(id, 'DEGRADED', msg);
        resolve({ ok: false, id: id, status: 'DEGRADED', error: msg });
      }

      try {
        if (typeof loader === 'function') {
          Promise.resolve(loader(svc)).then(doneOk, doneFail);
          return;
        }
        if (typeof document === 'undefined' || !document.head) {
          doneFail(new Error('DOM unavailable for script load'));
          return;
        }
        var script = document.createElement('script');
        script.src = svc.script;
        script.async = true;
        script.dataset.ccCoreService = id;
        script.onload = function () { doneOk(); };
        script.onerror = function () { doneFail(new Error('Failed to load ' + svc.script)); };
        document.head.appendChild(script);
      } catch (e) {
        doneFail(e);
      }
    });

    loadPromises.set(id, task);
    return task;
  }

  /**
   * Dociąga pełny rejestr 30 usług z endpointu lub pliku JSON (opcjonalnie, bez blokowania startu).
   */
  async function hydrateRegistry(url) {
    var target = url || '/api/cc-one/registry';
    try {
      if (typeof fetch !== 'function') return { ok: false, error: 'fetch unavailable' };
      var res = await fetch(target, { cache: 'no-store' });
      if (!res.ok) return { ok: false, error: 'HTTP ' + res.status };
      var data = await res.json();
      var list = Array.isArray(data.services) ? data.services : [];
      for (var i = 0; i < list.length; i++) {
        registerService(list[i]);
      }
      emit('cc:registry:hydrated', { count: services.size }, { crossTab: false });
      return { ok: true, count: services.size };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'hydrate_failed' };
    }
  }

  // Bootstrap defaults
  for (var i = 0; i < BOOTSTRAP_SERVICES.length; i++) {
    registerService(BOOTSTRAP_SERVICES[i]);
  }
  initChannel();

  return Object.freeze({
    VERSION: VERSION,
    CHANNEL_NAME: CHANNEL_NAME,
    ASSET_VERSIONS: ASSET_VERSIONS,
    tabId: tabId,
    getFlags: getFlags,
    isFlagEnabled: isFlagEnabled,
    setFlag: setFlag,
    registerService: registerService,
    getService: getService,
    listServices: listServices,
    hasCapability: hasCapability,
    getHealth: getHealth,
    setHealth: setHealth,
    loadService: loadService,
    hydrateRegistry: hydrateRegistry,
    on: on,
    emit: emit
  });
});
