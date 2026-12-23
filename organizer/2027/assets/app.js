const pn=parseInt(document.body.dataset.page||'0');
function setImg(el,n){const go=()=>{el.src=window.PAGE_IMGS[n]};if(window.PAGE_IMGS&&window.PAGE_IMGS[n])go();else{const s=document.createElement('script');s.src='../assets/data/strona-'+String(n).padStart(4,'0')+'.js';s.onload=go;document.head.appendChild(s);}}
const mainImg=document.getElementById('pageimg');if(mainImg&&pn)setImg(mainImg,pn);
const ta=document.getElementById('notes');
if(ta&&pn){const k='organizer2027-strona-'+pn;ta.value=localStorage.getItem(k)||'';
ta.addEventListener('input',()=>{localStorage.setItem(k,ta.value);document.getElementById('saved').textContent='Zapisano na tym urządzeniu \u2713';});}
if(new URLSearchParams(location.search).get('widok')==='rozkladowka'&&pn){
 const left=pn%2===0?pn:pn-1; if(left>=2&&left<1010){
  document.querySelector('main').classList.add('wide');
  document.getElementById('spread').innerHTML=[left,left+1].map(n=>
   `<figure style="margin:0"><img class="pageimg" data-n="${n}" alt="Strona ${n}"><figcaption class="small">Strona ${n} \u2022 ${n%2===0?'lewa \u2014 pocz\u0105tek':'prawa \u2014 koniec'}</figcaption></figure>`).join('');
  document.querySelectorAll('#spread img').forEach(el=>setImg(el,parseInt(el.dataset.n)));
  document.getElementById('single').style.display='none';}}
const q=document.getElementById('q');
if(q){q.addEventListener('input',()=>{const v=q.value.toLowerCase();document.querySelectorAll('#list li').forEach(li=>{li.style.display=li.dataset.t.includes(v)||li.textContent.toLowerCase().includes(v)?'':'none';});});}

