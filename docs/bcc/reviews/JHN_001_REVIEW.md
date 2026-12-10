# Raport Translatorski i Audyt Konstytucyjny — J 1 (`data/bcc/chapters/JHN/001.json`)

**Zakres:** Ewangelia według św. Jana, rozdział 1 (wersety 1–51)  
**Wersja robocza w repozytorium:** `v0.4.0` (`status: "draft"`, `reviewStatus: "pending"`)  
**Podstawa normatywna:** `docs/bcc/BCC_TRANSLATION_CONSTITUTION.md` (v1.0, 2026-12-10)  
**Data audytu:** 2026-12-10  
**Audytor pomocniczy:** Antigravity (kontrola AI — nie zastępuje niezależnej recenzji ludzkiej wg pkt 25)

---

## 1. Status Ogólny Rozdziału — `BLOCKED / YELLOW` (nie do publikacji bez decyzji L0)

| Kryterium | Status | Obserwacja z `data/bcc/chapters/JHN/001.json` i `data/bcc/sources.json` |
|---|---|---|
| **Podstawa tekstualna (pkt 5.2–5.3)** | **BLOCKED** | `sourceEditionId: null`, `approval: null`. Wszystkie kandydackie bazy NT (`sblgnt`, `textus-receptus`, `lxx-qumran`, `stepbible-data`) mają status `pending_l0` (`BCC-DEC-002`). |
| **Kompletność Warstwy II — Oryginał (pkt 15)** | **BLOCKED** | `originalLayer` obejmuje wyłącznie J 1,1–5 (`verificationStatus: "do weryfikacji"`). Wersety J 1,6–51 (46 wersetów) mają puste `sourceRefs: []`. |
| **Spójność Warstwy I i Warstwy III** | **RED / do poprawy** | W J 1,5 tekst polski brzmi „nie przemogła”, natomiast notatka `study.katalambano` nadal cytuje wcześniejsze brzmienie „nie przezwyciężyła”. |
| **Separacja 4 warstw (pkt 15)** | **GREEN** | Tekst przekładu nie zawiera dopisków komentarza; `refl.JHN.1.1-5` ma jawny nagłówek `Rozważanie osobiste (odrębne od tekstu natchnionego)`. |
| **Niezależna recenzja (pkt 25)** | **BLOCKED** | `reviewStatus: "pending"`. |

---

## 2. Wykryte Problemy i Wątpliwości wg Systemu Pkt 20 (`RED` / `YELLOW` / `BLOCKED`)

### A. Pozycje `RED` i braki konstytucyjne (wymagają naprawy w Warstwie II–III przed przejściem do `in_review`)

1. **J 1,5 vs `study.katalambano` (`RED` — rozbieżność redakcyjna):**
   - **Propozycja BCC w w. 5:** *„I światłość świeci w ciemności, a ciemność jej nie przemogła.”*
   - **Notatka `study.katalambano`:** *„(w w. 5 w przekładzie roboczym oddano wymiar triumfu światła: „nie przezwyciężyła”)”*.
   - **Zalecenie:** Ujednolicić notatkę studyjną z aktualnym brzmieniem w. 5 lub rozstrzygnąć pomiędzy „nie przemogła” a „nie przezwyciężyła”.

2. **J 1,14 — brak wymaganego przez Konstytucję przypisu o przybytku (`YELLOW / brak formalny` wg pkt 17):**
   - **Propozycja BCC w w. 14:** *„I Słowo stało się ciałem. I zamieszkało pośród nas.”*
   - **Brak:** Konstytucja BCC pkt 17 dla Jana 1,14 wymaga wprost: *„W przypisie wyjaśnij możliwe nawiązanie do przybytku”*. W `footnotes` obecnie jest tylko przypis `fn.1` do J 1,41.

3. **J 1,18 — brak udokumentowanych wariantów tekstualnych i przypisu do „przy sercu Ojca” (`BLOCKED / brak formalny` wg pkt 6.1 i 17):**
   - **Propozycja BCC w w. 18:** *„Boga nikt nigdy nie widział. Jedyny Bóg, który jest przy sercu Ojca — On właśnie dał Go poznać.”*
   - **Brak:** Konstytucja BCC pkt 17 dla Jana 1,18 wymaga: *„Obowiązkowo udokumentuj warianty tekstualne oraz obrazowy charakter wyrażenia «przy sercu Ojca»”* (por. pkt 6.1: `κόλπος` — pierś / łono / zanadrze; „serce” jest odpowiednikiem obrazowym, nie anatomicznym). Ani `variants`, ani `footnotes` nie zawierają jeszcze tych wpisów.

