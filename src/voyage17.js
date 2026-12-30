import {launch30} from './ferry30.js'
import {scans} from './props.js'
import {bindFleet27,deck27} from './flotilla27.js'
import * as T from '../vendor/three.module.js'
import {batches} from './materials.js'
import {fleetMats,boat16,distantJunk,farm} from './crossing16.js'
import {grove16,weather16} from './land16.js'
import {wash30,bladeWaves30} from './riverShading30.js'
import {riverWater17,hills17} from './waters17.js'
import {oarsman17} from './rowers17.js'
const {sin,cos,min,max,abs,sqrt}=Math,P=Math.PI,H=P/2,V=T.Vector3
const smooth=T.MathUtils.smoothstep
const sides=[-1,1]
// Bind a separate instance batch to each moving frame. All distances are
// metres in that frame. Ship geometry is in deck coordinates.
function frame(k,node){
  const f=batches(node),up=new V(0,1,0),axis=new V(),q=new T.Quaternion(),e=new T.Euler()
  function shaft(mat,x,y,z,X,Y,Z,w,tint=0xffffff,square=false){
    axis.set(X-x,Y-y,Z-z)
    const length=axis.length()
    if(length<.00001)return
    e.setFromQuaternion(q.setFromUnitVectors(up,axis.normalize()))
    ;(square?f.box:f.tube)(mat,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,w,length,w,e.x,e.y,e.z,tint)
  }
  function shadow(x,z,w,d,y=.015){f.flat(k.m.ao,x,y,z,w,d,-H)}
  return {...k,...f,shaft,shadow,solid(){},root:node}
}
function ferry(k,deck,mats){
  const {m,r,put,shaft,box,tube,wheel,ball,finish,shadow}=frame(k,deck)
  const w=t=>1.546*(1-.884*t*t)+.074*t
  const rail=t=>.342+.449*t*t-.046*t
  const p=[],uv=[],colors=[],ids=[]
  const N=70,J=10,D=5.95
  for(const side of sides){
    for(let j=0;j<J;j++)for(let i=0;i<=N;i++){
      const t=i/N*2-1,W=w(t),Y=rail(t),z=t*D
      for(let n=0;n<=2;n++){
        const u=(j+n*.5)/J,x=side*(W*sqrt(.007+.993*u)+.005*(2-n))
        const y=Y-(1-u)*1.72+.008*(n-1)
        const a=p.length/3
        p.push(x,y,z)
        uv.push(i*.085,j*.183+n*.089)
        const l=(.39+.21*n)*(.57+.43*u)*(.92+.13*sin(j*3.1))
        colors.push(l,l*.923,l*.814)
        if(n&&i)ids.push(a-4,a-3,a-1,a-1,a-3,a)
      }
      if(i===0||!j)continue
      const T=t-2/N,u=j/J
      shaft(m.wood,side*w(T)*sqrt(u),rail(T)-(1-u)*1.72,z-D*2/N,side*W*sqrt(u),Y-(1-u)*1.72,z,.024,0x463125)
    }
    for(let i=1;i<=N;i++){
      const t=i*2/N-1,T=t-2/N,W=w(t),Y=rail(t),z=t*D
      for(const a of [-1,1]){
        shaft(m.wood,side*(w(T)+a*.036),rail(T),z-D*2/N,side*(W+a*.036),Y,z,.083,0x965f35,true)
        if(!(i%2))tube(m.iron,side*(W+a*.036),Y+.041,z,.011,.008,.011,0,0,0,0x7a6956)
      }
      if(!(i%4)){
        shaft(m.wood,side*W*.691,-.361,z,side*(W-.091),Y+.021,z,.113,0x624027,true)
        tube(m.iron,side*(W-.091),Y+.035,z,.017,.023,.017)
      }
    }
  }
  const geo=new T.BufferGeometry()
  for(const [name,arr,n] of [['position',p,3],['color',colors,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,n))
  geo.setIndex(ids);geo.computeVertexNormals()
  const skin=mats.deck.clone()
  skin.vertexColors=true
  const hull=new T.Mesh(geo,skin)
  hull.receiveShadow=hull.castShadow=true
  deck.add(hull)
  for(let i=-25;i<=25;i++){
    const t=i/26,z=t*D,dx=w(t)*.914
    box(m.wood,0,-.042,z,dx*2,.084,.2234,0,0,0,k.wood())
    for(const a of sides)tube(m.iron,a*dx*.86,.002,z,.012,.005,.012)
    if(abs(i)>15)box(m.wood,0,rail(t)*.726,z,2*dx+.098,.075,.227,0,0,0,k.wood())
  }
  box(m.wood,0,.539,-5.883,.361,.621,.091,0,0,0,0x5d402b)
  const pivotX=1.369,crew=[]
  for(const a of sides){
    const seat=-2.148+.054*a
    box(m.wood,a*.655,.391,seat,1.248,.105,.413,0,0,0,0x8b694a)
    box(m.wood,a*.171,.19,seat,.119,.407,.39,0,0,0,0x60412a)
    shadow(a*.58,seat+.182,2.49,2.154)
    const x=pivotX*a,z=seat+.364
    put(wheel,m.iron,x,.48,z,.092,.109,.092,0,H)
    for(const b of sides){
      tube(m.iron,x,.414,z+.096*b,.015,.209,.015)
      box(m.iron,x,.393,z+.103*b,.194,.021,.076)
    }
    for(let j=0;j<9;j++)put(wheel,m.jute,x+.007*sin(j),.398,z+.147+j*.017,.126,.08,.168,0,0,.107,0xd0a568)
    crew.push(oarsman17(k,deck,a,seat,pivotX))
    for(const sign of sides){
      tube(m.wood,a*.396,.617,sign*4.971,.059,.494,.059)
      for(let j=0;j<6;j++)tube(m.jute,a*.396,.622+j*.027,sign*4.971,.072,.024,.072,0,0,0,0xa7895c)
    }
    shaft(m.wood,a*.082,.136,-5.62,a*.098,1.008,-6.117,.131,0x5c3d26,true)
    shaft(m.iron,a*.133,.558,-5.787,a*.143,1.007,-6.079,.032)
    if(!scans.boats27)for(let j=0;j<24;j++)put(wheel,m.jute,a*.89+.021*sin(j*1.24),.031+j*.013,.041+.018*cos(j),.374-.004*j,.417-.005*j,.4,H,0,0,0xc69e68)
    for(let j=0;j<6;j++){
      const z=1.017+j*.367,X=a*r(.424,.645)
      put(ball,m.jute,X,.226,z,.491,.27,.328,.117*j,.062*j,-.084*j,0x957b53)
      for(const s of sides)put(wheel,m.jute,X+s*.23,.205,z,.307,.237,.237,.025*j,H+.063*j,.135*j,0x584728)
    }
    shadow(a*.591,1.846,2.07,4.43)
    shaft(m.jute,a*1.336,.493,2.822,0,6.612,1.28,.027,0xa88c65)
    shaft(m.jute,a*1.046,.514,-3.116,0,7.08,1.28,.019,0x887452)
  }
  // Rudder, sternpost, and the tied-up running rigging aft of the helm.
  tube(m.wood,0,3.88,1.28,.114,7.76,.114,0,0,0,0x89623c)
  for(let i=0;i<5;i++)for(let j=0;j<6;j++)tube(m.jute,0,.164+i*1.645+j*.033,1.28,.132,.031,.132,0,0,0,0x8c704d)
  box(m.wood,0,.269,5.56,.429,1.23,.284,-.24)
  box(m.wood,0,-.566,5.933,.139,1.441,.77,-.187)
  shaft(m.wood,-.317,.836,5.78,.664,.958,.739,.061,0xab7545)
  for(let j=0;j<8;j++)shaft(m.jute,-.317+j*.018,.839,5.78-j*.096,-.317+(j+1)*.018,.839,5.697-j*.096,.069,0x926438)
  // The bow compartment is reserved for people and wet blankets.
  if(!scans.boats27)for(let j=0;j<4;j++){
    const x=.443*(j%2?1:-1),y=.137+(j>1?.277:0)
    box(m.wood,x,y,-3.252,.869,.271,.543,0,0,0,0x707047)
    for(const a of sides)box(m.iron,x+.321*a,y,-3.252,.039,.279,.558,0,0,0,0x444237)
  }
  if(scans.boats27){
    for(let i=0;i<4;i++)box(m.jute,(i-1.5)*.482,.014,-3.019,.478,.023,.946,0,.013*sin(i),0,i%2?0x887f62:0x918367)
    for(const x of [-.61,0,.61])shadow(x,-3.27,.978,1.16,.034)
  }else shadow(0,-3.136,2.876,1.937)
  finish()
  return crew
}

// Both banks stay in the same advected water frame. Landing moves through
// the camera's fog volume only as the coxswain covers real ground.
function bank(k,s){
  const group=new T.Group()
  const l=frame(k,group),{m,r,shaft,put,box,ball,tube,chip,finish}=l,trees=grove16(l)
  group.name=s>0?'北岸 · 渐远的木埠':'南岸 · 滩头和岸防'
  k.root.add(group)
  const fires=[]
  box(m.rubble,0,-.91,s*26,163,1.82,52,0,0,0,0x847556)
  for(let j=0;j<24;j++){
    const x=-72+j*6.12
    for(let i=0;i<9;i++){
      put(chip,m.rubble,x+i*.784,r(-.442,-.314),s*r(-.63,.96),r(.74,1.74),r(.422,.793),r(1.43,3.08),r(-.26,.26),0,0,0x998762)
    }
    trees.grassPatch(x,1.38*s,7.384,2.721,r(.52,1.84),38,'reeds')
    if(j%3)trees.tree(x+r(-1.91,1.056),s*r(5.33,9.16),r(5.17,11.1),false,'willow')
    if(j%2)farm(l,x,s*r(13.26,20.87),r(6.3,10.3),r(6.29,8.347),r(1.08,1.66),s<0)
    if(j%4===1){
      const z=s*5.24
      if(s<0){
        box(m.wall,x,.824,z,5.595,1.658,3.318,0,.014,0,0xaba58e)
        box(m.dark,x,1.24,z+1.697,3.68,.326,.19,0,0,0,0x1c1b18)
        box(m.wall,x,1.684,z,5.962,.362,3.75,0,0,0,0xb5b29d)
        for(let i=0;i<28;i++)put(ball,m.jute,x-2.82+(i%7)*.87,.106+Math.floor(i/7)*.198,z+2.156,.56,.149,.318,0,r(-.114,.114),0,0x9e8155)
        shaft(m.iron,x,1.22,z+.114,x+.878,1.118,z+3.113,.087)
        fires.push({x:x+3.157,y:.41,z:z+.86,w:r(.77,1.38)})
      }else{
        for(let i=0;i<25;i++)box(m.wood,x,.031,-.222*i,2.82,.117,.209,0,.014,0,k.wood())
        for(const a of sides)for(let i=0;i<3;i++)tube(m.wood,x+1.326*a,-.17,-2.61*i,.101,1.438,.106,0,.015,.051)
      }
    }
  }
  for(let j=0;j<40;j++){
    const x=r(-59,59),z=s*r(23,33)
    trees.tree(x,z,r(7.66,14.16),false,'poplar')
  }
  if(s>0){
    for(const x of [-4.8,4.8]){
      tube(m.wood,x,2.02,.804,.06,4.041,.06)
      for(let j=0;j<18;j++){
        const u=j/18
        box(m.bunting,x+.056+u*1.814,3.471-.181*u+.061*sin(u*6.4),.804+.168*sin(u*4.73),.118,.967,.044,0,-.396*cos(u*4.73),0,0xdf2412)
      }
    }
  }
  trees.finishTrees()
  if(fires.length)weather16(l,fires)
  finish()
  return group
}
// A short, luminous tracer leads the ballistic spray. Droplets rise and
// fall in world space while the hull continues moving. Three pooled draws.
function splashes(k,water,eddies){
  const {m,root,r}=k
  const droplets=new T.InstancedMesh(new T.SphereGeometry(1,6,4),
    new T.MeshBasicMaterial({color:0xe9eee6,transparent:true,opacity:.549,depthWrite:false}),1700)
  const streaks=new T.InstancedMesh(new T.SphereGeometry(1,6,4),m.glow,9)
  const foam=new T.InstancedMesh(new T.RingGeometry(.924,1,39),
    new T.MeshBasicMaterial({color:0xadc4c8,transparent:true,opacity:.207,side:T.DoubleSide,depthWrite:false}),14)
  for(const a of [droplets,streaks,foam]){
    root.add(a);a.frustumCulled=false;a.instanceMatrix.setUsage(T.DynamicDrawUsage)
  }
  const temp=new T.Object3D(),Y=new V(0,1,0),v=new V()
  const streams=[]
  for(let i=0;i<8;i++){
    const parts=[],power=i===0||i===3||i===6
    for(let j=0;j<(power?301:93);j++){
      const az=r(0,2*P),spread=r(.26,1),dx=cos(az)*spread,dz=sin(az)*spread
      const scale=power?1:.413
      parts.push({dx:dx*scale,dz:dz*scale,vy:r(2.1,10.9)*scale*(1.246-.658*spread),
        vel:r(.88,4.1),t:r(.05,.42),w:r(.012,.084)*scale})
    }
    streams.push({parts,power,delay:r(.17,4.12),period:r(3.48,7.63),i,prev:-100})
  }
  function spray(x,y,z,dx,dy,dz,w,h){
    temp.position.set(x,y,z)
    v.set(dx,dy,dz).normalize()
    temp.quaternion.setFromUnitVectors(Y,v)
    temp.scale.set(w,h,w);temp.updateMatrix()
    droplets.setMatrixAt(droplets.count++,temp.matrix)
  }
  function ring(x,y,z,r){
    temp.position.set(x,y,z);temp.rotation.set(-H,0,0);temp.scale.setScalar(r);temp.updateMatrix()
    foam.setMatrixAt(foam.count++,temp.matrix)
  }
  const day=new T.Color(0xe0ece6),dark=new T.Color(0x728ba7)
  function paint(t,x,d,remain,crew,main){
    droplets.material.color.copy(day).lerp(dark,k.night.value)
    droplets.count=streaks.count=foam.count=0
    for(const q of streams){
      const cycle=(t+q.delay)/q.period,n=Math.floor(cycle),u=(cycle-n)*q.period-.366
      if(q.prev!==n){
        q.prev=n
        const theta=q.i*2.8129+n*7.1
        q.x=x+(q.i%2?1:-1)*(7.49+11.62*(1+cos(theta)))
        q.z=-d-max(5.27,min(remain+7.26,19.18+15.18*sin(theta*7.9)))
        q.dx=sin(theta*2)*18.76
      }
      const X=q.x-x,Z=q.z+d
      if(u>2.31||Z>8.16||abs(X)<5.26&&abs(Z)<8.4)continue
      const y=water(X,Z)
      if(u<0){
        const f=-u/.366
        v.set(q.dx,3.57,-42)
        temp.position.set(X,y,Z).addScaledVector(v,f)
        temp.quaternion.setFromUnitVectors(Y,v.normalize())
        temp.scale.set(.011,.212,.011)
        temp.updateMatrix()
        streaks.setMatrixAt(streaks.count++,temp.matrix)
        continue
      }
      ring(X,y+.054,Z,.217+u*(q.power?1.464:.788))
      for(const a of q.parts){
        const time=u-.55*a.t
        if(time<0)continue
        const h=(a.vy-4.909*time)*time
        if(h<-.044)continue
        const f=.21+time*a.vel
        const w=a.w/(.77+time*.936)
        spray(X+a.dx*f,y+h,Z+a.dz*f,a.dx,a.vy-9.818*time,a.dz,w,w*(1.48+2.04*a.t))
      }
    }
    // Local paddle wakes start where each moving blade crosses the surface.
    const stroke=eddies.sample(t,crew,main)
    main.updateMatrix()
    for(let i=0;i<crew.length;i++){
      v.copy(crew[i].tip);v.y-=k.waterY;v.applyMatrix4(main.matrix)
      const X=v.x,Z=v.z,y=water(X,Z)
      const a=stroke[i]
      if(!a.wet)continue
      for(let j=0;j<37*a.gain;j++){
        const a=j*1.291,f=(t*2.1+j*.721)%1
        spray(X+.43*f*cos(a),y+.933*f*(1-f),Z+f*(.59+.39*sin(a)),cos(a),1-2*f,sin(a),.011,.027)
      }
    }
    for(const a of [droplets,streaks,foam]){a.visible=!!a.count;a.instanceMatrix.needsUpdate=true}
  }
  paint.reset=()=>{for(const stream of streams)stream.prev=-100}
  return paint
}

export function voyage17(k,batch){
  const {root,r,waterY,m,night,clock}=k
  const mats=fleetMats(),{current,water}=riverWater17(k,true)
  const main=new T.Group(),deck=new T.Group()
  main.name='渡船 · 操舵位';root.add(main)
  deck.position.y=-waterY;main.add(deck)
  const crew=scans.hold30?launch30(k,deck):ferry(k,deck,mats)
  // The shuttered deck lamp is below the gunwale. It throws only a
  // short, warm pool of light over the hands, not across the river.
  let flame,brighten
  if(scans.boats27)brighten=deck27(k,deck)
  else{
  flame=new T.PointLight(0xffad62,.96,3.91,1.78)
  flame.position.set(-.688,.722,-.647)
  deck.add(flame)
  const lantern=frame(k,deck)
  lantern.tube(m.iron,-.688,.181,-.647,.118,.357,.118,0,0,0,0x5d4e42)
  lantern.tube(m.glow,-.688,.385,-.647,.053,.111,.053)
  lantern.tube(m.iron,-.688,.476,-.647,.109,.081,.109,0,0,0,0x594637)
  for(const a of sides)lantern.tube(m.iron,-.688+a*.088,.393,-.647,.009,.14,.009)
  lantern.put(k.wheel,m.iron,-.688,.517,-.647,.113,.101,.148)
  lantern.finish()
  }
  const south=bank(k,-1),north=bank(k,1)
  hills17(k)
  const fleet=[]
  for(const side of sides){
    for(let i=0;i<6;i++){
      const hull=new T.Group()
      const rig=boat16(k,hull,mats,i!==4,false)
      const b=frame(k,hull)
      const count=8+(i%3)
      for(let j=0;j<count;j++){
        const x=j%2?.474:-.445,z=(j>>1)*1.418-3.307,y=r(.978,1.234)
        if(scans.boats27){r();r();continue}
        b.put(k.ball,m.jute,x,.754,z,.212,y-.618,.157,0,r(-.1,.14),0,r()<.5?0x948362:0x7f7958)
        b.put(k.ball,m.dark,x,y+.124,z,.122,.158,.121,0,0,0,0x99714f)
        b.tube(m.jute,x,y+.214,z,.144,.098,.151,0,0,0,0x8f885c)
        b.shaft(m.wood,x+.127,.626,z+.086,x+.257,1.596,z+.076,.024,0x624635)
      }
      b.finish()
      hull.scale.setScalar(r(.918,1.159))
      hull.name='随队 · 木帆船'
      root.add(hull)
      const x=side*([13.08,22.54,26.93,34.31,46.72,52.41][i]+r(-.3,1.37))
      const z=[-15.463,-32.6,14.71,-5.23,-38.23,22.17][i]+r(-2.86,2.86)-side*2.348
      fleet.push({hull,rig,x,z,yaw:r(-.124,.128),phase:r(0,P*2),index:i,side})
    }
    if(!scans.boats27)for(let j=0;j<13;j++)distantJunk(k,side*r(56.21,74.718),-48+j*7.329,r(3.85,8.12),waterY)
  }
  const column=scans.boats27?bindFleet27(k,fleet):null
  const wakes=wash30(k,(column?.count||fleet.length)+1,current)
  const eddies=bladeWaves30(k,current,water),spray=splashes(k,water,eddies)
  batch.finish()
  let range=0,advance=0,lastLeg,lastTime=0,idle=0
  function float(group,x,z,yaw,heel){
    const h=water(x,z),b=water(x,z-3.14),a=water(x,z+3.14)
    group.position.set(x,.344*h+.328*(a+b),z)
    group.rotation.set((b-a)*.153,yaw,heel+(water(x+1.35,z)-water(x-1.35,z))*.224,'YXZ')
  }
  root.userData.voyage17={
    water,column,debug:()=>({oar30:eddies.mark,advance,range,crew:crew.map(s=>s.debug()),position:main.position.toArray(),
      shore:(lastLeg===1?north:south).position.z,boats:fleet.map(a=>a.hull.position.toArray())})
  }
  return (t,cam,event)=>{
    const v=event?.voyage17
    if(v?.leg!==lastLeg){
      lastLeg=v?.leg;lastTime=t;idle=0
      spray.reset();eddies.reset()
    }
    // Keep the water and crew moving while the player is waiting to
    // take the helm. Freeze the elapsed offset when sailing starts.
    if(v?.awake===false)idle+=max(0,min(.12,t-lastTime))
    lastTime=t
    const now=(v?.time??t)+idle,length=v?.length||526.8
    const d=v?.distance??(v?.progress??0)*length
    const x=v?.x??0,speed=v?.speed??0,roll=v?.roll??0,remaining=max(0,length-d)
    night.value=+(v?.night??event?.night??false)
    k.drive30?.(now,v)
    if(brighten)brighten(now)
    else flame.intensity=(night.value?1.726:1.39)*(.934+.048*sin(now*6.87)+.026*cos(now*3.1))
    clock.value=now
    current.value.set(x,-d)
    advance=d;range=remaining
    const back=v?.leg===1,far=back?north:south,near=back?south:north
    south.rotation.y=north.rotation.y=back?P:0
    far.position.set(-x,0,-remaining-(back?12.61:9.78))
    near.position.set(-x,0,d+17.77)
    far.visible=remaining<128;near.visible=d<121
    float(main,0,0,-roll*.63,.013*sin(now*.977)-roll*.119)
    v?.frame27?.(main,deck)
    wakes.start();wakes.put(main,0,speed)
    for(const member of crew)member.update(now,speed,roll)
    let i=0
    if(column)column.ride(now,x,d,remaining,speed,float,wakes,v?.course27)
    else for(const q of fleet){
      const a=q.phase+.219*now
      const drift=q.x-x+sin(a*1.11)*1.735
      const X=q.side*max(9.03+q.index*5.86,q.side*drift)
      const Z=min(d+5.99,max(-remaining-.12,q.z+sin(a*.46)*4.591))
      float(q.hull,X,Z,q.yaw+.053*sin(a),.042*cos(2.746*a))
      if(q.rig)q.rig.rotation.z=.027*sin(now*2.723+q.phase)+.019*sin(now*1.674)
      wakes.put(q.hull,++i,max(0,speed+.46*cos(a))*smooth(remaining+Z,-.12,3.78))
    }
    wakes.end()
    spray(now,x,d,remaining,crew,main)
  }
}
