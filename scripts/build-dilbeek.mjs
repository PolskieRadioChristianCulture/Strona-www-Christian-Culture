import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

// Extract canonical CSS from build-polonia-cities.mjs for 100% visual parity
const polSrc = fs.readFileSync(path.join(ROOT, 'scripts', 'build-polonia-cities.mjs'), 'utf8');
const cssMatch = polSrc.match(/const CSS = `([\s\S]*?)`;/);
if (!cssMatch) throw new Error('Could not extract CSS from build-polonia-cities.mjs');
const CSS = cssMatch[1];

const PROMO_TILES = [
  { title: 'Wyszukiwarka AI Christian Culture', href: '/wyszukiwarka', img: '/images/news/promo/wyszukiwarka-ai.jpg' },
  { title: 'Biblia Christian Culture', href: '/biblia-christian-culture/', img: '/images/news/promo/biblia-cc.jpg' },
  { title: 'Poranki z Jezusem — 365 dni', href: '/bozeporanki', img: '/images/news/promo/poranki-z-jezusem.jpg' },
  { title: 'Polskie Radio Christian Culture', href: '/', img: '/images/news/promo/polskie-radio-cc.jpg' },
  { title: 'Akademia Biblijna', href: '/akademia', img: '/images/news/promo/akademia-biblijna.jpg' },
  { title: 'Dobrze, że jesteś', href: '/dobrze-ze-jestes', img: '/images/news/promo/dobrze-ze-jestes.jpg' },
  { title: 'Kino Chrześcijańskie VOD', href: '/vod', img: '/images/news/promo/kino-vod.jpg' },
  { title: 'Sklep Christian Culture', href: '/sklep', img: '/images/news/promo/sklep-cc.jpg' },
  { title: 'ogłośTO', href: '/ogloszenia', img: '/images/news/promo/oglos-to.jpg' },
  { title: 'Fundacja & wspieramTO', href: '/wspieraj', img: '/images/news/promo/fundacja-wspieramto.jpg' }
];

const PL_CITIES = [
  ['warszawa','Warszawa'],['krakow','Kraków'],['lodz','Łódź'],['wroclaw','Wrocław'],
  ['poznan','Poznań'],['gdansk','Gdańsk'],['szczecin','Szczecin'],['bydgoszcz','Bydgoszcz'],
  ['lublin','Lublin'],['bialystok','Białystok'],['katowice','Katowice'],['gdynia','Gdynia'],
  ['czestochowa','Częstochowa'],['radom','Radom'],['torun','Toruń'],['kielce','Kielce'],
  ['rzeszow','Rzeszów'],['olsztyn','Olsztyn'],['opole','Opole'],['zielona-gora','Zielona Góra'],
  ['gorzow-wielkopolski','Gorzów Wielkopolski'],['ostrowiec-swietokrzyski','Ostrowiec Świętokrzyski'],
  ['stalowa-wola','Stalowa Wola']
];

const WORLD_CITIES = [
  { key: 'london', pl: 'Londyn', local: 'London', plHref: '/news/londyn', localHref: '/en/news/london' },
  { key: 'chicago', pl: 'Chicago', local: 'Chicago', plHref: '/news/chicago', localHref: '/en/news/chicago' },
  { key: 'toronto', pl: 'Toronto', local: 'Toronto', plHref: '/news/toronto', localHref: '/en/news/toronto' },
  { key: 'dilbeek', pl: 'Dilbeek', local: 'Dilbeek', plHref: '/news/dilbeek', localHref: '/nl/news/dilbeek' }
];

const ICON = {
  radio: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49"/><path d="M7.76 16.24a6 6 0 0 1 0-8.49"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M4.93 19.07a10 10 0 0 1 0-14.14"/></svg>`,
  search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>`,
  book: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
  chat: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  headphones: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`,
  arrow: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  heart: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  share: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/></svg>`,
  copy: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  clock: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  cloud: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`,
  globe: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`
};

