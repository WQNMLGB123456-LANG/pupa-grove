// One stage for the current shelf. A preview never changes S.focus, the target
// of a care action or the simulation clock. Use the same meshes as the habitat.
const portrait16=(()=>{
 let panel,view,still,live,idle,hoverTimer,drag,cancelClick=false;
 let wakeFrame=0;
 let shown=true,nearby=true,failed=false,list=[],bug,signature='',focus,azimuth=0;
 const active=()=>panel&&!panel.hidden&&nearby&&!document.hidden&&!$('modal').open;
 function sleep(){
  clearTimeout(idle);cancelAnimationFrame(wakeFrame);clearTimeout(hoverTimer);
  const r=live;if(!r)return;
  live=null;cancelAnimationFrame(r.frame);
  r.canvas.removeEventListener('webglcontextlost',fallback);
  r.canvas.remove();panel.classList.remove('ready16');
  if(r.scene){optics14.discard(r.scene);r.scene.environment?.dispose();r.scene.background?.dispose()}
  r.gl?.dispose();r.context?.getExtension('WEBGL_lose_context')?.loseContext()
 }
 function fallback(){
  failed=true;sleep();caption()
 }
 function refresh(){
  if(!active()){sleep();return}
  if(failed||live)return;
  // Let the rack paint and accept input before compiling a second scene.
  clearTimeout(idle);cancelAnimationFrame(wakeFrame);
  wakeFrame=requestAnimationFrame(()=>{
   idle=setTimeout(()=>{if(active()&&!live)try{create(THREE)}catch{fallback()}},1280)
  })
 }
 function caption(){
  view.setAttribute('aria-label',bug.name+'，'+(failed?'近看':'左右拖动或按左右键转动镜头，按回车拿起观察'));
  $('lensTag16').textContent=failed?'成虫特写':'3D 特写';
  $('lensHelp16').textContent=failed?'平面观察':'拖动环看';
  $('lift16').textContent=failed?'微距观察':'拿起观察'
 }
 function open(){
  if(!active()||get(bug.id)!==bug)return;
  sleep();if(failed)handLens.open(bug.id);else vivarium14.open(bug.id,true)
 }
 function init(){
  const room=$('roomStage'),row=document.createElement('div');
  row.id='shelf16';room.before(row);row.append(room);
  panel=document.createElement('aside');panel.id='portrait16';panel.setAttribute('aria-label','本架成虫特写');
  panel.innerHTML=`<button id="lens16"><canvas id="still16" aria-hidden="true"></canvas></button>
    <div class="switch16"><span id="lensTag16"></span><div>
     <button aria-label="特写上一只" id="prev16">${icon('left')}</button>
     <span id="index16"></span>
     <button aria-label="特写下一只" id="next16">${icon('right')}</button>
    </div></div>
    <div class="label16"><div aria-live="polite">
      <div class="title16"><b></b><span></span></div>
      <div class="detail16"></div><i></i>
     </div><div class="actions16"><span id="lensHelp16"></span><button id="lift16"></button></div>
    </div>`;
  row.append(panel);view=$('lens16');still=$('still16');
  const step=d=>{clearTimeout(hoverTimer);choose(list[(list.indexOf(bug)+d+list.length)%list.length])};
  $('prev16').onclick=()=>step(-1);$('next16').onclick=()=>step(1);$('lift16').onclick=open;
  view.onclick=e=>{if(!e.detail||!cancelClick)open();cancelClick=false};
  view.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   cancelClick=false;if(failed)return;
   drag={id:e.pointerId,x:e.clientX,a:azimuth};view.setPointerCapture(e.pointerId)
  };
  view.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   const delta=e.clientX-drag.x;
   if(!cancelClick&&Math.abs(delta)<5)return;
   cancelClick=true;azimuth=drag.a+delta*5/view.clientWidth;redraw()
  };
  view.onlostpointercapture=()=>drag=null;
  view.onkeydown=e=>{
   if(!['ArrowRight','ArrowLeft','Home'].includes(e.key))return;
   e.preventDefault();e.stopPropagation();
   azimuth=e.key==='Home'?0:azimuth+(e.key==='ArrowRight'?1:-1)*Math.PI/9;redraw()
  };
  new MutationObserver(refresh).observe($('modal'),{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',refresh);
  document.addEventListener('pointerdown',e=>{
   if(!live&&active()&&!panel.contains(e.target))refresh()
  },{passive:true});
  window.addEventListener('pagehide',sleep);window.addEventListener('pageshow',refresh);
  if(typeof IntersectionObserver!=='undefined'){
   new IntersectionObserver(([entry])=>{nearby=entry.isIntersecting;refresh()}).observe(panel)
  }
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(redraw).observe(view);
 }
 function choose(b){
  if(!b)return;
  const n=list.indexOf(b);
  $('index16').textContent=(n+1)+' / '+list.length;
  $('prev16').disabled=$('next16').disabled=list.length<2;
  const sig=[b.name,b.mm,b.age,b.wins,b.loss,light(),S.studio7.light].join('|');
  if(bug===b&&signature===sig)return;
  if(bug!==b)azimuth=0;
  bug=b;signature=sig;panel.dataset.no=b.id;
  panel.querySelector('.title16 b').textContent=b.name+' '+sex(b);
  panel.querySelector('.title16 span').textContent=patina19.read(b).title+' · '+pad(b.id);
  panel.querySelector('.detail16').textContent=spec(b).name+' · '+b.mm+' mm';
  panel.querySelector('.label16 i').textContent=spec(b).latin;
  caption();
  // Instant preview while the shaders are being compiled, also the fallback.
  still.width=still.height=480;
  const c=still.getContext('2d');c.translate(240,240);c.rotate(-.74);
  c.drawImage(beetlePlate.frame(b,2,'sniff',0,448),-236,-236,472,472);
  if(live){live.changed=true;redraw()}
 }
 function mount(adults){
  if(!panel)init();
  clearTimeout(hoverTimer);list=adults;panel.hidden=!shown||!list.length;
  $('shelf16').classList.toggle('paired16',!panel.hidden);
  if(panel.hidden){sleep();bug=null;return}
  const current=cur();
  choose(focus===current&&list.includes(bug)?bug:list.includes(current)?current:list[0]);
  focus=current;refresh()
 }
 function hover(id){
  clearTimeout(hoverTimer);if(!active())return;
  const b=list.find(b=>b.id===id);
  if(b&&b!==bug)hoverTimer=setTimeout(()=>choose(b),240)
 }
 function create(T){
  const r=live={canvas:document.createElement('canvas'),changed:true};
  const cfg={antialias:true,powerPreference:'low-power'};
  const context=r.context=r.canvas.getContext('webgl2',cfg)||r.canvas.getContext('webgl',cfg);
  if(!context)return fallback();
  const gl=r.gl=new T.WebGLRenderer({canvas:r.canvas,context,antialias:true});
  r.canvas.setAttribute('aria-hidden','true');r.canvas.addEventListener('webglcontextlost',fallback);
  gl.toneMapping=T.ACESFilmicToneMapping;gl.outputColorSpace=T.SRGBColorSpace;
  gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
  r.scene=new T.Scene();r.cam=new T.PerspectiveCamera(30,1,.1,24);
  if(gl.capabilities.isWebGL2||gl.extensions.has('OES_texture_half_float'))r.scene.environment=optics14.lightbox(T);
  const sun=new T.DirectionalLight(0xffedce,3.68),rim=new T.DirectionalLight(0xc4e6ff,1.82);
  sun.position.set(4,8,2);rim.position.set(-3,4,-5);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-2,right:2,bottom:-2,top:2,near:3,far:14});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(512,512);
  sun.shadow.bias=-.0003;sun.shadow.normalBias=.009;
  r.scene.add(new T.HemisphereLight(0xfff7e6,0xaa9c89,1.1),sun,rim);
  view.append(r.canvas);draw(performance.now())
 }
 function dress(T,r){
  const water=bug.sp==='diver';
  if(r.set){r.set.removeFromParent();optics14.discard(r.set);r.scene.background?.dispose()}
  const set=r.set=new T.Group();r.scene.add(set);
  r.body=chitin14.create(T,bug);set.add(r.body.group);
  r.legs=limbs14.create(T,bug,r.body.width,r.body);set.add(r.legs.group);
  // A shallow convex section keeps the far edge out of view. Sample it under
  // the toes in model space so the pretarsal claws rest on the bark.
  const tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
  const pic=habitat({...bug,sp:water?'bomb':'rain'}),bg=document.createElement('canvas');
  bg.width=bg.height=256;
  // The distant canopy is defocused. A deterministic pattern keeps the spots
  // of light stationary when changing animals or reopening the shelf.
  const c=bg.getContext('2d');c.filter='blur(6px)';c.drawImage(pic,-25,-40,485,424);
  c.filter='none';c.fillStyle=water?'#237f9788':'#10432984';c.fillRect(0,0,256,256);
  for(let i=1;i<=52;i++){
   const x=(i*79.12)%257,y=(i*i*64.42)%141,s=3+(i*24.73)%16;
   const g=c.createRadialGradient(x,y,s*.51,x,y,s);
   g.addColorStop(0,water?'#cefffe33':i%2?'#eaffbe31':'#ffe59a22');g.addColorStop(1,'#ffffc400');
   c.fillStyle=g;c.fillRect(x-s,y-s,2*s,2*s)
  }
  r.scene.background=tex(bg);
  const wood=tex(pic),geo=new T.PlaneGeometry(7.8,4.48,56,56);
  geo.rotateX(-Math.PI/2);geo.rotateY(1.25);
  const p=geo.attributes.position,occlusion=[];
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i);
   p.setY(i,floor(x,z));
   // Ambient occlusion under the abdomen complements the directional shadow.
   const q=(x/(r.body.width*1.11))**2+(z/1.08)**2;
   const lum=1-.93*Math.exp(-q*1.45);
   occlusion.push(lum,lum,lum)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(occlusion,3));
  geo.computeVertexNormals();
  const bed=new T.Mesh(geo,new T.MeshStandardMaterial({map:wood,bumpMap:wood,bumpScale:.04,color:0xc9c0b0,roughness:.95,vertexColors:true}));
  bed.receiveShadow=true;set.add(bed);r.changed=false;
  r.gl.toneMappingExposure=light()?1.1:S.studio7.light?1:.75
 }
 function floor(x,z){return -.353-.045*x*x-.012*z*z-.28*Math.max(0,Math.abs(x)-1.28)**2}
 function redraw(){
  if(!live)return;live.dirty=true;
  if(!live.frame)live.frame=requestAnimationFrame(draw)
 }
 function draw(ms){
  const r=live;if(!r)return;
  r.frame=0;if(!active()){sleep();return}
  if(!reduceMotion)r.frame=requestAnimationFrame(draw);
  if(!r.changed&&!r.dirty&&ms-r.last<(r.slow?260:98))return;
  if(!r.dirty&&ms-r.last>220)r.slow=true;
  try{
   if(r.changed)dress(THREE,r);
   const width=view.clientWidth,height=view.clientHeight;if(!width||!height)return;
   const scale=Math.min(1.75,Math.max(1.3,devicePixelRatio||1),Math.sqrt(295000/(width*height)));
   const w=Math.round(width*scale),h=Math.round(height*scale);
   if(r.canvas.width!==w||r.canvas.height!==h){r.gl.setSize(w,h,false);r.cam.aspect=w/h;r.cam.updateProjectionMatrix()}
   const t=reduceMotion?0:ms/1000,water=bug.sp==='diver';
   const a=azimuth-.91,pitch=water?.65:bug.sp==='rhino'?.415:.53;
   // Leave room for the forward sweep of the feelers and centre long
   // mandibles a little farther towards the head during a full orbit.
   const feelers=['tiger','bomb','frog'].includes(bug.sp);
   const long=bug.sex==='M'&&['rhino','giraffe','metal'].includes(bug.sp);
   const d=Math.max(6,6.83/r.cam.aspect)*Math.max(feelers?1.04:1,r.body.length/2.88,bug.sp==='rosalia'&&bug.sex==='M'?1.09:1);
   const center=-(r.body.length-2)*(long?.388:.29)-(feelers?.083:0);
   r.cam.position.set(Math.sin(a)*Math.cos(pitch)*d,d*Math.sin(pitch),-Math.cos(a)*Math.cos(pitch)*d+center);
   r.cam.lookAt(0,0,center);
   const posture=living12.current(bug).stance;
   const pose=posture==='rest'?'rest':posture==='eat'?'squeeze':'sniff';
   r.body.update(t,pose,t*.5,false);
   r.legs.update(t,pose,t*.5,false,floor);
   if(posture==='alert')r.body.head.rotation.x+=.1;
   if(posture==='eat')r.body.head.rotation.x+=.062*Math.sin(t*7)-.055;
   r.gl.render(r.scene,r.cam);r.dirty=false;r.last=ms;panel.classList.add('ready16')
  }catch{fallback()}
 }
 return {mount,hover,toggle(){shown=!shown;studio.mount()},get shown(){return shown},get selected(){return bug?.id}}
})();

