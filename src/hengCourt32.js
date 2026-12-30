import * as T from '../vendor/three.module.js'
import {bags15} from './props.js'
import {apron28} from './apron28.js'
import {cutStone29,masonry29} from './mason29.js'
import {id29} from './railcar29.js'
import {yards32} from './hengYards32.js'
const {abs,ceil,sin,cos,PI}=Math,H=PI*.5
const teak=0x764d2d,walnut=0x51361e,jute=0xb88d59,brass=0x976844
// Three legacy clusters shared floor space with boxes or beds. Translate
// their existing draw instances and hulls together, before cover19 records
// original transforms. The old sequence of parts stays exactly the same.
function clear32(ctx){
 const {site}=ctx,{root,area}=site
 const moves=site.place==='infirmary24'?[['sandbag',-4.15,1,.324,-2.017],['bales20',3.49,-21.98,-.826,0],['bales20',4.862,-21.98,.826,0]]:
   site.place==='field24'?[['aidpile24',-4.496,-16.284,0,-1.296]]:site.place==='hill24'?[['bales20',-4.145,-15.296,0,.667]]:[]
 const m=new T.Matrix4(),point=new T.Vector3()
 for(const [kind,x,z,dx,dz] of moves){
   const b=area.solids.find(q=>(q.movable22||q.strike)===kind&&abs(q.min.x+q.max.x-2*x)<.015&&abs(q.min.z+q.max.z-2*z)<.015)
   if(!b)continue
   const shift=new T.Vector3(dx,0,dz)
   if(kind==='sandbag'){
     const stock=bags15.get(root)
     if(!stock)continue
     for(const bag of stock.bags){
       if(b.distanceToPoint(point.setFromMatrixPosition(bag.matrix))>.193)continue
       bag.matrix.setPosition(point.add(shift));bag.x=point.x;bag.z=point.z
     }
     stock.dirty()
   }
   for(const o of root.children){
     if(!o.isInstancedMesh||!o.userData.rigidBatch19)continue
     let moved=false
     for(let i=0;i<o.count;i++){
       const own=o.userData.owners22?.[i]===b
       if(!own&&!(kind==='sandbag'&&o.material.transparent))continue
       o.getMatrixAt(i,m);point.setFromMatrixPosition(m)
       if(!own&&(abs(point.x-x)>.011||abs(point.z-z)>.011||abs(point.y-.021)>.004))continue
       o.setMatrixAt(i,m.setPosition(point.add(shift)))
       moved=true
     }
     if(moved){o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere()}
   }
   b.translate(shift)
   ctx.claim.push([x+dx,z+dz,(b.max.x-b.min.x)*.5,(b.max.z-b.min.z)*.5])
 }
}
function fixture(w,key,x,z,W,D,h,mat='oak',strength=.911,kind='furniture',y=null,ray=false){
 const {ctx,stats,site}=w
 const q=ctx.addPart(ctx.rect(x,y??site.y27(x,z)-.013,z,W,h,D),kind,mat,mat==='slate'?0x92816d:teak,strength,null,null,ray)
 q.heng32=true;q.open28=true;q.model=key
 stats.pieces.push(q)
 if(!ray)ctx.claim.push([x,z,W*.5,D*.5])
 return q
}
// Independent sections of masonry or woven, earth-filled revetment.
// Route queries and the damage stream see each section separately.
function bank(w,x,z,length,height,along=false,bamboo=false){
 const {site,box,rod,draw,rand,stats}=w
 const n=ceil(length/1.143),span=length/n,depth=bamboo?.512:.369
 const to=(u,y,v=0)=>along?[x+v,y,z+u]:[x+u,y,z+v]
 const size=(a,h,b)=>along?[b,h,a]:[a,h,b]
 const rock=masonry29(),cap=cutStone29()
 const row=[]
 for(let j=0;j<n;j++){
   const u=(j+.5-n*.5)*span,[X,,Z]=to(u,0)
   const h=height+rand()*.044,y=site.y27(X,Z)-.029
   const q=fixture(w,bamboo?'wickerWall32':'pier32',X,Z,along?depth:span-.002,along?span-.002:depth,
     h,bamboo?'oak':'slate',bamboo?.883:1.226,'revetment',y)
   row.push(q);q.bank28=true;stats.low++
   box(q,bamboo?'dust':rock,X,y+h*.5,Z,...size(span-.008,h,depth),bamboo?0x90704a:0xa59b89)
   for(const a of [-1,1]){
      if(bamboo){
        for(let i=0;i<5;i++){
          const A=u+span*(i-2)*.211
          const V=a*depth*.5
          rod(q,to(A,y,V),to(A,y+h+.114*rand(),V),.037,'oak',i%2?teak:0x9d8053)
          if(i===4)continue
          const m=ceil(h/.116)
          for(let k=0;k<m;k++){
             const Y=y+h*(k+.5)/m,d=(k+i)%2?.051:-.051
             rod(q,to(A,Y,V+d),to(A+span*.211,Y+.018,V-d),.024,'oak',k%2?0xa48651:0x795931)
          }
        }
      }else{
        for(let n=0;n<2;n++){
          const width=span/(3+n)
          for(let i=0;i<3+n;i++)box(q,cap,...to(u+width*(i-1-.5*n),y+.112+n*.184,a*depth*.5),
             ...size(width-.009,.182,.121),rand()>.3?0x93846d:0xb1977d)
        }
        for(let i=0;i<5;i++)box(q,cap,...to(u+span*(i-2)*.2,y+h-.093,a*depth*.5),
          ...size(span*.2-.009,.135,.078),i%2?0x928778:0x867666)
      }
   }
   if(bamboo)for(let j=0;j<4;j++){
     draw(q,'chip','dust',...to(u+span*(j-1.5)*.211,y+h-.019),
         ...size(span*.252,.163,.238),0x907755,.091,rand()*.371)
   }else box(q,cap,X,y+h+.019,Z,...size(span-.013,.101,depth+.143),0x988978)
 }
 return row
}
function retreat(w,key,q,x,z,label,p=null){
 const standing=new T.Vector3(x,0,z),eye=standing.clone().setY(.837)
 ;(w.site.heng32??={})[key]={p,q,standing,eye,label,casualty32:true}
}
function inside(w,key,trade,dx=0,dz=0){
 const p=w.site.plots.find(p=>p.heng32&&p.trade===trade)
 const q=p.panels.find(q=>q.bearing&&q.axis===0&&q.side<0)
 retreat(w,key,q,p.x+dx,p.z+dz,p.name,p)
}
function gate(w,x,z,width,word,ref){
 const {box,draw,rod}=w
 const dark=0x422f21,top=fixture(w,'frame32',x,z,width+.298,.277,.269,'oak',1.282,'item',2.853,true)
 box(top,'oak',x,2.991,z,width+.314,.238,.221,dark)
 box(top,'oak',x,3.168,z,width+.656,.153,.415,teak)
 const n=ceil((width+.671)/.21)
 for(let j=0;j<n;j++){
   const u=x+(width+.67)*((j+.5)/n-.5)
   draw(top,'tube','slate',u,3.242,z,.095,.734,.084,j%3?0x796854:0x937e62,H+.091)
   if(j%2)box(top,'oak',u,3.117,z,.087,.097,.814,teak,.106)
 }
 for(const a of [-1,1]){
   const X=x+a*width*.5
   const leg=fixture(w,'arch32',X,z,.268,.302,2.824,'oak',1.161)
   leg.carries27=[top]
   box(leg,'oak',X,1.457,z,.192,2.976,.201,teak)
   box(leg,'slate',X,.206,z,.302,.465,.336,0x94856b)
   for(const h of [.426,.536,2.477,2.723])box(leg,'zinc',X,h,z,.227,.079,.248,brass)
   for(const side of [-1,1])rod(top,[X,2.182,z+side*.081],[X-.823*a,2.913,z+side*.081],.089,'oak',dark,true)
   const Z=z+.143*a
   box(top,'oak',x,2.794,Z,1.884,.634,.097,dark)
   draw(top,'plane',id29(word,ref),x,2.794,Z+.053*a,1.783,.562,1,0xe5d3aa,0,a<0?PI:0)
 }
}
function screen(w,x,z,side,label){
 const {box,draw,rod}=w
 const q=fixture(w,'linenPartition32',x,z,.389,2.921,1.991)
 for(const s of [-1,1]){
   const Z=z+1.298*s
   box(q,'oak',x,.976,Z,.084,2.012,.091,teak)
   box(q,'oak',x,.071,Z,.386,.139,.179,walnut)
   rod(q,[x,.482,Z],[x,.119,Z-.414*s],.027,'oak',teak)
 }
 for(const Y of [.417,1.889])draw(q,'tube','oak',x,Y,z,.052,2.934,.053,teak,H)
 for(let i=0;i<23;i++){
   const X=x+.036*sin(i*1.246),Z=z+(i-11)*.107
   box(q,'linen',X,1.104,Z,.041,1.525+.03*sin(i),.118,0xbab496,0,.38*cos(i*1.246))
   box(q,'linen',X,1.734,Z,.047,.065,.118,0x577171,0,.38*cos(i*1.246))
   if(i%4===1)draw(q,'rim','jute',x,1.871,Z,.079,.104,.073,jute)
 }
 box(q,'oak',x+side*.104,1.552,z,.076,.333,.954,walnut)
 draw(q,'plane',id29(label,'慢　行'),x+side*.146,1.552,z,.891,.292,1,0xf2dfc3,0,H*side)
 return q
}
function layout(w){
 const {place}=w.site
 if(place==='field24'){
   bank(w,11.871,-4.534,3.967,.91,false,true)
   bank(w,-13.079,9.295,4.124,.835)
   bank(w,4.208,2.418,3.393,.738,false,true)
   bank(w,17.941,-8.689,3.947,1.129,true,true)
   bank(w,-17.864,-17.669,3.049,.861,true)
 }else if(place==='infirmary24'){
   bank(w,11.891,-29.393,4.283,.877)
   bank(w,-12.209,-29.167,4.417,.896)
   bank(w,-3.677,-1.835,3.574,1.541)
   bank(w,4.013,-2.119,3.518,1.391)
   const L=bank(w,-9.489,6.127,1.955,1.643)
   const R=bank(w,9.654,7.128,2.183,1.529)
   retreat(w,'shelterL',L[1],-9.14,8.447,'西廊護牆')
   retreat(w,'shelterR',R[0],9.416,9.634,'東廊護牆')
   screen(w,-5.864,2.535,1,'換藥')
   screen(w,5.846,8.965,-1,'留觀')
   gate(w,0,-12.752,4.441,'抬架慢行','救護院')
 }else if(place==='riverbank24'){
   bank(w,-4.127,-20.052,4.265,1.016)
   bank(w,12.073,-29.446,4.513,.912)
   bank(w,-12.427,-30.381,4.413,.779)
   bank(w,-4.314,10.566,3.887,1.163)
   const L=bank(w,-17.97,-.597,2.706,1.613)
   bank(w,-16.853,.357,1.301,1.402,true)
   retreat(w,'wallL',L[1],-17.962,.788,'西埠遮牆')
   inside(w,'shelterL','rest',-.309,.19)
   inside(w,'shelterR','tickets',-.477,.123)
   gate(w,0,-6.209,4.279,'渡運登記','湘江西岸')
 }else{
   bank(w,4.069,-7.118,3.776,.827,false,true)
   bank(w,-4.076,-26.292,4.285,1.081,false,true)
   bank(w,3.817,-.427,3.024,1.284,false,true)
   const L=bank(w,-17.848,-10.288,2.41,1.529,false,true)
   bank(w,-16.791,-8.91,1.814,1.351,true,true)
   retreat(w,'wallL',L[1],-17.936,-8.735,'背坡掩體')
   inside(w,'shelterL','sole',.257,.123)
   inside(w,'shelterR','clean',.198,.327)
   inside(w,'ridgeR','straw',-.116,-.387)
   gate(w,0,2.027,4.346,'擔架回送','山　下')
 }
}
export function hengCourt32(ctx){
 clear32(ctx)
 const w=apron28(ctx)
 for(const side of [-1,1])for(let i=0;i<6;i++)ctx.claim.push([side*17.173,10.88-i*8.177,.273,.273])
 layout(w)
 yards32(w,(...args)=>fixture(w,...args))
 for(const b of w.stats.pieces){
   if(b.box.min.y>1.84)continue
   if(b.kind==='revetment')ctx.works.push({kind:'revetment',x:b.X,z:b.Z,hx:b.W*.5,hz:b.D*.5,q:b})
   else ctx.objects.push({key:b.model,x:b.X,z:b.Z,w:b.W,d:b.D,q:b,rec:b.records[0]})
 }
}
