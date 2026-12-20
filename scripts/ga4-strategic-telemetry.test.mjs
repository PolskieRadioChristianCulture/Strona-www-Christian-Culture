import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function createTelemetrySandbox(pathname = '/', opts = {}) {
  const events = [];
  const listeners = {};
  const winListeners = {};
  const store = { ...(opts.localStorage || {}) };
  const sStore = { ...(opts.sessionStorage || {}) };

  class HTMLMediaElement {
    constructor() {
      this.src = '';
      this.currentSrc = '';
      this.muted = false;
      this.paused = true;
      this.duration = 120;
      this.currentTime = 0;
      this._listeners = {};
    }
    addEventListener(type, fn) { (this._listeners[type] = this._listeners[type] || []).push(fn); }
    play() { this.paused = false; return 'played'; }
    pause() { this.paused = true; }
  }
  class HTMLAudioElement extends HTMLMediaElement {}
  class HTMLVideoElement extends HTMLMediaElement {}

  const localStorage = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; }
  };
  const sessionStorage = {
    getItem: (k) => (k in sStore ? sStore[k] : null),
    setItem: (k, v) => { sStore[k] = String(v); },
    removeItem: (k) => { delete sStore[k]; }
  };

  const win = {
    gtag: (type, name, params) => events.push({ type, name, params }),
    HTMLMediaElement,
    HTMLAudioElement,
    HTMLVideoElement,
    addEventListener: (t, fn) => { (winListeners[t] = winListeners[t] || []).push(fn); }
  };

  const ctx = {
    window: win,
    HTMLMediaElement,
    HTMLAudioElement,
    HTMLVideoElement,
    URL,
    Date,
    Math,
    Number,
    String,
    Object,
    RegExp,
    Intl,
    WeakMap,
    localStorage,
    sessionStorage,
    location: {
      pathname,
      search: opts.search || '',
      hostname: 'polskieradio.cc',
      origin: 'https://polskieradio.cc',
      href: 'https://polskieradio.cc' + pathname
    },
    navigator: { userAgent: 'Mozilla/5.0', webdriver: false },
    document: {
      documentElement: { lang: opts.lang || 'pl', scrollHeight: 2000 },
      body: { scrollHeight: 2000 },
      addEventListener: (t, fn) => { (listeners[t] = listeners[t] || []).push(fn); },
      getElementById: () => null
    },
    setTimeout: (fn) => { fn(); return 1; },
    clearTimeout: () => {}
  };

  vm.runInNewContext(readFileSync('js/cc-analytics.js', 'utf8'), ctx);
  const clickLink = (href, id = '') => {
    const a = {
      getAttribute: () => href,
      href: href.startsWith('http') ? href : `https://polskieradio.cc${href}`,
      closest: (s) => (s === '[id]' ? (id ? { id } : null) : a)
    };
    listeners.click.forEach((fn) => fn({ target: { closest: (s) => (s === 'a[href]' ? a : null) } }));
  };
  const clickCopyAccount = (currency = 'PLN', id = 'copyAccountBtn') => {
    const btn = { id, dataset: { currency }, closest: () => null };
    listeners.click.forEach((fn) => fn({
      target: {
        closest: (s) => (s.includes('data-support-copy-account') ? btn : null)
      }
    }));
  };
  return { events, win, winListeners, clickLink, clickCopyAccount };
}

