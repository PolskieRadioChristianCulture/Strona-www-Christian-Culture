/**
 * Bliżej Boga 2027 — Lokalizacja PL / EN / DE dla Web, Windows PWA i Android APK
 * ZERO COST: statyczne słowniki bez zewnętrznych zapytań sieciowych.
 */

export const ORGANIZER_SUPPORTED_LOCALES = Object.freeze(['pl', 'en', 'de']);

export function getOrganizerLocale() {
  try {
    if (typeof window !== 'undefined' && window.EkoCCI18n && typeof window.EkoCCI18n.getLocale === 'function') {
      const l = String(window.EkoCCI18n.getLocale()).slice(0, 2).toLowerCase();
      if (ORGANIZER_SUPPORTED_LOCALES.includes(l)) return l;
    }
    const stored = sessionStorage.getItem('ekocc_ui_lang') || localStorage.getItem('ekocc_ui_lang');
    if (stored && /^(pl|en|de)$/i.test(stored.trim())) return stored.trim().toLowerCase();
    const m = document.cookie.match(/(?:^|;\s*)ekocc_lang=(pl|en|de)\b/i);
    if (m) return m[1].toLowerCase();
  } catch {}
  const htmlLang = ((typeof document !== 'undefined' && document.documentElement?.lang) || 'pl').slice(0, 2).toLowerCase();
  return ORGANIZER_SUPPORTED_LOCALES.includes(htmlLang) ? htmlLang : 'pl';
}

export const ORGANIZER_MONTHS_I18N = Object.freeze({
  pl: ['Grudzień 2026', 'Styczeń 2027', 'Luty 2027', 'Marzec 2027', 'Kwiecień 2027', 'Maj 2027', 'Czerwiec 2027', 'Lipiec 2027', 'Sierpień 2027', 'Wrzesień 2027', 'Październik 2027', 'Listopad 2027', 'Grudzień 2027'],
  en: ['December 2026', 'January 2027', 'February 2027', 'March 2027', 'April 2027', 'May 2027', 'June 2027', 'July 2027', 'August 2027', 'September 2027', 'October 2027', 'November 2027', 'December 2027'],
  de: ['Dezember 2026', 'Januar 2027', 'Februar 2027', 'März 2027', 'April 2027', 'Mai 2027', 'Juni 2027', 'Juli 2027', 'August 2027', 'September 2027', 'Oktober 2027', 'November 2027', 'Dezember 2027']
});

export const ORGANIZER_WEEKDAYS_SUN_FIRST = Object.freeze({
  pl: ['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  de: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']
});

export const ORGANIZER_HABITS_I18N = Object.freeze({
  pl: ['Modlitwa poranna i wieczorna', 'Czytanie Biblii według planu', 'Cisza przed Bogiem i wdzięczność', 'Troska o ciało i ruch', 'Dobro lub służba dla bliźniego', 'Porządek dnia i sen'],
  en: ['Morning & evening prayer', 'Daily Bible plan reading', 'Quiet time & gratitude', 'Body care & movement', 'Kindness or service to others', 'Daily order & restful sleep'],
  de: ['Morgen- & Abendgebet', 'Bibelleseplan heute', 'Stille vor Gott & Dankbarkeit', 'Gesundheit & Bewegung', 'Dienst & Nächstenliebe', 'Tagesordnung & guter Schlaf']
});

