import * as T from '../vendor/three.module.js'
const {min,max,abs,PI,hypot}=Math
const V=T.Vector3
// A lost patch of facade immediately subtends solid angle at indoor
// surfaces. Carry that incident sky term until the higher-order transport
// worker has produced a new volume for this specific room.
export function skyDoors20(site){
  const regions=[]
  function open(q,point,area){
    const p=q.p
    if(!p||area<.028||q.kind!=='panel'&&q.kind!=='shutter20'&&q.kind!=='roof')return
    const roof=q.kind==='roof'
    const axis=q.axis||0,sign=q.kind==='shutter20'?1:q.side
    if(!sign&&!roof)return
    const dx=roof?0:(axis?p.c:p.s)*sign,dz=roof?0:(axis?-p.s:p.c)*sign
    const tag=p.index*4+q.level+1
    const next=new V(dx,roof?1:0,dz)
    for(let i=regions.length-1;i>=0;i--){
      const a=regions[i]
      if(!a.p.needsLight19&&!a.p.open19){regions.splice(i,1);continue}
      if(a.tag!==tag||a.normal.dot(next)<.999||a.at.distanceToSquared(point)>1.673)continue
      a.at.lerp(point,area/(area+a.area))
      a.area=min(a.area+area,14.73)
      return
    }
    if(regions.length>42)regions.shift()
    regions.push({p,tag,at:point.clone(),normal:next,area})
  }
  function clear(){regions.length=0}
  return {open,clear,regions}
}
export const skyUniforms20=`
  uniform vec4 wound20[4],woundAxis20[4];
  uniform int woundCount20;
`
export const skyShader20=`
  if(district19&&giWeight>.0001&&woundCount20>0){
    float fieldId20=giVis.g*255.;
    float skyExtra20=0.;
    for(int cut20=0;cut20<4;cut20++){
      if(cut20>=woundCount20)break;
      vec4 source20=wound20[cut20],n20=woundAxis20[cut20];
      if(abs(n20.w-fieldId20)>.51)continue;
      vec3 v20=source20.xyz-giPos;
      float r20=dot(v20,v20)+.0025;
      v20*=inversesqrt(r20);
      float cone20=source20.w/(source20.w+3.14159265*r20);
      float cosine20=max(0.,dot(n20.xyz,v20));
      skyExtra20+=cone20*cosine20*(.16+.84*max(dot(giN,v20),0.));
    }
    giE+=min(1.,skyExtra20)*(2.05+.648*giAxis.a)*mix(vec3(.74,.92,1.17),vec3(.082,.164,.269),fieldNight);
  }
`
const at=new V(),d=new V()
export function skylight20(){
  const points=Array.from({length:4},()=>new T.Vector4())
  const directions=Array.from({length:4},()=>new T.Vector4())
  const scores=new Float32Array(4)
  const count={value:0},table=[]
  function update(site,eye,offset){
    count.value=0
    if(!site?.doors20)return
    const list=site.doors20.regions
    if(!list.length)return
    at.copy(eye);at.y-=offset;table.length=0
    let n=0
    for(let j=list.length-1;j>=0;j--){
      const q=list[j]
      if(!q.p.needsLight19){list.splice(j,1);continue}
      const cost=q.area/(1.3+q.at.distanceToSquared(at))
      let k=n
      while(k>0&&scores[k-1]<cost)k--
      if(k>=4)continue
      for(let l=min(n,3);l>k;l--){table[l]=table[l-1];scores[l]=scores[l-1]}
      table[k]=q;scores[k]=cost
      n=min(n+1,4)
    }
    for(let k=0;k<n;k++){
      const q=table[k]
      points[k].set(q.at.x,q.at.y+offset,q.at.z,q.area)
      directions[k].set(q.normal.x,q.normal.y,q.normal.z,q.tag)
    }
    count.value=n
  }
  function hands(site,eye,offset,dark,out,dir){
    if(!count.value)return
    const p=site.locate(eye.x,eye.z,eye.y-offset)
    if(!p)return
    const tag=4*p.index+1+min(p.levels-1,max(0,Math.floor((eye.y-offset-(p.arcade20?.pad||0))/p.rise)))
    let light=0
    for(let i=0;i<count.value;i++){
      const w=points[i],axis=directions[i]
      if(axis.w!==tag)continue
      d.set(w.x-eye.x,w.y-eye.y,w.z-eye.z)
      const cone=w.w/(w.w+PI*(d.lengthSq()+.0025))
      const energy=cone*max(0,d.normalize().dot(axis))
      light+=energy;dir.addScaledVector(d,energy*76)
    }
    const f=min(light,1)*.846
    out.r+=f*(dark?.083:.74);out.g+=f*(dark?.16:.94);out.b+=f*(dark?.26:1.17)
  }
  return {params:{wound20:{value:points},woundAxis20:{value:directions},woundCount20:count},update,hands}
}
