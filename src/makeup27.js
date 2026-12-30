import * as T from '../vendor/three.module.js'
// These draws prime only real vertex buffers and the morph texture. The
// renderer never swaps the native colour, velocity, shadow or light targets.
export function portraitCall27(g,create,foes,companies){
  const pool=new Map(foes.map(a=>[a.id,a]))
  const diagram=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,6)
  camera.position.z=2
  const surface=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false})
  const target=new T.WebGLRenderTarget(4,4,{depthBuffer:false})
  const ready=new WeakSet(),history=new Map()
  const renderer=g.renderer
  const stats=g.scene.userData.portraitLog27={loads:0,pending:0,pages:0,prepared:0,released:0,draws:0}
  let stamp=0
  const prepared=new Set()
  function enemy(id){
    let a=pool.get(id)
    if(!a){a=create('enemy',id);a.live=false;a.root.visible=false;pool.set(id,a)}
    return a
  }
  function line(id,chapters){
    const list=companies.prepare27(id).slice()
    for(const chapter of chapters)for(const task of chapter.steps)if(task.kind==='fight'){
      for(let i=0;i<task.count;i++)list.push(enemy(task.base+i+6))
    }
    return list
  }
  function stage(actor,year,upload){
    if(actor.live&&actor.root.visible)return false
    actor.setYear16?.(year,false)
    const geometry=actor.close27?.()
    if(!geometry)return false
    for(const g of geometry){
      if(!g||!g.isBufferGeometry||ready.has(g)||upload.has(g))continue
      upload.add(g)
    }
    stats.prepared++
    return true
  }
  function flush(active){
    if(!active.size)return
    const prior=renderer.getRenderTarget()
    try{
      for(const g of active){
        const obj=new T.Mesh(g,surface)
        obj.frustumCulled=false;obj.matrixAutoUpdate=false
        diagram.add(obj)
      }
      renderer.setRenderTarget(target)
      renderer.render(diagram,camera)
      for(const g of active)ready.add(g)
      stats.pages+=active.size;stats.draws++
    }finally{
      diagram.clear()
      renderer.setRenderTarget(prior)
      active.clear()
    }
  }
  function release(active){
    // Keep a bounded near-fit cache. An active or original warehouse
    // fighter never loses a deformation buffer under his current pose.
    for(const [a] of history){
      if(history.size<=64)break
      if(active.has(a)||a.live||a.root.visible||a.id<21||a.side==='ally')continue
      if(a.evict27?.()){
        history.delete(a);stats.released++
      }
    }
  }
  function plan(id,spec,chapter){
    if(!g.scene.userData.primeReady27||!chapter||prepared.has(chapter))return null
    // Adjacent events in the same location have no load screen between
    // them. Reserve the contiguous location with its next relays up front.
    const chapters=[chapter]
    const at=spec.chapters.indexOf(chapter)
    for(let i=at+1;i<spec.chapters.length&&spec.chapters[i].zone===chapter.zone;i++)chapters.push(spec.chapters[i])
    const order=line(id,chapters),active=new Set(order)
    prepared.clear()
    for(const actor of order){
      history.delete(actor);history.set(actor,++stamp)
    }
    release(active)
    stats.loads++;stats.pending=order.length
    return {order,bag:new Set(),chapters}
  }
  // No gameplay time is advanced during preparation. In the normal
  // desktop entry path, yield only between whole pairs of actor fittings.
  async function prepare(id,spec,chapter,tick,progress){
    const job=plan(id,spec,chapter)
    if(!job)return
    let complete=true
    for(let i=0;i<job.order.length;i++){
      complete=stage(job.order[i],spec.year,job.bag)&&complete
      stats.pending--
      if(i%3===2||i===job.order.length-1){
        const active=job.bag.size>0
        flush(job.bag)
        if(active){progress?.((i+1)/job.order.length);await tick()}
      }
    }
    if(complete)for(const title of job.chapters)prepared.add(title)
  }
  // Returning to a resident block also needs the new cast. This is run
  // before actor reset and before the first playable tick, even on replay.
  function sync(id,spec,chapter){
    const job=plan(id,spec,chapter)
    if(!job)return
    for(const actor of job.order){stage(actor,spec.year,job.bag);stats.pending--}
    flush(job.bag)
    for(const title of job.chapters)prepared.add(title)
  }
  function requires(chapter){return !!(chapter&&!prepared.has(chapter))}
  return {prepare,sync,requires,enemy}
}
