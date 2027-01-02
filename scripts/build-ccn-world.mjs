#!/usr/bin/env node
/**
 * Generator dwóch dedykowanych stron w domyślnym BIAŁYM stylu /news (zgodnych z /news/panstwa/):
 *   - news/swiat/index.html  (PL, alias /news/świat → 301 w _worker.js; kompatybilna z 25 polskimi miastami)
 *   - news/world/index.html  (EN; kompatybilna z /news/panstwa/ i 10 miastami poza Polską)
 * Jedno źródło prawdy: data/ccn-world-commentaries.json
 * Zero fikcyjnych danych • Biblia Christian Culture (BCC) • Pomarańcz CTA #FF7A00
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT, 'data', 'ccn-world-commentaries.json');

const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
const entries = Array.isArray(data.entries) ? data.entries : [];
if (!entries.length) throw new Error('data/ccn-world-commentaries.json contains no entries');

const latest = entries[0];

const POLISH_CITIES = [
  ['Warszawa', '/news/warszawa/'],
  ['Kraków', '/news/krakow/'],
  ['Łódź', '/news/lodz/'],
  ['Wrocław', '/news/wroclaw/'],
  ['Poznań', '/news/poznan/'],
  ['Gdańsk', '/news/gdansk/'],
  ['Szczecin', '/news/szczecin/'],
  ['Bydgoszcz', '/news/bydgoszcz/'],
  ['Lublin', '/news/lublin/'],
  ['Białystok', '/news/bialystok/'],
  ['Katowice', '/news/katowice/'],
  ['Gdynia', '/news/gdynia/'],
  ['Częstochowa', '/news/czestochowa/'],
  ['Radom', '/news/radom/'],
  ['Toruń', '/news/torun/'],
  ['Kielce', '/news/kielce/'],
  ['Rzeszów', '/news/rzeszow/'],
  ['Olsztyn', '/news/olsztyn/'],
  ['Opole', '/news/opole/'],
  ['Zielona Góra', '/news/zielona-gora/'],
  ['Gorzów Wlkp.', '/news/gorzow-wielkopolski/'],
  ['Ostrowiec Świętokrzyski', '/news/ostrowiec-swietokrzyski/'],
  ['Stalowa Wola', '/news/stalowa-wola/'],
  ['Podkowa Leśna', '/news/podkowa-lesna/'],
  ['Zakopane', '/news/zakopane/']
];

const INTERNATIONAL_CITIES = [
  ['London', 'UK • EN', '/en/news/london/'],
  ['New York', 'USA • EN', '/en/news/new-york/'],
  ['Chicago', 'USA • EN', '/en/news/chicago/'],
  ['Dublin', 'Ireland • EN', '/en/news/dublin/'],
  ['Toronto', 'Canada • EN', '/en/news/toronto/'],
  ['Berlin', 'Germany • DE', '/de/news/berlin/'],
  ['Brussels', 'Belgium • FR', '/fr/news/bruxelles/'],
  ['Amsterdam', 'Netherlands • NL', '/nl/news/amsterdam/'],
  ['Dilbeek', 'Belgium • NL', '/nl/news/dilbeek/'],
  ['Oslo', 'Norway • NO', '/no/news/oslo/']
];

const esc = (s) => String(s || '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

function formatDate(iso, lang) {
  try {
    return new Intl.DateTimeFormat(lang === 'pl' ? 'pl-PL' : 'en-US', {
      day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Warsaw'
    }).format(new Date(`${iso}T12:00:00Z`));
  } catch {
    return iso;
  }
}

function buildPage(lang) {
  const isPl = lang === 'pl';
  const loc = latest[lang];
  const url = isPl ? 'https://polskieradio.cc/news/swiat/' : 'https://polskieradio.cc/news/world/';
  const altUrl = isPl ? 'https://polskieradio.cc/news/world/' : 'https://polskieradio.cc/news/swiat/';
  const heroImg = isPl ? '/images/news/world/ccn-swiat-hero.jpg' : '/images/news/world/ccn-world-hero.jpg';
  const bannerImg = isPl ? '/images/news/world/ccn-swiat-banner.png' : '/images/news/world/ccn-world-banner.png';
  const ogImg = `https://polskieradio.cc${heroImg}`;

  const pageTitle = isPl
    ? 'CCN Świat — Chrześcijańskie, biblijne komentarze do wydarzeń na świecie | Christian Culture'
    : 'CCN World — Christ-Centered Biblical Commentary on Global Events | Christian Culture';
  const pageDesc = isPl
    ? 'Codzienne, chrystocentryczne, biblijne komentarze ponad podziałami politycznymi. Kompatybilne z CCN News, polskimi miastami i katalogiem państw.'
    : 'Daily Christ-centered, non-partisan biblical commentary on world events, connected with global countries and international city editions outside Poland.';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: isPl ? 'CCN Świat — #Komentarz(Nie)Polityczny' : 'CCN World — #(Non)Political Commentary',
        url,
        inLanguage: isPl ? 'pl' : 'en',
        description: pageDesc,
        dateModified: data.updatedAt
      },
      {
        '@type': 'NewsArticle',
        headline: loc.title,
        description: loc.summary,
        datePublished: `${latest.date}T07:30:00+01:00`,
        dateModified: data.updatedAt,
        inLanguage: isPl ? 'pl' : 'en',
        image: ogImg,
        author: { '@type': 'Organization', name: 'Christian Culture — CCN News', url: 'https://polskieradio.cc/news/' },
        publisher: { '@type': 'Organization', name: 'Christian Culture', logo: { '@type': 'ImageObject', url: 'https://polskieradio.cc/app-christian-culture.png' } },
        mainEntityOfPage: url
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Christian Culture', item: 'https://polskieradio.cc/' },
          { '@type': 'ListItem', position: 2, name: 'CCN News', item: 'https://polskieradio.cc/news/' },
          { '@type': 'ListItem', position: 3, name: isPl ? 'Świat' : 'World', item: url }
        ]
      }
    ]
  };

  const tickerItems = isPl
    ? [
        `#KOMENTARZ (NIE)POLITYCZNY · ${esc(formatDate(latest.date, 'pl'))}`,
        esc(loc.title),
        `Słowo Boże: ${esc(loc.scripture.ref)} (BCC)`,
        '25 polskich miast w sieci lokalnej CCN News',
        'Radio Christian Culture 24/7 — bez reklam i bez opłat'
      ]
    : [
        `#(NON)POLITICAL COMMENTARY · ${esc(formatDate(latest.date, 'en'))}`,
        esc(loc.title),
        `Scripture Anchor: ${esc(loc.scripture.ref)}`,
        '210+ countries & 10 international city editions outside Poland',
        'Christian Culture Radio 24/7 — free and ad-free'
      ];

  const tickerHtml = tickerItems.map((t) =>
    `<a href="#komentarz-dzisiaj" class="ticker-item">${t}<span class="ticker-dot" aria-hidden="true">•</span></a>`
  ).join('');

  const featuredSlides = isPl
    ? [
        { k: 'Biblia Christian Culture', t: 'Czytaj Słowo Boże bezpłatnie — 66 ksiąg i 1 189 rozdziałów', u: '/biblia-christian-culture/', cta: 'Otwórz Biblię' },
        { k: 'CCN News Państwa', t: 'Katalog 210+ krajów świata w sieci Christian Culture', u: '/news/panstwa/', cta: 'Zobacz państwa' },
        { k: 'Wspieram to', t: 'Pomóż utrzymać niezależne, bezpłatne radio i komentarze', u: '/wspieraj', cta: 'Wspieram to' },
        { k: 'Akademia Biblijna', t: 'Codzienne bezpłatne lekcje „Z Biblią za Pan Brat”', u: '/akademia/', cta: 'Ucz się codziennie' }
      ]
    : [
        { k: 'Christian Culture Bible', t: 'Read Scripture free and ad-free across 66 books', u: '/biblia-christian-culture/', cta: 'Read Scripture' },
        { k: 'Global Countries', t: 'Browse 210+ countries in the CCN News directory', u: '/news/panstwa/', cta: 'Browse countries' },
        { k: 'Support Mission', t: 'Help keep daily biblical commentary free worldwide', u: '/fundacja/en/', cta: 'Support mission' },
        { k: 'Global Radio 24/7', t: 'Listen live on Christian Culture Global', u: '/en/', cta: 'Listen live' }
      ];

  const sectionsHtml = loc.sections.map((s) => `
    <div class="article-section">
      <h3>${esc(s.heading)}</h3>
      <p>${esc(s.body)}</p>
    </div>
  `).join('');

  const secondaryRefsHtml = (loc.secondaryScriptures || []).map((r) => `
    <a class="ref-card" href="${esc(r.url)}">
      <strong>${esc(r.ref)}</strong>
      <p>„${esc(r.quote)}”</p>
      <span class="ref-link">${isPl ? 'Czytaj rozdział →' : 'Read chapter →'}</span>
    </a>
  `).join('');

  const sourcesHtml = (latest.sources || []).map((src) =>
    `<a class="pill-btn" href="${esc(src.url)}" target="_blank" rel="noopener noreferrer">${esc(src.label)} ↗</a>`
  ).join('');

  const networkSectionHtml = isPl
    ? `
      <section class="card" id="polska-i-miasta">
        <h2>Polska i miasta w sieci CCN News</h2>
        <p class="section-sub">Wydania krajowe i lokalne zintegrowane z <strong>CCN Świat</strong>. Wybierz swoje miasto w Polsce lub przejdź do głównego wydania <a class="inline-link" href="/news/">CCN News</a> albo katalogu <a class="inline-link" href="/news/panstwa/">Państwa świata</a>.</p>
        <div class="city-grid">
          ${POLISH_CITIES.map(([name, href]) => `<a class="city-pill" href="${href}">${esc(name)}</a>`).join('')}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px">
          <a class="pill-btn pill-btn-orange" href="/news/">Główne wydanie CCN News →</a>
          <a class="pill-btn" href="/news/panstwa/">Katalog 210+ państw →</a>
          <a class="pill-btn" href="/news/world/">CCN World (EN) →</a>
        </div>
      </section>
    `
    : `
      <section class="card" id="countries-and-cities">
        <h2>Countries &amp; International Cities (Outside Poland)</h2>
        <p class="section-sub">Connected directly with the global <a class="inline-link" href="/news/panstwa/">Countries Directory (210+ nations)</a> and international city editions outside Poland.</p>
        <div class="intl-grid">
          ${INTERNATIONAL_CITIES.map(([city, meta, href]) => `
            <a class="country-card" href="${href}">
              <div class="country-top"><span class="badge-live">LIVE</span><span class="rank-pill">${esc(meta)}</span></div>
              <h3>${esc(city)}</h3>
              <span class="country-meta">Local international edition →</span>
            </a>
          `).join('')}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px">
          <a class="pill-btn pill-btn-orange" href="/news/panstwa/">Open 210+ Countries Directory →</a>
          <a class="pill-btn" href="/en/">Christian Culture Global (EN) →</a>
          <a class="pill-btn" href="/news/swiat/">CCN Świat (PL) →</a>
        </div>
      </section>
    `;

  const archiveCardsHtml = entries.map((item) => {
    const c = item[lang];
    return `
      <article class="archive-card" data-region="${esc(item.region)}" data-search="${esc((c.title + ' ' + c.summary + ' ' + (c.tags || []).join(' ')).toLowerCase())}">
        <div class="archive-top">
          <span class="badge-date">${esc(formatDate(item.date, lang))}</span>
          <span class="rank-pill">${isPl ? 'Wydanie' : 'Edition'} #${item.edition || 1}</span>
        </div>
        <h3>${esc(c.title)}</h3>
        <p>${esc(c.summary)}</p>
        <div class="archive-tags">${(c.tags || []).map(t => `<span>${esc(t)}</span>`).join('')}</div>
        <div class="archive-foot">
          <a class="pill-btn pill-btn-orange" href="#komentarz-dzisiaj">${isPl ? 'Czytaj komentarz' : 'Read commentary'}</a>
          <a class="pill-btn" href="${esc(c.scripture.url)}">${esc(c.scripture.ctaLabel || (isPl ? 'Czytaj Biblię' : 'Read Scripture'))}</a>
        </div>
      </article>
    `;
  }).join('');

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(pageDesc)}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="pl" href="https://polskieradio.cc/news/swiat/">
<link rel="alternate" hreflang="en" href="https://polskieradio.cc/news/world/">
<link rel="alternate" hreflang="x-default" href="https://polskieradio.cc/news/swiat/">
<link rel="preload" as="image" href="${bannerImg}">
<meta property="og:site_name" content="Christian Culture — polskieradio.cc">
<meta property="og:locale" content="${isPl ? 'pl_PL' : 'en_US'}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(pageTitle)}">
<meta property="og:description" content="${esc(pageDesc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ogImg}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(pageTitle)}">
<meta name="twitter:description" content="${esc(pageDesc)}">
<meta name="twitter:image" content="${ogImg}">
<meta name="theme-color" content="#ffffff">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-Y4EFTVBPE3"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-Y4EFTVBPE3');</script>
<style>
  :root{--bg:#ffffff;--surface:#f8f9fa;--line:#e5e7eb;--ink:#111318;--muted:#525866;--crimson:#b91c1c;--crimson-deep:#1a0508;--orange:#FF7A00;--orange-hover:#FF8C33;--orange-deep:#E66A00;--gold:#C4A35A;--black:#0a0b0e}
  *{box-sizing:border-box}
  html,body{margin:0;padding:0;max-width:100%;overflow-x:clip;background:var(--bg);color:var(--ink);font:16px/1.65 'Inter',system-ui,-apple-system,sans-serif}
  a{color:inherit;text-decoration:none}
  a:focus-visible,button:focus-visible,input:focus-visible{outline:2px solid var(--orange);outline-offset:2px}
  .skip-link{position:absolute;left:-9999px;top:0;background:var(--orange);color:#fff;padding:12px 18px;font-weight:800;z-index:99}
  .skip-link:focus{left:12px;top:12px;border-radius:10px}
  .wrap{width:100%;max-width:1200px;margin:0 auto;padding-inline:16px}
  .eco-bar{background:var(--black);color:#d1d5db;font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;border-bottom:1px solid rgba(255,255,255,.08)}
  .eco-inner{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:38px;overflow-x:auto;scrollbar-width:none}
  .eco-inner::-webkit-scrollbar{display:none}
  .eco-links{display:flex;align-items:center;gap:16px;white-space:nowrap}
  .eco-links a{padding:10px 0;min-height:40px;display:inline-flex;align-items:center;color:#d1d5db}
  .eco-links a:hover{color:#fff}
  .eco-links a.is-active{color:#ef4444;border-bottom:2px solid #ef4444}
  header.site-head{position:sticky;top:0;z-index:30;background:#fff;border-bottom:1px solid var(--line)}
  .head-inner{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:66px;padding:8px 0;flex-wrap:wrap}
  .ccn-brand{display:inline-flex;align-items:center;gap:10px;min-height:44px}
  .ccn-blocks{display:inline-flex;gap:3px}
  .ccn-blocks span{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;background:#0f1115;color:#fff;font-weight:900;font-size:15px}
  .ccn-blocks span:last-child{background:var(--crimson)}
  .ccn-word{display:flex;flex-direction:column;line-height:1}
  .ccn-word strong{color:var(--crimson);font-size:17px;font-weight:800;letter-spacing:.04em}
  .ccn-word small{color:var(--muted);font-size:9px;letter-spacing:.12em;text-transform:uppercase;margin-top:2px}
  .header-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .pill-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:#fff;color:var(--ink);font-size:13px;font-weight:700;cursor:pointer;transition:border-color .18s,background .18s,transform .18s;white-space:nowrap}
  .pill-btn:hover{border-color:#9ca3af;background:#f9fafb}
  .pill-btn-orange{background:var(--orange);color:#fff;border-color:var(--orange)}
  .pill-btn-orange:hover{background:var(--orange-hover);border-color:var(--orange-hover)}
  .pill-btn-orange:active{background:var(--orange-deep)}
  .support-btn svg{width:16px;height:16px;flex-shrink:0}
  @media(max-width:440px){.support-label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}.support-btn{padding:0 12px;min-width:44px}}
  .ticker{background:#0b0c10;color:#fff;border-bottom:1px solid #1f2937}
  .ticker-inner{display:flex;align-items:center;gap:12px;min-height:44px;padding:6px 0;font-size:13px;overflow:hidden}
  .ticker-badge{background:var(--crimson);color:#fff;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:4px 10px;border-radius:3px;white-space:nowrap;flex-shrink:0}
  .ticker-viewport{position:relative;flex:1 1 auto;min-width:0;overflow:hidden}
  .ticker-track{display:inline-flex;align-items:center;white-space:nowrap;will-change:transform;animation:ccTickerLoop 46s linear infinite}
  .ticker-viewport:hover .ticker-track{animation-play-state:paused}
  .ticker-item{color:#f3f4f6;white-space:nowrap;padding-right:10px}
  .ticker-dot{color:var(--gold);margin:0 14px}
  @keyframes ccTickerLoop{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(-50%,0,0)}}
  main{padding:18px 0 56px;background:var(--bg)}
  .banner-strip{background:#fff;border:1px solid var(--line);border-radius:14px;padding:10px;margin-bottom:20px;overflow:hidden}
  .banner-strip img{display:block;width:100%;height:auto;border-radius:8px}
  .cc-two-col{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,360px);gap:24px;align-items:start}
  .content-col{display:grid;gap:22px;min-width:0}
  .side-col{display:grid;gap:18px;min-width:0;position:sticky;top:82px}
  .hero-media{margin:0;border-radius:16px;overflow:hidden;border:1px solid var(--line);box-shadow:0 12px 32px rgba(10,11,14,.12);background:#0a0b0e}
  .hero-media img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover}
  .hero-card{position:relative;overflow:hidden;background:linear-gradient(145deg,#111318 0%,#26080d 65%,#0a0b0e 100%);color:#fff;border-radius:16px;padding:28px;border:1px solid #1f2937}
  .hero-inner{position:relative;z-index:2}
  .eyebrow{display:inline-flex;align-items:center;gap:6px;background:var(--crimson);color:#fff;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:5px 12px;border-radius:999px;margin-bottom:14px}
  .hero-card h1{margin:0 0 12px;font:700 clamp(28px,3.6vw,42px)/1.14 'Merriweather',Georgia,serif;color:#fff}
  .hero-card p{margin:0 0 18px;color:#e5e7eb;font-size:16px;max-width:62ch}
  .hero-actions{display:flex;flex-wrap:wrap;gap:10px}
  .stats-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
  .stat-box{background:var(--surface);border:1px solid var(--line);border-top:3px solid var(--gold);border-radius:12px;padding:14px}
  .stat-box strong{display:block;font-size:20px;color:var(--ink)}
  .stat-box span{font-size:12px;color:var(--muted);font-weight:600}
  .card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:24px}
  .card h2{margin:0 0 12px;font:700 22px/1.25 'Merriweather',Georgia,serif;color:var(--ink)}
  .section-sub{margin:0 0 14px;color:var(--muted);font-size:15px}
  .inline-link{color:var(--crimson);font-weight:700;text-decoration:underline;text-underline-offset:3px}
  .article-meta{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
  .badge-date{font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#fff;background:var(--crimson);padding:4px 10px;border-radius:999px}
  .rank-pill{font-size:11px;font-weight:800;padding:4px 9px;border-radius:999px;background:#f1f5f9;color:#334155}
  .badge-live{font-size:11px;font-weight:800;padding:3px 8px;border-radius:999px;background:#fef2f2;color:var(--crimson)}
  .article-subtitle{margin:0 0 14px;font-size:17px;color:#334155;font-weight:500}
  .article-section{margin-top:20px;padding-top:16px;border-top:1px solid var(--line)}
  .article-section h3{margin:0 0 8px;font-size:18px;color:var(--ink)}
  .article-section p{margin:0;color:#27272a}
  .scripture-box{margin-top:22px;background:var(--surface);border:1px solid var(--line);border-left:4px solid var(--orange);border-radius:14px;padding:20px;display:grid;gap:10px}
  .scripture-box blockquote{margin:0;font:italic 19px/1.55 'Lora',Georgia,serif;color:var(--ink)}
  .scripture-box cite{font-style:normal;font-size:13px;font-weight:700;color:var(--crimson)}
  .refs-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:18px}
  .ref-card{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:15px;display:flex;flex-direction:column;gap:8px;transition:border-color .18s,box-shadow .18s}
  .ref-card:hover{border-color:var(--gold);box-shadow:0 6px 18px rgba(10,11,14,.07)}
  .ref-card strong{color:var(--crimson);font-size:13px}
  .ref-card p{margin:0;color:#334155;font-size:14px;flex:1}
  .ref-link{font-size:13px;font-weight:700;color:var(--orange)}
  .prayer-box{margin-top:18px;background:#fffaf5;border:1px solid #fed7aa;border-radius:14px;padding:18px}
  .prayer-box h3{margin:0 0 6px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--orange-deep)}
  .prayer-box p{margin:0;font-style:italic;color:#1f2937}
  .sources-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
  .city-grid{display:flex;flex-wrap:wrap;gap:8px}
  .city-pill{display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-size:13px;font-weight:700;transition:border-color .18s,background .18s}
  .city-pill:hover{border-color:var(--crimson);background:#fef2f2;color:var(--crimson)}
  .intl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}
  .country-card{display:flex;flex-direction:column;gap:6px;padding:14px;border:1px solid var(--line);border-left:4px solid var(--crimson);border-radius:12px;background:#fff;transition:border-color .18s,box-shadow .18s}
  .country-card:hover{border-color:var(--gold);box-shadow:0 8px 20px rgba(10,11,14,.08)}
  .country-top{display:flex;justify-content:space-between;align-items:center;gap:6px}
  .country-card h3{margin:2px 0;font-size:16px;color:var(--ink)}
  .country-meta{font-size:12px;color:var(--muted)}
  .search-input{width:100%;min-height:48px;padding:0 16px;border-radius:12px;border:1px solid #cbd5e1;font-size:16px;font-family:inherit;background:#fff;color:var(--ink)}
  .search-input:focus{outline:2px solid var(--orange);border-color:var(--orange)}
  .archive-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px;margin-top:14px}
  .archive-card{display:flex;flex-direction:column;gap:10px;padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--surface)}
  .archive-top{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
  .archive-card h3{margin:0;font:700 18px/1.3 'Merriweather',Georgia,serif;color:var(--ink)}
  .archive-card p{margin:0;color:var(--muted);font-size:14px;flex:1}
  .archive-tags{display:flex;flex-wrap:wrap;gap:6px}
  .archive-tags span{font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;background:#e5e7eb;color:#374151}
  .archive-foot{display:flex;flex-wrap:wrap;gap:8px}
  .verse-panel{background:linear-gradient(160deg,#3b0a12 0%,var(--crimson-deep) 100%);color:#fff;border-radius:16px;padding:22px;border:1px solid rgba(185,28,28,.45);display:grid;gap:10px}
  .verse-panel blockquote{margin:0;font:italic 17px/1.55 'Lora',Georgia,serif}
  .side-card{background:var(--surface);border:1px solid var(--line);border-top:4px solid var(--orange);border-radius:16px;padding:20px;display:grid;gap:12px}
  .side-card h3{margin:0;font-size:13px;letter-spacing:.09em;text-transform:uppercase;color:var(--crimson)}
  .promo-slide{display:none;gap:10px}
  .promo-slide.is-active{display:grid}
  .promo-slide strong{font-size:16px;color:var(--ink)}
  .promo-slide p{margin:0;color:var(--muted);font-size:14px}
  .promo-dots{display:flex;gap:8px;align-items:center}
  .promo-dot{width:24px;height:24px;padding:0;border:0;background:transparent;cursor:pointer;display:grid;place-items:center}
  .promo-dot::before{content:'';width:8px;height:8px;border-radius:50%;background:#cbd5e1}
  .promo-dot.is-active::before{background:var(--orange);transform:scale(1.25)}
  footer.site-foot{background:var(--black);color:#d1d5db;padding:26px 0;font-size:13px;margin-top:40px}
  .foot-inner{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
  @media(max-width:960px){
    .cc-two-col{grid-template-columns:1fr}
    .side-col{position:static}
    .stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
    .refs-grid{grid-template-columns:1fr}
  }
  @media(prefers-reduced-motion:reduce){.ticker-track{animation-duration:96s}}
</style>
</head>
<body>
<a class="skip-link" href="#main-content">${isPl ? 'Przejdź do treści' : 'Skip to content'}</a>

<div class="eco-bar"><div class="wrap eco-inner"><div class="eco-links">
  <a href="/">Radio CC</a>
  <a href="/news/">CCN News</a>
  <a href="/news/swiat/"${isPl ? ' class="is-active"' : ''}>Świat</a>
  <a href="/news/world/"${!isPl ? ' class="is-active"' : ''}>World</a>
  <a href="/news/panstwa/">${isPl ? 'Państwa' : 'Countries'}</a>
  <a href="/biblia-christian-culture/">${isPl ? 'Biblia CC' : 'Bible CC'}</a>
  <a href="/akademia/">${isPl ? 'Akademia' : 'Academy'}</a>
  <a href="/wyszukiwarka/">${isPl ? 'Szukaj @w' : 'Search @w'}</a>
</div></div></div>

<header class="site-head"><div class="wrap head-inner">
  <a class="ccn-brand" href="${url}">
    <span class="ccn-blocks" aria-hidden="true"><span>C</span><span>C</span><span>N</span></span>
    <span class="ccn-word">
      <strong>${isPl ? 'CCN ŚWIAT' : 'CCN WORLD'}</strong>
      <small>${isPl ? '#Komentarz(Nie)Polityczny' : '#(Non)Political Commentary'}</small>
    </span>
  </a>
  <div class="header-right">
    <a class="pill-btn" href="${altUrl}" aria-label="${isPl ? 'Switch to English CCN World' : 'Przejdź na polską wersję CCN Świat'}">${isPl ? 'EN' : 'PL'}</a>
    <a class="pill-btn pill-btn-orange support-btn" href="${isPl ? '/wspieraj' : '/fundacja/en/'}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7-4.5-9.5-8.5C.7 9.4 2.4 5.5 6.3 5.5c2 0 3.7 1.1 4.7 2.7 1-1.6 2.7-2.7 4.7-2.7 3.9 0 5.6 3.9 3.8 7C19 16.5 12 21 12 21z"/></svg>
      <span class="support-label">${isPl ? 'Wspieram to' : 'Support Mission'}</span>
    </a>
  </div>
</div></header>

<div class="ticker" aria-label="${isPl ? 'Pasek informacji CCN Świat' : 'CCN World news ticker'}">
  <div class="wrap ticker-inner">
    <span class="ticker-badge">${isPl ? 'CCN ŚWIAT' : 'CCN WORLD'}</span>
    <div class="ticker-viewport"><div class="ticker-track">${tickerHtml}${tickerHtml}</div></div>
  </div>
</div>

<main id="main-content">
  <div class="wrap">
    <div class="banner-strip">
      <img src="${bannerImg}" width="1600" height="320" alt="${isPl ? 'CCN Świat — #Komentarz(Nie)Polityczny' : 'CCN World — #(Non)Political Commentary'}">
    </div>

    <div class="cc-two-col">
      <div class="content-col">
        <figure class="hero-media">
          <img src="${heroImg}" width="1600" height="900" alt="${isPl ? 'CCN Świat — Wydarzenia, Analizy, Komentarze' : 'CCN World — Events, Analysis, Commentary'}">
        </figure>
        <section class="hero-card">
          <div class="hero-inner">
            <span class="eyebrow">${isPl ? '#KOMENTARZ (NIE)POLITYCZNY • CODZIENNIE' : '#(NON)POLITICAL COMMENTARY • DAILY'}</span>
            <h1>${isPl ? 'CCN Świat: Ewangelia w obliczu wydarzeń globalnych' : 'CCN World: Biblical Clarity on Global Events'}</h1>
            <p>${isPl ? 'Codzienne, chrześcijańskie, chrystocentryczne komentarze ponad podziałami politycznymi — połączone z głównym wydaniem CCN News, polskimi miastami i katalogiem państw.' : 'Daily Christ-centered, non-partisan biblical commentary on world news — connected with the global countries directory and international city editions outside Poland.'}</p>
            <div class="hero-actions">
              <a class="pill-btn pill-btn-orange" href="#komentarz-dzisiaj">${isPl ? 'Czytaj dzisiejszy komentarz' : 'Read today’s commentary'}</a>
              <a class="pill-btn" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.28)" href="${isPl ? '#polska-i-miasta' : '#countries-and-cities'}">${isPl ? 'Polska i 25 miast' : 'Countries & 10 cities'}</a>
              <button class="pill-btn" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.28)" type="button" id="ccShareBtn">${isPl ? 'Udostępnij' : 'Share'}</button>
            </div>
          </div>
        </section>

        <div class="stats-grid">
          <div class="stat-box"><strong>${entries.length}</strong><span>${isPl ? 'wydań komentarza' : 'published editions'}</span></div>
          <div class="stat-box"><strong>${isPl ? '25' : '210+'}</strong><span>${isPl ? 'miast w Polsce' : 'countries covered'}</span></div>
          <div class="stat-box"><strong>${isPl ? '66' : '10'}</strong><span>${isPl ? 'ksiąg Biblii CC' : 'global city hubs'}</span></div>
          <div class="stat-box"><strong>24/7</strong><span>${isPl ? 'radio bez reklam' : 'ad-free radio'}</span></div>
        </div>

        <article class="card" id="komentarz-dzisiaj">
          <div class="article-meta">
            <span class="badge-date">${esc(formatDate(latest.date, lang))}</span>
            <span class="rank-pill">${isPl ? 'Wydanie' : 'Edition'} #${latest.edition || 1}</span>
            <span class="rank-pill">${isPl ? 'Komentarz biblijny' : 'Biblical Commentary'}</span>
          </div>
          <h2>${esc(loc.title)}</h2>
          <p class="article-subtitle">${esc(loc.subtitle)}</p>
          <p style="margin:0;color:#27272a">${esc(loc.summary)}</p>

          ${sectionsHtml}

          <div class="scripture-box">
            <blockquote>„${esc(loc.scripture.quote)}”</blockquote>
            <cite>${esc(loc.scripture.ref)} — ${esc(loc.scripture.translation)}</cite>
            <div><a class="pill-btn pill-btn-orange" href="${esc(loc.scripture.url)}">${esc(loc.scripture.ctaLabel)}</a></div>
          </div>

          <div class="refs-grid">${secondaryRefsHtml}</div>

          <div class="prayer-box">
            <h3>${isPl ? 'Modlitwa na dziś' : 'Prayer for today'}</h3>
            <p>${esc(loc.prayer)}</p>
          </div>

          <div style="margin-top:18px">
            <h3 style="margin:0 0 8px;font-size:14px;color:var(--muted);text-transform:uppercase;letter-spacing:.06em">${isPl ? 'Źródła wydarzeń' : 'Event sources'}</h3>
            <div class="sources-row">${sourcesHtml}</div>
          </div>
        </article>

        ${networkSectionHtml}

        <section class="card" id="archiwum">
          <h2>${isPl ? 'Archiwum komentarzy' : 'Commentary archive'}</h2>
          <input class="search-input" type="search" id="ccWorldSearch" placeholder="${isPl ? 'Szukaj po temacie lub regionie…' : 'Search by topic or region…'}" aria-label="${isPl ? 'Szukaj komentarzy' : 'Search commentaries'}">
          <div class="archive-grid" id="ccWorldArchive">${archiveCardsHtml}</div>
        </section>
      </div>

      <aside class="side-col">
        <div class="side-card">
          <h3>★ ${isPl ? 'Polecamy' : 'Featured'}</h3>
          ${featuredSlides.map((s, i) => `
            <div class="promo-slide${i === 0 ? ' is-active' : ''}" data-promo="${i}">
              <span style="font-size:12px;color:var(--muted);font-weight:700">${esc(s.k)}</span>
              <strong>${esc(s.t)}</strong>
              <a class="pill-btn pill-btn-orange" href="${esc(s.u)}">${esc(s.cta)}</a>
            </div>
          `).join('')}
          <div class="promo-dots" role="tablist" aria-label="${isPl ? 'Slajdy promocji' : 'Featured slides'}">
            ${featuredSlides.map((_, i) => `<button type="button" class="promo-dot${i === 0 ? ' is-active' : ''}" data-dot="${i}" aria-label="${i + 1}"></button>`).join('')}
          </div>
        </div>

        <div class="verse-panel">
          <span style="font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--gold)">${isPl ? 'Werset dnia • BCC' : 'Scripture Anchor • BCC'}</span>
          <blockquote>„${esc(loc.secondaryScriptures?.[1]?.quote || loc.scripture.quote)}”</blockquote>
          <span style="font-size:13px;color:#e5e7eb;font-weight:700">${esc(loc.secondaryScriptures?.[1]?.ref || loc.scripture.ref)}</span>
          <a class="pill-btn pill-btn-orange" href="${esc(loc.secondaryScriptures?.[1]?.url || loc.scripture.url)}">${isPl ? 'Czytaj w Biblii CC' : 'Read in Bible CC'}</a>
        </div>

        <div class="side-card">
          <h3>${isPl ? 'Wspieraj niezależny głos Ewangelii' : 'Support independent Gospel voice'}</h3>
          <p style="margin:0;color:var(--muted);font-size:14px">${isPl ? 'Codzienne komentarze, Biblia Christian Culture i radio 24/7 pozostają całkowicie bezpłatne i bez reklam.' : 'Daily commentaries, Bible resources, and 24/7 radio remain completely free and ad-free.'}</p>
          <a class="pill-btn pill-btn-orange" href="${isPl ? '/wspieraj' : '/fundacja/en/'}">${isPl ? 'Wspieram to' : 'Support mission'}</a>
          <a class="pill-btn" href="https://patronite.pl/osobowoscplus" target="_blank" rel="noopener noreferrer">Patronite ↗</a>
        </div>

        <div class="card">
          <h2 style="font-size:18px">${isPl ? 'Wersja międzynarodowa' : 'Polish edition'}</h2>
          <p class="section-sub" style="margin-bottom:12px">${isPl ? 'Ten sam codzienny komentarz po angielsku wraz z miastami poza Polską.' : 'Read the same daily biblical commentary in Polish alongside 25 Polish cities.'}</p>
          <a class="pill-btn pill-btn-orange" style="width:100%" href="${altUrl}">${isPl ? 'Open CCN World (EN) →' : 'Otwórz CCN Świat (PL) →'}</a>
        </div>
      </aside>
    </div>
  </div>
</main>

<footer class="site-foot">
  <div class="wrap foot-inner">
    <span>© 2027 Christian Culture • ${isPl ? 'CCN Świat (#KomentarzNiepolityczny)' : 'CCN World (#NonPoliticalCommentary)'}</span>
    <div style="display:flex;gap:14px;flex-wrap:wrap">
      <a href="/news/">CCN News</a>
      <a href="/news/panstwa/">${isPl ? 'Państwa' : 'Countries'}</a>
      <a href="${altUrl}">${isPl ? 'CCN World (EN)' : 'CCN Świat (PL)'}</a>
      <a href="/biblia-christian-culture/">${isPl ? 'Biblia CC' : 'Bible CC'}</a>
      <a href="${isPl ? '/wspieraj' : '/fundacja/en/'}">${isPl ? 'Wspieram to' : 'Support'}</a>
    </div>
  </div>
</footer>

<script>
(function(){
  const shareBtn = document.getElementById('ccShareBtn');
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const payload = { title: document.title, url: location.href };
      try {
        if (navigator.share) { await navigator.share(payload); }
        else if (navigator.clipboard) { await navigator.clipboard.writeText(location.href); shareBtn.textContent = ${JSON.stringify(isPl ? 'Skopiowano link!' : 'Link copied!')}; }
      } catch (_) {}
    });
  }
  const slides = Array.from(document.querySelectorAll('.promo-slide'));
  const dots = Array.from(document.querySelectorAll('.promo-dot'));
  let cur = 0;
  function show(i){
    cur = (i + slides.length) % slides.length;
    slides.forEach((s, idx) => s.classList.toggle('is-active', idx === cur));
    dots.forEach((d, idx) => d.classList.toggle('is-active', idx === cur));
  }
  dots.forEach(d => d.addEventListener('click', () => show(Number(d.dataset.dot || 0))));
  if (slides.length > 1) setInterval(() => show(cur + 1), 10000);

  const qInput = document.getElementById('ccWorldSearch');
  const cards = Array.from(document.querySelectorAll('.archive-card'));
  if (qInput) {
    qInput.addEventListener('input', () => {
      const q = qInput.value.trim().toLowerCase();
      cards.forEach(c => { c.style.display = (!q || (c.dataset.search || '').includes(q)) ? '' : 'none'; });
    });
  }
})();
</script>
</body>
</html>
`;
}

for (const [lang, rel] of [['pl', 'news/swiat/index.html'], ['en', 'news/world/index.html']]) {
  const outPath = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buildPage(lang), 'utf8');
  console.log(`Generated ${rel} (${entries.length} editions)`);
}
