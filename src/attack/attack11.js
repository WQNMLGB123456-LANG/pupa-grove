// Dorsal fight rig. Axes use world-space collision coordinates and the
// same 112-unit local anatomy as the living specimen, with independent pivots.
const attack11=(()=>{
 const {sin,cos,PI,abs,min,max}=Math,TAU=PI*2;
 const tau=v=>clamp(v,0,1),smooth=t=>{t=tau(t);return t*t*(3-2*t)};
 const ramp=(t,a,b)=>smooth((t-a)/(b-a));
 const pulse=(t,a,b,d)=>ramp(t,a,b)*(1-ramp(t,b,d));
 const forms={
  // Footwork, size of the plate, contact effect, field guide.
  rain:['orbit',339,'#70f1d3','先让开中线，绕到侧面再合颚。'],
  rhino:['scoop',359,'#ffbe64','前足扎稳，压低头角，从下方向上挑。'],
  flat:['lock',342,'#f6c291','压低前胸，双颚张开后突然扣住。'],
  bomb:['mist',290,'#ffc482','急转腹末，烟雾展开时横向脱身。'],
  herc:['pincer',383,'#ffdc83','下角托住对手，胸角合拢，抬起后甩开。'],
  goliath:['drive',361,'#ff935b','先收紧前足，两次沉肩把对手抵开。'],
  saw:['tow',354,'#ff9854','前伸钩住，后足倒蹬向自己一侧牵引。'],
  jewel:['mirror',295,'#77ffbe','亮出反光鞘翅，偏转正面冲击后斜切。'],
  atlas:['trio',374,'#ffb568','侧角卡住两边，头角沿中线顶起。'],
  elephant:['plow',375,'#ffcb8d','压低重心，缓慢蓄势，长角连续上推。'],
  granti:['silver',370,'#d3e6ff','向侧方探出下角，夹紧后斜向上挑。'],
  trident:['cage',363,'#ffb063','展开前足，靠两侧的角限制退路再发力。'],
  giraffe:['hook',372,'#ffb66a','双颚一前一后合拢，扭头向侧面回钩。'],
  elk:['rack',365,'#ffae70','鹿角状大颚向外架起，横移截住来势。'],
  metal:['sickle',355,'#ffdc62','绕过对手正面，左右长颚交替夹击。'],
  miyama:['clasp',350,'#eda377','宽阔的头部抵住对方，短促合颚两次。'],
  gold:['arc',311,'#ffe470','滑步避开锋芒，反向绕回并夹紧。'],
  rose:['spin',319,'#7afac3','将肩甲朝向对手，旋身擦过。'],
  sun:['flare',327,'#ffb45a','张开鞘翅蓄势，借振翅向前冲出。'],
  fork:['sweep',341,'#ffc698','头部先偏向一侧，叉角横扫后挑出。'],
  bright:['vault',313,'#f6ffd1','收足迎击，借弧形甲面卸力再反顶。'],
  lady:['roll',265,'#ff8663','触角与足向内收，拱起圆背旋转弹回。'],
  tiger:['dash',315,'#7cffae','前足急停，向另一侧折线突进。'],
  rosalia:['probe',322,'#ace6ff','长触角先摆动探路，转肩避开正面。'],
  diver:['paddle',318,'#69d9ff','宽后足向两边划开，转向滑过对手身侧。'],
  frog:['kick',289,'#a6ff82','弯曲后足蓄力，蹬地腾起，向前弹出。']
 };
 const by=b=>forms[b.sp]||forms.flat;
 const horned=b=>['rhino','herc','goliath','atlas','elephant','granti','trident','fork'].includes(b.sp);
 const short=b=>b.sex==='F'&&horned(b);
 const desc=b=>short(b)?'雌虫以肩甲和前足发力，低位切入后再推开。':by(b)[3];
 const rigs=new WeakMap();
 function rig(f){
  if(rigs.has(f))return rigs.get(f);
  const b=f.b,parts=new Map();
  function layer(kind,phase=0,stance=''){
   const key=kind+phase+stance,N=['fore','mid','hind'].includes(kind)?224:448;
   if(parts.has(key))return parts.get(key);
   const tile=document.createElement('canvas');tile.width=tile.height=N;
   const ctx=tile.getContext('2d',{willReadFrequently:true});
   ctx.scale(N/112,N/112);ctx.translate(56,0);
   const shell=beetlePlate.anatomy(ctx,b,phase,stance,0);
   shell.layer(kind);
   if(['head','thorax','right','left'].includes(kind))carapace.polish(ctx,b,shell);
   else carapace.joint(ctx,b);
   parts.set(key,tile);return tile
  }
  const scratch=document.createElement('canvas'),r=beetlePlate.anatomy(scratch.getContext('2d'),b);
  const obj={layer,r};rigs.set(f,obj);return obj
 }
 function body(c,u){
  const {f,x,y,z,size,s,yaw,lift,brace,snap,spread,tilt,neck,step,shut,thrust,rear,fold,lash}=u;
  const b=f.b,{r,layer}=rig(f);
  c.save();c.translate(x,y-lift);c.rotate(s*(PI/2+yaw));
  c.scale(size/112*(1+lift*.00068),size/112*(1+lift*.00068));c.translate(0,-56);
  function plate(name,hx=0,hy=0,rot=0,v=0,sca=1){
   c.save();c.translate(hx,hy+v);c.rotate(rot);c.scale(1,sca);c.translate(-hx,-hy);
   c.drawImage(layer(name),-56,0,112,112);c.restore()
  }
  // Feet cycle in alternating tripods. The grounded pair is drawn before the
  // body, the front and rear pairs spring away from their attachment points.
  const cycling=step>.03;
  const gait=cycling?'walk':brace>.25?'guard':'';
  const phase=Math.floor((cycling?step*18+z*1.6:z*4)%10);
  const joints=[r.sy+r.th*.38,r.sy+r.th*.92,r.sy+r.th*1.31];
  for(let j=0;j<3;j++){
   const pivot=joints[j],dir=j-1;
   c.save();c.translate(0,pivot+dir*(j===0?thrust*3.8:rear*4.5));
   c.scale(1-.21*brace-.45*fold+(j===0?.10*spread:.06*rear),1-fold*.44);
   c.drawImage(layer(['fore','mid','hind'][j],phase,gait),-56,-pivot,112,112);c.restore()
  }
  c.save();c.fillStyle='#1c1611';c.beginPath();c.ellipse(0,r.top+r.hh*.42,r.w*.79,r.hh*.47,0,0,TAU);c.fill();c.restore();
  for(const d of [-1,1])plate(d<0?'left':'right',d*r.tw*.58,r.top+2,-d*spread*.23,brace*.8);
  c.save();
  // Joint at the back of the head. Each mandible rotates about its own root.
  const pivot=r.sy+2;
  c.translate(0,pivot+brace*1.3-thrust*2.2);c.rotate(neck);c.translate(0,-pivot);
  for(const d of [-1,1]){
   const open=(r.stag?.31:.12)*snap-(r.stag?.072:.04)*shut+d*lash*.071;
   plate(d<0?'jawL':'jawR',d*r.hw*.57,r.y+4,d*open)
  }
  if(b.sex==='M'&&horned(b))plate('lowerHorn',0,r.y+3,tilt*.21,-thrust*.52,1-.22*max(0,tilt));
  plate('head');
  c.restore();
  plate('thorax',0,r.top,.23*neck,brace*.34);
  if(b.sex==='M'&&horned(b))plate('horns',0,r.sy+r.th*.32,-tilt*.12,0,1-.12*abs(tilt));
  c.restore()
 }
 function frame(f,s,i,k,g,t,z,anim,mid,win,adv,world){
   const b=f.b,[style,base,col]=by(b),special=i===5;
   const size=base*clamp((b.mm/spec(b).base[+(b.sex==='F')])**.44,.88,1.12);
   const w=anim&&win,cast=anim&&special;
   const p=world,trial=g.trial,live=!g.over&&!g.lock&&!reduceMotion;
   const press=live&&trial.mode===4?trial.press:null,hold=press?press.power:0;
   const tapping=press?.count?Math.exp(-Math.max(0,world.now-trial.last)/82):0;
   const chasing=live&&trial.mode===1&&trial.step?trial.block:null;
   const aiming=live&&trial.mode===3&&trial.step?trial.flick:null;
   const stare=live&&trial.mode===0&&trial.step;
   const reach=short(b)?.325:b.sex==='M'&&(['flat','rain','metal','saw','giraffe','miyama','elk','gold'].includes(b.sp)||horned(b))?.444:b.sp==='lady'?.32:.37;
   const stance=chasing?(chasing.hit?37:18):stare?32:aiming&&s===1?-26*(aiming.x-.265):hold*33+tapping*8;
   const neutral=61+size*reach-stance+sin(z*3+s)*3;
   const gap=size*reach+(k===1?-5:k===4?3:k===3?-30:-13);
   let off=neutral+(gap-neutral)*p.meet+21*p.wind;
   let y=chasing?((s===1?chasing.x:chasing.target)-.5)*142:aiming?((s===1?aiming.y:aiming.ty)-.5)*112:0;
   let lift=0,yaw=0,brace=0,spread=0,tilt=0,neck=0,lash=0,fold=0;
   let snap=.125+.08*sin(z*2.1+s),shut=0,rear=p.push,thrust=p.meet;
   if(!anim){
     y+=3*sin(z*2+s);
     yaw=y*.002+sin(z*1.85+s)*.028;
     neck=sin(z*2.6+s)*.046;
     brace=stare?.52:hold*.82;thrust=tapping*.84;
     rear=hold+tapping*.38;snap+=.4*hold;
   }else{
     const {wind,meet,impact,push,slip,bend,hurl,angle}=p;
     // Common stances are mixed with each species' own attack pattern.
     const feint=pulse(t,.025,.175,.327),slash=pulse(t,.315,.43,.665);
     const pull=pulse(t,.37,.55,.81),wind2=pulse(t,.44,.542,.68);
     const strong=cast?1:k===3?.62:k===0?.44:.20;
     const quality=win?1:1-ramp(t,.32,.58);
     const a=strong*quality;
     snap=wind*.52;shut=impact*.65;
     if(k===0){off+=wind*13-11*push;rear+=wind*.48;neck=.045*wind-.03*push}
     if(k===1){brace=meet+.33*wind;off-=9*meet;yaw=.21*meet;neck=-.17*meet}
     if(k===2){y+=s*64*slip;yaw=-s*.36*slip+s*.17*feint;off-=19*meet}
     if(k===3){snap=feint;shut=push;neck=-s*.11*feint+s*.13*pull;off+=8*pull}
     if(k===4){brace=meet;spread=.46*wind;off+=wind*7;neck=sin(t*24)*.08*meet}
     const side=s*((b.id||1)%2?1:-1);
     if(k!==4)switch(style){
      case 'scoop':tilt=(1.28*pull-.58*feint)*a;neck+=side*.16*feint;off-=17*a*slash;lift+=a*pull*18;break;
      case 'pincer':tilt=(-1.25*feint+.87*pull)*a;neck+=a*(.18*feint-.25*pull);off-=a*27*slash;lift+=a*27*pull;break;
      case 'silver':tilt=(-1.08*feint+pull)*a;neck+=a*(.21*wind-.34*pull);yaw+=.19*pull*a;y+=50*a*bend;break;
      case 'trio':tilt=(pull-.55*feint)*a;off-=25*a*slash;neck+=side*(feint*.23-slash*.12)*a;rear+=a*pull;break;
      case 'plow':tilt=1.12*pull*a;off+=a*(15*feint-15*slash-24*wind2);yaw+=.12*sin(t*23)*push*a;brace+=feint*a;break;
      case 'cage':tilt=(.94*pull-.5*feint)*a;neck+=.22*sin(t*18)*push*a;off-=a*23*push;spread+=.33*wind*a;break;
      case 'sweep':yaw+=a*(feint*.56-slash*.44);neck+=a*(feint*.23-slash*.29);tilt=.85*pull*a;y+=69*bend*a;break;
      case 'orbit':y+=s*47*slip*a;yaw-=s*.31*a*slip;snap+=feint*a;shut+=a*pull;spread+=a*.46*feint;break;
      case 'sickle':lash=sin(t*23)*push*a;neck+=a*.24*lash;yaw-=s*.37*a*bend;shut+=a*slash;break;
      case 'arc':y-=s*117*a*bend;yaw+=s*.52*a*bend;spread+=a*.56*slip;snap+=wind*a;break;
      case 'lock':shut=1.22*push;snap+=feint*a;brace+=a*pull*.8;neck+=side*.13*pull*a;break;
      case 'clasp':shut=(slash+wind2)*a;snap+=.86*wind*a+.53*pulse(t,.373,.47,.59)*a;off-=a*15*wind2;break;
      case 'rack':yaw+=a*.47*feint;neck-=a*.33*slash;snap+=wind*a;off+=14*feint*a;shut+=pull*a;break;
      case 'tow':off+=a*(28*pull-15*slash);shut+=a*pull;snap+=wind*a;yaw+=a*.16*pull;rear+=pull*a;break;
      case 'hook':off+=a*(39*pull-20*slash);shut+=.84*push;yaw-=side*.21*a*pull;neck+=side*.23*a*pull;lash=side*push*a;break;
      case 'drive':brace+=a*.72*feint;off+=a*(12*wind-35*slash-29*wind2);neck+=.08*a*wind2;break;
      case 'spin':yaw+=1.21*slip*a;y+=39*a*bend;spread+=.46*a*feint;break;
      case 'flare':spread+=.90*wind*a;lift+=a*35*slip;off-=22*slash*a;break;
      case 'roll':fold+=.92*a*meet;yaw+=cast&&win?TAU*spinArc(t):1.1*slip*a;y+=side*23*slip*a;lift+=30*a*slip;break;
      case 'mirror':yaw+=.68*side*slip*a;spread+=.65*a*feint;off+=a*(19*feint-26*pull);break;
      case 'vault':brace+=a*.92*meet;fold+=.52*a*meet;off+=a*(19*impact-23*pull);lift+=a*29*pull;break;
      case 'mist':yaw+=side*PI*a*pulse(t,.06,.34,.84);y+=44*s*pull*a;spread+=.45*a*pull;break;
      case 'dash':y+=side*69*a*bend;yaw-=side*.37*a*bend;off+=a*(26*feint-39*impact-21*wind2);snap+=wind*a;break;
      case 'paddle':rear+=a*(feint+slash);yaw+=.5*side*bend*a;y-=64*side*a*bend;off-=22*pull*a;break;
      case 'probe':yaw+=side*.42*a*bend;neck+=sin(t*22)*.29*a*meet;off-=21*impact*a;break;
      case 'kick':brace+=wind*a;rear+=a*1.5*impact;lift+=a*55*pulse(t,.135,.27,.45);off+=a*(28*feint-29*impact);break
     }
     if(short(b)){tilt=0;neck*=.5;brace+=.56*feint;off-=12*push}
     if(s===1&&trial.mode===3){yaw-=angle*.74*meet;y+=79*angle*slip;off-=12*impact}
     if(trial.mode===4){brace+=wind*.8;rear+=impact;off+=wind*18-impact*19}
     if(!w){
       const liftHit=p.launch;
       const puller=adv==='tow'||adv==='hook';
       const counter=adv==='spin'||adv==='mirror'||adv==='orbit'||adv==='arc';
       lift+=hurl*liftHit;
       y+=s*(counter?-59:puller?43:14)*hurl;
       yaw+=side*(.08+liftHit*.008)*hurl+side*.13*impact;
       neck-=side*.16*impact;
       off+=hurl*(puller?-35:22)+liftHit*.34*hurl;
       if(puller)off-=16*pull;
       if(g.over&&abs(g.pos)===100){off+=ramp(t,.46,.84)*62;yaw+=side*.7*ramp(t,.47,.88)}
     }
   }
   if(!anim&&g.over&&abs(g.pos)===100&&!win){off+=62;yaw+=.7*s*((b.id||1)%2?1:-1)}
    if(anim&&world.solved){
     const row=world.solved[s===1?0:1],r=contact16.scale(b),follow=1-ramp(t,.715,.97);
     y+=follow*(row[2]*125-y);
     yaw+=follow*(-row[4]*s-yaw);
     lift+=follow*(min(102,max(0,row[1]-.386*r)*127)-lift);
     const delta=row[0]-world.solved[s===1?1:0][0];
     off+=follow*(min(361,max(size*.255,abs(delta)*64))-off)*.59
    }
   const x=mid-s*off;
   return {f,s,i,k,col,style,x,y:252+y,z,size,yaw,lift,brace:tau(brace),snap:tau(snap),shut:tau(shut),thrust:tau(thrust),rear:min(2,rear),tilt,spread:tau(spread),neck,step:anim?min(.84,t):chasing?1:0,fold,lash,win,cast}
 }
 function spinArc(t){return ramp(t,.13,.63)}

 function trail(c,u,p,front){
  const {x,y,lift,size,s,style,col,cast}=u,px=size*.42;
  
  if(!p.meet)return;
  c.save();c.translate(x,y-lift);c.scale(s,1);c.lineCap='round';
  if(!front){
    // Gravel follows the back feet. Tracks point away from the contact.
    c.globalAlpha=p.meet*.67;
    for(let j=0;j<14;j++){
      const d=j%2?1:-1,life=(p.t*2.3+j*.179)%1;
      const dx=-size*(.13+life*.44),dy=d*(.22*size+life*(19+(j*7)%23));
      c.fillStyle=['#c0a776','#594031','#b47940','#ebcf94'][j%4];
      c.beginPath();c.ellipse(dx,dy,1+5*(1-life),1+2.2*(1-life),d*.47,0,TAU);c.fill()
    }
    if(cast){
     c.globalCompositeOperation='lighter';c.globalAlpha=p.meet*.64;
     for(let j=0;j<9;j++){
      const m=j%2===0?1:-1,v=m*(26+11*j),length=(48+(j*49)%96)*p.slip;
      c.beginPath();c.moveTo(-30,v);c.quadraticCurveTo(-80,v-u.yaw*25,-90-length,v-u.yaw*97);
      c.strokeStyle=j%3?col+'88':'#fff1ac90';c.lineWidth=1+j%3;c.stroke()
     }
     if(style==='paddle')for(let j=0;j<4;j++){
      c.beginPath();c.ellipse(-62-j*30,0,75+j*13,96+j*11,0,.72,5.56);c.strokeStyle='#9ce3fb9c';c.lineWidth=4-j*.7;c.stroke()
     }
    }
  }else if(cast){
   const strength=tau(p.push*1.32);
   if(style==='mist'){
    for(let j=0;j<16;j++){
     const f=p.tauFire,a=j*2.39;
     fxAura(c,px+f*(62+cos(a)*100),f*sin(a)*124,27+f*44,j%2?'#ddd9c6':'#f7e6af',.52*strength)
    }
   }
   c.globalCompositeOperation='lighter';c.globalAlpha=.59*strength;
   if(['scoop','sweep','pincer','silver','trio','plow','cage','drive','hook','tow','lock','rack','clasp','sickle'].includes(style)){
     const clamping=['hook','tow','lock','rack','clasp','sickle'].includes(style);
     for(const dir of [-1,1]){
      c.beginPath();
      c.moveTo(px-66,dir*(clamping?64:46));
      c.quadraticCurveTo(px+30,dir*(clamping?67:39),px+48,dir*(clamping?6:19));
      c.strokeStyle=col+'be';c.lineWidth=2.4;c.stroke()
     }
   }
   if(['arc','orbit','mirror','vault','flare','roll','spin','probe'].includes(style)){
    for(let j=0;j<3;j++){
     c.beginPath();c.ellipse(0,0,px+11*j,px*.79+j*9,u.yaw,5*p.t+j*2,5*p.t+j*2+1.26);c.lineWidth=3;c.strokeStyle=[col,'#fff5b8','#91d8fe'][j];c.stroke()
    }
   }
  }
  c.restore()
 }
 function draw(c,now,g,kind){
  const h=g.history[0],still=reduceMotion&&!g.demo;
  const anim=!!h&&g.lock&&!still,t=anim?tau((now-g.launch)/1280):1;
  const z=still?0:now*.001;
  const winner=h?.win?g.a:g.b,adv=by(winner.b)[0],special=h&&(h.win?h.i:h.j)===5;
  const high=special&&!short(winner.b)&&['scoop','pincer','silver','trio','plow','cage','sweep','kick'].includes(adv);
  const flight=h?.win&&g.trial.mode===3&&h.bonus===18;
  const w={now,t,wind:pulse(t,0,.137,.28),meet:ramp(t,.13,.315)*(1-ramp(t,.535,.958)),impact:pulse(t,.262,.346,.50),slip:pulse(t,.07,.258,.608),push:pulse(t,.258,.39,.793),bend:pulse(t,.026,.185,.337)-.8*pulse(t,.32,.49,.74),hurl:sin(ramp(t,.334,.876)*PI),tauFire:ramp(t,.284,.69),launch:flight?94:high?adv==='pincer'?88:73:special?35:18,angle:clamp((g.trial?.flick?.report?.yaw||0)*PI/180,-.68,.68)};
  if(anim&&h.physics){
   w.solved=contact16.read(h.physics,t);
   const start=h.physics.hit??2;
   w.impact=pulse(t,start-.012,start+.027,start+.152)
  }
  if(!anim)w.meet=w.wind=w.hurl=w.impact=w.push=w.slip=0;
  const pos=anim?g.prev+(g.pos-g.prev)*ramp(t,.36,.82):g.pos;
  const mid=720+pos*3.23,energy=h?.bonus===18?1.2:1;
  const left=frame(g.a,1,h?.i,kind(g.a,h?.i),g,t,z,anim,mid,!!h?.win,adv,w);
  const right=frame(g.b,-1,h?.j,kind(g.b,h?.j),g,t,z,anim,mid,!h?.win,adv,w);
  const pair=[left,right].sort((a,b)=>a.lift-b.lift||a.y-b.y);
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  if(anim){
   const zoom=1+(special?.071:.033)*w.meet+.019*w.impact;
   const tremor=w.impact*(special?6:3)*energy;
   c.translate(mid+tremor*sin(t*188),245+tremor*cos(t*212)*.66);c.scale(zoom,zoom);c.translate(-mid,-245)
  }
  c.drawImage(venueArt(g.venue),0,0,1440,480);
  if(!still)for(let j=0;j<18;j++){
    const xx=(120+j*89+z*9)%1440,yy=(1459-((j*47+z*16)%480))%480+12*sin(z+j);
    fxAura(c,xx,yy,3+j%5,g.venue===4?'#93fff3':'#ffecad',.24+.18*sin(j+z*3))
  }
  if(!g.lock&&g.trial.mode===1&&g.trial.block?.hit)fxAura(c,mid,250+112*(g.trial.block.x-.5),96,'#7ff4c1',.54);
  if(!g.lock&&g.trial.mode===4&&g.trial.step){
   const a=g.trial.press.power;
   fxAura(c,left.x+40,249,180,a===1?'#86f1a9':'#f9b153',a*.66);
   c.save();c.lineCap='round';c.beginPath();c.arc(left.x,249,left.size*.44,-PI*.5,a*TAU-PI*.5);c.strokeStyle=a===1?'#95ffbb':'#ffe29e';c.lineWidth=3;c.stroke();c.restore()
  }
  const proc=u=>anim&&h.notes?.[u.s===1?0:1]?.length;
  for(const u of pair){
   const {x,y,size,s,lift}=u;
   c.save();c.translate(x+7+lift*.15,y+15);c.rotate(s*u.yaw);c.scale(1,.62);
   fxAura(c,0,0,size*.54,'#170e08',.89-lift*.005);c.restore();
   if(proc(u))ringTraitFx(c,x,y,s,size,t,u.f.b.talent,z,false);
   if(anim)trail(c,u,w,false)
  }
  for(const u of pair){
   body(c,u);
   if(anim)trail(c,u,w,true);
   if(proc(u))ringTraitFx(c,u.x,u.y-u.lift,u.s,u.size,t,u.f.b.talent,z,true);
   if(!g.lock&&!g.over&&(u.f.stun||u.f.charged)){
    const col=u.f.stun?'#ffb062':'#affca7';
    for(let j=0;j<4;j++){const x=u.x+60*sin(z*3+j*1.57),y=u.y-103+17*cos(z*3+j*1.57);fxAura(c,x,y,14,col,.92);fxLine(c,col,5,[[x-4,y],[x+4,y]])}
   }
  }
  if(anim&&t>.305&&t<.646){
    const hit=(t-.305)/.341,flare=1-(1-hit)**3;
    c.save();c.translate(mid,(left.y+right.y-left.lift-right.lift)*.5);c.globalCompositeOperation='lighter';
    c.globalAlpha=(1-hit)**2;
    const tone=by(winner.b)[2];
    fxAura(c,0,0,80*energy,tone,.73);
    for(let j=0;j<27;j++){
     const a=j*2.399,r=(61+31*(j%7))*flare*energy,dx=cos(a),dy=sin(a)*.8,len=(22+j%8*4)*(1-hit);
     fxLine(c,j%3?'#ffe8bc':tone,1.8+j%3,[[dx*r,dy*r],[dx*(r+len),dy*(r+len)]])
    }
    c.beginPath();c.ellipse(0,0,158*flare,119*flare,0,0,TAU);c.strokeStyle=tone;c.lineWidth=6*(1-hit);c.stroke();c.restore()
  }
  c.restore()
 }
 // Exhibition uses the fight renderer without mutating the roster or the season.
 function demo(sp='rhino',sex='M',venue=0){
  const pool=Object.keys(SP),index=pool.indexOf(sp);if(index<0)return;
  const beast=(key,gender,id)=>({...example(key,gender),id,mm:SP[key].base[Number(gender==='F')],energy:100,talent:'',jaw:7});
  const a=beast(sp,sex,1042),b=beast(({rhino:'rain',herc:'bomb',rain:'flat',flat:'rain'})[sp]||'rhino','M',1043);
  const g={a:{b:a},b:{b},trial:{mode:0},demo:true,venue,pos:37,prev:0,history:[{i:5,j:0,win:true,bonus:14,notes:[[],[]]}],launch:0,lock:true};

  modal('相扑 · 招式观摩',`<section class="showMoves11">
   <div class="see11"><button aria-label="上一个品种" id="prevSp11">${icon('left')}</button>
    <select id="seeSp11" aria-label="切换品种">${pool.map((k,n)=>`<option value="${k}" ${sp===k?'selected':''}>${pad(n+1)}　${SP[k].name}</option>`).join('')}</select>
    <button aria-label="下一个品种" id="nextSp11">${icon('right')}</button>
    <button id="sexSp11">${sex==='M'?'雄虫 ♂':'雌虫 ♀'}　⇄</button>${sumo15.controls(true)}</div>
    <div class="seeStage11"><canvas width="1440" height="480" id="seeCanvas11"></canvas><span id="stageTag11"></span></div>
    <div class="seeInfo11"><b>${SP[sp].skill}</b><span>${desc(a)}</span></div>
    <div class="seeTime11"><button id="seePlay11"></button><input id="seeScrub11" type="range" min="0" max="1000" aria-label="拖动播放进度"><button id="seeSlow11" aria-pressed="true">慢放 ×0.5</button></div>
    <div class="seeBack11">${button('返回选手席','arena()')}${button('练习操作','duelRing.drill(0)','main')}</div>
    <small>拖动进度条慢看，点「追拍」可切换到触点特写。左侧为示范个体，观摩不消耗活力。</small>
   </section>`,'wide');
  const camera=sumo15.mount($('seeCanvas11'),g,(f,i)=>i===5?({rain:2,flat:3,saw:3,bomb:2,herc:3,jewel:1}[shapeOf(f.b)]??0):i),bar=$('seeScrub11'),toggle=$('seePlay11'),rate=$('seeSlow11');
  const swap=dir=>demo(pool[(index+dir+pool.length)%pool.length],sex,g.venue);
  $('prevSp11').onclick=()=>swap(-1);$('nextSp11').onclick=()=>swap(1);
  $('sexSp11').onclick=()=>demo(sp,sex==='M'?'F':'M',g.venue);
  $('seeSp11').onchange=e=>demo(e.target.value,sex,g.venue);
  let playing=!reduceMotion,ms=reduceMotion?422:0,slow=true,stamp=0;
  function play(v){playing=v;stamp=performance.now();toggle.textContent=v?'暂停':'播放'}
  g.tag=time=>{$('stageTag11').textContent=time<200?'蓄势':time<(g.history[0].physics.hit??1)*1280?'切入':time<988?contact16.label(g.history[0].physics):'回稳'};
  function paint(){
   const time=clamp(ms,0,1280);g.pos=37*(1-ramp(ms,1280,1580));
   camera.paint(time,true);
   bar.value=Math.round(time/1.28);g.tag(time)
  }
  function pump(now){
   if(!camera.connected||!$('modal').open){camera.stop();return}
   if(playing&&!document.hidden){
    ms+=max(0,min(80,now-stamp))*(slow?.5:1);
    if(ms>1580)ms=0;

    paint()
   }
   stamp=now;requestAnimationFrame(pump)
  }
  bar.oninput=()=>{play(false);ms=Number(bar.value)*1.28;paint()};
  toggle.onclick=()=>{if(!playing&&ms>=1280)ms=0;play(!playing)};
  rate.onclick=()=>{slow=!slow;rate.textContent=slow?'慢放 ×0.5':'原速 ×1';rate.setAttribute('aria-pressed',slow)};
  paint();play(playing);requestAnimationFrame(pump)
 }
 return {draw,demo,desc,form:by,short}
})();