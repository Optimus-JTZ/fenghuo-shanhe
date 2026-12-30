import * as T from '../vendor/three.module.js'

// Reflect the real view across the market puddles. The water plane becomes
// the near clip plane, so the camera below the street can't see the road's back.
export function reflection(renderer,scene,view,exterior,options,waterLevel,packed){
  const puddles=scene.getObjectByName('浅积水')
  const state=puddles?.userData.reflection
  if(!state)return ()=>{}
  const mirror=new T.PerspectiveCamera()
  const target=new T.WebGLRenderTarget(1,1,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true})
  target.texture.name='Puddle reflection'
  const worldPlane=new T.Plane(new T.Vector3(0,1,0),-waterLevel-.009)
  const clip=new T.Plane(),equation=new T.Vector4(),corner=new T.Vector4(),dir=new T.Vector3()
  const bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
  const cameraP=new T.Vector3(),cameraR=new T.Quaternion()
  const hidden=[]
  let clock=-1,oldFov=0
  return (time,lift=0,shadowUpdate=false)=>{
    const level=waterLevel+lift
    worldPlane.constant=-level-.009
    view.getWorldDirection(dir)
    state.strength.value=0
    if(options.quality==='low'||view.position.z>12||dir.z>.1||dir.y>.44)return
    const high=options.quality==='high'||options.quality==='path'
    // The reflection is projected in world space. Reuse it while a
    // camera turns; disocclusions and large translations break the cache.
    if(!high&&time>clock&&time-clock<(shadowUpdate?.134:.101)&&view.position.distanceToSquared(cameraP)<.17&&cameraR.angleTo(view.quaternion)<.149&&Math.abs(oldFov-view.fov)<3.4){
      state.strength.value=1;return
    }
    const width=Math.min(high?1536:880,Math.round(renderer.domElement.width*(high?.62:.46)))
    const height=Math.round(width/view.aspect)
    const dirty=width!==target.width||height!==target.height
    if(dirty)target.setSize(width,height)
    if(!dirty&&time>clock&&time-clock<1/(high?48:25)&&view.position.distanceToSquared(cameraP)<.002&&cameraR.angleTo(view.quaternion)<.012&&Math.abs(oldFov-view.fov)<.65){
      state.strength.value=1
      return
    }
    cameraP.copy(view.position);cameraR.copy(view.quaternion);oldFov=view.fov;clock=time
    mirror.position.copy(cameraP)
    mirror.position.y=2*level-cameraP.y
    mirror.up.set(0,1,0).applyQuaternion(view.quaternion);mirror.up.y*=-1
    dir.y*=-1;mirror.lookAt(dir.add(mirror.position))
    mirror.updateMatrixWorld()
    mirror.projectionMatrix.copy(view.projectionMatrix)
    clip.copy(worldPlane).applyMatrix4(mirror.matrixWorldInverse)
    equation.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant)
    const e=mirror.projectionMatrix.elements
    corner.set((Math.sign(equation.x)+e[8])/e[0],(Math.sign(equation.y)+e[9])/e[5],-1,(1+e[10])/e[14])
    equation.multiplyScalar(2/equation.dot(corner))
    e[2]=equation.x;e[6]=equation.y;e[10]=equation.z+1;e[14]=equation.w
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    state.matrix.value.copy(bias).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse)
    const shadows=renderer.shadowMap.needsUpdate
    renderer.shadowMap.needsUpdate=false
    // Omit the warehouse above the eye point and all unrelated indoor props.
    for(const o of scene.children){
      if(!o.visible||o.isLight||o===exterior||o===scene.userData.sky||o.isSprite||o.isPoints||o.position.y<0)continue
      if(o.isMesh||o.isGroup||o.isLine){o.visible=false;hidden.push(o)}
    }
    puddles.visible=false
    const compact=packed&&(!__QA__||!scene.userData.restoreMirrors21)
    const rooms=compact?scene.userData.arcades20?.portals19:null
    try{
      if(compact)packed.begin(mirror,false,null)
      rooms?.begin(mirror,false,null,exterior.position.y)
      renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,mirror)
      state.texture.value=target.texture;state.strength.value=1
    }finally{
      rooms?.finish()
      if(compact)packed.finish()
      renderer.setRenderTarget(null)
      for(const o of hidden)o.visible=true
      hidden.length=0;puddles.visible=true
      renderer.shadowMap.needsUpdate=shadows
    }
  }
}
