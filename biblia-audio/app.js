/**
 * ============================================================================
 * Biblia Audio Christian Culture — Oficjalny Odtwarzacz EkoCC Premium (PL & EN)
 * Standard: ZERO COST, EBU R128 (-16 LUFS), Single Active Audio Player
 * ============================================================================
 */

const $ = (s) => document.querySelector(s);
const radioAudio = $('#radioAudio');
const chapterAudio = $('#chapterAudio');
const radioStatus = $('#radioStatus');
const partsContainer = $('#chapterParts');

// Cinema Modal Elements
const cinemaModal = $('#cinemaModal');
const cinemaVideo = $('#cinemaVideo');
const btnOpenCinema = $('#btnOpenCinema');
const closeCinemaModal = $('#closeCinemaModal');

// Custom Chapter Player Elements
const customPlayBtn = $('#customPlayBtn');
const skipBackBtn = $('#skipBackBtn');
const skipFwdBtn = $('#skipFwdBtn');
const seekSlider = $('#seekSlider');
const timeCurrent = $('#timeCurrent');
const timeTotal = $('#timeTotal');

const config = {
  supportUrl: 'https://polskieradio.cc/wspieramto',
  bibleReaderBaseUrl: 'https://polskieradio.cc/mojabiblia',
  globalPortalUrl: 'https://polskieradio.cc/Global/'
};

let activeLang = 'pl';
let catalog = [];
let selected = null;
let isSeeking = false;

