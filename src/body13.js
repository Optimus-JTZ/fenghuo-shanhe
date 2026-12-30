import * as T from '../vendor/three.module.js'
import {rng} from './materials.js'
import {breakFaces13} from './body13_edges.js'
import {bearingFrame} from './load14.js'

const V=T.Vector3,B=T.Box3
const clamp=T.MathUtils.clamp
const clean=n=>Math.round(n*1e4)/1e4
const ward=(x,z)=>x>-19.61&&x<-10.12&&z>11.63&&z<19.88
const kind={pier:1.14,lintel:1.28,sill:.93,column:1.35,bag:.56,soffit:1.32,deck:2.06}
// Keep historical cell numbers stable. New webs, cores and deck plates are
// appended after the last sandbag, before any batching or physics startup.
export function body13(scene,root,m,physics){
  const {register,broad,part,mesh,sync,trace,init,addStatic,remove,ready,wake,rest,live}=physics
  const edges=breakFaces13(root,m)
  const rand=rng(1937102713),regions=[],cells=[],posts=[],soffits=[],dirty=new Set()
  const v=new V(),w=new V(),tmp=new V()
  const damaged=new Set(),decor=[]
  let legacy=0,frame14
  let holes=[]
  const f=(a,b)=>a+(b-a)*rand()
  function zone(type,b,front=false){
    const rubble=broad()
    const s={id:regions.length,type,structure:true,front,b,rubble,initial:b.clone(),units:[],standing:[],fallen:[],
      proxies:[],broken:false,applied:0,loss:0,rows:[]}
    b.structural13=true
    b.strike=rubble.strike=type==='bag'?'sandbag':'masonry'
    s.initialRay=!!b.rayOnly
    b.surfaceTrace=(ray,p)=>s.broken?trace(s.standing,ray,p):true
    rubble.surfaceTrace=(ray,p)=>trace(s.fallen,ray,p)
    regions.push(s)
    return s
  }
  function cell(s,x,y,z,W,H,D,mat,col,row=0,axis='x',apply=null,core=false){
    const bag=s.type==='bag'
    const u=part(s,x,y,z,W,H,D,bag?15:clamp(W*H*D*(s.type==='column'?710:512),2.3,48))
    u.uid=cells.length;u.row=row;u.axis=axis;u.hp=core?1e6:kind[s.type]*f(.848,1.16)
    u.home=u.bounds.clone();u.gone=false;u.core=core;u.stress=0
    if(apply)u.draw=apply
    else mesh(u,mat,x,y,z,W,H,D,0,0,0,col)
    ;(s.rows[row]||(s.rows[row]=[])).push(u)
    cells.push(u);s.standing.push(u)
    return u
  }
  // Non-repeating staggered courses with a common seam for neighbours.
  function course(s,l,r,y0,y1,d,mat,col,j,count,z=0){
    let x=l
    const step=(r-l)/count
    for(let i=0;i<count;i++){
      const edge=i===count-1?r:l+(i+1+f(-.144,.144)+(j%2?.123:-.086))*step
      cell(s,(x+edge)*.5,(y0+y1)*.5,z,edge-x,y1-y0,d,mat,col,j)
      x=edge
    }
  }
  function pier(x,W,tint){
    const s=zone('pier',register(x,0,W,.55,4.2),true)
    let y=0
    for(let j=0;j<10;j++){
      const top=j===9?4.2:(j+1)*.42+f(-.046,.046)
      course(s,x-W*.5,x+W*.5,y,top,.55,m.plaster,tint,j,5)
      y=top
    }
  }
  function frame(x,W){
    const lower=zone('sill',register(x,0,W,.78,.695),true)
    course(lower,x-W*.5,x+W*.5,0,.293,.53,m.brick,0x968a7e,0,13)
    course(lower,x-W*.5,x+W*.5,.293,.565,.53,m.brick,0x968a7e,1,13)
    course(lower,x-W*.5,x+W*.5,.565,.695,.78,m.wall,0xc7bca9,2,11)
    const upper=zone('lintel',register(x,0,W,.68,4.2,2.877),true)
    course(upper,x-W*.5,x+W*.5,2.877,3.129,.68,m.wall,0xdfd9c9,0,11)
    for(let j=0;j<3;j++)course(upper,x-W*.5,x+W*.5,3.129+j*.357,3.486+j*.357,.53,m.wall,0xffffff,j+1,11)
    const bags=zone('bag',register(x,0,W,.55,1.145,.678),true)
    bags.support=lower
    return bags
  }
  function bag(s,x,y,z,W,H,D,draw,j){return cell(s,x,y,z,W,H,D,null,0,j,'x',draw)}
  function column(x,z){
    const s=zone('column',register(x,z,.72,.72,4.23))
    s.x=x;s.z=z
    posts.push(s)
    cell(s,x,.1,z,.719,.2,.719,m.wall,0x687267,0,'x',null,true)
    s.stem=cell(s,x,.555,z,.719,.71,.719,m.wall,0x687267)
    s.stem.hp=2.26
    mesh(s.stem,m.wall,x,.873,z,.723,.074,.723,0,0,0,0x92493a)
    s.cap=cell(s,x,3.893,z,1.02,.674,1.02,m.plaster,0xe5dfd1)
    s.cap.hp=2.68
    s.crown=register(x,z,1.02,1.02,4.23,3.556)
    s.crown.structural13=true;s.crown.strike='masonry'
    s.initialShaft=s.initial.clone()
    s.initialShaft.max.y=3.556
    for(let j=0;j<7;j++){
      const H=.378,y=.91+H*(j+.5)
      for(const k of [-1,1]){
        cell(s,x,y,z+k*.254,.68,H,.172,m.plaster,0xffffff,j+1)
        cell(s,x+k*.254,y,z,.172,H,.336,m.plaster,0xffffff,j+1,'z')
      }
    }
  }
  // Web and soffit share a seam. Each end butts against the wider head
  // of a column, rather than intersecting the column's collision box.
  function beam(x,z,length,alongZ){
    const w=alongZ?.477:length,d=alongZ?length:.496
    const s=zone('soffit',register(x,z,w,d,4.23,3.686))
    s.x=x;s.z=z;s.alongZ=alongZ
    const n=alongZ?(z<5?8:z>17?4:9):13,size=length/n
    for(let i=0;i<n;i++){
      const t=(i+.5)*size-length*.5
      cell(s,x+(alongZ?0:t),3.811,z+(alongZ?t:0),alongZ?w:size,.25,alongZ?size:d,m.wall,0xd1c8b9,0,alongZ?'z':'x')
    }
    soffits.push(s)
  }
  function complete(){
    legacy=cells.length
    for(const s of posts){
      s.spine=[]
      for(let j=0;j<7;j++){
        const y=.91+(j+.5)*.378
        const u=cell(s,s.x,y,s.z,.336,.378,.336,m.wall,0x8d8274,8+j)
        u.hp=2.39;u.bearing=j
        s.spine.push(u)
      }
    }
    for(const s of soffits){
      for(const u of s.rows[0]){
        const v=cell(s,u.base.x,4.083,u.base.z,u.dims.x,.294,u.dims.z,m.wall,0xe7e1d3,1,u.axis)
        v.hp=2.21
        u.web=v;v.foot=u
      }
    }
    const plates=[]
    for(let j=0;j<4;j++)for(let i=0;i<5;i++){
      const x=-16+i*8,z=2.5+j*5
      const s=zone('deck',register(x,z,8,5,4.36,4.23))
      for(let r=0;r<5;r++)for(let k=0;k<8;k++){
        const v=cell(s,x-3.5+k,4.295,z-2+r,1,.13,1,m.wall,0x928e81,r)
        plates.push(v)
      }
    }
    frame14=bearingFrame(scene,regions,posts,soffits,plates,cells,dirty,ward,eject,flush)
  }

  // Keep the path-tracing and flash-occlusion volumes in agreement with
  // the damaged wall. Merge adjacent remaining cells into horizontal runs.
  function solids(s){
    if(!s.broken)return s.crown?[s.initialShaft,s.crown]:[s.initial]
    const out=[]
    if(s.crown){
      let stacked=null
      for(const u of s.rows[0])if(!u.gone)out.push(u.home)
      for(let i=0;i<7;i++){
        const spine=s.spine[i],ring=s.rows[i+1]
        if(!spine.gone&&ring.every(a=>!a.gone)){
          if(!stacked){stacked=new B();out.push(stacked)}
          for(const a of ring)stacked.union(a.home)
        }else{
          stacked=null
          if(!spine.gone)out.push(spine.home)
          for(const a of ring)if(!a.gone)out.push(a.home)
        }
      }
      return out
    }
    for(const row of s.rows){
      if(!row)continue
      let tail=null,last
      for(const a of row){
        if(a.gone){tail=null;continue}
        const b=a.home
        if(tail&&a.axis===last&&Math.abs(tail.max[a.axis]-b.min[a.axis])<.002&&
          Math.abs(tail.min.y-b.min.y)<.003&&Math.abs(tail.max.y-b.max.y)<.003&&
          Math.abs(tail.min[a.axis==='x'?'z':'x']-b.min[a.axis==='x'?'z':'x'])<.006){
          tail.union(b)
        }else{tail=b.clone();out.push(tail);last=a.axis}
      }
    }
    return out
  }
  function proxies(s,volumes){
    if(!ready())return
    const old=s.proxies
    s.proxies=[]
    for(const box of volumes){
      const index=old.findIndex(item=>item.box.equals(box))
      if(index!==-1)s.proxies.push(old.splice(index,1)[0])
      else{
        const body=addStatic(box)
        if(body)s.proxies.push({box,body})
      }
    }
    for(const item of old)remove(item.body)
  }
  function start(){for(const s of regions)proxies(s,solids(s))}
  function repairVolume(s){
    s.applied=s.fallen.length
    s.broken=s.fallen.length>0
    s.standing=s.units.filter(u=>!u.gone)
    const lumps=solids(s)
    proxies(s,lumps)
    s.b.copy(s.initial)
    s.b.disabled=!s.standing.length
    if(s.crown)s.crown.disabled=s.cap.gone
    if(!s.b.disabled&&s.broken){
      s.b.makeEmpty()
      for(const b of lumps)if(!s.crown||b!==s.cap.home)s.b.union(b)
    }
    if(s.front)s.b.rayOnly=s.broken||s.initialRay
    // The light BVH reads the same merged runs directly. Do not duplicate
    // every run in the gameplay broadphase for every NPC sight query.
    s.b.split14=s.crown?lumps.filter(b=>b!==s.cap.home):lumps
    s.rubble.disabled=!s.broken
    s.rubble.makeEmpty()
    for(const u of s.fallen)s.rubble.union(u.bounds)
  }
  function syncFacade(){
    holes=[]
    for(const s of regions)if(s.front&&s.broken){
      for(const row of s.rows){
        if(!row)continue
        let run=null
        for(const u of row){
          if(!u.gone){run=null;continue}
          const {min,max}=u.home
          if(run&&Math.abs(run[2]-min.x)<.007&&Math.abs(run[1]-min.y)<.01)run[2]=clean(max.x)
          else{run=[min.x,min.y,max.x,max.y].map(clean);holes.push(run)}
        }
      }
    }
    scene.userData.syncFacade13?.(holes)
    if(scene.userData.traceGeometry)scene.userData.traceGeometry.version++
  }
  function renewFrame(){
    const data=scene.userData.traceGeometry
    if(data)data.bearingRevision=(data.bearingRevision||0)+1
  }
  function decorate(instances){
    // Hide the fine scar decals and embedded chips over opened parts of a
    // wall. They must return with their parent on a checkpoint reset.
    const matrix=new T.Matrix4()
    for(const mesh of instances){
      if(!mesh.isInstancedMesh)continue
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,matrix)
        const e=matrix.elements,x=e[12],y=e[13],z=e[14]
        if(y<.244||y>4.23||z>18)continue
        const close=Math.abs(z)<.57&&Math.abs(x)<21.26
        const fixture=!close&&posts.find(s=>Math.abs(x-s.x)<.59&&Math.abs(z-s.z)<.49)
        if(!close&&!fixture)continue
        if(!mesh.material.transparent&&Math.max(Math.abs(e[0]),Math.abs(e[5]),Math.abs(e[10]))>(fixture?1.08:.971))continue
        decor.push({mesh,i,matrix:matrix.clone(),x,y,z,close,fixture,hidden:false})
      }
    }
  }
  const zero=new T.Matrix4().makeScale(0,0,0)
  function facadeTrim(front=true){
    for(const item of decor){
      const {x,y,z,close,fixture}=item
      if(close&&!front)continue
      const hide=close?holes.some(([a,b,c,d])=>x>=a-.067&&x<=c+.067&&y>=b-.063&&y<=d+.063):
       fixture.broken&&((fixture.cap.gone&&y>3.23)||fixture.fallen.some(u=>y>u.home.min.y-.074&&y<u.home.max.y+.073))
      if(item.hidden===hide)continue
      item.mesh.setMatrixAt(item.i,hide?zero:item.matrix)
      item.mesh.instanceMatrix.needsUpdate=true;item.hidden=hide
    }
  }
  function flush(){
    if(!dirty.size)return
    // Hairline damage must not rebuild the mass proxies, the light tree
    // or the visible street facade until a piece has actually come away.
    let changed=false,front=false
    for(const s of dirty)if(s.applied!==s.fallen.length){
      repairVolume(s);changed=true
      if(s.front)front=true
    }
    dirty.clear()
    if(front)syncFacade()
    else if(changed&&scene.userData.traceGeometry)scene.userData.traceGeometry.version++
    if(changed){renewFrame();facadeTrim(front)}
    edges.rebuild(damaged,posts)
  }
  let eventId=0,limit=0
  function eject(u,p,power,dir=null){
    if(u.gone||u.core||limit<=0||live.size>=110)return 0
    const s=u.s,a=u.base
    if(ward(a.x,a.z))return 0
    init()
    limit--
    u.gone=true;s.fallen.push(u);damaged.add(u);dirty.add(s)
    const body=wake(u)
    const kick=Math.sin(u.uid*17.317+1.7*eventId)
    const d=Math.max(.081,a.distanceTo(p))
    const speed=clamp(power*(.97+.137*kick)*Math.sqrt(12/u.mass)/(.946+d*.397),.33,8.44)
    v.subVectors(a,p).multiplyScalar(.73/d)
    if(s.front){
      // The projectile crushes the two face skins first. The remaining
      // fragment leaves the bed on the side away from the pressure front.
      // The blast itself spalls inwards. An unsupported course falls on
      // either side of the broken bed, according to its local eccentricity.
      const inward=u.ticket?Math.sign(kick):p.z<.26?1:-1
      v.z=inward*(u.ticket?.67:1.03+.31/(.42+d))
      v.x*=.65
      body.position.z+=inward*.067
      body.aabbNeedsUpdate=true
    }
    if(s.type==='column'){
      w.set(a.x-s.x,0,a.z-s.z).normalize()
      if(v.dot(w)<.12)v.addScaledVector(w,.8-v.dot(w))
    }
    if(dir)v.addScaledVector(dir,.58)
    v.x+=.191*kick;v.y=s.type==='soffit'||s.type==='deck'?-.73-.138*kick:clamp(v.y*.68+.274+.137*kick,-.56,.764)
    v.z+=.118*Math.sin(u.uid*3.779)
    if(a.x< -8&&a.z>8.34&&a.z<12)v.z=Math.min(v.z,-.07)
    if(a.z>11.12&&a.z<20&&a.x>-10.25&&a.x<-8)v.x=Math.max(.06,v.x)
    if(s.type==='bag')v.multiplyScalar(.693)
    body.velocity.set(v.x*speed,v.y*speed,v.z*speed)
    body.angularVelocity.set(kick*speed*.55,Math.sin(u.uid)*speed*.62,Math.cos(u.uid*3.13)*speed*.89)
    if(s.type==='column'&&(u===s.cap||u.bearing!==undefined||u===s.stem)){
      // Eccentric compression tips the unsupported upper section towards
      // the failed face. Do not let the cap settle back onto a perfectly
      // concentric stack of detached core blocks.
      const torque=1.13+.36*a.y,d=1.05+.48*a.y
      body.velocity.x+=s.kx*d
      body.velocity.z+=s.kz*d
      body.angularVelocity.x+=s.kz*torque
      body.angularVelocity.z-=s.kx*torque
    }
    sync(u)
    return 1
  }
  function strike(u,energy,pos,force,dir=null){
    if(u.gone||u.core||energy<.048)return 0
    damaged.add(u);dirty.add(u.s)
    u.stress=Math.min(u.hp*1.94,u.stress+energy)
    if(u.stress<u.hp)return 0
    const done=eject(u,pos,force,dir)
    if(!done)frame14.schedule(u,.016)
    return done
  }
  function support(p,force){
    let count=0
    // Bearing area under a bag is the union of its intact neighbours in
    // the row below. Break only the unsupported stack, not the entire bay.
    for(const s of regions)if(s.type==='bag'&&(dirty.has(s)||dirty.has(s.support))){
      let support=s.support?.rows.at(-1)
      for(const row of s.rows){
        if(!row)continue
        if(support)for(const u of row){
          if(u.gone)continue
          let width=0
          for(const b of support)if(!b.gone)width+=Math.max(0,Math.min(b.home.max.x,u.home.max.x)-Math.max(b.home.min.x,u.home.min.x))
          if(width<u.dims.x*.31)count+=eject(u,p,1.24)
        }
        support=row
      }
    }
    frame14.examine(p)
    return count
  }
  function blast(p,power=1){
    if(!Number.isFinite(p.x+p.y+p.z+power)||power<=0||p.z< -3.54||p.z>20.31||ward(p.x,p.z))return 0
    power=clamp(power,.05,2.25)
    eventId++;limit=Math.min(44,Math.ceil(21+power*10))
    const radius=power*1.464+.14
    let count=0
    const candidates=[]
    for(const s of regions){
      if(s.initial.distanceToPoint(p)>radius)continue
      for(const u of s.units){
        if(u.core||u.gone||ward(u.base.x,u.base.z))continue
        const d=u.home.distanceToPoint(p)
        if(d>=radius)continue
        const distance=.52*d+.48*u.base.distanceTo(p)
        let energy=2.11*power*(1-distance/radius)
        if(s.type==='column'){
          const facing=(p.x-s.x)*(u.base.x-s.x)+(p.z-s.z)*(u.base.z-s.z)
          if(facing<-.015)energy*=.43
        }
        if(energy>.06)candidates.push({u,d:distance,energy})
      }
    }
    candidates.sort((a,b)=>a.d-b.d)
    for(const {u,energy} of candidates)count+=strike(u,energy,p,5.68*power)
    count+=support(p,power*2.61)
    for(const u of damaged)if(u.gone&&u.body&&!live.has(u)&&u.p.distanceToSquared(p)<radius*radius&&live.size<86){
      const b=wake(u)
      v.subVectors(u.p,p).normalize().multiplyScalar(power*2.54)
      b.velocity.set(v.x,Math.max(.9,v.y),v.z)
    }
    flush()
    return count
  }
  function shot(p,dir){
    if(p.z<-.51||p.z>20||ward(p.x,p.z))return 0
    for(const s of regions)if(s.broken&&s.rubble.distanceToPoint(p)<.031){
      for(const u of s.fallen){
        if(u.bounds.distanceToPoint(p)>.037)continue
        tmp.copy(p).applyMatrix4(u.inv)
        if(Math.max(Math.abs(tmp.x),Math.abs(tmp.y),Math.abs(tmp.z))>.557)continue
        const b=wake(u),k=4.77/u.mass
        b.velocity.x+=dir.x*k;b.velocity.y+=(dir.y+.19)*k;b.velocity.z+=dir.z*k
        b.angularVelocity.x+=k*(p.y-u.p.y)
        return 0
      }
    }
    let match=null,near=.083
    for(const s of regions){
      if(s.initial.distanceToPoint(p)>.115)continue
      for(const u of s.standing){
        if(u.core)continue
        const d=u.home.distanceToPoint(p)
        if(d<near){near=d;match=u}
      }
    }
    if(!match)return 0
    eventId++;limit=12
    const gain=match.s.type==='bag'?.26:match.s.type==='sill'?.25:.139
    const n=strike(match,gain,p,2.336,dir)+support(p,1.457)
    flush()
    return n
  }
  function update(dt){
    limit=9
    frame14.step(dt)
  }
  function openSlab(x,z,rx,rz){
    for(const s of regions)if(s.type==='deck')for(const u of s.units){
      if(Math.abs(x-u.base.x)<rx+.47&&Math.abs(z-u.base.z)<rz+.47)
        frame14.schedule(u,.033+.073*Math.abs(Math.sin(6.3*u.uid)))
    }
  }
  function reset(){
    frame14.reset()
    for(const u of damaged){
      u.stress=0
      if(!u.gone)continue
      u.gone=false;u.body=null;u.age=0;u.shard=null
      u.p.copy(u.base);u.q.copy(u.rotation);sync(u)
    }
    for(const s of regions){
      s.standing=s.units.slice();s.fallen.length=0;s.broken=false
      s.applied=0;s.proxies.length=0;s.b.copy(s.initial);s.b.disabled=false;s.b.rayOnly=s.initialRay
      s.b.split14=false
      if(s.crown)s.crown.disabled=false
      s.rubble.disabled=true;s.rubble.makeEmpty();s.loss=0
    }
    eventId=0;damaged.clear();dirty.clear();renewFrame()
    edges.rebuild(damaged,posts);syncFacade();facadeTrim()
  }
  function save(){
    const rows=[]
    for(const u of damaged){
      const row=[u.uid,Math.round(u.stress*1e4)]
      if(u.gone){
        const a=[...u.p.toArray(),...u.q.toArray()]
        if(live.has(u))a.push(...u.body.velocity.toArray(),...u.body.angularVelocity.toArray())
        for(const value of a)row.push(Math.round(value*1e4))
      }
      rows.push(row)
    }
    return {layout:cells.length,seq:eventId,rows,frame:frame14.save()}
  }
  function restore(data){
    if(!data||data.layout!==cells.length&&data.layout!==legacy||!Array.isArray(data.rows))return
    eventId=Number.isSafeInteger(data.seq)?data.seq:0
    for(const row of data.rows){
      if(!Array.isArray(row)||![2,9,15].includes(row.length)||!row.every(Number.isFinite))continue
      const u=cells[row[0]]
      if(!u||u.core||damaged.has(u))continue
      if(row.length>2&&Math.max(...row.slice(2).map(Math.abs))>2e6)continue
      u.stress=row[1]*1e-4
      const s=u.s
      dirty.add(s);damaged.add(u)
      if(row.length===2)continue
      init();u.gone=true;s.fallen.push(u)
      const b=wake(u)
      u.p.fromArray(row,2).multiplyScalar(.0001);u.q.fromArray(row,5).normalize()
      b.position.copy(u.p);b.quaternion.copy(u.q);b.aabbNeedsUpdate=true
      if(row.length===15){
        b.velocity.set(row[9]*1e-4,row[10]*1e-4,row[11]*1e-4)
        b.angularVelocity.set(row[12]*1e-4,row[13]*1e-4,row[14]*1e-4)
      }else rest(u)
      sync(u)
    }
    frame14.restore(data.frame)
    frame14.examine()
    flush()
  }
  function snapshot(){
    const broken=[...damaged].filter(u=>u.gone)
    return {layout:cells.length,legacy,frame:frame14.snapshot(),scored:damaged.size,detached:broken.length,
      finite:broken.every(u=>[...u.p.toArray(),...u.q.toArray()].every(Number.isFinite)),
      dropped:broken.filter(u=>u.s.type==='soffit').length,
      columns:posts.filter(s=>s.loss).map(s=>[s.x,s.z,clean(s.loss)]),holes,
      moved:broken.reduce((sum,u)=>sum+u.base.distanceTo(u.p),0),
      active:broken.filter(u=>live.has(u)).length,
      types:regions.filter(s=>s.broken).map(s=>[s.type,s.id,s.fallen.length]),
      inWard:broken.filter(u=>ward(u.p.x,u.p.z)).length}
  }
  return {pier,frame,bag,zone,column,beam,decorate,complete,start,blast,shot,reset,update,save,restore,snapshot,openSlab,
    facade:()=>holes,extra:()=>cells.length,loose:()=>damaged}
}
