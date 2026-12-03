'use strict';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motionPreference = navigator.connection?.saveData || navigator.hardwareConcurrency <= 4;
document.body.classList.toggle('light-mode', Boolean(motionPreference));
const room = byId('focus-room');
const focusTitle = byId('focus-title');
const focusTranscript = byId('focus-transcript');
const focusPlay = byId('focus-play');
const heroControls = room.querySelector('.focus-top');
const focusControls = room.querySelector('.focus-bottom');
const durationLabels = [byId('screen-time'), byId('dock-time')];
const decorativeBars = [...hero.querySelectorAll('.soundline i')];
const recordings = Object.freeze(audioBibleConfig.recordings);
let countdown = 0;
let sleepDeadline = 0;
let frame = 0;
let analyser;
let context;
let samples;
let view = 'available';
let mapObserver;
let renderedCues;
let lastSavedSecond = -1;
let storageAvailable = true;

function normalizeEntry(entry) {
  const item = catalog.find(book => book.name === entry?.book);
  const number = Number(entry?.chapter);
  const time = Number(entry?.time);
  if (!item || !recordings[recordKey(item,number)] || !Number.isInteger(number) || number < 1 || number > item.count || !Number.isFinite(time) || time < 0) return null;
  return {book:item.name, chapter:number, time};
}

function loadJourney() {
  const blank = {last:null, history:[], bookmarks:[], completed:[]};
  try {
    const saved = JSON.parse(localStorage.getItem('cc-audiobible-journey-v1') || 'null');
    if (!saved) return blank;
    const entries = key => Array.isArray(saved[key]) ? saved[key].map(normalizeEntry).filter(Boolean).slice(0,40) : [];
    return {last:normalizeEntry(saved.last),history:entries('history'),bookmarks:entries('bookmarks'),
      completed:[...new Set(Array.isArray(saved.completed) ? saved.completed.filter(key => recordings[key]) : [])]};
  } catch {
    storageAvailable = false;
    return blank;
  }
}
const journey = loadJourney();

