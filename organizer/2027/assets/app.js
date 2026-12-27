/* Jednorazowe czyszczenie starego cache service workera Organizera (Czarek 2026-12-27):
   stara wersja SW serwowala assety stale-while-revalidate, wiec gwiazdka i ikona
   czatu wygladaly jak sprzed poprawek mimo nowego kodu na produkcji. */
(function(){try{
  var KEY='cc-org-cache-v',VER='20261227-1330';
  if(localStorage.getItem(KEY)===VER)return;
  localStorage.setItem(KEY,VER);
  var jobs=[];
  if(window.caches&&caches.keys)jobs.push(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('cc-organizer')===0;}).map(function(k){return caches.delete(k);}));}));
  if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations)jobs.push(navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.update?r.update().catch(function(){}):null;}));}));
  if(jobs.length&&navigator.serviceWorker&&navigator.serviceWorker.controller&&!sessionStorage.getItem('cc-org-cache-reloaded')){
    sessionStorage.setItem('cc-org-cache-reloaded','1');
    Promise.all(jobs).then(function(){location.reload();}).catch(function(){});
  }
}catch(e){}})();
/* Ikony konturowe Christian Culture (Czarek 2026-12-27): outline SVG, bez emoji i wypełnień. */
window.CCIcon=function(name){
  var p={
    radio:'<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M7 9l9-5"/><circle cx="8" cy="14.5" r="2.2"/><path d="M14 13h4M14 17h4"/>',
    board:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    book:'<path d="M12 6c-2-1.5-4.5-2-8-2v14c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4c-3.5 0-6 .5-8 2z"/><path d="M12 6v14"/>',
    sparkles:'<path d="M12 3l1.7 4.6L18 9l-4.3 1.4L12 15l-1.7-4.6L6 9l4.3-1.4z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    chat:'<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01"/>',
    heart:'<path d="M12 20.5S4 15.5 4 9.8A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7z"/>',
    cake:'<path d="M4 21h16M5 21v-6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6"/><path d="M5 17c2 1.5 4-1.5 6 0s4-1.5 6 0 2 .8 2 .8M12 13V9"/><path d="M12 6.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z"/>',
    dice:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2A2.6 2.6 0 1 1 12 12.4V14"/><path d="M12 17.5h.01"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
    close:'<path d="M6 6l12 12M18 6L6 18"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/>',
    camera:'<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="14" r="3.5"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    arrow:'<path d="M4 12h15M13 6l6 6-6 6"/>',
    check:'<path d="M4.5 12.5l5 5L19.5 7"/>',
    chevL:'<path d="M14.5 5.5L8 12l6.5 6.5"/>',
    chevR:'<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
    image:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M21 16l-5-5-9 8"/>'
  };
  return '<svg class="cc-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(p[name]||p.book)+'</svg>';
};
(function(){var st=document.createElement('style');st.textContent='.cc-ico{width:1.15em;height:1.15em;vertical-align:-.22em;flex:none}button .cc-ico,a .cc-ico{margin-right:.35em}#ccEdge .cc-ico,#ccClose .cc-ico,.cc-modal-x .cc-ico,#ccCalPrev .cc-ico,#ccCalNext .cc-ico{margin-right:0}.cc-appnav .cc-ico{width:22px;height:22px;display:block;margin:0 auto 2px}.cc-cover-book .cc-ico{width:44px;height:44px;margin:0}';document.head.appendChild(st);})();
/* Gwiazdka W górnej belce także na stronach dni (Czarek 2026-12-27):
   krytyczny styl wprost z app.js, niezależny od cache style.css. */
(function(){var st=document.createElement('style');st.textContent='header{min-height:64px!important;align-items:center!important}header #ccTopBarFavBtn,header .cc-organizer-fav-btn{position:static!important;top:auto!important;right:auto!important;transform:none!important;margin:0 0 0 auto!important;align-self:center!important;flex:0 0 auto!important;width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;backdrop-filter:none!important;color:#e8b45a!important;cursor:pointer;display:inline-flex!important;align-items:center!important;justify-content:center!important;line-height:0!important}header #ccTopBarFavBtn svg,header .cc-organizer-fav-btn svg{width:24px!important;height:24px!important;display:block!important;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}header #ccTopBarFavBtn.is-active svg{fill:#e8b45a;stroke:#e8b45a}.cc-appnav a[href*="/mess"] .cc-nav-icon{width:26px;height:26px}';document.head.appendChild(st);})();
/* Bez przycisku „w górę” (Prezes 2026-12-23 17:14): ani globalny złoty #backToTopBtn
   z js/cc-back-to-top.js, ani #ccTop NIE montują się w Organizerze. */
(function(){window.CCBackToTop=true;
 function kill(){document.querySelectorAll('#ccTop,#backToTopBtn,#luminaScrollTop,.lumina-scroll-top,.lumina-scroll-top-btn').forEach(function(el){el.remove();});}
 kill();
 try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var ns=ms[i].addedNodes;for(var j=0;j<ns.length;j++){var n=ns[j];if(n&&n.nodeType===1&&(n.id==='ccTop'||n.id==='backToTopBtn'||n.id==='luminaScrollTop'||(n.classList&&(n.classList.contains('lumina-scroll-top')||n.classList.contains('lumina-scroll-top-btn')))))n.remove();else if(n&&n.querySelectorAll)n.querySelectorAll('#ccTop,#backToTopBtn,#luminaScrollTop').forEach(function(el){el.remove();});}}}).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}
 document.addEventListener('DOMContentLoaded',kill);setTimeout(kill,500);setTimeout(kill,2000);setTimeout(kill,5000);
})();
/* Stopka usunięta na polecenie Prezesa 2026-12-23 */
(function ccRemoveFooter(){var f=document.querySelector('footer');if(f)f.remove();})();
const pn=parseInt(document.body.dataset.page||'0');
function setImg(el,n){const go=()=>{el.src=window.PAGE_IMGS[n]};if(window.PAGE_IMGS&&window.PAGE_IMGS[n])go();else{const s=document.createElement('script');s.src='../assets/data/strona-'+String(n).padStart(4,'0')+'.js';s.onload=go;document.head.appendChild(s);}}
const mainImg=document.getElementById('pageimg');if(mainImg&&pn)setImg(mainImg,pn);
const ta=document.getElementById('notes');
if(ta&&pn){const k='organizer2027-strona-'+pn;ta.value=localStorage.getItem(k)||'';
ta.addEventListener('input',()=>{localStorage.setItem(k,ta.value);document.getElementById('saved').textContent='Zapisano na tym urządzeniu \u2713';});
window.addEventListener('storage',e=>{if(e.key===k&&document.activeElement!==ta)ta.value=e.newValue||'';});}
/* Stare linki ?widok=rozkladowka otwiera native.js jako pełny ekran natywnej strony HTML (bez obrazkowej nakładki). */
const q=document.getElementById('q');
if(q){q.addEventListener('input',()=>{const v=q.value.toLowerCase();document.querySelectorAll('#list li').forEach(li=>{li.style.display=li.dataset.t.includes(v)||li.textContent.toLowerCase().includes(v)?'':'none';});});}

