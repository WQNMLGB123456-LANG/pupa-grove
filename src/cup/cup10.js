// Stable draws for the 15 entrants in a season. No NPC data from imported saves
// is interpolated into a card or used to decide the prize.
const cup10=(()=>{
 const stage=['林缘初试','溪谷追逐','橡林擂主','苔岩狭路','萤火夜场','月湾擂主','云海之上','风暴山脊','树冠决赛'];
 const aliases='青柠 墨岩 朔风 阿栗 月轮 雨声 乌梅 琥珀 赤豆 野火 松针 流星 青砚 暮岚 孤峰 闪电 白露 幽蓝 鼓点 小满 雷鸣 雪松 酒红 晨霜 飞刃 木槿 栗壳 云渡 石榴 藤甲'.split(' ');
 const keepers='白川 老周 棠姐 林野 雨桐 胡叔 顾南 阿秋 萤生 林墨 松井 山岚 小夏 何老师 安然 春晓 许晴 竹里 辛夷 叶千'.split(' ');
 const style=[
 ['抢攻',0,'偏爱猛推，用架守或侧闪反制。'],['固守',1,'常用架守回耐，试试用钳制打开局面。'],
 ['游走',2,'擅长侧闪，用钳制限制它的脚步。'],['锁颚',3,'频繁钳制，预判它出手时猛推。'],
 ['蓄爆',4,'偏爱蓄力，压住它的蓄力回合。'],['奇招',5,'偏爱专属技，留意招式类型和冷却。']
 ];
 const rewards=[80,100,165,125,150,240,185,230,460];
 const title=r=>'第 '+(r+1)+' 站 · '+stage[r],boss=r=>r%3===2,total=l=>l.legacy10?3:9;
 const rounds=r=>9+2*Math.floor(r/3);
 function setup(l){
  const old=!Number.isInteger(l.seed10)||l.seed10<=0||l.seed10>0xffffffff;
  if(old)l.seed10=1+rand(0xffffffff);
  l.legacy10=l.rung===3&&(old||l.legacy10===true);
  const path=Array.isArray(l.path10)?l.path10:[];
  l.path10=stage.map((_,i)=>!boss(i)&&path[i]===1?1:0);
  return l
 }
 function makeDraw(seed){
  let state=seed;
  const roll=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(n*state/4294967296)};
  const rnd=a=>a[roll(a.length)],take=a=>a.splice(roll(a.length),1)[0];
  const pool=Object.keys(SP),more=[...aliases],who=[...keepers],normal=[...traits],rare=[...elite];
  return stage.map((_,r)=>{
   const chief=boss(r),pair=[];
   for(let side=0;side<(chief?1:2);side++){
    const sp=take(pool),sex=roll(4)===0?'F':'M',trait=take(chief||side&&r>=3||r>=6&&roll(2)?rare:normal);
    const styleId=(side?pair[0].style10+1+roll(5):roll(6))%6;
    const [type,fav,hint]=style[styleId],base=SP[sp].base[+(sex==='F')];
    const strength=r/8,adv=side||chief,ratio=.92+.21*strength+roll(8)/100+(adv?.105:0);
    const train10=Math.min(4,Math.floor(.45*r)+Number(adv));
    const genes={...basic(),h:rnd(Object.keys(colors).slice(0,chief?13:side?10:6))+'N',p:rnd(Object.keys(coat))+'N'};
    pair.push({...example(sp,sex),id:10000000+(seed%50000)*20+r*2+side,name:take(more),keeper:take(who),
      mm:round(base*ratio),age:4+roll(15),quirk:rnd(characters),mark:r>4&&adv&&roll(3)===0?'坚韧':'',jaw:4+roll(6),
      energy:Math.min(100,74+roll(7)+r*3+(adv?12:0)),variant:roll(7),talent:trait,line:rnd(LINES),gen:1+roll(4),genes,
      wins:2*r+(adv?4:0),loss:roll(5),crowns:chief?Math.floor(r/3):0,train10,style10:styleId,fav10:fav,stage10:r,side10:side,
      bluff10:14+Math.floor(r/3)*4+(adv?6:0),type10:type,hint,prize10:Math.round(rewards[r]*(side?1.4:1))})
   }
   return pair
  })
 }
 let cache=null,seed=0;
 function opponents(r){
  const l=S.league;
  if(!l.seed10)setup(l);
  if(l.seed10!==seed||!cache){cache=makeDraw(l.seed10);seed=l.seed10}
  return r>=total(l)?[]:cache[r]||[]
 }
 function opponent(r,side=S.league.path10?.[r]){
  const a=opponents(r);return a[side]||a[0]||null
 }
 function select(side){
  const l=S.league,r=l.rung;
  if(!opponents(r)[side])return;
  l.path10[r]=side;render();arena(undefined,true)
 }
 const underdog=(p,q)=>q-p>=70?40:0;
 const weather=[
  ['落叶','侧闪类 +12',(i,k)=>k===2],
  ['阵风','猛推类 +10',(i,k)=>k===0],
  ['黏土','钳制类 +11',(i,k)=>k===3],
  ['松脂','架守类 +14',(i,k)=>k===1],
  ['雷鸣','专属技 +10',i=>i===5],
  ['静林','蓄力 +15',i=>i===4],
  ['逆风','落后方 +12',(i,k,behind)=>behind>0],
  ['骤雨','克制再加 9',(i,k,behind,edge)=>edge],
  ['回潮','耐力 ≤ 40 时 +11',(i,k,behind,edge,x)=>x.stam<=40]
 ];
 const inc=[12,10,11,14,10,15,12,9,11];
 function roll(g){
  if(!g.cup||g.turn%3!==1&&rand(6))return -1;
  const ix=pick(weather.map((_,n)=>n).filter(n=>n!==g.lastSky&&(n!==6||g.pos)&&(n!==8||Math.min(g.a.stam,g.b.stam)<=40)));
  g.lastSky=ix;return ix
 }
 function effect(ix,x,i,k,behind,edge){return weather[ix]?.[2](i,k,behind,edge,x)?inc[ix]:0}
 const sky=ix=>weather[ix]?weather[ix][0]+' · '+weather[ix][1]:'';
 const banner=g=>!g.cup?'':`<div class="skyTen ${g.sky>=0?'lit':''}"><b>${g.sky>=0?'本轮变化　'+sky(g.sky):'本轮平静'}</b><span>${g.sky>=0?'✦ 预计受益 · 双方适用':g.b.b.type10+'型 · 变招率 '+g.b.b.bluff10+'%'}</span></div>`;
 function card(b,preview=false){
  const r=b.stage10,t=b.side10,gate=boss(r);
  return `<article class="foeTen ${gate?'bossTen':t?'hardTen':''}">
   <div class="foeCap"><span>${gate?'◆　擂主挑战':t?'强敌路线　+40%':'常规路线'}</span><strong>${b.prize10} 虫币</strong></div>
   <div class="foeTenMain">
    <div class="foeArt">${pic(b,142)}</div>
    <div><small>饲育家　${b.keeper}</small><h3>${b.name} ${sex(b)}</h3><span>${spec(b).name} · ${b.mm} mm</span>
    <div class="cpRowTen">${combat10.badge(b)} <span>${b.type10}型</span></div></div>
   </div>
   <div class="foeTenSkill"><b>${ringRune(b.talent)}${b.talent}</b><span>${spec(b).skill} · 变招 ${b.bluff10}%</span></div>
   <div class="foeTenText">${fightTrait(b.talent)}</div>
   <div class="foeHintTen">${b.hint}</div>
   ${preview?'':button('挑战'+b.name+'　→　选择选手','cup10.select('+t+')',t||gate?'au':'main')}</article>`
 }
 function scout(r){
  if(r<=S.league.rung||r>=total(S.league))return season();
  const a=opponents(r);
  modal('赛前侦察 · '+title(r),'<section class="cupTen"><div class="foeStack">'+a.map(b=>card(b,true)).join('')+'</div><p>本站最多 '+rounds(r)+' 回合。本季对手已确定，赛场和临场变化会重新抽取。可根据对手的特性和打法提前培养选手。</p>'+button('回到当前赛程','season()','main')+'</section>','wide')
 }
 function board(){
  const l=S.league,r=l.rung,last=l.wins[r-1],list=opponents(r);
  const path=stage.slice(0,total(l)).map((n,i)=>`<li class="${r>i?'past':r===i?'now':''} ${boss(i)?'boss':''}" ${i>r?`role="button" tabindex="0" onclick="cup10.scout(${i})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}" aria-label="侦察第 ${i+1} 站 ${n}"`:''} title="${r>i?'过关 · '+esc(l.wins[i].name):n}"><b>${r>i?'✓':pad(i+1)}</b><span>${boss(i)?i===8?'决赛':'擂主':n.slice(0,2)}</span></li>`).join('');
  return `<section class="cupTen"><ol aria-label="赛程">${path}</ol>
   ${list.length?`<div class="foeStack">${list.map(b=>card(b)).join('')}</div>
    <div class="tenFine"><b>胜负看临场</b>　击退出界或第 ${rounds(r)} 回合结束领先即获胜。每场消耗 10 活力，个体首胜额外 +60。战力比对手低至少 70 点时，获胜另奖 40 虫币。</div>`:
    `<div class="tenChampion">${icon('trophy')}<small>第 ${l.no} 届冠军</small><h2>${esc(last?.name)}　·　${spec(last).name}</h2>${button('查看荣誉册','season(2)','au')}</div>`}
    ${r?`<details class="tenRecord"><summary>过关记录 · ${r} 场胜利</summary>${l.wins.map((w,i)=>`<div>第 ${i+1} 站　${esc(w.name)}${Number.isInteger(w.cp10)&&Number.isInteger(w.foe10)?`　${w.cp10}　击败　${opponent(i).name}　${w.foe10}${underdog(w.cp10,w.foe10)?'　✧ 以弱胜强':''}`:'　·　上版赛程'}</div>`).join('')}</details>`:''}
  </section>`
 }
 return {setup,title,scout,opponent,opponents,total,rounds,boss,board,select,roll,effect,sky,banner,underdog}
})();