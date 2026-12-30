import * as T from '../vendor/three.module.js'
import {beaten29} from './forecourt29.js'
import {pitch28} from './roof28.js'
import {masonry29,cutStone29} from './mason29.js'
import {fitLine29} from './fitLine29.js'
const {abs,PI,max,min,hypot,ceil,sin,cos,atan}=Math,H=PI*.5
const oak=0x65432a,tar=0x493322,steel=0x746355,rim=0xb89166,sand=0xc3ad8e
const finish={
 departure29:[0x335450,0x9f5942,0xf6dbaa,0x954f32],
 points29:[0x364c5a,0x735344,0xe7d099,0x78574c],
 roundhouse29:[0x565642,0x8e614b,0xe5c395,0x5f524c],
 garage29:[0x49342c,0x875036,0xd8c9a7,0x574745],
 print29:[0x4c382b,0x8a7155,0xd6be94,0x5e544c],
 school29:[0x573723,0x837152,0xdbcba8,0x635f57],
 shoes29:[0x6a3d2b,0x947c60,0xecdaaf,0x74635c],
 mule29:[0x433323,0x785842,0xcdc2a5,0x68605a],
 tool29:[0x683f2b,0x94765a,0xe2c692,0x705845],
 store29:[0x473a2c,0x8c7852,0xcbb297,0x5e5752],
 aid29:[0x53412d,0x8a6e4b,0xf2e3c7,0x716251],
 relaypass29:[0x493e33,0x8f7651,0xe2c37f,0x7d6856]
}
export function linehouse29(ctx){
 const {p,U,V,site,box,draw,rod,rad,element}=ctx
 const [paint,clay,band,roof]=finish[p.trade]
 const red=p.style==='redhouse',lobby=p.trade==='departure29'
 const stall=['garage29','mule29','roundhouse29','relaypass29'].includes(p.trade)
 const eaves=p.h-min(red?1.636:1.471,V*(red?.438:.42))
 p.material=red?'brick':'wall'
 p.tint=clay;p.wood=oak;p.clerestories=[];p.solidHeight29=eaves-.227
 p.thickness=ctx.t=red?.341:.398
 p.use=lobby?'desk':p.trade==='aid29'?'ward':red?'repair':'home'
 p.region27=red?'works':'fort'
 Object.assign(ctx,{paint,clay,band,roof,eaves,red,lobby,stall})
 for(const axis of [0,1])for(const side of [-1,1])facade(ctx,axis,side)
 tileRoof(ctx)
 if(lobby||stall||p.trade==='school29')porch(ctx)
 const W=p.w-.517,D=p.d-.512
 if(red||p.trade==='school29'||p.trade==='aid29'){
   const nx=ceil(W/(lobby?.624:2.366)),nz=ceil(D/(lobby?.614:.184))
   for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){
     const x=W*((i+.5)/nx-.5),z=D*((k+.5)/nz-.5)
     const col=lobby?((i===1||i===nx-2||k===1||k===nz-2)?0x62473b:((i+k)%2===1?0xdac6ab:0xc8bda4)):0x956749
     const c=new T.Color(col).multiplyScalar(.85+rad()*.234)
     box(lobby?'plaster':'oak',x,.004,z,W/nx-.005,.058,D/nz-.004,c,null)
     if(!lobby&&k%3===1)for(const s of [-1,1])box('zinc',x+(W/nx*.5-.083)*s,.034,z,.014,.003,.014,steel,null)
   }
 }else box(beaten29(),0,0,0,W,.058,D,0xf4d5b1,null)
 const low=eaves-.634
 for(const s of U>4.24?[-1,1]:[0]){
   const x=s*U*.413+.026
   const q=element('lamp',x,low,.062,.289,.284,.281,'zinc',paint,{ray:true,invisible:true,strength:.112})
   site.lamps.push({part:q,x:p.x+x,y:low-.117,z:p.z+.062,p,level:0,power:red?1.522:1.292})
   rod(q,[x,p.h-.252,.062],[x,low+.181,.062],.012,'wire',tar,true)
   if(red){
     draw('tube','steel',x,low+.151,.062,.064,.213,.064,0xb99061,q)
     draw('conic','zinc',x,low+.019,.062,.219,.148,.219,paint,q)
     draw('rim','steel',x,low-.059,.062,.224,.211,.224,0xb68956,q,H)
     draw('round','shine',x,low-.081,.062,.071,.103,.071,0xffe2ae,q)
   }else ctx.attach(q,'oilbox29',x,low-.236,.063,.47,.702)
 }
 fitLine29(ctx)
}
function facade(ctx,axis,s){
 const {p,U,V,site,t,rad,paint,clay,band,eaves,red,lobby,stall,box,draw,rod,element,glass,sign}=ctx
 const A=(axis?V-t:U),depth=(axis?U:V)-t*.5
 const at=(u,y,v=0)=>axis?[s*(depth+v),y,u]:[u,y,s*(depth+v)]
 const dim=(w,h,d)=>axis?[d,h,w]:[w,h,d]
 const trim=(q,m,u,y,v,w,h,d,c)=>box(m,...at(u,y,v),...dim(w,h,d),c,q)
 const angle=axis?H*s:s>0?0:PI,stone=masonry29()
 const wall=(l,r,b,h,what='post')=>{
   if(r-l<.015||h-b<.015)return null
   const w=r-l,y=(b+h)*.5,u=(l+r)*.5,post=what==='post'
   const q=element('panel',...at(u,y),...dim(w,h-b,t),p.material,clay,{axis,side:s,bearing:post,wallType:what,strength:post?1.229:.967,invisible:!red})
   p.panels.push(q)
   if(post)p.bearings.push(q)
   if(!red){
     q.rock29=[0xcab796,0xe5cdab,0xc5b5a1,0xddc2a1][(p.hash+(axis?1:0))&3]
     trim(q,stone,u,y,0,w,h-b,t,q.rock29)
   }
   if(b<.021){
     trim(q,cutStone29(),u,.181,.012,w,.367,t+.109,0x908373)
     trim(q,red?'plaster':'brick',u,.385,.041,w,.091,t+.149,band)
     const n=ceil(w/.532)
     for(let i=0;i<n;i++)trim(q,cutStone29(),l+(i+.5)*w/n,.171,t*.5+.064,w/n-.01,.332,.042,i%3===1?0x8a765f:0xaa9484)
   }
   if(h>eaves-.037){
     trim(q,red?'brick':'oak',u,h-.171,.051,w+.003,.282,t+.171,red?clay:oak)
     trim(q,red?'plaster':'oak',u,h-.067,.149,w+.016,.117,t+.194,red?band:tar)
     trim(q,'oak',u,h-.232,-t*.5-.04,w,.137,.117,oak)
     const n=ceil(w/(red?.249:.354))
     for(let j=0;j<n;j++)trim(q,red?'plaster':'oak',u+w*((j+.5)/n-.5),h-.229,t*.5+.149,red?.136:.084,.167,red?.128:.291,red?band:oak)
   }
   if(post){
     if(red){
       const post=min(w-.003,.433)
       trim(q,'brick',u,eaves*.48,t*.5,post,eaves*.933,.234,clay)
       for(let i=0;i<ceil(eaves/.24);i++){
         const y=i*.24+.257
         if(y>eaves-.223)continue
         const stone=i===1||abs(y-2.497)<.1||abs(y-1.037)<.12||i>1&&u+post*.5>A-.341&&i%2===1
         trim(q,stone?'plaster':'brick',u,y,.283,post+(stone?.073:0),.231,.071,stone?band:clay)
       }
     }else{
       trim(q,'oak',u,y,-.221,.161,h-b,.154,oak)
       if(axis===0)trim(q,'oak',u,y,.149,.138,h-b,.162,tar)
       for(const y of [.238,eaves-.38])trim(q,cutStone29(),u,y,.18,.186,.123,.16,0x85705c)
     }
   }
   return q
 }
 const cut=[]
 if(axis){
   if(lobby||p.trade==='points29'||p.trade==='roundhouse29'||p.trade==='aid29'){
     cut.push([0,1.578,true])
     if(A>2.79)for(const b of [-1,1])cut.push([b*A*.672,1.088,false])
   }else for(const b of [-1,1])cut.push([b*A*.47,min(1.635,A*.676),false])
 }else{
   cut.push([0,stall?2.201:lobby?2.192:1.499,true])
   if(A>=4.223)for(const b of [-1,1]){
     cut.push([b*A*.382,min(1.421,A*.271),false],[b*A*.774,min(1.473,A*.28),false])
   }
   else for(const b of [-1,1])cut.push([b*A*.663,min(1.431,A*(stall?.387:.463)),false])
 }
 cut.sort((a,b)=>a[0]-b[0])
 let left=-A
 for(const [u,w,door]of cut){
   const l=u-w*.5,r=u+w*.5
   const low=door?0:red?.937:1.022
   const high=door?(stall?min(eaves-.521,2.952):lobby?2.967:red?2.522:2.239):red?min(eaves-.807,lobby?3.256:2.858):min(eaves-.419,2.374)
   wall(left,l,0,eaves)
   const sill=wall(l,r,0,low,'sill')
   const head=wall(l,r,high,eaves,'lintel')
   left=r
   const [x,y,z]=p.toWorld(...at(u,(low+high)*.5))
   const gate={p,axis,side:s,dx:axis?s:0,dz:axis?0:s,level:0,x,y,z,width:w,low,high,door}
   p.apertures.push(gate);site.portals.push(gate)
   if(door)p.doors.push(gate)
   for(const a of [-1,1]){
     trim(head,'oak',u+a*(.5*w-.026),y,.033,.091,high-low+.043,t+.124,paint)
     trim(head,red?'plaster':'oak',u+a*(.5*w+.053),y,.214,.086,high-low+.113,.111,red?band:oak)
   }
   trim(head,'oak',u,high+.028,.031,w+.158,.114,t+.139,paint)
   if(red){
     const n=13
     for(let i=0;i<n;i++){
       const f=(i-6)/6,v=u+f*(w+.083)*.47
       const h=(i===6?.36:.238)
       box(i===6||i===0||i===12?'plaster':'brick',...at(v,high+.186+.137*(1.-f*f),t*.5+.089),...dim((w+.221)/n-.003,h,.187),i===6?band:0xb47651,head,axis?-f*.21:0,0,axis?0:-.21*f)
     }
   }else{
     trim(head,'oak',u,high+.134,.114,w+.228,.106,t+.206,oak)
     trim(head,'oak',u,high+.207,.169,w+.338,.079,t+.248,tar)
   }
   if(door){
     sign(head,axis&&s===1&&lobby?'行李房':p.label,...at(u,min(eaves-.203,high+(red?.667:.442)),.321),angle,lobby?1.986:1.463,lobby?.4:.284,paint)
     trim(null,cutStone29(),u,.022,.043,w+.133,.051,.713,sand)
     for(const a of [-1,1]){
       const v=u+a*w*.492
       const d=stall?.934:.627
       const hold=element('leaf',...at(v,(high-.083)*.5,-.069-d*.5),...dim(.075,high-.139,d),'oak',oak,{axis:1-axis,side:a,strength:.831,frame:head,invisible:true})
       for(let j=0;j<5;j++)trim(hold,'oak',v,.495*high,-.069-(j+.5)*d*.2,.071,high-.104,d*.2-.005,j%2?paint:oak)
       for(const Y of [.263,1.259,high-.143]){
         trim(hold,'steel',v-.037*a,Y,-.069-d*.5,.032,.071,d-.012,steel)
         for(let j=0;j<4;j++)trim(hold,'zinc',v-.061*a,Y,-.153-j*d*.219,.02,.021,.022,rim)
       }
       draw('rim','zinc',...at(v-.069*a,1.021,-d+.097),.062,.067,.061,rim,hold,0,angle+H)
     }
   }else{
     trim(sill,red?'plaster':'oak',u,low-.073,.054,w+.332,.158,t+.186,red?band:oak)
     const rows=red?5:4,cols=red?4:6
     for(let i=1;i<cols;i++)trim(head,'oak',l+i*w/cols,y,.051,i*2===cols?.064:.029,high-low,.078,paint)
     for(let j=0;j<=rows;j++)trim(head,'oak',u,low+(high-low)*j/rows,.064,w,j%rows?.033:.063,.089,paint)
     for(const a of [-1,1]){
       const pane=glass(head,...at(u+.24*w*a,y,.009),...dim(w*.467-.024,high-low-.038,.016),axis)
       gate.pane=pane;p.clerestories.push(pane)
     }
   }
 }
 wall(left,A,0,eaves)
}

