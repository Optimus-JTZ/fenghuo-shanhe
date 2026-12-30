import {Vector3 as V} from '../vendor/three.module.js'

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const indoor=s=>s==='breach'||s==='last'
const rooftop=s=>s==='roofhold'||s==='raiders'
const lanes=[-16,-8,0,8,16]
const point=(x,z)=>({x,z})

// Expand world solids by half a shoulder. Keep the original street footprint
// as a conservative no-walk area: false openings can appear while walls fall,
// and the bounds for an entire pile of rubble are not a useful foot collider.
function footprints(game,inside){
  const floor=inside||game.place.endsWith('24')||game.place.endsWith('22')||game.place.endsWith('18')||['bridge','luodian','fields','ruins','canal','jiangqiao','taierzhuang','dujiang','floor1','kiln17','lane17','lock17','inland17','north17','river17'].includes(game.place)?0:game.place==='roof'?-24.5:game.ground
  const rects=[]
  for(const b of game.scene.userData.traceGeometry.boxes){
    if(b.rayOnly||b.disabled||b.isEmpty()||b.min.y>floor+1.68||b.max.y<=floor+.16)continue
    if(inside?(b.max.z<.1||b.min.z>7.5):(b.min.z> -6||b.max.z< -33))continue
    rects.push([b.min.x-.34,b.min.z-.34,b.max.x+.34,b.max.z+.34])
  }
  if(inside)for(const [x,z] of [[-4.63,3.79]])
    rects.push([x-.69,z-.69,x+.69,z+.69])
  return rects
}
function corridor(rects,lane,inside){
  const minX=Math.max(-18.83,lane-(inside?3.12:3.28)),maxX=Math.min(18.83,lane+(inside?3.12:3.28))
  const minZ=inside?.79:-31.38,maxZ=inside?6.3:-8.5
  const walls=rects.filter(([x,z,r,b])=>r>minX&&x<maxX&&b>minZ&&z<maxZ)
  function clear(p){
    return p.x>=minX&&p.x<=maxX&&p.z>=minZ&&p.z<=maxZ&&
      !walls.some(([x,z,r,b])=>p.x>=x&&p.x<=r&&p.z>=z&&p.z<=b)
  }
  // Slab test the whole segment; sampling only waypoints cuts corners on
  // columns, the handcart and the western eaves.
  function link(p,q){
    if(!clear(q))return false
    const ix=1/(q.x-p.x||1e-12),iz=1/(q.z-p.z||1e-12)
    for(const a of walls){
      const l=(a[0]-p.x)*ix,r=(a[2]-p.x)*ix,t=(a[1]-p.z)*iz,b=(a[3]-p.z)*iz
      if(Math.max(0,Math.min(l,r),Math.min(t,b))<=Math.min(1,Math.max(l,r),Math.max(t,b)))return false
    }
    return true
  }
  // Sparse visibility graph of exposed corners in one approach sector.
  const corners=[]
  for(const [x,z,r,b] of walls)for(const X of [x-.06,r+.06])for(const Z of [z-.06,b+.06]){
    const p=point(X,Z)
    if(clear(p)&&!corners.some(q=>distance(p,q)<.03))corners.push(p)
  }
  function route(start,end){
    if(link(start,end))return [end]
    const all=[start,end,...corners],n=all.length
    const prev=new Int16Array(n),done=new Uint8Array(n),cost=new Float32Array(n).fill(Infinity)
    cost[0]=0
    for(let step=0;step<n;step++){
      let i=-1,best=Infinity
      for(let j=0;j<n;j++)if(!done[j]&&cost[j]<best){i=j;best=cost[j]}
      if(i<0)return null
      if(i===1){
        const path=[]
        while(i){path.push(all[i]);i=prev[i]}
        return path.reverse()
      }
      done[i]=1
      for(let j=1;j<n;j++)if(!done[j]){
        const d=best+distance(all[i],all[j])
        if(d<cost[j]&&link(all[i],all[j])){cost[j]=d;prev[j]=i}
      }
    }
    return null
  }
  function cover(p){
    return walls.some(([x,z,r,b])=>Math.min(Math.abs(p.x-r),Math.abs(p.x-x))<.68&&p.z<b+.48&&p.z>z-.79)
  }
  return {route,link,clear,cover}
}

