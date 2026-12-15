// The same skeleton is visible in the enclosure and in the player's hand.
const vivarium14=(()=>{
 let session=null;
 const options=['自然光','冷白光','暖金光'];
 const pickers={normal:'全身',head:'头部',back:'背甲',side:'侧面',belly:'腹面',eye:'复眼',texture:'甲面',foot:'跗爪'};
 const texts={climb:'交替攀住树皮，从地面爬上斜枝。',dig:'拨开松土，潜入腐殖层后又重新出土。',hollow:'收足探入朽木，循着微光重现。',patrol:'沿着树根在林间地表巡行。',swim:'看见后足蹬水时的滑行。',weed:'穿行在溪底水草间。',surface:'腹端靠近水面，补充鞘翅下的空气。'};
 const btn=(key,name,cls='')=>`<button type="button" class="${cls}" data-v14="${key}">${name}</button>`;
 const rootEl=()=>document.getElementById('vi14');
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
 const limit=(n,l,h)=>Math.min(h,Math.max(l,n));
 function fallback(key){
  stop();ecology13.open(key);
  const el=$('ecoPage13');
  if(el)el.insertAdjacentHTML('afterbegin','<div class="glFail14">三维暂不可用，已切换到平面观察。可在支持 WebGL 的浏览器重新打开。</div>')
 }
 function choose(key){
  const all=S.list.filter(adult);
  if(typeof key==='string'&&key.startsWith('sp-')&&Object.hasOwn(SP,key.slice(3))){
   return {b:patina19.demo(ecology13.specimen(key.slice(3),all[0]),1),key,demo:true,phase19:1}
  }
  const b=all.find(x=>x.id===Number(key))||all.find(x=>x.id===S.focus)||all[0];
  return b?{b,key:String(b.id),demo:false}:choose('sp-rain')
 }
 function open(key=0,inHand=false){
  stop();
  if(typeof THREE==='undefined')return fallback(key);
  const items=S.list.filter(adult);
  const option=(id,text)=>`<option value="${id}">${esc(text)}</option>`;
  modal('生态饲育箱',`<section id="vi14">
   <div class="bar14">
    <div class="location14"><i></i><b id="map14"></b><span id="origin14"></span></div>
    <select id="select14" aria-label="我的成虫与物种演示">${items.length?'<optgroup label="我的成虫">'+items.map(b=>option(b.id,b.name+' · '+spec(b).name)).join('')+'</optgroup>':''}
    <optgroup label="图鉴演示 · 不写入进度">${Object.keys(SP).map(k=>option('sp-'+k,'演示 · '+SP[k].name)).join('')}</optgroup></select>
    ${btn('build','中型') }${btn('sex','切换雌雄')}
   </div>
   <div id="lens14">
    <canvas id="world14" tabindex="0" role="application" aria-label="三维饲育箱。拖动旋转，滚轮或双指缩放，点甲虫或按空格拿起，方向键旋转，加减键缩放。"></canvas>
    <div class="state14"><b id="doing14"></b><small id="caption14"></small></div>
    <div class="cam14">${btn('plus','＋')}${btn('minus','−')}${btn('reset','复位')}${btn('light',options[0])}</div>
    <div id="corner14"><span>3D</span><i></i><span id="mag14"></span></div>
    <div class="float14">${btn('follow','跟拍')}${btn('keep','留影')}${btn('snap',icon('camera')+'照片')}</div>
   </div>
   <div class="paper14">
    <div class="name14"><div><b id="name14"></b><small id="label14"></small></div><div class="actions19">${btn('phase','成熟 ⇄')}${btn('reel','相册')}${btn('hold','拿起观察','gold14')}</div></div>
    <div id="directions14"></div>
    <div id="views14">${Object.entries(pickers).map(([k,n])=>btn(k,n)).join('')}</div>
    <div id="guide14"></div>
    <div class="tail14"><div class="row14">${btn('run','暂停')}${btn('rate','1×')}${btn('save','记入履历')}</div>
     <div class="row14">${btn('quality','精细')}${btn('flat','平面观察')}${btn('book','档案')}</div></div>
   </div></section>`,'wide');
  const canvas=$('world14'),el=rootEl(),choice=choose(key);
  const v=session={canvas,el,alive:true,held:false,h:0,time:0,elapsed:0,last:0,run:true,rate:1,active:'normal',
   select:choice,dirty:true,T:THREE,stamp:0,frames:0,activeMotion:false,initial:true};
  try{
   v.r=optics14.make(THREE,canvas,choice.b.sp==='diver');v.ray=new THREE.Raycaster();
   v.o=orbit14.attach(THREE,canvas,(op,e)=>command(v,op,e));
   for(const event of ['wheel','keydown','pointermove','pointerdown'])canvas.addEventListener(event,e=>{
    if(event==='pointermove'&&!e.buttons)return;
    v.interactUntil=performance.now()+610;v.dirty=true
   },{passive:true});
   v.el.onclick=e=>{const q=e.target.closest('button[data-v14]');if(q)command(v,q.dataset.v14)};
   $('select14').onchange=e=>swap(v,choose(e.target.value));
   v.loss=e=>{e.preventDefault();if(v===session)fallback(v.select.key)};
   canvas.addEventListener('webglcontextlost',v.loss);
   v.escape=e=>{if(v.held&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();command(v,'hold')}};
   $('modal').addEventListener('keydown',v.escape,true);
   v.onCancel=e=>{if(v.held){e.preventDefault();command(v,'hold')}};
   $('modal').addEventListener('cancel',v.onCancel);
   v.observer=new ResizeObserver(()=>{if(v===session)resize(v)});
   v.observer.observe(canvas);
   resize(v);swap(v,choice);
   v.o.frame(0,v.p.position,0);if(inHand)hold(v,true);
   v.onClose=()=>{if(session===v&&!$('modal').open)stop()};
   $('modal').addEventListener('close',v.onClose);
   tick(v,performance.now())
  }catch(err){console.warn('WebGL setup',err);fallback(choice.key)}
 }
 function resize(v){
  const {canvas,r,o}=v,w=canvas.clientWidth||800,h=canvas.clientHeight||450;
  const factor=Math.min(devicePixelRatio||1.1,r.low?1:1.66,Math.sqrt((r.low?286000:1110000)/(w*h)));
  r.gl.setSize(Math.round(w*factor),Math.round(h*factor),false);
  o.cam.aspect=w/h;o.cam.updateProjectionMatrix();v.dirty=true
 }
 function drop(g){
  if(!g)return;g.removeFromParent();optics14.discard(g)
 }
 function swap(v,choice,keepView=false){
  const {b,key,demo}=choice,T=v.T;
  const changed=v.water!==(b.sp==='diver');
  if(changed){
   drop(v.land?.group);drop(v.effects);
   v.water=b.sp==='diver';v.r.habitat(v.water);v.land=grove14.create(T,v.water);
   v.r.set.add(v.land.group);
   v.effects=new T.Group();v.r.set.add(v.effects);
   v.particles=optics14.debris(T,v.effects,v.water)
  }
  drop(v.body?.group);drop(v.legs?.group);
  const body=v.body=chitin14.create(T,b);
  v.legs=limbs14.create(T,b,body.width,body);
  v.r.actor.add(body.group,v.legs.group);
  v.land.reset();
  v.sim=track14.create(T,b,v.land);v.p=v.sim.step(0);
  v.select=choice;v.sig='';v.dirty=true;if(!keepView)v.active='normal';v.reading=false;v.last=0;
  v.origin=V(0,0,-(body.length-2)*.5);v.o.specimen(b,body.length);
  if(!v.held){v.o.reset();v.run=true}else v.o.preset(v.active,true);
  $('select14').value=key;
  $('name14').textContent=demo?spec(b).name+' '+sex(b):b.name+' '+sex(b);
  $('label14').textContent=(demo?spec(b).latin:spec(b).name)+' · '+b.mm+' mm'+(pedigree13.label(b)?' · '+pedigree13.label(b):'');
  $('origin14').textContent=demo?'图鉴演示':'在养个体';
  $('directions14').innerHTML=terrain13.available(b).map(k=>btn('go-'+k,terrain13.modes[k])).join('')+btn('tap','轻敲')+btn('food','寻食');
  const form=control(v,'build');form.hidden=!demo;
  form.title='切换同种成虫的演示体型，不影响存档';
  form.textContent=proportion18.examples[choice.size??1][0]+' ⇄';
  control(v,'phase').hidden=!demo;control(v,'phase').textContent=patina19.titles[choice.phase19??1]+' ⇄';
  control(v,'phase').title='切换初羽、成熟、久战、暮年演示';
  control(v,'reel').hidden=demo;control(v,'keep').hidden=demo;
  if(!demo)$('label14').textContent+=' · '+patina19.read(b).title;
  control(v,'sex').hidden=!demo;control(v,'book').hidden=demo;control(v,'save').hidden=demo;
  sync(v)
 }
 function control(v,key){return v.el.querySelector('[data-v14="'+key+'"]')}
 function hit(v,event){
  if(v.held||v.p.buried)return false;
  const r=v.canvas.getBoundingClientRect();
  const x=(event.clientX-r.left)*2/r.width-1,y=1-(event.clientY-r.top)*2/r.height;
  const ray=v.ray;ray.setFromCamera({x,y},v.o.cam);
  const insect=ray.intersectObject(v.r.actor,true).find(h=>h.object.visible);
  if(!insect)return false;
  // A branch, the substrate or the lip of the hole can occlude the beetle.
  const near=ray.intersectObject(v.land.group,true).find(h=>h.object.visible&&!h.object.material?.transparent);
  return !near||near.distance+0.035>=insect.distance
 }
 function hold(v,on){
  if(on&&v.p.buried){toast('它正藏在里面，等它探出身子再拿起。');return}
  v.held=on;v.o.begin(on);v.active='normal';v.dirty=true;v.sig='';
  if(on){v.pre=v.run;v.preTime=v.time;v.run=true}
  else v.run=v.pre??true;
  sync(v)
 }
 function command(v,k,e){
  if(v!==session)return;
  const {b,key,demo}=v.select;
  if(k==='pick'){if(hit(v,e))hold(v,true);return}
  if(k==='hold')hold(v,!v.held);
  else if((k==='sex'||k==='build')&&demo){
   const size=k==='build'?((v.select.size??1)+1)%3:v.select.size??1;
   const sample=k==='sex'?{...b,sex:b.sex==='M'?'F':'M'}:b;
   swap(v,{...v.select,b:proportion18.demo(sample,size),size},true)
  }else if(k==='follow')v.o.track(!v.o.follows);
  else if(k==='reset'){v.active='normal';v.o.reset()}
  else if(k==='plus'||k==='minus')v.o.magnify(k==='plus'?1.26:1/1.26);
  else if(k==='light')v.r.light((v.r.tone+1)%options.length);
  else if(k==='run')v.run=!v.run;
  else if(k==='rate')v.rate=v.rate===1?2:v.rate===2?.5:1;
  else if(k==='quality'){v.r.quality(!v.r.low);resize(v)}
  else if(k==='phase'&&demo){
   const phase19=((v.select.phase19??1)+1)%4;
   swap(v,{...v.select,b:patina19.demo(b,phase19),phase19},true)
  }else if(k==='reel'&&!demo){stop();keepsake19.open(b.id,'box');return}
  else if(k==='keep'&&!demo){
   if(keepsake19.readCount(b)>=3){stop();keepsake19.open(b.id,'box');return}
   keepsake19.snap(b,v.canvas,v.held?v.active:'wild');v.sig=''
  }else if(!v.held&&(k==='tap'||k==='food')){
   if(k==='tap')v.sim.startle();else v.sim.forage();
   v.run=true;v.p=v.sim.step(0)
  }else if(k==='snap'){
   const a=document.createElement('a');a.href=v.canvas.toDataURL('image/png');
   a.download='甲虫物语·林间杯-'+spec(b).name+(v.held?'-近观':'-生态箱')+'.png';a.click()
  }else if(k==='flat'){stop();ecology13.open(key);return}
  else if(k==='book'&&!demo){stop();profile(b.id);return}
  else if(k==='save'&&!demo&&get(b.id)===b&&v.p.record&&!v.p.buried&&!v.held){
   const m=v.p.mode;if(Object.hasOwn(b.eco13,m))return;
   b.eco13[m]=S.time;
   memories12.record(b,'observe',texts[m],{title:'栖地观察 · '+terrain13.modes[m]});bond13.meet(b,'eco');save()
  }else if(k.startsWith('go-')&&!v.held){
   v.sim.request(k.slice(3));v.run=true;v.p=v.sim.step(0)
  }else if(v.held&&Object.hasOwn(pickers,k)){
   v.active=k;v.o.preset(k)
  }
  v.interactUntil=performance.now()+670;v.dirty=true;sync(v)
 }
 function sync(v){
  const {b,demo}=v.select,p=v.p,o=v.o;
  const seen=Object.hasOwn(b.eco13||{},p.mode),hidden=p.buried,held=v.held;
  const mag=held?o.zoom:14.4/o.distance;
  if($('mag14')){const m=mag.toFixed(1)+'×';if($('mag14').textContent!==m)$('mag14').textContent=m}
  const sig=[v.run,v.rate,v.active,p.mode,p.label,p.action,p.forageQueued,p.foraging,p.queue,p.record,hidden,seen,v.held,v.r.tone,v.r.low,o.follows].join('|');
  if(sig===v.sig)return;v.sig=sig;
  v.el.classList.toggle('held14',held);
  $('map14').textContent=held?'掌中近观':v.water?'林间溪潭':'林下朽木';
  $('doing14').textContent=held?'掌中近观 · '+pickers[v.active]:p.label;
  $('caption14').textContent=held?'拖动翻转 · 滚轮或双指缩放':hidden?'它正藏在里面':'拖动环绕 · 点虫拿起';
  control(v,'hold').textContent=held?'放回原处':hidden?'暂时躲藏':'拿起观察';
  control(v,'hold').disabled=!held&&hidden;
  control(v,'run').textContent=v.run?'暂停':'继续';
  control(v,'rate').textContent=v.rate+'×';
  control(v,'light').textContent=options[v.r.tone];
  control(v,'follow').textContent=o.follows?'全景':'跟拍';
  control(v,'follow').hidden=held;
  control(v,'tap').disabled=hidden;
  control(v,'keep').disabled=hidden;
  control(v,'keep').textContent=keepsake19.readCount(b)>=3?'相册已满':'留影';
  control(v,'keep').title='收入成长相册 · 已拍 '+keepsake19.readCount(b)+' / 3';
  control(v,'quality').textContent=v.r.low?'省电':'精细';
  control(v,'quality').title=v.r.low?'切换到精细画质':'切换到省电画质';
  control(v,'save').disabled=seen||hidden||!p.record;
  control(v,'save').hidden=demo||held;
  control(v,'save').textContent=seen?'已记录':'记入履历';
  for(const button of v.el.querySelectorAll('#directions14 button,#views14 button')){
   const k=button.dataset.v14;
   button.setAttribute('aria-pressed',String(k==='tap'?p.action==='startle':k==='food'?!!(p.foraging||p.forageQueued):k===(held?v.active:'go-'+p.mode)));
   button.classList.toggle('next14',k==='go-'+p.queue);
   if(k.startsWith('go-'))button.textContent=(Object.hasOwn(b.eco13||{},k.slice(3))?'✓ ':'')+terrain13.modes[k.slice(3)]
  }
  $('guide14').textContent=held?({normal:'拖动翻面，双指同向拖动或按住 Shift 拖动看细节。放回后它会接着刚才的动作。',back:spec(b).back,head:spec(b).face,side:'侧面可以看到前胸的弧度、分节的腿与跗爪。',belly:'从腹面看三对足的着生位置和腹部的分节。',
    eye:'转动到侧前方看小眼和活动的口须。按住 Shift 拖动，或双指同向拖动来平移。',
    texture:'轻轻转动甲壳，让光扫过表面。可以切换光色，观察纹路和磨痕。',
    foot:'镜头跟随左前足，转动观察跗节和末端双爪。点暂停可定格。'}[v.active]||spec(b).habit):
   p.forageQueued?'回到安全的落脚点后前往食碟。':p.foraging?'观察触角和口器的动作。寻食演示不改变食量。':
   p.queue?'正返回安全落脚点，下一站 · '+terrain13.modes[p.queue]:terrain13.habitat(b)[6]
 }
 function render(v,dt){
  const {b}=v.select;
  const prev=v.h;
  v.h=reduceMotion?+v.held:limit(v.h+(v.fadeDt??dt)*(v.held?1.92:-2.44),0,1);
  const h=v.h*v.h*(3-2*v.h);
  if(!v.held&&!prev&&!v.h&&v.run)v.p=v.sim.step(dt*v.rate);
  const p=v.p;
  if(v.run)v.time+=dt*v.rate;
  else if(prev&&!h&&!v.held)v.time=v.preTime;
  const age=v.time;
  const actor=v.r.actor;
  // Track the new pose even on the first frame after a size or sex change.
  const lifted=h>.35,pose=lifted?'rest':p.pose;
  v.body.update(age,pose,p.phase,lifted);
  const sense=!h&&!v.held?v.land.sense:null;
  v.legs.update(age,p.pose,p.phase,lifted,sense?v.land.footing(p):p.ground,p.amount,h,undefined,v.held&&v.active==='eye'?{inspectEye:true}:sense);
  if(v.held){
   if(v.active==='eye'){
    const q=v.body.eye.clone().applyQuaternion(v.body.head.quaternion).add(v.body.head.position);
    v.o.anchor(q,v.origin)
   }else if(v.active==='texture')v.o.anchor(v.body.patch,v.origin);
   else if(v.active==='foot')v.o.anchor(v.legs.focusFoot,v.origin)
  }
  v.o.frame(dt,p.position,h);
  actor.position.copy(p.position);actor.quaternion.copy(p.rotation);actor.scale.setScalar(p.scale);
  if(h>0){
   const hand=v.o.heldTransform(v.body.length,v.origin);
   actor.position.lerp(hand.position,h);
   actor.position.y+=Math.sin(Math.PI*h)*1.32;
   actor.quaternion.slerp(hand.rotation,h);actor.scale.setScalar(p.scale+(1-p.scale)*h)
  }
  v.land.update(p.clock);
  if(sense)v.land.interact(p,v.body.head,v.r.low);
  v.particles(p,sense,v.r.low);
  v.r.show(v.o.cam,p,h);sync(v);
  v.dirty=false;
 }
 function tick(v,stamp){
  if(session!==v)return;
  if(!$('modal').open||!v.canvas.isConnected){stop();return}
  v.frame=requestAnimationFrame(t=>tick(v,t));
  if(document.hidden){v.last=0;return}
  if(!v.run&&!v.dirty&&v.h===+v.held&&stamp>(v.interactUntil||0))return;
  if(!v.dirty&&stamp-v.last<(v.r.low?47:30))return;
  const elapsed=v.last?Math.max(0,(stamp-v.last)/1000):0;
  v.fadeDt=Math.min(.235,elapsed);
  const dt=Math.min(.14,elapsed);v.last=stamp;
  try{render(v,dt)}catch(err){console.warn('WebGL runtime',err);fallback(v.select.key)}
 }
 function stop(){
  const v=session;if(!v)return;
  session=null;cancelAnimationFrame(v.frame);v.observer?.disconnect();
  $('modal').removeEventListener('keydown',v.escape,true);
  $('modal').removeEventListener('cancel',v.onCancel);
  $('modal').removeEventListener('close',v.onClose);
  v.canvas.removeEventListener('webglcontextlost',v.loss);
  if(v.r){v.r.cleanup();v.r.gl.forceContextLoss()}
 }
 return {open,stop}
})();
