/**
 * Bliżej Boga 2027 — Rozszerzenia Kalendarza, Google Calendar Sync, Przypomnień Push,
 * Udostępniania, Wyszukiwarki Prywatnej, Trybu Offline i Instalatora PWA/Android.
 */

import {
  getOrganizerLocale,
  ot,
  getOrganizerWeekdayShorts,
  getOrganizerHabitLabels
} from './organizer-i18n.js?v=20261207_29';

const LOCAL_EVENTS_KEY = 'cc-organizer-2027:events:v1';
const LOCAL_REMINDERS_KEY = 'cc-organizer-2027:reminders:v1';
const LOCAL_SYNC_QUEUE_KEY = 'cc-organizer-2027:sync_queue:v1';
const LOCAL_NOTIFIED_KEY = 'cc-organizer-2027:notified:v1';
const LOCAL_ANSWERED_KEY = 'cc-organizer-2027:answered_prayers:v1';
const LOCAL_GCAL_CACHE_KEY = 'cc-organizer-2027:gcal_cache:v1';

export const EVENT_CATEGORY_LABELS = Object.freeze({
  modlitwa: 'Modlitwa / Biblia',
  rodzina: 'Rodzina',
  sluzba: 'Służba / Kościół',
  praca: 'Praca',
  zdrowie: 'Zdrowie',
  szabat: 'Szabat'
});

