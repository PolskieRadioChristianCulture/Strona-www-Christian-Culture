# Zaplecze #NiosęTO

Cloudflare Worker `niose-to` + KV `NIOSE_KV` (plan darmowy, ZERO COST).
Trasa: `polskieradio.cc/api/niose-to/*`.

- `GET /api/niose-to/stats` — prawdziwe statystyki dnia, ostatnie zgłoszenia
  (tylko za zgodą) i Atlas ostatnich siedmiu dni.
- `POST /api/niose-to/zgloszenie` — zgłoszenie niesienia i nominacja.
  Tylko imię wyświetlane, miasto, opcjonalnie kraj oraz imię i miasto
  nominowanej osoby. Bez e-maili i telefonów.
- `DELETE /api/niose-to/zgloszenie` — usunięcie własnego zgłoszenia
  tokenem zwróconym przy zapisie.

Ochrona: tylko własny origin, walidacja pól, odrzucanie linków, honeypot,
limit pięciu zgłoszeń na godzinę z jednego połączenia (przechowywany jest
wyłącznie skrót adresu IP, wygasający po godzinie), limit ośmiuset
zgłoszeń dziennie. Zgłoszenia wygasają po trzystu siedemdziesięciu dniach.
Miasta rozpoznaje słownik współrzędnych, a nieznane — geokodowanie
OpenStreetMap z pamięcią podręczną w KV.

Testy: `node workers/niose-to/tests/worker.test.mjs`
