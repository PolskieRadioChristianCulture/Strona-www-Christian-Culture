(function () {
  if (document.getElementById('cc-report-city-banner')) return;

  function mount() {
    if (document.getElementById('cc-report-city-banner')) return;

    // 1. Compact Wiadomości Audio bar for /news
    if (!document.getElementById('cc-news-audio-bar')) {
      var bar = document.createElement('section');
      bar.id = 'cc-news-audio-bar';
      bar.setAttribute('aria-label', 'Wiadomości Audio Christian Culture');
      bar.style.cssText =
        'max-width:1200px;width:92%;margin:28px auto 0;padding:20px 24px;border-radius:16px;background:#f8f9fa;border:1px solid #e5e7eb;border-left:5px solid #FF7A00;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;font-family:Inter,system-ui,-apple-system,sans-serif;';

      var info = document.createElement('div');
      info.style.cssText = 'min-width:220px;flex:1 1 300px;';
      info.innerHTML =
        '<div style="color:#b91c1c;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;margin-bottom:4px">Wiadomości Audio • 28 grudnia 2026 r.</div>' +
        '<div style="color:#111318;font:700 18px/1.25 Merriweather,Georgia,serif;margin-bottom:4px">Startują wiadomości lokalne CCN News w 23 miastach Polski</div>' +
        '<div id="ccNewsBarStatus" role="status" style="color:#525866;font-size:13px">3:01 • Księga Jeremiasza 29,7 (Biblia Christian Culture)</div>';

      var actions = document.createElement('div');
      actions.style.cssText = 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;';

      var playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.textContent = '▶ Odtwórz wydanie';
      playBtn.style.cssText =
        'min-height:44px;padding:0 20px;border-radius:999px;border:0;background:#FF7A00;color:#fff;font-size:14px;font-weight:700;cursor:pointer;';

      var allLink = document.createElement('a');
      allLink.href = '/wiadomo%C5%9Bci/';
      allLink.textContent = 'Wszystkie wydania →';
      allLink.style.cssText =
        'display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid #d1d5db;background:#fff;color:#111318;font-size:13px;font-weight:700;text-decoration:none;';

      var audio = document.createElement('audio');
      audio.preload = 'none';
      var blobUrl = null;
      var loading = null;

      playBtn.addEventListener('click', async function () {
        var st = document.getElementById('ccNewsBarStatus');
        if (blobUrl) {
          if (audio.paused) {
            try { await audio.play(); playBtn.textContent = '⏸ Wstrzymaj'; } catch {}
          } else {
            audio.pause();
            playBtn.textContent = '▶ Odtwórz wydanie';
          }
          return;
        }
        if (loading) return;
        st.textContent = 'Ładuję wydanie…';
        playBtn.textContent = 'Ładowanie…';
        loading = (async function () {
          var base = 'https://polskieradio.cc/audio/wiadomosci/wydanie-2026-12-28-lokalne.mp3.b64.';
          var chunks = await Promise.all(
            Array.from({ length: 9 }, async function (_, i) {
              var res = await fetch(base + String(i + 1).padStart(2, '0'), { cache: 'force-cache' });
              if (!res.ok) throw new Error('audio ' + res.status);
              return (await res.text()).replace(/\s+/g, '');
            })
          );
          var bin = atob(chunks.join(''));
          var bytes = new Uint8Array(bin.length);
          for (var j = 0; j < bin.length; j++) bytes[j] = bin.charCodeAt(j);
          blobUrl = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
          audio.src = blobUrl;
          await audio.play();
          st.textContent = 'Odtwarzam: Startują wiadomości lokalne CCN News w 23 miastach Polski';
          playBtn.textContent = '⏸ Wstrzymaj';
          if (typeof gtag === 'function') {
            gtag('event', 'audio_play', { event_category: 'ccn_news_bar', page_path: location.pathname });
          }
        })().catch(function () {
          loading = null;
          st.textContent = 'Nie udało się odtworzyć — przejdź do /wiadomości/.';
          playBtn.textContent = '▶ Odtwórz wydanie';
        });
      });
      audio.addEventListener('ended', function () {
        playBtn.textContent = '▶ Odtwórz wydanie';
        var st = document.getElementById('ccNewsBarStatus');
        if (st) st.textContent = 'Dziękujemy za wysłuchanie.';
      });

      actions.appendChild(playBtn);
      actions.appendChild(allLink);
      bar.appendChild(info);
      bar.appendChild(actions);
      bar.appendChild(audio);

      var anchorTarget = document.querySelector('footer.site-foot, footer') || document.getElementById('cc-support-footer');
      if (anchorTarget && anchorTarget.parentNode) {
        anchorTarget.parentNode.insertBefore(bar, anchorTarget);
      } else {
        var rootEl = document.getElementById('root');
        if (rootEl && rootEl.parentNode) rootEl.parentNode.insertBefore(bar, rootEl.nextSibling);
        else document.body.appendChild(bar);
      }
    }

    // 2. Zgłoś swoje miasto! banner
    var section = document.createElement('section');
    section.id = 'cc-report-city-banner';
    section.setAttribute('aria-label', 'Zgłoś swoje miasto do CCN News');
    section.style.cssText =
      'max-width:1200px;width:92%;margin:24px auto 40px;font-family:Inter,system-ui,-apple-system,sans-serif;';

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
