import {Vector3 as V} from '../vendor/three.module.js'
import {fireteams15} from './fireteams15.js'

const {abs,cos,sin,hypot,exp,atan2}=Math
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const clip=(x,min=0,max=1)=>Math.max(min,Math.min(max,x))
const turn=(a,b)=>atan2(sin(b-a),cos(b-a))
const active=b=>b?.live&&!b.retreat&&b.root.visible
const anchored=a=>a.role==='mounted'||a.role==='gunner'
const valid=a=>a.role?!a.loss&&!a.hidden:a.root.visible&&a.live
const height=a=>a.profile?.height||a.model?.profile?.height||1
const duck=a=>a.role?a.duck:a.crouch
const lane=b=>b.inside13||b.climb13>=0||b.ladder13>.48
const barrel=(a,low)=>a.role==='mounted'?1.095:(1.492-.466*low)*height(a)
const copyAim=(out,b)=>out.copy(b.pos).setY(b.pos.y+(1.215-.431*b.crouch)*height(b))
const forward=(a,q)=>atan2(q.x-a.pos.x,q.z-a.pos.z)
const yaw=a=>a.role?a.yaw:a.root.rotation.y

// The three named squadmates and the floor sentries share one picture of
// occupied positions and safe fire lanes. Each observer still has to find a
// real sightline. A sound near a window is a cue to look, never a free hit.
export function defense14(game,s,player,allies,foes,nav){
  const minds=new Map(),units=[],enemies=[],ranked=[]
  const pairs=fireteams15(game,s,player,minds,units,enemies)
  const eye=new V(),point=new V(),last=new V(),ray=new V(),near=new V(),low=new V()
  let frame=-1,level=-1,members=null,nextPlan=0
  function fresh(a){
    const brain={scan:s.time+((a.id*17)%9)*.026,focus:null,aim:null,nextMove:0,
      last:a.pos.clone().add(new V(0,1.32,-3)),known:-12,blind:s.time,settle:0,path:[],stall:0,
      cooldown:0,reload:0,visible:false,shots:0,lean:0,low:false,protected:false,
      sector:a.pos.clone(),reason:'post',event:0,alarm:0,hitAt:-10,pin:0,relief:null,choices:[]}
    a.lean14=a.pressure14=a.alert14=0;a.stance14='post';a.focus14=-1
    a.changes13=a.march13=a.prone13=0;a.post13=null
    pairs.enrol(brain,a)
    minds.set(a,brain)
    return brain
  }
  function reset(){
    pairs.reset()
    frame=level=-1;nextPlan=0;members=null;minds.clear()
    for(const a of allies){a.post13=null;a.lean14=a.alert14=a.pressure14=a.march13=a.changes13=a.prone13=0;a.focus14=-1;a.stance14='post'
      a.cover15=a.signal15=0;a.reload15=a.mate15=a.responsible15=-1;a.tactic15='watch'
    }
  }
  function update(){
    const crew=s.front15?null:game.scene.userData.garrison13?.members?.()
    if(frame===s.time&&level===s.floor&&members===crew)return
    if(level!==s.floor||crew!==members){pairs.reset();minds.clear();nextPlan=0}
    frame=s.time;level=s.floor;members=crew;units.length=enemies.length=0
    for(const a of allies)if(valid(a))units.push(a)
    if(crew)for(const a of crew)if(a.floor===level&&valid(a))units.push(a)
    for(const b of foes)if(active(b))enemies.push(b)
    if(s.wave&&!s.broken&&!s.sortieReady){
      for(const a of units){
        if(a.injured||a.hurt||a.loss||a.convoy||minds.has(a))continue
        if(!a.role||a.role==='rifle'||a.role==='guard'||anchored(a))fresh(a)
      }
      pairs.update()
    }
  }
  // Give the player and each friendly a vertical capsule, including the
  // stretcher while it crosses the line. Recheck at trigger time.
  function crosses(q,origin,b){
    const p=b.pos,dx=q.x-origin.x,dz=q.z-origin.z
    const u=((p.x-origin.x)*dx+(p.z-origin.z)*dz)/(dx*dx+dz*dz||1)
    if(u<=0||u>=1)return false
    const r=b===player?.475:b.convoy?.58:.403
    if((p.x-origin.x-u*dx)**2+(p.z-origin.z-u*dz)**2>r*r)return false
    const y=origin.y+u*(q.y-origin.y)
    const top=b===player?p.y+.18:p.y+(b.hurt||b.injured?1.26:1.81-.49*duck(b))
    return y>-.11&&y<top
  }
  function blocked(a,q,origin){
    if(crosses(q,origin,player))return true
    for(const b of units)if(b!==a&&valid(b)&&crosses(q,origin,b))return true
    return false
  }
  function origin(a,base,y,lean=0,angle=yaw(a)){
    return eye.set(base.x+.205*cos(angle)*lean,base.y+y,base.z-.205*sin(angle)*lean)
  }
  function clear(a,q,base,y,lean=0,angle=yaw(a)){
    const src=origin(a,base,y,lean,angle)
    return !blocked(a,q,src)&&game.sight(src,q)
  }
  function signal(a,force,blast=false){
    if(a.hurt||a.injured||a.loss||a.convoy)return
    const m=minds.get(a)||fresh(a)
    m.alarm=clip(force+m.alarm*.48)
    m.hitAt=s.time
    m.pin=Math.max(m.pin,s.time+(blast?.57:.2)+.64*m.alarm+.065*(a.id%4))
    m.scan=Math.min(m.scan,s.time+.09)
    a.prone13=m.pin
  }
  function shock(pos,radius){
    update()
    for(const a of units){
      const d=hypot(a.pos.x-pos.x,a.pos.y+1-pos.y,a.pos.z-pos.z)
      if(d<radius)signal(a,.52+.48*(1-d/radius),true)
    }
  }
  function incoming(from,to){
    update()
    ray.subVectors(to,from)
    const l=ray.lengthSq()
    if(l<.001)return
    for(const a of units){
      low.copy(a.pos);low.y+=1.32-.39*duck(a)
      const u=clip(near.subVectors(low,from).dot(ray)/l)
      const d=near.copy(from).addScaledVector(ray,u).distanceTo(low)
      if(d<1.66)signal(a,.26+.64*(1-d/1.66))
    }
  }
  function scan(a,m){
    const now=s.time
    m.scan=now+.195+.027*((a.id*7)%5)
    const current=m.focus
    m.focus=m.aim=null;m.visible=false;m.low=m.protected=false;m.lean=0
    let sounds=null,highest=-Infinity,n=0
    const night=s.stage==='last'||s.stage==='breach'
    for(const b of enemies){
      if(!active(b)||night&&b.age<1.16)continue
      const d=dist(b.pos,a.pos)
      if(d>41||d<.34||a.role==='mounted'&&(b.pos.z>0||abs(b.pos.x-a.pos.x)>14))continue
      const entering=lane(b),close=entering||night||d<5
      const escort=s.convoy
      let score=19-.58*d+(current===b?5.6:0)+(b.carrier?5:0)+(b.fire>.3?2:0)
      if(b.inside13)score+=21
      else if(b.climb13>=0||b.ladder13>.48)score+=15
      else if(b.ladder13>=0||b.climber?.phase>0)score+=6.5
      if(close&&escort)score+=Math.max(0,11-dist(b.pos,escort))
      if(close&&dist(player.pos,b.pos)<4.5)score+=7
      if(close&&d<3.5)score+=15
      score-=Math.min(8,abs(b.pos.x-m.sector.x))*(a.role?.87:.29)
      for(const [friend,other] of minds)if(friend!==a&&other.focus===b&&valid(friend)&&other.visible)score-=close?2.15:4.2
      score+=pairs.score(m,b,d)
      if(score>highest){highest=score;sounds=b}
      const item=ranked[n]??(ranked[n]={})
      item.score=score;item.b=b;n++
    }
    // Inspect the best few candidates. Avoid a full ray fan every frame.
    for(let choice=0;choice<Math.min(4,n);choice++){
      let at=choice
      for(let k=choice+1;k<n;k++)if(ranked[k].score>ranked[at].score)at=k
      const entry=ranked[at];ranked[at]=ranked[choice];ranked[choice]=entry
      const b=entry.b,q=copyAim(point,b),theta=forward(a,q)
      const y=barrel(a,0)
      if(!clear(a,q,a.pos,y)){
        if(anchored(a)||choice>1)continue
        // Check the head's route past the jamb too. A free point beyond a
        // thin wall is not a usable firing position.
        const sign=sin(a.id*1.81)>0?1:-1
        let side=0
        for(const dir of [sign,-sign]){
          if(!clear(a,q,a.pos,y,dir,theta))continue
          if(game.sight(low.copy(a.pos).setY(y),eye)){side=dir;break}
        }
        if(!side)continue
        m.lean=side
      }
      m.visible=true;m.focus=m.aim=b;m.blind=now
      m.low=a.role!=='mounted'&&clear(a,q,a.pos,barrel(a,1),m.lean,theta)
      m.protected=!game.sight(origin(a,a.pos,.792),q)
      if(lane(b)||night)m.scan=Math.min(m.scan,now+.148)
      break
    }
    if(!m.aim&&sounds&&(dist(a.pos,sounds.pos)<30||sounds.fire>.02||lane(sounds))){
      m.aim=sounds
      // A man behind masonry only knows the sector of the noise.
      m.last.set(Math.round(sounds.pos.x/4)*4,1.24,Math.round(sounds.pos.z/4)*4)
    }else if(m.focus)copyAim(m.last,m.focus)
    if(m.aim)m.known=now
    else if(now-m.known>2.15)m.last.set(a.pos.x,1.42,a.pos.z-8)
    a.focus14=m.focus?.id??-1
    if(m.focus)pairs.ask(m,m.focus)
  }
  function occupied(a,q){
    if(dist(q,player.pos)<1.08)return true
    for(const b of units)if(b!==a&&valid(b)){
      if(dist(q,b.pos)<1.004||b.post13&&dist(q,b.post13)<1.083)return true
    }
    return false
  }
  function reposition(a,m){
    const b=m.aim,now=s.time,out=s.floor===1
    if(!active(b)||m.relief||m.path.length||anchored(a)||s.broken||now<m.reload||now<nextPlan||now<m.nextMove||now<m.pin||a.pos.z>33.1)return
    const dx=dist(a.pos,player.pos)
    const obstructing=dx<.778||m.event>1.35
    const shift=out&&!a.role&&player.pos.z< -3&&a.pos.z-player.pos.z>7
    const damaged=now-m.hitAt<2.67&&!m.protected&&!m.low
    const emergency=lane(b)&&dist(b.pos,a.pos)<11
    const stale=!m.visible&&now-m.blind>(emergency?.49:a.role?1.41:.87)
    if(!obstructing&&!damaged&&!stale&&!shift)return
    if(!damaged&&!obstructing&&(m.seal||m.guardUntil>now||m.mate?.path.length))return
    // Keep one gun in the sector. The second man may move once the first
    // has stopped or if both have just lost their cover to the same shell.
    for(const [mate,d] of minds)if(mate!==a&&d.path.length&&valid(mate)&&dist(mate.pos,a.pos)<6.4&&!obstructing&&!damaged)return
    nextPlan=now+.168;m.nextMove=now+.98+.128*(a.id%5)
    nav.raster()
    const candidates=m.choices
    let n=0
    const bearing=a.role?m.sector.x:out?player.pos.x+[-3.55,3.55,-6.5][a.id]:b.pos.x
    const desired=out?clip(player.pos.z+(a.id===2?1.16:-.84),-20,1.1):emergency?3.42:1.02
    const maxWalk=a.role?5.84:m.sector.z>10?21:shift?13.5:11.48
    for(const p of nav.houses){
      const d=dist(p,a.pos)
      if(d<.897||d>maxWalk||!nav.free(p.x,p.z)||occupied(a,p))continue
      if(a.role&&(dist(p,m.sector)>6.15||out&&p.z<-.2))continue
      if(dist(p,b.pos)<2.3||m.abandoned&&dist(p,m.abandoned)<1.39&&now<m.returnAt)continue
      if(s.convoy&&!s.convoy.done&&dist(p,s.convoy)<2.26)continue
      let score=-d*.48-abs(p.x-bearing)*.32-abs(p.z-desired)*.67
      if(abs(p.x-player.pos.x)<.73&&p.z<player.pos.z)score-=5.8
      if(damaged)score+=Math.min(4,d)*.94
      const item=candidates[n]??(candidates[n]={})
      item.p=p;item.score=score;n++
    }
    let best=-Infinity,goal
    const q=copyAim(point,b)
    for(let i=0;i<Math.min(8,n);i++){
      let at=i
      for(let j=i+1;j<n;j++)if(candidates[j].score>candidates[at].score)at=j
      const c=candidates[at];candidates[at]=candidates[i];candidates[i]=c
      const p=c.p
      const sight=clear(a,q,p,barrel(a,0))
      const cover=!game.sight(origin(a,p,.795),q)
      if(!sight&&!obstructing&&!shift&&!(damaged&&cover))continue
      if(!cover&&damaged&&!obstructing&&!stale)continue
      if(shift&&!sight&&p.z>a.pos.z-3.1)continue
      const score=c.score+(sight?7.1:0)+(cover?3.65:0)
      if(score>best){best=score;goal=p}
    }
    if(!goal)return
    const path=nav.route(a.pos,goal)
    if(!path.length)return
    let travel=0,last=a.pos
    for(const v of path){travel+=dist(v,last);last=v}
    if(travel>maxWalk*1.34||travel<.7)return
    m.reason=obstructing?'clear-lane':damaged?'seek-cover':shift?'support':emergency?'intercept':'flank'
    m.abandoned=a.pos.clone();m.returnAt=now+9.5
    m.path=path;m.stall=0;m.event=0;m.nextMove=now+travel/2.7+4.8
    a.post13=goal.clone();a.changes13++
    pairs.moving(m,travel)
  }
  function halt(a,m){
    m.path.length=0;m.stall=0;a.post13=null;m.nextMove=Math.max(m.nextMove,s.time+2.95)
    m.scan=s.time+.046
  }
  function relieve(a,m){
    if(a.id!==0||s.floor!==2||a.pos.z<4.7||m.path.length||s.time<m.nextMove||s.broken&&s.wave)return
    const x=s.stage==='westpost'||s.stage==='west'?-8.95:
      s.stage==='rearguard'||s.stage==='stand'?9.28:
      s.stage==='siege'||s.stage==='blockade'?14.72:null
    if(x===null)return
    if(!m.relief)m.relief=nav.relief(a.pos,new V(x,0,1.16))
    const next=m.relief.next()
    if(!next.done)return
    m.relief=null;m.nextMove=s.time+2.15
    if(!next.value.length)return
    m.reason='relief';m.path=next.value;a.changes13++;a.post13=m.path.at(-1)
  }
  function walk(a,m,dt){
    if(!m.path.length)return false
    if(s.broken&&s.wave||m.reason!=='relief'&&s.time-m.known>1.66||m.focus&&dist(m.focus.pos,a.pos)<4.09){
      halt(a,m);return false
    }
    const dest=m.path[0],d=dist(a.pos,dest)
    if(d<.103){
      m.path.shift()
      if(!m.path.length){halt(a,m);return false}
      return false
    }
    if(s.time<m.pin||s.time<m.deployAt&&!m.breach||dt<=0)return false
    const speed=(s.time-m.hitAt<2.3?3.81:a.role?2.55:3.19)*(a.profile?.tempo||1)
    const next=Math.min(d,dt*speed)
    last.copy(a.pos)
    game.collide(a.pos,(dest.x-a.pos.x)*next/d,(dest.z-a.pos.z)*next/d)
    if(dist(last,a.pos)>next+.07||dist(a.pos,player.pos)<.73&&dist(player.pos,a.pos)<dist(player.pos,last))a.pos.copy(last)
    for(const b of units)if(b!==a&&valid(b)&&dist(a.pos,b.pos)<.706&&dist(a.pos,b.pos)<dist(last,b.pos))a.pos.copy(last)
    const length=dist(a.pos,last)
    if(length<dt*.20){
      m.stall+=dt
      if(m.stall>.36)halt(a,m)
      return false
    }
    m.stall=0;a.march13+=length;a.speed=length/dt
    if(a.role)a.walked+=length
    return true
  }
  function act(a,dt){
    update()
    const m=minds.get(a)||fresh(a)
    const now=s.time
    relieve(a,m)
    if(now>=m.scan||m.focus&&!active(m.focus)){
      scan(a,m)
      reposition(a,m)
    }
    pairs.read(m,dt)
    const b=m.focus
    const moving=walk(a,m,dt)
    const pinned=now<m.pin
    const urgent=b&&(lane(b)||dist(b.pos,a.pos)<4.6)
    const signalling=m.gestureEnd>now
    const sheltered=b&&m.protected&&now<m.cooldown-.43&&!urgent&&a.cover15<.43
    const reloading=now<m.reload||m.rounds<=0
    const cycle=sheltered||reloading&&!urgent
    const present=now-m.known<2.15||pinned
    const armed=b&&!pinned&&!cycle&&!reloading&&!moving&&!signalling
    const posture=moving?m.reason:pinned?'brace':signalling?'signal':reloading?'reload':sheltered?'rebolt':
      armed?(m.lean?'peek':m.low?'kneel-aim':'engage'):present?'watch':'post'
    const crouch=pinned||cycle?1:moving?.28:armed?(m.low?.95:0):signalling?.76:present?.91:.54
    const aim=armed?1:moving?.18:pinned?.06:signalling?.15:cycle?.31:present?.63:.28
    if(!moving)a.speed=0
    const factor=1-exp(-dt*11)
    a.lean14+=((armed?m.lean:0)-a.lean14)*factor
    a.alert14+=((armed?1:present?.82:.18)-a.alert14)*factor
    a.pressure14+=((pinned?m.alarm:0)-a.pressure14)*(1-exp(-dt*(pinned?17:4.6)))
    a.stance14=posture
    if(!pinned)m.alarm*=exp(-dt*2.6)
    const from=a.pos
    const to=moving?m.path[0]:b?copyAim(point,b):m.last
    const angle=yaw(a)
    const seek=a.role==='mounted'?Math.PI:moving||present?forward(a,to):Math.PI
    const head=angle+turn(angle,seek)*(1-exp(-dt*(urgent?15:9)))
    const low=duck(a)+((a.role==='mounted'?.79:crouch)-duck(a))*(1-exp(-dt*(pinned?14:8)))
    if(a.role){a.yaw=head;a.duck=low}
    else{a.root.rotation.y=head;a.crouch=low}
    const pitch=!moving&&present?clip(atan2(to.y-from.y-barrel(a,low),dist(from,to)),-1.14,.46):-.11
    a.pitch+=(pitch-a.pitch)*factor
    a.aim+=(aim-a.aim)*factor;a.move+=(+moving-a.move)*factor
    m.settle=armed&&a.aim>.715&&abs(turn(head,seek))<.124&&abs(a.pitch-pitch)<.09?m.settle+dt:0
    return armed&&m.settle>(urgent?.073:.125)&&now>=m.cooldown&&pairs.mayFire(m,b)?b:null
  }
  function mayFire(a,b,to){
    if(!active(b))return false
    const m=minds.get(a)
    if(!m||m.focus!==b||s.time<m.pin||s.time<m.reload||m.path.length||!pairs.mayFire(m,b))return false
    const src=origin(a,a.pos,barrel(a,duck(a)),a.lean14)
    if(!game.sight(src,to)||blocked(a,to,src)){
      m.event+=.32;m.scan=Math.min(m.scan,s.time+.06)
      return false
    }
    return true
  }
  function fired(a,delay){
    const m=minds.get(a)
    m.shots++;m.event=0;m.cooldown=s.time+delay
    pairs.fired(m)
  }
  // A medic waits at hard cover for a clear approach. Nearby exchanges also
  // suspend a courier's route until the actual lane is safe again.
  function unsafe(p,caller){
    update()
    for(const b of enemies)if(active(b)&&dist(b.pos,p)<(lane(b)?10:6.4)&&game.sight(copyAim(point,b),eye.copy(p).setY(.91))){
      if(caller)pairs.protect(caller,b,p)
      return true
    }
    return false
  }
  return {reset,act,mayFire,fired,incoming,shock,unsafe,deliver:pairs.deliver,teamSnapshot:pairs.snapshot}
}
