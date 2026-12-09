# BIBLIA CHRISTIAN CULTURE (BCC) — RAPORT ODBIORCZY I HANDOFF L0

- **Gałąź robocza:** `feat/bcc-platform` (bazuje na `origin/main` `5deeffc5`)
- **Worktree:** `C:\Users\czark\Christian_Culture_Projekty\polskieradio-bcc-platform`
- **Podgląd Cloudflare Pages (nieprodukcyjny, `noindex, nofollow`):** `https://feat-bcc-platform.polskieradio.pages.dev/biblia-christian-culture/`
- **Koszty dodatkowe:** **0 zł (ZERO COST)** — wykorzystano lokalne fonty SIL OFL 1.1 (`Literata`, `Inter`, `Noto Serif`, `Noto Serif Hebrew`), Playwright Chromium, Node/sharp, OpenJDK 21 + W3C EPUBCheck v5.4.0 oraz istniejącą infrastrukturę CC-ONE.

---

## 1. Macierz odbioru (Sekcja 11)

| Obszar | Status | Zweryfikowany dowód |
|---|---|---|
| **Routing i brak regresji** | **PASS** | `/biblia-christian-culture/`, `/jana/`, `/jana/1/`, `/jana/1/tekst/`, `/metodologia/`, `/postepy/`, `/historia-zmian/`, `/wspolpraca/`, `/zglos-uwage/`, reguły w `_redirects` i `_headers` (`noindex, nofollow`). Nieopublikowane rozdziały J 2–21 nie mają pustych stron HTML. |
| **Widok (1440px, 390px, 320px, A11y)** | **PASS** | Test Playwright `scripts/bcc-platform.test.mjs`: `0` błędów konsoli, `0` błędów sieci, `scrollWidth <= innerWidth` przy `1440×900`, `390×844` i `320×568` (w tym `reduced-motion`), wszystkie kontrolki `≥ 44×44 px`, działają motywy `Jasny`/`Sepia`/`Ciemny`, wszystkie 4 warstwy (`Przekład`, `Oryginał`, `Głębia`, `Osobiście`), obsługa klawiaturą (`Enter`) i `Tryb skupienia`. |
| **Spójność tekstu (Jedno źródło)** | **PASS** | Dane w `data/bcc/chapters/JHN/001.json` (wersety 1–5) porównane automatycznie ze stroną WWW, czystym HTML `/tekst/`, plikami TXT oraz wyodrębnionym tekstem PDF (`pdf-parse`). Brak wycieku wersetów 6–51. |
| **Eksporty + EPUBCheck + Fixture** | **PASS** | Wszystkie 14 eksportów z `biblia-christian-culture/exports/manifest.json` mają zgodny rozmiar i SHA-256. W3C **EPUBCheck v5.4.0** zwrócił **PASS** (0 błędów) dla wszystkich 4 oficjalnych plików EPUB 3.0 oraz dla syntetycznej 2-rozdziałowej księgi testowej z polskimi znakami, greką politoniczną i hebrajskim RTL (`tests/bcc-export-fixture.test.mjs`). |
| **Odsłuch WWW (Web Speech API)** | **PASS** | Zaimplementowany w `js/bcc-reader.js` (zero autoplay, start od wybranego wersetu, podświetlanie aktywnego wersetu, wybór głosu PL, tempo, pauza/stop, fallback do ElevenReader/TXT przy braku głosu). |
| **Odsłuch ElevenReader (Android / iOS / WWW)** | **BLOCKED (weryfikacja ręczna na urządzeniach)** | Dokumentacja `elevenreader.io` / `elevenlabs.io/docs` potwierdza brak publicznego custom URI deep-linku; wdrożono uczciwy modal udostępniania EPUB (Web Share API) + kopiowania `/jana/1/tekst/` („Paste a link”). Osobisty test na fizycznym Androidzie i iOS pozostaje `BLOCKED` po stronie sprzętu. |
| **Misja i prywatność** | **PASS** | Sekcja „Pomóż nieść Słowo dalej” pod rozdziałem i na stronach księgi/projektu; patronat rozdziału/księgi/projektu z wyraźnym statusem lokalnej deklaracji (zero wpływu na tekst, zero statusu fundacji tam gdzie go brak), `/wspieramto?campaign=bcc_launch&book=JHN&chapter=1&edition=bcc-pl` bez PII w URL, modlitwa dostępna bez logowania i zgody wymuszonej wyłącznie przy opcjonalnym przypomnieniu lokalnym, zero paywalla. |
| **Integracje CC-ONE i PWA/Offline** | **PASS** | Rejestracja w `services/cc-one/app-registry.js` (`CC_ONE_MODULES`), integracja `CCIdentity` i `CCAnalyticsMC`, dyskretne menu `Więcej CC`, Service Worker `biblia-christian-culture/sw.js` (wyklucza `/api/*`, autoryzację i formularz uwag). |
| **Analityka GA4** | **PASS** | Zdarzenia `bcc_chapter_view`, `bcc_export`, `bcc_listen_click`, `bcc_share`, `bcc_patronage_click`, `bcc_support_click` sprawdzone szpiegiem w Playwright: brak duplikatów, brak prywatnych notatek/intencji modlitewnych, brak fałszywego `bcc_donation_confirmed` po kliknięciu. |
| **Bezpieczeństwo i testy repozytorium** | **PASS (z uwagą bazową)** | `bcc-platform` + `bcc-export-fixture`: **5/5 PASS**; `test:guardian`: **0 naruszeń**; `test:mobile-premium`: **25/25 PASS**; `ga-internal-traffic` + `cc-release-files`: **14/14 PASS**; `test:cc-regression`: **941/942 PASS, 0 FAIL (1 skipped)**. W `test:cc-one` zaliczono **50/51** (0 dryfu w plikach BCC; 1 błąd bazowy pochodzi z 5 istniejących wcześniej plików na `origin/main` poza zakresem tego PR). |

