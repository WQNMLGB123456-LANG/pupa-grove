function gauge(t,now){
 const ms=t.step?t.fast:t.slow;
 const leg=Math.max(0,now-t.start)/ms,phase=leg%1;
 const forward=((Math.floor(leg)+(t.reverseFromRight?1:0))&1)===0;
 // Smoothly swing out of a slow turnaround into a fast collision at the centre.
 const arc=phase-.43*Math.sin(Math.PI*2*phase)/(Math.PI*2);
 return {x:forward?arc:1-arc,sign:forward?1:-1,velocity:now<t.start?0:840/ms*(1-.43*Math.cos(2*Math.PI*phase))}
}