const studio=(()=>{
 const bg=new Image();bg.src='data:image/png;base64,!atlas2!';
 let wide=true,page=0,slots=[],hover=0,last=0,rearrange=false,selected=0,showroom=false,night=null,alt=0,style=null,drag=0;
 const room=()=>wide,display=()=>showroom;
 function reset(){wing.set(0);wide=true;page=space11.current()*2;space11.resetPage();hover=0;last=0;selected=0;rearrange=false;showroom=false;alt=0;style=null;document.body.classList.remove('exhibit7')}
 function near(){wide=false;hover=0;showroom=false;document.body.classList.remove('exhibit7');rearrange=false;selected=0}
 function allOrdered(){return space11.order()}
 function ordered(){return wing.sort(allOrdered().filter(b=>!b.reserve9))}
 function follow(b){if(wide){page=Math.max(0,Math.floor(ordered().indexOf(b)/8));if(!wing.zone())space11.align(page)}}
 function home(){closeBox();wide=true;follow(cur());filter=0;render();window.scrollTo({top:0,behavior:'smooth'})}
 function visit11(i){closeBox();wide=true;page=2*i;hover=0;space11.align(page);render()}
 function banks(){return wing.zone()?Math.max(1,Math.ceil(ordered().length/8)):Math.ceil(S.cap/8)}
 function turn(d){
  page=clamp(page+d,0,banks()-1);hover=0;
  if(!wing.zone()){space11.align(page);filter=0;renderRack();save()}
  mount()
 }
 function exhibit(){showroom=!showroom;document.body.classList.toggle('exhibit7',showroom);if(showroom)scrollTo(0,0);mount()}
 function choose(id){
  if(showroom){exhibit();return}
  if(rearrange){
   if(selected&&selected!==id){
    let ids=allOrdered().map(b=>b.id),a=ids.indexOf(selected),b=ids.indexOf(id);
    if(a>=0&&b>=0){[ids[a],ids[b]]=[id,selected];S.studio7.layout=ids;save()}
    selected=0
   }else selected=selected?0:id;
   mount();return
  }
  if(wing.zone()===6)wing.photo(id);else focusBug(id)
 }
 function swap(){rearrange=!rearrange;selected=0;mount()}
 function star(id){let b=get(id);if(b){b.star=!b.star;render()}}
 function mode(id){let b=get(id);if(!b)return;b.manual7=!b.manual7;render();toast(b.manual7?'这一箱由你亲自照料。':'恢复全室巡箱策略。')}
 function lightSwitch(){S.studio7.light=!S.studio7.light;save();mount()}
 function setAngle(v){alt=v;let x=$('scene');x.style.filter='brightness('+(1+(typeof workshop!=='undefined'&&workshop.kit(6)?.16:0)-Math.abs(v)*.13)+')';if($('turn7'))$('turn7').value=v}
 function pin(id){let b=get(id);if(!b||!grub(b))return;b.pin7=b.pin7==null?b.weight:null;render()}
 function mount(){
  chronos.rail();
  const el=$('roomStage'),d=document.querySelector('.deck'),box=$('insight7'),v=weatherAt(),n=banks(),o=S.studio7;
  d.classList.toggle('hide',wide);el.classList.toggle('hide',!wide);page=Math.min(page,n-1);
  let b=cur(),warning=chronos.note();if(warning&&o.speed===0)warning+=' · 已暂停';
  if(style!==String(b?.id)+b?.stage||typeof workshop!=='undefined'&&workshop.kit(6)&&!alt){style=String(b?.id)+b?.stage;setAngle(0)}
  if(!wide){portrait16.mount([]);
   el.innerHTML='';box.innerHTML=b?`<div class="nearbar7"><button onclick="studio.home()">${icon('left')}回全景</button>${!adult(b)?button('生命履历','memories12.open('+b.id+')'):''}${adult(b)?`<button onclick="handLens.open(${b.id})">${icon('zoom')}微距观察</button>`:''}<button class="ac7" onclick="broodFilm.open(${b.id})">${icon('play')}成长影像</button><button id="card7" onclick="specimenDeck.open(${b.id})">${icon('deck')}个体卡</button><button onclick="nursery.open(${b.id})">${icon('gene')}同窝培育</button>${grub(b)?`<button onclick="nursery.repot(${b.id})">上台换瓶</button>`:''}<button onclick="rackOffice.open('room',${b.id})">${icon('rack')}整理${b.reserve9?' · 备用架':''}</button><button onclick="heritage.book()">寿命手册</button><button onclick="wing.photo(${b.id})">写真</button><button onclick="studio.star(${b.id})">${b.star?'★ 重点':'☆ 星标'}</button><button onclick="studio.mode(${b.id})">${b.manual7?'亲自管理':'跟随巡箱'}</button></div>
   ${!adult(b)?`<div class="line7">${labels.map((s,i)=>`<button class="${i===ticks(b)?'now':ticks(b)>i?'done':''}" ${i>ticks(b)?'disabled':''} onclick="broodFilm.open(${b.id},'${life[i]}')">${s}</button>`).join('')}</div>`:''}
   ${grub(b)?`<div class="angle7">转瓶观察<input id="turn7" type="range" min="-1" max="1" step=".01" aria-label="转瓶观察" value="${alt}" oninput="studio.setAngle(+this.value)"><button onclick="studio.pin(${b.id})">${b.pin7==null?'标记当前食痕':'擦除标记'}</button><small>${b.pin7!=null?'标记以来增重 '+round(b.weight-b.pin7)+' g':'左右拖动滑杆观察瓶壁'}</small></div>`:''}${warning?`<div class="srHint7">${esc(warning)}</div>`:''}`:'';return
  }
  const list=ordered().slice(8*page,8*page+8);slots=[];
  for(let i=0;i<list.length;i++){
   const a=list[i],j=i>3?i-4:i,ct=Math.min(4,i>3?list.length-4:list.length),w=adult(a)?295:210,h=i>3?222:247;
   const gap=ct>3?312:347;const [cx,cy]=wing.geometry(i,942,i>3?660:392);
   slots.push({b:a,x:cx+gap*(j-(ct-1)/2)-w/2,y:cy-h,w,h})
  }
  if(!$('roomCanvas'))el.innerHTML='<canvas id="roomCanvas" width="1774" height="887"></canvas><div id="glass7"></div><div id="head7"></div>';
  const adults=!showroom&&!rearrange&&wing.zone()!==6?list.filter(adult):[];portrait16.mount(adults);
  last=0;const head=$('head7');
  head.innerHTML=`<div class="room-title7">${wing.bar()}<b>${icon(light()?'sun':'moon')}${v.label}</b><span>${rearrange?(selected?'点另一箱交换位置':'选择第一只甲虫'):wing.zone()?(pad(page+1)+' · '+pad(n)):('第 '+(Math.floor(page/2)+1)+' 室 · '+(page%2?'下架':'上架'))}</span></div>
  <div class="room-tools7">${n>1?iconbutton('left','上一架','studio.turn(-1)','glass')+iconbutton('right','下一架','studio.turn(1)','glass'):''}${S.list.some(adult)?`<button class="glass micro8" onclick="handLens.open(${b?.id||0})">${icon('zoom')}微距</button>`:''}<button class="glass" onclick="studio.lightSwitch()">${icon('sun')}${o.light?'关灯':'开灯'}</button>
  ${wing.zone()===0?`<button class="glass" onclick="studio.swap()">${rearrange?'完成':'摆放'}</button>`:'<button class="glass" onclick="wing.visit(0)">总览</button>'}<button class="glass" title="点画面或按 Esc 退出" onclick="studio.exhibit()">${showroom?'退出观赏':'纯观赏'}</button></div>`;
  const glass=$('glass7');glass.innerHTML=slots.map(({b:a,x,y,w,h})=>`<button aria-label="${esc(a.name)} · ${label(a)} · 进入近看" class="hit7" data-no="${a.id}" style="left:${x/17.74}%;top:${y/8.87}%;width:${w/17.74}%;height:${h/8.87}%"></button>`).join('')+(typeof workshop!=='undefined'?workshop.visitorButton():'');
  for(const z of glass.querySelectorAll('.hit7')){
   z.onclick=()=>choose(+z.dataset.no);z.onpointerenter=z.onfocus=e=>{hover=+z.dataset.no;last=0;if(!e.pointerType||e.pointerType==='mouse')portrait16.hover(hover)};z.onpointerleave=z.onblur=()=>{hover=0;last=0;portrait16.hover(0)}
  }
  if(showroom)el.onclick=e=>{if(e.target===$('roomCanvas')||e.target===el)exhibit()};else el.onclick=null;
  const ready=b?.stage==='ready'?b:S.list.find(q=>q.stage==='ready'),young=b&&!adult(b)&&b.stage!=='ready'?b:S.list.find(q=>!adult(q)&&q.stage!=='ready')||ready||b;
  box.innerHTML=`<div class="room-brief7"><button class="info7" onclick="journal()">${icon('book')}<span>${esc(warning||S.events[0]?.msg||v.note)}</span></button>
   ${adults.length?`<button aria-pressed="${portrait16.shown}" onclick="portrait16.toggle()">${portrait16.shown?'收起特写':'展开特写'}</button>`:''}
   <button class="ecoEntry13" onclick="vivarium14.open()">3D 生态箱</button>
  <button onclick="heritage.book()">${icon('clock')}寿命手册</button>
  ${young?`<button onclick="broodFilm.open(${young.id})">${icon('play')}成长影像</button>`:''}
  ${ready?`<button class="ac7" onclick="focusBug(${ready.id});broodFilm.emerge(${ready.id})">${esc(ready.name)} · 守候羽化</button>`:'<button class="ac7" onclick="breeding()">新一窝 · 配对</button>'}</div>`;
  paint(performance.now())
 }
 function grad(c,x,y,x1,y1,...cols){const g=c.createLinearGradient(x,y,x1,y1);cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));return g}
 function glow(c,x,y,r,col){
  let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function rr(c,x,y,w,h,r,col,edge,l=1){
  c.beginPath();c.roundRect(x,y,w,h,r);if(col){c.fillStyle=col;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke()}
 }
 function backdrop(c,t,v){
  c.fillStyle='#402f19';c.fillRect(0,0,1774,887);if(!bg.naturalWidth)return;
  c.drawImage(bg,0,0,1774,887);
  const rain=v.sky.includes('雨'),lit=S.studio7.light;
  if(!light()||rain||!lit){
   const key=light()+'|'+rain+'|'+lit;
   if(!night||night.key!==key){
    night=document.createElement('canvas');night.width=1774;night.height=887;night.key=key;const g=night.getContext('2d');
    g.drawImage(bg,0,0,1774,887);g.globalCompositeOperation='multiply';g.fillStyle=light()?(rain?'#919fa7':'#d2dcd8'):'#425a85';g.fillRect(0,0,1774,887);g.globalCompositeOperation='source-over';
    if(!light()){g.fillStyle='#07172c52';g.fillRect(0,0,1774,887)}
    if(lit){
     const p=document.createElement('canvas');p.width=1774;p.height=887;const e=p.getContext('2d');e.drawImage(bg,0,0,1774,887);e.globalCompositeOperation='destination-in';const h=e.createRadialGradient(1595,160,34,1548,378,685);h.addColorStop(0,'#fff');h.addColorStop(.25,'#ffffff8f');h.addColorStop(1,'#fff0');e.fillStyle=h;e.fillRect(0,0,1774,887);g.drawImage(p,0,0);
     glow(g,1595,150,209,'#ffa02e4a');glow(g,866,860,640,'#f49b3524')
    }else{g.fillStyle='#251a17b0';g.beginPath();g.ellipse(1599,153,116,28,0,0,Math.PI*2);g.fill()}
    if(!light())glow(g,630,56,346,'#93e0ff24')
   }
   c.drawImage(night,0,0)
  }
  c.save();c.beginPath();c.rect(414,0,1081,566);c.clip();
  if(v.sky==='薄雾')c.fillStyle='#c0d4c738',c.fillRect(0,0,1774,566);
  if(rain)for(let i=0;i<243;i++){let x=400+(i*83.39)%1111,y=(i*51+(i%5+3)*t)%575;c.fillStyle='#d7e6e871';c.beginPath();c.ellipse(x,y,1+i%3*.5,2+i%4,0,0,Math.PI*2);c.fill()}
  if(!light()&&v.full){glow(c,1005,79,88,'#a7eaff62');c.fillStyle='#e1faffc4';c.beginPath();c.arc(1005,79,30,0,Math.PI*2);c.fill()}
  c.restore();
  for(let i=0;i<52;i++){const x=360+(i*135.33+t*6)%1260,y=327+307*Math.sin(t*.092+i*17);c.fillStyle='rgba(255,240,173,'+(.28+.21*Math.sin(t+i))+')';c.fillRect(x,y,2.4,2)}
 }
 const youngLens=new WeakMap();
 function detail(b,t){
  const q=dur[ticks(b)]?(b.prog+chronos.progress()*.5)/dur[ticks(b)]:1,k=b.stage+'_'+Math.floor(q*22)+'_'+Math.floor(t*3+b.id*.19);
  let f=youngLens.get(b);if(f?.k===k)return f.cv;
  const cv=f?.cv||document.createElement('canvas');if(!f){cv.width=435;cv.height=231}
  broodFilm.draw(cv.getContext('2d'),b,t,435,231,q);youngLens.set(b,{k,cv});return cv
 }
 function jar(c,slot,t){cabinet.paint(c,slot,t,rearrange?slot.b.id===selected:slot.b.id===hover,showroom,detail)}
 function paint(ms){
  if(!wide||document.hidden||$('modal').open||ms-last<(reduceMotion?550:69)&&last||!$('roomCanvas'))return;
  last=ms;const c=$('roomCanvas').getContext('2d'),t=reduceMotion?0:ms/1000;
  if(!wing.bg(c,t))backdrop(c,t,weatherAt());for(const slot of slots)jar(c,slot,t);
  observation12.desk(slots,hover||portrait16.selected,showroom||rearrange||wing.zone()===6);
  if(!slots.length){c.fillStyle="#122821ef";c.fillRect(537,380,700,82);c.textAlign="center";c.font="bold 26px Microsoft YaHei";c.fillStyle="#ffe5a4";c.fillText((wing.zone()?'此分室还没有个体，点击左上角切换房间':S.list.length&&!S.list.some(x=>!x.reserve9)?'主架已腾空，点上方「整理」从备用架放回':'本架可入住 '+Math.min(8,S.cap-8*page)+' 只，接回的甲虫按顺序入住'),887,430)}
  if(typeof workshop!=='undefined'&&!showroom)workshop.draw(c,t)
 }
 function rotate(c,b,t,w,h){
  const x=alt*w*.32;
  c.save();if(Math.abs(x)>1){c.fillStyle='#231913';c.fillRect(0,0,w,h);c.translate(x,0)}
  broodFilm.draw(c,b,t,w,h,dur[ticks(b)]?clamp((b.prog+chronos.progress()*.5)/dur[ticks(b)],0,1):1);c.restore();
  if(grub(b)){
   const k=b.weight/spec(b).weight;
   for(let i=0;i<2;i++){
    const right=i===1,dir=right?-1:1;const bound=(right?w:0)+x*.95;
    let seed=b.id*631+i*1723;const rand7=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const g=c.createLinearGradient(bound-dir*.6*w,0,bound+dir*.21*w,0);
    g.addColorStop(0,'#372316');g.addColorStop(.66,'#805334');g.addColorStop(.75,'#472e1aef');g.addColorStop(1,'#401c0700');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let j=0;j<1150;j++){
     const cx=bound+dir*(rand7()-.78)*w*.5,cy=rand7()*h;
     c.fillStyle=['#ccab6759','#44251e61','#fff0c155','#170c0966'][j%4];c.fillRect(cx,cy,2+rand7()*10,rand7()*6)
    }
    const trail=amount=>{c.beginPath();for(let j=0;j<43;j++){
     let px=bound+dir*(Math.sin(j*.16+b.id)*.054+.09+amount*j*.004)*w,py=h*.26+j*h*.011;
     if(j===0)c.moveTo(px,py);else c.lineTo(px,py)
    }};
    c.save();c.lineCap='round';trail(k);c.lineWidth=17+Math.min(30,k*25);c.strokeStyle='#23120880';c.stroke();
    if(b.pin7!=null&&b.pin7>=0){trail(b.pin7/spec(b).weight);c.lineWidth=3;c.strokeStyle='#f9dfa0';c.setLineDash([10,7]);c.stroke()}c.restore()
   }
  }
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&showroom)exhibit()});
 return {visit11,startPage:()=>{page=0;hover=selected=0;rearrange=false},image:()=>bg.src,room,home,near,reset,follow,choose,star,mode,paint,mount,turn,swap,exhibit,display,lightSwitch,setAngle,pin,rotate}
})();
