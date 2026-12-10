import {
  MONTH_NAMES_PL,
  WEEKDAY_SHORT_SUN_FIRST,
  HABIT_LABELS,
  getMonthlyReflectionQuestions,
  isValidOrganizerDate,
  isOpenFreeOrganizerDate,
  getDaysInMonthForYear,
  getMonthFirstWeekdayForYear,
  formatOrganizerDateForYear,
  ORGANIZER_MONTHS_LIST,
  getInitialOrganizerDate,
  parseOrganizerDate,
  getDateFromDayIndex2027,
  getDailyBiblePlanSlice,
  getSabbathNotice,
  getWarsawClockInfo,
  BIBLICAL_FEASTS_2027,
  BIBLICAL_FEASTS_DOCTRINE_NOTE,
  getBiblicalFeastsForDate
} from './organizer-plan.js?v=20261207_29';
import { ECOSYSTEM_QR_ITEMS, createQrMatrix } from './organizer-qr.js?v=20261207_29';
import { initOrganizerExtensions } from './organizer-extensions.js?v=20261207_29';
import {
  getOrganizerLocale,
  ot,
  getOrganizerMonthName,
  getOrganizerWeekdayShorts,
  getOrganizerHabitLabels,
  applyOrganizerDomTranslations
} from './organizer-i18n.js?v=20261207_29';

const LOCAL_DAY_PREFIX = 'cc-organizer-2027:day:';
const LOCAL_MONTH_PREFIX = 'cc-organizer-2027:month:';
const LOCAL_GOALS_KEY = 'cc-organizer-2027:goals';
const LOCAL_PREF_KEY = 'cc-organizer-2027:prefs';
const LOCAL_IMPORT_DISMISSED_KEY = 'cc-organizer-2027:import-dismissed';
const LOCAL_SUPPORT_PROMO_KEY = 'cc-organizer-2027:support-promo-v1';
const LOCAL_SUPPORT_PROMO_UID_PREFIX = 'cc-organizer-2027:support-promo:uid:';
const SUPPORT_PROMO_COOLDOWN_MS = 24 * 60 * 60 * 1000;
const SUPPORT_PROMO_DEFAULT_DELAY_MS = 30_000;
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
    title: 'Cele roczne 2026/2027',
    descKobieta: 'Sześć filarów wzrostu duchowego, relacji i wdzięczności.',
    descMezczyzna: 'Sześć filarów kierunku na cały okres 2026/2027.',
    dayGated: false
  },
  {
    id: 'yearCal',
    icon: '📅',
    title: 'Kalendarz XII 2026 – XII 2027',
    descKobieta: 'Przejrzysty widok od grudnia 2026 przez cały 2027 rok.',
    descMezczyzna: 'Pełny podgląd od grudnia 2026 do końca 2027 od Nd do So.',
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

const INITIAL_ORGANIZER_DATE = getInitialOrganizerDate();
const INITIAL_ORGANIZER_PARSED = parseOrganizerDate(INITIAL_ORGANIZER_DATE);
const INITIAL_MONTH_LIST_IDX = Math.max(
  0,
  ORGANIZER_MONTHS_LIST.findIndex((m) => m.key === (INITIAL_ORGANIZER_PARSED?.monthKey || '2026-12'))
);

const state = {
  monthListIdx: INITIAL_MONTH_LIST_IDX,
  day: INITIAL_ORGANIZER_PARSED ? INITIAL_ORGANIZER_PARSED.day : 1,
  activeTileId: 'rules', // Domyślnie Strona 1 (Zasady ogólne) w poziomym organizerze
  programmaticScrollUntil: 0,
  scrollSyncTimer: null,
  prefs: {
    edition: 'kobieta',
    theme: 'light',
    motion: 'auto',
    onboardingDone: false,
    showBiblicalFeasts: false
  },
  auth: {
    authenticated: false,
    uid: null,
    name: '',
    localDisplayName: '',
    eventUser: null,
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
  saveTimerGoals: null,
  lastBiblePct: null,
  lastBibleCount: null,
  bibleAnimFrame: 0,
  bibleBurstTimer: null,
  radioPlaying: false,
  lastUserTypingAt: 0,
  pageEnteredAt: Date.now(),
  supportPromo: {
    lastShownAt: 0,
    lastDismissedAt: 0,
    open: false,
    step: 'invite',
    timerId: null,
    returnFocusEl: null
  }
};

let extApi = null;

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

const POLISH_VOCATIVE_OVERRIDES = Object.freeze({
  cezary: 'Czarku',
  czarek: 'Czarku',
  ewa: 'Ewo',
  marek: 'Marku',
  piotr: 'Piotrze',
  paweł: 'Pawle',
  pawel: 'Pawle',
  jan: 'Janie',
  tomasz: 'Tomaszu',
  łukasz: 'Łukaszu',
  lukasz: 'Łukaszu',
  michał: 'Michale',
  michal: 'Michale',
  adam: 'Adamie',
  krzysztof: 'Krzysztofie',
  andrzej: 'Andrzeju',
  mariusz: 'Mariuszu',
  jakub: 'Jakubie',
  mateusz: 'Mateuszu',
  dawid: 'Dawidzie',
  marcin: 'Marcinie',
  grzegorz: 'Grzegorzu',
  maciej: 'Macieju',
  józef: 'Józefie',
  jozef: 'Józefie',
  anna: 'Anno',
  maria: 'Mario',
  katarzyna: 'Katarzyno',
  małgorzata: 'Małgorzato',
  malgorzata: 'Małgorzato',
  agnieszka: 'Agnieszko',
  magdalena: 'Magdaleno',
  joanna: 'Joanno',
  zuzanna: 'Zuzanno',
  wioletta: 'Wioletto',
  marta: 'Marto',
  barbara: 'Barbaro',
  karolina: 'Karolino',
  natalia: 'Natalio',
  dorota: 'Doroto',
  aleksandra: 'Aleksandro',
  justyna: 'Justyno',
  julia: 'Julio',
  monika: 'Moniko',
  paulina: 'Paulino'
});

function toPolishVocativeFirstName(rawName) {
  const clean = String(rawName || '').trim();
  if (!clean) return '';
  const firstToken = clean.split(/\s+/)[0] || '';
  if (!firstToken || firstToken.includes('@')) return '';
  const stripped = firstToken.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
  if (!stripped) return '';
  const lower = stripped.toLowerCase();
  if (POLISH_VOCATIVE_OVERRIDES[lower]) return POLISH_VOCATIVE_OVERRIDES[lower];
  const cap = stripped.charAt(0).toUpperCase() + stripped.slice(1);
  if (/(?:sia|nia|cia|dzia)$/i.test(lower)) return `${cap.slice(0, -1)}u`;
  if (lower.endsWith('ola')) return `${cap.slice(0, -1)}u`;
  if (lower.endsWith('a')) return `${cap.slice(0, -1)}o`;
  if (lower.endsWith('ek') && lower.length > 3) return `${cap.slice(0, -2)}ku`;
  return cap;
}

function resolveLocalLuminaSnapshot() {
  try {
    const ldb = window.LuminaDB;
    const u = ldb?.getCurrentUser?.() || ldb?.getFirebaseAuthUser?.() || ldb?.auth?.currentUser || null;
    if (u && !u.isAnonymous) {
      const prof = ldb?.getCurrentProfile?.() || null;
      const ldbName = String(prof?.name || prof?.displayName || u?.displayName || '').trim();
      return {
        uid: u?.uid || null,
        name: ldbName,
        email: u?.email || prof?.email || '',
        authenticatedHint: true
      };
    }
  } catch {}
  try {
    if (localStorage.getItem('lumina_user_session') === 'active') {
      const user = readStorageJson('lumina_current_user', null);
      if (user && (user.uid || user.email)) {
        let profile = readStorageJson('lumina_current_user_profile', null) || readStorageJson('lumina_my_profile', null);
        if (profile && profile.uid && user.uid && profile.uid !== user.uid) profile = null;
        const luminaName = String(profile?.name || profile?.displayName || user?.displayName || '').trim();
        return {
          uid: user.uid || null,
          name: luminaName,
          email: user.email || profile?.email || '',
          authenticatedHint: true
        };
      }
    }
  } catch {}
  const stored = readStorageJson('cc_lumina_identity_v1', null);
  if (stored && typeof stored === 'object' && (stored.uid || stored.displayName || stored.name || stored.email)) {
    const storedName = String(stored.displayName || stored.name || stored.firstName || '').trim();
    return {
      uid: stored.uid || null,
      name: storedName,
      email: stored.email || '',
      authenticatedHint: true
    };
  }
  if (state.auth.eventUser && (state.auth.eventUser.uid || state.auth.eventUser.name || state.auth.eventUser.email)) {
    return {
      uid: state.auth.eventUser.uid || null,
      name: String(state.auth.eventUser.name || '').trim(),
      email: state.auth.eventUser.email || '',
      authenticatedHint: true
    };
  }
  return { uid: null, name: '', email: '', authenticatedHint: false };
}

function hasLocalLuminaSessionHint() {
  try {
    if (window.LuminaDB) return true;
    if (localStorage.getItem('lumina_user_session') === 'active') return true;
    if (readStorageJson('cc_lumina_identity_v1', null)) return true;
    if (state.auth.eventUser) return true;
  } catch {}
  return false;
}

function hasMeaningfulDayContent(val) {
  if (!val || typeof val !== 'object') return false;
  if (val.bibleDone || val.task1Done || val.task2Done || val.task3Done) return true;
  if (Array.isArray(val.habits) && val.habits.some(Boolean)) return true;
  const textFields = ['reflection', 'prayer', 'gratitude', 'task1', 'task2', 'task3', 'service', 'family', 'finance', 'growth', 'evening'];
  return textFields.some((k) => typeof val[k] === 'string' && val[k].trim().length > 0);
}

function listLocalJanuaryEntries() {
  const out = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith(LOCAL_DAY_PREFIX)) continue;
      const dateStr = k.slice(LOCAL_DAY_PREFIX.length);
      if (!isOpenFreeOrganizerDate(dateStr)) continue;
      const val = readStorageJson(k);
      if (hasMeaningfulDayContent(val)) out.push({ entryDate: dateStr, ...val });
    }
  } catch {}
  return out.sort((a, b) => a.entryDate.localeCompare(b.entryDate));
}