const DEFAULT_REMINDERS = Object.freeze({
  enabled: false,
  morningTime: '07:00',
  eveningTime: '20:30',
  sabbathReminder: true,
  sabbathTime: '15:00',
  quietStart: '22:00',
  quietEnd: '06:30',
  customHabits: null
});

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function escapeIcsText(s) {
  return String(s || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toIcsDateCompact(dateStr, hhmm = '') {
  const cleanDate = String(dateStr || '').replace(/-/g, '');
  if (!hhmm) return cleanDate;
  const parts = hhmm.split(':');
  return `${cleanDate}T${pad2(parts[0] || 9)}${pad2(parts[1] || 0)}00`;
}

function addDaysYmd(dateStr, delta) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
}

function defaultEndTime(startTime) {
  const [h, m] = String(startTime || '09:00').split(':').map(Number);
  const total = Math.min(23 * 60 + 59, (h || 9) * 60 + (m || 0) + 60);
  return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
}

export function isTimeInQuietHours(hhmm, quietStart = '22:00', quietEnd = '06:30') {
  const toMin = (s) => {
    const [h, m] = String(s || '00:00').split(':').map(Number);
    return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
  };
  const now = toMin(hhmm);
  const start = toMin(quietStart);
  const end = toMin(quietEnd);
  if (start === end) return false;
  if (start < end) return now >= start && now < end;
  return now >= start || now < end;
}

export function buildIcsContent(eventsList = []) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Christian Culture//Blizej Boga 2027//PL',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ];
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  for (const ev of eventsList) {
    if (!ev || !ev.eventDate || !ev.title) continue;
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${String(ev.id || `${ev.eventDate}-${Math.random().toString(36).slice(2)}`).replace(/[^A-Za-z0-9_.-]/g, '')}@polskieradio.cc`);
    lines.push(`DTSTAMP:${stamp}`);
    if (ev.allDay || !ev.startTime) {
      lines.push(`DTSTART;VALUE=DATE:${toIcsDateCompact(ev.eventDate)}`);
      lines.push(`DTEND;VALUE=DATE:${toIcsDateCompact(addDaysYmd(ev.eventDate, 1))}`);
    } else {
      const endT = ev.endTime || defaultEndTime(ev.startTime);
      lines.push(`DTSTART;TZID=Europe/Warsaw:${toIcsDateCompact(ev.eventDate, ev.startTime)}`);
      lines.push(`DTEND;TZID=Europe/Warsaw:${toIcsDateCompact(ev.eventDate, endT)}`);
    }
    lines.push(`SUMMARY:${escapeIcsText(ev.title)}`);
    const descParts = [];
    if (ev.category && EVENT_CATEGORY_LABELS[ev.category]) descParts.push(`Kategoria: ${EVENT_CATEGORY_LABELS[ev.category]}`);
    if (ev.notes) descParts.push(ev.notes);
    descParts.push('Bliżej Boga 2027 — https://polskieradio.cc/organizer/');
    lines.push(`DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`);
    if (ev.recurrence && ev.recurrence !== 'none') {
      const freq = ev.recurrence.toUpperCase();
      if (['DAILY', 'WEEKLY', 'MONTHLY'].includes(freq)) lines.push(`RRULE:FREQ=${freq}`);
    }
    if (Number(ev.reminderMinutes) >= 0) {
      lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escapeIcsText(ev.title)}`, `TRIGGER:-PT${Math.max(0, Number(ev.reminderMinutes))}M`, 'END:VALARM');
    }
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function buildGoogleCalendarTemplateUrl(ev) {
  if (!ev || !ev.eventDate || !ev.title) return 'https://calendar.google.com/calendar/render';
  let dates;
  if (ev.allDay || !ev.startTime) {
    dates = `${toIcsDateCompact(ev.eventDate)}/${toIcsDateCompact(addDaysYmd(ev.eventDate, 1))}`;
  } else {
    dates = `${toIcsDateCompact(ev.eventDate, ev.startTime)}/${toIcsDateCompact(ev.eventDate, ev.endTime || defaultEndTime(ev.startTime))}`;
  }
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: String(ev.title),
    dates,
    ctz: 'Europe/Warsaw',
    details: `${ev.notes ? ev.notes + '\n\n' : ''}Zaplanowano w Biblijnym Organizerze Christian Culture: https://polskieradio.cc/organizer/`
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function initOrganizerExtensions(ctx) {
  const {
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
    triggerLogin,
    renderMonthSelectorAndCalendar,
    buildHabitsCheckboxes,
    updateHabitProgressUi,
    jumpToDate,
    trackOrganizerEvent,
    BIBLICAL_FEASTS_2027,
    BIBLICAL_FEASTS_DOCTRINE_NOTE,
    getBiblicalFeastsForDate,
    isBiblicalFeastsEnabled
  } = ctx;

  let eventsMap = new Map();
  let gcalEvents = [];
  let gcalEngine = null;
  let swReg = null;
  let deferredPrompt = window.__ccOrganizerInstallPrompt || null;
  let calViewMode = 'month';
  let editingHabitMode = false;
  let reminderPrefs = { ...DEFAULT_REMINDERS, ...(readJson(LOCAL_REMINDERS_KEY, {}) || {}) };
  let answeredMap = readJson(LOCAL_ANSWERED_KEY, {}) || {};

  function loadStoredEvents() {
    const arr = readJson(LOCAL_EVENTS_KEY, []);
    eventsMap.clear();
    if (Array.isArray(arr)) {
      for (const item of arr) {
        if (item && item.id && !item.deleted) eventsMap.set(item.id, item);
      }
    }
  }
  loadStoredEvents();

  function saveStoredEvents() {
    writeJson(LOCAL_EVENTS_KEY, [...eventsMap.values()]);
  }

  function isInstalledApp() {
    return (
      (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true ||
      /[?&]source=(pwa|android_app)/.test(window.location.search)
    );
  }

  function isAndroidNativeClient() {
    return /[?&]source=android_app/.test(window.location.search) || /wv\)/i.test(navigator.userAgent || '');
  }

  // ---- PWA Service Worker & Install Prompt ----
  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    navigator.serviceWorker.register('/organizer/sw.js', { scope: '/organizer/' })
      .then((reg) => { swReg = reg; })
      .catch(() => {});
  }

  window.addEventListener('beforeinstallprompt', (ev) => {
    ev.preventDefault();
    deferredPrompt = ev;
    window.__ccOrganizerInstallPrompt = ev;
    updateInstallUiState();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    window.__ccOrganizerInstallPrompt = null;
    updateInstallUiState();
    trackOrganizerEvent?.('organizer_pwa_installed', { platform: 'windows_or_desktop' });
  });

  async function triggerWindowsInstall() {
    if (deferredPrompt && typeof deferredPrompt.prompt === 'function') {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice.catch(() => null);
      deferredPrompt = null;
      window.__ccOrganizerInstallPrompt = null;
      updateInstallUiState();
      return choice?.outcome === 'accepted' ? 'accepted' : 'dismissed';
    }
    const hint = document.getElementById('drawerInstallHint');
    if (hint) {
      hint.hidden = false;
      hint.textContent = 'W przeglądarce Chrome lub Edge kliknij ikonę instalacji aplikacji w prawym końcu paska adresu (lub Menu ⋮ → Zainstaluj „Bliżej Boga 2027”).';
    }
    return 'manual_hint';
  }

  function updateInstallUiState() {
    const installed = isInstalledApp();
    const box = document.getElementById('drawerInstallCard');
    const winBtn = document.getElementById('drawerInstallWindowsBtn');
    const badge = document.getElementById('drawerInstalledBadge');
    if (badge) badge.hidden = !installed;
    if (box) box.classList.toggle('is-installed', installed);
    if (winBtn) {
      winBtn.textContent = deferredPrompt ? ot('winInstallReadyBtn') : ot('winInstallBtn');
    }
  }

  // ---- Offline Sync Queue ----
  function enqueueSyncOp(op) {
    const q = readJson(LOCAL_SYNC_QUEUE_KEY, []);
    const next = Array.isArray(q) ? q.filter((x) => !(x.kind === op.kind && x.key === op.key)) : [];
    next.push({ ...op, queuedAt: Date.now() });
    writeJson(LOCAL_SYNC_QUEUE_KEY, next);
    updateOfflineBadge();
  }

  function updateOfflineBadge() {
    const el = document.getElementById('drawerSyncStatusBadge');
    if (!el) return;
    const online = navigator.onLine !== false;
    const q = readJson(LOCAL_SYNC_QUEUE_KEY, []);
    const pending = Array.isArray(q) ? q.length : 0;
    if (!online) {
      el.textContent = `Tryb offline${pending ? ` • kolejka: ${pending}` : ''}`;
      el.dataset.state = 'offline';
    } else if (pending > 0 && state.auth.authenticated) {
      el.textContent = `Synchronizowanie (${pending})…`;
      el.dataset.state = 'syncing';
    } else {
      el.textContent = state.auth.authenticated ? 'Online • chmura aktywna' : 'Online • tryb lokalny';
      el.dataset.state = 'online';
    }
  }

  async function flushOfflineQueue() {
    if (navigator.onLine === false || !state.auth.authenticated) {
      updateOfflineBadge();
      return;
    }
    const q = readJson(LOCAL_SYNC_QUEUE_KEY, []);
    if (!Array.isArray(q) || q.length === 0) {
      updateOfflineBadge();
      return;
    }
    const remaining = [];
    for (const op of q) {
      try {
        let resp;
        if (op.kind === 'event_upsert') {
          resp = await apiFetch('/api/organizer/events', { method: 'PUT', body: JSON.stringify(op.payload) });
        } else if (op.kind === 'event_delete') {
          resp = await apiFetch(`/api/organizer/events?id=${encodeURIComponent(op.key)}`, { method: 'DELETE' });
        } else if (op.kind === 'reminders') {
          resp = await apiFetch('/api/organizer/reminders', { method: 'PUT', body: JSON.stringify(op.payload) });
        }
        if (resp && !resp.ok && resp.status >= 500) remaining.push(op);
      } catch {
        remaining.push(op);
      }
    }
    writeJson(LOCAL_SYNC_QUEUE_KEY, remaining);
    updateOfflineBadge();
  }

  window.addEventListener('online', () => { flushOfflineQueue(); });
  window.addEventListener('offline', () => { updateOfflineBadge(); });

  // ---- Events Helpers ----
  function occursOnDate(ev, dateStr) {
    if (!ev || ev.deleted || !ev.eventDate) return false;
    if (ev.eventDate === dateStr) return true;
    if (!ev.recurrence || ev.recurrence === 'none' || dateStr < ev.eventDate) return false;
    if (ev.recurrence === 'daily') return true;
    const pStart = parseOrganizerDate(ev.eventDate);
    const pCur = parseOrganizerDate(dateStr);
    if (!pStart || !pCur) return false;
    if (ev.recurrence === 'weekly') return pStart.weekday === pCur.weekday;
    if (ev.recurrence === 'monthly') return pStart.day === pCur.day;
    return false;
  }

  function eventsForDate(dateStr) {
    const localList = [...eventsMap.values()]
      .filter((ev) => occursOnDate(ev, dateStr))
      .map((ev) => ({ ...ev, source: 'organizer' }));
    const gcalList = gcalEvents.filter((ev) => ev.eventDate === dateStr);
    return [...localList, ...gcalList].sort((a, b) => {
      if (Boolean(a.allDay) !== Boolean(b.allDay)) return a.allDay ? -1 : 1;
      return String(a.startTime || '').localeCompare(String(b.startTime || ''));
    });
  }

  async function syncEventsForCurrentMonth() {
    const monthKey = currentMonthKey();
    if (!state.auth.authenticated || navigator.onLine === false) {
      renderCalendarExtras();
      return;
    }
    try {
      const resp = await apiFetch(`/api/organizer/events?month=${encodeURIComponent(monthKey)}`);
      if (resp.ok) {
        const data = await resp.json();
        for (const ev of data.events || []) {
          if (ev && ev.id) eventsMap.set(ev.id, ev);
        }
        saveStoredEvents();
      }
    } catch {}
    renderCalendarExtras();
    renderMonthSelectorAndCalendar();
  }

  async function saveEvent(evPayload) {
    const dateStr = evPayload.eventDate;
    const editable = isOpenFreeOrganizerDate(dateStr) || state.auth.hasYearAccess;
    if (!editable) return { ok: false, error: 'Zapis poza styczniem wymaga statusu patrona.' };
    const id = evPayload.id || `ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const record = { ...evPayload, id, updatedAt: new Date().toISOString(), deleted: false };
    eventsMap.set(id, record);
    saveStoredEvents();

    if (state.auth.authenticated) {
      if (navigator.onLine === false) {
        enqueueSyncOp({ kind: 'event_upsert', key: id, payload: record });
      } else {
        try {
          const resp = await apiFetch('/api/organizer/events', { method: 'PUT', body: JSON.stringify(record) });
          if (resp.ok) {
            const d = await resp.json();
            if (d.event) {
              eventsMap.set(d.event.id, d.event);
              saveStoredEvents();
            }
          } else if (resp.status >= 500) {
            enqueueSyncOp({ kind: 'event_upsert', key: id, payload: record });
          }
        } catch {
          enqueueSyncOp({ kind: 'event_upsert', key: id, payload: record });
        }
      }
    }

    // Dwukierunkowe wypchnięcie do Google Calendar (wyłącznie wydarzenie kalendarza, nigdy modlitwy)
    if (gcalEngine && gcalEngine.status === 'CONNECTED' && typeof gcalEngine.createEvent === 'function') {
      try {
        const startIso = record.allDay
          ? undefined
          : `${record.eventDate}T${record.startTime || '09:00'}:00`;
        const endIso = record.allDay
          ? undefined
          : `${record.eventDate}T${record.endTime || defaultEndTime(record.startTime)}:00`;
        const gRes = await gcalEngine.createEvent({
          summary: record.title,
          description: `${EVENT_CATEGORY_LABELS[record.category] || ''}\n${record.notes || ''}`.trim(),
          start: record.allDay ? { date: record.eventDate } : { dateTime: startIso, timeZone: 'Europe/Warsaw' },
          end: record.allDay ? { date: addDaysYmd(record.eventDate, 1) } : { dateTime: endIso, timeZone: 'Europe/Warsaw' }
        });
        if (gRes && gRes.id) {
          record.gcalEventId = gRes.id;
          eventsMap.set(id, record);
          saveStoredEvents();
        }
      } catch {}
    }

    trackOrganizerEvent?.('organizer_event_saved', { category: record.category, has_time: !record.allDay });
    renderCalendarExtras();
    renderMonthSelectorAndCalendar();
    return { ok: true, event: record };
  }

  async function deleteEventById(id) {
    eventsMap.delete(id);
    saveStoredEvents();
    if (state.auth.authenticated) {
      if (navigator.onLine === false) {
        enqueueSyncOp({ kind: 'event_delete', key: id, payload: {} });
      } else {
        try {
          await apiFetch(`/api/organizer/events?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
        } catch {
          enqueueSyncOp({ kind: 'event_delete', key: id, payload: {} });
        }
      }
    }
    renderCalendarExtras();
    renderMonthSelectorAndCalendar();
  }

  function downloadFile(filename, content, mime = 'text/calendar;charset=utf-8') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    setTimeout(() => {
      a.remove();
      URL.revokeObjectURL(url);
    }, 800);
  }

  // ---- Google Calendar Two-Way Sync + Warning-Free 1-Click Flow ----
  const GCAL_REDIRECT_FLAG = 'cc-organizer-gcal-redirect-pending';
  const APP_SHARE_URL = 'https://polskieradio.cc/aplikacje/organizer/';

  function setGcalStatusMessage(msg) {
    ['gcalSyncStatusText', 'drawerGcalStatusText'].forEach((id) => {
      const node = document.getElementById(id);
      if (node) node.textContent = msg;
    });
  }

  async function ensureGcalEngine() {
    if (!window.luminaAuth && !window.firebaseAuth) {
      try {
        const dbMod = await import('/lumina-db.js?v=20261013_notifsafe1');
        if (typeof dbMod?.ensureDbReady === 'function') {
          await Promise.race([dbMod.ensureDbReady(), new Promise((r) => setTimeout(r, 2500))]);
        }
      } catch {}
    }
    if (gcalEngine) return gcalEngine;
    const mod = await import('/js/holos-calendar-sync.js?v=20261207_27');
    gcalEngine = mod.holosCalendar || mod.default;
    if (gcalEngine && typeof gcalEngine.init === 'function') {
      await gcalEngine.init();
    }
    return gcalEngine;
  }

  function mapGcalExternalEvents(rawList) {
    gcalEvents = (Array.isArray(rawList) ? rawList : [])
      .map((item) => {
        const startRaw = item?.start?.dateTime || item?.start?.date || '';
        const dateMatch = String(startRaw).match(/^(\d{4}-\d{2}-\d{2})/);
        if (!dateMatch) return null;
        const timeMatch = String(startRaw).match(/T(\d{2}:\d{2})/);
        const endRaw = item?.end?.dateTime || '';
        const endMatch = String(endRaw).match(/T(\d{2}:\d{2})/);
        return {
          id: `gcal_${item.id}`,
          eventDate: dateMatch[1],
          title: item.summary || 'Wydarzenie Google',
          startTime: timeMatch ? timeMatch[1] : '',
          endTime: endMatch ? endMatch[1] : '',
          allDay: !timeMatch,
          category: 'sluzba',
          notes: item.location ? `Miejsce: ${item.location}` : '',
          source: 'google'
        };
      })
      .filter(Boolean);
    writeJson(LOCAL_GCAL_CACHE_KEY, gcalEvents.slice(0, 200));
  }

  const cachedGcal = readJson(LOCAL_GCAL_CACHE_KEY, []);
  if (Array.isArray(cachedGcal)) gcalEvents = cachedGcal;

  function openQuickAddGoogleCalendar() {
    const dateStr = currentDateStr();
    const dayEvs = eventsForDate(dateStr).filter((e) => e.source !== 'google');
    const first = dayEvs[0];
    const parsed = parseOrganizerDate(dateStr);
    const slice = parsed ? getDailyBiblePlanSlice(Math.min(365, Math.max(1, parsed.dayIndex || 1))) : null;
    const isFriday = parsed?.weekday === 5;
    const templateEv = first || {
      eventDate: dateStr,
      startTime: isFriday ? (reminderPrefs.sabbathTime || '15:00') : (reminderPrefs.morningTime || '07:00'),
      endTime: isFriday ? '16:00' : defaultEndTime(reminderPrefs.morningTime || '07:00'),
      allDay: false,
      title: isFriday
        ? 'Przygotowanie do Szabatu — Bliżej Boga'
        : `Bliżej Boga: ${slice?.text || 'Plan dnia i czytanie Biblii'}`,
      notes: 'Dodano z Organizera Bliżej Boga (https://polskieradio.cc/organizer/)'
    };
    const url = buildGoogleCalendarTemplateUrl(templateEv);
    try {
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch {
      window.location.href = url;
    }
    trackOrganizerEvent?.('organizer_gcal_quick_add', { date: dateStr });
  }

  function downloadWeekAndSabbathIcs() {
    const dateStr = currentDateStr();
    const parsed = parseOrganizerDate(dateStr);
    const sundayStr = parsed ? addDaysYmd(dateStr, -parsed.weekday) : dateStr;
    const batch = [];
    for (let i = 0; i < 7; i++) {
      const dStr = addDaysYmd(sundayStr, i);
      for (const ev of eventsForDate(dStr)) batch.push(ev);
      const slice = getDailyBiblePlanSlice(parsed ? Math.min(365, Math.max(1, (parseOrganizerDate(dStr)?.dayIndex || 1))) : 1);
      if (slice) {
        batch.push({
          id: `bible-${dStr}`,
          eventDate: dStr,
          title: `Czytanie Biblii: ${slice.text}`,
          startTime: reminderPrefs.morningTime || '07:00',
          endTime: defaultEndTime(reminderPrefs.morningTime || '07:00'),
          allDay: false,
          category: 'modlitwa',
          reminderMinutes: 0
        });
      }
      if (i === 5) {
        batch.push({
          id: `sabbath-prep-${dStr}`,
          eventDate: dStr,
          title: 'Przygotowanie do Szabatu (Christian Culture)',
          startTime: reminderPrefs.sabbathTime || '15:00',
          endTime: '16:00',
          allDay: false,
          category: 'szabat',
          reminderMinutes: 15
        });
      }
      if (typeof isBiblicalFeastsEnabled === 'function' && isBiblicalFeastsEnabled() && typeof getBiblicalFeastsForDate === 'function') {
        const feasts = getBiblicalFeastsForDate(dStr);
        const loc = getOrganizerLocale();
        for (const f of feasts) {
          if (f.startDate !== dStr) continue;
          batch.push({
            id: `feast-${f.id}-${dStr}`,
            eventDate: dStr,
            title: `${f.title?.[loc] || f.title?.pl || f.id} (${f.ref})`,
            allDay: true,
            category: 'modlitwa',
            notes: `${f.meaning?.[loc] || f.meaning?.pl || ''} ${f.verseUbg || ''}`.trim()
          });
        }
      }
    }
    downloadFile(`blizej-boga-tydzien-${sundayStr}.ics`, buildIcsContent(batch));
    trackOrganizerEvent?.('organizer_ics_download', { weekStart: sundayStr });
  }

  async function syncWithGoogleCalendar() {
    // Bezpieczny tryb do czasu weryfikacji OAuth przez Google: nie uruchamiamy
    // zgody calendar.events (czerwony ekran „niebezpieczne” dla użytkownika).
    openQuickAddGoogleCalendar();
    setGcalStatusMessage('Otwarto bezpieczne dodawanie w Kalendarzu Google. Pełna synchronizacja ruszy po weryfikacji aplikacji przez Google.');
    return;
    setGcalStatusMessage(ot('gcalConnecting'));
    try {
      const engine = await ensureGcalEngine();
      if (engine.status !== 'CONNECTED' && typeof engine.connect === 'function') {
        try { sessionStorage.setItem(GCAL_REDIRECT_FLAG, '1'); } catch {}
        const connRes = await engine.connect();
        if (connRes?.isRedirecting) return;
      }
      try { sessionStorage.removeItem(GCAL_REDIRECT_FLAG); } catch {}
      if (typeof engine.syncEvents === 'function') {
        await engine.syncEvents(true);
      }
      mapGcalExternalEvents(engine.events || []);
      renderCalendarExtras();
      renderMonthSelectorAndCalendar();
      setGcalStatusMessage(ot('gcalSyncedCount', { count: gcalEvents.length }));
      trackOrganizerEvent?.('organizer_gcal_sync', { count: gcalEvents.length });
    } catch (err) {
      try { sessionStorage.removeItem(GCAL_REDIRECT_FLAG); } catch {}
      setGcalStatusMessage(err?.message || ot('gcalPrivacyNote'));
    }
  }

  async function recoverPendingGcalRedirectSync() {
    let pending = false;
    try { pending = sessionStorage.getItem(GCAL_REDIRECT_FLAG) === '1'; } catch {}
    if (!pending) return;
    try { sessionStorage.removeItem(GCAL_REDIRECT_FLAG); } catch {}
    try {
      const engine = await ensureGcalEngine();
      if (engine?.status === 'CONNECTED') {
        if (typeof engine.syncEvents === 'function') await engine.syncEvents(true);
        mapGcalExternalEvents(engine.events || []);
        renderCalendarExtras();
        renderMonthSelectorAndCalendar();
        setGcalStatusMessage(ot('gcalSyncedCount', { count: gcalEvents.length }));
      }
    } catch {}
  }

  // ---- Strona 9 Extensions: View Mode Switcher, Week Grid, Day Events & Google/ICS Bar ----
  function renderCalendarExtras() {
    const host = document.getElementById('orgCalendarExtHost');
    if (!host) return;
    const dateStr = currentDateStr();
    const dayEvents = eventsForDate(dateStr);

    // Update date input default
    const dateInput = document.getElementById('orgEvDate');
    if (dateInput && !dateInput.matches(':focus')) dateInput.value = dateStr;

    // View mode panels
    const pageCal = document.getElementById('pageCalendarGrid')?.closest('.cal-box');
    const weekWrap = document.getElementById('orgWeekGridWrap');
    const annualDetails = document.querySelector('#organizerBookTrack [data-tile-panel="yearCal"] .annual-details-wrap');
    const wdShorts = getOrganizerWeekdayShorts();
    const viewLabels = {
      month: ot('viewMonth'),
      week: ot('viewWeek'),
      year: ot('viewYear')
    };
    host.querySelectorAll('[data-cal-view-btn]').forEach((b) => {
      const k = b.dataset.calViewBtn;
      if (viewLabels[k]) b.textContent = viewLabels[k];
      const active = k === calViewMode;
      b.classList.toggle('primary', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (pageCal) pageCal.hidden = calViewMode === 'week';
    if (weekWrap) weekWrap.hidden = calViewMode !== 'week';
    if (annualDetails && calViewMode === 'year') annualDetails.open = true;

    // Week grid (Nd–So for selected date)
    if (weekWrap) {
      const parsed = parseOrganizerDate(dateStr);
      const sundayStr = parsed ? addDaysYmd(dateStr, -parsed.weekday) : dateStr;
      const grid = document.getElementById('orgWeekGrid');
      if (grid) {
        grid.replaceChildren();
        for (let i = 0; i < 7; i++) {
          const dStr = addDaysYmd(sundayStr, i);
          const dayNum = Number(dStr.slice(8, 10));
          const evCount = eventsForDate(dStr).length;
          const dayFeasts = (typeof isBiblicalFeastsEnabled === 'function' && isBiblicalFeastsEnabled() && typeof getBiblicalFeastsForDate === 'function')
            ? getBiblicalFeastsForDate(dStr)
            : [];
          const cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 'cal-week-cell' + (dStr === dateStr ? ' selected' : '') + (i === 6 ? ' sabbath-day' : '') + (dayFeasts.length ? ' has-feast' : '');
          if (dayFeasts.length) {
            const loc = getOrganizerLocale();
            cell.title = dayFeasts.map((f) => f.title?.[loc] || f.title?.pl || f.id).join(' • ');
          }
          cell.setAttribute('aria-pressed', dStr === dateStr ? 'true' : 'false');
          const wd = document.createElement('small');
          wd.textContent = wdShorts[i] || WEEKDAY_SHORT_SUN_FIRST[i];
          const num = document.createElement('strong');
          num.textContent = String(dayNum);
          const meta = document.createElement('span');
          meta.className = 'cal-week-meta';
          meta.textContent = evCount ? `${evCount} wyd.` : (dayFeasts.length ? '🕯️' : '—');
          cell.append(wd, num, meta);
          cell.addEventListener('click', () => jumpToDate?.(dStr));
          grid.append(cell);
        }
      }
    }

    // Selected day events list
    const listEl = document.getElementById('dayEventsList');
    const headingEl = document.getElementById('dayEventsHeading');
    if (headingEl) headingEl.textContent = ot('daySchedule', { date: dateStr });
    if (listEl) {
      listEl.replaceChildren();
      if (dayEvents.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'org-ext-empty';
        empty.textContent = ot('noEventsEmpty');
        listEl.append(empty);
      } else {
        for (const ev of dayEvents) {
          const card = document.createElement('div');
          card.className = 'org-event-card';
          const top = document.createElement('div');
          top.className = 'org-event-top';
          const timeBadge = document.createElement('span');
          timeBadge.className = 'org-event-time';
          timeBadge.textContent = ev.allDay ? 'Cały dzień' : `${ev.startTime || '09:00'}${ev.endTime ? '–' + ev.endTime : ''}`;
          const catBadge = document.createElement('span');
          catBadge.className = 'org-event-cat';
          catBadge.textContent = ev.source === 'google' ? 'Google Calendar' : (EVENT_CATEGORY_LABELS[ev.category] || 'Wydarzenie');
          top.append(timeBadge, catBadge);

          const titleEl = document.createElement('strong');
          titleEl.className = 'org-event-title';
          titleEl.textContent = ev.title;

          card.append(top, titleEl);
          if (ev.notes) {
            const notesEl = document.createElement('small');
            notesEl.className = 'org-event-notes';
            notesEl.textContent = ev.notes;
            card.append(notesEl);
          }

          const actions = document.createElement('div');
          actions.className = 'org-event-actions no-print';

          const gcalLink = document.createElement('a');
          gcalLink.href = buildGoogleCalendarTemplateUrl(ev);
          gcalLink.target = '_blank';
          gcalLink.rel = 'noopener noreferrer';
          gcalLink.className = 'org-mini-btn';
          gcalLink.textContent = 'Google ↗';

          const icsBtn = document.createElement('button');
          icsBtn.type = 'button';
          icsBtn.className = 'org-mini-btn';
          icsBtn.textContent = '.ics';
          icsBtn.addEventListener('click', () => {
            downloadFile(`wydarzenie-${ev.eventDate}.ics`, buildIcsContent([ev]));
          });

          const shareBtn = document.createElement('button');
          shareBtn.type = 'button';
          shareBtn.className = 'org-mini-btn';
          shareBtn.textContent = 'Udostępnij';
          shareBtn.addEventListener('click', () => shareSingleEvent(ev));

          actions.append(gcalLink, icsBtn, shareBtn);
          if (ev.source !== 'google') {
            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'org-mini-btn danger';
            delBtn.textContent = 'Usuń';
            delBtn.setAttribute('aria-label', `Usuń wydarzenie ${ev.title}`);
            delBtn.addEventListener('click', () => deleteEventById(ev.id));
            actions.append(delBtn);
          }
          card.append(actions);
          listEl.append(card);
        }
      }
    }
    renderBiblicalFeastsUi(dateStr);
  }

  function renderBiblicalFeastsUi(dateStr) {
    const dayCard = document.getElementById('biblicalFeastDayCard');
    const overview = document.getElementById('biblicalFeastsOverview');
    const summaryEl = document.getElementById('biblicalFeastsOverviewSummary');
    const bodyEl = document.getElementById('biblicalFeastsOverviewBody');
    const enabled = typeof isBiblicalFeastsEnabled === 'function' && isBiblicalFeastsEnabled();
    if (!enabled) {
      if (dayCard) {
        dayCard.hidden = true;
        dayCard.replaceChildren();
      }
      if (overview) {
        overview.hidden = true;
        overview.open = false;
      }
      return;
    }

    const loc = getOrganizerLocale();
    const todayFeasts = typeof getBiblicalFeastsForDate === 'function' ? getBiblicalFeastsForDate(dateStr) : [];
    if (dayCard) {
      dayCard.replaceChildren();
      dayCard.hidden = todayFeasts.length === 0;
      if (todayFeasts.length > 0) {
        const badge = document.createElement('span');
        badge.className = 'org-premium-badge';
        badge.textContent = ot('feastsPremiumBadge');
        dayCard.append(badge);

        for (const feast of todayFeasts) {
          const item = document.createElement('div');
          item.className = 'org-feast-item';

          const head = document.createElement('div');
          head.className = 'org-feast-head';
          const titleEl = document.createElement('strong');
          titleEl.className = 'org-feast-title';
          titleEl.textContent = `🕯️ ${feast.title?.[loc] || feast.title?.pl || ''}`;
          const refEl = document.createElement('span');
          refEl.className = 'org-feast-ref';
          refEl.textContent = feast.ref || '';
          head.append(titleEl, refEl);

          const hebEl = document.createElement('small');
          hebEl.className = 'org-feast-sunset';
          hebEl.textContent = feast.hebrewDate?.[loc] || feast.hebrewDate?.pl || '';

          const verseEl = document.createElement('p');
          verseEl.className = 'org-feast-verse';
          verseEl.textContent = `${ot('feastsVerseLabel')}: ${feast.verseUbg || ''}`;

          const meaningEl = document.createElement('p');
          meaningEl.className = 'org-feast-meaning';
          meaningEl.textContent = `${ot('feastsMeaningLabel')}: ${feast.meaning?.[loc] || feast.meaning?.pl || ''}`;

          item.append(head, hebEl, verseEl, meaningEl);
          dayCard.append(item);
        }

        const docNote = document.createElement('small');
        docNote.className = 'org-feasts-doctrine-note';
        docNote.textContent = BIBLICAL_FEASTS_DOCTRINE_NOTE?.[loc] || BIBLICAL_FEASTS_DOCTRINE_NOTE?.pl || '';
        dayCard.append(docNote);
      }
    }

    if (overview && summaryEl && bodyEl) {
      overview.hidden = false;
      summaryEl.textContent = ot('feastsOverviewSummary');
      bodyEl.replaceChildren();
      for (const feast of BIBLICAL_FEASTS_2027 || []) {
        const row = document.createElement('div');
        row.className = 'org-feasts-row';
        const meta = document.createElement('div');
        meta.className = 'org-feasts-row-meta';

        const name = document.createElement('strong');
        name.textContent = `${feast.title?.[loc] || feast.title?.pl || ''} • ${feast.startDate === feast.endDate ? feast.startDate : `${feast.startDate} – ${feast.endDate}`}`;
        const sub = document.createElement('small');
        sub.textContent = `${feast.hebrewDate?.[loc] || feast.hebrewDate?.pl || ''} • ${feast.ref}`;
        const mean = document.createElement('small');
        mean.textContent = feast.meaning?.[loc] || feast.meaning?.pl || '';
        meta.append(name, sub, mean);

        const jumpBtn = document.createElement('button');
        jumpBtn.type = 'button';
        jumpBtn.className = 'org-mini-btn';
        jumpBtn.textContent = ot('feastsJumpBtn');
        jumpBtn.addEventListener('click', () => jumpToDate?.(feast.startDate));

        row.append(meta, jumpBtn);
        bodyEl.append(row);
      }
      const docNote = document.createElement('small');
      docNote.className = 'org-feasts-doctrine-note';
      docNote.textContent = BIBLICAL_FEASTS_DOCTRINE_NOTE?.[loc] || BIBLICAL_FEASTS_DOCTRINE_NOTE?.pl || '';
      bodyEl.append(docNote);
    }
  }

  function decorateCalendarEventDots(grid) {
    if (!grid) return;
    const meta = currentMonthMeta();
    const year = meta.year;
    const monthNum = meta.monthIndex + 1;
    grid.querySelectorAll('button.cal-day').forEach((btn) => {
      const d = Number(btn.textContent.trim());
      if (!Number.isFinite(d) || d < 1) return;
      const dStr = formatOrganizerDateForYear(year, monthNum, d);
      const count = eventsForDate(dStr).length;
      btn.classList.toggle('has-event', count > 0);
    });
  }

  function buildCalendarUiIntoTile9() {
    const yearCalZone = document.querySelector('[data-tile-panel="yearCal"] .mock-card-zone');
    if (!yearCalZone || document.getElementById('orgCalendarExtHost')) return;
    const shortcuts = yearCalZone.querySelector('.mock-dark-shortcuts');
    const host = document.createElement('section');
    host.id = 'orgCalendarExtHost';
    host.className = 'org-cal-ext';
    host.setAttribute('aria-label', 'Wydarzenia dnia i synchronizacja kalendarza');
    host.innerHTML = `
      <div class="org-cal-mode-bar no-print" role="group" aria-label="Widok kalendarza">
        <button type="button" class="primary" data-cal-view-btn="month" aria-pressed="true">Miesiąc</button>
        <button type="button" data-cal-view-btn="week" aria-pressed="false">Tydzień (Nd–So)</button>
        <button type="button" data-cal-view-btn="year" aria-pressed="false">Rok 2027</button>
      </div>
      <div id="orgWeekGridWrap" class="org-week-wrap" hidden>
        <div id="orgWeekGrid" class="org-week-grid"></div>
      </div>
      <div class="org-day-events-box">
        <div class="org-day-events-head">
          <strong id="dayEventsHeading">Harmonogram dnia</strong>
          <button type="button" id="btnToggleAddEvent" class="primary no-print">+ Dodaj wydarzenie</button>
        </div>
        <form id="orgEventForm" class="org-event-form no-print" hidden>
          <input type="text" id="orgEvTitle" maxlength="160" placeholder="Nazwa wydarzenia (np. Spotkanie modlitewne)" aria-label="Nazwa wydarzenia" required />
          <div class="org-event-form-row">
            <input type="date" id="orgEvDate" aria-label="Data wydarzenia" />
            <input type="time" id="orgEvStart" value="09:00" aria-label="Godzina rozpoczęcia" />
            <input type="time" id="orgEvEnd" value="10:00" aria-label="Godzina zakończenia" />
          </div>
          <div class="org-event-form-row">
            <label class="check-wrap"><input type="checkbox" id="orgEvAllDay" /><span>Cały dzień</span></label>
            <select id="orgEvCat" aria-label="Kategoria wydarzenia">
              <option value="modlitwa">Modlitwa / Biblia</option>
              <option value="rodzina">Rodzina</option>
              <option value="sluzba">Służba / Kościół</option>
              <option value="praca">Praca</option>
              <option value="zdrowie">Zdrowie</option>
              <option value="szabat">Szabat</option>
            </select>
            <select id="orgEvRem" aria-label="Przypomnienie">
              <option value="15">15 min przed</option>
              <option value="0">W porze</option>
              <option value="30">30 min przed</option>
              <option value="60">1 godz. przed</option>
              <option value="1440">Dzień przed</option>
              <option value="-1">Bez przypomnienia</option>
            </select>
            <select id="orgEvRec" aria-label="Powtarzanie">
              <option value="none">Jednorazowo</option>
              <option value="daily">Codziennie</option>
              <option value="weekly">Co tydzień</option>
              <option value="monthly">Co miesiąc</option>
            </select>
          </div>
          <input type="text" id="orgEvNotes" maxlength="300" placeholder="Krótka notatka lub miejsce (opcjonalnie)" aria-label="Notatka" />
          <div class="org-event-form-actions">
            <button type="button" id="btnCancelAddEvent">Anuluj</button>
            <button type="submit" class="primary" id="btnSaveEvent">Zapisz wydarzenie</button>
          </div>
        </form>
        <div id="dayEventsList" class="org-events-list"></div>
      </div>
      <div id="gcalSyncBar" class="org-gcal-bar no-print">
        <div class="org-gcal-actions">
          <button type="button" class="primary" id="btnGcalQuickAddToday">+ Dodaj do Kalendarza Google (bez ostrzeżeń)</button>
          <button type="button" id="btnDownloadWeekIcs">Pobierz tydzień &amp; Szabat (.ics)</button>
          <button type="button" id="btnGcalSyncNow">Synchronizacja dwukierunkowa API (Beta)</button>
        </div>
        <small id="gcalSyncStatusText" class="org-gcal-status" aria-live="polite">Synchronizacja dotyczy wyłącznie wydarzeń kalendarza (prywatne modlitwy pozostają ukryte).</small>
        <small id="gcalVerifyHint" class="org-gcal-status">Uwaga: pełna synchronizacja API oczekuje na weryfikację Google (ekran „Zaawansowane → Przejdź dalej”). Powyższe 2 przyciski działają od razu bez ostrzeżeń.</small>
      </div>
      <div id="biblicalFeastDayCard" class="org-feast-day-card" hidden></div>
      <details id="biblicalFeastsOverview" class="org-feasts-overview no-print" hidden>
        <summary id="biblicalFeastsOverviewSummary">7 świąt biblijnych (Kpł 23) — kalendarz 2027 i wskazanie na Chrystusa</summary>
        <div id="biblicalFeastsOverviewBody" class="org-feasts-overview-list"></div>
      </details>
    `;
    yearCalZone.insertBefore(host, shortcuts || yearCalZone.lastElementChild);

    host.querySelectorAll('[data-cal-view-btn]').forEach((b) => {
      b.addEventListener('click', () => {
        calViewMode = b.dataset.calViewBtn;
        renderCalendarExtras();
      });
    });

    const toggleBtn = document.getElementById('btnToggleAddEvent');
    const form = document.getElementById('orgEventForm');
    const cancelBtn = document.getElementById('btnCancelAddEvent');
    const allDayCb = document.getElementById('orgEvAllDay');
    const startInp = document.getElementById('orgEvStart');
    const endInp = document.getElementById('orgEvEnd');

    toggleBtn?.addEventListener('click', () => {
      form.hidden = !form.hidden;
      if (!form.hidden) {
        document.getElementById('orgEvDate').value = currentDateStr();
        document.getElementById('orgEvTitle').focus();
      }
    });
    cancelBtn?.addEventListener('click', () => { form.hidden = true; });
    allDayCb?.addEventListener('change', () => {
      const dis = Boolean(allDayCb.checked);
      startInp.disabled = dis;
      endInp.disabled = dis;
    });
    form?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const title = document.getElementById('orgEvTitle').value.trim();
      if (!title) return;
      const res = await saveEvent({
        title,
        eventDate: document.getElementById('orgEvDate').value || currentDateStr(),
        allDay: Boolean(allDayCb.checked),
        startTime: startInp.value || '09:00',
        endTime: endInp.value || '',
        category: document.getElementById('orgEvCat').value,
        reminderMinutes: Number(document.getElementById('orgEvRem').value),
        recurrence: document.getElementById('orgEvRec').value,
        notes: document.getElementById('orgEvNotes').value.trim()
      });
      if (res.ok) {
        form.reset();
        form.hidden = true;
        startInp.disabled = false;
        endInp.disabled = false;
      } else {
        document.getElementById('gcalSyncStatusText').textContent = res.error;
      }
    });

    document.getElementById('btnGcalQuickAddToday')?.addEventListener('click', openQuickAddGoogleCalendar);
    document.getElementById('btnGcalSyncNow')?.addEventListener('click', syncWithGoogleCalendar);
    document.getElementById('btnDownloadWeekIcs')?.addEventListener('click', downloadWeekAndSabbathIcs);
  }

  // ---- Safe Sharing (Bible Progress PNG Card, Prayer Request, Answered Prayers, Event) ----
  async function shareOrCopy(text, title = 'Bliżej Boga 2027 — Christian Culture', file = null) {
    try {
      if (navigator.share) {
        const shareData = file && navigator.canShare && navigator.canShare({ files: [file] })
          ? { title, text, url: 'https://polskieradio.cc/organizer/', files: [file] }
          : { title, text, url: 'https://polskieradio.cc/organizer/' };
        await navigator.share(shareData);
        return 'shared';
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return 'cancelled';
    }
    try {
      await navigator.clipboard?.writeText(`${text}\nhttps://polskieradio.cc/organizer/`);
      return 'copied';
    } catch {
      return 'fallback';
    }
  }

  async function shareSingleEvent(ev) {
    const timeLabel = ev.allDay ? 'Cały dzień' : `${ev.startTime || '09:00'}${ev.endTime ? '–' + ev.endTime : ''}`;
    const txt = `📅 ${ev.title}\nData: ${ev.eventDate} (${timeLabel})${ev.notes ? '\n' + ev.notes : ''}`;
    await shareOrCopy(txt, ev.title);
  }

  async function createAndShareBibleProgressCard() {
    const pctText = document.getElementById('bibleProgressPct')?.textContent || '0%';
    const sliceText = document.getElementById('biblePlanText')?.textContent || 'Księga Rodzaju 1–3';
    const isMen = state.prefs?.edition === 'mezczyzna';

    let file = null;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1080;
      const g = canvas.getContext('2d');
      const grad = g.createLinearGradient(0, 0, 1080, 1080);
      grad.addColorStop(0, isMen ? '#7C2D12' : '#8B2635');
      grad.addColorStop(1, isMen ? '#F97316' : '#DB2777');
      g.fillStyle = grad;
      g.fillRect(0, 0, 1080, 1080);

      g.fillStyle = 'rgba(255,255,255,0.12)';
      g.beginPath();
      g.arc(540, 420, 220, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = '#FFFFFF';
      g.textAlign = 'center';
      g.font = '700 34px "Segoe UI", sans-serif';
      g.fillText('CHRISTIAN CULTURE • BLIŻEJ BOGA 2027', 540, 130);
      g.font = '800 132px "Segoe UI", sans-serif';
      g.fillText(pctText, 540, 455);
      g.font = '600 38px "Segoe UI", sans-serif';
      g.fillText('ROCZNEGO PLANU BIBLII', 540, 520);
      g.font = '700 44px Georgia, serif';
      g.fillText(sliceText.slice(0, 42), 540, 740);
      g.font = '600 32px "Segoe UI", sans-serif';
      g.fillStyle = 'rgba(255,255,255,0.88)';
      g.fillText('polskieradio.cc/organizer', 540, 940);

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (blob) file = new File([blob], 'blizej-boga-postep-biblii.png', { type: 'image/png' });
    } catch {}

    const shareMsg = `📖 Mój postęp w rocznym planie czytania Biblii („Bliżej Boga 2027”): ${pctText} • Dzisiaj: ${sliceText}`;
    const mode = await shareOrCopy(shareMsg, 'Bliżej Boga 2027 — Plan Biblii', file);
    if (mode !== 'shared' && file) {
      downloadFile('blizej-boga-postep-biblii.png', file, 'image/png');
    }
    const status = document.getElementById('bibleShareStatus');
    if (status) status.textContent = mode === 'shared' ? 'Udostępniono kartę postępu.' : 'Skopiowano opis i pobrano kartę PNG.';
    trackOrganizerEvent?.('organizer_share_bible_progress', { mode });
  }

  async function resolveLumiChatDb() {
    let ldb = window.LuminaDB || null;
    if (!ldb && typeof window.ccEnsureLuminaDb === 'function') {
      try { await window.ccEnsureLuminaDb(); } catch {}
      ldb = window.LuminaDB || null;
    }
    if (!ldb) {
      try {
        const mod = await import('/lumina-db.js?v=20261013_notifsafe1');
        ldb = mod || window.LuminaDB || null;
      } catch {}
    }
    if (ldb && typeof ldb.waitForAuthReady === 'function') {
      try { await Promise.race([ldb.waitForAuthReady(), new Promise((r) => setTimeout(r, 1500))]); } catch {}
    }
    const user = ldb?.getFirebaseAuthUser?.() || ldb?.auth?.currentUser || null;
    return { ldb, user };
  }

  function injectSharingAndCustomHabitsUi() {
    // 1. Udostępnianie na Stronie 3 (biblePlan)
    const bibleCardZone = document.querySelector('[data-tile-panel="biblePlan"] .mock-card-zone');
    if (bibleCardZone && !document.getElementById('btnShareBibleCard')) {
      const wrap = document.createElement('div');
      wrap.className = 'org-share-row no-print';
      wrap.innerHTML = `
        <button type="button" id="btnShareBibleCard">Udostępnij werset i postęp</button>
        <small id="bibleShareStatus" aria-live="polite" class="org-muted-note"></small>
      `;
      const actionList = bibleCardZone.querySelector('.mock-action-list');
      bibleCardZone.insertBefore(wrap, actionList ? actionList.nextSibling : null);
      document.getElementById('btnShareBibleCard')?.addEventListener('click', createAndShareBibleProgressCard);
    }

    // 2. Wysłuchane modlitwy & bezpieczne "Poproś o modlitwę" na Stronie 4 (prayer)
    const prayerBody = document.querySelector('[data-tile-panel="prayer"] .tile-protected-body');
    if (prayerBody && !document.getElementById('orgPrayerExtBar')) {
      const box = document.createElement('div');
      box.id = 'orgPrayerExtBar';
      box.className = 'org-prayer-ext no-print';
      box.innerHTML = `
        <div class="org-prayer-ext-actions">
          <button type="button" id="btnMarkPrayerAnswered">✓ Wysłuchana modlitwa</button>
          <button type="button" id="btnOpenPrayerRequest">Poproś o modlitwę (1 zdanie)</button>
          <span id="answeredPrayerCountPill" class="day-badge">Wysłuchanych: 0</span>
        </div>
        <div id="prayerShareBox" class="org-prayer-share-box" hidden>
          <label class="field-label">
            <span class="lbl-title" id="prayerSharePromptLbl">${ot('prayerShareLabel')}</span>
            <input type="text" id="prayerShareInput" maxlength="200" placeholder="Np. Proszę o modlitwę o pokój i zdrowie w rodzinie..." />
          </label>
          <div class="quick" style="margin-top:6px;justify-content:flex-end;flex-wrap:wrap">
            <button type="button" id="btnCancelPrayerShare">${ot('cancelBtn')}</button>
            <button type="button" id="btnSendPrayerShare">${ot('prayerCopyBtn')}</button>
            <button type="button" class="primary" id="btnSendPrayerLumiChat">${ot('prayerLumiSendBtn')}</button>
          </div>
          <div id="prayerShareStatus" class="org-muted-note" aria-live="polite" style="margin-top:6px"></div>
        </div>
      `;
      prayerBody.append(box);

      const updateAnsweredUi = () => {
        const dStr = currentDateStr();
        const isAns = Boolean(answeredMap[dStr]);
        const btn = document.getElementById('btnMarkPrayerAnswered');
        const pill = document.getElementById('answeredPrayerCountPill');
        const total = Object.values(answeredMap).filter(Boolean).length;
        if (btn) {
          btn.classList.toggle('primary', isAns);
          btn.setAttribute('aria-pressed', isAns ? 'true' : 'false');
          btn.textContent = isAns ? ot('markAnsweredSaved') : ot('markAnsweredBtn');
        }
        if (pill) pill.textContent = ot('answeredCountPill', { count: total });
      };
      box.__updateAnsweredUi = updateAnsweredUi;
      updateAnsweredUi();

      document.getElementById('btnMarkPrayerAnswered')?.addEventListener('click', () => {
        const dStr = currentDateStr();
        if (answeredMap[dStr]) delete answeredMap[dStr];
        else answeredMap[dStr] = new Date().toISOString();
        writeJson(LOCAL_ANSWERED_KEY, answeredMap);
        updateAnsweredUi();
      });

      document.getElementById('btnOpenPrayerRequest')?.addEventListener('click', () => {
        const sb = document.getElementById('prayerShareBox');
        sb.hidden = !sb.hidden;
        if (!sb.hidden) document.getElementById('prayerShareInput').focus();
      });
      document.getElementById('btnCancelPrayerShare')?.addEventListener('click', () => {
        document.getElementById('prayerShareBox').hidden = true;
      });
      document.getElementById('btnSendPrayerShare')?.addEventListener('click', async () => {
        const msg = document.getElementById('prayerShareInput').value.trim();
        if (!msg) return;
        const mode = await shareOrCopy(`${ot('prayerLumiPrefix')}\n${msg}`, 'Christian Culture');
        document.getElementById('prayerShareStatus').textContent = mode === 'shared' ? 'Prośba wysłana.' : 'Skopiowano treść prośby do schowka.';
        trackOrganizerEvent?.('organizer_share_prayer_request', { mode });
      });
      document.getElementById('btnSendPrayerLumiChat')?.addEventListener('click', async () => {
        const inp = document.getElementById('prayerShareInput');
        const statusEl = document.getElementById('prayerShareStatus');
        const sendBtn = document.getElementById('btnSendPrayerLumiChat');
        const msg = inp?.value.trim() || '';
        if (!msg) {
          inp?.focus();
          return;
        }
        statusEl.replaceChildren();
        sendBtn.disabled = true;
        statusEl.textContent = ot('prayerLumiSending');
        try {
          const { ldb, user } = await resolveLumiChatDb();
          if (!user || user.isAnonymous || !user.uid) {
            statusEl.replaceChildren();
            const txt = document.createElement('span');
            txt.textContent = ot('prayerLoginNeeded') + ' ';
            const loginBtn = document.createElement('button');
            loginBtn.type = 'button';
            loginBtn.id = 'btnPrayerLumiLogin';
            loginBtn.className = 'org-mini-btn';
            loginBtn.textContent = ot('loginBtn');
            loginBtn.addEventListener('click', () => triggerLogin?.());
            statusEl.append(txt, loginBtn);
            return;
          }
          if (!ldb || typeof ldb.sendPublicChatMessage !== 'function') {
            statusEl.textContent = ot('prayerLumiFailed');
            return;
          }
          const sentId = await ldb.sendPublicChatMessage({
            text: `${ot('prayerLumiPrefix')}${msg}`
          });
          if (sentId && !String(sentId).startsWith('local_')) {
            inp.value = '';
            statusEl.replaceChildren();
            const okTxt = document.createElement('span');
            okTxt.textContent = ot('prayerLumiSent') + ' ';
            const openBtn = document.createElement('button');
            openBtn.type = 'button';
            openBtn.id = 'btnPrayerOpenPublicChat';
            openBtn.className = 'org-mini-btn';
            openBtn.textContent = ot('prayerOpenLumiChat');
            openBtn.addEventListener('click', () => {
              if (typeof window.CCGlobalChat?.open === 'function') window.CCGlobalChat.open('public');
              else window.location.assign('/mess?room=public');
            });
            statusEl.append(okTxt, openBtn);
            trackOrganizerEvent?.('organizer_share_prayer_lumi_chat', { sent: true });
          } else {
            statusEl.textContent = ot('prayerLumiFailed');
          }
        } catch {
          statusEl.textContent = ot('prayerLumiFailed');
        } finally {
          sendBtn.disabled = false;
        }
      });
    }

    // 3. Edytowalne nazwy 6 nawyków na Stronie 5 (tasksHabits)
    const habitsHeader = document.querySelector('[data-tile-panel="tasksHabits"] #habitsContainer')?.previousElementSibling;
    if (habitsHeader && !document.getElementById('btnEditHabitLabels')) {
      const wrap = document.createElement('div');
      wrap.className = 'org-habits-head';
      habitsHeader.parentNode.insertBefore(wrap, habitsHeader);
      wrap.append(habitsHeader);
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.id = 'btnEditHabitLabels';
      editBtn.className = 'org-mini-btn no-print';
      editBtn.textContent = 'Edytuj nazwy';
      wrap.append(editBtn);

      const editor = document.createElement('div');
      editor.id = 'customHabitsEditor';
      editor.className = 'org-custom-habits no-print';
      editor.hidden = true;
      wrap.after(editor);

      editBtn.addEventListener('click', () => {
        editingHabitMode = !editingHabitMode;
        editor.hidden = !editingHabitMode;
        if (editingHabitMode) renderCustomHabitsEditor(editor);
      });
    }
  }

  function applyCustomHabitLabels() {
    const custom = Array.isArray(reminderPrefs.customHabits) ? reminderPrefs.customHabits : null;
    if (!custom) return;
    document.querySelectorAll('#habitsContainer input[data-habit-index]').forEach((cb) => {
      const idx = Number(cb.dataset.habitIndex);
      const customTxt = custom[idx];
      if (customTxt && cb.nextElementSibling) cb.nextElementSibling.textContent = customTxt;
    });
  }

  function renderCustomHabitsEditor(editor) {
    editor.replaceChildren();
    const current = Array.isArray(reminderPrefs.customHabits)
      ? reminderPrefs.customHabits
      : [...HABIT_LABELS];
    for (let i = 0; i < 6; i++) {
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.maxLength = 60;
      inp.value = current[i] || HABIT_LABELS[i];
      inp.dataset.customHabitIdx = String(i);
      inp.setAttribute('aria-label', `Nazwa nawyku ${i + 1}`);
      editor.append(inp);
    }
    const row = document.createElement('div');
    row.className = 'quick';
    row.style.marginTop = '6px';
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.textContent = 'Przywróć domyślne';
    resetBtn.addEventListener('click', async () => {
      await saveReminderPrefs({ customHabits: null });
      buildHabitsCheckboxes?.();
      updateHabitProgressUi?.();
      editingHabitMode = false;
      editor.hidden = true;
    });
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'primary';
    saveBtn.textContent = 'Zapisz nawyki';
    saveBtn.addEventListener('click', async () => {
      const next = [...editor.querySelectorAll('input[data-custom-habit-idx]')].map((n, idx) => n.value.trim() || HABIT_LABELS[idx]);
      await saveReminderPrefs({ customHabits: next });
      applyCustomHabitLabels();
      editingHabitMode = false;
      editor.hidden = true;
    });
    row.append(resetBtn, saveBtn);
    editor.append(row);
  }

  // ---- Reminders & Push Engine ----
  async function dispatchReminderNotification(title, body, tag, url = '/organizer/') {
    const payload = { type: 'SHOW_REMINDER', title, body, tag, url };
    if (swReg?.active) {
      swReg.active.postMessage(payload);
      return 'sw';
    }
    if ('serviceWorker' in navigator) {
      try {
        const reg = await navigator.serviceWorker.getRegistration('/organizer/');
        if (reg && typeof reg.showNotification === 'function') {
          await reg.showNotification(title, {
            body,
            tag,
            icon: '/aplikacje/organizer/organizer-ikona-192.png?v=20261207_26',
            data: { url }
          });
          return 'sw_reg';
        }
      } catch {}
    }
    if (typeof window.Notification === 'function' && Notification.permission === 'granted') {
      new Notification(title, { body, tag, icon: '/aplikacje/organizer/organizer-ikona-192.png?v=20261207_26' });
      return 'web_notif';
    }
    return 'toast_only';
  }

  function showInAppReminderToast(text) {
    const el = document.getElementById('reminderTestStatus');
    if (el) el.textContent = text;
  }

  async function saveReminderPrefs(patch = {}) {
    reminderPrefs = { ...reminderPrefs, ...patch };
    writeJson(LOCAL_REMINDERS_KEY, reminderPrefs);
    if (state.auth.authenticated) {
      if (navigator.onLine === false) {
        enqueueSyncOp({ kind: 'reminders', key: 'prefs', payload: reminderPrefs });
      } else {
        try {
          const resp = await apiFetch('/api/organizer/reminders', {
            method: 'PUT',
            body: JSON.stringify(reminderPrefs)
          });
          if (!resp.ok && resp.status >= 500) {
            enqueueSyncOp({ kind: 'reminders', key: 'prefs', payload: reminderPrefs });
          }
        } catch {
          enqueueSyncOp({ kind: 'reminders', key: 'prefs', payload: reminderPrefs });
        }
      }
    }
    syncRemindersFormUi();
  }

  function syncRemindersFormUi() {
    const en = document.getElementById('remEnabled');
    const mt = document.getElementById('remMorningTime');
    const et = document.getElementById('remEveningTime');
    const sr = document.getElementById('remSabbath');
    const st = document.getElementById('remSabbathTime');
    const qs = document.getElementById('remQuietStart');
    const qe = document.getElementById('remQuietEnd');
    if (en) en.checked = Boolean(reminderPrefs.enabled);
    if (mt) mt.value = reminderPrefs.morningTime || '07:00';
    if (et) et.value = reminderPrefs.eveningTime || '20:30';
    if (sr) sr.checked = reminderPrefs.sabbathReminder !== false;
    if (st) st.value = reminderPrefs.sabbathTime || '15:00';
    if (qs) qs.value = reminderPrefs.quietStart || '22:00';
    if (qe) qe.value = reminderPrefs.quietEnd || '06:30';
  }

  function runDueRemindersCheck() {
    if (!reminderPrefs.enabled) return;
    const now = new Date();
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Europe/Warsaw',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        weekday: 'short',
        hourCycle: 'h23'
      }).formatToParts(now).map((p) => [p.type, p.value])
    );
    const ymd = `${parts.year}-${parts.month}-${parts.day}`;
    const hhmm = `${parts.hour}:${parts.minute}`;
    if (isTimeInQuietHours(hhmm, reminderPrefs.quietStart, reminderPrefs.quietEnd)) return;

    const toMin = (s) => {
      const [h, m] = String(s || '00:00').split(':').map(Number);
      return (h || 0) * 60 + (m || 0);
    };
    const curMin = toMin(hhmm);
    const notified = readJson(LOCAL_NOTIFIED_KEY, {}) || {};
    const mark = (k) => {
      notified[`${ymd}:${k}`] = Date.now();
      writeJson(LOCAL_NOTIFIED_KEY, notified);
    };
    const isDue = (targetTime, key, windowMin = 20) => {
      if (notified[`${ymd}:${key}`]) return false;
      const diff = curMin - toMin(targetTime);
      return diff >= 0 && diff <= windowMin;
    };

    if (isDue(reminderPrefs.morningTime, 'morning')) {
      mark('morning');
      dispatchReminderNotification('📖 Bliżej Boga — poranne Słowo i Plan', 'Rozpocznij dzień z Biblią i 3 najważniejszymi priorytetami.', `morning-${ymd}`, '/organizer/?tile=biblePlan');
    }
    if (isDue(reminderPrefs.eveningTime, 'evening')) {
      mark('evening');
      dispatchReminderNotification('🌙 Wieczorne podsumowanie dnia', 'Zapisz wdzięczność Bogu i sprawdź postęp swoich 6 nawyków.', `evening-${ymd}`, '/organizer/?tile=prayer');
    }
    if (reminderPrefs.sabbathReminder && parts.weekday === 'Fri' && isDue(reminderPrefs.sabbathTime, 'sabbath')) {
      mark('sabbath');
      dispatchReminderNotification('🕊️ Przygotowanie do Szabatu', 'Sprawdź plan przygotowań przed zachodem słońca.', `sabbath-${ymd}`, '/organizer/?tile=yearCal');
    }
    for (const ev of eventsForDate(ymd)) {
      if (ev.allDay || Number(ev.reminderMinutes) < 0 || !ev.startTime) continue;
      const fireMin = toMin(ev.startTime) - Number(ev.reminderMinutes || 0);
      const diff = curMin - fireMin;
      if (diff >= 0 && diff <= 15 && !notified[`${ymd}:ev:${ev.id}`]) {
        mark(`ev:${ev.id}`);
        dispatchReminderNotification(`📅 ${ev.title}`, `${ev.startTime} • Bliżej Boga 2027`, `ev-${ev.id}`, '/organizer/?tile=yearCal');
      }
    }
  }

  // ---- Private Local Search & Drawer Subpanels ----
  function runPrivateSearch(queryText) {
    const listEl = document.getElementById('orgPrivateSearchResults');
    if (!listEl) return;
    const q = String(queryText || '').trim().toLowerCase();
    listEl.replaceChildren();
    if (q.length < 2) return;

    const hits = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith('cc-organizer-2027:day:')) continue;
      const dStr = key.replace('cc-organizer-2027:day:', '');
      const rec = readJson(key, null);
      if (!rec) continue;
      const pairs = [
        ['prayer', 'Modlitwa', rec.prayer],
        ['prayer', 'Wdzięczność', rec.gratitude],
        ['devotion', 'Rozważanie', rec.reflection],
        ['tasksHabits', 'Zadania', [rec.task1, rec.task2, rec.task3].filter(Boolean).join(' • ')],
        ['lifeEvening', 'Rodzina/Służba', [rec.service, rec.family, rec.evening].filter(Boolean).join(' • ')]
      ];
      for (const [tile, label, val] of pairs) {
        if (val && String(val).toLowerCase().includes(q)) {
          hits.push({ date: dStr, tile, label, snippet: String(val).slice(0, 90) });
        }
      }
    }
    for (const ev of eventsMap.values()) {
      if (!ev.deleted && `${ev.title} ${ev.notes || ''}`.toLowerCase().includes(q)) {
        hits.push({ date: ev.eventDate, tile: 'yearCal', label: 'Wydarzenie', snippet: ev.title });
      }
    }

    if (hits.length === 0) {
      const p = document.createElement('p');
      p.className = 'org-muted-note';
      p.textContent = ot('searchEmpty');
      listEl.append(p);
      return;
    }

    hits.slice(0, 12).forEach((hit) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'org-search-hit';
      b.innerHTML = `<strong>${hit.date} • ${hit.label}</strong>`;
      const sm = document.createElement('small');
      sm.textContent = hit.snippet;
      b.append(sm);
      b.addEventListener('click', () => {
        jumpToDate?.(hit.date);
        openSingleTile?.(hit.tile);
        closeRightDrawer?.();
      });
      listEl.append(b);
    });
  }

  function injectDrawerPanels() {
    const menu = document.getElementById('drawerMenuView');
    const panelView = document.getElementById('drawerPanelView');
    if (!menu || !panelView || document.querySelector('[data-drawer-view="reminders"]')) return;

    const btnRem = document.createElement('button');
    btnRem.type = 'button';
    btnRem.className = 'drawer-menu-btn';
    btnRem.dataset.drawerOpen = 'reminders';
    btnRem.innerHTML = `
      <span class="drawer-menu-ico" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
      </span>
      <span class="drawer-menu-text">
        <strong>Przypomnienia Push &amp; Kalendarz Google</strong>
        <small>Godziny Słowa, Szabat, wydarzenia i synchronizacja</small>
      </span>
      <span class="drawer-menu-arrow" aria-hidden="true">›</span>
    `;

    const btnTools = document.createElement('button');
    btnTools.type = 'button';
    btnTools.className = 'drawer-menu-btn';
    btnTools.dataset.drawerOpen = 'tools';
    btnTools.innerHTML = `
      <span class="drawer-menu-ico" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
      </span>
      <span class="drawer-menu-text">
        <strong>Szukaj wpisów &amp; Zainstaluj aplikację</strong>
        <small>Wyszukiwarka prywatna, tryb offline, Windows i Android</small>
      </span>
      <span class="drawer-menu-arrow" aria-hidden="true">›</span>
    `;

    const shareBanner = document.createElement('div');
    shareBanner.id = 'drawerShareAppBanner';
    shareBanner.className = 'drawer-share-app-banner';
    const waShareHref = () => `https://wa.me/?text=${encodeURIComponent(`${ot('shareAppText')} ${APP_SHARE_URL}`)}`;
    shareBanner.innerHTML = `
      <div class="drawer-share-top">
        <img src="/aplikacje/organizer/organizer-ikona-192.png?v=20261207_26" alt="" width="48" height="48" class="drawer-share-ico" />
        <div class="drawer-share-copy">
          <span id="shareAppEyebrow" class="drawer-share-eyebrow">${ot('shareAppEyebrow')}</span>
          <strong id="shareAppHeading">${ot('shareAppHeading')}</strong>
          <small id="shareAppSub">${ot('shareAppSub')}</small>
        </div>
      </div>
      <div class="drawer-share-actions">
        <button type="button" class="primary" id="btnDrawerShareApp">${ot('shareAppBtn')}</button>
        <a class="org-btn-link" id="btnDrawerShareAppWa" href="${waShareHref()}" target="_blank" rel="noopener noreferrer">${ot('shareAppWaBtn')}</a>
        <button type="button" id="btnDrawerCopyAppLink">${ot('shareAppCopyBtn')}</button>
      </div>
      <small id="drawerShareAppStatus" class="org-muted-note" aria-live="polite" hidden></small>
    `;

    menu.append(btnRem, btnTools, shareBanner);

    const secRem = document.createElement('section');
    secRem.className = 'drawer-subpanel';
    secRem.dataset.drawerView = 'reminders';
    secRem.setAttribute('aria-label', 'Przypomnienia Push i synchronizacja kalendarza');
    secRem.hidden = true;
    secRem.innerHTML = `
      <div class="org-rem-grid">
        <label class="check-wrap"><input type="checkbox" id="remEnabled" /><span><strong>Włącz przypomnienia Push i lokalne</strong></span></label>
        <div class="org-rem-row"><span>Poranne Słowo &amp; Biblia</span><input type="time" id="remMorningTime" value="07:00" aria-label="Godzina porannego przypomnienia" /></div>
        <div class="org-rem-row"><span>Wieczorna wdzięczność</span><input type="time" id="remEveningTime" value="20:30" aria-label="Godzina wieczornego przypomnienia" /></div>
        <label class="check-wrap"><input type="checkbox" id="remSabbath" checked /><span>Piątkowe przypomnienie o Szabacie</span></label>
        <div class="org-rem-row"><span>Godzina przygotowań</span><input type="time" id="remSabbathTime" value="15:00" aria-label="Godzina przypomnienia o Szabacie" /></div>
        <div class="org-rem-row"><span>Cisza nocna</span><span><input type="time" id="remQuietStart" value="22:00" aria-label="Początek ciszy" /> – <input type="time" id="remQuietEnd" value="06:30" aria-label="Koniec ciszy" /></span></div>
      </div>
      <div class="quick" style="margin-top:10px">
        <button type="button" class="primary" id="btnSaveReminders">Zapisz przypomnienia</button>
        <button type="button" id="btnTestReminder">Wyślij testowe przypomnienie</button>
      </div>
      <small id="reminderTestStatus" class="org-muted-note" aria-live="polite" style="display:block;margin-top:6px"></small>
      <hr style="border:0;border-top:1px solid var(--line);margin:14px 0" />
      <div class="drawer-gcal-box">
        <button type="button" class="primary" id="btnDrawerGcalQuickAdd" style="width:100%">+ Dodaj do Kalendarza Google (bez ostrzeżeń)</button>
        <button type="button" id="btnDrawerDownloadIcs" style="width:100%">Pobierz tydzień &amp; Szabat (.ics)</button>
        <button type="button" id="btnDrawerGcalSync" style="width:100%">Synchronizacja dwukierunkowa API (Beta)</button>
        <small id="drawerGcalStatusText" class="org-gcal-status" aria-live="polite">Synchronizacja dotyczy wyłącznie wydarzeń kalendarza (prywatne modlitwy pozostają ukryte).</small>
        <small id="drawerGcalVerifyHint" class="org-gcal-status">Uwaga: pełna synchronizacja API oczekuje na weryfikację Google (ekran „Zaawansowane → Przejdź dalej”). Powyższe 2 przyciski działają od razu bez ostrzeżeń.</small>
      </div>
    `;

    const secTools = document.createElement('section');
    secTools.className = 'drawer-subpanel';
    secTools.dataset.drawerView = 'tools';
    secTools.setAttribute('aria-label', 'Wyszukiwarka prywatna i instalacja aplikacji');
    secTools.hidden = true;
    secTools.innerHTML = `
      <span id="drawerSyncStatusBadge" class="day-badge" style="display:inline-flex;margin-bottom:10px">Online • tryb lokalny</span>
      <label class="field-label">
        <span class="lbl-title">Prywatna wyszukiwarka Twoich wpisów</span>
        <input type="search" id="orgPrivateSearchInput" placeholder="Szukaj modlitwy, notatki, wydarzenia…" aria-label="Szukaj we własnych wpisach" />
      </label>
      <div id="orgPrivateSearchResults" class="org-search-results"></div>
      <hr style="border:0;border-top:1px solid var(--line);margin:14px 0" />
      <div id="drawerInstallCard" class="org-install-card">
        <strong style="display:block;margin-bottom:4px">Zainstaluj Biblijny Organizer 2027</strong>
        <p style="margin:0 0 10px;font-size:0.84rem;color:var(--muted)">Ta sama pełna wersja na komputer z Windows (PWA) i telefon Android.</p>
        <span id="drawerInstalledBadge" class="day-badge" hidden>Korzystasz już z zainstalowanej aplikacji ✓</span>
        <div class="drawer-quick-grid" style="margin-top:6px">
          <button type="button" class="primary" id="drawerInstallWindowsBtn">Zainstaluj na Windows</button>
          <a class="org-btn-link" id="drawerInstallAndroidBtn" href="/aplikacje/organizer/#android">Zainstaluj na Androida</a>
        </div>
        <small id="drawerInstallHint" class="org-muted-note" hidden style="display:block;margin-top:8px"></small>
      </div>
    `;

    panelView.append(secRem, secTools);

    // Wire newly added drawer buttons via click delegation cleanly
    btnRem.addEventListener('click', () => {
      panelView.querySelectorAll('.drawer-subpanel').forEach((s) => { s.hidden = s !== secRem; });
      menu.hidden = true;
      panelView.hidden = false;
      const t = document.getElementById('rightDrawerTitle');
      if (t) t.textContent = ot('drawerReminders');
      syncRemindersFormUi();
    });
    btnTools.addEventListener('click', () => {
      panelView.querySelectorAll('.drawer-subpanel').forEach((s) => { s.hidden = s !== secTools; });
      menu.hidden = true;
      panelView.hidden = false;
      const t = document.getElementById('rightDrawerTitle');
      if (t) t.textContent = ot('drawerTools');
      updateOfflineBadge();
      updateInstallUiState();
    });

    document.getElementById('btnSaveReminders')?.addEventListener('click', async () => {
      const enabled = Boolean(document.getElementById('remEnabled').checked);
      if (enabled && typeof window.Notification === 'function' && Notification.permission === 'default') {
        try { await Notification.requestPermission(); } catch {}
      }
      await saveReminderPrefs({
        enabled,
        morningTime: document.getElementById('remMorningTime').value || '07:00',
        eveningTime: document.getElementById('remEveningTime').value || '20:30',
        sabbathReminder: Boolean(document.getElementById('remSabbath').checked),
        sabbathTime: document.getElementById('remSabbathTime').value || '15:00',
        quietStart: document.getElementById('remQuietStart').value || '22:00',
        quietEnd: document.getElementById('remQuietEnd').value || '06:30'
      });
      showInAppReminderToast('Zapisano ustawienia przypomnień i ciszy nocnej.');
    });

    document.getElementById('btnTestReminder')?.addEventListener('click', async () => {
      if (typeof window.Notification === 'function' && Notification.permission === 'default') {
        try { await Notification.requestPermission(); } catch {}
      }
      const mode = await dispatchReminderNotification(
        '📖 Bliżej Boga 2027 — Test przypomnienia',
        'Przypomnienia o planie dnia, czytaniu Biblii i szabacie działają poprawnie.',
        'cc-organizer-test',
        '/organizer/?tile=tasksHabits'
      );
      showInAppReminderToast(
        mode === 'toast_only'
          ? 'Podgląd przypomnienia aktywny (zezwalając przeglądarce na powiadomienia, zobaczysz je także poza kartą).'
          : 'Wysłano systemowe powiadomienie testowe.'
      );
    });

    document.getElementById('btnDrawerGcalQuickAdd')?.addEventListener('click', openQuickAddGoogleCalendar);
    document.getElementById('btnDrawerDownloadIcs')?.addEventListener('click', downloadWeekAndSabbathIcs);
    document.getElementById('btnDrawerGcalSync')?.addEventListener('click', syncWithGoogleCalendar);
    document.getElementById('orgPrivateSearchInput')?.addEventListener('input', (ev) => runPrivateSearch(ev.target.value));
    document.getElementById('drawerInstallWindowsBtn')?.addEventListener('click', triggerWindowsInstall);

    const setShareStatus = (msg) => {
      const st = document.getElementById('drawerShareAppStatus');
      if (!st) return;
      st.textContent = msg;
      st.hidden = !msg;
    };
    document.getElementById('btnDrawerShareApp')?.addEventListener('click', async () => {
      const shareText = ot('shareAppText');
      const shareTitle = ot('shareAppTitle');
      try {
        if (navigator.share) {
          await navigator.share({ title: shareTitle, text: shareText, url: APP_SHARE_URL });
          setShareStatus(ot('shareAppShared'));
          trackOrganizerEvent?.('organizer_share_app', { method: 'web_share' });
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
      try {
        await navigator.clipboard?.writeText(`${shareText} ${APP_SHARE_URL}`);
        setShareStatus(ot('shareAppCopied'));
        trackOrganizerEvent?.('organizer_share_app', { method: 'copy_fallback' });
      } catch {
        setShareStatus(APP_SHARE_URL);
      }
    });
    document.getElementById('btnDrawerCopyAppLink')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard?.writeText(APP_SHARE_URL);
        setShareStatus(ot('shareAppCopied'));
      } catch {
        setShareStatus(APP_SHARE_URL);
      }
      trackOrganizerEvent?.('organizer_share_app', { method: 'copy_link' });
    });
  }

  // ---- Init Execution ----
  buildCalendarUiIntoTile9();
  injectSharingAndCustomHabitsUi();
  injectDrawerPanels();
  applyCustomHabitLabels();
  syncRemindersFormUi();
  updateInstallUiState();
  updateOfflineBadge();
  renderCalendarExtras();
  void recoverPendingGcalRedirectSync();

  // Deep-link support (?tile=..., ?date=..., ?install=windows)
  const qs = new URLSearchParams(window.location.search);
  const deepDate = qs.get('date');
  const deepTile = qs.get('tile');
  if (deepDate && /^\d{4}-\d{2}-\d{2}$/.test(deepDate)) {
    setTimeout(() => jumpToDate?.(deepDate), 100);
  }
  if (deepTile) {
    setTimeout(() => openSingleTile?.(deepTile), 140);
  }
  if (qs.get('install') === 'windows' && !isInstalledApp() && !isAndroidNativeClient()) {
    setTimeout(() => {
      document.getElementById('openRightOrganizerBtn')?.click();
      setTimeout(() => document.querySelector('#drawerMenuView [data-drawer-open="tools"]')?.click(), 60);
    }, 350);
  }

  setInterval(runDueRemindersCheck, 30_000);
  setTimeout(runDueRemindersCheck, 4000);

  return {
    onBootstrapData(data) {
      if (data?.reminderPrefs && typeof data.reminderPrefs === 'object') {
        reminderPrefs = { ...DEFAULT_REMINDERS, ...data.reminderPrefs };
        writeJson(LOCAL_REMINDERS_KEY, reminderPrefs);
        syncRemindersFormUi();
        applyCustomHabitLabels();
      }
      flushOfflineQueue();
      syncEventsForCurrentMonth();
      updateOfflineBadge();
    },
    onDateOrMonthChanged() {
      syncEventsForCurrentMonth();
      renderCalendarExtras();
      document.getElementById('orgPrayerExtBar')?.__updateAnsweredUi?.();
      applyCustomHabitLabels();
    },
    onCalendarRendered(grid) {
      decorateCalendarEventDots(grid);
    },
    onHabitsRebuilt() {
      applyCustomHabitLabels();
    },
    onLocaleChanged() {
      renderCalendarExtras();
      document.getElementById('orgPrayerExtBar')?.__updateAnsweredUi?.();
      updateInstallUiState();
      updateOfflineBadge();
      const lbl = document.getElementById('prayerSharePromptLbl');
      if (lbl) lbl.textContent = ot('prayerShareLabel');
      const gcalNote = document.getElementById('gcalSyncStatusText');
      const dGcalNote = document.getElementById('drawerGcalStatusText');
      if (!gcalEngine || gcalEngine.status !== 'CONNECTED') {
        if (gcalNote) gcalNote.textContent = ot('gcalPrivacyNote');
        if (dGcalNote) dGcalNote.textContent = ot('gcalPrivacyNote');
      }
      const waBtn = document.getElementById('btnDrawerShareAppWa');
      if (waBtn) waBtn.href = `https://wa.me/?text=${encodeURIComponent(`${ot('shareAppText')} ${APP_SHARE_URL}`)}`;
      applyCustomHabitLabels();
    }
  };
}
