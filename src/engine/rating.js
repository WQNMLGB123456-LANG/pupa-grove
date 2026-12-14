function remove(b,why){
 S.archive.unshift({...b,why,left:now()});S.archive.length=Math.min(100,S.archive.length);
 S.list=S.list.filter(x=>x.id!==b.id);if(S.focus===b.id)S.focus=S.list[0]?.id||0
}
function price(b,quote=S.price[b.sp]){return Math.round(spec(b).price*(1+b.mm/(spec(b).base[+(b.sex==='F')]))*(1+rank(b)*.45+b.wins*.07)*(quote/100)*traits10.sale(b))}
