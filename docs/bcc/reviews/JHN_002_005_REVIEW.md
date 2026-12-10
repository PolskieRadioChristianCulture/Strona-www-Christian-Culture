# Raport Translatorski i Audyt Konstytucyjny — J 2–5 (`data/bcc/chapters/JHN/002..005.json`)

**Zakres:** Ewangelia według św. Jana, rozdziały 2–5 (`162` wersety: J 2 = 25, J 3 = 36, J 4 = 54, J 5 = 47)  
**Wersja robocza w repozytorium:** `v0.4.1` (`status: "draft"`, `reviewStatus: "pending"`, `sourceEditionId: "sblgnt"`)  
**Podstawa normatywna:** `docs/bcc/BCC_TRANSLATION_CONSTITUTION.md` (v1.0) oraz decyzje L0 `BCC-DEC-002..006`  
**Data:** 2026-12-10  
**Audytor pomocniczy:** Antigravity (kontrola AI — nie zastępuje niezależnej recenzji ludzkiej wg pkt 25)

---

## 1. Status Ogólny Partii J 2–5 — `GREEN / YELLOW (do decyzji L0 przed publikacją)`

- **Warstwa II (Oryginał):** `100%` pokrycia dla wszystkich `162` wersetów J 2–5 (oraz uzupełniono brakujące `46` wersetów w J 1 do `51/51`) z lokalnych zweryfikowanych danych `data/bible/JHN_01..05.json` (`sblgnt-morphology` v2020.1 + `STEPBible-Data`, CC BY 4.0).
- **Walidacja:** `node scripts/bcc/validate-bcc.mjs` = `ok: true` (`5` rozdziałów, `213` wersetów łącznie w J 1–5).

---

## 2. Główne Miejsca `YELLOW` i Warianty Tekstualne do Przeglądu L0 (pkt 21)

1. **J 2,4 — Idiom `τί ἐμοὶ καὶ σοί, γύναι;` (`Co Mnie i tobie, Niewiasto?`)**
   - Zachowano wierną dosłowność obrazu i szacunek tytułu „Niewiasto” (zbieżne z J 19,26) z przypisem `[1]` wyjaśniającym idiom semicki. Alternatywa bardziej opisowa: *„Czego oczekujesz ode Mnie, Niewiasto?”* (ryzyko spłaszczenia dystansu mesjańskiego).
2. **J 2,16 — Powtórzenie `οἶκον τοῦ πατρός μου οἶκον ἐμπορίου`**
   - Zachowano kontrast powtórzenia: *„domu Mojego Ojca”* / *„domu handlu”* (pkt 9 Konstytucji).
3. **J 2,23–24 — Gra słów na czasowniku `πιστεύω` (`uwierzyli` vs `nie powierzał siebie samego`)**
   - Oddano kontrast bez zacierania znaczenia: w w. 23 *„wielu uwierzyło w Jego imię”*, w w. 24 *„Sam Jezus nie powierzał siebie samego im”*.
4. **J 3,3 i 3,7 — `γεννηθῇ ἄνωθεν` (`narodzi się z wysoka`)**
   - Wybrano *„z wysoka”* (co łączy w. 3 z w. 31 `ὁ ἄνωθεν ἐρχόμενος` = „Ten, który przychodzi z wysoka”) z przypisem `[1]` o drugim znaczeniu greckim „na nowo”. Alternatywa: *„narodzi się na nowo”* lub *„z góry”*.
5. **J 3,8 — `τὸ πνεῦμα ὅπου θέλει πνεῖ` (`Wiatr wieje...`)**
   - W przekładzie utrzymano obraz naturalny (*„Wiatr wieje... zrodzony z Ducha”*) z przypisem `[2]` wskazującym na jedność słów `πνεῦμα / πνεῖ` w grece.
6. **J 3,13 — Wariant końcowy `ὁ ὢν ἐν τῷ οὐρανῷ` (`który jest w niebie`)**
   - Obecny w tekście tradycyjnym/TR (oraz źródle interlinearnym), pominięty w najstarszych świadectwach aleksandryjskich (SBLGNT bez tej frazy). Udokumentowane jawnie w `variants` oraz przypisie `[3]` do ostatecznej decyzji L0, czy fraza ma zostać w tekście głównym, czy w przypisie.
7. **J 4,6.11–14 — Rozróżnienie `πηγή` (`źródło`) vs `φρέαρ` (`studnia`)**
   - Konsekwentnie zachowane zgodnie z oryginałem (w. 6 i 14 „źródło”, w. 11–12 „studnia”).
8. **J 4,42 — Wariant `ὁ χριστός` (`Chrystus` przy `Zbawicielu świata`)**
   - Udokumentowano w `variants` różnicę między świadectwami aleksandryjskimi (SBLGNT: *„Zbawca świata”*) a bizantyjskimi (*„Zbawca świata, Chrystus”*).
9. **J 5,4 — Wiersz o zstępującym aniele przy Betesdzie (`ἄγγελος γὰρ κατὰ καιρόν...`)**
   - Tekst oddano bez dopisku „Pański” (zgodnie z greckim `ἄγγελος`), zachowując tradycyjną numerację 47 wersetów (`books.json`), z wyraźnym przypisem `[1]` i wpisem `variants` o nieobecności w. 3b–4 w najstarszych świadectwach (P66, P75, א, B, SBLGNT).
10. **J 5,39 — `ἐραυνᾶτε τὰς γραφάς` (`Badacie Pisma` vs `Badajcie Pisma`)**
    - Przyjęto tryb oznajmujący (*„Badacie Pisma, ponieważ sądzicie...”*), zgodnie z opozycją wobec w. 40 (*„a nie chcecie przyjść do Mnie”*).

---

## 3. Decyzja L0 (Czarka)

Zatwierdzono do publikacji seryjnej dnia **2026-12-10** zgodnie z `BCC-DEC-006` (`status: "published"`, `allowUnreviewedPublication: true`, `reviewStatus: "pending"`, etykieta pkt 25 Konstytucji: *„Wersja robocza, bez niezależnej recenzji”*). Miejsca `YELLOW` pozostają udokumentowane w Warstwie III (`Głębia`) do niezależnej recenzji ludzkiej.
