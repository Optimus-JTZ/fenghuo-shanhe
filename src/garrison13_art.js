import * as T from '../vendor/three.module.js'
import {createSoldier} from './characters.js'
import {gradient} from './materials.js'
import {scans} from './props.js'
import {litter13} from './garrison13_litter.js'

const V=T.Vector3,PI=Math.PI,{cos,sin}=Math
const up=new V(0,1,0)
const tools=['medic','operator','loader','engineer','mounted','porter','patient']
const fittings=['fore','thigh','shin','boot','left','upper','helmet','gun','stock','palmL','palmR']
const clamp=T.MathUtils.clamp
export function garrisonArt13(group,scene,roster=[]){
  const bed=litter13(group)
  const frustum=new T.Frustum(),matrix=new T.Matrix4(),ball=new T.Sphere(new V(),1.68)
  const paper=new T.MeshStandardMaterial({color:0xe3d8b9,roughness:.84})
  const ward=new T.MeshStandardMaterial({color:0x8c211e,roughness:.92})
  const ammo=new T.MeshStandardMaterial({map:scans.wood_Diffuse,color:0x86815c,roughness:.86})
  const metal=new T.MeshStandardMaterial({color:0x292725,roughness:.6,metalness:.46})
  const cloth=new T.MeshStandardMaterial({map:scans.jute_Diffuse,color:0x938668,roughness:.97})
  const box=new T.BoxGeometry(),orb=new T.SphereGeometry(1,14,8),band=new T.CylinderGeometry(1,1,1,16)
  function piece(parent,g,m,x,y,z,w,h,d,rz=0){
    const obj=new T.Mesh(g,m)
    obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.z=rz;obj.receiveShadow=true;parent.add(obj)
    return obj
  }
  function crate(b,z=.312){
    piece(b,box,ammo,0,.012,z,.488,.239,.294)
    piece(b,box,ammo,0,.143,z,.493,.039,.302)
    for(const sign of [-1,1])piece(b,box,metal,sign*.156,.015,z+.002,.024,.304,.312)
  }
  function make(a){
    const model=a.model=createSoldier('ally',a.id),root=model.root
    group.add(root)
    const body=a.body=root.getObjectByName('body'),head=a.head=root.getObjectByName('head')
    a.arms=[]
    a.legs=[]
    const fore=body.children.filter(n=>n.name==='fore')
    for(const [i,sign] of [-1,1].entries()){
      const sleeve=root.getObjectByName(sign>0?'left':'upper'),palm=root.getObjectByName(sign>0?'palmL':'palmR')
      a.arms.push({upper:sleeve,lower:fore[i],palm,sign})
      a.legs.push({thigh:root.children.filter(n=>n.name==='thigh')[i],
        shin:root.children.filter(n=>n.name==='shin')[i],boot:root.children.filter(n=>n.name==='boot')[i],sign})
    }
    const b=a.bundle=new T.Group();body.add(b)
    if(a.role==='medic'){
      const arm=a.arms[1].upper
      piece(arm,band,paper,0,.134,0,.083,.132,.086)
      for(const [w,h] of [[.083,.026],[.026,.089]])piece(arm,box,ward,.084,.134,0,.009,h,w)
      piece(body,box,cloth,-.193,.039,-.057,.223,.199,.171)
      piece(body,box,paper,-.194,.054,-.15,.139,.112,.012)
      for(const [w,h] of [[.079,.022],[.022,.083]])piece(body,box,ward,-.194,.054,-.162,w,h,.013)
      piece(b,band,paper,.035,.155,.433,.042,.113,.042,.8)
    }else if(a.role==='loader'||a.role==='porter'){
      crate(b)
    }else if(a.role==='engineer'){
      piece(b,orb,cloth,0,.08,.311,.322,.158,.197)
      for(const sign of [-1,1])piece(b,orb,cloth,sign*.28,.062,.311,.087,.077,.123)
    }else if(a.role==='operator'){
      piece(b,box,metal,-.173,.458,.106,.061,.249,.053,.26)
      for(const k of [-1,1])piece(b,orb,metal,-.172-.028*k,.461+.113*k,.092,.045,.041,.051)
    }
    a.wrap=piece(head,band,paper,0,.122,0,.098,.066,.108)
    a.wrap.visible=false
    a.rigid=[]
    root.traverse(p=>{
      if(!p.isMesh)return
      if(fittings.includes(p.name)&&!p.geometry.morphAttributes?.position?.length)a.rigid.push(p)
    })
    scene.userData.indirect?.bind(model.allMaterials||root)
    root.visible=false
  }
  // Reuse the real rigs during the title's offscreen passes. Never call
  // simulate(), consume a shot, or move a roster entry just to fill the cache.
  scene.userData.warmGarrison14=(ids=[])=>{
    const out=[]
    for(const id of ids){
      const a=roster.find(person=>person.id===id)
      if(!a)continue
      if(!a.model)make(a)
      out.push(a.model)
    }
    return out
  }
  const shadow=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI*.5),
    new T.MeshBasicMaterial({map:gradient([[0,'#ffffffc0'],[.49,'#ffffff53'],[1,'#ffffff00']]),
    transparent:true,depthWrite:false,opacity:.83,color:0x140e09}),40)
  const flash=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshBasicMaterial({
    color:new T.Color(5.43,2.78,.56),blending:T.AdditiveBlending,depthWrite:false,transparent:true}),20)
  const trail=new T.InstancedMesh(box,new T.MeshBasicMaterial({color:0xffb44a,transparent:true,
    depthWrite:false,opacity:.61,blending:T.AdditiveBlending}),20)
  for(const mesh of [shadow,flash,trail]){
    mesh.frustumCulled=false;mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    group.add(mesh)
  }
  const dummy=new T.Object3D(),v=new V(),u=new V(),start=new V(),end=new V(),elbow=new V(),pole=new V()
  function bone(o,A,B,unit=.298){
    v.subVectors(B,A)
    o.scale.y=v.length()/unit
    o.position.copy(A);o.quaternion.setFromUnitVectors(up,v.normalize())
  }
  // Shoulder-space IK for a grip, bandage or handset. Preserve arm length
  // when the other man flinches away from the hand.
  function hand(arm,x,y,z,rest=false){
    const f=arm.sign
    start.set(.18*f,.426,.007);end.set(x,y,z)
    u.subVectors(end,start)
    const reach=clamp(u.length(),.019,.593)
    u.normalize();end.copy(start).addScaledVector(u,reach)
    if(rest)pole.set(.47*f,-.85,.081)
    else pole.set(.72*f,-1,-.314)
    pole.addScaledVector(u,-pole.dot(u)).normalize()
    elbow.lerpVectors(start,end,.5).addScaledVector(pole,Math.sqrt(.298**2-.25*reach*reach))
    bone(arm.upper,start,elbow);bone(arm.lower,elbow,end)
    arm.upper.geometry.userData.tailor?.(arm.upper,arm.lower)
    arm.palm.position.copy(end);arm.palm.rotation.set(.421,f*.57,-f*.52)
  }
  // Rest on the stretcher's long axis, feet towards the aisle. The casualty
  // remains conscious, with one wrist supported near the medic.
  function restPose(a,t){
    const side=Math.sign(a.pos.x),breath=sin(3.54*t+a.phase)
    a.body.position.set(0,.152+.003*breath,-.037)
    a.body.rotation.set(-1.393+.006*breath,0,.012)
    a.head.position.set(0,.526,.031)
    a.head.rotation.set(.246+.026*breath,.353*side+.052*sin(t*1.25),-.084*side,'YXZ')
    a.wrap.visible=true
    for(const {thigh,shin,boot,sign:s} of a.legs){
      start.set(s*.089,.157,-.028)
      elbow.set(s*.119,.211+(s===side?.018:.124),.375)
      end.set(s*.125,.089,.754)
      bone(thigh,start,elbow,.42);bone(shin,elbow,end,.42)
      thigh.geometry.userData.tailor?.(thigh,shin)
      boot.position.copy(end);boot.rotation.set(-1.145,s*.221,s*.187)
    }
    for(const arm of a.arms){
      if(arm.sign===side)hand(arm,side*.325,.122,.114,true)
      else hand(arm,-side*.046,.124,.173,true)
    }
  }
  const contact=new V()
  // Never leave a crate stuck to a loader who has handed it over. One
  // cached group replaces the previous box at each machine-gun station.
  const delivered=new T.Group();delivered.name='机枪组 · 接收弹箱'
  crate(delivered,0);delivered.visible=false;group.add(delivered)
  let previousBox
  const boxState=new V()
  function placeCrate(a,t){
    const {box15:box}=a
    if(box!==previousBox){
      previousBox=box
      if(t-a.handAt15<.095&&a.hand15){
        boxState.copy(a.hand15);boxState.y=clamp(boxState.y,.17,.82)
      }else boxState.set(box.x,.46,box.z)
    }
    const drop=Math.sqrt(2*(boxState.y-.156)/9.81)
    const age=Math.max(0,t-box.at),h=Math.max(0,age-drop)
    const rebound=h<.185?.018*Math.sin(h*16.98)*(1-h/.185):0
    const y=Math.max(.156,boxState.y-4.905*age*age)+rebound
    delivered.position.set(boxState.x,y,boxState.z)
    delivered.rotation.set(.105*Math.max(0,1-age/drop),box.yaw,-rebound*2.12)
    delivered.visible=true
  }
  function work(a,t){
    const {role}=a,busy=a.action==='dressing',w=cos(t*5.23+a.phase)
    a.bundle.visible=!(a.loss||a.hurt||a.convoy||role==='medic'&&!busy||a.empty15)
    a.wrap.visible=role==='patient'||a.hurt&&a.treat>.66
    if(role==='patient'){restPose(a,t);return}
    if(a.action==='litter'&&a.convoy){
      a.body.updateWorldMatrix(true,false)
      for(const arm of a.arms){
        bed.grip(contact,arm.sign,a.id===111)
        a.body.worldToLocal(contact)
        hand(arm,contact.x,contact.y,contact.z)
      }
      return
    }
    if(a.loss||a.hurt||a.convoy)return
    if(busy&&a.care?.role==='patient'){
      const side=Math.sign(a.care.pos.x)
      a.body.rotation.x=.595+.031*w
      a.body.position.z=.104
      a.body.updateWorldMatrix(true,false)
      contact.set(a.care.pos.x+side*.325,.786+.032*w,a.care.pos.z-.172)
      a.body.worldToLocal(contact)
      a.bundle.position.set(contact.x-.035,contact.y-.155,contact.z-.433)
      for(const arm of a.arms)hand(arm,contact.x+.089*arm.sign,contact.y-.012,contact.z-.038)
      return
    }
    for(const arm of a.arms){
      const s=arm.sign
      if(role==='loader'&&a.empty15)continue
      if(role==='loader'||role==='porter'){
        const x=a.transfer15||0,reach=x*x*(3-2*x)
        const lower=reach*.127,extend=reach*.091
        a.bundle.position.set(0,-lower,extend)
        hand(arm,.235*s,.051-lower,.318+extend)
        if(s>0&&a.action==='handoff'){
          a.handAt15=t
          a.bundle.localToWorld((a.hand15??=new V()).set(0,0,.312))
        }
      }
      else if(role==='engineer'){
        const lift=.18+.112*w
        a.bundle.position.set(0,lift-.175,.083*w)
        hand(arm,.226*s,lift-.113,.286+.081*w)
      }else if(role==='operator'&&s<0)hand(arm,-.192,.458,.113)
      else if(busy){
        const h=.104+.041*sin(t*6.43+s)
        a.bundle.position.set(.032*w,h-.167,.048)
        hand(arm,s*.093+.032*w,h,.472+.044*cos(t*5.32+s))
      }else if(role==='mounted')hand(arm,s*.089,.146,.441)
    }
  }
  const buckets=new Map(),hidden=[]
  function instances(a){
    for(const part of a.rigid){
      if(!part.visible||!part.parent.visible||part.geometry.morphAttributes?.position?.length)continue
      let batch=buckets.get(part.geometry)
      if(!batch){
        const mat=part.material
        const mesh=new T.InstancedMesh(part.geometry,mat,32)
        mesh.count=0;mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.name='守备 · '+part.name
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
        group.add(mesh)
        const ratio=new T.Color(1/Math.max(.001,mat.color.r),1/Math.max(.001,mat.color.g),1/Math.max(.001,mat.color.b))
        buckets.set(part.geometry,batch={mesh,ratio,tint:new T.Color()})
      }
      const {mesh,ratio,tint}=batch
      if(mesh.count>=32)continue
      mesh.setMatrixAt(mesh.count,part.matrixWorld)
      mesh.setColorAt(mesh.count++,tint.copy(part.material.color).multiply(ratio))
      part.layers.disable(0);hidden.push(part)
    }
  }
  const muzzle=new V(),target=new V()
  function drawFire(a){
    if(a.role==='mounted')muzzle.set(-2.32,1.085,.311)
    else a.model.muzzle.getWorldPosition(muzzle)
    target.copy(a.targetPoint)
    v.subVectors(target,muzzle);const d=v.length();v.normalize()
    dummy.position.copy(muzzle).addScaledVector(v,.075)
    dummy.quaternion.setFromUnitVectors(up,v)
    dummy.scale.set(.078,.19,.084).multiplyScalar(a.fire);dummy.updateMatrix()
    flash.setMatrixAt(flash.count++,dummy.matrix)
    dummy.position.copy(muzzle).addScaledVector(v,Math.min(d-.21,(1-a.fire)*d))
    dummy.scale.set(.006,Math.min(d*.173,.84),.006);dummy.updateMatrix()
    trail.setMatrixAt(trail.count++,dummy.matrix)

  }
  function paint(members,camera,t,night,state){
    for(const o of hidden)o.layers.enable(0)
    hidden.length=0
    for(const b of buckets.values()){b.mesh.count=0;b.mesh.visible=false}
    shadow.count=trail.count=flash.count=0
    bed.place(state,t)
    delivered.visible=false
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    let built=0
    for(const a of members){
      if(a.box15)placeCrate(a,t)
      const d=a.pos.distanceTo(camera.position),patient=a.role==='patient'
      if(a.model)a.model.root.visible=false
      if(a.hidden||a.loss&&a.until<=t||d>51||d<.49||!patient&&!a.hurt&&!a.loss&&
        (a.pos.x-camera.position.x)**2+(a.pos.z-camera.position.z)**2<.235)continue
      ball.center.copy(a.pos);ball.center.y=.816
      if(!frustum.intersectsSphere(ball))continue
      if(!a.model){
        if(d>7&&built>=2)continue
        make(a);built++
      }
      const {root,profile,pose}=a.model
      root.visible=true
      root.position.copy(a.pos)
      root.rotation.y=a.yaw
      if(patient)root.position.y=.506+.0035*sin(t*3.48+a.phase)
      const fps=d>29?13:d>15?19:d>8?32:60
      const frame=Math.floor(t*fps+a.phase)
      if(a.frame!==frame||a.fire>0||a.convoy||a.signal15>0||a.reload15>=0||a.transfer15>0||a.loss&&a.death<1){
        const task=tools.includes(a.role)||a.convoy
        const hit=a.shock||0
        pose({time:t,age:t+a.phase*.03,distance:d,profile,speed:a.speed,move:a.move,crouch:a.duck,aim:a.aim,
          pitch:a.pitch,fire:a.fire||0,hit,hitHigh:.32,hitSide:sin(a.phase),strike:a.strike,
          disarmed:!!task||a.hurt,carrying:a.action==='litter',injured:a.hurt&&!patient,
          lowWound:a.hurt&&!patient,bandaged:a.treat>=.978,bandaging:a.treat,
          lean14:a.lean14||0,pressure14:a.pressure14||0,alert14:a.alert14||0,
          stance14:a.stance14,signal15:a.signal15||0,cover15:a.cover15||0,reload15:a.reload15??-1,
          death:a.death,fallForward:false,attention:(1-a.aim)*.12*sin(t*.79+a.phase)})
        work(a,t);a.frame=frame
      }
      root.updateMatrixWorld(true)
      if(d>13.8)instances(a)
      if(a.fire>0&&!a.loss&&!a.hurt)drawFire(a)
      if(!patient){
        dummy.position.copy(a.pos);dummy.position.y=.016
        dummy.rotation.set(0,a.yaw,0)
        dummy.scale.set(1.39,1,a.loss||a.hurt?2.27:1.171)
        dummy.updateMatrix();shadow.setMatrixAt(shadow.count++,dummy.matrix)
      }
    }
    for(const {mesh} of buckets.values())if(mesh.count){
      mesh.visible=true;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
    }
    for(const mesh of [shadow,trail,flash]){
      mesh.visible=mesh.count>0
      if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
    }
  }
  return {paint}
}
