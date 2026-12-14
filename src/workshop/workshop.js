const workshop=(()=>{
 const gear=[
 ['定量投喂器','bowl',120,'余量不足一半时自动补满，关闭基础巡箱后仍生效。'],
 ['自动喷雾器','drop',145,'靠近湿度下限时提前调湿，过湿时自动通风。'],
 ['恒温饲育柜','heat',420,'自动将各箱温度限制在各自舒适区，能抵御热浪。'],
 ['智能称重台','ruler',210,'每天自动记录幼虫体重，手动换瓶依旧可用。'],
 ['夜视相机','camera',185,'记下每晚一只甲虫的行为，夜间寻虫的光圈更宽。'],
 ['孵化监测器','clock',135,'自动在孵化时停下，优先对准刚出生的个体。'],
 ['微距补光灯','sun',180,'把手电光圈扩大 35%，个体近看自动提亮。'],
 ['智能巡检仪','care',260,'汇总饲育预警、即将羽化和剩余寿命，提前报告待换瓶个体。']
 ];
 const o=()=>S.studio7,kit=i=>!!o()?.kit?.includes(i);
 let found=false,duel=null,trail=null;
 function reset(){found=false;duel=trail=null}
 function tabs(i=0){return `<div class="bar wkTabs">${['设备','幼虫市集','收藏委托','巡房记录'].map((s,j)=>button(s,'workshop.open('+j+')',j===i?'main':'')).join('')}<b>${S.cash} 虫币</b></div>`}
 function open(i=0){
  if(i===1||i===2)return groveMarket.open(i);
  if(i===3){
   let list=S.list.filter(b=>care(b)||grub(b)&&b.food<45||adult(b)&&heritage.left(b)<=4);
   modal('饲育工坊',tabs(3)+
   `<div class="bar">${button('全室巡箱','daily()')}${button('时间设置','chronos.options()')}${o().special?button('检查异常','workshop.seek()','au'):''}</div>
   ${kit(7)?`<h3>巡检报告　·　${list.length} 项</h3>${list.map(b=>`<button class="item" onclick="focusBug(${b.id})">${pic(b,55)}<span class="grow">${esc(b.name)}　${care(b)||label(b)}</span>${grub(b)&&b.food<45?'可换瓶':adult(b)?'成虫期余 '+heritage.left(b)+' 天':b.stage==='pupa'?'预计 '+Math.ceil(4-b.prog)+' 天后羽化':label(b)}</button>`).join('')}`:'<small>安装智能巡检仪可获得详细报告。</small>'}
   <h3>饲育室见闻</h3>${entries(S.events.filter(e=>/夜视|窗边|孵化|意外|越狱|入夜|菌瓶|天气|照明|领回|蘑菇|蛹|温度|补食|活动|食痕/.test(e.msg)).slice(0,25))}`,'wide');return
  }
  modal('饲育工坊',tabs()+`<div class="wkBanner"><div><h3>主架 ${S.cap-space()} / ${S.cap}　·　备用架 ${S.list.filter(b=>b.reserve9).length} / 8　·　${o().kit.length} 件设备</h3><p>设备永久生效，亲自管理的箱子除外。已有设备在关闭基础巡箱后也能独立工作。</p></div>${button('扩建饲育房','workshop.expand()','main')}</div>
  <div class="wkGear">${gear.map(([n,k,c,desc],j)=>`<article><div class="row"><i>${icon(k)}</i><b>${n}</b></div><p>${desc}</p>${kit(j)?'<strong>✓ 已安装</strong>':button(c+' 虫币 · 安装','workshop.buy('+j+')','main',!funds(c))}</article>`).join('')}</div>
  <div class="bar">${button('巡箱策略','chronos.options()')}${button('去虫铺','storeFront()')}${o().special?button('检查异常','workshop.seek()','au'):''}</div>`,'wide')
 }
 function expand(){space11.open("workshop")}
 function buy(j){
  if(!gear[j]||kit(j)||!funds(gear[j][2]))return;
  S.cash-=gear[j][2];o().kit.push(j);log(null,'安装了'+gear[j][0]+'。');render();open()
 }
 function evening(){
  const a=o(),ad=S.list.filter(adult),y=S.list.filter(grub),camera=kit(4);
  if(ad.length&&(camera||day()%3===0)){
   const b=pick(ad);
   log(b,(camera?'夜视相机 · ':'入夜 · ')+(b.talent==='强颚'?'它推开一块木屑，沿着边缘来回活动。':b.quirk==='贪吃'?'它守着食碟，迟迟不肯离开。':b.quirk==='谨慎'?'它等到灯光暗下，才探出触角。':'它爬上枝头，伸开触角探查空气。'))
  }
  if(a.special&&a.wonNight!==a.night&&day()-a.night>1){log(null,'夜间的小插曲已经过去，所有饲育箱都安稳无恙。');a.special=0;reset()}
  if(a.special||day()<3||day()-a.night<2)return;
  let j=day()===3?1:pick([1,1,2,3,3,4]);
  const kids=S.list.filter(b=>!b.legacy8&&b.parents.length===2&&b.parents.every(id=>get(id)||S.archive.some(q=>q.id===id)));
  if(j===2&&!ad.length||j===3&&!y.length||j===4&&!kids.length)j=1;
  a.special=j;a.night=day();a.picked=j===2?pick(ad).id:j===3?pick(y).id:j===4?pick(kids).id:0;
  a.shift=pick(['day','night']);reset();
  log(null,['','窗边有影子在晃，点全景里的手电筒寻找夜访者。','有个箱盖松了，越狱的甲虫好像爬上书架了。','一只菌瓶长出了小蘑菇。','旧产房出现意外的活动痕迹。'][j])
 }
 const hints=['','窗边夜访','越狱追踪','菌瓶长菇','意外孵化'];
 function visitorButton(){return o()?.special?`<button class="wkSpot" onclick="workshop.seek()">${icon('zoom')}${hints[o().special]}</button>`:''}
 function draw(c,t){
  if(!o()?.special)return;
  c.save();c.strokeStyle='#ffdf8a';c.lineWidth=2;
  for(let j=0;j<2;j++){const u=(t*.55+j*.5)%1;c.globalAlpha=1-u;c.beginPath();c.arc(205,577,15+u*65,0,Math.PI*2);c.stroke()}
  c.restore()
 }
 function specimen(){
  const a=o(),n=a.night;if(trail?.n===n)return trail.b;
  const s=['rose','gold','saw','rain','bright','miyama','granti','miyama','jewel','frog','rosalia'][(n*7+2)%11];
  const b={...example(s,n%2?'M':'F'),id:8000+n,name:'灯影',variant:n%7,jaw:4+n%6,age:2,energy:94,quirk:'好奇',line:LINES[n%6],talent:traits[n%traits.length],gen:0,genes:{...basic(),h:(n===3?'B':fantasyHues[n%8])+'N',p:['VN','SN','DN'][n%3],g:'Gg',y:n%3?'Yy':'yy'},mark:'',wins:0,loss:0,weight:0,careN:0,slow:0};b.mm=sizeOf(b);trail={n,b};return b
 }
 function seek(){
  if(!o()?.special)return open(3);
  const a=o(),j=a.special,v=get(a.picked);
  if(j!==1&&(!v||j===3&&!grub(v))){a.special=0;render();return open(3)}
  if(j===3||j===4){
   modal(hints[j],`<div class="item">${pic(v,95)}<div><b>${esc(v.name)}　·　${spec(v).name}</b><p>${j===3?'瓶壁边上冒出一簇浅黄色小菇，清理后可以补回一部分食材。':'清理旧产房时发现了一只同窝幼虫。可将它安置在新瓶中。'}</p></div></div><div class="bar">${button('暂时保留','closeBox()')}${j===4&&!space()?button('整理腾位','rackOffice.open("night")','main')+button('扩建','space11.open("night")'):button(j===3?'清理菌瓶':'安置幼虫','workshop.resolve()','main')}</div>`);return
  }
  const b=j===1?specimen():v;
  if(found||j===1&&a.wonNight===a.night)return meet();
  const anchors=j===1?[[.291,.089],[.57,.101],[.764,.099],[.378,.533],[.663,.525]]:[[.136,.333],[.568,.897],[.843,.827],[.246,.628]];
  const [x,y]=anchors[(a.night+(a.shift==='night'?2:0))%anchors.length];
  modal(hints[j]+' · 夜间巡房',`<div class="wkNight"><canvas width="1440" height="720" id="wkHunt" tabindex="0" aria-label="手电寻找甲虫"></canvas></div><div class="bar"><b>${j===1?'窗沿传来轻轻的叩击声':'书架和桌面的缝隙里有动静'}</b>　滑动手电，点中甲虫。${button('看提示','document.getElementById("wkHunt").showTip()')}</div><small>白天也可查看昨夜的现场。暂时离开不会损失甲虫。</small>`,'wide');
  const cv=$('wkHunt'),c=cv.getContext('2d'),bg=null,im=new Image();im.src=studio.image();
  let px=720,py=360,tip=false;
  cv.showTip=()=>{tip=true};
  const move=e=>{let r=cv.getBoundingClientRect();px=(e.clientX-r.x)/r.width*1440;py=(e.clientY-r.y)/r.height*720};
  cv.onpointermove=move;cv.onpointerdown=e=>{move(e);if(Math.hypot(px-x*1440,py-y*720)<63){found=true;meet()}};
  cv.onkeydown=e=>{const d={ArrowUp:[0,-36],ArrowDown:[0,36],ArrowLeft:[-36,0],ArrowRight:[36,0]}[e.key];if(d){e.preventDefault();px=clamp(px+d[0],0,1440);py=clamp(py+d[1],0,720)}else if(e.key==='Enter'&&Math.hypot(px-x*1440,py-y*720)<63){found=true;meet()}};
  function frame(ms){
   if(!cv.isConnected||!$('modal').open)return;
   if(bg||im.naturalWidth)c.drawImage(im,0,0,1440,720);
   drawBug(c,b,x*1440,y*720,108,.7,ms/1000,false,1);
   const r=(kit(4)?239:160)*(kit(6)?1.35:1),g=c.createRadialGradient(px,py,r*.35,px,py,r);
   g.addColorStop(0,'#ffdc7433');g.addColorStop(.6,'#06152887');g.addColorStop(1,'#021124ed');c.fillStyle=g;c.fillRect(0,0,1440,720);
   if(tip){c.strokeStyle='#f7d898';c.lineWidth=3;c.beginPath();c.arc(x*1440,y*720,98+6*Math.sin(ms/260),0,Math.PI*2);c.stroke()}
   requestAnimationFrame(frame)
  }frame(0)
 }
 function meet(){
  if((!found&&o().wonNight!==o().night)||!o().special)return;
  if(o().special===2){let b=get(o().picked);modal('在这里！',`<div class="item">${b?pic(b,112):''}${esc(b?.name)} 藏在暗处。盖好箱盖，领它回家。</div>${button('送回饲育箱','workshop.resolve()','main')}`);return}
  const b=specimen(),can=o().wonNight===o().night&&o().night>0;
  modal('灯下奇遇 · '+spec(b).name,`<div class="item">${pic(b,122)}<div><h3>${morph(b)}</h3><p>${b.mm} mm　${b.talent} · ${spec(b).skill}</p><small>${can?'已赢得相扑，可以收服。':'这只特别色夜访者只跟战胜它的饲育家走。挑战不消耗活力，不占野采次数。'}</small></div></div>
  ${can?(space()?button('带回饲育室','workshop.resolve()','main'):button('整理腾位','rackOffice.open("night")','main')+button('扩建','space11.open("night")')):S.list.filter(adult).map(v=>`<div class="item">${pic(v,56)}<div class="grow"><b>${esc(v.name)}</b>${v.mm} mm · ${v.talent}</div>${button('挑战',`workshop.fight(${v.id})`,'main')}</div>`).join('')||'暂时没有可出战的成虫。'}`)
 }
 function fight(id){
  if(!found||o().special!==1||!adult(get(id)))return;
  const b=specimen(),key=duel={b,won:false};
  duelRing.hunt(id,{b,venue:o().night%6,finish(won){if(key!==duel)return '相遇已结束';key.won=won;if(won){o().wonNight=o().night;save()}return won?'它收起了架势，可以带回饲育室了。':'它在灯边等你，可以重试。'},actions(won){return button('查看夜访者','workshop.seek()')+(won?(space()?button('收服','workshop.resolve()','main'):button('整理腾位','rackOffice.open("night")','main')+button('扩建','space11.open("night")')):button('再战','workshop.fight('+id+')','main'))}})
 }
 function resolve(){
  const a=o(),j=a.special,v=get(a.picked);if(!j||!$('modal').open)return;let b=v;
  if(j===1){
   if(a.wonNight!==a.night||!a.night||!space())return;
   const {sp,sex,mm,variant,jaw,genes,line,talent,age,quirk}=specimen();a.wonNight=0;
   b=keep(make(sp,'adult',{sex,mm,variant,jaw,genes,line,talent,age,quirk,origin:'夜访',source:'巡房 · 夜访相扑',fromTrait:'灯下收服'}),'战胜窗边的特别色访客，迎它入住。')
  }else if(!v)return;
  else if(j===2){if(!found)return;b.energy=clamp(b.energy+8);log(b,'从书架旁领回，重新固定箱盖。')}
  else if(j===3){if(!grub(b)){a.special=0;closeBox();render();return}b.food=clamp(b.food+24);log(b,'清理菌瓶里的小蘑菇，补充了食材。')}
  else if(j===4){
   if(!space())return;
   const pp=v.parents.map(id=>get(id)||S.archive.find(x=>x.id===id));
   if(pp.length!==2||!pp.every(Boolean)){a.special=0;closeBox();render();toast('亲本档案已失效，本次未接回幼虫。');return}
   b=baby(...pp);b.stage='L1';b.born=v.born;b.source='旧产房 · '+v.source;b.weight=.12;keep(b,'意外孵化，从旧产房中接回。')
  }
  a.special=0;reset();focusBug(b.id);if(j===1||j===4)specimenDeck.open(b.id)
 }
 return {open,tabs,expand,buy,evening,visitorButton,draw,reset,seek,fight,resolve,kit}
})();
