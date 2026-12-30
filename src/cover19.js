import * as T from '../vendor/three.module.js'
import {bags15} from './props.js'
const V=T.Vector3,M=T.Matrix4,Q=T.Quaternion
const {abs,min,max,hypot}=Math
const mat=new M(),at=new V(),scale=new V(),rot=new Q(),off=new M()
const zero=new M().makeScale(.00001,.00001,.00001).setPosition(0,-133,0)
const one=new V(1,1,1)
// The first generation of field maps grouped complete rows into a single
// collider. Recover the actual sacks from the original Blender instances.
// Exterior cover, projectiles and AI all use the new per-object footprints.
export function cover19(site){
  const {root,area}=site
  const stock=bags15.get(root),groups=[],obstacles=[]
  const base=area.solids.filter(b=>!b.part19&&!b.staticRail27&&!b.disabled&&!b.rayOnly)
  const changed=new Set()
  const section=(kind,b,mat,ink,health=1)=>{
    const p=b.getCenter(new V()),v=b.getSize(new V())
    const q={id:site.parts.length,p:null,bear:null,kind,box:b,level:0,X:p.x,Y:p.y,Z:p.z,W:v.x,H:v.y,D:v.z,
      weight:v.x*v.y*v.z,material:mat,color:ink,health:1,strength:health,broken:false,records:[],world:true}
    b.part19=q;site.parts.push(q);obstacles.push(q)
    return q
  }
  for(const b of base){
    b.getCenter(at);b.getSize(scale)
    const {x,y,z}=at
    if(abs(x)>23||z< -33||z>15||y>3.6||b.min.y<-.39||b.max.y<.17)continue
    const long=max(scale.x,scale.z),short=min(scale.x,scale.z)
    if(b.strike==='sandbag'&&stock){
      const members=stock.bags.filter(a=>!a.claim19&&b.distanceToPoint(at.setFromMatrixPosition(a.matrix))<.194)
      if(!members.length)continue
      const row=[]
      b.disabled=true
      for(const bag of members){
        const F=bag.matrix
        bag.claim19=true
        F.decompose(at,rot,scale)
        const side=abs(F.elements[0])<abs(F.elements[2])
        const dims=new V((side?.482:.865)*scale.x,scale.y*.215,side?.867:.492)
        const box=new T.Box3().setFromCenterAndSize(at.clone(),dims)
        box.strike='sandbag'
        area.boxes.push(box);area.solids.push(box)
        const q=section('sack',box,'sandbag',0xb49c78,.67)
        const pivot=new M().makeTranslation(-at.x,-at.y,-at.z).multiply(F)
        q.bag=bag;q.tint=bag.tint.clone();q.original=F.clone()
        q.external=item=>{
          if(item){
            off.compose(item.pos,item.rot,one)
            F.multiplyMatrices(off,pivot);bag.detached15=false
          }else{F.copy(q.original);bag.detached15=q.broken}
          bag.x=F.elements[12];bag.z=F.elements[14];stock.dirty()
        }
        q.stack=row;row.push(q)
      }
      groups.push(row)
      continue
    }
    if(long>.38&&long<5.1&&scale.y>.166&&scale.y<2.95){
      if(!b.movable22&&hypot(x-4,z-9)<1.03)continue
      const wood=['timber','wagon','board','door'].includes(b.strike),metal=['steel','metal','drum','shutter'].includes(b.strike)
      if(metal&&long>2.2)continue
      if(!wood&&!metal&&short>1.06&&long>2.19)continue
      const type=b.movable22?'furniture':wood?'crate':metal?'iron':'revetment'
      if(short<.08&&scale.y>1.93)continue
      const q=section(type,b,wood?'oak':metal?'steel':'brick',wood?0x9b714e:metal?0x524b41:0xab8d73,wood?.72:metal?1.34:1.09)
      q.assets=[];q.center=new V(x,y,z)
    }
  }
  const props=obstacles.filter(q=>q.assets)
  const seen=new Set()
  // Only static batches in the district coordinate frame are eligible.
  // Never capture animated actors, water, moored boats or backdrop meshes.
  for(const node of root.children){
    if(!node.isInstancedMesh||!node.userData.rigidBatch19||node.material.transparent)continue
    if(!node.geometry.boundingBox)node.geometry.computeBoundingBox()
    const bounds=node.geometry.boundingBox
    const dim=bounds.getSize(new V())
    const size=new V()
    for(let i=0;i<node.count;i++){
      node.getMatrixAt(i,mat);at.setFromMatrixPosition(mat)
      const registered=node.userData.owners22?.[i]
      if(registered){
        const owner=registered.part19
        if(owner?.assets){owner.assets.push({mesh:node,i,matrix:mat.clone()});seen.add(node)}
        continue
      }
      if(at.y<.032||at.y>3.15||abs(at.x)>23.9||at.z< -33.24||at.z>15.65)continue
      let near=null,score=1e6
      for(const o of props){
        if(o.box.movable22)continue
        if(abs(o.X-at.x)>o.W*.5+.15||abs(o.Z-at.z)>o.D*.5+.15||
           abs(o.Y-at.y)>o.H*.5+.141)continue
        const v=o.center.distanceToSquared(at)
        if(v<score){near=o;score=v}
      }
      if(!near)continue
      mat.decompose(at,rot,scale);size.copy(dim).multiply(scale)
      if(max(size.x,size.z)>max(near.W,near.D)+.48||size.y>near.H+.57||
        max(size.x,size.z,size.y)<.041)continue
      const doc={mesh:node,i,matrix:mat.clone()}
      near.assets.push(doc);seen.add(node)
    }
  }
  for(const prop of props){
    if(!prop.assets.length){
      prop.box.part19=null;prop.immune=true;continue
    }
    const basis=new M().makeTranslation(-prop.X,-prop.Y,-prop.Z)
    prop.external=item=>{
      if(item)off.compose(item.pos,item.rot,one).multiply(basis)
      for(const r of prop.assets){
        const mesh=r.mesh
        mesh.setMatrixAt(r.i,item?mat.multiplyMatrices(off,r.matrix):prop.broken?zero:r.matrix)
        changed.add(mesh)
      }
    }
  }
  function flush(){
    if(!changed.size)return
    for(const m of changed){m.instanceMatrix.needsUpdate=true;m.frustumCulled=false}
    changed.clear()
  }
  function restore(){
    for(const q of obstacles){
      if(q.tint)q.bag.tint.copy(q.tint)
      if(q.external)q.external(null)
    }
    flush()
  }
  return {groups,obstacles,flush,restore,seen}
}
