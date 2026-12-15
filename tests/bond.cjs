'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const game = process.env.GAMEPATH || path.join(__dirname, '..', 'dist', '甲虫物语·林间杯.html');

(async () => {
 const browser = await chromium.launch({executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined});
 try {
  const page = await browser.newPage({viewport:{width:1366,height:900},offline:true,hasTouch:true});
  const errors = [];
  page.on('pageerror', e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(game)).href);
  await page.click('#rate70');
  const start = await page.evaluate(()=>{
   const b=get(1);
   delete b.bond13;
   bond13.ensure(b);
   bond13.open(b.id);
   return [b.food,b.energy,b.bond13.days,bond13.label(b)]
  });
  assert.deepEqual(start.slice(2),[0,'初识']);
  assert.match(await page.innerText('#bn13Summary'),/今天还没记下/);
  await page.click('#bn13Quiet');
  await page.click('#bn13Return');
  await page.evaluate(()=>bond13.open(5));
  assert.equal(await page.locator('[data-bond]').count(),0);
  await page.click('#bn13Quiet');
  await page.waitForFunction(()=>get(5).bond13?.days===1);
  assert.equal(await page.evaluate(()=>get(1).bond13.days),0,'closing a quiet visit cancels its reward');
  await page.evaluate(()=>bond13.open(1));
  await page.click('[data-bond].prefer');
  assert.equal(await page.isDisabled('#bn13Quiet'),true);
  const feedback=await page.evaluate(()=>{
   const b=get(1);
   const before=[b.food,b.energy];
   for(const k of ['mist','feed','eco','observe'])bond13.meet(b,k);
   bond13.meet(b,'tap');bond13.meet(b,'tap');
   const tired=bond13.label(b);
   const act=bond13.adapt(b,'tap',habits12.react(b,'tap'));
   S.time++;
   const recovery=bond13.label(b);
   const log=bond13.meet(b,'observe');
   S.time++;
   const sameDay=bond13.meet(b,'feed');
   for(let i=2;i<=6;i++){S.time=2*i;bond13.meet(b,'observe')}
   // Day seven is hot. A familiar cue should never override physical discomfort.
   const warm=habits12.react(b,'shade');
   if(heat(b)&&bond13.adapt(b,'shade',warm)!==warm)throw Error('heat ignored');
   b.climate-=temp(b)-23;
   bond13.open(1);
   const k=document.querySelector('[data-bond].prefer').dataset.bond;
   const original=habits12.react(b,k);
   const familiar=bond13.adapt(b,k,original);
   return {sameDay,tired,recovery,log,stance:act.stance,days:b.bond13.days,changed:familiar.title!==original.title,
    level:bond13.label(b),milestones:b.memories12.filter(m=>m.title.startsWith('相伴 · ')).length,
    before,after:[b.food,b.energy]}
  });
  assert.deepEqual(feedback,{sameDay:false,tired:'想静一静',recovery:'初识',log:true,stance:'rest',days:7,
   changed:true,level:'相处默契',milestones:4,before:start.slice(0,2),after:start.slice(0,2)});
  for(const width of [1366,390,320]){
   await page.setViewportSize({width,height:width===1366?900:740});
   const overflow=await page.evaluate(()=>['#bn13Page','.bn13Hero','#bn13Controls','#bn13Days','#modal'].filter(s=>{
    const e=document.querySelector(s);return e.scrollWidth>e.clientWidth+1
   }));
   assert.deepEqual(overflow,[],width+'px overflow');
   if(process.env.BOND_PICTURES)await page.screenshot({path:path.join(process.env.BOND_PICTURES,'bond13-'+width+'.png')});
  }
  await page.click('#bn13Days button[data-day="1"]');
  assert.match(await page.innerText('#bn13Legend'),/第 1 天/);
  await page.reload();
  await page.click('#rate70');
  assert.deepEqual(await page.evaluate(()=>{
   const b=get(1);
   const saved=[b.bond13.days,bond13.label(b),bond13.meet(b,'eco')];
   for(let i=7;i<=20;i++){S.time=2*i;bond13.meet(b,'eco')}
   const q={born:0,bond13:{days:1000,when:0,noise:4,history:[{time:0,type:'__proto__'},{time:0,type:'<img>'},
    {time:40,type:'eco'},{time:39,type:'observe'},{time:41,type:'air'},null]}};
   const clean=bond13.ensure(q,S);
   return saved.concat(b.bond13.history.length,b.bond13.days,clean.history.length,clean.noise,clean.days)
  }),[7,'相处默契',false,10,21,1,0,1]);
  assert.deepEqual(errors,[]);
  console.log('bond13 OK · daily visits / cancellation / quiet recovery / relationship / memories / reload / widths 320–1366');
 } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
