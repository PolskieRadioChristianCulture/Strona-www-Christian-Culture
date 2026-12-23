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
