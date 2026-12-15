const ecology13=(()=>{
 let view=null;
 const sessions=new WeakMap();
 const records={climb:'借六足交替扣住树皮，循着枝条攀行。',hollow:'探过树洞的边缘，身影在木隙中出没。',dig:'用前足拨开腐殖土，松土在身后起伏。',patrol:'沿林地巡行，走走停停地探路。',swim:'后足向外划开，借着惯性向前滑。',weed:'从水草间划过，身后留下一道波纹。',surface:'腹端探到水面，补充鞘翅下的空气。'};
 function ensure(b,state=S){
  const data={};
  for(const k of terrain13.available(b)){
   const n=b.eco13?.[k];
   if(Number.isSafeInteger(n)&&n>=0&&n<=state.time)data[k]=n
  }
  b.eco13=data
 }
 const plain={c:'BB',g:'GG',y:'YY',p:'NN',h:'NN',size:[1,1,1,1,1,1]};
 function specimen(sp){
  const i=Object.keys(SP).indexOf(sp),v=SP[sp];
  return {id:30001+i,sp,stage:'adult',name:v.name,sex:'M',variant:i%7,jaw:6,genes:{...plain,size:[...plain.size],veil13:'MMSS'},
   parents:[],talent:'健壮',line:'',quirk:characters[i%characters.length],skill:0,mm:v.base[0],hum:Math.floor((v.wet[0]+v.wet[1])/2),food:73,energy:90,climate:0,age:8,born:0,notes:[]}
 }
 function open(id=0){
  const owned=S.list.filter(adult),seed=owned[0];
  const demo=typeof id==='string'&&id.startsWith('sp-')&&Object.hasOwn(SP,id.slice(3));
  const b=demo?specimen(id.slice(3),seed):owned.find(x=>x.id===+id)||owned.find(x=>x.id===S.focus)||seed;
  if(!b)return open('sp-rain');
  ensure(b);
  const pool=terrain13.available(b),water=b.sp==='diver';
  const key=demo?'sp-'+b.sp:b.id;
  const select=(a,n)=>`<option value="${a}" ${key===a?'selected':''}>${esc(n)}</option>`;
  const envKey=[S.time,b.energy,b.climate,b.hum,b.mm,b.quirk].join('/'),prev=sessions.get(b);
  const model=prev?.envKey===envKey?prev.model:terrain13.create(b),p=model.step(0);
  if(!demo)sessions.set(b,{envKey,model});
  const v=view={b,key,demo,pool,water,model,p,index:0,run:true,zoom:false,rate:1,stamp:0,signature:'',time:0};
  modal('平面观察',`<section class="eco13" id="ecoPage13">
   <div class="ecoBar13"><div><i></i><b>${water?'林间溪潭':'林下朽木'}</b><small>${demo?'物种演示':light()?'日间观察':'夜间观察'}</small></div>
   <select id="ecoSelect13" aria-label="切换个体或演示物种" onchange="ecology13.open(this.value)">${owned.length?'<optgroup label="我的成虫">'+owned.map(x=>select(x.id,x.name+' · '+spec(x).name)).join('')+'</optgroup>':''}<optgroup label="图鉴演示 · 不写入进度">${Object.keys(SP).map(s=>select('sp-'+s,'演示 · '+SP[s].name)).join('')}</optgroup></select></div>
   <div class="ecoLens13">
    <canvas id="ecoStage13" width="1600" height="800" aria-label="${spec(b).name}的自然活动"></canvas>
    <div class="ecoLive13" id="ecoLive13" role="status"></div>
    <div class="ecoPins13">${pool.map(k=>{const [x,y]=terrain13.pin[k];return `<button title="${terrain13.modes[k]}" aria-label="前往${terrain13.modes[k]}" data-point="${k}" style="left:${x/10}%;top:${y/5}%" onclick="ecology13.move('${k}')"><i></i></button>`}).join('')}</div>
    <button id="ecoZoom13" onclick="ecology13.toggle('zoom')">${icon('zoom')}跟拍</button>
   </div>
   <div class="ecoBase13"><div class="ecoRow13"><div class="ecoBio13"><b>${esc(b.name)}</b> <span>${demo?'物种演示':esc(spec(b).name)+' · '+esc(b.quirk)}</span></div>
    <div class="ecoSpeed13"><button id="ecoPause13" onclick="ecology13.toggle('run')">暂停</button><button id="ecoRate13" onclick="ecology13.toggle('rate')">1×</button></div></div>
    <p>${terrain13.habitat(b)[6]}</p>
    <div class="ecoRoutes13">${pool.map(k=>`<button data-route="${k}" onclick="ecology13.move('${k}')">${terrain13.modes[k]}</button>`).join('')}</div>
    <div class="ecoFoot13"><div id="ecoHint13"></div><button id="ecoRecord13" onclick="ecology13.mark()">记入履历</button></div>
    <div class="ecoLinks13"><button onclick="vivarium14.open('${key}')">3D</button>${demo?'<small>正在观察图鉴样本，可在上方切回自己的成虫。</small>':`<button onclick="bond13.open(${b.id})">相处记忆</button><button onclick="memories12.open(${b.id})">生命履历</button><button onclick="pedigree13.open(${b.id})">家族图谱</button>`}
    <button onclick="ecology13.photo()">${icon('camera')}保存照片</button></div></div></section>`,'wide');
  v.canvas=$('ecoStage13');v.ctx=v.canvas.getContext('2d');
  if(innerWidth<620){v.canvas.width=1000;v.canvas.height=500}
  v.canvas.onclick=e=>{
   if(v.zoom)return toggle('zoom');
   const r=v.canvas.getBoundingClientRect(),x=1000*(e.clientX-r.left)/r.width,y=500*(e.clientY-r.top)/r.height;
   let best=165,key;
   for(const k of pool){
    const [px,py]=terrain13.pin[k],n=Math.hypot(px-x,py-y);
    if(n<best){best=n;key=k}
   }
   if(key)move(key)
  };
  function tick(ms){
   if(view!==v||!v.canvas.isConnected||!$('modal').open){if(view===v)view=null;return}
   requestAnimationFrame(tick);
   if(document.hidden){v.stamp=0;return}
   if(v.stamp&&ms-v.stamp<32)return;
   const dt=v.stamp?Math.min(.13,(ms-v.stamp)*.001)*v.rate:0;v.stamp=ms;
   if(v.run||!v.ready){v.p=model.step(v.run?dt:0);draw(v)}
  }
  sync(v);requestAnimationFrame(tick)
 }
 function draw(v){
  v.ready=biotope13.render(v.ctx,v.b,v.p,v.zoom);sync(v)
 }
 function sync(v){
  const {b,p,pool,demo}=v,seen=Object.hasOwn(b.eco13,p.mode),count=Object.keys(b.eco13).length;
  const key=[p.mode,p.label,p.queued,p.record,p.hidden,v.run,v.rate,v.zoom,seen,count,v.ready].join('|');
  if(key===v.signature)return;
  v.signature=key;
  $('ecoLive13').textContent=v.ready?p.label:'正在打开饲育箱…';
  $('ecoPage13').classList.toggle('zoom13',v.zoom);
  $('ecoZoom13').innerHTML=icon('zoom')+(v.zoom?'全景':'跟拍');
  $('ecoPause13').textContent=v.run?'暂停':'继续';$('ecoRate13').textContent=v.rate+'×';
  document.querySelectorAll('[data-route]').forEach(el=>{
   const k=el.dataset.route;
   el.classList.toggle('on13',k===p.mode);el.classList.toggle('queue13',k===p.queued);
   el.setAttribute('aria-pressed',String(k===p.mode));
   el.textContent=(Object.hasOwn(b.eco13,k)?'✓ ':'')+terrain13.modes[k]
  });
  for(const el of document.querySelectorAll('[data-point]'))el.hidden=v.zoom||el.dataset.point===p.mode;
  const btn=$('ecoRecord13');
  btn.hidden=demo;btn.disabled=!p.record||seen||p.hidden||!v.ready;
  btn.textContent=seen?'已记录':'记入履历';
  const tip=p.queued?'返回后前往「'+terrain13.modes[p.queued]+'」':!v.run?'已暂停，点继续恢复观察':demo?'点选地点切换动作，也可等待自主行动':p.record&&!p.hidden&&!seen?'动作出现了，趁现在记录':seen?'已记入生命履历，可选择其他地点':'点选地点，或等待它自己探索';
  $('ecoHint13').textContent=(demo?'':'观察 '+count+'/'+pool.length+'　')+tip
 }
 function move(k){
  const v=view;if(!v||!v.pool.includes(k))return;
  v.run=true;v.model.request(k);v.p=v.model.step(0);draw(v)
 }
 function toggle(what){
  const v=view;if(!v)return;
  if(what==='rate')v.rate=v.rate===1?2:v.rate===2?.5:1;
  if(what==='run')v.run=!v.run;
  if(what==='zoom')v.zoom=!v.zoom;
  draw(v)
 }
 function mark(){
  const v=view;if(!v||!v.ready||v.demo||!v.p.record||v.p.hidden)return;
  const b=v.b,k=v.p.mode;if(Object.hasOwn(b.eco13,k)||get(b.id)!==b)return;
  b.eco13[k]=S.time;
  memories12.record(b,'observe',records[k],{title:'栖地观察 · '+terrain13.modes[k]});
  bond13.meet(b,'eco');save();sync(v)
 }
 function photo(){
  const v=view;if(!v||!v.ready)return;
  const a=document.createElement('a');
  a.href=v.canvas.toDataURL('image/png');a.download='甲虫物语·林间杯-'+spec(v.b).name+'-'+terrain13.modes[v.p.mode]+'.png';a.click()
 }
 return {open,ensure,move,mark,toggle,photo,specimen}
})();