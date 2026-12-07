import {
  MONTH_NAMES_PL,
  WEEKDAY_SHORT_SUN_FIRST,
  HABIT_LABELS,
  getMonthlyReflectionQuestions,
  isValidOrganizerDate,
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

const state = {
  monthIndex: 0, // 0..11 (2027)
  day: 1,        // 1..31
  activeTab: 'day',
  prefs: {
    edition: null,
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
    csrfToken: '',
    idToken: ''
  },
  monthEntriesMap: new Map(), // entryDate -> entry object
  currentDayEntry: null,
  currentDayEditable: true,
  currentDayReadOnlyHistory: false,
  currentMonthly: null,
  annualGoals: null,
  importDismissed: false,
  saveTimerDay: null,
  saveTimerMonth: null,
  saveTimerGoals: null
};

const el = (id) => document.getElementById(id);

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
      if (val && typeof val === 'object') {
        out.push({ entryDate: dateStr, ...val });
      }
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
  const hasHint = Boolean(readStorageJson('cc_lumina_identity_v1', null));
  if (!hasHint) return '';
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
  return fetch(path, {
    ...options,
    headers,
    cache: 'no-store'
  });
}

function applyAppearanceAndEdition() {
  const dark = state.prefs.theme === 'dark';
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.classList.toggle('reduce-motion', state.prefs.motion === 'reduced');

  const ed = state.prefs.edition;
  const welcome = el('welcomeHeading');
  const intro = el('editionIntro');
  const svcPrompt = el('servicePromptLabel');
  const monthSvcLabel = el('monthlyServiceQuestionLabel');

  if (ed === 'kobieta') {
    welcome.textContent = 'Dobrze, że jesteś, uczennico Jezusa!';
    intro.textContent = 'Bądź wierna Bogu w codziennych wyborach. Z Bogiem planuj, działaj i wzrastaj.';
    svcPrompt.textContent = 'Jak mogę dziś być gotowa do służby i okazania miłości?';
  } else if (ed === 'mezczyzna') {
    welcome.textContent = 'Dobrze, że jesteś, uczniu Jezusa!';
    intro.textContent = 'Bądź wierny Bogu w codziennych wyborach. Z Bogiem planuj, działaj i wzrastaj.';
    svcPrompt.textContent = 'Jak mogę dziś być gotowy do służby i okazania miłości?';
  } else {
    welcome.textContent = 'Z Bogiem każdego dnia.';
    intro.textContent = 'Z Bogiem planuj. Z Bogiem działaj. Z Bogiem wzrastaj.';
    svcPrompt.textContent = 'Co dobrego mogę dzisiaj zrobić?';
  }
  const mq = getMonthlyReflectionQuestions(ed || 'neutral').find((q) => q.key === 'summary_service');
  if (monthSvcLabel && mq) monthSvcLabel.textContent = mq.label;
}

function updateLiveWarsawClock() {
  const info = getWarsawClockInfo();
  const node = el('liveDateHeading');
  if (node) {
    node.textContent = `${info.greeting} Dziś: ${info.dateLabel}, godz. ${info.timeText}`;
  }
}

function updateHabitProgressUi(habitsArr) {
  const list = Array.isArray(habitsArr) ? habitsArr : readHabitsFromDom();
  const doneCount = list.filter(Boolean).length;
  el('progressText').textContent = `Postęp nawyków dnia: ${doneCount} z ${HABIT_LABELS.length}`;
  el('progressTrack').setAttribute('aria-valuenow', String(doneCount));
  el('progressFill').style.width = `${Math.round((doneCount / HABIT_LABELS.length) * 100)}%`;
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
  document.querySelectorAll('#panelDay [data-field]').forEach((node) => {
    const key = node.dataset.field;
    if (!key) return;
    data[key] = node.type === 'checkbox' ? Boolean(node.checked) : String(node.value || '');
  });
  return data;
}

