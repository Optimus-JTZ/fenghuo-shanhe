import {prefix21,unlink21} from './prefix21.js'
import * as T from '../vendor/three.module.js'

// An InstancedMesh normally has a single bound, even for hundreds of props
// on opposite sides of a building. Compact only opaque rigid geometry and
// keep each original matrix and instance colour. No LOD or distance cut.
export function viewPacks15(scene){
  const groups=[],edits=[],tested=new WeakSet()
  const frustum=new T.Frustum(),vp=new T.Matrix4(),local=new T.Matrix4(),m=new T.Matrix4()
  const box=new T.Box3(),center=new T.Vector3(),radius=new T.Vector3()
  const solar=new T.Frustum(),lightVP=new T.Matrix4(),localSun=new T.Matrix4()
  // Reject only rigid instances which are wholly outside a plane.
  // The light and viewer each get a complete set on shadow refresh frames.
  function intersects(planes,b,j){
    for(let k=0;k<6;k++){
      const plane=planes[k],n=plane.normal
      if(n.x*b[j]+n.y*b[j+1]+n.z*b[j+2]+plane.constant+
          Math.abs(n.x)*b[j+3]+Math.abs(n.y)*b[j+4]+Math.abs(n.z)*b[j+5]<0)return false
    }
    return true
  }
  const stats={tested:0,culled:0,triangles:0,shadowOnly:0}
  function register(root){
    root.traverse(o=>{
      if(!o.isInstancedMesh||tested.has(o)||!o.frustumCulled||o.count<15||o.morphTexture||
          o.material.transparent||o.material.isShaderMaterial||o.instanceMatrix.usage!==T.StaticDrawUsage)return
      const geom=o.geometry
      if(Object.values(geom.attributes).some(attr=>attr.isInstancedBufferAttribute))return
      const faces=(geom.index?.count||geom.attributes.position?.count||0)/3
      if(faces*o.count<4700)return
      tested.add(o)
      if(!geom.boundingSphere)geom.computeBoundingSphere()
      if(!o.boundingSphere)o.computeBoundingSphere()
      const attr=(n)=>new T.InstancedBufferAttribute(new Float32Array(n*o.count),n).setUsage(T.DynamicDrawUsage)
      const original=o.instanceMatrix,tint=o.instanceColor
      if(!geom.boundingBox)geom.computeBoundingBox()
      const bounds=new Float64Array(o.count*6)
      for(let i=0;i<o.count;i++){
        m.fromArray(original.array,16*i)
        box.copy(geom.boundingBox).applyMatrix4(m)
        box.getCenter(center);box.getSize(radius).multiplyScalar(.5).addScalar(.027)
        center.toArray(bounds,6*i);radius.toArray(bounds,6*i+3)
      }
      groups.push({root,o,faces,original,tint,bounds,size:o.count,mask:new Int32Array(o.count).fill(-1),
        tail:new Int32Array(o.count),
        version:original.version,paint:tint?.version,buffer:attr(16),colors:tint?attr(3):null})
    })
  }
  register(scene)
  function begin(camera,shadow,sun){
    stats.tested=stats.triangles=stats.culled=stats.shadowOnly=0
    vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    if(shadow&&sun){
      const light=sun.shadow.camera
      light.updateProjectionMatrix()
      sun.shadow.updateMatrices(sun)
      lightVP.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)
    }
    scan:for(const g of groups){
      const {o,original,tint,buffer,colors,bounds,mask,size}=g
      if(shadow&&o.castShadow&&!sun||o.count!==size||original!==o.instanceMatrix||o.instanceColor!==tint||
          original.version!==g.version||tint?.version!==g.paint)continue
      for(let node=o;node;node=node.parent)if(!node.visible)continue scan
      frustum.setFromProjectionMatrix(local.multiplyMatrices(vp,o.matrixWorld))
      const casts=shadow&&o.castShadow
      if(casts)solar.setFromProjectionMatrix(localSun.multiplyMatrices(lightVP,o.matrixWorld))
      if(!frustum.intersectsSphere(o.boundingSphere)&&!(casts&&solar.intersectsSphere(o.boundingSphere)))continue
      stats.tested+=size
      let n=0,changed=false,extra=0
      const split=casts&&(typeof __QA__==='undefined'||!__QA__||!scene.userData.restoreCasters21)
      const planes=frustum.planes
      for(let i=0;i<size;i++){
        const j=i*6
        if(!intersects(planes,bounds,j)){
          if(!casts||!intersects(solar.planes,bounds,j))continue
          if(split){g.tail[extra++]=i;continue}
        }
        if(mask[n]!==i){
          mask[n]=i;changed=true
          const a=buffer.array,b=original.array
          for(let k=0;k<16;k++)a[n*16+k]=b[i*16+k]
          if(colors)for(let k=0;k<3;k++)colors.array[n*3+k]=tint.array[i*3+k]
        }
        n++
      }
      const primary=n
      for(let j=0;j<extra;j++){
        const i=g.tail[j]
        if(mask[n]!==i){
          mask[n]=i;changed=true
          for(let k=0;k<16;k++)buffer.array[16*n+k]=original.array[16*i+k]
          if(colors)for(let k=0;k<3;k++)colors.array[3*n+k]=tint.array[3*i+k]
        }
        n++
      }
      // An updated slot beyond the current prefix must also be valid when
      // a later rotation expands it. Keep CPU and GPU buffers identical.
      if(changed){buffer.needsUpdate=true;if(colors)colors.needsUpdate=true}
      if(n===size&&!extra)continue
      if(casts)o.backing29=g
      if(extra){stats.shadowOnly+=extra*g.faces;prefix21(g,o,primary,camera)}
      stats.culled+=size-n;stats.triangles+=(size-n)*g.faces
      edits.push(g)
      if(!n)o.visible=false
      else{o.count=n;o.instanceMatrix=buffer;o.instanceColor=colors}
    }
  }
  function finish(){
    for(const g of edits){
      const {o,size,original,tint}=g
      unlink21(g,o)
      o.backing29=null
      o.visible=true;o.count=size;o.instanceMatrix=original;o.instanceColor=tint
    }
    edits.length=0
  }
  function remove(root){
    let count=0
    for(const g of groups){
      if(g.root!==root)groups[count++]=g
      else tested.delete(g.o)
    }
    groups.length=count
  }
  return {register,remove,begin,finish,stats}
}
