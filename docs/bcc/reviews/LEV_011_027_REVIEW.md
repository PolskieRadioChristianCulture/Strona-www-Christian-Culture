# Zbiorczy Raport Translatorski i Audyt Konstytucyjny — Kpł 11–27 (`data/bcc/chapters/LEV/011..027.json`)

**Zakres:** Faza 7 planu BCC — Trzecia Księga Mojżeszowa (Księga Kapłańska), rozdziały 11–27 (`17` rozdziałów, `607` wersetów kanonicznych; domknięcie całej księgi Kpł `1–27` = `859` wersetów po publikacji `LEV 1–10` w `v0.10.0` na `origin/main`)  
**Pliki kanoniczne:** `data/bcc/chapters/LEV/011.json` .. `data/bcc/chapters/LEV/027.json`  
**Wersja robocza:** `v0.11.0` (`status: "draft"`, `reviewStatus: "pending"`, `previewAllowed: false`, `noindex`)  
**Podstawa normatywna:** `docs/bcc/BCC_TRANSLATION_CONSTITUTION.md` (v1.0, pkt 5.3, 15, 16, 18, 19, 20, 21, 23, 25, 26, 28) oraz decyzje L0 `BCC-DEC-002`, `BCC-DEC-004`, `BCC-DEC-005`  
**Źródło tekstualne:** Oficjalny korpus `WLC / OSHB` (`openscriptures/morphhb`, `wlc/Lev.xml`, CC BY 4.0) + lokalny korpus `data/bible/LEV_11..27.json`, `data/bible/glosy-pl.json`  
**Data:** 2026-12-21  
**Audytor pomocniczy:** Antigravity (autokontrola AI — zgodnie z pkt 25 Konstytucji nie zastępuje niezależnej recenzji ludzkiej biblisty hebraisty)

---

## 1. Status Ogólny Partii Kpł 11–27 i Stan Repo

- **Kompletność źródłowa (`VERIFIED_OFFICIAL_WLC_MORPHHB`):** Wszystkie `17` rozdziałów (`LEV 11–27`, `607` wersetów kanonicznych) zweryfikowano w 100% przeciw oficjalnemu `openscriptures/morphhb/wlc/Lev.xml` (CC BY 4.0). `0` luk tekstowych, `0` angielskich glos w Warstwie II (`100%` polskich glos RTL).
- **Wykryte i rozwiązane miejsca Ketiv/Qere:** W lokalnych plikach `data/bible/LEV_11..27.json` brakowało `4` słów Ketiv/Qere (pominiętych przez dawny importer MojaBiblia w `11:21`, `16:21`, `21:5`, `25:30`). Wszystkie `4` tokeny odzyskano bezpośrednio z `<note type="variant">` w `wlc/Lev.xml`, przełożono i udokumentowano w `originalLayer`, `footnotes` oraz `variants` (brak statusu `BLOCKED` / `RED`).
- **Zgodność terminologiczna z Kpł 1–10 (`origin/main` `v0.10.0`):** Zachowano spójność słownikową z opublikowanymi rozdziałami `LEV 1–10` (`PAN` dla `JHWH`, `Namiot Spotkania`, `ofiara całopalna`, `ofiara pokarmowa`, `ofiara wspólnoty`, `ofiara za grzech`, `ofiara za winę`, `ofiara ogniowa`, `przebłaganie`, `dar podniesienia`, `ofiara kołysana`, `miła woń dla PANA`, `Trzecia Księga Mojżeszowa`, `slug: "kaplanska"`).
- **Brak autopublikacji (pkt 26):** Wszystkie `17` rozdziałów pozostają w statusie `draft` (`previewAllowed: false`, `allowUnreviewedPublication: false`, `noindex`).
- **Kontekst synchronizacji repozytorium:** Na `origin/main` (`9a4c65f0`) opublikowano już `576` rozdziałów (`32` księgi: Fazy 1–6 w całości oraz `GEN 1–50`, `EXO 1–40`, `LEV 1–10` w Fazie 7; `0` rozdziałów ze statusem `editor_approved`). Niniejsza partia `LEV 11–27` domyka trzecią księgę Pięcioksięgu na etapie roboczym `draft`.

---

## 2. Audyt 4 Przypadków Ketiv / Qere z WLC (`openscriptures/morphhb`)

