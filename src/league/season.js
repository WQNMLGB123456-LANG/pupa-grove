function season(tab=0){
 let l=S.league,r=l.rung,op=cupOpponent(),claims=canClaim();
 const head=`<div class="cupHero"><div class="grow"><small>第 ${l.no} 赛季　 /　 第 ${seasonDay()} 天，共 30 天</small><h2>${op?cup10.title(r):'冠军已诞生'}</h2><span>${op?(cup10.boss(r)?'擂主把守本站，打赢即可过关。':'挑选一条路线，战胜其中一人即可过关。')+'败北保留进度。'+(r<8?'点后续站点可侦察对手。':''):'本季夺冠，继续繁育、野采或挑战其他委托。'}</span></div><div class="bigCup">${icon('trophy')}<b>${r} / ${cup10.total(l)}</b></div></div>
 <div class="bar">${['巡回赛',`委托${claims?' · '+claims+' 可领':''}`,'荣誉册'].map((n,i)=>button(n,`season(${i})`,i===tab?'main':'')).join('')}</div>`;
 let body='';
 if(tab===0){
  body=cup10.board();
 }else if(tab===1){
  body=`<div class="list">${orders().map(([title,goal,v,target,amount,go,label],i)=>`<div class="item orderRow"><div class="grow"><div class="row"><b>${title}</b><span class="muted">${Math.min(target,v)} / ${target}</span></div><span>${goal}</span><small>奖励　${amount} 虫币</small></div>${l.taken.includes(i)?'<span class="chip">已领取</span>':v>=target?button('领取奖励',`claim(${i})`,'au'):button(label,go)}</div>`).join('')}</div><small>每项委托每季可领取一次。赛季到期，未领的已完成奖励会自动发放。</small>`
 }else{
  body=S.medals.map(m=>`<div class="item">${awardPic(m)}<div class="grow"><b>第 ${m.no} 届　${esc(m.name)} · ${SP[m.sp].name}</b><small>${m.mm} mm　${lineLabel(m)}　${m.talent}　·　第 ${m.day} 天夺冠</small></div>${get(m.id)||S.archive.some(v=>v.id===m.id)?button('档案',`profile(${m.id})`):''}</div>`).join('')||'<div class="res">这里会留下历届冠军的体型、家纹与特性。即使冠军离开饲育室，荣誉记录也会保留。</div>'
 }
 modal('林间杯 · 赛季手册',head+body+'<small>赛季结束只重开赛程和委托，饲育进度、现有个体和冠军记录都会延续。</small>',tab===0?'wide':'')
}
function seasonStrip(){
 const l=S.league,op=cupOpponent(),n=canClaim();
 $('seasonStrip').innerHTML=`<button class="seasonButton" onclick="season()">${icon('trophy')}<b>林间杯</b><em>第 ${l.no} 季 · ${pad(seasonDay())}/30 天</em><span class="steps">${Array.from({length:cup10.total(l)},(_,i)=>i).map(i=>`<i class="${l.rung>i?'won':''}"></i>`).join('')}</span><strong>${op?`${cup10.title(l.rung)}`:'本季已夺冠'}</strong>${icon('right')}</button>
 <div class="seasonLinks"><button id="auctionHall" onclick="auction10.open()" title="本周主题 · ${auction10.status().theme}">${icon("gavel")}拍卖行 <b>${auction10.status().left}/3</b></button><button onclick="atlas()">${icon('beetle')}图鉴 <b>${S.disc.sp.length}/${Object.keys(SP).length}</b></button><button onclick="season(1)">${icon('book')}委托 <b>${n?n+' 可领':l.taken.length+'/6'}</b></button><button id="restartGame" onclick="confirmReset()" title="从第 1 天开始新游戏">${icon('restart')}重新开始</button></div>`
}
function eventDue(){
 if(seasonDay()>30)return 'end';
 if(day()%7===0&&S.league.eventDay!==day())return 'heat';
 return ''
}
function leagueEvent(kind){
 const l=S.league;
 if(kind==='end'){
  const prizes=orders().filter((o,i)=>o[2]>=o[3]&&!l.taken.includes(i));
  const sum=prizes.reduce((t,o)=>t+o[4],0);S.cash+=sum;
  const msg=`第 ${l.no} 季结束，巡回赛通过 ${l.rung} / ${cup10.total(l)} 站，完成 ${prizes.length+l.taken.length} 项委托。`;
  log(null,msg);S.league=newLeague(l.no+1,day());render();
  modal('新赛季到了',`<h3>${msg}</h3><p>${sum?'已自动结算未领取的 '+sum+' 虫币。':''}甲虫、谱系和历史奖杯均已保留。新一届林间杯今天开始。</p>${button('查看赛季手册','season()','main')}`);return
 }
 l.eventDay=day();save();
 modal('热浪来袭 · 今天升温 3 °C',`<p>临时制冷机要花 90 虫币，也可以挪动箱位或独自照看一箱。高温持续会影响活力，恢复时还可能留下后天经历。</p>
 <div class="list">${S.list.filter(v=>v.stage!=='ready'&&heat(v)>0).map(v=>`<div class="row between"><b>${esc(v.name)} · ${spec(v).name}</b><small>${temp(v)} °C，舒适上限 ${spec(v).temp[1]} °C</small>${button('单箱降温',`eventCool(${v.id})`)}</div>`).join('')||'现在没有过热的箱子。'}</div>
 ${button('租制冷机 · 全室抵消今日热浪  −90','eventCool(0)','main',!funds(90))}${button('自己处理，回到饲育室','closeBox()')}<small>单箱降温会把该箱移到阴凉处。次日若温度偏低，记得移回室温。</small>`)
}
function eventCool(id){
 if(id){
   const b=get(id);if(!b)return;b.climate=-3;log(b,'热浪来临，移到阴凉处。');focusBug(id)
 }else if(funds(90)&&S.league.coolDay!==day()){S.cash-=90;S.league.coolDay=day();log(null,'租用了制冷机，今日热浪不再影响箱温。');closeBox();render();toast('已开启制冷机。')}
}
