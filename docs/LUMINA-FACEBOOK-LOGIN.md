# LUMINA — logowanie przez Facebooka (instrukcja włączenia)

Stan na 2026-12-30: kod jest gotowy (przycisk „Kontynuuj z Facebookiem” w modalu
logowania LUMINA i na stronie `/lumina-login`, Firebase `FacebookAuthProvider`,
zakresy tylko `public_profile` i opcjonalny `email`). Dopóki dostawca Facebook
nie zostanie włączony w panelach Meta i Firebase, przycisk uczciwie informuje,
że logowanie przez Facebooka nie jest jeszcze włączone, i kieruje do Google
albo e-maila. Logowanie Google działa bez zmian.

**Sekret aplikacji (App Secret) wpisuje wyłącznie administrator w panelach
Meta i Firebase. Sekretu nie wolno wpisywać do kodu, repozytorium ani czatu.**

## Zasady prywatności w kodzie

- Nowy profil z Facebooka startuje jako **prywatny** (`visibility: private`),
  bez publicznego powitania i bez wpisu w karuzeli społeczności.
- Imię i zdjęcie z Facebooka są **tylko propozycją** w kreatorze profilu:
  imię jest wstępnie wpisane do poprawki, zdjęcie trzeba samemu wybrać
  przyciskiem „Użyj zdjęcia z Facebooka (propozycja)” i zapisać profil.
  Do bazy profilu nie trafiają przed zatwierdzeniem przez użytkownika.
- E-mail z Facebooka jest opcjonalny i nie trafia do publicznego profilu.
- Dopiero ukończenie kreatora profilu zmienia widoczność na publiczną.
- Konflikt kont (ten sam e-mail, inna metoda) pokazuje komunikat po polsku:
  najpierw zaloguj się dotychczasową metodą, potem połącz Facebooka z kontem
  funkcją `linkFacebookAccount()` (gotowa w `lumina-db.js`; osobnego ekranu
  ustawień konta z łączeniem dostawców w LUMINA jeszcze nie ma).

## Krok 1 — aplikacja w Meta for Developers

1. Wejdź na https://developers.facebook.com/apps i zaloguj się kontem
   administrującym stroną Christian Culture.
2. „Create App” (Utwórz aplikację) → typ umożliwiający Facebook Login
   (np. „Consumer” / „Authenticate and request data from users with
   Facebook Login”) → nazwa aplikacji, np. **LUMINA Christian Culture**,
   e-mail kontaktowy administracji.
3. W aplikacji dodaj produkt **Facebook Login** („Add Product” →
   „Facebook Login” → „Set Up” → platforma „Web”).
4. W „Facebook Login → Settings” (Ustawienia) wpisz:
   - **Valid OAuth Redirect URIs** (ważne adresy przekierowania OAuth):
     `https://lumina-cc.firebaseapp.com/__/auth/handler`
   - Włącz: „Client OAuth Login”, „Web OAuth Login” oraz
     „Enforce HTTPS” (wymuszaj HTTPS).
   - Zapisz zmiany („Save Changes”).
5. W „Settings → Basic” (Ustawienia podstawowe) uzupełnij:
   - **App Domains** (domeny aplikacji): `polskieradio.cc`
   - **Privacy Policy URL** (adres polityki prywatności): istniejący,
     publicznie działający adres polityki prywatności serwisu
     (sprawdź, czy otwiera się bez logowania).
   - **User Data Deletion** (usuwanie danych użytkownika): adres strony
     z instrukcją usunięcia konta/danych albo adres zwrotny, jeśli serwis
     taki posiada.
   - Kategoria aplikacji i ikona (logo LUMINA / Christian Culture).
   - Zapisz zmiany.
6. Z „Settings → Basic” odczytaj **App ID** (identyfikator aplikacji)
   i **App Secret** (sekret aplikacji, przycisk „Show”). Sekretu nie
   wysyłaj nikomu w czacie — wpiszesz go tylko w Firebase (krok 2).
7. Przełącz aplikację z trybu „Development” na **„Live”** (przełącznik
   u góry panelu), inaczej zalogować będą się mogli tylko testerzy
   i administratorzy aplikacji. Zakresy `public_profile` i `email`
   nie wymagają osobnego przeglądu aplikacji (App Review).

## Krok 2 — włączenie dostawcy w Firebase

1. Wejdź na https://console.firebase.google.com i wybierz projekt
   **lumina-cc**.
2. Menu „Build” → **Authentication** → zakładka **Sign-in method**
   (Metoda logowania).
3. Kliknij **Facebook** → włącz przełącznik „Enable” (Włącz).
4. Wklej **App ID** i **App Secret** z kroku 1.6 i kliknij „Save”
   (Zapisz).
5. W tej samej zakładce, w sekcji **Authorized domains**
   (Autoryzowane domeny), sprawdź, czy są na liście:
   `polskieradio.cc`, `lumina-cc.firebaseapp.com` oraz domena, pod którą
   faktycznie działa LUMINA (jeśli inna — dopisz ją przyciskiem
   „Add domain”).
6. Opcjonalnie, w „Authentication → Settings → User actions”: jeśli
   włączone jest „One account per email address” (jedno konto na adres
   e-mail), użytkownik z tym samym e-mailem co konto Google dostanie
   komunikat o konflikcie i wskazówkę, by zalogować się dotychczasową
   metodą i połączyć Facebooka. To zachowanie zamierzone.

## Krok 3 — test po włączeniu (telefon i komputer)

1. Otwórz https://polskieradio.cc/lumina-login w trybie prywatnym
   przeglądarki, kliknij „Kontynuuj z Facebookiem” i zaloguj się kontem
   testowym, które nie ma jeszcze konta LUMINA.
2. Sprawdź: profil startuje jako prywatny, kreator pokazuje imię
   z Facebooka jako propozycję, zdjęcie zapisuje się tylko po wyborze
   i kliknięciu „Zapisz profil”, po ukończeniu kreatora profil jest
   widoczny w społeczności.
3. Wyloguj się i zaloguj ponownie przez Facebooka — ma wejść na ten sam
   profil, bez tworzenia duplikatu.
4. Sprawdź konflikt: konto Facebooka z tym samym e-mailem co istniejące
   konto Google ma pokazać polski komunikat o istniejącej metodzie
   logowania, bez uszkodzenia konta Google.
5. Sprawdź, czy logowanie Google i e-mail nadal działają.

Jeśli po włączeniu pojawi się błąd `auth/operation-not-allowed`, dostawca
Facebook nie jest włączony w projekcie `lumina-cc` (krok 2). Błąd o adresie
przekierowania w oknie Facebooka oznacza literówkę w „Valid OAuth Redirect
URIs” (krok 1.4) — adres musi być dokładnie taki, jak powyżej.
