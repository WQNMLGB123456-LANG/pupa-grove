function discover(b,state=S){
 let {sp,talents,lines}=state.disc,unlocked=[];
 if(!sp.includes(b.sp)){sp.push(b.sp);unlocked.push(spec(b).name)}
 if(!talents.includes(b.talent)){talents.push(b.talent);unlocked.push(b.talent)}
 if(b.line&&!lines.includes(b.line)){lines.push(b.line);unlocked.push(lineLabel(b))}
 return unlocked
}
function awardPic(m){
 const p=m.portrait;
 if(!Array.isArray(p)||!['M','F'].includes(p[0])||!Number.isInteger(p[1])||p[1]<0||p[1]>6||!Number.isInteger(p[2])||p[2]<1||p[2]>9||!p[3]||!geneKeys.every(k=>typeof p[3][k]==='string'&&p[3][k].length===2))return icon('trophy');
 const g=Object.fromEntries(geneKeys.map(k=>[k,p[3][k]]));
 return pic({...example(m.sp,p[0]),jaw:p[2],variant:p[1],genes:{...basic(),...g},line:m.line,talent:m.talent},75)
}
function tendWeek(){
 if(S.cash<5)return;
 if(chronos.lifePause()){render();return heritage.due().length?heritage.farewell():heritage.book()}
 chronos.manual();closeBox();let steps=0,change=[],old=S.list.map(b=>b.id);
 for(;steps<14&&S.cash>=5;){
  for(let b of S.list){
   if(b.stage==='ready')continue;
   if(canEat(b)&&b.food<28)b.food=100;
   if(wet(b)||b.hum<moistureBand(b)[0]+5)b.hum=Math.round((moistureBand(b)[0]+spec(b).wet[1])/2)
  }
  S.cash-=5;steps++;const updates=stepHalf();change.push(...updates);
  if(chronos.lifePause()||updates.some(v=>v.stage==='ready'||!get(v.id))||eventDue())break;
 }
 const ready=S.list.filter(b=>b.stage==='ready');
 let msg=`巡箱 ${steps/2} 天，花费 ${steps*5} 虫币。${ready.length?'有 '+ready.length+' 只等你守候羽化。':''}`;
 log(null,msg);effect('');render();
 if(chronos.note())msg+=' '+esc(chronos.note());
 if(eventDue())return leagueEvent(eventDue());
 const list=[...new Set([...ready,...change])].filter(b=>old.includes(b.id));
 modal('巡箱小记',`<div class="res">${msg}</div>${chronos.note()?button('查看寿命','heritage.book()','au'):''}<p>${now()}　·　余额 ${S.cash} 虫币</p>
 ${list.map(v=>`<div class="item">${pic(v,68)}<div class="grow"><b>${esc(v.name)}　·　${spec(v).name}</b><small>${get(v.id)?label(v)+(care(v)&&v.stage!=='ready'?'　·　'+care(v):''):'自然离世'}</small></div>${get(v.id)?button('去看看',`focusBug(${v.id})`,'main'):button('看记录',`profile(${v.id})`)}</div>`).join('')}
 ${button('回到饲育室','closeBox()','main')}`)
}
