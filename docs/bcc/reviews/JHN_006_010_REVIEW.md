# Raport Translatorski i Audyt Konstytucyjny — J 6–10 (`data/bcc/chapters/JHN/006..010.json`)

**Zakres:** Ewangelia według św. Jana, rozdziały 6–10 (`266` wersetów: J 6 = 71, J 7 = 53, J 8 = 59, J 9 = 41, J 10 = 42; łącznie J 1–10 = `479` wersetów)  
**Wersja w repozytorium:** `v0.4.2` (`status: "published"`, `allowUnreviewedPublication: true`, `reviewStatus: "pending"`, `sourceEditionId: "sblgnt"`)  
**Podstawa normatywna:** `docs/bcc/BCC_TRANSLATION_CONSTITUTION.md` (v1.0) oraz decyzje L0 `BCC-DEC-002..008`  
**Data:** 2026-12-10  

---

## 1. Status Ogólny Partii J 6–10 — `GREEN / YELLOW (opublikowane decyzją L0 `BCC-DEC-006`, do niezależnej recenzji ludzkiej)`

- **Warstwa II (Oryginał):** `100%` pokrycia dla wszystkich `266` wersetów J 6–10 z lokalnych zweryfikowanych danych `data/bible/JHN_06..10.json` (`sblgnt-morphology` + `STEPBible-Data`, CC BY 4.0).
- **Walidacja:** `node scripts/bcc/validate-bcc.mjs` = `ok: true` (`10` rozdziałów, `479` wersetów).

---

## 2. Główne Warianty i Miejsca `YELLOW` do Przeglądu Redakcyjnego

1. **J 6,50–58 — Czasowniki `ἐσθίω` („jeść”, w. 50–53) vs `τρώγω` („spożywać/gryźć”, w. 54–58):** Udokumentowano w `studyNotes`.
2. **J 6,69 — Wyznanie Piotra (`ὁ χριστὸς ὁ ἅγιος τοῦ θεοῦ τοῦ ζῶντος` vs `ὁ ἅγιος τοῦ θεοῦ` P75/א/B):** Udokumentowano w `fn.1` oraz `variants`.
3. **J 7,8 — `οὐκ ἀναβαίνω` („nie idę”, P66/P75/א) vs `οὔπω` („jeszcze nie idę”, B/W/TR):** Zachowano trudniejszą lekcję z naszego tekstu źródłowego z przypisem `fn.1`.
4. **J 7,39 — `οὔπω γὰρ ἦν πνεῦμα [ἅγιον]`:** Zachowano z przypisem `fn.2`.
5. **J 7,53–8,11 — Perykopa o kobiecie pochwyconej na cudzołóstwie (`[[...]]` w SBLGNT):** Zachowano pełną numerację kanoniczną `7:53` i `8:1–11` z jawnym oznaczeniem świadectw rękopiśmiennych (`P66, P75, א, B, W` vs tradycja większościowa) w `JHN 7 fn.3` i `JHN 8 fn.1`.
6. **J 8,58–59 — Absolutne `ἐγώ εἰμι` (`γενέσθαι` vs `εἰμί`) oraz końcowa klauzula w. 59 (`διελθὼν διὰ μέσου αὐτῶν`):** Udokumentowano w `studyNotes` i `variants`.
7. **J 9,35 — `τὸν υἱὸν τοῦ ἀνθρώπου` („Syn Człowieczy”, P66/P75/א/B) vs „Syn Boży” (A/TR):** Udokumentowano w `variants`.
8. **J 10,29 — `ὃ δέδωκέν μοι πάντων μεῖζόν ἐστιν` (rodzaj nijaki, SBLGNT) vs `ὅς... μείζων` (męski, P75/A):** Udokumentowano w `fn.1` i `variants`.
