import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
import {runInNewContext} from 'node:vm';

// Exercise the real chat DOM with an in-memory transport. Never load Firebase.
const read = file => readFileSync(new URL('../lumi-kids/app/'+file,import.meta.url),'utf8');
const source = read('app.js');
test('Push tap on a Kids device opens the Kids app',async()=>{
  const sw = read('../../firebase-messaging-sw.js');
  const opened = [];
  const click = runInNewContext(sw.slice(sw.indexOf('function isLumiKidsDevice()'),sw.indexOf('function handleLuminaNotificationClickDefault('))+'\nhandleLuminaNotificationClick',{
    caches:{open:async()=>({match:async key=>key==='/__lumi-kids-device'})},
    clients:{matchAll:async()=>[],openWindow:url=>opened.push(url)},
    self:{location:{origin:'https://example.org'}},ccUpdateAppBadge(){}
  });
  let pending;
  click({stopImmediatePropagation(){},notification:{close(){}},waitUntil:p=>{pending=p}});
  await pending;
  assert.deepEqual(opened,['https://example.org/lumi-kids/app/']);
});
function part(from,to) {
  const start = source.indexOf(from), end = source.indexOf(to,start+1);
  assert.ok(start >= 0 && end > start,from);
  return source.slice(start,end);
}
test('Parent panel restores only approved missing conversations', async () => {
  const block = part('  // Odtwarzaj jedynie','  await loadNames([me.uid, c.childUid');
  const restore = runInNewContext('(async(c,ensureChats)=>{'+block+'})',
    {MAMA_UID:'adult',cfg:{familyChats:{adult:'room'}}});
  const c = {childUid:'child',enabled:true,contacts:[],familyChats:{}};
  let calls = 0;
  const ensure = () => { calls++; };
  await restore(c,ensure);
  await restore({...c,contacts:['adult'],revoked:true},ensure);
  assert.equal(calls,0);
  c.contacts.push('adult');
  await restore(c,ensure);
  await restore(c,ensure);
  assert.equal(calls,1);
  assert.equal(c.familyChats.adult,'room');
});
const fixture = [
  "const main=document.getElementById('app');",
  part('const EMOJI =','const APP_URL'),
  part('let unsubs =','function isGuardian('),
  part('function fmtTime(', '(function motion()'),
  part('async function openChat(', '// ── Panel rodzica'),
  `const myKey = async ()=>'kid', avatarOf=()=>avatar('Alex',true), isGuardian=()=>false;
  const playChime=()=>{}, nameOf=()=> 'Test';
  const updateDoc=async(ref,data)=>writes.push({ref,data});
  const sendDm=(id,uid,value,reply)=>new Promise(resolve=>{window.sent={value,reply};window.finish=resolve});
  const watchMessages=(id,fn)=>{window.feed=fn;return ()=>{window.closedChat=true}};
  me={uid:'kid'};
  window.writes=[];
  window.startTest=()=>openChat('chat','adult','Alex',()=>{});
  window.show=n=>feed(Array.from({length:n},(_,i)=>({id:String(i),ref:i,text:'Test '+i,
    senderAuthUid:'adult',receiverAuthUid:'kid'})));
  `,
  part('function watchConfig(', 'async function screenContact('),
  `cfg={enabled:true,childUid:'kid',contacts:['adult'],familyChats:{adult:'chat'}};
  const db={}, doc=()=>null, onSnapshot=(_,next)=>{window.configSnapshot=data=>next({exists:()=>true,data:()=>data});return ()=>{}};
  `
].join('\n');

test('Unread totals include all family conversations, even if the last one is empty',()=>{
  const document={}, counts=new Map(), listeners={};
  const watch=runInNewContext(part('function watchUnread(', 'function watchConfig(')+'\nwatchUnread',{
    document, generation:0, me:{uid:'kid'}, unsubs:[],
    watchMessages:(id,fn)=>{listeners[id]=fn}
  });
  const msg={receiverAuthUid:'kid'};
  for(const id of ['a','b','c']) watch(id,{},id,counts);
  listeners.a([msg,msg]); listeners.b([msg]); listeners.c([]);
  assert.equal(document.title,'(3) LUMI KIDS');
  listeners.a([]);
  assert.equal(document.title,'(1) LUMI KIDS');
});

test('LUMI KIDS: visible receipts, reply, reactions, draft, offline, keyboard and back',async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    for (const width of [360,1440]) {
      const page=await browser.newPage({viewport:{width,height:720}});
      page.setDefaultTimeout(3500);
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('**/*',r=>r.abort());
      await page.setContent(read('index.html').replace(/<script[^>]*><\/script>/g,''));
      await page.addStyleTag({content:read('app.css')});
      await page.addScriptTag({content:fixture});
      assert.deepEqual(errors,[]);
      await page.evaluate(async()=>{await startTest();show(30)});
      await page.waitForFunction(()=>writes.some(w=>w.ref===29));
      assert.equal(await page.evaluate(()=>writes.some(w=>w.ref===0)),false);
      await page.evaluate(()=>{document.querySelector('.list').scrollTop=0;show(31)});
      await page.waitForFunction(()=>writes.some(w=>w.ref===0));
      assert.equal(await page.locator('.list').evaluate(e=>e.scrollTop),0);
      await page.click('.latest');
      await page.locator('.msg-actions').last().click();
      await page.click('.acts:not([hidden]) [aria-pressed]');
      assert.ok(await page.evaluate(()=>writes.some(w=>w.ref===30 && w.data.reactions)));
      await page.click('.acts:not([hidden]) [title="Odpowiedz"]');
      await page.setViewportSize({width,height:320});
      await page.waitForFunction(()=>document.querySelector('.composer').getBoundingClientRect().bottom<=321);
      assert.ok(await page.locator('.list').evaluate(e=>e.clientHeight>50));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.fill('#msg','Pierwsza');
      await page.click('[aria-label="Wyślij"]');
      assert.equal(await page.evaluate(()=>sent.reply.id),'30');
      await page.fill('#msg','Druga');
      await page.evaluate(()=>finish(true));
      assert.equal(await page.inputValue('#msg'),'Druga');
      await page.context().setOffline(true);
      await page.waitForSelector('.composer button[type=submit]:disabled');
      await page.context().setOffline(false);
      await page.click('[aria-label="Wyślij"]');
      await page.evaluate(()=>finish(false));
      assert.equal(await page.inputValue('#msg'),'Druga');
      assert.match(await page.textContent('.send-state'),/Nie wysłano/);
      await page.click('[aria-label="Wróć"]');
      assert.equal(await page.evaluate(()=>window.closedChat),true);
      await page.evaluate(async()=>{
        await startTest();
        show(2);
        configSnapshot(cfg);
      });
      assert.equal(await page.locator('.b').count(),2);
      await page.evaluate(()=>configSnapshot({...cfg,contacts:[]}));
      assert.equal(await page.locator('.b').count(),0);
      assert.equal(await page.locator('#msg').count(),0);
      assert.deepEqual(errors,[]);
      await page.close();
    }
  } finally {await browser.close()}
});
