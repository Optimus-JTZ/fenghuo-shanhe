import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
const {abs,cos,sin,floor,PI,min,max}=Math,H=PI/2
const gray=[0x989389,0xbab5aa,0x766f65,0x877e6c,0x9e9889]
const clay=[0x855f48,0x9e664c,0x96775a,0xb28061,0x614839]
export function prop(k,name,x,z,yaw=0,s=1,solid=true){
  const q=prop19(name)
  const X=x-s*(q.u*cos(yaw)+q.v*sin(yaw)),Z=z-s*(q.v*cos(yaw)-q.u*sin(yaw))
  const W=(q.w*abs(cos(yaw))+q.d*abs(sin(yaw)))*s,D=(q.w*abs(sin(yaw))+q.d*abs(cos(yaw)))*s
  const lift=name==='railcart22'?.184:.01
  const b=solid?k.solid(x,z,W,D,q.h*s+lift,0,'timber'):null
  if(b){
    b.movable22=name
    k.root.userData.owner22=b
    ;(k.root.userData.moves22??=[]).push(b)
  }
  k.put(q.g,q.mat,X,lift,Z,s,s,s,0,yaw,0,0xffffff)
  // The contact mark is locked to the host, never left in a crater.
  if(!b)k.shadow(x,z,W+.642,D+.496,.016)
  delete k.root.userData.owner22
}
// Mixed courses, mortar beds, patched crest stones and drains. The
// parapet rises above a masonry skirt rather than a solid painted plane.
function wall(k,z,h,starts,gate=false){
  const {m,box,shaft,r,put,chip,pick}=k
  for(const [x0,x1] of starts){
    const w=x1-x0,n=Math.ceil(w/.622),count=Math.ceil(h/.273)
    box(m.wall,(x0+x1)*.5,h*.497,z-.842,w,h,1.512,0,0,0,0x66594c)
    for(let j=0;j<n;j++){
      let height=h
      const x=x0+(j+.5)*w/n
      if(!gate)height-=.518*cos(.957*x)+r(.02,.49)
      for(let i=0;i<count;i++){
        const d=.273*i+.136
        if(d>height)continue
        const xj=x0+((j+.5+.5*(i%2))%n)*w/n
        if(abs(xj-x0)<.09)continue
        box(m.wall,xj,d,z,w/n-.009,.263,.222,r(-.016,.017),r(-.03,.03),r(-.021,.019),pick(gray))
      }
      box(m.wall,x,h+.077,z-.387,w/n-.015,.247,1.081,0,0,0,pick(gray))
      if(j%4<2){
        const extra=gate?.827:r(.241,1.038)
        box(m.brick,x,h+.12+extra*.5,z-.162,w/n-.007,extra,.615,0,0,0,0x665b4d)
        box(m.wall,x,h+.141+extra,z-.174,w/n+.019,.138,.784,0,0,0,pick(gray))
      }
      if(!gate&&j%5===2){
        const a=x+r(-.21,.42)
        shaft(m.wood,a,h-.017,z-.04,a+.76,h+.71,z+.11,.069,0x674634,true)
      }
    }
    for(let j=0;j<w*9;j++){
      const x=r(x0,x1),s=r(.09,.42)
      put(chip,m.rubble,x,r(-.04,.154),z+r(-.1,.97),s*.92,s,s*1.284,.713,x,.642,pick(gray))
    }
  }
}
export function timberGate(k,x,z,h,name,grand=false){
 const {m,box,tube,shaft,r,sign,solid,pick}=k
 const base=grand?8.6:5.214
 for(const s of [-1,1]){
   const X=x+s*base*.5
   box(m.wall,X,.49,z,.698,.988,.872,0,0,0,pick(gray))
   tube(m.wood,X,h*.506,z,.225,h,.225,0,0,0,grand?0x783226:0x5e493a)
   for(const y of [1.21,h-.749,h-.191])tube(m.iron,X,y,z,.247,.097,.247)
   for(const q of [-1,1]){
     const Z=z+.286*q
     box(m.wood,X,h-.041,Z,1.279,.247,.281,0,0,0,0x8b5435)
     shaft(m.wood,X,h-1.154,Z,X-.941*s,h-.231,Z,.153,0x78372c,true)
     if(grand)for(let j=0;j<5;j++)box(m.wood,X,h+j*.185,Z,1.142+j*.271,.165,.51,0,0,0,j%2?0x5c6958:0x8a4937)
   }
   if(z>-30)solid(X,z,.664,.824,h)
 }
 for(let j=0;j<2;j++)box(m.wood,x,h+j*.697,z,base+1.218,.281,.372,0,0,0,grand?0x8a3322:0x68422d)
 for(let i=0;i<2;i++)for(let j=0;j<42;j++){
   const X=x+(j/41-.5)*(base+1.754)
   const y=h+.911+.256*((j/20.5)-1)**4
   tube(m.dark,X,y,z+(i?1:-1)*.467,.096,1.187,.104,H+(i?1:-1)*.287,0,0,pick(gray))
   if(i)tube(m.wall,X,y-.182,z+1.036,.122,.121,.122,H,0,0,pick(gray))
 }
 sign(name,x,h+.287,z+.417,3.197,.876,0,'#252e32','#eed6a8')
}
export function wirePost(k,x,z,number){
 const {m,box,tube,shaft,sign,solid,props}=k
 for(const sign of [-1,1]){
   const X=x+sign*.778
   box(m.wood,X,1.368,z,.119,2.764,.133,0,0,.073*sign,0x69543a)
   box(m.iron,X,.624,z,.154,.218,.179)
 }
 box(m.wood,x,1.97,z,1.831,.32,.127,0,0,0,0x56432d)
 sign(number,x,1.97,z+.076,1.682,.267)
 box(m.wood,x,.817,z,1.432,.122,.563,0,0,0,0x705537)
 const dev=prop19('telephone')
 k.put(dev.g,dev.mat,x,.881,z,.982,.982,.982,0,0,0)
 solid(x,z,1.709,.531,1.133,0,'timber')
 for(let j=0;j<8;j++)shaft(m.wire||m.iron,x+.66,1.246+j*.19,z-.063,x+.69,1.428+j*.19,z-.062,.012,0x28231f,true)
}
export function changsha22(k,label){
 const {m,box,tube,sign,r,pick,solid,tree,shaft}=k
 if(label==='wall'){
   // The wooden pavilion was already gone. The old wall and its ridge
   // remain, with fired brick, an exposed platform and charred sockets.
   wall(k,-34.23,5.873,[[-43,-9.38],[-8.82,8.339],[10.087,42]])
   for(let i=0;i<16;i++){
     const x=i*1.51-11.221,h=r(.29,1.714)
     box(m.wall,x,5.994,-35.231,.661,.46,.668,0,0,0,pick(gray))
     tube(m.wood,x,h*.5+5.96,-35.27,.143,h,.173,0,0,r(-.21,.266),0x2b221e)
   }
   sign('城南接應',-4.367,1.61,6.91,1.604,.491)
   box(m.wood,-4.367,.855,6.848,.092,1.734,.103)
   wirePost(k,12.27,8.96,'城牆下　聯絡處')
   prop(k,'tool20',-12.442,7.904)
   for(let i=0;i<6;i++)k.sack((i-2.5)*8,-29.38,2,2)
 }
 if(label==='wells'){
   const x=-4.121,z=-9.264
   for(let i=0;i<4;i++){
     const X=x+(i%2-.5)*1.286,Z=z+(i<2?-.634:.634)
     for(let j=0;j<16;j++){
       const a=j*PI/8
       box(m.wall,X+.466*sin(a),.268,Z+.466*cos(a),.196,.521,.193,0,a,0,pick(gray))
       box(m.wall,X+.466*sin(a),.531,Z+.466*cos(a),.195,.047,.226,0,a,0,0xbeb49c)
     }
     tube(m.iron,X,.113,Z,.393,.025,.393,0,0,0,0x446368)
   }
   solid(x,z,2.448,2.463,.561)
   for(let s of [-1,1]){
     box(m.wood,x+s*1.461,1.121,z,.142,2.26,.144,0,0,0,0x5a493b)
     shaft(m.wood,x+s*1.461,1.88,z,x+s*1.011,2.279,z,.072,0x634633,true)
   }
   box(m.wood,x,2.231,z,3.584,.14,.184)
   sign('井邊取水',x,2.199,z+.14,1.788,.352)
   prop(k,'pail20',-4.12,-7.562)
   prop(k,'wicker20',-4.48,-11.11)
   prop(k,'rice20',12.342,4.63,-H)
   for(let i=0;i<7;i++)k.sack((i-3)*8+4,-31.074,3,2)
   wall(k,-37.87,3.218,[[-33,-2.7],[2.8,34.07]])
 }
 if(label==='school'){
   timberGate(k,0,-32.78,3.339,'臨時救護所')
   for(let s of [-1,1])for(let j=0;j<5;j++){
     const x=s*4.32,z=-24.18+j*2.457
     if(j%3===0)prop(k,'cot',x,z,H)
     else if(j===1)prop(k,'bench20',x,z)
     else prop(k,'case20',x,z)
   }
   for(let n=0;n<5;n++)prop(k,n%2?'bales20':'wicker20',-17.73,6.58-n*1.484)
   prop(k,'counter22',3.97,4.53)
   wall(k,-34.947,2.49,[[-32,-2.77],[2.84,33]])
 }
 for(let i=0;i<4;i++)tree(i%2?-17.04:17.04,8.367-i*9.36,r(5.87,9.27),true,'dry')
}

