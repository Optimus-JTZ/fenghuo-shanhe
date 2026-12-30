import {Vec3,Box} from '../vendor/cannon-es.js'

const {abs,sqrt}=Math
const x=new Vec3(1,0,0),y=new Vec3(0,1,0),z=new Vec3(0,0,1)
const a=[new Vec3(),new Vec3(),new Vec3()],b=[new Vec3(),new Vec3(),new Vec3()]
const delta=new Vec3(),cross=new Vec3()
let depth=Infinity
// Cannon's box edges appear twice with opposite orientation. +/-v define
// the same projection. The unique face axes and 9 pairwise crosses retain
// the complete 15-axis test. No radius inflation, proxy or contact budget.
function project(n,r,h,out){
  const distance=abs(delta.dot(n))
  const A=r.x*abs(a[0].dot(n))+r.y*abs(a[1].dot(n))+r.z*abs(a[2].dot(n))
  const B=h.x*abs(b[0].dot(n))+h.y*abs(b[1].dot(n))+h.z*abs(b[2].dot(n))
  const overlap=A+B-distance
  if(overlap<0)return false
  if(overlap<depth){
    depth=overlap
    out.copy(n)
  }
  return true
}
export function axis21(r,h,A,qa,B,qb,out){
  qa.vmult(x,a[0]);qa.vmult(y,a[1]);qa.vmult(z,a[2])
  qb.vmult(x,b[0]);qb.vmult(y,b[1]);qb.vmult(z,b[2])
  B.vsub(A,delta);depth=Infinity
  for(let i=2;i>=0;i--)if(!project(a[i],r,h,out))return false
  for(let i=2;i>=0;i--)if(!project(b[i],r,h,out))return false
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    a[i].cross(b[j],cross)
    if(cross.almostZero())continue
    cross.scale(1/sqrt(cross.lengthSquared()),cross)
    if(!project(cross,r,h,out))return false
  }
  if(delta.dot(out)>0)out.negate(out)
  return true
}
// The chips in the isolated masonry world have no non-box contacts.
// Reuse Cannon's mass, inertia and AABB calculations without constructing
// an unused general-purpose convex hull for every thrown timber.
export class MasonryBox21 extends Box{
  updateConvexPolyhedronRepresentation(){}
}
const pA=Array.from({length:12},()=>new Vec3()),pB=pA.map(()=>new Vec3())
const dir=new Vec3(),clipNormal=new Vec3(),local=new Vec3(),offset=new Vec3()
const order=[2,2,1,1,0,0],faceSign=[-1,1,-1,1,-1,1]
const vertices=[[3,2,1,0],[4,5,6,7],[5,4,0,1],[2,3,7,6],[0,4,7,3],[1,2,6,5]]
const xs=[-1,1,1,-1,-1,1,1,-1],ys=[-1,-1,1,1,-1,-1,1,1]
function facing(frame,axis,mult){
  let face=0,best=-Infinity
  for(let k=0;k<6;k++){
    const d=frame[order[k]].dot(axis)*mult*faceSign[k]
    if(d>best){best=d;face=k}
  }
  return face
}
function extent(h,i){return i===0?h.x:i===1?h.y:h.z}
function cut(first,next,n,normal,h){
  if(n<2)return 0
  let k=0,u=first[n-1],d=normal.dot(u)+h
  for(let j=0;j<n;j++){
    const v=first[j],e=normal.dot(v)+h
    if((d<0)!==(e<0))u.lerp(v,d/(d-e),next[k++])
    if(e<0)next[k++].copy(v)
    u=v;d=e
  }
  return k
}
// Clip the incident quadrilateral against the four sides of the witness
// face. Use the same contact normal, winding and reference points as the
// stock convex-vs-convex solver. No simplification of active contacts.
export function box21(si,sj,xi,xj,qi,qj,bi,bj,rsi,rsj,justTest){
  const ha=si.halfExtents,hb=sj.halfExtents
  if(!axis21(ha,hb,xi,qi,xj,qj,dir))return
  const f=facing(a,dir,-1),g=facing(b,dir,1)
  const incident=vertices[g]
  for(let j=0;j<4;j++){
    const index=incident[j]
    local.set(xs[index]*hb.x,ys[index]*hb.y,index>3?hb.z:-hb.z)
    qj.vmult(local,pA[j]);pA[j].vadd(xj,pA[j])
  }
  let n=4,input=pA,out=pB
  for(let j=0;j<6&&n;j++){
    if(order[j]===order[f])continue
    a[order[j]].scale(faceSign[j],clipNormal)
    n=cut(input,out,n,clipNormal,-extent(ha,order[j])-clipNormal.dot(xi))
    const tmp=out;out=input;input=tmp
  }
  a[order[f]].scale(faceSign[f],clipNormal)
  const d=-extent(ha,order[f])-clipNormal.dot(xi)
  let accepted=0
  for(let j=0;j<n;j++){
    const v=input[j],separation=clipNormal.dot(v)+d
    if(separation>1e-6)continue
    if(justTest)return true
    const contact=this.createContactEquation(bi,bj,si,sj,rsi,rsj)
    dir.negate(contact.ni)
    clipNormal.negate(offset);offset.scale(separation,offset)
    v.vadd(offset,contact.ri);contact.ri.vsub(xi,contact.ri)
    v.vsub(xj,contact.rj)
    contact.ri.vadd(xi,contact.ri);contact.ri.vsub(bi.position,contact.ri)
    contact.rj.vadd(xj,contact.rj);contact.rj.vsub(bj.position,contact.rj)
    this.result.push(contact);accepted++
    if(!this.enableFrictionReduction)this.createFrictionEquationsFromContact(contact,this.frictionResult)
  }
  if(accepted&&this.enableFrictionReduction)this.createFrictionFromAverage(accepted)
}
export function boxContacts21(world){
  world.narrowphase.boxBox=box21
  return world
}
