# CC ONE — Plan Migracji Etapowej (Etap 00 → Etap 09)

**Status:** Projekt planu do zatwierdzenia przez L0 (Cezary Rogowski)  
**Gałąź pilotażowa:** `feat/cc-one-unified-ecosystem`  
**Środowisko testowe:** `/test/cc-one/` (całkowicie odizolowane od produkcji)  
**Zasada wdrożeń:** Adaptery zgodności + flagi funkcjonalne (`CC_ONE_FLAGS`) + kopie bezpieczeństwa + natychmiastowy rollback + ZERO NOWYCH KOSZTÓW + ZERO REGRESJI.

---

## Kluczowa rekomendacja kolejności (zgodna z pkt 10 specyfikacji)

> **Wniosek z audytu Etapu 00:** Ponieważ `js/cc-pro-manager.js` obecnie ufa `localStorage`, a tożsamość rozproszona jest na 5 kluczy, **Etap 05 (CC Identity + wspieramTO PRO po stronie serwera) powinien zostać wykonany PRZED Etapami 02–04** (bezpośrednio po Etapie 01). Zapewni to bezpieczne filtrowanie prywatnych wyników Search, autoryzację historii AI w chmurze oraz realne, niepodrabialne uprawnienia PRO od pierwszego dnia.

---

## Harmonogram etapów, adapterów, flag i procedur rollbacku

