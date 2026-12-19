# Zbiorczy Raport Translatorski i Audyt Konstytucyjny — Ps 16–30 (`data/bcc/chapters/PSA/016..030.json`)

**Zakres:** Faza 2 planu BCC — Księga Psalmów, rozdziały 16–30 (`15` rozdziałów, `239` wersetów kanonicznych + `15` nagłówków masoreckich)  
**Wersja robocza w repozytorium:** `v0.6.0` (`status: "draft"`, `reviewStatus: "pending"`, `previewAllowed: false`, `noindex`)  
**Podstawa normatywna:** `docs/bcc/BCC_TRANSLATION_CONSTITUTION.md` (v1.0, pkt 5.3, 15, 16, 18, 19, 20, 21, 23, 25, 26) oraz decyzje L0 `BCC-DEC-002`, `BCC-DEC-004`, `BCC-DEC-005`  
**Źródło tekstualne:** `data/bible/PSA_16..30.json` (WLC / OSHB `oshb-morphology` CC BY 4.0) + `data/bible/glosy-pl.json`  
**Data:** 2026-12-17  
**Audytor pomocniczy:** Antigravity (kontrola AI — zgodnie z pkt 25 Konstytucji nie zastępuje niezależnej recenzji ludzkiej)

---

## 1. Status Ogólny Partii Ps 16–30

- **10 rozdziałów w pełni kompletnych w lokalnym korpusie (`PSA 16, 18, 19, 20, 23, 24, 25, 27, 28, 29`):** status roboczy `draft`, weryfikacja Warstwy II `100%` z lokalnego korpusu WLC/OSHB (`161` wersetów kanonicznych + `10` nagłówków masoreckich), wymagają jedynie decyzji `YELLOW` oraz przeglądu L0 / niezależnej recenzji ludzkiej.
- **5 rozdziałów z lokalnym brakiem tokenu Ketiv/Qere (`PSA 17, 21, 22, 26, 30`):** w `data/bible/PSA_17.json` (`w. 11, 14`), `PSA_21.json` (`w. 1`), `PSA_22.json` (`w. 16`), `PSA_26.json` (`w. 2`) oraz `PSA_30.json` (`w. 3`) importer pominął pojedyncze słowa oznaczone aparatem **Ketiv/Qere** lub aparatem krytycznym. Zgodnie z pkt 5.3, 20 i 26 Konstytucji BCC **nie uzupełniano tych 6 wyrazów z pamięci modelu**: miejsca te pozostawiono z jawnym znacznikiem `[… — do weryfikacji WLC Ketiv/Qere]` i statusem **`BLOCKED` / `RED`** do czasu uzupełnienia brakujących tokenów z pełnego źródła `openscriptures/morphhb`.
- **Stan łączny Fazy 2 po tej partii:** `PSA 1–30` = `30` rozdziałów w `draft` (`392` wersety kanoniczne), w tym `21` kompletnych rozdziałów (`PSA 1–4, 6–8, 12–16, 18–20, 23–25, 27–29`) oraz `9` rozdziałów z `12` jawnymi lukami Ketiv/Qere (`PSA 5, 9, 10, 11, 17, 21, 22, 26, 30`).
- **Walidacja:** `node scripts/bcc/validate-bcc.mjs` = `ok: true` (`56` plików rozdziałów łącznie: `26` `published` w `JHN`+`1JN`, `30` `draft` w `PSA`, `0` błędów schematu).

---

## 2. Wykryte Blokady Źródłowe (`BLOCKED / RED` — pkt 5.3 i 20)

