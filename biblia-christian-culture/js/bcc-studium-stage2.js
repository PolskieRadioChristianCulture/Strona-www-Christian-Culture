(function () {
  'use strict';

  var refCache = {
    dict: null,
    topics: null,
    synopsis: null,
    booksIntro: null
  };

  var s2 = {
    refSubtab: 'dict',
    synSubtab: 'gospels'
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
    var limit = Math.min(p.vEnd, p.vStart + (maxVerses || 14));
    var out = [];
    for (var v = p.vStart; v <= limit; v++) {
      if (chObj[String(v)]) {
        out.push('<sup>' + v + '</sup> ' + c.escapeHtml(chObj[String(v)]));
      }
    }
    if (p.vEnd > limit) out.push('<em>(… ciąg dalszy w czytniku BCC)</em>');
    return out.join(' ');
  }

  async function loadDict() {
    if (!refCache.dict) refCache.dict = await core().fetchJson('/data/bcc-study/ref/dictionary.json');
    return refCache.dict;
  }

  async function loadTopics() {
    if (!refCache.topics) refCache.topics = await core().fetchJson('/data/bcc-study/ref/topics.json');
    return refCache.topics;
  }

  async function loadSynopsis() {
    if (!refCache.synopsis) refCache.synopsis = await core().fetchJson('/data/bcc-study/ref/synopsis.json');
    return refCache.synopsis;
  }

  async function loadBooksIntro() {
    if (!refCache.booksIntro) refCache.booksIntro = await core().fetchJson('/data/bcc-study/ref/books-intro.json');
    return refCache.booksIntro;
  }

  // ==================== CONCORDANCE MODE 9: TEMATYCZNA (TOPIKI) ====================
  async function inspectTopic(topic) {
    var c = core();
    var statusEl = document.getElementById('stConcStatus');
    var sumEl = document.getElementById('stConcSummary');
    var freqEl = document.getElementById('stConcFreq');
    var resEl = document.getElementById('stConcResults');
    var pagEl = document.getElementById('stConcPagination');

    if (freqEl) freqEl.innerHTML = '';
    if (pagEl) pagEl.innerHTML = '';
    if (statusEl) {
      statusEl.textContent = 'Temat „' + topic.title + '” (' + topic.cat + '): ' + topic.ot.length + ' filarów ST + ' + topic.nt.length + ' filarów NT.';
    }

    if (sumEl) {
      sumEl.innerHTML = '';
      var card = document.createElement('div');
      card.className = 'st-card';
      card.style.background = 'var(--paper)';
      card.innerHTML =
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px;">' +
          '<span class="bcc-prov-pill is-interp">Poziom 4 · Synteza tematyczna CC</span>' +
          '<span class="bcc-prov-pill is-ctx">' + c.escapeHtml(topic.cat) + '</span>' +
        '</div>' +
        '<h3 style="margin:0 0 6px;">' + c.escapeHtml(topic.title) + '</h3>' +
        '<p style="margin:0 0 10px;color:var(--muted);">' + c.escapeHtml(topic.summary) + '</p>';

      if (topic.strongs && topic.strongs.length) {
        var sRow = document.createElement('div');
        sRow.className = 'st-quick-chips';
        sRow.style.marginBottom = '0';
        var lbl = document.createElement('span');
        lbl.textContent = 'Kluczowe hasła Stronga:';
        sRow.appendChild(lbl);
        topic.strongs.forEach(function (sc) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'st-chip';
          b.textContent = sc;
          b.addEventListener('click', function () { c.openStrongInConcordance(sc); });
          sRow.appendChild(b);
        });
        card.appendChild(sRow);
      }
      sumEl.appendChild(card);
    }

    if (resEl) {
      resEl.innerHTML = '<p class="bcc-status-msg">Wczytywanie wersetów BCC PL...</p>';
      var groups = [
        { label: 'Stary Testament', refs: topic.ot },
        { label: 'Nowy Testament', refs: topic.nt }
      ];
      var booksSet = {};
      topic.ot.concat(topic.nt).forEach(function (r) {
        var p = parseRefSpec(r);
        if (p) booksSet[p.bookId] = true;
      });
      await Promise.all(Object.keys(booksSet).map(function (bId) { return c.getTextPack(bId).catch(function () { return null; }); }));

      resEl.innerHTML = '';
      for (var gi = 0; gi < groups.length; gi++) {
        var grp = groups[gi];
        var hdr = document.createElement('h3');
        hdr.style.cssText = 'font-family:var(--display);font-size:22px;margin:8px 0 4px;';
        hdr.textContent = grp.label + ' (' + grp.refs.length + ')';
        resEl.appendChild(hdr);

        for (var ri = 0; ri < grp.refs.length; ri++) {
          var spec = grp.refs[ri];
          var p = parseRefSpec(spec);
          if (!p) continue;
          var passageHtml = await fetchPassageHtml(spec, 6);
          var hit = document.createElement('article');
          hit.className = 'st-hit-card';
          hit.innerHTML =
            '<div class="st-hit-head">' +
              '<a class="st-hit-ref" href="' + c.verseUrl(p.bookId, p.ch, p.vStart) + '">' + c.escapeHtml(formatRefLabel(spec)) + ' · ' + c.escapeHtml(c.state.booksById[p.bookId]?.name || p.bookId) + ' →</a>' +
              '<button type="button" class="bcc-btn" data-topic-il="' + c.escapeHtml(spec) + '">Słowo po słowie</button>' +
            '</div>' +
            '<p class="st-hit-text">' + passageHtml + '</p>';
          var ilBtn = hit.querySelector('[data-topic-il]');
          if (ilBtn) {
            (function (pp) {
              ilBtn.addEventListener('click', function () { c.openVerseInInterlinear(pp.bookId, pp.ch, pp.vStart); });
            })(p);
          }
          resEl.appendChild(hit);
        }
      }
    }
  }

  async function runTopicConcordance(qRaw) {
    var c = core();
    var statusEl = document.getElementById('stConcStatus');
    var sumEl = document.getElementById('stConcSummary');
    var data = await loadTopics();
    var qFold = c.foldPolish(qRaw || '').trim();
    var list = (data.topics || []).filter(function (t) {
      if (!qFold) return true;
      return c.foldPolish(t.title + ' ' + t.cat + ' ' + t.summary + ' ' + (t.strongs || []).join(' ')).indexOf(qFold) !== -1;
    });

    if (qFold && list.length === 1) {
      return inspectTopic(list[0]);
    }
    if (qFold) {
      var exact = list.find(function (t) { return c.foldPolish(t.title).indexOf(qFold) === 0; });
      if (exact && list.length <= 2) return inspectTopic(exact);
    }

    if (statusEl) {
      statusEl.textContent = list.length
        ? 'Konkordancja Tematyczna (Topiki): ' + list.length + ' wielkich tematów biblijnych (ST + NT). Kliknij temat, aby otworzyć pełny zestaw wersetów BCC PL.'
        : 'Brak tematów pasujących do „' + qRaw + '”. Wyczyść pole, aby zobaczyć wszystkie 24 tematy.';
    }
    if (sumEl) {
      var grid = document.createElement('div');
      grid.className = 'st-grid-3';
      list.forEach(function (t) {
        var card = document.createElement('article');
        card.className = 'st-feature-card';
        card.innerHTML =
          '<span class="bcc-prov-pill is-interp">' + c.escapeHtml(t.cat) + ' · ' + (t.ot.length + t.nt.length) + ' fragm.</span>' +
          '<h3>' + c.escapeHtml(t.title) + '</h3>' +
          '<p>' + c.escapeHtml(t.summary) + '</p>';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bcc-btn bcc-btn-primary';
        btn.textContent = 'Otwórz wersety ST + NT →';
        btn.addEventListener('click', function () { inspectTopic(t); });
        card.appendChild(btn);
        grid.appendChild(card);
      });
      sumEl.appendChild(grid);
    }
  }

  // ==================== TAB 6: SŁOWNIK & ENCYKLOPEDIA 66 KSIĄG ====================
  function syncRefCategories() {
    var sel = document.getElementById('stRefCatSelect');
    if (!sel) return;
    sel.innerHTML = '';
    var opts = [];
    if (s2.refSubtab === 'dict') {
      opts = [
        ['all', 'Wszystkie działy (60)'],
        ['teologia', 'Teologia i doktryna'],
        ['liturgia', 'Liturgia, święta i świątynia'],
        ['historia', 'Historia i realia biblijne'],
        ['proroctwo', 'Proroctwo i apokaliptyka']
      ];
    } else if (s2.refSubtab === 'books') {
      opts = [
        ['all', 'Wszystkie 66 ksiąg (ST + NT)'],
        ['ot', 'Stary Testament (39)'],
        ['nt', 'Nowy Testament (27)'],
        ['Pięcioksiąg', 'Pięcioksiąg (5)'],
        ['Księgi Historyczne', 'Księgi Historyczne (12)'],
        ['Poetyckie i Mądrościowe', 'Poetyckie i Mądrościowe (5)'],
        ['Prorocy Więksi', 'Prorocy Więksi (5)'],
        ['Prorocy Mniejsi', 'Prorocy Mniejsi (12)'],
        ['Ewangelie', 'Ewangelie (4)'],
        ['Listy Pawła', 'Listy Pawła (13)'],
        ['Listy Powszechne', 'Listy Powszechne (8)']
      ];
    } else {
      opts = [
        ['all', 'Wszystkie postaci i miejsca (53)'],
        ['person', 'Postaci biblijne'],
        ['place', 'Miejsca biblijne']
      ];
    }
    opts.forEach(function (pair) {
      var o = document.createElement('option');
      o.value = pair[0];
      o.textContent = pair[1];
      sel.appendChild(o);
    });
  }

  async function renderRefPanel() {
    var c = core();
    if (!c) return;
    var statusEl = document.getElementById('stRefStatus');
    var box = document.getElementById('stRefContent');
    var qFold = c.foldPolish((document.getElementById('stRefSearch')?.value || '').trim());
    var catVal = document.getElementById('stRefCatSelect')?.value || 'all';
    if (!box) return;

    box.innerHTML = '<p class="bcc-status-msg">Wczytywanie aparatu referencyjnego...</p>';

    if (s2.refSubtab === 'dict') {
      var dData = await loadDict();
      var entries = (dData.entries || []).filter(function (e) {
        if (catVal !== 'all' && e.cat !== catVal) return false;
        if (!qFold) return true;
        return c.foldPolish(e.term + ' ' + e.def + ' ' + e.strong + ' ' + e.orig).indexOf(qFold) !== -1;
      });
      if (statusEl) statusEl.textContent = 'Słownik Biblijny CC: wyświetlono ' + entries.length + ' z ' + dData.count + ' haseł. Kliknij werset, aby otworzyć podgląd BCC PL, lub kod Stronga, aby przejść do Konkordancji.';
      box.innerHTML = '';
      if (!entries.length) {
        box.innerHTML = '<p class="bcc-status-note">Brak haseł pasujących do filtra.</p>';
        return;
      }
      entries.forEach(function (e) {
        var card = document.createElement('article');
        card.className = 'st-dict-card';
        var strongCodes = String(e.strong || '').split(/[/,\s]+/).filter(function (x) { return /^[GH]\d{4}$/.test(x); });
        card.innerHTML =
          '<div class="st-dict-head">' +
            '<h3 class="st-dict-term">' + c.escapeHtml(e.term) + '</h3>' +
            (e.orig ? '<span style="color:var(--muted);font-size:15px;">' + c.escapeHtml(e.orig) + '</span>' : '') +
          '</div>' +
          '<p style="margin:0;font-size:14.5px;color:var(--ink);">' + c.escapeHtml(e.def) + '</p>';

        var row = document.createElement('div');
        row.className = 'st-quick-chips';
        row.style.marginBottom = '0';

        strongCodes.forEach(function (sc) {
          var sb = document.createElement('button');
          sb.type = 'button';
          sb.className = 'st-chip';
          sb.setAttribute('data-strong-chip', sc);
          sb.innerHTML = '<strong>' + c.escapeHtml(sc) + '</strong>';
          sb.addEventListener('click', function () { c.openStrongInConcordance(sc); });
          row.appendChild(sb);
        });

        var preview = document.createElement('div');
        preview.className = 'st-ref-preview-box';
        preview.hidden = true;

        (e.refs || []).forEach(function (spec) {
          var rb = document.createElement('button');
          rb.type = 'button';
          rb.className = 'st-chip';
          rb.setAttribute('data-ref-chip', spec);
          rb.textContent = formatRefLabel(spec);
          rb.addEventListener('click', async function () {
            var p = parseRefSpec(spec);
            preview.hidden = false;
            preview.innerHTML = 'Wczytywanie ' + c.escapeHtml(formatRefLabel(spec)) + '...';
            var txt = await fetchPassageHtml(spec, 5);
            preview.innerHTML =
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;font-family:var(--sans);font-size:12.5px;">' +
                '<strong>' + c.escapeHtml(formatRefLabel(spec)) + ' (BCC PL)</strong>' +
                (p ? '<a href="' + c.verseUrl(p.bookId, p.ch, p.vStart) + '">Czytaj w rozdziale →</a>' : '') +
              '</div>' +
              '<div>' + txt + '</div>';
          });
          row.appendChild(rb);
        });

        card.appendChild(row);
        card.appendChild(preview);
        box.appendChild(card);
      });
      return;
    }

    if (s2.refSubtab === 'books') {
      var bData = await loadBooksIntro();
      var books = (bData.books || []).filter(function (b) {
        if (catVal === 'ot' && b.testament !== 'ot') return false;
        if (catVal === 'nt' && b.testament !== 'nt') return false;
        if (catVal !== 'all' && catVal !== 'ot' && catVal !== 'nt' && b.section !== catVal) return false;
        if (!qFold) return true;
        return c.foldPolish(b.name + ' ' + b.short + ' ' + b.author + ' ' + b.genre + ' ' + b.theme + ' ' + b.section).indexOf(qFold) !== -1;
      });
      if (statusEl) statusEl.textContent = 'Wprowadzenia do kanonu Biblii: wyświetlono ' + books.length + ' z 66 ksiąg (autor, czas, gatunek literacki, struktura i kluczowy werset BCC PL).';
      box.innerHTML = '';
      books.forEach(function (b) {
        var card = document.createElement('article');
        card.className = 'st-dict-card';
        card.innerHTML =
          '<div class="st-dict-head">' +
            '<h3 class="st-dict-term">' + c.escapeHtml(b.name) + '</h3>' +
            '<span class="bcc-prov-pill ' + (b.testament === 'ot' ? 'is-source' : 'is-ling') + '">' + c.escapeHtml(b.section) + ' · ' + b.chapters + ' rozdz.</span>' +
          '</div>' +
          '<div class="st-book-meta-grid">' +
            '<div><strong>Autor:</strong> ' + c.escapeHtml(b.author) + '</div>' +
            '<div><strong>Czas:</strong> ' + c.escapeHtml(b.period) + '</div>' +
            '<div><strong>Gatunek:</strong> ' + c.escapeHtml(b.genre) + '</div>' +
          '</div>' +
          '<p style="margin:0;font-size:14.5px;"><strong>Temat przewodni:</strong> ' + c.escapeHtml(b.theme) + '</p>' +
          '<p style="margin:0;font-size:13.5px;color:var(--muted);"><strong>Struktura:</strong> ' + c.escapeHtml(b.outline) + '</p>' +
          '<div class="st-ref-preview-box"><strong>Werset kluczowy (' + c.escapeHtml(formatRefLabel(b.keyRef)) + '):</strong> „' + c.escapeHtml(b.keyVerseText) + '”</div>';

        var actions = document.createElement('div');
        actions.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;';
        var readA = document.createElement('a');
        readA.className = 'bcc-btn bcc-btn-primary';
        readA.href = '/biblia-christian-culture/' + b.slug + '/1/';
        readA.textContent = 'Czytaj ' + b.short + ' 1 →';

        var cmpBtn = document.createElement('button');
        cmpBtn.type = 'button';
        cmpBtn.className = 'bcc-btn';
        cmpBtn.textContent = 'Porównaj (UBG)';
        cmpBtn.addEventListener('click', function () { c.openBookInCompare(b.id); });

        var concBtn = document.createElement('button');
        concBtn.type = 'button';
        concBtn.className = 'bcc-btn';
        concBtn.textContent = 'Konkordancja księgi';
        concBtn.addEventListener('click', function () { c.openBookInConcordance(b.id); });

        actions.appendChild(readA);
        actions.appendChild(cmpBtn);
        actions.appendChild(concBtn);
        card.appendChild(actions);
        box.appendChild(card);
      });
      return;
    }

    // Encyklopedia Postaci i Miejsc (53)
    var entData = await c.getEntities();
    var ents = (entData.entities || []).filter(function (e) {
      if (catVal !== 'all' && e.type !== catVal) return false;
      if (!qFold) return true;
      return c.foldPolish(e.namePl + ' ' + e.nameEn + ' ' + e.role + ' ' + e.era + ' ' + e.description).indexOf(qFold) !== -1;
    });
    if (statusEl) statusEl.textContent = 'Encyklopedia Postaci i Miejsc: wyświetlono ' + ents.length + ' haseł z dokładną liczbą wystąpień w BCC PL.';
    box.innerHTML = '';
    ents.forEach(function (ent) {
      var card = document.createElement('article');
      card.className = 'st-dict-card';
      card.innerHTML =
        '<div class="st-dict-head">' +
          '<h3 class="st-dict-term">' + c.escapeHtml(ent.namePl) + '</h3>' +
          '<span class="bcc-prov-pill ' + (ent.type === 'person' ? 'is-source' : 'is-ctx') + '">' + (ent.type === 'person' ? 'Postać' : 'Miejsce') + ' · ' + c.formatNumber(ent.c) + ' wyst.</span>' +
        '</div>' +
        (ent.original || ent.strong ? '<div style="font-size:13.5px;color:var(--muted);">' + c.escapeHtml([ent.original, ent.strong, ent.role, ent.era].filter(Boolean).join(' · ')) + '</div>' : '') +
        '<p style="margin:0;font-size:14.5px;">' + c.escapeHtml(ent.description) + '</p>';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bcc-btn';
      btn.style.width = 'fit-content';
      btn.textContent = 'Otwórz rozkład w księgach i wersety →';
      btn.addEventListener('click', function () { c.openEntityInConcordance(ent.namePl.replace(/\([^)]*\)/g, '').trim()); });
      card.appendChild(btn);
      box.appendChild(card);
    });
  }

  // ==================== TAB 7: SYNOPSA 4 EWANGELII & ZESTAWIENIA ====================
  async function syncSynFilter() {
    var sel = document.getElementById('stSynFilter');
    if (!sel) return;
    sel.innerHTML = '';
    var data = await loadSynopsis();
    var opts = [['all', 'Wszystkie']];
    if (s2.synSubtab === 'gospels') {
      var cats = Array.from(new Set((data.pericopes || []).map(function (p) { return p.cat; })));
      cats.forEach(function (ct) { opts.push([ct, ct]); });
    } else if (s2.synSubtab === 'miracles') {
      opts.push(['cud', 'Tylko Cuda Jezusa']);
      opts.push(['przypowiesc', 'Tylko Przypowieści Jezusa']);
    }
    opts.forEach(function (pair) {
      var o = document.createElement('option');
      o.value = pair[0];
      o.textContent = pair[1];
      sel.appendChild(o);
    });
    sel.hidden = opts.length <= 1;
  }

  async function renderSynPanel() {
    var c = core();
    if (!c) return;
    var statusEl = document.getElementById('stSynStatus');
    var box = document.getElementById('stSynContent');
    var qFold = c.foldPolish((document.getElementById('stSynSearch')?.value || '').trim());
    var fVal = document.getElementById('stSynFilter')?.value || 'all';
    if (!box) return;

    box.innerHTML = '<p class="bcc-status-msg">Wczytywanie zestawienia...</p>';
    var data = await loadSynopsis();

    if (s2.synSubtab === 'gospels') {
      var items = (data.pericopes || []).filter(function (p) {
        if (fVal !== 'all' && p.cat !== fVal) return false;
        if (!qFold) return true;
        return c.foldPolish(p.title + ' ' + p.cat + ' ' + p.summary).indexOf(qFold) !== -1;
      });
      if (statusEl) statusEl.textContent = 'Synopsa 4 Ewangelii: ' + items.length + ' perykop. Kliknij „Porównaj teksty BCC równolegle”, aby zobaczyć relacje ewangelistów obok siebie.';
      box.innerHTML = '';

      var GOSPEL_NAMES = { MAT: 'Mateusz', MRK: 'Marek', LUK: 'Łukasz', JHN: 'Jan' };
      items.forEach(function (p) {
        var card = document.createElement('article');
        card.className = 'st-hit-card';
        var badges = Object.keys(GOSPEL_NAMES).map(function (bk) {
          var r = p.refs[bk];
          if (!r) return '<span style="font-size:12px;color:var(--muted);padding:4px 8px;border:1px dashed var(--st-border);border-radius:6px;">' + GOSPEL_NAMES[bk] + ': —</span>';
          var pp = parseRefSpec(r);
          return '<a class="st-chip" style="text-decoration:none;display:inline-flex;align-items:center;" href="' + c.verseUrl(pp.bookId, pp.ch, pp.vStart) + '">' + c.escapeHtml(formatRefLabel(r)) + '</a>';
        }).join('');

        card.innerHTML =
          '<div class="st-hit-head">' +
            '<div><span class="bcc-prov-pill is-ctx" style="margin-right:8px;">' + c.escapeHtml(p.cat) + '</span><strong style="font-family:var(--display);font-size:21px;">' + c.escapeHtml(p.title) + '</strong></div>' +
            '<button type="button" class="bcc-btn st-btn-orange" data-syn-expand="1">Porównaj teksty BCC równolegle</button>' +
          '</div>' +
          '<p style="margin:4px 0 10px;color:var(--muted);font-size:14px;">' + c.escapeHtml(p.summary) + '</p>' +
          '<div class="st-quick-chips" style="margin-bottom:0;">' + badges + '</div>' +
          '<div class="st-synopsis-cols" hidden></div>';

        var expandBtn = card.querySelector('[data-syn-expand]');
        var colsEl = card.querySelector('.st-synopsis-cols');
        expandBtn.addEventListener('click', async function () {
          if (!colsEl.hidden) {
            colsEl.hidden = true;
            expandBtn.textContent = 'Porównaj teksty BCC równolegle';
            return;
          }
          colsEl.hidden = false;
          expandBtn.textContent = 'Ukryj teksty równoległe';
          if (colsEl.dataset.loaded === '1') return;
          colsEl.innerHTML = '<p class="bcc-status-msg">Wczytywanie kolumn Ewangelii (BCC PL)...</p>';

          var activeBooks = Object.keys(GOSPEL_NAMES).filter(function (bk) { return Boolean(p.refs[bk]); });
          await Promise.all(activeBooks.map(function (bk) { return c.getTextPack(bk); }));
          colsEl.innerHTML = '';
          for (var i = 0; i < activeBooks.length; i++) {
            var bk = activeBooks[i];
            var spec = p.refs[bk];
            var pp = parseRefSpec(spec);
            var passageHtml = await fetchPassageHtml(spec, 14);
            var col = document.createElement('div');
            col.className = 'st-gospel-col';
            col.innerHTML =
              '<div class="st-gospel-col-head">' +
                '<span>' + GOSPEL_NAMES[bk] + ' · ' + c.escapeHtml(formatRefLabel(spec)) + '</span>' +
                '<a href="' + c.verseUrl(pp.bookId, pp.ch, pp.vStart) + '">Czytaj →</a>' +
              '</div>' +
              '<p class="st-gospel-col-text">' + passageHtml + '</p>';
            colsEl.appendChild(col);
          }
          colsEl.dataset.loaded = '1';
        });
        box.appendChild(card);
      });
      return;
    }

    if (s2.synSubtab === 'prophecies') {
      var props = (data.prophecies || []).filter(function (p) {
        if (!qFold) return true;
        return c.foldPolish(p.theme + ' ' + p.note + ' ' + formatRefLabel(p.otRef) + ' ' + formatRefLabel(p.ntRef)).indexOf(qFold) !== -1;
      });
      if (statusEl) statusEl.textContent = 'Proroctwa Mesjańskie ST → Wypełnienie NT (' + props.length + ' filarów) — zestawienie tekstów BCC PL.';
      var needed = {};
      props.forEach(function (p) {
        var o = parseRefSpec(p.otRef), n = parseRefSpec(p.ntRef);
        if (o) needed[o.bookId] = true;
        if (n) needed[n.bookId] = true;
      });
      await Promise.all(Object.keys(needed).map(function (bId) { return c.getTextPack(bId).catch(function () { return null; }); }));

      box.innerHTML = '';
      for (var pi = 0; pi < props.length; pi++) {
        var pr = props[pi];
        var po = parseRefSpec(pr.otRef), pn = parseRefSpec(pr.ntRef);
        var otHtml = await fetchPassageHtml(pr.otRef, 4);
        var ntHtml = await fetchPassageHtml(pr.ntRef, 4);
        var card = document.createElement('article');
        card.className = 'st-hit-card';
        card.innerHTML =
          '<strong style="font-family:var(--display);font-size:21px;">' + c.escapeHtml(pr.theme) + '</strong>' +
          '<p style="margin:3px 0 0;font-size:13.5px;color:var(--muted);">' + c.escapeHtml(pr.note) + '</p>' +
          '<div class="st-proph-row">' +
            '<div class="st-proph-col">' +
              '<div class="st-gospel-col-head"><span>Zapowiedź ST · ' + c.escapeHtml(formatRefLabel(pr.otRef)) + '</span><a href="' + c.verseUrl(po.bookId, po.ch, po.vStart) + '">BCC →</a></div>' +
              '<p class="st-gospel-col-text">' + otHtml + '</p>' +
            '</div>' +
            '<div class="st-proph-col">' +
              '<div class="st-gospel-col-head"><span>Wypełnienie NT · ' + c.escapeHtml(formatRefLabel(pr.ntRef)) + '</span><a href="' + c.verseUrl(pn.bookId, pn.ch, pn.vStart) + '">BCC →</a></div>' +
              '<p class="st-gospel-col-text">' + ntHtml + '</p>' +
            '</div>' +
          '</div>';
        box.appendChild(card);
      }
      return;
    }

    if (s2.synSubtab === 'miracles') {
      var list = (data.miraclesParables || []).filter(function (m) {
        if (fVal !== 'all' && m.kind !== fVal) return false;
        if (!qFold) return true;
        return c.foldPolish(m.title + ' ' + m.focus + ' ' + formatRefLabel(m.ref)).indexOf(qFold) !== -1;
      });
      if (statusEl) statusEl.textContent = 'Cuda i Przypowieści Jezusa: wyświetlono ' + list.length + ' pozycji. Kliknij „Czytaj fragment BCC”, aby rozwinąć tekst w miejscu.';
      box.innerHTML = '';
      list.forEach(function (m) {
        var pp = parseRefSpec(m.ref);
        var card = document.createElement('article');
        card.className = 'st-hit-card';
        card.innerHTML =
          '<div class="st-hit-head">' +
            '<div><span class="bcc-prov-pill ' + (m.kind === 'cud' ? 'is-ling' : 'is-source') + '" style="margin-right:8px;">' + (m.kind === 'cud' ? 'Cud Jezusa' : 'Przypowieść') + '</span><strong style="font-family:var(--display);font-size:21px;">' + c.escapeHtml(m.title) + '</strong></div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button type="button" class="bcc-btn" data-mp-preview="1">Czytaj fragment BCC</button>' +
              '<a class="bcc-btn" href="' + c.verseUrl(pp.bookId, pp.ch, pp.vStart) + '">' + c.escapeHtml(formatRefLabel(m.ref)) + ' →</a>' +
            '</div>' +
          '</div>' +
          '<p style="margin:4px 0 0;color:var(--muted);font-size:14px;">' + c.escapeHtml(m.focus) + '</p>' +
          '<div class="st-ref-preview-box" hidden></div>';
        var btn = card.querySelector('[data-mp-preview]');
        var prev = card.querySelector('.st-ref-preview-box');
        btn.addEventListener('click', async function () {
          if (!prev.hidden) {
            prev.hidden = true;
            btn.textContent = 'Czytaj fragment BCC';
            return;
          }
          prev.hidden = false;
          btn.textContent = 'Ukryj tekst';
          prev.innerHTML = 'Wczytywanie...';
          prev.innerHTML = await fetchPassageHtml(m.ref, 12);
        });
        box.appendChild(card);
      });
      return;
    }

    // Covenants
    var covs = (data.covenants || []).filter(function (cv) {
      if (!qFold) return true;
      return c.foldPolish(cv.name + ' ' + cv.mediator + ' ' + cv.sign + ' ' + cv.summary).indexOf(qFold) !== -1;
    });
    if (statusEl) statusEl.textContent = 'Przymierza Boże w Biblii (' + covs.length + ' kamieni milowych historii zbawienia).';
    var covBooks = {};
    covs.forEach(function (cv) { var pp = parseRefSpec(cv.ref); if (pp) covBooks[pp.bookId] = true; });
    await Promise.all(Object.keys(covBooks).map(function (bId) { return c.getTextPack(bId).catch(function () { return null; }); }));

    box.innerHTML = '';
    for (var ci = 0; ci < covs.length; ci++) {
      var cv = covs[ci];
      var pp = parseRefSpec(cv.ref);
      var txt = await fetchPassageHtml(cv.ref, 4);
      var card = document.createElement('article');
      card.className = 'st-hit-card';
      card.innerHTML =
        '<div class="st-hit-head">' +
          '<strong style="font-family:var(--display);font-size:22px;">' + (ci + 1) + '. ' + c.escapeHtml(cv.name) + '</strong>' +
          '<a class="bcc-btn" href="' + c.verseUrl(pp.bookId, pp.ch, pp.vStart) + '">' + c.escapeHtml(formatRefLabel(cv.ref)) + ' →</a>' +
        '</div>' +
        '<div class="st-book-meta-grid" style="margin:8px 0;">' +
          '<div><strong>Pośrednik / adresat:</strong> ' + c.escapeHtml(cv.mediator) + '</div>' +
          '<div><strong>Znak przymierza:</strong> ' + c.escapeHtml(cv.sign) + '</div>' +
        '</div>' +
        '<p style="margin:0 0 8px;font-size:14.5px;">' + c.escapeHtml(cv.summary) + '</p>' +
        '<div class="st-ref-preview-box">' + txt + '</div>';
      box.appendChild(card);
    }
  }

  function wireStage2() {
    document.querySelectorAll('[data-ref-subtab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        s2.refSubtab = btn.getAttribute('data-ref-subtab');
        document.querySelectorAll('[data-ref-subtab]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        syncRefCategories();
        renderRefPanel();
      });
    });
    var refSearch = document.getElementById('stRefSearch');
    var refCat = document.getElementById('stRefCatSelect');
    if (refSearch) refSearch.addEventListener('input', function () { renderRefPanel(); });
    if (refCat) refCat.addEventListener('change', function () { renderRefPanel(); });

    document.querySelectorAll('[data-syn-subtab]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        s2.synSubtab = btn.getAttribute('data-syn-subtab');
        document.querySelectorAll('[data-syn-subtab]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        await syncSynFilter();
        renderSynPanel();
      });
    });
    var synSearch = document.getElementById('stSynSearch');
    var synFilter = document.getElementById('stSynFilter');
    if (synSearch) synSearch.addEventListener('input', function () { renderSynPanel(); });
    if (synFilter) synFilter.addEventListener('change', function () { renderSynPanel(); });

    window.addEventListener('bcc:studium-tab', async function (e) {
      var tab = e.detail && e.detail.tab;
      if (tab === 'slownik') {
        syncRefCategories();
        renderRefPanel();
      } else if (tab === 'synopsa') {
        await syncSynFilter();
        renderSynPanel();
      }
    });

    // If URL opened directly on #slownik or #synopsa
    window.addEventListener('bcc:studium-ready', async function () {
      var tab = core() && core().state.activeTab;
      if (tab === 'slownik') {
        syncRefCategories();
        renderRefPanel();
      } else if (tab === 'synopsa') {
        await syncSynFilter();
        renderSynPanel();
      }
    });
  }

  window.__bccStudiumStage2 = {
    runTopicConcordance: runTopicConcordance,
    renderRefPanel: renderRefPanel,
    renderSynPanel: renderSynPanel
  };

  wireStage2();
})();