| Kolejność | Etap | Zakres prac | Adaptery zgodności i flagi | Konflikty ID / dane historyczne | Kryterium zakończenia (bramka GO) | Rollback |
|---|---|---|---|---|---|---|
| **1** | **Etap 00** *(UKOŃCZONY)* | Audyt READ ONLY + dokumentacja + pilot CC Integration Guardian (`/test/cc-one/`) | Brak zmian produkcyjnych | Brak | 6 dokumentów w `docs/cc-one/`, pilot `/test/cc-one/`, 0 naruszeń Guardiana i regresji | Nie dotyczy (odizolowana gałąź) |
| **2** | **Etap 01** *(PILOTAŻ UKOŃCZONY)* | **CC Shared Core & App Registry**: lekki `js/cc-core.js` (<10 KB gzip), centralny rejestr wersji assetów (eliminacja dryfu `?v=`), `CCCore.events`, `CCCore.registry` + `/api/cc-one/registry` | Flaga `CC_ONE_CORE=1`; brak usuwania starych `window.*` | Mapowanie ID z `go/catalog.json`, `ecosystem-map.json`, `plugin-registry.js`, `CCProManager.SERVICES` | Testy kontraktowe Core (`scripts/cc-one-core.test.mjs` 5/5 PASS) + izolacja awarii | Wyłączenie flagi / cofnięcie 1 commita |
| **3** | **Etap 05** *(PILOTAŻ UKOŃCZONY)* | **CC Identity & wspieramTO PRO**: jeden kontrakt sesji (`js/cc-identity-core.js`, konsolidacja 5 kluczy legacy + cross-tab logout); serwerowe `/api/auth/me` i `/api/cc-support/entitlement` (D1 `cc_verified_support` + `cc_pro_trials` + HMAC-SHA256); rejestracja `moj-kosciol` jako USŁUGA PRO WspieramTO | Adapter odczytujący legacy klucze wyłącznie jako cache UI; `CCProManager.getVerifiedStatus()` i flaga `CC_ONE_SERVER_PRO=1` odrzucają fałszowanie `localStorage` | Jednoznaczne mapowanie `firebase_uid` ↔ `lumina_slug` ↔ `cc_verified_support`; migracja `migrations/cc-one/0001_pro_entitlements.sql` | Testy penetracyjne (`scripts/cc-one-identity-pro.test.mjs` 4/4 PASS) + 2-kartowy Playwright E2E PASS; czeka na migrację D1 i rollout po zgodzie L0 | Przełączenie flagi `CC_ONE_SERVER_PRO=0` + przywrócenie snapshotu D1 |
| **4** | **Etap 02** | **Jeden CC Search (`@w`)**: `js/lumina-search.js` przekształcony w cienki adapter delegujący do `CCOmniSearch` z domyślnym filtrem `profiles`; jedno źródło indeksu (usunięcie ręcznej duplikacji `cc-search-index.json` vs `szukaj/catalog.json`); podpięcie Omni Search na `/sba`, `/ai`, `/player`, `/mojabiblia`, `/lumina*` | Adapter zachowuje eksport `normalizeSearchString` i stare wywołania w `lumina*.html`; flaga `CC_ONE_UNIFIED_SEARCH=1` | Normalizacja starych URL `lumina.<osoba>.html` → `lumina-profile.html?u=<slug>` | Identyczne wyniki i ranking przy tych samych parametrach na `/wyszukiwarka`, `/szukaj`, `/lumina`, `/sba`; 0 wycieku danych prywatnych | Przywrócenie poprzedniego `lumina-search.js` (flaga `=0`) |
| **5** | **Etap 03** | **Jeden Lumi Messenger**: zastąpienie ciężkiego `cc-global-chat-button.js` (413 KB) lekkim launcherem (<8 KB) otwierającym kanoniczny `/mess?embed=1` przez `CCUnifiedChat`; ujednolicenie stanu „przeczytane” i połączenie transportu z Vue `src/features/chat/` | Feature flag `CC_ONE_UNIFIED_MESS=1` z stopniowym rolloutem (najpierw `/test/cc-one/`, potem 10 stron, potem 140 stron) | Wspólne `chatId` (znormalizowane `LuminaDB.normalizeChatUserId`); 100% zachowanie historii DM i pokoi `40dm` / `tv_bcm24` / `kidsFamily` | Te same rozmowy, wiadomości, nieprzeczytane i ustawienia na wszystkich punktach dostępu (desktop + mobile + PWA) | Flaga `CC_ONE_UNIFIED_MESS=0` natychmiast wraca do dotychczasowego drawera |
| **6** | **Etap 04** | **AI dla Jezusa Everywhere**: zakładka AI dla Jezusa w Lumi Messenger (`/mess`), akcje kontekstowe (np. werset w `/sba` i `/mojabiblia` → AI z kanonicznym URL/ref), chmurowy zapis historii rozmów w D1/Firestore dla zalogowanych (`uid`), świadome `@AI` (opt-in, twarda blokada prywatnych DM i `aiAllowed: false`) | Flaga `CC_ONE_AI_EVERYWHERE=1`; zachowanie trybu offline `cc-assistant.js` jako szybkiego przewodnika nawigacyjnego | Migracja lokalnej historii z `localStorage` `ai/app.js` do chmury przy pierwszym logowaniu (z deduplikacją po `conversationId`) | Ta sama rozmowa kontynuowana między okienkiem Messengera, `/ai/aplikacja` i drugim urządzeniem; ZERO automatycznego wysyłania DM/modlitw | Flaga `CC_ONE_AI_EVERYWHERE=0`; lokalna historia pozostaje nienaruszona |
| **7** | **Etap 06** | **Pozostałe moduły wspólne**: konsolidacja 4 silników TTS w `CCUniversalTTS` + `cc-media-mutex`; ujednolicenie `lumina_theme`/`cc_theme` i `lumina_lang`/`cc_user_lang_choice`; ujednolicenie `cc-mobile-edge.js` (z 13 wersji do 1); synchronizacja ulubionych i postępu nauki; ujednolicenie powiadomień (usunięcie duplikatu `firebase_functions/`) | Adaptery kompatybilności odczytują stare klucze `localStorage` i zapisują do kanonicznego `cc_one_prefs_v1` | Migracja `apok_done`, `kc_*`, `lumina_theme`, `lumina_lang` w locie przy pierwszym odczycie (bez utraty postępu użytkownika!) | Wszystkie 44px touch targets, brak regresji mobilnych, poprawny fallback autoplay audio, spójny motyw/język | Flagi per moduł + nieusuwanie starych kluczy przez 30 dni okresu przejściowego |
| **8** | **Etap 07** | **CC Knowledge Graph**: unifikacja `cc_content` (Firestore) + `cc-semantic-index/` + generator build-time; idempotentna aktualizacja przy publikacji kazania/lekcji/Biblii Audio; relacje `explains`, `quotes`, `audioOf`, `partOf`, `nextInSeries`; zasilanie Search i AI z jednego indeksu | Kolejka idempotentna (dry-run + walidacja schematu przed zapisem) | Kanoniczne ID zasobów (`type:slug`) + mapa przekierowań dla zmienionych URL | Publikacja nowego kazania automatycznie pojawia się w Search i AI ze źródłem CC; zasoby `visibility !== 'public'` odrzucone przez bramkę | Przywrócenie poprzedniego artefaktu indeksu JSON z gita/R2 |
| **9** | **Etap 08** | **Migracja końcowa i pełna weryfikacja E2E**: testy przeglądarkowe (320 / 390 / 1280 / 1440 px), wiele kart, 2 urządzenia, offline, wylogowanie, błędy sieciowe, obciążenie i limity Free Tier | Freeze nowych duplikatów przed mergem | Audyt integralności danych historycznych po migracji | 15/15 punktów listy odbiorowej (`ACCEPTANCE-TESTS.md`) w stanie **PASS** + `test:all` PASS | Pełny backup D1 + tag git przed wdrożeniem produkcyjnym |
| **10** | **Etap 09** | **Stały nadzór (CC Integration Guardian w CI)**: podpięcie `scripts/cc-one-guardian.test.mjs` do `test:guardian` i CI; automatyczne blokowanie nieautoryzowanych duplikatów i dryfu `?v=` (z mechanizmem jawnie zatwierdzanych wyjątków L0) | Plik `docs/cc-one/EXCEPTIONS.json` wymagający wpisu L0 | Ciągły pomiar rzeczywistego % pokrycia macierzy | CI blokuje PR dodający nowy duplikat silnika lub nowy klucz tożsamości/PRO poza kontraktem | Wyjątek tymczasowy w `EXCEPTIONS.json` zatwierdzony przez L0 |

---

## Zasady bezpieczeństwa wdrożenia (Bramki L0)

1. **Żaden etap po Etapie 00 nie trafia na produkcję (`main`) bez wyraźnej zgody Cezarego Rogowskiego (L0).**
2. **Każdy etap** wymaga wcześniejszego sprawdzenia na odizolowanej gałęzi i pod `/test/cc-one/` oraz zaliczenia:
   - `npm.cmd run test:guardian` (0 naruszeń),
   - `npm.cmd run test:cc-regression` (100% PASS),
   - `npm.cmd run test:mobile-premium` (100% PASS),
   - `node --test scripts/cc-one-guardian.test.mjs` (100% PASS),
   - testów Playwright E2E dla zmienianego obszaru.
3. **Ochrona kanałów LIVE:** skrypty migracyjne posiadają twardą listę wykluczeń dla 6 zamrożonych plików LIVE (`cctv24-worship.html`, `cctv24-worship-live.html`, `stream-scene.html`, `cctv24.html`, `snadaniowa-live-worship.html`, `zapolske-live.html`).
