// Move only the fundraiser. Preserve the order of other pinned posts.
var phoneLayout = matchMedia('(max-width:900px)');
function positionSupport(){
  if(document.documentElement.dataset.supportOrder !== 'on') return;
  var support = document.getElementById('post-podziekowania');
  if(!support || support.parentNode !== postsEl) return;
  var first = POSTS.find(function(p){return !p.pinned && !p.isStory && p.id !== 'post-radio';});
  var anchor = first && document.getElementById(safeClassToken(first.id));
  if(phoneLayout.matches && anchor && anchor.parentNode === postsEl) anchor.after(support);
  else postsEl.prepend(support);
}
phoneLayout.addEventListener('change', positionSupport);

var realReels = document.documentElement.dataset.reels === 'on';
var reelCards = '';
function setView(rolki){
  if(realReels && rolki){
    location.assign('/rolki');
    return;
  }
  postsEl.classList.toggle('rolki', rolki);
  viewFeed.classList.toggle('on', !rolki);
  viewRolki.classList.toggle('on', rolki);
  toast(rolki ? 'Widok rolek — pionowe karty ekosystemu' : 'Widok tablicy');
}

if(realReels){
  document.getElementById('ccStories').setAttribute('aria-label','Rolki i relacje');
  loadReels();
}
async function loadReels(){
  const seen = new Set();
  const cards = [];
  try {
    const response = await fetch('/data/shorts/shorts_feed.json',{cache:'no-cache'});
    if(!response.ok) throw Error('Reels unavailable');
    for(const clip of await response.json()){
      if(!clip || !clip.id || !/^[\w-]+$/.test(clip.id) || !clip.videoSrc || seen.has(clip.id)) continue;
      const youtube = clip.videoType === 'youtube' && /^[\w-]{11}$/.test(clip.videoSrc);
      if(!youtube && clip.videoType !== 'mp4') continue;
      seen.add(clip.id);
      const link = document.createElement('a');
      link.className = 'story-card';
      link.href = '/rolki#' + clip.id;
      const title = String(clip.title || 'Rolka Christian Culture');
      link.setAttribute('aria-label','Odtwórz rolkę: ' + title);
      const img = document.createElement('img');
      img.className = 'story-bg';
      img.alt = '';
      img.loading = 'lazy';
      img.referrerPolicy = 'no-referrer';
      const poster = new URL(clip.poster || '/images/cc-globe-flame-logo.png', location.origin);
      img.src = youtube ? 'https://i.ytimg.com/vi/'+clip.videoSrc+'/hqdefault.jpg'
        : poster.origin === location.origin ? poster.href : '/images/cc-globe-flame-logo.png';
      const play = document.createElement('span');
      play.className = 'story-ring';
      play.style.cssText = 'display:grid;place-items:center;color:white';
      play.textContent = '▶';
      const label = document.createElement('span');
      label.className = 'story-label';
      label.textContent = title;
      link.append(img,play,label);
      cards.push(link.outerHTML);
      if(cards.length === 12) break;
    }
  } catch(e) { /* Keep a direct route when the catalogue is offline. */ }
  reelCards = cards.join('') + '<a href="/rolki" class="story-card"><span class="story-label">Wszystkie rolki →</span></a>';
  if(window.renderStories) window.renderStories(POSTS);
}
