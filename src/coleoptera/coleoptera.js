// v17. All dimensions are in the shared two-unit body frame. Rows are
// [longitudinal position, half-width, height], with a head-local origin
// for skull. Hand-fitted section estimates, not specimen measurements.
// See docs/花金龟与其他甲虫形态核对.md for references and limits.
const coleoptera17=(()=>{
 const {abs,sin,cos,PI,exp,min,max}=Math;
 // Wing, male/female head, pronotum, dorsal arch.
 const size={
  bomb:[.374,.165,.167,.179,.193], jewel:[.322,.219,.22,.312,.212],
  rose:[.559,.195,.197,.472,.327], sun:[.575,.198,.201,.495,.306],
  bright:[.52,.218,.224,.459,.352], lady:[.779,.217,.222,.59,.545],
  tiger:[.347,.278,.275,.248,.196], rosalia:[.296,.202,.197,.234,.204],
  diver:[.534,.339,.338,.497,.266], frog:[.435,.156,.16,.238,.265]
 };
 const sections={
  bomb:{
   scutumWidth:.036,scutumColor:'#293338',foreSocket:.59,
   // The neck expands in front of a pinched waist. The elytra flare
   // towards a broad, nearly transverse apical margin.
   back:[[-.215,.51,.48],[-.193,.732,.774],[-.113,.882,.898],[.087,.97,.964],[.375,.994,1],[.606,1,.975],[.821,.97,.858],[.912,.819,.632],[.932,.555,.376],[.939,.291,.206],[.942,.018,.044]],
   shield:[[-.724,.66,.51],[-.689,.89,.738],[-.594,1,.946],[-.497,.981,1],[-.365,.86,.921],[-.273,.715,.845],[-.215,.751,.73],[-.18,.65,.453]],
   skull:[[-.336,.503,.483],[-.303,.756,.767],[-.239,.912,.949],[-.156,.991,1.027],[-.105,.944,.956],[-.027,.713,.823],[.055,.596,.392]]
  },
  jewel:{
   scutumWidth:.045,
   back:[[-.267,.746,.493],[-.235,.902,.802],[-.179,.978,.878],[-.026,1,.941],[.212,.996,.993],[.371,.97,.978],[.56,.89,.894],[.747,.708,.727],[.884,.482,.528],[.963,.309,.324],[1.017,.129,.146],[1.041,.02,.035]],
   shield:[[-.726,.646,.491],[-.68,.831,.786],[-.53,.94,.972],[-.405,.997,.985],[-.304,1,.892],[-.251,.968,.845],[-.221,.733,.518]],
   skull:[[-.336,.42,.424],[-.317,.69,.772],[-.26,.864,.948],[-.174,.964,1],[-.081,.992,.982],[.028,.826,.846],[.086,.598,.515]]
  },
  rose:{
   scutumWidth:.121,
   back:[[-.236,.691,.528],[-.189,.902,.806],[-.098,.985,.926],[.032,.973,.983],[.164,.958,.995],[.372,1,.989],[.577,.983,.914],[.773,.908,.782],[.883,.753,.646],[.944,.514,.417],[.961,.279,.268],[.969,.016,.067]],
   shield:[[-.725,.486,.476],[-.684,.656,.706],[-.584,.769,.871],[-.435,.907,.981],[-.317,.991,.966],[-.234,1,.906],[-.191,.931,.797],[-.166,.67,.521]],
   skull:[[-.339,.795,.521],[-.322,.857,.716],[-.268,.831,.935],[-.173,.946,.999],[-.092,.976,.988],[-.015,.992,.912],[.089,.62,.483]]
  },
  sun:{
   scutumColor:'#492225',crown:'#25191d',
   back:[[-.229,.683,.481],[-.185,.886,.783],[-.089,.991,.938],[.074,.984,.981],[.292,.994,.984],[.485,.998,.959],[.679,.925,.868],[.821,.788,.692],[.901,.604,.513],[.939,.328,.298],[.947,.012,.048]],
   shield:[[-.713,.51,.494],[-.677,.653,.744],[-.565,.79,.884],[-.412,.948,1],[-.291,.997,.968],[-.219,.991,.897],[-.182,.931,.748],[-.151,.728,.518]],
   skull:[[-.328,.708,.465],[-.308,.81,.73],[-.217,.866,.955],[-.148,.964,1],[-.069,1,.92],[.01,.893,.81],[.074,.631,.416]]
  },
  bright:{
   scutumWidth:.079,
   back:[[-.218,.685,.523],[-.186,.826,.785],[-.072,.941,.922],[.132,.992,.99],[.342,1,1],[.555,.986,.959],[.751,.903,.842],[.877,.753,.658],[.957,.524,.46],[.981,.26,.302],[.988,.017,.058]],
   shield:[[-.734,.511,.432],[-.671,.703,.673],[-.548,.871,.864],[-.396,.97,.944],[-.273,1,.949],[-.201,.919,.855],[-.155,.694,.527]],
   skull:[[-.342,.432,.47],[-.321,.697,.697],[-.265,.856,.904],[-.185,.96,.999],[-.092,.998,.944],[-.005,.909,.811],[.076,.627,.479]]
  },
  lady:{
   scutumWidth:.069,
   back:[[-.304,.552,.454],[-.258,.768,.714],[-.148,.914,.869],[.018,.979,.968],[.219,1,1.03],[.412,.983,1],[.61,.924,.91],[.793,.762,.733],[.924,.508,.478],[.991,.234,.202],[1.007,.018,.031]],
   shield:[[-.854,.395,.315],[-.791,.597,.507],[-.705,.761,.653],[-.573,.904,.739],[-.429,.98,.777],[-.331,1,.784],[-.273,.939,.741],[-.24,.801,.518]],
   skull:[[-.322,.366,.317],[-.297,.741,.607],[-.246,.949,.883],[-.168,1,.955],[-.096,.946,.89],[-.029,.917,.843],[.054,.604,.432]]
  },
  tiger:{
   scutumWidth:.069,scutumColor:'#853c2b',
   back:[[-.204,.575,.481],[-.159,.84,.785],[-.064,.949,.885],[.184,.971,.984],[.401,.996,.993],[.593,.994,.953],[.75,.904,.845],[.892,.693,.642],[.974,.417,.407],[1,.192,.171],[1.009,.017,.053]],
   shield:[[-.71,.698,.552],[-.666,.917,.836],[-.573,.981,.986],[-.455,1,.974],[-.341,.941,.916],[-.268,.87,.874],[-.215,.874,.786],[-.173,.686,.495]],
   skull:[[-.354,.619,.547],[-.32,.792,.804],[-.249,.932,.965],[-.161,.996,1.051],[-.08,.95,.978],[-.01,.801,.86],[.071,.522,.465]]
  },
  rosalia:{
   scutumWidth:.043,scutumColor:'#5e708a',
   back:[[-.256,.634,.505],[-.225,.854,.773],[-.152,.98,.918],[-.028,1,.976],[.185,.984,.992],[.489,.991,.989],[.742,.981,.9],[.91,.921,.714],[.996,.691,.481],[1.025,.366,.293],[1.035,.027,.057]],
   shield:[[-.71,.655,.49],[-.666,.818,.812],[-.553,.961,.947],[-.472,1,1.006],[-.397,.975,.986],[-.319,.86,.911],[-.257,.771,.788],[-.211,.691,.493]],
   skull:[[-.35,.611,.519],[-.324,.781,.807],[-.256,.928,.982],[-.179,1,.998],[-.082,.906,.906],[.008,.867,.828],[.072,.61,.448]]
  },
  diver:{
   scutumWidth:.078,
   back:[[-.249,.772,.565],[-.211,.915,.816],[-.096,.96,.926],[.121,.994,.989],[.298,1,1],[.502,.965,.934],[.665,.885,.833],[.795,.786,.732],[.926,.561,.474],[.985,.287,.257],[1,.013,.042]],
   shield:[[-.765,.636,.496],[-.706,.766,.731],[-.573,.852,.86],[-.387,.949,.954],[-.278,.988,.921],[-.216,1,.858],[-.187,.782,.504]],
   skull:[[-.352,.393,.547],[-.312,.721,.774],[-.239,.899,.935],[-.144,.981,1.004],[-.079,1,.971],[.034,.863,.815],[.076,.678,.475]]
  },
  frog:{
   scutumWidth:.064,scutumColor:'#5d3129',foreSocket:.71,
   back:[[-.217,.609,.519],[-.177,.855,.781],[-.079,.949,.913],[.131,.973,.986],[.322,.989,.998],[.549,1,.968],[.709,.923,.888],[.86,.739,.732],[.963,.488,.471],[.998,.231,.223],[1.004,.017,.038]],
   shield:[[-.712,.677,.462],[-.663,.837,.764],[-.52,.943,.941],[-.404,.981,.977],[-.296,1,.921],[-.215,.943,.861],[-.159,.637,.517]],
   skull:[[-.351,.443,.561],[-.317,.637,.778],[-.251,.791,.924],[-.168,.932,.987],[-.082,1,.966],[-.008,.916,.811],[.084,.621,.461]]
  }
 };
 // Coordinates use a single elytron (u = 0 at the seam) or a complete
 // pronotum/head. The caller mirrors the first wing before applying wear.
 const cream='#fff2c6',ink='#121119';
 const furrow=(x,k,w)=>exp(-(((x-k)/w)**2));
 const grooved=b=>b.sex==='F'&&b.variant!==1;
 function paint({c,r,part,wing,sp,b,h,g,tint,crown,oval,path,line,band,rnd}){
  if(!size[sp])return;
  const normal=h==='N'&&g.c!=='rr',thorax=part==='thorax';
  // Leave the inherited multicolour gradient in place. Single-colour
  // mutations receive the same identifying markings as the wild type.
  if(!'UBZ'.includes(h)){
   c.fillStyle=wing||(!normal&&sp==='sun')?tint:crown;c.fillRect(0,0,20,50)
  }
  const dot=(x,y,w,d,color)=>oval(c,x,y,w,d,color);
  function reflect(fn){
   fn();c.save();c.translate(20,0);c.scale(-1,1);fn();c.restore()
  }
  function flake(n,scale){
   for(let i=0;i<n;i++){
    const x=rnd()*20,y=rnd()*50,w=(.021+.051*rnd())*scale;
    oval(c,x,y,w,w*(wing?1.52:2.38),i%3?'#ffeaba50':'#160d1973');
    oval(r,x,y,w,w*1.6,i%3?'#6ddb00':'#be9b00')
   }
  }
  switch(sp){
   case 'bomb':
    if(normal)band(wing?['#142333','#23415d','#244866','#293f54','#223a49','#162742']:
     ['#74331b','#c65321','#b14318','#bc451b','#d46726','#78301b']);
    if(wing){
     for(let i=0;i<8;i++){
      const d='M'+(1.15+1.61*i)+' 3q.27 17 -.36 40';
      line(c,d,'#bbcabd24',.24);line(r,d,'#62c100',.13)
     }
    }else if(thorax)line(c,'M10 7Q9.83 25 10 44','#5524127b',.13);
    break;
   case 'jewel':
    if(normal)band(wing?['#085c58','#178852','#3cab40','#238438','#117658','#142f38']:
     ['#13556b','#1d8448','#389e49','#238044','#16586a']);
    // Copper-violet longitudinal stripe with a narrow golden transition.
    if(wing){
     const sweep='M6.25 -2C6.2 14 6.97 30 5.56 53';
     line(c,sweep,normal?'#c8a333':'#e6ab5aa1',4.28);
     line(c,sweep,normal?'#be4330':'#873534b6',3.54);
     line(c,sweep,normal?'#742152':'#54224bc4',2.47);
     line(c,sweep,'#280e3999',.98);
     line(r,sweep,'#a39f00',3.4)
    }else if(thorax)reflect(()=>{
     line(c,'M7.1 -2Q6.45 24 6.71 52','#b99039',1.95);
     line(c,'M7.1 -2Q6.45 24 6.71 52','#742259',1.4)
    });
    flake(wing?2200:850,1.45);
    break;
   case 'rose':
    if(normal)band(wing?['#123d35','#147944','#398434','#237845','#145849','#19372c']:
     ['#0f513a','#288653','#608f39','#258849','#11583a']);
    if(wing){
     // Short, broken flecks, mostly behind the shoulder. The individual
     // stream may leave a nearly unspotted adult.
     for(const [x,y,w] of [[10,11,1.86],[1.2,22,2.8],[6.7,24,4.3],[2.8,29,4.6],[7.6,29,4.7],[2,36,3.2],[10,37,2.9],[2,41,2.7]]){
      if(rnd()<(b.variant===1?.83:.23))continue;
      const d='M'+(x+rnd()-.38)+' '+(y+rnd())+'l'+(.32*w)+' -.57 .31 .43 '+(.22*w)+' -.47 '+(.28*w)+' .65';
      line(c,d,'#e7e1c8',.39+rnd()*.33);line(r,d,'#97ee00',.5)
     }
    }
    break;
   case 'sun':
    if(wing){
     if(normal)band(['#f0bc40','#f7c948','#ffd866','#fadb79','#ce8433']);
     path(c,'M-1 -2H9.2Q12.7 1 12.8 7L11.4 17Q11 20 12 23C12.4 26 10 29 8 29Q5 28 3.6 29T-1 30Z','#261f20');
     path(c,'M2 35Q3.2 32 6.7 32.5C11.6 32.8 12.9 40.3 9.1 42.8Q7 44.8 3.6 41.2Q1.28 39 2 35','#793120')
    }else if(thorax){
     if(normal)band(['#ce812f','#f8ce59','#ffe482','#f8ce59','#ce812f']);
     path(c,'M6.7 10Q10 4 13.3 10C14 12 15.4 28 15.5 36Q15.5 46 13 42Q11 40 10 33Q9 40 7 42Q4.5 46 4.5 36C4.6 28 6 12 6.7 10Z','#421f1a')
    }else if(normal)band(['#171619','#2e2324','#141317']);
    break;
   case 'bright':
    if(normal)band(wing?['#af7b2d','#fbd54e','#f5d662','#e9bd40','#bf8f32','#f9db89']:
     ['#ac7231','#ebbf44','#f8da5c','#ebbf44','#ac7231']);
    break;
   case 'lady':
    if(wing){
     if(normal)band(['#a31f13','#e1340c','#df300c','#df3211','#991612']);
     dot(2.6,2.4,1.19,2.35,cream);
     // The two elytra share ONE basal spot. Widths compensate for the
     // foreshortening of spots farther down the side of the dome.
     dot(0,5.19,2.24,5.36,ink);
     dot(9.74,15.36,2.04,3.31,ink);
     dot(4.17,23.6,1.32,3.64,ink);
     dot(8.16,38.2,2.07,3.37,ink)
    }else{
     if(normal)band(['#0a0a0e','#1d191a','#111016','#1d191a','#0a0a0e']);
     if(thorax)reflect(()=>path(c,'M2 2Q4 1 6.6 6Q6.07 20 5.84 23Q4.95 29 3 29L1.93 16Z','#fff3d7'));
     else reflect(()=>dot(6.64,17,1.1,6.8,cream))
    }
    break;
   case 'tiger':
    if(normal)band(wing?['#287042','#49802a','#508524','#35702d','#26542b','#143c31']:
     ['#225d46','#1a774d','#258445','#187345','#255c44']);
    if(wing){
     line(c,'M.27 0L.27 51','#914437',.59);
     path(c,'M2.7 24L4.2 26.5 5.1 30 3.1 33 2.2 27Z','#43152e95');
     dot(3.69,29.7,.86,1.5,'#f7da89');
     path(c,'M9.4 13Q9 11 12 10L11.8 12.1Q10 14.9 9.4 13M8.2 24L10.5 25.4L13 24Q10 29 8.2 24M9.3 41Q10 39 12 39L12.2 41L11 40.7Z','#f6da8d');
     dot(4.4,47,3.3,.74,'#f6da8d');
     if(b.sex==='F')dot(2.27,13,.7,1.13,'#302535bc')
    }else if(thorax){
     line(c,'M2 6Q10 12 18 6M2 42Q10 37 18 42','#934732',2.14);
     line(c,'M10 7L10 43','#221723b6',.16)
    }
    flake(wing?1800:560,1.23);
    break;
   case 'rosalia':
    if(normal)band(wing?['#4b617c','#6b85a3','#7690ad','#5b7598','#445b71']:
     ['#38485c','#677d97','#7795af','#677d97','#38485c']);
    if(wing){
     path(c,'M4 6Q5 3 9 5T14 9L14 14Q11 18 6 16Q3 15 3.6 12Z',ink);
     const depth=b.variant===1?4.1:b.variant===5?9.4:6.4;
     path(c,'M-1 23Q1 23 2 22Q4.8 20 7.6 21Q11 19 14 22L15 '+(24+depth)+'Q10 '+(26+depth)+' 6 '+(24+depth)+'Q3 '+(23+depth)+' -1 '+(25+depth)+'Z',ink);
     path(c,'M3.4 39Q5 36 8 37Q10 37 10.4 39Q11 43 7 43Q2.5 42 3.4 39Z',ink)
    }else if(thorax){
     dot(10,11,1.87,5.74,ink);
     line(c,'M2 3Q10 5 18 3M2 46Q10 45 18 46','#d0b486',.8)
    }else line(c,'M3 13Q10 4 17 13','#25374e',1.6);
    flake(wing?2900:980,1.34);
    break;
   case 'diver':
    if(normal)band(wing?['#11221f','#25302b','#1d302b','#0c1f21','#393824']:
     ['#17352c','#132520','#19382e','#112821','#183026']);
    if(wing){
     line(c,'M13 -1Q13.2 29 11 49','#bd823b',2.89);
     line(c,'M13 -1Q13.2 29 11 49','#efd17d',2.16);
     if(grooved(b))for(let i=0;i<10;i++){
      const d='M'+(.88+1.11*i)+' 2q.07 19 -.29 '+(32+rnd()*2.7);
      line(c,d,'#080b10a8',.36);line(r,d,'#34ce00',.33)
     }
    }else if(thorax){
     reflect(()=>line(c,'M3.4 -2L3.3 50','#f4d481',1.76));
     line(c,'M3 4Q10 7 17 4M3 45Q10 43 17 45','#edc776',3.81)
    }else path(c,'M2 0H18V15Q14 11 10 14T2 15Z','#eecd88');
    break;
   case 'frog':
    if(normal)band(wing?['#8c3218','#831926','#4d2c49','#12534e','#0c6553','#0e5347','#0c392e','#11283c']:
     ['#092641','#105350','#0b765f','#125853','#081f3f']);
    if(wing)line(c,'M.53 0Q.8 22 .46 49','#f97c2a9c',.43);
    flake(wing?900:370,1.17);
    break;
  }
 }
 // Apply the same shape to mesh, margins, hairs and scars by sampling the
 // continuous surface instead of altering vertices after adding details.
 function deform(b,part,p,u,v){
  const sp=b.sp;
  if(part==='wing'){
   const arch=sin(PI*v),shoulder=furrow(u,.534,.115)*furrow(v,.234,.097);
   if(sp==='rose'||sp==='sun'){
    p[1]+=.032*shoulder+arch*(.019*furrow(u,.423,.067)-.013*furrow(u,.27,.087));
    p[0]*=1-.029*furrow(u,.74,.121)*furrow(v,.368,.067)
   }else if(sp==='lady'){
    p[1]+=.028*arch*furrow(u,.147,.34)-.024*arch*furrow(u,.647,.15)
   }else if(sp==='diver'){
    p[1]+=.008*arch*furrow(u,.558,.083);
    if(grooved(b)&&u<.56)p[1]-=.009*arch*furrow(v,.366,.34)*cos((u-.044)*PI*2/.0555)
   }else if(sp==='rosalia'){
    p[1]+=.026*shoulder+.018*arch*furrow(u,.473,.169)
   }else if(sp==='jewel'||sp==='frog'){
    p[1]+=shoulder*.031+.01*arch*(furrow(u,.16,.04)+furrow(u,.482,.041))
   }else if(sp==='tiger'||sp==='bomb'){
    p[1]+=.018*shoulder+.009*arch*furrow(u,.604,.055)
   }else if(sp==='bright'){
    p[1]+=.009*shoulder-.009*arch*furrow(u,.259,.178)
   }
  }else if(part==='thorax'){
   const a=abs(u-.5);
   if(sp==='rosalia')p[0]*=1+.082*furrow(v,.46,.086)*furrow(a,.352,.149);
   if(sp==='tiger'||sp==='bomb'){
    p[1]+=sin(PI*v)*(.014*furrow(a,.136,.085)-.012*furrow(a,0,.036));
    p[1]-=.019*furrow(a,.185,.101)*furrow(v,.73,.097)
   }
   if(sp==='lady'||sp==='diver'||sp==='bright')p[2]+=.052*furrow(a,0,.164)*furrow(v,.14,.207);
   if(sp==='sun'||sp==='rose')p[2]+=.036*furrow(a,0,.13)*furrow(v,.826,.143)
  }else if(sp==='tiger'||sp==='bomb'||sp==='rosalia'){
   p[1]+=.017*furrow(abs(u-.5),.207,.064)*furrow(v,.39,.237)
  }
  return p
 }
 function finish({mat,sp,wing,h,b}){
  if(sp==='bright'&&h==='N'&&b.genes?.c!=='rr'){
   // Smooth gold. Let the environment supply broad moving reflections.
   mat.onBeforeCompile=()=>{};mat.customProgramCacheKey=()=> 'coleoptera17.gold';
   mat.metalness*=1.29;mat.roughness*=.62;mat.bumpScale*=.24
  }else if(sp==='rosalia'||sp==='sun'){
   mat.metalness*=.29;mat.roughness=min(1,mat.roughness*(sp==='rosalia'?1.69:1.47))
  }else if(sp==='tiger'||sp==='bomb'){
   mat.roughness*=1.26;mat.metalness*=.87
  }else if(sp==='diver'||sp==='lady'){
   mat.roughness*=.79;mat.bumpScale*=wing&&sp==='diver'&&grooved(b)?1.6:.64
  }else if(sp==='jewel'||sp==='frog'||sp==='rose'){
   mat.metalness*=1.12;mat.roughness*=.88
  }
 }
 function detail({b,sp,P,H,hd,down,beard,rim,cover,carina,shade,tint,rnd}){
  if(sp==='tiger'){
   // Pale labrum between the mandible roots.
   hd.oval([0,.017,-.346],[H*.562,.043,.077],'#d5ad63',22,12);
   for(let j=-3;j<=3;j++)beard.hair([j*.03,.031,-.409+abs(j)*.006],[j*.004,.019,-.031],'#6b401f',.0015)
  }
  if(sp==='rose'||sp==='sun'||sp==='bomb'){
   // A small exposed pygidium behind the truncated pair of elytra.
   const tone=sp==='bomb'?'#633a1c':sp==='sun'?'#362122':shade(tint,.69);
   rim.oval([0,-.023,.909],[sp==='bomb'?.156:.245,.098,.101],tone,22,11)
  }
  for(const s of [-1,1]){
   if(sp==='rosalia'){
    const [x,y,z]=carina(false,.5+s*.349,.462);
    rim.sweep([[x*.884,y-.001,z-.006,.049],[x,y+.009,z,.036],[x+s*P*.182,y+.012,z-.018,.012],[x+s*P*.237,y+.016,z-.024,.001]],'#444a57',10,15,.71);
    // Short blue-grey nap over the thorax, avoiding its black macula.
    for(let j=0;j<210;j++){
     const a=rnd()*.347,v=.1+.798*rnd();
     if(a<.1&&v<.35)continue;
     down.hair(carina(false,.5+s*a,v),[s*.006,.004+.007*rnd(),.011+.007*rnd()],'#cfdaeb',.00132)
    }
    for(let j=0;j<390;j++){
     const u=.087+.61*rnd(),p=cover(s,u,.097+.815*rnd());
     down.hair(p,[s*.005,.004+.006*rnd(),.012+.008*rnd()],'#a1b2c6',.00115)
    }
   }else if(sp==='bomb'||sp==='tiger'){
    const lip=Array.from({length:18},(_,i)=>[...carina(true,.5+s*(.22+.031*sin(PI*i/17)),.14+.519*i/17),.002+.009*sin(PI*i/17)]);
    hd.sweep(lip,sp==='bomb'?'#8c3d1d':'#875033',7,20);
    for(let j=0;j<44;j++){
     const a=.5+s*(.244+.108*rnd()),v=.23+.523*rnd();
     down.hair(carina(false,a,v),[s*.016,.011,.022+rnd()*.019],'#c6ad81',.00147)
    }
   }else if(sp==='jewel'||sp==='rose'||sp==='frog'){
    const u=sp==='rose'?.417:sp==='frog'?.482:.16;
    const rib=Array.from({length:22},(_,i)=>[...cover(s,u,.207+.611*i/21),.001+.003*sin(PI*i/21)]);
    rim.sweep(rib,shade(tint,.76),6,28,.68)
   }
  }
 }
 return {types:sp=>size[sp],profiles:b=>sections[b.sp],paint,deform,finish,detail}
})();
