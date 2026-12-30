import * as T from '../vendor/three.module.js'
import {addPlot19} from './plots19.js'
import {streets24} from './riverTown24.js'
import {burn28,coastBackdrop28} from './roadstead28.js'
import {sites22} from './geography22.js'
import {cartway22,changsha22,tashan22,jinmen22} from './streets22.js'

const P=Math.PI,H=P/2
const {abs,sin,cos,floor,min,max}=Math
// Front numbers follow the original movement and cover lattice only at
// the entrances. The interiors and courtyards differ at every stop.
const rows={
 riverbank24:['湘南栈房','西岸碼頭','輪渡行','江邊米棧','搬運社','水運站','小魚行','舟車寄存','江防聯絡','渡口茶棚'],
 hill24:['擔架站','糧秣所','張家木行','小南院','竹行','豆腐作坊','藥鋪','引路處','石灰窯','綢布店'],
 infirmary24:['救護院','天井東廊','義學','舊藥房','鄧記米鋪','二院','門房','藥庫','課室','平安茶樓'],
 field24:['空地值班室','揀收站','西棚','東棚','稻草行','織補作坊','驛站','衡陽藥棧','禾場','照相館'],
 white22:['濟民藥鋪','茶水','白沙布店','合記醬園','南門雜貨','雲麓客棧','白沙米號','長順紙行','長沙木器','陳記布莊'],
 wall22:['城南義診','修鞋','東街米店','鼎新貨行','小西門茶館','老字號','古城雜貨','通順布號','祥安藥鋪','水井客棧'],
 clinic22:['救護所','東廂','學舍','藥房','值夜室','學堂','食堂','收發','木器社','診所'],
 yard22:['臨時郵所','合作社','南院','干糧站','庫房','通信站','藥房','北院'],
 railway22:['養路工房','水房','器材庫','接運所','糧棧','聯絡處','信號房','宿舍'],
 coast22:['漁具行','燈房','救護棚','鹽棧','海貨行','信局','木器','小茶棚'],
 west22:['務本紗廠','通記車行','工務房','民用煤場','同德棧','福源糧行','軋鋼廠','華北機修','益民成衣','工人宿舍'],
 hai22:['同安碼頭','榮昌飯店','海河書店','供水所','誠信匯兌','利民貨棧','永隆鐘錶','津門日報','昌記皮貨','海河藥房'],
 handover22:['文書交接','寄存處','惠民書局','城外小學','綢布莊','古玩行','書畫社','棉布行','長順茶園','南來客棧']
}
const corners={
 riverbank24:[[-12.37,1.99],[12.22,-5.13],[-12.42,-15.841],[12.12,-23.148]],
 hill24:[[-12.19,2.431],[12.05,4.268],[-12.288,-17.01],[12.37,-24.764]],
 infirmary24:[[-12.01,-5.29],[12.18,3.286],[-12.3,-24.399],[12.136,-12.011]],
 field24:[[-12.207,2.934],[12.308,1.336],[-12.316,-21.196],[12.31,-25.016]],
 white22:[[-12.17,1.73],[12.3,-9.87],[-12.44,-20.39],[12.04,-23.54]],
 wall22:[[-12.3,-7.16],[12.09,3.28],[-12.21,-23.37],[12.06,-18.11]],
 clinic22:[[-12.15,4.42],[12.12,3.17],[-12.08,-14.09],[12.51,-21.31]],
 yard22:[[-12.14,3.57],[12.11,-19.94],[-12.09,-24.72],[12.01,-7.14]],
 railway22:[[-12.33,-12.02],[12.14,-3.96],[-12.18,-25.45],[12.2,-22.54]],
 coast22:[[-12.37,2.34],[12.24,-10.41],[-12.25,-13.28],[12.16,-26.54]],
 west22:[[-12.14,-10.4],[12.24,-12.06],[-12.35,-25.05],[12.02,-26.32]],
 hai22:[[-12.04,2.26],[12.27,1.83],[-12.06,-16.31],[12.21,-14.23]],
 handover22:[[-12.12,-7.14],[12.12,4.45],[-12.05,-23.72],[12.08,-21.11]]
}
function market(k,stage){
  const {root,id,r}=k,site=root.userData.site19
  if(!site)return
  const row=rows[id]
  const country=stage==='liaoshen',peace=id==='handover22'
  const place=(x,z,w,d,height,angle,stories,style)=>{
    const j=site.plots.length,name=row[j]
    addPlot19(site,{x,z,w,d,h:height,angle,style,name,stories,newRoof:true,school:/學/.test(name),
      damaged:!peace&&(j+k.index)%4===3})
  }
  for(const [j,[x,z]] of corners[id].entries()){
    const upper=!country&&(j===0||j===3||j===2&&(stage==='pingjin'||id==='infirmary24')||j===1&&id==='riverbank24')
    const d=r(5.68,6.39),w=r(4.1,4.48),n=upper?2:1
    const kind=country?(j===2&&id==='coast22'?'tent':j===0?'watch':'farm'):id==='west22'?'works':j!==3?'town':'shop'
    place(x,z,w,d,n*r(2.941,3.563),z<0?0:P,n,kind)
  }
  const sides=country?[-25.61,-7.42]:[-25.33,-12.94,2.86]
  for(const z of sides)for(const sign of [-1,1]){
    const n=country?1:id==='hai22'&&sign===1?3:2
    place(sign*r(22.88,23.41),z+r(-.725,.698),r(6.42,7.64),r(6.28,6.88),n*r(3,3.46),-sign*H,n,
      country?'hut':peace?'shanghai':id==='clinic22'?'school':'town')
  }
}
// A real skyline beyond the traversable street, with parapets on both
// sides of every block and different glass colours at the corners.
function distant(k){
  const {box,put,tube,m,wood,pick,r,index,group22}=k
  const rural=group22==='liaoshen'||k.id==='hill24'||k.id==='field24'
  const walls=rural?[0x85715a,0xb09a6f,0x926849]:[0x8b837a,0xb5a289,0x927d68,0xb4aea1,0xc7b08e]
  for(const bank of [-1,1,0,2]){
    const far=bank===0||bank===2
    if(bank===0&&group22==='hengyang')continue
    const count=rural?8:11
    for(let i=0;i<count;i++){
      const col=(i+.5-count*.5)*(rural?13.7:9.548)
      const x=far?col:bank*r(34,39)
      if(far&&(k.id==='handover22'||k.id==='hai22'||k.id==='coast22'||k.id==='yard22')&&bank===0&&abs(x)<(k.id==='coast22'?310:5.2))continue
      const z=far?(bank===0?(k.id==='hai22'||k.id==='coast22'?-69.51:-44.41):group22==='liaoshen'?34.177:26.3)+r(-2.6,1.36):col-8
      const d=r(6.8,8.04),w=r(7.35,10.06),n=rural?1:k.id==='handover22'?i%2+1:k.id==='hai22'?2+(i%4):1+(i+index)%3
      const h=n*3.18+r(.04,.36),paint=pick(walls)
      const a=far?bank===0?0:P:-bank*H,S=sin(a),C=cos(a)
      const rot=new T.Euler(),pose=new T.Euler()
      // Suppress silhouettes over open water without changing the
      // random sequence used for the gameplay props in this district.
      const afloat=k.id==='coast22'&&z-max(w,d)*.5< -34.412
        ||(k.id==='riverbank24'||k.id==='hai22')&&z-max(w,d)*.5< -34.412&&z+max(w,d)*.5> -59.526
      const panel=(mat,u,y,v,W,Y,D,color,rx=0)=>{
        if(afloat)return
        if(rx)rot.copy(pose.set(rx,a,0,'YXZ')).reorder('XYZ')
        else rot.set(0,a,0)
        box(mat,x+C*u+S*v,y,z+C*v-S*u,W,Y,D,rot.x,rot.y,rot.z,color)
      }
      panel(rural?m.plaster:m.brick,0,h*.5-.42,0,w,h+.84,d,paint)
      const slope=rural?.271:.204
      for(const side of [-1,1]){
        panel(m.wall,0,h+d*.25*Math.tan(slope),side*(d*.25+.13),w+.53,.176,d*.56/Math.cos(slope),0x595652,slope*side)
        panel(m.wood,0,h-.141,side*.501*d,w+.439,.213,.393,wood())
        panel(m.wall,side*(w*.5-.09),h*.5,0,.257,h+.244,d+.134,0x8a7a6c)
      }
      const lift=d*.5*Math.tan(slope)
      panel(m.dark,0,h+lift,0,w+.654,.233,.291,0x534e48)
      for(const side of [-1,1]){
        for(let g=0;g<9;g++){
          const inc=lift/9
          panel(m.wall,side*(w*.5-.067),h+inc*(g+.431),0,.245,inc+.017,d*(9-g)/9,paint)
        }
        panel(m.wood,side*(w*.5-.168),h*.48,d*.5+.084,.152,h*.961,.188,0x58463c)
        for(let j=0;j<n;j++)panel(m.wall,0,j*3.184+.251,side*(d*.5+.117),w+.221,.228,.25,k.id==='west22'?0x776557:0x877869)
        for(let b=0;b<12;b++){
          const t=(b+.5)/12-.5
          panel(m.wood,t*w,h-.123,side*(d*.5+.17),.117,.131,.741,0x5b4938,side*slope)
        }
        if(!rural){
          panel(m.iron,side*(w*.5-.34),h*.49,d*.5+.229,.086,h,.089,0x5b554b)
          for(let j=0;j<n;j++)panel(m.iron,side*(w*.5-.34),j*3.186+1.546,d*.5+.231,.117,.089,.122,0x847464)
        }
      }
      for(let j=0;j<n;j++)for(let b=-1;b<=1;b++){
        const y=1.47+j*3.16
        panel(m.dark,w*.306*b,y,d*.5+.036,1.439,1.966,.133,0x211c19)
        panel(m.iron,w*.306*b,y,d*.5+.112,1.313,1.836,.069,pick([0x383839,0x686a64,0x343633,0x425453]))
        for(const sign of [-1,1])panel(m.wood,w*.306*b+.241*sign,y,d*.5+.159,.046,1.896,.052,wood())
        panel(m.wall,w*.306*b,y-1.016,d*.5+.162,1.68,.157,.389,0xb0a390)
        panel(m.wood,w*.306*b,y+.092,d*.5+.159,1.403,.062,.071,wood())
      }
      if(!afloat&&n>1&&i%3===0){
        const X=x+w*.283
        box(m.brick,X,h+.88,z,.741,3.62,.892,0,0,0,0x895248)
        box(m.wall,X,h+2.727,z,.816,.18,.966,0,0,0,0xc3bfb2)
      }
    }
  }
}