function computeLocalEntriesFingerprint(entries) {
  try {
    return JSON.stringify(entries.map((e) => [
      e.entryDate,
      Boolean(e.bibleDone),
      e.reflection || '',
      e.prayer || '',
      e.gratitude || '',
      e.task1 || '',
      e.task2 || '',
      e.task3 || '',
      Boolean(e.task1Done),
      Boolean(e.task2Done),
      Boolean(e.task3Done),
      Array.isArray(e.habits) ? e.habits.map(Boolean) : [],
      e.service || '',
      e.family || '',
      e.finance || '',
      e.growth || '',
      e.evening || ''
    ]));
  } catch {
    return String(entries.length);
  }
}

function isLocalImportDismissedFor(entries) {
  if (state.importDismissed) return true;
  if (!entries.length) return true;
  try {
    return localStorage.getItem(LOCAL_IMPORT_DISMISSED_KEY) === computeLocalEntriesFingerprint(entries);
  } catch {
    return false;
  }
}

function currentMonthMeta() {
  return ORGANIZER_MONTHS_LIST[state.monthListIdx] || ORGANIZER_MONTHS_LIST[0];
}

function currentDateStr() {
  const m = currentMonthMeta();
  return formatOrganizerDateForYear(m.year, m.monthIndex + 1, state.day);
}

function currentMonthKey() {
  return currentMonthMeta().key;
}

function canEditMonthIndex(monthListIdx) {
  const meta = ORGANIZER_MONTHS_LIST[monthListIdx];
  return Boolean(meta && meta.openFree) || state.auth.hasYearAccess;
}

async function resolveFirebaseIdToken() {
  if (typeof window.__CC_ORGANIZER_TEST_TOKEN === 'string' && window.__CC_ORGANIZER_TEST_TOKEN) {
    return window.__CC_ORGANIZER_TEST_TOKEN;
  }
  try {
    const ldb = window.LuminaDB;
    if (ldb) {
      if (typeof ldb.waitForAuthReady === 'function') {
        await Promise.race([ldb.waitForAuthReady(), new Promise((r) => setTimeout(r, 1500))]);
      }
      let fbUser = ldb.getFirebaseAuthUser?.() || ldb.auth?.currentUser || null;
      if (!fbUser && typeof ldb.ensureDbReady === 'function') {
        const ready = await Promise.race([ldb.ensureDbReady(), new Promise((r) => setTimeout(r, 1200))]);
        fbUser = ready?.auth?.currentUser || null;
      }
      if (fbUser && typeof fbUser.getIdToken === 'function') {
        const tok = await fbUser.getIdToken();
        if (tok) return tok;
      }
    }
  } catch {}
  if (!hasLocalLuminaSessionHint()) return '';
  try {
    const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(''), 1800));
    const loadPromise = import('/lumina-db.js?v=20261013_notifsafe1').then(async (mod) => {
      if (typeof mod?.waitForAuthReady === 'function') {
        await Promise.race([mod.waitForAuthReady(), new Promise((r) => setTimeout(r, 1200))]);
      }
      let fbUser = mod?.getFirebaseAuthUser?.() || mod?.auth?.currentUser || null;
      if (!fbUser && typeof mod?.ensureDbReady === 'function') {
        const ready = await Promise.race([mod.ensureDbReady(), new Promise((r) => setTimeout(r, 1200))]);
        fbUser = ready?.auth?.currentUser || null;
      }
      if (fbUser && typeof fbUser.getIdToken === 'function') {
        return (await fbUser.getIdToken()) || '';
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
  if (el('btnEditionKobieta')) el('btnEditionKobieta').setAttribute('aria-pressed', String(isFemale));
  if (el('btnEditionMezczyzna')) el('btnEditionMezczyzna').setAttribute('aria-pressed', String(!isFemale));
  if (el('drawerEdKobieta')) {
    el('drawerEdKobieta').classList.toggle('primary', isFemale);
    el('drawerEdKobieta').setAttribute('aria-pressed', String(isFemale));
  }
  if (el('drawerEdMezczyzna')) {
    el('drawerEdMezczyzna').classList.toggle('primary', !isFemale);
    el('drawerEdMezczyzna').setAttribute('aria-pressed', String(!isFemale));
  }
  const activeYear = currentMonthMeta().year;
  if (el('heroYearLabel')) el('heroYearLabel').textContent = String(activeYear);
  el('brandEditionTag').textContent = isFemale
    ? ot('brandKobieta', { year: activeYear })
    : ot('brandMezczyzna', { year: activeYear });

  const editionImgs = {
    start: isFemale ? '/organizer/assets/hero-kobieta-start.webp' : '/organizer/assets/hero-mezczyzna-start.webp',
    prayer: isFemale ? '/organizer/assets/hero-kobieta-modlitwa.webp' : '/organizer/assets/hero-mezczyzna-modlitwa.webp',
    tasks: isFemale ? '/organizer/assets/hero-kobieta-nawyki.webp' : '/organizer/assets/hero-mezczyzna-nawyki.webp',
    life: isFemale ? '/organizer/assets/hero-kobieta-wieczor.webp' : '/organizer/assets/hero-mezczyzna-wieczor.webp',
    goals: isFemale ? '/organizer/assets/hero-kobieta-cele.webp' : '/organizer/assets/hero-mezczyzna-cele.webp'
  };
  document.querySelectorAll('img.mock-hero-img[data-hero-kind]').forEach((img) => {
    const src = editionImgs[img.dataset.heroKind];
    if (src && img.getAttribute('src') !== src) img.setAttribute('src', src);
  });
  const promoHeroImg = el('supportPromoHeroImg');
  if (promoHeroImg && promoHeroImg.getAttribute('src') !== editionImgs.start) {
    promoHeroImg.setAttribute('src', editionImgs.start);
  }

  const rawDisplayName = (state.auth.authenticated && state.auth.name)
    ? state.auth.name
    : state.auth.localDisplayName || '';
  const vocativeName = getOrganizerLocale() === 'pl' ? toPolishVocativeFirstName(rawDisplayName) : rawDisplayName.split(/\s+/)[0];
  const defaultCaller = isFemale ? ot('callerKobieta') : ot('callerMezczyzna');
  el('welcomeHeading').textContent = ot('welcomeGoodMorning', { name: vocativeName || defaultCaller });

  if (isFemale) {
    el('editionIntro').textContent = ot('editionIntroKobieta');
    el('reflectionPromptLabel').textContent = ot('reflectionPromptKobieta');
    el('prayerHeading').textContent = ot('prayerHeading');
    el('prayerPromptLabel').textContent = ot('prayerPrompt');
    el('gratitudePromptLabel').textContent = ot('gratitudePrompt');
    el('lifeHeading').textContent = ot('lifeHeadingKobieta');
    el('servicePromptLabel').textContent = ot('servicePromptKobieta');
  } else {
    el('editionIntro').textContent = ot('editionIntroMezczyzna');
    el('reflectionPromptLabel').textContent = ot('reflectionPromptMezczyzna');
    el('prayerHeading').textContent = ot('prayerHeading');
    el('prayerPromptLabel').textContent = ot('prayerPrompt');
    el('gratitudePromptLabel').textContent = ot('gratitudePrompt');
    el('lifeHeading').textContent = ot('lifeHeadingMezczyzna');
    el('servicePromptLabel').textContent = ot('servicePromptMezczyzna');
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
  el('progressText').textContent = ot('habitProgress', { done: doneCount, total: HABIT_LABELS.length });
  el('progressTrack').setAttribute('aria-valuenow', String(doneCount));
  el('progressFill').style.width = `${Math.round((doneCount / HABIT_LABELS.length) * 100)}%`;
}

function updateBibleProgressRing() {
  const pctEl = el('bibleProgressPct');
  const daysEl = el('bibleProgressDays');
  const boxEl = el('bibleProgressRingBox');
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
  const pct = count === 0 ? 0 : Math.max(1, Math.min(100, Math.round((count / 365) * 100)));
  const circumference = 402.124;
  ringEl.style.strokeDashoffset = (circumference * (1 - count / 365)).toFixed(2);
  if (daysEl) daysEl.textContent = `${count} / 365 dni`;

  const prevPct = state.lastBiblePct;
  const prevCount = state.lastBibleCount;
  state.lastBiblePct = pct;
  state.lastBibleCount = count;

  const reduced = document.documentElement.classList.contains('reduce-motion') ||
    (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  if (state.bibleAnimFrame) cancelAnimationFrame(state.bibleAnimFrame);

  if (prevPct === null || prevPct === pct || reduced || typeof requestAnimationFrame !== 'function') {
    pctEl.textContent = `${pct}%`;
  } else {
    const startPct = prevPct;
    const diff = pct - startPct;
    const duration = 520;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      pctEl.textContent = `${Math.round(startPct + diff * eased)}%`;
      if (p < 1) {
        state.bibleAnimFrame = requestAnimationFrame(tick);
      } else {
        pctEl.textContent = `${pct}%`;
        state.bibleAnimFrame = 0;
      }
    };
    state.bibleAnimFrame = requestAnimationFrame(tick);
  }

  if (boxEl && prevCount !== null && count > prevCount && !reduced) {
    boxEl.classList.remove('is-celebrating');
    void boxEl.offsetWidth;
    boxEl.classList.add('is-celebrating');
    clearTimeout(state.bibleBurstTimer);
    state.bibleBurstTimer = setTimeout(() => {
      boxEl.classList.remove('is-celebrating');
    }, 950);
  }
}

function buildHabitsCheckboxes() {
  const container = el('habitsContainer');
  container.replaceChildren();
  const localizedHabits = getOrganizerHabitLabels();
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
    span.textContent = localizedHabits[idx] || labelText;
    label.append(cb, span);
    container.append(label);
  });
  extApi?.onHabitsRebuilt?.();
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

const TILE_SVG_ICON_PATHS = Object.freeze({
  rules: ['M3 10.5 12 3l9 7.5', 'M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5'],
  devotion: ['M12 5.5c-2.2-1.4-5.2-1.8-8-1.2a1 1 0 0 0-.8 1v12.8a1 1 0 0 0 1.2 1c2.5-.5 5.4-.1 7.6 1.2m0-14.8c2.2-1.4 5.2-1.8 8-1.2a1 1 0 0 1 .8 1v12.8a1 1 0 0 1-1.2 1c-2.5-.5-5.4-.1-7.6 1.2m0-14.8v14.8'],
  biblePlan: ['M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19v18H6.5a2.5 2.5 0 0 0-2.5 2.5Z', 'M8 7h7', 'M8 11h7'],
  prayer: ['M12 20.5s-7-4.5-8.5-9A5 5 0 0 1 12 6.8a5 5 0 0 1 8.5 4.7c-1.5 4.5-8.5 9-8.5 9Z'],
  tasksHabits: ['M4 4h16v16H4z', 'm8.5 12.2 2.4 2.4 4.8-5.1'],
  lifeEvening: ['M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z'],
  monthPlan: ['M3 5h18v16H3z', 'M8 3v4', 'M16 3v4', 'M3 10h18'],
  goals: ['M12 3v3', 'M12 18v3', 'M4.9 4.9l2.1 2.1', 'M17 17l2.1 2.1', 'M3 12h3', 'M18 12h3', 'M12 12a3 3 0 1 0 0-.01'],
  yearCal: ['M3 5h18v16H3z', 'M3 10h18', 'M8 14h2', 'M14 14h2', 'M8 18h2'],
  printQr: ['M6 9V3h12v6', 'M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2', 'M6 14h12v7H6z'],
  radio: ['M4.9 19.1a10 10 0 0 1 0-14.2', 'M7.8 16.2a6 6 0 0 1 0-8.4', 'M16.2 7.8a6 6 0 0 1 0 8.4', 'M19.1 4.9a10 10 0 0 1 0 14.2', 'M12 12h.01'],
  ecosystem: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M3.6 9h16.8', 'M3.6 15h16.8', 'M12 3a14 14 0 0 1 0 18', 'M12 3a14 14 0 0 0 0 18']
});

function createOutlineSvg(pathsArr, size = 18) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.9');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  for (const d of (pathsArr || [])) {
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  }
  return svg;
}

