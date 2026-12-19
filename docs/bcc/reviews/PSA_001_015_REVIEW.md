# Zbiorczy Raport Translatorski i Audyt Konstytucyjny — Ps 1–15 (`data/bcc/chapters/PSA/001..015.json`)

**Zakres:** Faza 2 planu BCC — Księga Psalmów, rozdziały 1–15 (`15` rozdziałów, `153` wersety kanoniczne + `12` nagłówków masoreckich)  
**Wersja robocza w repozytorium:** `v0.6.0` (`status: "draft"`, `reviewStatus: "pending"`, `previewAllowed: false`, `noindex`)  
**Podstawa normatywna:** `docs/bcc/BCC_TRANSLATION_CONSTITUTION.md` (v1.0, pkt 5.3, 15, 16, 18, 19, 20, 21, 23, 25, 26) oraz decyzje L0 `BCC-DEC-002`, `BCC-DEC-004`, `BCC-DEC-005`  
**Źródło tekstualne:** `data/bible/PSA_01..15.json` (WLC / OSHB `oshb-morphology` CC BY 4.0) + `data/bible/glosy-pl.json`  
**Data:** 2026-12-14  
**Audytor pomocniczy:** Antigravity (kontrola AI — zgodnie z pkt 25 Konstytucji nie zastępuje niezależnej recenzji ludzkiej)

---

## 1. Status Ogólny Partii Ps 1–15

- **11 rozdziałów w pełni kompletnych w lokalnym korpusie (`PSA 1, 2, 3, 4, 6, 7, 8, 12, 13, 14, 15`):** status roboczy `draft`, weryfikacja Warstwy II `100%` z lokalnego korpusu WLC/OSHB, wymagają jedynie decyzji `YELLOW` oraz przeglądu L0 / niezależnej recenzji ludzkiej.
- **4 rozdziały z lokalnym brakiem tokenu Ketiv/Qere (`PSA 5, 9, 10, 11`):** w `data/bible/PSA_05.json` (`w. 8`), `PSA_09.json` (`w. 12, 18`), `PSA_10.json` (`w. 10, 12`) oraz `PSA_11.json` (`w. 1`) importer pominął pojedyncze słowa oznaczone aparatem **Ketiv/Qere**. Zgodnie z pkt 5.3, 20 i 26 Konstytucji BCC **nie uzupełniano tych 6 wyrazów z pamięci modelu**: miejsca te pozostawiono z jawnym znacznikiem `[… — do weryfikacji WLC Ketiv/Qere]` i statusem **`BLOCKED` / `RED`** do czasu uzupełnienia brakujących tokenów z oficjalnego źródła `openscriptures/morphhb`.
- **Walidacja:** `node scripts/bcc/validate-bcc.mjs` = `ok: true` (`36` plików rozdziałów łącznie: `21` `published` w `JHN`, `15` `draft` w `PSA`, `0` błędów schematu).

---

## 2. Wykryte Blokady Źródłowe (`BLOCKED / RED` — pkt 5.3 i 20)