test('Domknięcie luk GA4: kluczowe powierzchnie mają G-Y4EFTVBPE3 i cc-analytics.js z zachowaniem zgody LUMINA', () => {
  const canonicalFiles = [
    'wiadomosc-z-nieba/index.html',
    'newsletter.html',
    'newsletter/index.html',
    'aplikacje/lumi-mess/index.html',
    'lumina-tablica.html',
    'lumina-tablica-light.html',
    'lumina-profile.html',
    'lumina-safety.html',
    'ZewOrionaTV24/index.html'
  ];
  for (const file of canonicalFiles) {
    const html = readFileSync(file, 'utf8');
    assert.ok(html.includes('G-Y4EFTVBPE3'), `${file}: brak G-Y4EFTVBPE3`);
    assert.ok(html.includes('/js/cc-analytics.js?v=20261026_1'), `${file}: brak cc-analytics.js`);
    assert.ok(html.includes("traffic_type:'internal'"), `${file}: brak filtra traffic_type:internal`);
  }

  for (const luminaFile of ['lumina-tablica.html', 'lumina-tablica-light.html', 'lumina-profile.html', 'lumina-safety.html']) {
    const html = readFileSync(luminaFile, 'utf8');
    const consentPos = html.indexOf("gtag('consent', 'default'");
    const g4Pos = html.indexOf('G-Y4EFTVBPE3');
    assert.ok(consentPos > 0 && g4Pos > consentPos, `${luminaFile}: consent default musi poprzedzać G-Y4EFTVBPE3`);
  }
});

test('ccTrack wzbogaca zdarzenia o service_group, ui_lang i polonia_hub oraz wykrywa .apk i support_method', () => {
  const cases = [
    ['/sba/studium/', 'sba_studium', 'pl', undefined],
    ['/ai/aplikacja', 'ai_dla_jezusa', 'pl', undefined],
    ['/pl-us/', 'polonia', 'pl', 'pl-us'],
    ['/en/', 'radio', 'en', undefined],
    ['/newsletter', 'ewangelizacja', 'pl', undefined],
    ['/wiadomosc-z-nieba/', 'ewangelizacja', 'pl', undefined],
    ['/ZewOrionaTV24/', 'tv_vod', 'pl', undefined]
  ];
  for (const [path, group, lang, hub] of cases) {
    const { events, win } = createTelemetrySandbox(path, { lang });
    win.ccTrack('custom_probe', { content_type: 'probe' });
    const p = events[events.length - 1].params;
    assert.equal(p.service_group, group, path);
    assert.equal(p.ui_lang, lang, path);
    assert.equal(p.polonia_hub, hub, path);
  }

  const apkBox = createTelemetrySandbox('/aplikacje/lumi-mess/');
  apkBox.clickLink('/aplikacje/lumi-mess/LUMI-MESS-1.1.1.apk', 'download');
  const apkEv = apkBox.events.find((e) => e.name === 'app_apk_download');
  assert.ok(apkEv, 'Kliknięcie linku .apk wyzwala app_apk_download');
  assert.equal(apkEv.params.app_name, 'lumi_mess');
  assert.equal(apkEv.params.app_platform, 'android');

  const supBox = createTelemetrySandbox('/wspieraj');
  supBox.clickLink('https://patronite.pl/osobowoscplus', 'supportHero');
  supBox.clickLink('https://revolut.me/christianculture', 'supportRevolut');
  supBox.clickCopyAccount('EUR', 'copyIbanBtn');
  assert.equal(supBox.events.filter((e) => e.name === 'donate_click')[0].params.support_method, 'patronite');
  assert.equal(supBox.events.filter((e) => e.name === 'donate_click')[1].params.support_method, 'revolut');
  assert.equal(supBox.events.find((e) => e.name === 'support_copy_account').params.support_method, 'bank_transfer');
});

