import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const BCC_VERSES_PATH = path.join(ROOT, 'data', 'werset_dnia_365_bcc.json');
const bccData = JSON.parse(fs.readFileSync(BCC_VERSES_PATH, 'utf8'));
const readyVerses = bccData.verses.filter(v => !v.pending && v.text && v.reference && v.url);

export const CITIES = [
  { slug: 'warszawa', name: 'Warszawa', loc: 'Warszawie', gen: 'Warszawy', region: 'woj. mazowieckie' },
  { slug: 'krakow', name: 'Kraków', loc: 'Krakowie', gen: 'Krakowa', region: 'woj. małopolskie' },
  { slug: 'lodz', name: 'Łódź', loc: 'Łodzi', gen: 'Łodzi', region: 'woj. łódzkie' },
  { slug: 'wroclaw', name: 'Wrocław', loc: 'Wrocławiu', gen: 'Wrocławia', prep: 'we', region: 'woj. dolnośląskie' },
  { slug: 'poznan', name: 'Poznań', loc: 'Poznaniu', gen: 'Poznania', region: 'woj. wielkopolskie' },
  { slug: 'gdansk', name: 'Gdańsk', loc: 'Gdańsku', gen: 'Gdańska', region: 'woj. pomorskie' },
  { slug: 'szczecin', name: 'Szczecin', loc: 'Szczecinie', gen: 'Szczecina', region: 'woj. zachodniopomorskie' },
  { slug: 'bydgoszcz', name: 'Bydgoszcz', loc: 'Bydgoszczy', gen: 'Bydgoszczy', region: 'woj. kujawsko-pomorskie' },
  { slug: 'lublin', name: 'Lublin', loc: 'Lublinie', gen: 'Lublina', region: 'woj. lubelskie' },
  { slug: 'bialystok', name: 'Białystok', loc: 'Białymstoku', gen: 'Białegostoku', region: 'woj. podlaskie' },
  { slug: 'katowice', name: 'Katowice', loc: 'Katowicach', gen: 'Katowic', region: 'woj. śląskie' },
  { slug: 'gdynia', name: 'Gdynia', loc: 'Gdyni', gen: 'Gdyni', region: 'woj. pomorskie' },
  { slug: 'czestochowa', name: 'Częstochowa', loc: 'Częstochowie', gen: 'Częstochowy', region: 'woj. śląskie' },
  { slug: 'radom', name: 'Radom', loc: 'Radomiu', gen: 'Radomia', region: 'woj. mazowieckie' },
  { slug: 'torun', name: 'Toruń', loc: 'Toruniu', gen: 'Torunia', region: 'woj. kujawsko-pomorskie' },
  { slug: 'kielce', name: 'Kielce', loc: 'Kielcach', gen: 'Kielc', region: 'woj. świętokrzyskie' },
  { slug: 'rzeszow', name: 'Rzeszów', loc: 'Rzeszowie', gen: 'Rzeszowa', region: 'woj. podkarpackie' },
  { slug: 'olsztyn', name: 'Olsztyn', loc: 'Olsztynie', gen: 'Olsztyna', region: 'woj. warmińsko-mazurskie' },
  { slug: 'opole', name: 'Opole', loc: 'Opolu', gen: 'Opola', region: 'woj. opolskie' },
  { slug: 'zielona-gora', name: 'Zielona Góra', loc: 'Zielonej Górze', gen: 'Zielonej Góry', region: 'woj. lubuskie' },
  { slug: 'gorzow-wielkopolski', name: 'Gorzów Wielkopolski', loc: 'Gorzowie Wielkopolskim', gen: 'Gorzowa Wielkopolskiego', region: 'woj. lubuskie' },
  { slug: 'ostrowiec-swietokrzyski', name: 'Ostrowiec Świętokrzyski', loc: 'Ostrowcu Świętokrzyskim', gen: 'Ostrowca Świętokrzyskiego', region: 'woj. świętokrzyskie' },
  { slug: 'stalowa-wola', name: 'Stalowa Wola', loc: 'Stalowej Woli', gen: 'Stalowej Woli', region: 'woj. podkarpackie' }
];

const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const ICON = {
  radio: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49"/><path d="M7.76 16.24a6 6 0 0 1 0-8.49"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M4.93 19.07a10 10 0 0 1 0-14.14"/></svg>`,
  search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>`,
  book: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
  chat: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  play: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>`,
  headphones: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`,
  pin: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  arrow: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  heart: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  share: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/></svg>`,
  copy: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`
};