const I18N = {
  pl: {
    pageTitle: 'Biblia Audio online za darmo — słuchaj Pisma Świętego po polsku | Christian Culture',
    skip: 'Przejdź bezpośrednio do biblioteki nagrań',
    navLinks: ['Podcast YouTube', 'Biblioteka', 'Radio na żywo', 'O Księdze Rodzaju', 'MojaBiblia ↗'],
    navSupport: '♡ Wesprzyj Misję',
    shareTop: 'Udostępnij',
    heroBadge: 'OFICJALNA BIBLIA AUDIO CHRISTIAN CULTURE',
    heroH1: 'Nie tylko czytaj.<br><span class="heroGoldGradient">Usłysz Słowo.</span>',
    heroLead: 'Biblia Audio online za\u00a0darmo: słuchaj Pisma Świętego po\u00a0polsku, rozdział po\u00a0rozdziale. Studyjna jakość radiowa EBU R128 (-16 LUFS), muzyka filmowa i\u00a0mistrzowska interpretacja lektorska.',
    heroStart: '▶ Rozpocij słuchanie'.replace('Rozpocij', 'Rozpocznij'),
    heroCinema: '🎬 Zobacz filmowe intro (16:9 • Dźwięk)',
    heroPills: ['🎙️ Standard EBU R128 (-16 LUFS)', '📻 Radio LIVE 24/7', '📖 Przekład UBG', '🕊️ 100% Bezpłatnie (ZERO COST)'],
    scrollDown: '↓ Odkryj bibliotekę',
    radioBadge: 'TRANSMISJA NA ŻYWO • 24/7',
    radioTitle: 'Radio Biblia Audio — Słowo Boże non-stop',
    radioDesc: 'Całodobowy strumień radiowy Biblia Audio Christian Culture. Słuchaj ciągłej lektury Pisma Świętego z pieczołowicie dobraną, majestatyczną oprawą muzyczną.',
    radioMeta: ['🎙️ Mastering: EBU R128 (-16 LUFS)', '📡 Jakość: 320 kbps HD'],
    radioPlay: '▶ Włącz radio na żywo',
    radioStop: 'Ⅱ Zatrzymaj radio',
    radioReady: 'Strumień gotowy do odsłuchu',
    radioPlaying: 'Radio gra na żywo (24/7)',
    radioStopped: 'Radio zatrzymane',
    radioErr: 'Nie udało się uruchomić strumienia. Spróbuj ponownie.',
    featureEyebrow: 'PIERWSZA KSIĘGA • POCZĄTEK WSZYSTKIEGO',
    featureTitle: 'Na początku Bóg stworzył niebo i ziemię…',
    featureDesc: 'Odkryj monumentalną opowieść o stworzeniu wszechświata, wolności człowieka, upadku i wiecznej Bożej obietnicy ratunku. Księga Rodzaju otwiera podróż przez całe Pismo Święte w mistrzowskiej interpretacji lektorskiej.',
    featureCta: 'Przejdź do rozdziałów 1–50 →',
    podcastEyebrow: 'OFICJALNY WIDEO-PODCAST YOUTUBE • SERIA STUDYJNA',
    podcastTitle: 'Księga Rodzaju — Oglądaj i słuchaj całej serii',
    podcastLead: 'Monumentalna opowieść o początkach świata i ludzkości w wersji filmowej. Oglądaj kolejne odcinki bezpośrednio na stronie lub w aplikacji YouTube.',
    podcastBadge: 'OFICJALNA PLAYLISTA WIDEO',
    podcastSubTitle: 'Księga Rodzaju | Biblia Audio Christian Culture',
    podcastBtnYt: '▶ Otwórz playlistę w YouTube ↗',
    podcastHref: 'https://www.youtube.com/playlist?list=PLcU_14pQp0SY',
    podcastBtnMp3: 'Odsłuchaj pliki studyjne MP3 ↓',
    libEyebrow: 'BIBLIOTEKA SŁUCHANIA NA ŻĄDANIE',
    libTitle: 'Wybierz rozdział',
    libDesc: 'Nowe nagrania studyjne publikujemy sukcesywnie, idąc kanonicznie przez całą Biblię. Pełna Księga Rodzaju (1–50) oraz kolejne rozdziały Księgi Wyjścia są już dostępne w jakości emisyjnej.',
    bookLabel: 'Księga:',
    searchLabel: 'Szukaj:',
    searchPlaceholder: 'Wpisz numer (np. 3) lub temat...',
    bookOptions: { genesis: 'Księga Rodzaju (Genesis)', exodus: 'Księga Wyjścia (Exodus)', leviticus: 'Księga Kapłańska (Leviticus)' },
    bookNames: { genesis: 'Księga Rodzaju', exodus: 'Księga Wyjścia', leviticus: 'Księga Kapłańska' },
    chapterWord: 'Rozdział',
    badgeReady: '▶ Gotowy',
    badgeSoon: 'W produkcji',
    nowPlayingEyebrow: 'TERAZ ODTWARZANE • JAKOŚĆ STUDYJNA -16 LUFS',
    statePublished: 'Nagranie studyjne EBU R128 (-16 LUFS) gotowe do emisji.',
    stateSoon: 'Ten rozdział jest obecnie w produkcji studyjnej Biblia Audio. Premiera wkrótce.',
    partsLabel: 'Wybierz część rozdziału:',
    readBtn: '📖 Czytaj w MojaBiblia ↗',
    readTitle: 'Otwórz tekst Pisma Świętego w MojaBiblia',
    shareChapter: '🔗 Udostępnij ten rozdział',
    supportEyebrow: 'WSPÓLNIE DLA EWANGELII • ZERO COST',
    supportTitle: 'Pomóż nieść Słowo Boże do każdego domu',
    supportDesc: 'Wszystkie nasze nagrania, radio 24/7 i narzędzia biblijne udostępniamy w 100% bezpłatnie dzięki wsparciu ludzi dobrej woli. Zostań Mecenasem produkcji kolejnych rozdziałów Biblii Audio oraz budowy Domu + Nowego Studia Radiowo-Telewizyjnego CC.',
    supportCta: '♡ WspieramTO — Dom + Studio CC',
    shareBottom: 'Podziel się Słowem',
    toastCopied: 'Link do nagrania został skopiowany do schowka!',
    catalogErr: 'Nie udało się wczytać katalogu nagrań. Odśwież stronę.',
    translationCode: 'UBG'
  },
  en: {
    pageTitle: 'Bible Audio Christian Culture (KJV) — Dramatic Audio Bible',
    skip: 'Skip directly to audio library',
    navLinks: ['YouTube Channel', 'Audio Library', 'Live Radio', 'About KJV Edition', 'Global Portal ↗'],
    navSupport: '♡ Support Mission',
    shareTop: 'Share',
    heroBadge: 'OFFICIAL ENGLISH AUDIO BIBLE • CHRISTIAN CULTURE',
    heroH1: "Don't Just Read.<br><span class=\"heroGoldGradient\">Hear the Word.</span>",
    heroLead: "God's Word, chapter by chapter in the timeless King James Version (KJV). Broadcast-grade EBU R128 (-16 LUFS) studio mastering, cinematic underscore, and dramatic multi-voice narration.",
    heroStart: '▶ Start Listening',
    heroCinema: '🎬 Watch Cinema Intro (16:9)',
    heroPills: ['🎙️ Studio EBU R128 (-16 LUFS)', '📻 Global Radio 24/7', '📖 King James Version (KJV)', '🕊️ 100% Free & Ad-Free'],
    scrollDown: '↓ Explore Library',
    radioBadge: 'LIVE STREAM • 24/7',
    radioTitle: 'Bible Audio Radio — The Word Non-Stop',
    radioDesc: 'Continuous 24/7 Scripture broadcast from Christian Culture. Experience the Bible read with reverence and majestic ambient music.',
    radioMeta: ['🎙️ Mastering: EBU R128 (-16 LUFS)', '🌍 Portal: polskieradio.cc/Global'],
    radioPlay: '▶ Play Live Radio',
    radioStop: 'Ⅱ Pause Radio',
    radioReady: 'Stream ready to listen',
    radioPlaying: 'Live radio playing (24/7)',
    radioStopped: 'Radio paused',
    radioErr: 'Could not start stream. Please try again.',
    featureEyebrow: 'ENGLISH KJV SERIES • GENESIS TO REVELATION',
    featureTitle: 'In the beginning God created the heaven and the earth…',
    featureDesc: 'Experience the monumental story of Creation, redemption, and eternal promise chapter by chapter in faithful 1769 King James Version wording — crafted for peaceful daily listening and global outreach.',
    featureCta: 'Browse English Chapters →',
    podcastEyebrow: 'OFFICIAL YOUTUBE CHANNEL • ENGLISH V7 SERIES',
    podcastTitle: 'Bible Audio English — @bibleaudiochristianculture',
    podcastLead: 'Watch full 4K chapter releases and daily Shorts directly on our official English YouTube channel or stream ad-free studio MP3 audio below.',
    podcastBadge: 'OFFICIAL ENGLISH CHANNEL',
    podcastSubTitle: 'Bible Audio Christian Culture | English KJV Series',
    podcastBtnYt: '▶ Open @bibleaudiochristianculture ↗',
    podcastHref: 'https://www.youtube.com/@bibleaudiochristianculture',
    podcastBtnMp3: 'Listen to Studio MP3s ↓',
    libEyebrow: 'ON-DEMAND KJV AUDIO LIBRARY',
    libTitle: 'Choose a Chapter',
    libDesc: 'New English studio chapters (KJV) are produced daily alongside our Global Biblia radio feed, progressing canonically chapter by chapter.',
    bookLabel: 'Book:',
    searchLabel: 'Search:',
    searchPlaceholder: 'Chapter number (e.g. 1) or title...',
    bookOptions: { genesis: 'Genesis (KJV)', exodus: 'Exodus (KJV)', leviticus: 'Leviticus (KJV)' },
    bookNames: { genesis: 'Genesis', exodus: 'Exodus', leviticus: 'Leviticus' },
    chapterWord: 'Chapter',
    badgeReady: '▶ Available',
    badgeSoon: 'Coming Soon',
    nowPlayingEyebrow: 'NOW PLAYING • KJV STUDIO MASTER -16 LUFS',
    statePublished: 'Studio EBU R128 (-16 LUFS) recording ready to play.',
    stateSoon: 'This English chapter is queued for daily V7 studio production. Coming soon.',
    partsLabel: 'Select chapter recording:',
    readBtn: '🌍 Open Global Biblia Portal ↗',
    readTitle: 'Open Christian Culture Global Portal',
    shareChapter: '🔗 Share this chapter',
    supportEyebrow: 'TOGETHER FOR THE GOSPEL • ZERO COST',
    supportTitle: "Help Carry God's Word to Every Nation",
    supportDesc: 'All Bible Audio chapters, 24/7 Christian radio streams, and study tools are 100% free and ad-free thanks to generous supporters.',
    supportCta: '♡ Support Christian Culture Global',
    shareBottom: 'Share the Word',
    toastCopied: 'Chapter link copied to clipboard!',
    catalogErr: 'Could not load audio catalog. Please refresh the page.',
    translationCode: 'KJV'
  }
};

