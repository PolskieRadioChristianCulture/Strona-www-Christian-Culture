import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const articles = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'news-local-articles-23.json'), 'utf8'));

const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const CSS_EXTRA = `
  .local-art{background:#fff;border:1px solid var(--line);border-top:4px solid var(--crimson);border-radius:16px;padding:28px 30px;display:grid;gap:14px}
  .local-art-eyebrow{display:inline-flex;align-items:center;gap:8px;color:var(--crimson);font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}
  .local-art h2{margin:0;font:700 clamp(22px,2.5vw,29px)/1.22 'Merriweather',Georgia,serif;color:var(--ink)}
  .local-art p{margin:0;font-size:16px;line-height:1.72;color:#2c313a}
  .local-art-prayer{background:#fcf9f2;border-left:4px solid var(--gold);border-radius:0 12px 12px 0;padding:16px 18px;font-size:15px;line-height:1.65;color:#1f242d}
  .local-art-prayer strong{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#8a6d2f;margin-bottom:4px}
  .local-art-cta{display:flex;flex-wrap:wrap;gap:10px;padding-top:4px}
  .local-art-tags{font-size:12px;color:#525866;margin:0}
  @media(max-width:960px){.local-art{padding:20px 18px}}
`;

let updated = 0;
for (const [slug, art] of Object.entries(articles)) {
  const file = path.join(ROOT, 'news', slug, 'index.html');
  if (!fs.existsSync(file)) { console.warn('MISSING:', file); continue; }
  let html = fs.readFileSync(file, 'utf8');

  // 1. Add CSS once
  if (!html.includes('.local-art{')) {
    html = html.replace('</style>', CSS_EXTRA + '\n  </style>');
  }

  // 2. Inject Muse AI local article block once (right before #blogoslawienstwo-2027)
  if (!html.includes('id="artykul-lokalny"')) {
    const utm = `utm_source=ccn_city&utm_medium=web&utm_campaign=${slug}`;
    const artHtml = `
        <article class="local-art" id="artykul-lokalny" aria-labelledby="local-art-title">
          <span class="local-art-eyebrow"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg><span>Artykuł lokalny • Christian Culture • 29 grudnia 2026 r.</span></span>
          <h2 id="local-art-title">${esc(art.title)}</h2>
          ${art.paragraphs.map(p => `<p>${esc(p)}</p>`).join('\n          ')}
          ${art.prayer ? `<div class="local-art-prayer"><strong>Modlitwa</strong>${esc(art.prayer)}</div>` : ''}
          ${art.cta ? `<p style="font-size:14px;color:#374151">${esc(art.cta)}</p>` : ''}
          <div class="local-art-cta">
            <a class="pill-btn pill-btn-orange" href="/player?${utm}">Słuchaj Radia CC</a>
            <a class="pill-btn" href="/biblia-audio?${utm}">Biblia Audio</a>
            <a class="pill-btn" href="/Tablica?${utm}">Tablica CC</a>
          </div>
          ${art.hashtags ? `<p class="local-art-tags">${esc(art.hashtags)}</p>` : ''}
        </article>
`;
    const anchor = '<article class="ny-article" id="blogoslawienstwo-2027"';
    if (html.includes(anchor)) {
      html = html.replace(anchor, artHtml + '        ' + anchor);
    } else {
      console.warn('NO ANCHOR in', slug);
    }
  }

  // 3. Inject Article JSON-LD once
  if (!html.includes('"@type":"Article"')) {
    const ld = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: art.title,
      description: art.seoDesc,
      datePublished: '2026-12-29',
      dateModified: '2026-12-29',
      inLanguage: 'pl',
      author: { '@type': 'Person', name: 'Cezary Rogowski' },
      publisher: { '@type': 'Organization', name: 'Christian Culture', url: 'https://polskieradio.cc/' },
      mainEntityOfPage: `https://polskieradio.cc/news/${slug}`
    };
    html = html.replace('</head>', `  <script type="application/ld+json">${JSON.stringify(ld)}</script>\n</head>`);
  }

  // 4. Replace static .cities-grid with interactive City Search widget
  const gridRe = /<div class="cities-grid">[\s\S]*?<\/div>/;
  if (gridRe.test(html)) {
    html = html.replace(gridRe, `<div class="cc-city-search" data-cc-city-search-lang="pl" data-cc-current="${slug}"></div>`);
  }

  // 5. Ensure cc-city-search.js is loaded once
  if (!html.includes('/components/cc-city-search.js')) {
    html = html.replace('</body>', '<script src="/components/cc-city-search.js" defer></script>\n</body>');
  }

  // 6. Remove broken/redundant static heading "inne miasta" if needed — leave accessible heading, looks great!
  fs.writeFileSync(file, html, 'utf8');
  updated++;
}
console.log(`Updated ${updated}/23 Polish city pages with Muse AI local articles + City Search!`);