function syncBookTrackActiveHeight() {
  const track = el('organizerBookTrack');
  if (!track) return;
  const run = () => {
    const activeCard = track.querySelector(`[data-tile-panel="${state.activeTileId}"] .single-tile-card`);
    if (activeCard) {
      const h = Math.max(360, activeCard.offsetHeight || 0);
      track.style.setProperty('--active-slide-h', `${h}px`);
    }
  };
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run);
  else run();
}

function renderDrawerOrganizerShortcuts() {
  const host = el('drawerAllTilesGrid');
  if (!host) return;
  host.replaceChildren();
  TILE_CATALOG.forEach((tile, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    const icoWrap = document.createElement('span');
    icoWrap.className = 'drawer-tile-ico';
    icoWrap.setAttribute('aria-hidden', 'true');
    icoWrap.appendChild(createOutlineSvg(TILE_SVG_ICON_PATHS[tile.id] || TILE_SVG_ICON_PATHS.rules, 17));
    const txt = document.createElement('span');
    txt.textContent = `${idx + 1}. ${tile.title}`;
    b.append(icoWrap, txt);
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

  el('focusedTileIndicator').textContent = ot('pageIndicator', { cur: safeIdx + 1, total: TILE_CATALOG.length });

  const monthUnlocked = canEditMonthIndex(state.monthListIdx) || state.currentDayReadOnlyHistory;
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

  syncBookTrackActiveHeight();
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
  if (!options || !options.silent) {
    trackOrganizerEvent('organizer_tile_open', {
      content_type: 'organizer_tile',
      tile_id: String(tileId || '').slice(0, 40)
    });
  }
}

/* ============================================================
   PRAWY PANEL KRAWĘDZIOWY (PRZYCISKI WYWOŁUJĄCE -> 1 OKNO DEDYKOWANE)
   ============================================================ */
const DRAWER_SUBPANEL_KEY_MAP = Object.freeze({
  calendar: 'drawerCalendar',
  habits: 'drawerHabits',
  pages: 'drawerPages',
  account: 'drawerAccount',
  data: 'drawerData',
  reminders: 'drawerReminders',
  tools: 'drawerTools'
});

const DRAWER_SUBPANEL_TITLES = Object.freeze({
  calendar: 'Kalendarz i wybór dnia',
  habits: 'Postęp nawyków',
  pages: 'Nawigacja po stronach',
  account: 'Edycja, wygląd i konto',
  data: 'Twoje dane, PDF i konto',
  reminders: 'Przypomnienia i Kalendarz Google',
  tools: 'Szukaj i Zainstaluj'
});

function showDrawerMenuView() {
  const menu = el('drawerMenuView');
  const panel = el('drawerPanelView');
  if (menu) menu.hidden = false;
  if (panel) panel.hidden = true;
  document.querySelectorAll('#drawerPanelView .drawer-subpanel').forEach((sec) => {
    sec.hidden = true;
  });
  const titleEl = el('rightDrawerTitle');
  if (titleEl) titleEl.textContent = 'Opcje organizera';
}

function openDrawerSubView(viewKey) {
  const key = DRAWER_SUBPANEL_TITLES[viewKey] ? viewKey : 'calendar';
  const menu = el('drawerMenuView');
  const panel = el('drawerPanelView');
  if (menu) menu.hidden = true;
  if (panel) panel.hidden = false;
  document.querySelectorAll('#drawerPanelView .drawer-subpanel').forEach((sec) => {
    sec.hidden = sec.dataset.drawerView !== key;
  });
  const titleEl = el('rightDrawerTitle');
  if (titleEl) titleEl.textContent = DRAWER_SUBPANEL_KEY_MAP[key] ? ot(DRAWER_SUBPANEL_KEY_MAP[key]) : DRAWER_SUBPANEL_TITLES[key];
  const backBtn = el('drawerBackToMenuBtn');
  if (backBtn && typeof backBtn.focus === 'function') backBtn.focus();
}

function openRightDrawer() {
  state.drawerReturnFocusEl = document.activeElement;
  renderDrawerOrganizerShortcuts();
  showDrawerMenuView();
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

  getOrganizerWeekdayShorts().forEach((wd, i) => {
    const sm = document.createElement('small');
    sm.textContent = wd;
    if (i === 6) sm.className = 'sabbath-col';
    grid.append(sm);
  });

  const meta = currentMonthMeta();
  const firstWd = getMonthFirstWeekdayForYear(meta.year, meta.monthIndex);
  for (let i = 0; i < firstWd; i++) grid.append(document.createElement('span'));

  const daysInMonth = getDaysInMonthForYear(meta.year, meta.monthIndex);
  const editableMonth = canEditMonthIndex(state.monthListIdx);

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = formatOrganizerDateForYear(meta.year, meta.monthIndex + 1, d);
    const parsed = parseOrganizerDate(dateStr);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cal-day';
    btn.textContent = String(d);
    if (d === state.day) btn.classList.add('selected');
    if (parsed && parsed.weekday === 6) btn.classList.add('sabbath-day');
    const saved = state.auth.authenticated
      ? state.monthEntriesMap.has(dateStr)
      : (Boolean(meta.openFree) && Boolean(readStorageJson(LOCAL_DAY_PREFIX + dateStr)));
    if (saved) btn.classList.add('has-note');
    if (!editableMonth && !saved) btn.classList.add('locked');
    const dayFeasts = isBiblicalFeastsEnabled() ? getBiblicalFeastsForDate(dateStr) : [];
    const loc = getOrganizerLocale();
    const feastTitles = dayFeasts.map((f) => f.title?.[loc] || f.title?.pl || f.id).join(' • ');
    if (dayFeasts.length > 0) {
      btn.classList.add('has-feast');
      btn.title = feastTitles;
    }

    btn.setAttribute('aria-pressed', d === state.day ? 'true' : 'false');
    btn.setAttribute(
      'aria-label',
      `${d} ${meta.label}${feastTitles ? ` • ${feastTitles}` : ''}${!editableMonth && !saved ? ' – dostęp dla patronów' : ''}`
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
    ORGANIZER_MONTHS_LIST.forEach((m, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = getOrganizerMonthName(idx) || m.label;
      select.append(opt);
    });
  } else {
    Array.from(select.options).forEach((opt, idx) => {
      opt.textContent = getOrganizerMonthName(idx) || ORGANIZER_MONTHS_LIST[idx]?.label || opt.textContent;
    });
  }
  select.value = String(state.monthListIdx);
  const monthLabel = getOrganizerMonthName(state.monthListIdx) || currentMonthMeta().label;
  el('monthHeading').textContent = monthLabel;
  if (el('pageMonthHeading')) el('pageMonthHeading').textContent = monthLabel;
  const planSuffix = getOrganizerLocale() === 'en' ? 'Plan & Summary' : (getOrganizerLocale() === 'de' ? 'Plan & Rückblick' : 'Plan i podsumowanie');
  el('monthlyFormHeading').textContent = `${monthLabel} — ${planSuffix}`;
  el('prevMonthBtn').disabled = state.monthListIdx === 0;
  el('nextMonthBtn').disabled = state.monthListIdx === ORGANIZER_MONTHS_LIST.length - 1;
  if (el('pagePrevMonthBtn')) el('pagePrevMonthBtn').disabled = state.monthListIdx === 0;
  if (el('pageNextMonthBtn')) el('pageNextMonthBtn').disabled = state.monthListIdx === ORGANIZER_MONTHS_LIST.length - 1;

  renderMonthGridInto(el('calendarGrid'), true);
  renderMonthGridInto(el('pageCalendarGrid'), false);
  extApi?.onCalendarRendered?.(el('calendarGrid'));
  extApi?.onCalendarRendered?.(el('pageCalendarGrid'));
}

function renderAnnualCalendar() {
  const host = el('annualCalendarGrid');
  if (!host) return;
  host.replaceChildren();
  ORGANIZER_MONTHS_LIST.forEach((mMeta, listIdx) => {
    const card = document.createElement('section');
    card.className = 'mini-month';
    const titleBtn = document.createElement('button');
    titleBtn.type = 'button';
    titleBtn.style.width = '100%';
    titleBtn.style.justifyContent = 'space-between';
    titleBtn.style.marginBottom = '8px';
    const labelSpan = document.createElement('span');
    labelSpan.textContent = getOrganizerMonthName(listIdx) || mMeta.label;
    const tagSpan = document.createElement('small');
    const loc = getOrganizerLocale();
    tagSpan.textContent = mMeta.openFree || state.auth.hasYearAccess ? (loc === 'en' ? 'Open' : (loc === 'de' ? 'Offen' : 'Otwarty')) : (loc === 'en' ? 'Patrons' : (loc === 'de' ? 'Förderer' : 'Patroni'));
    titleBtn.append(labelSpan, tagSpan);
    titleBtn.addEventListener('click', () => {
      state.monthListIdx = listIdx;
      state.day = 1;
      loadCurrentMonthAndDay();
      openSingleTile('monthPlan');
    });

    const cal = document.createElement('div');
    cal.className = 'mini-cal';
    getOrganizerWeekdayShorts().forEach((wd, i) => {
      const s = document.createElement('strong');
      s.textContent = wd;
      if (i === 6) s.className = 'sab';
      cal.append(s);
    });
    const firstWd = getMonthFirstWeekdayForYear(mMeta.year, mMeta.monthIndex);
    for (let i = 0; i < firstWd; i++) cal.append(document.createElement('span'));
    const count = getDaysInMonthForYear(mMeta.year, mMeta.monthIndex);
    for (let d = 1; d <= count; d++) {
      const sp = document.createElement('span');
      sp.textContent = String(d);
      if ((firstWd + d - 1) % 7 === 6) sp.className = 'sab';
      if (isBiblicalFeastsEnabled()) {
        const dStr = formatOrganizerDateForYear(mMeta.year, mMeta.monthIndex + 1, d);
        const dayFeasts = getBiblicalFeastsForDate(dStr);
        if (dayFeasts.length > 0) {
          sp.classList.add('has-feast');
          sp.title = dayFeasts.map((f) => f.title?.[loc] || f.title?.pl || f.id).join(' • ');
        }
      }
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

function isBiblicalFeastsEnabled() {
  return hasActivePatronAccess() && Boolean(state.prefs?.showBiblicalFeasts);
}

function syncFeastsPreferenceUi() {
  const isPatron = hasActivePatronAccess();
  const enabled = isPatron && Boolean(state.prefs?.showBiblicalFeasts);
  const loc = getOrganizerLocale();
  const pairs = [
    { cb: el('biblicalFeastsPref'), card: el('prefsFeastsCard'), hint: el('prefsFeastsHint'), badge: el('prefsFeastsBadge'), lbl: el('biblicalFeastsPrefLbl') },
    { cb: el('drawerBiblicalFeastsPref'), card: el('drawerFeastsSettingCard'), hint: el('drawerFeastsHint'), badge: el('drawerFeastsBadge'), lbl: el('drawerBiblicalFeastsLbl') }
  ];
  for (const p of pairs) {
    if (p.badge) p.badge.textContent = ot('feastsPremiumBadge');
    if (p.lbl) p.lbl.textContent = ot('feastsToggleLabel');
    if (p.cb) {
      p.cb.disabled = !isPatron;
      p.cb.checked = enabled;
    }
    if (p.card) p.card.classList.toggle('is-locked', !isPatron);
    if (p.hint) p.hint.textContent = isPatron ? ot('feastsUnlockedHint') : ot('feastsLockedHint');
  }
  const unlockBtn = el('btnUnlockFeastsPromo');
  if (unlockBtn) {
    unlockBtn.hidden = isPatron;
    unlockBtn.textContent = ot('feastsUnlockBtn');
  }
  const pill = el('startBiblicalFeastPill');
  if (pill) {
    const feastsNow = enabled ? getBiblicalFeastsForDate(currentDateStr()) : [];
    pill.hidden = feastsNow.length === 0;
    if (feastsNow.length > 0) {
      const first = feastsNow[0];
      pill.textContent = ot('feastsStartPill', {
        icon: '🕯️',
        title: first.title?.[loc] || first.title?.pl || '',
        hebrew: first.hebrewDate?.[loc] || first.hebrewDate?.pl || ''
      });
    }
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
          : 'Konto (XII 2026 & I 2027)';
    badge.textContent = `${state.auth.name || state.auth.localDisplayName || state.auth.email || 'Zalogowano'} • ${roleLabel}`;
    authBtn.textContent = ot('logoutBtn');
    authBtn.classList.remove('primary');
    if (drawerAuthBtn) {
      drawerAuthBtn.textContent = ot('logoutBtn');
      drawerAuthBtn.classList.remove('primary');
    }
    delAccountBtn.hidden = false;

    if (state.auth.hasYearAccess) {
      drawerSummary.textContent = `Pełny okres 2026–2027 odblokowany (${roleLabel}).`;
      pdfBtn.textContent = 'Pobierz pełne wydanie 396 stron PDF (A5) ↗';
      pdfStatus.textContent = 'Status patrona/mecenasa pozwala na pobranie pełnego wydania 396 stron A5.';
    } else {
      drawerSummary.textContent = state.auth.revoked || state.auth.expired
        ? 'Patronat wygasł/cofnięty: zachowano odczyt i eksport własnych notatek.'
        : 'Grudzień 2026 i styczeń 2027 otwarte. Luty–grudzień 2027 dla patronów.';
    }
  } else {
    badge.textContent = 'Gość • Grudzień 2026 & Styczeń 2027 otwarte';
    authBtn.textContent = ot('loginBtn');
    authBtn.classList.add('primary');
    if (drawerAuthBtn) {
      drawerAuthBtn.textContent = ot('loginBtn');
      drawerAuthBtn.classList.add('primary');
    }
    delAccountBtn.hidden = true;
    drawerSummary.textContent = 'Grudzień 2026 i styczeń 2027 otwarte bez logowania. Luty–grudzień 2027 dla patronów.';
  }
  syncFeastsPreferenceUi();

  const localJan = listLocalJanuaryEntries();
  el('localImportBanner').hidden = !(state.auth.authenticated && localJan.length > 0 && !isLocalImportDismissedFor(localJan));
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
      const readingSuffix = data.lesson.reading ? ` • Czytanie: ${data.lesson.reading}` : '';
      statusEl.textContent = `Opublikowana lekcja: ${data.lesson.title}${readingSuffix}`;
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
  const meta = currentMonthMeta();

  if (el('heroYearLabel')) el('heroYearLabel').textContent = String(meta.year);
  if (el('brandEditionTag')) {
    const isFemale = state.prefs.edition !== 'mezczyzna';
    el('brandEditionTag').textContent = ot(isFemale ? 'brandKobieta' : 'brandMezczyzna', { year: meta.year });
  }

  const dayCap = parsed.formattedPl.charAt(0).toUpperCase() + parsed.formattedPl.slice(1);
  el('activeDatePill').textContent = `${parsed.day} ${meta.label} • Dzień ${String(parsed.dayNumber).padStart(3, '0')} / 365`;
  el('dayDateHeadingDevotion').textContent = `${dayCap.toUpperCase()} • DZIEŃ ${String(parsed.dayNumber).padStart(3, '0')} / 365`;
  el('biblePlanDayLabel').textContent = `Wybrany dzień roku: ${String(parsed.dayNumber).padStart(3, '0')} / 365 (${dayCap})`;
  el('jumpDayNumInput').value = String(parsed.dayNumber);

  const canPrev = dateStr > '2026-12-01';
  const canNext = dateStr < '2027-12-31';
  document.querySelectorAll('[data-day-nav="prev"]').forEach((b) => { b.disabled = !canPrev; });
  document.querySelectorAll('[data-day-nav="next"]').forEach((b) => { b.disabled = !canNext; });
  el('drawerPrevDayBtn').disabled = !canPrev;
  el('drawerNextDayBtn').disabled = !canNext;

  const sab = getSabbathNotice(dateStr);
  const sabNode = el('sabbathNoticeDevotion');
  sabNode.hidden = !sab;
  sabNode.textContent = sab || '';
  syncFeastsPreferenceUi();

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
  let dayEditable = canEditMonthIndex(state.monthListIdx);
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
    if (!currentMonthMeta().openFree) {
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
    applyMonthFormToDom(
      state.currentMonthly,
      state.auth.authenticated ? Boolean(monthPayload?.editable) : Boolean(currentMonthMeta().openFree)
    );
    setSaveStatusText(
      readOnlyHistory
        ? 'Podgląd archiwalnych notatek (tylko do odczytu).'
        : state.auth.authenticated
          ? 'Zsynchronizowano z kontem.'
          : 'Tryb lokalny (grudzień 2026 i styczeń 2027 w przeglądarce).'
    );
  }

  renderMonthSelectorAndCalendar();
  renderActiveSingleTileVisibility();
  fetchDevotionForDate(dateStr);
  extApi?.onDateOrMonthChanged?.();
}

async function saveCurrentDay() {
  if (!state.currentDayEditable) return;
  const dateStr = currentDateStr();
  const payload = readDayFormFromDom();

  if (!state.auth.authenticated) {
    if (!isOpenFreeOrganizerDate(dateStr)) return;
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
    if (!currentMonthMeta().openFree) return;
    writeStorageJson(LOCAL_MONTH_PREFIX + monthKey, payload);
    el('monthSaveStatus').textContent = `Zapisano plan (${currentMonthMeta().label}) lokalnie.`;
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
  const prevFeasts = Boolean(state.prefs.showBiblicalFeasts);
  state.prefs = { ...state.prefs, ...prefsPatch };
  if (!hasActivePatronAccess()) {
    state.prefs.showBiblicalFeasts = false;
  }
  writeStorageJson(LOCAL_PREF_KEY, state.prefs);
  applyAppearanceAndEdition();
  syncFeastsPreferenceUi();
  if (Boolean(state.prefs.showBiblicalFeasts) !== prevFeasts || Object.prototype.hasOwnProperty.call(prefsPatch || {}, 'showBiblicalFeasts')) {
    renderMonthSelectorAndCalendar();
    updateStaticDayMeta();
    extApi?.onDateOrMonthChanged?.();
  }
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
  const prevAuthKey = `${state.auth.authenticated}:${state.auth.uid || ''}:${state.auth.tier}:${state.auth.hasYearAccess}:${state.auth.localDisplayName}`;
  const isInitial = !state.initialBootstrapDone;
  const localPrefs = readStorageJson(LOCAL_PREF_KEY, null);
  if (localPrefs) state.prefs = { ...state.prefs, ...localPrefs };

  const localSnap = resolveLocalLuminaSnapshot();
  if (localSnap.name) {
    state.auth.localDisplayName = localSnap.name;
    applyAppearanceAndEdition();
  } else if (!localSnap.authenticatedHint) {
    state.auth.localDisplayName = '';
  }

  const token = await resolveFirebaseIdToken();
  state.auth.idToken = token;

  // Odswiez snapshot jeszcze raz po waitForAuthReady()
  const postTokenSnap = resolveLocalLuminaSnapshot();
  if (postTokenSnap.name) {
    state.auth.localDisplayName = postTokenSnap.name;
  } else if (!token && !postTokenSnap.authenticatedHint) {
    state.auth.localDisplayName = '';
  }

  try {
    const resp = await apiFetch('/api/organizer/bootstrap');
    if (resp.ok) {
      const data = await resp.json();
      state.auth.authenticated = Boolean(data.authenticated && data.user?.uid);
      state.auth.uid = data.user?.uid || null;
      state.auth.name = data.user?.name || state.auth.localDisplayName || '';
      if (state.auth.name) state.auth.localDisplayName = state.auth.name;
      state.auth.email = data.user?.email || postTokenSnap.email || '';
      state.auth.hasYearAccess = Boolean(data.access?.hasYearAccess);
      state.auth.tier = data.access?.tier || 'anonymous';
      state.auth.revoked = Boolean(data.access?.revoked);
      state.auth.expired = Boolean(data.access?.expired);
      state.auth.csrfToken = data.csrfToken || '';
      if (state.auth.authenticated && data.preferences) {
        state.prefs = { ...state.prefs, ...data.preferences };
      }
      if (data.supportPromo && typeof data.supportPromo === 'object') {
        state.supportPromo.lastShownAt = Math.max(
          state.supportPromo.lastShownAt || 0,
          Number(data.supportPromo.lastShownAt) || 0
        );
        state.supportPromo.lastDismissedAt = Math.max(
          state.supportPromo.lastDismissedAt || 0,
          Number(data.supportPromo.lastDismissedAt) || 0
        );
      }
      if (state.auth.authenticated && state.auth.idToken && window.CCProManager && typeof window.CCProManager.syncFromServer === 'function') {
        try {
          await Promise.race([
            window.CCProManager.syncFromServer(state.auth.idToken),
            new Promise((r) => setTimeout(r, 1500))
          ]);
        } catch {}
      }
      try {
        extApi?.onBootstrapData?.(data);
      } catch (extErr) {
        console.warn('[Organizer] onBootstrapData non-fatal:', extErr?.message || extErr);
      }
    }
  } catch {
    state.auth.authenticated = false;
    state.auth.hasYearAccess = false;
  }

  state.initialBootstrapDone = true;
  const nextAuthKey = `${state.auth.authenticated}:${state.auth.uid || ''}:${state.auth.tier}:${state.auth.hasYearAccess}:${state.auth.localDisplayName}`;
  applyAppearanceAndEdition();
  updateAuthUi();
  renderMonthSelectorAndCalendar();
  extApi?.onDateOrMonthChanged?.();
  if (isInitial || prevAuthKey !== nextAuthKey) {
    await Promise.all([loadCurrentMonthAndDay(), loadGoals()]);
  }

  const modal = el('preferencesModal');
  if (!state.prefs.onboardingDone && modal && typeof modal.showModal === 'function' && !modal.open) {
    modal.showModal();
  }
  if (hasActivePatronAccess() && state.supportPromo.open) {
    closeSupportPromoBanner('patron_active', { skipPersist: true });
  } else {
    scheduleSupportPromoCheck();
  }
}

async function handleLoginLogout() {
  if (state.auth.authenticated || state.auth.localDisplayName || state.auth.eventUser) {
    if (typeof window.ccLogout === 'function') await window.ccLogout();
    state.auth.idToken = '';
    state.auth.csrfToken = '';
    state.auth.authenticated = false;
    state.auth.name = '';
    state.auth.localDisplayName = '';
    state.auth.eventUser = null;
    state.auth.hasYearAccess = false;
    state.monthEntriesMap.clear();
    applyAppearanceAndEdition();
    updateAuthUi();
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
    scope: 'local_dec2026_jan2027',
    preferences: state.prefs,
    annualGoals: readStorageJson(LOCAL_GOALS_KEY, null),
    december2026Plan: readStorageJson(LOCAL_MONTH_PREFIX + '2026-12', null),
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
  const btn = el('btnConfirmImportLocal');
  if (btn) btn.disabled = true;
  try {
    const resp = await apiFetch('/api/organizer/import-local', {
      method: 'POST',
      body: JSON.stringify({ explicitConsent: true, overwrite: false, entries })
    });
    if (resp.ok) {
      const res = await resp.json().catch(() => ({ importedCount: 0 }));
      try {
        for (const item of entries) {
          localStorage.removeItem(LOCAL_DAY_PREFIX + item.entryDate);
        }
        localStorage.removeItem(LOCAL_IMPORT_DISMISSED_KEY);
      } catch {}
      state.importDismissed = true;
      el('localImportBanner').hidden = true;
      setSaveStatusText(
        res.importedCount > 0
          ? `Przeniesiono lokalne wpisy na Twoje konto (${res.importedCount}).`
          : 'Wpisy są już zapisane na Twoim koncie — wyczyszczono lokalną kopię.'
      );
      await loadCurrentMonthAndDay();
    } else {
      const err = await resp.json().catch(() => ({}));
      const msg = err.error || `Nie udało się przenieść notatek (HTTP ${resp.status}).`;
      setSaveStatusText(msg);
      alert(msg);
    }
  } catch {
    alert('Import nie powiódł się.');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function jumpToOrganizerDateStr(dateStr) {
  const parsed = parseOrganizerDate(dateStr);
  if (!parsed) return false;
  const listIdx = ORGANIZER_MONTHS_LIST.findIndex((m) => m.key === parsed.monthKey);
  if (listIdx === -1) return false;
  state.monthListIdx = listIdx;
  state.day = parsed.day;
  loadCurrentMonthAndDay();
  return true;
}

function stepDay(delta) {
  const cur = parseOrganizerDate(currentDateStr());
  if (!cur) return;
  const utc = new Date(Date.UTC(cur.year, cur.month - 1, cur.day + delta));
  const nextStr = `${utc.getUTCFullYear()}-${String(utc.getUTCMonth() + 1).padStart(2, '0')}-${String(utc.getUTCDate()).padStart(2, '0')}`;
  if (isValidOrganizerDate(nextStr)) {
    jumpToOrganizerDateStr(nextStr);
  }
}

function wireEvents() {
  buildHabitsCheckboxes();
  updateLiveWarsawClock();
  setInterval(updateLiveWarsawClock, 30000);

  // Left + Right Edge Drawers (dwupoziomowe menu prawej szuflady)
  el('leftEdgeTriggerBtn').addEventListener('click', openLeftEcosystemEdgePanel);
  el('openRightOrganizerBtn').addEventListener('click', openRightDrawer);
  el('closeRightOrganizerBtn').addEventListener('click', closeRightDrawer);
  el('rightDrawerBackdrop').addEventListener('click', closeRightDrawer);
  document.querySelectorAll('#drawerMenuView [data-drawer-open]').forEach((btn) => {
    btn.addEventListener('click', () => openDrawerSubView(btn.dataset.drawerOpen));
  });
  if (el('drawerBackToMenuBtn')) {
    el('drawerBackToMenuBtn').addEventListener('click', showDrawerMenuView);
  }
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && !el('rightOrganizerDrawer').hidden) {
      closeRightDrawer();
    }
  });
  // Preferences Modal helper (dostępny z szuflady „Więcej”)
  const modal = el('preferencesModal');
  const openPreferencesModal = () => {
    if (!modal) return;
    const form = el('prefForm');
    const r = form.querySelector(`input[name="edition"][value="${state.prefs.edition}"]`);
    if (r) r.checked = true;
    const th = form.querySelector(`input[name="appearance"][value="${state.prefs.theme === 'dark' ? 'dark' : 'light'}"]`);
    if (th) th.checked = true;
    el('motionPref').checked = state.prefs.motion === 'reduced';
    syncFeastsPreferenceUi();
    modal.showModal();
  };

  el('drawerBiblicalFeastsPref')?.addEventListener('change', async (ev) => {
    if (!hasActivePatronAccess()) {
      ev.currentTarget.checked = false;
      syncFeastsPreferenceUi();
      openSupportPromoBanner();
      return;
    }
    await savePreferences({ showBiblicalFeasts: Boolean(ev.currentTarget.checked) });
  });
  el('btnUnlockFeastsPromo')?.addEventListener('click', () => {
    closeRightDrawer();
    openSupportPromoBanner();
  });
  el('startBiblicalFeastPill')?.addEventListener('click', () => {
    openSingleTile('yearCal');
  });

  el('drawerThemeBtn').addEventListener('click', () => {
    savePreferences({ theme: state.prefs.theme === 'dark' ? 'light' : 'dark' });
  });
  el('drawerPrefsBtn').addEventListener('click', () => {
    closeRightDrawer();
    openPreferencesModal();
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

  // Quick edition toggles (wyłącznie w szufladzie „Więcej”, plus ewentualne stare przyciski)
  if (el('btnEditionKobieta')) {
    el('btnEditionKobieta').addEventListener('click', () => savePreferences({ edition: 'kobieta', onboardingDone: true }));
  }
  if (el('btnEditionMezczyzna')) {
    el('btnEditionMezczyzna').addEventListener('click', () => savePreferences({ edition: 'mezczyzna', onboardingDone: true }));
  }
  el('drawerEdKobieta').addEventListener('click', () => savePreferences({ edition: 'kobieta', onboardingDone: true }));
  el('drawerEdMezczyzna').addEventListener('click', () => savePreferences({ edition: 'mezczyzna', onboardingDone: true }));

  if (el('openPreferences')) {
    el('openPreferences').addEventListener('click', openPreferencesModal);
  }
  el('closePrefsBtn').addEventListener('click', async () => {
    await savePreferences({ onboardingDone: true });
    modal.close();
    scheduleSupportPromoCheck();
  });
  el('prefForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const form = ev.currentTarget;
    const ed = form.querySelector('input[name="edition"]:checked')?.value === 'mezczyzna' ? 'mezczyzna' : 'kobieta';
    const app = form.querySelector('input[name="appearance"]:checked')?.value === 'dark' ? 'dark' : 'light';
    const mot = el('motionPref').checked ? 'reduced' : 'auto';
    const showFeasts = hasActivePatronAccess() ? Boolean(el('biblicalFeastsPref')?.checked) : false;
    await savePreferences({ edition: ed, theme: app, motion: mot, showBiblicalFeasts: showFeasts, onboardingDone: true });
    modal.close();
    scheduleSupportPromoCheck();
  });

  if (el('themeToggle')) {
    el('themeToggle').addEventListener('click', () => {
      savePreferences({ theme: state.prefs.theme === 'dark' ? 'light' : 'dark' });
    });
  }
  el('authBtn').addEventListener('click', handleLoginLogout);
  if (el('drawerAuthBtn')) el('drawerAuthBtn').addEventListener('click', handleLoginLogout);
  document.querySelectorAll('[data-action="auth-login"]').forEach((b) => b.addEventListener('click', handleLoginLogout));
  document.querySelectorAll('[data-action="back-to-january"]').forEach((b) => b.addEventListener('click', () => {
    jumpToOrganizerDateStr(getInitialOrganizerDate());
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
  window.addEventListener('resize', () => {
    alignBookTrackToActiveSlide(true);
    syncBookTrackActiveHeight();
  });

  document.querySelectorAll('[data-open-tile]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openSingleTile(btn.dataset.openTile);
      closeRightDrawer();
    });
  });

  // Calendar controls in Right Drawer & Strona 9
  const goPrevMonth = () => {
    if (state.monthListIdx > 0) {
      state.monthListIdx -= 1;
      state.day = 1;
      loadCurrentMonthAndDay();
    }
  };
  const goNextMonth = () => {
    if (state.monthListIdx < ORGANIZER_MONTHS_LIST.length - 1) {
      state.monthListIdx += 1;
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
      syncBookTrackActiveHeight();
    });
  }
  const annualDetails = document.querySelector('details.annual-details-wrap');
  if (annualDetails) {
    annualDetails.addEventListener('toggle', syncBookTrackActiveHeight);
  }
  const missionBtn = el('btnToggleMissionSupport');
  if (missionBtn) {
    missionBtn.addEventListener('click', () => {
      const nextVisible = document.documentElement.classList.toggle('show-mission-support');
      missionBtn.setAttribute('aria-expanded', String(nextVisible));
      const lbl = el('btnToggleMissionLabel');
      if (lbl) lbl.textContent = nextVisible ? 'Ukryj Misję' : 'Misja';
      if (nextVisible) {
        const panel = document.querySelector('.cc-support-footer');
        if (panel && typeof panel.scrollIntoView === 'function') {
          try {
            panel.scrollIntoView({ behavior: state.prefs.motion === 'reduced' ? 'auto' : 'smooth', block: 'start' });
          } catch {}
        }
      }
    });
  }
  el('monthJump').addEventListener('change', (ev) => {
    state.monthListIdx = Math.max(0, Math.min(ORGANIZER_MONTHS_LIST.length - 1, Number(ev.target.value) || 0));
    state.day = 1;
    loadCurrentMonthAndDay();
  });

  el('drawerPrevDayBtn').addEventListener('click', () => stepDay(-1));
  el('drawerNextDayBtn').addEventListener('click', () => stepDay(1));
  if (el('drawerTodayBtn')) {
    el('drawerTodayBtn').addEventListener('click', () => {
      if (!state.activeTileId) state.activeTileId = 'devotion';
      jumpToOrganizerDateStr(getInitialOrganizerDate());
      closeRightDrawer();
    });
  }
  el('drawerJan1Btn').addEventListener('click', () => {
    if (!state.activeTileId) state.activeTileId = 'devotion';
    jumpToOrganizerDateStr('2027-01-01');
    closeRightDrawer();
  });
  el('drawerDec31Btn').addEventListener('click', () => {
    if (!state.activeTileId) state.activeTileId = 'devotion';
    jumpToOrganizerDateStr('2027-12-31');
    closeRightDrawer();
  });
  el('btnJumpDayNum').addEventListener('click', () => {
    const num = Math.max(1, Math.min(365, parseInt(el('jumpDayNumInput').value, 10) || 1));
    const activeYr = currentMonthMeta().year;
    const utc = new Date(Date.UTC(activeYr, 0, num));
    const candidateStr = `${utc.getUTCFullYear()}-${String(utc.getUTCMonth() + 1).padStart(2, '0')}-${String(utc.getUTCDate()).padStart(2, '0')}`;
    const targetStr = isValidOrganizerDate(candidateStr) ? candidateStr : getDateFromDayIndex2027(num - 1);
    if (targetStr) {
      if (!state.activeTileId) state.activeTileId = 'devotion';
      jumpToOrganizerDateStr(targetStr);
      closeRightDrawer();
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
    const entries = listLocalJanuaryEntries();
    try {
      localStorage.setItem(LOCAL_IMPORT_DISMISSED_KEY, computeLocalEntriesFingerprint(entries));
    } catch {}
    state.importDismissed = true;
    el('localImportBanner').hidden = true;
  });

  // Przyciski strzałek < | > dla Windows / desktop (pojedynczy stały kontroler w #bottomDockCluster)
  document.querySelectorAll('[data-page-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const step = Number(btn.dataset.pageStep);
      if (step < 0) el('btnPrevTile').click();
      else if (step > 0) el('btnNextTile').click();
    });
  });

  document.querySelectorAll('#organizerBookTrack [data-field]').forEach((node) => {
    node.addEventListener('input', () => {
      state.lastUserTypingAt = Date.now();
      scheduleSaveDay();
    });
    if (node.type === 'checkbox') {
      node.addEventListener('change', () => {
        if (node.id === 'fieldBibleDone') updateBibleProgressRing();
        scheduleSaveDay();
      });
    }
  });
  document.querySelectorAll('[data-month-field]').forEach((node) => node.addEventListener('input', () => {
    state.lastUserTypingAt = Date.now();
    scheduleSaveMonth();
  }));
  document.querySelectorAll('[data-goal-field]').forEach((node) => node.addEventListener('input', () => {
    state.lastUserTypingAt = Date.now();
    scheduleSaveGoals();
  }));

  initSupportPromoModule();
  initHeaderRadioControl();
  window.addEventListener('lumina-auth-state', (ev) => {
    const det = ev?.detail || null;
    if (det && det.user) {
      const candidate = det.profile?.name || det.profile?.displayName || det.user?.displayName || det.user?.name || '';
      state.auth.eventUser = {
        uid: det.user.uid || null,
        name: String(candidate).trim(),
        email: det.user.email || det.profile?.email || ''
      };
      if (candidate) state.auth.localDisplayName = String(candidate).trim();
    } else if (det && det.user === null) {
      state.auth.eventUser = null;
      if (!window.__CC_ORGANIZER_TEST_TOKEN) {
        state.auth.localDisplayName = '';
        state.auth.authenticated = false;
        state.auth.name = '';
      }
    } else {
      const snap = resolveLocalLuminaSnapshot();
      state.auth.localDisplayName = snap.name || '';
    }
    applyAppearanceAndEdition();
    updateAuthUi();
    refreshBootstrapAndData();
  });

  window.addEventListener('storage', (e) => {
    if (['lumina_user_session', 'lumina_current_user', 'lumina_current_user_profile', 'cc_lumina_identity_v1'].includes(e.key)) {
      refreshBootstrapAndData();
    }
  });
}

const RADIO_STATIONS = Object.freeze([
  { id: 'prcc', name: 'Polskie Radio CC', streamUrl: 'https://stream.zeno.fm/vz96pvl3pnktv' },
  { id: 'cc', name: 'Christian Culture', streamUrl: 'https://stream.zeno.fm/umej2cuqncluv' },
  { id: 'biblia', name: 'Biblia Audio', streamUrl: 'https://stream.zeno.fm/gn3uhltrrytuv' }
]);

function initHeaderRadioControl() {
  const hdrBtn = el('headerRadioToggleBtn');
  const card = el('organizerRadioPlayer');
  if (!hdrBtn && !card) return;

  const mainBtn = el('radioMainPlayBtn');
  const prevBtn = el('radioPrevStationBtn');
  const nextBtn = el('radioNextStationBtn');
  const titleEl = el('radioActiveTitle');
  const statusEl = el('radioLiveStatus');
  const muteBtn = el('radioMuteBtn');
  const volSlider = el('radioVolumeSlider');
  const tabs = [...document.querySelectorAll('.org-radio-tab[data-radio-station]')];

  let audio = null;
  let playing = false;
  let stationIdx = 0;
  let muted = false;
  let volume = 0.85;

  const togglePlayStopIcons = (btnEl, isPlaying) => {
    if (!btnEl) return;
    btnEl.classList.toggle('is-playing', isPlaying);
    btnEl.setAttribute('aria-pressed', String(isPlaying));
    const pIco = btnEl.querySelector('.radio-ico-play');
    const sIco = btnEl.querySelector('.radio-ico-stop');
    if (pIco) {
      if (isPlaying) pIco.setAttribute('hidden', '');
      else pIco.removeAttribute('hidden');
    }
    if (sIco) {
      if (isPlaying) sIco.removeAttribute('hidden');
      else sIco.setAttribute('hidden', '');
    }
  };

  const syncAllRadioUi = () => {
    state.radioPlaying = Boolean(playing);
    const station = RADIO_STATIONS[stationIdx] || RADIO_STATIONS[0];
    const effectiveVol = muted ? 0 : volume;
    const isMutedUi = muted || effectiveVol === 0;
    if (hdrBtn) {
      togglePlayStopIcons(hdrBtn, playing);
      hdrBtn.setAttribute(
        'aria-label',
        playing ? `Zatrzymaj ${station.name}` : `Włącz ${station.name}`
      );
    }
    if (card) {
      card.classList.toggle('is-playing', playing);
    }
    if (mainBtn) {
      togglePlayStopIcons(mainBtn, playing);
      mainBtn.setAttribute(
        'aria-label',
        playing ? `Zatrzymaj ${station.name}` : `Włącz ${station.name}`
      );
    }
    if (titleEl) titleEl.textContent = station.name;
    if (statusEl) statusEl.textContent = playing ? 'NA ŻYWO' : 'Wstrzymano';
    if (muteBtn) {
      muteBtn.setAttribute('aria-pressed', String(isMutedUi));
      const icoOn = muteBtn.querySelector('.vol-ico-on');
      const icoOff = muteBtn.querySelector('.vol-ico-muted');
      if (icoOn) {
        if (isMutedUi) icoOn.setAttribute('hidden', '');
        else icoOn.removeAttribute('hidden');
      }
      if (icoOff) {
        if (isMutedUi) icoOff.removeAttribute('hidden');
        else icoOff.setAttribute('hidden', '');
      }
    }
    if (volSlider) {
      volSlider.value = String(effectiveVol);
      volSlider.style.setProperty('--vol-pct', `${Math.round(effectiveVol * 100)}%`);
    }
    tabs.forEach((tab) => {
      const match = Number(tab.dataset.radioStation) === stationIdx;
      tab.classList.toggle('is-active', match);
      tab.setAttribute('aria-pressed', String(match));
    });
  };

  const ensureAudio = () => {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = 'none';
    audio.volume = muted ? 0 : volume;
    audio.muted = muted;
    audio.addEventListener('pause', () => {
      if (playing) {
        playing = false;
        syncAllRadioUi();
      }
    });
    audio.addEventListener('ended', () => {
      if (playing) stopRadio();
    });
    audio.addEventListener('error', () => {
      if (playing && audio?.getAttribute('src')) stopRadio();
    });
    return audio;
  };

  const stopRadio = () => {
    const wasPlaying = playing;
    playing = false;
    syncAllRadioUi();
    if (audio && (wasPlaying || audio.getAttribute('src'))) {
      try {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      } catch {}
    }
  };

  const startRadio = () => {
    const station = RADIO_STATIONS[stationIdx] || RADIO_STATIONS[0];
    const engine = ensureAudio();
    try {
      engine.volume = muted ? 0 : volume;
      engine.muted = muted;
      engine.src = station.streamUrl;
      playing = true;
      syncAllRadioUi();
      const p = engine.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (playing) stopRadio();
        });
      }
      trackOrganizerEvent('organizer_radio_toggle', { content_type: 'radio_live', radio_state: 'play' });
    } catch {
      stopRadio();
    }
  };

  const toggleRadioPlayback = () => {
    if (playing) {
      stopRadio();
      trackOrganizerEvent('organizer_radio_toggle', { content_type: 'radio_live', radio_state: 'stop' });
      return;
    }
    startRadio();
  };

  const selectStation = (nextIdx) => {
    const normalized = ((nextIdx % RADIO_STATIONS.length) + RADIO_STATIONS.length) % RADIO_STATIONS.length;
    stationIdx = normalized;
    syncAllRadioUi();
    if (playing) {
      startRadio();
    }
  };

  hdrBtn?.addEventListener('click', toggleRadioPlayback);
  mainBtn?.addEventListener('click', toggleRadioPlayback);
  prevBtn?.addEventListener('click', () => selectStation(stationIdx - 1));
  nextBtn?.addEventListener('click', () => selectStation(stationIdx + 1));
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => selectStation(Number(tab.dataset.radioStation || 0)));
  });
  muteBtn?.addEventListener('click', () => {
    muted = !muted;
    if (!muted && volume === 0) volume = 0.85;
    if (audio) {
      audio.muted = muted;
      audio.volume = muted ? 0 : volume;
    }
    syncAllRadioUi();
  });
  volSlider?.addEventListener('input', () => {
    const v = Math.max(0, Math.min(1, Number(volSlider.value)));
    volume = v;
    muted = v === 0;
    if (audio) {
      audio.muted = muted;
      audio.volume = v;
    }
    syncAllRadioUi();
  });

  syncAllRadioUi();
}