export const ORGANIZER_DICT = Object.freeze({
  pl: {
    brandKobieta: 'Bliżej Boga {year} • Edycja Kobieca',
    brandMezczyzna: 'Bliżej Boga {year} • Edycja Męska',
    pageIndicator: 'Strona {cur} / {total}',
    welcomeGoodMorning: 'Dzień dobry, {name}!',
    callerKobieta: 'Uczennico Jezusa',
    callerMezczyzna: 'Uczniu Jezusa',
    editionIntroKobieta: 'Wzrastaj w pokoju serca, czułości, modlitwie i codziennej obecności Boga.',
    editionIntroMezczyzna: 'Bądź mężny, mocny w Panu i wierny w powierzonych zadaniach oraz służbie.',
    reflectionPromptKobieta: 'Co Bóg mówi dzisiaj do mojego serca? (Z Biblią za pan brat)',
    reflectionPromptMezczyzna: 'Co Słowo Boże dziś prostuje, umacnia i zleca mi do wykonania?',
    prayerHeading: 'Modlitwa i wdzięczność',
    prayerPrompt: 'Moje modlitwy i intencje',
    gratitudePrompt: 'Lista wdzięczności i odpowiedzi Boga',
    lifeHeadingKobieta: 'Dom, relacje, troska, finanse i wieczór',
    lifeHeadingMezczyzna: 'Odpowiedzialność, dom, służba, praca i bilans dnia',
    servicePromptKobieta: 'Jak mogę dziś wnieść pokój, troskę i miłość Jezusa?',
    servicePromptMezczyzna: 'Jak mogę dziś stanąć wiernie w służbie, odpowiedzialności i miłości?',
    habitProgress: 'Postęp nawyków dnia: {done} z {total}',
    loginBtn: 'Zaloguj (LUMINA)',
    logoutBtn: 'Wyloguj',
    dockStart: 'Start',
    dockCal: 'Kalendarz',
    dockBible: 'Biblia',
    dockTasks: 'Zadania',
    dockMore: 'Więcej',
    drawerCalendar: 'Kalendarz i wybór dnia',
    drawerHabits: 'Postęp nawyków',
    drawerPages: 'Nawigacja po stronach',
    drawerAccount: 'Edycja, wygląd i konto',
    drawerData: 'Twoje dane, PDF i konto',
    drawerReminders: 'Przypomnienia i Kalendarz Google',
    drawerTools: 'Szukaj i Zainstaluj',
    drawerMenuTitle: 'Opcje organizera',
    viewMonth: 'Miesiąc',
    viewWeek: 'Tydzień (Nd–So)',
    viewYear: 'Rok 2027',
    daySchedule: 'Harmonogram dnia ({date})',
    addEventBtn: '+ Dodaj wydarzenie',
    noEventsEmpty: 'Brak zaplanowanych wydarzeń na ten dzień. Dodaj spotkanie, służbę lub przypomnienie.',
    gcalSyncBtn: 'Synchronizacja dwukierunkowa API (Beta)',
    gcalQuickAddBtn: '+ Dodaj do Kalendarza Google (bez ostrzeżeń)',
    icsWeekBtn: 'Pobierz tydzień & Szabat (.ics)',
    gcalPrivacyNote: 'Synchronizacja dotyczy wyłącznie wydarzeń kalendarza (prywatne modlitwy pozostają ukryte).',
    gcalVerifyHint: 'Uwaga: pełna synchronizacja API oczekuje na weryfikację Google (ekran „Zaawansowane → Przejdź dalej”). Powyższe 2 przyciski działają od razu bez ostrzeżeń.',
    gcalConnecting: 'Łączenie z Kalendarzem Google…',
    gcalSyncedCount: 'Połączono z Kalendarzem Google • zdarzeń: {count}',
    shareBibleBtn: 'Udostępnij werset i postęp',
    markAnsweredBtn: '✓ Wysłuchana modlitwa',
    markAnsweredSaved: '✓ Wysłuchana (zapisano)',
    answeredCountPill: 'Wysłuchanych: {count}',
    openPrayerReqBtn: 'Poproś o modlitwę (1 zdanie)',
    prayerShareLabel: 'Krótka prośba do udostępnienia (resztę modlitwy zachowujemy prywatnie):',
    prayerLumiSendBtn: 'Wyślij na Czat Ogólny LUMI',
    prayerCopyBtn: 'Udostępnij / Kopiuj',
    cancelBtn: 'Anuluj',
    prayerLoginNeeded: 'Zaloguj się kontem LUMINA, aby opublikować prośbę na Czacie Ogólnym.',
    prayerLumiSending: 'Wysyłanie na Czat Ogólny LUMI…',
    prayerLumiSent: 'Prośba opublikowana na Czacie Ogólnym LUMI Messenger ✓',
    prayerOpenLumiChat: 'Otwórz Czat Ogólny →',
    prayerLumiFailed: 'Nie udało się wysłać wiadomości do chmury LUMI. Spróbuj ponownie.',
    prayerLumiPrefix: '🙏 Prośba o modlitwę (Organizer Bliżej Boga): ',
    editHabitsBtn: 'Edytuj nazwy',
    resetHabitsBtn: 'Przywróć domyślne',
    saveHabitsBtn: 'Zapisz nawyki',
    winInstallBtn: 'Zainstaluj na Windows (PWA)',
    winInstallReadyBtn: 'Zainstaluj teraz (1 klik — Windows)',
    andInstallBtn: 'Zainstaluj na Androida',
    searchPlaceholder: 'Szukaj modlitwy, notatki, wydarzenia…',
    searchEmpty: 'Brak pasujących wpisów w pamięci urządzenia.',
    remSaveBtn: 'Zapisz przypomnienia',
    remTestBtn: 'Wyślij testowe przypomnienie',
    shareAppEyebrow: 'POLEĆ BLISKIM',
    shareAppHeading: 'Udostępnij aplikację Bliżej Boga',
    shareAppSub: 'Wyślij link bliskim — działa na Androidzie, Windows i w przeglądarce.',
    shareAppBtn: 'Udostępnij aplikację',
    shareAppWaBtn: 'WhatsApp',
    shareAppCopyBtn: 'Kopiuj link',
    shareAppTitle: 'Bliżej Boga — Biblijny Organizer (Christian Culture)',
    shareAppText: 'Polecam aplikację Bliżej Boga — plan 66 ksiąg Biblii, modlitwa, nawyki i kalendarz na Androida, Windows i w przeglądarce:',
    shareAppCopied: 'Skopiowano link aplikacji do schowka ✓',
    shareAppShared: 'Dziękujemy za polecenie aplikacji Bliżej Boga ✓',
    feastsPremiumBadge: 'PREMIUM • Patroni i Mecenasi',
    feastsToggleLabel: 'Pokaż 7 świąt biblijnych (Kpł 23)',
    feastsLockedHint: 'Opcja dodatkowa wyłącznie dla Patronów i Mecenasów misji. Wskazuje na Chrystusa (Kol 2:17) — domyślnie wyłączona.',
    feastsUnlockedHint: 'Aktywna opcja Patrona/Mecenasa: święta wskazują na Chrystusa (Kol 2:17) i zachowują odrębność Szabatu 7. dnia.',
    feastsUnlockBtn: 'Odblokuj jako Patron / Mecenas',
    feastsOverviewSummary: '7 świąt biblijnych (Kpł 23) — kalendarz 2027 i wskazanie na Chrystusa',
    feastsVerseLabel: 'Słowo (UBG)',
    feastsMeaningLabel: 'Wskazanie na Chrystusa',
    feastsJumpBtn: 'Przejdź do daty',
    feastsStartPill: '{icon} Święto biblijne: {title} ({hebrew}) →'
  },
  en: {
    brandKobieta: "Closer to God {year} • Women's Edition",
    brandMezczyzna: "Closer to God {year} • Men's Edition",
    pageIndicator: 'Page {cur} / {total}',
    welcomeGoodMorning: 'Good morning, {name}!',
    callerKobieta: 'Disciple of Jesus',
    callerMezczyzna: 'Disciple of Jesus',
    editionIntroKobieta: "Grow in peace of heart, grace, prayer, and God's daily presence.",
    editionIntroMezczyzna: 'Be courageous, strong in the Lord, and faithful in your calling and service.',
    reflectionPromptKobieta: 'What is God speaking to my heart today? (Daily Bible Reflections)',
    reflectionPromptMezczyzna: "What is God's Word correcting, strengthening, and calling me to act on today?",
    prayerHeading: 'Prayer & Gratitude',
    prayerPrompt: 'My prayers & intentions',
    gratitudePrompt: "Gratitude list & God's answers",
    lifeHeadingKobieta: 'Home, relationships, care, finances & evening review',
    lifeHeadingMezczyzna: 'Stewardship, family, service, work & daily review',
    servicePromptKobieta: 'How can I bring peace, care, and the love of Jesus today?',
    servicePromptMezczyzna: 'How can I stand faithfully in service, responsibility, and love today?',
    habitProgress: 'Daily habit progress: {done} of {total}',
    loginBtn: 'Sign in (LUMINA)',
    logoutBtn: 'Sign out',
    dockStart: 'Home',
    dockCal: 'Calendar',
    dockBible: 'Bible',
    dockTasks: 'Tasks',
    dockMore: 'More',
    drawerCalendar: 'Calendar & day picker',
    drawerHabits: 'Habit progress',
    drawerPages: 'Page navigation',
    drawerAccount: 'Edition, theme & account',
    drawerData: 'Your data, PDF & account',
    drawerReminders: 'Push Reminders & Google Calendar',
    drawerTools: 'Search & Install App',
    drawerMenuTitle: 'Organizer options',
    viewMonth: 'Month',
    viewWeek: 'Week (Sun–Sat)',
    viewYear: 'Year 2027',
    daySchedule: 'Day schedule ({date})',
    addEventBtn: '+ Add event',
    noEventsEmpty: 'No events scheduled for this day yet. Add a meeting, ministry, or reminder.',
    gcalSyncBtn: 'Two-way API Sync (Beta)',
    gcalQuickAddBtn: '+ Add to Google Calendar (instant)',
    icsWeekBtn: 'Download Week & Sabbath (.ics)',
    gcalPrivacyNote: 'Only calendar events sync (your private prayers & finances remain strictly hidden).',
    gcalVerifyHint: 'Note: direct API sync is awaiting Google OAuth review (“Advanced → Continue”). The 2 buttons above work immediately with zero warnings.',
    gcalConnecting: 'Connecting to Google Calendar…',
    gcalSyncedCount: 'Connected to Google Calendar • events: {count}',
    shareBibleBtn: 'Share verse & progress',
    markAnsweredBtn: '✓ Answered prayer',
    markAnsweredSaved: '✓ Answered (saved)',
    answeredCountPill: 'Answered: {count}',
    openPrayerReqBtn: 'Ask for prayer (1 sentence)',
    prayerShareLabel: 'Short prayer request to share (your journal remains private):',
    prayerLumiSendBtn: 'Post to LUMI Public Chat',
    prayerCopyBtn: 'Share / Copy',
    cancelBtn: 'Cancel',
    prayerLoginNeeded: 'Sign in with your LUMINA account to post to LUMI Public Chat.',
    prayerLumiSending: 'Sending to LUMI Public Chat…',
    prayerLumiSent: 'Prayer request posted to LUMI Messenger Public Chat ✓',
    prayerOpenLumiChat: 'Open Public Chat →',
    prayerLumiFailed: 'Could not send to LUMI cloud chat right now. Please try again.',
    prayerLumiPrefix: '🙏 Prayer request (Closer to God Organizer): ',
    editHabitsBtn: 'Rename habits',
    resetHabitsBtn: 'Reset defaults',
    saveHabitsBtn: 'Save habits',
    winInstallBtn: 'Install on Windows (PWA)',
    winInstallReadyBtn: 'Install now (1-click — Windows)',
    andInstallBtn: 'Install on Android',
    searchPlaceholder: 'Search prayers, notes, events…',
    searchEmpty: 'No matching local entries found.',
    remSaveBtn: 'Save reminders',
    remTestBtn: 'Send test reminder',
    shareAppEyebrow: 'SHARE WITH OTHERS',
    shareAppHeading: 'Share Closer to God App',
    shareAppSub: 'Send the link to family & friends — works on Android, Windows, and web.',
    shareAppBtn: 'Share app',
    shareAppWaBtn: 'WhatsApp',
    shareAppCopyBtn: 'Copy link',
    shareAppTitle: 'Closer to God — Bible Organizer (Christian Culture)',
    shareAppText: 'I recommend the Closer to God Organizer app — 66-book Bible plan, prayer, habits & calendar for Android, Windows & web:',
    shareAppCopied: 'App link copied to clipboard ✓',
    shareAppShared: 'Thank you for sharing Closer to God ✓',
    feastsPremiumBadge: 'PREMIUM • Patrons & Benefactors',
    feastsToggleLabel: 'Show 7 Biblical Feasts (Lev 23)',
    feastsLockedHint: 'Optional feature exclusively for Patrons & Benefactors. Points to Christ (Col 2:17) — off by default.',
    feastsUnlockedHint: 'Active Patron/Benefactor option: feasts point to Christ (Col 2:17) while honoring the weekly 7th-day Sabbath.',
    feastsUnlockBtn: 'Unlock as Patron / Benefactor',
    feastsOverviewSummary: '7 Biblical Feasts (Lev 23) — 2027 guide & meaning in Christ',
    feastsVerseLabel: 'Scripture',
    feastsMeaningLabel: 'Fulfillment in Christ',
    feastsJumpBtn: 'Go to date',
    feastsStartPill: '{icon} Biblical Feast: {title} ({hebrew}) →'
  },
  de: {
    brandKobieta: 'Näher bei Gott {year} • Frauen-Edition',
    brandMezczyzna: 'Näher bei Gott {year} • Männer-Edition',
    pageIndicator: 'Seite {cur} / {total}',
    welcomeGoodMorning: 'Guten Morgen, {name}!',
    callerKobieta: 'Jüngerin Jesu',
    callerMezczyzna: 'Jünger Jesu',
    editionIntroKobieta: 'Wachse im Herzensfrieden, in Fürsorge, Gebet und Gottes täglicher Nähe.',
    editionIntroMezczyzna: 'Sei mutig, stark im Herrn und treu in deinen Aufgaben und im Dienst.',
    reflectionPromptKobieta: 'Was spricht Gott heute zu meinem Herzen? (Tägliche Bibelbetrachtung)',
    reflectionPromptMezczyzna: 'Was korrigiert, stärkt und beauftragt Gottes Wort mir heute?',
    prayerHeading: 'Gebet & Dankbarkeit',
    prayerPrompt: 'Meine Gebete & Anliegen',
    gratitudePrompt: 'Dankbarkeit & Gebetserhörungen',
    lifeHeadingKobieta: 'Zuhause, Beziehungen, Fürsorge, Finanzen & Abendrückblick',
    lifeHeadingMezczyzna: 'Verantwortung, Familie, Dienst, Arbeit & Tagesbilanz',
    servicePromptKobieta: 'Wie kann ich heute Frieden, Fürsorge und Jesu Liebe weitergeben?',
    servicePromptMezczyzna: 'Wie kann ich heute treu im Dienst, in Verantwortung und Liebe stehen?',
    habitProgress: 'Tagesgewohnheiten: {done} von {total}',
    loginBtn: 'Anmelden (LUMINA)',
    logoutBtn: 'Abmelden',
    dockStart: 'Start',
    dockCal: 'Kalender',
    dockBible: 'Bibel',
    dockTasks: 'Aufgaben',
    dockMore: 'Mehr',
    drawerCalendar: 'Kalender & Tageswahl',
    drawerHabits: 'Fortschritt der Gewohnheiten',
    drawerPages: 'Seitennavigation',
    drawerAccount: 'Edition, Design & Konto',
    drawerData: 'Daten, PDF & Konto',
    drawerReminders: 'Erinnerungen & Google Kalender',
    drawerTools: 'Suche & App installieren',
    drawerMenuTitle: 'Organizer-Optionen',
    viewMonth: 'Monat',
    viewWeek: 'Woche (So–Sa)',
    viewYear: 'Jahr 2027',
    daySchedule: 'Tagesplan ({date})',
    addEventBtn: '+ Termin hinzufügen',
    noEventsEmpty: 'Noch keine Termine für diesen Tag. Füge ein Treffen, einen Dienst oder eine Erinnerung hinzu.',
    gcalSyncBtn: 'Zwei-Wege-API-Sync (Beta)',
    gcalQuickAddBtn: '+ Zu Google Kalender hinzufügen (direkt)',
    icsWeekBtn: 'Woche & Sabbat laden (.ics)',
    gcalPrivacyNote: 'Nur Kalendertermine werden synchronisiert (private Gebete bleiben vertraulich).',
    gcalVerifyHint: 'Hinweis: Die direkte API-Sync wartet auf die Google-Prüfung („Erweitert → Weiter“). Die 2 oberen Tasten funktionieren sofort ohne Warnung.',
    gcalConnecting: 'Verbindung mit Google Kalender…',
    gcalSyncedCount: 'Mit Google Kalender verbunden • Termine: {count}',
    shareBibleBtn: 'Bibelvers & Fortschritt teilen',
    markAnsweredBtn: '✓ Gebet erhört',
    markAnsweredSaved: '✓ Erhört (gespeichert)',
    answeredCountPill: 'Erhört: {count}',
    openPrayerReqBtn: 'Um Gebet bitten (1 Satz)',
    prayerShareLabel: 'Kurze Gebetsbitte zum Teilen (dein Tagebuch bleibt privat):',
    prayerLumiSendBtn: 'An öffentlichen LUMI-Chat senden',
    prayerCopyBtn: 'Teilen / Kopieren',
    cancelBtn: 'Abbrechen',
    prayerLoginNeeded: 'Melde dich mit deinem LUMINA-Konto an, um im öffentlichen Chat zu posten.',
    prayerLumiSending: 'Sende an den öffentlichen LUMI-Chat…',
    prayerLumiSent: 'Gebetsanliegen im öffentlichen LUMI-Chat veröffentlicht ✓',
    prayerOpenLumiChat: 'Öffentlichen Chat öffnen →',
    prayerLumiFailed: 'Konnte nicht gesendet werden. Bitte versuche es erneut.',
    prayerLumiPrefix: '🙏 Gebetsanliegen (Bibel-Organizer): ',
    editHabitsBtn: 'Namen bearbeiten',
    resetHabitsBtn: 'Standard wiederherstellen',
    saveHabitsBtn: 'Gewohnheiten speichern',
    winInstallBtn: 'Für Windows installieren (PWA)',
    winInstallReadyBtn: 'Jetzt installieren (1 Klick — Windows)',
    andInstallBtn: 'Für Android installieren',
    searchPlaceholder: 'Gebete, Notizen, Termine suchen…',
    searchEmpty: 'Keine passenden lokalen Einträge gefunden.',
    remSaveBtn: 'Erinnerungen speichern',
    remTestBtn: 'Testerinnerung senden',
    shareAppEyebrow: 'EMPFEHLEN',
    shareAppHeading: 'App Näher bei Gott teilen',
    shareAppSub: 'Teile den Link — läuft auf Android, Windows und im Browser.',
    shareAppBtn: 'App teilen',
    shareAppWaBtn: 'WhatsApp',
    shareAppCopyBtn: 'Link kopieren',
    shareAppTitle: 'Näher bei Gott — Bibel-Organizer (Christian Culture)',
    shareAppText: 'Ich empfehle die App Näher bei Gott — 66-Bücher-Bibelleseplan, Gebet, Gewohnheiten & Kalender für Android, Windows & Web:',
    shareAppCopied: 'App-Link in Zwischenablage kopiert ✓',
    shareAppShared: 'Danke fürs Teilen von Näher bei Gott ✓',
    feastsPremiumBadge: 'PREMIUM • Förderer & Mäzene',
    feastsToggleLabel: '7 biblische Feste (3. Mo 23) anzeigen',
    feastsLockedHint: 'Optionale Funktion nur für Förderer & Mäzene. Weist auf Christus hin (Kol 2,17) — standardmäßig aus.',
    feastsUnlockedHint: 'Aktive Förderer-Option: Feste weisen auf Christus (Kol 2,17) und wahren den wöchentlichen 7.-Tag-Sabbat.',
    feastsUnlockBtn: 'Als Förderer / Mäzen freischalten',
    feastsOverviewSummary: '7 biblische Feste (3. Mo 23) — Kalender 2027 & Bedeutung in Christus',
    feastsVerseLabel: 'Bibelwort',
    feastsMeaningLabel: 'Hinweis auf Christus',
    feastsJumpBtn: 'Zum Datum',
    feastsStartPill: '{icon} Biblisches Fest: {title} ({hebrew}) →'
  }
});