4. **Pokrycie Warstw II–IV dla wersetów J 1,6–51 (`BLOCKED` wg pkt 5.3 i 15):**
   - Dla J 1,6–51 nie dołączono zweryfikowanych wpisów w `originalLayer`, `variants` ani `studyNotes` (m.in. ważnych wariantów rękopiśmiennych w J 1,28 i J 1,42). Dopóki L0 nie wskaże wydania podstawowego (`BCC-DEC-002`) i nie zostanie podpięte źródło greckie o potwierdzonej licencji, wersetów J 1,6–51 nie wolno oznaczać jako zweryfikowanych z oryginału.

---

### B. Pozycje `YELLOW` — Raporty Translatorskie do Decyzji L0 (pkt 21)

#### 1. **Odniesienie:** J 1,12; 1,29; 1,34; 1,36; 1,49; 1,51 — Konstrukcje dopełniaczowe (`dzieci Boga`, `Baranek Boga`, `Synem Boga`, `aniołów Boga`)
- **Tekst źródłowy:** *Do weryfikacji w wybranym wydaniu NT (pkt 5.2, `BCC-DEC-002`).*
- **Propozycja BCC (v0.4.0):**
  - w. 12: *„by stali się dziećmi Boga”*
  - w. 29, 36: *„Oto Baranek Boga”*
  - w. 34, 49: *„Synem Boga”*
  - w. 51: *„aniołów Boga”*
- **Analiza i wierność relacyjna:** Zgodne z kierunkiem preferencji językowych BCC (pkt 10.1 i 17), podkreślającym osobową relację i przynależność.
- **Alternatywy:** Formy przymiotnikowe utrwalone w polskiej tradycji („dzieci Boże”, „Baranek Boży”, „Syn Boży”, „aniołowie Boży”).
- **Status:** **YELLOW**
- **Decyzja L0:** oczekuje (`BCC-DEC-003`)

#### 2. **Odniesienie:** J 1,14 — Wyrażenie „Jedynego od Ojca”
- **Tekst źródłowy:** *Do weryfikacji w wybranym wydaniu NT (`BCC-DEC-002`).*
- **Propozycja BCC (v0.4.0):** *„Oglądaliśmy Jego chwałę — chwałę Jedynego od Ojca, pełnego łaski i prawdy.”*
- **Analiza:** Oddanie greckiego terminu tradycyjnie tłumaczonego jako „Jednorodzony” formą „Jedyny” akcentuje wyjątkowość i niepowtarzalność relacji z Ojcem.
- **Alternatywy:** „Jednorodzonego od Ojca”.
- **Ryzyko interpretacyjne:** Czytelnik szukający chrystologicznego rozróżnienia między jedynym w rodzaju Synem a „dziećmi Boga” z w. 12 może potrzebować objaśnienia w Warstwie III.
- **Status:** **YELLOW**
- **Decyzja L0:** oczekuje (do wpisania w `BCC_LEXICON.json`)

#### 3. **Odniesienie:** J 1,19 — Termin „Judejczycy”
- **Tekst źródłowy:** *Do weryfikacji w wybranym wydaniu NT (`BCC-DEC-002`).*
- **Propozycja BCC (v0.4.0):** *„gdy Judejczycy z Jerozolimy wysłali do niego kapłanów i lewitów”*
- **Analiza:** Przekład oddaje historyczno-geograficzny i religijno-władczy sens w Ewangelii Jana („Judejczycy” z ośrodka jerozolimskiego), unikając anachronizmu etniczno-polemicznego.
- **Alternatywy:** „Żydzi z Jerozolimy”.
- **Status:** **YELLOW**
- **Decyzja L0:** oczekuje

#### 4. **Odniesienie:** J 1,25; 1,26; 1,28; 1,31; 1,33 — Czasownik `βαπτίζω` („zanurzać”)
- **Tekst źródłowy:** *Do weryfikacji w wybranym wydaniu NT (`BCC-DEC-002`); por. lemat `βαπτίζω` w `data/bcc/BCC_LEXICON.json`.*
- **Propozycja BCC (v0.4.0):** konsekwentnie *„zanurzasz”, „zanurzam w wodzie”, „zanurzał”, „zanurzać w wodzie”, „zanurza w Duchu Świętym”*.
- **Analiza (pkt 8.2):** Oddanie „zanurzać” przywraca konkretność obrazu (szczególnie w zestawieniu z „w wodzie” i „w Duchu Świętym”), ale Konstytucja przypomina o utrwalonym znaczeniu obrzędowym słowa „chrzcić” i nakazuje unikać zmian podyktowanych wyłącznie doktryną.
- **Alternatywy:** „chrzcisz / chrzczę / chrzcić”.
- **Status:** **YELLOW**
- **Decyzja L0:** oczekuje (`BCC-DEC-004`)

