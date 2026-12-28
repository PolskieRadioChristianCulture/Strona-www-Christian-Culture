(function () {
  if (document.getElementById('cc-report-city-banner')) return;

  function mount() {
    if (document.getElementById('cc-report-city-banner')) return;
    var section = document.createElement('section');
    section.id = 'cc-report-city-banner';
    section.setAttribute('aria-label', 'Zgłoś swoje miasto do CCN News');
    section.style.cssText =
      'max-width:1200px;width:92%;margin:32px auto 40px;font-family:Inter,system-ui,-apple-system,sans-serif;';

    var link = document.createElement('a');
    link.href = 'mailto:kontakt@polskieradio.cc?subject=Zg%C5%82oszenie%20miasta%20%E2%80%94%20CCN%20News';
    link.setAttribute(
      'aria-label',
      'Chcesz wiadomości Christian Culture w swoim mieście? Zgłoś swoje miasto — kontakt@polskieradio.cc'
    );
    link.style.cssText =
      'display:block;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 12px 32px rgba(10,11,14,.14);background:#0a0b0e;text-decoration:none;transition:transform .2s ease,box-shadow .2s ease;';

    var img = document.createElement('img');
    img.src = '/images/news/zglos-swoje-miasto-ccn.jpg';
    img.alt = 'Chcesz wiadomości Christian Culture w swoim mieście? Zgłoś swoje miasto! kontakt@polskieradio.cc';
    img.width = 2000;
    img.height = 1125;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.style.cssText = 'width:100%;height:auto;display:block;object-fit:contain;';

    link.appendChild(img);
    section.appendChild(link);

    var footer = document.querySelector('footer.site-foot, footer');
    var supportFooter = document.getElementById('cc-support-footer');
    if (supportFooter && supportFooter.parentNode) {
      supportFooter.parentNode.insertBefore(section, supportFooter);
    } else if (footer && footer.parentNode) {
      footer.parentNode.insertBefore(section, footer);
    } else {
      var root = document.getElementById('root');
      if (root && root.parentNode) {
        root.parentNode.insertBefore(section, root.nextSibling);
      } else {
        document.body.appendChild(section);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
