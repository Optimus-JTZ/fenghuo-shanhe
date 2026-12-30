import * as T from '../vendor/three.module.js'
// Reuse the exact directional depth pass for rigid opaque scenery. A
// material or geometry which can move without its transforms changing
// must never enter this list. The shader for the main view is unchanged.
const M=T.Matrix4
const nearActor=/^(ally-|enemy-|街区 · 分组远景装备)/
export function preservedSun25(renderer,world,sun){
 const lab=world.userData.depth25={hits:0,rebuilds:0,bypass:0,casters:0,staticCount:0,reused:0,total:0,enabled:true,canonical29:true,linked29:0,inserted29:0,growth29:0}
 const fixed=[],moving=[],prev=[],matrix=new M(),poses=new WeakMap(),delta=new Set()
 const mode=T.PCFSoftShadowMap
 let cache=null,snapshot=null,revision=0
 function version(attr){return attr?.isInterleavedBufferAttribute?attr.data.version:attr?.version}
 function stable(o){
    const a=o.geometry,b=o.material
    if(!o.isMesh||o.isSkinnedMesh||o.isBatchedMesh||o.isSprite||!a?.attributes?.position||
       o.morphTargetInfluences||o.morphTexture||o.customDepthMaterial||a.isInstancedBufferGeometry||
       Array.isArray(b)||!b.visible||b.transparent||b.isShaderMaterial||b.alphaTest>0||b.alphaHash||b.displacementMap||
       b.clippingPlanes?.length||b.wireframe||o.onBeforeShadow!==T.Object3D.prototype.onBeforeShadow||
       o.onAfterShadow!==T.Object3D.prototype.onAfterShadow)return false
    // While a camera prefix is in use, all casters inside the light
    // frustum are still present (including the shadow-only tail). Ordering
    // the same matrices for another eye does not change a depth projection.
    // A new slot, damage or a settled piece changes count or source.version.
    const own=lab.canonical29&&o.backing29
    const m=own?own.original:o.instanceMatrix
    if(m&&!own&&m.usage!==T.StaticDrawUsage)return false
    if(own)lab.linked29++
    const p=a.attributes.position
    const count=own?(own.g?own.g.size:own.size):m?o.count:0
    const v=version(p),i=version(a.index),mV=version(m)
    const matSide=b.shadowSide??b.side
    const draw=a.drawRange
    let f=poses.get(o)
    if(f&&f.stamp===revision-1&&f.geometry===a&&f.indices===a.index&&f.p===p&&f.m===m&&v===f.v&&i===f.i&&
      mV===f.mV&&f.count===count&&f.surface===b&&f.ver===b.version&&f.side===matSide&&f.drawN===draw.count&&
      f.drawS===draw.start&&f.matrix.equals(o.matrixWorld)){
      f.stamp=revision
      if(f.wait===0)return true
      return --f.wait===0
    }
    if(!f){f={matrix:new M()};poses.set(o,f)}
    // After a change, keep this particular item in the live set until
    // it settles. This prevents repeated invalidation by swinging doors.
    f.wait=f.stamp===undefined?1:16
    f.geometry=a;f.indices=a.index;f.p=p;f.m=m;f.v=v;f.i=i;f.mV=mV;f.count=count;f.stamp=revision
    f.surface=b;f.ver=b.version;f.side=matSide;f.drawN=draw.count;f.drawS=draw.start
    f.matrix.copy(o.matrixWorld)
    return false
 }
 function collect(o,camera,frustum,actor=false){
   if(!o.visible)return
   const nonstationary=actor||nearActor.test(o.name)
   if(o.castShadow&&o.layers.test(camera.layers)&&(o.isMesh||o.isLine||o.isPoints)&&
      (!o.frustumCulled||frustum.intersectsObject(o))){
      if(!nonstationary&&stable(o))fixed.push(o)
      else moving.push(o)
   }
   for(let i=0;i<o.children.length;i++)collect(o.children[i],camera,frustum,nonstationary)
 }
 // A single blit copies BOTH the packed depth (sampled by the PCF
 // shader) and the depth buffer (tested by live draws). No readback.
 function copy(from,to,w,h){
    const gl=renderer.getContext(),state=renderer.state
    const read=renderer.properties.get(from).__webglFramebuffer
    const write=renderer.properties.get(to).__webglFramebuffer
    if(!read||!write||Array.isArray(read)||Array.isArray(write)||read===write)return false
    state.bindFramebuffer(gl.READ_FRAMEBUFFER,read)
    gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST)
    state.bindFramebuffer(gl.READ_FRAMEBUFFER,write)
    return true
 }
 function invalidate(){
    prev.length=0;delta.clear();snapshot=null;revision+=2
    if(cache){cache.dispose();cache=null}
 }
 renderer.domElement.addEventListener?.('webglcontextlost',invalidate)
 return function stage(scene,camera,light,frustum,kind,submit){
    const sh=light.shadow,t=sh.map
    if(light!==sun||scene!==world||kind!==mode||!lab.enabled||t.samples||t.isWebGLCubeRenderTarget||
      !t.depthBuffer||t.depthTexture||t.stencilBuffer||t.textures.length!==1||renderer.localClippingEnabled){
      if(light===sun&&snapshot)invalidate()
      return false
    }
    const w=t.width,h=t.height
    const gl=renderer.getContext()
    if(gl.isContextLost())return false
    revision++;fixed.length=moving.length=0
    collect(scene,camera,frustum)
    lab.casters=moving.length+fixed.length;lab.staticCount=fixed.length
    lab.total+=lab.casters
    // The callback already received a cleared destination and the
    // correct view/projection. No per-light state is held by a mesh.
    if(fixed.length<20){
       prev.length=0;snapshot=null;lab.bypass++
       for(const node of fixed)submit(node)
       for(const node of moving)submit(node)
       return true
    }
    let dirty=snapshot!==t||!matrix.equals(sh.matrix)||fixed.length!==prev.length
    if(!dirty)for(let i=0;i<prev.length;i++)if(prev[i]!==fixed[i]){dirty=true;break}
    if(dirty){
       // Repeated movement cannot be in the previous fixed set; the
       // cooldown above moves it to the live queue for subsequent frames.
       if(!cache||snapshot!==t){
          cache?.dispose()
          cache=t.clone()
          cache.texture.name='平行光 · 不动投影'
       }
       // Growing the rigid set is monotone under the same light matrix:
       // replay the additions only, retaining the previous packed depth.
       // Any disappearance or pose revision forces a fresh full pass.
       let append=lab.canonical29&&snapshot===t&&prev.length>0&&fixed.length>prev.length&&matrix.equals(sh.matrix)
       if(append){
          delta.clear()
          for(const node of fixed)delta.add(node)
          for(const node of prev)if(!delta.delete(node)){append=false;break}
       }
       renderer.setRenderTarget(cache)
       if(append){
         for(const node of delta)submit(node)
         lab.growth29++;lab.inserted29+=delta.size
       }else{
         renderer.clear()
         for(const node of fixed)submit(node)
       }
       delta.clear()
       renderer.setRenderTarget(t)
       matrix.copy(sh.matrix);snapshot=t;prev.length=fixed.length
       for(let i=0;i<fixed.length;i++)prev[i]=fixed[i]
       lab.rebuilds++
    }else{lab.hits++;lab.reused+=fixed.length}
    if(!copy(cache,t,w,h)){
       for(const node of fixed)submit(node)
       invalidate();lab.bypass++
    }
    for(const node of moving)submit(node)
    return true
 }
}
