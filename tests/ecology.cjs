'use strict';
// Run after building either offline page. No simulation state or clock hooks are replaced.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const game=process.env.GAMEPATH||path.join(__dirname,'../dist/甲虫物语·林间杯.html');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:900},hasTouch:true,offline:true});
  const errors=[];
  p.setDefaultTimeout(6500);
  p.on('pageerror',e=>{if(!errors.length)console.error(e.stack);errors.push(e.message)});
  await p.goto(pathToFileURL(path.resolve(game)).href);
  await p.click('#rate70');

  // Advance the real trajectory planner independently of GPU speed. Every supported
  // destination must complete a full outward and return leg before a queued change.
  const report=await p.evaluate(()=>{
   const species=Object.keys(SP),t=terrain13;
   let routes=0,frames=0,longest=0;
   for(const sp of species){
    // The starter's personality is random. Fix the specimen's pace for stable tolerances.
    const b={...get(1),sp,sex:'M',mm:SP[sp].base[0],quirk:'好奇',habits12:{},energy:80,climate:0};
    if(!Object.hasOwn(t.table,sp))throw Error('missing habitat '+sp);
    const pool=t.available(b);
    const expected=sp==='diver'?['swim','surface','weed']:['climb','hollow','dig','patrol'].filter((k,i)=>t.table[sp][i]>0);
    if(pool.length<2||pool.join()!==expected.join())throw Error('unexpected routes '+sp);
    for(let i=0;i<16;i++)if(!pool.includes(t.select(b,i,'')))throw Error('invalid auto route '+sp);
    for(const mode of pool){
     const m=t.create(b),next=pool.find(k=>k!==mode);
     m.request(mode);
     const start=m.step(0);
     const check=(ok,msg)=>{if(!ok)throw Error(sp+'/'+mode+': '+msg)};
     check(start.mode===mode,'initial route');
     let prev=start,marked=false,queued=false,hidden=false,inside=false,exit=false,high=false,dive=false;
     let low=1,deep=0,breath=0,count=0;
     while(count++<4400){
      const q=m.step(1/60);
      const jump=Math.hypot(q.x-prev.x,q.y-prev.y);
      check(jump<24,'jump '+jump+' at '+q.label);
      longest=Math.max(longest,jump);frames++;
      if(q.cycle!==start.cycle){
       check(queued&&q.mode===next&&!q.queued,'queued destination not reached');
       check(Math.hypot(q.x-start.x,q.y-start.y)<24,'did not return to base');
       break
      }
      check(q.mode===mode&&q.water===(sp==='diver'),'wrong habitat');
      check(q.x>0&&q.x<1000&&q.y>0&&q.y<500&&q.span>0&&Number.isFinite(q.angle+q.tilt+q.spin),'invalid pose');
      check(q.depth>=0&&q.depth<=1&&q.height>=0&&q.height<=1,'depth range');
      check(Math.abs(q.depth-prev.depth)<.13&&Math.abs(q.height-prev.height)<.13,'depth discontinuity');
      if(q.record&&!q.hidden)marked=true;
      if(q.height>.97)high=true;
      if(q.hidden)hidden=true;
      if(q.cave&&q.kind==='squeeze'&&q.record){
       if(!hidden&&q.y<190)inside=true;
       if(hidden&&q.y>290)exit=true
      }
      if(q.earth&&q.kind==='dig'){
       if(!q.out&&q.depth>.97)inside=true;
       if(q.out&&hidden&&q.depth<.03)exit=true
      }
      if(q.breathe){check(q.depth===0&&q.y<160,'breathing underwater');breath++}
      if(breath&&q.depth>.70)dive=true;
      low=Math.min(low,q.depth);deep=Math.max(deep,q.depth);
      if(!queued&&q.progress>.62){
       m.request(next);
       const at=m.step(0);
       check(at.queued===next&&at.mode===mode&&Math.hypot(at.x-q.x,at.y-q.y)<.01,'reroute snapped');
       queued=true
      }
      prev=q
     }
     check(count<=4400&&marked,'route never completed or could not be recorded');
     if(mode==='climb')check(high,'missing high perch');
     if(mode==='hollow'||mode==='dig')check(inside&&hidden&&exit,'incomplete concealment cycle');
     if(mode==='surface')check(breath>20&&dive,'incomplete breathing cycle');
     if(sp==='diver')check(deep>.7&&low<.35,'no depth change');
     routes++
    }
   }
   return {species:species.length,routes,frames,maxStep:longest.toFixed(2)}
  });
  assert.equal(report.species,26);
  assert.ok(report.routes>=95);

  // Decode both environments before exercising every catalogue sample so a
  // loading placeholder cannot conceal a renderer error.
  const demo=await p.evaluate(async()=>{
   await Promise.all([false,true].map(w=>biotope13.image(w).decode()));
   const before=JSON.stringify(S),stored=JSON.stringify(localStorage);
   for(const key of Object.keys(SP)){
    ecology13.open('sp-'+key);
    ecology13.toggle('run');
    if($('ecoSelect13').value!=='sp-'+key||!$('ecoRecord13').hidden||$('ecoLive13').textContent.includes('正在打开'))throw Error('bad preview '+key);
    ecology13.mark()
   }
   return [before===JSON.stringify(S),stored===JSON.stringify(localStorage)]
  });
  assert.deepEqual(demo,[true,true],'catalogue changed progress');
  await p.selectOption('#ecoSelect13','sp-diver');
  await p.click('#ecoZoom13');
  assert.equal(await p.locator('#ecoPage13.zoom13 [data-point]:visible').count(),0);
  assert.match(await p.innerText('#ecoZoom13'),/全景/);
  await p.click('#ecoStage13');
  assert.match(await p.innerText('#ecoZoom13'),/跟拍/);
  await p.click('#ecoRate13');
  assert.equal(await p.innerText('#ecoRate13'),'2×');

  for(const [width,height] of [[1366,900],[390,844],[320,740]]){
   await p.setViewportSize({width,height});
   for(const key of ['sp-diver',1]){
    const layout=await p.evaluate(key=>{
     ecology13.open(key);ecology13.toggle('run');
     const root=$('ecoPage13'),canvas=$('ecoStage13'),r=canvas.getBoundingClientRect();
     const overflow=['#modal','#modalbody','#ecoPage13','.ecoBar13','.ecoRoutes13','.ecoLinks13'].filter(s=>{
      const e=document.querySelector(s);return e.scrollWidth>e.clientWidth+2
     });
     return {overflow,visible:r.left>=0&&r.right<=innerWidth+1&&r.width>240&&Math.abs(r.width/r.height-2)<.03,
      buttons:root.querySelectorAll('[data-route]').length,paused:$('ecoPause13').textContent}
    },key);
    assert.deepEqual(layout,{overflow:[],visible:true,buttons:key===1?4:3,paused:'继续'},width+'px '+key)
   }
  }
  await p.evaluate(()=>{ecology13.open(1);document.querySelector('[data-route="climb"]').click()});
  await p.waitForSelector('#ecoRecord13:enabled');
  await p.click('#ecoPause13');
  assert.ok(await p.evaluate(async()=>{
   const canvas=$('ecoStage13'),still=canvas.toDataURL();
   await new Promise(resolve=>setTimeout(resolve,120));
   return canvas.toDataURL()===still
  }),'paused image moved');
  await p.click('#ecoRecord13');
  assert.equal(await p.isDisabled('#ecoRecord13'),true);
  await p.evaluate(()=>ecology13.mark());
  const progress=()=>p.evaluate(()=>{
   const b=get(1);
   return [Object.keys(b.eco13),b.memories12.filter(e=>e.title==='栖地观察 · '+terrain13.modes.climb).length,b.bond13.days]
  });
  assert.deepEqual(await progress(),[['climb'],1,1]);
  await p.click('[data-point="dig"]');
  assert.match(await p.innerText('#ecoPause13'),/暂停/);
  assert.equal(await p.locator('[data-route="dig"].queue13,[data-route="dig"].on13').count(),1);
  await p.reload();
  await p.click('#rate70');
  assert.deepEqual(await progress(),[['climb'],1,1],'saved observation not restored');
  assert.deepEqual(errors,[]);
  console.log('ecology13 OK · previews / motion / controls / autosave / widths 320–1366',report)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
