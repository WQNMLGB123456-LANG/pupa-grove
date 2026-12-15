'use strict';
// Exercise the actual offline scripts, including cases with no graphics driver.
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--disable-webgl']});
 try{
  const page=await browser.newPage({offline:true,reducedMotion:'no-preference'}),errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(pathToFileURL(path.resolve(process.env.GAMEPATH||'dist/甲虫物语·林间杯.html')).href);
  const report=await page.evaluate(()=>{
   chronos.speed(0);
   const c=contact16,all=Object.keys(SP);
   const specimen=(sp,sex='M',jaw=7)=>({...example(sp,sex),sp,sex,mm:SP[sp].base[+(sex==='F')],jaw,variant:3});
   const check=(test,why)=>{if(!test)throw Error(why)};
   const base={a:specimen('rhino'),b:specimen('rain'),left:95,right:48,i:5,j:0,k:0,l:0};
   const save=JSON.stringify([S,localStorage.getItem(KEY)]);
   const shot=c.solve(base);
   check(shot.hit>.15&&shot.hit<.6&&shot.stats[1].peak>.30&&shot.stats[1].tilt>.48,'missing rhino lift');
   check(shot.parts[0]==='horn'&&shot.catch>=shot.hit&&shot.scoop,'lift before horn contact');
   check(JSON.stringify(c.solve(base))===JSON.stringify(shot),'nondeterministic solution');
   const ice=c.solve({...base,venue:3});
   check(ice.stats[0].slip+ice.stats[1].slip>shot.stats[0].slip+shot.stats[1].slip,'ice friction');
   const compare={...base,b:specimen('flat'),left:61,right:65};
   const postures=[0,1,2].map(stance=>c.solve({...compare,stance}));
   check(Math.min(...postures.map(p=>p.margin))<0&&Math.max(...postures.map(p=>p.margin))>0,'stance cannot change outcome');
   for(const sp of all){
    const b=specimen(sp);
    const mirror=c.solve({a:b,b:{...b},left:65,right:65,i:0,j:0});
    check(mirror.margin===0,'side bias '+sp)
   }
   const checkWear=[chitin14.condition({...base.a,life8:100,age:1,wins:0,loss:0}),chitin14.condition({...base.a,life8:100,age:90,wins:9,loss:9})];
   check(checkWear[0].wear<checkWear[1].wear&&checkWear[0].fresh>checkWear[1].fresh,'age wear');
   const summary={solves:0,held:0,released:0,hit:0,maxDepth:0,poses:0,postures:postures.map(p=>p.margin)};
   for(let j=0;j<all.length;j++)for(const sex of ['M','F'])for(let venue=0;venue<6;venue++){
    const a=specimen(all[j],sex,1+(j+venue)%9),b=specimen(all[(j+1+venue*3)%all.length]);
    const p=c.solve({a,b,i:5,j:venue,left:57+j,right:70,k:j%4,l:venue%5,venue,stance:venue%3,rival:j%3,aim:(venue-2.5)*.183});
    const id=a.sp+'/'+b.sp+' '+sex+' '+venue;
    check(Math.abs(p.edge)<=23&&(p.hit===null?p.amount===0:p.amount>=16&&p.amount<=36),'scoring '+id);
    if(p.hit!=null){summary.hit++;check(p.hit>0&&p.impulse>0,'empty hit '+id)}
    if(p.catch!=null){
     summary.held++;if(p.escape)summary.released++;
     check(p.hit!=null&&p.catch>=p.hit&&p.broken>p.catch,'bad hold '+id)
    }
    for(const [A,B] of p.frames){
     check(A.every(Number.isFinite)&&B.every(Number.isFinite)&&A[0]<B[0],'invalid body '+id);
     check(A[1]>.07&&B[1]>.07&&A[1]<2.5&&B[1]<2.5,'height '+id);
     for(let k=13;k<30;k+=3)check(A[k]>=0&&B[k]>=0,'feet below floor '+id);
     summary.poses++
    }
    summary.maxDepth=Math.max(p.depth,summary.maxDepth);
    summary.solves++
   }
   check(summary.hit>summary.solves*.87&&summary.released>0&&summary.held>summary.released,JSON.stringify(summary));
   check(summary.maxDepth<.14,'solver overlap '+summary.maxDepth);
   const pair=[wrestle15.rig(THREE,base.a,1),wrestle15.rig(THREE,base.b,-1)];
   try{
    for(const win of [true,false]){
     const g={demo:true,launch:0,prev:win?81:-81,pos:win?100:-100,over:true,lock:true,history:[{win,i:5,j:0,physics:shot}]};
     const pose=t=>{
      const p=wrestle15.sample(pair,g,t*1280);
      return pair.flatMap(q=>[...q.node.position.toArray(),...q.node.quaternion.toArray(),p.flight])
     };
     const lift=pose(.612),end=pose(1);
     check(end.every(Number.isFinite)&&Math.abs(pair[+win].node.position.x)>4.8&&pair[+win].node.position.y<0,'no ring out');
     check(JSON.stringify(pose(.612))===JSON.stringify(lift),'replay mismatch')
    }
   }finally{pair.forEach(q=>optics14.discard(q.node))}
   check(save===JSON.stringify([S,localStorage.getItem(KEY)]),'solution changed save');
   return summary
  });
  // Drive the real arena through a match point in this disposable profile.
  // Only the initial position, opponent choice and stats are fixture inputs.
  const start=await page.evaluate(()=>{
   const mount=sumo15.mount;
   sumo15.mount=(canvas,g,kind)=>{window.bout16=g;return mount(canvas,g,kind)};
   const a=get(1);arena(a.id,false);
   return [a.energy,a.wins||0]
  });
  await page.waitForSelector('#venueRoll');
  await page.evaluate(()=>{if(!$('venueSkip').hidden)$('venueSkip').click()});
  await page.click('#venueStart');
  await page.waitForSelector('#stance16');
  await page.evaluate(()=>{
   const g=window.bout16;
   g.pos=99;g.a.charged=true;g.actual=4;g.b.stun=true;
   Object.assign(g.b.b,{sp:'flat',sex:'M',mm:SP.flat.base[0]*.71,talent:'健壮',energy:1,wins:0});
   duelRing.pickAction(0);duelRing.setStance(0);duelRing.play(3);
  });
  await page.waitForTimeout(150);await page.evaluate(()=>duelRing.play(3));
  await page.waitForSelector('.duelEnd');
  const summary=()=>page.evaluate(()=>[get(1).energy,get(1).wins,bout16.pos,bout16.history.length]);
  const settled=await summary();
  assert.deepEqual(settled,[start[0]-10,start[1]+1,100,1]);
  await page.click('#review15');
  await page.click('#touch16');await page.click('#review15');
  assert.deepEqual(await summary(),settled,'replay spent energy or posted a second win');
  console.log('PASS  Real match point, single settlement and final replay');
  assert.deepEqual(errors,[]);
  console.log('PASS  Deterministic contact, slip, lock, stance reversal, ring-out and replay',report)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
