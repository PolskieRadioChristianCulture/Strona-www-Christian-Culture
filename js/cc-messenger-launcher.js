/**
 * CC ONE — ETAP 03: LEKKI LAUNCHER LUMI MESSENGER (<8 KB)
 * Plik: /js/cc-messenger-launcher.js
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.CCMessengerLauncher = factory(root);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (global) {
  'use strict';

  var VERSION = '1.0.0';
  var CANONICAL_PATH = '/mess';
  var state = {
    isOpen: false,
    activeTab: 'public',
    activeRoomId: null,
    activePartnerId: null,
    unreadByRoom: {},
    totalUnread: 0
  };
  var listeners = [];
  var hostEl = null;
  var frameEl = null;

  function computeTotalUnread() {
    var sum = 0;
    var keys = Object.keys(state.unreadByRoom);
    for (var i = 0; i < keys.length; i++) {
      var val = Number(state.unreadByRoom[keys[i]] || 0);
      if (val > 0) sum += val;
    }
    state.totalUnread = sum;
    return sum;
  }

  function snapshotState() {
    return {
      isOpen: state.isOpen,
      activeTab: state.activeTab,
      activeRoomId: state.activeRoomId,
      activePartnerId: state.activePartnerId,
      unreadByRoom: Object.assign({}, state.unreadByRoom),
      totalUnread: state.totalUnread
    };
  }

  function notify() {
    var snap = snapshotState();
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](snap); } catch (_) {}
    }
  }

  function subscribe(fn) {
    if (typeof fn !== 'function') return function () {};
    listeners.push(fn);
    return function () {
      var idx = listeners.indexOf(fn);
      if (idx !== -1) listeners.splice(idx, 1);
    };
  }

  function buildEmbedUrl(req) {
    req = req || {};
    var params = new URLSearchParams();
    params.set('embed', '1');
    if (req.tab) params.set('tab', String(req.tab));
    if (req.roomId) params.set('room', String(req.roomId));
    if (req.partnerId) params.set('partner', String(req.partnerId));
    if (req.aiDlaJezusa) params.set('ai', '1');
    if (req.conversationId) params.set('conv', String(req.conversationId));
    return CANONICAL_PATH + '?' + params.toString();
  }

  function setUnread(roomId, count, options) {
    options = options || {};
    var cleanId = String(roomId || '').trim();
    if (!cleanId) return state.totalUnread;
    var num = Math.max(0, Number(count) || 0);
    if (num === 0) {
      delete state.unreadByRoom[cleanId];
    } else {
      state.unreadByRoom[cleanId] = num;
    }
    computeTotalUnread();
    if (global.CCCore && typeof global.CCCore.emit === 'function' && options.broadcast !== false) {
      global.CCCore.emit('cc:messenger:unread', {
        roomId: cleanId,
        count: num,
        totalUnread: state.totalUnread
      }, { crossTab: true });
    }
    notify();
    return state.totalUnread;
  }

  function markRead(roomId, options) {
    options = options || {};
    var cleanId = String(roomId || '').trim();
    if (!cleanId) return state.totalUnread;
    delete state.unreadByRoom[cleanId];
    computeTotalUnread();
    if (global.CCCore && typeof global.CCCore.emit === 'function' && options.broadcast !== false) {
      global.CCCore.emit('cc:messenger:read', {
        roomId: cleanId,
        readAt: Date.now(),
        totalUnread: state.totalUnread
      }, { crossTab: true });
    }
    notify();
    return state.totalUnread;
  }

  function clearAllUnread(options) {
    options = options || {};
    state.unreadByRoom = {};
    state.totalUnread = 0;
    if (global.CCCore && typeof global.CCCore.emit === 'function' && options.broadcast !== false) {
      global.CCCore.emit('cc:messenger:cleared', { ts: Date.now() }, { crossTab: true });
    }
    notify();
  }

  function open(req) {
    req = req || {};
    state.isOpen = true;
    state.activeTab = req.tab || (req.aiDlaJezusa ? 'ai' : (req.partnerId ? 'private' : 'public'));
    state.activeRoomId = req.roomId || null;
    state.activePartnerId = req.partnerId || null;

    // Preferuj istniejący kanoniczny CCUnifiedChat jeśli jest załadowany
    if (global.CCUnifiedChat && typeof global.CCUnifiedChat.open === 'function') {
      global.CCUnifiedChat.open({
        tab: state.activeTab,
        partner: state.activePartnerId,
        room: state.activeRoomId,
        aiDlaJezusa: Boolean(req.aiDlaJezusa),
        conversationId: req.conversationId || null,
        context: req.context || null
      });
    } else if (typeof document !== 'undefined' && document.body) {
      var targetUrl = buildEmbedUrl(req);
      if (!hostEl) {
        hostEl = document.createElement('section');
        hostEl.id = 'ccMessengerLauncherHost';
        hostEl.setAttribute('role', 'dialog');
        hostEl.setAttribute('aria-modal', 'true');
        hostEl.setAttribute('aria-label', 'LUMI Messenger');
        hostEl.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:#090e1a;display:flex;flex-direction:column;';
        frameEl = document.createElement('iframe');
        frameEl.id = 'ccMessengerLauncherFrame';
        frameEl.title = 'LUMI Messenger';
        frameEl.style.cssText = 'width:100%;height:100%;border:0;flex:1;';
        hostEl.appendChild(frameEl);
        document.body.appendChild(hostEl);
      }
      if (frameEl.getAttribute('src') !== targetUrl) {
        frameEl.setAttribute('src', targetUrl);
      }
      hostEl.hidden = false;
    }

    if (global.CCCore && typeof global.CCCore.emit === 'function') {
      global.CCCore.emit('cc:messenger:opened', snapshotState(), { crossTab: false });
    }
    notify();
    return snapshotState();
  }

  function close() {
    state.isOpen = false;
    if (global.CCUnifiedChat && typeof global.CCUnifiedChat.close === 'function') {
      try { global.CCUnifiedChat.close(); } catch (_) {}
    }
    if (hostEl) hostEl.hidden = true;
    notify();
    return snapshotState();
  }

  function openRoom(roomId) {
    return open({ tab: 'public', roomId: roomId });
  }

  function openPrivate(partnerId) {
    return open({ tab: 'private', partnerId: partnerId });
  }

  function openAiTab(options) {
    options = options || {};
    return open({
      tab: 'ai',
      aiDlaJezusa: true,
      conversationId: options.conversationId || null,
      context: options.context || null
    });
  }

  // Synchronizacja stanu przeczytania i wylogowania między kartami przez CCCore
  if (global.CCCore && typeof global.CCCore.on === 'function') {
    global.CCCore.on('cc:messenger:unread', function (payload, meta) {
      if (meta && meta.remote && payload && payload.roomId) {
        setUnread(payload.roomId, payload.count, { broadcast: false });
      }
    });
    global.CCCore.on('cc:messenger:read', function (payload, meta) {
      if (meta && meta.remote && payload && payload.roomId) {
        markRead(payload.roomId, { broadcast: false });
      }
    });
    global.CCCore.on('cc:messenger:cleared', function (_payload, meta) {
      if (meta && meta.remote) {
        clearAllUnread({ broadcast: false });
      }
    });
    global.CCCore.on('cc:auth:logout', function () {
      clearAllUnread({ broadcast: false });
      close();
    });
  }

  return Object.freeze({
    VERSION: VERSION,
    CANONICAL_PATH: CANONICAL_PATH,
    buildEmbedUrl: buildEmbedUrl,
    getState: snapshotState,
    getUnreadCount: function () { return state.totalUnread; },
    setUnread: setUnread,
    markRead: markRead,
    clearAllUnread: clearAllUnread,
    open: open,
    close: close,
    openRoom: openRoom,
    openPrivate: openPrivate,
    openAiTab: openAiTab,
    subscribe: subscribe
  });
});
