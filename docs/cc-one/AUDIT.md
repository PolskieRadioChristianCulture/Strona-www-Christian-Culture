# CC ONE — Etap 00: Pełny Audyt READ ONLY Ekosystemu

**Data audytu:** 2026-11-28  
**Tryb:** READ ONLY (zero zmian na produkcji, zero modyfikacji plików chronionych)  
**Gałąź robocza:** `feat/cc-one-unified-ecosystem`  
**Commit bazowy:** `c141706be5d0ec5b42f7e6c9759b30bce52331b8`  
**Narzędzie pomiarowe:** `scripts/cc-one-inventory.mjs` → `docs/cc-one/raw-inventory.json`  
**Zgodność z nadrzędnymi dokumentami:** odczytano `AGENTS.md`, `LUMINA_CONSTITUTION.md` (Art. 0.1–0.12, ZERO COST, prywatność), `CC_NO_REGRESSION_POLICY.md` (`CC-NO-REGRESSION-20261003`).

---

## 1. Podsumowanie ilościowe repozytorium (stan faktyczny)

| Metryka | Wartość zmierzona | Uwagi |
|---|---:|---|
| Wszystkie pliki (bez `node_modules`, `.git`, `.pages-release`) | **12 006** | Pełny skan dysku roboczego |
| Pliki `.html` ogółem | **2 249** | 284 w katalogu głównym, 1 460 punktów wejścia (`index.html` / root) |
| Pliki kodu (`.js`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.vue`) | **2 606** | 850 `.js`, 1 459 `.mjs`, 124 `.cjs`, 54 `.ts`, 106 `.tsx`, 13 `.vue` |
| Migracje i schematy `.sql` (D1 / SQLite) | **15** | 13 modułów bazodanowych (w tym `moj-kosciol`, `topten`, `cc_newsletter`, `ai-cost`, `cc_support`) |
| Service Workers | **6** | `firebase-messaging-sw.js`, `go/sw.js`, `portals/kultura/sw.js`, `sba/sw.js`, `topTEN/sw.js`, `werset-dnia/sw.js` |
| Web Manifests / Manifesty JSON | **13** | m.in. `manifest.json`, `manifest-lumina.json`, `manifest-lumi.json`, `manifest-ai.json`, `manifest-tv.json`, `sba/manifest.json`, `go/manifest.webmanifest` |
| Trasy API zdefiniowane w `_worker.js` | **45** | Cloudflare Worker edge router |
| Unikalne ścieżki `/api/...` wywoływane w kodzie | **173** | Wymagają inwentaryzacji kontraktów w Etapie 01 |
| Unikalne klucze `localStorage` | **326** | Silna fragmentacja prefiksów (`lumina_*`, `cc_*`, `kc_*`, `ai_*`, `apok_*`) |
| Unikalne klucze `sessionStorage` | **28** | Głównie sesje tymczasowe i redirecty |
| Kanały `BroadcastChannel` | **5** | `lumina_comments_channel`, `lumina_prayer_network`, `lumina_sync_faith_lounge`, `cc_moj_kosciol_live_v2`, `cc_smart_tv_sync` |
| Niestandardowe zdarzenia `CustomEvent` | **40** | Brak centralnego katalogu zdarzeń (CC Event Bus) |
| Klienci Windows / Electron / Tauri w tym repo | **0 aplikacji GUI** | Wyłącznie 32 skrypty `.ps1`, 10 `.bat`, 8 `.vbs` i 2 binaria narzędziowe; brak kodu natywnego klienta Windows w tym repozytorium (**NIEZWERYFIKOWANE poza repo**) |

### Status chronionych kanałów LIVE (READ-ONLY)
Wszystkie 6 chronionych plików nadawczych istnieją i są **nienaruszone**:
`cctv24-worship.html`, `cctv24-worship-live.html`, `stream-scene.html`, `cctv24.html`, `snadaniowa-live-worship.html`, `zapolske-live.html`.

---

## 2. Kluczowe odkrycia krytyczne (P0 — na podstawie analizy kodu źródłowego)

### 2.1. [KRYTYCZNE · BEZPIECZEŃSTWO] Uprawnienia PRO / WspieramTO w `js/cc-pro-manager.js` oparte na `localStorage`
- **Dowód w kodzie:** `js/cc-pro-manager.js` (linie 208–326) wyznacza status `owner`, `patron` i `trial` na podstawie kluczy `localStorage`: `cc_pro_entitlement_v1`, `ai_dla_jezusa_is_patron_v1`, `ai_dla_jezusa_pro_trial_started_v1`, `ai_owner_session_v1`.
- **Ryzyko:** Każdy użytkownik może w 2 sekundy sfałszować status patrona PRO lub resetować 7-dniowy trial przez DevTools (`localStorage.setItem('ai_dla_jezusa_is_patron_v1', '1')`). Narusza to wprost pkt 8 i kryterium odbiorowe #7 specyfikacji CC ONE.
- **Stan istniejący po stronie serwera:** Istnieją już endpointy `/api/cc-support/session` oraz tabela D1 `cc_verified_support` (`integracja/schema.sql`), ale nie stanowią jeszcze jedynego źródła prawdy dla `CCProManager.getStatus()`.
- **Rekomendacja architektoniczna:** **Etap 05 (Identity + WspieramTO PRO) MUSI wyprzedzać lub bramkować Etapy 02–04.**

### 2.2. [KRYTYCZNE · ARCHITEKTURA] Rozszczepienie Lumi Messenger i sposób generowania `/mess`
- **Dowód w kodzie:** Plik `mess.html` **nie istnieje w gałęzi git**. Jest generowany dynamicznie dopiero podczas buildu wydania przez `scripts/build-pages-release.mjs` (linia 101): `renderLumiPage(lumina.html)`.
- **Potwierdzone duplikaty:**
  1. `components/cc-global-chat-button.js` (**413 KB, 8 226 linii, 140 konsumentów HTML**) — samodzielny, ciężki drawer czatu.
  2. `js/cc-chat-integration.js` (**349 linii, 4 konsumentów HTML**: `lumina.html`, `lumina-tablica.html`, `lumina-tablica-light.html`, `lumina-profile.html`) — osadza kanoniczny `/mess?embed=1` w `<iframe>`.
  3. `src/features/chat/*` (Vue 3 / TypeScript SPA) + `components/lumi-direct-dock-adapter.js` (0 konsumentów HTML, używany przez dock) + `js/lumina-messenger-composer.js` (6 konsumentów HTML).
- **Wniosek:** Użytkownik na 140 stronach ekosystemu korzysta z `cc-global-chat-button.js`, a na 4 stronach LUMINA z `cc-chat-integration.js` + `/mess`. To potwierdzony rozjazd powierzchni i transportów UI.

### 2.3. [KRYTYCZNE · AI] `CCAssistant` w Messengerze ≠ `AI dla Jezusa`
- **Dowód w kodzie:** `js/cc-chat-integration.js` (linie 90–117) przekierowuje zakładkę asystenta do `window.CCAssistant` (`js/cc-assistant.js`, 2 867 linii, 1 konsument: `lumina.html`).
- `js/cc-assistant.js` (linia 48) ma na sztywno zablokowane `CC_ASSISTANT_GEN_AI_ENABLED: false` — jest to **deterministyczny wirtualny gospodarz (Rut/Lea/Noemi)**, a NIE prawdziwy silnik `AI dla Jezusa` (`ai/app.js`, 9 965 linii, `/api/ai-dla-jezusa/v1/chat`, `services/ai-dla-jezusa/` — 19 modułów backendowych).
- Ponadto istnieją nieużywane w HTML komponenty `components/lumi-agent-chat.js` (64 linie, 0 konsumentów) i `components/lumi-agent-client.js` (40 linii, 0 konsumentów).
- Historia rozmów w `ai/app.js` jest zapisywana lokalnie (`localStorage`), co uniemożliwia synchronizację między urządzeniami i przejście z okienka Messengera do `/ai/aplikacja`.

### 2.4. [WYSOKIE · DRYF WERSJI] Masowy dryf parametrów cache-busting `?v=...`
Te same współdzielone skrypty są ładowane w różnych wersjach na różnych stronach:
- `js/cc-mobile-edge.js` — **13 różnych wariantów `?v=`** na 233 stronach!
- `components/cc-omni-search.js` — **8 różnych wariantów `?v=`** na 227 stronach!
- `js/cc-global-auth.js` — **8 różnych wariantów `?v=`** na 748 stronach!
- `js/cc-back-to-top.js` — **8 różnych wariantów `?v=`** na 196 stronach!
- `components/cc-wspieramto-modal.js` — **6 różnych wariantów `?v=`** na 123 stronach!
- `js/cc-favorites.js` — **5 różnych wariantów `?v=`** na 193 stronach!

### 2.5. [WYSOKIE · FRAGMENTACJA STANU] Wielokrotne klucze `localStorage` dla tej samej domeny
- **Tożsamość (5 kluczy):** `lumina_current_user` (33 pliki), `lumina_current_user_profile` (32), `lumina_my_profile` (21), `lumina_current_user_slug` (17), `lumina_user_session` (16).
- **Motyw (2 klucze):** `lumina_theme` (29 plików) vs `cc_theme` (10 plików).
- **Język (2 klucze):** `lumina_lang` (16 plików) vs `cc_user_lang_choice` (9 plików).
- **Czytelnik / Dostępność (3 klucze):** `kc_font_pref` (138), `kc_reader_font` (82), `kc_reader_zoom` (82).

---

## 3. Szczegółowy audyt 11 obszarów + aplikacji biblijnych (Potwierdzone duplikaty vs Adaptery vs Niezweryfikowane)

| Obszar | Źródło kanoniczne (proponowane) | Konsumenci HTML | Potwierdzone duplikaty | Adaptery (do zachowania za kontraktem) | Niezweryfikowane | Ryzyko regresji |
|---|---|---:|---|---|---|---|
| **1. Wyszukiwanie** | `components/cc-omni-search.js` (11 128 linii) | 227 | `js/lumina-search.js` (6 kons., stare URL `lumina.*.html`); duplikacja JSON `data/cc-search-index.json` vs `szukaj/catalog.json` (oba po 16 018 linii) | `js/cc-omni-search-v2-addon.js` (2), `szukaj/index.html`, `wyszukiwarka/index.html` | Klienci Windows; filtrowanie wyników prywatnych po stronie `/api/search-rag` | **ŚREDNIE** (8 wariantów `?v=`, duże pokrycie) |
| **2. Komunikator** | `/mess` (`lumina.html` → `mess.html`) + `js/cc-chat-integration.js` | 144 (140 + 4) | `components/cc-global-chat-button.js` (140 kons., 413 KB) vs `js/cc-chat-integration.js` (4 kons.) vs `src/features/chat/*` | `components/lumi-direct-dock-adapter.js`, `js/cc-live-viewer-chat.js`, `js/lumina-messenger-composer.js` (6) | Spójność stanu „przeczytane” między drawerem, `/mess` iframe i PWA push | **WYSOKIE** (aktywny ruch LIVE, 40DM, prywatne DM) |
| **3. AI dla Jezusa** | `ai/app.js` + `services/ai-dla-jezusa/api-v1.js` (`/api/ai-dla-jezusa/v1/chat`) | 2 (`ai/index.html`, `test/ai/index.html`) | `js/cc-assistant.js` (deterministyczny, `GEN_AI=false`, 1 kons.); niepodpięte `components/lumi-agent-chat.js` / `lumi-agent-client.js` (0 kons.) | `services/ai-dla-jezusa/mcp-server.js`, `mojabiblia-bridge.js`, `scholar-tools.js`, `sba/app.js` | Chmurowa synchronizacja historii rozmów AI; osadzenie AI w `/mess` | **ŚREDNIE** (izolowany SPA, brak synchronizacji chmurowej) |
| **4. Tożsamość** | `js/cc-global-auth.js` + `lumina-db.js` + `/api/auth/me` | 748 | 5 nakładających się kluczy `localStorage` dla profilu/sesji; 8 wariantów `?v=` | `js/lumina-identity-guard.js` (6 kons.) | Natychmiastowe wylogowanie między kartami w `/ai`, `/sba`, `/spiewnik-biblijny` | **KRYTYCZNE** (748 stron, prywatność DM/profili) |
| **5. PRO / WspieramTO** | `js/cc-pro-manager.js` + `/api/cc-support/session` + D1 `cc_verified_support` | 5 (`pro`) / 123 (`modal`) / 957 (`footer`) | Klucze legacy AI (`ai_dla_jezusa_is_patron_v1`); osobne widżety `lumina-mission-blik.js` (20), `lumina-support-project.js` (19); osobny endpoint `/api/biblijne-uwielbienie/patron/*` | `components/cc-support-footer.js` (957), `components/cc-wspieramto-modal.js` (123), `wspieramto/panel/index.html` | Podpisana serwerowo weryfikacja uprawnień PRO (obecnie podatna na fałszowanie w `localStorage`) | **KRYTYCZNE** (bezpieczeństwo uprawnień i zaufanie darczyńców) |
| **6. Media / Player / TV** | `js/audio-master-director.js` + `components/cc-media-mutex.js` + `js/cc-radio-catalog.js` | 18 | `js/lumina-mini-player.js` (15 kons.) vs `js/audio-master-director.js` (2) vs `js/cc-chat-radio.js` vs `player.html` | `components/cc-media-mutex.js` (1), `smart-tv.html` | Ciągłość audio przy pełnym przeładowaniu stron MPA; polityki autoplay Safari/iOS | **WYSOKIE** (radio 24/7, zakaz dotykania frozen TV) |
| **7. Nawigacja** | `js/cc-edge-plus.js` + `js/cc-mobile-edge.js` (do konsolidacji w 1 kontroler) | 233 | 13 wersji `?v=` `cc-mobile-edge.js`; równoległe `cc-edge-plus.js` (131), `cc-eco-bars.js` (12), `lumina-bottom-nav.js` | — | Jednolita pozycja przycisku `+` (lewy dół po przewinięciu) na wszystkich 284 stronach root | **ŚREDNIE** (ergonomia 44px, testy mobilne) |
| **8. Powiadomienia** | `lumina-notifications.js` + `firebase-messaging-sw.js` + `functions/lumina-chat-push-functions.js` | 7 | Duplikat folderu `firebase_functions/lumina-chat-push-functions.js` vs `functions/lumina-chat-push-functions.js`; 4 oddzielne rejestry subskrypcji push | `cloudflare-worker/lumina-push` | Globalny stan „przeczytane” poza stronami LUMINA | **ŚREDNIE** (FCM quota już przekraczana w logach agentów) |
| **9. TTS** | `js/cc-universal-tts.js` | 682 | **4 oddzielne silniki TTS:** `cc-universal-tts.js` (682), `wioletta-reader-tts.js` (25), `lumina-speech-reader.js` (16), `lumina-reflection-tts.js` (16) | `services/ai-dla-jezusa/tts-byok-service.js` | Koordynacja z `cc-media-mutex` (zatrzymanie radia gdy startuje lektor) | **NISKIE** |
| **10. Treści / Knowledge** | `js/content-registry.js` + `cc-semantic-index/` | 2 | Ręczne utrzymywanie 5 osobnych katalogów JSON (`cc-search-index`, `szukaj/catalog`, `go/catalog`, `ecosystem-map`, `biblia-audio/catalog`) | `scripts/cc-universal-publish-discovery.mjs`, `services/ai-dla-jezusa/knowledge-hub.js` | Automatyczna, idempotentna synchronizacja po publikacji kazania/lekcji | **NISKIE** (etap budowania warstwy indeksu) |
| **11. Personalizacja** | `js/cc-favorites.js` + `js/lumina-theme-manager.js` + `js/ekocc-i18n-core.js` + `js/lumina-share.js` | 193 / 24 / 5 / 33 | `lumina_theme` vs `cc_theme`; `lumina_lang` vs `cc_user_lang_choice`; `lumina-theme-manager` (24) vs `cc-course-theme` (254); `lumina-share` (33) vs `cc-daily-course-share` (256) | `js/cc-course-theme.js`, `js/cc-daily-course-share.js` | Synchronizacja ulubionych i ustawień między urządzeniami | **NISKIE–ŚREDNIE** |

---

## 4. Zakres prywatności i granice danych (RODO + Konstytucja LUMINA)

1. **Ściśle prywatne (NIGDY do publicznego indeksu Search / AI / Map):**
   - Rozmowy prywatne Lumi Messenger, pokoje rodzinne LUMI KIDS (`kidsFamily: true`).
   - Intencje modlitewne (`mk_prayer_requests` z `aiAllowed: false`, prywatne modlitwy).
   - Prywatny panel **Mission Control** i kalendarz `ccMC` (`/api/mc/*`, `mc_events`).
   - Rekordy darczyńców WspieramTO (`cc_verified_support`, `cc_support_preferences`) i tokeny FCM.
2. **Ochrona praw autorskich (licencje):**
   - `data/spiewajmy-panu.json` zablokowany na 3 warstwach (`.gitignore`, `_worker.js`, `cc-release-files.mjs`) — publicznie tylko `data/spiewajmy-panu-meta.json` (57 PD + 643 metadane z linkiem do `https://muzycy.adwent.pl/`).
   - Szkoła Sobotnia w `services/moj-kosciol/sabbath-school-provider.js`: wyłącznie Etap A (linki i metadane, blokada `LICENSE_FULL_IMPORT_BLOCKED`).

---

## 5. Ograniczenia audytu Etapu 00 (uczciwe ujawnienie)

- Audyt Etapu 00 jest **statycznym audytem READ ONLY repozytorium** (`c141706b`).
- Nie odpytywano bezpośrednio produkcyjnych instancji baz Cloudflare D1 ani produkcyjnego Firestore.
- Nie testowano w tym etapie fizycznych aplikacji Android (`Cuda Kadego Dnia`, `Mission Control`) ani klientów Windows spoza tego repozytorium — ich integracja ma status **NIEZWERYFIKOWANE** do momentu podłączenia odpowiednich repozytoriów w Etapach 02–05.
