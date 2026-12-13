# Raport Translatorski i Audyt Konstytucyjny — 1 J 1–5 (`data/bcc/chapters/1JN/001..005.json`)

**Zakres:** Pierwszy List Jana, rozdziały 1–5 (`105` wersetów: 1 J 1 = 10, 1 J 2 = 29, 1 J 3 = 24, 1 J 4 = 21, 1 J 5 = 21 — 100% księgi)  
**Wersja w repozytorium:** `v0.2.0` (`status: "published"`, `allowUnreviewedPublication: true`, `reviewStatus: "pending"`, `sourceEditionId: "sblgnt"`, `decisionId: "BCC-DEC-009"`)  
**Podstawa normatywna:** `docs/bcc/BCC_TRANSLATION_CONSTITUTION.md` (v1.0) oraz decyzje L0 `BCC-DEC-002..009`  
**Data:** 2026-12-13  
**Audytor pomocniczy:** Antigravity (kontrola AI — nie zastępuje niezależnej recenzji ludzkiej wg pkt 25 Konstytucji)

---

## 1. Status Ogólny Księgi 1 J 1–5 — `GREEN / YELLOW (opublikowane decyzją L0 BCC-DEC-009, do niezależnej recenzji ludzkiej)`

- **Warstwa I (Przekład):** `105/105` wersetów zweryfikowanych werset po wersecie z oficjalnym tekstem krytycznym **SBLGNT** (`morphgnt/sblgnt`). Wdrożono 4 poprawki `RED` w polszczyźnie (`1 J 2,22–23`; `3,20`; `4,2`; `4,15–16`).
- **Warstwa II (Oryginał):** `100%` pokrycia (`105/105` wersetów) z czystego korpusu **SBLGNT** (z transliteracją akademicką i czysto polską glosą wyrazową) — **oczyszczone** z domieszek Textus Receptus obecnych w lokalnych plikach porównawczych `data/bible/1JN_01..05.json` (w szczególności bez Comma Johanneum w Warstwie II dla 1 J 5,7–8).
- **Warstwa III (Głębia) i Przypisy:** `21` przypisów tekstualnych/leksykalnych w Warstwie I, `19` udokumentowanych wariantów SBLGNT vs TR/UBG oraz `20` opracowań leksykalno-egzegetycznych.
- **Warstwa IV (Osobiście):** `5` odrębnych rozważań z pytaniami i modlitwą (wyraźnie oddzielonych od tekstu natchnionego wg pkt 15).
- **Walidacja:** `node scripts/bcc/validate-bcc.mjs` z zaostrzonym `schema.mjs` (wymagającym 100% `originalLayer` dla opublikowanych rozdziałów).

---

## 2. Zastosowane Poprawki `RED` (wersja `0.1.0` → `0.2.0`, decyzja `BCC-DEC-009`)

1. **1 J 2,22–23 (`ἀρνέομαι` + biernik osoby):** Zmieniono *„zaprzecza Ojcu i Synowi”* / *„zaprzecza Synowi”* (w polszczyźnie brzmiące jak polemika ze słowami) na **„wypiera się Ojca i Syna”** / **„wypiera się Syna”** (spójnie z J 13,38 BCC: *„wyprzesz”*).
2. **1 J 3,20 (podwójne `ὅτι`):** Przywrócono spójnik logiczny łączący w. 19 z w. 20: **„ponieważ jeśli nasze serce nas oskarża, to Bóg jest większy od naszego serca i wie wszystko”** (z przypisem `[4]` o konstrukcji `ὅτι ἐὰν ... ὅτι`).
3. **1 J 4,2 (`ἐν σαρκὶ ἐληλυθότα`):** Usunięto zgrzyt podwójnego *„który... który”* — nowe brzmienie: **„każdy duch, który wyznaje Jezusa Chrystusa przybyłego w ciele, jest z Boga”** (z przypisem `[1]` podającym alternatywę *„że Jezus Chrystus przyszedł w ciele”*).
4. **1 J 4,15 (składnia polska):** Poprawiono urwany anakolut (*„Kto wyzna..., Bóg trwa w nim”*) na poprawne i naturalne: **„Kto wyzna, że Jezus jest Synem Boga, w tym trwa Bóg, a on w Bogu.”**
5. **1 J 4,16 (rekcja polska + `ἐν ἡμῖν`):** Poprawiono błąd rekcji (*„poznaliśmy i pokładamy ufność w miłości”*) na: **„I my poznaliśmy miłość, którą Bóg ma wobec nas, i pokładamy w niej ufność.”** (z omówieniem `ἐν ἡμῖν` w Warstwie III).

---

## 3. Kluczowe Warianty Tekstualne SBLGNT vs TR/UBG (udokumentowane w Warstwach I i III)