test('RODO art. 9: ccTrack i trackBibleSearch wycinają surowe zapytania oraz dane wersetowe', () => {
  const { events, win } = createTelemetrySandbox('/mojabiblia');
  win.CCAnalyticsMC.trackBibleSearch('J 3:16', { translation: 'UBG' });
  win.CCAnalyticsMC.trackBibleSearch('G26', { translation: 'UBG' });
  win.CCAnalyticsMC.trackBibleSearch('miłość cierpliwa jest', { translation: 'UBG' });

  const bSearches = events.filter((e) => e.name === 'bible_search');
  assert.equal(bSearches.length, 3);
  assert.equal(bSearches[0].params.query_type, 'reference');
  assert.equal(bSearches[1].params.query_type, 'strong');
  assert.equal(bSearches[2].params.query_type, 'text');
  for (const ev of bSearches) {
    assert.ok(!('search_term' in ev.params));
    assert.ok(['1-3', '4-10', '11-30', '31+'].includes(ev.params.query_length));
  }

  win.ccTrack('bible_bookmark_add', {
    search_term: 'tajny tekst',
    query: 'sekret',
    prompt: 'mój prompt',
    verse_key: 'JHN_3_16',
    verse_ref: 'J 3:16',
    verse_text: 'Albowiem tak Bóg umiłował...',
    content_type: 'bookmark'
  });
  const bm = events[events.length - 1].params;
  assert.equal(bm.content_type, 'bookmark');
  for (const forbidden of ['search_term', 'query', 'prompt', 'verse_key', 'verse_ref', 'verse_text']) {
    assert.ok(!(forbidden in bm), `${forbidden} musi zostać usunięte przed GA4`);
  }
});

test('Kontrakty RODO-safe w /sba/studium, /sba, /ai, /newsletter oraz LUMI Messenger', () => {
  const studiumApp = readFileSync('sba/studium/app.js', 'utf8');
  assert.match(studiumApp, /STUDIO_PRIVATE_ANALYTICS_KEYS/);
  for (const ev of [
    'deep_study_start',
    'deep_study_stage_complete',
    'deep_study_stuck_help',
    'deep_study_mindmap_export',
    'deep_study_pdf_print',
    'deep_study_json_export',
    'deep_study_ai_handoff'
  ]) {
    assert.ok(studiumApp.includes(ev), `sba/studium/app.js: brak zdarzenia ${ev}`);
  }

  const sbaApp = readFileSync('sba/app.js', 'utf8');
  assert.match(sbaApp, /SBA_PRIVATE_ANALYTICS_KEYS/);

  const aiApp = readFileSync('ai/app.js', 'utf8');
  assert.match(aiApp, /service_group:\s*'ai_dla_jezusa'/);
  assert.match(aiApp, /ai_ecosystem_handoff/);
  assert.match(aiApp, /outKey === 'assistant_id'[\s\S]{0,180}'custom'/);

  for (const nlFile of ['newsletter.html', 'newsletter/index.html']) {
    const nl = readFileSync(nlFile, 'utf8');
    assert.ok(nl.includes("ccTrack('newsletter_signup_submit'"), `${nlFile}: brak newsletter_signup_submit`);
    assert.ok(nl.includes("ccTrack('newsletter_confirmed'"), `${nlFile}: brak newsletter_confirmed`);
    assert.ok(nl.includes("ccTrack('newsletter_unsubscribed'"), `${nlFile}: brak newsletter_unsubscribed`);
  }

  const chatJs = readFileSync('components/cc-global-chat-button.js', 'utf8');
  assert.ok(chatJs.includes("ccTrack('mess_message_sent'"), 'components/cc-global-chat-button.js: brak mess_message_sent');
});

test('Globalne śledzenie pobrań książek (PDF/EPUB), kliknięć książek, albumu prezentowego i wsparcia (/fundacja)', () => {
  const { events, clickLink } = createTelemetrySandbox('/sklep');
  clickLink('/assets/jak-sie-narobic-i-nie-zarobic.pdf', 'produkty-cyfrowe');
  clickLink('/assets/jak-sie-narobic-i-nie-zarobic.epub', 'produkty-cyfrowe');
  clickLink('/jak-sie-narobic-i-nie-zarobic', 'sklep-ksiazki');
  clickLink('https://drive.google.com/drive/folders/1GIUc1GlNmByFBDCmjmJN4PSukewnzYTc', 'prezent');
  clickLink('/fundacja', 'wsparcie-stopka');

  const pdfDl = events.find((e) => e.name === 'file_download' && e.params.file_extension === 'pdf');
  assert.ok(pdfDl, 'Brak zdarzenia file_download dla PDF');
  assert.equal(pdfDl.params.file_name, 'jak-sie-narobic-i-nie-zarobic.pdf');
  assert.equal(pdfDl.params.content_category, 'ksiazka');

  const epubBookDl = events.find((e) => e.name === 'book_download' && e.params.file_format === 'epub');
  assert.ok(epubBookDl, 'Brak zdarzenia book_download dla EPUB');
  assert.equal(epubBookDl.params.book_slug, 'jak-sie-narobic-i-nie-zarobic');

  const bookClick = events.find((e) => e.name === 'book_click');
  assert.ok(bookClick, 'Brak zdarzenia book_click dla strony książki');
  assert.equal(bookClick.params.book_slug, 'jak-sie-narobic-i-nie-zarobic');

  const giftDl = events.find((e) => e.name === 'gift_album_download');
  assert.ok(giftDl, 'Brak zdarzenia gift_album_download dla albumu na Google Drive');

  const fundacjaClick = events.find((e) => e.name === 'donate_click' && e.params.support_method === 'fundacja');
  assert.ok(fundacjaClick, 'Brak zdarzenia donate_click dla /fundacja');
});

