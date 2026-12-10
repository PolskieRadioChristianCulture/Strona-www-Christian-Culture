# BCC_CHANGELOG — Historia Zmian Biblii Christian Culture

Kanoniczny dziennik maszynowy: [`data/bcc/changelog.json`](../../data/bcc/changelog.json).

- **2026-12-10 (`v0.4.1` — J 1–5 + „Zaproponuj swoją wersję”):** Uzupełniono Warstwę II w J 1 dla wszystkich `51` wersetów z SBLGNT/STEPBible (`data/bible/JHN_01.json`), wyrównano notatkę J 1,5 oraz dodano wymagane przypisy/warianty (J 1,14; 1,18; 1,28; 1,42). Przetłumaczono z oryginału greckiego **J 2–5** (`162` wersety; łącznie `5` rozdziałów, `213` wersetów w `draft`, raport `JHN_002_005_REVIEW.md`). Rozbudowano `build-bcc.mjs` pod wielorozdziałowy czytnik `/jana/1..5/` oraz dodano w `#bccVerseMenu` opcję **„Zaproponuj swoją wersję”** dla zalogowanych użytkowników (`CCIdentity` + moderacja L0 + twarde oddzielenie od tekstu BCC).
- **2026-12-10 (`docs/bcc/BCC_ROADMAP.md`):** Zapisano 7-fazowy harmonogram optymalizacji tłumaczenia całych 66 ksiąg (`JHN 2–21` → `PSA` → `MAT/MRK/LUK` → `REV` → `ISA` → reszta NT → reszta ST) i zaktualizowano cel partii roboczej automatu `07:00` (10–25 rozdziałów/dzień po zatwierdzeniu podstaw tekstualnych przez L0).
- **2026-12-10 (`docs/bcc` v1.0):** Zapisano Konstytucję Translatorską BCC v1.0 (`BCC_TRANSLATION_CONSTITUTION.md`), przewodnik stylistyczny (`BCC_STYLE_GUIDE.md`), politykę tekstualną (`BCC_TEXTUAL_POLICY.md`), rejestr decyzji (`BCC_DECISIONS.md`), strukturę recenzji (`reviews/`) oraz Centralny Słownik Translatorski (`data/bcc/BCC_LEXICON.json`) z 19 pojęciami priorytetowymi.
- **2026-12-09 (`v0.4.0`):** Włączono pełny roboczy rozdział Ewangelii Jana 1 (51 wersetów, 7 perykop, przypis `[1]`, 4 warstwy) oraz kierunek wizualny *Światło w ciszy* (`draft`, `reviewStatus: pending`, `noindex`).
- **2026-12-09 (`v0.1.0`):** Utworzono prototyp platformy BCC i wersję roboczą J 1,1–5.
