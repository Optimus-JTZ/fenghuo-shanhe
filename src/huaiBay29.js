import * as T from '../vendor/three.module.js'
import {faceStyle27} from './frontage27.js'
import {tileRoof28} from './roofing28.js'
import {cutStone29} from './mason29.js'
import {straw29,reedCourse29} from './straw29.js'
import {beaten29} from './forecourt29.js'
import {loadHuai29} from './loadHuai29.js'
const {min,max,abs,sin,cos,hypot,ceil,PI}=Math,H=PI*.5
const stay=0x5c3f29,shale=0x897966,clay=0xc8a576
const thorn=new Set(['drivers29','mule29','hay29','supply29','trough29','tents29','eastroom29','watch29','shuttle29','cook29','ford29','pump29'])
const paint=[0x613122,0x72523a,0x4c5347,0x755032,0x503b25,0x724630,0x46382d]
export function huaiBay29(ctx){
 const {p,site,box,draw,element,U,V,rad,rod}=ctx
 const loft=p.style==='loft29',straw=thorn.has(p.trade)
 const brick=loft&&!straw&&p.trade!=='mill29'
 const shade=paint[p.hash%paint.length]
 const eaves=p.h-.163-min((loft?.529:.421)*V,loft?1.761:1.27)
 p.use=loft?'repair':p.trade==='pulse29'||p.trade==='cot29'?'ward':'home'
 p.earth28=!brick;p.thickness=ctx.t=brick?.293:loft?.346:.356
 p.material=brick?'brick':'plaster';p.tint=brick?0x9a6651:0xb99669
 p.wood=0x714924;p.region27=brick?'works':'court';p.solidHeight29=eaves-.169
 const [front,tone]=faceStyle27(p,0,p.material,p.tint)
 Object.assign(ctx,{front,tone,shade,loft,straw,brick,eaves,stone:cutStone29()})
 for(const axis of [0,1])for(const side of [-1,1])wall29(ctx,axis,side)
 const holes=U>4.92?[-U+.352,-1.909,1.909,U-.352]:[-U+.331,0,U-.331]
 const config={eaves,wall:ctx.t,wood:stay,paint:straw?0xa28150:0x635b52,over:straw?.633:loft?.705:.529,n:U>4.449?5:3,
   beams:holes,thatch29:straw?reedCourse29:null}
 tileRoof28({...ctx,gable28:(q,...a)=>box(front,...a,tone,q)},config)
 for(const a of [-1,1]){
    const z=a*(V-.07)
    const q=element('beam',0,eaves-.179,z,p.w,.173,.223,'oak',p.wood,{axis:0,side:a,strength:1.366})
    const steps=ceil(p.w/.45)
    for(let j=0;j<steps;j++){
      const x=((j+.5)/steps-.5)*p.w
      box('oak',x,eaves-.131,z+a*.144,.093,.171,.546,stay,q,.121*a)
      box('zinc',x,eaves-.144,z+a*.422,.037,.037,.031,shale,q,.093*a)
    }
    if(loft){
      const W=p.w-.221
      for(let i=-1;i<=1;i++){
        const x=i*W*.321
        rod(q,[x-.213,eaves-.447,z+a*.163],[x+.181,eaves-.122,z+a*.188],.044,'oak',stay,true)
      }
    }
 }
 let floor=beaten29()
 box(floor,0,-.017,0,p.w+.032,.078,p.d+.019,0xe2c0a1,null)
 const W=loft?1.921:1.311
 const n=ceil(p.d/.476)
 for(let i=0;i<n;i++){
    const z=p.d*((i+.5)/n-.5)
    for(let j=0;j<(loft?2:1);j++){
      const count=loft?2:1
      const x=(j+.5-count*.5)*W/count
      if(!loft&&i%4===0&&i>1&&i<n-2)continue
      box(ctx.stone,x,.022,z,W/count-.011,.037,p.d/n-.012,new T.Color(shale).multiplyScalar(.691+rad()*.595),null)
    }
 }
 // Latched half doors and drying poles cast local shadows through the yard.
 const height=loft?2.506:2.313
 const lamp=element('lamp',.07,height,-.253,.178,.216,.18,'zinc',shade,{invisible:true,ray:true,strength:.121})
 const hanger=p.h-.36
 rod(lamp,[.07,hanger,-.253],[.07,height+.114,-.253],.013,'wire',0x675644,true)
 ctx.attach(lamp,'oilbox29',.07,height-.214,-.253,PI*.011,.744,0xffdeaf)
 draw('round','shine',.073,height+.015,-.252,.059,.089,.057,0xffc773,lamp)
 site.lamps.push({part:lamp,x:p.x+.072,y:height,z:p.z-.253,p,level:0,power:loft?1.581:1.218})
 loadHuai29(ctx)
}
function wall29(q,axis,s){
 const {site,p,U,V,t,loft,brick,straw,front,tone,shade,stone,eaves,element,draw,box,rod,glass,sign,rad}=q
 const A=axis?V-t:U,B=(axis?U:V)-t*.5
 const face=axis?s*H:s===1?0:PI
 const at=(a,y,d=0)=>axis?[(B+d)*s,y,a]:[a,y,(B+d)*s]
 const dim=(w,h,d)=>axis?[d,h,w]:[w,h,d]
 const slab=(owner,m,u,y,r,w,h,d,c)=>box(m,...at(u,y,r),...dim(w,h,d),c,owner)
 const post=(l,r,low,high,which='post')=>{
   if(r-l<.011||high-low<.013)return
   const w=r-l,u=(l+r)*.5,y=(low+high)*.5,load=which==='post'
   const item=element('panel',...at(u,y),...dim(w,high-low,t),p.material,p.tint,{axis,side:s,bearing:load,wallType:which,strength:load?(brick?1.102:.949):.653})
   p.panels.push(item)
   if(load){
      p.bearings.push(item)
      const R=min(w-.009,loft?.243:.164)
      slab(item,'oak',u,y,-t*.5,R,high-low,R*.717,stay)
      if(loft||!axis&&abs(u)<1.4)slab(item,'oak',u,y,t*.5,R,high-low,R*.663,p.wood)
      if(loft){
        for(const a of [.291,1.908,eaves-.397]){
          slab(item,'zinc',u,a,t*.5+R*.357,R+.018,.097,.038,0x80654b)
          for(const d of [-1,1])slab(item,'zinc',u+d*R*.333,a,t*.5+R*.46,.024,.021,.028,0x9c8469)
        }
      }
   }
   if(low===0){
     const tall=.34+.064*rad()
     slab(item,stone,u,tall*.5,.005,w,tall,t+.058,0xa18772)
     for(let j=0;j<2;j++){
       const n=ceil(w/.58)+j
       for(let i=0;i<n;i++){
          const c=[0x807265,0x897866,0xa49380,0x9d855e,0x968267][~~(rad()*5)]
          slab(item,stone,l+w/n*(i+.5),(.466+j)*tall*.5,t*.5+.044,w/n-.013,tall*.466,.061,c)
       }
     }
     slab(item,brick?'brick':'oak',u,tall+.044,.013,w,.089,t+.082,brick?0xa16747:0x87634b)
   }
   if(high===eaves)slab(item,'oak',u,high-.057,.031,w,.161,t+.138,stay)
   return item
 }
 const cuts=[]
 if(!axis){
   cuts.push([0,loft?2.154:1.562,true])
   if(A>4.854){
     for(const k of [-1,1])for(const b of [.398,.782])cuts.push([k*b*A,loft?1.432:1.494,false])
   }else for(const k of [-1,1])cuts.push([k*.674*A,min(loft?.362*A:.445*A,1.732),false])
 }else if(loft&&A>2.577){
   cuts.push([0,1.571,true])
   for(const k of [-1,1])cuts.push([k*A*.667,1.038,false])
 }else if(A<2.616)cuts.push([.233*s,1.316,false])
 else for(const k of [-1,1])cuts.push([k*.49*A,1.294,false])
 let cursor=-A
 for(const [u,w,door]of cuts.sort((a,b)=>a[0]-b[0])){
   const l=u-w*.5,r=u+w*.5,low=door?0:loft?1.279:.971,hi=door?(loft?min(eaves-.481,2.739):2.201):min(loft?2.57:2.231,eaves-.329)
   post(cursor,l,0,eaves)
   const sill=post(l,r,0,low,'sill'),head=post(l,r,hi,eaves,'lintel')
   cursor=r
   const [x,y,z]=p.toWorld(...at(u,(low+hi)*.5))
   const entry={x,y,z,p,axis,side:s,dx:axis?s:0,dz:axis?0:s,width:w,low,high:hi,door,level:0}
   p.apertures.push(entry);site.portals.push(entry)
   slab(head,'oak',u,hi-.003,.018,w+.231,.109,t+.104,shade)
   for(const k of [-1,1]){
      slab(head,'oak',u+.5*k*w,y,.041,.102,hi-low+.067,t+.111,shade)
      slab(head,'oak',u+(.5*w+.041)*k,y,t*.5+.108,.074,hi-low+.122,.058,stay)
   }
   if(door){
      p.doors.push(entry)
      const fold=loft?.389:.318
      for(const a of [-1,1]){
         const xx=u+(w*.5+fold*.5+.055)*a
         const leaf=element('leaf',...at(xx,hi*.488,t*.5+.151),...dim(fold,hi-.161,.069),'oak',shade,{axis,side:s,strength:.683,invisible:true,frame:head})
         for(let i=-1;i<=1;i++)slab(leaf,'oak',xx+i*fold*.332,hi*.484,t*.5+.151,fold*.318,hi-.178,.084,i===0?p.wood:shade)
         for(const h of [.268,hi*.543,hi-.341]){
            slab(leaf,'oak',xx,h,t*.5+.204,fold+.014,.092,.057,stay)
            for(const k of [-1,1])slab(leaf,'zinc',xx+fold*k*.37,h,t*.5+.237,.021,.024,.029,0x978574)
         }
         draw('rim','steel',...at(xx,1.098,t*.5+.253),.041,.073,.051,0x8d7554,leaf,0,face)
      }
      sign(head,axis?'交接':p.name,...at(u,min(eaves-.179,hi+.341),t*.5+.146),face,loft?1.932:1.643,.311,shade)
      slab(null,stone,u,.021,.034,w+.133,.049,.791,0xc4ae90)
   }else{
      slab(sill,'oak',u,low+.012,.016,w+.239,.121,t+.177,shade)
      const n=ceil(w/.166),width=(w-.117)/n
      for(let j=1;j<n;j++)slab(head,'oak',u+(j-n*.5)*width,y,.01,.034,hi-low,.068,shade)
      for(const v of [low+.131,loft?hi-.224:low+(hi-low)*.463,hi-.036])slab(head,'oak',u,v,.024,w,.052,.098,shade)
      if(!loft)entry.pane=glass(head,...at(u,y,-.029),...dim(w-.091,hi-low-.091,.018),axis)
      const blind=loft||s<0&&u<0
      if(blind){
         const L=loft?.437:.304
         for(let j=0;j<11;j++){
            const h=hi-.031-j*L/11
            slab(head,'oak',u,h,t*.5+.074,w-.142,L/11-.005,.033,j%4?0x92724b:0xa3865d)
         }
         for(const a of [-1,1])slab(head,'wire',u+a*w*.311,hi-L*.5,t*.5+.106,.013,L+.023,.014,0x866340)
         slab(head,'oak',u,hi-L-.016,t*.5+.069,w-.068,.052,.059,stay)
      }
   }
 }
 post(cursor,A,0,eaves)
}
