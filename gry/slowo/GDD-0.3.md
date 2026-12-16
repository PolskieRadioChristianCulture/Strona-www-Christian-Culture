# SŁOWO – The Word | GDD 0.3
Data: 2026-12-16. Christian Culture Gaming. Wytyczne fundatora dla wszystkich agentów @JOMA.

## Wizja
Wielopokoleniowa gra przygodowa 3D, w której gracze wcielają się w siebie jako odkrywców Biblii. Jedna rodzina, jedna przygoda, jedno Słowo. Filmowa, realistyczna oprawa; eksploracja, narracja, zagadki i współpraca. Nie rozwijać demonstracji przesuwania kwadratów jako docelowej gry.

## Priorytet: wspólny telewizor i telefony
Gospodarz uruchamia grę na TV (lub komputerze podłączonym do TV). Tworzy prywatną sesję; uczestnicy dołączają telefonami przez QR lub kod. Każdy wybiera bohatera lub bohaterkę, pseudonim, wiek i wygląd. TV pokazuje wspólny świat i drużynę, telefony służą jako kontrolery, osobiste mapy, ekwipunek, wskazówki i indywidualne zadania. Synchronizacja w czasie rzeczywistym, ponowne dołączenie po utracie połączenia, pauza gospodarza. Bez obowiązku instalacji aplikacji w pierwszej wersji. Współpraca zamiast eliminacji graczy.

## Dostępność
Tryby solo, we dwoje, rodzinny i z przyjaciółmi. Docelowo WWW/PWA, Android, iOS, tablety, Windows, macOS, Linux, Android/Google TV, Apple TV, Samsung/LG, konsole PlayStation/Xbox. Wspólny profil i zapis postępów. Wersje natywne zależne od testów, licencji i kosztów; nie obiecywać kompatybilności bez weryfikacji. Napisy, narracja, regulacja sterowania i tempa.

## Bohater i trudność
Animowany awatar 3D, personalizacja twarzy, włosów, ubioru; docelowo opcjonalna podobizna ze zdjęcia dorosłego za zgodą. Dzieci domyślnie gotowe awatary, prywatne sesje pod nadzorem rodzica. Nie publikować zdjęć ani danych rodzin w repozytorium. Minimalizacja danych, możliwość usunięcia, brak publicznego czatu dzieci. Wiek sugeruje trudność, nie blokuje wyboru: 5–7, 8–12, 13–17, 18+; seniorzy mają pełny dostęp i regulację tempa. Każdy uczestnik otrzymuje zadania adekwatne do umiejętności, bez stereotypowego podziału według płci. Nie punktować wiary.

## Pierwsza misja: Tajemnica pierwszego światła
Księga Rodzaju 1–2. Odkrywca (8 lat) otwiera księgę w komnacie, eksploruje świat stworzenia, rozpoznaje zwierzęta i porządkuje dni stworzenia. Dorośli otrzymują dodatkowe zagadki językowe i kontekstowe; rodzina wspólnie odkrywa znaczenie siódmego dnia. Narracja odróżnia fikcję gry od tekstu biblijnego. Zakończenie: rozmowa o wspólnym czasie z Bogiem. Docelowo 15–20 minut, pierwsza demonstracja może być krótsza.

## Architektura i ZERO COST
Kandydat do testów: Babylon.js/WebGL, opcjonalnie WebGPU, PWA, WebSocket; porównać Godot. Oddzielić silnik, treści misji, klient TV, klient kontrolera i autorytatywny stan sesji. Testować wydajność TV, opóźnienia, bezpieczeństwo kodów sesji i limity darmowej infrastruktury. Żadnych nowych kosztów bez zgody fundatora. Silnik i hosting nie są jeszcze zatwierdzone. Awatary ze zdjęć wymagają osobnego prototypu i audytu prywatności.

## Kamienie milowe i kryteria akceptacji
1. Kreator bohatera i profesjonalny kierunek artystyczny.
2. Prywatna sesja TV + co najmniej dwa telefony, QR/kod, ponowne połączenie.
3. Animowane postacie 3D, swobodny ruch, kamera i interakcje na wspólnym ekranie.
4. Jedna dopracowana lokacja z oświetleniem, dźwiękiem i narracją.
5. Indywidualne zadania dla dziecka i dorosłego, wspólny cel.
6. Kompletna misja rodzinna, test czterech uczestników.
7. Opcjonalne awatary ze zdjęć po audycie.
8. Rozszerzenie platform po testach.

## Koordynacja @JOMA
GitHub jest centralnym źródłem dokumentacji. Agenci przed pracą czytają aktualne wytyczne, zapisują decyzje i wyniki testów, zgłaszają blokery i nie deklarują funkcji jako gotowych bez demonstracji. Zmiany kodu przez osobne gałęzie i przegląd. Pierwszeństwo ma jakość krótkiego grywalnego fragmentu nad liczbą poziomów. Biblia Christian Culture integrowana w miarę zatwierdzania tekstu; sprawdzać prawa do materiałów. Dokument publiczny nie zawiera prywatnych zdjęć rodziny.