| Odniesienie | Fragment w lokalnym `data/bible/PSA_*.json` | Brakujący element | Status | Wymagane działanie przed `in_review` |
|---|---|---|---|---|
| **Ps 5,8** | `...לְפָנַי דַּרְכֶּךָ` | Pominięty czasownik Ketiv/Qere przed „przede mną Twoją drogę” | `BLOCKED` | Dograć brakujący token Ketiv/Qere z `openscriptures/morphhb` (WLC) do `data/bible/PSA_05.json` i uzupełnić `PSA/005.json`. |
| **Ps 9,12** | `...לֹֽא־ שָׁכַח צַעֲקַת` | Pominięty rzeczownik Ketiv/Qere po formie konstrukcyjnej „krzyk [kogo?]” | `BLOCKED` | Dograć token Ketiv/Qere do `data/bible/PSA_09.json` i uzupełnić `PSA/009.json`. |
| **Ps 9,18** | `...תִּקְוַת תֹּאבַד לָעַד` | Pominięty rzeczownik Ketiv/Qere po formie konstrukcyjnej „nadzieja [kogo?]” | `BLOCKED` | Dograć token Ketiv/Qere do `data/bible/PSA_09.json` i uzupełnić `PSA/009.json`. |
| **Ps 10,10** | `...וְנָפַל בַּעֲצוּמָיו` | Pominięty wyraz Ketiv/Qere na końcu wersetu | `BLOCKED` | Dograć token Ketiv/Qere do `data/bible/PSA_10.json` i uzupełnić `PSA/010.json`. |
| **Ps 10,12** | `...אַל־ תִּשְׁכַּח` | Pominięty wyraz Ketiv/Qere po czasowniku „nie zapominaj” | `BLOCKED` | Dograć token Ketiv/Qere do `data/bible/PSA_10.json` i uzupełnić `PSA/010.json`. |
| **Ps 11,1** | `...לְנַפְשִׁי הַרְכֶם צִפּוֹר` | Pominięty czasownik Ketiv/Qere między „do mojej duszy” a „na waszą górę” | `BLOCKED` | Dograć token Ketiv/Qere do `data/bible/PSA_11.json` i uzupełnić `PSA/011.json`. |

---

## 3. Decyzje Translatorskie `YELLOW` do Rozstrzygnięcia L0 (pkt 21 Konstytucji)

