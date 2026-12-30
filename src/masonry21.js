import * as T from '../vendor/three.module.js'

const V=T.Vector3
const {min,max,abs,ceil}=Math
const cube=new T.BoxGeometry()
const reference=cube.attributes.position
const frame=[new V(),new V(),new V()],origin=new V(),point=new V()
const brick=new Set(['westRear','eastRear','westRuin','eastRuin','south','trade','print','loft','crane','hook','gate'])

// The original art is already a merged vertex buffer. Recover each
// rectangular member's local frame from its six oriented faces before
// subdividing. Preserve the face-specific UVs, original normal and tint.
// Never partition a decorative cylinder, a cable or a glass decal here.
function frameOf(f){
  const p=f.geo.attributes.position,off=f.first
  origin.setScalar(0)
  for(const v of frame)v.setScalar(0)
  for(let j=0;j<24;j++){
    point.fromBufferAttribute(p,off+j)
    origin.add(point)
    for(let k=0;k<3;k++)frame[k].addScaledVector(point,2*reference.getComponent(j,k))
  }
  origin.multiplyScalar(1/24)
  for(const v of frame)v.multiplyScalar(1/12)
  const sizes=frame.map(v=>v.length())
  const [A,B,C]=[...sizes].sort((a,b)=>a-b)
  const joist=A>=.084&&B>=.135&&B<.85&&C>=3.72
  if(!joist&&(A<.075||C<2.27||B<.85)||A>1.45||C>17.1)return null
  for(let k=0;k<3;k++)if(abs(frame[k].dot(frame[(k+1)%3]))>.002)return null
  const ref=point.fromBufferAttribute(p,off).sub(origin)
  for(let k=0;k<3;k++)ref.addScaledVector(frame[k],-reference.getComponent(0,k))
  if(ref.lengthSq()>.0002)return null
  const span=joist?1.883:B>2.2?1.473:1.691
  return sizes.map(d=>min(10,ceil(d/span)))
}
function writeGeometry(bucket){
  const {geo:g,add,idx}=bucket
  for(const [key,list] of Object.entries(add)){
    const a=g.attributes[key],old=a.array,target=new Float32Array(old.length+list.length)
    target.set(old);target.set(list,old.length)
    g.setAttribute(key,new T.BufferAttribute(target,a.itemSize))
  }
  const prev=g.index.array
  const data=g.attributes.position.count>=65535?new Uint32Array(prev.length+idx.length):new Uint16Array(prev.length+idx.length)
  data.set(prev);data.set(idx,prev.length)
  g.setIndex(new T.BufferAttribute(data,1))
  g.boundingBox=g.boundingSphere=null
}
function splitMember(record,parts,bin,create){
  const {s,u,f}=record,g=f.geo
  const {position,normal,color,uv}=g.attributes
  const first=f.first
  const cuts=parts.map((count,k)=>{
    const t=[-.5]
    for(let i=1;i<count;i++)t.push((i+.157*Math.sin(i*32+u.key*38.88+k*81.72))/count-.5)
    t.push(.5)
    return t
  })
  const startUV=[],spanUV=[]
  for(let j=0;j<6;j++){
    const i=first+j*4
    startUV.push([uv.getX(i),uv.getY(i+2)])
    spanUV.push([uv.getX(i+1)-uv.getX(i),uv.getY(i)-uv.getY(i+2)])
  }
  const v=new V(),tint=new V()
  for(let i=0;i<parts[0];i++)for(let j=0;j<parts[1];j++)for(let k=0;k<parts[2];k++){
    const steps=[i,j,k]
    const start=g.index.count+bin.idx.length
    const offset=position.count+bin.add.position.length/3
    const box=new T.Box3()
    for(let m=0;m<24;m++){
      for(let a=0;a<3;a++)v.setComponent(a,cuts[a][steps[a]+Number(reference.getComponent(m,a)>0)])
      point.copy(origin)
      for(let a=0;a<3;a++)point.addScaledVector(frame[a],v.getComponent(a))
      box.expandByPoint(point)
      bin.add.position.push(point.x,point.y,point.z)
      const n=m+first
      bin.add.normal.push(normal.getX(n),normal.getY(n),normal.getZ(n))
      const face=m>>2
      const uu=[.5-v.z,.5+v.z,.5+v.x,.5+v.x,.5+v.x,.5-v.x][face]
      const vv=[.5+v.y,.5+v.y,.5-v.z,.5+v.z,.5+v.y,.5+v.y][face]
      bin.add.uv.push(startUV[face][0]+uu*spanUV[face][0],startUV[face][1]+vv*spanUV[face][1])
      const external=abs(v.getComponent(face>>1))>.49999
      tint.setScalar(0)
      for(let d=0;d<4;d++){
        const a=d%2?uu:1-uu,b=d>1?1-vv:vv,src=first+face*4+d
        tint.x+=color.getX(src)*a*b;tint.y+=color.getY(src)*a*b;tint.z+=color.getZ(src)*a*b
      }
      if(!external)tint.multiplyScalar(.516+.102*Math.sin(i*371+j*17+k*.791))
      bin.add.color.push(tint.x,tint.y,tint.z)
    }
    for(const m of cube.index.array)bin.idx.push(offset+m)
    create(u,s,{parentFace21:f,geo:g,box,first:offset,start,count:24,n:36,mat:f.mat,thin:false,zone:s.key})
  }
  // Only the old shell's triangles are disabled. Its place in the
  // original save address table is retained below.
  g.index.array.fill(0,f.start,f.start+f.n)
}
export function subdivide21(plots,cells){
  const bins=new Map(),legacy=cells.length
  let split=0
  function create(parent,s,fragment){
    const key=cells.length
    const u={key,s,spans:[fragment],box:fragment.box.clone(),p:new V(),size:new V(),q:new T.Quaternion(),
      spin:new V(),vel:new V(),state:0,wait:0,age:0,impact:0,phase:(key*2.39996323)%6.2831853,
      pivot:new V(),bounds:new T.Box3(),pins:[],masonry21:true}
    cells.push(u);s.units.push(u)
    ;(parent.inherit21??=[]).push(u)
  }
  for(const s of plots){
    if(!brick.has(s.key))continue
    const units=[...s.units]
    for(const u of units){
      if(!u.spans.length)continue
      for(let n=u.spans.length-1;n>=0;n--){
        const f=u.spans[n],g=f.geo
        if(!g?.attributes?.color||!g.attributes.uv||f.thin||f.mat.transparent||f.count!==24||f.n!==36)continue
        const parts=frameOf(f)
        if(!parts)continue
        if(!bins.has(g))bins.set(g,{geo:g,add:{position:[],color:[],normal:[],uv:[]},idx:[]})
        if(!u.oldCenter21)u.oldCenter21=u.box.getCenter(new V())
        splitMember({s,u,f},parts,bins.get(g),create)
        u.spans.splice(n,1);split++
      }
      if(!u.inherit21)continue
      u.box.makeEmpty()
      for(const f of u.spans)u.box.union(f.box)
      if(!u.spans.length){u.virtual20=true;s.units.splice(s.units.indexOf(u),1)}
    }
  }
  for(const b of bins.values())writeGeometry(b)
  return {legacy,split,added:cells.length-legacy}
}
