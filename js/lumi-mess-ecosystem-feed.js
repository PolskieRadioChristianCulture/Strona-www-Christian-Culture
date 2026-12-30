/*
 * LUMI MESS — panel „Tablica CC” (wspólne źródło: /data/tablica-feed.json).
 * Zasady:
 *  - W rzędzie pod wyszukiwarką w czacie zastępuje dwa kolorowe przyciski („Z Nieba” i „Rozważania”)
 *    jednym niebieskim przyciskiem „Tablica CC” (zachowując oba oryginalne przyciski w środku panelu).
 *  - Ładowanie leniwe (dopiero po otwarciu panelu) — zero dodatkowego obciążenia przy starcie /mess.
 *  - Zero powiadomień push i zero zalewania czatu ogólnego.
 *  - Odfiltrowuje „Wiadomość z Nieba” oraz codzienne rozważania biblijne z listy kart (są na górze panelu!).
 *  - Główny przycisk -> strona dedykowana (cta.href / sourceUrl); drugi link -> komentarze na /Tablica.
 */
(function () {
  'use strict';

  var FEED_URL = '/data/tablica-feed.json';
  var FALLBACK_IMG = '/images/cc-globe-flame-logo.png';
  var CAT_LABELS = {
    all: 'Wszystkie',
    biblia: 'Biblia',
    misja: 'Misja',
    live: 'LIVE',
    akademia: 'Akademia',
    wiara: 'Wiara',
    swiadectwa: 'Świadectwa',
    wszystko: 'Ekosystem'
  };

  var NEWS_ICON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/></svg>';

  // Wykluczamy treści, które już są na co dzień obecne w LUMI MESS (i na górze panelu Tablica CC).
  var EXCLUDED_RE = /(wiadomo[śs][ćc]\s+z\s+nieba|wiadomosc[-_]z[-_]nieba|werset\s+dnia|werset[-_]dnia|dobre\s+s[łl]owo\s+na\s+dzi[śs]|dobrze,?\s+[żz]e\s+jeste[śs]|dobrze[-_]ze[-_]jestes|z\s+bibli[ąa]\s+za\s+pan\s+brat|kurscodzienny|kurs\s+codzienny|rozwa[żz]ani[ea]\s+(dnia|biblijn))/i;

  function isExcludedItem(item) {
    if (!item || typeof item !== 'object') return true;
    var hay = [
      item.id || '',
      item.meta || '',
      item.badge || '',
      item.sourceUrl || '',
      (item.media && item.media.title) || '',
      (item.media && item.media.sub) || '',
      (item.cta && item.cta.href) || ''
    ].join(' ');
    if (EXCLUDED_RE.test(hay)) return true;
    return !getDedicatedUrl(item);
  }

  function safeUrl(raw) {
    var s = String(raw || '').trim();
    if (!s) return '';
    if (/^(https?:\/\/|\/|mailto:)/i.test(s)) return s;
    return '';
  }

  function getDedicatedUrl(item) {
    if (!item) return '';
    var ctaHref = item.cta && item.cta.href ? safeUrl(item.cta.href) : '';
    var srcUrl = item.sourceUrl ? safeUrl(item.sourceUrl) : '';
    return ctaHref || srcUrl || '';
  }

  function getTablicaUrl(item) {
    if (!item) return '';
    var sh = item.share ? safeUrl(item.share) : '';
    if (!sh) return '';
    var dest = getDedicatedUrl(item);
    if (dest && sh.split('#')[0] === dest.split('#')[0] && !sh.includes('#')) return '';
    if (dest && sh === dest) return '';
    return sh;
  }

  function filterItems(rawItems) {
    if (!Array.isArray(rawItems)) return [];
    var seen = Object.create(null);
    return rawItems.filter(function (item) {
      if (isExcludedItem(item)) return false;
      var id = String(item.id || '');
      if (id && seen[id]) return false;
      if (id) seen[id] = true;
      return true;
    });
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDatePl(iso) {
    if (!iso) return '';
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      var diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
      if (diffMin >= 0 && diffMin < 60) return diffMin <= 1 ? 'przed chwilą' : diffMin + ' min temu';
      var diffH = Math.floor(diffMin / 60);
      if (diffH >= 0 && diffH < 24) return diffH === 1 ? '1 godz. temu' : diffH + ' godz. temu';
      return d.toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });
    } catch (_) {
      return '';
    }
  }

  function getTitle(item) {
    var t = (item.media && item.media.title) || item.title || '';
    if (t) return String(t).trim();
    var body = String(item.body || '').trim();
    if (!body) return 'Aktualność Christian Culture';
    return body.split('\n')[0].slice(0, 90);
  }

  function getExcerpt(item) {
    var sub = (item.media && item.media.sub) || '';
    var body = String(item.body || '').replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim();
    var src = body || sub;
    if (!src) return '';
    if (src.length <= 160) return src;
    var cut = src.slice(0, 157);
    var sp = cut.lastIndexOf(' ');
    return (sp > 100 ? cut.slice(0, sp) : cut).trim() + '…';
  }

  function getImage(item) {
    var img = (item.media && item.media.img) || item.image || '';
    if (!img) return FALLBACK_IMG;
    if (/^(https?:\/\/|\/|data:image\/(?:png|jpeg|webp|gif);)/i.test(img)) return img;
    return FALLBACK_IMG;
  }

  function track(eventName, params) {
    try {
      if (window.CCAnalyticsMC && typeof window.CCAnalyticsMC.trackLumiMessEvent === 'function') {
        window.CCAnalyticsMC.trackLumiMessEvent(eventName, params);
      } else if (typeof window.ccTrack === 'function') {
        window.ccTrack(eventName, Object.assign({ app_name: 'lumi_mess' }, params || {}));
      }
    } catch (_) {}
  }

  var state = {
    loaded: false,
    loadedAt: 0,
    loading: false,
    items: [],
    activeCat: 'all'
  };

  function injectStyles() {
    var old = document.getElementById('lumiEcoFeedStyles');
    if (old) old.remove();
    var st = document.createElement('style');
    st.id = 'lumiEcoFeedStyles';
    st.textContent = [
      /* Ukryj oryginalne dwa przyciski w rzędzie pod wyszukiwarką — zostają przeniesione do wnętrza Tablicy CC */
      '.lumi-hub-quick-pills #lumiHubWznBtn,.lumi-hub-quick-pills #lumiHubRozwazaniaBtn{display:none!important}',
      /* Jeden niebieski przycisk Tablica CC w rzędzie pod wyszukiwarką */
      '#btnLumiTablicaCc{position:static!important;min-width:44px;min-height:44px;padding:6px 14px;border-radius:14px;border:1px solid #3B82F6;background:linear-gradient(135deg,#2563EB,#1D4ED8);color:#FFFFFF;font-family:inherit;font-size:.82rem;font-weight:800;line-height:1.2;display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;touch-action:manipulation;white-space:nowrap;box-shadow:0 3px 10px rgba(37,99,235,.35)}',
      '#btnLumiTablicaCc:hover{background:linear-gradient(135deg,#3B82F6,#2563EB)}',
      '#btnLumiTablicaCc:active{background:#1E40AF}',
      '#btnLumiTablicaCc .lumi-tablica-new{display:inline-flex;align-items:center;justify-content:center;padding:2px 6px;border-radius:999px;background:#FF7A00;color:#FFFFFF;font-size:.58rem;font-weight:800;letter-spacing:.04em;line-height:1}',
      /* Karta wejścia na ekranie głównym /mess */
      '.lumi-eco-entry{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;margin:0 0 14px;padding:12px 14px;border-radius:16px;border:1px solid #BFDBFE;background:#FFFFFF;color:#0F172A;font:inherit;text-align:left;cursor:pointer;min-height:56px;box-shadow:0 2px 10px rgba(15,23,42,.05);transition:transform .15s,border-color .15s}',
      '.lumi-eco-entry:hover{border-color:#2563EB;transform:translateY(-1px)}',
      '.lumi-eco-entry-left{display:flex;align-items:center;gap:11px;min-width:0}',
      '.lumi-eco-entry-ico{width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,#2563EB,#1D4ED8);color:#FFF;display:grid;place-items:center;flex-shrink:0}',
      '.lumi-eco-entry-ico svg{width:20px;height:20px}',
      '.lumi-eco-entry-txt strong{display:block;font-size:.95rem;font-weight:800;color:#0F172A;line-height:1.2}',
      '.lumi-eco-entry-txt span{display:block;font-size:.78rem;color:#64748B;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.lumi-eco-entry-go{flex-shrink:0;font-size:.78rem;font-weight:700;color:#1D4ED8;background:#EFF6FF;border:1px solid #BFDBFE;border-radius:999px;padding:6px 11px}',
      /* Przycisk w menu Więcej */
      '.lumi-eco-more-btn{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:10px 14px;border-radius:14px;border:1px solid #BFDBFE;background:#EFF6FF;color:#0F172A;font:inherit;font-size:.92rem;font-weight:750;cursor:pointer;text-align:left}',
      '.lumi-eco-more-btn svg{width:19px;height:19px;color:#2563EB;flex-shrink:0}',
      /* Pełnowymiarowe okno / arkusz Tablica CC */
      '#lumiEcoNewsPanel{position:fixed;inset:0;z-index:2147483645;background:rgba(15,23,42,.52);display:flex;align-items:flex-end;justify-content:center;padding:0;box-sizing:border-box}',
      '#lumiEcoNewsPanel[hidden]{display:none!important}',
      '.lumi-eco-sheet{background:#FFFFFF;color:#0F172A;width:100%;max-width:720px;height:94dvh;height:94vh;max-height:94dvh;border-radius:22px 22px 0 0;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -12px 40px rgba(15,23,42,.26);box-sizing:border-box}',
      '@media(min-width:760px){#lumiEcoNewsPanel{align-items:center;padding:20px}.lumi-eco-sheet{height:88vh;max-height:88vh;border-radius:22px}}',
      '.lumi-eco-head{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-bottom:1px solid #E2E8F0;background:#FFFFFF}',
      '.lumi-eco-head h2{margin:0;font-size:1.12rem;font-weight:800;color:#0F172A;line-height:1.2}',
      '.lumi-eco-head p{margin:2px 0 0;font-size:.76rem;color:#64748B}',
      '.lumi-eco-close{width:44px;height:44px;border-radius:50%;border:1px solid #E2E8F0;background:#F8FAFC;color:#0F172A;font-size:1.4rem;line-height:1;cursor:pointer;display:grid;place-items:center;flex-shrink:0}',
      /* Szybkie przyciski przeniesione z czatu: pomarańczowy Z Nieba + czerwony Rozważania */
      '.lumi-eco-quick-row{flex:0 0 auto;display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px 16px;background:#FFFFFF;border-bottom:1px solid #F1F5F9}',
      '.lumi-eco-qbtn{min-height:48px;padding:8px 12px;border-radius:14px;border:none;color:#FFFFFF;font-family:inherit;font-size:.9rem;font-weight:800;display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;touch-action:manipulation;box-shadow:0 3px 10px rgba(15,23,42,.12)}',
      '.lumi-eco-qbtn--wzn{background:#FF7A00}',
      '.lumi-eco-qbtn--wzn:hover{background:#FF8C33}',
      '.lumi-eco-qbtn--wzn .lumi-qnew{padding:2px 6px;border-radius:999px;background:#2563EB;color:#FFFFFF;font-size:.6rem;font-weight:800;letter-spacing:.04em;line-height:1}',
      '.lumi-eco-qbtn--rozw{background:#DC2626}',
      '.lumi-eco-qbtn--rozw:hover{background:#B91C1C}',
      /* Pasek kategorii */
      '.lumi-eco-filters{flex:0 0 auto;display:flex;align-items:center;gap:8px;overflow-x:auto;padding:10px 16px;border-bottom:1px solid #E2E8F0;background:#FFFFFF;-webkit-overflow-scrolling:touch;scrollbar-width:none}',
      '.lumi-eco-filters::-webkit-scrollbar{display:none}',
      '.lumi-eco-pill{flex:0 0 auto;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid #E2E8F0;background:#F8FAFC;color:#334155;font-family:inherit;font-size:.82rem;font-weight:700;cursor:pointer;white-space:nowrap}',
      '.lumi-eco-pill.is-active{background:#2563EB;border-color:#2563EB;color:#FFFFFF}',
      /* LISTA KART — display:block + flex:0 0 auto żeby karty NIGDY nie zgniatały się do pasków! */
      '.lumi-eco-body{flex:1 1 auto;min-height:0;display:block!important;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 16px calc(28px + env(safe-area-inset-bottom,0px));background:#F1F5F9}',
      '.lumi-eco-card{display:block!important;flex:0 0 auto!important;width:100%!important;height:auto!important;min-height:0!important;margin:0 0 16px 0!important;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:18px;overflow:hidden;box-shadow:0 3px 12px rgba(15,23,42,.06);box-sizing:border-box}',
      '.lumi-eco-card:last-child{margin-bottom:0!important}',
      '.lumi-eco-thumb-link{display:block!important;width:100%!important;background:#F8FAFC;overflow:hidden}',
      '.lumi-eco-thumb{display:block!important;width:100%!important;height:auto!important;aspect-ratio:auto!important;object-fit:contain!important;max-height:none!important;background:#F8FAFC}',
      '.lumi-eco-card-in{padding:14px 16px 16px;display:block}',
      '.lumi-eco-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 8px;font-size:.76rem;color:#64748B}',
      '.lumi-eco-badge{background:#FFF7ED;color:#C2410C;border:1px solid #FED7AA;padding:3px 9px;border-radius:999px;font-weight:750;font-size:.72rem}',
      '.lumi-eco-title{margin:0 0 8px;font-size:1.06rem;font-weight:800;line-height:1.32;color:#0F172A}',
      '.lumi-eco-excerpt{margin:0 0 14px;font-size:.9rem;line-height:1.5;color:#475569}',
      '.lumi-eco-actions{display:flex;align-items:center;flex-wrap:wrap;gap:10px}',
      '.lumi-eco-cta{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border-radius:12px;background:#FF7A00;color:#FFFFFF!important;text-decoration:none!important;font-weight:750;font-size:.9rem;box-shadow:0 2px 8px rgba(255,122,0,.28)}',
      '.lumi-eco-cta:hover{background:#FF8C33}',
      '.lumi-eco-tablica{display:inline-flex;align-items:center;min-height:44px;padding:0 10px;color:#334155!important;text-decoration:none!important;font-size:.84rem;font-weight:650}',
      '.lumi-eco-tablica:hover{color:#2563EB!important}',
      '.lumi-eco-state{padding:32px 16px;text-align:center;color:#64748B;font-size:.92rem}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function buildPanel() {
    var existing = document.getElementById('lumiEcoNewsPanel');
    if (existing) return existing;
    var wrap = document.createElement('div');
    wrap.id = 'lumiEcoNewsPanel';
    wrap.hidden = true;
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-labelledby', 'lumiEcoNewsTitle');
    wrap.innerHTML = [
      '<div class="lumi-eco-sheet">',
      '  <div class="lumi-eco-head">',
      '    <div>',
      '      <h2 id="lumiEcoNewsTitle">Tablica CC</h2>',
      '      <p>Z Nieba, Rozważania i nowości z ekosystemu</p>',
      '    </div>',
      '    <button type="button" class="lumi-eco-close" id="lumiEcoClose" aria-label="Zamknij Tablicę CC">×</button>',
      '  </div>',
      '  <div class="lumi-eco-quick-row" role="group" aria-label="Szybkie sekcje">',
      '    <button type="button" class="lumi-eco-qbtn lumi-eco-qbtn--wzn" id="lumiEcoWznBtn">Z Nieba <span class="lumi-qnew">NEW</span></button>',
      '    <button type="button" class="lumi-eco-qbtn lumi-eco-qbtn--rozw" id="lumiEcoRozwBtn">Rozważania</button>',
      '  </div>',
      '  <div class="lumi-eco-filters" id="lumiEcoFilters" role="tablist" aria-label="Kategorie Tablicy CC"></div>',
      '  <div class="lumi-eco-body" id="lumiEcoBody"><div class="lumi-eco-state">Wczytywanie Tablicy CC…</div></div>',
      '</div>'
    ].join('\n');
    document.body.appendChild(wrap);

    wrap.addEventListener('click', function (e) {
      if (e.target === wrap) closePanel();
    });
    var closeBtn = wrap.querySelector('#lumiEcoClose');
    if (closeBtn) closeBtn.addEventListener('click', closePanel);

    var wznProxy = wrap.querySelector('#lumiEcoWznBtn');
    if (wznProxy) {
      wznProxy.addEventListener('click', function () {
        closePanel();
        track('lumi_mess_news_click', { post_id: 'quick_z_nieba', link_target: 'in_app' });
        var orig = document.getElementById('lumiHubWznBtn');
        if (orig) orig.click();
      });
    }
    var rozwProxy = wrap.querySelector('#lumiEcoRozwBtn');
    if (rozwProxy) {
      rozwProxy.addEventListener('click', function () {
        closePanel();
        track('lumi_mess_news_click', { post_id: 'quick_rozwazania', link_target: 'in_app' });
        var orig = document.getElementById('lumiHubRozwazaniaBtn');
        if (orig) orig.click();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !wrap.hidden) closePanel();
    });
    return wrap;
  }

  function renderFilters() {
    var box = document.getElementById('lumiEcoFilters');
    if (!box) return;
    var counts = Object.create(null);
    state.items.forEach(function (it) {
      var c = String(it.cat || 'wszystko').toLowerCase();
      counts[c] = (counts[c] || 0) + 1;
    });
    var keys = ['all'].concat(Object.keys(counts));
    box.innerHTML = keys.map(function (k) {
      var label = CAT_LABELS[k] || k;
      var active = state.activeCat === k ? ' is-active' : '';
      var n = k === 'all' ? state.items.length : counts[k];
      return '<button type="button" class="lumi-eco-pill' + active + '" data-eco-cat="' + esc(k) + '" role="tab" aria-selected="' + (state.activeCat === k) + '">' + esc(label) + ' (' + n + ')</button>';
    }).join('');
    box.querySelectorAll('[data-eco-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.activeCat = btn.getAttribute('data-eco-cat') || 'all';
        renderFilters();
        renderList();
      });
    });
  }

  function renderList() {
    var body = document.getElementById('lumiEcoBody');
    if (!body) return;
    var list = state.activeCat === 'all'
      ? state.items
      : state.items.filter(function (it) { return String(it.cat || 'wszystko').toLowerCase() === state.activeCat; });

    if (!list.length) {
      body.innerHTML = '<div class="lumi-eco-state">Brak wpisów w tej kategorii.</div>';
      return;
    }

    body.innerHTML = list.map(function (it) {
      var dest = getDedicatedUrl(it);
      var tablica = getTablicaUrl(it);
      var title = getTitle(it);
      var excerpt = getExcerpt(it);
      var img = getImage(it);
      var cat = String(it.cat || 'wszystko').toLowerCase();
      var badge = it.badge || CAT_LABELS[cat] || 'Christian Culture';
      var dateStr = formatDatePl(it.publishedAt);
      var ctaLabel = (it.cta && it.cta.label) ? String(it.cta.label).slice(0, 44) : 'Otwórz →';
      var isMail = /^mailto:/i.test(dest);
      var extAttr = (/^https?:\/\//i.test(dest) && !isMail) ? ' target="_blank" rel="noopener"' : '';
      var tablicaLink = tablica
        ? '<a class="lumi-eco-tablica" href="' + esc(tablica) + '" target="_blank" rel="noopener" data-eco-target="tablica" data-eco-id="' + esc(it.id || '') + '">Komentarze na Tablicy</a>'
        : '';

      return [
        '<article class="lumi-eco-card">',
        '  <a class="lumi-eco-thumb-link" href="' + esc(dest) + '"' + extAttr + ' data-eco-target="dedicated" data-eco-id="' + esc(it.id || '') + '">',
        '    <img class="lumi-eco-thumb" src="' + esc(img) + '" alt="' + esc((it.media && it.media.alt) || title) + '" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'' + FALLBACK_IMG + '\'">',
        '  </a>',
        '  <div class="lumi-eco-card-in">',
        '    <div class="lumi-eco-meta"><span class="lumi-eco-badge">' + esc(badge) + '</span>' + (dateStr ? '<span>' + esc(dateStr) + '</span>' : '') + '</div>',
        '    <h3 class="lumi-eco-title">' + esc(title) + '</h3>',
        (excerpt ? '    <p class="lumi-eco-excerpt">' + esc(excerpt) + '</p>' : ''),
        '    <div class="lumi-eco-actions">',
        '      <a class="lumi-eco-cta" href="' + esc(dest) + '"' + extAttr + ' data-eco-target="dedicated" data-eco-id="' + esc(it.id || '') + '">' + esc(ctaLabel) + '</a>',
        tablicaLink,
        '    </div>',
        '  </div>',
        '</article>'
      ].join('\n');
    }).join('\n');

    body.querySelectorAll('a[data-eco-target]').forEach(function (a) {
      a.addEventListener('click', function () {
        track('lumi_mess_news_click', {
          post_id: String(a.getAttribute('data-eco-id') || '').slice(0, 80),
          link_target: a.getAttribute('data-eco-target') || 'dedicated'
        });
      });
    });
  }

  function loadFeedIfNeeded() {
    if (state.loading) return;
    if (state.loaded && (Date.now() - state.loadedAt < 60000)) return;
    state.loading = true;
    // Intencje z Biblijnych Wojowników Modlitwy (po filtrze i moderacji, D1)
    // pojawiają się automatycznie także w panelu Tablica CC w Lumi Mess.
    var bwmPromise = fetch('/api/biblijni-wojownicy-modlitwy', { cache: 'no-store', credentials: 'omit' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !Array.isArray(d.intentions)) return [];
        return d.intentions.filter(function (i) { return i && i.createdAt; }).map(function (i) {
          return {
            id: 'bwm-' + i.id,
            cat: 'wiara',
            badge: '🙏 Intencja',
            title: 'Intencja · ' + (i.cat || '') + ' · ' + (i.name || 'Anonimowo'),
            body: String(i.text || ''),
            publishedAt: new Date(i.createdAt).toISOString(),
            sourceUrl: 'https://polskieradio.cc/biblijni-wojownicy-modlitwy',
            share: 'https://polskieradio.cc/Tablica#bwm-' + i.id,
            cta: { label: 'Modlę się →', href: 'https://polskieradio.cc/biblijni-wojownicy-modlitwy' }
          };
        });
      })
      .catch(function () { return []; });
    Promise.all([
      fetch(FEED_URL + '?t=' + Math.floor(Date.now() / 60000), { cache: 'no-cache', credentials: 'omit' })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }),
      bwmPromise
    ])
      .then(function (both) {
        var data = both[0], bwmItems = both[1] || [];
        var raw = Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : []);
        state.items = filterItems(bwmItems.concat(raw));
        state.loaded = true;
        state.loadedAt = Date.now();
        state.loading = false;
        renderFilters();
        renderList();
      })
      .catch(function () {
        state.loading = false;
        if (!state.loaded) {
          var body = document.getElementById('lumiEcoBody');
          if (body) body.innerHTML = '<div class="lumi-eco-state">Nie udało się wczytać Tablicy CC. Spróbuj ponownie za chwilę.</div>';
        }
      });
  }

  function openPanel() {
    injectStyles();
    var panel = buildPanel();
    panel.hidden = false;
    track('lumi_mess_news_open', { source_surface: 'lumi_mess' });
    loadFeedIfNeeded();
    var closeBtn = panel.querySelector('#lumiEcoClose');
    if (closeBtn) closeBtn.focus();
  }

  function closePanel() {
    var panel = document.getElementById('lumiEcoNewsPanel');
    if (panel) panel.hidden = true;
  }

  function mountQuickChipButton() {
    var pills = document.querySelector('#lumiPublicTopHub .lumi-hub-quick-pills');
    if (!pills) return;
    if (document.getElementById('btnLumiTablicaCc')) return;
    injectStyles();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnLumiTablicaCc';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-controls', 'lumiEcoNewsPanel');
    btn.setAttribute('aria-label', 'Tablica CC — Z Nieba, Rozważania i aktualności');
    btn.innerHTML = 'Tablica CC <span class="lumi-tablica-new">NEW</span>';
    btn.addEventListener('click', openPanel);
    pills.insertBefore(btn, pills.firstChild);
  }

  function mountMoreSheetButton() {
    if (document.getElementById('btnLumiEcoNewsMore')) return;
    var list = document.querySelector('#lumiMoreRooms .lumi-more-items');
    if (!list) return;
    injectStyles();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnLumiEcoNewsMore';
    btn.className = 'lumi-eco-more-btn';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-controls', 'lumiEcoNewsPanel');
    btn.innerHTML = NEWS_ICON_SVG + '<span>Tablica CC</span>';
    btn.addEventListener('click', function () {
      var sheet = document.getElementById('lumiMoreRooms');
      if (sheet && typeof sheet.close === 'function' && sheet.open) sheet.close();
      openPanel();
    });
    list.insertBefore(btn, list.firstChild);
  }

  function mountEntryButton() {
    injectStyles();
    mountQuickChipButton();
    mountMoreSheetButton();
    if (!document.getElementById('lumiEcoNewsEntry')) {
      var dir = document.querySelector('#lumiLanding .lumi-directory');
      if (dir) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'lumiEcoNewsEntry';
        btn.className = 'lumi-eco-entry';
        btn.setAttribute('aria-haspopup', 'dialog');
        btn.setAttribute('aria-controls', 'lumiEcoNewsPanel');
        btn.innerHTML = [
          '<span class="lumi-eco-entry-left">',
          '  <span class="lumi-eco-entry-ico" aria-hidden="true">' + NEWS_ICON_SVG + '</span>',
          '  <span class="lumi-eco-entry-txt"><strong>Tablica CC</strong><span>Z Nieba, Rozważania i nowości</span></span>',
          '</span>',
          '<span class="lumi-eco-entry-go">Otwórz</span>'
        ].join('');
        btn.addEventListener('click', openPanel);
        dir.insertBefore(btn, dir.firstChild);
      }
    }
    if (typeof MutationObserver === 'function' && document.body && !window._lumiEcoObs) {
      window._lumiEcoObs = new MutationObserver(function () {
        mountQuickChipButton();
        mountMoreSheetButton();
      });
      window._lumiEcoObs.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mountEntryButton);
    } else {
      mountEntryButton();
    }
  }

  if (typeof window !== 'undefined') {
    window.LumiEcoFeed = {
      open: openPanel,
      close: closePanel,
      filterItems: filterItems,
      isExcludedItem: isExcludedItem,
      getDedicatedUrl: getDedicatedUrl,
      getTablicaUrl: getTablicaUrl
    };
  }
})();
