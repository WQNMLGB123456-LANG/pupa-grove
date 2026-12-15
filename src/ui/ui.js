const paths={gavel:"M5 7l6-5 7 8-6 5zM7 9l6-5m-3 9 6-5m-2 5 7 7M2 21h12M4 21v-3h8v3",deck:"M7 5h13v17H7zM4 18 2 3l13-2 .5 2M13 9l3 4-3 4-3-4z",restart:'M3 4v6h6M3.5 10A9 9 0 1 1 5 18',stocks:'M3 3v17h18M6 15l5-6 4 3 6-8m-6 0h6v6',camera:'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 beetle:'M7 2l1 3 2 1h4l2-1 1-3M7 10V8l2-2h6l2 2v2M6 12l2-2h8l2 2v5l-3 4-3 1-3-1-3-4zM12 10v12M6 12 3 10 2 7M6 15H3l-2 2M7 18l-3 2v2M18 12l3-2 1-3M18 15h3l2 2M17 18l3 2v2',
 home:'M3 6h18v14H3zM2 3h20M3 16l4-3 5 2 9-4M9 13V8m-2 2 2 2 3-3',
 gene:'M5 2c0 9 14 10 14 20M19 2C19 11 5 13 5 22M6 5h12M6 19h12M9 9h6m-6 6h6',
 leaf:'M21 3C12 6 2 3 4 15c1 6 10 6 14-1q3-4 3-11ZM3 22 15 10',
 shop:'M3 10V8l2-5h14l2 5v2q-2 4-6 0-3 4-6 0-4 4-6 0ZM5 13v8h14v-8M10 21v-6h4v6',
 trophy:'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v5m-5 1h10',
 book:'M5 5q0-2 3-2h11v18H8q-3 0-3-3ZM5 18q0-2 3-2h11M9 7h6m-6 4h4',
 coin:'M3 9l5-5h8l5 5v7l-5 5H8l-5-5ZM10 10h4v5h-4z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 moon:'M20 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 12ZM17 2v6m-3-3h6', down:'M6 9l6 6 6-6',play:'M6 4l12 8-12 8Z',
 menu:'M12 2l3 3 4 .1 1 4 2 3-2 3-1 4-4 .1-3 3-3-3-4-.1-1-4-2-3 2-3 1-4L9 5ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 close:'M5 5l14 14M5 19 19 5',zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M7 10h6m-3-3v6',
 ruler:'M3 16 16 3l5 5-13 13ZM7 12l3 3m0-6 2 2m1-5 3 3',
 edit:'M16 4l4 4M4 20l5-1L21 7l-4-4L5 15Z',right:'M9 6l6 6-6 6',left:'M15 6l-6 6 6 6',
 drop:'M12 2c-3 6-7 8-7 13a7 7 0 0 0 14 0c0-5-4-7-7-13ZM8 15q0 3 3 3',
 heart:'M12 21C-6 10 5-2 12 7c7-9 18 3 0 14Z',
 bowl:'M2 11h20q-1 10-10 10T2 11ZM5 10a7 6 0 0 1 14 0M12 4V2m0 3 4-3',
 heat:'M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0ZM12 17V8M18 6h3m-3 4h2',
 care:'M4 7h16M4 17h16M7 4v6m10 4v6',rack:'M3 3h18v7H3zM3 14h18v7H3zM10 6.5h4m-4 11h4',check:'M4 13l5 5L20 6',plus:'M12 4v16M4 12h16',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2'
};
const icon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
function button(text,onclickString,cls='',disabled=false){return `<button class="btn ${cls}" onclick="${esc(onclickString)}" ${disabled?'disabled':''}>${text}</button>`}
function iconbutton(key,label,act,cls='icon'){return `<button title="${label}" aria-label="${label}" class="${cls}" onclick="${act}">${icon(key)}</button>`}
function pic(b,size=80){return `<canvas style="width:${size}px;height:${size}px" width="196" height="196" data-snap="${encodeURIComponent(JSON.stringify([b.id,b.sp,b.stage,b.sex,b.variant,b.jaw,b.genes,b.talent,b.line]))}"></canvas>`}
function modal(title,html,wide=''){
 $('modal').classList.toggle('wide',wide==='wide');
 $('modalbody').innerHTML=`<div class="row between dhead"><h2 id="dtitle">${title}</h2>${iconbutton('close','关闭','closeBox()')}</div><div class="dbody">${html}</div>`;
 for(let el of $('modalbody').querySelectorAll('canvas[data-snap]')){
   const [id,sp,stage,sex,variant,jaw,genes,talent,line]=JSON.parse(decodeURIComponent(el.dataset.snap));
   const g=el.getContext('2d'),v={id,sp,stage,sex,variant,jaw,genes,talent,line};g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(adult(v)?bugHD(v):sprite(v),0,0,el.width,el.height)
 }
 if(!$('modal').open)$('modal').showModal();$('modalbody').scrollTop=0
}
function closeBox(){$('modal').close()}
$('modal').onclick=e=>{if(e.target===$('modal')){if($('rackNine')||$('spaceBuy11'))$('modalbody').querySelector('.dhead button').click();else closeBox()}};
$('modal').addEventListener('cancel',e=>{if($('rackNine')||$('spaceBuy11')){e.preventDefault();$('modalbody').querySelector('.dhead button').click()}});
let tim;
function toast(msg){clearTimeout(tim);$('toast').textContent=msg;$('toast').classList.add('show');tim=setTimeout(()=>$('toast').classList.remove('show'),3100)}
let filter=0;
function focusBug(id){if(!get(id))return;S.focus=id;space11.point(get(id));studio.near();effect('');filter=get(id).reserve9?3:0;closeBox();render();if(innerWidth<851)scrollTo({top:0,behavior:'smooth'})}
function cycleBug(n){focusBug(S.list[(S.list.indexOf(cur())+S.list.length+n)%S.list.length]?.id)}
function meter(key,desc,num,color,text,warn,bounds){
 return `<div class="reading"><label>${icon(key)}${desc}</label><div class="rail"><div style="width:${clamp(num)}%;background:${warn?'#d18749':color}"></div>${bounds?`<i style="left:${bounds[0]}%;right:${100-bounds[1]}%"></i>`:''}</div><strong class="${warn?'warn':''}">${text}</strong></div>`
}
$('logo').innerHTML=fernEmblem()+'<b>甲虫物语</b><small>林间杯</small>';
$('nav').innerHTML=[['home','饲育室','studio.home()'],['gene','繁育','breeding()'],['leaf','野采','wildTrip()'],['shop','虫铺','storeFront()'],['stocks','股票','stocks()'],['trophy','相扑','arena()'],['deck','卡册','specimenDeck.open()'],['book','手记','journal()']].map(([k,n,f],i)=>`<button id="nav-${k}" class="${!i?'on':''}" onclick="${f}">${icon(k)}${n}</button>`).join('');
function render(){
 save();seasonStrip();marketTicker();let b=cur();
 $('tools').innerHTML=`<div class="row coin" title="虫币">${icon('coin')}${S.cash.toLocaleString('zh-CN')}</div><div class="row time">${icon(light()?'sun':'moon')}<span>第 ${day()} 天</span><b>${clock()}</b></div><div class="next"><button onclick="advance(1)">${light()?'到傍晚':'到明早'}</button>${iconbutton('down','推进时间','timeBox()','')}</div>${iconbutton('menu','设置与玩法','settings()')}`;
 $('scene').classList.toggle('hide',!b);
 if(b){
 const sp=spec(b),[act,desc]=action(b),ready=b.stage==='ready',wetText=wet(b)<0?'偏干':wet(b)>0?'过湿':'',age=adult(b)?b.age:round(b.prog);
 $('viewtop').innerHTML=`<div class="pill"><b>NO. ${pad(b.id)}${b.reserve9?' · 备用架':''}</b>${adult(b)?sp.box:grub(b)||b.stage==='egg'?'地下观察窗':'蛹室观察窗'}</div><div class="row">${iconbutton('camera','保存观察照','takePhoto()','glass')}${iconbutton('left','上一只','cycleBug(-1)','glass')}${iconbutton('right','下一只','cycleBug(1)','glass')}</div>`;
 $('viewbottom').innerHTML=`<div id="doing" class="status">${act}</div><div class="row">${adult(b)||grub(b)?`<button class="glass" onclick="measure()">${icon('ruler')}${adult(b)?'比大小':'称重'}</button>`:''}<button class="glass" onclick="${adult(b)?'inspect()':'broodFilm.open('+b.id+')'}">${icon('zoom')}近看</button></div>`;
 const feed=adult(b)?(spec(b).food==='虫食'?'添虫食':spec(b).food==='叶食'?'添鲜叶':'换果冻'):spec(b).food==='虫食'?'添虫食':'补食材';
 $('info').innerHTML=`<div><div class="row between"><div class="tagline">${label(b)}　·　${adult(b)?`羽化 ${age} 天`:ready?'等待破壳':`本阶段 ${age} 天`}</div><button class="smallbtn" onclick="profile(${b.id})">个体档案 ${icon('right')}</button></div>
 <div class="name"><h1>${sp.name}</h1><strong class="${b.sex==='F'?'f':''}">${sex(b)}</strong><button title="改名" class="edit" onclick="renameBox()">${esc(b.name)} ${icon('edit')}</button></div><i class="latin">${sp.latin}</i></div>${titleTrait(b)}
 <div class="facts"><div><small>${adult(b)?'体长':grub(b)?'上次称重':'阶段'}</small><b>${adult(b)?b.mm+' mm':grub(b)?b.measured.length?b.measured.at(-1)[1]+' g':'未称重':label(b)}</b></div>
 <div><small>${adult(b)?'性情':'基质'}</small><b>${adult(b)?b.quirk:sp.sub}</b></div><div><small>箱温</small><b class="${heat(b)?'warn':''}">${temp(b)} °C</b></div></div>
 <div class="readings">
 ${canEat(b)?meter('bowl',foodName(b),b.food,'#cda74f',(b.food===0?'缺食 ':b.food<23?'将尽 ':'')+b.food+'%',b.food<23):meter('clock','发育',ready?100:b.prog/dur[ticks(b)]*100,'#cca05c',ready?'待羽化':Math.round(b.prog/dur[ticks(b)]*100)+'%')}
 ${meter('drop','湿度',b.hum,'#649d9a',wetText+' '+b.hum+'%',wet(b),moistureBand(b))}
 ${meter('heart','活力',b.energy,'#749960',b.energy+'%',b.energy<55)}
 </div>${heritage.meter(b,true)}<div class="observe" id="observation">${!ready&&(wet(b)||heat(b))&&care(b)!=='待喂食'&&b.stage!=='adult'?`箱内${wetText|| (heat(b)>0?'偏热':'偏冷')}，先调整环境，别直接碰它。`:desc}</div>
 <div class="actions">${ready?button('守候羽化','broodFilm.emerge()','au'):canEat(b)?button(icon('bowl')+feed,`careFor('feed')`,'main',b.food>=96):button(icon('zoom')+'观察','inspect()','main')}${button(icon('drop')+'喷雾',`careFor('mist')`,'',b.hum>=sp.wet[1]-2)}${button(icon('care')+'环境','environment()')}</div>`;
 }else{$('viewtop').innerHTML=$('viewbottom').innerHTML='';$('info').innerHTML='<h2>饲育架空了</h2><p>去野外看看，或从虫铺接回一只幼虫。</p>'+button('出门野采','wildTrip()','main')+button('逛虫铺','storeFront()')}
 renderRack();studio.mount();observation12.near(studio.room()?null:b);$('lifeAlert8').innerHTML=heritage.banner();
 $('foot').innerHTML=`${icon('book')}<span>${!S.time&&S.events.length===7?'点虫体近看，点食碟投喂。试着轻点树皮，看看不同性情的虫怎么回应。':esc(S.events[0]?.name)+'　'+esc(S.events[0]?.msg)}</span><button onclick="journal()" class="end">${icon('clock')} ${reservoir11.status()}</button>`
}
function renderRack(){
 const pending=S.list.filter(b=>care(b)||heritage.openNow(b)),main=space11.order().filter(b=>!b.reserve9),spare=S.list.filter(b=>b.reserve9);
 space11.nav(main.length);
 $('racktop').innerHTML=`<div class="row"><h2 class="row">${icon('rack')}饲育架</h2><span class="count">${main.length} / ${S.cap}</span><button class="${filter===3?'chosen':''}" onclick="filter=filter===3?0:3;renderRack()">备用架 ${spare.length} / 8</button></div><div class="row">${[space11.rooms()>1?'本室':'主架','需留意 '+pending.length,'幼体与蛹'].map((s,i)=>`<button class="${filter===i?'chosen':''}" onclick="space11.resetPage();filter=${i};renderRack()">${s}</button>`).join('')}<button class="allcare" onclick="daily()">${icon('check')}巡箱</button></div>`;
 const list=space11.page(filter===1?pending:filter===2?main.filter(b=>!adult(b)):filter===3?spare:main);
 $('rack').innerHTML=list.map(v=>`<button class="slot ${S.focus===v.id?'chosen':''}" onclick="focusBug(${v.id})"><div class="thumb"><canvas id="thumb${v.id}"></canvas><div class="slotbar"><code>${v.reserve9?'备 · ':''}${pad(v.id)}${v.star?' ★':''}${v.crowns?' ★':''}</code>${heritage.openNow(v)?'<span class="badge urgent">可爆种</span>':care(v)?`<span class="badge ${v.stage==='ready'?'':'urgent'}">${care(v)}</span>`:''}</div></div><div class="slottxt"><b>${spec(v).name} ${sex(v)}</b><div><em>${esc(v.name)}</em><span>${adult(v)?v.mm+' mm':label(v)}</span></div></div></button>`).join('')||'<p style="grid-column:1/-1;color:#b2c7b7;padding:16px 0">这里暂时是空的。</p>';
 for(let v of list)showThumb($('thumb'+v.id),v)
}
$('scene').onpointermove=e=>{ptr=e.offsetX/$('scene').clientWidth*2-1};
$('scene').onpointerleave=()=>ptr=0;
$('scene').onclick=e=>{
 const b=cur();if(!b)return;
 let c=e.target,r=Math.max(c.clientWidth/400,c.clientHeight/212),x=(e.offsetX-c.clientWidth/2)/r+200,y=(e.offsetY-c.clientHeight/2)/r+106;
 const p=pose(b,seconds());
 if(adult(b)&&Math.hypot(x-308,y-92)<25)careFor('feed');
 else if(!adult(b))broodFilm.open(b.id);else if(Math.hypot(x-p.x,y-p.y)<.395*p.d)vivarium14.open(b.id,true);
 else observation12.respond('tap',{x,y})
};
document.addEventListener('keydown',e=>{if($('modal').open)return;if(e.key==='ArrowRight')cycleBug(1);if(e.key==='ArrowLeft')cycleBug(-1)});