/* ===== Ekosystem Christian Culture: logowanie Google/Lumina + standardowe elementy ===== */
(function(){
  const ORG='https://polskieradio.cc/organizer/2027';
  const here=location.pathname+location.search;
  function loggedUser(){
    try{
      const keys=['lumina_current_user','lumina_current_user_profile','lumina_my_profile','lumina_main_user_profile','lumina_current_user_data','lumina_user_profile','lumina_user_session'];
      for(const k of keys){const v=localStorage.getItem(k); if(v&&v.length>2&&v!=='null'&&v!=='undefined') return v;}
      if(localStorage.getItem('lumina_current_user_slug')||localStorage.getItem('lumina_user_email')) return 'lumina';
      for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i); if(k&&k.indexOf('firebase:authUser:')===0) return 'lumina';}
    }catch(e){}
    return null;
  }
  const user=loggedUser();
  const shareData={title:'Organizer Bliżej Boga 2027 — Christian Culture',text:'Organizer Bliżej Boga 2027. Dzień po dniu, sobota SZABAT. Zobacz:',url:ORG};
  async function share(toFriend){
    const data=toFriend?{title:shareData.title,text:'Cześć! Wysyłam Ci Organizer Bliżej Boga 2027:',url:ORG}:shareData;
    try{ if(navigator.share){await navigator.share(data); toast('Udostępniono ✓'); return;} }catch(e){ if(e&&e.name==='AbortError'){toast('Anulowano udostępnianie'); return;} }
    try{ await navigator.clipboard.writeText(data.text+' '+data.url); toast(toFriend?'Link dla znajomego skopiowany ✓ — wklej go w wiadomości':'Link skopiowany — udostępniamTO ✓'); }
    catch(e){ prompt('Skopiuj link:',data.text+' '+data.url); }
  }
  let toastEl;
  function toast(msg){ if(!toastEl){toastEl=document.createElement('div');toastEl.className='cc-toast';document.body.appendChild(toastEl);} toastEl.textContent=msg; toastEl.classList.add('show'); setTimeout(()=>toastEl.classList.remove('show'),2600); }

  const links=[
    [CCIcon('radio')+' Radio Christian Culture','https://polskieradio.cc'],
    [CCIcon('board')+' Tablica','https://polskieradio.cc/Tablica'],
    [CCIcon('book')+' Biblia Christian Culture','https://polskieradio.cc/biblia-christian-culture'],
    [CCIcon('sparkles')+' LUMINA','https://polskieradio.cc/lumina'],
    [CCIcon('chat')+' LumiMess — czat','https://polskieradio.cc/mess'],
    [CCIcon('heart')+' Błogosławieństwo z imieniem','https://polskieradio.cc/blogoslawienstwo'],
    [CCIcon('cake')+' Kartki urodzinowe','https://polskieradio.cc/kartki'],
    [CCIcon('dice')+' Rozrywka i Biblionerzy','https://polskieradio.cc/rozrywka'],
    [CCIcon('heart')+' Fundacja','https://polskieradio.cc/fundacja'],
    [CCIcon('help')+' Centrum Pomocy','https://polskieradio.cc/centrum-pomocy'],
    [CCIcon('heart')+' wspieramTO','https://polskieradio.cc/wspieramto']
  ];
  const ui=document.createElement('div');
  ui.innerHTML=`
  <div class="cc-actions" role="navigation" aria-label="Akcje Organizera">
    <button type="button" id="ccShare">udostępniamTO</button>
    <a id="ccSupport" href="https://polskieradio.cc/wspieramto">wspieramTO</a>
    <button type="button" id="ccFriend" class="ghost">${CCIcon('mail')} Wyślij Organizer znajomemu</button>
    <button type="button" id="ccCopy" class="ghost">Kopiuj link</button>
  </div>
  <button type="button" id="ccEdge" aria-label="Panel zasobów ekosystemu Christian Culture" aria-expanded="false">${CCIcon('menu')}<span>CC</span></button>
  <aside id="ccPanel" aria-label="Zasoby ekosystemu Christian Culture">
    <div class="cc-panel-head"><b>Ekosystem Christian Culture</b><button type="button" id="ccClose" aria-label="Zamknij panel">${CCIcon('close')}</button></div>
    ${links.map(l=>`<a href="${l[1]}">${l[0]}</a>`).join('')}
    <p class="small">Organizer Bliżej Boga 2027 • polskieradio.cc/organizer</p>
  </aside>
  <div id="ccScrim"></div>`;
  document.body.appendChild(ui);
  const main=document.querySelector('main');
  if(main) main.insertAdjacentElement('afterbegin',ui.querySelector('.cc-actions'));
  document.getElementById('ccShare').addEventListener('click',()=>share(false));
  document.getElementById('ccFriend').addEventListener('click',()=>share(true));
  document.getElementById('ccCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(ORG);toast('Link skopiowany ✓');}catch(e){prompt('Skopiuj link:',ORG);}});
  const panel=document.getElementById('ccPanel'),scrim=document.getElementById('ccScrim'),edge=document.getElementById('ccEdge');
  function togglePanel(open){panel.classList.toggle('open',open);scrim.classList.toggle('show',open);edge.setAttribute('aria-expanded',open?'true':'false');}
  edge.addEventListener('click',()=>togglePanel(!panel.classList.contains('open')));
  document.getElementById('ccClose').addEventListener('click',()=>togglePanel(false));
  scrim.addEventListener('click',()=>togglePanel(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')togglePanel(false);});

  if(!user){
    document.body.classList.add('cc-locked');
    const gate=document.createElement('div');
    gate.id='ccGate';
    gate.innerHTML=`<div class="cc-gate-card">
      <img src="https://polskieradio.cc/images/cc-globe-flame-logo.png" alt="Christian Culture" width="72" height="72">
      <h2>Organizer Bliżej Boga 2027</h2>
      <p><b>Pełny dostęp po zalogowaniu Google / Lumina</b> — bezpłatnie.</p>
      <a class="cc-login" href="/lumina-login.html?redirect=${encodeURIComponent(here)}">Zaloguj Google / Lumina ${CCIcon('arrow')}</a>
      <p class="small">Nie masz konta? Zalogowanie Google utworzy je bezpłatnie w LUMINA.<br>
      Po zalogowaniu wrócisz dokładnie na tę stronę Organizera.</p>
      <div class="cc-actions cc-gate-actions">
        <button type="button" id="ccGateShare">udostępniamTO</button>
        <a href="https://polskieradio.cc/wspieramto">wspieramTO</a>
        <button type="button" id="ccGateFriend" class="ghost">${CCIcon('mail')} Wyślij znajomemu</button>
      </div>
    </div>`;
    document.body.appendChild(gate);
    document.getElementById('ccGateShare').addEventListener('click',()=>share(false));
    document.getElementById('ccGateFriend').addEventListener('click',()=>share(true));
    /* Sesja Lumina może przywrócić się z opóźnieniem — bramka sama znika,
       bez odświeżania strony. */
    let gateTries=0;
    const gateTimer=setInterval(()=>{
      if(loggedUser()){
        clearInterval(gateTimer);
        document.body.classList.remove('cc-locked');
        gate.remove();
        const bar=document.createElement('p');
        bar.className='small cc-userbar';
        bar.textContent='✓ Zalogowano Google / Lumina — pełny dostęp do Organizera.';
        if(main&&!pn) main.insertAdjacentElement('afterbegin',bar);
        try{document.dispatchEvent(new CustomEvent('cc-organizer-login'));}catch(e){}
      }else if(++gateTries>40) clearInterval(gateTimer);
    },500);
    window.addEventListener('storage',()=>{ if(loggedUser()&&document.getElementById('ccGate')) gateTries=0; });
  } else {
    const bar=document.createElement('p');
    bar.className='small cc-userbar';
    bar.textContent='✓ Zalogowano Google / Lumina — pełny dostęp do Organizera.';
    if(main) main.insertAdjacentElement('afterbegin',bar);
  }
})();

/* ===== Interaktywny skan kartki papierowej -> OCR PL -> notatki strony ===== */
(function(){
  if(!pn||window.__ccScanInit) return; window.__ccScanInit=true;
  const notes=document.getElementById('notes');
  if(!notes) return;
  const scanKey='organizer2027-skan-'+pn;
  const notesKey='organizer2027-strona-'+pn;
  const box=document.createElement('section');
  box.className='cc-scan';
  box.setAttribute('aria-label','Skan kartki papierowej');
  box.innerHTML=`
    <h2>${CCIcon('camera')} Zeskanuj stronę Organizera papierowego</h2>
    <p class="small">Dotknij przycisku — na telefonie automatycznie otworzy się aparat/skaner. Zeskanuj aktualną stronę papierową, a jej treść zostanie automatycznie odczytana po polsku <b>w Twojej przeglądarce</b> (OCR, bezpłatnie, zdjęcie nie jest wysyłane na serwer) i po sprawdzeniu zapisana do notatek tej strony na tym urządzeniu.</p>
    <div class="cc-scan-actions">
      <button type="button" class="cc-scan-btn cc-scan-main" id="ccScanMainBtn">${CCIcon('camera')} Zeskanuj stronę Organizera papierowego</button><input type="file" id="ccScanCam" accept="image/*" capture="environment" hidden>
      <label class="cc-scan-btn ghost">${CCIcon('image')} Wgraj skan / zdjęcie<input type="file" id="ccScanFile" accept="image/*" hidden></label>
    </div>
    <img id="ccScanPreview" alt="Podgląd skanu kartki" hidden>
    <div class="cc-scan-actions" id="ccScanTools" hidden>
      <button type="button" id="ccScanRotate" class="ghost">↻ Obróć</button>
      <button type="button" id="ccScanOcr">${CCIcon('search')} Odczytaj tekst (OCR PL)</button>
      <button type="button" id="ccScanDelete" class="ghost">Usuń skan</button>
    </div>
    <p class="small" id="ccScanStatus" role="status"></p>
    <label for="ccScanText" id="ccScanTextLabel" hidden>Odczytany tekst — sprawdź i popraw przed zapisem</label>
    <textarea id="ccScanText" hidden placeholder="Tu pojawi się tekst odczytany ze skanu…"></textarea>
    <div class="cc-scan-actions" id="ccScanSaveTools" hidden>
      <button type="button" id="ccScanAppend">${CCIcon('check')} Dopisz do notatek strony</button>
      <button type="button" id="ccScanReplace" class="ghost">Zastąp notatki tym tekstem</button>
      <button type="button" id="ccScanCopy" class="ghost">Kopiuj tekst</button>
    </div>
    <p class="small">Wskazówka: najlepiej działa wyraźne, proste zdjęcie w dobrym świetle i tekst drukowany. Pismo odręczne OCR odczytuje słabiej — zawsze sprawdź wynik. Notatki i skan zapisują się na tym urządzeniu; synchronizacja telefon–komputer wymaga konta Lumina (osobny etap).</p>
    <div class="cc-paper-ad" aria-label="Wersja papierowa">
      <b>${CCIcon('book')} Organizer Bliżej Boga 2027 — wersja papierowa dostępna niebawem</b>
      <span>Kod QR z każdej kartki otworzy dokładnie tę stronę cyfrową, a skan kartki wczyta Twoje zapiski tutaj.</span>
    </div>`;
  const mainEl=document.querySelector('main');
  const actionsEl=mainEl?mainEl.querySelector('.cc-actions'):null;
  if(mainEl) mainEl.insertAdjacentElement('afterbegin',box);
  else if(actionsEl) actionsEl.insertAdjacentElement('afterend',box);
  else notes.insertAdjacentElement('beforebegin',box);
  const $=id=>box.querySelector('#'+id);
  const preview=$('ccScanPreview'),status=$('ccScanStatus'),tools=$('ccScanTools'),
        textEl=$('ccScanText'),textLabel=$('ccScanTextLabel'),saveTools=$('ccScanSaveTools');
  let currentDataUrl=null,rotation=0;

  function showScan(dataUrl){
    currentDataUrl=dataUrl;preview.src=dataUrl;preview.hidden=false;tools.hidden=false;
  }
  try{const old=localStorage.getItem(scanKey);if(old){showScan(old);status.textContent='Wczytano zapisany skan tej strony z tego urządzenia.';}}catch(e){}

  function loadImage(src){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src;});}
  async function processFile(file){
    if(!file)return;
    if(!file.type.startsWith('image/')){status.textContent='Wybierz plik graficzny (zdjęcie lub skan).';return;}
    status.textContent='Wczytuję zdjęcie…';rotation=0;
    const raw=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file);});
    const img=await loadImage(raw);
    const max=1600,scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
    const c=document.createElement('canvas');
    c.width=Math.round(img.naturalWidth*scale);c.height=Math.round(img.naturalHeight*scale);
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    const dataUrl=c.toDataURL('image/jpeg',0.82);
    showScan(dataUrl);
    try{localStorage.setItem(scanKey,dataUrl);status.textContent='Skan zapisany na tym urządzeniu ✓ Teraz odczytaj tekst (OCR PL).';}
    catch(e){status.textContent='Skan wczytany (za duży, by zapisać na urządzeniu) — odczytaj tekst teraz.';}
    textEl.hidden=true;textLabel.hidden=true;saveTools.hidden=true;
    box.scrollIntoView({behavior:'smooth',block:'start'});
    runOcr();
  }
  $('ccScanMainBtn').addEventListener('click',()=>$('ccScanCam').click());
  $('ccScanCam').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';processFile(f);});
  $('ccScanFile').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';processFile(f);});

  $('ccScanRotate').addEventListener('click',async()=>{
    if(!currentDataUrl)return;
    const img=await loadImage(currentDataUrl);
    const c=document.createElement('canvas');c.width=img.naturalHeight;c.height=img.naturalWidth;
    const x=c.getContext('2d');x.translate(c.width/2,c.height/2);x.rotate(Math.PI/2);
    x.drawImage(img,-img.naturalWidth/2,-img.naturalHeight/2);
    const dataUrl=c.toDataURL('image/jpeg',0.82);showScan(dataUrl);
    try{localStorage.setItem(scanKey,dataUrl);}catch(e){}
    status.textContent='Obrócono skan ✓';
  });
  $('ccScanDelete').addEventListener('click',()=>{
    currentDataUrl=null;preview.hidden=true;tools.hidden=true;
    textEl.hidden=true;textLabel.hidden=true;saveTools.hidden=true;
    try{localStorage.removeItem(scanKey);}catch(e){}
    status.textContent='Skan usunięty z tego urządzenia.';
  });

  async function preprocess(dataUrl){
    const img=await loadImage(dataUrl);
    const targetW=Math.min(2200,Math.max(img.naturalWidth,1400));
    const scale=targetW/img.naturalWidth;
    const c=document.createElement('canvas');
    c.width=Math.round(img.naturalWidth*scale);c.height=Math.round(img.naturalHeight*scale);
    const x=c.getContext('2d');x.drawImage(img,0,0,c.width,c.height);
    const d=x.getImageData(0,0,c.width,c.height),p=d.data;
    for(let i=0;i<p.length;i+=4){
      let g=0.299*p[i]+0.587*p[i+1]+0.114*p[i+2];
      g=Math.max(0,Math.min(255,(g-128)*1.35+128));
      p[i]=p[i+1]=p[i+2]=g;
    }
    x.putImageData(d,0,0);
    return c.toDataURL('image/png');
  }
  function loadTesseract(){
    if(window.Tesseract)return Promise.resolve();
    return new Promise((res,rej)=>{
      const s=document.createElement('script');
      s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      s.onload=res;s.onerror=()=>rej(new Error('Nie udało się pobrać silnika OCR. Sprawdź połączenie z internetem.'));
      document.head.appendChild(s);
    });
  }
  async function runOcr(){
    if(!currentDataUrl){status.textContent='Najpierw zrób zdjęcie lub wgraj skan kartki.';return;}
    const btn=$('ccScanOcr');btn.disabled=true;
    try{
      status.textContent='Przygotowuję obraz i pobieram silnik OCR (tylko pierwszy raz)…';
      await loadTesseract();
      const prepared=await preprocess(currentDataUrl);
      status.textContent='Odczytuję tekst po polsku… to może potrwać kilkanaście sekund.';
      const result=await Tesseract.recognize(prepared,'pol',{
        logger:m=>{if(m.status==='recognizing text')status.textContent='Odczytuję tekst po polsku… '+Math.round((m.progress||0)*100)+'%';}
      });
      const text=(result.data.text||'').trim();
      textEl.value=text;textEl.hidden=false;textLabel.hidden=false;saveTools.hidden=false;
      status.textContent=text?'Gotowe ✓ Sprawdź tekst, popraw błędy i zapisz do notatek strony.':'Nie odczytano tekstu. Spróbuj wyraźniejszego, prostego zdjęcia w lepszym świetle.';
      textEl.focus();
    }catch(e){
      status.textContent='OCR nie powiódł się: '+(e&&e.message?e.message:e)+' Możesz wpisać treść ręcznie w notatkach.';
    }finally{btn.disabled=false;}
  }
  $('ccScanOcr').addEventListener('click',runOcr);

  function saveNotes(value,msg){
    notes.value=value;
    try{localStorage.setItem(notesKey,value);}catch(e){}
    const s=document.getElementById('saved');if(s)s.textContent='Zapisano na tym urządzeniu ✓';
    status.textContent=msg;
    notes.scrollIntoView({behavior:'smooth',block:'center'});
  }
  $('ccScanAppend').addEventListener('click',()=>{
    const t=textEl.value.trim();if(!t){status.textContent='Brak tekstu do zapisania.';return;}
    const stamp=new Date().toLocaleString('pl-PL');
    const block='[Skan kartki '+stamp+']\n'+t;
    saveNotes(notes.value.trim()?notes.value.trim()+'\n\n'+block:block,'Dopisałem odczytany tekst do notatek tej strony ✓');
  });
  $('ccScanReplace').addEventListener('click',()=>{
    const t=textEl.value.trim();if(!t){status.textContent='Brak tekstu do zapisania.';return;}
    if(notes.value.trim()&&!confirm('Zastąpić obecne notatki tej strony tekstem ze skanu?'))return;
    saveNotes(t,'Notatki strony zastąpione tekstem ze skanu ✓');
  });
  $('ccScanCopy').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(textEl.value);status.textContent='Tekst skopiowany ✓';}
    catch(e){textEl.select();document.execCommand('copy');status.textContent='Tekst skopiowany ✓';}
  });
})();

