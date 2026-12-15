'use strict';
// Run against a fresh build or set GAMEPATH to point at another offline candidate.
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const game=process.env.GAMEPATH||path.join(__dirname,'../dist/甲虫物语·林间杯.html');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:900},hasTouch:true,offline:true});
  const errors=[];
  p.setDefaultTimeout(5000);
  p.setDefaultNavigationTimeout(60000);
  p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
  await p.goto(pathToFileURL(path.resolve(game)).href);
  await p.click('#rate70');
  const results=await p.evaluate(()=>{
   const g=pedigree13,a=get(1),b=get(4);
   const info={first:[a,b].map(x=>x.genes.veil13),odds:g.forecast(a,b).rates};
   function breedForTest(x,y,n,id=91){
    let i=0;
    const z={...x,id,parents:[x.id,y.id],gen:x.gen+1,origin:'自育',genes:{...x.genes}};
    g.inherit(z,x,y,()=>((n>>i++)&1)?.99:0);
    if(i!==4)throw Error('unexpected number of draws');
    return z
   }
   const twin=(pigment,id)=>({...a,id,genes:{...a.genes,veil13:pigment}});
   const codes=['MM','Mm','mm'].flatMap(m=>['SS','Ss','ss'].map(s=>m+s));
   let cases=0;
   for(const left of codes)for(const right of codes){
    const x=twin(left,21),y=twin(right,22),pred=g.forecast(x,y).rates;
    const observed=[0,0,0,0,0,0];
    for(let n=0;n<16;n++){
     const z=breedForTest(x,y,n);
     observed[['','霜羽','星砂','星河霜翼'].indexOf(g.label(z))]+=1/16;
     if(z.family13.steady)observed[5]+=1/16;
     cases++
    }
    if(String(pred)!==String(observed))throw Error(left+' x '+right)
   }
   info.cases=cases;
   const double=breedForTest(a,b,15,12),plain=breedForTest(a,b,0,13);
   const silent=breedForTest(double,plain,0,14);
   const back=breedForTest(silent,b,15,15),stable=breedForTest(double,b,15,16);
   const lost=breedForTest(silent,b,0,17);
   info.line=[double,silent,back].map(g.label);
   info.ancestor=back.family13.links;
   info.lost=lost.family13.links;
   info.echo=g.forecast(silent,b).rates[4];
   const state={next:99};
   const young=structuredClone(back);young.stage='egg';g.ensure(young,state);
   info.young=[g.label(young),!!state.familyGoals13?.rain];
   for(const z of [back,stable,back])g.ensure(z,state);
   info.goals=state.familyGoals13.rain.ids;
   const old=structuredClone(a);
   delete old.genes.veil13;delete old.family13;
   const frame=z=>beetlePlate(z,0,'',0,448).toDataURL();
   const before=frame(old);
   old.family13={links:[[-12,0,true],false],steady:true};old.genes.veil13='invalid';
   g.ensure(old,state);
   info.repair=[before===frame(old),old.genes.veil13,old.family13];
   info.wings=new Set(['MMSS','MmSs','mmSs','Mmss','mmss'].map(key=>frame(twin(key,21)))).size;
   breeding(1,4,1);
   return info
  });
  assert.deepEqual(results.first,['MmSs','MmSs']);
  assert.deepEqual(results.odds,[.5625,.1875,.1875,.0625,0,0]);
  assert.equal(results.cases,1296);
  assert.deepEqual(results.line,['星河霜翼','','星河霜翼']);
  assert.deepEqual(results.ancestor,[[12,2,true],[12,2,true]]);
  assert.deepEqual(results.lost,[null,null]);
  assert.equal(results.echo,.4375);
  assert.deepEqual(results.young,['',false]);
  assert.deepEqual(results.goals,[0,0,15,15,16]);
  assert.deepEqual(results.repair,[true,'MmSs',{links:[null,null],steady:false}]);
  assert.equal(results.wings,4);
  async function layout(sel){
   for(const width of [1366,390,320]){
    await p.setViewportSize({width,height:860});
    const overflow=await p.locator(sel).evaluate(el=>el.scrollWidth-el.clientWidth);
    assert.ok(overflow<=1,sel+' exceeds width '+width+' by '+overflow+' px')
   }
  }
  await layout('.familyForecast13');
  assert.match(await p.locator('.familyForecast13').innerText(),/6\.25%/);
  await p.locator('.fPair13 button').first().click();
  await layout('.family13');
  await p.locator('[data-goal13="4"]').click();
  await p.getByRole('button',{name:'返回配对预测'}).click();
  assert.equal(await p.locator('#boost').inputValue(),'1');
  assert.match(await p.locator('.familyForecast13').innerText(),/隔代返祖/);
  const first=await p.evaluate(()=>{
   closeBox();breed(1,4,0);
   const kids=S.list.filter(v=>v.parents.includes(1));
   if(kids.length<2||kids.some(k=>!/^(MM|Mm|mm)(SS|Ss|ss)$/.test(k.genes.veil13)))throw Error('missing inheritance in real clutch');
   save();pedigree13.open(kids[0].id);
   return kids.map(v=>[v.id,v.genes.veil13])
  });
  await layout('.family13');
  await p.locator('[data-family13="1"]').click();
  await p.locator('#offspring13').selectOption(String(first[0][0]));
  await p.locator('.fNode13.chosen13[data-family13="'+first[0][0]+'"]').waitFor();
  await p.reload();
  await p.click('#rate70');
  const after=await p.evaluate(()=>[S.familyGoals13.rain.goal,S.list.filter(v=>v.parents.includes(1)).map(v=>[v.id,v.genes.veil13])]);
  assert.deepEqual(after,[4,first]);
  await p.evaluate(id=>{
   remove(get(1),'纪念册回归测试');
   pedigree13.open(id)
  },first[0][0]);
  await p.locator('[data-family13="1"]').click();
  assert.match(await p.locator('.family13').innerText(),/纪念册/);
  assert.equal(await p.locator('.fMates13').count(),0);
  await p.evaluate(id=>{
   S.archive=S.archive.filter(x=>x.id!==1);
   pedigree13.open(id)
  },first[0][0]);
  assert.match(await p.locator('.fStem13').first().innerText(),/#1 · 未留档/);
  assert.deepEqual(errors,[]);
  console.log('PASS pedigree13 | 81 crosses × 16 outcomes | wing rendering | ancestry | archive-safe migration | goals | clutch | reload | 1366/390/320')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