| Werset | Ketiv | Qere (WLC) | Zapis i dokumentacja w BCC |
|---|---|---|---|
| `Kpł 11,21` | `לא` („nie”) | `לוֹ` („które mają / dla nich”) | Qere („które mają nad swoimi nogami golenie skoczne”), `variant.LEV.11.21.kq`, przypis `[1]` |
| `Kpł 16,21` | `ידו` („jego ręka”) | `יָדָיו` („obie jego ręce”) | Qere („obie swoje ręce”), `variant.LEV.16.21.kq`, przypis `[2]` |
| `Kpł 21,5` | `יקרחה` (3 os. l. poj. ż.) | `יִקְרְחוּ` (3 os. l. mn.) | Qere („nie będą wygalać łysiny”), `variant.LEV.21.5.kq`, przypis `[1]` |
| `Kpł 25,30` | `לא` („nie”) | `לוֹ` („które ma [mur]”) | Qere („w mieście, które ma mur”), `variant.LEV.25.30.kq`, przypis `[2]` |

---

## 3. Decyzje Translatorskie `YELLOW` do Rozstrzygnięcia L0 (pkt 21 Konstytucji)

### 3.1. Kpł 11,13–19; 11,29–30 — Nazwy ptaków drapieżnych i małych stworzeń
- **Odniesienie:** Kpł 11,13–19; 11,29–30
- **Tekst źródłowy:** `הַנֶּשֶׁר ... הַפֶּרֶס ... הָעָזְנִיָּה ... הַתִּנְשֶׁמֶת ... הַכֹּחַ ... הַלְּטָאָה ... הַחֹמֶט` (WLC/OSHB)
- **Transliteracja:** *hannešer, happeres, hāʿozniyyâ, hattinšemet, hakkōaḥ, halləṭāʾâ, haḥōmeṭ*
- **Przekład dosłowny:** orzeł/sęp, orłosęp, rybołów, sowa/kameleon, waran, jaszczurka, scynk.
- **Propozycja BCC:** „orzeł, orłosęp i rybołów... sowa biała, pelikan i ścierwnik... gekon, waran, jaszczurka piaskowa, scynk i kameleon”.
- **Analiza:** Wiele z tych hebrajskich nazw zoologicznych to hapaksy lub wyrazy występujące wyłącznie w Kpł 11 i Pwt 14. W leksykografii istnieją warianty identyfikacji ornitologicznej i herpetologicznej (np. `תִּנְשֶׁמֶת` w w. 18 jako sowa biała/ibis vs w w. 30 jako kameleon).
- **Uzasadnienie:** Wybrano gatunki fauny bliskowschodniej najlepiej poświadczone we współczesnych słownikach biblijnych i odróżniono homonim w w. 18 (ptak) i w. 30 (gad).
- **Wierność relacyjna / emocjonalna:** Zachowuje precyzję i powagę katalogu oddzielającego pokarmy ludu przymierza.
- **Alternatywy:** Wprowadzenie starszych tradycyjnych nazw polskich (np. „sęp” zamiast „orzeł”, „jeż” zamiast „kret/łasica”, „jaszczurka” zbiorczo).
- **Ryzyko interpretacyjne:** Niskie — nie zmienia normy teologicznej ani zasady ogólnej z w. 46–47.
- **Źródła:** `wlc/Lev.xml`, `data/bible/LEV_11.json`, `study.lev11.taxonomy`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.2. Kpł 11,21 — Ketiv `לא` vs Qere `לוֹ`
- **Odniesienie:** Kpł 11,21
- **Tekst źródłowy:** `אֲשֶׁר־לוֹ כְרָעַיִם מִמַּעַל לְרַגְלָיו` (Qere WLC)
- **Transliteracja:** *ʾăšer-lô ḵərāʿayim mimmaʿal ləraglāyw*
- **Przekład dosłowny:** które mają golenie powyżej swoich nóg.
- **Propozycja BCC:** „jedynie te, które mają nad swoimi nogami golenie skoczne do skakania po ziemi”.
- **Analiza:** Ketiv `לא` („nie mają”) stoi w sprzeczności z wprowadzeniem „jedynie” (`אַךְ`) i wyliczeniem owadów skaczących w w. 22; masoreckie Qere `לוֹ` potwierdzone jest przez LXX, SP i Targumy.
- **Uzasadnienie:** Zgodne z przyjętym standardem krytycznym WLC/OSHB i jawnym wariantem `variant.LEV.11.21.kq`.
- **Wierność relacyjna / emocjonalna:** Zachowuje spójność instrukcji.
- **Alternatywy:** Opatrzenie gwiazdką lektury Ketiv (niezalecane w Warstwie I).
- **Ryzyko interpretacyjne:** Znikome — udokumentowane w przypisie `[1]`.
- **Źródła:** `wlc/Lev.xml`, `variant.LEV.11.21.kq`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.3. Kpł 13,2 (i rozdz. 13–14) — Termin `צָרַעַת` (*ṣāraʿat*)
- **Odniesienie:** Kpł 13,2–59; 14,1–57
- **Tekst źródłowy:** `נֶגַע צָרָעַת` (WLC/OSHB)
- **Transliteracja:** *negaʿ ṣārāʿat*
- **Przekład dosłowny:** plaga / znamię trądu (złośliwej choroby skóry lub pleśni).
- **Propozycja BCC:** „znamię trądu” / „trąd”.
- **Analiza:** Hebrajskie `צָרַעַת` obejmuje nie tylko chorobę Hansena (współczesny trąd kliniczny), ale szerokie spektrum przewlekłych zmian skórnych, a także wykwity pleśni na wełnie, lnie, skórze i murach domów (13,47–59; 14,33–53).
- **Uzasadnienie:** Zachowano zrozumiałe, historyczne określenie polskie „trąd / znamię trądu”, wyjaśniając pełny zakres medyczno-rytualny w Warstwie III (`study.lev13.tsaraat`) i przypisie `[1]`.
- **Wierność relacyjna / emocjonalna:** Oddaje grozę choroby i bolesnego wykluczenia z obozu bez technicznego żargonu medycznego.
- **Alternatywy:** „złośliwa choroba skóry” (dla człowieka) oraz „pleśń” (dla tkanin i domów) — rozbija jedność jednego pojęcia hebrajskiego łączącego rozdz. 13 i 14.
- **Ryzyko interpretacyjne:** Umiarkowane — zabezpieczone przypisem `[1]` i notatką `study.lev13.tsaraat`.
- **Źródła:** `wlc/Lev.xml`, `data/bcc/chapters/LEV/013.json`, `014.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.4. Kpł 16,8; 16,10; 16,26 — `עֲזָאזֵל` (*ʿăzāʾzēl*)
- **Odniesienie:** Kpł 16,8; 16,10; 16,26
- **Tekst źródłowy:** `וְגוֹרָל אֶחָד לַעֲזָאזֵל` (WLC/OSHB)
- **Transliteracja:** *wəgôrāl ʾeḥād laʿăzāʾzēl*
- **Przekład dosłowny:** i jeden los dla Azazela.
- **Propozycja BCC:** „a jeden los dla Azazela”.
- **Analiza:** Trzy główne nurty interpretacji: (1) imię własne istoty/demona pustyni (wobec przyimka `לְ` paralelnego z `לַיהוָה`), (2) „kozioł oddalenia” (`עֵז אֹזֵל`, LXX *ἀποπομπαῖος*), (3) nazwa skalistego pustkowia.
- **Uzasadnienie:** Transliteracja „Azazel” nie przesądza sporu egzegetycznego w samym tekście Pisma Świętego (zgodnie z pkt 14 Konstytucji) i pozostawia wyjaśnienie Warstwie III (`study.lev16.azazel`).
- **Wierność relacyjna / emocjonalna:** Zachowuje tajemniczą powagę Dnia Przebłagania.
- **Alternatywy:** „dla kozła oddalenia” / „na całkowite usunięcie”.
- **Ryzyko interpretacyjne:** Zabezpieczone przypisem `[1]` oraz `study.lev16.azazel`.
- **Źródła:** `wlc/Lev.xml`, `data/bcc/chapters/LEV/016.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.5. Kpł 17,7 — `לַשְּׂעִירִם` (*laśśəʿîrîm*)
- **Odniesienie:** Kpł 17,7
- **Tekst źródłowy:** `וְלֹא־יִזְבְּחוּ עוֹד אֶת־זִבְחֵיהֶם לַשְּׂעִירִם` (WLC/OSHB)
- **Transliteracja:** *wəlōʾ-yizbəḥû ʿôd ʾet-zivḥêhem laśśəʿîrîm*
- **Przekład dosłowny:** i nie będą już składać ofiar rzeźnych kozłom.
- **Propozycja BCC:** „I nie będą już dłużej składać swoich ofiar rzeźnych kozłom, za którymi uprawiają cudzołóstwo duchowe”.
- **Analiza:** `שְׂעִירִם` oznacza dosłownie „kozły / kosmate istoty”, czyli bożki pustynne lub demony wyobrażane w kształcie kozłów (por. 2 Krn 11,15; Iz 13,21).
- **Uzasadnienie:** Zachowano wierny obraz „kozłom” w Warstwie I z doprecyzowaniem kontekstowym w przypisie `[1]`.
- **Wierność relacyjna / emocjonalna:** Podkreśla ostrość sprzeciwu wobec bałwochwalstwa („cudzołóstwo duchowe”).
- **Alternatywy:** „bożkom kozłowym” / „demonom pustynnym”.
- **Ryzyko interpretacyjne:** Niskie — wyjaśnione w przypisie `[1]`.
- **Źródła:** `wlc/Lev.xml`, `data/bcc/chapters/LEV/017.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.6. Kpł 19,18; 19,34 — `וְאָהַבְתָּ` („będziesz kochał” vs „będziesz miłował”)
- **Odniesienie:** Kpł 19,18; Kpł 19,34
- **Tekst źródłowy:** `וְאָהַבְתָּ לְרֵעֲךָ כָּמוֹךָ` / `וְאָהַבְתָּ לוֹ כָּמוֹךָ` (WLC/OSHB)
- **Transliteracja:** *wəʾāhavtā lərēʿăḵā kāmôḵā*
- **Przekład dosłowny:** i będziesz kochał/miłował swego bliźniego jak samego siebie.
- **Propozycja BCC:** „lecz będziesz kochał swego bliźniego jak siebie samego” (w. 18) i „będziesz go kochał jak siebie samego” (w. 34).
- **Analiza:** W `BCC-DEC-009` dla `1JN` pozostawiono „miłować” z zaznaczeniem decyzji po recenzji ludzkiej; w `BCC_LEXICON.json` dla `אָהַב` wskazano oba odpowiedniki („kochać, miłować”). Współczesne „kochać” brzmi bezpośrednio i osobowo, natomiast „miłować” nawiązuje do tradycyjnego brzmienia przykazania miłości.
- **Uzasadnienie:** Zaproponowano bezpośrednie, serdeczne „kochał” z jawnym zgłoszeniem wariantu stylistycznego L0 do uzgodnienia w skali całych 66 ksiąg.
- **Wierność relacyjna / emocjonalna:** Najwyższa — serce przykazania o braku zemsty i o przyjęciu przybysza.
- **Alternatywy:** „będziesz miłował swego bliźniego jak siebie samego”.
- **Ryzyko interpretacyjne:** Brak różnicy doktrynalnej; decyzja czysto stylistyczno-spójnościowa dla L0.
- **Źródła:** `wlc/Lev.xml`, `data/bcc/BCC_LEXICON.json`, `docs/bcc/BCC_DECISIONS.md#BCC-DEC-009`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.7. Kpł 20,17 — Homonim `חֶסֶד` II (*ḥesed* = „hańba”)
- **Odniesienie:** Kpł 20,17
- **Tekst źródłowy:** `חֶסֶד הוּא` (WLC/OSHB)
- **Transliteracja:** *ḥesed hûʾ*
- **Przekład dosłowny:** hańba / rzecz haniebna to jest.
- **Propozycja BCC:** „jest to hańba”.
- **Analiza:** Rzadki homonim `חֶסֶד` II („hańba / zniewaga”, por. Prz 14,34; aram. *ḥisdā*), całkowicie odrębny od przymierzowego `חֶסֶד` I („wierna miłość”).
- **Uzasadnienie:** Kontekst zakazu kazirodztwa jednoznacznie wyklucza sens „łaski” i wymaga oddania „hańba”.
- **Wierność relacyjna / emocjonalna:** Zachowuje bezkompromisową ostrość sądu.
- **Alternatywy:** „haniebny czyn” / „sromota”.
- **Ryzyko interpretacyjne:** Zabezpieczone przypisem `[1]` i `study.lev20.chesed_homonym`.
- **Źródła:** `wlc/Lev.xml`, `data/bcc/chapters/LEV/020.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.8. Kpł 21,4 — `בַּעַל בְּעַמָּיו` (*baʿal bəʿammāyw*)
- **Odniesienie:** Kpł 21,4
- **Tekst źródłowy:** `לֹא יִטַּמָּא בַּעַל בְּעַמָּיו לְהֵחַלּוֹ` (WLC/OSHB)
- **Transliteracja:** *lōʾ yiṭṭammāʾ baʿal bəʿammāyw ləhēḥallô*
- **Przekład dosłowny:** nie zanieczyści się pan/mąż/zwierzchnik pośród swego ludu, aby się zbezcześcić.
- **Propozycja BCC:** „Nie będzie się zanieczyszczał jako zwierzchnik pośród swego ludu, aby się nie zbezcześcić”.
- **Analiza:** `בַּעַל` bywa rozumiane jako „mąż (żony)” — zakaz opłakiwania żony (wobec wcześniejszego wyliczenia krewnych krwi w w. 2–3) albo jako „zwierzchnik / przywódca” pośród ludu (status kapłana).
- **Uzasadnienie:** Oddanie „jako zwierzchnik pośród swego ludu” odpowiada bezpośredniemu zestawieniu `בַּעַל בְּעַמָּיו` bez dopisywania słowa „żona”, którego brak w wersecie.
- **Wierność relacyjna / emocjonalna:** Zachowuje powagę urzędu kapłańskiego.
- **Alternatywy:** „jako mąż [nawet za swoją żonę] pośród swego ludu”.
- **Ryzyko interpretacyjne:** Umiarkowane — do decyzji redaktora L0.
- **Źródła:** `wlc/Lev.xml`, `data/bcc/chapters/LEV/021.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.9. Kpł 23,2; 23,11 — `מִקְרָא־קֹדֶשׁ` i `מִמָּחֳרַת הַשַּׁבָּת`
- **Odniesienie:** Kpł 23,2–37; 23,11
- **Tekst źródłowy:** `מִקְרָאֵי קֹדֶשׁ` (w. 2) oraz `מִמָּחֳרַת הַשַּׁבָּת` (w. 11)
- **Przekład dosłowny:** święte zwołania / nazajutrz po szabacie.
- **Propozycja BCC:** „święte zgromadzenia” oraz „nazajutrz po szabacie”.
- **Analiza:** W w. 11 zachowano dosłowne „nazajutrz po szabacie” bez narzucania w przekładzie późniejszego sporu między faryzeuszami a saduceuszami o to, czy chodzi o dzień po pierwszym dniu Przaśników, czy o niedzielę w trakcie oktawy święta.
- **Uzasadnienie:** Pełna neutralność doktrynalna i historyczna zgodnie z pkt 14 Konstytucji.
- **Alternatywy:** „święte zwołania” zamiast „święte zgromadzenia”.
- **Źródła:** `wlc/Lev.xml`, `data/bcc/chapters/LEV/023.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.10. Kpł 24,16 — MT `נֹקֵב` vs LXX *ὀνομάζων*
- **Odniesienie:** Kpł 24,16
- **Tekst źródłowy:** `וְנֹקֵב שֵׁם־יְהוָה מוֹת יוּמָת` (WLC/OSHB)
- **Transliteracja:** *wənōqēv šēm-YHWH môt yûmāt*
- **Przekład dosłowny:** a znieważający/przebijający imię PANA śmiercią umrze.
- **Propozycja BCC:** „Kto znieważa imię PANA, poniesie śmierć”.
- **Analiza:** W kontekście w. 11 („znieważył Imię i przeklął”) `נקב` oznacza lżenie lub złorzeczenie Imieniu, podczas gdy LXX *ὀνομάζων* („wymawiający Imię”) stała się podstawą zakazu wymawiania Tetragramu.
- **Uzasadnienie:** Wierność tekstowi masoreckiemu (WLC) z pełnym odnotowaniem wariantu LXX w `variant.LEV.24.16.noqev` i przypisie `[1]`.
- **Alternatywy:** „Kto bluźni imieniu PANA”.
- **Źródła:** `wlc/Lev.xml`, `variant.LEV.24.16.noqev`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.11. Kpł 26,21; 26,34 — `קֶרִי` oraz `רָצָה` II
- **Odniesienie:** Kpł 26,21–28, 34, 40–43
- **Tekst źródłowy:** `וְאִם־תֵּלְכוּ עִמִּי קֶרִי` / `אָז תִּרְצֶה הָאָרֶץ אֶת־שַׁבְּתֹתֶיהָ` (WLC/OSHB)
- **Przekład dosłowny:** jeśli pójdziecie ze Mną w sprzeciwie / wtedy ziemia spłaci swoje szabaty.
- **Propozycja BCC:** „będziecie postępować wobec Mnie z przekorą” oraz „ziemia spłaci swoje szabaty / spłacą swoją winę”.
- **Analiza:** `קֶרִי` występuje wyłącznie w Kpł 26 i oznacza zarówno „przypadkowość / lekceważenie”, jak i „świadomą przekorę / wrogie zderzenie”. Z kolei `רָצָה` II w w. 34, 41, 43 oznacza „spłacić zaległość / zadośćuczynić”.
- **Alternatywy:** „postępować ze Mną wrogo / obojętnie” oraz „odpokutują swoją winę”.
- **Źródła:** `wlc/Lev.xml`, `data/bcc/chapters/LEV/026.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

