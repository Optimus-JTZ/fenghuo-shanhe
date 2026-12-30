import * as T from '../vendor/three.module.js'
import {World,Body,Box,Cylinder,Vec3} from '../vendor/cannon-es.js'
import {rng,gradient} from './materials.js'
import {body13} from './body13.js'

const V=T.Vector3,Q=T.Quaternion,M=T.Matrix4
const axisBox=new T.Box3(new V(-.5,-.5,-.5),new V(.5,.5,.5))
const pi=Math.PI, fixed=1/90
import {activePairs19} from './collision19.js'
// Chipped stones have common vertex coordinates along neighbouring faces.
// The solver uses the surviving core as a box; the exposed faces are rough.
function spallShape(){
  const mesh=new T.BoxGeometry(1,1,1,3,3,3)
  const p=mesh.attributes.position,s=new V()
  for(let i=0;i<p.count;i++){
    s.fromBufferAttribute(p,i)
    const n=Math.sin(s.x*73+s.y*143+s.z*317),d=s.length()
    const chamfer=Math.min(1,.665/d)*(.939+.077*n)
    s.multiplyScalar(chamfer)
    s.x+=.033*Math.sin(s.z*38+s.y*49)
    s.y+=.054*n;s.z+=.041*Math.cos(s.x*34+s.y*56)
    p.setXYZ(i,s.x,s.y,s.z)
  }
  mesh.computeVertexNormals()
  return mesh
}
const thresholds={timber:2,window:2,masonry:3,sandbag:3,cotton:3,grain:2,drum:2,bucket:1,board:1,wagon:3,shutter:3}

