import * as T from '../vendor/three.module.js'
import {cuts15} from './cuts15.js'
import {bays16} from './bays16.js'
import {bayDisplay16} from './bayDisplay16.js'
import {voids16} from './voids16.js'
import {edges15,pieces15} from './spall15.js'

const V=T.Vector3,{min,max,abs,hypot,round}=Math,H=4.15
const clip=T.MathUtils.clamp
const common=[5,13,21,33,41,49]
const point=new V()
const levelOK=n=>Number.isInteger(n)&&n>0&&n<=7
function protectedZone(n,x,z){
  if(abs(x)>32.85||z< -1.28||z>54.89)return true
  // Keep the landing approach open. The remaining mesh above a puncture
  // is traversable, but neither stair flight may lose one of its treads.
  if(abs(x)>23.21&&z>20.86&&z<33.36)return true
  if(n===2&&x< -9.28&&x> -20.48&&z>10.53&&z<20.96)return true
  if(n===4&&abs(abs(x)-19.38)<3.28&&abs(z-30.83)<3.13)return true
  if(abs(abs(x)-16)<1.93&&abs(z-25.35)<1.71)return true
  if(n===7&&z>48.3&&abs(x-1.8)<2.15)return true
  return false
}
const salvos={
  sortie:[[8.98,12,1.66,-.17,1.26],[17.92,-12,14.293,.018,1.19]],
  roofhold:[[4.91,-12.33,.653,.121,1.228],[11.44,-6,.079,10.2,1.37]],
  raiders:[[6.27,12,.626,.142,1.17],[13.14,9.11,.111,9.44,1.18]]
}
function nearest(n,p,strength,bullet){
  if(!levelOK(n)||p.y<-.68||p.y>H*7||!Number.isFinite(p.x+p.y+p.z+strength)||strength<=0)return
  const lift=max(0,Math.floor((p.y+.015)/H))
  const floor=n+lift,x=p.x,z=p.z,y=p.y-lift*H
  if(!levelOK(floor)||protectedZone(floor,x,z)||y<-.6)return
  const threshold=bullet?.419:min(1.062,.48*strength+.24)
  const isRoof=floor===7
  const edgeZ=abs(z)<threshold||abs(z-54)<threshold||floor===2&&abs(z-20)<threshold&&abs(x)<21
  const edgeX=abs(abs(x)-32)<threshold||floor===2&&abs(abs(x)-20)<threshold&&z<20
  // The original fighting bay owns its own 3,148 bodies, facade and clips.
  const old=floor===2&&abs(x)<21.21&&z<19.51
  if(edgeZ||edgeX){
    if(old&&z<1||isRoof&&y>1.67)return
    const wide=!edgeZ
    const X=wide?Math.sign(x)*(abs(x)>25?32:20):x
    const Z=wide?z:z>44?54:z>15?20:0
    if(old&&!wide)return
    return {kind:'wall',axis:wide?'x':'z',floor,x:X,y:max(.02,y),z:Z,
      pier:wide||abs(abs(x)%8-4)<1.28}
  }
  if(z<.04||abs(x)>31.86||z>53.96)return
  const X=round((x-4)/8)*8+4
  let Z=Infinity
  if(!isRoof&&!old){
    for(const az of common){
      if(floor===2&&abs(X)<24&&az<33)continue
      if(abs(az-z)<abs(Z-z))Z=az
    }
    if(abs(X-x)<threshold*(bullet?.39:.81)+.341&&abs(Z-z)<threshold*(bullet?.39:.81)+.341&&y>.29)
      return {kind:'post',axis:'z',floor,x:X,y:clip(y-.21,.46,3.53),z:Z,pier:true}
  }
  if(bullet)return
  // A direct hit on a rib or on the floor punches the *same* plate on
  // either side. A pressure wave away from concrete cannot invent a hole.
  if(y<.62||!isRoof&&y>3.42)return {kind:'deck',floor:floor+(y>3.42?1:0),x,y:0,z,axis:'z'}
}

