/* v17 · 锹甲。图源、取舍及适用范围见 docs/锹甲形态核对.md。 */
const lucanid17=(()=>{
 const {abs,min,max,exp,sin,PI}=Math;
 const dimensions={
  // 鞘翅半宽、雄/雌头半宽、前胸半宽、背拱。
  rain:   [.513,.312,.27,.453,.341],
  flat:   [.469,.452,.325,.48,.221],
  saw:    [.444,.387,.284,.413,.251],
  giraffe:[.422,.384,.292,.399,.224],
  elk:    [.468,.437,.293,.428,.256],
  metal:  [.399,.366,.256,.327,.215],
  miyama: [.457,.42,.308,.436,.262],
  gold:   [.469,.251,.249,.485,.302]
 };
 const lengths={rain:.529,flat:.587,saw:.748,metal:1.39,giraffe:.96,miyama:.631,elk:.765,gold:.348};
 const types=sp=>dimensions[sp];
 // 同一条中轴曲线驱动造型和碰撞。四列为前伸占比、相对中线间距、仰角高度、颚半径。
 // 尾端保持在原有的动作长度内，末端留有左右颚咬合的缝隙。
 const axis={
  rain:[[0,1,0,1],[.135,1.06,-.009,.765],[.34,1.09,-.008,.545],[.57,1.082,.025,.51],
   [.743,1.014,.076,.502],[.876,.956,.141,.61],[.943,.94,.19,.514],[1,.851,.248,.009]],
  flat:[[0,1,0,1],[.147,1.187,.003,.897],[.302,1.284,.004,.823],[.487,1.305,-.009,.756],
   [.668,1.283,-.024,.633],[.825,1.21,-.043,.5],[.942,.958,-.065,.298],[1,.646,-.081,.013]],
  saw:[[0,1,0,1],[.176,1.316,.061,.796],[.394,1.626,.07,.662],[.623,1.772,.018,.582],
   [.808,1.66,-.048,.578],[.93,1.378,-.083,.496],[.98,1.009,-.081,.352],[1,.317,-.04,.006]],
  giraffe:[[0,1,0,1],[.116,1.197,.04,.824],[.31,1.267,.044,.624],[.498,1.233,.004,.554],
   [.655,1.369,-.022,.493],[.812,1.482,-.034,.429],[.917,1.275,-.061,.329],[.971,.785,-.072,.194],[1,.285,-.069,.008]],
  elk:[[0,1,0,1],[.155,1.284,.043,.926],[.337,1.508,.057,.748],[.513,1.633,.055,.674],
   [.705,1.547,.04,.546],[.863,1.277,.035,.548],[.949,.874,.049,.346],[1,.199,.078,.008]],
  metal:[[0,1,0,1],[.091,1.142,.016,.843],[.213,1.288,.04,.657],[.416,1.486,.046,.51],
   [.63,1.945,.043,.404],[.794,2.171,.073,.349],[.909,2.176,.115,.301],[.974,2.036,.132,.209],[1,1.759,.145,.006]],
  miyama:[[0,1,0,1],[.151,1.224,.049,.873],[.324,1.389,.063,.653],[.54,1.581,.05,.568],
   [.696,1.683,.017,.546],[.825,1.63,-.009,.554],[.901,1.527,-.02,.286],[1,1.475,-.024,.009]],
  gold:[[0,1,0,1],[.163,1.155,-.009,.958],[.381,1.31,-.022,.868],[.57,1.375,-.014,.731],
   [.74,1.391,.011,.653],[.865,1.378,.044,.612],[.946,1.299,.087,.426],[1,1.195,.142,.009]]
 };
 const degree=b=>min(1,max(0,((b.jaw||5)-1)/8));
 function curve(b,L,bx,R){
  const q=degree(b),sp=b.sp,short=sp==='saw'?.92:sp==='giraffe'?.54:sp==='elk'?.41:sp==='metal'?.68:.2;
  const bent=1-short*max(0,1-q*1.8),lift=.68+q*.49;
  const p=axis[sp].map(([k,x,y,r])=>{
   const width=1+(x-1)*(x<1?1:bent);
   return [(width-1)*bx,y*lift*(sp==='saw'?bent:1),-k*L,r*R]
  });
  if(sp==='flat')p[p.length-1][0]-=.034*(1-q);
  p[0][2]=.044;
  return p
 }
 function jaw({b,L,bx,R,ctl}){ctl.splice(0,ctl.length,...curve(b,L,bx,R))}
 // 齿列按曲线上的节段放置。齿根埋在内缘，大小与颚干一起缩放。
 // [位置, 超出颚缘的长度, 根宽系数, 前伸, 抬升]
 const cusps={
  rain:[[.172,.067,.68,.026,.107],[.223,.025,.39,.009,.012],[.265,.014,.24,.003,.005],
   [.781,.082,.771,.062,.064]],
  flat:[[.433,.079,.571,.007,.014],[.542,.018,.252,.009],[.616,.025,.276,.01],
   [.679,.017,.213,.011],[.754,.032,.295,.011],[.814,.014,.218,.01]],
  saw:[[.185,.016,.276,.018],[.269,.043,.356,.019],[.638,.021,.314,.01],
   [.742,.032,.39,.015],[.804,.077,.665,.019],[.866,.019,.306,.005],[.931,.013,.26,.003]],
  giraffe:[[.134,.038,.386,.02],[.202,.016,.233,.009],[.287,.013,.208,.007],[.348,.011,.177,.004],
   [.389,.015,.212,.009],[.425,.014,.203,.008],[.577,.159,.804,.015],[.658,.018,.311,.013],
   [.705,.024,.344,.01],[.749,.026,.42,.01],[.813,.046,.532,.016]],
  elk:[[.238,.018,.209,.009],[.344,.031,.238,.013],[.489,.198,.858,.056,.011],
   [.687,.026,.291,.016],[.753,.019,.245,.008],[.809,.128,.815,.026,-.018]],
  metal:[[.135,.024,.26,.018],[.189,.046,.359,.018],[.253,.026,.31,.012],[.324,.018,.26,.009],
   [.394,.083,.498,.064,.003],[.745,.012,.236,.011],[.824,.014,.291,.008]],
  miyama:[[.342,.113,.739,.05,.007],[.494,.035,.408,.027],[.578,.044,.456,.02],
   [.669,.057,.442,.018],[.753,.148,.89,.023,-.019]],
  gold:[[.695,.019,.514,.016,.038],[.879,.038,.668,.009,.029]]
 };
 function teeth({sp,b,points,s,jaw,brush,rnd,mix,shade,spline,keratin,bx}){
  const q=degree(b),minor=q<.3;
  function tooth(t,length,size,advance=0,rise=0){
   const [x,y,z,r]=spline(points,t);
   const d=min(abs(bx+s*x)-.009,r+length),w=r*size;
   if(d<=r)return;
   // 先求颚干在背面的切向，再向口腔侧发齿，内折处的齿尖才不会埋入颚干。
   const a=spline(points,t-.006),b=spline(points,t+.006),dz=a[2]-b[2],dx=s*(a[0]-b[0]);
   const inv=1/max(.0001,Math.hypot(dx,dz)),nx=-s*dz*inv,nz=dx*inv;
   const pt=(dist,k,rad)=>[x+nx*dist-s*nz*advance*k,y+rise*k,z+nz*dist+s*nx*advance*k,rad];
   jaw.sweep([pt(r*.38,0,w*1.07),pt(r*.88,.155,w*.843),
    pt(r*.625+d*.375,.434,w*.445),pt(d,1,.00054)],
    (u,v)=>shade(keratin,.81+.32*v),w>.019?10:6,w>.019?9:5,.716)
  }
  if(minor&&sp==='saw'){
   for(let i=0;i<12;i++)tooth(.213+i*.051,.018+.006*(i%3),.285,.008)
  }else{
   for(let i=0;i<cusps[sp].length;i++){
    const [t,l,r,a,h]=cusps[sp][i];
    if(sp==='flat'){
     // Relative tooth position and dentition vary with male allometry.
     // Avoid generalising the Sichuan dissimilis form to every specimen.
     const offset=.122*(q-.48);
     if(i===0)tooth(t+offset,l*(1.215-.5*q),r,a,h);
     else if(!(q>.73&&i%2))tooth(t+offset*.41,l*(1.16-.61*q),r,a,h);
     continue
    }
    const dx=sp==='giraffe'?s*(i===6?.032:.008):sp==='elk'&&i===2?.092*(q-.5):0;
    tooth(t+dx,l*(.74+.4*q),r,a,h)
   }
  }
  if(sp==='metal')for(let i=0;i<8;i++)tooth(.759+.021*i,.009,.197,.004);
  if(sp==='rain'){
   // 从侧面和正面都能读出端叉。外刃比内叉高，槽底向内收窄。
   const [x,y,z,r]=spline(points,.789),[X,Y,Z]=points[points.length-1];
   jaw.sweep([[x,y,z,.72*r],[x+s*.55*r,y+.021,z-.35*r,.542*r],
    [x+s*.89*r,Y-.048,Z+.028,.381*r],[x+s*r,Y-.011,Z+.019,.0008]],shade(keratin,.896),9,11,.757)
  }
  if(sp==='gold'){
   // 金锹内缘具橘色梳毛，端部从侧面看能分辨出上方的短小分叉。
   const [x,y,z,r]=spline(points,.759);
   jaw.sweep([[x,y,z,r*.72],[x,y+.023,z-.004,r*.542],[x-s*.009,y+.065,z-.006,.0009]],shade(keratin,.68),8,8,.722);
   for(let i=0;i<349;i++){
    const u=.095+.653*rnd(),[x,y,z,r]=spline(points,u),w=rnd();
    const len=.044+.034*w+.018*sin(PI*u);
    brush.hair([x-s*r*.851,y+r*(rnd()-.37)*.596,z],[-s*len,.02+rnd()*.018,-.014*w],
     mix('#8c290e','#ff9f3e',.164+.589*w),.00211)
   }
  }else if(sp==='miyama'||sp==='elk'){
   for(let i=0;i<26;i++){
    const [x,y,z,r]=spline(points,.086+.454*rnd()),w=rnd();
    brush.hair([x-s*r*.982,y+r*(rnd()-.5)*.409,z],[-s*(.018+.021*w),-.008+.009*w,-.02*w],mix(keratin,'#dcb16a',.34+.37*w),.00156)
   }
  }
  return true
 }
 function contact(b,front,m,add){
  if(b.sex!=='M'||!axis[b.sp])return false;
  const L=front-1+.057,bx=m.hw*.581,R=min(m.hw*.293,.058+L*.061)*(b.sp==='flat'?1.236:1);
  const path=curve(b,L,bx,R);
  for(const s of [-1,1]){
   for(const [x,y,z,r] of path)add(.947-z,y,s*(bx+x),max(.03,r),'jaw',s)
  }
  return true
 }
 function keratin(b,cuticle,h){
  if(h!=='N'||b.genes?.c==='rr')return;
  return {rain:'#152729',flat:'#19191c',saw:'#47251e',giraffe:'#211f21',elk:'#692b1e',metal:'#522e25',miyama:'#40251b',gold:'#41222a'}[b.sp]
 }
 // 横断面从头向后排列。前胸的两个宽度峰可分别形成前角和后侧突。
 const sections={
  back:[[-.224,-.189,-.096,.126,.376,.606,.782,.904,.975,1],[.568,.802,.927,.987,1,.922,.739,.51,.247,.04]],
  shield:[[-.716,-.685,-.604,-.516,-.383,-.309,-.243,-.187,-.157],[.568,.74,.881,.954,1,.97,.911,.817,.493]],
  skull:[[-.352,-.322,-.274,-.221,-.152,-.078,-.016,.041,.085],[.489,.71,.923,1,.997,.932,.865,.652,.453]]
 };
 const widths={
  rain:[[.607,.778,.907,.994,1,.901,.751,.541,.299,.018],
   [.506,.681,.855,.956,1,.954,.869,.752,.609],[.38,.598,.791,.944,.944,.978,.857,.658,.404]],
  flat:[[.711,.917,.973,.987,.985,.948,.83,.657,.419,.018],
   [.71,.922,.998,1,.988,.952,.967,.873,.739],[.462,.787,.95,.989,.943,.996,.991,.805,.591]],
  saw:[[.673,.88,.962,1,.971,.912,.8,.63,.327,.02],
   [.645,.858,.937,.972,.946,.959,.895,.832,.69],[.463,.798,.978,.971,.91,1,.973,.761,.532]],
  giraffe:[[.739,.93,.992,.999,.969,.908,.797,.637,.415,.02],
   [.664,.898,1.056,.962,.909,.916,.958,.903,.775],[.452,.732,.913,.927,.889,.966,.983,.823,.527]],
  elk:[[.709,.883,.976,1,.997,.948,.817,.649,.367,.017],
   [.727,.902,.964,1,.947,.908,.905,.878,.69],[.533,.829,.981,1,.958,.996,.968,.761,.494]],
  metal:[[.689,.856,.965,1,.975,.956,.867,.697,.434,.02],
   [.746,.967,1,.966,.921,.902,.86,.792,.683],[.574,.849,1.054,.982,.936,.919,.862,.731,.595]],
  miyama:[[.719,.922,.993,.981,.963,.918,.802,.629,.338,.017],
   [.663,.968,.94,.942,1,.973,.896,.823,.677],[.443,.799,.982,.955,.978,1.046,1.032,.785,.449]],
  gold:[[.709,.897,.954,.988,1,.94,.811,.641,.359,.022],
   [.51,.735,.889,.969,1,.993,.961,.873,.718],[.489,.711,.913,.973,.911,1,.914,.721,.484]]
 };
 function profiles(b){
  const m=b.sex==='M',sets=widths[b.sp],out={};
  ['back','shield','skull'].forEach((part,i)=>{
   const [z,h]=sections[part];
   out[part]=z.map((v,j)=>{
    let w=sets[i][j],e=h[j];
    if(!m&&i===2)w=.45*w+.55*[.31,.54,.796,.944,.921,.916,.826,.674,.49][j];
    if(!m&&i===1)w*=.94+.06*j/(z.length-1);
    if((b.sp==='rain'||b.sp==='gold')&&i===1)e*=1.068;
    let Z=v;
    if(b.sp==='gold'&&i===1)Z-=.087*(1-j/(z.length-1));
    if(b.sp==='flat'&&i===0)e*=.973;
    return [Z,w,e]
   })
  });
  return out
 }
 const bell=(x,a,s)=>exp(-(((x-a)/s)**2));
 function deform(b,part,p,u,v){
  if(part==='wing')return;
  const sp=b.sp,male=b.sex==='M',w=abs(u-.5),s=u<.5?-1:1;
  const side=bell(w,.345,.087);
  if(part==='thorax'){
   if(sp==='giraffe'||sp==='miyama'||sp==='saw'||sp==='metal'){
    const angle=side*bell(v,sp==='miyama'?.114:.226,.068);
    p[0]+=s*(sp==='giraffe'?.032:.014)*angle;
    p[2]-=(sp==='miyama'?.061:.029)*angle
   }
   if(sp==='flat'||sp==='giraffe'||sp==='miyama')p[1]-=.012*bell(w,0,.049)*bell(v,.469,.317)
  }else if(male){
   const crest=bell(w,.211,.097)*bell(v,.247,.169),notch=bell(w,0,.147)*bell(v,.174,.173);
   if(sp!=='flat'&&sp!=='rain'){
    p[1]+=.033*crest-.022*notch;
    p[2]+=.026*notch-.028*crest
   }
   if(sp==='miyama'||sp==='elk'){
    const lobe=bell(w,.22,.114)*bell(v,.739,.164),k=sp==='miyama'?.65+.63*degree(b):.309;
    p[1]+=k*.085*lobe;
    p[2]+=k*(.089*lobe-.054*bell(w,0,.079)*bell(v,.818,.129));
    p[0]+=s*k*.035*lobe
   }
   if(sp==='metal'||sp==='saw'||sp==='giraffe')p[2]-=.055*side*bell(v,.238,.086)
  }
 }
 // 天然色只给未变异的底漆。鞘缝从 x=0 向侧缘展开，胸、头以 x=10 为中线。
 const lacquer={
  flat:[['#111013','#252327','#28262a','#211f21','#16161a'],['#19191b','#232226','#211f23']],
  saw:[['#281714','#54251c','#692f22','#46221c','#221819'],['#231819','#412220','#582720']],
  giraffe:[['#17151b','#292529','#2f2a2a','#211f23','#181519'],['#201e22','#353034','#212026']],
  elk:[['#2b1815','#55271e','#732e1c','#4b231b','#251819'],['#15141a','#292429','#201d21']],
  metal:[['#4a301e','#85532b','#97652d','#77442e','#30221c'],['#452e1c','#905e2d','#704625']],
  miyama:[['#231a1b','#432321','#522f25','#382322','#1e191b'],['#251c1d','#4d3429','#352923']],
  gold:[['#214532','#417433','#99a523','#658c2d','#214d2c'],['#1a502b','#99991e','#567b27']],
  rain:[['#0c352a','#c3a132','#812334','#641e31','#962a2d','#c4971c','#1c8c53','#037255','#13382c'],
   ['#12372b','#52943d','#af732c']]
 };
 function paint({c,r,sp,b,male,wing,part,h,g,band,line,oval,rnd}){
  const head=part==='head',natural=h==='N'&&g.c!=='rr';
  if(natural){
   const [back,collar]=lacquer[sp];
   if(wing)band(back);
   else if(sp==='gold'&&head&&male)band(['#702814','#ba6031','#843124','#c45e22','#6d3415']);
   else if(sp==='rain'&&head)band(['#14372b','#288855','#97852b','#1d703d','#14372b']);
   else band([...collar,...collar.slice(0,-1).reverse()]);
   if(sp==='rain'&&wing){
    const edge=c.createRadialGradient(6,24,1,6,24,29);
    edge.addColorStop(0,'#95313300');edge.addColorStop(.514,'#4a7d3707');
    edge.addColorStop(.769,'#b58c2487');edge.addColorStop(.941,'#238351c8');edge.addColorStop(1,'#144c38ed');
    c.fillStyle=edge;c.fillRect(0,0,20,50);
    line(c,'M.52 0Q1.07 25 .49 49','#17563b',.73)
   }
   if(sp==='metal'||sp==='gold'||sp==='rain'){
    const pool=c.createRadialGradient(wing?8:10,23,1,wing?7:10,23,18);
    pool.addColorStop(0,head?'#f3be4c35':'#ffe19124');pool.addColorStop(1,'#15091010');
    c.fillStyle=pool;c.fillRect(0,0,20,50)
   }
  }
  if(sp==='gold'&&!wing){
   for(let i=0;i<(head?195:257);i++){
    const x=2+16*rnd(),y=1+48*rnd(),w=.052+rnd()*.087;
    oval(c,x,y,w,w*1.33,'#210e1978');oval(r,x,y,w,w*1.33,'#32aa00')
   }
  }
  if(!male&&(sp==='flat'||sp==='saw'||sp==='gold'||sp==='miyama')){
   // 雌虫更多下陷的刻点，避免与雄虫同一层亮膜。
   for(let i=0;i<(wing?765:382);i++){
    const x=.71+rnd()*18,y=.5+49*rnd(),t=.039+.054*rnd();
    oval(c,x,y,t,t*1.33,'#0f090e3b');oval(r,x,y,t,t*1.31,'#48b900')
   }
  }
 }
 function finish({mat,sp,wing,male}){
  if(sp==='rain'||sp==='metal'||sp==='gold')mat.roughness*=.918;
  if(sp==='giraffe')mat.roughness*=wing?.897:1.077;
  if(sp==='flat')mat.roughness*=male&&!wing?1.24:1.034;
  if(!male&&sp==='saw')mat.bumpScale*=1.24
 }
 function detail({b,sp,male,hd,rim,beard,carina,shade,mix,crown,dark,rnd}){
  const mask=mix(crown,dark,sp==='elk'?.22:.657);
  for(const s of [-1,1]){
   if(male&&(sp==='miyama'||sp==='elk')){
    // 枕缘向两侧隆起，斑腿雄虫在枕叶间留出一条深鞍。
    const count=18;
    const edge=Array.from({length:count+1},(_,i)=>{
     const t=i/count,[x,y,z]=carina(true,.5+s*(.018+.29*t),.713+.105*sin(t*PI));
     return [x,y+.005,z,.002+sin(PI*t)*(sp==='miyama'?.018:.01)]
    });
    hd.sweep(edge,shade(mask,1.27),8,25,.612)
   }
   if(male&&!['flat','rain'].includes(sp)){
    // 额唇两侧在颚铰链内侧收尖。
    const mouth=carina(true,.5+s*.047,.086),point=sp==='elk'?.032:sp==='miyama'?.021:.008;
    hd.sweep([[...mouth,.038],[s*.067,.057,-.343,.041],[s*.054,.046,-.36-point,.028],
     [s*.038,.043,-.365-point,.001]],mask,8,12,.61);
    const brow=Array.from({length:14},(_,i)=>{
     const t=i/13;
     return [...carina(true,.5+s*(.072+.232*t),.156+.118*t-.051*sin(t*PI)),.001+.012*sin(t*PI)]
    });
    hd.sweep(brow,shade(mask,1.196),7,17,.689)
   }
   if(sp==='giraffe'||sp==='miyama'||sp==='metal'||sp==='flat'){
    const margin=Array.from({length:15},(_,i)=>{
     const t=i/14;
     return [...carina(false,.5+s*(.194+.14*t),.098+.113*t**3),.002+.008*sin(t*PI)]
    });
    rim.sweep(margin,mask,7,19,.612)
   }
   if(sp==='miyama'&&male)for(let i=0;i<337;i++){
    const u=.5+s*(.012+.313*rnd()),v=.181+.662*rnd();
    beard.hair(carina(true,u,v),[s*.007,.004+.009*rnd(),.009+.021*rnd()],mix(mask,'#deb269',.223+.41*rnd()),.00127)
   }
  }
 }
 return {lengths,types,profiles,deform,jaw,teeth,keratin,contact,paint,finish,detail}
})();
