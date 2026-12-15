function careFor(kind){
 const b=cur(),v=spec(b);
 if(kind==='feed'&&(!canEat(b)||b.food>=96))return toast('食物还很充足。');
 if(kind==='mist'&&b.hum>=v.wet[1]-2)return toast('水分充足，先别喷了。');
 let msg;
 if(kind==='feed'){b.food=100;b.energy=clamp(b.energy+4);msg=adult(b)?spec(b).food==='虫食'?'补了虫食。它朝食碟爬去。':spec(b).food==='叶食'?'补了几片鲜叶，它正朝食碟移动。':'换上了新果冻，它正朝食碟爬去。':`补足了${foodName(b)}。它开始慢慢取食。`}
 if(kind==='mist'){b.hum=clamp(b.hum+14);msg=`沿箱壁喷雾，湿度升到 ${b.hum}%。${wet(b)>0?'水汽有点重，通通风吧。':wet(b)<0?'还偏干，可以再补一次。':'水珠挂在箱壁上。'}`}
 if(kind==='air'){b.hum=clamp(b.hum-12);msg=`敞开通风口，湿度降到 ${b.hum}%。`}
 log(b,msg);closeBox();effect(kind);if(kind==='feed'&&adult(b))living12.react(b,'feed');else bond13.meet(b,kind==='air'?'vent':kind);render();
 $('observation').textContent=msg;
 if(kind==='feed'&&adult(b))$('doing').textContent='靠近食碟';
 const stamp=since;
 setTimeout(()=>{if(stamp===since&&cur()===b&&$('doing')){$('doing').textContent=action(b)[0];$('observation').textContent=action(b)[1]}},kind==='feed'?8500:3200);
}
function environment(){
 const b=cur(),v=spec(b);
 modal('调整饲养箱',`<div class="item">${pic(b,81)}<div class="grow"><b>${esc(b.name)} · ${v.name}</b><span>${v.box}　/　${v.sub}</span><small>${adult(b)?v.habit:v.young}</small></div></div>
 <div><div class="row between"><h3>箱温 ${temp(b)} °C</h3><span class="muted">舒适区 ${v.temp.join(' – ')} °C</span></div>
 <p class="muted">白天箱温上升 1 °C，每逢第 7 天有热浪。幼虫在舒适区内偏凉时，发育较慢，有机会长得更大。</p></div>
 <div class="actions">${[-3,0,3].map((d,i)=>button(['阴凉处','室温','暖灯旁'][i]+` ${temp(b)-b.climate+d}°`,`setClimate(${d})`,b.climate===d?'main':'')).join('')}</div>
 <div class="row between"><h3>湿度 ${b.hum}%</h3><span class="muted">舒适区 ${moistureBand(b).join(' – ')}%</span></div>
 <div class="actions">${button('通风 −12%',`careFor('air')`,'',b.hum<12)}${button('沿壁喷雾 +14%',`careFor('mist')`,'',b.hum>=v.wet[1]-2)}</div>
 <div class="desc muted">持续缺食、过干或过热会消耗活力，也可能留下不遗传的经历。箱温、湿度和生长期仅为游戏参数。</div>${button('回到饲养箱','closeBox()','main')}`)
}
function setClimate(n){let b=cur();if(b.climate!==n){b.climate=n;delete b.cool7;log(b,`调整箱位，当前 ${temp(b)} °C。`);render()}environment()}
function timeBox(){
 modal('推进时间',`<h3>${now()} · ${light()?'清晨':'傍晚'}</h3><p>自动走时可在房间顶部调节。通常保留原速。进入暮年会暂停提醒，可选择爆种繁育。最后半天需要手动确认。白天和傍晚各占半天。连续推进遇到孵化、化蛹、待羽化或持续不适时，会停下来提醒你。</p>
 ${[1,2,6,14].map((n,i)=>button(['到'+(light()?'傍晚':'明早'),'过一天','过三天','过一周'][i],`advance(${n})`,!i?'main':'')).join('')}
 ${button('自动时间与巡箱设置','chronos.options()')}<div class="skillPanel"><h3>委托巡箱</h3><span>每半天 5 虫币，替全部个体补食、保湿，箱温由你掌控。遇到待羽化、热浪、老去或换季会停下，最长 7 天。</span>${button('巡箱并推进 · 最多 70 虫币','tendWeek()','main',S.cash<5)}</div><small>每逢第 7 天箱温升高 3 °C。成虫会自然老去，离开后可在手记里回看。</small>`)
}
function advance(n,bye=false){
 if(!bye&&chronos.lifePause()){render();return heritage.due().length?heritage.farewell():heritage.book()}
 chronos.manual();
 closeBox();let events=[],k=0;
 for(;k<n;){events=stepHalf();k++;if(chronos.lifePause()||events.length||eventDue())break}
 effect('');render();
 if(eventDue()){leagueEvent(eventDue());return}
 if(events.length){
   modal('饲育室有了变化',`<div>${now()} · 已过 ${k/2} 天</div>`+events.map(b=>`<div class="item">${pic(b,67)}<div class="grow"><b>${esc(b.name)} · ${spec(b).name}</b>${esc(b.notes[0].msg)}</div>${get(b.id)?button('去看看',`focusBug(${b.id})`,'main'):button('看手记','journal()')}</div>`).join('')+button('继续观察','closeBox()'))
 }else if(chronos.note())toast(chronos.note());else toast(`${now()}　${day()%7===0?'今天有热浪，留意温度。':light()?'天亮了，成虫渐渐安静下来。':'入夜了，成虫开始活动。'}`)
}
function daily(){
 const a=S.list.filter(b=>care(b));
 modal('巡箱',`<p>${a.length?`有 ${a.length} 只需要留意。选一只回到它的饲养箱，也可以一次补齐快用完的食物和偏干箱的水分。`:'目前各箱状态平稳。'}</p>
 ${a.some(b=>(canEat(b)&&b.food<23)||wet(b)<0)?button('补食并给偏干的箱子喷雾','restock()','main'):''}
 ${a.map(v=>`<button style="text-align:left" class="item" onclick="focusBug(${v.id})">${pic(v,55)}<div class="grow"><b>${esc(v.name)} · ${spec(v).name}</b><small>${label(v)}　${temp(v)} °C · 湿度 ${v.hum}% ${canEat(v)?`· 食物 ${v.food}%`:''}</small></div><span class="chip">${care(v)}</span>${icon('right')}</button>`).join('')}
 <small>温度、通风和羽化留给你逐箱处理。日常食材和水免费供应。</small>`)
}
function restock(){
 let n=0;
 for(let b of S.list){
  let acts=[];
  if(canEat(b)&&b.food<23){b.food=100;b.energy=clamp(b.energy+4);acts.push('补足'+foodName(b))}
  if(wet(b)<0){b.hum=spec(b).wet[0]+8;acts.push('给偏干的箱子补湿')}
  if(acts.length){n++;log(b,'巡箱时'+acts.join('，')+'。')}
 }
 effect('');render();closeBox();toast(`照料了 ${n} 只。`)
}
function weigh(id){
 const b=get(id);if(!grub(b))return inspect();
 let prev=b.measured.filter(v=>v[0]<S.time).at(-1),w=round(b.weight*10)/10;
 if(!b.measured.length||b.measured.at(-1)[0]!==S.time){
    b.measured.push([S.time,w]);
    log(b,`称重 ${w} g${prev?`，较上次增加 ${Math.round((w-prev[1])*100)/100} g`:''}。`);render()
 }
 if(['L2','L3'].includes(b.stage)&&!b.sexed){b.sexed=true;render()}
 modal('成长记录',`<div class="item">${pic(b,97)}<div class="grow"><b>${esc(b.name)} ${sex(b)} · ${label(b)}</b><h2>${w} g</h2>${prev?`比上次重 ${Math.round((w-prev[1])*100)/100} g`:'隔一两天再称，看看它长了多少。'}</div></div>
 <div class="list">${b.measured.slice(-6).map(([n,wt])=>`<div class="reading" style="grid-template-columns:90px 1fr 68px"><small>第 ${1+Math.floor((n+1)/2)} 天 ${n%2?'早':'晚'}</small><div class="rail"><div style="width:${clamp(wt/spec(b).weight*90)}%;background:#6f906d"></div></div><b>${wt} g</b></div>`).join('')}</div>
 <div class="bar">${button('同窝对照',`nursery.open(${b.id})`)}${button('上台换瓶',`nursery.repot(${b.id})`)}</div>${growthPanel(b)}<p>${spec(b).young}</p><div class="observe">${b.stage==='L3'?`按目前节奏，最快约 ${Math.ceil((8-b.prog)/((b.climate<0&&!heat(b)?.78:1)*(isTalent(b,'先驱','踏风')?1.12:1)))} 天后化蛹。`:'二龄起，称重时可以一并辨别雌雄。'}保持食物充足和适宜的温湿度，有助于积累体重。</div>${button('放回原箱','closeBox()','main')}`)
}
function inspect(){
 const b=cur();if(!b)return;
 if(!adult(b))return broodFilm.open(b.id);
 handLens.open(b.id)
}
function renameBox(){
 const b=cur();modal('给它起个名字',`<input aria-label="昵称" id="nick" maxlength="8" value="${esc(b.name)}"><small>最多 8 个字符。编号和亲缘记录不会改变。</small>${button('记下名字','renameNow()','main')}`);
 $('nick').select();$('nick').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)renameNow()}
}
function renameNow(){
 let name=$('nick').value.trim();if(!name)return;
 const b=cur(),old=b.name;b.name=name;log(b,`原名「${old}」，从今天起叫「${name}」。`);render();closeBox()
}
function emerge(){
 const b=cur();if(b?.stage!=='ready')return;
 b.stage='adult';pedigree13.ensure(b,S);(b.history7??={}).adult=S.time;b.sexed=true;b.mm=sizeOf(b);b.energy=clamp(Math.max(b.energy,66));b.age=0;b.food=72;
 hatch10.stage(b);
 heritage.start(b);keepsake19.register(b,'emerge');const fresh=discover(b);if(b.gen){S.league.fledged++;if(b.line&&(hueKey(b)!=='N'||patternKey(b)!=='N'||elite.includes(b.talent)))S.league.exotic++}
 log(b,`${rarity(b)} · 羽化成 ${b.mm} mm 的${spec(b).name} ${sex(b)}，${morph(b)}。`);effect('');render();
 modal('羽化记录',`<div class="revealbox center"><h3>${rank(b)>1?'✦　发现'+rarity(b)+'　✦':rarity(b)}</h3><div class="row" style="justify-content:center">${pic(b,218)}</div><h2>${esc(b.name)}　${sex(b)}　${b.mm} mm</h2></div>
 <h3 class="center">${spec(b).name}　·　${morph(b)}</h3>
 ${combat10.panel(b)}${hatch10.card(b)}
 ${heritage.meter(b)}${fresh.length?`<div class="recap">✦ 首次收录　${fresh.join(" · ")}</div>`:""}${effectCard(b)}<p>鞘翅逐渐显色。${b.genes.y==='yy'?'两边的金色条纹都显出来了。':''}${b.talent?`天生特性为「${b.talent}」。`:''}${b.mark?`还保留着成长中留下的「${b.mark}」。`:''}</p><small>显色与硬化已快放。幼虫阶段的体重、温度和照料情况都计入体型。</small>
 <div class="actions">${button('展示个体卡',`specimenDeck.open(${b.id})`,'au')}${button('查看遗传与经历',`profile(${b.id})`)}${button('回到饲养箱','closeBox()','main')}</div>`)
}