### 3.12. Kpł 27,28–29 — `חֵרֶם` (*ḥērem*)
- **Odniesienie:** Kpł 27,21, 28–29
- **Tekst źródłowy:** `אַךְ־כָּל־חֵרֶם אֲשֶׁר יַחֲרִם אִישׁ לַיהוָה` (WLC/OSHB)
- **Przekład dosłowny:** tylko wszelka rzecz obłożona klątwą/nieodwołalnie poświęcona, którą poświęci człowiek dla PANA.
- **Propozycja BCC:** „nic bezwarunkowo poświęconego, co człowiek bezwarunkowo poświęci PANU... w. 29: Każdy człowiek bezwarunkowo poświęcony, który został obłożony klątwą spośród ludzi, nie będzie wykupiony — poniesie śmierć”.
- **Analiza:** `חֵרֶם` łączy dwa aspekty: całkowite, nieodwołalne oddanie Bogu (w. 28) oraz sądowe wykluczenie/klątwę na zagładę (w. 29).
- **Alternatywy:** „obłożone klątwą poświęcenia”.
- **Źródła:** `wlc/Lev.xml`, `data/bcc/chapters/LEV/027.json`.
- **Status:** `YELLOW`
- **Decyzja L0:** oczekuje

---

## 4. Otwarta Decyzja Ekosystemowa z `docs/bcc/BCC_DECISIONS.md`

