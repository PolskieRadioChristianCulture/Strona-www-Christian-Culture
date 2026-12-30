/*
 * Dwukierunkowa synchronizacja modlitw: czat ogólny Lumi Mess -> Biblijni Wojownicy Modlitwy.
 * - Zero zmian w chronionych plikach js/lumi-standalone.js i css/lumi-messenger-design.css.
 * - Wysyła wyłącznie wiadomości rozpoznane jako modlitwa/intencja, zawsze przez serwerowy filtr biblijny.
 * - Deduplikacja po source_ref (lumi_mess:<id>) — zero dubli i zero pętli.
 */
(function () {
  'use strict';
  if (window.ccBwmSyncPrayer) return;

  var API = '/api/biblijni-wojownicy-modlitwy';
  var TOKEN_KEY = 'cc_bwm_device_token';

  function getDeviceToken() {
    try {
      var t = localStorage.getItem(TOKEN_KEY);
      if (t && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(t)) return t;
      t = (crypto && crypto.randomUUID)
        ? crypto.randomUUID()
        : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            var r = Math.random() * 16 | 0;
            return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
          });
      localStorage.setItem(TOKEN_KEY, t);
      return t;
    } catch (_) {
      return '';
    }
  }

  window.ccBwmSyncPrayer = async function ccBwmSyncPrayer(payload) {
    if (!payload || !payload.sourceId || !payload.text) return { ok: false, reason: 'missing_fields' };
    var token = getDeviceToken();
    if (!token) return { ok: false, reason: 'no_token' };
    try {
      var res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sync_prayer',
          token: token,
          source: 'lumi_mess',
          sourceId: String(payload.sourceId),
          name: String(payload.name || 'Lumi Mess').slice(0, 40),
          cat: payload.cat || undefined,
          text: String(payload.text).slice(0, 500)
        })
      });
      if (!res.ok) return { ok: false, status: res.status };
      return await res.json();
    } catch (_) {
      return { ok: false, reason: 'network' };
    }
  };
})();
