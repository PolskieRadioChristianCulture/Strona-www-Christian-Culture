/*!
 * LUMI MESS — aplikacja na Androida: baner „Zainstaluj” i okienko „Dostępna nowa wersja”
 * (@007, polecenie L0 30.11.2026).
 *
 * Źródło prawdy o najnowszej wersji: /aplikacje/lumi-mess/version.json (no-cache).
 * Aplikacja (TWA) startuje z /mess?room=public&source=lumi_android&app_v=<versionCode>.
 *  - 1.0.0 nie miała room=public ani app_v → versionCode 1
 *  - 1.0.1 miała room=public, bez app_v      → versionCode 2
 *
 * Zasady:
 *  - Baner tylko: Android + przeglądarka (nie aplikacja) + ktoś jeszcze nie otwierał aplikacji
 *    na tym telefonie + nie zamknięty w ciągu 30 dni. Na komputerze i iPhonie — nic.
 *  - Okienko aktualizacji tylko w aplikacji, gdy version.json ma wyższy versionCode;
 *    „Później” odkłada pytanie o tę wersję na 24 h.
 *  - Bez danych osobowych; localStorage tylko na stan banera/wersji.
 */
(function (root) {
  'use strict';

  const VERSION_URL = '/aplikacje/lumi-mess/version.json';
  const PAGE_URL = '/aplikacje/lumi-mess/';
  const K_APP = 'lumi_android_app_v1';          // { vc, seen } — aplikacja była otwierana na tym telefonie
  const K_SESSION = 'lumi_android_app_session';  // ta karta to aplikacja
  const K_BANNER = 'lumi_app_banner_dismissed_at';
  const K_LATER = 'lumi_app_update_later';      // { vc, at }
  const DAY = 86400000;

  function store(kind) { try { return root[kind]; } catch (_) { return null; } }
  function getJSON(s, k) { try { return JSON.parse(s.getItem(k) || 'null'); } catch (_) { return null; } }
  function setJSON(s, k, v) { try { s.setItem(k, JSON.stringify(v)); } catch (_) {} }

  /** Wersja aplikacji z adresu startowego TWA (null = to nie jest start aplikacji). */
  function appVersionFromUrl(search) {
    const p = new URLSearchParams(search || '');
    if (p.get('source') !== 'lumi_android') return null;
    const v = parseInt(p.get('app_v') || '', 10);
    if (Number.isFinite(v) && v > 0) return v;
    return p.get('room') === 'public' ? 2 : 1;
  }

  function detect(env) {
    const ls = env.localStorage, ss = env.sessionStorage;
    const fromUrl = appVersionFromUrl(env.search);
    const fromReferrer = /^android-app:\/\/cc\.polskieradio\.lumimess/.test(env.referrer || '');
    if (fromUrl || fromReferrer) {
      const prev = ls ? getJSON(ls, K_APP) : null;
      const vc = fromUrl || (prev && prev.vc) || 1;
      if (ls) setJSON(ls, K_APP, { vc, seen: env.now });
      if (ss) setJSON(ss, K_SESSION, { vc });
    }
    const session = ss ? getJSON(ss, K_SESSION) : null;
    const record = ls ? getJSON(ls, K_APP) : null;
    return {
      android: /Android/i.test(env.userAgent || ''),
      inApp: Boolean(session),
      appVersion: session ? session.vc : (record ? record.vc : null),
      hasApp: Boolean(record),
    };
  }

  function shouldShowBanner(state, env) {
    if (!state.android || state.inApp || state.hasApp) return false;
    const ls = env.localStorage;
    const at = ls ? Number(ls.getItem(K_BANNER) || 0) : 0;
    return !(at && env.now - at < 30 * DAY);
  }

  function shouldShowUpdate(state, latest, env) {
    if (!state.inApp || !latest || !Number.isFinite(latest.versionCode) || !latest.apk) return false;
    if (!(latest.versionCode > (state.appVersion || 0))) return false;
    const later = env.localStorage ? getJSON(env.localStorage, K_LATER) : null;
    return !(later && later.vc === latest.versionCode && env.now - later.at < DAY);
  }

  const CSS = `
  .lumi-app-promo{position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 92px);z-index:2147483000;max-width:520px;margin:0 auto;
    display:flex;align-items:center;gap:12px;padding:12px 12px 12px 14px;border-radius:18px;background:#0A1420;color:#EAF4FA;
    border:1px solid rgba(127,227,242,.35);box-shadow:0 14px 40px rgba(0,0,0,.45);font-family:inherit}
  body.lumi-standalone .lumi-app-promo{bottom:calc(env(safe-area-inset-bottom,0px) + 186px)}
  body:has(#directMessagesModal.open) .lumi-app-promo{display:none!important}
  .lumi-app-promo img{width:44px;height:44px;border-radius:11px;flex:0 0 44px}
  .lumi-app-promo .lap-txt{flex:1;min-width:0;line-height:1.3}
  .lumi-app-promo b{display:block;font-size:15px}
  .lumi-app-promo span{display:block;font-size:13px;color:rgba(234,244,250,.82)}
  .lumi-app-promo a.lap-go{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border-radius:22px;background:#FF7A00;
    color:#1A0D00;font-weight:800;font-size:15px;text-decoration:none;white-space:nowrap}
  .lumi-app-promo button.lap-x{min-width:44px;min-height:44px;border:0;border-radius:22px;background:transparent;color:#EAF4FA;font-size:22px;cursor:pointer}
  @media (max-width:400px){.lumi-app-promo{gap:10px;padding:10px 8px 10px 12px}.lumi-app-promo b{font-size:14px}.lumi-app-promo span{display:none}
    .lumi-app-promo a.lap-go{padding:0 14px}}
  .lumi-app-update{position:fixed;inset:0;z-index:2147483001;display:grid;place-items:center;padding:20px;background:rgba(5,10,18,.62)}
  .lumi-app-update .lau-card{width:min(420px,100%);border-radius:22px;background:#0A1420;color:#EAF4FA;border:1px solid rgba(127,227,242,.35);
    padding:22px 20px 18px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.55);font-family:inherit}
  .lumi-app-update img{width:72px;height:72px;border-radius:18px}
  .lumi-app-update h2{margin:12px 0 6px;font-size:20px}
  .lumi-app-update p{margin:0 0 16px;font-size:15px;line-height:1.45;color:rgba(234,244,250,.86)}
  .lumi-app-update .lau-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
  .lumi-app-update a.lau-go{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 22px;border-radius:24px;background:#FF7A00;
    color:#1A0D00;font-weight:800;font-size:16px;text-decoration:none}
  .lumi-app-update button.lau-later{min-height:48px;padding:0 18px;border-radius:24px;border:1px solid rgba(234,244,250,.4);background:transparent;color:#EAF4FA;
    font-size:15px;cursor:pointer}
  .lumi-app-update small{display:block;margin-top:12px;font-size:12.5px;color:rgba(234,244,250,.7)}
  `;

  function track(name, params) { try { if (typeof root.gtag === 'function') root.gtag('event', name, params || {}); } catch (_) {} }

  function ensureCss(doc) {
    if (doc.getElementById('lumiAppPromoCss')) return;
    const st = doc.createElement('style');
    st.id = 'lumiAppPromoCss';
    st.textContent = CSS;
    doc.head.appendChild(st);
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  function renderBanner(doc, latest, env) {
    ensureCss(doc);
    const el = doc.createElement('div');
    el.className = 'lumi-app-promo';
    el.id = 'lumiAppPromo';
    // role=dialog (niemodalny): lumi-standalone.css chowa inne elementy dodane do <body> na /mess
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'false');
    el.setAttribute('aria-label', 'Aplikacja LUMI MESS na Androida');
    const apk = latest && latest.apk ? latest.apk : PAGE_URL;
    el.innerHTML = `<img src="/aplikacje/lumi-mess/lumi-mess-ikona-192.png" alt="" width="44" height="44">`
      + `<div class="lap-txt"><b>Zainstaluj LUMI MESS na Androida</b><span>Czat zawsze pod ręką, z ikoną na pulpicie. <a href="${PAGE_URL}" style="color:#7FE3F2">Jak?</a></span></div>`
      + `<a class="lap-go" href="${esc(apk)}" download>Instaluj</a>`
      + `<button type="button" class="lap-x" aria-label="Zamknij">×</button>`;
    el.querySelector('.lap-go').addEventListener('click', () => track('cc_app_download', { app_platform: 'android', app_name: 'lumi_mess', placement: 'mess_banner', app_version: latest && latest.versionName }));
    el.querySelector('.lap-x').addEventListener('click', () => {
      try { env.localStorage.setItem(K_BANNER, String(Date.now())); } catch (_) {}
      el.remove();
    });
    doc.body.appendChild(el);
    return el;
  }

  function renderUpdate(doc, latest, env) {
    ensureCss(doc);
    const el = doc.createElement('div');
    el.className = 'lumi-app-update';
    el.id = 'lumiAppUpdate';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'lumiAppUpdateTitle');
    el.innerHTML = `<div class="lau-card"><img src="/aplikacje/lumi-mess/lumi-mess-ikona-192.png" alt="" width="72" height="72">`
      + `<h2 id="lumiAppUpdateTitle">Dostępna nowa wersja aplikacji</h2>`
      + `<p>LUMI MESS ${esc(latest.versionName)}${latest.notes ? ` — ${esc(latest.notes)}` : ''}</p>`
      + `<div class="lau-actions"><a class="lau-go" href="${esc(latest.apk)}" download>Zaktualizuj</a><button type="button" class="lau-later">Później</button></div>`
      + `<small>Po pobraniu otwórz plik i stuknij „Zainstaluj” — rozmowy i logowanie zostaną.</small></div>`;
    const later = () => {
      setJSON(env.localStorage, K_LATER, { vc: latest.versionCode, at: Date.now() });
      el.remove();
    };
    el.querySelector('.lau-go').addEventListener('click', () => {
      track('cc_app_update', { app_platform: 'android', app_name: 'lumi_mess', app_version: latest.versionName });
      setTimeout(() => el.remove(), 300);
    });
    el.querySelector('.lau-later').addEventListener('click', later);
    doc.body.appendChild(el);
    el.querySelector('.lau-go').focus();
    return el;
  }

  function run(win) {
    const doc = win.document;
    const env = {
      search: win.location.search,
      referrer: doc.referrer,
      userAgent: win.navigator.userAgent,
      localStorage: store('localStorage'),
      sessionStorage: store('sessionStorage'),
      now: Date.now(),
    };
    const state = detect(env);
    if (!state.android) return;
    const wantBanner = shouldShowBanner(state, env);
    if (!wantBanner && !state.inApp) return;
    win.fetch(VERSION_URL, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((latest) => {
        if (state.inApp) {
          if (shouldShowUpdate(state, latest, env)) renderUpdate(doc, latest, env);
        } else if (wantBanner) {
          renderBanner(doc, latest, env);
        }
      });
  }

  const api = { appVersionFromUrl, detect, shouldShowBanner, shouldShowUpdate, renderBanner, renderUpdate, run };
  root.LumiAppPromo = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  if (root.document && !root.__lumiAppPromoTest) {
    const start = () => setTimeout(() => run(root), 1500);
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
  }
})(typeof window !== 'undefined' ? window : globalThis);
