(function () {
  'use strict';

  var PLANS_KEY = 'bcc_reading_plans_v1';

  var ctxCache = {
    atlas: null,
    timeline: null,
    plans: null,
    commentaries: null
  };

  var s3 = {
    ctxSubtab: 'atlas',
    pracSubtab: 'plans',
    activeMap: 'holy-land',
    selectedPlaceId: 'jerusalem',
    activeRoutes: {
      'route-exodus': true,
      'route-jesus': true,
      'route-paul': true
    },
    tlGroup: 'all',
    tlQuery: '',
    activePlanId: 'jana-21',
    activePlanChunk: 0,
    confirmResetPlanId: null,
    commQuery: '',
    commBook: 'all',
    commFocusKey: null
  };

  // Non-overlapping label offsets per map so SVG place labels never collide
  var LABEL_OFFSETS = {
    'holy-land': {
      'jerusalem': { dx: -10, dy: -4, anchor: 'end' },
      'bethany': { dx: 10, dy: 14, anchor: 'start' },
      'bethlehem': { dx: -10, dy: 12, anchor: 'end' },
      'hebron': { dx: -10, dy: 5, anchor: 'end' },
      'jericho': { dx: 10, dy: -8, anchor: 'start' },
      'jordan': { dx: 12, dy: 10, anchor: 'start' },
      'bethel': { dx: -10, dy: -2, anchor: 'end' },
      'shechem': { dx: 10, dy: 5, anchor: 'start' },
      'samaria': { dx: -10, dy: -3, anchor: 'end' },
      'carmel': { dx: -10, dy: -2, anchor: 'end' },
      'caesarea-mar': { dx: -10, dy: 5, anchor: 'end' },
      'nazareth': { dx: -10, dy: 14, anchor: 'end' },
      'cana': { dx: 0, dy: -16, anchor: 'end' },
      'galilee-sea': { dx: 13, dy: 12, anchor: 'start' },
      'capernaum': { dx: 11, dy: -7, anchor: 'start' },
      'caesarea-phi': { dx: 10, dy: 4, anchor: 'start' },
      'sinai': { dx: 12, dy: 5, anchor: 'start' },
      'damascus': { dx: -10, dy: 4, anchor: 'end' }
    },
    'mediterranean': {
      'rome': { dx: 10, dy: 4, anchor: 'start' },
      'corinth': { dx: -10, dy: 14, anchor: 'end' },
      'ephesus': { dx: 10, dy: -6, anchor: 'start' },
      'antioch': { dx: 10, dy: -5, anchor: 'start' },
      'damascus': { dx: 11, dy: -4, anchor: 'start' },
      'caesarea-mar': { dx: -10, dy: -4, anchor: 'end' },
      'jerusalem': { dx: 11, dy: 7, anchor: 'start' },
      'sinai': { dx: 10, dy: 6, anchor: 'start' },
      'egypt': { dx: -10, dy: 5, anchor: 'end' },
      'babylon': { dx: -10, dy: -6, anchor: 'end' }
    }
  };

  function core() {
    return window.__bccStudiumCore;
  }

  function parseRefSpec(spec) {
    var m = String(spec || '').trim().match(/^([1-3]?[A-Z]{2,3})\.(\d+)\.(\d+)(?:-(\d+))?$/);
    if (!m) return null;
    return {
      bookId: m[1],
      ch: Number(m[2]),
      vStart: Number(m[3]),
      vEnd: m[4] ? Number(m[4]) : Number(m[3])
    };
  }

  function formatRefLabel(spec) {
    var c = core();
    var p = parseRefSpec(spec);
    if (!p || !c) return spec;
    var b = c.state.booksById[p.bookId];
    var sh = b ? b.short : p.bookId;
    return sh + ' ' + p.ch + ',' + p.vStart + (p.vEnd !== p.vStart ? '–' + p.vEnd : '');
  }

  async function fetchPassageHtml(spec, maxVerses) {
    var c = core();
    var p = parseRefSpec(spec);
    if (!p || !c) return '';
    var pack = await c.getTextPack(p.bookId);
    var chObj = (pack && pack.ch && pack.ch[String(p.ch)]) || {};
    var limit = Math.min(p.vEnd, p.vStart + (maxVerses || 10));
    var out = [];
    for (var v = p.vStart; v <= limit; v++) {
      if (chObj[String(v)]) {
        out.push('<sup>' + v + '</sup> ' + c.escapeHtml(chObj[String(v)]));
      }
    }
    if (p.vEnd > limit) out.push('<em>(… ciąg dalszy w czytniku BCC)</em>');
    return out.join(' ');
  }

  function loadPlansProgress() {
    try {
      var raw = localStorage.getItem(PLANS_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function savePlansProgress(obj) {
    try {
      localStorage.setItem(PLANS_KEY, JSON.stringify(obj));
    } catch (_) {}
  }

  async function loadAtlas() {
    if (!ctxCache.atlas) ctxCache.atlas = await core().fetchJson('/data/bcc-study/context/atlas.json');
    return ctxCache.atlas;
  }

  async function loadTimeline() {
    if (!ctxCache.timeline) ctxCache.timeline = await core().fetchJson('/data/bcc-study/context/timeline.json');
    return ctxCache.timeline;
  }

  async function loadPlans() {
    if (!ctxCache.plans) ctxCache.plans = await core().fetchJson('/data/bcc-study/context/reading-plans.json');
    return ctxCache.plans;
  }

  async function loadCommentaries() {
    if (!ctxCache.commentaries) ctxCache.commentaries = await core().fetchJson('/data/bcc-study/context/commentaries.json');
    return ctxCache.commentaries;
  }

  function createRefChipsRow(refs, previewBox) {
    var c = core();
    var row = document.createElement('div');
    row.className = 'st-quick-chips';
    row.style.marginBottom = '4px';

    refs.forEach(function (spec) {
      var p = parseRefSpec(spec);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'st-chip';
      btn.setAttribute('data-ref-chip', spec);
      btn.textContent = formatRefLabel(spec);
      btn.addEventListener('click', async function () {
        if (!previewBox) return;
        if (!previewBox.hidden && previewBox.getAttribute('data-active-ref') === spec) {
          previewBox.hidden = true;
          previewBox.removeAttribute('data-active-ref');
          return;
        }
        previewBox.hidden = false;
        previewBox.setAttribute('data-active-ref', spec);
        previewBox.innerHTML = 'Wczytywanie wersetu z BCC PL...';
        try {
          var html = await fetchPassageHtml(spec, 10);
          var link = p ? c.verseUrl(p.bookId, p.ch, p.vStart) : '/biblia-christian-culture/';
          previewBox.innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">' +
              '<strong style="font-family:var(--sans);font-size:13px;color:var(--st-accent-strong);">' + c.escapeHtml(formatRefLabel(spec)) + ' (BCC PL)</strong>' +
              '<a href="' + link + '" style="font-family:var(--sans);font-size:12.5px;color:var(--st-accent-strong);font-weight:600;">Czytaj w czytniku BCC →</a>' +
            '</div>' +
            '<div>' + html + '</div>';
        } catch (_) {
          previewBox.innerHTML = 'Nie udało się wczytać wersetu.';
        }
      });
      row.appendChild(btn);
    });
    return row;
  }

  // ==================== TAB 8: MAPA ZIEMI BIBLIJNEJ (SVG) ====================
  function buildHolyLandSvg(atlas) {
    var c = core();
    var places = (atlas.places || []).filter(function (p) { return p.map.indexOf('holy-land') !== -1; });
    var routes = (atlas.routes || []).filter(function (r) { return r.map === 'holy-land'; });
    var byId = {};
    places.forEach(function (p) { byId[p.id] = p; });

    // Coastline & waters computed from exact projectHolyLand(lat, lon) formula (viewBox 0 0 600 720)
    var svgParts = [
      '<svg class="st-atlas-svg" viewBox="0 0 600 720" role="img" aria-label="Interaktywna Mapa Ziemi Świętej">',
      '  <rect x="0" y="0" width="600" height="720" fill="var(--st-map-sea)" />',
      // Main Levant + Transjordan + Sinai landmass
      '  <path class="st-map-land" d="M 395,0 L 600,0 L 600,720 L 245,720 L 318,503 L 228,680 L 143,665 L 94,680 L 35,540 L 0,480 L 0,320 L 40,314 L 112,323 L 228,280 L 282,217 L 307,166 L 327,128 L 345,100 L 395,40 Z" />',
      // Gulf of Aqaba & Gulf of Suez waters
      '  <path class="st-map-water" d="M 318,503 L 326,515 L 254,720 L 210,720 L 298,530 Z" />',
      '  <path class="st-map-water" d="M 0,475 L 94,680 L 118,720 L 60,720 L 0,585 Z" />',
      // Sea of Galilee (exact GPS center x=432, y=129)
      '  <ellipse class="st-map-water" cx="432" cy="129" rx="11" ry="16" />',
      // Jordan River (from Mount Hermon / Caesarea Philippi -> Galilee -> Dead Sea)
      '  <path class="st-map-river" d="M 446,80 L 434,113 M 432,145 C 428,175 430,208 425,241 L 424,252" />',
      // Dead Sea (lat 31.05..31.76, lon 35.35..35.56)
      '  <path class="st-map-water" d="M 402,250 L 426,250 L 428,290 L 422,331 L 396,330 L 392,292 Z" />',
      // Geographic labels
      '  <text class="st-map-geo-label" x="118" y="160">MORZE ŚRÓDZIEMNE</text>',
      '  <text class="st-map-geo-label" x="440" y="296">MORZE MARTWE</text>',
      '  <text class="st-map-geo-label" x="132" y="470">PUSTYNIA SYNAJ</text>',
      '  <text class="st-map-geo-label" x="456" y="430">ZAT. AKABA / EDOM</text>',
      '  <text class="st-map-geo-label" x="462" y="182">ZAAJORDANIE</text>'
    ];

    routes.forEach(function (r) {
      if (!s3.activeRoutes[r.id]) return;
      var pts = r.points.map(function (pid) {
        var pl = byId[pid];
        return pl && pl.xy['holy-land'] ? (pl.xy['holy-land'].x + ',' + pl.xy['holy-land'].y) : null;
      }).filter(Boolean);
      if (pts.length >= 2) {
        svgParts.push('  <polyline class="st-map-route" stroke="' + c.escapeHtml(r.color) + '" points="' + pts.join(' ') + '" />');
      }
    });

    places.forEach(function (p) {
      var xy = p.xy['holy-land'];
      if (!xy) return;
      var isAct = s3.selectedPlaceId === p.id;
      var off = (LABEL_OFFSETS['holy-land'] && LABEL_OFFSETS['holy-land'][p.id]) || { dx: 10, dy: 4, anchor: 'start' };
      svgParts.push(
        '  <g class="st-map-pin' + (isAct ? ' is-active' : '') + '" role="button" tabindex="0" data-atlas-pin="' + c.escapeHtml(p.id) + '" aria-label="' + c.escapeHtml(p.name) + ' (' + c.escapeHtml(p.region) + ')">' +
        '    <circle class="st-map-pin-halo" cx="' + xy.x + '" cy="' + xy.y + '" r="16" />' +
        '    <circle class="st-map-pin-dot" cx="' + xy.x + '" cy="' + xy.y + '" r="' + (isAct ? '7.5' : '5.5') + '" />' +
        '    <text class="st-map-label" x="' + (xy.x + off.dx) + '" y="' + (xy.y + off.dy) + '" text-anchor="' + off.anchor + '">' + c.escapeHtml(p.name) + '</text>' +
        '  </g>'
      );
    });

    svgParts.push('</svg>');
    return svgParts.join('\n');
  }

  function buildMediterraneanSvg(atlas) {
    var c = core();
    var places = (atlas.places || []).filter(function (p) { return p.map.indexOf('mediterranean') !== -1; });
    var routes = (atlas.routes || []).filter(function (r) { return r.map === 'mediterranean'; });
    var byId = {};
    places.forEach(function (p) { byId[p.id] = p; });

    // Schematic Mediterranean geography matching exact projectMed(lat, lon) (viewBox 0 0 760 440)
    var svgParts = [
      '<svg class="st-atlas-svg" viewBox="0 0 760 440" role="img" aria-label="Interaktywna Mapa Świata Biblijnego i podróży Pawła">',
      '  <rect x="0" y="0" width="760" height="440" fill="var(--st-map-sea)" />',
      // Northern Europe / Italy / Balkans / Greece
      '  <path class="st-map-land" d="M 0,0 L 325,0 L 330,112 L 295,122 L 280,152 L 270,185 L 250,175 L 236,138 L 210,110 L 175,62 L 138,76 L 154,118 L 134,158 L 116,144 L 110,115 L 65,78 L 22,52 L 0,48 Z" />',
      // Sicily & Crete
      '  <polygon class="st-map-land" points="86,162 114,160 108,180 88,175" />',
      '  <polygon class="st-map-land" points="282,214 334,216 330,226 280,223" />',
      // Asia Minor (Anatolia) + Levant + Mesopotamia + Arabia + Egypt (East & South land arc)
      '  <path class="st-map-land" d="M 340,96 L 545,92 L 620,65 L 760,65 L 760,440 L 496,440 L 474,365 L 456,332 L 454,440 L 0,440 L 0,295 L 145,286 L 265,304 L 385,310 L 444,312 L 478,322 L 492,296 L 502,255 L 516,204 L 494,194 L 420,192 L 352,188 L 344,148 Z" />',
      // Cyprus
      '  <ellipse class="st-map-land" cx="467" cy="223" rx="16" ry="7" />',
      // Red Sea Gulf
      '  <path class="st-map-water" d="M 456,332 L 474,365 L 504,440 L 454,440 Z" />',
      // Nile River
      '  <path class="st-map-river" d="M 439,317 C 436,356 434,394 438,440" />',
      // Euphrates & Tigris Rivers
      '  <path class="st-map-river" d="M 592,155 C 625,205 660,248 682,282 C 708,315 734,342 758,364" />',
      '  <path class="st-map-river" d="M 628,145 C 662,190 695,232 718,280 C 734,312 746,338 758,360" />',
      // Labels
      '  <text class="st-map-geo-label" x="150" y="246">MORZE ŚRÓDZIEMNE</text>',
      '  <text class="st-map-geo-label" x="405" y="148">AZJA MNIEJSZA</text>',
      '  <text class="st-map-geo-label" x="590" y="240">MEZOPOTAMIA</text>',
      '  <text class="st-map-geo-label" x="355" y="382">EGIPT · NIL</text>',
      '  <text class="st-map-geo-label" x="612" y="392">ARABIA</text>'
    ];

    routes.forEach(function (r) {
      if (!s3.activeRoutes[r.id]) return;
      var pts = r.points.map(function (pid) {
        var pl = byId[pid];
        return pl && pl.xy.mediterranean ? (pl.xy.mediterranean.x + ',' + pl.xy.mediterranean.y) : null;
      }).filter(Boolean);
      if (pts.length >= 2) {
        svgParts.push('  <polyline class="st-map-route" stroke="' + c.escapeHtml(r.color) + '" points="' + pts.join(' ') + '" />');
      }
    });

    places.forEach(function (p) {
      var xy = p.xy.mediterranean;
      if (!xy) return;
      var isAct = s3.selectedPlaceId === p.id;
      var off = (LABEL_OFFSETS.mediterranean && LABEL_OFFSETS.mediterranean[p.id]) || { dx: 10, dy: 4, anchor: 'start' };
      svgParts.push(
        '  <g class="st-map-pin' + (isAct ? ' is-active' : '') + '" role="button" tabindex="0" data-atlas-pin="' + c.escapeHtml(p.id) + '" aria-label="' + c.escapeHtml(p.name) + ' (' + c.escapeHtml(p.region) + ')">' +
        '    <circle class="st-map-pin-halo" cx="' + xy.x + '" cy="' + xy.y + '" r="15" />' +
        '    <circle class="st-map-pin-dot" cx="' + xy.x + '" cy="' + xy.y + '" r="' + (isAct ? '7' : '5') + '" />' +
        '    <text class="st-map-label" x="' + (xy.x + off.dx) + '" y="' + (xy.y + off.dy) + '" text-anchor="' + off.anchor + '">' + c.escapeHtml(p.name) + '</text>' +
        '  </g>'
      );
    });

    svgParts.push('</svg>');
    return svgParts.join('\n');
  }

  async function renderAtlasView() {
    var c = core();
    var statusEl = document.getElementById('stCtxStatus');
    var container = document.getElementById('stCtxContent');
    if (!container) return;

    if (statusEl) statusEl.textContent = 'Wczytywanie Interaktywnej Mapy Ziemi Biblijnej...';
    var atlas = await loadAtlas();
    var mapPlaces = (atlas.places || []).filter(function (p) { return p.map.indexOf(s3.activeMap) !== -1; });
    var mapRoutes = (atlas.routes || []).filter(function (r) { return r.map === s3.activeMap; });

    var selected = mapPlaces.find(function (p) { return p.id === s3.selectedPlaceId; }) || mapPlaces[0];
    if (selected) s3.selectedPlaceId = selected.id;

    if (statusEl) {
      statusEl.textContent = (s3.activeMap === 'holy-land'
        ? 'Mapa Ziemi Świętej: ' + mapPlaces.length + ' miejsc i ' + mapRoutes.length + ' szlaki historyczne.'
        : 'Mapa Świata Biblijnego (Śródziemnomorze i Mezopotamia): ' + mapPlaces.length + ' miejsc i szlak misyjny Pawła.') +
        ' Kliknij punkt na mapie lub nazwę poniżej, aby otworzyć opis i wersety BCC PL.';
    }

    container.innerHTML = '';

    var layout = document.createElement('div');
    layout.className = 'st-atlas-layout';

    // Left: SVG Map card
    var mapCard = document.createElement('div');
    mapCard.className = 'st-atlas-map-card';

    var ctrlRow = document.createElement('div');
    ctrlRow.className = 'st-atlas-controls';
    ctrlRow.innerHTML =
      '<div class="st-subtabs" style="margin:0;" role="group" aria-label="Skala mapy">' +
        '<button type="button" class="st-subtab" data-atlas-map="holy-land" aria-pressed="' + (s3.activeMap === 'holy-land' ? 'true' : 'false') + '">Ziemia Święta (18)</button>' +
        '<button type="button" class="st-subtab" data-atlas-map="mediterranean" aria-pressed="' + (s3.activeMap === 'mediterranean' ? 'true' : 'false') + '">Świat Biblijny (10)</button>' +
      '</div>';
    mapCard.appendChild(ctrlRow);

    var svgWrap = document.createElement('div');
    svgWrap.innerHTML = s3.activeMap === 'holy-land' ? buildHolyLandSvg(atlas) : buildMediterraneanSvg(atlas);
    mapCard.appendChild(svgWrap);

    if (mapRoutes.length) {
      var legend = document.createElement('div');
      legend.className = 'st-route-legend';
      mapRoutes.forEach(function (r) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'st-route-toggle';
        btn.setAttribute('data-route-toggle', r.id);
        btn.setAttribute('aria-pressed', s3.activeRoutes[r.id] ? 'true' : 'false');
        btn.innerHTML = '<span class="st-route-swatch" style="background:' + c.escapeHtml(r.color) + ';"></span>' + c.escapeHtml(r.name);
        btn.addEventListener('click', function () {
          s3.activeRoutes[r.id] = !s3.activeRoutes[r.id];
          renderAtlasView();
        });
        legend.appendChild(btn);
      });
      mapCard.appendChild(legend);
    }

    // Accessible 44px button strip for mobile & keyboard selection
    var strip = document.createElement('div');
    strip.className = 'st-atlas-places-strip';
    strip.setAttribute('aria-label', 'Lista miejsc na aktywnej mapie');
    mapPlaces.forEach(function (pl) {
      var pBtn = document.createElement('button');
      pBtn.type = 'button';
      pBtn.className = 'st-atlas-place-btn';
      pBtn.setAttribute('data-atlas-list-btn', pl.id);
      pBtn.setAttribute('aria-pressed', pl.id === s3.selectedPlaceId ? 'true' : 'false');
      pBtn.textContent = pl.name;
      pBtn.addEventListener('click', function () {
        s3.selectedPlaceId = pl.id;
        renderAtlasView();
      });
      strip.appendChild(pBtn);
    });
    mapCard.appendChild(strip);

    // Wire map switcher buttons & SVG pin clicks
    mapCard.querySelectorAll('[data-atlas-map]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        s3.activeMap = btn.getAttribute('data-atlas-map');
        renderAtlasView();
      });
    });
    mapCard.querySelectorAll('[data-atlas-pin]').forEach(function (pin) {
      var selectPin = function () {
        s3.selectedPlaceId = pin.getAttribute('data-atlas-pin');
        renderAtlasView();
      };
      pin.addEventListener('click', selectPin);
      pin.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectPin();
        }
      });
    });

    layout.appendChild(mapCard);

    // Right: Selected Place Detail Card
    var detail = document.createElement('div');
    detail.className = 'st-atlas-detail';
    detail.id = 'stAtlasDetailCard';
    if (selected) {
      detail.innerHTML =
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
          '<span class="bcc-prov-pill is-ctx">' + c.escapeHtml(selected.region) + '</span>' +
          '<span class="bcc-prov-pill is-source">' + c.escapeHtml(selected.era) + '</span>' +
          '<span style="font-size:12px;color:var(--muted);">GPS: ' + selected.lat.toFixed(3) + '°N, ' + selected.lon.toFixed(3) + '°E</span>' +
        '</div>' +
        '<h3 style="margin:0;font-family:var(--display);font-size:26px;">' + c.escapeHtml(selected.name) + '</h3>' +
        '<p style="margin:0;font-size:15px;line-height:1.65;">' + c.escapeHtml(selected.desc) + '</p>' +
        '<div style="font-size:12.5px;font-weight:700;color:var(--st-accent-strong);text-transform:uppercase;letter-spacing:0.06em;">Kluczowe wersety (kliknij, aby rozwinąć z BCC PL):</div>';

      var previewBox = document.createElement('div');
      previewBox.className = 'st-ref-preview-box';
      previewBox.hidden = true;
      detail.appendChild(createRefChipsRow(selected.refs || [], previewBox));
      detail.appendChild(previewBox);

      var actionsRow = document.createElement('div');
      actionsRow.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;';
      var concBtn = document.createElement('button');
      concBtn.type = 'button';
      concBtn.className = 'bcc-btn bcc-btn-primary';
      concBtn.textContent = 'Szukaj „' + selected.name.split(' (')[0] + '” w Konkordancji →';
      concBtn.addEventListener('click', function () {
        var cleanName = selected.name.replace(/^Góra\s+|^Rzeka\s+|^Jezioro\s+/i, '').split(' (')[0];
        c.openEntityInConcordance(cleanName);
      });
      actionsRow.appendChild(concBtn);
      detail.appendChild(actionsRow);
    }

    layout.appendChild(detail);
    container.appendChild(layout);
  }

  // ==================== TAB 8: OŚ CZASU HISTORII ZBAWIENIA ====================
  async function renderTimelineView() {
    var c = core();
    var statusEl = document.getElementById('stCtxStatus');
    var container = document.getElementById('stCtxContent');
    if (!container) return;

    if (statusEl) statusEl.textContent = 'Wczytywanie Osi Czasu Historii Zbawienia...';
    var data = await loadTimeline();
    var allEvents = data.events || [];

    container.innerHTML = '';

    var bar = document.createElement('div');
    bar.className = 'st-filters-row';
    bar.innerHTML =
      '<label for="stTlSearch" class="bcc-sr-only">Szukaj na osi czasu</label>' +
      '<input type="search" id="stTlSearch" class="st-input st-search-input" placeholder="Szukaj wydarzenia, epoki lub postaci (np. Abraham, Synaj, Dawid, Pięćdziesiątnica)..." value="' + c.escapeHtml(s3.tlQuery) + '" autocomplete="off" />' +
      '<select id="stTlGroup" class="st-select" aria-label="Testament">' +
        '<option value="all"' + (s3.tlGroup === 'all' ? ' selected' : '') + '>Cała historia zbawienia (21)</option>' +
        '<option value="ot"' + (s3.tlGroup === 'ot' ? ' selected' : '') + '>Stary Testament (15)</option>' +
        '<option value="nt"' + (s3.tlGroup === 'nt' ? ' selected' : '') + '>Nowy Testament (6)</option>' +
      '</select>';
    container.appendChild(bar);

    var listWrap = document.createElement('div');
    listWrap.className = 'st-timeline';
    container.appendChild(listWrap);

    function drawList() {
      var qFold = c.foldPolish(s3.tlQuery);
      var filtered = allEvents.filter(function (ev) {
        if (s3.tlGroup !== 'all' && ev.group !== s3.tlGroup) return false;
        if (!qFold) return true;
        return c.foldPolish(ev.title + ' ' + ev.era + ' ' + ev.desc + ' ' + ev.dateLabel).indexOf(qFold) !== -1;
      });

      if (statusEl) {
        statusEl.textContent = 'Oś Czasu Historii Zbawienia: wyświetlono ' + filtered.length + ' z ' + allEvents.length + ' wydarzeń. Datowanie przedmonarchiczne podano w przybliżeniu historycznym.';
      }

      listWrap.innerHTML = '';
      if (!filtered.length) {
        listWrap.innerHTML = '<div class="st-card"><p style="margin:0;">Brak wydarzeń pasujących do filtra.</p></div>';
        return;
      }

      filtered.forEach(function (ev) {
        var item = document.createElement('article');
        item.className = 'st-timeline-item' + (ev.group === 'nt' ? ' is-nt' : '');
        item.innerHTML =
          '<div class="st-timeline-meta">' +
            '<span class="bcc-prov-pill ' + (ev.group === 'nt' ? 'is-interp' : 'is-source') + '">' + c.escapeHtml(ev.era) + '</span>' +
            '<span class="st-timeline-date">' + c.escapeHtml(ev.dateLabel) + '</span>' +
          '</div>' +
          '<h3 style="margin:0 0 6px;font-family:var(--display);font-size:21px;">' + c.escapeHtml(ev.title) + '</h3>' +
          '<p style="margin:0 0 10px;font-size:14.5px;color:var(--muted);line-height:1.6;">' + c.escapeHtml(ev.desc) + '</p>';

        if (ev.books && ev.books.length) {
          var bRow = document.createElement('div');
          bRow.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;align-items:center;';
          var bLbl = document.createElement('span');
          bLbl.style.cssText = 'font-size:12px;color:var(--muted);';
          bLbl.textContent = 'Księgi:';
          bRow.appendChild(bLbl);
          ev.books.forEach(function (bkId) {
            var bObj = c.state.booksById[bkId];
            if (!bObj) return;
            var a = document.createElement('a');
            a.className = 'st-chip';
            a.style.textDecoration = 'none';
            a.href = '/biblia-christian-culture/' + bObj.slug + '/1/';
            a.textContent = bObj.short;
            bRow.appendChild(a);
          });
          item.appendChild(bRow);
        }

        var prev = document.createElement('div');
        prev.className = 'st-ref-preview-box';
        prev.hidden = true;
        item.appendChild(createRefChipsRow(ev.refs || [], prev));
        item.appendChild(prev);

        listWrap.appendChild(item);
      });
    }

    var searchInput = document.getElementById('stTlSearch');
    var groupSelect = document.getElementById('stTlGroup');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        s3.tlQuery = searchInput.value;
        drawList();
      });
    }
    if (groupSelect) {
      groupSelect.addEventListener('change', function () {
        s3.tlGroup = groupSelect.value;
        drawList();
      });
    }
    drawList();
  }

  async function renderKontekstPanel() {
    if (s3.ctxSubtab === 'timeline') {
      await renderTimelineView();
    } else {
      await renderAtlasView();
    }
  }

  // ==================== TAB 9: PLANY CZYTANIA BIBLII (6 PLANÓW) ====================
  async function renderPlansView() {
    var c = core();
    var statusEl = document.getElementById('stPracStatus');
    var container = document.getElementById('stPracContent');
    if (!container) return;

    if (statusEl) statusEl.textContent = 'Wczytywanie Planów Czytania Biblii...';
    var data = await loadPlans();
    var plans = data.plans || [];
    var progress = loadPlansProgress();

    var activePlan = plans.find(function (p) { return p.id === s3.activePlanId; }) || plans[0];
    if (activePlan) s3.activePlanId = activePlan.id;

    var doneArr = Array.isArray(progress[activePlan.id]) ? progress[activePlan.id] : [];
    var doneSet = new Set(doneArr);
    var pct = activePlan.totalDays ? Math.round((doneSet.size / activePlan.totalDays) * 100) : 0;

    if (statusEl) {
      statusEl.textContent = 'Plany Czytania Biblii: 6 gotowych ścieżek (od 21 do 365 dni) ze 100% linkami do czytnika BCC PL. Twój postęp jest zapisywany prywatnie w przeglądarce i włączany do kopii zapasowej JSON.';
    }

    container.innerHTML = '';

    // Plan selector grid
    var grid = document.createElement('div');
    grid.className = 'st-plans-grid';
    plans.forEach(function (pl) {
      var pDone = Array.isArray(progress[pl.id]) ? progress[pl.id].length : 0;
      var pPct = pl.totalDays ? Math.round((pDone / pl.totalDays) * 100) : 0;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'st-plan-card' + (pl.id === activePlan.id ? ' is-active' : '');
      btn.setAttribute('data-plan-select', pl.id);
      btn.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;">' +
          '<span class="bcc-prov-pill is-ctx">' + c.escapeHtml(pl.level) + ' · ' + pl.totalDays + ' dni</span>' +
          '<strong style="font-size:13px;color:var(--st-accent-strong);">' + pDone + '/' + pl.totalDays + ' (' + pPct + '%)</strong>' +
        '</div>' +
        '<div style="font-family:var(--display);font-size:20px;font-weight:600;">' + c.escapeHtml(pl.name) + '</div>' +
        '<div style="font-size:13px;color:var(--muted);line-height:1.5;">' + c.escapeHtml(pl.desc) + '</div>' +
        '<div class="st-plan-progress-track"><div class="st-plan-progress-fill" style="width:' + pPct + '%;"></div></div>';
      btn.addEventListener('click', function () {
        s3.activePlanId = pl.id;
        s3.activePlanChunk = 0;
        s3.confirmResetPlanId = null;
        renderPlansView();
      });
      grid.appendChild(btn);
    });
    container.appendChild(grid);

    // Active Plan Workspace Card
    var card = document.createElement('div');
    card.className = 'st-card';
    card.id = 'stActivePlanCard';

    var nextUnread = null;
    for (var i = 0; i < activePlan.days.length; i++) {
      if (!doneSet.has(activePlan.days[i].day)) {
        nextUnread = activePlan.days[i];
        break;
      }
    }

    var headHtml =
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:10px;">' +
        '<div>' +
          '<div class="st-eyebrow">' + c.escapeHtml(activePlan.level) + ' · ' + activePlan.totalDays + ' dni</div>' +
          '<h3 style="margin:2px 0 4px;font-family:var(--display);font-size:26px;">' + c.escapeHtml(activePlan.name) + '</h3>' +
          '<p style="margin:0;color:var(--muted);font-size:14px;">' + c.escapeHtml(activePlan.desc) + '</p>' +
        '</div>' +
        '<div style="min-width:200px;flex:0 1 260px;">' +
          '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:5px;">' +
            '<span>Postęp planu</span>' +
            '<span id="stPlanProgressLabel">' + doneSet.size + ' / ' + activePlan.totalDays + ' dni (' + pct + '%)</span>' +
          '</div>' +
          '<div class="st-plan-progress-track"><div class="st-plan-progress-fill" style="width:' + pct + '%;"></div></div>' +
        '</div>' +
      '</div>';
    card.innerHTML = headHtml;

    var toolsRow = document.createElement('div');
    toolsRow.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;';
    if (nextUnread && nextUnread.refs && nextUnread.refs.length) {
      var firstRef = nextUnread.refs[0];
      var jumpLink = document.createElement('a');
      jumpLink.className = 'bcc-btn st-btn-orange';
      jumpLink.href = '/biblia-christian-culture/' + firstRef.slug + '/' + firstRef.c + '/';
      jumpLink.textContent = 'Czytaj Dzień ' + nextUnread.day + ' (' + nextUnread.title + ') →';
      toolsRow.appendChild(jumpLink);
    }
    if (doneSet.size > 0) {
      var resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'bcc-btn';
      resetBtn.textContent = s3.confirmResetPlanId === activePlan.id
        ? 'Potwierdź wyzerowanie tego planu'
        : 'Wyzeruj postęp planu';
      resetBtn.addEventListener('click', function () {
        if (s3.confirmResetPlanId !== activePlan.id) {
          s3.confirmResetPlanId = activePlan.id;
          renderPlansView();
          return;
        }
        var fresh = loadPlansProgress();
        delete fresh[activePlan.id];
        savePlansProgress(fresh);
        s3.confirmResetPlanId = null;
        renderPlansView();
      });
      toolsRow.appendChild(resetBtn);
    }
    card.appendChild(toolsRow);

    // Chunk pagination (30 days per chunk) for 90- and 365-day plans
    var CHUNK_SIZE = 30;
    var totalChunks = Math.ceil(activePlan.days.length / CHUNK_SIZE);
    if (s3.activePlanChunk >= totalChunks) s3.activePlanChunk = 0;

    if (totalChunks > 1) {
      var chunksBar = document.createElement('div');
      chunksBar.className = 'st-plan-chunks';
      chunksBar.setAttribute('aria-label', 'Zakres dni planu');
      for (var chIdx = 0; chIdx < totalChunks; chIdx++) {
        (function (idx) {
          var dStart = idx * CHUNK_SIZE + 1;
          var dEnd = Math.min(activePlan.days.length, (idx + 1) * CHUNK_SIZE);
          var cBtn = document.createElement('button');
          cBtn.type = 'button';
          cBtn.className = 'st-plan-chunk-btn';
          cBtn.setAttribute('data-plan-chunk', String(idx));
          cBtn.setAttribute('aria-pressed', idx === s3.activePlanChunk ? 'true' : 'false');
          cBtn.textContent = 'Dni ' + dStart + '–' + dEnd;
          cBtn.addEventListener('click', function () {
            s3.activePlanChunk = idx;
            renderPlansView();
          });
          chunksBar.appendChild(cBtn);
        })(chIdx);
      }
      card.appendChild(chunksBar);
    }

    var startIdx = s3.activePlanChunk * CHUNK_SIZE;
    var visibleDays = activePlan.days.slice(startIdx, startIdx + CHUNK_SIZE);

    var daysList = document.createElement('div');
    daysList.className = 'st-plan-days-list';
    visibleDays.forEach(function (d) {
      var isDone = doneSet.has(d.day);
      var row = document.createElement('div');
      row.className = 'st-plan-day-row' + (isDone ? ' is-done' : '');

      var left = document.createElement('div');
      left.className = 'st-plan-day-left';

      var chkBtn = document.createElement('button');
      chkBtn.type = 'button';
      chkBtn.className = 'st-plan-check-btn';
      chkBtn.setAttribute('data-plan-day-toggle', activePlan.id + ':' + d.day);
      chkBtn.setAttribute('aria-pressed', isDone ? 'true' : 'false');
      chkBtn.setAttribute('aria-label', (isDone ? 'Odznacz ' : 'Oznacz jako przeczytany ') + 'Dzień ' + d.day);
      chkBtn.textContent = isDone ? '✓' : String(d.day);
      chkBtn.addEventListener('click', function () {
        var cur = loadPlansProgress();
        var arr = Array.isArray(cur[activePlan.id]) ? cur[activePlan.id].slice() : [];
        var pos = arr.indexOf(d.day);
        if (pos === -1) arr.push(d.day);
        else arr.splice(pos, 1);
        arr.sort(function (a, b) { return a - b; });
        cur[activePlan.id] = arr;
        savePlansProgress(cur);
        s3.confirmResetPlanId = null;
        renderPlansView();
      });
      left.appendChild(chkBtn);

      var info = document.createElement('div');
      info.innerHTML =
        '<div style="font-size:12px;font-weight:700;color:var(--st-accent-strong);">Dzień ' + d.day + (isDone ? ' · Przeczytane' : '') + '</div>' +
        '<div style="font-size:14.5px;font-weight:600;">' + c.escapeHtml(d.title) + '</div>';
      left.appendChild(info);
      row.appendChild(left);

      var links = document.createElement('div');
      links.className = 'st-plan-day-links';
      (d.refs || []).forEach(function (r) {
        var a = document.createElement('a');
        a.className = 'bcc-btn';
        a.href = '/biblia-christian-culture/' + r.slug + '/' + r.c + '/';
        a.textContent = r.label + ' →';
        links.appendChild(a);
      });
      row.appendChild(links);
      daysList.appendChild(row);
    });

    card.appendChild(daysList);
    container.appendChild(card);
  }

  // ==================== TAB 9: KOMENTARZE 3-POZIOMOWE (21 ROZDZIAŁÓW) ====================
  async function renderCommentariesView() {
    var c = core();
    var statusEl = document.getElementById('stPracStatus');
    var container = document.getElementById('stPracContent');
    if (!container) return;

    if (statusEl) statusEl.textContent = 'Wczytywanie Komentarzy 3-Poziomowych...';
    var data = await loadCommentaries();
    var allEntries = data.entries || [];

    container.innerHTML = '';

    var notice = document.createElement('div');
    notice.className = 'bcc-method-caution';
    notice.innerHTML =
      '<strong>Poziom 4 — Komentarz redakcyjny Christian Culture (NIE-PISMO):</strong> Poniższe opracowania pomagają zrozumieć kontekst, język oryginału i zastosowanie życiowe, ale nie są natchnionym tekstem Pisma Świętego. Zawsze sprawdzaj komentarz w świetle pełnego tekstu Biblii.';
    container.appendChild(notice);

    var uniqueBooks = [];
    var seenB = {};
    allEntries.forEach(function (e) {
      if (!seenB[e.bookId]) {
        seenB[e.bookId] = true;
        var bObj = c.state.booksById[e.bookId];
        uniqueBooks.push({ id: e.bookId, name: bObj ? bObj.name : e.bookId });
      }
    });

    var bar = document.createElement('div');
    bar.className = 'st-filters-row';
    bar.innerHTML =
      '<label for="stCommSearch" class="bcc-sr-only">Szukaj w komentarzach</label>' +
      '<input type="search" id="stCommSearch" class="st-input st-search-input" placeholder="Szukaj rozdziału lub tematu (np. Stworzenie, Dekalog, Pasterz, Miłość, Wiara)..." value="' + c.escapeHtml(s3.commQuery) + '" autocomplete="off" />' +
      '<select id="stCommBook" class="st-select" aria-label="Filtr księgi">' +
        '<option value="all">Wszystkie księgi (' + allEntries.length + ' rozdziałów)</option>' +
        uniqueBooks.map(function (b) {
          return '<option value="' + c.escapeHtml(b.id) + '"' + (s3.commBook === b.id ? ' selected' : '') + '>' + c.escapeHtml(b.name) + '</option>';
        }).join('') +
      '</select>';
    container.appendChild(bar);

    var listWrap = document.createElement('div');
    listWrap.className = 'st-hit-list';
    container.appendChild(listWrap);

    function drawCards() {
      var qFold = c.foldPolish(s3.commQuery);
      var filtered = allEntries.filter(function (e) {
        if (s3.commBook !== 'all' && e.bookId !== s3.commBook) return false;
        if (!qFold) return true;
        return c.foldPolish(e.title + ' ' + e.quick + ' ' + e.exegetical + ' ' + (e.practical || []).join(' ') + ' ' + e.key).indexOf(qFold) !== -1;
      });

      if (statusEl) {
        statusEl.textContent = 'Komentarze 3-Poziomowe CC: wyświetlono ' + filtered.length + ' z ' + allEntries.length + ' kluczowych rozdziałów (Szybki · Egzegetyczny · Praktyczny).';
      }

      listWrap.innerHTML = '';
      if (!filtered.length) {
        listWrap.innerHTML = '<div class="st-card"><p style="margin:0;">Brak komentarzy pasujących do wyszukiwania.</p></div>';
        return;
      }

      filtered.forEach(function (entry) {
        var bObj = c.state.booksById[entry.bookId];
        var readerHref = bObj ? ('/biblia-christian-culture/' + bObj.slug + '/' + entry.chapter + '/') : '/biblia-christian-culture/';
        var activeLevel = s3.commFocusKey === entry.key ? 'all' : '1';

        var card = document.createElement('article');
        card.className = 'st-comm-card';
        card.setAttribute('data-comm-key', entry.key);
        if (s3.commFocusKey === entry.key) {
          card.style.borderColor = 'var(--st-orange)';
        }

        card.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">' +
            '<div>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">' +
                '<span class="bcc-prov-pill is-interp">Poziom 4 · Komentarz CC (NIE-PISMO)</span>' +
                '<span class="bcc-prov-pill is-source">' + c.escapeHtml(bObj ? bObj.short + ' ' + entry.chapter : entry.key) + '</span>' +
              '</div>' +
              '<h3 style="margin:0;font-family:var(--display);font-size:23px;">' + c.escapeHtml(entry.title) + '</h3>' +
            '</div>' +
            '<a class="bcc-btn" href="' + readerHref + '">Czytaj rozdział w BCC →</a>' +
          '</div>';

        var levelBar = document.createElement('div');
        levelBar.className = 'st-comm-level-bar';
        levelBar.setAttribute('role', 'group');
        levelBar.setAttribute('aria-label', 'Poziom komentarza dla ' + entry.title);

        var bodyBox = document.createElement('div');
        bodyBox.className = 'st-comm-body';

        function renderLevel(lvl) {
          levelBar.querySelectorAll('.st-comm-level-btn').forEach(function (b) {
            b.setAttribute('aria-pressed', b.getAttribute('data-lvl') === lvl ? 'true' : 'false');
          });
          bodyBox.innerHTML = '';

          if (lvl === '1' || lvl === 'all') {
            var p1 = document.createElement('div');
            p1.innerHTML =
              '<div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--st-accent-strong);margin-bottom:4px;">Poziom 1 · Szybki (główne przesłanie)</div>' +
              '<p style="margin:0 0 ' + (lvl === 'all' ? '12px' : '0') + ';">' + c.escapeHtml(entry.quick) + '</p>';
            bodyBox.appendChild(p1);
          }

          if (lvl === '2' || lvl === 'all') {
            var p2 = document.createElement('div');
            p2.innerHTML =
              '<div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--st-accent-strong);margin-bottom:4px;">Poziom 2 · Egzegetyczny (kontekst i język oryginału)</div>' +
              '<p style="margin:0 0 8px;">' + c.escapeHtml(entry.exegetical) + '</p>';
            if (entry.strongs && entry.strongs.length) {
              var sRow = document.createElement('div');
              sRow.className = 'st-quick-chips';
              sRow.style.marginBottom = lvl === 'all' ? '12px' : '0';
              var lbl = document.createElement('span');
              lbl.textContent = 'Hasła Stronga:';
              sRow.appendChild(lbl);
              entry.strongs.forEach(function (sc) {
                var sb = document.createElement('button');
                sb.type = 'button';
                sb.className = 'st-chip';
                sb.setAttribute('data-strong-chip', sc);
                sb.textContent = sc;
                sb.addEventListener('click', function () { c.openStrongInConcordance(sc); });
                sRow.appendChild(sb);
              });
              p2.appendChild(sRow);
            }
            bodyBox.appendChild(p2);
          }

          if (lvl === '3' || lvl === 'all') {
            var p3 = document.createElement('div');
            p3.innerHTML =
              '<div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--st-accent-strong);margin-bottom:6px;">Poziom 3 · Praktyczny (pytania do refleksji i grupy domowej)</div>' +
              '<ol class="st-comm-questions">' +
                (entry.practical || []).map(function (q) { return '<li>' + c.escapeHtml(q) + '</li>'; }).join('') +
              '</ol>';
            bodyBox.appendChild(p3);
          }
        }

        [
          { id: '1', label: '1. Szybki' },
          { id: '2', label: '2. Egzegetyczny' },
          { id: '3', label: '3. Praktyczny' },
          { id: 'all', label: 'Wszystkie 3 poziomy' }
        ].forEach(function (opt) {
          var lb = document.createElement('button');
          lb.type = 'button';
          lb.className = 'st-comm-level-btn';
          lb.setAttribute('data-lvl', opt.id);
          lb.setAttribute('aria-pressed', opt.id === activeLevel ? 'true' : 'false');
          lb.textContent = opt.label;
          lb.addEventListener('click', function () { renderLevel(opt.id); });
          levelBar.appendChild(lb);
        });

        card.appendChild(levelBar);
        card.appendChild(bodyBox);
        renderLevel(activeLevel);

        var prev = document.createElement('div');
        prev.className = 'st-ref-preview-box';
        prev.hidden = true;
        card.appendChild(createRefChipsRow(entry.keyRefs || [], prev));
        card.appendChild(prev);

        listWrap.appendChild(card);
      });
    }

    var searchInput = document.getElementById('stCommSearch');
    var bookSel = document.getElementById('stCommBook');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        s3.commQuery = searchInput.value;
        drawCards();
      });
    }
    if (bookSel) {
      bookSel.addEventListener('change', function () {
        s3.commBook = bookSel.value;
        drawCards();
      });
    }
    drawCards();
  }

  async function renderPraktykaPanel() {
    if (s3.pracSubtab === 'commentaries') {
      await renderCommentariesView();
    } else {
      await renderPlansView();
    }
  }

  // ==================== WIRING ====================
  function syncHashSubParams() {
    var rawHash = (window.location.hash || '').replace(/^#/, '');
    var parts = rawHash.split('&');
    var tab = parts[0] || '';
    var params = new URLSearchParams();
    parts.slice(1).forEach(function (kv) {
      var eq = kv.indexOf('=');
      if (eq > 0) params.set(decodeURIComponent(kv.slice(0, eq)), decodeURIComponent(kv.slice(eq + 1)));
    });
    if (tab === 'kontekst' && params.get('sub') === 'timeline') {
      s3.ctxSubtab = 'timeline';
      document.querySelectorAll('[data-ctx-subtab]').forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-ctx-subtab') === 'timeline' ? 'true' : 'false');
      });
    }
    if (tab === 'praktyka' && params.get('sub') === 'commentaries') {
      s3.pracSubtab = 'commentaries';
      if (params.get('comm')) s3.commFocusKey = params.get('comm').toUpperCase();
      document.querySelectorAll('[data-prac-subtab]').forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-prac-subtab') === 'commentaries' ? 'true' : 'false');
      });
    }
  }

  function wireStage3() {
    document.querySelectorAll('[data-ctx-subtab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        s3.ctxSubtab = btn.getAttribute('data-ctx-subtab');
        document.querySelectorAll('[data-ctx-subtab]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        renderKontekstPanel();
      });
    });

    document.querySelectorAll('[data-prac-subtab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        s3.pracSubtab = btn.getAttribute('data-prac-subtab');
        document.querySelectorAll('[data-prac-subtab]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        renderPraktykaPanel();
      });
    });

    window.addEventListener('bcc:studium-tab', function (ev) {
      syncHashSubParams();
      var tab = ev.detail && ev.detail.tab;
      if (tab === 'kontekst') renderKontekstPanel();
      if (tab === 'praktyka') renderPraktykaPanel();
    });

    syncHashSubParams();
    var c = core();
    if (c && c.state) {
      if (c.state.activeTab === 'kontekst') renderKontekstPanel();
      if (c.state.activeTab === 'praktyka') renderPraktykaPanel();
    }
  }

  if (window.__bccStudiumCore) {
    wireStage3();
  } else {
    window.addEventListener('bcc:studium-ready', wireStage3, { once: true });
  }
})();
