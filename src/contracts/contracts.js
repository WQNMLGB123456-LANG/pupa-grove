// One deterministic consignment list per day and one ledger per recurring commission.
// Nothing is created in S.list until the actual purchase. Opening or filtering the
// market never consumes an individual ID or draws another set of hidden traits.
const groveMarket=(()=>{
 const periods=[30,42,36],stages=['egg','L1','L2','L3'];
 const stamp=s=>1+Math.floor((s.time+1)/2);
 const keys=Object.keys(SP);
 function sanitize(s){
  const old=s.groveMarket||{},today=stamp(s),valid=n=>Number.isSafeInteger(n)&&n>0;
  const seed=valid(old.seed)&&old.seed<4294967296?old.seed:1+Math.floor(Math.random()*4294967294);
  const bought=old.date===today&&Array.isArray(old.bought)?[...new Set(old.bought.filter(k=>Number.isInteger(k)&&k>=0&&k<4))]:[];
  const orders=periods.map((p,i)=>{
   const cycle=Math.floor((today-1)/p),start=cycle*p+1;
   const o=old.orders?.[i];
   if(!o||o.cycle!==cycle)return {cycle};
   if(valid(o.paid)&&o.paid>=start&&o.paid<=today)
    return {cycle,taken:valid(o.taken)?o.taken:start,paid:o.paid,who:valid(o.who)?o.who:0};
   if(valid(o.taken)&&o.taken>=start&&o.taken<=today)return {cycle,taken:o.taken};
   return {cycle}
  });
  s.groveMarket={seed,date:today,bought,orders};
  return s.groveMarket
 }
 function rng(n){
  let v=(n^0x19bc8371)>>>0;
  return max=>{
   v=(v+0x6d2b79f5)>>>0;
   let a=Math.imul(v^v>>>15,1|v);
   a^=a+Math.imul(a^a>>>7,61|a);
   return Math.floor(((a^a>>>14)>>>0)/4294967296*max)
  }
 }
 const weight=w=>Number(w.toFixed(w<1?3:1))+' g';
 function lots(m){
  const roll=rng(m.seed+Math.imul(m.date,104729)),pool=keys.slice();
  return stages.map((stage,i)=>{
   const sp=pool.splice(roll(pool.length),1)[0],v=SP[sp],lotSeed=roll(2147483646)+1;
   const progress=(13+roll(39))/100,scale=(84+roll(31))/100;
   const g=v.weight,grams=i?g*([0,0,.114,.322][i]+[0,.114,.208,.616][i]*progress)*scale:Math.min(.02,g*.009);
   const cost=Math.max(1,Math.round(v.price*([.48,.72,.96,1.25][i]+roll(9)*.01)));
   return {i,sp,stage,cost,grams,lotSeed,progress,sold:m.bought.includes(i),
    hint:i===0?'卵壳完整，尚未孵化。':scale>1.04?'体重高于同批均值。':scale<.92?'体重偏轻，尚有成长空间。':'体重接近同批均值。'}
  })
 }
 function receive(v){
  const {sp,stage,grams,i,lotSeed,progress}=v,roll=rng(lotSeed);
  const genes=basic();genes.c=roll(2)?'Br':'BB';genes.g=roll(2)?'Gg':'GG';genes.y=roll(2)?'Yy':'YY';
  genes.size=Array.from({length:6},()=>roll(3));
  const b=make(sp,stage,{origin:'市集',source:'林间市集 · 第 '+day()+' 天 '+(i+1)+' 号寄售盒',sex:roll(2)?'M':'F',
   sexed:false,fromTrait:'市集寄售 · 亲本未登记',line:'',talent:traits[roll(traits.length)],quirk:characters[roll(characters.length)],
   genes,jaw:1+roll(9),variant:roll(7),weight:grams,prog:dur[i]*progress,measured:i?[[S.time,Number(grams.toFixed(grams<1?3:1))]]:[]});
  return keep(b,'从幼虫市集接回。亲本未登记，花色和天生特性待羽化后鉴定。')
 }
 function eligible(b){return !!b&&stages.includes(b.stage)}
 function offer(b){
  // Quotes never depend on a hidden genotype or on uninspected size potential.
  const n=ticks(b);
  return Math.max(1,Math.floor(spec(b).price*([.26,.39,.59,.82][n]+.11*clamp(b.prog/dur[n],0,1))))
 }
 function commission(m,i){
  const o=m.orders[i],cycle=o.cycle,p=periods[i],due=(cycle+1)*p;
  const slot=rng(m.seed+cycle*17+i*109),pool=['rhino','rain','flat','goliath','saw','herc','atlas','miyama','metal','elk'];
  let data;
  if(i===0){
   const sp=cycle?pool[slot(pool.length)]:'rhino',v=SP[sp],length=cycle?round(v.base[0]*1.01):70;
   data={title:'大个子展柜',client:'林间自然馆',need:`雄性${v.name}，体长至少 ${length} mm`,
    tip:'天然和自育成虫均可。',test:b=>b.sp===sp&&b.sex==='M'&&b.mm>=length,reward:v.price*4+120}
  }else if(i===1){
   const kinds=[['星斑','S'],['断带','D'],['纵纹','L'],['云纹','V']],kind=kinds[cycle%kinds.length];
   data={title:'家族纹样展',client:'花色收藏家',need:`自家繁育的${kind[0]}成虫，至少 F1`,
    tip:'查看亲本花纹的遗传概率，再挑选组合。',test:b=>b.origin==='自育'&&b.gen>=1&&patternKey(b)===kind[1],reward:1460}
  }else{
   const pair=[['健壮','灵巧'],['守势','破阵'],['先驱','洞察'],['耐劳','磐根']][cycle%4];
   data={title:'赛季新秀',client:'相扑俱乐部',need:`具有「${pair[0]}」或「${pair[1]}」的成虫，至少 1 胜`,
    tip:'野外收服不计入相扑胜场。',test:b=>pair.includes(b.talent)&&b.wins>=1,reward:920}
  }
  return {...data,o,due,i,match:b=>!!b&&adult(b)&&data.test(b)}
 }
 const worth=n=>`<span class="gmCash">${icon('coin')}${n.toLocaleString('zh-CN')}</span>`;
 const note=t=>`<div class="gmNote" role="status">${esc(t)}</div>`;
 const action=(text,op,id,disabled=false,kind='')=>`<button class="gmAct ${kind}" data-gm="${op}" data-gindex="${id}" ${disabled?'disabled':''}>${text}</button>`;
 function show(i,html){
  modal('饲育工坊',workshop.tabs(i)+`<section id="groveDesk">${html}</section>`,'wide')
 }
 function paint(el,b){
  if(!el)return;
  const g=el.getContext('2d');
  if(typeof broodFilm!=='undefined'){
   const tmp=document.createElement('canvas');tmp.width=600;tmp.height=318;
   broodFilm.draw(tmp.getContext('2d'),b,1.1,600,318);
   g.drawImage(tmp,46,0,508,318,0,0,el.width,el.height)
  }else g.drawImage(sprite(b),70,0,200,200)
 }
 function header(i){
  return `<div class="gmTop"><div><h3>${i===1?'今日寄售':'收藏委托'}<span>第 ${day()} 天</span></h3>
    <p>${i===1?'每天四只，各限购一次。亲本未登记，羽化后揭晓花色和特性。':'各单独立接取。交付会永久转走成虫，报酬已含虫价。'}</p></div>
    <div class="gmCap">${icon(i===1?'rack':'book')}${i===1?'空位 '+space()+' 格':'已完成 '+S.groveMarket.orders.filter(o=>o.paid).length+' / 3'}</div></div>`
 }
 function inventory(m,msg){
  const selling=S.list.filter(eligible),all=lots(m);
  const sellRows=selling.map(b=>`<div class="gmRow"><div><b>${b.star?'★ ':''}#${pad(b.id)}　${esc(b.name)}</b><small>${spec(b).name} · ${label(b)}${grub(b)&&b.measured.length?' · 上次称重 '+weight(b.measured.at(-1)[1]):''}</small></div>
    ${worth(offer(b))}${action('出售','sell',b.id,false,'gmQuiet')}</div>`).join('');
  show(1,header(1)+(msg?note(msg):'')+`<div class="gmLots">${all.map(v=>`<article class="gmLot ${v.sold?'gmSold':''}">
    <div class="gmThumb"><canvas id="gmPic${v.i}" width="352" height="220"></canvas><span>${label(v)}</span></div>
    <h3>${SP[v.sp].name}</h3><small>${v.i?weight(v.grams)+' · ':''}${v.hint}</small>
    <div>${worth(v.cost)}${action(v.sold?'已接走':!space()?'架已满':!funds(v.cost)?'余额不足':'接回','buy',v.i,v.sold||!space()||!funds(v.cost))}</div>
    </article>`).join('')}</div>
   <div class="gmTip">仅有普通人工繁育个体。市集购入会计入对应物种的市场需求，同种每半天前两只各加 1 点。</div>
   <div class="gmHead">我的卵与幼虫 <span>${selling.length} 只</span></div>
   <div class="gmSell">${sellRows||'<div class="gmTip">尚无适合出售的卵或幼虫。蛹期暂不转交。</div>'}</div>
   <div class="gmTip">收购价只看物种和发育进度。出售幼体不计入成虫营业额，也不压低股价。</div>`);
  for(const v of all){
   const {stage,i,sp,grams,progress}=v;
   paint($('gmPic'+i),{id:10000+i,sp,stage,prog:progress*dur[i],weight:grams,variant:3,age:0,hum:65,genes:basic(),jaw:4,sex:'F'})
  }
 }
 function board(m,msg){
  const cards=periods.map((_,i)=>{
   const c=commission(m,i),o=c.o,ok=S.list.filter(c.match);
   let run=o.paid?`<strong class="gmDone">${icon('check')} 第 ${o.paid} 天已交付 #${pad(o.who)}</strong>`:
    !o.taken?action('接受委托','accept',i):action(ok.length?'挑选交付 · '+ok.length+' 只':'暂无合格个体','choose',i,!ok.length);
   return `<article class="gmOrder ${o.paid?'gmClosed':''}">
    <div><span class="gmSeal">${icon(['ruler','gene','trophy'][i])}</span><div><small>${c.client}</small><h3>${c.title}</h3></div></div>
    <div><b>${c.need}</b><small>${c.tip}</small></div>
    <div><span>${o.paid?'下次征集 · 第 '+(c.due+1)+' 天':'到第 '+c.due+' 天 · '+(c.due===day()?'今天截止':'还剩 '+(c.due-day()+1)+' 天')}</span>${worth(c.reward)}</div>
    <div>${run}</div>
    </article>`
  }).join('');
  show(2,header(2)+(msg?note(msg):'')+`<div class="gmBoard">${cards}</div>
   <div class="gmTip">截止当天仍可交付，次日自动换单。逾期无罚金，每单仅收一只。完成后计入本季成虫营业额，该物种股价按成虫交易规则下调。</div>
   <div class="gmLinks">${action('查看个体卡册','album',0,false,'gmQuiet')}${action('去配对','breed',0,false,'gmQuiet')}${action('去相扑','fight',0,false,'gmQuiet')}</div>`)
 }
 // Only callbacks bound to the active modal can settle a transfer. Re-check day, target,
 // price, stage and order state at confirmation, including repeated or stale clicks.
 function open(i=1,msg=''){
  i=i===2?2:1;
  const m=sanitize(S),date=day();
  if(i===1)inventory(m,msg);else board(m,msg);
  function bind(){
   const root=$('groveDesk');
   root.onclick=e=>{
    const btn=e.target.closest('[data-gm]');
    if(!btn||btn.disabled||!root.isConnected||!$('modal').open||root!==$('groveDesk'))return;
    if(day()!==date||m!==S.groveMarket){open(i,'报价已更新，请重新确认。');return}
    const op=btn.dataset.gm,n=Number(btn.dataset.gindex);
    if(op==='cancel')return open(i);
    if(op==='album')return specimenDeck.open();
    if(op==='breed')return breeding();
    if(op==='fight')return arena();
    if(i===1&&op==='buy'){
     const v=lots(m)[n];
     if(!v||v.sold||!space()||!funds(v.cost))return open(i,'当前无法接回这只个体。');
     m.bought.push(n);S.cash-=v.cost;const b=receive(v);marketBeetle(b.sp,true);
     render();return open(1,'已接回 #'+pad(b.id)+' '+b.name+' · '+spec(b).name+'，已收入个体卡册。')
    }
    if(i===1&&op==='sell'){
     const b=get(n);
     if(eligible(b)&&b.star)return open(i,'星标个体已保护。可在饲育室的整理页取消星标。');if(eligible(b))return confirm(b,offer(b))
    }
    if(i!==2||!Number.isInteger(n)||!m.orders[n])return;
    const c=commission(m,n);
    if(c.o.paid||c.due<day())return open(2);
    if(op==='accept'&&!c.o.taken){
     c.o.taken=date;log(null,'接下「'+c.title+'」，请在第 '+c.due+' 天结束前交付。');render();
     return open(2,'已接下「'+c.title+'」。符合条件后，在此挑选一只交付。')
    }
    if(op==='choose'&&c.o.taken){
     show(2,`<div class="gmHead">${c.title} · 挑选成虫 ${worth(c.reward)}</div><div class="gmTip">${c.need}。点选后还需确认。</div>
      <div class="gmSell">${S.list.filter(c.match).map(b=>`<div class="gmRow"><div><b>${b.star?'★ ':''}#${pad(b.id)}　${esc(b.name)}</b><small>${spec(b).name} ${sex(b)} · ${b.mm} mm · ${esc(morph(b))} · ${esc(b.talent)}</small></div>
      <span>${b.crowns?'冠军':rarity(b)}</span>${action('选择','pick',b.id)}</div>`).join('')}</div>
      <div class="gmLinks">${action('返回委托','cancel',0,false,'gmQuiet')}</div>`);
     const chooser=$('groveDesk');
     chooser.onclick=ev=>{
      let a=ev.target.closest('[data-gm]');if(!a||!chooser.isConnected||!$('modal').open)return;
      if(a.dataset.gm!=='pick'||date!==day()||m!==S.groveMarket)return open(2);
      const b=get(Number(a.dataset.gindex));
      if(c.match(b)&&b.star)return open(2,'星标个体已保护。可在饲育室的整理页取消星标。');if(c.match(b))confirm(b,c.reward,c)
     }
    }
   }
  }
  function confirm(b,amount,job){
   const verb=job?'交付':'出售';
   show(i,`<div class="gmHead">确认${verb} · ${job?job.title:'幼虫市集'} ${worth(amount)}</div>
    <div class="gmReview">${adult(b)?pic(b,104):'<canvas id="gmCheck" width="352" height="220"></canvas>'}<div><h3>${b.star?'★ ':''}#${pad(b.id)}　${esc(b.name)}</h3>
     <p>${spec(b).name}　${label(b)}${adult(b)?' · '+b.mm+' mm · '+esc(morph(b)):''}</p>
     <small>${b.crowns?'这是夺冠个体。':''}${b.star?'这是星标个体。':''}${verb}后无法取回，纪念册会保留它的卡片。</small></div></div>
     <div class="gmLinks">${action('留在饲育室','cancel',0,false,'gmQuiet')}${action('确认'+verb,'commit',b.id)}</div>`);
   if(!adult(b))paint($('gmCheck'),b);
   const root=$('groveDesk');
   root.onclick=e=>{
    let el=e.target.closest('[data-gm]');
    if(!el||!root.isConnected||!$('modal').open||el.disabled)return;
    if(el.dataset.gm!=='commit')return open(i);
    const ok=!b.star&&date===day()&&S.groveMarket===m&&get(b.id)===b&&(job?
      job.o===m.orders[job.i]&&job.o.taken&&!job.o.paid&&job.due>=date&&job.match(b)&&job.reward===amount:
      eligible(b)&&offer(b)===amount);
    if(!ok)return open(i,'个体或订单有变化，请重新选择。');
    el.disabled=true;
    if(job){
     job.o.paid=date;job.o.who=b.id;
     S.league.earned+=amount;marketBeetle(b.sp,false)
    }
    S.cash+=amount;
    const message='#'+pad(b.id)+' '+b.name+' 已'+verb+'，收到 '+amount+' 虫币。';
    log(b,message);remove(b,job?'收藏委托 · '+job.title:'市集出售');
    filter=0;render();open(i,message)
   }
  }
  bind()
 }
 return {open,sanitize,eligible,offer}
})();
