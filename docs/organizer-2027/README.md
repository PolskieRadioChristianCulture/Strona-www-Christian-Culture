# Bliżej Boga 2027 — Dokumentacja wdrożeniowa (`/organizer`)

Gałąź: `feat/organizer-2027` -> `main`  
Status: **Zatwierdzone do publikacji produkcyjnej na `https://polskieradio.cc/organizer` i `/Organizer2027`.**

---

## 1. Architektura i zasady bezpieczeństwa

1. **Publiczny styczeń, chroniony rok (luty–grudzień):**
   - Styczeń 2027 (`2027-01`) działa lokalnie bez logowania (`localStorage`) oraz synchronizuje się po zalogowaniu przez Google (`LUMINA`).
   - Miesiące od lutego do grudnia (`2027-02`..`2027-12`) oraz pełne 396-stronicowe wydanie PDF A5 (`/api/organizer/print-pdf?scope=year`) są **bezwzględnie blokowane po stronie serwera** (`401` / `403 PATRON_REQUIRED`), dopóki serwer nie potwierdzi:
     - zweryfikowanego właściciela (`identity.isOwner === true`), lub
     - aktywnego, niecofniętego i niewygasłego wsparcia w D1 (`cc_verified_support.revoked = 0` + opcjonalnie `organizer_patron_grants` z poziomem `'patron'` lub `'mecenas'`).
   - 7-dniowy trial (`cc_pro_trials`), `localStorage`, parametry URL i flagi klienta **nigdy** nie odblokowują lutego–grudnia ani rocznego PDF.
   - Gdy patronat wygaśnie lub zostanie cofnięty, użytkownik nie może otwierać nowych/pustych dni z lutego–grudnia ani zapisywać nowych zmian, ale może **przeglądać (tylko do odczytu), eksportować (`/api/organizer/export`) i trwale usunąć (`/api/organizer/data`)** własne wcześniej zapisane notatki.

2. **Prywatność i ochrona danych (RODO / wrażliwe dane religijne):**
   - Każdy wpis i preferencja w D1 są izolowane kluczem `uid` ze zweryfikowanego tokenu Firebase JWT (`lumina-cc`).
   - Wymuszone sprawdzenie `Origin`, tokenów CSRF `X-CC-CSRF` (HMAC-SHA256 z rotacją godzinową), limitów szybkości (`429`) i limitów rozmiaru żądań (`413`).
   - Zero logowania prywatnych notatek, modlitw czy wdzięczności do Google Analytics 4 (`G-Y4EFTVBPE3`) lub zewnętrznych komunikatorów/AI.
   - Lokalne notatki ze stycznia utworzone przed logowaniem **nie są** automatycznie kopiowane na konto chmurowe — system pokazuje jawne pytanie o zgodę (`POST /api/organizer/import-local` z `explicitConsent: true`), chroniąc urządzenia współdzielone.

3. **Jedno źródło rozważań i kanon Pisma:**
   - Roczny plan czytania: `organizer/organizer-plan.js` — dokładnie **66 ksiąg**, **1189 rozdziałów**, równomiernie rozłożone na **365 dni** nieprzestępnego roku 2027 (piątek 1.01 → piątek 31.12), z linkami do `/mojabiblia?book=...&chapter=...` i `/audiobible/`.
   - Rozważania *„Z Biblią za pan brat”*: `/api/organizer/devotion?date=YYYY-MM-DD` odpytuje rzeczywisty manifest `/data/daily-course-push.json` Akademii Biblijnej. Gdy lekcja dla danej daty 2027 nie została jeszcze opublikowana, wyświetla uczciwy komunikat i link do aktualnego archiwum (`/akademia/kurscodzienny`) — bez wymyślania treści.

4. **Edycja A5 do druku i kody QR:**
   - Generator `scripts/organizer/generate-organizer-2027-pdf.mjs` generuje:
     - `organizer/blizej-boga-2027-styczen-a5.pdf` (**40 stron A5**, `148 × 210 mm`, otwarte),
     - `organizer/private-assets/blizej-boga-2027-pelny-a5.pdf` (**396 stron A5**, `148 × 210 mm`, okładka + instrukcja + cele roczne + kalendarz 2027 + 12× plan miesiąca + 365× strona dnia + 12× podsumowanie miesiąca + 3 strony QR).
   - Katalog `/organizer/private-assets/` jest zablokowany w `_worker.js` (`BLOCKED_PREFIXES`), więc bezpośrednie żądania HTTP zwracają `404`; plik jest wydawany wyłącznie przez `GET /api/organizer/print-pdf?scope=year`.
   - Kody QR w HTML i PDF mają gwarantowaną 4-modułową strefę ciszy z lokalnego silnika `/js/vendor-qrcode.min.js`.

---

## 2. Lista utworzonych i zmienionych plików

### Nowe pliki
- `migrations/cc-one/0091_organizer_2027.sql`
- `services/organizer/organizer-service.js`
- `organizer/index.html`
- `organizer/organizer.css`
- `organizer/organizer-plan.js`
- `organizer/organizer-qr.js`
- `organizer/organizer-app.js`
- `organizer/blizej-boga-2027-styczen-a5.pdf`
- `organizer/private-assets/blizej-boga-2027-pelny-a5.pdf`
- `scripts/organizer/generate-organizer-2027-pdf.mjs`
- `tests/organizer-2027.test.mjs`
- `tests/organizer-2027-e2e.mjs`
- `docs/organizer-2027/README.md`

