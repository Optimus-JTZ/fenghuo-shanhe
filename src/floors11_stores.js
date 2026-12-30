import * as T from '../vendor/three.module.js'
import {texture} from './materials.js'
import {batches} from './materials.js'

const P=Math.PI
const deep=0x302b24,ochre=0xc39b62,ivory=0xe5d1a3
const wood=[0xbba47d,0xe0c997,0x9d835e,0xcfab7c,0x98866d]
const fabric=[0xc8b89a,0xb9ac95,0xc6b8a4,0xaea99b,0x988261,0x9d998a]
const olive=[0x596144,0x565538,0x545844,0x818268,0x81785c]

export function dressStorey(k){
  const {block,level:L,box,tube,flat,put,beam,wire,m,r,pick,sign,shadow,prop}=k
  const oval=(mat,x,y,z,w,h,d,c=0xffffff)=>put(m.sphere,mat,x,y,z,w,h,d,0,0,0,c)
  const pillow=(mat,x,y,z,w,h,d,c=0xffffff,yaw=0)=>put(m.cushion,mat,x,y,z,w,h,d,0,yaw,0,c)
  const ring=(mat,x,y,z,r,rx=0,ry=0,c=0xffffff)=>put(m.ring,mat,x,y,z,r,r,r,rx,ry,0,c)
  const drum=(mat,x,y,z,a,b,c,col=0xffffff,ax=0,az=0)=>put(m.roll,mat,x,y,z,a,b,c,ax,0,az,col)
  // Four of the historic cases use the same short timber slats but
  // carry different straps, grain, iron corners and stencilled stamps.
  function crate(x,z,w=1.46,h=.834,d=1.19,top=0,army=false){
    const y=top+h*.5,mat=army?m.green:m.wood,col=army?0xbfd3ab:pick(wood)
    box(mat,x,y,z,w-.06,h-.08,d-.06,0,0,0,0x66523d)
    for(let i=0;i<4;i++){
      box(mat,x,top+h*(i+.5)/4,z,w-.015,h/4-.007,d-.008,0,0,0,col)
    }
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        box(mat,x+t*(w*.5-.084),y,z+s*d*.5,.1,h,.057,0,0,0,col)
        box(mat,x,y+t*(h*.5-.047),z+s*d*.5,w,.091,.051,0,0,0,col)
        box(m.iron,x+t*.28*w,y,z+s*(d*.5+.034),.045,h+.01,.013,0,0,0,0x4e4438)
        box(mat,x+s*(w*.5+.013),y,z+t*(d*.5-.07),.052,h,.109,0,0,0,col)
        box(m.iron,x+t*.28*w,top+h+.008,z,.046,.015,d+.077,0,0,0,0x453923)
      }
      box(m.iron,x+s*(w*.5+.01),y+.035,z,.064,.128,d*.4,0,0,0,0x443425)
      box(m.metal,x+s*(w*.5+.064),y+.035,z,.044,.049,d*.3)
    }
    if(w>1.12)sign(army?'彈藥':'怕濕',x,y,z+d*.5+.057,.388,.175,0,army?'#354135':'#a88b62',army?'#efd99d':'#3b291c')
    if(!top)shadow(x,z,w*1.91,d*1.77)
  }
  function pallet(x,z,w,d){
    box(m.wood,x,.048,z,w-.056,.096,d-.046,0,0,0,0x917352)
    const n=Math.ceil(d/.218)
    for(let i=0;i<n;i++)box(m.wood,x,.126,z+(i+.5-n*.5)*d/n,w,.063,d/n-.019,0,0,0,pick(wood))
    shadow(x,z,w*1.72,d*1.8)
  }
  function stack(x,z,w=2.86,d=2.3,n=2,army=false){
    pallet(x,z,w,d)
    const h=army?.608:.769,a=w*.5-.117,b=d*.5-.09
    for(let j=0;j<n;j++)for(const s of [-1,1])for(const t of [-1,1]){
      if(j===n-1&&s===1&&t===1)continue
      crate(x+s*w*.25,z+t*d*.25,a,h,b,.166+j*(h+.018),army)
    }
    block(x,z,w+.04,d,.17+n*(h+.018),0,'timber')
  }
  function balePile(x,z,n=2,colour=false){
    pallet(x,z,2.91,2.28)
    for(const s of [-1,1])for(const t of [-1,1]){
      const xx=x+s*.709,zz=z+t*.558
      for(let j=0;j<(t===1&&s===-1?n-1:n);j++){
        const y=.473+j*.63,col=colour?pick(olive):pick(fabric)
        pillow(m.twill,xx,y,zz,1.405,.643,1.08,col,r(-.041,.041))
        for(const edge of [-1,1]){
          const stripe=colour?0x464234:0x74533a
          for(const a of [-1,1])box(m.iron,xx+a*.422,y,zz+edge*.535,.035,.511,.036,0,0,r(-.056,.056),stripe)
          box(m.iron,xx+edge*.423,y+.317,zz,.042,.024,1.026,0,0,0,stripe)
          for(const d of [-1,1]){
            box(m.jute,xx+d*.69,y,zz+edge*.275,.031,.549,.039,0,0,0,0x795737)
            box(m.jute,xx,y+.316,zz+edge*.278,1.328,.021,.032,0,0,0,0x795737)
          }
        }
        if(t===1)flat(m.paper,xx,y,zz+.556,.246,.157)
      }
    }
    block(x,z,2.93,2.31,.164+n*.633,0,'cotton')
  }
  function barrels(x,z){
    pallet(x,z,2.81,2.03)
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      const X=x+(i-1)*.857,Z=z+(j-.5)*.841,y=.158
      const c=pick([0x354341,0x645240,0x644231,0x504139])
      drum(m.iron,X,y+.526,Z,.4,1.046,.4,c)
      for(const d of [.019,.313,.730,1.035])drum(m.iron,X,y+d,Z,.412,.036,.412,0x3b322a)
      drum(m.iron,X+.243,y+1.062,Z,.039,.018,.039,0xbcb28d)
      if(j)flat(m.paper,X,y+.515,Z+.406,.25,.133)
    }
    block(x,z,2.82,2.03,1.24,0,'drum')
  }
  function bundle(x,z){
    pallet(x,z,2.62,2.27)
    for(let j=0;j<5;j++)for(let i=0;i<6-j;i++){
      const X=x+(i-(5-j)*.5)*.411,Y=.365+j*.364
      drum(m.twill,X,Y,z,.211,2.095,.211,pick(fabric),P/2)
      for(const v of [-1,1]){
        drum(m.jute,X,Y,z+v*.644,.216,.054,.216,0xa08e69,P/2)
        drum(m.wood,X,Y,z+v*1.064,.069,.049,.069,0x594127,P/2)
        ring(m.twill,X,Y,z+v*1.057,.112,0,0,0xa29378)
      }
    }
    block(x,z,2.64,2.27,2.05,0,'cotton')
  }
  function spool(x,z,small=false){
    const scale=small?.65:1,y=.892*scale
    for(const s of [-1,1]){
      const X=x+s*.713*scale
      drum(m.wood,X,y,z,y,.107*scale,y,pick(wood),0,P/2)
      ring(m.iron,X+s*.066*scale,y,z,y*.906,0,P/2,0x4d453d)
      drum(m.iron,X+s*.093*scale,y,z,.136*scale,.109*scale,.136*scale,0x36342b,0,P/2)
      for(let j=0;j<9;j++){
        const a=2*j*P/9
        tube(m.iron,X+s*.063*scale,y+cos(a)*y*.68,z+sin(a)*y*.68,.023,.05,.023,0,0,P/2)
      }
    }
    for(let j=0;j<27;j++)drum(m.iron,x+(j-13)*.049*scale,y,z,.658*scale,.047*scale,.658*scale,j%3?0x29271e:0x433528,0,P/2)
    block(x,z,1.69*scale,y*2,2*y,0,'timber')
    shadow(x,z,scale*3,scale*2.24)
    function cos(t){return Math.cos(t)}
    function sin(t){return Math.sin(t)}
  }
  function trolley(x,z){
    shadow(x,z,3.4,4.3)
    block(x,z+.24,1.93,4.82,1.36,0,'wagon')
    for(const s of [-1,1]){
      ring(m.iron,x+s*.834,.629,z,.59,0,P*.5,0x2b261f)
      ring(m.wood,x+s*.834,.629,z,.536,0,P*.5,0xc09561)
      for(let j=0;j<14;j++){
        const a=P*j/7
        beam(m.wood,[x+s*.834,.629,z],[x+s*.834,.629+.54*Math.cos(a),z+.54*Math.sin(a)],.017,0xb4895d)
      }
      box(m.wood,x+s*.566,.708,z+.026,.09,.11,4.879,.027,0,0,0x84674d)
      tube(m.wood,x+s*.563,.63,z+2.377,.046,.466,.046,P*.5)
      box(m.wood,x+s*.568,.354,z+1.085,.078,.708,.076,.18)
      for(let i=0;i<6;i++)box(m.wood,x+s*.647,.997,z-.92+i*.391,.075,.635,.066)
      for(const y of [.883,1.142])box(m.wood,x+s*.652,y,z,.059,.089,2.21)
    }
    tube(m.iron,x,.629,z,.082,1.855,.082,0,0,P*.5)
    for(let i=0;i<7;i++)box(m.wood,x+(i-3)*.183,.782,z,.173,.052,2.15,0,0,0,pick(wood))
    for(let i=0;i<4;i++)pillow(m.jute,x,1.016+i*.35,z-.27,.986,.352,1.24,pick(fabric),r(-.156,.156))
  }
  function table(x,z,w=2.81,h=.873,d=1.15){
    block(x,z,w,d,h,0,'timber');shadow(x,z,w*1.57,d*1.88)
    for(let j=0;j<5;j++)box(m.wood,x,h-.038,z+(j-2)*d/5,w,.076,d/5-.005,0,0,0,pick(wood))
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        box(m.wood,x+s*(w*.5-.123),h*.5,z+t*(d*.5-.09),.123,h,.118,0,0,0,0x705035)
        box(m.iron,x+s*(w*.5-.123),.078,z+t*(d*.5-.09),.137,.158,.128,0,0,0,deep)
      }
      box(m.wood,x,h-.131,z+s*(d*.5-.092),w-.16,.139,.078,0,0,0,0x936745)
      box(m.wood,x,.242,z+s*(d*.5-.092),w-.16,.074,.054)
    }
    return h
  }
  function canvas(x,z,w,h,colour=0xcdc2a2){
    block(x,z,w,.24,h+.17)
    for(const s of [-1,1]){
      tube(m.iron,x+s*w/2,(h+.16)/2,z,.026,h+.16,.026,0,0,0,deep)
      box(m.iron,x+s*w/2,.044,z,.086,.065,.75)
    }
    tube(m.iron,x,h+.136,z,.025,w,.025,0,0,P/2,deep)
    for(let j=0;j<20;j++){
      const a=j/19
      box(m.twill,x+(a-.5)*(w-.12),h*.5+.106,z+.038*Math.sin(a*28),w/19+.007,h-r(.012,.071),.038,0,.217*Math.cos(a*28),0,colour)
    }
  }
  function cross(x,y,z,size,ry=0){
    for(const s of [-1,1])box(m.paint,x,y,z,s===1?size:size*.298,s===1?size*.298:size,.024,0,ry,0,0x8b241f)
  }
  function cot(x,z,stretcher=false){
    const h=stretcher?.41:.62
    block(x,z,1.07,2.39,h+.22,0,'cotton');shadow(x,z,1.68,3.39)
    for(const s of [-1,1]){
      tube(m.wood,x+s*.424,h,z,.03,2.43,.03,P/2)
      for(const t of [-1,1]){
        beam(m.iron,[x-s*.41,.04,z+t*.72],[x+s*.408,h,z+t*.72],.022,0x443d31)
        box(m.twill,x+s*.398,h,z+t*.894,.078,.083,.14,0,0,0,0x6e6751)
      }
    }
    pillow(m.twill,x,h+.021,z,.857,.084,1.993,0xe4d8bc)
    pillow(m.twill,x,h+.102,z-.701,.734,.167,.465,0xe1d0af)
    if(!stretcher){
      pillow(m.twill,x,h+.14,z+.219,.812,.185,1.297,pick(olive),.059)
      pillow(m.twill,x,h+.247,z+.642,.821,.102,.337,0xccc0a9,-.063)
      for(const k of [-1,1])box(m.twill,x+k*.301,h+.236,z+.211,.028,.017,1.205,0,.059,0,0x9d9585)
    }
  }
  const api={...k,oval,ring,drum,pillow,cot,table,canvas,cross,stack,crate,pallet,balePile,barrels,bundle,spool,trolley}
  api.live={}
  layout(api)
  const live=api.live
  return (s,time)=>{
    if(!s)return
    const j=s.trip?.index||0
    if(live.sidearm)live.sidearm.visible=!s.p?.hasPistol
    if(live.cradle&&L===4){
      const g=live.cradle,seat=live.seat,carry=s.carrying,done=(s.stage==='climb'&&j>2||s.day>28)
      const lift=s.p?.walk||0
      if(carry){
        g.position.set(s.p.pos.x+1.41,-.244+.015*Math.sin(lift*2)*s.p.move,s.p.pos.z+1.07)
        g.rotation.set(.016*Math.sin(lift)*s.p.move,0,.015*Math.cos(lift)*s.p.move)
      }else{
        g.position.set(done?22.51:16,0,done?29.97:25.214)
        g.rotation.set(0,0,0)
      }
      live.legs.visible=!carry
      if(!carry)live.legs.position.copy(g.position)
      const x=g.position.x,z=g.position.z-1.07
      seat.min.set(x-1.305,0,z-.47);seat.max.set(x+1.305,1.515,z+.47)
      seat.disabled=!!carry
    }
    if(live.flag)live.flag.visible=!(s.stage==='climb'&&j>=5||s.stage==='descend'||s.day>=30)
    if(live.switches)for(let i=0;i<3;i++){
      live.switches[i].visible=i+1===s.trip?.code&&Math.sin(time*6)>.14
    }
  }
}

