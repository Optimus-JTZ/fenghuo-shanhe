import * as T from '../vendor/three.module.js'
import {groundSupport16} from './contact16.js'

const V=T.Vector3,Q=T.Quaternion,E=T.Euler
const {sin,cos,min,max,sqrt,abs,PI,hypot}=Math
const sat=v=>max(0,min(1,v))
const blend=(a,b,t)=>a+(b-a)*t
const ease=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const pulse=(a,b,c,x)=>ease(a,b,x)*(1-ease(b,c,x))
const rnd=n=>T.MathUtils.euclideanModulo(sin(n*941.3+18.13)*47931.4,1)

// Inverse-transform the projection, including the vertical scale
// of each bone. All coordinates here are local to the actor root.
const mat=new T.Matrix4()
function support(mesh,q){
  mat.makeRotationFromQuaternion(q)
  const e=mat.elements
  return groundSupport16(mesh,e[1]*mesh.scale.x,e[5]*mesh.scale.y,e[9]*mesh.scale.z)
}

export function casualty({root,body,head,helmet,gun,stock,bolt,limbs,link,seed}){
  const blade=gun.getObjectByName('bayonet')
  const kit=body.getObjectByName('webbing')
  const e=new E(0,0,0,'YXZ'),orient=new Q(),tmp=new Q(),inv=new Q(),world=new Q()
  const a=new V(),b=new V(),u=new V(),pitch=new V(),knee=new V(),target=new V()
  const n=new V(),side=new V(),travel=new V(),lean=new V(),hips=new V()
  const captured=new Map()
  const shoulderWorld=new V(),wristWorld=new V()
  const elbowQ=new Q(),probe=new V()
  function armFloor(o){
    const q=elbowQ.multiplyQuaternions(body.quaternion,o.quaternion)
    const y=probe.copy(o.position).applyQuaternion(body.quaternion).y+body.position.y
    return support(o,q)-y
  }
  const parts=[body,head,gun,...limbs.flatMap(h=>[h.boot,h.palm])]
  for(const o of parts)captured.set(o,{p:new V(),q:new Q()})
  const variation=rnd(seed),tempo=rnd(seed+2),pick=rnd(seed+9)
  let lastDeath=0,sign=1,fwd=-1,part,force,slide,sideHit,lead,limp,sink,roll,contact,kinetic
  let responseAge=9,alerted=false,calling=false
  // Read the last live pose before performance.js overwrites it. This keeps
  // a soldier shot mid-stride or halfway over the sill in his current pose.
  function begin({death,strike,hitSide,hitHigh,fallForward,move,speed,crouch,travelAngle}){
    const justFell=death>0&&(lastDeath===0||death<lastDeath)
    lastDeath=death
    if(!justFell)return
    for(const obj of parts){
      const c=captured.get(obj)
      if(obj.parent===body){
        c.p.copy(obj.position).applyQuaternion(body.quaternion).add(body.position)
        c.q.multiplyQuaternions(body.quaternion,obj.quaternion)
      }else{c.p.copy(obj.position);c.q.copy(obj.quaternion)}
    }
    const ca=cos(root.rotation.y),sa=sin(root.rotation.y)
    const dx=strike?.dx??0,dz=strike?.dz??0,length=hypot(dx,dz)||1
    const rx=(ca*dx-sa*dz)/length,rz=(sa*dx+ca*dz)/length
    part=strike?.high??(hitHigh<-.09?'leg':hitHigh>.63?'head':hitHigh>.4?'shoulder':'torso')
    if(strike?.melee)part='close'
    if(part==='arm'||part==='upper')part='shoulder'
    if(part==='shin'||part==='thigh'||part==='boot'||part==='knee')part='leg'
    sideHit=abs(hitSide)>.11?hitSide:abs(rx)>.11?rx:pick>.5?.44:-.44
    lead=sideHit>0?1:-1
    kinetic=move*sat((speed??2.5)/2.75)
    travel.set(sin(travelAngle)*kinetic,0,cos(travelAngle)*kinetic)
    force=strike?.blast?1.4:part==='close'?.72:part==='leg'?.6:part==='head'?.87:1
    sign=abs(rx)>.55?Math.sign(rx):lead
    fwd=fallForward==null?(rz*.57+travel.z*1.11+(variation-.52)*.82+(part==='leg'?.32:0)>0?1:-1):(fallForward?1:-1)
    const yaw=THREEclamp(rx*.67+travel.x*.41+sideHit*.22+sign*(.09+.21*tempo),-.97,.97)
    n.set(sin(yaw),0,fwd*cos(yaw))
    side.set(cos(yaw),0,-fwd*sin(yaw))
    roll=sign*(.12+.72*variation+(part==='shoulder'?.24:.012))
    contact=.674+.061*tempo-.118*crouch-(part==='leg'?.033:0)
    sink=part==='leg'?.055:part==='head'?.142:.104
    limp=part==='leg'?lead:sign
    slide=.165+.172*kinetic+.122*variation+.094*force
    const base=captured.get(body).p
    hips.copy(base).multiplyScalar(.37).addScaledVector(n,slide).addScaledVector(side,.065*sign).addScaledVector(travel,.095)
    hips.y=0
  }
  // Two equal segments with a circular hinge constraint. When the proposed
  // elbow would strike the floor, slide along the sphere intersection to
  // retain segment lengths instead of clipping or stretching the forearm.
  function pair(first,second,from,to,pole,length,clearance,local=false){
    u.subVectors(to,from)
    const span=u.length()
    if(span<.001)u.set(0,0,1)
    else u.divideScalar(span)
    const d=min(length*1.994,max(.009,span))
    to.copy(from).addScaledVector(u,d)
    const r=sqrt(max(.00001,length*length-d*d*.25))
    knee.lerpVectors(from,to,.5)
    pitch.copy(pole).addScaledVector(u,-u.dot(pole))
    if(pitch.lengthSq()<1e-7)pitch.set(0,1,0).cross(u)
    if(pitch.lengthSq()<1e-7)pitch.set(1,0,0)
    pitch.normalize()
    if(knee.y+r*pitch.y<clearance){
      const horizontal=hypot(u.x,u.z)
      if(horizontal>.0001){
        const amount=THREEclamp((clearance-knee.y)/(r*horizontal),-1,1)
        const across=sqrt(max(0,1-amount*amount))*(u.z*pitch.x-u.x*pitch.z>=0?1:-1)
        pitch.set((u.z*across-u.x*u.y*amount)/horizontal,horizontal*amount,
          (-u.x*across-u.z*u.y*amount)/horizontal)
      }
    }
    knee.addScaledVector(pitch,r)
    if(local)for(const pt of [from,knee,to])pt.sub(body.position).applyQuaternion(inv)
    link(first,from,knee,length);link(second,knee,to,length)
    first.geometry.userData.tailor?.(first,second)
  }
  function legs(soldier,t,drop,injury,win,settle){
    const {s,thigh,shin,boot}=soldier
    const c=captured.get(boot),bad=limp===s
    const weight=injury?1:ease(bad?sink:sink+.102,contact+(bad?.077:.159),t)
    const step=injury?0:pulse(.091,bad?.285:.36,contact,t)
    const drag=injury?0:pulse(.46,contact+.055,.903,t)
    if(injury){
      // The right leg is nearly straight, heel down, with the toes rolling
      // outwards. The planted left foot is close to the shin of that leg.
      orient.setFromEuler(e.set(s<0?-1.22:-.117,s*(.14+.04*win),s*(s<0?.32:.053)))
      target.set(s<0?-.185:.071,0,s<0?.718:.384)
      lean.set(s<0?-.34:.45+.081*win,s<0?.091:1,.09)
    }else{
      const angle=Math.atan2(n.x,n.z)+(fwd<0?PI:0)
      orient.setFromEuler(e.set(fwd>0?.18+.11*variation:-1.04,angle+s*(bad?.75:.43),s*(.77+.33*tempo)+.078*settle))
      target.copy(hips).addScaledVector(n,-(bad?.54+.041*tempo:.738)).addScaledVector(side,s*(bad?.358:.236))
      target.addScaledVector(side,s*drag*.051)
      lean.copy(n).multiplyScalar(fwd>0?.8:.36).addScaledVector(side,s*(bad?2.15:.7))
      lean.y=blend(.25,bad?.064:.335,weight)
      orient.copy(tmp.copy(c.q).slerp(orient,weight))
    }
    boot.quaternion.copy(orient)
    const floor=support(boot,orient)
    target.y=floor
    b.copy(c.p).lerp(target,weight)
    if(part==='close'&&!injury){
      const catchStep=pulse(.043,bad?.18:.265,.496,t)
      b.z-=catchStep*(bad?.179:.041)
      b.x+=s*catchStep*(bad?.076:.027)
      b.y+=.037*catchStep
    }
    b.y=max(floor,b.y+step*(bad?.068:.006)+settle*.026)
    if(!injury)b.addScaledVector(travel,step*(bad?.11:.24))
    a.set(.09*s,.004,0).applyQuaternion(body.quaternion).add(body.position)
    pair(thigh,shin,a,b,lean,.42,.103)
    boot.position.copy(b)
  }
  function arms(arm,t,slump,bounce){
    const {s,fore,upper,palm,shoulder}=arm,c=captured.get(palm)
    const catchSide=lead!==s,impact=contact-(fwd>0&&catchSide?.095:.025)
    const hold=ease(catchSide?.133:.063,impact+.083,t)
    const reach=pulse(.122,impact-.111,impact+.097,t)
    const release=ease(.083,.357,t)
    a.copy(shoulder).applyQuaternion(body.quaternion).add(body.position)
    target.copy(a).addScaledVector(n,catchSide?.262+.062*pick:-.194-.09*tempo)
    target.addScaledVector(side,s*(catchSide?.328:.405))
    target.y=.111
    b.copy(c.p).addScaledVector(travel,.112*reach).lerp(target,hold)
    b.addScaledVector(n,.091*reach).addScaledVector(side,s*.13*reach)
    b.y-=reach*(fwd>0&&catchSide?.333:.101)
    if(part==='close'&&!catchSide){
      // One hand slips off the wood to cover the wound while the other
      // continues to reach toward the ground.
      u.set(.035*s,.196,.192).applyQuaternion(body.quaternion).add(body.position)
      b.lerp(u,.97*pulse(.047,.23,.55,t))
    }
    orient.setFromEuler(e.set(.04,s*.65+Math.atan2(n.x,n.z),s*(1.16+.26*tempo)))
    orient.copy(tmp.copy(c.q).slerp(orient,ease(.125,impact+.132,t)))
    if(palm.morphTargetInfluences){
      palm.morphTargetInfluences[0]=release;palm.morphTargetInfluences[1]=0
      if(palm.morphTargetInfluences.length>2)palm.morphTargetInfluences[2]=0
    }
    const floor=support(palm,orient)
    b.y=max(floor,b.y)+bounce*.037
    if(slump>.63)b.y=blend(b.y,floor+bounce*.026,ease(.63,1,slump))
    lean.copy(side).multiplyScalar(s*.42).addScaledVector(n,catchSide?-.7:-.36)
    lean.y=-.76
    // Keep the wrist planted. Raise the cloth-covered shoulder by the
    // residual of the real sleeve and re-solve the bent elbow. Only the
    // small remainder, e.g. with the armband against the floor, is spread
    // over the whole chain. The hand remains attached throughout.
    shoulderWorld.copy(a);wristWorld.copy(b)
    pair(upper,fore,a,b,lean,.298,.111,true)
    if(shoulderWorld.y<.196||wristWorld.y<.126){
      const lift=armFloor(upper)
      if(lift>.00001){
        a.copy(shoulderWorld);a.y+=lift*1.06
        b.copy(wristWorld)
        pair(upper,fore,a,b,lean,.298,.113,true)
      }
      const delta=max(0,armFloor(upper),armFloor(fore),floor-probe.copy(b).applyQuaternion(body.quaternion).y-body.position.y)
      if(delta>.000001){
        probe.set(0,delta,0).applyQuaternion(inv)
        upper.position.add(probe);fore.position.add(probe);b.add(probe)
      }
    }
    palm.position.copy(b)
    palm.quaternion.multiplyQuaternions(inv,orient)
  }
  function looseRifle(t){
    const c=captured.get(gun)
    const release=part==='shoulder'?.064:part==='close'?.185:part==='leg'?.226:.132
    const drop=ease(release,.79,t),rotate=ease(release,.668,t)
    const extra=pulse(.605,.707,.798,t)+.37*pulse(.78,.833,.902,t)
    // Swing about the weapon's mass rather than the butt plate.
    const swivel=Math.atan2(n.x,n.z)+(fwd<0?PI:0)-sign*(.29+.24*pick)
    orient.setFromEuler(e.set(.017+.09*extra,swivel,sign*(1.54+.11*extra)))
    orient.copy(tmp.copy(c.q).slerp(orient,rotate))
    target.set(0,0,.49).applyQuaternion(c.q).add(c.p)
    b.copy(hips).addScaledVector(side,-sign*(.794+.097*variation)).addScaledVector(n,.04)
    target.lerp(b,drop).sub(a.set(0,0,.49).applyQuaternion(orient))
    const bayFloor=blade?.visible?support(blade,tmp.multiplyQuaternions(orient,blade.quaternion))-a.copy(blade.position).applyQuaternion(orient).y:0
    const off=max(support(gun,orient),support(stock,orient),support(bolt,orient),bayFloor)
    const elapsed=max(0,t-release)
    const y=c.p.y+.039*force*pulse(.0,.115,.37,t)-.49*stagger(t)-4.88*elapsed*elapsed
    target.y=max(off,y)+.076*extra
    gun.position.copy(target).sub(body.position).applyQuaternion(inv)
    gun.quaternion.multiplyQuaternions(inv,orient)
  }
  function finish({death,lowWound,injured,wince,breath,talk,attentionYaw,fallHeight=0,contactPose,
    dt,reset,distance,bandaging,heard}){
    const casualty=injured&&lowWound&&!death
    if(!death&&!casualty)return
    let t=death,drop=1,slump=1,bounce=0,neck=1
    if(casualty){
      if(reset){responseAge=9;alerted=calling=false}
      const call=heard||talk>.08||bandaging>.01
      if(!alerted&&distance<3.6||call&&!calling)responseAge=0
      calling=call
      if(distance<3.6)alerted=true
      if(distance>4.5)alerted=false
      responseAge+=reset?0:dt
      const look=pulse(.046,.286,1.62,responseAge)
      const drift=.023*breath+.055*wince
      body.rotation.set(.553+drift-.068*talk-.082*look,-.17+.12*attentionYaw,.25+drift,'YXZ')
      body.position.set(-.106,.139+.004*breath,-.095)
      body.morphTargetInfluences[0]=1
      body.position.y=max(body.position.y,support(body,body.quaternion))
      n.set(0,0,1);side.set(1,0,0)
      head.rotation.set(.185+.12*wince-.273*talk-.673*look-.133*sat(bandaging*5),
        .9*attentionYaw+.092*look,.122+.043*breath-.098*look,'YXZ')
      head.position.set(-.01,.517,.051)
      inv.copy(body.quaternion).invert()
      head.quaternion.premultiply(inv)
    }else{
      const c=captured.get(body)
      // A body which has not reached the ground after a long vault cannot
      // have a full ground reaction before the falling root comes to rest.
      if(fallHeight>.05)t*=1-.21*sat(fallHeight/1.67)
      const shock=pulse(0,.084,.303,t)*force
      const stumble=pulse(sink,.285,.57,t)
      const knee=pulse(sink,.405,.653,t)
      const first=ease(.075,.337,t)
      const hitFloor=ease(contact-.116,contact,t)
      bounce=pulse(contact,contact+.054,contact+.128,t)+.28*pulse(contact+.129,contact+.157,contact+.207,t)
      drop=ease(sink,contact,t)
      slump=ease(sink+(part==='leg'?.169:.083),contact+.018,t)
      neck=ease(sink+.176,contact+.107,t)
      if(contactPose){
        drop=blend(drop,contactPose.descent,.163)
        slump=blend(slump,contactPose.torso,.183)
        neck=blend(neck,contactPose.headFall,.185)
      }
      const heading=Math.atan2(n.x,n.z)+(fwd<0?PI:0)
      orient.setFromEuler(e.set(fwd*(1.63+.037*bounce),heading,0))
      orient.multiply(tmp.setFromEuler(e.set(0,roll+.073*bounce*sign,0)))
      body.quaternion.copy(c.q).multiply(tmp.setFromEuler(e.set(
        -.204*shock*(part==='head'?1.33:.81)+fwd*.215*knee,
        sideHit*.58*shock+.27*sign*stumble,sideHit*(.24*shock-.36*stumble))))
      const fold=part==='close'?pulse(.018,.206,.493,t):0
      if(fold)body.quaternion.multiply(tmp.setFromEuler(e.set(.38*fold+.108*stumble,.25*sign*fold,-.135*sign*fold)))
      body.quaternion.slerp(orient,slump)
      body.morphTargetInfluences[0]=sat(.8*knee+.22*slump)
      const floor=max(support(body,body.quaternion),
        kit?.visible?support(kit,body.quaternion):0)
      body.position.copy(c.p).lerp(hips,drop)
      if(fold){body.position.z-=.113*fold;body.position.x+=.046*sign*fold}
      body.position.addScaledVector(travel,.165*stumble).addScaledVector(side,.064*sign*shock)
      body.position.addScaledVector(n,.085*shock-.054*hitFloor*(1-ease(contact,.974,t)))
      let y=blend(c.p.y,floor,drop)-.179*knee+(force>1?.187:.025)*shock-.074*fold
      if(part==='leg')y-=.175*stumble
      body.position.y=max(floor,y)+.036*bounce
      inv.copy(body.quaternion).invert()
      const original=captured.get(head)
      orient.setFromEuler(e.set(fwd*1.404,heading,0))
      orient.multiply(tmp.setFromEuler(e.set(0,sign*(1.02+.65*variation),.20*sign)))
      world.copy(original.q).multiply(tmp.setFromEuler(e.set(-.44*shock+.34*knee,.481*sideHit*shock,-.274*sign*stumble)))
      if(fold)world.multiply(tmp.setFromEuler(e.set(.527*fold,-.22*sign*fold,.17*sign*fold)))
      world.slerp(orient,neck)
      head.quaternion.multiplyQuaternions(inv,world)
      head.position.set(0,.531-.031*first,.028)
      // The fitted head scales independently of the torso. Include the
      // protruding rolled rim and the small gap under the helmet shell.
      const touch=max(support(head,world),.016+support(helmet,tmp.multiplyQuaternions(world,helmet.quaternion)))
      const offset=a.copy(head.position).applyQuaternion(body.quaternion).y+body.position.y
      const adjust=THREEclamp(touch-offset+.024*bounce,-.112*neck,.156)
      head.position.add(b.set(0,adjust,0).applyQuaternion(inv))
      looseRifle(t)
    }
    for(const arm of limbs){
      legs(arm,t,drop,casualty,wince,bounce)
      if(!casualty)arms(arm,t,slump,bounce)
    }
  }
  return {begin,finish}
}
const THREEclamp=T.MathUtils.clamp
const stagger=t=>ease(.145,.526,t)