#### 5. **Odniesienie:** J 1,29 — Czasownik przy „grzech świata” („usuwa”)
- **Tekst źródłowy:** *Do weryfikacji w wybranym wydaniu NT (`BCC-DEC-002`).*
- **Propozycja BCC (v0.4.0):** *„Oto Baranek Boga, Ten, który usuwa grzech świata!”*
- **Analiza:** Zgodnie ze wzorcem z pkt 17 zachowano liczbę pojedynczą („grzech”, nie „grzechy”) oraz konkretność działania Chrystusa („usuwa”).
- **Alternatywy:** „gładzi grzech świata” / „bierze na siebie i usuwa grzech świata” (z ostrożnością wobec rozbudowy jednego czasownika na dwa).
- **Status:** **YELLOW**
- **Decyzja L0:** oczekuje (wstępnie zbieżne ze wzorcem pkt 17)

#### 6. **Odniesienie:** J 1,39 — „pozostali z Nim tego dnia”
- **Tekst źródłowy:** *Do weryfikacji w wybranym wydaniu NT (`BCC-DEC-002`).*
- **Propozycja BCC (v0.4.0):** *„I pozostali z Nim tego dnia. Była około godziny dziesiątej.”*
- **Analiza relacyjna (pkt 6.2):** Wprost odpowiada wskazaniu Konstytucji (pkt 6.2), wybierając osobowe „z Nim” przy zachowaniu informacji o miejscu („gdzie mieszka”) i czasie („tego dnia”).
- **Alternatywy:** „pozostali u Niego tego dnia”.
- **Status:** **GREEN / YELLOW (do potwierdzenia przez L0)**
- **Decyzja L0:** oczekuje

#### 7. **Odniesienie:** Kwestie ogólne z `BCC_DECISIONS.md` obecne w J 1
- **Zapis wielkich liter dla zaimków osobowych Boga i Chrystusa** (w v0.4.0 w J 1 konsekwentnie stosowane: *Niego, Nim, Jego, Mną, Mu, Go*) — wymaga zatwierdzenia jako jednolity standard (`BCC-DEC-006`).
- **Tłumaczenie `κύριος` w cytacie z Izajasza (J 1,23: „drogę Pana”)** — w J 1,23 występuje w liczbie pojedynczej jako „Pana”; spójność z zapisem JHWH w ST wymaga decyzji (`BCC-DEC-005`).

---

## 3. Lista Kontrolna Pkt 19 (dla J 1 `v0.4.0`)

- Czy źródło zostało rzeczywiście zweryfikowane? **NIE** (`pending_l0`, `originalLayer` tylko dla w. 1–5 z `verificationStatus: "do weryfikacji"`, brak w. 6–51) → **BLOKADA PUBLIKACJI**.
- Czy wszystkie dodatkowe interpretacje znajdują się poza przekładem? **TAK** (warstwa `reflections` oddzielona).
- Czy uniknięto dopisywania treści nieobecnych w oryginale (pkt 6.3)? **TAK** w warstwie przekładu J 1,1–51; w w. 1–18 wymaga jeszcze uzupełnienia wymaganych przez pkt 17 przypisów (J 1,14 przybytek; J 1,18 `κόλπος` + wariant tekstualny) i wyrównania J 1,5 z `study.katalambano`.
- Czy tekst brzmi naturalnie przy czytaniu na głos (pkt 12.1)? **TAK** (propozycja robocza v0.4.0 zachowuje czysty, spokojny rytm zdań; końcowa kontrola nastąpi po weryfikacji źródeł).

---

## 4. Rekomendowany Następny Krok dla Redaktora L0 (Czarka)

1. Zatwierdzić w `docs/bcc/BCC_DECISIONS.md` oraz `data/bcc/sources.json`:
   - `BCC-DEC-002` (wybór podstawy tekstualnej NT z legalnym, zweryfikowanym źródłem dla J 1,1–51),
   - `BCC-DEC-003` (`Baranek Boga` / `Syn Boga` / `dzieci Boga`),
   - `BCC-DEC-004` (`zanurzać` vs `chrzcić`),
   - `BCC-DEC-006` (standard wielkich liter w zaimkach).
2. Po uzyskaniu zweryfikowanego tekstu greckiego NT o potwierdzonej licencji: uzupełnić `originalLayer`, `variants` oraz brakujące przypisy do J 1,14 i J 1,18 i naprawić rozbieżność w `study.katalambano` (J 1,5), przed przekazaniem rozdziału do niezależnej recenzji ludzkiej (pkt 25).