/* ============================================================
   CC-ONE — MODUŁ PROMOCYJNY wspieramTO (30s / 24h / Lumina sync)
   ============================================================ */
function getSupportPromoDelayMs() {
  try {
    const h = window.location.hostname;
    if ((h === '127.0.0.1' || h === 'localhost') && Number.isFinite(Number(window.__CC_ORGANIZER_TEST_PROMO_DELAY_MS))) {
      return Math.max(50, Number(window.__CC_ORGANIZER_TEST_PROMO_DELAY_MS));
    }
  } catch {}
  return SUPPORT_PROMO_DEFAULT_DELAY_MS;
}

function hasActivePatronAccess() {
  if (state.auth.hasYearAccess) return true;
  if (['patron', 'mecenas', 'owner'].includes(String(state.auth.tier || '').toLowerCase())) return true;
  try {
    const proSt = window.CCProManager?.getVerifiedStatus?.('organizer');
    if (proSt && proSt.serviceAccess === true) return true;
  } catch {}
  return false;
}

function readSupportPromoTimestamps() {
  const globalRec = readStorageJson(LOCAL_SUPPORT_PROMO_KEY, null) || {};
  const uidRec = state.auth.uid ? (readStorageJson(LOCAL_SUPPORT_PROMO_UID_PREFIX + state.auth.uid, null) || {}) : {};
  const lastShownAt = Math.max(
    Number(state.supportPromo.lastShownAt) || 0,
    Number(globalRec.lastShownAt) || 0,
    Number(uidRec.lastShownAt) || 0
  );
  const lastDismissedAt = Math.max(
    Number(state.supportPromo.lastDismissedAt) || 0,
    Number(globalRec.lastDismissedAt) || 0,
    Number(uidRec.lastDismissedAt) || 0
  );
  return { lastShownAt, lastDismissedAt };
}

