// Continuous forked horns. Sweep a varying-radius field along each branch,
// blend the roots and extract a single indexed surface with surface nets.
const horn15=(()=>{
 const {max,min,sqrt,ceil,floor}=Math;
 function solid(T,lines,root,name,step,{wear=0,fresh=0,seed=0,d:variant=0}={}){
  const pad=.059;
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(q=>-q);
  for(const line of lines)for(const a of line)for(let i=0;i<3;i++){
   lo[i]=min(lo[i],a[i]-a[3]-pad);hi[i]=max(hi[i],a[i]+a[3]+pad)
  }
  const size=hi.map((v,i)=>ceil((v-lo[i])/step)+1),[W,H,D]=size,S=W*H;
  const data=new Float32Array(S*D).fill(1),temp=new Float32Array(S*D);
  for(const line of lines){
   temp.fill(1);
   for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],margin=max(a[3],b[3])+pad;
    const low=lo.map((v,i)=>max(0,floor((min(a[i],b[i])-v-margin)/step)));
    const high=lo.map((v,i)=>min(size[i]-1,ceil((max(a[i],b[i])-v+margin)/step)));
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],dr=b[3]-a[3];
    const sq=dx*dx+dy*dy+dz*dz,inv=1/max(1e-9,sq-dr*dr);
    for(let k=low[2];k<=high[2];k++)for(let j=low[1];j<=high[1];j++){
     const y=lo[1]+j*step-a[1],z=lo[2]+k*step-a[2],r=y*y+z*z,d=y*dy+z*dz+a[3]*dr;
     let q=k*S+j*W+low[0];
     for(let l=low[0];l<=high[0];l++,q++){
      const x=lo[0]+l*step-a[0],u=min(1,max(0,(x*dx+d)*inv)),s=a[3]+u*dr;
      temp[q]=min(temp[q],x*x+r-2*u*(d+x*dx-a[3]*dr)+sq*u*u-s*s)
     }
    }
   }
   for(let i=0;i<data.length;i++){
    const a=temp[i],b=data[i],h=max(0,.00265-Math.abs(a-b));
    data[i]=min(a,b)-h*h/.0106
   }
  }
  const off=[0,1,W,W+1,S,S+1,S+W,S+W+1],steps=[1,W,S];
  const p=[],idx=[],vid=new Int32Array(data.length);
  for(let k=0;k<D-1;k++)for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){
   const n=i+j*W+k*S;
   let mask=0;
   for(let a=0;a<8;a++)if(data[n+off[a]]<0)mask|=1<<a;
   if(!mask||mask===255)continue;
   let x=0,y=0,z=0,count=0;
   for(let a=0;a<7;a++)for(let dir=0;dir<3;dir++){
    const axis=1<<dir;
    if(a&axis)continue;
    const b=a|axis;
    if(!(((mask>>a)^(mask>>b))&1))continue;
    const u=data[n+off[a]],t=u/(u-data[n+off[b]]);
    x+=(a&1)+(dir===0?t:0);y+=((a>>1)&1)+(dir===1?t:0);z+=(a>>2)+(dir===2?t:0);count++
   }
   vid[n]=p.length/3;
   p.push(lo[0]+(i+x/count)*step,lo[1]+(j+y/count)*step,lo[2]+(k+z/count)*step);
   for(let axis=0;axis<3;axis++){
    if(!((mask^(mask>>(1<<axis)))&1))continue;
    const h=steps[(axis+1)%3],v=steps[(axis+2)%3],a=vid[n],b=vid[n-h],c=vid[n-v-h],d=vid[n-v];
    if(mask&1)idx.push(a,b,c,c,d,a);else idx.push(a,d,c,c,b,a)
   }
  }
  // Relax the grid samples before computing the shared vertex normals.
  const sum=new Float32Array(p.length),weights=new Uint8Array(p.length/3);
  for(let n=0;n<4;n++){
   sum.fill(0);weights.fill(0);
   for(let i=0;i<idx.length;i++){
    const a=idx[i],b=idx[i%3===2?i-2:i+1];
    weights[a]++;
    for(let j=0;j<3;j++)sum[3*a+j]+=p[3*b+j]
   }
   for(let i=0;i<p.length;i++)if(weights[i/3|0])p[i]+=.57*(sum[i]/weights[i/3|0]-p[i])
  }
  // Trypoxylus has a rounded triangular shaft. Calculate the section in a
  // plane normal to its centreline and fade the lobes into the bifurcation.
  // A deformation of the indexed surface preserves the fused branch roots.
  const shaft=lines[0],fork=name==='cephalic.fork',colors=[];
  const tangents=shaft.map((q,i)=>{
   const a=shaft[max(0,i-1)],b=shaft[min(shaft.length-1,i+1)];
   const dy=b[1]-a[1],dz=b[2]-a[2],k=Math.hypot(dy,dz);
   return [-dz/k,dy/k]
  });
  const wine=new T.Color(0x1d1413),umber=new T.Color(0x45291f),buff=new T.Color(0x92613d);
  const smooth=(x,a,b)=>{const u=max(0,min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
  for(let i=0;i<p.length;i+=3){
   const x=p[i],y=p[i+1],z=p[i+2];
   let best=Infinity,ny=0,nz=0,h=0,along=0;
   for(let j=1;j<shaft.length;j++){
    const a=shaft[j-1],b=shaft[j],dy=b[1]-a[1],dz=b[2]-a[2],yy=y-a[1],zz=z-a[2];
    const k=max(0,min(1,(dy*yy+dz*zz)/max(1e-12,dy*dy+dz*dz)));
    const oy=yy-dy*k,oz=zz-dz*k,dist=oy*oy+oz*oz;
    if(dist>=best)continue;
    best=dist;along=(j-1+k)/(shaft.length-1);
    ny=(1-k)*tangents[j-1][0]+k*tangents[j][0];
    nz=(1-k)*tangents[j-1][1]+k*tangents[j][1];
    h=oy*ny+oz*nz
   }
   const c=h/Math.hypot(h,x,1e-6),cos3=c*(4*c*c-3);
   const fade=smooth(along,.084,.31)*(1-smooth(along,.59,.806));
   const flare=1-smooth(along,.12,.34);
   const lobe=fade*(fork?.124:.092)*cos3+flare*(fork?.049:.148);
   p[i]+=x*(lobe+.097*fade);
   const d=h*(lobe-.08*fade);
   p[i+1]+=ny*d;p[i+2]+=nz*d;
   // Fit the silhouette after unifying the branches. Deforming the
   // shared surface keeps all four tips connected at every gene value.
   const bell=(x,a,d)=>Math.exp(-(((x-a)/d)**2));
   if(fork){
    const u=.87+(-p[i+2]+.66-.87)/(1+.104*variant);
    p[i]*=1+.27*smooth(u,1.484,1.724);
    p[i+1]+=(1+.061*variant)*(.125*bell(u,1.56,.287)-.061*bell(u,1.927,.112))
   }else p[i+1]+=.051*bell(-p[i+2],.813,.135)-.037*bell(-p[i+2],1.031,.08);
   const high=smooth(along,.646,1);
   // Fine lengthwise striae break up the specular stripe on the shaft.
   const comb=Math.cos(27*Math.atan2(h,x)+1.65*Math.sin(along*6.2));
   const glow=fade*(.4+.6*cos3)*.121*comb;
   // Polish follows the outside of each tine. Keep the closed branch
   // topology intact at low jaw grades and soften only the extreme ends.
   const tip=fork?.87+(-z+.66-.87)/(1+.104*variant):-z;
   const burnish=smooth(tip,fork?1.724:.901,fork?1.886:1.026);
   const polish=wear*burnish*(.26+.085*Math.sin(18*x+21*y+(seed%47))+.022*comb);
   p[i+2]+=burnish*burnish*wear*(fork?.0046:.0027);
   const shade=wine.clone().lerp(umber,.153*(1+cos3)*fade+.192*high+.218*flare)
    .lerp(buff,.063*high*wear+.24*fresh+polish);
   colors.push(shade.r*(1+glow),shade.g*(1+glow),shade.b*(1+glow))
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
  // Suppress voxel-scale banding under glancing light. Keep the silhouette
  // and the topology of the four prongs unchanged.
  const normals=g.attributes.normal.array;
  for(let pass=0;pass<3;pass++){
   sum.fill(0);
   for(let i=0;i<idx.length;i++){
    const a=idx[i],b=idx[i%3===2?i-2:i+1];
    for(let j=0;j<3;j++)sum[3*a+j]+=normals[3*b+j]
   }
   for(let i=0;i<normals.length;i++){
    const n=weights[i/3|0];
    if(n)normals[i]=.4*normals[i]+.6*sum[i]/n
   }
   g.normalizeNormals()
  }
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,metalness:.165,roughness:.312+.082*wear}));
  m.name=name;m.receiveShadow=m.castShadow=true;root.add(m)
 }
 return {solid}
})();
