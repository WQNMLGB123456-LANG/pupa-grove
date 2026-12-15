// Automatic entries contain the historical state, never a prediction.
// User photographs are literal JPEG frames from the viewing canvas.
const keepsake19=(()=>{
 const stages={entry:'入住',restore:'接续记录',emerge:'羽化',mature:'甲壳硬化',duel:'初次上场',late:'暮年',now:'此刻',end:'归档'};
 const labels={normal:'全身',head:'头部',back:'背甲',belly:'腹面',side:'侧面',eye:'复眼',texture:'甲面',foot:'跗爪',wild:'生态箱'};
 const member=id=>get(id)||S.archive.find(b=>b.id===id);
 const limit=3,cap=156000;
 const validPhoto=s=>typeof s==='string'&&s.length<=cap&&s.length>100&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(s);
 const goodStamp=(e,b,s)=>e&&Number.isSafeInteger(e.at)&&e.at>=0&&e.at<=s.time&&Number.isFinite(e.age)&&e.age>=0&&e.age<=b.age;
 const date=at=>'第 '+(1+Math.floor((at+1)/2))+' 天 '+(at%2===1?'07:00':'19:00');
 const count=b=>(b.pics19?.length||0);
 const spots=b=>chitin14.marks(b).map(({part,x,y,z,load})=>({part,x,y,z,load}));
 function point(b,kind,s=S){
  return {kind,at:s.time,age:b.age,wins:b.wins||0,loss:b.loss||0,scars:spots(b)}
 }
 function register(b,kind,s=S){
  if(!adult(b))return;
  const a=b.reels19??=[];
  if(a.some(e=>e.kind===kind))return;
  a.push(point(b,kind,s))
 }
 function step(b){
  const span=heritage.span(b),h=patina19.hard(span);
  if(b.age>=h&&b.age-.5<h)register(b,'mature');
  if(b.age>=span*.82&&b.age-.5<span*.82)register(b,'late')
 }
 function sanitize(b,s){
  if(!adult(b)){delete b.reels19;delete b.pics19;return}
  const a=[],seen=new Set();
  if(Array.isArray(b.reels19))for(const e of b.reels19.slice(0,8)){
   if(!goodStamp(e,b,s)||!Object.hasOwn(stages,e.kind)||['now','end'].includes(e.kind)||seen.has(e.kind)||
     !Number.isSafeInteger(e.wins)||e.wins<0||e.wins>b.wins||!Number.isSafeInteger(e.loss)||e.loss<0||e.loss>b.loss)continue;
   a.push({kind:e.kind,at:e.at,age:e.age,wins:e.wins,loss:e.loss,scars:spots({scars17:e.scars})});seen.add(e.kind)
  }
  b.reels19=a.sort((x,y)=>x.at-y.at);
  if(!a.length&&s.list.includes(b))register(b,'restore',s);
  const photos=[];
  if(Array.isArray(b.pics19))for(const e of b.pics19.slice(0,limit)){
   if(goodStamp(e,b,s)&&Object.hasOwn(labels,e.view)&&validPhoto(e.src)){
    photos.push({at:e.at,age:e.age,view:e.view,src:e.src})
   }
  }
  if(photos.length)b.pics19=photos;else delete b.pics19
 }
 function snap(b,canvas,view){
  if(get(b.id)!==b||!adult(b)||!Object.hasOwn(labels,view))return false;
  if(count(b)>=limit){toast('已有三张手拍，请到成长相册导出或移除一张。');return false}
  const c=document.createElement('canvas'),k=Math.min(1,800/Math.max(canvas.width,canvas.height));
  c.width=Math.max(1,Math.round(canvas.width*k));c.height=Math.max(1,Math.round(canvas.height*k));
  const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(canvas,0,0,c.width,c.height);
  let src='';
  for(const q of [.88,.74,.59,.42]){src=c.toDataURL('image/jpeg',q);if(validPhoto(src))break}
  if(!validPhoto(src)){toast('这张照片未能保存，请使用「照片」直接下载。');return false}
  (b.pics19??=[]).push({at:S.time,age:b.age,view,src});
  save();toast(storageOK?'手拍已收入「成长相册」 · '+count(b)+' / '+limit:'照片已放入相册，请导出存档备份。');return true
 }
 function link(b,from){
  if(!adult(b))return '';
  return `<button type="button" class="openPhoto19" onclick="keepsake19.open(${b.id},'${from}')">${icon('camera')}成长相册<span>${count(b)?count(b)+' 张手拍':patina19.read(b).title}　›</span></button>`
 }
 // Rebuild a standard portrait at the time of the record. Meshes, lighting,
 // colour genetics and inherited markings are shared with the live animal.
 function portrait(b,view){
  let r,ctx;
  const canvas=document.createElement('canvas');
  try{
   const T=THREE;
   r=optics14.make(T,canvas,false);ctx=r.gl.getContext();r.gl.setPixelRatio(1);r.gl.setSize(880,616,false);
   const rig=chitin14.create(T,b),legs=limbs14.create(T,b,rig.width,rig);
   r.actor.add(rig.group,legs.group);rig.update(1.1,'rest',.1,true);
   legs.update(1.1,'walk',.1,true,()=>-.34,.36,1,undefined,view==='eye'?{inspectEye:true}:undefined);
   const o=orbit14.attach(T,document.createElement('canvas'),()=>{}),cam=o.cam;
   const center=new T.Vector3(0,0,-(rig.length-2)*.5);
   cam.aspect=880/616;cam.updateProjectionMatrix();
   o.specimen(b,rig.length);o.frame(0,center,0);o.begin(true);o.preset(view,true);
   if(view==='eye')o.anchor(rig.eye.clone().applyQuaternion(rig.head.quaternion).add(rig.head.position),center);
   if(view==='texture')o.anchor(rig.patch,center);
   o.frame(1,center,1);
   const pose=o.heldTransform(rig.length,center);r.actor.position.copy(pose.position);r.actor.quaternion.copy(pose.rotation);
   r.show(cam,{buried:true},1);
   if(ctx.isContextLost())throw Error('No WebGL');
   return {src:canvas.toDataURL('image/jpeg',.92),flat:false}
  }catch{
   const flat=document.createElement('canvas');flat.width=720;flat.height=504;
   const g=flat.getContext('2d');g.fillStyle='#19342d';g.fillRect(0,0,720,504);g.translate(360,252);g.rotate(-.65);
   g.drawImage(beetlePlate.frame(b,2,'sniff',0,448),-242,-242,484,484);
   return {src:flat.toDataURL('image/jpeg',.9),flat:true}
  }finally{r?.cleanup();ctx?.getExtension('WEBGL_lose_context')?.loseContext()}
 }
 function open(id,from='deck',focus=null){
  const b=member(id);if(!adult(b))return;
  const live=get(id)===b,photos=b.pics19||[];
  const end=point(b,live?'now':'end');
  const entries=[...(b.reels19||[]),end,...photos];
  const onCard=from==='deck',back=()=>onCard?specimenDeck.open(id):from==='box'&&live?vivarium14.open(id,true):memories12.open(id);
  const name=e=>e.src?'手拍 · '+labels[e.view]:stages[e.kind];
  const key=e=>e.kind==='end'?'归档时':date(e.at);
  const tag=e=>`<button class="shot19" data-index="${entries.indexOf(e)}">${e.src?'<img alt="">':'<i>'+String(entries.indexOf(e)+1).padStart(2,'0')+'</i>'}<span><strong>${name(e)}</strong><small>成虫 ${e.age} 天</small></span></button>`;
  modal('<button id="return19">‹ '+(onCard?'个体卡':from==='box'&&live?'生态箱':'生命履历')+'</button>　成长相册',`<section id="album19">
    <div class="mast19"><div><small>${esc(spec(b).name)} · NO. ${String(id).padStart(4,'0')}</small><h2>${esc(b.name)} ${sex(b)}</h2></div><span>${esc(spec(b).latin)}</span></div>
    <div class="layout19"><article><figure><img id="print19" alt=""><span id="plateTag19"></span><div id="load19" role="status">正在显影…</div></figure>
     <div class="tabs19">${['normal','eye','texture','head'].map(k=>'<button data-zoom="'+k+'">'+labels[k]+'</button>').join('')}</div>
     <h3 id="heading19"></h3><div id="info19"></div>
     <div class="tools19"><a id="export19">保存照片</a><button id="delete19" hidden>移除手拍</button>${live?'<button id="take19">去生态箱留影</button>':''}</div>
     <div id="confirm19" hidden>移除这张手拍后无法恢复。<button id="yes19">移除</button><button id="no19">保留</button></div>
    </article><aside><h4>成长记录</h4><div class="reel19">${entries.filter(e=>!e.src).map(tag).join('')}</div>
     <h4>我的手拍　${photos.length} / ${limit}</h4><div class="reel19">${photos.map(tag).join('')}</div>
     <p>${live?'在生态箱点「留影」保存当时的画面。':''}成长记录按当时的日龄、战绩与擦痕重现。旧档从接续时开始记录。</p>
    </aside></div></section>`,'wide');
  const el=$('album19'),all=q=>[...el.querySelectorAll(q)],img=$('print19'),file=$('export19'),cache=new Map();
  let current=focus&&entries.includes(focus)?focus:photos.at(-1)||end,view='normal',request=0;
  $('return19').onclick=back;
  if(live)$('take19').onclick=()=>vivarium14.open(id,true);
  $('delete19').onclick=()=>{$('confirm19').hidden=false};
  $('no19').onclick=()=>{$('confirm19').hidden=true};
  $('yes19').onclick=()=>{
   if(!current.src||!photos.includes(current))return;
   photos.splice(photos.indexOf(current),1);if(!photos.length)delete b.pics19;
   save();open(id,from)
  };
  for(const btn of all('.shot19')){
   const e=entries[+btn.dataset.index];
   if(e.src)btn.querySelector('img').src=e.src;
   btn.onclick=()=>{current=e;display();if(innerWidth<680)el.scrollIntoView({block:'start'})}
  }
  for(const btn of all('[data-zoom]'))btn.onclick=()=>{view=btn.dataset.zoom;display()};
  function display(){
   const turn=++request,e=current,manual=!!e.src;
   const sample=manual?null:{...b,age:e.age,wins:e.wins,loss:e.loss,scars17:e.scars};
   for(const btn of all('.shot19'))btn.setAttribute('aria-pressed',String(entries[+btn.dataset.index]===e));
   for(const btn of all('[data-zoom]'))btn.setAttribute('aria-pressed',String(btn.dataset.zoom===view));
   $('confirm19').hidden=true;$('delete19').hidden=!manual;
   el.querySelector('.tabs19').hidden=manual;
   $('heading19').textContent=name(e)+'　·　'+key(e);
   $('info19').textContent='成虫 '+e.age+' 天　·　'+b.mm+' mm'+(manual?'':'　·　'+patina19.read(sample).title+'　·　'+e.wins+' 胜 '+e.loss+' 负　·　'+e.scars.length+' 处擦痕');
   const k=entries.indexOf(e)+'-'+view;
   function reveal({src,flat}){
    img.src=src;img.alt=b.name+' '+name(e);img.hidden=false;
    $('plateTag19').textContent=manual?'原始手拍':flat?'平面示意':'模型重现 · '+labels[view];
    $('load19').hidden=true;
    el.querySelector('.tabs19').hidden=manual||flat;
    file.href=src;file.download='甲虫物语·林间杯-'+id+'-'+name(e)+'-'+e.age+'天-'+(manual?e.at:view)+'.jpg';file.hidden=false
   }
   if(manual||cache.has(k)){reveal(manual?e:cache.get(k));return}
   file.hidden=img.hidden=true;$('load19').hidden=false;$('plateTag19').textContent='';
   requestAnimationFrame(()=>{if(turn!==request||!el.isConnected||!$('modal').open)return;
    const value=portrait(sample,view);cache.set(k,value);reveal(value)
   })
  }
  display()
 }
 return {open,link,readCount:count,sanitize,register,step,snap}
})();