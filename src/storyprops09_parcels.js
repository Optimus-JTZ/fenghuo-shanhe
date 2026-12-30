import * as T from '../vendor/three.module.js'
import {rng,texture,batches} from './materials.js'
import {details} from './props.js'
const {PI,sin,cos,abs}=Math,H=PI/2
const smooth=T.MathUtils.smoothstep

// Hand-compressed folds, creases and twine indentations around a folded load.
function wrapped(w,h,d){
  const g=new T.BoxGeometry(w,h,d,38,20,26),p=g.attributes.position
  const half=new T.Vector3(w*.5,h*.5,d*.5)
  const q=new T.Vector3(),n=new T.Vector3(),a=new T.Vector3()
  const corner=Math.min(.036,h*.28)
  half.addScalar(-corner);a.copy(half).negate()
  const dip=(x,s)=>Math.exp(-x*x/(s*s))
  for(let i=0;i<p.count;i++){
    q.fromBufferAttribute(p,i)
    const {x,y,z}=q
    n.copy(q);q.clamp(a,half);n.sub(q).normalize()
    const e=dip(abs(x)-w*.29,.018)+dip(z,.021)
    const crinkle=.0015*sin(75*x+53*y+sin(46*z))+.0022*cos(61*y-12*z+sin(44*x))
    const cornerFold=.009*abs(n.x)*sin(65*(abs(y)-abs(z)*.62))
    const belly=.0047*cos(PI*x/w)*cos(PI*z/d)
    q.addScaledVector(n,corner+crinkle+belly-.009*e+cornerFold)
    p.setXYZ(i,q.x,q.y,q.z)
  }
  p.needsUpdate=true;g.computeVertexNormals()
  return g
}
function stamp(label,tone=0x77351e,large=false){
  const map=texture(700,224,(c,w,h)=>{
    const r=rng(847);c.fillStyle=large?'#173127':'#ebdbb2';c.fillRect(0,0,w,h)
    c.fillStyle=c.strokeStyle=large?'#e9e0ba':'#5e3020'
    c.lineWidth=4;c.strokeRect(9,9,w-18,h-18);c.lineWidth=2;c.strokeRect(17,17,w-34,h-34)
    c.textAlign='center';c.textBaseline='middle';c.font='bold '+(large?141:122)+'px FangSong,KaiTi,serif'
    c.fillText(label,350,118,630)
    for(let j=0;j<6134;j++){
      c.fillStyle=j%3?'#e5d6a839':'#372c141e'
      c.fillRect(r()*w,r()*h,r()*6,r()*3)
    }
    if(!large){
      c.save();c.translate(w-86,h-55);c.rotate(.135)
      c.strokeStyle=c.fillStyle='#b12c16a9';c.lineWidth=4;c.strokeRect(-43,-36,86,72)
      c.font='bold 52px KaiTi,serif';c.fillText('滬',0,0);c.restore()
    }
  },false)
  return new T.MeshStandardMaterial({map,roughness:.88,color:0xffffff,emissive:large?0x5f4d35:tone,emissiveMap:map,emissiveIntensity:large?.41:.14})
}

