(function () {
  'use strict';

  var THEME_KEY = 'bcc_theme_v1';
  var ANNOT_KEY = 'bcc_user_annotations_v1';
  var JOURNAL_KEY = 'bcc_inductive_journal_v1';

  var COLOR_LABELS = {
    gold: 'Złoty · Obietnica / Chwała',
    sage: 'Szałwiowy · Mądrość / Zastosowanie',
    sky: 'Błękitny · Bóg / Łaska / Duch',
    rose: 'Różany · Miłość / Przymierze',
    amber: 'Bursztynowy · Przestroga / Proroctwo'
  };

  var POLISH_FOLD_MAP = {
    'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n', 'ó': 'o', 'ś': 's', 'ź': 'z', 'ż': 'z'
  };

  var state = {
    meta: null,
    booksById: {},
    activeTab: 'przeglad',
    concMode: 'word',
    concPage: 1,
    concLastResult: null,
    cmpBook: 'JHN',
    cmpChapter: 1,
    cmpDiffOn: true,
    cmpEnOn: false,
    ilBook: 'JHN',
    ilChapter: 1,
    ilVerse: 1,
    myColorFilter: 'all',
    speaking: false,
    cache: {
      textPack: {},
      enTextPack: {},
      plShard: {},
      strongShard: {},
      strongIndex: null,
      entities: null,
      ubg: {},
      interlinear: {},
      spsVerses: null,
      glosyPl: null
    }
  };

  function foldPolish(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[ąćęłńóśźż]/g, function (c) { return POLISH_FOLD_MAP[c] || c; })
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeRegex(str) {
    return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function formatNumber(n) {
    return Number(n || 0).toLocaleString('pl-PL');
  }

  function loadJsonStorage(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJsonStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  function normalizeStrong(raw) {
    var m = String(raw || '').trim().toUpperCase().match(/^([GH])0*(\d+)$/);
    if (!m) return null;
    var n = parseInt(m[2], 10);
    if (!n || n <= 0) return null;
    return m[1] + String(n).padStart(4, '0');
  }

  function getStrongBucket(code) {
    return code[0] + Math.floor(parseInt(code.slice(1), 10) / 1000);
  }

  function getPlShardKey(word) {
    var f = foldPolish(word);
    var ch = f[0] || '';
    return (ch >= 'a' && ch <= 'z') ? ch : '0';
  }

  async function fetchJson(url) {
    var res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status + ' for ' + url);
    return res.json();
  }

  async function getTextPack(bookId) {
    if (!state.cache.textPack[bookId]) {
      state.cache.textPack[bookId] = await fetchJson('/data/bcc-study/text-pack/' + bookId + '.json');
    }
    return state.cache.textPack[bookId];
  }

  async function getEnTextPack(bookId) {
    if (!state.cache.enTextPack[bookId]) {
      state.cache.enTextPack[bookId] = await fetchJson('/data/bcc-study/text-pack-en/' + bookId + '.json');
    }
    return state.cache.enTextPack[bookId];
  }

  async function getPlShard(letter) {
    if (!state.cache.plShard[letter]) {
      state.cache.plShard[letter] = await fetchJson('/data/bcc-study/concordance/pl/' + letter + '.json');
    }
    return state.cache.plShard[letter];
  }

  async function getStrongShard(bucket) {
    if (!state.cache.strongShard[bucket]) {
      state.cache.strongShard[bucket] = await fetchJson('/data/bcc-study/concordance/strong/' + bucket + '.json');
    }
    return state.cache.strongShard[bucket];
  }

  async function getStrongIndex() {
    if (!state.cache.strongIndex) {
      state.cache.strongIndex = await fetchJson('/data/bcc-study/concordance/strong-index.json');
    }
    return state.cache.strongIndex;
  }

  async function getEntities() {
    if (!state.cache.entities) {
      state.cache.entities = await fetchJson('/data/bcc-study/concordance/entities.json');
    }
    return state.cache.entities;
  }

  async function getUbgChapter(bookId, chapter) {
    var key = bookId + '-' + String(chapter).padStart(3, '0');
    if (!(key in state.cache.ubg)) {
      try {
        state.cache.ubg[key] = await fetchJson('/data/bible/ubg-2025/' + key + '.json');
      } catch (_) {
        state.cache.ubg[key] = null;
      }
    }
    return state.cache.ubg[key];
  }

  async function getInterlinearChapter(bookId, chapter) {
    var pad = chapter < 10 ? ('0' + chapter) : String(chapter);
    var key = bookId + '_' + pad;
    if (!(key in state.cache.interlinear)) {
      try {
        state.cache.interlinear[key] = await fetchJson('/data/bible/' + key + '.json');
      } catch (_) {
        state.cache.interlinear[key] = null;
      }
    }
    return state.cache.interlinear[key];
  }

  async function getSpsVerses() {
    if (!state.cache.spsVerses) {
      try {
        state.cache.spsVerses = await fetchJson('/S%C5%82owopoS%C5%82owie/verses.json');
      } catch (_) {
        state.cache.spsVerses = {};
      }
    }
    return state.cache.spsVerses;
  }

  async function getGlosyPl() {
    if (!state.cache.glosyPl) {
      try {
        state.cache.glosyPl = await fetchJson('/data/bible/glosy-pl.json');
      } catch (_) {
        state.cache.glosyPl = {};
      }
    }
    return state.cache.glosyPl;
  }

  function verseUrl(bookId, ch, v) {
    var b = state.booksById[bookId];
    var slug = b ? b.slug : 'jana';
    return '/biblia-christian-culture/' + slug + '/' + ch + '/#w' + v;
  }

  function verseLabel(bookId, ch, v) {
    var b = state.booksById[bookId];
    return (b ? b.short : bookId) + ' ' + ch + ',' + v;
  }

  function parseVerseRef(ref) {
    var parts = String(ref || '').split('.');
    if (parts.length !== 3) return null;
    return { bookId: parts[0], ch: Number(parts[1]), v: Number(parts[2]) };
  }

  function decodeMorphPl(morph) {
    var m = String(morph || '').trim();
    if (!m) return 'Brak tagu morfologicznego';
    // Greek Robinson/SBLGNT style
    if (/^(N|V|A|T|P|R|C|D|PREP|CONJ|PRT|ADV|INJ)/i.test(m) && !m.startsWith('H')) {
      var map = {
        PREP: 'Przyimek', CONJ: 'Spójnik', ADV: 'Przysłówek', PRT: 'Partykula', INJ: 'Wykrzyknik'
      };
      if (map[m]) return map[m] + ' (' + m + ')';
      var segs = m.split('-');
      var parts = [];
      var pos = { N: 'Rzeczownik', V: 'Czasownik', A: 'Przymiotnik', T: 'Rodzajnik', P: 'Zaimek osobowy', R: 'Zaimek względny', D: 'Zaimek wskazujący', C: 'Spójnik' }[segs[0]];
      if (pos) parts.push(pos);
      if (segs[0] === 'V' && segs[1]) {
        var tMap = { P: 'czas teraźniejszy', I: 'imperfectum (ciągły przeszły)', A: 'aoryst', F: 'czas przyszły', X: 'perfectum', Y: 'plusquamperfectum' };
        var vMap = { A: 'strona czynna', M: 'strona zwrotna (medium)', P: 'strona bierna', E: 'medium/bierna' };
        var mMap = { I: 'tryb oznajmujący', S: 'tryb łączący', M: 'tryb rozkazujący', N: 'bezokolicznik', P: 'imiesłów', O: 'optativus' };
        if (tMap[segs[1][0]]) parts.push(tMap[segs[1][0]]);
        if (vMap[segs[1][1]]) parts.push(vMap[segs[1][1]]);
        if (mMap[segs[1][2]]) parts.push(mMap[segs[1][2]]);
      } else if (segs[1]) {
        var cMap = { N: 'mianownik', G: 'dopełniacz', D: 'celownik', A: 'biernik', V: 'wołacz' };
        var nMap = { S: 'l.poj.', P: 'l.mn.' };
        var gMap = { M: 'r.męski', F: 'r.żeński', N: 'r.nijaki' };
        if (cMap[segs[1][0]]) parts.push(cMap[segs[1][0]]);
        if (nMap[segs[1][1]]) parts.push(nMap[segs[1][1]]);
        if (gMap[segs[1][2]]) parts.push(gMap[segs[1][2]]);
      }
      if (segs[2] && /^[123][SP]$/.test(segs[2])) {
        parts.push(segs[2][0] + '. os. ' + (segs[2][1] === 'S' ? 'l.poj.' : 'l.mn.'));
      }
      return parts.length ? parts.join(' · ') + ' (' + m + ')' : m;
    }
    // Hebrew OSHB style
    var hParts = [];
    if (m.startsWith('H')) hParts.push('Hebrajski');
    else if (m.startsWith('A')) hParts.push('Aramejski');
    if (/V/.test(m)) hParts.push('Czasownik');
    else if (/N/.test(m)) hParts.push('Rzeczownik');
    else if (/A[a-z]/.test(m)) hParts.push('Przymiotnik');
    else if (/P/.test(m)) hParts.push('Zaimek');
    else if (/R/.test(m)) hParts.push('Przyimek');
    else if (/C/.test(m)) hParts.push('Spójnik');
    else if (/T/.test(m)) hParts.push('Partykula / rodzajnik');
    if (/q/.test(m)) hParts.push('koniugacja Qal');
    else if (/N/.test(m.slice(2))) hParts.push('Nifal');
    else if (/p/.test(m.slice(1, 3))) hParts.push('Piel');
    else if (/h/.test(m.slice(1, 3))) hParts.push('Hifil');
    return hParts.length ? hParts.join(' · ') + ' (' + m + ')' : m;
  }

  // Theme switcher synced with BCC reader (bcc_theme_v1)
  function initTheme() {
    var btns = Array.from(document.querySelectorAll('[data-st-theme]'));
    function applyTheme(t) {
      if (t !== 'paper' && t !== 'sepia' && t !== 'night') t = 'paper';
      document.documentElement.setAttribute('data-theme', t);
      try { localStorage.setItem(THEME_KEY, t); } catch (_) {}
      btns.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-st-theme') === t ? 'true' : 'false');
      });
    }
    applyTheme(document.documentElement.getAttribute('data-theme') || 'paper');
    btns.forEach(function (b) {
      b.addEventListener('click', function () { applyTheme(b.getAttribute('data-st-theme')); });
    });
    var printBtn = document.getElementById('stPrintBtn');
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });
  }

  // Tab management + URL hash sync
  function activateTab(tabName, updateHash) {
    var valid = ['przeglad', 'konkordancja', 'porownywarka', 'slowo-po-slowie', 'slownik', 'synopsa', 'kontekst', 'praktyka', 'asystent', 'nauczyciel', 'moje-studium'];
    if (valid.indexOf(tabName) === -1) tabName = 'przeglad';
    state.activeTab = tabName;
    document.querySelectorAll('[data-st-tab]').forEach(function (btn) {
      var on = btn.getAttribute('data-st-tab') === tabName;
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (updateHash !== false) {
      try { history.replaceState(null, '', '#' + tabName); } catch (_) {}
    }
    if (tabName === 'porownywarka') renderComparison();
    if (tabName === 'slowo-po-slowie') renderInterlinear();
    if (tabName === 'moje-studium') renderMyStudy();
    try {
      window.dispatchEvent(new CustomEvent('bcc:studium-tab', { detail: { tab: tabName } }));
    } catch (_) {}
  }

  function renderOverview() {
    var meta = state.meta;
    if (!meta) return;
    var elBooks = document.getElementById('statBooks');
    var elVerses = document.getElementById('statVerses');
    var elXrefs = document.getElementById('statXrefs');
    var elLex = document.getElementById('statLexicon');
    if (elBooks) elBooks.textContent = formatNumber(meta.stats.books);
    if (elVerses) elVerses.textContent = formatNumber(meta.stats.bccVerses);
    if (elXrefs) elXrefs.textContent = formatNumber(meta.stats.xrefEdges);
    if (elLex) elLex.textContent = formatNumber(meta.stats.lexiconTotal);

    var provWrap = document.getElementById('stProvenanceCards');
    if (provWrap && Array.isArray(meta.provenanceLevels)) {
      provWrap.innerHTML = '';
      var clsMap = { source: 'is-source', linguistic: 'is-ling', context: 'is-ctx', interpretation: 'is-interp', reflection: 'is-refl' };
      meta.provenanceLevels.forEach(function (lv) {
        var card = document.createElement('div');
        card.className = 'st-feature-card';
        card.innerHTML = '<span class="bcc-prov-pill ' + (clsMap[lv.id] || '') + '">' + escapeHtml(lv.label) + '</span><p>' + escapeHtml(lv.desc) + '</p>';
        provWrap.appendChild(card);
      });
    }

    var licWrap = document.getElementById('stLicenseList');
    if (licWrap && Array.isArray(meta.licenses)) {
      licWrap.innerHTML = '';
      meta.licenses.forEach(function (lic) {
        var div = document.createElement('div');
        div.className = 'st-license-item';
        div.innerHTML = '<strong>' + escapeHtml(lic.name) + '</strong><span>' + escapeHtml(lic.license) + '</span>';
        licWrap.appendChild(div);
      });
    }
  }

  function populateBookSelects() {
    var books = (state.meta && state.meta.books) || [];
    var concSel = document.getElementById('stConcBook');
    var cmpSel = document.getElementById('stCmpBook');
    var ilSel = document.getElementById('stIlBook');

    books.forEach(function (b) {
      var label = b.name + ' (' + b.short + ')';
      if (concSel) {
        var o1 = document.createElement('option');
        o1.value = b.id;
        o1.textContent = label;
        concSel.appendChild(o1);
      }
      if (cmpSel) {
        var o2 = document.createElement('option');
        o2.value = b.id;
        o2.textContent = label;
        cmpSel.appendChild(o2);
      }
      if (ilSel) {
        var o3 = document.createElement('option');
        o3.value = b.id;
        o3.textContent = label;
        ilSel.appendChild(o3);
      }
    });
    if (cmpSel) cmpSel.value = state.cmpBook;
    if (ilSel) ilSel.value = state.ilBook;
    syncChapterSelect('stCmpChapter', state.cmpBook, state.cmpChapter);
    syncChapterSelect('stIlChapter', state.ilBook, state.ilChapter);
  }

  function syncChapterSelect(selectId, bookId, selectedCh) {
    var sel = document.getElementById(selectId);
    var book = state.booksById[bookId];
    if (!sel || !book) return;
    sel.innerHTML = '';
    for (var i = 1; i <= book.ch; i++) {
      var opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = 'Rozdział ' + i;
      if (i === selectedCh) opt.selected = true;
      sel.appendChild(opt);
    }
  }

  // ==================== CONCORDANCE (8 TYPES) ====================
  var MODE_CONFIG = {
    word: {
      placeholder: 'Wpisz dokładne słowo polskie (np. światłość, łaska, przymierze, szabat)...',
      chips: ['światłość', 'łaska', 'przymierze', 'miłość', 'prawda', 'szabat', 'baranek', 'zbawienie']
    },
    alpha: {
      placeholder: 'Filtruj hasła w wybranej literze (np. pokój, pasterz)...',
      chips: []
    },
    strong: {
      placeholder: 'Wpisz numer Stronga (G3056, H7225), transliterację (logos, agape) lub polskie znaczenie...',
      chips: ['G3056', 'H7225', 'G0026', 'G5485', 'H7965', 'H0430', 'G5457', 'H1254']
    },
    hebrew: {
      placeholder: 'Szukaj hebrajskiego hasła (np. H7225, H7965, shalom, elohim, pokój, pasterz)...',
      chips: ['H7225', 'H1254', 'H0430', 'H3068', 'H7965', 'H7462', 'H2617', 'H1285']
    },
    greek: {
      placeholder: 'Szukaj greckiego hasła (np. G3056, G0026, logos, charis, światło, życie)...',
      chips: ['G3056', 'G0026', 'G5485', 'G5457', 'G2222', 'G0225', 'G4151', 'G4102']
    },
    lemma: {
      placeholder: 'Wpisz słowo, aby złączyć wszystkie odmiany (np. światłość, miłość, wiara, bóg, słowo)...',
      chips: ['światłość', 'miłość', 'wiara', 'łaska', 'słowo', 'bóg', 'życie', 'przymierze']
    },
    phrase: {
      placeholder: 'Wpisz dokładną frazę 2+ słów (np. na początku, światłość świata, nie bój się)...',
      chips: ['na początku', 'światłość świata', 'łaska i prawda', 'nie bój się', 'królestwo niebieskie', 'baranek boga']
    },
    entity: {
      placeholder: 'Szukaj postaci lub miejsca (np. Dawid, Mojżesz, Abraham, Jerozolima, Betlejem, Galilea)...',
      chips: ['Dawid', 'Mojżesz', 'Abraham', 'Jerozolima', 'Betlejem', 'Galilea', 'Paweł', 'Synaj']
    },
    topic: {
      placeholder: 'Szukaj tematu biblijnego (np. zbawienie, modlitwa, szabat, małżeństwo, cierpienie, powrót)...',
      chips: ['Zbawienie', 'Modlitwa', 'Szabat', 'Miłość', 'Cierpienie', 'Powrót Chrystusa', 'Przebaczenie', 'Duch Święty']
    },
    quote: {
      placeholder: 'Szukaj cytatu ST → NT (np. Emmanuel, Betlejem, Izajasz, Psalm 22, Nowe Przymierze)...',
      chips: ['Emmanuel', 'Betlejem', 'Szema', 'Psalm 22', 'Joel', 'Nowe Przymierze', 'Kamień']
    },
    synonym: {
      placeholder: 'Szukaj rodziny znaczeniowej (np. miłość, słowo, pokój, grzech, łaska, wiara, duch)...',
      chips: ['Miłość', 'Słowo', 'Pokój', 'Grzech', 'Łaska', 'Wiara', 'Duch', 'Czas']
    },
    intertext: {
      placeholder: 'Szukaj powiązania międzytekstowego (np. Baranek, Manna, Babel, Pasterz, Drabina)...',
      chips: ['Na początku', 'Baranek', 'Manna', 'Drabina', 'Babel', 'Pasterz', 'Bestie']
    }
  };

  function setConcordanceMode(mode, skipAutoRun) {
    if (!MODE_CONFIG[mode]) mode = 'word';
    state.concMode = mode;
    document.querySelectorAll('[data-conc-mode]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-conc-mode') === mode ? 'true' : 'false');
    });
    var qInput = document.getElementById('stConcQuery');
    if (qInput) qInput.placeholder = MODE_CONFIG[mode].placeholder;

    var posWrap = document.getElementById('stConcPosWrap');
    var entWrap = document.getElementById('stConcEntityTypeWrap');
    var alphaBar = document.getElementById('stAlphaBar');
    if (posWrap) posWrap.hidden = !(mode === 'strong' || mode === 'hebrew' || mode === 'greek');
    if (entWrap) entWrap.hidden = mode !== 'entity';
    if (alphaBar) alphaBar.hidden = mode !== 'alpha';

    var chipsWrap = document.getElementById('stConcQuickChips');
    if (chipsWrap) {
      chipsWrap.innerHTML = '';
      var list = MODE_CONFIG[mode].chips;
      if (list.length) {
        var lbl = document.createElement('span');
        lbl.textContent = 'Przykłady:';
        chipsWrap.appendChild(lbl);
        list.forEach(function (chip) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'st-chip';
          btn.textContent = chip;
          btn.addEventListener('click', function () {
            if (qInput) qInput.value = chip;
            runConcordanceSearch();
          });
          chipsWrap.appendChild(btn);
        });
      }
    }

    if (!skipAutoRun) {
      if (mode === 'alpha') {
        renderAlphaLetter('s');
      } else if (mode === 'entity' || mode === 'topic' || mode === 'quote' || mode === 'synonym' || mode === 'intertext') {
        runConcordanceSearch();
      } else if (qInput && qInput.value.trim()) {
        runConcordanceSearch();
      }
    }
  }

  function initAlphaBar() {
    var bar = document.getElementById('stAlphaBar');
    if (!bar) return;
    var letters = ['a','b','c','d','e','f','g','h','i','j','k','l','m','n','o','p','r','s','t','u','w','z'];
    bar.innerHTML = '';
    letters.forEach(function (ltr) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'st-alpha-btn';
      btn.setAttribute('data-alpha-letter', ltr);
      btn.setAttribute('aria-pressed', 'false');
      btn.textContent = ltr.toUpperCase();
      btn.addEventListener('click', function () { renderAlphaLetter(ltr); });
      bar.appendChild(btn);
    });
  }

  async function renderAlphaLetter(letter) {
    document.querySelectorAll('[data-alpha-letter]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-alpha-letter') === letter ? 'true' : 'false');
    });
    var statusEl = document.getElementById('stConcStatus');
    var sumEl = document.getElementById('stConcSummary');
    var freqEl = document.getElementById('stConcFreq');
    var resEl = document.getElementById('stConcResults');
    var pagEl = document.getElementById('stConcPagination');
    if (sumEl) sumEl.innerHTML = '';
    if (freqEl) freqEl.innerHTML = '';
    if (resEl) resEl.innerHTML = '';
    if (pagEl) pagEl.innerHTML = '';
    if (statusEl) statusEl.textContent = 'Ładowanie indeksu alfabetycznego dla litery „' + letter.toUpperCase() + '”...';

    try {
      var shard = await getPlShard(letter);
      var filterQ = foldPolish((document.getElementById('stConcQuery') && document.getElementById('stConcQuery').value) || '').trim();
      var allWords = Object.keys(shard.words || {});
      var filtered = filterQ
        ? allWords.filter(function (w) { return foldPolish(w).indexOf(filterQ) !== -1; })
        : allWords.filter(function (w) { return w.length >= 3 && shard.words[w].c >= 5; });
      filtered.sort(function (a, b) {
        return filterQ ? a.localeCompare(b, 'pl') : (shard.words[b].c - shard.words[a].c);
      });
      var shown = filtered.slice(0, 120);
      if (statusEl) {
        statusEl.textContent = 'Litera ' + letter.toUpperCase() + ': ' + formatNumber(allWords.length) + ' haseł w całym kanonie (wyświetlono ' + shown.length + '). Kliknij dowolne słowo, aby otworzyć pełną listę wersetów.';
      }
      if (sumEl) {
        sumEl.innerHTML = '';
        var box = document.createElement('div');
        box.className = 'st-quick-chips';
        shown.forEach(function (w) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'st-chip';
          btn.textContent = w + ' (' + formatNumber(shard.words[w].c) + ')';
          btn.addEventListener('click', function () {
            document.getElementById('stConcQuery').value = w;
            setConcordanceMode('word', true);
            runConcordanceSearch();
          });
          box.appendChild(btn);
        });
        sumEl.appendChild(box);
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = 'Nie udało się załadować indeksu alfabetycznego: ' + err.message;
    }
  }

  function filterBookCounts(bc, testament, bookFilter) {
    var out = {};
    Object.keys(bc || {}).forEach(function (bId) {
      var b = state.booksById[bId];
      if (!b) return;
      if (testament !== 'all' && b.t !== testament) return;
      if (bookFilter !== 'all' && bId !== bookFilter) return;
      out[bId] = bc[bId];
    });
    return out;
  }

  function filterVerseList(verses, testament, bookFilter) {
    return (verses || []).filter(function (ref) {
      var p = parseVerseRef(ref);
      if (!p) return false;
      var b = state.booksById[p.bookId];
      if (!b) return false;
      if (testament !== 'all' && b.t !== testament) return false;
      if (bookFilter !== 'all' && p.bookId !== bookFilter) return false;
      return true;
    });
  }

  function renderBookFrequencyChart(bcFiltered) {
    var freqEl = document.getElementById('stConcFreq');
    if (!freqEl) return;
    freqEl.innerHTML = '';
    var entries = Object.keys(bcFiltered)
      .map(function (bId) { return { bId: bId, count: bcFiltered[bId], book: state.booksById[bId] }; })
      .filter(function (x) { return x.book && x.count > 0; })
      .sort(function (a, b) { return b.count - a.count || a.book.order - b.book.order; });
    if (!entries.length) return;

    var maxCount = entries[0].count;
    var box = document.createElement('div');
    box.className = 'st-freq-box';
    var title = document.createElement('div');
    title.style.fontWeight = '700';
    title.style.fontSize = '13.5px';
    title.textContent = 'Rozkład wystąpień w księgach (' + entries.length + ' ' + (entries.length === 1 ? 'księga' : 'ksiąg') + ' — kliknij księgę, aby przefiltrować):';
    box.appendChild(title);

    var grid = document.createElement('div');
    grid.className = 'st-freq-grid';
    entries.slice(0, 18).forEach(function (item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'st-freq-item';
      var pct = Math.max(6, Math.round((item.count / maxCount) * 100));
      btn.innerHTML = '<div class="st-freq-item-head"><span>' + escapeHtml(item.book.short) + ' · ' + escapeHtml(item.book.name.replace(/^Księga |^Ewangelia |^List do /, '')) + '</span><span>' + formatNumber(item.count) + '</span></div>' +
        '<div class="st-freq-bar-track"><div class="st-freq-bar-fill" style="width:' + pct + '%"></div></div>';
      btn.addEventListener('click', function () {
        var bSel = document.getElementById('stConcBook');
        if (bSel) {
          bSel.value = bSel.value === item.bId ? 'all' : item.bId;
          runConcordanceSearch();
        }
      });
      grid.appendChild(btn);
    });
    box.appendChild(grid);
    freqEl.appendChild(box);
  }

  function highlightMatchesHtml(text, patterns) {
    var safe = escapeHtml(text);
    if (!patterns || !patterns.length) return safe;
    var valid = patterns.filter(Boolean).map(escapeRegex).sort(function (a, b) { return b.length - a.length; });
    if (!valid.length) return safe;
    var rx = new RegExp('(' + valid.join('|') + ')', 'gi');
    return safe.replace(rx, '<mark>$1</mark>');
  }

  async function renderVerseHitsPage(verses, highlightPatterns, page) {
    var resEl = document.getElementById('stConcResults');
    var pagEl = document.getElementById('stConcPagination');
    if (!resEl || !pagEl) return;

    var perPage = 20;
    var totalPages = Math.max(1, Math.ceil(verses.length / perPage));
    page = Math.max(1, Math.min(totalPages, page || 1));
    state.concPage = page;

    var slice = verses.slice((page - 1) * perPage, page * perPage);
    resEl.innerHTML = '<p class="bcc-status-msg">Wczytywanie treści wersetów...</p>';

    var booksNeeded = {};
    slice.forEach(function (ref) {
      var p = parseVerseRef(ref);
      if (p) booksNeeded[p.bookId] = true;
    });
    await Promise.all(Object.keys(booksNeeded).map(function (bId) { return getTextPack(bId).catch(function () { return null; }); }));

    var showUbg = (document.getElementById('stConcTranslation') && document.getElementById('stConcTranslation').value) === 'both';
    if (showUbg) {
      var chKeys = {};
      slice.forEach(function (ref) {
        var p = parseVerseRef(ref);
        if (p) chKeys[p.bookId + ':' + p.ch] = p;
      });
      await Promise.all(Object.values(chKeys).map(function (p) { return getUbgChapter(p.bookId, p.ch); }));
    }

    resEl.innerHTML = '';
    if (!slice.length) {
      resEl.innerHTML = '<p class="bcc-status-note">Brak wersetów spełniających wybrane filtry.</p>';
      pagEl.innerHTML = '';
      return;
    }

    slice.forEach(function (ref) {
      var p = parseVerseRef(ref);
      if (!p) return;
      var pack = state.cache.textPack[p.bookId];
      var vText = (pack && pack.ch && pack.ch[String(p.ch)] && pack.ch[String(p.ch)][String(p.v)]) || '';
      var card = document.createElement('article');
      card.className = 'st-hit-card';

      var head = document.createElement('div');
      head.className = 'st-hit-head';
      var refLink = document.createElement('a');
      refLink.className = 'st-hit-ref';
      refLink.href = verseUrl(p.bookId, p.ch, p.v);
      refLink.textContent = verseLabel(p.bookId, p.ch, p.v) + ' · ' + (state.booksById[p.bookId] ? state.booksById[p.bookId].name : p.bookId) + ' →';
      head.appendChild(refLink);

      var actions = document.createElement('div');
      actions.style.display = 'flex';
      actions.style.gap = '6px';
      var ilBtn = document.createElement('button');
      ilBtn.type = 'button';
      ilBtn.className = 'bcc-btn';
      ilBtn.textContent = 'Słowo po słowie';
      ilBtn.addEventListener('click', function () {
        state.ilBook = p.bookId;
        state.ilChapter = p.ch;
        state.ilVerse = p.v;
        document.getElementById('stIlBook').value = p.bookId;
        syncChapterSelect('stIlChapter', p.bookId, p.ch);
        activateTab('slowo-po-slowie');
      });
      actions.appendChild(ilBtn);
      head.appendChild(actions);
      card.appendChild(head);

      var textP = document.createElement('p');
      textP.className = 'st-hit-text';
      textP.innerHTML = highlightMatchesHtml(vText, highlightPatterns);
      card.appendChild(textP);

      if (showUbg) {
        var ubgKey = p.bookId + '-' + String(p.ch).padStart(3, '0');
        var ubgCh = state.cache.ubg[ubgKey];
        var ubgV = ubgCh && Array.isArray(ubgCh.verses) ? ubgCh.verses.find(function (x) { return Number(x.number) === p.v; }) : null;
        if (ubgV && ubgV.text) {
          var ubgDiv = document.createElement('div');
          ubgDiv.className = 'st-hit-ubg';
          ubgDiv.innerHTML = '<strong>UBG-2025:</strong> ' + escapeHtml(ubgV.text);
          card.appendChild(ubgDiv);
        }
      }
      resEl.appendChild(card);
    });

    pagEl.innerHTML = '';
    if (totalPages > 1) {
      var prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'bcc-btn';
      prevBtn.textContent = '← Poprzednia strona';
      prevBtn.disabled = page <= 1;
      prevBtn.addEventListener('click', function () { renderVerseHitsPage(verses, highlightPatterns, page - 1); });

      var info = document.createElement('span');
      info.className = 'bcc-status-note';
      info.textContent = 'Strona ' + page + ' z ' + totalPages + ' (' + formatNumber(verses.length) + ' wersetów na liście)';

      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'bcc-btn';
      nextBtn.textContent = 'Następna strona →';
      nextBtn.disabled = page >= totalPages;
      nextBtn.addEventListener('click', function () { renderVerseHitsPage(verses, highlightPatterns, page + 1); });

      pagEl.appendChild(prevBtn);
      pagEl.appendChild(info);
      pagEl.appendChild(nextBtn);
    }
  }

  async function inspectStrongCode(code) {
    var statusEl = document.getElementById('stConcStatus');
    var sumEl = document.getElementById('stConcSummary');
    var testament = (document.getElementById('stConcTestament') && document.getElementById('stConcTestament').value) || 'all';
    var bookFilter = (document.getElementById('stConcBook') && document.getElementById('stConcBook').value) || 'all';

    var norm = normalizeStrong(code);
    if (!norm) return;
    if (statusEl) statusEl.textContent = 'Wczytywanie hasła Stronga ' + norm + '...';

    var shard = await getStrongShard(getStrongBucket(norm));
    var entry = shard && shard.entries && shard.entries[norm];
    if (!entry) {
      if (statusEl) statusEl.textContent = 'Nie znaleziono numeru Stronga ' + norm + '.';
      return;
    }

    var isHeb = norm[0] === 'H';
    var bcFiltered = filterBookCounts(entry.bc, testament, bookFilter);
    var filteredCount = Object.values(bcFiltered).reduce(function (a, b) { return a + b; }, 0);
    var verses = filterVerseList(entry.v, testament, bookFilter);

    if (statusEl) {
      statusEl.textContent = norm + ' (' + (entry.o || '') + ' · ' + (entry.t || '') + '): ' + formatNumber(filteredCount) + ' wystąpień w wybranym zakresie (łącznie w korpusie: ' + formatNumber(entry.c) + ').';
    }

    if (sumEl) {
      sumEl.innerHTML = '';
      var card = document.createElement('div');
      card.className = 'st-card';
      card.style.background = 'var(--paper)';
      card.innerHTML =
        '<div class="st-lex-header">' +
          '<span class="st-strong-code">' + escapeHtml(norm) + '</span>' +
          '<span class="st-orig-word ' + (isHeb ? 'is-hebrew' : 'is-greek') + '">' + escapeHtml(entry.o || '') + '</span>' +
          '<span><strong>' + escapeHtml(entry.t || '') + '</strong>' + (entry.p ? ' · ' + escapeHtml(entry.p) : '') + '</span>' +
        '</div>' +
        (entry.g ? '<p style="margin:4px 0 6px;"><strong>Glosa / znaczenie skrótowe:</strong> ' + escapeHtml(entry.g) + '</p>' : '') +
        (entry.d ? '<p style="margin:4px 0 6px;color:var(--muted);font-size:14px;"><strong>Definicja słownikowa:</strong> ' + escapeHtml(entry.d) + '</p>' : '') +
        (entry.m && entry.m.length ? '<p style="margin:4px 0 0;font-size:13px;color:var(--muted);"><strong>Najczęstsze formy morfologiczne:</strong> ' + escapeHtml(entry.m.join(', ')) + '</p>' : '');
      sumEl.appendChild(card);
    }

    renderBookFrequencyChart(bcFiltered);
    await renderVerseHitsPage(verses, [], 1);
  }

  async function inspectEntity(ent) {
    var statusEl = document.getElementById('stConcStatus');
    var sumEl = document.getElementById('stConcSummary');
    var testament = (document.getElementById('stConcTestament') && document.getElementById('stConcTestament').value) || 'all';
    var bookFilter = (document.getElementById('stConcBook') && document.getElementById('stConcBook').value) || 'all';

    var bcFiltered = filterBookCounts(ent.bc, testament, bookFilter);
    var filteredCount = Object.values(bcFiltered).reduce(function (a, b) { return a + b; }, 0);
    var verses = filterVerseList(ent.v, testament, bookFilter);

    if (statusEl) {
      statusEl.textContent = ent.namePl + ' (' + (ent.type === 'person' ? 'Postać biblijna' : 'Miejsce biblijne') + '): ' + formatNumber(filteredCount) + ' wystąpień w wybranym zakresie.';
    }
    if (sumEl) {
      sumEl.innerHTML = '';
      var card = document.createElement('div');
      card.className = 'st-card';
      card.style.background = 'var(--paper)';
      var coordsHtml = (ent.lat != null && ent.lon != null)
        ? '<span class="bcc-prov-pill is-ctx">Współrzędne: ' + Number(ent.lat).toFixed(3) + '°N, ' + Number(ent.lon).toFixed(3) + '°E</span>'
        : '';
      card.innerHTML =
        '<div class="st-lex-header">' +
          '<span class="bcc-prov-pill ' + (ent.type === 'person' ? 'is-source' : 'is-ctx') + '">' + (ent.type === 'person' ? 'Postać' : 'Miejsce') + '</span>' +
          '<strong style="font-family:var(--display);font-size:26px;">' + escapeHtml(ent.namePl) + '</strong>' +
          (ent.original ? '<span style="color:var(--muted);">' + escapeHtml(ent.original) + '</span>' : '') +
          (ent.strong ? '<span class="st-strong-code">' + escapeHtml(ent.strong) + '</span>' : '') +
          coordsHtml +
        '</div>' +
        (ent.role || ent.era ? '<p style="margin:4px 0;font-size:13.5px;color:var(--muted);">' + escapeHtml([ent.role, ent.era].filter(Boolean).join(' · ')) + '</p>' : '') +
        (ent.description ? '<p style="margin:6px 0 8px;">' + escapeHtml(ent.description) + '</p>' : '') +
        (ent.keyRefs && ent.keyRefs.length ? '<p style="margin:0;font-size:13px;color:var(--muted);"><strong>Kluczowe odniesienia:</strong> ' + escapeHtml(ent.keyRefs.join(', ')) + '</p>' : '');
      sumEl.appendChild(card);
    }
    renderBookFrequencyChart(bcFiltered);
    var stem = ent.namePl.replace(/\([^)]*\)/g, '').split(/\s+/)[0].slice(0, 5);
    await renderVerseHitsPage(verses, stem.length >= 3 ? [stem] : [], 1);
  }

  async function runConcordanceSearch() {
    var mode = state.concMode;
    var qRaw = ((document.getElementById('stConcQuery') && document.getElementById('stConcQuery').value) || '').trim();
    var testament = (document.getElementById('stConcTestament') && document.getElementById('stConcTestament').value) || 'all';
    var bookFilter = (document.getElementById('stConcBook') && document.getElementById('stConcBook').value) || 'all';
    var posFilter = (document.getElementById('stConcPos') && document.getElementById('stConcPos').value) || 'all';
    var entTypeFilter = (document.getElementById('stConcEntityType') && document.getElementById('stConcEntityType').value) || 'all';

    var statusEl = document.getElementById('stConcStatus');
    var sumEl = document.getElementById('stConcSummary');
    var freqEl = document.getElementById('stConcFreq');
    var resEl = document.getElementById('stConcResults');
    var pagEl = document.getElementById('stConcPagination');

    if (sumEl) sumEl.innerHTML = '';
    if (freqEl) freqEl.innerHTML = '';
    if (resEl) resEl.innerHTML = '';
    if (pagEl) pagEl.innerHTML = '';

    if (mode === 'alpha') {
      var activeLtrBtn = document.querySelector('[data-alpha-letter][aria-pressed="true"]');
      var ltr = activeLtrBtn ? activeLtrBtn.getAttribute('data-alpha-letter') : (qRaw ? getPlShardKey(qRaw) : 's');
      return renderAlphaLetter(ltr);
    }

    if (mode === 'topic' && window.__bccStudiumStage2 && typeof window.__bccStudiumStage2.runTopicConcordance === 'function') {
      return window.__bccStudiumStage2.runTopicConcordance(qRaw);
    }

    if ((mode === 'quote' || mode === 'synonym' || mode === 'intertext') && window.__bccStudiumStage4 && typeof window.__bccStudiumStage4.runAdvancedConcordance === 'function') {
      return window.__bccStudiumStage4.runAdvancedConcordance(mode, qRaw);
    }

    if (mode === 'entity') {
      var entData = await getEntities();
      var list = (entData.entities || []).filter(function (e) {
        if (entTypeFilter !== 'all' && e.type !== entTypeFilter) return false;
        if (!qRaw) return true;
        var fQ = foldPolish(qRaw);
        return foldPolish(e.namePl + ' ' + e.nameEn + ' ' + e.strong + ' ' + e.role + ' ' + e.description).indexOf(fQ) !== -1;
      });
      if (qRaw) {
        var exactEnt = list.find(function (e) {
          var fN = foldPolish(e.namePl.replace(/\([^)]*\)/g, '').trim());
          var fE = foldPolish(e.nameEn || '');
          return fN === foldPolish(qRaw) || fE === foldPolish(qRaw);
        });
        if (exactEnt) return inspectEntity(exactEnt);
      }
      if (list.length === 1) {
        return inspectEntity(list[0]);
      }
      if (statusEl) statusEl.textContent = 'Znaleziono ' + list.length + ' postaci i miejsc biblijnych. Kliknij kartę, aby zobaczyć rozkład w księgach i wersety BCC.';
      if (sumEl) {
        var grid = document.createElement('div');
        grid.className = 'st-grid-3';
        list.forEach(function (ent) {
          var card = document.createElement('article');
          card.className = 'st-feature-card';
          card.innerHTML =
            '<span class="bcc-prov-pill ' + (ent.type === 'person' ? 'is-source' : 'is-ctx') + '">' + (ent.type === 'person' ? 'Postać' : 'Miejsce') + ' · ' + formatNumber(ent.c) + ' wyst.</span>' +
            '<h3>' + escapeHtml(ent.namePl) + '</h3>' +
            '<p>' + escapeHtml((ent.description || '').slice(0, 125)) + ((ent.description || '').length > 125 ? '…' : '') + '</p>';
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'bcc-btn';
          btn.textContent = 'Pokaż wersety i rozkład →';
          btn.addEventListener('click', function () { inspectEntity(ent); });
          card.appendChild(btn);
          grid.appendChild(card);
        });
        sumEl.appendChild(grid);
      }
      return;
    }

    if (!qRaw) {
      if (statusEl) statusEl.textContent = 'Wpisz szukane słowo, frazę lub kod Stronga albo kliknij jeden z przykładów powyżej.';
      return;
    }

    // Modes 3, 4, 5: Strong / Hebrew / Greek
    if (mode === 'strong' || mode === 'hebrew' || mode === 'greek') {
      var directCode = normalizeStrong(qRaw);
      if (directCode) {
        if (mode === 'hebrew' && directCode[0] !== 'H') {
          if (statusEl) statusEl.textContent = 'W trybie Hebrajskim szukamy kodów H#### (przełącz na Stronga lub Grecki dla ' + directCode + ').';
          return;
        }
        if (mode === 'greek' && directCode[0] !== 'G') {
          if (statusEl) statusEl.textContent = 'W trybie Greckim szukamy kodów G#### (przełącz na Stronga lub Hebrajski dla ' + directCode + ').';
          return;
        }
        return inspectStrongCode(directCode);
      }

      if (statusEl) statusEl.textContent = 'Przeszukiwanie leksykonu Stronga (20 194 haseł)...';
      var sIdx = await getStrongIndex();
      var fQ = foldPolish(qRaw);
      var rawLower = qRaw.toLowerCase();
      var matches = (sIdx.rows || []).filter(function (row) {
        var code = row[0];
        if (mode === 'hebrew' && code[0] !== 'H') return false;
        if (mode === 'greek' && code[0] !== 'G') return false;
        if (posFilter !== 'all' && row[4] !== posFilter) return false;
        if (code.toLowerCase().indexOf(rawLower) !== -1) return true;
        if (String(row[1] || '').indexOf(qRaw) !== -1) return true;
        if (foldPolish(row[2]).indexOf(fQ) !== -1) return true;
        if (foldPolish(row[3]).indexOf(fQ) !== -1) return true;
        return false;
      });

      if (matches.length === 1) {
        return inspectStrongCode(matches[0][0]);
      }
      if (!matches.length) {
        if (statusEl) statusEl.textContent = 'Brak pasujących haseł Stronga dla zapytania „' + qRaw + '”. Spróbuj kodu (np. G3056, H7225) lub transliteracji (logos, shalom).';
        return;
      }

      if (statusEl) statusEl.textContent = 'Znaleziono ' + formatNumber(matches.length) + ' haseł oryginału (wyświetlono top ' + Math.min(30, matches.length) + '). Kliknij wybrane hasło:';
      if (sumEl) {
        var listDiv = document.createElement('div');
        listDiv.className = 'st-grid-3';
        matches.slice(0, 30).forEach(function (row) {
          var isHeb = row[0][0] === 'H';
          var card = document.createElement('div');
          card.className = 'st-feature-card';
          card.innerHTML =
            '<div><span class="st-strong-code">' + escapeHtml(row[0]) + '</span> <span style="font-size:12px;color:var(--muted);">' + formatNumber(row[5]) + ' wyst.</span></div>' +
            '<div class="st-orig-word ' + (isHeb ? 'is-hebrew' : 'is-greek') + '" style="font-size:24px;">' + escapeHtml(row[1]) + '</div>' +
            '<p><strong>' + escapeHtml(row[2]) + '</strong> — ' + escapeHtml(row[3]) + '</p>';
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'bcc-btn';
          btn.textContent = 'Otwórz konkordancję ' + row[0] + ' →';
          btn.addEventListener('click', function () { inspectStrongCode(row[0]); });
          card.appendChild(btn);
          listDiv.appendChild(card);
        });
        sumEl.appendChild(listDiv);
      }
      return;
    }

    // Mode 7: Phrase (Frazeologiczna) across all 66 books via inverted book intersection + text-pack scan
    if (mode === 'phrase') {
      var phraseClean = qRaw.replace(/\s+/g, ' ').trim();
      var tokens = (phraseClean.toLowerCase().match(/[a-ząćęłńóśźż]{2,}/g) || []);
      if (!tokens.length) {
        if (statusEl) statusEl.textContent = 'Wpisz frazę złożoną z co najmniej jednego słowa (2+ litery).';
        return;
      }
      if (statusEl) statusEl.textContent = 'Wyszukiwanie frazy „' + phraseClean + '” w 66 księgach BCC...';

      // Candidate books via PL shards intersection
      var candidateBooks = null;
      var uniqueToks = Array.from(new Set(tokens));
      for (var ti = 0; ti < uniqueToks.length; ti++) {
        var tok = uniqueToks[ti];
        var sh = await getPlShard(getPlShardKey(tok));
        var wEntry = sh.words[tok];
        if (!wEntry) {
          // Diacritic-folded fallback lookup
          var fTok = foldPolish(tok);
          var foldedKey = Object.keys(sh.words).find(function (k) { return foldPolish(k) === fTok; });
          if (foldedKey) wEntry = sh.words[foldedKey];
        }
        if (wEntry && wEntry.bc) {
          var bookSet = new Set(Object.keys(wEntry.bc));
          if (candidateBooks === null) candidateBooks = bookSet;
          else candidateBooks = new Set(Array.from(candidateBooks).filter(function (b) { return bookSet.has(b); }));
        }
      }

      var booksToScan = (candidateBooks ? Array.from(candidateBooks) : state.meta.books.map(function (b) { return b.id; }))
        .filter(function (bId) {
          var b = state.booksById[bId];
          if (!b) return false;
          if (testament !== 'all' && b.t !== testament) return false;
          if (bookFilter !== 'all' && bId !== bookFilter) return false;
          return true;
        });

      var foldedPhrase = foldPolish(phraseClean);
      var phraseBc = {};
      var phraseVerses = [];
      var totalHits = 0;

      // Load candidate book text-packs in chunks of 10
      for (var idx = 0; idx < booksToScan.length; idx += 10) {
        var chunk = booksToScan.slice(idx, idx + 10);
        var packs = await Promise.all(chunk.map(function (bId) { return getTextPack(bId).catch(function () { return null; }); }));
        packs.forEach(function (pack) {
          if (!pack || !pack.ch) return;
          Object.keys(pack.ch).forEach(function (chStr) {
            var chObj = pack.ch[chStr];
            Object.keys(chObj).forEach(function (vStr) {
              var txt = chObj[vStr];
              if (foldPolish(txt).indexOf(foldedPhrase) !== -1) {
                totalHits += 1;
                phraseBc[pack.id] = (phraseBc[pack.id] || 0) + 1;
                phraseVerses.push(pack.id + '.' + chStr + '.' + vStr);
              }
            });
          });
        });
      }

      if (statusEl) {
        statusEl.textContent = 'Fraza „' + phraseClean + '”: znaleziono ' + formatNumber(totalHits) + ' wersetów w ' + Object.keys(phraseBc).length + ' księgach BCC.';
      }
      renderBookFrequencyChart(phraseBc);
      await renderVerseHitsPage(phraseVerses, [phraseClean], 1);
      return;
    }

    // Modes 1 (Wyrazowa) & 6 (Lematyczna)
    var wordLower = qRaw.toLowerCase().split(/\s+/)[0];
    if (mode === 'lemma' && normalizeStrong(qRaw)) {
      return inspectStrongCode(qRaw);
    }

    if (statusEl) statusEl.textContent = 'Przeszukiwanie konkordancji polskiej dla „' + wordLower + '”...';
    var shard = await getPlShard(getPlShardKey(wordLower));
    var exactEntry = shard.words[wordLower];

    if (!exactEntry) {
      var foldedQ = foldPolish(wordLower);
      var foldedMatch = Object.keys(shard.words).find(function (w) { return foldPolish(w) === foldedQ; });
      if (foldedMatch) {
        wordLower = foldedMatch;
        exactEntry = shard.words[foldedMatch];
      }
    }

    if (!exactEntry) {
      // Prefix / substring suggestions
      var fQ2 = foldPolish(wordLower);
      var suggestions = Object.keys(shard.words)
        .filter(function (w) { return foldPolish(w).indexOf(fQ2) !== -1; })
        .sort(function (a, b) { return shard.words[b].c - shard.words[a].c; })
        .slice(0, 24);
      if (statusEl) {
        statusEl.textContent = suggestions.length
          ? 'Brak dokładnej formy „' + qRaw + '”. Zobacz pokrewne słowa w BCC:'
          : 'Nie znaleziono słowa „' + qRaw + '” w korpusie BCC. Spróbuj formy podstawowej lub trybu Frazeologicznego.';
      }
      if (suggestions.length && sumEl) {
        var sBox = document.createElement('div');
        sBox.className = 'st-quick-chips';
        suggestions.forEach(function (w) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'st-chip';
          btn.textContent = w + ' (' + formatNumber(shard.words[w].c) + ')';
          btn.addEventListener('click', function () {
            document.getElementById('stConcQuery').value = w;
            runConcordanceSearch();
          });
          sBox.appendChild(btn);
        });
        sumEl.appendChild(sBox);
      }
      return;
    }

    if (mode === 'lemma') {
      var lemmaKey = exactEntry.l || wordLower;
      var forms = (shard.lemmas && shard.lemmas[lemmaKey]) ? shard.lemmas[lemmaKey].slice() : [wordLower];
      // Also search across same-initial lemma cluster; combine counts & deduplicate verses
      var combinedBc = {};
      var verseSet = new Set();
      var totalLemmaCount = 0;
      forms.forEach(function (f) {
        var fe = shard.words[f];
        if (!fe) return;
        var fBc = filterBookCounts(fe.bc, testament, bookFilter);
        Object.keys(fBc).forEach(function (bId) {
          combinedBc[bId] = (combinedBc[bId] || 0) + fBc[bId];
          totalLemmaCount += fBc[bId];
        });
        filterVerseList(fe.v, testament, bookFilter).forEach(function (vRef) { verseSet.add(vRef); });
      });

      var combinedVerses = Array.from(verseSet).sort(function (a, b) {
        var pa = parseVerseRef(a), pb = parseVerseRef(b);
        var oa = state.booksById[pa.bookId] ? state.booksById[pa.bookId].order : 99;
        var ob = state.booksById[pb.bookId] ? state.booksById[pb.bookId].order : 99;
        return oa - ob || pa.ch - pb.ch || pa.v - pb.v;
      });

      if (statusEl) {
        statusEl.textContent = 'Lemat „' + lemmaKey + '” (' + forms.length + ' odmian w BCC): ' + formatNumber(totalLemmaCount) + ' wystąpień w ' + formatNumber(combinedVerses.length) + ' wersetach.';
      }
      if (sumEl) {
        var fWrap = document.createElement('div');
        fWrap.className = 'st-quick-chips';
        var lbl2 = document.createElement('span');
        lbl2.textContent = 'Połączone formy odmiany:';
        fWrap.appendChild(lbl2);
        forms.slice(0, 28).forEach(function (f) {
          var chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'st-chip';
          chip.textContent = f + ' (' + formatNumber(shard.words[f] ? shard.words[f].c : 0) + ')';
          chip.addEventListener('click', function () {
            document.getElementById('stConcQuery').value = f;
            setConcordanceMode('word', true);
            runConcordanceSearch();
          });
          fWrap.appendChild(chip);
        });
        sumEl.appendChild(fWrap);
      }
      renderBookFrequencyChart(combinedBc);
      await renderVerseHitsPage(combinedVerses, forms, 1);
      return;
    }

    // Mode 1: Wyrazowa
    var bcFiltered = filterBookCounts(exactEntry.bc, testament, bookFilter);
    var totalInScope = Object.values(bcFiltered).reduce(function (a, b) { return a + b; }, 0);
    var verses = filterVerseList(exactEntry.v, testament, bookFilter);

    if (statusEl) {
      statusEl.textContent = 'Słowo „' + wordLower + '”: ' + formatNumber(totalInScope) + ' wystąpień w wybranym zakresie (łącznie w całej Biblii BCC: ' + formatNumber(exactEntry.c) + ').';
    }
    if (sumEl && exactEntry.l && shard.lemmas && shard.lemmas[exactEntry.l] && shard.lemmas[exactEntry.l].length > 1) {
      var lemHint = document.createElement('div');
      lemHint.className = 'st-quick-chips';
      lemHint.innerHTML = '<span>Należy do rodziny lematu <strong>' + escapeHtml(exactEntry.l) + '</strong> (' + shard.lemmas[exactEntry.l].length + ' odmian):</span>';
      var lemBtn = document.createElement('button');
      lemBtn.type = 'button';
      lemBtn.className = 'st-chip';
      lemBtn.textContent = 'Pokaż wszystkie odmiany (Tryb Lematyczny) →';
      lemBtn.addEventListener('click', function () {
        setConcordanceMode('lemma', true);
        runConcordanceSearch();
      });
      lemHint.appendChild(lemBtn);
      sumEl.appendChild(lemHint);
    }

    renderBookFrequencyChart(bcFiltered);
    await renderVerseHitsPage(verses, [wordLower], 1);
  }

  // ==================== PARALLEL COMPARISON (BCC <-> UBG-2025) ====================
  function renderDiffHighlighted(textA, textB) {
    if (!state.cmpDiffOn || !textB) return escapeHtml(textA);
    var otherWords = new Set((foldPolish(textB).match(/[a-z]{3,}/g) || []));
    return escapeHtml(textA).replace(/[A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż]{3,}/g, function (tok) {
      return otherWords.has(foldPolish(tok)) ? tok : '<span class="st-diff-tok">' + tok + '</span>';
    });
  }

  async function renderComparison() {
    var bookId = state.cmpBook;
    var ch = state.cmpChapter;
    var book = state.booksById[bookId];
    var statusEl = document.getElementById('stCmpStatus');
    var noticeEl = document.getElementById('stCmpNotice');
    var tableEl = document.getElementById('stCmpTable');
    var readerLink = document.getElementById('stCmpReaderLink');

    if (readerLink && book) {
      readerLink.href = '/biblia-christian-culture/' + book.slug + '/' + ch + '/';
    }
    if (noticeEl) {
      noticeEl.hidden = true;
      noticeEl.textContent = '';
    }
    if (statusEl) statusEl.textContent = 'Wczytywanie porównania BCC PL ↔ UBG-2025...';

    try {
      var pack = await getTextPack(bookId);
      var enPack = state.cmpEnOn ? await getEnTextPack(bookId) : null;
      var enVersesObj = (enPack && enPack.ch && enPack.ch[String(ch)]) || {};
      var bccVersesObj = (pack && pack.ch && pack.ch[String(ch)]) || {};
      var ubgCh = null;
      var ubgVersesMap = {};

      if (bookId === 'JOL' && ch === 4) {
        ubgCh = await getUbgChapter('JOL', 3);
        if (noticeEl) {
          noticeEl.hidden = false;
          noticeEl.innerHTML = '<strong>Uwaga numeracyjna (Księga Joela):</strong> BCC stosuje podział hebrajski (4 rozdziały), natomiast UBG-2025 stosuje podział tradycyjny (3 rozdziały). Poniżej zestawiono BCC Jl 4 z odpowiadającym mu rozdziałem UBG-2025 Jl 3.';
        }
      } else {
        ubgCh = await getUbgChapter(bookId, ch);
      }

      if (ubgCh && Array.isArray(ubgCh.verses)) {
        ubgCh.verses.forEach(function (v) { ubgVersesMap[String(v.number)] = v.text; });
      }
      // Handle Malachi 3:19-24 (BCC Hebrew) == Malachi 4:1-6 (UBG-2025)
      if (bookId === 'MAL' && ch === 3) {
        var mal4 = await getUbgChapter('MAL', 4);
        if (mal4 && Array.isArray(mal4.verses)) {
          mal4.verses.forEach(function (v) { ubgVersesMap[String(18 + Number(v.number))] = '[UBG Ml 4:' + v.number + '] ' + v.text; });
          if (noticeEl) {
            noticeEl.hidden = false;
            noticeEl.innerHTML = '<strong>Uwaga numeracyjna (Księga Malachiasza):</strong> W numeracji hebrajskiej (BCC) wersety Ml 3:19–24 odpowiadają rozdziałowi Ml 4:1–6 w UBG-2025 — zestawiono je poniżej w jednej linii.';
          }
        }
      }

      var allNums = Array.from(new Set(Object.keys(bccVersesObj).concat(Object.keys(ubgVersesMap))))
        .map(Number)
        .filter(Boolean)
        .sort(function (a, b) { return a - b; });

      if (state.cmpEnOn && noticeEl) {
        noticeEl.hidden = false;
        var enNote = '<strong>Kolumna BCC English (szkic do przeglądu / draft):</strong> wyświetlasz równolegle przekład angielski Bible Christian Culture (66 ksiąg / 1 189 rozdziałów, status <em>draft / pending review</em>).';
        noticeEl.innerHTML = noticeEl.innerHTML ? (noticeEl.innerHTML + '<br/>' + enNote) : enNote;
      }

      if (tableEl) {
        tableEl.innerHTML = '';
        var head = document.createElement('div');
        head.className = 'st-compare-head' + (state.cmpEnOn ? ' has-en' : '');
        head.innerHTML = '<div>Werset</div><div>Biblia Christian Culture (BCC PL)</div><div>Uwspółcześniona Biblia Gdańska (UBG-2025)</div>' +
          (state.cmpEnOn ? '<div>Bible Christian Culture (EN · szkic)</div>' : '');
        tableEl.appendChild(head);

        allNums.forEach(function (vNum) {
          var bccT = bccVersesObj[String(vNum)] || '—';
          var ubgT = ubgVersesMap[String(vNum)] || '—';
          var enT = enVersesObj[String(vNum)] || '—';
          var row = document.createElement('div');
          row.className = 'st-compare-row' + (state.cmpEnOn ? ' has-en' : '');
          row.innerHTML =
            '<a class="st-compare-num" href="' + verseUrl(bookId, ch, vNum) + '" title="Otwórz werset w czytniku BCC">' + escapeHtml(book.short + ' ' + ch + ',' + vNum) + '</a>' +
            '<div class="st-compare-col"><span class="st-compare-col-label">BCC PL</span>' + renderDiffHighlighted(bccT, ubgT) + '</div>' +
            '<div class="st-compare-col"><span class="st-compare-col-label">UBG-2025</span>' + renderDiffHighlighted(ubgT, bccT) + '</div>' +
            (state.cmpEnOn ? '<div class="st-compare-col"><span class="st-compare-col-label">BCC EN (szkic)</span>' + escapeHtml(enT) + '</div>' : '');
          tableEl.appendChild(row);
        });
      }
      if (statusEl) {
        statusEl.textContent = book.name + ' · Rozdział ' + ch + ' (' + allNums.length + ' wersetów).';
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = 'Błąd wczytywania rozdziału: ' + err.message;
    }
  }

  // ==================== INTERLINEAR (SŁOWO PO SŁOWIE) ====================
  async function renderInterlinear() {
    var bookId = state.ilBook;
    var ch = state.ilChapter;
    var book = state.booksById[bookId];
    var statusEl = document.getElementById('stIlStatus');
    var wsEl = document.getElementById('stIlWorkspace');
    var artEl = document.getElementById('stIlArticleBanner');
    var vSel = document.getElementById('stIlVerse');
    var readerLink = document.getElementById('stIlReaderLink');

    if (statusEl) statusEl.textContent = 'Wczytywanie tekstu oryginalnego i analizy interlinearnej...';

    try {
      var results = await Promise.all([
        getTextPack(bookId),
        getInterlinearChapter(bookId, ch),
        getUbgChapter(bookId, ch),
        getSpsVerses(),
        getGlosyPl()
      ]);
      var pack = results[0];
      var ilData = results[1];
      var ubgCh = results[2];
      var spsMap = results[3] || {};
      var glosyPl = results[4] || {};

      var bccVersesObj = (pack && pack.ch && pack.ch[String(ch)]) || {};
      var verseNums = Object.keys(bccVersesObj).map(Number).filter(Boolean).sort(function (a, b) { return a - b; });
      if (!verseNums.length) verseNums = [1];
      if (verseNums.indexOf(state.ilVerse) === -1) state.ilVerse = verseNums[0];

      if (vSel) {
        vSel.innerHTML = '';
        verseNums.forEach(function (vn) {
          var opt = document.createElement('option');
          opt.value = String(vn);
          opt.textContent = 'Werset ' + vn;
          if (vn === state.ilVerse) opt.selected = true;
          vSel.appendChild(opt);
        });
      }

      var vNum = state.ilVerse;
      if (readerLink && book) {
        readerLink.href = verseUrl(bookId, ch, vNum);
      }

      var verseKey = bookId + '.' + ch + '.' + vNum;
      var spsArticles = spsMap[verseKey];
      if (artEl) {
        if (Array.isArray(spsArticles) && spsArticles.length) {
          artEl.hidden = false;
          artEl.className = 'st-card';
          artEl.style.borderColor = 'var(--st-accent)';
          artEl.innerHTML = '<div class="st-eyebrow">Poziom 4 · Redakcyjne opracowanie „Słowo po Słowie”</div>' +
            spsArticles.map(function (a) {
              return '<p style="margin:6px 0;"><a class="bcc-btn st-btn-orange" href="' + escapeHtml(a.url) + '">Czytaj artykuł: ' + escapeHtml(a.title) + ' →</a></p>';
            }).join('');
        } else {
          artEl.hidden = true;
          artEl.innerHTML = '';
        }
      }

      var bccText = bccVersesObj[String(vNum)] || '';
      var ubgV = ubgCh && Array.isArray(ubgCh.verses) ? ubgCh.verses.find(function (x) { return Number(x.number) === vNum; }) : null;
      var ilVerseObj = ilData && Array.isArray(ilData.verses) ? ilData.verses.find(function (x) { return Number(x.verse) === vNum; }) : null;
      var tokens = (ilVerseObj && Array.isArray(ilVerseObj.interlinear)) ? ilVerseObj.interlinear : [];
      var isHebrew = (book && book.t === 'ot') || (ilData && ilData.originalLang === 'Hebrew');

      if (statusEl) {
        statusEl.textContent = book.name + ' ' + ch + ',' + vNum + ' — ' + (isHebrew ? 'Oryginał hebrajski (WLC/OSHB)' : 'Oryginał grecki (SBLGNT/STEPBible)') + ' · ' + tokens.length + ' słów.';
      }

      if (wsEl) {
        wsEl.innerHTML = '';
        var box = document.createElement('div');
        box.className = 'st-interlinear-verse';

        var heading = document.createElement('div');
        heading.innerHTML =
          '<div class="st-eyebrow">' + escapeHtml(book.name + ' · ' + book.short + ' ' + ch + ',' + vNum) + '</div>' +
          '<p class="st-hit-text" style="margin:4px 0 8px;"><strong>BCC PL:</strong> ' + escapeHtml(bccText) + '</p>' +
          (ubgV ? '<p style="margin:0;color:var(--muted);font-size:14.5px;"><strong>UBG-2025:</strong> ' + escapeHtml(ubgV.text) + '</p>' : '');
        box.appendChild(heading);

        var flow = document.createElement('div');
        flow.className = 'st-token-flow' + (isHebrew ? ' is-rtl' : '');
        var detailPanel = document.createElement('div');
        detailPanel.className = 'st-token-detail';
        detailPanel.hidden = true;

        async function showTokenDetail(tok, btnEl) {
          flow.querySelectorAll('.st-token-card').forEach(function (c) { c.classList.remove('is-active'); });
          if (btnEl) btnEl.classList.add('is-active');
          detailPanel.hidden = false;
          detailPanel.innerHTML = '<p class="bcc-status-msg">Wczytywanie hasła słownikowego...</p>';

          var normCode = normalizeStrong(tok.strong);
          var lexEntry = null;
          if (normCode) {
            try {
              var sh = await getStrongShard(getStrongBucket(normCode));
              lexEntry = sh && sh.entries && sh.entries[normCode];
            } catch (_) {}
          }

          detailPanel.innerHTML =
            '<div class="st-lex-header">' +
              '<span class="st-orig-word ' + (isHebrew ? 'is-hebrew' : 'is-greek') + '">' + escapeHtml(tok.original || '') + '</span>' +
              (normCode ? '<span class="st-strong-code">' + escapeHtml(normCode) + '</span>' : '') +
              '<span><strong>' + escapeHtml(tok.translit || '') + '</strong>' + (tok.lemma ? ' · lemat: ' + escapeHtml(tok.lemma) : '') + '</span>' +
            '</div>' +
            '<p style="margin:4px 0;"><strong>Morfologia:</strong> ' + escapeHtml(decodeMorphPl(tok.morph)) + '</p>' +
            '<p style="margin:4px 0;"><strong>Glosa:</strong> ' + escapeHtml((lexEntry && lexEntry.g) || tok.gloss || '—') + '</p>' +
            (lexEntry && lexEntry.d ? '<p style="margin:4px 0 10px;color:var(--muted);font-size:14px;"><strong>Leksykon:</strong> ' + escapeHtml(lexEntry.d) + '</p>' : '') +
            (lexEntry ? '<p style="margin:4px 0 10px;font-size:13.5px;">Wystąpień w całej Biblii: <strong>' + formatNumber(lexEntry.c) + '</strong></p>' : '');

          if (normCode) {
            var jumpBtn = document.createElement('button');
            jumpBtn.type = 'button';
            jumpBtn.className = 'bcc-btn st-btn-orange';
            jumpBtn.textContent = 'Pokaż wszystkie wystąpienia ' + normCode + ' w Konkordancji →';
            jumpBtn.addEventListener('click', function () {
              document.getElementById('stConcQuery').value = normCode;
              setConcordanceMode('strong', true);
              activateTab('konkordancja');
              runConcordanceSearch();
            });
            detailPanel.appendChild(jumpBtn);
          }
        }

        tokens.forEach(function (tok, idx) {
          var card = document.createElement('button');
          card.type = 'button';
          card.className = 'st-token-card';
          var normStr = normalizeStrong(tok.strong);
          var displayGloss = (normStr && glosyPl[normStr]) || tok.gloss || '';
          card.innerHTML =
            '<span class="st-token-orig ' + (isHebrew ? 'is-hebrew' : 'is-greek') + '">' + escapeHtml(tok.original || '') + '</span>' +
            '<span class="st-token-translit">' + escapeHtml(tok.translit || '') + '</span>' +
            '<span class="st-token-gloss">' + escapeHtml(displayGloss) + '</span>' +
            '<span class="st-token-meta">' + escapeHtml([normStr || tok.strong || '', tok.morph || ''].filter(Boolean).join(' · ')) + '</span>';
          card.addEventListener('click', function () { showTokenDetail(tok, card); });
          flow.appendChild(card);
          if (idx === 0) {
            setTimeout(function () { showTokenDetail(tok, card); }, 0);
          }
        });

        box.appendChild(flow);
        box.appendChild(detailPanel);
        wsEl.appendChild(box);
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = 'Błąd ładowania analizy interlinearnej: ' + err.message;
    }
  }

  // ==================== MOJE STUDIUM 2.0 ====================
  async function renderMyStudy() {
    var annots = loadJsonStorage(ANNOT_KEY, {});
    var journal = loadJsonStorage(JOURNAL_KEY, []);
    if (!Array.isArray(journal)) journal = [];

    var keys = Object.keys(annots);
    var hlCount = 0, bmCount = 0, ntCount = 0;
    keys.forEach(function (k) {
      var r = annots[k] || {};
      if (r.highlight) hlCount += 1;
      if (r.bookmark) bmCount += 1;
      if (r.note && r.note.trim()) ntCount += 1;
    });

    document.getElementById('stMyHighlightsCount').textContent = formatNumber(hlCount);
    document.getElementById('stMyBookmarksCount').textContent = formatNumber(bmCount);
    document.getElementById('stMyNotesCount').textContent = formatNumber(ntCount);
    document.getElementById('stMyJournalCount').textContent = formatNumber(journal.length);

    // Render Journal
    var jList = document.getElementById('stJournalList');
    if (jList) {
      jList.innerHTML = '';
      if (!journal.length) {
        jList.innerHTML = '<p class="bcc-status-note">Brak wpisów w Dzienniku Indukcyjnym. Dodaj pierwszą notatkę Obserwacja → Interpretacja → Zastosowanie po lewej stronie.</p>';
      } else {
        journal.forEach(function (entry, idx) {
          var card = document.createElement('article');
          card.className = 'st-hit-card';
          var col = entry.color || 'gold';
          card.innerHTML =
            '<div class="st-hit-head">' +
              '<strong>' + escapeHtml(entry.ref || 'Studium') + '</strong>' +
              '<span class="st-hl-chip st-hl-' + escapeHtml(col) + '">' + escapeHtml(COLOR_LABELS[col] || col) + '</span>' +
            '</div>' +
            (entry.obs ? '<p style="margin:4px 0;font-size:14px;"><strong>Obserwacja:</strong> ' + escapeHtml(entry.obs) + '</p>' : '') +
            (entry.interp ? '<p style="margin:4px 0;font-size:14px;"><strong>Interpretacja:</strong> ' + escapeHtml(entry.interp) + '</p>' : '') +
            (entry.app ? '<p style="margin:4px 0;font-size:14px;"><strong>Zastosowanie:</strong> ' + escapeHtml(entry.app) + '</p>' : '') +
            '<p style="margin:6px 0 0;font-size:12px;color:var(--muted);">Zapisano: ' + escapeHtml(new Date(entry.createdAt || Date.now()).toLocaleString('pl-PL')) + '</p>';
          var delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'bcc-btn';
          delBtn.style.marginTop = '8px';
          delBtn.textContent = 'Usuń wpis';
          delBtn.addEventListener('click', function () {
            var cur = loadJsonStorage(JOURNAL_KEY, []);
            cur.splice(idx, 1);
            saveJsonStorage(JOURNAL_KEY, cur);
            renderMyStudy();
          });
          card.appendChild(delBtn);
          jList.appendChild(card);
        });
      }
    }

    // Render Reader Annotations
    var aList = document.getElementById('stMyAnnotationsList');
    if (!aList) return;
    var searchQ = foldPolish((document.getElementById('stMySearch') && document.getElementById('stMySearch').value) || '').trim();
    var cFilter = state.myColorFilter;

    var filteredKeys = keys.filter(function (k) {
      var r = annots[k] || {};
      if (!r.highlight && !r.bookmark && !(r.note && r.note.trim())) return false;
      var col = r.color || 'gold';
      if (cFilter === 'notes' && !(r.note && r.note.trim())) return false;
      else if (cFilter === 'bookmarks' && !r.bookmark) return false;
      else if (cFilter !== 'all' && cFilter !== 'notes' && cFilter !== 'bookmarks') {
        if (!r.highlight || col !== cFilter) return false;
      }
      if (searchQ) {
        var hay = foldPolish(k + ' ' + (r.note || ''));
        if (hay.indexOf(searchQ) === -1) return false;
      }
      return true;
    });

    if (!filteredKeys.length) {
      aList.innerHTML = '<p class="bcc-status-note">Brak zapisanych podkreśleń lub notatek dla wybranego filtra. Kliknij dowolny werset podczas czytania Biblii BCC, aby go podkreślić lub zapisać notatkę.</p>';
      return;
    }

    // Preload needed text packs
    var booksNeeded = {};
    filteredKeys.forEach(function (k) {
      var p = parseVerseRef(k);
      if (p) booksNeeded[p.bookId] = true;
    });
    await Promise.all(Object.keys(booksNeeded).map(function (bId) { return getTextPack(bId).catch(function () { return null; }); }));

    aList.innerHTML = '';
    filteredKeys.forEach(function (k) {
      var r = annots[k] || {};
      var p = parseVerseRef(k);
      var col = r.color || 'gold';
      var pack = p ? state.cache.textPack[p.bookId] : null;
      var vText = (p && pack && pack.ch && pack.ch[String(p.ch)] && pack.ch[String(p.ch)][String(p.v)]) || '';

      var card = document.createElement('article');
      card.className = 'st-hit-card';
      var tags = [];
      if (r.highlight) tags.push('<span class="st-hl-chip st-hl-' + escapeHtml(col) + '">' + escapeHtml(COLOR_LABELS[col] || 'Podkreślono') + '</span>');
      if (r.bookmark) tags.push('<span class="bcc-prov-pill is-ctx">Zakładka</span>');

      card.innerHTML =
        '<div class="st-hit-head">' +
          (p ? '<a class="st-hit-ref" href="' + verseUrl(p.bookId, p.ch, p.v) + '">' + escapeHtml(verseLabel(p.bookId, p.ch, p.v)) + ' →</a>' : '<strong>' + escapeHtml(k) + '</strong>') +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' + tags.join('') + '</div>' +
        '</div>' +
        (vText ? '<p class="st-hit-text" style="margin-bottom:6px;">' + escapeHtml(vText) + '</p>' : '') +
        (r.note ? '<p style="margin:6px 0 0;padding:8px 10px;background:var(--st-card-soft);border-radius:6px;font-size:14px;"><strong>Notatka prywatna:</strong> ' + escapeHtml(r.note) + '</p>' : '');
      aList.appendChild(card);
    });
  }

  function wireEvents() {
    document.querySelectorAll('[data-st-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () { activateTab(btn.getAttribute('data-st-tab'), true); });
    });
    document.querySelectorAll('[data-jump-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () { activateTab(btn.getAttribute('data-jump-tab'), true); });
    });

    // Concordance
    document.querySelectorAll('[data-conc-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () { setConcordanceMode(btn.getAttribute('data-conc-mode')); });
    });
    var concForm = document.getElementById('stConcForm');
    if (concForm) {
      concForm.addEventListener('submit', function (e) {
        e.preventDefault();
        runConcordanceSearch();
      });
    }
    ['stConcTestament', 'stConcBook', 'stConcTranslation', 'stConcPos', 'stConcEntityType'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('change', function () { runConcordanceSearch(); });
    });

    // Comparison
    var cmpBook = document.getElementById('stCmpBook');
    var cmpCh = document.getElementById('stCmpChapter');
    if (cmpBook) {
      cmpBook.addEventListener('change', function () {
        state.cmpBook = cmpBook.value;
        state.cmpChapter = 1;
        syncChapterSelect('stCmpChapter', state.cmpBook, 1);
        renderComparison();
      });
    }
    if (cmpCh) {
      cmpCh.addEventListener('change', function () {
        state.cmpChapter = Number(cmpCh.value) || 1;
        renderComparison();
      });
    }
    var cmpPrev = document.getElementById('stCmpPrevBtn');
    var cmpNext = document.getElementById('stCmpNextBtn');
    if (cmpPrev) {
      cmpPrev.addEventListener('click', function () {
        if (state.cmpChapter > 1) {
          state.cmpChapter -= 1;
          cmpCh.value = String(state.cmpChapter);
          renderComparison();
        }
      });
    }
    if (cmpNext) {
      cmpNext.addEventListener('click', function () {
        var b = state.booksById[state.cmpBook];
        if (b && state.cmpChapter < b.ch) {
          state.cmpChapter += 1;
          cmpCh.value = String(state.cmpChapter);
          renderComparison();
        }
      });
    }
    var diffBtn = document.getElementById('stCmpDiffToggle');
    if (diffBtn) {
      diffBtn.addEventListener('click', function () {
        state.cmpDiffOn = !state.cmpDiffOn;
        diffBtn.setAttribute('aria-pressed', state.cmpDiffOn ? 'true' : 'false');
        diffBtn.textContent = 'Podświetl różnice: ' + (state.cmpDiffOn ? 'WŁ' : 'WYŁ');
        renderComparison();
      });
    }
    var enBtn = document.getElementById('stCmpEnToggle');
    if (enBtn) {
      enBtn.addEventListener('click', function () {
        state.cmpEnOn = !state.cmpEnOn;
        enBtn.setAttribute('aria-pressed', state.cmpEnOn ? 'true' : 'false');
        enBtn.textContent = 'Kolumna BCC EN: ' + (state.cmpEnOn ? 'WŁ' : 'WYŁ');
        renderComparison();
      });
    }
    var speakBtn = document.getElementById('stCmpSpeakBtn');
    if (speakBtn) {
      speakBtn.addEventListener('click', async function () {
        if (!('speechSynthesis' in window)) return;
        if (state.speaking) {
          window.speechSynthesis.cancel();
          state.speaking = false;
          speakBtn.textContent = 'Słuchaj rozdziału (BCC)';
          return;
        }
        var pack = await getTextPack(state.cmpBook);
        var chObj = (pack && pack.ch && pack.ch[String(state.cmpChapter)]) || {};
        var full = Object.keys(chObj).map(Number).sort(function (a, b) { return a - b; }).map(function (n) { return chObj[String(n)]; }).join(' ');
        if (!full) return;
        window.speechSynthesis.cancel();
        var utter = new SpeechSynthesisUtterance(full.slice(0, 6000));
        utter.lang = 'pl-PL';
        utter.rate = 0.98;
        state.speaking = true;
        speakBtn.textContent = 'Zatrzymaj lektora';
        utter.onend = utter.onerror = function () {
          state.speaking = false;
          speakBtn.textContent = 'Słuchaj rozdziału (BCC)';
        };
        window.speechSynthesis.speak(utter);
      });
    }

    // Interlinear
    var ilBook = document.getElementById('stIlBook');
    var ilCh = document.getElementById('stIlChapter');
    var ilV = document.getElementById('stIlVerse');
    if (ilBook) {
      ilBook.addEventListener('change', function () {
        state.ilBook = ilBook.value;
        state.ilChapter = 1;
        state.ilVerse = 1;
        syncChapterSelect('stIlChapter', state.ilBook, 1);
        renderInterlinear();
      });
    }
    if (ilCh) {
      ilCh.addEventListener('change', function () {
        state.ilChapter = Number(ilCh.value) || 1;
        state.ilVerse = 1;
        renderInterlinear();
      });
    }
    if (ilV) {
      ilV.addEventListener('change', function () {
        state.ilVerse = Number(ilV.value) || 1;
        renderInterlinear();
      });
    }
    var ilPrev = document.getElementById('stIlPrevVerseBtn');
    var ilNext = document.getElementById('stIlNextVerseBtn');
    if (ilPrev) {
      ilPrev.addEventListener('click', function () {
        if (state.ilVerse > 1) {
          state.ilVerse -= 1;
          renderInterlinear();
        }
      });
    }
    if (ilNext) {
      ilNext.addEventListener('click', function () {
        state.ilVerse += 1;
        renderInterlinear();
      });
    }
    document.querySelectorAll('[data-il-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = parseVerseRef(btn.getAttribute('data-il-jump'));
        if (!p) return;
        state.ilBook = p.bookId;
        state.ilChapter = p.ch;
        state.ilVerse = p.v;
        if (ilBook) ilBook.value = p.bookId;
        syncChapterSelect('stIlChapter', p.bookId, p.ch);
        renderInterlinear();
      });
    });

    // Moje Studium 2.0
    var jForm = document.getElementById('stJournalForm');
    if (jForm) {
      jForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var ref = (document.getElementById('stJournalRef').value || '').trim();
        var color = document.getElementById('stJournalColor').value || 'gold';
        var obs = (document.getElementById('stJournalObs').value || '').trim();
        var interp = (document.getElementById('stJournalInt').value || '').trim();
        var app = (document.getElementById('stJournalApp').value || '').trim();
        var st = document.getElementById('stMyStatus');
        if (!ref || (!obs && !interp && !app)) {
          if (st) st.textContent = 'Wpisz odniesienie oraz przynajmniej jedno pole studium (Obserwacja, Interpretacja lub Zastosowanie).';
          return;
        }
        var journal = loadJsonStorage(JOURNAL_KEY, []);
        if (!Array.isArray(journal)) journal = [];
        journal.unshift({
          id: 'j_' + Date.now(),
          ref: ref,
          color: color,
          obs: obs,
          interp: interp,
          app: app,
          createdAt: new Date().toISOString()
        });
        saveJsonStorage(JOURNAL_KEY, journal);
        jForm.reset();
        if (st) st.textContent = 'Zapisano wpis w Dzienniku Studium Indukcyjnego (lokalnie na urządzeniu).';
        renderMyStudy();
      });
    }

    document.querySelectorAll('[data-color-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.myColorFilter = btn.getAttribute('data-color-filter');
        document.querySelectorAll('[data-color-filter]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        renderMyStudy();
      });
    });
    var mySearch = document.getElementById('stMySearch');
    if (mySearch) mySearch.addEventListener('input', function () { renderMyStudy(); });

    var expBtn = document.getElementById('stExportBackupBtn');
    if (expBtn) {
      expBtn.addEventListener('click', function () {
        var payload = {
          schema: 'bcc-moje-studium-backup-v2',
          exportedAt: new Date().toISOString(),
          annotations: loadJsonStorage(ANNOT_KEY, {}),
          journal: loadJsonStorage(JOURNAL_KEY, []),
          readingPlans: loadJsonStorage('bcc_reading_plans_v1', {})
        };
        var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'bcc-moje-studium-' + new Date().toISOString().slice(0, 10) + '.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
        var st = document.getElementById('stMyStatus');
        if (st) st.textContent = 'Wyeksportowano kopię zapasową Moje Studium 2.0 (JSON).';
      });
    }

    var impInput = document.getElementById('stImportBackupInput');
    if (impInput) {
      impInput.addEventListener('change', function () {
        var file = impInput.files && impInput.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          var st = document.getElementById('stMyStatus');
          try {
            var parsed = JSON.parse(String(reader.result || '{}'));
            if (parsed.annotations && typeof parsed.annotations === 'object') {
              var merged = Object.assign({}, loadJsonStorage(ANNOT_KEY, {}), parsed.annotations);
              saveJsonStorage(ANNOT_KEY, merged);
            }
            if (Array.isArray(parsed.journal)) {
              var curJ = loadJsonStorage(JOURNAL_KEY, []);
              var seenIds = new Set(curJ.map(function (x) { return x.id; }));
              parsed.journal.forEach(function (item) {
                if (item && !seenIds.has(item.id)) curJ.push(item);
              });
              saveJsonStorage(JOURNAL_KEY, curJ);
            }
            if (parsed.readingPlans && typeof parsed.readingPlans === 'object') {
              var curP = loadJsonStorage('bcc_reading_plans_v1', {});
              Object.keys(parsed.readingPlans).forEach(function (planId) {
                var incoming = parsed.readingPlans[planId];
                if (Array.isArray(incoming)) {
                  var mergedDays = Array.from(new Set((Array.isArray(curP[planId]) ? curP[planId] : []).concat(incoming)));
                  curP[planId] = mergedDays;
                }
              });
              saveJsonStorage('bcc_reading_plans_v1', curP);
            }
            if (st) st.textContent = 'Zaimportowano kopię zapasową Moje Studium 2.0.';
            renderMyStudy();
          } catch (_) {
            if (st) st.textContent = 'Nieprawidłowy plik JSON kopii zapasowej.';
          }
        };
        reader.readAsText(file);
      });
    }
  }

  function applyRouteFromUrl() {
    var rawHash = (window.location.hash || '').replace(/^#/, '');
    var hashParts = rawHash.split('&');
    var tab = hashParts[0] || 'przeglad';
    var params = new URLSearchParams(window.location.search);
    hashParts.slice(1).forEach(function (kv) {
      var eq = kv.indexOf('=');
      if (eq > 0) params.set(decodeURIComponent(kv.slice(0, eq)), decodeURIComponent(kv.slice(eq + 1)));
    });

    if (params.get('book') && state.booksById[params.get('book').toUpperCase()]) {
      var bk = params.get('book').toUpperCase();
      var ch = Math.max(1, Number(params.get('ch') || 1));
      var v = Math.max(1, Number(params.get('v') || 1));
      state.cmpBook = bk;
      state.cmpChapter = ch;
      state.ilBook = bk;
      state.ilChapter = ch;
      state.ilVerse = v;
      var cmpSel = document.getElementById('stCmpBook');
      var ilSel = document.getElementById('stIlBook');
      if (cmpSel) cmpSel.value = bk;
      if (ilSel) ilSel.value = bk;
      syncChapterSelect('stCmpChapter', bk, ch);
      syncChapterSelect('stIlChapter', bk, ch);
    }

    if (tab === 'konkordancja') {
      var mode = params.get('mode') || (params.get('strong') ? 'strong' : 'word');
      var q = params.get('q') || params.get('strong') || '';
      if (q) document.getElementById('stConcQuery').value = q;
      setConcordanceMode(mode, true);
      activateTab('konkordancja', false);
      if (q || mode === 'entity' || mode === 'alpha') runConcordanceSearch();
      return;
    }

    setConcordanceMode('word', true);
    activateTab(tab, false);
  }

  async function init() {
    initTheme();
    initAlphaBar();
    wireEvents();

    try {
      state.meta = await fetchJson('/data/bcc-study/meta.json');
      (state.meta.books || []).forEach(function (b) { state.booksById[b.id] = b; });
      window.__bccStudiumCore = {
        state: state,
        fetchJson: fetchJson,
        getTextPack: getTextPack,
        getEntities: getEntities,
        escapeHtml: escapeHtml,
        foldPolish: foldPolish,
        formatNumber: formatNumber,
        verseUrl: verseUrl,
        verseLabel: verseLabel,
        activateTab: activateTab,
        syncChapterSelect: syncChapterSelect,
        openStrongInConcordance: function (code) {
          var qEl = document.getElementById('stConcQuery');
          if (qEl) qEl.value = code;
          setConcordanceMode('strong', true);
          activateTab('konkordancja');
          runConcordanceSearch();
        },
        openBookInCompare: function (bookId) {
          state.cmpBook = bookId;
          state.cmpChapter = 1;
          var sel = document.getElementById('stCmpBook');
          if (sel) sel.value = bookId;
          syncChapterSelect('stCmpChapter', bookId, 1);
          activateTab('porownywarka');
        },
        openBookInConcordance: function (bookId) {
          var bSel = document.getElementById('stConcBook');
          if (bSel) bSel.value = bookId;
          setConcordanceMode('word', true);
          activateTab('konkordancja');
        },
        openEntityInConcordance: function (namePl) {
          var qEl = document.getElementById('stConcQuery');
          if (qEl) qEl.value = namePl;
          setConcordanceMode('entity', true);
          activateTab('konkordancja');
          runConcordanceSearch();
        },
        openVerseInInterlinear: function (bookId, ch, v) {
          state.ilBook = bookId;
          state.ilChapter = ch;
          state.ilVerse = v;
          var sel = document.getElementById('stIlBook');
          if (sel) sel.value = bookId;
          syncChapterSelect('stIlChapter', bookId, ch);
          activateTab('slowo-po-slowie');
        }
      };
      renderOverview();
      populateBookSelects();
      applyRouteFromUrl();
      window.addEventListener('hashchange', function () {
        applyRouteFromUrl();
      });
      try { window.dispatchEvent(new CustomEvent('bcc:studium-ready')); } catch (_) {}
    } catch (err) {
      var s = document.getElementById('stConcStatus');
      if (s) s.textContent = 'Nie udało się zainicjować Centrum Studiowania: ' + err.message;
    }
  }

  init();
})();