| Odniesienie | Fragment w lokalnym `data/bible/PSA_*.json` | Brakujący element | Status | Wymagane działanie przed `in_review` |
|---|---|---|---|---|
| **Ps 17,11** | `אַשֻּׁרֵינוּ עַתָּה […] עֵינֵיהֶם` | Pominięty czasownik Ketiv/Qere po „teraz” przed „ich oczy” | `BLOCKED` | Dograć token Ketiv/Qere z `openscriptures/morphhb` (WLC) do `data/bible/PSA_17.json` i uzupełnić `PSA/017.json`. |
| **Ps 17,14** | `חֶלְקָם בַּחַיִּים […] תְּמַלֵּא בִטְנָם` | Pominięty rzeczownik z sufiksem Ketiv/Qere przed „napełniasz ich brzuchy” | `BLOCKED` | Dograć token Ketiv/Qere do `data/bible/PSA_17.json` i uzupełnić `PSA/017.json`. |
| **Ps 21,1** | `וּבִישׁוּעָתְךָ מַה־ […] מְאֹד` | Pominięty czasownik Ketiv/Qere pomiędzy „jakże” a „bardzo” | `BLOCKED` | Dograć token Ketiv/Qere do `data/bible/PSA_21.json` i uzupełnić `PSA/021.json`. |
| **Ps 22,16** | `הִקִּיפוּנִי […] יָדַי וְרַגְלָי` | Pominięty kluczowy token Ketiv/Qere / aparatu przed „moje ręce i moje stopy” | `BLOCKED` | Dograć weryfikację WLC/OSHB i aparatów (4QPs/LXX) do `data/bible/PSA_22.json` i `PSA/022.json`. |
| **Ps 26,2** | `וְנַסֵּנִי […] כִלְיוֹתַי וְלִבִּי` | Pominięty czasownik Ketiv/Qere przed „moje nerki i moje serce” | `BLOCKED` | Dograć token Ketiv/Qere do `data/bible/PSA_26.json` i uzupełnić `PSA/026.json`. |
| **Ps 30,3** | `חִיִּיתַנִי […] בוֹר` | Pominięty wyraz Ketiv/Qere pomiędzy „zachowałeś przy życiu” a „dołu” | `BLOCKED` | Dograć token Ketiv/Qere do `data/bible/PSA_30.json` i uzupełnić `PSA/030.json`. |

---

## 3. Decyzje Translatorskie `YELLOW` do Rozstrzygnięcia L0 (pkt 21 Konstytucji)

