import * as T from '../vendor/three.module.js'
import {handMotion,footContact,vaultFoot} from './motion07.js'
import {captureMotion} from './motion08.js'
import {casualty} from './hit11.js'
import {heel24,ledge24} from './scramble24.js'
import {ladderPose} from './ladder13.js'
import {followSling16} from './sling16.js'

const {sin,cos,abs,min,max,PI}=Math
const V=T.Vector3, TAU=2*PI
const clip=(x,lo=0,hi=1)=>max(lo,min(hi,x))
const mix=(a,b,t)=>a+(b-a)*t
const smooth=(a,b,x)=>{
  const t=clip((x-a)/(b-a))
  return t*t*(3-2*t)
}
const choose=(n,offset)=>T.MathUtils.euclideanModulo(Math.sin((n+offset)*492.178)*1775.487,1)
const windowed=(time,start,peak,end)=>smooth(start,peak,time)*(1-smooth(peak,end,time))
const modTurn=value=>value-Math.floor(value)
// Test the bent toe and the outside edge of the heel against the actual
// boot sole, including the small roll at the end of the sidestep.
function soleContact(boot){
  const {x,y,z,w}=boot.quaternion
  const a=2*(x*y+w*z),b=1-2*(x*x+z*z),c=2*(y*z-w*x)
  const v=boot.geometry.attributes.position.array
  let low=0
  for(let i=0;i<v.length;i+=3)low=min(low,a*v[i]+b*v[i+1]+c*v[i+2])
  return .0015-low
}

// Project each tread onto the heel-to-toe plane. The lower hull is
// sufficient for rotated ground contact in the stationary stance, including
// the transition from kneeling. Cache per sole as its roll then stays fixed.
const soleHulls15=new WeakMap()
function loadedSole15(boot,sign,angle){
  let pair=soleHulls15.get(boot.geometry)
  if(!pair)soleHulls15.set(boot.geometry,pair=[])
  let hull=pair[sign+1]
  if(!hull){
    hull=pair[sign+1]=[]
    const p=boot.geometry.attributes.position.array,xy=[]
    for(let i=0;i<p.length;i+=3)xy.push([p[i+2],p[i]*sin(-sign*.013)+p[i+1]*cos(.013)])
    xy.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
    for(const c of xy){
      if(hull.length&&hull[hull.length-1][0]===c[0])continue
      while(hull.length>1){
        const a=hull[hull.length-2],b=hull[hull.length-1]
        if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0)break
        hull.pop()
      }
      hull.push(c)
    }
  }
  const a=cos(angle),b=-sin(angle)
  let h=0
  for(let i=0;i<hull.length;i++)h=min(h,hull[i][1]*a+hull[i][0]*b)
  return .0015-h
}

// The hands normally belong to the rifle mesh. A casualty puts his rifle
// down and supports the injured arm. Reuse the same fingers with wrist pivots.
function dressWound(body,limbs,material,handShell) {
  const wrists=[]
  for(const {s} of limbs){
    const left=s>0
    let g
    if(handShell){
      const {vertices,colors,faces,uv}=handShell(left)
      const p=new Float32Array(vertices.length),c=new Float32Array(vertices.length)
      const color=new T.Color(0xb07856)
      for(let i=0;i<p.length;i+=3){
        p[i]=.001*vertices[i]+(left?-.045:.051)
        p[i+1]=.001*vertices[i+1]+(left?.07:.074)
        p[i+2]=.001*vertices[i+2]+(left?.055:-.213)
        if(!left){
          // Flex both knuckles once the rifle stops supporting the index.
          const f=smooth(.065,.144,p[i+2])*smooth(.018,.031,p[i+1])
          p[i]+=.063*f;p[i+1]-=.015*f;p[i+2]-=.071*f*f
        }
        c[i]=colors[i]*color.r;c[i+1]=colors[i+1]*color.g;c[i+2]=colors[i+2]*color.b
      }
      g=new T.BufferGeometry()
      g.setAttribute('position',new T.BufferAttribute(p,3))
      g.setAttribute('color',new T.BufferAttribute(c,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(faces);g.computeVertexNormals()
    }else{
      g=new T.SphereGeometry(1,12,8).scale(.042,.034,.056).translate(0,.011,.041)
      g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:g.attributes.position.count},()=>[.42,.19,.095]).flat(),3))
    }
    const mesh=new T.Mesh(g,material)
    mesh.castShadow=mesh.receiveShadow=true
    body.add(mesh)
    wrists.push(mesh)
  }
  // Layered off-white gauze with darker compressed edges around the forearm.
  const radius=[.073,.075,.074,.072,.072,.072,.069,.066,.064,.063]
  const p=[],c=[],uv=[],idx=[]
  const rows=[[0,.0,.57],[.075,.0013,.88],[.18,.0016,1],[.8,.0013,.95],[.96,.001,.9],[1,.0001,.56]]
  const tint=new T.Color(0xe1d3b7)
  for(let i=0;i<9;i++){
    for(const [height,bulge,value] of rows) for(let j=0;j<=34;j++){
      const a=TAU*j/34
      const y=.074+(i+height*1.18)*.015-.006*cos(a+.94)+.002*sin(i*1.54+a*3)
      const r=mix(radius[i],radius[i+1],height)+bulge+.0015*sin(a*7+i*.12)+.001*cos(a*3+i)
      p.push(r*sin(a),y,r*cos(a))
      const k=value*(.93+.041*sin(a*21+height+i))*(1-.58*Math.exp(-((y-.117)**2/.00071))*(.5-.5*cos(a*1.12)))
      c.push(tint.r*k,tint.g*k,tint.b*k);uv.push(j*.044,y*5.2)
      if(j&&height){
        const b=p.length/3-1
        idx.push(b-36,b-35,b-1,b-35,b,b-1)
      }
    }
  }
  const wrap=new T.BufferGeometry()
  wrap.setAttribute('position',new T.Float32BufferAttribute(p,3))
  wrap.setAttribute('color',new T.Float32BufferAttribute(c,3))
  wrap.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  wrap.setIndex(idx);wrap.computeVertexNormals()
  const bandage=new T.Mesh(wrap,material)
  bandage.castShadow=bandage.receiveShadow=true
  limbs[0].fore.add(bandage)
  return {wrists,bandage}
}

