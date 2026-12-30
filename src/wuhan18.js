import {footprint19} from './plots19.js'
import {perimeter28} from './yard28.js'
import * as T from '../vendor/three.module.js'
import {palette,batches,texture,rng} from './materials.js'
import {details,scans} from './props.js'
import {farm,distantJunk} from './crossing16.js'
import {shore17} from './shore17.js'
import {weather16,grove16} from './land16.js'
import {terrain17} from './taier17Terrain.js'
import {installTools17} from './taier17Props.js'

const V=T.Vector3,P=Math.PI,H=P/2
const tint=[0xcfb790,0xe2d1a7,0xb7aa8e,0xb29b82,0x998866]
const names={whRail18:'漢口 · 貨場',whBank18:'漢口 · 上水碼頭',whRoad18:'鄂東 · 公路',wuhan18:'田家鎮 · 江防'}
const districtSeed={whRail18:193806,whBank18:193807,whRoad18:193808,wuhan18:193809}
const {sin,cos,abs}=Math
export function buildWuhan18(root,id,block){
  if(!names[id])throw Error('Unmapped district '+id)
  root.name=names[id]
  const random=rng(districtSeed[id])
  const r=(a=0,b=1)=>a+(b-a)*random(),pick=arr=>arr[Math.floor(r()*arr.length)]
  const m=palette(),batch=batches(root),{box,tube,put,flat}=batch,props=details(root,m,put)
  const chip=new T.DodecahedronGeometry(1),ball=new T.SphereGeometry(1,16,10),wheel=new T.TorusGeometry(1,.074,7,36)
  const halfBarrel=new T.CylinderGeometry(1,1,1,25,1,true,-H,P)
  const spike=new T.ConeGeometry(1,1,8),axis=new V(),up=new V(0,1,0),spin=new T.Quaternion(),rot=new T.Euler()
  const clock={value:0},night={value:0},updates=[],fires=[]
  const fire=(x,y,z,radius=1)=>fires.push({x,y,z,w:radius})
  m.iron=new T.MeshStandardMaterial({map:scans.patina_Diffuse,normalMap:scans.patina_nor_gl,roughnessMap:scans.patina_Rough,metalness:.51,roughness:.9})
  m.dark=new T.MeshStandardMaterial({roughness:.91})
  m.glow=new T.MeshBasicMaterial({color:new T.Color(2.78,1.33,.51),toneMapped:false})
  m.bunting=new T.MeshLambertMaterial({side:T.DoubleSide,map:scans.twill_Diffuse})
  m.rubble=new T.MeshStandardMaterial({map:scans.rubble_Diffuse,normalMap:scans.rubble_nor_gl,roughness:.94})
  const woodTints=[0x6c4a32,0x977145,0x6b5442,0x65432d,0x966b42,0x534032]
  const shadow=(x,z,w,d,y=.014)=>flat(m.ao,x,y,z,w,d,-H)
  const wood=()=>pick(woodTints)
  function solid(x,z,w,d,h,low=0,kind='masonry'){
    const body=block(x,z,w,d,h,low)
    if(body)body.strike=kind
    return body
  }
  function shaft(mat,x,y,z,X,Y,Z,R,col=0xffffff,square=false){
    axis.set(X-x,Y-y,Z-z)
    const len=axis.length()
    if(len<.0001)return
    rot.setFromQuaternion(spin.setFromUnitVectors(up,axis.normalize()))
    if(square)box(mat,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,R,len,R,rot.x,rot.y,rot.z,col)
    else tube(mat,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,R,len,R,rot.x,rot.y,rot.z,col)
  }
  function cable(x,y,z,X,Y,Z,sag=.36,radius=.014,mat=m.dark,tone=0x2c2723){
    let a=x,b=y,c=z
    for(let i=1;i<=10;i++){
      const f=i*.1,A=x+(X-x)*f,B=y+(Y-y)*f-4*f*(1-f)*sag,C=z+(Z-z)*f
      shaft(mat,a,b,c,A,B,C,radius,tone);a=A;b=B;c=C
    }
  }
  function sack(x,z,w,h,side=false,bottom=0){
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const pos=(i+.5-w*.5)*.892+(j%2?.061:-.041)
      props.sack(x+(side?r(-.021,.021):pos),j*.218+.118+bottom,z+(side?pos:r(-.021,.021)),.987,.242,
        r(-.057,.057),(side?H:0)+r(-.065,.065),r(-.049,.049),pick(tint))
    }
    solid(x,z,side?.575:.899*w,side?.899*w:.575,h*.218+.031+bottom,bottom,'sandbag')
    shadow(x,z,side?1.37:w*1.37,side?w*1.37:1.37,.021+bottom)
  }
  // Each sign has a weathered paint layer and a raised wooden back.
  const plates=new Map()
  function sign(str,x,y,z,w,h,yaw=0,bg='#39332b',ink='#e3dbc0',vertical=false){
    const key=[str,vertical,bg,ink].join('/')
    let mat=plates.get(key)
    if(!mat){
      const map=texture(vertical?144:640,vertical?640:144,(ctx,W,L)=>{
        ctx.fillStyle=bg;ctx.fillRect(0,0,W,L)
        ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.strokeRect(7,7,W-14,L-14)
        ctx.lineWidth=1;ctx.strokeRect(12,12,W-24,L-24)
        const chars=[...str],s=566/chars.length
        if(!vertical)chars.reverse()
        ctx.textAlign='center';ctx.textBaseline='middle'
        ctx.font='bold '+Math.round(Math.min(103,s*.94))+'px KaiTi,SimSun,serif'
        chars.forEach((c,i)=>{
          const X=vertical?W*.5:36+(i+.5)*s,Y=vertical?36+(i+.5)*s:L*.52
          ctx.fillStyle='#080604';ctx.fillText(c,X+2,Y+3)
          ctx.fillStyle=ink;ctx.fillText(c,X,Y)
        })
        const pr=rng(chars[0].codePointAt(0))
        for(let j=0;j<2650;j++){
          ctx.fillStyle=j%2?'#180c0746':'#f4e5cc3c';ctx.fillRect(pr()*W,pr()*L,.39+12*pr()**5,.5+pr()*2.11)
        }
      },false)
      mat=new T.MeshLambertMaterial({map})
      plates.set(key,mat)
    }
    const dx=Math.sin(yaw),dz=Math.cos(yaw)
    box(m.wood,x-dx*.052,y,z-dz*.052,w+.067,h+.067,.091,0,yaw,0,0x41332b)
    flat(mat,x,y,z,w,h,0,yaw)
  }
  function trunk(x,z,n=1,ammo=false){
    const ox=ammo?0x85916d:wood()
    for(let j=0;j<n;j++){
      const y=.247+.486*j
      box(m.wood,x,y,z,1.104,.447,.705,0,0,0,ox)
      for(const a of [-1,1]){
        box(m.wood,x,y+a*.204,z,1.178,.093,.74,0,0,0,ox)
        box(m.iron,x+.435*a,y,z,.064,.5,.75,0,0,0,0x393b36)
        box(m.dark,x+.57*a,y,z,.064,.071,.314,0,0,0,0x302621)
        for(const b of [-1,1])box(m.iron,x+.436*a,y+.115,b*.382+z,.031,.044,.02)
        box(m.iron,x,y-.004,z+a*.364,.052,.155,.03)
      }
    }
    solid(x,z,1.18,.763,.486*n+.004,0,'timber')
    shadow(x,z,2.65,1.61)
  }
  function supply(){
    trunk(4,9,2,true)
    props.place('case',4.17,.989,8.92,.805)
    props.place('lantern',3.55,.989,9.13,.785)
    for(let i=0;i<5;i++){
      tube(m.gold,3.73+i*.021,1.005,9.262,.008,.068,.008,H)
      tube(m.iron,3.73+i*.021,1.005,9.217,.007,.024,.007,H)
    }
    for(const s of [-1,1])box(m.wood,4+.464*s,.558,8.661,.052,1.134,.059)
    sign('彈藥補給',4,1.271,8.704,1.09,.284,0,'#343c33','#edd9a5')
  }
  const k={root,id,m,block,solid,box,put,tube,flat,sack,trunk,sign,chip,ball,spike,halfBarrel,wheel,shaft,cable,clock,night,wood,shadow,props,r,pick,updates,fire}
  const grove=grove16(k)
  Object.assign(k,grove)
  installTools17(k)
  k.waterY=-.58
  // The station and locks use separate ground profiles, with a flat
  // apron for the transshipment of freight and a quay open to the river.
  if(id==='whBank18'||id==='wuhan18'){
    shore17({...k,id:'north17'})
    if(id==='whBank18')quayside(k)
    else stronghold(k)
  }else{
    terrain17({...k,id:id==='whRoad18'?'kiln17':'lane17'})
    if(id==='whRail18')marshalling(k)
    else roadway(k)
  }
  workingParty(k)
  root.children.forEach(o=>{if(o.name.includes('臺兒莊')||o.name.includes('北岸 ·'))o.name=names[id]+' · 地貌'})
  root.userData.campaign='wuhan'
  supply()
  grove.finishTrees()
  weather16(k,fires)
  batch.finish()
  const home=new V(0,1.62,10)
  props.update(home,'steady')
  return (t,cam=home,event)=>{
    clock.value=t;night.value=event?.night?1:0
    props.update(cam,'steady')
    for(const update of updates)update(t,cam,event)
  }
}


