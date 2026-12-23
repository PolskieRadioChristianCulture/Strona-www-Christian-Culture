/* Stopka usunięta na polecenie Prezesa 2026-12-23 */
(function ccRemoveFooter(){var f=document.querySelector('footer');if(f)f.remove();})();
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
      <a class="cc-scan-main cc-gate-scan" href="/lumina-login.html?redirect=${encodeURIComponent(here)}">📷 Zeskanuj stronę Organizera papierowego</a>
      <p class="small">Przycisk skanowania jest na górze każdej strony po zalogowaniu — dotknij go, a w telefonie otworzy się aparat/skaner.</p>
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
    <h2>📷 Zeskanuj stronę Organizera papierowego</h2>
    <p class="small">Dotknij przycisku — na telefonie automatycznie otworzy się aparat/skaner. Zeskanuj aktualną stronę papierową (strona ${pn}), a jej treść zostanie automatycznie odczytana po polsku <b>w Twojej przeglądarce</b> (OCR, bezpłatnie, zdjęcie nie jest wysyłane na serwer) i po sprawdzeniu zapisana do notatek tej strony na tym urządzeniu.</p>
    <div class="cc-scan-actions">
      <button type="button" class="cc-scan-btn cc-scan-main" id="ccScanMainBtn">📷 Zeskanuj stronę Organizera papierowego</button><input type="file" id="ccScanCam" accept="image/*" capture="environment" hidden>
      <label class="cc-scan-btn ghost">🖼 Wgraj skan / zdjęcie<input type="file" id="ccScanFile" accept="image/*" hidden></label>
    </div>
    <img id="ccScanPreview" alt="Podgląd skanu kartki" hidden>
    <div class="cc-scan-actions" id="ccScanTools" hidden>
      <button type="button" id="ccScanRotate" class="ghost">↻ Obróć</button>
      <button type="button" id="ccScanOcr">🔎 Odczytaj tekst (OCR PL)</button>
      <button type="button" id="ccScanDelete" class="ghost">Usuń skan</button>
    </div>
    <p class="small" id="ccScanStatus" role="status"></p>
    <label for="ccScanText" id="ccScanTextLabel" hidden>Odczytany tekst — sprawdź i popraw przed zapisem</label>
    <textarea id="ccScanText" hidden placeholder="Tu pojawi się tekst odczytany ze skanu…"></textarea>
    <div class="cc-scan-actions" id="ccScanSaveTools" hidden>
      <button type="button" id="ccScanAppend">✓ Dopisz do notatek strony</button>
      <button type="button" id="ccScanReplace" class="ghost">Zastąp notatki tym tekstem</button>
      <button type="button" id="ccScanCopy" class="ghost">Kopiuj tekst</button>
    </div>
    <p class="small">Wskazówka: najlepiej działa wyraźne, proste zdjęcie w dobrym świetle i tekst drukowany. Pismo odręczne OCR odczytuje słabiej — zawsze sprawdź wynik. Notatki i skan zapisują się na tym urządzeniu; synchronizacja telefon–komputer wymaga konta Lumina (osobny etap).</p>
    <div class="cc-paper-ad" aria-label="Wersja papierowa">
      <b>📖 Organizer Bliżej Boga 2027 — wersja papierowa dostępna niebawem</b>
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