export function performer({
  duty27,root,body,head,eyes,lips,helmet,gun,stock,bolt,label,limbs,segments,
  near,parts,skinMaterial,eyeMaterial,closeSurface,side,seed,id,ally,link,solve,handShell,blade,epoch,
  traits,kit,detail,distant,garrison=false,stripper
}){
  const surface=closeSurface
  const phase=TAU*choose(seed,38),phase2=TAU*choose(seed,61)
  const motion=captureMotion(seed)
  const down=casualty({root,body,head,helmet,gun,stock,bolt,limbs,link,seed})
  const climbPose=blade?ladderPose(root,body,head,gun,limbs,solve):null
  const fatigue=choose(seed,14)
  const hands=handMotion(root,body,gun,bolt,.93+.124*choose(seed,16))
  const fallenBody=new T.Quaternion(),fallenHead=new T.Quaternion(),flop=new T.Quaternion()
  let handPath20=0
  const socket20=new V(),turn20=new T.Quaternion()
  const helmetRest=helmet.rotation.clone()
  const blinkEvery=3.14+choose(seed,68)*1.68
  const breathRate=1.87+.59*choose(seed,31)
  const rightHip=-.103-.022*fatigue
  const start=new V(),end=new V(),pole=new V(),inv=new T.Quaternion()
  const eye=new V(),error=new V(),adjust=new V(),aimInverse=new T.Quaternion()
  const eyeIndex=near.head?.userData?.eye14
  const supportShape=choose(seed,126)*2-1
  const waistShape=clip(3*(root.scale.z-1)+.62*(choose(seed,43)*2-1),-1,1)
  const footData=[-1,1].map(s=>({
    s,ankle:new V(),angle:0,yaw:0,roll:0,anchor:new V(),worldYaw:0,locked:false,pivot:0,
    prior:new V(),wasWalking:false,priorYaw:0,stop16:new V(),rest16:false,angle16:0
  }))
  const path=new V(),oldPosition=new V()
  const gunStart=new V(),gunOrient=new T.Quaternion(),gunFinal=new T.Quaternion()
  const euler=new T.Euler(0,0,0,'YXZ')
  let uniformYear,close,previousTime,previousAge,phaseStride=modTurn(phase*.2)
  let travelAngle=0,shouldering=0,flinch=0,converse=0,wound=null
  let strideSpeed=0,startled=0,animHit=0,roll=0,lastTurn=0,lastAim=0
  let attentionYaw=0,forward=-1,raiseTimer=0,landed=-10
  let remote=false,previousDeath=0,lastBand=-1
  let visualPace=0,linked17=null,carrierBody17=null
  let edge=0,pressure=0,alertness=0,signalPose=0,supportPose=0,gunDip=0,weightShift=0,brake=0
  const slouch=.054*(traits?.rest||0),bearing=.089*(traits?.turn||0)
  const readiness=.074*(traits?.pitch||0),widen=.034*(traits?.walk||0)

  // Exposure to outside action is asynchronous to breathing and weight shift.
  // Reset history on checkpoint loads, soldier reuse, or a camera cut.
  return function pose({
    time=0,age,move=0,crouch=0,aim=0,fire=0,hit=0,hitSide=0,hitHigh=0,death=0,pitch=0,talk=0,
    voiceLevel,distance=0,climb=-1,injured=false,attention,speed,bandaged=true,bandaging=0,cue,fallForward,profile,disarmed=false,carrying=false,
    strike=null,lowWound=false,fallHeight=0,heard=false,bayonet=false,thrustTime=-1,parried=-1,ladder=-1,
    lean14=0,pressure14=0,alert14=0,signal15=0,cover15=0,reload15=-1,stance14="",wade17=0,escort17=0,partner17=null,action19=null,ramp19=null,writer23=null,reach24=0,mount24=null,task27=null
  }={}){
    // A supported casualty walks on his feet instead of playing the
    // stationary bandaging loop. A fall, vault or ladder takes precedence.
    duty27?.place(task27,time)
    const assisted=climb<0&&ladder<0&&!death?Math.sign(escort17):0
    const wet=climb<0&&ladder<0&&!death?clip(wade17):0
    if(assisted){
      injured=false;disarmed=true;crouch=0;aim=0;fire=0
    }
    const next=distance<(garrison?(close?5.8:5.1):(close?9:8.25))
    const far=(!ally||garrison)&&distance>(remote?13:14)
    const elapsed=time-previousTime
    // Keep world motion, shots, impacts and landings at the game clock.
    // Stagger only the regular walk/idle solve across distance bands.
    const band=far?(distance>33?18:distance>21?24:35):0
    const tick=band?Math.floor(time*band+phase2):0
    if(uniformYear===epoch.key&&next===close&&far===remote&&elapsed>0&&elapsed<.18&&
      (age===undefined||previousAge!==undefined&&age>=previousAge)){
      if(death>=1&&previousDeath>=1&&!fallHeight&&!injured)return false
      if(band&&tick===lastBand&&!hit&&!fire&&!death&&!previousDeath&&climb<0&&ladder<0&&
        thrustTime<0&&parried<0&&!talk&&!injured&&!assisted)return false
    }
    previousDeath=death;lastBand=tick
    const persona=motion.identify(profile)
    const melee=!!blade&&bayonet&&!injured&&!disarmed
    if(blade)blade.visible=melee
    const combat=melee&&death<=0&&climb<0&&ladder<0?1:0
    // The campaign consumes the thrust on contact. Reconstruct the last
    // few frames so the defended weapon deflects from the point of impact.
    if(parried>=0&&thrustTime<0)thrustTime=.54+parried
    const recoilBlade=combat*windowed(parried,.0,.112,.413)
    const retreat=combat*smooth(.058,.237,parried)*(1-smooth(.423,.788,parried))
    const opening=combat*(1-smooth(.0,.202,parried))
    const wind=opening*windowed(thrustTime,.117,.338,.512)
    const jab=opening*smooth(.36,.541,thrustTime)*(1-smooth(.622,.839,thrustTime))
    const thrusting=opening*smooth(0,.135,thrustTime)*(1-smooth(.889,1.163,thrustTime))
    const ready=max(thrusting,recoilBlade,retreat,combat*(1-smooth(1.8,3.65,distance))*(1-aim)*(1-fire))
    const feint=opening*windowed(thrustTime,.018,.128,.264)
    const lunge=opening*smooth(.248,.526,thrustTime)*(1-smooth(.665,1.061,thrustTime))
    const stepOut=combat*smooth(.261,.496,thrustTime)*(1-smooth(.787,1.128,thrustTime))*(1-smooth(.137,.308,parried))
    const recover=opening*windowed(thrustTime,.617,.827,1.132)
    const lane=(seed%2?1:-1)
    const shift=lane*(.066*wind-.04*jab+.085*retreat+.021*recover)
    down.begin({death,strike,hitSide,hitHigh,fallForward,move,speed,crouch,travelAngle})
    const fall=persona.id%2===0?1:-1
    if(next!==close||remote!==far||uniformYear!==epoch.key){
      uniformYear=epoch.key
      close=next
      remote=far
      if(close)detail?.()
      if(kit)kit.visible=!far
      if(label)label.visible=close&&uniformYear===1937
      const attire=close?epoch.near:epoch.far
      for(const mesh of segments){
        mesh.geometry=attire?.[mesh.name]||(close?near:parts)[mesh.name]
        mesh.material=mesh===stock?surface.stock:mesh===head?(!close&&distant||skinMaterial):mesh===eyes?eyeMaterial:
          !close?surface.far:mesh===gun||mesh===bolt?surface.rifle:mesh===helmet?(attire?.cap?surface.cloth:surface.helmet):
          mesh===lips||mesh.name==='gear'||mesh.name==='palmR'||mesh.name==='palmL'?surface.portrait:surface.cloth
        if(attire?.sleeve&&['upper','fore','left','thigh','shin'].includes(mesh.name))mesh.material=attire.sleeve
        if(mesh.name==='gear'||mesh===bolt)mesh.visible=!far
        mesh.castShadow=mesh!==eyes&&mesh!==lips&&(!far||mesh===body||mesh===helmet||
          mesh===gun||mesh.name==='thigh'||mesh.name==='shin'||mesh.name==='upper'||mesh.name==='left')
      }
      if(blade){
        blade.castShadow=!far
        for(const o of blade.children)if(o.isMesh)o.visible=!far
      }
    }
    if((injured||assisted>0)&&!wound)wound=dressWound(body,limbs,surface.cloth,handShell)
    if(wound){
      gun.visible=!injured
      const layers=bandaged?9:Math.round(clip(bandaging)*9)
      wound.bandage.visible=(injured||assisted>0)&&layers>0
      wound.bandage.geometry.setDrawRange(0,layers*wound.bandage.geometry.index.count/9)
      for(const wrist of wound.wrists) wrist.visible=injured
    }
    for(const arm of limbs)arm.palm.visible=!injured
    gun.visible=!injured&&!disarmed
    const dt=time-previousTime
    const reset=!(dt>0&&dt<.22)||age!=null&&(previousAge==null||age<previousAge)
    const damp=(a,b,rate)=>reset?b:mix(a,b,1-Math.exp(-rate*dt))
    if(ally&&!injured&&!death&&climb<0&&!reset){
      // An urgent recall can switch a stationary sentry straight to a run.
      // Limit the pose acceleration without delaying the actual trajectory.
      move=clip(move,visualPace-dt*14.1,visualPace+dt*11.4)
    }
    visualPace=move
    path.subVectors(root.position,oldPosition)
    const travelled=Math.hypot(path.x,path.z)
    oldPosition.copy(root.position);previousTime=time;previousAge=age
    const stepTravel=!reset&&travelled<.95?travelled:0
    const turn=root.rotation.y
    if(reset)phaseStride=persona.phase
    if(stepTravel>.00001&&climb<0){
      const yaw=Math.atan2(path.x,path.z)-turn
      const delta=yaw-travelAngle
      travelAngle+=Math.atan2(sin(delta),cos(delta))*(1-Math.exp(-18*dt))
      if(reset||move<.26)travelAngle=Math.atan2(sin(yaw),cos(yaw))
    }else if(reset)travelAngle=0
    const turnDiff=turn-lastTurn
    const yawRate=reset?0:clip(Math.atan2(sin(turnDiff),cos(turnDiff))/(dt*5),-1,1)
    lastTurn=turn
    roll=damp(roll,yawRate,9)
    const measuredSpeed=stepTravel?stepTravel/dt:speed??2.43
    strideSpeed=damp(strideSpeed,clip(measuredSpeed,.8,3.8),12)
    const walkSpeed=clip((strideSpeed-1.15)/1.75)
    const stride=(1-.134*wet-.119*(assisted!==0))*(1.04+.56*walkSpeed+.026*fatigue)*persona.stride*root.scale.z/(.45+.55*persona.tempo)
    // A complete leg cycle advances exactly one stride, including side steps.
    if(!reset&&move>.002&&climb<0){
      // AI paths brake before their blend weight has settled. Advancing the
      // cycle on that residual weight looks like treading water at a post.
      phaseStride=modTurn(phaseStride+(stepTravel||(speed==null?dt*strideSpeed*move:0))/stride)
    }
    const dirX=sin(travelAngle),dirZ=cos(travelAngle)
    const sidestep=Math.atan2(dirX,max(.4,dirZ))
    const liftTime=.47+.101*walkSpeed
    const support=1-liftTime
    const act=action19
    const response19=act&&ladder<0&&climb<0&&!death&&thrustTime<0&&parried<0&&!assisted?1:0
    const play20=response19&&act.gestures20||null
    const recoil19=response19*(act?.shake||0)
    const shelter19=response19*(act?.caution||0)
    const hurt=injured?1:0
    const vault=climb>=0?1-smooth(.86,1,climb):0
    const thrust=climb>=0?windowed(climb,.08,.49,.845):0
    const absorb=climb>=0?windowed(climb,.746,.953,1.16):0
    const kickOff=climb>=0?windowed(climb,.012,.245,.56):0
    if(death<=.05||reset)forward=(fallForward??(choose(seed,8)>(move>.59?.32:.63)))?1:-1
    const contact=motion.land(death)
    const collapse=contact?mix(smooth(.119,.766,death),contact.descent,.51):0
    const headFall=contact?mix(smooth(.252,.791,death),contact.headFall,.38):0
    const recoilFall=windowed(death,.0,.158,.39)
    const bounce=windowed(death,.743,.816,.917)+windowed(death,.91,.945,.994)*.23
    const alive=1-smooth(.04,.49,death)
    const run=clip(move)*alive*(1-vault)*(1-hurt)
    if(reset)landed=-10
    if(climb>.75)landed=time+(1-climb)*1.16
    const landing=climb<0?windowed(time-landed,-.35,-.028,.205):0
    const bend=clip(crouch*(1-vault)+.361*vault+.193*thrust+.167*absorb+.156*landing+(act?.letter23?0:hurt)+.351*shelter19)*(1-collapse)
    const duty=ally&&!disarmed&&!injured&&climb<0&&!death?1:0
    const cycle15=duty?reload15:-1
    const loading=smooth(.0,.135,cycle15)*(1-smooth(.843,1,cycle15))
    const loadLift=smooth(.042,.106,cycle15)*(1-smooth(.869,.939,cycle15))
    const loadTravel=smooth(.111,.187,cycle15)*(1-smooth(.755,.873,cycle15))
    const feed=smooth(.53,.624,cycle15)*(1-smooth(.669,.727,cycle15))
    const pullClip=sin(PI*smooth(.247,.529,cycle15))
    const supply=smooth(.157,.268,cycle15)*(1-smooth(.338,.533,cycle15))
    const handFree=smooth(.005,.089,cycle15)*(1-smooth(.91,.983,cycle15))
    signalPose=damp(signalPose,clip(signal15)*duty*(1-loading),18)
    supportPose=damp(supportPose,clip(cover15)*duty*(1-loading),11)
    gunDip=damp(gunDip,duty*(stance14==='brace'||stance14==='seek-cover'||stance14==='clear-lane'?1:0),13)
    const direct=signalPose*alive*(1-loading)*(1-run*.55)
    const steady=clip(aim)*(1-vault)*(1-hurt)*alive*(1-.72*direct)*(1-.93*loading)
    const screen=supportPose*steady
    const {rack,signal,plant,impact}=hands.time(dt,reset,fire,cue,climb,alive,injured,persona.tempo)
    // Keep the look and the gun on the same elevation even on a steep
    // downward shot from a high window. Correct nonuniform actor scale.
    const sightLine=Math.atan2(sin(clip(pitch,-1.14,.8))*root.scale.z,cos(clip(pitch,-1.14,.8))*root.scale.y)
    const guard=ally&&!disarmed&&!injured?alive*(1-vault):0
    if(stripper){
      stripper.visible=cycle15>.361&&cycle15<.691
      if(stripper.visible){
        const t=smooth(.361,.548,cycle15)
        stripper.position.set(-.097*(1-t),.134-.082*t-.067*feed,.318+.076*t)
        stripper.rotation.z=(1-t)*.46
        stripper.scale.y=1
      }
      if(cycle15>=0){bolt.position.z=-.089*loadTravel;bolt.rotation.z=-1.378*loadLift}
    }
    pressure=damp(pressure,guard*clip(pressure14),pressure14>pressure?21:6.5)
    alertness=damp(alertness,guard*clip(alert14),8.4)
    edge=damp(edge,clip(lean14,-1,1)*guard*(1-.77*run)*(1-.72*pressure),abs(lean14)<abs(edge)?14:8.4)
    converse=damp(converse,talk,10)
    const speaking=converse*alive
    const voice=clip(voiceLevel??abs(.54*sin(time*12.7)+.31*cos(time*18.23)))
    // Hand, shoulder and torso impulses start at different points in the shot.
    shouldering=damp(shouldering,steady,19)
    flinch=damp(flinch,fire,fire>flinch?44:12)
    animHit=damp(animHit,hit,hit>animHit?46:11)
    if(reset)raiseTimer=0
    else if(steady>.42&&lastAim<=.42)raiseTimer=.32
    else raiseTimer=max(0,raiseTimer-dt)
    startled=damp(startled,windowed(raiseTimer,0,.188,.32),18)
    lastAim=steady
    const brace=clip(shouldering)*(1-vault)*(1-hurt)*alive*(1-.243*rack)
    const m=motion.pose(dt,time,run,strideSpeed,phaseStride,vault,climb,signal,cue,bend,roll,brace,hurt,alive,reset)
    const breathing=sin(time*breathRate*m.tempo+phase+TAU*m.phase+.17*sin(.77*time+phase2))
    const breath=(breathing+.17*sin(2*time*breathRate+2*phase-.7))*alive
    const settling=(sin(time*.82*m.tempo+phase)+.36*cos(time*1.36+phase2)+.51*m.rest)*(1-brace)*(1-run)*alive
    const recoil=(.35*fire+impact*.96)*alive
    const braceDrop=.022*startled
    const scan=sin(.94*time+phase2)*.56+cos(1.37*time+phase)*.37

    const footWeight=clip(m.hipRoll*9,-1,1)*run
    const strideBob=clip(m.bob*26,-1,1)*run
    const tilt=m.tilt
    const push=clip(m.hipTurn*9,-1,1)*run
    const wince=smooth(.25,.68,cos(time*1.25+phase2))*hurt
    // The ribcage follows the planted foot with a delay. Keep a curved back
    // on fatigued idle poses, flatten it to brace, and guard the injured arm.
    const lean=(.137+.039*fatigue+slouch*(1-.72*brace)+.076*bend+.162*run+.036*brace+.014*breath+
      .027*speaking*sin(1.92*time)+.448*thrust+.121*vault+.14*(absorb+landing)-.12*sightLine*brace+
      .046*rack+.07*signal+m.lean+.057*m.posture+.17*recoil19+(play20?.reach||0)*.064+(play20?.jolt||0)*.071+.096*shelter19+
      hurt*(.147+.125*wince+.025*sin(4.8*time))-.125*flinch-.151*animHit-.071*recoilFall)*alive
    const twist=(-.254-.059*fatigue+bearing*(1-.6*brace)-.121*brace+m.twist+.061*m.slant+.025*settling+.126*roll
      +.27*sidestep*run-.177*animHit*fall+.34*hurt+.43*thrust-.38*kickOff+
      .114*rack+.25*signal-.132*recoilFall*fall+response19*(act?.twist||0)-.102*recoil19*(act?.side||0))*alive
    const sideBend=(-.041-.032*fatigue+.025*m.rest+.013*settling+.018*breath-.068*roll
      -.034*brace+.057*bend+.19*hurt+.063*animHit*fall+.192*vault-.065*signal+m.bank+.026*push+(play20?.winced||0)*.085*(play20?.arm||0))*alive
    const xShift=.012*settling+m.sway*dirZ+.038*brace-.032*bend+.026*roll+
      .021*animHit*fall+.067*vault-.011*hurt+fall*.148*collapse
    const zShift=-.052-.082*bend-.014*run+.036*brace+.028*flinch-.062*animHit-.026*recoilFall
      +forward*.226*collapse-.051*(absorb+landing)-.044*thrust
    const stanceY=.889-.012*fatigue-.456*bend-.063*run+m.bob-.019*brace-
      .006*settling+.005*breath-.041*animHit-.005*hurt-.028*absorb-.064*thrust-braceDrop
    const hipY=mix(stanceY,(forward>0?.229:.298)+.045*bounce,collapse)
    body.position.set(xShift,hipY,zShift)
    const jolt=animHit*alive
    // Load the rear leg. The pelvis drives first, followed by the leading
    // shoulder, then the receiver. On contact the lead boot stays planted.
    body.position.z+=.042*feint+.184*lunge-.094*wind-.062*recoilBlade-.138*retreat
    body.position.x+=shift+.049*jab-.039*wind
    body.position.y-=max(0,1-1.53*bend)*(.085*ready+.093*lunge+.063*wind+.086*retreat+.019*recover)
    body.rotation.set(lean-jolt*.116*hitHigh+.089*ready+.185*lunge-.082*wind-.31*recoilBlade+.051*recover,
      twist+jolt*.235*hitSide-.18*ready-.282*jab+.19*wind-.39*recoilBlade+.124*retreat,
      sideBend-.31*fall*recoilFall+jolt*.128*hitSide+.13*jab-.18*recoilBlade+.082*wind,'YXZ')
    // The outer knee bears the shift. Bank the spine into the aperture,
    // leaving the head free to counter-roll. Return the receiver with the
    // shoulder when ducking behind a sill rather than rotating it alone.
    // As the last stride decelerates, settle on the lead knee before the
    // chest and the rifle. Keep the motion rooted in the measured path.
    const stopLoad=alive*(1-vault)*(1-hurt)
    if(reset){brake=0;weightShift=0}
    if(stopLoad&&stepTravel<.001&&speed===0&&run>.22)brake=max(brake,run)
    const loadingLeg=brake*stopLoad*(1-.61*bend)
    weightShift=damp(weightShift,loadingLeg+stopLoad*run*(.35+.18*footWeight),17)
    brake*=reset?0:Math.exp(-dt*7.85)
    if(stopLoad){
      body.position.y-=.039*weightShift
      body.position.z+=.031*weightShift*dirZ
      body.position.x+=.013*weightShift*dirX
      body.rotation.x+=.064*weightShift
    }
    if(guard){
      body.rotation.x+=.067*screen+.092*loading+.11*direct+.069*gunDip
      body.rotation.y+=.14*loading+.22*direct
      body.rotation.z+=.074*direct-.062*screen+.096*loading
      body.position.y-=.014*screen+.024*loading+.021*gunDip
      body.position.z+=.033*screen-.009*loading
      body.position.x+=.048*edge
      body.position.y-=.022*abs(edge)+.058*pressure*(1-.79*bend)
      body.position.z-=.034*pressure+.012*abs(edge)
      body.rotation.x+=.161*pressure+.039*alertness*(1-brace)-.19*sightLine*brace
      body.rotation.y+=.068*edge
      body.rotation.z-=.255*edge
    }
    if(wet){
      body.rotation.x+=wet*(.055+.031*run)*(1-brace)
      body.rotation.z+=.037*wet*footWeight
      body.position.y-=.024*wet*run
      body.position.z-=.026*wet*run
    }
    if(assisted){
      // The wounded man leans into his neighbour. The carrier drops the
      // inside shoulder and bears the load with a wider, shorter gait.
      body.rotation.y*=.34
      body.rotation.z=(assisted>0?-.122:.076)+.023*footWeight
      body.rotation.x+=assisted>0?.103:.061
      body.position.y-=assisted>0?.048:.036
      body.position.x+=.009*assisted
    }
    if(death>0){
      // Swing around one shoulder and roll on contact. The broad back and
      // the chest have different resting heights because of the pack.
      const angle=forward>0?1.648:-1.65
      fallenBody.setFromEuler(euler.set(angle+forward*.061*bounce,fall*forward*(.33+.419*fatigue),0,'YXZ'))
      fallenBody.multiply(flop.setFromEuler(euler.set(0,fall*(.26+.33*fatigue+.1*bounce),0)))
      body.quaternion.slerp(fallenBody,mix(smooth(.115,.76,death),contact.torso,.48))
    }
    if(act?.letter23){
      const note=act.letter23
      body.rotation.y+=.083*act.gaze
      body.rotation.x+=.041*note.down+.044*note.reach
      body.position.y+=.009*note.shake*sin(time*17.1)
      if(writer23){
        body.rotation.x=.246+.076*note.pen+.019*sin(time*4.734)
        body.rotation.y=.042+.024*sin(time*1.822)
        body.rotation.z=-.041+.025*note.pen
        body.position.z+=.051
      }
    }
    if(mount24){
      body.position.set(0,.705,0)
      body.rotation.set(mount24.lean,.084*sin(climb*PI*2),.054*cos(climb*PI*2),'YXZ')
    }
    if(task27){body.rotation.x+=.044*task27.look+.129*task27.shield;body.position.z-=.049*task27.shield}
    body.morphTargetInfluences[0]=clip(bend+.56*run*max(0,-push)+.89*thrust)
    body.morphTargetInfluences[1]=clip(.63*waistShape+.16*breath+.19*bend-.146*brace,-1,1)
    body.morphTargetInfluences[2]=clip(.77*supportShape+.10*breath+.14*brace-.18*run,-1,1)
    inv.copy(body.quaternion).invert()

    // Upper body reacts to speech, breathing and several independent attention beats.
    // Counter-rotate the head against the spine to avoid rotating with the shoulders.
    const baseLook=Number.isFinite(attention)?clip(attention,-.87,.87):0
    const focus=act&&response19?clip(baseLook*(1-act.attention)+act.yaw,-.92,.92):baseLook
    attentionYaw=damp(attentionYaw,focus,13)
    const alert=clip(steady+run*.6+speaking)
    const dart=.36*Math.tanh(6*sin(time*1.28+phase))+.39*Math.tanh(7*cos(time*2.58+.16*phase))
    const nod=speaking*(.021*sin(time*4.4+phase)+.021*sin(time*2.18)+.046*(voice-.38))
    const lookYaw=(attentionYaw*(.86-.24*brace)* (1-.88*brace)+(.08-.06*alert)*scan+.079*roll+.044*dart*(1-steady)+.49*signal
        +m.headTurn*(attention===undefined?.92:.29)
        +.13*sidestep*run+.068*thrust+.115*hurt*sin(time*.98))*alive
    const lookPitch=((task27?.look||0)*.325+.024+lean*.15-.74*sightLine+.029*brace+.53*readiness*(1-steady)+.13*animHit+.066*flinch+.23*thrust+
        .052*absorb+.011*breath+.013*strideBob+.019*settling+.075*signal+.066*rack+nod+hurt*(.242+.237*wince-.226*speaking)+m.headNod)*alive
    const lookRoll=(.117*brace+.037*breath-.031*settling-.019+.025*footWeight+.123*hurt+.046*roll+.11*vault+m.headBank)*alive
    head.position.set(-.05*brace+.004*settling,.538-.023*brace-.007*animHit,.04+.025*brace)
    if(headFall){
      // Let the chin settle after the pack and shoulders meet the ground.
      // A cap on neck extension keeps the head attached on a thick pack.
      const headY=end.copy(head.position).applyQuaternion(body.quaternion).y+hipY
      const correction=clip(.131-headY,-.115,0)
      head.position.add(end.set(0,correction*headFall,0).applyQuaternion(inv))
    }
    head.rotation.set(lookPitch-.156*jolt*hitHigh-.193*recoilBlade-.145*lunge+.058*wind,
      lookYaw+.093*jolt*hitSide-.29*recoilBlade-.084*wind,
      lookRoll+.118*jolt*hitSide-.107*recoilBlade+.073*lunge,'YXZ')
    if(response19){
      head.rotation.x+=act.pitch*(1-.856*brace)+.173*recoil19
      head.rotation.z+=act.roll*(1-.827*brace)
    }
    if(act?.letter23){
      const letter=act.letter23
      const factor=injured?.931:.61
      const pitch23=clip(letter.dy-body.rotation.x*.88,-.561,.734)+letter.nod
      head.rotation.x=mix(head.rotation.x,pitch23,factor)
      head.rotation.z*=.711
      head.rotation.y=clip(head.rotation.y-body.rotation.y*.38,-1.04,1.04)
    }
    if(guard){
      head.rotation.x+=.19*pressure-.13*sightLine*brace+.36*loading+.082*supply+.078*direct
      head.rotation.y+=.38*direct-.229*supply+.063*screen
      head.rotation.z+=.064*direct-.053*supply
      head.rotation.z-=.094*edge
      head.position.x+=.015*edge
      head.position.y-=.018*pressure
    }
    if(assisted){
      head.rotation.x+=assisted>0?.27+.049*breath:.094
      head.rotation.z-=.081*assisted
      head.rotation.y+=assisted>0?.044:-.19*(.5+.5*scan)
    }
    head.rotation.z+=.096*brace
    if(headFall){
      fallenHead.setFromEuler(euler.set(forward*(1.486-.05*bounce),fall*forward*(.33+.419*fatigue),0))
      fallenHead.multiply(flop.setFromEuler(euler.set(0,fall*(forward>0?1.44:.92),0)))
      head.quaternion.slerp(fallenHead,headFall)
    }
    if(act?.letter23&&alive>.99){
      // Head transforms are in root space until the final inverse torso
      // multiplication. Measure a gaze target from the current brow height,
      // not from the character's nominal standing eye level.
      const turn23=act.letter23
      path.copy(head.position).applyQuaternion(body.quaternion).add(body.position)
      const target23=adjust.subVectors(turn23.look,root.position)
         .applyQuaternion(aimInverse.copy(root.quaternion).invert()).divide(root.scale).sub(path)
      target23.y-=.102
      const range=Math.hypot(target23.x,target23.z)
      const facing=Math.atan2(target23.x,target23.z)
      const down23=-Math.atan2(target23.y,max(.06,range))
      const floor23=clip(facing,-1.17,1.17),rise23=clip(down23,-.58,.811)
      turn23.softX=mix(turn23.softX??floor23,floor23,1-Math.exp(-dt*10.31))
      turn23.softY=mix(turn23.softY??rise23,rise23,1-Math.exp(-dt*9.214))
      const neckX=clip(.878*turn23.softY+.817*turn23.nod+.014*breath,-.56,.777)
      const neckY=clip(.819*turn23.softX+.018*dart,-1.07,1.07)
      const neckBank=.062*turn23.sympathy+.046*turn23.glad+.024*sin(1.85*time+phase2)
      head.rotation.set(neckX,neckY,neckBank,'YXZ')
      turn23.irisX=clip(9.394*sin(facing-neckY),-3.571,3.571)
      turn23.irisY=clip(9.294*sin(neckX-down23),-2.737,2.56)
      turn23.range=range
      turn23.wantX=facing;turn23.wantY=down23
    }
    head.quaternion.premultiply(inv)
    if(helmet.userData.fitted27)helmet.rotation.set(0,0,0)
    else helmet.rotation.set(helmetRest.x+.025*flinch-.013*strideBob+.039*animHit,helmetRest.y+.009*push,
      helmetRest.z+.013*tilt-.026*roll+.049*bounce*fall)
    const cycle=modTurn((time+phase)/blinkEvery)*blinkEvery
    const blink=max(windowed(cycle,0,.053,.18),.83*animHit,.88*fire,.5*wince,headFall)
    eyes.scale.y=max(.025,(1-blink)*(1-.029*breath-.066*speaking-.052*steady))
    eyes.position.x=.00114*dart*alive*(1-.73*steady)
    lips.visible=speaking>.05&&headFall<.37
    const speech=speaking*voice
    if(head.morphTargetInfluences?.length)head.morphTargetInfluences[0]=speech
    if(head.morphTargetInfluences?.length>1)head.morphTargetInfluences[1]=clip(.214+.54*speech+.28*steady+.137*scan+.38*wince+.29*animHit)*alive
    lips.scale.y=max(.02,speech)

    // Follow the support hand while carrying, pack into the shoulder under
    // aim, and fold the rifle against the chest when clearing a high sill.
    const highPort=vault*.9
    const lowReady=alertness*(1-brace)*(1-pressure)
    const carryX=-.19-.018*run+.012*tilt+.009*settling+.019*m.slant
    const carryY=.38+.011*breath+.009*settling-.022*run+.014*strideBob+.031*bend+.009*speaking*voice+.038*m.carry
    const carryZ=.168+.011*breath+.015*run+.015*flinch
    gunStart.set(mix(carryX,-.127,brace),mix(carryY,.534+.011*breath+.006*strideBob,brace),
      mix(carryZ,.074-.042*fire,brace))
    gunStart.x-=.026*highPort+.035*signal+.02*rack
    gunStart.y+=.097*highPort-.024*animHit-.031*rack-.065*signal+.034*push
    gunStart.z+=.062*highPort+.018*signal+.036*rack-.025*impact
    gunStart.x+=.029*lowReady
    gunStart.z-=.045*lowReady+.037*pressure
    gunStart.y+=.058*lowReady-.067*pressure
    gunStart.x-=.036*direct+.008*loading
    gunStart.y-=.083*direct+.044*gunDip+.067*loading
    gunStart.z+=.031*direct-.023*gunDip-.057*loading
    // Keep the action above the water on loose footing. Clear both
    // controls continuously as the soldier shoulders the weapon.
    const port17=wet*(1-brace)*(1-ready)*(1-loading)*(1-direct)
    gunStart.y+=port17*.062
    gunStart.z+=port17*.043
    gunStart.applyQuaternion(body.quaternion).add(body.position)
    if(ready>0){
      // The butt comes down off the shoulder and clears the ribcage as
      // the rear hand rolls under. The forehand slides along the wood.
      end.set(-.207-.093*wind+.117*jab-.115*recoilBlade+shift,
        body.position.y+.211+.031*feint-.089*wind+.087*jab+.13*recoilBlade+.026*recover,
        body.position.z-.143-.127*wind+.225*jab+.096*feint-.091*recoilBlade-.065*recover)
      gunStart.lerp(end,ready)
    }
    const gpitch=mix(.248+readiness+.024*fatigue+.029*breath+.049*tilt+.09*run-.108*m.carry,-sightLine,brace)-.069*recoil-
      .297*highPort+.138*animHit+.154*rack+.198*signal+.095*lowReady+.182*pressure
    const gyaw=mix(.766+.04*settling+.103*tilt+.09*roll,.004*breath,brace)+.339*highPort-.35*signal-.524*lowReady+.14*pressure
    const groll=mix(-.142+.094*footWeight-.018*breath,-.027+.007*breath,brace)-.22*highPort-.016*recoil+.21*rack-.103*edge
    gunOrient.setFromEuler(euler.set(
      .467*direct-.364*port17+.164*gunDip-.26*loading+mix(gpitch,-sightLine*.68-.197+.105*wind+.047*jab-.132*feint+.116*recover,ready)-.42*recoilBlade,
      .228*loading-.426*direct+mix(gyaw,.224+.115*wind-.156*jab-.106*feint-.19*recover+.136*lane*retreat,ready)-.921*recoilBlade,
      groll+.401*loading-.216*direct+.216*ready-.283*wind+.195*jab-.494*recoilBlade-.31*recover,'YXZ'))
    const drop=smooth(.14,.744,death),release=smooth(.107,.644,death)
    gunFinal.setFromEuler(euler.set(.012+.094*bounce,-fall*(.30+.214*fatigue),-1.513+.161*bounce,'YXZ'))
    gunOrient.slerp(gunFinal,drop)
    gunStart.lerp(end.set(-.54*fall,.047+.094*bounce,-.439),drop)
    // Backplate and muzzle must both stay above the landing plane.
    if(drop){
      const barrel=end.set(0,0,epoch.near?.end??parts.end).applyQuaternion(gunOrient).y
      const heel=end.set(0,-.124,0).applyQuaternion(gunOrient).y
      gunStart.y=max(gunStart.y,.026-min(0,barrel,heel))
    }
    gun.position.copy(gunStart).sub(body.position).applyQuaternion(inv)
    gun.quaternion.copy(gunOrient).premultiply(inv)
    // Cheek weld. Compute the dominant eye in receiver space. Move neck and
    // butt together towards the sight line without altering the muzzle axis.
    // The optic height corresponds to the top of the rear notch on the mesh.
    const weld=smooth(.54,.989,brace)*(1-rack)*(1-ready)*(1-drop)*(1-pressure)*(1-.76*fire)
    if(weld>0){
      const center=head.geometry.userData.eye14||eyeIndex
      if(center)eye.copy(center)
      else eye.set(-.031,.109,.082)
      eye.multiply(head.scale).applyQuaternion(head.quaternion).add(head.position)
      aimInverse.copy(gun.quaternion).invert()
      error.copy(eye).sub(gun.position).applyQuaternion(aimInverse)
      const dx=clip(error.x,-.071,.071)*weld,dy=clip(error.y-.041,-.078,.078)*weld
      const neckX=clip(dx*.58,-.027,.027),neckY=clip(dy*.57,-.034,.034)
      head.position.sub(adjust.set(neckX,neckY,0).applyQuaternion(gun.quaternion))
      gun.position.add(adjust.set(dx-neckX,dy-neckY,0).applyQuaternion(gun.quaternion))
    }
    if(blade){
      limbs[1].hand.z=(epoch.near?.grip??parts.grip)-.055+.04*wind-.091*jab+.034*recover-.043*recoilBlade
      limbs[0].hand.z=.213-.023*wind-.028*recoilBlade
    }
    let reach20=0,shield20=0,offer20=0,command20=0
    if(response19&&!disarmed&&!injured&&handFree<.001&&direct<.05&&climb<0&&ready<.07){
      const free=(1-.96*brace)*(1-rack)*(1-fire)*(1-signal)
      shield20=act.shield*free
      offer20=max(act.offer,play20?.reach||0)*free*(1-shield20)
      command20=max(act.signal,play20?.sweep||0)*free*(1-offer20)*(1-shield20)
      reach20=clip(shield20+offer20+command20)
    }
    if(!response19||reset||handFree>.001||direct>.05||ready>.07)handPath20=0
    else handPath20+=clip(reach20-handPath20,-dt*3.41,dt*3.82)
    if(handPath20>.003){
      // With the forward hand open, pivot the entire weapon around the
      // trigger-hand socket. This clears the moving palm and keeps the
      // supporting hand at precisely its old contact point.
      const k=smooth(.212,.715,handPath20)
      socket20.copy(limbs[0].hand).applyQuaternion(gun.quaternion).add(gun.position)
      gun.quaternion.multiply(turn20.setFromEuler(euler.set(.444*k,-.847*k,.166*k,'YXZ')))
      gun.position.copy(socket20).sub(end.copy(limbs[0].hand).applyQuaternion(gun.quaternion))
    }
    // Pull the stock in when turning across the sights instead of stretching a forearm.
    if(!drop)for(const arm of limbs){
      end.copy(arm.hand).applyQuaternion(gun.quaternion).add(gun.position).sub(arm.shoulder)
      const reach=end.length()
      if(reach>.58)gun.position.addScaledVector(end,.58/reach-1)
    }

    for(let k=0;k<2;k++){
      const {s,thigh,shin,boot,upper,fore,shoulder,hand}=limbs[k]
      const lead=s===1,foot=footData[k]
      const cycle=modTurn(phaseStride+(lead?0:.5))
      const swing=clip((cycle-support)/liftTime)
      const lateral=(lead?.138:rightHip)*m.width+s*widen+s*(.019*wet+.009*(assisted!==0))
      const planted=clip(1-run)*bend*(climb<0?1:0)
      const stanceX=lateral+s*.03*bend+.015*brace*s
      const stanceZ=s*(.118+.082*brace+.186*bend)-.025-.028*brace+.076*planted*brace*(lead?0:1)
      motion.leg(lead,cycle,support,swing,strideSpeed,foot)
      const slide=foot.step*stride
      const tip=foot.pitch
      const kneeDown=ally&&!injured&&!death?smooth(.51,.94,planted):planted
      const ang=mix(tip*run,lead?-.024:1.26,kneeDown)
      const sole=ally&&!death&&!injured&&climb<0&&run<.002?
        loadedSole15(boot,s,ang):.0925*cos(ang)+(ang>0?.193:-.078)*sin(ang)
      const highStep=wet*Math.pow(sin(PI*swing),2)
      const rise=run*(foot.lift+.121*highStep)
      const ax=mix(stanceX,lateral*.72+.013*s*dirZ+(slide*dirX+foot.wide*dirZ)/root.scale.x,run)
      const az=mix(stanceZ,-.008+(slide*dirZ-foot.wide*dirX)/root.scale.z,run)
      foot.ankle.set(ax,sole+rise,az)
      foot.angle=ang
      foot.yaw=s*(.184+.049*bend)+run*sidestep*.68
      foot.roll=s*(-.013+.053*rise)
      footContact(foot,root,cycle,support,swing,run,reset||death>0||climb>=0)
      // A stationary man pivots one boot at a time. Small turns of the head
      // or shoulder do not drag either sole across the ground.
      const walking=move>.15&&stepTravel>.0003
      const canPlant=ally&&!injured&&!death&&climb<0&&ladder<0
      if(reset||(!canPlant&&(run>.13||bend>.08))||walking||death>0||climb>=0||travelled>.018){
        foot.locked=false;foot.pivot=0
      }else{
        const ca=cos(turn),sa=sin(turn)
        const tx=canPlant?stanceX:ax,tz=canPlant?stanceZ:az
        const targetX=root.position.x+ca*tx*root.scale.x+sa*tz*root.scale.z
        const targetZ=root.position.z-sa*tx*root.scale.x+ca*tz*root.scale.z
        const yaw=(canPlant?s*(.184+.049*bend):foot.yaw)+turn
        if(!foot.locked){
          foot.anchor.set(targetX,sole,targetZ);foot.worldYaw=yaw;foot.locked=true
          if(canPlant&&foot.wasWalking){
            foot.anchor.copy(foot.prior);foot.worldYaw=foot.priorYaw
          }
        }
        const offset=foot.worldYaw-yaw
        const rotation=Math.atan2(sin(offset),cos(offset))
        const dx=foot.anchor.x-root.position.x,dz=foot.anchor.z-root.position.z
        const drift=Math.hypot(targetX-foot.anchor.x,targetZ-foot.anchor.z)
        if(!foot.pivot&&(!footData[1-k].pivot||drift>.353)&&(drift>(canPlant?.082:.104)||abs(rotation)>.44))foot.pivot=.001
        if(foot.pivot)foot.pivot=min(1,foot.pivot+dt*(5.5+abs(roll)*2.8))
        const swing=smooth(.035,.966,foot.pivot)
        foot.ankle.x=mix((ca*dx-sa*dz)/root.scale.x,tx,swing)
        foot.ankle.z=mix((sa*dx+ca*dz)/root.scale.z,tz,swing)
        foot.ankle.y+=.044*sin(foot.pivot*PI)*(lead?1:1-.72*planted)
        foot.yaw=yaw-turn+rotation*(1-swing)
        if(foot.pivot===1){
          foot.pivot=0;foot.worldYaw=yaw;foot.anchor.set(targetX,sole,targetZ)
        }
      }
      if(canPlant&&walking){
        const ca=cos(turn),sa=sin(turn),hx=foot.ankle.x*root.scale.x,hz=foot.ankle.z*root.scale.z
        foot.prior.set(root.position.x+ca*hx+sa*hz,0,root.position.z-sa*hx+ca*hz)
        foot.priorYaw=turn+foot.yaw
      }
      // At a halt the animation weight can vanish faster than the boot
      // can descend. Decelerate the ankle in leg space, then return the
      // heel onto the actual (rotated) sole. No root movement is added.
      if(canPlant&&foot.rest16&&!walking&&!reset&&travelled<.0003){
        const prev=foot.stop16,ankle=foot.ankle
        const maxRoll=dt*8.7
        foot.angle=clip(foot.angle,foot.angle16-maxRoll,foot.angle16+maxRoll)
        const limit=1.69*dt
        const len=prev.distanceTo(ankle)
        if(len>limit)ankle.lerp(prev,1-limit/len)
        ankle.y=max(loadedSole15(boot,s,foot.angle),ankle.y)
      }
      if(canPlant){foot.stop16.copy(foot.ankle);foot.angle16=foot.angle}
      foot.rest16=canPlant
      foot.wasWalking=canPlant&&walking
      if(mount24)heel24(foot,root,lead,mount24,boot,soleContact)
      else if(vault)vaultFoot(foot,root,lead,climb,1)
      const plantedBlade=ready*(1-.86*run)*(1-smooth(.32,.92,bend))
      let heelLift=0
      if(plantedBlade>0){
        const lift=lead?
          windowed(thrustTime,.264,.37,.497)+opening*windowed(thrustTime,.789,.926,1.133)+windowed(parried,.145,.218,.323):
          windowed(thrustTime,.037,.123,.224)+windowed(parried,.014,.084,.145)
        heelLift=lift*(lead?.081:.06)
        end.set(lead?.188+.078*stepOut+lane*.118*retreat:-.194+lane*.061*wind,
          foot.ankle.y,lead?.213+.349*stepOut-.134*retreat:-.268-.059*thrusting-.177*retreat)
        foot.ankle.lerp(end,plantedBlade)
        foot.angle=mix(foot.angle,lead?-.105*lift:.221*lunge+.123*lift,plantedBlade)
        foot.yaw=mix(foot.yaw,lead?.093-.114*stepOut:-.49-.075*wind,plantedBlade)
      }
      if(ramp19&&!death&&ladder<0&&climb<0){
        const st=ramp19,pt=foot.ankle
        const dx=cos(turn)*pt.x*root.scale.x+sin(turn)*pt.z*root.scale.z
        const dz=cos(turn)*pt.z*root.scale.z-sin(turn)*pt.x*root.scale.x
        const depth=st.p.v(root.position.x+dx,root.position.z+dz)
        const fraction=clip(.5-depth/st.run)
        const level=st.low+Math.ceil(fraction*st.count-.0001)/st.count*(st.high-st.low)
        const load=clip(level-root.position.y,-.287,.313)/root.scale.y
        pt.y+=load+.093*sin(swing*PI)*run
        foot.angle-=.218*sin(swing*PI)*run
      }
      const buckle=smooth(.19,.76,death)
      const limp=lead?fall<0:fall>0
      foot.ankle.lerp(end.set(s*(limp?.352:.207),.119,-forward*(limp?.271:.479)),buckle)
      foot.angle=mix(foot.angle,forward>0?.085:-1.23,buckle)
      foot.yaw=mix(foot.yaw,s*(limp?.93:.42),buckle)
      foot.roll+=s*.43*buckle
      start.set(.09*s,.004,0).applyQuaternion(body.quaternion).add(body.position)
      end.copy(foot.ankle)
      boot.position.copy(end)
      boot.rotation.set(foot.angle,foot.yaw,foot.roll,'YXZ')
      if(plantedBlade>0)boot.position.y=end.y=mix(end.y,soleContact(boot)+heelLift,plantedBlade)
      pole.set(s*(.21+.51*planted+.39*thrust+(forward>0?2.15:.82)*collapse)+run*(dirX*.77+foot.pole),
        .147+.24*run+(forward>0?.072:.811)*headFall+.68*vault,1-.26*run)
      if(mount24)pole.set(.183*s,.172,1)
      pole.x+=s*plantedBlade*(lead?.061:.44)
      solve(thigh,shin,start,end,pole,.42,lead?0:smooth(.47,.99,planted))
      thigh.geometry.userData.tailor?.(thigh,shin)
      start.copy(shoulder)
      if(injured){
        // Cradle the bandaged right forearm, left hand bracing the dressing.
        end.set(lead?-.026:.031,lead?.204:.236,lead?.294:.221)
        end.y+=.009*breath+.014*wince
        pole.set(s*.75,-1,lead?.48:.205)
        const wrist=wound.wrists[k]
        wrist.position.copy(end)
        wrist.rotation.set(lead?.106:-.137,lead?-1.89:1.66,lead?.29:-.22,'YXZ')
      }else{
        hands.solveArm(limbs[k],end,inv,release,fall,forward,m.wrist)
        if(!lead)limbs[k].palm.morphTargetInfluences[2]=
          disarmed||ladder>=0||climb>=0?0:smooth(.44,.92,brace)*(1-rack)*(1-release)*(1-ready)
        const wrist15=limbs[k].palm
        if(lead)wrist15.morphTargetInfluences[2]=wrist15.morphTargetInfluences[3]=0
        if(!lead&&handFree>.001){
          // Open bolt, recover a strip from the chest, guide the rounds
          // down, then carry the handle forward before shouldering.
          path.set(-.06,-.005,.286).applyQuaternion(bolt.quaternion).add(bolt.position)
          path.x-=.032+.014*loading
          path.y+=.019
          path.z-=.069
          path.lerp(adjust.set(-.067,.103-.059*feed,.309),smooth(.31,.52,cycle15)*(1-smooth(.666,.801,cycle15)))
          path.applyQuaternion(gun.quaternion).add(gun.position)
          path.lerp(adjust.set(-.191,.176,.179),supply)
          path.x-=.053*pullClip
          path.y+=.061*pullClip
          path.z+=.073*pullClip
          end.lerp(path,handFree)
          aimInverse.setFromEuler(euler.set(-.24+.744*supply,.11+.38*feed,-.46-.77*loadLift,'YXZ'))
          aimInverse.premultiply(gun.quaternion)
          wrist15.quaternion.slerp(aimInverse,handFree)
          wrist15.morphTargetInfluences[0]=.44*handFree
          wrist15.morphTargetInfluences[1]=handFree*.7
          wrist15.morphTargetInfluences[2]=0
        }
        if(lead&&direct>.001){
          const drop=1-direct
          path.set(.396+.071*direct,.574+.025*breath-.131*drop,.451-.088*drop)
          end.lerp(path,direct)
          aimInverse.setFromEuler(euler.set(.136+.31*drop,.542+.087*scan,1.431-.5*drop,'YXZ'))
          wrist15.quaternion.slerp(aimInverse,direct)
          wrist15.morphTargetInfluences[0]=1-direct
          wrist15.morphTargetInfluences[1]=direct
        }
        if(handFree>.001||direct>.001){
          adjust.subVectors(end,shoulder)
          if(adjust.lengthSq()>.342)end.copy(shoulder).addScaledVector(adjust,.585/adjust.length())
          wrist15.position.copy(end)
          if(!lead&&stripper?.visible){
            // The clip follows the moving right palm until the last inch,
            // then engages the guide above the open receiver.
            const guide=smooth(.436,.528,cycle15)
            adjust.set(.038,.028,.079).applyQuaternion(wrist15.quaternion).add(end)
            adjust.sub(gun.position).applyQuaternion(aimInverse.copy(gun.quaternion).invert())
            stripper.position.lerp(adjust,1-guide)
            stripper.quaternion.slerp(aimInverse.multiply(wrist15.quaternion),1-guide)
          }
        }
        if(disarmed){
          if(carrying)end.set(s*.312,-.022+.008*breath,-.036)
          else if(reach24>0){
            const lift=reach24*(lead?1:.71)
            end.set(s*(.228-.133*lift),-.126+.16*lift+.009*breath,.104+.419*lift)
          }else end.set(s*.238,-.126+.009*breath,.094+.082*s*run)
          if(mount24)ledge24(mount24,root,body,inv,lead,end,path,aimInverse)
          limbs[k].palm.position.copy(end)
          limbs[k].palm.rotation.set(1.15-.962*reach24,s*.36,s*(-.14+.82*reach24))
        }
        if(lead&&close&&near.pointer){
          const palm=limbs[k].palm
          const point=max(signal,direct)
          palm.geometry=point>.327?near.pointer:near.palmL
          if(point>.327)palm.morphTargetInfluences[0]=1-point
        }
        pole.set(s*(lead?.45+.25*brace:1.01+.32*brace)+.07*tilt,
          -.99-.17*run+.15*brace+(lead?plant*.58:.33*rack),lead?-.08:-.352)
        pole.x+=s*(lead?.086*wind+.37*jab:.51*ready+.39*wind)
        if(guard){
          // The support elbow comes underneath the hand. Keep the trigger
          // elbow clear of masonry, especially while turning out of cover.
          pole.x+=s*(lead?-.41*brace:-.44*abs(edge)-.32*pressure)
          pole.y-=.34*pressure+.24*lowReady+(lead?.31*brace:.124*alertness)
          pole.x+=lead?.616*direct-.14*screen:-.52*loading
          pole.z+=lead?.22*direct:.41*supply
        }
        pole.z-=.35*wind+.27*recoilBlade
        if(assisted){
          const contact=s===assisted
          wrist15.morphTargetInfluences[0]=contact?.21:.33
          wrist15.morphTargetInfluences[1]=contact?.76:.48
          if(contact){
            // The casualty's arm rests behind the carrier's neck. The
            // carrier braces the far ribs, below the webbing. Targets are
            // world-relative when the other actor's root is supplied.
            const high=assisted>0
            end.set(high?.113:-.041,high?1.357:1.024,high?.073:-.21)
            if(partner17?.position){
              if(linked17!==partner17){
                linked17=partner17
                carrierBody17=partner17.getObjectByName('body')
              }
              if(high&&carrierBody17&&carrierBody17.position.y>.54){
                // Moving shoulder, not nominal height. The wrist stays above
                // the sleeve crown when a short carrier rises out of a step.
                end.set(.18,.426,.007).applyQuaternion(carrierBody17.quaternion).add(carrierBody17.position)
                end.x+=.008;end.y+=.168;end.z-=.076
              }
              end.multiply(partner17.scale).applyQuaternion(partner17.quaternion)
                .add(partner17.position).sub(root.position)
                .applyQuaternion(aimInverse.copy(root.quaternion).invert()).divide(root.scale)
            }else{
              end.x+=s*.564/root.scale.x
              end.y/=root.scale.y
            }
            if(!high||!partner17)end.y+=.022*strideBob+.013*breath
            end.sub(body.position).applyQuaternion(inv)
            pole.set(.19*s,high?.096:-.162,-1)
            wrist15.rotation.set(high?.57:.53,high?.73:-1.17,high?-.24:.62,'YXZ')
          }else if(assisted>0){
            end.set(-.119,.159+.019*breath,.233)
            pole.set(-1,-.76,-.17)
            wrist15.rotation.set(-.063,1.34,.12,'YXZ')
          }else{
            end.set(.303,-.072+.016*breath,.103+.103*run*push)
            pole.set(.72,-1,-.59)
            wrist15.rotation.set(1.23,.26,-.17,'YXZ')
          }
          adjust.subVectors(end,shoulder)
          if(adjust.lengthSq()>.342)end.copy(shoulder).addScaledVector(adjust,.585/adjust.length())
          wrist15.position.copy(end)
        }
        if(response19&&lead&&!disarmed&&!injured&&handFree<.001&&direct<.05&&climb<0&&ready<.07){
          const shield=shield20,offer=offer20,command=command20
          const reach=handPath20
          if(reach>.003){
            // Wrist aims outside the moving temple. The hand slides over the rim.
            path.set(.147,.113,.039).applyQuaternion(head.quaternion).add(head.position)
            adjust.set(.316+.053*command,.369+.097*command-.072*offer,.475+.127*command+.023*breath)
            if(play20?.reach>.01){
              const pass=play20.reach
              adjust.x-=(.066+.046*play20.phase)*pass
              adjust.y-=.167*pass
              adjust.z+=.093*pass
            }
            if(play20?.sweep>.01){
              const k=play20.sweep
              adjust.x+=k*(.274*sin(play20.angle)-.092)
              adjust.y+=k*(.21*sin(play20.vertical)-.051)
              adjust.z-=k*.29*(1-cos(play20.angle))
            }
            adjust.lerp(path,shield/max(.004,reach20))
            const show20=smooth(.457,.982,reach)
            const free20=smooth(0,.143,reach)*(1-smooth(.429,.711,reach))
            const drop20=smooth(.108,.335,reach),arc20=smooth(.314,.52,reach)
            path.copy(hand)
            path.y-=.119*drop20
            path.x+=.166*arc20
            path.z-=.052*drop20
            path.applyQuaternion(gun.quaternion).add(gun.position)
            end.copy(path).lerp(adjust,show20)
            // Different sleeve lengths produce different elbow arcs. Keep
            // the open palm on the near side while it passes the receiver,
            // in the current weapon frame rather than a fixed world axis.
            path.subVectors(end,gun.position).applyQuaternion(aimInverse.copy(gun.quaternion).invert())
            const near20=(1-smooth(.169,.278,abs(path.y+.022)))*smooth(.035,.204,path.z)
            const x20=.191*smooth(.334,.508,reach)*near20
            if(reach>.334&&path.x<x20&&near20>.002){
              const change=(x20-path.x)*smooth(.334,.493,reach)*min(1,near20*3)
              end.add(adjust.set(change,0,0).applyQuaternion(gun.quaternion))
            }
            adjust.subVectors(end,shoulder)
            if(adjust.lengthSq()>.337)end.copy(shoulder).addScaledVector(adjust,.58/adjust.length())
            pole.x+=.627*reach;pole.z+=.248*shield
            const palmUp20=offer*smooth(.454,.903,reach)
            aimInverse.setFromEuler(euler.set(-.52-.41*shield+.57*palmUp20,.181+.54*shield+(play20?.angle||0)*command*.292+.997*palmUp20,1.186+.37*command-1.25*offer-(play20?.curl||0)*.281,'YXZ'))
            wrist15.quaternion.slerp(aimInverse,smooth(.421,.926,reach))
            wrist15.morphTargetInfluences[0]=mix(wrist15.morphTargetInfluences[0],.08+(play20?.curl||0)*.066,show20)
            wrist15.morphTargetInfluences[1]=mix(wrist15.morphTargetInfluences[1],.917,show20)
            wrist15.morphTargetInfluences[2]=free20
            wrist15.morphTargetInfluences[3]=palmUp20*.986
            wrist15.position.copy(end)
            if(close&&near.pointer&&command>.69)wrist15.geometry=near.pointer
          }
        }
        if(headFall>0){
          pole.lerp(path.set(.91*s,.313,-.13).applyQuaternion(inv),headFall)
        }
      }
      if(duty27&&task27&&disarmed&&!injured&&!death)duty27.pose(s,limbs[k].palm,end,pole)
      if(writer23&&lead){
        limbs[k].palm.visible=false
        if(injured)wound.wrists[k].visible=false
        // Convert the world grip into the moving shirt's coordinate frame.
        end.subVectors(writer23.wrist,root.position)
          .applyQuaternion(aimInverse.copy(root.quaternion).invert()).divide(root.scale)
          .sub(body.position).applyQuaternion(inv).divide(body.scale)
        pole.set(.787,-.521,-.608)
        writer23.shoulder=shoulder.distanceTo(end)
      }
      solve(upper,fore,start,end,pole,.298)
      upper.geometry.userData.tailor?.(upper,fore)
    }
    climbPose?.(ladder,climb,death)
    if(close&&gun.visible)followSling16(gun,limbs,1-smooth(0,.27,death),time,run,roll,impact)
    down.finish({death,lowWound,injured,wince,breath,talk:speaking,attentionYaw,fallHeight,contactPose:contact,
      dt,reset,distance,bandaging,heard})
    return true
  }
}