// Physical rack, induction coil and patch cords. The amber route lights
// follow the number of connections accepted at the current telephone post.
function switchboard(k,x,z){
  const {m,root,box,tube,shaft,cable,shadow,solid,props,sign,updates}=k
  for(const a of [-1,1])for(const b of [-1,1])box(m.wood,x+a*.75,.415,z+b*.313,.086,.83,.084)
  box(m.wood,x,.83,z,1.75,.073,.813,0,0,0,0x765339)
  box(m.wood,x,1.166,z-.13,1.19,.614,.38,0,0,0,0x533220)
  box(m.iron,x,1.164,z+.074,1.104,.53,.043,0,0,0,0x2f3735)
  const bulbs=[]
  const glass=new T.MeshBasicMaterial({color:new T.Color(4,1.63,.286)})
  const g=new T.SphereGeometry(.025,8,5)
  for(let i=0;i<8;i++){
    const y=1.35,u=x+(i-3.5)*.13
    const bulb=new T.Mesh(g,glass)
    bulb.position.set(u,y,z+.141);root.add(bulb);bulbs.push(bulb)
    for(let j=0;j<4;j++){
      tube(m.gold,u,y-j*.117,z+.113,.032,.033,.032,H)
      tube(m.dark,u,y-j*.117,z+.132,.019,.018,.019,H,0,0,0x121113)
    }
    if(i<4)cable(u,1.117,z+.162,u+.39,1.234,z+.163,.115+i*.028,.009,m.dark,[0x827a46,0x322b20,0x631908,0x5e6735][i])
  }
  shaft(m.dark,x-.43,1.553,z-.06,x-.078,1.553,z-.06,.04,0x211e1b)
  for(const u of [-.43,-.078])tube(m.dark,x+u,1.534,z-.06,.071,.096,.073,0,0,0,0x151818)
  cable(x-.445,1.524,z-.06,x-.63,.886,z,.087,.016)
  props.place('lantern',x+.721,.871,z-.14,.74)
  sign('聯絡處',x,.72,z+.421,.764,.204)
  updates.push((t,cam,s)=>{
    const a=s?.duty,d=a?.kind==='phone'?(a.score||0):0
    for(let i=0;i<8;i++)bulbs[i].visible=i<d||i===d&&a?.kind==='phone'&&sin(t*11)>.19
  })
  solid(x,z,1.738,.841,1.47,0,'timber')
  shadow(x,z,3.45,1.756)
}
function posts(k,x,from,to,n=5,height=6){
  const {box,m,tube,cable,shadow,solid}=k
  const d=(to-from)/(n-1)
  for(let i=0;i<n;i++){
    const z=from+d*i
    tube(m.wood,x,height*.5-.2,z,.129,height+.54,.129,0,0,0,0x534130)
    tube(m.iron,x,.452,z,.144,.934,.144,0,0,0,0x222320)
    for(const y of [height-.21,height-1.02]){
      box(m.wood,x,y,z,1.91,.113,.118,0,0,0,0x403327)
      for(const s of [-1,1]){
        const u=x+s*.784
        tube(m.iron,u,y+.12,z,.036,.277,.036)
        tube(m.plaster,u,y+.218,z,.079,.104,.079,0,0,0,0x9ebba7)
        if(i)cable(u,y+.24,z-d,u,y+.24,z,.49,.014,m.dark,0x1f211c)
      }
    }
    solid(x,z,.27,.27,height,0,'timber');shadow(x,z,1.7,1.7)
  }
}
function workingParty(k){
  const {id,root,box,put,m,props,sign,trunk,tube,shadow,sack,solid,updates,shaft,ball,wood}=k
  // Position fixtures off the cart centre lines. One overhead cross-wire
  // ties the near switchboard to the ceramic insulators at the rail siding.
  switchboard(k,-2.562,8.66)
  posts(k,-18.404,10.8,-9.5,3,6.2)
  k.cable(-18.404,5.415,10.8,-2.706,1.48,8.56,.54,.013)
  for(const s of [-1,1]){
    sack(3.83*s,-8.2,3,3)
    sack(11.92*s,-16.5,4,4)
    trunk(11.75*s,9.47,1)
    k.grassPatch(11.428*s,8.91,1.8,.5,.36,29)
  }
  if(id==='whBank18'||id==='whRail18'){
    // A bronze hand pump with a rocker that follows the pump task.
    const x=9.456,z=9
    tube(m.dark,x,.1,z,.393,.22,.393,0,0,0,0x72665b)
    tube(m.iron,x,.734,z,.136,1.208,.136,0,0,0,0x527568)
    for(let i=0;i<4;i++)tube(m.iron,x,.213+i*.36,z,.162,.064,.162,0,0,0,0x473c2d)
    tube(m.iron,x-.188,1.107,z,.061,.387,.061,0,0,H,0x437268)
    tube(m.iron,x-.364,1.055,z,.066,.145,.066,0,0,0,0x527568)
    const rocker=new T.Group(),b=batches(rocker)
    b.tube(m.iron,.376,0,0,.038,1.118,.038,0,0,H,0x3d5f4c)
    b.tube(m.wood,.881,0,0,.041,.23,.041,0,0,H,0x735538)
    b.finish();rocker.position.set(x,1.337,z);root.add(rocker)
    updates.push((t,cam,s)=>{rocker.rotation.z=s?.duty?.kind==='pump'?.27-.85*(s.duty.partial||0):.27})
    solid(x,z,.66,.71,1.428);shadow(x,z,1.52,1.466)
    for(let i=0;i<3;i++)trunk(-5.36,1.65+i*.91,i===1?2:1)
  }
  // The box remains at the bench until the October handover, then rides
  // the transport. It is a nested mesh, independent of the mechanics cart.
  if(id==='whRail18'||id==='whBank18'){
    const station=id==='whRail18',x=station?-9.702:10.395,z=station?-5.7:-14
    const parcel=new T.Group(),p=batches(parcel)
    p.box(m.wood,0,.302,0,1.6,.547,.725,0,0,0,0x99744b)
    for(const a of [-1,1]){
      for(let j=-1;j<=1;j++)p.box(m.wood,0,.307+j*.173,.38*a,1.61,.165,.047,0,0,0,wood())
      p.box(m.wood,0,.302+.291*a,0,1.65,.077,.811,0,0,0,0xaa8153)
      for(let j=0;j<3;j++){
        const t=(j*.19+.18)*a
        p.box(m.iron,t,.302,0,.041,.687,.846,0,0,0,j===0?0x59503f:0x343128)
        for(let b=0;b<3;b++)p.put(ball,m.gold,t,.116+b*.19,.421,.013,.013,.013)
      }
    }
    const label=texture(320,170,(c,w,h)=>{
      c.fillStyle='#d4bc8a';c.fillRect(0,0,w,h);c.strokeStyle='#683123';c.lineWidth=5;c.strokeRect(8,8,w-16,h-16)
      c.fillStyle='#6d2a16';c.textAlign='center';c.font='bold 82px KaiTi,SimSun';c.fillText('第九號',160,92)
      c.font='bold 42px KaiTi,SimSun';c.fillText('圖紙 ・ 量具',160,144)
    },false)
    const tag=new T.MeshLambertMaterial({map:label})
    p.flat(tag,0,.315,.442,.655,.35)
    p.flat(tag,0,.656,-.01,.655,.35,-H)
    p.finish();root.add(parcel);parcel.position.set(x,.992,z);trunk(x,z,2)
    const stage=station?8:9
    updates.push((t,cam,s)=>{
      const run=s?.frontRun
      parcel.visible=!!run&&run.chapter===stage&&run.step<(station?3:6)
    })
  }
}
// Warehouse facades use actual recesses, paired sash frames and corbelled
// brick piers. Roof seams and gutters follow the slope of each store bay.
function depot(k,x,z,w,depth,h,name='',detail=true){
  return footprint19(k.root,{x,z,w,d:depth,h,style:'works',name,skip:!detail},()=>{
  const {box,m,tube,shaft,solid,sign,r,shadow,marks}=k
  const front=z+depth*.5
  box(m.brick,x,h*.49,z,w,h,depth,0,0,0,0x9c7665)
  box(m.grey,x,.39,z,w+.25,.798,depth+.21,0,0,0,0x999595)
  box(m.plaster,x,h-.36,z,w+.22,.413,depth+.193,0,0,0,0xc4b99c)
  const eave=depth*.156
  for(let j=0;j<12;j++){
    const u=(j+.5)/12
    box(m.brick,x,h-.12+u*eave,z,w,eave*.111,depth*(1-u))
  }
  const theta=Math.atan(eave*2/depth)
  for(const s of [-1,1]){
    box(m.iron,x,h+eave*.534,z+depth*.256*s,w+.644,.116,depth*.585,s*theta,0,0,0x555e62)
    if(detail)for(let i=0;i<=Math.floor(w/.36);i++)shaft(m.iron,x-w*.5+i*.36,h+eave+.168,z,x-w*.5+i*.36,h-.012,front+(s<0?-depth-.239:.239),.024,0x5d635e)
  }
  box(m.iron,x,h+eave+.14,z,w+.873,.126,.341,0,0,0,0x515253)
  const intervals=Math.max(3,Math.floor(w/2.83)|1),step=w/intervals
  for(let i=0;i<intervals;i++){
    const u=x+(i+.5-intervals*.5)*step
    box(m.grey,u-step*.5+.1,h*.49,front+.096,.3,h-.25,.3,0,0,0,0xaea59a)
    if(i===intervals>>1){
      box(m.dark,u,1.873,front+.076,2.52,3.81,.156,0,0,0,0x181716)
      for(let j=-4;j<=4;j++)box(m.wood,u+j*.266,1.829,front+.169,.247,3.63,.102,0,0,0,0x483428)
      for(const s of [-1,1])box(m.iron,u,1.8+s*.976,front+.261,2.456,.093,.093,0,0,0,0x292422)
      if(name)sign(name,u,h-.85,front+.197,Math.min(4.13,step+.24),.75)
    }else{
      box(m.dark,u,2.437,front+.07,step*.59,2.167,.103,0,0,0,0x243037)
      box(m.plaster,u,1.349,front+.172,step*.634,.182,.239)
      if(detail)for(let j=-2;j<=2;j++){
        box(m.iron,u+j*step*.145,2.421,front+.149,.048,2.18,.079,0,0,0,0x302f28)
        box(m.iron,u,2.421+j*.527,front+.149,step*.591,.054,.074,0,0,0,0x352f28)
      }
    }
  }
  if(detail)marks(x,h*.5,front+.01,w,h*.86,0,37)
  if(abs(x)<26&&z>-42){solid(x,z,w+.14,depth+.4,h);shadow(x,front,w*1.15,3)}
  })
}
function skyline(k,count=16,z=-49){
  const {box,tube,m,r,fire}=k
  for(let i=0;i<count;i++){
    const x=(i-(count-1)*.5)*9.57,a=r(-5,5),h=r(5.2,10.7),u=z+a
    depot(k,x,u,9.41,8,h,'',false)
    if(i%4===0){
      tube(m.brick,x-3,h+1,u-3,1.026,h*2+4,1.026)
      for(let j=0;j<6;j++)tube(m.grey,x-3,h*2+2.37-j*.56,u-3,1.091,.126,1.091)
      if(i%8===0)fire(x-3,h*2+2.94,u-3,.917)
    }
  }
}

