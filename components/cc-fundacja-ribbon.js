/**
 * Christian Culture — Czerwony pasek informacyjny Fundacji CC z pływającym przyciskiem wspieramTO
 * Aktywny automatycznie do 2027-01-31 (dogrywka, Europe/Warsaw) pod górną belką stron publicznych.
 * Podgląd po wygaśnięciu / zamknięciu: ?show_fundacja_ribbon=1
 */
(function () {
  'use strict';

  if (window._ccFundacjaRibbonInit) return;
  window._ccFundacjaRibbonInit = true;

  var END_DATE = '2027-01-31';
  var WORKER_URL = 'https://cc-fundacja-zbiorka.nazirczarkes.workers.dev/api/zbiorka';
  var CACHE_KEY = 'cc_fundacja_live_cache_v1';
  var CLOSE_KEY = 'cc_fundacja_ribbon_closed_v1';
  var CACHE_TTL_MS = 30 * 1000;
  var forceShow = /[?&]show_fundacja_ribbon=1/.test(location.search);

  function getWarsawDate() {
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Europe/Warsaw',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(new Date());
    } catch (e) {
      return new Date().toISOString().slice(0, 10);
    }
  }

  if (!forceShow) {
    if (getWarsawDate() > END_DATE) return;
    if (window.obsstudio || /[?&](?:in_mcr=1|embed=1)/.test(location.search)) return;
    var path = location.pathname || '/';
    if (/(?:live|stream|obs|embed|admin|mission|cctv24|bcm24|lumi-kids|ccmc|smart-tv|the-journal|^\/ai\/?$)/i.test(path)) return;
    try {
      if (sessionStorage.getItem(CLOSE_KEY) === '1') return;
    } catch (e) {}
  }

  function formatPln(val) {
    var n = Math.round(Number(val));
    if (!Number.isFinite(n)) return '1 180 zł';
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + ' zł';
  }

  function injectStyles() {
    if (document.getElementById('ccFundacjaRibbonStyle')) return;
    var style = document.createElement('style');
    style.id = 'ccFundacjaRibbonStyle';
    style.textContent = [
      '.cc-fr-bar{width:100%;height:auto !important;max-height:110px;flex:0 0 auto !important;align-self:start !important;box-sizing:border-box;background:linear-gradient(90deg,#991B1B 0%,#DC2626 50%,#991B1B 100%);color:#FFFFFF;border-bottom:1px solid rgba(255,228,161,.35);box-shadow:0 8px 24px -10px rgba(0,0,0,.45);font-family:Inter,Manrope,system-ui,-apple-system,sans-serif;z-index:9390;}',
      '.cc-fr-bar.is-fixed{position:fixed;left:0;right:0;top:0;}',
      '.cc-fr-bar.is-sticky{position:sticky;top:0;}',
      '.cc-fr-inner{max-width:1280px;margin:0 auto;padding:6px 12px;display:flex;align-items:center;justify-content:center;gap:12px;min-height:48px;}',
      '.cc-fr-copy{font-size:13.5px;font-weight:700;line-height:1.3;color:#FFFFFF;text-align:center;}',
      '.cc-fr-copy .cc-fr-mob{display:none;}',
      '.cc-fr-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 18px;border-radius:999px;background:#FF7A00;color:#FFFFFF !important;text-decoration:none !important;text-transform:none;font-size:13.5px;font-weight:800;white-space:nowrap;flex:0 0 auto;border:1px solid rgba(255,255,255,.25);box-shadow:0 6px 18px rgba(0,0,0,.32);animation:ccFrFloat 2.8s ease-in-out infinite;transition:background .2s ease,transform .15s ease;}',
      '.cc-fr-btn:hover,.cc-fr-btn:focus-visible{background:#FF8C33;outline:2px solid #FFFFFF;outline-offset:2px;}',
      '.cc-fr-btn:active{background:#E66A00;transform:scale(.97);}',
      '.cc-fr-close{min-width:44px;min-height:44px;padding:0;border:0;border-radius:10px;background:transparent;color:#FFFFFF;font-size:20px;font-weight:700;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;opacity:.88;transition:background .2s ease,opacity .2s ease;}',
      '.cc-fr-close:hover,.cc-fr-close:focus-visible{background:rgba(255,255,255,.16);opacity:1;outline:2px solid #FFFFFF;outline-offset:1px;}',
      '.cc-fr-spacer{width:100%;pointer-events:none;transition:height .15s ease;}',
      '@keyframes ccFrFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}',
      '@media(max-width:680px){.cc-fr-inner{padding:6px 8px;gap:6px;justify-content:space-between;}.cc-fr-copy{font-size:11.5px;line-height:1.35;text-align:left;min-width:0;flex:1;}.cc-fr-copy .cc-fr-desk{display:none;}.cc-fr-copy .cc-fr-mob{display:inline;}.cc-fr-mob-amounts{white-space:nowrap;}.cc-fr-mob-gift{display:block;white-space:nowrap;}.cc-fr-btn{min-height:44px;padding:0 12px;font-size:12px;margin-left:auto;}.cc-fr-close{min-width:44px;width:44px;min-height:44px;font-size:18px;}}',
      'html.lumi-mess-page #ccFundacjaRibbon{margin-top:8px;}',
      '@media(prefers-reduced-motion:reduce){.cc-fr-btn{animation:none !important;}}'
    ].join('');
    document.head.appendChild(style);
  }

  function findTopBars() {
    var candidates = document.querySelectorAll('header, #mainHeader, .site-header, .ak-header, .cin-header, .topbar, .navbar, .lumina-nav, .cc-omni-top, .cc-omni-topnav');
    var fixedBottom = 0;
    var stickyHeader = null;
    var staticHeader = null;
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (!el || el.id === 'ccFundacjaRibbon') continue;
      var st;
      try { st = getComputedStyle(el); } catch (e) { continue; }
      if (st.display === 'none' || st.visibility === 'hidden') continue;
      var rect = el.getBoundingClientRect();
      if (rect.height < 36 || rect.height > 125 || rect.width < 200) continue;
      if (st.position === 'fixed' && rect.top <= 12) {
        if (rect.bottom > fixedBottom) fixedBottom = rect.bottom;
      } else if (st.position === 'sticky' && rect.top <= 12) {
        if (!stickyHeader) stickyHeader = el;
      } else if (!staticHeader && rect.top >= -5 && rect.top <= 40) {
        staticHeader = el;
      }
    }
    return { fixedBottom: Math.round(fixedBottom), stickyHeader: stickyHeader, staticHeader: staticHeader };
  }

  function mountRibbon() {
    if (!document.body || document.getElementById('ccFundacjaRibbon')) return;
    injectStyles();

    var slot = document.querySelector('[data-cc-fundacja-ribbon-slot]');
    var isEnglish = !!slot && slot.getAttribute('lang') === 'en';
    var plnEnglish = isEnglish ? new Intl.NumberFormat('en-GB', {style:'currency',currency:'PLN',currencyDisplay:'code',maximumFractionDigits:0}) : null;
    var bar = document.createElement('div');
    bar.id = 'ccFundacjaRibbon';
    bar.className = 'cc-fr-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', isEnglish ? 'Christian Culture Foundation fundraiser' : 'Wsparcie założenia Fundacji Christian Culture');
    // The foundation page already has a separate album link. Its support CTA goes straight to the campaign.
    var supportUrl = /^\/fundacja\/?$/.test(location.pathname)
      ? 'https://patronite.pl/z/fundacja-christian-culture'
      : '/fundacja/#prezent';
    bar.innerHTML = isEnglish ? [
      '<div class="cc-fr-inner">',
      '<div class="cc-fr-copy">',
      '<span class="cc-fr-desk">❤️ Help launch the Christian Culture Foundation <span data-cc-fr-progress hidden>(<span data-cc-fr-amount></span> / <span data-cc-fr-goal></span>)</span> · 🎁 Free music album</span>',
      '<span class="cc-fr-mob">❤️ Christian Culture Foundation <span class="cc-fr-mob-amounts" data-cc-fr-progress hidden>(<span data-cc-fr-amount></span> / <span data-cc-fr-goal></span>)</span><span class="cc-fr-mob-gift">🎁 Free music album</span></span>',
      '</div>',
      '<a class="cc-fr-btn" href="/wspieramto?lang=en">I Support This</a>',
      '<button type="button" class="cc-fr-close" aria-label="Close fundraising banner" title="Close">&times;</button>',
      '</div>'
    ].join('') : [
      '<div class="cc-fr-inner">',
      '  <div class="cc-fr-copy">',
      '    <span class="cc-fr-desk">❤️ Pomóż założyć Fundację Christian Culture (<span data-cc-fr-amount>1 180 zł</span> / <span data-cc-fr-goal>2 550 zł</span>) • 🎁 Album muzyczny w prezencie</span>',
      '    <span class="cc-fr-mob">❤️ Fundacja CC <span class="cc-fr-mob-amounts">(<span data-cc-fr-amount>1 180 zł</span> / <span data-cc-fr-goal>2 550 zł</span>)</span><span class="cc-fr-mob-gift">🎁 Album w prezencie</span></span>',
      '  </div>',
      '  <a class="cc-fr-btn" href="' + supportUrl + '">wspieramTO</a>',
      '  <button type="button" class="cc-fr-close" aria-label="Zamknij pasek zbiórki" title="Zamknij">&times;</button>',
      '</div>'
    ].join('');

    var spacer = null;
    var anchorHeader = null;
    var bodyStyle = getComputedStyle(document.body);
    var isGridOrLockedBody = /^(?:inline-)?(?:grid|flex)$/i.test(bodyStyle.display) || bodyStyle.overflow === 'hidden' || bodyStyle.overflowY === 'hidden';
    var bars = findTopBars();
    var headerParentStyle = (bars.staticHeader && bars.staticHeader.parentNode && bars.staticHeader.parentNode.nodeType === 1)
      ? getComputedStyle(bars.staticHeader.parentNode)
      : null;
    var isHeaderInGridOrFlex = !!(headerParentStyle && /^(?:inline-)?(?:grid|flex)$/i.test(headerParentStyle.display));

    if (slot) {
      slot.appendChild(bar);
      slot.hidden = false;
    } else if (bars.fixedBottom > 0) {
      bar.classList.add('is-fixed');
      bar.style.top = bars.fixedBottom + 'px';
      if (!isGridOrLockedBody) {
        spacer = document.createElement('div');
        spacer.id = 'ccFundacjaRibbonSpacer';
        spacer.className = 'cc-fr-spacer';
        spacer.setAttribute('aria-hidden', 'true');
        document.body.prepend(spacer);
      }
      document.body.appendChild(bar);
    } else if (bars.stickyHeader && bars.stickyHeader.parentNode && !isGridOrLockedBody) {
      bars.stickyHeader.insertAdjacentElement('afterend', bar);
    } else if (bars.staticHeader && bars.staticHeader.parentNode && !isHeaderInGridOrFlex && !isGridOrLockedBody) {
      bar.classList.add('is-sticky');
      bars.staticHeader.insertAdjacentElement('afterend', bar);
    } else if (bars.stickyHeader || bars.staticHeader) {
      anchorHeader = bars.stickyHeader || bars.staticHeader;
      bar.classList.add('is-fixed');
      bar.style.top = Math.max(0, Math.round(anchorHeader.getBoundingClientRect().bottom)) + 'px';
      document.body.appendChild(bar);
    } else {
      bar.classList.add('is-fixed');
      bar.style.top = '0px';
      if (!isGridOrLockedBody) {
        spacer = document.createElement('div');
        spacer.id = 'ccFundacjaRibbonSpacer';
        spacer.className = 'cc-fr-spacer';
        spacer.setAttribute('aria-hidden', 'true');
        document.body.prepend(spacer);
      }
      document.body.appendChild(bar);
    }

    var bodyPadApplied = 0;
    function syncPosition() {
      if (!document.body.contains(bar)) return;
      if (bar.classList.contains('is-fixed')) {
        if (anchorHeader && document.body.contains(anchorHeader)) {
          bar.style.top = Math.max(0, Math.round(anchorHeader.getBoundingClientRect().bottom)) + 'px';
        } else {
          var b = findTopBars();
          bar.style.top = b.fixedBottom + 'px';
        }
        if (spacer) {
          spacer.style.height = bar.offsetHeight + 'px';
        } else if (getComputedStyle(document.body).overflowY !== 'hidden') {
          // Bez miejsca na odstęp (układ flex/grid albo pasek kotwiczony do nagłówka)
          // treść strony wchodziła pod pasek i zasłaniała przyciski — dokładamy
          // dokładnie wysokość paska jako padding strony, zdejmowany po zamknięciu.
          var need = bar.offsetHeight - bodyPadApplied;
          if (need !== 0) {
            var cur = parseFloat(getComputedStyle(document.body).paddingTop) || 0;
            document.body.style.paddingTop = Math.max(0, cur + need) + 'px';
            bodyPadApplied = bar.offsetHeight;
          }
        }
      }
    }
    syncPosition();
    window.addEventListener('resize', syncPosition, { passive: true });
    // Nagłówek przyklejony zmienia położenie przy przewijaniu — pasek ma za nim podążać,
    // inaczej po przewinięciu zasłania przyciski nagłówka (np. /news).
    var scrollTick = false;
    window.addEventListener('scroll', function () {
      if (scrollTick) return;
      scrollTick = true;
      requestAnimationFrame(function () { scrollTick = false; syncPosition(); });
    }, { passive: true });
    if (typeof ResizeObserver === 'function') {
      try {
        var ro = new ResizeObserver(syncPosition);
        ro.observe(bar);
      } catch (e) {}
    }

    var cta = bar.querySelector('.cc-fr-btn');
    if (cta) {
      cta.addEventListener('click', function () {
        try {
          if (window.ccTrack) window.ccTrack('fundacja_ribbon_click', { page_path: location.pathname });
          else if (typeof window.gtag === 'function') window.gtag('event', 'fundacja_ribbon_click', { page_path: location.pathname });
        } catch (e) {}
      });
    }

    var closeBtn = bar.querySelector('.cc-fr-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        try { sessionStorage.setItem(CLOSE_KEY, '1'); } catch (e) {}
        if (bodyPadApplied) {
          var curPad = parseFloat(getComputedStyle(document.body).paddingTop) || 0;
          document.body.style.paddingTop = Math.max(0, curPad - bodyPadApplied) + 'px';
          bodyPadApplied = 0;
        }
        bar.remove();
        if (spacer) spacer.remove();
        if (slot) slot.hidden = true;
      });
    }

    function applyAmount(data) {
      if (!data || typeof data.raisedPln !== 'number') return;
      if (isEnglish && (!Number.isFinite(data.raisedPln) || data.raisedPln < 0 || !Number.isFinite(data.goalPln) || data.goalPln <= 0)) return;
      var raisedStr = isEnglish ? plnEnglish.format(data.raisedPln) : formatPln(data.raisedPln);
      var goalStr = isEnglish ? plnEnglish.format(data.goalPln) : formatPln(data.goalPln || 2550);
      var aNodes = bar.querySelectorAll('[data-cc-fr-amount]');
      var gNodes = bar.querySelectorAll('[data-cc-fr-goal]');
      for (var i = 0; i < aNodes.length; i++) aNodes[i].textContent = raisedStr;
      for (var j = 0; j < gNodes.length; j++) gNodes[j].textContent = goalStr;
      bar.querySelectorAll('[data-cc-fr-progress]').forEach(function (progress) { progress.hidden = false; });
    }

    function fetchLiveAmount(ignoreCache) {
      if (!ignoreCache) {
        try {
          var rawCache = sessionStorage.getItem(CACHE_KEY);
          if (rawCache) {
            var parsedCache = JSON.parse(rawCache);
            if (parsedCache && parsedCache.ts && (Date.now() - parsedCache.ts) < CACHE_TTL_MS && parsedCache.data) {
              applyAmount(parsedCache.data);
              return;
            }
          }
        } catch (e) {}
      }

      fetch(WORKER_URL, { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          if (!data || !data.ok) return;
          applyAmount(data);
          try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: data }));
          } catch (e) {}
        })
        .catch(function () {});
    }

    fetchLiveAmount(false);

    if (typeof setInterval === 'function') {
      setInterval(function () {
        if (!document.hidden) fetchLiveAmount(true);
      }, CACHE_TTL_MS);
    }
    if (document && typeof document.addEventListener === 'function') {
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) fetchLiveAmount(false);
      });
    }
    if (window && typeof window.addEventListener === 'function') {
      window.addEventListener('cc-fundacja-live-data', function (ev) {
        if (ev && ev.detail) applyAmount(ev.detail);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountRibbon);
  } else {
    mountRibbon();
  }
})();
