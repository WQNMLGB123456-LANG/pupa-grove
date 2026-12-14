// Append to the original pools in place before boot. No indices in a saved game
// change meaning, and the duel-only counters never touch a stored specimen.
const traits10=(()=>{
 const categories=['变招','防守','蓄势','推进','续航','逆转','干扰','反制'];
 const book=new Map();
 const oldPower=[56,52,55,49,64,55,65,53,57,64,60,51,63,62,58,51,75,68,72,74,77,71,84,73];
 const oldGroup={鎏金:2,反扑:5,破阵:7,燎原:2,踏风:3};
 for(const [i,t] of allTraits.entries())book.set(t,{group:oldGroup[t]??runeList.indexOf(runeTone(t)),power:oldPower[i]||55});
 // Each parent contributes its own husbandry effect to the hybrid.
 const perks=[
  ['幼虫在舒适环境里增重提高 8%。','growth',b=>true,.08],
  ['一、二龄在舒适环境里增重提高 18%。','growth',b=>b.stage!=='L3',.18],
  ['三龄舒适且进食后余粮至少一半时，增重提高 14%。','growth',b=>b.stage==='L3'&&b.food>=50,.14],
  ['投过精料的幼虫在舒适环境里增重提高 11%。','growth',b=>b.nursed,.11],
  ['夜间食量减少 30%。','appetite',()=>!light(),-.30],
  ['成虫的食量减少 20%。','appetite',adult,-.20],
  ['幼虫的食量减少 22%。','appetite',grub,-.22],
  ['白天舒适时，每半天额外恢复 4 活力。','rest',light,4],
  ['夜间舒适时，每半天额外恢复 5 活力。','rest',()=>!light(),5],
  ['活力不足 60 且环境舒适时，每半天额外恢复 6 活力。','rest',b=>b.energy<60,6],
  ['舒适且进食后余粮至少八成时，每半天额外恢复 4 活力。','rest',b=>canEat(b)&&b.food>=80,4],
  ['已有败场且环境舒适时，每半天额外恢复 3 活力。','rest',b=>b.loss>0,3],
  ['自育成虫出售价格提高 12%。','sale',b=>b.gen>0,.12],
  ['有过相扑胜场时，出售价格提高 10%。','sale',b=>b.wins>0,.1],
  ['有家纹时，出售价格提高 8%。','sale',b=>!!b.line,.08],
  ['体长达到同性别物种基础值时，出售价格提高 10%。','sale',b=>b.mm>=spec(b).base[+(b.sex==='F')],.1]
 ];
 function family(p,q,...row){
  const names=row.map(v=>v[0]);
  recipes.push(names);traits.push(...names.slice(0,2));elite.push(names[2]);allTraits.push(...names);
  row.forEach(([name,group,tag,power,fight],j)=>{
   const effects=(j===2?[p,q]:[j?q:p]).map(i=>perks[i]);
   book.set(name,{group,power,fight,effects});talentStyle[name]=tag;
   traitPairs[name]=effects.map(v=>v[0]).join('');
   runeList[group][2]+=' '+name
  })
 }
 family(4,1,
  ['拾步',0,'仿招',54,'使出对手上回合的招式类型，角力 +13。'],
  ['对鸣',7,'同招',52,'双方同时使出同类招式，角力 +16。'],
  ['叠影',0,'错拍',78,'使出对手上一招的类型，角力 +14。若双方本轮又同类，改为 +24。']);
 family(6,12,
  ['读纹',7,'识破',57,'对手连用同类招式时，角力 +13。'],
  ['借枝',0,'绕行',55,'上回合架守类转本轮侧闪类，或侧闪类转架守类，角力 +17。'],
  ['迷径',7,'预读',77,'对手连用同类招式，或本轮用架守、侧闪类克制猛推时，角力 +13。两项同时满足改为 +19。']);
 family(8,2,
  ['碎露',6,'破蓄',54,'赢下角力时抹去对手刚蓄的力，并回 22 耐力。'],
  ['封蜡',6,'延迟',56,'用钳制类取胜，让对手专属技的冷却增加 2 回合，至多 4 回合。'],
  ['凝霜',6,'冻结',76,'对手蓄力时角力 +10。取胜时抹去对手刚蓄的力，专属技冷却至少延至 1 回合。']);
 family(0,7,
  ['破晓',3,'首推',53,'本场首次有效推进额外 +16 格。'],
  ['午钟',2,'中盘',56,'第 3 至 5 回合角力 +10。'],
  ['日冕',2,'轮转',77,'第 1、4、7 回合角力 +14，其余回合取胜后回 8 耐力。']);
 family(9,5,
  ['潮涌',2,'奇数',58,'奇数回合使用猛推或钳制类，角力 +12。'],
  ['落潮',1,'偶数',59,'偶数回合落败，退距减半，向上取整。'],
  ['潮汐',0,'涨落',80,'奇数回合有效推进多推 11 格，偶数回合落败少退 12 格。']);
 family(1,14,
  ['织叶',0,'三招',61,'连续三回合使出三种不同招式，第三招角力 +10。每轮都看最近三招。'],
  ['回纹',0,'折返',55,'隔一回合再用同一招，且中间换过招，角力 +15。'],
  ['万花',0,'集招',79,'本场每种招式首次使用时角力 +8。集齐六种时再加 18。']);
 family(10,4,
  ['顺木',3,'顺势',54,'用场地加成的招式有效推进，多推 15 格。'],
  ['逆沙',7,'逆势',56,'使用被场地削弱的招式时，角力 +17，计入场地后净增 11。'],
  ['移星',7,'借场',75,'出招受场地加成或削弱时角力 +12。若两者都有，改为 +20。']);
 family(3,8,
  ['探桥',3,'中线',60,'双方相距中线不足 20 格时，角力 +9。'],
  ['走壁',5,'险境',56,'落后至少 70 格时，角力 +23。'],
  ['折柳',5,'回中',74,'落后时取胜，额外追回劣势的三分之一，向上取整，最多多推 23 格。']);
 family(12,7,
  ['微芒',1,'惜败',54,'以不超过 8 分的分差落败，最多后退 6 格。'],
  ['锐齿',3,'大胜',55,'领先对手至少 22 分取胜，多推 15 格。'],
  ['裁叶',3,'险胜',76,'以不超过 12 分的分差取胜，多推 14 格。以同样分差落败，少退 10 格。']);
 family(2,11,
  ['藏果',2,'存力',62,'每次落败存果 +1，最多 3 果。使用猛推类时全部消耗，每果角力 +10。'],
  ['敲木',2,'三拍',60,'每 3 回合触发一次，角力 +15（第 3、6、9、12 回合）。'],
  ['雷果',2,'蓄放',80,'每次落败存果 +1，最多 2 果。下次取胜全部释放，每果多推 13 格并回 10 耐力。']);
 family(4,13,
  ['倒刺',6,'磨损',57,'被推退至少 15 格时，对手失去 14 耐力。'],
  ['弹足',5,'回弹',59,'上回合被推退后取胜，多推上次退距的一半，向上取整，最多 18 格。'],
  ['蝉蜕',5,'脱身',78,'本场首次落后且即将后退至少 20 格时，原地脱身并回 24 耐力。']);
 family(13,3,
  ['凿木',3,'连推',56,'连续两轮都用普通猛推时，第二轮角力 +14。'],
  ['截流',7,'截闪',59,'对手使用侧闪类，角力 +15。'],
  ['开山',3,'冲阵',74,'普通猛推取胜多推 12 格。若对方使出架守类，改为多推 20 格。']);
 family(6,9,
  ['薄翼',4,'低耐',60,'出招前耐力不超过 35，角力 +13。'],
  ['饱露',4,'满耐',54,'出招前耐力至少 90，角力 +10。'],
  ['蜕壳',4,'换气',77,'回合末耐力首次不超过 20 时，补满耐力并解除失衡。']);
 family(15,5,
  ['拢翅',1,'护翼',56,'侧闪类落败少退 15 格。'],
  ['潜根',1,'掩护',52,'蓄力落败时最多退 18 格。'],
  ['空蝉',1,'卸力',77,'架守或侧闪类落败时，每场前两次有效退距改为 0。']);
 family(0,8,
  ['蜜囊',4,'回甘',60,'每次专属技结算后回 28 耐力。'],
  ['苔泉',4,'蓄水',56,'用架守类取胜时，回 23 耐力。'],
  ['泉眼',4,'涌泉',76,'每次使用耗耐招式后，回 12 耐力。若本轮落败则改回 18。']);
 family(7,14,
  ['守夜',1,'收尾',55,'第 7 回合起，落败少退 16 格。'],
  ['末焰',5,'决胜',57,'第 8 回合起，落后时角力 +21。'],
  ['星陨',5,'绝唱',75,'第 7 回合起角力 +10。仅在第 9 回合取胜时额外多推 28 格。']);
 family(9,2,
  ['醒梦',5,'失衡',55,'失衡时角力 +24，计入失衡后净增 14。'],
  ['绊足',6,'绊倒',57,'用侧闪类取胜时，让对手下回合失衡。韧性可免疫。'],
  ['飞絮',6,'反震',77,'每次落败后若失衡，立即恢复平衡，并让对手失衡。韧性可免疫。']);
 family(10,15,
  ['回响',2,'余音',58,'上回合使用过专属技，本轮角力 +13。'],
  ['萤火',4,'缩时',57,'专属技落败时，立刻结束冷却。'],
  ['流萤阵',2,'连闪',79,'本场前两次专属技立刻结束冷却。紧接专属技后换用普通招式时角力 +12。']);
 family(11,1,
  ['伏笔',7,'破招',59,'上回合被克制，本轮换招时角力 +17。'],
  ['逆行',7,'化解',57,'被克制时，自己的角力 +11。'],
  ['换轨',7,'转守',80,'被克制时角力 +14。成功克制对手并取胜时多推 9 格。']);
 family(5,12,
  ['琥珀心',2,'封存',59,'本场第一次落败后获得蓄力，下回合角力 +17，已有蓄力时不会叠加。'],
  ['摇铃',3,'反推',57,'普通架守取胜时多推 17 格。'],
  ['惊蛰',5,'觉醒',81,'连续两轮落败后获得蓄力，解除失衡并回 20 耐力。触发后重新计数。']);

 const describe=t=>book.get(t)?.fight||'';
 const rating=b=>book.get(b?.talent||b)?.power??50;
 const group=t=>categories[book.get(t)?.group??7];
 function perk(b,key){
  let v=0;
  for(const [,kind,eligible,value] of book.get(b.talent)?.effects||[]){
   if(key===kind&&eligible(b))v+=value
  }
  return v
 }
 const appetite=b=>1+perk(b,'appetite'),growth=(b,ok)=>ok?1+perk(b,'growth'):1;
 const sale=b=>1+perk(b,'sale'),rest=b=>perk(b,'rest');
 // The first eight families keep their original implementations. A transient
 // record lives only on the arena fighter. The HUD can safely read it at rest.
 function status(x){
  const s=x.t10||{};
  if(s.fruit)return '存果 ×'+s.fruit+' ';
  if(s.lossRun)return '待觉醒 1/2 ';
  if(x.b.talent==='万花')return '集招 '+(s.moves?.size||0)+'/6 ';
  if(x.b.talent==='空蝉')return '卸力 '+(2-(s.blocks||0))+' ';
  if(x.b.talent==='流萤阵')return '连闪 '+(2-(s.flashes||0))+' ';
  return ''
 }
 const counters=[[3,4],[0],[0],[1,2,4],[]];
 function boost(x,i,k,their,timing,behind,n,edge,add,venue){
  const t=x.b.talent;
  if(!book.get(t)?.fight)return;
  const s=x.t10??={},v=venues[venue],same=k===their,copy=k===s.their,repeat=their===s.their;
  const changed=x.lastMove!==undefined&&x.lastMove!==i;
  s.up=v?.up===(v?.up===5?i:k);s.down=v?.down===(v?.down===5?i:k);
  s.edge=edge;s.blocked=!!counters[their]?.includes(k);
  const gain=val=>{if(val)add(val,t)};
  switch(t){
   case '拾步':if(copy)gain(13);break;
   case '对鸣':if(same)gain(16);break;
   case '叠影':if(copy)gain(same?24:14);break;
   case '读纹':if(repeat)gain(13);break;
   case '借枝':if(k===1&&s.kind===2||k===2&&s.kind===1)gain(17);break;
   case '迷径':{const intercept=edge&&their===0;if(repeat||intercept)gain(repeat&&intercept?19:13);break}
   case '凝霜':if(their===4)gain(10);break;
   case '午钟':if(n>=3&&n<=5)gain(10);break;
   case '日冕':if(n%3===1)gain(14);break;
   case '潮涌':if(n%2&&(k===0||k===3))gain(12);break;
   case '织叶':if(changed&&s.prev!==undefined&&s.prev!==i&&s.prev!==x.lastMove)gain(10);break;
   case '回纹':if(changed&&s.prev===i)gain(15);break;
   case '万花':{
    s.moves??=new Set();
    if(!s.moves.has(i)){s.moves.add(i);gain(s.moves.size===6?26:8)}
    break
   }
   case '逆沙':if(s.down)gain(17);break;
   case '移星':if(s.up||s.down)gain(s.up&&s.down?20:12);break;
   case '探桥':if(Math.abs(behind)<20)gain(9);break;
   case '走壁':if(behind>=70)gain(23);break;
   case '藏果':if(k===0&&s.fruit){gain(s.fruit*10);s.fruit=0}break;
   case '敲木':if(n%3===0)gain(15);break;
   case '凿木':if(i===0&&x.lastMove===0)gain(14);break;
   case '截流':if(their===2)gain(15);break;
   case '薄翼':if(x.stam<=35)gain(13);break;
   case '饱露':if(x.stam>=90)gain(10);break;
   case '末焰':if(n>=8&&behind>0)gain(21);break;
   case '星陨':if(n>=7)gain(10);break;
   case '醒梦':if(x.stun)gain(24);break;
   case '回响':if(x.lastMove===5)gain(13);break;
   case '流萤阵':if(x.lastMove===5&&i!==5)gain(12);break;
   case '伏笔':if(s.wasBlocked&&changed)gain(17);break;
   case '逆行':if(s.blocked)gain(11);break;
   case '换轨':if(s.blocked)gain(14);break
  }
  s.prev=x.lastMove;s.kind=k;s.their=their;s.wasBlocked=s.blocked
 }
 function settle({w,y,wm,ym,ws,ys,past,amount,n,gap,note}){
  const a=w.b.talent,b=y.b.talent,A=w.t10??={},B=y.t10??={};
  const win=tip=>note(ws,a,tip),lose=tip=>note(ys,b,tip);
  function heal(x,v,show){
   const delta=Math.min(100-x.stam,v);
   if(delta>0){x.stam+=delta;show('回耐 +'+delta)}
  }
  function stun(x,show){
   if(x.stun)return;
   if(x.b.talent==='韧性'){
    show('被韧性化解');
    const dst=x===w?ws:ys;
    heal(x,18,value=>note(dst,'韧性',value));return
   }
   x.stun=true;show('使对手失衡')
  }
  function push(v){if(amount&&v){amount+=v;win('多推 '+v)}}
  function reduce(to){
   const result=Math.max(0,to);
   if(result<amount){lose(result?'少退 '+(amount-result):'免退');amount=result}
  }
  function seal(cd){if(y.cd<cd){y.cd=cd;win('封技 '+cd+' 轮')}}
  switch(a){
   case '碎露':case '凝霜':
    if(y.charged){y.charged=false;win('破蓄');if(a==='碎露')heal(w,22,win)}
    if(a==='凝霜')seal(1);
    break;
   case '封蜡':if(ws.k===3)seal(Math.min(4,y.cd+2));break;
   case '破晓':if(!A.used&&amount)push(16);break;
   case '日冕':if(n%3!==1)heal(w,8,win);break;
   case '潮汐':if(n%2)push(11);break;
   case '顺木':if(A.up)push(15);break;
   case '折柳':if(past<0)push(Math.min(23,Math.ceil(-past/3)));break;
   case '锐齿':if(gap>=22)push(15);break;
   case '裁叶':if(gap<=12)push(14);break;
   case '雷果':if(A.fruit){push(A.fruit*13);heal(w,A.fruit*10,win);A.fruit=0}break;
   case '弹足':if(w.lastPush<0)push(Math.min(18,Math.ceil(-w.lastPush/2)));break;
   case '开山':if(wm===0)push(ys.k===1?20:12);break;
   case '苔泉':if(ws.k===1)heal(w,23,win);break;
   case '星陨':if(n===9)push(28);break;
   case '绊足':if(ws.k===2)stun(y,win);break;
   case '换轨':if(A.edge)push(9);break;
   case '摇铃':if(wm===1)push(17);break;
   case '惊蛰':A.lossRun=0;break
  }
  switch(b){
   case '落潮':if(n%2===0)reduce(Math.ceil(amount/2));break;
   case '潮汐':if(n%2===0)reduce(amount-12);break;
   case '微芒':if(gap<=8)reduce(6);break;
   case '裁叶':if(gap<=12)reduce(amount-10);break;
   case '藏果':case '雷果':
    if((B.fruit||0)<(b==='藏果'?3:2)){B.fruit=(B.fruit||0)+1;lose('存果 ×'+B.fruit)}
    break;
   case '倒刺':
    if(Math.min(amount,100-past)>=15&&w.stam){const cost=Math.min(14,w.stam);w.stam-=cost;lose('耗敌耐 '+cost)}
    break;
   case '蝉蜕':if(!B.used&&past>0&&amount>=20){B.used=true;reduce(0);heal(y,24,lose)}break;
   case '拢翅':if(ys.k===2)reduce(amount-15);break;
   case '潜根':if(ym===4)reduce(18);break;
   case '空蝉':if([1,2].includes(ys.k)&&amount&&(B.blocks||0)<2){B.blocks=(B.blocks||0)+1;reduce(0)}break;
   case '守夜':if(n>=7)reduce(amount-16);break;
   case '飞絮':if(y.stun){y.stun=false;lose('解除失衡');stun(w,lose)}break;
   case '萤火':if(ym===5){y.cd=0;lose('冷却清零')}break;
   case '琥珀心':if(!B.used){B.used=true;y.charged=true;lose('获得蓄力')}break;
   case '惊蛰':
    B.lossRun=(B.lossRun||0)+1;
    if(B.lossRun===2){B.lossRun=0;y.charged=true;y.stun=false;lose('稳住并蓄力');heal(y,20,lose)}
    else lose('待觉醒 1/2');
    break
  }
  for(const [x,s,i,show] of [[w,A,wm,win],[y,B,ym,lose]]){
   switch(x.b.talent){
    case '蜜囊':if(i===5)heal(x,28,show);break;
    case '泉眼':if(i!==1&&i!==4)heal(x,x===w?12:18,show);break;
    case '流萤阵':
     if(i===5&&(s.flashes||0)<2){s.flashes=(s.flashes||0)+1;x.cd=0;show('冷却清零')}
     break
   }
  }
  return amount
 }
 function end(x,result,note,push){
  if(x.b.talent==='破晓'&&push>0)x.t10.used=true;
  if(x.b.talent==='蜕壳'&&!x.t10.used&&x.stam<=20){
   x.t10.used=true;x.stam=100;x.stun=false;note(result,'蜕壳','满耐解失衡')
  }
 }
 return {appetite,growth,rest,sale,describe,rating,group,categories,status,boost,settle,end}
})();
