import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {carriage28} from './carriage28.js'
import {id29} from './railcar29.js'
import {tunnel29} from './vault29.js'
import {stopblocks29} from './railBed29.js'
import {handling29} from './forecourt29.js'
import {apron28} from './apron28.js'

const {abs,min,max,hypot,PI,cos,sin}=Math,H=PI*.5
const white=0xffffff,iron=0x73665c
function carriageTools(work,car){
 const {ctx,site,draw,box}=work
 const {x,z,body}=car
 const {area}=site
 body.disabled=true
 const hull=(u,y,v,w,h,d)=>ctx.rect(x+u,y,z+v,w,h,d)
 function hard(u,y,v,w,h,d,walk=true){
   const b=hull(u,y,v,w,h,d)
   b.strike='metal';b.staticRail27=true;b.rayOnly=!walk
   area.boxes.push(b);if(walk)area.solids.push(b)
   return b
 }
 function piece(key,u,y,v,w,h,d,life=1.15,mat='steel',ray=false){
   const q=ctx.addPart(hull(u,y,v,w,h,d),mat==='glass'?'pane': mat==='steel'?'iron':'furniture',mat,mat==='oak'?0x75512b:mat==='glass'?0xc0d4c5:iron,life,null,null,ray)
   q.model=key;q.train29=true
   if(mat==='glass')q.box.strike='window'
   return q
 }
 function put(key,q=null,u=0,y=0,v=0,a=0,tint=white){
   const r=prop19(key)
   return draw(q,r.g,r.mat,x+u,y,z+v,1,1,1,tint,0,a)
 }
 return {x,z,area,hull,hard,piece,put}
}
// Local z is measured from the centre of the running frame. The walkable
// driver's station only occupies its rearmost two metres.
function engine(work,car){
 const {site,ctx,draw,box}=work
 const {x,z,area,hard,piece,put}=carriageTools(work,car)
 const panels=[],guards=[],boxes=[],roof=[],jumps=[],edges=[]
 const entry=-4.007,pad=1.305
 const cab=site.engine29={name29:'蒸汽机车 · 二七',access29:'登上司机室',entry29:z+entry,half29:5.692,x,z,pad,panels,guards,boxes,roof,jumps,edges}
 for(const key of ['chassis29','drive29','barrel29','smoke29','cabin29'])put(key)
 // Keep the curved voids above the boiler, gaps by the axles and both
 // windows open to projectiles. Movement also tests the underframe.
 hard(0,.01,.071,2.09,1.062,9.924).walkOnly19=true
 hard(0,.913,-.012,2.681,pad-.913,9.901,false)
 hard(0,.377,1.289,2.718,.945,7.441)
 hard(0,.33,5.121,2.334,.92,.409)
 hard(0,.169,-4.297,1.746,.736,1.186,false)
 hard(0,.319,-2.995,2.482,.679,1.594,false)
 hard(0,pad,-2.306,2.694,2.51,.163)
 for(let j=-4;j<=4;j++){
   const h=2.486+j*.223-.11,r=Math.sqrt(1-(j*.223)**2)
   hard(0,h,1.277,r*1.986,.224,6.956,false)
 }
 for(const [a,b,top,r]of [[0,3.623,4.403,.398],[0,4.674,4.044,.251],[0,4.88,2.861,.317],[0,.74,3.946,.478],[0,-1.13,3.873,.432]]){
   const low=b>4.8?2.176:3.304
   hard(a,low,b,2*r,top-low,2*r,false)
 }
 const hood=piece('cabroof29',0,3.745,-3.57,3.177,.317,3.135,2.342)
 put('cabroof29',hood);roof.push(hood)
 const control=piece('controls29',0,1.31,-2.765,2.468,2.234,.794,1.322)
 put('controls29',control);boxes.push(control)
 // A vertical spring clip below the rear glazing keeps both boots and
 // the cross-cab path clear even when the cab is crowded.
 const desk=piece('clerkclip29',.742,1.883,-4.73,.61,.403,.112,.846,'oak')
 box(desk,'oak',x+.742,2.086,z-4.749,.61,.388,.033,0x9e774a)
 for(const u of [.511,.967])box(desk,'steel',x+u,2.192,z-4.694,.056,.141,.054,0xb1895d)
 const r=prop19('shiftbook29')
 const record=draw(desk,r.g,r.mat,x+.734,2.056,z-4.752,1,1,1,white,H,0,-.014)
 site.logbook29={q:desk,record,x,z,cab,standing:new T.Vector3(x+.219,pad,z-3.687),
   eye:new T.Vector3(x+.734,2.061,z-4.672)}
 boxes.push(desk)
 // Transoms, rear panel, window mullions and the inner rack.
 hard(0,pad,-4.869,2.744,1.091,.161)
 hard(0,3.505,-4.871,2.714,.296,.156)
 hard(0,2.372,-4.881,.467,1.143,.151)
 const plate=id29('石太鐵路','二　七')
 for(const side of [-1,1]){
   hard(1.203*side,2.362,-4.866,.151,1.171,.16)
   hard(1.339*side,pad,-4.881,.163,2.466,.144)
   hard(1.339*side,pad,-2.752,.159,1.093,.931)
   hard(1.339*side,2.36,-3.141,.151,1.252,.137)
   hard(1.339*side,3.56,-3.561,.159,.269,2.636)
   const glass=piece('cabpane29',side*.693,2.413,-4.87,.853,1.061,.018,.183,'glass',true)
   draw(glass,'box','glass',x+side*.693,2.941,z-4.87,.853,1.061,.018,0xaaa39e)
   panels.push(glass)
   const small=piece('sideglass29',side*1.339,2.413,-2.73,.023,1.113,.603,.178,'glass',true)
   draw(small,'box','glass',x+side*1.339,2.969,z-2.73,.023,1.113,.603,0xb6bcaa)
   panels.push(small)
   draw(null,'plane',plate,x+1.427*side,1.972,z-2.747,.761,.321,1,white,0,side*H)
   const ramp=piece('gangway28',side*2.357,-.022,entry,2.134,1.379,1.716,1.251,'oak',true)
   put('gangway28',ramp,side*2.357,-.009,entry,H*side,0xd4b697);jumps.push(ramp)
   ramp.box.surfaceTrace=(ray,pt)=>{
     const grad=pad/2.07,d=ray.direction.y+ray.direction.x*side*grad
     if(abs(d)<.000001)return false
     const t=(pad-(side*(ray.origin.x-x)-1.322)*grad-ray.origin.y)/d
     if(t<0)return false
     ray.at(t,pt)
     const u=side*(pt.x-x)
     return abs(pt.z-cab.entry29)<.869&&u>=1.296&&u<=3.425
   }
   for(const a of [-1,1]){
     const post=hard(side*2.375,-.053,entry+a*.861,2.054,2.063,.084)
     Object.defineProperty(post,'disabled',{get:()=>ramp.broken})
     post.walkOnly19=true;post.strike='timber';post.part19=ramp
     guards.push(post)
   }
 }
 cab.surface=(pos,prior,feet,grounded)=>{
   const a=abs(pos.x-x),b=pos.z-z
   if(a>3.414||b< -4.894||b> -2.36||prior>pad+1.19)return -Infinity
   if(a<=1.327)return prior>=pad-(grounded?.231:.138)&&feet>=pad-.19?pad:-Infinity
   if(abs(b-entry)>.928||jumps[pos.x>x?1:0].broken)return -Infinity
   const h=pad*T.MathUtils.clamp((3.392-a)/2.07,0,1)
   return h<=prior+(grounded?.212:.135)&&feet>h-.237?h:-Infinity
 }
 ;(site.shade27??=[]).push([x,z+1.29,1.316,3.792,.852,74,67,37],[x,z-3.619,1.427,1.543,.828,87,76,51])
 ctx.claim.push([x,z,1.516,5.431],[x,z+entry,3.426,.912])
 ;(site.vans29??=[]).push(cab)
}

