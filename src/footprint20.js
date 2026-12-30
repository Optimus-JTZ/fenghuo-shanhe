import {Box3,Vector3} from '../vendor/three.module.js'
const {abs,min,max,floor}=Math
const V=Vector3
// Rasterise once when a large trim/sheet/joist reaches its final pose.
// Clip every triangle at shin and shoulder height before reducing it
// into narrow strips. Empty space under leaning debris stays walkable.
const A=Array.from({length:14},()=>new V()),B=Array.from({length:14},()=>new V())
function clip(a,b,count,axis,sign,limit){
  let n=0
  for(let i=0;i<count;i++){
    const v=a[i],u=a[i?i-1:count-1]
    const p=sign*(v[axis]-limit),q=sign*(u[axis]-limit)
    if((p<0)!==(q<0))b[n++].copy(u).lerp(v,q/(q-p))
    if(p>=0)b[n++].copy(v)
  }
  return n
}
const C=Array.from({length:14},()=>new V()),D=Array.from({length:14},()=>new V())
export function footprint20(u){
  if(u.cells20)return u.cells20
  const out=[]
  const floorY=.196,top=1.832,h=.231
  if(u.bounds.max.y<=floorY||u.bounds.min.y>=top)return u.cells20=out
  for(const f of u.spans){
    if(f.thin)continue
    const geo=f.geo,idx=geo.index.array,p=geo.attributes.position.array
    const n=f.start+f.n
    let bits=null
    for(let i=f.start;i<n;i+=3){
      const a=A[0].fromArray(p,idx[i]*3),b=A[1].fromArray(p,idx[i+1]*3),c=A[2].fromArray(p,idx[i+2]*3)
      if(max(a.y,b.y,c.y)<=floorY||min(a.y,b.y,c.y)>=top)continue
      const m=clip(B,A,clip(A,B,3,'y',1,floorY),'y',-1,top)
      if(m<3)continue
      let lo=Infinity,hi=-Infinity
      for(let j=0;j<m;j++){lo=min(lo,A[j].z);hi=max(hi,A[j].z)}
      bits??=new Map()
      for(let k=floor(lo/h);k<=floor(hi/h);k++){
        const count=clip(C,D,clip(A,C,m,'z',1,k*h),'z',-1,(k+1)*h)
        if(!count)continue
        let q=bits.get(k)
        if(!q){q=new Box3();bits.set(k,q)}
        for(let j=0;j<count;j++)q.expandByPoint(D[j])
      }
    }
    if(!bits)continue
    let prev=null
    const keys=[...bits.keys()].sort((a,b)=>a-b)
    for(const k of keys){
      const b=bits.get(k)
      if(b.max.z-b.min.z<.012)b.expandByScalar(.007)
      if(b.max.x-b.min.x<.012)b.expandByScalar(.007)
      if(b.max.y<floorY+.002)continue
      // Merge only contiguous collinear slices of one actual timber.
      if(prev&&abs(b.min.z-prev.max.z)<.011&&abs(b.min.x-prev.min.x)<.027&&
          abs(b.max.x-prev.max.x)<.027&&abs(b.max.y-prev.max.y)<.026){
        prev.union(b)
      }else {out.push(b);prev=b}
    }
  }
  return u.cells20=out
}
