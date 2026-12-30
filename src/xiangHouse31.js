import * as T from '../vendor/three.module.js'
import {addCarpentry19} from './structure19.js'
import {tileRoof28} from './roofing28.js'
import {faceStyle27} from './frontage27.js'
import {cutStone29,masonry29} from './mason29.js'
import {beaten29} from './forecourt29.js'
import {xiangRooms31} from './xiangRooms31.js'
const {abs,min,max,ceil,cos,sin,PI}=Math,H=PI*.5
const teak=0x68432d,coal=0x362b24,copper=0x998366,white=0xcfbea4
const rings=new Map()
// Segmental lintels in two alternating bonds. Use the same wedge geometry
// on all the openings; the individual keystone is deeper than the ring.
function wedge31(n){
 if(rings.has(n))return rings.get(n)
 const e=.5*PI/n-.006
 const shape=new T.Shape()
 for(const r of [1,1.195]){
   for(let j=0;j<=4;j++){
     const a=e*(j*.5-1)*(r===1?1:-1)
     if(j===0&&r===1)shape.moveTo(sin(a)*r,cos(a)*r)
     else shape.lineTo(sin(a)*r,cos(a)*r)
   }
 }
 shape.closePath()
 const g=new T.ExtrudeGeometry(shape,{steps:1,depth:.966,bevelSegments:1,bevelThickness:.017,bevelSize:.005,bevelEnabled:true})
 g.translate(0,0,-.483)
 g.name='城南 · 楔形券石'
 rings.set(n,g)
 return g
}
const paints={
 post:0x494132,brickwork:0x67412f,wire:0x39453e,cotton:0x625144,ginger:0x713326,joiner:0x784429,
 buckets:0x675039,umbrella:0x683724,noodles:0x81573b,binder:0x345052,dressing:0x6c4530,
 wash:0x554431,reading:0x5d3828,kitchen:0x5e3c2a,schoolAid:0x683427,letter:0x3a4d4c
}
export function xiangHouse31(k){
 const {p,U,V,site,box,draw}=k,{genre}=p
 const fort=genre==='rampart',school=genre==='school',shop=genre==='street',yard=genre==='yard'
 const t=k.t=p.thickness=fort?.364:school?.283:yard?.203:.248
 p.wood=paints[p.trade]
 p.tint=fort?0x968978:school?0x9a654e:yard?0x926f4f:shop?0xd8c5a4:0xb7a996
 p.material=fort?'wall':school?'brick':yard?'oak':shop?'plaster':'brick'
 p.region27=fort?'wall31':school?'school31':shop?'street31':yard?'depot':'fort'
 p.use=school?'school':yard?'repair':shop?'stores':'relay'
 p.front31=p.z>8?-1:1
 p.clerestories=[]
 const [finish,pigment]=fort?[masonry29(),0xc6b8a2]:faceStyle27(p,0,p.material,p.tint)
 const rock=cutStone29(),eaves=fort?p.rise:p.h-.163-min(p.h-3.352,V*(school?.396:yard?.342:.476))
 p.solidHeight29=fort?p.h-.264:eaves-.194
 if(fort)p.left=-1
 const chunk=(kind,level,x,y,z,w,h,d,mat,col,opt={})=>{
   const q=site.part(p,kind,level,x,y,z,w,h,d,mat,col,opt)
   if(!opt.invisible)box(mat,x,y,z,w,h,d,col,q)
   return q
 }
 Object.assign(k,{fort,school,shop,yard,finish,pigment,rock,eaves,chunk})
 for(let level=0;level<p.levels;level++)for(const s of [-1,1])for(const axis of [0,1])facade31(k,level,s,axis)
 if(fort)lookout31(k)
 else{
   const wood=p.wood
   const offsets=U>4?[.281-U,-U*.411,U*.411,U-.281]:[.274-U,0,U-.274]
   tileRoof28({...k,gable28:(q,...a)=>box(finish,...a,pigment,q)},
     {eaves,wall:t,over:school?.532:shop?.793:.658,cap:.118,n:U>4?4:3,wood,
      paint:yard?0x77685b:school?0x52575b:0x4f5251,beams:offsets})
   for(const q of p.apertures)if(q.transom31)p.clerestories.push(q.transom31)
   roofLine31(k)
   box('slate',0,-.196,0,p.w+.087,.406,p.d+.097,0x957d65,null)
   box(beaten29(),0,-.017,0,p.w-.024,.076,p.d-.022,0xdec29c,null)
   const m=school?ceil(p.w/.59):shop?ceil(p.w/.31):3
   const cross=shop?p.d:yard?1.784:p.w,extent=shop?p.w:p.d
   const n=shop?3:ceil(extent/(school?.578:.763))
   for(let i=0;i<n;i++){
     const z=extent*((i+.5)/n-.5)
     for(let j=0;j<m;j++){
       const x=cross*((j+.5)/m-.5)
       if(shop)box('oak',z,.029,x,extent/n-.012,.027,cross/m-.011,[0x9d7a54,0xa18467,0x927253,0x987455][(i+j*3)%4],null)
       else box(rock,x,.024,z,cross/m-.011,.026,extent/n-.012,school?
         (i%2===j%2?0x868584:0xc9b59b):[0x9c9583,0x827866,0x817262,0x9d8570][(i*5+j)%4],null)
     }
   }
 }
 xiangRooms31(k)
}
function facade31(k,level,s,axis){
 const {p,site,U,V,t,fort,school,shop,yard,eaves,rock,finish,pigment,chunk,box,draw,rod,sign,rad}=k
 const F=level*p.rise,span=axis?V-t:U,deep=(axis?U:V)-.5*t
 const face=axis?s*H:s<0?PI:0,front=s===p.front31&&!axis
 const paint=p.wood,first=!level&&(!axis||(
    p.trade==='reading'||p.trade==='brickwork'&&s>0||p.trade==='cotton'&&s<0||
    p.trade==='kitchen'&&s>0||p.trade==='umbrella'&&s<0||p.trade==='wash'&&s>0))
 const at=(x,y,z=0)=>axis?[s*(deep+z),F+y,x]:[x,F+y,s*(deep+z)]
 const size=(w,h,d)=>axis?[d,h,w]:[w,h,d]
 const slab=(q,m,x,y,z,w,h,d,c)=>box(m,...at(x,y,z),...size(w,h,d),c,q)
 const wall=(l,r,low,high,kind='post')=>{
    const w=r-l,y=(low+high)*.5,x=(r+l)*.5
    if(w<.024||high-low<.033)return
    const pier=kind==='post'
    const q=chunk('panel',level,...at(x,y),...size(w,high-low,t),p.material,p.tint,
      {axis,side:s,bearing:pier,wallType:kind,strength:(pier?1.09:.761)*(fort?1.47:yard?.773:1),invisible:true})
    box(finish,...at(x,y),...size(w,high-low,t),pigment,q)
    if(fort)q.rock29=pigment
    if(finish?.name?.startsWith('清水砖'))q.tint27='kiln'
    p.panels.push(q)
    if(pier){
      p.bearings.push(q)
      if(!fort){
        const width=min(w-.009,school?.281:shop?.197:.146)
        slab(q,'oak',x,y,-t*.5,width,high-low,.096,paint)
        if(!school)slab(q,'oak',x,y,t*.5+.009,width,high-low,.117,paint)
        else{
          slab(q,'brick',x,y,t*.5+.042,width,high-low,.109,0x8c4635)
          for(const Y of [.563,1.768,high-.479])slab(q,rock,x,Y,t*.5+.092,width+.052,.079,.114,white)
        }
        if(yard){
          const n=ceil(w/.248)
          for(let i=1;i<n;i++)slab(q,'oak',l+i*w/n,y+.136,t*.5,.034,high-.292,.048,teak)
          for(const u of [1.547,2.313])slab(q,'oak',x,u,-t*.5,w,.074,.087,coal)
        }
        if(shop&&front){
          for(const h of [.571,2.113,high-.443]){
             slab(q,'zinc',x,h,t*.5+.073,width+.014,.071,.039,copper)
             for(const a of [-1,1])slab(q,'steel',x+a*width*.28,h,t*.5+.092,.022,.018,.022,0xb0834f)
          }
        }
      }else{
        for(let j=0;j<ceil(high/.369);j++){
          const i=j%2===0?1:-1,y=(j+.413)*.369
          if(y+.126>high||w<.274)continue
          const u=x+i*(w*.5-.117)
          slab(q,rock,u,y,.5*t+.024,.216,.271,.104,j%3===0?0xa2947d:0x94836e)
        }
        if(w>.477){
          const mark=rad()>.5?.564:1.273
          for(let j=-1;j<=1;j++)draw('chip','dust',...at(x+j*.086,mark-.054*j,t*.5+.013),
            ...size(.107,.078,.038),0x726650,q,.123,0,.062*j)
        }
      }
    }
    if(low===0){
      const h=fort?.459:.307,n=ceil(w/.541)
      slab(q,rock,x,h*.5,.011,w,h,t+.091,0x9e8b76)
      for(let i=0;i<n;i++)slab(q,rock,l+(i+.5)*w/n,h*.5,.5*t+.072,w/n-.016,h-.019,.067,
        [0x887660,0x918978,0x96846e,0xad997f][~~(rad()*4)])
      slab(q,'slate',x,h+.052,.024,w,.091,t+.171,0xa69784)
    }
    if(high===eaves){
      slab(q,fort?rock:'oak',x,eaves-.156,.018,w,.182,t+.116,fort?0x998776:paint)
      if(fort||school){
        const n=ceil(w/.331)
        for(let j=0;j<n;j++)slab(q,rock,l+w*(j+.5)/n,eaves-.193,.5*t+.123,w/n-.012,.118,.201,white)
      }
    }
    return q
 }
 const cuts=[]
 if(first)cuts.push([0,axis?1.484:front&&shop?2.123:school?1.856:1.776,true])
 if(first){
   const half=cuts[0][1]*.5
   if(span>2.419)for(const a of [-1,1]){
     const n=span>4.651?2:1,W=(span-half)/n
     for(let j=0;j<n;j++)cuts.push([a*(half+W*(j+.517)),min(W*(fort?.443:.657),1.695),false])
   }
 }else if(!(fort&&axis&&s===p.left)){
   const count=span>3.88?3:2
   for(let i=0;i<count;i++)cuts.push([span*(2*(i+.5)/count-1),min(span/count*(fort?.96:1.247),1.775),false])
 }
 let cursor=-span
 for(const [x,w,door]of cuts.sort((a,b)=>a[0]-b[0])){
   const arch=school||fort,glazed=!door&&!fort&&!yard
   const lo=door?0:fort?1.154:front&&shop?.884:1.012
   const hi=door?min(eaves-.893,2.302):fort?1.827:school?2.078:min(eaves-.714,2.211)
   const y=.5*(lo+hi),l=x-w*.5,r=x+w*.5
   wall(cursor,l,0,eaves)
   const sill=wall(l,r,0,lo,'sill'),head=wall(l,r,hi,eaves,'lintel')
   cursor=r
   const [X,Y,Z]=p.toWorld(...at(x,y))
   const gate={p,level,x:X,y:Y,z:Z,axis,side:s,width:w,low:lo+F,high:hi+F,door,dx:axis?s:0,dz:axis?0:s}
   p.apertures.push(gate);site.portals.push(gate)
   const frame=fort?rock:'oak',tone=fort?0xc0ad8d:paint
   slab(head,frame,x,hi,.013,w+.179,.118,t+.127,tone)
   for(const a of [-1,1]){
     const X=x+a*w*.5
     slab(head,frame,X,y,.008,.089,hi-lo+.052,t+.077,tone)
     if(!fort)slab(head,'oak',X,y,t*.5+.083,.051,hi-lo+.067,.073,shop?teak:coal)
   }
   if(arch){
     // Brick and stone relieving arches sit over an intact rectangular
     // opening. The voussoirs and intrados disappear with that lintel.
     const n=fort?9:11,R=w*.5+.068,h=door?.413:min(.478,.317*w)
     for(let i=0;i<n;i++){
       const turn=(i+.5-n*.5)*PI/n
       draw(wedge31(n),rock,...at(x,hi+.032,t*.5+.091),R,h,i===(n>>1)?.212:.147,
         i===(n>>1)?0xe1cda3:i%2?0xb59376:0x998a79,head,0,face,turn)
     }
     for(const a of [-1,1])slab(head,rock,x+a*w*.559,hi+.009,.5*t+.069,.237,.134,.226,0xbfae91)
     if(school){
       slab(head,'brick',x,hi+.097,t*.5+.02,w-.083,.117,.029,0x914b39)
       for(let i=-3;i<=3;i++){
         const A=i/4*H
         rod(head,at(x,hi+.089,t*.5+.044),at(x+R*.91*sin(A),hi+.039+h*.934*cos(A),t*.5+.044),.019,'oak',paint)
       }
     }
   }
   if(door){
     p.doors.push(gate)
     slab(null,rock,x,.021,.197,w+.131,.055,.863,0xbda78a)
     if(!axis){
       const h=arch?hi+.445:hi+.318
       const width=front?min(2.104,w+.218):1.461
       sign(head,p.name,...at(x,h,.5*t+(arch?.276:.176)),face,width,front?.407:.292,paint)
       for(const a of [-1,1])slab(head,'zinc',x+a*width*.387,h+.154,.5*t+.102,.041,.321,arch?.269:.144,copper)
     }
     if(!fort)for(const a of [-1,1]){
       const D=.211+.5*t,W=shop?.233:.177,u=x+a*(w*.5+.087+W*.5)
       const leaf=chunk('leaf',level,...at(u,hi*.491,D),...size(W,hi-.132,.141),'oak',paint,
           {frame:head,invisible:true,strength:.659,axis,side:s})
       slab(leaf,'oak',u,hi*.491,D,W,hi-.132,.138,paint)
       for(const h of [.233,.995,1.933])slab(leaf,'zinc',u,h,D+.071,W+.023,.092,.042,copper)
       for(let j=-1;j<=1;j++)slab(leaf,'oak',u+j*W*.278,1.53,D+.073,W*.197,.68,.031,teak)
       draw('rim','steel',...at(u,1.128,D+.113),.051,.069,.039,0xcdab71,leaf,0,face)
     }
   }else{
     slab(sill,frame,x,lo,.048,w+.119,.112,t+.192,tone)
     if(fort){
       for(const a of [-1,1])slab(sill,rock,x+a*w*.411,lo+.13,.5*t,.125,.212,.164,0xab947a)
       continue
     }
     const n=ceil(w/(school?.429:.26)),W=(w-.092)/n
     for(let i=1;i<n;i++)slab(head,'oak',x+W*(i-n*.5),y,0,.032,hi-lo,.083,paint)
     if(school){
       for(const h of [y,hi-.253])slab(head,'oak',x,h,.019,w-.045,.041,.066,coal)
     }else{
       slab(head,'oak',x,hi-.276,.013,w,.049,.063,paint)
       for(let i=0;i<n;i++){
         const X=x+(i+.5-n*.5)*W
         for(const a of [-1,1]){
           slab(head,'oak',X+a*W*.184,hi-.157,.047,.022,.119,.039,teak)
           slab(head,'oak',X,hi-.157+a*.061,.047,W*.419,.023,.039,teak)
         }
       }
     }
     if(glazed){
        const transom=school||shop&&front
        const mid=transom?hi-.266:hi
        gate.pane=k.glass(head,...at(x,(lo+mid)*.5,-.076),...size(w-.08,mid-lo-.062,.016),axis)
        if(transom)gate.transom31=k.glass(head,...at(x,hi-.149,-.076),...size(w-.079,.201,.014),axis)
     }
     if(yard||shop&&front){
       const depth=yard?.469:.71
       const X=axis?s*(deep+t*.5+depth*.5):x,Z=axis?x:s*(deep+t*.5+depth*.5)
       const cap=chunk('item',0,X,hi-.074,Z,...size(w-.03,.093,depth),'oak',teak,{frame:head,invisible:true,strength:.479})
       const a=.238,side=front&&shop?paint:teak
       box('oak',X,hi-.041,Z,w-.018,.071,depth+.041,side,cap,a,face)
       const count=ceil(w/.111)
       for(let j=0;j<count;j++)slab(cap,'oak',l+w*(j+.5)/count,hi-.091,.5*t+depth,w/count-.009,.108,.033,j%2?teak:paint)
       for(const d of [-1,1])rod(cap,at(x+d*w*.37,hi-.339,t*.5),at(x+d*w*.37,hi-.131,t*.5+depth-.04),.016,'zinc',copper,true)
       if(shop&&front)slab(sill,'oak',x,lo+.061,t*.5+.163,w,.043,.34,brown31)
     }
   }
 }
 wall(cursor,span,0,eaves)
}
const brown31=0x906446
function roofLine31(k){
 const {p,U,V,eaves,element,draw,box,rod,shop,school,rock}=k
 for(const side of [-1,1]){
   const z=side*(V-.048)
   const q=element('beam',0,eaves-.17,z,p.w+.028,.173,.18,'oak',p.wood,{axis:0,side,strength:1.284})
   const N=ceil(p.w/.514)
   for(let i=0;i<N;i++){
     const X=p.w*((i+.5)/N-.5)
     const d=shop?.72:.468
     box('oak',X,eaves-.245,z+side*d*.33,.111,.147,d,teak,q,.218*side)
     if(i%2)box('oak',X,eaves-.358,z+side*.163,.169,.131,.312,coal,q)
     box('oak',X,eaves-.207,z+side*.25,.202,.067,.262,p.wood,q)
   }
   const D=V+(shop?.806:school?.547:.664)
   const y=eaves-.328
   // Half-round rain gutter mounted in wall straps with downspouts.
   draw('tube','zinc',0,y,side*D,.069,p.w+.248,.069,0x766954,q,0,0,H)
   for(let i=0;i<=N;i+=2)box('zinc',p.w*(i/N-.5),y,side*D,.051,.168,.167,0x94724d,q)
   const x=(U-.19)*side
   const pier=p.panels.filter(v=>v.axis===0&&v.side===side&&v.bearing).sort((a,b)=>side*(b.x-a.x))[0]
   rod(q,[x,y,side*D],[x,y-.263,side*(V+.152)],.052,'zinc',copper,true)
   draw('tube','zinc',x,1.36,side*(V+.152),.051,2.45,.051,copper,pier)
   const top=y-.254
   rod(pier,[x,2.58,side*(V+.152)],[x,top,side*(V+.152)],.049,'zinc',copper,true)
   for(const height of [.262,1.277,2.361])box('zinc',x,height,side*(V+.091),.123,.047,.216,0x765f44,pier)
   box(rock,x,.022,side*(V+.358),.366,.083,.615,0x8e867a,null)
 }
}
function lookout31(k){
 const {p,site,U,V,box,draw,chunk,rock,rad,rod}=k
 addCarpentry19({site,p,kit:site.fabric,element:chunk,box,shape:draw,style:'wall',shade:0x928573,timber:teak,trim:0x786954})
 for(const deck of p.decks.filter(q=>q.kind==='roof')){
   const s=deck.x<0?-1:1,y=p.h
   const remain=(x,z,w,d,h)=>{
     const q=chunk('item',1,x,y+.145+h*.5,z,w,h,d,'wall',0x887c66,{strength:.89,invisible:true,frame:deck})
     box(rock,x,y+.145+h*.5,z,w,h,d,0x887e72,q)
     box('slate',x,y+.168+h,z,w+.031,.062,d+.039,0x98876d,q)
   }
   for(let j=0;j<10;j++){
     const z=p.d*((j+.5)/10-.5)
     if(j===2&&s<0)continue
     remain(s*(U-.181),z,.363,p.d/10-.02,j%2?.63+rad()*.162:.278)
   }
   for(const a of [-1,1])for(let i=0;i<4;i++){
     const x=(i+.5)*(U-.37)/4
     remain(x*s,a*(V-.185),(U-.37)/4-.019,.358,(i%2?.263:.694)+rad()*.11)
   }
   for(let j=0;j<5;j++){
     const z=(j-2)*1.361,x=1.476*s
     box(rock,x,y+.201,z,.421,.145,.406,0x866f56,deck)
     rod(deck,[x,y+.234,z],[x+.127*s,y+.414+rad()*.994,z+.121],.096,'oak',0x342721,true)
   }
 }
}
