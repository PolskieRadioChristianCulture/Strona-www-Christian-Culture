import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import path from 'node:path';
const base=process.argv[2]||'http://127.0.0.1:48127';
const browser=await chromium.launch({channel:'chrome'});
try {
for(const width of [360,768,1440]){
  const p=await browser.newPage({viewport:{width,height:900},permissions:['clipboard-read','clipboard-write']});
  await p.addInitScript(()=>Object.defineProperty(Object.defineProperty(navigator,'share',{value:undefined}),'clipboard',{value:{writeText:async url=>window.copied=url,readText:()=>window.copied}}));
  p.setDefaultTimeout(6000);
  p.on('pageerror',err=>console.log(err.message));
  const check=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url()+' overflow '+width);
  const shot=async label=>{await p.evaluate(()=>document.fonts.ready);await check();if(process.argv[3])await p.screenshot({path:path.join(process.argv[3],label+'-'+width+'.png'),fullPage:true})};
  await p.goto(base+'/biblia-christian-culture/');
  await check();
  await p.click('.bcc-navlinks a[href="/SłowopoSłowie/"]');
  await p.selectOption('#theme',width===360?'night':'paper');
  await shot('katalog');
  for(const term of ['swiatlosc','φως','phos','Mt 6:12','αφες','odpusc']){
    await p.fill('#query',term);
    assert.equal(await p.locator('.cover:visible').count(),1,term);
  }
  await p.fill('#query','brak123');
  await p.click('button[type=reset]');
  await p.waitForSelector('.cover:visible');
  await p.selectOption('#book','Ewangelia Jana');
  assert.equal(await p.locator('.cover:visible').count(),1);
  for(const [chapter,slug] of [['jana/8','jana-8-12-fos'],['mateusza/6','mateusza-6-12-aphes']]){
    await p.goto(base+'/biblia-christian-culture/'+chapter+'/');
    await p.press('#w11','Enter');
    assert.equal(await p.locator('[data-study-verse]:visible').count(),0);
    await p.press('#w12','Enter');
    await p.click('[data-study-verse]:visible');
    await p.waitForURL('**/'+slug+'/');
    await p.reload();
    await shot(slug);
    assert.equal(await p.locator('link[rel=canonical]').count(),1);
    assert.equal((await p.request.get(new URL(await p.locator('meta[property="og:image"]').getAttribute('content')).pathname.replace(/^\//,base+'/'))).status(),200);
    const [download]=await Promise.all([p.waitForEvent('download'),p.click('a[download]')]);
    assert.equal(await download.failure(),null);
    await p.click('#share');
    assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),p.url());
    await p.click('#back');
    await p.waitForURL('**/#w12');
    await p.waitForSelector('#w12:focus');
    await p.click('#bccAudioToggle');
    await p.waitForSelector('#bccAudioBar:visible');
    console.log(width,slug,'PASS');
  }
  await p.close();
}
}finally{await browser.close()}
