'use strict';
// Offline regression for shared geometry, arena contacts and touch inspection.
// Use a fresh profile so the test never touches a player's save.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
const game=pathToFileURL(path.resolve(process.env.GAMEPATH||'dist/甲虫物语·林间杯.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
  const errors=[],p=await browser.newPage({offline:true,viewport:{width:360,height:810},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
  p.setDefaultTimeout(45000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'||/^WebGL (setup|runtime)/.test(m.text()))errors.push(m.text().slice(0,250))});
  await p.goto(game);
  await p.evaluate(()=>{
   chronos.speed(0);render();
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   const sample=(sp,sex='M')=>({...ecology13.specimen(sp),sex,jaw:5,mm:SP[sp].base[+(sex==='F')]});
   const ids=Object.keys(SP);
   check(ids.length===26&&proportion18.examples.length===3,'unexpected catalog');
   for(const sp of ids)for(const sex of ['M','F']){
    const original=sample(sp,sex),before=JSON.stringify(original);
    let prev;
    for(const index of [0,1,2]){
     const tag=[sp,sex,index].join('/'),b=proportion18.demo(original,index);
     check(b!==original&&JSON.stringify(original)===before,'mutated specimen '+tag);
     const m=chitin14.measure(b),r=proportion18.read(b),c=contact16.shape(b);
     check(JSON.stringify(c.m)===JSON.stringify(m)&&JSON.stringify(m.proportion)===JSON.stringify(r),'shape mismatch '+tag);
     check(c.parts.length>=9&&c.parts.every(p=>p.r>0&&[p.u,p.h,p.w,p.r].every(Number.isFinite)),'contact geometry '+tag);
     const foot=limbs14.stance(sp,m.width,1,0,0,r.leg);
     check(foot.z<0&&foot.x>m.width&&Number.isFinite(c.front),'front foot '+tag);
     if(prev){
      check(prev.mm<b.mm&&prev.z>foot.z&&prev.bulk<r.bulk,'leg growth '+tag);
      if(c.horn||c.stag)check(prev.front<c.front&&prev.d<r.d,'horn/jaw growth '+tag);
      if(sex==='F')check(!c.horn&&!c.stag&&prev.d===r.d,'female profile '+tag)
     }
     prev={mm:b.mm,z:foot.z,bulk:r.bulk,front:c.front,d:r.d}
    }
   }
   const profiles=new Set();let transfers=0;
   for(let venue=0;venue<6;venue++){
    const h=(x,z)=>foothold18.height(venue,x,z),row=[];
    for(const [x,z] of [[0,0],[.38,.17],[1.03,-.51],[3.92,.6]]){
     const y=h(x,z);row.push(y);
     check(y>=0&&Number.isFinite(y)&&Math.abs(y-h(-x,-z))<1e-10,'asymmetric floor '+venue)
    }
    check(h(5,0)===0&&(venue===3?Math.max(...row)===0:new Set(row).size>1),'floor relief '+venue);
    profiles.add(JSON.stringify(row));
    const bout=contact16.solve({a:sample('tiger'),b:sample('lady'),left:95,right:48,i:5,j:0,k:0,l:0,venue});
    check(bout.hit!==null&&bout.frames.flat(2).every(Number.isFinite),'invalid contact replay '+venue);
    for(const s of bout.stats){
     check(s.braced>=0&&Number.isFinite(s.braced),'invalid forefoot load');
     if(s.braced>0){check(!!s.restOn,'no supporting surface');transfers++}
    }
   }
   check(profiles.size===6&&transfers>0,'missing terrain or forefoot transfer');
   for(const [sp,sex,size] of [['rhino','M',0],['rhino','M',2],['saw','M',2],['tiger','F',1],['diver','F',0]]){
    const b=proportion18.demo(sample(sp,sex),size),c=contact16.shape(b);
    const body=chitin14.create(THREE,b),legs=limbs14.create(THREE,b,body.width,body);
    check(Math.abs(body.length-1-c.front)<.01,'contact length '+sp);
    body.update(1.1,'walk',.08,false);legs.update(1.1,'walk',.08,false,()=>-.34,.36,0);
    for(const pt of [body.eye,body.patch,legs.focusFoot])check(pt.length()>0&&pt.toArray().every(Number.isFinite),'macro anchor '+sp);
    for(const name of ['ommatidia','compound.eyes','palp.tip1','palp.tip-1'])check(body.head.getObjectByName(name),'missing '+name);
    check(legs.group.getObjectByName('Tarsomeres').count===30&&legs.group.getObjectByName('Paired ungues').count===(sp==='diver'?8:12),'tarsi '+sp);
    for(const group of [body.group,legs.group]){
     group.updateMatrixWorld(true);
     group.traverse(o=>{
      check(o.matrixWorld.elements.every(Number.isFinite),'invalid transform '+sp);
      if(o.isMesh)check(o.geometry.attributes.position.array.every(Number.isFinite),'invalid mesh '+sp+' '+o.name);
      if(o.isInstancedMesh)check(o.instanceMatrix.array.every(Number.isFinite),'invalid instance '+sp+' '+o.name)
     });
     optics14.discard(group)
    }
   }
  });
  console.log('PASS  156 profiles, six arena floors, forefoot load transfer and five articulated models');
  const state=()=>p.evaluate(()=>JSON.stringify([S,localStorage.getItem(KEY)]));
  const before=await state(),ctl=k=>p.locator('[data-v14="'+k+'"]');
  await p.evaluate(()=>vivarium14.open('sp-rhino',true));
  await p.waitForSelector('#vi14.held14');
  const lengths=new Set();
  for(const [view,size] of [['eye','大型'],['texture','小型'],['foot','中型']]){
   await ctl(view).tap();
   assert.equal(await ctl(view).getAttribute('aria-pressed'),'true',view);
   await ctl('build').tap();
   assert.ok((await ctl('build').innerText()).startsWith(size),size);
   assert.equal(await ctl(view).getAttribute('aria-pressed'),'true','lost camera '+view);
   lengths.add(await p.locator('#label14').innerText())
  }
  assert.equal(lengths.size,3);
  await p.locator('#select14').selectOption({index:0});
  assert.equal(await p.locator('#origin14').innerText(),'在养个体');
  assert.ok(await ctl('build').isHidden()&&await ctl('sex').isHidden());
  assert.ok(await p.evaluate(()=>['vi14','views14','modalbody'].every(id=>$(id).scrollWidth<=$(id).clientWidth+2)),'mobile overflow');
  assert.ok(before===await state(),'inspection changed the save');
  assert.deepEqual(errors,[]);
  console.log('PASS  360px touch, three macro views, three demo sizes, owned adult and save isolation');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