function t() {
  return I18N[activeLang] || I18N.pl;
}

function detectInitialLang() {
  const qLang = new URLSearchParams(window.location.search).get('lang');
  if (qLang === 'en' || qLang === 'pl') return qLang;
  try {
    const saved = localStorage.getItem('cc_biblia_audio_lang');
    if (saved === 'en' || saved === 'pl') return saved;
  } catch {}
  return 'pl';
}

function formatTime(sec) {
  if (!sec || isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

const BOOK_CODES = {
  genesis: 'GEN',
  exodus: 'EXO',
  leviticus: 'LEV'
};

function getBookName(bookKey) {
  return t().bookNames[bookKey] || (activeLang === 'en' ? 'Genesis' : 'Księga Rodzaju');
}

function applyLocalization() {
  const L = t();
  document.documentElement.lang = activeLang;
  document.documentElement.dataset.baLang = activeLang;
  document.title = L.pageTitle;

  const langBtnPl = $('#langBtnPl');
  const langBtnEn = $('#langBtnEn');
  if (langBtnPl) {
    langBtnPl.classList.toggle('active', activeLang === 'pl');
    langBtnPl.setAttribute('aria-pressed', activeLang === 'pl' ? 'true' : 'false');
  }
  if (langBtnEn) {
    langBtnEn.classList.toggle('active', activeLang === 'en');
    langBtnEn.setAttribute('aria-pressed', activeLang === 'en' ? 'true' : 'false');
  }

  const skipEl = $('.skip');
  if (skipEl) skipEl.textContent = L.skip;

  const navAnchors = document.querySelectorAll('.navLinks a');
  L.navLinks.forEach((txt, idx) => {
    if (navAnchors[idx]) {
      navAnchors[idx].textContent = txt;
      if (idx === 4) {
        navAnchors[idx].href = activeLang === 'en' ? '/Global/' : '/mojabiblia';
      }
    }
  });
  const navSup = $('#navSupportBtn');
  if (navSup) navSup.textContent = L.navSupport;
  const shareTop = $('#shareTop');
  if (shareTop) shareTop.textContent = L.shareTop;

  const heroBadge = $('.heroBadge');
  if (heroBadge) heroBadge.innerHTML = `<span class="heroBadgeDot"></span> ${L.heroBadge}`;
  const heroH1 = $('.heroContent h1');
  if (heroH1) heroH1.innerHTML = L.heroH1;
  const heroLead = $('.heroContent .lead');
  if (heroLead) heroLead.textContent = L.heroLead;
  const heroStart = $('.heroContent .actions .btnPrimary');
  if (heroStart) heroStart.textContent = L.heroStart;
  if (btnOpenCinema) btnOpenCinema.textContent = L.heroCinema;
  const pills = document.querySelectorAll('.heroPills .heroPill');
  L.heroPills.forEach((txt, i) => { if (pills[i]) pills[i].textContent = txt; });
  const scrollDown = $('.scrollDown');
  if (scrollDown) scrollDown.textContent = L.scrollDown;

  const radioBadge = $('.radioLiveBadge');
  if (radioBadge) radioBadge.innerHTML = `<span class="radioLiveDot"></span> ${L.radioBadge}`;
  const radioH2 = $('.radioInfo h2');
  if (radioH2) radioH2.textContent = L.radioTitle;
  const radioP = $('.radioInfo p');
  if (radioP) radioP.textContent = L.radioDesc;
  const radioSpans = document.querySelectorAll('.radioMeta span');
  L.radioMeta.forEach((txt, i) => { if (radioSpans[i]) radioSpans[i].textContent = txt; });
  const radioToggleBtn = $('#radioToggle');
  if (radioToggleBtn && radioAudio.paused) radioToggleBtn.textContent = L.radioPlay;
  if (radioStatus && radioAudio.paused) radioStatus.textContent = L.radioReady;

  const fEye = $('.featureText .eyebrow');
  if (fEye) fEye.textContent = L.featureEyebrow;
  const fH2 = $('.featureText h2');
  if (fH2) fH2.textContent = L.featureTitle;
  const fP = $('.featureText > p:not(.eyebrow)');
  if (fP) fP.textContent = L.featureDesc;
  const fCta = $('.featureText .btnPrimary');
  if (fCta) fCta.textContent = L.featureCta;

  const pEye = $('.podcastHeader .eyebrow');
  if (pEye) pEye.textContent = L.podcastEyebrow;
  const pH2 = $('.podcastHeader h2');
  if (pH2) pH2.textContent = L.podcastTitle;
  const pLead = $('.podcastLead');
  if (pLead) pLead.textContent = L.podcastLead;
  const pBadge = $('.podcastBadge');
  if (pBadge) pBadge.textContent = L.podcastBadge;
  const pTitle = $('.podcastTitle');
  if (pTitle) pTitle.textContent = L.podcastSubTitle;
  const pBtnYt = $('.podcastButtons .btnPrimary');
  if (pBtnYt) {
    pBtnYt.textContent = L.podcastBtnYt;
    pBtnYt.href = L.podcastHref;
  }
  const pBtnMp3 = $('.podcastButtons .btnOutline');
  if (pBtnMp3) pBtnMp3.textContent = L.podcastBtnMp3;

  const embedWrap = $('.podcastEmbedWrapper');
  if (embedWrap) {
    if (activeLang === 'en') {
      embedWrap.innerHTML = `<a class="enPodcastShowcase" href="https://www.youtube.com/@bibleaudiochristianculture" target="_blank" rel="noopener" aria-label="Open Bible Audio Christian Culture English YouTube Channel"></a>`;
    } else if (!embedWrap.querySelector('iframe')) {
      embedWrap.innerHTML = `<iframe src="https://www.youtube.com/embed/videoseries?si=lkbgrD1idyNODbq1&amp;list=PLcU_14pQp0SY" title="Księga Rodzaju | Biblia Audio Christian Culture" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>`;
    }
  }

  const libEye = $('.libraryContainer > .eyebrow');
  if (libEye) libEye.textContent = L.libEyebrow;
  const libH2 = $('.libraryContainer > h2');
  if (libH2) libH2.textContent = L.libTitle;
  const libP = $('.libraryContainer > p:not(.eyebrow)');
  if (libP) libP.textContent = L.libDesc;

  const lblBook = $('label[for="book"]');
  if (lblBook) lblBook.textContent = L.bookLabel;
  const lblSearch = $('label[for="search"]');
  if (lblSearch) lblSearch.textContent = L.searchLabel;
  const searchEl = $('#search');
  if (searchEl) searchEl.placeholder = L.searchPlaceholder;
  const bookSel = $('#book');
  if (bookSel) {
    [...bookSel.options].forEach((opt) => {
      if (L.bookOptions[opt.value]) opt.textContent = L.bookOptions[opt.value];
    });
  }

  const cpEye = $('.chapterPanelHeader .eyebrow');
  if (cpEye) cpEye.textContent = L.nowPlayingEyebrow;
  const rBtn = $('#readBtn');
  if (rBtn) rBtn.textContent = L.readBtn;
  const sChap = $('#shareChapter');
  if (sChap) sChap.textContent = L.shareChapter;

  const supEye = $('.supportContent .eyebrow');
  if (supEye) supEye.textContent = L.supportEyebrow;
  const supH2 = $('.supportContent h2');
  if (supH2) supH2.textContent = L.supportTitle;
  const supP = $('.supportContent > p:not(.eyebrow)');
  if (supP) supP.textContent = L.supportDesc;
  const supLink = $('#supportLink');
  if (supLink) supLink.textContent = L.supportCta;
  const shBot = $('#shareBottom');
  if (shBot) shBot.textContent = L.shareBottom;
}

async function loadCatalogForLang(lang) {
  activeLang = lang === 'en' ? 'en' : 'pl';
  try { localStorage.setItem('cc_biblia_audio_lang', activeLang); } catch {}
  applyLocalization();

  const url = activeLang === 'en' ? '/biblia-audio/data/catalog-en.json' : '/biblia-audio/data/catalog.json';
  const res = await fetch(url);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  catalog = await res.json();

  const bookSelect = $('#book');
  const paramId = new URLSearchParams(window.location.search).get('chapter');
  const matchedParam = paramId ? catalog.find((x) => x.id === paramId) : null;
  if (bookSelect && matchedParam?.book) {
    bookSelect.value = matchedParam.book;
  }

  renderChapters();

  if (matchedParam) {
    chooseChapter(matchedParam.id);
  } else {
    const firstPublished = catalog.find((x) => x.status === 'published');
    chooseChapter((firstPublished || catalog[0] || { id: 'genesis-1' }).id);
  }
}

async function init() {
  try {
    await loadCatalogForLang(detectInitialLang());
  } catch (err) {
    const ch = $('#chapters');
    if (ch) ch.textContent = t().catalogErr;
    console.error('[Biblia Audio] Catalog init error:', err);
  }
}

function renderChapters() {
  const L = t();
  const searchInput = $('#search');
  const query = searchInput ? searchInput.value.toLocaleLowerCase(activeLang).trim() : '';
  const bookSelect = $('#book');
  const activeBook = bookSelect ? bookSelect.value : 'genesis';
  const container = $('#chapters');
  if (!container) return;
  container.replaceChildren();

  const filtered = catalog.filter((item) => {
    const hay = `${item.chapter} ${item.description}`.toLocaleLowerCase(activeLang);
    return item.book === activeBook && hay.includes(query);
  });

  filtered.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isAct = selected?.id === item.id;
    btn.className = 'chapter' + (isAct ? ' active' : '') + (item.status === 'published' ? ' has-audio' : ' in-prod');
    btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');

    const badgeText = item.status === 'published' ? L.badgeReady : L.badgeSoon;
    btn.innerHTML = `
      <div class="chapterHeader">
        <strong>${L.chapterWord} ${item.chapter}</strong>
        <span class="badge ${item.status === 'published' ? 'badge-live' : 'badge-soon'}">${badgeText}</span>
      </div>
      <small>${item.description}</small>
    `;

    btn.onclick = () => chooseChapter(item.id);
    container.append(btn);
  });
}

