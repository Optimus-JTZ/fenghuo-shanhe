import * as T from '../vendor/three.module.js'

const V=T.Vector3,Q=T.Quaternion,E=T.Euler
const {min,max,sin,cos,PI,atan2,hypot}=Math
const sat=t=>max(0,min(1,t))
const step=(a,b,t)=>{const u=sat((t-a)/(b-a));return u*u*(3-2*u)}
const pulse=(a,b,c,d,t)=>step(a,b,t)*(1-step(c,d,t))
const wrap=a=>atan2(sin(a),cos(a))
const mix=(a,b,f)=>a+(b-a)*f

// Hermite keyframes with monotone tangents. The easing is only flat at
// extrema, so forward motion is continuous from the sill through landing.
function curve(table,t,i){
  const last=table.length-1
  if(t<=table[0][0])return table[0][i]
  if(t>=table[last][0])return table[last][i]
  let k=0
  while(k<last-1&&table[k+1][0]<t)k++
  const a=table[k],b=table[k+1],d=b[0]-a[0],u=(t-a[0])/d
  const l=table[max(0,k-1)],r=table[min(k+2,last)]
  const v=(b[i]-a[i])/d
  const from=(a[i]-l[i])/max(.0001,a[0]-l[0]),to=(r[i]-b[i])/max(.0001,r[0]-b[0])
  const ma=v*from>0?2*v*from/(v+from):0,mb=v*to>0?2*v*to/(v+to):0
  return mix(a[i],b[i],u*u*(3-2*u))+u*(1-u)*d*((1-u)*ma-u*mb)
}

// Approach, kick-off, transfer, drop and absorption are authored in metres.
// The 1.11 m-high sill lies at world Z=0. The *ankles* must clear it even
// while their common root is considerably lower than the sandbags.
const crossing=[
  [0,-.76,-.24],[.10,-.669,.089],[.23,-.448,.485],[.34,-.26,.713],[.47,-.057,.823],
  [.61,.347,.821],[.73,.587,.725],[.86,.751,.321],[.949,.794,.013],[1,.83,0]
]
const front=[
  [0,-.56,.114,.15],[.126,-.503,.635,.22],[.228,-.417,1.186,.085],
  [.314,-.145,1.285,.065],[.422,.144,1.215,.037],[.54,.345,1.239,.048],
  [.67,.589,1.208,-.022],[.78,.825,.833,-.082],[.908,.961,.301,-.12],
  [.949,.973,.094,-.025],[1,.973,.089,0]
]
const back=[
  [0,-1.02,-.163,.38],[.14,-.964,.19,.615],[.27,-.733,.631,.678],
  [.386,-.605,.938,.593],[.494,-.451,1.288,.49],[.609,-.173,1.342,.496],
  [.726,.159,1.32,.457],[.834,.496,1.158,.382],[.916,.595,.696,.46],
  [1,.638,.156,.414]
]
export function vaultRoot(pos,u){
  pos.z=curve(crossing,u,1)
  pos.y=curve(crossing,u,2)
}
export function vaultFoot(foot,root,lead,u,amount){
  const table=lead?front:back,dz=curve(table,u,1)-curve(crossing,u,1)
  const ca=cos(root.rotation.y),sa=sin(root.rotation.y),side=lead?1:-1
  const dx=side*(.13+.123*pulse(.09,.352,.658,.99,u))
  const lock=amount*(1-step(.96,1,u))
  foot.ankle.x=mix(foot.ankle.x,(dx*ca-dz*sa)/root.scale.x,lock)
  foot.ankle.z=mix(foot.ankle.z,(dx*sa+dz*ca)/root.scale.z,lock)
  const heel=curve(table,u,2)-curve(crossing,u,2)
  const clearance=lead?.018*pulse(.16,.26,.68,.78,u):.043*pulse(.48,.61,.834,.912,u)
  foot.ankle.y=mix(foot.ankle.y,heel/root.scale.y+clearance,lock)
  foot.angle=mix(foot.angle,curve(table,u,3),lock)
  const bottom=.087*cos(foot.angle)+(foot.angle>=0?.19:-.078)*sin(foot.angle)
  foot.ankle.y=max(bottom,foot.ankle.y)
  foot.yaw=mix(foot.yaw,side*(.18+.381*pulse(.11,.36,.72,.967,u))-root.rotation.y,lock)
}

// Plant in WORLD space for the support half of a stride. A heel strike and
// a toe-off are rotations about different contact points, not ankle pitches.
// Wind the foot back to the predicted swing only after leaving the floor.
export function footContact(foot,root,cycle,support,swing,run,reset){
  if(reset||run<.19){
    foot.plant=false;foot.carry=false
    return
  }
  const {ankle,yaw,angle}=foot
  const t=root.rotation.y,c=cos(t),s=sin(t)
  const x=root.position.x+c*ankle.x*root.scale.x+s*ankle.z*root.scale.z
  const z=root.position.z-s*ankle.x*root.scale.x+c*ankle.z*root.scale.z
  const pivot=(angle<0?-.077:.192)*(1-cos(angle))+.086*sin(angle)
  const flat=cycle<support
  if(flat){
    if(!foot.plant){
      foot.toeYaw=t+yaw
      foot.x=x-pivot*sin(foot.toeYaw);foot.z=z-pivot*cos(foot.toeYaw)
      foot.plant=true
    }
    const dx=foot.x+pivot*sin(foot.toeYaw)-x,dz=foot.z+pivot*cos(foot.toeYaw)-z
    const radius=hypot(dx,dz)
    // Bound the offset when a route changes sharply during a single step.
    const limit=min(1,.127/max(1e-6,radius))
    foot.deltaX=dx*limit;foot.deltaZ=dz*limit
    foot.deltaYaw=max(-.43,min(.43,wrap(foot.toeYaw-(t+yaw))))
    foot.carry=true
  }else foot.plant=false
  if(!foot.carry)return
  const f=step(.19,.78,run)*(flat?1:1-step(0,.58,swing))
  ankle.x+=f*(c*foot.deltaX-s*foot.deltaZ)/root.scale.x
  ankle.z+=f*(s*foot.deltaX+c*foot.deltaZ)/root.scale.z
  foot.yaw+=f*foot.deltaYaw
}