function tileRoof({p,site,U,V,t,eaves,red,roof,paint,clay,band,rad,lobby,box,draw,element,rod}){
 const span=2*U+.581,run=V+.482,top=p.h-.141
 const rise=top-eaves,steep=rise/V,ratio=hypot(1,steep)
 const count=U>4.1?6:4
 const W=span/count,rc=[]
 for(let j=0;j<count;j++){
   const x=(j+.5-count*.5)*W
   const truss=element('beam',x,eaves-.211,0,W,.217,.178,'oak',tar,{axis:0,side:j<count/2?-1:1,strength:1.21})
   const X=x+(x<0?1:-1)*W*.37
   box('oak',X,eaves-.21,0,.137,.177,p.d+.416,oak,truss)
   box('zinc',X,eaves-.161,0,.166,.287,.14,steel,truss)
   box('oak',X,(top+eaves)*.5-.221,0,.121,rise+.01,.104,tar,truss)
   rc.push([])
   for(const s of [-1,1]){
     const slope=steep*s,angle=atan(slope),z=run*.5*s,y=top-z*slope
     const q=element('roof',x,y,z,W,.198,run,red?'zinc':'slate',roof,{slope28:slope,invisible:true,strength:red?1.014:.891})
     pitch28(q,q.box)
     p.decks.push(q);rc[j].push(q)
     const cover=red?'brick':'slate',L=run*ratio
     box(cover,x,y,z,W+.009,.194/ratio,L+.011,roof,q,angle)
     box('oak',x,y-.116,z,W+.001,.057,L,oak,q,angle)
     const n=ceil(W/(red?.203:.181))
     for(let i=0;i<n;i++){
        const a=x+W*((i+.5)/n-.5)
        if(red)box('brick',a,y+.108,z,W/n*.91,.052,L+.032,new T.Color(roof).multiplyScalar(.894+.298*rad()),q,angle)
        else draw('tube','slate',a,y+.114,z,.063,L+.016,.063,new T.Color(roof).multiplyScalar(1.04+rad()*.24),q,angle+H)
        if(i%2===0)box('oak',a,y-.191,z,.059,.104,L+.003,tar,q,angle)
        draw('tube','slate',a,top-rise-steep*.482+.077,run*s,.051,.056,.051,0x7d7160,q,angle+H)
     }
     for(let i=0;i<ceil(run/.336);i++){
        const d=(i+.45)/ceil(run/.336),Z=run*d*s,Y=top-d*run*steep
        box(cover,x,Y+.146,Z,W+.013,.042,.043,new T.Color(roof).multiplyScalar(.96+.24*rad()),q,angle)
        if(i%3===1)box('oak',x,Y-.233,Z,W+.003,.074,.091,tar,q)
     }
     box('oak',x,top-run*steep-.102,run*s,W+.004,.171,.114,paint,q)
     if(s===1){
       draw('tube',red?'brick':'slate',x,top+.161,0,.126,W+.028,.126,roof,q,0,0,H)
       for(let k=0;k<ceil(W/.36);k++){
         draw('tube',cover,x+(k+.5)*W/ceil(W/.36)-W*.5,top+.168,0,.137,.054,.137,red?0xa37251:0x817869,q,0,0,H)
       }
     }
     rod(truss,[X,eaves-.153,V*s],[X,top-.264,0],.107,'oak',tar)
     rod(truss,[X,eaves-.172,s*V*.762],[X,top-.222-rise*.433,s*V*.421],.064,'oak',oak)
   }
 }
 // Stepped masonry follows the inner roof line. Small gable lights are
 // made of individual louvres; each side belongs to the nearest roof bay.
 for(const a of [-1,1]){
   const count0=2*ceil(V/.197),L=p.d/count0
   const X=a*(U-t*.44)
   for(let i=0;i<count0;i++){
     const d=(i+.5)*L-V,h=top-eaves-abs(d)*steep-.123
     if(h<.009)continue
     const owner=rc[a<0?0:count-1][d>0?1:0]
     const q=element('item',X,eaves+h*.5,d,t,h,L+.001,red?'brick':'wall',clay,{frame:owner,invisible:true,strength:.921})
     box(red?'brick':masonry29(),X,eaves+h*.5,d,t,h,L+.004,red?clay:0xcfbea1,q)
     if(abs(d)<V*.244){
       const Y=eaves+rise*.303
       box('oak',X+a*t*.511,Y,d,.059,.317,L+.011,tar,q)
       for(let j=0;j<5;j++)box('oak',X+a*t*.637,Y+.064*j-.124,d,.067,.036,L+.004,paint,q,0,0,-a*.32)
     }
   }
   for(const s of [-1,1]){
     const q=rc[a<0?0:count-1][s>0?1:0]
     for(let j=0;j<2;j++)box('oak',a*(span*.5-.046+j*.036),top-run*steep*.5-.014+j*.113,s*run*.5,.083,.147,run*ratio+.237,j&&red?band:paint,q,atan(s*steep))
   }
 }
}
function porch(ctx){
 const {p,site,U,V,eaves,red,lobby,paint,band,roof,box,draw,rod,element,sign}=ctx
 const front= -V
 const H0=lobby?3.92:min(eaves-.14,2.946),span=p.w-.413,L=lobby?1.856:1.171
 const n=span>8?4:2,W=span/n
 const anchors=[]
 for(let j=0;j<n;j++){
   const x=(j+.5)*W-span*.5
   const q=element('beam',x,H0-.176,front-.487*L,W,.246,L,'oak',paint,{strength:.791,invisible:true,side:-1,axis:0})
   box('oak',x,H0-.169,front-.492*L,W+.017,.131,L+.095,paint,q,-.184)
   box('zinc',x,H0-.265,front-L,W+.035,.151,.112,paint,q)
   for(let k=0;k<12;k++){
     const a=(k+.5)*W/12+x-.5*W
     box(red?'zinc':'slate',a,H0-.068,front-.498*L,W/12-.006,.076,L+.113,roof,q,-.184)
     if(k%2===1)box('oak',a,H0-.257,front-.494*L,.051,.087,L+.098,oak,q,-.184)
     box('oak',a,H0-.361,front-L,.082,.137,.088,red?band:oak,q)
   }
   if(lobby&&j===1){
     draw('tube','zinc',0,H0+.334,front-.576,.524,.163,.524,steel,q,H)
     draw('tube','paper',0,H0+.334,front-.679,.484,.067,.484,0xd7caaf,q,H)
     for(let k=0;k<60;k++){
       const a=PI*k/30
       box('wire',.404*sin(a),H0+.334+.404*cos(a),front-.724,k%5?.01:.021,k%5?.034:.103,.019,0x493822,q,0,0,-a)
     }
     const at=[0,H0+.334,front-.744]
     for(const a of [2.84,4.431]){
       const R=a>4?.316:.214
       rod(q,at,[R*sin(a),H0+.334+R*cos(a),front-.751],.027,'wire',0x312820)
     }
     draw('tube','zinc',0,H0+.334,front-.771,.031,.117,.031,steel,q,H)
   }
   anchors.push(q)
 }
 for(const b of [-1,1])for(const i of (n===4?[.471,.952]:[.914])){
    const x=b*.5*span*i,z=front-L+.145
    const q=element('iron',x,H0*.457,z,.148,H0*.914,.148,red?'steel':'oak',paint,{invisible:true,strength:1.104})
    if(red){
      draw('tube','zinc',x,H0*.486,z,.079,H0*.915,.079,paint,q)
      for(const h of [.241,.332,.421,H0-.594,H0-.493,H0-.418])draw('tube','zinc',x,h,z,.107,.059,.107,0xc0a984,q)
    }else box('oak',x,H0*.472,z,.163,H0*.938,.159,oak,q)
    box(cutStone29(),x,.126,z,.281,.261,.296,sand,q)
    rod(q,[x,H0-.967,z],[x,H0-.284,z+.746],.081,'oak',paint)
    for(const side of [-1,1]){
       rod(q,[x,H0-.781,z],[x+side*.421,H0-.293,z],.067,'oak',paint)
    }
 }
}
