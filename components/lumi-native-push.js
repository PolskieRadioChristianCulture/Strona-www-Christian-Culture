/*!
 * LUMI MESS 1.1.0+ — natywne powiadomienia aplikacji Android (@007, polecenie L0 30.11.2026).
 *
 * Aplikacja przekazuje swój token FCM we fragmencie adresu (#lumi_native=…; fragment nie trafia na serwer).
 * Skrypt w <head> /mess przenosi go do sessionStorage i czyści adres. Tutaj, po zalogowaniu, zapisujemy token
 * w LuminaDeviceTokens (reguły: tylko własne konto) i oznaczamy token przeglądarki tego telefonu jako
 * zastąpiony (nativeApp: true) — serwer nie wyśle wtedy podwójnych powiadomień.
 */
(function (root) {
  'use strict';

  const SS_KEY = 'lumi_native_fcm';
  const LS_DONE = 'lumi_native_fcm_saved';
  const PROJECT = 'lumina-cc';
  const DAY = 86400000;

  function docKey(token) { return String(token || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(-32); }
  function docUrl(key, fields) {
    const mask = fields.map((f) => `updateMask.fieldPaths=${encodeURIComponent(f)}`).join('&');
    return `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/LuminaDeviceTokens/${encodeURIComponent(key)}?${mask}`;
  }
  function str(v) { return { stringValue: String(v == null ? '' : v) }; }

  /** Pola dokumentu tokenu aplikacji (format REST Firestore). */
  function nativeFields(token, uid, slug, appVersion, nowIso) {
    return {
      token: str(token), uid: str(uid), slug: str(slug), userSlug: str(slug),
      platform: str('android_native'), appVersion: str(appVersion || ''),
      enabled: { booleanValue: true }, updatedAt: { timestampValue: nowIso },
    };
  }

  async function patch(fetchFn, idToken, key, fields) {
    const names = Object.keys(fields);
    const r = await fetchFn(docUrl(key, names), {
      method: 'PATCH',
      headers: { authorization: `Bearer ${idToken}`, 'content-type': 'application/json' },
      body: JSON.stringify({ fields }),
    });
    return r.ok;
  }

  async function register(env) {
    const token = env.sessionStorage.getItem(SS_KEY);
    if (!token || token.length > 4096) return 'no_token';
    const user = await env.getUser();
    if (!user || user.isAnonymous || !user.uid || typeof user.getIdToken !== 'function') return 'no_user';
    const done = env.localStorage.getItem(LS_DONE);
    const marker = `${docKey(token)}:${user.uid}`;
    if (done) {
      try { const d = JSON.parse(done); if (d.m === marker && env.now() - d.at < DAY) return 'fresh'; } catch (_) {}
    }
    const idToken = await user.getIdToken();
    const slug = env.localStorage.getItem('lumina_current_user_slug') || user.slug || '';
    const ok = await patch(env.fetch, idToken, docKey(token), nativeFields(token, user.uid, slug, env.appVersion, new Date(env.now()).toISOString()));
    if (!ok) return 'save_failed';
    // Token przeglądarki na tym telefonie: zastąpiony przez aplikację (bez dubli).
    const web = env.localStorage.getItem('lumina_fcm_token');
    if (web && web !== token) {
      try { await patch(env.fetch, idToken, docKey(web), { uid: str(user.uid), nativeApp: { booleanValue: true } }); } catch (_) {}
    }
    env.localStorage.setItem(LS_DONE, JSON.stringify({ m: marker, at: env.now() }));
    return 'saved';
  }

  function run(win) {
    const LDB = () => win.LuminaDB;
    const env = {
      sessionStorage: win.sessionStorage,
      localStorage: win.localStorage,
      fetch: win.fetch.bind(win),
      now: () => Date.now(),
      appVersion: new URLSearchParams(win.location.search).get('app_v') || '',
      getUser: async () => {
        for (let i = 0; i < 40; i += 1) {
          const db = LDB();
          if (db && typeof db.waitForAuthReady === 'function') { try { await db.waitForAuthReady(); } catch (_) {} }
          const u = db && typeof db.getCurrentUser === 'function' ? db.getCurrentUser() : null;
          if (u && !u.isAnonymous && u.uid) return u;
          await new Promise((r) => setTimeout(r, 500));
        }
        return null;
      },
    };
    register(env).catch(() => 'error');
    // Po zalogowaniu w trakcie sesji — spróbuj ponownie.
    win.addEventListener('lumina-auth-state', () => { register(env).catch(() => {}); });
  }

  const api = { docKey, nativeFields, register, run, SS_KEY };
  root.LumiNativePush = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root.document && !root.__lumiNativePushTest) {
    try { if (root.sessionStorage.getItem(SS_KEY)) run(root); } catch (_) {}
  }
})(typeof window !== 'undefined' ? window : globalThis);