/* ===== PREMIUM 2026-12-23 12:50 — najwyższy światowy standard klasy premium =====
   Uwagi Prezesa: okładki do wyboru, kalendarz na wierzchu, wytyczne w panelu bocznym,
   bez przycisku „w górę”, skan jako wyskakujące powiadomienie/modal,
   nowoczesna aplikacja z efektem wow. Treść stron 1:1 bez zmian. */
(function(){
  const isIndex=!pn;
  const main=document.querySelector('main');
  document.body.classList.add('cc-premium');
  /* --- bez przycisku w górę: usuń strzałki spoza Organizera --- */
  function dedupeUp(){
    document.querySelectorAll('button,a').forEach(el=>{
      const t=(el.textContent||'').trim();
      if(t==='↑'||t==='⬆'||/^w górę$/i.test(t)) el.remove();
    });
    document.querySelectorAll('#ccTop,#backToTopBtn,#luminaScrollTop,.lumina-scroll-top,.lumina-scroll-top-btn').forEach(el=>el.remove());
  }
  dedupeUp(); setTimeout(dedupeUp,800); setTimeout(dedupeUp,2500);
  /* --- panel boczny: wszystkie wytyczne tutaj, nie na stronie --- */
  const panel=document.getElementById('ccPanel');
  const actions=main?main.querySelector('.cc-actions'):null;
  if(panel){
    const guide=document.createElement('div');
    guide.className='cc-guide';
    guide.innerHTML=`
      <h3>Jak korzystać z Organizera</h3>
      <p><b>1. Wybierz okładkę</b> — Organizer kobiecy albo Organizer męski. Kliknięcie otwiera pierwszą stronę.</p>
      <p><b>2. Kalendarz</b> jest na stronie głównej Organizera — dotknij dnia, a otworzy się na pełnym ekranie.</p>
      <p><b>3. Kod QR</b> z kartki papierowej otwiera dokładnie tę samą stronę cyfrową.</p>
      <p><b>4. Skan kartki:</b> propozycja zeskanowania pojawi się dopiero przy pierwszym dniu Organizera (1 stycznia 2027, strona 22) — nie wcześniej. Otwiera aparat telefonu; treść kartki odczytuje się po polsku w Twojej przeglądarce i po sprawdzeniu zapisuje do notatek tej strony.</p>
      <p><b>5. Notatki</b> pod każdą stroną zapisują się automatycznie na tym urządzeniu.</p>
      <p><b>6. Pełny ekran:</b> dzień otwiera się na pełnym ekranie; strzałki i gest palcem przewracają kartki, dolna belka zostaje pod ręką.</p>
      <p><b>7. Kalendarz Google:</b> na stronie każdego dnia, po zalogowaniu Google/Lumina, w sekcji „Kalendarz Google” dodasz wydarzenie tego dnia i pobierzesz plan dnia. Lista wydarzeń nie pokazuje się na stronie głównej.</p>
      <div class="cc-paper-ad"><b>${CCIcon('book')} Wersja papierowa dostępna niebawem</b><span>Tu pojawi się reklama wydania papierowego, gdy tylko ruszy druk.</span></div>
      <h3>Udostępnij i wesprzyj</h3>`;
    const head=panel.querySelector('.cc-panel-head');
    if(head) head.insertAdjacentElement('afterend',guide); else panel.prepend(guide);
    if(actions) guide.appendChild(actions);
  }
  /* --- dolna nawigacja aplikacji --- */
  const base=isIndex?'':'../';
  document.querySelectorAll('.cc-appnav').forEach(el=>el.remove());
  const nav=document.createElement('nav');
  nav.className='cc-appnav'; nav.setAttribute('aria-label','Nawigacja Organizera');
  const FIRST_DAY_PAGE=22; /* Piątek 1 stycznia 2027 — początek pierwszego dnia */
  /* Ikony wyłącznie konturowe, bez widocznych opisów (Czarek 2026-12-27) */
  nav.innerHTML=`
    <a href="${base}" aria-label="Okładki" title="Okładki"><svg class="cc-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></a>
    <a href="${base}#kalendarz" aria-label="Kalendarz" title="Kalendarz"><svg class="cc-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></a>
    ${pn>=FIRST_DAY_PAGE?'<button type="button" id="ccNavScan" aria-label="Skan" title="Skan"><svg class="cc-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10"/></svg></button>':''}
    <button type="button" id="ccNavFull" aria-label="Pełny ekran i notatki" title="Pełny ekran"><svg class="cc-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
    <a href="https://polskieradio.cc/mess" aria-label="Czat LumiMess" title="Czat"><svg class="cc-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01"/></svg></a>
    <button type="button" id="ccNavPanel" aria-label="Panel" title="Panel"><svg class="cc-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>`;
    nav.style.gridTemplateColumns=`repeat(${nav.children.length},1fr)`;
  document.body.appendChild(nav);
  const edge=document.getElementById('ccEdge');
  document.getElementById('ccNavPanel').addEventListener('click',()=>{if(edge)edge.click();});
  /* --- skan: modal + wyskakujące powiadomienie (nie blok na stronie) --- */
  const scanBox=document.querySelector('.cc-scan');
  let modal=null;
  function openScan(){
    if(!scanBox){ location.href=base+'strona-0001/?skan=1'; return; }
    if(!modal){
      modal=document.createElement('div'); modal.className='cc-modal'; modal.id='ccScanModal';
      modal.innerHTML='<div class="cc-modal-card"><button type="button" class="cc-modal-x" aria-label="Zamknij">'+CCIcon('close')+'</button></div>';
      modal.querySelector('.cc-modal-card').appendChild(scanBox);
      document.body.appendChild(modal);
      modal.querySelector('.cc-modal-x').addEventListener('click',()=>modal.classList.remove('open'));
      modal.addEventListener('click',e=>{if(e.target===modal)modal.classList.remove('open');});
    }
    modal.classList.add('open');
  }
  const navScan=document.getElementById('ccNavScan'); if(navScan)navScan.addEventListener('click',openScan);
  if(scanBox){
    scanBox.remove(); /* z głównego widoku — żyje tylko w modalu */
    if(pn>=FIRST_DAY_PAGE && new URLSearchParams(location.search).get('skan')==='1') setTimeout(openScan,400);
    let shown=false; try{shown=sessionStorage.getItem('cc-scan-pop')==='1';}catch(e){}
    /* Propozycja zeskanowania dopiero przy pierwszym dniu (strona 22) — nie wcześniej (Prezes 2026-12-23 13:39) */
    if(pn===FIRST_DAY_PAGE && !shown && !document.body.classList.contains('cc-locked')){
      setTimeout(()=>{
        const pop=document.createElement('div'); pop.className='cc-pop'; pop.setAttribute('role','dialog');
        pop.innerHTML=`<div><b>${CCIcon('camera')} Masz kartkę papierową?</b><span>Zeskanuj ją — treść trafi do notatek tej strony.</span></div>
          <button type="button" id="ccPopScan">Zeskanuj</button><button type="button" id="ccPopLater" class="ghost">Później</button>`;
        document.body.appendChild(pop);
        requestAnimationFrame(()=>pop.classList.add('show'));
        const done=()=>{pop.classList.remove('show');setTimeout(()=>pop.remove(),350);try{sessionStorage.setItem('cc-scan-pop','1');}catch(e){}};
        pop.querySelector('#ccPopScan').addEventListener('click',()=>{done();openScan();});
        pop.querySelector('#ccPopLater').addEventListener('click',done);
        setTimeout(()=>{if(pop.isConnected)done();},14000);
      },1400);
    }
  }
  /* --- strona dnia: pasek postępu, czysty widok strony --- */
  if(pn&&main){
    const bar=document.createElement('div'); bar.className='cc-progress';
    bar.innerHTML=`<span style="width:${Math.max(1,Math.round(pn/1010*100))}%"></span>`;
    document.body.appendChild(bar);
    const userbar=main.querySelector('.cc-userbar'); if(userbar)userbar.remove();
  }
  /* --- strona główna: okładki + kalendarz na wierzchu (efekt wow) --- */
  if(isIndex&&main){
    document.body.classList.remove('cc-locked');
    const gate=document.getElementById('ccGate'); if(gate)gate.remove();
    const intro=main.querySelectorAll(':scope > h1, :scope > p.small, :scope > nav');
    intro.forEach(el=>el.classList.add('cc-hide'));
    const covers=[
      ['kobiecy','ORGANIZER','KOBIECY','Bliżej Boga 2027','„Twoje słowo jest lampą dla moich stóp…”','Ps 119,105','cover-women'],
      ['meski','ORGANIZER','MĘSKI','Bliżej Boga 2027','„Słowo Twoje, Panie, trwa na wieki…”','Ps 119,89','cover-men']
    ];
    const hero=document.createElement('section'); hero.className='cc-hero';
    hero.innerHTML=`
      <img class="cc-hero-logo" src="https://polskieradio.cc/images/cc-globe-flame-logo.png" alt="Christian Culture" width="76" height="76">
      <p class="cc-eyebrow">ORGANIZER BLIŻEJ BOGA • 2027</p>
      <h1>Bliżej Boga.<br>Bliżej ludzi.<br><em>Dzień po dniu.</em></h1>
      <h2 class="cc-choose">Wybierz swój Organizer</h2>
      <p class="cc-choose-sub">Organizer kobiecy czy Organizer męski? Kliknięcie okładki otwiera pierwszą stronę.</p>
      <div class="cc-covers" role="list" aria-label="Wybierz Organizer kobiecy albo Organizer męski">
      ${covers.map(c=>`<a class="cc-cover ${c[6]}" role="listitem" data-edition="${c[0]}" href="strona-0001/?edycja=${c[0]}" aria-label="Wybierz Organizer ${c[2].toLowerCase()} — otwórz pierwszą stronę">
        <span class="cc-cover-frame"><span class="cc-cover-orn">${CCIcon('sparkles')}</span>
        <b>${c[1]}</b><strong>${c[2]}</strong><i>${c[3]}</i>
        <span class="cc-cover-book">${CCIcon('book')}</span>
        <small>${c[4]}<br>— ${c[5]}</small>
        <span class="cc-cover-author">CEZARY ROGOWSKI</span></span>
        <span class="cc-cover-cta">Wybieram Organizer ${c[2].toLowerCase()} ${CCIcon('arrow')}</span></a>`).join('')}
      </div>
      <p class="cc-hero-note">Pełny dostęp po bezpłatnym zalogowaniu Google / Lumina. Wersja papierowa dostępna niebawem.</p>`;
    main.prepend(hero);
    hero.querySelectorAll('.cc-cover').forEach(a=>a.addEventListener('click',()=>{
      try{localStorage.setItem('organizer2027-edycja',a.dataset.edition);}catch(e){}
    }));
    /* kalendarz 2027 zbudowany ze spisu stron */
    const monthsGen=['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
    const monthsNom=['Styczeń','Luty','Marzec','Kwiecień','Maj','Czerwiec','Lipiec','Sierpień','Wrzesień','Październik','Listopad','Grudzień'];
    const dayLink={};
    document.querySelectorAll('#list li a').forEach(a=>{
      const m=a.textContent.match(/(\d{1,2})\s+(stycznia|lutego|marca|kwietnia|maja|czerwca|lipca|sierpnia|września|października|listopada|grudnia)\s+2027[^—]*—\s+początek/);
      if(m) dayLink[monthsGen.indexOf(m[2])+'-'+parseInt(m[1])]=a.getAttribute('href');
    });
    const cal=document.createElement('section'); cal.className='cc-cal'; cal.id='kalendarz';
    cal.innerHTML=`<div class="cc-cal-head"><button type="button" id="ccCalPrev" aria-label="Poprzedni miesiąc">${CCIcon('chevL')}</button>
      <h2 id="ccCalTitle"></h2><button type="button" id="ccCalNext" aria-label="Następny miesiąc">${CCIcon('chevR')}</button></div>
      <div class="cc-cal-week"><span>Nd</span><span>Pn</span><span>Wt</span><span>Śr</span><span>Cz</span><span>Pt</span><span class="sat">Sb</span></div>
      <div class="cc-cal-grid" id="ccCalGrid"></div>
      <p class="cc-cal-note">Dotknij dnia, aby otworzyć go na pełnym ekranie. Tydzień od niedzieli do Szabatu; soboty oznaczone złotą kropką.</p>`;
    hero.insertAdjacentElement('afterend',cal);
    let cur=new Date().getFullYear()===2027?new Date().getMonth():0;
    function renderCal(){
      cal.querySelector('#ccCalTitle').textContent=monthsNom[cur]+' 2027';
      const first=new Date(2027,cur,1), days=new Date(2027,cur+1,0).getDate();
      const offset=first.getDay(); let html=''; /* tydzień biblijny: niedziela pierwsza, sobota (Szabat) siódma */
      for(let i=0;i<offset;i++)html+='<span class="cc-cal-empty"></span>';
      const today=new Date();
      for(let d=1;d<=days;d++){
        const dow=new Date(2027,cur,d).getDay(), href=dayLink[cur+'-'+d];
        const isToday=today.getFullYear()===2027&&today.getMonth()===cur&&today.getDate()===d;
        html+=href?`<a class="cc-cal-day${dow===6?' sat':''}${isToday?' today':''}" href="${href}?pelny=1" aria-label="${d} ${monthsGen[cur]} 2027">${d}${dow===6?'<i></i>':''}</a>`
                   :`<span class="cc-cal-day off">${d}</span>`;
      }
      cal.querySelector('#ccCalGrid').innerHTML=html;
    }
    cal.querySelector('#ccCalPrev').addEventListener('click',()=>{cur=(cur+11)%12;renderCal();});
    cal.querySelector('#ccCalNext').addEventListener('click',()=>{cur=(cur+1)%12;renderCal();});
    renderCal();
    if(location.hash==='#kalendarz') setTimeout(()=>cal.scrollIntoView({behavior:'smooth'}),300);
    /* spis stron: zwinięty, wyszukiwarka zostaje */
    const list=document.getElementById('list');
    if(list){
      const det=document.createElement('details'); det.className='cc-allpages';
      det.innerHTML='<summary>Wszystkie strony</summary>';
      list.parentNode.insertBefore(det,list); det.appendChild(list);
      const q=document.getElementById('q');
      if(q)q.addEventListener('input',()=>{det.open=q.value.trim().length>0;});
    }
  }
})();

/* Święta biblijne 2027 poza Szabatem (Trzecia Księga Mojżeszowa 23) — naprawa 2026-12-27.
   Daty wg kalendarza hebrajskiego (liczenie izraelskie); święto zaczyna się o zachodzie dnia poprzedniego. */
(function ccFeasts2027(){
  var F={'21-4':'PASCHA (Pesach) — wieczór 14 Nisan • Trzecia Księga Mojżeszowa 23,5',
  '22-4':'ŚWIĘTO PRZAŚNIKÓW — 1. dzień, święte zgromadzenie • Trzecia Księga Mojżeszowa 23,6–7',
  '23-4':'ŚWIĘTO PRZAŚNIKÓW — 2. dzień','24-4':'ŚWIĘTO PRZAŚNIKÓW — 3. dzień',
  '25-4':'ŚWIĘTO PRZAŚNIKÓW — 4. dzień','26-4':'ŚWIĘTO PRZAŚNIKÓW — 5. dzień',
  '27-4':'ŚWIĘTO PRZAŚNIKÓW — 6. dzień',
  '28-4':'ŚWIĘTO PRZAŚNIKÓW — 7. dzień, święte zgromadzenie • Trzecia Księga Mojżeszowa 23,8',
  '11-6':'ŚWIĘTO TYGODNI (Pięćdziesiątnica, Szawuot) • Trzecia Księga Mojżeszowa 23,15–21',
  '2-10':'ŚWIĘTO TRĄBEK (1 Tiszri) • Trzecia Księga Mojżeszowa 23,23–25',
  '11-10':'DZIEŃ POJEDNANIA (Jom Kippur, 10 Tiszri) • Trzecia Księga Mojżeszowa 23,26–32',
  '16-10':'ŚWIĘTO NAMIOTÓW (Sukkot) — 1. dzień, święte zgromadzenie • Trzecia Księga Mojżeszowa 23,33–35',
  '17-10':'ŚWIĘTO NAMIOTÓW — 2. dzień','18-10':'ŚWIĘTO NAMIOTÓW — 3. dzień',
  '19-10':'ŚWIĘTO NAMIOTÓW — 4. dzień','20-10':'ŚWIĘTO NAMIOTÓW — 5. dzień',
  '21-10':'ŚWIĘTO NAMIOTÓW — 6. dzień','22-10':'ŚWIĘTO NAMIOTÓW — 7. dzień',
  '23-10':'ÓSMY DZIEŃ — święte zgromadzenie • Trzecia Księga Mojżeszowa 23,36'};
  window.__ccFeasts2027=F;
  var M={'stycznia':1,'lutego':2,'marca':3,'kwietnia':4,'maja':5,'czerwca':6,'lipca':7,'sierpnia':8,'września':9,'października':10,'listopada':11,'grudnia':12};
  function run(){
    var h=document.querySelector('h1');
    var m=h.textContent.match(/(\d+)\s+(\S+)\s+2027/);
    if(h&&m&&M[m[2]]&&F[m[1]+'-'+M[m[2]]]&&!document.querySelector('.cc-feast')){
      var p=document.createElement('p');p.className='cc-feast';
      p.style.cssText='background:#ff7a00;color:#111;font-weight:700;padding:.7rem 1rem;border-radius:.6rem;text-align:center';
      p.innerHTML='ŚWIĘTO BIBLIJNE: '+F[m[1]+'-'+M[m[2]]]+'<br><small>Święta rozpoczynają się o zachodzie słońca dnia poprzedniego.</small>';
      h.after(p); document.title=h.textContent.trim()+' • '+F[m[1]+'-'+M[m[2]]].split(' • ')[0];
    }
    /* Święta jako dodatek w panelu Organizera (Czarek 2026-12-27):
       nie są domyślnie widoczne na stronie — rozwijają się po kliknięciu w panelu. */
    var panel=document.getElementById('ccPanel');
    if(panel&&!panel.querySelector('.cc-feasts-panel')){
      var d=document.createElement('details');d.className='cc-feasts-panel';
      d.setAttribute('aria-label','Święta biblijne 2027 — dodatek');
      var rows=Object.keys(F).map(function(k){var a=k.split('-');return '<li>'+a[0]+'.'+('0'+a[1]).slice(-2)+'.2027 — '+F[k]+'</li>';}).join('');
      d.innerHTML='<summary>Święta biblijne 2027 — dodatek</summary><p class="small">Poza cotygodniowym Szabatem — z Trzeciej Księgi Mojżeszowej 23. Święta rozpoczynają się o zachodzie słońca dnia poprzedniego.</p><ul>'+rows+'</ul>';
      var head=panel.querySelector('.cc-panel-head');
      if(head)head.after(d);else panel.prepend(d);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();



/* Czyszczenie technicznych napisów (Czarek 2026-12-27): bez Lewa/Prawa,
   bez „Strona X z 1010”, bez „1:1 strony papierowej” i podobnych. */
(function ccCleanLabels(){
  function clean(){
    document.title=document.title.replace(/\s*\((lewa|prawa)\)/gi,'').replace(/\s*—\s*(lewa|prawa)(?=\s*•|\s*$)/gi,'').replace(/\s*•\s*Strona \d+/gi,'');
    document.querySelectorAll('header a').forEach(function(a){if(/Spis\s+1010/i.test(a.textContent))a.remove();});
    document.querySelectorAll('main p.small, main p').forEach(function(p){
      if(/^\s*Strona \d+ z 1010\b/i.test(p.textContent)||/odpowiednik 1:1 strony papierowej/i.test(p.textContent)||/^Kod QR ze strony papierowej prowadzi/i.test(p.textContent.trim()))p.remove();
    });
    document.querySelectorAll('h1,h2,label,summary,figcaption,#list a').forEach(function(el){
      if(el.children.length===0)el.textContent=el.textContent.replace(/\s*\((lewa|prawa)\)/gi,'').replace(/\s*—\s*(lewa|prawa)\s*$/i,'').replace(/\s*\(1010\)/g,'').replace(/do strony \d+/i,'');
    });
    document.querySelectorAll('img[alt]').forEach(function(im){im.alt=im.alt.replace(/\s*\((lewa|prawa)\)/gi,'').replace(/\s*—\s*strona \d+/gi,'');});
  }
  clean();document.addEventListener('DOMContentLoaded',clean);setTimeout(clean,300);setTimeout(clean,1200);
})();

/* Natywne strony HTML (Czarek 2026-12-27): pełny ekran i kropki obsługuje
   native.js na prawdziwej stronie — bez obrazkowych nakładek fullscreen.js/dots.js.
   Pełny ekran i czat są ikonami w dolnej belce, bez pływających przycisków. */
(function(){if(document.querySelector('script[src*="cc-favorites.js"]'))return;var s=document.createElement('script');s.src='/js/cc-favorites.js?v=20261227-organizer6';s.defer=true;document.head.appendChild(s);})();
(function(){var s=document.createElement('script');s.src=(pn?'../':'')+'assets/bottombar.js?v=20261227-1315';document.head.appendChild(s);})();

/* Napis „Spis 1010 stron” usunięty z górnej belki (Czarek 2026-12-27) */
(function(){document.querySelectorAll('header a').forEach(function(a){if(a.textContent.trim()==='Spis 1010 stron')a.remove();});})();

/* Integracja z Kalendarzem Google dla zalogowanego użytkownika */
(function(){var s=document.createElement('script');s.src=(pn?'../':'')+'assets/google-calendar.js?v=20261227-gcal-dayonly1';s.defer=true;document.head.appendChild(s);})();
