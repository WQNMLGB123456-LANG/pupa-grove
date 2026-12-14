// The last point of each curve is the live quote. Only the game clock rolls the interval.
const STOCK_LIMIT=12, STOCK_SPECIES=Object.keys(SP);
const stockSeasons=['春','夏','秋','冬'];
const stockPeak={rain:0,rhino:1,flat:2,bomb:0,herc:3,goliath:1,saw:2,jewel:3,atlas:1,elephant:1,granti:3,trident:1,giraffe:2,elk:0,metal:3,miyama:2,gold:0,rose:0,sun:1,fork:0,bright:1,lady:0,tiger:1,rosalia:2,diver:3,frog:2};
const stockCycle=t=>Math.floor((((Math.floor((t+1)/2))%30)*4)/30);
const stockWhen=t=>'第 '+(1+Math.floor((t+1)/2))+' 天 '+(t%2?'早':'晚');
const signedStock=n=>n>0?'+'+n:String(n);
const stockClass=n=>n>0?'inc':n<0?'dec':'neutral';
const stockLast=k=>S.market.book[k].curve.at(-2);
const stockChange=k=>S.price[k]-stockLast(k);
const stockRate=k=>signedStock(round(stockChange(k)*100/stockLast(k)))+'%';
const stockFee=value=>Math.ceil(value/100);
const stockQuote=x=>clamp(x,68,142);
function stockFactors(x){
 const fan=x.apps?clamp(Math.round((x.wins*2-x.apps)/x.apps*2+Math.min(2,x.apps*.75)),-2,4):0;
 return [clamp(x.demand-x.supply,-4,4)+Math.min(2,x.purchases)-6*x.releases,fan+x.cup,x.season,x.shock,x.noise+x.revert]
}
function startMarket(state,fresh=false){
 state.market??={book:{},news:[],ledger:[],net:0,since:state.time};
 for(const k of STOCK_SPECIES){
  if(state.market.book[k])continue;
  const value=state.price[k]=stockQuote(Math.round(state.price[k]));
  const curve=[value,value];
  for(let i=1;i<60;i++)curve.unshift(stockQuote(curve[0]+rand(9)-4+Math.round((100-curve[0])/6)));
  state.market.book[k]={curve,qty:0,cost:0,apps:0,wins:0,demand:0,supply:0,purchases:0,releases:0,cup:0,season:0,shock:0,noise:0,revert:0,story:''}
 }
 if(fresh)nextMarket(true);
}
function marketNews(k,headline,delta){
 const a=S.market.news;
 a.unshift({t:S.time,k,headline,delta});if(a.length>80)a.pop()
}
function nextMarket(open=false){
 const m=S.market,season=stockCycle(S.time);
 const pool=['展馆征集活体，收藏需求升温','饲育家协会举办专题展','繁育场集中出货，供给增加','野采丰收，新一批成虫涌入市场'];
 let featured=open?'rain':Math.random()<.56?pick(STOCK_SPECIES):null,idx=open?0:rand(pool.length);
 const hot=light()&&day()%7===0;
 for(const k of STOCK_SPECIES){
  const x=m.book[k],v=S.price[k];
  if(!open){x.curve.push(v);if(x.curve.length>61)x.curve.shift()}
  x.demand=1+rand(6);x.supply=1+rand(6);
  x.apps=x.wins=x.cup=x.purchases=x.releases=0;
  x.season=stockPeak[k]===season?1:stockPeak[k]===(season+2)%4?-1:0;
  x.noise=rand(5)-2;x.revert=Math.round((100-v)*.12);
  x.story='';x.shock=0;
  if(hot&&SP[k].temp[1]<=25){x.story='热浪来袭，买家推迟接虫';x.shock=-5}
  else if(k===featured){x.story=pool[idx];x.shock=(idx<2?1:-1)*(5+rand(4))}
 }
 // Two independent exhibition matches in the forest each half day.
 for(let i=0;i<2;i++){
  const w=pick(STOCK_SPECIES),l=pick(STOCK_SPECIES.filter(k=>k!==w));
  m.book[w].apps++;m.book[w].wins++;m.book[l].apps++
 }
 for(const k of STOCK_SPECIES){
  const x=m.book[k],delta=stockFactors(x).reduce((a,b)=>a+b,0);
  S.price[k]=x.curve[x.curve.length-1]=stockQuote(x.curve.at(-2)+delta);
  if(x.story)marketNews(k,x.story,x.shock);
 }
}
function liveStockMove(k,delta,text){
 const x=S.market.book[k],v=S.price[k];
 S.price[k]=x.curve[x.curve.length-1]=stockQuote(v+delta);
 const change=S.price[k]-v;marketNews(k,text,change);return change
}
function marketBeetle(k,bought){
 const x=S.market.book[k];
 if(bought)x.purchases++;else x.releases++;
 return liveStockMove(k,bought?Number(x.purchases<=2):-6,bought?'你从虫铺购入幼虫':'你向市场转交成虫')
}
function marketDuel(a,b,won,champion){
 const names=[...new Set([a,b])],moves=[];
 for(const k of names){
  const x=S.market.book[k],before=stockFactors(x)[1];
  x.apps+=Number(k===a)+Number(k===b);x.wins+=Number(k===(won?a:b));
  if(champion&&k===a)x.cup+=8;
  const msg=champion&&k===a?'林间杯夺冠，收藏热度上升':a===b?'同种相扑，双方各出场一次':k===(won?a:b)?'相扑获胜':'相扑落败';
  const d=liveStockMove(k,stockFactors(x)[1]-before,msg);
  moves.push(SP[k].name+' '+signedStock(d))
 }
 return '　股价 '+moves.join(' / ')
}
function stockSummary(){
 let value=0,cost=0;
 for(const k of STOCK_SPECIES){const x=S.market.book[k];value+=x.qty*S.price[k];cost+=x.cost}
 return {value,profit:value-cost,net:S.market.net}
}
function stockTrade(k,dir,n){
 if(!Object.hasOwn(SP,k)||![1,-1].includes(dir)||!Number.isSafeInteger(n)||n<1||n>STOCK_LIMIT)return false;
 const x=S.market.book[k],v=S.price[k],total=n*v,fee=dir<0?stockFee(total):0;
 if(dir>0&&(!funds(total)||x.qty+n>STOCK_LIMIT)||dir<0&&x.qty<n)return false;
 const basis=dir<0?Math.round(x.cost*n/x.qty):0,profit=dir<0?total-fee-basis:0;
 if(!Number.isSafeInteger(S.cash-dir*total-fee)||!Number.isSafeInteger(S.market.net+profit))return false;
 S.cash-=dir*total+fee;x.qty+=dir*n;x.cost+=dir>0?total:-basis;
 S.market.net+=profit;
 const a=S.market.ledger;a.unshift({t:S.time,k,dir,n,v,fee,profit});if(a.length>100)a.pop();
 const text=`${dir>0?'买入':'卖出'}${SP[k].name} ${n} 股 × ${v}，${dir>0?'支出 '+total:'到账 '+(total-fee)+'（已扣手续费 '+fee+'，盈亏 '+signedStock(profit)+'）'} 虫币`;
 log(null,text);render();return text
}
function validateMarket(s){
 const m=s.market,ok=(v,lo=0,hi=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;
 const story=v=>typeof v==='string'&&v.length<=100;
 if(!m||!ok(m.since,0,s.time)||!Number.isSafeInteger(m.net)||!Array.isArray(m.ledger)||m.ledger.length>100||!Array.isArray(m.news)||m.news.length>80)throw Error();
 for(const k of STOCK_SPECIES){
  const x=m.book[k];
  if(!x||!Array.isArray(x.curve)||x.curve.length<2||x.curve.length>61||!x.curve.every(v=>ok(v,68,142))||s.price[k]!==x.curve.at(-1)||!ok(x.qty,0,STOCK_LIMIT)||!ok(x.cost,68*x.qty,142*x.qty)||!story(x.story))throw Error();
  if(!['apps','demand','supply','purchases','releases','cup'].every(a=>ok(x[a]))||!ok(x.wins,0,x.apps)||!['shock','season','noise','revert'].every(a=>ok(x[a],-20,20)))throw Error()
 }
 for(const e of [...m.ledger,...m.news])if(!ok(e.t,0,s.time)||typeof e.k!=='string'||!Object.hasOwn(SP,e.k))throw Error();
 if(!m.ledger.every(e=>[1,-1].includes(e.dir)&&ok(e.n,1,STOCK_LIMIT)&&ok(e.v,68,142)&&ok(e.fee,0,18)&&Number.isSafeInteger(e.profit))||!m.news.every(e=>story(e.headline)&&ok(e.delta,-74,74)))throw Error()
}
