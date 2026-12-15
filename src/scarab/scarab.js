// v17. The centre lines below feed both the visible horns and contact16.
// Units are body half-lengths. The lengths and diameters are visual estimates.
// See docs/犀金龟与有角花金龟形态核对.md for specimen plates and scope.
const scarab17=(()=>{
 const {abs,sin,cos,exp,PI,min,max}=Math;
 const dimensions={
  rhino:[.581,.327,.306,.549,.523],herc:[.509,.265,.286,.462,.378],
  granti:[.546,.236,.238,.463,.385],elephant:[.596,.244,.277,.51,.412],
  atlas:[.541,.226,.253,.471,.369],trident:[.518,.212,.243,.459,.368],
  goliath:[.58,.227,.239,.482,.337],fork:[.496,.222,.259,.469,.299]
 };
 const pair=(part,points)=>[-1,1].map(s=>[part,points.map(([x,y,z,r])=>[x*s,y,z,r])]);
 const paths={
  // Short pincer, with two slight hooks at the end of the upper horn.
  granti:[
   ['horn',[[0,.039,-.87,.117],[0,.066,-1.031,.076],[0,.104,-1.202,.061],
    [0,.165,-1.318,.05],[0,.227,-1.371,.031],[0,.281,-1.369,.002]]],
   ['horn',[[0,.109,-1.21,.038],[0,.168,-1.249,.023],[0,.203,-1.248,.002]]],
   ['chest',[[0,.198,-.443,.184],[0,.342,-.626,.127],[0,.435,-.85,.081],
    [0,.491,-1.061,.061],[0,.523,-1.267,.052],[0,.511,-1.442,.049],
    [0,.474,-1.54,.044],[0,.439,-1.589,.014]]],
   ...pair('chest',[[.008,.483,-1.516,.04],[.03,.446,-1.566,.032],[.043,.416,-1.619,.002]])
  ],
  // The anterior pronotal corners point OUTWARD in M. elephas.
  elephant:[
   ['horn',[[0,.056,-.858,.138],[0,.036,-1.03,.101],[0,.024,-1.218,.064],
    [0,.054,-1.408,.05],[0,.134,-1.594,.048],[0,.197,-1.673,.033]]],
   ...pair('horn',[[.005,.145,-1.603,.04],[.029,.202,-1.664,.036],
    [.055,.226,-1.681,.022],[.071,.244,-1.688,.002]]),
   ...pair('chest',[[.303,.13,-.478,.119],[.34,.214,-.648,.086],
    [.388,.249,-.766,.061],[.452,.261,-.864,.04],[.494,.23,-.948,.002]])
  ],
  // C. atlas: a recurved head horn and long paired arms.
  atlas:[
   ['horn',[[0,.071,-.854,.123],[0,.098,-1.038,.086],[0,.124,-1.238,.057],
    [0,.218,-1.418,.058],[0,.361,-1.538,.055],[0,.508,-1.589,.052],[0,.586,-1.582,.029],[0,.618,-1.553,.002]]],
   ['chest',[[0,.219,-.632,.078],[0,.237,-.754,.046],[0,.254,-.855,.002]]],
   ...pair('chest',[[.234,.175,-.451,.132],[.308,.321,-.643,.107],[.421,.403,-.852,.077],
    [.48,.44,-1.069,.06],[.481,.46,-1.291,.051],[.448,.462,-1.471,.044],
    [.383,.435,-1.629,.029],[.299,.375,-1.754,.003]])
  ],
  // E. gracilicornis: the two inner processes sit above the outer pair.
  trident:[
   ['horn',[[0,.053,-.865,.113],[0,.094,-1.044,.087],[0,.174,-1.203,.067],
    [0,.321,-1.349,.058],[0,.513,-1.412,.051],[0,.703,-1.396,.037],
    [0,.815,-1.344,.022],[0,.862,-1.288,.002]]],
   ...pair('chest',[[.294,.126,-.481,.107],[.337,.251,-.662,.076],[.401,.316,-.826,.052],
    [.439,.349,-.979,.042],[.441,.359,-1.119,.025],[.428,.345,-1.187,.002]]),
   ...pair('chest',[[.125,.239,-.502,.092],[.166,.415,-.641,.069],[.193,.506,-.781,.049],
    [.21,.545,-.919,.031],[.218,.541,-1.088,.002]])
  ],
  goliath:[
   ['horn',[[0,.081,-.884,.093],[0,.114,-1.005,.07],[0,.142,-1.066,.058],[0,.153,-1.105,.038]]],
   ...pair('horn',[[.009,.14,-1.058,.052],[.062,.175,-1.113,.048],[.112,.206,-1.174,.04],
    [.138,.229,-1.238,.034],[.141,.242,-1.259,.007]])
  ],
  fork:[
   ['horn',[[0,.071,-.893,.073],[0,.124,-1.037,.062],[0,.175,-1.173,.052],[0,.205,-1.241,.038]]],
   ...pair('horn',[[.006,.179,-1.181,.052],[.054,.217,-1.243,.052],[.147,.248,-1.307,.042],
    [.217,.287,-1.349,.03],[.234,.31,-1.369,.009],[.236,.31,-1.373,.002]]),
   ...pair('horn',[[.082,.075,-.925,.049],[.104,.113,-1.012,.03],[.147,.155,-1.08,.002]])
  ]
 };
 const forward=(z,K)=>z< -1?1+(-1-z)*K:-z;
 function contact(sp,D,add){
  if(!paths[sp])return 0;
  const K=1+.153*D;
  let front=0;
  for(const [part,line] of paths[sp]){
   for(let i=0;i<line.length;i++){
    const [x,y,z,r]=line[i],u=forward(z,K);
    front=max(front,u);
    if(u<.83)continue;
    if(i){
     const [a,b,c,d]=line[i-1],prev=forward(c,K);
     if(u-prev>.136&&(u+prev)*.5>=.83)
      add((u+prev)*.5,(b+y)*.5,(a+x)*.5,max(.032,(d+r)*.5),part)
    }
    add(u,y,x,max(.032,r),part)
   }
  }
  return front
 }
 function horns({sp,hd,bodyHorn,spine,K,down,rnd}){
  if(!paths[sp])return false;
  for(const [part,line] of paths[sp]){
   spine(part==='horn'?hd:bodyHorn,line)
  }
  if(sp==='granti'){
   const arm=paths.granti[2][1];
   for(let j=0;j<447;j++){
    const t=1.5+rnd()*4,i=Math.floor(t),k=t-i;
    const [,y,z,r]=arm[i].map((a,n)=>a+(arm[i+1][n]-a)*k);
    const w=(rnd()-.5)*1.19;
    down.hair([w*r,y-r*(.796-.298*w*w),-forward(z,K)],[w*.025,-.019-.03*rnd(),-.018],j%3?'#865735':'#bea16e',.00162)
   }
  }
  return true
 }

 // Longitudinal sections [z, transverse radius, height] expressed relative to
 // each species' own width and arch. Leave the existing rhino dome in place.
 const sections={
  granti:{
   back:[[-.218,.715,.561],[-.182,.853,.819],[-.094,.939,.923],[.12,.998,1],[.314,1,.99],[.56,.943,.9],[.754,.809,.739],[.91,.572,.498],[.977,.323,.249],[1,.022,.04]],
   shield:[[-.727,.521,.489],[-.67,.743,.752],[-.591,.898,.932],[-.458,.989,1.027],[-.35,1,1.039],[-.245,.963,.965],[-.192,.906,.849],[-.155,.682,.485]]
  },
  elephant:{
   back:[[-.231,.689,.513],[-.196,.839,.793],[-.128,.938,.919],[.057,.996,.985],[.286,1,1],[.52,.955,.944],[.742,.826,.771],[.89,.589,.521],[.969,.333,.29],[1,.024,.044]],
   shield:[[-.733,.553,.56],[-.71,.733,.742],[-.619,.911,.894],[-.506,.982,.983],[-.349,1,1.015],[-.236,.946,.949],[-.187,.867,.838],[-.152,.674,.467]]
  },
  atlas:{
   back:[[-.215,.716,.55],[-.183,.886,.812],[-.097,.962,.914],[.068,.998,.987],[.284,1,1],[.545,.914,.931],[.742,.766,.75],[.884,.554,.53],[.969,.304,.258],[1,.026,.04]],
   shield:[[-.746,.471,.436],[-.704,.666,.621],[-.624,.86,.842],[-.524,.97,.987],[-.389,1,1.081],[-.253,.969,.994],[-.184,.904,.861],[-.154,.681,.483]]
  },
  trident:{
   back:[[-.218,.722,.557],[-.18,.872,.819],[-.076,.95,.901],[.099,.989,.983],[.39,1,1],[.63,.929,.905],[.79,.78,.731],[.914,.568,.485],[.98,.305,.217],[1,.021,.044]],
   shield:[[-.721,.535,.504],[-.689,.711,.689],[-.594,.893,.885],[-.461,.99,1.021],[-.365,1,1.034],[-.23,.967,.982],[-.179,.877,.832],[-.157,.688,.478]]
  },
  goliath:{
   back:[[-.224,.706,.58],[-.192,.924,.804],[-.085,1,.942],[.065,.969,.98],[.309,.954,1],[.563,.876,.914],[.764,.743,.767],[.897,.573,.522],[.968,.366,.27],[1,.026,.046]],
   shield:[[-.743,.486,.464],[-.699,.667,.651],[-.615,.79,.807],[-.505,.911,.961],[-.372,.998,1.048],[-.26,.991,1.015],[-.193,.962,.87],[-.159,.747,.472]],
   skull:[[-.37,.567,.594],[-.342,.7,.778],[-.279,.747,.927],[-.217,.884,.989],[-.15,.921,1],[-.079,1,.933],[.012,.85,.734],[.08,.517,.476]]
  },
  fork:{
   back:[[-.217,.73,.575],[-.184,.911,.779],[-.098,1,.933],[.044,.963,.987],[.276,.937,1],[.569,.86,.932],[.773,.75,.735],[.906,.606,.49],[.979,.347,.222],[1,.026,.043]],
   shield:[[-.739,.44,.519],[-.685,.581,.685],[-.607,.746,.822],[-.487,.89,.978],[-.355,.973,1.018],[-.253,1,.987],[-.182,.982,.873],[-.156,.761,.508]],
   skull:[[-.346,.651,.52],[-.323,.759,.694],[-.249,.812,.893],[-.198,.881,.979],[-.143,.946,1],[-.078,1,.939],[.011,.819,.751],[.079,.498,.517]]
  }
 };
 const bell=(x,m,w)=>exp(-(((x-m)/w)**2));
 function deform(b,part,p,u,v,s){
  const sp=b.sp,male=b.sex==='M',flower=sp==='fork'||sp==='goliath';
  const taper=sin(PI*v);
  if(part==='wing'){
   const bump=bell(u,.49,.143)*bell(v,.226,.104);
   const fold=bell(u,.579,.04)*bell(v,.518,.264),edge=bell(u,.69,.023);
   p[1]+=taper*((flower?.045:sp==='elephant'?.014:.029)*bump-(flower?.016:.007)*fold+.007*edge);
   p[2]+=.029*bell(v,.135,.111)*bell(u,0,.14);
   p[1]+=(.005*sin(27*u+sin(6*v))+.0021*cos(41*u+sin(14*v)))*taper*bell(u,.36,.31);
   // Narrow rolled shoulder, dimple behind the humeral angle and a
   // low flared shelf along the outer edge of the forewing.
   if(sp==='herc'||sp==='rhino'||sp==='atlas'){
    const shoulder=bell(v,.237,.123),lip=bell(u,.704,.037);
    const ridge=bell(u,.501,.116)-.81*bell(u,.421,.052);
    const flange=sp==='atlas'?.016:sp==='herc'?.011:.007;
    p[0]+=s*taper*(.016*shoulder*bell(u,.562,.152)+flange*lip);
    p[1]+=taper*(.021*shoulder*ridge-.007*bell(u,.666,.018)+.008*lip)
   }
   if(flower)p[0]+=s*.019*bell(v,.224,.087)*bell(u,.663,.143)
  }else{
   const a=abs(u-.5);
   if(part==='thorax'){
    // A narrowing fore-edge wrapping round the head, and a double curve at
    // the hind edge. Leave the projecting horn roots on the outer corners.
    const dynastes=sp==='herc'||sp==='granti';
    const corner=sp==='elephant'||sp==='atlas'||sp==='trident';
    const bevel=bell(v,.217,.228)*bell(a,.28,.148);
    p[2]+=(male&&corner?.041:flower?.071:sp==='rhino'?.135:.107)*bevel;
    p[0]*=1-bell(v,.218,.203)*(male&&corner?.049:dynastes?.136:.098);
    p[2]+=bell(v,.822,.146)*(.037*bell(a,0,.102)-.019*bell(a,.185,.091));
    p[1]+=.019*bell(v,.61,.295)*bell(a,.227,.06)
    if(male&&sp==='atlas'){
     // Paired horns grow from the outer shoulders. Sink the central
     // saddle, then continue each sloping base back to its rear buttress.
     const angle=.199-.126*v;
     const rise=bell(a,angle,.067)*bell(v,.319,.256);
     p[1]+=.083*rise-.039*bell(a,0,.082)*bell(v,.285,.229);
     p[0]*=1+.037*rise;
     p[2]-=.072*rise
    }
    if(male&&sp==='herc'){
     const ridge=bell(v,.356,.256)*bell(a,0,.094);
     p[1]+=.059*ridge-.018*bell(a,.133,.051)*bell(v,.396,.276);
     p[2]-=.081*ridge
    }
   }
   if(part==='head'){
    p[1]+=(flower?.018:.01)*bell(a,.153,.046)*bell(v,.298,.232);
    if(!male&&sp==='rhino')p[1]+=.017*bell(v,.326,.073)*(bell(a,0,.034)+bell(a,.112,.033))
   }else if(sp==='rhino'){
    if(!male)p[1]-=.066*bell(v,.306,.122)*bell(a,0,.092);
    else{
     const base=bell(v,.265,.208)*bell(a,.054,.075);
     p[1]+=.055*base-.018*bell(a,.126,.029)*bell(v,.311,.206);
     p[2]-=.068*base
    }
    p[1]-=.008*bell(a,.234,.029)*bell(v,.524,.254)
   }else if(flower){
    p[2]+=.027*bell(v,.912,.134)*(bell(a,.127,.062)-bell(a,.245,.064));
    p[1]+=.012*bell(a,.222,.051)*taper
   }else if(male){
    const dynastes=sp==='herc'||sp==='granti';
    const root=dynastes?0:sp==='atlas'?.158:sp==='trident'?.179:.204;
    p[1]+=bell(v,.262,.178)*((dynastes?.056:.061)*bell(a,root,.062)-.029*bell(a,dynastes?.114:.076,.077));
    p[2]-=(dynastes?.042:.049)*bell(v,.15,.172)*bell(a,root,.065)
   }
  }
  return p
 }

 // Texture coordinates are 20 by 50. x=0 is the suture on either elytron.
 // The main renderer adds inherited patterns and individual wear afterwards.
 function paint({c,r,part,wing,sp,b,male,h,g,oval,path,line,band,rnd}){
  if(h!=='N'||g.c==='rr')return;
  const neck=part==='thorax',dark='#161516',cream='#ede2bf';
  const edge=(tone,width)=>line(c,'M.04 0 Q.18 14 .11 24 T.14 51',tone,width);
  const mirror=fn=>{
   for(const s of [-1,1]){
    c.save();c.translate(10,0);c.scale(s,1);fn();c.restore()
   }
  };
  const patina=(n,size)=>{
   for(let i=0;i<n;i++){
    const x=.64+14.8*rnd(),y=rnd()*50,d=.035+size*rnd()**3;
    oval(c,x,y,d,d*(wing?1.46:3.27),'#120f123b');
    oval(r,x,y,d,d*(wing?1.46:3.27),'#38e800')
   }
  };
  if(sp==='rhino'){
   // Cinnamon reflected light on the shoulders, deep brown at rolled edges.
   if(wing){
    c.fillStyle=male?'#100d18a1':'#1a181de0';c.fillRect(0,0,20,50);
    const t=c.createLinearGradient(0,0,0,50);
    t.addColorStop(0,'#160e1459');t.addColorStop(.28,'#d2916d10');
    t.addColorStop(.7,'#4516140e');t.addColorStop(1,'#1c0b0d61');
    c.fillStyle=t;c.fillRect(0,0,20,50);edge('#1c0d0d',.34);patina(489,.083)
   }else if(neck&&male){
    band(['#0f0d0e','#30201b','#1c1214','#30201b','#0f0d0e'])
   }else if(neck&&!male){
    oval(c,10,15.4,1.63,4.3,'#170c0d5d');
    oval(r,10,15.4,1.21,3.7,'#5dce00')
   }
  }else if(sp==='herc'){
   if(wing&&male){
    const pale=b.variant===4||b.variant===6;
    band(pale?['#504230','#908758','#978b63','#857b4a','#786b39','#372d21']:
     ['#64542f','#81793a','#887e36','#766628','#71632d','#201d18']);
    edge('#1e1815',.98);patina(205,.091)
   }else if(!male){
    band(wing?['#1b1513','#372a22','#46392d','#2d2822','#181413']:
     ['#141110','#27221e','#392e23','#26201c','#151110']);
    patina(467,.093)
   }
  }else if(sp==='granti'){
   if(wing||neck){
    if(neck&&!male&&b.variant%2===0)band(['#211c18','#393932','#544e39','#373831','#211d18']);
    else band(wing?['#757262','#919374','#a7a889','#9d9e83','#797668','#212020']:
     ['#302d22','#a9aa95','#7f8262','#a9aa95','#302d22']);
    if(wing){
     edge('#1b1817',.67);
     for(let i=0;i<87;i++){
      const x=.6+13*rnd(),y=2.9+44.7*rnd(),d=.08+rnd()**4*(male?.36:.31);
      oval(c,x,y,d*1.22,1.64*d,'#59472774');
      oval(c,x,y,d,1.3*d,'#221f19');
      if(i%3===0)oval(c,x+.8*d,y-.55*d,.63*d,.54*d,'#251f18')
     }
    }else patina(216,.092)
   }
  }else if(sp==='atlas'){
   band(!male?(wing?['#211915','#554631','#5d4e34','#49392c','#211c1c']:
    ['#17141a','#3a2f2a','#453c31','#3a2f2a','#17141a']):wing?
    ['#14151b','#2b3029','#626137','#393c23','#475438','#27352f','#13151a']:
    ['#19191a','#46543c','#23272a','#17171a','#23272a','#46543c','#19191a']);
   if(wing)edge('#181719',.39);
   if(!male)patina(735,.105)
  }else if(sp==='trident'){
   if(wing){
    band(['#602b19','#995124','#964d1e','#a76429','#895426','#382216']);
    edge('#1e1116',1.23);patina(258,.054)
   }else{
    band(['#130f13','#211817','#16151a','#211817','#130f13']);
    if(!male&&neck)patina(622,.134)
   }
  }else if(sp==='elephant'){
   if(wing||neck&&male){
    const pale=male&&(b.variant===2||b.variant===5);
    band(wing?(pale?['#3b2515','#83542f','#8b5c2c','#79522f','#684223','#392314']:
     ['#312116','#5f472c','#654325','#604021','#623a21','#382116']):
     ['#3b241c','#7e4823','#895621','#7e4823','#3b241c']);
    for(let i=0;i<1260;i++){
     const x=20*rnd(),y=50*rnd();
     const mark='M'+x+' '+y+'l'+((wing?x:x-10)*.012+rnd()*.08-.04)+' '+(.26+rnd()*(wing?1.2:2.5));
     line(c,mark,i%4?'#e3ab6440':'#43241170',.049);
     if(i%3===0)line(r,mark,'#b5f600',.06)
    }
   }else{
    band(['#221817','#30201b','#493329','#30201b','#221817']);patina(732,.115)
   }
  }else if(sp==='fork'){
   if(wing){
    band(['#0d4938','#d1ad5f','#f1d28a','#d0b16a','#138558','#ba9745']);
    path(c,'M0 0H16L18 42L14 47C16 36 14 14 14 5L7 4Q5 3 1 6L.92 50H0Z','#114434');
    path(c,'M3 0C12 3 12 17 10 29Q8 47 5 47C3 44 7 37 6.8 27C7 17 6 8 3 0Z','#11834c');
    path(c,'M4 1C10 6 10 23 8 35Q11 14 4 1Z','#77a63f');
    line(c,'M1.3 5Q1.7 16 1.2 47','#f4d67e',.31);edge('#113d2c',.58)
   }else{
    band(['#11352e','#219866','#84a136','#249760','#11352e']);
    const halo=c.createRadialGradient(10,25,0,10,25,10);
    halo.addColorStop(0,'#e7b1339c');halo.addColorStop(1,'#a7b63200');
    c.fillStyle=halo;c.fillRect(0,0,20,50)
   }
  }else if(sp==='goliath'){
   if(wing){
    band(b.variant%2===0?['#251519','#2b1617','#351813','#30191a','#231517','#161316']:
     ['#321418','#42181b','#53201b','#46211c','#37171b','#221314']);
    edge('#231517',.56);
    path(c,'M1.1 2L15 0L16 9Q12 6 10 5.9L9 6.28L8.5 5.76L7.42 6.27L7.12 5.92Q2.2 7.8 1.1 2Z',cream);
    patina(233,.063)
   }else if(neck){
    band(['#252022','#17151a','#161417','#17151a','#252022']);
    mirror(()=>{
     path(c,'M0 -1H.37Q.08 15 .15 29L.082 51H0Z',cream);
     path(c,'M.45 -1Q.81 7 2.05 22C2.39 30 1.9 41 .48 51H1.04Q3.06 36 2.68 22L1.04 0Z',cream);
     path(c,'M2 0C4.39 13 5.18 36 1.28 48L.07 46V51H7.5L9 5Z',cream);
     path(c,'M3.23 5C5.6 19 6.27 31 3.88 41C5.36 30 4.53 19 3.23 5Z',dark)
    })
   }else{
    band(['#171419','#c6b48b','#ede5c8','#c6b48b','#171419']);
    mirror(()=>path(c,'M2 3Q3 26 2.8 36L2.1 50L2 23Z','#392d25'))
   }
  }
 }
 function finish({mat,sp,b,part,wing,male,h}){
  if(h!=='N')return;
  // Unlike the bilateral inherited marks, individual dark speckles are
  // irregular on each elytron. Draw only on the natural base colour.
  if(wing&&sp==='granti'&&b.genes?.c!=='rr'){
   let seed=(Math.imul(b.id||0,81371)^Math.imul(b.variant||1,198491317))>>>0;
   const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   const c=mat.map.image.getContext('2d');
   c.save();c.fillStyle='#151416ce';
   for(let i=0;i<125;i++){
    const x=(i%2)*20+.53+rnd()*11.24,y=3.2+rnd()*44.5,d=.093+(male?.62:.382)*rnd()**4;
    c.beginPath();c.ellipse(x,y,d,d*(.6+1.08*rnd()),rnd()-.5,0,2*PI);c.fill()
   }
   c.restore()
  }
  let metal=1,rough=1;
  if(sp==='atlas'&&male){metal=1.68;rough=.83}
  if(sp==='fork'){metal=1.71;rough=male?.81:.694}
  if(sp==='goliath'){metal=.51;rough=wing?1.28:1.15}
  if(sp==='rhino'||sp==='herc'||sp==='atlas'||sp==='trident')mat.bumpScale*=1.35;
  if(sp==='rhino')rough=male?wing?1.146:1.343:1.13;
  if(sp==='herc')rough=male?wing?1.136:.859:1.14;
  if(sp==='trident'&&male)rough=wing?.95:.847;
  if(sp==='granti'){metal=.71;rough=male?1.15:.9}
  if(sp==='elephant'&&!male)mat.color.multiplyScalar(wing?.47:.57);
  mat.metalness=min(.75,mat.metalness*metal);
  mat.roughness=min(1,mat.roughness*rough)
 }

 // The raised margins sit on the actual parametric surface. Use existing mesh
 // batches so the extra detail does not add a draw call per ridge or bristle.
 function detail({sp,b,male,hd,rim,down,beard,cover,carina,mix,tint,crown,dark,rnd}){
  const flower=sp==='goliath'||sp==='fork',long=sp==='herc'||sp==='granti';
  const edge=sp==='fork'?'#185c3e':sp==='goliath'?'#40231c':dark;
  const arc=(count,fn)=>Array.from({length:count+1},(_,k)=>fn(k/count));
  if(sp==='goliath'||sp==='fork'){
   // Broad triangular scutellum between the shoulders of flower chafers.
   const base=sp==='goliath'?'#bf9e6a':'#62a73e';
   rim.grid(12,14,(u,v)=>{
    const w=(1-.998*v)**.79,a=2*u-1;
    const [,y,z]=cover(1,.041,.123+.167*v);
    return [[a*.109*w,y+.004+w*(.016-.025*a*a),z],mix(dark,base,.07+.86*sin(PI*u))]
   })
  }
  for(const s of [-1,1]){
   const ridge=arc(22,t=>{
    const v=.095+.812*t,u=.574+.07*t+.014*sin(t*PI);
    return [...cover(s,u,v),.001+.0036*sin(t*PI)]
   });
   if(sp!=='elephant')rim.sweep(ridge,mix(tint,edge,flower?.35:.57),6,27,.72);
   const margin=arc(18,t=>{
    const v=.08+.792*t,u=.5+s*(.276+.027*sin(t*PI));
    return [...carina(false,u,v),.002+.0046*sin(t*PI)]
   });
   rim.sweep(margin,mix(crown,dark,.36),7,25,.81);
   const brow=arc(10,t=>[...carina(true,.5+s*(.226-.092*t),.113+.463*t),.002+.008*sin(t*PI)]);
   hd.sweep(brow,mix(crown,edge,.68),7,18,.63);
   if(sp==='rhino'||sp==='elephant'||long){
    const wool=sp==='elephant'&&male;
    for(let j=0;j<(wool?271:107);j++){
     const p=carina(false,.5+s*(wool?.028+.274*rnd():.05+.24*rnd()),wool?.066+.765*rnd():.868+.122*rnd());
     down.hair(p,[s*(.003+.015*rnd()),.007+.013*rnd(),.014+.018*rnd()],wool?'#b67d3d':j%3?'#906340':'#d3a054',.0017)
    }
    for(let j=0;j<91;j++){
     const p=carina(true,.5+s*(.189+.146*rnd()),rnd()*.328);
     beard.hair(p,[s*.026*rnd(),-.008-.02*rnd(),-.024*rnd()],j%5?'#805334':'#cb934f',.0016)
    }
   }
  }
 }

 return {types:sp=>dimensions[sp],profiles:b=>sections[b.sp],deform,horns,contact,paint,finish,detail}
})();
