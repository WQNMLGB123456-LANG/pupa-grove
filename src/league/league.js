function newLeague(no,start){
 return cup10.setup({no,start,rung:0,taken:[],caught:0,best:-1,broods:0,fledged:0,exotic:0,earned:0,wins:[],coolDay:-1,eventDay:0})
}
function rivalAt(r){return cup10.opponent(r)}
function cupOpponent(){return rivalAt(S.league.rung)}
function finishDuel(a,b,won,cup,history=[]){
 if(get(a.id)!==a)return '出场记录已变更';
 let l=S.league,prize=0,txt='',champion=false;
 const cp10=combat10.score(a),foe10=combat10.score(b);
 a.energy=clamp(a.energy-10,5,100);
 if(won){if(!a.wins)prize+=60;a.wins++}else a.loss++;
 if(cup&&won&&cupOpponent()?.id===b.id){
   const upset=cup10.underdog(cp10,foe10);
   prize+=cupOpponent().prize10+upset;l.wins.push({name:a.name,id:a.id,sp:a.sp,day:day(),cp10,foe10});l.rung++;
   if(upset)txt='　✧ 以弱胜强，含额外 40 虫币。';
   if(l.rung===cup10.total(l)){
    champion=true;
    S.medals.unshift({no:l.no,portrait:[a.sex,a.variant,a.jaw,a.genes],id:a.id,name:a.name,day:day(),sp:a.sp,mm:a.mm,line:a.line,talent:a.talent});
    S.medals.length=Math.min(60,S.medals.length);
    txt+='　🏆 林间杯冠军！已载入荣誉册。';a.crowns=(a.crowns||0)+1
   }else txt+='　晋级！下一站为「'+cup10.title(l.rung)+'」。'
 }
 if(cup&&!won)txt='　保留晋级进度，可换一只再试。';
 S.cash+=prize;txt+=marketDuel(a.sp,b.sp,won,champion);
 const trace=chitin14.record(a,history);
 if(a.wins+a.loss===1)keepsake19.register(a,'duel');
 const result=`${won?'获胜':'惜败'} · 活力 −10${prize?' · 奖金 +'+prize+' 虫币':''}${txt}${trace}`;
 log(a,`${cup?'林间杯':'自由相扑'}对阵${spec(b).name}「${b.name}」，${result}`);save();
 return result
}
function seasonDay(){return day()-S.league.start+1}
