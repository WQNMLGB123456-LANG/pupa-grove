'use strict';
// Exercise the real offline renderer and DOM hit testing, including a touch
// gesture and loss of WebGL support. Never use an existing player profile.
const { chromium }=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const game=pathToFileURL(path.resolve(process.env.GAMEPATH||'dist/甲虫物语·林间杯.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 const failures=[];
 try{
  const p=await browser.newPage({offline:true,viewport:{width:940,height:738},hasTouch:true,reducedMotion:'no-preference'});
  p.setDefaultTimeout(30000);
  p.on('pageerror',e=>failures.push(e.message));
  p.on('console',m=>{if(m.type()==='error'||/^WebGL (setup|runtime)/.test(m.text()))failures.push(m.text().slice(0,250))});
  const ctl=k=>p.locator('[data-v14="'+k+'"]');
  await p.goto(game);
  await p.evaluate(()=>{
   chronos.speed(0);render();
   // Read the actual projection from a rendered frame for the click. The
   // camera, animal, motions, picking and renderer are not replaced.
   const scene=THREE.Scene.prototype,old=scene.onAfterRender;
   scene.onAfterRender=function(renderer,sc,cam,...rest){
    const obj=this.getObjectByName('Specimen');
    if(obj?.visible){
     const screen=obj.position.clone().project(cam);
     const r=renderer.domElement.getBoundingClientRect();
     window.drawn14={seq:(window.drawn14?.seq||0)+1,point:[r.x+(1+screen.x)*r.width/2,r.y+(1-screen.y)*r.height/2],
      legs:Array.from(obj.getObjectByName('Tibiae').instanceMatrix.array),
      at:obj.position.toArray(),rot:obj.quaternion.toArray(),cam:cam.position.toArray(),dist:cam.position.distanceTo(obj.position),tri:renderer.info.render.triangles}
    }
    old?.call(this,renderer,sc,cam,...rest)
   }
  });
  const state=()=>p.evaluate(()=>window.drawn14);
  const next=async(seq)=>p.waitForFunction(s=>window.drawn14?.seq>s,seq);
  const orig=await p.evaluate(()=>JSON.stringify([S.cash,S.time,S.list.map(x=>[x.id,x.food,x.energy,x.quirk,x.bond13.days])]));
  await p.click('.ecoEntry13');
  await p.waitForSelector('#world14');
  await ctl('run').click();
  await p.waitForFunction(()=>window.drawn14?.seq>0);
  await p.waitForTimeout(800);
  const base=await state();
  assert.ok(base.tri>50000,'3D geometry was not drawn');
  await p.mouse.click(...base.point);
  await p.waitForSelector('#vi14.held14');
  await p.waitForFunction(()=>window.drawn14.dist<8);
  await p.waitForTimeout(1100);
  const held=await state(),area=await p.locator('#world14').boundingBox();
  const x=area.x+area.width*.49,y=area.y+area.height*.5;
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+75,y-45,{steps:4});await p.mouse.up();
  await next(held.seq);
  await p.waitForFunction(prev=>window.drawn14.rot.some((v,i)=>Math.abs(v-prev[i])>.07),held.rot);
  await p.mouse.wheel(0,-220);
  await p.waitForFunction(()=>parseFloat(document.querySelector('#mag14').textContent)>1.1);
  const macro=await state();
  await p.keyboard.down('Shift');await p.mouse.move(x,y);await p.mouse.down();
  await p.mouse.move(x+90,y,{steps:3});await p.mouse.up();await p.keyboard.up('Shift');
  await p.waitForFunction(prev=>window.drawn14.point[0]>prev+36,macro.point[0]);
  for(const k of ['head','side','belly','back']){
   await ctl(k).click();
   assert.equal(await ctl(k).getAttribute('aria-pressed'),'true')
  }
  await ctl('light').click();
  assert.match(await ctl('light').innerText(),/冷白光/);
  const [dl]=await Promise.all([p.waitForEvent('download'),ctl('snap').click()]);
  const bytes=require('node:fs').readFileSync(await dl.path());await dl.delete();
  assert.equal(bytes.readUInt32BE(0),0x89504e47);assert.ok(bytes.length>3500);
  await p.keyboard.press('Escape');
  await p.waitForSelector('#vi14:not(.held14)');
  await p.waitForFunction(v=>window.drawn14.at.every((n,i)=>Math.abs(n-v[i])<.002),base.at);
  assert.equal(await ctl('run').innerText(),'继续','pause state changed');
  const before=await state();
  assert.deepEqual(before.legs,base.legs,'paused leg placement changed');
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-60,y+29,{steps:3});await p.mouse.up();
  await p.waitForFunction(c=>window.drawn14.cam.some((v,i)=>Math.abs(v-c[i])>.18),before.cam);
  assert.equal(await p.locator('#vi14.held14').count(),0,'drag counted as tap');
  await ctl('quality').click();await ctl('reset').click();
  console.log('PASS  Mesh picking, free orbit, pickup, drag rotation, zoom, inspection angles, PNG and return at original position');
  for(const [width,height] of [[320,760],[390,850],[820,440]]){
   await p.setViewportSize({width,height});
   await p.waitForTimeout(240);
   const overflow=await p.evaluate(()=>['#modalbody','#vi14','#directions14','.tail14','.bar14'].filter(s=>{
    const n=document.querySelector(s);return n.scrollWidth>n.clientWidth+2
   }));
   assert.deepEqual(overflow,[],width+'px layout')
  }
  await p.setViewportSize({width:390,height:844});
  await ctl('reset').click();await p.waitForTimeout(1450);
  const touch=await state();await p.touchscreen.tap(...touch.point);
  await p.waitForSelector('#vi14.held14');
  await p.waitForFunction(()=>window.drawn14.dist<8);
  const r=await p.locator('#world14').boundingBox();
  const dev=await p.context().newCDPSession(p);
  const fingers=d=>[-1,1].map((q,i)=>({x:r.x+r.width/2+d*q,y:r.y+r.height/2,id:i+1}));
  for(const [type,touchPoints] of [['touchStart',fingers(37)],['touchMove',fingers(72)],['touchEnd',[]]]){
   await dev.send('Input.dispatchTouchEvent',{type,touchPoints});
  }
  await p.waitForFunction(()=>parseFloat(document.querySelector('#mag14').textContent)>1.25);
  const macroTouch=await state();
  const translated=fingers(65).map(f=>({...f,y:f.y+48}));
  for(const [type,touchPoints] of [['touchStart',fingers(65)],['touchMove',translated],['touchEnd',[]]]){
   await dev.send('Input.dispatchTouchEvent',{type,touchPoints})
  }
  await p.waitForFunction(prev=>window.drawn14.point[1]>prev+18,macroTouch.point[1]);
  await p.selectOption('#select14','sp-herc');await ctl('sex').tap();
  assert.match(await p.innerText('#name14'),/♀/);
  await p.selectOption('#select14','sp-diver');
  await ctl('hold').tap();await p.waitForFunction(()=>window.drawn14.dist>8);
  assert.match(await p.innerText('#map14'),/溪潭/);
  assert.equal(await p.evaluate(()=>JSON.stringify([S.cash,S.time,S.list.map(x=>[x.id,x.food,x.energy,x.quirk,x.bond13.days])])),orig);
  await ctl('flat').click();await p.waitForSelector('#ecoPage13');
  console.log('PASS  Touch pickup, pinch and pan, 320/390/820 layouts, sex switch, pond, archive isolation, 2D mode');
  await p.close();
  const backup=await browser.newPage({offline:true});
  await backup.addInitScript(()=>{
   const get=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(name,options){return name.startsWith('webgl')?null:get.call(this,name,options)}
  });
  await backup.goto(game);await backup.click('.ecoEntry13');
  await backup.waitForSelector('#ecoPage13 .glFail14');
  assert.deepEqual(failures,[]);
  console.log('PASS  WebGL unavailable fallback')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