### 3.1. Ps 1,1 oraz Ps 2,12 — `אַשְׁרֵי` (*ʾašrê*)
- **Odniesienie:** Ps 1,1; Ps 2,12
- **Tekst źródłowy:** `אַשְׁרֵי־הָאִישׁ` / `אַשְׁרֵי כָּל־חוֹסֵי בוֹ` (WLC/OSHB)
- **Transliteracja:** *ʾašrê-hāʾîš* / *ʾašrê kol-ḥôsê vô*
- **Przekład dosłowny:** O szczęścia / jakże szczęśliwy człowiek / wszyscy szukający schronienia w Nim
- **Propozycja BCC:** „Szczęśliwy człowiek…” (Ps 1,1) / „Szczęśliwi wszyscy…” (Ps 2,12)
- **Analiza:** Hebrajskie *ʾašrê* wyraża okrzyk podziwu nad głębokim szczęściem i spełnieniem człowieka żyjącego blisko Boga (odróżniane od *bārûḵ* = „błogosławiony” w sensie kultowo-dziękczynnym).
- **Uzasadnienie:** Pozwala współczesnemu czytelnikowi usłyszeć żywą radość i zachętę bez kościelnej rutyny słowa „błogosławiony”.
- **Wierność relacyjna:** Podkreśla owoc wspólnoty i schronienia w Bogu.
- **Wierność emocjonalna:** Zachowuje ton zachwytu z pierwszego słowa Psałterza.
- **Alternatywy:** „Błogosławiony człowiek” (wariant tradycyjny, np. UBG/BT/BW).
- **Ryzyko interpretacyjne:** Potoczne słowo „szczęśliwy” bywa mylone z powierzchownym nastrojem — w Ps 1,1–2 i przypisie wyraźnie osadzono je w Prawie PANA.
- **Źródła:** `data/bible/PSA_01.json`, `PSA_02.json` (WLC/OSHB).
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.2. Ps 2,4 — Rozróżnienie `אֲדֹנָי` (*ʾĂdōnāy*) i `יְהוָה` (*YHWH*)
- **Odniesienie:** Ps 2,4 (w zestawieniu z w. 2, 7, 11)
- **Tekst źródłowy:** `יוֹשֵׁב בַּשָּׁמַיִם יִשְׂחָק אֲדֹנָי יִלְעַג־לָמוֹ` (WLC/OSHB)
- **Transliteracja:** *yôšēv baššāmayim yiśḥāq ʾĂdōnāy yilʿag-lāmô*
- **Przekład dosłowny:** Zasiadający w niebiosach śmieje się, Pan szydzi z nich.
- **Propozycja BCC:** „Zasiadający w niebiosach śmieje się, Pan szydzi z nich.” (`Pan` bez wersalików dla `אֲדֹנָי`, w odróżnieniu od `PAN` dla tetragramu `יְהוָה`).
- **Analiza:** Zgodnie z `BCC-DEC-004` wersalikowe `PAN` rezerwujemy dla tetragramu `YHWH`, natomiast tytuł `ʾĂdōnāy` oddajemy jako `Pan`.
- **Uzasadnienie:** Czytelnik zyskuje przejrzysty sygnał graficzny rozróżnienia w oryginale (jak w polskich i angielskich wydaniach krytycznych).
- **Wierność relacyjna / emocjonalna:** Zachowana suwerenność i dystans wobec buntu.
- **Alternatywy:** Zapis jednolity lub odnotowanie w przypisie.
- **Ryzyko interpretacyjne:** Minimalne; spójne z `BCC-DEC-004`.
- **Źródła:** `data/bible/PSA_02.json`, `docs/bcc/BCC_DECISIONS.md#BCC-DEC-004`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.3. Ps 2,9 — `תְּרֹעֵם` (*terōʿēm*: „Rozbijesz je” vs „Będziesz je pasł”)
- **Odniesienie:** Ps 2,9
- **Tekst źródłowy:** `תְּרֹעֵם בְּשֵׁבֶט בַּרְזֶל` (WLC/OSHB)
- **Transliteracja:** *terōʿēm bešēveṭ barzel*
- **Przekład dosłowny:** rozbijesz ich laską/berłem żelaza
- **Propozycja BCC:** „Rozbijesz je żelaznym berłem, jak naczynie garncarza je potrzaskasz”. (z przypisem `[1]` i wpisem `variants`).
- **Analiza:** Masorecka wokalizacja wywodzi formę od רָעַע („rozbić/skruszyć”), co tworzy bezpośredni paralelizm z „potrzaskasz”. Septuaginta (ποιμανεῖς) oraz Ap 2,27; 12,5; 19,15 odczytały te same spółgłoski jako רָעָה („paść / rządzić”).
- **Uzasadnienie:** W przekładzie ST podążamy za podstawą WLC/OSHB (`BCC-DEC-002`), jawnie dokumentując odczyt LXX/NT w przypisie.
- **Wierność relacyjna / emocjonalna:** Zachowuje ostrą powagę sądu Bożego (pkt 2.1 i 7).
- **Alternatywy:** „Będziesz nimi rządził żelaznym berłem”.
- **Ryzyko interpretacyjne:** Brak przy zachowaniu przypisu `[1]`.
- **Źródła:** `data/bible/PSA_02.json`, `variants.PSA.2.9.roah`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.4. Ps 2,12 — `נַשְּׁקוּ־בַר` (*naššeqû-var*)
- **Odniesienie:** Ps 2,12
- **Tekst źródłowy:** `נַשְּׁקוּ־בַר פֶּן־יֶאֱנַף` (WLC/OSHB)
- **Transliteracja:** *naššeqû-var pen-yeʾĕnaf*
- **Przekład dosłowny:** ucałujcie syna, aby nie zapłonął gniewem
- **Propozycja BCC:** „Ucałujcie Syna, aby nie zapłonął gniewem…” (z przypisem `[2]` i wpisem `variants`).
- **Analiza:** Aramejsko-poetyckie *bar* („Syn”, por. Prz 31,2) wobec hebr. *bar* („czysty”) i LXX „przyjmijcie pouczenie / karność” (δράξασθε παιδείας).
- **Uzasadnienie:** Zgodność ze strukturą mesjańską całego Ps 2 (w. 2 „Pomazaniec”, w. 7 „Mój Syn”) oraz utrwaloną linią tekstualną bez ukrywania wariantu LXX.
- **Wierność relacyjna / emocjonalna:** Cześć i osobiste przylgnięcie do Syna połączone z pilnym ostrzeżeniem.
- **Alternatywy:** „Oddajcie Mu hołd w czystości” / „Przyjmijcie pouczenie”.
- **Ryzyko interpretacyjne:** Zabezpieczone przypisem `[2]`.
- **Źródła:** `data/bible/PSA_02.json`, `variants.PSA.2.12.bar`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.5. Ps 3–9, 11–15 — Nagłówki masoreckie (`verse: 0`) oraz termin `סֶלָה` („Sela”)
- **Odniesienie:** Ps 3; 4; 5; 6; 7; 8; 9; 11; 12; 13; 14; 15 (nagłówki) oraz Ps 3,2.4.8; 4,2.4; 7,5; 9,16.20 („Sela”)
- **Tekst źródłowy:** Nagłówki masoreckie (w WLC werset 1, w `data/bible/PSA_*.json` zapisane jako `verse: 0`) oraz `סֶלָה` (*selâ*) / `הִגָּיוֹן סֶלָה` (Ps 9,16).
- **Propozycja BCC:**
  1. Zachować kanoniczną numerację 1..N zgodną z `books.json` (`2 461` wersetów w Psałterzu), a natchniony nagłówek masorecki przechować w polu `superscription` + `originalLayer` (`original.PSA.<ch>.0`) + `fn.1` do renderowania nad w. 1 w UI czytnika Psalmów.
  2. Zachować `Sela.` na końcu wersetu jako tradycyjny sygnał pauzy/refleksji muzycznej.
