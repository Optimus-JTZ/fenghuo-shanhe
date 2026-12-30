import * as T from '../vendor/three.module.js'

const V=T.Vector3,pi=Math.PI
const step=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const arc=(x,a,b,c,d)=>step(x,a,b)*(1-step(x,c,d))
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const {sin}=Math

// Common bevelled section for the short blade and the long silhouette on
// the incoming soldier. These are decorative view-model proportions.
function steelBlade(length,width,span){
  // A lenticular edge, a slightly hollow central rib and a narrow polished
  // shoulder on either side. Keep each facet's own smoothing boundary.
  const faces=[
    [-1,0,1.7],[-.82,.53,1.29],[-.53,.93,.92],[-.46,.76,.72],
    [.18,.83,.64],[.24,1,.99],[.79,1.19,1.04],[.94,.94,.8],
    [.94,-.94,.75],[.79,-1.19,1.06],[.24,-1,.93],[.18,-.83,.67],
    [-.46,-.76,.71],[-.53,-.93,1.02],[-.82,-.53,1.26],[-1,0,1.7]
  ]
  const rows=[[0,1,0,1],[.057,1,0,.68],[.11,1,0,.99],[.16,.995,0,1],
    [.62,.97,.018,.94],[.76,.946,.025,.95],[.84,.834,.099,.83],
    [.914,.622,.216,.66],[.963,.303,.418,.36],[1,.003,.61,.002]]
  const p=[],colors=[],uv=[],index=[]
  for(let edge=0;edge<faces.length-1;edge++){
    let j=0
    for(const [height,r,off,taper] of rows){
      const i=p.length/3
      for(let k=0;k<2;k++){
        const [x,z,shade]=faces[edge+k]
        const bend=(height>.11&&height<.81)?1:0
        const grained=.92+.05*Math.cos(height*153+edge)+.04*Math.sin(x*67+edge)
        const v=shade*grained*(1+height*.175)
        p.push(width*(x*r+off),height*length,span*z*taper*(1+bend*.019))
        colors.push(.92*v,.98*v,v)
        uv.push(height*1.39,x*.32+z*.06+.31)
      }
      if(j++)index.push(i-2,i-1,i,i-1,i+1,i)
    }
  }
  const g=new T.BufferGeometry()
  g.setIndex(index)
  for(const [key,attr,count] of [['position',p,3],['color',colors,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(attr,count))
  g.computeVertexNormals()
  return g
}
let enemyBlade
export function fitBayonet(gun,material,tip){
  enemyBlade??=steelBlade(.337,.0151,.0038)
  const m=new T.Mesh(enemyBlade,material)
  m.name='bayonet'
  m.rotation.set(pi/2,pi/2,0,'ZXY')
  m.position.set(0,-.024,tip-.039)
  m.castShadow=m.receiveShadow=true
  const collar=new T.Mesh(new T.TorusGeometry(.0117,.0037,7,24),material)
  collar.position.set(.026,.015,0)
  collar.rotation.set(pi/2,0,0)
  const crosspiece=new T.Mesh(new T.BoxGeometry(.062,.008,.012),material)
  crosspiece.position.set(-.004,.013,0)
  const tang=new T.Mesh(new T.BoxGeometry(.019,.137,.014),material)
  tang.position.y=-.052
  for(const o of [collar,crosspiece,tang]){
    const g=o.geometry
    g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(.62),3))
  }
  m.add(collar,crosspiece,tang)
  const point=new T.Object3D()
  point.position.set(.009,.337,0)
  point.name='point11';m.add(point)
  gun.add(m);m.visible=false
  return m
}