const SHARED_CSS = `
  :root{
    --bg:#ffffff;
    --surface:#f8f9fa;
    --line:#e5e7eb;
    --ink:#111318;
    --muted:#525866;
    --crimson:#b91c1c;
    --crimson-dark:#2a090d;
    --crimson-deep:#1a0508;
    --orange:#FF7A00;
    --orange-hover:#FF8C33;
    --gold:#C4A35A;
    --black:#0a0b0e;
  }
  *{box-sizing:border-box}
  html,body{margin:0;padding:0;background:var(--bg);color:var(--ink);font:16px/1.6 'Inter',system-ui,-apple-system,sans-serif;overflow-x:hidden}
  a{color:inherit;text-decoration:none}
  .wrap{width:min(1200px,92%);margin:0 auto}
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
  .ccn-blocks span{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;background:#0f1115;color:#fff;font-weight:900;font-size:15px;letter-spacing:-.02em}
  .ccn-blocks span:last-child{background:var(--crimson)}
  .ccn-word{display:flex;flex-direction:column;line-height:1}
  .ccn-word strong{color:var(--crimson);font-size:17px;font-weight:800;letter-spacing:.04em}
  .ccn-word small{color:var(--muted);font-size:9px;letter-spacing:.12em;text-transform:uppercase;margin-top:2px}
  .head-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .pill-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:#fff;color:var(--ink);font-size:13px;font-weight:700;cursor:pointer}
  .pill-btn:hover{border-color:#9ca3af}
  .pill-btn-icon{width:44px;padding:0}
  .pill-btn-dark{background:var(--black);color:#fff;border-color:var(--black)}
  .pill-btn-dark:hover{background:#222}
  .pill-btn-orange{background:var(--orange);color:#fff;border-color:var(--orange)}
  .pill-btn-orange:hover{background:var(--orange-hover)}
  .ticker{background:#0b0c10;color:#fff;border-bottom:1px solid #1f2937}
  .ticker-inner{display:flex;align-items:center;gap:12px;min-height:44px;padding:6px 0;font-size:13px;overflow:hidden}
  .ticker-badge{background:var(--crimson);color:#fff;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:4px 10px;border-radius:3px;white-space:nowrap;flex-shrink:0;z-index:2}
  .ticker-viewport{position:relative;flex:1 1 auto;min-width:0;overflow:hidden;mask-image:linear-gradient(90deg,transparent 0,#000 18px,#000 calc(100% - 18px),transparent 100%);-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 18px,#000 calc(100% - 18px),transparent 100%)}
  .ticker-track{display:inline-flex;align-items:center;white-space:nowrap;will-change:transform;animation:ccTickerLoop 34s linear infinite}
  .ticker-viewport:hover .ticker-track,.ticker-viewport:focus-within .ticker-track{animation-play-state:paused}
  .ticker-item{color:#f3f4f6;white-space:nowrap;padding-right:40px}
  .ticker-dot{color:#C4A35A;margin:0 14px}
  @keyframes ccTickerLoop{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(-50%,0,0)}}
  @media(prefers-reduced-motion:reduce){.ticker-viewport{overflow-x:auto;scrollbar-width:none}.ticker-viewport::-webkit-scrollbar{display:none}.ticker-track{animation:none}.ticker-item[aria-hidden="true"]{display:none}}
  .cats-bar{display:flex;align-items:center;gap:8px;padding:16px 0 6px;overflow-x:auto;scrollbar-width:none}
  .cats-bar::-webkit-scrollbar{display:none}
  .cat-pill{display:inline-flex;align-items:center;min-height:40px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:#fff;color:#374151;font-size:13px;font-weight:600;white-space:nowrap}
  .cat-pill:hover{border-color:#9ca3af;color:var(--ink)}
  .cat-pill.is-active{background:var(--crimson);border-color:var(--crimson);color:#fff}
  main{padding:18px 0 56px}
  .editorial-grid{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(300px,1fr);gap:24px;align-items:start}
  .hero-card{background:#111318;color:#fff;border-radius:16px;overflow:hidden;border:1px solid #1f2937}
  .hero-media{position:relative;aspect-ratio:16/9;background:#0a0b0e;overflow:hidden}
  .hero-media img{width:100%;height:100%;object-fit:cover;display:block;opacity:.88}
  .hero-media-scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,11,14,.15) 0%,rgba(10,11,14,.86) 100%)}
  .hero-media-badges{position:absolute;top:16px;left:16px;right:16px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
  .tag-red{display:inline-flex;align-items:center;gap:6px;background:var(--crimson);color:#fff;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:6px 12px;border-radius:999px}
  .hero-body{padding:24px 26px 28px}
  .hero-body h1{margin:0 0 12px;font:700 clamp(26px,3.6vw,40px)/1.14 'Merriweather',Georgia,serif;color:#fff}
  .hero-body p{margin:0 0 20px;color:#d1d5db;font-size:16px;line-height:1.6}
  .hero-actions{display:flex;flex-wrap:wrap;gap:10px}
  .side-stack{display:grid;gap:20px}
  .verse-panel{background:linear-gradient(160deg,#3b0a12 0%,var(--crimson-deep) 100%);color:#fff;border-radius:16px;padding:24px;border:1px solid rgba(185,28,28,.45)}
  .verse-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}
  .verse-eyebrow{display:inline-flex;align-items:center;gap:6px;color:#fca5a5;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
  .verse-chip{background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.18);color:#fef3c7;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;white-space:nowrap}
  .verse-panel blockquote{margin:0 0 16px;font:italic 18px/1.55 'Lora',Georgia,serif;color:#fff}
  .verse-link{display:inline-flex;align-items:center;gap:6px;min-height:44px;color:#fca5a5;font-weight:700;font-size:13px}
  .verse-link:hover{color:#fff}
  .list-panel{background:#fff;border:1px solid var(--line);border-radius:16px;padding:22px}
  .list-head{display:flex;align-items:center;gap:8px;margin:0 0 14px;font-size:18px;font-weight:800;color:var(--ink)}
  .list-head::before{content:'';width:4px;height:20px;background:var(--crimson);border-radius:2px}
  .rank-list{list-style:none;margin:0;padding:0;display:grid;gap:14px}
  .rank-list li{display:grid;grid-template-columns:26px 1fr;gap:12px;align-items:start;padding-bottom:14px;border-bottom:1px solid #f1f5f9}
  .rank-list li:last-child{padding-bottom:0;border-bottom:0}
  .rank-num{font-size:20px;font-weight:800;color:#cbd5e1;line-height:1.1}
  .rank-list h3{margin:0 0 3px;font-size:15px;line-height:1.35;color:var(--ink)}
  .rank-list p{margin:0;font-size:13px;color:var(--muted)}
  .section-block{margin-top:34px}
  .section-title{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 16px;flex-wrap:wrap}
  .section-title h2{margin:0;font:700 24px/1.2 'Merriweather',Georgia,serif;color:var(--ink)}
  .cc-two-col{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,360px);gap:24px;align-items:start;min-width:0;max-width:100%}
  .cc-two-col>*{min-width:0;max-width:100%}
  .audio-left-col{display:grid;gap:18px;order:2;min-width:0;max-width:100%}
  .content-right-col{display:grid;gap:24px;min-width:0;max-width:100%;order:1}
  .hero-media.is-custom{aspect-ratio:auto;background:#0a0b0e}
  .hero-media.is-custom img{width:100%;height:auto;max-width:100%;object-fit:contain;opacity:1;display:block}
  .promo-3d-wrap{display:grid;gap:14px}
  .promo-3d-head{display:flex;align-items:center;gap:8px;margin:6px 0 0;font-size:13px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--crimson)}
  .promo-3d-head::before{content:'';width:4px;height:16px;background:var(--gold);border-radius:2px}
  .promo-3d-grid{display:grid;gap:14px;perspective:900px}
  .promo-3d-card{display:block;border-radius:14px;overflow:hidden;border:1px solid #1f242d;background:#0a0b0e;box-shadow:0 8px 22px rgba(10,11,14,.14);transform-style:preserve-3d;transition:transform .22s ease,box-shadow .22s ease,border-color .22s ease;text-decoration:none}
  .promo-3d-card:hover{box-shadow:0 16px 34px rgba(10,11,14,.26);border-color:var(--gold)}
  .promo-3d-card img{width:100%;height:auto;display:block;object-fit:contain}
  @media(prefers-reduced-motion:reduce){.promo-3d-card{transition:none;transform:none!important}}
  .right-subgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;align-items:start}
  .audio-left-card{background:var(--surface);border:1px solid var(--line);border-top:4px solid var(--orange);border-radius:16px;padding:22px;display:grid;gap:14px}
  .audio-left-eyebrow{display:inline-flex;align-items:center;gap:6px;color:var(--crimson);font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
  .audio-left-card h2{margin:0;font:700 20px/1.25 'Merriweather',Georgia,serif;color:var(--ink)}
  .audio-left-card p.audio-desc{margin:0;font-size:14px;color:var(--muted);line-height:1.55}
  .audio-left-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;color:var(--muted);font-weight:600}
  .audio-left-card .archive-list{margin-top:4px;gap:10px}
  .audio-left-card .ep-item{padding:12px 14px;flex-direction:column;align-items:stretch;gap:8px}
  .audio-left-card .ep-item h3{font-size:14px;line-height:1.35}
  .audio-left-card .ep-item .pill-btn{width:100%}
  .ny-article{background:#fff;border:1px solid var(--line);border-top:4px solid var(--gold);border-radius:16px;padding:28px 30px;display:grid;gap:16px}
  .ny-eyebrow{display:inline-flex;align-items:center;gap:8px;color:var(--crimson);font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}
  .ny-article h2{margin:0;font:700 clamp(22px,2.6vw,30px)/1.22 'Merriweather',Georgia,serif;color:var(--ink)}
  .ny-body{margin:0;font-size:16px;line-height:1.72;color:#2c313a}
  .ny-blessing{background:#fcf9f2;border-left:4px solid var(--gold);border-radius:0 12px 12px 0;padding:18px 20px;color:#1f242d;font-size:16px;line-height:1.68}
  .ny-blessing strong{display:block;font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:#8a6d2f;margin-bottom:6px}
  .ny-quote{margin:0;padding:16px 20px;background:var(--surface);border-radius:12px;font:italic 17px/1.6 'Lora',Georgia,serif;color:var(--ink)}
  .ny-quote cite{display:block;margin-top:8px;font:700 13px/1.3 'Inter',system-ui,sans-serif;font-style:normal;color:var(--crimson)}
  .ny-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:4px;border-top:1px solid #f1f5f9;font-size:13px;color:var(--muted)}
  .cards-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
  .white-card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:20px;display:flex;flex-direction:column;gap:8px}
  .white-card h3{margin:0;font-size:17px;display:flex;align-items:center;gap:8px;color:var(--ink)}
  .white-card p{margin:0;font-size:14px;color:var(--muted);flex:1}
  .white-card a{display:inline-flex;align-items:center;gap:6px;min-height:44px;color:var(--crimson);font-weight:700;font-size:14px}
  .audio-panel{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:24px}
  .audio-row{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
  .audio-controls{display:flex;align-items:center;gap:12px;margin-top:4px;flex-wrap:nowrap}
  .play-round{width:52px;height:52px;border-radius:50%;border:0;background:var(--orange);color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0}
  .play-round:hover{background:var(--orange-hover)}
  .seek-wrap{flex:1 1 auto;min-width:0;display:grid;gap:6px}
  .seek-wrap input[type=range]{width:100%;accent-color:var(--orange);cursor:pointer}
  .seek-meta{display:flex;justify-content:space-between;font-size:12px;color:var(--muted);font-weight:600}
  .archive-list{display:grid;gap:12px;margin-top:18px}
  .ep-item{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:16px 18px;border:1px solid var(--line);border-radius:12px;background:#fff}
  .ep-item h3{margin:0 0 2px;font-size:16px;color:var(--ink)}
  .ep-item p{margin:0;font-size:13px;color:var(--muted)}
  .cities-grid{display:flex;flex-wrap:wrap;gap:8px}
  .city-chip{display:inline-flex;align-items:center;min-height:44px;padding:0 15px;border-radius:999px;border:1px solid var(--line);background:#fff;color:#374151;font-size:14px;font-weight:600}
  .city-chip:hover{border-color:var(--crimson);color:var(--crimson)}
  .city-chip.is-active{background:var(--crimson);border-color:var(--crimson);color:#fff}
  footer.site-foot{background:var(--black);color:#d1d5db;padding:28px 0 92px;font-size:13px;margin-top:44px}
  .foot-inner{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}
  .foot-brand{display:flex;align-items:center;gap:10px;color:#fff;font-weight:700}
  .foot-brand img{width:28px;height:28px;object-fit:contain;background:transparent}
  .sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}
  @media(max-width:960px){
    .wrap{width:100%;padding-inline:12px}
    .cc-two-col{grid-template-columns:1fr}
    .content-right-col{order:1}
    .audio-left-col{position:static;order:2}
    .ny-article{padding:20px 18px}
    .hero-body{padding:18px}
    .right-subgrid{grid-template-columns:1fr}
    .editorial-grid{grid-template-columns:1fr}
    .cards-3{grid-template-columns:1fr}
    .eco-sdg{display:none}
    .hero-body{padding:20px}
    .head-actions .hide-sm{display:none}
  }
`;

