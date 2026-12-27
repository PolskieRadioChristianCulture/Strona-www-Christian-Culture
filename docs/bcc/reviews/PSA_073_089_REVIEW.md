# Zbiorczy Raport Translatorski i Audyt Konstytucyjny — Ps 73–89 (Księga III Psałterza)

**Zakres:** Faza 2 planu BCC — Księga Psalmów, rozdziały 73–89 (`17` rozdziałów, `358` wersetów kanonicznych + `17` nagłówków masoreckich = `375` jednostek Warstwy II RTL)  
**Pliki kanoniczne:** `data/bcc/chapters/PSA/073.json` .. `data/bcc/chapters/PSA/089.json`  
**Wersja robocza:** `v0.9.0` (`status: "draft"`, `reviewStatus: "pending"`, `previewAllowed: false`, `noindex`)  
**Podstawa normatywna:** `docs/bcc/BCC_TRANSLATION_CONSTITUTION.md` (v1.0, pkt 5.3, 15, 16, 18, 19, 20, 21, 23, 25, 26, 28) oraz decyzje L0 `BCC-DEC-002`, `BCC-DEC-004`, `BCC-DEC-005`  
**Źródło tekstualne:** Oficjalny korpus `WLC / OSHB` (`openscriptures/morphhb`, `wlc/Ps.xml`, CC BY 4.0) + lokalny korpus `data/bible/PSA_73..89.json`, `data/bible/lexicon/H.json`, `data/bible/glosy-pl.json`  
**Data:** 2026-12-20  
**Audytor pomocniczy:** Antigravity (autokontrola AI — zgodnie z pkt 25 Konstytucji nie zastępuje niezależnej recenzji ludzkiej biblisty hebraisty)

---

## 1. Status Ogólny Partii Ps 73–89 i Rozbieżność Środowisk Repo

- **Kompletność źródłowa (`VERIFIED_OFFICIAL_WLC_MORPHHB`):** Wszystkie `17` rozdziałów (`PSA 73–89`, `358` wersetów kanonicznych + `17` nagłówków masoreckich) zweryfikowano słowo po słowie przeciw oficjalnemu `openscriptures/morphhb/wlc/Ps.xml` (CC BY 4.0). `0` luk tekstowych, `0` angielskich glos w Warstwie II (`100%` polskich glos RTL).
- **Wykryte i rozwiązane miejsca Ketiv/Qere:** W lokalnych plikach `data/bible/PSA_73..89.json` brakowało `12` słów Ketiv/Qere (pominiętych przez dawny importer MojaBiblia). Wszystkie `12` tokenów odzyskano bezpośrednio z `<note type="variant">` w `wlc/Ps.xml`, przełożono i udokumentowano w `originalLayer` oraz `variants` (brak statusu `BLOCKED` / `RED`).
- **Uwaga operacyjna o stanie repozytorium i koordynacji:**
  1. Lokalne repozytorium `polskieradio.cc` (`HEAD df24e2cd`) jest rozbieżne względem `origin/main` (`5efb2400`): na `origin/main` i w lustrze `LUMINA` Psalmy `1–72` są już opublikowane (`BCC-DEC-010`, `BCC-DEC-011`, slug `psalmy`), a w nocy `2026-12-20` commity `1dac3f5a` i `be7d9145` dodały strony HTML bezpośrednio w `biblia-christian-culture/` bez kanonicznych plików JSON w `data/bcc/chapters/`.
  2. Aby zachować zgodność schematu w lokalnej kopii roboczej (`data/bcc/books.json` posiada tu starszy slug `psalmow` sprzed `BCC-DEC-010`), pliki `PSA/073..089.json` używają lokalnego `slug: "psalmow"`. Przed ewentualną integracją na `origin/main` należy ustawić w nich `slug: "psalmy"`.
  3. Żaden rozdział z partii `PSA 73–89` nie został opublikowany (`status: "draft"`, `previewAllowed: false`, `noindex` — ścisły zakaz pkt 26 Konstytucji).

---

## 2. Pełny Audyt 12 Przypadków Ketiv / Qere z WLC (`openscriptures/morphhb`)

