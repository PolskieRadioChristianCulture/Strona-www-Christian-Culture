/* Tablica CC – public navigation and daily modules. No user messages in telemetry. */
(() => {
  'use strict';
  if (document.currentScript.dataset.hub !== 'on') return;
  const $ = (s, root=document) => root.querySelector(s);
  const side = $('.side'), rail = $('.rail'), posts = $('#posts'), bottom = $('.bottomnav');
  const mobile = matchMedia('(max-width:900px)'), narrow = matchMedia('(max-width:1180px)');
  const radio = '/stacje/?station=poland&lang=pl', bible = '/biblia-christian-culture/psalmy/';
  const groups = [
    ['Moja przestrzeń',[
      ['Moja Tablica','/Tablica'],['Pionowe Rolki','/rolki'],['Zapisane materiały','saved'],
      ['Ostatnio oglądane','recent'],['Mój profil','/profil'],['Wspólnota Lumina','/lumina'],['LUMI Messenger','/mess']]],
    ['Biblia i rozwój duchowy',[
      ['Słowo na dziś','/werset-dnia'],['Biblia Christian Culture',bible],['Biblia Audio','/biblia-audio/'],
      ['Scrolluj Biblię','/sba/'],['Akademia Biblijna','/akademia'],['Wyszukiwarka biblijna','/mojabiblia'],
      ['Modlitwa i intencje','help'],['Świadectwa wiary','/swiadectwa/'],['Pytania o Boga i wiarę','/pytania-o-boga']]],
    ['Media Christian Culture',[
      ['Radio 24/7',radio],['Telewizja Christian Culture','/cctv24'],['Transmisje na żywo','/master-live'],
      ['Ramówka','/program'],['Podcasty i audycje','/podcasty'],['Muzyka i uwielbienie','/music'],
      ['Filmy i seriale','/vod'],['Archiwum audycji','/audioteka'],['Wiadomości CCN','/news']]],
    ['Rodzina i pokolenia',[
      ['Dla dzieci','/kids/'],['Kolorowanki do wydruku','/kids/#kolorowanki'],['Dla młodzieży · The Journal','/the-journal'],
      ['Wsparcie dla nastolatków','/nastolatki'],['Małżeństwo i relacje','/komunikacja-w-malzenstwie'],
      ['Rodzina i wychowanie','/rodzina/'],['Dla seniorów','/senior'],['Zdrowie i rozwój','/zdrowy-styl-zycia']]],
    ['Rozrywka i kultura',[
      ['Gry biblijne','/rozrywka/'],['Biblionerzy','/rozrywka/biblionerzy/'],['THE WORD · Wędrówka przez Biblię','/The_Word/'],
      ['Kartki z błogosławieństwem','/kartki/'],['Kultura i sztuka','/kultura'],['Bezpłatne materiały','/pobierz/']]],
    ['Wydawnictwo Christian Culture',[
      ['Sklep','/sklep'],['Książki i e-booki','/biblioteka'],['Książki Cezarego Rogowskiego','/ksiazki-autora'],
      ['CC Worldwide · English','/cc-worldwide/'],['Audiobooki','/audioteka']]],
    ['Misja i zaangażowanie',[
      ['Fundacja','/fundacja/'],['Centrum Christian Culture','/CKKC/'],['Misja światowa','/misje'],
      ['Wolontariat','/wolontariat'],['Partnerstwo','/wspolpraca'],['WspieramTO','/wspieramto'],['NiosęTO','/niose-to/'],
      ['Jak wspierać','/wspieraj'],['Transparentność · status Fundacji','/fundacja/#status'],['Poznaj nas','/o-nas'],['Kontakt','contact']]]
  ];
  const node = (parent,tag,text='',cls='') => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    if (parent) parent.append(el);
    return el;
  };
  function button(parent,text,fn,cls='hub-btn'){
    const el=node(parent,'button',text,cls);
    el.type='button';
    el.addEventListener('click',fn);
    return el;
  }
  function link(parent,text,url,cls='hub-link'){
    const el=node(parent,'a',text,cls);
    el.href=url;
    return el;
  }
  const pl = date => date.toLocaleDateString('pl-PL',{day:'numeric',month:'long',year:'numeric'});
  function warsaw(){
    const parts = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw',dateStyle:'short',timeStyle:'medium'}).format(new Date());
    return new Date(parts.replace(' ','T'));
  }
  const dayKey = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const dayNumber = d => (Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,1))/86400000;
  async function json(path){
    const res=await fetch(path,{cache:'no-cache'});
    if (!res.ok) throw Error(path);
    return res.json();
  }
  function script(path){
    return new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.src=path; s.onload=resolve; s.onerror=reject; document.head.append(s);
    });
  }
  async function share(btn,title,path,body=''){
    const url=new URL(path,location.origin).href;
    try {
      if (navigator.share) return await navigator.share({title,text:body || title,url});
      await navigator.clipboard.writeText([body,url].filter(Boolean).join('\n'));
      btn.textContent='Skopiowano';
      setTimeout(()=>btn.textContent='Udostępnij',2400);
    } catch(err){ if(err.name!=='AbortError') window.prompt('Skopiuj odnośnik',url); }
  }
  function moduleInfo(el){
    const box=el.closest('[data-hub-module]');
    if (!box) return {};
    return {module_id:box.dataset.hubModule,panel:box.closest('dialog')?'menu':box.closest('.side')?'left':box.closest('.rail')?'right':box.closest('.bottomnav')?'bottom':'feed',
      position:1+[...box.parentElement.children].indexOf(box),device_type:mobile.matches?'mobile':narrow.matches?'tablet':'desktop'};
  }
  function event(name,el,more={}){
    if (typeof window.gtag==='function') window.gtag('event',name,{...moduleInfo(el),...more});
  }
  function measure(el,id){ el.dataset.hubModule=id; return el; }
  const viewed=new WeakSet();
  const observer='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
    if(navigator.webdriver) return;
    for(const entry of entries){
      if(!entry.isIntersecting || entry.intersectionRatio<0.25 || document.hidden || viewed.has(entry.target)) continue;
      viewed.add(entry.target);
      observer.unobserve(entry.target);
      try{
        const box=entry.target.closest('[data-hub-module]');
        const key='cc_hv_'+(box && box.dataset.hubModule ? box.dataset.hubModule : 'generic');
        if(sessionStorage.getItem(key)==='1') continue;
        sessionStorage.setItem(key,'1');
      }catch(_){}
      event('cc_hub_view',entry.target);
    }
  },{threshold:[0.25]}) : null;
  const drawer=node(document.body,'dialog','','hub-drawer');
  drawer.setAttribute('aria-label','Menu Christian Culture');
  const head=node(drawer,'div','','hub-head');
  node(head,'strong','Christian Culture');
  button(head,'Zamknij',()=>drawer.close());
  drawer.addEventListener('click',e=>{if(e.target===drawer && e.clientX<drawer.getBoundingClientRect().left) drawer.close();});
  const close=()=>{if(drawer.open) drawer.close();};
  const cards={};
  function card(key,title,eyebrow){
    const block=measure(node(null,'section','','hub-card hub-'+key),key);
    cards[key]=block;
    if(eyebrow) node(block,'span',eyebrow,'hub-kicker');
    node(block,'h3',title);
    return block;
  }
  function focusHelp(){
    close();
    const el=cards.help;
    el.tabIndex=-1;
    el.focus({preventScroll:true});
    el.scrollIntoView({block:'center'});
  }
  const mail=()=>{location.href='mailto:kontakt@polskieradio.cc';};
  const menu=node(null,'nav','','hub-menu');
  menu.setAttribute('aria-label','Działy Christian Culture');
  const quick=measure(node(menu,'div','','hub-quick'),'shortcuts');
  link(quick,'Tablica','/Tablica');
  link(quick,'Biblia',bible);
  link(quick,'Radio',radio);
  button(quick,'Pomoc',focusHelp);
  const recentKey='cc-hub-recent-v1';
  const allowed=new Map(groups.flatMap(g=>g[1]).filter(([,url])=>url.startsWith('/') && !/nastolatki|malzenstwie|zdrowy|profil|mess|senior/.test(url)).map(([title,url])=>[url,title]));
  function historyItems(){
    try {return JSON.parse(localStorage.getItem(recentKey)||'[]').filter(v=>allowed.has(v)).slice(0,6);}
    catch {return [];}
  }
  const recent=node(null,'div','','hub-recent');
  recent.hidden=true;
  function paintHistory(){
    recent.replaceChildren();
    node(recent,'small','Ostatnio otwierane działy na tym urządzeniu');
    const entries=historyItems();
    entries.forEach(url=>link(recent,allowed.get(url),url));
    if(entries.length) button(recent,'Wyczyść listę',()=>{try{localStorage.removeItem(recentKey);}catch{} paintHistory();});
    else node(recent,'p','Tu pojawią się działy otwierane z menu.');
  }
  const actions={
    saved:()=>{close(); $('.chip[data-filter="zapisane"]').click(); $('.filters').scrollIntoView({block:'center'});},
    recent:()=>{recent.hidden=!recent.hidden; paintHistory();},
    help:focusHelp, contact:()=>{close(); mail();}
  };
  const labels=['space','bible','media','family','culture','books','mission'];
  groups.forEach(([title,items],i)=>{
    const section=measure(node(menu,'details'),'nav_'+labels[i]);
    const summary=node(section,'summary');
    node(summary,'span',String(i+1).padStart(2,'0'));
    node(summary,'strong',title);
    items.forEach(([name,url])=>{
      if(actions[url]) button(section,name,actions[url]);
      else link(section,name,url);
      if(url==='recent') section.append(recent);
    });
  });
  const directory=measure(node(menu,'div','','hub-directory'),'directory');
  link(directory,'Mapa całego ekosystemu ↗','/mapa');
  link(directory,'Wszystkie aplikacje','/aplikacje/');
  button(directory,'Szukaj w Christian Culture',()=>{
    close();
    if(!$('#searchbar').classList.contains('open')) $('#searchBtn').click();
    $('#searchInput').focus();
  });
  const note=$('.side-note');
  $('nav',side).replaceWith(menu);
  function openMenu(){drawer.showModal(); drawer.scrollTop=0;}
  const moreNav=button(null,'',openMenu,'');
  moreNav.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>Więcej';
  moreNav.setAttribute('aria-haspopup','dialog');
  bottom.lastElementChild.replaceWith(moreNav);
  const radioNav=$('a[href^="/stacje/"]',bottom);
  radioNav.lastChild.textContent='Radio';
  [...bottom.children].forEach((el,i)=>measure(el,['home','reels','radio','bible','more'][i]));
  const tablet=button(null,'Wszystkie działy',openMenu,'hub-open');
  $('#feed').prepend(tablet);
  const shortcut=measure(node(null,'div','','hub-fast'),'media_shortcuts');
  link(shortcut,'Telewizja','/master-live');
  link(shortcut,'Biblia Audio','/biblia-audio/');
  link(shortcut,'Scrolluj Biblię','/sba/');
  link(shortcut,'Ramówka','/program');
  const composerEnd=$('.filters')||$('#ccStories')||$('#ccComposer');
  if(composerEnd) composerEnd.after(shortcut);
  else $('#ccComposer').before(shortcut);
  const live=card('radio','Radio Christian Culture','Na antenie');
  const now=node(live,'p','Radio 24/7 · Polska');
  const player=node(live,'div','','hub-actions');
  const play=button(player,'▶  Słuchaj',()=>{},'hub-primary'); play.setAttribute('data-play-radio','');
  link(player,'Stacje',radio);
  const audio=$('#radioAudio');
  let stream;
  function metadata(){
    if(!window.EventSource || stream || document.hidden) return;
    const mount=new URL(audio.src).pathname.split('/').pop();
    stream=new EventSource('https://api.zeno.fm/mounts/metadata/subscribe/'+encodeURIComponent(mount));
    stream.onmessage=e=>{
      try {const title=JSON.parse(e.data).streamTitle; if(typeof title==='string' && title.trim()) now.textContent=title.trim();}catch{}
    };
    stream.onerror=()=>{now.textContent='Radio 24/7 · Polska';};
  }
  function stopMeta(){stream?.close();stream=null;}
  audio.addEventListener('playing',()=>{play.textContent='Ⅱ  Pauza';metadata();event('cc_hub_radio_start',live);});
  audio.addEventListener('pause',()=>{play.textContent='▶  Słuchaj';});
  document.addEventListener('visibilitychange',()=>document.hidden?stopMeta():metadata());
  window.addEventListener('pagehide',stopMeta);
  window.addEventListener('pageshow',metadata);
  const verse=card('verse','Werset dnia','Słowo na dziś');
  const scripture=node(verse,'blockquote');
  const chapter=link(verse,'Czytaj Biblię',bible);
  const help=card('help','Dobrze, że jesteś','Pomoc i wspólnota');
  node(help,'p','Niezależnie od tego, przez co teraz przechodzisz, jesteś dla Boga ważny.');
  const contact=node(help,'details');
  node(contact,'summary','Poproś o modlitwę');
  node(contact,'p','Otworzysz własną pocztę. Wiadomość trafi do redakcji Christian Culture na kontakt@polskieradio.cc. Nie pojawi się na Tablicy. Nie możemy zagwarantować odpowiedzi. Pomiń dane wrażliwe.');
  button(contact,'Napisz do redakcji',mail);
  button(help,'Napisz do nas',mail);
  link(help,'Znajdź słowo nadziei','/biblia-christian-culture/rzymian/15/#w13');
  link(help,'Chcę poznać Jezusa','/biblia-christian-culture/jana/1/');
  const tv=card('tv','Telewizja Christian Culture','Na żywo · TV 24/7');
  const preview=node(tv,'img','','hub-screen');
  preview.loading='lazy';preview.alt='';preview.src='/tv24_master_live.webp';
  const program=node(tv,'p','Oglądaj telewizję Christian Culture');
  const watch=link(tv,'Oglądaj teraz','/master-live','hub-primary');
  const next=node(tv,'p');
  const countdown=node(tv,'strong','','hub-time');
  link(tv,'Pełna ramówka','/program');
  const archive=link(tv,'Archiwum audycji','/podcasty');
  const picks=card('picks','Polecamy','Warto poznać');
  const recommendations=[['Pamiętnik na 90 dni dla młodzieży','/the-journal'],['Ewangelia Jana','/biblia-christian-culture/jana/1/'],['Świadectwa wiary','/swiadectwa/']];
  recommendations.forEach(([name,url])=>link(picks,name,url));
  const fund=card('fund','Fundacja CC','Wspólny cel');
  const fundStatus=node(fund,'p','Uruchomienie Fundacji Christian Culture');
  const fundLink=link(fund,'Sprawdź stan zbiórki','/fundacja/');
  const million=card('million','Milion dla Jezusa','Misja');
  const total=node(million,'strong','','hub-total');
  node(million,'p','Licznik aktywności Christian Culture. Jedna osoba może wykonać kilka działań.');
  link(million,'Zobacz akcję','/milion');
  button(million,'Udostępnij',e=>share(e.currentTarget,'Milion dla Jezusa','/milion'));
  const book=card('book','Jak się narobić i nie zarobić?','Nowości wydawnicze');
  const cover=node(book,'img','','hub-cover');
  cover.loading='lazy';cover.src='/assets/jak-sie-narobic-i-nie-zarobic-okladka.jpg';cover.alt='Okładka książki Cezarego Rogowskiego';
  node(book,'blockquote','„Możesz wstawać przed świtem i wracać do domu po zmroku. Możesz przez dziesiątki lat wykonywać swoje obowiązki sumiennie, uczciwie i z poświęceniem.”');
  link(book,'Czytaj dalej','/jak-sie-narobic-i-nie-zarobic#readerArticle');
  const game=card('game','Gra dnia','Rodzinne granie');
  const games=[['Biblionerzy · sprawdźcie razem swoją wiedzę','/rozrywka/biblionerzy/'],['THE WORD · wyruszcie w podróż przez Biblię','/The_Word/']];
  const gameName=node(game,'p');
  const gameLink=link(game,'Zagraj','/rozrywka/');
  const calendar=card('calendar','Kalendarz','W programie');
  const events=node(calendar,'div');
  link(calendar,'Program telewizyjny','/program');
  const mission=card('mission','Włącz się w misję','Wolontariat');
  node(mission,'p','Pomóż sprawdzać napisy do filmów. Napisz do redakcji, w jakim języku możesz pomóc.');
  button(mission,'Zgłoś chęć pomocy',mail);
  link(mission,'Zaproponuj współpracę','/wspolpraca');
  const community=card('lumina','Tablica czy Lumina?','Wspólnota');
  node(community,'p','Tablicę czytasz bez konta. Zaloguj się w Luminie, by dołączyć do pokoi i rozmów.');
  link(community,'Wejdź do Luminy','/lumina');
  const world=card('world','CC Worldwide','Magazyn');
  link(world,'English · Read the magazine','/cc-worldwide/').lang='en';
  const social=card('social','Bądźmy w kontakcie','Redakcja');
  link(social,'Oficjalne profile CC','https://linktr.ee/christianculture');
  link(social,'Aplikacje Christian Culture','/aplikacje/');
  button(social,'kontakt@polskieradio.cc',mail);
  // Only aggregated, dated statistics are eligible for public display.
  const optional=[picks,fund,million,book,game,calendar,mission,community,world,social];
  const more=node(null,'details','','hub-more');
  node(more,'summary','Zobacz więcej');
  let priority=[fund,picks];
  const secondary=node(more,'div','','hub-rest');
  function layout(){
    if(narrow.matches) drawer.append(menu);
    else { close();side.insertBefore(menu,note); }
    const featured=[live,verse,tv,help,...priority];
    secondary.replaceChildren(...optional.filter(el=>!priority.includes(el)));
    if(mobile.matches){
      const helpAnchor=shortcut||$('.filters')||$('#ccComposer');
      if(helpAnchor) helpAnchor.after(help);
      else $('#ccComposer').before(help);
      const visible=[...posts.querySelectorAll(':scope > .post')].filter(el=>el.style.display!=='none');
      const inline=[verse,live,tv,...priority,more];
      const byIndex=new Map();
      inline.forEach((card,i)=>{
        const anchor=visible[Math.min(visible.length-1,2*i)] || posts;
        if(!byIndex.has(anchor)) byIndex.set(anchor,[]);
        byIndex.get(anchor).push(card);
      });
      byIndex.forEach((items,anchor)=>anchor.after(...items));
    } else rail.replaceChildren(...featured,more);
    document.querySelectorAll('[data-hub-module]').forEach(el=>observer?.observe(el));
  }
  rail.replaceChildren();
  document.body.classList.add('hub-on');
  layout();
  mobile.addEventListener('change',layout);
  narrow.addEventListener('change',layout);
  let frame;
  const rearrange=()=>{
    if(!mobile.matches) return;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(layout);
  };
  new MutationObserver(records=>{
    if(records.some(r=>r.type==='attributes' ? r.target.matches('.post') :
      [...r.addedNodes,...r.removedNodes].some(el=>el.matches?.('.post')))) rearrange();
  }).observe(posts,{childList:true,attributes:true,attributeFilter:['style'],subtree:true});

  const targets = new Map([[watch,'cc_hub_program_open'],[chapter,'cc_hub_chapter_open'],[fundLink,'cc_hub_support_open']]);
  document.addEventListener('click',e=>{
    const action=e.target.closest('a,button,summary');
    if(!action) return;
    const module=action.closest('[data-hub-module]');
    if(module){
      const index=[...module.querySelectorAll('a,button,summary')].indexOf(action)+1;
      event('cc_hub_click',module,{item_position:index});
      if(targets.has(action)) event(targets.get(action),module);
    }
    const url=action.getAttribute('href');
    if(menu.contains(action) && allowed.has(url)){
      try {localStorage.setItem(recentKey,JSON.stringify([url,...historyItems().filter(x=>x!==url)].slice(0,6)));}catch{}
    }
    if(action.closest('.post') && action.matches('a') && action.href.startsWith(location.origin+'/news/')){
      const path=new URL(action.href).pathname;
      if(/^\/news\/[a-z0-9-]+\/?$/.test(path)) event('cc_hub_material',posts,{material_path:path});
    }
  },true);
  // Real playback is counted in the TV player, never inferred from an outbound click.
  watch.href='/master-live?from=tablica';
  const dateText=d=>d.toLocaleDateString('pl-PL',{day:'numeric',month:'long'});
  let currentDay, scheduleKey, deadline, fundData;
  function showFund(d){
    if(!fundData) return;
    const {raisedPln,goalPln,donationsCount,endsAt,verifiedAt}=fundData;
    if(![raisedPln,goalPln,donationsCount].every(v=>Number.isSafeInteger(v)&&v>=0) || !goalPln || !/^\d{4}-\d{2}-\d{2}$/.test(endsAt)) return;
    const ended=dayKey(d)>endsAt;
    const percent=Math.round(100*raisedPln/goalPln);
    fundStatus.replaceChildren();
    node(fundStatus,'strong',ended?'Zbiórka zakończona':'Uruchomienie Fundacji CC');
    node(fundStatus,'span',raisedPln.toLocaleString('pl-PL')+' zł z '+goalPln.toLocaleString('pl-PL')+' zł · '+percent+'%');
    const bar=node(fundStatus,'progress');
    bar.max=goalPln;bar.value=raisedPln;bar.setAttribute('aria-label','Postęp zbiórki');
    node(fundStatus,'span','Liczba wpłat: '+donationsCount+' · '+(ended?'do ':'termin ')+pl(new Date(endsAt+'T12:00:00')));
    if(Date.parse(verifiedAt)) node(fundStatus,'small','Ostatnia weryfikacja: '+pl(new Date(verifiedAt)));
    fundLink.textContent=ended?'Wynik i dalsze kroki':'Wspieram';
    if(ended) targets.delete(fundLink);
    const remaining=(Date.parse(endsAt)-Date.parse(dayKey(d)))/86400000;
    priority=remaining>=-7 && remaining<=14 ? [fund,picks] : [picks,game];
    layout();
  }
  function daily(d){
    const number=dayNumber(d);
    const [label,url]=games[number%games.length];
    gameName.textContent=label;gameLink.href=url;
    showFund(d);
    const shortcuts=document.querySelectorAll('.hub-menu a[href="/werset-dnia"], #feed a[href="/werset-dnia"], [data-bcc-daily]');
    const setChapter=url=>{
      chapter.href=url;
      shortcuts.forEach(a=>{a.dataset.bccDaily='';a.href=url;});
    };
    json('/data/werset_dnia_365_bcc.json').then(data=>{
      if(currentDay!==dayKey(d)) return;
      const v=data.verses[number%data.verses.length];
      if(data.edition!=='Biblia Christian Culture' || !v?.reference || !v.text ||
         !v.url?.startsWith('/biblia-christian-culture/')) throw Error('BCC');
      $('h3',verse).textContent=v.reference;
      scripture.textContent=v.text;
      chapter.textContent='Czytaj cały rozdział';
      setChapter(v.url);
      verse.querySelectorAll('button,small').forEach(el=>el.remove());
      const source=data.edition+(v.pending?' · oczekuje na recenzję':'');
      node(verse,'small',source);
      button(verse,'Udostępnij',e=>share(e.currentTarget,v.reference,v.url,v.text+' — '+v.reference+' ('+source+')'));
    }).catch(()=>{
      if(currentDay!==dayKey(d)) return;
      verse.querySelectorAll('button,small').forEach(el=>el.remove());
      $('h3',verse).textContent='Biblia Christian Culture';
      scripture.textContent='Otwórz Księgę Psalmów.';
      setChapter(bible);
      chapter.textContent='Czytaj Psalmy';
    });
  }
  function schedule(d){
    const key=dayKey(d)+'-'+d.getHours()+'-'+d.getMinutes();
    if(window.CC_RAMOWKA && scheduleKey!==key){
      const state=window.CC_RAMOWKA.getScheduleState(d);
      scheduleKey=key;
      if(!state?.next?.time || !state.title) return;
      program.textContent='Teraz · '+state.title;
      const [h,m]=state.next.time.split(':').map(Number);
      deadline=new Date(d);deadline.setHours(h,m,0,0);
      if(deadline<=d) deadline.setDate(deadline.getDate()+1);
      next.textContent='Następnie · '+dateText(deadline)+', '+state.next.time+' (PL) — '+state.next.title;
      events.replaceChildren();
      for(const row of [{time:state.timeStart,title:state.title},state.next,state.third]){
        if(row?.title) node(events,'p',row.time+' · '+row.title);
      }
      node(events,'small','Czas polski · '+dateText(d));
    }
    if(deadline){
      const seconds=Math.max(0,Math.ceil((deadline-d)/1000));
      countdown.textContent='Za '+Math.floor(seconds/60)+' min '+String(seconds%60).padStart(2,'0')+' s';
    }
  }
  function tick(){
    if(document.hidden) return;
    const d=warsaw();
    if(currentDay!==dayKey(d)){ currentDay=dayKey(d);daily(d); }
    schedule(d);
  }
  function sync(){
    if(document.hidden) return;
    json('/fundacja/data/zbiorka.json').then(data=>{if(JSON.stringify(data)===JSON.stringify(fundData)) return;fundData=data;showFund(warsaw());}).catch(()=>{});
    json('/api/milion/count').then(data=>{
      total.textContent=data.success && data.source==='d1' && Number.isSafeInteger(data.count) && data.count>0 ?
        data.count.toLocaleString('pl-PL')+' aktywności' : '';
    }).catch(()=>{total.textContent='';});
  }
  const fallback=()=>{
    program.textContent='Telewizja Christian Culture 24/7';
    json('/data/podcasts/catalog.json').then(data=>{
      if(data.featured?.title) archive.textContent='Polecana audycja · '+data.featured.title;
    }).catch(()=>{});
  };
  script('/js/cc-ramowka.js').then(()=>{tick();if(!deadline)fallback();}).catch(fallback);
  tick();sync();
  setInterval(tick,1000);
  setInterval(sync,300000);
  document.addEventListener('visibilitychange',tick);
  json('/data/tablica-ranking.json').then(data=>{
    const end=Date.parse(data.end), age=Date.parse(dayKey(warsaw()))-end;
    if(data.source!=='GA4' || end-Date.parse(data.start)!==6*86400000 || !(age>=0 && age<=2*86400000)) return;
    const rows=data.items.filter(x=>x.title && /^\/news\/[a-z0-9-]+\/?$/.test(x.url));
    if(new Set(rows.map(r=>r.url)).size<3) return;
    picks.replaceChildren();
    node(picks,'span','Ostatnie 7 dni','hub-kicker');
    node(picks,'h3','Popularne w CC');
    rows.slice(0,3).forEach(item=>link(picks,item.title,item.url));
    node(picks,'small','Odsłony artykułów w CC · '+data.start+' – '+data.end);
  }).catch(()=>{});
})();