// Hands and sleeves are clones sharing the view model's skinned buffers.
// Re-aim the forearm from the moving wrist at a virtual elbow below camera.
export function handRig11(parent,handTemplate,armTemplate,side=1){
  const palm=handTemplate.clone(),arm=armTemplate.clone()
  palm.name=side<0?'assist11':'right11'
  arm.name='sleeve11'
  palm.scale.x=side
  arm.scale.x*=side
  const grip=palm.children.filter(o=>o.morphTargetInfluences)
  const axis=new V(0,0,1),wrist=new V(),delta=new V(),dir=new V(),inv=new T.Quaternion()
  // In a cross-body reach the sleeve axis can deviate substantially from
  // the palm's bind axis. Keep the hidden wrist inside the cloth wrap.
  const skin=grip.find(o=>o.name==='gripSkin')
  if(skin){
    const original=skin.material
    skin.material=original.clone()
    skin.material.onBeforeCompile=shader=>{
      original.onBeforeCompile(shader)
      shader.uniforms.wristAxis={value:dir}
      shader.vertexShader='uniform vec3 wristAxis;\n'+shader.vertexShader.replace('vHand=transformed;',`
        vec3 wr=transformed-vec3(49.,-28.,55.);
        float w=dot(wr,wristAxis);
        vec3 off=wr-w*wristAxis;
        float blend=smoothstep(-22.,-2.,w)*smoothstep(24.,43.,transformed.z);
        transformed+=blend*off*min(0.,21./max(.01,length(off))-1.);
        vHand=transformed;
      `)
    }
    skin.material.customProgramCacheKey=()=>'fittedHand11'
  }
  parent.add(arm,palm)
  function close(pinch,squeeze=0,open=0){
    for(const o of grip){
      const w=o.morphTargetInfluences
      w.fill(0)
      w[6]=pinch;w[5]=squeeze;w[7]=open
    }
  }
  function elbow(x,y,z){
    wrist.set(49*side,-28,55).applyQuaternion(palm.quaternion).add(palm.position)
    arm.position.copy(wrist)
    delta.set(x,y,z).sub(wrist)
    arm.scale.z=clamp(delta.length()/387,.78,1.59)
    delta.normalize()
    dir.copy(delta).applyQuaternion(inv.copy(palm.quaternion).invert())
    dir.x*=side
    arm.quaternion.setFromUnitVectors(axis,delta)
    arm.position.addScaledVector(delta,-8)
  }
  function grasp(trigger){
    for(const o of grip){
      const w=o.morphTargetInfluences
      w.fill(0);w[8]=1-trigger;w[9]=trigger
    }
  }
  function brace(amount){
    for(const o of grip){
      const w=o.morphTargetInfluences
      w.fill(0)
      w[6]=1-amount;w[side>0?10:11]=amount
    }
  }
  return {palm,arm,close,elbow,grasp,brace}
}

