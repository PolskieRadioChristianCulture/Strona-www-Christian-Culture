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
  +'#ccFullStage{position:absolute;inset:0;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;background:#fdfcf9}'
  +'#ccFullImg{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:center;will-change:transform;pointer-events:none}'
  +'#ccFullBar{position:absolute;top:0;left:0;right:0;z-index:3;display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 14px 22px;color:#fff;background:linear-gradient(to bottom,rgba(10,10,10,.55),rgba(10,10,10,0));font:600 14px system-ui,sans-serif;pointer-events:none;transition:opacity .35s ease,transform .35s ease}'
  +'#ccFullBar button{pointer-events:auto}'
  +'.cc-ico{width:22px;height:22px;flex:none}button .cc-ico{margin-right:.35em}#ccFullClose .cc-ico,#ccFullPrev .cc-ico,#ccFullNext .cc-ico,#ccFullZoom .cc-ico{margin-right:0}'
  +'#ccFullBar .t{flex:1;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 8px rgba(0,0,0,.65);letter-spacing:.02em}'
  +'#ccFullClose,#ccFullZoom,#ccFullNav button{width:48px;height:48px;min-width:48px;min-height:48px;aspect-ratio:1/1;border-radius:50%;padding:0;display:grid;place-items:center;background:rgba(18,18,18,.62);color:#fff;border:1px solid rgba(255,255,255,.45);box-shadow:0 4px 18px rgba(0,0,0,.28);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);cursor:pointer;flex:none}'
  +'#ccFullBar #ccFullNotesBtn{height:48px;border-radius:999px;padding:0 18px;display:inline-flex;align-items:center;font-size:15px;font-weight:800;background:#f57c00;color:#141414;border:0;box-shadow:0 4px 18px rgba(0,0,0,.28);white-space:nowrap;cursor:pointer;flex:none}'
  +'#ccFullNav{position:absolute;top:50%;transform:translateY(-50%);left:0;right:0;z-index:3;display:flex;justify-content:space-between;padding:0 10px;pointer-events:none;transition:opacity .35s ease}'
  +'#ccFullNav button{pointer-events:auto;opacity:.92}'
  +'#ccFullHint{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));z-index:3;max-width:calc(100vw - 32px);color:#fff;text-align:center;padding:9px 16px;border-radius:999px;font:500 13px system-ui,sans-serif;background:rgba(18,18,18,.62);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);pointer-events:none;transition:opacity .35s ease;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  +'#ccFull.chrome-hidden #ccFullBar,#ccFull.chrome-hidden #ccFullNav,#ccFull.chrome-hidden #ccFullHint{opacity:0;pointer-events:none}'
  +'#ccFull.chrome-hidden #ccFullBar button,#ccFull.chrome-hidden #ccFullNav button{pointer-events:none}'
  +'#ccFullNotes{position:absolute;left:0;right:0;bottom:0;z-index:4;display:none;background:#171717;color:#f5f0e8;padding:12px 14px calc(12px + env(safe-area-inset-bottom));border-top:2px solid #f57c00;font-family:system-ui,sans-serif;box-shadow:0 -12px 40px rgba(0,0,0,.35)}'
  +'#ccFullNotes.open{display:block}'
  +'#ccFullNotes label{display:block;font-weight:900;margin-bottom:8px}'
  +'#ccFullNotes textarea{width:100%;box-sizing:border-box;height:26dvh;min-height:120px;border-radius:14px;border:1px solid #555;background:#fff;color:#141414;padding:12px;font:16px/1.5 system-ui,sans-serif;resize:vertical}'
  +'#ccFullNotesRow{display:flex;align-items:center;gap:10px;margin-top:8px}'
  +'#ccFullSaved{flex:1;color:#ffd9b3;font-size:13px}'
  +'#ccFullNotesRow button{background:#f57c00;color:#141414;border:0;border-radius:999px;padding:11px 18px;font-weight:900;cursor:pointer}'
  +'#ccFullNotesRow button.ghost{background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.35)}'
  +'#ccFullLaunch{position:fixed;left:16px;bottom:150px;z-index:9998;background:#f57c00;color:#141414;border:0;border-radius:999px;padding:13px 18px;font:900 15px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.55);cursor:pointer}'
  +'@media (prefers-reduced-motion:reduce){#ccFullImg,#ccFullBar,#ccFullNav,#ccFullHint{transition:none!important}}';
  document.head.appendChild(style);

  /* Czyszczenie technicznych napisów na stronie głównej (Czarek 2026-12-27) */
  function ccCleanLabels(){
    document.querySelectorAll('header a').forEach(function(a){if(/Spis\s+1010/i.test(a.textContent))a.remove();});
    document.querySelectorAll('#list a, summary').forEach(function(el){
      el.textContent=el.textContent.replace(/^Strona \d+\s*—\s*/,'').replace(/\s*\((lewa|prawa)\)/gi,'').replace(/\s*\(1010\)/g,'').replace(/\s*—\s*rozwiń spis/i,'');
    });
  }
  ccCleanLabels();document.addEventListener('DOMContentLoaded',ccCleanLabels);setTimeout(ccCleanLabels,300);
  var box=document.createElement('div');
  box.id='ccFull'; box.setAttribute('role','dialog'); box.setAttribute('aria-label','Organizer — widok pełnoekranowy');
  box.innerHTML='<div id="ccFullBar"><button type="button" id="ccFullClose" aria-label="Zamknij pełny ekran">'+ccOutlineIcon('close')+'</button>'
    +'<div class="t" id="ccFullTitle">Organizer Bliżej Boga 2027</div>'
    +'<button type="button" id="ccFullNotesBtn" aria-expanded="false">'+ccOutlineIcon('pencil')+' Notatki</button>'
    +'<button type="button" id="ccFullZoom" aria-label="Powiększ lub pomniejsz">'+ccOutlineIcon('zoom')+'</button></div>'
    +'<div id="ccFullStage"><img id="ccFullImg" alt="Strona Organizera">'
    +'<div id="ccFullNav"><button type="button" id="ccFullPrev" aria-label="Poprzednia strona">'+ccOutlineIcon('chevL')+'</button>'
    +'<button type="button" id="ccFullNext" aria-label="Następna strona">'+ccOutlineIcon('chevR')+'</button></div></div>'
    +'<section id="ccFullNotes" aria-label="Moje sprawy do tej strony">'
    +'<label for="ccFullNotesText" id="ccFullNotesLabel">Moje sprawy</label>'
    +'<textarea id="ccFullNotesText" placeholder="Wpisz swoje sprawy do tej strony — zapisują się automatycznie na tym urządzeniu."></textarea>'
    +'<div id="ccFullNotesRow"><span id="ccFullSaved" role="status">Notatki zapisują się automatycznie na tym urządzeniu.</span>'
    +'<button type="button" id="ccFullNotesSave">Zapisz</button>'
    +'<button type="button" id="ccFullNotesHide" class="ghost">Schowaj</button></div></section>'
    +'<div id="ccFullHint">Przesuń palcem w lewo / w prawo, aby zmieniać stronę • Notatki — pisz i zapisuj swoje sprawy</div>';
  document.body.appendChild(box);
  var img=box.querySelector('#ccFullImg'), title=box.querySelector('#ccFullTitle'), stage=box.querySelector('#ccFullStage');
  var notesPanel=box.querySelector('#ccFullNotes'), notesText=box.querySelector('#ccFullNotesText'),
      notesLabel=box.querySelector('#ccFullNotesLabel'), savedEl=box.querySelector('#ccFullSaved'),
      notesBtn=box.querySelector('#ccFullNotesBtn');
  var chromeTimer=null;
  function showChrome(){box.classList.remove('chrome-hidden');clearTimeout(chromeTimer);
    chromeTimer=setTimeout(function(){if(!notesPanel.classList.contains('open'))box.classList.add('chrome-hidden');},2600);}
  stage.addEventListener('pointerdown',function(e){if(e.target===stage||e.target===img)showChrome();});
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
  function applyTransform(dx){
    img.style.transform='translate('+(panX+(dx||0))+'px,'+panY+'px) scale('+(zoom?2:1)+')';
  }
  function show(n){
    if(cur&&notesDirty) saveNotes();
    cur=Math.max(1,Math.min(TOTAL,n)); zoom=false; panX=0; panY=0;
    var target=cur;
    title.textContent='Organizer Bliżej Boga 2027';
    img.alt='Organizer Bliżej Boga 2027';
    img.style.transition='none'; applyTransform(0);
    loadNotes(cur);
    loadImg(cur,function(src){ if(src&&cur===target) img.src=src; });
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
  box.querySelector('#ccFullPrev').addEventListener('click',function(){show(cur-1);});
  box.querySelector('#ccFullNext').addEventListener('click',function(){show(cur+1);});
  box.querySelector('#ccFullZoom').addEventListener('click',function(){zoom=!zoom;panX=0;panY=0;img.style.transition='transform .25s';applyTransform(0);});
  document.addEventListener('keydown',function(e){
    if(!box.classList.contains('open')) return;
    var t=e.target;
    if(t&&(t.tagName==='TEXTAREA'||t.tagName==='INPUT'||t.isContentEditable)){
      if(e.key==='Escape'){saveNotes();toggleNotes(false,false);t.blur();}
      return;
    }
    if(e.key==='Escape') closeFull();
    else if(e.key==='ArrowRight') show(cur+1);
    else if(e.key==='ArrowLeft') show(cur-1);
  });
  var startX=0,startY=0,dx=0,dy=0,dragging=false,lastTap=0;
  stage.addEventListener('pointerdown',function(e){
    dragging=true; startX=e.clientX; startY=e.clientY; dx=0; dy=0;
    img.style.transition='none';
    try{stage.setPointerCapture(e.pointerId);}catch(err){}
  });
  stage.addEventListener('pointermove',function(e){
    if(!dragging) return;
    dx=e.clientX-startX; dy=e.clientY-startY;
    if(zoom){ img.style.transform='translate('+(panX+dx)+'px,'+(panY+dy)+'px) scale(2)'; }
    else if(Math.abs(dx)>Math.abs(dy)) applyTransform(dx);
  });
  function endDrag(){
    if(!dragging) return; dragging=false;
    var now=Date.now();
    if(Math.abs(dx)<10&&Math.abs(dy)<10){
      if(now-lastTap<350){ zoom=!zoom; panX=0; panY=0; img.style.transition='transform .25s'; applyTransform(0); lastTap=0; return; }
      lastTap=now; return;
    }
    if(zoom){ panX+=dx; panY+=dy; return; }
    img.style.transition='transform .25s';
    if(dx<=-50) show(cur+1);
    else if(dx>=50) show(cur-1);
    else applyTransform(0);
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
  var launch=document.createElement('button');
  launch.type='button'; launch.id='ccFullLaunch';
  launch.innerHTML=ccOutlineIcon('expand')+' Pełny ekran • Notatki';
  launch.setAttribute('aria-label','Otwórz Organizer na pełny ekran z notatkami');
  launch.style.display='none';
  document.body.appendChild(launch);
  function refreshLaunch(){ launch.style.display=(loggedIn()&&!box.classList.contains('open'))?'':'none'; }
  launch.addEventListener('click',function(){
    var last=0; try{last=parseInt(localStorage.getItem('organizer2027-ostatnia-strona')||'0',10);}catch(e){}
    openFull(pageNum||last||1,true); refreshLaunch();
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
  window.addEventListener('storage',function(){autoOpen();refreshLaunch();});
  window.ccOrganizerFull=function(n){return openFull(n,true);};
})();