function saveJourney() {
  try {
    localStorage.setItem('cc-audiobible-journey-v1', JSON.stringify(journey));
  } catch {
    storageAvailable = false;
    byId('journey-note').textContent = 'Browser storage is unavailable. Progress lasts until you close this page.';
  }
}
function recordKey(item, number) {
  return item.name + ':' + number;
}
function currentRecording() {
  return active && recordings[recordKey(active.item, active.number)];
}
function prepareTrack(item,number,resumeAt) {
  const recording = recordings[recordKey(item,number)];
  const source = new URL(recording?.src || demoAudio.src,location.href);
  if (audio.src !== source.href) audio.src = source.href;
  if (!motionDisabled()) {
    for (const element of [hero.querySelector('.screen-book img'),byId('dock-art')]) {
      element.animate([{opacity:.45,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:420,easing:'ease-out'});
    }
  }
  audio.currentTime = Number.isFinite(audio.duration) && resumeAt >= audio.duration-.1 ? 0 : resumeAt;
  const label = recording ? 'English Scripture' : 'Support this chapter';
  byId('dock-source').textContent = label;
  byId('screen-source').textContent = label;
  replaceWaveBars(recording?.wave || demoAudio.wave);
}
function currentEntry() {
  return active ? {book:active.item.name, chapter:active.number,time:audio.currentTime} : null;
}
function remember(withHistory = false) {
  const entry = currentEntry();
  if (!entry) return;
  const second = Math.floor(entry.time);
  if (!withHistory && second === lastSavedSecond) return;
  lastSavedSecond = second;
  journey.last = entry;
  if (withHistory) {
    journey.history = [entry,...journey.history.filter(old => old.book !== entry.book || old.chapter !== entry.chapter)].slice(0,12);
    renderJourney();
  }
  saveJourney();
}
function playEntry(entry) {
  const item = catalog.find(book => book.name === entry.book);
  if (item) start(item,entry.chapter,entry.time);
}
function removeBookmark(index) {
  journey.bookmarks.splice(index,1);
  renderJourney();
  saveJourney();
  byId('bookmark-list').querySelector('button')?.focus();
}
function renderEntries(listId, entries, bookmarks) {
  const list = byId(listId);
  list.replaceChildren();
  byId(bookmarks ? 'bookmark-empty' : 'history-empty').hidden = Boolean(entries.length);
  for (const [index,entry] of entries.entries()) {
    const row = document.createElement('li');
    const play = document.createElement('button');
    play.textContent = entry.book + ' ' + entry.chapter + (bookmarks ? ' · ' + formatTime(entry.time) : '');
    play.addEventListener('click', () => playEntry(entry));
    row.append(play);
    if (bookmarks) {
      const remove = document.createElement('button');
      remove.textContent = '×';
      remove.setAttribute('aria-label','Remove bookmark for ' + entry.book + ' ' + entry.chapter);
      remove.addEventListener('click', () => removeBookmark(index));
      row.append(remove);
    }
    list.append(row);
  }
}
function renderJourney() {
  byId('resume-journey').disabled = !journey.last;
  byId('bookmark-journey').disabled = !active;
  byId('bookmark-focus').disabled = !active;
  byId('journey-progress').value = journey.completed.length;
  byId('journey-count').textContent = journey.completed.length.toLocaleString('en-US') + ' / 1,189 chapters listened';
  renderEntries('bookmark-list',journey.bookmarks,true);
  renderEntries('history-list',journey.history,false);
}
function saveBookmark() {
  const entry = currentEntry();
  if (!entry) return;
  journey.bookmarks = [entry,...journey.bookmarks.filter(old => old.book !== entry.book || old.chapter !== entry.chapter || Math.floor(old.time) !== Math.floor(entry.time))].slice(0,40);
  renderJourney();
  saveJourney();
  const message = 'Bookmarked ' + entry.book + ' ' + entry.chapter + ' at ' + formatTime(entry.time) + '.';
  if (storageAvailable) byId('journey-note').textContent = message;
  if (room.open) {
    const control = byId('bookmark-focus');
    control.textContent = 'Bookmarked';
    setTimeout(() => {control.textContent = 'Bookmark';},1500);
  }
}
byId('resume-journey').addEventListener('click', () => {if(journey.last) playEntry(journey.last);});
byId('bookmark-journey').addEventListener('click',saveBookmark);
byId('bookmark-focus').addEventListener('click',saveBookmark);
renderJourney();
if (journey.last) {
  const resumeBook = catalog.find(book => book.name === journey.last.book);
  selectScene(resumeBook,journey.last.chapter);
  byId('start').querySelector('span').textContent = 'Continue listening';
}
byId('start').removeEventListener('click',playFromScreen);
byId('start').addEventListener('click',() => {
  if (!active && journey.last?.book === selectedScene.name && journey.last.chapter === Number(screenChapter.value)) playEntry(journey.last);
  else playFromScreen();
});
window.addEventListener('pagehide',() => remember());

const libraryGroups = [
  ['Law',0,5],['History',5,17],['Poetry & Wisdom',17,22],
  ['Prophets',22,39],['Gospels & Acts',39,44],
  ['Letters',44,65],['Revelation',65,66]
];
const library = byId('books');
const originalRenderBooks = renderBooks;
search.removeEventListener('input',originalRenderBooks);
renderBooks = function renderLibrary() {
  mapObserver?.disconnect();
  const match = search.value.trim().toLowerCase().match(/^(.*?)(?:\s+(\d+))?$/);
  const query = match[1].trim();
  const requestedChapter = match[2] ? Number(match[2]) : 1;
  const exactReference = match[2] && catalog.some(item => item.name.toLowerCase() === query);
  const isExpanded = view !== 'available' || Boolean(query) || testament !== 'All';
  const matching = catalog.filter(item => (testament === 'All' || testament === item.group) &&
    (exactReference ? item.name.toLowerCase() === query : item.name.toLowerCase().includes(query)) && requestedChapter >= 1 && requestedChapter <= item.count);
  library.replaceChildren();
  library.hidden = !isExpanded;
  if (!isExpanded) return;
  library.className = view === 'map' ? 'constellation' : '';
  if (!matching.length) {
    const message = document.createElement('p');
    message.className = 'empty';
    message.textContent = 'No matching books or chapters.';
    library.append(message);
    return;
  }
  if (view !== 'map') {
    const list = document.createElement('ul');
    list.className = 'book-index';
    for (const item of matching) {
      const entry = document.createElement('li');
      const control = makeBookButton(item,requestedChapter);
      const count = document.createElement('small');
      const available = Object.keys(recordings).filter(key => key.startsWith(item.name + ':')).length;
      count.textContent = available ? available + ' available' : 'Coming soon';
      control.append(count);
      entry.append(control);
      list.append(entry);
    }
    library.append(list);
    return;
  }
  mapObserver = new ResizeObserver(items => {
    for (const {target} of items) drawConstellation(target);
  });
  for (const [label,from,to] of libraryGroups) {
    const clusterBooks = catalog.slice(from,to).filter(item => matching.includes(item));
    if (!clusterBooks.length) continue;
    const section = document.createElement('fieldset');
    const title = document.createElement('legend');
    title.textContent = label;
    const cluster = document.createElement('div');
    cluster.className = 'star-cluster';
    const lines = document.createElementNS('http://www.w3.org/2000/svg','svg');
    lines.setAttribute('aria-hidden','true');
    cluster.append(lines);
    for (const item of clusterBooks) {
      const node = makeBookButton(item,requestedChapter);
      node.className = 'star-node';
      const star = document.createElement('span');
      star.setAttribute('aria-hidden','true');
      node.prepend(star);
      cluster.append(node);
    }
    section.append(title,cluster);
    library.append(section);
    mapObserver.observe(cluster);
  }
};
function makeBookButton(item, requestedChapter) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = item.name;
  button.addEventListener('click', () => pickBook(item,requestedChapter));
  return button;
}
function drawConstellation(cluster) {
  const boundary = cluster.getBoundingClientRect();
  const svg = cluster.querySelector('svg');
  const points = [...cluster.querySelectorAll('.star-node span')].map(star => {
    const box = star.getBoundingClientRect();
    return (box.left + box.width/2 - boundary.left) + ',' + (box.top + box.height/2 - boundary.top);
  });
  const path = document.createElementNS(svg.namespaceURI,'polyline');
  path.setAttribute('points',points.join(' '));
  path.setAttribute('fill','none');
  path.setAttribute('stroke','#c4a35a72');
  path.setAttribute('stroke-width','1');
  svg.replaceChildren(path);
}
search.addEventListener('input',renderBooks);
document.querySelectorAll('[data-library-view]').forEach(button => button.addEventListener('click',() => {
  view = button.dataset.libraryView;
  document.querySelectorAll('[data-library-view]').forEach(control => control.setAttribute('aria-pressed',String(control === button)));
  renderBooks();
}));
renderBooks();

