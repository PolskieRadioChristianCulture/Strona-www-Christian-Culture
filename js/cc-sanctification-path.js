/* ==========================================================================
   CC INTERAKTYWNY WERSET DNIA + INTELIGENTNA ŚCIEŻKA UŚWIĘCENIA + „WIĘCEJ”
   Dynamicznie czyta /rozwazania_baza.json (strefa Europe/Warsaw), adaptuje się
   do wybranej potrzeby użytkownika oraz pory dnia i zapamiętuje serię powrotów.
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_KEY = 'cc_sanctification_state_v1';

  function getWarsawNowInfo() {
    var now = new Date();
    var dateStr = now.toISOString().slice(0, 10);
    var hour = now.getHours();
    try {
      dateStr = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Europe/Warsaw',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(now);
      hour = Number(new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Warsaw',
        hour12: false,
        hour: '2-digit'
      }).format(now)) % 24;
    } catch (_) {}
    var phase = hour < 11 ? 'morning' : (hour < 18 ? 'day' : 'evening');
    return { dateStr: dateStr, hour: hour, phase: phase };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (_) {}
    return { need: 'peace', checksByDate: {}, prayersByDate: {} };
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  function calcStreak(checksByDate, todayStr) {
    var count = 0;
    var base = new Date(todayStr + 'T12:00:00Z');
    for (var i = 0; i < 60; i++) {
      var d = new Date(base.getTime() - i * 86400000);
      var key = d.toISOString().slice(0, 10);
      var arr = checksByDate && checksByDate[key];
      if (Array.isArray(arr) && arr.length > 0) {
        count++;
      } else if (i > 0) {
        break;
      }
    }
    return count;
  }

  function iconSvg(kind) {
    var s = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
    if (kind === 'peace') return s + '<path d="M12 22c5-4 8-8 8-13a8 8 0 1 0-16 0c0 5 3 9 8 13z"/><path d="M12 8v6"/><path d="M9 11h6"/></svg>';
    if (kind === 'study') return s + '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>';
    if (kind === 'prayer') return s + '<path d="M12 3v4"/><path d="M7.5 14.5 12 7l4.5 7.5"/><path d="M5 21h14"/></svg>';
    if (kind === 'family') return s + '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/></svg>';
    return s + '<path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="M4.9 4.9l2.9 2.9"/><path d="M2 12h4"/><circle cx="12" cy="12" r="4"/></svg>';
  }

  var NEEDS = [
    { id: 'peace',   icon: 'peace',   label: 'Pokój i ukojenie' },
    { id: 'study',   icon: 'study',   label: 'Poznanie Biblii' },
    { id: 'prayer',  icon: 'prayer',  label: 'Modlitwa i bliskość' },
    { id: 'family',  icon: 'family',  label: 'Rodzina i decyzje' },
    { id: 'mission', icon: 'mission', label: 'Świadectwo i misja' }
  ];

  function buildPathSteps(need, phase, reflection) {
    var day = reflection && reflection.day ? reflection.day : '';
    var reading = reflection && reflection.reading ? reflection.reading : '';
    var lessonUrl = day ? '/akademia/kurscodzienny/dzien-' + day : '/akademia/kurscodzienny';
    var bibleUrl = reading ? '/mojabiblia?ref=' + encodeURIComponent(reading) : '/mojabiblia';

    var timeLabel = phase === 'morning' ? 'Rano ze Słowem' : (phase === 'day' ? 'W rytmie dnia' : 'Wyciszenie wieczorne');

    var catalog = {
      peace: [
        {
          id: 'word',
          kicker: 'Krok 1 · ' + timeLabel,
          title: 'Zatrzymaj się przy obietnicy z ' + (reading || 'Pisma Świętego'),
          desc: 'Przeczytaj dzisiejszy fragment w MojaBiblia (UBG) i oddaj Bogu ciężar dzisiejszych spraw.',
          cta: 'Otwórz w MojaBiblia',
          url: bibleUrl
        },
        {
          id: 'audio',
          kicker: 'Krok 2 · Muzyka i ukojenie',
          title: phase === 'evening' ? 'Wycisz serce przy Nocnym Czuwaniu & Psalmach' : 'Włącz Spiritual Sounds 24/7 w tle dnia',
          desc: 'Biblijne psalmy i kojące brzmienia bez reklam — pomoc w opanowaniu stresu i gonitwy myśli.',
          cta: phase === 'evening' ? 'Kanał 24/7 Pokój' : 'Słuchaj Spiritual Sounds',
          url: phase === 'evening' ? '/nocne-czuwanie-live.html' : '/SpiritualSounds'
        },
        {
          id: 'psych',
          kicker: 'Krok 3 · Odnowienie myśli',
          title: 'Wiedza o emocjach w świetle Ewangelii',
          desc: 'Praktyczne artykuły o wychodzeniu z lęku, presji i przemęczenia na portalu CCN Psychologia.',
          cta: 'Przejdź do CCN Psychologia',
          url: '/psychologia'
        },
        {
          id: 'support',
          kicker: 'Krok 4 · Wspólnota i wstawiennictwo',
          title: 'Nie nieś tego sam — zostaw intencję lub porozmawiaj',
          desc: 'Złóż prośbę o modlitwę na Ścianie Modlitwy albo porozmawiaj z asystentką Noemi w LUMI.',
          cta: 'Ściana Modlitwy',
          url: '/modlitwa'
        }
      ],
      study: [
        {
          id: 'lesson',
          kicker: 'Krok 1 · Akademia Biblijna',
          title: (day ? 'Dzień ' + day + ': ' : '') + 'Dzisiejsza lekcja „Z Biblią za Pan Brat”',
          desc: '10 minut głębokiego komentarza werset po wersecie wraz z kontekstem historycznym i zadaniem.',
          cta: 'Studiuj lekcję',
          url: lessonUrl
        },
        {
          id: 'interlinear',
          kicker: 'Krok 2 · Kody Stronga i przekłady',
          title: 'Zbadaj znaczenie słów w oryginale (' + (reading || 'MojaBiblia') + ')',
          desc: 'Sprawdź greckie i hebrajskie źródłosłowy oraz porównaj UBG z Biblią Warszawską i Gdańską.',
          cta: 'Analizuj w MojaBiblia',
          url: bibleUrl
        },
        {
          id: 'bibleaudio',
          kicker: 'Krok 3 · Osłuchanie ze Słowem',
          title: phase === 'evening' ? 'Słuchaj Biblii Audio w wyciszeniu wieczoru' : 'Posłuchaj całego rozdziału w Biblii Audio',
          desc: 'Profesjonalne słuchowisko biblijne — idealne w drodze, w pracy i w domu.',
          cta: 'Otwórz Biblię Audio',
          url: '/biblia-audio'
        },
        {
          id: 'prophecy',
          kicker: 'Krok 4 · Kontekst całej Biblii',
          title: 'Wykłady „Apokalipsa: Księga Nadziei” i Apologetyka',
          desc: 'Połącz dzisiejsze studium z szerszym planem Bożego zbawienia i odpowiedziami na trudne pytania.',
          cta: 'Kurs Apokalipsa',
          url: '/kursy/apokalipsa/'
        }
      ],
      prayer: [
        {
          id: 'verse',
          kicker: 'Krok 1 · Rozmowa z Ojcem',
          title: 'Zamień dzisiejszy werset w swoją modlitwę',
          desc: 'Wróć do wersetu powyżej, zapisz jedno własne zdanie modlitwy i módl się nim przez dzień.',
          cta: 'Czytaj w MojaBiblia',
          url: bibleUrl
        },
        {
          id: 'worship',
          kicker: 'Krok 2 · Uwielbienie i dziękczynienie',
          title: 'Wejdź w uwielbienie przy Biblii Śpiewanej',
          desc: 'Pieśni oparte dosłownie na Psalmach i Słowie Bożym — pomoc w skupieniu serca na Bogu.',
          cta: 'Oglądaj / Słuchaj 24/7',
          url: '/biblia-spiewana-live.html'
        },
        {
          id: 'dzj',
          kicker: 'Krok 3 · Formacja ducha',
          title: 'Otwórz pełne rozważanie „Dobrze, że jesteś”',
          desc: 'Rozwiń modlitwę dnia, zadanie taktyczne oraz błogosławieństwo dla Twojego domu.',
          cta: 'Zobacz całość w Akademii',
          url: lessonUrl
        },
        {
          id: 'community_pray',
          kicker: 'Krok 4 · Jedność w Chrystusie',
          title: 'Módl się z innymi na Ścianie Modlitwy i w LUMI',
          desc: 'Dołącz do wspólnej modlitwy o Polskę, rodziny i misję albo napisz w LUMI Messenger.',
          cta: 'Dołącz do modlitwy',
          url: '/modlitwa'
        }
      ],
      family: [
        {
          id: 'holos',
          kicker: 'Krok 1 · Mądry rytm dnia i relacji',
          title: 'Zastosuj Słowo w 5 sektorach życia (HOLOS)',
          desc: 'Połącz dzisiejszy werset z uporządkowaniem czasu, pracy, odpoczynku i celów rodzinnych.',
          cta: 'Otwórz HOLOS',
          url: '/holos'
        },
        {
          id: 'marriages',
          kicker: 'Krok 2 · Małżeństwo, wychowanie i dom',
          title: 'Biblijna mądrość dla relacji i finansów',
          desc: 'Sprawdź praktyczne przewodniki o małżeństwie, wychowaniu dzieci i uczciwym zarządzaniu.',
          cta: 'CCN Małżeństwo & Dom',
          url: '/seks'
        },
        {
          id: 'vod',
          kicker: 'Krok 3 · Wartościowy czas razem',
          title: phase === 'evening' ? 'Wieczór filmowy z rodziną w Kinie VOD CC' : 'Wybierz inspirujący film w Kinie VOD CC',
          desc: 'Bezpłatne chrześcijańskie filmy fabularne i dokumenty budujące wiarę całej rodziny.',
          cta: 'Otwórz Kino VOD',
          url: '/vod'
        },
        {
          id: 'pastor',
          kicker: 'Krok 4 · Wsparcie duszpasterskie',
          title: 'Rozmowa lub wspólnota LUMINA dla całej rodziny',
          desc: 'Potrzebujesz mądrej rady dla domu? Odezwij się do społeczności lub Zespołu CC.',
          cta: 'Społeczność LUMINA',
          url: '/lumina'
        }
      ],
      mission: [
        {
          id: 'equip',
          kicker: 'Krok 1 · Zbroja Słowa',
          title: 'Ugruntuj w sobie dzisiejsze poselstwo (Dzień ' + (day || 'Dziś') + ')',
          desc: 'Poznaj argumenty i kontekst dzisiejszego fragmentu, aby dzielić się Ewangelią pewnie i z łagodnością.',
          cta: 'Pełne studium lekcji',
          url: lessonUrl
        },
        {
          id: 'cards',
          kicker: 'Krok 2 · Narzędzie w kieszeni',
          title: 'Rozdawaj Dobre Słowo — Wizytówki CC',
          desc: 'Zamów darmowe wizytówki Christian Culture lub poleć znajomym swoją ulubioną stację.',
          cta: 'Zobacz Wizytówki CC',
          url: '/wizytowki'
        },
        {
          id: 'nadawaj',
          kicker: 'Krok 3 · Twoja antena i transmisja',
          title: 'Udostępnij gotowe kanały TV 24/7 i Radio',
          desc: 'Podziel się transmisją Master, TopTEN lub filmem VOD w swoich mediach i grupach.',
          cta: 'Kanały do udostępnienia',
          url: '/nadawaj'
        },
        {
          id: 'support_mission',
          kicker: 'Krok 4 · Wzrost zasięgu',
          title: 'Stań ramię w ramię z misją „Celujemy w Milion”',
          desc: 'Wspieraj rozwój darmowych portali, Biblii Audio i ewangelizacji modlitwą, poleceniem lub patronatem.',
          cta: 'wspieramTO',
          url: '/wspieraj'
        }
      ]
    };

    return catalog[need] || catalog.peace;
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatAnimatedVerseHtml(rawQuote) {
    var txt = String(rawQuote || '').trim();
    var body = txt;
    var citation = '';
    var match = txt.match(/^([\s\S]*?[”"])\s*((?:—|–|-)\s*[\s\S]+|\([^)]+\))$/);
    if (match) {
      body = match[1].trim();
      citation = match[2].trim();
    }

    var words = body.split(/\s+/).filter(Boolean);
    if (!words.length) {
      return escapeHtml(txt);
    }

    var stepMs = Math.min(46, Math.max(24, Math.floor(1100 / words.length)));
    var wordHtml = words.map(function (word, idx) {
      var isSacred = /^(?:PAN|PANIE|Bóg|Boga|Bogu)[,.!?”":;]*$/.test(word);
      var inDelay = idx * stepMs;
      var waveDelay = (idx * 0.085).toFixed(3);
      return '<span class="cc-vw' + (isSacred ? ' cc-vw-sacred' : '') +
        '" style="--cc-in:' + inDelay + 'ms;--cc-wave:' + waveDelay + 's">' +
        escapeHtml(word) + '</span>';
    }).join(' ');

    if (citation) {
      var citDelay = words.length * stepMs + 140;
      wordHtml += ' <span class="cc-verse-citation" style="--cc-in:' + citDelay + 'ms">' + escapeHtml(citation) + '</span>';
    }
    return wordHtml;
  }

  function pickReflection(list, todayStr) {
    if (!Array.isArray(list) || !list.length) return null;
    var exact = list.find(function (x) { return x && x.date === todayStr; });
    if (exact) return exact;
    var sorted = list
      .filter(function (x) { return x && x.date; })
      .sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    return sorted[0] || list[0];
  }

  function extractVerseInfo(reflection) {
    if (!reflection) {
      return {
        quote: '„Słowo Twoje jest pochodnią nogom moim i światłością na ścieżce mojej.”',
        refLabel: 'Ps 119:105 (UBG)',
        refUrl: '/mojabiblia'
      };
    }
    var mv = String(reflection.memoryVerse || '').trim();
    if (!mv && reflection.contentWeb) {
      var m = String(reflection.contentWeb).match(/„[^”]{15,280}”\s*\([^)]+\)/);
      if (m) mv = m[0];
    }
    var reading = reflection.reading || '';
    var refLabel = reading ? reading + ' · MojaBiblia (UBG)' : 'Czytaj w MojaBiblia (UBG)';
    var refUrl = reading ? '/mojabiblia?ref=' + encodeURIComponent(reading) : '/mojabiblia';
    return {
      quote: mv || '„Gdyż Bóg jest tym, który sprawia w was i chcenie, i wykonanie według jego upodobania.” (Flp 2:13, UBG)',
      refLabel: refLabel,
      refUrl: refUrl
    };
  }

  function speakTextPolish(text, btn) {
    if (!('speechSynthesis' in window)) {
      window.location.href = '/biblia-audio';
      return;
    }
    try {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        if (btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> Posłuchaj';
        return;
      }
      var utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'pl-PL';
      utter.rate = 0.96;
      if (btn) btn.innerHTML = '<i class="fa-solid fa-stop"></i> Zatrzymaj głos';
      utter.onend = function () {
        if (btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> Posłuchaj';
      };
      utter.onerror = function () {
        if (btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> Posłuchaj';
      };
      window.speechSynthesis.speak(utter);
    } catch (_) {
      window.location.href = '/biblia-audio';
    }
  }

  function initMoreToggle() {
    var btn = document.getElementById('ccMoreArchiveToggle');
    var wrap = document.getElementById('ccMoreSectionsWrapper');
    if (!btn || !wrap) return;

    function setOpen(open) {
      wrap.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.innerHTML = open
        ? '<i class="fa-solid fa-chevron-up"></i> Zwiń'
        : '<i class="fa-solid fa-layer-group"></i> Odkryj więcej';
    }

    btn.addEventListener('click', function () {
      setOpen(wrap.hidden);
      if (!wrap.hidden) {
        setTimeout(function () {
          wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
    });

    function revealIfInside(hash) {
      if (!hash || hash.length < 2) return;
      try {
        var el = document.querySelector(hash);
        if (el && wrap.contains(el)) {
          setOpen(true);
          var sec = el.classList.contains('collapsible-section') ? el : el.closest('.collapsible-section');
          if (sec && !sec.classList.contains('is-open')) {
            var trig = sec.querySelector('.collapsible-trigger-bar');
            if (trig) trig.click();
          }
          setTimeout(function () {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 120);
        }
      } catch (_) {}
    }

    document.addEventListener('click', function (e) {
      if (e.defaultPrevented) return;
      var a = e.target.closest('a[href*="#"]');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (href.startsWith('#') && href.length > 1) {
        e.preventDefault();
        revealIfInside(href);
        try {
          var t = document.querySelector(href);
          if (t && wrap.contains(t) && wrap.hidden === false) return;
          if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (_) {}
      }
    });

    if (window.location.hash) {
      setTimeout(function () { revealIfInside(window.location.hash); }, 180);
    }
  }

  function initSanctificationWidget() {
    var verseNode = document.getElementById('ccDailyVerseNode');
    var reflectionCard = document.getElementById('ccVerseReflectionCard');
    var reflectionToggleBtn = document.getElementById('ccReflectionToggleBtn');
    var reflectionToggleLabel = document.getElementById('ccReflectionToggleLabel');
    var connIntoReflection = document.getElementById('ccConnectorIntoReflection');
    var mapNode = document.getElementById('ccSanctificationMap');
    var mapToggleBtn = document.getElementById('ccSanctificationToggleBtn');
    var mapToggleLabel = document.getElementById('ccSanctificationToggleLabel');
    var connIntoMap = document.getElementById('ccConnectorIntoMap');
    if (!verseNode || !mapNode) return;

    var info = getWarsawNowInfo();
    var state = loadState();
    var activeReflection = null;
    var isReflectionOpen = false;
    var isMapOpen = false;
    var headerCleanup = null;
    var readyTimer = null;

    function triggerUnfoldAnimation(panel) {
      if (!panel) return;
      panel.classList.remove('is-revealed');
      void panel.offsetWidth;
      panel.classList.add('is-revealed');
    }

    function setReflectionOpen(open) {
      isReflectionOpen = !!open;
      if (reflectionCard) {
        reflectionCard.hidden = !isReflectionOpen;
        if (isReflectionOpen) {
          triggerUnfoldAnimation(reflectionCard);
        }
      }
      if (connIntoReflection) {
        connIntoReflection.hidden = !isReflectionOpen;
      }
      if (reflectionToggleBtn) {
        reflectionToggleBtn.setAttribute('aria-expanded', isReflectionOpen ? 'true' : 'false');
        reflectionToggleBtn.classList.toggle('is-open', isReflectionOpen);
      }
      if (reflectionToggleLabel) {
        reflectionToggleLabel.textContent = isReflectionOpen
          ? 'Zwiń rozważanie'
          : 'Odkryj rozważanie i modlitwę';
      }
    }

    function setMapOpen(open, shouldScroll) {
      isMapOpen = !!open;
      if (mapNode) {
        mapNode.hidden = !isMapOpen;
        if (isMapOpen) {
          triggerUnfoldAnimation(mapNode);
          if (shouldScroll) {
            setTimeout(function () {
              if (mapNode && !mapNode.hidden) {
                mapNode.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }
            }, 70);
          }
        }
      }
      if (connIntoMap) {
        connIntoMap.hidden = !isMapOpen;
      }
      if (mapToggleBtn) {
        mapToggleBtn.setAttribute('aria-expanded', isMapOpen ? 'true' : 'false');
        mapToggleBtn.classList.toggle('is-open', isMapOpen);
      }
      if (mapToggleLabel) {
        mapToggleLabel.textContent = isMapOpen
          ? 'Zwiń ścieżkę uświęcenia'
          : 'Wejdź na ścieżkę uświęcenia';
      }
    }

    if (reflectionToggleBtn) {
      reflectionToggleBtn.addEventListener('click', function () {
        setReflectionOpen(!isReflectionOpen);
      });
    }

    if (mapToggleBtn) {
      mapToggleBtn.addEventListener('click', function () {
        var nextState = !isMapOpen;
        setMapOpen(nextState, nextState);
      });
    }

    if (window.location.hash === '#ccSanctificationMap') {
      setTimeout(function () { setMapOpen(true, true); }, 180);
    } else if (window.location.hash === '#ccVerseReflectionCard') {
      setTimeout(function () { setReflectionOpen(true); }, 180);
    }

    function updateStreakPill() {
      var streak = calcStreak(state.checksByDate, info.dateStr);
      var pill = document.getElementById('ccVerseStreakPill');
      if (pill) {
        pill.innerHTML = '<i class="fa-solid fa-fire"></i> Seria: ' + streak + (streak === 1 ? ' dzień' : ' dni');
      }
    }

    function renderWeekDots(streak) {
      var dayLabels = ['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'Sb'];
      var base = new Date(info.dateStr + 'T12:00:00Z');
      var html = '';
      for (var i = 6; i >= 0; i--) {
        var d = new Date(base.getTime() - i * 86400000);
        var key = d.toISOString().slice(0, 10);
        var dow = dayLabels[d.getUTCDay()];
        var doneArr = state.checksByDate && state.checksByDate[key];
        var isDone = Array.isArray(doneArr) && doneArr.length > 0;
        var isToday = i === 0;
        html += '<div class="cc-day-dot' + (isDone ? ' is-completed' : '') + (isToday ? ' is-today' : '') + '" title="' + key + '">' +
          '<span>' + dow + '</span>' +
          '<span>' + (isDone ? '✓' : (isToday ? '●' : '·')) + '</span>' +
        '</div>';
      }
      return html;
    }

    function renderVerse(reflection) {
      if (headerCleanup) {
        headerCleanup();
        headerCleanup = null;
      }
      if (readyTimer) {
        clearTimeout(readyTimer);
        readyTimer = null;
      }

      var dayBadge = reflection && reflection.day ? 'Dzień ' + reflection.day : info.dateStr;
      var rawTitle = reflection && reflection.title ? String(reflection.title).replace(/^☀️\s*/, '') : 'Codzienne Rozważanie — Dobrze, że jesteś';
      var verse = extractVerseInfo(reflection);
      var streak = calcStreak(state.checksByDate, info.dateStr);

      verseNode.classList.remove('is-ready');
      verseNode.innerHTML =
        '<div class="cc-verse-motes" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>' +
        '<div class="cc-verse-inner">' +
          '<div class="cc-verse-header" id="ccVerseHeader">' +
            '<div class="cc-verse-node-top">' +
              '<span class="cc-verse-badge"><i class="fa-solid fa-sun"></i> Werset Dnia · ' + escapeHtml(dayBadge) + '</span>' +
              '<span class="cc-streak-pill" id="ccVerseStreakPill" title="Liczba kolejnych dni aktywności na ścieżce"><i class="fa-solid fa-fire"></i> Seria: ' + streak + (streak === 1 ? ' dzień' : ' dni') + '</span>' +
            '</div>' +
            '<p class="cc-verse-theme-title">' + escapeHtml(rawTitle) + '</p>' +
          '</div>' +
          '<blockquote class="cc-verse-quote cc-verse-alive">' +
            '<span class="cc-quote-pillar" aria-hidden="true"><span class="cc-quote-pillar-spark"></span></span>' +
            formatAnimatedVerseHtml(verse.quote) +
          '</blockquote>' +
          '<div class="cc-verse-enter-hint">' +
            '<span class="cc-verse-enter-hint-right">' +
              '<span class="cc-verse-enter-dot" aria-hidden="true"></span>' +
              '<span><span class="cc-verse-click-pulse">Kliknij</span>, aby rozpocząć</span>' +
              '<i class="fa-solid fa-arrow-down cc-verse-enter-arrow" aria-hidden="true"></i>' +
            '</span>' +
          '</div>' +
        '</div>';

      // Odnośnik MojaBiblia jest osobnym, wyśrodkowanym węzłem na złotej ścieżce (przed „Odkryj rozważanie i modlitwę”)
      var refLinkEl = document.getElementById('ccVerseRefLink');
      if (refLinkEl) {
        refLinkEl.setAttribute('href', verse.refUrl);
        refLinkEl.innerHTML = '<i class="fa-solid fa-book-bible" aria-hidden="true"></i> <span>' + escapeHtml(verse.refLabel) + '</span>';
      }

      if (verseNode.dataset && verseNode.dataset.ccStep1Bound !== '1') {
        verseNode.dataset.ccStep1Bound = '1';
        var openStepOneFromVerse = function () {
          setReflectionOpen(true);
          var target = document.getElementById('ccReflectionTriggerWrap') || reflectionCard || document.getElementById('sciezka-uswiecenia');
          if (target) {
            var top = target.getBoundingClientRect().top + window.scrollY - 96;
            window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
          }
          if (reflectionCard) {
            reflectionCard.classList.remove('is-verse-spotlight');
            void reflectionCard.offsetWidth;
            reflectionCard.classList.add('is-verse-spotlight');
            setTimeout(function () {
              if (reflectionCard) reflectionCard.classList.remove('is-verse-spotlight');
            }, 1500);
          }
        };
        verseNode.addEventListener('click', function (e) {
          if (e.target && e.target.closest && e.target.closest('a')) return;
          openStepOneFromVerse();
        });
        verseNode.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openStepOneFromVerse();
          }
        });
      }

      var verseHeaderEl = document.getElementById('ccVerseHeader');
      var heroSlide4 = verseNode.closest ? verseNode.closest('#heroSlide4') : null;
      var headerHideTimer = null;
      var headerObs = null;
      var entranceActivated = false;

      var activateVerseEntrance = function () {
        if (entranceActivated) return;
        entranceActivated = true;
        if (readyTimer) clearTimeout(readyTimer);
        readyTimer = setTimeout(function () {
          if (verseNode) {
            verseNode.classList.add('is-ready');
          }
        }, 2400);

        // Zablokuj wysokość okna na wyrenderowanym poziomie, aby okno nie skakało po zwinięciu nagłówka
        if (verseNode) {
          verseNode.style.minHeight = '';
          requestAnimationFrame(function () {
            if (verseNode) {
              var h = verseNode.offsetHeight;
              if (h > 0) {
                verseNode.style.minHeight = h + 'px';
              }
            }
          });
        }

        if (verseHeaderEl) {
          headerHideTimer = setTimeout(function () {
            if (verseHeaderEl) {
              verseHeaderEl.classList.add('is-hidden');
            }
          }, heroSlide4 ? 4500 : 3000);
        }
      };

      var onVerseShown = function () {
        activateVerseEntrance();
      };

      headerCleanup = function () {
        if (headerHideTimer) clearTimeout(headerHideTimer);
        if (headerObs) headerObs.disconnect();
        window.removeEventListener('cc:hero-verse-shown', onVerseShown);
      };

      if (heroSlide4) {
        if (heroSlide4.classList.contains('is-active')) {
          activateVerseEntrance();
        } else {
          window.addEventListener('cc:hero-verse-shown', onVerseShown, { once: true });
        }
      } else {
        var rect = verseNode.getBoundingClientRect();
        var isInView = rect.top < window.innerHeight && rect.bottom > 0;
        if (isInView) {
          activateVerseEntrance();
        } else if (typeof IntersectionObserver !== 'undefined') {
          headerObs = new IntersectionObserver(function (entries) {
            if (entries[0] && entries[0].isIntersecting) {
              activateVerseEntrance();
              if (headerObs) headerObs.disconnect();
            }
          }, { threshold: 0 });
          headerObs.observe(verseNode);
        } else {
          activateVerseEntrance();
        }
      }
    }

    function renderReflectionCard(reflection) {
      if (!reflectionCard) return;
      var dayBadge = reflection && reflection.day ? 'Dzień ' + reflection.day : info.dateStr;
      var rawTitle = reflection && reflection.title ? String(reflection.title).replace(/^☀️\s*/, '') : 'Codzienne Rozważanie — Dobrze, że jesteś';
      var teaser = reflection && (reflection.teaser || reflection.theme)
        ? String(reflection.teaser || reflection.theme).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ')
        : 'Otwórz serce na dzisiejsze Słowo Boże i rozpocznij swój kolejny krok uświęcenia.';
      var verse = extractVerseInfo(reflection);
      var lessonUrl = reflection && reflection.day ? '/akademia/kurscodzienny/dzien-' + reflection.day : '/akademia/kurscodzienny';
      var savedPrayer = (state.prayersByDate && state.prayersByDate[info.dateStr]) || '';

      reflectionCard.hidden = !isReflectionOpen;
      reflectionCard.innerHTML =
        '<div class="cc-reflection-kicker">Krok 1 · Rozważanie, audio i modlitwa</div>' +
        '<p class="cc-verse-teaser">' + escapeHtml(teaser) + '</p>' +
        '<div class="cc-verse-actions">' +
          '<button type="button" class="cc-btn-orange" id="ccVerseSpeakBtn"><i class="fa-solid fa-play"></i> Posłuchaj</button>' +
          '<a class="cc-btn-glass" href="' + escapeHtml(lessonUrl) + '"><i class="fa-solid fa-graduation-cap"></i> Pełna lekcja (' + escapeHtml(dayBadge) + ')</a>' +
          '<button type="button" class="cc-btn-glass" id="ccVersePrayerToggleBtn"><i class="fa-solid fa-hands-praying"></i> Moja modlitwa na dziś</button>' +
          '<button type="button" class="cc-btn-glass" id="ccVerseShareBtn"><i class="fa-solid fa-share-nodes"></i> Udostępnij</button>' +
        '</div>' +
        '<div class="cc-verse-prayer-box' + (savedPrayer ? ' is-open' : '') + '" id="ccVersePrayerBox">' +
          '<div class="cc-prayer-input-row">' +
            '<input type="text" class="cc-prayer-input" id="ccVersePrayerInput" maxlength="240" placeholder="Zapisz jedno zdanie modlitwy lub postanowienia na dziś..." value="' + escapeHtml(savedPrayer) + '">' +
            '<button type="button" class="cc-btn-glass" id="ccVersePrayerSaveBtn"><i class="fa-solid fa-check"></i> Zapisz u siebie</button>' +
          '</div>' +
          '<div class="cc-prayer-saved-msg" id="ccVersePrayerSavedMsg">' + (savedPrayer ? 'Zapisano na Twoim urządzeniu dla ' + info.dateStr : '') + '</div>' +
        '</div>';

      var speakBtn = document.getElementById('ccVerseSpeakBtn');
      if (speakBtn) {
        speakBtn.addEventListener('click', function () {
          speakTextPolish(verse.quote + ' ' + teaser, speakBtn);
        });
      }

      var prayerToggle = document.getElementById('ccVersePrayerToggleBtn');
      var prayerBox = document.getElementById('ccVersePrayerBox');
      var prayerInput = document.getElementById('ccVersePrayerInput');
      var prayerSave = document.getElementById('ccVersePrayerSaveBtn');
      var prayerMsg = document.getElementById('ccVersePrayerSavedMsg');

      if (prayerToggle && prayerBox) {
        prayerToggle.addEventListener('click', function () {
          prayerBox.classList.toggle('is-open');
          if (prayerBox.classList.contains('is-open') && prayerInput) prayerInput.focus();
        });
      }
      if (prayerSave && prayerInput) {
        prayerSave.addEventListener('click', function () {
          state.prayersByDate = state.prayersByDate || {};
          state.prayersByDate[info.dateStr] = prayerInput.value.trim();
          saveState(state);
          if (prayerMsg) prayerMsg.textContent = '✓ Zapisano na Twojej dzisiejszej karcie (' + info.dateStr + ').';
        });
      }

      var shareBtn = document.getElementById('ccVerseShareBtn');
      if (shareBtn) {
        shareBtn.addEventListener('click', function () {
          var shareText = verse.quote + ' — ' + rawTitle + ' https://polskieradio.cc' + lessonUrl;
          if (navigator.share) {
            navigator.share({ title: 'Werset Dnia · Christian Culture', text: verse.quote, url: 'https://polskieradio.cc' + lessonUrl }).catch(function () {});
          } else if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(shareText).then(function () {
              shareBtn.innerHTML = '<i class="fa-solid fa-check"></i> Skopiowano link';
              setTimeout(function () { shareBtn.innerHTML = '<i class="fa-solid fa-share-nodes"></i> Udostępnij'; }, 2500);
            }).catch(function () {});
          }
        });
      }
    }

    function renderMap(reflection) {
      var steps = buildPathSteps(state.need, info.phase, reflection);
      var todayChecks = Array.isArray(state.checksByDate && state.checksByDate[info.dateStr])
        ? state.checksByDate[info.dateStr]
        : [];
      var doneCount = steps.filter(function (s) { return todayChecks.indexOf(s.id) !== -1; }).length;
      var streak = calcStreak(state.checksByDate, info.dateStr);

      var needsHtml = NEEDS.map(function (n) {
        var active = n.id === state.need ? ' is-active' : '';
        return '<button type="button" class="cc-need-pill' + active + '" data-need-id="' + n.id + '" aria-pressed="' + (n.id === state.need ? 'true' : 'false') + '">' +
          iconSvg(n.icon) + '<span>' + escapeHtml(n.label) + '</span>' +
        '</button>';
      }).join('');

      var stepsHtml = steps.map(function (st, idx) {
        var isDone = todayChecks.indexOf(st.id) !== -1;
        return '<div class="cc-step-item' + (isDone ? ' is-done' : '') + '">' +
          '<span class="cc-step-num" aria-hidden="true">' + (isDone ? '✓' : (idx + 1)) + '</span>' +
          '<div class="cc-step-info">' +
            '<div class="cc-step-kicker">' + escapeHtml(st.kicker) + '</div>' +
            '<h3 class="cc-step-title">' + escapeHtml(st.title) + '</h3>' +
            '<p class="cc-step-desc">' + escapeHtml(st.desc) + '</p>' +
          '</div>' +
          '<div class="cc-step-controls">' +
            '<button type="button" class="cc-step-check-btn" data-step-id="' + st.id + '" aria-pressed="' + (isDone ? 'true' : 'false') + '">' +
              (isDone ? '✓ Wykonano' : 'Oznacz krok') +
            '</button>' +
            '<a class="cc-step-go-btn" href="' + escapeHtml(st.url) + '">' + escapeHtml(st.cta) + ' →</a>' +
          '</div>' +
        '</div>';
      }).join('');

      mapNode.hidden = !isMapOpen;
      mapNode.innerHTML =
        '<div class="cc-map-header">' +
          '<div>' +
            '<div class="cc-map-kicker">Interaktywna Mapa Uświęcenia · Ekosystem CC</div>' +
            '<h2 class="cc-map-title">Twoja codzienna ścieżka wzrostu</h2>' +
          '</div>' +
          '<span class="cc-map-progress-summary">Dziś: ' + doneCount + ' / ' + steps.length + ' kroków</span>' +
        '</div>' +
        '<p class="cc-needs-label">Wybierz, czego dziś najbardziej potrzebujesz — ścieżka dopasuje konkretne kroki i narzędzia:</p>' +
        '<div class="cc-needs-grid" role="group" aria-label="Wybierz potrzebę na dziś">' + needsHtml + '</div>' +
        '<div class="cc-steps-spine">' + stepsHtml + '</div>' +
        '<div class="cc-week-rhythm">' +
          '<div style="font-size:0.84rem;color:rgba(255,255,255,0.78);line-height:1.45;">' +
            '<strong style="color:#E8C97A;">Twój rytm powrotów:</strong> Każdy odznaczony krok buduje nawyk codziennego spotkania ze Słowem. Wróć jutro po kolejny werset.' +
          '</div>' +
          '<div class="cc-week-dots">' + renderWeekDots(streak) + '</div>' +
        '</div>';

      mapNode.querySelectorAll('[data-need-id]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.need = btn.getAttribute('data-need-id');
          saveState(state);
          renderMap(activeReflection);
        });
      });

      mapNode.querySelectorAll('[data-step-id]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var stepId = btn.getAttribute('data-step-id');
          state.checksByDate = state.checksByDate || {};
          var arr = Array.isArray(state.checksByDate[info.dateStr]) ? state.checksByDate[info.dateStr].slice() : [];
          var pos = arr.indexOf(stepId);
          if (pos === -1) arr.push(stepId);
          else arr.splice(pos, 1);
          state.checksByDate[info.dateStr] = arr;
          saveState(state);
          updateStreakPill();
          renderMap(activeReflection);
        });
      });
    }

    // Natychmiastowe renderowanie bazowe, a potem podmiana dynamicznym Wersetem Dnia z /rozwazania_baza.json
    renderVerse(null);
    renderReflectionCard(null);
    renderMap(null);

    function loadTodayReflection(forceRefresh) {
      var dateKey = info && info.dateStr ? info.dateStr : '';
      var applyReflection = function (picked) {
        if (!picked) return;
        activeReflection = picked;
        renderVerse(activeReflection);
        renderReflectionCard(activeReflection);
        renderMap(activeReflection);
      };
      var sharedPromise;
      if (!forceRefresh && window.__ccDzjTodayPromise && (!window.__ccDzjTodayDate || window.__ccDzjTodayDate === dateKey)) {
        sharedPromise = window.__ccDzjTodayPromise;
      } else {
        var apiUrl = '/api/dzj/today' + (dateKey ? '?date=' + encodeURIComponent(dateKey) : '');
        sharedPromise = fetch(apiUrl)
          .then(function (r) { return r && r.ok ? r.json() : null; })
          .then(function (data) { return (data && data.ok && data.reflection) ? data.reflection : null; })
          .catch(function () { return null; });
        window.__ccDzjTodayDate = dateKey;
        window.__ccDzjTodayPromise = sharedPromise;
      }
      sharedPromise
        .then(function (picked) {
          if (picked) {
            applyReflection(picked);
            return;
          }
          return fetch('/rozwazania_baza.json')
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (list) { applyReflection(pickReflection(list, info.dateStr)); })
            .catch(function () {});
        })
        .catch(function () {});
    }
    loadTodayReflection(false);

    // @007 (L0 24.11.2026): o północy czasu polskiego (js/cc-new-day.js) — Werset i rozważanie nowego dnia
    window.addEventListener('cc:new-day', function (e) {
      var date = e && e.detail && e.detail.date;
      info = getWarsawNowInfo();
      if (date && activeReflection && activeReflection.date === date) return;
      loadTodayReflection(true);
    });
  }


  /* ==========================================================================
     KASKADOWA PREZENTACJA HERO — CZTERY OKNA W TYM SAMYM MIEJSCU (bez przewijania)
     Okno 1: Christian Culture + hasło + opis + ZOBACZ WIĘCEJ
     Okno 2: aktualna transmisja
     Okno 3: tekst pisany jak na maszynie + przyciski RADIO / TELEWIZJA / WERSET
     Okno 4: Żywy Werset Dnia (kliknięcie otwiera Krok 1 na ścieżce poniżej)
     ========================================================================== */
  function initHeroCascade() {
    var heroSection = document.getElementById('hero');
    if (!heroSection) return;
    var stageEl = document.getElementById('heroStage');
    var slides = [1, 2, 3, 4].map(function (n) { return document.getElementById('heroSlide' + n); });
    var dotsWrap = document.getElementById('heroDots');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#heroDots .cc-hero-dot'));
    var titleEl = heroSection.querySelector('.hero-title');
    var subtitleEl = heroSection.querySelector('.hero-subtitle');
    var introEl = heroSection.querySelector('.hero-intro-text');
    var dividerEl = heroSection.querySelector('#heroSlide1 > .gold-divider') || heroSection.querySelector('.hero-text-col .gold-divider');
    var seeMoreEl = document.getElementById('heroSeeMoreBanner');
    var seeMoreBtn = document.getElementById('heroSeeMoreBtn');
    var liveBoxEl = document.getElementById('liveStreamBox');
    var descEl = document.getElementById('heroThirdDescription') || heroSection.querySelector('.hero-description');
    var buttonsEl = document.getElementById('heroActionButtons') || heroSection.querySelector('.hero-buttons');
    var verseBtn = document.getElementById('heroVerseBtn');
    var radioBtn = document.getElementById('heroRadioBtn');
    if (!stageEl || !slides[0] || !slides[1] || !slides[2] || !slides[3] || !seeMoreEl || !liveBoxEl || !descEl || !buttonsEl) return;

    // RADIO: włącza radio w dolnym odtwarzaczu (bez przechodzenia na inną stronę)
    if (radioBtn) {
      radioBtn.addEventListener('click', function (e) {
        slide3Held = true;
        scheduleDotsReveal(1200);
        var playBtn = document.getElementById('playBtn');
        if (!playBtn) return;
        e.preventDefault();
        var icon = document.getElementById('playIcon');
        var alreadyPlaying = icon && /fa-pause/.test(icon.className);
        if (!alreadyPlaying) playBtn.click();
        var bar = document.getElementById('radioPlayerBar');
        if (bar) {
          bar.classList.remove('cc-bar-attention');
          void bar.offsetWidth;
          bar.classList.add('cc-bar-attention');
          setTimeout(function () { bar.classList.remove('cc-bar-attention'); }, 1600);
        }
      });
    }

    // WERSET: przełącza płynnie do Okna 4 prezentacji Hero z dzisiejszym Wersetem Dnia
    if (verseBtn) {
      verseBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        clearAll();
        revealSlide1Now();
        show(liveBoxEl);
        typingDone = true;
        finishSlide3Visuals();
        startSlide4(true);
      });
    }

    function buildCharCascade(el, charStepMs, baseDelayMs) {
      if (!el) return;
      var text = el.textContent.replace(/\s+/g, ' ').trim();
      var idx = 0;
      el.innerHTML = text.split(' ').map(function (word) {
        return '<span class="cc-hc-word-group">' + Array.from(word).map(function (ch) {
          var d = baseDelayMs + (idx++) * charStepMs;
          return '<span class="cc-hc-char" style="--cc-hc-delay:' + d + 'ms">' + escapeHtml(ch) + '</span>';
        }).join('') + '</span>';
      }).join(' ');
    }

    function buildWordCascade(el, wordStepMs, baseDelayMs) {
      if (!el) return;
      var words = el.textContent.replace(/\s+/g, ' ').trim().split(' ');
      el.innerHTML = words.map(function (w, i) {
        return '<span class="cc-hc-word" style="--cc-hc-delay:' + (baseDelayMs + i * wordStepMs) + 'ms">' + escapeHtml(w) + '</span>';
      }).join(' ');
    }

    heroSection.classList.add('cc-hero-cascade-armed');
    heroSection.setAttribute('data-hero-stage', '1');
    if (dotsWrap) {
      dotsWrap.setAttribute('aria-hidden', 'true');
      if ('inert' in dotsWrap) dotsWrap.inert = true;
    }

    buildCharCascade(titleEl, 75, 200);
    buildWordCascade(subtitleEl, 175, 1650);
    buildWordCascade(introEl, 105, 3100);
    buildCharCascade(seeMoreEl.querySelector('.cc-hero-see-more-text'), 75, 80);

    var fullDescText = descEl.textContent.replace(/\s+/g, ' ').trim();
    descEl.classList.add('cc-hero-typewriter');
    descEl.innerHTML =
      '<span class="cc-tw-ghost" aria-hidden="true">' + escapeHtml(fullDescText) + '</span>' +
      '<span class="cc-tw-live" aria-hidden="true"><span class="cc-tw-typed"></span><span class="cc-tw-caret"></span></span>' +
      '<span class="cc-tw-sr">' + escapeHtml(fullDescText) + '</span>';
    var typedSpan = descEl.querySelector('.cc-tw-typed');

    Array.prototype.forEach.call(buttonsEl.querySelectorAll('.btn'), function (b, i) {
      b.style.setProperty('--cc-btn-delay', (i * 340) + 'ms');
    });

    var timers = [];
    var dotsRevealTimer = null;
    var currentSlide = 1;
    var typingStarted = false;
    var typingDone = false;
    var liveHeld = false;
    var slide3Held = false;

    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clearAll() { timers.forEach(clearTimeout); timers = []; }
    function show(el) { if (el) el.classList.add('is-stage-visible'); }
    function stage(v) { heroSection.setAttribute('data-hero-stage', String(v)); }
    function revealDots() {
      heroSection.classList.add('cc-hero-dots-visible');
      if (dotsWrap) {
        dotsWrap.setAttribute('aria-hidden', 'false');
        if ('inert' in dotsWrap) dotsWrap.inert = false;
      }
    }
    function scheduleDotsReveal(ms) {
      if (dotsRevealTimer) clearTimeout(dotsRevealTimer);
      dotsRevealTimer = setTimeout(revealDots, ms);
    }

    function goTo(n) {
      currentSlide = n;
      heroSection.setAttribute('data-hero-slide', String(n));
      slides.forEach(function (sl, i) {
        var active = (i + 1) === n;
        sl.classList.toggle('is-active', active);
        sl.setAttribute('aria-hidden', active ? 'false' : 'true');
        if ('inert' in sl) sl.inert = !active;
      });
      dots.forEach(function (d) {
        var active = Number(d.getAttribute('data-go')) === n;
        d.classList.toggle('is-active', active);
        if (active) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
    }

    function revealSlide1Now() {
      [titleEl, subtitleEl, introEl, dividerEl, seeMoreEl].forEach(show);
    }

    function finishSlide3Visuals() {
      if (typedSpan) typedSpan.textContent = fullDescText;
      show(descEl);
      descEl.classList.remove('is-typing');
      descEl.classList.add('is-typed-done');
      show(buttonsEl);
    }

    function startSlide4(spotlight) {
      goTo(4);
      stage('done');
      heroSection.classList.add('cc-hero-seq-done');
      scheduleDotsReveal(1400);
      try { window.dispatchEvent(new CustomEvent('cc:hero-verse-shown')); } catch (_) {}
      if (spotlight) {
        var vNode = document.getElementById('ccDailyVerseNode');
        if (vNode) {
          vNode.classList.remove('is-verse-spotlight');
          void vNode.offsetWidth;
          vNode.classList.add('is-verse-spotlight');
          setTimeout(function () { vNode.classList.remove('is-verse-spotlight'); }, 1500);
        }
      }
    }

    function completeSlide3(autoAdvance) {
      typingDone = true;
      finishSlide3Visuals();
      stage(5);
      if (autoAdvance && !slide3Held) {
        later(function () {
          if (!slide3Held && currentSlide === 3) startSlide4(false);
        }, 5500);
      }
    }

    function typeFrom(i) {
      if (typingDone || !typedSpan) return;
      if (i >= fullDescText.length) {
        descEl.classList.remove('is-typing');
        descEl.classList.add('is-typed-done');
        later(function () {
          stage(5);
          show(buttonsEl);
          later(function () { completeSlide3(true); }, 1400);
        }, 650);
        return;
      }
      typedSpan.textContent = fullDescText.slice(0, i + 1);
      var ch = fullDescText.charAt(i);
      var delay = (ch === '.' || ch === '—') ? 320 : (ch === ',' ? 140 : 36);
      later(function () { typeFrom(i + 1); }, delay);
    }

    function startSlide3(autoAdvance) {
      if (typeof autoAdvance === 'undefined') autoAdvance = true;
      goTo(3);
      stage(4);
      if (typingDone) {
        completeSlide3(autoAdvance);
        return;
      }
      if (typingStarted) return;
      typingStarted = true;
      later(function () {
        show(descEl);
        descEl.classList.add('is-typing');
        typeFrom(0);
      }, 900);
    }

    function startSlide2(autoAdvance) {
      revealSlide1Now();
      goTo(2);
      stage(3);
      show(liveBoxEl);
      if (autoAdvance && !liveHeld) {
        later(function () { if (!liveHeld && currentSlide === 2) startSlide3(true); }, 9000);
      }
    }

    // Okno 1 → (ZOBACZ WIĘCEJ) → Okno 2 → Okno 3 → Okno 4 (Werset Dnia)
    goTo(1);
    show(titleEl); show(subtitleEl); show(introEl);
    later(function () { show(dividerEl); }, 6900);
    later(function () { stage(2); show(seeMoreEl); }, 7600);
    later(function () { startSlide2(true); }, 11800);

    // Jeśli użytkownik zaczyna oglądać transmisję, nie przełączamy okna automatycznie
    ['pointerdown', 'focusin', 'keydown'].forEach(function (evt) {
      liveBoxEl.addEventListener(evt, function () {
        liveHeld = true;
        scheduleDotsReveal(1200);
      });
    });

    if (seeMoreBtn) {
      seeMoreBtn.addEventListener('click', function () {
        clearAll();
        startSlide2(true);
      });
    }

    dots.forEach(function (d) {
      d.addEventListener('click', function () {
        var n = Number(d.getAttribute('data-go'));
        clearAll();
        if (n === 1) { revealSlide1Now(); goTo(1); }
        else if (n === 2) { liveHeld = true; startSlide2(false); }
        else if (n === 3) { slide3Held = true; revealSlide1Now(); show(liveBoxEl); typingDone = true; startSlide3(false); }
        else { revealSlide1Now(); show(liveBoxEl); typingDone = true; finishSlide3Visuals(); startSlide4(false); }
      });
    });

    // Zabezpieczenie: najpóźniej po 56 s prezentacja kończy w Oknie 4 (Werset Dnia)
    setTimeout(function () {
      if (heroSection.getAttribute('data-hero-stage') === 'done') return;
      if ((currentSlide === 2 && liveHeld) || (currentSlide === 3 && slide3Held)) return;
      clearAll();
      revealSlide1Now();
      show(liveBoxEl);
      typingDone = true;
      finishSlide3Visuals();
      startSlide4(false);
    }, 56000);
  }

  function initSanctificationVisibilityPause() {
    var section = document.getElementById('sciezka-uswiecenia');
    if (!section) return;
    if (typeof IntersectionObserver !== 'function') {
      section.classList.add('cc-in-view');
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        section.classList.toggle('cc-in-view', entries[i].isIntersecting);
      }
    }, { rootMargin: '0px', threshold: 0.05 });
    io.observe(section);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initHeroCascade();
      initMoreToggle();
      initSanctificationWidget();
      initSanctificationVisibilityPause();
    });
  } else {
    initHeroCascade();
    initMoreToggle();
    initSanctificationWidget();
    initSanctificationVisibilityPause();
  }
})();
