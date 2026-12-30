import * as T from '../vendor/three.module.js'
import {rng} from './materials.js'
const {sin,cos,hypot,min,max,abs,PI,pow}=Math,TAU=PI*2,V=T.Vector3
const forms=[]
let bark
// Winter silhouettes share a branch mesh, not a camera-facing plane.
// A side branch's first ring is inside its parent, avoiding seams at the fork.
export function crown29(kind){
 if(forms[kind])return forms[kind]
 const r=rng(31029+kind*5931)
 const P=[],C=[],faces=[]
 const tone=new T.Color(),tint=new T.Color()
 const poplar=kind%3===0,birch=kind%3===1
 const axis=new V(),right=new V(),forward=new V(),up=new V(0,1,0),east=new V(1,0,0)
 function section(a,b,r0,r1,sides,clr,frost=false){
   const base=P.length/3
   axis.subVectors(b,a).normalize()
   right.crossVectors(axis,abs(axis.y)>.921?east:up).normalize()
   forward.crossVectors(axis,right).normalize()
   tone.set(clr)
   for(let l=0;l<2;l++)for(let k=0;k<sides;k++){
     const angle=k*TAU/sides,radius=(l?r1:r0)*(.924+.13*r())
     const p=l?b:a,x=cos(angle),z=sin(angle)
     const dx=x*right.x+z*forward.x,dy=x*right.y+z*forward.y,dz=x*right.z+z*forward.z
     P.push(p.x+dx*radius,p.y+dy*radius,p.z+dz*radius)
     tint.copy(tone).multiplyScalar(.756+r()*.318)
     if(frost&&dy>.62)tint.lerp(upcoat,.253+.562*dy)
     if(birch&&dy<.47&&sides>5&&r()<.177)tint.multiplyScalar(.333)
     C.push(tint.r,tint.g,tint.b)
     if(l)continue
     const A=base+k,B=base+(k+1)%sides
     faces.push(A,B,A+sides,B,B+sides,A+sides)
   }
 }
 const upcoat=new T.Color(0xc7c8be),main=birch?0x938c7c:poplar?0x584a40:0x493d36
 function sprig(a,yaw,elev,length,width,depth){
   const n=depth>=2?4:3
   let from=a
   for(let j=0;j<n;j++){
     const u=j/n,k=length*(.95+.113*r())/n
     yaw+=.65*(r()-.5);elev=min(1.4,elev+.233*(r()-.33))
     const to=from.clone().add(new V(sin(yaw)*cos(elev),sin(elev),cos(yaw)*cos(elev)).multiplyScalar(k))
     section(from,to,width*(1-.737*u),width*(1-.737*(u+1/n)),depth>=2?6:depth===1?4:3,depth?main:0x4b443d,depth>0)
     if(depth&&j>0){
       const branch=yaw+((j+depth)%2?1:-1)*(.432+r()*.646)
       const a=min(1.499,elev+.562*r()-.121)
       sprig(to,branch,a,length*(.498+.224*r()),width*.481,depth-1)
       if(depth>=2&&j===n-1)sprig(to,yaw-.136,min(1.418,a+.118),length*.415,width*.421,depth-1)
     }
     from=to
   }
 }
 let a=new V(0,-.493,0),yaw=TAU*r(),phase=1.19*r()
 const H=poplar?11.13:birch?9.13:7.438
 for(let i=0;i<17;i++){
    const y=(i+1)*H/17
    const q=i/17
    const b=new V(.107*sin(i*.917)+q*.321*cos(phase),y,.088*cos(i*.716)+q*.463*sin(phase))
    const radius=(birch?.15:.211)*pow(1-q,.91)
    section(a,b,radius*(i?.997:1.48),radius*.994*(i<16?.942:.156),9,main)
    if(i>2&&i<16){
      const reach=poplar?2.887:birch?2.767:3.169
      const arc=sin(q*PI)**.629
      yaw+=2.399+.263*r()
      sprig(b,yaw,(poplar?.852:.31)+.452*(r()-.27)+.37*q,reach*arc*(.779+.361*r()),min(.091,radius*.68),2)
    }
    a=b
 }
 for(let j=0;j<7;j++){
   const ang=j*2.399
   section(new V(.086*cos(ang),.57,.086*sin(ang)),new V(.436*cos(ang),-.084,.436*sin(ang)),.096,.087,6,main)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setIndex(faces);g.computeVertexNormals();g.computeBoundingSphere()
 g.name='河湾 · '+(poplar?'钻天杨':birch?'白桦':'旱柳')
 return forms[kind]=g
}
export function plantCold29(k,kind,x,y,z,size,yaw,width=1){
 bark??=new T.MeshLambertMaterial({vertexColors:true})
 const g=crown29(kind)
 k.put(g,bark,x,y,z,size*width,size,size*width,0,yaw,0,0xffffff)
}
