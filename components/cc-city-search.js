(() => {
  'use strict';

  const CITIES = [
    // 23 Polish cities
    { id: 'warszawa', name: 'Warszawa', region: 'Polska • mazowieckie', url: '/news/warszawa', kw: 'warsaw mazowieckie' },
    { id: 'krakow', name: 'Kraków', region: 'Polska • małopolskie', url: '/news/krakow', kw: 'krakow malopolskie' },
    { id: 'lodz', name: 'Łódź', region: 'Polska • łódzkie', url: '/news/lodz', kw: 'lodz lodzkie' },
    { id: 'wroclaw', name: 'Wrocław', region: 'Polska • dolnośląskie', url: '/news/wroclaw', kw: 'wroclaw dolnoslaskie' },
    { id: 'poznan', name: 'Poznań', region: 'Polska • wielkopolskie', url: '/news/poznan', kw: 'poznan wielkopolskie' },
    { id: 'gdansk', name: 'Gdańsk', region: 'Polska • pomorskie', url: '/news/gdansk', kw: 'gdansk pomorskie trojmiasto' },
    { id: 'szczecin', name: 'Szczecin', region: 'Polska • zachodniopomorskie', url: '/news/szczecin', kw: 'szczecin zachodniopomorskie' },
    { id: 'bydgoszcz', name: 'Bydgoszcz', region: 'Polska • kujawsko-pomorskie', url: '/news/bydgoszcz', kw: 'bydgoszcz kujawsko-pomorskie' },
    { id: 'lublin', name: 'Lublin', region: 'Polska • lubelskie', url: '/news/lublin', kw: 'lublin lubelskie' },
    { id: 'bialystok', name: 'Białystok', region: 'Polska • podlaskie', url: '/news/bialystok', kw: 'bialystok podlaskie' },
    { id: 'katowice', name: 'Katowice', region: 'Polska • śląskie', url: '/news/katowice', kw: 'katowice slaskie' },
    { id: 'gdynia', name: 'Gdynia', region: 'Polska • pomorskie', url: '/news/gdynia', kw: 'gdynia pomorskie trojmiasto' },
    { id: 'czestochowa', name: 'Częstochowa', region: 'Polska • śląskie', url: '/news/czestochowa', kw: 'czestochowa slaskie' },
    { id: 'radom', name: 'Radom', region: 'Polska • mazowieckie', url: '/news/radom', kw: 'radom mazowieckie' },
    { id: 'torun', name: 'Toruń', region: 'Polska • kujawsko-pomorskie', url: '/news/torun', kw: 'torun kujawsko-pomorskie' },
    { id: 'kielce', name: 'Kielce', region: 'Polska • świętokrzyskie', url: '/news/kielce', kw: 'kielce swietokrzyskie' },
    { id: 'rzeszow', name: 'Rzeszów', region: 'Polska • podkarpackie', url: '/news/rzeszow', kw: 'rzeszow podkarpackie' },
    { id: 'olsztyn', name: 'Olsztyn', region: 'Polska • warmińsko-mazurskie', url: '/news/olsztyn', kw: 'olsztyn warminsko-mazurskie' },
    { id: 'opole', name: 'Opole', region: 'Polska • opolskie', url: '/news/opole', kw: 'opole opolskie' },
    { id: 'zielona-gora', name: 'Zielona Góra', region: 'Polska • lubuskie', url: '/news/zielona-gora', kw: 'zielona gora lubuskie' },
    { id: 'gorzow-wielkopolski', name: 'Gorzów Wielkopolski', region: 'Polska • lubuskie', url: '/news/gorzow-wielkopolski', kw: 'gorzow wielkopolski lubuskie' },
    { id: 'ostrowiec-swietokrzyski', name: 'Ostrowiec Świętokrzyski', region: 'Polska • świętokrzyskie', url: '/news/ostrowiec-swietokrzyski', kw: 'ostrowiec swietokrzyski' },
    { id: 'stalowa-wola', name: 'Stalowa Wola', region: 'Polska • podkarpackie', url: '/news/stalowa-wola', kw: 'stalowa wola podkarpackie' },
    // Polonia Wave 1
    { id: 'londyn', name: 'Londyn', localName: 'London', region: 'UK', url: '/news/londyn', localUrl: '/en/news/london', localBadge: 'EN', kw: 'london londyn uk wielka brytania' },
    { id: 'chicago', name: 'Chicago', localName: 'Chicago', region: 'USA', url: '/news/chicago', localUrl: '/en/news/chicago', localBadge: 'EN', kw: 'chicago usa illinois stany' },
    { id: 'toronto', name: 'Toronto', localName: 'Toronto', region: 'Canada', url: '/news/toronto', localUrl: '/en/news/toronto', localBadge: 'EN', kw: 'toronto kanada canada ontario' },
    // Dilbeek (Belgia)
    { id: 'dilbeek', name: 'Dilbeek', localName: 'Dilbeek', region: 'Belgia • Vlaams-Brabant', url: '/news/dilbeek', localUrl: '/nl/news/dilbeek', localBadge: 'NL', kw: 'dilbeek belgia belgie belgium pajottenland vlaams brabant' },
    // Polonia Wave 2
    { id: 'dublin', name: 'Dublin', localName: 'Dublin', region: 'Ireland', url: '/news/dublin', localUrl: '/en/news/dublin', localBadge: 'EN', kw: 'dublin irlandia ireland eire' },
    { id: 'berlin', name: 'Berlin', localName: 'Berlin', region: 'Deutschland', url: '/news/berlin', localUrl: '/de/news/berlin', localBadge: 'DE', kw: 'berlin niemcy deutschland germany' },
    { id: 'oslo', name: 'Oslo', localName: 'Oslo', region: 'Norge', url: '/news/oslo', localUrl: '/no/news/oslo', localBadge: 'NO', kw: 'oslo norwegia norge norway' },
    { id: 'amsterdam', name: 'Amsterdam', localName: 'Amsterdam', region: 'Nederland', url: '/news/amsterdam', localUrl: '/nl/news/amsterdam', localBadge: 'NL', kw: 'amsterdam holandia niderlandy nederland netherlands' },
    { id: 'bruksela', name: 'Bruksela', localName: 'Bruxelles', region: 'Belgique / Belgia', url: '/news/bruksela', localUrl: '/fr/news/bruxelles', localBadge: 'FR', kw: 'bruksela bruxelles brussels brussel belgia belgique' },
    { id: 'nowy-jork', name: 'Nowy Jork', localName: 'New York', region: 'USA', url: '/news/nowy-jork', localUrl: '/en/news/new-york', localBadge: 'EN', kw: 'nowy jork new york nyc manhattan usa' }
  ];

  const I18N = {
    pl: {
      heading: 'Znajdź swoje miasto w CCN News',
      placeholder: 'Wpisz nazwę miasta, np. Warszawa, Londyn, Berlin, Dilbeek…',
      hint: 'Mamy już 33 miasta w Polsce i na świecie. Zacznij pisać, aby wyszukać lokalną stronę.',
      emptyTitle: 'Nie znaleźliśmy tego miasta',
      emptyDesc: 'Chcesz wiadomości Christian Culture w mieście „{q}”? Zgłoś je do naszej redakcji — dodamy je w kolejnych wydaniach!',
      emptyBtn: 'Zgłoś miasto „{q}”',
      subject: 'Zgłoszenie miasta do CCN News — {q}',
      countLabel: 'Znalezione miasta: {n}'
    },
    en: {
      heading: 'Find your city in CCN News',
      placeholder: 'Type a city name, e.g. London, Dublin, Chicago, Warsaw…',
      hint: 'We already cover 33 cities in Poland and worldwide. Start typing to search.',
      emptyTitle: 'We did not find this city yet',
      emptyDesc: 'Would you like Christian Culture News in “{q}”? Send us your suggestion and we will consider it for our next launch!',
      emptyBtn: 'Tell us about “{q}”',
      subject: 'City submission for CCN News — {q}',
      countLabel: 'Matching cities: {n}'
    },
    de: {
      heading: 'Finde deine Stadt bei CCN News',
      placeholder: 'Stadt eingeben, z. B. Berlin, Warschau, London, Dilbeek…',
      hint: 'Wir bieten bereits 33 Städte in Polen und weltweit an. Tippe los, um zu suchen.',
      emptyTitle: 'Diese Stadt haben wir noch nicht gefunden',
      emptyDesc: 'Möchtest du Christian Culture News in „{q}“? Melde sie unserer Redaktion!',
      emptyBtn: 'Stadt „{q}“ vorschlagen',
      subject: 'Stadtvorschlag für CCN News — {q}',
      countLabel: 'Gefundene Städte: {n}'
    },
    no: {
      heading: 'Finn byen din i CCN News',
      placeholder: 'Skriv inn et bynavn, f.eks. Oslo, Warszawa, London…',
      hint: 'Vi dekker allerede 33 byer i Polen og verden over. Begynn å skrive for å søke.',
      emptyTitle: 'Vi fant ikke denne byen ennå',
      emptyDesc: 'Vil du ha Christian Culture News i «{q}»? Send oss et forslag!',
      emptyBtn: 'Foreslå byen «{q}»',
      subject: 'Byforslag til CCN News — {q}',
      countLabel: 'Treff: {n}'
    },
    nl: {
      heading: 'Vind jouw stad in CCN News',
      placeholder: 'Typ een stadsnaam, bijv. Dilbeek, Amsterdam, Brussel, Warschau…',
      hint: 'We hebben al 33 steden in Polen en wereldwijd. Begin te typen om te zoeken.',
      emptyTitle: 'We hebben deze stad nog niet gevonden',
      emptyDesc: 'Wil je Christian Culture News in „{q}“? Meld deze stad aan bij onze redactie!',
      emptyBtn: 'Meld „{q}“ aan',
      subject: 'Stad aanmelden voor CCN News — {q}',
      countLabel: 'Gevonden steden: {n}'
    },
    fr: {
      heading: 'Trouvez votre ville sur CCN News',
      placeholder: 'Tapez une ville, ex. Bruxelles, Londres, Varsovie…',
      hint: 'Nous couvrons déjà 33 villes en Pologne et dans le monde. Commencez à taper.',
      emptyTitle: 'Nous n’avons pas encore trouvé cette ville',
      emptyDesc: 'Souhaitez-vous CCN News à « {q} » ? Proposez-la à notre rédaction !',
      emptyBtn: 'Proposer « {q} »',
      subject: 'Suggestion de ville pour CCN News — {q}',
      countLabel: 'Villes trouvées : {n}'
    }
  };

  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ł/g, 'l')
      .trim();
  }

  function injectStyles() {
    if (document.getElementById('cc-city-search-style')) return;
    const style = document.createElement('style');
    style.id = 'cc-city-search-style';
    style.textContent = `
      .cc-city-search{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;display:grid;gap:14px;box-shadow:0 4px 18px rgba(10,11,14,.04)}
      .cc-city-search-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
      .cc-city-search-head h3{margin:0;font-size:17px;font-weight:800;color:#111318}
      .cc-city-search-count{font-size:12px;font-weight:700;color:#525866}
      .cc-city-search-box{position:relative;display:flex;align-items:center}
      .cc-city-search-box svg{position:absolute;left:14px;color:#6b7280;pointer-events:none}
      .cc-city-search-input{width:100%;min-height:48px;padding:0 16px 0 44px;border:1.5px solid #d1d5db;border-radius:12px;font:600 15px/1.2 'Inter',system-ui,sans-serif;color:#111318;background:#f9fafb;outline:none;transition:border-color .15s,background .15s,box-shadow .15s}
      .cc-city-search-input:focus{border-color:#b91c1c;background:#fff;box-shadow:0 0 0 3px rgba(185,28,28,.12)}
      .cc-city-search-hint{margin:0;font-size:13px;color:#525866}
      .cc-city-search-results{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
      .cc-city-card{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:52px;padding:10px 14px;border:1px solid #e5e7eb;border-radius:12px;background:#fff;color:#111318;text-decoration:none;transition:border-color .15s,transform .15s,box-shadow .15s}
      .cc-city-card:hover{border-color:#b91c1c;box-shadow:0 6px 16px rgba(10,11,14,.08);transform:translateY(-1px)}
      .cc-city-card.is-current{border-color:#b91c1c;background:#fef2f2}
      .cc-city-card strong{display:block;font-size:15px;font-weight:700;line-height:1.2}
      .cc-city-card small{display:block;font-size:12px;color:#525866;margin-top:2px}
      .cc-city-badge{font-size:11px;font-weight:800;letter-spacing:.04em;color:#b91c1c;background:#fef2f2;border:1px solid #fecaca;padding:3px 8px;border-radius:999px;white-space:nowrap}
      .cc-city-empty{background:#fff8f1;border:1px solid #fed7aa;border-radius:12px;padding:18px;display:grid;gap:10px}
      .cc-city-empty strong{font-size:16px;color:#9a3412}
      .cc-city-empty p{margin:0;font-size:14px;color:#431407;line-height:1.5}
      .cc-city-submit-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 20px;border-radius:999px;background:#FF7A00;color:#fff!important;font-size:14px;font-weight:800;text-decoration:none!important;width:fit-content;max-width:100%;box-sizing:border-box}
      .cc-city-submit-btn:hover{background:#FF8C33}
    `;
    document.head.appendChild(style);
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function mount(el) {
    const langKey = el.getAttribute('data-cc-city-search-lang') || 'pl';
    const t = I18N[langKey] || I18N.pl;
    const isForeign = langKey !== 'pl';
    const currentId = norm(el.getAttribute('data-cc-current') || '');

    el.innerHTML = `
      <div class="cc-city-search-head">
        <h3>${escapeHtml(t.heading)}</h3>
        <span class="cc-city-search-count" aria-live="polite"></span>
      </div>
      <div class="cc-city-search-box">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        <input type="search" class="cc-city-search-input" placeholder="${escapeHtml(t.placeholder)}" aria-label="${escapeHtml(t.heading)}" autocomplete="off">
      </div>
      <p class="cc-city-search-hint">${escapeHtml(t.hint)}</p>
      <div class="cc-city-search-results" role="list"></div>
    `;

    const input = el.querySelector('.cc-city-search-input');
    const resultsEl = el.querySelector('.cc-city-search-results');
    const countEl = el.querySelector('.cc-city-search-count');

    function render(query) {
      const nq = norm(query);
      let matches;
      if (!nq) {
        // Show 6 compact featured picks instead of a giant 33-city wall
        const featuredIds = isForeign
          ? ['londyn', 'chicago', 'toronto', 'dilbeek', 'dublin', 'berlin']
          : ['warszawa', 'krakow', 'londyn', 'berlin', 'dilbeek', 'nowy-jork'];
        matches = featuredIds.map(id => CITIES.find(c => c.id === id)).filter(Boolean);
        countEl.textContent = '';
      } else {
        matches = CITIES.filter(c => {
          const hay = norm([c.name, c.localName || '', c.region, c.kw].join(' '));
          return hay.includes(nq);
        }).slice(0, 10);
        countEl.textContent = matches.length ? t.countLabel.replace('{n}', String(matches.length)) : '';
      }

      if (nq && matches.length === 0) {
        const cleanQ = query.trim();
        const subj = encodeURIComponent(t.subject.replace('{q}', cleanQ));
        resultsEl.style.display = 'block';
        resultsEl.innerHTML = `
          <div class="cc-city-empty" role="status">
            <strong>${escapeHtml(t.emptyTitle)}</strong>
            <p>${escapeHtml(t.emptyDesc.replace('{q}', cleanQ))}</p>
            <a class="cc-city-submit-btn" href="mailto:kontakt@polskieradio.cc?subject=${subj}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
              <span>${escapeHtml(t.emptyBtn.replace('{q}', cleanQ))}</span>
            </a>
          </div>
        `;
        return;
      }

      resultsEl.style.display = 'grid';
      resultsEl.innerHTML = matches.map(c => {
        const useLocal = isForeign && c.localUrl;
        const href = useLocal ? c.localUrl : c.url;
        const label = useLocal ? c.localName : c.name;
        const badge = useLocal ? c.localBadge : (c.localBadge ? 'PL/' + c.localBadge : 'PL');
        const active = norm(c.id) === currentId ? ' is-current' : '';
        return `<a class="cc-city-card${active}" role="listitem" href="${href}">
          <span><strong>${escapeHtml(label)}</strong><small>${escapeHtml(c.region)}</small></span>
          <span class="cc-city-badge">${escapeHtml(badge)}</span>
        </a>`;
      }).join('');
    }

    input.addEventListener('input', () => render(input.value));
    render('');
  }

  function init() {
    const nodes = document.querySelectorAll('.cc-city-search');
    if (!nodes.length) return;
    injectStyles();
    nodes.forEach(mount);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
