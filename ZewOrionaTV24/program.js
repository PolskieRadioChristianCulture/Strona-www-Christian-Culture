/*
 * ZEW ORIONA TV24 — JEDYNE MIEJSCE DO ZMIANY PROGRAMU (@007, 2026-12-01, szablon do akceptacji L0).
 *
 * Jak podmienić playlistę od Dowódcy:
 *   1. Wklej jej identyfikator (część po „list=” w adresie YouTube) w PLAYLISTA_GLOWNA.
 *   2. Jeśli cała doba ma grać tylko tę jedną playlistę, ustaw TYLKO_PLAYLISTA_GLOWNA: true.
 *   Nic więcej nie trzeba zmieniać — strona sama ułoży ramówkę.
 *
 * Teraz PLAYLISTA_GLOWNA = wszystkie filmy kanału Zew Oriona (lista „UU…” = przesłane filmy kanału).
 * from/to: „GG:MM” czasu lokalnego; to: '24:00' = do północy. pasmo: klucz z PASMA albo 'glowna'.
 */
window.ZEW_ORIONA_PROGRAM = {
  KANAL: {
    nazwa: 'Zew Oriona',
    handle: '@ZbyszekRutkowski',
    id: 'UCgHQzUXa1ApMtlD8nKeT7_w',
    url: 'https://www.youtube.com/@ZbyszekRutkowski',
    filmy: 979,        // stan kanału 01.12.2026
    playlisty: 15
  },

  PLAYLISTA_GLOWNA: 'UUgHQzUXa1ApMtlD8nKeT7_w',
  TYTUL_GLOWNEJ: 'Zew Oriona — wszystkie filmy',
  OPIS_GLOWNEJ: 'Filmy kanału Zew Oriona: Słowo Boże, nauczanie i rozważania',
  TYLKO_PLAYLISTA_GLOWNA: false,

  // Film wprowadzający przed kanałem TV24 na stronie stacji (L0 01.12.2026).
  FILM_WPROWADZAJACY: {
    id: 'I8CuyeUaG2U',
    url: 'https://youtu.be/I8CuyeUaG2U',
    etykieta: 'Zanim włączysz TV24 · Wprowadzenie',
    tytul: 'Zew Oriona — dlaczego taki tytuł kanału?',
    opis: 'Krótka opowieść o tym, skąd wzięła się nazwa „Zew Oriona” i jakie przesłanie niesie ten kanał — zanim przejdziesz do transmisji 24/7.'
  },

  // Playlisty kanału Zew Oriona (stan 01.12.2026).
  PASMA: {
    psalmy:      { list: 'PLzjiYRhzlQX_gws1SEiOnSGFXuUJDze1F', tytul: 'Psalmy — nauczanie', opis: 'Nauczanie z Księgi Psalmów', filmy: 24 },
    nadzieja:    { list: 'PLzjiYRhzlQX_R6M6I1ZJ040Zbk37QsBND', tytul: 'Słowa Nadziei Boga', opis: 'Poranne słowa nadziei z Pisma Świętego', filmy: 9 },
    zasady:      { list: 'PLzjiYRhzlQX97g5MqfGr6DRiMs-kEbgSt', tytul: 'Zasady Wiary', opis: 'Podstawy wiary opisane w Biblii', filmy: 17 },
    swiatynia:   { list: 'PLzjiYRhzlQX9IhBohBmTWpH4jhV1ztPrH', tytul: 'Jezus i Jego Świątynia', opis: 'Służba Jezusa w świątyni niebieskiej', filmy: 6 },
    doswiadczenia:{ list: 'PLzjiYRhzlQX8-JVfikkemK3m0H4BcXbbp', tytul: 'Doświadczenia', opis: 'Świadectwa i doświadczenia wiary', filmy: 9 },
    poezja:      { list: 'PLzjiYRhzlQX_S3Ymd6K8n28Xx6gGeOESM', tytul: 'Poezja Ducha', opis: 'Poezja i refleksje na wieczór', filmy: 17 }
  },

  RAMOWKA: [
    { from: '00:00', to: '05:00', pasmo: 'psalmy',        nazwa: 'Noc z Psalmami' },
    { from: '05:00', to: '07:00', pasmo: 'nadzieja',      nazwa: 'Słowa Nadziei Boga' },
    { from: '07:00', to: '10:00', pasmo: 'glowna',        nazwa: 'Poranek z Zewem Oriona' },
    { from: '10:00', to: '12:00', pasmo: 'zasady',        nazwa: 'Zasady Wiary' },
    { from: '12:00', to: '14:00', pasmo: 'glowna',        nazwa: 'Południe z Zewem Oriona' },
    { from: '14:00', to: '15:00', pasmo: 'swiatynia',     nazwa: 'Jezus i Jego Świątynia' },
    { from: '15:00', to: '17:00', pasmo: 'glowna',        nazwa: 'Popołudnie z Zewem Oriona' },
    { from: '17:00', to: '18:00', pasmo: 'doswiadczenia', nazwa: 'Doświadczenia' },
    { from: '18:00', to: '20:00', pasmo: 'glowna',        nazwa: 'Wieczór z Zewem Oriona' },
    { from: '20:00', to: '21:00', pasmo: 'poezja',        nazwa: 'Poezja Ducha' },
    { from: '21:00', to: '24:00', pasmo: 'glowna',        nazwa: 'Noc z Zewem Oriona' }
  ],

  // Najważniejsze nowości Christian Culture na pasku (przed wiadomościami z /data/ccn-news-ticker.json).
  PASEK: [
    { znak: 'FUNDACJA', tekst: 'Powołujemy Fundację Christian Culture — poznaj misję i statut', url: '/fundacja/' },
    { znak: 'NOWA APLIKACJA', tekst: 'Scrolluj Biblię — Biblia UBG wers po wersie, z Biblią Audio', url: '/sba' },
    { znak: 'NOWA APLIKACJA', tekst: 'AI dla Jezusa — asystent, który cytuje Biblię UBG', url: '/ai/' },
    { znak: 'ZEW ORIONA', tekst: 'Subskrybuj kanał Zew Oriona na YouTube', url: 'https://www.youtube.com/@ZbyszekRutkowski' },
    { znak: 'TV24', tekst: 'Zew Oriona TV24 — na żywo przez całą dobę na PolskieRadio.cc/ZewOrionaTV24/', url: '/ZewOrionaTV24/' }
  ]
};
