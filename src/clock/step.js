function stepHalf(){
 S.time++;auction10.tick();chronos.before();
 const milestones=[];
 nextMarket();
 for(const b of S.list.slice()){
   if(b.stage==='ready')continue;
   if(b.recover>0)b.recover--;
   const v=spec(b),hc=heat(b),wc=wet(b),fed=!canEat(b)||b.food>0,ok=fed&&!wc&&!hc;
   const shelter=light()&&isTalent(b,'守势','镜甲')&&wc<=0;
   b.hum=clamp(b.hum-(light()?2:1)-(temp(b)>25?1:0)+(b.sp==='rain'&&!light()?1:0)+Number(shelter));
   if(canEat(b)){
     const amount=grub(b)?(b.stage==='L3'?6:4):v.rate*(light()?.63:.37);
     const appetite=isTalent(b,'耐劳','踏风')?.75:isTalent(b,'强颚')?1.12:light()&&isTalent(b,'蛰伏','月蚀')?.65:1;
     b.food=Math.max(0,b.food-Math.round(amount*(b.quirk==='贪吃'?1.25:b.quirk==='好动'?1.12:.95)*appetite*traits10.appetite(b)));
   }
   const recovery=ok?restBonus(b):isTalent(b,'韧性','铁壁')?2:0;
   b.energy=clamp(b.energy+(ok?(b.mark==='体弱'?3:6):(!fed?-9:-4))+(b.mark==='坚韧'&&!ok?2:0)+recovery,5,100);
   if(ok&&b.risk>=2&&!b.mark)noteMark(b,b.risk>=5||b.energy<36?'体弱':Math.random()<.36?'坚韧':'敏感');
   b.risk=ok?0:b.risk+1;
   if(!ok&&b.risk===2){log(b,`${care(b)}，活力正在下降。`);milestones.push(b)}
   if(adult(b)){
     b.age+=.5;keepsake19.step(b);
     if(b.age>=heritage.span(b)){
       log(b,'羽化后第 '+b.age+' 天自然离世。个体卡和日记已留存。');remove(b,'自然离世');milestones.push(b)
     }
   }else{
     if(grub(b)){
       const quality=(fed?1:.28)*(wc?.78:1)*(hc?.8:1)*(b.mark==='敏感'&&!ok?.84:1);
       b.careSum+=quality;b.careN++;habits12.grow(b);b.slow+=Number(b.climate<0&&!hc)*.5;
       const growth=v.weight*[0,.038,.052,.077][ticks(b)]*.5;
       const gain=b.talent==='健壮'?1.08:b.stage==='L3'&&isTalent(b,'破阵','镜甲')?1.12:isTalent(b,'汲取','月蚀')&&b.food>=50?1.10:1;
       b.weight+=growth*quality*gain*traits10.growth(b,ok)*(b.climate<0&&!hc?.91:1);if(typeof nursery!=="undefined")nursery.tick(b,ok);
     }
     b.prog+=.5*(grub(b)&&b.climate<0&&!hc?.78:1)*(ok?1:.8)*(ok&&grub(b)&&isTalent(b,'先驱','踏风')?1.12:1);
     if(b.prog+.00001>=dur[ticks(b)]){
       b.stage=life[ticks(b)+1];b.prog=0;(b.history7??={})[b.stage]=S.time;
       hatch10.stage(b);
       if(b.stage==='pupa')b.food=0;
       log(b,b.stage==='ready'?'蛹壳微动，可以观察羽化了。':`进入${label(b)}阶段。`);
       if(['ready','pupa','L1'].includes(b.stage))milestones.push(b)
     }
   }
 }
 chronos.after(milestones);return milestones
}