### Zmienione pliki
- `_worker.js` (routing `/api/organizer/*`, `/organizer`, `/Organizer2027`, alternatywne adresy 301, CSP nonce, blokada `/organizer/private-assets/` w `BLOCKED_PREFIXES`)
- `_redirects` (reguły `/organizer` oraz 21 przyjaznych aliasów 301, m.in. `/Organizer2027`, `/blizej-boga`, `/rok-z-jezusem`, `/biblijny-organizer`, `/planer-2027`, `/365-z-bogiem`, `/closer-to-god` — bez kolizji z istniejącym `/kalendarz-2027`)
- `_headers` (reguły cache i `noindex, nofollow` na etapie staging dla `/organizer*`)
- `services/cc-one/app-registry.js` (rejestracja modułu `organizer` w `CC_ONE_MODULES` bez naruszenia 30 bazowych usług)
- `js/cc-pro-manager.js` (wpis `organizer` w `CCProManager.SERVICES`)

---

## 3. Wymagana konfiguracja i migracja bazy D1 (bez sekretów)

W środowisku Cloudflare Pages / Worker muszą być ustawione istniejące zmienne i wiązania:
- Wiązanie D1: `CC_SUPPORT_DB` (`cc-support-db`)
- Zmienne/sekrety środowiska Worker: `AI_OWNER_UID`, `CC_PRO_SIGNING_SECRET`, `FIREBASE_PROJECT_ID=lumina-cc`

### Krok 1 — Uruchomienie migracji D1
```powershell
npx wrangler d1 execute cc-support-db --remote --file=migrations/cc-one/0091_organizer_2027.sql
```

### Krok 2 — Ręczne potwierdzanie / cofanie patrona lub mecenasa (do czasu wdrożenia automatycznego webhooka)
Właściciel misji (`isOwner === true`) może nadawać lub cofać poziom `patron` / `mecenas` (z opcjonalną datą `expiresAt` w ISO 8601) przez autoryzowane wywołanie `POST /api/organizer/admin/patron` z nagłówkami `Authorization: Bearer <ID_TOKEN>` i `X-CC-CSRF: <csrfToken>`. Każdy wpis zapisuje się w `cc_verified_support`, `organizer_patron_grants` i `cc_pro_audit_log`.

---

## 4. Znane ograniczenia (uczciwy raport)
1. **Brak automatycznego webhooka Patronite / Zrzutka.pl:** Do chwili zatwierdzenia i wdrożenia automatycznego webhooka płatniczego status patrona/mecenasa weryfikowany jest z tabeli `cc_verified_support` (oraz nadawany przez zweryfikowanego administratora misji).
2. **Godziny zachodu słońca w szabat:** Nie są zmyślane. Organizer wyświetla komunikat o piątkowym przygotowaniu i sobotnim szabacie do zachodu słońca bez zgadywania lokalizacji użytkownika.
3. **Rozważania „Z Biblią za pan brat” dla 2027:** Dopóki dany dzień 2027 nie zostanie opublikowany w manifeście `/data/daily-course-push.json`, organizer prezentuje uczciwy komunikat oraz link do aktualnych lekcji Akademii Biblijnej.
4. **Widoczność w wyszukiwarkach (`noindex`) i katalogu `@w`:** `/organizer` posiada `X-Robots-Tag: noindex, nofollow` i nie został jeszcze dopisany do publicznego `szukaj/catalog.json`, dopóki właściciel nie zatwierdzi publikacji produkcyjnej.

---

## 5. Checklista przed wejściem na produkcję (`main`)
1. Wykonaj migrację D1 `migrations/cc-one/0091_organizer_2027.sql` na produkcyjnej bazie `cc-support-db`.
2. Zweryfikuj działanie `/organizer` na wdrożeniu preview (logowanie Google Lumina, zapis w styczniu, blokada lutego dla zwykłego konta, odblokowanie po nadaniu statusu patrona).
3. Po uzyskaniu zgody Dowódcy na publikację:
   - Usuń `X-Robots-Tag: noindex, nofollow` dla `/organizer` z `organizer/index.html`, `_headers` i `_worker.js` (zostaw `noindex` wyłącznie dla `/organizer/private-assets/*` oraz `/api/organizer/*`).
   - Dodaj wpis o `/organizer` do `szukaj/catalog.json`, uruchom `node scripts/sync-search-index.mjs --sync` oraz zaktualizuj `data/ecosystem-map.json`.
   - Złącz gałąź `feat/organizer-2027` do `main` i uruchom pakiet testów + wdrożenie Pages.

## 6. Plan wycofania zmian (Rollback Plan)
W przypadku nieprzewidzianego problemu po ewentualnym późniejszym wdrożeniu na `main`:
1. Przywróć poprzedni zatwierdzony commit (`git revert <commit_merge>`) lub przywróć poprzednie wdrożenie w panelu Cloudflare Pages.
2. Migracja `0091_organizer_2027.sql` tworzy wyłącznie nowe tabele (`organizer_*`) i nie modyfikuje istniejących tabel WspieramTO/LUMINA, więc wycofanie kodu **nie narusza** żadnych innych aplikacji ekosystemu.
