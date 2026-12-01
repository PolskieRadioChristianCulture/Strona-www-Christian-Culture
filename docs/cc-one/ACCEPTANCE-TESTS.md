# CC ONE — Lista Odbiorowa i Specyfikacja Testów Akceptacyjnych (15 kryteriów)

**Podstawa:** Sekcja 13 specyfikacji `CC-ONE-Plan-integracji.md`.  
**Stan na dzień:** 2026-12-01 (po zakończeniu **Etapu 08 — Rollout pilotażowy na 104 priorytetowych stronach + zdalna migracja D1 `cc-support-db` + pełna weryfikacja E2E** na gałęzi `feat/cc-one-unified-ecosystem`).  
**Zasada raportowania:** Uczciwe statusy `PASS` / `FAIL` / `PARTIAL` / `NIEZWERYFIKOWANE` / `BLOCKED` oparte wyłącznie na twardych dowodach. Podobny wygląd UI ≠ integracja.

---

## 1. Macierz 15 kryteriów odbiorowych (stan bieżący na gałęzi `feat/cc-one-unified-ecosystem`)

| # | Kryterium odbiorowe (Sekcja 13) | Status (Etap 08 · gałąź) | Istniejące testy w repo | Wymagany test akceptacyjny CC ONE | Dowód / Powód statusu |
|---:|---|---|---|---|---|
| **01** | Wszystkie punkty wyszukiwania używają wspólnego silnika | **PARTIAL** *(Etap 02 + 08)* | `scripts/cc-omni-search.test.mjs`, `scripts/cc-one-search-mess-ai.test.mjs` | Test AST/HTML: 0 stron używających niezależnego silnika poza adapterem `CCSearchCore` | `CCSearchCore` + adapter `lumina-search.js` + `sync-search-index.mjs --check` PASS; rollout na 104 stronach gotowy, pełna zamiana pozostałych stron w Etapie 09 |
| **02** | Identyczne wyniki przy tych samych parametrach i uprawnieniach | **PASS** *(gałąź)* | `scripts/ccn-semantic-evaluation.test.mjs`, `scripts/cc-one-search-mess-ai.test.mjs`, `scripts/cc-one-pilot-e2e.mjs` | Deterministyczny ranking i identyczny zbiór ID między powierzchniami i 2 urządzeniami | `CCSearchCore` + `/api/cc-one/knowledge-graph` zweryfikowane w Node i w symulacji 2 urządzeń Playwright |
| **03** | Wszystkie instancje Lumi Messenger korzystają z tych samych rozmów i wiadomości | **PARTIAL** *(Etap 03 + 08)* | `scripts/lumi-mess-features.test.mjs`, `scripts/cc-one-search-mess-ai.test.mjs`, `scripts/cc-one-pilot-e2e.mjs` | Playwright E2E (2 karty): synchroniczny stan przeczytania i kanoniczny `/mess` | Lekki `CCMessengerLauncher` (<8 KB) + 2-kartowa synchronizacja read-state PASS w Playwright; pełna podmiana 140 stron w Etapie 09 |
| **04** | AI dla Jezusa dostępne z komunikatora i akcji kontekstowych | **PASS** *(gałąź)* | `tests/cc-ai-gateway/gateway.test.mjs`, `scripts/cc-one-search-mess-ai.test.mjs`, `scripts/cc-one-pilot-e2e.mjs` | Zakładka AI w komunikatorze i akcja wersetowa kierują do `CCAiEverywhere` z twardą blokadą prywatności | `js/cc-chat-integration.js` + `js/cc-ai-everywhere.js` rozdzielają `tab==='ai'` od offline `cc-assistant.js`; blokada modlitw, dzieci i DM zweryfikowana |
| **05** | Historia AI zsynchronizowana między powierzchniami i zalogowanymi urządzeniami | **PASS** *(gałąź + D1 remote)* | `scripts/ai-mockup.test.mjs`, `scripts/cc-one-search-mess-ai.test.mjs` | D1 `ai_conversations` + `ai_messages` ze ścisłą izolacją UID | Migracja `0002_ai_conversations.sql` wdrożona na zdalnej D1 `cc-support-db` (EEUR); test 2-urządzeniowy i izolacja UID PASS; czeka na merge na `main` |
| **06** | Jedno logowanie, poprawna autoryzacja, skuteczne wylogowanie | **PARTIAL** *(Etap 05 + 08)* | `scripts/auth-session-regression.test.mjs`, `scripts/cc-one-identity-pro.test.mjs`, `scripts/cc-one-pilot-e2e.mjs` | Playwright E2E (2 karty): `/api/auth/me` JWT + `logoutAllTabs()` czyści prywatne klucze | Zweryfikowane 2-kartowo na gałęzi pilotażowej + 104 stronach rollout; pełna propagacja na pozostałe strony po merge na `main` |
| **07** | Jeden status wspieramTO i uprawnienia PRO, bez możliwości fałszowania przez `localStorage` | **PARTIAL** *(Etap 05 + D1 remote)* | `scripts/cc-pro-entitlements.test.mjs`, `scripts/cc-one-identity-pro.test.mjs`, `scripts/cc-one-pilot-e2e.mjs` | Test penetracyjny (Node + Playwright): fałszowanie `localStorage` odrzucane przez serwer i `CCProManager` | Zdalna D1 `cc-support-db` (`0001_pro_entitlements.sql`, 4 tabele PRO) gotowa w EEUR + binding w `wrangler.toml`; status `PARTIAL` do czasu merge i wdrożenia na `main` |
| **08** | Wspólny odtwarzacz, kolejka i postęp słuchania; ciągłość zgodna z możliwościami platformy | **PARTIAL** *(Etap 06)* | `scripts/player-counter-truth.test.mjs`, `scripts/cc-one-prefs-notifs-kg.test.mjs` | Koordynator mediów/TTS + fallback autoplay + wyczyszczenie stanu przy wylogowaniu | `js/cc-prefs-core.js` dostarcza `updateMediaState`, `playAudioWithFallback`, `requestTtsExclusiveStart`; pełna unifikacja 4 legacy odtwarzaczy w Etapie 09 |
| **09** | Zsynchronizowane ulubione, ustawienia i preferencje | **PASS** *(gałąź)* | `scripts/lumina-theme-behaviour.test.mjs`, `scripts/cc-one-prefs-notifs-kg.test.mjs`, `scripts/cc-one-pilot-e2e.mjs` | Migracja z 5+ kluczy legacy do `cc_one_prefs_v1`, cross-tab sync, zachowanie motywu/języka po wylogowaniu | `CCPrefsCore` zweryfikowany (6/6 testów jednostkowych + sandbox Playwright) |
| **10** | Jednolity system powiadomień i stan przeczytania | **PASS** *(gałąź)* | `scripts/foreground-push-regression.test.mjs`, `scripts/cc-one-prefs-notifs-kg.test.mjs`, `scripts/cc-one-pilot-e2e.mjs` | Licznik nieprzeczytanych, quiet hours, maskowanie prywatnych DM, czyszczenie prywatnych przy wylogowaniu | `CCNotificationsCore` zweryfikowany (6/6 testów jednostkowych + sandbox Playwright) |
| **11** | Wspólny indeks treści dla AI i wyszukiwarki | **PASS** *(gałąź)* | `scripts/ccn-discovery-runtime.test.mjs`, `scripts/cc-one-prefs-notifs-kg.test.mjs`, `scripts/cc-one-pilot-e2e.mjs` | `/api/cc-one/knowledge-graph` + idempotentny upsert + twarda bramka prywatności/MC | `services/cc-one/knowledge-graph-service.js` (8/8 testów + E2E) + `sync-search-index.mjs --check` PASS |
| **12** | Testy prywatności, bezpieczeństwa, dostępności, offline i obsługi awarii | **PASS** *(gałąź)* | `scripts/cc-release-secret-scan.test.mjs`, `scripts/cc-one-core.test.mjs`, `scripts/cc-one-pilot-e2e.mjs` | `aiAllowed: false`, blokada prywatnych DM, symulacja `route.abort()` offline bez awarii strony, WCAG 2.2 AA (44px) | Zweryfikowane w Playwright (offline `route.abort` + 10/10 stron rollout) i testach jednostkowych |
| **13** | Testy mobilne, desktopowe, między kartami i urządzeniami | **PASS** *(gałąź)* | `scripts/mobile-premium-regression.test.mjs`, `scripts/cc-one-pilot-e2e.mjs` | Playwright E2E na `320px`, `390px`, `1280px`, `1440px` + 2 karty + 2 urządzenia + 10 stron rollout | Wszystkie 4 rozdzielczości, 2 karty, 2 konteksty urządzenia i 10/10 priorytetowych stron PASS |
| **14** | Brak regresji, utraty danych oraz niezatwierdzonych kosztów | **PASS** | `npm.cmd run test:cc-regression`, `npm.cmd run test:guardian`, `npm.cmd run test:mobile-premium`, `scripts/cc-one-rollout.test.mjs` | Zero spadku istniejących testów, 6/6 plików LIVE nienaruszonych, 0 nowych płatnych zależności (D1 Free Tier) | 854/855 regression (0 fail), 25/25 mobile-premium, 0 naruszeń Guardian, 6/6 LIVE nietknięte |
| **15** | Guardian wykrywa nieautoryzowane duplikaty; raport oparty na dowodach | **PASS** | `scripts/cc-one-guardian.test.mjs`, `scripts/cc-one-rollout.test.mjs` | Automatyczny test wykrywania duplikatów, dryfu `?v=` i realnego % pokrycia | Działa lokalnie na gałęzi `feat/cc-one-unified-ecosystem` (`docs/cc-one/EXCEPTIONS.json` gotowe pod Etap 09 CI) |