export function fieldKnife11(draw,hand,forearm){
  const {group,part,box,rod,wire,bake,m}=draw
  const root=group();root.name='近身 · 刀';root.scale.setScalar(.001)
  const {palm,brace,elbow}=handRig11(root,hand,forearm)
  const assist=handRig11(root,hand,forearm,-1)
  const blade=group(palm,0,-18,0)
  blade.rotation.z=pi
  // Dark wood scales, fitted through-pins, pommel, guard and keeper.
  box(blade,m.iron,0,-9,0,17,127,25,4)
  for(const s of [-1,1]){
    box(blade,m.stock,s*10,-13,0,12,103,27,5)
    for(const y of [-48,17]){
      rod(blade,m.button,[s*14,y,0],[s*16.4,y,0],4.4)
      rod(blade,m.burnish,[s*16.3,y,0],[s*16.68,y,0],2.5)
      box(blade,m.black,s*16.76,y,0,.17,3.93,.65).rotation.x=.49
    }
    for(let i=0;i<14;i++){
      const y=-38+3.4*i
      wire(blade,m.sling,[[s*12,y,-12],[s*15,y+.9,-8],[s*16,y+2,8],[s*12,y+2.1,12]],.78)
    }
  }
  box(blade,m.steel,0,-71,0,28,19,34,4.6)
  box(blade,m.burnish,0,-65,0,31,2,31,1.33)
  box(blade,m.iron,0,41,1,24,11,69,2.84)
  box(blade,m.burnish,0,46.46,1,21,.8,61,.28)
  wire(blade,m.steel,[[0,42,31],[0,39,38],[0,32,43],[0,27,39]],3.79)
  const loop=part(blade,m.steel,new T.TorusGeometry(10.45,2.88,9,42),0,48,-34)
  loop.rotation.y=pi/2
  const metal=m.burnish.clone()
  metal.roughness=.458
  metal.metalness=.84
  metal.color.set(0xc1c6cc)
  metal.onBeforeCompile=m.burnish.onBeforeCompile
  metal.customProgramCacheKey=()=>m.burnish.customProgramCacheKey()
  const edge=part(blade,metal,steelBlade(199,15.79,3.66),0,43,0)
  edge.rotation.y=.277
  part(blade,m.iron,new T.BoxGeometry(5.5,2.8,25.7),0,49.55,0)
  bake(blade)
  const tip=group(blade,9,241,-2.5)
  tip.name='controlTip'
  // All timings are in seconds on the campaign action clock, independent of
  // previous frame rate. The arm and blade remain mechanically attached.
  let raised=0,previous=-1,counterReady=0,lastTime=-1
  const x=new V(),y=new V(),z=new V(),basis=new T.Matrix4(),point=new V()
  const roll=new T.Quaternion(),axis=new V(0,1,0)
  function pose({knife=-1,guard=0,parry=-1,lower=0,time=0,run=0,airborne=0,land=0}){
    if(time<lastTime||time-lastTime>.16)raised=counterReady=0
    if(knife>=0&&previous<0)counterReady=knife<.11?raised:0
    const flow=knife>=0?counterReady*(1-step(knife,0,.173)):0
    const block=parry<0?guard:Math.max(guard,1-step(parry,.136,.354))
    previous=knife;lastTime=time;raised=block
    const attack=arc(knife,0,.158,.47,.716)
    const push=arc(knife,.171,.307,.347,.523)
    const drawBack=arc(knife,.025,.151,.17,.286)
    const counter=arc(parry,0,.049,.062,.236)*(1-push)
    const cut=Math.max(Math.min(1,attack+flow),block,counter)*(1-lower)
    root.visible=cut>.012
    if(!root.visible)return 0
    const defend=Math.max(block,flow)*(1-push)*(1-drawBack)
    const recover=arc(knife,.332,.434,.472,.646)
    const riposte=arc(parry,.052,.124,.166,.335)*(1-push)
    const sweep=arc(knife,.201,.262,.304,.399)
    const dy=(3*sin(time*2.95)+run*8*sin(time*11)-airborne*23-land*38)*(1-push)
    // Reverse grip, little finger against the guard. The elbow leads the
    // descending cut, with a short stop before the hand slips off-line.
    palm.position.set(
      185+45*drawBack-24*defend-64*recover+37*counter-54*riposte,
      -492+414*cut+149*drawBack+111*defend-13*recover+57*counter+17*riposte+dy,
      -276-111*cut+28*drawBack-51*defend-97*recover+64*counter-75*riposte)
    y.set(.78-.48*drawBack+.07*defend-.26*push-.34*recover-.14*counter,
      .51+.39*drawBack+.06*defend-.033*push-.35*recover-.44*counter,
      .38-.21*drawBack+.36*push+.46*recover+.23*counter).normalize()
    x.set(0,0,1).cross(y).negate().normalize()
    z.crossVectors(x,y)
    palm.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z))
    palm.quaternion.multiply(roll.setFromAxisAngle(axis,-.29-.22*drawBack+.34*defend+.21*push+.53*counter-.51*recover))
    point.set(-9,-259,-2.5).applyQuaternion(palm.quaternion).negate()
    point.z-=774
    palm.position.lerp(point,push)
    palm.position.y-=416*lower*lower
    brace(.86+.14*Math.max(push,counter))
    elbow(368+63*drawBack-36*defend-75*push,-167+110*sweep+60*defend-76*recover,-17-136*push)
    const ready=assist.palm
    const meet=arc(knife,.056,.172,.18,.34)
    ready.position.set(-199+72*meet+48*defend+45*riposte-57*push,
      -388+261*cut+67*defend+57*meet-26*push+13*counter+dy*.64,
      -356-40*defend-149*meet+33*push-49*riposte)
    ready.rotation.set(.62-.28*meet+.48*defend,-.28+.49*meet-.19*riposte,
      .39+.24*defend-.18*meet,'YXZ')
    assist.brace(.59+.29*meet-.39*push-.24*counter)
    assist.elbow(-327-42*defend,-204+26*meet+61*defend,-9-119*meet)
    return cut
  }
  return {root,pose,tip}
}
