/* Ikony konturowe Christian Culture (Czarek 2026-12-27): outline SVG, bez emoji i wypełnień. */
function ccOutlineIcon(name){
  var p={
    close:'<path d="M6 6l12 12M18 6L6 18"/>',
    pencil:'<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/>',
    chevL:'<path d="M14.5 5.5L8 12l6.5 6.5"/>',
    chevR:'<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
    expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    zoom:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8M11 8v6M8 11h6"/>'
  };
  return '<svg class="cc-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(p[name]||p.pencil)+'</svg>';
}
/* Organizer pełny ekran + gesty + notatki (Czarek 2026-12-27)
   UWAGA: nie deklarować tu `var pn` — app.js ma globalne `const pn`,
   a ponowna deklaracja zabijała cały skrypt na stronach dnia (SyntaxError),
   przez co po odświeżeniu tryb pełnoekranowy się nie uruchamiał. */
(function(){
  if(window.__ccFullInit) return; window.__ccFullInit=true;
  var pageNum=parseInt((document.body&&document.body.dataset.page)||'0',10)||0;
  var TOTAL=1010, cur=0, zoom=false, panX=0, panY=0, notesDirty=false;
  var basePrefix = pageNum ? '../' : '';
  var style=document.createElement('style');
  /* Premium edge-to-edge (Czarek 2026-12-27): strona wypełnia 100% szerokości
     ekranu bez czarnych pasów, chrome pływa nad stroną i znika sam,
     przyciski to idealne koła (nie jajka) z ikonami konturowymi. */
  style.textContent=
   '#ccFull{position:fixed;inset:0;z-index:99999;background:#fdfcf9;display:none;width:100dvw;height:100dvh;height:100svh;overflow:hidden}'
  +'#ccFull.open{display:block}'
  +'#ccFullStage{position:absolute;inset:0;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;background:#fdfcf9;perspective:1800px;perspective-origin:50% 50%}'
  +'#ccFullStage::before{content:"";position:absolute;left:0;top:0;bottom:0;width:18px;z-index:2;pointer-events:none;background:linear-gradient(to right,rgba(70,45,15,.20),rgba(70,45,15,0))}'
  +'#ccFullUnder,#ccFullLeaf{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}'
  +'#ccFullUnder{z-index:0}'
  +'#ccFullLeaf{z-index:1;transform-origin:0% 50%;transform-style:preserve-3d;backface-visibility:hidden;-webkit-backface-visibility:hidden;will-change:transform}'
  +'#ccFull.cc-flipping #ccFullLeaf{overflow:hidden;border-radius:2px 12px 12px 2px;box-shadow:0 18px 50px rgba(40,25,5,.35)}'
  +'#ccFullUnder img,#ccFullImg{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;object-position:center;pointer-events:none}'
  +'#ccFullImg{will-change:transform}'
  +'#ccFullShade{position:absolute;inset:0;opacity:0;pointer-events:none;background:linear-gradient(to right,rgba(70,45,15,.42),rgba(255,255,255,.14) 24%,rgba(255,255,255,0) 55%,rgba(70,45,15,.34))}'
  +'#ccFullUnderShade{position:absolute;top:0;bottom:0;width:24%;opacity:0;pointer-events:none;background:linear-gradient(to right,rgba(45,28,5,.55),rgba(45,28,5,0))}'
  +'#ccFull.cc-flipping .cc-dots-overlay{opacity:0!important;pointer-events:none!important}'
  +'#ccFull.cc-flipping #ccFullNav{opacity:0!important;pointer-events:none!important}'
  +'#ccFullBar{position:absolute;top:0;left:0;right:0;z-index:10;display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 14px 22px;color:#fff;background:linear-gradient(to bottom,rgba(10,10,10,.55),rgba(10,10,10,0));font:600 14px system-ui,sans-serif;pointer-events:none;transition:opacity .35s ease,transform .35s ease}'
  +'#ccFullBar button{pointer-events:auto}'
  +'.cc-ico{width:22px;height:22px;flex:none}button .cc-ico{margin-right:.35em}#ccFullClose .cc-ico,#ccFullPrev .cc-ico,#ccFullNext .cc-ico,#ccFullZoom .cc-ico{margin-right:0}'
  +'#ccFullBar .t{flex:1;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 8px rgba(0,0,0,.65);letter-spacing:.02em}'
  +'#ccFullClose,#ccFullZoom,#ccFullNav button{width:48px;height:48px;min-width:48px;min-height:48px;aspect-ratio:1/1;border-radius:50%;padding:0;display:grid;place-items:center;background:rgba(18,18,18,.62);color:#fff;border:1px solid rgba(255,255,255,.45);box-shadow:0 4px 18px rgba(0,0,0,.28);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);cursor:pointer;flex:none}'
  +'#ccFullBar #ccFullNotesBtn{height:48px;border-radius:999px;padding:0 18px;display:inline-flex;align-items:center;font-size:15px;font-weight:800;background:#f57c00;color:#141414;border:0;box-shadow:0 4px 18px rgba(0,0,0,.28);white-space:nowrap;cursor:pointer;flex:none}'
  +'#ccFullNav{position:absolute;top:50%;transform:translateY(-50%);left:0;right:0;z-index:10;display:flex;justify-content:space-between;padding:0 10px;pointer-events:none;transition:opacity .35s ease}'
  +'#ccFullNav button{pointer-events:auto;opacity:.92}'
  +'#ccFullHint{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));z-index:10;max-width:calc(100vw - 32px);color:#fff;text-align:center;padding:9px 16px;border-radius:999px;font:500 13px system-ui,sans-serif;background:rgba(18,18,18,.62);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);pointer-events:none;transition:opacity .35s ease;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  +'#ccFull.chrome-hidden #ccFullBar,#ccFull.chrome-hidden #ccFullNav,#ccFull.chrome-hidden #ccFullHint{opacity:0;pointer-events:none}'
  +'#ccFull.chrome-hidden #ccFullBar button,#ccFull.chrome-hidden #ccFullNav button{pointer-events:none}'
  +'#ccFullNotes{position:absolute;left:0;right:0;bottom:0;z-index:11;display:none;background:#171717;color:#f5f0e8;padding:12px 14px calc(12px + env(safe-area-inset-bottom));border-top:2px solid #f57c00;font-family:system-ui,sans-serif;box-shadow:0 -12px 40px rgba(0,0,0,.35)}'
  +'#ccFullNotes.open{display:block}'
  +'#ccFullNotes label{display:block;font-weight:900;margin-bottom:8px}'
  +'#ccFullNotes textarea{width:100%;box-sizing:border-box;height:26dvh;min-height:120px;border-radius:14px;border:1px solid #555;background:#fff;color:#141414;padding:12px;font:16px/1.5 system-ui,sans-serif;resize:vertical}'
  +'#ccFullNotesRow{display:flex;align-items:center;gap:10px;margin-top:8px}'
  +'#ccFullSaved{flex:1;color:#ffd9b3;font-size:13px}'
  +'#ccFullNotesRow button{background:#f57c00;color:#141414;border:0;border-radius:999px;padding:11px 18px;font-weight:900;cursor:pointer}'
  +'#ccFullNotesRow button.ghost{background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.35)}'
  +'#ccNavFull{color:#ffb25e}#ccNavFull .cc-nav-icon{width:27px;height:27px;display:block}'
  +'@media (hover:hover) and (pointer:fine){#ccFullNav{padding:0 22px}#ccFullNav button{width:56px;height:56px;min-width:56px;min-height:56px}#ccFullNav button:hover,#ccFullClose:hover,#ccFullZoom:hover{background:rgba(245,124,0,.92);color:#141414;border-color:rgba(255,255,255,.8)}#ccFullNav button:active{transform:scale(.96)}}'
  +'@media (prefers-reduced-motion:reduce){#ccFullImg,#ccFullBar,#ccFullNav,#ccFullHint{transition:none!important}}';
  document.head.appendChild(style);

  /* Czyszczenie technicznych napisów na stronie głównej (Czarek 2026-12-27) */
  function ccCleanLabels(){
    document.querySelectorAll('header a').forEach(function(a){if(/Spis\s+1010/i.test(a.textContent))a.remove();});
    document.querySelectorAll('#list a, summary').forEach(function(el){
      el.textContent=el.textContent.replace(/^Strona \d+\s*—\s*/,'').replace(/\s*\((lewa|prawa)\)/gi,'').replace(/\s*—\s*(lewa|prawa)\s*$/i,'').replace(/\s*\(1010\)/g,'').replace(/\s*—\s*rozwiń spis/i,'');
    });
  }
  ccCleanLabels();document.addEventListener('DOMContentLoaded',ccCleanLabels);setTimeout(ccCleanLabels,300);
  var box=document.createElement('div');
  box.id='ccFull'; box.setAttribute('role','dialog'); box.setAttribute('aria-label','Organizer — widok pełnoekranowy');
  box.innerHTML='<div id="ccFullBar"><button type="button" id="ccFullClose" aria-label="Zamknij pełny ekran">'+ccOutlineIcon('close')+'</button>'
    +'<div class="t" id="ccFullTitle">Organizer Bliżej Boga 2027</div>'
    +'<button type="button" id="ccFullNotesBtn" aria-expanded="false">'+ccOutlineIcon('pencil')+' Notatki</button>'
    +'<button type="button" id="ccFullZoom" aria-label="Powiększ lub pomniejsz">'+ccOutlineIcon('zoom')+'</button></div>'
    +'<div id="ccFullStage"><div id="ccFullUnder"><img id="ccFullUnderImg" alt="" aria-hidden="true"><div id="ccFullUnderShade"></div></div>'
    +'<div id="ccFullLeaf"><img id="ccFullImg" alt="Strona Organizera"><div id="ccFullShade"></div></div>'
    +'<div id="ccFullNav"><button type="button" id="ccFullPrev" aria-label="Poprzednia strona">'+ccOutlineIcon('chevL')+'</button>'
    +'<button type="button" id="ccFullNext" aria-label="Następna strona">'+ccOutlineIcon('chevR')+'</button></div></div>'
    +'<section id="ccFullNotes" aria-label="Moje sprawy do tej strony">'
    +'<label for="ccFullNotesText" id="ccFullNotesLabel">Moje sprawy</label>'
    +'<textarea id="ccFullNotesText" placeholder="Wpisz swoje sprawy do tej strony — zapisują się automatycznie na tym urządzeniu."></textarea>'
    +'<div id="ccFullNotesRow"><span id="ccFullSaved" role="status">Notatki zapisują się automatycznie na tym urządzeniu.</span>'
    +'<button type="button" id="ccFullNotesSave">Zapisz</button>'
    +'<button type="button" id="ccFullNotesHide" class="ghost">Schowaj</button></div></section>'
    +'<div id="ccFullHint">Przesuń palcem jak kartkę książki • Notatki — pisz i zapisuj swoje sprawy</div>';
  document.body.appendChild(box);
  var img=box.querySelector('#ccFullImg'), title=box.querySelector('#ccFullTitle'), stage=box.querySelector('#ccFullStage');
  var leaf=box.querySelector('#ccFullLeaf'), under=box.querySelector('#ccFullUnder'),
      underImg=box.querySelector('#ccFullUnderImg'), shade=box.querySelector('#ccFullShade'),
      underShade=box.querySelector('#ccFullUnderShade');
  var flip=null, flipRaf=0;
  var reducedMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var notesPanel=box.querySelector('#ccFullNotes'), notesText=box.querySelector('#ccFullNotesText'),
      notesLabel=box.querySelector('#ccFullNotesLabel'), savedEl=box.querySelector('#ccFullSaved'),
      notesBtn=box.querySelector('#ccFullNotesBtn');
  var chromeTimer=null;
  var finePointer=window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  function showChrome(){box.classList.remove('chrome-hidden');clearTimeout(chromeTimer);
    if(finePointer) return; /* komputer: strzałki przewracania zawsze widoczne i klikalne */
    chromeTimer=setTimeout(function(){if(!notesPanel.classList.contains('open'))box.classList.add('chrome-hidden');},2600);}
  box.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'&&box.classList.contains('chrome-hidden'))showChrome();});
  stage.addEventListener('pointerdown',function(e){if(e.target===stage||e.target===img)showChrome();});
  if(finePointer){var hintEl=box.querySelector('#ccFullHint');
    if(hintEl)hintEl.textContent='Strzałki na ekranie lub klawiaturze zmieniają stronę • przeciągnij myszą jak kartkę książki';}
  function notesKey(n){return 'organizer2027-strona-'+n;}
  function saveNotes(){
    if(!cur) return;
    try{
      localStorage.setItem(notesKey(cur),notesText.value);
      notesDirty=false;
      savedEl.textContent='Zapisano na tym urządzeniu ✓ '+new Date().toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'});
      var under=document.getElementById('notes');
      if(under&&cur===pageNum){under.value=notesText.value;
        var s=document.getElementById('saved'); if(s)s.textContent='Zapisano na tym urządzeniu ✓';}
    }catch(e){ savedEl.textContent='Nie udało się zapisać na tym urządzeniu — skopiuj tekst w bezpieczne miejsce.'; }
  }
  function loadNotes(n){
    notesLabel.textContent='Moje sprawy';
    try{notesText.value=localStorage.getItem(notesKey(n))||'';}catch(e){notesText.value='';}
    notesDirty=false;
    savedEl.textContent=notesText.value?'Wczytano zapisane notatki tej strony. Zapis automatyczny włączony.':'Notatki zapisują się automatycznie na tym urządzeniu.';
  }
  notesText.addEventListener('input',function(){notesDirty=true;saveNotes();});
  box.querySelector('#ccFullNotesSave').addEventListener('click',saveNotes);
  function toggleNotes(open,focus){
    notesPanel.classList.toggle('open',open);
    notesBtn.setAttribute('aria-expanded',open?'true':'false');
    if(open&&focus) setTimeout(function(){notesText.focus();},60);
  }
  notesBtn.addEventListener('click',function(){toggleNotes(!notesPanel.classList.contains('open'),true);});
  box.querySelector('#ccFullNotesHide').addEventListener('click',function(){saveNotes();toggleNotes(false,false);});
  window.addEventListener('beforeunload',function(){if(notesDirty)saveNotes();});
  document.addEventListener('visibilitychange',function(){if(document.hidden&&notesDirty)saveNotes();});
  function loadImg(n,cb){
    if(window.PAGE_IMGS&&window.PAGE_IMGS[n]){cb(window.PAGE_IMGS[n]);return;}
    var s=document.createElement('script');
    s.src=basePrefix+'assets/data/strona-'+String(n).padStart(4,'0')+'.js';
    s.onload=function(){cb(window.PAGE_IMGS&&window.PAGE_IMGS[n]);};
    s.onerror=function(){cb(null);};
    document.head.appendChild(s);
  }
  /* --- Przewracanie kartki jak w książce (Czarek 2026-12-27) ---
     Kartka obraca się w 3D wokół grzbietu (lewa krawędź), palec prowadzi
     wolną krawędź, pod spodem odsłania się następna strona, a ruchomy cień
     i podświetlenie papieru idą za zagięciem. Przycisk/strzałka robią tę
     samą animację; przeciągnięcie można cofnąć, kartka wraca na miejsce. */
  function layoutPage(){
    var sw=stage.clientWidth||window.innerWidth, sh=stage.clientHeight||window.innerHeight;
    var ar=(img.naturalWidth&&img.naturalHeight)?img.naturalHeight/img.naturalWidth:1.4142;
    var w=sw, h=w*ar;
    if(h>sh){h=sh; w=h/ar;}
    [leaf,under].forEach(function(el){
      el.style.width=w+'px'; el.style.height=h+'px';
      el.style.left=((sw-w)/2)+'px'; el.style.top=((sh-h)/2)+'px';
    });
    return {w:w,h:h,left:(sw-w)/2,top:(sh-h)/2};
  }
  img.addEventListener('load',layoutPage);
  window.addEventListener('resize',layoutPage);
  window.addEventListener('orientationchange',function(){setTimeout(layoutPage,120);});
  function clamp01(v){return Math.max(0,Math.min(1,v));}
  function renderFlip(p,tilt){
    if(!flip) return;
    flip.p=p;
    var rect=layoutPage();
    var ang=(flip.dir>0?-Math.acos(clamp01(1-p)):-Math.acos(clamp01(p)))*180/Math.PI;
    var bend=Math.sin(p*Math.PI);
    leaf.style.transform='rotateY('+ang.toFixed(2)+'deg) rotateX('+((tilt||0)*bend).toFixed(2)+'deg) skewY('+(bend*(flip.dir>0?-0.7:0.7)).toFixed(2)+'deg)';
    shade.style.opacity=(bend*0.9).toFixed(3);
    var foldX=rect.left+rect.w*Math.cos(Math.abs(ang)*Math.PI/180);
    underShade.style.left=foldX+'px';
    underShade.style.opacity=(bend*0.6).toFixed(3);
    underImg.style.filter='brightness('+(0.88+0.12*p).toFixed(3)+')';
    under.style.transform='scale('+(0.994+0.006*p).toFixed(4)+')';
  }
  function clearFlip(){
    if(flipRaf) cancelAnimationFrame(flipRaf);
    flipRaf=0; flip=null;
    box.classList.remove('cc-flipping');
    leaf.style.transform=''; leaf.style.filter='';
    shade.style.opacity='0'; underShade.style.opacity='0';
    under.style.transform=''; underImg.style.filter=''; underImg.removeAttribute('src');
  }
  function startFlip(dir){
    if(flip||zoom) return false;
    var target=cur+dir;
    if(target<1||target>TOTAL) return false;
    flip={dir:dir,target:target,p:0,fromSrc:img.getAttribute('src')||'',animating:false};
    box.classList.add('cc-flipping');
    leaf.style.filter='drop-shadow('+(dir>0?-16:16)+'px 6px 22px rgba(45,28,5,.38))';
    if(dir>0){
      underImg.removeAttribute('src');
      loadImg(target,function(src){ if(flip&&flip.target===target&&src) underImg.src=src; });
    }else{
      underImg.src=flip.fromSrc;
      loadImg(target,function(src){ if(flip&&flip.target===target&&src) img.src=src; });
    }
    renderFlip(0,0);
    return true;
  }
  function finishFlip(commit){
    if(!flip) return;
    var target=flip.target, fromSrc=flip.fromSrc, dir=flip.dir;
    var readySrc=(dir>0&&underImg.getAttribute('src'))?underImg.getAttribute('src'):'';
    clearFlip();
    if(commit){ if(readySrc) img.src=readySrc; show(target); }
    else if(fromSrc) img.src=fromSrc;
    layoutPage();
  }
  function animateFlip(toP,commit,dur){
    if(!flip) return;
    flip.animating=true;
    var fromP=flip.p, t0=performance.now();
    dur=dur||520;
    function step(t){
      if(!flip) return;
      var k=clamp01((t-t0)/dur);
      var e=1-Math.pow(1-k,3); /* papier: szybki start, miękkie lądowanie */
      renderFlip(fromP+(toP-fromP)*e,0);
      if(k<1) flipRaf=requestAnimationFrame(step);
      else finishFlip(commit);
    }
    flipRaf=requestAnimationFrame(step);
  }
  function go(dir){
    var target=cur+dir;
    if(target<1||target>TOTAL) return;
    showChrome();
    if(reducedMotion||zoom||!startFlip(dir)){ show(target); return; }
    animateFlip(1,true,560);
  }
  function applyTransform(dx){
    img.style.transform='translate('+(panX+(dx||0))+'px,'+panY+'px) scale('+(zoom?2:1)+')';
  }
  function show(n){
    if(flip) clearFlip();
    if(cur&&notesDirty) saveNotes();
    cur=Math.max(1,Math.min(TOTAL,n)); zoom=false; panX=0; panY=0;
    box.dataset.page=String(cur); img.dataset.n=String(cur);
    try{document.dispatchEvent(new CustomEvent('cc-organizer-page',{detail:{page:cur}}));}catch(e){}
    var target=cur;
    title.textContent='Organizer Bliżej Boga 2027';
    img.alt='Organizer Bliżej Boga 2027';
    img.style.transition='none'; applyTransform(0);
    loadNotes(cur);
    layoutPage(); loadImg(cur,function(src){ if(src&&cur===target){img.src=src; layoutPage();} });
    [cur-1,cur+1].forEach(function(m){ if(m>=1&&m<=TOTAL) loadImg(m,function(){}); });
    try{localStorage.setItem('organizer2027-ostatnia-strona',String(cur));}catch(e){}
    try{sessionStorage.setItem('organizer2027-pelny-otwarty','1');
        sessionStorage.setItem('organizer2027-pelny-strona',String(cur));}catch(e){}
    try{ history.replaceState(null,'','#strona-'+cur); }catch(e){}
  }
  function loggedIn(){
    try{
      var keys=['lumina_current_user','lumina_current_user_profile','lumina_my_profile',
        'lumina_main_user_profile','lumina_current_user_data','lumina_user_profile','lumina_user_session'];
      for(var i=0;i<keys.length;i++){var v=localStorage.getItem(keys[i]);
        if(v&&v.length>2&&v!=='null'&&v!=='undefined') return true;}
      if(localStorage.getItem('lumina_current_user_slug')||localStorage.getItem('lumina_user_email')) return true;
      for(var j=0;j<localStorage.length;j++){var k=localStorage.key(j);
        if(k&&k.indexOf('firebase:authUser:')===0) return true;}
    }catch(e){}
    return false;
  }
  function openFull(n,native){
    if(!loggedIn()) return false;
    document.body.classList.remove('cc-locked');
    box.classList.add('open');showChrome(); document.body.style.overflow='hidden';
    show(n);
    if(native){ try{ if(box.requestFullscreen) box.requestFullscreen().catch(function(){}); }catch(e){} }
    return true;
  }
  function closeFull(){
    if(notesDirty) saveNotes();
    box.classList.remove('open'); document.body.style.overflow='';
    try{sessionStorage.removeItem('organizer2027-pelny-otwarty');}catch(e){}
    try{ if(document.fullscreenElement) document.exitFullscreen(); }catch(e){}
    try{ history.replaceState(null,'',location.pathname+location.search); }catch(e){}
  }
  box.querySelector('#ccFullClose').addEventListener('click',closeFull);
  [['#ccFullPrev',-1],['#ccFullNext',1]].forEach(function(pair){
    var btn=box.querySelector(pair[0]);
    btn.addEventListener('pointerdown',function(e){e.stopPropagation();showChrome();});
    btn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();go(pair[1]);});
  });
  box.querySelector('#ccFullZoom').addEventListener('click',function(){zoom=!zoom;panX=0;panY=0;img.style.transition='transform .25s';applyTransform(0);});
  document.addEventListener('keydown',function(e){
    if(!box.classList.contains('open')) return;
    var t=e.target;
    if(t&&(t.tagName==='TEXTAREA'||t.tagName==='INPUT'||t.isContentEditable)){
      if(e.key==='Escape'){saveNotes();toggleNotes(false,false);t.blur();}
      return;
    }
    if(e.key==='Escape') closeFull();
    else if(e.key==='ArrowRight') go(1);
    else if(e.key==='ArrowLeft') go(-1);
  });
  var startX=0,startY=0,dx=0,dy=0,dragging=false,lastTap=0,lastMoveX=0,lastMoveT=0,velX=0,dragStartT=0;
  stage.addEventListener('pointerdown',function(e){
    if(e.target.closest&&e.target.closest('button,a,.cc-dot,#ccFullNav')) return;
    if(flip&&flip.animating) return;
    dragging=true; startX=e.clientX; startY=e.clientY; dx=0; dy=0;
    lastMoveX=e.clientX; lastMoveT=performance.now(); dragStartT=lastMoveT; velX=0;
    img.style.transition='none';
    try{stage.setPointerCapture(e.pointerId);}catch(err){}
  });
  stage.addEventListener('pointermove',function(e){
    if(!dragging) return;
    dx=e.clientX-startX; dy=e.clientY-startY;
    var nowM=performance.now();
    if(nowM-lastMoveT>=8) velX=0.6*velX+0.4*((e.clientX-lastMoveX)/(nowM-lastMoveT));
    lastMoveX=e.clientX; lastMoveT=nowM;
    if(zoom){ img.style.transform='translate('+(panX+dx)+'px,'+(panY+dy)+'px) scale(2)'; }
    else if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>8){
      var dir=dx<0?1:-1;
      if(!flip) startFlip(dir);
      if(flip&&flip.dir===dir){
        var w=stage.clientWidth||window.innerWidth;
        var tilt=Math.max(-5,Math.min(5,dy/(stage.clientHeight||window.innerHeight)*10));
        renderFlip(clamp01(Math.abs(dx)/(w*0.85)),tilt);
      }
    }
  });
  function endDrag(){
    if(!dragging) return; dragging=false;
    var now=Date.now();
    if(Math.abs(dx)<10&&Math.abs(dy)<10){
      if(now-lastTap<350){ zoom=!zoom; panX=0; panY=0; img.style.transition='transform .25s'; applyTransform(0); lastTap=0; return; }
      lastTap=now; return;
    }
    if(zoom){ panX+=dx; panY+=dy; return; }
    if(flip){
      var flick=performance.now()-dragStartT>70&&(flip.dir>0?velX<-0.45:velX>0.45);
      var commit=flip.p>0.22||flick;
      var dist=commit?1-flip.p:flip.p;
      animateFlip(commit?1:0,commit,180+420*dist);
      return;
    }
    applyTransform(0);
  }
  stage.addEventListener('pointerup',endDrag);
  stage.addEventListener('pointercancel',endDrag);
  document.addEventListener('click',function(e){
    if(box.classList.contains('open')) return;
    var a=e.target.closest?e.target.closest('a[href]'):null;
    if(a){
      var href=a.getAttribute('href')||'';
      var m=href.match(/strona-(\d{1,4})/);
      if(m && !/lumina-login/.test(href)){
        if(openFull(parseInt(m[1],10),true)) e.preventDefault(); return;
      }
    }
    var im=e.target.closest?e.target.closest('#pageimg,#spread img,.pageimg'):null;
    if(im){
      var n=parseInt((im.dataset&&im.dataset.n)||pageNum||'0',10);
      if(n&&openFull(n,true)) e.preventDefault();
    }
  });
  /* Pełny ekran jako ikona w dolnej belce (Czarek 2026-12-27) — bez pływającej pastylki */
  var launch=document.getElementById('ccNavFull');
  if(!launch){
    launch=document.createElement('button'); launch.type='button'; launch.id='ccNavFull';
    launch.innerHTML='<svg class="cc-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
    var nav0=document.querySelector('.cc-appnav');
    if(nav0){ var pb=nav0.querySelector('#ccNavPanel'); if(pb)nav0.insertBefore(launch,pb); else nav0.appendChild(launch);
      nav0.style.gridTemplateColumns='repeat('+nav0.children.length+',1fr)'; }
  }
  launch.setAttribute('aria-label','Pełny ekran i notatki'); launch.title='Pełny ekran';
  function refreshLaunch(){}
  launch.addEventListener('click',function(){
    if(!loggedIn()){ location.href='/lumina-login.html?redirect='+encodeURIComponent(location.pathname+location.search); return; }
    var last=0; try{last=parseInt(localStorage.getItem('organizer2027-ostatnia-strona')||'0',10);}catch(e){}
    openFull(pageNum||last||1,true);
  });
  new MutationObserver(refreshLaunch).observe(box,{attributes:true,attributeFilter:['class']});
  refreshLaunch();
  var launchTimer=setInterval(refreshLaunch,1000);
  setTimeout(function(){clearInterval(launchTimer);refreshLaunch();},15000);
  /* Po odświeżeniu: wróć do otwartego pełnego ekranu (nakładka 100dvh;
     natywny fullscreen wymaga gestu, więc ponowne wejście robi przycisk).
     Kilka prób, bo logowanie Lumina może przywracać sesję z opóźnieniem. */
  function autoOpen(){
    if(box.classList.contains('open')) return true;
    var hm=location.hash.match(/strona-(\d{1,4})/);
    var want=0;
    try{
      if(hm) want=parseInt(hm[1],10);
      else if(new URLSearchParams(location.search).get('pelny')==='1') want=pageNum;
      else if(sessionStorage.getItem('organizer2027-pelny-otwarty')==='1')
        want=parseInt(sessionStorage.getItem('organizer2027-pelny-strona')||'0',10)||pageNum;
    }catch(e){}
    if(want) return openFull(want,false);
    return false;
  }
  [0,300,1000,2500,5000].forEach(function(ms){setTimeout(function(){autoOpen();refreshLaunch();},ms);});
  window.addEventListener('storage',function(e){
    if(e&&e.key&&cur&&e.key===notesKey(cur)&&!notesDirty&&document.activeElement!==notesText){
      notesText.value=e.newValue||'';
    }
    autoOpen();refreshLaunch();
  });
  window.ccOrganizerFull=function(n){return openFull(n,true);};
})();