// Static shunting locomotive. The wheel flanges straddle the rail heads;
// coupling rods, piston cylinders, steam domes and timber-sided wagons are
// assembled in the same metre system as the defenders.
function marshalling(k){
  const {box,tube,put,shaft,cable,m,root,solid,shadow,sign,fire,r,wood,pick,ball,trunk,tree,grassPatch}=k
  const x=-12,z=-11,black=0x343b3c,coal=0x242729,red=0x743125
  const rim=new T.TorusGeometry(1,.087,8,38)
  const steel=new T.CylinderGeometry(1,1,1,42)
  const ring=(a,b,c,w,h,d,col=black)=>put(steel,m.iron,a,b,c,w,d,w,H,0,0,col)
  for(const axis of [x,-23.8]){
    for(let j=0;j<128;j++){
      const q=16-.596*j
      box(m.wood,axis,.036,q,2.45,.127,.239,0,r(-.008,.008),0,0x554437)
      for(const a of [-1,1])box(m.iron,axis+a*.723,.118,q,.255,.071,.207,0,0,0,0x3e3530)
    }
    for(const a of [-1,1]){
      box(m.iron,axis+a*.72,.18,-21,.079,.137,75,0,0,0,0x684c3f)
      box(m.iron,axis+a*.72,.254,-21,.137,.051,75,0,0,0,0x908b7c)
    }
  }
  function wheelset(yaw,z0,r0){
    const y=r0+.255
    tube(m.iron,x,y,z0,.152,1.779,.152,0,0,H,coal)
    for(const a of [-1,1]){
      const u=x+.725*a
      tube(m.iron,u,y,z0,r0*.93,.137,r0*.93,0,0,H,coal)
      put(rim,m.iron,u,y,z0,r0*.935,r0*.935,r0*.935,0,H,0,0x726860)
      for(let i=0;i<9;i++){
        const v=P*i/9+yaw
        box(m.iron,u+a*.113,y,z0,.079,r0*1.77,.058,v,0,0,red)
      }
      tube(m.iron,u+a*.151,y,z0,.213,.094,.213,0,0,H,red)
      tube(m.iron,u+a*.215,y,z0,.121,.068,.121,0,0,H,0x968377)
    }
  }
  for(const i of [0,1,2])wheelset(.064,z-1.87*i,.806)
  for(const nz of [z+1.927,z+3.21,z-5.427])wheelset(.21,nz,.536)
  ring(x,2.63,z,.957,0,7.765)
  for(const j of [-4,-3,-2,-1,0,1,2,3,4])ring(x,2.63,z+j*.971,.992,0,j===4?.206:.055,0x63615b)
  ring(x,2.63,z+4.035,.9,0,.118,coal)
  ring(x,2.63,z+4.125,.685,0,.107,black)
  for(let i=0;i<22;i++){
    const a=i*2*P/22
    put(ball,m.iron,x+.805*cos(a),2.63+.805*sin(a),z+4.108,.045,.045,.047,0,0,0,0x989080)
  }
  for(let i=0;i<5;i++){
    const a=i*P/5
    box(m.iron,x,2.63,z+4.209,.59,.053,.076,0,0,a,0x7b7571)
  }
  box(m.iron,x,1.646,z-1,2.786,.209,10.34,0,0,0,black)
  box(m.iron,x,1.347,z+4.13,2.83,.478,.227,0,0,0,red)
  box(m.iron,x,1.18,z+4.386,.43,.307,.622,0,0,0,black)
  for(let i=-6;i<=6;i++)shaft(m.iron,x+i*.192,1.163,z+4.06,x+i*.222,.378,z+4.823-.073*abs(i),.051,0x383632)
  for(const a of [-1,1]){
    tube(m.iron,x+a*1.078,1.406,z+4.284,.196,.33,.196,H,0,0,0x332a22)
    tube(m.iron,x+a*.928,1.162,z+2.32,.329,1.57,.329,H,0,0,black)
    tube(m.iron,x+a*.928,1.162,z+3.109,.341,.154,.341,H,0,0,0x817465)
    box(m.iron,x+a*1.034,.924,z-1.248,.123,.157,5.382,0,0,0,0x958679)
    for(let j=0;j<3;j++)tube(m.iron,x+a*1.113,.924,z-1.87*j,.14,.147,.14,0,0,H,0x8b412f)
    shaft(m.iron,x+a*1.112,1.163,z+1.625,x+a*1.112,.897,z-1.924,.126,0x736250,true)
    for(let j=0;j<9;j++)tube(m.iron,x+a*1.063,2.378,z+3.388-j*.939,.024,.815,.024,0,0,0,0x69625b)
    for(const y of [2.09,2.769])tube(m.iron,x+a*1.063,y,z-.122,.032,7.85,.032,H,0,0,0x9a8977)
    for(const b of [-1,1])box(m.iron,x+a*1.264,2.912,z-5.119+.964*b,.12,2.6,.33,0,0,0,black)
    box(m.iron,x+a*1.27,2.368,z-5.126,.212,1.314,2.172,0,0,0,0x43514d)
    box(m.iron,x+a*1.27,3.739,z-5.066,.089,.989,.063)
  }
  box(m.iron,x,2.8,z-6.188,2.579,2.305,.131,0,0,0,coal)
  for(const a of [-1,1])box(m.iron,x+.701*a,4.227,z-5.135,1.505,.16,2.965,0,0,-a*.154,black)
  for(const q of [z-.555,z-2.183]){
    tube(m.iron,x,3.511,q,.321,.704,.321,0,0,0,black)
    put(ball,m.iron,x,3.828,q,.321,.194,.321,0,0,0,black)
  }
  tube(m.iron,x,3.976,z+2.21,.25,1.21,.25,0,0,0,coal)
  for(const y of [3.784,4.51,4.598])tube(m.iron,x,y,z+2.21,.318,.088,.318,0,0,0,black)
  ring(x,3.717,z+3.96,.191,0,.29)
  tube(m.glow,x,3.717,z+4.128,.142,.047,.142,H)
  sign('平漢',x,2.026,z+4.236,.55,.225,0,'#782c19','#d6ad75')
  solid(x,z-.73,2.848,11.248,4.26,0,'metal')
  shadow(x,z-1,6.2,17)
  for(const w of [z-11.594,z-21.769,z-31.924]){
    if(w===z-11.594&&root.userData.site19){
      const body=solid(x,w,2.792,10.057,3.66,0,'timber')
      root.userData.site19.car28={x,z:w,body}
      continue
    }
    box(m.iron,x,1.209,w,2.706,.211,10.06,0,0,0,black)
    for(let j=-1;j<=1;j+=2)wheelset(.14,w+3.436*j,.478)
    for(let j=0;j<12;j++)box(m.wood,x,1.419+j*.185,w,2.61,.172,9.752,0,0,0,0x794531)
    for(const a of [-1,1]){
      for(let j=0;j<7;j++)box(m.iron,x+1.322*a,2.385,w-4.74+j*1.58,.097,2.294,.12,0,0,0,0x343231)
      for(const b of [-1,1])shaft(m.iron,x+1.403*a,1.334,w+4.679*b,x+1.403*a,3.441,w+1.54*b,.098,black,true)
    }
    box(m.iron,x,3.638,w,2.841,.126,10,0,0,0,black)
    if(w>-38)solid(x,w,2.792,10.057,3.66,0,'timber')
  }
  // Platform covered walkway and trusses along the loading road.
  for(let i=0;i<7;i++){
    const t=9.91-i*6.266
    for(const a of [-1,1]){
      const u=12.33+a*1.675
      box(m.iron,u,2.209,t,.194,4.49,.188,0,0,0,0x34403c)
      box(m.grey,u,.268,t,.375,.56,.376)
      solid(u,t,.367,.357,4.56,0,'metal')
      shaft(m.iron,u,3.08,t,u+a*1.48,4.29,t,.088,0x4a3f32,true)
      shaft(m.iron,u,3.49,t,u-a*.988,4.203,t,.097,0x393c38,true)
      box(m.iron,12.48+a*1.622,4.676,t,3.42,.113,.117,0,0,-a*.207,0x4b514e)
    }
    box(m.iron,12.48,4.281,t,6.911,.116,.114)
    tube(m.glow,12.48,3.992,t,.089,.346,.089)
  }
  for(const a of [-1,1])box(m.iron,12.48+a*1.622,4.739,-8.994,3.421,.081,40.264,0,0,-a*.207,0x596765)
  for(let i=0;i<126;i++)for(const a of [-1,1])box(m.iron,12.48+a*1.622,4.819,10.91-i*.32,3.473,.062,.045,0,0,-a*.207,0x504e49)
  sign('漢口貨場',12.48,3.875,10.042,2.447,.635,0,'#132d31','#d8cbb6')
  depot(k,1.54,-38,16.2,8.15,5.942,'漢口轉運棧')
  depot(k,22.3,-38,17.264,10,6.661,'修配所')
  for(let i=0;i<4;i++)depot(k,25.4,8-i*11.186,10,9.2,r(5.74,8.16))
  skyline(k,14)
  for(let j=0;j<9;j++)trunk(10.79+(j%3)*1.206,-8.541-Math.floor(j/3)*.942,1+j%3)
  posts(k,5.78,1.16,-21.6,3,5.75)
  for(let i=0;i<13;i++)tree(-36.781,r(-34,13),r(5,9),false,'poplar')
  for(let i=0;i<12;i++)grassPatch(-10.13,r(-20,5),.71,2.46,.479,39)
  fire(19.22,.3,-23,1.18);fire(-9.82,.317,-35,1.335)
  // The depot's factory clock has two independent hands and enamel marks.
  const dial=new T.CylinderGeometry(1,1,1,60)
  const cx=1.54,cy=6.518,cz=-33.72
  put(dial,m.dark,cx,cy,cz,1.097,.33,1.097,H,0,0,0x212127)
  put(dial,m.plaster,cx,cy,cz+.199,.96,.094,.96,H)
  for(let j=0;j<60;j++){
    const a=j*P/30
    box(m.dark,cx+.864*sin(a),cy+.864*cos(a),cz+.259,j%5?.024:.061,j%5?.043:.184,.027,0,0,-a,0x2e2519)
  }
  shaft(m.dark,cx,cy,cz+.28,cx+.53,cy+.32,cz+.28,.056,0x2e2519,true)
  shaft(m.dark,cx,cy,cz+.305,cx-.395,cy-.693,cz+.304,.038,0x2e2519,true)
  perimeter28(k)
}

