/*
 * Baner „PREZENT DLA CIEBIE od Christian Culture — Biblijny organizer 2027” (L0 07.12.2026).
 * - Wyświetlany w całym ekosystemie do 31.01.2027 23:59 (Europe/Warsaw), potem znika sam.
 * - Nie pokazuje się na /organizer (tam działa własny moduł), na kanałach LIVE / scenach OBS
 *   ani nad otwartymi oknami dialogowymi.
 * - Pojawia się po ~8 s, maks. raz na 24 h; ✕ chowa na 3 dni; kliknięcie „Odbierz” chowa do końca akcji.
 * - Desktop: karta w lewym dolnym rogu. Telefon: karta nad dolną nawigacją.
 * - Dostępność: region z etykietą, pełny opis grafiki (alt), przycisk ✕ 44×44 px, prefers-reduced-motion.
 */
(function () {
  'use strict';
  if (window.__ccGiftOrganizerBanner) return;
  window.__ccGiftOrganizerBanner = true;

  var END_MS = Date.parse('2027-01-31T23:59:59+01:00');
  var KEY = 'cc_gift_organizer_2027';
  var DAY = 86400000;
  var IMG = '/images/promo/prezent-organizer-2027-baner.jpg';
  var URL_TARGET = '/organizer?utm_source=cc_ecosystem&utm_medium=banner&utm_campaign=prezent_organizer_2027';
  var ALT = 'Prezent dla Ciebie od Christian Culture: Biblijny organizer 2027 online i do druku. Odbierz na PolskieRadio.cc/Organizer2027.';

  function now() { return Date.now(); }
  function read() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function write(patch) {
    try {
      var s = read();
      for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) s[k] = patch[k];
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch (e) {}
  }
  function track(name, params) {
    try { if (typeof window.ccTrack === 'function') window.ccTrack(name, params || {}); } catch (e) {}
  }

  function isRunningInstalled() {
    return (
      (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true ||
      /[?&]source=(pwa|android_app)/.test(location.search)
    );
  }

  function excludedPage() {
    if (isRunningInstalled()) return true;
    var p = (location.pathname || '/').toLowerCase();
    if (/^\/organizer/.test(p) || /^\/kalendarz-2027/.test(p)) return true;
    if (/(live|stream|scene|obs|cctv|ccmc|-tv|vertical|player-embed|embed)/.test(p)) return true;
    if (/[?&](obs|embed|kiosk)=/.test(location.search)) return true;
    return false;
  }

  function blockedNow() {
    var s = read();
    var t = now();
    if (t > END_MS) return true;
    if (s.claimed) return true;
    if (s.snoozeUntil && t < s.snoozeUntil) return true;
    if (s.lastShown && t - s.lastShown < DAY) return true;
    return false;
  }

  function isReallyVisible(el) {
    if (!el || el.hidden || el.getAttribute('aria-hidden') === 'true') return false;
    if (el.classList && el.classList.contains('hidden')) return false;
    for (var n = el; n && n.nodeType === 1; n = n.parentElement) {
      var cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.05) return false;
    }
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function overlayOpen() {
    var nodes = document.querySelectorAll('dialog[open], [aria-modal="true"]');
    for (var i = 0; i < nodes.length; i++) {
      if (isReallyVisible(nodes[i])) return true;
    }
    return false;
  }

  function build() {
    var css = document.createElement('style');
    css.id = 'ccGiftOrgCss';
    css.textContent =
      '#ccGiftOrg{position:fixed;left:24px;bottom:24px;z-index:1000000;isolation:isolate;width:min(420px,calc(100vw - 48px));box-sizing:border-box;' +
      'border-radius:18px;overflow:hidden;background:#fff;border:1px solid rgba(249,115,22,.35);' +
      'box-shadow:0 18px 50px rgba(0,0,0,.28),0 0 22px rgba(249,115,22,.18);font-family:"Segoe UI",system-ui,sans-serif;' +
      'opacity:0;transform:translateY(14px);transition:opacity .3s ease,transform .35s ease}' +
      '#ccGiftOrg.cc-on{opacity:1;transform:none}' +
      '#ccGiftOrg.cc-off{opacity:0;transform:translateY(10px)}' +
      '#ccGiftOrg a.cc-gift-img{display:block;line-height:0}' +
      '#ccGiftOrg img{display:block;width:100%;height:auto;aspect-ratio:1024/438}' +
      '#ccGiftOrg .cc-gift-act{display:flex;gap:10px;align-items:center;padding:10px 12px;background:#fff}' +
      '#ccGiftOrg a.cc-gift-go{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 16px;' +
      'border-radius:22px;background:#F97316;color:#fff;font-weight:700;font-size:14.5px;text-decoration:none;box-shadow:0 4px 14px rgba(249,115,22,.4)}' +
      '#ccGiftOrg a.cc-gift-go:hover{background:#FB8A3C}#ccGiftOrg a.cc-gift-go:active{background:#EA580C}' +
      '#ccGiftOrg button.cc-gift-later{min-height:44px;padding:0 12px;border:0;border-radius:22px;background:transparent;color:#475569;font-size:13.5px;cursor:pointer}' +
      '#ccGiftOrg button.cc-gift-later:hover{background:rgba(15,23,42,.06);color:#0f172a}' +
      '#ccGiftOrg .cc-gift-inst-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 12px 12px;background:#fff}' +
      '#ccGiftOrg .cc-gift-inst{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:6px 10px;' +
      'border-radius:14px;font-size:12.5px;font-weight:700;text-align:center;text-decoration:none;cursor:pointer;line-height:1.2;' +
      'border:1px solid rgba(15,23,42,.14);background:#f8fafc;color:#0f172a;font-family:inherit;transition:background .15s ease,border-color .15s ease}' +
      '#ccGiftOrg .cc-gift-inst:hover{background:#fff7ed;border-color:rgba(249,115,22,.55);color:#c2410c}' +
      '#ccGiftOrg button.cc-gift-x{position:absolute;top:6px;right:6px;width:44px;height:44px;border:0;border-radius:50%;' +
      'background:rgba(15,23,42,.55);color:#fff;font-size:18px;line-height:44px;cursor:pointer}' +
      '#ccGiftOrg button.cc-gift-x:hover{background:rgba(15,23,42,.78)}' +
      '#ccGiftOrg a:focus-visible,#ccGiftOrg button:focus-visible{outline:3px solid #F97316;outline-offset:2px}' +
      'html.dark #ccGiftOrg .cc-gift-act,html[data-cc-omni-theme="dark"] #ccGiftOrg .cc-gift-act,' +
      'html.dark #ccGiftOrg .cc-gift-inst-row,html[data-cc-omni-theme="dark"] #ccGiftOrg .cc-gift-inst-row{background:#111827}' +
      'html.dark #ccGiftOrg,html[data-cc-omni-theme="dark"] #ccGiftOrg{background:#111827;border-color:rgba(249,115,22,.45)}' +
      'html.dark #ccGiftOrg .cc-gift-inst,html[data-cc-omni-theme="dark"] #ccGiftOrg .cc-gift-inst{background:#1e293b;border-color:rgba(255,255,255,.16);color:#f8fafc}' +
      'html.dark #ccGiftOrg .cc-gift-inst:hover,html[data-cc-omni-theme="dark"] #ccGiftOrg .cc-gift-inst:hover{background:#293548;border-color:rgba(249,115,22,.6);color:#fdba74}' +
      'html.dark #ccGiftOrg button.cc-gift-later,html[data-cc-omni-theme="dark"] #ccGiftOrg button.cc-gift-later{color:#cbd5e1}' +
      '@media (max-width:859px){#ccGiftOrg{left:12px;right:12px;width:auto;max-width:520px;margin:0 auto;' +
      'bottom:calc(env(safe-area-inset-bottom,0px) + 92px)}}' +
      '@media print{#ccGiftOrg{display:none!important}}' +
      '@media (prefers-reduced-motion:reduce){#ccGiftOrg{transition:none;transform:none}}' +
      'html.reduce-motion #ccGiftOrg{transition:none;transform:none}';
    document.head.appendChild(css);

    var box = document.createElement('aside');
    box.id = 'ccGiftOrg';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Prezent od Christian Culture — Biblijny organizer 2027');
    box.innerHTML =
      '<a class="cc-gift-img" href="' + URL_TARGET + '"><img src="' + IMG + '" width="1024" height="438" alt="" decoding="async"></a>' +
      '<div class="cc-gift-act">' +
      '<a class="cc-gift-go" href="' + URL_TARGET + '">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>' +
      '<span>Odbierz prezent</span></a>' +
      '<button type="button" class="cc-gift-later">Może później</button>' +
      '</div>' +
      '<div class="cc-gift-inst-row">' +
      '<button type="button" class="cc-gift-inst cc-gift-win">Zainstaluj na Windows</button>' +
      '<a class="cc-gift-inst cc-gift-and" href="/aplikacje/organizer/#android">Zainstaluj na Androida</a>' +
      '</div>' +
      '<button type="button" class="cc-gift-x" aria-label="Zamknij baner — przypomnij za 3 dni" title="Zamknij">✕</button>';
    box.querySelector('img').setAttribute('alt', ALT);

    function hide(reason, patch) {
      write(patch || {});
      track('cc_gift_banner_dismiss', { campaign: 'prezent_organizer_2027', dismiss_reason: reason });
      box.classList.add('cc-off');
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 320);
    }

    function claim() {
      write({ claimed: now() });
      track('cc_gift_banner_click', { campaign: 'prezent_organizer_2027' });
    }

    box.querySelector('a.cc-gift-img').addEventListener('click', claim);
    box.querySelector('a.cc-gift-go').addEventListener('click', claim);
    box.querySelector('button.cc-gift-win').addEventListener('click', function () {
      write({ claimed: now() });
      track('cc_gift_banner_install_click', { campaign: 'prezent_organizer_2027', platform: 'windows' });
      var promptEv = window.__ccOrganizerInstallPrompt;
      if (promptEv && typeof promptEv.prompt === 'function') {
        promptEv.prompt();
        return;
      }
      window.location.assign('/organizer/?install=windows&utm_source=cc_ecosystem&utm_medium=banner_install&utm_campaign=prezent_organizer_2027');
    });
    box.querySelector('a.cc-gift-and').addEventListener('click', function () {
      write({ claimed: now() });
      track('cc_gift_banner_install_click', { campaign: 'prezent_organizer_2027', platform: 'android' });
    });
    box.querySelector('button.cc-gift-x').addEventListener('click', function () { hide('close', { snoozeUntil: now() + 3 * DAY }); });
    box.querySelector('button.cc-gift-later').addEventListener('click', function () { hide('later', { snoozeUntil: now() + DAY }); });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && box.parentNode && box.contains(document.activeElement)) hide('escape', { snoozeUntil: now() + DAY });
    });

    document.body.appendChild(box);
    write({ lastShown: now() });
    track('cc_gift_banner_view', { campaign: 'prezent_organizer_2027', surface: window.innerWidth <= 859 ? 'mobile' : 'desktop' });
    void box.offsetWidth;
    setTimeout(function () { box.classList.add('cc-on'); }, 30);
  }

  var attempts = 0;
  function tryShow() {
    if (blockedNow() || document.getElementById('ccGiftOrg')) return;
    attempts++;
    // Nie wchodzimy w drogę innym oknom, mobilnej chmurce czatu ani mobilnemu banerowi aplikacji LUMI.
    var mobTeaser = window.innerWidth <= 859 ? document.querySelector('#ccGlobalChatFab .cc-chat-teaser-bubble') : null;
    if (overlayOpen() || isReallyVisible(mobTeaser) || (window.innerWidth <= 859 && document.querySelector('.lumi-app-promo'))) {
      if (attempts < 6) setTimeout(tryShow, 15000);
      return;
    }
    build();
  }

  function start() {
    if (now() > END_MS || excludedPage() || blockedNow()) return;
    var delay = Number(window.__CC_GIFT_BANNER_DELAY_MS);
    setTimeout(tryShow, Number.isFinite(delay) && delay >= 0 ? delay : 8000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