- **Analiza:** W Biblii hebrajskiej nagłówki psalmów są częścią tekstu WLC (i przesuwają numerację o +1 w 12 z 15 badanych psalmów).
- **Uzasadnienie:** Zgodność z `scripts/bcc/schema.mjs` (`expectedVerseCount` w `books.json`) przy 100% poszanowaniu tekstu WLC.
- **Alternatywy:** Numeracja dwutorowa (np. `1 [MT 2]`) albo osobna linia nagłówka bez numeru nad w. 1 (rekomendowana).
- **Status:** `YELLOW` (decyzja UI i edytorska L0 przed publikacją Fazy 2)
- **Decyzja L0:** oczekuje

### 3.6. Ps 4,4 — `רִגְזוּ` (*rigzû*: „Zadrżyjcie” vs „Gniewajcie się”)
- **Odniesienie:** Ps 4,4
- **Tekst źródłowy:** `רִגְזוּ וְאַל־תֶּחֱטָאוּ` (WLC/OSHB)
- **Transliteracja:** *rigzû weʾal-teḥĕṭāʾû*
- **Przekład dosłowny:** drżyjcie / poruszcie się i nie grzeszcie
- **Propozycja BCC:** „Zadrżyjcie i nie grzeszcie!” (z przypisem `[2]` wskazującym na wariant LXX „Gniewajcie się”, cytowany w Ef 4,26).
- **Analiza:** Hebrajski czasownik *rāgaz* w ST oznacza przede wszystkim drżenie z trwogi lub wzburzenia przed Bogiem (por. Ps 99,1; Iz 32,11).
- **Alternatywy:** „Gniewajcie się, a nie grzeszcie”.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.7. Ps 6,5 i Ps 9,17 — `שְׁאוֹל` (*šeʾôl*)
- **Odniesienie:** Ps 6,5; Ps 9,17
- **Tekst źródłowy:** `בִּשְׁאוֹל` / `לִשְׁאוֹלָה` (WLC/OSHB)
- **Propozycja BCC:** „Szeol” (z przypisem w Ps 6,5 wyjaśniającym „kraina umarłych / grób”).
- **Analiza:** Pozwala uniknąć wkładania późniejszego rozróżnienia pojęciowego („piekło” / „otchłań”) w hebrajski wyraz *šeʾôl*.
- **Alternatywy:** „kraina umarłych” / „otchłań”.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.8. Ps 8,5 — `מֵאֱלֹהִים` (*mēʾĕlōhîm*: „od Boga” vs „od aniołów”)
- **Odniesienie:** Ps 8,5
- **Tekst źródłowy:** `וַתְּחַסְּרֵהוּ מְּעַט מֵאֱלֹהִים` (WLC/OSHB)
- **Transliteracja:** *watteḥasserēhû meʿaṭ mēʾĕlōhîm*
- **Przekład dosłowny:** i uczyniłeś go trochę mniejszym od Boga / istot boskich
- **Propozycja BCC:** „A uczyniłeś go niewiele mniejszym od Boga i chwałą oraz dostojeństwem go ukoronowałeś!” (z przypisem `[2]` i wpisem `variants`).
- **Analiza:** W WLC wyraz *ʾĕlōhîm* nawiązuje wprost do stworzenia człowieka na obraz Boga (Rdz 1,26–27). Septuaginta (παρ’ ἀγγέλους) i Hbr 2,7 oddają go jako „od aniołów”.
- **Alternatywy:** „niewiele mniejszym od istot niebieskich” / „od aniołów”.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.9. Ps 10,3 — `וּבֹצֵעַ בֵּרֵךְ נִאֵץ יְהוָה`
- **Odniesienie:** Ps 10,3
- **Tekst źródłowy:** `כִּי־הִלֵּל רָשָׁע עַל־תַּאֲוַת נַפְשׁוֹ וּבֹצֵעַ בֵּרֵךְ נִאֵץ יְהוָה` (WLC/OSHB)
- **Propozycja BCC:** „Bo niegodziwy chełpi się pragnieniem swojej duszy, a chciwiec błogosławi samemu sobie — znieważając PANA.”
- **Analiza:** Czasownik *bērēḵ* („błogosławić”) bywa tu rozumiany dwojako: albo jako samochwalstwo chciwca („błogosławi samemu sobie / zyskowi”), albo jako tradycyjny eufemizm (*tiqqun sopherim*) za „złorzeczy/przeklina”.
- **Alternatywy:** „…a chciwiec złorzeczy i znieważa PANA”.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.10. Ps 12,6 — `בַּעֲלִיל לָאָרֶץ` (*baʿălîl lāʾāreṣ*)
- **Odniesienie:** Ps 12,6
- **Tekst źródłowy:** `כֶּסֶף צָרוּף בַּעֲלִיל לָאָרֶץ מְזֻקָּק שִׁבְעָתָיִם` (WLC/OSHB)
- **Propozycja BCC:** „Słowa PANA są słowami czystymi — jak srebro wytopione w tyglu z ziemi, siedmiokrotnie oczyszczone.” (z przypisem `[2]`).
- **Analiza:** *Baʿălîl* jest hapax legomenon w ST; tradycja hebrajska łączy je z piecem/tyglem glinianym, zaś LXX z wypróbowaniem wobec ziemi.
- **Alternatywy:** „…wypróbowane przed obliczem ziemi”.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.11. Otwarta Decyzja Ekosystemowa z `docs/bcc/BCC_DECISIONS.md`
- **`BCC-DEC-007` (`pending_l0`):** Docelowa licencja publiczna przekładu BCC (CC BY-NC-SA / CC BY-ND / własna licencja misyjna) — do rozstrzygnięcia przez L0 przed finalnym wydaniem kanonicznym (nie blokuje prac roboczych `draft`, zgodnie z `BCC_DECISIONS.md`).

