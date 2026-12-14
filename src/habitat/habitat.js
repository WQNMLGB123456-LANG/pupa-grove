// 林下微景，400 × 212。固定画布像素，不依赖分辨率或系统随机数。
function drawHabitat(ctx,b,daylight) {
  const W=400,H=212, A=new Uint32Array(W*H), {sin,cos,abs,sqrt,round,max,min,pow,floor,PI}=Math;
  const sp=shapeOf(b),{stage}=b, herc=sp==='herc',gol=sp==='goliath',saw=sp==='saw',jewel=sp==='jewel',rain=sp==='rain', oak=sp==='rhino'||saw, stone=sp==='bomb', flat=sp==='flat', sub=stage!=='adult', cell=stage==='pupa'||stage==='ready', hum=b.hum??65;
  const pal=s=>s.split(' ').map(h=>parseInt(h,16)), clamp=(x,m=0,M=1)=>min(M,max(m,x)), color=(r,g,b)=>(clamp(r,0,255)<<16)|(clamp(g,0,255)<<8)|clamp(b,0,255);
  const mix=(a,b,q)=>color((a>>16)*(1-q)+(b>>16)*q,(a>>8&255)*(1-q)+(b>>8&255)*q,(a&255)*(1-q)+(b&255)*q);
  let seed=431183+({rain:11,flat:17,rhino:29,bomb:38,herc:43,goliath:53,saw:59,jewel:67}[sp]||0);
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296, r=(l,h)=>l+(h-l)*rnd(), j=(l,h)=>floor(r(l,h+1)), pick=a=>a[j(0,a.length-1)];
  const rand=Float32Array.from({length:65536},()=>rnd()-.5);
  function noise(x,y){
    const i=floor(x),k=floor(y),a=x-i,h=y-k,o=(i+257*k)&65535;
    return (rand[o]*(1-a)+rand[o+1&65535]*a)*(1-h)+(rand[o+257&65535]*(1-a)+rand[o+258&65535]*a)*h;
  }
  function dot(x,y,c){x=round(x);y=round(y);if(x>=0&&x<W&&y>=0&&y<H)A[x+y*W]=c}
  function disk(x,y,a,h,c,q=1){
    x=round(x);y=round(y);
    for(let sy=-floor(h);sy<=h;sy++){
      if(sy+y<0||sy+y>=H) continue;
      const w=round(a*sqrt(max(0,1-(sy/(h+.23))**2)));
      let f=(y+sy)*W;
      for(let xx=max(0,x-w);xx<=min(W-1,x+w);xx++) A[f+xx]=q===1?c:mix(A[f+xx],c,q);
    }
  }
  function pen(x,y,u,v,c,w=0){
    let n=max(1,Math.ceil(max(abs(u-x),abs(v-y))));
    for(let i=0;i<=n;i++) {let a=x+i*(u-x)/n,h=y+i*(v-y)/n;if(w)disk(a,h,w,w,c);else dot(a,h,c)}
  }
  function curve(pts,c,w=0){for(let i=2;i<pts.length;i+=2)pen(pts[i-2],pts[i-1],pts[i],pts[i+1],c,w)}
  function fill(pts,c){
    let lo=H,hi=0;
    for(let i=1;i<pts.length;i+=2){lo=min(lo,pts[i]);hi=max(hi,pts[i])}
    for(let sy=max(0,round(lo));sy<=min(H-1,round(hi));sy++){
      const xs=[];
      for(let a=0,b=pts.length-2;a<pts.length;b=a,a+=2) {
        const s=pts[a+1],t=pts[b+1];
        if(s>sy!==t>sy) xs.push(round(pts[b]+(pts[a]-pts[b])*(sy-t)/(s-t)));
      }
      xs.sort((a,b)=>a-b);
      for(let k=0;k+1<xs.length;k+=2)for(let x=max(0,xs[k]);x<=min(W-1,xs[k+1]);x++) A[x+sy*W]=c;
    }
  }
  const floorCol=pal(oak?'131712 211f16 342b1c 4e3b24 694728 815a2e 946b39':'0c1b1d 112525 173531 214534 345536 4b6636 65743c');
  const fern=pal(oak?'251d17 372e1b 554622 78562b 97612f b88038 dca643 f4c869 fcdc9a':'0b2221 133329 225037 34673b 4c803e 67993f 91b83e bbd756 e0ef92');
  const leaf=pal(flat?'101d21 1e2f2b 2d4931 456539 668243 859842 b6bf5c d4de81 fcf3a4':'0d2022 112f2b 174331 1e5b3b 327846 4e9150 7ab557 a4d461 d6ed8b');
  const copper=pal('351917 4a271c 63331d 804221 995127 be6d2a dc923d f2b256 f6d98a');
  const blue=pal('0c1e24 132f34 18413d 215749 2b7051 478a57 61a668 93c77a b4e095');
  const mossCol=pal(oak?'251a18 422f1c 614620 7c5825 997326 bb9434 e4b947 f3d473':'0f241e 1c3621 2e5029 45692a 63852e 86a639 b3c947 d6df72');
  
  if(herc||saw||jewel||gol){
    const fl=herc?['070f18 101927 132c2e 163839 244f47 386753 597b5b','0e1b22 123238 12564c 1d735e 30866b 46a57b 78c671 b8df73 f2f6b5','10152d 1b2843 214256 266068 347878 54987f 74b38a 98cb9f cee8a8']:
      gol?['1b161d 29231d 323326 484822 626323 867726 9d932f','171b16 233520 414a24 58672a 87882b a2a93c cad456 dfe38a fff1bf','221c1a 392c24 4c4e29 55662c 658136 899743 a7bc4a c9dd71 f2f3a2']:
      saw?['171a14 28311a 343f21 4a5420 6b7227 879437 b4c145','182420 293716 385728 55792a 668932 8c9e39 c1b942 ded056 f4e660','112725 1e3524 274f2d 3d6631 618341 8fa34d a9be55 d6e461 f6f189']:
      ['102435 12374b 16485d 136674 358495 5ea4b2 7dbdc5','111e31 143347 284f59 316563 50846a 719c68 8cb769 b2d67a e3eea2','0b1f25 123036 1c454b 216364 347974 5ba485 80c99b b4e7aa c8eabd'];
    [floorCol,fern,leaf].forEach((p,i)=>p.splice(0,p.length,...pal(fl[i])))
  }
  // 深处林床与土粒
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let n=noise(x/45,y/36)*3.3+noise(x/16,y/13)*1.8+noise(x/5,y/5)*1.4+noise(x/1.6,y/1.4)*.85+rand[x+W*y&65535]*.42;
    A[x+W*y]=floorCol[clamp(round(2.35+n),0,6)]
  }
  function spray(x,y,scale,frond=leaf,br=0,fall=false){
    // A single branch, leaves on alternating sides
    let dx=cos(scale.a),dy=sin(scale.a), len=scale.l;
    let ox=scale.b||0,n=scale.n||7, width=scale.w||.96;
    function locus(k){return [x+dx*len*k-dy*ox*k*(1-k)*4,y+dy*len*k+dx*ox*k*(1-k)*4]}
    let pts=[];
    for(let i=0;i<=n;i++)pts.push(...locus(i/n));
    curve(pts,frond[0],1);curve(pts,frond[4+br]);
    for(let i=1;i<=n-1;i++){
      for(let s of [1,-1]){
        let k=(i+.22*s)/n,[ax,ay]=locus(k),eta=scale.a+Math.atan2(ox*(1-2*k)*4,len)+s*(.49+(1-k)*.97+r(-.12,.12));
        let ll=len*(.15+sqrt(1-k)*.16)*(1.12-k*.45)*r(.77,1.15)*width;
        blade(ax,ay,eta,ll,max(1.5,ll*(fall?.32:.118)),frond,br+(s>0?0:-1),-s*ll*.09,fall)
      }
    }
    let [ax,ay]=locus(.87);
    blade(ax,ay,scale.a-Math.atan2(ox*4,len),len*.22,max(1.6,len*.03),frond,br,0,false);
  }
  function blade(x,y,a,l,w,P,br=0,arc=0,roundLeaf=false,serrate=false){
    const dx=cos(a),dy=sin(a),flip=dy>dx?1:-1;
    const point=(k,h=0)=>[x+dx*l*k-dy*(h+arc*k*(1-k)*4),y+dy*l*k+dx*(h+arc*k*(1-k)*4)];
    let L=[],R=[],vein=[],idx=n=>P[clamp(br+n,0,P.length-1)];
    let n=max(4,round(l*.48));
    for(let i=0;i<=n;i++){
      let k=i/n,amp=w*pow(max(0,sin(PI*k)),roundLeaf?.48:.79)*(serrate&&i%3===0?.68:1);
      L.push(...point(k,-amp*flip));R.push(...point(k,amp*flip));vein.push(...point(k))
    }
    let back=[];
    for(let i=vein.length-2;i>=0;i-=2)back.push(vein[i],vein[i+1]);
    curve(L,idx(0),1);curve(R,idx(0),1);
    fill([...R,...back],idx(3));fill([...L,...back],idx(5));
    curve(L,idx(6));curve(R,idx(2));curve(vein,idx(4));
    if(w>4){
      for(let i=1;i<=3;i++){
        let k=i*.19, d=sin((k+.18)*PI)*w*.72;
        pen(...point(k),...point(k+.18,-d*flip),idx(4));
        pen(...point(k),...point(k+.18,d*flip),idx(2));
        pen(...point(k+.055),...point(k+.21,-d*flip),idx(6));
      }
      curve(vein,idx(6));curve(L.slice(4,n+3-(n+3)%2),idx(7))
    }
    if(l>16){
      pen(...point(.73,-w*.6*flip),...point(.85,-w*.43*flip),idx(7))
    }
  }
  function rosette(x,y,a,len,P,br=0){
    for(let s of [1,-1,.52,-.52,.06]){let l=len*r(.7,1.08)*(1-.16*abs(s));
      blade(x,y,a+s*1.36,l,l*.315,P,br+j(-1,0),s*l*.09,true)}
  }
  for(let i=0;i<65;i++){
    let x=j(-6,W+6),y=j(-6,H+6),l=r(7,23);
    if(abs(y-106+.48*(x-195))<70)continue;
    blade(x,y,r(0,6.28),l,l*r(.2,.41),pick([blue,leaf,fern]),j(-4,-2),r(-4,4),true)
  }
  function moss(x,y,sz,P=mossCol,tint=0){
    disk(x+1,y+3,sz*1.22,sz*.86,0x0c1618,.4);
    disk(x,y+1,sz*1.04,sz*.78,P[1]);
    for(let i=0;i<1.85*sz;i++){
      const a=r(0,PI*2),rad=sqrt(rnd())*sz,xx=round(x+cos(a)*rad),yy=round(y+sin(a)*rad*.68),w=r(1.1,sz*.52+1.2);
      let index=clamp(round(3.9+tint-(yy-y)*2.2/sz+r(-.88,.77)),2,6);
      disk(xx,yy,w,w*.7,P[index-2]);
      disk(xx-.2,yy-1,w*.95,w*.61,P[index-1]);
      disk(xx-.9,yy-1.45,w*.75,w*.37,P[index]);
      for(let h=0;h<w;h++)dot(xx+r(-w*.96,w*.55),yy-2-r(0,w*.54),P[clamp(index+j(0,1),0,7)])
    }
  }
  // 透视树干，木纹在节疤周围偏转
  function axis(x){return 106-(oak?.22:flat?.37:.48)*(x-195)+sin((x-110)*.025)*4}
  function edge(x,s){return axis(x)+s*((s>0?91:85)-(oak?13:0)+sin(.09*x+3*s)*2+noise(x*.04,8+s)*10+noise(x*.18,7+s)*5+noise(x*.5,3+s)*2)}
  function trunk(){
    const wood=pal(oak?'231716 38221c 512e20 633720 714225 804b29 92592f 9e6537 a87040 b88048 c98f53 d9a467':'211b1b 321f1e 472923 573226 633a29 77462f 885237 975f40 a66b47 b1774e c38555 dba767');
    
    if(herc)wood.splice(0,12,...pal('141722 211b23 39252c 402c2c 503731 65443b 724b42 88594f 976961 a07660 a88c6d cfab84'));
    if(gol)wood.splice(0,12,...pal('221a18 3e251a 583625 6c3c24 7f492f 8b5535 9a6437 ab783b b88a51 c39f5b d7b16f f5d09b'));
    if(saw)wood.splice(0,12,...pal('181920 241c20 362429 45332c 53392a 654333 734d3b 845d4a 96745d b88962 ce986b e4b772'));
    if(jewel)wood.splice(0,12,...pal('181b21 29262b 3a3232 473933 625045 775f50 8d765e 978569 a39274 b6a989 cab496 e9d7a6'));
    if(flat)wood.splice(0,12,...pal('17191c 291f22 392626 49322e 573b32 664638 7a5442 865f4b 966d56 a5795e ba8d6b d29f76'));
    const knots=flat?[[303,-42,18,10],[63,46,26,12],[133,-24,9,4]]:oak?[[98,-28,30,13],[291,52,18,8],[341,-13,15,6]]:[[94,-16,26,12],[270,-51,19,8],[227,65,14,6],[352,9,12,5]];
    for(let x=0;x<W;x++){
      let u=.95*x, cy=axis(x),top=edge(x,-1),bot=edge(x,1);
      for(let y=max(0,floor(top));y<H&&y<bot+14;y++){
        let d=min(y-top,bot-y),idx=x+y*W;
        if(d<0){A[idx]=mix(A[idx],0x0b101a,clamp((d+15)*.048));continue}
        let v=y-cy;
        let U=u-.31*v, V=v+noise(U/42,v/24)*6+noise(U/109,v/46)*12+1.8*noise(U/16,v/8)+noise(U*.37,v*.51)*1.1;
        let knot=0;
        for (let [a,b,w,h] of knots){
          let z=(x-a-.28*(v-b))/w, t=(v-b)/h, e=z*z+t*t;
          if(e>7)continue;
          V-=t*h*1.4/(.58+e)*(1-e/7);
          if(e<1.7){
            let ell=sqrt(e)*14+noise(x*.11,y*.14)*1.8;
            knot=ell<3?-3:ell<4?-1:ell<6?-2.3:ell<7?1:ell<10?-.35:ell<11.4?-1.5:ell<12.8?.7:ell<14?-.4:0
          }
        }
        let ribs=V/10+noise(U/65,V/18)*.52+noise(U/39,V/11)*.25, f=ribs-floor(ribs);
        let fine=noise(U/31,V/2.1)*1.1+noise(U/9,V*.91)*.81+noise(U/.98,V/.78)*.37;
        let deep=noise(U/34,floor(ribs)*4.65)*1.5;
        let ridge=f<.09?-max(0,1.1+deep*2):f<.17?.64:f>.74?-.34:0;
        let light=(v<0?.86:1.12)*v/90;
        let base=7.55-light*light*3-.7*light+noise(U/57,V/24)*1.3+noise(U/31,V/12)*1.45;
        if(d<19)base-=(19-d)*.13;
        let tone=base+fine+ridge+knot;
        if(d<2)tone=.4;
        A[idx]=wood[clamp(round(tone),0,wood.length-1)]
      }
    }
    // 裂纹和薄木皮
    for(let h=0;h<75;h++){
      let x=j(0,W),v=r(-77,80),steps=j(3,10), xs=[x,axis(x)+v],bold=abs(v)>46||x<85||x>330;
      for(let k=0;k<steps;k++){
        x+=j(2,8);v+=j(-2,2);xs.push(x,axis(x)+v)
      }
      if(!bold&&rnd()>.34)continue;
      curve(xs.map((x,i)=>x+i%2),wood[bold?8:9]);
      curve(xs,wood[bold?3:5]);
      if(bold){
        curve(xs.slice(2,8),wood[2],.72);
        let [u,w]=xs.slice(4);pen(u,w,u+6,w-7,wood[3])
      }
    }
    for(let i=0;i<170;i++){
      let x=j(22,377),s=i%2?1:-1,v=j(0,17),y=edge(x,s)-s*v;
      if(y< -8||y>H+8)continue;
      let w=j(4,16),slope=oak?.24:flat?.4:.5;
      pen(x,y,x+w,y-w*slope,wood[j(1,3)],j(1,2));
      pen(x,y-1,x+w,y-w*slope-1,wood[j(4,6)]);
      if(i%4===0)pen(x,y-1,x+w/2,y-w*slope*.5-1,wood[8]);
    }
    // 零星芽苔，贴合树干边缘
    for(let s of [-1,1]){
      for(let x=-5;x<W+8;x+=j(6,15)){
        let y=edge(x,s)+s*r(-3,13);
        if(y< -15||y>H+15)continue;
        if(!oak&&rnd()<(s<0?.8:.64)||oak&&rnd()<.25)moss(x,y,r(4,12),mossCol,s<0?.6:0)
      }
    }
    for(let [x,y,z] of [[53,147,7],[74,127,3],[133,49,5],[155,39,3],[276,174,6],[346,118,4],[303,156,4],[318,142,3]]){
      if(!oak)moss(x,y,z)
    }
  }
  // 一簇带浅色菌褶的伞菌
  function mushroom(x,y,z,red=false){
    const P=pal(red?'441a1c 7d2119 ac3921 d65926 ef8a33 ffba48 f9de8d fff0c8':'462327 83402d ac5434 d5743b eb944a f7b865 ffd881 fff4be');
    let q=round(z*.77);
    disk(x+2,y+1,z*.57,2,0x120f18,.65);
    pen(x,y,x-1,y-q,P[0],z*.23);pen(x-1,y,x-2,y-q,0xbb825b,z*.125);pen(x-2,y-1,x-3,y-q,0xffde94);
    x-=2;y-=q;
    disk(x,y,z,z*.35,P[0]);disk(x,y,z-1,z*.34,P[2]);disk(x-1,y-1,z-1,z*.3,P[6]);
    for(let i=-3;i<4;i++)pen(x+i*z*.12,y+z*.16,x+i*z*.22,y-1,P[4]);
    for(let sy=0;sy<=z*.68;sy++){
      const len=z*sqrt(1-(sy/(z*.69))**2);
      pen(x-len,y-sy,x+len,y-sy,P[1]);
      if(len>1)pen(x-len+1,y-sy,x+len-1,y-sy,P[sy===0?5:sy<3?3:4]);
      if(sy>2)pen(x-len*.8,y-sy,x-len*.2,y-sy,P[5]);
    }
    pen(x-z*.55,y-z*.42,x-z*.27,y-z*.55,P[7]);dot(x+1,y-z*.35,P[7]);
    if(z>7){disk(x+4,y-2,1,1,P[6]);dot(x-6,y-2,P[7])}
  }
  function forest(){
    trunk();
    // 被落叶半掩的树皮和菌丛
    for(let [x,y,length,a] of [[6,119,43,-.25],[207,5,36,-2.8],[270,213,34,-2.2],[390,135,36,-2.56],[123,5,32,2.35]]){
      blade(x,y,a,length,length*.31,oak?copper:fern,-1,5,true,true)
    }
    if(oak){
      for(let [x,y,size,angle] of [[48,58,55,-.73],[79,23,42,1.76],[156,4,58,2.5],[349,187,57,-2.62],[310,215,67,-2.82],[397,130,48,-3.28],[128,215,26,-1.44],[393,58,37,-2.5]]){
        blade(x,y,angle,size,size*.36,pick([copper,fern]),j(-2,0),-6,false,true);
      }
    }
    rosette(77,-4,1.95,42,blue,-1);rosette(359,204,-1.5,48,leaf,-1);
    spray(19,125,{a:-.82,l:68,b:-9},fern,-1);
    spray(1,42,{a:.11,l:84,b:-10},leaf,-1);
    spray(253,223,{a:-.78,l:85,b:-12},fern,-1);
    spray(396,171,{a:-2.4,l:58,b:10},blue);
    for(let [x,y,z] of [[25,80,13],[56,86,10],[29,104,12],[92,52,9],[105,32,12],[296,193,11],[330,148,10],[352,138,12],[382,95,9],[237,200,11]]){
      moss(x,y,z,mossCol,j(-1,0))
    }
    if(rain){
      moss(65,100,12,mossCol,1);moss(84,88,6,mossCol,1);
      moss(333,152,10,mossCol,0);moss(316,157,9,mossCol,1);
      mushroom(86,93,8);mushroom(70,103,12);mushroom(83,106,6);
      mushroom(338,149,11,true);mushroom(321,155,7,true);
    } else if(oak){
      mushroom(94,79,11,true);mushroom(78,85,7,true);
    } else {
      mushroom(343,160,15);mushroom(359,165,9);mushroom(348,169,6)
    }
    rosette(8,72,-.5,40,leaf);
    rosette(2,172,-.46,47,fern,-1);
    rosette(398,113,2.7,44,leaf);
    rosette(385,191,-2.1,43,blue,1);
    rosette(122,3,1.37,37,leaf,1);
    rosette(50,5,1.3,53,blue);
    if(!oak){
      spray(-10,7,{a:.8,l:94,b:-9,n:9},fern,1);
      spray(38,-8,{a:.49,l:76,b:6,n:8},fern,0);
      spray(409,194,{a:-2.98,l:112,b:-14,n:10},fern,1);
      spray(341,221,{a:-2.77,l:81,b:5,n:8},leaf,1);
    }else{
      // 橡树叶，明显的羽状裂片和叶脉
      function oakLeaf(x,y,a,z,P,br=0){
        const loc=(u,v)=>[x+z*(cos(a)*u-sin(a)*v),y+z*(sin(a)*u+cos(a)*v)];
        for(let s of [-1,1]){
          const L=[0,0,6,4,10,4,10,9,13,11,18,10,18,17,22,20,29,18,29,13,34,16,37,21,43,23,47,19,45,13,53,14,57,12,57,7,53,4,60,4,65,0];
          let pts=[];
          for(let i=0;i<L.length;i+=2)pts.push(...loc(L[i],L[i+1]*s));
          curve(pts,P[0],1);fill(pts,P[s<0?5+br:3+br]);curve(pts,P[s<0?6+br:2+br]);
          for(let [u,v] of [[13,9],[25,17],[42,19],[53,10]]){
            const pt=loc(u-v*.8-4,0);
            pen(...pt,...loc(u,s*v),P[s<0?7+br:5+br])
          }
        }
        pen(...loc(-8,1),...loc(62,1),P[2+br]);pen(...loc(-8,0),...loc(62,0),P[7+br]);
        pen(...loc(0,0),...loc(24,0),P[8+br]);
      }
      oakLeaf(35,12,.26,1.18,copper,0);oakLeaf(8,3,1.41,1.21,fern,-1);
      oakLeaf(117,-1,2.01,1.02,fern,-1);
      oakLeaf(365,202,-2.96,1.24,copper);oakLeaf(417,183,-2.26,1.14,fern,0);
      oakLeaf(282,222,-2.56,.91,copper,-1);
      oakLeaf(4,113,.48,.9,copper,-1)
    }
    spray(-4,123,{a:-.33,l:54,b:7,n:7},leaf);
    spray(406,169,{a:-2.33,l:68,b:-3,n:8},fern);
    // 少量沿木纹攀援的叶片
    function vine(x,y,d,l){
      let last=[x,y];
      for(let i=1;i<=l;i++){
        let tx=x+i*d*8,ty=y-i*d*4+sin(i*.7)*4;
        pen(...last,tx,ty,leaf[0],1);pen(...last,tx,ty,leaf[4]);
        blade(tx,ty,(i%2?-1.52:.58)+(d<0?PI:0),j(10,16),j(3,6),leaf,j(-1,0),1,true);
        last=[tx,ty]
      }
    }
    if(!oak){vine(102,45,1,7);vine(318,152,-1,9)}
    rosette(16,6,.78,33,leaf,1);rosette(391,208,-2,44,leaf,1);
    if(flat){
      // 层叠的木生菌
      function shelf(x,y,w,rot){
        const P=pal('311e1f 4c3024 603422 784523 986137 b77a42 cf9c59 eac07b fce7aa');
        for(let n=0;n<=7;n++){
          let px=x+rot*(n-1)*.49,py=y+rot*(n-1)*.79;
          disk(px,py,w-n*.09*w,(w-n*.09*w)*.54,P[[1,8,6,5,4,5,3,2][n]])
        }
      }
      shelf(95,53,19,-1);shelf(112,41,14,-1);shelf(89,37,13,-1);
      shelf(300,167,16,1);shelf(281,181,11,1)
    }
    if(!oak){
      function tinyBud(x,y,h,a,P){
        let u=x+a*2,v=y-h;
        curve([x+1,y,x+a*.5+1,y-h*.65,u+1,v],P[0]);curve([x,y,x+a*.5,y-h*.65,u,v],P[1]);
        disk(u,v,1,2,P[2]);pen(u,v,u-1,v-2,P[3]);dot(u-1,v-3,P[4])
      }
      const buds=pal('353522 88762c c49937 f8cb55 ffef98');
      for(let [x,y] of [[143,37],[84,74],[270,180],[350,132]]){
        for(let i=0;i<3;i++)tinyBud(x+j(-6,7),y+j(-1,2),j(5,13),r(-1,1),buds)
      }
    }
  }
  // 灰蓝色板岩和砾石表层
  function gravel(){
    const slate=pal('151c24 1e2932 263844 364550 43565e 526667 63777a 718381 82948b 95a194 afb9a3');
    const shale=pal('241e1d 372a2b 4e413c 615448 73604e 896c54 997e65 b79c79 cdb58e e3ce9e f4e6ba');
    function rock(x,y,w,h,P,t=0,base=false){
      let points=[],edges=[],n=base?22:j(7,10);
      for(let i=0;i<n;i++){
        let a=i*2*PI/n,rho=r(.86,1.12),dx=w*cos(a)*rho,dy=h*sin(a)*rho;
        points.push(x+dx,y+dy-dx*.14);edges.push(x+dx*.84,y+dy*.73-dx*.14-h*.14)
      }
      disk(x+3,y+h*.45,w,h*.75,0x111420,.4);fill(points,P[1]);curve(points,P[0],1);
      let inner=[];
      for(let i=0;i<n;i++){
        let k=i*2,m=(k+2)%(n*2),L=.7+cos(i*2*PI/n+2.36);
        fill([points[k],points[k+1],points[m],points[m+1],edges[m],edges[m+1],edges[k],edges[k+1]],P[clamp(round(1.5+L*2.7+t),1,8)]);
        if(rnd()<.37)pen(edges[k],edges[k+1],points[k],points[k+1],P[L>=1?6:2])
      }
      fill(edges,P[5+t]);
      if(base){
        for(let dy=0;dy<H;dy++)for(let dx=0;dx<W;dx++){
          let idx=dx+dy*W;if(A[idx]!==P[5+t])continue;
          let sea=noise(dx/56,dy/40)*2.8+noise(dx/20,dy/19)*1.3+noise(dx/4,dy/3)*.52+noise(dx,dy)*.74;
          A[idx]=P[clamp(round(5.4+t+sea),3,8)]
        }
      }
      for(let k=0;k<w*.45;k++){
        let ax=x+r(-.56,.56)*w,ay=y+r(-.43,.27)*h;
        pen(ax,ay,ax+r(1,4),ay-1,P[j(4,6)+t])
      }
      curve(edges.slice(n-2,n*2-4),P[8+t]);
    }
    for(let k=0;k<70;k++){
      let x=j(0,W),y=j(0,H),w=r(5,46);
      if((x-200)**2/160**2+(y-110)**2/70**2<1)continue;
      rock(x,y,w,w*r(.45,.76),pick([slate,slate,shale]),j(-2,0))
    }
    rock(209,114,177,108,slate,0,true);
    rock(352,31,49,29,slate,-1);rock(353,154,35,22,slate,-1);
    rock(52,121,38,27,shale,-2);rock(56,35,48,27,slate,-1);rock(249,196,40,27,slate,-1);
    for(let pts of [[135,12,126,24,115,36,117,46,109,49,105,63,102,66,100,77],[134,16,162,23,170,20,189,26],[52,95,67,84,71,87,81,86,93,75,101,76],[275,197,278,166,303,154,314,141,316,129],[282,164,267,166,249,154,239,155]]){
      curve(pts.map((v,i)=>v+i%2),slate[7]);curve(pts,slate[3]);
      curve(pts.slice(0,6),slate[2],1)
    }
    for(let i=0;i<90;i++){
      let x=j(0,W),y=j(0,H);
      if((x-213)**2/155**2+(y-103)**2/82**2<1)continue;
      let rad=r(1,5.6);
      disk(x+1,y+2,rad,rad*.73,0x182530,.62);
      disk(x,y,rad,rad*.73,slate[j(2,4)]);disk(x-.6,y-1,rad*.75,rad*.4,slate[j(5,7)]);
      if(i%8===0)moss(x,y,j(5,11),mossCol,j(-1,0))
    }
    rosette(0,103,-.55,46,blue);rosette(378,6,2.4,38,leaf);
    spray(41,-3,{a:.86,l:68,b:-12},fern,1);spray(416,185,{a:-3.02,l:105,b:-8,n:8},leaf);
    rosette(20,219,-1.04,57,blue,1);rosette(359,203,-1.45,59,leaf);
    for(let a of [[332,18,1.2],[104,192,-2.1],[372,146,-2.3],[37,155,-4.7]]){
      for(let i=0;i<6;i++)blade(a[0],a[1],a[2]+r(-.73,.73),r(21,43),r(1,3),fern,j(-2,1),r(-7,7))
    }
    blade(42,165,-.9,55,15,copper,-1,7,true,true);
    blade(379,64,-2.72,51,15,copper,-2,-5,true,true)
  }
  // 幼虫观察窗。木质纤维、腐殖层与夯实的蛹室内壁
  function underground(){
    const earth=pal(oak?'1e1618 2a1d1c 3a241d 492c20 5b3726 70442b 814e2f 966334 ae7a44 c69050 d7ab68 e4c488':'19151b 25191b 342020 422922 56372b 6c4730 805736 97643b aa7c49 c7935c e2ae72 efe0a7');
    const skin=x=>17+7*noise(x/51,2)+6*noise(x/12,4)+3*noise(x/3,51);
    for(let x=0;x<W;x++){
      let top=skin(x);
      for(let y=round(top);y<H;y++){
        let u=x+.22*y,v=y+8*noise(x/56,y/65);
        let n=noise(u/46,v/34)*3.35+noise(u/14,v/7)*2.3+noise(u/6,v/3)*2.2+noise(x/2,y/2)*1.66+noise(x,y)*.8;
        let level=5.3+n-2*y/H;
        if(y-top<6)level-=2;
        if(y-top<2)level+=3.8;
        A[x+y*W]=earth[clamp(round(level),1,9)]
      }
    }
    for(let k=0;k<390;k++){
      let x=j(-12,W+7),y=j(24,H+6),w=r(.52,3.4),c=j(2,6);
      disk(x,y+1,w,w*.69,earth[c-2]);disk(x,y,w,w*.69,earth[c]);
      pen(x-w*.7,y-w*.56,x,y-w*.56,earth[c+1])
    }
    for(let k=0;k<142;k++){
      let x=j(0,W),y=j(26,H+7),w=j(1,4),a=r(-.72,.78),l=r(5,22),c=j(3,7),ex=x+l*cos(a),ey=max(19,y+l*sin(a));
      pen(x,y+2,ex,ey+2,earth[1],w);
      pen(x,y,ex,ey,earth[c],w);
      pen(x-1,y-w*.7,ex-1,ey-w*.7,earth[c+1]);
      if(w>2)pen(x+2,y+1,ex+3,ey+1,earth[c-1])
    }
    // 侧面可见的菌丝和幼根
    for(let k=0;k<19;k++){
      let x=j(0,W),y=18,dr=r(-1,1),N=j(4,23);
      for(let i=0;i<N;i++){
        let a=x+r(-6,6)+dr*5,h=y+r(3,9),w=i<6?1:0;
        pen(x+1,y+1,a+1,h+1,earth[2],w);pen(x,y,a,h,earth[i<5?8:6],w);if(i<7)pen(x,y,a,h,earth[9]);
        if(i>7&&i%3===0){
          let s=j(0,1)*2-1;curve([x,y,x+s*6,y+2,x+s*8,y+6,x+s*15,y+9],earth[7])
        }
        x=a;y=h
      }
    }
    for(let i=0;i<16;i++){
      let x=j(0,W),y=j(-5,18);
      blade(x,y,r(-.43,.43),r(13,50),r(3,9),pick([copper,fern,leaf]),-1,3,true)
    }
    for(let i=0;i<14;i++){
      let x=j(0,W);moss(x,skin(x)-2,r(4,11),mossCol,0)
    }
    if(cell){
      // 蛹室内侧较光滑，手筑层纹沿周围旋转
      for(let y=5;y<H;y++)for(let x=44;x<354;x++){
        let u=x-195,v=y-106;
        let dx=(u-.12*v)/106,dy=(v+.12*u)/77,d=sqrt(dx*dx+dy*dy)+.023*noise(x/22,y/29)+.016*noise(x/5,y/5);
        if(d>1.18)continue;
        let angle=Math.atan2(dy,dx);
        let grain=noise(x/15,y/14)*.97+noise(x*.59,y*.54)*1.22+noise(x,y)*.54;
        let rings=noise(angle*4.5,d*30)*2.1+sin(d*120)*.36;
        let c=d<.7?1.6+d*1.4:d<.87?3.2-deepValue(d):d<.96?1.4:d<1.03?3.7:d<1.09?6.4:4.6;
        function deepValue(w){return (w-.7)*6.4}
        c+=(d>.72?1:.55)*grain+(d>.77?rings:0)+(d>.95?-dy*1.2:0);
        A[x+y*W]=earth[clamp(round(c),0,9)]
      }
    }else{
      for(let y=20;y<H;y++)for(let x=35;x<350;x++){
        let d=((x-195)/135)**2+((y-106)/97)**2+noise(x/24,y/32)*.29+noise(x/7,y/6)*.095;
        if(d<1.15){
          let index=clamp(round(3.7+noise(x/23,y/17)*1.5+noise(x/10,y/7)*1.25+noise(x/2,y/2)*1.21+noise(x,y)*.72),1,6);
          A[x+y*W]=mix(A[x+y*W],earth[index],clamp(1.43-d*1.19))
        }
      }
    }
    spray(-4,-7,{a:.28,l:77,b:7},fern);
    spray(410,0,{a:2.84,l:70,b:-5},leaf)
  }
  if(sub)underground();else if(stone)gravel();else forest();
  // 凝在叶尖和青苔上的水滴。湿度改变时，侧光和水珠同时变化。
  
  if(!sub&&(herc||jewel||gol||saw)){
    function blossom(x,y,w,petal,n=6,theta=.2){
      const pet=pal(petal);
      disk(x+1,y+3,w,w*.8,0x0c191a,.45);
      for(let i=0;i<n;i++){
        let t=theta+PI*2*i/n;
        blade(x,y,t,w,w*.27,pet,0,w*.05,true);
      }
      disk(x,y,w*.28,w*.27,0x693021);
      disk(x,y-1,w*.26,w*.23,0xe88925);
      disk(x-1,y-1,w*.18,w*.19,0xffce46);
      for(let i=0;i<5;i++)dot(x+cos(i*1.27)*w*.14,y+sin(i*1.27)*w*.15-1,0xffec87)
    }
    if(herc){
      const p='45122a 68152c 852136 9f243d c33758 e34a66 f77172 ffb383 fff2af';
      spray(1,134,{a:-1.07,l:117,b:17,n:10,w:1.2},fern,0);
      spray(405,184,{a:-2.36,l:96,b:-20,n:9,w:1.3},leaf,-1);
      for(const [x,y,s] of [[64,90,24],[86,65,16],[45,63,13],[322,170,22],[353,164,13]]){
        for(let k=0;k<6;k++)blade(x,y,PI*k/3+.56,s*r(1.1,1.75),s*.2,blue,0,2,false,true);
        blossom(x,y,s,p,5,.6)
      }
      for(let n=0;n<28;n++){
        let x=j(8,W-8),y=j(8,H-8);
        if(abs(x-193)>114||abs(y-106)>74){dot(x,y,0xffffb4);disk(x,y,2,2,0xfcfa95,.21)}
      }
    }else if(gol){
      const berry=(x,y,w,p)=>{
        disk(x+1,y+3,w+1,w+1,0x2c1a1c,.55);disk(x,y,w,w,p[0]);disk(x,y-1,w-1,w-1,p[1]);disk(x-1,y-2,w-2,w-2,p[2]);
        disk(x-2,y-3,w*.55,w*.56,p[3]);disk(x-w*.33,y-w*.5,w*.23,w*.12,p[4]);dot(x-w*.2,y-w*.26,0xffecb3);
        curve([x-1,y-4,x-3,y-9,x+1,y-14],0x573323,1);curve([x,y-4,x-2,y-9,x+1,y-14],0x916435)
      };
      for(let [x,y,z] of [[74,72,14],[347,167,15],[134,29,9]]){
        for(let k=0;k<5;k++)blade(x,y,.14+k*1.24,z*r(1.5,2.72),z*.53,leaf,0,z*.23,true);
        for(let i=0;i<4;i++)berry(x+cos(i*PI*.53)*z,y+sin(i*PI*.53)*z,z*.88,pal(i%2?'41131b 7b1c24 b73825 e56726 ffb357':'3a1019 60172a 962337 cf3349 f58a65'))
      }
      const p='765832 938056 b7b168 d5ce72 e9d475 f4ea89 fff6b7 fff8d3 fffff1';
      for(let [x,y,s] of [[95,56,9],[97,73,6],[307,166,10],[320,140,8],[289,179,6]])blossom(x,y,s,p,5)
    }else if(saw){
      const acorn=(x,y,w,d)=>{
        const p=pal('321c16 5d301d 7b4126 9e5528 c37837 eeb45d fbd68a');
        let tip=[x+2*d,y+15];pen(x,y,tip[0],tip[1],p[0],1);
        for(let i=0;i<6;i++)disk(x-i*.45,y-i*.73+5,w-i,w*1.3-i,p[i]);
        disk(x,y-5,w+2,w*.7,0x372218);
        disk(x-.7,y-6,w+1,w*.6,0x73522d);
        for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++)dot(x+j*3+k%2,y+k*3-6,j>0?0x4f371e:0xc3944c);
        curve([x,y-9,x-2,y-14,x+d*3,y-20],p[1],1)
      };
      for(const [x,y,w] of [[68,106,8],[84,91,7],[339,145,9],[313,149,6]])acorn(x,y,w,j(-1,1));
      for(let k=0;k<28;k++){
        let x=j(9,W-8),y=j(18,H-8);if(abs(x-195)>114||abs(y-106)>79){disk(x,y,2,2,0xe0cc6a,.5);dot(x,y,0xffe878)}
      }
    }else{
      const p='392641 653a69 824e92 9868b9 b88bd9 d4abe5 eecded f5d5ee fff1ef';
      for(let [x,y,s] of [[83,67,13],[62,91,18],[103,53,9],[316,162,13],[341,150,18],[298,182,8]])blossom(x,y,s,p,7);
      for(let i=0;i<3;i++){
        let x=350+i*8,y=185-12*i;blade(x,y,2.55,58,6,leaf,0,-6,false,true)
      }
    }
  }
  if(!sub&&hum>=57){
    function dew(x,y,z=2){
      const old=A[x+y*W];
      disk(x,y+1,z,z*.83,0x081d1e,.8);disk(x,y,z,z*.82,mix(old,0x71bbc1,.38));
      pen(x,y+z*.63,x+z*.55,y+z*.53,0xb9e3bf);
      pen(x-z*.65,y,x-z*.4,y-z*.61,0xe6fff0);dot(x,y-1,0xe3fff3)
    }
    for(let [x,y,n] of [[18,173,2],[20,178,1],[116,14,2],[345,187,2],[368,126,2],[382,198,1]]){
      if(!oak||hum>75)dew(x,y,n)
    }
    if(hum>80)for(let i=0;i<38;i++){
      let x=j(4,W-4),y=j(4,H-4);
      if(abs(x-195)>85||abs(y-106)>60)dew(x,y,j(1,2))
    }
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=x+W*y,c=A[i],sun=noise((x+.63*y)/28,y/50)*1.5+noise(x*.12,y*.12)*.48+noise(x*.33,y*.37)*.12;
    let k=sun>.5?.16:sun>.32?.075:sun<-.5?-.16:sun<-.21?-.078:0;
    if(!sub){
      const diagonal=x+y*.64;
      let shafts=diagonal>125&&diagonal<168?.12:diagonal>171&&diagonal<180?.10:diagonal>183&&diagonal<216?.055:diagonal>393&&diagonal<409?.09:0;
      k+=(shafts*(1-.6*y/H)+clamp(.2-y/400)*noise((x+y*.64)/6,5))*(daylight?1:.5)
    }else k*=.56;
    if(hum>85)k-=.08;else if(hum<38)k+=.09;
    const t=mix(c,k>0?(daylight?0xffe98c:0x8bdbc5):0x09172e,abs(k)),red=t>>16,g=t>>8&255,v=t&255;
    A[i]=daylight?t:color(red*.83+g*.035,g*.9+v*.1+1,v*.88+g*.19+8)
  }
  const C=document.createElement('canvas');C.width=W;C.height=H;
  const g=C.getContext('2d'),buf=g.createImageData(W,H);
  for(let i=0;i<A.length;i++){
    buf.data[4*i]=A[i]>>16;buf.data[4*i+1]=A[i]>>8&255;buf.data[4*i+2]=A[i]&255;buf.data[4*i+3]=255;
  }
  g.putImageData(buf,0,0);ctx.drawImage(C,0,0)
}
