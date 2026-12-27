(function () {
  'use strict';

  var advCache = {
    concAdv: null,
    msHerm: null,
    teacher: null,
    dict: null,
    topics: null,
    books: null,
    commentaries: null
  };

  var s4 = {
    advSubtab: 'assistant',
    asstQuery: '',
    teachType: 'all',
    teachQuery: ''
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

  function certClass(level) {
    if (level === 'Wysoki') return 'st-cert-high';
    if (level === 'Średni') return 'st-cert-mid';
    return 'st-cert-ctx';
  }

  async function loadConcAdv() {
    if (!advCache.concAdv) advCache.concAdv = await core().fetchJson('/data/bcc-study/advanced/concordance-advanced.json');
    return advCache.concAdv;
  }

  async function loadMsHerm() {
    if (!advCache.msHerm) advCache.msHerm = await core().fetchJson('/data/bcc-study/advanced/manuscripts-hermeneutics.json');
    return advCache.msHerm;
  }

  async function loadTeacher() {
    if (!advCache.teacher) advCache.teacher = await core().fetchJson('/data/bcc-study/advanced/teacher-templates.json');
    return advCache.teacher;
  }

  async function loadAssistantCorpora() {
    var c = core();
    var res = await Promise.all([
      advCache.dict ? Promise.resolve(advCache.dict) : c.fetchJson('/data/bcc-study/ref/dictionary.json').then(function (d) { advCache.dict = d; return d; }),
      advCache.topics ? Promise.resolve(advCache.topics) : c.fetchJson('/data/bcc-study/ref/topics.json').then(function (d) { advCache.topics = d; return d; }),
      advCache.books ? Promise.resolve(advCache.books) : c.fetchJson('/data/bcc-study/ref/books-intro.json').then(function (d) { advCache.books = d; return d; }),
      advCache.commentaries ? Promise.resolve(advCache.commentaries) : c.fetchJson('/data/bcc-study/context/commentaries.json').then(function (d) { advCache.commentaries = d; return d; }),
      loadConcAdv(),
      loadMsHerm()
    ]);
    return {
      dict: res[0].terms || [],
      topics: res[1].topics || [],
      books: res[2].books || [],
      commentaries: res[3].entries || [],
      concAdv: res[4],
      msHerm: res[5]
    };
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
          var html = await fetchPassageHtml(spec, 12);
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

  // ==================== CONCORDANCE MODES 10, 11, 12 ====================
  async function runAdvancedConcordance(mode, qRaw) {
    var c = core();
    var statusEl = document.getElementById('stConcStatus');
    var sumEl = document.getElementById('stConcSummary');
    var freqEl = document.getElementById('stConcFreq');
    var resEl = document.getElementById('stConcResults');
    var pagEl = document.getElementById('stConcPagination');

    if (freqEl) freqEl.innerHTML = '';
    if (pagEl) pagEl.innerHTML = '';
    if (sumEl) sumEl.innerHTML = '';
    if (resEl) resEl.innerHTML = '';

    var data = await loadConcAdv();
    var qFold = c.foldPolish(qRaw || '');

    if (mode === 'quote') {
      var list = (data.quotations || []).filter(function (item) {
        if (!qFold) return true;
        return c.foldPolish(item.theme + ' ' + item.note + ' ' + formatRefLabel(item.ot) + ' ' + formatRefLabel(item.nt)).indexOf(qFold) !== -1;
      });
      if (statusEl) statusEl.textContent = '10. Konkordancja Cytatów (ST → NT): ' + list.length + ' z ' + data.counts.quotations + ' kanonicznych cytatów.';
      list.forEach(function (item) {
        var card = document.createElement('article');
        card.className = 'st-hit-card';
        card.innerHTML =
          '<div class="st-hit-head">' +
            '<strong>' + c.escapeHtml(item.theme) + '</strong>' +
            '<span class="bcc-prov-pill is-ctx">' + c.escapeHtml(formatRefLabel(item.ot) + ' → ' + formatRefLabel(item.nt)) + '</span>' +
          '</div>' +
          '<p style="margin:4px 0 8px;color:var(--muted);font-size:14px;">' + c.escapeHtml(item.note) + '</p>';
        var prev = document.createElement('div');
        prev.className = 'st-ref-preview-box';
        prev.hidden = true;
        card.appendChild(createRefChipsRow([item.ot, item.nt], prev));
        card.appendChild(prev);
        resEl.appendChild(card);
      });
      return;
    }

    if (mode === 'synonym') {
      var fams = (data.synonymGroups || []).filter(function (g) {
        if (!qFold) return true;
        var blob = g.family + ' ' + g.caution + ' ' + g.terms.map(function (t) { return t.word + ' ' + t.strong + ' ' + t.nuance; }).join(' ');
        return c.foldPolish(blob).indexOf(qFold) !== -1;
      });
      if (statusEl) statusEl.textContent = '11. Konkordancja Synonimiczna (bez utożsamiania!): ' + fams.length + ' z ' + data.counts.synonymGroups + ' rodzin znaczeniowych.';
      fams.forEach(function (g) {
        var card = document.createElement('article');
        card.className = 'st-hit-card';
        card.innerHTML =
          '<div class="st-hit-head"><strong>' + c.escapeHtml(g.family) + '</strong><span class="bcc-prov-pill is-ling">' + g.terms.length + ' terminy</span></div>' +
          '<p style="margin:4px 0 10px;color:var(--muted);font-size:13.5px;"><em>Uwaga metodologiczna:</em> ' + c.escapeHtml(g.caution) + '</p>';
        g.terms.forEach(function (t) {
          var row = document.createElement('div');
          row.className = 'st-asst-item';
          row.innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">' +
              '<strong>' + c.escapeHtml(t.word) + '</strong>' +
              '<button type="button" class="st-chip" data-strong-chip="' + c.escapeHtml(t.strong) + '">' + c.escapeHtml(t.strong) + ' →</button>' +
            '</div>' +
            '<p style="margin:0 0 6px;font-size:13.5px;">' + c.escapeHtml(t.nuance) + '</p>';
          row.querySelector('[data-strong-chip]').addEventListener('click', function () {
            c.openStrongInConcordance(t.strong);
          });
          var pBox = document.createElement('div');
          pBox.className = 'st-ref-preview-box';
          pBox.hidden = true;
          row.appendChild(createRefChipsRow(t.refs || [], pBox));
          row.appendChild(pBox);
          card.appendChild(row);
        });
        resEl.appendChild(card);
      });
      return;
    }

    if (mode === 'intertext') {
      var links = (data.intertextual || []).filter(function (it) {
        if (!qFold) return true;
        return c.foldPolish(it.title + ' ' + it.explain + ' ' + it.certainty + ' ' + formatRefLabel(it.a) + ' ' + formatRefLabel(it.b)).indexOf(qFold) !== -1;
      });
      if (statusEl) statusEl.textContent = '12. Konkordancja Intertekstualna (ze stopniem pewności): ' + links.length + ' z ' + data.counts.intertextual + ' powiązań.';
      links.forEach(function (it) {
        var card = document.createElement('article');
        card.className = 'st-hit-card';
        card.innerHTML =
          '<div class="st-hit-head">' +
            '<strong>' + c.escapeHtml(it.title) + '</strong>' +
            '<span class="st-cert-pill ' + certClass(it.certainty) + '">Pewność: ' + c.escapeHtml(it.certainty) + '</span>' +
          '</div>' +
          '<p style="margin:4px 0 8px;color:var(--muted);font-size:14px;">' + c.escapeHtml(it.explain) + '</p>';
        var prev = document.createElement('div');
        prev.className = 'st-ref-preview-box';
        prev.hidden = true;
        card.appendChild(createRefChipsRow([it.a, it.b], prev));
        card.appendChild(prev);
        resEl.appendChild(card);
      });
    }
  }

  window.__bccStudiumStage4 = {
    runAdvancedConcordance: runAdvancedConcordance
  };

  // ==================== TAB 10: ASYSTENT STUDIUM (3-WARSTWOWY, ZERO HALUCYNACJI) ====================
  async function renderAssistantView() {
    var c = core();
    var statusEl = document.getElementById('stAdvStatus');
    var container = document.getElementById('stAdvContent');
    if (!container) return;

    if (statusEl) statusEl.textContent = 'Asystent Studium pracuje wyłącznie na zweryfikowanych, lokalnych danych BCC PL (0 zł, zero zmyślania, brak zewnętrznych API).';
    container.innerHTML = '';

    var form = document.createElement('form');
    form.className = 'st-search-row';
    form.innerHTML =
      '<label for="stAsstInput" class="bcc-sr-only">Pytanie lub temat do Asystenta Studium</label>' +
      '<input type="search" id="stAsstInput" class="st-input st-search-input" placeholder="Zadaj pytanie lub wpisz temat (np. łaska, Logos, Szabat, Przymierze, Izajasz 53, Baranek)..." value="' + c.escapeHtml(s4.asstQuery) + '" autocomplete="off" />' +
      '<button type="submit" class="bcc-btn st-btn-orange" id="stAsstSubmitBtn">Sprawdź w źródłach</button>';
    container.appendChild(form);

    var chips = document.createElement('div');
    chips.className = 'st-quick-chips';
    ['Łaska', 'Logos', 'Szabat', 'Miłość', 'Zbawienie', 'Baranek', 'Izajasz', 'Wiara'].forEach(function (term) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'st-chip';
      b.textContent = term;
      b.addEventListener('click', function () {
        s4.asstQuery = term;
        document.getElementById('stAsstInput').value = term;
        runAssistantQuery(term);
      });
      chips.appendChild(b);
    });
    container.appendChild(chips);

    var outEl = document.createElement('div');
    outEl.id = 'stAsstResults';
    container.appendChild(outEl);

    async function runAssistantQuery(raw) {
      var q = String(raw || '').trim();
      s4.asstQuery = q;
      if (!q) {
        outEl.innerHTML =
          '<div class="bcc-method-caution"><strong>Zasada trzech warstw (zero halucynacji):</strong> Każda odpowiedź Asystenta oddziela: <strong>Warstwę 1</strong> (tekst źródłowy BCC PL), <strong>Warstwę 2</strong> (analiza językowa, słownik, rękopisy i odsyłacze) oraz <strong>Warstwę 3</strong> (komentarz redakcyjny CC — NIE-PISMO). Wpisz temat lub kliknij jedną z podpowiedzi powyżej.</div>';
        return;
      }

      outEl.innerHTML = '<p class="bcc-status-msg">Przeszukiwanie zweryfikowanych lokalnych źródeł BCC...</p>';
      var corp = await loadAssistantCorpora();
      var qFold = c.foldPolish(q);
      var tokens = qFold.split(/\s+/).filter(function (w) { return w.length >= 3; });
      if (!tokens.length) tokens = [qFold];

      function matchesText(txt) {
        var f = c.foldPolish(txt);
        return f.indexOf(qFold) !== -1 || tokens.some(function (tk) { return f.indexOf(tk) !== -1; });
      }

      // Layer 1: Direct Scripture citations (quotes + intertextual + topic pillars)
      var sourceRefs = [];
      var seenRef = {};
      function pushRef(spec, label) {
        if (!spec || seenRef[spec] || sourceRefs.length >= 8) return;
        seenRef[spec] = true;
        sourceRefs.push({ spec: spec, label: label });
      }

      corp.concAdv.quotations.forEach(function (qt) {
        if (matchesText(qt.theme + ' ' + qt.note)) {
          pushRef(qt.ot, qt.theme + ' (ST)');
          pushRef(qt.nt, qt.theme + ' (NT)');
        }
      });
      corp.concAdv.intertextual.forEach(function (it) {
        if (matchesText(it.title + ' ' + it.explain)) {
          pushRef(it.a, it.title);
          pushRef(it.b, it.title);
        }
      });
      corp.topics.forEach(function (tp) {
        if (matchesText(tp.title + ' ' + tp.summary)) {
          (tp.ot || []).slice(0, 2).forEach(function (r) { pushRef(r, tp.title + ' (ST)'); });
          (tp.nt || []).slice(0, 2).forEach(function (r) { pushRef(r, tp.title + ' (NT)'); });
        }
      });
      corp.dict.forEach(function (d) {
        if (matchesText(d.term + ' ' + d.def)) {
          (d.refs || []).slice(0, 2).forEach(function (r) { pushRef(r, d.term); });
        }
      });

      // Layer 2: Dictionary, Synonym Families, Manuscripts, Prophetic Symbols, Book Intros
      var dictHits = corp.dict.filter(function (d) { return matchesText(d.term + ' ' + d.def + ' ' + (d.strong || '')); }).slice(0, 4);
      var synHits = corp.concAdv.synonymGroups.filter(function (g) {
        return matchesText(g.family + ' ' + g.caution + ' ' + g.terms.map(function (t) { return t.word + ' ' + t.nuance; }).join(' '));
      }).slice(0, 2);
      var msHits = corp.msHerm.manuscripts.filter(function (m) { return matchesText(m.name + ' ' + m.role); }).slice(0, 2);
      var symHits = corp.msHerm.propheticSymbols.filter(function (sy) { return matchesText(sy.symbol + ' ' + sy.meaning); }).slice(0, 3);
      var bookHits = corp.books.filter(function (b) { return matchesText(b.name + ' ' + b.theme + ' ' + b.author); }).slice(0, 2);

      // Layer 3: Editorial Commentaries & Topic Syntheses (NIE-PISMO)
      var commHits = corp.commentaries.filter(function (cm) {
        return matchesText(cm.title + ' ' + cm.quick + ' ' + cm.exegetical);
      }).slice(0, 3);
      var topicHits = corp.topics.filter(function (tp) {
        return matchesText(tp.title + ' ' + tp.summary);
      }).slice(0, 2);

      var totalHits = sourceRefs.length + dictHits.length + synHits.length + msHits.length + symHits.length + bookHits.length + commHits.length + topicHits.length;

      if (!totalHits) {
        outEl.innerHTML =
          '<div class="bcc-method-caution">' +
            '<strong>Brak zweryfikowanego dopasowania w lokalnym korpusie (0% zmyślania):</strong> Dla zapytania „' + c.escapeHtml(q) + '” nie znaleziono bezpośredniego wpisu w aparacie referencyjnym. ' +
            'Aby zachować pełną uczciwość biblijną, Asystent nie dopowiada niezweryfikowanych treści. Spróbuj wyszukać pojedyncze słowo w <strong>Konkordancji (12 typów)</strong> lub wybierz jeden z tematów powyżej.' +
          '</div>';
        return;
      }

      outEl.innerHTML = '';

      // Render Layer 1: Tekst źródłowy BCC PL
      var l1 = document.createElement('div');
      l1.className = 'st-asst-layer is-source';
      l1.innerHTML =
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:6px;">' +
          '<span class="bcc-prov-pill is-source">Warstwa 1 · Poziom 1 (Tekst źródłowy BCC PL)</span>' +
          '<span class="st-cert-pill st-cert-high">Zweryfikowane 1:1 w korpusie 31 076 wersetów</span>' +
        '</div>' +
        '<p style="margin:0 0 8px;font-size:13.5px;color:var(--muted);">' + (sourceRefs.length ? 'Kliknij dowolny odnośnik, aby rozwinąć dosłowny tekst Pisma Świętego z przekładu BCC PL:' : 'Brak bezpośrednich odnośników w tym filtrze — sprawdź warstwy 2 i 3 lub użyj Konkordancji wyrazowej.') + '</p>';
      if (sourceRefs.length) {
        var pBox = document.createElement('div');
        pBox.className = 'st-ref-preview-box';
        pBox.hidden = true;
        l1.appendChild(createRefChipsRow(sourceRefs.map(function (r) { return r.spec; }), pBox));
        l1.appendChild(pBox);
      }
      outEl.appendChild(l1);

      // Render Layer 2: Aparat, Słownik, Oryginał, Rękopisy
      if (dictHits.length || synHits.length || msHits.length || symHits.length || bookHits.length) {
        var l2 = document.createElement('div');
        l2.className = 'st-asst-layer is-context';
        l2.innerHTML =
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:6px;">' +
            '<span class="bcc-prov-pill is-ling">Warstwa 2 · Poziomy 2–3 (Aparat językowy, słownik i kontekst)</span>' +
          '</div>';
        dictHits.forEach(function (d) {
          var item = document.createElement('div');
          item.className = 'st-asst-item';
          item.innerHTML = '<strong>Słownik Biblijny: ' + c.escapeHtml(d.term) + '</strong>' + (d.strong ? ' <span class="st-chip" style="min-height:auto;padding:2px 8px;">' + c.escapeHtml(d.strong) + '</span>' : '') + '<p style="margin:4px 0 0;font-size:13.5px;">' + c.escapeHtml(d.def) + '</p>';
          l2.appendChild(item);
        });
        synHits.forEach(function (g) {
          var item = document.createElement('div');
          item.className = 'st-asst-item';
          item.innerHTML = '<strong>Rodzina znaczeniowa: ' + c.escapeHtml(g.family) + '</strong><p style="margin:4px 0 4px;font-size:13.5px;">' + c.escapeHtml(g.caution) + '</p><div style="font-size:12.5px;color:var(--muted);">Terminy: ' + g.terms.map(function (t) { return c.escapeHtml(t.word + ' [' + t.strong + ']'); }).join(' · ') + '</div>';
          l2.appendChild(item);
        });
        symHits.forEach(function (sy) {
          var item = document.createElement('div');
          item.className = 'st-asst-item';
          item.innerHTML = '<strong>Symbol prorocki: ' + c.escapeHtml(sy.symbol) + '</strong><p style="margin:4px 0 0;font-size:13.5px;">' + c.escapeHtml(sy.meaning) + '</p>';
          l2.appendChild(item);
        });
        msHits.forEach(function (m) {
          var item = document.createElement('div');
          item.className = 'st-asst-item';
          item.innerHTML = '<strong>Rękopis: ' + c.escapeHtml(m.name) + ' (' + c.escapeHtml(m.date) + ')</strong><p style="margin:4px 0 0;font-size:13.5px;">' + c.escapeHtml(m.role) + '</p>';
          l2.appendChild(item);
        });
        bookHits.forEach(function (b) {
          var item = document.createElement('div');
          item.className = 'st-asst-item';
          item.innerHTML = '<strong>Księga: ' + c.escapeHtml(b.name) + '</strong><p style="margin:4px 0 0;font-size:13.5px;">' + c.escapeHtml(b.theme) + '</p>';
          l2.appendChild(item);
        });
        outEl.appendChild(l2);
      }

      // Render Layer 3: Interpretacja i komentarz redakcyjny CC (NIE-PISMO)
      if (commHits.length || topicHits.length) {
        var l3 = document.createElement('div');
        l3.className = 'st-asst-layer is-interp';
        l3.innerHTML =
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:6px;">' +
            '<span class="bcc-prov-pill is-interp">Warstwa 3 · Poziom 4 (Komentarz redakcyjny CC — NIE-PISMO)</span>' +
          '</div>';
        commHits.forEach(function (cm) {
          var item = document.createElement('div');
          item.className = 'st-asst-item';
          item.innerHTML = '<strong>Komentarz: ' + c.escapeHtml(cm.title) + '</strong><p style="margin:4px 0 0;font-size:13.5px;">' + c.escapeHtml(cm.quick) + '</p>';
          l3.appendChild(item);
        });
        topicHits.forEach(function (tp) {
          var item = document.createElement('div');
          item.className = 'st-asst-item';
          item.innerHTML = '<strong>Synteza tematyczna: ' + c.escapeHtml(tp.title) + '</strong><p style="margin:4px 0 0;font-size:13.5px;">' + c.escapeHtml(tp.summary) + '</p>';
          l3.appendChild(item);
        });
        outEl.appendChild(l3);
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      runAssistantQuery(document.getElementById('stAsstInput').value);
    });
    runAssistantQuery(s4.asstQuery);
  }

  // ==================== TAB 10: RĘKOPISY I KRYTYKA TEKSTU ====================
  async function renderManuscriptsView() {
    var c = core();
    var statusEl = document.getElementById('stAdvStatus');
    var container = document.getElementById('stAdvContent');
    if (!container) return;

    var data = await loadMsHerm();
    if (statusEl) statusEl.textContent = 'Rękopisy i świadkowie tekstu: ' + data.counts.manuscripts + ' kluczowych źródeł od zwojów z Qumran po wydania krytyczne SBLGNT i Textus Receptus.';
    container.innerHTML = '';

    var grid = document.createElement('div');
    grid.className = 'st-grid-2';
    (data.manuscripts || []).forEach(function (ms) {
      var card = document.createElement('article');
      card.className = 'st-dict-card';
      card.innerHTML =
        '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
          '<span class="bcc-prov-pill is-source">' + c.escapeHtml(ms.date) + '</span>' +
          '<span class="bcc-prov-pill is-ling">' + c.escapeHtml(ms.lang) + '</span>' +
        '</div>' +
        '<h3 class="st-dict-term" style="font-size:20px;">' + c.escapeHtml(ms.name) + '</h3>' +
        '<div style="font-size:12.5px;color:var(--muted);">Miejsce: ' + c.escapeHtml(ms.place) + '</div>' +
        '<p style="margin:0;font-size:14px;line-height:1.6;">' + c.escapeHtml(ms.role) + '</p>';
      var prev = document.createElement('div');
      prev.className = 'st-ref-preview-box';
      prev.hidden = true;
      card.appendChild(createRefChipsRow([ms.sampleRef], prev));
      card.appendChild(prev);
      grid.appendChild(card);
    });
    container.appendChild(grid);
  }

  // ==================== TAB 10: PROROCTWA, 4 MODELE & 13 ZASAD HERMENEUTYKI ====================
  async function renderProphecyHermView() {
    var c = core();
    var statusEl = document.getElementById('stAdvStatus');
    var container = document.getElementById('stAdvContent');
    if (!container) return;

    var data = await loadMsHerm();
    if (statusEl) statusEl.textContent = 'Proroctwa i Hermeneutyka: 12 symboli biblijnych (wyjaśnianych przez Pismo), 4 główne modele interpretacji Apokalipsy oraz 13 zasad uczciwej egzegezy.';
    container.innerHTML = '';

    // 1. Symbols
    var symSection = document.createElement('div');
    symSection.style.marginBottom = '20px';
    symSection.innerHTML = '<h3>Tablica 12 symboli prorockich (Pismo wyjaśnia Pismo)</h3>';
    var symGrid = document.createElement('div');
    symGrid.className = 'st-grid-2';
    (data.propheticSymbols || []).forEach(function (sy) {
      var card = document.createElement('article');
      card.className = 'st-dict-card';
      card.innerHTML =
        '<strong style="font-size:16px;color:var(--st-accent-strong);">' + c.escapeHtml(sy.symbol) + '</strong>' +
        '<p style="margin:0;font-size:13.5px;line-height:1.55;">' + c.escapeHtml(sy.meaning) + '</p>';
      var prev = document.createElement('div');
      prev.className = 'st-ref-preview-box';
      prev.hidden = true;
      card.appendChild(createRefChipsRow(sy.refs || [], prev));
      card.appendChild(prev);
      symGrid.appendChild(card);
    });
    symSection.appendChild(symGrid);
    container.appendChild(symSection);

    // 2. 4 Prophetic Models
    var modSection = document.createElement('div');
    modSection.style.marginBottom = '20px';
    modSection.innerHTML = '<h3>Cztery główne modele interpretacji proroctw (Daniel &amp; Apokalipsa)</h3><p style="margin-top:0;font-size:13.5px;color:var(--muted);">Zestawienie porównawcze (Poziom 4 — interpretacja teologiczna, NIE-PISMO).</p>';
    var modGrid = document.createElement('div');
    modGrid.className = 'st-grid-2';
    (data.propheticModels || []).forEach(function (m) {
      var card = document.createElement('article');
      card.className = 'st-dict-card';
      card.innerHTML =
        '<strong style="font-size:16px;">' + c.escapeHtml(m.name) + '</strong>' +
        '<p style="margin:0;font-size:13.5px;">' + c.escapeHtml(m.summary) + '</p>' +
        '<p style="margin:0;font-size:13px;"><strong>Atut:</strong> ' + c.escapeHtml(m.strengths) + '</p>' +
        '<p style="margin:0;font-size:13px;color:var(--muted);"><strong>Ostrożność:</strong> ' + c.escapeHtml(m.caution) + '</p>';
      modGrid.appendChild(card);
    });
    modSection.appendChild(modGrid);
    container.appendChild(modSection);

    // 3. 13 Rules of Hermeneutics
    var hermSection = document.createElement('div');
    hermSection.className = 'st-card';
    hermSection.innerHTML =
      '<h3 style="margin-top:0;">13 zasad uczciwej hermeneutyki biblijnej</h3>' +
      '<ol class="st-herm-list">' +
        (data.hermeneutics || []).map(function (r) { return '<li>' + c.escapeHtml(r) + '</li>'; }).join('') +
      '</ol>';
    container.appendChild(hermSection);
  }

  async function renderAsystentPanel() {
    if (s4.advSubtab === 'manuscripts') {
      await renderManuscriptsView();
    } else if (s4.advSubtab === 'prophecy') {
      await renderProphecyHermView();
    } else {
      await renderAssistantView();
    }
  }

  // ==================== TAB 11: MODUŁ NAUCZYCIELSKI & KONSPEKTY ====================
  async function renderTeacherPanel() {
    var c = core();
    var statusEl = document.getElementById('stTeachStatus');
    var container = document.getElementById('stTeachContent');
    if (!container) return;

    var data = await loadTeacher();
    var all = data.templates || [];
    var qFold = c.foldPolish(s4.teachQuery);

    var filtered = all.filter(function (t) {
      if (s4.teachType !== 'all' && t.type !== s4.teachType) return false;
      if (!qFold) return true;
      return c.foldPolish(t.title + ' ' + t.goal + ' ' + t.points.join(' ') + ' ' + t.questions.join(' ')).indexOf(qFold) !== -1;
    });

    if (statusEl) {
      statusEl.textContent = 'Wyświetlono ' + filtered.length + ' z ' + all.length + ' konspektów gotowych do druku A4 lub skopiowania dla grupy domowej / kazania.';
    }

    container.innerHTML = '';
    if (!filtered.length) {
      container.innerHTML = '<div class="st-card"><p style="margin:0;">Brak konspektów pasujących do filtra.</p></div>';
      return;
    }

    filtered.forEach(function (tpl) {
      var bObj = c.state.booksById[tpl.bookId];
      var readerHref = bObj ? ('/biblia-christian-culture/' + bObj.slug + '/' + tpl.chapter + '/') : '/biblia-christian-culture/';
      var card = document.createElement('article');
      card.className = 'st-teach-card';
      card.setAttribute('data-tpl-id', tpl.id);

      card.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">' +
          '<div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">' +
              '<span class="bcc-prov-pill ' + (tpl.type === 'grupa' ? 'is-ctx' : 'is-interp') + '">' + c.escapeHtml(tpl.typeLabel) + '</span>' +
              '<span class="bcc-prov-pill is-source">' + c.escapeHtml(formatRefLabel(tpl.refSpec)) + '</span>' +
            '</div>' +
            '<h3 style="margin:0;font-family:var(--display);font-size:23px;">' + c.escapeHtml(tpl.title) + '</h3>' +
          '</div>' +
          '<a class="bcc-btn" href="' + readerHref + '">Otwórz rozdział w BCC →</a>' +
        '</div>' +
        '<div class="st-teach-box"><strong>Cel spotkania:</strong> ' + c.escapeHtml(tpl.goal) + '</div>' +
        '<div class="st-teach-box"><strong>' + (tpl.type === 'grupa' ? 'Lodołamacz / start rozmowy:' : 'Wprowadzenie:') + '</strong> ' + c.escapeHtml(tpl.icebreaker) + '</div>' +
        '<div class="st-teach-box"><strong>Główne punkty:</strong><ul style="margin:6px 0 0;padding-left:20px;">' + tpl.points.map(function (pt) { return '<li>' + c.escapeHtml(pt) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="st-teach-box"><strong>Pytania do refleksji i dyskusji:</strong><ol style="margin:6px 0 0;padding-left:20px;">' + tpl.questions.map(function (q) { return '<li>' + c.escapeHtml(q) + '</li>'; }).join('') + '</ol></div>' +
        '<div class="st-teach-box"><strong>Modlitwa na zakończenie:</strong> ' + c.escapeHtml(tpl.prayer) + '</div>';

      var prev = document.createElement('div');
      prev.className = 'st-ref-preview-box';
      prev.hidden = true;

      var actions = document.createElement('div');
      actions.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;';
      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'bcc-btn bcc-btn-primary';
      copyBtn.setAttribute('data-tpl-copy', tpl.id);
      copyBtn.textContent = 'Kopiuj konspekt';
      copyBtn.addEventListener('click', function () {
        var text = [
          tpl.title + ' (' + formatRefLabel(tpl.refSpec) + ')',
          'Typ: ' + tpl.typeLabel,
          'Cel: ' + tpl.goal,
          '',
          (tpl.type === 'grupa' ? 'Lodołamacz: ' : 'Wprowadzenie: ') + tpl.icebreaker,
          '',
          'Główne punkty:',
          tpl.points.map(function (p) { return '- ' + p; }).join('\n'),
          '',
          'Pytania:',
          tpl.questions.map(function (q, i) { return (i + 1) + '. ' + q; }).join('\n'),
          '',
          'Modlitwa: ' + tpl.prayer,
          '',
          'Źródło: Biblia Christian Culture — https://polskieradio.cc' + readerHref
        ].join('\n');
        if (navigator.clipboard) {
          navigator.clipboard.writeText(text).then(function () {
            copyBtn.textContent = 'Skopiowano konspekt ✓';
            setTimeout(function () { copyBtn.textContent = 'Kopiuj konspekt'; }, 2200);
          }).catch(function () {});
        }
      });
      actions.appendChild(copyBtn);

      var printBtn = document.createElement('button');
      printBtn.type = 'button';
      printBtn.className = 'bcc-btn st-no-print';
      printBtn.textContent = 'Drukuj / A4';
      printBtn.addEventListener('click', function () { window.print(); });
      actions.appendChild(printBtn);

      card.appendChild(createRefChipsRow([tpl.refSpec], prev));
      card.appendChild(prev);
      card.appendChild(actions);
      container.appendChild(card);
    });
  }

  // ==================== WIRING ====================
  function wireStage4() {
    document.querySelectorAll('[data-adv-subtab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        s4.advSubtab = btn.getAttribute('data-adv-subtab');
        document.querySelectorAll('[data-adv-subtab]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        renderAsystentPanel();
      });
    });

    var teachSearch = document.getElementById('stTeachSearch');
    var teachType = document.getElementById('stTeachType');
    if (teachSearch) {
      teachSearch.addEventListener('input', function () {
        s4.teachQuery = teachSearch.value;
        renderTeacherPanel();
      });
    }
    if (teachType) {
      teachType.addEventListener('change', function () {
        s4.teachType = teachType.value;
        renderTeacherPanel();
      });
    }

    window.addEventListener('bcc:studium-tab', function (ev) {
      var tab = ev.detail && ev.detail.tab;
      if (tab === 'asystent') renderAsystentPanel();
      if (tab === 'nauczyciel') renderTeacherPanel();
    });

    var c = core();
    if (c && c.state) {
      if (c.state.activeTab === 'asystent') renderAsystentPanel();
      if (c.state.activeTab === 'nauczyciel') renderTeacherPanel();
    }
  }

  if (window.__bccStudiumCore) {
    wireStage4();
  } else {
    window.addEventListener('bcc:studium-ready', wireStage4, { once: true });
  }
})();