// Only fractured pieces enter the dynamic solver. The unbroken structures use
// simple contact proxies; the original movement boxes remain authoritative.
// A separate broad phase for the fallen pieces never blocks a walking route.
export function interiorPhysics(scene,block,m){
  const root=new T.Group()
  root.name='仓内 · 破坏与刚体';scene.add(root)
  const parts=[],sites=[],batches=new Map(),fixedVolumes=[],live=new Set()
  const cached=new WeakMap()
  const localRay=new T.Ray(),entry=new V(),size=new V(),point=new V()
  const dummy=new T.Object3D(),matrix=new M()
  const cube=new T.BoxGeometry(),quad=new T.PlaneGeometry()
  let rubble
  const grey=new T.Color(),brokenSize=new V()
  let legacyLength=0,legacySites=0
  function sealFront(){legacyLength=parts.length;legacySites=sites.length}
  // Keep the old site and part numbering stable for saves made before the
  // upper two rows of each bag stack became independently removable.
  function legacyBags(source,units){
    sites.push({legacy:source,type:'sandbag',units,initial:source.initial,b:source.b,hits:0,broken:false})
    parts.push(...units)
  }
  let world=null,carry=0,age=0,random=rng(651)
  let contacts=0,overlaps=0,peak=0
  const structure=body13(scene,root,m,{register,broad,part,mesh,sync,trace,init,addStatic,remove:b=>world?.removeBody(b),
    ready:()=>!!world,wake,rest,live})
  // Same geometry as the gameplay ray, in metres. A surfaceTrace refines
  // from the broad-phase bounds to each moving oriented box.
  function trace(units,ray,hit){
    let best=Infinity
    for(const u of units){
      if(!ray.intersectsBox(u.bounds))continue
      localRay.copy(ray).applyMatrix4(u.inv)
      if(!localRay.intersectBox(axisBox,entry))continue
      entry.applyMatrix4(u.matrix)
      const d=ray.origin.distanceToSquared(entry)
      if(d<best){best=d;hit.copy(entry)}
    }
    return best<Infinity
  }
  function broad(){
    // Register as a ray-only shape, never a pawn movement obstacle.
    const b=block(0,-3,.01,.01,-2,-3)
    b.rayOnly=true;b.disabled=true
    return b
  }
  function site(type,b,floor=0){
    const rubble=broad()
    b.strike=rubble.strike=type
    const s={type,b,floor,rubble,initial:b.clone(),units:[],hits:0,broken:false,above:null,proxy:null}
    sites.push(s)
    rubble.surfaceTrace=(ray,hit)=>trace(s.units,ray,hit)
    return s
  }
  function register(x,z,w,d,top,bottom=0){
    const b=block(x,z,w,d,top,bottom);fixedVolumes.push(b);return b
  }
  function part(s,x,y,z,w,h,d,mass,rx=0,ry=0,rz=0){
    const p=new V(x,y,z),q=new Q().setFromEuler(new T.Euler(rx,ry,rz)),dims=new V(w,h,d)
    const u={s,p,q,base:p.clone(),rotation:q.clone(),dims,mass,matrix:new M(),inv:new M(),bounds:new T.Box3(),
      delta:new M(),body:null,age:0,visual:[],draw:null}
    u.frame=new M().compose(p,q,new V(1,1,1)).invert()
    s.units.push(u);if(!s.structure)parts.push(u)
    sync(u)
    return u
  }
  // These two batches index only live debris in the first N slots. Keep
  // all geometry, but transfer only the active range of matrices/colours.
  function prefix(attr,count){
    if(!attr||!count)return
    const pending=attr.updateRanges[0],n=count*attr.itemSize
    if(pending)pending.count=Math.max(n,pending.count)
    else attr.addUpdateRange(0,n)
    attr.needsUpdate=true
  }
  function sync(u){
    const chipped=u.gone&&u.s.type!=='bag'
    u.matrix.compose(u.p,u.q,chipped?brokenSize.copy(u.dims).multiply(dimsAfterBreak):u.dims)
    u.inv.copy(u.matrix).invert()
    u.bounds.copy(axisBox).applyMatrix4(u.matrix)
    if(chipped){
      if(u.shard==null){
        u.shard=rubble.count++
        rubble.visible=true
        grey.setHex(u.s.type==='sill'?0xb98660:u.s.type==='pier'?0xc6b6a7:0xcbbaa0)
        rubble.setColorAt(u.shard,grey.multiplyScalar(.93+.22*Math.sin(13.57*u.uid)))
        prefix(rubble.instanceColor,rubble.count)
        for(const a of u.visual){
          a.bucket.mesh.setMatrixAt(a.index,matrix.makeScale(0,0,0))
          a.bucket.mesh.instanceMatrix.needsUpdate=true
        }
      }
      rubble.setMatrixAt(u.shard,u.matrix)
      prefix(rubble.instanceMatrix,rubble.count)
      return
    }
    u.delta.makeRotationFromQuaternion(u.q)
    u.delta.setPosition(u.p).multiply(u.frame)
    for(const a of u.visual){
      const b=a.bucket
      if(!b.mesh)continue
      if(a.detach&&u.s.broken)matrix.makeScale(0,0,0)
      else matrix.multiplyMatrices(u.delta,a.original)
      b.mesh.setMatrixAt(a.index,matrix)
      b.mesh.instanceMatrix.needsUpdate=true
    }
    u.draw?.(u.delta,u.s.broken)
  }
  function mesh(u,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0,color=0xffffff,plane=false,detach=false){
    const key=mat.id+'-'+plane
    let bucket=batches.get(key)
    if(!bucket)batches.set(key,bucket={mat,geo:plane?quad:cube,items:[]})
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix()
    const a={original:dummy.matrix.clone(),index:bucket.items.length,bucket,color,detach}
    bucket.items.push(a);u.visual.push(a)
  }
  function finish(){
    structure.complete()
    rubble=new T.InstancedMesh(spallShape(),m.wall,structure.extra())
    rubble.name='碎裂混凝土 · 刚体残块'
    rubble.count=0;rubble.visible=false;rubble.frustumCulled=false
    rubble.castShadow=rubble.receiveShadow=true
    rubble.instanceMatrix.setUsage(T.DynamicDrawUsage)
    root.add(rubble)
    for(const b of batches.values()){
      const mesh=new T.InstancedMesh(b.geo,b.mat,b.items.length)
      b.mesh=mesh;mesh.name='可分离 · 木石支撑'
      for(const a of b.items){
        mesh.setMatrixAt(a.index,a.original);mesh.setColorAt(a.index,new T.Color(a.color))
      }
      mesh.frustumCulled=false
      mesh.castShadow=mesh.receiveShadow=!b.mat.transparent
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      root.add(mesh)
    }
    const soft=new T.MeshBasicMaterial({map:gradient([[0,'#120b07c2'],[.39,'#150c0794'],[1,'#150e0200']]),transparent:true,depthWrite:false})
    foot=new T.InstancedMesh(quad,soft,parts.length+structure.extra());foot.count=0;foot.frustumCulled=false;root.add(foot)
    // Collision approximation for the room shell and the floor under the
    // loaded cargo. Keep fragments inside the playable building.
    fixedVolumes.push(new T.Box3(new V(-32,-.5,-.08),new V(32,0,54)))
    fixedVolumes.push(new T.Box3(new V(-32,4.36,-.1),new V(32,4.55,54)))
    fixedVolumes.push(new T.Box3(new V(-33,-4,-31),new V(33,-3.75,0)))
    fixedVolumes.push(new T.Box3(new V(-32,0,54.1),new V(32,4.15,54.38)))
    // The treatment pocket is behind two overlapping timber screens.
    // Catch overhead spall at the same boundary without blocking the
    // player, line of sight to the patient or the litter route.
    const guard=new T.Box3(new V(-19.61,0,11.63),new V(-10.12,4.36,19.88))
    guard.wardShield=true
    fixedVolumes.push(guard)
    for(const s of sites){
      if(s.legacy)continue
      s.b.surfaceTrace=(ray,hit)=>{
        if(s.broken)return true
        if(!s.floor)return trace(s.units,ray,hit)
        if(hit.y<=s.floor)return true
        if(trace(s.units,ray,hit))return true
        if(ray.direction.y>=-.001)return false
        ray.at((s.floor-ray.origin.y)/ray.direction.y,point)
        if(!s.b.containsPoint(point))return false
        hit.copy(point);return true
      }
      if(s.floor>0){
        const base=s.initial.clone()
        base.max.y=s.floor
        fixedVolumes.push(base)
      }
    }
    init()
  }
  function addStatic(bounds,cacheKey=bounds){
    const known=cached.get(cacheKey)
    if(known){world.addBody(known);return known}
    bounds.getCenter(point);bounds.getSize(size)
    if(Math.min(size.x,size.y,size.z)<.008)return null
    const body=new Body({mass:0,shape:new Box(new Vec3(size.x*.499,size.y*.499,size.z*.499)),position:new Vec3(point.x,point.y,point.z)})
    if(bounds.wardShield)body.collisionFilterMask=4
    cached.set(cacheKey,body)
    world.addBody(body)
    return body
  }
  function init(){
    if(world)return
    world=new World({gravity:new Vec3(0,-9.81,0),allowSleep:true})
    activePairs19(world)
    world.solver.iterations=7
    world.solver.tolerance=.001
    Object.assign(world.defaultContactMaterial,{friction:.63,restitution:.115,contactEquationStiffness:1.4e6,contactEquationRelaxation:4})
    world.addEventListener('beginContact',e=>{
      contacts++
      if(e.bodyA.mass&&e.bodyB.mass)overlaps++
    })
    const registered=new Set(sites.map(s=>s.b))
    for(const b of fixedVolumes)if(!b.structural13&&!registered.has(b))addStatic(b)
    structure.start()
    for(const s of sites){
      if(s.legacy||s.broken)continue
      const proxy=s.initial.clone()
      proxy.min.y=Math.max(proxy.min.y,s.floor)
      s.proxy=addStatic(proxy,s)
    }
  }
  // Freeze the final contact stack once its energy has dissipated. An impact
  // can release a resting body again without rebuilding any geometry.
  function rest(u){
    const b=u.body
    b.sleep();b.type=Body.STATIC;b.mass=0;b.updateMassProperties()
    live.delete(u)
  }
  const dimsAfterBreak=new V(.873,.859,.847)
  function wake(u){
    if(u.body){
      const b=u.body
      if(b.type===Body.STATIC){b.type=Body.DYNAMIC;b.mass=u.mass;b.updateMassProperties()}
      b.linearDamping=.087;b.angularDamping=.23
      b.wakeUp();live.add(u);u.age=0;return b
    }
    const {x,y,z}=u.dims
    const extent=u.s.structure ? .414 : .49
    const shape=u.s.type==='drum'?new Cylinder(x*.497,x*.497,y,12):new Box(new Vec3(x*extent,y*extent,z*extent))
    const body=u.body=new Body({mass:u.mass,shape,position:new Vec3(u.p.x,u.p.y,u.p.z),
      linearDamping:.087,angularDamping:.23,sleepSpeedLimit:.21,sleepTimeLimit:.39})
    if(u.s.structure)body.collisionFilterGroup=4
    body.quaternion.copy(u.q)
    body.addEventListener('wakeup',()=>{live.add(u)})
    world.addBody(body);live.add(u)
    return body
  }
  function collapse(s){
    s.broken=true;s.hits=thresholds[s.type]
    if(s.proxy){world.removeBody(s.proxy);s.proxy=null}
    if(s.floor)s.b.max.y=s.floor
    else s.b.disabled=true
    s.rubble.disabled=false
    for(const u of s.units){wake(u);sync(u)}
    bounds(s)
  }
  function detach(s,pos,dir,force){
    if(s.broken)return 0
    let count=s.above?detach(s.above,pos,dir,force*.77):0
    init();collapse(s)
    for(const u of s.units){
      const b=u.body,d=Math.max(.14,u.p.distanceTo(pos)),k=force/(.91+d)*Math.min(1.85,Math.sqrt(7/u.mass))
      const spread=dir ? .4 : .85
      const v=new V().subVectors(u.p,pos).multiplyScalar(spread/d)
      if(dir)v.addScaledVector(dir,.56)
      v.x+=random()*.4-.2;v.z+=random()*.4-.2
      if(s.type==='shutter')v.x=-Math.sign(u.p.x)*(.37+random()*.27)
      v.y=Math.max(.07,v.y*.7+.34)+random()*.34
      const speed=Math.min(6,k)
      b.velocity.set(v.x*speed,v.y*speed,v.z*speed)
      b.angularVelocity.set((random()-.5)*k*2,(random()-.5)*k*2,(random()-.5)*k*2)
    }
    peak=Math.max(peak,live.size)
    return count+1
  }
  function shot(pos,dir){
    if(pos.z<-.4||pos.z>54.45)return 0
    for(const s of sites)if(s.broken&&s.rubble.distanceToPoint(pos)<.03){
      for(const u of s.units){
        if(u.bounds.distanceToPoint(pos)>.03)continue
        point.copy(pos).applyMatrix4(u.inv)
        if(Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z))>.54)continue
        const b=wake(u)
        b.applyImpulse(new Vec3(dir.x*4,dir.y*4+.55,dir.z*4),new Vec3(pos.x-u.p.x,pos.y-u.p.y,pos.z-u.p.z))
        return 0
      }
    }
    for(const s of sites){
      if(s.legacy||s.broken||s.initial.distanceToPoint(pos)>.068)continue
      if(!s.units.some(u=>u.bounds.distanceToPoint(pos)<.053))continue
      if(++s.hits>=thresholds[s.type]){
        const count=detach(s,pos,dir,3.85)
        shadows();return count
      }
      return 0
    }
    const count=structure.shot(pos,dir)
    peak=Math.max(peak,live.size)
    if(count)shadows()
    return count
  }
  function blast(pos,power=1){
    if(pos.z< -4||pos.z>55||!Number.isFinite(pos.x+pos.y+pos.z+power)||power<=0)return 0
    // The dressing station and the short approach to the casualty are
    // behind the permanent timber and ballast shields.
    if(pos.x> -16.75&&pos.x< -11.68&&pos.z>12.1&&pos.z<15.78)return 0
    let count=structure.blast(pos,power)
    peak=Math.max(peak,live.size)
    for(const s of sites){
      if(s.legacy)continue
      const d=(s.broken?s.rubble:s.initial).distanceToPoint(pos)
      if(d>power*2.43)continue
      if(!s.broken){
        if(d<1.47*power||s.type==='window'||s.type==='board'||s.type==='bucket'||++s.hits>=thresholds[s.type]){
          count+=detach(s,pos,null,power*5.38)
        }
      }else{
        for(const u of s.units){
          const dist=u.p.distanceTo(pos)
          if(dist>2.15*power)continue
          const b=wake(u),v=point.subVectors(u.p,pos).normalize()
          b.velocity.set(v.x*3.17,Math.max(.71,v.y*2)+.5,v.z*3.17)
        }
      }
    }
    if(count)shadows()
    return count
  }
  function bounds(s){
    const box=s.rubble
    box.makeEmpty()
    for(const u of s.structure?s.fallen:s.units)box.union(u.bounds)
  }
  let foot
  function shadows(){
    if(!foot)return
    foot.count=0
    function draw(u){
      if(u.bounds.min.y>.37||u.p.z<0)return
      u.bounds.getSize(size)
      dummy.position.set(u.p.x,.009,u.p.z);dummy.rotation.set(-pi*.5,0,0)
      dummy.scale.set(size.x*1.81,size.z*1.81,1);dummy.updateMatrix()
      foot.setMatrixAt(foot.count++,dummy.matrix)
    }
    for(const s of sites)if(s.broken)for(const u of s.units)draw(u)
    for(const u of structure.loose())if(u.gone)draw(u)
    prefix(foot.instanceMatrix,foot.count)
  }
  function update(dt){
    if(dt<=0)return
    structure.update(dt)
    if(!world||!live.size)return
    peak=Math.max(peak,live.size)
    carry=Math.min(.112,carry+dt)
    const substep=live.size>28?1/75:fixed
    if(carry<substep)return
    const changed=new Set()
    while(carry>=substep){
      carry-=substep;age+=substep
      world.step(substep)
      for(const u of live){
        u.age+=substep;changed.add(u)
        const b=u.body
        if(u.age>2.8){b.angularDamping=.93;b.linearDamping=.71}
        if(u.age>3.85&&b.velocity.lengthSquared()<.47&&b.angularVelocity.lengthSquared()<1.83)rest(u)
        else if(b.sleepState===Body.SLEEPING)live.delete(u)
      }
    }
    const touched=new Set()
    for(const u of changed){
      u.p.copy(u.body.position);u.q.copy(u.body.quaternion);sync(u);touched.add(u.s)
    }
    for(const s of touched)bounds(s)
    shadows()
  }
  function reset(){
    scene.userData.structure15?.reset()
    for(const s of sites){
      if(s.legacy)continue
      s.b.disabled=false;s.b.copy(s.initial);s.rubble.disabled=true
      s.broken=false;s.hits=0;s.proxy=null
    }
    world=null;live.clear();age=carry=peak=contacts=overlaps=0;random=rng(651)
    if(rubble){rubble.count=0;rubble.visible=false}
    structure.reset()
    for(const u of parts)if(u.body){
      u.body=null;u.age=0;u.p.copy(u.base);u.q.copy(u.rotation);sync(u)
    }
    init()
    shadows()
  }
  function save(){
    const changed=[]
    sites.forEach((s,id)=>{
      if(!s.hits)return
      const rows=[]
      if(s.broken)for(const u of s.units){
        const row=[...u.p.toArray(),...u.q.toArray()]
        if(live.has(u))row.push(...u.body.velocity.toArray(),...u.body.angularVelocity.toArray())
        rows.push(row.map(v=>Math.round(v*1e4)))
      }
      changed.push([id,s.hits,rows])
    })
    return {layout:parts.length,changed,body13:structure.save(),levels15:scene.userData.structure15?.save()}
  }
  function restore(data){
    if(!data||data.layout!==parts.length&&data.layout!==legacyLength||!Array.isArray(data.changed))return
    const migrated=[]
    for(const row of data.changed){
      if(!Array.isArray(row))continue
      const [id,hits,rows]=row,s=sites[id]
      if(!s||!Number.isInteger(hits)||!Array.isArray(rows)||data.layout===legacyLength&&id>=legacySites)continue
      if(s.legacy){
        if(rows.length===s.units.length)rows.forEach((q,i)=>{
          if(Array.isArray(q))migrated.push([s.units[i].uid,10000,...q])
        })
        continue
      }
      if(!rows.length){s.hits=Math.min(thresholds[s.type]-1,hits);continue}
      if(rows.length!==s.units.length||!rows.every(q=>Array.isArray(q)&&[7,13].includes(q.length)&&q.every(Number.isFinite)))continue
      init();collapse(s)
      rows.forEach((q,i)=>{
        const u=s.units[i],b=u.body
        u.p.fromArray(q).multiplyScalar(.0001);u.q.fromArray(q,3).normalize()
        b.position.copy(u.p);b.quaternion.copy(u.q);b.aabbNeedsUpdate=true
        if(q.length===13){
          b.velocity.set(q[7]*.0001,q[8]*.0001,q[9]*.0001)
          b.angularVelocity.set(q[10]*.0001,q[11]*.0001,q[12]*.0001)
        }else rest(u)
        sync(u)
      })
      bounds(s)
    }
    structure.restore(data.body13||{layout:structure.extra(),rows:migrated})
    scene.userData.structure15?.restore(data.levels15)
    peak=Math.max(peak,live.size)
    shadows()
  }
  function snapshot(){
    return {body13:structure.snapshot(),parts:parts.length,active:live.size,peak,contacts,bodyContacts:overlaps,time:age,
      sites:sites.map(s=>({type:s.type,hits:s.hits,broken:s.legacy?.broken||s.broken,parts:s.units.length,
        box:[...s.initial.min.toArray(),...s.initial.max.toArray()],remaining:s.b.disabled?0:s.b.max.y})),
      displaced:parts.filter(u=>u.body).length,finite:parts.every(u=>[...u.p.toArray(),...u.q.toArray()].every(Number.isFinite))}
  }
  return {site,part,mesh,register,broad,finish,shot,blast,reset,update,save,restore,snapshot,sealFront,legacyBags,structure,facade:structure.facade}
}
