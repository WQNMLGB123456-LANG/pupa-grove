/* The roster, collector budgets and guest beetle depend only on the save, week
   and lot. Browsing the auction never creates an individual or rerolls bids. */
const auction10=(()=>{
 const guests=[
  ['裴岚','血统','家系谱展','gene','家纹完整的自育后代，尤其是首领一系。'],
  ['石川','体长','巨型收藏','ruler','和同种同性相比，体型越突出越好。'],
  ['鹿遥','花色','异色之夜','leaf','特别色搭配清晰的纹样，镜光和金纹也加分。'],
  ['柯禾','特性','融合特展','beetle','偏爱难得的融合特性，也会留意战斗力。'],
  ['林铎','战绩','冠军之约','trophy','相扑胜场、胜率和林间杯冠军都是凭证。']
 ];
 const quota=3,limit=48,weekOf=t=>1+Math.floor((t+1)/14);
 const integer=(n,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&a<=n&&n<=b;
 const results=['成交','流拍','竞得','未竞得'];
 function sanitize(s){
  const x=s.auction10||{},week=weekOf(s.time),h=[];
  const seed=integer(x.seed,1,4294967295)?x.seed:1+Math.floor(Math.random()*4294967294);
  for(const r of Array.isArray(x.history)?x.history.slice(0,limit):[]){
   if(!r||!integer(r.time,0,s.time)||!integer(r.out,0,3)||!integer(r.id,r.out===3?0:1,s.next-1)||
      typeof r.sp!=='string'||!Object.hasOwn(SP,r.sp)||typeof r.name!=='string'||!integer(r.ask,1)||!integer(r.sum)||
      !Array.isArray(r.calls)||r.calls.length>10||r.calls.some(v=>!Array.isArray(v)||!integer(v[0],0,5)||!integer(v[1],1)))continue;
   const {time,out,id,sp,name,ask,sum,calls}=r;
   h.push({time,out,id,sp,name:name.slice(0,12),ask,sum,calls:calls.map(([i,n])=>[i,n])})
  }
  return s.auction10={seed,week,history:h}
 }
 function state(){
  const x=S.auction10;
  return x&&x.week===weekOf(S.time)?x:sanitize(S)
 }
 function tick(){
  if(S.auction10?.week===weekOf(S.time))return;
  const {week,theme}=status();
  log(null,'第 '+week+' 周拍卖会「'+theme+'」开场。可送拍 3 只成虫，还有 1 只特邀甲虫可竞买。')
 }
 function chair(x){return (x.seed+x.week-1)%guests.length}
 function status(){
  const x=state(),week=x.week,now=x.history.filter(r=>weekOf(r.time)===week);
  return {week,next:week*7+1,left:Math.max(0,quota-now.filter(r=>r.out<2).length),
   bought:now.some(r=>r.out===2),bidUsed:now.some(r=>r.out>=2),theme:guests[chair(x)][2]}
 }
 function reason(b){
  if(!b||get(b.id)!==b)return '不在饲育架';
  if(!adult(b))return '仅限成虫';
  if(b.star)return '已加星保护';
  if(S.studio7?.special===4&&b.id===S.studio7.picked&&S.studio7.night===day())return '夜访中';
  const x=state();
  if(x.history.some(r=>weekOf(r.time)===x.week&&r.id===b.id))return '本周已参拍';
  return status().left?'':'本周满场'
 }
 function roll(x,id){
  let v=x.seed^Math.imul(x.week,0x85ebca6b)^Math.imul(id,0x9e3779b9);
  return n=>{
   v=(v+0x6d2b79f5)|0;
   let a=Math.imul(v^v>>>15,1|v);
   a^=a+Math.imul(a^a>>>7,61|a);
   return Math.floor(((a^a>>>14)>>>0)/4294967296*n)
  }
 }
 function guestLot(x){
  const draw=roll(x,0),one=a=>a[draw(a.length)];
  const sp=one(x.week===1?['rhino','bomb','lady','flat']:Object.keys(SP));
  const line=one(LINES.slice(0,6)),sex=one(['M','F']);
  const talent=one(x.week>1&&!draw(4)?elite:traits);
  const genes={...basic(),h:'N'+one(x.week>1&&!draw(4)?'TFB':'ACPW'),p:'N'+one('SDVL'),
   g:'Gg',size:Array.from({length:6},()=>1+draw(2))};
  const b={...example(sp,sex),id:0,sex,name:one(['山茶','青珀','扶桑','雾凇','莲灯','琥光','秋酿','晨露']),
   genes,line,jaw:6+draw(4),variant:2+draw(5),talent,quirk:one(characters),energy:95,food:90,
   hum:Math.round((SP[sp].wet[0]+SP[sp].wet[1])/2),age:0,mark:'',skill:0,climate:0,wins:0,loss:0,slow:0,
   origin:'拍卖行',source:'第 '+x.week+' 周 · 特邀拍品',fromTrait:'收藏家寄售',gen:0,parents:[]};
  b.mm=Math.min(200,sizeOf(b));
  return b
 }
 const power=b=>typeof combat10==='undefined'?0:combat10.score(b);
 function merit(b){
  const ratio=b.mm/spec(b).base[+(b.sex==='F')];
  const blood=(b.line ? .21 : 0)+(LINES.indexOf(b.line)>=6 ? .55 : 0)+Math.min(.55,.17*b.gen)+(b.founder ? .3 : 0);
  const coatScore=(hueKey(b)!=='N'?(isFancy(b) ? .62 : .32):0)+(patternKey(b)!=='N' ? .23 : 0)+
   Number(b.genes.c==='rr')*.2+Number(b.genes.y==='yy')*.2+Number(b.genes.g==='gg')*.15;
  const talent=(elite.includes(b.talent) ? .84 : 0)+clamp((power(b)-450)/1500,0,.34);
  const cup=(b.crowns ? .65 : 0)+Math.min(.55,b.wins*.1)+(b.wins ? .25*b.wins/(b.wins+Math.max(0,b.loss)) : 0);
  return [blood,(ratio-.97)*3.15,coatScore,talent,cup].map(n=>clamp(n,0,1))
 }
 function estimate(b,buy){
  const scores=merit(b),base=buy?price(b,100):price(b);
  const value=base*(1+.08*scores.reduce((a,n)=>a+n,0)+.07*scores[chair(state())]);
  const levels=(buy?[1.13,1.36,1.65]:[1.01,1.22,1.55]).map(n=>Math.ceil(n*value));
  return {scores,base,value,levels}
 }
 // Each collector receives an independent ceiling. The house accepts the
 // first bid at reserve, then asks for increments up to the runner-up's cap.
 function compete(x,b,buy,ask,q){
  const draw=roll(x,buy?-1:b.id),{value,scores}=q;
  const bids=scores.map((n,i)=>{
   const premium=.78+n*.48+(chair(x)===i ? .12 : 0)+draw(44)/100;
   return {i,cap:Math.round(value*premium*(draw(100)<13 ? .72 : 1))}
  });
  const floor=buy?Math.ceil(value*1.05):ask;
  if(buy)bids.push({i:5,cap:ask});
  const live=bids.filter(v=>v.cap>=floor).sort((a,b)=>b.cap-a.cap||a.i-b.i);
  const calls=[];
  if(live.length){
   const top=live[0],second=live[1],step=Math.max(1,Math.ceil(value*.045));
   const final=second?Math.min(top.cap,second.cap+step):floor;
   let current=floor;
   if(second&&final>floor){
    for(const rival of live.slice(1).reverse()){
     if(current>rival.cap||current>=final)continue;
     calls.push([rival.i,current]);
     current+=step*(1+draw(2))
    }
    if(current<second.cap&&second.cap<final){
     calls.push([top.i,current]);
     calls.push([second.i,second.cap])
    }
   }
   calls.push([top.i,final])
  }
  const out=buy?calls.at(-1)[0]===5?2:3:calls.length?0:1;
  return {out,calls,sum:calls.at(-1)?.[1]||0}
 }
 const cash=n=>`<span class="axCash">${icon('coin')}${n.toLocaleString('zh-CN')}</span>`;
 const who=i=>i===5?'你':guests[i][0];
 function opinion(b,i){
  const ref=spec(b).base[+(b.sex==='F')],diff=round(b.mm-ref);
  const notes=[
   b.founder?'首领亲自上场？我会留到最后。':LINES.indexOf(b.line)>=6?'这只传下了首领的家纹，我等了很久。':b.gen&&b.line?'传到了 F'+b.gen+' 代，家纹还在，正合我心意。':b.line?'家纹很清楚。要是有几代繁育记录，我愿意再加价。':'我在找有家纹的自育后代。',
   '同种同性的参考体长是 '+ref+' mm。'+(diff>0?'这只足足长了 '+diff+' mm。':diff<0?'这只短了 '+(-diff)+' mm，我再看看。':'这只正好达标。'),
   isFancy(b)?'少见的特别色！展柜正中还有一个位置。':patternKey(b)!=='N'?'我喜欢这身'+coat[patternKey(b)]+'，要是再配上特别色就好了。':'带纹样的特别色最吸引我，镜光和金纹也不错。',
   elite.includes(b.talent)?'「'+b.talent+'」是融合特性，我想试试它的后代。':'战斗力 '+power(b)+'。如果还有融合特性，我愿意多出些。',
   b.crowns?'林间杯冠军！我想把它和奖杯的照片放在一起。':b.wins?'已经赢过 '+b.wins+' 场。再捧回一座奖杯，身价还会涨。':'我想找有相扑战绩的选手，哪怕刚拿下首胜。'
  ];
  return guests[i][0]+'「'+notes[i]+'」'
 }
 const btn=(title,op,k='',cls='',off=false)=>`<button type="button" class="axBtn ${cls}" data-ax="${op}" data-n="${k}" ${off?'disabled':''}>${title}</button>`;
 function open(id){
  const owner=S,x=state(),clock=S.time;
  let tab=0,tier=1,picked=id,notice='',speaker=chair(x);
  if(id!==undefined&&!adult(get(id)))notice='这只暂时无法送拍。可从下方列表另选一只成虫。';
  function frame(body,review=false){
   const s=status();
   modal('林间拍卖行',`<section id="ax10">
    <header class="axTop"><div><strong>第 ${s.week} 周　·　${s.theme}</strong><small>第 ${s.next-7}–${s.next-1} 天　今天第 ${day()} 天</small></div>
    <div>${cash(S.cash)}<small>送拍余 ${s.left} / ${quota} 场</small></div></header>
    ${review?'':`<nav>${['我的送拍','特邀竞买','拍卖记录'].map((t,i)=>btn(t,'tab',i,i===tab?'axOn':'')).join('')}</nav>`}
    ${notice?`<div class="axNote" role="status">${esc(notice)}</div>`:''}${body}</section>`,'wide');
   notice='';
   const root=$('ax10');
   root.onclick=e=>{
    const el=e.target.closest('[data-ax]');
    if(!el||el.disabled||!root.isConnected||!$('modal').open||root!==$('ax10')||owner!==S)return;
    if(clock!==S.time||x!==S.auction10)return open(picked);
    const n=+el.dataset.n;
    switch(el.dataset.ax){
     case 'tab':tab=n;tier=1;speaker=chair(x);return draw();
     case 'tier':tier=n;return draw();
     case 'back':return draw();
     case 'history':return detail(x.history[n]);
     case 'rack':return rackOffice.open('room',picked);
     case 'profile':return profile(n)
    }
   };
   return root
  }
  function draw(){
   if(tab===2)return history();
   const buy=tab===1,s=status(),pool=S.list.filter(adult).sort((a,b)=>Number(!!reason(a))-Number(!!reason(b))||price(b)-price(a));
   if(buy&&s.bidUsed)return detail(x.history.find(r=>weekOf(r.time)===s.week&&r.out>=2));
   if(!buy&&!pool.length)return frame('<div class="axEmpty">羽化当天即可送拍。两座饲育架都还没有成虫，先看看本周的特邀甲虫吧。</div>'+btn('看特邀甲虫','tab',1,'axGo'));
   if(!buy&&!adult(get(picked)))picked=pool[0].id;
   const b=buy?guestLot(x):get(picked),q=estimate(b,buy),ask=q.levels[tier];
   const lock=buy?space()<=0?'主架已满':!funds(ask)?'余额不足':'':reason(b);
   const select=buy?`<div class="axStrip"><b>收藏家寄售　·　每周一只</b><span>主架空位 ${space()} 格</span></div>`:
    `<label class="axSelect">挑选成虫<select id="axPick">${pool.map(v=>`<option value="${v.id}" ${v===b?'selected':''}>#${pad(v.id)}　${esc(v.name)}　${spec(v).name} ${sex(v)}　${reason(v)||('回收 '+price(v))}${v.reserve9?'　备':''}</option>`).join('')}</select></label>`;
   const labels=buy?['试探','跟价','志在必得']:['低底价','中底价','高底价'];
   const rules=buy?'每周限竞买一次。只付成交价，出价相同由收藏家优先。未竞得不扣款。':'每只成虫每周限拍一次。底价越高，越容易流拍。流拍不收费，仍占本周一场。';
   const host=chair(x),g=guests[host];
   const root=frame(select+`<div class="axStage"><div class="axPortrait">${pic(b,168)}
    <span>${buy?'特邀拍品':'NO. '+pad(b.id)}</span></div>
    <div class="axInfo"><div><h3>${esc(b.name)} ${sex(b)}</h3><span>${spec(b).name}</span></div>
    <div class="axFacts"><b>${b.mm} mm</b><b>${esc(lineLabel(b))} ${b.gen?'F'+b.gen:''}</b><b>${esc(b.talent)}</b></div>
    <div>${esc(morph(b))}</div>
    <small>战斗力 ${power(b)}　·　${b.wins} 胜 ${b.loss} 负${b.crowns?'　·　'+b.crowns+' 冠':''}</small>
    <div class="axPrice">${buy?'起拍价':'直接回收价'} ${cash(buy?Math.ceil(q.value*1.05):q.base)}</div></div></div>
    <div class="axPanel"><div class="axStrip"><b>收藏家意向</b><span>主宾 · ${g[0]}　点人名听评价</span></div>
    <div class="axGuests">${guests.map(([name,tag,theme,ic,hint],i)=>`<button type="button" data-axguest="${i}" aria-pressed="${speaker===i}" class="${i===host?'axHost':''}" title="${hint}"><span>${icon(ic)}${name}</span><small>${tag}</small><span class="axGauge"><i style="width:${Math.min(100,Math.round(12+q.scores[i]*77+(host===i?18:0)))}%"></i></span></button>`).join('')}</div>
    <small id="axOpine" aria-live="polite">${esc(opinion(b,speaker))}</small></div>
    <div class="axStrip"><b>${buy?'我的最高出价':'我的成交底价'}</b><span>单位 · 虫币</span></div>
    <div class="axLevels">${q.levels.map((n,i)=>btn(labels[i]+cash(n),'tier',i,i===tier?'axOn':'')).join('')}</div>
    <div class="axFoot"><small>${rules}${lock==='已加星保护'?'如需送拍，请在整理页取消星标。':''}</small>
    <div>${lock==='主架已满'||lock==='已加星保护'?btn('整理','rack'):''}${btn(lock||(buy?'委托竞买':'预览送拍')+icon('right'),'review','','axGo',!!lock)}</div></div>`);
   if(!buy)$('axPick').onchange=e=>{picked=Number(e.target.value);draw()};
   const seats=root.querySelectorAll('[data-axguest]');
   for(const seat of seats)seat.onclick=()=>{
    if(!root.isConnected||!$('modal').open)return;
    speaker=Number(seat.dataset.axguest);
    for(const el of seats)el.setAttribute('aria-pressed',String(el===seat));
    $('axOpine').textContent=opinion(b,speaker)
   };
   const review=root.querySelector('[data-ax="review"]');
   review.onclick=()=>{
    if(!root.isConnected||review.disabled||!$('modal').open||S!==owner||clock!==S.time||x!==S.auction10)return;
    confirm(b,buy,ask,q)
   }
  }
  function confirm(b,buy,ask,q){
   const msg=buy?'由拍卖师代你逐次加价，最高支付 '+ask+' 虫币。竞得后立即入住主架，下周起可送拍。本周不能再次竞买。':
    '底价 '+ask+' 虫币。有人应价就会永久转交，纪念册保留记录。成交收入计入赛季营业额，同种股价下调。流拍仍会占用一场。';
   const risk=!buy&&(b.founder||b.crowns||heritage.openNow(b)||S.list.length===1);
   const root=frame(`<div class="axReview">${pic(b,120)}<div><h3>${buy?'确认竞买':'确认送拍 #'+pad(b.id)}　${esc(b.name)}</h3>
    <p>${spec(b).name} ${sex(b)} · ${b.mm} mm · ${esc(b.talent)}</p>
    <small>${esc(morph(b))}　·　${esc(lineLabel(b))}</small></div></div><div class="axNote">${msg}</div>
    ${risk?`<label class="axRisk"><input id="axRisk" type="checkbox">已核对${S.list.length===1?'最后一只在养甲虫':b.founder?'首领个体':b.crowns?'冠军个体':'可爆种个体'}，同意成交后转交。</label>`:''}
    <div class="axActions">${btn('返回调整','back')}${btn(buy?'确认出价':'确认开拍','commit','','axGo',risk)}</div>`,true);
   const ok=root.querySelector('[data-ax="commit"]'),check=$('axRisk');
   if(check)check.onchange=()=>ok.disabled=!check.checked;
   ok.onclick=()=>{
    if(ok.disabled||!root.isConnected||!$('modal').open||S!==owner||check&&!check.checked)return;
    ok.disabled=true;
    if(x!==S.auction10||S.time!==clock)return open(picked);
    if((buy?(status().bidUsed||!funds(ask)||space()<=0||!integer(S.next+1)):reason(b))||
       JSON.stringify(estimate(b,buy))!==JSON.stringify(q)){
     notice='个体、余额或报价已变动，请重新核对。';return draw()
    }
    const r={time:S.time,id:b.id,sp:b.sp,name:b.name,ask,...compete(x,b,buy,ask,q)};
    if(r.out===0&&(!integer(S.cash+r.sum)||!integer(S.league.earned+r.sum))){
     notice='余额超过可记录范围，未开拍。';return draw()
    }
    if(r.out===0){
     S.cash+=r.sum;S.league.earned+=r.sum;
     marketBeetle(b.sp,false);
     log(b,'拍卖成交，'+who(r.calls.at(-1)[0])+' 以 '+r.sum+' 虫币接走了它。');
     remove(b,'拍卖成交')
    }else if(r.out===2){
     const {id,...data}=b;
     const v=make(b.sp,'adult',data);r.id=v.id;S.cash-=r.sum;
     keep(v,'拍卖会以 '+r.sum+' 虫币竞得，入住主架。');
     if(!cur())S.focus=v.id;
     const book=S.market.book[b.sp];
     liveStockMove(b.sp,Number(++book.purchases<=2),'你在拍卖会上竞得成虫')
    }else if(r.out===1)log(b,'拍卖底价 '+ask+' 虫币，无人应价，流拍留养。');
    else log(null,'竞买「'+b.name+'」未成功，成交价 '+r.sum+' 虫币。');
    x.history.unshift(r);x.history.length=Math.min(x.history.length,limit);
    filter=0;studio.follow(cur());render();detail(r,true)
   }
  }
  function detail(r,live=false){
   if(!r)return history();
   const sale=r.out<2,win=r.out===0||r.out===2,sign=['+','','−',''][r.out];
   const note=['已交给收藏家，收入计入本季营业额。','无人达到底价，已留在饲育架。下周可再次送拍。','已接回主架，记入个体卡册。','收藏家赢得拍品，本次没有扣款。'][r.out];
   const show=r.id&&(get(r.id)||S.archive.some(v=>v.id===r.id));
   frame(`<div class="axStrip"><b>第 ${weekOf(r.time)} 周　·　${esc(r.name)}　${SP[r.sp].name}</b><span>${sale?'底价':'委托上限'} ${r.ask}</span></div>
    <div class="axLog ${live?'axLive':''}">${r.calls.map(([i,n],j)=>`<div style="--delay:${j*.23}s"><small>${pad(j+1)}</small><b>${who(i)}</b><span>${i===5?'委托竞买':guests[i][1]+'收藏家'}</span>${cash(n)}</div>`).join('')||'<div>拍卖师三次询价，收藏家都收起了号牌。</div>'}</div>
    <div class="axEnd ${win?'axWon':''}" style="--delay:${r.calls.length*.23}s" role="status"><strong>${results[r.out]}　${r.sum?sign+r.sum+' 虫币':''}</strong><span>${note}</span></div>
    <div class="axActions">${show?btn('个体档案','profile',r.id):''}${btn('拍卖记录','tab',2)}${btn('返回送拍','tab',0,'axGo')}</div>`)
  }
  function history(){
   frame(`<div class="axStrip"><b>落槌簿</b><span>保留最近 ${limit} 场，可回看出价</span></div>
    <div class="axBook">${x.history.map((r,i)=>btn(`<small>第 ${weekOf(r.time)} 周</small><span><b>${esc(r.name)}</b><small>${SP[r.sp].name}</small></span><span>${results[r.out]} ${r.sum||''}</span>${icon('right')}`,'history',i)).join('')||'<div class="axEmpty">还没有拍卖记录。可先挑一只成虫预览底价。</div>'}</div>`)
  }
  draw()
 }
 return {open,sanitize,tick,status,reason}
})();
