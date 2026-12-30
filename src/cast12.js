import * as T from '../vendor/three.module.js'

// Four separated silhouettes per plate. Fine variation is tied to the
// campaign identity, so a checkpoint reload never changes a man's face.
const shapes=[
  // angular jaw, cheek, chin length, eye spacing, nasal width, bridge, mouth
  [ 1, .27,-.75,-.32, .92,-.36, .68],
  [-.92,-.83, .96, .46,-.74, .85,-.48],
  [-.71, .96,-.18, .97, .38,-.85,-.88],
  [ .61,-.59, .54,-.88,-.88, .55, .91]
]
const individual22=[
  [.63,.72,.44,-.11,.13,.08,.25,.04,.183],
  [-.68,-.36,.09,.27,.13,.85,.68,.39,.764],
  [.82,.39,.22,.29,.65,.44,.52,.14,.384],
  [.91,.54,.781,-.24,.59,.158,.29,.638,.631],
  [-.62,-.17,.351,.11,.25,.57,.54,.0,.098],
  [.24,.22,.531,-.12,.47,.164,.185,.27,.448],
  [.56,.71,.237,.067,.664,.14,.766,.482,.621],
  [-.485,.18,.559,.18,.117,.68,.421,.114,.239],
  [-.07,.024,.416,.124,.21,.449,.71,.13,.873],
  // Wei, the two station keepers, the boatman, signalman, helpers and driver.
  [-.49,-.25,.49,.298,-.13,.63,.034,.043,.097],
  [.686,.222,.137,.022,.42,.319,.595,.178,.379],
  [.518,.65,.138,-.21,.589,.217,.637,.66,.862],
  [.029,.264,.285,.219,.431,.365,.441,.27,.269],
  [-.484,.412,.603,.064,.135,.578,.102,.086,.559],
  [.723,.731,.093,-.126,.327,.083,.17,.075,.547],
  [-.279,-.14,.619,.286,.156,.346,.522,.098,.315],
  [.618,.353,.246,.137,.76,.021,.517,.453,.596],
  [-.507,-.446,.353,.126,.224,.534,.118,.219,.946]
]
export function features(profile){
  const {face,plate,porter}=profile
  if(face<3)return
  let n=(face*373391+371831)>>>0
  const u=()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)
  const signed=()=>2*u()-1
  const cycle=Math.floor((face-6)/60)
  const family=porter?0:(plate*17+cycle)&3
  const newIndex=profile.portrait?.index26
  const custom=individual22[profile.portrait?.index22]
  const [jaw,cheek,chin,spacing,nose,bridge,mouth]=custom||shapes[family].map(x=>newIndex!=null?.132*x+.084*signed():.87*x+.27*signed())
  const hair=(family+Math.floor(plate/4))&3
  const beard=profile.woman27?0:custom?custom[7]:newIndex!=null?.09+.177*u():porter?.84:[.0,.37,.67,.97][hair]
  return {jaw,cheek,chin,spacing,nose,bridge,mouth,portrait:profile.portrait,
    skew:signed(),arch:signed(),orbit:signed(),lip:signed(),tip:signed(),
    sun:.95+.185*signed(),beard,dust:.3+.66*u(),brow:.18+.7*u(),seed:13*u(),
    age:custom?custom[8]:newIndex!=null?profile.age26:porter?.81:Math.min(1,.12+.49*beard+.52*u()),
    mark:u()>.5?1:-1,scrape:u()>.72?1:0,
    cross:(plate+3*cycle)&7,rest:signed(),turn:signed(),pitch:signed(),walk:signed()}
}

// Compact falloff with zero derivative at the edge keeps the face smooth.
// Transform both the registered shell and the optical centres in millimetres.
function bump(x,y){
  const q=Math.max(0,1-x*x-y*y)
  return q*q
}
function warp(out,j,x,y,z,k,scale){
  const d=Math.abs(x)
  const front=Math.min(1,Math.max(0,(z-8)*.02))
  const chin=bump(x/72,(y-7)/66)
  const jaw=bump((d-51)/63,(y-35)/63)
  const cheek=bump((d-53)/42,(y-81)/38)
  const eyes=bump((d-31)/32,(y-109)/22)
  const brow=bump((d-32)/31,(y-124)/17)
  const mouth=bump(x/44,(y-47)/25)
  const nose=bump(x/25,(y-78)/25)
  const bridge=bump(x/21,(y-97)/39)
  const x1=x*(.145*k.jaw*jaw+.106*k.cheek*cheek+.29*k.nose*nose+.197*k.mouth*mouth+.093*k.spacing*eyes)
  const y1=-7.6*k.chin*chin+2.7*k.lip*mouth+k.arch*2.85*brow+2.15*k.tip*nose+
    eyes*(1.77*k.orbit+.123*(d-31)*k.arch+k.skew*.86*x/32)
  const z1=3.9*k.cheek*cheek+2.6*jaw*k.jaw+4.1*bridge*k.bridge+
    3.3*k.tip*nose+2.7*brow*k.arch-2.3*eyes*k.orbit+1.9*mouth*k.lip+4.6*chin*k.chin
  out[j]=(x+front*(x1+1.6*k.skew*chin+1.31*k.skew*nose))*scale
  out[j+1]=(y+front*y1)*scale
  out[j+2]=(z+front*z1)*scale
}
export function sculptCast(a,k){
  for(let i=0;i<a.length;i+=3)warp(a,i,a[i]*1e3,a[i+1]*1e3,a[i+2]*1e3,k,.001)
}
export function centerCast(point,k){
  const out=[]
  warp(out,0,point[0],point[1],point[2],k,1)
  return out
}

