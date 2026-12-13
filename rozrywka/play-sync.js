// Only scores and completed levels travel between devices. Resume stays local.
export function merge(a,b,games){
  const awarded={}, levelsDone={};
  let floor=0;
  for(const s of [a,b]){
    let known=0;
    for(const [key,value] of Object.entries(s?.awarded||{})){
      if(!games.includes(key.split('-')[0])||!/^\w+-L(?:10|[1-9])(?:-\d{1,3})?$/.test(key))continue;
      if(value===true) awarded[key]=true;
      else if(Number.isSafeInteger(value)&&value>=0){
        known+=value;
        if(awarded[key]!==true)awarded[key]=Math.max(awarded[key]||0,value);
      }
    }
    // Older versions saved only a total and boolean flags. Never add two legacy totals.
    if(Number.isSafeInteger(s?.totalScore))floor=Math.max(floor,s.totalScore-known);
    for(const g of games){
      levelsDone[g]??={};
      for(let n=1;n<=10;n++)if(s?.levelsDone?.[g]?.[n]===true)levelsDone[g][n]=true;
    }
  }
  return {levelsDone,awarded,totalScore:floor+Object.values(awarded).reduce((n,v)=>v===true?n:n+v,0)};
}

export function setup({user,current,read,apply,games,tr}){
  const panel=document.querySelector('#playAccount'), msg=panel.querySelector('output');
  const btn=document.createElement('button');
  btn.type='button';
  btn.textContent=tr('Synchronizuj wyniki','Sync scores');
  panel.insertBefore(btn,msg);
  msg.textContent=tr('Opcjonalnie zapisz punkty i ukończone poziomy na koncie LUMINA.','Optionally save points and completed levels to your LUMINA account.');
  const valid=()=>current()?.uid===user.uid;
  let active=false, busy=false, pending=false, timer, ref;
  function changed(){
    if(!active)return;
    clearTimeout(timer);
    timer=setTimeout(run,1200);
  }
  async function run(){
    if(!valid())return;
    if(busy){pending=true;return;}
    busy=true;
    btn.disabled=true;
    msg.textContent=tr('Łączenie…','Connecting…');
    try{
      if(!navigator.onLine)throw Error('offline');
      const f=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
      const db=f.getFirestore(user.auth.app);
      if(!valid())return;
      if(!ref){
        const target=f.doc(db,'course_progress','ccplay-v1-'+user.uid);
        // Owner-only rules cannot read a missing document. Merge metadata without touching scores.
        await f.setDoc(target,{userId:user.uid,courseId:'ccplay-v1',lessonId:'games'},{merge:true});
        ref=target;
      }
      const result=await f.runTransaction(db,async tx=>{
        const doc=await tx.get(ref);
        if(!valid()||doc.data()?.userId!==user.uid)throw Error('account');
        const previous=doc.data().play;
        const next=merge(previous,read(),games);
        if(JSON.stringify(previous)!==JSON.stringify(next))tx.update(ref,{play:next});
        return next;
      });
      if(!valid())return;
      apply(merge(result,read(),games));
      msg.textContent=tr('Zsynchronizowano.','Scores synced.');
    }catch{
      if(valid())msg.textContent=tr('Brak synchronizacji. Spróbuj ponownie.','Sync unavailable. Try again.');
    }finally{
      busy=false;btn.disabled=false;
      if(pending){pending=false;changed();}
    }
  }
  btn.onclick=()=>{active=true;run();};
  window.addEventListener('online',()=>{if(active)run();});
  document.addEventListener('visibilitychange',()=>{if(active&&!document.hidden)run();});
  return changed;
}
