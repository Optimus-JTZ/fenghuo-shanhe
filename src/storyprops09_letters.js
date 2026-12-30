import * as T from '../vendor/three.module.js'
import {docket23} from './ink23.js'
import {texture,rng,batches} from './materials.js'

const PI=Math.PI, H=PI/2, {sin,cos}=Math
const smooth=T.MathUtils.smoothstep
const pen=(ctx,n)=>{ctx.font='bold '+n+'px KaiTi, STKaiti, FangSong,serif';ctx.textAlign='center';ctx.textBaseline='middle'}

// Printed by hand on folded, thumb-worn paper. All text is fictional.
function paper(kind) {
  const r=rng(404)
  const face=texture(640,856,(c,w,h)=>{
    c.fillStyle=kind==='envelope'?'#d7b989':'#f0e4c2';c.fillRect(0,0,w,h)
    for(let i=0;i<73;i++){
      const x=r()*w,y=r()*h,d=r()*82+14
      const g=c.createRadialGradient(x,y,.2,x,y,d)
      g.addColorStop(0,'#8b54222c');g.addColorStop(1,'#8b542200')
      c.fillStyle=g;c.fillRect(x-d,y-d,2*d,2*d)
    }
    c.fillStyle='#77421932'
    for(let k=0;k<9700;k++)c.fillRect(r()*w,r()*h,1+r()*6,1+r())
    c.fillStyle='#612a18';c.strokeStyle='#7f351ccd';c.lineWidth=3
    if(kind==='envelope'){
      c.strokeRect(197,43,231,768);c.strokeRect(205,51,215,752)
      pen(c,86);c.fillStyle='#282217'
      Array.from('母親大人親啟').forEach((s,j)=>c.fillText(s,314,133+j*116))
      pen(c,48);Array.from('家書　緘').forEach((s,j)=>c.fillText(s,91,514+j*68))
      c.strokeStyle='#912613c9';c.beginPath();c.arc(534,130,68,0,2*PI);c.stroke()
      c.fillStyle='#912613c9';pen(c,47);c.fillText('滬',534,130)
    }else{
      c.strokeRect(45,134,550,647);c.strokeRect(50,139,540,637)
      c.lineWidth=1.75
      for(let i=0;i<8;i++)c.strokeRect(50+67.5*i,139,67.5,637)
      pen(c,51);c.fillStyle='#822614';c.fillText(kind==='book'?'冊 名 點 班 一':'錄 記 話 電',320,72)
      if(kind==='book'){
        c.strokeRect(50,139,540,95)
        pen(c,31)
        const names=['老周','沈硯','阿滿','張','何','陳','朱','李']
        for(let i=0;i<8;i++){
          const x=557-67.5*i;c.fillStyle='#2d231b'
          if(i>2)Array.from(names[i]).forEach((s,j)=>c.fillText(s,x+r()*8-4,163+j*39))
          c.lineWidth=5;c.strokeStyle='#342717'
          for(let j=0;j<2+(i%3);j++){
            if(i<3)continue
            const y=283+101*j+r()*17
            c.beginPath();c.moveTo(x-21,y);c.lineTo(x-7,y+r()*24+13);c.lineTo(x+17,y-14);c.stroke()
          }
        }
      }else{
        const lines=kind==='west'?['蘇州河對岸示警','西面發現敵情','已報營部','各哨留神']:['十月三十日夜','命令已到','各班依次撤離','先送傷員','切記清點人數']
        for(const [j,l] of lines.entries()){
          for(const [k,v] of Array.from(l).entries()){
            pen(c,40+r()*7);c.fillStyle='#25221c';c.fillText(v,555-j*67.5+r()*7,199+k*58+r()*6)
          }
        }
        c.save();c.translate(143,613);c.rotate(.291);pen(c,48)
        c.fillStyle=c.strokeStyle='#991a0ab8';c.lineWidth=5
        c.strokeRect(-72,-39,144,78);c.fillText('已  收',0,0);c.restore()
      }
      pen(c,23);c.fillStyle='#793016';c.fillText('民國廿六年　十月　　上海',317,817)
    }
    const fold=c.createLinearGradient(0,403,0,449)
    fold.addColorStop(0,'#62351600');fold.addColorStop(.48,'#48190030')
    fold.addColorStop(.55,'#fffee855');fold.addColorStop(1,'#fffff100')
    c.fillStyle=fold;c.fillRect(0,403,640,46)
  },false)
  return new T.MeshStandardMaterial({map:face,roughness:.91,color:0xf6f1d9,side:T.DoubleSide})
}