async function persistSupportPromoTimestamps(patch = {}) {
  const current = readSupportPromoTimestamps();
  const next = {
    lastShownAt: Math.max(current.lastShownAt, Number(patch.lastShownAt) || 0),
    lastDismissedAt: Math.max(current.lastDismissedAt, Number(patch.lastDismissedAt) || 0)
  };
  state.supportPromo.lastShownAt = next.lastShownAt;
  state.supportPromo.lastDismissedAt = next.lastDismissedAt;
  writeStorageJson(LOCAL_SUPPORT_PROMO_KEY, next);
  if (state.auth.uid) {
    writeStorageJson(LOCAL_SUPPORT_PROMO_UID_PREFIX + state.auth.uid, next);
  }
  try {
    if (window.CCCore && typeof window.CCCore.emit === 'function') {
      window.CCCore.emit('cc:organizer:support_promo_updated', next, { crossTab: true });
    }
  } catch {}
  if (state.auth.authenticated) {
    try {
      await apiFetch('/api/organizer/preferences', {
        method: 'PUT',
        body: JSON.stringify({
          ...state.prefs,
          supportPromoLastShownAt: next.lastShownAt,
          supportPromoLastDismissedAt: next.lastDismissedAt
        })
      });
    } catch {}
  }
}

function isMediaCurrentlyPlaying() {
  if (state.radioPlaying) return true;
  try {
    const mediaEls = document.querySelectorAll('audio, video');
    for (const m of mediaEls) {
      if (m && !m.paused && !m.ended && m.readyState >= 2) return true;
    }
  } catch {}
  return false;
}

