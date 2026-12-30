import {faceStyle27} from './frontage27.js'
import {cutStone29,masonry29} from './mason29.js'
import {tileRoof28} from './roofing28.js'
import {pitch28} from './roof28.js'
import {beaten29} from './forecourt29.js'
import {hengRooms32} from './hengRooms32.js'

const {abs,PI,min,ceil,atan,hypot,sin}=Math,H=PI*.5
const wood=0x725136,tar=0x453527,gold=0xa68c5f,rust=0x86624a,light=0xc8b694
const types={
 // local construction, material, render family, field, trim, roof
 loft:['oak','depot',0xb69772,0x694e36,0x776c59],
 saw:['brick','fort',0x998471,0x46534a,0x858171],
 mill:['plaster','work32',0xcab192,0x684128,0x564e42],
 court:['brick','fort',0xc6af8f,0x563b29,0x595a52],
 clinic:['plaster','ward32',0xe4d8bd,0x38524f,0x575c5c],
 quay:['oak','depot',0x8b755d,0x452f21,0x444b4e],
 cut:['wall','ridge32',0x938474,0x605035,0x786459]
}
export function hengHouse32(k){
 const {p,U,V,box,site}=k
 const [m,region,colour,trim,slate]=types[p.design]
 const cut=p.design==='cut',saw=p.design==='saw',quay=p.design==='quay',loft=p.design==='loft'
 const ward=p.design==='clinic',mill=p.design==='mill'
 const t=cut?.343:quay||loft?.195:ward?.235:.282
 const eaves=cut?p.h-.31:saw?p.h-1.511:p.h-.163-min(p.h-3.252,V*(ward?.361:loft?.318:.448))
 p.material=m;p.wood=trim;p.tint=colour;p.region27=region;p.thickness=t;p.clerestories=[]
 p.use=ward?'ward':quay?'stores':mill?'home':cut?'relay':'repair'
 p.solidHeight29=eaves-.161
 const [front,tint]=cut?[masonry29(),0xbea083]:faceStyle27(p,0,m,colour)
 const rock=cutStone29()
 Object.assign(k,{t,ward,quay,cut,saw,mill,loft,eaves,front,tint,trim,rock,slate})
 for(const s of [-1,1])for(const axis of [0,1])face(k,s,axis)
 if(cut)galleryRoof(k)
 else if(saw)lanternRoof(k)
 else{
   const beams=U>4.014?[-U+.291,-U*.427,U*.427,U-.291]:[-U+.295,0,U-.295]
   tileRoof28({...k,gable28:(q,...a)=>box(front,...a,tint,q)},
     {eaves,cap:U<2.56?.088:.139,over:quay?.779:ward?.527:.694,n:U>4?4:3,paint:slate,wall:t,wood:trim,beams})
   for(const gate of p.apertures)if(gate.light32)p.clerestories.push(gate.light32)
 }
 if(!cut)fret(k)
 // Continuous flooring, stone door jambs and deliberately worn centre
 // aisles. A gurney can pass from either door without a raised sill.
 box('slate',0,-.177,0,p.w+.031,.371,p.d+.027,0x8a7c6d,null)
 box(beaten29(),0,-.027,0,p.w-.038,.094,p.d-.042,0xc49c77,null)
 if(quay||loft){
   const n=ceil(p.d/.289),dx=ceil(p.w/2.684)
   for(let j=0;j<n;j++)for(let i=0;i<dx;i++){
     const x=p.w*((i+.5)/dx-.5),z=p.d*((j+.5)/n-.5)
     box('oak',x,.027,z,p.w/dx-.008,.025,p.d/n-.008,
       [0x6c513c,0x806044,0x8c6b4b,0x705439][(j+3*i+p.index)%4],null)
   }
 }else{
   const n=ceil(p.d/.61),width=ward||saw?p.w-.053:2.027,N=ceil(width/(ward?.615:.826))
   for(let j=0;j<n;j++)for(let i=0;i<N;i++){
     if(cut&&j%4===3)continue
     const X=width*((i+.5)/N-.5),Z=p.d*((j+.5)/n-.5)
     const tint=ward?(i===1||i===N-2?0x515d56:0xb5ab96):[0x9c8e7b,0x847465,0x7c7566,0x958576][(i*3+j)%4]
     box(rock,X,.023,Z,width/N-.011,.023,p.d/n-.013,tint,null)
   }
 }
 hengRooms32(k)
}
function face(k,s,axis){
 const {p,U,V,t,site,eaves,front,tint,trim,rock,ward,quay,mill,cut,saw,loft,draw,box,rod,element,sign,glass,rad}=k
 const boundary=axis?V-t:U,depth=(axis?U:V)-t*.5
 const at=(u,h,v=0)=>axis?[s*(depth+v),h,u]:[u,h,s*(depth+v)]
 const size=(a,b,c)=>axis?[c,b,a]:[a,b,c]
 const square=(q,m,u,h,v,w,y,d,tone)=>box(m,...at(u,h,v),...size(w,y,d),tone,q)
 const main=!axis&&s===(p.z>8?-1:1),yaw=axis?s*H:s<0?PI:0
 const entrance=!axis||p.trade==='rest'||p.trade==='signal'&&s<0||
   p.trade==='pilot'&&s>0||p.trade==='carriers'||p.trade==='shaft'&&s>0||p.trade==='straw'&&s<0||
   p.trade==='oars'&&s>0||p.trade==='clean'&&s>0
 const grain=quay||loft
 const corner=grain?.147:.201
 function panel(a,b,low,high,kind='post'){
   if(b-a<.021||high-low<.033)return
   const w=b-a,u=(a+b)*.5,h=high-low,y=.5*(low+high)
   const bearing=kind==='post'
   const q=element('panel',...at(u,y),...size(w,h,t),p.material,p.tint,{axis,side:s,wallType:kind,
     bearing,invisible:true,strength:(cut?1.631:grain?.897:1.184)*(bearing?1:.727)})
   p.panels.push(q)
   box(front,...at(u,y),...size(w,h,t),tint,q)
   if(cut)q.rock29=tint
   if(front?.name?.startsWith('清水砖'))q.tint27='kiln'
   if(bearing){
     p.bearings.push(q)
     const w0=min(corner,w-.012)
     if(cut){
       draw('tube','oak',...at(u,y,-.5*t-.032),.093,h,.094,trim,q)
       for(let j=0;j<7;j++){
         const Y=.214+j*.386
         if(Y>high-.092)break
         draw('tube','oak',...at(u,Y,-.5*t-.015),.108,.053,.106,tar,q)
         if(w>.196)square(q,rock,u,Y,t*.5+.021,w-.057,.133,.044,j%2?0x826d57:0xa38f71)
       }
     }else{
       square(q,'oak',u,y,-t*.5,w0,h,.107,trim)
       if(grain||mill||ward){
         square(q,'oak',u,y,t*.5+.017,w0,h,.129,trim)
         if(grain){
           const n=ceil(w/.234)
           for(let j=1;j<n;j++)square(q,'oak',a+w*j/n,y+.132,t*.5,.027,h-.286,.037,wood)
         }
         for(const z of [.491,high-.52]){
            square(q,'zinc',u,z,t*.5+.082,w0+.023,.076,.022,gold)
            for(const side of [-1,1])square(q,'steel',u+side*w0*.346,z,t*.5+.097,.014,.021,.012,0x8a775b)
         }
       }else{
         square(q,rock,u,y,t*.5,w0,h,.129,0xa3937c)
         const n=ceil(h/.397)
         for(let i=0;i<n;i++)square(q,rock,u,h*(i+.5)/n,t*.5+.068,
           w0+(i%2?.061:0),h/n-.018,.067,i%2?0xcab499:0xb6a08a)
       }
     }
   }
   if(low===0){
     const foot=ward?.621:grain?.24:.372
     square(q,rock,u,.5*foot,0,w,foot,t+.088,0xa18a70)
     const n=ceil(w/.526)
     for(let i=0;i<n;i++)square(q,rock,a+w*(i+.5)/n,foot*.52,t*.5+.065,w/n-.012,foot*.916,.062,
       [0x9b826b,0x8b7b68,0xb59e88,0x796752][~~(rad()*4)])
     square(q,ward?'oak':'slate',u,foot+.047,.024,w,.087,t+.168,ward?trim:0x877667)
     if(ward)square(q,'oak',u,.42,-.5*t-.019,w-.002,.731,.047,0x617469)
     if(!axis&&abs(u)+w*.5>=U-.002){
       const x=Math.sign(u)*(U-.5*t)
       square(q,rock,x,foot*.5,0,t+.179,foot,t+.18,0xb19b81)
       square(q,'slate',x,foot+.041,.017,t+.206,.108,t+.178,0x968679)
     }
   }
   if(high===eaves){
     square(q,'oak',u,eaves-.103,.016,w,.177,t+.12,trim)
     if(ward||saw){
       square(q,'plaster',u,eaves-.247,t*.5+.043,w,.093,.097,0xddcbb2)
       const N=ceil(w/.27)
       for(let i=0;i<N;i++)square(q,'brick',a+(i+.5)*w/N,eaves-.171,t*.5+.093,w/N*.717,.101,.135,0x9d6c50)
     }
   }
   return q
 }
 const cuts=[]
 if(entrance){
   const W=axis?1.579:ward?2.221:grain?1.977:1.713
   cuts.push([0,W,true])
   const span=boundary-.5*W
   if(span>1.276)for(const a of [-1,1]){
     const count=span>3.537?2:1
     for(let i=0;i<count;i++)cuts.push([a*(.5*W+span*(i+.531)/count),min(1.578,(cut?.428:.607)*span/count),false])
   }
 }else{
   const count=boundary>3.511?3:2
   for(let i=0;i<count;i++)cuts.push([boundary*((2*i+1)/count-1),min(1.829,(cut?.844:1.243)*boundary/count),false])
 }
 let cursor=-boundary
 for(const [u,w,door] of cuts.sort((a,b)=>a[0]-b[0])){
   const lo=door?0:cut?1.158:ward?1.217:loft?1.268:.987
   const hi=door?min(2.502,eaves-.742):cut?1.896:ward?2.482:min(eaves-.476,2.346)
   const y=.5*(lo+hi),left=u-w*.5,right=u+w*.5
   panel(cursor,left,0,eaves)
   const head=panel(left,right,hi,eaves,'lintel')
   const sill=panel(left,right,0,lo,'sill')
   cursor=right
   const [X,Y,Z]=p.toWorld(...at(u,y))
   const gate={x:X,y:Y,z:Z,p,axis,side:s,width:w,door,low:lo,high:hi,dx:axis?s:0,dz:axis?0:s,level:0}
   p.apertures.push(gate);site.portals.push(gate)
   const trimMat=saw?'zinc':'oak'
   square(head,trimMat,u,hi,0,w+.166,.103,t+.123,trim)
   for(const a of [-1,1]){
     const x=u+w*.5*a
     square(head,trimMat,x,y,.024,.102,hi-lo+.114,t+.107,trim)
     square(head,'oak',x+a*.027,y,.5*t+.096,.031,hi-lo+.131,.033,grain?wood:tar)
   }
   if(door){
     p.doors.push(gate)
     square(null,rock,u,.016,.038,w+.056,.048,.837,light)
     if(!axis){
       const h=hi+.331,d=t*.5+.158
       const width=min(main?1.927:1.406,w+.089)
       sign(head,p.name,...at(0,h,d),yaw,width,main?.399:.314,trim)
       for(const a of [-1,1])square(head,'zinc',a*width*.419,h,.5*t+.071,.046,.377,.14,gold)
       if(ward)for(const a of [-1,1]){
         const x=a*(w*.5-.152)
         square(head,'linen',x,h-.019,d+.061,.277,.264,.027,0xd8d0b7)
         square(head,'linen',x,h-.019,d+.079,.168,.054,.016,0x963426)
         square(head,'linen',x,h-.019,d+.079,.055,.158,.017,0x963426)
       }
     }
     if(!cut)for(const a of [-1,1]){
       const fold=grain?.173:.218,d=t*.5+.158,x=u+(w*.5+fold*.5+.096)*a
       const leaf=element('leaf',...at(x,y,d),...size(fold,hi-.13,.108),'oak',trim,{axis,side:s,frame:head,invisible:true,strength:.58})
       square(leaf,'oak',x,y,d,fold,hi-.13,.106,trim)
       for(const h of [.268,hi-.326,1.051])square(leaf,'zinc',x,h,d+.07,fold+.018,.082,.052,rust)
       if(ward)for(let i=0;i<4;i++)square(leaf,'plaster',x,.461+i*.402,d+.059,fold-.046,.281,.023,light)
       draw('rim','steel',...at(x,1.149,d+.089),.042,.058,.052,0x9b8856,leaf,0,yaw)
     }
   }else{
     square(sill,cut?rock:'oak',u,lo,.025,w+.155,.114,t+.157,cut?light:trim)
     if(cut){
       square(head,'oak',u,hi+.051,.5*t+.074,w+.184,.185,.221,wood)
       for(const a of [-1,1])rod(sill,at(u+w*a*.377,lo-.517,-t*.5-.029),at(u+w*a*.377,lo,-t*.5-.185),.066,'oak',wood)
       continue
     }
     const n=ceil(w/(saw?.419:quay?.237:.314))
     const W=(w-.081)/n
     for(let i=1;i<n;i++)square(head,trimMat,u+(i-.5*n)*W,y,-.008,.031,hi-lo,.041,trim)
     square(head,trimMat,u,hi-.287,.006,w,.051,.077,trim)
     if(!grain){
       gate.pane=glass(head,...at(u,.5*(lo+hi-.284),-.072),...size(w-.117,hi-lo-.365,.014),axis)
       gate.light32=glass(head,...at(u,hi-.158,-.068),...size(w-.126,.191,.016),axis)
     }
     if(ward){
       square(head,'oak',u,y-.113,.016,w,.054,.063,trim)
       const L=.376+.176*rad()
       for(let j=0;j<11;j++){
         const x=u+(j-5)*(w-.119)/11
         square(head,'linen',x,hi-.349-L*.5,-.5*t-.04+.017*sin(j),(w-.099)/11,L+.022*sin(j),.042,0xbcb296)
       }
     }else if(grain){
       const blind=quay?.553:.319
       for(let j=0;j<8;j++)square(head,'oak',u,hi-.097-blind*(j+.5)/8,.5*t+.114,w-.078,
         blind/8-.007,.061,j%4===1?0x866544:0xa1825c)
       for(const a of [-1,1])square(head,'jute',u+a*w*.332,hi-.107-blind*.5,.5*t+.151,.016,blind+.084,.022,0xc19961)
       square(head,'oak',u,hi-.093-blind,.5*t+.114,w-.047,.051,.093,tar)
     }else{
       for(let j=0;j<n;j++){
         const x=u+(j+.5-n*.5)*W
         for(const a of [-1,1])rod(head,at(x+a*W*.374,hi-.233,.048),at(x-a*W*.374,hi-.079,.048),.017,'oak',trim)
       }
     }
   }
 }
 panel(cursor,boundary,0,eaves)
}
function fret(k){
 const {p,U,V,eaves,element,box,draw,rod,trim,ward,quay,saw}=k
 for(const a of [-1,1]){
   const z=(V-.072)*a,off=quay?.713:saw?.321:.542
   const q=element('beam',0,eaves-.124,z,p.w+.044,.186,.143,'oak',trim,{axis:0,side:a,strength:1.213})
   const n=ceil(p.w/.801)
   for(let j=0;j<n;j++){
     const X=(j+.5-n*.5)*p.w/n
     box('oak',X,eaves-.201,z+off*.394*a,.122,.168,off+.151,wood,q,.117*a)
     box('oak',X,eaves-.311,z+off*.222*a,.152,.084,off*.872,tar,q)
     if(quay||ward){
       box('oak',X,eaves-.403,z+off*.147*a,.137,.106,off*.518,trim,q)
       draw('tube','steel',X,eaves-.263,z+a*(off*.673+.119),.017,.084,.017,gold,q,H)
     }
   }
   if(!ward&&!quay)continue
   for(const s of [-1,1]){
     const X=(U-.354)*s
     rod(q,[X,eaves-.761,z+a*.119],[X,eaves-.207,z+a*.572],.068,'oak',trim)
   }
 }
}
function galleryRoof(k){
 const {p,U,V,eaves,element,front,tint,box,draw,rod,rad}=k
 // Individual packed-earth bays, supported by lashed timber beams.
 for(const a of [-1,1])for(const b of [-1,1]){
   const x=a*U*.5,z=b*V*.5
   const q=element('roof',x,eaves+.127,z,U+.084,.339,V+.114,'wall',0x897454,{strength:1.452,invisible:true})
   p.decks.push(q)
   box(front,x,eaves+.195,z,U+.14,.249,V+.126,tint,q)
   const n=ceil(U/.194)
   for(let i=0;i<n;i++){
     const X=x+U*((i+.5)/n-.5)
     draw('tube','oak',X,eaves-.015,z,.093,V+.406,.094,i%2?tar:wood,q,H)
     if(i%2===0)box('jute',X,eaves-.036,z+b*V*.38,.031,.195,.071,0xbe9e73,q)
   }
   for(let j=0;j<4;j++)for(let i=0;i<5;i++){
     const Z=z+b*(V+.163)*((j+.5)/4-.5),X=x+U*((i+.5)/5-.5)
     draw('chip','dust',X,eaves+.292,Z,U*.191,.103+rad()*.19,V*.24,0x968063,q,.114,rad()*.421,.047)
   }
   const q2=element('beam',x,eaves-.201,z,U,.216,.204,'oak',wood,{strength:1.412,axis:0,side:b})
   for(let s of [-1,1])rod(q2,[x+s*.388*U,eaves-.498,z],[x+s*.201*U,eaves-.186,z],.084,'oak',wood)
 }
}
function lanternRoof(k){
 const {p,U,V,box,draw,glass,site,rod,element,eaves,rock,trim,front,tint}=k
 // Two north light monitors over the handling tables with actual glass,
 // inclined projectile tests and independent end closures.
 const run=V+.281,h=p.h-.106-eaves,gradient=h/run,F=hypot(1,gradient),a=atan(gradient)
 const n=4,W=(p.w+.276)/n
 for(let b=0;b<2;b++){
   const Z=run*(b-.5)
   for(let i=0;i<n;i++){
     const X=(i+.5-n*.5)*W,y=eaves+h*.5,z=Z-run*.5
     const owner=element('roof',X,y,Z,W,.153,run,'slate',0x887d65,{slope28:gradient,invisible:true,strength:.829})
     pitch28(owner,owner.box);p.decks.push(owner)
     box('oak',X,y-.034,Z,W+.002,.093,run*F+.014,wood,owner,a)
     box('zinc',X,y+.044,Z,W,.069,run*F+.013,0x897866,owner,a)
     for(let j=0;j<15;j++){
       const x=X+W*((j+.5)/15-.5)
       draw('tube','zinc',x,y+.091,Z,.027,run*F,.027,0x8f8474,owner,H+a)
       if(j%3===0)box('oak',x,y-.11,Z,.083,.112,run*F+.051,tar,owner,a)
     }
     const height=h-.304
     box('oak',X,eaves+.084,z,W,.197,.188,trim,owner)
     box('oak',X,p.h-.184,z,W,.16,.169,trim,owner)
     const pane=glass(owner,X,eaves+.168+height*.5,z,W-.132,height,.019,0)
     p.clerestories.push(pane)
     for(const side of [-1,1])box('oak',X+side*W*.48,y,z,.092,h,.127,trim,owner)
     for(let j=-1;j<=1;j++)box('oak',X+j*W*.25,y,z,.043,h,.091,trim,owner)
     box('oak',X,y,z,W,.048,.066,trim,owner)
     if(b===0){
       const gap={x:p.x+X,y,z:p.z+z,p,axis:0,side:-1,dx:0,dz:-1,width:W-.119,low:eaves+.158,high:p.h-.236,level:0,door:false,pane}
       p.apertures.push(gap);site.portals.push(gap)
     }
     if(i===0||i===n-1){
       const x=(U-k.t*.5)*(i===0?-1:1),N=ceil(run/.201)
       for(let j=0;j<N;j++){
         const z0=z+run*(j+.5)/N,Y=h*(1-j/N)
         const q=element('item',x,eaves+.5*Y,z0,k.t,Y,run/N+.003,p.material,p.tint,{invisible:true,strength:.68,frame:owner})
         box(front,x,eaves+.5*Y,z0,k.t,Y,run/N+.003,tint,q)
       }
     }
   }
 }
}
