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