function layout(a){
  const {level:L,block,box,flat,tube,put,sign,shadow,wire,lamp,prop,m,r,pick,table,cot,cross,canvas,balePile,barrels,bundle,stack,spool,trolley}=a
  // Five longitudinal firing aisles, side bypasses and the entire line z=27
  // stay open. In the receiving bay, the first twelve metres remain clear.
  const xSlots=[-26.4,-18.1,-10.36,-5.97,5.97,10.36,18.1,26.4]
  const zSlots=[8.67,16.86,37.12,45.45]
  const plots={
    1:['........','h..o..bh','db..t.dh','o.hb.b.o'],
    3:['h.obh.bh','baahhaab','aho..aah','b.ha.o.a'],
    4:['b..hb.rh','h.r..r.b','b....r.h','r.s..s.r'],
    5:['ob.r..bo','s.rhhr.s','b..rc..b','or.rh.or'],
    6:['..b.hb.h','h.b..h.b','b..h..t.','ht.bb.hb']
  }
  for(let row=0;row<4;row++)for(let i=0;i<8;i++){
    const x=xSlots[i],z=zSlots[row],type=plots[L][row][i]
    switch(type){
      case 'h':stack(x,z,2.74,2.53,2+(r()>.54?1:0));break
      case 'a':stack(x,z,2.89,2.38,r()>.5?3:4,true);break
      case 'o':barrels(x,z);break
      case 'r':spool(x,z);break
      case 'c':spool(x,z,true);break
      case 's':bundle(x,z);break
      case 'b':balePile(x,z,2+Math.floor(r()*3),i%2);break
      case 't':trolley(x,z);break
    }
  }
  // Floor identity is visible from either stair landing. Distinct aisle
  // masses and cross lighting create recognisable landmarks at each end.
  const tag=['','貨物驗收','','軍需庫房','包紮所','電話總機','上天台'][L]
  const hue=['','#77422a','','#494d27','#7e2821','#2b424b','#684128'][L]
  const task=L===4||L===6?16:-16
  for(const s of [-1,1]){
    const side=s===1?'東':'西'
    const x=21.06*s
    for(const y of [3.32,3.77])box(m.iron,x,y,27,.122,.062,3.18,0,0,0,deep)
    for(const z of [25.61,28.39])tube(m.iron,x,3.72,z,.021,.9,.021)
    box(m.wood,x,3.539,27,.119,.447,3.11,0,0,0,0x5b4026)
    for(const signSide of [-1,1])sign(side+'棧　'+tag,x+signSide*.066,3.53,27,2.89,.402,signSide*P/2,hue)
    for(const z of [21.77,32.21]){
      wire([s*25.8,3.8,z],[s*12,3.78,z],r(.27,.53),.016)
      wire([s*12,3.78,z],[0,3.73,z],r(.28,.57),.017)
    }
  }
  // Primary stations share the incoming corridor, with objects set 1.65 m
  // behind the interaction line so moving along it never clips the counter.
  if(L===1){
    guard(a);supply(a,-16,25.35,true);surgery(a,16,25.35)
    for(let s of [-1,1]){
      conveyor(a,13.1*s,42.6)
      trolley(14.54*s,18.07)
      for(let j=0;j<2;j++)stack(s*28.45,34.5+j*6.92,2.97,2.22,2)
      lamp(4.98*s,46.55,3.29)
      for(const p of [-.34,.34])box(m.iron,4.3*s+p,.002,41.25,.046,.007,24.6,0,0,0,0x765643)
    }
  }
  if(L===3){
    supply(a,-16,25.35);supply(a,16,25.35,true)
    for(const x of [-27,-14.26,14.26,27])for(const z of [12.5,40.97])racks(a,x,z)
    for(const s of [-1,1]){
      trolley(s*5.77,23.21);conveyor(a,s*5.77,23.22)
      barrels(s*18.54,30.34)
      stack(s*10,30.45,2.76,2.46,3,true)
    }
  }
  if(L===4){
    surgery(a,16,25.35);surgery(a,-16,25.35)
    for(const s of [-1,1]){
      for(const n of [0,1,2]){
        const z=19.41+n*5.19
        for(let i=0;i<5;i++)cot(s*(1.98+i*1.77),z,n===2&&i===3)
        if(n<2)canvas(s*5.38,z-1.62,7.51,2.051,n===0?0xb7ac86:0xb3baa8)
        if(n===1)cross(s*5.52,1.22,z-1.548,.71)
      }
      for(let i=0;i<5;i++)cot(s*(1.94+i*1.67),42.04)
      canvas(s*5.12,40.41,7.19,2.174)
      for(const x of [19.38,21.41])cot(s*x,30.79,true)
      canvas(s*16,21.55,4.24,2.56,0xdbccab)
      cross(s*16,1.657,21.632,1.09)
      for(const x of [13.6,18.62])cot(s*x,23.42,true)
    }
  }
  if(L===5){
    switchboard(a,-16,25.35);switchboard(a,16,25.35)
    for(const s of [-1,1]){
      for(const [x,z] of [[4.78,24.51],[11.77,28.73],[18.82,29.63],[28.19,8.51],[5.12,44.21]])spool(s*x,z)
      for(let j=0;j<3;j++){
        const x=s*(4.99+j*8)
        wire([x,3.56,24.4],[x,3.65,6],.97-j*.19,.017)
        wire([x+s*.09,3.56,24.4],[x+s*.09,3.65,6],1.17-j*.22,.009)
        wire([x,3.56,24.4],[x,3.64,48],.78,.014)
      }
      for(let k=0;k<3;k++){
        const x=(10.24+k*.13)*s
        for(let j=0;j<7;j++){
          const z=10+j*5
          wire([x,.035,z],[x+.338*Math.sin(j),.035,z+2.5],.015,.016)
          wire([x+.338*Math.sin(j),.035,z+2.5],[x,.035,z+5],.015,.016)
        }
      }
    }
    for(const x of [-27,27])for(const z of [12,41.1])racks(a,x,z)
  }
  if(L===6){
    flagDesk(a,16,25.35);supply(a,-16,25.35,true)
    for(const s of [-1,1]){
      for(const z of [8.3,18.39,30.445,38.32,46.89]){
        const x=13.23*s
        const a=.62
        box(m.wood,x,.191,z,.485,.38,.51,0,0,0,0x674831)
        box(m.wood,x+s*1.08,2.022,z,.233,4.39,.254,0,0,-a*s,0x64523b)
        block(x+s*.43,z,1.72,.54,3.7,0,'timber')
        box(m.wood,x,2.02,z,.201,4.05,.192,0,0,0,0x9b7952)
        for(const y of [.48,1.48,2.81,3.57])box(m.iron,x,y,z,.241,.126,.245,0,0,0,deep)
        box(m.wood,x+s*1.1,3.66,z,3.73,.137,.267,0,0,0,0x865d3a)
      }
      for(const z of [19.06,34.49])conveyor(a,4.32*s,z)
      for(const x of [6.66,18.88])bundle(s*x,30.35)
    }
    tallyBeam(a)
  }
  if(L!==1){
    for(let s of [-1,1]){
      for(let x=-24;x<=24;x+=8){
        const side=s===1?53.56:.452
        if(x!==0&&r()>.32){
          const xx=x+(r()>.5?1:-1)*2.342
          box(m.wood,xx,1.82,side,.196,2.05,.091,0,0,r(-.15,.15),pick(wood))
        }
      }
    }
  }
  for(const s of [-1,1]){
    const x=16*s
    sign(s===Math.sign(task)?tag:'值勤處',x,2.944,25.128,1.98,.384,0,hue)
    box(m.wood,x,2.944,25.069,2.07,.42,.082,0,0,0,0x6f4a32)
    for(let j of [-1,1])tube(m.iron,x+j*.742,3.656,25.048,.009,1.02,.009)
  }
}

