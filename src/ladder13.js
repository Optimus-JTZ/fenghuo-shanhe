import * as T from '../vendor/three.module.js'

// The dimensions below match the 12 physical rungs and the assault
// trajectory in escort13. Targets are in metres before actor scaling.
const V=T.Vector3,Q=T.Quaternion,E=T.Euler
const {sin,cos,PI,min,max,floor}=Math
const ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const axis=new V(0,0,1)
const back=new Q().setFromUnitVectors(axis,new V(.312,.946,-.087).normalize())
const start=.102,interval=.319,slope=.241,rise=3.51
const swing=t=>ease(t,.064,.933)
const lift=t=>sin(PI*swing(t))

export function ladderPose(root,body,head,gun,limbs,solve){
  const from=new V(),to=new V(),goal=new V(),pole=new V(),offset=new V()
  const inv=new Q(),q=new Q(),e=new E(0,0,0,'YXZ')
  const wrists=limbs.map(()=>({q:new Q(),p:new V()}))
  let engaged=false,previous=-10
  return function climbPose(ladder,climb,death){
    if(death>0||ladder<0&&climb<0){engaged=false;previous=-10;return}
    if(ladder>=0)engaged=true
    if(!engaged)return
    const u=ladder>=0?min(1,ladder):1
    const vault=max(0,climb)
    const seconds=ladder>=0?(u-1)*2.38:vault*1.16
    const dt=seconds-previous
    previous=seconds
    const approach=ease(u,0,.061)
    const weight=approach*(1-ease(vault,0,.176))
    const line=rise*u/interval,k=floor(line),f=line-k
    const sway=-sin(line*PI),drive=sin(2*PI*f-.47)
    const top=ease(u,.86,1)
    const sx=1/root.scale.x,sy=1/root.scale.y,sz=1/root.scale.z
    // The centre of mass moves towards the planted leg, then the opposite
    // shoulder takes the pull. Stay inside the rails without scaling the rig.
    body.position.lerp(goal.set(.037*sway*sx,.778+.028*drive+.054*top,.088+.053*top),weight)
    body.quaternion.slerp(q.setFromEuler(e.set(.251+.056*drive+.167*top,
      .072*sway,-.067*sway)),weight)
    inv.copy(body.quaternion).invert()
    head.position.lerp(goal.set(0,.526,.041),weight)
    head.quaternion.slerp(q.setFromEuler(e.set(-.286+.051*drive+.237*top,
      .068*cos(PI*line),.063*sway)).premultiply(inv),weight)
    body.morphTargetInfluences[0]+=weight*(.46+.17*drive-body.morphTargetInfluences[0])
    // Swing the butt around the outside shoulder, never through the chest.
    const sling=ease(u,0,.09)*(1-ease(vault,.295,.861))
    const transfer=sin(PI*sling)
    gun.position.lerp(goal.set(-.188,-.127,-.247),sling)
    gun.position.x-=.316*transfer
    gun.position.y+=.085*transfer
    gun.quaternion.slerp(back,sling)
    const y=rise*u,z=.322-.846*u
    const armClock=line+.414,stage=floor(armClock),fraction=armClock-stage
    for(const arm of limbs){
      const {s,boot,thigh,shin,upper,fore,shoulder,palm,hand}=arm,lead=s===1
      const moving=lead===(k%2===0)
      // Toe planted just beyond the rung. Clear the next timber by drawing
      // the knee out and the foot back before putting weight on the sole.
      const footIndex=min(11,k+(moving?2*swing(f):1))
      const bar=start+interval*footIndex,peak=moving?lift(f):0
      const rank=bar-y
      const pushOff=lead?ease(u,.946,1):0
      goal.set(s*(.137+.026*peak)*sx,(rank+.124+.053*peak+.128*pushOff)*sy,
        (z+slope*bar-.108-.148*peak-.053*pushOff)*sz)
      boot.position.lerp(goal,weight)
      boot.quaternion.slerp(q.setFromEuler(e.set(.085+.265*peak+.065*pushOff,
        s*.094,s*.011)),weight)
      from.set(.09*s,.004,0).applyQuaternion(body.quaternion).add(body.position)
      pole.set(s*(.56+.41*peak),.147,.94-.27*peak)
      solve(thigh,shin,from,boot.position,pole,.42)
      thigh.geometry.userData.tailor?.(thigh,shin)
      // Hands move half a beat before the opposite foot. Once past the
      // top rung, grip the wooden rail and then the face of the windowsill.
      const change=lead!==(stage%2===0)
      const barIndex=3+stage+(change?2*swing(fraction):1)
      const rail=ease(barIndex,11,12)
      const sill=lead?ease(u,.806,.956):ease(u,.864,1)
      const float=change?lift(fraction)*(1-sill):0
      // Once the hands leave the last upright they push against a fixed
      // point on the lip. Compensate for the moving vault root instead of
      // carrying that point up into the air with the pelvis.
      const holdY=min(start+barIndex*interval,4.021)+.844*sill
      const holdZ=slope*min(holdY,4.021)+.341*sill
      const carryY=climb>=0?root.position.y+.24:0
      const carryZ=climb>=0?root.position.z+.76:0
      goal.set(s*(.176+.118*rail-.049*sill)*sx,
        (holdY-y+.013*float-carryY)*sy,(z+holdZ-.116*float-carryZ)*sz)
      // Blend from the rung orientation into the existing hand plant while
      // vaulting. Keep the sling up until the right wrist retrieves it.
      const grip=approach*(1-ease(vault,lead?.334:.174,lead?.692:.469))
      q.setFromEuler(e.set(-.164-.58*float-.19*sill,
        -s*1.46*(1-rail)+.27*s*rail,PI-.19*s*(rail+float)))
      offset.set(lead?-.043:.048,lead?.052:.038,lead?.052:.069).applyQuaternion(q)
      goal.sub(offset).sub(body.position).applyQuaternion(inv)
      q.premultiply(inv)
      to.copy(palm.position)
      const take=ease(vault,lead?.37:.196,lead?.56:.369)*sling
      to.lerp(offset.copy(hand).applyQuaternion(gun.quaternion).add(gun.position),take)
      palm.quaternion.slerp(gun.quaternion,take)
      to.lerp(goal,grip)
      offset.subVectors(to,shoulder)
      if(offset.lengthSq()>.588*.588)to.copy(shoulder).addScaledVector(offset,.588/offset.length())
      palm.quaternion.slerp(q,grip)
      // The raised palm and the grip can cross the quaternion antipode as
      // the gun swings over the shoulder. Bound rotation only on release,
      // keeping the planted wrist fully locked to the rung or sill.
      const previousHand=wrists[lead?1:0]
      if(dt>0&&dt<.125&&(grip<.999||u<.14)){
        const d=previousHand.p.distanceTo(to)
        const limit=(u<.14?7.9:6.1)*dt
        if(d>limit)to.lerp(previousHand.p,1-limit/d)
        palm.quaternion.copy(previousHand.q.rotateTowards(palm.quaternion,dt*(u<.14?23.7:18.4)))
      }
      previousHand.q.copy(palm.quaternion);previousHand.p.copy(to)
      palm.position.copy(to)
      const flex=palm.morphTargetInfluences
      if(flex){
        flex[0]+=grip*(.12+.55*float+.24*sill-flex[0])
        flex[1]*=1-grip
      }
      pole.set(s*(.61+.28*float),-.96-.17*float,-.62)
      solve(upper,fore,shoulder,to,pole,.298)
      upper.geometry.userData.tailor?.(upper,fore)
    }
    if(vault>.866)engaged=false
  }
}
