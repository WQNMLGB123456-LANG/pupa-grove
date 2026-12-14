function makeCatch(sp,quality,habitatName){
 const score=clamp(quality,0,2);
 const g=wild(),h=pick(['A','C','P','W']),p=pick(['S','D','L','V']);
 g.h=score===2?h+h:score||rand(2)?h+'N':'NN';
 g.p=score===2?p+p:score||g.h==='NN'?p+'N':'NN';
 if(score===2)g.size[rand(6)]=2;
 const m=S.list.filter(v=>v.sp===sp&&adult(v));
 const sex=m.length&&m.every(v=>v.sex===m[0].sex)?m[0].sex==='M'?'F':'M':pick(['M','F']);
 return make(sp,'adult',{genes:g,sex,source:'野采 · '+habitatName,origin:'野采',wildQuality:score,fromTrait:'野生个体',line:pick(LINES.slice(0,6)),talent:pick(traits),age:2+rand(6),food:63+rand(26),name:pick(nick)+pad(S.next)})
}
