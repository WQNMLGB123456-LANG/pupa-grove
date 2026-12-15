/* A day of adult life begins at the moult. Numbers in the references are
   distinguished from active-season observations and balancing estimates. */
const heritage=(()=>{
 const kind={direct:'成虫寿命资料',active:'按活动期推估',estimate:'游戏估值'};
 const roundHalf=n=>Math.round(n*2)/2;
 const stamp=b=>Number.isFinite(b.life8)&&b.life8>0&&b.life8<=5100;
 function start(b,legacy=false){
  if(!adult(b)||stamp(b))return;
  const [min,max]=lifeRefs[b.sp];
  let u=(Math.random()+Math.random())*.5;
  const upper=b.sp==='rosalia'&&b.sex==='F'?15:max;
  let duration=roundHalf(min+u*(upper-min));
  if(!legacy&&b.age>0)b.age=Math.min(b.age,Math.floor(duration*.4)/2);
  if(legacy&&b.age+3>duration){duration=roundHalf(b.age+3);b.grace8=true}
  b.life8=duration;b.alert8=false;
 }
 function migrate(s){
  for(const b of s.list){
   if(b.scars17!==undefined){const marks=chitin14.marks(b);if(adult(b)&&marks.length)b.scars17=marks;else delete b.scars17}
   if(!adult(b)){delete b.life8;delete b.burst8;delete b.alert8;continue}
   if(!stamp(b)||b.life8<=b.age||b.life8*2%1)delete b.life8;
   start(b,true);b.alert8=b.alert8===true;b.burst8=b.burst8===true
  }
  for(const b of s.archive)if(adult(b)&&!stamp(b))b.life8=b.age;
  s.loans8=(Array.isArray(s.loans8)?s.loans8:[]).filter(v=>v&&Object.hasOwn(SP,v.sp)&&Number.isSafeInteger(v.id)&&v.id>0&&v.id<s.next&&['M','F'].includes(v.sex)&&traits.includes(v.talent)).map(v=>({id:v.id,sp:v.sp,sex:v.sex,talent:v.talent}))
 }
 const span=b=>stamp(b)?b.life8:Math.round((lifeRefs[b.sp][0]+lifeRefs[b.sp][1])/2);
 const left=b=>Math.max(0,roundHalf(span(b)-b.age));
 const last=b=>Math.min(14,Math.max(3,Math.ceil(span(b)*.15)));
 const openNow=b=>adult(b)&&!b.burst8&&left(b)>0&&left(b)<=last(b);
 const due=()=>S.list.filter(v=>adult(v)&&left(v)<=.5);
 const available=()=>S.list.filter(openNow).sort((a,b)=>left(a)-left(b));
 const reference=k=>{
  const [min,max,owner,url,info,type]=lifeRefs[k];
  return `<div class="href8"><div><strong>成虫期约 ${min}～${max} 天</strong><span>${kind[type]}</span></div><p>${esc(info)}</p>${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(owner)} ↗</a>`:''}</div>`
 };
 function meter(b,small=false){
  if(!b||!adult(b))return '';
  const d=left(b),g=openNow(b),r=b.age/span(b),here=get(b.id)===b;
  if(!here)return `<div class="hz8">归档时成虫日龄 ${b.age} 天${b.burst8?'　·　已完成爆种繁育':''}</div>`;
  return `<div class="hm8 ${g?'hot':''}"><button class="hl8" onclick="heritage.info(${b.id})"><span>${icon('clock')}${b.burst8?'已传代':g?'暮年':r>=.70?'熟龄':'成虫'}　${b.age} / ${span(b)} 天</span><strong>余 ${d} 天 ›</strong></button><div><i style="width:${clamp(r*100)}%"></i></div>${g?button('爆种繁育','heritage.pair('+b.id+')','au'):''}</div>`
 }
 function info(id){
  const b=get(id);if(!adult(b))return book();
  modal('成虫寿命 · '+esc(b.name),`<div class="item">${pic(b,92)}<div class="grow"><b>${spec(b).name}　${sex(b)}</b><i>${spec(b).latin}</i>
  <p>羽化后 ${b.age} 天　·　预计还可饲育 ${left(b)} 天</p></div></div>
  ${meter(b)}${reference(b.sp)}
  <p>这只的模拟成虫寿命为 ${span(b)} 天。${b.grace8?'本只沿用旧档年龄，并保留了 3 天的传代时间。':''}${b.burst8?'已经完成爆种繁育，可以继续照护至自然离世。':`最后 ${last(b)} 天可以选择一次爆种繁育。${openNow(b)?'现在已开放。':'约 '+round(left(b)-last(b))+' 天后开放。'}`}</p>
  <small>每只成虫在羽化或入住时确定寿命，读档保持不变。野采成虫的起始日龄为模拟值。卵、幼虫和蛹的时间已压缩，单独计时。</small>
  <div class="bar">${button('全室寿命','heritage.book()')}${button('个体档案','profile('+id+')')}${button('返回饲育箱','focusBug('+id+')','main')}</div>`)
 }
 function book(tab=0){
  const vs=S.list.filter(adult).sort((a,b)=>left(a)-left(b));
  modal('寿命手册',`<div class="bar">${button('在养成虫 · '+vs.length,'heritage.book()',tab?'':'main')}${button('26 种寿命参考','heritage.book(1)',tab?'main':'')}</div>
  ${tab?`<div class="res">优先使用成虫期资料。只查到活动季或近缘资料时，已将区间标明为游戏估值。月份按 30 天折算，越冬和休眠未独立模拟。阿尔卑斯天牛雌虫在游戏中至多 15 天。真实个体受饲养和野外环境影响。</div><div class="hg8">${Object.entries(SP).map(([k,v])=>`<section><button onclick="speciesBox('${k}')">${v.name}　›</button><i>${v.latin}</i>${reference(k)}</section>`).join('')}</div>`:
  `<small>按剩余时间排序。接近寿终时可自选一窝爆种繁育，若暂时没有合适个体，可向同种基础系借配。</small><div class="hg8">${vs.map(b=>`<section><button onclick="heritage.info(${b.id})">${pic(b,65)}<span>${esc(b.name)} ${sex(b)}<small>${spec(b).name}　·　${b.burst8?'已传代':'最后 '+last(b)+' 天可爆种'}</small></span></button>${meter(b)}</section>`).join('')||'暂时没有成虫，可以先守候羽化。'}</div>`}`,'wide')
 }
 function banner(){
  const a=available();
  return a.length?`<div class="ha8"><div><b>${esc(a[0].name)}　·　余 ${left(a[0])} 天</b><small>${a.length>1?'共有 '+a.length+' 只可爆种繁育。':'已进入最后的繁育期，仍可继续照料。'}</small></div>${button('查看寿命','heritage.book()')}${button('爆种繁育','heritage.pair('+a[0].id+')','au')}</div>`:''
 }
 function checkpoint(){
  let fresh=available().filter(b=>!b.alert8);
  if(!fresh.length)return false;
  for(const b of fresh){b.alert8=true;log(b,'进入暮年，可选择一次爆种繁育。')}
  S.studio7.speed=0;S.focus=fresh[0].id;wing.set(0);studio.follow(fresh[0]);return true
 }
 function farewell(){
  const a=due();if(!a.length)return;
  S.studio7.speed=0;save();
  modal('最后半天',`<p>继续推进半天后，以下个体会自然离世。卡片和成长记录将保存在纪念册中。</p>
  ${a.map(b=>`<div class="item">${pic(b,68)}<div class="grow"><b>${esc(b.name)}　${sex(b)}</b><small>${spec(b).name}　·　${b.burst8?'已爆种':'仍可传代'}</small></div>${openNow(b)?button('爆种繁育','heritage.pair('+b.id+')','au'):button('看个体卡','specimenDeck.open('+b.id+')')}</div>`).join('')}
  <div class="bar">${button('再陪一会儿','closeBox()','main')}${button('确认告别并推进半天','advance(1,true)')}</div>`)
 }
 function partner(a,b){return adult(b)&&a.sp===b.sp&&b.sex!==a.sex&&!b.burst8&&!b.recover&&b.energy>=45}
 function loan(v){
  if(!v)return;
  return {...example(v.sp,v.sex),...v,name:'保育站'+(v.sex==='M'?'种公':'种母'),line:'',mm:spec(v).base[+(v.sex==='F')],gen:0,source:'同种基础系借配',parents:[],age:0,weight:0,skill:0,wins:0,loss:0,origin:'借配',quirk:'谨慎',recover:0,mark:'',fromTrait:'保育站基础系',notes:[],energy:100,measured:[],guest8:true}
 }
 const findLoan=id=>loan(S.loans8?.find(q=>q.id===id));
 const grant=a=>({id:S.next,sp:a.sp,sex:a.sex==='M'?'F':'M',talent:traits[(a.id*7+3)%traits.length]});
 function pair(id,pickId,ready=false){
  const a=get(id);if(!openNow(a))return book();
  const candidates=S.list.filter(b=>partner(a,b));
  const peer=pickId===undefined?(candidates[0]?.id||0):pickId;
  const b=peer?get(peer):loan(grant(a));if(!partner(a,b))return pair(id);
  const count=Math.min(6,space()),near=peer&&(a.parents.includes(b.id)||b.parents.includes(a.id)||a.parents.some(x=>b.parents.includes(x)));
  const plate=q=>`<section>${pic(q,99)}<b>${esc(q.name)}　${sex(q)}</b><small>${q.mm} mm　·　${esc(q.talent)}</small><small>${esc(lineLabel(q))}</small></section>`;
  const mix=traitOdds(a,b,0),rates=mix.rates;
  modal('爆种繁育　/　'+spec(a).name,`<div class="hb8"><div>最后 ${left(a)} 天　/　一生一次</div><h3>${esc(a.name)} 的最后一窝</h3><p>${a.sex==='M'?'雄虫':'雌虫'}都可在暮年发起。子代逐枚继承双亲基因，沿用原有突变与融合规则。</p></div>
  <div class="hp8">${plate(a)}<i>×</i>${plate(b)}</div>
  <label>另一只亲本<select id="peer8" onchange="heritage.pair(${id},+this.value)">${candidates.map(x=>`<option value="${x.id}" ${x.id===peer?'selected':''}>${esc(x.name)} ${sex(x)} · ${x.talent} · ${x.mm} mm</option>`).join('')}<option value="0" ${peer?'':'selected'}>保育站借配 · 同种基础系 · 免费</option></select></label>
  ${!peer?'<small>借配亲本只记入家谱，不加入卡册。保育站提供普通基础系，不带首领家纹和特别色。</small>':near?'<strong class="warn">亲本有近亲关系。</strong>':''}
  <div class="res">${a.talent===b.talent?esc(a.talent)+' '+(rates[0]+rates[1])+'%':esc(a.talent)+' '+rates[0]+'%　·　'+esc(b.talent)+' '+rates[1]+'%'}　·　随机 ${mix.random}%${mix.blend?'　·　融合「'+esc(mix.blend)+'」 '+mix.fused+'%':''}</div>
  ${hatch10.preview(a,b,0,true)}
  <p>现有空位 ${space()} 个，${count?'这次可安置 '+count+' 枚卵。':'请先腾出空位。'}${count>0&&count<6?'空位少于 6 个，本次只产 '+count+' 枚。':''}完成后，${esc(a.name)} 退出繁育，仍会陪伴你至自然寿终。${peer?'配偶消耗 10 活力，休息 4 天。':''}</p>
  <div class="bar">${button('暂不繁育','closeBox()')}${count<6?button('扩建饲育房','heritage.expand('+id+','+peer+')'):''}
  ${count?button((ready?'确认爆种 · ':'选择这对 · ')+count+' 枚卵',(ready?'heritage.commit(':'heritage.pair(')+id+','+peer+(ready?')':',true)'),'au'):button('管理饲育架','studio.home()','main')}</div>`);
  if(ready)$('modalbody').scrollTop=$('modalbody').scrollHeight
 }
 function expand(id,pid){if(openNow(get(id)))space11.open('burst',()=>pair(id,pid))}
 function commit(id,pid){
  const a=get(id),count=Math.min(space(),6);
  if(!count||!openNow(a)||!$('modal').open)return;
  const g=grant(a),b=pid?get(pid):loan(g);if(!partner(a,b))return;
  if(!pid){S.next++;(S.loans8??=[]).push(g)}
  a.burst8=true;
  const kids=hatch10.clutch(a,b,0,count);
  if(pid){b.recover=8;b.energy-=10;log(b,'与'+a.name+'配对，留下 '+count+' 枚卵。')}
  log(a,'爆种繁育 · 与'+b.name+'留下 '+count+' 枚卵，退出繁育。');
  S.league.broods++;S.studio7.speed=0;focusBug(kids[0].id);nursery.clutch(kids)
 }
 return {span,start,migrate,left,last,openNow,due,available,info,book,reference,banner,meter,checkpoint,farewell,pair,expand,commit,findLoan}
})();