// Rewind one Loop subdivision in the supplied distant mesh. The four
// children are written as four consecutive blocks. Keep the first corner
// of A, second of B and third of C, then cap the three small apertures.
const templates=new Map(),materials=new WeakMap()
function reduced(plate,raw,start,spec){
  if(templates.has(plate))return templates.get(plate)
  const [positions,uv,indices]=spec.far
  const [offset,n]=indices
  const f=new Uint16Array(raw,start+offset,n),index=[]
  let count=0
  for(let i=0;i<n/4;i+=3){
    const a=f[i],b=f[i+n/4+1],c=f[i+n/2+2]
    index.push(a,b,c);count=Math.max(count,a+1,b+1,c+1)
  }
  const p=new Int16Array(raw,start+positions[0],3*count)
  const tex=new Uint16Array(raw,start+uv[0],3*count)
  const xyz=new Float32Array(count*3+9),coords=new Float32Array(xyz.length)
  for(let i=0;i<p.length;i++){xyz[i]=p[i]*.00001;coords[i]=tex[i]/65535}
  spec.distant.forEach((loop,h)=>{
    const ring=loop.filter(i=>i<count),cap=count+h
    let winding=0
    for(let j=0;j<ring.length;j++){
      const a=ring[j],b=ring[(j+1)%ring.length]
      winding+=xyz[a*3]*xyz[b*3+1]-xyz[b*3]*xyz[a*3+1]
      for(let k=0;k<3;k++){
        xyz[cap*3+k]+=xyz[a*3+k]/ring.length
        coords[cap*3+k]+=coords[a*3+k]/ring.length
      }
    }
    xyz[cap*3+2]-=.00072
    for(let j=0;j<ring.length;j++){
      const a=ring[j],b=ring[(j+1)%ring.length]
      if(winding>0)index.push(a,b,cap)
      else index.push(b,a,cap)
    }
  })
  const data={xyz,uv:new T.BufferAttribute(coords,3),index:new T.Uint16BufferAttribute(index,1)}
  templates.set(plate,data)
  return data
}
export function distantCast(plate,raw,start,spec,k){
  const model=reduced(plate,raw,start,spec)
  const geo=new T.BufferGeometry(),xyz=model.xyz.slice(),colors=new Uint8Array(xyz.length)
  sculptCast(xyz,k)
  for(let i=0;i<xyz.length;i+=3){
    const x=Math.abs(xyz[i]*1e3),y=xyz[i+1]*1e3,z=xyz[i+2]*1e3
    const shade=(1-.43*Math.min(1,Math.max(0,(y-93)*.019)))*(1-.68*bump((x-31)/20,(y-110)/12))
    const beard=1-k.beard*.43*bump(x/31,(y-55)/10)
    const intensity=xyz.length-i<=9?.12:z<.016&&y>83?.083:shade*beard*.85*k.sun
    colors[i]=Math.min(255,intensity*251);colors[i+1]=Math.min(255,intensity*239);colors[i+2]=Math.min(255,intensity*233)
  }
  geo.setAttribute('position',new T.BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.BufferAttribute(colors,3,true))
  geo.setAttribute('faceUV',model.uv)
  geo.setIndex(model.index);geo.computeVertexNormals()
  geo.userData.compact=true
  return geo
}
export function distantSkin(plate){
  if(!plate)return null
  if(materials.has(plate))return materials.get(plate)
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.78})
  m.onBeforeCompile=s=>{
    s.uniforms.portraitAtlas={value:plate}
    s.vertexShader='attribute vec3 faceUV; varying vec3 skinUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n skinUV=faceUV;')
    s.fragmentShader='varying vec3 skinUV; uniform sampler2D portraitAtlas;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 t=texture2D(portraitAtlas,skinUV.xy).rgb;
      diffuseColor.rgb*=mix(vec3(.341,.136,.071),t,smoothstep(.04,.91,skinUV.z));`)
  }
  m.customProgramCacheKey=()=>'distantCast12'
  materials.set(plate,m)
  return m
}
