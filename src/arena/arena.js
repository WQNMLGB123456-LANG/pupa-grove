function fightTrait(name){
 return ({
  '强颚':'钳制类招式角力 +11。','健壮':'每回合额外恢复 7 耐力。','灵巧':'侧闪类招式角力 +10。','先驱':'前两回合角力 +10。','磐根':'每次被推退的距离减少 8。','耐劳':'每个耗耐动作少花 7 耐力。','洞察':'克制时角力额外 +12。','韧性':'失衡时免除惩罚并回 18 耐力。','鎏金':'专属技角力 +10，冷却缩短一回合。','逆鳞':'落后至少 50 格时角力 +18。','踏风':'侧闪类招式取胜后，再追击 18 格。','铁壁':'首次将被推出界时守在边缘内 10 格，若更靠边则原地挡住。'
 })[name]||extraFightTrait(name)
}
function arena(id,cup=false){duelRing.open(id,!!cup)}
const duelRing=duelRingBuild();
function duelRingBuild(){
 const specials={
  rain:['虹光绕背',2,'得手后让对手失衡'],
  rhino:['铲角挑翻',0,'得手后额外推 18 格'],
  flat:['大颚钳制',3,'得手后扣对手 32 耐力'],
  bomb:['烟幕回避',2,'不会后退，得手后回 20 耐力'],
  herc:['巨角夹举',3,'得手多推 13 格并破坏蓄力'],
  goliath:['重甲突进',0,'免本轮失衡，落败只退 1/4'],
  saw:['锯齿牵引',3,'得手追回全部劣势再推退对手'],
  jewel:['镜光折返',1,'反制猛推时额外 +18 角力，落败只退一半']
 };
 const moves=[
  ['猛推',23,7,'压制钳制与蓄力，得手多推 8 格。'],
  ['架守',-13,-6,'抵挡猛推，落败只退一半，同时回耐。'],
  ['侧闪',17,0,'避过猛推，得手后追回一半劣势。'],
  ['钳制',21,2,'破解架守与侧闪，得手后扣对手 16 耐力。'],
  ['蓄力',-35,-12,'恢复耐力，下回合角力 +17。怕猛推和钳制。'],
  ['专属',34,12,'']
 ];
 const sigils=[
  'M3 5l7 7-7 7m9-14 7 7-7 7',
  'M12 3L4 6v6q0 5 8 10 8-5 8-10V6zM12 8v8',
  'M3 11h12l-5 5m5-5-5-5M17 5l5 6-5 6',
  'M9 3C0 9 4 15 12 18c8-3 12-9 3-15l1 6-4 4-4-4zM12 18v3',
  'M14 2L4 14h7l-1 8 10-12h-7z',
  'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z'
 ];
 const sv=i=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="${sigils[i]}"/></svg>`;
 const beats=[[3,4],[0],[0],[1,2,4],[],[]];
 const specialty=b=>{const s=specials[shapeOf(b)]||specials.rhino;return [spec(b).skill,s[1],s[2]]};
 const kind=(x,i)=>i===5?specialty(x.b)[1]:i;
 const act=(x,i)=>i===5?specialty(x.b)[0]:moves[i][0];
 const bill=(x,i)=>moves[i][1]-Number(x.b.talent==='耐劳'&&moves[i][1]>0)*7;
 const usable=(x,i)=>bill(x,i)<=x.stam&&(i!==5||!x.cd);
 const trained=b=>combat10.trained(b),stat=b=>combat10.base(b);
 const create=b=>({b,energy10:b.energy,cp10:combat10.score(b),base10:stat(b),stam:100,cd:0,stun:false,charged:false,wall:true});
 const moveName=(x,i)=>act(x,i)+(i===5?' · '+moves[kind(x,i)][0]:'');
 const initial=(a,b,cup)=>({a:create(a),b:create(b),limit:cup?cup10.rounds(b.stage10||0):9,turn:1,pos:0,prev:0,cup,history:[],over:false,lock:false,choice:0,time:S.time});
 let d=null,frameId=0;
 function spar(b){
    const sp=pick(Object.keys(SP)),sex=pick(['M','F']),base=SP[sp].base[+(sex==='F')];
    let best=null;
    for(let i=0;i<12;i++){
     const z={...b,id:0,sp,sex,line:pick(LINES.slice(0,6)),name:pick(['松风','岩角','火栗','青枫','石牙','黑曜']),stage:'adult',variant:rand(7),genes:basic(),talent:pick(traits),mark:'',quirk:pick(['好动','贪吃','谨慎','好奇']),jaw:rand(9)+1,energy:clamp(b.energy+rand(20)-6,28,100),mm:round(base*(.88+Math.random()*.39)),wins:0,loss:0,crowns:0};
     if(!best||Math.abs(stat(z)-stat(b)-2)<Math.abs(stat(best)-stat(b)-2))best=z
    }
    return best
 }
 function decide(g){
  const x=g.b;g.sky=cup10.roll(g);
  let choices=[0,0,0,1,2,3,3,4,5,5];
  if(g.cup)for(let n=0;n<4;n++)choices.push(x.b.fav10);
  if(x.stam<35)choices.push(1,4,4,4);
  if(x.charged)choices.push(0,3,5,5);
  if(g.pos>45)choices.push(2,2,5);
  if(g.a.stam<20)choices.push(3,3,3);
  if(x.b.quirk==='谨慎')choices.push(1,3);
  if(x.b.quirk==='好动')choices.push(0,2);
    g.adapt='';
  if(g.history.length>=2){
    const [last,prev]=g.history,common=kind(g.a,last.i);
    if(common===kind(g.a,prev.i)){
     const counter=[0,1,2,3,5].filter(i=>beats[kind(x,i)].includes(common)&&usable(x,i));
     if(counter.length){
       for(let n=0;n<10;n++)choices.push(pick(counter));
       g.adapt='你连续用了'+moves[common][0]+'类招式，对手正在提防。'
     }
    }
  }
  const pool=choices.filter(i=>usable(x,i)); 
  g.hint=pick(pool);
  const viable=pool.filter(i=>i!==g.hint);
  g.actual=viable.length&&Math.random()>1-(x.b.bluff10??22)/100?pick(viable):g.hint;
  if(!usable(g.a,g.choice))g.choice=usable(g.a,0)?0:1;
  g.stance=undefined;g.trial=ringTrial(g.turn,g.pos);
  g.start=performance.now();
 }
 function evaluate(x,i,their,timing,behind,n,venue,sky){
  const k=kind(x,i),a=x.b.talent,edge=beats[k].includes(their);
  let bonus=moves[i][2]+timing;
  const entries=[];
  function boost(n,why){bonus+=n;entries.push(`${why}${n>0?'+':''}${n}`)}
  if(x.charged)boost(17,'蓄力');
  if(x.stun)boost(-10,'失衡');
  if(edge)boost(15,'克制');
  if(a==='洞察'&&edge)boost(12,a);
  if(a==='强颚'&&k===3)boost(11,a);
  if(a==='灵巧'&&k===2)boost(10,a);
  if(a==='先驱'&&n<=2)boost(10,a);
  if(a==='逆鳞'&&behind>=50)boost(18,a);
  if(a==='鎏金'&&i===5)boost(10,a);
  if(i===5&&shapeOf(x.b)==='jewel'&&their===0)boost(18,'镜光');
  const weather=cup10.effect(sky,x,i,k,behind,edge);if(weather)boost(weather,cup10.sky(sky).split(" · ")[0]);
  const tile=venues[venue];
  if(tile.up===(tile.up===5?i:k))boost(8,tile.name);
  if(tile.down===(tile.down===5?i:k))boost(-6,tile.name);
  extraBoost(x,i,k,their,timing,behind,n,edge,boost,venue);
  let raw=stat(x.b)+bonus;
  return {k,entries,score:Math.round(Math.max(3,raw)*(.75+Math.random()*.5))};
 }
 function prepare(g,bonus){
  const {a,b,turn:n,choice:i,actual:j}=g;
  const l=evaluate(a,i,kind(b,j),bonus,-g.pos,n,g.venue,g.sky),r=evaluate(b,j,kind(a,i),rand(4)*4,g.pos,n,g.venue,g.sky);
  const params={a:a.b,b:b.b,i,j,k:l.k,l:r.k,left:l.score,right:r.score,venue:g.venue,offset:g.pos*.0145,
   stance:g.stance,aim:clamp((g.trial.flick?.report?.yaw||0)*Math.PI/180,-.6,.6)};
  return {params,l,r,physics:contact16.solve(params)}
 }
 function resolve(g,bonus,{l,r,physics}){
  const {a,b,turn:n,choice:i,actual:j}=g;
  const win=physics.margin===0?Math.random()<.5:physics.margin>0;
  const [w,y,wm,ym,ws,ys,direction]=win?[a,b,i,j,l,r,1]:[b,a,j,i,r,l,-1];
  const extra=[];
  const grapple=physics.grapple;
  if(grapple){
   const who=grapple.side===1?'我方':'对手';
   extra.push(who+grapple.name+'，维持 '+Math.round((grapple.end-grapple.start)*1000)+' 毫秒'+(physics.escape?'后脱扣':''))
  }
  physics.stats.forEach((v,i)=>{
   if(v.lost!=null)extra.push((i?'对手':'我方')+'失足'+(v.planted!=null?'，'+Math.round((v.planted-v.lost)*1000)+' 毫秒后重新抓地':''))
  });
  const support={horn:'头角',chest:'前胸',jaw:'大颚',shell:'甲壳',head:'头部'};
  physics.stats.forEach((v,i)=>{
   if(v.braced>.03)extra.push((i?'对手':'我方')+'前足借力于'+(i?'我方':'对手')+(support[v.restOn]||'甲壳'))
  });
  if(physics.follow>=0)extra.push('接触后'+contact16.followups[physics.follow][0]);
  if(a.b.talent==='健壮'&&a.stam-bill(a,i)<100)l.entries.push('健壮回耐');
  if(b.b.talent==='健壮'&&b.stam-bill(b,j)<100)r.entries.push('健壮回耐');
  if(a.b.talent==='耐劳'&&bill(a,i)>0)l.entries.push('耐劳省力');
  if(b.b.talent==='耐劳'&&bill(b,j)>0)r.entries.push('耐劳省力');
  for(let [x,move] of [[a,i],[b,j]]){
   x.stam=clamp(x.stam-bill(x,move)+(x.b.talent==='健壮'?7:0));
   x.stun=false;x.charged=move===4;
   x.cd=move===5?(x.b.talent==='鎏金'?1:2):Math.max(0,x.cd-1);
  }
  let past=g.pos*direction,gap=Math.abs(physics.margin);
  let amount=physics.amount;
  if(physics.hit===null)extra.push('双方错开，未发生推挤');
  else {
   if(wm===0)amount+=8;
   if(wm===1)amount-=6;
   if(wm===4)amount=8;
   if(ws.k===2&&past<0){amount+=Math.round(-past/2);extra.push('夺回地盘')}
   if(ws.k===2&&w.b.talent==='踏风'){amount+=18;extra.push('踏风追击');ws.entries.push('踏风追击')}
   if(wm===3){y.stam=clamp(y.stam-16);extra.push('钳制耗耐')}
   let stumble=gap>=26;
   if(wm===5){
    switch(shapeOf(w.b)){
     case 'rain':stumble=true;break;
     case 'rhino':amount+=18;extra.push('铲角追加');break;
     case 'flat':y.stam=clamp(y.stam-32);extra.push('耗耐 32');break;
     case 'bomb':w.stam=clamp(w.stam+20);extra.push('回耐 20');break;
     case 'herc':amount+=13;if(y.charged){y.charged=false;extra.push('蓄力中断')}break;
     case 'saw':if(past<0){amount-=past;extra.push('牵回中线')}break;
    }
   }
   if(win&&g.trial.mode===3&&bonus>=15){const more=bonus===18?12:6;amount+=more;extra.push('挑角多推 '+more);l.entries.push('挑角推进 +'+more)}
   if(win&&g.trial.mode===4&&g.trial.press.extra){
    const n=g.trial.press.extra;amount+=n;extra.push('满力追推 '+n);l.entries.push('连打追推 +'+n)
   }
   if(ys.k===1){amount=Math.ceil(amount/2);extra.push('架守减退')}
   if(ym===5&&shapeOf(y.b)==='bomb'){amount=0;extra.push('烟幕避开')}
   if(ym===5&&shapeOf(y.b)==='goliath'){amount=Math.ceil(amount/4);stumble=false;extra.push('重甲稳住')}
   if(y.b.talent==='磐根'&&amount){amount=Math.max(0,amount-8);extra.push('磐根减退');ys.entries.push('磐根减退')}
   if(stumble){
     if(y.b.talent==='韧性'){y.stam=clamp(y.stam+18);extra.push('韧性回耐');ys.entries.push('韧性回耐')}
     else {y.stun=true;extra.push('失衡')}
   }
   amount=extraResult({g,a,b,w,y,wm,ym,ws,ys,n,i,j,win,past,gap,extra,amount,l,r});
   if(y.b.talent==='铁壁'&&y.wall&&past+amount>=100){
    amount=Math.max(0,90-past);y.wall=false;extra.push('铁壁救场');ys.entries.push('铁壁救场')
   }
  }
  g.prev=g.pos;
  g.pos=clamp(g.prev+amount*direction,-100,100);
  const over=Math.abs(g.pos)===100||n>=g.limit;
  const won=g.pos===0?win:g.pos>0;
  if(g.history[0]?.physics){delete g.history[0].physics.frames;delete g.history[0].landing;
   if(g.history[0].physics.grapple)delete g.history[0].physics.grapple.path}
  const landing=contact16.landing(physics,+win,Math.abs(g.pos)===100);
  const duration=landing&&!reduceMotion?Math.round(.7375*1280+landing.duration*1000):1280;
  if(landing?.overturn&&!landing.exit)extra.push((win?'对手':'我方')+'侧翻复位');
  const last={physics,landing,duration,sky:g.sky,n,i,j,win,l,r,bonus,trial:g.trial.title,amount:Math.abs(g.pos-g.prev),extra};
  g.history.unshift(last);
  if(over){g.over=true;g.won=won}
  else g.turn++;
  return last
 }

 function live(){return d&&$('duelStage')&&$('modal').open&&get(d.a.b.id)===d.a.b&&d.time===S.time}
 function pickAction(i){
  if(!live()||d.over||d.lock||d.trial.step||!usable(d.a,i))return;
  d.choice=i;d.stance=undefined;drawChoices();
 }
 function setStance(i){
  if(!live()||d.over||d.lock||d.trial.step||!contact16.stances[i])return;
  d.stance=i;stanceView();$('stance16').children[i].focus({preventScroll:true})
 }
 function stanceView(){
  const choice=d.stance??contact16.auto(d.a.b,d.choice,kind(d.a,d.choice));
  $('stance16').innerHTML=contact16.stances.map(([name,tip],i)=>`<button type="button" title="${tip}" aria-pressed="${choice===i}" onclick="duelRing.setStance(${i})">${name}</button>`).join('');
  $('ground16').textContent=contact16.grounds[d.venue][0]+'　'+contact16.stances[choice][1]
 }
 function settle(t,tip){
  d.lastTrial=t;d.lock=true;
  const plan=prepare(d,t.points),p=plan.physics;
  if(reduceMotion||p.hit===null||p.hit>.64){commit(plan,tip);return}
  const h={physics:p,i:d.choice,j:d.actual,win:true,l:plan.l,r:plan.r,notes:[[],[]],extra:[],amount:0};
  const preview={...d,launch:0,prev:d.pos,history:[h]};
  d.clash={plan,tip,preview,clock:0,stop:(p.hit+.02)*1280,stamp:performance.now()};
  for(const el of $('duelControls').querySelectorAll('button'))el.disabled=true
 }
 function clinch(now){
  const c=d.clash,p=c.plan.physics;
  const delta=document.hidden?0:clamp(now-c.stamp,0,135);
  c.stamp=now;
  if(c.clock<c.stop){
   c.clock=Math.min(c.stop,c.clock+delta);
   if(c.clock<c.stop)return;
   c.remaining=1750;
   ringSound('impact',0);
   const label={jaw:'大颚',horn:'头角',head:'头部',chest:'胸角',shell:'甲壳'};
   const prompt=$('clinch17');prompt.hidden=false;
   const rect=prompt.getBoundingClientRect();
   if(rect.bottom>innerHeight-8||rect.top<0)prompt.scrollIntoView({block:'center',behavior:'instant'});
   $('contact17').textContent=label[p.parts[0]]+' 抵住对方'+label[p.parts[1]];
   $('duelMsg').textContent='选择接触后的动作，或保持原招';
  }else c.remaining-=delta;
  $('clock17').style.transform='scaleX('+Math.max(0,c.remaining/1750)+')';
  if(c.remaining<=0)follow(-1)
 }
 function follow(move){
  const c=d?.clash;
  if(!c||!live()||c.clock<c.stop||![-1,0,1,2].includes(move))return;
  d.clash=null;$('clinch17').hidden=true;
  if(move>=0)c.plan.physics=contact16.solve({...c.plan.params,follow:move});
  commit(c.plan,c.tip,c.stop)
 }
 function commit(plan,tip,elapsed=0){
  const h=resolve(d,d.lastTrial.points,plan);
  d.a.lastPush=d.pos-d.prev;d.b.lastPush=-d.a.lastPush;
  h.notes=[h.l,h.r].map((v,i)=>v.entries.filter(z=>z.startsWith((i?d.b:d.a).b.talent)));
  if(d.over){
    $('restartDuel').hidden=true;
    if(d.wild)d.result=d.wild.finish(d.won);
    else {d.result=finishDuel(d.a.b,d.b.b,d.won,d.cup,d.history);render()}
  }
  d.launch=performance.now()-elapsed;d.impact=elapsed>0;
  $('duelEffects').innerHTML=[d.a,d.b].map((f,i)=>{
   const note=h.notes[i].join(' · '),v=i?h.r:h.l;
   return `<div class="burst ${note?'proc':''}" style="--rune:${runeTone(f.b.talent)[0]}"><b>${act(f,i?h.j:h.i)}　${v.score}</b>${note?`<strong>${ringRune(f.b.talent)}${esc(note)}</strong>`:v.entries.some(s=>s.startsWith('克制'))?'<span>克制 +15</span>':''}</div>`
  }).join('')+`<div class="vsPop">${h.bonus===18?'完美！':h.bonus>=9?'命中':'角力'} +${h.bonus}</div>`;
  $('duelRead').innerHTML=recap(h);
  $('duelMsg').textContent=`${act(d.a,h.i)}　${h.l.score} 比 ${h.r.score}　${act(d.b,h.j)}　接触 ${signedStock(h.physics.edge)}`;
  for(let el of $('duelControls').querySelectorAll('button'))el.disabled=true;
  h.tip=tip;
 }
 function recap(h){
  const p=h.physics;
  const note=[...h.notes.flat(),...h.extra.filter(a=>/^(挑角多推|满力追推|我方前足|对手前足)/.test(a))].join(' · ');
  return `<b class="duel-${h.win?'good':'bad'}">${h.win?'我方':'对手'}${h.amount?'推进 '+h.amount+' 格':'被挡住了'}</b>　${contact16.label(p)} · ${h.trial} +${h.bonus}${note?'　✦ '+esc(note):''}`
 }
 function choose(cup){
  const roster=S.list.filter(adult),npc=cupOpponent();
  if(cup&&!npc)cup=false;
  const rival=cup?`<div class="duelRival">${pic(npc,72)}<div><b>对手　${esc(npc.keeper)}的${esc(npc.name)} · ${spec(npc).name}　${combat10.badge(npc)}</b><small>本站奖励 ${npc.prize10} 币 · ${npc.mm} mm　${specialty(npc)[0]}　${npc.talent}　训练 +${trained(npc)}</small>${npc.hint} ${button(cup10.boss(npc.stage10)?"查看赛程":"更换路线","season()")}</div></div>`:'';
  modal('甲虫相扑　/　选择选手',`<section class="duelList">
   <div class="duelTabs">${button('自由切磋','arena(undefined,false)',cup?'':'main')}${button(npc?'林间杯 · '+cup10.title(S.league.rung):'本季已夺冠','season()',cup?'main':'',!npc)}${button('五种玩法练习','duelRing.drill(0)','practice')}</div>
   ${rival}
   <div class="duelBanners">${venues.map((v,i)=>`<div title="${v.plus} / ${v.minus}"><canvas width="312" height="156" data-ring="${i}"></canvas><b>${v.name}</b></div>`).join('')}</div>
   <div class="moveIntro11"><p>出场后掷骰决定场地。击退 100 格或在第 ${cup?cup10.rounds(npc.stage10):9} 回合结束时领先即可获胜。每场消耗 10 活力。</p>${button("招式观摩","attack11.demo()")}</div>
   <div class="duelGrid">${roster.map(b=>`<article class="duelChoice">${pic(b,80)}<div class="grow"><b>${esc(b.name)} ${sex(b)}　<small>${spec(b).name}</small></b><div class="${b.energy<25?'warn':''}">${combat10.badge(b)}　活力 ${b.energy}　${b.wins||0} 胜</div><span>${ringRune(b.talent)}${b.talent} · ${specialty(b)[0]}</span></div>${button('出场',`arena(${b.id},${cup})`,'main')}<small>${cup&&cup10.underdog(combat10.score(b),combat10.score(npc))?"✧ 爆冷奖金 +40　":""}${fightTrait(b.talent)}</small></article>`).join('')||'<p>等你有了成虫，再来参加比赛吧。</p>'}</div></section>`,'wide');
  document.querySelectorAll('[data-ring]').forEach(c=>c.getContext('2d').drawImage(venueArt(+c.dataset.ring),240,0,960,480,0,0,312,156))
 }
 function open(id,cup){
  cancelAnimationFrame(frameId);const a=get(id);d=null;
  if(!adult(a))return choose(cup);
  const b=cup?cupOpponent():spar(a);
  if(!b)return choose(false);
  const g=d=initial(a,b,cup);d.venue=rand(6);ringSound('dice');
  venueRoll(d.venue,()=>{if(d===g&&get(id)===a&&!d.started){d.started=true;begin()}})
 }
 // Field challenges use the exact animal seen in the habitat. They never settle a league match.
 function hunt(id,wild){
  const a=get(id);
  if(!adult(a))return;
  cancelAnimationFrame(frameId);practice=null;
  d={...initial(a,wild.b,false),wild,venue:wild.venue,started:true};
  ringSound('snap');begin()
 }
 function begin(){
  const v=venues[d.venue];
  decide(d);
  modal(`<span class="dhTitle">${icon(d.wild?'leaf':'trophy')}${d.wild?'野采 · 稀有挑战':d.cup?'林间杯 · '+cup10.title(S.league.rung):'自由切磋'}<span> / </span>${v.name}</span>`,`<div class="duelWrap">
   <div id="duelHeads"></div>
   <div class="duelArt"><canvas width="1440" height="480" id="duelStage" aria-label="我方在左侧，击退对手 100 格获胜"></canvas>
    <div class="vBuffs"><span>${v.plus}</span><span>${v.minus}</span></div>
    ${sumo15.controls()}<div id="duelScore"></div><div id="duelEffects" aria-live="polite"></div></div>
   <div id="playback16" hidden>
    <button id="pause16" type="button">暂停</button>
    <input id="seek16" aria-label="拖动回看本回合" type="range" min="0" max="1280" step="1">
    <button id="touch16" type="button">停在接触</button>
    <button id="moment19" type="button" title="暂停在发力或失去支撑的一刻">关键帧</button>
    <div id="phase19"></div>
   </div>
   <div id="clinch17" hidden>
    <div><b id="contact17"></b><small>按 1 / 2 / 3 变招，超时沿用原招</small><i id="clock17"></i></div>
    ${contact16.followups.map(([name,desc],i)=>`<button type="button" onclick="duelRing.follow(${i})"><b>${i+1}　${name}</b><small>${desc}</small></button>`).join('')}
   </div>
   <div id="duelControls"></div>
   <div class="duelGuide"><details><summary>玩法与特性</summary><div id="duelRules"></div></details><details><summary>回合记录</summary><div id="duelLog"></div></details></div></div>`,'wide');
  $('dtitle').insertAdjacentHTML('afterend',`<div class="ringTools"><button id="restartDuel" onclick="duelRing.restart()" title="保留场地与对手，从第一回合重新开始">${icon('restart')}重开本场</button><button id="ringMute" onclick="duelRing.mute()">音效${S.audio?'开':'关'}</button></div>`);
  drawHud();
  const camera=sumo15.mount($('duelStage'),d,kind);
  function frame(now){
   if(!camera.connected||!live()){camera.stop();return}
   if(d.clash){
    const frozen=d.clash.clock>=d.clash.stop;
    clinch(now);
    if(!frozen||!d.clash){camera.paint(now);d.painted=now}
    frameId=requestAnimationFrame(frame);return
   }
   if(d.lock&&now-d.launch>=1280*(d.history[0].physics.hit??2)&&!d.impact){d.impact=true;ringSound('impact',d.history[0].notes.flat().length)}
   if(d.lock&&now-d.launch>(d.history[0].duration||1280)){
     d.lock=false;if(!d.over)decide(d);else if(d.won)ringSound('victory');
     drawHud();$('duelEffects').innerHTML=''
   }
   if(!d.lock&&!d.over){
     runTrial(d.trial,now)
   }
   if(d.lock||!d.painted||now-d.painted>36){camera.paint(now);d.painted=now}
   frameId=requestAnimationFrame(frame)
  }
  frameId=requestAnimationFrame(frame);
 }
 function restart(){
  if(!live()||d.over)return;
  cancelAnimationFrame(frameId);
  const {a,b,cup,venue}=d;
  d={...initial(a.b,b.b,cup),venue,started:true,wild:d.wild};
  begin();
  $('duelRead').textContent='本场已重开，场地和对手保持不变。'
 }
 function mute(){S.audio=!S.audio;save();$('ringMute').textContent='音效'+(S.audio?'开':'关');ringSound('tap')}
 function drawHud(){
  const h=d.history[0],{a,b,turn,pos}=d;
  function head(x){
   let t=x.b.talent;
   return `<div class="duelName"><b>${esc(x.b.name)} ${sex(x.b)}</b><small>${spec(x.b).name} · 战力 ${x.cp10}</small><span style="color:${runeTone(t)[0]}" title="${fightTrait(t)}">${ringRune(t)}${esc(t)}</span><strong>${x.stun?'失衡 −10 ':''}${x.charged?'蓄力 +17 ':''}${traits10.status(x)}${trained(x.b)?'训练 +'+trained(x.b):''}</strong></div><div class="duelStam"><small>耐力 ${x.stam}</small><div><i style="width:${x.stam}%"></i></div></div>`
  }
  $('duelHeads').innerHTML=`<div class="duelLeft">${head(a)}</div><div class="duelRound"><b>${pad(turn)}</b> / ${pad(d.limit)}<small>${turn===d.limit?'决胜回合':'回合'}</small></div><div class="duelRight">${head(b)}</div>`;
  $('duelScore').innerHTML=`<span>我方余 ${100+pos}</span><div><b>${!pos?'中线对峙':(pos>0?'我方':'对手')+'领先 '+Math.abs(pos)+' 格'}</b><div class="duelLine"><i style="left:${50+pos*.5}%"></i></div></div><span>对手余 ${100-pos}</span>`;
  if(d.over){
    const again=d.cup&&d.won;
    $('duelControls').innerHTML=`<div class="duelEnd"><h3 class="duel-${d.won?'good':'bad'}">${d.won?'胜利':'惜败'}　·　${Math.abs(pos)===100?'出界判定':!pos?'末轮决胜':'场地判定'}</h3><div>${esc(d.result)}</div><small>${recap(h)}</small>
    <div class="duelTabs">${d.wild?d.wild.actions(d.won,a.b.id):((again?button('回饲育室','closeBox()'):button('换一只',`arena(undefined,${d.cup})`))+(again?(cupOpponent()?button('前往下一站','season()','main'):button('查看荣誉册','season(2)','main')):button('再来一场',`arena(${a.b.id},${d.cup})`,'main')))}</div></div>`
  }else{
    $('duelControls').innerHTML=`${cup10.banner(d)}<div class="duelIntel"><b id="duelMsg">对手意图　${moveName(b,d.hint)} <small>可能变招</small></b><span id="duelRead">${d.adapt||(h?recap(h):'先选招，再看白针。第二击会反向提速。')}</span></div>
    <div id="duelChoices"></div><div id="duelDesc"></div>
    <div class="drive16"><div id="stance16" role="group" aria-label="发力姿势"></div><span id="ground16"></span></div>${trialMarkup(d.trial)}`;
    drawChoices();trialView(d.trial);
  }
  $('duelRules').innerHTML=`<p>推退 100 格出界。第 ${d.limit} 回合结束时领先者胜，平手取末轮胜方。${d.wild?'野采挑战不扣活力，不计入战绩或股市。':'每场消耗 10 活力。'}</p>${trialRules}
  <p>猛推克钳制、蓄力。钳制克架守、侧闪、蓄力。架守和侧闪克猛推。克制 +15 角力，对手有 ${d.b.b.bluff10??22}% 的变招机会。连用两次同类招式容易被针对。</p>
  ${d.cup?"<p>第 1、4、7、10、13 回合必有临场变化，其余回合有 1/6 概率。招式旁的金星表示按当前意图预计能得到临场加成。变招可能改变克制关系。</p>":""}
  <p>选招会推荐发力姿势，第一次操作前可以改。直推靠足下抓地，挑举要先把角送到对方下方，侧拧能错开中线或挣脱。六处场地的摩擦力和阻力不同。根据重心推进、抬升、倾倒与打滑，接触最多改变双方分差 23 点。完全错开时只消耗本回合动作，不推进也不触发碰撞效果。看回合记录可以复盘。</p>
  <p>数字 1 至 6 选招。场地同时影响双方，专属技按招式类型及专属修正叠加。角力在各项加成后随机浮动 ±25%。再计入接触修正。同分随机分胜负，最终分差达到 26，落败方下轮失衡 −10，专属技用后冷却两轮。</p>
  ${[a,b].map(x=>`<p><b>${esc(x.b.name)}　${x.b.mm} mm · 上场活力 ${x.energy10} · 战力 ${x.cp10} · 基础角力 ${x.base10}</b><br>${specialty(x.b)[0]}（${moves[specialty(x.b)[1]][0]}）　${specialty(x.b)[2]}。${attack11.desc(x.b)}<br>${esc(x.b.talent)}　${fightTrait(x.b.talent)}</p>`).join('')}`;
  $('duelLog').innerHTML=d.history.map(h=>`<div><b>第 ${h.n} 回合　${act(a,h.i)} ${h.l.score} 比 ${h.r.score} ${act(b,h.j)}</b><br>${cup10.sky(h.sky)?cup10.sky(h.sky)+"　":""}${recap(h)}<br>发力　${contact16.stances[h.physics.stance][0]} 对 ${contact16.stances[h.physics.rival][0]}　接触修正 ${signedStock(h.physics.edge)}　最终分差 ${signedStock(h.physics.margin)}（我方视角）${h.tip?'<br>操作　'+esc(h.tip):''}${h.l.entries.length?'<br>我方　'+h.l.entries.join(' · '):''}${h.r.entries.length?'<br>对手　'+h.r.entries.join(' · '):''}${h.extra.length?'<br>效果　'+h.extra.join(' · '):''}</div>`).join('')||'比赛结束第一回合后，这里会显示双方的特性、场地和克制加成。'
 }
 function drawChoices(){
  stanceView();
  const x=d.a,hint=kind(d.b,d.hint),m=kind(x,d.choice),i=d.choice,v=venues[d.venue];
  const mod=j=>8*Number(v.up===(v.up===5?j:kind(x,j)))-6*Number(v.down===(v.down===5?j:kind(x,j)));
  $('duelChoices').innerHTML=moves.map((a,k)=>{
    const use=usable(x,k),cost=bill(x,k),power=mod(k),boost=cup10.effect(d.sky,x,k,kind(x,k),-d.pos,beats[kind(x,k)].includes(hint));
    return `<button ${use?'':'disabled'} class="duelMove${boost&&use?" weatherMove":""}${k===i?' selected':''}${k===5?' duelSpec':''}" onclick="duelRing.pickAction(${k})" aria-pressed="${k===i}">
      <b>${sv(k)}${act(x,k)}</b><small>${k===5&&x.cd?'冷却 '+x.cd+' 轮':!use?'耐力不足':`${cost>0?'−':'+'}${Math.abs(cost)} 耐力`}${power?` <em class="${power>0?'duel-good':'duel-bad'}">${power>0?'↑':'↓'}${Math.abs(power)}</em>`:''}</small></button>`
  }).join('');
  const bonus=beats[m].includes(hint),bad=beats[hint].includes(m),boost=cup10.effect(d.sky,x,i,m,-d.pos,bonus);
  $('duelDesc').innerHTML=`<b class="${bonus?'duel-good':bad?'duel-bad':''}">${bonus?'预判克制 +15':bad?'可能被克制':'正面角力'}${mod(i)?'　场地 '+signedStock(mod(i)):''}${boost?"　"+cup10.sky(d.sky).split(" · ")[0]+" +"+boost:""}</b><span>${i===5?`${moves[m][0]}类 · ${specialty(x.b)[2]}。`:moves[i][3]}</span>`
 }
 const trialRules=`<p><b>均势 · 双重交锋</b>　相差不到 20 格。白针冲过金区时点击或按空格，第二击反向提速 75%。每击金区 +9、绿区 +4。反冲有三次经过金区的机会。</p>
 <p><b>优势 · 封堵退路</b>　领先 20–69 格。按住轨道拖动金钳，或用 A、D / 左右键追踪青虫。覆盖时间达到八成可拿满分。</p>
 <p><b>劣势 · 闪身反制</b>　落后 20–69 格。看三次来招，向左按右，向右按左，正面按上。答对一次 +6，超时算失手。</p>
 <p><b>场边 · 挑角翻身</b>　相差至少 70 格，优先进入挑角。青色菱形预测撞击时红虫的位置。点落点再按「挑起」，也可向后拖金虫松手发射，或用方向键与回车。方向和距离各占 9 分。赢下角力时，15 分起多推 6 格，满分多推 12 格。</p>
 <p><b>角力 · 爆发连打</b>　第 2、6、10 回合，未到场边时触发。第一次按下开始倒计时。连续按空格、F、J 或点任一连打区，每一下都积累力气，按住不连发。满力可得 18 分，每多两击再加 1 格胜时推进，最多加 6 格。</p>`;
 let practice=null;
 function drill(mode=0,turn=1){
  cancelAnimationFrame(frameId);d=null;const t=practice=ringTrial(turn,[0,45,-45,-80,0][mode],mode);
  modal('相扑训练场',`<section class="duelDrill"><div class="duelTabs practiceGames">${ringTitles.map((s,i)=>button(ringStances[i]+' · '+s,`duelRing.drill(${i},${turn})`,mode===i?'main':'')).join('')}</div>
  <div class="duelTabs practiceSpeeds">${[1,5,9,13].map(n=>button(['开局','中盘','决胜','巅峰'][(n-1)/4]+' · '+n+' 回合',`duelRing.drill(${mode},${n})`,turn===n?'main':'')).join('')}</div>
  ${trialMarkup(t)}
  <div id="practiceResult" role="status">${mode===0?'单程 '+t.slow+' 毫秒 → '+t.fast+' 毫秒。第一下不限时，留意反向冲刺。':'练习不消耗活力，也不影响战绩或股价。'}</div>
  <div class="duelTabs">${button('返回选手席','arena()')}${button('重新练习',`duelRing.drill(${mode},${turn})`,'main')}</div>
  <div class="trainingRead">${trialRules.replaceAll('</b>　','</b>')}</div></section>`,'wide');
  trialView(t);
  function update(now){
    if(!training()||t!==practice)return;
    runTrial(t,now);
    if(!t.done)frameId=requestAnimationFrame(update)
  }
  frameId=requestAnimationFrame(update)
 }
 function training(){return !!(practice&&!practice.done&&$('practiceResult')&&$('modal').open)}
 function activeTrial(){return training()?practice:live()&&!d.lock&&!d.over?d.trial:null}
 function lockChoices(t){
   if(t!==practice&&t.step)for(const el of document.querySelectorAll('#duelChoices button,#stance16 button'))el.disabled=true
 }
 function runTrial(t,now){
   if(document.hidden||t.done||t.sleep)return;
   trialTick(t,now);
   if(!t.until||now<t.until)return;
   const engine=trialEngine(t);
   if(engine){engine.stop(t);complete(t)}
   else input(-1)
 }
 function trialDetail(t){
   if(t.mode===0)return t.marks.map((p,i)=>t.grades[i]+' +'+p).join(' / ');
   if(t.mode===1)return '封堵 '+Math.round(100*t.block.held/t.period)+'%';
   if(t.mode===3)return flickGame.detail(t);
   if(t.mode===4)return t.press.count+' 击 · '+(t.press.power>=1?'满力':'蓄力 '+Math.round(100*t.press.power)+'%')+(t.press.extra?' · 胜时多推 '+t.press.extra+' 格':'');
   return t.grades.join(' / ')
 }
 function complete(t){
   if(t.done||activeTrial()!==t)return;
   t.done=true;
   const tip=trialDetail(t);
   if(t.mode===2)trialView(t);
   if(t.mode===0){
     const pin=$('duelPin');
     if(t.shown)pin.style.left=(t.shown.x*100)+'%';
     $('duelHit').textContent='已交锋'
   }
   $('qScore').textContent='角力 +'+t.points;
   $('qPrompt').textContent=tip;
   $('qTime').style.transform='scaleX(0)';
   for(const el of document.querySelectorAll('.quick button'))el.disabled=true;
   if(t===practice){
     $('practiceResult').textContent=(t.points===18?'完美！':t.points>=9?'命中！':'再试一次。')+'　得分 '+t.points+' / 18　·　'+tip;
   }else settle(t,tip)
 }
 function input(n){
   const t=activeTrial();if(!t||trialEngine(t)||t.sleep||t.done)return;
   const now=performance.now(),prev=t.step,points=t.points;
   if(t.until&&now>=t.until)n=-1;
   const end=ringStep(t,now,n);
   if(t.step===prev)return;
   ringSound(t.points>points?'tap':'miss',t.step);
   if(end)return complete(t);
   if(!reduceMotion)document.querySelector('.qScreen').animate([{filter:'brightness(1.55)'},{filter:'brightness(1)'}],150);
   trialView(t);trialTick(t,now);lockChoices(t)
 }
 function play(key=3){input(key)}
 function dispatch(method,e){
   const t=activeTrial();if(!t||t.sleep||document.hidden||t.done||e.target.closest?.('#playback16'))return false;
   const engine=trialEngine(t);
   if(!engine)return false;
   const started=t.step>0;
   if(!engine[method](t,e))return false;
   if(!started&&t.step)lockChoices(t);
   if(e.cancelable)e.preventDefault();
   return true
 }
 function pressHit(e){
   const target=e.target.closest('[data-hit]');
   if(target&&!target.disabled)input(+target.dataset.hit)
 }
 document.addEventListener('pointerdown',e=>{
   if(e.button===0&&(e.isPrimary||e.target.closest('.palm11'))&&!dispatch('down',e))pressHit(e)
 });
 document.addEventListener('pointermove',e=>dispatch('move',e));
 for(const event of ['pointerup','pointercancel'])document.addEventListener(event,e=>dispatch('up',e));
 document.addEventListener('click',e=>{if(e.detail===0){if(e.target.closest('.palm11,#flickLaunch'))dispatch('down',e);else pressHit(e)}});
 document.addEventListener('keydown',e=>{
   if(d?.clash&&!e.repeat&&!e.isComposing&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&/^[123]$/.test(e.key)&&live()){
    e.preventDefault();follow(Number(e.key)-1);return
   }
   if(e.target.closest?.('#playback16')||!activeTrial()||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.repeat&&/^(Arrow|Key[AWSD]|Space|Enter|NumpadEnter)/.test(e.code)){e.preventDefault();return}
   if(dispatch('down',e))return;
   const n=['ArrowLeft','ArrowUp','ArrowRight','Space'].indexOf(e.code);
   if(n>=0){e.preventDefault();if(!e.repeat)input(n)}
   if(/^[1-6]$/.test(e.key)&&!training()&&!e.repeat){e.preventDefault();pickAction(+e.key-1)}
 });
 document.addEventListener('keyup',e=>dispatch('up',e));
 function clearHeld(){
   const t=activeTrial();if(!t)return;
   if(t.block){t.block.left=t.block.right=false;t.block.pointer=null}
   if(t.flick){t.flick.keys.clear();t.flick.pointer=null}
 }
 window.addEventListener('blur',clearHeld);
 document.addEventListener('visibilitychange',()=>{
   const t=activeTrial();if(!t)return;
   if(document.hidden){clearHeld();t.sleep=performance.now()}
   else if(t.sleep){const gap=performance.now()-t.sleep;t.start+=gap;if(t.until)t.until+=gap;t.sleep=0;t.shownAt=-Infinity}
 });
 return {open,hunt,pickAction,setStance,follow,play,drill,mute,restart}
}
