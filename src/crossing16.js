import {footprint19} from './plots19.js'
import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {batches,rng} from './materials.js'
const {sin,cos,abs,pow,sqrt,max,min,atan2,hypot}=Math,P=Math.PI,H=P/2,V=T.Vector3

// South-bank landing. A broken ferry lies across the mud at the west
// margin. A second fleet moves independently of the player out in the
// channel. The rear shoreline and the village ridge form distinct views.
export function crossing(k){
  const {m,root,box,tube,put,solid,chip,ball,shadow,r,pick,tree,grassPatch,sack,trunk,fire,shaft,cable,sign,updates,waterY}=k
  const reed=[0x8b8253,0x9e8d51,0xad9956,0xb29456,0x887334]
  const mats=fleetMats()
  const boats=[]
  function vessel(x,z,yaw,scale,sails,near=false,staticSite=false){
    const boat=new T.Group()
    boat.name=staticSite?'搁浅的渡船':'运兵木帆船'
    const g=boat16(k,boat,mats,sails,near)
    boat.scale.setScalar(scale);boat.position.set(x,staticSite?-.241:waterY,z)
    boat.rotation.order='YXZ';boat.rotation.y=yaw
    boat.rotation.z=staticSite?.178:0
    root.add(boat);boats.push({boat,x,z,h:boat.position.y,g,staticSite,phi:r(0,6.28)})
  }
  vessel(-12.702,1.62,.031,1.08,true,true,true)
  solid(-12.722,1.62,3.14,11.62,1.111,0,'timber')
  shadow(-12.67,1.62,7.1,17.3)
  vessel(-19.132,12.91,-.437,.87,false,false,true)
  solid(-19.16,12.91,3.414,8.2,.93,0,'timber')
  shadow(-19.16,12.91,6.452,10.464)
  for(const [x,z,size,a,full] of [[-24.2,-2.61,.931,.624,1],[-33.41,1.416,1.11,1.316,1],
    [-46.05,-14.27,.76,1.48,1],[-37.69,-25.83,.8,.91,1],[-26.6,17.04,.78,.791,0],
    [12.34,21.26,1.115,.41,0],[2.02,24.12,1.181,-.612,1],[-13,28.2,.73,.128,1],
    [-36.8,31.34,.981,.34,1],[26.46,29.82,1.383,.761,1]])vessel(x,z,a,size,!!full)
  updates.push(t=>{
    for(const {boat,x,z,h,g,staticSite,phi} of boats){
      if(!staticSite){
        const wave=sin(t*.943+phi)+.32*sin(t*1.721+phi*4)
        boat.position.set(x+.316*sin(.238*t+phi),h+.115*wave,z-.558*sin(.123*t+phi))
        boat.rotation.z=.043*wave
        boat.rotation.x=.039*cos(.796*t+phi)
      }
      if(g)g.rotation.z=.006*sin(t*3.52+phi)+.011*sin(t*1.77+phi*2)
    }
  })
  // Far quays and moving silhouettes establish the full breadth of the
  // river even when the player turns round on the landing beach.
  for(let i=0;i<16;i++){
    const z=42+i%4*3.89,x=-46+i*6.32
    distantJunk(k,x,z,r(3.6,7.1),waterY)
    if(i%2===0)distantJunk(k,-61+i*.577,11-i*3.92,r(4.44,9.994),waterY)
  }
  // The bow is held by bowline stakes, and planks lead onto the bank.
  for(const [x,z] of [[-10.68,-3.71],[-9.663,3.12],[-14.11,9.22],[7.12,11.91],[11.41,12.72]]){
    tube(m.wood,x,.327,z,.081,.726,.081,.043,0,.131,0x66533c)
    for(let i=0;i<6;i++)tube(m.jute,x-.031,.487+.033*i,z,.102,.03,.102,0,0,.13,0x8c7253)
  }
  cable(-12.43,.775,-4.13,-10.68,.58,-3.71,.17,.018,m.jute,0x84683f)
  cable(-11.448,.68,3.41,-9.663,.486,3.12,.22,.027,m.jute,0xb39669)
  for(let j=0;j<4;j++){
    const z=-1+j*.218
    box(m.wood,-9.995,.287,z,2.84,.073,.21,0,-.05,-.215,k.wood())
    for(const X of [-10.799,-8.748])tube(m.iron,X,.34-(X+9.995)*.216,z,.014,.036,.014)
  }
  solid(-9.995,-.682,2.84,.83,.492,0,'timber')
  // Dock furniture, coils, broken oars and dropped canvas bundles.
  for(let j=0;j<22;j++){
    const x=-9.79+sin(j*2.91)*.069,z=7.26+cos(j*1.64)*.044,w=.412-.009*j
    put(k.wheel,m.jute,x,.042+.018*j,z,w,w,w,H,0,.039*j,0xb69262)
  }
  shaft(m.wood,1.293,.056,5.68,3.15,.091,3.821,.038,0x91683a)
  box(m.wood,1.163,.038,5.781,.787,.052,.177,0,.796,0,0xa68553)
  for(let i=0;i<5;i++)box(m.wood,-4.73+i*.27,.01,8.43,.26,.05,3.641,0,.565,0,k.wood())
  for(const [x,z] of [[3.16,5.81],[-6.044,-5.882],[6.32,-9.027],[10.13,7.12],[-13,-8.29],[14.37,3.273]]){
    const s=r(.63,1.31)
    for(let i=0;i<3;i++){
      put(ball,m.jute,x+.156*i,(.163+i*.172)*s,z,.461*s,.201*s,.244*s,.034,i*.618,.02,0x8b7a56)
      for(const a of [-1,1])put(k.wheel,m.wood,x+.156*i+.195*a*s*cos(i*.618),(.163+i*.172)*s,z-.195*a*s*sin(i*.618),.229*s,.213*s,.207*s,0,H+.618*i,.03,0x745333)
    }
    shadow(x,z,2*s,1.286*s);solid(x+.149,z,.934*s,.68*s,.596*s,0,'sandbag')
  }
  for(let i=0;i<19;i++)grassPatch(-18.12,10-.97*i,2.581,2.28,r(1.17,2.36),29,'reeds')
  for(let i=0;i<18;i++)grassPatch(-19.78+2.26*i,13+r(.24,1.36),3.5,1.469,r(1.47,1.97),29,'reeds',-.21)
  // Fieldworks cut the edge of the field. Earth has been heaped over
  // rough wicker baskets. Remove stakes only where a real path opens.
  for(const [x,z,len] of [[12.28,-5.83,5.42],[18.51,1.34,3.12],[-4,-17.847,3.817],[4,-23.2,4],[12,-18.64,4.18]]){
    for(let j=0;j<len/.23;j++){
      const X=x-len*.5+j*.23,h=r(.912,1.271)
      tube(m.wood,X,.47*h,z,.039,h,.043,r(-.093,.096),0,r(-.063,.052),pick(reed))
      for(let b=0;b<6;b++)shaft(m.wood,X,.171+b*.124,z+(j%2?-.047:.047),X+.233,.154+b*.127,z+(j%2?.047:-.047),.024,pick(reed))
      put(chip,m.rubble,X,.078,z-.345,.397,r(.37,.73),.424,.023,r(0,1),0,0x917248)
    }
    solid(x,z-.12,len,.667,.916,0,'timber')
    grassPatch(x,z+.26,len+.58,1.18,.361,47)
    shadow(x,z,len*1.35,2.41)
  }
  // Low mixed crops between the five footpaths. Scatter their heights
  // so the silhouettes of crouched opponents remain visible.
  for(const s of [-1,1]){
    for(let j=0;j<9;j++){
      const z=-8.77-j*2.73
      for(let a=0;a<2;a++)grassPatch(s*(4+8*a)+r(-.33,.33),z,4.68,2.95,r(.441,.881),37,'spring')
      grassPatch(s*18.81,z,2.7,3.34,1.12,21,'green')
    }
    for(let i=0;i<12;i++)grassPatch(s*r(2.8,16.83),r(-5.1,10),1.2,1.4,r(.16,.44),15,'reeds')
    sack(s*3.364,-2.16,3,3)
    sack(s*12.31,-27.1,4,4)
    trunk(s*3.613,-10.13,2)
    trunk(s*12.046,-10.86)
  }
  // A beam-supported village portal sits at the crest above the beach.
  // Its approach leaves the centre lane open under the original headroom.
  for(const s of [-1,1]){
    const x=3.393*s,z=-14.22
    box(m.wall,x,1.67,z,.599,3.36,.691,0,0,0,0xa0967a)
    box(m.wall,x,.349,z,.941,.734,.96,0,0,0,0x786a55)
    for(const y of [.741,3.08,3.21,3.4])box(m.wall,x,y,z,.784,.131,.794)
    solid(x,z,.921,1.02,3.42)
    shaft(m.wood,x,2.48,z,x-s*1.127,3.496,z,.137,0x6a4528,true)
    grassPatch(x,z,1.996,1.432,.713,31)
  }
  box(m.wood,0,3.52,-14.22,8.324,.285,.561,0,0,0,0x55321a)
  solid(0,-14.22,8.34,1.031,4.372,3.346)
  for(let j=0;j<47;j++){
    const x=-4.21+j*.183,Y=3.584+.113*(x/4.21)**4
    tube(m.dark,x,Y,-14.22,.103,1.39,.104,H,0,0,0x434441)
    if(j%2===0)box(m.wood,x,Y-.189,-14.22,.091,.093,1.51,0,0,0,0x664426)
  }
  sign('渡 口',0,3.226,-13.836,1.665,.513,0,'#3d3530','#ddc598')
  for(let i=0;i<6;i++){
    const z=-40.64-3.6*i
    farm(k,17.51-6.02*i,z,5.843,5.774,.94+i*.076,i%3===1)
    farm(k,39.41-11.3*i,z-15,9.143,6.5,1+i*.128,false)
    if(i%2===0)tree(22.42-7.464*i,z+1,r(7.6,12.1),false,'willow')
  }
  for(const [x,z,w,d,h,dmg] of [[24.34,1.28,8.216,7.186,1,true],[25.35,-8.2,9.774,6.151,1.82,false],
    [25.47,-19.22,10.431,7.51,1.143,false],[-24.86,-17.43,8.17,5.129,1.15,true],
    [-27.2,-26.41,11.43,6.212,1.8,false],[11.4,-35.85,6.02,5.06,1.13,false],
    [-4,-36.6,8.14,6.202,1.61,false]])farm(k,x,z,w,d,h,dmg)
  for(const [x,z,h] of [[18.72,8.711,8.73],[18.853,-5.3,9.6],[-18.763,-11.38,9.158],
      [11.42,-22.911,8.69],[-11.64,-26.115,7.264],[3.47,-31,8.936],[34.28,-24.41,10.6]]){
    tree(x,z,h,true,'willow')
    solid(x,z,.481,.48,3.55,0,'timber')
  }
  for(let j=0;j<40;j++){
    const x=r(-46,63),z=r(-57,-45)
    if(x> -32)tree(x,z,r(5.87,11.38),false,'poplar')
  }
  fire(24.18,1.83,3.73,1.27);fire(-22.41,2.6,-14.94,1.36);fire(-5.61,3.12,-36.4,2.63)
}
export function fleetMats(){
  return {
    deck:new T.MeshStandardMaterial({map:scans.wood_Diffuse,color:0xbe9565,roughness:.75,side:T.DoubleSide,normalMap:scans.wood_nor_gl}),
    ribs:new T.MeshStandardMaterial({color:0x473223,roughness:.74}),
    rim:new T.MeshStandardMaterial({color:0x765031,roughness:.63}),
    sail:new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.968,normalMap:scans.twill_nor_gl,map:scans.jute_Diffuse,
      vertexColors:true,color:0xd5bc8b}),
    cord:new T.MeshLambertMaterial({color:0x413429})
  }
}
// A fair hull is a grid of transverse sections. The waterline narrows
// into both stems. Add overlapped strakes, thwarts, rib heads and a rudder.
export function boat16(k,root,m,sails,near){
  const {put,box,tube,finish}=batches(root),{r}=k
  const axis=new V(),up=new V(0,1,0),q=new T.Quaternion(),rot=new T.Euler()
  function rope(mat,a,b,w=.017){
    axis.set(...b).sub(new V(...a));const L=axis.length()
    rot.setFromQuaternion(q.setFromUnitVectors(up,axis.normalize()))
    tube(mat,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,L,w,rot.x,rot.y,rot.z)
  }
  const pos=[],colors=[],uv=[],idx=[]
  function vertex(x,y,z,u,v,shade){
    pos.push(x,y,z);colors.push(shade,shade*.98,shade*.93);uv.push(u,v)
  }
  const N=near?42:22,M=near?12:6
  const width=t=>1.321*(1-.84*t*t)+.163*t
  const freeboard=t=>.82+.384*t*t-.083*t
  for(let side=0;side<2;side++){
    const sign=side?1:-1
    for(let i=0;i<=N;i++){
      const t=i/N*2-1,z=t*5.41,W=width(t),Y=freeboard(t)
      for(let j=0;j<=M;j++){
        const u=j/M,x=sign*W*sqrt(.017+.983*u),y=Y-(1-u)*1.353
        const at=pos.length/3
        vertex(x,y,z,i*.167,j*.216,.44+.46*u)
        if(i&&j){
          const a=at-M-2,b=at-M-1,c=at-1
          if(side)idx.push(a,c,b,b,c,at)
          else idx.push(a,b,c,b,at,c)
        }
      }
      if(i<N){
        const t2=t+2/N
        rope(m.ribs,[sign*W,Y,z],[sign*width(t2),freeboard(t2),5.41*t2],.065)
        if(near){
          for(let j=1;j<=6;j++){
            const u=j/7,F=sqrt(.017+.983*u)
            rope(m.ribs,[sign*W*F,Y-(1-u)*1.353,z],[sign*width(t2)*F,freeboard(t2)-(1-u)*1.353,5.41*t2],.019)
          }
        }
      }
      if(i%3===0&&near)rope(m.ribs,[sign*.43*W,.012,z],[sign*.971*W,Y+.156,z],.048)
      if(side&&i%3===0)box(m.rim,0,Y-.162,z,W*2-.041,.089,.227)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  const material=m.deck.clone();material.vertexColors=true
  const hull=new T.Mesh(geo,material)
  hull.castShadow=hull.receiveShadow=true;root.add(hull)
  for(let j=-9;j<=9;j++)box(m.deck,0,.241+.041*j*j/81,j*.484,width(j/11)*1.81,.119,.476)
  box(m.ribs,0,.322,4.976,.197,.519,1.512,-.42)
  box(m.deck,0,-.064,5.434,.122,.933,.678,-.291)
  rope(m.rim,[.19,.636,2.56],[1.43,1.619,6.824],.062)
  rope(m.rim,[-1.14,.773,1.16],[1.659,.72,.064],.056)
  if(near){
    for(let i=0;i<14;i++){
      const t=r(-.73,.73)
      put(k.ball,k.m.jute,r(-.61,.51),.57,t*5,.187,.226,.428,.006,r(-P,P),0,r()<.5?0x7b7158:0x998a61)
    }
  }
  let rig
  if(!near){
    put(k.ball,k.m.glow,0,1.263,4.47,.065,.107,.065)
    tube(m.ribs,0,.938,4.47,.021,.724,.021)
  }
  if(sails){
    const height=near?8.949:r(6.568,9.67)
    const F=near?4.117:3.68
    tube(m.ribs,0,height*.53,-1.331,.087,height,.084)
    for(const s of [-1,1]){
      rope(m.cord,[s*1.1,.78,.21],[0,height,-1.33])
      rope(m.cord,[0,height-.11,-1.33],[0,1.17,s*5.24],.024)
    }
    rig=new T.Group();rig.position.set(0,1.422,-1.331)
    rig.rotation.order='YXZ';rig.rotation.y=near?1.898:r(.37,2.89)
    root.add(rig)
    const count=near?38:17,rows=near?36:16
    const A=[],tex=[],C=[],triangles=[]
    const sail=(u,v)=>{
      const x=(u-.079)*F*(1.12-.26*v)
      const y=(height-2.286)*v-.203*u+.533*u*v
      const z=.473*sin(P*u)*(.58+.42*sin(P*v))+.054*sin(P*v*12)
      return [x,y,z]
    }
    for(let i=0;i<=rows;i++)for(let j=0;j<=count;j++){
      const u=j/count,v=i/rows
      const a=A.length/3,[x,y,z]=sail(u,v)
      A.push(x,y,z);tex.push(1.45*u,2.6*v)
      const shade=.63+.29*v+.034*sin(121*u+30*v)+.057*sin(41*u)+.062*cos(v*P*12)
      C.push(shade,shade*.98,shade*.94)
      const tear=near&&(j>count*.84&&i>10&&i<14||j>count*.93&&i%7===0||r()<.014)
      if(i&&j&&!tear)triangles.push(a-count-2,a-count-1,a-1,a-count-1,a,a-1)
    }
    const fabric=new T.BufferGeometry()
    fabric.setAttribute('position',new T.Float32BufferAttribute(A,3))
    fabric.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
    fabric.setAttribute('color',new T.Float32BufferAttribute(C,3))
    fabric.setIndex(triangles);fabric.computeVertexNormals()
    const panel=new T.Mesh(fabric,m.sail)
    panel.castShadow=panel.receiveShadow=true;rig.add(panel)
    const b=batches(rig)
    for(let i=0;i<7;i++)for(let j=0;j<6;j++){
      const a=sail(j/6,i/6),v=sail((j+1)/6,i/6)
      axis.set(...v).sub(new V(...a));const L=axis.length()
      rot.setFromQuaternion(q.setFromUnitVectors(up,axis.normalize()))
      b.tube(m.rim,(a[0]+v[0])/2,(a[1]+v[1])/2,(a[2]+v[2])*.5+.027,.032,L,.032,rot.x,rot.y,rot.z)
    }
    b.finish()
  }
  finish()
  return rig
}
export function distantJunk(k,x,z,h,y){
  const {box,tube,m,r}=k
  box(m.wood,x,y+.273,z,h*1.328,.614,1.811,0,0,0,0x4c3b2e)
  tube(m.wood,x,y+h*.5,z,.069,h,.074)
  const tilt=r(-.219,.21)
  for(let j=0;j<6;j++){
    const u=(j+.5)/6,X=x+h*(.142+u*.052),Y=y+h*(.193+u*.683)
    box(m.jute,X,Y,z,h*(.517-.113*u),h*.124,.057,0,0,tilt*.57,0xb6a682)
    box(m.wood,X,Y+h*.052,z+.031,h*(.563-.112*u),.048,.087,0,0,tilt*.57)
  }
  for(const s of [-1,1]){
    k.shaft(m.wood,x+h*.611*s,y+.591,z,x,y+h,z,.026,0x624323)
    box(m.wood,x+h*.662*s,y+.482,z,.654,.33,1.75,0,0,s*.31,0x5a3b27)
  }
  k.put(k.ball,m.glow,x-.931,y+.951,z,.076,.137,.076)
}
export function farm(k,x,z,w,d,scale,ruined){
  return footprint19(k.root,{x,z,w,d,h:scale*2.873,style:'farm',damaged:ruined},()=>{
  const {m,box,tube,shaft,solid,shadow,r,pick,wood}=k
  const y=scale*2.873,tile=pick([0x565453,0x393934,0x4d4c48]),shade=pick([0xd7d2bb,0xf2e9d8,0xb7b2a6])
  box(m.plaster,x,y*.5,z,w,y,d,0,0,0,shade)
  box(m.brick,x,.351,z,w+.07,.721,d+.08,0,0,0,0x73634b)
  const angle=.374
  for(const s of [-1,1]){
    box(m.dark,x,y+d*.096,z+s*d*.274,w+.693,.19,d*.687,angle*s,0,0,tile)
    for(let i=0;i<w/.321;i++){
      const X=x-.5*w+i*.321
      if(ruined&&X>x)continue
      shaft(m.dark,X,y+d*.211, z,X,y-.059,z+s*(d*.5+.46),.061,0x55514b)
    }
    for(let i=0;i<4;i++){
      const X=x+w*.491*s
      box(m.plaster,X,y+.282+i*.298,z,.291,.43,d*(1-.23*i),0,0,0,shade)
      box(m.dark,X,y+.551+i*.298,z,.377,.088,d*(1-.23*i)+.21,0,0,0,tile)
    }
  }
  box(m.dark,x,y+d*.211,z,w+.936,.295,.37,0,0,0,tile)
  for(let side of [-1,1]){
    const W=side>0?w:d
    for(let j=-1;j<2;j++){
      const X=x+(side>0?j*W*.296:-w*.5-.08),Z=z+(side>0?d*.5+.079:j*W*.28)
      const door=j===0
      box(m.dark,X,door?1.121:1.439,Z,side>0?1.09:.16,door?2.32:1.24,side>0?.15:1.089,0,0,0,0x211a14)
      for(let l=-2;l<=2;l++)box(m.wood,X+(side>0?l*.239:-.091),door?1.141:1.44,Z+(side>0?.087:l*.237),side>0?.052:.078,door?2.324:1.348,side>0?.078:.052,0,0,0,0x64472a)
    }
  }
  if(z> -38)solid(x,z,w,d,y)
  shadow(x,z,w*1.4,d*1.55)
  })
}