function realStreets(k){
  const {id,index,group22,m,shaft,cable,box,tube,tree,grassPatch,solid,sack,trunk,pick,put,chip,r,shadow,fire}=k
  const city=group22!=='liaoshen'
  const peace=id==='handover22'
  const poles=[]
  for(const s of [-1,1]){
    const lane=s*18.36
    for(let j=0;j<4;j++){
      const z=10.335-j*13.31+index*.08
      const h=r(5.65,7.323)
      const x=lane+r(-.104,.128)
      const end=x+r(-.29,.27)
      shaft(m.wood,x,0,z,end,h,z,.124,0x70533b)
      solid(x,z,.23,.23,h,0,'timber')
      for(let i=0;i<2;i++){
        box(m.wood,end,h-.22-i*.519,z,1.728,.092,.118,0,0,0,0x655542)
        for(const t of [-1,1]){
          tube(m.iron,end+t*.697,h-.13-i*.519,z,.021,.216,.021)
          for(let b=0;b<3;b++)tube(m.dark,end+t*.697,h-.076-i*.519+.037*b,z,.073-.008*b,.036,.073,0,0,0,0x98a486)
        }
      }
      const p=poles.at(-1)
      if(j)for(let i=0;i<2;i++)for(const t of [-1,1]){
        const f=i*.519,A=t*.697
        cable(p.x+A,p.y-f,p.z,end+A,h-f,z,.386+.068*i+.078*t,.011)
      }
      poles.push({x:end,y:h,z})
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const x=4*s,z=-10.76+j*3.253
      if((j+index)%3>0)grassPatch(x,z,1.76,2.61,.386,33,city?'green':'reeds')
    }
    for(let i=0;i<9;i++){
      const x=r(-31,31),z=(group22==='liaoshen'?26.39:19.06)+r(.4,3.84)
      tree(x,z,r(5.61,12.57),false,city?'dry':'poplar')
    }
    for(let j=0;j<14;j++){
      const z=-32.97-j*.244
      if((id!=='riverbank24'&&id!=='hill24'&&id!=='field24'&&id!=='infirmary24'&&id!=='hai22'&&id!=='coast22'&&id!=='handover22'&&id!=='wall22'&&id!=='clinic22'&&id!=='west22'&&id!=='railway22')||j>11)tree(s*(j*2.34+1.77),z,r(4.68,10.33),false,city?'dry':'poplar')
    }
  }
  const packs=[[-4.15,1], [4.01,-9.91],[-4.13,-16.31],[4.18,-26.05]]
  for(let i=0;i<packs.length;i++){
    const [x,z]=packs[i],s=(i+index)%2
    if(!peace){
      if(s)sack(x,z,3,i>1?4:3,false,0)
      else trunk(x,z,2)
      if(i>0)for(let j=0;j<51;j++){
        const dx=r(-1.47,1.47),dz=r(-1.16,.617),q=r(.053,.189)
        put(chip,m.rubble,x+dx,q*.51,z+dz,q,.73*q,1.22*q,.6,1.51*dx,2.76*dz,pick([0x826353,0x786a59,0xb08a6e]))
      }
    }
  }
  if(!peace){
    const a=index%2?-1:1
    if(!city||id==='riverbank24'||id==='hai22'){
      burn28(k,12*a,id==='riverbank24'?-32.113:id==='hai22'?-32.521:-30.411,1.07)
      burn28(k,-a*18.86,-17.87,1.32)
    }else{
      fire(12*a,.91,-30.18,1.07)
      fire(-a*18.86,.78,-17.87,1.32)
    }
    if(id==='riverbank24'||id==='hai22')burn28(k,-28.97,-31.657,1.146)
    else if(city)fire(-30.52,4.64,-32.285,1.87)
  }
}
export function streetLife22(k){
 const [name,seed,group22,key,index]=sites22[k.id]
 Object.assign(k,{group22,index})
 market(k,group22);distant(k);realStreets(k)
 if(group22==='liaoshen')coastBackdrop28(k)
 if(group22==='hengyang')streets24(k,key)
 else if(group22==='changsha')changsha22(k,key)
 else if(group22==='liaoshen')tashan22(k,key)
 else jinmen22(k,key)
 cartway22(k)
}
