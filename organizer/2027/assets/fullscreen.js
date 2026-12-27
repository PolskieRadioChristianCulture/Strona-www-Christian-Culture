/* Organizer pełny ekran + gesty (Czarek 2026-12-27) */
var pn=(typeof pn!=='undefined')?pn:parseInt((document.body&&document.body.dataset.page)||'0',10);
/* ===== Pełnoekranowy podgląd strony + gesty prawo/lewo (Czarek 2026-12-27) =====
   Klik w dzień / dowolną stronę Organizera otwiera ją na pełny ekran.
   Przesunięcie palcem w lewo = następna strona, w prawo = poprzednia.
   Strzałki klawiatury, przyciski ‹ ›, dwuklik = powiększenie, Esc = zamknij. */
(function(){
  if(window.__ccFullInit) return; window.__ccFullInit=true;
  var TOTAL=1010, cur=0, zoom=false, panX=0, panY=0;
  var basePrefix = pn ? '../' : '';
  var style=document.createElement('style');
  style.textContent=
   '#ccFull{position:fixed;inset:0;z-index:99999;background:#000;display:none;flex-direction:column;height:100dvh}'
  +'#ccFull.open{display:flex}'
  +'#ccFullBar{display:flex;align-items:center;gap:10px;padding:10px 14px;color:#fff;background:rgba(0,0,0,.85);font:600 15px system-ui,sans-serif}'
  +'#ccFullBar .t{flex:1;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  +'#ccFullBar button,#ccFullNav button{background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:999px;min-width:44px;height:44px;font-size:20px;cursor:pointer}'
  +'#ccFullStage{flex:1;position:relative;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}'
  +'#ccFullImg{position:absolute;inset:0;margin:auto;max-width:100%;max-height:100%;object-fit:contain;will-change:transform;pointer-events:none}'
  +'#ccFullNav{position:absolute;top:50%;transform:translateY(-50%);left:0;right:0;display:flex;justify-content:space-between;padding:0 8px;pointer-events:none}'
  +'#ccFullNav button{pointer-events:auto;width:52px;height:52px;font-size:28px;opacity:.85}'
  +'#ccFullHint{color:#ffd9b3;text-align:center;padding:8px;font:500 13px system-ui,sans-serif;background:rgba(0,0,0,.85)}'
  +'@media (prefers-reduced-motion:reduce){#ccFullImg{transition:none!important}}';
  document.head.appendChild(style);
  var box=document.createElement('div');
  box.id='ccFull'; box.setAttribute('role','dialog'); box.setAttribute('aria-label','Organizer — widok pełnoekranowy');
  box.innerHTML='<div id="ccFullBar"><button type="button" id="ccFullClose" aria-label="Zamknij pełny ekran">✕</button>'
    +'<div class="t" id="ccFullTitle">Organizer Bliżej Boga 2027</div>'
    +'<button type="button" id="ccFullZoom" aria-label="Powiększ lub pomniejsz">＋</button></div>'
    +'<div id="ccFullStage"><img id="ccFullImg" alt="Strona Organizera">'
    +'<div id="ccFullNav"><button type="button" id="ccFullPrev" aria-label="Poprzednia strona">‹</button>'
    +'<button type="button" id="ccFullNext" aria-label="Następna strona">›</button></div></div>'
    +'<div id="ccFullHint">Przesuń palcem w lewo / w prawo, aby zmieniać stronę • dwuklik powiększa</div>';
  document.body.appendChild(box);
  var img=box.querySelector('#ccFullImg'), title=box.querySelector('#ccFullTitle'), stage=box.querySelector('#ccFullStage');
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
    cur=Math.max(1,Math.min(TOTAL,n)); zoom=false; panX=0; panY=0;
    title.textContent='Strona '+cur+' z '+TOTAL;
    img.alt='Strona '+cur+' Organizera Bliżej Boga 2027';
    img.style.transition='none'; applyTransform(0);
    loadImg(cur,function(src){ if(src&&cur===n) img.src=src; });
    [cur-1,cur+1].forEach(function(m){ if(m>=1&&m<=TOTAL) loadImg(m,function(){}); });
    try{ history.replaceState(null,'','#strona-'+cur); }catch(e){}
  }
  function loggedIn(){
    try{var keys=['lumina_current_user','lumina_current_user_profile','lumina_my_profile','lumina_user_session'];
      for(var i=0;i<keys.length;i++){var v=localStorage.getItem(keys[i]); if(v&&v.length>2&&v!=='null'&&v!=='undefined') return true;}
      return !!(localStorage.getItem('lumina_current_user_slug')||localStorage.getItem('lumina_user_email'));
    }catch(e){return false;}
  }
  function openFull(n){
    if(document.body.classList.contains('cc-locked')||!loggedIn()) return false;
    box.classList.add('open'); document.body.style.overflow='hidden';
    show(n);
    var el=box;
    try{ if(el.requestFullscreen) el.requestFullscreen().catch(function(){}); }catch(e){}
    return true;
  }
  function closeFull(){
    box.classList.remove('open'); document.body.style.overflow='';
    try{ if(document.fullscreenElement) document.exitFullscreen(); }catch(e){}
    try{ history.replaceState(null,'',location.pathname+location.search); }catch(e){}
  }
  box.querySelector('#ccFullClose').addEventListener('click',closeFull);
  box.querySelector('#ccFullPrev').addEventListener('click',function(){show(cur-1);});
  box.querySelector('#ccFullNext').addEventListener('click',function(){show(cur+1);});
  box.querySelector('#ccFullZoom').addEventListener('click',function(){zoom=!zoom;panX=0;panY=0;img.style.transition='transform .25s';applyTransform(0);});
  document.addEventListener('keydown',function(e){
    if(!box.classList.contains('open')) return;
    if(e.key==='Escape') closeFull();
    else if(e.key==='ArrowRight') show(cur+1);
    else if(e.key==='ArrowLeft') show(cur-1);
  });
  /* Gesty: przeciąganie za palcem, próg 50 px */
  var startX=0,startY=0,dx=0,dy=0,dragging=false,lastTap=0;
  stage.addEventListener('pointerdown',function(e){
    dragging=true; startX=e.clientX; startY=e.clientY; dx=0; dy=0;
    img.style.transition='none';
    try{stage.setPointerCapture(e.pointerId);}catch(err){}
  });
  stage.addEventListener('pointermove',function(e){
    if(!dragging) return;
    dx=e.clientX-startX; dy=e.clientY-startY;
    if(zoom){ applyTransform(0); img.style.transform='translate('+(panX+dx)+'px,'+(panY+dy)+'px) scale(2)'; }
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
  /* Klik w dzień / dowolną stronę (kalendarz, spis, okładki, nawigacja) */
  document.addEventListener('click',function(e){
    if(box.classList.contains('open')) return;
    var a=e.target.closest?e.target.closest('a[href]'):null;
    if(a){
      var href=a.getAttribute('href')||'';
      var m=href.match(/strona-(\d{1,4})/);
      if(m && !/lumina-login/.test(href)){
        if(openFull(parseInt(m[1],10))) e.preventDefault(); return;
      }
    }
    var im=e.target.closest?e.target.closest('#pageimg,#spread img,.pageimg'):null;
    if(im){
      var n=parseInt(im.dataset&&im.dataset.n||pn||'0',10);
      if(n&&openFull(n)) e.preventDefault();
    }
  });
  /* Wejście z linku #strona-N lub ?pelny=1 */
  var hm=location.hash.match(/strona-(\d{1,4})/);
  if(hm) openFull(parseInt(hm[1],10));
  else if(pn && new URLSearchParams(location.search).get('pelny')==='1') openFull(pn);
  window.ccOrganizerFull=openFull;
})();
