import * as T from '../vendor/three.module.js'
import {addCarpentry19} from './structure19.js'
import {faceStyle27} from './frontage27.js'
import {masonry29,cutStone29} from './mason29.js'
import {beaten29} from './forecourt29.js'
import {tileRoof28} from './roofing28.js'
import {pitch28} from './roof28.js'
import {pingRooms33} from './pingRooms33.js'
import {details33} from './pingDetails33.js'

const {PI,abs,sin,cos,min,ceil,atan,hypot}=Math,H=PI/2
const oak=0x754a2a,teak=0x573721,coal=0x382c24,linen=0xcdbea1,brass=0xae8854
const paint={
  quay:[0x934e36,0x394c48,0xbbaa87],
  pump:[0x995337,0x475b57,0x9d8772],
  iron:[0x754937,0x394340,0x6e7268],
  clock:[0xc6ac8d,0x533523,0xd5c4a3],
  dispatch:[0xc5835b,0x37534d,0xd9c69d],
  yard:[0xcab599,0x5b3925,0x847566],
  academy:[0xc9c8ba,0x663c26,0x837565],
  court:[0xb9b5a7,0x794026,0x706457]
}
export function pingHouse33(k){
 const {p,U,V,box,draw,site}=k,g=p.genre33
 const classic=p.place==='handover22'
 const industrial=g==='iron'||g==='pump'
 const grand=g==='quay'||g==='dispatch'||g==='clock'
 const yard=g==='yard',academy=g==='academy'
 const [brick,trim,cap]=paint[g]
 const t=p.thickness=grand?.319:industrial?.266:yard?.227:.298
 p.tint=brick;p.wood=trim;p.material=yard||g==='clock'?'plaster':'brick'
 p.region27=classic&&!yard?'fort':'ping'
 p.use=industrial?'repair':academy?'school':g==='yard'?'home':'desk'
 const [front,tone]=faceStyle27(p,0,p.material,p.tint)
 const rock=cutStone29(),stone=masonry29()
 const eaves=p.levels>1?p.rise:p.h-.152-min(p.h-3.277,V*(industrial?.274:grand?.363:.459))
 p.solidHeight29=p.levels>1?p.h-.277:eaves-.176
 const part=(kind,level,x,y,z,w,h,d,mat,col,opt={})=>{
   const q=site.part(p,kind,level,x,y,z,w,h,d,mat,col,opt)
   if(!opt.invisible)box(mat,x,y,z,w,h,d,col,q)
   return q
 }
 const entry=p.z>8?-1:1
 p.clerestories=[]
 Object.assign(k,{industrial,grand,classic,yard,academy,eaves,part,t,front,tone,rock,stone,trim,cap,entry})
 if(p.levels>1)p.left=1
 for(let level=0;level<p.levels;level++)for(const s of [-1,1])for(let axis=0;axis<2;axis++)wall33(k,level,s,axis)
 if(p.levels>1){
    addCarpentry19({site,p,kit:site.fabric,element:part,box,shape:draw,style:'brick',shade:brick,timber:teak,trim:cap})
    for(const owner of p.decks.filter(q=>q.kind==='roof')){
      const s=owner.x>0?1:-1,y=p.h
      for(let j=0;j<8;j++){
        const Z=p.d*((j+.5)/8-.5)
        box('brick',s*(U-.127),y+.357,Z,.313,.477,p.d/8-.005,p.tint,owner)
        box(rock,s*(U-.127),y+.621,Z,.395,.089,p.d/8-.012,cap,owner)
        if(j%2===1)box(rock,s*(U-.129),y+.427,Z,.383,.537,.218,cap,owner)
      }
      for(let a of [-1,1]){
        for(let j=0;j<4;j++){
          const X=s*(U-.305)*(j+.5)/4
          const rise=.508-.081*j
          box('brick',X,y+.213+.5*rise,a*(V-.093),(U-.305)*.25,rise,.315,p.tint,owner)
          box(rock,X,y+.223+rise,a*(V-.093),(U-.305)*.25-.009,.113,.435,cap,owner)
        }
      }
    }
 }else{
    if(industrial)worksRoof33(k)
    else{
      const beams=U>4.023?[-U+.303,-U*.397,U*.397,U-.303]:[-U+.314,0,U-.314]
      tileRoof28({...k,gable28:(q,...a)=>box(front,...a,tone,q)},
        {eaves,wall:t,over:classic?.757:grand?.423:.561,cap:.126,n:U>4?4:3,
         paint:classic?0x454a50:grand?0x825843:0x5e584e,wood:trim,beams})
    }
    box('slate',0,-.121,0,p.w+.077,.273,p.d+.037,0x918475,null)
    box(beaten29(),0,-.024,0,p.w+.022,.091,p.d+.019,0xc9ab86,null)
    const n=ceil(p.d/(classic?.419:.68)),m=ceil(p.w/(classic?.917:grand?.752:1.381))
    for(let j=0;j<n;j++)for(let i=0;i<m;i++){
      const x=p.w*((i+.5)/m-.5),z=p.d*((j+.5)/n-.5)
      const tint=classic?[(i+j)%3?0xa9a092:0x8c877c,0x968c7c][i%2]:
        grand?(i%2===j%2?0x957967:0xc2a884):[0x7f7970,0xa18c72,0x8b8173,0xa79784][(2*i+j)%4]
      box(rock,x,.02,z,p.w/m-.012,.032,p.d/n-.011,tint,null)
    }
 }
 for(const gate of p.apertures)if(gate.top33)p.clerestories.push(gate.top33)
 details33(k)
 pingRooms33(k)
}
function wall33(k,level,s,axis){
 const {site,p,U,V,t,eaves,front,tone,trim,cap,rock,industrial,classic,grand,entry,yard,part,box,draw,rod,sign,rad}=k
 const h0=level*p.rise,A=axis?V-t:U,B=(axis?U:V)-.5*t,near=entry===s&&!axis
 const street=near&&!level,yaw=axis?s*H:s<0?PI:0
 const at=(u,y,v=0)=>axis?[s*(B+v),y+h0,u]:[u,y+h0,s*(B+v)]
 const dim=(w,h,d)=>axis?[d,h,w]:[w,h,d]
 const slab=(q,m,u,y,v,w,h,d,c)=>box(m,...at(u,y,v),...dim(w,h,d),c,q)
 const entrySide=axis&&(
    p.trade==='hydrant'||p.trade==='dispatch'&&s<0||p.trade==='refuge'&&s>0||
    p.trade==='stevedore'&&s<0||p.trade==='workers'&&s>0||p.trade==='school'||
    p.trade==='register'&&s>0||p.trade==='mail'&&s<0||p.trade==='tea'&&s>0)
 const through=!level&&(!axis||entrySide)
 const stile=industrial?'zinc':'oak'
 function cut(l,r,low,high,role='post'){
   const w=r-l,h=high-low
   if(w<.024||h<.018)return
   const u=.5*(l+r),y=.5*(high+low),bearing=role==='post'
   const q=part('panel',level,...at(u,y),...dim(w,h,t),p.material,p.tint,
      {axis,side:s,bearing,wallType:role,invisible:true,strength:(bearing?1.103:.756)*(industrial?1.172:yard?.863:1)})
   p.panels.push(q)
   if(bearing)p.bearings.push(q)
   box(front,...at(u,y),...dim(w,h,t),tone,q)
   if(front?.name?.startsWith('清水砖'))q.tint27='kiln'
   if(bearing){
     const W=min(w-.004,grand?.343:industrial?.183:.16)
     if(grand){
       slab(q,rock,u,y,.5*t+.026,W,h,.105,cap)
       const n=ceil(h/.374)
       for(let j=0;j<n;j++)slab(q,rock,u,h*(j+.5)/n,.5*t+.089,W+(j%3===0?.045:0),h/n-.016,.062,
         j%2?cap:0xcabb9f)
       for(const j of [0,1,2]){
          slab(q,rock,u,.28+j*.076,.5*t+.096,W+.049*j,.066,.143,cap)
          slab(q,rock,u,eaves-.491+j*.074,.5*t+.095,W+.052*j,.066,.151,cap)
       }
     }else if(industrial){
       for(const a of [-1,1]){
         slab(q,'zinc',u,y,a*.5*t,W,h,.114,trim)
         slab(q,'steel',u,y,a*(.5*t+.069),.032,h,.112,0x564d3e)
       }
       for(const Y of [.503,1.819,eaves-.538]){
         slab(q,'zinc',u,Y,t*.5+.113,W+.047,.126,.043,0x927456)
         for(const a of [-1,1])slab(q,'steel',u+a*W*.324,Y,.5*t+.144,.023,.027,.016,brass)
       }
     }else{
       for(const a of [-1,1]){
         draw('tube','oak',...at(u,y,a*.5*t),W*.531,h,W*.531,trim,q)
         slab(q,rock,u,.258,a*.5*t,W+.043,.516,W+.023,cap)
         slab(q,rock,u,.529,a*.5*t,W+.081,.091,W+.071,0xb1977c)
       }
       if(near){
         for(let j=0;j<3;j++)slab(q,'oak',u,eaves-.528+.127*j,.5*t+.072*j,W+.071*j,.118,.217+.081*j,
            j===1?0x415954:trim)
       }
     }
     // Relieve the blank returns with a wall tie and a patched course.
     if(w>.592&&!grand){
       slab(q,rock,u,1.122,-t*.5-.016,W+.059,.072,.057,0xbba78f)
       for(let j=0;j<4;j++){
         const X=u+((j%2)*2-1)*w*.287
         slab(q,rock,X,.799+.284*j,.5*t+.014,.137,.064,.029,j%2?0x9d8772:0x958979)
       }
     }
   }
   if(low===0){
      const base=level?.177:grand?.466:.318
      slab(q,rock,u,.5*base,.016,w,base,t+.102,0x938773)
      const count=ceil(w/.51)
      for(let i=0;i<count;i++)slab(q,rock,l+w*(i+.5)/count,.5*base,t*.5+.064,w/count-.015,
         base-.016,.081,rad()>.3?0x9c968a:0xb0a583)
      slab(q,'slate',u,base+.047,.014,w,.098,t+.198,0xa58f76)
      if(!axis&&abs(u)+w*.5>U-.001){
        const x=Math.sign(u)*(U-.5*t)
        slab(q,rock,x,base*.5,.01,t+.174,base,t+.193,0xa6957b)
        slab(q,rock,x,base+.047,.024,t+.212,.099,t+.202,0xbea990)
      }
   }
   if(high===eaves){
     slab(q,grand?rock:'oak',u,eaves-.126,.03,w,.186,t+.146,grand?cap:trim)
     if(grand||industrial){
       const n=ceil(w/.233)
       for(let j=0;j<n;j++)slab(q,rock,l+w*(j+.5)/n,eaves-.241,t*.5+.082,.103,.132,.162,cap)
       slab(q,rock,u,eaves-.079,.047,w,.127,t+.258,cap)
     }
   }
   return q
 }
 const holes=[]
 if(through){
   const W=entrySide?1.549:street&&industrial?2.074:street&&classic?1.923:1.718
   holes.push([0,W,true])
   if(A>2.423){
     const count=A>4.314?2:1,span=(A-.5*W)/count
     for(const a of [-1,1])for(let j=0;j<count;j++)holes.push([a*(.5*W+span*(j+.53)),min(1.617,span*.609),false])
   }
 }else if(!(axis&&p.levels>1&&s===p.left)){
   const count=A>3.457?3:2
   for(let j=0;j<count;j++)holes.push([A*((2*j+1)/count-1),min(1.847,1.283*A/count),false])
 }
 let last=-A
 for(const [u,w,door]of holes.sort((a,b)=>a[0]-b[0])){
   const lo=door?0:industrial?1.096:grand?.842:1.011
   const hi=door?min(2.518,eaves-.796):industrial?min(2.806,eaves-.612):min(2.402,eaves-.71)
   const y=(lo+hi)*.5,left=u-w*.5,right=u+w*.5
   cut(last,left,0,eaves)
   const sill=cut(left,right,0,lo,'sill'),header=cut(left,right,hi,eaves,'lintel')
   last=right
   const [X,Y,Z]=p.toWorld(...at(u,y))
   const gate={p,level,x:X,y:Y,z:Z,axis,side:s,width:w,door,low:lo+h0,high:hi+h0,dx:axis?s:0,dz:axis?0:s}
   site.portals.push(gate);p.apertures.push(gate)
   slab(header,stile,u,hi,0,w+.184,.124,t+.164,trim)
   for(let a of [-1,1]){
     const X=u+.5*w*a
     slab(header,stile,X,y,.013,.094,hi-lo+.066,t+.115,trim)
     slab(header,stile,X+a*.026,y,.5*t+.087,.036,hi-lo+.114,.052,grand?0x57341e:oak)
   }
   if(grand){
     // Shallow segmental arch above a load-bearing lintel. The exterior
     // archivolt and its recessed brick spandrel belong to that lintel.
     const N=11,wide=w+.091
     for(let i=0;i<N;i++){
       const f=(i+.5)*2/N-1,x=u+f*wide*.5,R=1-f*f
       const h=.172+.249*R
       slab(header,'brick',x,hi+h*.5,t*.5+.041,wide/N-.002,h,.089,0x823f2f)
       const depth=i===5?.145:.099
       const angle=-Math.atan(.996*f/w)
       box(rock,...at(x,hi+h,t*.5+.113),wide/N+.006,i===5?.233:.152,depth,
         i===5?0xd4bfa2:cap,header,0,yaw,angle*(axis?-s:s))
     }
   }
   if(door){
     p.doors.push(gate)
     slab(null,rock,u,.018,.191,w+.139,.062,.934,0xb7a28a)
     if(!axis){
       const W=street?min(1.867,w+.112):1.376
       const Y=hi+(grand?.402:.31),d=.5*t+(grand?.256:.178)
       sign(header,p.name,...at(u,Y,d),yaw,W,street?.378:.293,trim)
       for(const a of [-1,1])slab(header,'zinc',u+a*W*.386,Y,d*.684,.039,.301,d*.627,brass)
     }
     const W=classic?.251:industrial?.189:.157
     for(const a of [-1,1]){
        const X=u+a*(w*.5+.084+W*.5),d=.5*t+.161
        const q=part('leaf',level,...at(X,hi*.482,d),...dim(W,hi-.141,.121),'oak',trim,
         {axis,side:s,frame:header,strength:.573,invisible:true})
        slab(q,'oak',X,hi*.482,d,W,hi-.14,.115,trim)
        for(const h of [.243,.963,hi-.316])slab(q,'zinc',X,h,d+.068,W+.012,.071,.044,0x90704a)
        if(classic){
          for(const h of [.494,.779,1.418,1.764])for(const b of [-1,1])
            draw('round','zinc',...at(X+b*.054,h,d+.076),.014,.014,.014,brass,q)
          draw('tube','zinc',...at(X,1.136,d+.073),.066,.042,.066,0xa8894d,q,0,H+yaw,H)
        }
        draw('rim','steel',...at(X,1.092,d+.108),.044,.076,.053,brass,q,0,yaw)
     }
   }else{
      slab(sill,grand?rock:stile,u,lo,.043,w+.141,.113,t+.204,grand?cap:trim)
      const n=ceil(w/(industrial?.417:classic?.242:.381)),width=(w-.111)/n
      for(let j=1;j<n;j++)slab(header,stile,u+width*(j-.5*n),y,.011,.032,hi-lo,.071,trim)
      const split=hi-(industrial?.411:.323)
      slab(header,stile,u,split,.014,w,.057,.076,trim)
      if(classic){
        for(let i=0;i<n;i++){
          const X=u+width*(i+.5-.5*n)
          for(const a of [-1,1])for(const b of [-1,1])
            rod(header,at(X,hi-.174+.104*a,.062),at(X+b*width*.437,hi-.174,.062),.021,'oak',teak)
        }
        for(let j=1;j<3;j++)slab(header,'oak',u,lo+(split-lo)*j/3,.018,w-.076,.032,.063,trim)
      }else{
        const N=industrial?3:2
        for(let j=1;j<N;j++)slab(header,stile,u,lo+(split-lo)*j/N,.019,w-.059,.036,.083,trim)
        if(grand)for(const a of [-1,1])slab(header,'oak',u+w*.356*a,hi-.193,.021,.033,.241,.057,trim)
      }
      const glass=(Y,h)=>part('pane',level,...at(u,Y,-.071),...dim(w-.112,h,.017),'glass',0xbdd2d5,
        {frame:header,ray:true,strength:.038,axis})
      gate.pane=glass((split+lo)*.5,split-lo-.059)
      gate.top33=glass((split+hi)*.5,hi-split-.067)
   }
 }
 cut(last,A,0,eaves)
}
function worksRoof33(k){
 const {p,U,V,eaves,t,front,tone,trim,box,draw,element,rod}=k
 const peak=p.h-.156,pitch=(peak-eaves)/V,F=hypot(1,pitch)
 const n=U>4?4:3,W=(p.w+.248)/n,D=V+.497
 for(const s of [-1,1])for(let j=0;j<n;j++){
   const x=(j+.5-.5*n)*W,y=peak-.5*pitch*D,z=.5*D*s,angle=atan(s*pitch)
   const q=element('roof',x,y,z,W,.162,D,'zinc',0x796d63,{invisible:true,strength:.894,slope28:s*pitch})
   pitch28(q,q.box);p.decks.push(q)
   box('slate',x,y-.036,z,W+.003,.074,D*F+.009,0x766653,q,angle)
   box('zinc',x,y+.033,z,W,.056,D*F,0x7f786b,q,angle)
   const ribs=ceil(W/.135)
   for(let i=0;i<ribs;i++){
     const X=x+W*((i+.5)/ribs-.5)
     draw('tube','zinc',X,y+.064,z,.034,D*F,.038,i%3?0x716855:0x8c7764,q,H+angle)
   }
   for(let i=1;i<5;i++){
     const Z=s*D*i/5
     box('steel',x,peak-.114-pitch*abs(Z),Z,W+.004,.137,.064,trim,q)
   }
   if(s===1)draw('tube','zinc',x,peak+.117,0,.137,W+.017,.119,0x856746,q,0,0,H)
   if(j===0||j===n-1){
     const X=(U-.5*t)*(j===0?-1:1),steps=ceil(V/.237)
     for(let i=0;i<steps;i++){
        const h=(peak-eaves)*(1-i/steps),Z=s*V*(i+.5)/steps
        const b=element('item',X,eaves+h*.5,Z,t,h+.027,V/steps+.004,p.material,p.tint,
            {frame:q,strength:.691,invisible:true})
        box(front,X,eaves+h*.5,Z,t,h+.027,V/steps+.004,tone,b)
     }
   }
 }
 for(let i=-1;i<=1;i++){
   const X=(U-.284)*i
   const q=element('beam',X,eaves-.191,0,.166,.182,p.d-.062,'zinc',trim,{strength:1.277,axis:1,side:i>0?1:-1})
   for(const side of [-1,1]){
     const Z=(V-.211)*side
     rod(q,[X,eaves-.197,Z],[X,peak-.155,0],.089,'zinc',trim)
     rod(q,[X,eaves-.121,0],[X,(peak+eaves)*.5-.117,Z*.5],.051,'zinc',trim)
   }
   box('steel',X,(peak+eaves)*.5-.127,0,.104,peak-eaves+.036,.128,0x726253,q)
 }
}
