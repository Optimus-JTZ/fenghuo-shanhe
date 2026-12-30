import * as T from '../vendor/three.module.js'
import {palette,batches,texture,rng,gradient} from './materials.js'
import {details,scans} from './props.js'
import {nenBridge} from './nen16.js'
import {crossing} from './crossing16.js'
import {northGate} from './northGate16.js'
import {ground16,weather16,grove16} from './land16.js'

const V=T.Vector3,P=Math.PI,H=P/2
const tint=[0xcfb790,0xe2d1a7,0xb7aa8e,0xb29b82,0x998866]
import {sites22,names22} from './geography22.js'
import {terrain22} from './ground22.js'
import {streetLife22} from './scenes22.js'
const names={...names22,jiangqiao:'嫩江 · 木橋北岸',taierzhuang:'臺兒莊 · 城垣下',dujiang:'大江 · 南岸灘頭'}
// All collision coordinates are in the location's own metre space. The
// direction of travel is camera -Z. The tracks only carry the foot of the
// player a few centimetres above the bed, like the worn stone thresholds.
export function buildTheatre16(root,id,block){
  if(!names[id])throw Error('Unknown theatre '+id)
  root.name=names[id]
  const random=rng(sites22[id]?.[1]??{jiangqiao:19311104,taierzhuang:19380324,dujiang:19490421}[id])
  const r=(a=0,b=1)=>a+(b-a)*random(),pick=arr=>arr[Math.floor(r()*arr.length)]
  const m=palette(),batch=batches(root),{box,tube,put,flat}=batch,props=details(root,m,put)
  const chip=new T.DodecahedronGeometry(1),ball=new T.SphereGeometry(1,12,7),wheel=new T.TorusGeometry(1,.074,7,36)
  const halfBarrel=new T.CylinderGeometry(1,1,1,9,1,true,-H,P)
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
  if(sites22[id])terrain22(k)
  else ground16(k)
  const grove=grove16(k)
  Object.assign(k,grove)
  if(id==='jiangqiao')nenBridge(k)
  if(id==='dujiang')crossing(k)
  if(id==='taierzhuang')northGate(k)
  if(sites22[id])streetLife22(k)
  if(id!=='handover22'&&id!=='infirmary24')supply()
  grove.finishTrees()
  if(id!=='handover22')weather16(k,fires)
  batch.finish()
  const home=new V(0,1.62,10)
  props.update(home,'steady')
  return (t,cam=home,event)=>{
    clock.value=t;night.value=event?.night?1:0
    props.update(cam,'steady')
    for(const update of updates)update(t,cam,event)
  }
}
