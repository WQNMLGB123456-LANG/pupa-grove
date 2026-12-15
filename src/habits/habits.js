// Character and individual schedules. Display updates never advance the simulation,
// draw from Math.random(), log events or write to the save.
const habits12=(()=>{
  // Walking speed, preferred spot, observation, then walk / sniff / groom / eat / rest / alert.
  const traits={
    好奇:[1.06,'center','爱探新气味，遇到动静常常先凑近看看。',[28,42,11,10,6,3]],
    谨慎:[.78,'bark','先伸出触角试探，确认安静后才离开藏身处。',[15,33,15,9,22,6]],
    贪吃:[.94,'food','一闻到食物就会凑上前，吃完还守在碟边。',[15,15,12,41,15,2]],
    好动:[1.27,'edge','喜欢沿箱壁来回走，歇一小会儿又会出发。',[56,17,10,10,4,3]],
    好斗:[1.08,'center','对突如其来的动静很敏感，常常抬起前身戒备。',[31,14,10,11,8,26]],
    胆小:[.73,'bark','喜欢待在暗处，周围一有变化就会收起足。',[13,14,9,9,43,12]],
    慵懒:[.70,'bark','走一程就停一程，安静时常把足拢在身下。',[12,13,15,14,44,2]],
    固执:[.93,'food','爱回到熟悉的地方，偶尔停下来仔细梳理触角。',[24,14,32,13,13,4]],
    机敏:[1.17,'edge','脚步轻快，常在移动中忽然停住，抬头探路。',[35,27,12,8,7,11]],
    孤僻:[.83,'edge','喜欢沿边独处，安静下来就会慢慢清理前足。',[22,14,33,8,20,3]]
  };
  const names=Object.keys(traits), spots=['bark','edge','food','center'];
  // Simulation preferences, not an assertion of species-wide activity hours.
  const daytime=new Set(['goliath','jewel','rose','sun','fork','bright','lady','tiger','rosalia','frog']);
  const quick=new Set(['bomb','tiger','lady','diver']);
  const heavy=new Set(['elephant','herc','atlas','goliath','trident']);
  const eats={
    果冻:['果冻','舔食果冻','口器在果冻表面轻轻啜动。','闻到甜香'],
    虫食:['虫食','享用虫食','前足扶住虫食，口器一张一合。','察觉虫食'],
    叶食:['鲜叶','啃食鲜叶','口器贴住叶缘，一点点咬下去。','闻到叶香']
  };
  const salt=(n,k)=>{
    let x=(n+Math.imul(k,0x9e3779b9))|0;
    x=Math.imul(x^(x>>>16),0x7feb352d);
    x=Math.imul(x^(x>>>15),0x846ca68b);
    return (x^(x>>>16))>>>0
  };
  const number=(n,d=0)=>Number.isFinite(n)?n:d;
  const bounded=(v,max)=>Number.isSafeInteger(v)&&v>=0?Math.min(v,max):0;
  function seed(b){
    // Fixed inputs only. A name change or a newly revealed colour must not change habits.
    const sp=typeof b.sp==='string'?b.sp:'';
    let x=salt(number(b.id),number(b.born));
    for(let i=0;i<sp.length;i++)x=salt(x,sp.charCodeAt(i));
    return x
  }
  function name(b){
    return typeof b.quirk==='string'&&Object.hasOwn(traits,b.quirk)?b.quirk:names[seed(b)%names.length]
  }
  // 'from' is a parent index (1 or 2); 'rhythm' preserves an inherited schedule.
  // Only the counters below are persistent. The present animation is view-local.
  function clean(b){
    const raw=b.habits12;
    const v=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
    const days=bounded(v.days,120), from=(v.from===1||v.from===2)&&Array.isArray(b.parents)&&Number.isSafeInteger(b.parents[v.from-1])?v.from:0;
    return {from,rhythm:from?bounded(v.rhythm,2):0,days,last:days?bounded(v.last,1e9):0,
      fed:bounded(v.fed,days),cool:bounded(v.cool,days),stress:bounded(v.stress,days)}
  }
  function ensure(b){
    b.quirk=name(b);
    b.habits12=clean(b);
    return b
  }
  function inherit(child,a,b){
    // Keep the existing random quirk draw; only a subset copy a parent instead.
    const roll=salt(seed(child),17)%100;
    const from=roll<30?1:roll<60?2:0;
    const parent=from===1?a:from===2?b:null;
    child.habits12={};
    if(parent){
      child.quirk=name(parent);
      child.habits12={from,rhythm:describe(parent).peak==='day'?1:2}
    }
    return ensure(child)
  }
  function grow(b){
    if(!grub(b))return;
    const v=clean(b), today=day();
    // A future timestamp imported from a bad save must not lock out the animal.
    if(v.last>today)v.days=v.fed=v.cool=v.stress=v.last=0;
    if(v.days>=120||today===v.last)return;
    v.days++;v.last=today;
    if(!b.food||wet(b)||heat(b))v.stress++;
    else{
      if(b.food>=55)v.fed++;
      if(b.climate<0)v.cool++
    }
    b.habits12=v
  }
  function describe(b){
    const n=name(b), [speed,usual,description]=traits[n], key=seed(b), v=clean(b);
    const dayActive=v.rhythm?v.rhythm===1:daytime.has(b.sp)!==(salt(key,6)%8===0);
    const peak=dayActive?'day':'night';
    const natural=quick.has(b.sp)?1.13:heavy.has(b.sp)?.91:1;
    let pace=speed*natural*(.92+salt(key,3)%17/100);
    let spot=salt(key,4)%4===0?spots[salt(key,5)%4]:usual;
    let origin='个体天性';
    if(v.from){
      const id=b.parents[v.from-1];
      origin=id>0?'性情随亲本 #'+id:'性情随借配亲本'
    }
    if(v.days>=3){
      if(v.stress*3>=v.days){
        spot='bark';pace*=.91;origin+=' · 幼期不适，喜欢藏身'
      }else{
        if(v.fed*3>=v.days*2){spot='food';origin+=' · 幼期饱食，爱守食碟'}
        if(v.cool*2>=v.days){pace*=.83;origin+=' · 低温慢养，步调舒缓'}
      }
    }
    const habit=(peak==='day'?'白天':'夜间')+({bark:'恋荫',edge:'巡边',food:'守食',center:'探路'})[spot];
    return {name:n,habit,description,origin,pace:Math.round(Math.max(.55,Math.min(1.5,pace))*100)/100,spot,peak}
  }
  const pose=(d,stance,title,reason,spot=d.spot,scale=1)=>({stance,title,reason,spot,pace:d.pace*scale});
  const diet=b=>eats[spec(b).food]||eats.果冻;
  function juvenile(b,d){
    if(!adult(b)){
      const [title,reason]=action(b);
      return pose(d,'rest',title,reason,'bark',.46)
    }
  }
  function eat(b,d){
    const [food,title,reason]=diet(b);
    return pose(d,'eat',title,b.food<23?food+'只剩一点，吃完就要补充了。':reason,'food',.86)
  }
  function search(b,d){
    return pose(d,'sniff','寻觅食物','食碟空了，触角还在碟边探找'+diet(b)[0]+'。','food')
  }
  function choose(b,cycle=0){
    const d=describe(b), young=juvenile(b,d);if(young)return young;
    const key=seed(b), tick=salt(key,number(cycle)|0);
    const roll=salt(tick,number(S.time)+13)%100;
    const food=number(b.food), low=number(b.energy,100)<55, moisture=wet(b), temperature=heat(b);
    const active=d.peak===(light()?'day':'night');
    if(number(b.energy,100)<25)
      return pose(d,'rest','蜷足休养','活力偏低，足收在身侧，只偶尔动一动触角。','bark',.5);
    if(temperature)
      return temperature>0?pose(d,'rest','躲避高温','箱温偏高，它在阴影里停下来。','bark',.56)
        :pose(d,'rest','低温静伏','箱温偏低，活动明显放缓。','bark',.48);
    if(moisture&&roll<66)
      return moisture<0?pose(d,'sniff','试探湿处','表层有点干，它探向藏身处的阴影。','bark',.81)
        :pose(d,'walk','避开湿处','箱内偏湿，它挪向箱沿寻找干爽的落脚处。','edge',.88);
    if(!food)return search(b,d);
    if(food<23&&roll<72)return eat(b,d);
    if(low&&roll<67)return pose(d,'rest','小憩回力','它把足拢在身侧，正慢慢恢复活力。','bark',.64);
    if(!active&&roll<57)
      return pose(d,'rest',light()?'日间歇息':'夜间歇息',light()?'它更爱在夜间活动，趁天亮躲进阴影里。':'它更爱在白天活动，这会儿停下了脚步。','bark',.72);
    // Draw separately after state gates so the character weights remain unbiased.
    const score=salt(tick,number(S.time)+41)%100;
    if(d.spot==='food'&&score<14)return eat(b,d);
    const weights=traits[d.name][3];
    let i=0,p=salt(tick,number(S.time)+57)%100;
    while(i<weights.length-1&&p>=weights[i])p-=weights[i++];
    switch(i){
      case 0:return pose(d,'walk',b.sp==='diver'?'划足巡游':d.spot==='edge'?'沿边巡游':'四处走动','它'+spec(b).move+'。');
      case 1:return pose(d,'sniff','触角探路',b.sp==='rosalia'?'长触角分开，末梢扫过前方。':'两根触角张开，轮流点探前方。');
      case 2:return pose(d,'groom','梳理触角','前足抬起，从触角根部慢慢梳到末端。');
      case 3:return eat(b,d);
      case 4:return pose(d,'rest','歇脚','它安静地收起足，触角偶尔轻轻摆动。',d.spot,.7);
      default:return pose(d,'alert','抬身戒备','前足撑开，头部微微抬起，像在留意四周。')
    }
  }
  function react(b,type){
    const d=describe(b), n=d.name, young=juvenile(b,d);if(young)return young;
    if(type==='scent'&&!b.food)return search(b,d);
    if(b.energy<25||heat(b))
      return pose(d,'rest','轻动触角','它没有起身，只轻轻动了动触角。','bark',.55);
    const timid=n==='谨慎'||n==='胆小';
    if(type==='scent'){
      const [food,,,title]=diet(b);
      if(b.food<23||n==='贪吃')return eat(b,d);
      if(n==='固执'||n==='慵懒')return pose(d,'sniff','原地嗅探','它在原处试探着'+food+'的气味，迟迟没有上前。',d.spot,.7);
      return pose(d,'sniff',title,timid?'它小心地探向食碟，先用触角碰一碰边缘。':'它循着'+food+'的气味靠近，触角探向碟边。','food');
    }
    if(type==='shade'){
      if(n==='机敏'||n==='好斗')return pose(d,'alert','警觉抬头','阴影刚一落下，它立刻撑起前身。');
      if(n==='胆小')return pose(d,'rest','收足静伏','影子掠过的一刻，它把足紧紧收在身下。','bark',.65);
      if(d.peak==='night'||n==='好奇')return pose(d,'sniff','探出触角','光线暗了下来，它伸出触角试探前方。','center');
      return pose(d,'rest','阴影下歇息','周围一暗，它就停下脚步，收起前足。','bark',.7);
    }
    if(type==='air'){
      if(n==='好斗')return pose(d,'alert','迎风戒备','它用前足撑住身体，抬起头迎向来风。','center');
      if(timid||n==='孤僻')return pose(d,'walk','转身躲开','触角微微一颤，它转身退向阴影。','bark',1.14);
      if(n==='机敏'||n==='好动')return pose(d,'walk','迅速转向','它迎着动静走出一小段，又转向箱沿。','edge',1.1);
      if(n==='慵懒')return pose(d,'groom','慢慢梳理','风停了，它才悠悠地抬起前足梳理触角。',d.spot,.78);
      if(n==='贪吃'&&b.food>0)return pose(d,'sniff','守着食碟','风从身旁掠过，它的注意力还在食碟上。','food');
      if(n==='固执')return pose(d,'groom','照常梳理','它并未离开原处，低下头继续梳理触角。');
      return pose(d,'sniff','迎风探查','它转向气流来处，两根触角伸得更远了。','center');
    }
    return choose(b,0)
  }
  return {name,ensure,inherit,grow,describe,choose,react};
})();