---

## 2. Jak dodać kolejny rozdział lub księgę
1. Utwórz lub zaktualizuj kanoniczny plik JSON rozdziału w `data/bcc/chapters/<BOOK_ID>/<NNN>.json` (np. `001.json` dla J 1 — uzupełniając `verses`, `originalLayer`, `studyNotes`, `variants`, `reflections` oraz zachowując `coverage: "partial"`, jeśli `verses.length < expectedVerseCount`).
2. Dopisz wpis w `data/bcc/changelog.json` (poprzednie brzmienie, nowe brzmienie, powód, autor/recenzent).
3. Zweryfikuj model danych i spójność:
   ```powershell
   node scripts/bcc/validate-bcc.mjs
   ```
4. Przebuduj eksporty atomowe (PDF A5/A4, EPUB 3 z EPUBCheck, TXT i `manifest.json`), pakiet promocyjny i statyczne strony WWW:
   ```powershell
   node scripts/bcc/export-bcc.mjs
   node scripts/bcc/generate-promo-pack.mjs
   node scripts/bcc/build-bcc.mjs
   ```
5. Uruchom testy:
   ```powershell
   node --test scripts/bcc-platform.test.mjs tests/bcc-export-fixture.test.mjs
   ```

## 3. Publikacja kontrolowana (po decyzji L0) i Rollback
- **Promocja `draft` → `published`:** wymaga najpierw przejścia przez `in_review` → `editor_approved` → `published` w JSON rozdziału, uzupełnienia obiektu `approval: { "approvedBy": "Cezary Rogowski (L0)", "approvedAt": "YYYY-MM-DD" }` oraz ustawienia `reviewStatus: "verified"` (lub jawnego `allowUnreviewedPublication: true`). Dopiero wtedy `build-bcc.mjs` przełączy `<meta name="robots">` na `index, follow`, a po osobnym kroku L0 można usunąć `X-Robots-Tag: noindex, nofollow` z `_headers` oraz dopisać opublikowane rozdziały do sitemap/wyszukiwarki CC.
- **Plan wycofania (Rollback):**
  1. Wycofanie konkretnego rozdziału w danych: przywrócenie poprzedniego `revision` z historii Git + ustawienie `status: "in_review"` i ponowne uruchomienie `build-bcc.mjs` i `export-bcc.mjs`.
  2. Wycofanie całej gałęzi/PR: `git revert <commit_merge>` na `main`, budowa czystego `.pages-release` (`node scripts/build-pages-release.mjs`) i ponowne wdrożenie `wrangler pages deploy` na `main`.

## 4. Decyzje otwarte wymagające akceptacji L0 przed publikacją na `main`
1. Wybór ostatecznej podstawy tekstualnej (`data/bcc/sources.json`: np. SBLGNT / WLC-OSHB / Textus Receptus) oraz akceptacja treści atrybucji w `biblia-christian-culture/NOTICE`.
2. Zatwierdzenie treści pierwszego fragmentu Ewangelii Jana 1:1–5 oraz wskazanie niezależnych recenzentów.
3. Ustalenie docelowej licencji przekładu i materiałów studyjnych BCC.
4. Zatwierdzenie reguł patronatu (wielość vs wyłączność patronów na rozdział/księgę) oraz weryfikacja docelowych linków wsparcia.
5. Zgoda na merge PR na `main` i zdjęcie `noindex` po zakończeniu etapu podglądu roboczego.
