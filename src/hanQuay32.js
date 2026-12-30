import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {hanging30} from './taiStalls30.js'
const {sin,cos,abs,min,max,hypot,PI}=Math,H=PI/2
const timber=0x825837,rust=0x826142,tar=0x44372c,rope=0xbc9561,steel=0x534c47
// The mooring slots outside the east edge leave the steamer and its
// upstream route undisturbed. Use the river surface's four clock phases
// at bow, stern, both gunwales. Ropes remain on the old mooring posts.
function moor32(k){
  const {site,rod,art}=k
  const clock=site.root.children.find(n=>n.material?.uniforms?.time17)?.material.uniforms.time17||site.breeze27
  const entries=[[24.633,7.686,.076,.893,0xe0c199],[25.391,-4.022,-.091,.967,0xcfc8ab],[24.879,-16.206,.063,.889,0xd0b281],[24.732,-28.269,-.014,.949,0xbda17c]]
  const pose=new T.Object3D()
  const model=prop19('sampan27'),mesh=new T.InstancedMesh(model.g,model.mat,entries.length)
  mesh.name='漢口外泊 · 等候過駁的篷船'
  mesh.castShadow=mesh.receiveShadow=true
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const water=(x,z,t)=>-.58+.38*(.064*sin(x*.471+z*.821+t*2.35)+.046*sin(x*1.16-z*.338+t*2.77)+.023*sin(x*1.913+z*1.518-t*3.09)+.014*sin(z*3.13-x*1.302+t*3.75))
  for(const [i,[x,z,a,r,col]]of entries.entries()){
    mesh.setColorAt(i,new T.Color(col))
    for(const b of [-1,1]){
      const Z=11-4.22*Math.round((11-z-b*3.641)/4.22)
      let start=[19.899,1.02,Z]
      const X=x-.483+b*3.73*sin(a),T=z+b*3.737*r
      for(let j=1;j<=11;j++){
        const f=j/11,end=[19.899+f*(X-19.899),1.02-.972*f-1.121*f*(1-f),Z+f*(T-Z)]
        rod(null,start,end,.018,'oak',rope);start=end
      }
    }
  }
  let time=NaN
  function float(){
    const t=clock.value
    if(time===t)return
    time=t
    for(let j=0;j<entries.length;j++){
      const [x,z,a,r]=entries[j]
      const b=water(x,z+2.869*r,t),s=water(x,z-2.869*r,t)
      const l=water(x-.868*r,z,t),e=water(x+.868*r,z,t)
      pose.position.set(x,(b+s+l+e)*.25-.211*r,z)
      pose.rotation.set((s-b)/5.738,a+.011*cos(.16*t+j),(e-l)/1.736,'YXZ')
      pose.scale.setScalar(r);pose.updateMatrix()
      mesh.setMatrixAt(j,pose.matrix)
    }
    mesh.instanceMatrix.needsUpdate=true
  }
  float()
  mesh.onBeforeRender=float;mesh.onBeforeShadow=float
  mesh.computeBoundingSphere();mesh.boundingSphere.radius+=.207
  site.root.add(mesh)
  art.berth={entries,mesh,float}
}
function hook32(k,x,z){
  const {item,draw,box,rod,plate,foothold,load,art}=k
  const y=3.636
  const beam=item('chainBeam32',x,y,z,4.221,.246,.37,'oak',1.475)
  const legs=[]
  for(const a of [-1,1]){
    const X=x+a*1.881
    const f=foothold(X,z,y,false);legs.push(f)
    rod(f.leg,[X,y-.881,z],[X-a*.836,y+.012,z],.084,'oak',timber,true)
    box(beam,'oak',x,y+.121,z+a*.086,4.243,.213,.156,timber)
    for(let i=0;i<8;i++)box(beam,'oak',X+.032*(i-3.5),y+.124,z,.023,.248,.369,rope)
  }
  load(beam,legs)
  beam.shade27=[x,z,2.241,.244,.817,88,52,41]
  const X=x+.634
  const drum=item('chainSheave32',X,y-.433,z,.467,.428,.341,'steel',.689,beam)
  draw(drum,'tube','zinc',X,y-.251,z,.214,.246,.212,steel,H)
  for(const s of [-1,1]){
    box(drum,'oak',X,y-.146,z+.137*s,.151,.561,.044,timber)
    draw(drum,'tube','steel',X,y-.211,z+.167*s,.024,.097,.026,rust,H)
  }
  const sling=item('chainCradle32',X,.377,z,1.784,1.218,1.193,'oak',.872,drum)
  for(let j=-3;j<=3;j++)box(sling,'oak',X,.469,z+j*.164,1.764,.149,.159,j%2?timber:0x6e4f36)
  for(let j=0;j<4;j++)box(sling,'oak',X,.674+.234*j,z,1.594,.224,1.033,j%2?0x855536:0x8c6345)
  for(const s of [-1,1]){
    box(sling,'zinc',X+s*.467,1.011,z,.074,.946,1.071,steel)
    for(const b of [-1,1])rod(sling,[X+s*.849,.479,z+b*.537],[X+.062*s,2.143,z+.046*b],.019,'oak',rope)
    for(let i=0;i<14;i++)draw(sling,'rim','steel',X+s*.169,2.162+i*.083,z,.043,.067,.047,rust,0,i%2?H:0)
  }
  draw(sling,'rim','steel',X,2.143,z,.191,.088,.09,steel)
  plate(sling,'機件',X,1.117,z+.568,.681,.271)
  const loose=item('redSignal32',x-1.068,y-.081,z,.813,.079,.124,'oak',.451,beam)
  box(loose,'oak',x-1.069,y-.037,z,.812,.073,.097,tar)
  const pennant=hanging30(k,loose,x-1.067,y-.061,z,.773,1.89,0xaa3326,0,true)
  pennant.mesh.name='漢口 · 上水船的紅布條'
  art.hook={beam,drum,sling,loose,legs}
}
function rack(k,x,z,sign){
  const {item,draw,box,rod,rand,site,art}=k
  const y=z< -12.58?.047:site.y27(x,z)
  const foot=item('dockStock32',x,y,z,2.589,.27,1.287)
  for(let j=-1;j<=1;j++)box(foot,'oak',x+j*1.041,y+.091,z,.15,.184,1.281,tar)
  for(let i=-4;i<=4;i++)box(foot,'oak',x,y+.217,z+.144*i,2.586,.09,.138,i%2?timber:0x957144)
  const stack=[]
  for(let i=0;i<3;i++){
    const X=x+(i-1)*.803
    const q=item('oilCask32',X,y+.27,z,.741,1.174,.756,'steel',1.038,foot)
    stack.push(q)
    draw(q,'tube','zinc',X,y+.851,z,.361,1.149,.361,i===sign?0x945b37:0x4e5954)
    for(const h of [.303,.607,1.041,1.376])draw(q,'tube','steel',X,y+h,z,.376,.049,.376,0x886854)
    draw(q,'tube','steel',X+.194,y+1.441,z-.054,.064,.053,.064,steel)
    for(let j=0;j<6;j++)draw(q,'tube','steel',X+.368*sin(j*PI/3),y+.63,z+.368*cos(j*PI/3),.019,.031,.016,rust,H,j*PI/3)
  }
  art.loads.push({foot,stack})
}
export function quay32(k){
  const {set,bank,gravel,plate,item,box,draw,rod,art}=k
  moor32(k)
  hook32(k,4.256,-5.027)
  rack(k,-4.772,-14.083,1)
  rack(k,4.376,-21.828,0)
  set('bollard32',-4.016,-29.847,.083)
  set('bollard32',4.173,-29.629,-.099)
  set('tricycle32',-3.062,3.245,-.109)
  set('quaybitts30',4.314,3.627,-.093,.963)
  set('marline27',2.547,3.423,.173)
  set('tricycle32',11.986,-25.018,.096,.926)
  set('quaycapstan30',-12.287,-25.539,.033)
  set('mendstool30',-11.526,-14.058,.131)
  set('quaygrain30',4.191,-13.412,-.099)
  set('eelcreel30',-4.091,-21.598)
  set('quayledger30',-12.541,-6.201,.135,.917)
  set('fishyoke30',11.981,-6.675,.096)
  set('reedcoat30',14.483,-1.188,-H,.921)
  set('oarbench30',-14.621,-1.477,H,.89)
  set('casks27',12.559,-18.111,.033,.831)
  set('portage27',5.076,-27.573,.112,.921)
  set('supply27',-2.327,-23.882,H,.903)
  set('hamper27',-2.287,-20.614)
  set('marline27',-4.291,-2.891)
  gravel(-4.362,2.373,4.37,3.576,39,true)
  gravel(3.622,-7.239,4.672,2.313,41,true)
  gravel(-4.196,-22.737,4.168,4.71,42,true)
}