function hopper(work,car,water){
 const {site,ctx,draw,rand,box,rod}=work
 const {x,z,hard,piece,put}=carriageTools(work,car)
 put('tenderbase29')
 hard(0,.21,0,2.571,1.09,7.974)
 const pile=(v,w,d,base,rise,count)=>{
   const q=piece('anthracite29',0,base-.098,v,w,.217+rise*.74,d,3.781,'slate',true)
   box(q,'dust',x,base-.027,z+v,w,.197,d,0x373333)
   const bands=12
   for(let j=0;j<bands;j++){
     const frac=(j+.5)/bands
     const u=(frac-.5)*w
     const c=.106+rise*.757*(1-(frac*2-1)**2)
     box(q,'dust',x+u,base+.461*c,z+v,w/bands+.006,c,d*.907,0x423d37)
   }
   for(let j=0;j<count;j++){
     const u=rand()-.5,t=rand()-.5
     const h=.014+rise*max(0,(1.028-3.97*u*u)*(1.013-2.34*t*t))
     const r=.047+rand()*.109+.068*(1-abs(u)*2)
     draw(q,'chip','dust',x+u*(w-.126),base+h+rand()*.133,z+v+t*(d-.152),r*1.263,r*.919,r*1.173,[0x373733,0x4a4541,0x39393b,0x55504b,0x484545][j%5],rand()*H,rand()*PI,rand()*H)
   }
   return q
 }
 if(water){
   put('tender29')
   hard(0,1.3,0,2.682,1.26,7.93)
   hard(0,2.56,1.26,2.669,.644,5.29)
   const serial=id29('煤水車','二　七')
   for(const side of [-1,1])draw(null,'plane',serial,x+side*1.363,1.909,z+.784,1.045,.406,1,white,0,H*side)
   pile(1.302,2.53,5.043,3.074,.519,493)
 }else{
   for(const s of [-1,1]){
     const end=piece('gondola29',0,1.306,s*3.962,2.668,1.357,.141,1.664,'oak')
     for(let j=0;j<7;j++)box(end,'oak',x,1.406+j*.198,z+3.962*s,2.637,.19,.116,0x886044)
     for(const u of [-1.171,-.406,.406,1.171])box(end,'zinc',x+u,1.979,z+4.044*s,.103,1.431,.063,iron)
     for(let j=0;j<4;j++){
       const Z=z+(j-1.5)*1.987
       const panel=piece('gondola29',s*1.302,1.294,Z-z,.201,1.381,1.976,1.31,'oak')
       for(let k=0;k<7;k++)box(panel,'oak',x+s*1.273,1.405+k*.198,Z,.114,.192,1.977,k%2?0x7d5239:0x885e43)
       for(const h of [1.354,2.634])box(panel,'zinc',x+s*1.268,h,Z,.194,.082,1.979,iron)
       for(const t of [-1,1]){
         box(panel,'zinc',x+s*1.354,1.968,Z+t*.892,.089,1.465,.129,iron)
         rod(panel,[x+s*1.381,1.326,Z+t*.844],[x+s*1.381,2.437,Z+t*.673],.043,'zinc',iron,true)
         for(let k=0;k<7;k++)draw(panel,'tube','zinc',x+s*1.403,1.398+k*.198,Z+t*.894,.019,.026,.019,0xcdb299,0,0,H)
         box(panel,'zinc',x+s*1.363,1.482,Z+t*.275,.081,.228,.13,0x968276)
         draw(panel,'tube','steel',x+s*1.42,1.37,Z+t*.279,.049,.287,.049,0xb7a296,H)
       }
       if(j===1)draw(panel,'plane',id29('井陘','煤　七五'),x+1.36*s,2.011,Z,.939,.444,1,white,0,H*s)
     }
   }
   for(let j=0;j<3;j++)pile((j-1)*2.56,2.391,2.532,2.418,.552+(j===2?.1:0),261)
   hard(0,1.238,0,2.352,1.296,7.696)
 }
 site.shade27.push([x,z,1.261,4.185,.93,78,76,54])
 ctx.claim.push([x,z,1.513,4.157])
}
function van(work,car,label,serial,index){
 const m=id29(label,serial)
 const t=carriage28(work.ctx,car,{
   base({draw}){
     const r=prop19('railsill29')
     draw(r.g,r.mat,0,0,0)
   },
   skipPanel:(s,b,i)=>index===2&&i===1&&s===1&&b<0,
   skipRoof:i=>index===2&&i===0,
   panel({s,b,c,q,pad,draw}){
     const front=s===b
     draw('box','zinc',1.419*s,pad+1.24,c,s*H,q,0x715e4a,1.437,.642,.046)
     draw('plane',front?m:id29('石太鐵路',serial),1.447*s,pad+1.24,c,s*H,q,0xffffff,1.373,.567,1)
   },
   fit({draw,solid,boxes,pad,panels}){
     function goods(key,u,v,s=1,angle=0,below=null){
       const o=prop19(key),y=below?below.box.max.y-.003:pad+.01
       const c=cos(angle),b=sin(angle)
       const W=(abs(c*o.w)+abs(b*o.d))*s,D=(abs(b*o.w)+abs(c*o.d))*s
       const q=solid('goods',u,y,v,W,(o.h-o.low)*s,D,1.007)
       draw(o.g,o.mat,u-(o.u*c+o.v*b)*s,y-o.low*s,v-(o.v*c-o.u*b)*s,angle,q,index===1?0xece1cd:0xffffff,s,s,s)
       boxes.push(q);q.model=key
       if(below)(below.carries27??=[]).push(q)
       return q
     }
     if(index===0){
       goods('rolls28',0,4.13,1,PI)
       goods('bales28',-.605,-4.099,.834)
       goods('bales28',.613,-4.063,.881)
     }else if(index===1){
       for(const s of [-1,1]){
          const a=goods('railbox28',s*.609,-4.098,.939)
          goods('railbox28',s*.609,-4.098,.888,0,a)
       }
       goods('reelcart28',-.617,4.112,1.098,PI)
       goods('railbox28',.556,4.095,.938,PI)
     }else{
       goods('fuel28',0,4.124,1.102,PI)
       for(let j=0;j<6;j++){
         const w=.977+j*.117
         draw('box','oak',-.13,pad+.064+j*.079,-4.163,.079*(j%2-.5),null,0x694932,w,.066,.653)
       }
       const lip=solid('ironrim',1.293,pad,-3.967,.144,.552,1.838,.881,'steel')
       panels.push(lip)
       for(let j=0;j<3;j++)draw('box','oak',1.278,pad+.095+j*.184,-3.977,0,lip,0x695340,.117,.179,1.775)
       for(let j=0;j<12;j++)draw('box','oak',1.307,pad+.431,-4.741+.14*j,0,lip,0x6e5749,.108,.2+.411*abs(sin(1.78*j)),.116,.14*cos(j),0,.056)
     }
   }
 })
 t.name29=label+' · '+serial
 work.site.vans29.push(t)
}
export function station29(ctx){
 const {site}=ctx,work=apron28(ctx)
 const [loco,tender,wagon,vanB,vanC,vanA]=site.train29
 engine(work,loco)
 hopper(work,{...tender,z:-20.166},true)
 hopper(work,{...wagon,z:-29.112},false)
 van(work,{...vanA,z:-4.477},'運棉車','四二五',0)
 van(work,{...vanB,z:-15.341},'工務車','一一八',1)
 van(work,{...vanC,z:-26.201},'木料車','六三六',2)
 stopblocks29(work)
 handling29(work)
 tunnel29(work,-1,-39.193)
 tunnel29(work,1,30.817)
}
