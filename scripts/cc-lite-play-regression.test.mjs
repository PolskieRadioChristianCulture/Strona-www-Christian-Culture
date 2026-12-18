import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {playEntries} from './cc-play-search.mjs';

test('CC PLAY links reach each game from both catalogs', () => {
  const entries = playEntries();
  assert.equal(new Set(entries.map(x=>x.url)).size,10);
  for (const file of ['data/cc-search-index.json','szukaj/catalog.json']) {
    const catalog=JSON.parse(read(file));
    assert.equal(catalog.totalItems,catalog.items.length);
    for (const entry of entries) assert.equal(catalog.items.filter(i=>i.url===entry.url).length,1);
  }
});

const read = file => readFileSync(file, 'utf8');
test('CC Lite loads local modules, images and fonts under its own base', () => {
  const html = read('cclite/index.html');
  const main = html.match(/src="(\/cclite\/assets\/index-[^"]+\.js)"/)[1];
  const js = read(main.slice(1));
  assert.match(js, /return"\/cclite\/"\+t/);
  assert.doesNotMatch(js, /origin\+"\/bible\.json"/);
  const css = read(html.match(/href="\/(cclite\/assets\/index-[^"]+\.css)"/)[1]);
  assert.doesNotMatch(css, /url\(\/assets\/geist/);
  for (const [,file] of (js+css).matchAll(/["(]\/((?:cclite\/)?(?:wallpapers\/|assets\/geist|EMI\.webp)[^")]*?)(?=[")])/g)) {
    assert.ok(file.startsWith('cclite/') && existsSync(file),file);
  }
  const sw = read('cclite/sw.js');
  const hash = createHash('sha256').update(js).digest('hex').slice(0,16);
  assert.ok(sw.includes('"revision":"'+hash+'","url":"'+main.slice(8)+'"'));
});

test('CC PLAY keeps both devices’ scores and does not count repeat sync twice',async()=>{
  const {merge}=await import('data:text/javascript;base64,'+Buffer.from(read('rozrywka/play-sync.js')).toString('base64'));
  const a={awarded:{'quiz-L1':10},totalScore:10,levelsDone:{quiz:{1:true}}};
  const b={awarded:{'quiz-L1':10,'quiz-L2':15},totalScore:25,levelsDone:{quiz:{2:true}}};
  const games=['quiz'];
  const combined=merge(a,b,games);
  assert.equal(combined.totalScore,25);
  assert.deepEqual(combined.levelsDone.quiz,{1:true,2:true});
  assert.deepEqual(merge(combined,b,games),combined);
  assert.deepEqual(merge(b,a,games),combined);
});
