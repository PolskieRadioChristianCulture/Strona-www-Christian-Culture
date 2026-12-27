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
    var show=nearBottom||fits;
    nav.classList.toggle('cc-bar-hidden',!show);
    nav.setAttribute('aria-hidden',show?'false':'true');
    try{ nav.inert=!show; }catch(e){}
  }
  function schedule(){ if(!ticking){ ticking=true; requestAnimationFrame(update); } }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('orientationchange',schedule);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',update);
  /* belka na stronach dni powstaje w app.js — obserwuj jej pojawienie się */
  if(window.MutationObserver){
    var mo=new MutationObserver(function(){ if(document.querySelector('.cc-appnav')){ update(); } });
    mo.observe(document.documentElement,{childList:true,subtree:true});
    setTimeout(function(){ mo.disconnect(); },10000);
  }
  update(); setTimeout(update,300); setTimeout(update,1200);
})();