function isUserCurrentlyInQuietActivity() {
  if (['prayer', 'biblePlan', 'devotion'].includes(state.activeTileId)) return true;
  const active = document.activeElement;
  if (active) {
    const tag = (active.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active.isContentEditable) return true;
  }
  if (Date.now() - (state.lastUserTypingAt || 0) < 12_000) return true;
  return false;
}

function hasAnyOverlayOpen() {
  if (el('preferencesModal')?.open) return true;
  const drawer = el('rightOrganizerDrawer');
  if (drawer && !drawer.hidden) return true;
  if (document.querySelector('dialog.cc-mobile-edge[open]')) return true;
  if (el('ccWspieramToModal')?.classList.contains('cc-wt-open')) return true;
  return false;
}

function canShowSupportPromoNow(nowMs = Date.now()) {
  if (state.supportPromo.open) return false;
  if (hasActivePatronAccess()) return false;
  if (!state.initialBootstrapDone || !state.prefs.onboardingDone) return false;
  if (typeof document !== 'undefined' && document.hidden) return false;
  const { lastShownAt, lastDismissedAt } = readSupportPromoTimestamps();
  const lastActivityAt = Math.max(lastShownAt, lastDismissedAt);
  if (lastActivityAt > 0 && (nowMs - lastActivityAt) < SUPPORT_PROMO_COOLDOWN_MS) return false;
  if (hasAnyOverlayOpen()) return false;
  if (isMediaCurrentlyPlaying()) return false;
  if (isUserCurrentlyInQuietActivity()) return false;
  return true;
}

