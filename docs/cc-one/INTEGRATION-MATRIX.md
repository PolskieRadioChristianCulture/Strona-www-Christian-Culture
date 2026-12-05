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

---

## Google Colab MCP (Antigravity, ZERO COST — 2026-12-05)

| Usługa / Aspekt | Status i zasady integracji |
|---|---|
| **Serwer MCP (`colab-mcp`)** | Zainstalowany oficjalny pakiet `colab-mcp v1.0.1` (`b9ab3899` z `https://github.com/googlecolab/colab-mcp`, `cpython-3.13.13` przez `uv`) w globalnym `mcp_config.json` Antigravity. |
| **Pozostałe serwery MCP** | Wszystkie 3 dotychczasowe integracje (`cloudflare-docs`, `cc-shared-memory`, `skrzynka-cc`) zachowane bez zmian i zweryfikowane (`cc_system_health: HEALTHY`, `skrzynka_dyzur: antigravity`). |
| **Test połączenia i Python** | **PASS (live):** `open_colab_browser_connection` -> `true` (odblokowane 8 narzędzi notatnika), wykonanie komórki w Colab (`Python 3.13.18`, `Linux-6.6.159+`, `2 CPU`, `~12,67 GiB RAM`). |
| **Test GPU i audio** | **PASS (ZERO COST):** Domyślny darmowy runtime Colab startuje na CPU (`torch 2.14.1+cpu`, `CUDA_AVAILABLE: False`; opcjonalne bezpłatne T4 GPU wybierane ręcznie w UI Colab bez Compute Units). Przetwarzanie audio WAV (`44100 Hz`, fade + normalizacja `-1.0 dBFS`) i konwersja MP3 (`ffmpeg 6.1.1`) wykonane poprawnie w Colab. |
| **5 testów praktycznych (Python, Drive, Muzyka, Wideo 1080p, Tło)** | **PASS (live 2026-12-05):** TEST 1 Python (`1000×1000` NumPy `57.31 ms`, dysk `225.73 GiB`), TEST 2 Google Drive (`/content/drive/MyDrive/CC_Colab_MCP_Tests/`, `sha256_match: true`), TEST 3 batch audio `ffmpeg` `-16 LUFS` / `MP3 320 kbps` (2 pliki w `1.72 s` + zapis na Drive), TEST 4 film `1920×1080 H.264 + AAC` (`15.85 s`, `515064 B` + zapis na Drive), TEST 5 proces w tle (`PID 3850`, `10` wpisów na Drive). **Ważne ograniczenie bez PC:** darmowy tier Colab przerywa VM po wyłączeniu PC/zamknięciu Chrome (brak płatnego Background Execution z Pro+); do produkcji bez PC w ZERO COST rekomendowane są **Kaggle („Save & Run All”)** lub **GitHub Actions**. |
| **Ograniczenia i bezpieczeństwo** | Wymaga otwartej zalogowanej karty Chrome i potwierdzenia parowania w 60 s; 1 aktywna sesja na raz; bezwzględny tryb ZERO COST (bez Colab Pro / GCP Billing) oraz zakaz wysyłania sekretów/PII. Pełna instrukcja i raport w prywatnym `JOMA_SHARED_MEMORY/CC_COLAB_MCP_INTEGRACJA_2026-12-05.md`. |

---

## CC Cloud Computing — Etap 2 (ZERO COST, 2026-12-05)

| Komponent / Test | Status i szczegóły techniczne |
|---|---|
| **Kaggle Notebooks (praca po wyłączeniu PC)** | **READY_AWAITING_KAGGLE_TOKEN:** Zainstalowano `Kaggle CLI 2.2.5` (`uv`, Python `3.13`), utworzono pakiet `cloudflare/cc-cloud-compute/kaggle/` (`kernel-metadata.json` `is_private: true`, `render_compilation_60m.py`, `push_kaggle_job.mjs --dry-run` PASS). Zdalne uruchamianie po wyłączeniu PC (do 12 h/run, 4 vCPU/~29 GB RAM, do 30 h/tydz. darmowego GPU T4) wymaga jednorazowego wgrania `~/.kaggle/kaggle.json` przez właściciela. |
| **Test produkcyjny 60-min Full HD -> Google Drive** | **PASS (live w Colab, ZERO COST):** Wygenerowano kompilację `cc_etap2_60min_compilation_1080p.mp4` (6 rozdziałów × 10 min = `3600.523 s`, `1920×1080`, `h264`, `24 fps`, `aac`, `44100 Hz`, stereo `-16 LUFS`, `124 008 844 B`, `275.5 kbps`) w `457.15 s`, zapisano na Dysku Google (`/content/drive/MyDrive/CC_Colab_MCP_Tests/etap2_60min/`) z weryfikacją SHA-256 (`16001b5ae4744750fa881a51a661f8007c8d53fc1c649ea4da7488386620b3c9`) oraz potwierdzono idempotencję (`IDEMPOTENT_SKIP`). |
| **GitHub Actions & Cloudflare Cron Triggers** | **ZWERYFIKOWANE GOTOWE (szablony):** Oba publiczne repozytoria CC (`private=False`) mają nielimitowane darmowe minuty `ubuntu-latest` (do 6 h/job); `wrangler 4.157.0` zalogowany na konto Free Plan (`cc-support-db`). Szablony orkiestracji i dispatchera D1->GitHub znajdują się w `cloudflare/cc-cloud-compute/triggers/` (nieaktywowane na produkcji bez zgody L0). |
| **Centralna kolejka CC-ONE i zabezpieczenia** | **PASS (`6/6` testów):** Schemat `cloudflare/cc-cloud-compute/queue/schema.sql` (`cc_cloud_jobs`, `cc_cloud_quota_ledger`, `cc_cloud_audit_log`) i `cloud_queue_manager.mjs` wymuszają `idempotency_key UNIQUE`, checkpointing/lease recovery, miękki limit darmowy GPU (`24 h / 30 h` -> `PAUSED_QUOTA`), zakaz `paidTierAllowed` oraz twardą blokadę publikacji testów (`publishPublic=false`, wykluczenie z `.pages-release`). Pełny raport: `JOMA_SHARED_MEMORY/CC_CLOUD_COMPUTING_ETAP2_2026-12-05.md`. |