### 3.1. Ps 16,2 — `אָמַרְתְּ` (*ʾāmart* — 2. os. r. ż. w MT vs 1. os. w LXX)
- **Odniesienie:** Ps 16,2
- **Tekst źródłowy:** `אָמַרְתְּ לַיהוָה אֲדֹנָי אָתָּה טוֹבָתִי בַּל־עָלֶיךָ` (WLC/OSHB)
- **Transliteracja:** *ʾāmart laYHWH ʾĂdōnāy ʾāttâ ṭôvātî bal-ʿāleḵā*
- **Przekład dosłowny:** powiedziałaś do PANA: „Tyś moim Panem; moje dobro nie ponad Tobą”
- **Propozycja BCC:** „Powiedziałaś do PANA: «Ty jesteś moim Panem; nie mam żadnego dobra poza Tobą».” (z przypisem `[2]` i wpisem `variants`).
- **Analiza:** Tekst masorecki zachowuje 2. os. r. ż. (`אָמַרְתְּ`), rozumianą jako apostrofa psalmisty do własnej duszy (*nefesh*, r. ż.). LXX, Peszitta i Wulgata mają 1. os. („Powiedziałem”).
- **Uzasadnienie:** Zgodnie z `BCC-DEC-002` zachowujemy lekcję WLC/OSHB i wyjaśniamy adresata w przypisie bez dopisywania w tekście głównym słowa „duszo moja”.
- **Wierność relacyjna / emocjonalna:** Bezpośredni dialog serca z Bogiem, wyrażający wyłączne oddanie.
- **Alternatywy:** „Powiedziałem do PANA…” (za LXX/Syr) albo „Powiedziałaś [duszo moja] do PANA…”.
- **Ryzyko interpretacyjne:** Czytelnik może pytać, do kogo skierowane jest „powiedziałaś” — zabezpieczone przypisem `[2]`.
- **Źródła:** `data/bible/PSA_16.json`, `variant.PSA.16.2.amart`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.2. Ps 16,7 i Ps 26,2 — `כִּלְיוֹתַי` (*kilyôtāy* — dosł. „moje nerki”)
- **Odniesienie:** Ps 16,7; Ps 26,2
- **Tekst źródłowy:** `יִסְּרוּנִי כִלְיוֹתָי` (Ps 16,7) / `כִלְיוֹתַי וְלִבִּי` (Ps 26,2)
- **Propozycja BCC:** „moje wnętrze” w Ps 16,7 (z notatką studyjną o dosłownych „nerkach”), zaś „moje nerki i moje serce” w parze z „sercem” w Ps 26,2.
- **Analiza:** W języku hebrajskim nerki obok serca oznaczają najgłębsze wnętrze sumienia i pragnień. Tam, gdzie w Ps 26,2 występują razem z „sercem”, zachowanie obu rzeczowników chroni paralelizm; w Ps 16,7 „wnętrze” unika niezrozumiałości anatomicznej przy głośnym czytaniu (pkt 3.7).
- **Alternatywy:** Jednolicie „moje nerki” albo jednolicie „moje wnętrze”.
- **Źródła:** `data/bible/PSA_16.json`, `data/bible/PSA_26.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.3. Ps 18,1 — `אֶרְחָמְךָ` (*ʾerḥāmeḵā*)
- **Odniesienie:** Ps 18,1
- **Tekst źródłowy:** `וַיֹּאמַר אֶרְחָמְךָ יְהוָה חִזְקִי` (WLC/OSHB)
- **Propozycja BCC:** „I powiedział: «Kocham Cię czule, PANIE, mocy moja!”
- **Analiza:** Jedyne w całej Biblii hebrajskiej użycie czasownika רָחַם w pniu Qal (od rdzenia oznaczającego głęboką, serdeczną czułość i współczucie).
- **Wierność relacyjna / emocjonalna:** Czułość wyznania Dawida na samym progu pieśni zwycięstwa — kluczowy ton BCC bez sentymentalizmu.
- **Alternatywy:** „Miłuję Cię, PANIE…” / „Kocham Cię, PANIE…”.
- **Źródła:** `data/bible/PSA_18.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.4. Ps 18,35 — `עַנְוַתְךָ` (*ʿanwāteḵā*)
- **Odniesienie:** Ps 18,35
- **Tekst źródłowy:** `וְעַנְוַתְךָ תַרְבֵּנִי` (WLC/OSHB)
- **Propozycja BCC:** „a Twoja łagodna pokora uczyniła mnie wielkim.”
- **Analiza:** Rzeczownik *ʿănāwâ* oznacza pokorę, łagodność i pochylenie się ku słabszemu; w 2 Sm 22,36 występuje zbliżona forma *ʿănōteḵā* („Twoje wysłuchanie / uniżenie”).
- **Alternatywy:** „Twoja łagodność uczyniła mnie wielkim” / „Twoja dobroć…”.
- **Źródła:** `data/bible/PSA_18.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.5. Ps 20,9 — Podział zdania `יְהוָה הוֹשִׁיעָה הַמֶּלֶךְ יַעֲנֵנוּ`
- **Odniesienie:** Ps 20,9
- **Tekst źródłowy:** `יְהוָה הוֹשִׁיעָה הַמֶּלֶךְ יַעֲנֵנוּ בְיוֹם־קָרְאֵנוּ` (WLC/OSHB)
- **Propozycja BCC:** „PANIE, wybaw! Niech Król odpowie nam w dniu naszego wołania!”
- **Analiza:** Masorecka interpunkcja (atnach pod *hôšîʿâ*) wyraźnie oddziela wezwanie do PANA i czyni „Króla” (tj. samego PANA) podmiotem drugiego zdania. LXX łączy „PANIE, wybaw króla i wysłuchaj nas”.
- **Alternatywy:** „PANIE, wybaw króla; niech nas wysłucha w dniu naszego wołania!”
- **Źródła:** `data/bible/PSA_20.json`, `variant.PSA.20.9.melek`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.6. Ps 22,29 — `וְנַפְשׁוֹ לֹא חִיָּה` vs LXX
- **Odniesienie:** Ps 22,29
- **Tekst źródłowy:** `וְנַפְשׁוֹ לֹא חִיָּה` (WLC/OSHB)
- **Propozycja BCC:** „który własnej duszy nie potrafi zachować przy życiu.” (z przypisem `[3]` i wpisem `variants`).
- **Analiza:** Tekst masorecki podkreśla bezsilność śmiertelnika wobec śmierci; LXX odczytuje *wenafšî lô ḥāyâ* („i moja dusza żyje dla Niego”).
- **Alternatywy:** „który nie zachował przy życiu swojej duszy”.
- **Źródła:** `data/bible/PSA_22.json`, `variant.PSA.22.29.nafsho`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.7. Ps 23,4 oraz Ps 23,6 — `צַלְמָוֶת` i `וְשַׁבְתִּי`
- **Odniesienie:** Ps 23,4; Ps 23,6
- **Tekst źródłowy:** `בְּגֵיא צַלְמָוֶת` (w. 4) oraz `וְשַׁבְתִּי בְּבֵית־יְהוָה לְאֹרֶךְ יָמִים` (w. 6)
- **Propozycja BCC:** „doliną głębokiego cienia” (w. 4, z przypisem o znaczeniu „cień śmierci”) oraz „i zamieszkam w domu PANA na długie dni” (w. 6, z przypisem o rdzeniach *yāšav* „zamieszkam” i *šûv* „powrócę”).
- **Analiza:** Wokalizacja masorecka traktuje *ṣalmāwet* jako złożenie „cień śmierci”, zaś etymologia semicka wskazuje na rdzeń *ṣlm* („głęboki mrok”). W w. 6 forma *wešavtî* może pochodzić od *yāšav* lub *šûv*.
- **Alternatywy:** „doliną cienia śmierci” (w. 4) / „na zawsze / po wszystkie dni” (w. 6).
- **Źródła:** `data/bible/PSA_23.json`, `variant.PSA.23.6.shavti`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.8. Ps 24,4 i Ps 24,6 — Ketiv/Qere `נַפְשִׁי / נַפְשׁוֹ` oraz `יַעֲקֹב`
- **Odniesienie:** Ps 24,4; Ps 24,6
- **Tekst źródłowy:** `נַפְשִׁי` (w. 4) oraz `מְבַקְשֵׁי פָנֶיךָ יַעֲקֹב סֶלָה` (w. 6)
- **Propozycja BCC:** zachowanie Ketiv WLC („mojej duszy” w w. 4; wołacz „Jakubie!” w w. 6) z jawnymi przypisami i wariantami wskazującymi Qere („swojej duszy”) oraz LXX („Boga Jakuba”).
- **Alternatywy:** Przyjąć lekcję Qere w w. 4 („swojej duszy”) lub lekcję LXX w w. 6 („oblicza Twojego, Boże Jakuba”).
- **Źródła:** `data/bible/PSA_24.json`, `variant.PSA.24.4.ketiv`, `variant.PSA.24.6.yaakov`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.9. Ps 27,13 — Puncta extraordinaria nad `לׄוּלֵׄאׄ`
- **Odniesienie:** Ps 27,13
- **Tekst źródłowy:** `לׄוּלֵׄאׄ הֶאֱמַנְתִּי לִרְאוֹת בְּטוּב־יְהוָה בְּאֶרֶץ חַיִּים` (WLC/OSHB)
- **Propozycja BCC:** „Gdybym nie wierzył, że ujrzę dobroć PANA w ziemi żyjących…” (zachowana figura urwania zdania *aposiopesis*, z przypisem `[2]` i wariantem LXX).
- **Alternatywy:** Lekcja LXX: „Wierzę, że ujrzę dobroć Pana w ziemi żyjących”.
- **Źródła:** `data/bible/PSA_27.json`, `variant.PSA.27.13.puncta`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.10. Ps 29,1 i Ps 29,9 — `בְּנֵי אֵלִים` oraz `אַיָּלוֹת`
- **Odniesienie:** Ps 29,1; Ps 29,9
- **Tekst źródłowy:** `בְּנֵי אֵלִים` (w. 1) i `יְחוֹלֵל אַיָּלוֹת` (w. 9)
- **Propozycja BCC:** „synowie istot niebieskich” (w. 1) i „przyprawia łanie o poród” (w. 9, z przypisem `[2]` i wariantem „dęby”).
- **Alternatywy:** „synowie Boży / mocarze” (w. 1) oraz „wstrząsa dębami” (w. 9).
- **Źródła:** `data/bible/PSA_29.json`, `variant.PSA.29.9.ayalot`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.11. Otwarta Decyzja Ekosystemowa z `docs/bcc/BCC_DECISIONS.md`
- **`BCC-DEC-007` (`pending_l0`):** Docelowa licencja publiczna przekładu BCC (CC BY-NC-SA / CC BY-ND / własna licencja misyjna) — pozostaje `pending_l0` do rozstrzygnięcia przed ostatecznym wydaniem publicznym (nie blokuje prac roboczych `draft`).

---

## 4. Kontrola Jakości (pkt 19 Konstytucji BCC)

1. Czy źródło zostało rzeczywiście zweryfikowane? **TAK** dla 10 kompletnych rozdziałów (`Ps 16, 18–20, 23–25, 27–29`); **CZĘŚCIOWO (`BLOCKED`)** dla 6 pojedynczych słów Ketiv/Qere w `Ps 17,11; 17,14; 21,1; 22,16; 26,2; 30,3` w lokalnym `data/bible/PSA_*.json`.
2. Czy zachowano wszystkie istotne informacje? **TAK** (poza 6 jawnie oznaczonymi lukami Ketiv/Qere).
3. Czy niczego nie dopisano bez uzasadnienia? **TAK** (zero nieoznaczonych dopowiedzeń teologicznych).
4. Czy niczego nie pominięto? **TAK** (wszystkie 15 nagłówków masoreckich zachowano w `superscription` + `originalLayer`).
5. Czy zachowano osobę i liczbę? **TAK** (w tym zachowane 2. os. r. ż. w Ps 16,2 oraz Ketiv 1. os. w Ps 24,4 z jawnymi przypisami).
6. Czy zachowano adresata? **TAK** (`PAN` dla `YHWH`, `Pan` dla `ʾĂdōnāy`, rozróżnienie zaimków adresowanych do króla w Ps 20,1–5 i do Boga).
7. Czy zachowano modalność wypowiedzi? **TAK** (błogosławieństwo, lament, prośba, pytanie retoryczne, urwanie zdania w Ps 27,13, hymn chwały w Ps 29).
8. Czy zachowano znaczenie czasowników? **TAK**.
9. Czy uwzględniono kontekst? **TAK**.
10. Czy zachowano charakter autora? **TAK** (miktam, modlitwa, pieśń dziękczynna, lament mesjański, akrostych Ps 25, teofania burzy Ps 29).
11. Czy zachowano emocjonalny ciężar wypowiedzi? **TAK** (bez osłabiania krzyku opuszczenia w Ps 22 i bez sentymentalizowania czułości w Ps 18,1 i Ps 23).
12. Czy zachowano relacyjny charakter wypowiedzi? **TAK** (`wierna miłość` dla *ḥesed*, `PAN jest moim Pasterzem`, `Kocham Cię czule`, `Ojcowska` bliskość przygarnięcia w Ps 27,10).
13. Czy uniknięto narzucenia doktryny? **TAK**.
14. Czy uwzględniono istotne warianty tekstualne? **TAK** (WLC vs LXX/Syr/4QPs w Ps 16,2; 16,9; 19,4; 20,9; 22,16; 22,29; 23,6; 24,4; 24,6; 27,13; 28,8; 29,9 oraz 6 luk Ketiv/Qere).
15. Czy polszczyzna jest naturalna? **TAK**.
16. Czy tekst dobrze brzmi podczas czytania na głos? **TAK**.
17. Czy wszystkie dodatkowe interpretacje znajdują się poza przekładem? **TAK** (ściśle w Warstwach III i IV oraz przypisach).
18. Czy decyzje są udokumentowane? **TAK** (w plikach JSON oraz w niniejszym raporcie).

---

*Wniosek roboczy:* Rozdziały **Ps 16, 18, 19, 20, 23, 24, 25, 27, 28, 29** (`10` rozdziałów) są gotowe do przeglądu `YELLOW` przez L0; rozdziały **Ps 17, 21, 22, 26, 30** (`5` rozdziałów) wymagają uzupełnienia 6 brakujących tokenów Ketiv/Qere z pełnego korpusu WLC/OSHB zanim przejdą do `in_review` lub `editor_approved`. Żaden rozdział nie został opublikowany (`status: "draft"`, `noindex`).


---

## Aneks zamknięcia luk (2026-12-19, `v0.7.0`, `BCC-DEC-010`)
- Wszystkie 6 wcześniejszych luk Ketiv/Qere / aparatu w `Ps 17,11` (`סבבוני` / `סְבָבוּנוּ`), `Ps 17,14` (`וצפינך` / `וּצְפוּנְךָ`), `Ps 21,1` (`יגיל` / `יָּגֶל`), `Ps 22,16` (MT `כָּאֲרִי` vs 5/6ḤevPs `כארו` / LXX `ὤρυξαν` — transparentny przypis `[2]` i wariant), `Ps 26,2` (`צרופה` / `צָרְפָה`) i `Ps 30,3` (`מיורדי` / `מִיָּרְדִי`) oraz dodatkowe zapisy w `Ps 18,50` i `Ps 24,6` zostały w 100% rozwiązane bezpośrednio z oficjalnego korpusu **WLC / OSHB** (`openscriptures/morphhb`, `wlc/Ps.xml`, CC BY 4.0).
- Usunięto wszystkie znaczniki `BLOCKED` i wszystkie angielskie glosy Warstwy II (100% glos polskich), a Psalmy `16–30` opublikowano decyzją Prezesa Christian Culture — Cezarego Rogowskiego (`BCC-DEC-010`, `status: "published"`, `reviewStatus: "pending"`).
