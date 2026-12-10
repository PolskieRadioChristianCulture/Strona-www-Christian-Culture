# BCC_TEXTUAL_POLICY — Zasady Krytyki Tekstualnej i Źródeł

**Podstawa:** Konstytucja Translatorska BCC v1.0 (pkt 4, 5, 14, 26) oraz `data/bcc/sources.json`.

## 1. Języki Źródłowe i Zakazy
- Przekład powstaje **wyłącznie bezpośrednio** z hebrajskiego biblijnego, aramejskiego biblijnego i greki koine.
- Zakaz przeredagowywania istniejących polskich lub angielskich przekładów jako tekstu bazowego (służą jedynie do porównań i wykrywania pułapek interpretacyjnych).
- Zakaz fabrykowania wariantów rękopiśmiennych, analiz morfologicznych, lematów i numerów Stronga. Przy braku zweryfikowanego źródła status pracy = `BLOCKED`.

## 2. Kandydackie Podstawy Tekstualne (wg `data/bcc/sources.json`)
- **Stary Testament:** WLC / OSHB (hebrajski i aramejski), z porównaniem do LXX, zwojów znad Morza Martwego i Pięcioksięgu Samarytańskiego.
- **Nowy Testament:** SBLGNT / Nestle-Aland / UBS (tekst krytyczny), z porównaniem do Textus Receptus i tekstu bizantyjskiego.
- Każda zmiana lub odstępstwo od zatwierdzonej przez L0 podstawy wymaga uzasadnienia i wpisu w `BCC_DECISIONS.md`.

## 3. Prawa Autorskie i Atrybucja
- Wykorzystywane dane i fonty (m.in. `SIL OFL 1.1`) są rejestrowane z pełną licencją i atrybucją w `data/bcc/sources.json` oraz `biblia-christian-culture/NOTICE`.
