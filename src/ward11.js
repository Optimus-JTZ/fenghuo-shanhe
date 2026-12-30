import {Vector3} from '../vendor/three.module.js'

// The casualty stays on the protected side throughout the interruption,
// the dressing and the second attack. The label, hands and audio share him.
export const station=new Vector3(-13.96,.62,14.06)
export const patient=()=>[station.x,station.z,.91]
export const atStation=a=>a.id===1&&a.injured&&a.pos.x===station.x&&a.pos.z===station.z
export function reachable(game,p){
  if(!p.grounded||p.foot>.15||Math.hypot(p.pos.x-station.x,p.pos.z-station.z)>1.78)return false
  return game.sight(p.pos,station)
}

// A small reverse flood follows the same walkable footprint as the player.
// Rebuild only on stage or cover changes. Corner cutting is forbidden.
export function guideThroughWard(game){
  const spacing=.16,width=401,rows=339,n=width*rows
  const route=new Int32Array(n),queue=new Int32Array(n)
  const x=i=>(i%width)*spacing-32,z=i=>Math.floor(i/width)*spacing
  const dir=[1,width,-1,-width,width+1,width-1,1-width,-1-width]
  let lastTarget,lastChange,lastPos=new Vector3(100,0,100),answer
  function build(dest){
    route.fill(-2)
    for(const b of game.contactArea.solids){
      if(b.disabled||b.rayOnly||b.max.y<=.005||b.min.y>=1.77)continue
      const left=Math.max(0,Math.ceil((b.min.x+32-.323)/spacing))
      const right=Math.min(width-1,Math.floor((b.max.x+32+.323)/spacing))
      if(right<left)continue
      for(let r=Math.max(0,Math.ceil((b.min.z-.323)/spacing));r<=Math.min(rows-1,Math.floor((b.max.z+.323)/spacing));r++)
        route.fill(-1,r*width+left,r*width+right+1)
    }
    const goal=Math.round(dest.z/spacing)*width+Math.round((dest.x+32)/spacing)
    let tail=1;queue[0]=goal;route[goal]=goal
    for(let i=0;i<tail;i++){
      const id=queue[i]
      for(const d of dir){
        const j=id+d
        if(route[j]!==-2||x(j)<-31.34||x(j)>31.34||z(j)<.62||z(j)>53.32)continue
        if(Math.abs(d)>1&&Math.abs(d)!==width){
          const dz=Math.sign(d)*width
          if(route[id+dz]===-1||route[j-dz]===-1)continue
        }
        route[j]=id;queue[tail++]=j
      }
    }
  }
  return function nextPoint(at,dest){
    const changed=game.scene.userData.traceGeometry.version
    if(lastTarget!==dest||lastChange!==changed){
      build(dest);lastTarget=dest;lastChange=changed
    }else if(lastPos.distanceToSquared(at)<.025)return answer
    lastPos.copy(at)
    const j=Math.round(at.z/spacing)*width+Math.round((at.x+32)/spacing)
    let best=Infinity,id=-1
    for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){
      const i=j+a*width+b
      if(!(route[i]>=0))continue
      const d=(x(i)-at.x)**2+(z(i)-at.z)**2
      if(d<best){best=d;id=i}
    }
    if(id<0)return answer=dest
    const probe=at.clone()
    for(let step=0;step<104&&route[id]!==id;step++){
      const q=route[id],len=Math.hypot(x(q)-at.x,z(q)-at.z)
      if(len>.9&&step%3===0){
        const count=Math.ceil(len/.123)
        probe.copy(at)
        for(let k=1;k<=count;k++){
          game.collide(probe,(x(q)-at.x)/count,(z(q)-at.z)/count)
          if(Math.hypot(probe.x-at.x-(x(q)-at.x)*k/count,probe.z-at.z-(z(q)-at.z)*k/count)>.068){
            return answer=new Vector3(x(id),1.21,z(id))
          }
        }
      }
      id=q
    }
    return answer=route[id]===id?dest:new Vector3(x(id),1.21,z(id))
  }
}