// A shallow river steamer with a tapered sheer line. Superstructure and
// cables ride a common group. Only the free-running transport moves upstream.
function steamer(k,x,z,s,direction,moving){
  const {root,m,updates,clock,r}=k
  const hull=new T.Group(),b=batches(hull),{tube,put,box}=b
  const half=[],verts=[],idx=[],colors=[],strip=[[-.75,.46],[-.33,.9],[.34,.989],[.59,1],[.715,.996],[1.213,1],[1.288,1],[1.442,.994]]
  const col=[0x46221d,0x72382c,0x934235,0x25292c,0x212627,0xb9987c,0x272927,0x805133]
  for(let i=0;i<67;i++){
    const u=i/33-1
    half.push([u*12.35,2.542*(1-.94*Math.pow(abs(u),4.142))])
  }
  for(const a of [-1,1]){
    for(let i=1;i<half.length;i++)for(let j=1;j<strip.length;j++){
      const n=verts.length/3
      for(const [l,v] of [[i-1,j-1],[i,j-1],[i,j],[i-1,j]]){
        const [x0,w]=half[l],[h,q]=strip[v]
        verts.push(x0,h+.44*(x0/12.35)**6,a*w*q)
        const c=new T.Color(col[j-1]).multiplyScalar(r(.885,1.11))
        colors.push(c.r,c.g,c.b)
      }
      idx.push(n,n+1,n+2,n,n+2,n+3)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx)
  g.computeVertexNormals()
  const skin=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.814,metalness:.18}))
  skin.castShadow=skin.receiveShadow=true;hull.add(skin)
  const wire=(a,b,d=.021,col=0x362f28)=>{
    const delta=new V(...a).sub(new V(...b)),length=delta.length(),angles=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),delta.normalize()))
    tube(m.iron,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,d,length,d,angles.x,angles.y,angles.z,col)
  }
  for(const [x0,w] of half)box(m.wood,x0,1.317+.44*(x0/12.35)**6,0,.421,.117,w*1.991,0,0,0,0x8a6347)
  for(const a of [-1,1]){
    let prev
    for(let i=1;i<66;i+=3){
      const [xx,w]=half[i],y=1.57+.44*(xx/12.35)**6,q=[xx,y+.544,w*a*.98]
      tube(m.iron,xx,y+.164,w*a*.98,.033,.791,.033)
      if(prev)wire(prev,q,.017)
      prev=q
    }
    for(let j=0;j<2;j++){
      const cabin=j?3.03:0,span=j?4.32:13.2,Y=1.416+j*2.128,W=j?2.819:3.724
      if(a===1){
        box(m.plaster,cabin,Y+.952,0,span,1.984,W,0,0,0,0xe6d7b8)
        box(m.wood,cabin,Y+1.989,0,span+.813,.146,W+.867,0,0,0,0x58452d)
      }
      for(let t=0;t<(j?4:11);t++){
        const xx=cabin-span*.427+t*(j?1.227:1.126)
        box(m.dark,xx,Y+1.205,W*.507*a,.816,.864,.081,0,0,0,j&&t===1?0xb28957:0x263239)
        box(m.wood,xx,Y+.767,W*.527*a,.92,.063,.127)
        box(m.wood,xx,Y+1.205,W*.529*a,.059,.863,.071)
      }
    }
    for(const X of [-5.95,5.95])tube(m.iron,X,2.443,a*2.147,.06,2.036,.06)
    const mx=8.81*a
    tube(m.wood,mx,4.98,0,.07,7.358,.07)
    wire([mx,8.5,0],[mx*1.286,1.83,0]);wire([mx,8.43,0],[mx*.514,3.47,a*2])
    put(k.ball,m.glow,mx,8.657,0,.105,.118,.105)
  }
  tube(m.iron,-1.728,5.193,0,.622,3.705,.622,0,0,.061,0x363839)
  for(let j=0;j<3;j++)tube(m.dark,-1.79,6.131+j*.171,0,.63,.155,.63,0,0,.061,j===1?0xede4c8:0x913628)
  box(m.iron,-1.763,4.848,0,1.442,.161,1.466)
  b.finish();hull.scale.setScalar(s);root.add(hull)
  hull.name='漢口 · 上水汽輪'
  updates.push(t=>{
    hull.position.set(moving?x+33*sin(t*.018):x,k.waterY+.043*cos(t*1.43+x),z)
    hull.rotation.set(.013*sin(t*.781+x),direction,.007*cos(t*1.27+z))
  })
}