function chooseChapter(id) {
  const L = t();
  const item = catalog.find((x) => x.id === id);
  if (!item) return;

  selected = item;
  const bookSelect = $('#book');
  if (bookSelect && item.book && bookSelect.value !== item.book) {
    bookSelect.value = item.book;
  }
  if (chapterAudio) {
    chapterAudio.dataset.bookCode = BOOK_CODES[item.book] || (item.book ? String(item.book).toUpperCase().slice(0, 6) : 'GEN');
    chapterAudio.dataset.chapterNumber = String(item.chapter || 1);
    chapterAudio.dataset.translation = L.translationCode;
  }
  $('#chapterTitle').textContent = `${getBookName(item.book)} — ${L.chapterWord} ${item.chapter}`;
  $('#chapterDescription').textContent = item.description;

  pauseRadio();

  chapterAudio.pause();
  chapterAudio.removeAttribute('src');
  updateCustomPlayerUI(false, 0, 0);

  if (partsContainer) {
    partsContainer.innerHTML = '';
  }

  const customPlayerBar = $('#customPlayerBar');

  if (item.status === 'published') {
    $('#chapterState').textContent = L.statePublished;
    $('#chapterState').className = 'status-published';

    if (item.audioParts && item.audioParts.length > 0) {
      renderAudioParts(item.audioParts);
      setAudioSource(item.audioParts[0].url);
    } else if (item.audioUrl) {
      if (partsContainer) partsContainer.hidden = true;
      setAudioSource(item.audioUrl);
    }
    if (customPlayerBar) customPlayerBar.hidden = false;
  } else {
    $('#chapterState').textContent = L.stateSoon;
    $('#chapterState').className = 'status-soon';
    if (customPlayerBar) customPlayerBar.hidden = true;
    if (partsContainer) partsContainer.hidden = true;
  }

  const targetReadUrl = activeLang === 'en' ? (item.textUrl || config.globalPortalUrl) : item.textUrl;
  $('#readBtn').disabled = !targetReadUrl;
  $('#readBtn').title = L.readTitle;

  if (window.history && window.history.replaceState) {
    const langParam = activeLang === 'en' ? 'lang=en&' : '';
    const newUrl = `?${langParam}chapter=${encodeURIComponent(item.id)}#biblioteka`;
    window.history.replaceState({}, '', newUrl);
  }

  renderChapters();
}

