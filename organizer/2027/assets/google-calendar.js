/* Organizer Bliżej Boga 2027 — Kalendarz Google TYLKO na stronach dni.
   Strona główna NIE pokazuje listy wydarzeń ani formularza (Czarek
   2026-12-27: wielka długa lista na głównej w niczym nie pomaga) —
   tam jest wyłącznie pozycja w panelu prowadząca do wyboru dnia.
   Wydarzenia wpisują się na stronie konkretnego dnia Organizera.
   Bezpieczny tryb:
   Zakres calendar.events jest zakresem wrażliwym Google. Dopóki aplikacja
   OAuth nie przejdzie weryfikacji Google, nie uruchamiamy przepływu zgody,
   bo użytkownik widzi czerwony ekran „niebezpieczne”. Zamiast tego:
   dodawanie wydarzenia oficjalnym linkiem Google i eksport planu dnia .ics.
   Po weryfikacji ustaw GOOGLE_OAUTH_VERIFIED=true i przywróć silnik HOLOS. */
(function(){
  'use strict';
  if(window.__ccOrganizerGcal) return; window.__ccOrganizerGcal=true;

  var ENGINE_URL='/js/holos-calendar-sync.js?v=20261227_gcal_organizer1';
  var LUMINA_DB_URL='/lumina-db.js?v=20261013_notifsafe1';
  var PENDING_KEY='organizer2027-gcal-redirect-pending';
  var GOOGLE_OAUTH_VERIFIED=false;
  var pn=parseInt((document.body&&document.body.dataset.page)||'0',10)||0;
  var MONTHS={stycznia:0,lutego:1,marca:2,kwietnia:3,maja:4,czerwca:5,lipca:6,sierpnia:7,'września':8,'października':9,listopada:10,grudnia:11};

  function loggedUser(){
    try{
      var keys=['lumina_current_user','lumina_current_user_profile','lumina_my_profile','lumina_main_user_profile','lumina_current_user_data','lumina_user_profile','lumina_user_session'];
      for(var i=0;i<keys.length;i++){var v=localStorage.getItem(keys[i]);if(v&&v.length>2&&v!=='null'&&v!=='undefined')return v;}
      if(localStorage.getItem('lumina_current_user_slug')||localStorage.getItem('lumina_user_email'))return 'lumina';
      for(var j=0;j<localStorage.length;j++){var k=localStorage.key(j);if(k&&k.indexOf('firebase:authUser:')===0)return 'lumina';}
    }catch(e){}
    return null;
  }
  function pad(n){return String(n).padStart(2,'0');}
  function isoDate(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
  function parsePageDate(){
    var m=(document.title||'').match(/(\d{1,2})\s+(stycznia|lutego|marca|kwietnia|maja|czerwca|lipca|sierpnia|września|października|listopada|grudnia)\s+(2027)/i);
    if(!m)return null;
    return new Date(2027,MONTHS[m[2].toLowerCase()],parseInt(m[1],10));
  }
  var pageDate=pn?parsePageDate():null;
  if(!pageDate){
    /* Strona główna i strony bez daty: ŻADNEJ listy wydarzeń, formularza
       ani pobierania kalendarza. Tylko pozycja w panelu Organizera,
       która prowadzi do kalendarza wyboru dnia. */
    var addDayPickerShortcut=function(){
      var panel=document.getElementById('ccPanel');
      if(!panel||panel.querySelector('[data-cc-gcal-link]'))return;
      var onMain=!pn;
      var a=document.createElement('a');
      a.href=onMain?'#kalendarz':'../#kalendarz';
      a.dataset.ccGcalLink='1';
      a.title='Wybierz dzień Organizera — Kalendarz Google jest na stronie dnia';
      a.setAttribute('aria-label','Kalendarz Google — wybierz dzień Organizera');
      a.innerHTML='<svg class="cc-gcal-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" style="width:22px;height:22px;flex:none"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>Kalendarz Google';
      a.addEventListener('click',function(){
        panel.classList.remove('open');
        var scrim=document.getElementById('ccScrim');if(scrim)scrim.classList.remove('show');
        if(onMain){
          var cal=document.getElementById('kalendarz');
          if(cal)setTimeout(function(){cal.scrollIntoView({behavior:'smooth',block:'start'});},60);
        }
      });
      var head=panel.querySelector('.cc-panel-head');
      if(head)head.insertAdjacentElement('afterend',a);else panel.prepend(a);
    };
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addDayPickerShortcut);
    else addDayPickerShortcut();
    setTimeout(addDayPickerShortcut,800);setTimeout(addDayPickerShortcut,2500);
    return;
  }
  var rangeStart=new Date(pageDate);rangeStart.setHours(0,0,0,0);
  var rangeEnd=new Date(pageDate);rangeEnd.setHours(23,59,59,999);
  var rangeLabel='Wydarzenia tego dnia';

  var style=document.createElement('style');
  style.textContent=[
    '.cc-gcal{margin:22px auto;max-width:980px;background:linear-gradient(160deg,rgba(255,122,0,.14),rgba(20,20,24,.96) 42%);border:1px solid rgba(255,176,102,.35);border-radius:24px;padding:20px;color:#f5f0e8;box-shadow:0 18px 50px rgba(0,0,0,.28)}',
    '.cc-gcal *{box-sizing:border-box}.cc-gcal-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.cc-gcal-head h2{margin:0;font-size:clamp(22px,4vw,32px)}',
    '.cc-gcal-ico{width:30px;height:30px;color:#ffb26b;flex:none}.cc-gcal-badge{margin-left:auto;border:1px solid #ffffff33;border-radius:999px;padding:6px 11px;font-size:13px;font-weight:800}',
    '.cc-gcal-badge.on{color:#9be7a8;border-color:#9be7a866}.cc-gcal-badge.warn{color:#ffd28a;border-color:#ffd28a66}.cc-gcal-badge.err{color:#ffb0a6;border-color:#ffb0a666}',
    '.cc-gcal p{line-height:1.55}.cc-gcal .small{opacity:.82;font-size:14px}.cc-gcal-actions{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}',
    '.cc-gcal button,.cc-gcal .cc-gcal-login{appearance:none;border:1px solid #ff8a1e;background:#ff7a00;color:#161006;border-radius:999px;padding:11px 16px;font:inherit;font-weight:900;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:8px;min-height:46px}',
    '.cc-gcal button.ghost{background:transparent;color:#f5f0e8;border-color:#ffffff44}.cc-gcal button:disabled{opacity:.55;cursor:wait}',
    '.cc-gcal-list{list-style:none;margin:14px 0;padding:0;display:grid;gap:10px}.cc-gcal-event{display:flex;gap:12px;align-items:flex-start;background:rgba(255,255,255,.055);border:1px solid #ffffff1f;border-radius:16px;padding:13px}',
    '.cc-gcal-when{min-width:118px;color:#ffb26b;font-weight:900;line-height:1.35}.cc-gcal-what{flex:1;min-width:0}.cc-gcal-what b{display:block;overflow-wrap:anywhere}.cc-gcal-what span{display:block;opacity:.78;font-size:14px;margin-top:3px;overflow-wrap:anywhere}',
    '.cc-gcal-event-actions{display:flex;gap:6px}.cc-gcal-event-actions button{padding:8px 11px;min-height:40px;font-size:14px}',
    '.cc-gcal-form{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:10px;margin-top:16px}.cc-gcal-form label{display:grid;gap:6px;font-size:13px;font-weight:800}',
    '.cc-gcal-form input,.cc-gcal-form textarea{width:100%;border:1px solid #ffffff33;background:rgba(0,0,0,.28);color:#fff;border-radius:12px;padding:11px;font:inherit;color-scheme:dark}',
    '.cc-gcal-form .wide{grid-column:1/-1}.cc-gcal-status{min-height:24px;font-weight:800}.cc-gcal-status.err{color:#ffb0a6}.cc-gcal-status.ok{color:#9be7a8}',
    '@media(max-width:760px){.cc-gcal{margin:16px 12px;padding:16px}.cc-gcal-badge{margin-left:0}.cc-gcal-form{grid-template-columns:1fr 1fr}.cc-gcal-form .title{grid-column:1/-1}.cc-gcal-event{flex-wrap:wrap}.cc-gcal-when{min-width:0}.cc-gcal-event-actions{width:100%}.cc-gcal-event-actions button{flex:1}}',
    '@media(prefers-reduced-motion:reduce){.cc-gcal *{transition:none!important}}'
  ].join('');
  document.head.appendChild(style);

  function icon(path){return '<svg class="cc-gcal-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+path+'</svg>';}
  var section=document.createElement('section');
  section.className='cc-gcal';section.id='kalendarz-google';
  section.setAttribute('aria-label','Kalendarz Google');
  section.innerHTML=
    '<div class="cc-gcal-head">'+icon('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15h3M8 18h6"/>')+
    '<h2>Kalendarz Google</h2><span class="cc-gcal-badge" id="ccGcalBadge">Sprawdzam…</span></div>'+
    '<p id="ccGcalIntro"></p><p class="cc-gcal-status" id="ccGcalStatus" role="status" aria-live="polite"></p>'+
    '<div class="cc-gcal-actions" id="ccGcalActions"></div>'+
    '<h3 id="ccGcalRangeLabel"></h3><ul class="cc-gcal-list" id="ccGcalList"></ul>'+
    '<form class="cc-gcal-form" id="ccGcalForm" hidden>'+
      '<label class="title">Tytuł wydarzenia<input id="ccGcalTitle" required maxlength="180" autocomplete="off" placeholder="np. Spotkanie, modlitwa, lekarz"></label>'+
      '<label>Data<input id="ccGcalDate" type="date" required></label>'+
      '<label>Początek<input id="ccGcalStart" type="time" required></label>'+
      '<label>Koniec<input id="ccGcalEnd" type="time" required></label>'+
      '<label class="wide">Miejsce (opcjonalnie)<input id="ccGcalLocation" maxlength="180" autocomplete="off"></label>'+
      '<label class="wide">Opis (opcjonalnie)<textarea id="ccGcalDesc" rows="2" maxlength="2000"></textarea></label>'+
      '<div class="cc-gcal-actions wide"><button type="submit" id="ccGcalSave">Dodaj do Kalendarza Google</button>'+
      '<button type="button" class="ghost" id="ccGcalCancelEdit" hidden>Anuluj edycję</button></div>'+
    '</form>'+
    '<p class="small" id="ccGcalPrivacy">Prywatność: w bezpiecznym trybie nie łączymy konta i nie pobieramy Twoich wydarzeń. Wydarzenie trafia do Google dopiero, gdy sam potwierdzisz je w Kalendarzu Google albo zaimportujesz plik .ics.</p>';

  function mount(){
    if(section.isConnected)return;
    var article=document.getElementById('npArticle');
    var main=document.querySelector('main');
    if(article)article.insertAdjacentElement('afterend',section);
    else if(main)main.appendChild(section);
    else document.body.appendChild(section);
    addPanelShortcut();
  }
  function addPanelShortcut(){
    var panel=document.getElementById('ccPanel');
    if(!panel||panel.querySelector('[data-cc-gcal-link]'))return;
    var a=document.createElement('a');
    a.href='#kalendarz-google';a.dataset.ccGcalLink='1';
    a.innerHTML=icon('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>')+'Kalendarz Google';
    a.addEventListener('click',function(){
      panel.classList.remove('open');
      var scrim=document.getElementById('ccScrim');if(scrim)scrim.classList.remove('show');
      setTimeout(function(){section.scrollIntoView({behavior:'smooth',block:'start'});},60);
    });
    var head=panel.querySelector('.cc-panel-head');
    if(head)head.insertAdjacentElement('afterend',a);else panel.prepend(a);
  }

  var badge=section.querySelector('#ccGcalBadge');
  var intro=section.querySelector('#ccGcalIntro');
  var statusEl=section.querySelector('#ccGcalStatus');
  var actions=section.querySelector('#ccGcalActions');
  var list=section.querySelector('#ccGcalList');
  var form=section.querySelector('#ccGcalForm');
  section.querySelector('#ccGcalRangeLabel').textContent=rangeLabel;
  var engine=null,enginePromise=null,events=[],editingId=null,busy=false;

  function setStatus(msg,kind){
    statusEl.textContent=msg||'';
    statusEl.className='cc-gcal-status'+(kind?' '+kind:'');
  }
  function setBadge(text,kind){badge.textContent=text;badge.className='cc-gcal-badge'+(kind?' '+kind:'');}
  function button(label,cls,fn){
    var b=document.createElement('button');b.type='button';b.textContent=label;
    if(cls)b.className=cls;b.disabled=busy;b.addEventListener('click',fn);actions.appendChild(b);return b;
  }
  function fmtEvent(e){
    var s=new Date(e.startTime),f=new Date(e.endTime||e.startTime);
    var day=s.toLocaleDateString('pl-PL',{weekday:'short',day:'2-digit',month:'2-digit',year:'numeric'});
    if(e.allDay)return day+' · cały dzień';
    var hm=function(d){return d.toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'});};
    return day+' · '+hm(s)+(isNaN(f)?'':'–'+hm(f));
  }
  function renderEvents(){
    list.replaceChildren();
    if(!events.length){
      var li=document.createElement('li');li.className='cc-gcal-event';
      li.textContent=!GOOGLE_OAUTH_VERIFIED?'Pełna synchronizacja pojawi się po weryfikacji aplikacji przez Google. Już teraz możesz dodać wydarzenie poniżej.':(engine&&engine.status==='CONNECTED'?'Brak wydarzeń w tym zakresie.':'Połącz Kalendarz Google, aby zobaczyć wydarzenia.');
      list.appendChild(li);return;
    }
    events.forEach(function(e){
      var li=document.createElement('li');li.className='cc-gcal-event';
      var when=document.createElement('div');when.className='cc-gcal-when';when.textContent=fmtEvent(e);
      var what=document.createElement('div');what.className='cc-gcal-what';
      var b=document.createElement('b');b.textContent=e.title||'(Brak tytułu)';what.appendChild(b);
      if(e.location){var loc=document.createElement('span');loc.textContent=e.location;what.appendChild(loc);}
      if(e.description){var desc=document.createElement('span');desc.textContent=String(e.description).replace(/\s+/g,' ').slice(0,220);what.appendChild(desc);}
      var acts=document.createElement('div');acts.className='cc-gcal-event-actions';
      if(!e.allDay){
        var edit=document.createElement('button');edit.type='button';edit.className='ghost';edit.textContent='Edytuj';
        edit.addEventListener('click',function(){startEdit(e);});acts.appendChild(edit);
      }
      var del=document.createElement('button');del.type='button';del.className='ghost';del.textContent='Usuń';
      del.addEventListener('click',function(){removeEvent(e);});acts.appendChild(del);
      li.append(when,what,acts);list.appendChild(li);
    });
  }
  function hourlyFields(){
    return Array.prototype.slice.call(document.querySelectorAll('[data-field^="godzina-"]'));
  }

  function googleDate(d){return d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');}
  function downloadPlanIcs(){
    if(!pageDate)return;
    var lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Christian Culture//Organizer Bliżej Boga 2027//PL','CALSCALE:GREGORIAN'];
    var count=0;
    hourlyFields().forEach(function(el){
      var title=el.value.trim();if(!title)return;
      var hour=parseInt(el.dataset.field.split('-')[1],10);
      var start=new Date(pageDate);start.setHours(hour,0,0,0);
      var end=new Date(start);end.setHours(hour+1,0,0,0);
      lines.push('BEGIN:VEVENT','UID:organizer-'+isoDate(pageDate)+'-'+hour+'@polskieradio.cc','DTSTAMP:'+googleDate(new Date()),'DTSTART:'+googleDate(start),'DTEND:'+googleDate(end),'SUMMARY:'+title.replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,'),'DESCRIPTION:Plan dnia z Organizera Bliżej Boga 2027.','END:VEVENT');
      count++;
    });
    if(!count){setStatus('Plan dnia jest pusty — wpisz najpierw godziny, potem pobierz plik .ics.','err');return;}
    lines.push('END:VCALENDAR');
    var blob=new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'});
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='organizer-plan-dnia-'+isoDate(pageDate)+'.ics';document.body.appendChild(a);a.click();a.remove();
    setTimeout(function(){URL.revokeObjectURL(a.href);},800);
    setStatus('Pobrano plan dnia (.ics) — zaimportuj go w Kalendarzu Google ✓','ok');
  }
  function render(){
    actions.replaceChildren();
    var logged=!!loggedUser();
    if(!logged){
      setBadge('Wymaga logowania','warn');
      intro.textContent='Zaloguj się Google / Lumina, aby korzystać z Organizera. Dodawanie do Kalendarza Google działa bezpiecznie bez łączenia konta.';
      var a=document.createElement('a');a.className='cc-gcal-login';
      a.href='/lumina-login.html?redirect='+encodeURIComponent(location.pathname+location.search+'#kalendarz-google');
      a.textContent='Zaloguj Google / Lumina';actions.appendChild(a);
      form.hidden=true;renderEvents();return;
    }
    if(!GOOGLE_OAUTH_VERIFIED){
      setBadge('Bezpieczny tryb','on');
      intro.textContent='Dodaj wydarzenie do swojego Kalendarza Google jednym kliknięciem — bez łączenia konta i bez ostrzeżeń. Pełną synchronizację włączymy dopiero po weryfikacji aplikacji przez Google.';
      form.hidden=false;
      section.querySelector('#ccGcalSave').textContent='Dodaj w Kalendarzu Google';
      var open=document.createElement('a');open.className='cc-gcal-login';open.href='https://calendar.google.com/calendar/u/0/r';open.target='_blank';open.rel='noopener noreferrer';open.textContent='Otwórz Kalendarz Google';actions.appendChild(open);
      if(pageDate&&hourlyFields().length)button('Pobierz plan dnia (.ics)','ghost',downloadPlanIcs);
      renderEvents();return;
    }
    var st=engine?engine.status:'UNKNOWN';
    intro.textContent='Twoje wydarzenia Google dla tego dnia Organizera. Możesz dodać, zmienić albo usunąć wydarzenie oraz przenieść je do planu dnia.';
    if(st==='CONNECTED'||st==='SYNCING'){
      setBadge(st==='SYNCING'?'Synchronizacja…':'Połączony','on');
      form.hidden=false;
      button('Odśwież','ghost',function(){refresh(true);});
      if(pageDate&&hourlyFields().length){
        button('Wpisz wydarzenia do planu dnia','ghost',importToPlan);
        button('Wyślij plan dnia do Google','ghost',exportPlan);
      }
      button('Odłącz','ghost',disconnect);
    }else if(st==='CONNECTING'){
      setBadge('Łączenie…','warn');form.hidden=true;
    }else if(st==='AUTH_REQUIRED'){
      setBadge('Sesja wygasła','warn');form.hidden=true;
      button('Odśwież sesję Kalendarza Google','',connect);
    }else if(st==='ERROR'||st==='OFFLINE'){
      setBadge('Błąd połączenia','err');form.hidden=true;
      button('Spróbuj ponownie','',connect);
    }else{
      setBadge('Niepołączony','warn');form.hidden=true;
      button('Połącz Kalendarz Google','',connect);
    }
    renderEvents();
  }

  async function ensureLuminaAuth(){
    if(window.firebaseAuth||window.luminaAuth)return;
    var mod=await import(LUMINA_DB_URL);
    if(mod&&typeof mod.ensureDbReady==='function')await mod.ensureDbReady();
    if(mod&&typeof mod.waitForAuthReady==='function')await mod.waitForAuthReady(3000);
  }
  async function loadEngine(){
    if(engine)return engine;
    if(!enginePromise){
      enginePromise=(async function(){
        var pending=false;
        try{pending=sessionStorage.getItem(PENDING_KEY)==='1';}catch(e){}
        if(pending)await ensureLuminaAuth();
        var mod=await import(ENGINE_URL);
        var eng=mod.holosCalendar||window.HolosCalendar;
        if(!eng)throw new Error('Nie udało się wczytać silnika Kalendarza Google.');
        eng.subscribe(function(){render();});
        await eng.init();
        try{sessionStorage.removeItem(PENDING_KEY);}catch(e){}
        engine=eng;render();
        if(eng.status==='CONNECTED')await refresh(false);
        return eng;
      })().catch(function(err){enginePromise=null;throw err;});
    }
    return enginePromise;
  }
  async function refresh(force){
    if(busy)return;busy=true;render();
    try{
      var eng=await loadEngine();
      if(eng.status==='CONNECTED'||eng.status==='SYNCING'){
        if(typeof eng.fetchEventsRange==='function'){
          events=await eng.fetchEventsRange(rangeStart,rangeEnd);
        }else{
          await eng.syncEvents(!!force);
          events=(eng.events||[]).filter(function(e){
            var s=new Date(e.startTime),f=new Date(e.endTime||e.startTime);
            return f>=rangeStart&&s<=rangeEnd;
          });
        }
        events.sort(function(a,b){return new Date(a.startTime)-new Date(b.startTime);});
        setStatus('Zsynchronizowano z Kalendarzem Google ✓','ok');
      }
    }catch(err){
      setStatus(err&&err.message?err.message:'Nie udało się pobrać wydarzeń.','err');
    }finally{busy=false;render();}
  }
  async function connect(){
    if(busy)return;busy=true;setStatus('Otwieram bezpieczne okno Google…');render();
    try{
      try{sessionStorage.setItem(PENDING_KEY,'1');}catch(e){}
      await ensureLuminaAuth();
      var eng=await loadEngine();
      var res=await eng.connect();
      if(res&&res.isRedirecting)return;
      try{sessionStorage.removeItem(PENDING_KEY);}catch(e){}
      busy=false;
      if(eng.status==='CONNECTED'){setStatus('Połączono Kalendarz Google ✓','ok');await refresh(true);}
      else render();
    }catch(err){
      try{sessionStorage.removeItem(PENDING_KEY);}catch(e){}
      var code=String((err&&err.code)||(err&&err.message)||'');
      if(/popup-blocked/.test(code))setStatus('Przeglądarka zablokowała okno Google — kliknij „Połącz” jeszcze raz.','err');
      else if(/popup-closed|cancelled/.test(code))setStatus('Zamknięto okno Google — połączenie anulowane.','err');
      else setStatus(err&&err.message?err.message:'Nie udało się połączyć Kalendarza Google.','err');
      busy=false;render();
    }
  }
  function disconnect(){
    if(!engine)return;
    if(!window.confirm('Odłączyć Kalendarz Google na tym urządzeniu? Wspólny silnik HOLOS/AI dla Jezusa też zostanie odłączony.'))return;
    engine.disconnect();events=[];editingId=null;form.hidden=true;
    setStatus('Odłączono Kalendarz Google.','ok');render();
  }
  function localDateTime(date,time){return new Date(date+'T'+time+':00');}
  function startEdit(e){
    editingId=e.googleEventId;
    var s=new Date(e.startTime),f=new Date(e.endTime||e.startTime);
    section.querySelector('#ccGcalTitle').value=e.title||'';
    section.querySelector('#ccGcalDate').value=isoDate(s);
    section.querySelector('#ccGcalStart').value=pad(s.getHours())+':'+pad(s.getMinutes());
    section.querySelector('#ccGcalEnd').value=pad(f.getHours())+':'+pad(f.getMinutes());
    section.querySelector('#ccGcalLocation').value=e.location||'';
    section.querySelector('#ccGcalDesc').value=e.description||'';
    section.querySelector('#ccGcalSave').textContent='Zapisz zmiany w Google';
    section.querySelector('#ccGcalCancelEdit').hidden=false;
    form.scrollIntoView({behavior:'smooth',block:'center'});
  }
  function cancelEdit(){
    editingId=null;form.reset();setDefaultForm();
    section.querySelector('#ccGcalSave').textContent='Dodaj do Kalendarza Google';
    section.querySelector('#ccGcalCancelEdit').hidden=true;
  }
  async function removeEvent(e){
    if(!window.confirm('Usunąć z Kalendarza Google wydarzenie „'+(e.title||'')+'”?'))return;
    busy=true;render();
    try{
      await engine.deleteEvent(e.googleEventId);
      events=events.filter(function(x){return x.googleEventId!==e.googleEventId;});
      setStatus('Usunięto wydarzenie z Kalendarza Google ✓','ok');
    }catch(err){setStatus(err.message||'Nie udało się usunąć wydarzenia.','err');}
    finally{busy=false;render();}
  }
  function importToPlan(){
    var fields=hourlyFields();if(!fields.length)return;
    var filled=0,skipped=0;
    events.filter(function(e){return !e.allDay;}).forEach(function(e){
      var s=new Date(e.startTime),hour=s.getHours();
      var field=fields.filter(function(el){return el.dataset.field.indexOf('godzina-'+hour+'-')===0;})[0];
      if(!field)return;
      if(field.value.trim()){skipped++;return;}
      field.value=(e.title||'')+(e.location?' · '+e.location:'');
      field.dispatchEvent(new Event('input',{bubbles:true}));
      filled++;
    });
    setStatus(filled?('Wpisano '+filled+' wydarzeń do pustych godzin planu dnia ✓'+(skipped?' Pominięto '+skipped+' zajętych godzin.':'')):
      'Nie wpisano wydarzeń — godziny są już zajęte albo brak wydarzeń z godziną.',filled?'ok':'err');
  }
  async function exportPlan(){
    if(!pageDate||busy)return;
    var planned=[];
    hourlyFields().forEach(function(el){
      var title=el.value.trim();if(!title)return;
      var hour=parseInt(el.dataset.field.split('-')[1],10);
      var start=new Date(pageDate);start.setHours(hour,0,0,0);
      var end=new Date(start);end.setHours(hour+1,0,0,0);
      var duplicate=events.some(function(e){
        return (e.title||'').trim().toLowerCase()===title.toLowerCase()&&
          Math.abs(new Date(e.startTime)-start)<60000;
      });
      if(!duplicate)planned.push({title:title,start:start,end:end});
    });
    if(!planned.length){setStatus('Plan dnia jest pusty albo wszystkie wpisane godziny są już w Kalendarzu Google.','err');return;}
    if(!window.confirm('Wysłać '+planned.length+' pozycji planu dnia do Kalendarza Google?'))return;
    busy=true;render();
    try{
      for(var i=0;i<planned.length;i++){
        await engine.createEvent({
          summary:planned[i].title,
          description:'Plan dnia z Organizera Bliżej Boga 2027.',
          startTime:planned[i].start.toISOString(),
          endTime:planned[i].end.toISOString(),
          category:'Organizer',
          sourceLabel:'Organizer Bliżej Boga 2027 · polskieradio.cc/organizer/2027'
        });
      }
      setStatus('Wysłano '+planned.length+' pozycji planu dnia do Kalendarza Google ✓','ok');
      busy=false;await refresh(true);
    }catch(err){
      setStatus(err.message||'Nie udało się wysłać planu dnia.','err');busy=false;render();
    }
  }
  function setDefaultForm(){
    var d=pageDate;
    section.querySelector('#ccGcalDate').value=isoDate(d);
    section.querySelector('#ccGcalStart').value='09:00';
    section.querySelector('#ccGcalEnd').value='10:00';
  }
  form.addEventListener('submit',async function(ev){
    ev.preventDefault();if(busy)return;
    if(!GOOGLE_OAUTH_VERIFIED){
      var t=section.querySelector('#ccGcalTitle').value.trim();
      var d=section.querySelector('#ccGcalDate').value;
      var st2=localDateTime(d,section.querySelector('#ccGcalStart').value);
      var en2=localDateTime(d,section.querySelector('#ccGcalEnd').value);
      if(!t||isNaN(st2)||isNaN(en2)||en2<=st2){setStatus('Sprawdź tytuł oraz godziny — koniec musi być po początku.','err');return;}
      var q=new URLSearchParams({action:'TEMPLATE',text:t,dates:googleDate(st2)+'/'+googleDate(en2),details:(section.querySelector('#ccGcalDesc').value.trim()+'\n\nDodano z Organizera Bliżej Boga 2027: https://polskieradio.cc/organizer/2027').trim(),location:section.querySelector('#ccGcalLocation').value.trim()});
      window.open('https://calendar.google.com/calendar/render?'+q.toString(),'_blank','noopener,noreferrer');
      setStatus('Otwarto Kalendarz Google — potwierdź zapis wydarzenia ✓','ok');
      return;
    }
    if(!engine)return;
    var title=section.querySelector('#ccGcalTitle').value.trim();
    var date=section.querySelector('#ccGcalDate').value;
    var start=localDateTime(date,section.querySelector('#ccGcalStart').value);
    var end=localDateTime(date,section.querySelector('#ccGcalEnd').value);
    if(!title||isNaN(start)||isNaN(end)||end<=start){
      setStatus('Sprawdź tytuł oraz godziny — koniec musi być po początku.','err');return;
    }
    busy=true;render();
    try{
      var payload={
        summary:title,
        description:section.querySelector('#ccGcalDesc').value.trim(),
        location:section.querySelector('#ccGcalLocation').value.trim(),
        startTime:start.toISOString(),endTime:end.toISOString(),
        category:'Organizer',
        sourceLabel:'Organizer Bliżej Boga 2027 · polskieradio.cc/organizer/2027'
      };
      if(editingId)await engine.updateEvent(editingId,payload);
      else await engine.createEvent(payload);
      setStatus(editingId?'Zapisano zmiany w Kalendarzu Google ✓':'Dodano wydarzenie do Kalendarza Google ✓','ok');
      cancelEdit();busy=false;await refresh(true);
    }catch(err){
      setStatus(err.message||'Nie udało się zapisać wydarzenia.','err');busy=false;render();
    }
  });
  section.querySelector('#ccGcalCancelEdit').addEventListener('click',cancelEdit);

  function init(){
    mount();setDefaultForm();render();
    try{sessionStorage.removeItem(PENDING_KEY);}catch(e){}
    if(GOOGLE_OAUTH_VERIFIED&&loggedUser()){
      loadEngine().catch(function(err){
        setBadge('Błąd silnika','err');
        setStatus(err&&err.message?err.message:'Nie udało się wczytać integracji Kalendarza Google.','err');
        render();
      });
    }
  }
  document.addEventListener('cc-organizer-login',init);
  window.addEventListener('storage',function(){if(loggedUser()&&!engine)init();else render();});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
  else init();
  setTimeout(addPanelShortcut,800);setTimeout(addPanelShortcut,2500);
})();