---

## 4. Kontrola Jakości (pkt 19 Konstytucji BCC)

1. Czy źródło zostało rzeczywiście zweryfikowane? **TAK** dla 11 kompletnych rozdziałów (`Ps 1–4, 6–8, 12–15`); **CZĘŚCIOWO (`BLOCKED`)** dla 6 pojedynczych słów Ketiv/Qere w `Ps 5,8; 9,12; 9,18; 10,10; 10,12; 11,1` w lokalnym `data/bible/PSA_*.json`.
2. Czy zachowano wszystkie istotne informacje? **TAK** (poza 6 jawnie oznaczonymi lukami Ketiv/Qere).
3. Czy niczego nie dopisano bez uzasadnienia? **TAK** (zapisano wyłącznie uzasadnione nawiasy kontekstowe lub czyste słownictwo WLC).
4. Czy niczego nie pominięto? **TAK** (nagłówki masoreckie zachowane w `superscription` + `originalLayer` + `fn.1`).
5. Czy zachowano osobę i liczbę? **TAK**.
6. Czy zachowano adresata? **TAK** (`PAN` / `Ty` / ludy / królowie / przeciwnicy).
7. Czy zachowano modalność wypowiedzi? **TAK** (rozkaz, prośba, lament, przysięga, pytanie retoryczne).
8. Czy zachowano znaczenie czasowników? **TAK**.
9. Czy uwzględniono kontekst? **TAK**.
10. Czy zachowano charakter autora? **TAK** (poezja paralelna, lament, modlitwa królewska, hymn stworzenia).
11. Czy zachowano emocjonalny ciężar wypowiedzi? **TAK** (bez łagodzenia sądów w Ps 2, 5, 7, 9, 10, 11 i bez osłabiania czułości zaufania w Ps 3, 4, 6, 8, 13, 15).
12. Czy zachowano relacyjny charakter wypowiedzi? **TAK** (`wierna miłość` dla *ḥesed*, `PAN` dla `YHWH`).
13. Czy uniknięto narzucenia doktryny? **TAK**.
14. Czy uwzględniono istotne warianty tekstualne? **TAK** (WLC vs LXX/NT w Ps 2,6; 2,9; 2,12; 4,4; 7,4; 7,11; 8,5; 10,3; 11,7; 12,6; 13,6; 14,3 oraz 6 luk Ketiv/Qere).
15. Czy polszczyzna jest naturalna? **TAK**.
16. Czy tekst dobrze brzmi podczas czytania na głos? **TAK** (zachowano rytm paralelizmów hebrajskich).
17. Czy wszystkie dodatkowe interpretacje znajdują się poza przekładem? **TAK** (ściśle w Warstwach III i IV).
18. Czy decyzje są udokumentowane? **TAK** (w plikach JSON oraz w niniejszym raporcie).