function quayside(k){
  const {m,box,shaft,tube,put,cable,solid,shadow,sign,r,pick,grassPatch,trunk,wood,ball,fire,tree}=k
  // The centre of the platform stays free. Loading tackle and hoists
  // flank the dispatch lanes and visually frame the river.
  steamer(k,1,-39.37,1.246,-.012,false)
  steamer(k,6,-68,.987,P,true)
  steamer(k,-29.04,-5.1,1.1,H,false)
  for(const [x,z] of [[-27,-53],[26,-51],[34,-33],[-36,8],[54,-15],[31,-8]])distantJunk(k,x,z,r(6,11),k.waterY)
  skyline(k,14,27.3)
  const quay=-32.31
  for(let i=0;i<90;i++)box(m.wood,0,.011,quay+i*.22,39,.071,.206,0,0,0,pick([0x8a7157,0x785942,0x806452,0x786054]))
  for(const x of [-16,-11,-7,-3,3,7,11,16]){
    tube(m.wood,x,-.274,quay,.206,1.82,.204,0,0,0,0x493c32)
    for(let j=0;j<3;j++)tube(m.iron,x,.319+j*.094,quay,.214,.064,.214,0,0,0,0x47392a)
    if(abs(x)===11)cable(x,.547,quay,x+1,1.82,-37,.46,.056,m.jute,0xa9794c)
  }
  for(const side of [-1,1]){
    const x=12*side
    for(let i=0;i<10;i++){
      const z=11-i*4.22
      tube(m.wood,19.899*side,.27,z,.24,2.97,.24)
      if(i)cable(19.899*side,1.27,z,19.899*side,1.27,z+4.22,.33,.034,m.jute,0xad976b)
      grassPatch(18.753*side,z,2.164,4,.831,113,'reeds')
    }
    const z=-20.5
    // Riveted lattice crane with pivot, twin braces and drums.
    const axis=x+side*.23
    tube(m.grey,axis,.206,z,1.467,.557,1.467)
    tube(m.iron,axis,.546,z,1.235,.192,1.235,0,0,0,0x30322d)
    for(let j=0;j<24;j++){
      const a=j*P/12
      tube(m.iron,axis+1.14*cos(a),.663,z+1.14*sin(a),.051,.093,.051)
    }
    solid(axis,z,3,3,6.76,0,'metal')
    shadow(axis,z,6.37,5.147)
    for(const a of [-1,1]){
      for(const b of [-1,1])shaft(m.iron,axis+a*.919,.6,z+b*.96,axis+a*.54,6.672,z+b*.56,.128,0x686451,true)
      for(let j=0;j<5;j++){
        const h=.83+1.126*j,u=.902-j*.068,v=u-.067
        shaft(m.iron,axis+a*u,h,z+u,axis-a*v,h+1.126,z+v,.062,0x545544,true)
        shaft(m.iron,axis+a*u,h,z+a*u,axis+a*v,h+1.126,z-a*v,.067,0x5c5849,true)
      }
      shaft(m.iron,axis+a*.59,6.627,z,axis+a*.317,11.83,z-9,.14,0x5f5b4b,true)
      shaft(m.iron,axis+a*.63,5.331,z,axis+a*.317,11.81,z-9,.102,0x554a33,true)
      shaft(m.iron,axis+a*.57,6.619,z,axis+a*.38,10.989,z+1.166,.088,0x524c37,true)
      cable(axis+a*.31,10.964,z+1.195,axis+a*.31,11.966,z-9,.121,.038)
    }
    for(let j=0;j<10;j++){
      const u=j/10,v=u+.1,a=j%2===0?1:-1
      shaft(m.iron,axis+a*(.59-.273*u),6.63+5.2*u,z-9*u,axis-a*(.59-.273*v),6.63+5.2*v,z-9*v,.053,0x695f4a,true)
    }
    box(m.iron,axis,6.533,z,2.121,.205,2.184)
    tube(m.iron,axis,7.161,z+.473,.47,1.626,.47,0,0,H,0x514333)
    for(let j=0;j<2;j++)tube(m.iron,axis+.183*(j?1:-1),8.719,z-9,.027,6.149,.027)
    box(m.rust,axis,5.7,z-9,.536,.727,.211)
    for(const a of [-1,1])shaft(m.dark,axis,5.37,z-9,axis+a*.698,4.36,z-9,.032,0x201e1c)
    box(m.wood,axis,3.89,z-9,1.648,1,1.214,0,0,0,0x947344)
    for(const a of [-1,1])box(m.iron,axis+a*.635,3.89,z-9,.081,1.043,1.27,0,0,0,0x3a3029)
    for(let i=0;i<6;i++)trunk(x+1.18*(i%3-1),-4.41-(i%2)*4.62,1+i%3)
    for(let i=0;i<3;i++){
      const X=x+side*r(-.6,.7),Z=r(-3,5)
      tube(m.wood,X,.526,Z,.321,1.079,.321,0,0,0,0x70523b)
      for(const y of [.122,.88])tube(m.iron,X,y,Z,.336,.078,.336,0,0,0,0x262824)
      solid(X,Z,.672,.672,1.06,0,'timber')
    }
  }
  const z=-10.99
  for(const x of [2.649,6.203]){
    box(m.wood,x,2.003,z,.127,4.03,.125)
    solid(x,z,.142,.139,4.13,0,'timber')
  }
  sign('漢口上水棧',4.426,3.615,z,4.112,.817,0,'#213433','#e7d7b1')
  cable(6.2,3.773,z,12,6.295,-20.5,.99,.019)
  // The western lead goes to the masthead, above the travelling hoist.
  cable(2.66,3.773,z,-11.853,10.964,-19.334,.676,.019)
  fire(17.8,.288,-7,.921)
  fire(-29,1.467,-21.4,.783)
  for(let i=0;i<16;i++)tree(r(-21,21),r(15.76,18.235),r(5,9),false,'willow')
}

