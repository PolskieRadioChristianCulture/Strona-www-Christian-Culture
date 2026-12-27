/* Organizer Bliżej Boga 2027 — natywne strony HTML: zapis pól, kropki,
   pełny ekran, gesty i strzałki. Zapis na tym urządzeniu (localStorage),
   osobno dla każdej strony i każdego pola. */
(function(){
  var pn=parseInt(document.body.dataset.page||'0',10);
  if(!pn) return;
  var article=document.getElementById('npArticle');
  var saved=document.getElementById('npSaved');
  function key(f){return 'organizer2027-native-'+pn+'-'+f;}
  function markSaved(){
    if(!saved) return;
    var t=new Date();
    saved.textContent='Zapisano na tym urządzeniu ✓ '+String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0');
  }
  function store(f,v){try{localStorage.setItem(key(f),v);}catch(e){} markSaved();}
  function read(f){try{return localStorage.getItem(key(f));}catch(e){return null;}}

  /* pola tekstowe i checkboxy */
  var fields=article?article.querySelectorAll('[data-field]'):[];
  fields.forEach(function(el){
    var f=el.getAttribute('data-field'), v=read(f);
    if(el.classList.contains('np-dots')){
      paintDots(el,parseInt(v||'0',10)||0);
      el.querySelectorAll('button').forEach(function(b){
        b.addEventListener('click',function(){
          var cur=parseInt(el.getAttribute('data-value')||'0',10)||0;
          var val=parseInt(b.getAttribute('data-v'),10);
          var next=(cur===val)?0:val;
          paintDots(el,next); store(f,String(next));
        });
      });
      return;
    }
    if(el.type==='checkbox'){
      el.checked=(v==='1');
      el.addEventListener('change',function(){store(f,el.checked?'1':'');});
    }else{
      if(v!==null) el.value=v;
      el.addEventListener('input',function(){store(f,el.value);});
    }
  });
  function paintDots(el,val){
    el.setAttribute('data-value',String(val));
    el.querySelectorAll('button').forEach(function(b){
      var on=parseInt(b.getAttribute('data-v'),10)<=val;
      b.classList.toggle('on',on);
      b.setAttribute('aria-pressed',on?'true':'false');
    });
  }
  /* synchronizacja między kartami tej samej przeglądarki */
  window.addEventListener('storage',function(e){
    if(!e.key||e.key.indexOf('organizer2027-native-'+pn+'-')!==0) return;
    var f=e.key.slice(('organizer2027-native-'+pn+'-').length);
    fields.forEach(function(el){
      if(el.getAttribute('data-field')!==f||document.activeElement===el) return;
      if(el.classList.contains('np-dots')) paintDots(el,parseInt(e.newValue||'0',10)||0);
      else if(el.type==='checkbox') el.checked=(e.newValue==='1');
      else el.value=e.newValue||'';
    });
  });

  /* Zapis: autozapis przy każdym wpisaniu + widoczny przycisk „Zapisz”.
     Edycja zawsze otwarta — pola nigdy się nie blokują po zapisie
     (Czarek 2026-12-27: notatki i dane zapisują się automatycznie,
     a przycisk Zapisz daje pewność i potwierdzenie z godziną). */
  function saveAll(){
    fields.forEach(function(el){
      var f=el.getAttribute('data-field');
      if(el.classList.contains('np-dots')) store(f,el.getAttribute('data-value')||'0');
      else if(el.type==='checkbox') store(f,el.checked?'1':'');
      else store(f,el.value);
    });
    var ta=document.getElementById('notes');
    if(ta){try{localStorage.setItem('organizer2027-strona-'+pn,ta.value);}catch(e){}}
    markSaved();
    var st=document.getElementById('npSaveStatus');
    if(st) st.textContent='Zapisano \u2713 '+new Date().toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'});
  }
  (function saveBar(){
    if(document.getElementById('npSaveBar')) return;
    var bar=document.createElement('div'); bar.id='npSaveBar';
    bar.setAttribute('style','display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:14px 0;padding:12px 14px;border:1px solid rgba(255,140,0,.45);border-radius:14px;background:rgba(255,140,0,.08)');
    bar.innerHTML='<button type="button" id="npSaveBtn" style="min-height:44px;padding:10px 22px;border-radius:999px;border:1.8px solid #ff8c00;background:transparent;color:#ff8c00;font:inherit;font-weight:700;cursor:pointer">Zapisz</button>'
      +'<span id="npSaveStatus" role="status" style="font-size:.95em;opacity:.9">Zapisywanie automatyczne włączone — pisz i edytuj swobodnie, wszystko zapisuje się samo.</span>';
    var ta=document.getElementById('notes');
    if(ta&&ta.parentNode) ta.parentNode.insertBefore(bar,ta.nextSibling);
    else if(article) article.appendChild(bar);
    else return;
    document.getElementById('npSaveBtn').addEventListener('click',saveAll);
    /* status przy pisaniu: najpierw „zapisuję…”, po chwili potwierdzenie */
    var timer=null;
    document.addEventListener('input',function(e){
      var t=e.target;
      if(!t||!(t.id==='notes'||(t.getAttribute&&t.getAttribute('data-field')))) return;
      var st=document.getElementById('npSaveStatus');
      if(st) st.textContent='Zapisuję automatycznie\u2026';
      clearTimeout(timer);
      timer=setTimeout(function(){
        var st2=document.getElementById('npSaveStatus');
        if(st2) st2.textContent='Zapisano \u2713 '+new Date().toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'})+' — możesz dalej edytować.';
      },600);
    });
  })();

  /* porządek na stronie: skan i akcje udostępniania pod treścią, nie nad nią */
  var main=document.querySelector('main');
  var notes=document.getElementById('notes');
  if(article&&notes){
    var notesLabel=document.querySelector('label[for="notes"]');
    if(notesLabel&&notesLabel.parentNode!==article) article.appendChild(notesLabel);
    if(notes.parentNode!==article) article.appendChild(notes);
    var saveBarEl=document.getElementById('npSaveBar');
    if(saveBarEl&&saveBarEl.parentNode!==article) article.appendChild(saveBarEl);
    notes.setAttribute('aria-label','Moje notatki');
  }
  function moveBelow(sel){
    var el=document.querySelector(sel);
    var anchor=document.getElementById('npSaveBar')||notes;
    if(el&&anchor&&el!==anchor) anchor.insertAdjacentElement('afterend',el);
  }
  setTimeout(function(){moveBelow('.cc-scan');moveBelow('.cc-actions');},60);
  setTimeout(function(){moveBelow('.cc-scan');moveBelow('.cc-actions');},700);

  /* pełny ekran prawdziwej strony HTML — przycisk w dolnej belce
     (Czarek 2026-12-27: bez pływających przycisków zasłaniających stronę).
     Widok np-full zamiast requestFullscreen, żeby dolna belka z czatem
     i pisaniem zostały dostępne także w pełnym ekranie. */
  try{localStorage.setItem('organizer2027-ostatnia-strona',String(pn));}catch(e){}
  /* Belka w pełnym ekranie tylko na dole kartki (Czarek 2026-12-27
     13:45): u góry i w środku schowana, wraca po przewinięciu na sam
     dół (próg 140 px, jak wcześniej). Krótka kartka mieszcząca się
     w całości = dół od razu, belka widoczna. Po wyjściu z pełnego
     ekranu belka wraca na stałe, jak w zwykłym widoku. */
  function updateBar(){
    var nav=document.querySelector('.cc-appnav');
    if(!nav||!article) return;
    var full=article.classList.contains('np-full');
    var show=!full||article.scrollHeight<=article.clientHeight+8||
      article.scrollTop+article.clientHeight>=article.scrollHeight-140;
    nav.classList.toggle('cc-bar-hidden',!show);
    nav.setAttribute('aria-hidden',show?'false':'true');
    try{nav.inert=!show;}catch(e){}
  }
  var barTick=false;
  function scheduleBar(){
    if(barTick) return; barTick=true;
    requestAnimationFrame(function(){barTick=false;updateBar();});
  }
  if(article) article.addEventListener('scroll',scheduleBar,{passive:true});
  window.addEventListener('resize',scheduleBar,{passive:true});
  window.addEventListener('orientationchange',scheduleBar);
  function setFull(on){
    if(!article) return;
    article.classList.toggle('np-full',on);
    document.body.classList.toggle('np-is-full',on);
    document.documentElement.style.overflow=on?'hidden':'';
    var b=document.getElementById('ccNavFull');
    if(b){b.setAttribute('aria-pressed',on?'true':'false');b.setAttribute('aria-label',on?'Zamknij pełny ekran':'Pełny ekran i notatki');}
    if(on) article.scrollTop=0;
    updateBar(); scheduleBar();
    if(window.__ccBottomBarUpdate) window.__ccBottomBarUpdate();
  }
  function toggleFull(){ setFull(!(article&&article.classList.contains('np-full'))); }
  var fsBtn=document.getElementById('npFs');
  if(fsBtn) fsBtn.addEventListener('click',toggleFull);
  function bindNavFull(){
    var b=document.getElementById('ccNavFull');
    if(b&&!b.dataset.npBound){b.dataset.npBound='1';b.addEventListener('click',toggleFull);}
    return !!b;
  }
  if(!bindNavFull()){
    var mo=new MutationObserver(function(){if(bindNavFull())mo.disconnect();});
    mo.observe(document.body,{childList:true,subtree:true});
    setTimeout(function(){mo.disconnect();},5000);
  }
  var qs=new URLSearchParams(location.search);
  if(qs.get('pelny')==='1'||qs.get('widok')==='rozkladowka') setFull(true);
  /* strzałki klawiatury na komputerze (nie podczas pisania) */
  var prev=document.querySelector('.np-prev'), next=document.querySelector('.np-next');
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){setFull(false);return;}
    var t=e.target, tag=t&&t.tagName;
    if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable)) return;
    if(e.key==='ArrowLeft'&&prev) goPage(prev.href,'prev');
    if(e.key==='ArrowRight'&&next) goPage(next.href,'next');
  });
  function goPage(href,dir){
    if(article&&article.classList.contains('np-full')){
      try{var u=new URL(href,location.href);u.searchParams.set('pelny','1');href=u.href;}catch(e){}
    }
    if(!article||window.matchMedia('(prefers-reduced-motion: reduce)').matches){location.href=href;return;}
    article.classList.add(dir==='next'?'np-flip-next':'np-flip-prev');
    setTimeout(function(){location.href=href;},260);
  }
  document.querySelectorAll('a.np-day').forEach(function(a){
    a.addEventListener('click',function(e){e.preventDefault();goPage(a.href+(a.href.indexOf('?')>-1?'&':'?')+'pelny=1','next');});
  });
  [prev,next].forEach(function(a){if(a)a.addEventListener('click',function(e){e.preventDefault();goPage(a.href,a===next?'next':'prev');});});
  /* gest palcem w lewo/prawo = następna/poprzednia strona (nie na polach) */
  if(article){
    var sx=0,sy=0,ok=false;
    article.addEventListener('touchstart',function(e){
      var t=e.target, tag=t&&t.tagName;
      ok=!(tag==='INPUT'||tag==='TEXTAREA'||tag==='BUTTON'||tag==='A'||tag==='LABEL'||tag==='SELECT');
      if(e.touches.length===1){sx=e.touches[0].clientX;sy=e.touches[0].clientY;}
    },{passive:true});
    article.addEventListener('touchend',function(e){
      if(!ok||!e.changedTouches.length) return;
      var dx=e.changedTouches[0].clientX-sx, dy=e.changedTouches[0].clientY-sy;
      if(Math.abs(dx)>80&&Math.abs(dx)>Math.abs(dy)*1.6){
        if(dx<0&&next) goPage(next.href,'next');
        if(dx>0&&prev) goPage(prev.href,'prev');
      }
    },{passive:true});
  }
})();