function applyDayEntryToDom(entry, editable) {
  const e = entry || {};
  document.querySelectorAll('#panelDay [data-field]').forEach((node) => {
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
  el('btnSaveDayNow').disabled = !editable;
  el('btnDeleteDay').disabled = !editable;
  updateHabitProgressUi(habits);
}

function applyMonthFormToDom(monthly, editable) {
  const m = monthly || {};
  document.querySelectorAll('#panelMonth [data-month-field]').forEach((node) => {
    const key = node.dataset.monthField;
    node.value = typeof m[key] === 'string' ? m[key] : '';
    node.disabled = !editable;
  });
  el('btnSaveMonthNow').disabled = !editable;
}

function applyGoalsFormToDom(goals) {
  const g = goals || {};
  document.querySelectorAll('#panelGoals [data-goal-field]').forEach((node) => {
    const key = node.dataset.goalField;
    node.value = typeof g[key] === 'string' ? g[key] : '';
  });
}

function readMonthFormFromDom() {
  const data = {};
  document.querySelectorAll('#panelMonth [data-month-field]').forEach((node) => {
    data[node.dataset.monthField] = String(node.value || '');
  });
  return data;
}

function readGoalsFormFromDom() {
  const data = {};
  document.querySelectorAll('#panelGoals [data-goal-field]').forEach((node) => {
    data[node.dataset.goalField] = String(node.value || '');
  });
  return data;
}

function canEditMonthIndex(monthIdx) {
  return monthIdx === 0 || state.auth.hasYearAccess;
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
  el('monthHeading').textContent = `${MONTH_NAMES_PL[state.monthIndex]} 2027`;
  el('monthlyFormHeading').textContent = `${MONTH_NAMES_PL[state.monthIndex]} 2027 — Plan i podsumowanie`;
  el('prevMonthBtn').disabled = state.monthIndex === 0;
  el('nextMonthBtn').disabled = state.monthIndex === 11;

  const grid = el('calendarGrid');
  grid.replaceChildren();

  WEEKDAY_SHORT_SUN_FIRST.forEach((wd, i) => {
    const sm = document.createElement('small');
    sm.textContent = wd;
    if (i === 6) sm.className = 'sabbath-col';
    grid.append(sm);
  });

  const firstWd = getMonthFirstWeekdaySunFirst(state.monthIndex);
  for (let i = 0; i < firstWd; i++) {
    grid.append(document.createElement('span'));
  }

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
      `${d} ${MONTH_NAMES_PL[state.monthIndex]} 2027${!editableMonth && !saved ? ' – dostęp dla patronów i mecenasów' : ''}`
    );
    btn.addEventListener('click', () => {
      state.day = d;
      loadCurrentMonthAndDay();
    });
    grid.append(btn);
  }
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
      switchTab('day');
      loadCurrentMonthAndDay();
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
      const wd = (firstWd + d - 1) % 7;
      if (wd === 6) sp.className = 'sab';
      cal.append(sp);
    }
    card.append(titleBtn, cal);
    host.append(card);
  });
}

function renderQrGrid() {
  const grid = el('qrGrid');
  if (!grid || grid.childElementCount > 0) return;
  if (!window.QRCode) return;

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
        if (dark && runStart === -1) {
          runStart = c;
        } else if (!dark && runStart !== -1) {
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
    const titleLink = document.createElement('a');
    titleLink.href = item.url;
    titleLink.target = '_blank';
    titleLink.rel = 'noopener noreferrer';
    titleLink.textContent = item.title;
    const sub = document.createElement('small');
    sub.style.display = 'block';
    sub.style.color = 'var(--muted)';
    sub.textContent = item.subtitle;
    caption.append(titleLink, sub);

    fig.append(box, caption);
    grid.append(fig);
  }
}

