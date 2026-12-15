// The match has already settled before a move starts. This sampler only reads
// its result. A given instant yields the same pose when scrubbing backwards.
const wrestle15=(()=>{
 const {sin,cos,min,max,abs,PI}=Math;
 const sat=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t;
 function ease(x,a,b){const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
 function rig(T,b,side){
  const body=chitin14.create(T,b),legs=limbs14.create(T,b,body.width,body);
  const node=new T.Group();node.name=side===1?'Left contender':'Right contender';node.add(body.group,legs.group);
  const [style,size,color]=attack11.form(b);
  const scale=min(1.068,max(.69,.95*(size/359)*(b.mm/spec(b).base[+(b.sex==='F')])**.31));
  node.scale.setScalar(scale);
  const type=attack11.short(b)?'shoulder':style;
  return {body,legs,node,b,side,type,scale,color,front:body.length-1}
 }
 function sample(pair,g,now,kind){
  const h=g.history[0],reduced=reduceMotion&&!g.demo;
  const active=!!h&&g.lock&&!reduced,t=active?sat((now-g.launch)/1280):1;
  const z=reduced?0:now/1000,win=h?.win?0:1,dir=win?-1:1,top=pair[win];
  const move=h&&(win?h.j:h.i),special=move===5;
  const pulse=(a,b,c)=>ease(t,a,b)*(1-ease(t,b,c));
  const span=(a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
  const crouch=pulse(.0,.137,.323),wind=pulse(.026,.178,.337),feint=pulse(.05,.223,.402);
  const engage=span(.14,.32,.555,.941),push=span(.288,.414,.579,.803);
  const flash=pulse(.289,.331,.419),jolt=pulse(.299,.34,.453),settle=pulse(.731,.795,.903);
  const lift=span(.329,.538,.58,.798),launch=ease(t,.348,.782);
  const trial=g.trial||{},ready=!g.lock&&!g.over&&!reduced;
  const held=ready&&trial.mode===4?trial.press?.power||0:0;
  const crank=held?Math.exp(-max(0,now-trial.last)/92):0;
  const aim=trial.mode===3?max(-.6,min(.6,(trial.flick?.report?.yaw||0)*PI/180)):0;
  const point=active?mix(g.prev,g.pos,launch):g.pos;
  const mid=point*.0145;
  const high=special&&['scoop','pincer','silver','trio','plow','cage','sweep'].includes(top.type);
  const airPower=move===4||h?.amount===0?0:high?1:special&&top.type==='kick'?.79:
   trial.mode===3&&h?.bonus===18&&win===0?.74:special?.39:move===1?.13:.239;
  const flight=airPower*lift;
  const recoil=pulse(.351,.513,.932);
  for(let n=0;n<2;n++){
   const {body,legs,node,type,side:s,scale,front}=pair[n],f=n?g.b:g.a;
   const success=n===win,i=active?(n?h.j:h.i):ready?(n?g.hint:g.choice):0;
   const atk=i===5,kindId=kind(f,i??0),defend=kindId===1;
   const commitment=success?1:1-ease(t,.295,.443);
   const force=(atk?1:kindId===3?.54:kindId===0?.35:.15)*commitment;
   const quick=ready&&trial.step>0,charge=n?0:held;
   const loaded=ready&&(f.charged||i===4);
   let drive=success?push:.65*flash,brace=crouch*.53+.35*engage+.16*settle;
   let yaw=.031*sin(2*z+s)*(!active?1:1-engage),lean=0,up=0,roll=0,neck=0,bend=0,open=.043,slip=0;
   let shift=0,slide=0,claw=0,tuck=0;
   if(!active){
    brace=quick?.376:loaded?.38:defend?.293:.043;
    if(quick&&trial.mode===1&&trial.block){
     slide=((n?trial.block.target:trial.block.x)-.5)*1.32;yaw+=s*slide*.32
    }else if(quick&&trial.mode===3&&trial.flick){
     slide=((n?trial.flick.ty:trial.flick.y)-.5)*1.08;lean+=n?0:(trial.flick.x-.265)*.139
    }
    brace+=charge*.53;shift=(quick?.13:0)+charge*.193+(!n?crank*.074:0);
    neck+=.038*sin(z*2.62+s)-.155*brace;open+=.04*(1+sin(z*2.9+s));
    if(g.over&&g.won===!n)neck+=.17;
   }else{
    shift=-.136*wind+drive*.095;
    neck=-.092*crouch+.036*drive;lean=.034*drive;
    if(kindId===1){brace+=.71*engage;shift+=.061*engage;roll=.09*engage*s}
    if(kindId===2){slip=.59*feint;slide+=s*slip; yaw-=.4*feint;roll+=.133*feint}
    if(kindId===3){open+=.29*feint;claw+=push;neck-=.11*wind}
    if(kindId===4){brace+=.64*engage;neck-=.095*push;shift-=.168*wind}
    const bite=pulse(.278,.388,.579),two=pulse(.497,.58,.721),turn=pulse(.24,.378,.613);
    const shove=force*push,toss=force*lift,curl=force*engage;
    switch(type){
     case 'scoop':{
      const low=span(.045,.27,.337,.531);
      neck+=force*(-.557*low+.041*lift);lean+=force*(-.095*low+.105*lift);
      roll+=.128*toss; bend+=.124*toss;shift+=.079*force*turn;brace+=force*.39*low;
      break
     }
     case 'pincer':case 'silver':
      neck+=force*(-.211*feint+.058*bite+.124*lift);lean+=.234*toss;shift+=.106*shove;
      bend+=(type==='silver'?.32:.122)*toss;slide+=s*(type==='silver'?.354:.104)*toss;break;
     case 'trio':case 'cage':
      neck+=-.217*force*feint+.146*toss;lean+=.148*toss;
      bend+=type==='cage'?.103*sin(t*31)*curl:.14*shove;brace+=.33*curl;break;
     case 'plow':case 'drive':case 'shoulder':
      brace+=.42*curl;shift+=force*(.124*bite+.146*two-.127*feint);neck+=.104*force*(two+bite);
      lean+=toss*(type==='plow'?.143:.081);roll+=.08*force*(two-bite);break;
     case 'lock':case 'clasp':case 'sickle':case 'rack':case 'hook':case 'tow':
      open+=force*(.31*feint+(type==='clasp'?.175*pulse(.383,.466,.532):0));
      claw+=type==='clasp'?force*(bite+two):shove;brace+=.33*curl;
      neck+=force*(-.079*feint+.126*lift);lean+=.067*toss;
      if(type==='tow')shift-=.26*toss;
      if(type==='sickle'||type==='hook')bend+=force*(type==='sickle'?.303*sin(t*24)*push:.264*bite-.267*two);
      if(type==='rack'){slide+=s*.27*force*feint;yaw-=.26*force*feint}break;
     case 'orbit':case 'arc':case 'dash':case 'probe':case 'paddle':
      slip+=force*(type==='dash'?.81:.42)*feint;slide+=s*force*(.25*feint-.27*turn);
      yaw+=force*(.388*turn-.195*feint);open+=.213*force*feint;claw+=shove;
      if(type==='paddle')drive+=.33*force*two;
      if(type==='probe')bend+=.202*force*sin(t*31)*turn;break;
     case 'sweep':case 'spin':case 'mirror':case 'mist':
      yaw+=force*((type==='mist'?2.39:.83)*feint-.35*turn);
      slide+=s*force*(type==='mist'?.82:.49)*feint;lean+=toss*.19;roll+=.34*shove;
      bend+=force*(.205*feint-.179*turn);break;
     case 'kick':case 'vault':case 'roll':case 'flare':
      up+=force*(type==='kick'?.557:.207)*turn;
      lean+=force*(.302*feint-.206*turn);roll+=force*(type==='roll'?1.47:.314)*turn;
      tuck=type==='roll'?.87*curl:0;drive+=.266*force*turn;break
    }
    if(success){
     yaw+=aim*push*.58;slide+=s*aim*.376*push;shift-=.075*jolt;
    }else{
     up+=flight*(high?.727:.548);
     lean+=flight*.389+recoil*.075;neck+=.072*recoil;
     roll-=s*(flight*.455+.13*recoil);
     yaw+=s*(.17*recoil+.172*flight);slide-=s*(.235*flight+aim*.465*push);
     shift-=flight*.384*ease(t,.47,.66)+.115*pulse(.41,.676,.93);
     if(top.type==='tow'&&special)shift+=.26*lift
    }
   }
   const range=(front-1)*scale;
   const contact=scale*(success?1.012:.967)+range*(success?(top.type==='pincer'?.534:.652):.267);
   const idle=front*scale+.363+.035*sin(z*2+s);
   const off=mix(idle,contact,engage)-shift;
   const level=(.386-.076*sat(brace)+.494*abs(lean)+.104*abs(roll)+.008*sin(z*4+s))*scale+up;
   node.position.set(mid-s*off,level,slide);
   node.rotation.set(lean,-s*PI/2+yaw,roll,'YXZ');node.updateMatrixWorld(true);
   const m=node.matrixWorld.elements;
   const floor=(x,z)=>max(-.68,min(-.197,-(m[13]+m[1]*x+m[9]*z)/max(.2,m[5])));
   const phase=(z*.51+engage*1.49+launch*2.05+wind*.36+(n?.5:0))%1;
   body.update(z,'walk',phase,false);
   body.head.rotation.x+=neck;body.head.rotation.y+=bend;
   for(const [jaw,k] of body.jaws)jaw.rotation.y-=k*(open-.124*claw);
   legs.update(z,'walk',phase,false,floor,active?.228+.69*abs(sin(engage*PI))+.18*push:quick?.283:.049,tuck,
    {brace,drive,air:success?sat(up*2.4):sat(flight*1.87),dodge:slip});
  }
  return {mid,z,t,dir,active,engage,flash,flight,launch,push,win,held,special,airPower,jolt,
   smoke:special&&top.type==='mist',color:top.color,proc:h?.notes?.[win]?.length&&active,still:reduced}
 }
 return {sample,rig}
})();
