import {
  MONTH_NAMES_PL,
  WEEKDAY_SHORT_SUN_FIRST,
  HABIT_LABELS,
  getMonthlyReflectionQuestions,
  isJanuary2027,
  getDaysInMonth2027,
  getMonthFirstWeekdaySunFirst,
  formatOrganizerDate,
  parseOrganizerDate,
  getDateFromDayIndex2027,
  getDailyBiblePlanSlice,
  getSabbathNotice,
  getWarsawClockInfo
} from './organizer-plan.js';
import { ECOSYSTEM_QR_ITEMS, createQrMatrix } from './organizer-qr.js';

const LOCAL_DAY_PREFIX = 'cc-organizer-2027:day:';
const LOCAL_MONTH_PREFIX = 'cc-organizer-2027:month:';
const LOCAL_GOALS_KEY = 'cc-organizer-2027:goals';
const LOCAL_PREF_KEY = 'cc-organizer-2027:prefs';
const RADIO_LIVE_STREAM_URL = 'https://stream.zeno.fm/vz96pvl3pnktv';

const TILE_CATALOG = Object.freeze([
  {
    id: 'rules',
    icon: '🧭',
    title: 'Zasady ogólne',
    descKobieta: 'Rytm dnia, szabat, panele boczne i dostęp całoroczny.',
    descMezczyzna: 'Zasady działania, plan tygodnia, szabat i nawigacja.',
    dayGated: false
  },
  {
    id: 'devotion',
    icon: '🕊️',
    title: 'Z Biblią za pan brat',
    descKobieta: 'Dzisiejsze rozważanie i osobiste wnioski dla serca.',
    descMezczyzna: 'Dzisiejsze rozważanie i konkretne wnioski do wdrożenia.',
    dayGated: true
  },
  {
    id: 'biblePlan',
    icon: '📖',
    title: 'Roczny plan 66 ksiąg',
    descKobieta: '1189 rozdziałów w 365 dni + MojaBiblia i Biblia Audio.',
    descMezczyzna: '1189 rozdziałów w 365 dni + MojaBiblia i Biblia Audio.',
    dayGated: false
  },
  {
    id: 'prayer',
    icon: '🙏',
    title: 'Modlitwa i wdzięczność',
    descKobieta: 'Serce dziękczynne i osoby powierzone opiece Boga.',
    descMezczyzna: 'Modlitwa wartownika oraz wdzięczność za dary dnia.',
    dayGated: true
  },
  {
    id: 'tasksHabits',
    icon: '✅',
    title: 'Priorytety i 6 nawyków',
    descKobieta: 'Trzy ważne kroki dnia oraz sześć codziennych nawyków.',
    descMezczyzna: 'Trzy kluczowe zadania oraz sześć nawyków dyscypliny.',
    dayGated: true
  },
  {
    id: 'lifeEvening',
    icon: '🌿',
    title: 'Rodzina, służba i wieczór',
    descKobieta: 'Troska o bliskich, miłość w domu, finanse i podsumowanie.',
    descMezczyzna: 'Odpowiedzialność za dom, pracę, służbę i bilans dnia.',
    dayGated: true
  },
  {
    id: 'monthPlan',
    icon: '🗓️',
    title: 'Plan i refleksja miesiąca',
    descKobieta: 'Cele miesiąca, modlitwa oraz 5 pytań na zakończenie.',
    descMezczyzna: 'Cele operacyjne miesiąca, służba oraz podsumowanie.',
    dayGated: true
  },
  {
    id: 'goals',
    icon: '✨',
    title: 'Cele roczne 2027',
    descKobieta: 'Sześć filarów wzrostu duchowego, relacji i wdzięczności.',
    descMezczyzna: 'Sześć filarów kierunku na cały 2027 rok.',
    dayGated: false
  },
  {
    id: 'yearCal',
    icon: '📅',
    title: 'Kalendarz 2027 (365 dni)',
    descKobieta: 'Przejrzysty widok wszystkich 12 miesięcy od Nd do So.',
    descMezczyzna: 'Pełny podgląd 12 miesięcy 2027 od Nd do So.',
    dayGated: false
  },
  {
    id: 'printQr',
    icon: '🖨️',
    title: 'Edycja A5 do druku & QR',
    descKobieta: 'PDF stycznia (40 str.), cały rok (396 str.) i 10 kodów QR.',
    descMezczyzna: 'PDF stycznia (40 str.), cały rok (396 str.) i 10 kodów QR.',
    dayGated: false
  },
  {
    id: 'radio',
    icon: '📻',
    title: 'Radio Christian Culture 24/7',
    descKobieta: 'Muzyka i Słowo na żywo w oficjalnym odtwarzaczu.',
    descMezczyzna: 'Sygnał na żywo: Polskie Radio CC, Biblia Audio i CC Lite.',
    dayGated: false
  },
  {
    id: 'ecosystem',
    icon: '🌐',
    title: 'Ekosystem, prywatność i wsparcie',
    descKobieta: 'LUMI MESS, eksport notatek, usuwanie danych i mecenat.',
    descMezczyzna: 'Narzędzia CC, eksport/usunięcie danych i mecenat misji.',
    dayGated: false
  }
]);

const BOOK_SHORT_TABS = Object.freeze({
  rules: 'Start',
  devotion: 'Słowo',
  biblePlan: 'Biblia 66',
  prayer: 'Modlitwa',
  tasksHabits: 'Priorytety',
  lifeEvening: 'Życie',
  monthPlan: 'Miesiąc',
  goals: 'Cele 2027',
  yearCal: 'Rok 2027',
  printQr: 'Druk A5',
  radio: 'Radio',
  ecosystem: 'Ekosystem'
});

const state = {
  monthIndex: 0,
  day: 1,
  activeTileId: 'rules', // Domyślnie Strona 1 (Zasady ogólne) w poziomym organizerze
  programmaticScrollUntil: 0,
  scrollSyncTimer: null,
  prefs: {
    edition: 'kobieta',
    theme: 'light',
    motion: 'auto',
    onboardingDone: false
  },
  auth: {
    authenticated: false,
    uid: null,
    name: '',
    email: '',
    hasYearAccess: false,
    tier: 'anonymous',
    revoked: false,
    expired: false,
    csrfToken: '',
    idToken: ''
  },
  monthEntriesMap: new Map(),
  currentDayEntry: null,
  currentDayEditable: true,
  currentDayReadOnlyHistory: false,
  currentMonthly: null,
  annualGoals: null,
  importDismissed: false,
  drawerReturnFocusEl: null,
  saveTimerDay: null,
  saveTimerMonth: null,
  saveTimerGoals: null
};

const el = (id) => document.getElementById(id);

function trackOrganizerEvent(eventName, params = {}) {
  try {
    if (typeof window.ccTrack === 'function') {
      window.ccTrack(eventName, {
        content_type: 'organizer',
        organizer_edition: state?.prefs?.edition === 'mezczyzna' ? 'mezczyzna' : 'kobieta',
        ...params
      });
    }
  } catch {}
}

function readStorageJson(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorageJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function listLocalJanuaryEntries() {
  const out = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith(LOCAL_DAY_PREFIX)) continue;
      const dateStr = k.slice(LOCAL_DAY_PREFIX.length);
      if (!isJanuary2027(dateStr)) continue;
      const val = readStorageJson(k);
      if (val && typeof val === 'object') out.push({ entryDate: dateStr, ...val });
    }
  } catch {}
  return out.sort((a, b) => a.entryDate.localeCompare(b.entryDate));
}

function currentDateStr() {
  return formatOrganizerDate(state.monthIndex + 1, state.day);
}

function currentMonthKey() {
  return `2027-${String(state.monthIndex + 1).padStart(2, '0')}`;
}

function canEditMonthIndex(monthIdx) {
  return monthIdx === 0 || state.auth.hasYearAccess;
}

async function resolveFirebaseIdToken() {
  if (typeof window.__CC_ORGANIZER_TEST_TOKEN === 'string' && window.__CC_ORGANIZER_TEST_TOKEN) {
    return window.__CC_ORGANIZER_TEST_TOKEN;
  }
  try {
    const ldb = window.LuminaDB;
    if (ldb?.auth?.currentUser && typeof ldb.auth.currentUser.getIdToken === 'function') {
      const tok = await ldb.auth.currentUser.getIdToken();
      if (tok) return tok;
    }
  } catch {}
  if (!readStorageJson('cc_lumina_identity_v1', null)) return '';
  try {
    const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(''), 2000));
    const loadPromise = import('/lumina-db.js').then(async (mod) => {
      if (mod?.auth?.currentUser && typeof mod.auth.currentUser.getIdToken === 'function') {
        return (await mod.auth.currentUser.getIdToken()) || '';
      }
      return '';
    });
    return await Promise.race([loadPromise, timeoutPromise]);
  } catch {}
  return '';
}

