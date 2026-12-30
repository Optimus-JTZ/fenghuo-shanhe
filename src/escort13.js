import * as T from '../vendor/three.module.js'
import {batches} from './materials.js'
import {vaultRoot} from './motion07.js'

const V=T.Vector3,sat=(x,a,b)=>Math.max(a,Math.min(b,x))
const range=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const escortStages=new Set(['first','second','stand','press','blockade'])
const charges=new Set([...escortStages,'west'])
const rear=[[-12.57,15.14],[-8,15.11],[-1.84,15.17],[6.38,14.91],[10.91,15.17],[14.19,15.41],[16.09,16.39],[16.2,21.57],[18.21,22.12],[21.79,22.64],[23.67,23.91]]
const front=[[-17.32,3.26],[-11.4,3.25],[-6.15,3.55],[-2.8,3.19],[3.8,3.24],[10.4,3.15],[16.64,3.28]]
export function escort13(g,s,p,foes,orders,sound,note,face){
  const levels=new Map(),ladders=new Map()
  let lane=null,route=[],length=0
  let frame
  function build(x){
    if(ladders.has(x))return ladders.get(x)
    if(frame){
      const copy=frame.clone()
      copy.position.x=x;copy.visible=false;g.scene.add(copy);ladders.set(x,copy)
      return copy
    }
    const root=new T.Group()
    root.name='北墙 · 木梯';g.scene.add(root)
    const b=batches(root)
    const wood=new T.MeshStandardMaterial({color:0x865737,roughness:.92})
    const iron=new T.MeshStandardMaterial({color:0x544433,metalness:.71,roughness:.36})
    for(const sign of [-1,1]){
      b.box(wood,sign*.294,1.998,.48,.064,4.171,.078,.237)
      for(const y of [.078,1.614,3.83])b.box(iron,sign*.294,y,.241*y,.071,.108,.089,.237)
    }
    for(let i=0;i<12;i++){
      const y=.102+.319*i
      b.tube(wood,0,y,.241*y,.025,.665,.025,0,0,Math.PI/2)
      for(const d of [-1,1])b.box(iron,d*.293,y,.241*y-.045,.036,.034,.01)
    }
    b.finish();root.position.x=x;root.position.z=-1.284
    frame=root;root.visible=false;ladders.set(x,root);return root
  }
  // Reuse the exact fittings for every lane. Never allocate geometry when
  // the troops first reach the north wall.
  for(const lane of [-16,-8,0,8,16])for(const side of [-.59,.59])build(lane+side)
  g.scene.userData.ladderPreview14=ladders.get(.59)
  function place(){
    for(const [x,m] of ladders){
      m.visible=levels.has(x)&&(s.floor===2||s.floor===1)
      if(!m.visible)continue
      m.position.y=s.floor===2?g.ground:0
      m.scale.y=m.scale.z=Math.min(1,.032+(s.time-levels.get(x))*2.56)
    }
  }
  function reset(stage){
    levels.clear();place()
    s.convoy=null
    if(!escortStages.has(stage))return
    const line=(stage==='stand'||stage==='press')?rear:front
    route=(stage==='second'?[...line].reverse():line).map(([x,z])=>new V(x,0,z))
    length=0
    for(let i=1;i<route.length;i++)length+=route[i].distanceTo(route[i-1])
    lane=new V()
    s.convoy={x:route[0].x,z:route[0].z,angle:stage==='second'?-Math.PI/2:Math.PI/2,way:1,d:0,moving:false,done:false,
      progress:0,stalled:true,earned:0,personal:0,last:-99,why:'需要掩护',threat:0,flank:null}
  }
  function cover(a,amount){
    const h=s.convoy
    if(!h||h.done||s.visiting&&!s.field)return
    const credit=amount>0?amount:.3
    h.earned=Math.min(1.18,h.earned+credit*(s.stage==='stand'?.147:.212))
    h.last=s.time;h.personal++
    if(a)a.coveredAt=s.time
  }
  function graze(origin,dir,max){
    const h=s.convoy
    if(!h||h.done)return
    let near=null,d2=1.19
    for(const a of foes)if(a.live&&a.root.visible&&!a.retreat&&!(s.time-a.coveredAt<1.4)){
      const x=a.pos.x-origin.x,y=a.pos.y+1.19-.41*a.crouch-origin.y,z=a.pos.z-origin.z
      const along=x*dir.x+y*dir.y+z*dir.z
      if(along<0||along>max+.12)continue
      const dd=x*x+y*y+z*z-along*along
      if(dd<d2){near=a;d2=dd}
    }
    if(near){
      near.stagger=Math.max(.34,near.stagger)
      near.cd=Math.max(.95,near.cd)
      cover(near,.32)
    }
  }
  function assign(a,order){
    a.climber=null;a.climb13=-1;a.ladder13=-1;a.inside13=false;a.coveredAt=-10
    if(!charges.has(s.stage)||s.homeFloor!==2||s.floor!==2||a.carrier)return
    // Every assault detail sends a man towards the wall. Other men retain
    // their street positions. Delayed reserves can still climb after a lull.
    if(order%3!==2&&order%7!==4)return
    const path=a.approach
    const x=path.lane+(order%2?.59:-.59)
    a.climber={x,fromZ:0,wait:1.27+.22*(order%4),phase:0,t:0}
  }
  function climbing(a,dt){
    const c=a.climber
    if(!c||a.inside13)return false
    if(c.phase===0){
      if(s.floor!==2||a.age<c.wait)return false
      if(foes.some(b=>b!==a&&b.live&&b.climber&&b.climber.phase>0&&!b.inside13&&Math.abs(b.climber.x-c.x)<.82))return false
      c.phase=1;c.start=a.pos.clone()
    }
    if(s.floor!==2)return false
    c.t+=dt
    if(c.phase===1){
      const z=-1.606,d=Math.hypot(c.x-a.pos.x,z-a.pos.z)||.001
      const k=Math.min(1,(a.wound==='leg'?1.66:3.89)*dt/d)
      a.pos.x+=(c.x-a.pos.x)*k;a.pos.z+=(z-a.pos.z)*k
      a.speed=3.89;a.move=1;a.aim=0;a.crouch*=.84
      face(a,new V(c.x,g.ground+1.3,0),dt)
      if(d<2.4&&!levels.has(c.x)){levels.set(c.x,s.time);build(c.x);sound.play('timber',sat(c.x*.05,-1,1),.52)}
      if(d<.13){
        c.phase=2;c.t=0;a.root.rotation.y=0
        if(!s.lastWarning||s.time-s.lastWarning>2.3){s.lastWarning=s.time;note((c.x< -2?'西窗':c.x>2?'东窗':'正中窗口')+'有梯子！',1.47)}
      }
      return true
    }
    a.pos.x=c.x;a.root.rotation.y=0;a.pitch=0;a.speed=0;a.aim=0;a.crouch=0;a.move=.71
    if(c.phase===2){
      const u=a.ladder13=Math.min(1,c.t/2.38)
      a.pos.z=-1.606+.846*u;a.pos.y=g.ground+3.51*u
      if(u>=1){c.phase=3;c.t=0}
      return true
    }
    a.ladder13=-1
    const progress=a.climb13=Math.min(1,c.t/1.16)
    vaultRoot(a.pos,progress)
    if(progress>=1){
      a.inside13=true;a.climb13=-1;a.rusher=true;a.cd=.43
      a.approach.floor=0;a.pos.y=0
    }
    return true
  }
  function advance(dt){
    const h=s.convoy
    if(!h||h.done)return !!h?.done
    lane.set(h.x,1.19,h.z)
    let risk=null,remaining=0
    for(const a of foes)if(a.live&&!a.retreat){
      remaining++
      if(a.inside13||a.climb13>=0||a.ladder13>.58)risk=a
      else if(!risk&&a.pos.z<0&&a.pos.z> -10&&Math.abs(a.pos.x-h.x)<5&&s.time-a.coveredAt>2&&a.stagger<=0)risk=a
    }
    const clear=s.next===s.wave.length&&!remaining
    const nearby=!s.field&&range(p.pos,h)<=3.4
    const covered=h.earned>=.96
    const engaged=s.time-h.last<6.9
    const directEscort=clear&&(nearby||covered)
    const capable=!risk&&(directEscort||engaged&&h.progress<h.earned)
    h.stalled=!capable;h.threat=risk?.id||0;h.flank=risk?.pos||null
    h.why=risk?(risk.inside13?'清除闯入的敌兵':risk.pos.z< -2?'拦住逼近的敌兵':'阻止攀窗'):(clear&&!covered?'靠近队伍护送':'需要火力掩护')
    h.moving=capable
    if(!capable)return false
    const q=route[h.way],dx=q.x-h.x,dz=q.z-h.z,d=Math.hypot(dx,dz)||.001
    const speed=s.stage==='stand'?1.29:s.stage==='first'?2.22:1.76
    const k=Math.min(1,speed*dt/d)
    const bearing=Math.atan2(dx,dz)-h.angle
    h.angle+=Math.atan2(Math.sin(bearing),Math.cos(bearing))*(1-Math.exp(-dt*7))
    h.x+=dx*k;h.z+=dz*k;h.d+=k*d;h.progress=Math.min(1,h.d/length)
    if(k>=1&&++h.way===route.length){h.done=true;h.progress=1;h.moving=false;h.stalled=false;h.why='护送完成';h.threat=0;h.flank=null}
    return h.done
  }
  return {advance,assign,place,reset,climbing,cover,graze}
}
