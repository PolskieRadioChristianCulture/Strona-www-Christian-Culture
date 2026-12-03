'use strict';

(() => {
  const tv = document.getElementById('media');
  const iframe = document.getElementById('tv-iframe');
  const poster = document.getElementById('tv-poster');
  const radioPanel = document.getElementById('tv-radio-panel');
  const radio = document.getElementById('tv-radio-audio');
  const radioButton = document.getElementById('tv-radio-toggle');
  const radioStatus = document.getElementById('tv-radio-status');
  const action = document.getElementById('tv-play');
  const audio = document.getElementById('audio');
  const youtube = document.getElementById('tv-watch-yt');
  const status = document.getElementById('broadcast-status');
  const program = document.getElementById('tv-program');
  const stationMode = document.getElementById('station-mode');
  const stationContent = document.getElementById('station-content');
  const sound = document.getElementById('tv-sound');
  const episodeIds = [...new Set(Object.values(audioBibleConfig.recordings)
    .map(recording => recording.youtubeId)
    .filter(isVideoId))];
  const playlist = audioBibleConfig.broadcast || {};
  const fallbackChannel = 'https://www.youtube.com/@bibleaudiochristianculture';
  const personalityPlusChannel = 'https://www.youtube.com/@personalitypluscc';
  const personalityPlusUploads = 'UUSwb927uMg2PxIl_Aakht0Q';
  const channelTabs = [...tv.querySelectorAll('[data-tv-channel]')];

  function isVideoId(id) { return /^[\w-]{11}$/.test(id || ''); }
  function isPlaylistId(id) { return /^[\w-]{12,80}$/.test(id || ''); }

  const liveId = isVideoId(playlist.liveVideoId) ? playlist.liveVideoId : '';
  const playlistId = isPlaylistId(playlist.playlistId) ? playlist.playlistId : '';
  const bibleLabel = liveId ? 'YouTube live stream' : 'Scripture on repeat';
  const selectedEpisode = audioBibleConfig.latestVideoId === episodeIds[0] && episodeIds.length === 1;
  let channel = 'bible';
  let videoLoaded = false;

  function makeEmbed(muted) {
    const url = new URL('https://www.youtube-nocookie.com/embed/');
    if (channel === 'tv_worship') {
      url.pathname += 'videoseries';
      url.searchParams.set('list', personalityPlusUploads);
      url.searchParams.set('loop', '1');
    } else if (liveId) {
      url.pathname += liveId;
    } else if (playlistId) {
      url.pathname += 'videoseries';
      url.searchParams.set('list',playlistId);
      url.searchParams.set('loop','1');
    } else if (episodeIds.length) {
      url.pathname += episodeIds[0];
      url.searchParams.set('playlist',(episodeIds.length === 1 ? episodeIds : episodeIds.slice(1)).join(','));
      url.searchParams.set('loop','1');
    } else {
      return null;
    }
    url.searchParams.set('autoplay','1');
    url.searchParams.set('mute',muted ? '1' : '0');
    url.searchParams.set('playsinline','1');
    url.searchParams.set('rel','0');
    url.searchParams.set('hl','en');
    if (/^https?:$/.test(location.protocol)) {
      url.searchParams.set('enablejsapi','1');
      url.searchParams.set('origin',location.origin);
    }
    return url;
  }

  function currentLink() {
    if (channel === 'tv_worship') return personalityPlusChannel;
    if (channel === 'radio_global') return '/Global/';
    if (liveId) return 'https://www.youtube.com/watch?v='+liveId;
    if (playlistId) return 'https://www.youtube.com/playlist?list='+playlistId;
    if (episodeIds.length === 1) return 'https://www.youtube.com/watch?v='+episodeIds[0];
    return fallbackChannel;
  }

  function stopVideo() {
    if (!videoLoaded) return;
    iframe.removeAttribute('src');
    iframe.hidden = true;
    videoLoaded = false;
    sound.hidden = true;
    poster.hidden = channel === 'radio_global';
  }

  function startVideo(muted) {
    const url = makeEmbed(muted);
    if (!url) {
      status.textContent = 'Open the Bible Audio channel on YouTube';
      youtube.focus();
      return;
    }
    if (!muted) audio.pause();
    radio.pause();
    iframe.title = channel === 'bible' ? 'Bible Audio TV on YouTube' : 'Christian Culture TV on YouTube';
    iframe.src = url.href;
    iframe.hidden = false;
    poster.hidden = true;
    videoLoaded = true;
    sound.hidden = !muted;
  }

  function updateStationLine() {
    stationMode.textContent = channel === 'bible' ? (liveId ? 'YouTube live' : 'In this rotation') : channel === 'radio_global' ? 'Radio channel' : 'Personality Plus TV';
    stationContent.textContent = channel === 'bible' ?
      (selectedEpisode ? 'Genesis 1 · English Scripture' : episodeIds.length ? episodeIds.length + ' Scripture recordings' : 'Bible Audio on YouTube') :
      channel === 'radio_global' ? 'Christian Culture Global Radio' : 'All Personality Plus videos · 24/7 rotation';
  }

  function showChannel(next) {
    if (next === channel) return;
    stopVideo();
    radio.pause();
    channel = next;
    for (const tab of channelTabs) tab.setAttribute('aria-pressed',String(tab.dataset.tvChannel === channel));
    const onRadio = channel === 'radio_global';
    poster.hidden = onRadio;
    radioPanel.hidden = !onRadio;
    status.textContent = onRadio ? 'English radio' : channel === 'bible' ? bibleLabel : 'Personality Plus · 24/7';
    program.textContent = channel === 'bible' ? (selectedEpisode ? 'English Scripture · Genesis 1' : 'English Scripture') : 'Personality Plus · Christian Culture TV';
    action.textContent = channel === 'bible' ? '▶ Watch Bible Audio TV' : '▶ Watch Christian Culture TV';
    youtube.textContent = onRadio ? 'Christian Culture Global ↗' : channel === 'tv_worship' ? 'Open Personality Plus ↗' : 'Open on YouTube ↗';
    youtube.href = currentLink();
    updateStationLine();
    if (!onRadio) startVideo(false);
  }

  for (const tab of channelTabs) tab.addEventListener('click',() => showChannel(tab.dataset.tvChannel));
  action.addEventListener('click',() => startVideo(false));
  sound.addEventListener('click',() => {
    audio.pause();
    radio.pause();
    if (iframe.contentWindow && /^https?:$/.test(location.protocol)) {
      for (const func of ['unMute','playVideo']) {
        iframe.contentWindow.postMessage(JSON.stringify({event:'command',func,args:[]}), 'https://www.youtube-nocookie.com');
      }
    } else startVideo(false);
    sound.hidden = true;
  });
  document.getElementById('tv-fullscreen').addEventListener('click',() => {
    document.getElementById('tv-stage').requestFullscreen?.().catch(() => {});
  });

  radioButton.addEventListener('click', async () => {
    if (!radio.paused) { radio.pause(); return; }
    audio.pause();
    stopVideo();
    try { await radio.play(); }
    catch { radioStatus.textContent = 'The radio could not start. Try again or open Christian Culture Global.'; }
  });
  radio.addEventListener('playing', () => {
    radioButton.textContent = 'Ⅱ Pause English Radio';
    radioStatus.textContent = 'Playing Christian Culture Global Radio.';
  });
  radio.addEventListener('pause', () => {
    radioButton.textContent = '▶ Play English Radio';
    radioStatus.textContent = 'English radio paused.';
  });
  audio.addEventListener('play', () => { radio.pause(); stopVideo(); });
  radio.addEventListener('play', () => { audio.pause(); stopVideo(); });

  document.getElementById('share-broadcast').addEventListener('click',async () => {
    const shareUrl = 'https://polskieradio.cc/audiobible/';
    const message = document.getElementById('share-broadcast-status');
    try {
      if (navigator.share) {
        try {
          await navigator.share({title:'Audio Bible · Christian Culture',url:shareUrl});
          return;
        } catch (error) {
          if (error.name === 'AbortError') return;
        }
      }
      await navigator.clipboard.writeText(shareUrl);
      message.textContent = 'Link copied.';
    } catch {
      const field = document.getElementById('share-broadcast-link');
      field.hidden = false;
      field.focus();
      field.select();
      message.textContent = 'Copy the selected link to share.';
    }
  });

  youtube.href = currentLink();
  status.textContent = bibleLabel;
  updateStationLine();

  const tickerBar = document.querySelector('.tv-ticker-bar');
  const tickerTrack = document.querySelector('.tv-ticker-track');
  if (tickerBar && tickerTrack) {
    let offset = 0;
    let halfWidth = 0;
    let hoverPaused = false;
    let last = performance.now();

    function measureTicker() {
      halfWidth = tickerTrack.scrollWidth / 2;
      if (halfWidth > 0 && offset >= halfWidth) offset %= halfWidth;
    }

    tickerBar.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') hoverPaused = true;
    });
    tickerBar.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse') hoverPaused = false;
    });
    window.addEventListener('resize', measureTicker, { passive: true });
    document.fonts?.ready?.then(measureTicker);
    measureTicker();

    function stepTicker(now) {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (!halfWidth) measureTicker();
      const motionPaused = document.hidden || hoverPaused ||
        document.body.classList.contains('paused') ||
        document.body.classList.contains('motion-stop');
      if (!motionPaused && halfWidth > 0) {
        const speed = window.innerWidth <= 640 ? 34 : 48;
        offset = (offset + speed * dt) % halfWidth;
        tickerTrack.style.transform = 'translate3d(' + (-offset.toFixed(2)) + 'px,0,0)';
      }
      requestAnimationFrame(stepTicker);
    }
    requestAnimationFrame(stepTicker);
  }

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) {
    window.addEventListener('load',() => {
      if (channel === 'bible' && !videoLoaded && audio.paused) startVideo(true);
    },{once:true});
  }
})();
