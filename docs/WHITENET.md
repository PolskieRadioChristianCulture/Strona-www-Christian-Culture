# WhiteNet v1 — przekazanie do przeglądu

Portal PL /whitenet/ i EN /whitenet/en/ zawiera pięć sprawdzonych stron startowych, wyszukiwanie katalogowe, wspólne wyszukiwanie CC-ONE, opis misji, porównanie Darknet i WhiteNet, standard, FAQ oraz formularz propozycji i naruszeń. Katalog działa bez konta. Tematy mają statusy w whitenet/modules.json. Sekcje MVP korzystają z odnośników na jednej stronie na język. Wpisy występują w prerenderowanym HTML i w publicznym katalogu JSON. Przy aktualizacji redakcyjnej zmienić oba tłumaczenia, JSON i ItemList.

## Przegląd przed publikacją

- L0 potwierdza nazwę po sprawdzeniu znaków towarowych i zatwierdza politykę prywatności, podstawę przetwarzania, dane administratora i kanał realizacji praw użytkownika.
- Właściciel wyznacza redaktora i osobę zastępującą. Redaktor przegląda kolejkę D1 przez uprawniony panel Cloudflare tej samej organizacji. Sugestie pozostają prywatne. Zatwierdzony wpis wprowadza się w zwykłym pull requeście, a skargę weryfikuje z uwzględnieniem adresu i aktualnej treści. Określić datę kolejnego przeglądu katalogu.
- Przed podaniem adresu publicznie sprawdzić dostępność aplikacji, pełny proces moderacji, kontrast, klawiaturę, czytnik ekranu, telefony, Lighthouse, GSC i warstwę Cloudflare. WhiteKids i WhiteHealth wymagają odrębnej oceny. Uprawnione źródła CC, wyszukiwarka i wsparcie korzystają z istniejących usług.
- Dokumentacja wyszukiwania: [Google Search Central](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [Google SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [OpenAI crawlers](https://platform.openai.com/docs/bots), [Schema.org](https://schema.org/). Robots w repo zezwala na indeksowanie katalogu. Zasady botów treningowych pozostają decyzją L0. Sprawdzić dostęp zweryfikowanych botów na Cloudflare i w GSC po wydaniu.

## Przygotowanie i wycofanie

1. Zweryfikować aktualny zdalny main i scalony PR. Produkcyjną kompilację przeprowadzić standardowym procesem Pages z zachowaniem bramki wydania.
2. W odizolowanym środowisku testowym zastosować jedynie migrację 0090 w bazie CC_SUPPORT_DB i wprowadzić odrębny sekret WHITENET_RATE_SECRET. Po zgodzie L0 powtórzyć na produkcji. Nie umieszczać sekretu w kodzie. Formularz zwraca 503 bez działającej konfiguracji.
3. Uzgodnić obsługę dziennej kolejki i retencję. Kod usuwa klucze z poprzednich dni UTC i zgłoszenia starsze niż 90 dni przy kolejnych poprawnych żądaniach. Redakcja musi zapewnić czyszczenie w okresach bez ruchu. Daty w bazie korzystają z milisekund UTC. Do ręcznej kontroli wystarczą identyfikator, data, typ i stan. Szczegóły z opcjonalnym kontaktem odczytywać pojedynczo, gdy są potrzebne.
4. Sprawdzić formularze propozycji i naruszenia syntetycznym wpisem, kolejkę, URL HTTP, kanonikalia PL/EN, mapę witryny i prawdziwe przekierowania. Zdarzenia przez ccTrack nie zawierają treści zapytania ani pól formularza. Sprawdzić konfigurację gtag i zgody przed włączeniem pomiarów.
5. Rollback: przywrócić poprzednie zatwierdzone wydanie Pages lub wykonać revert commita. Prywatną kolejkę zachować zgodnie z polityką retencji i polityką dostępu. Wycofanie kodu nie wymaga usuwania tabeli.

Przyjęte środowisko: istniejący Pages i istniejące powiązanie D1, bez zakupu ani zmiany planu. Baza i limity produkcyjne wymagają sprawdzenia przed włączeniem.

## Wyniki lokalne 2026-12-04

- Chrome desktop 1440 px PL i emulacja mobilna 390 px EN: wyszukiwanie, pusty wynik, filtr, sortowanie, raport z wstępnie wypełnionym URL, odbiór 202 i brak poziomego przelewu. Sprawdzono lokalnie zgodę, rezygnację i ponowne wczytanie bez gtag po odmowie. Ruch zewnętrzny był blokowany w teście.
- node --test tests/whitenet.test.mjs: 2 PASS, rzeczywiste SQL w lokalnym SQLite z adapterem D1, limit, zgody, Origin, niedostępna konfiguracja, kanonikalia i spójność wpisów.
- test:cc-regression: 938 PASS, 1 SKIP. test:guardian: 0 naruszeń. test:mobile-premium: 25 PASS.
- test:cc-one: 50 PASS i 1 istniejący błąd na wyszukiwarka/index.html, gdzie baza origin/main używa wersji 20261202_6, a kontrola oczekuje 20261128_1. Obie strony WhiteNet używają wersji oczekiwanej przez kontrolę. Synchronizacja obu indeksów PASS.
- Odczyt stanu publicznego: /whitenet HTTP 404. Endpoint kolejki kalendarza zwraca HTTP 401 bez uwierzytelnienia. Brak pomiaru produkcyjnego D1, Cloudflare/WAF, Google Search Console i GA4. Brak odczytu Lighthouse i testu fizycznego telefonu.

## Próba wydania 2026-12-04

- Cloudflare Pages uruchomiony lokalnie z pełnym Workerem i fikcyjnym powiązaniem D1. Migracja 0090 wykonała trzy instrukcje. Zweryfikowano HTTP 308 dla obu adresów bez ukośnika, 200 dla adresów kanonicznych, robots i mapy WhiteNet oraz 404 dla nieistniejącej trasy. Nagłówki lokalne obejmowały nosniff, SAMEORIGIN, Referrer-Policy i Permissions-Policy.
- W przeglądarce 1440 px PL i 390 px EN sprawdzono klawiaturę, filtry, zgodę na pomiar, wysyłkę do testowego Workera i odczyt kolejki. Lokalny test redakcyjny zmienił syntetyczne zgłoszenia na accepted i rejected. Wpisy kolejki nie pojawiły się w katalogu.
- WhiteNet ładuje wspólne wyszukiwanie na żądanie z przycisku lub skrótu, pobiera moduł mobilnej nawigacji przy pierwszym otwarciu i otwiera wspólną nawigację z jednego przycisku plus w mobilnym nagłówku. W Chrome PL/EN sprawdzono przycisk 44 px, zamknięcie klawiszem Escape i powrót fokusu. Wczesna próba po ograniczeniu wspólnych widżetów, przed dołączeniem przycisku w nagłówku, dała w Lighthouse 13.0.1 PL i EN: Performance 99, Accessibility 100, SEO 100. LCP 2,2 s w obu wersjach, CLS 0,005 PL i 0,003 EN, TBT 0 ms. Zablokowano zewnętrzne żądania HTTPS. INP i 75. percentyl rzeczywistego ruchu wymagają danych z produkcji. Test klawiatury i Lighthouse nie stanowią pełnego audytu WCAG.
- Domknięto rozbieżność wersji CC-ONE w wyszukiwarce zgodnie z wartością stosowaną w artefakcie Pages i wyrównano Strażnika do Node.js 24 używanego przez drugi workflow. Pełne npm test lokalnie zaliczone. Zbudowano lokalny pakiet Pages z aktywną bramką gałęzi.
- Etap GO: L0 zatwierdza zasady prywatności i właściciela kolejki, sprawdzenie nazwy przed promocją oraz aktywację produkcyjnej konfiguracji D1. Po wydaniu wymagane są sprawdzenia domeny HTTPS, WAF i indeksowania, rzeczywistego odbioru GA4/GSC oraz potwierdzenie retencji i uprawnień redakcyjnych. Lokalna próba nie wysyłała zgłoszeń do chmury ani zdarzeń do Google i nie wygenerowała dodatkowych kosztów.


## Przejęcie i przebudowa FULL PREMIUM (Antigravity, 2026-12-04)

- Zsynchronizowano gałąź `feat/whitenet-v1` z aktualnym `origin/main` (w tym indeksy `szukaj/catalog.json` i `data/cc-search-index.json`).
- Przebudowano `whitenet/style.css`, `whitenet/index.html`, `whitenet/en/index.html` oraz `whitenet/app.js` do kanonicznej palety Christian Culture (`JOMA-STD-CINEMA-BW-20261202` + `JOMA-D052`): czysta biel redakcyjna, kinowa czerń `#0A0A0B` dla karty Darknet, pomarańcz CTA `#FF7A00` z białym tekstem `#FFFFFF` i dyskretne złoto `#C4A35A`, bez niebieskich/granatowych akcentów, z zachowaniem pełnego zestawu kontraktów SEO/GEO/A11y/CC-ONE i prywatnej kolejki D1.