const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const GA4_SNIPPET = `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-Y4EFTVBPE3"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config','G-Y4EFTVBPE3',(function(){try{var s=location.search,k='cc_team';if(/[?&]cc_team=1/.test(s))localStorage.setItem(k,'1');if(/[?&]cc_team=0/.test(s))localStorage.removeItem(k);if(localStorage.getItem(k)==='1'||/[?&]in_mcr=1/.test(s)||window.obsstudio)return{traffic_type:'internal'}}catch(e){}return{}})());
</script>`;

function renderPage(lang) {
  const isNl = lang === 'nl';
  const htmlLang = isNl ? 'nl-BE' : 'pl';
  const plUrl = 'https://polskieradio.cc/news/dilbeek';
  const nlUrl = 'https://polskieradio.cc/nl/news/dilbeek';
  const canonical = isNl ? nlUrl : plUrl;
  const altUrl = isNl ? '/news/dilbeek' : '/nl/news/dilbeek';
  const altLabel = isNl ? 'PL • Polski' : 'NL • Vlaams (nl-BE)';
  const hero = '/images/news/miasta/dilbeek.jpg';
  const ogImg = `https://polskieradio.cc${hero}`;
  const country = isNl ? 'België (Vlaams-Brabant)' : 'Belgia (Brabancja Flamandzka)';
  const title = isNl
    ? 'CCN News Dilbeek — Lokaal christelijk nieuws (Pajottenland, België)'
    : 'CCN News Dilbeek — Wiadomości lokalne dla Polonii w Belgii';
  const desc = isNl
    ? 'Betrouwbaar lokaal christelijk nieuws en bemoediging voor Dilbeek, Pajottenland en de Poolse gemeenschap in Vlaams-Brabant — rustig, eerlijk en geworteld in de Bijbel.'
    : 'Wiadomości lokalne dla Polonii w Dilbeek, Pajottenland i Brabancji Flamandzkiej (Belgia) — spokojnie, rzetelnie i z nadzieją na każdy dzień.';
  const tickerText = isNl
    ? 'Lokaal nieuws: Dilbeek (Pajottenland, Vlaams-Brabant, België) • Boek Jeremia 29:7 • Meld jouw stad aan: kontakt@polskieradio.cc'
    : 'Wiadomości lokalne: Dilbeek (Pajottenland, Brabancja Flamandzka, Belgia) • Księga Jeremiasza 29,7 — Biblia Christian Culture • Zgłoś swoje miasto: kontakt@polskieradio.cc';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: title,
        description: desc,
        url: canonical,
        inLanguage: htmlLang,
        isPartOf: { '@type': 'WebSite', name: 'CCN News — Christian Culture', url: 'https://polskieradio.cc/news' },
        about: { '@type': 'City', name: 'Dilbeek' }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Christian Culture', item: 'https://polskieradio.cc/' },
          { '@type': 'ListItem', position: 2, name: 'CCN News', item: 'https://polskieradio.cc/news' },
          { '@type': 'ListItem', position: 3, name: 'Dilbeek', item: canonical }
        ]
      }
    ]
  };

  const worldLinks = WORLD_CITIES.map(c =>
    `<a class="city-chip${c.key === 'dilbeek' ? ' is-active' : ''}" href="${isNl ? c.localHref : c.plHref}">${esc(isNl ? c.local : c.pl)}</a>`
  ).join('');
  const plLinks = PL_CITIES.map(([slug, name]) =>
    `<a class="city-chip" href="/news/${slug}">${esc(name)}</a>`
  ).join('');

  const verseHtml = isNl
    ? `<section class="verse-panel" aria-label="Bijbelvers van de dag">
            <div class="verse-top">
              <span class="verse-eyebrow">${ICON.book}<span>Bijbelvers van de dag</span></span>
              <span class="verse-chip">Alleen verwijzing</span>
            </div>
            <blockquote style="font-style:normal;font-size:20px">Boek Jeremia 29:7</blockquote>
            <p style="margin:0 0 8px;color:#fecaca;font-size:13px;line-height:1.5">De officiële Nederlandse vertaling van de Bible Christian Culture wordt nog beoordeeld. Lees dit vers gerust in uw eigen Bijbel.</p>
            <a class="verse-link" href="/biblia-christian-culture/jeremiasza/29/#w7"><span>Open Jeremia 29:7 (Poolse bron)</span>${ICON.arrow}</a>
          </section>`
    : `<section class="verse-panel" aria-label="Werset dnia">
            <div class="verse-top">
              <span class="verse-eyebrow">${ICON.book}<span>Werset dnia • BCC</span></span>
              <span class="verse-chip">Biblia Christian Culture</span>
            </div>
            <blockquote>„I szukajcie pokoju miasta, dokąd was uprowadziłem, i módlcie się za nie do PANA, bo w jego pokoju będziecie mieli pokój.”</blockquote>
            <a class="verse-link" href="/biblia-christian-culture/jeremiasza/29/#w7"><span>Księga Jeremiasza 29,7 — Biblia Christian Culture</span>${ICON.arrow}</a>
          </section>`;

  const reportHref = `mailto:kontakt@polskieradio.cc?subject=${encodeURIComponent(isNl ? 'Stad aanmelden — Dilbeek' : 'Zgłoszenie miasta — Dilbeek')}`;
  const weatherFallback = isNl ? 'Weer tijdelijk niet beschikbaar' : 'Pogoda chwilowo niedostępna';
  const windLabel = isNl ? 'wind' : 'wiatr';

  return `<!doctype html>
<html lang="${htmlLang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  ${GA4_SNIPPET}
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="theme-color" content="#b91c1c">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="pl" href="${plUrl}">
  <link rel="alternate" hreflang="nl-BE" href="${nlUrl}">
  <link rel="alternate" hreflang="x-default" href="${plUrl}">
  <meta property="og:locale" content="${isNl ? 'nl_BE' : 'pl_PL'}">
  <meta property="og:site_name" content="CCN News — Christian Culture">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${ogImg}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${ogImg}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,600;1,400&family=Merriweather:wght@700;900&display=swap" rel="stylesheet">
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <style>${CSS}</style>
</head>
<body>
  <div class="eco-bar">
    <div class="wrap eco-inner">
      <div class="eco-links">
        <a href="/player">Radio</a>
        <a href="/lumina">Lumina</a>
        <a href="/akademia">Akademia</a>
        <a href="/vod">VOD</a>
        <a href="/biblia-christian-culture/">Biblia</a>
        <a href="/news" class="is-active">News</a>
        <a href="/live">Live</a>
      </div>
      <span class="eco-sdg">Soli Deo Gloria</span>
    </div>
  </div>
  <header class="site-head">
    <div class="wrap head-inner">
      <a class="ccn-brand" href="/news" aria-label="CCN News — Christian Culture">
        <span class="ccn-blocks" aria-hidden="true"><span>C</span><span>C</span><span>N</span></span>
        <span class="ccn-word"><strong>NEWS</strong><small>Dilbeek • ${isNl ? 'België' : 'Belgia'}</small></span>
      </a>
      <div class="head-actions">
        <a class="lang-switch" href="${altUrl}" aria-label="${isNl ? 'Schakel naar de Poolse versie' : 'Przełącz na wersję niderlandzką (nl-BE)'}">${ICON.globe}<span>${altLabel}</span></a>
        <a class="pill-btn" href="/player">${ICON.radio}<span class="hide-sm">Radio Live</span></a>
        <a class="pill-btn pill-btn-icon" href="/wyszukiwarka" aria-label="${isNl ? 'Zoeken' : 'Szukaj'}">${ICON.search}</a>
      </div>
    </div>
  </header>
  <div class="ticker" role="region" aria-label="${isNl ? 'Nieuwsbalk' : 'Pasek informacji'}">
    <div class="wrap ticker-inner">
      <span class="ticker-badge">${isNl ? 'NIEUWS' : 'AKTUALNOŚCI'}</span>
      <div class="ticker-viewport">
        <div class="ticker-track">
          <span>${esc(tickerText)}</span>
          <span aria-hidden="true">${esc(tickerText)}</span>
        </div>
      </div>
    </div>
  </div>

  <main class="wrap page-main">
    <div class="cc-two-col">
      <div class="content-right-col">
        <article class="hero-card">
          <div class="hero-media is-custom">
            <img src="${hero}" alt="CCN News Dilbeek — Kasteel van Dilbeek, Pajottenland, Vlaams-Brabant" width="2000" height="1125" fetchpriority="high">
          </div>
          <div class="hero-body">
            <span class="hero-kicker">${ICON.globe}<span>${isNl ? 'LOKAAL NIEUWS • PAJOTTENLAND, BELGIË' : 'WIADOMOŚCI LOKALNE • BELGIA'}</span></span>
            <h1>${isNl ? 'Dilbeek — lokaal christelijk nieuws en bemoediging' : 'Dilbeek — wiadomości lokalne dla Polonii'}</h1>
            <p class="hero-lead">${esc(desc)}</p>
            <div class="hero-meta">
              <span>${ICON.clock}<span id="localClockText">CET/CEST</span></span>
              <span id="localWeather">${ICON.cloud}<span id="localWeatherText">${esc(weatherFallback)}</span></span>
              <span>${isNl ? 'Bijgewerkt: 29 december 2026' : 'Aktualizacja: 29 grudnia 2026 r.'}</span>
            </div>
            <div class="hero-actions">
              <button type="button" class="pill-btn pill-btn-orange" id="heroListenBtn">${ICON.headphones}<span>${isNl ? 'Luister naar Radio Global' : 'Słuchaj radia na żywo'}</span></button>
              <a class="pill-btn" href="/wiadomo%C5%9Bci/"><span>${isNl ? 'Audio-nieuwsarchief (PL)' : 'Wiadomości Audio'}</span>${ICON.arrow}</a>
              <a class="pill-btn" href="/news"><span>CCN News</span></a>
              <a class="pill-btn" href="/Tablica"><span>${isNl ? 'Prikbord' : 'Tablica CC'}</span></a>
            </div>
          </div>
        </article>

        <div class="right-subgrid">
          <section class="panel" aria-label="${isNl ? 'Wat belangrijk is' : 'Co ważne'}">
            <div class="list-head">${isNl ? 'Wat belangrijk is • Dilbeek' : 'Co ważne • Dilbeek'}</div>
            <ul class="facts-list">
              <li>
                <span class="fact-meta">${isNl ? 'STATUS • 29 december 2026' : 'STAN • 29 grudnia 2026 r.'}</span>
                <strong>${isNl ? 'Eerste lokale editie in voorbereiding' : 'Pierwsze wydanie lokalne w przygotowaniu'}</strong>
                <p>${isNl ? 'We verzamelen geverifieerde lokale berichten en bemoedigende verhalen voor Dilbeek, Pajottenland en de Poolse gemeenschap in Vlaams-Brabant.' : 'Zbieramy zweryfikowane wiadomości lokalne oraz dobre informacje dla mieszkańców Dilbeek, Pajottenlandu i Polonii w Brabancji Flamandzkiej.'}</p>
              </li>
              <li>
                <span class="fact-meta">${isNl ? 'REGIO • BELGIË' : 'REGION • BELGIA'}</span>
                <strong>${isNl ? 'Kasteel van Dilbeek, Pajottenland en omgeving' : 'Kasteel van Dilbeek, Pajottenland i okolice'}</strong>
                <p>${isNl ? 'De regio Dilbeek ligt ten westen van Brussel in Vlaams-Brabant. Kent u een kerkelijk of maatschappelijk initiatief? Laat het ons weten.' : 'Dilbeek leży na zachód od Brukseli, w prowincji Brabancja Flamandzka. Znasz lokalną inicjatywę lub wydarzenie dla Polonii? Napisz do nas.'}</p>
              </li>
              <li>
                <span class="fact-meta">${isNl ? 'CONTACT • REDACTIE' : 'KONTAKT • REDAKCJA'}</span>
                <strong>${isNl ? 'Stuur een bericht uit Dilbeek' : 'Zgłoś wiadomość z Dilbeek'}</strong>
                <p>${isNl ? 'Stuur nieuws, een evenement of gebedsvraag uit Dilbeek naar ' : 'Wyślij lokalną informację, wydarzenie lub intencję modlitewną z Dilbeek na adres '}<a href="${reportHref}" style="color:var(--crimson);font-weight:700;text-decoration:underline">kontakt@polskieradio.cc</a>.</p>
              </li>
            </ul>
          </section>

          ${verseHtml}
        </div>

        <section class="ny-article" id="modlitwa-za-miasto" aria-label="${isNl ? 'Gebed voor Dilbeek' : 'Modlitwa za Dilbeek'}">
          <div class="ny-eyebrow">${ICON.heart}<span>${isNl ? 'Gebed voor de stad' : 'Modlitwa za miasto'}</span></div>
          <h2>${isNl ? 'Gebed voor Dilbeek en omgeving' : 'Modlitwa za Dilbeek i okolice'}</h2>
          <p>${isNl
            ? 'Heer Jezus, zegen Dilbeek, Pajottenland en ieder gezin dat hier woont. Geef wijsheid aan bestuurders, vrede in de buurten, bescherming voor kinderen en ouderen en kracht voor iedereen die het moeilijk heeft. Maak ons een stil licht van Uw liefde in deze stad. Amen.'
            : 'Panie Jezu, błogosław Dilbeek, region Pajottenland oraz każdą rodzinę mieszkającą w tym mieście — zarówno mieszkańców Belgii, jak i Polonię. Daj mądrość rządzącym, pokój w domach i na ulicach, ochronę dzieciom i seniorom oraz siłę wszystkim, którzy przechodzą trudny czas. Uczyń nas cichym światłem Twojej miłości. Amen.'}</p>
          <div class="ny-actions">
            <button type="button" class="pill-btn pill-btn-orange" id="shareBtn" data-url="${canonical}" data-title="${esc(title)}" data-text="${esc(desc)}">${ICON.share}<span>${isNl ? 'DeelTO' : 'udostępniamTO'}</span></button>
            <button type="button" class="pill-btn" id="copyBtn" data-url="${canonical}">${ICON.copy}<span>${isNl ? 'Kopieer link' : 'Kopiuj link'}</span></button>
            <a class="pill-btn" href="/Tablica">${ICON.chat}<span>${isNl ? 'Gebedsvraag op het Prikbord' : 'Dodaj intencję na Tablicy CC'}</span></a>
          </div>
        </section>

        <section aria-label="${isNl ? 'Internationale steden' : 'Miasta na świecie'}">
          <div class="list-head" style="margin-bottom:12px">${isNl ? 'Internationale steden van Christian Culture' : 'Miasta Polonii na świecie'}</div>
          <div class="cities-grid">${worldLinks}</div>
        </section>

        <section aria-label="${isNl ? '23 steden in Polen' : '23 miasta w Polsce'}">
          <div class="list-head" style="margin-bottom:12px">${isNl ? '23 lokale steden in Polen' : '23 miasta lokalne w Polsce'}</div>
          <div class="cities-grid">${plLinks}</div>
        </section>

        <section id="cc-report-city-banner" aria-label="${isNl ? 'Meld jouw stad aan!' : 'Zgłoś swoje miasto!'}">
          <a href="${reportHref}" aria-label="${isNl ? 'Wil je Christian Culture News in jouw stad? Meld jouw stad aan! kontakt@polskieradio.cc' : 'Chcesz wiadomości Christian Culture w swoim mieście? Zgłoś swoje miasto! kontakt@polskieradio.cc'}" style="display:block;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 12px 32px rgba(10,11,14,.14);background:#0a0b0e">
            <img src="/images/news/zglos-swoje-miasto-ccn.jpg" alt="${isNl ? 'Meld jouw stad aan! kontakt@polskieradio.cc' : 'Zgłoś swoje miasto! kontakt@polskieradio.cc'}" width="2000" height="1125" loading="lazy" style="width:100%;height:auto;display:block;object-fit:contain">
          </a>
        </section>
      </div>

      <aside class="audio-left-col" aria-label="${isNl ? 'Audio-nieuws en radio' : 'Wiadomości Audio i Radio'}">
        <section class="audio-left-card" id="cityAudioCard">
          <span class="audio-left-eyebrow">${ICON.radio}<span>${isNl ? 'LIVE RADIO • 24/7' : 'RADIO NA ŻYWO • 24/7'}</span></span>
          <h2>Christian Culture Global</h2>
          <p class="audio-desc" id="cityAudioStatus" role="status">${isNl ? 'Christian Culture Global — live uitzending 24/7. Let op: de live radio is in het Engels en Pools; het audio-nieuwsarchief is in het Pools.' : 'Christian Culture Global — transmisja na żywo 24/7 z dobrą nowiną i muzyką uwielbienia.'}</p>
          <div class="audio-left-meta"><span>stream.zeno.fm</span><span>LIVE</span></div>
          <audio id="cityAudio" preload="none" src="https://stream.zeno.fm/umej2cuqncluv"></audio>
          <div class="audio-controls">
            <button type="button" class="play-round" id="cityPlay" aria-label="${isNl ? 'Speel Christian Culture Global af' : 'Odtwórz Christian Culture Global'}">
              <svg id="cityPlayIcon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>
            </button>
            <div class="seek-wrap">
              <input type="range" id="cityVol" min="0" max="100" value="85" aria-label="${isNl ? 'Volume' : 'Głośność'}">
              <div class="seek-meta"><span>${isNl ? 'Volume' : 'Głośność'}</span><span id="cityVolPct">85%</span></div>
            </div>
          </div>
          <a class="pill-btn" href="/wiadomo%C5%9Bci/" style="width:100%"><span>${isNl ? 'Audio-nieuwsarchief (Pools)' : 'Archiwum Wiadomości Audio'}</span>${ICON.arrow}</a>
        </section>
        <section class="promo-3d-wrap" aria-label="${isNl ? 'Aanbevolen in Christian Culture' : 'Polecane w Christian Culture'}">
          <h3 class="promo-3d-head">${isNl ? 'Aanbevolen in Christian Culture' : 'Polecane w Christian Culture'}</h3>
          <div class="promo-3d-grid">
            ${PROMO_TILES.map(t => `<a class="promo-3d-card" href="${t.href}" aria-label="${esc(t.title)}"><img src="${t.img}" alt="${esc(t.title)}" width="1280" height="720" loading="lazy" decoding="async"></a>`).join('\n            ')}
          </div>
        </section>
      </aside>
    </div>
  </main>
  <footer class="site-foot">
    <div class="wrap foot-inner">
      <div class="foot-brand">
        <img src="/images/logo-christian-culture-zloty-glob.png" alt="Christian Culture Logo" width="28" height="28">
        <span>CCN News • Dilbeek (${esc(country)})</span>
      </div>
      <span>${esc(canonical.replace('https://', ''))}</span>
    </div>
  </footer>
<script>
(() => {
  // Live local clock — Europe/Brussels, 24h
  const tz = 'Europe/Brussels';
  const clockEl = document.getElementById('localClockText');
  function updateClock() {
    try {
      const fmt = new Intl.DateTimeFormat(${JSON.stringify(isNl ? 'nl-BE' : 'pl-PL')}, {
        timeZone: tz,
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      clockEl.textContent = fmt.format(new Date()) + ' (Europe/Brussels)';
    } catch {}
  }
  updateClock();
  setInterval(updateClock, 30000);

  // Live local weather — Open-Meteo (free, zero key), 30 min cache, honest fallback
  const CACHE_KEY = 'ccn_weather_dilbeek_v1';
  const CACHE_TTL_MS = 30 * 60 * 1000;
  const fallbackText = ${JSON.stringify(weatherFallback)};
  const wt = document.getElementById('localWeatherText');
  function renderWeather(temp, wind) {
    if (!wt) return;
    if (typeof temp !== 'number' || !Number.isFinite(temp)) {
      wt.textContent = fallbackText;
      return;
    }
    const parts = [Math.round(temp) + ' °C'];
    if (typeof wind === 'number' && Number.isFinite(wind)) {
      parts.push(${JSON.stringify(windLabel)} + ' ' + Math.round(wind) + ' km/h');
    }
    wt.textContent = parts.join(' • ');
  }
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      renderWeather(cached.temp, cached.wind);
    } else {
      fetch('https://api.open-meteo.com/v1/forecast?latitude=50.8476&longitude=4.2600&current=temperature_2m,wind_speed_10m&timezone=Europe%2FBrussels')
        .then(r => r.ok ? r.json() : null)
        .then(d => {
          if (!d || !d.current) { renderWeather(null, null); return; }
          const temp = Number(d.current.temperature_2m);
          const wind = Number(d.current.wind_speed_10m);
          renderWeather(temp, wind);
          try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), temp, wind })); } catch {}
        })
        .catch(() => renderWeather(null, null));
    }
  } catch { renderWeather(null, null); }

  // Share & copy
  const copyBtn = document.getElementById('copyBtn');
  if (copyBtn) copyBtn.addEventListener('click', () => {
    navigator.clipboard && navigator.clipboard.writeText(copyBtn.dataset.url || location.href).then(() => {
      const sp = copyBtn.querySelector('span'); if (sp) sp.textContent = ${JSON.stringify(isNl ? 'Gekopieerd!' : 'Skopiowano!')};
    }).catch(() => {});
  });
  const shareBtn = document.getElementById('shareBtn');
  if (shareBtn) shareBtn.addEventListener('click', () => {
    const data = { title: shareBtn.dataset.title, text: shareBtn.dataset.text, url: shareBtn.dataset.url };
    if (navigator.share) navigator.share(data).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(data.url).catch(() => {});
  });

  // Live Radio player — Christian Culture Global (Zeno.fm)
  const STREAM_URL = 'https://stream.zeno.fm/umej2cuqncluv';
  const audio = document.getElementById('cityAudio');
  const btn = document.getElementById('cityPlay');
  const heroBtn = document.getElementById('heroListenBtn');
  const icon = document.getElementById('cityPlayIcon');
  const vol = document.getElementById('cityVol');
  const volPct = document.getElementById('cityVolPct');
  const statusEl = document.getElementById('cityAudioStatus');
  if (vol) {
    audio.volume = Number(vol.value) / 100;
    vol.addEventListener('input', () => {
      audio.volume = Number(vol.value) / 100;
      if (volPct) volPct.textContent = vol.value + '%';
    });
  }
  async function toggle() {
    try {
      if (audio.paused) {
        if (audio.src !== STREAM_URL) audio.src = STREAM_URL;
        statusEl.textContent = ${JSON.stringify(isNl ? 'Verbinding maken met Christian Culture Global…' : 'Łączenie z Christian Culture Global…')};
        await audio.play();
      } else {
        audio.pause();
        statusEl.textContent = ${JSON.stringify(isNl ? 'Gepauzeerd — druk op Play om verder te luisteren.' : 'Wstrzymano — naciśnij Play, aby wznowić transmisję.')};
      }
    } catch {
      statusEl.textContent = ${JSON.stringify(isNl ? 'Kan de stream niet starten — probeer het opnieuw.' : 'Nie udało się uruchomić strumienia — spróbuj ponownie.')};
    }
  }
  btn.addEventListener('click', toggle);
  if (heroBtn) heroBtn.addEventListener('click', () => { document.getElementById('cityAudioCard').scrollIntoView({ behavior: 'smooth', block: 'center' }); toggle(); });
  audio.addEventListener('playing', () => {
    icon.innerHTML = '<path d="M8 5v14M16 5v14"/>';
    statusEl.textContent = ${JSON.stringify(isNl ? 'Nu live: Christian Culture Global (EN/PL)' : 'Na żywo: Christian Culture Global')};
  });
  audio.addEventListener('pause', () => {
    icon.innerHTML = '<polygon points="6 3 20 12 6 21 6 3"/>';
  });
})();
</script>
</body>
</html>
`;
}

const outPl = path.join(ROOT, 'news', 'dilbeek', 'index.html');
const outNl = path.join(ROOT, 'nl', 'news', 'dilbeek', 'index.html');
fs.mkdirSync(path.dirname(outPl), { recursive: true });
fs.mkdirSync(path.dirname(outNl), { recursive: true });
fs.writeFileSync(outPl, renderPage('pl'), 'utf8');
fs.writeFileSync(outNl, renderPage('nl'), 'utf8');
console.log('Built 2 bilingual Dilbeek preview pages: /news/dilbeek + /nl/news/dilbeek (noindex)');
