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
  if(!wide){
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
  last=0;const head=$('head7');
  head.innerHTML=`<div class="room-title7">${wing.bar()}<b>${icon(light()?'sun':'moon')}${v.label}</b><span>${rearrange?(selected?'点另一箱交换位置':'选择第一只甲虫'):wing.zone()?(pad(page+1)+' · '+pad(n)):('第 '+(Math.floor(page/2)+1)+' 室 · '+(page%2?'下架':'上架'))}</span></div>
  <div class="room-tools7">${n>1?iconbutton('left','上一架','studio.turn(-1)','glass')+iconbutton('right','下一架','studio.turn(1)','glass'):''}${S.list.some(adult)?`<button class="glass micro8" onclick="handLens.open(${b?.id||0})">${icon('zoom')}微距</button>`:''}<button class="glass" onclick="studio.lightSwitch()">${icon('sun')}${o.light?'关灯':'开灯'}</button>
  ${wing.zone()===0?`<button class="glass" onclick="studio.swap()">${rearrange?'完成':'摆放'}</button>`:'<button class="glass" onclick="wing.visit(0)">总览</button>'}<button class="glass" title="点画面或按 Esc 退出" onclick="studio.exhibit()">${showroom?'退出观赏':'纯观赏'}</button></div>`;
  const glass=$('glass7');glass.innerHTML=slots.map(({b:a,x,y,w,h})=>`<button aria-label="${esc(a.name)} · ${label(a)} · 进入近看" class="hit7" data-no="${a.id}" style="left:${x/17.74}%;top:${y/8.87}%;width:${w/17.74}%;height:${h/8.87}%"></button>`).join('')+(typeof workshop!=='undefined'?workshop.visitorButton():'');
  for(const z of glass.querySelectorAll('.hit7')){
   z.onclick=()=>choose(+z.dataset.no);z.onpointerenter=z.onfocus=()=>{hover=+z.dataset.no;last=0};z.onpointerleave=z.onblur=()=>{hover=0;last=0}
  }
  if(showroom)el.onclick=e=>{if(e.target===$('roomCanvas')||e.target===el)exhibit()};else el.onclick=null;
  const ready=b?.stage==='ready'?b:S.list.find(q=>q.stage==='ready'),young=b&&!adult(b)&&b.stage!=='ready'?b:S.list.find(q=>!adult(q)&&q.stage!=='ready')||ready||b;
  box.innerHTML=`<div class="room-brief7"><button class="info7" onclick="journal()">${icon('book')}<span>${esc(warning||S.events[0]?.msg||v.note)}</span></button>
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
  observation12.desk(slots,hover,showroom||rearrange||wing.zone()===6);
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
