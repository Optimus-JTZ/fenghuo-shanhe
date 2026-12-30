import * as T from '../vendor/three.module.js'
import {rng,texture,gradient} from './materials.js'
import {scans} from './props.js'
const {PI,cos,sin}=Math
const up=new T.Vector3(0,1,0),q=new T.Quaternion(),e=new T.Euler(),dummy=new T.Vector3()

function enamel(text,blue=false){
  const map=texture(640,192,(g,w,h)=>{
    g.fillStyle=blue?'#1b383c':'#6a2c1d';g.fillRect(0,0,w,h)
    g.strokeStyle='#c8bd9e';g.lineWidth=4;g.strokeRect(10,10,w-20,h-20)
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e3d8bb';g.font='bold 123px KaiTi,serif'
    g.fillText(text,w/2,h/2+5,w-45)
    const rng0=rng(37)
    for(let i=0;i<3200;i++){
      g.fillStyle=rng0()<.76?'#1e160e46':'#c2a48c50'
      g.fillRect(rng0()*w,rng0()*h,rng0()*4,rng0()*6)
    }
    for(const x of [25,w-25])for(const y of [24,h-24]){
      g.beginPath();g.arc(x,y,6,0,PI*2);g.fillStyle='#251d0e';g.fill()
    }
  },false)
  return new T.MeshStandardMaterial({map,roughness:.56,metalness:.18,side:T.DoubleSide})
}
function worn(color){
  return new T.MeshStandardMaterial({color,roughness:.76,metalness:.48,normalMap:scans.patina_nor_gl,normalScale:new T.Vector2(1.6,1.6),roughnessMap:scans.patina_Rough})
}
function housing(){
  const curve=[[.035,.145],[.069,.145],[.071,.128],[.073,.116],[.069,.102],[.093,.091],[.114,.074],[.141,.051],[.175,.025],[.224,.003],[.245,-.004],[.245,-.014],[.239,-.019],[.222,-.014],[.18,.005],[.124,.04],[.064,.075],[.025,.08]]
  return new T.LatheGeometry(curve.reverse().map(p=>new T.Vector2(...p)),36)
}
export function gantry(scene,m,b){
  const {put,tube,box,flat}=b,steel=worn(0x4c4e48),flange=worn(0x77573a),red=worn(0x873120),black=worn(0x242521)
  const flex=new T.MeshStandardMaterial({color:0x251f15,roughness:.9})
  const torus=new T.TorusGeometry(1,.082,6,28)
  const wireMat=new T.MeshStandardMaterial({color:0x302618})
  const r=rng(84335)
  const conductor=[]
  const sign=enamel('近 勿 地 重'),limit=enamel('噸 一 重 起',true)
  function rod(mat,a,b,d){
    dummy.subVectors(b,a);const l=dummy.length()
    q.setFromUnitVectors(up,dummy.normalize());e.setFromQuaternion(q)
    tube(mat,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,d,l,d,e.x,e.y,e.z)
  }
  function cable(points,rad=.008){
    const curve=new T.CatmullRomCurve3(points.map(x=>new T.Vector3(...x)))
    const samples=curve.getPoints(points.length*5)
    for(let i=1;i<samples.length;i++){
      if(rad>.005)rod(wireMat,samples[i-1],samples[i],rad)
      else conductor.push(...samples[i-1].toArray(),...samples[i].toArray())
    }
  }
  // Branch lines, pipe unions, elbow bends and steel wall plates.
  for(let z of [5,11,17]){
    for(let x=-19.5;x<20;x+=2){
      for(const v of [-.55,-.41]){
        tube(x<0?flange:steel,x,3.64,z+v,.057,.066,.057,0,0,PI/2)
        tube(black,x+.071,3.64,z+v,.052,.024,.052,0,0,PI/2)
      }
      if(x%4<2){
        box(steel,x,3.56,z-.48,.087,.046,.44)
        for(const d of [-.67,-.29]){
          tube(steel,x,3.882,z+d,.008,.735,.008)
          tube(black,x,3.522,z+d,.017,.035,.017)
        }
      }
    }
    for(let x of [-12,-4,4,12]){
      for(let side of [-1,1]){
        box(steel,x+side*.511,3.566,z,.075,.568,.142,0,0,side*.773)
        box(steel,x+side*.39,3.345,z,.097,.237,.219)
        for(let k of [0,1])tube(flange,x+side*.44,3.29+k*.104,z,.017,.022,.017,0,0,PI/2)
      }
      // Concrete corbel with bevels.
      for(let j=0;j<4;j++)box(m.wall,x,3.452+j*.046,z,.757+j*.082,.053,.757+j*.082,0,0,0,0xb7aa94)
      if(z===5 && x===-4)continue
      const zz=z+.391
      box(steel,x,2.39,zz,.235,.346,.086)
      box(black,x,2.4,zz+.055,.211,.289,.037)
      tube(flange,x,2.957,zz,.019,.836,.019)
      for(let j=0;j<2;j++){
        const qx=x-.051+.102*j
        tube(black,qx,2.395,zz+.082,.038,.072,.038,PI/2)
        box(flange,qx,2.364,zz+.132,.022,.113,.019,-.35)
      }
      cable([[x,3.37,zz],[x+.51,3.625,z+.29],[x+1.67,3.55,z+.37],[x+2.9,3.43,z+.36],[x+4.12,3.659,z+.268]],.009)
    }
  }
  // Traversing iron rail, chain blocks and lifting hooks hung clear of the aisles.
  for(const [z,offset] of [[6.55,-3.27],[14.77,2.19]]){
    box(steel,0,3.47,z,39.56,.28,.058)
    for(let y of [3.328,3.607])box(steel,0,y,z,39.56,.042,.233)
    for(let x=-19.5;x<20;x+=.755){
      for(let s of [-1,1])tube(flange,x,3.462+s*.065,z,.022,.079,.022,PI/2)
    }
    for(let x of [-20,-12,-4,4,12,20]){
      box(black,x,3.671,z,.289,.251,.246)
      box(flange,x,3.668,z,.375,.053,.292)
      for(let dx of [-.14,.14])tube(black,x+dx,3.707,z,.024,.079,.024)
    }
    for(const s of [-1,1]){
      box(steel,offset,3.283,z+s*.158,.654,.276,.065)
      for(let dx of [-.202,.202]){
        tube(black,offset+dx,3.352,z+s*.114,.092,.114,.092,PI/2)
        tube(flange,offset+dx,3.352,z+s*.2,.054,.046,.054,PI/2)
        tube(steel,offset+dx,3.352,z+s*.233,.027,.03,.027,PI/2)
      }
      tube(red,offset,3.061,z+s*.116,.208,.072,.208,PI/2)
      put(torus,steel,offset,3.061,z+s*.16,.167,.167,.167)
      tube(flange,offset,3.061,z+s*.174,.046,.078,.046,PI/2)
      for(let j=0;j<20;j++){
        put(torus,steel,offset+s*.117,2.92-.031*j,z,.0142,.026,.018,0,j%2?1.51:.15,0)
      }
    }
    tube(black,offset,3.061,z,.164,.246,.164,PI/2)
    box(red,offset,2.318,z,.25,.149,.163)
    for(let dx of [-.085,0,.085])box(steel,offset+dx,2.325,z+.083,.041,.12,.004,0,0,.42)
    tube(steel,offset,2.197,z,.027,.134,.027)
    cable([[offset,2.165,z],[offset-.06,2.111,z],[offset-.048,2.038,z],[offset+.042,2.025,z],[offset+.076,2.104,z]],.019)
    flat(limit,offset-1.05,3.47,z+.036,1.18,.22,0,0)
    flat(limit,offset-.985,3.47,z-.038,1.18,.22,0,PI)
    cable([[offset+.12,3.298,z],[offset+.7,2.84,z+.14],[offset+1.36,3.28,z],[offset+1.72,3.11,z+.09],[offset+2.1,3.32,z]],.009)
  }
  // Closed ribbed freight gates set into the end walls.
  for(let s of [-1,1]){
    const x=s*19.64,z=10.07
    box(black,x,1.673,z,.14,3.337,3.1)
    for(let j=0;j<26;j++){
      const y=.081+j*.117
      box(steel,x-s*.081,y,z,.048,.11,2.868,0,0,.146*s,j%4?0x979b91:0x81857f)
      box(black,x-s*.093,y+.055,z,.064,.022,2.856)
    }
    for(let q of [-1,1]){
      box(flange,x-s*.111,1.679,z+q*1.49,.171,3.352,.134)
      box(steel,x-s*.147,1.679,z+q*1.417,.131,3.352,.078)
      for(let h=.33;h<3.37;h+=.4)tube(black,x-s*.211,h,z+q*1.48,.026,.032,.026,0,0,PI/2)
      box(steel,x-s*.175,1.05,z+q*.18,.064,.246,.125)
    }
    tube(black,x-s*.216,1.05,z,.03,.48,.03,PI/2)
    box(black,x-s*.214,3.21,z,.268,.316,3.16)
    flat(sign,x-s*.382,3.19,z,.948,.274,0,-s*PI/2)
  }
  if(conductor.length){
    const frame=new T.BufferGeometry()
    frame.setAttribute('position',new T.Float32BufferAttribute(conductor,3))
    scene.add(new T.LineSegments(frame,new T.LineBasicMaterial({color:0x120f0e})))
  }
  // A worn enamel reflector and a separate porcelain socket. Only a few lamps
  // survived. Swing about the suspension point after a nearby blast.
  const shell=housing(),bulb=new T.SphereGeometry(.058,16,12),groups=[]
  const rim=new T.TorusGeometry(.235,.007,5,40)
  const cord=new T.CylinderGeometry(.007,.007,.96,6)
  const base=new T.CylinderGeometry(.039,.039,.138,12)
  const shade=worn(0x24413a);shade.side=T.DoubleSide
  const lighting=new T.MeshStandardMaterial({color:0xb19463,roughness:.54,metalness:.26})
  const haloMap=gradient([[0,'#fff'],[.085,'#fff2cfa4'],[.3,'#ffcb7646'],[1,'#ffaf4d00']])
  for(const [x,z,active] of [[-15.6,6.08,true],[-8,3.84,false],[.84,4.16,true],[8.3,4.16,false],[15.83,4.23,true],[-16.6,14.14,false],[-7,14.12,true],[.014,14.023,false],[7.86,14.16,true],[16.73,13.85,false]]){
    const group=new T.Group();group.position.set(x,4.158,z)
    const lightbulb=active?new T.MeshBasicMaterial({color:new T.Color(3.8,2.38,1.21)}):black
    const part=(geo,mat,y)=>{
      const o=new T.Mesh(geo,mat);o.position.y=y;group.add(o);o.receiveShadow=true;return o
    }
    part(cord,flex,-.48)
    part(shell,shade,-1.074)
    part(rim,lighting,-1.083).rotation.x=PI/2
    part(base,lighting,-.976)
    part(bulb,lightbulb,-1.108).scale.set(.8,1.37,.8)
    const glow=new T.Sprite(new T.SpriteMaterial({map:haloMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
    glow.scale.setScalar(1.17);glow.position.y=-1.129;group.add(glow)
    glow.visible=active
    scene.add(group)
    groups.push({group,active,glow,lightbulb,start:r()*9,broken:!active&&r()<.44})
  }
  const lights=[]
  for(let i of [0,2,4,6,8]){
    const light=new T.PointLight(0xffc583,1,7.76,1.66)
    scene.add(light);lights.push({light,fixture:groups[i]})
  }
  let kick=0,stamp=0
  const update=(t,night)=>{
    if(t<stamp)kick=0
    kick*=Math.exp(-Math.max(0,t-stamp)*1.26);stamp=t
    for(const {group,active,glow,start,lightbulb,broken} of groups){
      const a=t*2.95+start, sway=kick*.104+.018
      group.rotation.z=Math.sin(a)*sway+(broken?.222:0)
      group.rotation.x=Math.cos(a*1.091)*sway*.64+(broken?-.077:0)
      if(active){
        const f=(1.-.43*kick)*(1.+.031*Math.sin(12*t+start))
        lightbulb.color.setRGB(5.8*f,3.45*f,1.26*f)
        glow.material.opacity=.46*f
      }
    }
    for(const {light,fixture} of lights){
      light.position.copy(fixture.glow.getWorldPosition(dummy));light.position.y-=.165
      light.intensity=(night?5.9:7.48)*fixture.glow.material.opacity*2.21
    }
  }
  update.shock=()=>{kick=1}
  update.reset=()=>{kick=0}
  return update
}
