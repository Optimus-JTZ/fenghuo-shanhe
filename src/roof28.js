import * as T from '../vendor/three.module.js'
const {min,max,abs,ceil}=Math
const projected=new T.Ray(),closest=new T.Vector3()
// A pitched leaf uses the same (x,z) cell address as a flat roof. Its
// planar coordinate y'=y+s*(z-centre) is used only inside the narrow phase.
// A broad phase alone would create false hits throughout the roof void.
export function pitch28(q,b){
  const s=q.slope28
  const flat=b.clone()
  flat.min.y=q.Y-q.H*.5;flat.max.y=q.Y+q.H*.5
  b.min.y=flat.min.y-s*((s>0?flat.max.z:flat.min.z)-q.Z)
  b.max.y=flat.max.y-s*((s>0?flat.min.z:flat.max.z)-q.Z)
  b.pitched28=true
  b.surfaceTrace=(ray,point)=>{
    projected.copy(ray)
    projected.origin.y+=s*(projected.origin.z-q.Z)
    projected.direction.y+=s*projected.direction.z
    if(!projected.intersectBox(flat,point))return false
    point.y-=s*(point.z-q.Z)
    return true
  }
}
function projectedDistance(q,b,at,out,best){
  const s=q.slope28
  const z=T.MathUtils.clamp(q.Z+(at.z-q.Z+(q.Y-at.y)*s)/(1+s*s),b.min.z,b.max.z)
  const y=q.Y-s*(z-q.Z)
  closest.set(T.MathUtils.clamp(at.x,b.min.x,b.max.x),T.MathUtils.clamp(at.y,y-.5*q.H,y+.5*q.H),z)
  const d=at.distanceToSquared(closest)
  if(d<best){out.copy(closest);return d}
  return best
}
export function roofPoint28(q,at,out){
  let best=Infinity
  if(q.grid){
    for(const b of q.fields19)if(!b.disabled)best=projectedDistance(q,b,at,out,best)
  }else best=projectedDistance(q,q.box,at,out,best)
  return out
}
export function roofShade28(faces,q,area,color){
  const low=area.min.z,high=area.max.z,count=ceil((high-low)*12)
  const step=(high-low)/count,s=q.slope28
  for(let j=0;j<count;j++){
    const a=low+j*step,b=a+step
    // Conservative endpoint coverage prevents a bright pinhole between
    // adjacent strips while still retaining the real upper air volume.
    faces.push([area.min.x,q.Y-((s>0?b:a)-q.Z)*s-q.H*.5,a,area.max.x,q.Y-((s>0?a:b)-q.Z)*s+q.H*.5,b,...color])
  }
}