function renderAudioParts(parts) {
  if (!partsContainer) return;
  partsContainer.hidden = false;
  partsContainer.innerHTML = `<span class="partsLabel">${t().partsLabel}</span>`;

  const btnGroup = document.createElement('div');
  btnGroup.className = 'partsButtons';

  parts.forEach((p, idx) => {
    const pBtn = document.createElement('button');
    pBtn.type = 'button';
    pBtn.className = 'partBtn' + (idx === 0 ? ' active' : '');
    pBtn.textContent = p.name;
    pBtn.onclick = () => {
      btnGroup.querySelectorAll('.partBtn').forEach((b) => b.classList.remove('active'));
      pBtn.classList.add('active');
      setAudioSource(p.url, true);
    };
    btnGroup.appendChild(pBtn);
  });

  partsContainer.appendChild(btnGroup);
}

function setAudioSource(url, autoPlay = false) {
  chapterAudio.pause();
  chapterAudio.src = url;
  chapterAudio.load();
  updateCustomPlayerUI(false, 0, 0);

  if (autoPlay) {
    pauseRadio();
    chapterAudio.play().catch(() => {});
  }
}

function pauseRadio() {
  if (!radioAudio.paused) {
    radioAudio.pause();
    const btn = $('#radioToggle');
    if (btn) {
      btn.textContent = t().radioPlay;
      btn.setAttribute('aria-pressed', 'false');
    }
    if (radioStatus) radioStatus.textContent = t().radioStopped;
  }
}

