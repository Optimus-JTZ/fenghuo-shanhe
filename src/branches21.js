import * as T from '../vendor/three.module.js'
const {min,max,abs,hypot,round}=Math
const V=T.Vector3,B=T.Box3,M=T.Matrix4,Q=T.Quaternion
const key=v=>[round(v.x*1000),round(v.y*1000),round(v.z*1000)].join('_')
const up=new V(0,1,0),from=new V(),to=new V(),mid=new V(),v=new V(),scale=new V(),q=new Q()
export function plant21(root,x,z,h,y=0){
  const site=root.userData.site19
  if(!site)return
  const plant={x,z,y,h,stems:[],tips:[]}
  ;(site.trees21??=[]).push(plant)
  root.userData.tree21=plant
}
function redirect(tree,node,plots){
  const b=node.box
  let offset=0
  for(let it=0;it<5;it++){
    let moved=false
    for(const p of plots){
      const x=p.x-p.hx-.092,X=p.x+p.hx+.092,z=p.z-p.hz-.092,Z=p.z+p.hz+.092
      if(b.min.y>=p.h+.16||b.max.y<0||b.max.x<=x||b.min.x>=X||b.max.z<=z||b.min.z>=Z)continue
      const roof=p.h+.171-b.min.y
      // Keep each crown on the same side of the house as its trunk.
      const a=tree.x<p.x?x-b.max.x:X-b.min.x,c=tree.z<p.z?z-b.max.z:Z-b.min.z
      if(roof<min(abs(a),abs(c))*1.136)v.set(0,roof,0)
      else if(abs(a)<abs(c))v.set(a,0,0)
      else v.set(0,0,c)
      if(v.lengthSq()<.00000001)continue
      node.shift.add(v);b.translate(v);offset+=v.length();moved=true
    }
    if(!moved)break
  }
  return offset
}
export function train21(site){
  if(!site.trees21)return
  const changed=new Set()
  const stats=site.grown21={crowns:0,limbs:0,trees:site.trees21.length,max:0}
  const b=new B()
  for(const tree of site.trees21){
    const knots=new Map()
    for(const tip of tree.tips){
      if(tip.tag.startsWith('root'))continue
      const name=key(v.setFromMatrixPosition(tip.matrix))
      let node=knots.get(name)
      if(!node){
        node={box:new B(),tips:[],shift:new V()}
        knots.set(name,node)
      }
      node.tips.push(tip)
      b.copy(tip.mesh.geometry.boundingBox).applyMatrix4(tip.matrix)
      node.box.union(b)
    }
    for(const node of knots.values()){
      if(!redirect(tree,node,site.plots))continue
      stats.max=max(stats.max,node.shift.length());stats.crowns++
      for(const rec of node.tips){
        v.setFromMatrixPosition(rec.matrix).add(node.shift)
        rec.matrix.setPosition(v)
        rec.mesh.setMatrixAt(rec.i,rec.matrix)
        changed.add(rec.mesh)
      }
    }
    for(const rec of tree.stems){
      const m=rec.matrix
      from.set(0,-.5,0).applyMatrix4(m);to.set(0,.5,0).applyMatrix4(m)
      const a=knots.get(key(from)),b=knots.get(key(to))
      if(!a?.shift.lengthSq()&&!b?.shift.lengthSq())continue
      if(a)from.add(a.shift)
      if(b)to.add(b.shift)
      scale.setFromMatrixScale(m)
      scale.y=v.subVectors(to,from).length()
      if(scale.y<.0001)continue
      mid.lerpVectors(from,to,.5)
      q.setFromUnitVectors(up,v.normalize())
      rec.mesh.setMatrixAt(rec.i,m.compose(mid,q,scale))
      changed.add(rec.mesh);stats.limbs++
    }
  }
  for(const m of changed){
    m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()
  }
  site.trees21.length=0
}