function applyCues() {
  const recording = currentRecording();
  const cues = recording?.cues || [];
  focusTitle.textContent = active ? active.item.name + ' ' + active.number : selectedScene.name + ' ' + screenChapter.value;
  room.style.setProperty('--focus-art','url("' + (active?.item.art || selectedScene.art) + '")');
  byId('focus-label').textContent = recording ? 'Now reading' : 'Listen by chapter';
  byId('focus-note').textContent = recording ? 'Timed Scripture' : 'Choose an available recording to follow the text.';
  if (renderedCues === cues) return;
  renderedCues = cues;
  focusTranscript.replaceChildren();
  for (const cue of cues) {
    const line = document.createElement('li');
    line.textContent = cue.reference ? cue.reference + ' · ' + cue.text : cue.text;
    focusTranscript.append(line);
  }
}
function syncFocus() {
  if (!room.open) return;
  applyCues();
  const playing = Boolean(active && !audio.paused && !audio.ended);
  focusPlay.textContent = playing ? 'Pause' : 'Play';
  focusPlay.setAttribute('aria-label',playing ? 'Pause chapter' : 'Play chapter');
  for (const [i,line] of [...focusTranscript.children].entries()) {
    const cue = renderedCues[i];
    const current = Boolean(active && audio.currentTime >= cue.start && audio.currentTime < cue.end);
    if (current) line.setAttribute('aria-current','true');
    else line.removeAttribute('aria-current');
  }
}
function openFocus() {
  showDialog('focus-room');
  syncFocus();
}
document.querySelectorAll('[data-focus]').forEach(button => button.addEventListener('click',openFocus));
focusPlay.addEventListener('click',() => {
  if (active && !player.hidden) dockPlay.click();
  else playFromScreen();
});
function minimalFocus(enabled) {
  byId('focus-minimal').setAttribute('aria-pressed',String(enabled));
  heroControls.hidden = enabled;
  focusControls.hidden = enabled;
  byId('restore-focus').hidden = !enabled;
  room.classList.toggle('minimal',enabled);
  (enabled ? byId('restore-focus') : byId('focus-minimal')).focus();
}
byId('focus-minimal').addEventListener('click',() => minimalFocus(true));
byId('restore-focus').addEventListener('click',() => minimalFocus(false));
byId('focus-fullscreen').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    byId('focus-fullscreen').textContent = 'Full screen unavailable';
  }
});
document.addEventListener('fullscreenchange', () => {
  const full = Boolean(document.fullscreenElement);
  byId('focus-fullscreen').textContent = full ? 'Exit full screen' : 'Full screen';
  byId('focus-fullscreen').setAttribute('aria-pressed',String(full));
});
room.addEventListener('close', () => {
  if (!byId('restore-focus').hidden) {
    heroControls.hidden = false;
    focusControls.hidden = false;
    byId('restore-focus').hidden = true;
    byId('focus-minimal').setAttribute('aria-pressed','false');
    room.classList.remove('minimal');
  }
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
});
function clearSleep() {
  clearInterval(countdown);
  sleepDeadline = 0;
  byId('sleep-timer').value = '0';
}
function tickSleep() {
  const remaining = sleepDeadline - Date.now();
  if (remaining <= 0) {
    clearSleep();
    audio.pause();
    byId('sleep-status').textContent = 'Playback paused by sleep timer.';
    return;
  }
  const minutes = Math.ceil(remaining/60000);
  const label = 'Pauses in ' + minutes + (minutes === 1 ? ' minute' : ' minutes');
  if (byId('sleep-status').textContent !== label) byId('sleep-status').textContent = label;
}
byId('sleep-timer').addEventListener('change',event => {
  const minutes = Number(event.target.value);
  clearSleep();
  byId('sleep-status').textContent = '';
  if (minutes) {
    event.target.value = minutes;
    sleepDeadline = Date.now() + minutes * 60000;
    tickSleep();
    countdown = setInterval(tickSleep,1000);
  }
});