export function ot(key, params = {}, fallback = '') {
  const loc = getOrganizerLocale();
  const d = ORGANIZER_DICT[loc] || ORGANIZER_DICT.pl;
  let tpl = d[key] !== undefined ? d[key] : (ORGANIZER_DICT.pl[key] !== undefined ? ORGANIZER_DICT.pl[key] : (fallback || key));
  if (typeof params === 'string') return tpl;
  if (params && typeof params === 'object') {
    for (const [k, v] of Object.entries(params)) {
      tpl = tpl.replaceAll(`{${k}}`, String(v ?? ''));
    }
  }
  return tpl;
}

export function getOrganizerMonthName(monthIdx, lang = getOrganizerLocale()) {
  const arr = ORGANIZER_MONTHS_I18N[lang] || ORGANIZER_MONTHS_I18N.pl;
  return arr[monthIdx] || ORGANIZER_MONTHS_I18N.pl[monthIdx] || '';
}

export function getOrganizerWeekdayShorts(lang = getOrganizerLocale()) {
  return ORGANIZER_WEEKDAYS_SUN_FIRST[lang] || ORGANIZER_WEEKDAYS_SUN_FIRST.pl;
}

export function getOrganizerHabitLabels(lang = getOrganizerLocale()) {
  return ORGANIZER_HABITS_I18N[lang] || ORGANIZER_HABITS_I18N.pl;
}

