# BIBLIA CHRISTIAN CULTURE (BCC) — RAPORT ODBIORCZY I HANDOFF L0 (`Art Direction 2.0 — Światło w ciszy`, `v0.4.0`)

- **Gałąź robocza:** `feat/bcc-platform` (bazuje na `origin/main` `5deeffc5`)
- **Worktree:** `C:\Users\czark\Christian_Culture_Projekty\polskieradio-bcc-platform`
- **Podgląd Cloudflare Pages (nieprodukcyjny, `noindex, nofollow`):** `https://feat-bcc-platform.polskieradio.pages.dev/biblia-christian-culture/`
- **Pull Request:** `https://github.com/PolskieRadioChristianCulture/Strona-www-Christian-Culture/pull/11`
- **Status wydania:** `draft` (`reviewStatus: "pending"`, `X-Robots-Tag: noindex, nofollow`) — **BEZ merge do `main` i BEZ wdrożenia produkcyjnego** do czasu akceptacji wizualnej L0.
- **Koszty dodatkowe:** **0 zł (ZERO COST)** — lokalne fonty SIL OFL 1.1 (`Literata`, `Inter`, `Noto Serif`, `Noto Serif Hebrew`), Playwright Chromium, Node/sharp, OpenJDK 21 + W3C EPUBCheck v5.4.0 oraz istniejąca infrastruktura CC-ONE.

---

## 1. Kierunek wizualny 2.0 (`Światło w ciszy`) — porównanie „Przed” i „Po”

Zgodnie z `BCC_REDESIGN_ANTIGRAVITY.md` oraz `BCC_KINOWA_MAKIETA.html` warstwa wizualna została przeprojektowana z układu kartowo-nawigacyjnego na edytorską przestrzeń książkową o wysokiej ciszy wizualnej:

| Obszar | Przed (`v0.1.0`) | Po (`v0.4.0 — Światło w ciszy`) |
|---|---|---|
| **Strona główna (`/biblia-christian-culture/`)** | Jasny ekran startowy z siatką kart i rozbudowaną nawigacją | Kinowa scena otwarcia (`#0F100E`) z ciepłym blaskiem (`#84662D`), otwartą księgą SVG, jednym CTA `Otwórz Biblię →`, spokojnym manifestem na papierze alabastrowym (`#F7F4ED`) i sekcją Ewangelii wg Jana `01` |
| **Czytelnia (`/jana/1/`)** | Wielopanelowy widok ze stałym lewym panelem, banerem ostrzegawczym i kilkunastoma widocznymi naraz przyciskami | Czysta kolumna tekstu (`640px`), jedno dyskretne okno górne (`BCC · Ewangelia Jana / 1 ▾`, `Aa`, `Skupienie`, `Słuchaj`, `Menu`), brak krzykliwych banerów, zakładki `Przekład / Oryginał / Głębia / Osobiście` |
| **Treść J 1** | Wersja `0.1.0` (wersety 1–5) | Pełny rozdział z `BCC_Ewangelia_Jana_01_v0.4.0.md`: **51 wersetów**, **7 śródtytułów perykop**, **przypis `[1]`** (*Chrystus (gr. Christos) — Namaszczony.*) bez ingerencji w brzmienie przekładu, z zachowaniem warstw studyjnych (`originalLayer`, `studyNotes`, `variants`, `reflections`) i historii `v0.1.0` |
| **Motywy i kontrast WCAG AA** | Standardowy motyw jasny | 3 zestrojone motywy (`Jasny` `#F7F4ED`, `Sepia` `#EFE7D8`, `Ciemny` `#141513` bez migotania przy przełączeniu) o zmierzonym kontraście ≥ 4.5:1 |

---

## 2. Macierz odbioru i wyniki weryfikacji