const autoNext = byId('auto-next');
autoNext.addEventListener('click',() => {
  const enabled = autoNext.getAttribute('aria-pressed') !== 'true';
  autoNext.setAttribute('aria-pressed',String(enabled));
  autoNext.textContent = 'Auto-next: ' + (enabled ? 'on' : 'off');
});
function nextRecording(item,number) {
  if (number < item.count) return recordings[recordKey(item,number+1)] ? {item,number:number+1} : null;
  const next = catalog[catalog.indexOf(item)+1];
  return next && recordings[recordKey(next,1)] ? {item:next,number:1} : null;
}
function advanceChapter() {
  if (!active) return;
  if (active.number < active.item.count) return start(active.item, active.number + 1);
  const nextBook = catalog[catalog.indexOf(active.item) + 1];
  if (nextBook) return start(nextBook, 1);
}
audio.addEventListener('ended',() => {
  if (currentRecording()) {
    const key = recordKey(active.item,active.number);
    if (!journey.completed.includes(key)) journey.completed.push(key);
  }
  remember(true);
  if (autoNext.getAttribute('aria-pressed') === 'true') advanceChapter();
});

function motionDisabled() {
  return document.hidden || reducedMotion.matches || document.body.classList.contains('night') || document.body.classList.contains('paused') || document.body.classList.contains('motion-stop');
}
function setMode(attribute, cssClass, onText, offText) {
  document.querySelectorAll('['+attribute+']').forEach(button => button.addEventListener('click', () => {
    const enabled = document.body.classList.toggle(cssClass);
    document.querySelectorAll('['+attribute+']').forEach(control => {
      control.setAttribute('aria-pressed',String(enabled));
      control.textContent = enabled ? onText : offText;
    });
    syncVisual();
  }));
}
setMode('data-night','night','Night mode on','Night mode');
setMode('data-motion','motion-stop','Motion reduced','Reduce motion');
byId('motion').addEventListener('click',syncVisual);
const dust = hero.querySelector('.light-dust');
for (let index=0; index<24 && !motionPreference; index++) {
  const star = document.createElement('i');
  star.style.setProperty('--x',((index*47+11)%97)+'%');
  star.style.setProperty('--y',((index*29+6)%78)+'%');
  star.style.setProperty('--size',(1+index%3)+'px');
  star.style.setProperty('--period',(6+index%9)+'s');
  star.style.setProperty('--delay',(-index*.37)+'s');
  dust.append(star);
}
hero.addEventListener('pointermove',event => {
  if (motionDisabled() || motionPreference || event.pointerType !== 'mouse') return;
  const box = hero.getBoundingClientRect();
  const x = (event.clientX-box.left)/box.width;
  const y = (event.clientY-box.top)/box.height;
  hero.style.setProperty('--pan-x',((x-.5)*17)+'px');
  hero.style.setProperty('--pan-y',((y-.5)*12)+'px');
  hero.style.setProperty('--light-x',(30+x*35)+'%');
  hero.style.setProperty('--light-y',(12+y*26)+'%');
});
hero.addEventListener('pointerleave',() => {
  for (const key of ['--pan-x','--pan-y','--light-x','--light-y']) hero.style.removeProperty(key);
});

