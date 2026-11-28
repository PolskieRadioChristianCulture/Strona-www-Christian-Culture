/**
 * CC ONE — ETAP 06: UNIFIED PREFERENCES, THEME, LANGUAGE, ACCESSIBILITY,
 * FAVORITES & MEDIA/TTS COORDINATOR
 * Plik: /js/cc-prefs-core.js
 *
 * - Konsoliduje rozproszone klucze (lumina_theme/cc_theme, lumina_lang/cc_user_lang_choice,
 *   kc_font_pref/kc_reader_font/kc_reader_zoom, ulubione i postęp nauki) pod `cc_one_prefs_v1`.
 * - Zachowuje kompatybilność wsteczną (czyta/zapisuje aliasy legacy bez utraty danych).
 * - Synchronizuje zmiany między kartami przez CCCore (`cc:prefs:updated`, `cc:theme:changed`).
 * - Koordynuje kolejkę audio/TTS oraz bezpieczny fallback dla blokady autoplay.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.CCPrefsCore = factory(root);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (global) {
  'use strict';

  var VERSION = '1.0.0';
  var PREFS_KEY = 'cc_one_prefs_v1';
  var FAVORITES_KEY = 'cc_one_favorites_v1';
  var LEARNING_KEY = 'cc_one_learning_progress_v1';
  var MEDIA_STATE_KEY = 'cc_one_media_state_v1';

  var DEFAULTS = Object.freeze({
    theme: 'light',
    lang: 'pl',
    fontSizePct: 100,
    reducedMotion: false,
    ttsSpeed: 1.0,
    ttsVoiceLang: 'pl'
  });

  var listeners = [];

  function getLs() {
    try { return typeof global.localStorage !== 'undefined' ? global.localStorage : null; } catch (_) { return null; }
  }

  function readJson(key, fallback) {
    var ls = getLs();
    if (!ls) return fallback;
    try {
      var raw = ls.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJson(key, val) {
    var ls = getLs();
    if (!ls) return;
    try { ls.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function migrateFromLegacy() {
    var ls = getLs();
    var current = readJson(PREFS_KEY, null) || {};
    var theme = current.theme || (ls && (ls.getItem('lumina_theme') || ls.getItem('cc_theme'))) || DEFAULTS.theme;
    var lang = current.lang || (ls && (ls.getItem('cc_user_lang_choice') || ls.getItem('lumina_lang'))) || DEFAULTS.lang;
    var fontSizePct = Number(current.fontSizePct || (ls && (ls.getItem('kc_reader_zoom') || ls.getItem('kc_font_pref'))) || DEFAULTS.fontSizePct);
    if (!Number.isFinite(fontSizePct) || fontSizePct < 75 || fontSizePct > 200) fontSizePct = DEFAULTS.fontSizePct;
    var ttsSpeed = Number(current.ttsSpeed || (ls && ls.getItem('cc_tts_speed')) || DEFAULTS.ttsSpeed);
    if (!Number.isFinite(ttsSpeed) || ttsSpeed < 0.5 || ttsSpeed > 2.0) ttsSpeed = DEFAULTS.ttsSpeed;

    return {
      theme: theme === 'dark' ? 'dark' : 'light',
      lang: String(lang).slice(0, 5).toLowerCase() || 'pl',
      fontSizePct: fontSizePct,
      reducedMotion: Boolean(current.reducedMotion),
      ttsSpeed: ttsSpeed,
      ttsVoiceLang: String(current.ttsVoiceLang || lang).slice(0, 5).toLowerCase(),
      updatedAt: current.updatedAt || Date.now()
    };
  }

  function getPrefs() {
    return migrateFromLegacy();
  }

  function notify(eventName, payload) {
    var snap = getPrefs();
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](snap, eventName, payload); } catch (_) {}
    }
  }

  function setPrefs(patch, options) {
    options = options || {};
    var prev = getPrefs();
    var next = {
      theme: patch.theme !== undefined ? (patch.theme === 'dark' ? 'dark' : 'light') : prev.theme,
      lang: patch.lang !== undefined ? (String(patch.lang).slice(0, 5).toLowerCase() || 'pl') : prev.lang,
      fontSizePct: patch.fontSizePct !== undefined ? Math.max(75, Math.min(200, Number(patch.fontSizePct) || 100)) : prev.fontSizePct,
      reducedMotion: patch.reducedMotion !== undefined ? Boolean(patch.reducedMotion) : prev.reducedMotion,
      ttsSpeed: patch.ttsSpeed !== undefined ? Math.max(0.75, Math.min(2.0, Number(patch.ttsSpeed) || 1.0)) : prev.ttsSpeed,
      ttsVoiceLang: patch.ttsVoiceLang !== undefined ? String(patch.ttsVoiceLang).slice(0, 5).toLowerCase() : prev.ttsVoiceLang,
      updatedAt: Date.now()
    };
    writeJson(PREFS_KEY, next);

    // Zapis aliasów legacy na czas okresu przejściowego
    var ls = getLs();
    if (ls) {
      try {
        ls.setItem('lumina_theme', next.theme);
        ls.setItem('cc_theme', next.theme);
        ls.setItem('lumina_lang', next.lang);
        ls.setItem('cc_user_lang_choice', next.lang);
        ls.setItem('cc_tts_speed', String(next.ttsSpeed));
        ls.setItem('kc_reader_zoom', String(next.fontSizePct));
      } catch (_) {}
    }

    if (global.CCCore && typeof global.CCCore.emit === 'function' && options.broadcast !== false) {
      global.CCCore.emit('cc:prefs:updated', next, { crossTab: true });
      if (next.theme !== prev.theme) {
        global.CCCore.emit('cc:theme:changed', { theme: next.theme }, { crossTab: true });
      }
      if (next.lang !== prev.lang) {
        global.CCCore.emit('cc:lang:changed', { lang: next.lang }, { crossTab: true });
      }
    }
    notify('cc:prefs:updated', next);
    return next;
  }

  // ── Ulubione (CC Favorites) ──
  function getFavorites() {
    var list = readJson(FAVORITES_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function toggleFavorite(item, options) {
    options = options || {};
    if (!item || !item.id) return getFavorites();
    var id = String(item.id);
    var list = getFavorites();
    var idx = list.findIndex(function (x) { return x && x.id === id; });
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.unshift({
        id: id,
        title: String(item.title || id).slice(0, 140),
        url: String(item.url || '/'),
        type: String(item.type || 'item'),
        savedAt: new Date().toISOString()
      });
    }
    var trimmed = list.slice(0, 200);
    writeJson(FAVORITES_KEY, trimmed);
    if (global.CCCore && typeof global.CCCore.emit === 'function' && options.broadcast !== false) {
      global.CCCore.emit('cc:favorites:updated', { count: trimmed.length, items: trimmed }, { crossTab: true });
    }
    return trimmed;
  }

  function isFavorite(id) {
    var clean = String(id || '');
    return getFavorites().some(function (x) { return x && x.id === clean; });
  }

  // ── Postęp nauki (CC Learning — Kurs Codzienny, Apokalipsa, Szkoła Sobotnia) ──
  function getLearningProgress() {
    var data = readJson(LEARNING_KEY, {});
    return (data && typeof data === 'object' && !Array.isArray(data)) ? data : {};
  }

  function markLessonCompleted(courseId, lessonId, options) {
    options = options || {};
    if (!courseId || !lessonId) return getLearningProgress();
    var data = getLearningProgress();
    var cid = String(courseId);
    var lid = String(lessonId);
    if (!data[cid]) data[cid] = { completed: {} };
    data[cid].completed[lid] = { completedAt: new Date().toISOString() };
    writeJson(LEARNING_KEY, data);
    if (global.CCCore && typeof global.CCCore.emit === 'function' && options.broadcast !== false) {
      global.CCCore.emit('cc:learning:updated', { courseId: cid, lessonId: lid }, { crossTab: true });
    }
    return data;
  }

  // ── Koordynator Mediów / Kolejki Audio / TTS Mutex + Autoplay Fallback ──
  function getMediaState() {
    return readJson(MEDIA_STATE_KEY, {
      activeChannelId: null,
      activeChannelName: '',
      queue: [],
      positionSec: 0,
      playing: false,
      autoplayBlocked: false,
      ttsActive: false,
      updatedAt: null
    });
  }

  function updateMediaState(patch, options) {
    options = options || {};
    var cur = getMediaState();
    var next = Object.assign({}, cur, patch || {}, { updatedAt: Date.now() });
    writeJson(MEDIA_STATE_KEY, next);
    if (global.CCCore && typeof global.CCCore.emit === 'function' && options.broadcast !== false) {
      global.CCCore.emit('cc:media:state', next, { crossTab: true });
    }
    return next;
  }

  /**
   * Bezpieczne odtwarzanie z obsługą blokady autoplay w Safari/iOS/Chromium.
   */
  async function playAudioWithFallback(audioEl, meta) {
    if (!audioEl || typeof audioEl.play !== 'function') {
      return { ok: false, reason: 'no_audio_element', requiresUserGesture: true };
    }
    if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
      try {
        global.dispatchEvent(new global.CustomEvent('cc-media-mutex-pause', { detail: { exceptSenderId: meta && meta.senderId } }));
      } catch (_) {}
    }
    try {
      await audioEl.play();
      updateMediaState({
        playing: true,
        autoplayBlocked: false,
        ttsActive: false,
        activeChannelId: (meta && meta.id) || null,
        activeChannelName: (meta && meta.title) || ''
      });
      return { ok: true, autoplayBlocked: false };
    } catch (err) {
      var blocked = Boolean(err && (err.name === 'NotAllowedError' || /autoplay|gesture/i.test(err.message || '')));
      updateMediaState({ playing: false, autoplayBlocked: blocked });
      return { ok: false, autoplayBlocked: blocked, requiresUserGesture: blocked, error: err && err.message ? err.message : 'play_failed' };
    }
  }

  /**
   * Koordynuje start TTS z wyciszeniem aktywnego radia/wideo (mutex).
   */
  function requestTtsExclusiveStart(meta) {
    if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
      try {
        global.dispatchEvent(new global.CustomEvent('cc-media-mutex-pause', { detail: { exceptSenderId: 'cc-universal-tts' } }));
      } catch (_) {}
    }
    return updateMediaState({
      playing: false,
      ttsActive: true,
      activeChannelId: (meta && meta.id) || 'tts',
      activeChannelName: (meta && meta.title) || 'Lektor CC TTS'
    });
  }

  // Odbiór zmian między kartami
  if (global.CCCore && typeof global.CCCore.on === 'function') {
    global.CCCore.on('cc:prefs:updated', function (payload, meta) {
      if (meta && meta.remote && payload) {
        writeJson(PREFS_KEY, payload);
        notify('cc:prefs:updated', payload);
      }
    });
    global.CCCore.on('cc:favorites:updated', function (payload, meta) {
      if (meta && meta.remote && payload && Array.isArray(payload.items)) {
        writeJson(FAVORITES_KEY, payload.items);
        notify('cc:favorites:updated', payload.items);
      }
    });
    global.CCCore.on('cc:auth:logout', function () {
      // Po wylogowaniu zostawiamy motyw, język i dostępność, nie czyścimy ich
      updateMediaState({ playing: false, ttsActive: false }, { broadcast: false });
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
    PREFS_KEY: PREFS_KEY,
    FAVORITES_KEY: FAVORITES_KEY,
    LEARNING_KEY: LEARNING_KEY,
    MEDIA_STATE_KEY: MEDIA_STATE_KEY,
    getPrefs: getPrefs,
    setPrefs: setPrefs,
    getFavorites: getFavorites,
    toggleFavorite: toggleFavorite,
    isFavorite: isFavorite,
    getLearningProgress: getLearningProgress,
    markLessonCompleted: markLessonCompleted,
    getMediaState: getMediaState,
    updateMediaState: updateMediaState,
    playAudioWithFallback: playAudioWithFallback,
    requestTtsExclusiveStart: requestTtsExclusiveStart,
    subscribe: subscribe
  });
});
