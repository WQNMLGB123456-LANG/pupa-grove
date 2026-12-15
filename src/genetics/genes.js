function chance(a,b,k){let p={};for(let x of a.genes[k])for(let y of b.genes[k]){let v=[x,y].sort().join('');p[v]=(p[v]||0)+25}return p}
function baby(a,b,mode=0,rng=Math.random){
 const rand=n=>Math.floor(rng()*n),pick=pool=>pool[rand(pool.length)];
 let genes={};for(const k of geneKeys)genes[k]=[pick(a.genes[k]),pick(b.genes[k])].sort().join('');
 genes.size=a.genes.size.map((x,i)=>Number(rng()<x/2)+Number(rng()<b.genes.size[i]/2));
 let branch=pick([a,b]);
 return pedigree13.inherit(habits12.inherit(make(a.sp,'egg',{sexed:false,genes,...drawTrait(a,b,mode,rng),line:branch.line,lineParent:branch.id,origin:'自育',jaw:clamp(Math.round((a.jaw+b.jaw)/2)+rand(5)-2,1,9),source:`${a.name} × ${b.name}`,gen:Math.max(a.gen,b.gen)+1,parents:[a.id,b.id],weight:.02,
   name:pick(nick)+pad(S.next),sex:pick(['M','F']),variant:rand(7),quirk:pick(characters)}),a,b),a,b,rng)
}
function compatible(a,b){return adult(a)&&adult(b)&&!a.burst8&&!b.burst8&&a.sp===b.sp&&a.sex!==b.sex&&!a.recover&&!b.recover&&a.energy>=45&&b.energy>=45}

