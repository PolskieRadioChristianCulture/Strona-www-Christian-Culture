import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const WIAD_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'wiadomości', 'data.json'), 'utf8'));
const LATEST_EP = WIAD_DATA.latest;
const LATEST_BASE = String(LATEST_EP.audio.hostedB64Url || '').replace(/01$/, '');
const LATEST_PARTS = LATEST_EP.audio.hostedB64Parts || 9;
const LATEST_DUR = `${Math.floor((LATEST_EP.durationSeconds || 181) / 60)}:${String((LATEST_EP.durationSeconds || 181) % 60).padStart(2, '0')}`;

const POLONIA_CITIES = [
  {
    key: 'london',
    plSlug: 'londyn',
    enSlug: 'london',
    plName: 'Londyn',
    plLoc: 'Londynie',
    plGen: 'Londynu',
    plCountry: 'Wielka Brytania',
    enName: 'London',
    enCountry: 'United Kingdom',
    hreflang: 'en-GB',
    tz: 'Europe/London',
    tzLabel: 'GMT/BST',
    lat: 51.5072,
    lon: -0.1276,
    hero: '/images/news/miasta/london.jpg',
    plDate: '28 grudnia 2026 r.',
    enDate: '28 December 2026',
    enLead: 'Trusted local Christian news and community updates for Poles and neighbours across London — calm, truthful, and anchored in Scripture.',
    enStatusTitle: 'First local edition in preparation',
    enStatusDesc: 'We are gathering verified community news and encouraging local stories from across London (as of 28 December 2026).',
    enPrayer: 'Lord Jesus, bless London and every family living here. Grant wisdom to leaders, peace in neighbourhoods, protection for children and the elderly, and strength for all going through a difficult season. Make us a quiet light of Your love across this city. Amen.',
    enTellUs: 'Send us a story, community event, or prayer need from London.',
    enNeighbour: 'neighbour'
  },
  {
    key: 'chicago',
    plSlug: 'chicago',
    enSlug: 'chicago',
    plName: 'Chicago',
    plLoc: 'Chicago',
    plGen: 'Chicago',
    plCountry: 'USA',
    enName: 'Chicago',
    enCountry: 'United States',
    hreflang: 'en-US',
    tz: 'America/Chicago',
    tzLabel: 'CT',
    lat: 41.8781,
    lon: -87.6298,
    hero: '/images/news/miasta/chicago.jpg',
    plDate: '28 grudnia 2026 r.',
    enDate: 'December 28, 2026',
    enLead: 'Trusted local Christian news and community updates for Poles and neighbors across Chicagoland — calm, truthful, and anchored in Scripture.',
    enStatusTitle: 'First local edition in preparation',
    enStatusDesc: 'We are gathering verified community news and encouraging local stories from across Chicago (as of December 28, 2026).',
    enPrayer: 'Lord Jesus, bless Chicago and every family living here. Grant wisdom to leaders, peace in neighborhoods, protection for children and seniors, and strength for all facing a difficult season. Make us a quiet light of Your love across this city. Amen.',
    enTellUs: 'Send us a story, community event, or prayer request from Chicago.',
    enNeighbour: 'neighbor'
  },
  {
    key: 'toronto',
    plSlug: 'toronto',
    enSlug: 'toronto',
    plName: 'Toronto',
    plLoc: 'Toronto',
    plGen: 'Toronto',
    plCountry: 'Kanada',
    enName: 'Toronto',
    enCountry: 'Canada',
    hreflang: 'en-CA',
    tz: 'America/Toronto',
    tzLabel: 'ET',
    lat: 43.6532,
    lon: -79.3832,
    hero: '/images/news/miasta/toronto.jpg',
    plDate: '28 grudnia 2026 r.',
    enDate: '28 December 2026',
    enLead: 'Trusted local Christian news and community updates for Poles and neighbours across the Greater Toronto Area — calm, truthful, and anchored in Scripture.',
    enStatusTitle: 'First local edition in preparation',
    enStatusDesc: 'We are gathering verified community news and encouraging local stories from across Toronto (as of 28 December 2026).',
    enPrayer: 'Lord Jesus, bless Toronto and every family living here. Grant wisdom to leaders, peace in neighbourhoods, protection for children and seniors, and strength for all facing a difficult season. Make us a quiet light of Your love across this city. Amen.',
    enTellUs: 'Send us a story, community event, or prayer request from Toronto.',
    enNeighbour: 'neighbour'
  }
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

const ICON = {
  radio: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49"/><path d="M7.76 16.24a6 6 0 0 1 0-8.49"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M4.93 19.07a10 10 0 0 1 0-14.14"/></svg>`,
  search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>`,
  book: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
  chat: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  play: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>`,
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

const CSS = `
  :root{--bg:#fff;--surface:#f8f9fa;--line:#e5e7eb;--ink:#111318;--muted:#525866;--crimson:#b91c1c;--crimson-deep:#1a0508;--orange:#FF7A00;--orange-hover:#FF8C33;--gold:#C4A35A;--black:#0a0b0e}
  *{box-sizing:border-box}
  html,body{margin:0;padding:0;max-width:100%;overflow-x:clip;background:var(--bg);color:var(--ink);font:16px/1.6 'Inter',system-ui,-apple-system,sans-serif}
  a{color:inherit;text-decoration:none}
  .wrap{width:100%;max-width:1200px;margin:0 auto;padding-inline:16px}
  .eco-bar{background:var(--black);color:#d1d5db;font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;border-bottom:1px solid rgba(255,255,255,.08)}
  .eco-inner{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:38px;overflow-x:auto;scrollbar-width:none}
  .eco-inner::-webkit-scrollbar{display:none}
  .eco-links{display:flex;align-items:center;gap:16px;white-space:nowrap}
  .eco-links a{padding:10px 0;color:#d1d5db}
  .eco-links a:hover{color:#fff}
  .eco-links a.is-active{color:#ef4444;border-bottom:2px solid #ef4444}
  .eco-sdg{color:#9ca3af;white-space:nowrap}
  header.site-head{position:sticky;top:0;z-index:30;background:#fff;border-bottom:1px solid var(--line)}
  .head-inner{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:66px;padding:8px 0;flex-wrap:wrap}
  .ccn-brand{display:inline-flex;align-items:center;gap:10px;min-height:44px}
  .ccn-blocks{display:inline-flex;gap:3px}
  .ccn-blocks span{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;background:#0f1115;color:#fff;font-weight:900;font-size:15px}
  .ccn-blocks span:last-child{background:var(--crimson)}
  .ccn-word{display:flex;flex-direction:column;line-height:1}
  .ccn-word strong{color:var(--crimson);font-size:17px;font-weight:800;letter-spacing:.04em}
  .ccn-word small{color:var(--muted);font-size:9px;letter-spacing:.12em;text-transform:uppercase;margin-top:2px}
  .head-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .pill-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:#fff;color:var(--ink);font-size:13px;font-weight:700;cursor:pointer}
  .pill-btn:hover{border-color:#9ca3af}
  .pill-btn-icon{width:44px;padding:0}
  .pill-btn-orange{background:var(--orange);color:#fff;border-color:var(--orange)}
  .pill-btn-orange:hover{background:var(--orange-hover)}
  .lang-switch{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border-radius:999px;border:1px solid var(--gold);background:#fcf9f2;color:#785d22;font-size:13px;font-weight:800}
  .ticker{background:#0b0c10;color:#fff;border-bottom:1px solid #1f2937}
  .ticker-inner{display:flex;align-items:center;gap:12px;min-height:44px;padding:6px 0;font-size:13px;overflow:hidden}
  .ticker-badge{background:var(--crimson);color:#fff;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:4px 10px;border-radius:3px;white-space:nowrap;flex-shrink:0}
  .ticker-viewport{position:relative;flex:1 1 auto;min-width:0;overflow:hidden;mask-image:linear-gradient(90deg,transparent 0,#000 18px,#000 calc(100% - 18px),transparent 100%);-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 18px,#000 calc(100% - 18px),transparent 100%)}
  .ticker-track{display:inline-flex;align-items:center;white-space:nowrap;will-change:transform;animation:ccTickerLoop 34s linear infinite}
  .ticker-viewport:hover .ticker-track{animation-play-state:paused}
  .ticker-item{color:#f3f4f6;white-space:nowrap;padding-right:40px}
  .ticker-dot{color:#C4A35A;margin:0 14px}
  @keyframes ccTickerLoop{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(-50%,0,0)}}
  @media(prefers-reduced-motion:reduce){.ticker-viewport{overflow-x:auto}.ticker-track{animation:none}.ticker-item[aria-hidden="true"]{display:none}}
  .local-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 0 4px}
  .local-pills{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .local-pill{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 13px;border-radius:999px;background:var(--surface);border:1px solid var(--line);color:var(--ink);font-size:13px;font-weight:700}
  .local-pill[hidden]{display:none}
  .cats-bar{display:flex;align-items:center;gap:8px;padding:8px 0 6px;overflow-x:auto;scrollbar-width:none}
  .cats-bar::-webkit-scrollbar{display:none}
  .cat-pill{display:inline-flex;align-items:center;min-height:40px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:#fff;color:#374151;font-size:13px;font-weight:600;white-space:nowrap}
  .cat-pill.is-active{background:var(--crimson);border-color:var(--crimson);color:#fff}
  main{padding:16px 0 56px}
  .cc-two-col{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,360px);gap:24px;align-items:start;min-width:0;max-width:100%}
  .cc-two-col>*{min-width:0;max-width:100%}
  .content-right-col{display:grid;gap:24px;min-width:0;max-width:100%;order:1}
  .audio-left-col{display:grid;gap:18px;min-width:0;max-width:100%;order:2}
  .hero-card{background:#111318;color:#fff;border-radius:16px;overflow:hidden;border:1px solid #1f2937;min-width:0;max-width:100%}
  .hero-media.is-custom{background:#0a0b0e}
  .hero-media.is-custom img{width:100%;height:auto;max-width:100%;display:block;object-fit:contain}
  .hero-body{padding:24px 26px 28px}
  .hero-body h1{margin:0 0 12px;font:700 clamp(26px,3.6vw,40px)/1.14 'Merriweather',Georgia,serif;color:#fff}
  .hero-body p{margin:0 0 20px;color:#d1d5db;font-size:16px;line-height:1.6}
  .hero-actions{display:flex;flex-wrap:wrap;gap:10px}
  .right-subgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;align-items:start}
  .verse-panel{background:linear-gradient(160deg,#3b0a12 0%,var(--crimson-deep) 100%);color:#fff;border-radius:16px;padding:24px;border:1px solid rgba(185,28,28,.45)}
  .verse-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;flex-wrap:wrap}
  .verse-eyebrow{display:inline-flex;align-items:center;gap:6px;color:#fca5a5;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
  .verse-chip{background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.18);color:#fef3c7;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;white-space:nowrap}
  .verse-panel blockquote{margin:0 0 14px;font:italic 18px/1.55 'Lora',Georgia,serif;color:#fff}
  .verse-link{display:inline-flex;align-items:center;gap:6px;min-height:44px;color:#fca5a5;font-weight:700;font-size:13px}
  .list-panel{background:#fff;border:1px solid var(--line);border-radius:16px;padding:22px}
  .list-head{display:flex;align-items:center;gap:8px;margin:0 0 14px;font-size:18px;font-weight:800;color:var(--ink)}
  .list-head::before{content:'';width:4px;height:20px;background:var(--crimson);border-radius:2px}
  .rank-list{list-style:none;margin:0;padding:0;display:grid;gap:14px}
  .rank-list li{display:grid;grid-template-columns:28px 1fr;gap:12px;align-items:start;padding-bottom:14px;border-bottom:1px solid #f1f5f9}
  .rank-list li:last-child{padding-bottom:0;border-bottom:0}
  .rank-num{font-size:16px;font-weight:800;color:#cbd5e1;line-height:1.3}
  .rank-list h3{margin:0 0 3px;font-size:15px;line-height:1.35;color:var(--ink)}
  .rank-list p{margin:0;font-size:13px;color:var(--muted)}
  .ny-article{background:#fff;border:1px solid var(--line);border-top:4px solid var(--crimson);border-radius:16px;padding:26px 28px;display:grid;gap:14px}
  .ny-eyebrow{display:inline-flex;align-items:center;gap:8px;color:var(--crimson);font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}
  .ny-article h2{margin:0;font:700 22px/1.25 'Merriweather',Georgia,serif;color:var(--ink)}
  .ny-body{margin:0;font-size:16px;line-height:1.7;color:#2c313a}
  .ny-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:10px;border-top:1px solid #f1f5f9;font-size:13px;color:var(--muted)}
  .audio-left-card{background:var(--surface);border:1px solid var(--line);border-top:4px solid var(--orange);border-radius:16px;padding:22px;display:grid;gap:14px}
  .audio-left-eyebrow{display:inline-flex;align-items:center;gap:6px;color:var(--crimson);font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
  .audio-left-card h2{margin:0;font:700 20px/1.25 'Merriweather',Georgia,serif;color:var(--ink)}
  .audio-desc{margin:0;font-size:14px;color:var(--muted);line-height:1.55}
  .audio-left-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;color:var(--muted);font-weight:600}
  .audio-controls{display:flex;align-items:center;gap:12px}
  .play-round{width:52px;height:52px;border-radius:50%;border:0;background:var(--orange);color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0}
  .seek-wrap{flex:1 1 auto;min-width:0;display:grid;gap:6px}
  .seek-wrap input[type=range]{width:100%;accent-color:var(--orange);cursor:pointer}
  .seek-meta{display:flex;justify-content:space-between;font-size:12px;color:var(--muted);font-weight:600}
  .promo-3d-wrap{display:grid;gap:14px}
  .promo-3d-head{display:flex;align-items:center;gap:8px;margin:6px 0 0;font-size:13px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--crimson)}
  .promo-3d-head::before{content:'';width:4px;height:16px;background:var(--gold);border-radius:2px}
  .promo-3d-grid{display:grid;gap:14px;perspective:900px}
  .promo-3d-card{display:block;border-radius:14px;overflow:hidden;border:1px solid #1f242d;background:#0a0b0e;box-shadow:0 8px 22px rgba(10,11,14,.14);transition:transform .22s ease,box-shadow .22s ease,border-color .22s ease}
  .promo-3d-card:hover{box-shadow:0 16px 34px rgba(10,11,14,.26);border-color:var(--gold)}
  .promo-3d-card img{width:100%;height:auto;display:block;object-fit:contain}
  .cities-grid{display:flex;flex-wrap:wrap;gap:8px}
  .city-chip{display:inline-flex;align-items:center;min-height:44px;padding:0 15px;border-radius:999px;border:1px solid var(--line);background:#fff;color:#374151;font-size:14px;font-weight:600}
  .city-chip.is-active{background:var(--crimson);border-color:var(--crimson);color:#fff}
  footer.site-foot{background:var(--black);color:#d1d5db;padding:28px 0 92px;font-size:13px;margin-top:44px}
  .foot-inner{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}
  .foot-brand{display:flex;align-items:center;gap:10px;color:#fff;font-weight:700}
  .foot-brand img{width:28px;height:28px;object-fit:contain}
  @media(max-width:960px){
    .wrap{padding-inline:12px}
    .cc-two-col{grid-template-columns:1fr}
    .content-right-col{order:1}
    .audio-left-col{order:2}
    .right-subgrid{grid-template-columns:1fr}
    .hero-body{padding:18px}
    .ny-article{padding:20px 18px}
    .eco-sdg,.hide-sm{display:none}
  }
  @media(prefers-reduced-motion:reduce){.promo-3d-card{transition:none;transform:none!important}}
`;

const GA4_SNIPPET = `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-Y4EFTVBPE3"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config','G-Y4EFTVBPE3',(function(){try{var s=location.search,k='cc_team';if(/[?&]cc_team=1/.test(s))localStorage.setItem(k,'1');if(/[?&]cc_team=0/.test(s))localStorage.removeItem(k);if(localStorage.getItem(k)==='1'||/[?&]in_mcr=1/.test(s)||window.obsstudio)return{traffic_type:'internal'}}catch(e){}return{}})());
</script>`;

function renderPage(city, lang) {
  const isEn = lang === 'en';
  const htmlLang = isEn ? city.hreflang : 'pl';
  const plUrl = `https://polskieradio.cc/news/${city.plSlug}`;
  const enUrl = `https://polskieradio.cc/en/news/${city.enSlug}`;
  const canonical = isEn ? enUrl : plUrl;
  const altUrl = isEn ? `/news/${city.plSlug}` : `/en/news/${city.enSlug}`;
  const altLabel = isEn ? 'PL • Polski' : `EN • ${city.hreflang}`;
  const cityName = isEn ? city.enName : city.plName;
  const country = isEn ? city.enCountry : city.plCountry;
  const title = isEn
    ? `CCN News ${city.enName} — Local Christian News (${city.enCountry})`
    : `CCN News ${city.plName} — Wiadomości dla Polonii (${city.plCountry})`;
  const desc = isEn
    ? city.enLead
    : `Wiadomości lokalne dla Polonii w ${city.plLoc} (${city.plCountry}) — spokojnie, rzetelnie i z nadzieją na każdy dzień.`;
  const ogImg = `https://polskieradio.cc${city.hero}`;
  const tickerText = isEn
    ? `Local News: ${city.enName} (${city.enCountry}) • Book of Jeremiah 29:7 • Tell us your city: kontakt@polskieradio.cc`
    : `Wiadomości dla Polonii: ${city.plName} (${city.plCountry}) • Księga Jeremiasza 29,7 — Biblia Christian Culture • Zgłoś swoje miasto: kontakt@polskieradio.cc`;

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
        about: { '@type': 'City', name: city.enName }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Christian Culture', item: 'https://polskieradio.cc/' },
          { '@type': 'ListItem', position: 2, name: 'CCN News', item: 'https://polskieradio.cc/news' },
          { '@type': 'ListItem', position: 3, name: cityName, item: canonical }
        ]
      }
    ]
  };

  const poloniaLinks = POLONIA_CITIES.map(c =>
    `<a class="city-chip${c.key === city.key ? ' is-active' : ''}" href="${isEn ? `/en/news/${c.enSlug}` : `/news/${c.plSlug}`}">${esc(isEn ? c.enName : c.plName)}</a>`
  ).join('');
  const plLinks = PL_CITIES.map(([slug, name]) =>
    `<a class="city-chip" href="/news/${slug}">${esc(name)}</a>`
  ).join('');

  const verseHtml = isEn
    ? `<section class="verse-panel" aria-label="Verse of the Day">
            <div class="verse-top">
              <span class="verse-eyebrow">${ICON.book}<span>Verse of the Day</span></span>
              <span class="verse-chip">Reference only</span>
            </div>
            <blockquote style="font-style:normal;font-size:20px">Book of Jeremiah 29:7</blockquote>
            <p style="margin:0 0 8px;color:#fecaca;font-size:13px;line-height:1.5">English Bible Christian Culture translation is currently under editorial review. Please read this passage in your preferred Bible.</p>
            <a class="verse-link" href="/biblia-christian-culture/jeremiasza/29/#w7"><span>Open Jeremiah 29:7 (PL source)</span>${ICON.arrow}</a>
          </section>`
    : `<section class="verse-panel" aria-label="Werset dnia">
            <div class="verse-top">
              <span class="verse-eyebrow">${ICON.book}<span>Werset dnia • BCC</span></span>
              <span class="verse-chip">Biblia Christian Culture</span>
            </div>
            <blockquote>„I szukajcie pokoju miasta, dokąd was uprowadziłem, i módlcie się za nie do PANA, bo w jego pokoju będziecie mieli pokój.”</blockquote>
            <a class="verse-link" href="/biblia-christian-culture/jeremiasza/29/#w7"><span>Księga Jeremiasza 29,7 — Biblia Christian Culture</span>${ICON.arrow}</a>
          </section>`;

  const reportHref = `mailto:kontakt@polskieradio.cc?subject=${encodeURIComponent(isEn ? `City submission — ${city.enName}` : `Zgłoszenie miasta — ${city.plName}`)}`;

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
  <link rel="alternate" hreflang="${city.hreflang}" href="${enUrl}">
  <link rel="alternate" hreflang="x-default" href="${plUrl}">
  <meta property="og:locale" content="${isEn ? city.hreflang.replace('-', '_') : 'pl_PL'}">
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
        <span class="ccn-word"><strong>NEWS</strong><small>${esc(cityName)} • ${esc(country)}</small></span>
      </a>
      <div class="head-actions">
        <a class="lang-switch" href="${altUrl}" aria-label="${isEn ? 'Switch to Polish version' : 'Przełącz na wersję angielską'}">${ICON.globe}<span>${altLabel}</span></a>
        <a class="pill-btn" href="/player">${ICON.radio}<span class="hide-sm">Radio Live</span></a>
        <a class="pill-btn pill-btn-icon" href="/wyszukiwarka" aria-label="${isEn ? 'Search' : 'Szukaj'}">${ICON.search}</a>
        <a class="pill-btn pill-btn-orange" href="/wspieraj">${ICON.heart}<span>wspieramTO</span></a>
      </div>
    </div>
  </header>
  <div class="ticker">
    <div class="wrap ticker-inner">
      <span class="ticker-badge">${isEn ? 'Local News' : 'Aktualności'}</span>
      <div class="ticker-viewport">
        <div class="ticker-track">
          <span class="ticker-item">${esc(tickerText)}</span>
          <span class="ticker-item" aria-hidden="true">${esc(tickerText)}</span>
        </div>
      </div>
    </div>
  </div>
  <div class="wrap">
    <div class="local-bar">
      <div class="local-pills">
        <span class="local-pill" id="localClock" aria-label="${isEn ? 'Local time' : 'Czas lokalny'}">${ICON.clock}<span id="localClockText">${esc(city.tzLabel)}</span></span>
        <span class="local-pill" id="localWeather" hidden aria-label="${isEn ? 'Local weather' : 'Pogoda lokalna'}">${ICON.cloud}<span id="localWeatherText"></span></span>
      </div>
      <nav class="cats-bar" aria-label="${isEn ? 'Sections' : 'Dział'}">
        <a class="cat-pill" href="/news">${isEn ? 'All News' : 'Wszystkie'}</a>
        <a class="cat-pill" href="/wiadomo%C5%9Bci/">${isEn ? 'Audio News (PL)' : 'Wiadomości Audio'}</a>
        <a class="cat-pill is-active" href="${isEn ? `/en/news/${city.enSlug}` : `/news/${city.plSlug}`}">${esc(cityName)}</a>
        <a class="cat-pill" href="/Tablica">${isEn ? 'Community Board' : 'Tablica CC'}</a>
      </nav>
    </div>
  </div>
  <main class="wrap">
    <div class="cc-two-col">
      <div class="content-right-col">
        <article class="hero-card">
          <div class="hero-media is-custom">
            <img src="${city.hero}" alt="CCN News ${esc(cityName)}" width="1280" height="720" loading="eager">
          </div>
          <div class="hero-body">
            <h1>${isEn ? `CCN News ${esc(city.enName)}` : `Wiadomości ${esc(city.plName)}`}</h1>
            <p>${esc(desc)}</p>
            <div class="hero-actions">
              <button type="button" class="pill-btn pill-btn-orange" id="heroListenBtn">${ICON.play}<span>${isEn ? 'Listen Live — CC Global' : 'Słuchaj na żywo — CC Global'}</span></button>
              <button type="button" class="pill-btn" id="copyBtn" data-url="${canonical}">${ICON.copy}<span>${isEn ? 'Copy link' : 'Kopiuj link'}</span></button>
              <button type="button" class="pill-btn" id="shareBtn" data-title="${esc(title)}" data-text="${esc(desc)}" data-url="${canonical}">${ICON.share}<span>${isEn ? 'Share' : 'udostępniamTO'}</span></button>
            </div>
          </div>
        </article>

        <div class="right-subgrid">
          ${verseHtml}
          <section class="list-panel" aria-label="${isEn ? 'Local edition status' : 'Status wydania lokalnego'}">
            <h2 class="list-head">${isEn ? `Local news • ${esc(city.enName)}` : `Wiadomości lokalne • ${esc(city.plName)}`}</h2>
            <ul class="rank-list">
              <li><span class="rank-num" aria-hidden="true">01</span><div><h3>${isEn ? esc(city.enStatusTitle) : 'Pierwsze wydanie lokalne w przygotowaniu'}</h3><p>${isEn ? esc(city.enStatusDesc) : `Zbieramy potwierdzone wiadomości dla Polonii w ${esc(city.plLoc)} (stan: ${esc(city.plDate)}).`}</p></div></li>
              <li><span class="rank-num" aria-hidden="true">02</span><div><h3><a href="${reportHref}" style="color:var(--crimson)">${isEn ? 'Tell us about a local story' : 'Zgłoś temat lub wydarzenie'}</a></h3><p>${isEn ? esc(city.enTellUs) : `Napisz na kontakt@polskieradio.cc, aby podzielić się wiadomością z ${esc(city.plGen)}.`}</p></div></li>
              <li><span class="rank-num" aria-hidden="true">03</span><div><h3><a href="${altUrl}" style="color:var(--crimson)">${isEn ? 'Przeczytaj po polsku (PL)' : `Read in English (${city.hreflang})`}</a></h3><p>${isEn ? 'Full Polish edition for the Polish diaspora community.' : 'Lokalna wersja angielska dla sąsiadów i przyjaciół.'}</p></div></li>
            </ul>
          </section>
        </div>

        <section class="ny-article" id="prayer" aria-labelledby="prayer-h">
          <span class="ny-eyebrow">${ICON.heart}<span>${isEn ? `Prayer for ${esc(city.enName)}` : `Modlitwa za ${esc(city.plName)}`}</span></span>
          <h2 id="prayer-h">${isEn ? `Lord Jesus, bless ${esc(city.enName)}` : `Panie Jezu, błogosław ${esc(city.plName)}`}</h2>
          <p class="ny-body">${isEn ? esc(city.enPrayer) : `Dziękujemy Ci za każdą rodzinę i każdego naszego rodaka w ${esc(city.plLoc)}. Prosimy o Twój pokój, mądrość, ochronę dla dzieci i seniorów oraz siłę dla przechodzących dziś przez trudny czas. Uczyń nas światłem Twojej miłości w ${esc(city.plLoc)}. Amen.`}</p>
          <div class="ny-foot">
            <span>${isEn ? `Updated: ${esc(city.enDate)}` : `Aktualizacja: ${esc(city.plDate)}`} • ${esc(city.tz)}</span>
            <a class="pill-btn" href="/Tablica">${ICON.chat}<span>${isEn ? 'Add a prayer request' : 'Dodaj intencję na Tablicy CC'}</span></a>
          </div>
        </section>

        <section aria-label="${isEn ? 'Polish diaspora cities' : 'Miasta Polonii'}">
          <div class="list-head" style="margin-bottom:12px">${isEn ? 'Global Polish Community Cities' : 'Miasta Polonii na świecie'}</div>
          <div class="cities-grid">${poloniaLinks}</div>
        </section>

        <section aria-label="${isEn ? 'Cities in Poland' : '23 miasta w Polsce'}">
          <div class="list-head" style="margin-bottom:12px">${isEn ? '23 Local Cities in Poland' : '23 miasta lokalne w Polsce'}</div>
          <div class="cities-grid">${plLinks}</div>
        </section>

        <section id="cc-report-city-banner" aria-label="${isEn ? 'Tell us your city!' : 'Zgłoś swoje miasto!'}">
          <a href="${reportHref}" aria-label="${isEn ? 'Want Christian Culture News in your city? Tell us your city! kontakt@polskieradio.cc' : 'Chcesz wiadomości Christian Culture w swoim mieście? Zgłoś swoje miasto! kontakt@polskieradio.cc'}" style="display:block;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 12px 32px rgba(10,11,14,.14);background:#0a0b0e">
            <img src="/images/news/zglos-swoje-miasto-ccn.jpg" alt="${isEn ? 'Tell us your city! kontakt@polskieradio.cc' : 'Zgłoś swoje miasto! kontakt@polskieradio.cc'}" width="2000" height="1125" loading="lazy" style="width:100%;height:auto;display:block;object-fit:contain">
          </a>
        </section>
      </div>

      <aside class="audio-left-col" aria-label="${isEn ? 'Audio News' : 'Wiadomości Audio'}">
        <section class="audio-left-card" id="cityAudioCard">
          <span class="audio-left-eyebrow">${ICON.radio}<span>${isEn ? 'LIVE RADIO • 24/7' : 'RADIO NA ŻYWO • 24/7'}</span></span>
          <h2>Christian Culture Global</h2>
          <p class="audio-desc" id="cityAudioStatus" role="status">${isEn ? 'Christian Culture Global Radio — live 24/7 broadcast in English and Polish.' : 'Christian Culture Global — transmisja na żywo 24/7 z dobrą nowiną i muzyką uwielbienia.'}</p>
          <div class="audio-left-meta"><span>stream.zeno.fm</span><span>LIVE</span></div>
          <audio id="cityAudio" preload="none" src="https://stream.zeno.fm/umej2cuqncluv"></audio>
          <div class="audio-controls">
            <button type="button" class="play-round" id="cityPlay" aria-label="${isEn ? 'Play Christian Culture Global' : 'Odtwórz Christian Culture Global'}">
              <svg id="cityPlayIcon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>
            </button>
            <div class="seek-wrap">
              <input type="range" id="cityVol" min="0" max="100" value="85" aria-label="${isEn ? 'Volume' : 'Głośność'}">
              <div class="seek-meta"><span>${isEn ? 'Volume' : 'Głośność'}</span><span id="cityVolPct">85%</span></div>
            </div>
          </div>
          <a class="pill-btn" href="/wiadomo%C5%9Bci/" style="width:100%"><span>${isEn ? 'Audio News Archive (PL)' : 'Archiwum Wiadomości Audio'}</span>${ICON.arrow}</a>
        </section>
        <section class="promo-3d-wrap" aria-label="${isEn ? 'Recommended in Christian Culture' : 'Polecane w Christian Culture'}">
          <h3 class="promo-3d-head">${isEn ? 'Recommended in Christian Culture' : 'Polecane w Christian Culture'}</h3>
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
        <span>CCN News • ${esc(cityName)} (${esc(country)})</span>
      </div>
      <span>${esc(canonical.replace('https://', ''))}</span>
    </div>
  </footer>
<script>
(() => {
  // Live local clock
  const tz = ${JSON.stringify(city.tz)};
  const clockEl = document.getElementById('localClockText');
  function updateClock() {
    try {
      const fmt = new Intl.DateTimeFormat(${JSON.stringify(isEn ? city.hreflang : 'pl-PL')}, { timeZone: tz, hour: '2-digit', minute: '2-digit', weekday: 'short' });
      clockEl.textContent = fmt.format(new Date()) + ' • ' + ${JSON.stringify(city.tzLabel)};
    } catch {}
  }
  updateClock();
  setInterval(updateClock, 30000);

  // Live local weather (Open-Meteo, free, zero API key)
  fetch('https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weather_code&timezone=auto')
    .then(r => r.ok ? r.json() : null)
    .then(d => {
      if (!d || !d.current) return;
      const t = Math.round(d.current.temperature_2m);
      const unit = '°C';
      const wEl = document.getElementById('localWeather');
      const wt = document.getElementById('localWeatherText');
      if (wEl && wt) { wt.textContent = t + unit; wEl.hidden = false; }
    }).catch(() => {});

  // Share & copy
  const copyBtn = document.getElementById('copyBtn');
  if (copyBtn) copyBtn.addEventListener('click', () => {
    navigator.clipboard && navigator.clipboard.writeText(copyBtn.dataset.url || location.href).then(() => {
      const sp = copyBtn.querySelector('span'); if (sp) sp.textContent = ${JSON.stringify(isEn ? 'Copied!' : 'Skopiowano!')};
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
        statusEl.textContent = ${JSON.stringify(isEn ? 'Connecting to Christian Culture Global…' : 'Łączenie z Christian Culture Global…')};
        await audio.play();
      } else {
        audio.pause();
        statusEl.textContent = ${JSON.stringify(isEn ? 'Paused — press Play to resume live radio.' : 'Wstrzymano — naciśnij Play, aby wznowić transmisję.')};
      }
    } catch {
      statusEl.textContent = ${JSON.stringify(isEn ? 'Could not start stream — try again.' : 'Nie udało się uruchomić strumienia — spróbuj ponownie.')};
    }
  }
  btn.addEventListener('click', toggle);
  if (heroBtn) heroBtn.addEventListener('click', () => { document.getElementById('cityAudioCard').scrollIntoView({ behavior: 'smooth', block: 'center' }); toggle(); });
  audio.addEventListener('playing', () => {
    icon.innerHTML = '<path d="M8 5v14M16 5v14"/>';
    statusEl.textContent = ${JSON.stringify(isEn ? 'Live now: Christian Culture Global' : 'Na żywo: Christian Culture Global')};
  });
  audio.addEventListener('pause', () => {
    icon.innerHTML = '<polygon points="6 3 20 12 6 21 6 3"/>';
  });
})();
</script>
</body>
</html>`;
}

for (const city of POLONIA_CITIES) {
  const plDir = path.join(ROOT, 'news', city.plSlug);
  fs.mkdirSync(plDir, { recursive: true });
  fs.writeFileSync(path.join(plDir, 'index.html'), renderPage(city, 'pl'), 'utf8');

  const enDir = path.join(ROOT, 'en', 'news', city.enSlug);
  fs.mkdirSync(enDir, { recursive: true });
  fs.writeFileSync(path.join(enDir, 'index.html'), renderPage(city, 'en'), 'utf8');
}

console.log('Built 6 bilingual Polonia pages: /news/{londyn,chicago,toronto} + /en/news/{london,chicago,toronto}');
