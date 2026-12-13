# Rodzina — logowanie Google, etap 1: wdrożenie i prywatność

Data: 2026-12-13. Status: przygotowane na gałęzi `rodzina-logowanie-google-etap1`, **nie wdrożone na produkcję** (decyzja Czarka po weryfikacji).

## Co zawiera etap 1

- Przycisk „Zaloguj się kontem Google" w aplikacji Rodzina (to samo konto ekosystemu Christian Culture, Firebase `lumina-cc`).
- Głowa rodziny zakłada swoją rodzinę (nazwa rodziny). Pokój rodzinny ma identyfikator równy UID właściciela, więc jedno konto zakłada maksymalnie jedną rodzinę.
- Limit rodziny: **8 członków** (reguły i klient Luminy).
- Dane planera (kalendarz, zadania, zakupy, posiłki, ważne daty, modlitwa, budżet) zapisują się prywatnie w Firestore jako podkolekcja `planner_sections` pokoju rodzinnego. Dostęp: właściciel i zaakceptowani członkowie. Planer **nie wymaga PIN-u** (PIN nadal chroni czat rodzinny w Luminie).
- Bez logowania aplikacja działa jak dotychczas, w trybie demo.
- Zdjęcie rodziny nadal tylko lokalnie w przeglądarce.
- Wylogowanie i komunikaty błędów po polsku.

## Kolejność wdrożenia (ważne)

1. **Najpierw reguły Firestore**, potem strona. Jeśli strona wejdzie przed regułami, logowanie zadziała, ale zakładanie rodziny i zapis danych zwrócą błąd uprawnień (aplikacja pokaże zrozumiały komunikat).
2. Wdrożenie reguł (osoba z dostępem do projektu Firebase `lumina-cc`):
   - konsola Firebase → Firestore Database → Reguły → wkleić zawartość `firestore.rules` z tej gałęzi → Opublikuj, **albo**
   - lokalnie: `firebase deploy --only firestore:rules` (projekt `lumina-cc`).
3. Sprawdzić autoryzowane domeny: konsola Firebase → Authentication → Settings → Authorized domains. Domena `polskieradio.cc` powinna już być dopisana (logowanie działa na niej w TopTEN); jeśli jej nie ma, dodać `polskieradio.cc` i `www.polskieradio.cc`.
4. Testy reguł przed wdrożeniem (emulator, dane syntetyczne):
   - konfiguracja emulatora rodziny na porcie 8311 (jak dotychczas dla `tests/lumi-family-rules.test.mjs`),
   - `node --test tests/lumi-family-rules.test.mjs`.
5. Po wdrożeniu reguł: połączyć gałąź do `main` (produkcja wdraża się automatycznie przez Cloudflare Pages).
6. Test ręczny: zalogować się na polskieradio.cc/rodzina, założyć rodzinę, dodać zadanie, odświeżyć stronę, sprawdzić zapis; wylogować się i potwierdzić tryb demo.

## Koszty (ZERO COST)

- Firebase Auth i Firestore w darmowych limitach; jedna rodzina to dziesiątki operacji dziennie.
- Projekt jest najpewniej na planie Blaze (Cloud Functions). **Rekomendacja:** ustawić alert budżetowy w Google Cloud (Billing → Budgets & alerts), np. 5 zł miesięcznie, żeby przekroczenie limitów nie zaskoczyło rachunkiem. Nie wdrażamy żadnych płatności.

## Szkic informacji o przetwarzaniu danych (do akceptacji Czarka, nie publikować bez zgody)

> **Twoje dane w aplikacji Rodzina**
> Gdy logujesz się kontem Google, przechowujemy: identyfikator konta, nazwę i adres e-mail z konta Google oraz dane, które sam wpisujesz do planera (kalendarz, zadania, zakupy, posiłki, ważne daty, intencje modlitwy, budżet). Dane planera widzą wyłącznie członkowie Twojej rodziny. Dane przechowuje Google w usłudze Firebase (Firestore) w ramach projektu Christian Culture. Zdjęcie rodziny nie jest wysyłane na serwer — zostaje w Twojej przeglądarce. Nie sprzedajemy danych i nie używamy ich do reklam.
>
> **Usunięcie konta i danych:** możesz poprosić o usunięcie swojej rodziny i wszystkich jej danych, pisząc do administratora Christian Culture. Po potwierdzeniu tożsamości usuniemy pokój rodzinny wraz z danymi planera. Członek rodziny może w każdej chwili opuścić rodzinę; głowa rodziny może usuwać członków.
>
> Administratorem danych jest Fundacja Christian Culture (w organizacji) / Cezary Rogowski. Masz prawo dostępu do danych, ich sprostowania, usunięcia i przeniesienia.

Uwagi do decyzji Czarka: adres kontaktowy do wniosków o usunięcie danych, ostateczny administrator (fundacja po rejestracji), region bazy Firestore (preferowana UE), retencja kopii zapasowych.

## Etap 2 (następny krok)

Zaproszenia linkiem: głowa rodziny generuje jednorazowy, krótko ważny link; zaproszona osoba loguje się Google, akceptuje i dołącza (limit 8). Wymaga tokenów zaproszeń (haszowanych) i funkcji serwerowej do ich realizacji albo ostrożnego otwarcia w regułach — do decyzji po etapie 1.