// Existing desk geometry is batched by material. Extract only connected
// earpieces and the receiver grip; the cradle, plug and cord stay at rest.
function hookTelephone(root){
  let main=root;while(main.parent)main=main.parent
  const table=main.getObjectByName('南窗 · 家書')
  if(!table)return null
  const selected=[]
  const p=new T.Vector3(),q=new T.Vector3(),axis=new T.Euler()
  const pivot=new T.Vector3(-.806,.308,-.097)
  for(const obj of table.children){
    if(!obj.isMesh)continue
    const g=obj.geometry,xyz=g.attributes.position,index=g.index.array
    const ids=Int32Array.from({length:xyz.count},(_,i)=>i)
    const find=i=>{while(ids[i]!==i){ids[i]=ids[ids[i]];i=ids[i]}return i}
    for(let i=0;i<index.length;i+=3){
      const a=find(index[i]);ids[find(index[i+1])]=a;ids[find(index[i+2])]=a
    }
    const parts=new Map()
    for(let i=0;i<ids.length;i++){
      const k=find(i)
      if(!parts.has(k))parts.set(k,{bounds:new T.Box3(),verts:[]})
      const o=parts.get(k);o.bounds.expandByPoint(p.fromBufferAttribute(xyz,i));o.verts.push(i)
    }
    const active=[]
    for(const {bounds:b,verts} of parts.values()){
      if(b.min.x< -1.09||b.max.x>-.532||b.min.y<.273||b.min.z<-.231||b.max.z>.03)continue
      b.getCenter(q)
      if(Math.abs(Math.abs(q.x+.806)-.103)<.021&&b.max.y>.373&&b.max.x-b.min.x<.089)continue
      active.push(...verts)
    }
    if(active.length)selected.push({xyz,n:g.attributes.normal,base:xyz.clone(),norm:g.attributes.normal.clone(),active})
  }
  const a=new T.Vector3(-.19,.32,-.018).applyAxisAngle(new T.Vector3(0,1,0),-.167)
  a.x-=.806;a.z-=.097
  const wire=new T.Mesh(new T.CylinderGeometry(.005,.005,1,12),new T.MeshStandardMaterial({color:0x161513,roughness:.74}))
  wire.visible=false;table.add(wire)
  const yAxis=new T.Vector3(0,1,0),shift=new T.Vector3()
  let last=-1
  return u=>{
    if(last===u)return
    last=u;axis.set(-.31*u,-.48*u,-.37*u)
    shift.set(.083*u,.294*u,.128*u)
    for(const {xyz,n,base,norm,active} of selected){
      for(const i of active){
        p.fromBufferAttribute(base,i).sub(pivot).applyEuler(axis).add(pivot).add(shift)
        q.fromBufferAttribute(norm,i).applyEuler(axis)
        xyz.setXYZ(i,p.x,p.y,p.z);n.setXYZ(i,q.x,q.y,q.z)
      }
      xyz.needsUpdate=n.needsUpdate=true
    }
    wire.visible=u>.01
    if(wire.visible){
      p.copy(a).sub(pivot).applyEuler(axis).add(pivot).add(shift)
      wire.position.lerpVectors(a,p,.5);q.subVectors(p,a)
      wire.scale.y=q.length();wire.quaternion.setFromUnitVectors(yAxis,q.normalize())
    }
  }
}