// An articulated bolt and two palm pivots. The same targets feed both the
// wrist mesh and the elbow solver; switching the mesh LOD never resets timing.
export function handMotion(root,body,gun,bolt,tempo){
  const matrix=new E(0,0,0,'YXZ'),q=new Q(),localQ=new Q(),target=new V(),delta=new V()
  let shot=20,wasFire=0,release=0,lift=0,pull=0,signal=0,plant=0,guideYaw=0,guidePitch=0
  const state={rack:0,signal:0,plant:0,impact:0}
  function time(dt,reset,fire,cue,climb,alive,injured,rate=1){
    if(reset)shot=20
    else shot+=dt*tempo*rate
    if(fire>.62&&(reset||wasFire<.42))shot=0
    wasFire=fire
    const ok=injured?0:alive
    release=pulse(.11,.275,.805,1.04,shot)*ok
    lift=pulse(.257,.377,.707,.837,shot)*ok
    pull=pulse(.363,.509,.563,.716,shot)*ok
    bolt.rotation.z=-1.378*lift
    bolt.position.z=-.089*pull
    state.rack=pulse(.083,.305,.728,1.095,shot)*ok
    state.impact=(pulse(.0,.021,.029,.104,shot)-.19*pulse(.065,.129,.154,.23,shot))*ok
    // Lao Zhou first checks the window, then directs Shen to the supply case.
    const command=cue?pulse(5.29,5.84,6.56,7.23,cue.time):0
    if(cue){
      guideYaw=wrap(atan2(cue.target.x-root.position.x,cue.target.z-root.position.z)-root.rotation.y)
      guidePitch=.055+.103*step(5.85,6.55,cue.time)
    }
    if(reset)signal=command
    else signal=mix(signal,command,1-Math.exp(-dt*17))
    state.signal=signal*=ok
    state.plant=plant=climb>=0?pulse(.032,.223,.576,.814,climb)*ok:0
    return state
  }
  function solveArm(arm,end,inv,collapse,side,forward,guideLift=0){
    const {palm,s,shoulder}=arm,left=s>0
    end.copy(arm.hand).applyQuaternion(gun.quaternion).add(gun.position)
    localQ.copy(gun.quaternion)
    const morph=palm.morphTargetInfluences
    morph[0]=morph[1]=0
    if(left&&signal>.0001){
      const yaw=max(-1.29,min(1.75,guideYaw))
      const stretch=.399+.17*signal
      target.set(.18+stretch*sin(yaw),.428-.038*signal+guideLift,stretch*cos(yaw)+.047)
      target.applyQuaternion(inv)
      end.lerp(target,signal)
      q.setFromEuler(matrix.set(guidePitch,yaw-.038,1.237,'YXZ')).premultiply(inv)
      localQ.slerp(q,signal);morph[1]=signal
    }
    if(left&&plant>0){
      const z=.057-root.position.z,ca=cos(root.rotation.y),sa=sin(root.rotation.y)
      target.set((.399*ca-z*sa)/root.scale.x,(1.156-root.position.y)/root.scale.y,(.399*sa+z*ca)/root.scale.z)
      target.sub(body.position).applyQuaternion(inv)
      end.lerp(target,plant)
      q.setFromEuler(matrix.set(.199,-.104-root.rotation.y,-.57,'YXZ')).premultiply(inv)
      localQ.slerp(q,plant);morph[0]=plant
    }
    if(!left&&release>0){
      // The lever knob rotates with the bolt, then retreats with its carriage.
      target.set(-.060,-.005,.286).applyQuaternion(bolt.quaternion).add(bolt.position)
      q.setFromEuler(matrix.set(-.22-.35*lift,.22,-.28-.81*lift,'YXZ'))
      delta.set(.026,.016,.071).applyQuaternion(q)
      target.sub(delta);target.x-=.059*sin(PI*release)
      target.applyQuaternion(gun.quaternion).add(gun.position)
      end.lerp(target,release)
      q.premultiply(gun.quaternion);localQ.slerp(q,release)
      morph[1]=release
    }
    if(collapse>0){
      const spread=s===side?.385:.538
      target.set(s*spread+.085*side,.133+(s===side?.044:0),forward*(s===side?.408:.254))
      target.sub(body.position).applyQuaternion(inv)
      end.lerp(target,collapse)
      q.setFromEuler(matrix.set(.246,s*1.112,s*1.57,'YXZ')).premultiply(inv)
      localQ.slerp(q,collapse);morph[0]=collapse
    }
    delta.subVectors(end,shoulder)
    if(delta.lengthSq()>.345)end.copy(shoulder).addScaledVector(delta,.587/delta.length())
    palm.position.copy(end)
    palm.quaternion.copy(localQ)
  }
  return {time,solveArm}
}

