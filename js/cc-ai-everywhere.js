/**
 * ══════════════════════════════════════════════════════════════════════════════
 * CC ONE — ETAP 04: AI DLA JEZUSA EVERYWHERE (KONTROLER WIELOPOWIERZCHNIOWY)
 * Plik: /js/cc-ai-everywhere.js
 *
 * - Jeden klient i model rozmów dla:
 *   1) zakładki AI dla Jezusa w Lumi Messenger (/mess),
 *   2) akcji kontekstowych na stronach (np. „Zapytaj AI dla Jezusa” przy wersecie),
 *   3) pełnej aplikacji https://polskieradio.cc/ai/aplikacja.
 * - Wspiera 4 rzeczywiste tryby: cc_auto, bible_study, cc_creative, deep_research.
 * - Twarda kontrola prywatności przed wysyłką: blokuje `aiAllowed: false`, intencje
 *   modlitewne, czaty LUMI KIDS oraz prywatne DM bez świadomej zgody `@AI`.
 * - Synchronizacja rozmowy z backendem (/api/ai-dla-jezusa/v1/conversations)
 *   oraz między kartami przez CCCore.
 * ══════════════════════════════════════════════════════════════════════════════
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.CCAiEverywhere = factory(root);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (global) {
  'use strict';

  var VERSION = '1.0.0';
  var FULL_APP_URL = '/ai/aplikacja';
  var CHAT_API = '/api/ai-dla-jezusa/v1/chat';
  var CONV_API = '/api/ai-dla-jezusa/v1/conversations';

  var MODES = Object.freeze({
    cc_auto: { id: 'cc_auto', label: 'CC Auto' },
    bible_study: { id: 'bible_study', label: 'Studium Biblijne' },
    cc_creative: { id: 'cc_creative', label: 'Twórczość CC' },
    deep_research: { id: 'deep_research', label: 'Deep Research' }
  });

  var activeState = {
    conversationId: null,
    mode: 'cc_auto',
    context: null,
    messages: []
  };

  /**
   * Bramka prywatności po stronie klienta (lustro bramki serwerowej).
   */
  function checkContextPrivacy(context) {
    if (!context) return { allowed: true };
    if (context.aiAllowed === false) {
      return { allowed: false, code: 'AI_CONTEXT_FORBIDDEN', reason: 'Zasób ma ustawioną blokadę aiAllowed: false.' };
    }
    var srcType = String(context.sourceType || context.resourceType || '').toLowerCase();
    var vis = String(context.visibility || 'public').toLowerCase();
    if (srcType === 'prayer_intention' || srcType === 'prayer' || context.isPrayerIntention === true) {
      return { allowed: false, code: 'AI_PRAYER_FORBIDDEN', reason: 'Intencje modlitewne nigdy nie są przekazywane do AI.' };
    }
    if (srcType === 'kids_family' || context.kidsFamily === true) {
      return { allowed: false, code: 'AI_KIDS_FORBIDDEN', reason: 'Rozmowy rodzinne LUMI KIDS są chronione przed AI.' };
    }
    if ((srcType === 'private_dm' || vis === 'private_dm' || srcType === 'dm') && context.userConsentOptIn !== true) {
      return { allowed: false, code: 'AI_DM_OPTIN_REQUIRED', reason: 'Wywołanie @AI w rozmowie prywatnej wymaga świadomej zgody użytkownika.' };
    }
    return { allowed: true };
  }

  function buildFullAppUrl(options) {
    options = options || {};
    var params = new URLSearchParams();
    var convId = options.conversationId || activeState.conversationId;
    var mode = options.mode && MODES[options.mode] ? options.mode : activeState.mode;
    if (convId) params.set('conv', String(convId));
    if (mode) params.set('mode', String(mode));
    if (options.context && options.context.verseRef) {
      params.set('verse', String(options.context.verseRef));
    }
    if (options.context && options.context.canonicalUrl) {
      params.set('src', String(options.context.canonicalUrl));
    }
    var qs = params.toString();
    return qs ? (FULL_APP_URL + '?' + qs) : FULL_APP_URL;
  }

  function startContextAction(context, options) {
    options = options || {};
    var check = checkContextPrivacy(context);
    if (!check.allowed) {
      return { ok: false, code: check.code, reason: check.reason };
    }
    var mode = options.mode && MODES[options.mode] ? options.mode : (context && context.verseRef ? 'bible_study' : 'cc_auto');
    var convId = options.conversationId || ('conv_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7));
    activeState.conversationId = convId;
    activeState.mode = mode;
    activeState.context = context || null;

    if (global.CCCore && typeof global.CCCore.emit === 'function') {
      global.CCCore.emit('cc:ai:context_opened', {
        conversationId: convId,
        mode: mode,
        context: context || null
      }, { crossTab: false });
    }

    return {
      ok: true,
      conversationId: convId,
      mode: mode,
      fullAppUrl: buildFullAppUrl({ conversationId: convId, mode: mode, context: context })
    };
  }

  function askAboutVerse(verseInfo) {
    verseInfo = verseInfo || {};
    return startContextAction({
      canonicalUrl: verseInfo.canonicalUrl || '/mojabiblia',
      resourceType: 'bible_verse',
      resourceId: verseInfo.verseRef || '',
      verseRef: verseInfo.verseRef || '',
      selectedExcerpt: String(verseInfo.text || '').slice(0, 1500),
      visibility: 'public',
      aiAllowed: true
    }, { mode: 'bible_study' });
  }

  /**
   * Synchronizuje rozmowę z chmurą D1 (/api/ai-dla-jezusa/v1/conversations)
   * oraz powiadamia pozostałe otwarte karty przez CCCore.
   */
  async function syncConversationToCloud(payload, idToken, options) {
    options = options || {};
    var check = checkContextPrivacy(payload && payload.context);
    if (!check.allowed) {
      return { ok: false, code: check.code, reason: check.reason };
    }
    var fetchImpl = options.fetchImpl || (typeof global.fetch === 'function' ? global.fetch.bind(global) : null);
    if (!fetchImpl || !idToken) {
      return { ok: false, code: 'AUTH_REQUIRED', reason: 'Zaloguj się, aby synchronizować historię AI między urządzeniami.' };
    }
    var res = await fetchImpl(options.endpoint || CONV_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + String(idToken).trim()
      },
      body: JSON.stringify(payload)
    });
    var data = await res.json();
    if (!res.ok) {
      return { ok: false, status: res.status, code: data.code || 'SYNC_FAILED', reason: data.error || 'Sync failed' };
    }
    activeState.conversationId = data.conversation.id;
    activeState.mode = data.conversation.mode;
    if (global.CCCore && typeof global.CCCore.emit === 'function') {
      global.CCCore.emit('cc:ai:conversation:updated', {
        conversationId: data.conversation.id,
        title: data.conversation.title,
        mode: data.conversation.mode,
        updatedAt: data.conversation.updatedAt
      }, { crossTab: true });
    }
    return { ok: true, conversation: data.conversation, savedMessages: data.savedMessages };
  }

  async function loadConversationFromCloud(conversationId, idToken, options) {
    options = options || {};
    var fetchImpl = options.fetchImpl || (typeof global.fetch === 'function' ? global.fetch.bind(global) : null);
    if (!fetchImpl || !idToken || !conversationId) {
      return { ok: false, code: 'AUTH_REQUIRED' };
    }
    var base = options.endpoint || CONV_API;
    var res = await fetchImpl(base + '/' + encodeURIComponent(conversationId), {
      method: 'GET',
      cache: 'no-store',
      headers: {
        'Authorization': 'Bearer ' + String(idToken).trim()
      }
    });
    var data = await res.json();
    if (!res.ok) return { ok: false, status: res.status, code: data.code || 'LOAD_FAILED' };
    activeState.conversationId = data.conversation.id;
    activeState.mode = data.conversation.mode;
    activeState.context = data.conversation.context;
    activeState.messages = data.conversation.messages || [];
    return { ok: true, conversation: data.conversation };
  }

  if (global.CCCore && typeof global.CCCore.on === 'function') {
    global.CCCore.on('cc:auth:logout', function () {
      activeState.conversationId = null;
      activeState.context = null;
      activeState.messages = [];
    });
  }

  return Object.freeze({
    VERSION: VERSION,
    FULL_APP_URL: FULL_APP_URL,
    CHAT_API: CHAT_API,
    CONV_API: CONV_API,
    MODES: MODES,
    checkContextPrivacy: checkContextPrivacy,
    buildFullAppUrl: buildFullAppUrl,
    startContextAction: startContextAction,
    askAboutVerse: askAboutVerse,
    syncConversationToCloud: syncConversationToCloud,
    loadConversationFromCloud: loadConversationFromCloud,
    getState: function () { return Object.assign({}, activeState); }
  });
});
