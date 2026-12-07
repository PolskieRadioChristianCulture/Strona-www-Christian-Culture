# Plan rozbudowy „Bliżej Boga 2027”: Push, Kalendarz Google, PWA i Android

Baza techniczna: istniejące moduły w repozytorium (`cloudflare-worker/lumina-push`, `firebase-messaging-sw.js`, `.well-known/assetlinks.json`, wzorzec `manifest-lumi.json` i generowanie `.ics` z `services/moj-kosciol/moj-kosciol-service.js`).  
Zasada nadrzędna: zero wycieków z prywatnego Mission Control (`gcalendar-*`), prywatność modlitw/refleksji i zachowanie bramki patronów dla lutego–grudnia.

---

## 1. Powiadomienia Push (FCM + Cloudflare Cron)

### Cel i rodzaje powiadomień (tylko za wyraźną zgodą `opt-in`)
1. **Poranny plan Słowa i „Z Biblią za pan brat”** (np. wybrana godzina 06:00–10:00 `Europe/Warsaw`) — skrót czytań na dany dzień + link do `/organizer`.
2. **Przypomnienie szabatowe** (piątek przed południem/popołudniem) — bez zmyślanych godzin zachodu słońca, chyba że użytkownik dobrowolnie poda miasto.
3. **Wieczorne podsumowanie i nawyki** (np. 20:00) — przypomnienie o zamknięciu dnia (bez wysyłania treści notatek w payloadzie push!).

### Architektura w oparciu o istniejący ekosystem
- **Worker:** Rozszerzenie `cloudflare-worker/lumina-push/src/index.js` (już działa na `MINUTE_CRON`) o nowy typ `organizer_reminder` obok `daily_course_lesson`.
- **Subskrypcja w D1 (`organizer_push_prefs`):** `uid`, `enabled`, `morning_hour`, `evening_hour`, `sabbath_reminder`, `timezone` (domyślnie `Europe/Warsaw`), `last_sent_date`, powiązane z tokenami FCM urządzenia w istniejącej infrastrukturze LUMINA (z automatycznym usuwaniem `UNREGISTERED`).
- **Service Worker (jeden kanoniczny):** Rozszerzenie istniejącego `/firebase-messaging-sw.js` (zamiast tworzenia drugiego SW, zgodnie ze Strażnikiem Kodu) o obsługę typu `organizer_reminder` (ikona `/app-christian-culture.png`, deep link `/organizer?date=YYYY-MM-DD`).
- **Prywatność:** W treści powiadomienia push nigdy nie przesyłamy prywatnych modlitw ani wpisów użytkownika (widocznych na zablokowanym ekranie telefonu).

---

## 2. Integracja z Kalendarzem Google (prywatność + brak kolizji z Mission Control)

### Zasada bezpieczeństwa
Kategorycznie oddzielona od prywatnego kalendarza Dowódcy (`/api/mission-calendar/*` i plików `/ccmc/gcal-*`). Każdy użytkownik łączy **wyłącznie własny** kalendarz lub pobiera własny plik `.ics`.

### Etap 2A — Lekka integracja bez wrażliwych zgód OAuth (Zero Cost, etap pierwszy)
1. **Przycisk „Dodaj do Kalendarza Google”** w widoku dnia i miesiąca (`https://calendar.google.com/calendar/render?action=TEMPLATE...`) — wysyła wyłącznie wybrany cel/priorytet albo plan czytania Biblii (nigdy prywatnej modlitwy/refleksji bez jawnego wyboru pola).
2. **Subskrypcja / eksport `.ics` (RFC 5545):**
   - Endpoint `GET /api/organizer/calendar.ics` (analogicznie do `services/moj-kosciol/moj-kosciol-service.js`): eksportuje roczny plan 66 ksiąg (365 całodniowych wpisów w Strefie `Europe/Warsaw`) + opcjonalnie przypomnienia szabatowe.
   - Dla zalogowanych patronów opcjonalny prywatny link webcal z losowym, odwoływalnym tokenem per `uid` do importu w Google Calendar przez adres URL (`Z adresu URL`).

### Etap 2B — Dwukierunkowa synchronizacja Google Calendar API (etap drugi)
- Dedykowany zakres OAuth 2.0 `https://www.googleapis.com/auth/calendar.events` (utworzenie osobnego podkalendarza **„Bliżej Boga 2027”** na koncie Google użytkownika).
- Synchronizacja wyłącznie priorytetów (`task1..task3`) i ważnych dat miesiąca; pola `prayer`, `reflection`, `gratitude` domyślnie wykluczone (twardy przełącznik prywatności).
- Wymaga wcześniejszego przejścia weryfikacji aplikacji w Google Cloud Console przed udostępnieniem powyżej limitu 100 kont testowych.

