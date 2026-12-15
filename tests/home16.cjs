'use strict';
// Run in disposable offline pages. Switching portraits must not change which
// animal receives care, and opening the full habitat releases the shelf GPU.
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const game=pathToFileURL(path.resolve(process.env.GAMEPATH||'dist/甲虫物语·林间杯.html')).href;
const errors=[];

async function openPage(browser,webgl){
 const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1200,height:890},reducedMotion:'reduce'});
 p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));
 if(!webgl)await p.addInitScript(()=>{
  const get=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(kind,...rest){
   return kind.startsWith('webgl')?null:get.call(this,kind,...rest)
  }
 });
 await p.goto(game);await p.waitForSelector('#roomCanvas');
 await p.evaluate(()=>{chronos.speed(0);render()});
 return p
}
const state=p=>p.evaluate(()=>[S.focus,S.time,S.cash,S.list.map(b=>[b.id,b.age,b.food,b.energy])]);

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await openPage(browser,true),before=await state(p);
  await p.waitForSelector('#portrait16.ready16');
  const first=await p.locator('#portrait16').getAttribute('data-no');
  await p.evaluate(()=>{
   const canvas=document.querySelector('#lens16 canvas:not(#still16)');
   window.shelfContext=canvas.getContext('webgl2')||canvas.getContext('webgl');
   const previous=THREE.Scene.prototype.onAfterRender;
   THREE.Scene.prototype.onAfterRender=function(renderer,scene,camera,...rest){
    if(renderer.domElement===canvas&&this.getObjectByName('Tibiae')){
     const legs=this.getObjectByName('Tibiae');
     window.shelfShot={legs:legs.geometry.uuid,angle:camera.position.toArray()}
    }
    previous?.call(this,renderer,scene,camera,...rest)
   }
  });
  await p.click('#next16');
  await p.waitForFunction(()=>window.shelfShot?.legs);
  const next=await p.locator('#portrait16').getAttribute('data-no');
  assert.notEqual(next,first);
  const shot=await p.evaluate(()=>window.shelfShot);
  await p.locator('#lens16').press('ArrowRight');
  await p.waitForFunction(old=>window.shelfShot.angle.some((v,i)=>Math.abs(v-old[i])>.01),shot.angle);
  await p.setViewportSize({width:390,height:844});
  await p.tap('#lift16');await p.waitForSelector('#vi14.held14');
  assert.equal(await p.locator('#select14').inputValue(),next);
  await p.waitForFunction(()=>window.shelfContext.isContextLost());
  await p.evaluate(()=>closeBox());await p.waitForSelector('#portrait16.ready16');
  assert.deepEqual(await state(p),before);
  await p.tap('[onclick="portrait16.toggle()"]');
  assert.equal(await p.locator('#lens16 canvas:not(#still16)').count(),0);
  await p.evaluate(()=>studio.exhibit());assert.ok(await p.isVisible('#roomCanvas'));
  await p.close();
  console.log('PASS  首页三维特写换虫、转动、触控拿起、释放与恢复，照料对象和资源不变');

  const flat=await openPage(browser,false);
  await flat.waitForFunction(()=>$('lensTag16').textContent==='成虫特写');
  await flat.click('#next16');await flat.click('#lens16');await flat.waitForSelector('#close8');
  assert.deepEqual(errors,[]);
  console.log('PASS  无 WebGL 时首页切换个体、平面观察可用')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});