---

## 2. Polecenia uruchamiania weryfikacji (Windows PowerShell)

```powershell
# 1. Weryfikacja rollout 104 priorytetowych stron (Etap 08)
node scripts/cc-one-rollout.mjs --verify

# 2. Pełna bateria testów jednostkowych CC ONE (Etapy 00–08)
node --test scripts/cc-one-core.test.mjs scripts/cc-one-identity-pro.test.mjs scripts/cc-one-search-mess-ai.test.mjs scripts/cc-one-prefs-notifs-kg.test.mjs scripts/cc-one-guardian.test.mjs scripts/cc-one-rollout.test.mjs

# 3. Pełny test E2E Playwright (320/390/1280/1440px, 2 karty, 2 urządzenia, offline, 10 stron rollout)
node scripts/cc-one-pilot-e2e.mjs

# 4. Obowiązkowe bramki repozytorium (Zero-QA / No Regression)
npm.cmd run test:guardian
npm.cmd run test:cc-regression
npm.cmd run test:mobile-premium
```

---

## 3. Bilans gotowości (Etap 08 · gałąź `feat/cc-one-unified-ecosystem`)

- **PASS (zweryfikowane dowodami na gałęzi):** 10 / 15 (#02, #04, #05, #09, #10, #11, #12, #13, #14, #15)
- **PARTIAL (moduł + 104 stron + D1 remote gotowe; pełna aktywacja po merge na `main` i Etapie 09):** 5 / 15 (#01, #03, #06, #07, #08)
- **FAIL / BLOCKED:** 0 / 15
