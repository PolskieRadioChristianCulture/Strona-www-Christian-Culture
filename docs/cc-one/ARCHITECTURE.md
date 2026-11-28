# CC ONE — Architektura Obecna i Docelowa (CC Shared Core)

**Wersja:** 1.0 (Etap 00 — propozycja architektoniczna przed L0 GO)  
**Zasada nadrzędna:** *Jedna funkcjonalność. Jeden silnik. Jedno źródło prawdy dla danego rodzaju danych. Wiele punktów dostępu.*  
**Standardy obowiązkowe:** `LUMINA_CONSTITUTION.md` (Art. 0, ZERO COST, prywatność), `CC_NO_REGRESSION_POLICY.md`, brak monolitu, ładowanie na żądanie (lazy-loading), izolacja awarii.

---

## 1. Stan obecny (zdiagnozowany w audycie `c141706b`)

Obecnie ekosystem działa jako zbiór **2 249 plików HTML** i **2 606 plików kodu**, w których wspólne usługi zostały wpięte punktowo, bez centralnej warstwy kontraktów:

```mermaid
flowchart TD
  subgraph Pages["Powierzchnie aplikacji (24 kluczowe + 2200 podstron)"]
    P1[index.html / Radio]
    P2[LUMINA / Tablica / Profile]
    P3[AI dla Jezusa /ai]
    P4[Scrolluj Biblię /sba]
    P5[WspieramTO /wspieramto/panel]
    P6[Śpiewnik / Mój Kościół]
  end

  P1 --> S1[cc-omni-search.js v1..v8]
  P2 --> S2[lumina-search.js DUPLIKAT]
  P1 --> C1[cc-global-chat-button.js 413KB]
  P2 --> C2[cc-chat-integration.js -> /mess iframe]
  P2 --> A2[cc-assistant.js GEN_AI=false]
  P3 --> A1[ai/app.js -> /api/ai-dla-jezusa/v1/chat]
  P5 --> PR1[cc-pro-manager.js -> localStorage RYZYKO]
  P3 --> PR2[ai_dla_jezusa_is_patron_v1 localStorage]
  P1 --> AU1[cc-global-auth.js v1..v8]
  P4 -.brak wspolnego rdzenia.-> ISO[Izolowane SPA]
  P6 -.brak wspolnego rdzenia.-> ISO
```

### Główne defekty strukturalne stanu obecnego:
1. **Brak warstwy kontraktów i wersjonowania** — 27 współdzielonych skryptów ma wiele wariantów `?v=` (do 13 wersji tego samego pliku).
2. **Brak jednego serwera prawdy dla uprawnień PRO** — `CCProManager` ufa `localStorage`.
3. **Rozjazd Messenger ↔ AI** — czat otwiera deterministyczny `cc-assistant.js`, a `AI dla Jezusa` trzyma historię wyłącznie w lokalnym `localStorage`.
4. **Ciężki narzut i duplikaty** — `cc-global-chat-button.js` (413 KB) dubluje `/mess`, 4 silniki TTS, 4 odtwarzacze audio, 5 kluczy `localStorage` dla tożsamości.

---

## 2. Architektura docelowa — CC Shared Core (warstwa kontraktów, NIE monolit)

`CC Shared Core` to lekki (<10 KB gzip) **bootstrapper kontraktów, rejestru możliwości i szyny zdarzeń** (`window.CCCore`), który ładuje poszczególne silniki **na żądanie (lazy import)** i izoluje błędy (awaria np. powiadomień nie może zatrzymać Biblii ani Radia).

```mermaid
graph TD
  A[Portale, SPA, PWA, Embeds CC] --> B[CC Shared Core: rejestr, kontrakty, EventBus, wersja]
  B --> I[04 CC Identity + 05/06 CC PRO & wspieramTO — serwerowa prawda]
  B --> S[01 CC Search — jeden silnik Omni + adaptery]
  B --> M[02 Lumi Messenger — jeden /mess + lekki launcher]
  B --> AI[03 AI dla Jezusa Everywhere — jeden backend + sync historii]
  B --> G[07-19 Media, TTS, Nawigacja, Powiadomienia, Preferencje]
  S --> KG[21/22 CC Knowledge Graph: Content Registry + Semantic Index]
  AI --> KG
  M --> AI
  I --> D1[(Cloudflare D1 + Firebase Auth/Firestore)]
```

### 2.1. Pięć filarów technicznych CC Shared Core
1. **Lekki Bootstrapper + Lazy-Loading (`cc-core.js`):**
   - Strona deklaruje wymagane kontrakty (np. `data-cc-services="identity,search,messenger,nav"`), a `CCCore` dociąga pojedynczą, kanoniczną wersję modułu z rejestru wersji (koniec dryfu `?v=` na 2 249 plikach HTML).
   - Każdy moduł działa w izolowanym `try/catch` + timeout; awaria pojedynczej usługi raportuje stan `DEGRADED` do Integration Guardiana, nigdy nie psując renderu strony.