| Werset (kanon / MT) | Ketiv | Qere (WLC) | Zapis i dokumentacja w BCC |
|---|---|---|---|
| `Ps 73,2` (MT 73,2) | `נטוי` | `נָטָיוּ` | Qere („zachwiały się / zboczyły”), `variant.PSA.73.2.kq` |
| `Ps 73,2` (MT 73,2) | `שפכה` | `שֻׁפְּכוּ` | Qere („poślizgnęły się”), `variant.PSA.73.2.kq` |
| `Ps 73,10` (MT 73,10) | `ישיב` | `יָשׁוּב` | Qere („zwraca się”), `variant.PSA.73.10.kq` (`YELLOW`) |
| `Ps 73,16` (MT 73,16) | `היא` | `הוּא` | Qere („to było”), `variant.PSA.73.16.kq` |
| `Ps 74,6` (MT 74,6) | `ו/עת` | `וְעַתָּה` | Qere („a teraz”), `variant.PSA.74.6.kq` |
| `Ps 74,11` (MT 74,11) | `חוק/ך` | `חֵיקְךָ` | Qere („Twoje zanadrze”), `variant.PSA.74.11.kq` |
| `Ps 77,0` (MT 77,1) | `ידיתון` | `יְדוּתוּן` | Qere („Jedutun”), `variant.PSA.77.0.kq` |
| `Ps 77,11` (MT 77,12) | `אזכיר` | `אֶזְכּוֹר` | Qere („wspominam”), `variant.PSA.77.11.kq` |
| `Ps 77,19` (MT 77,20) | `ו/שבילי/ך` | `וּשְׁבִילְךָ` | Qere („Twoja ścieżka”), `variant.PSA.77.19.kq` |
| `Ps 79,10` (MT 79,10) | `ב/גיים` | `בַּגּוֹיִם` | Qere („wśród narodów”), `variant.PSA.79.10.kq` |
| `Ps 85,1` (MT 85,2) | `שבות` | `שְׁבִית` | Qere („niewola”), `variant.PSA.85.1.kq` |
| `Ps 89,17` (MT 89,18) | `תרים` | `תָּרוּם` | Qere („wzniesie się”), `variant.PSA.89.17.kq` (`YELLOW`) |
| `Ps 89,28` (MT 89,29) | `אשמור` | `אֶשְׁמָר` | Qere („zachowam”), `variant.PSA.89.28.kq` |

*(Łącznie 13 par Ketiv/Qere w 12 wersetach / nagłówku; w Ps 73,2 występują dwie pary w jednym wersecie.)*

---

## 3. Decyzje Translatorskie `YELLOW` do Rozstrzygnięcia L0 (pkt 21 Konstytucji)

