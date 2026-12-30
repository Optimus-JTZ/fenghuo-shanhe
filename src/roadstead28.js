import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {rng} from './materials.js'
const {cos,sin,PI,abs,max,min,hypot}=Math,H=PI*.5
// Sailing and moored vessels use the two terms of the actual water
// vertex displacement. Pitch samples the keel, roll samples the beam.
export function skiff28(k,x,z,a,ashore){
  for(let j=0;j<20;j++){
    k.wood()
    if(j===4||j===10||j===15)k.wood()
  }
  const site=k.root.userData.site19
  const boat=prop19('skiff28')
  const angle=a-H,S=sin(angle),C=cos(angle)
  if(ashore){
    if(site)site.beach28={x,z,angle}
    else k.put(boat.g,boat.mat,x,.022,z,1,1,1,0,angle)
    k.shadow(x,z,2.84,6.013)
    return
  }
  if(k.id!=='coast22'){
    k.put(boat.g,boat.mat,x,-1.431,z,1,1,1,0,angle)
    return
  }
  const rig=prop19('jack28')
  if(!k.boats28){
    const make=(o,n,label)=>{
      const m=new T.InstancedMesh(o.g,o.mat,n);m.name=label
      m.castShadow=m.receiveShadow=true
      m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      m.frustumCulled=false;m.count=0;k.root.add(m);return m
    }
    const hull=make(boat,10,'潮间 · 木船'),sail=make(rig,10,'潮间 · 桅帆')
    const data=k.boats28=[]
    const pos=new T.Object3D()
    const wave=(x,z,t)=>.071*sin(x*1.97+.482*z+t*.77)+.028*cos(z*6.21-t*1.14)
    let last=NaN
    k.updates.push(t=>{
      if(t===last)return
      last=t
      for(const row of data){
        const {x,z,angle,C,S,f,kid,i}=row
        const bow=wave(x-2*S*f,z-2*C*f,t),stern=wave(x+2*S*f,z+2*C*f,t)
        const left=wave(x-.681*C*f,z+.681*S*f,t),right=wave(x+.681*C*f,z-.681*S*f,t)
        const roll=(right-left)*.44+.023*cos(t*.822+i*.567)
        const pitch=(bow-stern)*.181
        pos.rotation.set(pitch,angle+.022*sin(.315*t+i),roll,'YXZ')
        pos.position.set(x,-1.232-.229*f+.213*(bow+stern+left+right),z)
        pos.scale.setScalar(f);pos.updateMatrix()
        hull.setMatrixAt(i,pos.matrix)
        if(kid>=0)sail.setMatrixAt(kid,pos.matrix)
      }
      hull.instanceMatrix.needsUpdate=sail.instanceMatrix.needsUpdate=true
    })
    k.launch28=(x,z,angle,sheet,f,color)=>{
      const i=hull.count++,kid=sheet?sail.count++:-1
      data.push({x,z,angle,C:cos(angle),S:sin(angle),f,kid,i})
      hull.setColorAt(i,new T.Color(color))
      if(sheet)sail.setColorAt(kid,new T.Color([0x958675,0xd4c299,0xe1e1d7,0xb6986d][kid%4]))
    }
  }
  const i=k.boats28.length
  // The centre berth must stay clear of the wooden jetty.
  if(i===2){x+=2.31;z-=2.41}
  k.launch28(x,z,angle,i===0||i===3,[1.217,.967,.889,1.137][i],[0xdfb888,0xa8c5d4,0xdab587,0xffffdb][i])
  if(i===3){
    for(const r of [[-9.106,-52.73,.918,1,1.242,0xdfe3d7],[25.08,-48.642,.753,1,.977,0x96a486],
      [-31.452,-45.752,-.385,0,1.446,0xb6a783],[14.38,-63.372,-1.102,1,1.396,0xbea577]])k.launch28(...r)
  }
}


