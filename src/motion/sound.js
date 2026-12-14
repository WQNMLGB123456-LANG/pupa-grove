let duelAudio;
function ringSound(type,n=0){
 if(!S.audio)return;
 try{
   const ctx=duelAudio??=new AudioContext();if(ctx.state==='suspended')ctx.resume();
   const osc=(freq,end,length,volume,wave='sine',wait=0)=>{
     const a=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+wait;
     a.type=wave;a.frequency.setValueAtTime(freq,t);a.frequency.exponentialRampToValueAtTime(end,t+length);
     g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(volume,t+.008);g.gain.exponentialRampToValueAtTime(.00001,t+length);
     a.connect(g).connect(ctx.destination);a.start(t);a.stop(t+length+.02)
   }
   if(type==='snap')osc(344,1000,.14,.06,'triangle');
   if(type==='tap')osc(370+n*80,560+n*110,.14,.09,'triangle');
   if(type==='miss')osc(165,75,.16,.08,'triangle');
   if(type==='dice')for(let i=0;i<7;i++)osc(480-i*24,122,.08,.055,'triangle',i*.06+i*i*.009);
   if(type==='impact'){
     osc(184,32,.46,.26,'sine');osc(560,44,.17,.14,'triangle');
     if(n)for(const [i,v] of [660,990,1320].entries())osc(v*.8,v,.48,.045,'sine',.025*i)
   }
   if(type==='victory')for(const [i,f] of [392,494,587,784].entries())osc(f,f,.65,.08,'triangle',i*.115)
 }catch{}
}