- **`BCC-DEC-007` (`pending_l0`):** Docelowa licencja publiczna przekładu BCC (CC BY-NC-SA / CC BY-ND / własna licencja misyjna) — pozostaje `pending_l0` (nie blokuje prac roboczych `draft`, lecz wymaga rozstrzygnięcia przed ostatecznym zamknięciem wydań).

---

## 5. Kontrola Jakości (pkt 19 i pkt 28 Konstytucji BCC)

- Czy źródło zostało rzeczywiście zweryfikowane? **TAK** (`openscriptures/morphhb/wlc/Lev.xml` CC BY 4.0 + `data/bible/LEV_11..27.json`, `607/607` wersetów, `4/4` miejsca Ketiv/Qere odzyskane i opisane).
- Czy zachowano 4 odrębne warstwy (`Przekład` / `Oryginał` / `Głębia` / `Osobiście`)? **TAK** (`0` angielskich glos w Warstwie II, brak komentarza w Warstwie I).
- Czy zachowano osobę, liczbę, adresata, modalność i gatunek prawno-liturgiczny oraz błogosławieństwa/ostrzeżenia Kpł 26? **TAK**.
- Czy wszystkie `17` rozdziałów pozostają w statusie roboczym (`draft`, `noindex`, `previewAllowed: false`) bez autopublikacji? **TAK**.
- Czy przeprowadzono niezależną recenzję ludzką? **NIE (`reviewStatus: "pending"`)** — oczekuje na biblistę hebraistę i decyzję L0.
