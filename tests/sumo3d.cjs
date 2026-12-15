'use strict';
// Test the shipped single-file game in disposable offline contexts. Never finish
// a match: only a completed match may spend energy or post a league result.
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const game=pathToFileURL(path.resolve(process.env.GAMEPATH||'dist/甲虫物语·林间杯.html')).href;
const errors=[];

async function openPage(browser,webgl){
 const page=await browser.newPage({offline:true,hasTouch:true,viewport:{width:980,height:820},reducedMotion:'no-preference'});
 page.setDefaultTimeout(30000);
 page.on('pageerror',e=>errors.push(e.message));
 if(!webgl)await page.addInitScript(()=>{
  const get=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(kind,...rest){
   return kind.startsWith('webgl')?null:get.call(this,kind,...rest)
  }
 });
 await page.goto(game);
 await page.waitForSelector('#roomCanvas');
 await page.evaluate(()=>{chronos.speed(0);render()});
 return page
}

// Observe the rendered joint batches, not just the buttons or dataset.mode.
// We keep numeric transforms and resource IDs only, never the scene itself.
function watchFrames(){
 const old=THREE.Scene.prototype.onAfterRender,watched=new WeakSet();
 const info=window.sumoFrames={seq:0,disposed:[],live:0};
 THREE.Scene.prototype.onAfterRender=function(renderer,scene,cam,...rest){
  old?.call(this,renderer,scene,cam,...rest);
  if(!cam.isPerspectiveCamera)return;
  const legs=[];
  this.traverseVisible(o=>{if(o.name==='Tibiae'&&o.isInstancedMesh)legs.push(o)});
  if(legs.length!==2)return;
  info.seq++;
  info.camera=cam.matrixWorld.toArray();
  info.pose=legs.flatMap(o=>o.matrixWorld.toArray());
  info.ids=legs.map(o=>o.geometry.uuid);
  if(document.querySelector('#review15')?.textContent==='退出回看'){
   if(!info.replay)info.replay={start:info.pose,count:0,peak:0};
   info.replay.count++;
   info.replay.peak=Math.max(info.replay.peak,...info.pose.map((v,i)=>Math.abs(v-info.replay.start[i])))
  }
  if(document.querySelector('#duelEffects .burst'))info.live++;
  for(const o of legs){
   const g=o.geometry;
   if(watched.has(g))continue;
   watched.add(g);
   g.addEventListener('dispose',e=>info.disposed.push(e.target.uuid))
  }
 }
}
const snapshot=p=>p.evaluate(()=>JSON.stringify([S,localStorage.getItem(KEY)]));
const frame=p=>p.evaluate(()=>window.sumoFrames);
const next=(p,n)=>p.waitForFunction(old=>sumoFrames.seq>old,n);
const mode=(p,id,value)=>p.waitForSelector('#'+id+'[data-mode="'+value+'"]');
async function released(p,ids){
 await p.waitForFunction(keys=>keys.every(id=>sumoFrames.disposed.includes(id)),ids);
 const seq=(await frame(p)).seq;
 await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
 assert.equal((await frame(p)).seq,seq,'Closed duel kept rendering')
}
async function narrow(p,width,height,selectors){
 await p.setViewportSize({width,height});
 const clipped=await p.evaluate(async selectors=>{
  await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())));
  return ['#modalbody',...selectors].filter(s=>{
   const el=document.querySelector(s);
   if(!el||!el.clientWidth)return true;
   const rect=el.getBoundingClientRect();
   return rect.left< -2||rect.right>innerWidth+2||el.scrollWidth>el.clientWidth+2
  })
 },selectors);
 assert.deepEqual(clipped,[],width+'px controls outside viewport')
}
async function openDemo(p,value){
 await p.click('#nav-trophy');
 await p.click('.moveIntro11 button');
 await mode(p,'seeCanvas11',value)
}
async function scrub(p,value){
 await p.locator('#seeScrub11').evaluate((el,n)=>{
  el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}))
 },value)
}
async function demo(p){
 const before=await snapshot(p);
 await openDemo(p,'3d');await next(p,0);
 assert.equal(await p.inputValue('#seeSp11'),'rhino');
 assert.deepEqual(await p.locator('#seeVenue15 option').evaluateAll(opts=>opts.map(o=>o.value)),['0','1','2','3','4','5']);
 const start=await frame(p);
 await scrub(p,0);await next(p,start.seq);
 const ready=await frame(p);
 await scrub(p,455);await next(p,ready.seq);
 const impact=await frame(p);
 assert.ok(impact.pose.every(Number.isFinite)&&ready.pose.some((x,i)=>Math.abs(x-impact.pose[i])>.02),'Both models stayed still during attack');
 await p.click('#angle15');
 await p.waitForFunction(prev=>sumoFrames.camera.some((x,i)=>Math.abs(x-prev[i])>.02),impact.camera);
 const venue=await p.inputValue('#seeVenue15')==='5'?'0':'5';
 const old=await frame(p);
 await p.selectOption('#seeVenue15',venue);
 await next(p,old.seq);
 assert.equal(await p.inputValue('#seeVenue15'),venue);
 await mode(p,'seeCanvas11','3d');
 for(const [w,h] of [[820,440],[320,750],[390,844]])await narrow(p,w,h,['.showMoves11','.seeStage11','.seeTime11','#switch15','#angle15','#seeVenue15']);
 await p.tap('#switch15');await mode(p,'seeCanvas11','2d');
 assert.ok(await p.evaluate(()=>!!document.querySelector('#seeCanvas11').getContext('2d')));
 const seq=(await frame(p)).seq;
 await p.tap('#switch15');await mode(p,'seeCanvas11','3d');await next(p,seq);
 const last=await frame(p);
 await p.getByRole('button',{name:'返回选手席',exact:true}).click();
 await p.waitForSelector('.duelList');
 await released(p,last.ids);
 assert.ok(await snapshot(p)===before,'Move preview changed player data or browser save');
 console.log('PASS  3D 独角仙招式、交锋姿态、切镜、换场、触屏切换画面、窄屏与观摩释放')
}
async function startDuel(p,value){
 await p.evaluate(()=>arena(1,false));
 await p.waitForSelector('#venueRoll');
 await p.evaluate(()=>{const skip=document.querySelector('#venueSkip');if(!skip.hidden)skip.click()});
 await p.click('#venueStart');
 await mode(p,'duelStage',value)
}
async function duel(p){
 const before=await snapshot(p),prior=await frame(p);
 await startDuel(p,'3d');await next(p,prior.seq);
 await narrow(p,390,844,['.duelWrap','.duelArt','#duelStage','#duelChoices']);
 const pairing=()=>p.evaluate(()=>[document.querySelector('#dtitle').textContent,document.querySelector('.duelRight .duelName b').textContent]);
 const initial=await pairing();
 await p.tap('#duelChoices .duelSpec');
 assert.equal(await p.getAttribute('#duelChoices .duelSpec','aria-pressed'),'true');
 await p.tap('#stance16 button:nth-child(3)');
 assert.equal(await p.getAttribute('#stance16 button:nth-child(3)','aria-pressed'),'true');
 await p.keyboard.press('Space',{delay:220});
 await p.keyboard.press('Space');
 await p.waitForSelector('#duelLog > div',{state:'attached'});
 const log=await p.textContent('#duelLog');
 assert.match(log,/第 1 回合.*\d+ 比 \d+.*双重交锋/s);
 assert.match(log,/发力　侧拧 对 .*接触修正 .*最终分差/);
 const recap=log.match(/(我方|对手)(?:推进 (\d+) 格|被挡住了)/);
 assert.ok(recap,'Missing result for first exchange');
 const pos=(recap[1]==='我方'?1:-1)*Number(recap[2]||0);
 assert.equal(await p.textContent('#duelScore > span:first-child'),'我方余 '+(100+pos));
 assert.equal(await p.textContent('#duelScore > span:last-child'),'对手余 '+(100-pos));
 assert.ok((await frame(p)).live>0,'No 3D frame while the attack played');
 await mode(p,'duelStage','3d');
 assert.ok(await snapshot(p)===before,'First exchange settled an unfinished match');
 const beforeReview=await frame(p);
 await p.locator('#review15').tap();
 await next(p,beforeReview.seq);
 await p.waitForFunction(()=>sumoFrames.replay?.count>1);
 await p.waitForFunction(()=>document.querySelector('#review15').textContent==='慢放回看');
 const replay=(await frame(p)).replay;
 assert.ok(replay.peak>.16&&replay.count>=10,'Replay did not show the action '+JSON.stringify([replay.count,replay.peak]));
 assert.equal(await p.textContent('#duelLog'),log,'Replay changed round history');
 assert.equal(await p.textContent('#duelScore > span:first-child'),'我方余 '+(100+pos));
 assert.ok(await snapshot(p)===before,'Replay changed player data');
 await p.evaluate(()=>{
  $('review15').click();$('pause16').click();
  if(!$('touch16').disabled)$('touch16').click()
 });
 await p.waitForSelector('#playback16:not([hidden])');
 assert.equal(await p.textContent('#pause16'),'继续');
 await p.locator('#seek16').evaluate(el=>{el.value=740;el.dispatchEvent(new Event('input'))});
 await p.waitForTimeout(240);
 assert.equal(await p.inputValue('#seek16'),'740');
 assert.equal(await p.textContent('#duelLog'),log);
 await p.tap('#review15');
 await p.waitForSelector('#playback16',{state:'hidden'});
 assert.ok(await snapshot(p)===before,'Seeking changed save');
 const seq=(await frame(p)).seq;
 await p.tap('#restartDuel');
 await mode(p,'duelStage','3d');await next(p,seq);
 assert.deepEqual(await pairing(),initial);
 assert.equal(Number(await p.textContent('.duelRound b')),1);
 assert.match(await p.textContent('#duelScore'),/中线对峙/);
 assert.equal(await p.locator('#duelLog > div').count(),0);
 const last=await frame(p);
 await p.click('#modalbody .dhead [aria-label="关闭"]');
 await released(p,last.ids);
 assert.ok(await snapshot(p)===before,'Restart or close changed player data or browser save');
 console.log('PASS  三维实战、掷骰、真实交锋、推进记录与计分、慢放回看、重开、释放与存档隔离')
}
async function fallback(browser){
 const p=await openPage(browser,false),before=await snapshot(p);
 await openDemo(p,'2d');
 await scrub(p,0);
 await p.evaluate(()=>{window.firstCanvas=document.querySelector('#seeCanvas11').toDataURL()});
 await scrub(p,455);
 assert.ok(await p.evaluate(()=>document.querySelector('#seeCanvas11').toDataURL()!==window.firstCanvas),'Fallback preview stuck');
 await startDuel(p,'2d');
 assert.ok(await p.evaluate(()=>!!document.querySelector('#duelStage').getContext('2d')));
 assert.ok(await snapshot(p)===before,'Fallback changed save');
 await p.close();
 console.log('PASS  无 WebGL 时观摩与实战切回平面')
}
async function main(){
 const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await openPage(browser,true);
  await p.evaluate(watchFrames);
  await demo(p);await duel(p);await p.close();
  await fallback(browser);
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
