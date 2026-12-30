import {addCarpentry19} from './structure19.js'
import {masonry29} from './mason29.js'
const {abs,min,max,ceil,PI,sin,cos,hypot}=Math,H=PI*.5
const slate=0x776758,wall=0x886e51,cream=0xd4c5a2,wood=0x654131
const worn=[0x998368,0xc1a884,0xb18b62,0x958165,0x9e9076]
export function stoneWorks29(ctx){
 const {site,p,U,V,box,draw,rod,furniture,attach,sign,rad}=ctx
 const width=p.w,depth=p.d
 p.material='wall';p.thickness=.337;p.wood=wood;p.tint=wall;p.use='relay'
 p.solidHeight29=p.h-.318
 p.left=p.trade==='east29'?1:-1
 p.region27='fort';p.clerestories=[]
 const {rise,levels}=p
 const qstyle=masonry29()
 const chunk=(k,level,x,y,z,w,h,d,m,col,opt={})=>{
   const q=site.part(p,k,level,x,y,z,w,h,d,m,col,opt)
   if(!opt.invisible)box(m,x,y,z,w,h,d,col,q)
   return q
 }
 const E={site,p,kit:site.fabric,element:chunk,box,shape:draw,style:'wall',shade:wall,timber:wood,trim:slate}
 const t=p.thickness,chamfer=p.levels>2?.752:.688
 const tone=p.levels===3?0xd4ccba:0xe6d5b6
 for(let level=0;level<levels;level++){
   const h=level*rise
   for(const side of [-1,1])for(const axis of [0,1]){
     const limit=(axis?V:U)-chamfer
     const depth=side*((axis?U:V)-t*.5)
     const along=(u,y,o=0)=>axis?[depth+side*o,h+y,u]:[u,h+y,depth+side*o]
     const size=(w,y,d)=>axis?[d,y,w]:[w,y,d]
     const beam=(q,m,u,y,o,w,b,d,col)=>box(m,...along(u,y,o),...size(w,b,d),col,q)
     const door=!level&&axis===0
     const visible=!(axis&&side===p.left)
     const cuts=door?[[0,1.582,0,2.123]]:!visible?[]:level===0?[[0,1.092,1.258,1.717]]:
       [[-limit*.468,1.064,1.113,1.796],[limit*.468,1.064,1.113,1.796]]
     const piece=(a,b,lo,hi,style='post')=>{
       if(b-a<.041||hi-lo<.051)return
       const u=(a+b)*.5,w=b-a,bearing=style==='post'
       const q=chunk('panel',level,...along(u,(hi+lo)*.5),...size(w,hi-lo,t),'wall',wall,
         {axis,side,bearing,wallType:style,strength:bearing?1.423:1.118,invisible:true})
       q.rock29=tone
       box(qstyle,...along(u,(hi+lo)*.5),...size(w,hi-lo,t),tone,q)
       p.panels.push(q)
       if(bearing)p.bearings.push(q)
       if(lo<.08){
         beam(q,'slate',u,.176,.028,w,.312,t+.127,slate)
         beam(q,qstyle,u,.378,.024,w-.008,.161,t+.101,tone)
         const N=max(1,ceil(w/.474))
         for(let j=0;j<N;j++){
           beam(q,'slate',a+w*(j+.5)/N,.224,.231,w/N-.011,.158,.086,worn[(j+level)%5])
         }
       }
       if(hi===rise){
         beam(q,'brick',u,rise-.3,.018,w,.168,t+.074,0x8a6347)
         beam(q,'slate',u,rise-.157,.032,w,.139,t+.131,0x8b8478)
         beam(q,qstyle,u,rise-.053,.049,w,.112,t+.18,cream)
         const n=ceil(w/.293)
         for(let j=0;j<n;j++)beam(q,'slate',a+w*(j+.5)/n,rise-.256,.221,w/n-.009,.103,.089,worn[(j+side+3)%5])
       }
       if(bearing){
         for(let j=1;j<6;j++){
            const y=.243+.406*j
            const dx=min(.234,w*.254)
            const X=u+((j+level)%2?1:-1)*dx
            if(rad()<.35)beam(q,'brick',X,y,.176,min(.18,w-.011),.17,.051,0x755843)
            if(rad()<.32)draw('chip','dust',...along(X,y+.032,.183),...size(.116,.066,.036),worn[j%5],q,.007,.084,rad()*.21)
         }
       }
       return q
     }
     let left=-limit
     for(const [u,w,lo,hi] of cuts){
       const a=u-w*.5,b=u+w*.5
       piece(left,a,0,rise)
       const bottom=piece(a,b,0,lo,'sill'),top=piece(a,b,hi,rise,'lintel')
       const [x,y,z]=p.toWorld(...along(u,(hi+lo)*.5))
       const gate={p,level,x,y,z,axis,side,width:w,door,low:lo+h,high:hi+h,dx:axis?side:0,dz:axis?0:side}
       p.apertures.push(gate);site.portals.push(gate)
       if(door)p.doors.push(gate)
       for(const s of [-1,1]){
         const high=hi-lo,n=ceil(high/.252)
         for(let j=0;j<n;j++){
           const y=lo+(j+.5)*high/n
           beam(top,'slate',u+(w*.5+.067)*s,y,.041,.152,high/n-.009,t+.194,worn[(j+3*level)%5])
         }
         beam(top,'oak',u+s*(w*.5-.021),(lo+hi)*.5,-t*.441,.073,hi-lo+.083,.129,wood)
         if(door)beam(top,'zinc',u+s*(w*.5-.034),1.09,.063,.087,2.131,t+.068,0x5f5148)
       }
       beam(top,'slate',u,hi+.096,.02,w+.38,.173,t+.246,0x99836e)
       if(door){
         sign(top,p.name,...along(0,hi+.42,.258),side===1?0:PI,1.256,.311)
         beam(null,'slate',0,.023,0,w+.101,.055,t+.424,0xa59279)
       }else{
         beam(bottom,'slate',u,lo-.037,.013,w+.332,.126,t+.323,0xb4a18e)
         beam(bottom,'oak',u,lo+.037,-t*.496,w+.22,.044,.241,0x735035)
         // Pivot brackets and rolled weather screen. No invisible window.
         for(const a of [-1,1]){
           beam(top,'steel',u+a*w*.421,hi-.029,.186,.043,.141,.098,0x716047)
         }
         draw('tube','linen',...along(u,hi-.046,.221),.056,w+.118,.056,0x967356,top,axis?H:0,0,axis?0:H)
       }
       left=b
     }
     piece(left,limit,0,rise)
     const girder=chunk('beam',level,...along(0,rise-.164,-.16),...size(2*limit,.154,.143),'oak',wood,{axis,side,strength:1.21})
     for(let i=0;i<5;i++){
       beam(girder,'oak',(i-2)*limit*.391,rise-.149,.188,.141,.149,.22,wood)
     }
   }
   // Four dressed returns. Narrow bays track the bevel at each corner,
   // so a cut removes only the part that was hit.
   for(const sx of [-1,1])for(const sz of [-1,1]){
     const L=chamfer/5
     for(let j=0;j<5;j++){
       const x=sx*(U-chamfer+(j+.5)*L),z=sz*(V-L*j)
       const D=max(L+.036,min(t*1.431,z*sz-V+chamfer+.021))
       const o=z-.5*sz*D
       const q=chunk('panel',level,x,h+.5*rise,o,L+.002,rise,D,'wall',wall,
         {axis:0,side:sz,bearing:true,wallType:'post',strength:1.47,invisible:true})
       q.rock29=tone
       box(qstyle,x,h+.5*rise,o,L+.001,rise,D,tone,q)
       p.bearings.push(q);p.panels.push(q)
       if(j%2===0){
         const count=ceil(rise/.239)
         for(let i=0;i<count;i++){
           const y=h+(i+.5)*rise/count
           box('slate',x,y,z-.116*sz,.383,rise/count-.011,.228,worn[(i+j+level)%5],q,0,sx*sz*PI*.25)
         }
       }
     }
   }
 }
 addCarpentry19(E)
 for(const q of p.decks.filter(q=>q.kind==='roof')){
    const s=q.x<0?-1:1,y=p.h
    for(let j=0;j<6;j++){
      const z=depth*((j+.5)/6-.5)
      box(qstyle,s*(U-.139),y+.176,z,.336,.386,depth/6-.012,tone,q)
      if(j%2===0)box(qstyle,s*(U-.139),y+.521,z,.352,.31,depth/6-.029,tone,q)
    }
    for(const a of [-1,1])for(let j=0;j<3;j++){
      const x=s*(j+.5)*(U-.31)/3
      box(qstyle,x,y+.173,a*(V-.136),(U-.31)/3,.346,.336,tone,q)
      if(j!==1)box('slate',x,y+.504,a*(V-.136),(U-.31)/3-.018,.321,.345,worn[(j+2)%5],q)
    }
 }
 const signX=-p.left
 for(let i=0;i<p.levels;i++){
    const h=i*rise
    const key=i===0?'railbox28':i===1?'reelcart28':'fitter28'
    const a=furniture(key,signX*(U-t-.739),0,-signX*H,i===2?.856:.911,0xe3d4c7,'oak',1.032,null,i)
    if(i===0){
      attach(a.q,'oilbox29',a.x,h+.819,a.z,.327,.814)
      furniture('marline27',signX*(U-t-.79),1.359,0,.678,0xfce8d5,'oak',.698,null,i)
    }
    const q=chunk('lamp',i,-.13,h+2.342,.14,.208,.263,.207,'zinc',0x674832,{strength:.19,invisible:true,ray:true})
    rod(q,[-.13,h+rise-.128,.14],[-.13,h+2.469,.14],.012,'wire',0x80685a,true)
    draw('conic','zinc',-.13,h+2.403,.14,.147,.103,.148,0x847241,q)
    draw('round','shine',-.13,h+2.313,.14,.048,.073,.048,0xf4d59b,q)
    site.lamps.push({part:q,p,level:i,x:p.x-.13,y:h+2.246,z:p.z+.14,power:.689})
 }
}
