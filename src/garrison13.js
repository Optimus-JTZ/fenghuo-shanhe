import * as T from '../vendor/three.module.js'
import {garrisonArt13} from './garrison13_art.js'
import {identity} from './identity08.js'

const V=T.Vector3,PI=Math.PI,{sin,cos,hypot,abs}=Math
const rad=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const carriers=a=>a.id===111||a.id===116
const cap=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const stepAngle=(old,goal,rate)=>old+Math.atan2(sin(goal-old),cos(goal-old))*rate
// First pair is the duty post; optional second pair is the return position.
// The ids also index the independent head registrations and portrait atlas.
const duties=[
 [1,'guard',-8.73,1.39,-6.77,1.23],[1,'loader',-9.74,6.31,-4.15,8.29],
 [1,'guard',9.16,1.52,6.94,1.3],[1,'porter',11.97,18.31,15.94,22.37],
 [1,'medic',12.92,21.61,10.19,14.68],
 [2,'guard',-17.12,1.22,-15.08,1.51],[2,'rifle',-9.12,1.35,-6.65,1.84],
 [2,'rifle',1.29,1.52,2.44,3.88],[2,'guard',9.46,1.46,6.82,1.31],
 [2,'gunner',15.37,.765],[2,'engineer',-5.14,3.26,-3.43,2.26],
 [2,'porter',3.85,7.26,9.41,10.26],[2,'medic',-9.62,9.91,-4.77,5.87],
 [2,'loader',15.48,8.07,16.1,3.11],[2,'runner',-5.63,20.85,-8.24,25.9],
 [2,'guard',6.32,46.48,1.93,50.92],[2,'porter',16.88,22.62,22.53,27.46],
 [3,'porter',-12.32,26.43,-6.13,26.27],[3,'loader',15.51,21.87,8.42,22.72],
 [3,'guard',-1.31,1.23,1.37,1.43],[3,'engineer',9.87,27.97,12.45,27.57],
 [4,'patient',19.38,30.79],[4,'medic',20.39,32.53,22.08,33.48],
 [4,'patient',-19.38,30.79],[4,'medic',-20.39,32.53,-22.08,33.48],
 [4,'porter',-11.21,26.96,-17.21,27.31],
 [5,'operator',-14.21,25.36,-12.65,25.97],[5,'runner',11.28,27.33,17.81,26.27],
 [5,'guard',-16.94,1.21,-14.96,1.63],
 [6,'porter',11.25,27.35,14.76,27.41],[6,'guard',15.12,1.61,13.85,3.38],
 [6,'engineer',-7.53,30.23,-11.27,31.58],
 [7,'mounted',-2.32,2.39],[7,'loader',-3.51,2.85,-6.3,3.48],
 [7,'guard',16.92,1.04,15.14,1.09],[7,'operator',-5.92,27.91,-8.17,29.45]
]
export function garrison13(scene){
  const group=new T.Group()
  group.name='四行仓库 · 各层值勤官兵'
  scene.add(group)
  const roster=duties.map(([floor,role,x,z,X=x,Z=z],i)=>({
    // Match the rendering rig before its first appearance. Cover and gun
    // height must not change as the player turns the camera.
    id:i+100,profile:identity('ally',i+100),floor,role,origin:new V(x,0,z),post:new V(X,0,Z),pos:new V(x,0,z),home:null,
    yaw:PI,speed:0,move:0,duck:0,aim:0,pitch:0,phase:i*2.937,walked:0,turns:0,
    action:role,frame:-1,shock:0,flash:0,treat:0,death:0,loss:false,hurt:false,model:null,targetPoint:new V()
  }))
  const gridStep=.287,W=Math.ceil(64/gridStep),D=Math.ceil(54/gridStep),size=W*D
  const wall=new Uint8Array(size),path=new Int32Array(size),open=new Int32Array(size)
  const X=k=>k%W*gridStep-31.82,Z=k=>Math.floor(k/W)*gridStep+.17
  const index=(x,z)=>Math.round((x+31.82)/gridStep)+W*Math.round((z-.17)/gridStep)
  const dirs=[1,-1,W,-W,W+1,W-1,1-W,-W-1]
  const vector=new V(),temp=new V(),spot=new V()
  let current=-1,clock=0,revision=-1,nextGrid=0,lastTime=-1,lastDay=-1,lastMode='',lastSession
  let members=[],stage={},nextCombat=0
  const rig=garrisonArt13(group,scene,roster)
  const valid=(x,z)=>x>-31.234&&x<31.234&&z>.65&&z<53.22&&!wall[index(x,z)]
  function raster(){
    wall.fill(0)
    const occupied=(l,r,t,b)=>{
      const a=cap(Math.ceil((l+31.82)/gridStep),0,W),c=cap(Math.floor((r+31.82)/gridStep)+1,0,W)
      for(let j=Math.max(0,Math.ceil((t-.17)/gridStep));j<=Math.min(D-1,Math.floor((b-.17)/gridStep));j++)
        wall.fill(1,j*W+a,j*W+c)
    }
    occupied(-33,33,-2,.66);occupied(-33,33,53.27,55)
    for(const s of [-1,1]){
      occupied(31.22*s-.91,31.22*s+.91,0,54)
      // Leave both stair landings and the automatic handover aisle clear.
      occupied(27.54*s-4.2,27.54*s+4.2,21.36,32.72)
    }
    if(current===2)occupied(-19.32,-10.594,11.48,18.97)
    if(current===4)occupied(12.6,24.34,26.31,28.47)
    for(const b of scene.userData.traceGeometry?.boxes||[]){
      if(b.rayOnly||b.disabled||b.max.y<.113||b.min.y>1.67||b.max.z<0||b.min.z>54)continue
      occupied(b.min.x-.329,b.max.x+.329,b.min.z-.329,b.max.z+.329)
    }
    revision=scene.userData.traceGeometry?.version
    nextGrid=clock+1.35
  }
  function nearest(pos,avoid,range=3.34){
    const j=index(pos.x,pos.z),n=Math.ceil(range/gridStep)
    let cost=Infinity,result=-1
    for(let i=-n;i<=n;i++)for(let k=-n;k<=n;k++){
      const cell=j+i+W*k,x=X(cell),z=Z(cell)
      if(!valid(x,z))continue
      const d=(pos.x-x)**2+(pos.z-z)**2
      if(d>=cost)continue
      if(avoid&&members.some(a=>a!==avoid&&a.home&&!a.loss&&(a.pos.x-x)**2+(a.pos.z-z)**2<.865))continue
      if(avoid&&scene.userData.garrisonActors?.friends?.some(a=>a.root.visible&&
        (a.pos.x-x)**2+(a.pos.z-z)**2<.921))continue
      if(avoid&&stage.p?.pos&&(stage.p.pos.x-x)**2+(stage.p.pos.z-z)**2<.824)continue
      result=cell;cost=d
    }
    return result
  }
  function straight(a,b){
    const n=Math.ceil(rad(a,b)/.134)
    for(let i=1;i<=n;i++)if(!valid(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false
    return true
  }
  function route(a,dest,medical=false){
    let end=nearest(dest,medical?null:a,medical?1.16:2.72)
    if(end<0)return []
    const goal=new V(X(end),0,Z(end))
    if(straight(a.pos,goal))return [goal]
    const start=nearest(a.pos,null,1.42)
    if(start<0)return []
    path.fill(-2);path[start]=-1;open[0]=start
    let tail=1
    for(let i=0;i<tail&&i<9700;i++){
      const k=open[i]
      if(k===end){
        const points=[]
        for(let p=k;p!==start;p=path[p])points.push(new V(X(p),0,Z(p)))
        points.reverse()
        let last=a.pos
        const out=[]
        for(let n=0;n<points.length;n++){
          while(n+1<points.length&&straight(last,points[n+1]))n++
          last=points[n];out.push(last)
        }
        return out
      }
      for(const off of dirs){
        const q=k+off
        if(q<0||q>=size||wall[q]||path[q]!==-2||abs(k%W-q%W)>1)continue
        if(abs(off)>1&&abs(off)!==W&&(wall[k+Math.sign(off)*W]||wall[q-Math.sign(off)*W]))continue
        path[q]=k;open[tail++]=q
      }
    }
    return []
  }
  const protectedArea=a=>a.floor===2&&a.pos.x< -9.78&&a.pos.z>10.8&&a.pos.z<19.45
  function enter(n){
    current=n
    for(const a of roster)if(a.model)a.model.root.visible=false
    members=roster.filter(a=>a.floor===n)
    raster()
    for(const a of members){
      a.pos.copy(a.origin)
      if(a.role!=='patient'){
        const k=nearest(a.origin,a)
        if(k>=0)a.pos.set(X(k),0,Z(k))
      }
      a.home=a.pos.clone();a.path=[];a.cool=clock+.41+(a.id%5)*.439
      a.task='';a.lastRounds=a.shots||0;a.safetyAt=clock;a.blockedLane=false
      a.mate15=a.responsible15=a.reload15=-1;a.signal15=a.cover15=0;a.rounds15=0
      a.tactic15='watch';a.transfer15=a.deliveries15=0;a.empty15=false;a.supply15=null;a.box15=null;a.handAt15=-1;a.fire=0
      a.pressure14=a.alert14=a.lean14=a.prone13=0;a.focus14=-1;a.fright=0
      a.post13=null;a.changes13=0;a.stance14='post';a.shock=0;a.duck=0;a.aim=0;a.pitch=0
      a.turns=0;a.move=0;a.speed=0;a.frame=-1;a.treat=0;a.care=null;a.rest=0;a.blocked=0
      a.yaw=a.role==='patient'?0:PI;a.action=a.role;a.fireAt=clock+1.124+(a.id%3)*.385
      if(a.role==='mounted')a.pos.set(-2.32,0,2.392)
    }
  }
  // Weather, injuries and battle history use permanent role ids. Initial
  // casualties are recorded solely on the medical floor. Day and wave
  // thresholds are narrative beats, not historical casualty estimates.
  const lossOrder=[118,105,103,128,113,120,134,102,129,108,114,131,110,115,117,106,109,107,119,132,101,112,117]
  const hurtOrder=[121,123,110,117,100,133,106,126,119,114,130,103,128,118,115,120,107]
  function casualty(a,s,fatal,source,animate){
    if(a.loss||protectedArea(a)||a.role==='patient'||carriers(a))return false
    if(fatal){
      if(!s.losses.includes(a.id))s.losses.push(a.id)
      const before=s.wounded13.indexOf(a.id)
      if(before>=0)s.wounded13.splice(before,1)
      a.loss=true;a.hurt=false;a.death=animate ? .002 : 1
      a.until=animate?clock+10.8:0
    }else{
      if(a.hurt)return false
      if(!s.wounded13.includes(a.id))s.wounded13.push(a.id)
      a.hurt=true;a.timeHurt=clock
    }
    a.strike={dx:a.pos.x-source.x,dz:a.pos.z-source.z,blast:true,high:'torso'}
    a.speed=0;a.move=0;a.path=[];a.shock=1;a.treat=0
    a.mate15=a.responsible15=a.reload15=-1;a.signal15=a.cover15=0;a.tactic15='down'
    a.transfer15=0;a.supply15=null
    a.lean14=0;a.alert14=0;a.pressure14=0;a.focus14=-1;a.post13=null;a.fire=0
    return true
  }
  function history(s,init=false){
    if(!Array.isArray(s.losses))s.losses=[]
    if(!Array.isArray(s.wounded13))s.wounded13=[]
    for(const a of roster){
      const down=s.losses.includes(a.id),hurt=s.wounded13.includes(a.id)
      if(init||a.loss!==down||a.hurt!==hurt){
        a.loss=down;a.hurt=hurt&&!down;a.death=down?1:0;a.until=0;a.timeHurt=clock-4
        a.shock=0;a.fire=0;a.treat=0
      }
    }
    const day=cap((s.day||26)-26,0,5)
    const fights=Math.floor((s.stats?.engagements||0)/2)+Math.floor((s.patrol||0)*.69)
    const lost=Math.min(14,[0,0,2,4,7,9][day]+fights)
    const wounded=Math.min(8,[2,2,3,4,5,6][day]+Math.floor(fights*.5))
    for(const id of lossOrder){
      if(s.losses.length>=lost)break
      const a=roster[id-100]
      if(a.hurt&&!init)continue
      casualty(a,s,true,spot.set(a.pos.x-.33,0,a.pos.z-.88),!init&&a.floor===current&&!!s.wave)
    }
    for(const id of hurtOrder){
      if(s.wounded13.length>=wounded)break
      const a=roster[id-100]
      if(a.loss||a.hurt||protectedArea(a))continue
      if(a.role==='patient'){a.hurt=true;s.wounded13.push(id);continue}
      casualty(a,s,false,spot.set(a.pos.x-.51,0,a.pos.z-.11),!init)
    }
  }
  function strike(pos,power=1,s=stage){
    if(!s||!pos||!s.floor||!Number.isFinite(pos.x+pos.y+pos.z+power))return 0
    if(current!==s.floor)enter(s.floor)
    history(s);lastSession=s.losses
    const range=cap(power,.1,2.31)
    let count=0
    for(const a of members){
      if(a.loss||a.role==='patient'||protectedArea(a))continue
      const gap=hypot(pos.x-a.pos.x,pos.y-.91,pos.z-a.pos.z)
      if(gap>range*8.33)continue
      a.fright=clock+1.13+(.31*a.id)%1.03
      a.cool=clock+.34;a.shock=Math.max(a.shock,cap(1-gap/(range*6)))
      if(gap<range*(a.hurt?2.86:1.68))count+=+casualty(a,s,true,pos,true)
      else if(gap<range*3.73)count+=+casualty(a,s,false,pos,true)
    }
    return count
  }
  function avoid(a,x,z){
    const actors=scene.userData.garrisonActors
    const conflict=(p,r)=>p&&((x-p.x)**2+(z-p.z)**2<r*r)&&((x-p.x)**2+(z-p.z)**2<(a.pos.x-p.x)**2+(a.pos.z-p.z)**2)
    if(conflict(stage.p?.pos,.81))return true
    if(members.some(b=>a!==b&&!b.loss&&conflict(b.pos,b===a.care ? .79 : .72)))return true
    return !!actors?.friends?.some(b=>b.root.visible&&conflict(b.pos,.847))
  }
  function seek(a,dt){
    const target=a.path[0]
    if(!target)return false
    const d=rad(a.pos,target)
    if(d<.082){a.path.shift();return false}
    let speed=a.role==='runner'?3.38:a.role==='medic'?2.68:a.role==='porter'?1.44:a.empty15?2.91:2.03
    speed*=.94+.11*cos(a.phase)
    const length=Math.min(dt*speed,d)
    const x=a.pos.x+(target.x-a.pos.x)*length/d,z=a.pos.z+(target.z-a.pos.z)*length/d
    if(!valid(x,z)||avoid(a,x,z)){
      a.blocked+=dt
      if(a.blocked>.55){
        a.path.length=0;a.cool=clock+.32;a.blocked=0
        if(a.supply15&&!a.supply15.returning)a.supply15.detour=(a.supply15.detour+1)%7
      }
      return false
    }
    a.blocked=0;a.speed=speed;a.walked+=length
    a.yaw=stepAngle(a.yaw,Math.atan2(x-a.pos.x,z-a.pos.z),1-Math.exp(-dt*12))
    a.pos.set(x,0,z);return true
  }
  function medic(a,dt){
    let patient=a.care
    if(!patient||patient.loss||!patient.hurt||patient.treat>=1){
      patient=null
      const preferred=a.id===122?121:a.id===124?123:-1
      for(const b of members){
        if(!b.hurt||b.loss||b.treat>=1||protectedArea(b))continue
        if(members.some(q=>q!==a&&q.role==='medic'&&q.care===b))continue
        if(!patient||b.id===preferred||patient.id!==preferred&&rad(b.pos,a.pos)<rad(patient.pos,a.pos))patient=b
      }
      if(a.care!==patient){a.path.length=0;a.cool=clock}
      if(a.care!==patient){a.triageAt=clock;a.waitForCover=false}
      a.care=patient
    }
    if(!patient)return false
    if(stage.wave&&a.triageAt<=clock){
      a.waitForCover=!!scene.userData.garrisonActors?.orders?.unsafe(patient.pos,a)
      a.triageAt=clock+.28
    }
    if(stage.wave&&a.waitForCover){
      a.action='wait-cover';a.path.length=0
      return true
    }
    const bed=patient.role==='patient',sgn=patient.pos.x>0?1:-1
    const d=bed?hypot(a.pos.x-patient.pos.x-sgn*1.014,a.pos.z-patient.pos.z+.174):rad(a.pos,patient.pos)
    if(d>(bed?.256:1.047)){
      if(!a.path.length&&clock>=a.cool){
        const side=bed&&patient.pos.x<0?-1:1
        const start=patient.role==='patient'?0:Math.atan2(a.pos.z-patient.pos.z,a.pos.x-patient.pos.x)
        for(let j=0;j<8;j++){
          const t=start+j*.785398
          const reach=patient.role==='patient'?1.014:.851
          spot.copy(patient.pos);spot.x+=cos(t)*reach*side;spot.z+=sin(t)*reach-(bed?.174:0)
          const cell=nearest(spot,null,.34)
          if(cell<0)continue
          spot.set(X(cell),0,Z(cell))
          if(rad(patient.pos,spot)>1.166||stage.wave&&spot.z<1.42)continue
          a.path=route(a,spot,true)
          if(a.path.length)break
        }
        a.cool=clock+1.161
      }
      a.action='approach'
      return false
    }
    a.path.length=0
    a.action='dressing'
    a.yaw=stepAngle(a.yaw,Math.atan2(patient.pos.x-a.pos.x,patient.pos.z-(bed?.174:0)-a.pos.z),1-Math.exp(-dt*9))
    patient.treat=Math.min(1,patient.treat+dt/(5.47+.93*sin(a.phase)))
    a.rest=clock+2.43;a.cool=clock+2.81
    return true
  }
  function defend(a,dt,orders){
    const b=orders.act(a,dt)
    a.action=a.stance14
    if(!b||clock<a.fireAt||clock<nextCombat)return
    const gun=a.role==='mounted'||a.role==='gunner'
    a.targetPoint.copy(b.pos);a.targetPoint.y+=(1.21-.43*b.crouch)*(b.profile?.height||1)
    a.targetPoint.x+=.15*sin((a.shots||0)*2.911+a.phase)
    if(!orders.mayFire(a,b,a.targetPoint)){a.fireAt=clock+.17;return}
    a.fire=1;a.action='fire';a.shots=(a.shots||0)+1
    const interval=gun&&a.shots%3?.157:2.348+.684*sin(a.phase+clock)
    a.fireAt=clock+interval;nextCombat=clock+.119
    orders.fired(a,interval)
    // Sound belongs to the shot, not the render pass. A guard beside or
    // behind the player must remain audible when the camera turns away.
    if(stage.p&&rad(stage.p.pos,a.pos)<31){
      scene.userData.garrisonFlash?.(a.id,a.pos,a.targetPoint,a.role)
    }
    // Covering volleys buy a short pause in enemy aim. Do not award the
    // player hits or escort credit, or continually stunlock a single foe.
    if((b.suppressed14??-1)<stage.time&&b.ladder13<0&&b.climb13<0&&!b.inside13){
      b.suppressed14=stage.time+2.19
      b.cd=Math.max(b.cd,gun?.67:.37)
    }
  }
  // A runner carries a box from his own store to the side of the gun.
  // No refill is allowed until both men meet. If the trip is interrupted
  // he can finish it once the lane is safe, or return the unused box.
  function supply(a,dt,battle,danger,orders){
    if(a.role!=='loader'||!orders?.deliver)return false
    let job=a.supply15
    if(!job){
      if(!battle||danger||clock<a.cool)return false
      const gun=members.find(b=>(b.role==='mounted'||b.role==='gunner')&&!b.loss&&!b.hurt)
      if(!gun||!gun.shots||gun.rounds15>6||(gun.shots||0)-a.lastRounds<6)return false
      a.path=[];a.empty15=false
      job=a.supply15={gun,returning:false,at:clock,hold:0,detour:0}
      a.turns++
    }
    const gun=job.gun
    if(!job.returning&&(!battle||gun.loss||gun.hurt||gun.rounds15>6)){
      a.path=[];job.returning=true;a.transfer15=0;job.at=clock
    }
    if(danger)return false
    const target=job.returning?a.home:gun.pos
    if(job.returning&&rad(a.pos,target)<.62){
      a.supply15=null;a.cool=clock+.63;a.empty15=false;a.transfer15=0;a.path=[]
      return false
    }
    if(!job.returning&&rad(a.pos,target)<1.54){
      a.path=[];a.action='handoff'
      a.yaw=stepAngle(a.yaw,Math.atan2(target.x-a.pos.x,target.z-a.pos.z),1-Math.exp(-dt*11.4))
      job.hold+=dt
      a.transfer15=cap((job.hold-.09)/.63)
      if(job.hold>=.78){
        if(orders.deliver(gun,a)){
          a.empty15=true;a.deliveries15++
          // Keep the detached box at the post while the carrier returns.
          // The rig can provide a more precise release transform if it
          // was visible on the last frame of the handoff.
          a.box15={x:a.pos.x+sin(a.yaw)*.56,z:a.pos.z+cos(a.yaw)*.56,
            at:clock,yaw:a.yaw}
          a.lastRounds=gun.shots
        }
        job.returning=true;a.transfer15=0;job.at=clock+.25
      }
      return true
    }
    if(clock>=job.at&&!a.path.length){
      if(job.returning)a.path=route(a,target,true)
      else{
        const sign=target.x>a.pos.x?-1:1
        for(let n=0;n<7;n++){
          const step=[0,1,-1,2,-2,3,-3][(n+job.detour)%7]
          const turn=Math.PI*.213*step
          spot.copy(target);spot.z+=1.214*cos(turn);spot.x+=1.214*sin(turn)*sign
          if(!valid(spot.x,spot.z)||avoid(a,spot.x,spot.z))continue
          a.path=route(a,spot,true)
          if(a.path.length&&rad(a.path.at(-1),target)<1.48)break
          a.path=[]
        }
      }
      job.at=clock+1.36
    }
    return false
  }
  function support(a,battle,danger){
    const role=a.role
    if(role==='medic'||role==='operator'||role==='guard'||role==='gunner'||role==='mounted'||role==='rifle')return
    if(a.path.length||clock<a.cool||danger)return
    // Dispatch each task once. A loader responds to his crew expending a
    // burst, a runner to new orders and a porter to a change of duty.
    let assignment=''
    if(role==='loader'){
      if(a.supply15||members.some(b=>b.role==='mounted'||b.role==='gunner'))return
      assignment=battle?'supply-'+stage.stage:'stores-'+stage.day
    }else if(role==='engineer'){
      if(battle)return
      assignment='works-'+stage.day
    }else if(role==='runner')assignment='message-'+stage.stage
    else if(role==='porter'){
      if(battle&&a.pos.z<5.9)return
      assignment='transfer-'+stage.day+'-'+Math.floor((stage.stats?.engagements||0)/2)
    }
    if(!assignment||assignment===a.task)return
    a.task=assignment
    const goal=rad(a.pos,a.post)<1.1?a.home:a.post
    if(rad(goal,a.pos)<.54)return
    a.path=route(a,goal)
    a.cool=clock+3.25;a.turns++
  }
  function convoy(a,dt){
    const v=stage.convoy
    if(!v){
      if(a.convoy){a.path=[];a.cool=clock+.53}
      a.convoy=a.hidden=false
      return false
    }
    a.convoy=true;a.hidden=!!v.done
    const litter=stage.stage==='stand'
    const yaw=v.angle||0,offset=(a.id===111?1:-1)*(litter?1.188:1.364)
    const x=v.x+sin(yaw)*offset,z=v.z+cos(yaw)*offset
    const distance=v.moving&&a.lastConvoy===v?hypot(x-a.pos.x,z-a.pos.z):0
    const threat=!v.moving&&v.flank
    const look=threat&&!litter?Math.atan2(threat.x-x,threat.z-z):yaw
    a.walked+=distance
    a.pos.set(x,0,z);a.yaw=litter||a.lastConvoy!==v?yaw:stepAngle(a.yaw,look,1-Math.exp(-dt*11))
    a.speed=v.moving?cap(distance/Math.max(.001,dt),.67,4.65):0
    a.move+=(Number(!!v.moving)-a.move)*(1-Math.exp(-dt*13))
    a.duck+=((litter?threat?.096:0:v.moving?.24:threat?.98:.73)-a.duck)*(1-Math.exp(-dt*11))
    a.alert14+=((threat?1:.62)-a.alert14)*(1-Math.exp(-dt*8))
    a.pressure14+=((threat?litter?.24:.89:0)-a.pressure14)*(1-Math.exp(-dt*11))
    a.action=litter?'litter':'dispatch';a.stance14=v.moving?a.action:'hold';a.aim=0;a.lastConvoy=v
    return true
  }
  function simulate(a,dt){
    if(carriers(a)&&convoy(a,dt))return
    a.shock=Math.max(0,a.shock-dt*2.92)
    a.fire=Math.max(0,(a.fire||0)-dt*9.16)
    if(a.loss){
      a.action='fallen';a.death=Math.min(1,a.death+dt*(.923+.159*cos(a.phase)))
      return
    }
    if(a.hurt||a.role==='patient'){
      a.action=a.role==='patient'?'recumbent':a.treat>=1?'dressed':'injured'
      a.duck=1;a.move=0
      if(a.role==='patient'&&a.treat>=1){
        if(!a.visitAt)a.visitAt=clock+8.5+1.47*sin(a.phase)
        if(clock>a.visitAt){a.treat=0;a.visitAt=0}
      }
      return
    }
    const role=a.role,med=role==='medic'
    const sentry=role==='rifle'||role==='guard'||role==='gunner'||role==='mounted'
    const orders=scene.userData.garrisonActors?.orders
    const battle=!!(orders&&stage.wave&&(!stage.visiting||stage.field)&&!stage.broken&&!stage.sortieReady)
    if(sentry&&battle){
      defend(a,dt,orders)
      return
    }
    a.action=role
    a.signal15=a.cover15=0;a.reload15=a.responsible15=a.mate15=-1
    if(clock>=a.safetyAt){
      const dest=a.path[0]||a.care?.pos
      a.blockedLane=battle&&!sentry&&(orders.unsafe(a.pos,a)||dest&&orders.unsafe(dest,a))
      a.safetyAt=clock+.24+.016*(a.id%6)
    }
    const danger=clock<(a.fright||0)||a.prone13>stage.time||battle&&a.blockedLane
    const treating=med&&!danger&&medic(a,dt)
    const handoff=supply(a,dt,battle,danger,orders)
    support(a,battle,danger)
    const moving=!danger&&!treating&&!handoff&&!!a.path.length&&seek(a,dt)
    a.move+=(+moving-a.move)*(1-Math.exp(-dt*12))
    if(moving)a.action=med?'approach':a.supply15?(a.supply15.returning?'return':'resupply'):role==='porter'?'carry':'walk'
    else a.speed=0
    if(danger)a.action='brace'
    if(!moving&&!treating&&!handoff&&!danger){
      const angle=role==='operator'&&current===5?0:PI
      const sway=role==='mounted'?0:.138*sin(clock*.49+a.phase)
      a.yaw=stepAngle(a.yaw,angle+sway,1-Math.exp(-dt*4.8))
      a.pitch*=Math.exp(-dt*4)
    }
    const kneel=danger||treating||!moving&&(role==='engineer'||role==='loader'||role==='mounted'||role==='gunner'||sentry&&stage.day!==26)
    const crouch=role==='mounted'?.796:role==='gunner'?.52:1
    a.duck+=((kneel?crouch:0)-a.duck)*(1-Math.exp(-dt*(danger?13:7.32)))
    a.aim+=((sentry&&!moving?.364:0)-a.aim)*(1-Math.exp(-dt*9))
    a.lean14*=Math.exp(-dt*10)
    a.alert14+=((battle?.65:.16)-a.alert14)*(1-Math.exp(-dt*8))
    a.pressure14+=((danger?.91:0)-a.pressure14)*(1-Math.exp(-dt*8))
    a.stance14=a.tactic15=a.action;a.focus14=-1
  }
  function update(dt,time,night,camera,s,draw=true){
    if(!s?.floor||s.floor>7||s.place==='exit'||s.front15||s.stage==='collapse16'){
      group.visible=false;current=-1;return
    }
    stage=s;group.visible=true
    const revisionNew=lastSession!==s.losses||s.day<lastDay
    const entering=current!==s.floor||revisionNew
    const change=lastDay!==s.day||lastMode!==s.stage||lastTime>time||entering
    if(entering)enter(s.floor)
    else if(clock>nextGrid&&revision!==scene.userData.traceGeometry?.version)raster()
    const dtSafe=cap(dt,0,.08333)
    clock+=dtSafe
    if(change||Math.floor((s.stats?.engagements||0)/2)!==(lastHits||0)||lastPatrol!==(s.patrol||0)){
      history(s,revisionNew)
      lastHits=Math.floor((s.stats?.engagements||0)/2);lastPatrol=s.patrol||0
      if(change)for(const a of members){a.target=null;a.scan=clock}
      lastDay=s.day;lastMode=s.stage;lastSession=s.losses
    }
    lastTime=time
    for(const a of members)simulate(a,dtSafe)
    if(draw&&camera)rig.paint(members,camera,clock,night,s)
  }
  let lastHits=0,lastPatrol=0
  function snapshot(){
    const actors=roster.map(a=>({id:a.id,floor:a.floor,role:a.role,action:a.action,position:[a.pos.x,a.pos.z],
       alive:!a.loss,wounded:!!a.hurt,treated:a.treat,distance:a.walked,shots:a.shots||0,
       stance:a.stance14,focus:a.focus14,lean:a.lean14,pressure:a.pressure14,duck:a.duck,reposts:a.changes13,
       pair:a.mate15,tactic:a.tactic15,guard:a.responsible15,magazine:a.rounds15,supply:a.deliveries15,
       deposited:a.box15?[a.box15.x,a.box15.z]:null,
       shown:!!a.model?.root.visible&&group.visible,portrait:a.model?.profile.face}))
    return {total:actors.length,floor:current,onFloor:members.length,alive:actors.filter(a=>a.alive).length,
      losses:actors.filter(a=>!a.alive).map(a=>a.id),wounded:actors.filter(a=>a.wounded).map(a=>a.id),
      models:roster.filter(a=>a.model).length,actors}
  }
  return {update,strike,snapshot,members:()=>members}
}