| Obszar | Status | Zweryfikowany dowód |
|---|---|---|
| **Spójność danych i brzmienia (`v0.4.0`)** | **PASS** | `node scripts/bcc/validate-bcc.mjs` (`ok: true`) + test `BCC Data v0.4.0 & Workflow Gate`: dokładnie 51 wersetów, 7 perykop, przypis `[1]`, zachowane warstwy studyjne, status `draft`. |
| **Routing, nagłówki i bezpieczeństwo** | **PASS** | 9 tras HTML (`/biblia-christian-culture/`, `/jana/`, `/jana/1/`, `/jana/1/tekst/`, `/metodologia/`, `/postepy/`, `/historia-zmian/`, `/wspolpraca/`, `/zglos-uwage/`), `_redirects`, `_headers` (`X-Robots-Tag: noindex, nofollow`), brak wycieku Mission Control. |
| **Audyt Playwright (5 viewportów + A11y + LCP)** | **PASS** | `scripts/bcc-platform.test.mjs`: zrzuty i brak poziomego overflow (`scrollWidth <= innerWidth`), `0` błędów konsoli i sieci przy **`1440×900`**, **`1920×1080`**, **`390×844`**, **`360×800`** oraz **`320×568`** (`prefers-reduced-motion: reduce`), dotyk `≥ 44×44 px`, motyw `Ciemny` (`#141513`), panel `Aa`, `Tryb skupienia`, wszystkie 4 warstwy i `Menu`. Zmierzone lokalne **LCP**: `hero_1440 = 296 ms`, `reader_1440 = 168 ms`. |
| **Eksporty + W3C EPUBCheck v5.4.0 + Fixture** | **PASS** | 14 plików `v0.4.0` (PDF A5/A4, EPUB 3, TXT, `manifest.json` z SHA-256) zgodne co do 51 wersetów, 7 perykop (`h3.pericope` bez wymuszonych wersalików w PDF) i przypisu `[1]`. Wszystkie 4 oficjalne pliki `.epub` oraz syntetyczna księga `tests/bcc-export-fixture.test.mjs` przeszły **W3C EPUBCheck v5.4.0** z wynikiem **`0 fatals / 0 errors / 0 warnings`**. |
| **Odsłuch WWW (Web Speech API)** | **PASS** | Zaimplementowany w `biblia-christian-culture/js/bcc-reader.js` (zero autoplay, start od wybranego wersetu, podświetlanie aktywnego wersetu, wybór głosu PL, tempo, pauza/stop, fallback do ElevenReader/TXT). |
| **Odsłuch ElevenReader (Android / iOS)** | **BLOCKED (weryfikacja ręczna na urządzeniach)** | Wdrożono uczciwy modal udostępniania EPUB (Web Share API) + kopiowania `/jana/1/tekst/` („Paste a link”). Osobisty test na fizycznym telefonie Android i iOS pozostaje `BLOCKED` po stronie sprzętu. |
| **Analityka GA4, CC-ONE i prywatność** | **PASS** | Abutment `cc-analytics.js?v=20261026_1`, `cc-core.js?v=20261128_ccone1` (`data-cc-one="1"`), `cc-identity-core.js?v=20261128_ccone1`. Modlitwa i notatki bez paywalla i bez wysyłania treści prywatnych do GA4. |
| **Testy całego repozytorium** | **PASS (z jawną uwagą bazową `origin/main`)** | `bcc-platform` + `bcc-export-fixture`: **5/5 PASS**; `test:guardian`: **0 naruszeń** (284 HTML, 146 JS); `test:mobile-premium`: **25/25 PASS**; `ga-internal-traffic` + `cc-release-files`: **14/14 PASS**; `test:cc-regression`: **941/942 PASS, 0 FAIL (1 skipped)**. W `test:cc-one`: **50/51 PASS** — **0 dryfów w plikach BCC**; 1 błąd pochodzi z 6 istniejących wcześniej dryfów `?v=` w 5 niepowiązanych plikach na `origin/main` (`dobrze-ze-jestes/index.html`, `organizer/index.html`, `sklep/en/index.html`, `jak-sie-narobic-i-nie-zarobic.html`, `en/how-to-work-hard-and-still-earn-nothing.html`), których celowo nie modyfikowano w tym PR. |