function racks(a,x,z){
  const {block,box,crate,shadow,m,pick}=a
  block(x,z,3.46,1.11,2.92,0,'timber');shadow(x,z,4.65,1.95)
  for(const i of [-1,1])for(const j of [-1,1]){
    box(m.iron,x+1.677*i,1.445,z+.508*j,.084,2.89,.085,0,0,0,deep)
    box(m.iron,x+1.677*i,.079,z+.508*j,.156,.133,.144,0,0,0,0x805336)
  }
  for(let i=0;i<4;i++){
    const h=.142+.712*i
    box(m.wood,x,h,z,3.38,.108,1.067,0,0,0,pick(wood))
    for(let j=0;j<3;j++)if((i+j+Math.abs(x|0))%5!==2)crate(x+(j-1)*1.027,z, .938,.467,.834,h+.066,true)
  }
}

function conveyor(a,x,z){
  const {m,box,tube,ring,beam,wire}=a
  for(const y of [3.52,3.786])box(m.iron,x,y,z,7.09,.033,.266,0,0,0,0x714831)
  box(m.iron,x,3.666,z,7.11,.264,.048,0,0,0,deep)
  for(let i=-5;i<=5;i++)tube(m.metal,x+i*.616,3.654,z,.04,.111,.04,P/2)
  for(let i of [-1,1]){
    box(m.iron,x+i*.215,3.497,z,.064,.426,.391,0,0,0,0x895736)
    tube(m.iron,x+i*.266,3.561,z,.071,.092,.071,0,0,P/2,0x624133)
    for(let j=0;j<17;j++)ring(m.iron,x+i*.113,3.194-.043*j,z,.032,0,j%2*.99,0x52432f)
  }
  box(m.iron,x,3.318,z,.511,.232,.273,0,0,0,0x963f23)
  tube(m.iron,x,2.49,z,.164,.153,.164,P/2,0,0,0x86391d)
  const curve=new T.CatmullRomCurve3([[x,2.441,z],[x+.024,2.197,z],[x+.143,2.169,z],[x+.153,2.254,z]].map(p=>new T.Vector3(...p)))
  const points=curve.getPoints(14)
  for(let j=1;j<points.length;j++)beam(m.iron,points[j-1].toArray(),points[j].toArray(),.026,0x686050)
  wire([x-1.98,3.52,z],[x-.17,3.38,z],.461,.012)
}