function renderShellTop(activeLabel, tickerText) {
  return `
  <div class="eco-bar">
    <div class="wrap eco-inner">
      <div class="eco-links">
        <a href="https://polskieradio.cc/player">Radio</a>
        <a href="https://polskieradio.cc/lumina">Lumina</a>
        <a href="https://polskieradio.cc/akademia">Akademia</a>
        <a href="https://polskieradio.cc/vod">Kino VOD</a>
        <a href="https://polskieradio.cc/biblia-christian-culture/">Biblia</a>
        <a href="https://polskieradio.cc/news" class="is-active">News</a>
        <a href="https://polskieradio.cc/live">Live</a>
      </div>
      <span class="eco-sdg">Soli Deo Gloria</span>
    </div>
  </div>
  <header class="site-head">
    <div class="wrap head-inner">
      <a class="ccn-brand" href="https://polskieradio.cc/news" aria-label="CCN News — Christian Culture">
        <span class="ccn-blocks" aria-hidden="true"><span>C</span><span>C</span><span>N</span></span>
        <span class="ccn-word"><strong>NEWS</strong><small>${esc(activeLabel)}</small></span>
      </a>
      <div class="head-actions">
        <a class="pill-btn" href="https://polskieradio.cc/player">${ICON.radio}<span class="hide-sm">Radio Live</span></a>
        <a class="pill-btn pill-btn-icon" href="https://polskieradio.cc/wyszukiwarka" aria-label="Szukaj">${ICON.search}</a>
        <a class="pill-btn pill-btn-orange" href="https://polskieradio.cc/wspieraj">${ICON.heart}<span>wspieramTO</span></a>
      </div>
    </div>
  </header>
  <div class="ticker">
    <div class="wrap ticker-inner">
      <span class="ticker-badge">Aktualności</span>
      <div class="ticker-viewport" aria-label="Pasek aktualności">
        <div class="ticker-track">
          <span class="ticker-item">${esc(tickerText)}<span class="ticker-dot" aria-hidden="true">•</span>Błogosławieństwo na Nowy Rok 2027<span class="ticker-dot" aria-hidden="true">•</span>Wiadomości Audio Christian Culture — codziennie ok. 3 minuty<span class="ticker-dot" aria-hidden="true">•</span>Zgłoś swoje miasto: kontakt@polskieradio.cc</span>
          <span class="ticker-item" aria-hidden="true">${esc(tickerText)}<span class="ticker-dot">•</span>Błogosławieństwo na Nowy Rok 2027<span class="ticker-dot">•</span>Wiadomości Audio Christian Culture — codziennie ok. 3 minuty<span class="ticker-dot">•</span>Zgłoś swoje miasto: kontakt@polskieradio.cc</span>
        </div>
      </div>
    </div>
  </div>`;
}

function renderCitiesBar(activeSlug = '') {
  return `<div class="cities-grid">${CITIES.map(c =>
    `<a class="city-chip${c.slug === activeSlug ? ' is-active' : ''}" href="/news/${c.slug}"${c.slug === activeSlug ? ' aria-current="page"' : ''}>${esc(c.name)}</a>`
  ).join('')}</div>`;
}

function renderFooter(label, urlText) {
  return `
  <footer class="site-foot">
    <div class="wrap foot-inner">
      <div class="foot-brand">
        <img src="/images/logo-christian-culture-zloty-glob.png" alt="Logo Christian Culture" width="28" height="28">
        <span>${esc(label)}</span>
      </div>
      <span>${esc(urlText)}</span>
    </div>
  </footer>`;
}

function renderReportCityBanner() {
  return `    <section class="section-block" id="cc-report-city-banner" aria-label="Zgłoś swoje miasto do CCN News">
      <a href="mailto:kontakt@polskieradio.cc?subject=Zg%C5%82oszenie%20miasta%20%E2%80%94%20CCN%20News" aria-label="Chcesz wiadomości Christian Culture w swoim mieście? Zgłoś swoje miasto — kontakt@polskieradio.cc" style="display:block;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 12px 32px rgba(10,11,14,.14);background:#0a0b0e;text-decoration:none">
        <img src="/images/news/zglos-swoje-miasto-ccn.jpg" alt="Chcesz wiadomości Christian Culture w swoim mieście? Zgłoś swoje miasto! kontakt@polskieradio.cc" width="2000" height="1125" loading="lazy" decoding="async" style="width:100%;height:auto;display:block;object-fit:contain">
      </a>
    </section>`;
}

const GA4_SNIPPET = `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-Y4EFTVBPE3"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config','G-Y4EFTVBPE3',(function(){try{var s=location.search,k='cc_team';if(/[?&]cc_team=1/.test(s))localStorage.setItem(k,'1');if(/[?&]cc_team=0/.test(s))localStorage.removeItem(k);if(localStorage.getItem(k)==='1'||/[?&]in_mcr=1/.test(s)||window.obsstudio)return{traffic_type:'internal'}}catch(e){}return{}})());
  document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('#cc-report-city-banner a');if(b&&typeof gtag==='function'){gtag('event','city_report_click',{event_category:'ccn_news',page_path:location.pathname});}});
</script>`;