function useLiveAudio() {
  if (context || location.protocol === 'file:' || !window.AudioContext) return;
  const sourceUrl = new URL(audio.currentSrc || audio.src,location.href);
  if (sourceUrl.origin !== location.origin) return;
  try {
    context = new AudioContext();
    analyser = context.createAnalyser();
    analyser.fftSize = 512;
    samples = new Float32Array(analyser.fftSize);
    const input = context.createMediaElementSource(audio);
    input.connect(analyser);
    analyser.connect(context.destination);
    context.resume().catch(() => {});
  } catch {
    analyser = null;
  }
}
for (const button of [byId('start'),screenPlay,dockPlay,focusPlay,byId('play'),byId('resume-journey')]) {
  button.addEventListener('click',useLiveAudio,{capture:true});
}
let lastFrameAt = 0;
function sampleSignal(timestamp) {
  if (!motionDisabled() && !audio.paused && !audio.ended) {
    if (timestamp-lastFrameAt > 32) {
      lastFrameAt = timestamp;
      let level = currentRecording() ? 0 : demoAudio.levels[Math.floor(audio.currentTime*demoAudio.fps)]/100 || 0;
      if (analyser && context.state === 'running') {
        analyser.getFloatTimeDomainData(samples);
        const rms = Math.sqrt(samples.reduce((sum,value) => sum + value*value,0)/samples.length);
        level = Math.min(1,rms*5);
      }
      hero.style.setProperty('--signal',level.toFixed(3));
    }
    frame = requestAnimationFrame(sampleSignal);
  } else {
    frame = 0;
    hero.style.setProperty('--signal','0');
  }
}
function syncVisual() {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  if (!motionDisabled() && !audio.paused && !audio.ended) frame = requestAnimationFrame(sampleSignal);
  else hero.style.setProperty('--signal','0');
}
function replaceWaveBars(values = demoAudio.wave) {
  for (const wave of document.querySelectorAll('.wave-bars')) {
    for (const [index,bar] of [...wave.children].entries()) bar.style.setProperty('--level',(values?.[index] ?? 9)+'%');
  }
}
for (const [index,bar] of decorativeBars.entries()) bar.style.setProperty('--response',(.45 + ((index*7)%11)/14).toFixed(2));
replaceWaveBars();
audio.addEventListener('play',() => {
  if (context?.state === 'suspended') context.resume().catch(() => {});
  remember(true);
  syncVisual();
  syncFocus();
});
for (const event of ['pause','ended']) audio.addEventListener(event,() => {remember();syncVisual();syncFocus();});
audio.addEventListener('timeupdate',() => {remember();syncFocus();});
audio.addEventListener('seeked',() => { remember(); syncFocus(); });
document.addEventListener('visibilitychange',() => {
  document.body.classList.toggle('background-tab',document.hidden);
  syncVisual();
  if (document.hidden) remember();
  else if (sleepDeadline) tickSleep();
});
reducedMotion.addEventListener('change',syncVisual);


const publishedRegions = audioBibleConfig.regions.filter(row => typeof row.region === 'string' &&
  Number.isInteger(row.listeners) && row.listeners >= 20);
if (publishedRegions.length) {
  const community = byId('community');
  community.hidden = false;
  community.querySelector('p').textContent = 'Anonymous listening totals by region.';
  const list = document.createElement('ul');
  list.className = 'regional-list';
  for (const row of publishedRegions) {
    const item = document.createElement('li');
    item.textContent = row.region + ' · ' + row.listeners.toLocaleString('en-US') + ' listeners';
    list.append(item);
  }
  community.append(list);
}

// Keep content visible even before an observer callback or with JavaScript disabled.
if ('IntersectionObserver' in window && !motionPreference) {
  document.body.classList.add('reveal-ready');
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('is-shown');
      revealObserver.unobserve(entry.target);
    }
  },{threshold:.08});
  for (const section of document.querySelectorAll('main .section,main .mission')) {
    section.classList.add('reveal-section');
    revealObserver.observe(section);
  }
}
