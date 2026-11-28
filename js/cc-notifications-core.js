/**
 * CC ONE — ETAP 06: UNIFIED NOTIFICATIONS & READ-STATE CONTRACT
 * Plik: /js/cc-notifications-core.js
 *
 * - Jeden stan nieprzeczytanych powiadomień i godzin ciszy (`quietHours`)
 *   synchronizowany między wszystkimi otwartymi kartami i aplikacjami CC.
 * - Zgodny z prywatnością: zamaskowane podglądy powiadomień prywatnych na ekranie blokady.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.CCNotificationsCore = factory(root);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (global) {
  'use strict';

  var VERSION = '1.0.0';
  var STORAGE_KEY = 'cc_one_notifications_v1';
  var listeners = [];

  function getLs() {
    try { return typeof global.localStorage !== 'undefined' ? global.localStorage : null; } catch (_) { return null; }
  }

  function loadState() {
    var ls = getLs();
    var fallback = {
      items: [],
      quietHours: { enabled: false, startHour: 22, endHour: 7 }
    };
    if (!ls) return fallback;
    try {
      var raw = ls.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return {
        items: Array.isArray(parsed.items) ? parsed.items : [],
        quietHours: parsed.quietHours || fallback.quietHours
      };
    } catch (_) {
      return fallback;
    }
  }

  function saveState(st) {
    var ls = getLs();
    if (!ls) return;
    try { ls.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (_) {}
  }

  function countUnread(items) {
    var c = 0;
    for (var i = 0; i < items.length; i++) {
      if (items[i] && !items[i].read) c++;
    }
    return c;
  }

  function getState() {
    var st = loadState();
    return {
      items: st.items,
      unreadCount: countUnread(st.items),
      quietHours: st.quietHours
    };
  }

  function notify() {
    var snap = getState();
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](snap); } catch (_) {}
    }
    if (typeof global.navigator !== 'undefined' && typeof global.navigator.setAppBadge === 'function') {
      try {
        if (snap.unreadCount > 0) global.navigator.setAppBadge(snap.unreadCount).catch(function () {});
        else if (typeof global.navigator.clearAppBadge === 'function') global.navigator.clearAppBadge().catch(function () {});
      } catch (_) {}
    }
  }

  function pushNotification(notif, options) {
    options = options || {};
    if (!notif || !notif.id) return getState();
    var st = loadState();
    var isPrivate = notif.visibility === 'private';
    var entry = {
      id: String(notif.id),
      source: String(notif.source || 'cc'),
      title: String(notif.title || 'Christian Culture').slice(0, 120),
      // Brak wycieku prywatnej treści wiadomości w publicznych podglądach powiadomień
      preview: isPrivate ? 'Nowa prywatna wiadomość w LUMINA' : String(notif.preview || '').slice(0, 160),
      url: String(notif.url || '/mess'),
      visibility: isPrivate ? 'private' : 'public',
      read: Boolean(notif.read),
      createdAt: notif.createdAt || new Date().toISOString()
    };
    st.items = [entry].concat(st.items.filter(function (x) { return x && x.id !== entry.id; })).slice(0, 50);
    saveState(st);
    if (global.CCCore && typeof global.CCCore.emit === 'function' && options.broadcast !== false) {
      global.CCCore.emit('cc:notif:pushed', entry, { crossTab: true });
    }
    notify();
    return getState();
  }

  function markAsRead(id, options) {
    options = options || {};
    var st = loadState();
    var cleanId = String(id || '');
    st.items = st.items.map(function (item) {
      if (!item) return item;
      if (cleanId === '*' || item.id === cleanId) {
        return Object.assign({}, item, { read: true, readAt: new Date().toISOString() });
      }
      return item;
    });
    saveState(st);
    if (global.CCCore && typeof global.CCCore.emit === 'function' && options.broadcast !== false) {
      global.CCCore.emit('cc:notif:read', { id: cleanId }, { crossTab: true });
    }
    notify();
    return getState();
  }

  function setQuietHours(enabled, startHour, endHour) {
    var st = loadState();
    st.quietHours = {
      enabled: Boolean(enabled),
      startHour: typeof startHour === 'number' ? startHour : 22,
      endHour: typeof endHour === 'number' ? endHour : 7
    };
    saveState(st);
    notify();
    return getState();
  }

  function isQuietHourNow(hour) {
    var st = loadState();
    if (!st.quietHours.enabled) return false;
    var h = typeof hour === 'number' ? hour : new Date().getHours();
    var s = st.quietHours.startHour;
    var e = st.quietHours.endHour;
    return s > e ? (h >= s || h < e) : (h >= s && h < e);
  }

  if (global.CCCore && typeof global.CCCore.on === 'function') {
    global.CCCore.on('cc:notif:read', function (payload, meta) {
      if (meta && meta.remote && payload && payload.id) {
        markAsRead(payload.id, { broadcast: false });
      }
    });
    global.CCCore.on('cc:auth:logout', function () {
      var st = loadState();
      st.items = st.items.filter(function (x) { return x && x.visibility !== 'private'; });
      saveState(st);
      notify();
    });
  }

  function subscribe(fn) {
    if (typeof fn !== 'function') return function () {};
    listeners.push(fn);
    return function () {
      var idx = listeners.indexOf(fn);
      if (idx !== -1) listeners.splice(idx, 1);
    };
  }

  return Object.freeze({
    VERSION: VERSION,
    STORAGE_KEY: STORAGE_KEY,
    getState: getState,
    pushNotification: pushNotification,
    markAsRead: markAsRead,
    setQuietHours: setQuietHours,
    isQuietHourNow: isQuietHourNow,
    subscribe: subscribe
  });
});