function updateCustomPlayerUI(isPlaying, current, total) {
  if (customPlayBtn) {
    customPlayBtn.classList.toggle('is-playing', !!isPlaying);
    customPlayBtn.setAttribute('aria-label', isPlaying ? (activeLang === 'en' ? 'Pause' : 'Zatrzymaj') : (activeLang === 'en' ? 'Play' : 'Odtwórz'));
  }
  if (!isSeeking && seekSlider) {
    seekSlider.value = total > 0 ? (current / total) * 100 : 0;
  }
  if (timeCurrent) timeCurrent.textContent = formatTime(current);
  if (timeTotal) timeTotal.textContent = formatTime(total);
}

if (customPlayBtn) {
  customPlayBtn.addEventListener('click', () => {
    if (!chapterAudio.src) return;
    if (chapterAudio.paused) {
      pauseRadio();
      closeCinemaIntro();
      chapterAudio.play().catch((e) => console.warn('Play error:', e));
    } else {
      chapterAudio.pause();
    }
  });
}

if (skipBackBtn) {
  skipBackBtn.addEventListener('click', () => {
    if (chapterAudio.src) chapterAudio.currentTime = Math.max(0, chapterAudio.currentTime - 15);
  });
}

if (skipFwdBtn) {
  skipFwdBtn.addEventListener('click', () => {
    if (chapterAudio.src) {
      const max = chapterAudio.duration || 0;
      chapterAudio.currentTime = Math.min(max, chapterAudio.currentTime + 15);
    }
  });
}

