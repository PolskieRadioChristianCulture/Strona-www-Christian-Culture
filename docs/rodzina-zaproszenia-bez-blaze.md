# Zaproszenia e-mail Rodziny — droga bez Firebase Blaze

Decyzja Czarka (2026-12-13): „Szukamy drogi bez Blaze”. Projekt
`lumina-cc` zostaje na planie Spark; konta rozliczeniowe zamknięte,
Secret Manager i Cloud Functions niedostępne i **niepotrzebne**.

## Wybrana architektura: Worker tylko do wysyłki + reguły Firestore

```
Przeglądarka głowy rodziny
  │ 1. tworzy zaproszenie w Firestore (transakcja, limit 8)
  │    jawny token tylko w przeglądarce; w bazie skrót SHA-256
  │ 2. POST /api/rodzina-zaproszenia/send  (token ID Firebase + token)
  ▼
Worker Cloudflare (darmowy plan)
  │ weryfikuje token ID (podpis RS256, klucze securetoken Google,
  │ iss/aud/exp), czyta pokój i zaproszenie tokenem użytkownika
  │ (reguły Firestore decydują o dostępie), sprawdza właściciela,
  │ status, termin, skrót tokenu, odstęp ponownej wysyłki,
  │ limity dzienne w KV (20/rodzina, 100 globalnie),
  │ wysyła e-mail przez Resend (klucz w sekrecie Workera)
  ▼
Skrzynka zaproszonej osoby → link ?zaproszenie=<token>
  │ karta podglądu z dokumentu family_invite_tokens/{skrót}
  │ (odczyt wymaga znajomości tokenu; lista zabroniona)
  ▼
Akceptacja jednym kliknięciem: logowanie Google + jedna paczka
Firestore pod regułami (zaproszenie, slot pokoju, członkostwo,
usunięcie dokumentu tokenu). Reguły wymagają zweryfikowanego konta
o zaproszonym adresie, ważnego terminu, wolnego miejsca (limit 8)
i bramki Kids.
```

### Dlaczego nie konto usługi w Workerze

Konto usługi Google z dostępem do Firestore omija reguły, a uprawnienia
IAM Firestore są na poziomie projektu (nie kolekcji) — wyciek klucza
z Workera oznaczałby dostęp do całej bazy misji. Wybrana droga nie ma
żadnego klucza o szerokich uprawnieniach: Worker trzyma tylko klucz
Resend (wyłącznie wysyłka, jedna domena), a do Firestore wchodzi
tokenem zalogowanej głowy rodziny, więc widzi dokładnie to, co ona.

### Bezpieczeństwo — uczciwe zastrzeżenia

- Skrót tokenu jest identyfikatorem dokumentu podglądu i pojawia się
  w członkostwie po akceptacji. Sama znajomość skrótu nie pozwala
  dołączyć: reguły wymagają zweryfikowanego konta Google o zaproszonym
  adresie. Skrót jest widoczny tylko dla głowy rodziny i zaproszonej
  osoby po dołączeniu; dokument podglądu nie zawiera adresu (tylko
  zamaskowany), danych planera ani jawnego tokenu.
- Limity dzienne w KV są ostatecznie spójne (bezpiecznik anty-spam);
  twardą granicą kosztu jest limit Resend Free (100/dzień, bez rachunku).
- Limit 8 miejsc: rezerwacje zaproszeń liczy transakcja klienta;
  twardy limit slotów egzekwują reguły przy akceptacji (`validSlots`).
- Retencja adresów (30 dni) i wygaszanie bez crona: termin egzekwują
  reguły i Worker przy każdej próbie; kasowanie adresów wykonuje
  panel głowy rodziny przy otwarciu (`scrubOldInvites`), reguły
  pilnują terminu. Cron Workera nie ma dostępu do Firestore bez
  konta usługi — świadomie go nie wprowadzamy.