function setSupportPromoStep(step) {
  const invite = el('supportPromoStepInvite');
  const choices = el('supportPromoStepChoices');
  const live = el('supportPromoLiveRegion');
  const dialog = el('organizerPromoBannerSlot')?.querySelector('.support-promo-dialog');
  const isChoices = step === 'choices';
  state.supportPromo.step = isChoices ? 'choices' : 'invite';
  if (invite) invite.hidden = isChoices;
  if (choices) choices.hidden = !isChoices;
  if (dialog) dialog.scrollTop = 0;
  if (isChoices) {
    const h = el('supportChoicesHeading');
    if (h && typeof h.focus === 'function') h.focus({ preventScroll: true });
    if (live) live.textContent = 'Otwarto wybór formy wsparcia Christian Culture.';
  } else {
    const cta = el('supportPromoCtaBtn');
    if (cta && typeof cta.focus === 'function') cta.focus({ preventScroll: true });
  }
}

function openSupportPromoBanner() {
  const slot = el('organizerPromoBannerSlot');
  if (!slot || state.supportPromo.open) return;
  const nowMs = Date.now();
  state.supportPromo.returnFocusEl = document.activeElement;
  state.supportPromo.open = true;
  slot.hidden = false;
  setSupportPromoStep('invite');
  document.documentElement.classList.add('promo-banner-open');
  persistSupportPromoTimestamps({ lastShownAt: nowMs });
  trackOrganizerEvent('organizer_support_banner_view', {
    surface: window.innerWidth <= 859 ? 'mobile_sheet' : 'desktop_modal'
  });
  const dialog = slot.querySelector('.support-promo-dialog');
  const focusTarget = el('supportPromoCtaBtn') || dialog;
  if (focusTarget && typeof focusTarget.focus === 'function') {
    focusTarget.focus({ preventScroll: true });
    if (dialog) dialog.scrollTop = 0;
  }
}