if (seekSlider) {
  seekSlider.addEventListener('input', () => {
    isSeeking = true;
    if (chapterAudio.duration) {
      const targetTime = (seekSlider.value / 100) * chapterAudio.duration;
      if (timeCurrent) timeCurrent.textContent = formatTime(targetTime);
    }
  });
  seekSlider.addEventListener('change', () => {
    if (chapterAudio.duration) chapterAudio.currentTime = (seekSlider.value / 100) * chapterAudio.duration;
    isSeeking = false;
  });
}

chapterAudio.addEventListener('play', () => {
  pauseRadio();
  closeCinemaIntro();
  updateCustomPlayerUI(true, chapterAudio.currentTime, chapterAudio.duration);
});
chapterAudio.addEventListener('pause', () => updateCustomPlayerUI(false, chapterAudio.currentTime, chapterAudio.duration));
chapterAudio.addEventListener('timeupdate', () => {
  if (!isSeeking) updateCustomPlayerUI(!chapterAudio.paused, chapterAudio.currentTime, chapterAudio.duration);
});
chapterAudio.addEventListener('loadedmetadata', () => updateCustomPlayerUI(!chapterAudio.paused, chapterAudio.currentTime, chapterAudio.duration));
chapterAudio.addEventListener('ended', () => updateCustomPlayerUI(false, 0, chapterAudio.duration));

