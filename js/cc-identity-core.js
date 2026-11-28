/**
 * ══════════════════════════════════════════════════════════════════════════════
 * CC ONE — ETAP 05: UNIFIED CLIENT IDENTITY ADAPTER & CROSS-TAB LOGOUT
 * Plik: /js/cc-identity-core.js
 *
 * - Konsoliduje 5 historycznych kluczy localStorage tożsamości pod jednym kontraktem `cc_one_identity_v1`.
 * - Traktuje localStorage wyłącznie jako nietrwały cache UI (NIE dowód autoryzacji).
 * - Weryfikuje sesję z serwerem przez GET /api/auth/me (Firebase ID Token).
 * - Globalne wylogowanie czyści wszystkie prywatne dane we wszystkich kartach (BroadcastChannel),
 *   zachowując anonimowe preferencje UI (motyw, język, zgoda cookies).
 * ══════════════════════════════════════════════════════════════════════════════
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.CCIdentity = factory(root);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (global) {
  'use strict';

  var CANONICAL_KEY = 'cc_one_identity_v1';

  // 5 historycznych kluczy wykrytych w audycie Etapu 00
  var LEGACY_IDENTITY_KEYS = Object.freeze([
    'lumina_current_user',
    'lumina_current_user_profile',
    'lumina_my_profile',
    'lumina_current_user_slug',
    'lumina_user_session'
  ]);

  // Prywatne klucze i prefiksy do bezwzględnego wyczyszczenia przy wylogowaniu
  var PRIVATE_EXACT_KEYS = Object.freeze([
    CANONICAL_KEY,
    'ai_owner_session_v1',
    'ai_dla_jezusa_is_patron_v1',
    'cc_pro_entitlement_v1',
    'cc_pro_server_cache_v1',
    'lumina_cloud_posts_cache'
  ].concat(LEGACY_IDENTITY_KEYS));

  var PRIVATE_PREFIXES = Object.freeze([
    'lumina_chat_',
    'lumina_dm_',
    'lumina_profile_',
    'cc_ai_private_'
  ]);

  var verifiedSession = null; // Wyłącznie w pamięci (nieufne localStorage nie zmienia tego pola)
  var subscribers = [];

  function getStorage() {
    try {
      return typeof global.localStorage !== 'undefined' ? global.localStorage : null;
    } catch (_) {
      return null;
    }
  }

  function readJson(key) {
    var ls = getStorage();
    if (!ls) return null;
    try {
      var raw = ls.getItem(key);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  /**
   * Zwraca nietrwały cache UI (NIGDY nie używać jako dowodu uprawnień!).
   * Czyta kanoniczny klucz z fallbackiem do 5 kluczy legacy.
   */
  function getCachedProfileHint() {
    var canonical = readJson(CANONICAL_KEY);
    if (canonical && canonical.uid) {
      return {
        uid: String(canonical.uid),
        slug: canonical.slug || null,
        displayName: canonical.displayName || canonical.name || '',
        avatar: canonical.avatar || canonical.photoURL || '',
        serverVerified: false,
        source: CANONICAL_KEY
      };
    }

    for (var i = 0; i < LEGACY_IDENTITY_KEYS.length; i++) {
      var k = LEGACY_IDENTITY_KEYS[i];
      var ls = getStorage();
      if (!ls) break;
      var raw = null;
      try { raw = ls.getItem(k); } catch (_) {}
      if (!raw) continue;
      if (k === 'lumina_current_user_slug') {
        return { uid: null, slug: String(raw), displayName: '', avatar: '', serverVerified: false, source: k };
      }
      try {
        var obj = JSON.parse(raw);
        if (obj && (obj.uid || obj.slug)) {
          return {
            uid: obj.uid ? String(obj.uid) : null,
            slug: obj.slug ? String(obj.slug) : null,
            displayName: obj.displayName || obj.name || '',
            avatar: obj.avatar || obj.photoURL || '',
            serverVerified: false,
            source: k
          };
        }
      } catch (_) {}
    }
    return null;
  }

  /**
   * Zwraca wyłącznie zweryfikowaną serwerowo sesję z pamięci procesu.
   */
  function getVerifiedSession() {
    return verifiedSession ? Object.assign({}, verifiedSession) : null;
  }

  function isAuthenticated() {
    return Boolean(verifiedSession && verifiedSession.authenticated && verifiedSession.user && verifiedSession.user.uid);
  }

  function notify() {
    var snap = getVerifiedSession();
    for (var i = 0; i < subscribers.length; i++) {
      try { subscribers[i](snap); } catch (_) {}
    }
  }

  function subscribe(fn) {
    if (typeof fn !== 'function') return function () {};
    subscribers.push(fn);
    return function () {
      var idx = subscribers.indexOf(fn);
      if (idx !== -1) subscribers.splice(idx, 1);
    };
  }

  /**
   * Weryfikuje token Firebase ID bezpośrednio na serwerze (GET /api/auth/me).
   */
  async function verifySessionWithServer(idToken, options) {
    options = options || {};
    var fetchImpl = options.fetchImpl || (typeof global.fetch === 'function' ? global.fetch.bind(global) : null);
    var endpoint = options.endpoint || '/api/auth/me';
    if (!fetchImpl || !idToken) {
      verifiedSession = { authenticated: false, user: null, isOwner: false, isAdmin: false, verifiedAt: Date.now() };
      notify();
      return getVerifiedSession();
    }
    try {
      var res = await fetchImpl(endpoint, {
        method: 'GET',
        cache: 'no-store',
        headers: {
          'Authorization': 'Bearer ' + String(idToken).trim()
        }
      });
      if (!res.ok) {
        verifiedSession = { authenticated: false, user: null, isOwner: false, isAdmin: false, verifiedAt: Date.now() };
        notify();
        return getVerifiedSession();
      }
      var data = await res.json();
      if (data && data.authenticated && data.user && data.user.uid) {
        verifiedSession = {
          authenticated: true,
          user: data.user,
          isOwner: Boolean(data.isOwner),
          isAdmin: Boolean(data.isAdmin),
          verifiedAt: Date.now()
        };
        // Zapisz wyłącznie nietrwały cache UI (bez uprawnień!)
        var ls = getStorage();
        if (ls) {
          try {
            ls.setItem(CANONICAL_KEY, JSON.stringify({
              uid: data.user.uid,
              displayName: data.user.name || '',
              avatar: data.user.picture || '',
              updatedAt: Date.now()
            }));
          } catch (_) {}
        }
        if (global.CCCore && typeof global.CCCore.emit === 'function') {
          global.CCCore.emit('cc:auth:verified', { uid: data.user.uid }, { crossTab: true });
        }
      } else {
        verifiedSession = { authenticated: false, user: null, isOwner: false, isAdmin: false, verifiedAt: Date.now() };
      }
    } catch (_) {
      verifiedSession = { authenticated: false, user: null, isOwner: false, isAdmin: false, verifiedAt: Date.now() };
    }
    notify();
    return getVerifiedSession();
  }

  /**
   * Czyści wszystkie prywatne klucze sesji i historii z localStorage i sessionStorage,
   * zachowując anonimowe preferencje (motyw, język, zgoda cookies).
   */
  function purgePrivateClientStorage() {
    var removed = [];
    var ls = getStorage();
    if (ls) {
      for (var i = 0; i < PRIVATE_EXACT_KEYS.length; i++) {
        var key = PRIVATE_EXACT_KEYS[i];
        try {
          if (ls.getItem(key) !== null) {
            ls.removeItem(key);
            removed.push(key);
          }
        } catch (_) {}
      }
      // Prefix sweep
      try {
        var allKeys = [];
        for (var j = 0; j < ls.length; j++) {
          var k = ls.key(j);
          if (k) allKeys.push(k);
        }
        for (var m = 0; m < allKeys.length; m++) {
          var ck = allKeys[m];
          for (var p = 0; p < PRIVATE_PREFIXES.length; p++) {
            if (ck.indexOf(PRIVATE_PREFIXES[p]) === 0) {
              ls.removeItem(ck);
              removed.push(ck);
              break;
            }
          }
        }
      } catch (_) {}
    }
    try {
      if (typeof global.sessionStorage !== 'undefined') {
        global.sessionStorage.clear();
      }
    } catch (_) {}
    return removed;
  }

  /**
   * Skuteczne wylogowanie ze wszystkich kart i aplikacji ekosystemu.
   */
  async function logoutAllTabs(options) {
    options = options || {};
    verifiedSession = { authenticated: false, user: null, isOwner: false, isAdmin: false, verifiedAt: Date.now() };
    var removedKeys = purgePrivateClientStorage();

    if (typeof options.signOutFn === 'function') {
      try { await options.signOutFn(); } catch (_) {}
    } else if (global.LuminaDB && typeof global.LuminaDB.logoutUser === 'function' && options.skipLuminaDb !== true) {
      try { await global.LuminaDB.logoutUser(); } catch (_) {}
    }

    if (global.CCProManager && typeof global.CCProManager.clearVerifiedState === 'function') {
      try { global.CCProManager.clearVerifiedState(); } catch (_) {}
    }

    if (global.CCCore && typeof global.CCCore.emit === 'function' && options.broadcast !== false) {
      global.CCCore.emit('cc:auth:logout', { ts: Date.now() }, { crossTab: true });
    }
    notify();
    return { loggedOut: true, removedKeys: removedKeys };
  }

  // Odbiór sygnału wylogowania z innej karty
  if (global.CCCore && typeof global.CCCore.on === 'function') {
    global.CCCore.on('cc:auth:logout', function (_payload, meta) {
      if (meta && meta.remote) {
        verifiedSession = { authenticated: false, user: null, isOwner: false, isAdmin: false, verifiedAt: Date.now() };
        purgePrivateClientStorage();
        if (global.CCProManager && typeof global.CCProManager.clearVerifiedState === 'function') {
          try { global.CCProManager.clearVerifiedState(); } catch (_) {}
        }
        notify();
      }
    });
  }

  return Object.freeze({
    CANONICAL_KEY: CANONICAL_KEY,
    LEGACY_IDENTITY_KEYS: LEGACY_IDENTITY_KEYS,
    getCachedProfileHint: getCachedProfileHint,
    getVerifiedSession: getVerifiedSession,
    isAuthenticated: isAuthenticated,
    verifySessionWithServer: verifySessionWithServer,
    purgePrivateClientStorage: purgePrivateClientStorage,
    logoutAllTabs: logoutAllTabs,
    subscribe: subscribe
  });
});