async function apiFetch(path, options = {}) {
  const token = state.auth.idToken || (await resolveFirebaseIdToken());
  if (token) state.auth.idToken = token;
  const headers = new Headers(options.headers || {});
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (options.method && options.method !== 'GET' && options.method !== 'HEAD') {
    if (!headers.has('Content-Type') && options.body) {
      headers.set('Content-Type', 'application/json; charset=utf-8');
    }
    if (state.auth.csrfToken) {
      headers.set('X-CC-CSRF', state.auth.csrfToken);
    }
  }
  return fetch(path, { ...options, headers, cache: 'no-store' });
}

function applyAppearanceAndEdition() {
  const ed = state.prefs.edition === 'mezczyzna' ? 'mezczyzna' : 'kobieta';
  const dark = state.prefs.theme === 'dark';
  const docEl = document.documentElement;
  docEl.classList.toggle('dark', dark);
  docEl.classList.toggle('reduce-motion', state.prefs.motion === 'reduced');
  docEl.classList.toggle('edition-kobieta', ed === 'kobieta');
  docEl.classList.toggle('edition-mezczyzna', ed === 'mezczyzna');

  const isFemale = ed === 'kobieta';
  el('btnEditionKobieta').setAttribute('aria-pressed', String(isFemale));
  el('btnEditionMezczyzna').setAttribute('aria-pressed', String(!isFemale));
  el('drawerEdKobieta').classList.toggle('primary', isFemale);
  el('drawerEdMezczyzna').classList.toggle('primary', !isFemale);
  el('brandEditionTag').textContent = isFemale
    ? 'Bliżej Boga 2027 • Edycja Kobieca'
    : 'Bliżej Boga 2027 • Edycja Męska';

  const setImg = (id, src) => {
    const img = el(id);
    if (img && img.getAttribute('src') !== src) img.setAttribute('src', src);
  };
  setImg('heroImgStart', isFemale ? '/organizer/assets/hero-kobieta-start.webp' : '/organizer/assets/hero-mezczyzna-start.webp');
  setImg('heroImgPrayer', isFemale ? '/organizer/assets/hero-kobieta-modlitwa.webp' : '/organizer/assets/hero-mezczyzna-modlitwa.webp');
  setImg('heroImgGoals', isFemale ? '/organizer/assets/hero-kobieta-cele.webp' : '/organizer/assets/hero-mezczyzna-cele.webp');

  const firstName = state.auth.authenticated && state.auth.name
    ? String(state.auth.name).trim().split(/\s+/)[0]
    : '';
  const defaultCaller = isFemale ? 'Uczennico Jezusa' : 'Uczniu Jezusa';
  el('welcomeHeading').textContent = `Dzień dobry, ${firstName || defaultCaller}!`;

  if (isFemale) {
    el('editionIntro').textContent = 'Wzrastaj w pokoju serca, czułości, modlitwie i codziennej obecności Boga.';
    el('reflectionPromptLabel').textContent = 'Co Bóg mówi dzisiaj do mojego serca? (Z Biblią za pan brat)';
    el('prayerHeading').textContent = 'Modlitwa i wdzięczność';
    el('prayerPromptLabel').textContent = 'Moje modlitwy i intencje';
    el('gratitudePromptLabel').textContent = 'Lista wdzięczności i odpowiedzi Boga';
    el('lifeHeading').textContent = 'Dom, relacje, troska, finanse i wieczór';
    el('servicePromptLabel').textContent = 'Jak mogę dziś wnieść pokój, troskę i miłość Jezusa?';
  } else {
    el('editionIntro').textContent = 'Bądź mężny, mocny w Panu i wierny w powierzonych zadaniach oraz służbie.';
    el('reflectionPromptLabel').textContent = 'Co Słowo Boże dziś prostuje, umacnia i zleca mi do wykonania?';
    el('prayerHeading').textContent = 'Modlitwa i wdzięczność';
    el('prayerPromptLabel').textContent = 'Moje modlitwy i intencje';
    el('gratitudePromptLabel').textContent = 'Lista wdzięczności i odpowiedzi Boga';
    el('lifeHeading').textContent = 'Odpowiedzialność, dom, służba, praca i bilans dnia';
    el('servicePromptLabel').textContent = 'Jak mogę dziś stanąć wiernie w służbie, odpowiedzialności i miłości?';
  }

  const mq = getMonthlyReflectionQuestions(ed).find((q) => q.key === 'summary_service');
  if (mq) el('monthlyServiceQuestionLabel').textContent = mq.label;

  renderBookTabsStrip();
  renderDrawerOrganizerShortcuts();
}

function updateLiveWarsawClock() {
  const info = getWarsawClockInfo();
  const node = el('topGreetingLine');
  if (node) {
    node.textContent = `${info.greeting.toUpperCase()} • ${info.dateLabel.toUpperCase()} • ${info.timeText} (PL)`;
  }
}

function updateHabitProgressUi(habitsArr) {
  const list = Array.isArray(habitsArr) ? habitsArr : readHabitsFromDom();
  const doneCount = list.filter(Boolean).length;
  el('progressText').textContent = `Postęp nawyków dnia: ${doneCount} z ${HABIT_LABELS.length}`;
  el('progressTrack').setAttribute('aria-valuenow', String(doneCount));
  el('progressFill').style.width = `${Math.round((doneCount / HABIT_LABELS.length) * 100)}%`;
}

function updateBibleProgressRing() {
  const pctEl = el('bibleProgressPct');
  const ringEl = el('bibleProgressRingCircle');
  if (!pctEl || !ringEl) return;

  const completedDates = new Set();
  const curDate = currentDateStr();

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(LOCAL_DAY_PREFIX)) {
        const parsed = readStorageJson(k, null);
        if (parsed && parsed.bibleDone) {
          completedDates.add(k.slice(LOCAL_DAY_PREFIX.length));
        }
      }
    }
  } catch {}

  for (const [dStr, entry] of state.monthEntriesMap.entries()) {
    if (entry && entry.bibleDone) completedDates.add(dStr);
    else if (entry && entry.bibleDone === false) completedDates.delete(dStr);
  }

  const domBibleCb = el('fieldBibleDone');
  if (domBibleCb) {
    if (domBibleCb.checked) completedDates.add(curDate);
    else completedDates.delete(curDate);
  }

  const count = Math.min(365, completedDates.size);
  const pct = count === 0 ? 0 : Math.min(100, Math.round((count / 365) * 100));
  pctEl.textContent = `${pct}%`;
  const circumference = 314.159;
  ringEl.style.strokeDashoffset = (circumference * (1 - count / 365)).toFixed(2);
}

function buildHabitsCheckboxes() {
  const container = el('habitsContainer');
  container.replaceChildren();
  HABIT_LABELS.forEach((labelText, idx) => {
    const label = document.createElement('label');
    label.className = 'check-wrap';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.dataset.habitIndex = String(idx);
    cb.addEventListener('change', () => {
      updateHabitProgressUi();
      scheduleSaveDay();
    });
    const span = document.createElement('span');
    span.textContent = labelText;
    label.append(cb, span);
    container.append(label);
  });
}

function readHabitsFromDom() {
  return HABIT_LABELS.map((_, idx) => {
    const cb = document.querySelector(`input[data-habit-index="${idx}"]`);
    return Boolean(cb && cb.checked);
  });
}

function readDayFormFromDom() {
  const data = {
    entryDate: currentDateStr(),
    bibleDone: Boolean(el('fieldBibleDone').checked),
    reflection: '',
    prayer: '',
    gratitude: '',
    task1: '',
    task1Done: false,
    task2: '',
    task2Done: false,
    task3: '',
    task3Done: false,
    habits: readHabitsFromDom(),
    service: '',
    family: '',
    finance: '',
    growth: '',
    evening: ''
  };
  document.querySelectorAll('#organizerBookTrack [data-field]').forEach((node) => {
    const key = node.dataset.field;
    if (!key) return;
    data[key] = node.type === 'checkbox' ? Boolean(node.checked) : String(node.value || '');
  });
  return data;
}