---

## CC Cloud Computing — Etap 3 (Faza A + Faza B DONE, 2026-12-05)

| Moduł / Wymaganie | Status i szczegóły techniczne |
|---|---|
| **CC Media Factory (`media-factory/`)** | **PASS:** Formaty `16:9` (`1920×1080`), `9:16` (`1080×1920`), `1:1` (`1080×1080`); niezmodyfikowane oryginalne logotypy z `logo_registry.json` (`10/10` SHA-256 `unmodified: true`); bramka YPP i wkładu twórczego człowieka (`creative_brief`); brak autopublikacji (`AWAITING_L0_APPROVAL`). |
| **Kontrola jakości A/V i anty-duplikaty** | **PASS:** `qc_validator.py` -> `QC_PASS` (`3/3` formaty, `mean_volume: -19.1 dB`, `max_volume: -11.1 dB`); ochrona przed duplikatami `DUPLICATE_BLOCKED` (`content_fingerprint` + `idempotencyKey`). |
| **Pilotaż kolejki CC-ONE & Zlecenia Agentów** | **PASS:** `agent_order_bridge.mjs` + pilotaż na `C:\CC-Private\CloudQueue\cc-cloud-pilot.sqlite` (zlecenia `codex`/`claude`/`openbot`, deduplikacja między agentami, `COMPLETED` z manifestem `AWAITING_L0_APPROVAL`). |
| **Higiena sekretów, Zasoby, GH/CF Triggers** | **PASS (`9/9` testów):** `secret_hygiene_check.mjs` (`0` wycieków), `.gitignore` zaktualizowany, `quota_report.mjs` (`WITHIN_FREE_TIER`), `deploy_triggers_preflight.mjs` (`PREFLIGHT_PASS_AWAITING_L0_DEPLOY_APPROVAL`). |
| **Faza B: Autoryzacja Kaggle, `rclone` i test bez PC** | **PASS (2026-12-05):** `kaggle.json` z blokadą NTFS ACL (`READY_FOR_REMOTE_PUSH`), zdalny kernel `cezaryrogowski/cc-cloud-compilation-60m` = `COMPLETE` w chmurze Kaggle (`265,29 s` render, `3,04 s` concat, `124 008 844 B`, `3600,523 s`, `1920×1080 h264/aac 44,1 kHz`, zgodny `sha256: 4b83674a…3b173d0`). `rclone` (`gdrive_public:`): token OAuth odnowiony, odczyt OK (`5 TiB` / `3.052 TiB` wolne, tryb `drive.readonly`). Raport: `JOMA_SHARED_MEMORY/CC_CLOUD_COMPUTING_ETAP3_2026-12-05.md`. |
| **Chmurowa autopublikacja rozważań (`kc-autopublikacja-chmura.yml` + `rozwazanie-firestore.mjs`)** | **AKTYWNE (WWW + App + LUMINA PASS; MC zależne od dziennego limitu Spark):** Workflow (`00:05`/`00:35` PL) oraz `rozwazanie-firestore.mjs` (`6/6` testów) wdrożone i zweryfikowane na GitHub Actions: przebieg `tryb=proba` [`47565157748`] zaliczony w 100% (`lumina-repo: dostęp OK`, `Cloudflare Pages: odczyt OK` 25 wdrożeń, produkcja `polskieradio.pages.dev` HTTP 200 + Playwright 390/1280 px 0 błędów konsoli, Firestore `PROBA_OK`); przebieg `tryb=produkcja` na Dniu 66 [`47565470930`] zaliczył WWW + `cuda` (`JUŻ ISTNIEJE`) + `lumina` (`JUŻ ISTNIEJE`), a `mc` zgłosiło wyłącznie `8 RESOURCE_EXHAUSTED` (reset darmowej kwoty o 09:00 PL). Gotowa paczka Dnia 67 (`2026-12-06`) w `origin/main` (`PROBA_OK`). |
