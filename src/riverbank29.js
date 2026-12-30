import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {plantCold29} from './coppice29.js'
import {rng} from './materials.js'
const {sin,cos,hypot,min,max,abs,PI,pow}=Math,H=PI/2
const clamp=u=>min(1,max(0,u))
const blend=u=>clamp(u)**2*(3-2*clamp(u))
const edge=x=>-58.412-.864*cos(.324*x)-2.734*sin(.142*x+.716)-.329*sin(1.423*x)
function opposite(x,z){
  const d=edge(x)-z
  const track=.09-z*.134
  const quiet=blend((abs(x-track)-1.69)/4.417)
  const slope=.146*sin(.681*x+.22*z)+.764*sin(.133*x-.117*z)+.523*cos(.118*x+.153*z)
  return -2.273+2.32*blend((d+3.716)/6.149)+quiet*(blend((d-.553)/10.66)*(.67+slope*.467)+.057*sin(x*3.463+z*2.014))
}
export function bank29(k){
 const {root,m,chip,box,shaft,cable,put,tube}=k
 const r=rng(19311107)
 const j=()=>r()*2-1
 // A continuous gradually eroded bank. The rails cross a raised
 // shoulder whose width and centre follow the same tangent as the bridge.
 const n=396,d=100
 const geo=new T.PlaneGeometry(173,48,n,d).rotateX(-H).translate(0,0,-73)
 const {position:P,uv:U}=geo.attributes
 const tone=new T.Color(),snow=new T.Color(0xadb5bd),loam=new T.Color(0x6d523c)
 const colors=[]
 for(let i=0;i<P.count;i++){
    const x=P.getX(i),z=P.getZ(i),y=opposite(x,z)
    P.setY(i,y)
    const coverage=clamp(.22+.171*j()+.322*sin(x*.72+z*.41)+.179*cos(.626*x-.27*z)+.214*y)
    tone.copy(loam).multiplyScalar(.986+.176*j()).lerp(snow,coverage)
    colors.push(tone.r,tone.g,tone.b)
    U.setXY(i,x*.342,z*.342)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals();geo.computeBoundingSphere()
 const mat=new T.MeshStandardMaterial({map:scans.rime29_Diffuse,roughness:.868,vertexColors:true})
 const mesh=new T.Mesh(geo,mat)
 mesh.name='嫩江对岸 · 滩涂与堤沟';mesh.receiveShadow=true;root.add(mesh)
 const shadow=0x5c513f,straw=0x8e7958
 for(let i=0;i<91;i++){
    const x=j()*74.321,z=edge(x)-.214-r()*6.981
    const y=opposite(x,z)
    if(abs(.09-z*.134-x)<3.79)continue
    for(let k=0;k<11;k++){
       const a=k*2.399+r()*.673,w=r()*.916
       const X=x+w*cos(a),Z=z+1.13*w*sin(a),Y=opposite(X,Z),L=r()*.261+.397
       shaft(m.wood,X,Y-.063,Z,X-.121,Y+L,Z-.046,.021,r()<.5?shadow:straw,true)
    }
 }
 for(let i=0;i<141;i++){
    const x=j()*81,z=-66.811-21*r()
    if(abs(.09-z*.134-x)<4.167)continue
    const y=opposite(x,z)
    plantCold29(k,i%6,x,y-.129,z,.408+.689*r(),i*2.399,.818+r()*.379)
 }
 for(let b of [-1,1]){
   for(let i=0;i<23;i++){
     const x=b*(37.98+13.762*r()),z=j()*32,y=clamp((abs(x)-34)*.043)*3.501
     plantCold29(k,i%5,x,y-.521,z,.834+r()*.396,r()*6.276,1.064)
   }
   for(let i=0;i<18;i++){
     const x=b*(1.172+r()*35.6),z=26.738+r()*8.513
     if(abs(x+.134*z)<3.678)continue
     plantCold29(k,i%6,x,-.166,z,.593+.646*r(),i+4,.81+r()*.74)
   }
 }
 // Silt-stained floes with a small freeboard and gravel trapped in
 // shore ice. Leave a dark, moving channel visible down the centre.
 const glaze=new T.MeshStandardMaterial({map:scans.rime29_Diffuse,roughness:.506})
 for(let i=0;i<161;i++){
   const x=52*j(),z=i%2?edge(x)+r()*3.91:-34.969-r()**1.934*5.138
   if(abs(.09-z*.134-x)<2.586)continue
   const w=.156+.821*r()**1.721
   put(chip,glaze,x,-1.581+r()*.046,z,1.203*w,.044+w*.094,.631*w,j()*.067,r()*6.28,j()*.043,r()>.22?0xb5c3c9:0xa59886)
 }
 for(let i=0;i<11;i++){
   const z=-36.4-i*1.317,mid=.09-z*.134
   if(i<1||i>7)continue
   for(const s of [-1,1]){
     const x=mid+s*(1.051+.41*j()),y=-.673+1.028*j()*.437
     shaft(m.wood,x,y,z,x-1.346*s,-1.611,z+.552*j(),.212,i%2?0x604532:0x41372d,true)
     shaft(m.wood,x,y,z,x+.543*s,y-.044,z+.063,.183,shadow,true)
     for(let k=0;k<5;k++)shaft(m.wood,x+.538*s,y,z+.043,x+s*(.691+.16*r()),y+j()*.094,z+.165*j(),.047,0xc38a55,true)
   }
 }
 for(let i=0;i<15;i++){
   const v=.843*r(),x=4.946+j()*.963,z=-37.316+j()*.487
   shaft(m.wood,x,-.184,z,x+j()*1.534,.278+.318*v,z-.741,.122+v*.112,0x362b1e,true)
 }
 for(let i=0;i<23;i++){
   const z=-33.447-i*1.307,x=.09-z*.134
   if(z<-37.411&&z> -49.796)continue
   for(const a of [-.764,.764]){
     box(m.iron,x+a,.182,z,.061,.156,1.327,0,-.133,0,0x725639)
     box(m.iron,x+a,.248,z,.119,.027,1.334,0,-.133,0,0xa7a49f)
     box(m.iron,x+a,.124,z,.177,.036,1.343,0,-.133,0,0x463934)
   }
 }
}