function applyDayEntryToDom(entry, editable) {
  const e = entry || {};
  document.querySelectorAll('#organizerBookTrack [data-field]').forEach((node) => {
    const key = node.dataset.field;
    if (!key) return;
    if (node.type === 'checkbox') {
      node.checked = Boolean(e[key]);
    } else {
      node.value = typeof e[key] === 'string' ? e[key] : '';
    }
    node.disabled = !editable;
  });
  const habits = Array.isArray(e.habits) ? e.habits : [false, false, false, false, false, false];
  HABIT_LABELS.forEach((_, idx) => {
    const cb = document.querySelector(`input[data-habit-index="${idx}"]`);
    if (cb) {
      cb.checked = Boolean(habits[idx]);
      cb.disabled = !editable;
    }
  });
  document.querySelectorAll('[data-save-day-btn]').forEach((btn) => { btn.disabled = !editable; });
  el('btnDeleteDay').disabled = !editable;
  updateHabitProgressUi(habits);
  updateBibleProgressRing();
}

function applyMonthFormToDom(monthly, editable) {
  const m = monthly || {};
  document.querySelectorAll('[data-month-field]').forEach((node) => {
    node.value = typeof m[node.dataset.monthField] === 'string' ? m[node.dataset.monthField] : '';
    node.disabled = !editable;
  });
  el('btnSaveMonthNow').disabled = !editable;
}

function applyGoalsFormToDom(goals) {
  const g = goals || {};
  document.querySelectorAll('[data-goal-field]').forEach((node) => {
    node.value = typeof g[node.dataset.goalField] === 'string' ? g[node.dataset.goalField] : '';
  });
}

function readMonthFormFromDom() {
  const data = {};
  document.querySelectorAll('[data-month-field]').forEach((node) => {
    data[node.dataset.monthField] = String(node.value || '');
  });
  return data;
}

function readGoalsFormFromDom() {
  const data = {};
  document.querySelectorAll('[data-goal-field]').forEach((node) => {
    data[node.dataset.goalField] = String(node.value || '');
  });
  return data;
}

function setSaveStatusText(msg) {
  document.querySelectorAll('[data-save-status]').forEach((n) => { n.textContent = msg; });
}

/* ============================================================
   POZIOMY ORGANIZER: ZAKŁADKI STRON & PRZEWIJANIE 1 KAFEL/STRONA
   ============================================================ */