function roadway(k){
  const {m,box,put,chip,grassPatch,fence,pot,solid,shadow,tree,r,fire,trunk,scatter,drape,sign,wood}=k
  // Several metres of low wall are entirely missing, with brick-sized
  // collision where the standing courses survive.
  k.blastWall(-4.098,-18.91,3.724,2.127)
  k.blastWall(12.04,-4.6,3.721,1.676,H)
  k.blastWall(-12.024,3.37,3.474,1.927)
  scatter(-4.014,-18.319,3.742,1.87,104)
  scatter(-11.587,2.728,3.142,1.764,113)
  for(const s of [-1,1]){
    const x=s*12
    farm(k,x,-25.22,4.331,6.79,1.106,s<0)
    if(s<0)fire(x+.345,3.217,-23.47,1.015)
    farm(k,s*24,-7.118,9.14,9,1.71,false)
    farm(k,s*25,9.7,8.302,9.735,1.114,false)
    for(let i=0;i<5;i++)farm(k,s*(4.51+9.11*i),-39.8+r(-1,1),r(7.1,8.4),r(5.3,8.15),r(.889,1.41),i%3===2)
    for(let i=0;i<12;i++){
      const u=s*r(22,33),v=r(-37,5)
      tree(u,v,r(4.7,8.9),false,i%4?'poplar':'willow')
    }
    for(let i=0;i<12;i++)tree(s*r(1,39),r(-50,-43),r(5.97,9.73),false,'willow')
    for(const [xx,z,d,h] of [[17.71,-2.05,10,.862],[3.974,-23.21,8.114,.893],[13.88,-11.36,6.5,1.228]]){
      for(let i=0;i<7;i++)grassPatch(s*(xx-.839+i*.246),z,.56,d,h,119,'green')
    }
    const wx=s*11.991
    trunk(wx,6.391,1);trunk(wx+1.212*s,6.413,2)
    for(let j=0;j<4;j++)pot(wx+r(-.346,.43),5.722-j*.62,r(.82,1.17))
    solid(wx,4.802,1.26,2.559,.602)
    tree(wx,-11.7,8.461,true,'willow')
    solid(wx,-11.7,.416,.473,5)
    fence(x,-19.656,3.066,.971,0,true)
    for(let i=0;i<6;i++)grassPatch(s*r(2.34,5.747),r(-9,10),1.812,.993,.416,33)
  }
  for(let i=0;i<4;i++){
    const x=4.13,z=4.98-i*2
    box(m.wood,x,.687,z,.155,1.436,.157)
    solid(x,z,.178,.184,1.47,0,'timber')
    if(i)k.cable(x,1.217,z,x,1.217,z+2,.138,.034,m.jute,0x926f42)
  }
  posts(k,-4.785,-2,-32,4)
  for(const [x,z] of [[-12,1.083],[4.18,-13.6],[-3.556,-11.249]]){
    tree(x,z,r(6.21,8.72),true,'broken')
    solid(x,z,.367,.413,3.5,0,'timber')
    grassPatch(x,z,2.1,2,.53,115)
  }
  const x=3.686,z=-11.57
  box(m.wood,x,1.435,z,.126,2.975,.121)
  solid(x,z,.136,.138,2.99,0,'timber')
  sign('鄂東公路',x,2.52,z+.114,1.781,.44,0,'#473122')
  sign('西往漢口',x-.267,1.964,z+.124,1.651,.387,0,'#393a2b')
  for(let j=0;j<6;j++)trunk(-12.184+1.253*(j%2),-6.637+.924*Math.floor(j/2),1+j%2)
  drape(-12.621,2.86,-21.408,1.217,1.34,.036,0x715536,true)
  fire(13.281,.2,-5.023,1.21);fire(-11.462,.216,-17.6,.771);fire(27.5,2.273,-36,1.91)
  // A loaded stretcher stand at the rear and a covered relief area.
  for(const s of [-1,1]){
    box(m.wood,11.775+.34*s,.548,.622,.068,.08,2.684)
    for(const a of [-1,1])box(m.wood,11.775+.35*s,.236,.622+a*.888,.061,.611,.063,0,0,s*.173)
  }
  box(m.jute,11.775,.563,.622,.676,.076,1.913)
  k.put(k.ball,m.bunting,11.775,.713,-.047,.312,.138,.171,0,0,0,0x8e7f58)
  solid(11.775,.622,.94,2.569,.546,0,'timber')
  shadow(11.775,.622,2.103,3.705)
  for(let i=0;i<17;i++){
    const x=r(-29,29)
    tree(x,r(15,19),r(4.18,8.1),false,'poplar')
  }
}

