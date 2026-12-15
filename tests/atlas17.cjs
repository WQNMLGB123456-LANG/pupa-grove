'use strict';
// Exercise the offline game with isolated storage. No clock mocking or WebGL
// device is needed to check the underlying 3D rig and the live fallback.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const br=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--disable-webgl']});
 try{
  const errors=[],page=await br.newPage({offline:true,viewport:{width:390,height:844},reducedMotion:'no-preference',hasTouch:true});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(process.env.GAMEPATH||'dist/甲虫物语·林间杯.html').href);
  const report=await page.evaluate(()=>{
   chronos.speed(0);
   const c=contact16,check=(ok,s)=>{if(!ok)throw Error(s)};
   const specimen=sp=>({...example(sp,'M'),sp,sex:'M',jaw:7,mm:SP[sp].base[0],variant:3});
   const base={a:specimen('rhino'),b:specimen('rain'),left:95,right:48,i:5,j:0,k:0,l:0};
   const p=c.solve(base),branches=[0,1,2].map(follow=>c.solve({...base,follow}));
   for(const b of branches){
    check(p.hit===b.hit&&JSON.stringify(c.read(b,p.hit+.02))===JSON.stringify(c.read(p,p.hit+.02)),'changed pre-contact state');
    check(b.frames.flat(2).every(Number.isFinite),'invalid motor output')
   }
   check(new Set(branches.map(b=>b.travel)).size===3&&branches[2].broken<p.broken,'missing counterplay');
   const landing=c.landing(p,1,false),ice=c.landing({...p,venue:3},1,false);
   check(landing.overturn&&landing.duration<ice.duration,'substrate response');
   check(landing.rows.flat().every(Number.isFinite)&&Math.max(...landing.rows.map(v=>Math.abs(v[0])))>2.8,'failed roll');
   check(landing.rows.at(-1).every(v=>v===0)&&c.landing(p,1,true).rows.at(-1)[1]<0,'recovery or ring-out');
   const chip=b=>{
    const r=chitin14.create(THREE,b);let marked=0;
    r.group.traverse(o=>{marked+=o.userData.scuffs||0});optics14.discard(r.group);return marked
   };
   check(!chip(base.a)&&!chitin14.marks({scars17:[null,{part:'head',x:Infinity}]}).length,'phantom marks');
   for(let i=0;i<9;i++)chitin14.record(base.a,[{physics:p}]);
   check(chitin14.marks(base.a).length===6&&chip(base.a)===6,'scuffs lost');
   const m=sumo15.mount;
   sumo15.mount=(el,g,kind)=>{window.match17=g;return m(el,g,kind)};
   const player=get(1);arena(1,false);
   return {turns:branches.map(q=>q.edge),energy:player.energy,marks:chitin14.marks(player).length}
  });
  await page.waitForSelector('#venueRoll');
  await page.evaluate(()=>{if(!$('venueSkip').hidden)$('venueSkip').click()});
  await page.click('#venueStart');
  async function reach(){
   await page.waitForSelector('#stance16');
   await page.evaluate(()=>{
    const g=match17;g.pos=99;g.a.charged=true;g.actual=4;g.b.stun=true;
    Object.assign(g.b.b,{sp:'flat',sex:'M',mm:SP.flat.base[0]*.71,talent:'健壮',energy:1,wins:0});
    duelRing.pickAction(0);duelRing.setStance(0);duelRing.play(3)
   });
   await page.waitForTimeout(140);
   await page.evaluate(()=>duelRing.play(3));
   await page.waitForSelector('#clinch17:not([hidden])');
   assert.deepEqual(await page.evaluate(()=>[match17.history.length,get(1).energy,chitin14.marks(get(1)).length]),[0,report.energy,report.marks]);
  }
  await reach();
  await page.evaluate(()=>duelRing.restart());
  await reach();
  assert.ok(await page.evaluate(()=>Array.from($('clinch17').querySelectorAll('button')).every(b=>b.getBoundingClientRect().right<=innerWidth+1)));
  await page.locator('#clinch17 button').first().tap();
  await page.waitForSelector('.duelEnd');
  assert.deepEqual(await page.evaluate(()=>[match17.history[0].physics.follow,match17.history.length,get(1).energy,chitin14.marks(get(1)).length]),[0,1,report.energy-10,report.marks+1]);
  await page.reload();
  assert.equal(await page.evaluate(()=>chitin14.marks(get(1)).length),report.marks+1);
  assert.deepEqual(errors,[]);
  console.log('PASS  接触前轨迹、三种变招、解扣、翻身、出界、表面擦痕、重开、触屏与重载',report)
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
