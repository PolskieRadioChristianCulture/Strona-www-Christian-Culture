# CC ONE — Macierz Integracji (Stan Faktyczny Etap 00)

**Źródło danych:** `docs/cc-one/raw-inventory.json` + `test/cc-one/guardian-snapshot.json` (wygenerowane automatycznie ze stanu repo `c141706b`).  
**Metodologia obliczania pokrycia (zgodna z pkt 11 specyfikacji):**  
Procent integracji = udział zweryfikowanych obowiązkowych powiązań (`BOUND`) w całej macierzy. Brak pliku źródłowego w repo (np. generowany w buildzie `/mess` lub rewrite `/ai/aplikacja`) jest oznaczany uczciwie jako **`NIEZWERYFIKOWANE`**, nigdy jako `PASS`.

---

## 1. Zbiorcze wskaźniki pokrycia (stan wyjściowy — Etap 00)

| Wskaźnik | Wartość zmierzona | Wzór / Dowód |
|---|---:|---|
| **Ścisłe pokrycie całej macierzy (24 × 8 = 192 komórki)** | **28.6%** | `55 BOUND / 192 wszystkich komórek` (16 komórek `NIEZWERYFIKOWANE`) |
| **Pokrycie wśród 22 stron obecnych w git (22 × 8 = 176 komórek)** | **31.3%** | `55 BOUND / 176 zmierzonych komórek` |
| **Usługi globalne w rejestrze** | **30** | 7 × P0, 16 × P1, 7 × P2 |
| **Potwierdzone duplikaty** | **33** | Wykazane z nazwami plików w `SHARED-SERVICES.json` |
| **Skrypty z dryfem wersji `?v=`** | **27** | Max: `js/cc-mobile-edge.js` (13 wersji) |
| **Klucze `localStorage` / `sessionStorage`** | **326 / 28** | Rozproszenie bez centralnego `CC Settings` |

---

## 2. Macierz 24 kluczowych punktów wejścia × 8 obowiązkowych powiązań CC ONE

Legenda: ✅ `BOUND` (skrypt podpięty w HTML) | ❌ `MISSING` (brak podpięcia) | ❓ `NIEZWERYFIKOWANE` (adres generowany podczas buildu lub rewrite w Workerze — wymaga weryfikacji po buildzie/HTTP)

| Strona / Aplikacja | Search (Omni) | Messenger | Identity (Auth) | PRO / wspieramTO | Nav (+) | Favorites | Theme | Share | Pokrycie |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|---:|
| `wspieramto/panel/index.html` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | **75.0%** (6/8) |
| `lumina-profile.html` | ❌ *(lumina-search)* | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ❌ | **62.5%** (5/8) |
| `index.html` | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | **75.0%** (6/8) |
| `lumina.html` | ❌ *(lumina-search)* | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | **62.5%** (5/8) |
| `lumina-tablica.html` | ❌ *(lumina-search)* | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | **62.5%** (5/8) |
| `player.html` | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | **50.0%** (4/8) |
| `mojabiblia.html` | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | **50.0%** (4/8) |
| `vod.html` | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | **50.0%** (4/8) |
| `akademia.html` | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ | ✅ | **37.5%** (3/8) |
| `szukaj/index.html` | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | **25.0%** (2/8) |
| `wyszukiwarka/index.html` | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | **25.0%** (2/8) |
| `wspieraj.html` | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | **25.0%** (2/8) |
| `biblia-audio/index.html` | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | **25.0%** (2/8) |
| `mapa.html` | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ | **25.0%** (2/8) |
| `lumina-login.html` | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | **12.5%** (1/8) |
| `akademia/kurscodzienny/index.html` | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | **12.5%** (1/8) |
| `content-registry.html` | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | **12.5%** (1/8) |
| `ai/index.html` | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | **0.0%** (0/8) |
| `sba/index.html` | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | **0.0%** (0/8) |
| `spiewnik-biblijny/index.html` | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | **0.0%** (0/8) |
| `test/sba/moj-kosciol/index.html` | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | **0.0%** (0/8) |
| `news.html` | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | **0.0%** (0/8) |
| `mess.html` *(generowany w buildzie z `lumina.html`)* | ❓ | ❓ | ❓ | ❓ | ❓ | ❓ | ❓ | ❓ | **NIEZWERYFIKOWANE** |
| `ai/aplikacja/index.html` *(rewrite 200 → `ai/index.html`)* | ❓ | ❓ | ❓ | ❓ | ❓ | ❓ | ❓ | ❓ | **NIEZWERYFIKOWANE** |