function resolveCityHero(slug) {
  const localPath = path.join(ROOT, 'images', 'news', 'miasta', `${slug}.jpg`);
  if (fs.existsSync(localPath)) return { src: `/images/news/miasta/${slug}.jpg`, isCustom: true };
  return { src: '/images/podcasts/hero-podcasts.jpg', isCustom: false };
}

const WIAD_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'wiadomości', 'data.json'), 'utf8'));
const LATEST_EP = WIAD_DATA.latest;
const LATEST_BASE = String(LATEST_EP.audio.hostedB64Url || '').replace(/01$/, '');
const LATEST_PARTS = LATEST_EP.audio.hostedB64Parts || 9;
const LATEST_DUR = `${Math.floor((LATEST_EP.durationSeconds || 181) / 60)}:${String((LATEST_EP.durationSeconds || 181) % 60).padStart(2, '0')}`;
const LATEST_DATE_LABEL = `${LATEST_EP.date} • ${LATEST_EP.edition || 'wydanie dnia'}`;
const LATEST_VERSE_URL = (LATEST_EP.verse && LATEST_EP.verse.url) || '/biblia-christian-culture/jeremiasza/29/#w7';

const PROMO_TILES = [
  { title: 'Wyszukiwarka AI Christian Culture — szukaj w całym ekosystemie od pierwszej litery', href: '/wyszukiwarka', img: '/images/news/promo/wyszukiwarka-ai.jpg' },
  { title: 'Biblia Christian Culture — czytaj i scrolluj Pismo Święte bez reklam', href: '/biblia-christian-culture/', img: '/images/news/promo/biblia-cc.jpg' },
  { title: 'Poranki z Jezusem — 365 dni Bożych inspiracji', href: '/bozeporanki', img: '/images/news/promo/poranki-z-jezusem.jpg' },
  { title: 'Polskie Radio Christian Culture — audycje na żywo 24/7', href: '/', img: '/images/news/promo/polskie-radio-cc.jpg' },
  { title: 'Akademia Biblijna & Kurs Codzienny za darmo', href: '/akademia', img: '/images/news/promo/akademia-biblijna.jpg' },
  { title: 'Dobrze, że jesteś — codzienne rozważania', href: '/dobrze-ze-jestes', img: '/images/news/promo/dobrze-ze-jestes.jpg' },
  { title: 'Kino Chrześcijańskie VOD — filmy bez opłat', href: '/vod', img: '/images/news/promo/kino-vod.jpg' },
  { title: 'Sklep Christian Culture — dobre książki i upominki z przesłaniem', href: '/sklep', img: '/images/news/promo/sklep-cc.jpg' },
  { title: 'ogłośTO — darmowy portal ogłoszeniowy: sprzedam, kupię, oddam za darmo', href: '/ogloszenia', img: '/images/news/promo/oglos-to.jpg' },
  { title: 'Fundacja & wspieramTO — wesprzyj misję Christian Culture', href: '/wspieraj', img: '/images/news/promo/fundacja-wspieramto.jpg' }
];

function renderPromo3DCards() {
  return `<section class="promo-3d-wrap" aria-label="Polecane w Christian Culture">
          <h3 class="promo-3d-head">Polecane w Christian Culture</h3>
          <div class="promo-3d-grid">
            ${PROMO_TILES.map(t => `<a class="promo-3d-card" href="${t.href}" aria-label="${esc(t.title)}">
              <img src="${t.img}" alt="${esc(t.title)}" width="1280" height="720" loading="lazy" decoding="async">
            </a>`).join('\n            ')}
          </div>
        </section>`;
}

const TILT_JS = `(()=>{if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;document.querySelectorAll('.promo-3d-card').forEach(c=>{c.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=c.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5;const y=(e.clientY-r.top)/r.height-.5;c.style.transform='rotateY('+(x*9).toFixed(2)+'deg) rotateX('+(-y*7).toFixed(2)+'deg) translateY(-3px)';});c.addEventListener('pointerleave',()=>{c.style.transform='';});});})();`;

const NEWYEAR_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'news-newyear-2027.json'), 'utf8'));

