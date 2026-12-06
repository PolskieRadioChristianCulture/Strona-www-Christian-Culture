# CC Guardian 360 — Raport Audytu Ekosystemu Christian Culture
**Sygnatura wykonania:** `2026-12-05T23-05-45-126Z`  
**Tryb:** Diagnostyka Zero-QA (Read-Only)  
**Stan:** P0: **2** | P1: **2** | P2: **0** | P3: **0** | Łącznie prób: **36**

---

## 1. Wykryte Incydenty i Obserwacje

| Priorytet | Serwis / Moduł | Ekran | Kategoria | Obserwacja / Diagnoza |
|---|---|---|---|---|
| **P0** | Transmisja TV LIVE Master | mobile | scan | page.goto: Timeout 35000ms exceeded. Call log: [2m  - navigating to "https://polskieradio.cc/master", waiting until "domcontentloaded"[22m  |
| **P0** | Transmisja TV LIVE Master | tablet | scan | page.goto: net::ERR_INTERNET_DISCONNECTED at https://polskieradio.cc/master Call log: [2m  - navigating to "https://polskieradio.cc/master", waiting until "domcontentloaded"[22m  |
| **P1** | Portal Główny Christian Culture | mobile | visual-collision | Odtwarzacz wideo zasłonięty przez element: <video> |
| **P1** | Portal Główny Christian Culture | tablet | visual-collision | Odtwarzacz wideo zasłonięty przez element: <video> |

---

## 2. Pokrycie i Wydajność Serwisów

- **Portal Główny Christian Culture** [mobile]: HTTP 200, DOM: **15810 ms**, Błędy JS: **0**, Zrzut: `screenshots/Portal-G-wny-Christian-Culture-mobile.png`
- **Portal Główny Christian Culture** [tablet]: HTTP 200, DOM: **7301 ms**, Błędy JS: **0**, Zrzut: `screenshots/Portal-G-wny-Christian-Culture-tablet.png`
- **Portal Główny Christian Culture** [desktop]: HTTP 200, DOM: **4716 ms**, Błędy JS: **0**, Zrzut: `screenshots/Portal-G-wny-Christian-Culture-desktop.png`
- **Portal cclite.pl (Aplikacja Lekka)** [mobile]: HTTP 200, DOM: **862 ms**, Błędy JS: **0**, Zrzut: `screenshots/Portal-cclite-pl-Aplikacja-Lekka--mobile.png`
- **Portal cclite.pl (Aplikacja Lekka)** [tablet]: HTTP 200, DOM: **613 ms**, Błędy JS: **0**, Zrzut: `screenshots/Portal-cclite-pl-Aplikacja-Lekka--tablet.png`
- **Portal cclite.pl (Aplikacja Lekka)** [desktop]: HTTP 200, DOM: **746 ms**, Błędy JS: **0**, Zrzut: `screenshots/Portal-cclite-pl-Aplikacja-Lekka--desktop.png`
- **Portal Społecznościowy LUMINA** [mobile]: HTTP 200, DOM: **1644 ms**, Błędy JS: **0**, Zrzut: `screenshots/Portal-Spo-eczno-ciowy-LUMINA-mobile.png`
- **Portal Społecznościowy LUMINA** [tablet]: HTTP 200, DOM: **1496 ms**, Błędy JS: **0**, Zrzut: `screenshots/Portal-Spo-eczno-ciowy-LUMINA-tablet.png`
- **Portal Społecznościowy LUMINA** [desktop]: HTTP 200, DOM: **1576 ms**, Błędy JS: **0**, Zrzut: `screenshots/Portal-Spo-eczno-ciowy-LUMINA-desktop.png`
- **Tablica Społeczności LUMINA** [mobile]: HTTP 200, DOM: **3324 ms**, Błędy JS: **0**, Zrzut: `screenshots/Tablica-Spo-eczno-ci-LUMINA-mobile.png`
- **Tablica Społeczności LUMINA** [tablet]: HTTP 200, DOM: **1645 ms**, Błędy JS: **0**, Zrzut: `screenshots/Tablica-Spo-eczno-ci-LUMINA-tablet.png`
- **Tablica Społeczności LUMINA** [desktop]: HTTP 200, DOM: **1968 ms**, Błędy JS: **0**, Zrzut: `screenshots/Tablica-Spo-eczno-ci-LUMINA-desktop.png`
- **Komunikator LUMI MESS** [mobile]: HTTP 200, DOM: **1013 ms**, Błędy JS: **0**, Zrzut: `screenshots/Komunikator-LUMI-MESS-mobile.png`
- **Komunikator LUMI MESS** [tablet]: HTTP 200, DOM: **976 ms**, Błędy JS: **0**, Zrzut: `screenshots/Komunikator-LUMI-MESS-tablet.png`
- **Komunikator LUMI MESS** [desktop]: HTTP 200, DOM: **1272 ms**, Błędy JS: **0**, Zrzut: `screenshots/Komunikator-LUMI-MESS-desktop.png`
- **Transmisja TV LIVE Master** [mobile]: HTTP brak, DOM: **brak ms**, Błędy JS: **0**, Zrzut: `brak`
- **Transmisja TV LIVE Master** [tablet]: HTTP brak, DOM: **brak ms**, Błędy JS: **0**, Zrzut: `brak`
- **Transmisja TV LIVE Master** [desktop]: HTTP 200, DOM: **2793 ms**, Błędy JS: **0**, Zrzut: `screenshots/Transmisja-TV-LIVE-Master-desktop.png`
- **Player Audio 24/7** [mobile]: HTTP 200, DOM: **5180 ms**, Błędy JS: **0**, Zrzut: `screenshots/Player-Audio-24-7-mobile.png`
- **Player Audio 24/7** [tablet]: HTTP 200, DOM: **1720 ms**, Błędy JS: **0**, Zrzut: `screenshots/Player-Audio-24-7-tablet.png`
- **Player Audio 24/7** [desktop]: HTTP 200, DOM: **958 ms**, Błędy JS: **0**, Zrzut: `screenshots/Player-Audio-24-7-desktop.png`
- **Akademia Biblijna** [mobile]: HTTP 200, DOM: **1175 ms**, Błędy JS: **0**, Zrzut: `screenshots/Akademia-Biblijna-mobile.png`
- **Akademia Biblijna** [tablet]: HTTP 200, DOM: **1288 ms**, Błędy JS: **0**, Zrzut: `screenshots/Akademia-Biblijna-tablet.png`
- **Akademia Biblijna** [desktop]: HTTP 200, DOM: **1113 ms**, Błędy JS: **0**, Zrzut: `screenshots/Akademia-Biblijna-desktop.png`
- **Kurs Codzienny Z Biblią za Pan Brat** [mobile]: HTTP 200, DOM: **1015 ms**, Błędy JS: **0**, Zrzut: `screenshots/Kurs-Codzienny-Z-Bibli-za-Pan-Brat-mobile.png`
- **Kurs Codzienny Z Biblią za Pan Brat** [tablet]: HTTP 200, DOM: **1028 ms**, Błędy JS: **0**, Zrzut: `screenshots/Kurs-Codzienny-Z-Bibli-za-Pan-Brat-tablet.png`
- **Kurs Codzienny Z Biblią za Pan Brat** [desktop]: HTTP 200, DOM: **972 ms**, Błędy JS: **0**, Zrzut: `screenshots/Kurs-Codzienny-Z-Bibli-za-Pan-Brat-desktop.png`
- **Interlinearna MojaBiblia** [mobile]: HTTP 200, DOM: **1321 ms**, Błędy JS: **0**, Zrzut: `screenshots/Interlinearna-MojaBiblia-mobile.png`
- **Interlinearna MojaBiblia** [tablet]: HTTP 200, DOM: **839 ms**, Błędy JS: **0**, Zrzut: `screenshots/Interlinearna-MojaBiblia-tablet.png`
- **Interlinearna MojaBiblia** [desktop]: HTTP 200, DOM: **685 ms**, Błędy JS: **0**, Zrzut: `screenshots/Interlinearna-MojaBiblia-desktop.png`
- **Kino Chrześcijańskie VOD** [mobile]: HTTP 200, DOM: **520 ms**, Błędy JS: **0**, Zrzut: `screenshots/Kino-Chrze-cija-skie-VOD-mobile.png`
- **Kino Chrześcijańskie VOD** [tablet]: HTTP 200, DOM: **792 ms**, Błędy JS: **0**, Zrzut: `screenshots/Kino-Chrze-cija-skie-VOD-tablet.png`
- **Kino Chrześcijańskie VOD** [desktop]: HTTP 200, DOM: **546 ms**, Błędy JS: **0**, Zrzut: `screenshots/Kino-Chrze-cija-skie-VOD-desktop.png`
- **Kalendarz Misyjny ccMC** [mobile]: HTTP 200, DOM: **351 ms**, Błędy JS: **0**, Zrzut: `screenshots/Kalendarz-Misyjny-ccMC-mobile.png`
- **Kalendarz Misyjny ccMC** [tablet]: HTTP 200, DOM: **329 ms**, Błędy JS: **0**, Zrzut: `screenshots/Kalendarz-Misyjny-ccMC-tablet.png`
- **Kalendarz Misyjny ccMC** [desktop]: HTTP 200, DOM: **313 ms**, Błędy JS: **0**, Zrzut: `screenshots/Kalendarz-Misyjny-ccMC-desktop.png`

---

## 3. Wytyczne Strategiczne i Następne Kroki

1. **Weryfikacja P0/P1:** Wszelkie incydenty krytyczne wymagają natychmiastowej naprawy w repozytorium roboczym.
2. **Standard Zero-QA:** Uruchomić pełną baterię testów regresji (`npm.cmd run test:guardian`, `test:mobile-premium`, `test:cc-regression`) po każdej zmianie.
3. **Archiwizacja i Pamięć JOMA:** Wyniki skanu są automatycznie rejestrowane w `JOMA_HANDOFFS.md` oraz dostępne w `reports/2026-12-05T23-05-45-126Z/`.
