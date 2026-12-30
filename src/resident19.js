import {scans} from './props.js'

// Only adjacent battlefields need to stay hot. Asset ownership is by
// reference, including shared geometry, shader uniforms and tied atlases.
// Removing a district must never dispose a rifle, sky or warehouse map.
function inventory(root,seen){
  const put=t=>{if(t?.isTexture)seen.add(t)}
  const paint=m=>{
    if(!m||seen.has(m))return
    seen.add(m)
    for(const k of Object.keys(m))put(m[k])
    if(m.uniforms)for(const {value} of Object.values(m.uniforms)){
      if(Array.isArray(value))value.forEach(put)
      else put(value)
    }
  }
  root.traverse(o=>{
    if(o.geometry)seen.add(o.geometry)
    paint(o.customDepthMaterial);paint(o.customDistanceMaterial)
    if(Array.isArray(o.material))o.material.forEach(paint)
    else paint(o.material)
  })
  put(root.environment);put(root.background)
}
export function resident19(scene,hands,packed,areas,limit=3){
  const records=new Map()
  const report={kept:0,dropped:0,geometries:0,materials:0,textures:0,batches:0,ms:0,frames:[]}
  function remove(place){
    const data=records.get(place)
    records.delete(place)
    delete areas[place]
    const t=performance.now()
    const {root}=data
    root.removeFromParent()
    packed.remove(root)
    const kept=new Set(),release=new Set()
    inventory(scene,kept);inventory(hands,kept)
    for(const a of Object.values(scans))if(a?.isTexture)kept.add(a)
    inventory(root,release)
    for(const a of release){
      if(kept.has(a))continue
      if(a.isBufferGeometry)report.geometries++
      if(a.isMaterial)report.materials++
      if(a.isTexture)report.textures++
      a.dispose?.()
    }
    root.traverse(o=>{
      if(o.isInstancedMesh){report.batches++;o.dispose()}
    })
    report.ms=performance.now()-t;report.dropped++
  }
  function touch(place,current=records.get(place)){
    if(!current)return null
    records.delete(place)
    records.set(place,current)
    if(records.size>limit)remove(records.keys().next().value)
    report.kept=records.size;report.frames=Array.from(records.keys())
    return current
  }
  return {get:touch,set:touch,has:place=>records.has(place),report}
}
