// The index estimates general fitness. Only the physical baseline enters a roll.
// Training and experience saturate so a veteran can still lose a bad matchup.
const combat10=(()=>{
 function trained(b){return b.keeper?clamp(b.train10||0,0,4):nursery.training(b)}
 function values(b){
  const ratio=b.mm/spec(b).base[Number(b.sex==='F')],mark=b.mark==='坚韧'?3:b.mark==='体弱'?-3:0;
  const energy=clamp(b.energy??75),practice=trained(b);
  const record=Math.min(60,Math.round(13*Math.log1p(Math.max(0,b.wins||0)))+Math.min(3,b.crowns||0)*5);
  const body=clamp(330+Math.round((ratio-1)*240),230,430);
  const form=40+Math.round(energy*1.35)+mark*8;
  const ability=traits10.rating(b);
  const base=practice+Math.floor(record/18)+clamp(45+Math.round((ratio-1)*28)+Math.round((energy-75)*.18)+mark,27,66);
  return {body,form,ability,practice,record,ratio,base,total:body+form+ability+practice*10+record}
 }
 const score=b=>adult(b)?values(b).total:0;
 const badge=b=>adult(b)?`<span class="cpSeal">战力 <b>${score(b)}</b></span>`:'';
 function panel(b){
  if(!adult(b))return '';
  const v=values(b),rows=[
   ['体型',v.body,430,'同种同性别基准的 '+Math.round(v.ratio*100)+'%'],
   ['状态',v.form,199,'活力 '+b.energy+(b.mark?' · '+b.mark:'')],
   ['特性',v.ability,100,b.talent+' · '+traits10.group(b.talent)],
   ['训练',v.practice*10,40,'竞技培养 '+v.practice+' / 4'],
   ['经验',v.record,60,(b.wins||0)+' 胜 · '+(b.crowns||0)+' 冠']
  ];
  return `<details class="cpPanel"><summary>${badge(b)}<span>基础角力 ${v.base}</span><em>战力分解</em></summary>
   <div>${rows.map(([name,n,max,txt])=>`<div class="cpLine"><span>${name}</span><i><u style="width:${clamp(n/max*100)}%"></u></i><b>${n}</b><small>${esc(txt)}</small></div>`).join('')}
   <p>活力下降会影响战力，休息后可恢复。每 18 点经验增加 1 点基础角力。花色和身价不加分。</p><p>每回合从基础角力起算，叠加实际触发的特性、出招、场地和操作，再浮动 ±25%。特性估分只供选手比较。</p></div></details>`
 }
 return {score,badge,panel,trained,base:b=>values(b).base,values}
})();