---

## 3. Wersja jako Aplikacja Web (PWA)

### Komponenty do wdrożenia
1. **Manifest PWA (`manifest-organizer.json`)** na wzór `manifest-lumi.json`:
   - `id: "/organizer"`, `start_url: "/organizer?source=pwa"`, `scope: "/organizer/"`, `display: "standalone"`, `theme_color: "#f97316"`, `background_color: "#ffffff"`, `lang: "pl-PL"`.
   - Ikony `192×192` i `512×512` (`any` oraz `maskable`).
   - Skróty aplikacji (`shortcuts`): *Dzisiejszy dzień*, *Plan czytania Biblii*, *Wydanie do druku A5*.
2. **Instalacja i aktualizacja bez duplikacji SW:**
   - Rejestracja jednego wspólnego SW (`/firebase-messaging-sw.js`) z buforowaniem statycznej powłoki `/organizer/` (`index.html`, CSS, JS, `organizer-plan.js` i `vendor-qrcode.min.js`) w wersji Stale-While-Revalidate.
   - **Twarda zasada bezpieczeństwa cache:** odpowiedzi z `/api/organizer/*` zawierające prywatne notatki **nigdy** nie trafiają do współdzielonego Cache Storage HTTP — tryb offline korzysta z lokalnej kolejki IndexedDB per `uid`, czyszczonej przy wylogowaniu (`ccLogout`).
   - Dedykowany przycisk *„Zainstaluj jako aplikację”* obsługujący `beforeinstallprompt` (Android/Chrome/Edge) oraz zwięzłą instrukcję *„Dodaj do ekranu początkowego”* dla iOS Safari.

---

## 4. Wersja jako Aplikacja Android

### Rekomendowana ścieżka dwuetapowa (zgodna z architekturą LUMI MESS / CC Lite)

#### Etap 4A — Wydanie TWA (Trusted Web Activity) gotowe do Google Play
- Identycznie jak istniejąca aplikacja **LUMI MESS** (`cc.polskieradio.lumimess`):
  - Nowy pakiet np. `cc.polskieradio.organizer2027` zbudowany jako Android TWA wrapper ładujący `https://polskieradio.cc/organizer?source=android_twa`.
  - Podpisany dedykowanym kluczem produkcyjnym w `%USERPROFILE%\.cc-keys\organizer2027` (klucz poza repozytorium!).
  - Dopisanie pakietu i odcisku `sha256_cert_fingerprints` do `.well-known/assetlinks.json` oraz testu `scripts/assetlinks-apps.test.mjs` (`delegate_permission/common.handle_all_urls` + `common.get_login_creds`).
- **Korzyści Etapu 4A:** pełny ekran bez paska przeglądarki, logowanie Google LUMINA bez ponownego wpisywania hasła, automatyczne przechwytywanie linków `/organizer` i `/Organizer2027`, odbiór powiadomień push FCM oraz wspólna logika uprawnień patronów z D1 (zgodna z polityką płatności / brakiem osobnego sklepowego abonamentu w app — weryfikacja konta WspieramTO po stronie serwera).

#### Etap 4B — Natywne rozszerzenia Android (opcjonalnie po starcie TWA)
- **Widżet ekranu głównego (Glance / RemoteViews):** dzisiejszy przydział z 1189 rozdziałów + szybkie odhaczanie 6 nawyków.
- **Lokalne przypomnienia `WorkManager` / `AlarmManager`:** niezawodne poranne i przed-szabatowe przypomnienia nawet przy długim trybie offline.
- **Natywny druk A5:** bezpośrednie przekazanie wygenerowanego PDF do systemowego `PrintManager` Androida (druk dwustronny po długiej krawędzi).
- **Alternatywnie:** Rozważenie lekkiej karty *„Organizer 2027”* także wewnątrz aplikacji **„Dobrze, że jesteś”** (`cuda-398c0`) jako wspólnego ekosystemu formacyjnego.

---

## Kolejność prac i bramki (rekomendowana)
1. **Faza 1 (PWA + `.ics` bez OAuth):** `manifest-organizer.json`, instalacja „Dodaj do ekranu”, offline powłoka w SW, eksport `.ics` i przycisk „Dodaj do Kalendarza Google” → najmniejsze ryzyko, 100% Zero Cost.
2. **Faza 2 (Push + Android TWA):** `organizer_push_prefs` + `lumina-push` Cron + pakiet Android TWA i wpis w `.well-known/assetlinks.json`.
3. **Faza 3 (OAuth Google Calendar API + natywny widżet Android):** po uzyskaniu weryfikacji Google OAuth dla `calendar.events` oraz zatwierdzeniu polityki Google Play dla treści patronackich.
