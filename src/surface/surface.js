// Pigment stays in map. The second packed texture uses R for relief, G for
// roughness and B for continuous changes in the outer cuticle. All three
// channels are attached to the same animal and filtered at the same mip level.
const surface18=(()=>{
 const {PI,sin,cos,abs,min,max}=Math;
 // Relative strength of axial fluting, microrelief, angle-dependent colour
 // and reflected light from the nap. These are visual estimates for the game.
 const profiles={
  rhino:   [.64,.77,0,0],    herc:    [.54,.69,0,0],
  granti:  [.27,.83,0,0],    elephant:[.13,.61,0,.97],
  atlas:   [.43,.55,.34,0],  trident: [.57,.73,0,0],
  goliath: [.71,.97,0,.32],  fork:    [.42,.64,.34,0],
  rain:    [.39,.58,.93,0],  flat:    [.47,.92,0,0],
  saw:     [.55,.89,0,0],    giraffe: [.63,.82,0,0],
  elk:     [.58,.86,0,0],    metal:   [.33,.67,.64,0],
  miyama:  [.16,.83,0,.86],  gold:    [.28,.61,.52,0],
  bomb:    [.89,.66,.27,0],  jewel:   [.84,.71,.96,0],
  rose:    [.63,.92,.83,0],  sun:     [.18,.66,0,.45],
  bright:  [.07,.24,.12,0],  lady:    [.04,.43,0,0],
  tiger:   [.45,.91,.68,0],  rosalia: [.08,.72,0,.82],
  diver:   [.15,.46,0,0],    frog:    [.54,.74,.81,0]
 };

 // Low-frequency field plus much finer, longitudinal changes in polish.
 // Draw into the unused blue channel without reading a canvas back from the GPU.
 function coat(ctx,wing,span,flutes,rnd){
  const width=wing?288:192,height=wing?288:108;
  const tile=document.createElement('canvas');tile.width=width;tile.height=height;
  const painter=tile.getContext('2d'),pixels=painter.createImageData(width,height);
  const noise=new Float32Array(4096);
  for(let i=0;i<noise.length;i++)noise[i]=rnd()*2-1;
  function field(x,y){
   const ix=x|0,iy=y|0,k=ix+137*iy;
   let t=x-ix,s=y-iy;
   t=t*t*(3-2*t);s=s*s*(3-2*s);
   const a=noise[k&4095],b=noise[(k+1)&4095],c=noise[(k+137)&4095],d=noise[(k+138)&4095];
   return (a+(b-a)*t)*(1-s)+(c+(d-c)*t)*s
  }
  let n=0;
  for(let j=0;j<height;j++){
   const v=(j+.5)/height,curve=.047*sin(4*v)-.072*max(0,v-.53);
   for(let i=0;i<width;i++,n+=4){
    const q=(i+.5)/width,u=wing?(q*2)%1:q;
    const pool=field(q*7,v*(wing?6:2.3));
    const basin=field(q*24,11+v*(wing?21:9));
    const lane=wing?u-curve*(.52+u)+.007*basin:u;
    const veins=field(27+lane*92,v*(wing?12:28));
    const groove=wing?cos(2*PI*lane*8.26+.52*pool):0;
    // The lip of each elytron and the edge of the pronotum are duller.
    const side=wing?min(1,u*22,(1-u)*5):min(1,u*8,(1-u)*8);
    const roll=min(side,1,v*9,(1-v)*12);
    const film=.51+roll*(.173*pool+.139*basin+.105*veins+.132*flutes*groove)+.05*(rnd()*2-1)-.19*(1-roll);
    pixels.data[n+2]=255*film;pixels.data[n+3]=255
   }
  }
  painter.putImageData(pixels,0,0);
  ctx.save();ctx.globalCompositeOperation='lighter';
  ctx.drawImage(tile,0,0,span,50);ctx.restore()
 }

 // Derivatives from the packed texel measure the actual local slope. Bounding
 // the screen footprint reduces sparkle in the distant habitat and in combat.
 function shade(shader,response){
  shader.uniforms.surface18={value:response};
  shader.fragmentShader='uniform vec4 surface18;\n'+shader.fragmentShader
   .replace('#include <normal_fragment_maps>',`
    #if defined(USE_ROUGHNESSMAP) && defined(USE_BUMPMAP)
     float wax18=texelRoughness.b-.5;
     float hole18=max(.0,.54-texelRoughness.r);
     float dry18=surface18.y;
     float relief18=texelRoughness.r*bumpScale*.094+wax18*.00228;
     vec2 slope18=vec2(dFdx(relief18),dFdy(relief18));
     vec2 size18=vec2(length(dFdx(vViewPosition)),length(dFdy(vViewPosition)));
     slope18*=dry18/max(size18,vec2(.00156));
     normal=perturbNormalArb(-vViewPosition,normal,clamp(slope18,vec2(-.165),vec2(.165)),faceDirection);
     roughnessFactor=clamp(roughnessFactor+dry18*(.115*hole18-.38*wax18),.135,.96);
     diffuseColor.rgb*=1.+dry18*(.24*wax18-.47*hole18);
     metalnessFactor=clamp(metalnessFactor+wax18*.14,0.,.92);
    #else
     #include <normal_fragment_maps>
    #endif`)
   .replace('#include <opaque_fragment>',`
    #if defined(USE_ROUGHNESSMAP) && defined(USE_BUMPMAP)
     float facing18=saturate(dot(normal,normalize(vViewPosition)));
     float grazing18=1.-facing18;
     if(surface18.x>.0){
      // Approximate interference using optical path lengths at three
      // wavelengths. Dyes and pale markings remain visible underneath.
      float path18=(surface18.w+173.*wax18)*sqrt(1.-.46*(1.-facing18*facing18));
      vec3 bands18=cos(path18*vec3(.01004,.01157,.01361));
      outgoingLight*=1.+surface18.x*(.28+.18*grazing18)*bands18;
     }
     if(surface18.z>.0){
      // The nap scatters some of the incident light at grazing angles.
      float fleece18=surface18.z*grazing18*grazing18*(1.+wax18);
      outgoingLight+=fleece18*(totalDiffuse*.49+totalSpecular*.15);
     }
    #endif
    #include <opaque_fragment>`)
 }
 // Give directional underfur a filtered footprint beneath the individually
 // modelled guard hairs. At small sizes these strokes merge into the nap.
 function undercoat(ctx,wing,span,density,rnd){
  ctx.save();ctx.lineCap='round';
  for(let row=0;row<7;row++){
   ctx.strokeStyle=['#2c170b','#4f301e','#6e431f','#c09d69','#eed296','#f0c679','#fae7ab'][row];
   ctx.globalAlpha=(.19-.008*row)*density;
   ctx.lineWidth=.032+.046*rnd();
   ctx.beginPath();
   for(let i=0;i<(wing?816:365);i++){
    const x=span*rnd(),y=50*rnd(),tip=wing?(x%20)*.023:(x-10)*.047;
    const l=.23+.85*rnd();
    ctx.moveTo(x,y);ctx.lineTo(x+(tip+.21*(rnd()-.5))*l,y+(wing?l:3.42*l))
   }
   ctx.stroke()
  }
  ctx.restore()
 }
 function finishHair(mat,sp){
  if(sp==='elephant'||sp==='miyama'){
   const f=sp==='miyama'?.346:.502;
   mat.color.setRGB(f,f*.82,f*.68);
   mat.roughness=.84;mat.metalness=.018
  }
  return mat
 }
 // The inner membrane should remain visible at the articulation but never
 // break the highlight on a tapered plate. Narrow it locally under the
 // collar, wing root and hind flank, keeping its ventral attachment fixed.
 const taper={
  rhino:[.105], herc:[.18], atlas:[.15], trident:[.18], granti:[.211],
  goliath:[.21,0,.16], fork:[.23,0,.19], rose:[.1,0,.086,.232],
  jewel:[0,0,.16], rain:[0,.162], metal:[.079,.072,0,.653,-.35], giraffe:[.07,.05,0,.653,-.35],
  bomb:[0,.102], rosalia:[0,.062]
 };
 function lining(sp,z,cosine){
  const shape=taper[sp];if(!shape||cosine<=-.42)return 1;
  const [chest,root=0,tip=0,flankZ=.653,chestZ=-.599]=shape;
  const a=(z-chestZ)/.151,b=(z+.126)/.168,c=(z-flankZ)/.266;
  const inset=chest*Math.exp(-a*a)+root*Math.exp(-b*b)+tip*Math.exp(-c*c);
  return 1-inset*min(1,(cosine+.42)*3)
 }
 function finish({T,mat,sp,b,part,wing,h,life,c,r,span,withSeed,rnd}){
  const [flutes,relief,film,nap]=profiles[sp]||profiles.flat;
  const factor=wing?1:part==='head'?.62:.86;
  const structural='UBIZ'.includes(h)?max(.59,film):h==='N'?film:film*.32;
  const fresh=1-.77*life.fresh;
  const variation=(b.variant??3)-3;
  const response=new T.Vector4(structural*fresh,relief*factor,nap,1316+variation*16);
  withSeed(wing?1681:part==='thorax'?1682:1683,()=>coat(r,wing,span,flutes,rnd));
  if(sp==='elephant'||sp==='miyama'){
   withSeed(wing?801:part==='thorax'?802:803,()=>undercoat(c,wing,span,nap*factor,rnd))
  }
  mat.onBeforeCompile=program=>shade(program,response);
  mat.customProgramCacheKey=()=> 'surface18'
 }
 return {finish,finishHair,lining}
})();