function guard(a){
  const {m,box,block,table,tube,sign,prop,flat,beam,crate,pick}=a
  const z=53.29
  box(m.wall,0,1.96,z,8.17,3.92,.63,0,0,0,0xb9a487)
  box(m.iron,0,1.78,z-.35,7.51,3.56,.138,0,0,0,deep)
  for(const s of [-1,1]){
    for(let i=0;i<15;i++){
      const x=(i+.55)*.244*s
      box(m.iron,x,1.717,z-.44,.215,3.41,.11,0,0,0,pick([0x344139,0x4d5349,0x57564a]))
    }
    for(const y of [.18,.81,1.88,3.26]){
      box(m.iron,s*1.83,y,z-.53,3.62,.092,.115,0,0,0,0x332f28)
      for(let j=0;j<8;j++)tube(m.iron,(.23+j*.438)*s,y,z-.603,.022,.05,.022,P/2)
    }
    for(let i=0;i<2;i++)box(m.iron,s*1.81,1.694,z-.551,4.62,.111,.086,0,0,(i?1:-1)*.692,0x514535)
    for(let i=0;i<2;i++)for(let j=0;j<3-i;j++)crate((2.05+j*1.12)*s,51.57,1.054,.737,1.045,i*.758)
    block(s*3.13,51.57,3.34,1.09,1.47,0,'timber')
    box(m.iron,s*3.81,1.808,z-.429,.22,3.636,.36)
    beam(m.wood,[s*3.66,.07,50.15],[s*3.24,2.665,52.66],.112)
    tube(m.iron,s*.28,1.517,z-.71,.032,.337,.032,0,0,0,0x584f38)
  }
  block(0,z,8.17,1.51,3.92,0,'shutter')
  sign('出貨門',0,3.635,z-.634,2.1,.406,P,'#624527')
  table(0,51.48,2.59)
  flat(m.paper,-.268,.878,51.39,.733,.43,-P/2,0,-.16)
  box(m.wood,-.31,.885,51.41,.23,.014,.014,0,-.72)
  prop.place('lantern',.882,.88,51.41,1.16)
  sign('夜班交接',0,.674,50.9,1.013,.264,P)
  box(m.wood,0,3.55,47.82,7.33,.255,.254,0,0,0,0x61422e)
  conveyor(a,0,47.84)
  for(const s of [-1,1])block(s*3.42,50.39,.42,1.64,2.69,0,'timber')
}
function supply(a,x,z,backup=false){
  const {m,box,flat,sign,table,tube,prop,level,live,group,crate,block}=a
  const top=table(x,z,3.09)
  prop.place('case',x+.562,top,z-.095,.974)
  prop.place('lantern',x-1.247,top,z+.155,1.07)
  if(level===1&&x<0)box(m.twill,x-.598,top+.006,z+.12,.844,.016,.515,0,.018,0,0x485141)
  else flat(m.paper,x-.622,top+.007,z+.139,.812,.554,-P/2,0,.04)
  box(m.green,x+.106,top+.044,z+.39,.207,.091,.138)
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){
    tube(m.gold,x+.427+j*.139+i*.018,top+.018,z+.42,.008,.059,.008,P/2)
    tube(m.iron,x+.427+j*.139+i*.018,top+.018,z+.382,.007,.017,.007,P/2)
      if(!i)box(m.iron,x+.462+j*.139,top+.017,z+.442,.095,.016,.013)
  }
  if(!backup||x<0){
    for(const s of [-1,1]){
      crate(x+s*1.17,z-1.68,1.47,.72,.98,0,true);block(x+s*1.17,z-1.68,1.56,1.1,.77)
      for(let j=0;j<6;j++)box(m.wood,x+s*1.27,1.21,z-1.42+j*.138,.061,.96,.083,0,0,s*.27)
    }
    sign(level===1?'領槍處':level===3?'步槍彈補給':'軍需重地',x,.686,z+.592,level===3?1.37:.947,.255,0,'#4d4228')
  }
  if(level===3&&!backup){
    // A loaded three-pocket bandolier and an open metal ammunition tray.
    const X=x-.583,Y=top+.016
    box(m.twill,X,Y+.018,z+.062,.744,.031,.139,0,0,0,0x544432)
    for(let j=-1;j<=1;j++){
      const p=X+j*.182
      a.put(m.cushion,m.twill,p,Y+.089,z+.069,.181,.158,.136,0,0,0,0x797654)
      a.put(m.cushion,m.twill,p,Y+.163,z+.068,.177,.041,.155,0,0,0,0xa8a080)
      box(m.twill,p,Y+.127,z+.138,.156,.083,.023,0,0,0,0x92855e)
      box(m.iron,p,Y+.089,z+.154,.028,.127,.012,0,0,0,0x584832)
      tube(m.gold,p,Y+.08,z+.162,.011,.018,.011,P/2)
    }
    const Z=z+.331
    box(m.iron,X,Y+.009,Z,.611,.016,.173,0,0,0,0x786449)
    for(const s of [-1,1]){
      box(m.iron,X+.306*s,Y+.031,Z,.013,.069,.182,0,0,0,0xa3967a)
      box(m.iron,X,Y+.031,Z+.086*s,.61,.069,.011,0,0,0,0xa3967a)
    }
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)for(let row=-1;row<=1;row++){
      const xx=X+j*.115+i*.018,zz=Z+row*.042
      tube(m.gold,xx,Y+.05,zz,.008,.074,.008)
      tube(m.iron,xx,Y+.094,zz,.005,.019,.005,0,0,0,0xc37a4a)
    }
  }
  if(level===1&&x<0){
    const frame=live.sidearm=new T.Group()
    frame.name='一樓 · 領取短槍';frame.position.set(x-.512,top+.049,z+.172);frame.rotation.y=-.381;frame.scale.setScalar(1.22);group.add(frame)
    const b=batches(frame)
    b.box(m.iron,0,0,0,.163,.042,.058,0,0,0,0x37342e)
    b.box(m.iron,-.124,0,0,.135,.023,.019,0,0,0,deep)
    b.box(m.iron,-.187,0,.013,.023,.028,.025,0,0,0,0x282721)
    b.box(m.wood,.079,0,.071,.048,.04,.125,0,.267,0,0xa37641)
    for(let i=0;i<8;i++)b.box(m.twill,.076+i*.0029,.022,.053+i*.008,.052,.004,.008,0,.19,0,0x846f53)
    b.put(m.ring,m.iron,.026,0,.043,.03,.023,.032,P/2,0,0,deep)
    b.box(m.iron,-.04,0,.054,.05,.034,.066,0,0,0,deep)
    b.tube(m.iron,.047,0,-.03,.011,.053,.011,0,0,0,0x2a2824)
    b.finish()
  }
}
function blanket(){
  // Shape the cover along the shoulders, knees and boots. Use the same
  // boundary on each face of the box so the draped edges stay watertight.
  const cover=new T.BoxGeometry(1,1,1,64,8,32),v=cover.attributes.position
  const bell=t=>Math.exp(-t*t)
  for(let i=0;i<v.count;i++){
    const u=v.getX(i)+.5,t=v.getZ(i)*2,h=v.getY(i)+.5
    const shoulders=bell((u-.14)/.17),hip=bell((u-.41)/.13),knee=bell((u-.682-.036*t)/.072),feet=bell((u-.945)/.062)
    const profile=.153+.137*shoulders+.055*hip+.103*knee+.124*feet
    const legs=(.04+.084*feet)*bell(t/.191)*Math.min(1,Math.max(0,4*u-1.5))
    const transverse=.989-.54*Math.pow(t,4)-.16*t*t
    const fold=.015*Math.sin(u*51+t*5)+.012*Math.cos(46*u-7*t)+.006*Math.cos(101*u+9*t)
    const width=.254+.067*shoulders-.026*u+.007*Math.sin(u*41+4*t)
    const x=-.597+1.536*u+.042*t*t-.049*Math.cos(4*t)*bell(u/.09)
    v.setXYZ(i,x,.047+h*((profile+fold)*transverse-legs),t*(width+.008*Math.sin(h*4-3*u)))
  }
  cover.computeVertexNormals()
  return cover
}
function surgery(a,x,z){
  const {m,box,flat,pillow,drum,ring,table,cross,sign,prop,block,level,live,group,oval}=a
  const top=table(x,z,3.21)
  prop.place('lantern',x+.992,top,z+.05,1.17)
  flat(m.paper,x+.35,top+.011,z+.11,.539,.636,-P/2,0,.057)
  box(m.wood,x+.57,top+.029,z+.156,.012,.012,.233,0,.433)
  box(m.green,x-.924,top+.224,z-.19,.912,.444,.51)
  box(m.iron,x-.924,top+.425,z-.19,.94,.065,.538,0,0,0,0x404638)
  cross(x-.924,top+.21,z+.071,.269)
  for(let i=0;i<6;i++){
    const X=x-1.205+i*.127,h=.129+i%3*.048
    drum(m.polish,X,top+h*.47,z+.297,.039,h,.039,i%2?0x563424:0x263a36)
    drum(m.polish,X,top+h*.5,z+.297,.04,h*.41,.04,ivory)
    drum(m.wood,X,top+h+.012,z+.297,.024,.031,.024,ochre)
  }
  for(let j=0;j<4;j++)drum(m.twill,x-.382+j*.113,top+.051,z+.247,.049,.19,.049,0xe0ceb4,P/2)
  drum(m.polish,x+.603,top+.055,z-.328,.144,.108,.144,0xead8ba)
  ring(m.polish,x+.603,top+.113,z-.328,.146,P/2,0,0x30494c)
  drum(m.polish,x+.603,top+.11,z-.328,.14,.006,.14,0x716a51)
  sign('傷員登記',x,.676,z+.58,1.12,.246,0,'#742c24')
  if(x>0){
    const g=live.cradle=new T.Group();group.add(g)
    g.name='帆布擔架 · 轉運';g.position.set(x,0,z-.136)
    const legs=live.legs=new T.Group();group.add(legs);legs.position.copy(g.position)
    const frame=batches(legs)
    const b=batches(g),y=level===4?1.135:.415
    // Place a single lashed stretcher just behind the work bench.
    const back=level===4?-1.07:-1.58
    b.put(m.cushion,m.twill,0,y,back,2.02,.109,.68,0,0,0,0xbeb498)
    for(const d of [-1,1]){
      b.tube(m.wood,0,y,back+.327*d,.036,2.67,.036,0,0,P/2)
      for(const s of [-1,1]){
        frame.box(m.iron,s*.869,y*.5,back+.304*d,.046,y,.047,.03,0,0,0x4d4840)
        b.box(m.twill,s*.863,y+.068,back+.301*d,.116,.026,.099,0,0,0,0xcfc2a7)
      }
    }
    b.put(m.cushion,m.twill,-.743,y+.118,back,.449,.156,.488,0,.057,0,0xe5d9bf)
    const skin=0xbe8763
    const round=(x,h,z,w,r,d,col,tilt=0)=>b.put(m.sphere,m.paint,x,y+h,back+z,w,r,d,0,0,tilt,col)
    round(-.599,.217,0,.154,.082,.075,skin)
    round(-.755,.258,0,.112,.106,.099,0x332a24)
    round(-.697,.29,0,.107,.086,.082,skin,-.119)
    round(-.641,.304,0,.056,.057,.062,skin,-.17)
    round(-.685,.374,0,.027,.019,.016,skin,-.18)
    round(-.645,.362,0,.004,.003,.019,0x744031,-.23)
    for(const s of [-1,1]){
      round(-.719,.269,.082*s,.023,.018,.012,skin)
      round(-.701,.367,.036*s,.004,.003,.016,0x593625)
      round(-.712,.365,.037*s,.006,.005,.019,0x37271e)
    }
    for(let j=0;j<4;j++)b.tube(m.twill,-.782+.016*j,y+.268,back,.106,.023,.105,0,.066*j,P/2-.063*j,j%2?0xe2d6b9:0xc3b89d)
    b.put(m.blanket??=blanket(),m.twill,0,y,back,1,1,1,0,0,0,0x818269)
    b.finish();frame.finish();live.seat=block(x,z+back,2.61,.94,y+.38,0,'cotton')
  }
}
function switchboard(a,x,z){
  const {m,box,flat,table,tube,ring,wire,sign,beam,block,prop,live,group}=a
  const y=table(x,z,3.1)
  prop.place('lantern',x-1.228,y,z+.183,1.11)
  box(m.wood,x+.52,y+.342,z-.143,1.217,.689,.442,0,0,0,0x936b44)
  box(m.iron,x+.52,y+.35,z+.086,1.158,.607,.034,0,0,0,0x312c24)
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
    const X=x+.034+i*.14,Y=y+.181+j*.104
    ring(m.gold,X,Y,z+.113,.022)
    tube(m.paint,X,Y,z+.118,.018,.026,.018,P/2,0,0,0x13120e)
    box(m.polish,X,Y+.037,z+.102,.058,.021,.014,0,0,0,ivory)
  }
  if(x<0)live.switches=[]
  for(let i=0;i<3;i++){
    const X=x+.202+i*.319
    box(m.iron,X,y+.571,z+.121,.163,.065,.027)
    if(x<0){
      const lamp=new T.Mesh(m.sphere,m.bulb)
      lamp.position.set(X,y+.57,z+.15);lamp.scale.set(.045,.023,.034);group.add(lamp);live.switches.push(lamp)
    }
    wire([X,y+.26,z+.132],[X+.139,y+.419,z+.128],.427,.007)
    sign('一二三'[i],X,y+.078,z+.118,.11,.065)
  }
  flat(m.paper,x-.026,y+.011,z+.397,.687,.277,-P/2,0,.085)
  const X=x-.515
  box(m.iron,X,y+.112,z,.598,.225,.391,0,0,0,0x324437)
  box(m.iron,X,y+.236,z,.632,.044,.402,0,0,0,0x1c241e)
  tube(m.iron,X,y+.372,z,.033,.474,.033,0,0,P/2,deep)
  for(const s of [-1,1]){
    tube(m.iron,X+s*.236,y+.313,z,.064,.127,.064,0,0,.218*s,deep)
    tube(m.iron,X+s*.239,y+.267,z,.081,.052,.081,0,0,.218*s,0x282922)
    box(m.gold,X+s*.136,y+.104,z+.202,.061,.079,.018)
  }
  for(let i=0;i<18;i++)ring(m.iron,X-.32,y+.356-i*.016,z+.046+i*.02,.021,1.21,0,deep)
  wire([X-.32,y+.091,z+.394],[X-.279,y+.085,z+.195],.073,.009)
  sign('電話交換臺',x,.67,z+.58,1.28,.245)
  box(m.wood,x,1.54,z-1.87,3.59,1.83,.122)
  flat(m.paper,x,1.54,z-1.801,3.44,1.692)
  block(x,z-1.87,3.61,.16,2.43)
  for(const s of [-1,1])box(m.wood,x+s*1.64,1.23,z-1.91,.108,2.46,.147)
  for(let i=0;i<18;i++){
    const A=[x+Math.sin(i*.48)*1.37,1.45+Math.cos(i*.93)*.618,z-1.78]
    const B=[x+Math.sin((i+1)*.48)*1.37,1.45+Math.cos((i+1)*.93)*.618,z-1.78]
    beam(m.paint,A,B,.009,i%3?0x84261d:0x284235)
    tube(m.gold,...A,.023,.048,.023,P/2)
  }
}
function flagDesk(a,x,z){
  const {m,table,live,box,flat,prop,group,ring,sign}=a
  const y=table(x,z,3.13)
  prop.place('lantern',x-1.16,y,z+.032,1.17)
  sign('上層交接',x,.667,z+.581,1.11,.243)
  flat(m.paper,x+.894,y+.009,z+.28,.538,.442,-P/2,0,.17)
  const f=live.flag=new T.Group();f.name='交接旗包';group.add(f)
  const b=batches(f)
  for(let i=0;i<6;i++)b.put(m.cushion,m.twill,x,y+.043+i*.047,z,.972,.076,.669,.016,-.07,0,i===4?0x991d15:0xb42a1d)
  b.put(m.cushion,m.twill,x-.126,y+.317,z,.684,.045,.621,0,-.07,0,0x183964)
  const centre=x-.126,star=new T.Shape()
  for(let k=0;k<24;k++){
    const t=P*k/12-.07,r=k%2?.109:.209
    if(!k)star.moveTo(Math.cos(t)*r,Math.sin(t)*r)
    else star.lineTo(Math.cos(t)*r,Math.sin(t)*r)
  }
  star.closePath()
  b.put(new T.ShapeGeometry(star),m.twill,centre,y+.344,z,1,1,1,-P/2,0,0,0xf2ecdc)
  b.tube(m.twill,centre,y+.345,z,.114,.001,.114,0,0,0,0x183964)
  b.tube(m.twill,centre,y+.346,z,.096,.001,.096,0,0,0,0xf2ecdc)
  for(const s of [-1,1]){
    b.box(m.jute,x+.383*s,y+.354,z+.027*s,.036,.024,.682,0,-.074,0,0xd7c092)
    for(const t of [-1,1])b.box(m.jute,x+.383*s-.025*t,y+.184,z+.334*t+.027*s,.036,.356,.027,0,-.074,0,0xd7c092)
  }
  b.finish()
  for(let j=0;j<9;j++)ring(m.jute,x+.913,y+.093+j*.015,z-.235,.221,P/2,0,0xbea175)
  for(const s of [-1,1]){
    box(m.wood,x+1.52*s,.784,z-1.14,.132,1.57,.15,0,0,0,0x845237)
    box(m.wood,x+1.52*s,.091,z-1.14,.236,.179,.53,0,0,0,0xa97344)
    box(m.wood,x+1.52*s,.966,z-1.14,.127,.133,.635,0,0,0,0x9d7955)
    a.block(x+1.52*s,z-1.14,.26,.54,1.57,0,'timber')
    for(let j=0;j<9;j++)ring(m.jute,x+1.52*s,1.126+j*.027,z-1.141,.201,0,P/2,0xa98f5c)
  }
  for(let j=0;j<4;j++)a.tube(m.wood,x,1.068+j*.106,z-1.07,.056,4.51,.056,0,0,P/2,0xd1aa60)
}
function tallyBeam(a){
  const {m,box,block,tube,sign,wire}=a
  for(let s of [-1,1]){
    for(const z of [14.42,39.7]){
      for(let j=0;j<8;j++)tube(m.wood,s*17.75, .146+.13*j,z,.068,4.76,.068,0,0,P/2,0xcda672)
      block(s*17.75,z,4.88,.391,1.242,0,'timber')
    }
    wire([s*13,3.62,30.21],[s*13,3.62,38.25],.626,.016)
  }
  box(m.wood,0,3.08,6.68,3.169,.582,.089)
  sign('嚴禁煙火',0,3.08,6.74,3.056,.492,0,'#763320')
}
