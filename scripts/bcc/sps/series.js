(() => {
  const $ = id => document.getElementById(id);
  const theme = $('theme');
  function restore() {
    try { theme.value = localStorage.getItem('bcc_theme_v1') || 'paper'; } catch {}
    document.documentElement.dataset.theme = theme.value || 'paper';
  }
  restore();
  theme.onchange = () => {
    document.documentElement.dataset.theme = theme.value;
    try { localStorage.setItem('bcc_theme_v1', theme.value); } catch {}
  };
  if ($('spsCarousel')) {
    const carousel = $('spsCarousel');
    const slides = [...carousel.querySelectorAll('.sps-slide')];
    const order = slides.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    let pos = 0;
    let paused = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer = null;
    const render = () => {
      const activeIdx = order[pos];
      slides.forEach((s, idx) => {
        const active = idx === activeIdx;
        s.classList.toggle('is-active', active);
        s.setAttribute('aria-hidden', active ? 'false' : 'true');
        if (active) {
          const img = s.querySelector('img');
          if (img) img.loading = 'eager';
        }
      });
      if ($('spsCounter')) $('spsCounter').textContent = `${pos + 1} / ${order.length}`;
    };
    const step = delta => {
      pos = (pos + delta + order.length) % order.length;
      render();
    };
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    const start = () => {
      stop();
      if (!paused && slides.length > 1) timer = setInterval(() => step(1), 5500);
    };
    const toggleBtn = $('spsToggle');
    const syncToggle = () => {
      if (!toggleBtn) return;
      toggleBtn.textContent = paused ? '▶' : '❚❚';
      toggleBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      toggleBtn.setAttribute('aria-label', paused ? 'Wznów przewijanie' : 'Wstrzymaj przewijanie');
    };
    if ($('spsPrev')) $('spsPrev').onclick = () => { step(-1); start(); };
    if ($('spsNext')) $('spsNext').onclick = () => { step(1); start(); };
    if (toggleBtn) toggleBtn.onclick = () => { paused = !paused; syncToggle(); start(); };
    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);
    carousel.addEventListener('focusin', stop);
    carousel.addEventListener('focusout', start);
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    render();
    syncToggle();
    start();
  }
  if ($('filters')) {
    const normalize = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ł','l').replaceAll('ς','σ').replace(/[^\p{L}\p{N}]/gu,'');
    const cards = [...document.querySelectorAll('[data-book]')];
    function filter() {
      const term = normalize($('query').value);
      let count = 0;
      for (const card of cards) {
        const {book, language, terms} = card.dataset;
        card.hidden = ($('book').value && $('book').value !== book) ||
          ($('language').value && $('language').value !== language) || !normalize(terms).includes(term);
        if (!card.hidden) count++;
      }
      $('empty').hidden = count > 0;
      const sectionTitle = document.querySelector('.sps-section-title');
      if (sectionTitle) {
        const anyCompactVisible = [...document.querySelectorAll('.cover-compact')].some(c => !c.hidden);
        sectionTitle.hidden = !anyCompactVisible;
      }
    }
    $('filters').oninput = filter;
    $('filters').onsubmit = e => e.preventDefault();
    $('filters').onreset = () => requestAnimationFrame(filter);
    window.addEventListener('pageshow', filter);
    filter();
    return;
  }
  const track = action => {
    if (window.CCAnalyticsMC?.getConsentState() === 'granted')
      window.ccTrack('sps_' + action, {study: document.body.dataset.slug});
  };
  track('open');
  $('back').onclick = () => track('return');
  $('share').onclick = async () => {
    const url = location.origin + location.pathname;
    try {
      if (navigator.share) await navigator.share({title: document.title, url});
      else {
        await navigator.clipboard.writeText(url);
        $('message').textContent = 'Skopiowano link do opracowania.';
      }
      track('share');
    } catch (e) {
      if (e.name === 'AbortError') return;
      $('copy').hidden = false;
      $('copy').value = url;
      $('copy').select();
      $('message').textContent = 'Skopiuj zaznaczony adres.';
    }
  };
})();
