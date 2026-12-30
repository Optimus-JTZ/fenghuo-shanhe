import * as T from '../vendor/three.module.js'

// Batch only rigid distant pieces. Pose calculation, head geometry, joint
// capsules, facial morphs and weapon events still belong to each actor.
export function distantRanks(scene,indirect){
  const batches=new Map(),actors=[],hidden=[],sphere=new T.Sphere(new T.Vector3(),1.75)
  const frustum=new T.Frustum(),vp=new T.Matrix4()
  const cluster=new T.Group()
  cluster.name='街区 · 分组远景装备'
  scene.add(cluster)
  function register(root){
    if(!root.name.startsWith('enemy'))return
    const nodes=[]
    root.traverse(o=>{
      if(!o.isMesh||!['fore','left','upper','thigh','shin','boot','palmL','palmR','helmet','stock','gun'].includes(o.name))return
      if(o.geometry.morphAttributes?.position?.length)return
      nodes.push([o,o.geometry])
    })
    actors.push({root,nodes})
  }
  function render(camera){
    for(const mesh of hidden)mesh.layers.enable(0)
    hidden.length=0
    for(const o of batches.values()){o.count=0;o.visible=false}
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const {root,nodes} of actors){
      if(!root.visible||root.position.distanceToSquared(camera.position)<210)continue
      sphere.center.copy(root.position);sphere.center.y+=.82
      const visible=frustum.intersectsSphere(sphere)
      if(visible)root.updateMatrixWorld(true)
      for(const [piece,geo] of nodes){
        if(!piece.visible||!piece.parent.visible||piece.geometry!==geo)continue
        piece.layers.disable(0);hidden.push(piece)
        if(!visible)continue
        let o=batches.get(geo)
        if(!o){
          const mat=piece.material
          // Uniform colours are transferred to individual instances. Use
          // a ratio to retain the original material's shader/program key.
          o=new T.InstancedMesh(geo,mat,80)
          o.count=0;o.frustumCulled=false
          o.castShadow=piece.castShadow;o.receiveShadow=true
          o.instanceMatrix.setUsage(T.DynamicDrawUsage)
          o.userData.ratio=new T.Color(1/Math.max(.001,mat.color.r),1/Math.max(.001,mat.color.g),1/Math.max(.001,mat.color.b))
          o.userData.tint=new T.Color()
          batches.set(geo,o);cluster.add(o);indirect.bind(o)
        }
        if(o.count>=80){piece.layers.enable(0);continue}
        o.visible=true;o.setMatrixAt(o.count,piece.matrixWorld)
        o.setColorAt(o.count++,o.userData.tint.copy(piece.material.color).multiply(o.userData.ratio))
      }
    }
    for(const o of batches.values())if(o.count){
      o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true
    }
  }
  return {register,render}
}
