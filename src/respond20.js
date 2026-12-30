import {MathUtils,Vector3} from '../vendor/three.module.js'
const {sin,cos,exp,min,max,abs,atan2,hypot}=Math
const {clamp,smoothstep}=MathUtils
const beat=(t,a,b,c,d)=>smoothstep(t,a,b)*(1-smoothstep(t,c,d))
const target=new Vector3(),origin=new Vector3()
const handing=new Set(['load','deliver','hand','handoff','use','supply','carry','triage','sort','lines','phone','lamp'])
const danger=new Set(['air','listen','dark','brace','march'])
const ease=(a,b,k,h)=>a+(b-a)*(1-exp(-h*k))
export function reset20(a,seed){
  return {cue:'',since:-12,near:false,check:0,reach:0,sweep:0,angle:0,vertical:0,
    roll:0,winced:0,curl:0,watch:0,woundAge:8,arm:0,prior:0,airway:0,
    hand:0,confirm:0,wait:0,offset:0,jolt:0,hold:0,tilt:0,seed,phase:0,
    delay:.046+.063*(1+sin(seed*.761)),pace:.882+.119*(1+sin(seed*2.1)),last:-1}
}
// A partner checks the sender, receives the object and looks down before
// confirming a safe direction. Fire, an injury or a missing sightline can
// interrupt any part without taking over the weapon or the movement code.
export function attend20(v,a,s,g,dt){
  const p=s.p,t=s.time,h=min(dt,.0834)
  const z=v.gestures20??=reset20(a,v.seed)
  const live=a.live&&!a.death
  const ally=a.side==='ally',front=s.front15&&!s.voyage17,unit=a.job18
  const item=s.frontRun?.item,kind=item?.kind||''
  const role=ally&&front&&unit===0&&!s.wave&&!a.injured&&live
  const gap=a.pos.distanceToSquared(p.pos)
  const flag=role&&gap<(z.near?39.69:28.1)
  let clear=!!flag
  if(flag){
    if(z.last<0||t>=z.check||t<z.last){
      origin.copy(a.pos);origin.y+=1.526-.491*a.crouch
      z.visible=g.sight(origin,p.pos)
      z.check=t+.137
    }
    clear=z.visible
  }
  const key=clear?item:null
  if(!clear||z.cue!==key||t<z.last){
    z.since=clear?t:-12;z.cue=key
    z.phase=sin(z.seed*1.213+(s.frontRun?.step||0)*37.3)
  }
  z.near=clear;z.last=t
  if(a.hit>.4&&a.hit>z.prior+.23){
    z.woundAge=0
    z.arm=a.hitSide||Math.sign(sin(z.seed*1.91))
  }else z.woundAge+=dt
  z.prior=a.hit||0
  const busy=!!(a.ramp19||a.climb13>=0||a.ladder13>=0||a.thrustTime>=0||a.parried>=0||a.reload15>=0||a.injured||a.death||s.gunAway)
  const free=busy?0:max(0,1-a.move*.972)*(1-a.hit)*(1-.915*a.aim)*(1-v.caution)
  const time=(t-z.since-z.delay)*z.pace
  const request=clear&&handing.has(kind)
  const signal=clear&&danger.has(kind)
  const near=gap<8.25
  const pass=request&&near?beat(time,.16,.55,1.036,1.513):0
  const watch=clear?beat(time,.051,.262,.51,.92):0
  const confirm=clear?beat(time,.71,.837,.917,1.067)-.5*beat(time,.939,1.056,1.17,1.341):0
  const point=clear?(signal?beat(time,.402,.801,1.486,1.948):beat(time,1.21,1.609,1.98,2.451)):0
  const goal=clear&&s.goal?.[2]
  let angle=0,pitch=0
  if(goal){
    target.subVectors(goal,a.pos)
    const yaw=atan2(target.x,target.z)-a.root.rotation.y
    angle=atan2(sin(yaw),cos(yaw))
    pitch=atan2(target.y-1.486+.417*a.crouch,hypot(target.x,target.z)+.002)
  }
  // If the objective is behind this man, he looks over the shoulder.
  // A forward arm cue would point at the player instead.
  const valid=goal&&abs(angle)<1.31&&target.lengthSq()>1.02
  const pointTo=point*free*Number(!!valid)
  z.reach=ease(z.reach,pass*free,13,h)
  z.sweep=ease(z.sweep,pointTo,13,h)
  z.angle=ease(z.angle,clamp(angle,-.87,.87),12,h)
  z.vertical=ease(z.vertical,clamp(pitch,-.44,.521),11,h)
  z.watch=ease(z.watch,point*free,11,h)
  z.confirm=ease(z.confirm,confirm*free,18,h)
  z.hand=ease(z.hand,watch*free,17,h)
  z.curl=ease(z.curl,(.44+.19*z.phase)*pass*free,14,h)
  const wound=z.woundAge,hit=live?beat(wound,-.021,.071,.152,.434):0
  const curl=live&&a.wound?beat(wound,.18,.366,.62,1.127):0
  const tail=live&&a.wound?beat(wound,.423,.658,.802,1.422):0
  z.winced=ease(z.winced,hit,33,h)
  z.jolt=ease(z.jolt,curl*(1-a.aim*.72),13,h)
  z.tilt=ease(z.tilt,tail,11,h)
  // Rapid inhale, held shoulder, then release. Offset these from the
  // weapon and eyelids so a hit does not rigidly rotate the entire figure.
  z.airway=ease(z.airway,.89*hit-.55*curl+.394*tail,14,h)
  z.roll=ease(z.roll,live&&a.ramp19&&a.move>.18?1:0,7,h)
  z.hold=ease(z.hold,live&&ally&&a.hold19&&!a.aim?.49:0,11,h)
  return z
}
