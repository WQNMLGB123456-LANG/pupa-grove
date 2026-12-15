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
 function coat(ctx,wing,span,flutes,rnd,life){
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
    const lane=wing?u-curve*(.52+u)+.007*basin:u+.009*pool;
    const veins=field(27+lane*92,v*(wing?12:28));
    const groove=wing?cos(2*PI*lane*8.26+.52*pool):0;
    // The lip of each elytron and the edge of the pronotum are duller.
    const side=wing?min(1,u*22,(1-u)*5):min(1,u*8,(1-u)*8);
    const roll=min(side,1,v*9,(1-v)*12);
    const worn=life.wear*(.31+.33*pool+.32*basin+.29*(1-roll)+.12*veins);
    const film=.51+roll*(.167*pool+.115*basin+.151*veins+.118*flutes*groove)
     +.062*(rnd()*2-1)-.19*(1-roll)-worn*.39;
    pixels.data[n+2]=255*film;pixels.data[n+3]=255
   }
  }
  painter.putImageData(pixels,0,0);
  ctx.save();ctx.globalCompositeOperation='lighter';
  ctx.drawImage(tile,0,0,span,50);ctx.restore()
 }

 // Derivatives from the packed texel measure the actual local slope. Bounding
 // the screen footprint reduces sparkle in the distant habitat and in combat.
 function shade(shader,response,age){
  shader.uniforms.surface18={value:response};
  shader.uniforms.patina19={value:age};
  shader.fragmentShader='uniform vec4 surface18;\nuniform vec3 patina19;\n'+shader.fragmentShader
   .replace('#include <normal_fragment_maps>',`
    #if defined(USE_ROUGHNESSMAP) && defined(USE_BUMPMAP)
     float wax18=texelRoughness.b-.5;
     float hole18=max(.0,.54-texelRoughness.r);
     float dry18=surface18.y;
     float relief18=texelRoughness.r*bumpScale*.206+wax18*.00195;
     vec2 slope18=vec2(dFdx(relief18),dFdy(relief18));
     vec2 size18=vec2(length(dFdx(vViewPosition)),length(dFdy(vViewPosition)));
     slope18*=dry18/max(size18,vec2(.00156));
     normal=perturbNormalArb(-vViewPosition,normal,clamp(slope18,vec2(-.165),vec2(.165)),faceDirection);
     // The cuticle sets from warm translucent amber to its full colour.
     // Late wear is strongest on exposed high spots and around each lip.
     float spent19=smoothstep(.02,.33,-wax18)*patina19.y;
     roughnessFactor=clamp(roughnessFactor+dry18*(.251*hole18-.356*wax18)+.092*spent19,.155,.96);
     diffuseColor.rgb*=1.+dry18*(.19*wax18-.52*hole18);
     float luma19=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(luma19)*vec3(1.14,.992,.84),.35*patina19.z+.28*spent19);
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
      float fleece18=surface18.z*grazing18*grazing18*(1.+wax18)*(1.-spent19*.73);
      outgoingLight+=fleece18*(totalDiffuse*.49+totalSpecular*.15);
     }
     // Two-scale gloss. A soft grazing rim remains even where the pigmented
     // layer beneath the clear cuticle scatters the reflection.
     float lip19=grazing18*grazing18;
     float top19=(1.-.59*spent19)*(1.-.84*surface18.z)*(.66+wax18);
     outgoingLight+=top19*(totalSpecular*.14+lip19*lip19*(totalDiffuse*.47+vec3(.033,.041,.052)));
     outgoingLight+=patina19.x*lip19*vec3(.075,.038,.012);
    #endif
    #include <opaque_fragment>`)
 }
 // Give directional underfur a filtered footprint beneath the individually
 // modelled guard hairs. At small sizes these strokes merge into the nap.
 function undercoat(ctx,wing,span,density,rnd,life){
  ctx.save();ctx.lineCap='round';
  const bias=life.seed%193*.032;
  for(let row=0;row<7;row++){
   ctx.strokeStyle=['#2c170b','#4f301e','#6e431f','#c09d69','#eed296','#f0c679','#fae7ab'][row];
   ctx.globalAlpha=(.19-.008*row)*density;
   ctx.lineWidth=.032+.046*rnd();
   ctx.beginPath();
   for(let i=0;i<(wing?816:365);i++){
    const x=span*rnd(),y=50*rnd(),tip=wing?(x%20)*.023:(x-10)*.047;
    const swirl=.56*sin(x*.64+y*.54+bias)+.44*cos(y*.97-x*.39);
    const l=(.23+.85*rnd())*(1-.41*life.wear),fuzz=rnd()-.5;
    if(fuzz+.5<life.wear*(.34+.52*swirl))continue;
    ctx.moveTo(x,y);ctx.lineTo(x+(tip+.38*swirl+.29*fuzz)*l,y+(wing?l:3.42*l))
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
  const response=new T.Vector4(structural*fresh*(1-.38*life.old),relief*factor,nap,1316+variation*16);
  withSeed(wing?1681:part==='thorax'?1682:1683,()=>coat(r,wing,span,flutes,rnd,life));
  if(sp==='elephant'||sp==='miyama'){
   withSeed(wing?801:part==='thorax'?802:803,()=>undercoat(c,wing,span,nap*factor,rnd,life))
  }
  if(life.fresh>0){
   // Darken the margins before the centre. Keep the visible inherited
   // markings and species pattern underneath the newly emerged colour.
   const cream=sp==='rain'||sp==='lady'||sp==='granti';
   const m=c.createLinearGradient(0,0,0,50);
   m.addColorStop(0,cream?'#b78d54':'#965629');
   m.addColorStop(.34,cream?'#f5e7b8':'#e9be7d');
   m.addColorStop(.84,cream?'#f9eac5':'#f4d3a4');
   m.addColorStop(1,cream?'#d7b575':'#b1783c');
   c.save();c.fillStyle=m;c.globalAlpha=(wing?.79:part==='thorax'?.46:.32)*life.fresh;
   c.fillRect(0,0,span,50);c.restore()
  }
  if(life.old>0||life.scars>0){
   c.save();
   c.fillStyle='#80583d';c.globalAlpha=life.old*(wing?.127:.095);
   c.fillRect(0,0,span,50);c.restore()
  }
  const age=new T.Vector3(life.fresh,life.wear,life.old);
  mat.onBeforeCompile=program=>shade(program,response,age);
  mat.customProgramCacheKey=()=> 'surface19'
 }
 return {finish,finishHair,lining}
})();