function drum22(k,x,z,angle,flanges=true){
 const {m,tube,shaft,shadow,solid,r,wood}=k
 const cs=cos(angle),sn=sin(angle),y=.529
 const ax=(t,l,b,tint,mat=m.wood)=>shaft(mat,x+cs*(t-l*.5),y,z-sn*(t-l*.5),x+cs*(t+l*.5),y,z-sn*(t+l*.5),b,tint)
 ax(0,.673,.213,0x684933)
 for(let b=0;b<16;b++)ax((b-7.5)*.043,.04,.416+r(.0,.011),b%2?0x342f29:0x292622,m.iron)
 for(const s of [-1,1]){
    ax(s*.38,.066,.516,wood());ax(s*.428,.042,.127,0x685f52,m.iron);ax(s*.464,.063,.062,0x313033,m.iron)
    for(let j=0;j<10;j++){
      const t=j*.62832
      const X=x+s*.413*cs,Z=z-s*.413*sn
      shaft(m.wood,X+.143*sn*cos(t),y+.143*sin(t),Z+.143*cs*cos(t),X+.461*sn*cos(t),y+.461*sin(t),Z+.461*cs*cos(t),.065,0x745842,true)
    }
 }
 shadow(x,z,1.813,1.851)
 if(flanges)solid(x,z,1,1,1.026,0,'timber')
}
function crossing22(k,z,repeat){
 const {m,tube,box,shaft,r,put,chip,pick,wood}=k
 for(let a=0;a<repeat;a++){
   const span=z-a*4.68
   for(let i=0;i<86;i++){
     const x=(i-43)*.68
     box(m.wood,x,.023,span,.238,.082,2.611,0,r(-.012,.012),0,0x674937)
     for(const s of [-1,1]){
       const c=span+s*.764
       box(m.iron,x,.072,c,.197,.047,.269)
       for(const t of [-1,1])tube(m.iron,x,.081,c+.098*t,.024,.043,.024)
     }
     for(let b=0;b<11;b++){
       const d=r(.033,.089)
       put(chip,m.rubble,x+r(-.31,.31),.013,span+r(-1.67,1.67),d,.51*d,d,r(-.31,.31),d*17,r(.1,.6),pick(gray))
     }
   }
   for(let side of [-1,1]){
     const c=span+side*.764
     for(const [y,h,d] of [[.077,.019,.147],[.121,.082,.033],[.17,.042,.075]])box(m.iron,0,y,c,61,h,d,0,0,0,0x776e63)
     for(let i=-3;i<4;i++)box(m.iron,i*9.574,.124,c,.643,.071,.085)
   }
 }
}
export {skiff28 as skiff22} from './roadstead28.js'
import {skiff28 as skiff22} from './roadstead28.js'
export function tashan22(k,label){
 const {m,box,tube,shaft,tree,grassPatch,sign,r,pick,shadow,solid,cable,wood}=k
 const rail=label==='rail',dock=label==='coast'
 wirePost(k,4.38,3.992,rail?'養路工房':dock?'海邊聯絡':'村口聯絡')
 drum22(k,4.449,5.298,-.564)
 drum22(k,-4.414,-25.743,.919)
 if(rail){
   crossing22(k,-30.921,2)
   crossing22(k,11.83,1)
   for(const s of [-1,1]){
     const x=s*16.959,z=-28.083
     tube(m.iron,x,2.857,z,.094,5.714,.124)
     for(let b=0;b<3;b++)tube(m.iron,x,.183+.216*b,z,.278-b*.048,.218,.282-b*.043)
     for(let i=0;i<13;i++)box(m.iron,x,.935+i*.315,z+.151,.476,.039,.109)
     box(m.wood,x+s*.621,5.25,z,1.923,.244,.091,0,0,.268*s,0xb2462c)
     box(m.wall,x+s*1.127,5.392,z+.059,.239,.249,.028,0,0,.268*s,0xe9d8af)
     tube(m.dark,x,5.114,z+.126,.232,.257,.232,H)
     tube(m.iron,x,5.114,z+.262,.143,.038,.143,H,0,0,0xc3472d)
     solid(x,z,.434,.465,5.74,0,'steel')
   }
   for(let j=0;j<15;j++)box(m.wood,-21.27+(j%3)*.497,.129+floor(j/3)*.216,-18.43,.444,.211,2.611,0,r(-.017,.024),0,wood())
   prop(k,'tool20',-4.64,7.381)
 }else if(dock){
   for(let j=0;j<42;j++){
     const z=-33.153-.388*j
     box(m.wood,1.38,.034,z,3.814,.203,.38,0,r(-.023,.025),r(-.024,.027),wood())
     if(j%6===0)for(const s of [-1,1]){
       tube(m.wood,1.38+s*1.854,-.987,z,.153,3.984,.184)
       if(j)cable(1.38+s*1.854,.877,z,1.38+s*1.854,.877,z+2.328,.217,.034,m.wood,0x9d8054)
     }
   }
   for(let j=0;j<4;j++)skiff22(k,-18.66+j*10.211,-42.173+sin(j*3.733)*3.552,.673*j)
   skiff22(k,-4.347,-20.539,H+.069,true)
   for(let j=0;j<18;j++){
     const x=-23+j*2.817
     if(abs(x-1.4)<4.61||j===4||j===13)continue
     grassPatch(x,-32.096,r(1.7,2.824),2.481,r(.412,1.178),65,'reeds')
   }
   for(let j=0;j<3;j++){
     const x=16.953,z=-16.07+j*3.114
     tube(m.wood,x,1.287,z,.072,2.618,.088);solid(x,z,.182,.182,2.587,0,'timber')
     if(!j)continue
     for(let b=0;b<9;b++)cable(x,2.271-b*.149,z,x,2.271-b*.149,z-3.114,.47,.011,m.wood,0x83674b)
     for(let b=1;b<20;b++){
        const t=b/20,y=2.281-1.884*t*(1-t)
        shaft(m.wood,x,y,z-3.114*t,x,y-1.223,z-3.114*t,.012,0xae8754)
     }
   }
 }else{
   for(let s of [-1,1]){
     for(let i=0;i<26;i++){
       const x=s*(i*.474+2.634)
       box(m.wood,x,.678,-30.904,.134,r(1.16,1.612),.154,0,.021,r(-.091,.088),wood())
       if(i%4===0)grassPatch(x,-30.214,2.16,1.288,.644,33,'reeds')
     }
     for(let j=0;j<2;j++)box(m.wood,s*8.56,.421+.581*j,-30.821,12.228,.124,.131)
     for(let j=0;j<6;j++)tree(s*17.241,10.4-j*6.244,r(5.71,9.94),true,'poplar')
     for(let j=0;j<3;j++)prop(k,'bales20',s*(3.613+j*.596),-5.12,s*1.481,.76)
   }
   timberGate(k,0,-31.115,2.36,'收 發')
   prop(k,'grocery20',-4.38,5.431)
 }
}

