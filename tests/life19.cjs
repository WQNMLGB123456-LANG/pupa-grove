'use strict';
// Render only in a temporary, offline browser. No fixture can overwrite player data.
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict');
const url=pathToFileURL(path.resolve(process.env.GAMEPATH||'dist/甲虫物语·林间杯.html')).href;
(async()=>{
 const br=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await br.newPage({offline:true,reducedMotion:'reduce',hasTouch:true,viewport:{width:390,height:838}}),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.setDefaultTimeout(60000);
 const btn=k=>p.locator('[data-v14="'+k+'"]'),tap=k=>btn(k).tap();
 const snap=async name=>{if(process.env.PHOTO19)await p.screenshot({path:path.join(process.env.PHOTO19,'take19-'+name+'.jpg'),quality:94})};
 const still=async()=>{await p.waitForSelector('#print19:visible');await p.locator('#print19').evaluate(el=>el.decode())};
 await p.goto(url,{timeout:90000});
 const check=await p.evaluate(()=>{
  chronos.speed(0);
  let total=0;
  for(const sp of Object.keys(SP))for(const sex of ['M','F']){
   const a={...ecology13.specimen(sp),sex,mm:SP[sp].base[+(sex==='F')]},before=JSON.stringify(a);
   const r=[0,1,2,3].map(i=>patina19.read(patina19.demo(a,i)));
   if(r.some((o,i)=>o.stage!==i||o.pace<=0||o.seed!==r[0].seed||!Number.isFinite(o.wear))||r[3].pace>=r[1].pace||r[2].wear<=r[1].wear||r[0].fresh<.99||JSON.stringify(a)!==before)throw Error('age '+sp);
   total+=4
  }
  const s=sp=>({...example(sp,'M'),sp,sex:'M',mm:SP[sp].base[0],jaw:7,variant:3});
  const grips=['rhino','herc','flat'].map(sp=>{
   const q=contact16.solve({a:s(sp),b:s('rain'),i:5,j:0,k:0,l:0,left:95,right:48});
   const g=q.grapple,t=contact16.moment(q);
   if(!g||!(g.end>=g.start)||!Number.isFinite(t))throw Error('grapple '+sp);
   return g.kind
  });
  // Half-day clocks capture true changes. Historical entries cannot use future scars.
  const b=make('rhino','adult',{life8:20,age:0});
  keepsake19.register(b,'emerge');
  for(let t=0;t<40;t++){b.age+=.5;keepsake19.step(b);keepsake19.step(b)}
  const ledger=b.reels19.map(e=>e.kind);
  const old={...get(1),reels19:undefined,pics19:[null,{at:0,age:0,view:'eye',src:'data:text/html,test'}]};
  keepsake19.sanitize(old,{list:[old],time:S.time});
  if(old.pics19||old.reels19[0].kind!=='restore')throw Error('legacy');
  return {total,grips,ledger}
 });
 assert.deepEqual(check,{total:208,grips:['fork','pincer','stag'],ledger:['emerge','mature','late']});
 console.log('PASS age profiles, age thresholds, saved history and three grips',check);
 const behaviors=await p.evaluate(()=>{
  const seen=new Set();
  for(const key of ['rhino','diver','tiger','rain']){
   const b=ecology13.specimen(key),land=grove14.create(THREE,key==='diver');
   for(const food of [0,87]){
    const sim=track14.create(THREE,{...b,food},land);
    sim.startle();let word=sim.step(.05);if(word.action!=='startle')throw Error('startle');
    sim.forage();
    const acts=new Set();
    for(let i=0;i<1600;i++){
     const a=sim.step(.045);if(a.action)acts.add(a.action);
     if(!Number.isFinite(a.position.y))throw Error('terrain')
    }
    if(!acts.has('taste')||acts.has('feed')!==!!food)throw Error(key+' '+food+' '+[...acts]);
    for(const a of acts)seen.add(a)
   }
   optics14.discard(land.group)
  }
  return [...seen]
 });
 console.log('PASS startle and food states',behaviors);
 const initial=await p.evaluate(()=>{const before=JSON.stringify(S);vivarium14.open('sp-rhino',true);return before});
 await tap('texture');
 for(const stage of ['久战','暮年','初羽','成熟']){
  await tap('phase');assert.ok((await btn('phase').innerText()).includes(stage));
  await p.waitForFunction(()=>document.querySelector('#doing14').textContent.includes('甲面'));
  if(stage==='暮年')await snap('demo')
 }
 await tap('hold');await tap('food');await tap('tap');
 assert.ok(await btn('keep').isHidden());
 assert.equal(await p.evaluate(()=>JSON.stringify(S)),initial);
 await p.selectOption('#select14','1');await tap('hold');await tap('texture');
 await p.waitForFunction(()=>document.querySelector('#doing14').textContent.includes('甲面'));
 await p.waitForTimeout(200);await snap('vivarium');await tap('keep');
 const frame=await p.evaluate(()=>get(1).pics19?.[0]?.src);
 assert.ok(frame?.startsWith('data:image/jpeg;base64,')&&frame.length<=156000);
 await tap('reel');await still();assert.equal(await p.locator('#print19').getAttribute('src'),frame);
 assert.equal(await p.evaluate(()=>$('modalbody').scrollWidth<=$('modalbody').clientWidth+2),true);
 await snap('phone');
 await p.locator('.shot19').first().tap();await still();assert.ok((await p.locator('#plateTag19').innerText()).includes('模型重现'));
 await p.setViewportSize({width:1200,height:910});await snap('album');
 await p.locator('[data-zoom=texture]').tap();await still();
 await p.locator('#return19').tap();await tap('eye');await tap('keep');await tap('foot');await tap('keep');
 await p.evaluate(()=>{if(get(1).pics19.length!==3||keepsake19.snap(get(1),$('world14'),'foot'))throw Error('photo limit');vivarium14.stop();closeBox();specimenDeck.open(1)});
 await p.locator('.sdInfo .openPhoto19').tap();await still();
 await p.locator('#delete19').tap();await p.locator('#no19').tap();
 assert.equal(await p.locator('#album19 .shot19 img').count(),3);
 await p.locator('#delete19').tap();await p.locator('#yes19').tap();await still();
 assert.equal(await p.locator('#album19 .shot19 img').count(),2);
 await p.evaluate(()=>{const b=get(1);finishDuel(b,get(2),true,false);remove(b,'归档测试');save()});
 await p.evaluate(async()=>{
  const json=JSON.stringify({format:KEY,data:S});
  await readSave(new File([json],'game.json',{type:'application/json'}));
  if(!pending?.archive.find(b=>b.id===1)?.pics19?.[0])throw Error('missing imported photo');
  loadPending();save()
 });
 await p.reload({timeout:90000});
 const restored=await p.evaluate(()=>{chronos.speed(0);const b=S.archive.find(b=>b.id===1);memories12.open(b.id);
  return [b.pics19[0].src,b.pics19.length,b.reels19.some(v=>v.kind==='duel')]
 });
 assert.ok(restored[0]===frame&&restored[1]===2&&restored[2]);
 await p.locator('#memory12 .openPhoto19').tap();await still();
 assert.equal(await p.locator('#take19').count(),0);
 assert.deepEqual(errors,[]);
 console.log('PASS demo isolation, touch, real JPEG, model playback, card, archive, reload, cancel, removal, photo limit')
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})