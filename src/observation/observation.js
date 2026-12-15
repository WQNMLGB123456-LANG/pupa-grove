// An observation stamp belongs to one insect and one of six visible poses.
// Stamps have no currency value. A response never substitutes for daily care.
const observation12=(()=>{
 const categories={walk:'巡游',sniff:'探触',eat:'取食',groom:'梳理',alert:'戒备',rest:'休憩'};
 const hints={walk:'挪动时留意两侧三足交替落地。',sniff:'它停下脚步，用触角试探四周。',eat:'头部靠近食碟，口器反复开合。',groom:'前足抬起，沿着触角梳过。',alert:'前足撑开，头部略微抬起。',rest:'脚收在身边，触角的动作变得很轻。'};
 const path={
  air:'M2 8h12a3 3 0 1 0-3-3M2 12h17a2.5 2.5 0 1 0-2.5-2.5M4 16h10a3 3 0 1 1-3 3',
  shade:'M4 18Q2 5 21 3Q21 22 5 19M2 22 16 9M10 14l-1-5M9 15l6 1',
  scent:'M3 14q9 2 18 0a9 9 0 0 1-18 0M7 11c-3-4 4-4 1-8M12 11c-3-4 4-4 1-9M17 11c-3-4 4-4 1-7',
  pen:'M4 15 15 4l5 5L9 20l-6 1zM13 6l5 5M3 21l4-4',
  arrow:'M8 5l7 7-7 7'
 };
 const glyph=k=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path[k]}"/></svg>`;
 const date=t=>'第 '+(1+Math.floor((t+1)/2))+' 天 · '+(t%2?'清晨':'夜晚');
 function ensure(b,state=S){
  const old=b.observed12||{},ok={};
  for(const k of Object.keys(categories))if(Number.isSafeInteger(old[k])&&old[k]>=0&&old[k]<=state.time)ok[k]=old[k];
  b.observed12=ok
 }
 const progress=b=>Object.keys(b.observed12||{}).length;
 const known=(b,k)=>Object.hasOwn(b.observed12||{},k);
 function near(b){
  const el=$('watch12');
  if(!b||!adult(b)){el.innerHTML='';return}
  const d=habits12.describe(b);
  el.innerHTML=`<div class="watchCard12">
    <div class="watchLabel12"><button id="traits12" onclick="observation12.book(${b.id})"><i></i><b>${esc(b.name)}</b><span>${d.name} · ${d.habit}</span>${glyph('arrow')}</button>
    <button class="journal12" onclick="memories12.open(${b.id})">${icon('book')}生命履历</button></div>
    <nav class="lifePane13"><button id="ecology13Entry" onclick="vivarium14.open(${b.id})">${icon('zoom')}3D 生态箱</button>
    <button id="bond13Entry" onclick="bond13.open(${b.id})">相处 · ${esc(bond13.label(b))}</button>
    <button id="family13" onclick="pedigree13.open(${b.id})">${esc(pedigree13.label(b)||'家族图谱')}</button></nav>
    <div class="watchControls12">${[['air','送轻风'],['shade','遮一遮'],['scent','送食香']].map(([type,label])=>`<button type="button" id="cue12-${type}" data-cue12="${type}" onclick="observation12.respond('${type}')">${glyph(type)}${label}</button>`).join('')}
    <button id="mark12" onclick="observation12.mark()" type="button"></button></div>
    <div class="stamps12"><button id="book12" onclick="observation12.book(${b.id})" title="查看个体观察簿"></button><span id="trace12"></span></div>
   </div>`;
  refreshMarks(b);
  sync(b,living12.current(b))
 }
 function refreshMarks(b){
  if(!$('book12'))return;
  $('book12').innerHTML=`观察簿 <b>${progress(b)}/6</b> <span>${Object.entries(categories).map(([key,v])=>`<em class="${known(b,key)?'seen12':''}">${v}</em>`).join('')}</span>${glyph('arrow')}`;
 }
 function sync(b,p){
  const btn=$('mark12');if(!btn||cur()!==b||studio.room())return;
  const found=known(b,p.stance),text=p.title,desc=p.reason;
  if($('doing').textContent!==text)$('doing').textContent=text;
  if(!(fx==='mist'&&seconds()-since<3.2)&&$('observation').textContent!==desc)$('observation').textContent=desc;
  const tag=$('bond13Entry'),txt='相处 · '+bond13.label(b);
  if(tag&&tag.textContent!==txt)tag.textContent=txt;
  const sig=p.stance+(found?1:0);
  if(btn.dataset.act!==sig){
   btn.dataset.act=sig;btn.classList.toggle('done12',found);
   btn.innerHTML=(found?icon('book'):glyph('pen'))+(found?'已记':'记录')+' · '+categories[p.stance];
   btn.title=found?'打开观察簿，查看首次记录':'将眼前的行为记入生命履历'
  }
  const active=p.cue&&p.elapsed<4?p.cue.type:'';
  const trace=$('trace12');
  if(trace.dataset.stimulus!==active){
   trace.dataset.stimulus=active;
   trace.textContent=({air:'气流拂过',shade:'树荫落下',scent:'气味飘来',tap:'树皮响动',feed:'刚刚添食'})[active]||'点「记录」留存';
   for(const el of document.querySelectorAll('[data-cue12]'))el.classList.toggle('pressed12',el.dataset.cue12===active)
  }
 }
 function respond(type,point){
  const b=cur();if(!b||!adult(b)||studio.room()||$('modal').open)return;
  if(!['air','shade','scent','tap'].includes(type))return;
  effect('');living12.react(b,type,point);
  sync(b,living12.sample(b,seconds()))
 }
 function mark(){
  const b=cur();if(!b||!adult(b)||studio.room()||$('modal').open)return;
  const p=living12.current(b),key=p.stance;
  if(known(b,key))return book(b.id);
  b.observed12[key]=S.time;bond13.meet(b,'observe');
  const count=progress(b);
  const action=p.walk&&p.title==='靠近食碟'?'沿着垫材向食碟靠近。':hints[key];
  const cause={air:'送来轻风后',shade:'遮光后',tap:'树皮响起后',scent:'闻到食香后',feed:'添食后'}[p.cue?.type];
  memories12.record(b,'observe',(cause?cause+'，':'')+action,{title:'首次观察 · '+categories[key]});
  if(count===6)memories12.record(b,'observe','六种日常动作都留下了记录。',{title:'完成观察簿'});
  save();refreshMarks(b);sync(b,p);
  toast(count===6?b.name+' 的观察簿集齐了六种行为。':'记下了「'+categories[key]+'」 · '+count+' / 6')
 }
 function book(id){
  const b=get(id);if(!b||!adult(b))return;
  const d=habits12.describe(b),count=progress(b);
  modal('个体观察簿',`<section class="fieldNotes12">
   <div class="notesHero12"><canvas id="watchFace12" width="336" height="336"></canvas>
    <div><small>NO. ${pad(b.id)}　/　${spec(b).name} ${sex(b)}</small>
    <h3>${esc(b.name)}<i>${d.name}</i></h3>
    <b>${d.habit}　·　${d.peak==='night'?'偏爱夜间活动':'偏爱白天活动'}</b>
    <p>${esc(d.description)}</p><small>${esc(d.origin)}</small></div>
   </div>
   <h4>初见行为 <span>${count===6?'六项已集齐':count+' / 6'}</span></h4>
   <div class="notesItems12">${Object.entries(categories).map(([k,label])=>`<article class="${known(b,k)?'found12':''}"><b>${known(b,k)?'✓ ':'○ '}${label}</b><small>${known(b,k)?date(b.observed12[k]):'等你观察'}</small><p>${hints[k]}</p></article>`).join('')}</div>
   <p>等它做出相应动作，点「记录」收进本册。试试送轻风、遮光、让食香飘过，或轻点树皮。每一只的反应都不同，观察不额外消耗食物和活力。</p>
   <div class="bar">${button('生命履历','memories12.open('+id+')')}${button('继续观察','closeBox()','main')}</div>
  </section>`);
  $('watchFace12').getContext('2d').drawImage(beetlePlate.frame(b,2,'sniff',0,448),0,0,336,336)
 }
 function desk(slots,hover,hidden){
  const parent=$('roomStage');
  let node=$('tableNote12');
  const target=slots.find(s=>s.b.id===hover&&adult(s.b))||slots.find(s=>s.b.id===S.focus&&adult(s.b))||slots.find(s=>adult(s.b));
  if(hidden||!target){if(node)node.hidden=true;return}
  if(!node){
   node=document.createElement('button');node.id='tableNote12';
   node.innerHTML=`<span class="signal12"></span><b></b><i></i><strong></strong><em>近看互动 ${glyph('arrow')}</em>`;
   node.onclick=()=>focusBug(+node.dataset.no);parent.appendChild(node)
  }
  const b=target.b,p=living12.current(b);
  node.hidden=false;
  if(node.dataset.no!==String(b.id)){
   node.dataset.no=b.id;node.querySelector('b').textContent=b.name;
   node.querySelector('i').textContent=b.quirk+' · '+habits12.describe(b).habit
  }
  const activity=node.querySelector('strong');
  if(activity.textContent!==p.title)activity.textContent=p.title
 }
 // A stimulus is confined to the terrarium and does not displace the animal.
 function overlay(c,p){
  if(!reduceMotion){
   c.save();c.lineCap='round';c.lineWidth=.87;
   for(let i=0;i<p.trail.length;i++){
    const q=p.trail[i],v=1-(p.age-q.t)/3.8;if(v<=0)continue;
    c.save();c.translate(q.x,q.y);c.rotate(q.a);c.globalAlpha=.29*v;
    for(const sign of [-1,1]){
     c.strokeStyle='#e1c490';c.beginPath();const dx=sign*p.d*(i%2?.175:.15);
     c.moveTo(dx,sign*1.1);c.lineTo(dx-sign*1.3,sign*1.1+1.9);c.stroke()
    }c.restore()
   }c.restore()
  }
 }
 function cue(c,p){
  const q=p.cue;if(!q||p.elapsed>=3.3)return;
  const t=reduceMotion?.68:p.elapsed,amp=clamp(Math.min(t/.25,(3.3-t)/.78),0,1);
  c.save();c.globalAlpha=amp;c.lineCap='round';
  if(q.type==='shade'){
   c.fillStyle='rgba(4,20,12,.24)';c.fillRect(0,0,400,212);
   const u=reduceMotion?0:Math.sin(t*2)*8;
   const shadow=c.createRadialGradient(p.x+u,p.y,26,p.x+u,p.y,154);
   shadow.addColorStop(0,'#0a160a66');shadow.addColorStop(1,'#09170900');c.fillStyle=shadow;c.fillRect(0,0,400,212);
   c.translate(0,u);c.fillStyle='#0818044f';
   for(let i=0;i<6;i++){c.beginPath();c.ellipse(31+i*47,-13+36*Math.sin(i),19,114,.74,0,Math.PI*2);c.fill()}
  }else if(q.type==='scent'){
   for(let i=0;i<21;i++){
    const f=(t*.52+i*.618)%1;
    c.fillStyle='rgba(255,220,133,'+(.92*Math.sin(f*Math.PI))+')';
    c.beginPath();c.arc(309-149*f,86-32*Math.sin(f*Math.PI)+Math.cos(i*8+f*8)*13,i%3*.45+.52,0,Math.PI*2);c.fill()
   }
  }else if(q.type==='air'){
   for(let i=0;i<6;i++){
    const x=((t*162+i*63)%530)-115,y=40+(i*53)%129;
    const g=c.createLinearGradient(x,y,x+98,y);g.addColorStop(0,'#defcf400');g.addColorStop(.65,'#dbfff29c');g.addColorStop(1,'#fcfbd900');
    c.strokeStyle=g;c.lineWidth=i%2?.96:.56;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+32,y-14,x+62,y+13,x+98,y-4);c.stroke()
   }
  }else if(q.type==='tap'&&t<1){
   c.strokeStyle='rgba(255,247,191,'+(1-t)+')';c.beginPath();c.arc(q.x,q.y,4+t*22,0,Math.PI*2);c.stroke()
  }
  c.restore()
 }
 return {ensure,near,mark,desk,respond,book,sync,overlay,cue}
})();