> **Kluczowy wniosek z macierzy:** Najnowsze aplikacje SPA (`/ai`, `/sba`, `/spiewnik-biblijny`, `/test/sba/moj-kosciol`) mają obecnie **0/8** bezpośrednich podpięć do wspólnego rdzenia HTML, a strony LUMINA używają duplikatu `js/lumina-search.js` zamiast centralnego `CCOmniSearch`.

---

## 3. Tabela dryfu wersji (`?v=...`) dla topowych skryptów współdzielonych

| Skrypt współdzielony | Liczba stron HTML | Liczba różnych `?v=` | Ryzyko |
|---|---:|---:|---|
| `js/cc-mobile-edge.js` | 233 | **13** | Wysokie — niespójne zachowanie mobilnej nawigacji `+` |
| `components/cc-omni-search.js` | 227 | **8** | Wysokie — różne wersje wyszukiwarki w cache przeglądarek |
| `js/cc-global-auth.js` | 748 | **8** | Krytyczne — różne wersje logowania Google / LUMINA |
| `js/cc-back-to-top.js` | 196 | **8** | Średnie |
| `components/cc-wspieramto-modal.js` | 123 | **6** | Wysokie — niespójne modale wsparcia |
| `components/ekocc-info.js` | 719 | **6** | Średnie |
| `js/cc-favorites.js` | 193 | **5** | Średnie |
| `components/cc-support-footer.js` | 957 | **4** | Średnie |
| `js/lumina-mini-player.js` | 15 | **3** | Średnie |
| `components/cc-global-chat-button.js` | 140 | **2** | Średnie (139 stron na `v=20261119_gold2`, 1 na `v=20261125_chat13`) |
| `js/cc-chat-integration.js` | 4 | **2** | Średnie |

---

## 4. Najważniejsze luki integracyjne do zamknięcia w pierwszej kolejności (P0)

1. **Uprawnienia PRO (`CCProManager`):** podłączone tylko na 5 stronach HTML i oparte na `localStorage`. Wymaga serwera prawdy + podpięcia w `/ai`, `/sba`, `/mojabiblia`, `/test/sba/moj-kosciol`, `/akademia`.
2. **Search (`CCOmniSearch`):** brak na `lumina.html`, `lumina-tablica.html`, `lumina-profile.html`, `player.html`, `mojabiblia.html`, `sba/index.html`, `ai/index.html`, `akademia.html`, `vod.html`.
3. **Messenger (`Lumi Messenger`):** rozjazd między `cc-global-chat-button.js` (140 stron) a `cc-chat-integration.js` (4 strony); brak na `index.html`, `player.html`, `mojabiblia.html`, `sba/index.html`, `ai/index.html`.
4. **AI dla Jezusa:** brak bezpośredniego dostępu z Lumi Messenger (zakładka asystenta otwiera `cc-assistant.js` bez GenAI) oraz brak chmurowej synchronizacji historii rozmów.
5. **Nowoczesne SPA (`/ai`, `/sba`, `/spiewnik-biblijny`, `/test/sba/moj-kosciol`):** wymagają lekkiego adaptera `CC Shared Core` zamiast wklejania dziesiątek tagów `<script>`.

## WhiteNet, kandydat MVP 2026-12-04

| Usługa | Integracja w kandydacie |
|---|---|
| CC-ONE Search | Wspólny komponent i wpis w obu indeksach. Filtry działają tylko na wpisach WhiteNet. |
| Biblia Audio, MojaBiblia, WspieramTO | Bezpośrednie odsyłacze do istniejących usług. |
| Analityka | Zdarzenia WhiteNet przez ccTrack wyłącznie po rozpoznaniu zgody. Wysyłka GA4 wymaga weryfikacji. |
| Moderacja | Prywatna kolejka D1 w istniejącej infrastrukturze. Obsługa redakcyjna przez klienta D1. |
| Lumina, Messenger, powiadomienia i AI dla Jezusa | Kolejne integracje. W katalogu nie jest wymagane konto. |
