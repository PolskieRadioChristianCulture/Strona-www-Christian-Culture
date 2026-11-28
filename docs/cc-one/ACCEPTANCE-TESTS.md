# CC ONE — Lista Odbiorowa i Specyfikacja Testów Akceptacyjnych (15 kryteriów)

**Podstawa:** Sekcja 13 specyfikacji `CC-ONE-Plan-integracji.md`.  
**Stan na dzień:** 2026-11-28 (po zakończeniu **Etapu 00 — Audyt READ ONLY**).  
**Zasada raportowania:** Uczciwe statusy `PASS` / `FAIL` / `PARTIAL` / `NIEZWERYFIKOWANE` / `BLOCKED` oparte wyłącznie na twardych dowodach. Podobny wygląd UI ≠ integracja.

---

## 1. Macierz 15 kryteriów odbiorowych (stan bieżący vs testy docelowe)

| # | Kryterium odbiorowe (Sekcja 13) | Status (Etap 00) | Istniejące testy w repo | Wymagany test akceptacyjny CC ONE | Dowód / Powód statusu |
|---:|---|---|---|---|---|
| **01** | Wszystkie punkty wyszukiwania używają wspólnego silnika | **FAIL** | `scripts/cc-omni-search.test.mjs` | Test AST/HTML: 0 stron używających niezależnego silnika poza adapterem `CCOmniSearch` | `js/lumina-search.js` (6 stron) działa niezależnie; `/sba` i `/ai` nie ładują Omni Search |
| **02** | Identyczne wyniki przy tych samych parametrach i uprawnieniach | **NIEZWERYFIKOWANE** | `scripts/ccn-semantic-evaluation.test.mjs` | Playwright E2E: te same zapytania („nadzieja”, „J 3:16”, „lekcja”) na `/wyszukiwarka`, `/szukaj`, `/lumina`, `/sba` zwracają identyczny zbiór ID i kolejność | Brak jeszcze porównawczego testu E2E między wszystkimi punktami wejścia |
| **03** | Wszystkie instancje Lumi Messenger korzystają z tych samych rozmów i wiadomości | **FAIL** | `scripts/lumi-mess-features.test.mjs`, `scripts/chat-persistence-regression.test.mjs`, `scripts/lumi-direct-dock-contract.test.mjs` | Playwright E2E (2 karty): wysłanie wiadomości w `/mess` pojawia się natychmiast w launcherze na `/index` i `/lumina-tablica` z tym samym stanem przeczytania | 140 stron używa `cc-global-chat-button.js`, 4 strony `/mess` iframe, Vue `src/features/chat/*` osobno |
| **04** | AI dla Jezusa dostępne z komunikatora i akcji kontekstowych | **FAIL** | `tests/cc-ai-gateway/gateway.test.mjs`, `scripts/sba-lumimes-bridge.test.mjs` | Playwright E2E: zakładka AI w `/mess` i akcja „Zapytaj AI dla Jezusa” przy wersecie w `/sba` kierują do `/api/ai-dla-jezusa/v1/chat` z kanonicznym kontekstem | Obecnie zakładka asystenta w `cc-chat-integration.js` otwiera deterministyczny `js/cc-assistant.js` (`GEN_AI=false`) |
| **05** | Historia AI zsynchronizowana między powierzchniami i zalogowanymi urządzeniami | **FAIL** | `scripts/ai-mockup.test.mjs` | Test integracyjny + 2 konteksty przeglądarki: rozmowa rozpoczęta w oknie Messengera jest kontynuowana w `/ai/aplikacja` i na drugiej sesji tego samego `uid` | `ai/app.js` zapisuje obecnie historię rozmów wyłącznie w `localStorage` |
| **06** | Jedno logowanie, poprawna autoryzacja, skuteczne wylogowanie | **PARTIAL** *(Etap 05 pilotaż)* | `scripts/auth-session-regression.test.mjs`, `scripts/cc-one-identity-pro.test.mjs`, `scripts/cc-one-pilot-e2e.mjs` | Playwright E2E (2 karty): logowanie Google/Firebase loguje wszystkie aplikacje; wylogowanie czyści wszystkie prywatne klucze we wszystkich kartach | `/api/auth/me` (JWT + owner) + `js/cc-identity-core.js` + test 2-kartowy PASS na gałęzi pilotażowej; czeka na rollout na 748 stronach po zgodzie L0 |
| **07** | Jeden status wspieramTO i uprawnienia PRO, bez możliwości fałszowania przez `localStorage` | **PARTIAL** *(Etap 05 pilotaż)* | `scripts/cc-pro-entitlements.test.mjs`, `scripts/cc-one-identity-pro.test.mjs`, `scripts/wspieramto-panel.test.mjs` | Test penetracyjny (Node + Playwright): ręczne ustawienie `localStorage` (`cc_pro_entitlement_v1`, `ai_dla_jezusa_is_patron_v1`, `ai_owner_session_v1`) NIE odblokowuje żadnej funkcji PRO ani endpointu backendu | Serwerowy `/api/cc-support/entitlement` (D1 `cc_verified_support` + `cc_pro_trials` + HMAC-SHA256) i `CCProManager.getVerifiedStatus()` odrzucają fałszowanie `localStorage` (PASS na pilotażu); czeka na migrację D1 na produkcji |
| **08** | Wspólny odtwarzacz, kolejka i postęp słuchania; ciągłość zgodna z możliwościami platformy | **FAIL** | `scripts/player-counter-truth.test.mjs`, `scripts/chat-radio-integration.test.mjs` | Test kontraktu mediów: synchronizacja kolejki/pozycji + `cc-media-mutex` pauzuje radio gdy startuje TTS/VOD + fallback autoplay bez błędu JS | 4 rozproszone implementacje odtwarzacza (`lumina-mini-player`, `audio-master-director`, `cc-chat-radio`, `player.html`) |
| **09** | Zsynchronizowane ulubione, ustawienia i preferencje | **FAIL** | `scripts/lumina-theme-behaviour.test.mjs`, `scripts/home-language.test.mjs` | Test cross-tab: zmiana motywu/języka/ulubionych w jednej karcie natychmiast aktualizuje stan w drugiej karcie i synchronizuje się po zalogowaniu | 326 kluczy `localStorage`, rozjazd `lumina_theme`/`cc_theme` i `lumina_lang`/`cc_user_lang_choice` |
| **10** | Jednolity system powiadomień i stan przeczytania | **FAIL** | `scripts/foreground-push-regression.test.mjs`, `scripts/push-regression.test.cjs` | Test integracyjny: przeczytanie powiadomienia w `/mess` zeruje licznik i badge PWA na wszystkich stronach ekosystemu | `lumina-notifications.js` tylko na 7 stronach; 4 odrębne rejestry push |
| **11** | Wspólny indeks treści dla AI i wyszukiwarki | **FAIL** | `scripts/ccn-discovery-runtime.test.mjs` | Test pipeline'u: dodanie/edycja/usunięcie rekordu w `cc_content` (public) aktualizuje idempotentnie zarówno Search, jak i AI; rekord `visibility=private` nigdy nie trafia do indeksu | 5 oddzielnych ręcznie aktualizowanych katalogów |
| **12** | Testy prywatności, bezpieczeństwa, dostępności, offline i obsługi awarii | **PARTIAL** | `scripts/cc-release-secret-scan.test.mjs`, `scripts/cc-release-files.test.mjs`, `scripts/navigation-accessibility.test.mjs`, `scripts/pwa-navigation-cache.test.mjs` | Rozszerzenie o testy: `aiAllowed: false` dla modlitw, symulacja awarii 1 usługi `CCCore` (graceful degradation), blokada prywatnych DM w `@AI`, WCAG 2.2 AA (44px) | Istnieje silna baza testów bezpieczeństwa, ale brak jeszcze testów awarii i granic `CCCore` |
| **13** | Testy mobilne, desktopowe, między kartami i urządzeniami | **NIEZWERYFIKOWANE** | `scripts/mobile-premium-regression.test.mjs` | Playwright E2E na `320px`, `390px`, `1280px`, `1440px` + 2 karty (`BrowserContext`) + 2 konteksty urządzenia dla krytycznych ścieżek CC ONE | Testy pilotażowe dla `/test/cc-one/` uruchomione w Etapie 00; testy pełnej integracji zaplanowane w Etapach 01–08 |
| **14** | Brak regresji, utraty danych oraz niezatwierdzonych kosztów | **PASS** | `npm.cmd run test:cc-regression`, `npm.cmd run test:guardian`, `scripts/cc-protected-pages.test.mjs` | Zero spadku istniejących testów, 6/6 plików LIVE nienaruszonych, 0 nowych płatnych zależności | Zweryfikowane w Etapie 00 (tryb READ ONLY, izolowana gałąź) |
| **15** | Guardian wykrywa nieautoryzowane duplikaty; raport oparty na dowodach | **PASS** | `scripts/cc-one-guardian.test.mjs` | Automatyczny test potwierdza wykrywanie duplikatów, dryfu `?v=` i wyliczanie realnego % pokrycia bez wymyślonych wskaźników | Działa lokalnie na gałęzi `feat/cc-one-unified-ecosystem` (`scripts/cc-one-inventory.mjs` + `/test/cc-one/`) |

---

## 2. Polecenia uruchamiania weryfikacji (Windows PowerShell)

```powershell
# 1. Regeneracja surowej inwentaryzacji i snapshotu Guardiana (READ ONLY)
node scripts/cc-one-inventory.mjs
node scripts/cc-one-build-guardian-data.mjs

# 2. Test kontraktowy CC ONE Etap 00 (dokumentacja + rejestr 30 usług + Guardian)
node --test scripts/cc-one-guardian.test.mjs

# 3. Obowiązkowe bramki repozytorium (Zero-QA / No Regression)
npm.cmd run test:guardian
npm.cmd run test:cc-regression
npm.cmd run test:mobile-premium
```

---

## 3. Bilans gotowości (Etap 00)

- **PASS:** 2 / 15 (#14, #15)
- **PARTIAL:** 1 / 15 (#12)
- **NIEZWERYFIKOWANE:** 2 / 15 (#02, #13)
- **FAIL (zdiagnozowane do migracji w Etapach 01–08):** 10 / 15 (#01, #03–#11)
