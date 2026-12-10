# BCC_DECISIONS — Rejestr Decyzji Redakcyjnych L0 (Czarek)

## Rozstrzygnięte i Oczekujące Decyzje L0

| ID | Temat decyzji | Zakres | Rozstrzygnięcie / Kandydaci | Status | Data |
|---|---|---|---|---|---|
| `BCC-DEC-001` | Zatwierdzenie Konstytucji Translatorskiej BCC v1.0 | Całość projektu (66 ksiąg) | Wersja 1.0 z 10.12.2026 | `accepted_by_L0_submission` | 2026-12-10 |
| `BCC-DEC-002` | Wybór podstawy tekstualnej ST (`sourceEditionId`) | Stary Testament | **WLC / OSHB (`wlc-oshb`)** z porównaniem LXX/Qumran; lokalne źródła zweryfikowane w `data/bible/*.json` (`oshb-morphology` CC BY 4.0) | `approved_l0` | 2026-12-10 |
| `BCC-DEC-003` | Wybór podstawy tekstualnej NT (`sourceEditionId`) | Nowy Testament | **SBLGNT (`sblgnt`)** + **STEPBible Data** (`stepbible-data`), z notowaniem wariantów Textus Receptus w Głębi; lokalne źródła zweryfikowane w `data/bible/*.json` (`sblgnt-morphology` CC BY 4.0) | `approved_l0` | 2026-12-10 |
| `BCC-DEC-004` | Zapis tetragramu `JHWH` | ST i cytaty w NT | **`PAN`** dla JHWH w ST (zgodne ze standardem z J 1) | `approved_l0` | 2026-12-10 |
| `BCC-DEC-005` | Standard wielkich liter (Bóg, Syn, Duch Święty, zaimki) oraz kierunek leksykalny J 1 | Całość (66 ksiąg) | Zastosować wzorzec z J 1 (`v0.4.0`: wielkie litery przy Bogu i Chrystusie, dopełniacz relacyjny `Baranek Boga` / `Syn Boga` / `dzieci Boga`, `zanurzać` dla `βαπτίζω`) | `approved_l0` | 2026-12-10 |
| `BCC-DEC-006` | Tryb publikacji rozdziałów po akceptacji L0 | Całość (66 ksiąg) | Publikacja seryjna/partiami po akceptacji L0 (`editor_approved -> published`) z jawną etykietą z pkt 25 Konstytucji: *„Wersja robocza, bez niezależnej recenzji”* | `approved_l0` | 2026-12-10 |
| `BCC-DEC-007` | Docelowa licencja publiczna przekładu BCC | Eksporty WWW/PDF/EPUB/TXT | CC BY-NC-SA / CC BY-ND / własna licencja misyjna | `pending_l0` | 2026-12-10 |
| `BCC-DEC-008` | Czysty interfejs publiczny bez etykiet roboczych/technicznych | Publiczne strony `/biblia-christian-culture/` | Zgodnie z poleceniem L0 z 10.12.2026 komunikaty typu *„Wersja v0.4.1 · Wersja robocza, bez niezależnej recenzji”* nie są eksponowane w publicznym UI (status pozostaje wyłącznie w danych kanonicznych `data/bcc/` i dokumentacji redakcyjnej `docs/bcc/`) | `approved_l0` | 2026-12-10 |
