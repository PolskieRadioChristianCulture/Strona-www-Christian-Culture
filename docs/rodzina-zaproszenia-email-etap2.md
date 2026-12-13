# Rodzina Christian Culture — zaproszenia e-mail, etap B (fundament serwerowy)

Komplet plików do wypchnięcia na gałąź roboczą
**`rodzina-zaproszenia-email-etap2`** w repozytorium
`PolskieRadioChristianCulture/Strona-www-Christian-Culture`.
Układ katalogów odpowiada repozytorium 1:1. **Nic nie zostało wypchnięte,
opublikowane ani wysłane** — to materiał lokalny do akceptacji Czarka (L0).

Podstawa: aktualny `main` sprawdzony przez GitHub CLI 2026-12-13
(commit `89f4416002c571541f20c30febfd7c100d4e7879`).
Uwaga: lokalny snapshot `~/workspace/rodzina-auth-src/` jest starszy niż main
(limit 4 miejsca, brak planera) — pliki poniżej oparto o main
(limit 8 miejsc, `planner_sections`, `plannerOwner`), a `functions/index.js`
w snapshocie i na main jest identyczny.

## Pliki

| Plik | Rodzaj | Opis |
|---|---|---|
| `functions/family-invites.js` | nowy | Funkcje v2 (region europe-west1): `sendFamilyInvites`, `getInvitePreview`, `acceptFamilyInvite`, `revokeFamilyInvite`, `removeFamilyMember`, `cleanupFamilyInvites` (cron 03:15 Europe/Warsaw) |
| `functions/family-invites-core.cjs` | nowy | Czysta logika bez zależności: token/skrót, limity 8 i 20/dzień, duplikaty, akceptacja, retencja 30 dni, treść e-maila z projektu |
| `functions/index.js` | zmieniony | Tylko dopisane eksporty zaproszeń (diff: +10 linii) |
| `firestore.rules` | zmieniony | Tylko dodatki: `family_invites` (odczyt głowa rodziny, zapis serwer), zamknięte `family_invite_tokens`, `family_invite_daily`, `lumina_family_invite_limits` + wyłączenie ich spod wildcarda Master Admina. Istniejące reguły bez osłabień |
| `firestore.indexes.json` | zmieniony | +2 indeksy collectionGroup dla zadania porządkowego (status+expiresAt, status+terminalAt) |
| `package.json` | zmieniony | +1 skrypt `test:family-invites` |
| `tests/family-invites-core.test.mjs` | nowy | Testy jednostkowe logiki (`node --test`, bez emulatora) |
| `tests/family-invites-rules.test.mjs` | nowy | Statyczne testy reguł + test emulatorowy (pomijany bez emulatora) |

`functions/package.json` bez zmian — wystarczą obecne zależności
(firebase-functions ^5, firebase-admin ^12, Node 20; Resend wołany przez
wbudowany `fetch`, bez nowej biblioteki — ZERO COST).

## Decyzje Czarka wdrożone w kodzie

- Resend Free, nadawca `Rodzina Christian Culture <rodzina@polskieradio.cc>`,
  klucz wyłącznie z Secret Managera (`RESEND_API_KEY`), wysyłka za flagą
  `FAMILY_INVITES_EMAIL_ENABLED=true` — bez flagi mock, zero e-maili.
- Jedna osoba może należeć do dwóch rodzin (brak globalnej blokady).
- Wpisy usuniętego członka zostają (`planner_sections` nietknięte).
- Adresy kasowane 30 dni po stanie końcowym (wygasłe/cofnięte/przyjęte/odbite)
  przez codzienne zadanie porządkowe.
- Limit 20 zaproszeń/dzień/rodzina (ponowne wysyłki też), limit 8 członków
  (członkowie + aktywne zaproszenia), maks. 7 adresów naraz, odstęp ponownej
  wysyłki 1 h, globalny bezpiecznik 100/dzień (limit Resend Free).
- Token jednorazowy: 32 bajty losowe, ważny 7 dni, w bazie tylko skrót
  SHA-256, przypisany do adresu — dołączy tylko zweryfikowane konto Google
  o tym adresie. Ponowna wysyłka unieważnia stary link, cofnięcie działa od razu.
- Treść e-maila z projektu (sekcja 1.2), wersja HTML + tekstowa, przycisk
  „DołączamTO”, stopka wspieramTO · udostępniamTO.

## Testy

```
node --test tests/family-invites-core.test.mjs tests/family-invites-rules.test.mjs
# 15 testów: 14 zaliczonych, 1 pominięty (emulator), 0 błędów
```

Pokrycie: token i skrót, termin 7 dni, walidacja/duplikaty adresów, limit 8,
limit 20/dzień i globalny 100, cofanie, retencja 30 dni, akceptacja
(zły adres, niezweryfikowany, wygasły, cofnięty, użyty, pełna rodzina),
treść e-maila i sanityzacja, statyczne reguły Firestore.
Emulator Firestore nie jest dostępny w tym środowisku (brak Firebase CLI),
więc test emulatorowy jest oznaczony jako pominięty — do uruchomienia
przed publikacją (etap E), wzorem `tests/lumi-family-rules.test.mjs`.

## Co wymaga konsoli Firebase / Resend (etapy C i E, bramka L0)

1. **Resend (etap C):** darmowe konto, weryfikacja domeny polskieradio.cc
   (rekordy DKIM/SPF w Cloudflare DNS — nie rusza istniejącej poczty),
   wygenerowanie klucza API.
2. **Firebase Secret Manager:** `firebase functions:secrets:set RESEND_API_KEY`
   — wymagane **przed** wdrożeniem funkcji, bo `sendFamilyInvites` wiąże
   sekret; bez niego deploy się nie powiedzie, nawet przy wyłączonej fladze.
3. **Flaga wysyłki:** dopiero po weryfikacji domeny ustawić
   `FAMILY_INVITES_EMAIL_ENABLED=true` w środowisku funkcji
   (functions/.env albo konsola) i wdrożyć ponownie. Do tego czasu mock.
4. **Cloud Scheduler:** `cleanupFamilyInvites` to kolejne zadanie cykliczne
   (w darmowym limicie 3 zadań; w kodzie jest komentarz ZERO COST o braku
   4. zadania dla telemetrii — przed publikacją sprawdzić liczbę zadań
   w konsoli Google Cloud, żeby nie przekroczyć darmowego limitu).
5. **Indeksy Firestore:** wdrożyć `firestore.indexes.json` razem z regułami
   (zadanie porządkowe potrzebuje indeksów collectionGroup).
6. **App Check:** funkcje celowo bez `enforceAppCheck` (nie wiadomo, czy
   App Check jest włączony w projekcie lumina-cc) — włączyć, jeśli jest aktywny.
7. Kolejność publikacji wg projektu (etap E): reguły + indeksy → funkcje →
   interfejs (etap D) → test ręczny na własny drugi adres.
