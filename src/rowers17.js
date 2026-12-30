import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {scans} from './props.js'
import {batches} from './materials.js'
import {createSoldier} from './characters.js'

const V=T.Vector3,Q=T.Quaternion,M=T.Matrix4
const {sin,cos,max,min,sqrt}=Math,P=Math.PI
const up=new V(0,1,0),along=new V(0,0,1)
const delta=new V(),width=new V(),depth=new V(),basis=new M(),B=new Q()
function segment(mesh,a,b,unit){
  delta.subVectors(b,a)
  mesh.scale.y=delta.length()/unit
  delta.normalize()
  width.set(1,0,0).addScaledVector(delta,-delta.x).normalize()
  depth.crossVectors(width,delta)
  mesh.quaternion.setFromRotationMatrix(basis.makeBasis(width,delta,depth))
  mesh.position.copy(a)
}
const A=new V(),C=new V(),elbow=new V(),bend=new V(),shaft=new V(),centre=new V(),grip=new V()
export function chain(top,bottom,origin,tip,pole,length){
  delta.subVectors(tip,origin)
  const d=delta.length()
  delta.normalize()
  bend.copy(pole).addScaledVector(delta,-pole.dot(delta)).normalize()
  elbow.lerpVectors(origin,tip,.5).addScaledVector(bend,sqrt(max(.00025,length*length-d*d*.25)))
  segment(top,origin,elbow,length)
  segment(bottom,elbow,tip,length)
  top.geometry.userData.tailor?.(top,bottom)
  return d
}
const pole=new V(),orient=new Q(),local=new Q(),toward=new V(),receiver=new V()
const handSigns=[-1,1]
export function oarsman17(k,deck,side,seat,pivotX){
  const pivot=new V(side*pivotX,.48,seat+.364),oar=new T.Group()
  deck.add(oar)
  oar.name=side===1?'桨 · 右':'桨 · 左'
  oar.position.copy(pivot)
  if(scans.skiff30){
    const part=prop19('scull30')
    const mesh=new T.Mesh(part.g,part.mat)
    mesh.name=part.label;mesh.castShadow=mesh.receiveShadow=true
    oar.add(mesh)
  }else{
  const {box,tube,put,finish}=batches(oar)
  const cyl=new T.CylinderGeometry(1,1,1,28)
  put(cyl,k.m.wood,0,.84,0,.034,4.241,.032,0,0,0,0x8b6644)
  for(let i=0;i<16;i++)tube(k.m.jute,0,-.147+i*.018,0,.041,.017,.041,0,0,0,0xba9569)
  for(const sign of [-1,1]){
    const y=sign===1?-1.105:-.699
    for(let n=-5;n<=5;n++)tube(k.m.jute,0,y+.0112*n,0,.036,.0101,.036,0,0,0,0xba9259)
  }
  const blade=new T.SphereGeometry(1,24,31)
  put(blade,k.m.wood,0,2.558,0,.046,.568,.143,0,0,0,0xac794e)
  for(let j=0;j<12;j++)box(k.m.wood,0,2.134+j*.072,0,.057,.093,.156+.083*sin(P*j/12),0,0,0,0xa17546)
  tube(k.m.iron,0,2.119,0,.07,.075,.088)
  finish()
  }
  const soldier=createSoldier('ally',scans.support27?(side>0?362:363):(side>0?101:106))
  soldier.setYear16?.(1949,false)
  const root=soldier.root
  root.name=side===1?'右舷 · 桨手':'左舷 · 桨手'
  root.visible=true;root.position.set(side*(pivotX-.925),.034,seat);deck.add(root)
  const body=root.getObjectByName('body'),head=body.getObjectByName('head')
  const parts=(group,name)=>group.children.filter(c=>c.name===name)
  const limbs=handSigns.map((s,i)=>({
    s,
    thigh:parts(root,'thigh')[i],shin:parts(root,'shin')[i],boot:parts(root,'boot')[i],
    upper:parts(body,s===1?'left':'upper')[0],fore:parts(body,'fore')[i],
    palm:parts(body,s===1?'palmL':'palmR')[0],
    offset:new V(s*.045,-.041,-.055)
  }))
  const direction=new V(),tip=new V()
  const flip=new Q().setFromAxisAngle(along,P)
  let gripRight
  const armrest=new V()
  let clearance=1
  let phase=0,previous=-1,stroke=0,gap=0,stretch=0
  function update(t,speed,roll){
    const dt=t-previous
    const pull=Math.min(1,.071+speed*.204),yaw=roll*side
    if(previous<0||dt<0||dt>1)phase=1.3*t+(side>0?.1:.21)
    else phase+=dt*(1.431+.292*speed)
    previous=t
    const angle=phase+.016*sin(phase*3.01)
    // The recovery stroke lifts the blade, the pull drives it aft.
    const drive=-cos(angle)*pull*(.121+.003*side)
    const vertical=-.174-.119*pull-.136*sin(angle)*pull
    direction.set(side*sqrt(max(.32,1-drive*drive-vertical*vertical)),vertical,drive)
    oar.quaternion.setFromUnitVectors(up,direction)
    B.setFromAxisAngle(up,.67*(1-pull)+.31*sin(angle)+.33)
    oar.quaternion.multiply(B)
    tip.copy(pivot).addScaledVector(direction,3.047)
    soldier.pose({profile:soldier.profile,disarmed:true,aim:0,crouch:.825,time:t,age:t,speed:0,move:0,distance:3,
      alert14:.47,pitch:.013,attention:sin(t*.93+side)*.26})
    body.position.set(0,.482/root.scale.y,.001)
    body.rotation.set(.058-1.652*drive+.013*sin(angle)*pull,.034*side+.046*drive,-.016*side*pull,'YXZ')
    head.rotation.x=.039-.061*sin(angle)+.042*side-.586*body.rotation.x
    head.rotation.y=.116*sin(.393*t+side)+yaw*.462-.226*side
    head.rotation.z=.034*cos(phase)+.057*side
    local.copy(body.quaternion).invert()
    stretch=0;gap=0
    // Both palms share the closed supporting grip. A rifle's trigger
    // finger should never stick out on an oar. Mirror the entire grip,
    // including winding and normals, once; do not rebuild it each stroke.
    if(!gripRight){
      gripRight=limbs[1].palm.geometry.clone()
      gripRight.morphAttributes={}
      gripRight.scale(-1,1,1)
      if(!gripRight.index){
        gripRight.setIndex(Array.from({length:gripRight.attributes.position.count},(_,i)=>i))
      }
      const ix=gripRight.index.array
      for(let i=0;i<ix.length;i+=3){
        const a=ix[i];ix[i]=ix[i+1];ix[i+1]=a
      }
    }
    limbs[0].palm.geometry=gripRight
    clearance=1
    // Both hands curl around the cylindrical grip in shaft space. Map
    // their exact wrist centres back into the local shoulder frame.
    for(const l of limbs){
      const a=l.s
      A.set(.104*a,.483/root.scale.y,-.032)
      C.set(.148*a,.103,.557-.032*a)
      pole.set(.12*a,1,.22)
      chain(l.thigh,l.shin,A,C,pole,.42)
      l.boot.position.copy(C);l.boot.rotation.set(-.052,a*.17,.016*a,'YXZ')
      toward.copy(direction).multiplyScalar(-side*a)
      orient.setFromUnitVectors(along,toward).multiply(flip)
      const shift=side===a?-.71:-1.088
      grip.copy(pivot).addScaledVector(direction,shift)
      armrest.copy(grip).sub(root.position).divide(root.scale).sub(body.position).applyQuaternion(local)
      clearance=min(clearance,armrest.z)
      receiver.copy(l.offset).multiply(root.scale).applyQuaternion(orient)
      C.copy(grip).add(receiver).sub(root.position).divide(root.scale)
      C.sub(body.position).applyQuaternion(local)
      A.set(.181*a,.421,.013)
      pole.set(.868*a,-.86,-.271)
      stretch=max(stretch,chain(l.upper,l.fore,A,C,pole,.298)/.596)
      l.palm.position.copy(C)
      l.palm.quaternion.copy(orient).premultiply(local)
      if(l.palm.morphTargetInfluences)l.palm.morphTargetInfluences.fill(0)
      centre.copy(l.palm.position).applyQuaternion(body.quaternion).add(body.position).multiply(root.scale).add(root.position).sub(receiver)
      gap=max(gap,centre.distanceTo(grip))
    }
    stroke=drive
    return tip
  }
  // Select the 1949 fabric set before the engine binds its lighting probes.
  update(0,0,0)
  return {update,tip,debug:()=>({stretch,gap,stroke,clearance,tip:tip.toArray()})}
}
