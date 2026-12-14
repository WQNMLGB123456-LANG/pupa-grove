/* Egg, larval instars and ventral pupae. Local coordinates are 112 × 112. */
function drawYoung(ctx,b,t=0){
  const sp=shapeOf(b),{stage}=b, male=b.sex==='M', rh=sp==='rhino', fl=sp==='flat', rb=sp==='rain', bo=sp==='bomb', he=sp==='herc',sa=sp==='saw',go=sp==='goliath',je=sp==='jewel';
  const seed=Math.abs(+b.id||0)%3, age=+stage[1]||0, ready=stage==='ready', egg=stage==='egg';
  const breath=Math.sin(t*2.1+seed*1.7), lift=egg?0:Math.round(breath*.77);
  const nibble=age&&Math.sin(t*3.3+seed)>.78?1:0;
  const frames=drawYoung.frames||(drawYoung.frames=new Map());
  const key=[sp,stage,!age&&male,lift,nibble,age?seed:0].join('.');
  let tile=frames.get(key);
  if(!tile){
    tile=document.createElement('canvas');
    tile.width=tile.height=112;
    const c=tile.getContext('2d'), img=c.createImageData(112,112);
    const data=new Uint32Array(img.data.buffer), round=Math.round, abs=Math.abs;
    const colors=s=>s.split(' ').map(hex=>parseInt('ff'+hex.slice(4)+hex.slice(2,4)+hex.slice(0,2),16));
    const p=colors('281b1b 573128 8a5131 af7040 c99557 e6b979 f6d997 ffefbd fff9db fffef1');
    let [ink,deep,brown,rust,ochre,honey,cream,pale,milk,white]=p;
    function dot(x,y,k){
      x=round(x); y=round(y);
      if(x>=0&&y>=0&&x<112&&y<112)data[y*112+x]=k;
    }
    function oval(x,y,a,h,k){
      for(let j=-Math.floor(h);j<=h;j++){
        const u=Math.floor(a*Math.sqrt(Math.max(0,1-(j*j)/(h*h)))+.12);
        for(let i=-u;i<=u;i++) dot(x+i,y+j,k);
      }
    }
    function line(k,v,r=0){
      let x=v[0],y=v[1];
      for(let i=2;i<v.length;i+=2){
        const dx=v[i]-x,dy=v[i+1]-y,n=Math.max(abs(dx),abs(dy),1);
        for(let j=0;j<=n;j++){
          const a=x+dx*j/n,h=y+dy*j/n;
          if(r)oval(a,h,r,r,k);else dot(a,h,k);
        }
        x+=dx;y+=dy;
      }
    }
    function shape(k,v,edge){
      const n=v.length;
      let lo=112,hi=0;
      for(let i=1;i<n;i+=2){lo=Math.min(lo,v[i]);hi=Math.max(hi,v[i]);}
      for(let y=lo;y<=hi;y++){
        const hits=[];
        for(let i=0,j=n-2;i<n;j=i,i+=2){
          const a=v[i+1],z=v[j+1];
          if((a<=y&&z>y)||(a>y&&z<=y))hits.push(v[i]+(y-a)*(v[j]-v[i])/(z-a));
        }
        hits.sort((a,z)=>a-z);
        for(let h=0;h<hits.length;h+=2)for(let x=round(hits[h]);x<=hits[h+1];x++)dot(x,y,k);
      }
      line(edge||k,[...v,v[0],v[1]]);
    }
    /* A stepped colour ramp. The low-keyed pixels in the tail suggest a
       translucent cuticle. No adult morph is consulted during these stages. */
    function facet(x,y,A,B,dx,dy,pal,band=0){
      const D=Math.ceil(Math.max(A,B)+1);
      for(let j=-D;j<=D;j++)for(let i=-D;i<=D;i++){
        const u=(i*dx+j*dy)/A,v=(i*dy-j*dx)/B, d=u*u+v*v;
        if(d>1.01)continue;
        const light=(i*.60+j*.83)/Math.max(A,B);
        const m=d*.43+light*.46+u*.18+(band?Math.max(0,1-abs(u+.44-v*v*.14)*12)*.18:0);
        const q=d>.86?0:m>.68?1:m>.46?2:m>.25?3:m>.075?4:m>-.11?5:6;
        dot(x+i,y+j,pal[q]);
      }
    }
    function outline(){
      const old=data.slice();
      for(let i=113;i<12431;i++)if(!old[i]&&(old[i-1]||old[i+1]||old[i-112]||old[i+112]))data[i]=ink;
    }
    if(egg){
      const a=je?13:bo?16:rh?25:he?26:go?27:sa?20:22, h=je?26:bo?31:go?27:29;
      facet(56,56,a,h,.91,-.415,colors('936142 c5915f dbb578 ecd59c f7e6b0 fff3cb fff8e0'));
      const speck=colors('e8cc93 ddb77b f9e5b4 f6db9d');
      for(let j=0;j<75;j++){
        const x=round(56+Math.cos(j*24.6)*(.28+((j*7)%13)*.04)*a);
        const y=round(56+Math.sin(j*24.6)*(.3+((j*3)%13)*.04)*h);
        if(x+y>114)dot(x,y,speck[(j%3)+1]);
      }
      line(white,[56-a+3,50,56-a+4,43,56-a+9,37,56-a+12,36],1);
      oval(56-a+9,43,2,3,white);
      dot(56-a+15,35,white);
      line(pale,[60,79,65,77,69,74]);
    }else if(age&&je){
      // A flat-headed borer silhouette, with a broad prothorax tapering to a slender segmented abdomen.
      const cut=colors('9d7147 b08455 caa05d e7c284 f4db98 ffebb2 fff5cd'), dors=colors('68411b 8c5726 b3844c d7ad6f e4be71 f2d182 fddc8c');
      let a=age-1;
      for(let j=10;j>=0;j--){
        let y=40+j*5.9,x=51+Math.sin(j*.59)*8+lift,w=(j>8?5:6)+a;
        facet(x,y,w,5,1,0,cut,1);
        if(j>1)dot(x-w+2,y-2,brown);
        line(pale,[x-w+3,y-3,x-1,y-3]);
      }
      facet(52,17-lift,10,8,1,0,dors);
      shape(deep,[45,16-lift,44,10-lift,48,6-lift,48,12-lift]);
      shape(deep,[55,13-lift,55,7-lift,59,10-lift,59,16-lift]);
      facet(51,30-lift,18+a*2,15+a,1,0,cut);
      facet(51,26-lift,14+a*2,8+a,1,0,dors);
      line(rust,[51,20-lift,51,35-lift]);
      for(let sign of [-1,1])line(cream,[51+sign*5,22-lift,51+sign*10,26-lift,51+sign*7,30-lift]);
    }else if(age){
      const cut=colors(he?'886342 a87550 bd9965 d1b98a dcbf95 f2dba9 ffeabd':go?'92846a b2a28b cabba2 ded4b8 e5dfc3 f4f2db fffff8':sa?'95633f c08864 e3a678 f1bf8d f6d4af fce6c9 fff4db':fl?'985837 b77649 d1a46c e9bb80 f8dca5 ffeec2 fff9da':
        rb?'a56a4d ba855e cca586 e5c6a6 f3dfca fcefd6 fff9e7':'aa7045 bb8858 d2aa70 e6c690 f3dfb2 fcefc8 fff8dd');
      const gut=colors(rh?'735649 826b56 8e8269 a49b76 b2b089 c4c597 e5dfb0':'805947 97735c aa8970 b6a683 c8bfa3 dbd4ae ece6bc');
      const seam=colors('895334 ab6e42 d49960 eaba7c f2d695 fceeb4 fff5cb');
      const head=colors(he?'241a15 352117 513424 663825 854822 a35e2c c58546':sa?'350d0d 581c12 7b1e13 983a20 b64923 c85031 e67d4a':go?'211815 392a1e 553926 734b28 925f2f aa7036 ba904d':fl?'401615 591919 792519 9a351a b64d21 c96123 e17b34':
        rh?'381c18 53271a 6e311e 974623 ae5823 c87628 da8a30':'522217 72321c 984019 b45520 ce6f24 e48e32 f3b346');
      /* Centreline of 3 thoracic and 10 abdominal plates. */
      const knots=bo?[[42,26,6],[47,30,7],[54,32,7],[60,36,8],[64,41,8],[67,47,9],[68,54,9],[66,61,9],[62,67,9],[59,73,9],[58,79,8],[60,85,7],[64,90,5]]:
        [[39,29,10],[46,26,12],[54,25,13],[62,26,14],[70,29,15],[77,35,15],[82,43,15],[84,52,16],[83,61,16],[79,70,16],[71,78,17],[61,82,17],[49,82,16]];
      if(rh)knots.splice(7,6,[81,51,16],[79,60,17],[73,69,17],[64,75,18],[53,78,18],[41,76,17]);
      if(rb)knots.splice(7,6,[83,52,15],[82,61,15],[77,69,14],[70,76,15],[62,81,16],[51,86,15]);
      if(he)knots.splice(6,7,[80,44,15],[81,52,17],[78,62,17],[73,71,17],[65,77,18],[54,80,18],[41,76,18]);
      if(go)knots.splice(6,7,[79,42,16],[80,54,16],[76,65,16],[69,72,16],[58,78,17],[46,78,17],[37,76,16]);
      if(sa)knots.splice(8,5,[86,60,15],[80,69,14],[72,77,14],[61,84,15],[48,86,15]);
      if(!bo){
        for(let j=0;j<3;j++){
          const x=41+j*8, y=33+j;
          line(deep,[x,y,x+1,y+10,x-3,y+16,x-2,y+19],1);
          line(ochre,[x,y,x+1,y+10,x-3,y+15]);
        }
      }
      const points=knots.map(([x,y,a],i)=>[
        x+(i>9&&!bo?lift:0)+(i<3?seed-1:0),y+round(lift*(i<7?-1:i>9?1:0)*.8),
        a+(bo?(age===1?-1:age===3&&i>2?3:0):(he||go?2:rh?1:fl?0:-1))-(3-age)*.9]);
      const pores=[];
      for(let i=12;i>=0;i--){
        const [x,y,A]=points[i], d=points[Math.max(0,i-1)], e=points[Math.min(i+1,12)];
        let dx=e[0]-d[0],dy=e[1]-d[1];
        const len=Math.hypot(dx,dy); dx/=len; dy/=len;
        const B=bo?(i===12?5:6.4):(i===12?15:i>=10?13:i<3?9:11);
        facet(x,y,B,A,dx,dy,i>9&&!bo?gut:i<2?seam:cut,1);
        const at=(s,v)=>[round(x+s*dx+v*dy),round(y+s*dy-v*dx)];
        /* Tiny bristles, folded skin ridges and lateral breathing pores. */
        if(!bo&&i>=2){
          const [u,v]=at(2,A-1);
          line(brown,[u,v,...at(1,A+2)]);
          if(i&1)line(rust,[...at(-1,A-1),...at(-2,A+1)]);
          line(i>=10?honey:pale,[...at(1,A-3),...at(3,A-4),...at(4,A-6)]);
        }
        if(!bo&&((i>2&&i<12)||i===0))pores.push(at(3,-A*.29));
        else if(bo&&i>1&&i<11)dot(...at(1,A*.48),rust);
        const a=bo?(i<5?2:-2):i<5?3:i<9?-4:-6;
        if(i<10)line(white,[...at(0,a),...at(2,a+1)]);
        if(!bo&&i>1&&i<10)dot(...at(-2,a-3),white);
        if(!bo&&i>9){
          const scale=i===12?1:.56;
          for(let j=0;j<18;j++){
            const s=round((Math.sin(j*97.5)*7+3)*scale);
            const v=round(Math.cos(j*5+i)*6);
            dot(...at(s,v),gut[(j+seed)%3+2]);
          }
          line(cream,[...at(1,-8),...at(4,-7)]);
        }
      }
      for(const [u,v] of pores){
        oval(u,v,2,2,cream);oval(u,v,1.3,1.3,rust);dot(u,v,deep);
        dot(u-1,v-1,white);dot(u-1,v+1,ochre);
      }
      if(!bo){
        const foot=(x,y,s)=>{
          const joint=[x+2,y+7,x-3,y+13,x-3,y+17,x-1,y+18];
          line(deep,[x,y,...joint],2);
          line(ochre,[x,y,...joint.slice(0,6)],1);
          line(pale,[x-1,y,x+1,y+6]); line(honey,[x,y+9,x-4,y+12]);
          oval(x+1,y+7,2,2,rust);dot(x,y+6,cream);
          line(ink,[x-3,y+16,x-2+s,y+19,x+1+s,y+19]);
        };
        foot(61,34-lift,0);foot(52,32-lift,nibble);foot(44,34-lift,-nibble);
      }
      const X=(bo?36:29)+seed-1,Y=(bo?22:38)-lift;
      if(bo){
        for(let j=0;j<3;j++){
          const x=43+j*6,y=26+3*j-lift,leg=age===1?12:7;
          line(deep,[x,y,x-2,y+leg-1,x-4+nibble,y+leg],1);
          line(honey,[x,y+1,x-2,y+leg-1]);
          line(deep,[x+1,y-1,x+5,y-leg*.67,x+4+nibble,y-leg],1);
          line(ochre,[x+2,y-2,x+5,y-leg*.67]);
        }
        facet(X,Y,8,7,.84,.543,head);
        line(deep,[X-5,Y-2,X-10,Y-6,X-10-nibble,Y-10,X-7-nibble,Y-8],1);
        line(deep,[X-1,Y-5,X-6,Y-10,X-5,Y-13]);
        line(brown,[X-1,Y-5,X-6,Y-10]);
        line(ochre,[X-5,Y-1,X-11,Y-1,X-13,Y-3]);
        oval(X-3,Y-2,1,1,ink);dot(X-4,Y-3,cream);
        line(honey,[X-1,Y-5,X+3,Y-4]);
      }else{
        const rad=(he||sa?15:go?13:fl?15:rh?13:12)-(3-age)*.8;
        line(brown,[X-7,Y+2,X-16,Y+4,X-19,Y+1,X-21,Y+1],1);
        dot(X-21,Y,cream);
        facet(X,Y,rad,rad-1,.79,-.613,head);
        line(brown,[X+4,Y-rad+3,X-2,Y-4,X-4,Y+1,X-3,Y+9]);
        line(brown,[X-4,Y+1,X+6,Y+2,X+11,Y]);
        line(honey,[X-rad+3,Y-5,X-5,Y-rad+4,X-2,Y-rad+4],1);
        line(cream,[X-rad+3,Y-6,X-6,Y-rad+4]);dot(X-1,Y-rad+4,cream);
        line(ochre,[X+3,Y+3,X+5,Y+3,X+8,Y+2]);
        oval(X-7,Y+3,3,2,deep);oval(X-8,Y+2,1.5,1.5,ink);
        dot(X-9,Y+1,pale);
        shape(ink,[X-11,Y+4,X-14,Y+10,X-13,Y+14,X-9+nibble,Y+17,X-10+nibble,Y+12,X-6,Y+8]);
        shape(deep,[X-4,Y+7,X-3,Y+13,X-6-nibble,Y+18,X-1,Y+16,X+3,Y+10,X+2,Y+7],ink);
        line(brown,[X-11,Y+6,X-12,Y+11,X-11,Y+13]);
        line(rust,[X-2,Y+8,X-1,Y+11,X-2,Y+13]);
        line(deep,[X+4,Y+8,X+6,Y+14,X+4,Y+17]);
        dot(X+5,Y+14,honey);
      }
    }else{
      /* Folded pupal appendages are drawn after abdominal tergites. */
      if(ready)[ink,deep,brown,rust,ochre,honey,cream,pale,milk,white]=colors('1f1818 43201b 6c3020 8b4528 ae6332 c78342 e3aa5d f3cb84 f9e4aa fff3cf');
      const shell=ready?colors('582f24 80432a 985330 b67539 ca914c e5ad65 f6cd89'):
        colors('96532d b16b34 c58440 d99c54 eab873 f6d993 ffe6ad');
      const H=!male?28:he?44:go?32:sa?39:rh?42:fl?37:rb?34:27;
      const wide=je?-9:he?1:go?4:sa?-1:bo?-6:fl?2:rb?-1:0;
      const len=(male&&(rh||he)?5:0)+lift;
      const tail=93+len, start=H+19;
      const gloss=ready?(rb?colors('35241f 5e3f27 6e512c 78613a 968753 b2a969 d9c38a'):colors('341d18 5a2b21 713623 884527 9d562e b77743 d79854')):shell;
      for(let i=7;i>=0;i--){
        const y=round(start+(tail-start)*i/7);
        const a=(bo?15:20)+wide*.45-(i>2?(i-2)*(bo?1.35:2.2):0);
        facet(56,y,a,bo?7:8,1,0,shell);
        line(ochre,[54,y,56,y+1,58,y]);
        line(cream,[52,y+1,54,y+2,57,y+2]);
        if(i>2){dot(56-round(a*.67),y+1,deep);dot(56+round(a*.67),y+1,deep);}
      }
      for(const s of [-1,1]){
        const x=n=>56+n*s;
        const pts=arr=>arr.map((v,i)=>i%2?H+v:x(v));
        const flank=21+wide, base=tail-H;
        const shift=(male&&rh?-2:2);
        const down=round(base*(bo ? .68 : .76))+shift;
        /* wing sheaths */
        shape(ready?gloss[2]:ochre,pts([flank-5,4,flank,9,flank+2,18,flank+3,26,flank,down-4,flank-5,down+5,flank-10,down+7,flank-8,down-3,flank-9,17]),deep);
        line(ready?gloss[4]:honey,pts([flank,14,flank+1,22,flank-2,down-3,flank-6,down+4]),1);
        line(ready?gloss[5]:cream,pts([flank,16,flank,24,flank-3,down-2,flank-6,down+3]));
        line(ready?gloss[1]:rust,pts([flank-3,21,flank-5,down-3,flank-8,down+3]));
      }
      facet(56,H+13,20+wide,14,1,0,shell);
      facet(56,H+4,16+wide*.65,11,1,0,gloss);
      for(const s of [-1,1]){
        const x=n=>56+n*s;
        const pts=arr=>arr.map((v,i)=>i%2?H+v:x(v));
        const a=17+wide, knee=je?7:bo?9:14;
        const limb=(path,wid=3)=>{
          const v=pts(path);
          line(deep,v,wid);line(s===1?ochre:honey,v,wid-1);
          line(s===1?honey:pale,v.map((q,i)=>q-(i%2?1:0)));
          dot(v[2]-1,v[3]-1,milk);
        };
        const step=round((tail-H)*.14);
        for(let j=2;j>=0;j--){
          const y=14+step*j;
          const h=knee-j;
          limb([3,y+1,h,y-3,h+3,y-1,h-1,y+4,6,y+9],3);
          line(rust,pts([h-1,y+4,6,y+9,5,y+12]),1);
          line(cream,pts([h-2,y+4,5,y+9,4,y+11]));
          dot(x(h+2),H+y-3,cream);
        }
        /* Antennal grooves and eyes */
        limb([8+wide*.35,1,a,4,a+1,10,a-1,14],2);
        oval(x(11+wide*.55),H+3,3,4,deep);
        oval(x(11+wide*.55),H+2,2,3,ready?ink:brown);
        dot(x(11+wide*.55)-1,H+1,cream);
        line(honey,pts([8,1,7,4,3,6]));
        line(rust,pts([1,6,3,8,5,8]));
        /* Male fork, paired mandibles or short female jaws */
        if(male&&he){
          if(s<0){
            shape(ready?brown:honey,pts([0,4,7,0,7,-17,5,-29,0,-38,-2,-37,1,-26,1,-17,-2,-6]),deep);
            line(ready?honey:cream,pts([5,-3,5,-17,2,-30]));
          }else{
            shape(ready?brown:ochre,pts([0,3,8,-4,11,-17,9,-25,4,-30,6,-23,5,-18,0,-20,3,-13]),deep);
            line(ready?honey:cream,pts([5,-4,9,-16,7,-24]));
          }
        }else if(male&&go){
          shape(ready?brown:honey,pts([0,2,4,-9,11,-17,10,-21,6,-17,0,-12]),deep);
          line(cream,pts([1,-2,1,-9,9,-18]));
        }else if(male&&sa){
          shape(ready?brown:honey,pts([4,3,10,-4,14,-13,14,-21,9,-27,4,-31,10,-21,9,-15,5,-17,8,-10,4,-12]),deep);
          line(cream,pts([8,-5,12,-15,12,-19,9,-24]));
        }else if(male&&rh){
          shape(ready?brown:honey,pts([0,4,4,0,3,-13,4,-20,10,-24,12,-31,9,-33,7,-28,5,-28,4,-34,2,-33,1,-26,0,-23]),deep);
          line(ready?deep:ochre,pts([2,-1,2,-15,3,-21,8,-25,11,-30]));
          line(ready?honey:pale,pts([1,0,1,-18,3,-24,3,-31]));
          line(cream,pts([5,-25,9,-27,10,-31]));
        }else if(male&&(fl||rb)){
          const y=fl?25:19;
          const path=fl?[4,1,10,-2,15,-12,14,-18,10,-23,4,-25,2,-24,7,-20,8,-15,4,-15,6,-11,3,-6]:
            [4,2,10,-2,12,-10,10,-16,5,-19,3,-18,6,-12,3,-10,5,-7,2,-3];
          shape(ready?brown:ochre,pts(path),deep);
          line(ready?rust:honey,pts([6,-2,fl?11:8,-10,fl?11:8,4-y,5,1-y]),1);
          line(ready?honey:pale,pts([7,-4,fl?12:9,-11,fl?12:9,6-y,5,1-y]));
        }else if(rh){
          shape(ready?brown:ochre,pts([0,-3,1,-8,5,-9,7,-6,5,-3]),deep);
          line(cream,pts([1,-6,3,-7,5,-7]));
        }else{
          shape(ready?brown:ochre,pts([1,-3,3,-9,1,-14,6,-12,8,-8,7,-3,4,0]),deep);
          line(cream,pts([5,-3,6,-8,4,-11]));
        }
      }
      if(male&&rh){
        line(ready?rust:honey,[56,H+2,56,H-23]);line(ready?honey:pale,[55,H,55,H-15]);
      }
    }
    outline();c.putImageData(img,0,0);
    if(frames.size>=192)frames.delete(frames.keys().next().value);
    frames.set(key,tile);
  }
  ctx.save();ctx.imageSmoothingEnabled=false;
  const d=age===1?96:age===2?104:112;
  ctx.drawImage(tile,(112-d)/2,(112-d)/2,d,d);ctx.restore();
}