function updateAuthUi() {
  const badge = el('accountBadge');
  const authBtn = el('authBtn');
  const delAccountBtn = el('btnDeleteAccountData');
  const pdfBtn = el('btnDownloadFullPdf');
  const pdfStatus = el('pdfAccessStatus');
  const accessNotice = el('accessNotice');

  if (state.auth.authenticated) {
    const roleLabel = state.auth.tier === 'owner'
      ? 'Administrator misji'
      : state.auth.tier === 'mecenas'
        ? 'Zweryfikowany Mecenas CC'
        : state.auth.tier === 'patron'
          ? 'Zweryfikowany Patron CC'
          : 'Konto standardowe (styczeń otwarty)';
    badge.textContent = `${state.auth.name || state.auth.email || 'Zalogowano'} • ${roleLabel}`;
    authBtn.textContent = 'Wyloguj z konta';
    authBtn.classList.remove('primary');
    delAccountBtn.hidden = false;

    if (state.auth.hasYearAccess) {
      accessNotice.textContent = `Aktywny dostęp całoroczny 2027 (${roleLabel}). Wszystkie 365 dni oraz pełne wydanie 396 stron A5 do druku są odblokowane.`;
      accessNotice.className = 'notice success';
      pdfBtn.textContent = 'Pobierz pełne wydanie 396 stron PDF (A5) ↗';
      pdfStatus.textContent = 'Twój status patrona/mecenasa umożliwia pobranie pełnej edycji 396 stron A5 do druku.';
    } else if (state.auth.revoked || state.auth.expired) {
      accessNotice.textContent = 'Twój status patrona wygasł lub został cofnięty. Styczeń pozostaje otwarty, a wcześniej zapisane notatki z innych miesięcy możesz nadal przeglądać, eksportować lub usunąć.';
      accessNotice.className = 'notice warn';
      pdfBtn.textContent = 'Pełny PDF (wymaga aktywnego statusu patrona)';
    } else {
      accessNotice.textContent = 'Jesteś zalogowany. Styczeń 2027 zapisuje się na Twoim koncie; luty–grudzień są dostępne dla zweryfikowanych patronów i mecenasów Fundacji CC.';
      accessNotice.className = 'notice';
    }
  } else {
    badge.textContent = 'Gość • Styczeń otwarty lokalnie';
    authBtn.textContent = 'Zaloguj z Google (LUMINA)';
    authBtn.classList.add('primary');
    delAccountBtn.hidden = true;
    accessNotice.className = 'notice';
    accessNotice.textContent = 'Styczeń 2027 jest otwarty dla każdego bez logowania. Zaloguj się przez Google (LUMINA), aby synchronizować dane w chmurze lub potwierdzić status patrona na cały rok.';
  }

  // Pokaż propozycję jawnego importu lokalnych wpisów ze stycznia po zalogowaniu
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

    if (data.latestLesson?.url) {
      const latestLink = document.createElement('a');
      latestLink.className = 'btn-link';
      latestLink.style.marginLeft = '8px';
      latestLink.href = data.latestLesson.url;
      latestLink.target = '_blank';
      latestLink.rel = 'noopener noreferrer';
      latestLink.textContent = `Ostatnia opublikowana lekcja (#${data.latestLesson.number}) ↗`;
      linksEl.append(latestLink);
    }
  } catch {
    statusEl.textContent = 'Nie udało się połączyć z bazą lekcji. Otwórz Kurs Codzienny bezpośrednio w Akademii.';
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

  el('dayDateHeading').textContent = parsed.formattedPl.charAt(0).toUpperCase() + parsed.formattedPl.slice(1);
  el('dayCounterBadge').textContent = `DZIEŃ ${String(parsed.dayNumber).padStart(3, '0')} / 365`;
  el('previousDayBtn').disabled = parsed.dayIndex === 0;
  el('nextDayBtn').disabled = parsed.dayIndex === 364;

  const sab = getSabbathNotice(dateStr);
  const sabNode = el('sabbathNotice');
  if (sab) {
    sabNode.hidden = false;
    sabNode.textContent = sab;
  } else {
    sabNode.hidden = true;
    sabNode.textContent = '';
  }

  const slice = getDailyBiblePlanSlice(parsed.dayIndex);
  if (slice) {
    el('biblePlanText').textContent = slice.text;
    el('btnReadMojaBiblia').href = slice.mojaBibliaUrl;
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
        for (const item of monthPayload.entries || []) {
          state.monthEntriesMap.set(item.entryDate, item);
        }
        state.currentMonthly = monthPayload.monthly || null;
        if (!monthPayload.editable && monthPayload.readOnlyHistory) {
          const savedThisDay = state.monthEntriesMap.get(dateStr);
          if (savedThisDay) {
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
      el('saveStatus').textContent = 'Błąd połączenia z serwerem przy wczytywaniu miesiąca.';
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

  const lockedCard = el('lockedCard');
  const roBanner = el('readOnlyHistoryBanner');
  const panelDay = el('panelDay');
  const panelMonth = el('panelMonth');

  lockedCard.hidden = !showLock;
  roBanner.hidden = !readOnlyHistory;
  if (state.activeTab === 'day') {
    panelDay.hidden = showLock;
  } else if (state.activeTab === 'month') {
    panelMonth.hidden = showLock;
  }

  if (!showLock) {
    const dayEntry = state.auth.authenticated
      ? state.monthEntriesMap.get(dateStr) || null
      : readStorageJson(LOCAL_DAY_PREFIX + dateStr, null);
    state.currentDayEntry = dayEntry;
    applyDayEntryToDom(dayEntry, dayEditable);
    applyMonthFormToDom(state.currentMonthly, state.auth.authenticated ? Boolean(monthPayload?.editable) : state.monthIndex === 0);
    el('saveStatus').textContent = readOnlyHistory
      ? 'Podgląd archiwalnych notatek (tylko do odczytu).'
      : state.auth.authenticated
        ? 'Zsynchronizowano z kontem.'
        : 'Tryb lokalny (styczeń 2027 w pamięci przeglądarki).';

    panelDay.classList.remove('section-enter');
    void panelDay.offsetWidth;
    panelDay.classList.add('section-enter');
  }

  renderMonthSelectorAndCalendar();
  fetchDevotionForDate(dateStr);
}

async function saveCurrentDay() {
  if (!state.currentDayEditable) return;
  const dateStr = currentDateStr();
  const payload = readDayFormFromDom();

  if (!state.auth.authenticated) {
    if (!isJanuary2027(dateStr)) return;
    const ok = writeStorageJson(LOCAL_DAY_PREFIX + dateStr, payload);
    el('saveStatus').textContent = ok
      ? `Zapisano lokalnie w przeglądarce (${dateStr}).`
      : 'Nie udało się zapisać danych lokalnie.';
    renderMonthSelectorAndCalendar();
    return;
  }

  el('saveStatus').textContent = 'Zapisywanie na serwerze...';
  try {
    const resp = await apiFetch(`/api/organizer/day?date=${encodeURIComponent(dateStr)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    if (resp.ok) {
      state.monthEntriesMap.set(dateStr, payload);
      el('saveStatus').textContent = `Zapisano na koncie (${new Date().toLocaleTimeString('pl-PL', { timeZone: 'Europe/Warsaw', hour: '2-digit', minute: '2-digit' })}).`;
      renderMonthSelectorAndCalendar();
    } else if (resp.status === 403) {
      el('saveStatus').textContent = 'Brak aktywnego statusu patrona dla zapisu w tym miesiącu.';
    } else {
      el('saveStatus').textContent = 'Nie udało się zapisać zmian na serwerze.';
    }
  } catch {
    el('saveStatus').textContent = 'Błąd sieci podczas zapisu.';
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
  el('monthSaveStatus').textContent = 'Zapisywanie planu miesiąca...';
  try {
    const resp = await apiFetch(`/api/organizer/month?month=${encodeURIComponent(monthKey)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    if (resp.ok) {
      state.currentMonthly = payload;
      el('monthSaveStatus').textContent = 'Plan i refleksja miesiąca zapisane.';
    } else {
      el('monthSaveStatus').textContent = 'Nie można zapisać tego miesiąca (sprawdź uprawnienia patrona).';
    }
  } catch {
    el('monthSaveStatus').textContent = 'Błąd połączenia przy zapisie miesiąca.';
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
  el('goalsSaveStatus').textContent = 'Zapisywanie celów...';
  try {
    const resp = await apiFetch('/api/organizer/goals', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    el('goalsSaveStatus').textContent = resp.ok ? 'Cele roczne zapisane na koncie.' : 'Błąd zapisu celów rocznych.';
  } catch {
    el('goalsSaveStatus').textContent = 'Błąd połączenia podczas zapisu celów.';
  }
}

function scheduleSaveDay() {
  clearTimeout(state.saveTimerDay);
  state.saveTimerDay = setTimeout(saveCurrentDay, 450);
}

function scheduleSaveMonth() {
  clearTimeout(state.saveTimerMonth);
  state.saveTimerMonth = setTimeout(saveCurrentMonth, 500);
}

function scheduleSaveGoals() {
  clearTimeout(state.saveTimerGoals);
  state.saveTimerGoals = setTimeout(saveGoals, 500);
}

function switchTab(tabKey) {
  state.activeTab = tabKey;
  const mapping = {
    day: ['tabDay', 'panelDay'],
    month: ['tabMonth', 'panelMonth'],
    goals: ['tabGoals', 'panelGoals'],
    yearCal: ['tabYearCal', 'panelYearCal'],
    printQr: ['tabPrintQr', 'panelPrintQr']
  };
  Object.entries(mapping).forEach(([k, [tabId, panelId]]) => {
    const isOn = k === tabKey;
    el(tabId).setAttribute('aria-selected', String(isOn));
    el(panelId).hidden = !isOn;
  });
  const showLock = !canEditMonthIndex(state.monthIndex) && !state.currentDayReadOnlyHistory && (tabKey === 'day' || tabKey === 'month');
  el('lockedCard').hidden = !showLock;
  if (showLock) {
    el(tabKey === 'day' ? 'panelDay' : 'panelMonth').hidden = true;
  }
  if (tabKey === 'yearCal') renderAnnualCalendar();
  if (tabKey === 'printQr') renderQrGrid();
}

async function refreshBootstrapAndData() {
  const localPrefs = readStorageJson(LOCAL_PREF_KEY, null);
  if (localPrefs) {
    state.prefs = { ...state.prefs, ...localPrefs };
  }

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

  applyAppearanceAndEdition();
  updateAuthUi();
  await Promise.all([loadCurrentMonthAndDay(), loadGoals()]);

  const modal = el('preferencesModal');
  if (!state.prefs.onboardingDone && modal && typeof modal.showModal === 'function' && !modal.open) {
    modal.showModal();
  }
}

async function savePreferences(prefsPatch) {
  state.prefs = { ...state.prefs, ...prefsPatch };
  writeStorageJson(LOCAL_PREF_KEY, state.prefs);
  applyAppearanceAndEdition();
  if (state.auth.authenticated) {
    try {
      await apiFetch('/api/organizer/preferences', {
        method: 'PUT',
        body: JSON.stringify(state.prefs)
      });
    } catch {}
  }
}

async function handleLoginLogout() {
  if (state.auth.authenticated) {
    if (typeof window.ccLogout === 'function') {
      await window.ccLogout();
    }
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
    alert('Pełne wydanie 396 stron A5 (luty–grudzień) jest dostępne wyłącznie dla zweryfikowanych patronów i mecenasów Fundacji Christian Culture.');
    return;
  }
  try {
    const resp = await apiFetch('/api/organizer/print-pdf?scope=year');
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      alert(err.error || 'Brak uprawnień lub plik tymczasowo niedostępny.');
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

  const entries = listLocalJanuaryEntries();
  const payload = {
    exportedAt: new Date().toISOString(),
    scope: 'local_january_2027',
    preferences: state.prefs,
    annualGoals: readStorageJson(LOCAL_GOALS_KEY, null),
    januaryPlan: readStorageJson(LOCAL_MONTH_PREFIX + '2027-01', null),
    entries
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
    entryDate: dateStr,
    bibleDone: false,
    reflection: '',
    prayer: '',
    gratitude: '',
    task1: '',
    task1Done: false,
    task2: '',
    task2Done: false,
    task3: '',
    task3Done: false,
    habits: [false, false, false, false, false, false],
    service: '',
    family: '',
    finance: '',
    growth: '',
    evening: ''
  };
  applyDayEntryToDom(empty, true);
  if (!state.auth.authenticated) {
    try { localStorage.removeItem(LOCAL_DAY_PREFIX + dateStr); } catch {}
    renderMonthSelectorAndCalendar();
    el('saveStatus').textContent = 'Wyczyszczono notatki dnia.';
    return;
  }
  await apiFetch(`/api/organizer/day?date=${encodeURIComponent(dateStr)}`, {
    method: 'PUT',
    body: JSON.stringify(empty)
  });
  state.monthEntriesMap.delete(dateStr);
  renderMonthSelectorAndCalendar();
  el('saveStatus').textContent = 'Wyczyszczono notatki dnia na koncie.';
}

async function handleDeleteCloudAccountData() {
  if (!state.auth.authenticated) return;
  const accepted = confirm('Czy na pewno chcesz trwale usunąć wszystkie swoje wpisy, cele roczne i ustawienia organizera z chmury? Tej operacji nie można cofnąć.');
  if (!accepted) return;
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
      el('saveStatus').textContent = 'Wszystkie Twoje dane organizera zostały usunięte z konta.';
    } else {
      alert('Nie udało się usunąć danych.');
    }
  } catch {
    alert('Błąd sieci podczas usuwania danych.');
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
      el('saveStatus').textContent = `Przeniesiono wpisy ze stycznia na Twoje konto (${res.importedCount}).`;
      await loadCurrentMonthAndDay();
    }
  } catch {
    alert('Nie udało się zaimportować lokalnych wpisów.');
  }
}

function wireEvents() {
  buildHabitsCheckboxes();
  updateLiveWarsawClock();
  setInterval(updateLiveWarsawClock, 30000);

  // Onboarding modal & preferences
  const modal = el('preferencesModal');
  el('openPreferences').addEventListener('click', () => {
    const form = el('prefForm');
    if (state.prefs.edition) {
      const r = form.querySelector(`input[name="edition"][value="${state.prefs.edition}"]`);
      if (r) r.checked = true;
    }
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
    const ed = form.querySelector('input[name="edition"]:checked')?.value || 'kobieta';
    const app = form.querySelector('input[name="appearance"]:checked')?.value === 'dark' ? 'dark' : 'light';
    const mot = el('motionPref').checked ? 'reduced' : 'auto';
    await savePreferences({ edition: ed, theme: app, motion: mot, onboardingDone: true });
    modal.close();
  });

  el('themeToggle').addEventListener('click', () => {
    savePreferences({ theme: state.prefs.theme === 'dark' ? 'light' : 'dark' });
  });

  el('authBtn').addEventListener('click', handleLoginLogout);
  el('authBtnLocked').addEventListener('click', handleLoginLogout);

  el('startJanuaryBtn').addEventListener('click', () => {
    state.monthIndex = 0;
    state.day = 1;
    switchTab('day');
    loadCurrentMonthAndDay();
    el('daySection').scrollIntoView({ behavior: state.prefs.motion === 'reduced' ? 'auto' : 'smooth' });
  });

  el('btnBackToJanFromLock').addEventListener('click', () => {
    state.monthIndex = 0;
    state.day = 1;
    loadCurrentMonthAndDay();
  });

  el('btnQuickPrintJan').addEventListener('click', () => {
    window.open('/api/organizer/print-pdf?scope=january', '_blank', 'noopener,noreferrer');
  });

  el('prevMonthBtn').addEventListener('click', () => {
    if (state.monthIndex > 0) {
      state.monthIndex -= 1;
      state.day = 1;
      loadCurrentMonthAndDay();
    }
  });

  el('nextMonthBtn').addEventListener('click', () => {
    if (state.monthIndex < 11) {
      state.monthIndex += 1;
      state.day = 1;
      loadCurrentMonthAndDay();
    }
  });

  el('monthJump').addEventListener('change', (ev) => {
    state.monthIndex = Number(ev.target.value) || 0;
    state.day = 1;
    loadCurrentMonthAndDay();
  });

  el('previousDayBtn').addEventListener('click', () => {
    const cur = parseOrganizerDate(currentDateStr());
    if (!cur || cur.dayIndex <= 0) return;
    const prevDate = parseOrganizerDate(getDateFromDayIndex2027(cur.dayIndex - 1));
    if (prevDate) {
      state.monthIndex = prevDate.monthIndex;
      state.day = prevDate.day;
      loadCurrentMonthAndDay();
    }
  });

  el('nextDayBtn').addEventListener('click', () => {
    const cur = parseOrganizerDate(currentDateStr());
    if (!cur || cur.dayIndex >= 364) return;
    const nextDate = parseOrganizerDate(getDateFromDayIndex2027(cur.dayIndex + 1));
    if (nextDate) {
      state.monthIndex = nextDate.monthIndex;
      state.day = nextDate.day;
      loadCurrentMonthAndDay();
    }
  });

  el('printDayBtn').addEventListener('click', () => window.print());
  el('btnSaveDayNow').addEventListener('click', saveCurrentDay);
  el('btnSaveMonthNow').addEventListener('click', saveCurrentMonth);
  el('btnSaveGoalsNow').addEventListener('click', saveGoals);
  el('btnExportData').addEventListener('click', handleExportUserData);
  el('btnDeleteDay').addEventListener('click', handleClearDay);
  el('btnDeleteAccountData').addEventListener('click', handleDeleteCloudAccountData);
  el('btnDownloadFullPdf').addEventListener('click', handleDownloadFullPdf);
  el('btnConfirmImportLocal').addEventListener('click', handleExplicitImportLocal);
  el('btnDismissImportLocal').addEventListener('click', () => {
    state.importDismissed = true;
    el('localImportBanner').hidden = true;
  });

  document.querySelectorAll('#panelDay [data-field]').forEach((node) => {
    node.addEventListener('input', scheduleSaveDay);
    if (node.type === 'checkbox') node.addEventListener('change', scheduleSaveDay);
  });
  document.querySelectorAll('#panelMonth [data-month-field]').forEach((node) => {
    node.addEventListener('input', scheduleSaveMonth);
  });
  document.querySelectorAll('#panelGoals [data-goal-field]').forEach((node) => {
    node.addEventListener('input', scheduleSaveGoals);
  });

  // Tabs
  el('tabDay').addEventListener('click', () => switchTab('day'));
  el('tabMonth').addEventListener('click', () => switchTab('month'));
  el('tabGoals').addEventListener('click', () => switchTab('goals'));
  el('tabYearCal').addEventListener('click', () => switchTab('yearCal'));
  el('tabPrintQr').addEventListener('click', () => switchTab('printQr'));

  // Keyboard support for tabs
  const tabIds = ['tabDay', 'tabMonth', 'tabGoals', 'tabYearCal', 'tabPrintQr'];
  const tabKeys = ['day', 'month', 'goals', 'yearCal', 'printQr'];
  tabIds.forEach((id, i) => {
    el(id).addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowRight') {
        const nextIdx = (i + 1) % tabIds.length;
        switchTab(tabKeys[nextIdx]);
        el(tabIds[nextIdx]).focus();
      } else if (ev.key === 'ArrowLeft') {
        const prevIdx = (i - 1 + tabIds.length) % tabIds.length;
        switchTab(tabKeys[prevIdx]);
        el(tabIds[prevIdx]).focus();
      }
    });
  });

  // Click-to-play Official CC Radio Bar (/embed/bar)
  el('btnLoadRadioBar').addEventListener('click', () => {
    const wrap = el('radioFrameWrap');
    const iframe = el('radioIframe');
    if (!iframe.src) {
      iframe.src = '/embed/bar';
    }
    wrap.hidden = false;
    el('btnToggleRadioBar').hidden = false;
    el('btnLoadRadioBar').textContent = 'Odtwarzacz uruchomiony poniżej';
  });

  el('btnToggleRadioBar').addEventListener('click', () => {
    const wrap = el('radioFrameWrap');
    wrap.hidden = !wrap.hidden;
    el('btnToggleRadioBar').textContent = wrap.hidden ? 'Rozwiń odtwarzacz' : 'Zwiń odtwarzacz';
  });

  window.addEventListener('lumina-auth-state', () => {
    refreshBootstrapAndData();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  wireEvents();
  const localPrefs = readStorageJson(LOCAL_PREF_KEY, null);
  if (localPrefs) {
    state.prefs = { ...state.prefs, ...localPrefs };
  }
  applyAppearanceAndEdition();
  updateStaticDayMeta();
  const initialJan = readStorageJson(LOCAL_DAY_PREFIX + currentDateStr(), null);
  applyDayEntryToDom(initialJan, true);
  applyMonthFormToDom(readStorageJson(LOCAL_MONTH_PREFIX + currentMonthKey(), null), true);
  applyGoalsFormToDom(readStorageJson(LOCAL_GOALS_KEY, null));
  renderMonthSelectorAndCalendar();
  refreshBootstrapAndData();
});