function renderCityPage(city, idx) {
  const verse = (LATEST_EP && LATEST_EP.verse && LATEST_EP.verse.text)
    ? {
        text: String(LATEST_EP.verse.text).replace(/\[\d+\]/g, '').replace(/\s{2,}/g, ' ').trim(),
        reference: LATEST_EP.verse.reference,
        url: LATEST_VERSE_URL
      }
    : {
        ...readyVerses[Math.floor((Date.now() - Date.UTC(2026, 0, 1)) / 86400000) % readyVerses.length],
        text: String(readyVerses[Math.floor((Date.now() - Date.UTC(2026, 0, 1)) / 86400000) % readyVerses.length].text).replace(/\[\d+\]/g, '').replace(/\s{2,}/g, ' ').trim()
      };
  const ny = NEWYEAR_DATA[city.slug];
  const hero = resolveCityHero(city.slug);
  const ogImg = hero.isCustom
    ? `https://polskieradio.cc${hero.src}`
    : 'https://polskieradio.cc/images/news/zglos-swoje-miasto-ccn.jpg';
  const canonical = `https://polskieradio.cc/news/${city.slug}`;
  const lead = `Najważniejsze wydarzenia z ${city.gen} i okolic w świetle Słowa Bożego — spokojnie, rzetelnie i z nadzieją na każdy dzień.`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: `CCN News ${city.name} — Wiadomości lokalne`,
        description: lead,
        url: canonical,
        inLanguage: 'pl-PL',
        isPartOf: { '@type': 'WebSite', name: 'CCN News — Christian Culture', url: 'https://polskieradio.cc/news' },
        about: { '@type': 'City', name: city.name }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Christian Culture', item: 'https://polskieradio.cc/' },
          { '@type': 'ListItem', position: 2, name: 'CCN News', item: 'https://polskieradio.cc/news' },
          { '@type': 'ListItem', position: 3, name: city.name, item: canonical }
        ]
      },
      {
        '@type': 'NewsMediaOrganization',
        name: 'CCN News — Christian Culture',
        url: 'https://polskieradio.cc/news',
        logo: 'https://polskieradio.cc/images/logo-christian-culture-zloty-glob.png',
        email: 'kontakt@polskieradio.cc'
      },
      ...(ny ? [{
        '@type': 'NewsArticle',
        headline: ny.title,
        description: ny.blessing,
        datePublished: '2026-12-28',
        dateModified: '2026-12-28',
        inLanguage: 'pl-PL',
        image: ogImg,
        author: { '@type': 'Organization', name: 'Redakcja CCN News — Christian Culture' },
        publisher: { '@type': 'NewsMediaOrganization', name: 'CCN News — Christian Culture', url: 'https://polskieradio.cc/news' },
        mainEntityOfPage: canonical
      }] : [])
    ]
  };

  return `<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${GA4_SNIPPET}
  <title>CCN News ${esc(city.name)} — Wiadomości lokalne | Christian Culture</title>
  <meta name="description" content="${esc(lead)}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
  <meta name="author" content="Christian Culture">
  <meta name="theme-color" content="#b91c1c">
  <link rel="canonical" href="${canonical}">
  <meta property="og:locale" content="pl_PL">
  <meta property="og:site_name" content="CCN News — Christian Culture">
  <meta property="og:title" content="CCN News ${esc(city.name)} — Wiadomości lokalne">
  <meta property="og:description" content="${esc(lead)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${ogImg}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="CCN News ${esc(city.name)} — Wiadomości lokalne">
  <meta name="twitter:description" content="${esc(lead)}">
  <meta name="twitter:image" content="${ogImg}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,600;1,400&family=Merriweather:wght@700;900&display=swap" rel="stylesheet">
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <style>${SHARED_CSS}</style>
</head>
<body>
${renderShellTop(`CCN News • ${city.name}`, `Wiadomości lokalne: ${city.name} (${city.region}) • Codzienny werset z Biblii Christian Culture`)}
  <div class="wrap">
    <nav class="cats-bar" aria-label="Dział">
      <a class="cat-pill" href="/news">Wszystkie</a>
      <a class="cat-pill" href="/wiadomo%C5%9Bci/">Wiadomości Audio</a>
      <a class="cat-pill is-active" href="/news/${city.slug}">${esc(city.name)}</a>
      <a class="cat-pill" href="/biblia-christian-culture/">Biblia CC</a>
      <a class="cat-pill" href="/Tablica">Tablica CC</a>
    </nav>
  </div>
  <main class="wrap">
    <div class="cc-two-col">
      <aside class="audio-left-col" aria-label="Wiadomości Audio Christian Culture">
        <section class="audio-left-card" id="cityAudioCard">
          <span class="audio-left-eyebrow">${ICON.headphones}<span>Wiadomości Audio</span></span>
          <h2>${esc(LATEST_EP.title)}</h2>
          <p class="audio-desc" id="cityAudioStatus" role="status">${esc(LATEST_EP.summary)}</p>
          <div class="audio-left-meta">
            <span>${esc(LATEST_DATE_LABEL)}</span>
            <span id="cityTime">${LATEST_DUR}</span>
          </div>
          <audio id="cityAudio" preload="none"></audio>
          <div class="audio-controls">
            <button type="button" class="play-round" id="cityPlay" aria-label="Odtwórz wydanie dnia">
              <svg id="cityPlayIcon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>
            </button>
            <div class="seek-wrap">
              <input type="range" id="citySeek" min="0" max="1000" value="0" aria-label="Pozycja nagrania">
              <div class="seek-meta"><span>Wiadomości CC</span><span>${LATEST_DUR}</span></div>
            </div>
          </div>
          <a class="pill-btn" href="/wiadomo%C5%9Bci/" style="width:100%"><span>Pełne archiwum wydań</span>${ICON.arrow}</a>
        </section>
${renderPromo3DCards()}
      </aside>
      <div class="content-right-col">
        <article class="hero-card">
          <div class="hero-media${hero.isCustom ? ' is-custom' : ''}">
            <img src="${hero.src}" alt="Wiadomości ${esc(city.name)} — Christian Culture News" width="1280" height="720" loading="eager">
            ${hero.isCustom ? '' : `<div class="hero-media-scrim"></div>
            <div class="hero-media-badges">
              <span class="tag-red">${ICON.pin}<span>${esc(city.region)}</span></span>
            </div>`}
          </div>
          <div class="hero-body">
            <h1>Wiadomości ${esc(city.name)}</h1>
            <p>${esc(lead)}</p>
            <div class="hero-actions">
              <button type="button" class="pill-btn pill-btn-orange" onclick="var c=document.getElementById('cityAudioCard'),p=document.getElementById('cityPlay');if(c)c.scrollIntoView({behavior:'smooth',block:'center'});if(p)p.click();">${ICON.play}<span>Posłuchaj wydania dnia</span></button>
              <a class="pill-btn" href="/Tablica">${ICON.chat}<span>Dołącz do dyskusji</span></a>
            </div>
          </div>
        </article>
${ny ? `        <article class="ny-article" id="blogoslawienstwo-2027" aria-labelledby="ny-title">
          <span class="ny-eyebrow">${ICON.book}<span>Błogosławieństwo na Nowy Rok 2027 • ${esc(city.name)}</span></span>
          <h2 id="ny-title">${esc(ny.title)}</h2>
          <p class="ny-body">${esc(ny.body)}</p>
          <div class="ny-blessing"><strong>Błogosławieństwo dla ${esc(city.gen)}</strong>${esc(ny.blessing)}</div>
          <blockquote class="ny-quote">„${esc(ny.verseText)}”<cite>— ${esc(ny.verseRef)} • Biblia Christian Culture</cite></blockquote>
          <div class="ny-foot">
            <span>Redakcja CCN News • Aktualizacja: 28 grudnia 2026 r., 12:35 CET</span>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="pill-btn" id="nyCopyBtn" data-url="${esc(canonical + '#blogoslawienstwo-2027')}">${ICON.copy}<span>Kopiuj link</span></button>
              <button type="button" class="pill-btn" id="nyShareBtn" data-title="${esc(ny.title)}" data-text="${esc(ny.blessing)}" data-url="${esc(canonical + '#blogoslawienstwo-2027')}">${ICON.share}<span>udostępniamTO</span></button>
            </div>
          </div>
        </article>` : ''}
        <div class="right-subgrid">
          <section class="verse-panel" aria-label="Werset dnia">
            <div class="verse-top">
              <span class="verse-eyebrow">${ICON.book}<span>Werset dnia • BCC</span></span>
              <span class="verse-chip">Biblia Christian Culture</span>
            </div>
            <blockquote>„${esc(verse.text)}”</blockquote>
            <a class="verse-link" href="${esc(verse.url)}"><span>${esc(verse.reference)}</span>${ICON.arrow}</a>
          </section>
          <section class="list-panel" aria-label="Status wydania lokalnego">
            <h2 class="list-head">Wiadomości lokalne • ${esc(city.name)}</h2>
            <ul class="rank-list">
              <li><span class="rank-num" aria-hidden="true">01</span><div><h3>Pierwsze wydanie lokalne w przygotowaniu</h3><p>Zbieramy potwierdzone wiadomości i dobre inicjatywy mieszkańców ${esc(city.gen)} (stan: 28 grudnia 2026 r.).</p></div></li>
              <li><span class="rank-num" aria-hidden="true">02</span><div><h3><a href="#blogoslawienstwo-2027" style="color:var(--crimson);text-decoration:none">Błogosławieństwo na Nowy Rok 2027</a></h3><p>Osobiste słowo pokoju i nadziei przygotowane specjalnie dla ${esc(city.gen)}.</p></div></li>
              <li><span class="rank-num" aria-hidden="true">03</span><div><h3><a href="mailto:kontakt@polskieradio.cc?subject=${encodeURIComponent(`Temat lokalny — ${city.name}`)}" style="color:var(--crimson);text-decoration:none">Zgłoś wydarzenie lub temat lokalny</a></h3><p>Napisz na kontakt@polskieradio.cc — opisz sprawę z ${esc(city.gen)}, którą warto przekazać dalej.</p></div></li>
            </ul>
          </section>
        </div>

        <section class="ny-article" id="modlitwa-za-miasto" aria-labelledby="prayer-title" style="border-top-color:var(--crimson)">
          <span class="ny-eyebrow">${ICON.heart}<span>Modlitwa za ${esc(city.name)}</span></span>
          <h2 id="prayer-title" style="font-size:22px">Panie Jezu, błogosław ${esc(city.name)}</h2>
          <p class="ny-body">Dziękujemy Ci za każdą rodzinę, sąsiada i każdego mieszkańca ${esc(city.gen)}. Prosimy Cię o Twój pokój, mądrość dla podejmujących decyzje, ochronę dla dzieci i seniorów oraz siłę dla tych, którzy przechodzą dziś przez trudny czas. Uczyń nas światłem Twojej miłości ${city.prep || 'w'} ${esc(city.loc)}. Amen.</p>
          <div class="ny-foot">
            <span>Archiwum lokalne • aktualizacja: 28.12.2026, 12:35 CET</span>
            <a class="pill-btn" href="/Tablica">${ICON.chat}<span>Dodaj intencję na Tablicy CC</span></a>
          </div>
        </section>

        <section aria-labelledby="sec-comm">
          <div class="section-title"><h2 id="sec-comm">Bądź blisko ludzi i Słowa</h2></div>
          <div class="cards-3">
            <article class="white-card">
              <h3>${ICON.chat}<span>Tablica Christian Culture</span></h3>
              <p>Dziel się sprawami z ${esc(city.gen)}, intencjami modlitewnymi i dobrymi wiadomościami.</p>
              <a href="/Tablica"><span>Otwórz Tablicę</span>${ICON.arrow}</a>
            </article>
            <article class="white-card">
              <h3>${ICON.book}<span>Biblia Christian Culture</span></h3>
              <p>Czytaj pełne rozdziały Pisma Świętego bez reklam i opłat — także w serii Słowo po Słowie.</p>
              <a href="/biblia-christian-culture/"><span>Czytaj Biblię</span>${ICON.arrow}</a>
            </article>
            <article class="white-card">
              <h3>${ICON.headphones}<span>Poranki z Jezusem</span></h3>
              <p>Codzienna chwila wyciszenia i inspiracji na każdy dzień roku.</p>
              <a href="/bozeporanki"><span>Czytaj dzisiejsze rozważanie</span>${ICON.arrow}</a>
            </article>
          </div>
        </section>

        <section aria-labelledby="sec-cities">
          <div class="section-title"><h2 id="sec-cities">Wiadomości lokalne — inne miasta</h2></div>
          ${renderCitiesBar(city.slug)}
        </section>
${renderReportCityBanner()}
      </div>
    </div>
  </main>
${renderFooter(`CCN News • ${city.name}`, `polskieradio.cc/news/${city.slug}`)}
<script>
(() => {
  const base = ${JSON.stringify(LATEST_BASE)};
  const parts = ${LATEST_PARTS};
  const durFallback = ${JSON.stringify(LATEST_DUR)};
  const audio = document.getElementById('cityAudio');
  const btn = document.getElementById('cityPlay');
  const icon = document.getElementById('cityPlayIcon');
  const seek = document.getElementById('citySeek');
  const timeEl = document.getElementById('cityTime');
  const statusEl = document.getElementById('cityAudioStatus');
  if (!audio || !btn) return;
  let blobUrl = null, loading = null, seeking = false;
  const fmt = t => (!isFinite(t) || t < 0) ? durFallback : Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const setIcon = s => {
    if (s === 'pause') { icon.innerHTML = '<path d="M8 5v14M16 5v14"/>'; btn.setAttribute('aria-label', 'Wstrzymaj wydanie'); }
    else if (s === 'loading') { icon.innerHTML = '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'; btn.setAttribute('aria-label', 'Ładuję wydanie'); }
    else { icon.innerHTML = '<polygon points="6 3 20 12 6 21 6 3"/>'; btn.setAttribute('aria-label', 'Odtwórz wydanie dnia'); }
  };
  async function ensureAudio() {
    if (blobUrl) return blobUrl;
    if (!loading) {
      statusEl.textContent = 'Ładuję wydanie…';
      setIcon('loading');
      loading = (async () => {
        const chunks = await Promise.all(Array.from({ length: parts }, async (_, i) => {
          const res = await fetch(base + String(i + 1).padStart(2, '0'), { cache: 'force-cache' });
          if (!res.ok) throw new Error('audio ' + res.status);
          return (await res.text()).replace(/\\s+/g, '');
        }));
        const bin = atob(chunks.join(''));
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        blobUrl = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
        audio.src = blobUrl;
        return blobUrl;
      })().catch(err => {
        loading = null;
        statusEl.textContent = 'Nie udało się odtworzyć — otwórz /wiadomości/.';
        setIcon('play');
        throw err;
      });
    }
    return loading;
  }
  btn.addEventListener('click', async () => {
    try {
      await ensureAudio();
      if (audio.paused) {
        await audio.play();
        statusEl.textContent = 'Odtwarzam: ' + ${JSON.stringify(LATEST_EP.title)};
        if (typeof gtag === 'function') gtag('event', 'audio_play', { event_category: 'ccn_city_player', page_path: location.pathname });
      } else audio.pause();
    } catch {}
  });
  audio.addEventListener('playing', () => setIcon('pause'));
  audio.addEventListener('pause', () => { if (!audio.ended) setIcon('play'); });
  audio.addEventListener('ended', () => { setIcon('play'); seek.value = 0; timeEl.textContent = durFallback; statusEl.textContent = 'Dziękujemy za wysłuchanie.'; });
  audio.addEventListener('timeupdate', () => {
    if (!seeking && isFinite(audio.duration) && audio.duration > 0) {
      seek.value = Math.round(audio.currentTime / audio.duration * 1000);
      timeEl.textContent = fmt(audio.currentTime) + ' / ' + fmt(audio.duration);
    }
  });
  seek.addEventListener('pointerdown', () => { seeking = true; });
  seek.addEventListener('change', async () => {
    seeking = false;
    try { await ensureAudio(); if (isFinite(audio.duration) && audio.duration > 0) audio.currentTime = Number(seek.value) / 1000 * audio.duration; } catch {}
  });
  const nyCopy = document.getElementById('nyCopyBtn');
  if (nyCopy) {
    nyCopy.addEventListener('click', () => {
      const u = nyCopy.dataset.url || location.href;
      if (navigator.clipboard) navigator.clipboard.writeText(u).then(() => { const sp = nyCopy.querySelector('span'); if (sp) sp.textContent = 'Skopiowano!'; }).catch(() => {});
    });
  }
  const nyBtn = document.getElementById('nyShareBtn');
  if (nyBtn) {
    nyBtn.addEventListener('click', () => {
      const d = { title: nyBtn.dataset.title || '', text: nyBtn.dataset.text || '', url: nyBtn.dataset.url || location.href };
      if (navigator.share) navigator.share(d).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(d.url).then(() => { const sp = nyBtn.querySelector('span'); if (sp) sp.textContent = 'Link skopiowany'; }).catch(() => {});
      if (typeof gtag === 'function') gtag('event', 'share_click', { event_category: 'ccn_newyear', page_path: location.pathname });
    });
  }
  ${TILT_JS}
})();
</script>
</body>
</html>`;
}

