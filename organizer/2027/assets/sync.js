/* Organizer Bliżej Boga 2027 — synchronizacja telefon–komputer dla
   zalogowanego użytkownika Google/Lumina (Czarek 2026-12-27: „dokończ
   ten organizer wreszcie”).

   Backend: istniejący Firebase Lumina (projekt lumina-cc), ZERO COST,
   bez nowych reguł i bez konsoli Firebase. Dane trafiają do prywatnej
   subkolekcji właściciela /users/{uid}/personal_hub/organizer2027_*
   — dokładnie tak, jak HOLOS 2027 (js/holos-2027-engine.js) zapisuje
   personal_hub/holos_2027. Obowiązujące reguły firestore.rules
   (match /users/{userId}/personal_hub/{docId}) pozwalają czytać i pisać
   wyłącznie właścicielowi konta (isMember() && uid == userId), więc
   notatki jednego użytkownika nie są widoczne dla innych.

   Model: jeden dokument na stronę Organizera (organizer2027_p{nr})
   + dokument meta (wybór okładki, ostatnia strona). W środku payloadJson
   z polami {kluczLocalStorage: {v: wartość, t: znacznik czasu ms}}.
   Konflikt: last-write-wins OSOBNO DLA KAŻDEGO POLA po znaczniku czasu.
   Każdy zapis robi najpierw GET + scalenie + PATCH, więc edycja innego
   pola tej samej strony na drugim urządzeniu nie ginie.

   Migracja: po pierwszym zalogowaniu wszystkie istniejące klucze
   organizer2027-native-* i organizer2027-strona-* z tego urządzenia
   są scalane z kontem strona po stronie. Stare dane bez znacznika czasu
   nigdy nie nadpisują nowszych danych z konta; jeśli obie strony mają
   inną treść, wersja z konta zostaje w polu, a lokalna kopia ląduje
   w localStorage pod kluczem organizer2027-backup-przed-sync-*.

   Offline: localStorage pozostaje źródłem prawdy na urządzeniu; zmiany
   czekają w kolejce (organizer2027-sync-dirty-v1) i wysyłają się po
   powrocie sieci. Gość (bez logowania) działa jak dotąd — tylko urządzenie.

   Świadomie NIE synchronizujemy skanów kartek (organizer2027-skan-*):
   to duże obrazy dataURL, przekraczają limit dokumentu Firestore (1 MiB)
   i nie należą do pól tekstowych. Skan zostaje na urządzeniu; odczytany
   tekst OCR zapisany do notatek synchronizuje się jak inne notatki. */
