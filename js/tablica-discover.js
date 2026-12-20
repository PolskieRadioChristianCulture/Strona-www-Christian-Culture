(async () => {
  'use strict';
  const fast=document.querySelector('.hub-fast');
  if(!fast) return;
  const get=async path=>{
    const r=await fetch('/data/'+path+'.json');
    if(!r.ok) throw Error(path);
    return r.json();
  };
  const [book,tv,profiles]=await Promise.all(['tablica-katalog','cc-channels','wizytowki-katalog'].map(key=>get(key).catch(()=>null)));
  const rows=[];
  const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l');
  function add(section,name,url,label,image,extra='',filters=[label]){
    if(!name || !url || !/^(?:\/(?!\/)|https:\/\/)/.test(url)) return;
    rows.push({section,name,url,label,image,filters,terms:fold([section,name,label,extra,...filters].join(' '))});
  }
  for(const s of window.CCRadioStations||[]) add('Radio',s.name,'/stacje/?station='+encodeURIComponent(s.id)+'&lang=pl','Stacje radiowe',s.logo);
  for(const c of tv?.channels||[]) add('Telewizja',c.title,c.url,c.kind==='broadcast'?'Kanały nadawcze':'Portale CCN',c.image,'kanał '+c.number);
  for(const c of profiles?.karty||[]){
    const groups=profiles.kategorie.filter(g=>c.cats.includes(g.id)).map(g=>g.nazwa);
    add('Wizytówki',c.title,c.href==='/osobowoscplus'?'/lumina.osobowoscplus':c.href,c.eyebrow||groups[0],c.img,c.kw,groups);
  }
  for(const x of book||[]) add('Odkrywaj',x.name,x.url,x.label);
  if(!rows.length) return;
  window.ccBoardDirectory=rows;
  window.dispatchEvent(new Event('cc-directory-ready'));
  const el=(parent,tag,text='',cls='')=>{
    const x=document.createElement(tag);x.textContent=text;x.className=cls;parent.append(x);return x;
  };
  const btn=(p,label,fn,cls='')=>{
    const b=el(p,'button',label,cls);b.type='button';b.onclick=fn;return b;
  };
  const titles=['Radio','Telewizja','Wizytówki','Odkrywaj'];
  const fallback=['/stacje/','/kanaly','/wizytowki','/katalog/'];
  const box=document.createElement('section');
  box.className='cc-shelf';box.dataset.hubModule='discover';box.setAttribute('aria-label','Odkrywaj Christian Culture');
  fast.before(box);
  const tabs=el(box,'div','','ds-tabs');
  const rail=el(box,'div','','ds-rail');
  rail.setAttribute('aria-label','Przewijane karty');rail.setAttribute('role','group');
  const foot=el(box,'div','','ds-foot');
  const dialog=el(document.body,'dialog','','cc-index');
  dialog.setAttribute('aria-label','Katalog Christian Culture');
  const top=el(dialog,'div','','ds-top');
  const heading=el(top,'h2');
  btn(top,'Zamknij',()=>dialog.close());
  const tools=el(dialog,'div','','ds-tools');
  const search=el(tools,'input');search.type='search';search.placeholder='Szukaj w katalogu';search.setAttribute('aria-label',search.placeholder);
  const filter=el(tools,'select');filter.setAttribute('aria-label','Filtruj według kategorii');
  const shortcuts=el(dialog,'div','','ds-links');
  const count=el(dialog,'small');count.setAttribute('role','status');
  const list=el(dialog,'div','','ds-list');
  const viewer=el(document.body,'dialog','','cc-index ds-viewer');
  viewer.setAttribute('aria-label','Odtwarzacz Christian Culture');
  const bar=el(viewer,'div','','ds-top');
  const open=el(bar,'a','Otwórz na pełnej stronie');
  btn(bar,'Zamknij',()=>viewer.close());
  viewer.onclose=()=>viewer.querySelector('iframe')?.remove();
  function card(parent,row){
    const a=el(parent,'a','','ds-item');
    a.href=row.url;
    if(row.image && /^\/(?!\/)/.test(row.image)){
      const img=el(a,'img');img.alt='';img.loading='lazy';img.src=row.image;img.onerror=()=>img.remove();
    }
    const meta=el(a,'span');
    el(meta,'small',row.label);
    el(meta,'strong',row.name);
    if(row.section==='Radio'||row.label==='Kanały nadawcze'){
      a.setAttribute('aria-haspopup','dialog');
      a.onclick=e=>{
        if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey) return;
        e.preventDefault();
        const audio=document.querySelector('#radioAudio');
        if(!audio.paused) document.querySelector('#radioPlay').click();
        open.href=row.url;
        const frame=el(viewer,'iframe');
        frame.title=row.name;frame.allow='fullscreen; autoplay; picture-in-picture';frame.src=row.url;
        viewer.showModal();
      };
    }
  }
  let active='',paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const all=btn(foot,'Wszystkie',()=>show(active),'ds-all');
  function move(dir){
    const step=rail.children[1]?.offsetLeft-rail.firstChild?.offsetLeft||rail.clientWidth;
    const end=rail.scrollWidth-rail.clientWidth;
    const next=dir>0 && rail.scrollLeft>=end-2?0:dir<0 && rail.scrollLeft<=2?end:rail.scrollLeft+step*dir;
    rail.scrollTo({left:next,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  const pause=btn(foot,'',()=>setPause(!paused));
  function setPause(stop){
    paused=stop;pause.dataset.state=paused?'play':'pause';
    pause.title=paused?'Włącz przewijanie':'Zatrzymaj przewijanie';
    pause.setAttribute('aria-label',pause.title);
  }
  setPause(paused);
  for(const dir of [-1,1]){
    const b=btn(foot,dir<0?'‹':'›',()=>{setPause(true);move(dir)});
    b.setAttribute('aria-label',dir<0?'Poprzednie':'Następne');
  }
  function select(name){
    active=name;
    for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.textContent===name));
    rail.replaceChildren();
    const group=rows.filter(r=>r.section===name);
    if(name==='Odkrywaj'){
      for(const label of new Set(group.map(r=>r.label))){
        const category=btn(rail,'',()=>{show(name);filter.value=label;render()},'ds-item ds-category');
        const meta=el(category,'span');
        el(meta,'small','Przeglądaj dział');
        el(meta,'strong',label);
      }
    }else for(const r of group)card(rail,r);
    rail.scrollLeft=0;
    all.textContent=name==='Odkrywaj'?'Pełny katalog':'Wszystkie ('+group.length+')';
    if(!group.length)el(rail,'span','Otwórz pełny katalog');
  }
  for(const t of titles) btn(tabs,t,()=>{setPause(true);select(t)});
  function render(){
    const terms=fold(search.value.trim()).split(/\s+/);
    const seen=new Set();
    const matches=rows.filter(r=>(!filter.value||r.section===filter.value||r.filters.includes(filter.value))&&terms.every(w=>r.terms.includes(w))).filter(r=>{if(seen.has(r.url))return false;seen.add(r.url);return true});
    list.replaceChildren();
    for(const row of matches)card(list,row);
    count.textContent=matches.length?'Wyniki · '+matches.length:'Brak wyników. Zmień kategorię lub wpisz krótszą nazwę.';
    list.scrollTop=0;
  }
  function show(name){
    setPause(true);
    if(!rows.some(r=>r.section===name)){location.href=fallback[titles.indexOf(name)];return;}
    document.querySelector('.hub-drawer[open]')?.close();
    heading.textContent='Odkrywaj CC';
    search.value='';filter.replaceChildren();
    const options=new Set([...titles,...rows.flatMap(r=>r.filters)]);
    el(filter,'option','Cały katalog').value='';
    for(const value of options)el(filter,'option',value).value=value;
    filter.value=name==='Odkrywaj'?'':name;
    shortcuts.replaceChildren();
    const link=el(shortcuts,'a',['Wszystkie stacje','Programy i kanały','Katalog wizytówek','Katalog CC'][titles.indexOf(name)]);
    link.href=fallback[titles.indexOf(name)];
    render();dialog.showModal();
  }
  filter.onchange=search.oninput=render;
  btn(document.querySelector('.hub-directory'),'Odkrywaj · pełny katalog',()=>show('Odkrywaj'),'hub-btn');
  btn(document.querySelector('.hub-radio'),'Wybierz stację',()=>show('Radio'),'hub-btn');
  btn(document.querySelector('.hub-tv'),'Wszystkie kanały',()=>show('Telewizja'),'hub-btn');
  rail.addEventListener('pointerdown',()=>setPause(true));
  rail.addEventListener('focusin',()=>setPause(true));
  rail.addEventListener('wheel',()=>setPause(true),{passive:true});
  select(titles.find(t=>rows.some(r=>r.section===t)));
  setInterval(()=>{
    if(paused||document.hidden||document.querySelector('dialog[open]')||box.matches(':hover,:focus-within'))return;
    const r=rail.getBoundingClientRect();
    if(r.top>=0&&r.bottom<=innerHeight)move(1);
  },8000);
})();
