import * as T from '../vendor/three.module.js'
import {apron28} from './apron28.js'
import {id29} from './railcar29.js'
import {masonry29,cutStone29} from './mason29.js'

const {sin,cos,sqrt,PI,abs,max,min,ceil,hypot,asin}=Math,H=PI/2
const pitch=9.38,span=pitch*.5,R=3.656,outer=4.296,course=4.174,deck=9.027,depth=3.931
const sections=9,dw=pitch/sections
const toe=u=>sqrt(max(0,R*R-u*u)),arch=u=>course+toe(u)
const stone=[0xbaa888,0xa69274,0xa49376,0xbeb09a,0xc8ae96,0xd5ba95,0xc7b68d]
const rings=new Map()
function extrude(key,points,d,b=.0095){
 if(rings.has(key))return rings.get(key)
 const shape=new T.Shape()
 shape.moveTo(...points[0])
 for(let i=1;i<points.length;i++)shape.lineTo(...points[i])
 shape.closePath()
 const g=new T.ExtrudeGeometry(shape,{curveSegments:3,steps:1,depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1})
 g.translate(0,0,b-.5*d)
 g.computeBoundingBox();g.computeBoundingSphere()
 rings.set(key,g)
 return g
}
// Vertical strips are closed on all six sides. Their lower boundary follows
// a true circular arch, including the nearly vertical face at the spring.
function spandrel(i){
 const left=i*dw-span,right=left+dw
 const pts=[[left+.009,deck-.009],[right-.009,deck-.009]]
 if(right>R)pts.push([right-.009,course+.01])
 const a=asin(min(1,max(-1,(right-.009)/R))),b=asin(min(1,max(-1,(left+.009)/R)))
 const n=ceil((a-b)/.052)
 for(let j=0;j<=n;j++){
   const f=a+(b-a)*j/max(1,n)
   pts.push([R*sin(f),course+R*cos(f)+.012])
 }
 if(left< -R)pts.push([left+.009,course+.01])
 return extrude('arch'+i,pts,depth*.5,.009)
}
// The wedge is instanced around the spring. Its bevel catches light on
// each of the exposed edges, including those on the soffit.
function voussoir(n,keystone,lower=R,upper=outer){
 const half=H/n-.004,r=keystone?lower-.137:lower,t=keystone?upper+.166:upper
 const pts=[]
 for(let i=-2;i<=2;i++)pts.push([r*sin(half*i*.5),r*cos(half*i*.5)])
 for(let i=2;i>=-2;i--)pts.push([t*sin(half*i*.5),t*cos(half*i*.5)])
 return extrude('w'+[n,keystone,lower,upper],pts,.191,.011)
}
function intersects29(box,x){
 // Check the cylinder cut-out after the broad phase. The ray may enter
 // the empty bore at the front, then hit the soffit halfway across.
 box.surfaceTrace=(ray,hit)=>{
   const u=hit.x-x,v=hit.y-course
   if(u*u+v*v>R*R-.000001)return true
   const a=ray.direction.x,b=ray.direction.y,c=a*a+b*b
   if(c<.0000001)return false
   const t=(sqrt(max(0,(u*a+v*b)**2+c*(R*R-u*u-v*v)))-u*a-v*b)/c
   hit.addScaledVector(ray.direction,t)
   return hit.x>box.min.x-.000001&&hit.x<box.max.x+.000001&&hit.y>=course-.000001&&hit.y<deck+.000001&&hit.z>box.min.z-.000001&&hit.z<box.max.z+.000001
 }
}
function loadPart(work,key,x,y,z,w,h,d,tough,m='slate'){
 const {ctx}=work
 const q=ctx.addPart(ctx.rect(x,y,z,w,h,d),'iron',m,m==='steel'?0x594c3c:0x928168,tough)
 q.model=key;q.laminated28=m!=='oak'
 return q
}
function solidPier(work,x,z,real){
 const {ctx,box,draw,rand,site}=work,wall=masonry29()
 const w=2*(span-R),d=depth+.077
 const leg=[],roots=[],upper=[],cap=real?loadPart(work,'piercap29',x,3.811,z,w+.237,course-3.811,d+.562,2.722):null
 for(let j=0;j<3;j++){
   const Z=z+(j-1)*d/3
   const f=real?loadPart(work,'pierbase29',x,-.038,Z,w+.256,.628,d/3,3.4):null
   const l=real?loadPart(work,'piershaft29',x,.591,Z,w,1.604,d/3,2.461):null
   const u=real?loadPart(work,'piercrown29',x,2.196,Z,w,1.609,d/3,2.597):null
   if(real){
     roots.push(f);leg.push(l);upper.push(u)
     f.carries27=[l];l.carries27=[u];u.pierLoad27={legs:upper,base:cap}
   }
   box(f,wall,x,.219,Z,w+.263,.552,d/3,0xc8b69b)
   box(f,cutStone29(),x,.536,Z,w+.226,.111,d/3,0x95795c)
   for(const [q,y]of [[l,.591],[u,2.196]]){
     box(q,wall,x,y+.805,Z,w,1.611,d/3,j%2?0xc0a78b:0xdac5a3)
     for(const s of [-1,1])for(let k=0;k<5;k++){
       if(j===1&&k%3!==2)continue
       const X=x+s*(w*.5-.089),Z0=Z+(j-1)*.381
       box(q,cutStone29(),X,y+.161+k*.322,Z0,.244,.311,.466+(k%2?.318:0),stone[~~(rand()*7)])
     }
   }
 }
 for(const s of [-1,1]){
   for(let row=0;row<10;row++){
     const y=.604+.321*(row+.5),q=(row<=4?leg:upper)[s+1]||null
     const blocks=row%2?3:4
     for(let i=0;i<blocks;i++){
       const W=(w+.076)/blocks
       box(q,cutStone29(),x+W*(i+.5-.5*blocks),y,z+s*(d*.5+.052),W-.016,.308,.186+rand()*.041,stone[(i+row+(s===1?1:3))%7])
     }
   }
   const q=roots[s+1]||null
   for(let j=0;j<3;j++)box(q,cutStone29(),x,.086+j*.166,z+s*(d*.5+.295),w+.138-.186*j,.158,.966-.189*j,stone[j+2])
 }
 for(let j=0;j<3;j++)box(cap,cutStone29(),x,3.866+j*.125,z,w+.044+j*.124,.124,d+.131+j*.193,stone[j+1])
 if(!real)return
 cap.loss27=upper;cap.carries27=[]
 ctx.claim.push([x,z,w*.5+.19,d*.5+.638])
 return {roots,leg,upper,cap,x,z}
}
function archivolt(work,x,z,owners,k=0){
 const {box,draw}=work,wall=masonry29(),N=27
 const piece=(u,s)=>owners?.[s>0?1:0]?.[max(0,min(sections-1,Math.floor((u+span)/dw)))]??null
 for(const side of [-1,1]){
   const at=z+side*(depth*.5+.044)
   for(let j=0;j<N;j++){
      const a=PI*((j+.5)/N-.5),u=-sin(a)*(R+outer)*.5
      const q=piece(u,side),key=j===13
      draw(q,voussoir(N,key),cutStone29(),x,course,at,1,1,key?1.411:1,key?0xe0c99f:stone[(j+k*2+23)%7],0,0,a)
      const alpha=a+.02
      box(q,cutStone29(),x-4.334*sin(alpha),course+4.334*cos(alpha),at-.038*side,.508,.099,.107,0x907c62,0,0,alpha)
      if(j%4===1)draw(q,'tube','zinc',x-(R+.371)*sin(a),course+(R+.371)*cos(a),at+.102*side,.041,.069,.041,0x8a765d,H)
   }
   for(const s of [-1,1]){
     const X=x+s*(span-.243),q=piece(X-x,side)
     box(q,wall,X,(deck+course)*.5,at-.037*side,.467,deck-course,.177,0xc5b193)
     for(let j=0;j<3;j++)box(q,cutStone29(),X,deck-.111-.156*j,at+.099*side,.486,.137,.211-j*.05,stone[3-j])
   }
 }
}

