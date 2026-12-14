function familyMark(b){
 const n=LINES.indexOf(b.line);return n<0?'基础系':`${lineSign[n]} ${lineLabel(b)}`
}
const talentStyle={
 灵巧:'侧闪',健壮:'恢复',鎏金:'专属技',强颚:'钳制',韧性:'免失衡',逆鳞:'绝境',
 先驱:'抢攻',洞察:'克制',踏风:'追击',磐根:'稳固',耐劳:'省力',铁壁:'救场',
 守势:'架守',破阵:'破守',镜甲:'反震',追击:'变招',反扑:'反攻',雷霆:'连击',
 蓄锐:'蓄力',后劲:'后程',燎原:'叠加',汲取:'吸收',蛰伏:'觉醒',月蚀:'封技'
};
const talentSymbol=name=>typeof ringRune==='function'?ringRune(name):icon('gene');
function fusionMatches(){
 const adults=S.list.filter(adult),pairs=[];
 for(let i=0;i<adults.length;i++)for(const b of adults.slice(i+1)){
   const a=adults[i],blend=combo(a,b);
   if(blend&&compatible(a,b)&&!pairs.some(p=>p.blend===blend))pairs.push({a,b,blend})
 }
 return pairs
}
function titleTrait(b){
 if(!adult(b))return `<button onclick="ancestry(${b.id})" class="traitBand">${icon('gene')}<b>${b.gen?'F'+b.gen+' · 子代':'成长中'}</b><span>查看家谱　·　羽化后鉴定</span>${icon('right')}</button>`;
 return `<button class="traitBand ${elite.includes(b.talent)?'talentGold':''}" onclick="talentBox(${b.id})"><b>${talentSymbol(b.talent)}${traitLabel(b)}</b><span>${familyMark(b)}</span><small>特性详情 ${icon('right')}</small></button>`
}
function effectCard(b){
 return `<div class="skillPanel"><div class="row between"><h3 class="row">${talentSymbol(b.talent)}${elite.includes(b.talent)?'融合特性':'天生特性'} · ${traitLabel(b)}</h3><span class="chip">${familyMark(b)}</span></div><span class="muted">${esc(b.fromTrait)}${b.lineParent?'　·　家纹来自 #'+pad(b.lineParent):''}</span>
 <div><b>相扑 · ${traits10.group(b.talent)}</b>　${fightTrait(b.talent)}</div><div><b>饲育</b>　${traitPairs[b.talent]}</div>
 ${b.mark?`<div><b>后天 · ${b.mark}</b>　${markText[b.mark]}，不会遗传。</div>`:''}</div>`
}
function talentBox(id){
 let b=get(id)||S.archive.find(x=>x.id===id);if(!b||!adult(b))return;
 let c=recipes.find(r=>r.includes(b.talent));let key=c?.find(t=>t!==b.talent);if(!c)return atlas(1);
 modal('特性与家纹',`<div class="row">${pic(b,99)}<div class="grow"><h3>${esc(b.name)}　${sex(b)} · ${spec(b).name}</h3><p>${morph(b)}</p><span class="muted">${individual(b)}　·　${b.mm} mm　·　${spec(b).skill}</span></div></div>${effectCard(b)}
 <div class="res"><h3>${c[0]} × ${c[1]}　→　${c[2]}</h3>
 ${elite.includes(b.talent)?'此为稀有融合特性，有机会传给后代。':`寻找拥有「${key}」的同种异性，有机会让后代获得「${c[2]}」。`}<p>${fightTrait(c[2])}</p></div>
 <div class="bar">${get(id)&&!b.burst8?button('配对',`breeding(${id})`,'main'):''}${button('看家谱',`ancestry(${id})`)}${button('查同类特性','traitGuide10.related('+allTraits.indexOf(b.talent)+')')}${button('特性图鉴','atlas(1)')}${button('个体档案',`profile(${id})`)}</div>`)
}
function ancestry(id){
 const all=[...S.list,...S.archive],find=n=>all.find(v=>v.id===n)||heritage.findLoan(n),b=find(id);if(!b)return;
 function leaf(v,role){return `<button class="relative" onclick="ancestry(${v.id})">${pic(v,60)}<div><small>${role} · #${pad(v.id)}</small><b>${esc(v.name)} ${sex(v)}</b><span>${adult(v)?`${traitLabel(v)} · ${lineLabel(v)}`:label(v)}</span></div></button>`}
 
 let parents=b.parents.map(find).filter(Boolean),kids=all.filter(v=>v.parents.includes(id)),grand=[...new Set(parents.flatMap(v=>v.parents))].map(find).filter(Boolean);
 modal('血统家谱',`<p>${spec(b).name}　·　${b.gen?'第 '+b.gen+' 代':'创始个体'}　${get(id)?'':b.guest8?'· 保育站借配':'· 已归档'}</p>
 ${grand.length?`<div class="familyTree">${grand.map(v=>leaf(v,'祖辈')).join('')}</div>`:''}
 ${parents.length?`<div class="familyTree">${parents.map(v=>leaf(v,'亲本')).join('')}</div><div class="treeDown">↓</div>`:`<p class="muted center">${esc(b.source)}</p>`}
 <div class="item highlight">${pic(b,85)}<div class="grow"><h3>${esc(b.name)} ${sex(b)} · #${pad(id)}</h3><span>${adult(b)?`${familyMark(b)}　/　${b.talent}`:label(b)}</span><small>${adult(b)?esc(b.fromTrait):'羽化后查看特性与家纹'}</small></div>${button('档案',`profile(${id})`)}</div>
 ${kids.length?`<div class="treeDown">↓</div><div class="familyTree">${kids.map(v=>leaf(v,'子代')).join('')}</div>`:'<span class="muted center">还没有留下子代</span>'}
 <small>点任意亲属继续追溯。每只子代各有一半机会继承任一亲本的家纹，家纹与天生特性分开遗传。</small>`)
}
function atlas(tab=0,query=''){
 const sample=catalogued(),record=new Set(S.disc.sp),names=new Set(S.disc.talents),lines=new Set(S.disc.lines);
 const nav=`<div class="bar atlasbar">${['物种 '+record.size+'/'+Object.keys(SP).length,'特性 '+names.size+'/'+allTraits.length,'家纹 '+LINES.filter(k=>lines.has(k)).length+'/'+LINES.length,'花色预览'].map((t,i)=>button(t,`atlas(${i})`,tab===i?'main':'')).join('')}</div>`;
 let s='';
 if(tab===0){
  s=`<div class="wild-atlas-top">${button('去林间找虫','wildTrip()','main')}${button('五大首领 · 出没条件','pupaField.bestiary()')}<span>物种以学名为准，特别色为游戏创作。</span></div><div class="dexGrid">${Object.entries(SP).map(([k,v])=>{
   let list=sample.filter(b=>b.sp===k),best=Math.max(...list.map(b=>b.mm));
   return `<button class="dexEntry" onclick="speciesBox('${k}')"><div class="dexArt">${pic(example(k),112)}<i>${record.has(k)?'已记录':'待发现'}</i></div><b>${v.name}</b><small>${v.skill}　·　${list.length?best+' mm':'未记录'}</small></button>`
  }).join('')}</div><small>点任一物种查看雌雄、栖地及采集入口。发现记录跨赛季保存，最大体型参考本架和最近 100 只归档甲虫。</small>`
 }else if(tab===1){
  s=traitGuide10.page(names,query);
 }else if(tab===2){
  s=`<div class="lineRows">${LINES.map((line,i)=>{const count=sample.filter(x=>x.line===line);return `<div class="item">${pic({...example('rain'),line},90)}<div class="grow"><b>${lineSign[i]} ${line}系</b><span class="muted">${count.length?'记录 '+count.length+' 只':lines.has(line)?'已收录':'待发现'}</span>${count.length?`<button class="smallbtn" style="justify-content:flex-start" onclick="ancestry(${count[0].id})">${esc(count[0].name)}的家谱 ›</button>`:''}</div></div>`}).join('')}</div><p>家纹绘在前胸背板上。子代随机承接一方的纹章，若双亲家纹相同则稳定传承。虫铺的基础血统没有家纹。</p>`
 }else s=palettePage();
 modal('饲育图鉴',nav+s,'wide');if(tab===3)swatch();if(tab===1)traitGuide10.filter()
}
function speciesBox(sp){
 const v=SP[sp],all=catalogued().filter(b=>b.sp===sp);
 modal(v.name,`<div class="columns center">${['M','F'].map(s=>`<div class="card"><div style="display:flex;justify-content:center">${pic(example(sp,s),110)}</div><b>${s==='M'?'雄性':'雌性'} · 基础色</b></div>`).join('')}</div><i>${v.latin}</i><p>${v.face}${v.back}</p>${heritage.reference(sp)}
 ${rows([['专属技',v.skill],['出没地点',pupaField.whereSpecies(sp)],['饲育环境',v.box],['幼体食材',v.food==='虫食'?'虫食':v.sub],['成虫食物',v.food],['游戏舒适区',v.temp.join('–')+'°C　'+v.wet.join('–')+'%']])}
 ${all.length?`<div class="bar">${all.map(b=>button(esc(b.name),`profile(${b.id})`)).join('')}</div>`:''}<div class="bar">${button('去栖地寻找',`pupaField.findSpecies('${sp}')`,'main')}${button('预览花色',`previewSpec('${sp}')`)}${button('返回图鉴','atlas()')}</div><small>游戏版的标记、遗传与照料参数为虚构。<a href="${v.src}" target="_blank" rel="noopener noreferrer">参考资料 ↗</a></small>`)
}
function previewSpec(sp){atlas(3);$('paintSp').value=sp;swatch()}
function palettePage(){
 function paletteMenu(t,id,pairs){return `<label class="row"><span>${t}</span><select aria-label="${t}" id="${id}" onchange="swatch()">${Object.entries(pairs).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>`}
 return `<div class="paintWrap"><div><div id="paintArt"><canvas width="336" height="336" id="sampleArt"></canvas></div><h3 id="paintName" class="center"></h3></div>
 <div class="paintControls">${paletteMenu('物种','paintSp',Object.fromEntries(Object.entries(SP).map(([k,v])=>[k,v.name])))}${paletteMenu('性别','paintSex',{M:'雄',F:'雌'})}${paletteMenu('底色','paintH',Object.fromEntries(Object.entries(colors).map(([k,s])=>[k,fantasyHues.includes(k)?s+' · 特别色':s])))}${paletteMenu('花纹','paintP',coat)}${paletteMenu('家纹','paintLine',Object.fromEntries(['',...LINES].map(v=>[v,v||'无'])))}<div class="row">${button('随机看看','mixPaint()')}${button('去野采','wildTrip()','main')}</div></div></div><div class="wild-swatch">${Object.entries(colors).map(([k,h])=>`<button data-h="${k}" onclick="$('paintH').value='${k}';swatch()">${h}</button>`).join('')}</div><small>焰心、薄荷霜、桃花雪、冰川、星云、极光、熔岩和绮虹为虚构特别色。它们能遗传，也可能作为隐性配色传给后代。底色同时遗传两种不同彩色时，按上方从左到右的顺序优先显示。花色预览不会改动饲育架。</small>`
}
function swatch(){
 let v=id=>$(id).value, b={...example(v('paintSp'),v('paintSex')),line:v('paintLine'),genes:{...basic(),h:v('paintH')+'N',p:v('paintP')+'N'}};
 for(const k of document.querySelectorAll('.wild-swatch button'))k.classList.toggle('chosen',k.dataset.h===v('paintH'));
 let c=$('sampleArt').getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.clearRect(0,0,336,336);c.drawImage(typeof bugHD==='function'?bugHD(b):sprite(b),0,0,336,336);$('paintName').textContent=`${spec(b).name} ${sex(b)}　·　${morph(b)}`
}
function mixPaint(){document.querySelectorAll('.paintControls select').forEach(el=>{if(el.id!=='paintSp')el.selectedIndex=rand(el.options.length)});swatch()}