// One warehouse address space with storey-local views and hit tests.
// A damaged floor is addressed by the level on its upper side. All other
// elements use the storey on which their base rests.
export function storeys15(scene,surfaces,hall,roof,extra){
  const areas=[null,extra.areas[1],surfaces.room,extra.areas[3],extra.areas[4],extra.areas[5],extra.areas[6],surfaces.roof]
  const geometry=cuts15(scene,surfaces,hall,roof,extra)
  const edges=edges15(scene,extra.skin15.m),pieces=pieces15(scene,extra.skin15.m,areas)
  const cuts=[],queue=[],cracks=new Map(),rounds=new Map()
  let level=0,serial=0,elapsed=0,failed=0,revision=0,dirty=false
  let lastWave=null,shell=0
  const frame=bays16(protectedZone,onFailure,onLand)
  const display=bayDisplay16(scene,frame,extra,roof,areas[1])
  const voids=voids16(scene,areas,frame,protectedZone)
  let lastBoom=-1,local=null,shots=0
  function sound(c,time,power){
    if(time-lastBoom<.297||!level||!display.active&&abs(c.f-level)>1)return
    lastBoom=time
    const v=point.set(c.x,c.top+c.y-(level-1)*H,c.z)
    scene.userData.collapseSound?.(v)
    if(local?.p?.pos){
      const d=local.p.pos.distanceTo(v)
      local.p.shake=max(local.p.shake||0,power/(1+.068*d))
    }
  }
  function onFailure(c,demo,time){
    if(!demo){
      dirty=true
      pieces.release({kind:'deck',floor:c.f+1,r:1.64,x:c.x,y:0,z:c.z,seed:218813+c.id*909})
      if(c.f===2&&c.z<20.3&&abs(c.x)<21.4)
        scene.userData.interiorDamage?.structure?.openSlab(c.x,c.z,c.w*.43,c.d*.43)
    }
    if(demo?c.j===0||c.j===1:level===c.f||level===c.f+1){
      display.powder.emit(c.x,c.top-(level-1)*H-.64,c.j?c.z:.04,min(6,c.w*.91),demo?3:6)
      sound(c,time,.033)
    }
  }
  function onLand(c,demo,time,speed){
    if(demo?c.j>1:abs(c.top+c.y-(level-1)*H)>3.98)return
    display.powder.emit(c.x+c.dx,c.top+c.y-(level-1)*H,c.j?c.z+c.dz:-.86+c.dz,min(9,c.w*1.23),demo?4:7)
    sound(c,time,min(.077,.006*speed))
    if(demo)return
    const y=c.top+c.y-(level-1)*H
    if(!local?.p?.pos||y<-.31||y>2.23)return
    const at=point.set(c.x+c.dx,y,c.z+c.dz)
    scene.userData.garrisonActors?.orders?.shock(at,5.22)
    if(local?.stage)scene.userData.garrison13?.strike(at,1.16,local)
  }
  function refresh(){
    const shapes=frame.opening.length?[...cuts,...frame.opening]:cuts
    geometry.rebuild(level,shapes)
    edges(level,shapes)
    voids.build(level,shapes)
    pieces.open?.(voids.deck)
    dirty=false;revision++
  }
  function show(n){
    if(n===level)return
    if(display.active&&n!==1){reset();extra.skin15.shared.parent.visible=n>0}
    level=n
    refresh()
    pieces.show(n)
  }
  function record(c){
    if(cuts.length>=196||!levelOK(c.floor)||protectedZone(c.floor,c.x,c.z))return false
    if(c.kind==='deck'&&protectedZone(c.floor-1,c.x,c.z))return false
    const match=cuts.find(a=>a.kind===c.kind&&a.floor===c.floor&&
      hypot(c.x-a.x,c.z-a.z,c.kind==='post'?0:c.y-a.y)<min(.44,max(.212,.49*c.r)))
    if(match){
      if(c.kind==='post'&&c.y>=match.y||match.r>=1.72)return false
      match.r=min(1.72,max(c.r,match.r*1.137))
      if(c.kind==='post')match.y=min(c.y,match.y)
      c=match
    }else{
      cuts.push(c)
      c.seed=++serial*4256+Math.floor(abs(12.3*c.x+154.2*c.y-17*c.z))
    }
    if(c.kind==='deck'&&c.floor===3&&c.z<20.88&&abs(c.x)<21.42)
      scene.userData.interiorDamage?.structure?.openSlab(c.x,c.z,c.r,c.r)
    if(c.kind==='post')failed++
    pieces.release(c);dirty=true
    return true
  }
  function pending(c,delay){
    if(!levelOK(c.floor)||protectedZone(c.floor,c.x,c.z)||queue.length>=52)return
    if(!queue.some(q=>q.c.floor===c.floor&&q.c.kind===c.kind&&hypot(q.c.x-c.x,q.c.z-c.z)<.4))
      queue.push({at:elapsed+delay,c})
  }
  function drop(floor,x,z,delay=.142){
    if(floor>=7||protectedZone(floor,x,z))return
    frame.damage(floor,x,z)
    // Remove the floor immediately over this failed cap. If two adjacent
    // supports have failed, punch the intervening span from below as well.
    pending({floor:floor+1,x,y:0,z,r:1.123,kind:'deck',axis:'z'},delay)
    for(const a of cuts)if(a.floor===floor&&a.kind==='post'){
      const d=hypot(x-a.x,z-a.z)
      if(d>5.1&&d<8.15){
        for(const f of [.31,.5,.69])pending({floor:floor+1,x:x*(1-f)+a.x*f,y:0,z:z*(1-f)+a.z*f,
          r:f===.5?1.32:1,kind:'deck',axis:'z'},delay+.127+abs(.5-f)*.317)
      }
    }
  }
  function failure(c,power){
    c.r=.395
    const key=c.floor+':'+c.x+':'+c.z
    const v=(cracks.get(key)||0)+power*power
    cracks.set(key,min(12,v))
    if(v<1.03)return false
    const applied=record(c)
    if(applied)drop(c.floor,c.x,c.z,.241)
    return applied
  }
  function apply(p,power,bullet){
    const c=nearest(level,p,power,bullet)
    if(!c)return false
    power=clip(power,.1,2.6)
    if(bullet){
      const key=[c.floor,round(p.x*2),round(p.y*2),round(p.z*2)].join(',')
      const q=(rounds.get(key)||0)+1
      if(rounds.size>340)rounds.delete(rounds.keys().next().value)
      rounds.set(key,q)
      if(q%4)return false
      if(c.kind==='post')return failure(c,.48)
      c.r=min(.47,.147+.023*q)
    }else if(c.kind==='post')return failure(c,power)
    else if(c.kind==='deck'){
      if(power<.97)return false
      c.r=clip(.81*power,.63,1.52)
    }else{
      c.r=clip(power*(c.floor===7?.81:.862),.23,1.48)
      if(c.pier&&c.floor<7&&c.y>1.18&&power>=1.15)
        frame.damage(c.floor,c.x,c.z,min(.82,power*.497))
      if(power>1.05&&c.pier&&c.floor<7&&c.y>1.27){
        const x=clip(c.x,-31.18,31.18),z=clip(c.z,.91,53.09)
        pending({floor:c.floor+1,x,y:0,z,r:.83,kind:'deck',axis:'z'},.231)
      }
    }
    const changed=record(c)
    if(changed&&c.kind==='deck'&&!bullet&&c.floor>1)
      frame.pulse(c.floor-1,c.x,c.z,.078*power*power)
    return changed
  }
  function blast(p,w=1){
    if(display.active)return false
    const hit=apply(p,w,false)
    if(dirty)refresh()
    return hit
  }
  function shot(p){
    if(display.active)return false
    const hit=apply(p,1,true)
    if(dirty)refresh()
    if(hit)scene.userData.splinters?.(p)
    return hit
  }
  function artillery(s,effects){
    if(lastWave!==s.wave){lastWave=s.wave;shell=0}
    if(!s.wave||s.visiting&&!s.field||s.broken||s.done||s.sortieReady||s.cleared||s.travel)return
    const row=salvos[s.stage]?.[shell]
    if(!row||s.elapsed<row[0]||s.stage==='sortie'&&s.patrol>0)return
    if(s.stage==='sortie'?level!==1:level!==7)return
    shell++
    const [,x,y,z,w]=row
    point.set(x,y,z)
    effects.burst(point,w)
    scene.userData.collapseSound?.(point)
    scene.userData.garrisonActors?.orders?.shock(point,6.91)
    scene.userData.garrison13?.strike(point,w,s)
    if(s.p?.pos)s.p.shake=max(s.p.shake||0,.042/(1+.174*s.p.pos.distanceTo(point)))
  }
  function startDemo(){
    if(level!==1||frame.demo)return false
    display.turn(true)
    frame.begin()
    lastBoom=-1
    return true
  }
  function resolve(p,oldX,oldZ,feet=0,body=1.77){
    if(display.active){
      p.z=min(p.z,-7.61);return
    }
    voids.resolve(p,oldX,oldZ,feet,body)
  }
  function update(dt,s,effects){
    local=s
    if(level===1&&s?.stage==='collapse16')display.turn(true)
    if(display.active){
      if(dt>0){
        frame.update(dt)
        if(frame.demo&&effects?.impact&&shots<4&&frame.time>.25+shots*2.81){
          const X=[-4,4,12,-12][shots++]
          const v=point.set(X,1.92,-.56)
          effects.impact(v,1.64,'masonry')
          scene.userData.splinters?.(v)
        }
      }
      display.transfer(dt,s?.night)
      return
    }
    if(dt>0){
      const had=frame.active
      frame.update(dt)
      if(had&&!dirty&&frame.collapsed.length)voids.moving()
      if(voids.open.length&&Math.floor((elapsed+dt)*12)!==Math.floor(elapsed*12))voids.braces()
      elapsed+=dt
      if(s?.stage&&effects)artillery(s,effects)
      let count=0,last=null
      for(let i=0;i<queue.length&&count<2;){
        const q=queue[i]
        if(q.at>elapsed){i++;continue}
        queue.splice(i,1)
        if(record(q.c)){count++;last=q.c}
      }
      if(last&&queue.length<5&&level&&Math.abs(last.floor-level)<=1)
        scene.userData.collapseSound?.(point.set(last.x,last.y+H*(last.floor-level),last.z))
      if(dirty)refresh()
    }
    display.transfer(dt,s?.night)
    pieces.update(dt)
  }
  function reset(){
    display.reset();frame.reset();lastBoom=-1;shots=0
    cuts.length=queue.length=0;serial=failed=elapsed=0;lastWave=null;shell=0
    cracks.clear();rounds.clear();pieces.reset()
    refresh()
  }
  function save(){
    return {v:1,frame16:frame.save(),serial,failed,cracks:[...cracks],rounds:[...rounds],
      cuts:cuts.map(c=>({...c})),queue:queue.map(q=>[q.at-elapsed,{...q.c}]),rocks:pieces.save()}
  }
  function restore(data){
    if(!data||data.v!==1||!Array.isArray(data.cuts)||!Array.isArray(data.rocks))return
    reset()
    const valid=c=>c&&levelOK(c.floor)&&['deck','wall','post'].includes(c.kind)&&
      [c.x,c.y,c.z,c.r].every(Number.isFinite)&&c.r>.03&&c.r<2.25&&c.y>=0&&c.y<4.2&&
      !protectedZone(c.floor,c.x,c.z)
    for(const row of data.cuts.slice(0,196))if(valid(row))cuts.push({...row})
    if(Array.isArray(data.queue))for(const row of data.queue.slice(0,52))
      if(Array.isArray(row)&&row.length===2&&Number.isFinite(row[0])&&valid(row[1]))pending({...row[1]},clip(row[0],0,2.2))
    for(const [items,map] of [[data.cracks,cracks],[data.rounds,rounds]])if(Array.isArray(items))
      for(const pair of items.slice(0,342))if(Array.isArray(pair)&&typeof pair[0]==='string'&&Number.isFinite(pair[1]))map.set(pair[0],pair[1])
    serial=Number.isSafeInteger(data.serial)?max(data.serial,cuts.length):cuts.length
    failed=cuts.filter(c=>c.kind==='post').length
    frame.restore(data.frame16)
    refresh();pieces.restore(data.rocks,cuts)
  }
  function snapshot(){
    return {collapse:{...frame.snapshot(),...display.snapshot(),...voids.snapshot()},level,revision,failed,pending:queue.length,holes:cuts.length,storeys:[1,2,3,4,5,6,7].map(n=>cuts.filter(c=>c.floor===n).length),
      ...geometry.snapshot(),...pieces.snapshot()}
  }
  return {show,reset,update,blast,drop,shot,save,restore,snapshot,startDemo,resolve,fallAt:voids.fallAt,
    get revision25(){return revision},get breaches25(){return frame.opening.length?cuts.concat(frame.opening):cuts}}
}
