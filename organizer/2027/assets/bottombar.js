/* Organizer — dolna belka tylko na dole strony (Czarek 2026-12-27)
   Belka znika, gdy strona jest u góry / w środku (nie zasłania Organizera),
   pojawia się dopiero po przewinięciu na sam dół. */
(function(){
  if(window.__ccBottomBarInit) return; window.__ccBottomBarInit=true;
  var style=document.createElement('style');
  style.textContent=
    '.cc-appnav{transition:transform .35s ease,opacity .35s ease,visibility .35s}'
   +'.cc-appnav.cc-bar-hidden{transform:translateY(calc(100% + 96px));opacity:0;visibility:hidden;pointer-events:none}'
   +'@media (prefers-reduced-motion:reduce){.cc-appnav{transition:none}}';
  document.head.appendChild(style);
  var ticking=false;
  function update(){
    ticking=false;
    var nav=document.querySelector('.cc-appnav');
    if(!nav) return;
    var doc=document.documentElement;
    var height=Math.max(doc.scrollHeight,document.body?document.body.scrollHeight:0);
    var y=window.scrollY||doc.scrollTop||0;
    var nearBottom=(y+window.innerHeight>=height-140);
    var fits=height<=window.innerHeight+8; /* krótka strona: belka widoczna */
    /* Zwykły widok: belka zawsze dostępna. Pełny ekran (Czarek
       2026-12-27 13:45): belka przeszkadza, więc pokazuje się tylko
       na dole kartki — kartka przewija się sama (.np-full), nie okno. */
    var show=true;
    if(document.body&&document.body.classList.contains('np-is-full')){
      var art=document.getElementById('npArticle');
      show=!!art&&(art.scrollHeight<=art.clientHeight+8||
        art.scrollTop+art.clientHeight>=art.scrollHeight-140);
    }
    /* Pomarańczowe przyciski („Pełny ekran • Notatki”, LumiMess) zawsze
       nad belką z odstępem — mierzymy belkę, nie zgadujemy wysokości. */
    var navBottom=parseFloat(window.getComputedStyle(nav).bottom)||76;
    document.documentElement.style.setProperty('--cc-fab-bottom',(navBottom+nav.offsetHeight+14)+'px');
    nav.classList.toggle('cc-bar-hidden',!show);
    nav.setAttribute('aria-hidden',show?'false':'true');
    try{ nav.inert=!show; }catch(e){}
  }
  function schedule(){ if(!ticking){ ticking=true; requestAnimationFrame(update); } }
  window.addEventListener('scroll',schedule,{passive:true});
  /* przewijanie kartki w pełnym ekranie nie bąbelkuje do okna — capture */
  document.addEventListener('scroll',schedule,{passive:true,capture:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('orientationchange',schedule);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',update);
  /* belka na stronach dni powstaje w app.js — obserwuj jej pojawienie się */
  if(window.MutationObserver){
    var mo=new MutationObserver(function(){ if(document.querySelector('.cc-appnav')){ update(); } });
    mo.observe(document.documentElement,{childList:true,subtree:true});
    setTimeout(function(){ mo.disconnect(); },10000);
  }
  window.__ccBottomBarUpdate=update;
  /* wejście/wyjście z pełnego ekranu zmienia klasę body — reaguj od razu */
  if(window.MutationObserver&&document.body){
    new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']});
  }
  update(); setTimeout(update,300); setTimeout(update,1200);
})();

/* Organizer — logowanie Google/Lumina + zapamiętany wybór okładki (Czarek 2026-12-27)
   Wybór raz dokonany zostaje zapamiętany: osobno dla zalogowanego użytkownika
   Lumina (klucz z jego identyfikatorem) i zapasowo dla urządzenia.
   Strona główna pokazuje status logowania, podświetla wybraną okładkę
   i daje jeden przycisk „Otwórz mój Organizer”. Zmiana wyboru: klik innej okładki. */
(function(){
  if(window.__ccOrganizerChoiceInit) return; window.__ccOrganizerChoiceInit=true;
  var NAMES={
    'biblijny-kobiecy':'Biblijny Organizer dla kobiet',
    'biblijny-meski':'Biblijny Organizer dla mężczyzn',
    'chrzescijanski-kobiecy':'Chrześcijański Organizer dla kobiet',
    'chrzescijanski-meski':'Chrześcijański Organizer dla mężczyzn',
    'kobiecy':'Organizer kobiecy',
    'meski':'Organizer męski'
  };
  var LEGACY_KEY='organizer2027-edycja';
  function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function lsSet(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
  function userId(){
    var keys=['lumina_current_user','lumina_current_user_profile','lumina_my_profile','lumina_user_session'];
    for(var i=0;i<keys.length;i++){
      var raw=lsGet(keys[i]);
      if(raw&&raw.length>2&&raw!=='null'&&raw!=='undefined'){
        try{
          var u=JSON.parse(raw);
          var id=u&&(u.uid||u.id||u.email||u.slug);
          if(id) return String(id).toLowerCase();
          if(u&&(u.displayName||u.name||u.imie)) return 'lumina';
        }catch(e){ return 'lumina'; }
      }
    }
    var slug=lsGet('lumina_current_user_slug')||lsGet('lumina_user_email');
    return slug?String(slug).toLowerCase():null;
  }
  function userKey(id){ return LEGACY_KEY+':'+id; }
  function savedChoice(){
    var id=userId();
    if(id){
      var own=lsGet(userKey(id));
      if(own&&NAMES[own]) return {edition:own,logged:true,own:true};
      var legacy=lsGet(LEGACY_KEY);
      if(legacy&&NAMES[legacy]){ lsSet(userKey(id),legacy); return {edition:legacy,logged:true,own:false}; }
      return {edition:null,logged:true,own:false};
    }
    var dev=lsGet(LEGACY_KEY);
    return {edition:(dev&&NAMES[dev])?dev:null,logged:false,own:false};
  }
  function remember(edition){
    if(!NAMES[edition]) return;
    lsSet(LEGACY_KEY,edition);
    var id=userId();
    if(id) lsSet(userKey(id),edition);
    lsSet(LEGACY_KEY+'-data',new Date().toISOString());
  }
  /* wybór z adresu strony dnia (?edycja=...) też zostaje zapamiętany —
     działa także po powrocie z logowania Google/Lumina */
  try{
    var fromUrl=new URLSearchParams(location.search).get('edycja');
    if(fromUrl&&NAMES[fromUrl]) remember(fromUrl);
  }catch(e){}

  var checkSvg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>';
  var userSvg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c1.4-3.2 4-4.8 7-4.8s5.6 1.6 7 4.8"/></svg>';
  var style=document.createElement('style');
  style.textContent=
    '.cc-my-organizer{max-width:680px;margin:18px auto 4px;background:linear-gradient(160deg,#221a10,#17130d);border:1px solid #e8b45a66;border-radius:20px;padding:18px;text-align:center;box-shadow:0 18px 40px #000a}'
   +'.cc-my-organizer p{margin:0 0 6px;color:#d8cfc0;line-height:1.55}'
   +'.cc-my-organizer .cc-my-status{display:flex;align-items:center;justify-content:center;gap:8px;font-weight:800;color:#f3d9a4}'
   +'.cc-my-organizer .cc-my-status svg{width:20px;height:20px;flex:none}'
   +'.cc-my-organizer .cc-my-name{font-family:Georgia,serif;font-size:clamp(20px,5.4vw,27px);color:#fff;margin:4px 0 12px}'
   +'.cc-my-open{display:block;background:linear-gradient(90deg,#f57c00,#ff9a2e);color:#141414;font-weight:900;text-decoration:none;border-radius:999px;padding:15px 18px;font-size:clamp(15px,4vw,18px)}'
   +'.cc-my-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px}'
   +'.cc-my-actions a,.cc-my-actions button{background:none;border:1px solid #e8b45a88;color:#f3d9a4;border-radius:999px;padding:10px 16px;font:inherit;font-weight:700;text-decoration:none;cursor:pointer}'
   +'.cc-cover.cc-chosen img{outline:3px solid #e8b45a;outline-offset:3px}'
   +'.cc-cover .cc-chosen-badge{display:none}'
   +'.cc-cover.cc-chosen .cc-chosen-badge{display:flex;align-items:center;justify-content:center;gap:7px;margin-top:10px;color:#f3d9a4;font-weight:900}'
   +'.cc-cover .cc-chosen-badge svg{width:19px;height:19px}';
  document.head.appendChild(style);

  function render(){
    var covers=document.querySelectorAll('.cc-cover[data-edition]');
    if(!covers.length) return; /* tylko strona główna Organizera */
    var state=savedChoice();
    covers.forEach(function(a){
      var chosen=state.edition&&a.dataset.edition===state.edition;
      a.classList.toggle('cc-chosen',!!chosen);
      if(chosen&&!a.querySelector('.cc-chosen-badge')){
        var badge=document.createElement('span');
        badge.className='cc-chosen-badge';
        badge.innerHTML=checkSvg+'<span>Twój wybór</span>';
        a.appendChild(badge);
      }
      if(!a.__ccChoiceBound){
        a.__ccChoiceBound=true;
        a.addEventListener('click',function(){ remember(a.dataset.edition); });
      }
    });
    var box=document.getElementById('ccMyOrganizer');
    if(!box){
      box=document.createElement('section');
      box.id='ccMyOrganizer';
      box.className='cc-my-organizer';
      box.setAttribute('aria-label','Twój Organizer');
      var grid=document.querySelector('.cc-covers');
      if(grid&&grid.parentNode) grid.parentNode.insertBefore(box,grid);
      else return;
    }
    var loginHref='/lumina-login.html?redirect='+encodeURIComponent('/organizer/2027/');
    if(state.edition){
      box.innerHTML=
        '<p class="cc-my-status">'+(state.logged?checkSvg+'<span>Zalogowano Google / Lumina — wybór zapamiętany</span>'
                                              :userSvg+'<span>Twój wybór na tym urządzeniu</span>')+'</p>'
       +'<p class="cc-my-name">'+NAMES[state.edition]+'</p>'
       +'<a class="cc-my-open" href="strona-0001/?edycja='+state.edition+'">Otwórz mój Organizer</a>'
       +'<div class="cc-my-actions">'
       +(state.logged?'':'<a href="'+loginHref+'">Zaloguj Google / Lumina</a>')
       +'<button type="button" id="ccChangeCover">Zmień okładkę</button></div>'
       +(state.logged?'':'<p>Po zalogowaniu wybór zostanie przypisany do Twojego konta Lumina na tym urządzeniu.</p>');
    }else if(state.logged){
      box.innerHTML=
        '<p class="cc-my-status">'+checkSvg+'<span>Zalogowano Google / Lumina</span></p>'
       +'<p>Wybierz swoją okładkę poniżej — zapamiętamy Twój wybór i przy następnym wejściu od razu pokażemy Twój Organizer.</p>';
    }else{
      box.innerHTML=
        '<p class="cc-my-status">'+userSvg+'<span>Pełny dostęp po bezpłatnym zalogowaniu Google / Lumina</span></p>'
       +'<p>Wybierz okładkę, a po zalogowaniu zapamiętamy Twój wybór.</p>'
       +'<div class="cc-my-actions"><a href="'+loginHref+'">Zaloguj Google / Lumina</a></div>';
    }
    var change=document.getElementById('ccChangeCover');
    if(change) change.addEventListener('click',function(){
      var grid=document.querySelector('.cc-covers');
      if(grid) grid.scrollIntoView({behavior:'smooth',block:'start'});
    });
  }
  render();
  /* sesja Lumina czasem przywraca się z opóźnieniem — sprawdź ponownie */
  setTimeout(render,800);
  setTimeout(render,2500);
  window.addEventListener('storage',render);
  window.addEventListener('lumina-auth-state',function(){ setTimeout(render,300); });
})();

/* Organizer — synchronizacja telefon–komputer dla zalogowanego użytkownika
   Google/Lumina (assets/sync.js, istniejący backend Lumina/Firebase). */
(function(){if(window.__ccOrganizerSyncLoader)return;window.__ccOrganizerSyncLoader=true;
var pn=parseInt((document.body&&document.body.dataset.page)||'0',10)||0;
var s=document.createElement('script');s.src=(pn?'../':'')+'assets/sync.js?v=20261227-sync1';s.defer=true;document.head.appendChild(s);})();
