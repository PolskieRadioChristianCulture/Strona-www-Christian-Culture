// The board keeps its original feed filter when this integration is disabled.
(() => {
  if (document.currentScript.dataset.enabled !== 'on') return;
  window.boardSearchEnabled = true;
  const input = document.getElementById('searchInput');
  const bar = input.parentElement;
  const trigger = document.getElementById('searchBtn');
  const panel = document.createElement('section');
  panel.id = 'boardResults';
  panel.hidden = true;
  panel.setAttribute('aria-label','Wyniki wyszukiwania');
  bar.append(panel);
  const title = 'Szukaj w Christian Culture';
  trigger.setAttribute('aria-label',title);
  input.setAttribute('aria-label',title);
  input.setAttribute('aria-controls',panel.id);
  input.placeholder = title + ' — wpisy, Biblia, filmy, muzyka, ludzie…';
  input.autocomplete = 'off';
  const scopes = {all:'Wszystko',board:'Tablica',bible:'Biblia',reels:'Rolki',radio:'Muzyka',vod:'Filmy',community:'Ludzie'};
  const fold = value => String(value || '').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l');
  const engine = () => window.CCOmniSearch;
  let scope = 'all', clips = [], pending = false, ready = false, started = false, timer;
  const text = () => input.value.trim().slice(0,160);
  const node = (tag, label, parent = panel) => {
    const el = document.createElement(tag);
    el.textContent = label;
    if (parent) parent.append(el);
    return el;
  };
  function button(label, action, parent) {
    const el = node('button',label,parent);
    el.type = 'button';
    el.onclick = action;
    return el;
  }
  function hide() {
    clearTimeout(timer);
    panel.hidden = true;
  }
  function refresh() {
    if (!panel.hidden && document.activeElement === input) schedule();
  }
  async function load() {
    if (started) return;
    started = true;
    fetch('/data/shorts/shorts_feed.json').then(r => r.json()).then(data => {
      clips = data.filter(x => x && x.videoSrc && ['mp4','youtube'].includes(x.videoType)
        && x.id && /^[\w-]+$/.test(x.id));
      refresh();
    }).catch(() => {});
    if (!engine()) {
      window.addEventListener('load', () => {
        if (engine()) { started = false; load(); }
      },{once:true});
      return;
    }
    pending = true;
    try {
      const catalog = await engine().loadCatalog();
      ready = Boolean(catalog?.items?.length);
      engine().hydrateLiveEcosystem?.().then(() => {
        ready = Boolean(catalog?.items?.length);
        refresh();
      }).catch(() => {});
    } catch { ready = false; }
    finally { pending = false; refresh(); }
  }
  function safeLink(raw) {
    if (!raw) return '';
    try {
      const url = new URL(raw,location.href);
      return url.protocol === 'https:' || url.origin === location.origin ? url.href : '';
    } catch { return ''; }
  }
  function reveal(post) {
    hide();
    input.value = '';
    query = '';
    document.querySelector('.chip[data-filter="wszystko"]').click();
    post.style.display = '';
    post.tabIndex = -1;
    post.focus({preventScroll:true});
    post.scrollIntoView({block:'center'});
  }
  function render() {
    clearTimeout(timer);
    const q = text();
    panel.replaceChildren();
    panel.hidden = false;
    panel.scrollTop = 0;
    if (!q) {
      const recent = engine()?.getRecentSearches() || [];
      node('p',recent.length ? 'Ostatnie wyszukiwania' : 'Wpisz temat, autora lub werset, np. J 3,16.');
      recent.forEach(term => button(term,() => {
        input.value = term;
        input.focus();
        render();
      }));
      if (recent.length) button('Wyczyść historię',() => {
        engine().clearRecentSearches();
        input.focus();
        render();
      }).className = 'more';
      return;
    }
    const tabs = node('div','');
    tabs.className = 'scopes';
    for (const [key,label] of Object.entries(scopes)) {
      const tab = button(label,() => {
        scope = key;
        input.focus({preventScroll:true});
        render();
      },tabs);
      tab.setAttribute('aria-pressed',String(scope === key));
      if (scope === key) tabs.scrollLeft = tab.offsetLeft - tabs.offsetLeft;
    }
    const status = node('p','');
    status.setAttribute('role','status');
    const words = fold(q).split(/\s+/);
    const matches = s => {
      const normalized = fold(s);
      return words.every(w => normalized.includes(w));
    };
    const selected = key => scope === 'all' || scope === key;
    const rows = [];
    if (selected('bible')) {
      const ref = engine()?.parseBibleRef(q);
      if (ref) rows.push({label:'Biblia',name:ref.refTitle,
        url:'/mojabiblia?book='+encodeURIComponent(ref.bookCode)+'&chapter='+ref.chapter+(ref.verse?'&verse='+ref.verse:'')});
    }
    const authors = new Set();
    for (const post of document.querySelectorAll('#posts .post')) {
      const {authorName,authorSlug,search} = post.dataset;
      const image = post.querySelector('.media img')?.getAttribute('src');
      if (selected('community') && authorSlug && /^[\w-]+$/.test(authorSlug)
          && !authors.has(authorSlug) && matches(authorName)) {
        authors.add(authorSlug);
        rows.push({label:'Autor na Tablicy',name:authorName,url:'/lumina/'+authorSlug});
      }
      if (selected('board') && matches(search)) {
        const name = post.querySelector('h3')?.textContent || post.querySelector('.post-text')?.textContent
          || post.querySelector('.media img')?.alt || authorName || 'Wpis';
        rows.push({label:'Tablica · '+authorName,name:name.trim().slice(0,110),image,post});
      }
    }
    const reels = selected('reels') ? clips.filter(c => matches([c.title,c.author,c.verseRef].join(' '))).map(c => ({
      label:'Rolki',name:c.title || c.id,url:'/rolki#'+c.id,image:c.poster
    })) : [];
    let global = [];
    if (ready && !['board','reels'].includes(scope)) {
      try {
        const results = engine().performSearch(q,scope,18);
        global = results.items.map(item => ({
          label:results.isSuggestion ? 'Powiązane' : item.category || item._meta?.name || 'Christian Culture',
          name:item.title,url:item.url,image:item.image || item.thumbnail
        }));
      } catch { ready = false; }
    }
    const seen = new Set();
    const directory = scope==='all' ? (window.ccBoardDirectory || []).filter(r=>matches(r.terms)) : [];
    const ordered = [...rows.slice(0,3),...directory.slice(0,3),...global.slice(0,3),...reels.slice(0,2),
      ...rows.slice(3),...global.slice(3),...reels.slice(2),...directory.slice(3)];
    for (const row of ordered) {
      const url = safeLink(row.url);
      const key = row.post || url;
      if (!key || seen.has(key) || !row.name) continue;
      seen.add(key);
      const el = node(row.post?'button':'a','');
      if (url) el.href = url;
      el.onclick = () => {
        engine()?.saveRecentSearch(q);
        if (row.post) reveal(row.post);
      };
      const src = safeLink(row.image);
      if (src && new URL(src).origin === location.origin) {
        const img = node('img','',el);
        img.alt = '';
        img.loading = 'lazy';
        img.onerror = () => img.remove();
        img.src = src;
      }
      const label = node('span','',el);
      node('small',row.label,label);
      label.append(row.name);
      if (seen.size >= (scope === 'all' ? 12 : 40)) break;
    }
    status.textContent = pending ? 'Ładowanie katalogu…' :
      !ready ? 'Katalog jest niedostępny. Możesz przeszukać wczytane wpisy i rolki.' :
      seen.size ? 'Podpowiedzi · '+seen.size : 'Brak wyników w tej kategorii.';
    const more = node('a','Zobacz wszystkie wyniki w Christian Culture →');
    more.className = 'more';
    more.href = '/szukaj?q='+encodeURIComponent(q);
    more.onclick = () => engine()?.saveRecentSearch(q);
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(render,220);
  }
  window.addEventListener('cc-directory-ready',refresh);
  input.addEventListener('focus',() => { load(); if (panel.hidden) render(); });
  input.addEventListener('click',() => { if(panel.hidden) render(); });
  input.addEventListener('input',e => {
    if (!text()) scope = 'all';
    query = '';
    applyFilter();
    schedule();
  });
  bar.addEventListener('keydown',e => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      input.focus();
      hide();
    } else if (e.key === 'Enter' && e.target === input && !e.isComposing) {
      e.preventDefault();
      e.stopPropagation();
      clearTimeout(timer);
      if (!text()) return;
      if (scope === 'all' && ready && engine()?.open) {
        hide();
        engine().saveRecentSearch(text());
        engine().open(text());
        return;
      }
      render();
      const first = panel.querySelector(':scope > button,:scope > a');
      if (first) first.focus();
    } else if (['ArrowDown','ArrowUp'].includes(e.key)) {
      e.preventDefault();
      if (panel.hidden) render();
      const options = [input,...panel.querySelectorAll('button,a')];
      const next = options.indexOf(e.target)+(e.key==='ArrowDown'?1:-1);
      options[(next+options.length)%options.length].focus();
    }
  },true);
  document.addEventListener('pointerdown',e => { if (!bar.contains(e.target)) hide(); });
  document.addEventListener('focusin',e => { if (!bar.contains(e.target)) hide(); });
  new MutationObserver(refresh).observe(document.getElementById('posts'),{childList:true});
})();