test('Pobieranie aplikacji (APK, Google Play, Windows), instalacja PWA i użycie LUMI MESS (Android TWA / PWA)', () => {
  const hub = createTelemetrySandbox('/aplikacje/');
  hub.clickLink('/aplikacje/lumi-mess/LUMI-MESS-1.1.2.apk', 'download');
  hub.clickLink('/aplikacje/player/Player-Radio-CC-2.0.0.apk', 'btnInstallAndroid');
  hub.clickLink('https://play.google.com/store/apps/details?id=pl.cclite.app&hl=pl', 'hero');
  hub.clickLink('/aplikacje/wyszukiwarka-windows/CC-Wyszukiwarka-1.0.0.exe', 'winDl');

  const dls = hub.events.filter((e) => e.name === 'app_download_click');
  assert.equal(dls.length, 4, 'Wszystkie 4 kliknięcia pobierania muszą wywołać app_download_click');
  assert.equal(dls[0].params.app_name, 'lumi_mess');
  assert.equal(dls[0].params.app_version, '1.1.2');
  assert.equal(dls[0].params.download_channel, 'apk');
  assert.equal(dls[1].params.app_name, 'player_radio_cc');
  assert.equal(dls[1].params.app_version, '2.0.0');
  assert.equal(dls[2].params.app_name, 'cc_lite');
  assert.equal(dls[2].params.download_channel, 'google_play');
  assert.equal(dls[3].params.app_name, 'wyszukiwarka_windows');
  assert.equal(dls[3].params.app_platform, 'windows');

  // Instalacja PWA
  (hub.winListeners.beforeinstallprompt || []).forEach((fn) => fn({}));
  hub.win.CCAnalyticsMC.trackAppInstallOutcome('accepted', 'lumi_mess');
  (hub.winListeners.appinstalled || []).forEach((fn) => fn({}));
  assert.ok(hub.events.some((e) => e.name === 'pwa_install_prompt_available'));
  assert.ok(hub.events.some((e) => e.name === 'pwa_install_prompt_accepted' && e.params.app_name === 'lumi_mess'));
  assert.ok(hub.events.some((e) => e.name === 'pwa_app_installed'));

  // Otwarcie natywnej aplikacji Android LUMI MESS (TWA)
  const twa = createTelemetrySandbox('/mess', { search: '?room=public&source=lumi_android&app_v=6' });
  const appOpen = twa.events.find((e) => e.name === 'app_open_installed');
  const messOpen = twa.events.find((e) => e.name === 'lumi_mess_open');
  assert.ok(appOpen, 'Brak app_open_installed dla LUMI MESS Android TWA');
  assert.equal(appOpen.params.app_name, 'lumi_mess');
  assert.equal(appOpen.params.app_platform, 'android');
  assert.equal(appOpen.params.app_launch_mode, 'android_twa');
  assert.equal(appOpen.params.app_version, '6');
  assert.ok(messOpen, 'Brak lumi_mess_open dla LUMI MESS Android TWA');
  assert.equal(messOpen.params.room_type, 'public');
});
