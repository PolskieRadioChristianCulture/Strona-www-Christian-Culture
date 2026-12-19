# BCC_ROADMAP — Kolejność i Optymalizacja Tłumaczenia Biblii Christian Culture (66 ksiąg)

**Zatwierdzona przez L0 kolejność priorytetowa:** 10 grudnia 2026 r.  
**Zakres docelowy:** 66 ksiąg, 1 189 rozdziałów, 31 102 wersety (`data/bcc/books.json`)  
**Zasada naczelna:** Maksymalizacja tempa przygotowywania warstw roboczych (`draft / in_review`) przy 100% wierności Konstytucji BCC v1.0 — bez fabrykowania źródeł i bez automatycznej publikacji bez zatwierdzenia L0 (`editor_approved`).

---

## Kolejność 7 Faz Pracy

| Faza | Zakres ksiąg | Kody w `books.json` | Ksiąg | Rozdziałów | Wersetów | Status bieżący |
|---|---|---|---:|---:|---:|---|
| **Faza 1** | Ewangelia według Jana (rozdz. 1–21) | `JHN` | 1 | 21 *(21 opublikowanych)* | 879 | **Ukończona i opublikowana (`v0.5.0`, `BCC-DEC-006`)** |
| **Faza 2** | Księga Psalmów | `PSA` | 1 | 150 *(72 opublikowanych / 78 do zrobienia)* | 2 461 *(1 081 opublikowanych)* | **Księgi I i II Psałterza (Ps 1–72) ukończone i opublikowane (`v0.8.0`, `BCC-DEC-010/011`, 100% WLC/OSHB bez luk Ketiv/Qere); dalej: Księga III (`PSA 73–89`)** |
| **Faza 3** | Reszta Ewangelii (Mateusz, Marek, Łukasz) | `MAT`, `MRK`, `LUK` | 3 | 68 | 2 900 | Oczekuje (`BCC-DEC-003` zatwierdzone) |
| **Faza 4** | Apokalipsa św. Jana | `REV` | 1 | 22 | 404 | Oczekuje |
| **Faza 5** | Księga Izajasza | `ISA` | 1 | 66 | 1 292 | Oczekuje |
| **Faza 6** | Reszta Nowego Testamentu | `ACT`, `ROM`–`JUD` | 22 | 149 *(5 opublikowanych: `1JN 1–5`)* | 3 774 *(105 opublikowanych)* | `1JN 1–5` ukończone (`v0.2.0`, `BCC-DEC-009`); pozostałe 21 ksiąg oczekuje |
| **Faza 7** | Reszta Starego Testamentu | `GEN`–`EST`, `JOB`, `PRO`–`SNG`, `JER`–`MAL` | 37 | 713 | 19 392 | Oczekuje |
| **RAZEM** | **Całe Pismo Święte** | **66 ksiąg** | **66** | **1 189** | **31 102** | **98 opublikowanych rozdziałów (2 065 wersetów: `JHN 1–21` + `1JN 1–5` + `PSA 1–72`) / 0 nieopublikowanych szkiców** |

*(Podsumowanie cząstkowe: Nowy Testament = Fazy 1, 3, 4, 6 → 27 ksiąg, 260 rozdziałów, 7 957 wersetów. Stary Testament = Fazy 2, 5, 7 → 39 ksiąg, 929 rozdziałów, 23 145 wersetów.)*

---

## Tryb Pracy Wsadowej i Publikacji

1. **Warunek konieczny startu każdej fazy (pkt 5.3 Konstytucji):** zatwierdzenie podstawy tekstualnej (`BCC-DEC-002` dla ST i `BCC-DEC-003` dla NT) oraz lokalne podpięcie zweryfikowanych plików oryginału w otwartej licencji (bez generowania tekstu biblijnego z pamięci modelu).
2. **Maksymalna partia robocza:** automat codzienny (`07:00 Europe/Warsaw`) oraz sesje aktywne przygotowują kolejne nieopracowane rozdziały w ścisłej kolejności Faz 1 → 7 w seriach do **10–25 rozdziałów** (zależnie od długości rozdziałów i limitów okna), zapisując je jako `draft` / `in_review` (`noindex`) wraz ze zbiorczym raportem `YELLOW` dla L0.
3. **Publikacja księga po księdze lub partiami:** po decyzji L0 (`editor_approved`) automat lub agent publikuje zatwierdzone rozdziały (`published`), generuje aktualne eksporty PDF/EPUB3/TXT i odbudowuje witrynę `/biblia-christian-culture/` (w tym, za wyraźną zgodą L0 z pkt 25, w trybie *„Wersja robocza, bez niezależnej recenzji”*).
