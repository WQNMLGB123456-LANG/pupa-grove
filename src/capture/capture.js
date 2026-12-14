function release(again){
 if(!ready())return map();
 prize=null;
 if(again&&station(outing)){if(outing.selected)outing.selected.gone=true;explore(outing)}else map()
}
function choose(){
 if(!ready()||!prize.rare||prize.won)return map();
 const {b,j}=prize,v=venues[locations[j].venue];
 const roster=S.list.filter(adult);
 modal('稀有挑战　/　选择出战甲虫',`<section class="duelList">
  <div class="duelRival">${pic(b,85)}<div><b>野生${spec(b).name} ${sex(b)}　·　${rarity(b)}　·　${b.mm} mm</b><small>${spec(b).skill}　 /　 ${b.talent}　${fightTrait(b.talent)}</small>${v.name}　·　${v.plus}　 /　 ${v.minus}</div></div>
  <p>赢了才能收服，输了可以更换选手重试。挑战不扣活力，不计入战绩，不改变股价。${practice()?'今日采集箱已满，只可练习。':''}</p>
  <div class="duelGrid">${roster.map(a=>`<article class="duelChoice">${pic(a,80)}<div class="grow"><b>${esc(a.name)} ${sex(a)}　<small>${spec(a).name}</small></b><div>${a.mm} mm　活力 ${a.energy}</div><span>${ringRune(a.talent)}${a.talent} · ${spec(a).skill}</span></div>${button('挑战',`pupaField.fight(${a.id})`,'main')}<small>${fightTrait(a.talent)}</small></article>`).join('')||'<p>饲育室里还没有成虫。可以放归它，先去寻找普通个体。</p>'}</div>
  ${button('返回野采','pupaField.show()')}</section>`,'wide')
}
function fight(id){
 if(!ready()||!prize.rare||prize.won||!adult(get(id)))return map();
 const p=prize;
 duelRing.hunt(id,{b:p.b,venue:locations[p.j].venue,
  finish(won){
   if(p!==prize||!ready())return '这次相遇已经结束。';
   p.tries++;p.won=won;
   if(won)p.champion=id;
   return won?practice()?'挑战成功！今日采集箱已使用，本次为练习。':'挑战成功！'+spec(p.b).name+'收起了架势，可以收服了。':'它没走远。还可以重试或换一只甲虫出战。'
  },
  actions(won,id){
   if(!won)return button('返回野采','pupaField.show()')+button('换一只','pupaField.choose()')+button('再次挑战',`pupaField.fight(${id})`,'main');
   return button('查看个体','pupaField.show()')+(practice()?button('放归换地点','pupaField.release(false)','main'):(!space()?button('整理腾位','rackOffice.open("field")','main')+button('扩建','space11.open("field")'):button('带回饲育室','catchBug()','main')))
  }
 })
}
function take(){
 if(!ready()||!$('modal').open||!space()||practice()||prize.rare&&!prize.won)return;
 const {b,champion,won}=prize;end();prize=null;
 b.id=S.next++;keep(b);S.fieldCount=S.walk===day()?(S.fieldCount||1)+1:1;S.walk=day();
 if(won)log(b,'稀有遭遇 · '+(get(champion)?.name||'我方成虫')+'赢下野采相扑，成功收服。');
 focusBug(b.id);profile(b.id)
}
