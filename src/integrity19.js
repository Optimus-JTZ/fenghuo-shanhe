import {unseat29} from './vault29.js'
import * as T from '../vendor/three.module.js'
import {gather25,shelter25} from './pressure25.js'
import {standing25,bay25} from './bearings25.js'
import {cover19} from './cover19.js'
import {skyDoors20} from './skylight20.js'
import {roofPoint28} from './roof28.js'
import {updateBand27} from './neighborhood27.js'
import {splits20} from './splits20.js'
import {rubble19} from './debris19.js'
import {partition19} from './courses19.js'

const {abs,max,min,sin,cos,hypot,sqrt,round,ceil}=Math,V=T.Vector3,B=T.Box3
const clamp=T.MathUtils.clamp
const rounded=x=>round(x*1e3)/1e3
const temp=new V(),sample=new V(),pivot=new V(),measure=new V(),scale=new V(1,1,1)
const delta=new T.Matrix4(),mat=new T.Matrix4()
const stationary=new T.Quaternion()
const random=i=>Math.abs((sin(i*7.119+337.39)*18892.17938)%1)
const wide=q=>q.kind==='roof'||q.kind==='floor'
const thin=q=>q.kind==='pane'||q.kind==='lamp'||q.kind==='leaf'||q.kind==='item'
function closest(q,at,target){
  if(q.slope28)return roofPoint28(q,at,target)
  if(q.approach27)return q.approach27(at,target)
  if(!q.grid)return q.box.clampPoint(at,target)
  let d=Infinity
  for(const b of q.fields19){
    b.clampPoint(at,sample)
    const range=sample.distanceToSquared(at)
    if(range<d){target.copy(sample);d=range}
  }
  return target
}
export function integrity19(site){
  const {area,parts,plots,fabric}=site
  const cover=cover19(site)
  // New stock follows the existing building and cover IDs in old save files.
  site.extra27?.commit()
  site.appendParts28?.()
  const fx=rubble19(site),courses=partition19(site,fx)
  const splits=site.splits20=splits20(site,fx)
  const sky=site.doors20=skyDoors20(site)
  const mark=new Set(),work=new Set(),think=new Set(),queue=[],settled=new Map()
  const counters={shots:0,blasts:0,surface:0,windows:0,walls:0,decks:0,sacks:0,cascades:0,broken:0,revision:0}
  const impacted=new Set(),stamps=[],clock=new Map()
  let time=0,restoring=false,dirty=false,paint21=false
  site.epoch19=0
  for(const q of parts){
    if(q.frame)(q.frame.children??=[]).push(q)
    q.section=1
  }
  const skyline27=new Set()
  function skyChange27(){
    for(const row of skyline27)if(updateBand27(row)){
      for(const p of row.viewers){p.needsLight19=true;clock.set(p,time+.231)}
    }
    skyline27.clear()
  }
  function touch(q){
    if(q.shadowBand27)skyline27.add(q.shadowBand27)
    if(q.hall28){q.hall28.needsLight19=true;clock.set(q.hall28,time+.173)}
    dirty=true;mark.add(q)
    if(q.p){q.p.open19=true;think.add(q.p);impacted.add(q.p)}
  }
  function pending(q,delay,where,power){
    if(!q||q.broken||q.queued)return
    q.queued=true;queue.push({q,at:time+delay,source:where.clone(),power})
  }
  function hide(q){
    for(const r of q.records)fabric.toggle(r,false)
    q.external?.(null)
  }
  function detach(q,at,force=1,fall=false){
    if(!q||q.broken||q.immune)return
    const cut=!!q.grid,level=q.level
    if(!restoring&&!cut&&q.p)sky.open(q,temp.set(q.X,q.Y,q.Z),q.kind==='roof'?q.w*q.d:(q.axis?q.d:q.w)*q.H)
    q.broken=q.box.disabled=true;q.health=q.section=0;q.queued=false
    if(cut)courses.discard(q)
    fx.erase(q)
    if(q.curtains20&&!restoring)for(const flag of q.curtains20)flag.launch(at,force)
    counters.broken++
    if(q.kind==='sack')counters.sacks++
    if(wide(q))counters.decks++
    if(q.kind==='pane')counters.windows++
    if(q.kind==='panel')counters.walls++
    const separated=!restoring&&splits.fracture(q,at,force,fall)
    const solid=!separated&&(q.box.wagon29||fall&&wide(q)||['leaf','furniture','item','sack','lamp','riser','beam','iron','shutter20'].includes(q.kind))&&!cut
    if(solid&&!restoring&&(q.records.length||q.external)){
      fx.drop(q,at,force,q.external);q.air=true
    }else hide(q)
    if(!restoring){
      const center=temp.set(q.X,q.Y,q.Z)
      if(q.kind==='pane'){
        fx.shatter(q,at)
        site.onGlass19?.(center)
      }else if(!solid&&!separated&&!q.decor){
        const n=min(24,max(4,ceil(q.weight*21)))
        const bias=q.material==='oak'?1.39:1
        for(let j=0;j<n;j++){
          const seed=q.id*391+j
          sample.set(q.X+q.W*(random(seed)-.5),q.Y+q.H*(random(seed+67)-.5),q.Z+q.D*(random(seed+129)-.5))
          fx.throwPiece(sample,(.089+random(seed+44)*.262)*bias,at,force,q.material,q.color,j<2&&q.weight>.193)
        }
        if(q.weight>.06)fx.fog(center,min(2.41,1.11+q.weight),2)
      }
      if(fall&&q.weight>.12)site.onDebris19?.(center,.83,q.box.strike==='timber')
    }
    touch(q)
    if(q.children)for(const ch of q.children)detach(ch,at,force*.736,true)
    if(q.pierLoad27){
      const {base,legs}=q.pierLoad27
      if(!base.broken&&legs.filter(b=>b.broken).length>=2)detach(base,at,force*.838,true)
    }
    if(q.arch29||q.fan29)unseat29(q,at,force,pending)
    if(q.carries27)for(const next of q.carries27)if(!next.broken)detach(next,at,force*.741,true)
    if(q.stack)for(const a of q.stack){
      if(a.broken||a.Y<=q.Y+.107)continue
      const supported=q.stack.some(k=>!k.broken&&!k.queued&&k.Y>a.Y-.337&&k.Y<a.Y-.14&&hypot(k.X-a.X,k.Z-a.Z)<.644)
      if(!supported)pending(a,.082+.064*(a.Y-q.Y),at,.52)
    }
    if(q.kind==='floor'&&q.p){
      const p=q.p
      for(const object of p.furniture){
        if(object.broken||object.level!==level+1)continue
        if(abs(object.x-q.x)<q.w*.5&&abs(object.z-q.z)<q.d*.5)pending(object,.024,at,.38)
      }
    }
  }
  function pierce(part,at,radius,power,shell){
    if(!part||part.broken||part.immune)return
    const isPane=part.kind==='pane'
    if(part.kind==='panel'||wide(part)){
      const prev=!!part.grid
      if(!courses.punch(part,at,radius,power,shell))return
      if(!prev)counters.surface++
      touch(part)
      if(part.health<.073||part.grid.live.length-part.grid.missing<1.5)detach(part,at,power)
    }else detach(part,at,isPane?.64:power)
  }
  function weight(p,level){
    const cap=[0,0,0,0],maxCap=[0,0,0,0]
    for(const post of p.bearings){
      if(post.level!==level)continue
      const j=post.axis*2+Number(post.side>0),w=post.axis?post.d:post.w
      maxCap[j]+=w
      cap[j]+=w*standing25(post)
    }
    let sum=0
    for(let i=0;i<4;i++){cap[i]=cap[i]/(maxCap[i]||1);sum+=cap[i]}
    return {cap,mean:sum*.25}
  }
  function check(p,at){
    // A partition does not hold up a building. Transfer the floor/roof
    // load only to the surviving cross sections of its bearing piers.
    for(let level=0;level<p.levels;level++){
      const {cap,mean}=weight(p,level)
      const fallen=p.decks.filter(d=>d.level===level-1&&(d.broken||d.queued))
      const lost=f=>fallen.some(d=>abs(d.x-f.x)<d.w*.5+.036&&abs(d.z-f.z)<d.d*.5+.036)
      const floors=p.decks.filter(d=>d.level===level)
      const path=bay25(p,level)
      const dropAll=mean<.273||mean<.418&&min(cap[0],cap[1])<.083&&min(cap[2],cap[3])<.136
      for(const d of floors){
        if(d.broken||d.queued)continue
        const k=d.z<0?0:1,j=d.x<0?2:3
        const whole=.49*cap[k]+.34*cap[j]+.17*mean
        const strength=.774*(path.get(d)??whole)+.226*whole
        const limit=d.lip?.373:d.kind==='roof'?.323:.356
        if(dropAll||strength<limit||d.health<.254||lost(d)){
          counters.cascades++
          const gap=hypot(d.X-at.x,d.Z-at.z)
          const wait=.078+.128*min(1,strength/limit)+.031*min(5,gap)+.038*random(d.id*64)+level*.155
          pending(d,wait,at,.702+.254*(1-strength))
        }
      }
      const sweep=dropAll||floors.every(d=>d.queued||d.broken)
      for(const q of p.parts){
        if(q.broken||q.queued||q.level!==level||wide(q)||q.kind==='tread'||q.kind==='rail')continue
        if(q.kind==='lamp'){
          const dropped=floors.some(d=>(d.queued||d.broken)&&abs(d.x-q.x)<d.w*.5&&abs(d.z-q.z)<d.d*.5)
          if(dropped)pending(q,.14+level*.16,at,.49)
        }
        if(q.kind==='furniture'||q.kind==='item'||q.kind==='riser')continue
        const failed=lost(q)
        if(sweep||failed||q.kind==='beam'&&cap[q.axis*2+Number(q.side>0)]<.021){
          pending(q,.047+.139*random(q.id)+level*.164,at,.71)
        }
      }
    }
  }
  function checkSettled(){
    // A beam may already be resting on masonry hit in the next salvo.
    // Walk the support chain from the ground up and wake loose bodies.
    const sorted=[...settled].sort((a,b)=>a[1].bound.min.y-b[1].bound.min.y)
    for(const [q,entry] of sorted){
      const box=entry.bound
      const low=box.min.y
      if(low<.134)continue
      const candidates=area.grid19.query(box.min.x,box.min.z,box.max.x,box.max.z)
      let valid=false
      for(const b of candidates){
        if(b===box||b.disabled||b.rayOnly||b.walkOnly19||b.max.y<low-.148||b.min.y>=low+.056)continue
        if(b.max.x<=box.min.x-.02||b.min.x>=box.max.x+.02||b.min.z>=box.max.z+.02||b.max.z<=box.min.z-.02)continue
        valid=true;break
      }
      if(valid)continue
      box.disabled=true;settled.delete(q)
      q.air=true;fx.areaContact(entry.pos)
      fx.drop(q,entry.pos,.224,q.external,entry)
    }
    fx.releaseUnsupported()
  }
  function flush(at){
    if(!dirty)return
    for(const p of think){
      check(p,at)
      p.needsLight19=true;clock.set(p,time+.093)
    }
    if(think.size||work.size||settled.size)checkSettled()
    if(skyline27.size)skyChange27()
    think.clear();dirty=false
    // Holes affect the collision grid as soon as they are made. Upload
    // their final visible state once per game tick, even for a salvo.
    paint21=true
    counters.revision++;site.signal19?.(at)
  }
  function partAt(at){
    let best=null,d=.17
    const a=area.grid19.query(at.x-.24,at.z-.24,at.x+.24,at.z+.24)
    for(const b of a){
      if(b.disabled||!b.part19||b.part19.immune||b.walkOnly19)continue
      const r=b.distanceToPoint(at)
      if(r<d){d=r;best=b.part19}
    }
    return best
  }
  function shot(at,dir,b=null){
    const q=b?.part19||partAt(at)
    if(!q||q.broken||q.immune)return false
    counters.shots++
    if(q.kind==='pane'||q.kind==='lamp'){
      pierce(q,at,.1,.48,false)
    }else{
      const w=q.box.strike==='timber',s=q.kind==='sack'
      const same=q.lastShot&&q.lastShot.distanceToSquared(at)<.104
      q.erosion=(same?q.erosion:0)+(w?.44:s?.14:.19)
      q.lastShot??=new V();q.lastShot.copy(at)
      if(!s)fx.mark(at,q,dir)
      // The exposed sleeper can scar under small arms. It still has
      // the rail and the inner course behind it until shell damage.
      if(q.laminated28)q.erosion=min(q.erosion,.73)
      else if(q.erosion>(q.strength||1)||q.material==='linen'){
        q.erosion=0
        pierce(q,at,w?.189:.147,.478,false)
      }else if(q.kind==='sack'&&q.bag){
        q.bag.tint.multiplyScalar(.957)
        q.external?.(null)
      }
    }
    flush(at);return true
  }
  function blast(at,power=1){
    counters.blasts++
    const radius=3.26*power
    const list=area.grid19.query(at.x-radius,at.z-radius,at.x+radius,at.z+radius)
    work.clear()
    const barriers=gather25(list,at,radius)
    // A second impact can loosen a lodged timber or a toppled cabinet.
    // A directed impulse starts at its saved pose, never its old socket.
    let woken=0
    for(const [part,entry] of settled){
      const d=entry.bound.distanceToPoint(at)
      if(d>radius*.741||entry.bound.disabled)continue
      const gain=power*max(.14,1-d/(radius*.809))*shelter25(barriers,at,entry.pos,part)
      if(gain<.272)continue
      entry.bound.disabled=true;settled.delete(part)
      part.air=true;entry.kick20=true
      fx.drop(part,at,gain,part.external,entry)
      dirty=true;woken++
    }
    if(woken)fx.detail.relaunched=(fx.detail.relaunched||0)+woken
    for(const b of list){
      if(b.disabled||!b.part19||b.walkOnly19||b.part19.immune||b.part19.broken)continue
      if(b.distanceToPoint(at)<=radius)work.add(b.part19)
    }
    for(const q of work){
      if(q.broken)continue
      // The footprint is a sphere-plane intersection centred on this
      // actual impact, not a stored hole at the middle of the building.
      closest(q,at,pivot)
      const d=pivot.distanceTo(at)
      const soft=thin(q)
      let R=(q.kind==='pane'?3.06:q.kind==='lamp'?2.18:q.kind==='sack'?1.638:q.kind==='furniture'?1.38:
        q.kind==='panel'?1.656:wide(q)?1.52:q.kind==='tread'?1.417:1.39)*power/sqrt(q.strength||1)
      if(soft)R=min(radius,R)
      if(d>=R)continue
      const transmission=shelter25(barriers,at,pivot,q)
      R*=sqrt(transmission)
      if(d>=R)continue
      if(q.kind==='tread'||q.kind==='rail'){
        if(d<1.08*power&&q.frame)detach(q.frame,at,.7,true)
        continue
      }
      const intensity=clamp((1-d/(R+.45))*1.28,.396,1.44)*transmission
      const rad=sqrt(max(0,R*R-d*d))
      if(soft||rad>.139)pierce(q,pivot,rad,intensity,true)
    }
    if(!dirty)return false
    fx.nearby(at);fx.fog(at,1.31*power,4)
    flush(at);return true
  }
  function settleObject(q,xyz,quat){
    const object={pos:xyz,rot:quat}
    if(q.records.length){
      delta.makeTranslation(-q.X,-q.Y,-q.Z)
      mat.compose(xyz,quat,scale).multiply(delta)
      for(const doc of q.records){
        doc.batch.mesh.frustumCulled=false
        fabric.write(doc,delta.multiplyMatrices(mat,doc.matrix))
      }
    }
    if(q.external)q.external(object)
    const w=q.W,h=q.H,d=q.D
    const range=new B(new V(-w/2,-h/2,-d/2),new V(w/2,h/2,d/2)).applyMatrix4(mat.compose(xyz,quat,scale))
    const box=range.getSize(measure)
    // A plate laid almost flat can still be walked on. Soft fragments
    // cannot make a mission-critical cart lane permanently impassable.
    const lane=[-16,-8,0,8,16].some(v=>abs(xyz.x-v)<1.29+box.x*.5)
    range.rayOnly=(lane||q.kind==='lamp'||q.kind==='item'||q.kind==='sack'||q.kind==='beam'||q.kind==='leaf')&&range.max.y<.751
    if(lane||q.kind==='riser')range.rayOnly=true
    range.debris19=true;range.strike=q.box.strike
    const inverse=mat.clone().invert(),local=q.box.clone().translate(new V(-q.X,-q.Y,-q.Z))
    const ray=new T.Ray(),point=new V(),to=mat.clone()
    range.surfaceTrace=(input,hit)=>{
      ray.copy(input).applyMatrix4(inverse)
      if(!ray.intersectBox(local,point))return false
      hit.copy(point).applyMatrix4(to)
      return true
    }
    area.boxes.push(range)
    if(!range.rayOnly)area.solids.push(range)
    area.grid19.add(range,!range.rayOnly)
    const entry={bound:range,pos:xyz.clone(),rot:quat.clone()}
    settled.set(q,entry)
    if(!restoring&&fx.active.length>1)fx.bed(range,entry,q)
  }
  site.onRest19=item=>{
    if(!item.part)return
    const q=item.part
    q.air=false
    if(item.pos.y>q.Y+1.43||item.pos.y<-.3||!Number.isFinite(item.pos.x+item.pos.y+item.pos.z)){
      hide(q);return
    }
    settleObject(q,item.pos,item.rot)
  }
  function update(dt,night){
    time+=dt
    for(let j=queue.length-1;j>=0;j--){
      const a=queue[j]
      if(a.q.broken){queue.splice(j,1);continue}
      if(a.at>time)continue
      if(!a.q.broken)detach(a.q,a.source,a.power,true)
      queue.splice(j,1)
      if(!queue.length||j===0)flush(a.source)
    }
    if(dirty)flush(temp.set(0,0,0))
    if(!queue.length)for(const [p,after] of clock)if(time>=after){
      site.relight19?.(p);clock.delete(p)
    }
    if(paint21){paint21=false;courses.draw()}
    fx.step(dt,night);if(site.flags20)for(const flag of site.flags20)flag.update(dt)
    fabric.flush();splits.flush();cover.flush()
  }
  function snapshot(){
    const data={version:1,broken:[],cuts:[],at:[],used:[],queue:[],wear:[],air:fx.archive(),splits20:splits.snapshot()}
    if(site.flags20)data.flags20=site.flags20.map(flag=>flag.save())
    for(const q of parts){
      if(q.erosion>0||q.bag&&!q.bag.tint.equals(q.tint)){
        data.wear.push([q.id,q.erosion||0,...(q.lastShot?.toArray()||[0,0,0]),...(q.bag?.tint.toArray()||[])])
      }
    }
    for(const q of mark){
      if(q.broken)data.broken.push(q.id)
      else if(q.grid)data.cuts.push([q.id,...courses.snapshot(q)])
    }
    for(const [q,k] of settled)data.at.push([q.id,...k.pos.toArray().map(rounded),...k.rot.toArray().map(rounded)])
    for(const task of queue)if(!task.q.broken)data.queue.push([task.q.id,max(0,task.at-time),...task.source.toArray().map(rounded),task.power])
    for(const a of site.caches)if(a.used)data.used.push(a.slot)
    return data
  }
  function restore(data=null){
    if(!mark.size&&!settled.size&&!data&&!counters.shots&&!counters.blasts&&!site.caches.some(a=>a.used)&&!parts.some(q=>q.lastShot))return
    restoring=true;site.epoch19++
    paint21=false;fx.clear();splits.clear();sky.clear();time=0;clock.clear();queue.length=0
    for(const {bound:b} of settled.values())b.disabled=true
    settled.clear()
    for(const table of [area.solids,area.boxes]){
      let j=0;for(const b of table)if(!b.debris19)table[j++]=b
      table.length=j
    }
    for(const q of parts){
      q.lastShot=null;q.eroded=q.erosion=0;q.broken=q.air=q.queued=q.box.disabled=false;q.section=q.health=1
      q.grid=q.fields19=null
    }
    for(const p of plots){p.epoch19=site.epoch19;p.open19=false;p.lightData19=null;p.needsLight19=false;p.lightVersion19=0}
    for(const a of site.caches)a.used=false
    skyline27.clear()
    for(const row of site.shadows27||[])row.cover=12
    mark.clear();think.clear();impacted.clear()
    for(const k of Object.keys(counters))counters[k]=0
    courses.clear();cover.restore();fabric.restore()
    if(data?.version===1){
      for(const n of data.broken||[]){
        const q=parts[n];if(!q||q.immune)continue
        q.box.disabled=q.broken=true;q.health=q.section=0
        mark.add(q);hide(q)
        if(q.p)impacted.add(q.p)
        if(q.hall28){q.hall28.needsLight19=true;clock.set(q.hall28,0)}
      }
      for(const row of data.cuts||[]){
        const q=parts[row[0]]
        if(!q||!q.p||q.broken)continue
        courses.restore(q,row.slice(1));mark.add(q);impacted.add(q.p)
      }
      splits.restore(data.splits20)
      for(const [i,x,y,z,A,B,C,D] of data.at||[]){
        const q=parts[i]||splits.part(i)
        if(!q?.broken)continue
        for(const r of q.records)fabric.toggle(r,true)
        settleObject(q,new V(x,y,z),new T.Quaternion(A,B,C,D).normalize())
      }
      for(const [i,value,x,y,z,r,g,b] of data.wear||[]){
        const q=parts[i]
        if(!q||q.immune)continue
        q.erosion=value;q.lastShot=new V(x,y,z)
        if(q.bag&&Number.isFinite(r+g+b))q.bag.tint.setRGB(r,g,b)
      }
      for(const [i,delay,x,y,z,power] of data.queue||[])pending(parts[i],delay,new V(x,y,z),power)
      for(const n of data.used||[])if(site.caches[n])site.caches[n].used=true
      for(const p of impacted){clock.set(p,0);p.needsLight19=true;p.open19=true}
      for(const q of mark)if(q.shadowBand27)skyline27.add(q.shadowBand27)
      if(skyline27.size)skyChange27()
      counters.broken=data.broken.length;counters.surface=data.cuts.length
    }
    restoring=false;dirty=false
    if(site.school29){
      const d=site.school29.day
      site.changeSchool29(d===0?0:d===1?4:8,d===3)
    }
    area.grid19.rebuild()
    if(data?.version===1)fx.resume(data.air)
    if(site.flags20)site.flags20.forEach((v,i)=>v.reset(data?.flags20?.[i]))
    splits.flush();courses.draw();cover.flush();fabric.flush()
  }
  const summary=()=>({...counters,panels:courses.changed.size,changed:mark.size,affected:impacted.size,
    loose:fx.active.length,queue:queue.filter(a=>!a.q.broken).length,settled:settled.size,contacts:fx.detail.contacts,glass:fx.detail.brokenGlass})
  function relinquish20(p){
    const f=new V(p.x,1.46,p.z)
    for(const part of p.parts)if(!part.broken&&part.kind!=='rail'&&part.kind!=='tread'){
      pending(part,.03+part.level*.207+random(part.id)*.156,f,.62)
    }
  }
  return {blast,shot,update,restore,snapshot,summary,relinquish20,fx,cover,splits,courses,mark,settled,weight,queue,
    get revision(){return counters.revision+settled.size*65536+site.epoch19*0x4000000+(site.changed28||0)*4294967296}}
}
