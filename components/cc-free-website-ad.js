/*
 * CC-ONE · Reklama „Bezpłatne strony Christian Culture” — jeden wspólny komponent dla wszystkich wizytówek EkoCC.
 * @007, L0 01.12.2026: „PolskieRadio.cc/ZewOrionaTV24 tu i we wszystkich innych wizytówkach”.
 *
 * Użycie: <script src="/components/cc-free-website-ad.js?v=…" defer></script>
 *   • gdy strona ma <div data-cc-free-ad></div> — baner pojawia się w tym miejscu,
 *   • w przeciwnym razie — przed stopką strony (albo na końcu <main>).
 * Wyłączenie na stronie: <html data-cc-free-ad="off">. Nie pokazuje się w ramkach (OBS, osadzenia) ani na samym kreatorze zgłoszeń.
 *
 * Baner prowadzi do istniejącego kreatora zgłoszeń (/wizytówka#zglos) — bez duplikatu formularza.
 * REGULAMIN_URL: gdy L0 zatwierdzi regulamin (podstrona wspólna dla wszystkich wizytówek), wpisz tu jego adres — link pojawi się wszędzie.
 * GA4: tylko nazwy zdarzeń i źródło (ścieżka strony) — bez danych osobowych.
 */
(function () {
  'use strict';
  var CFG = {
    HREF: '/wizytowka#zglos',
    REGULAMIN_URL: '',
    IMG: '/components/cc-free-website-ad/baner-1180.webp',
    IMG_SMALL: '/components/cc-free-website-ad/baner-720.webp',
    ALT: 'WOW! U nas strony internetowe zupełnie za darmo. Christian Culture — załóż własną stronę'
  };
  var d = document, root = d.documentElement;
  if (root.getAttribute('data-cc-free-ad') === 'off' || d.getElementById('cc-free-ad')) return;
  try { if (window.self !== window.top) return; } catch (e) { return; }
  if (/^\/wizyt(o|%C3%B3|ó)wka\/?$/i.test(location.pathname)) return;

  function track(n) {
    var p = { source: location.pathname.slice(0, 80) };
    try { if (window.ccTrack) window.ccTrack(n, p); else if (window.gtag) window.gtag('event', n, p); } catch (e) {}
  }

  var css = '' +
    '#cc-free-ad{--o:#FF7A00;--o2:#FF8C33;box-sizing:border-box;width:min(1180px,100%);margin:clamp(48px,7vw,96px) auto 0;padding:0 max(16px,env(safe-area-inset-left,0px));font-family:inherit;color:#f5f7ff;position:relative;z-index:1}' +
    '#cc-free-ad *{box-sizing:border-box}' +
    '#cc-free-ad .ccfa-box{border-radius:28px;padding:clamp(18px,3vw,32px);background:radial-gradient(80% 120% at 100% 0%,rgba(255,40,80,.18),transparent 60%),radial-gradient(70% 100% at 0% 100%,rgba(61,139,255,.22),transparent 60%),#0a1233;border:1px solid rgba(255,255,255,.12);box-shadow:0 30px 90px -45px rgba(0,0,0,.6)}' +
    '#cc-free-ad .ccfa-k{margin:0;font-weight:800;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#8cc4ff}' +
    '#cc-free-ad .ccfa-h{margin:8px 0 6px;font-size:clamp(22px,3.2vw,38px);line-height:1.12;font-weight:800;color:#fff}' +
    '#cc-free-ad .ccfa-h b{color:#FFDD85}' +
    '#cc-free-ad .ccfa-p{margin:0 0 18px;color:#c3cde6;font-size:clamp(14px,1.4vw,16px);line-height:1.55;max-width:62ch}' +
    '#cc-free-ad .ccfa-ad{position:relative;display:block;border-radius:20px;overflow:hidden;border:1px solid rgba(255,255,255,.18);box-shadow:0 26px 80px -36px rgba(255,40,80,.6);transform:perspective(1100px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .25s ease,box-shadow .3s;text-decoration:none}' +
    '#cc-free-ad .ccfa-ad img{display:block;width:100%;height:auto;aspect-ratio:1672/941}' +
    '#cc-free-ad .ccfa-ad:hover{box-shadow:0 36px 100px -34px rgba(255,40,80,.8),0 0 0 2px var(--o)}' +
    '#cc-free-ad .ccfa-ad:focus-visible{outline:3px solid var(--o);outline-offset:4px}' +
    '#cc-free-ad .ccfa-shine{position:absolute;inset:0;pointer-events:none;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.28) 48%,transparent 60%);transform:translateX(-120%);animation:ccfaShine 4.5s ease-in-out infinite!important}' +
    '@keyframes ccfaShine{0%,55%{transform:translateX(-120%)}85%,100%{transform:translateX(120%)}}' +
    '#cc-free-ad .ccfa-badge{position:absolute;right:clamp(10px,2vw,22px);bottom:clamp(10px,2vw,22px);display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:99px;background:var(--o);color:#1a0b00;font-weight:900;font-size:clamp(13px,1.4vw,17px);box-shadow:0 10px 30px -6px rgba(255,122,0,.8);animation:ccfaPulse 2.2s ease-in-out infinite!important}' +
    '@keyframes ccfaPulse{50%{transform:scale(1.06)}}' +
    '#cc-free-ad .ccfa-acts{display:flex;flex-wrap:wrap;gap:12px;margin-top:18px}' +
    '#cc-free-ad .ccfa-btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 22px;border-radius:99px;font-weight:800;font-size:15px;text-decoration:none;border:1px solid transparent;transition:background .2s}' +
    '#cc-free-ad .ccfa-btn.o{background:var(--o);color:#1a0b00;box-shadow:0 10px 30px -8px rgba(255,122,0,.65)}' +
    '#cc-free-ad .ccfa-btn.o:hover{background:var(--o2)}' +
    '#cc-free-ad .ccfa-btn.g{background:rgba(255,255,255,.06);color:#fff;border-color:rgba(255,255,255,.25)}' +
    '#cc-free-ad .ccfa-btn.g:hover{background:rgba(255,255,255,.12)}' +
    '#cc-free-ad .ccfa-btn:focus-visible{outline:3px solid var(--o);outline-offset:3px}' +
    '@media (max-width:640px){#cc-free-ad .ccfa-badge{display:none}#cc-free-ad .ccfa-btn{flex:1 1 100%}}';

  var viewed = false;
  function build() {
    if (root.getAttribute('data-cc-free-ad') === 'off') return;
    if (!d.getElementById('cc-free-ad-css')) { var st = d.createElement('style'); st.id = 'cc-free-ad-css'; st.textContent = css; (d.head || root).appendChild(st); }
    if (d.getElementById('cc-free-ad') || !d.body) return;
    var s = d.createElement('section');
    s.id = 'cc-free-ad'; s.setAttribute('aria-labelledby', 'cc-free-ad-h');
    s.innerHTML = '<div class="ccfa-box">' +
      '<p class="ccfa-k">Christian Culture dla Ciebie</p>' +
      '<h2 class="ccfa-h" id="cc-free-ad-h">Twoje miejsce w internecie. <b>Zupełnie za darmo</b></h2>' +
      '<p class="ccfa-p">Strona albo wizytówka dla Ciebie, Twojej wspólnoty lub inicjatywy — przygotujemy ją razem z Tobą, bez opłat za zakres podstawowy.</p>' +
      '<a class="ccfa-ad" href="' + CFG.HREF + '" data-ev="free_website_banner_click">' +
        '<img src="' + CFG.IMG + '" srcset="' + CFG.IMG_SMALL + ' 720w, ' + CFG.IMG + ' 1180w" sizes="(max-width:1180px) 100vw, 1180px" alt="' + CFG.ALT + '" width="1180" height="664" loading="lazy" decoding="async">' +
        '<span class="ccfa-shine" aria-hidden="true"></span><span class="ccfa-badge" aria-hidden="true">Chcę bezpłatną stronę →</span></a>' +
      '<div class="ccfa-acts">' +
        '<a class="ccfa-btn o" href="' + CFG.HREF + '" data-ev="free_website_form_start">Chcę bezpłatną stronę</a>' +
        '<a class="ccfa-btn g" href="/wizytowki">Zobacz wizytówki EkoCC</a>' +
        (CFG.REGULAMIN_URL ? '<a class="ccfa-btn g" href="' + CFG.REGULAMIN_URL + '" data-ev="free_website_terms_view">Regulamin</a>' : '') +
      '</div></div>';

    var slot = d.querySelector('[data-cc-free-ad]');
    if (slot) slot.appendChild(s);
    else {
      var footers = [].filter.call(d.querySelectorAll('body > footer, body > .footer, main ~ footer'), function (f) { return f.offsetParent !== null || f.getClientRects().length; });
      var main = d.querySelector('main');
      if (footers.length) footers[0].parentNode.insertBefore(s, footers[0]);
      else if (main) main.appendChild(s);
      else d.body.appendChild(s);
    }

    var a = s.querySelector('.ccfa-ad');
    if (window.matchMedia && matchMedia('(hover:hover)').matches) {
      a.addEventListener('pointermove', function (e) { var r = a.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; a.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg'); a.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg'); });
      a.addEventListener('pointerleave', function () { a.style.setProperty('--ry', '0deg'); a.style.setProperty('--rx', '0deg'); });
    }
    [].forEach.call(s.querySelectorAll('[data-ev]'), function (el) { el.addEventListener('click', function () { track(el.getAttribute('data-ev')); }); });
    if ('IntersectionObserver' in window && !viewed) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting && !viewed) { viewed = true; io.disconnect(); track('free_website_banner_view'); } }, { threshold: .5 });
      io.observe(a);
    }
  }
  // Niektóre wizytówki po wczytaniu przebudowują treść (wersje językowe, szablony) — wtedy baner wraca na miejsce.
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', build); else build();
  window.addEventListener('load', build);
  [1200, 3000, 6000].forEach(function (t) { setTimeout(build, t); });
})();