- Token ID weryfikowany bez Admin SDK nie sprawdza odwołania sesji;
  tokeny żyją maks. 1 h, a wysyłka wymaga dodatkowo roli właściciela
  w Firestore. Akceptowalne przy tej skali.

### Limity darmowe (ZERO COST)

- Workers Free: 100 000 żądań/dobę, 10 ms CPU (oczekiwanie na sieć
  się nie liczy), sekrety i trasy na własnej domenie w cenie.
- Workers KV Free: 100 000 odczytów i 1 000 zapisów/dobę
  (tu maks. 2 zapisy na wysyłkę przy limicie 100 e-maili).
- Resend Free: 100 e-maili/dobę, 3 000/mies., domena zweryfikowana.
- Firestore Spark: bez zmian, zapisy klienta w istniejących limitach.

## Pliki (gałąź robocza `rodzina-zaproszenia-worker-bez-blaze`)

| Plik | Opis |
|---|---|
| `workers/rodzina-zaproszenia/src/index.js` | Worker wysyłki (bez zależności) |
| `workers/rodzina-zaproszenia/wrangler.toml` | trasa, zmienne, KV; `EMAIL_ENABLED=false` |
| `workers/rodzina-zaproszenia/tests/worker.test.mjs` | testy Workera (token, limity, wysyłka) |
| `rodzina/zaproszenia-bez-blaze.js` | adapter klienta zastępujący httpsCallable |
| `firestore.rules` | reguły zapisów zaproszeń/akceptacji/usuwania |
| `tests/family-invites-worker-rules.test.mjs` | statyczne testy reguł |

Interfejs zaakceptowany przez Czarka zostaje; w `rodzina/index.html`
podmienia się wyłącznie warstwę wywołań: import adaptera zamiast
`getFunctions/httpsCallable`, te same kontrakty wyników i powodów.

## Instrukcja dla Czarka: klucz Resend do sekretów Cloudflare

Klucz masz w schowku — **nie wklejaj go do czatu ani repozytorium**.
W terminalu w katalogu `workers/rodzina-zaproszenia`:

```
npx wrangler login
npx wrangler kv namespace create INVITE_KV
# wstaw zwrócone id do wrangler.toml (id nie jest sekretem)
npx wrangler secret put RESEND_API_KEY
# wklej klucz ze schowka (Ctrl+V) i Enter — terminal go nie pokaże
npx wrangler deploy
```

Alternatywa w panelu: Cloudflare → Workers & Pages →
`rodzina-zaproszenia` → Settings → Variables and Secrets → Add →
typ **Secret**, nazwa `RESEND_API_KEY`, wklej wartość, Deploy.
Po zapisaniu wartości nie da się już odczytać — tylko nadpisać.

## Plan publikacji (bramka L0 Czarka na każdym kroku)

1. **Test emulatora reguł** (wymaga komputera Czarka lub Antigravity;
   w środowisku agenta emulator Firestore jest niedostępny):
   scenariusze tworzenia, akceptacji (zły adres, wygasły, cofnięty,
   pełna rodzina, bramka Kids), cofania, usuwania, retencji.
2. **Reguły Firestore** — publikacja w konsoli Firebase (Spark pozwala).
3. **Worker** — namespace KV, sekret Resend (Czarek), deploy
   z `EMAIL_ENABLED=false`, test `/health`.
4. **Interfejs** — podmiana warstwy wywołań na adapter, gałąź → main
   (Cloudflare Pages), nadal bez wysyłki.
5. **Włączenie wysyłki** — `EMAIL_ENABLED=true` po akceptacji L0,
   test ręczny: zaproszenie na własny drugi adres → e-mail → jedno
   kliknięcie → logowanie → planer; testy błędów na kontach testowych.
6. **Obserwacja** — logi Workera, dostarczalność Resend, DMARC.

Nic z powyższego nie zostało opublikowane. Fundament Cloud Functions
z gałęzi `rodzina-zaproszenia-email-etap2` zostaje jako materiał
porównawczy; nie wdrażamy go bez Blaze.