### 3.1. Ps 73,10 — `לָכֵן יָשׁוּב עַמּוֹ הֲלֹם`
- **Odniesienie:** Ps 73,10
- **Tekst źródłowy:** `לָכֵן יָשׁוּב עַמּוֹ הֲלֹם וּמֵי מָלֵא יִמָּצוּ לָמוֹ` (WLC/OSHB)
- **Transliteracja:** *lāḵēn yāšûv ʿammô hălōm ûmê mālēʾ yimmāṣû lāmô*
- **Przekład dosłowny:** dlatego zwraca się lud Jego tutaj, a wody pełni wysączają się dla nich.
- **Propozycja BCC:** „Dlatego lud Jego zwraca się tutaj i pije od nich pełnymi wodami.”
- **Analiza:** Trudne miejsce tekstualne (Ketiv `ישיב` „odwraca/sprowadza” vs Qere `יָשׁוּב` „wraca/zwraca się”; LXX: „mój lud”). Druga połowa wersetu („wody pełni wysączone”) bywa rozumiana jako uleganie złudnemu nauczaniu szyderców albo gorzkie łzy pijane do dna.
- **Uzasadnienie:** Zachowanie Qere WLC i „lud Jego” bez dopisywania przypuszczeń gramatycznych.
- **Wierność relacyjna / emocjonalna:** Pokazuje bolesną pokusę wspólnoty patrzącej na bezkarność pysznych.
- **Alternatywy:** „Dlatego mój lud wraca tu, a pełnię wód wysączają” (za LXX) / „Dlatego odwraca swój lud tutaj”.
- **Ryzyko interpretacyjne:** Zabezpieczone w `variant.PSA.73.10.kq` i przypisie `[2]`.
- **Źródła:** `wlc/Ps.xml`, `data/bcc/chapters/PSA/073.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.2. Ps 73,20 — `בָּעִיר` (*bāʿîr*)
- **Odniesienie:** Ps 73,20
- **Tekst źródłowy:** `כַּחֲלוֹם מֵהָקִיץ אֲדֹנָי בָּעִיר צַלְמָם תִּבְזֶה` (WLC/OSHB)
- **Transliteracja:** *kaḥălôm mēhāqîṣ ʾădōnāy bāʿîr ṣalmām tivzeh*
- **Przekład dosłowny:** jak sen po przebudzeniu, Panie, w obudzeniu / w mieście ich obrazem wzgardzisz.
- **Propozycja BCC:** „Jak sen po przebudzeniu — tak, Panie, gdy się obudzisz, wzgardzisz ich marą.”
- **Analiza:** `בָּעִיר` może być skróconym bezokolicznikiem Hiphil `בְּהָעִיר` („gdy się obudzisz / powstaniesz”, por. paralelizmem z „po przebudzeniu” `מֵהָקִיץ`) albo rzeczownikiem „w mieście” (`בָּעִיר`).
- **Uzasadnienie:** Paralelizm poetycki z `מֵהָקִיץ` jednoznacznie wspiera sens przebudzenia się Pana do sądu (bez oznaczania Jerozolimy).
- **Wierność relacyjna / emocjonalna:** Utrzymuje kontrast między kruchą marą pysznych a przebudzeniem Pana.
- **Alternatywy:** „Panie, w mieście wzgardzisz ich obrazem”.
- **Ryzyko interpretacyjne:** Niskie — opisane w przypisie `[4]`.
- **Źródła:** `wlc/Ps.xml`, `data/bcc/chapters/PSA/073.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.3. Ps 77,10 — `חַלּוֹתִי הִיא שְׁנוֹת יְמִין עֶלְיוֹן`
- **Odniesienie:** Ps 77,10 (MT 77,11)
- **Tekst źródłowy:** `וָאֹמַר חַלּוֹתִי הִיא שְׁנוֹת יְמִין עֶלְיוֹן` (WLC/OSHB)
- **Transliteracja:** *wāʾōmar ḥallôtî hîʾ šənôt yəmîn ʿelyôn*
- **Przekład dosłowny:** i rzekłem: słabość/boleść moja to — zmiana/lata prawicy Najwyższego.
- **Propozycja BCC:** „I powiedziałem: «To jest moja boleść — że zmieniła się prawica Najwyższego!».”
- **Analiza:** Rzeczownik/bezokolicznik `שְׁנוֹת` oznacza bądź „zmienić się” (od `שָׁנָה` II — „że prawica Najwyższego przestała działać jak dawniej”), bądź „lata” (od `שָׁנָה` I — „wspomnę lata prawicy Najwyższego”).
- **Uzasadnienie:** Po serii 6 bolesnych pytań w w. 7–9 („Czy na wieki odrzuci Pan?”), wyznanie w. 10 zamyka lament („to jest mój ból!”), zanim nastąpi zwrot w w. 11 („Wspominam czyny JAH”).
- **Wierność relacyjna / emocjonalna:** Zachowuje autentyczność kryzysu wiary bez wygładzania krzyku psalmisty.
- **Alternatywy:** „To jest mój ból — lecz są jeszcze lata prawicy Najwyższego” (za LXX/Wlg).
- **Ryzyko interpretacyjne:** Zabezpieczone w `variant.PSA.77.10.shnot` i przypisie `[2]`.
- **Źródła:** `wlc/Ps.xml`, `data/bcc/chapters/PSA/077.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.4. Ps 78,25 — `לֶחֶם אַבִּירִים` (*leḥem ʾabbîrîm*)
- **Odniesienie:** Ps 78,25
- **Tekst źródłowy:** `לֶחֶם אַבִּירִים אָכַל אִישׁ` (WLC/OSHB)
- **Transliteracja:** *leḥem ʾabbîrîm ʾāḵal ʾîš*
- **Przekład dosłowny:** chleb możnych/potężnych jadł człowiek.
- **Propozycja BCC:** „Chleb możnych jadł człowiek; posłał im żywności do syta.”
- **Analiza:** `אַבִּירִים` oznacza „potężni, możni”, co w odniesieniu do „zboża niebios” (w. 24) LXX oddała jako „chleb aniołów” (Mdr 16,20).
- **Uzasadnienie:** Bezpośrednie oddanie tekstu masoreckiego bez dopisywania terminu „aniołowie”, z wyraźnym przypisem `[2]` i wariantem.
- **Wierność relacyjna / emocjonalna:** Zatrzymuje podziw nad hojnością Boga karmiącego lud na pustyni.
- **Alternatywy:** „Chleb aniołów” (za LXX) / „chleb niebian”.
- **Ryzyko interpretacyjne:** Zabezpieczone w `variant.PSA.78.25.abirim`.
- **Źródła:** `wlc/Ps.xml`, `data/bcc/chapters/PSA/078.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.5. Ps 80,15 — `וְכַנָּה אֲשֶׁר־נָטְעָה יְמִינֶךָ`
- **Odniesienie:** Ps 80,15 (MT 80,16)
- **Tekst źródłowy:** `וְכַנָּה אֲשֶׁר־נָטְעָה יְמִינֶךָ וְעַל־בֵּן אִמַּצְתָּה לָּךְ` (WLC/OSHB)
- **Transliteracja:** *wəḵannâ ʾăšer-nāṭəʿâ yəmîneḵā wəʿal-bēn ʾimmaṣtâ lāḵ*
- **Przekład dosłowny:** i szczep/sadzonkę, którą zasadziła prawica Twoja, i nad synem, którego umocniłeś dla siebie.
- **Propozycja BCC:** „i szczep, który zasadziła Twoja prawica, oraz syna, którego umocniłeś dla siebie!”
- **Analiza:** Hapax `כַנָּה` w WLC oznacza rzeczownik „szczep / pień / latorośl”; część tłumaczeń czyta go jako rozkaźnik „strzeż / chroń”.
- **Uzasadnienie:** Składnia w. 14–15 naturalnie kontynuuje dopełnienie czasownika „nawiedź” (w. 14): „nawiedź tę winorośl i szczep, i syna”.
- **Wierność relacyjna / emocjonalna:** Wzmacnia ojcowską czułość Boga, który sam zasadził i umocnił swojego syna.
- **Alternatywy:** „Ochraniaj to, co zasadziła Twoja prawica”.
- **Ryzyko interpretacyjne:** Opisane w `variant.PSA.80.15.kanah`.
- **Źródła:** `wlc/Ps.xml`, `data/bcc/chapters/PSA/080.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.6. Ps 81,5 — `שְׂפַת לֹא־יָדַעְתִּי אֶשְׁמָע`
- **Odniesienie:** Ps 81,5 (MT 81,6)
- **Tekst źródłowy:** `שְׂפַת לֹא־יָדַעְתִּי אֶשְׁמָע` (WLC/OSHB)
- **Transliteracja:** *śəfat lōʾ-yādaʿtî ʾešmāʿ*
- **Przekład dosłowny:** wargę/mowę, której nie znałem, słyszę.
- **Propozycja BCC:** „Mowę, której nie znałem, usłyszałem:” (wprowadzające wyrocznię Boga w w. 6–16).
- **Analiza:** Możliwe dwa odniesienia: do obcej mowy w Egipcie albo do nieznanego dotąd głosu proroczego objawienia Boga w świątyni.
- **Uzasadnienie:** Dwukropek na końcu w. 5 płynnie wprowadza bezpośrednią mowę Boga z w. 6 bez zamykania sensu.
- **Alternatywy:** „Usłyszałem tam język, którego nie znałem” (o Egipcie).
- **Źródła:** `wlc/Ps.xml`, `data/bcc/chapters/PSA/081.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.7. Ps 82,1 i 82,6 — `בְּקֶרֶב אֱלֹהִים` / `אֱלֹהִים אַתֶּם`
- **Odniesienie:** Ps 82,1; Ps 82,6
- **Tekst źródłowy:** `אֱלֹהִים נִצָּב בַּעֲדַת־אֵל בְּקֶרֶב אֱלֹהִים יִשְׁפֹּט` / `אֲנִי־אָמַרְתִּי אֱלֹהִים אַתֶּם` (WLC/OSHB)
- **Transliteracja:** *ʾĕlōhîm niṣṣāv baʿădat-ʾēl bəqerev ʾĕlōhîm yišpōṭ*
- **Przekład dosłowny:** Bóg staje w zgromadzeniu Bożym, pośrodku bogów sądzi / Ja rzekłem: bogami jesteście.
- **Propozycja BCC:** „Bóg staje w zgromadzeniu Bożym; pośrodku bogów sprawuje sąd:” (w. 1) i „«Ja rzekłem: Bogami jesteście i synami Najwyższego wy wszyscy!»” (w. 6).
- **Analiza:** Słowo `אֱלֹהִים` może oznaczać ziemskich sędziów/władców lub istoty duchowe/niebieskie nad narodami.
- **Uzasadnienie:** Zachowanie dosłownego „bogów / bogami” jest niezbędne ze względu na cytat samego Jezusa w J 10,34 („Bogami jesteście”) — bez narzucania w przekładzie zawężającej parafrazy „sędziowie”.
- **Alternatywy:** „pośrodku sędziów / możnych” (niezalecane wobec J 10,34).
- **Źródła:** `wlc/Ps.xml`, `data/bcc/chapters/PSA/082.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.8. Ps 83,13 — `כַגַּלְגַּל` (*ḵaggalgal*)
- **Odniesienie:** Ps 83,13 (MT 83,14)
- **Tekst źródłowy:** `אֱלֹהַי שִׁיתֵמוֹ כַגַּלְגַּל כְּקַשׁ לִפְנֵי־רוּחַ` (WLC/OSHB)
- **Transliteracja:** *ʾĕlōhay šîtēmô ḵaggalgal kəqaš lifnê-rûaḥ*
- **Przekład dosłowny:** Boże mój, uczyń ich jak wir/koło, jak plewy przed wiatrem.
- **Propozycja BCC:** „Mój Boże, uczyń ich jak wirujący pył, jak plewy przed wiatrem!”
- **Analiza:** `גַּלְגַּל` oznacza coś toczącego się w kółko: wirujący pył, toczący się wyschnięty oset (biegacz stepowy) lub koło.
- **Alternatywy:** „jak toczący się oset” / „jak koło”.
- **Źródła:** `wlc/Ps.xml`, `data/bcc/chapters/PSA/083.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.9. Ps 84,6 — `בְּעֵמֶק הַבָּכָא` oraz `מוֹרֶה`
- **Odniesienie:** Ps 84,6 (MT 84,7)
- **Tekst źródłowy:** `עֹבְרֵי בְּעֵמֶק הַבָּכָא מַעְיָן יְשִׁיתוּהוּ גַּם־בְּרָכוֹת יַעְטֶה מוֹרֶה` (WLC/OSHB)
- **Transliteracja:** *ʿōvərê bəʿēmeq habbāḵāʾ maʿyān yəšîtûhû gam-bərāḵôt yaʿṭeh môreh*
- **Przekład dosłowny:** przechodzący przez dolinę Baka/płaczu czynią ją źródłem; także błogosławieństwem okrywa wczesny deszcz/nauczyciel.
- **Propozycja BCC:** „Przechodzący przez Dolinę Płaczu zamieniają ją w źródło; także wczesny deszcz okrywa ją błogosławieństwem.”
- **Analiza:** `הַבָּכָא` — dolina drzew balsamu (Baka) lub płaczu; `מוֹרֶה` — wczesny deszcz jesienny lub nauczyciel (LXX).
- **Alternatywy:** „przez Dolinę Baka” / „nauczyciel okrywa błogosławieństwem”.
- **Źródła:** `wlc/Ps.xml`, `data/bcc/chapters/PSA/084.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.10. Ps 86,11 — `יַחֵד לְבָבִי` (*yaḥēd ləvāvî*)
- **Odniesienie:** Ps 86,11
- **Tekst źródłowy:** `יַחֵד לְבָבִי לְיִרְאָה שְׁמֶךָ` (WLC/OSHB)
- **Transliteracja:** *yaḥēd ləvāvî ləyirʾâ šəmeḵā*
- **Przekład dosłowny:** zjednocz moje serce, aby bało się Twojego imienia.
- **Propozycja BCC:** „zjednocz moje serce, aby bało się Twojego imienia!”
- **Analiza:** WLC czyta rdzeń `יחד` („zjednoczyć, uczynić niepodzielnym”); LXX czytała rdzeń `חדה` („rozraduj moje serce”).
- **Uzasadnienie:** Zgodnie z `BCC-DEC-002` zachowujemy lekcję WLC (zjednoczenie podzielonego ludzkiego serca w bojaźni Bożej).
- **Alternatywy:** „rozraduj moje serce” (za LXX).
- **Źródła:** `wlc/Ps.xml`, `data/bcc/chapters/PSA/086.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.11. Ps 87,7 i Ps 88,5 — `כְּחֹלְלִים` oraz `בַּמֵּתִים חָפְשִׁי`
- **Odniesienie:** Ps 87,7; Ps 88,5 (MT 88,6)
- **Tekst źródłowy:** `וְשָׁרִים כְּחֹלְלִים` (Ps 87,7) oraz `בַּמֵּתִים חָפְשִׁי` (Ps 88,5)
- **Propozycje BCC:** „I śpiewacy, i grający na fletach zaśpiewają: «Wszystkie moje źródła są w Tobie!»” (Ps 87,7) oraz „wśród umarłych porzucony” (Ps 88,5).
- **Analiza:** W Ps 87,7 `חֹלְלִים` może oznaczać grających na piszczałkach lub tańczących w korowodzie; w Ps 88,5 `חָפְשִׁי` („wolny/zwolniony”) w kontekście Szeolu wyraża bolesne odcięcie od świata żyjących („porzucony/wyłączony”).
- **Alternatywy:** „tańczący” (Ps 87,7) / „wolny wśród umarłych” (Ps 88,5).
- **Źródła:** `wlc/Ps.xml`, `data/bcc/chapters/PSA/087.json`, `088.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.12. Ps 89,17 — Ketiv `תרים` vs Qere `תָּרוּם`
- **Odniesienie:** Ps 89,17 (MT 89,18)
- **Tekst źródłowy:** `וּבִרְצֹנְךָ תָּרוּם קַרְנֵנוּ` (WLC/OSHB)
- **Propozycja BCC:** „a dzięki Twojemu upodobaniu wznosi się nasz róg!”
- **Analiza:** Ketiv `תרים` (Hiphil: „wywyższysz nasz róg”) vs Qere `תָּרוּם` (Qal: „wzniesie się nasz róg”, zbieżne z w. 24).
- **Źródła:** `wlc/Ps.xml`, `data/bcc/chapters/PSA/089.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

---

## 4. Kontrola Jakości (pkt 19 i pkt 28 Konstytucji BCC)

- Czy źródło zostało rzeczywiście zweryfikowane? **TAK** (`openscriptures/morphhb/wlc/Ps.xml` + `data/bible/PSA_73..89.json`).
- Czy zachowano 4 odrębne warstwy (Przekład / Oryginał / Głębia / Osobiście)? **TAK**, bez mieszania komentarzy w Warstwie I.
- Czy zachowano osobę, liczbę, adresata, modalność i emocjonalny ciężar (zwłaszcza lament Ps 74, 79, 88 i radość Ps 84, 87)? **TAK**.
- Czy wszystkie 17 rozdziałów pozostają w statusie roboczym (`draft`, `noindex`, `previewAllowed: false`) bez autopublikacji? **TAK**.
- Czy przeprowadzono niezależną recenzję ludzką? **NIE (`reviewStatus: "pending"`)** — oczekuje na biblistę hebraistę i decyzję L0.