function closeSupportPromoBanner(reason = 'dismiss', options = {}) {
  const slot = el('organizerPromoBannerSlot');
  if (!slot || !state.supportPromo.open) return;
  state.supportPromo.open = false;
  slot.hidden = true;
  document.documentElement.classList.remove('promo-banner-open');
  if (!options.skipPersist) {
    persistSupportPromoTimestamps({ lastDismissedAt: Date.now() });
    trackOrganizerEvent('organizer_support_banner_dismiss', {
      dismiss_reason: String(reason || 'dismiss').slice(0, 32)
    });
  }
  const ret = state.supportPromo.returnFocusEl;
  state.supportPromo.returnFocusEl = null;
  if (ret && typeof ret.focus === 'function' && document.contains(ret)) {
    ret.focus();
  }
}

function scheduleSupportPromoCheck(overrideDelayMs = null) {
  if (state.supportPromo.timerId) {
    clearTimeout(state.supportPromo.timerId);
    state.supportPromo.timerId = null;
  }
  if (hasActivePatronAccess()) return;
  const { lastShownAt, lastDismissedAt } = readSupportPromoTimestamps();
  const lastActivityAt = Math.max(lastShownAt, lastDismissedAt);
  if (lastActivityAt > 0 && (Date.now() - lastActivityAt) < SUPPORT_PROMO_COOLDOWN_MS) return;

  const baseDelay = getSupportPromoDelayMs();
  const isProdDelay = baseDelay >= 5000;
  const sinceEntryWait = Math.max(0, (state.pageEnteredAt + baseDelay) - Date.now());
  const minFloor = isProdDelay ? Math.max(4000, sinceEntryWait) : Math.max(baseDelay, sinceEntryWait);
  const waitMs = overrideDelayMs !== null ? overrideDelayMs : minFloor;

  state.supportPromo.timerId = setTimeout(() => {
    state.supportPromo.timerId = null;
    if (canShowSupportPromoNow()) {
      openSupportPromoBanner();
      return;
    }
    if (!hasActivePatronAccess()) {
      const retryDelay = baseDelay < 5000 ? Math.max(300, baseDelay) : 8000;
      const latest = readSupportPromoTimestamps();
      const recent = Math.max(latest.lastShownAt, latest.lastDismissedAt);
      if (recent === 0 || (Date.now() - recent) >= SUPPORT_PROMO_COOLDOWN_MS) {
        scheduleSupportPromoCheck(retryDelay);
      }
    }
  }, waitMs);
}

function initSupportPromoModule() {
  const slot = el('organizerPromoBannerSlot');
  if (!slot) return;
  const dialog = slot.querySelector('.support-promo-dialog');
  const backdrop = slot.querySelector('[data-promo-backdrop]');
  const closeBtn = el('supportPromoCloseBtn');
  const dismissBtn = el('supportPromoDismissBtn');
  const ctaBtn = el('supportPromoCtaBtn');
  const backBtn = el('supportPromoBackBtn');
  const patroniteLink = el('supportChoicePatronite');
  const zrzutkaLink = el('supportChoiceZrzutka');
  const alreadyBtn = el('supportChoiceAlreadyBtn');
  const globalModalBtn = el('supportChoiceOpenGlobalModalBtn');
  const live = el('supportPromoLiveRegion');

  closeBtn?.addEventListener('click', () => closeSupportPromoBanner('close_button'));
  dismissBtn?.addEventListener('click', () => closeSupportPromoBanner('maybe_later'));
  backdrop?.addEventListener('click', () => closeSupportPromoBanner('backdrop'));
  backBtn?.addEventListener('click', () => setSupportPromoStep('invite'));

  ctaBtn?.addEventListener('click', () => {
    trackOrganizerEvent('organizer_support_cta_click', { cta: 'wspieramTO' });
    setSupportPromoStep('choices');
  });

  patroniteLink?.addEventListener('click', () => {
    trackOrganizerEvent('organizer_patronite_click', { destination: 'patronite' });
  });

  zrzutkaLink?.addEventListener('click', () => {
    trackOrganizerEvent('organizer_zrzutka_click', { destination: 'zrzutka' });
  });

  alreadyBtn?.addEventListener('click', async () => {
    trackOrganizerEvent('organizer_support_activation', {
      auth_state: state.auth.authenticated ? 'signed_in' : 'guest'
    });
    if (!state.auth.authenticated) {
      if (live) live.textContent = 'Przekierowanie do logowania Google (LUMINA) w panelu wspieramTO.';
      if (typeof window.ccLoginWithGoogle === 'function') {
        try {
          await window.ccLoginWithGoogle('/wspieramto/panel#zarzadzanie-mecenatem');
          return;
        } catch {}
      }
      window.location.assign('/wspieramto/panel#zarzadzanie-mecenatem');
      return;
    }

    alreadyBtn.disabled = true;
    try {
      if (window.CCProManager && typeof window.CCProManager.syncFromServer === 'function') {
        await window.CCProManager.syncFromServer(state.auth.idToken);
      }
      await refreshBootstrapAndData();
      if (hasActivePatronAccess()) {
        if (live) live.textContent = 'Twój całoroczny dostęp patrona Christian Culture jest już aktywny.';
        closeSupportPromoBanner('activated', { skipPersist: true });
        return;
      }
      window.location.assign('/wspieramto/panel#zarzadzanie-mecenatem');
    } finally {
      alreadyBtn.disabled = false;
    }
  });

  globalModalBtn?.addEventListener('click', () => {
    closeSupportPromoBanner('more_methods');
    if (window.CCWspieramTo && typeof window.CCWspieramTo.open === 'function') {
      window.CCWspieramTo.open();
    } else if (window.CCProManager && typeof window.CCProManager.openUpgradeModal === 'function') {
      window.CCProManager.openUpgradeModal();
    } else {
      window.location.assign('/wspieramto/panel');
    }
  });

  document.addEventListener('keydown', (ev) => {
    if (!state.supportPromo.open || slot.hidden) return;
    if (ev.key === 'Escape') {
      ev.preventDefault();
      closeSupportPromoBanner('escape');
      return;
    }
    if (ev.key === 'Tab' && dialog) {
      const focusable = [...dialog.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter((node) => !node.closest('[hidden]') && node.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (ev.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        ev.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!ev.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        ev.preventDefault();
        first.focus({ preventScroll: true });
      }
    }
  });

  if (window.CCCore && typeof window.CCCore.on === 'function') {
    window.CCCore.on('cc:organizer:support_promo_updated', (payload, meta) => {
      if (!payload || !meta || meta.remote !== true) return;
      state.supportPromo.lastShownAt = Math.max(state.supportPromo.lastShownAt, Number(payload.lastShownAt) || 0);
      state.supportPromo.lastDismissedAt = Math.max(state.supportPromo.lastDismissedAt, Number(payload.lastDismissedAt) || 0);
      if (state.supportPromo.open) closeSupportPromoBanner('cross_tab_sync', { skipPersist: true });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  wireEvents();
  const localPrefs = readStorageJson(LOCAL_PREF_KEY, null);
  if (localPrefs) state.prefs = { ...state.prefs, ...localPrefs };
  const initialSnap = resolveLocalLuminaSnapshot();
  if (initialSnap.name) state.auth.localDisplayName = initialSnap.name;
  applyAppearanceAndEdition();
  updateStaticDayMeta();
  const initialJan = readStorageJson(LOCAL_DAY_PREFIX + currentDateStr(), null);
  applyDayEntryToDom(initialJan, true);
  applyMonthFormToDom(readStorageJson(LOCAL_MONTH_PREFIX + currentMonthKey(), null), true);
  applyGoalsFormToDom(readStorageJson(LOCAL_GOALS_KEY, null));
  renderMonthSelectorAndCalendar();
  openSingleTile('rules', { instant: true, silent: true });
  extApi = initOrganizerExtensions({
    state,
    currentDateStr,
    currentMonthKey,
    currentMonthMeta,
    isOpenFreeOrganizerDate,
    getDailyBiblePlanSlice,
    getDaysInMonthForYear,
    formatOrganizerDateForYear,
    parseOrganizerDate,
    WEEKDAY_SHORT_SUN_FIRST,
    HABIT_LABELS,
    apiFetch,
    openSingleTile,
    closeRightDrawer,
    triggerLogin: handleLoginLogout,
    renderMonthSelectorAndCalendar,
    buildHabitsCheckboxes,
    updateHabitProgressUi,
    jumpToDate(dateStr) {
      const parsed = parseOrganizerDate(dateStr);
      if (!parsed) return;
      const idx = ORGANIZER_MONTHS_LIST.findIndex((m) => m.key === parsed.monthKey);
      if (idx >= 0) {
        state.monthListIdx = idx;
        state.day = parsed.day;
        loadCurrentMonthAndDay();
      }
    },
    trackOrganizerEvent,
    BIBLICAL_FEASTS_2027,
    BIBLICAL_FEASTS_DOCTRINE_NOTE,
    getBiblicalFeastsForDate,
    isBiblicalFeastsEnabled,
    hasActivePatronAccess,
    openSupportPromoBanner
  });
  const syncOrganizerLanguage = () => {
    const loc = getOrganizerLocale();
    if (document.documentElement) document.documentElement.lang = loc;
    applyOrganizerDomTranslations(loc);
    applyAppearanceAndEdition();
    syncFeastsPreferenceUi();
    renderActiveSingleTileVisibility();
    renderMonthSelectorAndCalendar();
    buildHabitsCheckboxes();
    updateHabitProgressUi();
    updateAuthUi();
    extApi?.onLocaleChanged?.(loc);
  };
  syncOrganizerLanguage();
  window.addEventListener('ekocc:locale-changed', syncOrganizerLanguage);
  document.addEventListener('ekocc:locale-changed', syncOrganizerLanguage);
  trackOrganizerEvent('organizer_open', { content_type: 'organizer_hub' });
  refreshBootstrapAndData();
});