function span29(work,x,z,west,east,i){
 const {box,draw,rod,site}=work,wall=masonry29()
 const live=west&&east
 const rows=[[],[]],tops=[]
 for(let j=0;j<sections;j++){
    const u=dw*(j+.5)-span,X=x+u,low=arch(abs(u)+dw*.5)
    const q=live?loadPart(work,'bed29',X,deck,z,dw,.424,4.366,2.374):null
    if(q)tops.push(q)
    box(q,cutStone29(),X,deck+.137,z,dw+.002,.274,4.294,0x796851)
    box(q,'dust',X,deck+.344,z,dw,.144,4.04,0x655547)
    for(let s of [-1,1]){
       const h=s>0?1:0,d0=depth*.5
       const archblock=live?loadPart(work,'spandrel29',X,low,z+s*d0*.5,dw,deck-low,d0,2.853):null
       if(archblock){
         rows[h].push(archblock);intersects29(archblock.box,x)
       }
       draw(archblock,spandrel(j),wall,x,0,z+s*d0*.5,1,1,1,0xd7c4a5)
       // Shallow cornice / retaining curb / built-up coping and wrought handrail.
       for(const [a,b,d,r]of [[.03,.077,.141,2.101],[.193,.148,.163,2.149],[.307,.075,.216,2.079],[.471,.169,.189,2.022]]){
         box(q,cutStone29(),X,deck+a,z+r*s,dw-.003,b,d,stone[(j+3)%7])
       }
       const Z=z+s*2.073
       if(j%2===0){
         box(q,cutStone29(),X,deck+.579,Z,.273,.189,.291,0x98826b)
         box(q,'zinc',X,deck+.966,Z,.077,.946,.076,0x68533e)
         draw(q,'round','zinc',X,deck+1.451,Z,.066,.079,.066,0x745e44)
       }
       box(q,'steel',X,deck+1.338,Z,dw+.019,.063,.069,0x5e5041)
       box(q,'steel',X,deck+.878,Z,dw+.021,.042,.048,0x635744)
       for(const b of [-1,1]){
          rod(q,[X-b*.483,deck+.912,Z],[X+b*.483,deck+1.314,Z],.017,'steel',0x91705b,true)
          box(q,'oak',X+b*.249,deck+.463,z+s*.636,.214,.108,1.368,0x614637)
       }
       box(q,'zinc',X,deck+.584,z+s*.7525,dw,.143,.06,0x866e61)
       box(q,'steel',X,deck+.659,z+s*.7525,dw,.036,.072,0xa68761)
    }
 }
 archivolt(work,x,z,live?rows:null,i)
 if(!live)return
 const span29={west,east,rows,tops,x,z}
 for(let j=0;j<sections;j++){
    const legs=[rows[0][j],rows[1][j]]
    for(const member of legs){
       member.pierLoad27={legs,base:tops[j]}
       member.arch29={pair:legs,span:span29,index:j}
    }
    tops[j].loss27=legs
 }
 ;(west.cap.fan29??=[]).push([span29,0])
 ;(east.cap.fan29??=[]).push([span29,sections-1])
 return span29
}
// Stones on the faces can shed without instantly erasing the deck. Loss
// through the full thickness interrupts the compression ring. Gravity
// releases the affected span outward from that cross section.
export function unseat29(q,at,force,pending){
 function release(span,index){
   for(let j=0;j<span.tops.length;j++){
     const delay=.054+abs(j-index)*.057
     for(let k=0;k<2;k++)pending(span.rows[k][j],delay+.019*k,at,.73*force)
     pending(span.tops[j],delay+.092,at,.561*force)
   }
 }
 if(q.arch29&&q.arch29.pair.every(a=>a.broken))release(q.arch29.span,q.arch29.index)
 for(const [span,n]of q.fan29||[])release(span,n)
}
export function viaduct29(ctx){
 const work=apron28(ctx),{site,draw,box,rod}=work
 const Z=-35.336
 const piers=[],bridges=[]
 for(let i=-4;i<=3;i++){
    const x=(i+.5)*pitch
    piers.push(solidPier(work,x,Z,abs(x)<17))
 }
 for(let j=-3;j<=3;j++){
    const s=span29(work,j*pitch,Z,piers[j+3],piers[j+4],j)
    if(s)bridges.push(s)
 }
 site.bridge29={piers:piers.filter(Boolean),spans:bridges,Z}
 const shadow=site.shade27??=[]
 for(const {x}of bridges)shadow.push([x,Z,span,depth*.482,2.821,97,47,14])
 const paint=id29('橋洞','第三孔')
 const q=piers[3].cap
 box(q,'oak',-span,3.816,Z+2.317,1.083,.536,.089,0x554132)
 draw(q,'plane',paint,-span,3.814,Z+2.371,1.013,.447,1,0xdfd2b6)
 for(const s of [-1,1]){
    const X=span*3*s
    const Z0=Z+3.332
    for(let j=0;j<5;j++){
      const x=X+s*j*.829,y=.511+j*.104,z=Z0-j*.219
      const q=loadPart(work,'retaining29',x,-.06,z,.812,y*2,.794,1.903)
      box(q,masonry29(),x,y-.085,z,.839,y*2,.809,0xb8a88e)
      box(q,cutStone29(),x,y*2-.034,z,.822,.129,.866,0x85725d)
    }
    for(let j=0;j<24;j++){
       const X=s*(2.937+7.649*work.rand()),Z0=Z+(work.rand()-.5)*6.967,r=.043+work.rand()*.166
       draw(null,'chip','dust',X,r*.11,Z0,r,r*.745,r*1.141,0x8b735d,j,.271*j,.35)
    }
 }
 return work
}
let shadowTunnel
export function tunnel29(work,side,z){
 const {site,box,draw,rod}=work,wall=masonry29(),face=z-side*1.965
 if(!shadowTunnel){
   const m=shadowTunnel=new T.MeshBasicMaterial({color:0x080808,side:T.DoubleSide})
   m.fog=false
 }
 const scale=.854
 const W=R*scale
 // The bore is set behind three concentric rings. Interior brightness
 // falls toward the end of the cutting. The main rails run into the bore.
 box(null,shadowTunnel,0,3.179,z+side*1.005,6.71,6.978,.077,0x999999)
 for(let j=0;j<sections;j++)draw(null,spandrel(j),wall,0,0,z-side*.984,scale,scale,1,0xcdb08a)
 for(let j=0;j<25;j++){
   const a=PI*((j+.5)/25-.5)
   draw(null,voussoir(25,j===12),cutStone29(),0,course*scale,face-side*.042,scale,scale,1.43,stone[j%7],0,0,a)
 }
 for(const s of [-1,1]){
    box(null,wall,s*(W+.577),1.822,z,1.246,3.779,3.967,0xcfb79c)
    const tilt=s*.396
    for(let i=0;i<7;i++){
       const x=s*(4.051+i*.784),Y=3.917-.323*i
       const c=z-side*(i*.696+.832)
       box(null,wall,x,Y-.07,c,1.061,Y*2,2.221,0xc7b698,0,tilt)
       box(null,cutStone29(),x,Y*2-.041,c,1.176,.267,2.389,0x988568,0,tilt)
    }
    for(let j=0;j<4;j++){
       box(null,cutStone29(),s*3.749,course*scale-.211+.131*j,face,1.436,.121,.436,0xa8937c)
       box(null,cutStone29(),s*3.843,7.456+.111*j,face,1.471,.101,.42,0xb4916b)
    }
    box(null,cutStone29(),s*3.773,6.117,face-.11*side,.572,3.784,.529,0x92775f)
 }
 for(let i=-9;i<=9;i++)box(null,cutStone29(),i*.431,7.805,face,.427,.244,.586,stone[(i+11)%7])
 box(null,'oak',0,7.191,face-.264*side,2.134,.816,.134,0x704f32)
 draw(null,'plane',id29('山隧','石　太'),0,7.171,face-.342*side,2.019,.727,1,0xe2cf91,0,side<0?0:PI)
}