function renderBookTabsStrip() {
  const strip = el('bookTabsStrip');
  if (!strip) return;
  if (strip.childElementCount === 0) {
    TILE_CATALOG.forEach((tile, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'book-tab-btn';
      btn.dataset.tileId = tile.id;
      btn.setAttribute('role', 'tab');
      btn.textContent = `${idx + 1}. ${BOOK_SHORT_TABS[tile.id] || tile.title}`;
      btn.addEventListener('click', () => openSingleTile(tile.id));
      strip.append(btn);
    });
  }
  strip.querySelectorAll('.book-tab-btn').forEach((btn) => {
    const active = btn.dataset.tileId === state.activeTileId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
    if (active && typeof btn.scrollIntoView === 'function') {
      try {
        btn.scrollIntoView({ behavior: state.prefs.motion === 'reduced' ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
      } catch {}
    }
  });
}

function renderDrawerOrganizerShortcuts() {
  const host = el('drawerAllTilesGrid');
  if (!host) return;
  host.replaceChildren();
  TILE_CATALOG.forEach((tile, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = `${idx + 1}. ${tile.icon} ${tile.title}`;
    if (state.activeTileId === tile.id) b.classList.add('is-active-tile');
    b.addEventListener('click', () => {
      openSingleTile(tile.id);
      closeRightDrawer();
    });
    host.append(b);
  });
}

function renderActiveSingleTileVisibility() {
  renderDrawerOrganizerShortcuts();
  renderBookTabsStrip();

  const idx = TILE_CATALOG.findIndex((t) => t.id === state.activeTileId);
  const safeIdx = idx === -1 ? 0 : idx;
  const tileMeta = TILE_CATALOG[safeIdx];
  state.activeTileId = tileMeta.id;

  el('focusedTileIndicator').textContent = `Strona ${safeIdx + 1} / ${TILE_CATALOG.length}`;

  const monthUnlocked = canEditMonthIndex(state.monthIndex) || state.currentDayReadOnlyHistory;
  const isLockedMonth = !monthUnlocked;

  if (el('readOnlyHistoryBanner')) {
    el('readOnlyHistoryBanner').hidden = !state.currentDayReadOnlyHistory || !tileMeta.dayGated;
  }

  document.querySelectorAll('#organizerBookTrack .organizer-page-slide').forEach((slide) => {
    const dayGated = slide.dataset.dayGated === '1';
    const lockBox = slide.querySelector('.tile-lock-box');
    const bodyBox = slide.querySelector('.tile-protected-body');
    const gatedLock = dayGated && isLockedMonth;
    if (lockBox) lockBox.hidden = !gatedLock;
    if (bodyBox) bodyBox.hidden = gatedLock;
    slide.setAttribute('aria-current', slide.dataset.tilePanel === tileMeta.id ? 'page' : 'false');
  });

  if (tileMeta.id === 'yearCal') renderAnnualCalendar();
  if (tileMeta.id === 'printQr') renderQrGrid();
  if (tileMeta.id === 'biblePlan') updateBibleProgressRing();

  const dockTargetMap = {
    rules: 'rules',
    yearCal: 'yearCal',
    monthPlan: 'yearCal',
    goals: 'yearCal',
    biblePlan: 'biblePlan',
    devotion: 'biblePlan',
    tasksHabits: 'tasksHabits',
    lifeEvening: 'tasksHabits'
  };
  const activeDockId = dockTargetMap[tileMeta.id] || '';
  document.querySelectorAll('#bottomDockNav .dock-btn').forEach((btn) => {
    const isMatch = Boolean(activeDockId && btn.dataset.openTile === activeDockId);
    btn.classList.toggle('is-dock-active', isMatch);
    btn.setAttribute('aria-current', isMatch ? 'page' : 'false');
  });
}

function alignBookTrackToActiveSlide(instant = false) {
  const track = el('organizerBookTrack');
  if (!track) return;
  const idx = TILE_CATALOG.findIndex((t) => t.id === state.activeTileId);
  const safeIdx = idx === -1 ? 0 : idx;
  const targetLeft = safeIdx * track.clientWidth;
  if (Math.abs(track.scrollLeft - targetLeft) < 2) return;
  state.programmaticScrollUntil = Date.now() + 500;
  try {
    track.scrollTo({
      left: targetLeft,
      behavior: instant || state.prefs.motion === 'reduced' ? 'auto' : 'smooth'
    });
  } catch {
    track.scrollLeft = targetLeft;
  }
}

function openSingleTile(tileId, options = {}) {
  state.activeTileId = tileId;
  renderActiveSingleTileVisibility();
  alignBookTrackToActiveSlide(Boolean(options.instant));
  trackOrganizerEvent('organizer_tile_open', {
    content_type: 'organizer_tile',
    tile_id: String(tileId || '').slice(0, 40)
  });
}

/* ============================================================
   PRAWY PANEL KRAWĘDZIOWY (WSZYSTKIE OPCJE KALENDARZA)
   ============================================================ */
function openRightDrawer() {
  state.drawerReturnFocusEl = document.activeElement;
  renderDrawerOrganizerShortcuts();
  el('rightDrawerBackdrop').hidden = false;
  el('rightOrganizerDrawer').hidden = false;
  el('openRightOrganizerBtn').setAttribute('aria-expanded', 'true');
  el('closeRightOrganizerBtn').focus();
}

function closeRightDrawer() {
  if (el('rightOrganizerDrawer').hidden) return;
  el('rightOrganizerDrawer').hidden = true;
  el('rightDrawerBackdrop').hidden = true;
  el('openRightOrganizerBtn').setAttribute('aria-expanded', 'false');
  if (state.drawerReturnFocusEl && typeof state.drawerReturnFocusEl.focus === 'function') {
    state.drawerReturnFocusEl.focus();
  }
}

function openLeftEcosystemEdgePanel() {
  if (window.CCMobileEdge && typeof window.CCMobileEdge.open === 'function') {
    window.CCMobileEdge.open();
    return;
  }
  const dlg = document.getElementById('cc-mobile-edge-dialog') || document.querySelector('dialog.cc-mobile-edge');
  if (dlg && typeof dlg.showModal === 'function' && !dlg.open) {
    dlg.showModal();
  }
}

/* ============================================================
   KALENDARZ & DANE DNIA
   ============================================================ */
function renderMonthGridInto(grid, closeDrawerOnSelect) {
  if (!grid) return;
  grid.replaceChildren();

  WEEKDAY_SHORT_SUN_FIRST.forEach((wd, i) => {
    const sm = document.createElement('small');
    sm.textContent = wd;
    if (i === 6) sm.className = 'sabbath-col';
    grid.append(sm);
  });

  const firstWd = getMonthFirstWeekdaySunFirst(state.monthIndex);
  for (let i = 0; i < firstWd; i++) grid.append(document.createElement('span'));

  const daysInMonth = getDaysInMonth2027(state.monthIndex);
  const editableMonth = canEditMonthIndex(state.monthIndex);

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = formatOrganizerDate(state.monthIndex + 1, d);
    const parsed = parseOrganizerDate(dateStr);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cal-day';
    btn.textContent = String(d);
    if (d === state.day) btn.classList.add('selected');
    if (parsed && parsed.weekday === 6) btn.classList.add('sabbath-day');
    const saved = state.auth.authenticated
      ? state.monthEntriesMap.has(dateStr)
      : (state.monthIndex === 0 && Boolean(readStorageJson(LOCAL_DAY_PREFIX + dateStr)));
    if (saved) btn.classList.add('has-note');
    if (!editableMonth && !saved) btn.classList.add('locked');

    btn.setAttribute('aria-pressed', d === state.day ? 'true' : 'false');
    btn.setAttribute(
      'aria-label',
      `${d} ${MONTH_NAMES_PL[state.monthIndex]} 2027${!editableMonth && !saved ? ' – dostęp dla patronów' : ''}`
    );
    btn.addEventListener('click', () => {
      state.day = d;
      if (!state.activeTileId || !closeDrawerOnSelect) {
        if (!closeDrawerOnSelect) openSingleTile('tasksHabits');
        else state.activeTileId = 'devotion';
      }
      loadCurrentMonthAndDay();
      if (closeDrawerOnSelect) closeRightDrawer();
    });
    grid.append(btn);
  }
}

function renderMonthSelectorAndCalendar() {
  const select = el('monthJump');
  if (select.options.length === 0) {
    MONTH_NAMES_PL.forEach((name, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = `${name} 2027`;
      select.append(opt);
    });
  }
  select.value = String(state.monthIndex);
  const monthLabel = `${MONTH_NAMES_PL[state.monthIndex]} 2027`;
  el('monthHeading').textContent = monthLabel;
  if (el('pageMonthHeading')) el('pageMonthHeading').textContent = monthLabel;
  el('monthlyFormHeading').textContent = `${monthLabel} — Plan i podsumowanie`;
  el('prevMonthBtn').disabled = state.monthIndex === 0;
  el('nextMonthBtn').disabled = state.monthIndex === 11;
  if (el('pagePrevMonthBtn')) el('pagePrevMonthBtn').disabled = state.monthIndex === 0;
  if (el('pageNextMonthBtn')) el('pageNextMonthBtn').disabled = state.monthIndex === 11;

  renderMonthGridInto(el('calendarGrid'), true);
  renderMonthGridInto(el('pageCalendarGrid'), false);
}

function renderAnnualCalendar() {
  const host = el('annualCalendarGrid');
  if (!host) return;
  host.replaceChildren();
  MONTH_NAMES_PL.forEach((name, mIdx) => {
    const card = document.createElement('section');
    card.className = 'mini-month';
    const titleBtn = document.createElement('button');
    titleBtn.type = 'button';
    titleBtn.style.width = '100%';
    titleBtn.style.justifyContent = 'space-between';
    titleBtn.style.marginBottom = '8px';
    const labelSpan = document.createElement('span');
    labelSpan.textContent = `${name} 2027`;
    const tagSpan = document.createElement('small');
    tagSpan.textContent = mIdx === 0 || state.auth.hasYearAccess ? 'Otwarty' : 'Patroni';
    titleBtn.append(labelSpan, tagSpan);
    titleBtn.addEventListener('click', () => {
      state.monthIndex = mIdx;
      state.day = 1;
      loadCurrentMonthAndDay();
      openSingleTile('monthPlan');
    });

    const cal = document.createElement('div');
    cal.className = 'mini-cal';
    WEEKDAY_SHORT_SUN_FIRST.forEach((wd, i) => {
      const s = document.createElement('strong');
      s.textContent = wd;
      if (i === 6) s.className = 'sab';
      cal.append(s);
    });
    const firstWd = getMonthFirstWeekdaySunFirst(mIdx);
    for (let i = 0; i < firstWd; i++) cal.append(document.createElement('span'));
    const count = getDaysInMonth2027(mIdx);
    for (let d = 1; d <= count; d++) {
      const sp = document.createElement('span');
      sp.textContent = String(d);
      if ((firstWd + d - 1) % 7 === 6) sp.className = 'sab';
      cal.append(sp);
    }
    card.append(titleBtn, cal);
    host.append(card);
  });
}

function renderQrGrid() {
  const grid = el('qrGrid');
  if (!grid || grid.childElementCount > 0 || !window.QRCode) return;

  for (const item of ECOSYSTEM_QR_ITEMS) {
    const fig = document.createElement('figure');
    fig.className = 'qr-card';
    const box = document.createElement('div');
    box.className = 'qr-svg-box';
    const { count, matrix } = createQrMatrix(item.url, window.QRCode);
    const quiet = 4;
    const total = count + quiet * 2;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${total} ${total}`);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `Kod QR: ${item.title}`);
    svg.setAttribute('shape-rendering', 'crispEdges');

    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bg.setAttribute('width', String(total));
    bg.setAttribute('height', String(total));
    bg.setAttribute('fill', '#ffffff');
    svg.appendChild(bg);

    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('fill', '#151515');
    for (let r = 0; r < count; r++) {
      let runStart = -1;
      for (let c = 0; c <= count; c++) {
        const dark = c < count && matrix[r][c];
        if (dark && runStart === -1) runStart = c;
        else if (!dark && runStart !== -1) {
          const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          rect.setAttribute('x', String(runStart + quiet));
          rect.setAttribute('y', String(r + quiet));
          rect.setAttribute('width', String(c - runStart));
          rect.setAttribute('height', '1');
          g.appendChild(rect);
          runStart = -1;
        }
      }
    }
    svg.appendChild(g);
    box.appendChild(svg);

    const caption = document.createElement('figcaption');
    const link = document.createElement('a');
    link.href = item.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = item.title;
    const sub = document.createElement('small');
    sub.style.display = 'block';
    sub.style.color = 'var(--muted)';
    sub.textContent = item.subtitle;
    caption.append(link, sub);
    fig.append(box, caption);
    grid.append(fig);
  }
}

function updateAuthUi() {
  const badge = el('accountBadge');
  const authBtn = el('authBtn');
  const drawerAuthBtn = el('drawerAuthBtn');
  const delAccountBtn = el('btnDeleteAccountData');
  const pdfBtn = el('btnDownloadFullPdf');
  const pdfStatus = el('pdfAccessStatus');
  const drawerSummary = el('drawerAccessSummary');

  if (state.auth.authenticated) {
    const roleLabel = state.auth.tier === 'owner'
      ? 'Administrator misji'
      : state.auth.tier === 'mecenas'
        ? 'Zweryfikowany Mecenas CC'
        : state.auth.tier === 'patron'
          ? 'Zweryfikowany Patron CC'
          : 'Konto (styczeń otwarty)';
    badge.textContent = `${state.auth.name || state.auth.email || 'Zalogowano'} • ${roleLabel}`;
    authBtn.textContent = 'Wyloguj';
    authBtn.classList.remove('primary');
    if (drawerAuthBtn) {
      drawerAuthBtn.textContent = 'Wyloguj z Google (LUMINA)';
      drawerAuthBtn.classList.remove('primary');
    }
    delAccountBtn.hidden = false;

    if (state.auth.hasYearAccess) {
      drawerSummary.textContent = `Pełny rok 2027 odblokowany (${roleLabel}).`;
      pdfBtn.textContent = 'Pobierz pełne wydanie 396 stron PDF (A5) ↗';
      pdfStatus.textContent = 'Status patrona/mecenasa pozwala na pobranie pełnego wydania 396 stron A5.';
    } else {
      drawerSummary.textContent = state.auth.revoked || state.auth.expired
        ? 'Patronat wygasł/cofnięty: zachowano odczyt i eksport własnych notatek.'
        : 'Styczeń otwarty. Luty–grudzień wymaga statusu patrona.';
    }
  } else {
    badge.textContent = 'Gość • Styczeń otwarty';
    authBtn.textContent = 'Zaloguj (LUMINA)';
    authBtn.classList.add('primary');
    if (drawerAuthBtn) {
      drawerAuthBtn.textContent = 'Zaloguj z Google (LUMINA)';
      drawerAuthBtn.classList.add('primary');
    }
    delAccountBtn.hidden = true;
    drawerSummary.textContent = 'Styczeń otwarty bez logowania. Luty–grudzień dla patronów.';
  }

  const localJan = listLocalJanuaryEntries();
  el('localImportBanner').hidden = !(state.auth.authenticated && localJan.length > 0 && !state.importDismissed);
}

async function fetchDevotionForDate(dateStr) {
  const statusEl = el('devotionStatusText');
  const linksEl = el('devotionLinksWrap');
  statusEl.textContent = 'Sprawdzam powiązanie z Akademią Biblijną...';
  linksEl.replaceChildren();
  try {
    const resp = await fetch(`/api/organizer/devotion?date=${encodeURIComponent(dateStr)}`, { cache: 'no-store' });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const data = await resp.json();
    if (data.published && data.lesson) {
      statusEl.textContent = `Opublikowana lekcja: ${data.lesson.title}`;
      const a = document.createElement('a');
      a.className = 'btn-link';
      a.href = data.lesson.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = `Otwórz lekcję nr ${data.lesson.number} ↗`;
      linksEl.append(a);
      return;
    }
    statusEl.textContent = data.message || 'Rozważanie dla tej daty nie jest jeszcze opublikowane.';
    const archiveLink = document.createElement('a');
    archiveLink.className = 'btn-link';
    archiveLink.href = data.archiveUrl || 'https://polskieradio.cc/akademia/kurscodzienny';
    archiveLink.target = '_blank';
    archiveLink.rel = 'noopener noreferrer';
    archiveLink.textContent = 'Aktualne lekcje „Z Biblią za pan brat” ↗';
    linksEl.append(archiveLink);
  } catch {
    statusEl.textContent = 'Nie udało się połączyć z bazą lekcji. Otwórz Kurs Codzienny w Akademii.';
    const fallback = document.createElement('a');
    fallback.className = 'btn-link';
    fallback.href = 'https://polskieradio.cc/akademia/kurscodzienny';
    fallback.target = '_blank';
    fallback.rel = 'noopener noreferrer';
    fallback.textContent = 'Przejdź do Akademii Biblijnej ↗';
    linksEl.append(fallback);
  }
}

function updateStaticDayMeta() {
  const dateStr = currentDateStr();
  const parsed = parseOrganizerDate(dateStr);
  if (!parsed) return;

  const dayCap = parsed.formattedPl.charAt(0).toUpperCase() + parsed.formattedPl.slice(1);
  el('activeDatePill').textContent = `${parsed.day} ${MONTH_NAMES_PL[parsed.monthIndex]} 2027 • Dzień ${String(parsed.dayNumber).padStart(3, '0')} / 365`;
  el('dayDateHeadingDevotion').textContent = `${dayCap.toUpperCase()} • DZIEŃ ${String(parsed.dayNumber).padStart(3, '0')} / 365`;
  el('biblePlanDayLabel').textContent = `Wybrany dzień roku: ${String(parsed.dayNumber).padStart(3, '0')} / 365 (${dayCap})`;
  el('jumpDayNumInput').value = String(parsed.dayNumber);

  document.querySelectorAll('[data-day-nav="prev"]').forEach((b) => { b.disabled = parsed.dayIndex === 0; });
  document.querySelectorAll('[data-day-nav="next"]').forEach((b) => { b.disabled = parsed.dayIndex === 364; });
  el('drawerPrevDayBtn').disabled = parsed.dayIndex === 0;
  el('drawerNextDayBtn').disabled = parsed.dayIndex === 364;

  const sab = getSabbathNotice(dateStr);
  const sabNode = el('sabbathNoticeDevotion');
  sabNode.hidden = !sab;
  sabNode.textContent = sab || '';

  const slice = getDailyBiblePlanSlice(parsed.dayIndex);
  if (slice) {
    el('biblePlanText').textContent = slice.text;
    el('btnReadMojaBiblia').href = slice.mojaBibliaUrl;
    if (el('startBibleSlicePreview')) {
      el('startBibleSlicePreview').textContent = `Dzisiaj: ${slice.text}`;
    }
  }
}

async function loadCurrentMonthAndDay() {
  const monthKey = currentMonthKey();
  const dateStr = currentDateStr();
  updateStaticDayMeta();

  let monthPayload = null;
  let dayEditable = canEditMonthIndex(state.monthIndex);
  let showLock = false;
  let readOnlyHistory = false;

  if (state.auth.authenticated) {
    try {
      const resp = await apiFetch(`/api/organizer/entries?month=${encodeURIComponent(monthKey)}`);
      if (resp.status === 403) {
        showLock = true;
        dayEditable = false;
        state.monthEntriesMap.clear();
        state.currentMonthly = null;
      } else if (resp.ok) {
        monthPayload = await resp.json();
        state.monthEntriesMap.clear();
        for (const item of monthPayload.entries || []) state.monthEntriesMap.set(item.entryDate, item);
        state.currentMonthly = monthPayload.monthly || null;
        if (!monthPayload.editable && monthPayload.readOnlyHistory) {
          if (state.monthEntriesMap.get(dateStr)) {
            readOnlyHistory = true;
            dayEditable = false;
          } else {
            showLock = true;
            dayEditable = false;
          }
        } else {
          dayEditable = Boolean(monthPayload.editable);
        }
      }
    } catch {
      setSaveStatusText('Błąd połączenia z serwerem przy wczytywaniu miesiąca.');
    }
  } else {
    state.monthEntriesMap.clear();
    if (state.monthIndex !== 0) {
      showLock = true;
      dayEditable = false;
    } else {
      state.currentMonthly = readStorageJson(LOCAL_MONTH_PREFIX + monthKey, null);
    }
  }

  state.currentDayEditable = dayEditable;
  state.currentDayReadOnlyHistory = readOnlyHistory;

  if (!showLock) {
    const dayEntry = state.auth.authenticated
      ? state.monthEntriesMap.get(dateStr) || null
      : readStorageJson(LOCAL_DAY_PREFIX + dateStr, null);
    state.currentDayEntry = dayEntry;
    applyDayEntryToDom(dayEntry, dayEditable);
    applyMonthFormToDom(state.currentMonthly, state.auth.authenticated ? Boolean(monthPayload?.editable) : state.monthIndex === 0);
    setSaveStatusText(
      readOnlyHistory
        ? 'Podgląd archiwalnych notatek (tylko do odczytu).'
        : state.auth.authenticated
          ? 'Zsynchronizowano z kontem.'
          : 'Tryb lokalny (styczeń 2027 w przeglądarce).'
    );
  }

  renderMonthSelectorAndCalendar();
  renderActiveSingleTileVisibility();
  fetchDevotionForDate(dateStr);
}

async function saveCurrentDay() {
  if (!state.currentDayEditable) return;
  const dateStr = currentDateStr();
  const payload = readDayFormFromDom();

  if (!state.auth.authenticated) {
    if (!isJanuary2027(dateStr)) return;
    const ok = writeStorageJson(LOCAL_DAY_PREFIX + dateStr, payload);
    setSaveStatusText(ok ? `Zapisano lokalnie (${dateStr}).` : 'Nie udało się zapisać lokalnie.');
    renderMonthSelectorAndCalendar();
    return;
  }

  setSaveStatusText('Zapisywanie na serwerze...');
  try {
    const resp = await apiFetch(`/api/organizer/day?date=${encodeURIComponent(dateStr)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    if (resp.ok) {
      state.monthEntriesMap.set(dateStr, payload);
      setSaveStatusText(`Zapisano na koncie (${new Date().toLocaleTimeString('pl-PL', { timeZone: 'Europe/Warsaw', hour: '2-digit', minute: '2-digit' })}).`);
      renderMonthSelectorAndCalendar();
    } else if (resp.status === 403) {
      setSaveStatusText('Brak aktywnego statusu patrona dla tego miesiąca.');
    } else {
      setSaveStatusText('Błąd zapisu na serwerze.');
    }
  } catch {
    setSaveStatusText('Błąd sieci podczas zapisu.');
  }
}

async function saveCurrentMonth() {
  const monthKey = currentMonthKey();
  const payload = readMonthFormFromDom();
  if (!state.auth.authenticated) {
    if (state.monthIndex !== 0) return;
    writeStorageJson(LOCAL_MONTH_PREFIX + monthKey, payload);
    el('monthSaveStatus').textContent = 'Zapisano plan stycznia lokalnie.';
    return;
  }
  el('monthSaveStatus').textContent = 'Zapisywanie...';
  try {
    const resp = await apiFetch(`/api/organizer/month?month=${encodeURIComponent(monthKey)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    if (resp.ok) {
      state.currentMonthly = payload;
      el('monthSaveStatus').textContent = 'Plan i refleksja miesiąca zapisane.';
    } else {
      el('monthSaveStatus').textContent = 'Brak uprawnień zapisu dla tego miesiąca.';
    }
  } catch {
    el('monthSaveStatus').textContent = 'Błąd połączenia podczas zapisu.';
  }
}

async function loadGoals() {
  if (!state.auth.authenticated) {
    state.annualGoals = readStorageJson(LOCAL_GOALS_KEY, null);
    applyGoalsFormToDom(state.annualGoals);
    return;
  }
  try {
    const resp = await apiFetch('/api/organizer/goals');
    if (resp.ok) {
      const data = await resp.json();
      state.annualGoals = data.goals || null;
      applyGoalsFormToDom(state.annualGoals);
    }
  } catch {}
}

async function saveGoals() {
  const payload = readGoalsFormFromDom();
  if (!state.auth.authenticated) {
    writeStorageJson(LOCAL_GOALS_KEY, payload);
    el('goalsSaveStatus').textContent = 'Cele na 2027 zapisano lokalnie.';
    return;
  }
  el('goalsSaveStatus').textContent = 'Zapisywanie...';
  try {
    const resp = await apiFetch('/api/organizer/goals', { method: 'PUT', body: JSON.stringify(payload) });
    el('goalsSaveStatus').textContent = resp.ok ? 'Cele roczne zapisane na koncie.' : 'Błąd zapisu celów.';
  } catch {
    el('goalsSaveStatus').textContent = 'Błąd sieci przy zapisie celów.';
  }
}

function scheduleSaveDay() {
  clearTimeout(state.saveTimerDay);
  state.saveTimerDay = setTimeout(saveCurrentDay, 420);
}

function scheduleSaveMonth() {
  clearTimeout(state.saveTimerMonth);
  state.saveTimerMonth = setTimeout(saveCurrentMonth, 480);
}

function scheduleSaveGoals() {
  clearTimeout(state.saveTimerGoals);
  state.saveTimerGoals = setTimeout(saveGoals, 480);
}

async function savePreferences(prefsPatch) {
  const prevEdition = state.prefs.edition;
  state.prefs = { ...state.prefs, ...prefsPatch };
  writeStorageJson(LOCAL_PREF_KEY, state.prefs);
  applyAppearanceAndEdition();
  if (prefsPatch && typeof prefsPatch.edition === 'string' && state.prefs.edition !== prevEdition) {
    trackOrganizerEvent('organizer_edition_select', {
      content_type: 'organizer_preference',
      organizer_edition: state.prefs.edition
    });
  }
  if (state.auth.authenticated) {
    try {
      await apiFetch('/api/organizer/preferences', { method: 'PUT', body: JSON.stringify(state.prefs) });
    } catch {}
  }
}

async function refreshBootstrapAndData() {
  const prevAuthKey = `${state.auth.authenticated}:${state.auth.uid || ''}:${state.auth.tier}:${state.auth.hasYearAccess}`;
  const isInitial = !state.initialBootstrapDone;
  const localPrefs = readStorageJson(LOCAL_PREF_KEY, null);
  if (localPrefs) state.prefs = { ...state.prefs, ...localPrefs };

  const token = await resolveFirebaseIdToken();
  state.auth.idToken = token;

  try {
    const resp = await apiFetch('/api/organizer/bootstrap');
    if (resp.ok) {
      const data = await resp.json();
      state.auth.authenticated = Boolean(data.authenticated && data.user?.uid);
      state.auth.uid = data.user?.uid || null;
      state.auth.name = data.user?.name || '';
      state.auth.email = data.user?.email || '';
      state.auth.hasYearAccess = Boolean(data.access?.hasYearAccess);
      state.auth.tier = data.access?.tier || 'anonymous';
      state.auth.revoked = Boolean(data.access?.revoked);
      state.auth.expired = Boolean(data.access?.expired);
      state.auth.csrfToken = data.csrfToken || '';
      if (state.auth.authenticated && data.preferences) {
        state.prefs = { ...state.prefs, ...data.preferences };
      }
    }
  } catch {
    state.auth.authenticated = false;
    state.auth.hasYearAccess = false;
  }

  state.initialBootstrapDone = true;
  const nextAuthKey = `${state.auth.authenticated}:${state.auth.uid || ''}:${state.auth.tier}:${state.auth.hasYearAccess}`;
  applyAppearanceAndEdition();
  updateAuthUi();
  if (isInitial || prevAuthKey !== nextAuthKey) {
    await Promise.all([loadCurrentMonthAndDay(), loadGoals()]);
  }

  const modal = el('preferencesModal');
  if (!state.prefs.onboardingDone && modal && typeof modal.showModal === 'function' && !modal.open) {
    modal.showModal();
  }
}

async function handleLoginLogout() {
  if (state.auth.authenticated) {
    if (typeof window.ccLogout === 'function') await window.ccLogout();
    state.auth.idToken = '';
    state.auth.csrfToken = '';
    state.auth.authenticated = false;
    state.auth.hasYearAccess = false;
    state.monthEntriesMap.clear();
    await refreshBootstrapAndData();
    return;
  }
  if (typeof window.ccLoginWithGoogle === 'function') {
    await window.ccLoginWithGoogle(window.location.pathname);
    setTimeout(refreshBootstrapAndData, 350);
  }
}

async function handleDownloadFullPdf() {
  if (!state.auth.authenticated) {
    alert('Zaloguj się przez Google (LUMINA), aby pobrać pełne wydanie 396 stron do druku.');
    return;
  }
  if (!state.auth.hasYearAccess) {
    alert('Pełne wydanie 396 stron A5 (luty–grudzień) przysługuje wyłącznie zweryfikowanym patronom i mecenasom.');
    return;
  }
  try {
    trackOrganizerEvent('organizer_pdf_download', { content_type: 'pdf_a5', scope: 'year' });
    const resp = await apiFetch('/api/organizer/print-pdf?scope=year');
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      alert(err.error || 'Brak uprawnień lub plik niedostępny.');
      return;
    }
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Blizej-Boga-2027-Pelny-A5.pdf';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  } catch {
    alert('Nie udało się pobrać pliku PDF.');
  }
}

async function handleExportUserData() {
  if (state.auth.authenticated) {
    try {
      const resp = await apiFetch('/api/organizer/export');
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'blizej-boga-2027-moje-dane.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      return;
    } catch {
      alert('Eksport danych z chmury nie powiódł się.');
      return;
    }
  }
  const payload = {
    exportedAt: new Date().toISOString(),
    scope: 'local_january_2027',
    preferences: state.prefs,
    annualGoals: readStorageJson(LOCAL_GOALS_KEY, null),
    januaryPlan: readStorageJson(LOCAL_MONTH_PREFIX + '2027-01', null),
    entries: listLocalJanuaryEntries()
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json; charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'blizej-boga-2027-styczen-lokalne.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function handleClearDay() {
  if (!state.currentDayEditable) return;
  const dateStr = currentDateStr();
  if (!confirm(`Wyczyścić wszystkie wpisy z dnia ${dateStr}?`)) return;
  const empty = {
    entryDate: dateStr, bibleDone: false, reflection: '', prayer: '', gratitude: '',
    task1: '', task1Done: false, task2: '', task2Done: false, task3: '', task3Done: false,
    habits: [false, false, false, false, false, false],
    service: '', family: '', finance: '', growth: '', evening: ''
  };
  applyDayEntryToDom(empty, true);
  if (!state.auth.authenticated) {
    try { localStorage.removeItem(LOCAL_DAY_PREFIX + dateStr); } catch {}
    renderMonthSelectorAndCalendar();
    setSaveStatusText('Wyczyszczono wpis dnia.');
    return;
  }
  await apiFetch(`/api/organizer/day?date=${encodeURIComponent(dateStr)}`, { method: 'PUT', body: JSON.stringify(empty) });
  state.monthEntriesMap.delete(dateStr);
  renderMonthSelectorAndCalendar();
  setSaveStatusText('Wyczyszczono wpis dnia na koncie.');
}

async function handleDeleteCloudAccountData() {
  if (!state.auth.authenticated) return;
  if (!confirm('Czy na pewno trwale usunąć wszystkie wpisy, cele i ustawienia organizera z konta?')) return;
  try {
    const resp = await apiFetch('/api/organizer/data', {
      method: 'DELETE',
      body: JSON.stringify({ confirm: 'DELETE_MY_ORGANIZER_DATA' })
    });
    if (resp.ok) {
      state.monthEntriesMap.clear();
      state.currentMonthly = null;
      state.annualGoals = null;
      applyDayEntryToDom(null, state.currentDayEditable);
      applyMonthFormToDom(null, state.currentDayEditable);
      applyGoalsFormToDom(null);
      renderMonthSelectorAndCalendar();
      setSaveStatusText('Wszystkie Twoje dane organizera zostały usunięte z konta.');
    }
  } catch {
    alert('Błąd podczas usuwania danych.');
  }
}

async function handleExplicitImportLocal() {
  const entries = listLocalJanuaryEntries();
  if (entries.length === 0 || !state.auth.authenticated) return;
  try {
    const resp = await apiFetch('/api/organizer/import-local', {
      method: 'POST',
      body: JSON.stringify({ explicitConsent: true, overwrite: false, entries })
    });
    if (resp.ok) {
      const res = await resp.json();
      state.importDismissed = true;
      el('localImportBanner').hidden = true;
      setSaveStatusText(`Przeniesiono wpisy ze stycznia na Twoje konto (${res.importedCount}).`);
      await loadCurrentMonthAndDay();
    }
  } catch {
    alert('Import nie powiódł się.');
  }
}

function stepDay(delta) {
  const cur = parseOrganizerDate(currentDateStr());
  if (!cur) return;
  const nextIdx = cur.dayIndex + delta;
  if (nextIdx < 0 || nextIdx > 364) return;
  const parsed = parseOrganizerDate(getDateFromDayIndex2027(nextIdx));
  if (parsed) {
    state.monthIndex = parsed.monthIndex;
    state.day = parsed.day;
    loadCurrentMonthAndDay();
  }
}

function wireEvents() {
  buildHabitsCheckboxes();
  updateLiveWarsawClock();
  setInterval(updateLiveWarsawClock, 30000);

  // Left + Right Edge Drawers
  el('leftEdgeTriggerBtn').addEventListener('click', openLeftEcosystemEdgePanel);
  el('openRightOrganizerBtn').addEventListener('click', openRightDrawer);
  el('closeRightOrganizerBtn').addEventListener('click', closeRightDrawer);
  el('rightDrawerBackdrop').addEventListener('click', closeRightDrawer);
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && !el('rightOrganizerDrawer').hidden) {
      closeRightDrawer();
    }
  });
  el('drawerThemeBtn').addEventListener('click', () => {
    savePreferences({ theme: state.prefs.theme === 'dark' ? 'light' : 'dark' });
  });
  el('drawerPrefsBtn').addEventListener('click', () => {
    closeRightDrawer();
    el('openPreferences').click();
  });
  el('drawerJanPdfBtn').addEventListener('click', () => {
    trackOrganizerEvent('organizer_pdf_download', { content_type: 'pdf_a5', scope: 'january' });
    window.open('/api/organizer/print-pdf?scope=january', '_blank', 'noopener,noreferrer');
  });
  document.querySelectorAll('a[href*="/api/organizer/print-pdf?scope=january"]').forEach((linkEl) => {
    linkEl.addEventListener('click', () => {
      trackOrganizerEvent('organizer_pdf_download', { content_type: 'pdf_a5', scope: 'january' });
    });
  });

  // Quick edition toggles
  el('btnEditionKobieta').addEventListener('click', () => savePreferences({ edition: 'kobieta', onboardingDone: true }));
  el('btnEditionMezczyzna').addEventListener('click', () => savePreferences({ edition: 'mezczyzna', onboardingDone: true }));
  el('drawerEdKobieta').addEventListener('click', () => savePreferences({ edition: 'kobieta', onboardingDone: true }));
  el('drawerEdMezczyzna').addEventListener('click', () => savePreferences({ edition: 'mezczyzna', onboardingDone: true }));

  // Preferences Modal
  const modal = el('preferencesModal');
  el('openPreferences').addEventListener('click', () => {
    const form = el('prefForm');
    const r = form.querySelector(`input[name="edition"][value="${state.prefs.edition}"]`);
    if (r) r.checked = true;
    const th = form.querySelector(`input[name="appearance"][value="${state.prefs.theme === 'dark' ? 'dark' : 'light'}"]`);
    if (th) th.checked = true;
    el('motionPref').checked = state.prefs.motion === 'reduced';
    modal.showModal();
  });
  el('closePrefsBtn').addEventListener('click', async () => {
    await savePreferences({ onboardingDone: true });
    modal.close();
  });
  el('prefForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const form = ev.currentTarget;
    const ed = form.querySelector('input[name="edition"]:checked')?.value === 'mezczyzna' ? 'mezczyzna' : 'kobieta';
    const app = form.querySelector('input[name="appearance"]:checked')?.value === 'dark' ? 'dark' : 'light';
    const mot = el('motionPref').checked ? 'reduced' : 'auto';
    await savePreferences({ edition: ed, theme: app, motion: mot, onboardingDone: true });
    modal.close();
  });

  el('themeToggle').addEventListener('click', () => {
    savePreferences({ theme: state.prefs.theme === 'dark' ? 'light' : 'dark' });
  });
  el('authBtn').addEventListener('click', handleLoginLogout);
  if (el('drawerAuthBtn')) el('drawerAuthBtn').addEventListener('click', handleLoginLogout);
  document.querySelectorAll('[data-action="auth-login"]').forEach((b) => b.addEventListener('click', handleLoginLogout));
  document.querySelectorAll('[data-action="back-to-january"]').forEach((b) => b.addEventListener('click', () => {
    state.monthIndex = 0; state.day = 1; loadCurrentMonthAndDay();
  }));

  // Horizontal Physical Organizer Page Navigation
  el('btnPrevTile').addEventListener('click', () => {
    const i = TILE_CATALOG.findIndex((t) => t.id === state.activeTileId);
    const prev = (i - 1 + TILE_CATALOG.length) % TILE_CATALOG.length;
    openSingleTile(TILE_CATALOG[prev].id);
  });
  el('btnNextTile').addEventListener('click', () => {
    const i = TILE_CATALOG.findIndex((t) => t.id === state.activeTileId);
    const next = (i + 1) % TILE_CATALOG.length;
    openSingleTile(TILE_CATALOG[next].id);
  });

  const bookTrack = el('organizerBookTrack');
  if (bookTrack) {
    bookTrack.addEventListener('scroll', () => {
      if (Date.now() < state.programmaticScrollUntil) return;
      clearTimeout(state.scrollSyncTimer);
      state.scrollSyncTimer = setTimeout(() => {
        const w = bookTrack.clientWidth;
        if (!w) return;
        const pageIdx = Math.max(0, Math.min(TILE_CATALOG.length - 1, Math.round(bookTrack.scrollLeft / w)));
        const slideMeta = TILE_CATALOG[pageIdx];
        if (slideMeta && slideMeta.id !== state.activeTileId) {
          state.activeTileId = slideMeta.id;
          renderActiveSingleTileVisibility();
          trackOrganizerEvent('organizer_tile_open', {
            content_type: 'organizer_swipe',
            tile_id: slideMeta.id
          });
        }
      }, 90);
    }, { passive: true });

    bookTrack.addEventListener('keydown', (ev) => {
      const tag = (ev.target && ev.target.tagName) ? ev.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        el('btnNextTile').click();
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        el('btnPrevTile').click();
      }
    });
  }
  window.addEventListener('resize', () => alignBookTrackToActiveSlide(true));

  document.querySelectorAll('[data-open-tile]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openSingleTile(btn.dataset.openTile);
      closeRightDrawer();
    });
  });

  // Calendar controls in Right Drawer & Strona 9
  const goPrevMonth = () => {
    if (state.monthIndex > 0) {
      state.monthIndex -= 1;
      state.day = 1;
      loadCurrentMonthAndDay();
    }
  };
  const goNextMonth = () => {
    if (state.monthIndex < 11) {
      state.monthIndex += 1;
      state.day = 1;
      loadCurrentMonthAndDay();
    }
  };
  el('prevMonthBtn').addEventListener('click', goPrevMonth);
  el('nextMonthBtn').addEventListener('click', goNextMonth);
  if (el('pagePrevMonthBtn')) el('pagePrevMonthBtn').addEventListener('click', goPrevMonth);
  if (el('pageNextMonthBtn')) el('pageNextMonthBtn').addEventListener('click', goNextMonth);

  if (el('dockMoreBtn')) {
    el('dockMoreBtn').addEventListener('click', openRightDrawer);
  }
  if (el('btnToggleRulesDetails') && el('rulesCollapseBox')) {
    el('btnToggleRulesDetails').addEventListener('click', () => {
      const box = el('rulesCollapseBox');
      const nextHidden = !box.hidden;
      box.hidden = nextHidden;
      el('btnToggleRulesDetails').setAttribute('aria-expanded', String(!nextHidden));
    });
  }
  el('monthJump').addEventListener('change', (ev) => {
    state.monthIndex = Number(ev.target.value) || 0;
    state.day = 1;
    loadCurrentMonthAndDay();
  });

  el('drawerPrevDayBtn').addEventListener('click', () => stepDay(-1));
  el('drawerNextDayBtn').addEventListener('click', () => stepDay(1));
  el('drawerJan1Btn').addEventListener('click', () => {
    state.monthIndex = 0; state.day = 1;
    if (!state.activeTileId) state.activeTileId = 'devotion';
    loadCurrentMonthAndDay(); closeRightDrawer();
  });
  el('drawerDec31Btn').addEventListener('click', () => {
    state.monthIndex = 11; state.day = 31;
    if (!state.activeTileId) state.activeTileId = 'devotion';
    loadCurrentMonthAndDay(); closeRightDrawer();
  });
  el('btnJumpDayNum').addEventListener('click', () => {
    const num = Math.max(1, Math.min(365, parseInt(el('jumpDayNumInput').value, 10) || 1));
    const parsed = parseOrganizerDate(getDateFromDayIndex2027(num - 1));
    if (parsed) {
      state.monthIndex = parsed.monthIndex; state.day = parsed.day;
      if (!state.activeTileId) state.activeTileId = 'devotion';
      loadCurrentMonthAndDay(); closeRightDrawer();
    }
  });
  el('drawerExportBtn').addEventListener('click', handleExportUserData);

  document.querySelectorAll('[data-day-nav="prev"]').forEach((b) => b.addEventListener('click', () => stepDay(-1)));
  document.querySelectorAll('[data-day-nav="next"]').forEach((b) => b.addEventListener('click', () => stepDay(1)));

  // Actions
  document.querySelectorAll('[data-save-day-btn]').forEach((b) => b.addEventListener('click', saveCurrentDay));
  el('printDayBtn').addEventListener('click', () => window.print());
  el('btnDeleteDay').addEventListener('click', handleClearDay);
  el('btnSaveMonthNow').addEventListener('click', saveCurrentMonth);
  el('btnSaveGoalsNow').addEventListener('click', saveGoals);
  el('btnExportData').addEventListener('click', handleExportUserData);
  el('btnDeleteAccountData').addEventListener('click', handleDeleteCloudAccountData);
  el('btnDownloadFullPdf').addEventListener('click', handleDownloadFullPdf);
  el('btnConfirmImportLocal').addEventListener('click', handleExplicitImportLocal);
  el('btnDismissImportLocal').addEventListener('click', () => {
    state.importDismissed = true;
    el('localImportBanner').hidden = true;
  });

  document.querySelectorAll('#organizerBookTrack [data-field]').forEach((node) => {
    node.addEventListener('input', scheduleSaveDay);
    if (node.type === 'checkbox') {
      node.addEventListener('change', () => {
        if (node.id === 'fieldBibleDone') updateBibleProgressRing();
        scheduleSaveDay();
      });
    }
  });
  document.querySelectorAll('[data-month-field]').forEach((node) => node.addEventListener('input', scheduleSaveMonth));
  document.querySelectorAll('[data-goal-field]').forEach((node) => node.addEventListener('input', scheduleSaveGoals));

  el('btnLoadRadioBar').addEventListener('click', () => {
    const wrap = el('radioFrameWrap');
    const iframe = el('radioIframe');
    if (!iframe.src) iframe.src = '/embed/bar';
    wrap.hidden = false;
    el('btnToggleRadioBar').hidden = false;
    el('btnLoadRadioBar').textContent = 'Odtwarzacz uruchomiony poniżej';
  });
  el('btnToggleRadioBar').addEventListener('click', () => {
    const wrap = el('radioFrameWrap');
    wrap.hidden = !wrap.hidden;
    el('btnToggleRadioBar').textContent = wrap.hidden ? 'Rozwiń odtwarzacz' : 'Zwiń odtwarzacz';
  });

  initHeaderRadioControl();
  window.addEventListener('lumina-auth-state', refreshBootstrapAndData);
}

function initHeaderRadioControl() {
  const btn = el('headerRadioToggleBtn');
  if (!btn) return;
  const playIco = btn.querySelector('.radio-ico-play');
  const stopIco = btn.querySelector('.radio-ico-stop');
  let audio = null;
  let playing = false;

  const setHeaderRadioUi = (isPlaying) => {
    playing = Boolean(isPlaying);
    btn.classList.toggle('is-playing', playing);
    btn.setAttribute('aria-pressed', String(playing));
    btn.setAttribute(
      'aria-label',
      playing ? 'Zatrzymaj Polskie Radio Christian Culture' : 'Włącz Polskie Radio Christian Culture'
    );
    if (playIco) playIco.hidden = playing;
    if (stopIco) stopIco.hidden = !playing;
  };

  const stopRadio = () => {
    if (audio) {
      try {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      } catch {}
    }
    setHeaderRadioUi(false);
  };

  btn.addEventListener('click', () => {
    if (playing) {
      stopRadio();
      trackOrganizerEvent('organizer_radio_toggle', { content_type: 'radio_live', radio_state: 'stop' });
      return;
    }
    if (!audio) {
      audio = new Audio();
      audio.preload = 'none';
      audio.addEventListener('pause', () => {
        if (playing) setHeaderRadioUi(false);
      });
      audio.addEventListener('ended', stopRadio);
      audio.addEventListener('error', stopRadio);
    }
    try {
      audio.src = RADIO_LIVE_STREAM_URL;
      setHeaderRadioUi(true);
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(stopRadio);
      trackOrganizerEvent('organizer_radio_toggle', { content_type: 'radio_live', radio_state: 'play' });
    } catch {
      stopRadio();
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  wireEvents();
  const localPrefs = readStorageJson(LOCAL_PREF_KEY, null);
  if (localPrefs) state.prefs = { ...state.prefs, ...localPrefs };
  applyAppearanceAndEdition();
  updateStaticDayMeta();
  const initialJan = readStorageJson(LOCAL_DAY_PREFIX + currentDateStr(), null);
  applyDayEntryToDom(initialJan, true);
  applyMonthFormToDom(readStorageJson(LOCAL_MONTH_PREFIX + currentMonthKey(), null), true);
  applyGoalsFormToDom(readStorageJson(LOCAL_GOALS_KEY, null));
  renderMonthSelectorAndCalendar();
  openSingleTile('rules', { instant: true });
  trackOrganizerEvent('organizer_open', { content_type: 'organizer_hub' });
  refreshBootstrapAndData();
});