// Bezstratna mapa selektorów HTML (zapamiętuje oryginalny tekst PL przy pierwszym przełączeniu)
const STATIC_DOM_TRANSLATIONS = [
  ['#bottomDockNav [data-open-tile="rules"] > span:last-child', { en: 'Home', de: 'Start' }],
  ['#bottomDockNav [data-open-tile="yearCal"] > span:last-child', { en: 'Calendar', de: 'Kalender' }],
  ['#bottomDockNav [data-open-tile="biblePlan"] > span:last-child', { en: 'Bible', de: 'Bibel' }],
  ['#bottomDockNav [data-open-tile="tasksHabits"] > span:last-child', { en: 'Tasks', de: 'Aufgaben' }],
  ['#dockMoreBtn > span:last-child', { en: 'More', de: 'Mehr' }],
  ['[data-tile-panel="rules"] .mock-hero-sub', { en: 'Bible Organizer · Daily Guide', de: 'Bibel-Organizer · Täglicher Begleiter' }],
  ['[data-tile-panel="devotion"] .mock-hero-h2', { en: 'Close to the Bible Daily', de: 'Täglich mit der Bibel vertraut' }],
  ['[data-tile-panel="devotion"] .mock-hero-sub', { en: 'Daily devotional reflection and personal notes before God', de: 'Tägliche Andacht und persönliche Notizen vor Gott' }],
  ['[data-tile-panel="biblePlan"] .mock-hero-h2', { en: 'Bible Reading Plan', de: 'Bibelleseplan' }],
  ['[data-tile-panel="biblePlan"] .mock-hero-sub', { en: '66 Books • 1,189 Chapters in 365 Days', de: '66 Bücher • 1.189 Kapitel in 365 Tagen' }],
  ['[data-tile-panel="prayer"] .mock-hero-sub', { en: "My Prayers · Gratitude · Intentions · God's Answers", de: 'Gebete · Dankbarkeit · Anliegen · Erhörungen' }],
  ['[data-tile-panel="tasksHabits"] .mock-hero-h2', { en: 'Priorities & 6 Habits', de: 'Prioritäten & 6 Gewohnheiten' }],
  ['[data-tile-panel="tasksHabits"] .mock-hero-sub', { en: 'Top three priorities and daily habits of a disciple of Jesus', de: 'Die drei wichtigsten Prioritäten und täglichen Gewohnheiten' }],
  ['[data-tile-panel="lifeEvening"] .mock-hero-sub', { en: 'Relationships, stewardship, growth & evening reflection before God', de: 'Beziehungen, Arbeit, Wachstum & Abendrückblick vor Gott' }],
  ['[data-tile-panel="yearGoals"] .mock-hero-h2', { en: 'My 2027 Goals', de: 'Meine Ziele für 2027' }],
  ['[data-tile-panel="yearGoals"] .mock-hero-sub', { en: 'Annual Goals · Good Habits · Spiritual Growth · Family · Ministry', de: 'Jahresziele · Gewohnheiten · Geistliches Wachstum · Familie' }],
  ['[data-tile-panel="yearCal"] .mock-hero-h2', { en: '365-Day Calendar', de: '365-Tage-Kalender' }],
  ['[data-tile-panel="yearCal"] .mock-hero-sub', { en: 'Week from Sunday (Sun) toward Saturday (Sabbath)', de: 'Woche von Sonntag (So) bis Samstag (Sabbat)' }],
  ['[data-tile-panel="printQr"] .mock-hero-h2', { en: 'Printable A5 Edition & QR', de: 'Druck-Edition A5 & QR' }],
  ['[data-tile-panel="printQr"] .mock-hero-sub', { en: '148 × 210 mm Format · 10 CC Ecosystem QR Codes', de: 'Format 148 × 210 mm · 10 CC-Ökosystem QR-Codes' }],
  ['[data-tile-panel="ecosystem"] .mock-hero-h2', { en: 'Christian Culture Ecosystem', de: 'Christian Culture Ökosystem' }],
  ['[data-tile-panel="ecosystem"] .mock-hero-sub', { en: 'CC-ONE Apps, Reflections, Privacy & Mission Support', de: 'CC-ONE Apps, Andachten, Datenschutz & Missionshilfe' }],
  ['#drawerMenuView [data-drawer-open="calendar"] strong', { en: 'Calendar & Day Picker', de: 'Kalender & Tageswahl' }],
  ['#drawerMenuView [data-drawer-open="habits"] strong', { en: 'Habit Progress', de: 'Gewohnheiten' }],
  ['#drawerMenuView [data-drawer-open="pages"] strong', { en: 'Page Navigation', de: 'Seitennavigation' }],
  ['#drawerMenuView [data-drawer-open="account"] strong', { en: 'Edition, Theme & Account', de: 'Edition, Design & Konto' }],
  ['#drawerMenuView [data-drawer-open="data"] strong', { en: 'Data, PDF & Privacy', de: 'Daten, PDF & Datenschutz' }],
  ['#drawerMenuView [data-drawer-open="reminders"] strong', { en: 'Push Reminders & Google Calendar', de: 'Push-Erinnerungen & Google Kalender' }],
  ['#drawerMenuView [data-drawer-open="tools"] strong', { en: 'Private Search & Install App', de: 'Private Suche & App installieren' }],
  ['#drawerBackToMenuBtn', { en: '‹ Back to options', de: '‹ Zurück zu Optionen' }],
  ['#btnToggleAddEvent', { en: '+ Add event', de: '+ Termin hinzufügen' }],
  ['#btnGcalQuickAddToday', { en: '+ Add to Google Calendar (instant)', de: '+ Zu Google Kalender hinzufügen (direkt)' }],
  ['#btnGcalSyncNow', { en: 'Two-way API Sync (Beta)', de: 'Zwei-Wege-API-Sync (Beta)' }],
  ['#btnDownloadWeekIcs', { en: 'Download Week & Sabbath (.ics)', de: 'Woche & Sabbat laden (.ics)' }],
  ['#btnDrawerGcalQuickAdd', { en: '+ Add to Google Calendar (instant)', de: '+ Zu Google Kalender hinzufügen (direkt)' }],
  ['#btnDrawerDownloadIcs', { en: 'Download Week & Sabbath (.ics)', de: 'Woche & Sabbat laden (.ics)' }],
  ['#btnDrawerGcalSync', { en: 'Two-way API Sync (Beta)', de: 'Zwei-Wege-API-Sync (Beta)' }],
  ['#gcalVerifyHint', { en: 'Note: direct API sync is awaiting Google OAuth review (“Advanced → Continue”). The 2 buttons above work immediately with zero warnings.', de: 'Hinweis: Die direkte API-Sync wartet auf die Google-Prüfung („Erweitert → Weiter“). Die 2 oberen Tasten funktionieren sofort ohne Warnung.' }],
  ['#drawerGcalVerifyHint', { en: 'Note: direct API sync is awaiting Google OAuth review (“Advanced → Continue”). The 2 buttons above work immediately with zero warnings.', de: 'Hinweis: Die direkte API-Sync wartet auf die Google-Prüfung („Erweitert → Weiter“). Die 2 oberen Tasten funktionieren sofort ohne Warnung.' }],
  ['#shareAppEyebrow', { en: 'SHARE WITH OTHERS', de: 'EMPFEHLEN' }],
  ['#shareAppHeading', { en: 'Share Closer to God App', de: 'App Näher bei Gott teilen' }],
  ['#shareAppSub', { en: 'Send the link to family & friends — works on Android, Windows, and web.', de: 'Teile den Link — läuft auf Android, Windows und im Browser.' }],
  ['#btnDrawerShareApp', { en: 'Share app', de: 'App teilen' }],
  ['#btnDrawerCopyAppLink', { en: 'Copy link', de: 'Link kopieren' }],
  ['#btnShareBibleCard', { en: 'Share verse & progress', de: 'Bibelvers & Fortschritt teilen' }],
  ['#btnOpenPrayerRequest', { en: 'Ask for prayer (1 sentence)', de: 'Um Gebet bitten (1 Satz)' }],
  ['#btnSendPrayerLumiChat', { en: 'Post to LUMI Public Chat', de: 'An öffentlichen LUMI-Chat senden' }],
  ['#btnSendPrayerShare', { en: 'Share / Copy', de: 'Teilen / Kopieren' }],
  ['#btnCancelPrayerShare', { en: 'Cancel', de: 'Abbrechen' }],
  ['#btnEditHabitLabels', { en: 'Rename habits', de: 'Namen bearbeiten' }],
  ['#btnSaveReminders', { en: 'Save reminders', de: 'Erinnerungen speichern' }],
  ['#btnTestReminder', { en: 'Send test reminder', de: 'Testerinnerung senden' }],
  ['#drawerInstallAndroidBtn', { en: 'Install on Android', de: 'Für Android installieren' }],
  ['#prefsFeastsBadge', { en: 'PREMIUM • Patrons & Benefactors', de: 'PREMIUM • Förderer & Mäzene' }],
  ['#biblicalFeastsPrefLbl', { en: 'Show 7 Biblical Feasts (Lev 23)', de: '7 biblische Feste (3. Mo 23) anzeigen' }],
  ['#drawerFeastsBadge', { en: 'PREMIUM • Patrons & Benefactors', de: 'PREMIUM • Förderer & Mäzene' }],
  ['#drawerBiblicalFeastsLbl', { en: '7 Biblical Feasts (Lev 23)', de: '7 biblische Feste (3. Mo 23)' }],
  ['#btnUnlockFeastsPromo', { en: 'Unlock as Patron / Benefactor', de: 'Als Förderer / Mäzen freischalten' }]
];

export function applyOrganizerDomTranslations(lang = getOrganizerLocale()) {
  if (typeof document === 'undefined') return;
  for (const [sel, dict] of STATIC_DOM_TRANSLATIONS) {
    const el = document.querySelector(sel);
    if (!el) continue;
    if (!el.dataset.ccOrigPl) el.dataset.ccOrigPl = el.textContent;
    if (lang === 'pl') el.textContent = el.dataset.ccOrigPl;
    else if (dict[lang]) el.textContent = dict[lang];
  }
  const searchInp = document.getElementById('orgPrivateSearchInput');
  if (searchInp) searchInp.placeholder = ot('searchPlaceholder');
}
