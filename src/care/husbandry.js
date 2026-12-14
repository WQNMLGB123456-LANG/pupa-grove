function temp(b){const x=23+(light()?1:0)+b.climate+(day()%7===0&&S.league?.coolDay!==day()?3:0);return S?.studio7?.kit?.includes(2)&&!b.manual7?clamp(x,...spec(b).temp):x}
function wet(b){return b.hum<moistureBand(b)[0]?-1:b.hum>spec(b).wet[1]?1:0}
function heat(b){const t=temp(b),r=spec(b).temp;return t<r[0]?-1:t>r[1]?1:0}
function care(b){
 if(b.stage==='ready')return '待羽化';
 if(canEat(b)&&b.food<23)return !b.food?'缺食':grub(b)&&spec(b).food!=='虫食'?'食材将尽':'待喂食';
 if(wet(b))return wet(b)<0?'偏干':'过湿';
 if(heat(b))return heat(b)<0?'偏冷':'偏热';
 if(b.energy<55)return '恢复中';
 return ''
}
function action(b){
 if(b.stage==='ready')return ['蛹壳微动','蛹壳颜色加深了。安静观察，等它自己破壳。'];
 if(b.stage==='egg')return ['孵化中','卵壳慢慢膨大，还看不清它的花色。'];
 if(b.stage==='pupa')return ['蛹室静养','蛹室里偶尔传来轻微的响动，保持湿度，别翻动它。'];
 if(b.food<23&&adult(b)&&spec(b).food==='叶食')return ['寻找鲜叶','叶片快吃完了，该给它放几片新叶了。'];
 if(b.food<23)return grub(b)?['寻找食物',`${foodName(b)}快吃光了，能看见密密的食痕。`]:['正在觅食',spec(b).food==='虫食'?'它正在找食物，食碟里没剩多少了。':'它不停地试探食碟边缘，换一枚新果冻吧。'];
 if(wet(b)===-1)return ['寻找湿处','表层有些干，它在往湿润的角落移动。'];
 if(wet(b)===1)return ['避开积水','箱壁挂满水珠，它正在往高处爬。'];
 if(heat(b))return heat(b)>0?['躲避高温','它不愿出来，试试把箱子挪去阴凉处。']:['活动迟缓','身体几乎一动不动，移回温暖处看看。'];
 if(b.energy<55)return ['休养中','动作比往常慢。食物和环境合适时，它会慢慢恢复。'];
 if(grub(b))return b.prog>=dur[ticks(b)]-1&&b.stage==='L3'?['准备化蛹','它逐渐停食，开始压实周围的基质。']:['正在取食',`身体轻轻收缩，${foodName(b)}里留下了新的食痕。`];
 if(light())return ['日间休息',b.sp==='bomb'?'它收起长足，在石缝旁休息。':'光线亮起来了，它正缩在树皮的阴影里。'];
 return [b.quirk==='谨慎'?'试探四周':b.quirk==='贪吃'?'寻找食物':'夜间活动',`它${spec(b).move}，${b.quirk==='好动'?'几乎停不下来。':b.quirk==='谨慎'?'触角在轻轻摆动。':'不时停下来探一探。'}`]
}
function noteMark(b,kind){
 b.mark=kind;log(b,`留下经历「${kind}」。它会影响今后的状态，不会传给后代。`)
}