function steelBridge(k){
 const {m,box,tube,shaft,sign,tree,ball,put,pick}=k
 const dark=0x48443f,grey=0x605d59
 const profile=(x,z,y,X,Z,Y,w,c)=>shaft(m.iron,x,y,z,X,Y,Z,w,c,true)
 box(m.wall,0,-.207,-46.373,8.196,.492,30.651,0,0,0,0x857d72)
 for(let i=0;i<82;i++)box(m.wood,0,.071,-31.441-i*.369,7.947,.141,.362,0,0,0,0x78695a)
 for(const s of [-1,1]){
   const x=s*3.381
   for(let a of [-1,1])box(m.iron,a*.782,.134,-46.472,.1,.049,30.216,0,0,0,grey)
   for(let j=0;j<=10;j++){
     const z=-31.771-2.883*j
     const y=4.722-.223*max(0,abs(j-5)-3)
     for(let t of [-1,1])box(m.iron,x+t*.098,y*.5,z,.031,y,.316,0,0,0,dark)
     box(m.iron,x,y*.5,z,.186,y,.044,0,0,0,grey)
     for(let b=0;b<9;b++){
       const Y=.234+b*.459
       box(m.iron,x,Y,z,.226,.064,.263)
       tube(m.iron,x,Y,z+s*.059,.023,.251,.023,0,0,H)
     }
     if(j){
       const prev=4.722-.223*max(0,abs(j-6)-3)
       profile(x,z,y,x,z+2.883,prev,.248,dark)
       profile(x,z,j%2?.17:y,x,z+2.883,j%2?prev:.17,.162,grey)
       profile(x,z,y-.31,x,z+2.883,prev-.31,.087,dark)
       profile(x,z,y-.068,-x,z+2.883,prev-.068,.106,dark)
       for(let b=0;b<12;b++){
         const f=b/12,Z=z+2.883*f
         box(m.iron,x+.451*s,.628,Z,.04,.986,.038,0,0,0,grey)
         box(m.iron,x,y*(1-f)+prev*f-.155,Z,.108,.309,.05,.521*(b%2?1:-1),0,0,dark)
       }
     }
     if(s===1)box(m.iron,0,y,z,6.942,.191,.272,0,0,0,dark)
     profile(x,z,y-1.22,x-1.32*s,z,y,.113,dark)
     if(j%5===0){
        tube(m.wall,x,-1.213,z,.644,2.517,.787)
        tube(m.wall,x,-.38,z,.822,.338,.864)
        if(j===0){
           const X=x+.827*s
           tube(m.iron,X,1.896,z,.078,3.831,.142)
           for(let t=0;t<4;t++)tube(m.iron,X,3.141+.134*t,z,.092+t*.028,.132,.106+t*.024)
           put(ball,m.glow,X,3.934,z,.2,.326,.2,0,0,0,0xecc781)
           tube(m.iron,X,4.24,z,.081,.182,.291)
        }
     }
   }
   box(m.iron,x+.451*s,1.142,-46.142,.077,.085,28.96,0,0,0,grey)
   box(m.iron,x,.127,-46.132,.385,.342,29.067,0,0,0,0x3f3933)
   for(let j=0;j<18;j++){
     const X=s*(4.932+1.876*j)
     box(m.wall,X,-.37,-34.012,1.874,2.542,1.243,0,0,0,pick(gray))
     box(m.wall,X,.974,-34.012,1.863,.134,1.384,0,0,0,pick(gray))
   }
   skiff22(k,s*12.75,-40.213,s*.543)
 }
 sign('金湯橋',0,4.197,-31.502,2.167,.632,0,'#242323','#ddca9b')
}
export function jinmen22(k,label){
 const {m,box,shaft,tube,tree,props,sign,solid,wood,cable,r,pick,ball,put}=k
 if(label==='mill'){
   for(const side of [-1,1]){
     for(let i=0;i<3;i++){
        const x=(7.073+i*9.621)*side,z=-34.77-r(1.35,3.2)
        const h=r(10.361,23.651)
        tube(m.brick,x,h*.5,z,1.016,h,1.729,0,0,0,pick(clay))
        for(let j=0;j<6;j++)tube(m.iron,x,h*(.132+.166*j),z,1.692-.106*j,.224,1.707-.106*j)
        tube(m.wall,x,h-.266,z,1.139,.594,1.174)
        for(let b=0;b<2;b++)shaft(m.iron,x-.22+b*.44,.62,z+1.845,x-.22+b*.44,h,z+1.213,.031)
        for(let j=0;j<h/.386;j++)box(m.iron,x,j*.386,z+1.875-j*.386/h*.664,.464,.038,.073)
        box(m.brick,x,2.946,z,9.604,6.197,5.111,0,0,0,pick(clay))
        for(let b=0;b<5;b++){
          const X=x+(b-2)*1.657
          box(m.iron,X,3.743,z+2.573,1.312,3.057,.106,0,0,0,0x393737)
          for(let u=0;u<6;u++)box(m.iron,X,2.431+u*.532,z+2.681,1.358,.041,.067)
          for(let u=0;u<2;u++)box(m.iron,X-.216+u*.434,3.75,z+2.666,.041,3.087,.05)
        }
     }
     for(let j=0;j<3;j++){
       const x=side*4.04,z=-19.58-j*.714
       for(let y=0;y<3-j;y++){
         const Y=y*.675+.344,X=x+y*.189
         tube(m.iron,X,Y,z,.346,3.366,.351,0,0,H,0x585450)
         for(let b of [-1,1])tube(m.dark,X+b*1.694,Y,z,.299,.019,.298,0,0,H,0x231f1c)
       }
     }
     solid(4.22*side,-20.276,3.62,2.102,1.507,0,'steel')
     prop(k,'tool20',-4.557*side,6.982,H)
   }
   sign('紡 紗 車 間',-7.163,5.779,-33.1,4.253,.895)
   crossing22(k,-31.44,1)
 }else if(label==='bridge'){
   steelBridge(k)
   for(const s of [-1,1]){
     for(let j=0;j<5;j++)tree(s*16.951,10.579-j*8.947,r(6.821,10.458),true,'dry')
     for(let j=0;j<3;j++)prop(k,'bales20',s*(3.76+j*.734),-4.912,H,.83)
   }
   wirePost(k,-4.376,5.509,'北岸接應')
 }else{
   wall(k,-36.876,5.119,[[-38.7,-5.137],[5.137,39.073]],true)
   timberGate(k,0,-35.657,5.324,'北 平',true)
   for(const s of [-1,1]){
     for(let j=0;j<5;j++){
       const z=9.5-j*8.821
       tree(s*16.831,z,r(6.4,11.121),true,'dry')
       if(!j)continue
       for(let i=0;i<3;i++){
         const x=4.348*s+.423*i
         prop(k,i===0?'books20':i===1?'case20':'chest',x,z+i*.791-1.572,s*H,.82)
       }
     }
     for(const z of [7.316,-12.404,-28.97]){
       const X=s*5.171
       tube(m.wood,X,1.61,z,.071,3.258,.084)
       solid(X,z,.183,.189,3.253,0,'timber')
       box(m.wood,X,3.226,z,1.314,.127,.12)
       for(let a of [-1,1]){
         const x=X+a*.443
         tube(m.iron,x,3.096,z,.02,.224,.021)
         put(ball,m.bunting,x,2.762,z,.246,.324,.226,0,0,0,0xc44625)
         for(let i of [2.454,3.073])tube(m.iron,x,i,z,.11,.061,.11,0,0,0,0xbb9941)
         tube(m.wood,x,2.327,z,.044,.211,.038,0,0,0,0xab321e)
       }
     }
   }
   prop(k,'counter22',4,9)
   prop(k,'chair',5.516,9,-H)
   sign('文書點交',4,1.413,8.801,1.478,.434)
   box(m.wood,4,.926,8.757,.079,1.823,.079)
 }
}

