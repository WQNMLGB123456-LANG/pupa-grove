const chronos=(()=>{
 const rates=[0,60,20,5],titles=['暂停','悠闲','正常','快速'],modes=['孵化','化蛹','等待羽化','持续不适','重点个体增重','股票大幅波动','夜间访客'];
 let outing=0,frac=0,last=0,prev=0,lastActive=Date.now(),suspended=0,note='',noteFor=0,active=false;
 const state=()=>S.studio7;
 function sanitize(s){
  heritage.migrate(s);
  cup10.setup(s.league);
  hatch10.sanitize(s);
  if(typeof groveMarket!=='undefined')groveMarket.sanitize(s);
  auction10.sanitize(s);
  const o=s.studio7&&typeof s.studio7==='object'?s.studio7:{};
  s.studio7={speed:[0,1,2,3].includes(o.speed)?o.speed:2,auto:o.auto!==false,travel:o.travel!==false,offline:o.offline===true,limit:[1,3,7].includes(o.limit)?o.limit:3,wonNight:o.special===1&&o.night===o.wonNight?o.night:0,kit:Array.isArray(o.kit)?[...new Set(o.kit.filter(n=>Number.isInteger(n)&&n>=0&&n<=7))]:[],pause:modes.map((x,i)=>typeof o.pause?.[i]==='boolean'?o.pause[i]:[false,false,true,true,false,false,false][i]),stamp:Number(o.stamp)||Date.now(),shift:o.shift==='night'?'night':'day',layout:(Array.isArray(o.layout)?o.layout:[]).filter(i=>Number.isSafeInteger(i)&&i>0),room11:Number.isSafeInteger(o.room11)?clamp(o.room11,0,Math.ceil(s.cap/16)-1):0,night:Math.floor(Number(o.night))||0,trade:Math.floor(Number(o.trade))||0,order:Math.max(0,Math.floor(Number(o.order))||0),since:Math.floor(Number(o.since))||0,picked:Number(o.picked)||0,special:[0,1,2,3,4].includes(o.special)?o.special:0,light:o.light!==false};
  const w=s.studio7;
  const liveIds=new Set(s.list.map(b=>b.id));w.layout=[...new Set(w.layout)].filter(id=>liveIds.has(id));if(!Number.isSafeInteger(w.night)||w.night<1||w.night>1+Math.floor((s.time+1)/2)){w.night=0;w.special=0;w.wonNight=0}
  for(const b of [...s.list,...s.archive]){
   const hist=b.history7||{};b.history7=Object.fromEntries(life.filter(k=>Number.isSafeInteger(hist[k])&&hist[k]>=0&&hist[k]<=s.time).map(k=>[k,hist[k]]));
   if(!Object.keys(b.history7).length)b.history7={};
   if(b.gen>0&&b.origin==='自育')b.history7.egg=Math.max(0,b.born);
   b.star=!!b.star;b.manual7=!!b.manual7;b.pin7=Number.isFinite(b.pin7)?b.pin7:null;
   habits12.ensure(b);memories12.ensure(b,s);keepsake19.sanitize(b,s);observation12.ensure(b,s);bond13.ensure(b,s);pedigree13.ensure(b,s);ecology13.ensure(b,s);
  }
 }
 function init(cold){
  sanitize(S);studio.reset();if(typeof workshop!=='undefined')workshop.reset();
  outing=frac=last=prev=suspended=0;lastActive=Date.now();active=false;note='';noteFor=0;
  if(!lifePause()&&cold&&state().offline&&state().speed)away(Date.now()-state().stamp);
  state().stamp=Date.now()
 }
 function before(){
  const o=state();if(!o)return;
  for(const b of S.list){
   if(b.cool7&&day()%7!==0){b.climate=0;delete b.cool7}if(b.stage==='ready'||b.manual7)continue;
   if(canEat(b)&&b.food<(o.kit.includes(0)?50:24)&&(o.auto||o.kit.includes(0)))b.food=100;
   if((o.auto||o.kit.includes(1))&&(b.hum<moistureBand(b)[0]+(o.kit.includes(1)?8:4)||wet(b)>0))b.hum=Math.round((moistureBand(b)[0]+spec(b).wet[1])/2);
  }
 }
 function after(list){
  if(!state())return;const o=state();
  if(!light()&&typeof workshop!=='undefined')workshop.evening();
  if(o.kit.includes(3))for(const b of S.list.filter(x=>grub(x)&&!x.manual7)){
   if(!b.measured.length||S.time-b.measured.at(-1)[0]>=2)b.measured.push([S.time,round(b.weight*10)/10])
  }
  if(S.time%4===1)for(const b of S.list.filter(b=>grub(b)&&b.star&&b.weight>spec(b).weight*.8&&!b.grown7)){b.grown7=true;log(b,'重点观察的幼虫体重突破本种参考值的八成。');if(o.pause[4]&&active)list.push(b)}
 }
 function stop(msg,id=0){state().speed=0;if(id||msg!==note)noteFor=id;note=msg;frac=0;save()}
 function currentNote(){
  if(!noteFor)return note;
  const b=get(Math.abs(noteFor));
  return b&&(noteFor>0?heritage.openNow(b):heritage.left(b)<=.5)?note:''
 }
 function manual(){note='';noteFor=0;frac=0}
 function lifePause(){
  const fresh=heritage.checkpoint(),last=heritage.due();
  if(last.length)stop(last[0].name+' 只余最后半天，手动推进时可确认告别。',-last[0].id);
  else if(fresh)stop(cur().name+' 进入暮年，可以选择爆种繁育。',cur().id);
  return fresh||!!last.length
 }
 function step(jump=false,offline=false){
  const o=state();
  if(lifePause())return true
  const old={...S.price},v=o.night;active=true;let ev;
  try{ev=stepHalf()}finally{active=false}
  const paused=lifePause();
  if(eventDue()==='heat'&&(!S.list.some(b=>heat(b)>0&&b.stage!=='ready'))){S.league.eventDay=day();log(null,'热浪来临，当前各箱温度稳定。')}
  
  if(eventDue()==='heat'&&!jump&&o.auto){for(const b of S.list)if(heat(b)>0&&!b.manual7&&!heat({...b,climate:-3})){b.climate=-3;b.cool7=true}
   if(!S.list.some(b=>heat(b)>0)){S.league.eventDay=day();log(null,'自动巡箱把过热的饲育箱移到阴凉处。')}
  }
  if(eventDue()==='heat'&&!offline&&!jump&&!o.pause[3]){S.league.eventDay=day();log(null,'今日热浪，请留意箱温。')}
  if(eventDue()){
   const kind=eventDue();if(offline){stop(kind==='heat'?'热浪来临，留意箱温。':'赛季已结束，请结算。');return true}
   if(kind==='end'||jump){stop(kind==='end'?'赛季更替':'热浪来临');render();leagueEvent(kind);return true}
   S.league.eventDay=day();log(null,'热浪来临，请检查过热的箱子。')
  }
  if(paused)return true;
  const mark=ev.find(b=>jump||b.stage==='ready'&&o.pause[2]||b.risk>=2&&o.pause[3]||b.stage==='pupa'&&o.pause[1]||b.stage==='L1'&&(o.pause[0]||o.kit.includes(5)&&!b.manual7)||b.grown7&&o.pause[4]);
  let msg='';
  if(mark){msg=mark.name+' · '+(mark.risk>=2?care(mark):mark.stage==='ready'?'已到羽化时刻':label(mark));S.focus=mark.id;if(wing.zone()!==0&&!wing.sort([mark]).length)wing.set(0);studio.follow(mark)}
  else if(o.pause[5]&&Object.keys(old).some(k=>Math.abs(S.price[k]-old[k])>=6))msg='有物种股变动达到 6 点';
  else if(o.pause[6]&&o.special===1&&o.night!==v)msg='窗边出现了夜访甲虫';
  if(msg)stop(msg);
  if(!offline&&!jump&&ev.length&&!msg)toast(ev.map(b=>b.name+' · '+label(b)).join('　'));
  return !!msg
 }
 function away(ms){
  const o=state();if(!o?.offline||!o.speed||ms<500*rates[o.speed]||pupaField.holding())return;
  let n=Math.min(2*o.limit,Math.floor(ms/(500*rates[o.speed]))),start=S.time;
  while(n-->0&&!step(false,true)){}
  log(null,'离线巡箱已推进 '+(S.time-start)/2+' 天。'+note);
  if(!note)note='离线巡箱已推进 '+(S.time-start)/2+' 天'
 }
 function speed(i){
  if(i&&pupaField.holding()){toast('有一只稀有甲虫正在等待。请回野采选择收服或放归。');wildTrip();return}
  if(eventDue()==='end'&&i){leagueEvent('end');return}
  if(i&&lifePause()){render();toast(note);return}
  note='';state().speed=i;last=performance.now();lastActive=Date.now();render();
 }
 function jump(){
  if(pupaField.holding()){wildTrip();return}
  if(eventDue()==='end'){leagueEvent('end');return}
  note='';frac=0;const start=S.time;
  for(let i=0;i<14;i++)if(step(true))break;
  const n=(S.time-start)/2;stop(note||'已快进 '+n+' 天');render();toast(note)
 }
 function pulse(){
  const ts=performance.now(),dt=last?Math.min(600,ts-last):0;last=ts;
  if(!S||!state()||document.hidden)return;
  if(state().speed&&!$('modal').open&&pupaField.holding()){outing=0;stop("野采遇到稀有个体，回到野采可继续收服");render();return}
  if($('modal').open){
   if(state().travel&&state().speed&&$('modalbody').querySelector('.fd-ui,.duelList,.duelWrap,.duelDrill,.stocks,#groveDesk'))outing=Math.min(6,outing+dt/(rates[state().speed]*500));
   return
  }
  if(outing>0){
   if(state().speed&&state().travel){
    frac+=outing;const before=S.time;
    while(frac>=1&&state().speed){frac-=1;step()}
    prev=S.time;if(S.time>before||!state().speed){if(!note)toast('出门期间，饲育室已推进 '+(S.time-before)/2+' 天。');render()}
   }
   outing=0
  }
  if(prev!==S.time){frac=0;prev=S.time}
  const o=state();
  if(o.speed&&!o.offline&&Date.now()-lastActive>240000&&!studio.display()){stop('暂离保护已开启');render();return}
  if(o.speed)frac+=dt/(rates[o.speed]*500);
  if(frac>=1){frac-=1;step();prev=S.time;o.stamp=Date.now();render()}
  const el=$('pace7');if(el)el.style.width=(100*frac)+'%';
  const clockEl=document.querySelector('.tools .time b');if(clockEl){
   let m=Math.floor((light()?420:1140)+frac*720)%1440;clockEl.textContent=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
  }
 }
 function rail(){
  const o=state();
  $('rail7').innerHTML=`<div class="viewset7"><button class="${studio.room()?'active':''}" onclick="studio.home()">${icon('home')}全景</button><button class="${studio.room()?'':'active'}" onclick="focusBug(S.focus)" ${cur()?'':'disabled'}>${icon('zoom')}近看</button></div>
  <div class="speed7">${titles.map((t,i)=>`<button id="rate7${i}" class="${i===o.speed?'active':''}" title="${t}${i?' · '+rates[i]+' 秒一天':''}" onclick="chronos.speed(${i})">${i?'▸'.repeat(i):'Ⅱ'} <span>${t}</span></button>`).join('')}<button class="skip7" onclick="chronos.jump()" title="前往下一个成长节点，最多七天">快进 ›|</button><div><i id="pace7"></i></div></div>
  <button id="auto7" onclick="chronos.options()">${icon('care')}${o.auto?'自动巡箱':'巡箱设置'}</button><button onclick="workshop.open()">${icon('rack')}设备与委托</button><button id="manage9" title="整理饲育架 · 收起、出售、放归或转交" class="${space()?'':'full9'}" onclick="rackOffice.open()">${icon('rack')}整理 <b>${space()?'空 '+space():'已满'}</b></button><button class="gild7" onclick="specimenDeck.open()">${icon('deck')}个体卡册　${S.list.length}</button>`
 }
 function options(){
  const o=state(),check=(text,expr,checked)=>`<label class="check7"><input type="checkbox" ${checked?'checked':''} onchange="${expr};save();render()">${text}</label>`;
  modal('时间与自动巡箱',`<div class="res">${o.speed?'当前每 '+rates[o.speed]+' 秒推进一天':'时间已暂停'}。打开面板或切换窗口时计时暂停，出门和离线的进度按下方设置补算。快进会停在成长节点或七天后。</div>
  ${check('基础巡箱 · 免费补食、保湿和热浪移箱','S.studio7.auto=this.checked',o.auto)}
  <small>可以在个体近看页切换为亲自管理。设备会独立工作。进入暮年或只剩最后半天时，时间会暂停。可选择一次爆种繁育，最后一次推进需要你确认。</small>
  <h3>遇到这些事就暂停</h3><div class="checklist7">${modes.map((t,i)=>check(t,'S.studio7.pause['+i+']=this.checked',o.pause[i])).join('')}</div>
  ${check('外出也成长 · 关闭野采、相扑或交易界面后补算，最多 3 天','S.studio7.travel=this.checked',o.travel)}
  ${check('允许离线成长 · 仅在自动走时中生效','S.studio7.offline=this.checked',o.offline)}
  <div class="bar">离线上限 ${[1,3,7].map(n=>button(n+' 天','S.studio7.limit='+n+';save();chronos.options()',n===o.limit?'main':'')).join('')}</div>
  <small>启用后退出游戏或切换标签页会按当前速度补算。未启用时在前台静置 4 分钟自动暂停，纯观赏模式除外。</small>
  <div class="bar">${button('手动跳日','timeBox()')}${button('设备与委托','workshop.open()')}${button('完成','closeBox()','main')}</div>`)
 }
 for(let evt of ['pointerdown','keydown','wheel'])document.addEventListener(evt,()=>lastActive=Date.now(),{passive:true});
 document.addEventListener('visibilitychange',()=>{
  if(!S||!state())return;
  if(document.hidden){suspended=Date.now();state().stamp=suspended;save()}else{last=0;lastActive=Date.now();if(suspended&&!$('modal').open)away(Date.now()-suspended);state().stamp=Date.now();suspended=0;render()}
 });
 window.addEventListener('pagehide',()=>{if(S&&state()){state().stamp=suspended||Date.now();save()}});
 setInterval(pulse,100);
 return {init,sanitize,rail,options,manual,lifePause,step,before,after,speed,jump,progress:()=>frac,note:currentNote}
})();