function stronghold(k){
  const {m,root,box,tube,shaft,put,solid,shadow,fire,chip,tree,grassPatch,r,pick,sack,sign,marks,scatter,cable}=k
  // Low ridges outside the garrison, broken rock faces and firing slots.
  const hill=new T.DodecahedronGeometry(1,2)
  for(const s of [-1,1]){
    for(let i=0;i<73;i++){
      const x=s*r(34,69),z=r(-42,22),w=r(4.43,12.47),h=r(2.013,9.28)
      put(hill,m.rubble,x,-2.3,z,w,h*1.37,w*.986,.19,r(0,P),r(-.11,.11),pick([0x837969,0xa09272,0x928570]))
      tree(x,z,h*1.03,false,'poplar',h*.67-1)
    }
    for(let i=0;i<22;i++){
      const x=s*r(18.04,19.11),z=r(-9,11.23)
      grassPatch(x,z,3.74,2.28,.976,113,'reeds')
    }
    for(const [z,h] of [[-25.31,3.06],[1.29,2.12]]){
      const x=12*s
      footprint19(root,{x,z,w:4.374,d:4.65,h:Math.max(2.45,h),style:'bunker',name:h>3?'':s>0?'救護所':'江防聯絡所',newRoof:true},()=>{
      // Recessed roof plate, slanted nose, dark slot and exposed metal bars.
      box(m.wall,x,h*.271,z,4.25,h*.59,4.46,0,0,0,0x746957)
      box(m.iron,x,h*.648,z,4.124,.565,4.252,0,0,0,0x191c18)
      for(const a of [-1,1]){
        box(m.wall,x+1.61*a,h*.607,z,.94,1.262,4.438,0,0,0,0x948c74)
        box(m.wall,x,h*.62,z+.936*a,4.22,1.019,.832,0,0,0,0x7b7460)
        tube(m.iron,x+a*.626,h*.624,z+2.178,.048,.831,.048)
      }
      box(m.wall,x,h*.897,z,4.37,h*.278,4.65,0,0,0,0x817259)
      marks(x,h*.311,z+2.232,3.971,h*.43,0,21)
      solid(x,z,4.374,4.65,h*1.034)
      shadow(x,z,7.26,7.4)
      for(let j=0;j<25;j++)put(chip,m.rubble,x+r(-1.807,1.819),h*1.038,z+r(-1.716,1.712),r(.148,.433),r(.05,.28),r(.132,.397),r(0,.2),r(0,6),r(-.21,.17),0x776750)
      for(const i of [-1,1])grassPatch(x+1.94*i,z,1.538,5.594,.471,86)
      if(h>3){
        tube(m.iron,x,h*.619,z+2.65,.106,1.36,.097,H)
        tube(m.iron,x,h*.619,z+3.308,.123,.168,.123,H)
        sack(x,-20.308,4,2)
      }else sign(s>0?'救護所':'江防聯絡所',x,1.914,z+2.361,2.014,.444)
      })
      scatter(x,z+2.395,4.77,.994,32)
    }
    // Shielded field piece behind the infantry line.
    const x=12*s,z=-10.87
    tube(m.wall,x,.233,z,1.959,.52,1.959,0,0,0,0x676455)
    tube(m.iron,x,.647,z,1.184,.35,1.184,0,0,0,0x404632)
    for(let j=0;j<22;j++){
      const a=j*2*P/22
      tube(m.iron,x+.99*cos(a),.853,z+.99*sin(a),.058,.113,.058)
    }
    const yaw=s*.474+.1,cc=cos(yaw),ss=sin(yaw),khaki=0x536052
    const q=(u,y,v)=>[x+u*cc+v*ss,y,z-u*ss+v*cc]
    const axle=(a,b,R,col=khaki,material=m.iron)=>shaft(material,...q(...a),...q(...b),R,col)
    // Open bore with a crowned edge, telescoped sleeve and trunnions.
    const h=u=>1.648+u*.303
    const bore=(a,b,R,col=khaki,u=0,off=0)=>axle([u,h(a)+off,-a],[u,h(b)+off,-b],R,col)
    bore(-.78,1.628,.202,0x536453)
    bore(1.5,2.66,.157,0x4e584f)
    bore(2.51,5.67,.123,0x3e4640)
    for(const u of [-.419,.46,1.424,1.674,2.48,4.994,5.558])bore(u,u+.083,u<1.65?.232:u<2.52?.179:.152,0x393f3a)
    bore(5.668,5.688,.149,0x716d5b)
    bore(5.681,5.693,.089,0x121513)
    bore(-.386,1.866,.091,0x5f6354,0,.298)
    bore(-.839,.982,.176,0x526156,0,-.316)
    // A pair of sighting apertures and chamfered, riveted shield plates.
    for(const a of [-1,1]){
      box(m.iron,...q(.526*a,1.213,.163),.156,1.194,1.476,0,yaw,0,khaki)
      axle([.55*a,1.588,0],[.728*a,1.588,0],.242)
      axle([.726*a,1.588,0],[.787*a,1.588,0],.184,0x333f37)
      bore(-.11,1.172,.108,0x434d44,.319*a)
      const points=[[.244,.864],[1.309,.864],[1.309,1.737],[.873,2.164],[.597,2.164],[.597,1.883],[.348,1.883],[.348,2.166],[.244,2.166]]
      const shape=new T.Shape(points.map(([w,y])=>new T.Vector2(w*a,y)))
      const plate=new T.ExtrudeGeometry(shape,{depth:.052,bevelThickness:.012,bevelSize:.011,bevelSegments:2})
      const model=new T.Mesh(plate,m.iron.clone())
      model.material.color.setHex(0x6e795d)
      model.position.set(...q(0,0,-.918));model.rotation.y=yaw
      model.castShadow=model.receiveShadow=true;root.add(model)
      for(let j=0;j<points.length;j++){
        const [xx,y]=points[j],[xx1,y1]=points[(j+1)%points.length]
        axle([xx*a,y,-.851],[xx1*a,y1,-.851],.026,0x798272)
      }
      for(let j=0;j<5;j++)for(const t of [1.02,1.683])put(k.ball,m.iron,...q((.326+j*.208)*a,t,-.831),.024,.024,.024,0,0,0,0x756c5f)
      axle([1.148*a,1.618,-.878],[.526*a,1.056,.534],.032)
      // Elevation crank, line-level housing and operator seat.
      const dx=.83*a
      put(k.wheel,m.iron,...q(dx,1.545,.53),.259,.259,.259,0,yaw,0,0x696a56)
      for(let j=0;j<4;j++){
        const b=j*P/4
        axle([dx+.244*sin(b),1.545+.244*cos(b),.53],[dx-.244*sin(b),1.545-.244*cos(b),.53],.017)
      }
      axle([dx,1.545,.122],[dx,1.545,.604],.059)
      axle([dx+.192*a,1.688,.57],[dx+.192*a,1.688,.785],.024,0x916343,m.wood)
      tube(m.iron,...q(.829*a,.862,.931),.045,.729,.045,0,0,0,khaki)
      tube(m.wood,...q(.829*a,1.237,.931),.205,.043,.205,0,0,0,0x825e3f)
    }
    box(m.iron,...q(0,h(-.71),.711),.566,.461,.532,.293,yaw,0,khaki)
    axle([-.21,1.47,.972],[.29,1.47,.972],.063,0x967644)
    // Open semicircle of earth-stained sandbags. The rear approach to
    // the gun remains entirely inside its existing contact envelope.
    for(let j=-3;j<=3;j++){
      const a=j*.376,u=1.661*sin(a),v=-1.661*cos(a)
      for(let l=0;l<4;l++)k.props.sack(x+u,.524+l*.19,z+v,.702,.224,r(-.05,.05),a+r(-.083,.083),r(-.05,.05),pick(tint))
    }
    for(let j=0;j<11;j++){
      const a=r(-1.27,1.27),u=r(.31,1.47)
      tube(m.gold,x+u*sin(a),.535,z+u*cos(a),.046,.426,.046,H,r(-P,P))
    }
    solid(x,z,3.958,3.952,2.422,0,'metal')
    shadow(x,z,5.68,5.68)
    for(let i=0;i<5;i++){
      const q=r(-26,-4)
      grassPatch(s*r(3.124,4.684),q,1.777,3.51,.511,97,'green')
    }
  }
  k.blastWall(-4.268,-21.713,3.628,1.274)
  k.blastWall(4.175,-17.724,3.967,1.77)
  posts(k,4.74,-2.48,-29.863,4,5.831)
  for(let j=-8;j<=8;j++){
    const x=j*2.28,z=-32.41
    shaft(m.wood,x-.474,.016,z,x+.612,1.135,z-.221,.061,0x60492f)
    shaft(m.wood,x+.474,.012,z,x-.612,1.123,z-.221,.063,0x60492f)
    if(j>-8)for(const y of [.384,.769])cable(x-2.28,y,z-.126,x,y,z-.126,.119,.016)
  }
  for(let j=0;j<17;j++)tree(r(-21,21),r(16.193,19.842),r(5.738,11.092),false,'poplar')
  // The far shore is a single continuous ridge, with a lower saddle at
  // the river bend and two high shoulders either side. The visible tree
  // line follows the exact same section as the crest vertices.
  function opposite(x){return 2.264+1.546*sin(.14*x-.334)+.414*cos(.551*x)+.547*sin(.336*x)+7.515*abs(sin(.035*x-.128))**2}
  const rim=new T.PlaneGeometry(153,24,181,22).rotateX(-H).translate(0,0,-61.52)
  const v=rim.attributes.position,colors=[],color=new T.Color()
  for(let j=0;j<v.count;j++){
    const x=v.getX(j),z=v.getZ(j),u=T.MathUtils.smoothstep(-z,49.64,60.883)
    const y=-1.437+opposite(x)*u+r(-.318,.31)
    v.setY(j,y)
    color.setHex(pick([0x493f35,0x5f6747,0x4d532d,0x37412d,0x6e6952]))
    colors.push(color.r,color.g,color.b)
  }
  rim.setAttribute('color',new T.Float32BufferAttribute(colors,3));rim.computeVertexNormals()
  const ridge=new T.Mesh(rim,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  ridge.name='田家鎮 · 江南陡岸';root.add(ridge)
  for(let j=0;j<42;j++){
    const xx=r(-52,52)
    tree(xx,r(-62,-60),r(2.15,5.47),false,'poplar',opposite(xx)-1.61)
  }
  for(const xx of [-1.68,1.644]){
    for(let j=0;j<9;j++)k.grassPatch(xx+r(-.256,.325),r(-18.743,4.1),1.014,1.772,r(.172,.466),47)
  }
  for(const s of [-1,1]){
    const u=s*3.76
    sack(u,-2.413,4,4)
    sack(u+s*1.49,-.718,3,3,true)
    for(let j=-2;j<=2;j++)box(m.wood,u+.812*j,.428,-2.076,.108,1.062,.107,0,0,r(-.117,.119),0x5a4537)
    k.trunk(u,-.916,1)
    scatter(u,-3.188,4.41,.964,87)
    grassPatch(u,-3.326,4.72,1.567,.328,173)
    for(let j=0;j<7;j++)grassPatch(18.611*s,-11.2-j*2.7,1.58,3.73,.833,103,'reeds')
    tree(s*12.934,-5.69,r(6.49,7.21),true,'broken')
    solid(s*12.934,-5.69,.347,.346,4.3,0,'timber')
    k.trunk(s*11.425,-6.739,2)
    k.trunk(s*12.674,-6.735,1)
    for(let j=0;j<3;j++)distantJunk(k,s*(14.25+j*8),-41-j*2.6,r(5.7,8.1),k.waterY)
  }
  fire(4.273,.145,-20.137,1.617)
  fire(-11.483,.319,-19.064,.943)
  fire(-21.46,.267,-26.147,1.04)
}