export function createApproach(game){
  let seed=1,actors=[],walking=0
  const rooms=footprints(game,true),sectors=new Map()
  let roads=footprints(game,false)
  const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const sample=(a,b)=>a+(b-a)*roll()
  function reset(value){
    seed=value==null?Math.floor(Math.random()*4294967296):Number(value)>>>0
    // Adjacent checkpoint seeds should not all pick the same opening.
    for(let i=0;i<5;i++)roll()
    actors=[]
  }
  function prepare(stage,source){
    actors=[]
    walking=roll()<.5?0:1
    if(!source)return source
    const list=source.map(row=>row.slice())
    // Keep the first sighting consistent with dialogue, preserve identity
    // slots and wave totals. Shuffle pairs of routes, never weapon/AI stats.
    const night=indoor(stage)
    let last=-10
    for(let i=0;i<list.length;i++){
      // Each night pair still uses both NW openings, but either soldier
      // can take the first window. Do not move the daylight opening cue.
      if(i+1<list.length&&roll()<.52&&
        (night?i%2===0:i>0&&list[i+1][1]!==list[i-1][1])){
        const [a,b]=[list[i],list[i+1]]
        list[i]=[a[0],...b.slice(1)];list[i+1]=[b[0],...a.slice(1)]
      }
      const row=list[i]
      row[0]=Math.max(last+(night?.94:.21),row[0]+(i?sample(-.36,.41):sample(-.1,.19)))
      if(night)for(let j=i-1;j>=0;j--)if(list[j][1]===row[1]){row[0]=Math.max(row[0],list[j][0]+1.32);break}
      last=row[0]
    }
    return list
  }
  const origin=new V(),target=new V()
  function visible(q,floor,height,inside){
    target.set(q.x,floor+1.17*height,q.z)
    if(inside){
      for(const [x,z] of [[-5.34,6.33],[-9.16,4.3],[-12.93,3.19],[-6.32,2.8]])
        if(game.sight(origin.set(x,1.623,z),target))return true
    }else{
      const closest=clamp(Math.round(q.x/8)*8,-16,16)
      if(game.sight(origin.set(closest,1.623,.67),target))return true
      for(const x of lanes)if(x!==closest&&Math.abs(x-closest)===8&&game.sight(origin.set(x,1.623,.67),target))return true
    }
    return false
  }
  function district(){
    sectors.clear()
    roads=footprints(game,false)
  }
  function spawn(a,{stage,lane,tx,tz,order,night,ground}){
    const inside=indoor(stage),roof=rooftop(stage)
    const floor=inside?0:roof?-24.5:ground
    const key=(inside?'in':'out')+lane
    if(!sectors.has(key))sectors.set(key,corridor(inside?rooms:roads,lane,inside))
    const sector=sectors.get(key)
    const busy=(p,r)=>actors.some(b=>b.live&&(distance(b.pos,p)<r||distance(b.approach.end,p)<r))
    let path,start,end
    const height=a.profile?.height||1
    const zEnd=inside?tz:tx
    const xEnd=inside?tx:lane
    let lastResort
    for(let attempt=0;attempt<105;attempt++){
      const X=lane+sample(inside?-1.13:-2.19,inside?1.13:2.19)
      const spawn=point(X,inside?.83:sample(-31.18,-27.57))
      if(!sector.clear(spawn)||busy(spawn,.88))continue
      const q=point(xEnd+sample(-1,1)*(inside?1.6:1.94),
        clamp(zEnd+sample(-1,1)*(inside?1.05:2.85),inside?2.24:roof?-24.8:-23.4,inside?6.18:roof?-15:-8.9))
      if(!sector.clear(q)||busy(q,1.04)||distance(q,spawn)<1.55)continue
      const steps=sector.route(spawn,q)
      if(!steps)continue
      lastResort={spawn,q,steps}
      if(!visible(q,floor,height,inside))continue
      start=spawn;end=q;path=steps;break
    }
    if(!path&&lastResort){start=lastResort.spawn;end=lastResort.q;path=lastResort.steps}
    if(!path){
      // Keep the documented lane if all of the alternative landings are
      // occupied. The actor will look for a visible firing position again.
      start=point(lane,inside?.83:-28.71)
      end=point(lane,inside?3.02:-17.78)
      path=sector.route(start,end)||[end]
    }
    const walker=order%2===walking
    const pace=clamp(.55+.24*(a.profile?.tempo||1)+.21*(a.profile?.stride||1),.88,1.1)
    const walk=sample(1.29,1.72)*pace,run=sample(2.98,3.69)*pace
    // Pick a real corner of a cart or wall if reachable and use it as an
    // intermediate stop; otherwise use a clear offset on the straight line.
    if(path.length===1&&distance(start,end)>3.4){
      let middle
      for(let i=0;i<12;i++){
        const f=sample(.29,.68)
        const point1=point(start.x+(end.x-start.x)*f+sample(-1.46,1.46),start.z+(end.z-start.z)*f)
        if(!sector.link(start,point1)||!sector.link(point1,end)||busy(point1,.8))continue
        middle=point1
        if(sector.cover(point1))break
      }
      if(middle)path.unshift(middle)
    }
    a.approach={sector,inside,floor,height,path,start,end,lane,walk,run,walker,index:0,wait:0,stalled:0,
      pause:path.length>1&&roll()<.68?sample(.33,1.03):0,recheck:sample(1.2,2.06),sidestep:sample(3.3,6.5),reroutes:0}
    a.pos.set(start.x,inside?-.24:floor,inside?-.76:start.z)
    a.tx=end.x;a.tz=end.z;a.speed=walker?walk:run;a.cover=false
    actors.push(a)
  }
  function relocate(a,p,b,blocked){
    const {inside,lane,sector,floor,height}=b
    for(let i=0;i<(blocked?32:8);i++){
      const q=point(lane+sample(-2.35,2.35),inside?sample(1.85,5.68):sample(-22.5,-14.45))
      if(distance(q,a.pos)<.74||distance(q,a.pos)>(blocked?13.7:2.85)||!sector.clear(q))continue
      if(actors.some(o=>o!==a&&o.live&&(distance(o.pos,q)<1.08||distance(o.approach.end,q)<1.08)))continue
      if(!visible(q,floor,height,inside))continue
      if(!blocked&&(!sector.link(a.pos,q)||!game.sight(p.pos,target)))continue
      const path=sector.route(a.pos,q)
      if(!path)continue
      b.end=q;b.index=0;b.path=path;b.pause=0;b.reroutes++
      a.tx=q.x;a.tz=q.z;return
    }
  }
  function move(a,dt,p,stage){
    const b=a.approach
    a.pos.y=b.floor;a.cover=false
    if(b.wait>0){b.wait-=dt;a.speed=0;a.cover=true;return 0}
    const q=b.path[b.index]
    if(!q){
      a.speed=0
      b.recheck-=dt;b.sidestep-=dt
      if(b.recheck<=0){
        b.recheck=sample(1.1,1.8)
        const blocked=!visible(a.pos,b.floor,b.height,b.inside)
        if(blocked||b.sidestep<=0&&b.reroutes<2){
          b.sidestep=sample(3.8,7.4)
          relocate(a,p,b,blocked)
        }
      }
      return 0
    }
    const d=distance(a.pos,q)
    if(d<.007){
      b.index++
      if(b.index===1){b.wait=b.pause;b.pause=0}
      return 0
    }
    const accelerate=b.index>0
    const wanted=(b.walker!==accelerate?b.walk:b.run)
    const pace=Math.min(wanted,Math.max(.78,a.speed+dt*9.8))
    const step=Math.min(d,pace*dt)
    const dx=(q.x-a.pos.x)/d,dz=(q.z-a.pos.z)/d
    const to=point(a.pos.x+dx*step,a.pos.z+dz*step)
    for(const other of actors){
      if(!other.live||other===a||other.approach.inside!==b.inside)continue
      const gap=distance(other.pos,to)
      if(gap>=.74||gap>=distance(other.pos,a.pos))continue
      // Allow the leading soldier to clear a narrow opening. If the
      // obstruction persists, find a different visible destination.
      b.stalled+=dt
      if(b.stalled>.47){
        const old=b.end
        relocate(a,p,b,true)
        if(old!==b.end)b.stalled=0
      }
      a.speed=0;return 0
    }
    b.stalled=0
    a.pos.x=to.x;a.pos.z=to.z;a.speed=step/dt
    return Math.min(1,a.speed/1.12)
  }
  return {reset,prepare,spawn,move,district}
}
