# Google OAuth — usunięcie czerwonego ostrzeżenia przy Kalendarzu

Data: 2026-12-27. Status: bezpieczny tryb wdrożony w kodzie; pełna synchronizacja
wyłączona do czasu weryfikacji aplikacji przez Google.

## Przyczyna

Zakres `https://www.googleapis.com/auth/calendar.events` jest zakresem
wrażliwym (sensitive) Google. Aplikacja OAuth projektu `lumina-cc` nie ma
zatwierdzonej weryfikacji dla tego zakresu, więc Google pokazuje czerwony
ekran „niebezpieczne / deweloper … / lumina-cc.firebaseapp.com”. Tego ekranu
nie da się uczciwie ukryć kodem strony ani prosić użytkowników, aby go
przechodzili. Jedynym trwałym usunięciem jest weryfikacja Google albo
rezygnacja z zakresu.

## Co działa od razu (bez czerwonego ekranu)

- Organizer: dodawanie wydarzenia oficjalnym linkiem
  `calendar.google.com/calendar/render?action=TEMPLATE…` (użytkownik
  potwierdza zapis w Google) oraz eksport planu dnia do pliku `.ics`.
- Centralny bezpiecznik w `js/holos-calendar-sync.js`:
  `GOOGLE_CALENDAR_OAUTH_VERIFIED = false` blokuje `connect()` we wszystkich
  miejscach (Organizer, HOLOS, AI dla Jezusa), więc żaden przycisk nie
  uruchomi niezweryfikowanej zgody.
- Starszy moduł `organizer/organizer-extensions.js`: synchronizacja
  przekierowana na bezpieczne dodawanie linkiem.

## Weryfikacja Google — lista do wykonania przez właściciela projektu

Konto właściciela projektu Google Cloud / Firebase `lumina-cc` musi wykonać
kroki w konsoli (wymagane logowanie właściciela; danych logowania nie
przekazujemy w czacie):

1. Google Cloud Console → Google Auth Platform → Branding:
   - nazwa aplikacji: Christian Culture / Organizer Bliżej Boga,
   - logo zgodne ze stroną główną, e-mail wsparcia,
   - strona główna: `https://polskieradio.cc/`,
   - polityka prywatności: `https://polskieradio.cc/privacy#kalendarz-google`
     (sekcja dodana 2026-12-27; ten sam link na stronie i w konsoli),
   - autoryzowane domeny: `polskieradio.cc`.
2. Google Search Console: zweryfikować własność domeny `polskieradio.cc`
   kontem, które ma dostęp do projektu Google Cloud.
3. Google Auth Platform → Audience: typ External, status In production.
4. Google Auth Platform → Data Access: dodać wyłącznie
   `https://www.googleapis.com/auth/calendar.events` oraz podstawowe
   `openid`, `userinfo.email`, `userinfo.profile`, jeśli są używane.
   Nie dodawać szerszego `auth/calendar`.
5. Uzasadnienie zakresu (do wklejenia, EN):

   > Organizer Bliżej Boga and HOLOS let a signed-in user see events from
   > their primary Google Calendar next to their daily plan and create,
   > edit or delete events only when they explicitly click those actions.
   > The narrower `calendar.events` scope is required for this two-way
   > event management; read-only access would not let users add their
   > planned day to Google Calendar from the Organizer.

6. Film demonstracyjny (YouTube, niepubliczny): pokazać adres
   `polskieradio.cc/organizer/2027`, kliknięcie połączenia, ekran zgody
   Google z zakresem Kalendarza, listę wydarzeń, dodanie i usunięcie
   wydarzenia oraz odłączenie. Film nagrać dopiero na koncie testowym,
   bez danych osób trzecich.
7. Wysłać do weryfikacji i odpowiadać na uwagi Google z konta właściciela.
   Czas zależy od Google; nie obiecywać użytkownikom daty.
8. Po pisemnym zatwierdzeniu: ustawić
   `GOOGLE_CALENDAR_OAUTH_VERIFIED = true` w `js/holos-calendar-sync.js`
   i `GOOGLE_OAUTH_VERIFIED = true` w
   `organizer/2027/assets/google-calendar.js`, podbić wersje plików,
   przetestować na koncie spoza zespołu, że ekran zgody nie ma czerwonego
   ostrzeżenia, i dopiero wtedy ogłosić pełną synchronizację.

## Dodatkowo: własna domena autoryzacji

Docelowo przenieść `authDomain` z `lumina-cc.firebaseapp.com` na
`polskieradio.cc` (proxy `/__/auth/handler` do Firebase Hosting albo
Firebase Hosting z domeną własną), aby ekran zgody pokazywał naszą domenę.
To poprawia zaufanie, ale samo nie usuwa ostrzeżenia dla niezweryfikowanego
zakresu wrażliwego — weryfikacja nadal jest konieczna.
