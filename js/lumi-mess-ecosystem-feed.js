/*
 * LUMI MESS — pokój „Aktualności CC” (wspólne źródło: /data/tablica-feed.json).
 * Zasady:
 *  - Ładowanie leniwe (dopiero po otwarciu panelu) — zero dodatkowego obciążenia przy starcie /mess.
 *  - Zero powiadomień push i zero zalewania czatu ogólnego.
 *  - Odfiltrowuje „Wiadomość z Nieba” oraz codzienne rozważania biblijne (już są w LUMI MESS).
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

  // Wykluczamy treści, które już są na co dzień obecne w LUMI MESS.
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
    // Własny wpis-link bez treści dedykowanej kierujący wyłącznie na główną /Tablica bez kotwicy
    var dest = getDedicatedUrl(item);
    if (!dest) return true;
    return false;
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
    // Nie pokazuj drugiego linku, jeśli prowadzi dokładnie tam samo.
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
    return src.length > 155 ? src.slice(0, 152).trim() + '…' : src;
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
    loading: false,
    items: [],
    activeCat: 'all'
  };

  function injectStyles() {
    if (document.getElementById('lumiEcoFeedStyles')) return;
    var st = document.createElement('style');
    st.id = 'lumiEcoFeedStyles';
    st.textContent = [
      '.lumi-eco-entry{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;margin:0 0 14px;padding:12px 14px;border-radius:16px;border:1px solid #E2E8F0;background:#FFFFFF;color:#0F172A;font:inherit;text-align:left;cursor:pointer;min-height:56px;box-shadow:0 2px 10px rgba(15,23,42,.05);transition:transform .15s,border-color .15s}',
      '.lumi-eco-entry:hover{border-color:#FF7A00;transform:translateY(-1px)}',
      '.lumi-eco-entry-left{display:flex;align-items:center;gap:11px;min-width:0}',
      '.lumi-eco-entry-ico{width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,#FF8C33,#FF7A00);color:#FFF;display:grid;place-items:center;flex-shrink:0}',
      '.lumi-eco-entry-ico svg{width:20px;height:20px}',
      '.lumi-eco-entry-txt strong{display:block;font-size:.95rem;font-weight:750;color:#0F172A;line-height:1.2}',
      '.lumi-eco-entry-txt span{display:block;font-size:.78rem;color:#64748B;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.lumi-eco-entry-go{flex-shrink:0;font-size:.78rem;font-weight:700;color:#FF7A00;background:#FFF7ED;border:1px solid #FED7AA;border-radius:999px;padding:6px 11px}',
      '#btnLumiEcoNewsHeader{width:40px;height:40px;min-width:40px;min-height:40px;border-radius:12px;border:1px solid #FED7AA;background:#FFF7ED;color:#C2410C;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;padding:0}',
      '#btnLumiEcoNewsHeader:hover{background:#FF7A00;border-color:#FF7A00;color:#FFFFFF}',
      '#btnLumiEcoNewsHeader svg{width:19px;height:19px}',
      '.lumi-eco-more-btn{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:10px 14px;border-radius:14px;border:1px solid #FED7AA;background:#FFF7ED;color:#0F172A;font:inherit;font-size:.92rem;font-weight:700;cursor:pointer;text-align:left}',
      '.lumi-eco-more-btn svg{width:19px;height:19px;color:#FF7A00;flex-shrink:0}',
      '#lumiEcoNewsPanel{position:fixed;inset:0;z-index:2147483645;background:rgba(15,23,42,.48);display:flex;align-items:flex-end;justify-content:center;padding:0}',
      '#lumiEcoNewsPanel[hidden]{display:none!important}',
      '.lumi-eco-sheet{background:#FFFFFF;color:#0F172A;width:100%;max-width:720px;max-height:92vh;height:92vh;border-radius:22px 22px 0 0;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -12px 40px rgba(15,23,42,.22)}',
      '@media(min-width:760px){#lumiEcoNewsPanel{align-items:center;padding:20px}.lumi-eco-sheet{height:84vh;border-radius:22px}}',
      '.lumi-eco-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-bottom:1px solid #E2E8F0;background:#FFFFFF}',
      '.lumi-eco-head h2{margin:0;font-size:1.08rem;font-weight:800;color:#0F172A;line-height:1.2}',
      '.lumi-eco-head p{margin:2px 0 0;font-size:.76rem;color:#64748B}',
      '.lumi-eco-close{width:44px;height:44px;border-radius:50%;border:1px solid #E2E8F0;background:#F8FAFC;color:#0F172A;font-size:1.3rem;cursor:pointer;display:grid;place-items:center;flex-shrink:0}',
      '.lumi-eco-filters{display:flex;gap:8px;overflow-x:auto;padding:10px 16px;border-bottom:1px solid #F1F5F9;background:#FFFFFF;scrollbar-width:none}',
      '.lumi-eco-filters::-webkit-scrollbar{display:none}',
      '.lumi-eco-pill{flex:0 0 auto;min-height:36px;padding:0 13px;border-radius:999px;border:1px solid #E2E8F0;background:#F8FAFC;color:#334155;font-size:.82rem;font-weight:650;cursor:pointer}',
      '.lumi-eco-pill.is-active{background:#FF7A00;border-color:#FF7A00;color:#FFFFFF}',
      '.lumi-eco-body{flex:1;overflow-y:auto;padding:14px 16px calc(24px + env(safe-area-inset-bottom,0px));background:#F8FAFC;display:flex;flex-direction:column;gap:12px}',
      '.lumi-eco-card{background:#FFFFFF;border:1px solid #E2E8F0;border-radius:16px;overflow:hidden;box-shadow:0 2px 8px rgba(15,23,42,.04)}',
      '.lumi-eco-thumb{display:block;width:100%;aspect-ratio:16/9;max-height:220px;object-fit:cover;background:#0F172A}',
      '.lumi-eco-card-in{padding:12px 14px 14px}',
      '.lumi-eco-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;font-size:.74rem;color:#64748B}',
      '.lumi-eco-badge{background:#FFF7ED;color:#C2410C;border:1px solid #FED7AA;padding:2px 8px;border-radius:999px;font-weight:750;font-size:.7rem}',
      '.lumi-eco-title{margin:0 0 6px;font-size:1rem;font-weight:780;line-height:1.3;color:#0F172A}',
      '.lumi-eco-excerpt{margin:0 0 12px;font-size:.87rem;line-height:1.45;color:#475569}',
      '.lumi-eco-actions{display:flex;align-items:center;flex-wrap:wrap;gap:10px}',
      '.lumi-eco-cta{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border-radius:12px;background:#FF7A00;color:#FFFFFF!important;text-decoration:none!important;font-weight:750;font-size:.88rem}',
      '.lumi-eco-cta:hover{background:#FF8C33}',
      '.lumi-eco-tablica{display:inline-flex;align-items:center;min-height:44px;padding:0 10px;color:#475569!important;text-decoration:none!important;font-size:.82rem;font-weight:650}',
      '.lumi-eco-tablica:hover{color:#FF7A00!important}',
      '.lumi-eco-state{padding:28px 16px;text-align:center;color:#64748B;font-size:.9rem}'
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
      '      <h2 id="lumiEcoNewsTitle">Aktualności CC</h2>',
      '      <p>Nowości z ekosystemu (bez Wiadomości z Nieba i rozważań dnia)</p>',
      '    </div>',
      '    <button type="button" class="lumi-eco-close" id="lumiEcoClose" aria-label="Zamknij Aktualności CC">×</button>',
      '  </div>',
      '  <div class="lumi-eco-filters" id="lumiEcoFilters" role="tablist" aria-label="Kategorie aktualności"></div>',
      '  <div class="lumi-eco-body" id="lumiEcoBody"><div class="lumi-eco-state">Wczytywanie aktualności…</div></div>',
      '</div>'
    ].join('\n');
    document.body.appendChild(wrap);

    wrap.addEventListener('click', function (e) {
      if (e.target === wrap) closePanel();
    });
    var closeBtn = wrap.querySelector('#lumiEcoClose');
    if (closeBtn) closeBtn.addEventListener('click', closePanel);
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
      body.innerHTML = '<div class="lumi-eco-state">Brak aktualności w tej kategorii.</div>';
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
      var ctaLabel = (it.cta && it.cta.label) ? String(it.cta.label).slice(0, 42) : 'Otwórz →';
      var isMail = /^mailto:/i.test(dest);
      var extAttr = (/^https?:\/\//i.test(dest) && !isMail) ? ' target="_blank" rel="noopener"' : '';
      var tablicaLink = tablica
        ? '<a class="lumi-eco-tablica" href="' + esc(tablica) + '" target="_blank" rel="noopener" data-eco-target="tablica" data-eco-id="' + esc(it.id || '') + '">Komentarze na Tablicy</a>'
        : '';

      return [
        '<article class="lumi-eco-card">',
        '  <a href="' + esc(dest) + '"' + extAttr + ' data-eco-target="dedicated" data-eco-id="' + esc(it.id || '') + '">',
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
    if (state.loaded || state.loading) return;
    state.loading = true;
    fetch(FEED_URL, { cache: 'no-cache', credentials: 'omit' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (data) {
        var raw = Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : []);
        state.items = filterItems(raw);
        state.loaded = true;
        state.loading = false;
        renderFilters();
        renderList();
      })
      .catch(function () {
        state.loading = false;
        var body = document.getElementById('lumiEcoBody');
        if (body) body.innerHTML = '<div class="lumi-eco-state">Nie udało się wczytać aktualności. Spróbuj ponownie za chwilę.</div>';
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

  var NEWS_ICON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/></svg>';

  function mountHeaderButton() {
    if (document.getElementById('btnLumiEcoNewsHeader')) return;
    var actions = document.querySelector('#directMessagesModal .chat-header-actions');
    if (!actions) return;
    injectStyles();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnLumiEcoNewsHeader';
    btn.setAttribute('aria-label', 'Aktualności CC');
    btn.setAttribute('title', 'Aktualności CC');
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-controls', 'lumiEcoNewsPanel');
    btn.innerHTML = NEWS_ICON_SVG;
    btn.addEventListener('click', openPanel);
    actions.insertBefore(btn, actions.firstChild);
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
    btn.innerHTML = NEWS_ICON_SVG + '<span>Aktualności CC</span>';
    btn.addEventListener('click', function () {
      var sheet = document.getElementById('lumiMoreRooms');
      if (sheet && typeof sheet.close === 'function' && sheet.open) sheet.close();
      openPanel();
    });
    list.insertBefore(btn, list.firstChild);
  }

  function mountEntryButton() {
    injectStyles();
    mountHeaderButton();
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
          '  <span class="lumi-eco-entry-txt"><strong>Aktualności CC</strong><span>Nowości, projekty, Biblia i media</span></span>',
          '</span>',
          '<span class="lumi-eco-entry-go">Otwórz</span>'
        ].join('');
        btn.addEventListener('click', openPanel);
        dir.insertBefore(btn, dir.firstChild);
      }
    }
    if (typeof MutationObserver === 'function' && document.body && !window._lumiEcoObs) {
      window._lumiEcoObs = new MutationObserver(function () {
        mountHeaderButton();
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