const radioToggleBtn = $('#radioToggle');
if (radioToggleBtn) {
  radioToggleBtn.addEventListener('click', async () => {
    if (!radioAudio.paused) {
      pauseRadio();
      return;
    }
    chapterAudio.pause();
    closeCinemaIntro();
    try {
      await radioAudio.play();
      radioToggleBtn.textContent = t().radioStop;
      radioToggleBtn.setAttribute('aria-pressed', 'true');
      if (radioStatus) radioStatus.textContent = t().radioPlaying;
    } catch (err) {
      if (radioStatus) radioStatus.textContent = t().radioErr;
      console.error('[Radio LIVE] Error:', err);
    }
  });
}

function openCinemaIntro() {
  pauseRadio();
  chapterAudio.pause();
  if (cinemaModal) {
    cinemaModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  if (cinemaVideo) {
    cinemaVideo.currentTime = 0;
    cinemaVideo.muted = false;
    cinemaVideo.play().catch((err) => console.warn('[Biblia Audio] Cinema play autoplay notice:', err));
  }
}

function closeCinemaIntro() {
  if (cinemaVideo) {
    cinemaVideo.pause();
    cinemaVideo.currentTime = 0;
  }
  if (cinemaModal) {
    cinemaModal.hidden = true;
    document.body.style.overflow = '';
  }
}

if (btnOpenCinema) btnOpenCinema.addEventListener('click', openCinemaIntro);
if (closeCinemaModal) closeCinemaModal.addEventListener('click', closeCinemaIntro);
if (cinemaVideo) cinemaVideo.addEventListener('ended', closeCinemaIntro);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && cinemaModal && !cinemaModal.hidden) closeCinemaIntro();
});

const searchInput = $('#search');
if (searchInput) searchInput.addEventListener('input', renderChapters);

const bookSelectEl = $('#book');
if (bookSelectEl) {
  bookSelectEl.addEventListener('change', () => {
    renderChapters();
    const firstInBook = catalog.find((x) => x.book === bookSelectEl.value);
    if (firstInBook) chooseChapter(firstInBook.id);
  });
}

const langBtnPl = $('#langBtnPl');
const langBtnEn = $('#langBtnEn');
if (langBtnPl) langBtnPl.addEventListener('click', () => { if (activeLang !== 'pl') loadCatalogForLang('pl'); });
if (langBtnEn) langBtnEn.addEventListener('click', () => { if (activeLang !== 'en') loadCatalogForLang('en'); });

const readBtn = $('#readBtn');
if (readBtn) {
  readBtn.onclick = () => {
    const dest = activeLang === 'en' ? (selected?.textUrl || config.globalPortalUrl) : selected?.textUrl;
    if (dest) window.open(dest, '_blank', 'noopener,noreferrer');
  };
}

async function shareUrl(url, title) {
  if (navigator.share) {
    try {
      await navigator.share({ title, url });
    } catch (err) {
      if (err.name !== 'AbortError') console.error(err);
    }
  } else if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(url);
      showToast(t().toastCopied);
    } catch {
      window.prompt('Link:', url);
    }
  } else {
    window.prompt('Link:', url);
  }
}

function showToast(msg) {
  let toast = $('#ccAudioToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'ccAudioToast';
    toast.className = 'audioToast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('visible');
  setTimeout(() => toast.classList.remove('visible'), 3200);
}

for (const id of ['shareTop', 'shareBottom']) {
  const el = $('#' + id);
  if (el) {
    el.onclick = () => {
      const shareBase = activeLang === 'en' ? 'https://polskieradio.cc/biblia-audio?lang=en' : 'https://polskieradio.cc/biblia-audio';
      shareUrl(shareBase, t().pageTitle);
    };
  }
}

const shareChapterBtn = $('#shareChapter');
if (shareChapterBtn) {
  shareChapterBtn.onclick = () => {
    const shareTitle = selected
      ? `${getBookName(selected.book)} ${selected.chapter} — ${t().pageTitle}`
      : t().pageTitle;
    shareUrl(window.location.href, shareTitle);
  };
}

const supportLink = $('#supportLink');
if (supportLink && config.supportUrl) {
  supportLink.href = config.supportUrl;
}

init();