/* ===== Ekosystem Christian Culture: logowanie Google/Lumina + standardowe elementy ===== */
(function(){
  const ORG='https://polskieradio.cc/organizer/2027';
  const here=location.pathname+location.search;
  function loggedUser(){
    try{
      const keys=['lumina_current_user','lumina_current_user_profile','lumina_my_profile','lumina_user_session'];
      for(const k of keys){const v=localStorage.getItem(k); if(v&&v.length>2&&v!=='null'&&v!=='undefined') return v;}
      if(localStorage.getItem('lumina_current_user_slug')||localStorage.getItem('lumina_user_email')) return 'lumina';
    }catch(e){}
    return null;
  }
  const user=loggedUser();
  const shareData={title:'Organizer Bliżej Boga 2027 — Christian Culture',text:'Organizer Bliżej Boga 2027 — 1010 stron 1:1 na telefon i komputer. Dzień na rozkładówce, sobota SZABAT. Zobacz:',url:ORG};
  async function share(toFriend){
    const data=toFriend?{title:shareData.title,text:'Cześć! Wysyłam Ci Organizer Bliżej Boga 2027 — 1010 stron 1:1 na telefon i komputer:',url:ORG}:shareData;
    try{ if(navigator.share){await navigator.share(data); return;} }catch(e){ if(e&&e.name==='AbortError') return; }
    if(toFriend){ location.href='mailto:?subject='+encodeURIComponent(data.title)+'&body='+encodeURIComponent(data.text+' '+data.url); return; }
    try{ await navigator.clipboard.writeText(data.text+' '+data.url); toast('Link skopiowany — udostępniamTO ✓'); }
    catch(e){ prompt('Skopiuj link:',data.url); }
  }
  let toastEl;
  function toast(msg){ if(!toastEl){toastEl=document.createElement('div');toastEl.className='cc-toast';document.body.appendChild(toastEl);} toastEl.textContent=msg; toastEl.classList.add('show'); setTimeout(()=>toastEl.classList.remove('show'),2600); }

  const links=[
    ['📻 Radio Christian Culture','https://polskieradio.cc'],
    ['📌 Tablica','https://polskieradio.cc/Tablica'],
    ['📖 Biblia Christian Culture','https://polskieradio.cc/biblia-christian-culture'],
    ['✨ LUMINA','https://polskieradio.cc/lumina'],
    ['💬 LumiMess — czat','https://polskieradio.cc/mess'],
    ['🙏 Błogosławieństwo z imieniem','https://polskieradio.cc/blogoslawienstwo'],
    ['🎂 Kartki urodzinowe','https://polskieradio.cc/kartki'],
    ['🎲 Rozrywka i Biblionerzy','https://polskieradio.cc/rozrywka'],
    ['❤️ Fundacja','https://polskieradio.cc/fundacja'],
    ['🤝 Centrum Pomocy','https://polskieradio.cc/centrum-pomocy'],
    ['🧡 wspieramTO','https://polskieradio.cc/wspieramto']
  ];
  const ui=document.createElement('div');
  ui.innerHTML=`
  <div class="cc-actions" role="navigation" aria-label="Akcje Organizera">
    <button type="button" id="ccShare">udostępniamTO</button>
    <a id="ccSupport" href="https://polskieradio.cc/wspieramto">wspieramTO</a>
    <button type="button" id="ccFriend" class="ghost">✉ Wyślij Organizer znajomemu</button>
    <button type="button" id="ccCopy" class="ghost">Kopiuj link</button>
  </div>
  <button type="button" id="ccEdge" aria-label="Panel zasobów ekosystemu Christian Culture" aria-expanded="false">☰<span>CC</span></button>
  <aside id="ccPanel" aria-label="Zasoby ekosystemu Christian Culture">
    <div class="cc-panel-head"><b>Ekosystem Christian Culture</b><button type="button" id="ccClose" aria-label="Zamknij panel">✕</button></div>
    ${links.map(l=>`<a href="${l[1]}">${l[0]}</a>`).join('')}
    <p class="small">Organizer Bliżej Boga 2027 • 1010 stron 1:1 • polskieradio.cc/organizer</p>
  </aside>
  <div id="ccScrim"></div>
  <button type="button" id="ccTop" aria-label="Przewiń w górę">↑</button>
  <a id="ccMess" href="https://polskieradio.cc/mess" aria-label="Czat LumiMess">💬<span>LumiMess</span></a>`;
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
  const topBtn=document.getElementById('ccTop');
  addEventListener('scroll',()=>{topBtn.classList.toggle('show',scrollY>400);},{passive:true});
  topBtn.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));

  if(!user){
    document.body.classList.add('cc-locked');
    const gate=document.createElement('div');
    gate.id='ccGate';
    gate.innerHTML=`<div class="cc-gate-card">
      <img src="https://polskieradio.cc/images/cc-globe-flame-logo.png" alt="Christian Culture" width="72" height="72">
      <h2>Organizer Bliżej Boga 2027</h2>
      <p>1010 stron 1:1 na telefon, urządzenia mobilne i komputer (Windows i Mac).<br>
      <b>Pełny dostęp po zalogowaniu Google / Lumina</b> — bezpłatnie.</p>
      <a class="cc-login" href="/lumina-login.html?redirect=${encodeURIComponent(here)}">Zaloguj Google / Lumina →</a>
      <p class="small">Nie masz konta? Zalogowanie Google utworzy je bezpłatnie w LUMINA.<br>
      Po zalogowaniu wrócisz dokładnie na tę stronę Organizera.</p>
      <div class="cc-actions cc-gate-actions">
        <button type="button" id="ccGateShare">udostępniamTO</button>
        <a href="https://polskieradio.cc/wspieramto">wspieramTO</a>
        <button type="button" id="ccGateFriend" class="ghost">✉ Wyślij znajomemu</button>
      </div>
    </div>`;
    document.body.appendChild(gate);
    document.getElementById('ccGateShare').addEventListener('click',()=>share(false));
    document.getElementById('ccGateFriend').addEventListener('click',()=>share(true));
  } else {
    const bar=document.createElement('p');
    bar.className='small cc-userbar';
    bar.textContent='✓ Zalogowano Google / Lumina — pełny dostęp do Organizera (1010 stron).';
    if(main) main.insertAdjacentElement('afterbegin',bar);
  }
})();