export function burn28(k,x,z,size){
  const {box,put,m,fire,chip,shaft,shadow}=k
  const r=rng(72406+(x-z)*5133)
  // Burnt rafters and fallen clay actually meet the ground. Keep the fire
  // seat on the heap instead of centring an effect a metre above bare turf.
  const R=size*.77
  for(let j=0;j<87;j++){
    const a=6.28*r(),u=1.491*r()**.796
    const X=x+u*cos(a)*R,Y=max(.012,.241*(1.-u))+r()*.106,Z=z+.727*u*sin(a)*R
    const s=(.098+r()*.219)*(1.31-.463*u)
    put(chip,m.rubble,X,Y,Z,1.317*s,.868*s,s,r(),a,r(),[0x3b302b,0x422f21,0x746557,0x75665c][j%4])
  }
  for(let j=0;j<11;j++){
    const a=r()*PI
    const dx=cos(a)*R,dz=sin(a)*R
    const y=.113+.036*j
    shaft(m.wood,x-dx,y-.021,z-dz,x+dx,y+.278,z+dz,.112+j*.009,j%2?0x30251c:0x4b3829,true)
    shaft(m.dark,x-dx,y-.024,z-dz,x+dx*.774,y+.272,z+dz*.774,.135,0x261b14,true)
  }
  for(let j=0;j<17;j++){
    const a=r()*PI*2,u=r()*.561
    box(m.glow||m.lit,x+u*sin(a),.176+r()*.181,z+u*cos(a),.037,.021,.207,0,a,r()*.916,0xf9470d)
  }
  shadow(x,z,R*3.872,R*3.117,.011)
  fire(x,.219,z,size)
}
export function coastBackdrop28(k){
  const {id,m,box,shaft,tube,cable,chip,put}=k
  const r=rng(178831+k.index)
  const sea=id==='coast22'
  // Staggered field boundaries and shelterbelts in the space between
  // occupied houses and the next row. They stop at the beach.
  for(const side of [-1,1]){
    const rear=side>0?2.014:1.871
    for(let k=0;k<8;k++){
      const x=side*(3.071+k*2.808)
      const z=25.626+.218*sin(x*.852)
      if(k===3||k===6||k===1&&side<0)continue
      const start=.723+.242*r()
      for(let i=0;i<15;i++){
        const u=x+side*(i-7)*.188
        const h=start+.118*sin(u*2.21)+r()*.201
        box(m.wood,u,h*.454,z,.141,h,.066,0,.072*sin(u),r()*.129-.064,i%2?0x856446:0x6e503a)
      }
      for(const y of [.187,.622])box(m.wood,x,y,z-.077,2.823,.076,.058,0,0,.026*sin(x),0x5a402a)
    }
    for(let j=0;j<12;j++){
      const z=-29.714+4.876*j,x=side*(29.4+.81*sin(j*1.34))
      if(j===3||j===6||j>9&&side>0)continue
      const h=1.186+1.096*r()
      box(m.wall,x,h*.5-.133,z,.341,h,4.936,0,0,0,0x99846a)
      box(m.wall,x,h-.091,z,.441,.151,4.902,0,0,0,0x716358)
      box(m.brick,x,h*.51,z+2.135,.508,h*1.03,.555,0,0,0,0x996447)
      for(let i=0;i<6;i++)box(m.wall,x,h-.019,z-1.949+i*.803,.472,.103,.786,0,0,0,0x796958)
    }
  }
  if(!sea)return
  // The breakwater is rock through the full waterline, including the
  // underwater toe, with storm poles and hauled nets beyond the last path.
  for(const s of [-1,1]){
    for(let i=0;i<132;i++){
      const a=r()*6.28,b=r()**.638
      const x=(s>0?9.803:-7.18)+s*(.223*i+.891*cos(a)*b)
      const z=-36.162+.315*sin(.823*x)+1.845*b*sin(a)
      const v=.486+.79*r()
      put(chip,m.rubble,x,-.89+.35*r()-.184*b,z,v,v*(.786+.427*r()),v*1.176,r(),a,r(),[0x72635c,0x716f65,0x8b7b61][i%3])
    }
    for(let k=0;k<2;k++){
      const x=s*(9.422+8.416*k)
      for(let j=0;j<4;j++){
        const X=x+s*j*1.967,y=1.183+.231*cos(X*1.435)
        tube(m.wood,X,.474,-33.567,.072,y+.539,.081,0,.061,.051*sin(X),0x6e4d34)
        if(!j)continue
        const A=X-s*1.967,Y=1.183+.231*cos(A*1.435)
        cable(A,Y,-33.567,X,y,-33.567,.311,.016,m.wood,0xb48851)
        for(let l=0;l<19;l++){
          const f=l/19,u=A+f*(X-A),B=Y+f*(y-Y)-1.247*f*(1-f)
          tube(m.wood,u,B-.086,-33.567,.034,.087,.029,0,0,.143,l%4?0x88653d:0x96522d)
        }
      }
    }
  }
}


// Individual yard pieces, so the moored hull is never hit-tested as
// scenery and the boat under repair doesn't inherit the mast collider.
export function fishery28(work){
  const {ctx,site,rand,place,bank,stats,draw,box,rod}=work
  const {x,z,angle}=site.beach28
  const at=place('skiff28',x,z,angle,1,{base:.027,force:1.292,mask:[0,0,-.032,1.745,5.851,.717],rad:.01})
  const pulled=place('mould28',12.481,-2.601,.012,1,{pad:.14,rad:.73})
  const stern=place('skiff28',-12.043,-23.816,.153,.97,{force:1.33,mask:[0,0,-.03,1.743,5.813,.784],rad:.979})
  if(stern){
    const o=prop19('reef28')
    const q=ctx.addPart(ctx.rect(stern.x-.113,stern.q.box.max.y+.001,stern.z-.643,.125,4.23-stern.q.box.max.y,.13),'iron','oak',0x805839,.531,stern.q)
    draw(q,o.g,o.mat,stern.x,stern.y+.018,stern.z,.972,.97,.972,0xdfd7c1,0,.153)
    q.model='reef28';q.open28=true
    stats.pieces.push(q)
    site.apron28.rig={hull:stern.q,mast:q}
    const a=stern.q
    for(let j=-1;j<=1;j++){
      const Z=stern.z+j*1.762
      const x=stern.x+(Z-stern.z)*.156
      box(a,'oak',x,.047,Z,2.024,.111,.091,j%2?0x7b623d:0x604730,0,.153)
    }
  }
  bank(-14.686,-24.502,true,6.648,.781)
  bank(14.536,-.395,true,6.28,.661)
  place('traps28',10.16,1.91,-.036,.854)
  place('marline27',12.187,1.376,-.318,.941)
  place('traps28',-11.638,-18.537,.318,1)
  place('traps28',-6.888,22.983,-1.18,.869)
  place('fishrack27',-13.939,23.361,0,.893)
  place('caulk28',9.897,-3.138,H,.814)
  place('fishrack27',4.061,-26.892,H,.842)
  place('fishrack27',-11.995,-29.144,-H,.906)
  place('casks27',12.116,-14.681,.033,.818)
  place('traps28',-10.983,9.965,.214,1)
  if(pulled){
    site.shade27.push([pulled.x,pulled.z,1.038,2.792,.953,134,126,67])
    for(const s of [-1,1]){
      const q=pulled.q,X=pulled.x+1.061*s
      for(const j of [-1,1]){
        rod(q,[X,.188,pulled.z+1.791*j],[X,.142,pulled.z],.038,'oak',0x725132)
      }
    }
  }
}
