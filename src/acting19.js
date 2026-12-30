import {attend20} from './respond20.js'
import * as T from '../vendor/three.module.js'
const {sin,cos,abs,max,min,sqrt,exp,atan2,PI}=Math
const clamp=T.MathUtils.clamp, smooth=T.MathUtils.smoothstep,V=T.Vector3
const s01=a=>clamp(a,0,1)
const interval=(t,a,b,c,d)=>smooth(t,a,b)*(1-smooth(t,c,d))
const diff=a=>atan2(sin(a),cos(a))

// A short performance score is evaluated for a live person, not for a
// camera. Near misses, the next speaker and a few words worth looking up
// at can all redirect the eyes before the head and the ribcage catch up.
function fresh(a){
  const seed=a.profile.face*143.37+a.profile.height*71.74
  return {seed,reserve:.44+.46*sin(seed),blink:0,gaze:0,up:0,yaw:0,pitch:0,twist:0,roll:0,
    attention:0,browL:0,browR:0,blinkL:0,blinkR:0,sneer:0,pull:0,purse:0,
    risk:0,start:-20,side:0,shake:0,shockYaw:0,delay:.047+.031*(1+sin(seed*2.819)),
    effort:0,alert:0,worry:0,squint:0,exhale:0,signal:0,shield:0,offer:0,draw:0,
    pain:0,ack:0,thought:0,caution:0,active:false,incident:0,gotHit:false,
    nearLook:false,lastT:-90,previousBeat:0,shoulder:0,surprise:0}
}
function impulse(a,x,z,t,strength){
  const v=a.acting19??=fresh(a)
  if(t-v.start<.18&&strength<v.risk)return
  const yaw=diff(atan2(x-a.pos.x,z-a.pos.z)-a.root.rotation.y)
  v.start=t;v.risk=strength;v.side=sin(yaw);v.shockYaw=clamp(yaw,-1.27,1.27)
  v.incident++
}
export function direction19(game,s,friends,foes){
  const p=s.p,here=new V(),there=new V()
  let last=-20,distance=0
  function reset(a){a.acting19=fresh(a)}
  function blast(at,power){
    if(!s.stage||s.done)return
    const level=max(.28,power)
    for(const batch of [friends,foes])for(const a of batch){
      if(!a.live||!a.root.visible)continue
      const dist=a.pos.distanceTo(at)
      const radius=level*18.3
      if(dist>=radius)continue
      const covered=!game.sight(here.copy(a.pos).setY(a.pos.y+1.39-.5*a.crouch),there.copy(at).setY(at.y+.414))
      const strength=s01(.14+level*(1-dist/radius)*1.05)*(covered?.56:1)
      impulse(a,at.x,at.z,s.time+dist/340,strength)
      if(strength>.56&&!a.injured){
        a.cd=max(a.cd,.298+.41*strength)
        a.suppressed14=max(a.suppressed14||0,s.time+.69*strength)
      }
    }
    const d=at.distanceTo(p.pos)
    if(d<14&&(!s.lastShell19||s.time>=s.lastShell19.at)){
      s.lastShell19={at:s.time,d,x:at.x,z:at.z,power}
      p.suppression=max(p.suppression||0,s01(1.21-d/12))
      p.shake=max(p.shake,.021*(1-d/14))
    }
  }
  function near(actor,at,force=.51){
    if(!actor.live||!actor.root.visible)return
    impulse(actor,at.x,at.z,s.time,force)
  }
  function alarm(v,origin,side){
    // Trigger once per actual passing round, not every rendered tracer.
    if(s.time-last<.133&&s.time>last)return
    const dx=v.x-origin.x,dy=v.y-origin.y,dz=v.z-origin.z,ss=dx*dx+dy*dy+dz*dz
    const group=side==='ally'?foes:friends
    for(const a of group){
      if(!a.live||!a.root.visible)continue
      here.copy(a.pos);here.y+=1.522-.496*a.crouch
      const along=clamp(((here.x-origin.x)*dx+(here.y-origin.y)*dy+(here.z-origin.z)*dz)/(ss||1),0,1)
      if(along<.08)continue
      there.lerpVectors(origin,v,along)
      distance=here.distanceTo(there)
      if(distance>.929)continue
      last=s.time;near(a,origin,.217+(1-distance)*.337)
    }
  }
  function update(a,dt,voice){
    const v=a.acting19??=fresh(a)
    const close=a.side==='ally',living=a.live&&!a.death,ct=s.time,D=ct-v.start-v.delay
    const ease=(x,y,rate)=>x+(y-x)*(1-exp(-min(.092,dt)*rate))
    const line=s.line,speaking=!!line&&line.actor===a.id&&close
    const age=speaking?ct-line.start:-1,remain=speaking?line.end-ct:-1
    const injury=a.injured||a.wound
    const fading=living?1:1-smooth(a.death||0,.063,.39)
    const remote=a.pos.distanceToSquared(p.pos)>30*30
    const fight=(!s.passive&&!!s.wave),post=a.job18
    const working=close&&s.front15&&(s.frontRun?.item?.kind||'')
    const strain=s01((a.pressure14||0)+.22*(a.alert14||0))
    const free=!(a.climb13>=0||a.ladder13>=0||a.thrustTime>=0||a.parried>=0||a.reload15>=0||a.injured||s.gunAway)
    const atEase=(1-(a.aim||0))*(1-a.move*.91)*(1-a.hit)*(free?1:0)*fading
    const jolt=interval(D,-.012,.071,.152,.502)*v.risk*fading
    const cover=interval(D,.016,.139,.307,.87)*v.risk*fading
    const wince=interval(D,-.04,.021,.115,.227)*v.risk*fading
    const check=interval(D,.191,.398,.899,1.58)*v.risk
    const injured=injury?1:0,low=close&&a.id===1&&s.stage==='aid'
    const seed=v.seed
    v.shake=ease(v.shake,jolt,33)
    v.surprise=ease(v.surprise,check,12)
    v.pain=ease(v.pain,s01((a.hit||0)*1.5+.43*injured+.44*cover),injury?13:6)
    v.effort=ease(v.effort,s01(.14+.67*a.move+.44*strain+.53*injured+.62*jolt),a.move>.3?5.2:.83)
    v.alert=ease(v.alert,s01(strain+.49*Number(fight)+v.risk*interval(D,-.04,.06,.7,2.8)+.6*(a.hit||0)),7.3)
    const listening=close&&!speaking&&line&&line.actor>=0&&friends[line.actor]?.root.visible&&a.pos.distanceToSquared(friends[line.actor].pos)<92
    const familiar=speaking||listening
    const nearPlayer=a.pos.distanceToSquared(p.pos)<(post===0?34:11)
    const relaxed=close&&living&&!s.wave&&!s.visiting&&!a.injured&&!s.voyage17
    const respond=interval(ct-s.lastCommand19,0,.145,.6,1.18)
    let yaw=0,pitch=0,attention=0
    if(!remote&&living){
      if(listening){
        const partner=friends[line.actor]
        there.copy(partner.pos);there.y+=1.473-.471*partner.crouch
        attention=1-smooth(a.aim,.19,.821)
      }else if(close&&(speaking||nearPlayer&&(relaxed||low))){
        there.copy(p.pos)
        if(speaking&&line.look19>=0&&friends[line.look19]?.root.visible){
          const partner=friends[line.look19];there.copy(partner.pos);there.y+=1.49-.433*partner.crouch
        }
        attention=(speaking?1:.86)*(1-.87*a.aim)
      }else if(relaxed&&working&&post!==2&&s.goal?.[2]&&s.goal[2].distanceToSquared(a.pos)<163){
        there.copy(s.goal[2]);attention=.64
      }
      if(attention>0){
        const x=there.x-a.pos.x,z=there.z-a.pos.z
        yaw=diff(atan2(x,z)-a.root.rotation.y)
        pitch=atan2(there.y-a.pos.y-1.487+.46*a.crouch,sqrt(x*x+z*z)+.01)
        if(abs(yaw)>1.78){attention*=.16;yaw=0}
        else yaw=clamp(yaw,-1.107,1.107)
      }
    }
    if(!Number.isFinite(respond))v.draw=0
    const thought=(sin(seed*.871+ct*.75)+.63*sin(seed*1.1+ct*.113))*.088
    yaw=clamp(yaw*attention+check*v.shockYaw*.73+thought*(1-attention),-1,1)*fading
    const words=speaking?interval(age,.012,.16,.29,.8):0
    const closeWord=speaking?interval(remain,.04,.2,.31,.64):0
    const shock=cover*.224
    const confirm=listening?interval(line.end-ct,-.02,.16,.34,.61):0
    const tired=sin(seed+1.37*ct)*.5+.5
    const ache=low?.4+.6*tired:injured*.4*tired
    const beat20=attend20(v,a,s,game,dt)
    yaw=yaw*(1-.49*beat20.watch)+.47*beat20.angle*beat20.watch+.09*beat20.arm*beat20.winced
    const phrase=speaking?max(0,(voice??.48)-v.previousBeat):0
    v.previousBeat=voice??0
    v.ack=ease(v.ack,.162*beat20.confirm+.05*beat20.hand+.084*words-.068*closeWord+.104*confirm+.071*phrase,15)
    v.draw=ease(v.draw,relaxed&&nearPlayer&&!speaking&&working&&['deliver','load','phone','lamp','sort','use'].includes(working)?.63:0,6)
    const aTilt=(-clamp(pitch,-.6,.63)*attention+v.ack+shock+.143*ache+.09*v.draw+.183*beat20.reach+.093*beat20.roll+.151*beat20.jolt-.146*beat20.vertical*beat20.sweep)*fading
    v.attention=ease(v.attention,attention,12)
    // Saccade rises in ~40 ms, the head follows in ~130 ms and
    // the shoulders in ~260 ms. Keep the sighting eye fixed while aiming.
    v.gaze=ease(v.gaze,yaw,46)
    v.up=ease(v.up,-aTilt,36)
    v.yaw=ease(v.yaw,yaw*.83,10.8)
    v.pitch=ease(v.pitch,aTilt*.76,11.7)
    v.twist=ease(v.twist,clamp(v.yaw*.228,-.209,.209)*atEase,6.83)
    v.roll=ease(v.roll,(v.reserve*.038*attention+v.side*shock*.643+injured*.044*sin(ct*3+seed))*fading,10)
    v.shoulder=ease(v.shoulder,cover*.17+v.ack*.48,16)
    v.caution=ease(v.caution,cover+.18*strain,cover>v.caution?19:6)
    v.shield=ease(v.shield,(v.risk>.47?interval(D,.018,.197,.42,.891):0)*atEase*(1-strain*.42),19)
    const gesture=speaking&&!line.shout?interval(age,.13,.39,.87,1.33):0
    v.offer=ease(v.offer,gesture*atEase*([50,51,55,56,59,1,7,15,23,27,28].includes(line?.index)?1:.34),11)
    v.signal=ease(v.signal,speaking&&line.shout?interval(age,.055,.176,.43,.717)*atEase:0,16)
    const fatigue=s01(.38*v.effort+.11+.17*tired)
    const privateLine=speaking&&[7,18,19,50,51,55,59,33].includes(line.index)
    const faintSmile=privateLine&&[50,51,55,33].includes(line.index)?.84:0
    const pain=s01(.47*v.pain+.57*v.caution+.72*(a.hit||0))
    const worry=injured*.55+Number(!!listening)*.36+v.surprise*.56
    v.worry=ease(v.worry,worry,7.6)
    const lift=clamp((.53*words+.69*check+.12*attention+.38*v.worry-.5*pain-.14*fatigue)*fading,-.78,1)
    v.browL=ease(v.browL,lift+.116*v.reserve+.21*max(0,v.side)*check,12)
    v.browR=ease(v.browR,lift-.102*v.reserve+.21*max(0,-v.side)*check,10)
    v.purse=ease(v.purse,(.167*beat20.airway+.44*pain+.216*strain+.23*v.worry)*(1-.86*(voice||0))*fading,14)
    v.pull=ease(v.pull,(faintSmile-.65*ache-.43*pain)*fading,9)
    v.sneer=ease(v.sneer,clamp(1.1*pain+.22*cover+.11*fatigue,0,1)*fading,13)
    const blinkTime=(ct+.131*seed)%(3.77+.361*sin(seed))
    const micro=interval(blinkTime,.005,.049,.084,.164)*(.36+.46*fatigue)
    v.blinkL=max(wince,micro,beat20.winced*.884)
    v.blinkR=max(interval(D,-.029,.041,.127,.243)*v.risk,micro*.972,beat20.winced*.734)
    v.squint=clamp(.42*strain+.25*pain+.114*fatigue+.09*(s.night?0:1),0,.83)
    v.exhale=.549*beat20.airway+sin(ct*(2.95+1.73*v.effort)+seed)*v.effort*fading
    v.purse=clamp(v.purse,0,1)
    v.lastT=ct;v.active=living;v.nearLook=!!familiar
    return v
  }
  game.scene.userData.react19=blast
  return {reset,update,near,blast,alarm}
}
