import {Vector3 as V} from '../vendor/three.module.js'
import {defense14} from './defense14.js'

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),sat=(a,b,c)=>Math.max(b,Math.min(a,c))
const pt=(x,z,y=0)=>new V(x,y,z)
const step=.32,width=201,height=284,length=width*height
const X=i=>(i%width)*step-32,Z=i=>Math.floor(i/width)*step-36
const index=(x,z)=>Math.round((x+32)/step)+width*Math.round((z+36)/step)
const adj=[1,-1,width,-width,1+width,1-width,-1+width,-1-width]

// Walking and firing use different queries. A barricade may block the feet
// and still let a person lean over it. Rebuild the walk grid on damage.
export function fieldOrders(game,s,player,allies,foes){
  const grid=new Uint8Array(length),visited=new Int32Array(length),queue=new Int32Array(length),back=new Int32Array(length)
  let gridLevel,version,changed=-4,visit=0,lastNav=-1
  const houses=[]
  const t=new V(),u=new V()
  const free=(x,z)=>(!s.front15||(x>-18.7&&x<18.7&&z<=12.8&&z>=-29.8))&&x>-31.24&&x<31.24&&z>(s.floor===1?-35.1:.644)&&z<53.21&&grid[index(x,z)]===0
  function raster(){
    if(gridLevel===s.floor&&s.time>=changed&&s.time-changed<(version===game.scene.userData.traceGeometry.version?1.23:.32))return
    changed=s.time;gridLevel=s.floor;version=game.scene.userData.traceGeometry.version
    grid.fill(0);houses.length=0
    for(const b of game.contactArea.solids){
      if(b.disabled||b.rayOnly||b.max.y<=.023||b.min.y>=1.64)continue
      const a=sat(Math.ceil((31.664+b.min.x)/step),0,width),d=sat(Math.floor((32.336+b.max.x)/step)+1,0,width)
      for(let j=Math.max(0,Math.ceil((35.664+b.min.z)/step));j<=Math.min(height-1,Math.floor((36.336+b.max.z)/step));j++)
        grid.fill(1,j*width+a,j*width+d)
      if(b.max.y>.64&&b.max.y<1.5&&b.max.z<0&&b.min.z> -27&&b.max.x-b.min.x<6&&b.max.z-b.min.z<5)
        houses.push(pt((b.min.x+b.max.x)/2,b.max.z+.61))
    }
    if(s.floor===1){
      for(const x of [-16,-8,0,8,16])for(const z of [-2,-7.4,-11.7,-15.9,-20.3]){
        for(const d of [-1.15,.92])houses.push(pt(x+d,z))
      }
      for(const x of [-16,-.8,.8])houses.push(pt(x,1.36))
    }else if(s.stage==='breach'||s.stage==='last'){
      for(const x of [-17.5,-14.12,-11.2,-9.8,-7.4,-5.17,-3.1])for(const z of [3.37,5.95,6.56])houses.push(pt(x,z))
    }else{
      for(const x of [-16,-8,0,8,16]){
        for(const d of [-1.46,-.84,.71,1.43])houses.push(pt(x+d,.79))
        if(s.floor===2)for(const d of [-2.14,2.14])houses.push(pt(x+d,3.44))
      }
    }
  }
  function nearby(p){
    let best=Infinity,k=-1
    const center=index(p.x,p.z)
    for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
      const id=center+j*width+i
      if(!free(X(id),Z(id)))continue
      const d=(p.x-X(id))**2+(p.z-Z(id))**2
      if(d<best){best=d;k=id}
    }
    return k
  }
  function direct(a,b){
    const n=Math.ceil(dist(a,b)/.12)
    for(let i=1;i<=n;i++)if(!free(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false
    return true
  }
  function route(from,dest){
    if(direct(from,dest))return [dest.clone()]
    const start=nearby(from),end=nearby(dest)
    if(start<0||end<0)return []
    const token=++visit;visited[start]=token;queue[0]=start
    const south=s.floor===1?-35.1:.62
    let tail=1
    for(let n=0;n<tail&&n<20300;n++){
      const i=queue[n]
      if(i===end){
        const pts=[]
        for(let j=i;j!==start;j=back[j])pts.push(pt(X(j),Z(j)))
        pts.reverse()
        const path=[]
        let a=from
        for(let k=0;k<pts.length;k++){
          let l=k
          while(l+1<pts.length&&direct(a,pts[l+1]))l++
          a=pts[l];path.push(a);k=l
        }
        return path
      }
      for(const d of adj){
        const j=i+d
        if(j<0||j>=length||visited[j]===token||grid[j]||s.front15&&!free(X(j),Z(j))||Math.abs(X(j))>30.81||Z(j)<south||Z(j)>31.9)continue
        if(Math.abs(d)>1&&Math.abs(d)!==width&&(grid[i+Math.sign(d)*width]||grid[j-Math.sign(d)*width]))continue
        visited[j]=token;back[j]=i;queue[tail++]=j
      }
    }
    return []
  }
  // The trip from the rear telephone to a new post can visit ~30,000
  // cells. Spread the only long relief order over successive frames.
  const reliefRoute=new Int32Array(length),reliefQueue=new Int32Array(length)
  function* relief(from,dest){
    raster()
    if(direct(from,dest))return [dest.clone()]
    const start=nearby(from),end=nearby(dest)
    if(start<0||end<0)return []
    reliefRoute.fill(-1)
    reliefRoute[start]=start;reliefQueue[0]=start
    let tail=1
    for(let n=0;n<tail;n++){
      if(n&&n%750===0)yield
      const i=reliefQueue[n]
      if(i===end){
        const pts=[]
        for(let j=i;j!==start;j=reliefRoute[j])pts.push(pt(X(j),Z(j)))
        pts.reverse()
        const path=[]
        let a=from
        for(let k=0;k<pts.length;k++){
          let l=k
          while(l+1<pts.length&&l-k<17&&direct(a,pts[l+1]))l++
          a=pts[l];path.push(a);k=l
        }
        return path
      }
      for(const d of adj){
        const j=i+d
        if(j<0||j>=length||reliefRoute[j]!==-1||!free(X(j),Z(j)))continue
        if(Math.abs(d)>1&&Math.abs(d)!==width&&(grid[i+Math.sign(d)*width]||grid[j-Math.sign(d)*width]))continue
        reliefRoute[j]=i;reliefQueue[tail++]=j
      }
    }
    return []
  }
  const team=defense14(game,s,player,allies,foes,{raster,route,houses,free,relief})
  function reset(){
    gridLevel=0;lastNav=-1;changed=-4
    team.reset()
  }
  // Re-route a street runner around the current rubble instead of walking
  // through a lorry or a collapsed wall when the player goes off the lanes.
  function pursue(a,dt,face){
    raster()
    if(!a.chase13||s.time>a.chase13.until&&s.time>lastNav+.12){
      lastNav=s.time
      a.chase13={path:route(a.pos,player.pos),until:s.time+.9+(.11*a.id)%1}
    }
    const path=a.chase13.path
    while(path.length&&dist(a.pos,path[0])<.164)path.shift()
    if(!path.length)return false
    const q=path[0],d=dist(q,a.pos)
    const speed=(a.wound==='leg'?1.34:a.approach.walker?2.04:3.46)*a.profile.tempo
    const step=Math.min(d,dt*speed)
    u.copy(a.pos)
    game.collide(a.pos,(q.x-a.pos.x)*step/d,(q.z-a.pos.z)*step/d)
    for(const b of foes)if(b!==a&&b.live&&dist(a.pos,b.pos)<.64&&dist(a.pos,b.pos)<dist(u,b.pos)){a.pos.copy(u);a.chase13.until=0;break}
    a.speed=dist(a.pos,u)/Math.max(.001,dt);a.move+=((a.speed>.32?1:0)-a.move)*(1-Math.exp(-dt*13))
    a.aim=.5;a.crouch=0;face(a,t.copy(q).setY(1.34),dt)
    return true
  }
  return {...team,reset,pursue}
}