// A few asymmetric, walkable street pockets. Do not let carriage shafts,
// furniture, telegraph poles or shop thresholds compete for the same space.
const stock22={
 white22:[
  ['market',4.52,-3.992,-.294],['water',-6.226,-9.557,.14],['rescue',-5.152,8.714,.063],
  ['haul',3.892,-18.776,.523],['slats',4.881,-15.631,-.071],['postbox',-3.001,-4.16,-.3],
  ['water',-5.857,2.615,.12],['slats',-5.032,-21.723,.18],['haul',-4.33,-25.42,-.127]
 ],
 wall22:[
  ['haul',4.379,.054,.3],['slats',3.434,-5.742,.125],['slats',-3.8,-6.272,-.38],
  ['postbox',-5.426,4.124,-1.17],['rescue',-4.17,10.073,.355],
  ['counter',-5.653,-9.612,.18],['slats',4.396,-20.075,-.394],['water',-4.141,-11.123]
 ],
 clinic22:[
  ['rescue',4.768,-4.381,-.499],['rescue',-4.312,8.395,.109],['water',4.115,2.524,.152],
  ['slats',-4.731,-4.329,.173],['slats',-4.363,-9.853,-.237],['postbox',2.663,5.688,-.23],
  ['counter',-4.084,3.967,-.073],['water',5.322,-10.914,.18]
 ],
 yard22:[
  ['haul',-4.254,-10.186,.17],['haul',-4.213,10.633,-.35],['postbox',-5.765,2.838,.517],
  ['slats',4.897,-.136,.071],['slats',-4.143,-2.741,-.218],['rescue',4.352,-13.847,-.417],
  ['water',-3.275,2.777],['slats',4.22,-21.667,.342],['postbox',2.924,6.055,-.413]
 ],
 railway22:[
  ['railcart',12.145,11.829,H],['railcart',-13.214,11.829,H],['counter',-4.588,-4.834,.387],
  ['haul',4.372,-3.814,-.145],['slats',-4.182,-8.091,.202],['postbox',5.658,6.243,-.391],
  ['water',-4.198,3.598],['haul',4.929,-18.63,-.528],['slats',-3.824,-21.318,-.14]
 ],
 coast22:[
  ['slats',-4.225,-11.412,.449],['slats',3.235,-6.641,-.136],['water',-3.9,4.6,.01],
  ['haul',-5.273,8.94,-.117],['postbox',3.467,.284,.129],['rescue',4.084,-15.692,.316],
  ['slats',-5.376,-5.363,.28],['haul',4.086,-21.553,-.193],['counter',-5.195,-27.723,.513]
 ],
 west22:[
  ['railcart',10.274,-30.623,H],['haul',4.378,-3.61,.399],['postbox',-5.722,-1.269,.28],
  ['counter',-3.843,3.331,-.115],['water',-4.255,9.696],['haul',-4.58,-9.816,-.07],
  ['slats',4.305,-14.123,-.329],['slats',-4.369,-25.523,.273],['counter',3.595,3.617,.53]
 ],
 hai22:[
  ['market',4.038,.128,-.507],['postbox',-5.777,4.324,.2],['water',4.166,3.315,-.143],
  ['haul',-4.326,-10.644,-.224],['slats',-4.328,-13.376,.526],['counter',4.482,-14.358,-.18],
  ['rescue',-4.259,-23.253,.218],['haul',4.714,-19.73,-.493],['slats',-3.883,-27.444,-.17]
 ],
 handover22:[
  ['market',-4.659,-3.912,.077],['counter',4.163,3.662,-.192],['postbox',-3.746,5.742,-.418],
  ['haul',4.529,-7.2,.22],['slats',-4.336,-10.054,.091],['counter',-4.008,-15.617,-.219],
  ['water',-4.017,2.463,.245],['postbox',4.219,-16.232,.4],['market',4.551,-21.074,.416],
  ['slats',-4.173,-20.818,.388],['water',4.32,-24.422,-.21]
 ]
}
export function cartway22(k){
 const site=k.root.userData.site19
 for(const [label,x,z,a=0] of stock22[k.id]||[]){
   const name=label+'22',q=prop19(name)
   const w=(q.w*abs(cos(a))+q.d*abs(sin(a)))*.5
   const d=(q.w*abs(sin(a))+q.d*abs(cos(a)))*.5
   let placed=false
   for(const dz of [0,.503,-.503,1.041,-1.041,1.63,-1.63]){
     if(placed)break
     for(const dx of [0,.362,-.362,.637,-.637]){
       const X=x+dx,Z=z+dz
       if([[-3,7],[3,7],[-7,5]].some(([x,z])=>abs(X-x)<w+.875&&abs(Z-z)<d+.875))continue
       if(site&&(site.area.solids.some(b=>!b.disabled&&b.min.y<q.h+.19&&b.max.y>.151&&X+w+.145>b.min.x&&X-w-.145<b.max.x&&Z+d+.146>b.min.z&&Z-d-.146<b.max.z)||
        site.plots.some(p=>abs(X-p.x)<p.hx+w+1.482&&abs(Z-p.z)<p.hz+d+1.482)))continue
       if(Math.min(...[-16,-8,0,8,16].map(xx=>abs(xx-X)))-w<1.014||abs(X-4)<w+1.48&&abs(Z-9)<d+1.33)continue
       prop(k,name,X,Z,a)
       placed=true;break
     }
   }
 }
}