---

## 3. Lista zmienionych obszarów (`origin/main..HEAD`)

- `_headers`, `_redirects` — reguły `noindex, nofollow` i czysty routing podglądu BCC.
- `biblia-christian-culture/NOTICE`, `manifest.webmanifest`, `sw.js`, `assets/fonts/*` — lokalne fonty SIL OFL 1.1 (19 plików WOFF2 + CSS), PWA offline bez cache’owania API/auth.
- `biblia-christian-culture/css/bcc.css`, `biblia-christian-culture/js/bcc-reader.js` — kierunek wizualny 2.0 (`Światło w ciszy`), 3 motywy, panel `Aa`, fokus, 4 warstwy, Web Speech, modal ElevenReader, notatki lokalne.
- `biblia-christian-culture/**/index.html` (9 stron HTML) oraz `biblia-christian-culture/exports/*` (14 plików `v0.4.0` + `manifest.json`).
- `data/bcc/books.json`, `sources.json`, `changelog.json`, `chapters/JHN/001.json`, `data/bcc/promo/*` — kanoniczne dane `v0.4.0` (51 wersetów, 7 perykop, przypis `[1]`) oraz pakiety promocyjne `v0.1.0` i `v0.4.0`.
- `scripts/bcc/*` (`schema.mjs`, `validate-bcc.mjs`, `export-bcc.mjs`, `generate-promo-pack.mjs`, `build-bcc.mjs`), `scripts/bcc-platform.test.mjs`, `tests/bcc-export-fixture.test.mjs`.
- `services/cc-one/app-registry.js` — rejestracja modułu BCC w `CC_ONE_MODULES`.
- `docs/bcc/AUDIT_AND_ARCHITECTURE.md`, `docs/bcc/HANDOFF_L0.md`.

---

## 4. Jak dodać kolejny rozdział lub księgę

1. Utwórz lub zaktualizuj kanoniczny plik JSON rozdziału w `data/bcc/chapters/<BOOK_ID>/<NNN>.json`.
2. Dopisz wpis w `data/bcc/changelog.json`.
3. Zweryfikuj dane i przebuduj artefakty:
   ```powershell
   node scripts/bcc/validate-bcc.mjs
   node scripts/bcc/export-bcc.mjs
   node scripts/bcc/generate-promo-pack.mjs
   node scripts/bcc/build-bcc.mjs
   node --test scripts/bcc-platform.test.mjs tests/bcc-export-fixture.test.mjs
   ```

---

## 5. Uczciwe luki / blokery oraz decyzje L0 przed merge do `main`

1. **Test fizyczny ElevenReader (Android / iOS):** `BLOCKED` po stronie sprzętu (brak fizycznego urządzenia z aplikacją ElevenReader w automatyzacji — działa modal eksportu EPUB + kopiowania czystego tekstu `/jana/1/tekst/`).
2. **Pre-existing `?v=` drift w `origin/main`:** 5 niepowiązanych plików w głównym repozytorium ma rozbieżności wersji skryptów sprzed tego PR (nie ruszane, żeby utrzymać czysty zakres zmian).
3. **Decyzje L0 przed publikacją na `main`:**
   - Akceptacja kierunku wizualnego 2.0 (`Światło w ciszy`) na podglądzie `feat-bcc-platform.polskieradio.pages.dev`.
   - Zatwierdzenie lub wskazanie recenzenta dla pełnego rozdziału `Jana 1 (v0.4.0)` i przejście workflow `draft → in_review → editor_approved → published`.
   - Wybór ostatecznej podstawy tekstualnej w `data/bcc/sources.json`, docelowej licencji oraz reguł patronatu.
   - Świadome zdjęcie `noindex` i wykonanie osobnego merge na `main` po zielonym świetle L0.
