import {Vector3 as V} from '../vendor/three.module.js'
export const capacity=p=>p.sidearm?10:5
export const period=p=>p.sidearm?.218:1.18
export const stations={1:new V(-16,1.1,25.35),2:new V(1.75,1.29,5.8),3:new V(-16,1.1,25.35),7:new V(3.23,1.17,2.334)}
export function arsenal(p,s,foes,game,sound,note,posSound,down,damage){
  const v=new V(),t=new V(),eye=new V()
  function snapshot(){
    const rifle=p.sidearm?p.other:[p.clip,p.reserve]
    const pistol=p.sidearm?[p.clip,p.reserve]:p.other
    return {rifle:[...rifle],pistol:[...pistol],unlocked:p.hasPistol,selected:p.sidearm,
      packs:{...p.packs},grenades:p.grenades,rounds:p.rounds}
  }
  function reset(check,carry){
    const issued=check!==0&&check!==6
    const late=issued&&check>=3&&check!==19
    const rifle=carry?.rifle??(issued?[5,5]:[0,0]),pistol=carry?.pistol??[late?8:0,0]
    p.hasPistol=carry?!!carry.unlocked:late
    p.sidearm=p.hasPistol&&!!carry?.selected
    ;[p.clip,p.reserve]=p.sidearm?pistol:rifle
    p.other=[...(p.sidearm?rifle:pistol)]
    p.grenades=carry?.grenades??(issued?1:0)
    p.packs={1:4,2:4,3:7,7:3,...carry?.packs}
    p.rounds=carry?.rounds??0
    Object.assign(p,{swap:1,knife:-1,guard:0,parry:-1,requestKnife:false,requestGun:null,guardAge:0,guardLock:0,cut:false})
  }
  function replenish(floor){
    if(!p.packs[floor]){note('箱子空了　·　去三楼弹药库或一楼物资台');return false}
    const rifle=p.sidearm?p.other:[p.clip,p.reserve],pistol=p.sidearm?[p.clip,p.reserve]:p.other
    const count=floor===1||floor===3?10:5
    const rounds=Math.max(0,Math.min(count,15-rifle[0]-rifle[1]))
    const extra=p.hasPistol&&(floor===1||floor===3)?Math.max(0,Math.min(5,10-pistol[0]-pistol[1])):0
    const grenade=(floor===1||floor===3)&&p.grenades<1?1:0
    if(!(rounds+extra+grenade)){note('随身弹袋已满');return false}
    rifle[1]+=rounds;pistol[1]+=extra;p.grenades+=grenade
    p.reserve=p.sidearm?pistol[1]:rifle[1]
    p.packs[floor]--
    note([rounds?'步枪弹 ＋'+rounds:'',extra?'手枪弹 ＋'+extra:'',grenade?'手榴弹 ＋1':'','余 '+p.packs[floor]+' 包'].filter(Boolean).join('　'))
    sound.play('grabClip')
    return true
  }
  function switchGun(sidearm){
    if(sidearm&&!p.hasPistol){note('换防后，去一楼领取驳壳枪');return}
    if(p.sidearm!==sidearm)p.requestGun=sidearm
  }
  const can=()=>!s.passive&&!s.travel&&!s.intro&&s.stage!=='supply'&&(!s.visiting||s.field)&&!s.transfer
  const inactive=()=>p.knife>=0||p.guard>.16||p.swap<1
  function knife(){
    if(can()&&p.knife<0&&p.swap===1)p.requestKnife=true
  }
  function face(a){
    const x=a.pos.x-p.pos.x,z=a.pos.z-p.pos.z
    return -(x*Math.sin(p.yaw)+z*Math.cos(p.yaw))/Math.max(.02,Math.hypot(x,z))
  }
  function slash(){
    let target=null,best=-10
    for(const a of foes){
      if(!a.live)continue
      t.copy(a.pos).setY(a.pos.y+1.19-.33*a.crouch)
      const d=t.distanceTo(p.pos),dot=face(a)
      if(d>1.96||dot<(d<.78?.21:.54)||!game.sight(p.pos,t))continue
      const score=1.73*dot-d+(a.parried>=0?.29:0)
      if(score>best){best=score;target=a}
    }
    if(!target)return
    const a=target
    a.hit=1;a.hitSide=Math.sin(p.yaw-a.root.rotation.y);a.hitHigh=.23
    a.strike={dx:a.pos.x-p.pos.x,dz:a.pos.z-p.pos.z,high:'torso',melee:true}
    posSound('strike',a.pos,.93);s.hitUntil=s.time+.195
    document.getElementById('hitmark').style.color='#fff0d4'
    s.stats.cuts=(s.stats.cuts||0)+1;down(a,true)
    a.thrustTime=a.parried=-1
  }
  function step(dt,block){
    p.guardLock=Math.max(0,p.guardLock-dt)
    if(p.parry>=0){p.parry+=dt;if(p.parry>.39)p.parry=-1}
    if(p.knife>=0){
      const before=p.knife;p.knife+=dt
      if(before<.31&&p.knife>=.31)slash()
      if(p.knife>.72)p.knife=-1
    }
    if(p.swap<1)p.swap=Math.min(1,p.swap+dt/.48)
    if(!can()){p.requestKnife=false;p.guard=0;p.requestGun=null;return}
    if(p.requestGun!=null&&p.swap>=1&&p.knife<0&&p.toss<=0&&p.shot>.36){
      if(p.sidearm!==p.requestGun){
        const prev=[p.clip,p.reserve];[p.clip,p.reserve]=p.other;p.other=prev
        p.reload=-1;p.needsReload=false;p.wantsFire=0;p.sidearm=p.requestGun
        p.swap=0;p.shot=99;p.keyAim=false;sound.play('grabClip',.3,.71)
      }
      p.requestGun=null
    }
    if(p.requestKnife){
      p.requestKnife=false
      if(p.toss<=0&&p.swap>=1){
        p.knife=0;p.guard=0;p.wantsFire=0;p.needsReload=false;p.reload=-1
        p.keyAim=false;sound.play('swish',.21,.84)
      }
    }
    const guarding=block&&p.reload<0&&p.toss<=0&&p.knife<0&&p.swap>=1&&p.guardLock<=0
    p.guardAge=guarding?p.guardAge+dt:0
    p.guard+=(Number(guarding)-p.guard)*(1-Math.exp(-dt*21))
    if(p.guardAge>1.61){p.guardLock=.72;p.guardAge=0}
    if(inactive()){p.throw=false;p.wantsFire=0}
  }
  function duel(a,dt,d){
    if(a.parried>=0){
      a.parried+=dt
      if(a.parried>.79)a.parried=-1
      else{a.move=0;a.aim=0;a.speed=0;return true}
    }
    if(a.thrustTime<0){
      if(d>1.69||a.duelWait>s.time||!game.sight(eye.copy(a.pos).setY(a.pos.y+1.26),p.pos))return false
      if(foes.some(b=>b.live&&b!==a&&b.thrustTime>=0&&b.thrustTime<.53))return false
      a.thrustTime=0
      posSound('swish',a.pos,.66)
    }
    const last=a.thrustTime;a.thrustTime+=dt
    a.move=0;a.speed=0;a.aim=0
    if(last<.54&&a.thrustTime>=.54&&d<1.95&&Math.abs(p.foot-a.pos.y)<.7&&game.sight(eye.copy(a.pos).setY(a.pos.y+1.23),p.pos)){
      const dot=v.copy(p.pos).sub(a.pos).setY(0).normalize().dot(t.set(Math.sin(a.root.rotation.y),0,Math.cos(a.root.rotation.y)))
      if(dot>.54){
        if(p.guard>.39&&face(a)>.34){
          p.parry=0;p.guardLock=.32;a.parried=0;a.thrustTime=-1
          a.duelWait=s.time+1.47;a.cd=1.2
          sound.play('clash',0,1.18);note('挡开了　·　按 V 反击',.84)
          s.stats.blocks=(s.stats.blocks||0)+1
        }else damage(s.difficulty==='hard'?48:s.difficulty==='easy'?23:36,a.pos)
      }
    }
    if(a.thrustTime>1.18){a.thrustTime=-1;a.duelWait=s.time+.5}
    return true
  }
  return {snapshot,reset,replenish,switchGun,knife,step,inactive,duel}
}