export function parcels09(root,kit){
  const {sub,wood,material,iron,cloth,jute,shade}=kit
  const cord=new T.MeshStandardMaterial({color:0xb49761,roughness:1})
  const rope=(g,pts,r=.0045,closed=false)=>{
    const spline=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed,'catmullrom',.26)
    const tube=new T.TubeGeometry(spline,pts.length*6,r,8,closed)
    g.put(tube,cord,0,0,0,1,1,1)
  }
  function bind(g,w,h,d,y=0){
    const x=w*.5,z=d*.5
    for(const side of [-1,1]){
      const q=w*.29*side
      rope(g,[[q,y-.002,-z+.023],[q,y+.021,-z],[q,y+h-.02,-z],[q,y+h,-z+.022],
        [q,y+h,0],[q,y+h,z-.022],[q,y+h-.02,z],[q,y+.02,z],[q,y,z-.025],[q,y,0]],.005,true)
      rope(g,[[q,y+h,0],[q+.027,y+h+.019,-.015],[q+.023,y+h+.007,-.035],[q,y+h,0],[q+.007,y+h+.009,.013],[q+.039,y+h+.005,.062]])
      g.tube(cord,q,y+h+.008,0,.012,.017,.012,H,0,0)
    }
    rope(g,[[-x+.02,y-.001,0],[-x,y+.02,0],[-x,y+h-.02,0],[-x+.021,y+h,0],[0,y+h+.003,0],[x-.021,y+h,0],[x,y+h-.02,0],[x,y+.02,0],[x-.03,y,0],[0,y,0]],.0045,true)
  }
  function packageModel(label,flag=false){
    const part=new T.Group(),g=batches(part)
    const w=.565,h=.158,d=.319
    g.put(wrapped(w,h,d),cloth,0,h*.5,0,1,1,1,0,0,0,flag?0xbc9c62:0xded4ae)
    if(flag){
      // The flag has not been unfurled. Only the folded hem shows at the seam.
      const seam=wrapped(w*.96,.037,d*1.018)
      for(let i=0;i<3;i++)g.put(seam,cloth,.017,.071+.016*i,.006,1,1,1,.013*i,-.01*i,0,i===2?0x152c62:0xa02212)
      for(let i=0;i<3;i++)g.tube(material,.294,.083+.013*i,.005,.0027,.236,.0027,H,0,0,0xffde85)
    }else{
      for(let j=0;j<2;j++)g.box(material,0,.077,.162,j?.038:.104,j?.108:.037,.004,0,0,0,0x9a261b)
    }
    g.flat(label,0,.166,.075,.255,.078,-H,0,.052)
    bind(g,w,h,d)
    g.finish()
    return part
  }
  const east=sub(root,19.27,.825,10.07,'东侧 · 市民送到的物资')
  east.rotation.y=-H
  const g=batches(east)
  const station=stamp('處 收 接',0,true)
  g.box(wood,0,-.042,0,1.92,.084,.503,0,0,0,0x896b4a)
  for(const x of [-.82,.82]){
    g.box(wood,x,-.448,-.079,.069,.778,.081)
    g.box(iron,x,-.203,.061,.032,.439,.027,.76)
    g.box(iron,x,-.089,-.018,.071,.023,.486)
    for(const z of [-.191,.193])g.tube(iron,x,.0015,z,.0085,.003,.0085)
  }
  g.box(wood,0,-.125,.235,.792,.252,.042,0,0,0,0xb58c66)
  g.flat(station,0,-.125,.258,.768,.228)
  const supply=stamp('糧 乾')
  for(const s of [-1,1]){
    const x=.605*s
    g.put(wrapped(.382,.19,.27),jute,x,.095,-.03,1,1,1,0,.053*s,0,0xd4b684)
    g.flat(supply,x,.107,.115,.226,.069,0,.053*s)
    for(const q of [-1,1])g.tube(cord,x+.144*q,.092,.106,.004,.132,.004)
  }
  const carry=stamp('市 民 捐 贈')
  for(let j=0;j<3;j++){
    g.box(material,.566,.207+.035*j,-.018,.271,.035,.175,0,.036*j,0,j===0?0x906748:0xcba578)
    g.flat(carry,.566,.225+.035*j,-.018,.193,.061,-H,0,.032*j)
  }
  g.flat(shade,0,.002,.015,.842,.49,-H)
  g.finish()
  const parcels=[packageModel(stamp('品 藥')),packageModel(stamp('交 轉 請'),true)]
  for(const p of parcels)east.add(p)
  const lift=sub(root,-19.169,1.51,10.07,'西口 · 楼梯间')
  lift.rotation.y=H
  const t=batches(lift)
  t.box(wood,0,0,-.04,1.23,.426,.046)
  t.flat(stamp('↑   樓 上',0,true),0,0,-.01,1.169,.376)
  for(const s of [-1,1]){
    t.box(iron,s*.49,1.107,-.051,.025,1.98,.024,0,0,-s*.044)
    t.tube(iron,s*.536,0,.002,.017,.016,.017,H,0,0)
  }
  t.finish()
  const delivered=parcels[0].clone()
  root.add(delivered)
  delivered.name='送到西边的药包'
  const sacks=[]
  for(let i=0;i<2;i++){
    const a=sub(root,0,0,0,'加固封窗 · 米袋')
    const d=details(a,{jute},()=>{})
    d.sack(0,0,0,.94,.258,.073,(i-.5)*.18,(i-.5)*.037,0xdbc3a3)
    d.update({x:0,z:0},'high');sacks.push(a)
  }
  return (s,t,p)=>{
    east.visible=s==='parcel'||s==='medicine'
    lift.visible=s==='stairs'
    if(east.visible){
      const target=Number(s==='parcel')
      parcels[0].visible=target===0;parcels[1].visible=target===1
      const u=smooth(p,.22,1)
      parcels[target].position.set(-u*.135,.01+u*.494,.023+u*.396)
      parcels[target].rotation.set(.17*u,-.21*u,.139*u)
    }
    delivered.visible=s==='rescue'&&p>.01||['write','parcel','stairs','daybreak','press','fire','siege','blockade','orders','rearguard','stand','collect','finishPost'].includes(s)
    if(delivered.visible){
      const u=s==='rescue'?smooth(p,0,.89):1
      delivered.position.set(-14.051+.17*(1-u),.938+.311*(1-u),16.044-.37*(1-u))
      delivered.rotation.set(-.31*(1-u),PI+.063,-.086*(1-u))
    }
    for(let i=0;i<2;i++){
      const a=sacks[i]
      a.visible=s==='seal'&&p>.03+i*.415
      if(!a.visible)continue
      const v=smooth(p,.03+i*.415,.46+i*.415)
      a.position.set((i===0?-1:1)*(.631+.184*(1-v)),1.238+.355*(1-v)+.12*sin(v*PI),.169+.85*(1-v))
      a.rotation.set((1-v)*.31,0,.092*(1-v))
    }
  }
}