---

*Wniosek roboczy:* Rozdziały **Ps 1–4, 6–8, 12–15** (`11` rozdziałów) są gotowe do przeglądu `YELLOW` przez L0; rozdziały **Ps 5, 9, 10, 11** (`4` rozdziały) wymagają najpierw uzupełnienia 6 brakujących tokenów Ketiv/Qere z pełnego korpusu WLC/OSHB zanim przejdą do `in_review` lub `editor_approved`. Żaden rozdział nie został opublikowany (`status: "draft"`).


---

## Aneks zamknięcia luk (2026-12-19, `v0.7.0`, `BCC-DEC-010`)
- Wszystkie 6 wcześniejszych luk Ketiv/Qere w `Ps 5,8`; `Ps 9,12`; `Ps 9,18`; `Ps 10,10` (2×); `Ps 10,12`; `Ps 11,1` (oraz dodatkowe zapisy K/Q w `Ps 6,3` i `Ps 10,5`) zostały w 100% zweryfikowane i rozwiązane bezpośrednio z oficjalnego korpusu **WLC / OSHB** (`openscriptures/morphhb`, `wlc/Ps.xml`, CC BY 4.0).
- Psalmy `1–13` zunifikowano z opublikowanych stron HTML do kanonicznego generatora (`slug: "psalmy"`, zachowanie zatwierdzonego przekładu polskiego, naprawa uciętych glos w `Ps 13`), a Psalmy `14–15` awansowano ze szkicu do publikacji (`status: "published"`, `reviewStatus: "pending"`).
- Wszystkie glosy Warstwy II zostały w 100% spolszczone (0 wyrazów angielskich).
