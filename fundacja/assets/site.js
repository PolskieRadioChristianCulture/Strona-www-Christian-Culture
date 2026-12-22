'use strict';
/* Fundacja Christian Culture — interakcje i scena 3D (czysty WebGL, bez bibliotek) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = false; /* animacje premium zawsze włączone (Czarek 2026-12-15, jak #NiosęTO) */
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const mobile = matchMedia('(max-width: 780px)').matches;

  /* ---------- menu ---------- */
  const menu = $('.menu'), nav = $('#navlinks');
  const closeMenu = () => { if (nav) nav.classList.remove('open'); if (menu) menu.setAttribute('aria-expanded', 'false'); };
  if (menu && nav) {
    menu.addEventListener('click', () => { const o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(o)); });
    nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); } });
  }

  /* ---------- GA4: zdarzenia fundacji (standard: JOMA STANDARD_ANALITYKA_GA4_CC.md) ---------- */
  const ga = (name, params) => { try { if (window.ccTrack) window.ccTrack(name, params || {}); } catch (e) {} };
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    const card = a.closest('.card');
    if (card) ga('fundacja_project_click', { project: card.id || 'karta', link_url: a.href });
    else if (href === '#wsparcie') ga('fundacja_support_click', { place: a.closest('header') ? 'menu' : (a.closest('.hero') ? 'hero' : (a.closest('#kontakt') ? 'kontakt' : 'inne')) });
  }, true);
  const seen = new Set();
  const secIO = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting || seen.has(en.target.id)) return;
    seen.add(en.target.id);
    ga('fundacja_section_view', { section: en.target.id });
    if (en.target.id === 'wsparcie') ga('support_view', { page_path: location.pathname, place: 'fundacja_wsparcie' });
  }), { rootMargin: '-40% 0px -40% 0px' });
  ['misja', 'wsparcie', 'projekty', 'finanse', 'statut', 'kontakt'].forEach(id => { const s = document.getElementById(id); if (s) secIO.observe(s); });

  /* ---------- udostępnianie ---------- */
  const shareBtn = $('#share');
  if (shareBtn) shareBtn.addEventListener('click', async () => {
    const status = $('#share-status'), url = 'https://polskieradio.cc/fundacja/';
    try {
      if (navigator.share) await navigator.share({ title: 'Fundacja Christian Culture', url });
      else if (navigator.clipboard) { await navigator.clipboard.writeText(url); if (status) status.textContent = 'Adres skopiowany.'; ga('share', { method: 'copy_link', content_url: url }); }
      else if (status) status.textContent = 'Adres do udostępnienia: ' + url;
    } catch (e) { if (e.name !== 'AbortError' && status) status.textContent = 'Adres do udostępnienia: ' + url; }
  });

  /* ---------- motyw jasny / ciemny ---------- */
  const isDark = () => root.getAttribute('data-theme') === 'dark';
  const themeBtn = $('.theme-toggle'), themeMeta = $('meta[name="theme-color"]');
  const syncTheme = () => {
    const d = isDark();
    if (themeBtn) { themeBtn.setAttribute('aria-pressed', String(d)); themeBtn.setAttribute('aria-label', d ? 'Włącz jasny motyw' : 'Włącz ciemny motyw'); }
    if (themeMeta) themeMeta.setAttribute('content', d ? '#070f1c' : '#ffffff');
    document.dispatchEvent(new Event('cc-theme'));
  };
  if (themeBtn) themeBtn.addEventListener('click', () => {
    const t = isDark() ? 'light' : 'dark';
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('cc-theme', t); } catch (e) {}
    ga('fundacja_theme_toggle', { theme: t });
  });
  new MutationObserver(syncTheme).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  // bez ręcznego wyboru strona podąża za motywem systemu, także po jego zmianie
  const sysDark = matchMedia('(prefers-color-scheme: dark)');
  const hasChoice = () => { try { return !!localStorage.getItem('cc-theme'); } catch (e) { return false; } };
  const onSys = () => { if (!hasChoice()) root.setAttribute('data-theme', sysDark.matches ? 'dark' : 'light'); };
  if (sysDark.addEventListener) sysDark.addEventListener('change', onSys); else if (sysDark.addListener) sysDark.addListener(onSys);
  syncTheme();

  /* ---------- statut: rozwiń / zwiń wszystko ---------- */
  const toggleAll = $('#toggle-all');
  if (toggleAll) {
    const chapters = $$('.chapter');
    const sync = () => { const all = chapters.every(d => d.open); toggleAll.textContent = all ? 'Zwiń wszystko' : 'Rozwiń wszystko'; toggleAll.setAttribute('aria-pressed', String(all)); };
    toggleAll.addEventListener('click', () => { const open = !chapters.every(d => d.open); chapters.forEach(d => { d.open = open; }); sync(); if (open) ga('fundacja_statut_expand_all', {}); });
    chapters.forEach(d => d.addEventListener('toggle', () => { if (d.open && !d._ccTracked) { d._ccTracked = true; ga('fundacja_statut_open', { chapter: (d.querySelector('.ch-num') || {}).textContent || '' }); } }));
    chapters.forEach(d => d.addEventListener('toggle', sync));
  }

  /* ---------- marquee: druga kopia dla płynnej pętli ---------- */
  const track = $('.track');
  if (track && !reduce) {
    const clone = track.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    $$('a', clone).forEach(a => a.tabIndex = -1);
    track.after(clone);
  }

  const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + ' zł';

  /* ---------- reveal przy przewijaniu ---------- */
  const io = new IntersectionObserver(entries => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const el = en.target;
      el.classList.add('in');
      io.unobserve(el);
      if (el.classList.contains('tilt')) setTimeout(() => el.classList.add('settled'), 1300);
    }
  }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  if (reduce) $$('[data-reveal]').forEach(el => el.classList.add('in')); else $$('[data-reveal]').forEach(el => io.observe(el));

  /* ---------- aktywna pozycja menu ---------- */
  const links = new Map($$('#navlinks a[href^="#"]').map(a => [a.getAttribute('href').slice(1), a]));
  const navIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      const a = links.get(en.target.id); if (!a) return;
      if (en.isIntersecting) { links.forEach(l => l.classList.remove('active')); a.classList.add('active'); }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((_, id) => { const s = document.getElementById(id); if (s) navIO.observe(s); });

  /* ---------- przewijanie: pasek postępu, nagłówek, paralaksa ---------- */
  const header = $('.site-header'), bar = $('.progress span');
  const para = [];
  let ticking = false;
  function onScroll() {
    ticking = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    if (header) header.classList.toggle('scrolled', y > 30);
    if (reduce) return;
    for (const el of para) {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      const target = el.classList.contains('join-bg') ? el : el.querySelector('img');
      if (target) target.style.setProperty('--py', (k * -50).toFixed(1) + 'px');
    }
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- efekty wskaźnika (tylko mysz) ---------- */
  if (fine && !reduce) {
    const spot = $('.spot');
    if (spot) {
      addEventListener('pointermove', e => {
        root.classList.add('has-pointer');
        spot.style.setProperty('--x', e.clientX + 'px');
        spot.style.setProperty('--y', e.clientY + 'px');
      }, { passive: true });
      document.addEventListener('pointerleave', () => root.classList.remove('has-pointer'));
    }

    $$('.tilt').forEach(el => {
      const max = el.classList.contains('card') ? 12 : 7;
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.classList.add('tilting');
        el.style.setProperty('--ry', ((px - .5) * max).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((.5 - py) * max).toFixed(2) + 'deg');
        el.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', () => {
        el.classList.remove('tilting');
        el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
      });
    });

    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * .25).toFixed(1) + 'px');
        b.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * .35).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
    });
  }

  /* ---------- emblemat: pochylenie za wskaźnikiem / żyroskopem ---------- */
  const hero = $(".hero"), tiltEl = $(".emblem-tilt");
  if (hero && tiltEl && !reduce && fine) {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const loop = () => {
      cx += (tx - cx) * .08; cy += (ty - cy) * .08;
      tiltEl.style.setProperty("--ry", (cx * 7).toFixed(2) + "deg");
      tiltEl.style.setProperty("--rx", (-cy * 5).toFixed(2) + "deg");
      raf = (Math.abs(tx - cx) + Math.abs(ty - cy) > .002) ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    hero.addEventListener("pointermove", e => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; kick();
    }, { passive: true });
    hero.addEventListener("pointerleave", () => { tx = ty = 0; kick(); });
    /* zyroskop usuniety 2026-12-15: na telefonie emblemat ruszal sie przy kazdym ruchu reki */
  }

  /* ---------- licznik LIVE zbiórki Patronite + kopiowanie wpisu ---------- */
  const WORKER_URL = 'https://cc-fundacja-zbiorka.nazirczarkes.workers.dev/api/zbiorka';
  const FALLBACK_URL = '/fundacja/data/zbiorka.json';
  const LIVE_CACHE_KEY = 'cc_fundacja_live_cache_v1';
  const LIVE_REFRESH_INTERVAL_MS = 60000;
  const LIVE_EVENT_MIN_GAP_MS = 30000;
  let lastLiveFetchAt = 0;
  let hasAppliedLive = false;

  let lastLiveData = null;

  function isValidFundraiseData(data) {
    return !!data && Number.isFinite(data.raisedPln) && Number.isFinite(data.goalPln)
      && data.raisedPln >= 0 && data.goalPln > 0;
  }

  function applyFundraiseData(data, mode) {
    // mode: 'live' | 'cache' | 'fallback' — dane zastępcze nigdy nie są oznaczane jako LIVE.
    if (!isValidFundraiseData(data)) return false;
    const raisedEl = $('#fund-raised');
    const goalEl = $('#fund-goal');
    const budgetGoalEl = $('#fund-budget-goal');
    const pctEl = $('#fund-pct');
    const fillEl = $('#fund-bar-fill');
    const barEl = $('#fund-bar');
    const donationsEl = $('#fund-donations');
    const daysEl = $('#fund-days');
    const remEl = $('#fund-remaining');
    const bricksEl = $('#fund-bricks');
    const metaEl = $('#fund-meta');

    // Jeden zestaw danych: procent, brakująca kwota i pasek wynikają wyłącznie
    // z raisedPln/goalPln, więc karta nie może pokazać niespójnych liczb.
    const pctRaw = Math.min(100, (data.raisedPln / data.goalPln) * 100);
    const pctDisplay = Math.floor(pctRaw); /* Patronite pokazuje procent ścięty w dół (1000/2550 = 39%, nie 40%) */
    const barWidth = data.raisedPln > 0 ? Math.max(2, Math.round(pctRaw * 10) / 10) : 0;

    if (raisedEl) raisedEl.textContent = fmt(data.raisedPln);
    if (goalEl) goalEl.textContent = fmt(data.goalPln);
    if (budgetGoalEl) budgetGoalEl.textContent = fmt(data.goalPln);
    if (pctEl) pctEl.textContent = pctDisplay + '%';
    if (fillEl) fillEl.style.width = barWidth + '%';
    if (barEl) {
      barEl.setAttribute('aria-valuemax', String(data.goalPln));
      barEl.setAttribute('aria-valuenow', String(data.raisedPln));
    }
    if (donationsEl && data.donationsCount != null) donationsEl.textContent = String(data.donationsCount);
    if (daysEl) {
      // Automatyczne odliczanie do terminu zbiórki (31 grudnia 2026) — licznik
      // sam maleje każdego dnia i nie starzeje się jak statyczny tekst z danych.
      const endsAt = data.endsAt || '2026-12-31';
      const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
      const todayUtc = Date.parse(parts + 'T00:00:00Z');
      const endUtc = Date.parse(endsAt + 'T00:00:00Z');
      if (!Number.isNaN(todayUtc) && !Number.isNaN(endUtc)) {
        const days = Math.round((endUtc - todayUtc) / 86400000);
        daysEl.textContent = days > 1 ? days + ' dni' : (days === 1 ? '1 dzień' : (days === 0 ? 'ostatni dzień' : 'zakończona'));
      } else if (data.daysLeftText) {
        daysEl.textContent = String(data.daysLeftText);
      }
    }
    const rem = Math.max(0, data.goalPln - data.raisedPln);
    const fmtNum = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
    const pluralCegielki = n => {
      if (n === 1) return 'cegiełka';
      const mod10 = n % 10;
      const mod100 = n % 100;
      if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return 'cegiełki';
      return 'cegiełek';
    };
    const raisedText = fmt(data.raisedPln);
    if (remEl) {
      remEl.textContent = fmt(rem);
    }
    if (bricksEl) {
      const bricks50 = Math.ceil(rem / 50);
      bricksEl.textContent = rem > 0 ? ('~' + bricks50 + ' ' + pluralCegielki(bricks50) + ' po 50 zł') : 'Cel osiągnięty!';
    }
    const kwTitleEl = $('#kw-title');
    if (kwTitleEl) {
      const emEl = document.createElement('em');
      emEl.textContent = rem > 0 ? ('Brakuje ' + fmt(rem)) : 'Cel osiągnięty!';
      if (rem > 0) {
        kwTitleEl.replaceChildren(raisedText + ' już świeci. ', emEl, ' do fundamentu.');
      } else {
        kwTitleEl.replaceChildren(raisedText + ' już świeci. ', emEl);
      }
    }
    const ringSubEl = $('#ring-sub');
    if (ringSubEl) {
      ringSubEl.textContent = '✨ ' + raisedText + ' już świeci • ' + pctDisplay + '%';
    }
    const ringWrapEl = $('#ring-wrap');
    if (ringWrapEl) {
      const curLabel = ringWrapEl.getAttribute('aria-label') || '';
      const updatedSuffix = 'Zebrano ' + fmtNum(data.raisedPln) + ' złotych, czyli ' + pctDisplay + ' procent celu.';
      if (/Zebrano .*? procent celu\./.test(curLabel)) {
        ringWrapEl.setAttribute('aria-label', curLabel.replace(/Zebrano .*? procent celu\./, updatedSuffix));
      }
    }
    const floatSupportEl = $('.float-support');
    if (floatSupportEl) {
      floatSupportEl.textContent = '♥ wspieramTO — ' + fmtNum(data.raisedPln) + '\u00a0/\u00a0' + fmtNum(data.goalPln) + '\u00a0zł';
    }
    const wallEl = $('.wall');
    if (wallEl) {
      const wallBricks = $$('i', wallEl);
      const litCount = Math.round((wallBricks.length * pctRaw) / 100);
      wallBricks.forEach((b, idx) => b.classList.toggle('on', idx < litCount));
      wallEl.setAttribute('aria-label', 'Fundament: ' + pctDisplay + ' procent cegiełek już świeci');
    }
    $$('[data-fund-ticker-bricks]').forEach(el => {
      const b20 = Math.ceil(rem / 20);
      el.textContent = rem > 0 ? (b20 + ' ' + pluralCegielki(b20)) : 'Cel osiągnięty';
    });
    $$('[data-fund-brick-text]').forEach(el => {
      const denom = Number(el.getAttribute('data-fund-brick-text'));
      if (!Number.isFinite(denom) || denom <= 0) return;
      const n = Math.ceil(rem / denom);
      if (n <= 0) {
        el.textContent = 'Cel zbiórki został osiągnięty!';
      } else if (n === 1) {
        el.textContent = '1 taka cegiełka domyka zbiórkę.';
      } else {
        const mod10 = n % 10;
        const mod100 = n % 100;
        if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) {
          el.textContent = n + ' takie cegiełki domykają zbiórkę.';
        } else {
          el.textContent = n + ' takich cegiełek domyka zbiórkę.';
        }
      }
    });
    const kwUpdatedEl = $('#kw-updated');
    const ts = data.fetchedAt || data.verifiedAt;
    const d = ts ? new Date(ts) : null;
    if (kwUpdatedEl && d && !Number.isNaN(d.getTime())) {
      kwUpdatedEl.textContent = new Intl.DateTimeFormat('pl-PL', {
        timeZone: 'Europe/Warsaw',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }).format(d);
    }
    if (metaEl) {
      const when = d && !Number.isNaN(d.getTime())
        ? d.toLocaleString('pl-PL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';
      if (mode === 'live') {
        const hms = d && !Number.isNaN(d.getTime()) ? d.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';
        metaEl.textContent = 'Stan LIVE z Patronite (' + (hms ? 'odświeżono o ' + hms + ', ' : '') + 'auto-odświeżanie co 60 s). Wszystkie wpłaty są jawne na stronie zbiórki.';
      } else if (mode === 'cache') {
        metaEl.textContent = 'Ostatni poprawny odczyt z Patronite' + (when ? ' zapisany ' + when : '') + '. Sprawdź aktualny stan na Patronite.';
      } else {
        metaEl.textContent = 'Ostatni zweryfikowany stan z Patronite' + (when ? ' z ' + when : '') + '. Sprawdź aktualny stan na Patronite.';
      }
    }
    return true;
  }

  function readFundraiseCache() {
    try {
      const raw = (typeof localStorage !== 'undefined' && localStorage.getItem(LIVE_CACHE_KEY))
        || (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(LIVE_CACHE_KEY));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && isValidFundraiseData(parsed.data)) {
        if (!parsed.data.fetchedAt && parsed.ts) parsed.data.fetchedAt = new Date(parsed.ts).toISOString();
        return parsed.data;
      }
    } catch (e) {}
    return null;
  }

  function saveFundraiseCache(data) {
    const payload = JSON.stringify({ ts: Date.now(), data });
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(LIVE_CACHE_KEY, payload); } catch (e) {}
    try { if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(LIVE_CACHE_KEY, payload); } catch (e) {}
  }

  async function loadLiveFundraise() {
    if (!$('#fund-raised')) return false;
    lastLiveFetchAt = Date.now();
    try {
      const res = await fetch(WORKER_URL, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data && data.ok && isValidFundraiseData(data)) {
          hasAppliedLive = true;
          lastLiveData = data;
          applyFundraiseData(data, 'live');
          saveFundraiseCache(data);
          try {
            if (typeof CustomEvent === 'function' && typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
              window.dispatchEvent(new CustomEvent('cc-fundacja-live-data', { detail: data }));
            }
          } catch (e) {}
          return true;
        }
      }
    } catch (e) {}
    // Źródło chwilowo niedostępne: ostatni poprawny odczyt z datą zapisu,
    // nigdy zera i nigdy oznaczenie LIVE dla danych zastępczych.
    if (hasAppliedLive && lastLiveData) {
      applyFundraiseData(lastLiveData, 'cache');
      return false;
    }
    const cached = readFundraiseCache();
    let fallback = null;
    try {
      const res = await fetch(FALLBACK_URL, { cache: 'no-cache' });
      if (res.ok) {
        const data = await res.json();
        if (isValidFundraiseData(data)) fallback = data;
      }
    } catch (e) {}
    const cachedAt = cached ? Date.parse(cached.fetchedAt || cached.verifiedAt || '') : NaN;
    const fallbackAt = fallback ? Date.parse(fallback.verifiedAt || fallback.fetchedAt || '') : NaN;
    if (cached && (Number.isNaN(fallbackAt) || (!Number.isNaN(cachedAt) && cachedAt >= fallbackAt))) {
      applyFundraiseData(cached, 'cache');
    } else if (fallback) {
      applyFundraiseData(fallback, 'fallback');
    } else {
      const metaEl = $('#fund-meta');
      if (metaEl) metaEl.textContent = 'Sprawdź aktualny stan na Patronite.';
    }
    return false;
  }

  function refreshLiveFundraise(force) {
    if (!force && (Date.now() - lastLiveFetchAt) < LIVE_EVENT_MIN_GAP_MS) return;
    loadLiveFundraise();
  }


  /* ---------- duży licznik odliczający do końca zbiórki ---------- */
  (function initCountdown() {
    const daysEl2 = $('#cd-days'), hoursEl = $('#cd-hours'), minEl = $('#cd-minutes'), secEl = $('#cd-seconds');
    if (!daysEl2 || !hoursEl || !minEl || !secEl) return;
    // Termin: koniec dnia 31 grudnia 2026 w strefie Europe/Warsaw (CET, UTC+1).
    const END_MS = Date.parse('2026-12-31T23:59:59+01:00');
    const gridEl = $('#cd-grid'), endEl = $('#cd-end'), srEl = $('#cd-sr');
    const pad = n => String(n).padStart(2, '0');
    let lastSec = null, lastSrMinute = null;
    function plural(n, one, few, many) {
      if (n === 1) return one;
      const d = n % 10, h = n % 100;
      return (d >= 2 && d <= 4 && (h < 12 || h > 14)) ? few : many;
    }
    function tick() {
      const diff = END_MS - Date.now();
      if (diff <= 0) {
        if (gridEl) gridEl.hidden = true;
        if (endEl) endEl.hidden = false;
        if (srEl) srEl.textContent = 'Zbiórka zakończona.';
        return false;
      }
      const totalSec = Math.floor(diff / 1000);
      const d = Math.floor(totalSec / 86400);
      const h = Math.floor((totalSec % 86400) / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;
      daysEl2.textContent = String(d);
      hoursEl.textContent = pad(h);
      minEl.textContent = pad(m);
      secEl.textContent = pad(s);
      if (s !== lastSec) {
        lastSec = s;
        secEl.classList.remove('tick');
        requestAnimationFrame(() => secEl.classList.add('tick'));
      }
      if (m !== lastSrMinute && srEl) {
        lastSrMinute = m;
        srEl.textContent = 'Do końca zbiórki pozostało: ' + d + ' ' + plural(d, 'dzień', 'dni', 'dni') + ', ' + h + ' ' + plural(h, 'godzina', 'godziny', 'godzin') + ', ' + m + ' ' + plural(m, 'minuta', 'minuty', 'minut') + '.';
      }
      return true;
    }
    if (tick() && typeof setInterval === 'function') {
      const timer = setInterval(() => { if (!tick()) clearInterval(timer); }, 1000);
    }
  })();

  // Licznik dni od razu przy wczytaniu, niezależnie od odpowiedzi źródła:
  // termin 31 grudnia 2026 r., dziś liczony w strefie Europe/Warsaw tak jak
  // na Patronite (17 grudnia 2026 r. = 14 dni). Statyczny tekst w HTML jest
  // tylko wartością początkową i nie może zostać jako nieaktualny.
  (function initDaysLeft() {
    const daysEl = $('#fund-days');
    if (!daysEl) return;
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    const todayUtc = Date.parse(parts + 'T00:00:00Z');
    const endUtc = Date.parse('2026-12-31T00:00:00Z');
    if (Number.isNaN(todayUtc) || Number.isNaN(endUtc)) return;
    const days = Math.round((endUtc - todayUtc) / 86400000);
    daysEl.textContent = days > 1 ? days + ' dni' : (days === 1 ? '1 dzień' : (days === 0 ? 'ostatni dzień' : 'zakończona'));
  })();

  refreshLiveFundraise(true);
  if (typeof setInterval === 'function') {
    setInterval(() => {
      if (typeof document === 'undefined' || !document.hidden) refreshLiveFundraise(true);
    }, LIVE_REFRESH_INTERVAL_MS);
  }
  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) refreshLiveFundraise(false);
    });
  }
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('focus', () => refreshLiveFundraise(false));
  }

  const giftDownloadBtn = $('#fundacja-gift-download');
  if (giftDownloadBtn) {
    giftDownloadBtn.addEventListener('click', () => {
      ga('fundacja_gift_click', { album: 'Najlepsze Utwory CC 2026', place: 'fundacja_prezent' });
    });
  }

  const copyPostBtn = $('#copy-fundacja-post');
  if (copyPostBtn) {
    copyPostBtn.addEventListener('click', async () => {
      const status = $('#copy-fundacja-status');
      const raisedText = ($('#fund-raised') || {}).textContent || '1 000 zł';
      const postText = [
        'Pomóżmy razem założyć Fundację Christian Culture.',
        '',
        'Chcemy, by Biblia Audio, Scrolluj Biblię, radio 24/7 i bezpłatne treści biblijne miały trwałe zaplecze na kolejne lata. Na rejestrację fundacji potrzeba 2 550 zł (obecnie zebrano: ' + raisedText + ').',
        '',
        'Każdą formę wsparcia (wpłatę, modlitwę lub udostępnienie) chcemy uhonorować pełnym albumem muzycznym „Najlepsze Utwory CC 2026” — możesz go pobrać bezpośrednio, klikając w link:',
        'https://drive.google.com/drive/folders/1GIUc1GlNmByFBDCmjmJN4PSukewnzYTc',
        '',
        'Strona fundacji i projekt statutu: https://polskieradio.cc/fundacja/',
        'Zbiórka na Patronite (0% prowizji): https://patronite.pl/z/fundacja-christian-culture'
      ].join('\n');
      try {
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(postText);
          if (status) status.textContent = 'Gotowy wpis z linkiem do albumu skopiowany — możesz wkleić na WhatsApp lub Facebooka.';
          ga('share', { method: 'copy_fundacja_post', content_url: 'https://polskieradio.cc/fundacja/' });
        } else if (status) {
          status.textContent = 'Skopiuj ręcznie link: https://polskieradio.cc/fundacja/';
        }
      } catch (e) {
        if (status) status.textContent = 'Nie udało się skopiować automatycznie. Link: https://polskieradio.cc/fundacja/';
      }
    });
  }
})();