function renderWiadomosciPage() {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'wiadomości', 'data.json'), 'utf8'));
  const latest = data.latest;
  const archive = data.episodes || [];
  const baseOf = url => String(url || '').replace(/01$/, '');

  const epJson = JSON.stringify({
    latest: {
      date: LATEST_DATE_LABEL,
      title: latest.title,
      desc: latest.summary,
      dur: LATEST_DUR,
      base: baseOf(latest.audio.hostedB64Url),
      parts: latest.audio.hostedB64Parts
    },
    episodes: archive.map(ep => ({
      date: ep.date + (ep.edition ? ' • ' + ep.edition : ''),
      title: ep.title,
      desc: ep.summary || 'Serwis informacyjny Christian Culture z dobrym słowem i modlitwą.',
      dur: `${Math.floor((ep.durationSeconds || 180) / 60)}:${String((ep.durationSeconds || 180) % 60).padStart(2, '0')}`,
      base: baseOf(ep.audio.hostedB64Url),
      parts: ep.audio.hostedB64Parts
    }))
  });

  const wiadJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Wiadomości Christian Culture — wydanie audio',
        description: 'Codzienny, około trzyminutowy serwis informacyjny Christian Culture z wersetem z Biblii Christian Culture i wspólną modlitwą.',
        url: 'https://polskieradio.cc/wiadomo%C5%9Bci/',
        inLanguage: 'pl-PL'
      },
      {
        '@type': 'PodcastSeries',
        name: 'Wiadomości Christian Culture',
        description: 'Codzienne wiadomości w świetle nadziei z wersetem Biblii Christian Culture i wspólną modlitwą.',
        url: 'https://polskieradio.cc/wiadomo%C5%9Bci/',
        inLanguage: 'pl-PL',
        image: 'https://polskieradio.cc/images/news/zglos-swoje-miasto-ccn.jpg',
        publisher: { '@type': 'Organization', name: 'Christian Culture', url: 'https://polskieradio.cc/' }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Christian Culture', item: 'https://polskieradio.cc/' },
          { '@type': 'ListItem', position: 2, name: 'CCN News', item: 'https://polskieradio.cc/news' },
          { '@type': 'ListItem', position: 3, name: 'Wiadomości Audio', item: 'https://polskieradio.cc/wiadomo%C5%9Bci/' }
        ]
      }
    ]
  };

  return `<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${GA4_SNIPPET}
  <title>Wiadomości Christian Culture | polskieradio.cc/wiadomości</title>
  <meta name="description" content="Codzienny, około trzyminutowy serwis informacyjny Christian Culture: najważniejsze informacje dnia, werset z Biblii Christian Culture i wspólna modlitwa.">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
  <meta name="author" content="Christian Culture">
  <meta name="theme-color" content="#b91c1c">
  <link rel="canonical" href="https://polskieradio.cc/wiadomo%C5%9Bci/">
  <meta property="og:locale" content="pl_PL">
  <meta property="og:site_name" content="CCN News — Christian Culture">
  <meta property="og:title" content="Wiadomości Christian Culture">
  <meta property="og:description" content="Jezus Chrystus w centrum, dobre słowo i najważniejsze informacje dnia — z wersetem Biblii Christian Culture oraz wspólną modlitwą.">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://polskieradio.cc/wiadomo%C5%9Bci/">
  <meta property="og:image" content="https://polskieradio.cc/images/news/zglos-swoje-miasto-ccn.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Wiadomości Christian Culture">
  <meta name="twitter:description" content="Codzienny serwis informacyjny Christian Culture z wersetem dnia i wspólną modlitwą.">
  <meta name="twitter:image" content="https://polskieradio.cc/images/news/zglos-swoje-miasto-ccn.jpg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,600;1,400&family=Merriweather:wght@700;900&display=swap" rel="stylesheet">
  <script type="application/ld+json">${JSON.stringify(wiadJsonLd)}</script>
  <style>${SHARED_CSS}</style>
</head>
<body>
${renderShellTop('Wiadomości Audio', `Codziennie • ok. 3 minuty • Noemi i Nazir • ${latest.verse.reference} — Biblia Christian Culture`)}
  <div class="wrap">
    <nav class="cats-bar" aria-label="Dział">
      <a class="cat-pill" href="/news">Wszystkie</a>
      <a class="cat-pill is-active" href="/wiadomo%C5%9Bci/">Wiadomości Audio</a>
      <a class="cat-pill" href="/news/warszawa">Warszawa</a>
      <a class="cat-pill" href="/news/ostrowiec-swietokrzyski">Ostrowiec Świętokrzyski</a>
      <a class="cat-pill" href="/news/stalowa-wola">Stalowa Wola</a>
      <a class="cat-pill" href="/news/lublin">Lublin</a>
    </nav>
  </div>
  <main class="wrap">
    <div class="cc-two-col">
      <aside class="audio-left-col" aria-labelledby="sec-player">
        <section class="audio-left-card">
          <span class="audio-left-eyebrow">${ICON.headphones}<span>Wiadomości Audio</span></span>
          <h2 id="sec-player">Odtwarzacz wydania dnia</h2>
          <p id="audioStatus" role="status" class="audio-desc">Naciśnij przycisk odtwarzania, aby wysłuchać wydania.</p>
          <audio id="mainAudio" preload="none"></audio>
          <div class="audio-controls">
            <button type="button" class="play-round" id="ccPlay" aria-label="Odtwórz wydanie">
              <svg id="ccPlayIcon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>
            </button>
            <div class="seek-wrap">
              <input type="range" id="ccSeek" min="0" max="1000" value="0" aria-label="Pozycja nagrania">
              <div class="seek-meta"><span>Wiadomości CC</span><span id="ccTime">3:01</span></div>
            </div>
          </div>
          <div class="archive-list" id="archiveList"></div>
        </section>
      </aside>
      <div class="content-right-col">
        <article class="hero-card" id="najnowsze">
          <div class="hero-media">
            <img src="/images/podcasts/hero-podcasts.jpg" alt="Wiadomości Christian Culture" width="1280" height="720" loading="eager">
            <div class="hero-media-scrim"></div>
            <div class="hero-media-badges">
              <span class="tag-red">Serwis dnia • Audio</span>
              <span class="verse-chip" id="playerDuration">3:01</span>
            </div>
          </div>
          <div class="hero-body">
            <p style="margin:0 0 6px;color:#fca5a5;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.08em" id="playerDate">${esc(LATEST_DATE_LABEL)}</p>
            <h1 id="playerTitle">${esc(latest.title)}</h1>
            <p id="playerDesc">${esc(latest.summary)}</p>
            <div class="hero-actions">
              <button type="button" class="pill-btn pill-btn-orange" id="heroPlay">${ICON.play}<span>Odtwórz najnowsze wydanie</span></button>
              <button type="button" class="pill-btn" id="copyLink">${ICON.copy}<span>Kopiuj link</span></button>
              <button type="button" class="pill-btn" id="shareBtn">${ICON.share}<span>udostępniamTO</span></button>
            </div>
            <p id="shareStatus" role="status" style="margin:10px 0 0;font-size:13px;color:#fca5a5"></p>
          </div>
        </article>
        <div class="right-subgrid">
          <section class="verse-panel" aria-label="Werset wydania">
            <div class="verse-top">
              <span class="verse-eyebrow">${ICON.book}<span>Werset wydania</span></span>
              <span class="verse-chip">Biblia Christian Culture</span>
            </div>
            <blockquote>„${esc(latest.verse.text)}”</blockquote>
            <a class="verse-link" href="${esc(LATEST_VERSE_URL)}"><span>${esc(latest.verse.reference)} — Biblia Christian Culture</span>${ICON.arrow}</a>
          </section>
          <section class="list-panel" aria-label="W tym wydaniu">
            <h2 class="list-head">W tym wydaniu</h2>
            <ol class="rank-list">
              <li><span class="rank-num">1</span><div><h3>Startują wiadomości lokalne CCN News</h3><p>23 miasta Polski mają już własne strony z komentarzem biblijnym.</p></div></li>
              <li><span class="rank-num">2</span><div><h3>Werset dnia: Księga Jeremiasza 29,7</h3><p>„Szukajcie pokoju miasta… i módlcie się za nie do PANA.”</p></div></li>
              <li><span class="rank-num">3</span><div><h3>Zgłoś swoje miasto</h3><p>Napisz na kontakt@polskieradio.cc, aby dodać swoją miejscowość.</p></div></li>
            </ol>
          </section>
        </div>

        <section aria-labelledby="sec-cities">
          <div class="section-title"><h2 id="sec-cities">Wiadomości lokalne — miasta Polski</h2></div>
          ${renderCitiesBar('')}
        </section>
${renderReportCityBanner()}
      </div>
    </div>
  </main>
${renderFooter('Wiadomości Christian Culture • Media Bliżej Boga', 'polskieradio.cc/wiadomości')}
<script>
(() => {
  const payload = ${epJson};
  const latestEp = payload.latest;
  const episodes = payload.episodes;
  const list = document.getElementById('archiveList');
  const audio = document.getElementById('mainAudio');
  const statusEl = document.getElementById('audioStatus');
  const ccPlay = document.getElementById('ccPlay');
  const ccPlayIcon = document.getElementById('ccPlayIcon');
  const ccSeek = document.getElementById('ccSeek');
  const ccTime = document.getElementById('ccTime');
  let currentEp = latestEp;
  let seeking = false;
  const blobCache = new Map();
  const loadPromises = new Map();

  function setPlayIcon(state) {
    if (state === 'pause') {
      ccPlayIcon.innerHTML = '<path d="M8 5v14M16 5v14"/>';
      ccPlay.setAttribute('aria-label', 'Wstrzymaj wydanie');
    } else if (state === 'loading') {
      ccPlayIcon.innerHTML = '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>';
      ccPlay.setAttribute('aria-label', 'Ładuję wydanie');
    } else {
      ccPlayIcon.innerHTML = '<polygon points="6 3 20 12 6 21 6 3"/>';
      ccPlay.setAttribute('aria-label', 'Odtwórz wydanie');
    }
  }
  function fmt(t) {
    if (!isFinite(t) || t < 0) return currentEp.dur;
    const m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ':' + String(s).padStart(2, '0');
  }
  async function loadAudio(ep) {
    if (blobCache.has(ep.base)) return blobCache.get(ep.base);
    if (!loadPromises.has(ep.base)) {
      statusEl.textContent = 'Ładuję wydanie…';
      setPlayIcon('loading');
      loadPromises.set(ep.base, (async () => {
        const chunks = await Promise.all(Array.from({ length: ep.parts }, async (_, i) => {
          const res = await fetch(ep.base + String(i + 1).padStart(2, '0'), { cache: 'force-cache' });
          if (!res.ok) throw new Error('audio ' + res.status);
          return (await res.text()).replace(/\\s+/g, '');
        }));
        const bin = atob(chunks.join(''));
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
        blobCache.set(ep.base, url);
        return url;
      })().catch(e => {
        loadPromises.delete(ep.base);
        statusEl.textContent = 'Nie udało się odtworzyć tego wydania. Spróbuj ponownie za chwilę.';
        setPlayIcon('play');
        throw e;
      }));
    }
    return loadPromises.get(ep.base);
  }
  async function playEpisode(ep) {
    currentEp = ep;
    document.getElementById('playerDate').textContent = ep.date;
    document.getElementById('playerTitle').textContent = ep.title;
    document.getElementById('playerDesc').textContent = ep.desc;
    document.getElementById('playerDuration').textContent = ep.dur;
    ccSeek.value = 0;
    ccTime.textContent = ep.dur;
    document.getElementById('sec-player').scrollIntoView({ behavior: 'smooth', block: 'center' });
    try {
      const url = await loadAudio(ep);
      if (currentEp !== ep) return;
      if (audio.src !== url) { audio.src = url; audio.load(); }
      await audio.play();
      statusEl.textContent = 'Odtwarzam: ' + ep.title;
      if (typeof gtag === 'function') gtag('event', 'audio_play', { event_category: 'ccn_wiadomosci', episode_title: ep.title });
    } catch {}
  }

  episodes.forEach(ep => {
    const row = document.createElement('article');
    row.className = 'ep-item';
    row.innerHTML = '<div><h3>' + ep.title + '</h3><p>' + ep.date + ' • ' + ep.dur + '</p></div><button type="button" class="pill-btn pill-btn-orange" aria-label="Odtwórz: ' + ep.title + '">Odtwórz</button>';
    row.querySelector('button').addEventListener('click', () => playEpisode(ep));
    list.appendChild(row);
  });

  document.getElementById('heroPlay').addEventListener('click', () => playEpisode(currentEp));
  ccPlay.addEventListener('click', async () => {
    if (!blobCache.has(currentEp.base) || audio.src !== blobCache.get(currentEp.base)) {
      await playEpisode(currentEp);
      return;
    }
    if (audio.paused) { try { await audio.play(); } catch {} } else audio.pause();
  });
  audio.addEventListener('playing', () => setPlayIcon('pause'));
  audio.addEventListener('pause', () => { if (!audio.ended) setPlayIcon('play'); });
  audio.addEventListener('ended', () => { setPlayIcon('play'); ccSeek.value = 0; ccTime.textContent = currentEp.dur; statusEl.textContent = 'Dziękujemy za wysłuchanie. Podaj wydanie dalej.'; });
  audio.addEventListener('timeupdate', () => {
    if (!seeking && isFinite(audio.duration) && audio.duration > 0) {
      ccSeek.value = Math.round(audio.currentTime / audio.duration * 1000);
      ccTime.textContent = fmt(audio.currentTime) + ' / ' + fmt(audio.duration);
    }
  });
  ccSeek.addEventListener('pointerdown', () => { seeking = true; });
  ccSeek.addEventListener('change', async () => {
    seeking = false;
    if (!blobCache.has(currentEp.base) || audio.src !== blobCache.get(currentEp.base)) await playEpisode(currentEp);
    if (isFinite(audio.duration) && audio.duration > 0) audio.currentTime = Number(ccSeek.value) / 1000 * audio.duration;
  });

  const shareStatus = document.getElementById('shareStatus');
  document.getElementById('copyLink').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('https://polskieradio.cc/wiadomo%C5%9Bci/'); shareStatus.textContent = 'Link skopiowany.'; }
    catch { shareStatus.textContent = 'https://polskieradio.cc/wiadomo%C5%9Bci/'; }
  });
  document.getElementById('shareBtn').addEventListener('click', async () => {
    const shareData = { title: 'Wiadomości Christian Culture', text: 'Codzienny serwis informacyjny Christian Culture z wersetem dnia i modlitwą.', url: 'https://polskieradio.cc/wiadomo%C5%9Bci/' };
    try {
      if (navigator.share) await navigator.share(shareData);
      else { await navigator.clipboard.writeText(shareData.url); shareStatus.textContent = 'Link skopiowany — podaj dalej.'; }
      if (typeof gtag === 'function') gtag('event', 'share_click', { event_category: 'ccn_wiadomosci', page_path: location.pathname });
    } catch {}
  });
  const nyCopy = document.getElementById('nyCopyBtn');
  if (nyCopy) {
    nyCopy.addEventListener('click', () => {
      const u = nyCopy.dataset.url || location.href;
      if (navigator.clipboard) navigator.clipboard.writeText(u).then(() => { const sp = nyCopy.querySelector('span'); if (sp) sp.textContent = 'Skopiowano!'; }).catch(() => {});
    });
  }
  const nyBtn = document.getElementById('nyShareBtn');
  if (nyBtn) {
    nyBtn.addEventListener('click', () => {
      const d = { title: nyBtn.dataset.title || '', text: nyBtn.dataset.text || '', url: nyBtn.dataset.url || location.href };
      if (navigator.share) navigator.share(d).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(d.url).then(() => { const sp = nyBtn.querySelector('span'); if (sp) sp.textContent = 'Link skopiowany'; }).catch(() => {});
      if (typeof gtag === 'function') gtag('event', 'share_click', { event_category: 'ccn_newyear', page_path: location.pathname });
    });
  }
  ${TILT_JS}
})();
</script>
</body>
</html>`;
}

// Generate all 23 city pages under news/<slug>/index.html
CITIES.forEach((city, idx) => {
  const dir = path.join(ROOT, 'news', city.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), renderCityPage(city, idx), 'utf8');
});

// Update both wiadomości/index.html and wiadomosci/index.html
const wiadHtml = renderWiadomosciPage();
fs.writeFileSync(path.join(ROOT, 'wiadomości', 'index.html'), wiadHtml, 'utf8');
fs.writeFileSync(path.join(ROOT, 'wiadomosci', 'index.html'), wiadHtml, 'utf8');

console.log(`Built ${CITIES.length} /news/<miasto> pages + updated wiadomości/ & wiadomosci/ in CCN News style.`);