1. **1 J 1,4:** `ἡ χαρὰ ἡμῶν` (*„nasza radość”*, SBLGNT, א, B, L) vs `ὑμῖν ... ὑμῶν` (*„wam... wasza”*, TR/UBG).
2. **1 J 1,7:** `Ἰησοῦ τοῦ υἱοῦ αὐτοῦ` (SBLGNT, א, B, C) vs `Ἰησοῦ Χριστοῦ` (TR/UBG).
3. **1 J 2,7:** `Ἀγαπητοί` (*„Umiłowani”*) bez powtórzonego `ἀπ᾽ ἀρχῆς` (SBLGNT) vs `Ἀδελφοί` (*„Bracia”*) + drugie `ἀπ᾽ ἀρχῆς` (TR/UBG).
4. **1 J 2,13–14:** Zdanie *„Napisałem wam, dzieci, ponieważ poznaliście Ojca”* w aoryście `ἔγραψα` na początku w. 14 (SBLGNT) vs czas teraźniejszy `γράφω` na końcu w. 13 (TR/UBG).
5. **1 J 2,20:** `οἴδατε πάντες` (*„wszyscy wiecie”*, SBLGNT, א, B, Ψ) vs `οἴδατε πάντα` (*„wiecie wszystko”*, TR/UBG).
6. **1 J 2,23:** Druga połowa wersetu (*„Kto wyznaje Syna, ma także Ojca”*) obecna w SBLGNT (א, A, B, C, P).
7. **1 J 2,27:** `τὸ αὐτοῦ χρῖσμα` + rozkazownik `μένετε` (*„trwajcie”*, SBLGNT) vs `αὐτό` + `μενεῖτε` (TR/UBG).
8. **1 J 3,1:** `καὶ ἐσμέν` (*„— i nimi jesteśmy!”*, SBLGNT, א, A, B, C, P; brak w TR/UBG).
9. **1 J 3,5; 3,13–14; 3,18–19:** Krótsze lekcje SBLGNT (bez `ἡμῶν` w 3,5, bez `Καὶ/μου` w 3,13, bez `τὸν ἀδελφόν` w 3,14b, bez `μου` w 3,18; w 3,19 czas przyszły `γνωσόμεθα` i l. poj. `καρδίαν`).
10. **1 J 4,3:** Krótka lekcja `ὃ μὴ ὁμολογεῖ τὸν Ἰησοῦν` (A, B, SBLGNT) vs dłuższa harmonizacja TR/UBG i patrystyczne `λύει`.
11. **1 J 4,19–20:** Brak `αὐτόν` w w. 19 oraz zdanie twierdzące `οὐ δύναται` w w. 20 (SBLGNT) vs `αὐτόν` i pytanie `πῶς δύναται;` (TR/UBG).
12. **1 J 5,2; 5,6; 5,13; 5,21:** `ποιῶμεν` (5,2), brak dopisku `καὶ πνεύματος` (5,6), krótsze zakończenie w. 13 oraz brak końcowego `ἀμήν` (5,21) w SBLGNT.
13. **1 J 5,7–8 (Comma Johanneum):** Zachowano tekst starożytnych kodeksów greckich i SBLGNT (*„Trzej bowiem są świadkami: Duch, woda i krew, a ci trzej świadczą zgodnie”*) z pełnym, spokojnym przypisem `[2]` i notą w Warstwie III opisującą pochodzenie formuły łacińskiej/TR bez polemiki wyznaniowej.
14. **1 J 5,18:** `ὁ γεννηθεὶς ἐκ τοῦ θεοῦ τηρεῖ αὐτόν` (*„Ten, który został zrodzony z Boga, strzeże go”*, A*, B, SBLGNT) vs `τηρεῖ ἑαυτόν` (*„zachowuje samego siebie”*, TR/UBG).

---

## 4. Kwestie `YELLOW` pozostawione do ewentualnego przeglądu przy recenzji ludzkiej (pkt 25)

- **Rejestr `ἀγαπάω`:** W 1 Liście Jana zachowano konsekwentnie uroczyste **„miłować”** (34×), podczas gdy w Ewangelii Jana BCC pojawia się także bliższe mowie codziennej **„kochać”** (34×). Oba odpowiedniki są zgodne z `data/bcc/BCC_LEXICON.json`.
- **Spójność z prologiem J 1:** W 1 J 1,2 pozostawiono tradycyjne *„u Ojca”* dla `πρὸς τὸν πατέρα` (w J 1,1–2 BCC: *„z Bogiem”*), w 1 J 4,12 *„Nikt nigdy nie widział Boga”* (w J 1,18: *„Boga nikt nigdy nie widział”*) — oba miejsca omówiono w Warstwie III.
- **Zdrobnienie `τεκνία` vs `παιδία`:** Oba zwroty oddano jako *„dzieci”* (w J 13,33 `τεκνία` = *„Dzieci drogie”*); odnotowano w Warstwie III.
- **Słownictwo tradycyjne vs obrazowe:** `σκάνδαλον` (*„zgorszenie”* vs *„powód do potknięcia”*, 2,10), `ἀλαζονεία τοῦ βίου` (*„pycha życia”*, 2,16), `ἔξω βάλλει` (*„usuwa lęk”* vs *„wyrzuca lęk”*, 4,18) — objaśnione w Warstwie III.
