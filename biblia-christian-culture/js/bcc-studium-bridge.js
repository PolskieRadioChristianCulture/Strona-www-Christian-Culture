(function () {
  'use strict';

  var bridge = window.__bccReaderBridge;
  if (!bridge || !bridge.ctx) return;
  if (window.__bccStudiumBridgeLoaded) return;
  window.__bccStudiumBridgeLoaded = true;

  var ctx = bridge.ctx;
  var PUBLIC_SLUGS = {
    GEN: '1-mojzeszowa', EXO: '2-mojzeszowa', LEV: '3-mojzeszowa', NUM: '4-mojzeszowa', DEU: '5-mojzeszowa',
    JOS: 'jozuego', JDG: 'sedziow', RUT: 'rut', '1SA': '1-samuela', '2SA': '2-samuela',
    '1KI': '1-krolewska', '2KI': '2-krolewska', '1CH': '1-kronik', '2CH': '2-kronik',
    EZR: 'ezdrasza', NEH: 'nehemiasza', EST: 'estery', JOB: 'hioba', PSA: 'psalmy',
    PRO: 'przypowiesci', ECC: 'koheleta', SNG: 'piesn-nad-piesniami', ISA: 'izajasza',
    JER: 'jeremiasza', LAM: 'lamentacje', EZK: 'ezechiela', DAN: 'daniela', HOS: 'ozeasza',
    JOL: 'joela', AMO: 'amosa', OBA: 'abdiasza', JON: 'jonasza', MIC: 'micheasza',
    NAH: 'nahuma', HAB: 'habakuka', ZEP: 'sofoniasza', HAG: 'aggeusza', ZEC: 'zachariasza',
    MAL: 'malachiasza', MAT: 'mateusza', MRK: 'marka', LUK: 'lukasza', JHN: 'jana',
    ACT: 'dzieje-apostolskie', ROM: 'rzymian', '1CO': '1-koryntian', '2CO': '2-koryntian',
    GAL: 'galatow', EPH: 'efezjan', PHP: 'filipian', COL: 'kolosan', '1TH': '1-tesaloniczan',
    '2TH': '2-tesaloniczan', '1TI': '1-tymoteusza', '2TI': '2-tymoteusza', TIT: 'tytusa',
    PHM: 'filemona', HEB: 'hebrajczykow', JAS: 'jakuba', '1PE': '1-piotra', '2PE': '2-piotra',
    '1JN': '1-jana', '2JN': '2-jana', '3JN': '3-jana', JUD: 'judy', REV: 'objawienie'
  };

  var SHORT_REFS = {
    GEN: 'Rdz', EXO: 'Wj', LEV: 'Kpł', NUM: 'Lb', DEU: 'Pwt', JOS: 'Joz', JDG: 'Sdz', RUT: 'Rt',
    '1SA': '1 Sm', '2SA': '2 Sm', '1KI': '1 Krl', '2KI': '2 Krl', '1CH': '1 Krn', '2CH': '2 Krn',
    EZR: 'Ezd', NEH: 'Neh', EST: 'Est', JOB: 'Hi', PSA: 'Ps', PRO: 'Prz', ECC: 'Koh', SNG: 'Pnp',
    ISA: 'Iz', JER: 'Jr', LAM: 'Lm', EZK: 'Ez', DAN: 'Dn', HOS: 'Oz', JOL: 'Jl', AMO: 'Am',
    OBA: 'Ab', JON: 'Jon', MIC: 'Mi', NAH: 'Na', HAB: 'Ha', ZEP: 'So', HAG: 'Ag', ZEC: 'Za',
    MAL: 'Ml', MAT: 'Mt', MRK: 'Mk', LUK: 'Łk', JHN: 'J', ACT: 'Dz', ROM: 'Rz', '1CO': '1 Kor',
    '2CO': '2 Kor', GAL: 'Ga', EPH: 'Ef', PHP: 'Flp', COL: 'Kol', '1TH': '1 Tes', '2TH': '2 Tes',
    '1TI': '1 Tm', '2TI': '2 Tm', TIT: 'Tt', PHM: 'Flm', HEB: 'Hbr', JAS: 'Jk', '1PE': '1 P',
    '2PE': '2 P', '1JN': '1 J', '2JN': '2 J', '3JN': '3 J', JUD: 'Jud', REV: 'Obj'
  };

  var COLORS = [
    { id: 'gold', label: 'Złoty (Obietnica)' },
    { id: 'sage', label: 'Szałwiowy (Mądrość)' },
    { id: 'sky', label: 'Błękitny (Łaska)' },
    { id: 'rose', label: 'Różany (Miłość)' },
    { id: 'amber', label: 'Bursztynowy (Proroctwo)' }
  ];

  var cache = {
    ubg: null,
    xrefs: null,
    interlinear: null,
    textPacks: {},
    strongShards: {},
    spsVerses: null,
    glosyPl: null,
    booksIntro: null,
    commentaries: null
  };

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeStrong(raw) {
    var m = String(raw || '').trim().toUpperCase().match(/^([GH])0*(\d+)$/);
    if (!m) return null;
    var n = parseInt(m[2], 10);
    return n > 0 ? (m[1] + String(n).padStart(4, '0')) : null;
  }

  async function fetchJson(url) {
    var r = await fetch(url);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }

  async function loadTextPack(bookId) {
    if (!cache.textPacks[bookId]) {
      cache.textPacks[bookId] = await fetchJson('/data/bcc-study/text-pack/' + bookId + '.json');
    }
    return cache.textPacks[bookId];
  }

  async function loadStrongShard(code) {
    var bucket = code[0] + Math.floor(parseInt(code.slice(1), 10) / 1000);
    if (!cache.strongShards[bucket]) {
      cache.strongShards[bucket] = await fetchJson('/data/bcc-study/concordance/strong/' + bucket + '.json');
    }
    return cache.strongShards[bucket];
  }

  async function loadXrefs() {
    if (cache.xrefs === null) {
      cache.xrefs = await fetchJson('/data/bible-scholar/xrefs/' + ctx.bookId + '.json');
    }
    return cache.xrefs;
  }

  async function loadInterlinear() {
    if (cache.interlinear === null) {
      var pad = Number(ctx.chapter) < 10 ? ('0' + ctx.chapter) : String(ctx.chapter);
      cache.interlinear = await fetchJson('/data/bible/' + ctx.bookId + '_' + pad + '.json');
    }
    return cache.interlinear;
  }

  async function loadSps() {
    if (cache.spsVerses === null) {
      try {
        cache.spsVerses = await fetchJson('/S%C5%82owopoS%C5%82owie/verses.json');
      } catch (_) {
        cache.spsVerses = {};
      }
    }
    return cache.spsVerses;
  }

  async function loadGlosyPl() {
    if (cache.glosyPl === null) {
      try {
        cache.glosyPl = await fetchJson('/data/bible/glosy-pl.json');
      } catch (_) {
        cache.glosyPl = {};
      }
    }
    return cache.glosyPl;
  }

  function parseOpenBibleTarget(rawRef) {
    // e.g. "GEN 1:1" or "1JN 1:1-2"
    var m = String(rawRef || '').trim().match(/^([1-3]?[A-Z]{2,3})\s+(\d+):(\d+)(?:-(\d+))?$/);
    if (!m) return null;
    return {
      bookId: m[1],
      ch: Number(m[2]),
      vStart: Number(m[3]),
      vEnd: m[4] ? Number(m[4]) : Number(m[3])
    };
  }

  function applyHighlightColors() {
    var data = bridge.getAnnotations ? bridge.getAnnotations() : {};
    document.querySelectorAll('.bcc-v[data-verse-id]').forEach(function (el) {
      var id = el.getAttribute('data-verse-id');
      var rec = data[id] || {};
      COLORS.forEach(function (c) { el.classList.remove('bcc-hl-' + c.id); });
      if (rec.highlight && rec.color) {
        el.classList.add('bcc-hl-' + rec.color);
      }
    });
  }
  applyHighlightColors();

  // 1. Add link to Centrum Studiowania inside #bccMenuDrawer if not already present
  var drawerNav = document.querySelector('#bccMenuDrawer nav');
  if (drawerNav && !drawerNav.querySelector('a[href="/biblia-christian-culture/studium/"]')) {
    var stNavLink = document.createElement('a');
    stNavLink.className = 'bcc-btn';
    stNavLink.style.justifyContent = 'flex-start';
    stNavLink.href = '/biblia-christian-culture/studium/';
    stNavLink.textContent = 'Centrum Studiowania (Konkordancja · Studium)';
    drawerNav.insertBefore(stNavLink, drawerNav.children[1] || null);
  }

  // 2. Inject compact Study Strip inside #panel-przeklad above .bcc-verses
  var panelPrzeklad = document.getElementById('panel-przeklad');
  var versesWrap = panelPrzeklad ? panelPrzeklad.querySelector('.bcc-verses') : null;
  var compareActive = false;

  if (panelPrzeklad && versesWrap && !document.getElementById('bccStudyStrip')) {
    var strip = document.createElement('div');
    strip.id = 'bccStudyStrip';
    strip.className = 'bcc-study-strip';
    strip.innerHTML =
      '<button type="button" class="bcc-btn" id="bccCompareUbgToggle" aria-pressed="false">Porównaj (UBG-2025)</button>' +
      '<button type="button" class="bcc-btn" id="bccChapterXrefsBtn" aria-expanded="false">Odsyłacze rozdziału</button>' +
      '<button type="button" class="bcc-btn" id="bccBookIntroBtn" aria-expanded="false">Wprowadzenie do księgi</button>' +
      '<button type="button" class="bcc-btn" id="bccChapterCommBtn" aria-expanded="false">Komentarz 3-poziomowy</button>' +
      '<a class="bcc-btn" href="/biblia-christian-culture/studium/#porownywarka&amp;book=' + encodeURIComponent(ctx.bookId) + '&amp;ch=' + encodeURIComponent(ctx.chapter) + '">Centrum Studiowania →</a>';
    panelPrzeklad.insertBefore(strip, versesWrap);

    var chapterCommBox = document.createElement('div');
    chapterCommBox.id = 'bccChapterCommBox';
    chapterCommBox.className = 'bcc-study-inline-box';
    chapterCommBox.hidden = true;
    panelPrzeklad.insertBefore(chapterCommBox, versesWrap);

    var chapterCommBtn = document.getElementById('bccChapterCommBtn');
    chapterCommBtn.addEventListener('click', async function () {
      var willOpen = chapterCommBox.hidden;
      chapterCommBox.hidden = !willOpen;
      chapterCommBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      if (!willOpen) return;
      chapterCommBox.innerHTML = '<p class="bcc-status-msg" style="margin:0;">Wczytywanie Komentarza 3-Poziomowego...</p>';
      try {
        if (!cache.commentaries) {
          cache.commentaries = await fetchJson('/data/bcc-study/context/commentaries.json');
        }
        var chKey = ctx.bookId + '.' + ctx.chapter;
        var entry = (cache.commentaries.entries || []).find(function (e) { return e.key === chKey; });
        if (!entry) {
          chapterCommBox.innerHTML =
            '<div style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:var(--gold);font-weight:700;margin-bottom:6px;">Poziom 4 · Komentarze redakcyjne CC (NIE-PISMO)</div>' +
            '<p style="margin:0 0 8px;font-size:14px;">Ten rozdział nie ma jeszcze osobnego komentarza 3-poziomowego. Możesz otworzyć <strong>Wprowadzenie do księgi</strong> powyżej albo przeglądać 47 gotowych komentarzy do kluczowych rozdziałów Pisma.</p>' +
            '<p style="margin:0;font-size:13.5px;"><a href="/biblia-christian-culture/studium/#praktyka&amp;sub=commentaries" style="color:var(--gold);font-weight:600;">Zobacz wszystkie 47 Komentarzy 3-Poziomowych →</a></p>';
          return;
        }
        var strongsHtml = (entry.strongs || []).map(function (sc) {
          return '<a href="/biblia-christian-culture/studium/#konkordancja&amp;strong=' + encodeURIComponent(sc) + '" style="display:inline-block;padding:2px 8px;border:1px solid var(--border);border-radius:999px;font-size:12px;text-decoration:none;margin-right:4px;">' + esc(sc) + '</a>';
        }).join('');
        var pracHtml = (entry.practical || []).map(function (q) { return '<li style="margin-bottom:4px;">' + esc(q) + '</li>'; }).join('');
        chapterCommBox.innerHTML =
          '<div style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:var(--gold);font-weight:700;margin-bottom:6px;">Poziom 4 · Komentarz 3-Poziomowy CC (NIE-PISMO) — ' + esc(entry.title) + '</div>' +
          '<p style="margin:0 0 8px;font-size:14px;"><strong>1. Szybki:</strong> ' + esc(entry.quick) + '</p>' +
          '<p style="margin:0 0 8px;font-size:14px;"><strong>2. Egzegetyczny:</strong> ' + esc(entry.exegetical) + '</p>' +
          (strongsHtml ? '<div style="margin:0 0 8px;font-size:12.5px;"><strong>Hasła Stronga:</strong> ' + strongsHtml + '</div>' : '') +
          '<div style="margin:0 0 8px;font-size:14px;"><strong>3. Praktyczny (pytania do refleksji):</strong><ol style="margin:4px 0 0;padding-left:20px;">' + pracHtml + '</ol></div>' +
          '<p style="margin:0;font-size:13.5px;"><a href="/biblia-christian-culture/studium/#praktyka&amp;sub=commentaries&amp;comm=' + encodeURIComponent(entry.key) + '" style="color:var(--gold);font-weight:600;">Otwórz w Centrum Studiowania (Komentarze &amp; Plany) →</a></p>';
      } catch (_) {
        chapterCommBox.innerHTML = '<p style="margin:0;font-size:13.5px;">Nie udało się wczytać komentarza.</p>';
      }
    });

    var bookIntroBox = document.createElement('div');
    bookIntroBox.id = 'bccBookIntroBox';
    bookIntroBox.className = 'bcc-study-inline-box';
    bookIntroBox.hidden = true;
    panelPrzeklad.insertBefore(bookIntroBox, versesWrap);

    var bookIntroBtn = document.getElementById('bccBookIntroBtn');
    bookIntroBtn.addEventListener('click', async function () {
      var willOpen = bookIntroBox.hidden;
      bookIntroBox.hidden = !willOpen;
      bookIntroBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      if (!willOpen) return;
      bookIntroBox.innerHTML = '<p class="bcc-status-msg" style="margin:0;">Wczytywanie wprowadzenia do księgi...</p>';
      try {
        if (!cache.booksIntro) {
          cache.booksIntro = await fetchJson('/data/bcc-study/ref/books-intro.json');
        }
        var info = (cache.booksIntro.books || []).find(function (b) { return b.id === ctx.bookId; });
        if (!info) {
          bookIntroBox.innerHTML = '<p style="margin:0;font-size:13.5px;">Brak wprowadzenia dla tej księgi.</p>';
          return;
        }
        bookIntroBox.innerHTML =
          '<div style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:var(--gold);font-weight:700;margin-bottom:6px;">Poziom 3 · Wprowadzenie do księgi (' + esc(info.section) + ')</div>' +
          '<p style="margin:0 0 6px;font-size:14px;"><strong>Autor:</strong> ' + esc(info.author) + ' · <strong>Czas:</strong> ' + esc(info.period) + ' · <strong>Gatunek:</strong> ' + esc(info.genre) + '</p>' +
          '<p style="margin:0 0 6px;font-size:14px;"><strong>Główny temat:</strong> ' + esc(info.theme) + '</p>' +
          '<p style="margin:0 0 8px;font-size:13.5px;color:var(--muted);"><strong>Struktura:</strong> ' + esc(info.outline) + '</p>' +
          '<p style="margin:0;font-size:13.5px;"><a href="/biblia-christian-culture/studium/#slownik" style="color:var(--gold);font-weight:600;">Pełna Encyklopedia 66 Ksiąg i Słownik Biblijny →</a></p>';
      } catch (_) {
        bookIntroBox.innerHTML = '<p style="margin:0;font-size:13.5px;">Nie udało się wczytać wprowadzenia do księgi.</p>';
      }
    });

    var chXrefsBox = document.createElement('div');
    chXrefsBox.id = 'bccChapterXrefsBox';
    chXrefsBox.className = 'bcc-study-inline-box';
    chXrefsBox.hidden = true;
    panelPrzeklad.insertBefore(chXrefsBox, versesWrap);

    var ubgCreditBar = document.createElement('div');
    ubgCreditBar.id = 'bccUbgCreditBar';
    ubgCreditBar.className = 'bcc-study-inline-box';
    ubgCreditBar.hidden = true;
    panelPrzeklad.insertBefore(ubgCreditBar, versesWrap);

    // Toggle UBG-2025 parallel comparison inline under each verse
    var cmpBtn = document.getElementById('bccCompareUbgToggle');
    cmpBtn.addEventListener('click', async function () {
      compareActive = !compareActive;
      cmpBtn.setAttribute('aria-pressed', compareActive ? 'true' : 'false');
      cmpBtn.textContent = compareActive ? 'Ukryj porównanie (UBG)' : 'Porównaj (UBG-2025)';

      if (!compareActive) {
        document.querySelectorAll('.bcc-ubg-inline').forEach(function (n) { n.remove(); });
        ubgCreditBar.hidden = true;
        return;
      }

      ubgCreditBar.hidden = false;
      ubgCreditBar.innerHTML = '<p class="bcc-status-msg" style="margin:0;">Wczytywanie Uwspółcześnionej Biblii Gdańskiej (UBG-2025)...</p>';

      try {
        var ubgMap = {};
        var noteHtml = '';
        var chNum = Number(ctx.chapter);
        if (ctx.bookId === 'JOL' && chNum === 4) {
          var jol3 = await fetchJson('/data/bible/ubg-2025/JOL-003.json');
          (jol3.verses || []).forEach(function (v) { ubgMap[String(v.number)] = v.text; });
          noteHtml = ' <em>(Numeracja hebrajska BCC Jl 4 = UBG Jl 3)</em>';
        } else {
          var ubgCh = await fetchJson('/data/bible/ubg-2025/' + ctx.bookId + '-' + String(chNum).padStart(3, '0') + '.json');
          (ubgCh.verses || []).forEach(function (v) { ubgMap[String(v.number)] = v.text; });
          if (ctx.bookId === 'MAL' && chNum === 3) {
            try {
              var mal4 = await fetchJson('/data/bible/ubg-2025/MAL-004.json');
              (mal4.verses || []).forEach(function (v) { ubgMap[String(18 + Number(v.number))] = '[UBG Ml 4:' + v.number + '] ' + v.text; });
              noteHtml = ' <em>(BCC Ml 3:19–24 = UBG Ml 4:1–6)</em>';
            } catch (_) {}
          }
        }

        document.querySelectorAll('.bcc-ubg-inline').forEach(function (n) { n.remove(); });
        document.querySelectorAll('.bcc-v[data-verse-num]').forEach(function (vEl) {
          var num = vEl.getAttribute('data-verse-num');
          if (!ubgMap[num]) return;
          var span = document.createElement('span');
          span.className = 'bcc-ubg-inline';
          span.innerHTML = '<span class="bcc-ubg-tag">UBG-2025</span> ' + esc(ubgMap[num]);
          vEl.appendChild(span);
        });

        ubgCreditBar.innerHTML =
          '<p style="margin:0;font-size:13px;color:var(--muted);"><strong>Tryb porównawczy aktywny (Poziom 1 · Tekst źródłowy):</strong> Uwspółcześniona Biblia Gdańska (UBG-2025) © Fundacja Wrota Nadziei / Logos Media · CC BY-ND 4.0 (tekst bez modyfikacji).' + noteHtml + '</p>';
      } catch (_) {
        ubgCreditBar.innerHTML = '<p style="margin:0;font-size:13px;">Nie udało się wczytać UBG-2025 dla tego rozdziału.</p>';
      }
    });

    // Toggle Chapter Cross-References Drawer
    var chXrefBtn = document.getElementById('bccChapterXrefsBtn');
    chXrefBtn.addEventListener('click', async function () {
      var open = chXrefsBox.hidden;
      chXrefsBox.hidden = !open;
      chXrefBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!open) return;

      chXrefsBox.innerHTML = '<p class="bcc-status-msg" style="margin:0;">Wczytywanie odsyłaczy biblijnych (OpenBible, CC BY 4.0)...</p>';
      try {
        var xr = await loadXrefs();
        var prefix = ctx.chapter + ':';
        var items = [];
        Object.keys(xr.refs || {}).forEach(function (k) {
          if (k.indexOf(prefix) === 0) {
            var vNum = Number(k.slice(prefix.length));
            var arr = xr.refs[k] || [];
            if (arr.length) items.push({ vNum: vNum, top: arr.slice(0, 4), total: arr.length });
          }
        });
        items.sort(function (a, b) { return a.vNum - b.vNum; });
        if (!items.length) {
          chXrefsBox.innerHTML = '<p style="margin:0;font-size:13.5px;">Brak zapisanych odsyłaczy dla tego rozdziału.</p>';
          return;
        }
        var html = '<div style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:var(--gold);font-weight:700;margin-bottom:8px;">Poziom 3 · Odsyłacze rozdziału (OpenBible · CC BY 4.0)</div><div class="bcc-xref-chapter-grid">';
        items.slice(0, 24).forEach(function (row) {
          var links = row.top.map(function (pair) {
            var t = parseOpenBibleTarget(pair[0]);
            if (!t || !PUBLIC_SLUGS[t.bookId]) return esc(pair[0]);
            var lbl = (SHORT_REFS[t.bookId] || t.bookId) + ' ' + t.ch + ',' + t.vStart + (t.vEnd !== t.vStart ? '–' + t.vEnd : '');
            return '<a href="/biblia-christian-culture/' + PUBLIC_SLUGS[t.bookId] + '/' + t.ch + '/#w' + t.vStart + '">' + esc(lbl) + '</a>';
          }).join(' · ');
          html += '<div class="bcc-xref-chapter-row"><strong>w. ' + row.vNum + ':</strong> ' + links + '</div>';
        });
        html += '</div><p style="margin:8px 0 0;font-size:12.5px;color:var(--muted);">Kliknij dowolny werset w tekście i wybierz „Odsyłacze”, aby otworzyć pełną listę z podglądem tekstu BCC.</p>';
        chXrefsBox.innerHTML = html;
      } catch (_) {
        chXrefsBox.innerHTML = '<p style="margin:0;font-size:13.5px;">Nie udało się wczytać odsyłaczy OpenBible.</p>';
      }
    });
  }

  // 3. Upgrade #bccVerseMenu with Odsyłacze, Słowo po słowie, 5-color palette & Centrum Studiowania
  var menuEl = document.getElementById('bccVerseMenu');
  var actionsRow = menuEl ? menuEl.querySelector('.bcc-verse-actions') : null;
  var currentVerseDetail = null;

  if (menuEl && actionsRow && !document.getElementById('bccVerseXrefsBtn')) {
    var xrefsBtn = document.createElement('button');
    xrefsBtn.type = 'button';
    xrefsBtn.className = 'bcc-btn';
    xrefsBtn.id = 'bccVerseXrefsBtn';
    xrefsBtn.textContent = 'Odsyłacze';

    var ilBtn = document.createElement('button');
    ilBtn.type = 'button';
    ilBtn.className = 'bcc-btn';
    ilBtn.id = 'bccVerseInterlinearBtn';
    ilBtn.textContent = 'Słowo po słowie';

    var stLink = document.createElement('a');
    stLink.className = 'bcc-btn';
    stLink.id = 'bccVerseStudiumLink';
    stLink.href = '/biblia-christian-culture/studium/';
    stLink.textContent = 'Centrum Studiowania';

    actionsRow.appendChild(xrefsBtn);
    actionsRow.appendChild(ilBtn);
    actionsRow.appendChild(stLink);

    // 5-Color Highlight Swatch Row
    var colorBar = document.createElement('div');
    colorBar.id = 'bccHighlightColors';
    colorBar.className = 'bcc-color-row';
    colorBar.setAttribute('aria-label', 'Kolor podkreślenia');
    var colorLabel = document.createElement('span');
    colorLabel.style.fontSize = '12.5px';
    colorLabel.style.color = 'var(--muted)';
    colorLabel.textContent = 'Kolor podkreślenia:';
    colorBar.appendChild(colorLabel);

    COLORS.forEach(function (c) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bcc-color-swatch bcc-swatch-' + c.id;
      btn.setAttribute('data-bcc-color', c.id);
      btn.setAttribute('aria-label', c.label);
      btn.setAttribute('title', c.label);
      btn.innerHTML = '<span class="bcc-swatch-dot"></span>';
      btn.addEventListener('click', function () {
        if (!currentVerseDetail) return;
        var all = bridge.getAnnotations();
        var id = currentVerseDetail.verseId;
        all[id] = all[id] || {};
        all[id].highlight = true;
        all[id].color = c.id;
        bridge.saveAnnotations(all);
        applyHighlightColors();
        syncColorSwatches(all[id]);
        var fb = document.getElementById('bccVerseFeedbackMsg');
        if (fb) fb.textContent = 'Zapisano podkreślenie: ' + c.label + '.';
      });
      colorBar.appendChild(btn);
    });
    actionsRow.insertAdjacentElement('afterend', colorBar);

    // Subpanels for Xrefs and Interlinear inside #bccVerseMenu
    var xrefsPanel = document.createElement('div');
    xrefsPanel.id = 'bccVerseXrefsPanel';
    xrefsPanel.className = 'bcc-study-subpanel';
    xrefsPanel.hidden = true;
    menuEl.appendChild(xrefsPanel);

    var ilPanel = document.createElement('div');
    ilPanel.id = 'bccVerseInterlinearPanel';
    ilPanel.className = 'bcc-study-subpanel';
    ilPanel.hidden = true;
    menuEl.appendChild(ilPanel);

    function syncColorSwatches(rec) {
      var activeCol = (rec && rec.highlight) ? (rec.color || 'gold') : '';
      colorBar.querySelectorAll('[data-bcc-color]').forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-bcc-color') === activeCol ? 'true' : 'false');
      });
    }

    xrefsBtn.addEventListener('click', async function () {
      if (!currentVerseDetail) return;
      var willShow = xrefsPanel.hidden;
      xrefsPanel.hidden = !willShow;
      ilPanel.hidden = true;
      if (!willShow) return;

      xrefsPanel.innerHTML = '<p class="bcc-status-msg" style="margin:0;">Wczytywanie odsyłaczy dla ' + esc(ctx.shortRef + ',' + currentVerseDetail.verseNum) + '...</p>';
      try {
        var xr = await loadXrefs();
        var key = ctx.chapter + ':' + currentVerseDetail.verseNum;
        var refs = (xr && xr.refs && xr.refs[key]) || [];
        if (!refs.length) {
          xrefsPanel.innerHTML = '<p style="margin:0;font-size:13.5px;">Brak bezpośrednich odsyłaczy OpenBible dla tego wersetu.</p>';
          return;
        }
        xrefsPanel.innerHTML = '';
        var hdr = document.createElement('div');
        hdr.style.cssText = 'font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:var(--gold);font-weight:700;margin-bottom:8px;';
        hdr.textContent = 'Poziom 3 · Odsyłacze biblijne (' + refs.length + ' powiązań · OpenBible CC BY 4.0) — kliknij, aby podejrzeć tekst BCC:';
        xrefsPanel.appendChild(hdr);

        var list = document.createElement('div');
        list.className = 'bcc-xref-pills';
        var previewBox = document.createElement('div');
        previewBox.className = 'bcc-xref-preview';
        previewBox.hidden = true;

        refs.slice(0, 14).forEach(function (pair) {
          var t = parseOpenBibleTarget(pair[0]);
          if (!t || !PUBLIC_SLUGS[t.bookId]) return;
          var lbl = (SHORT_REFS[t.bookId] || t.bookId) + ' ' + t.ch + ',' + t.vStart + (t.vEnd !== t.vStart ? '–' + t.vEnd : '');
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'bcc-btn';
          btn.textContent = lbl;
          btn.addEventListener('click', async function () {
            previewBox.hidden = false;
            previewBox.innerHTML = '<p class="bcc-status-msg" style="margin:0;">Wczytywanie ' + esc(lbl) + ' (BCC)...</p>';
            try {
              var pack = await loadTextPack(t.bookId);
              var chObj = (pack && pack.ch && pack.ch[String(t.ch)]) || {};
              var parts = [];
              for (var vn = t.vStart; vn <= Math.min(t.vEnd, t.vStart + 4); vn++) {
                if (chObj[String(vn)]) parts.push('<sup>' + vn + '</sup> ' + esc(chObj[String(vn)]));
              }
              var targetUrl = '/biblia-christian-culture/' + PUBLIC_SLUGS[t.bookId] + '/' + t.ch + '/#w' + t.vStart;
              previewBox.innerHTML =
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">' +
                  '<strong>' + esc(lbl) + ' · ' + esc(pack.name || t.bookId) + ' (BCC PL)</strong>' +
                  '<a class="bcc-btn" href="' + targetUrl + '">Przejdź do rozdziału →</a>' +
                '</div>' +
                '<p style="margin:0;font-family:var(--serif);font-size:15.5px;line-height:1.6;">' + (parts.join(' ') || 'Brak tekstu.') + '</p>';
            } catch (_) {
              previewBox.innerHTML = '<p style="margin:0;">Nie udało się pobrać podglądu wersetu.</p>';
            }
          });
          list.appendChild(btn);
        });

        xrefsPanel.appendChild(list);
        xrefsPanel.appendChild(previewBox);
      } catch (_) {
        xrefsPanel.innerHTML = '<p style="margin:0;font-size:13.5px;">Nie udało się wczytać odsyłaczy dla tego wersetu.</p>';
      }
    });

    ilBtn.addEventListener('click', async function () {
      if (!currentVerseDetail) return;
      var willShow = ilPanel.hidden;
      ilPanel.hidden = !willShow;
      xrefsPanel.hidden = true;
      if (!willShow) return;

      ilPanel.innerHTML = '<p class="bcc-status-msg" style="margin:0;">Wczytywanie analizy interlinearnej...</p>';
      try {
        var res = await Promise.all([loadInterlinear(), loadSps(), loadGlosyPl()]);
        var ilData = res[0];
        var spsMap = res[1] || {};
        var glosyPl = res[2] || {};
        var vObj = ilData && Array.isArray(ilData.verses)
          ? ilData.verses.find(function (x) { return Number(x.verse) === currentVerseDetail.verseNum; })
          : null;
        var tokens = (vObj && Array.isArray(vObj.interlinear)) ? vObj.interlinear : [];
        var isHeb = ilData && ilData.originalLang === 'Hebrew';

        ilPanel.innerHTML = '';
        var hdr = document.createElement('div');
        hdr.style.cssText = 'font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:var(--gold);font-weight:700;margin-bottom:6px;';
        hdr.textContent = 'Poziom 2 · Słowo po słowie (' + (isHeb ? 'WLC/OSHB — hebrajski' : 'SBLGNT/STEPBible — grecki') + ') — kliknij słowo:';
        ilPanel.appendChild(hdr);

        var spsItems = spsMap[currentVerseDetail.verseId];
        if (Array.isArray(spsItems) && spsItems.length) {
          var spsRow = document.createElement('div');
          spsRow.style.marginBottom = '8px';
          spsRow.innerHTML = spsItems.map(function (a) {
            return '<a class="bcc-btn bcc-btn-primary" href="' + esc(a.url) + '">Artykuł „Słowo po Słowie”: ' + esc(a.title) + ' →</a>';
          }).join(' ');
          ilPanel.appendChild(spsRow);
        }

        if (!tokens.length) {
          var empty = document.createElement('p');
          empty.textContent = 'Brak danych interlinearnych dla tego wersetu.';
          ilPanel.appendChild(empty);
          return;
        }

        var flow = document.createElement('div');
        flow.className = 'bcc-il-flow' + (isHeb ? ' is-rtl' : '');
        var detail = document.createElement('div');
        detail.className = 'bcc-xref-preview';
        detail.hidden = true;

        tokens.forEach(function (tok) {
          var card = document.createElement('button');
          card.type = 'button';
          card.className = 'bcc-il-card';
          var code = normalizeStrong(tok.strong);
          var displayGloss = (code && glosyPl[code]) || tok.gloss || '';
          card.innerHTML =
            '<span class="bcc-il-orig' + (isHeb ? ' is-hebrew' : '') + '">' + esc(tok.original || '') + '</span>' +
            '<span class="bcc-il-gloss">' + esc(displayGloss) + '</span>' +
            '<span class="bcc-il-code">' + esc(code || tok.morph || '') + '</span>';
          card.addEventListener('click', async function () {
            detail.hidden = false;
            detail.innerHTML = '<p class="bcc-status-msg" style="margin:0;">Ładowanie leksykonu...</p>';
            var lex = null;
            if (code) {
              try {
                var sh = await loadStrongShard(code);
                lex = sh && sh.entries && sh.entries[code];
              } catch (_) {}
            }
            detail.innerHTML =
              '<p style="margin:0 0 6px;"><strong>' + esc(tok.original || '') + '</strong> (' + esc(tok.translit || '') + ')' +
              (code ? ' · <code>' + esc(code) + '</code>' : '') +
              (tok.morph ? ' · ' + esc(tok.morph) : '') + '</p>' +
              '<p style="margin:0 0 6px;font-size:13.5px;"><strong>Glosa:</strong> ' + esc((lex && lex.g) || tok.gloss || '—') + '</p>' +
              (lex && lex.d ? '<p style="margin:0 0 8px;font-size:13px;color:var(--muted);">' + esc(lex.d.slice(0, 260)) + (lex.d.length > 260 ? '…' : '') + '</p>' : '') +
              '<p style="margin:0 0 8px;font-size:12px;color:var(--muted);"><em>Pamiętaj: numer Stronga nie zastępuje składni i kontekstu całego zdania.</em></p>' +
              (code ? '<a class="bcc-btn bcc-btn-primary" href="/biblia-christian-culture/studium/#konkordancja&amp;mode=strong&amp;q=' + encodeURIComponent(code) + '">Wszystkie wystąpienia ' + esc(code) + ' w Konkordancji →</a>' : '');
          });
          flow.appendChild(card);
        });

        ilPanel.appendChild(flow);
        ilPanel.appendChild(detail);
      } catch (_) {
        ilPanel.innerHTML = '<p style="margin:0;font-size:13.5px;">Nie udało się załadować analizy interlinearnej.</p>';
      }
    });

    window.addEventListener('bcc:verse-selected', function (e) {
      currentVerseDetail = e.detail;
      xrefsPanel.hidden = true;
      ilPanel.hidden = true;
      if (stLink && currentVerseDetail) {
        stLink.href = '/biblia-christian-culture/studium/#slowo-po-slowie&book=' + encodeURIComponent(ctx.bookId) + '&ch=' + encodeURIComponent(ctx.chapter) + '&v=' + encodeURIComponent(currentVerseDetail.verseNum);
      }
      var all = bridge.getAnnotations ? bridge.getAnnotations() : {};
      syncColorSwatches(all[currentVerseDetail.verseId] || {});
    });
  }
})();