// Filtering never inspects the hidden traits of eggs, larvae or pupae.
const traitGuide10=(()=>{
 function page(names,query){
  const pairs=fusionMatches();
  return `<section class="tg10">
   <div class="tg10Top"><div><b>天生特性</b><span>普通 ${traits.filter(t=>names.has(t)).length} / ${traits.length}　·　融合 ${elite.filter(t=>names.has(t)).length} / ${elite.length}</span></div>
   <div class="tg10Search"><input id="tgQuery" type="search" aria-label="检索特性" placeholder="搜特性、招式、效果或虫名" value="${esc(query)}" oninput="traitGuide10.filter()">
   <select id="tgType" aria-label="筛选来源或收录状态" onchange="traitGuide10.filter()"><option value="any">所有特性</option><option value="basic">普通特性</option><option value="elite">融合特性</option><option value="have">当前持有</option><option value="seen">已收录</option><option value="new">未收录</option></select></div></div>
   <div class="tg10Nav" id="tgNav">${['全部',...traits10.categories].map((name,j)=>`<button type="button" aria-pressed="${!j}" onclick="traitGuide10.filter(${j})">${j?ringRune(runeList[j-1][2].split(' ')[0]):''}${name}</button>`).join('')}</div>
   ${pairs.length?`<div class="bar"><b>现在可融合</b>${pairs.map(({a,b,blend})=>button(`${esc(a.name)} × ${esc(b.name)} → ${blend}`,`breeding(${a.id},${b.id})`,'main')).join('')}</div>`:''}
   <div class="tg10Info"><span id="tgCount" role="status"></span><details><summary>触发与遗传规则</summary>
   <p>每只甲虫有一种天生特性。羽化后收录，普通特性也可由随机遗传获得。配方中的同种异性亲本，每枚卵有 6% 概率融合，定向融合可提高到 18%。已有融合特性也能直接遗传。后天经历不会传给子代。</p>
   <p>角力加成先计入分数，再计算本轮胜负和推退距离。烟幕成功时不会被额外推退。专属技按标注的类型参与克制，“换招”按六个招式按钮区分。耐力上限 100，存果、连击等每场重新计算。赛场的回合记录会列出双方触发的效果。</p></details></div>
   <div class="tg10Grid" id="tgList"></div></section>`
 }
 function filter(index){
  const nav=$('tgNav');if(!nav)return;
  const buttons=[...nav.children];
  if(index===undefined)index=buttons.findIndex(btn=>btn.getAttribute('aria-pressed')==='true');
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
  const type=$('tgType').value,q=$('tgQuery').value.trim().toLowerCase(),terms=q.split(/\s+/);
  const sample=catalogued(),seen=new Set(S.disc.talents),roster=S.list.filter(adult);
  const cards=[];
  const ordered=allTraits.includes(q)?[q,...allTraits.filter(t=>t!==q)]:allTraits;
  for(const t of ordered){
   const group=traits10.group(t),rare=elite.includes(t),owned=roster.filter(b=>b.talent===t);
   if(index&&group!==traits10.categories[index-1])continue;
   if(!({any:true,basic:!rare,elite:rare,have:owned.length>0,seen:seen.has(t),new:!seen.has(t)})[type])continue;
   const row=recipes.find(x=>x.includes(t)),archive=sample.filter(b=>b.talent===t&&!get(b.id)),fight=fightTrait(t);
   const text=[t,group,talentStyle[t],fight,traitPairs[t],...owned.concat(archive).map(b=>b.name)].join(' ').toLowerCase();
   if(!terms.every(word=>text.includes(word)))continue;
   cards.push(`<article class="tg10Card${rare?' tg10Rare':''}">
    <div><b>${ringRune(t)}${t}</b><small>${rare?'融合 · ':''}${group} / ${talentStyle[t]}</small></div>
    <p>${fight}</p>
    <details ${q?'open':''}><summary>${owned.length?'持有 '+owned.length+' 只':seen.has(t)?'已收录':'待发现'}　·　饲育与配方</summary>
     <p>${traitPairs[t]}</p><div class="tg10Pair">${row.map((v,j)=>`${j===1?'×':j===2?'→':''}${v===t?`<b>${v}</b>`:`<button onclick="atlas(1,'${v}')">${v}</button>`}`).join('')}</div>
     ${owned.concat(archive).slice(0,5).map(b=>`<button class="tg10Owner" onclick="profile(${b.id})">${esc(b.name)}${get(b.id)?'':'（归档）'} ›</button>`).join('')}
    </details>
   </article>`)
  }
  $('tgCount').textContent=`找到 ${cards.length} 种`;
  $('tgList').innerHTML=cards.join('')||`<div class="tg10Empty">没有符合条件的特性。${button('重置筛选','atlas(1)')}</div>`
 }
 function related(i){atlas(1);filter(1+traits10.categories.indexOf(traits10.group(allTraits[i])))}
 return {page,filter,related}
})();