(function () {
  'use strict';
  if (window.__ccOrganizerSync) return;
  window.__ccOrganizerSync = true;

  var PROJECT = 'lumina-cc';
  var LUMINA_DB_URL = '/lumina-db.js?v=20261013_notifsafe1';
  var TS_KEY = 'organizer2027-sync-ts-v1';
  var DIRTY_KEY = 'organizer2027-sync-dirty-v1';
  var META_KEYS = ['organizer2027-edycja', 'organizer2027-ostatnia-strona'];
  var MAX_PAYLOAD = 900000;
  var pn = parseInt((document.body && document.body.dataset.page) || '0', 10) || 0;

  /* ---------- czyste funkcje scalania (testowalne) ---------- */
  function mergeFields(local, remote, now) {
    var merged = {}, conflicts = [], changedVsRemote = false;
    var keys = {};
    Object.keys(local || {}).forEach(function (k) { keys[k] = 1; });
    Object.keys(remote || {}).forEach(function (k) { keys[k] = 1; });
    Object.keys(keys).forEach(function (k) {
      var l = (local || {})[k], r = (remote || {})[k];
      if (!r) { /* tylko lokalnie */
        merged[k] = { v: l.v, t: l.t || now };
      } else if (!l) { /* tylko na koncie */
        merged[k] = { v: r.v, t: r.t || 0 };
      } else if (l.v === r.v) {
        merged[k] = { v: l.v, t: Math.max(l.t || 0, r.t || 0) };
      } else if (!l.t && r.t && l.v && r.v) {
        /* lokalna migracja bez znacznika vs treść z konta: konto wygrywa,
           lokalna wersja idzie do kopii bezpieczeństwa (nie ginie) */
        merged[k] = { v: r.v, t: r.t };
        conflicts.push({ key: k, localValue: l.v, remoteValue: r.v });
      } else if ((l.t || 0) >= (r.t || 0)) {
        merged[k] = { v: l.v, t: l.t || now };
      } else {
        merged[k] = { v: r.v, t: r.t };
      }
      if (!r || merged[k].v !== r.v || merged[k].t !== (r.t || 0)) changedVsRemote = true;
    });
    return { merged: merged, conflicts: conflicts, changedVsRemote: changedVsRemote };
  }

  function docIdForKey(key) {
    if (META_KEYS.indexOf(key) >= 0) return 'meta';
    var m = key.match(/^organizer2027-(?:native|strona)-(\d+)(?:-|$)/);
    return m ? 'p' + parseInt(m[1], 10) : null;
  }

  window.CCOrganizerSync = { _test: { mergeFields: mergeFields, docIdForKey: docIdForKey } };

  /* ---------- localStorage: znaczniki czasu i kolejka ---------- */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function readJson(k, fallback) {
    try { var v = JSON.parse(lsGet(k) || ''); return v && typeof v === 'object' ? v : fallback; }
    catch (e) { return fallback; }
  }
  function tsMap() { return readJson(TS_KEY, {}); }
  function stamp(key, t) { var m = tsMap(); m[key] = t; lsSet(TS_KEY, JSON.stringify(m)); }
  function dirtyDocs() { var d = readJson(DIRTY_KEY, []); return Array.isArray(d) ? d : []; }
  function markDirty(docId) {
    var d = dirtyDocs();
    if (d.indexOf(docId) < 0) { d.push(docId); lsSet(DIRTY_KEY, JSON.stringify(d)); }
  }
  function clearDirty(docId) {
    lsSet(DIRTY_KEY, JSON.stringify(dirtyDocs().filter(function (d) { return d !== docId; })));
  }

  function keysForDoc(docId) {
    if (docId === 'meta') return META_KEYS.slice();
    var page = docId.slice(1);
    var prefix = 'organizer2027-native-' + page + '-';
    var notes = 'organizer2027-strona-' + page;
    var out = [], seen = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && (k.indexOf(prefix) === 0 || k === notes) && !seen[k]) { seen[k] = 1; out.push(k); }
      }
    } catch (e) {}
    /* pola wyczyszczone (pusta wartość + znacznik) też muszą się propagować */
    var ts = tsMap();
    Object.keys(ts).forEach(function (k) {
      if (docIdForKey(k) === docId && !seen[k]) { seen[k] = 1; out.push(k); }
    });
    return out;
  }

  function localFields(docId) {
    var ts = tsMap(), out = {};
    keysForDoc(docId).forEach(function (k) {
      var v = lsGet(k);
      if (v === null && !ts[k]) return;
      out[k] = { v: v || '', t: ts[k] || 0 };
    });
    return out;
  }

  function allLocalDocIds() {
    var ids = { meta: 1 };
    if (pn) ids['p' + pn] = 1;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        var id = k && docIdForKey(k);
        if (id) ids[id] = 1;
      }
    } catch (e) {}
    dirtyDocs().forEach(function (d) { ids[d] = 1; });
    return Object.keys(ids).sort(function (a, b) {
      if (a === 'meta') return -1; if (b === 'meta') return 1;
      if (a === 'p' + pn) return -1; if (b === 'p' + pn) return 1;
      return parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10);
    });
  }

  /* ---------- status w interfejsie (uczciwy, bez udawania chmury) ---------- */
  var statusEl = null, statusText = null, retryBtn = null;
  function ensureStatus() {
    if (statusEl && statusEl.isConnected) return statusEl;
    var anchor = document.getElementById('npSaved') || document.getElementById('saved') ||
      document.querySelector('.cc-my-organizer') || document.querySelector('.cc-hero');
    if (!anchor || !anchor.parentNode) return null;
    statusEl = document.createElement('p');
    statusEl.id = 'ccSyncStatus';
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('style', 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:10px auto;max-width:680px;font-size:.95em;opacity:.92');
    statusEl.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18a4.5 4.5 0 1 1 .6-8.96A5.5 5.5 0 0 1 18.3 11 3.8 3.8 0 0 1 17.5 18z"/></svg>';
    statusText = document.createElement('span');
    retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.textContent = 'Synchronizuj teraz';
    retryBtn.setAttribute('style', 'min-height:40px;padding:6px 14px;border-radius:999px;border:1.8px solid #ff8c00;background:transparent;color:#ff8c00;font:inherit;font-weight:700;cursor:pointer');
    retryBtn.hidden = true;
    retryBtn.addEventListener('click', function () { syncAll(true); });
    statusEl.appendChild(statusText);
    statusEl.appendChild(retryBtn);
    anchor.parentNode.insertBefore(statusEl, anchor.nextSibling);
    return statusEl;
  }
  function setStatus(text, canRetry) {
    if (!ensureStatus()) return;
    statusText.textContent = text;
    retryBtn.hidden = !canRetry;
  }

  /* ---------- stosowanie danych z konta na tej stronie ---------- */
  function applyToDom(key, value) {
    if (key === 'organizer2027-edycja') {
      document.querySelectorAll('.cc-cover[data-edition]').forEach(function (a) {
        a.classList.toggle('cc-chosen', a.dataset.edition === value);
      });
      return;
    }
    if (!pn) return;
    if (key === 'organizer2027-strona-' + pn) {
      var ta = document.getElementById('notes');
      if (ta && document.activeElement !== ta && ta.value !== value) ta.value = value;
      return;
    }
    var prefix = 'organizer2027-native-' + pn + '-';
    if (key.indexOf(prefix) !== 0) return;
    var field = key.slice(prefix.length);
    document.querySelectorAll('[data-field]').forEach(function (el) {
      if (el.getAttribute('data-field') !== field || document.activeElement === el) return;
      if (el.classList.contains('np-dots')) {
        var val = parseInt(value || '0', 10) || 0;
        el.setAttribute('data-value', String(val));
        el.querySelectorAll('button').forEach(function (b) {
          var on = parseInt(b.getAttribute('data-v'), 10) <= val;
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      } else if (el.type === 'checkbox') {
        el.checked = (value === '1');
      } else if (el.value !== value) {
        el.value = value;
      }
    });
  }

  function applyMerged(merged) {
    Object.keys(merged).forEach(function (k) {
      var cur = lsGet(k);
      if (cur !== merged[k].v) {
        if (merged[k].v) lsSet(k, merged[k].v);
        else { try { localStorage.removeItem(k); } catch (e) {} }
      }
      if (merged[k].t) stamp(k, merged[k].t);
      applyToDom(k, merged[k].v);
    });
    refreshSnapshot();
  }

  function saveBackup(conflicts, uid) {
    if (!conflicts.length) return;
    var day = new Date().toISOString().slice(0, 10);
    var key = 'organizer2027-backup-przed-sync-' + String(uid).slice(0, 8) + '-' + day;
    var prev = readJson(key, {});
    conflicts.forEach(function (c) { prev[c.key] = c.localValue; });
    lsSet(key, JSON.stringify(prev));
  }

  /* ---------- Firestore REST (wzorzec HOLOS, istniejące reguły) ---------- */
  var activeUser = null, syncing = false, flushTimer = null, authBound = false;

  function docUrl(uid, docId) {
    return 'https://firestore.googleapis.com/v1/projects/' + PROJECT +
      '/databases/(default)/documents/users/' + encodeURIComponent(uid) +
      '/personal_hub/organizer2027_' + encodeURIComponent(docId);
  }

  async function syncDoc(docId) {
    var user = activeUser;
    if (!user) return false;
    var token = await user.getIdToken();
    var url = docUrl(user.uid, docId);
    var res = await fetch(url, { headers: { Authorization: 'Bearer ' + token } });
    var remote = {};
    if (res.status === 404) {
      remote = {};
    } else if (!res.ok) {
      throw new Error('HTTP ' + res.status);
    } else {
      var doc = await res.json();
      var payload = doc && doc.fields && doc.fields.payloadJson && doc.fields.payloadJson.stringValue;
      if (payload) {
        try { remote = (JSON.parse(payload) || {}).fields || {}; } catch (e) { remote = {}; }
      }
    }
    var result = mergeFields(localFields(docId), remote, Date.now());
    saveBackup(result.conflicts, user.uid);
    if (result.conflicts.length) {
      setStatus('Zsynchronizowano z kontem. Starszą wersję z tego urządzenia zachowano w kopii bezpieczeństwa na tym urządzeniu.', false);
    }
    applyMerged(result.merged);
    if (result.changedVsRemote) {
      var body = {
        fields: {
          schemaVersion: { integerValue: '1' },
          updatedAtMs: { integerValue: String(Date.now()) },
          payloadJson: { stringValue: JSON.stringify({ v: 1, doc: docId, fields: result.merged }) }
        }
      };
      if (JSON.stringify(body).length > MAX_PAYLOAD) {
        setStatus('Ta strona jest za duża do synchronizacji — zapisana tylko na tym urządzeniu.', false);
        return false;
      }
      var mask = 'updateMask.fieldPaths=schemaVersion&updateMask.fieldPaths=updatedAtMs&updateMask.fieldPaths=payloadJson';
      var put = await fetch(url + '?' + mask, {
        method: 'PATCH',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (!put.ok) throw new Error('HTTP ' + put.status);
    }
    clearDirty(docId);
    return true;
  }

  async function syncAll(manual) {
    if (!activeUser || syncing) return;
    syncing = true;
    /* pełna migracja wszystkich stron raz na urządzenie i konto
       (albo na żądanie przyciskiem); potem tylko meta, bieżąca strona
       i kolejka offline — bez palenia limitu Firestore przy każdym wejściu */
    var migKey = 'organizer2027-sync-migracja:' + activeUser.uid;
    var full = manual || !lsGet(migKey);
    var docs = full ? allLocalDocIds() : ['meta'].concat(pn ? ['p' + pn] : [], dirtyDocs())
      .filter(function (d, i, a) { return a.indexOf(d) === i; });
    var done = 0;
    try {
      for (var i = 0; i < docs.length; i++) {
        if (docs.length > 3) setStatus('Synchronizacja z kontem Google / Lumina… ' + (i + 1) + ' z ' + docs.length + ' stron', false);
        await syncDoc(docs[i]);
        done++;
      }
      if (full) lsSet(migKey, new Date().toISOString());
      var t = new Date();
      setStatus('Zsynchronizowano z kontem Google / Lumina ✓ ' +
        String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0') +
        ' — te same notatki zobaczysz na telefonie i komputerze.', false);
    } catch (e) {
      docs.slice(done).forEach(markDirty);
      if (!navigator.onLine) {
        setStatus('Brak internetu — zapisano na tym urządzeniu, zsynchronizuję po powrocie sieci.', true);
      } else {
        setStatus('Nie udało się zsynchronizować z kontem — dane są bezpieczne na tym urządzeniu.', true);
      }
    } finally {
      syncing = false;
    }
  }

  function scheduleFlush() {
    if (!activeUser) return;
    clearTimeout(flushTimer);
    flushTimer = setTimeout(function () { syncAll(false); }, 2500);
  }

  /* ---------- wykrywanie zmian lokalnych (dowolna droga zapisu) ---------- */
  var snapshot = {};
  function watchedKeys() {
    var keys = META_KEYS.slice();
    if (pn) keys = keys.concat(keysForDoc('p' + pn));
    return keys;
  }
  function refreshSnapshot() {
    snapshot = {};
    watchedKeys().forEach(function (k) { snapshot[k] = lsGet(k) || ''; });
  }
  function detectChanges() {
    var changed = false;
    watchedKeys().forEach(function (k) {
      var v = lsGet(k) || '';
      if ((snapshot[k] === undefined && v !== '') || (snapshot[k] !== undefined && snapshot[k] !== v)) {
        stamp(k, Date.now());
        var id = docIdForKey(k);
        if (id) markDirty(id);
        changed = true;
      }
      snapshot[k] = v;
    });
    if (changed) {
      if (activeUser) { setStatus('Zapisano — synchronizuję z kontem…', false); scheduleFlush(); }
      else setStatus('Zapisano na tym urządzeniu. Zaloguj Google / Lumina, aby synchronizować telefon–komputer.', false);
    }
  }

  /* ---------- uwierzytelnienie: tylko gdy widać ślad logowania ---------- */
  function looksLoggedIn() {
    try {
      if (lsGet('lumina_current_user') || lsGet('lumina_current_user_slug') || lsGet('lumina_user_email')) return true;
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('firebase:authUser:') === 0) return true;
      }
    } catch (e) {}
    return false;
  }

  function handleUser(user) {
    if (user && user.uid && !user.isAnonymous && typeof user.getIdToken === 'function') {
      var changed = !activeUser || activeUser.uid !== user.uid;
      activeUser = user;
      if (changed) syncAll(false);
    } else {
      activeUser = null;
      setStatus('Zapis na tym urządzeniu. Po zalogowaniu Google / Lumina notatki zsynchronizują się między telefonem a komputerem.', false);
    }
  }

  async function bindAuth() {
    if (authBound) return;
    authBound = true;
    try {
      var mod = await import(LUMINA_DB_URL);
      if (mod && typeof mod.ensureDbReady === 'function') await mod.ensureDbReady();
      if (mod && typeof mod.waitForAuthReady === 'function') await mod.waitForAuthReady(3000);
      var auth = window.firebaseAuth || window.luminaAuth;
      if (auth && typeof auth.onAuthStateChanged === 'function') {
        auth.onAuthStateChanged(handleUser);
        return;
      }
      handleUser(null);
    } catch (e) {
      handleUser(null);
    }
  }

  function init() {
    refreshSnapshot();
    setInterval(detectChanges, 2000);
    document.addEventListener('input', function () { setTimeout(detectChanges, 50); }, true);
    document.addEventListener('change', function () { setTimeout(detectChanges, 50); }, true);
    document.addEventListener('click', function () { setTimeout(detectChanges, 50); }, true);
    window.addEventListener('online', function () { if (dirtyDocs().length) syncAll(false); });
    window.addEventListener('storage', function () { refreshSnapshot(); });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden' && dirtyDocs().length && activeUser) syncAll(false);
    });
    if (looksLoggedIn()) {
      setStatus('Sprawdzam konto Google / Lumina…', false);
      bindAuth();
    } else {
      setStatus('Zapis na tym urządzeniu. Po zalogowaniu Google / Lumina notatki zsynchronizują się między telefonem a komputerem.', false);
      /* logowanie mogło zakończyć się w innej karcie */
      window.addEventListener('storage', function () { if (!activeUser && looksLoggedIn()) bindAuth(); });
    }
  }

  window.CCOrganizerSync.syncNow = function () { return syncAll(true); };
  window.CCOrganizerSync.status = function () {
    return { loggedIn: !!activeUser, dirty: dirtyDocs(), page: pn };
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
