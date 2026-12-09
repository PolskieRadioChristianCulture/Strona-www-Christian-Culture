# Audyt repozytorium i architektura platformy Biblia Christian Culture (BCC)

- **Data audytu:** 2026-12-09
- **Gałąź robocza:** `feat/bcc-platform` (od `origin/main` `5deeffc5`)
- **Worktree:** `C:\Users\czark\Christian_Culture_Projekty\polskieradio-bcc-platform`
- **Cel kanoniczny:** `https://polskieradio.cc/biblia-christian-culture/`

## 1. Hosting, routing i proces wdrożenia (zweryfikowane)
- **Hosting produkcyjny:** Cloudflare Pages (`polskieradio`), wdrażane wyłącznie po zbudowaniu katalogu `.pages-release` przez `node scripts/build-pages-release.mjs` i publikacji przez `wrangler pages deploy` (`scripts/cc-release-branch-guard.mjs` pilnuje, by na produkcję nie wysłać przypadkowej gałęzi roboczej).
- **Bezpieczeństwo plików statycznych:** `scripts/cc-release-files.mjs` automatycznie wyklucza z `.pages-release` katalogi `docs/`, `scripts/`, `services/`, `tests/`, `migrations/`, `scratch/`, `kolejka-publikacji/` oraz rozszerzenia `.md`, `.mjs`, `.ps1`, `.sql`, `.map`. Publiczne zasoby statyczne pod `/biblia-christian-culture/`, `data/bcc/*.json` oraz plik `/biblia-christian-culture/NOTICE` przechodzą przez kontrakt wydania.
- **Routing i nagłówki:** Cloudflare Pages obsługuje czyste adresy + `_redirects` (przekierowania slash/non-slash i kanonikalizacja), `_headers` (polityka cache, `X-Robots-Tag`, CORS/CSP), a `_worker.js` obsługuje dynamiczne API `/api/*`.
- **Ochrona kanałów LIVE:** 6 produkcyjnych kanałów LIVE (`cctv24-worship.html`, `cctv24-worship-live.html`, `stream-scene.html`, `cctv24.html`, `snadaniowa-live-worship.html`, `zapolske-live.html`) jest bezwzględnie zamrożonych (READ-ONLY) i weryfikowanych przez `test:cc-one` i `test:guardian`.

## 2. Kontrakty integracyjne CC-ONE (wykryte, bez zgadywania)
- **Rdzeń i rejestr:** `services/cc-one/app-registry.js` (`CC_ONE_SERVICES`, `CC_ONE_MODULES`) oraz `/js/cc-core.js?v=20261128_ccone1` (wymagany atrybut `data-cc-one="1"` i dokładne parametry `?v=` pilnowane przez `scripts/cc-one-sync-versions.mjs --check`).
- **Tożsamość Lumina:** `/js/cc-identity-core.js?v=20261128_ccone1` (`window.CCIdentity`, sesja weryfikowana przez `/api/auth/me`, wylogowanie w wielu kartach z zachowaniem anonimowych preferencji motywu i języka). Prywatne notatki i zakładki czytelników niezalogowanych pozostają w `localStorage`; brak nowej bazy tożsamości.
- **Analityka GA4:** Standardowy fragment `G-Y4EFTVBPE3` (z flagą `cc_team` / `in_mcr` / `obsstudio`) sklejony bez spacji z `<script src="/js/cc-analytics.js?v=20261026_1" defer></script>` (`scripts/ga-internal-traffic.test.mjs`). Zdarzenia wysyłane przez `window.ccTrack`, z poszanowaniem zgody i bez PII/intencji modlitewnych.
- **Usługi ekosystemu:** `/wspieramto` (obsługuje `lang=pl|en`, otwiera istniejący model wsparcia i kanały `Patronite`, `Zrzutka.pl`, `Revolut`, `BLIK`), `/wspieraj`, `/wyszukiwarka` (indeks przez `szukaj/catalog.json` == `data/cc-search-index.json` wyłącznie dla treści `published` po akceptacji L0!), `/mess` (Lumi Messenger), `/sba`, `/ai/aplikacja`, `/organizer`, `/audiobible`, `/player`, `/biblia-audio`.

## 3. Odsłuch i ElevenReader (weryfikacja dokumentacji 2026-12-09)
- Na podstawie oficjalnej dokumentacji `elevenreader.io` oraz `elevenlabs.io/docs`:
  - Aplikacja konsumencka ElevenReader (Android, iOS, WWW `https://elevenreader.io`) obsługuje import plików `.epub`, `.pdf`, `.txt`, `.docx`, `.html`, `.md` oraz opcję **„Paste a link”** do wczytania adresu URL strony WWW (dlatego udostępniamy czysty endpoint HTML `/biblia-christian-culture/jana/1/tekst/`).
  - Publiczna dokumentacja nie udostępnia udokumentowanego publicznego schematu URI / deep-linku wymuszającego automatyczny import EPUB lub URL z zewnętrznej strony WWW. Dlatego integracja używa uczciwego modalu: Web Share API (udostępnienie pliku EPUB lub adresu URL na telefonie), kopiowanie adresu czystego tekstu, pobieranie `.epub`/`.txt`, otwarcie `https://elevenreader.io` i instrukcja dla Android/iOS/WWW.
- Wbudowany odsłuch korzysta z `window.speechSynthesis` (wyłącznie po akcji użytkownika, zero autoplay), z wyborem głosu polskiego, regulacją tempa, startem od wybranego wersetu, podświetleniem aktywnego wersetu i czytelnym fallbackiem do ElevenReader/TXT przy braku wsparcia.

## 4. Narzędzia ZERO COST i bramki jakości
- **PDF (A5 czytelniczy / A4 do druku):** Playwright Chromium `page.pdf()` z osadzonymi lokalnymi fontami SIL OFL 1.1 (`Literata`, `Inter`, `Noto Serif`, `Noto Serif Hebrew`) oraz weryfikacja wyodrębnionego tekstu przez `pdf-parse`.
- **EPUB 3.0 reflowable:** Generator Node z nieskompresowanym wpisem `mimetype` na początku archiwum ZIP, `nav.xhtml`, `package.opf` (`dc:language=pl`), responsywnym CSS i walidacją przez W3C EPUBCheck (`OpenJDK 21`).
- **Ochrona przed przedwczesną publikacją:** Wszystkie wygenerowane strony na gałęzi roboczej `feat/bcc-platform` posiadają `<meta name="robots" content="noindex, nofollow" />` oraz nagłówek HTTP `X-Robots-Tag: noindex, nofollow`. Brak wpisów draftowych w publicznych sitemapach i publicznej wyszukiwarce do czasu jawnego zatwierdzenia L0.

## 5. Decyzje otwarte wymagające akceptacji L0 (przed mergem na `main`)
1. Ostateczny wybór wydania podstawy tekstualnej (`WLC/OSHB`, `SBLGNT`, `LXX`, `Textus Receptus`) i potwierdzenie ich statusu atrybucji w `sources.json`.
2. Zatwierdzenie tekstu roboczego Ewangelii według Jana 1:1–5 oraz włączenie niezależnej recenzji językowej/polonistycznej.
3. Ostateczna licencja publiczna przekładu BCC i treści studyjnych.
4. Zatwierdzenie zasad i wyłączności/wielości patronatu finansowego oraz zweryfikowanych docelowych linków płatności.
5. Zgoda na publikację na produkcji (`main`, `index, follow`, dopisanie do sitemap i wyszukiwarki).
