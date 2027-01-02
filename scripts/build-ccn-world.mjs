#!/usr/bin/env node
/**
 * Generator dwóch dedykowanych stron 2027 FULL PREMIUM:
 *   - news/swiat/index.html  (PL, alias /news/świat → 301 w _worker.js)
 *   - news/world/index.html  (EN)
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
    ? 'Codzienne, chrystocentryczne, biblijne komentarze ponad podziałami politycznymi. Wydarzenia, analizy i nadzieja w Słowie Bożym (Biblia Christian Culture).'
    : 'Daily Christ-centered, non-partisan biblical commentary on current world events. Verified facts, Gospel wisdom, and peace rooted in Scripture.';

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
        'Radio Christian Culture 24/7 — bez reklam i bez opłat',
        'Codzienna analiza świata przez pryzmat Ewangelii Jezusa Chrystusa'
      ]
    : [
        `#(NON)POLITICAL COMMENTARY · ${esc(formatDate(latest.date, 'en'))}`,
        esc(loc.title),
        `Scripture Anchor: ${esc(loc.scripture.ref)}`,
        'Christian Culture Radio 24/7 — free and ad-free',
        'Daily global events examined through the Gospel of Jesus Christ'
      ];

  const tickerHtml = tickerItems.map((t, idx) =>
    `<a href="#komentarz-dzisiaj" class="ticker-item">${t}<span class="ticker-dot" aria-hidden="true">•</span></a>`
  ).join('');

  const featuredSlides = isPl
    ? [
        { k: 'Biblia Christian Culture', t: 'Czytaj Słowo Boże za darmo i bez reklam — 66 ksiąg', u: '/biblia-christian-culture/', cta: 'Otwórz Biblię' },
        { k: 'Radio CC 24/7', t: 'Słuchaj Polskiego Radia Christian Culture na żywo', u: '/', cta: 'Słuchaj teraz' },
        { k: 'Wspieram to', t: 'Pomóż nam nieść Ewangelię każdego dnia do całego świata', u: '/wspieraj', cta: 'Wspieraj misję' },
        { k: 'Akademia Biblijna', t: 'Codzienne bezpłatne lekcje „Z Biblią za Pan Brat”', u: '/akademia/', cta: 'Ucz się codziennie' }
      ]
    : [
        { k: 'Christian Culture Bible', t: 'Read Scripture free and ad-free across 66 books', u: '/biblia-christian-culture/', cta: 'Read Scripture' },
        { k: 'CC Global Radio', t: 'Listen to Christian Culture Global 24/7 live stream', u: '/en/', cta: 'Listen live' },
        { k: 'Support Mission', t: 'Help keep daily biblical commentary free for everyone', u: '/fundacja/en/', cta: 'Support mission' },
        { k: 'Global News', t: 'Explore Christian Culture country & city hubs', u: '/news/panstwa/', cta: 'Explore hubs' }
      ];

  const sectionsHtml = loc.sections.map((s) => `
    <div class="article-section reveal">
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
    `<a class="pill-btn source-btn" href="${esc(src.url)}" target="_blank" rel="noopener noreferrer">${esc(src.label)} ↗</a>`
  ).join('');

  const archiveCardsHtml = entries.map((item) => {
    const c = item[lang];
    return `
      <article class="archive-card reveal" data-region="${esc(item.region)}" data-search="${esc((c.title + ' ' + c.summary + ' ' + (c.tags || []).join(' ')).toLowerCase())}">
        <div class="archive-top">
          <span class="badge-date">${esc(formatDate(item.date, lang))}</span>
          <span class="badge-edition">${isPl ? 'Wydanie' : 'Edition'} #${item.edition || 1}</span>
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
<link rel="preload" as="image" href="${heroImg}">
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
<meta name="theme-color" content="#050505">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-Y4EFTVBPE3"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-Y4EFTVBPE3');</script>
<style>
  :root{--bg:#050505;--surface:#111111;--surface-2:#161616;--line:rgba(255,255,255,.11);--ink:#f5f5f5;--muted:#b7b5ad;--orange:#FF7A00;--orange-hover:#FF8C33;--orange-deep:#E66A00;--gold:#C4A35A;--crimson:#b91c1c;--radius:18px;--ease:cubic-bezier(.2,.7,.2,1)}
  *{box-sizing:border-box}
  html{scroll-behavior:smooth;background:var(--bg);color:var(--ink)}
  body{margin:0;padding:0 0 calc(28px + env(safe-area-inset-bottom));max-width:100%;overflow-x:clip;background:var(--bg);color:var(--ink);font:16px/1.65 'Inter',system-ui,-apple-system,Segoe UI,sans-serif}
  a{color:inherit;text-decoration:none}
  a:focus-visible,button:focus-visible,input:focus-visible{outline:2px solid var(--orange);outline-offset:2px}
  .skip-link{position:absolute;left:-9999px;top:0;background:var(--orange);color:#fff;padding:12px 18px;font-weight:800;z-index:99}
  .skip-link:focus{left:12px;top:12px;border-radius:10px}
  .wrap{width:100%;max-width:1240px;margin:0 auto;padding-inline:16px}
  .eco-bar{background:#000;border-bottom:1px solid var(--line);font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#cfcdc4}
  .eco-inner{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:40px;overflow-x:auto;scrollbar-width:none}
  .eco-inner::-webkit-scrollbar{display:none}
  .eco-links{display:flex;align-items:center;gap:16px;white-space:nowrap}
  .eco-links a{padding:11px 0;min-height:44px;display:inline-flex;align-items:center;color:#cfcdc4;transition:color .2s}
  .eco-links a:hover{color:#fff}
  .eco-links a.is-active{color:var(--orange);border-bottom:2px solid var(--orange)}
  header.site-head{position:sticky;top:0;z-index:40;background:rgba(5,5,5,.88);backdrop-filter:blur(16px);border-bottom:1px solid var(--line)}
  .head-inner{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:68px;padding:8px 0}
  .brand-link{display:inline-flex;align-items:center;gap:10px;min-height:44px;min-width:0}
  .brand-logo{width:36px;height:36px;border-radius:10px;flex-shrink:0}
  .brand-text{display:flex;flex-direction:column;line-height:1.05;min-width:0}
  .brand-text strong{font-size:15px;font-weight:800;letter-spacing:.04em;color:#fff;white-space:nowrap}
  .brand-text small{font-size:10px;letter-spacing:.13em;text-transform:uppercase;color:var(--gold);margin-top:2px;white-space:nowrap}
  .header-right{display:flex;align-items:center;gap:8px;flex-shrink:0}
  .pill-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:rgba(255,255,255,.04);color:#fff;font-size:14px;font-weight:700;cursor:pointer;transition:transform .24s cubic-bezier(.34,1.56,.64,1),background .2s,border-color .2s;white-space:nowrap}
  .pill-btn:hover{border-color:rgba(255,255,255,.3);background:rgba(255,255,255,.09);transform:translateY(-1px)}
  .pill-btn-orange{background:var(--orange);border-color:var(--orange);color:#fff}
  .pill-btn-orange:hover{background:var(--orange-hover);border-color:var(--orange-hover)}
  .pill-btn-orange:active{background:var(--orange-deep)}
  .support-btn{padding:0 16px}
  .support-btn svg{width:17px;height:17px;flex-shrink:0}
  @media(max-width:440px){.support-label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}.support-btn{padding:0 12px;min-width:44px}}
  .ticker{background:#0c0c0c;border-bottom:1px solid var(--line);overflow:hidden}
  .ticker-inner{display:flex;align-items:center;gap:12px;min-height:44px;padding:4px 0}
  .ticker-badge{background:var(--orange);color:#fff;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:5px 10px;border-radius:4px;white-space:nowrap;flex-shrink:0}
  .ticker-viewport{flex:1 1 auto;min-width:0;overflow:hidden}
  .ticker-track{display:inline-flex;align-items:center;white-space:nowrap;will-change:transform;animation:ccWorldTicker 64s linear infinite}
  .ticker-viewport:hover .ticker-track{animation-play-state:paused}
  .ticker-item{font-size:13px;font-weight:600;color:#eceae2;padding-right:8px}
  .ticker-dot{color:var(--gold);margin:0 16px}
  @keyframes ccWorldTicker{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(-50%,0,0)}}
  .hero{position:relative;min-height:clamp(540px,82vh,820px);display:flex;align-items:center;overflow:hidden;border-bottom:1px solid var(--line)}
  .hero-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:76% center;pointer-events:none;transform:scale(1.03);animation:ccKenBurns 26s ease-in-out infinite alternate;opacity:.9}
  @keyframes ccKenBurns{0%{transform:scale(1.02) translate3d(0,0,0)}100%{transform:scale(1.08) translate3d(-1%,-1%,0)}}
  .hero::after{content:'';position:absolute;inset:0;background:linear-gradient(96deg,rgba(5,5,5,.99) 0%,rgba(5,5,5,.96) 44%,rgba(5,5,5,.52) 66%,rgba(5,5,5,.28) 100%),linear-gradient(0deg,rgba(5,5,5,.96) 0%,transparent 36%);pointer-events:none}
  .hero-content{position:relative;z-index:2;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(280px,.75fr);gap:28px;align-items:center;padding:56px 0}
  .hero-eyebrow{display:inline-flex;align-items:center;gap:8px;background:rgba(255,122,0,.16);border:1px solid rgba(255,122,0,.45);color:#ffd2a8;font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;padding:7px 14px;border-radius:999px;margin-bottom:18px}
  .hero h1{margin:0 0 18px;font:800 clamp(44px,7.2vw,96px)/1.02 'Cormorant Garamond',Georgia,serif;letter-spacing:-.02em;color:#fff}
  .shimmer-word{background:linear-gradient(110deg,#f5f5f5 0%,#C4A35A 35%,#FF8C33 55%,#f5f5f5 80%);background-size:220% auto;-webkit-background-clip:text;background-clip:text;color:transparent;animation:ccShimmer 7s ease-in-out infinite}
  @keyframes ccShimmer{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
  .hero-lead{max-width:60ch;color:#dedcd3;font-size:clamp(16px,1.5vw,19px);margin:0 0 26px}
  .hero-actions{display:flex;flex-wrap:wrap;gap:12px}
  .hero-cta{min-height:54px;padding:0 26px;font-size:15px}
  .hero-live-card{background:rgba(16,16,16,.76);backdrop-filter:blur(16px);border:1px solid rgba(196,163,90,.35);border-radius:20px;padding:24px;display:grid;gap:14px;box-shadow:0 22px 54px rgba(0,0,0,.55)}
  .live-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--gold)}
  .live-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--orange);margin-right:6px;animation:ccPulse 2.4s ease-in-out infinite}
  @keyframes ccPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.85)}}
  .hero-live-card h2{margin:0;font:700 22px/1.28 'Cormorant Garamond',Georgia,serif;color:#fff}
  .hero-live-card p{margin:0;color:var(--muted);font-size:14px}
  .banner-strip{background:#fff;border-bottom:1px solid var(--line);padding:12px 0}
  .banner-strip img{display:block;width:100%;max-width:1180px;height:auto;margin:0 auto}
  .section{padding:clamp(56px,7vw,92px) 0}
  .section-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:28px}
  .section-head h2{margin:0;font:800 clamp(30px,4.2vw,52px)/1.08 'Cormorant Garamond',Georgia,serif;color:#fff}
  .section-head p{margin:8px 0 0;color:var(--muted);max-width:60ch}
  .two-col{display:grid;grid-template-columns:minmax(0,1fr) minmax(290px,350px);gap:28px;align-items:start}
  .article-card{background:var(--surface);border:1px solid var(--line);border-radius:22px;padding:clamp(22px,3.2vw,40px);display:grid;gap:24px}
  .article-meta{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
  .badge-date{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#fff;background:rgba(255,122,0,.18);border:1px solid rgba(255,122,0,.45);padding:5px 12px;border-radius:999px}
  .badge-edition{font-size:12px;font-weight:700;color:var(--gold);background:rgba(196,163,90,.12);border:1px solid rgba(196,163,90,.35);padding:5px 12px;border-radius:999px}
  .article-card h2{margin:0;font:800 clamp(26px,3.2vw,40px)/1.18 'Cormorant Garamond',Georgia,serif;color:#fff}
  .article-subtitle{margin:0;color:#dedcd3;font-size:18px}
  .article-section h3{margin:0 0 8px;font-size:20px;color:#fff}
  .article-section p{margin:0;color:#d6d4cc;max-width:68ch}
  .scripture-box{background:linear-gradient(145deg,#18140e 0%,#0f0f0f 100%);border:1px solid rgba(196,163,90,.42);border-left:4px solid var(--orange);border-radius:16px;padding:22px;display:grid;gap:12px}
  .scripture-box blockquote{margin:0;font:italic clamp(18px,2vw,22px)/1.5 'Cormorant Garamond',Georgia,serif;color:#fff}
  .scripture-box cite{font-style:normal;font-size:13px;font-weight:700;color:var(--gold)}
  .refs-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
  .ref-card{background:var(--surface-2);border:1px solid var(--line);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:8px;transition:border-color .2s,transform .2s}
  .ref-card:hover{border-color:var(--gold);transform:translateY(-2px)}
  .ref-card strong{color:var(--gold);font-size:14px}
  .ref-card p{margin:0;color:#dedcd3;font-size:14px;flex:1}
  .ref-link{font-size:13px;font-weight:700;color:var(--orange)}
  .prayer-box{background:rgba(255,255,255,.03);border:1px solid var(--line);border-radius:16px;padding:22px}
  .prayer-box h3{margin:0 0 8px;color:var(--gold);font-size:14px;letter-spacing:.1em;text-transform:uppercase}
  .prayer-box p{margin:0;font-style:italic;color:#eae8e0}
  .sources-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
  .source-btn{font-size:13px}
  .side-col{display:grid;gap:18px;position:sticky;top:86px}
  .side-card{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:20px;display:grid;gap:14px}
  .side-card h3{margin:0;font-size:14px;letter-spacing:.1em;text-transform:uppercase;color:var(--gold)}
  .promo-slide{display:none;gap:10px}
  .promo-slide.is-active{display:grid}
  .promo-slide strong{font-size:18px;color:#fff}
  .promo-slide p{margin:0;color:var(--muted);font-size:14px}
  .promo-dots{display:flex;gap:8px;align-items:center}
  .promo-dot{width:24px;height:24px;padding:0;border:0;background:transparent;cursor:pointer;display:grid;place-items:center}
  .promo-dot::before{content:'';width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.28);transition:background .2s,transform .2s}
  .promo-dot.is-active::before{background:var(--orange);transform:scale(1.25)}
  .stats-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:20px}
  .stat-tile{background:var(--surface);border:1px solid var(--line);border-top:3px solid var(--gold);border-radius:16px;padding:18px}
  .stat-tile strong{display:block;font-size:clamp(26px,3vw,36px);color:#fff;font-weight:800}
  .stat-tile span{font-size:13px;color:var(--muted)}
  .filter-bar{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:20px}
  .search-input{flex:1 1 260px;min-height:48px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:#fff;font-size:15px}
  .archive-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px}
  .archive-card{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:22px;display:flex;flex-direction:column;gap:12px;transition:transform .24s var(--ease),border-color .24s}
  .archive-card:hover{transform:translateY(-3px);border-color:rgba(196,163,90,.5)}
  .archive-top{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
  .archive-card h3{margin:0;font:700 22px/1.24 'Cormorant Garamond',Georgia,serif;color:#fff}
  .archive-card p{margin:0;color:var(--muted);font-size:14px;flex:1}
  .archive-tags{display:flex;flex-wrap:wrap;gap:6px}
  .archive-tags span{font-size:11px;font-weight:700;padding:4px 9px;border-radius:999px;background:rgba(255,255,255,.06);color:#d6d4cc}
  .archive-foot{display:flex;flex-wrap:wrap;gap:8px}
  .reveal{opacity:0;transform:translateY(22px);transition:opacity .8s var(--ease),transform .8s var(--ease)}
  .reveal.is-ready{opacity:1!important;transform:none!important}
  footer.site-foot{border-top:1px solid var(--line);padding:34px 0;color:var(--muted);font-size:14px}
  .foot-inner{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}
  @media(max-width:960px){
    .hero-content,.two-col{grid-template-columns:1fr}
    .side-col{position:static}
    .refs-grid,.stats-row{grid-template-columns:1fr}
  }
  @media(max-width:420px){
    .hero-actions .pill-btn{width:100%}
  }
  @media(prefers-reduced-motion:reduce){
    .hero-bg{animation-duration:48s}
    .ticker-track{animation-duration:110s}
    .shimmer-word{animation-duration:14s}
  }
</style>
</head>
<body>
<a class="skip-link" href="#main-content">${isPl ? 'Przejdź do treści' : 'Skip to content'}</a>

<div class="eco-bar"><div class="wrap eco-inner"><div class="eco-links">
  <a href="/">${isPl ? 'Radio CC' : 'Radio CC'}</a>
  <a href="/news/">CCN News</a>
  <a href="/news/swiat/"${isPl ? ' class="is-active"' : ''}>${isPl ? 'Świat' : 'Świat (PL)'}</a>
  <a href="/news/world/"${!isPl ? ' class="is-active"' : ''}>World (EN)</a>
  <a href="/news/panstwa/">${isPl ? 'Państwa' : 'Countries'}</a>
  <a href="/biblia-christian-culture/">${isPl ? 'Biblia CC' : 'Bible CC'}</a>
  <a href="/akademia/">${isPl ? 'Akademia' : 'Academy'}</a>
  <a href="/wyszukiwarka/">${isPl ? 'Szukaj @w' : 'Search @w'}</a>
</div></div></div>

<header class="site-head"><div class="wrap head-inner">
  <a class="brand-link" href="${url}">
    <img class="brand-logo" src="/app-christian-culture.png" width="36" height="36" alt="Christian Culture">
    <span class="brand-text">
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
  <section class="hero">
    <img class="hero-bg" src="${heroImg}" width="1600" height="900" alt="${isPl ? 'CCN Świat — Wydarzenia, Analizy, Komentarze' : 'CCN World — Events, Analysis, Commentary'}">
    <div class="wrap hero-content">
      <div>
        <span class="hero-eyebrow">${isPl ? '#KOMENTARZ (NIE)POLITYCZNY • CODZIENNIE' : '#(NON)POLITICAL COMMENTARY • DAILY'}</span>
        <h1>${isPl ? 'CCN <span class="shimmer-word">ŚWIAT</span>' : 'CCN <span class="shimmer-word">WORLD</span>'}</h1>
        <p class="hero-lead">${isPl ? 'Codzienne, chrześcijańskie, chrystocentryczne i biblijne komentarze do najważniejszych wydarzeń na świecie. Oddzielamy fakty od sensacji i pokazujemy świat w świetle Ewangelii.' : 'Daily Christ-centered, biblical commentary on major world events. We separate verified facts from panic and look at the nations through the light of the Gospel.'}</p>
        <div class="hero-actions">
          <a class="pill-btn pill-btn-orange hero-cta" href="#komentarz-dzisiaj">${isPl ? 'Czytaj dzisiejszy komentarz' : 'Read today’s commentary'}</a>
          <a class="pill-btn hero-cta" href="${altUrl}">${isPl ? 'Read in English (CCN World)' : 'Czytaj po polsku (CCN Świat)'}</a>
          <button class="pill-btn hero-cta" type="button" id="ccShareBtn">${isPl ? 'Udostępnij' : 'Share'}</button>
        </div>
      </div>
      <aside class="hero-live-card" aria-live="polite">
        <div class="live-meta">
          <span><i class="live-dot" aria-hidden="true"></i>${isPl ? 'Najnowsze wydanie' : 'Latest edition'}</span>
          <span>#${latest.edition || 1}</span>
        </div>
        <h2>${esc(loc.title)}</h2>
        <p>${esc(formatDate(latest.date, lang))} • ${esc(loc.scripture.ref)}</p>
        <a class="pill-btn pill-btn-orange" href="#komentarz-dzisiaj">${isPl ? 'Otwórz analizę →' : 'Open commentary →'}</a>
      </aside>
    </div>
  </section>

  <div class="banner-strip">
    <div class="wrap">
      <img src="${bannerImg}" width="1600" height="320" alt="${isPl ? 'CCN Świat — Komentarz Niepolityczny' : 'CCN World — Nonpolitical Commentary'}" loading="lazy">
    </div>
  </div>

  <section class="section" id="komentarz-dzisiaj">
    <div class="wrap two-col">
      <article class="article-card reveal is-ready">
        <div class="article-meta">
          <span class="badge-date">${esc(formatDate(latest.date, lang))}</span>
          <span class="badge-edition">${isPl ? 'Wydanie' : 'Edition'} #${latest.edition || 1}</span>
          <span class="badge-edition">${isPl ? 'Komentarz biblijny' : 'Biblical Commentary'}</span>
        </div>
        <h2>${esc(loc.title)}</h2>
        <p class="article-subtitle">${esc(loc.subtitle)}</p>
        <p style="margin:0;color:#dedcd3">${esc(loc.summary)}</p>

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

        <div>
          <h3 style="margin:0 0 10px;font-size:15px;color:var(--gold)">${isPl ? 'Źródła wydarzeń' : 'Event sources'}</h3>
          <div class="sources-row">${sourcesHtml}</div>
        </div>
      </article>

      <aside class="side-col">
        <div class="side-card">
          <h3>★ ${isPl ? 'Polecamy' : 'Featured'}</h3>
          ${featuredSlides.map((s, i) => `
            <div class="promo-slide${i === 0 ? ' is-active' : ''}" data-promo="${i}">
              <span style="font-size:12px;color:var(--gold);font-weight:700">${esc(s.k)}</span>
              <strong>${esc(s.t)}</strong>
              <a class="pill-btn pill-btn-orange" href="${esc(s.u)}">${esc(s.cta)}</a>
            </div>
          `).join('')}
          <div class="promo-dots" role="tablist" aria-label="${isPl ? 'Slajdy promocji' : 'Featured slides'}">
            ${featuredSlides.map((_, i) => `<button type="button" class="promo-dot${i === 0 ? ' is-active' : ''}" data-dot="${i}" aria-label="${i + 1}"></button>`).join('')}
          </div>
        </div>

        <div class="side-card">
          <h3>${isPl ? 'Wspieraj niezależny głos Ewangelii' : 'Support independent Gospel voice'}</h3>
          <p style="margin:0;color:var(--muted);font-size:14px">${isPl ? 'Wszystkie komentarze, Biblia Christian Culture i radio 24/7 pozostają całkowicie bezpłatne i wolne od reklam.' : 'All commentaries, Scripture resources, and 24/7 radio remain completely free and ad-free.'}</p>
          <a class="pill-btn pill-btn-orange" href="${isPl ? '/wspieraj' : '/fundacja/en/'}">${isPl ? 'Wspieram to' : 'Support mission'}</a>
          <a class="pill-btn" href="https://patronite.pl/osobowoscplus" target="_blank" rel="noopener noreferrer">Patronite ↗</a>
        </div>

        <div class="stats-row" style="grid-template-columns:1fr;margin-top:0">
          <div class="stat-tile"><strong>${entries.length}</strong><span>${isPl ? 'opublikowanych wydań' : 'published editions'}</span></div>
          <div class="stat-tile"><strong>66</strong><span>${isPl ? 'ksiąg Biblii Christian Culture' : 'books in BCC Scripture'}</span></div>
          <div class="stat-tile"><strong>24/7</strong><span>${isPl ? 'radio bez reklam' : 'ad-free radio'}</span></div>
        </div>
      </aside>
    </div>
  </section>

  <section class="section" id="archiwum" style="border-top:1px solid var(--line);background:#090909">
    <div class="wrap">
      <div class="section-head">
        <div>
          <h2>${isPl ? 'Archiwum komentarzy' : 'Commentary archive'}</h2>
          <p>${isPl ? 'Codziennie aktualizowana biblioteka chrystocentrycznych komentarzy do wydarzeń ze świata.' : 'Daily updated library of Christ-centered reflections on global events.'}</p>
        </div>
      </div>
      <div class="filter-bar">
        <input class="search-input" type="search" id="ccWorldSearch" placeholder="${isPl ? 'Szukaj po temacie lub regionie…' : 'Search by topic or region…'}" aria-label="${isPl ? 'Szukaj komentarzy' : 'Search commentaries'}">
        <button class="pill-btn pill-btn-orange" type="button" data-region="all">${isPl ? 'Wszystkie' : 'All'}</button>
        <button class="pill-btn" type="button" data-region="global">${isPl ? 'Świat' : 'Global'}</button>
      </div>
      <div class="archive-grid" id="ccWorldArchive">${archiveCardsHtml}</div>
    </div>
  </section>
</main>

<footer class="site-foot">
  <div class="wrap foot-inner">
    <span>© 2027 Christian Culture • ${isPl ? 'CCN Świat (#KomentarzNiepolityczny)' : 'CCN World (#NonPoliticalCommentary)'}</span>
    <div style="display:flex;gap:14px;flex-wrap:wrap">
      <a href="/news/">CCN News</a>
      <a href="${altUrl}">${isPl ? 'CCN World (EN)' : 'CCN Świat (PL)'}</a>
      <a href="/biblia-christian-culture/">${isPl ? 'Biblia CC' : 'Bible CC'}</a>
      <a href="${isPl ? '/wspieraj' : '/fundacja/en/'}">${isPl ? 'Wspieram to' : 'Support'}</a>
    </div>
  </div>
</footer>

<script>
(function(){
  const reveals = document.querySelectorAll('.reveal');
  const markReady = (el) => el.classList.add('is-ready');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((ents) => ents.forEach(e => { if (e.isIntersecting) { markReady(e.target); io.unobserve(e.target); } }), { threshold: 0.08 });
    reveals.forEach(el => io.observe(el));
  }
  setTimeout(() => reveals.forEach(markReady), 1800);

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
  const rBtns = Array.from(document.querySelectorAll('[data-region]'));
  let activeRegion = 'all';
  function filter(){
    const q = (qInput ? qInput.value : '').trim().toLowerCase();
    cards.forEach(c => {
      const okR = activeRegion === 'all' || c.dataset.region === activeRegion;
      const okQ = !q || (c.dataset.search || '').includes(q);
      c.style.display = (okR && okQ) ? '' : 'none';
    });
  }
  if (qInput) qInput.addEventListener('input', filter);
  rBtns.forEach(b => b.addEventListener('click', () => {
    activeRegion = b.dataset.region || 'all';
    rBtns.forEach(x => x.classList.toggle('pill-btn-orange', x === b));
    filter();
  }));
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
