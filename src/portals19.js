import {instanceRange32} from './instanceRange32.js'
import {prefix21,unlink21} from './prefix21.js'
import * as T from '../vendor/three.module.js'
const {min,max,abs}=Math
const V=T.Vector3,M=T.Matrix4
// Exact half-space rejection for rectangular rooms. A convex object's
// intersection with a plane is enclosed by the perspective projection
// of its eight box corners as long as every corner is behind the plane.
// If it can be seen through ANY entry face or window, retain it.
function hidden19(p,b,e){
  if(!p||p.open19||!p.apertures?.length||p.addition28&&e.y>p.h-2.03)return false
  const i=b.min,j=b.max
  if(i.x<=p.x-p.hx||j.x>=p.x+p.hx||i.z<=p.z-p.hz||j.z>=p.z+p.hz||i.y<=0||j.y>=(p.solidHeight29??p.h))return false
  const dx=e.x-p.x,dz=e.z-p.z
  if(abs(dx)<=p.hx+.05&&abs(dz)<=p.hz+.05)return false
  // Top and bottom faces are solid. If the eye looks across a corner we
  // must test both visible wall planes. Don't assume a left/right order.
  for(let axis=0;axis<2;axis++){
    const delta=axis?dz:dx,radius=axis?p.hz:p.hx
    if(abs(delta)<radius)continue
    const side=delta>0?1:-1
    const eye=axis?e.z:e.x,other=axis?e.x:e.z,plane=(axis?p.z:p.x)+side*radius
    const a=axis?i.z:i.x,c=axis?j.z:j.x
    if(abs(c-eye)<.003||abs(a-eye)<.003)return false
    const t0=(plane-eye)/(a-eye),t1=(plane-eye)/(c-eye)
    const u0=(axis?i.x:i.z)-other,u1=(axis?j.x:j.z)-other
    const left=other+min(t0*u0,t1*u0),right=other+max(t0*u1,t1*u1)
    const bottom=e.y+min(t0*(i.y-e.y),t1*(i.y-e.y)),top=e.y+max(t0*(j.y-e.y),t1*(j.y-e.y))
    // Keep a guard band for displaced normals, near clipping and the
    // horizontal window reveal. None of these guards depend on distance.
    if(abs(eye-plane)<.15)return false
    for(let k=0;k<p.apertures.length;k++){
      const hole=p.apertures[k]
      if((axis?hole.dz:hole.dx)!==side||hole.high<bottom-.03||hole.low>top+.03)continue
      const lo=(axis?hole.x:hole.z)-hole.width*.5-.034
      if(right>=lo&&left<=lo+hole.width+.068)return false
    }
  }
  return true
}
export function portals19(site){
  const entries=[],active=[]
  const vp=new M(),view=new T.Frustum(),light=new T.Frustum()
  const temp=new M()
  const stats={recast27:0,drawn:0,candidates:0,shadow:0,culled:0,triangles:0}
  for(const g of site.fabric.groups.values()){
    if(g.mat.transparent||g.geo.type==='PlaneGeometry')continue
    const mesh=g.mesh
    const tris=(mesh.geometry.index?.count||mesh.geometry.attributes.position.count)/3
    if(tris<116&&tris*g.items.length<1400)continue
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
    const local=mesh.geometry.boundingBox.clone()
    const attribute=n=>new T.InstancedBufferAttribute(new Float32Array(g.items.length*n),n).setUsage(T.DynamicDrawUsage)
    const poses=g.items.map(()=>new T.Box3())
    // A later visit can expose more instances than the opening layout.
    // Slot revisions and the light-only list share the mesh capacity.
    const capacity=g.items.length
    const revision=new Float64Array(capacity).fill(-1),sent=new Float64Array(capacity).fill(-1)
    // Keep a stable reference to the complete, versioned source while
    // the renderer presents different camera-visible prefixes.
    mesh.backing29={g,original:mesh.instanceMatrix}
    entries.push({g,local,poses,revision,sent,source:mesh.instanceMatrix,tint:mesh.instanceColor,table:new Int32Array(capacity).fill(-1),
      tail:new Int32Array(capacity),out:attribute(16),colors:attribute(3),stamp:-1,seen:-1,tris})
  }
  const relative=new V(),frame=new M()
  function begin(camera,cast,sun,lift=0,split=true){
    stats.drawn=stats.candidates=stats.culled=stats.shadow=stats.triangles=stats.recast27=0
    relative.copy(camera.position);relative.y-=lift;frame.makeTranslation(0,lift,0)
    view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(frame))
    if(cast)light.setFromProjectionMatrix(vp.multiplyMatrices(sun.shadow.camera.projectionMatrix,sun.shadow.camera.matrixWorldInverse).multiply(frame))
    for(const entry of entries){
      const {g,poses,source,tint,table,out,colors,local,tris,revision,sent}=entry
      const mesh=g.mesh
      if(!g.size||!mesh.visible)continue
      const update=source.version!==entry.stamp||tint.version!==entry.seen
      entry.stamp=source.version;entry.seen=tint.version
      const old=!!(typeof __QA__!=='undefined'&&__QA__&&site.forced27)
      if(update&&old)table.fill(-1)
      const shadow=cast&&mesh.castShadow
      let count=0,lo=g.size,hi=0,extra=0
      stats.candidates+=g.size
      for(let i=0;i<g.size;i++){
        const b=poses[i]
        // A record owns every pose and colour write including swaps with
        // the tail. The generation follows the record, not the slot.
        const generation=g.items[i].pose27
        if(update&&(old||generation!==revision[i])){
          revision[i]=generation;stats.recast27++
          temp.fromArray(source.array,i*16)
          b.copy(local).applyMatrix4(temp).expandByScalar(.018)
        }
        const part=g.items[i].part19
        const occluded=!view.intersectsBox(b)||(part&&!part.broken&&hidden19(part.p,b,relative))
        if(occluded){
          if(!shadow||!light.intersectsBox(b))continue
          stats.shadow++
          if(split){entry.tail[extra++]=i;continue}
        }
        if(old&&update||table[count]!==i||sent[count]!==g.items[i].pose27){
          sent[count]=g.items[i].pose27
          table[count]=i
          lo=min(count,lo);hi=count+1
          for(let k=0;k<16;k++)out.array[count*16+k]=source.array[i*16+k]
          for(let k=0;k<3;k++)colors.array[count*3+k]=tint.array[i*3+k]
        }
        count++
      }
      stats.drawn+=count
      const primary=count
      for(let j=0;j<extra;j++){
        const i=entry.tail[j]
        if(old&&update||table[count]!==i||sent[count]!==g.items[i].pose27){
          sent[count]=g.items[i].pose27
          table[count]=i;lo=min(count,lo);hi=count+1
          for(let k=0;k<16;k++)out.array[count*16+k]=source.array[i*16+k]
          for(let k=0;k<3;k++)colors.array[count*3+k]=tint.array[i*3+k]
        }
        count++
      }
      // Upload all retained prefix data on a source revision. It may
      // have changed even if the current pass accepts the complete set.
      if(hi>lo){
        instanceRange32(out,lo,hi);instanceRange32(colors,lo,hi)
        // Keep the inactive tail valid when the frustum grows. A queued
        // update may be skipped by WebGL if the mesh was entirely hidden.
      }
      if(count===g.size&&!extra)continue
      if(extra)prefix21(entry,mesh,primary,camera)
      active.push(entry);stats.culled+=g.size-count;stats.triangles+=tris*(g.size-count)
      if(!count)mesh.visible=false
      else{
        mesh.count=count;mesh.instanceMatrix=out;mesh.instanceColor=colors
      }
    }
  }
  function finish(){
    for(const entry of active){
      const {g,source,tint}=entry
      const mesh=g.mesh
      unlink21(entry,mesh)
      mesh.count=g.size;mesh.visible=g.size>0;mesh.instanceMatrix=source;mesh.instanceColor=tint
    }
    active.length=0
  }
  return {begin,finish,stats,entries}
}
export {hidden19}
