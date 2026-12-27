/* Organizer — aktywne kropki 1–10 (Czarek 2026-12-27).
   Kropki wydrukowane na stronie są klikalne dokładnie w swoim miejscu
   (widok zwykły i pełnoekranowy), a pod stroną / w panelu notatek jest
   duży, wygodny na telefonie rząd 1–10. Zaznaczenie zapisuje się
   automatycznie na tym urządzeniu, osobno dla każdej strony i wiersza,
   tak samo jak notatki. Ponowne dotknięcie tej samej kropki czyści wybór.
   UWAGA: nie deklarować tu `var pn` — app.js ma globalne `const pn`. */
(function () {
  'use strict';
  var W = 1240, H = 1754; /* rozmiar obrazu strony papierowej */

  /* --- mapa stron: ta sama kolejność, w jakiej zbudowano Organizer --- */
  var KINDS = [];
  function add(kind, sat) { KINDS.push(sat ? kind + '_sat' : kind); }
  ['title','owner','howto','brainstorm1','brainstorm2','section','section',
   'quarter','quarter','quarter','quarter','wheel','section','bible_tracker',
   'year','emergency','passwords','health_card','finance_year']
    .forEach(function (k) { add(k); });
  for (var m = 1; m <= 12; m++) {
    add('month_left'); add('month_right');
    var nd = new Date(2027, m, 0).getDate();
    for (var day = 1; day <= nd; day++) {
      var sat = new Date(2027, m - 1, day).getDay() === 6;
      add('day_left', sat); add('day_right', sat);
      if (sat) { add('week_left'); add('week_right'); }
    }
    add('month_review_left'); add('month_review_right');
    if (m % 3 === 0) { add('quarter_review_left'); add('quarter_review_right'); }
  }
  [4,12,12,8,8,4,8,4,4,8,4,4,4,4,12].forEach(function (n) {
    for (var i = 0; i < n; i++) add('extra');
  });
  add('end');

  function pageKind(page) { return KINDS[page - 1] || ''; }

  /* Wiersze kropek: współrzędne środka pierwszej kropki i odstęp
     w pikselach obrazu strony (1240×1754), zgodnie z układem papierowym. */
  function rowsForPage(page) {
    var kind = pageKind(page), rows = [], i;
    if (kind === 'day_right_sat') {
      rows.push({ id: 'pokoj-w-sercu', label: 'Pokój w sercu', n: 10,
                  x: 474.8, y: 1365, step: 36.6, dia: 27, hitH: 64 });
    } else if (kind === 'day_right') {
      rows.push({ id: 'ocena-dnia', label: 'Ocena dnia', n: 10,
                  x: 430.5, y: 1465, step: 36.6, dia: 27, hitH: 64 });
    } else if (kind === 'wheel') {
      var areas = ['Wiara','Rodzina','Zdrowie','Praca i misja','Finanse',
                   'Przyjaźnie','Odpoczynek','Rozwój'];
      for (i = 0; i < areas.length; i++) {
        rows.push({ id: 'kolo-' + i, label: areas[i], n: 10,
                    x: 524, y: 304 + i * 105, step: 64, dia: 48, hitH: 72 });
      }
    } else if (kind === 'month_review_left') {
      var mAreas = ['Wiara i Słowo','Rodzina i ludzie','Zdrowie i sen',
                    'Praca i misja','Finanse'];
      for (i = 0; i < mAreas.length; i++) {
        rows.push({ id: 'miesiac-' + i, label: mAreas[i], n: 10,
                    x: 583, y: 888 + i * 72, step: 58, dia: 46, hitH: 64 });
      }
    } else if (kind === 'quarter_review_left') {
      for (i = 0; i < 3; i++) {
        rows.push({ id: 'cel-' + (i + 1), label: 'Cel ' + (i + 1) + ' — ocena realizacji',
                    n: 5, x: 867.6, y: 625 + i * 78, step: 34.5, dia: 26, hitH: 64 });
      }
    }
    return rows;
  }

  var api = { rowsForPage: rowsForPage, pageKind: pageKind, totalPages: KINDS.length };
  if (typeof globalThis !== 'undefined') globalThis.__ccDotsApi = api;
  if (typeof document === 'undefined') return;
  if (window.__ccDotsInit) return; window.__ccDotsInit = true;

  var pageNum = parseInt((document.body && document.body.dataset.page) || '0', 10) || 0;

  var style = document.createElement('style');
  style.textContent =
    '.cc-dots-wrap{position:relative;display:block}'
   +'.cc-dots-overlay{position:absolute;inset:0;z-index:5;pointer-events:none}'
   +'.cc-dot{position:absolute;transform:translate(-50%,-50%);background:transparent;border:0;padding:0;margin:0;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent}'
   +'.cc-dot i{display:block;margin:auto;border-radius:50%;border:2px solid transparent;box-sizing:border-box;transition:background .15s,border-color .15s}'
   +'.cc-dot:hover i,.cc-dot:focus-visible i{border-color:#f57c00;background:rgba(245,124,0,.30)}'
   +'.cc-dot:focus-visible{outline:3px solid #f57c00;outline-offset:1px;border-radius:50%}'
   +'.cc-dot.on i{background:#f57c00;border-color:#a34e00;box-shadow:0 1px 6px rgba(0,0,0,.35)}'
   +'.cc-dots-panel{margin:14px 0;padding:14px 16px;border:2px solid #f57c00;border-radius:18px;background:#fff8f0;color:#191919;font-family:system-ui,sans-serif}'
   +'.cc-dots-panel h3{margin:0 0 4px;font-size:18px}'
   +'.cc-dots-panel .cc-dots-help{margin:0 0 10px;color:#555;font-size:14px}'
   +'.cc-dots-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:10px 0}'
   +'.cc-dots-row .cc-dots-label{font-weight:800;min-width:150px}'
   +'.cc-dots-big{display:flex;gap:6px;flex-wrap:wrap}'
   +'.cc-dots-big button{width:40px;height:40px;border-radius:50%;border:2px solid #c9beb2;background:#fff;color:#191919;font:800 15px system-ui,sans-serif;cursor:pointer;padding:0}'
   +'.cc-dots-big button:hover,.cc-dots-big button:focus-visible{border-color:#f57c00;outline:none}'
   +'.cc-dots-big button.on{background:#f57c00;border-color:#a34e00;color:#141414}'
   +'.cc-dots-status{color:#8a4b00;font-size:14px;font-weight:700;min-height:20px}'
   +'#ccFullDots{margin:0 0 12px}'
   +'#ccFullDots .cc-dots-panel{margin:0;background:#221a12;color:#f5f0e8}'
   +'#ccFullDots .cc-dots-help{color:#ffd9b3}'
   +'#ccFullDots .cc-dots-big button{background:#171717;color:#f5f0e8;border-color:#666}'
   +'#ccFullDots .cc-dots-big button.on{background:#f57c00;color:#141414;border-color:#f57c00}'
   +'#ccFullDots .cc-dots-status{color:#ffd9b3}'
   +'@media print{.cc-dots-overlay,.cc-dots-panel{display:none!important}}'
   +'@media (prefers-reduced-motion:reduce){.cc-dot i{transition:none}}';
  document.head.appendChild(style);

  function storageKey(page) { return 'organizer2027-kropki-' + page; }
  function loadValues(page) {
    try {
      var v = JSON.parse(localStorage.getItem(storageKey(page)) || '{}');
      return (v && typeof v === 'object') ? v : {};
    } catch (e) { return {}; }
  }
  function saveValue(page, rowId, value) {
    var values = loadValues(page);
    if (value > 0) values[rowId] = value; else delete values[rowId];
    try { localStorage.setItem(storageKey(page), JSON.stringify(values)); } catch (e) {}
    return values;
  }

  /* Wszystkie zamontowane widoki (strona zwykła, rozkładówka, pełny ekran)
     odświeżają się razem po każdej zmianie. */
  var views = []; /* {page, refresh} */
  function refreshAll(page) {
    views.forEach(function (v) { if (v.page === page) v.refresh(); });
  }
  function choose(page, row, value, statusEl) {
    var current = loadValues(page)[row.id] || 0;
    var next = (current === value) ? 0 : value; /* ponowne dotknięcie czyści */
    saveValue(page, row.id, next);
    refreshAll(page);
    var msg = next
      ? 'Zapisano ✓ ' + row.label + ': ' + next + ' z ' + row.n
      : 'Wyczyszczono: ' + row.label;
    document.querySelectorAll('.cc-dots-status[data-page="' + page + '"]')
      .forEach(function (el) { el.textContent = msg; });
    if (statusEl) statusEl.textContent = msg;
  }

  function buildOverlay(page) {
    var rows = rowsForPage(page);
    var overlay = document.createElement('div');
    overlay.className = 'cc-dots-overlay';
    overlay.dataset.page = String(page);
    var buttons = [];
    rows.forEach(function (row) {
      var group = document.createElement('div');
      group.setAttribute('role', 'radiogroup');
      group.setAttribute('aria-label', row.label + ' — zaznacz od 1 do ' + row.n);
      for (var v = 1; v <= row.n; v++) {
        (function (value) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'cc-dot';
          b.dataset.row = row.id; b.dataset.value = String(value);
          b.setAttribute('role', 'radio');
          b.setAttribute('aria-label', row.label + ': ' + value + ' z ' + row.n);
          b.title = row.label + ': ' + value + ' z ' + row.n;
          b.style.left = ((row.x + (value - 1) * row.step) / W * 100) + '%';
          b.style.top = (row.y / H * 100) + '%';
          b.style.width = (row.step / W * 100) + '%';
          b.style.height = (row.hitH / H * 100) + '%';
          var dot = document.createElement('i');
          dot.style.width = (row.dia / row.step * 100) + '%';
          dot.style.height = (row.dia / row.hitH * 100) + '%';
          b.appendChild(dot);
          ['pointerdown','pointerup','dblclick'].forEach(function (ev) {
            b.addEventListener(ev, function (e) { e.stopPropagation(); });
          });
          b.addEventListener('click', function (e) {
            e.preventDefault(); e.stopPropagation();
            choose(page, row, value, null);
          });
          group.appendChild(b); buttons.push(b);
        })(v);
      }
      overlay.appendChild(group);
    });
    function refresh() {
      var values = loadValues(page);
      buttons.forEach(function (b) {
        var on = (values[b.dataset.row] || 0) >= parseInt(b.dataset.value, 10);
        b.classList.toggle('on', on);
        b.setAttribute('aria-checked', on ? 'true' : 'false');
      });
    }
    refresh();
    views.push({ page: page, refresh: refresh });
    return overlay;
  }

  function buildPanel(page, heading) {
    var rows = rowsForPage(page);
    if (!rows.length) return null;
    var panel = document.createElement('section');
    panel.className = 'cc-dots-panel';
    panel.setAttribute('aria-label', 'Zaznacz kropki na tej stronie');
    var h = document.createElement('h3'); h.textContent = heading; panel.appendChild(h);
    var help = document.createElement('p'); help.className = 'cc-dots-help';
    help.textContent = 'Dotknij kropki na stronie albo liczby poniżej — zapisuje się automatycznie na tym urządzeniu. Ponowne dotknięcie tej samej liczby czyści wybór.';
    panel.appendChild(help);
    var buttons = [];
    rows.forEach(function (row) {
      var line = document.createElement('div'); line.className = 'cc-dots-row';
      var label = document.createElement('span');
      label.className = 'cc-dots-label'; label.textContent = row.label;
      line.appendChild(label);
      var big = document.createElement('div');
      big.className = 'cc-dots-big';
      big.setAttribute('role', 'radiogroup');
      big.setAttribute('aria-label', row.label + ' — zaznacz od 1 do ' + row.n);
      for (var v = 1; v <= row.n; v++) {
        (function (value) {
          var b = document.createElement('button');
          b.type = 'button'; b.textContent = String(value);
          b.dataset.row = row.id; b.dataset.value = String(value);
          b.setAttribute('role', 'radio');
          b.setAttribute('aria-label', row.label + ': ' + value + ' z ' + row.n);
          b.addEventListener('click', function () { choose(page, row, value, null); });
          big.appendChild(b); buttons.push(b);
        })(v);
      }
      line.appendChild(big);
      panel.appendChild(line);
    });
    var status = document.createElement('div');
    status.className = 'cc-dots-status'; status.dataset.page = String(page);
    status.setAttribute('role', 'status');
    panel.appendChild(status);
    function refresh() {
      var values = loadValues(page);
      buttons.forEach(function (b) {
        var on = (values[b.dataset.row] || 0) >= parseInt(b.dataset.value, 10);
        b.classList.toggle('on', on);
        b.setAttribute('aria-checked', on ? 'true' : 'false');
      });
    }
    refresh();
    views.push({ page: page, refresh: refresh });
    return panel;
  }

  /* --- widok zwykły i rozkładówka --- */
  function mountNormal() {
    var imgs = [];
    var main = document.getElementById('pageimg');
    if (main && pageNum) imgs.push({ img: main, page: pageNum, panel: true });
    document.querySelectorAll('#spread img.pageimg').forEach(function (im) {
      var n = parseInt((im.dataset && im.dataset.n) || '0', 10);
      if (n) imgs.push({ img: im, page: n, panel: false });
    });
    imgs.forEach(function (item) {
      if (!rowsForPage(item.page).length) return;
      if (item.img.parentNode && item.img.parentNode.classList &&
          item.img.parentNode.classList.contains('cc-dots-wrap')) return;
      var wrap = document.createElement('span');
      wrap.className = 'cc-dots-wrap';
      item.img.parentNode.insertBefore(wrap, item.img);
      wrap.appendChild(item.img);
      wrap.appendChild(buildOverlay(item.page));
      if (item.panel) {
        var panel = buildPanel(item.page, 'Zaznacz na tej stronie');
        if (panel) wrap.parentNode.insertBefore(panel, wrap.nextSibling);
      }
    });
  }

  /* --- widok pełnoekranowy: nakładka podąża za obrazem strony
         (gesty, powiększenie i zmiana strony) --- */
  function mountFullscreen() {
    var box = document.getElementById('ccFull');
    if (!box) return false;
    if (box.dataset.ccDots) return true;
    box.dataset.ccDots = '1';
    var stage = box.querySelector('#ccFullStage');
    var img = box.querySelector('#ccFullImg');
    var title = box.querySelector('#ccFullTitle');
    var hint = box.querySelector('#ccFullHint');
    var notes = box.querySelector('#ccFullNotes');
    if (!stage || !img) return true;
    var holder = document.createElement('div');
    holder.id = 'ccFullDots';
    if (notes) notes.insertBefore(holder, notes.firstChild);
    var overlay = null, currentPage = 0, raf = 0;

    function fullPage() {
      /* Numer strony wyłącznie z danych widoku (data-page / data-n / hash),
         nigdy z tytułu — tytuł zawiera rok 2027. */
      var n = parseInt(box.dataset.page || '0', 10);
      if (n) return n;
      n = parseInt((img.dataset && img.dataset.n) || '0', 10);
      if (n) return n;
      var m = location.hash.match(/strona-(\d{1,4})/);
      return m ? parseInt(m[1], 10) : 0;
    }
    function rebuild(page) {
      currentPage = page;
      if (overlay) { overlay.remove(); overlay = null; }
      holder.innerHTML = '';
      views = views.filter(function (v) { return !v.fullscreen; });
      if (!page || !rowsForPage(page).length) {
        if (hint) hint.textContent = 'Przesuń palcem w lewo / w prawo, aby zmieniać stronę • Notatki — pisz i zapisuj swoje sprawy';
        return;
      }
      overlay = buildOverlay(page);
      overlay.style.inset = 'auto';
      stage.appendChild(overlay);
      var panel = buildPanel(page, 'Zaznacz na tej stronie');
      if (panel) holder.appendChild(panel);
      views.slice(-2).forEach(function (v) { v.fullscreen = true; });
      if (hint) hint.textContent = 'Dotknij kropki 1–10 na stronie, aby zaznaczyć • przesuń palcem, aby zmienić stronę • Notatki — duże kropki i Twoje sprawy';
      align();
    }
    function align() {
      if (!overlay || !box.classList.contains('open')) return;
      var s = stage.getBoundingClientRect();
      var r = img.getBoundingClientRect();
      if (!r.width || !r.height) return;
      overlay.style.left = (r.left - s.left) + 'px';
      overlay.style.top = (r.top - s.top) + 'px';
      overlay.style.width = r.width + 'px';
      overlay.style.height = r.height + 'px';
    }
    function loop() {
      if (!box.classList.contains('open')) { raf = 0; return; }
      var p = fullPage();
      if (p && p !== currentPage) rebuild(p);
      align();
      raf = requestAnimationFrame(loop);
    }
    document.addEventListener('cc-organizer-page', function (e) {
      var p = e && e.detail && e.detail.page;
      if (p && box.classList.contains('open') && p !== currentPage) rebuild(p);
      align();
    });
    new MutationObserver(function () {
      if (box.classList.contains('open') && !raf) raf = requestAnimationFrame(loop);
    }).observe(box, { attributes: true, attributeFilter: ['class'] });
    if (box.classList.contains('open')) raf = requestAnimationFrame(loop);
    return true;
  }

  function init() {
    mountNormal();
    if (!mountFullscreen()) {
      var tries = 0;
      var timer = setInterval(function () {
        if (mountFullscreen() || ++tries > 40) clearInterval(timer);
      }, 250);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
  /* Rozkładówka i pełny ekran mogą powstać chwilę po starcie. */
  [400, 1200, 3000].forEach(function (ms) {
    setTimeout(function () { mountNormal(); mountFullscreen(); }, ms);
  });
  window.addEventListener('storage', function (e) {
    if (e.key && e.key.indexOf('organizer2027-kropki-') === 0) {
      refreshAll(parseInt(e.key.slice('organizer2027-kropki-'.length), 10));
    }
  });
})();