export function papers09(root,kit){
  const {sub,iron,wood,shade,material}=kit
  const book=sub(root,10.086,.905,16.917,'点名簿 · 二楼')
  book.rotation.y=PI-.085
  const b=batches(book)
  b.box(wood,0,.009,0,.47,.022,.588,0,0,0,0x786146)
  b.box(material,0,.023,0,.432,.009,.563,0,0,0,0xc7aa79)
  b.flat(new T.MeshStandardMaterial({map:docket23(false),side:T.DoubleSide,roughness:.82}),0,.029,0,.421,.558,-H)
  b.tube(iron,0,.034,-.253,.011,.226,.011,0,0,H,0xc19150)
  for(let x of [-.105,.105]){
    b.box(iron,x,.034,-.265,.025,.016,.065,0,0,0,0xd2ae77)
    b.tube(iron,x,.043,-.26,.004,.004,.004)
  }
  b.flat(shade,0,.0002,0,.625,.76,-H)
  b.finish()
  const signatures=['老周','沈硯','阿'].map((name,i)=>{
    const written=texture(112,315,c=>{
      pen(c,57);c.fillStyle='#281d11'
      Array.from(name).forEach((v,k)=>c.fillText(v,54+4*Math.sin(k+i),49+71*k))
      c.lineWidth=8;c.strokeStyle='#342618';c.beginPath()
      if(i<2){c.moveTo(19,224);c.lineTo(45,271);c.lineTo(97,194);c.stroke()}
    },false)
    const mark=new T.Mesh(new T.PlaneGeometry(.04,.115),new T.MeshBasicMaterial({map:written,transparent:true,depthWrite:false}))
    book.add(mark);mark.position.set(.156-.06184*i,.031,-.116);mark.rotation.x=-H
    return mark
  })
  const message=kind=>{
    const a=sub(root,10.074,.924,16.91,'传令单 · '+kind)
    a.rotation.y=PI+.05
    const b=batches(a)
    b.box(material,0,.001,0,.435,.006,.561,0,0,0,0xbcac95)
    b.flat(paper(kind),0,.005,0,.426,.554,-H)
    b.flat(shade,0,-.008,0,.54,.697,-H)
    b.finish();return a
  }
  const west=message('west'),order=message('order')
  const letter=sub(root,10.082,.925,16.948,'阿满 · 封好的家书')
  const l=batches(letter)
  l.box(material,0,.008,0,.196,.018,.279,0,0,0,0xc3ae8c)
  l.flat(paper('envelope'),0,.018,0,.197,.28,-H)
  l.tube(material,-.029,.0195,0,.0016,.28,.0016,H,0,0,0x81361e)
  l.tube(material,0,.0215,.068,.0019,.2,.0019,0,0,H,0x81361e)
  l.tube(material,-.029,.023,.068,.012,.006,.012,0,0,0,0x8b2517)
  l.flat(shade,0,-.009,0,.327,.397,-H)
  l.finish()
  let handset
  return (s,t,p)=>{
    book.visible=['arrive','seal','supply','post','first','east','second','dusk','breach','aid','last','warn'].includes(s)
    if(book.visible)signatures.forEach((mark,i)=>{
      const a=s==='arrive'?smooth(3*p-i,0,.93):1
      mark.visible=a>.005;mark.material.opacity=a
    })
    west.visible=['relay','westpost','west','medicine','rescue'].includes(s)
    order.visible=['orders','rearguard','stand','finishPost'].includes(s)
    letter.visible=['collect','parcel','stairs','daybreak','press','fire','siege','blockade','silence','orders','rearguard','stand'].includes(s)
    if(letter.visible){
      const u=s==='collect'?smooth(p,.1,1):0
      letter.position.set(10.082-.09*u,.94+.32*u,16.948-.225*u)
      letter.rotation.set(.484*u,PI+.17-.29*u,-.08*u)
    }
    if(!handset&&(s==='relay'||s==='orders'))handset=hookTelephone(root)
    if(handset){
      const active=s==='relay'||s==='orders'
      const u=active?smooth(p,0,.32)-smooth(p,.79,1):0
      const ring=active&&p<.01&&t%1.5<.74?.014*(1+sin(t*91)):0
      handset(u+ring)
    }
  }
}