2. **Jedna Tożsamość i Serwerowe Uprawnienia PRO (Etap 05 — fundament bezpieczeństwa):**
   - `Firebase Auth` (`lumina-cc`) + serwerowa weryfikacja JWT w `_worker.js` (`/api/auth/me`).
   - Jedno źródło prawdy PRO: `/api/cc-support/session` odpytuje D1 `cc_verified_support` (powiązane z `uid`) i zwraca podpisany czasowo token/stan uprawnień (`tier: free | trial | patron | owner`, `expiresAt`, `services[]`).
   - `localStorage` pełni **wyłącznie** rolę nietrwałego cache UI do szybkiego startu — każda operacja PRO po stronie backendu (`/api/ai-dla-jezusa/v1/chat`, funkcje Scholar PRO, Mój Kościół PRO) weryfikuje uprawnienie po stronie serwera.
   - Wylogowanie publikuje sygnał przez `BroadcastChannel('cc_one_auth')` i czyści wszystkie prywatne klucze ze wszystkich kart (zachowując anonimowe preferencje motywu/języka).
3. **Jeden CC Search (`@w`):**
   - `CCOmniSearch` jako jedyny silnik z adapterami domenowymi (`profiles`, `bible`, `hymnal`, `academy`, `vod`).
   - `js/lumina-search.js` przechodzi w cienki adapter delegujący do `CCOmniSearch` z domyślnym filtrem `category=profiles`, bez odcinania pozostałych kategorii i bez przestarzałych URL `lumina.*.html`.
   - Jeden generowany plik indeksu (z kompatybilnym aliasem lub przekierowaniem między `data/cc-search-index.json` i `szukaj/catalog.json`).
4. **Jeden Lumi Messenger + AI dla Jezusa Everywhere:**
   - Zamiast ładować 413 KB `cc-global-chat-button.js` na 140 stronach, lekki przycisk (<8 KB) otwiera ujednolicony host `/mess?embed=1` (lub współdzielony kontrakt `CCUnifiedChat`).
   - Wewnątrz Lumi Messenger dodajemy dedykowaną zakładkę **AI dla Jezusa** połączoną z `/api/ai-dla-jezusa/v1/chat`, z historią rozmów synchronizowaną w D1/Firestore dla zalogowanego `uid` (płynne przejście: okienko w Messengerze ↔ pełna aplikacja `/ai/aplikacja` ↔ drugie urządzenie).
   - Deterministyczny `js/cc-assistant.js` (Rut/Lea/Noemi) zostaje jawnie rozdzielony jako tryb szybkiej nawigacji offline/ZERO-COST, a wywołanie `@AI` wymaga świadomej zgody użytkownika (NIGDY automatycznego przekazywania prywatnych DM ani intencji modlitewnych `aiAllowed: false`).
5. **CC Knowledge Graph (Zero nowych kosztów):**
   - Zbudowany na bazie istniejących `Firestore cc_content` (`js/content-registry.js`) + `cc-semantic-index/` + D1/JSON build-time.
   - Kanoniczny rekord minimalny (zgodny ze specyfikacją pkt 9):
     ```json
     {
       "id": "sermon:2026-11-28:nadzieja",
       "canonicalUrl": "https://polskieradio.cc/kazania/nadzieja",
       "type": "sermon",
       "title": "Nadzieja w czasach niepewności",
       "language": "pl",
       "topics": ["nadzieja", "pokoj"],
       "bibleRefs": ["Rzm 15:13", "Ps 23:1"],
       "relatedIds": ["bible:Rzm.15.13", "audio:gen-001"],
       "relations": [{ "type": "explains", "targetId": "bible:Rzm.15.13" }],
       "visibility": "public",
       "updatedAt": "2026-11-28T16:00:00Z",
       "source": "cc_content",
       "schemaVersion": "1.0"
     }
     ```
   - Idempotentna aktualizacja przy publikacji (`scripts/cc-universal-publish-discovery.mjs` + webhook/cron), obsługa usunięć i zmian URL, twardy filtr `visibility === 'public'` przed zasileniem indeksu Search i AI.

---

## 3. Ciągłość audio i ograniczenia platformy (uczciwa architektura)

- Wspólny stan odtwarzacza (kolejka, pozycja, głośność, aktualny kanał/odcinek) synchronizowany przez `CCCore.media` + `BroadcastChannel('cc_one_media')` + `components/cc-media-mutex.js` (automatyczna pauza radia przy starcie TTS lub wideo VOD).
- **Ważne ograniczenie przeglądarkowe:** Pełne przeładowanie dokumentu HTML (klasyczne MPA) przerywa strumień `<audio>` w przeglądarce, a Safari/iOS blokują `autoplay` bez gestu użytkownika. Dlatego:
  - w architekturze MPA zapewniamy natychmiastowe wznowienie stanu i czytelny przycisk „Wznów odtwarzanie” (fallback bez błędu),
  - pełna bezprzerwowa ciągłość audio wymaga trwałej powłoki aplikacyjnej (App Shell / PWA host, np. `/go` lub persistent player shell) — bez obiecywania niemożliwego w czystym MPA.

---

## 4. Granice bezpieczeństwa i nienaruszalne zasady

- **ZERO COST:** wyłącznie obecna infrastruktura (Cloudflare Pages/Workers/D1 Free Tier, Firebase Spark/existing, statyczny JSON na edge). Zero płatnych baz grafowych i nowych subskrypcji.
- **Pliki chronione LIVE:** `cctv24-worship.html`, `cctv24-worship-live.html`, `stream-scene.html`, `cctv24.html`, `snadaniowa-live-worship.html`, `zapolske-live.html` pozostają **READ-ONLY**.
- **Mission Control:** całkowicie odseparowane od publicznego CC Shared Core i publicznej mapy/indeksu.
- **Mój Kościół PRO:** prezentowany jako **USŁUGI W WERSJI PRO** powiązane wyłącznie z **wspieramTO** (bez automatycznego zakładania odpłatności i bez osobnych subskrypcji).
