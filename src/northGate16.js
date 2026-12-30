import {footprint19,link19} from './plots19.js'
import * as T from '../vendor/three.module.js'
import {installTools17} from './taier17Props.js'
const {sin,cos,abs,min,max,hypot}=Math,P=Math.PI,H=P/2
const rooftones=[0x57514b,0x48433e,0x4a4541,0x655e51,0x49443d]
const stone=[0x887c6c,0x948775,0xaea189,0x968567,0x85775d,0x6c645a]
const render=[0xcfb791,0xe1ca9c,0xc7b08e,0xd5c6af,0xc2ad91]

// The northern gate is a usable visual bearing from deep inside the
// lanes. Its arch is empty from front to back. Individual voussoirs over
// the firing slit and irregularly missing wall courses cast real shadows.
export function northGate(k){
  const {m,box,tube,put,solid,shaft,cable,chip,ball,shadow,grassPatch,tree,trunk,sack,r,pick,wood,sign,fire}=k
  gate(k)
  installTools17(k)
  for(const s of [-1,1]){
    const x=s*13.92
    for(let j=0;j<5;j++)shop(k,24.83*s,9.02-j*8.21,7.96,7.87,j%2?1:2,-s*H,
      (s<0?['義成號','興隆油行','普安堂','恆豐酒坊','德順茶莊']:['和記當鋪','會友客棧','新泰布莊','永和南貨','同慶號'])[j],j===2)
    // The distant row used to cut through the backs of the open shops.
    for(let j=0;j<7;j++)shop(k,34.36*s,12.42-j*7.19,7.11,7.71,j%2?2:1,-s*H,'',false,false)
    for(let j=0;j<4;j++)shop(k,s*(4.419+j*8.181),35.36+r(-.82,1.33),7.99,7.34,(j+(s===1?1:0))%3?1:2,P,'',false,true)
    shop(k,x,13.782,7.772,4.48,2,P,s<0?'廣濟棧':'運河茶樓',false)
    sack(s*12.13,-24.48,4,3)
    sack(s*4.17,-22.43,3,s<0?3:4)
    sack(s*11.81,4.62,3,s<0?3:4)
    sack(s*2.682,-5.176,2,3)
    trunk(s*11.76,-27.12,2)
    trunk(s*3.782,-14.53,s<0?2:1)
    for(let i=0;i<13;i++)grassPatch(s*r(3.1,17.24),r(-31.6,12.34),r(1.1,2.29),.638,r(.16,.48),7)
  }
  shop(k,-12.02,-12.47,4.16,6.46,2,0,'濟民藥房',false)
  shop(k,12.1,-14.81,4.072,6.382,1,0,'',true)
  shop(k,4.13,-29.98,4.14,5.482,2,0,'順記綢莊',true)
  shop(k,-4.22,-29.49,4.08,5.64,1,0,'',true)
  ruin(k,12.12,-6.61,4.017,2.178,1)
  ruin(k,-4.14,-1.19,3.927,1.669,-1)
  ruin(k,-12.06,-18.48,3.832,1.361,1)
  ruin(k,3.911,2.22,3.51,1.452,-1)
  for(const [x,z] of [[-17.76,-.41],[18.41,8.47],[18.9,-17.39],[4.16,-19.937],[-12.389,8.775]]){
    tree(x,z,r(6.8,9.93),true,x<0?'broken':'poplar')
    solid(x,z,.365,.43,3.67,0,'timber')
    grassPatch(x,z,2.26,1.881,.512,31)
  }
  // A timber windlass over a dry masonry well. The opposite edge of
  // the crossroads holds a handcart dismantled for cover.
  const X=-3.864,Z=4.029
  for(let j=0;j<12;j++){
    const a=j*P/6
    for(let i=0;i<4;i++){
      const b=a+(i%2)*.241
      box(m.wall,X+.731*sin(b),.091+i*.179,Z+.731*cos(b),.373,.172,.233,0,b,0,pick(stone))
    }
    box(m.wall,X+.736*sin(a),.777,Z+.736*cos(a),.392,.159,.365,0,a,0,0xc1af91)
  }
  solid(X,Z,1.773,1.736,.841)
  tube(m.dark,X,.286,Z,.669,.38,.669,0,0,0,0x140f0d)
  for(const s of [-1,1]){
    box(m.wood,X+s*1.091,1.169,Z,.143,2.36,.17,0,0,0,wood())
    box(m.wood,X,2.576,Z+s*.568,2.762,.14,1.371,s*.37,0,0,0x664220)
    for(let i=0;i<12;i++){
      const x=X-1.318+i*.236
      shaft(m.dark,x,2.887,Z,x,2.439,Z+1.216*s,.117,pick(rooftones))
    }
    solid(X+s*1.091,Z,.138,.159,2.34)
  }
  tube(m.wood,X,1.557,Z,.102,2.781,.102,0,0,H,0x48301a)
  for(let i=-5;i<=5;i++)put(k.wheel,m.jute,X+i*.027,1.557,Z,.137,.137,.137,0,H,0,0xb28950)
  shaft(m.jute,X,1.557,Z+.113,X,.494,Z+.113,.023,0x9e8053)
  shaft(m.wood,X+1.30,1.557,Z,X+1.30,1.272,Z-.311,.033,0x623616)
  tube(m.wood,X+1.414,1.272,Z-.311,.049,.296,.049,0,0,H)
  shadow(X,Z,4.76,4.497)
  cart(k,11.77,1.311)
  cart(k,-4.19,-10.381)
  // Shop awnings, hemp lines and the torn suspended commercial sign.
  for(const [x,y,z] of [[-19.35,5.418,-3.774],[18.79,5.734,-9.017],[-5.718,4.45,-26.16],[-4.047,4.57,-1.413]]){
    tube(m.wood,x,y*.5,z,.104,y+.429,.104,0,0,0,0x6c4b2c)
    box(m.wood,x,y-.521,z,.132,.113,.872,0,0,0,0x524230)
    for(let j=-1;j<=1;j++)tube(m.wall,x,y-.412,z+.346*j,.044,.14,.044,0,0,0,0xa89572)
    solid(x,z,.192,.196,y,0,'timber')
  }
  cable(-19.35,5.418,-3.774,18.79,5.193,-9.017,1.051)
  cable(-19.35,5.379,-3.78,18.76,5.734,-9.146,1.431)
  link19(k.root,-12.6,5.762,-9.139,'wire',()=>cable(-12.6,5.762,-9.139,-5.718,4.45,-26.16,1.15))
  for(const i of [-2,-1,0,1,2]){
    const x=-11.3+i*.367,z=-4.889-i*.048
    const h=.581+(i%2?.376:0)
    box(m.bunting,x,4.72-h*.5,z,.36,h,.02,.08,.131,-.078,i%2?0x713524:0xaf9160)
  }
  for(const [x,z] of [[-11,-7.89],[10.694,-5.56],[3.89,-9.44],[11.53,6.55],[-11.289,5.48]]){
    for(let i=0;i<5;i++){
      const xx=x+r(-.58,.58),zz=z+r(-.37,.37),w=r(.123,.241)
      const c=pick([0x59402a,0x644529,0x795237])
      put(ball,m.dark,xx,w*.92,zz,w,1.074*w,w,0,0,0,c)
      tube(m.dark,xx,w*1.954,zz,.678*w,.32*w,.729*w,0,0,0,c)
      tube(m.dark,xx,w*2.113,zz,.545*w,.039*w,.545*w,0,0,0,0x1c120a)
    }
    shadow(x,z,2.78,1.859)
  }
  for(let i=0;i<37;i++){
    const x=-49.71+i*2.78
    box(m.wall,x,-.921,29.992,2.79,2.037,3.413,0,0,0,0x827564)
    box(m.wood,x,-.126,30.136,2.676,.197,1.166,0,0,0,wood())
  }
  // Small cargo barges moored at the far side of the towpath.
  for(const x of [-21,-5,9,22]){
    const z=24+r(-1,1)
    box(m.wood,x,-1.11,z,11.6,1.043,2.52,0,0,0,wood())
    box(m.jute,x+.933,.152,z,5.615,1.446,2.45,0,0,0,0x928877)
    for(let i=0;i<7;i++){
      const X=x-1.73+i*.878
      box(m.wood,X,.145,z,.101,1.517,2.53,0,0,0,0x523b29)
      for(let s of [-1,1])box(m.wood,X,.949,z+.639*s,.173,.113,1.462,.211*s,0,0,0x583e27)
    }
    for(let s of [-1,1]){
      box(m.wood,x+.933,.106,z+s*1.277,5.554,.13,.051,0,0,0,0x412d23)
      box(m.wood,x+.933,.974,z+.631*s,5.601,.114,1.414,.24*s,0,0,0x382c26)
      box(m.wood,x+5.709*s,-.7,z,.793,.571,2.45,0,0,.29*s,0x58412a)
    }
    for(const s of [-1,1]){
      tube(m.wood,x+4.2*s,.894,z,.065,3.219,.065)
      cable(x+4.2*s,2.05,z,x+5.663*s,-.6,z,.295,.035)
    }
  }
  // At road level the collapsed bricks, blasted joists and ash meet the
  // exact edge of the surviving masonry. Avoid a detached sheet of flame.
  for(const [X,Z] of [[11.2,-10.98],[-3.711,-26.458],[-17.883,1.43],[4.115,2.49],[-10.32,-7.19]]){
    for(let i=0;i<85;i++){
      const a=r(0,2*P),R=r(.087,2.27),x=X+cos(a)*R,z=Z+sin(a)*R
      const y=.145*(1-R/2.3)
      box(i%3?m.brick:m.wall,x,.032+r(.012,y),z,r(.08,.313),r(.034,.144),r(.052,.263),r(-.27,.28),a,r(-.523,.473),pick(stone))
    }
    for(let i=0;i<6;i++)box(m.wood,X+r(-1.27,1.36),r(.144,.283),Z+r(-1.28,1.28),r(.83,2.394),.13,.083,.21,r(0,P),.1,0x302419)
    shadow(X,Z,6.341,5.634,.041)
  }
  for(let j=0;j<8;j++)box(m.wood,12.1+(j%2?-.87:.976),1.238,-11.249,.163,2.673,.14,.278,0,.32*j,0x291b13)
  for(const s of [-1,1]){
    for(let j=0;j<11;j++)tree(s*r(1.3,22.13),r(-59,-52),r(7.85,13.48),false,'poplar')
    tree(s*9.75,30.63,8.241,true,'willow')
  }
  battleStreet(k)
  fire(11.441,.77,-11.114,1.374);fire(-3.71,.265,-26.33,1.121);fire(-17.99,.176,1.541,.784)
}
function gate(k){
  const {m,box,tube,solid,shaft,put,sign,r,pick,fire}=k
  const S=3.23,Y=2.764,z=-35.71,d=3.43,Z=z+d*.5
  for(const side of [-1,1]){
    const x=side*31.615
    box(m.brick,x,3.042,z,56.77,6.089,d,0,0,0,0x938b76)
    box(m.wall,x,.431,z,56.771,.893,d+.157,0,0,0,0x857467)
    for(const y of [1.053,5.732,6.089])box(m.wall,x,y,z,56.771,.172,d+.229,0,0,0,0x716255)
    for(let i=0;i<38;i++){
      const x=side*(4.093+i*1.46)
      if(side===1&&i>6&&i<11)continue
      box(m.brick,x,6.731,z+.91,.993,1.263,.94,0,0,0,0x837a6b)
      box(m.wall,x,7.401,z+.91,1.047,.131,1.051,0,0,0,pick(stone))
    }
    solid(x,z,56.76,3.56,6.082)
    for(let j=0;j<16;j++){
      const b=(j+.5)*H/16,half=S/16
      const X=half*(1+2*j),rise=sqrtPositive(S*S-(X-half)**2)
      box(m.brick,X*side,Y+(rise+4.031)*.5,z,half*2.03,4.031-rise,d,0,0,0,0x9d8a6d)
      box(m.wall,side*(S+.292)*sin(b),Y+(S+.299)*cos(b),z+.127,.372,.648,d+.228,0,0,-side*b,pick(stone))
    }
    box(m.wall,side*(S+.293),Y/2,z,.6,Y,d+.41,0,0,0,0x997f60)
    for(let j=0;j<7;j++)box(m.wall,side*(S+.293),.218+j*.397,z,.619,.387,d+.491,0,0,0,pick(stone))
    // One half of the timber doors hangs back into the passage.
    box(m.wood,side*2.873,2.043,z,.31,4.11,3.427,0,.111*side,0,0x592816)
    for(let i=0;i<4;i++)box(m.iron,side*2.72,.654+i*.961,z,.102,.119,3.412,0,0,0,0x241812)
    const X=18.761*side
    tower(k,X,z,side===1)
    if(side===1){
      for(let j=0;j<48;j++)box(m.brick,r(13,18),r(6.1,6.58),r(Z-.36,Z),.372,.17,.446,r(-.4,.4),r(-1,1),r(-.2,.2),0x764e38)
      fire(15.47,6.19,Z+.01,2.28)
    }
  }
  solid(0,z,6.3,d,6.834,5.61)
  box(m.wall,0,6.918,z,14.279,.404,5.68,0,0,0,0x918273)
  box(m.wall,0,7.232,z,12.384,.43,5.039,0,0,0,0x796e60)
  sign('中正門',0,6.418,Z+.476,2.274,.611,0,'#4a3a26','#e2cf9f')
  // Recessed gallery, raised second roof, upturned eave and ceramic ridge.
  for(const [h,w,D,span] of [[7.45,10.666,4.644,2.286],[10.84,7.271,3.71,1.88]]){
    box(m.dark,0,h+span*.497,z,w-.52,span,D-.671,0,0,0,0x2a231e)
    for(const s of [-1,1]){
      for(let j=-4;j<=4;j++){
        const x=j*w*.12
        tube(m.dark,x,h+span*.47,z+s*D*.47,.119,span*1.071,.119,0,0,0,0x78281c)
        for(let f=0;f<4;f++)box(m.wood,x,h+span-.49+f*.147,z+s*(D*.48+.076*f),.337+.13*f,.136,.361,0,0,0,0x693e29)
        for(let i=0;i<3;i++)box(m.wood,x+.097*i,h+span*.51,z+s*(D*.48-.177),.035,span*.683,.046,0,0,0,0x61402f)
      }
      box(m.wood,0,h+span-.137,z+s*D*.49,w+.462,.263,.3,0,0,0,0x82311e)
      box(m.brick,0,h+.231,z+s*D*.39,w,.454,.872,0,0,0,0x655946)
    }
    eaves(k,0,h+span,z,w+2.273,D+2.17,1.816)
    for(const s of [-1,1]){
      tube(m.dark,s*w*.5,h+span+2.02,z,.061,.757,.061,0,0,0,0x49382b)
      put(k.ball,m.dark,s*w*.5,h+span+2.371,z,.156,.234,.136,0,0,0,0x625442)
    }
  }
  for(const s of [-1,1]){
    box(m.brick,16.888*s,2.921,-48,28,5.832,5.18,0,0,0,0xb39675)
    box(m.wall,2.939*s,1.813,-45.192,.657,3.631,.486,0,0,0,0x564e41)
    for(let i=0;i<16;i++)box(m.brick,s*2.22,.115+i*.131,-44.335,.981,.156,.497,0,0,-i*.038,0x5e503b)
  }
  for(let j=0;j<31;j++)box(m.rubble,r(-2.31,2.31),r(.036,.493),r(-40.32,-37.74),r(.231,.87),.286,r(.117,.41),.157,r(-P,P),.118,0x7a5739)
  for(const x of [-28,-16,8,26])tower(k,x,-54,false)
  fire(-4.814,8.622,-37.526,2.29)
}
function sqrtPositive(x){return Math.sqrt(Math.max(0,x))}
function tower(k,x,z,damaged){
  const {m,box,put,pick,fire,solid,wood,r}=k
  box(m.brick,x,4.03,z,5.439,8.077,5.521,0,0,0,0x827363)
  box(m.wall,x,7.14,z,5.614,.192,5.784,0,0,0,0xa49986)
  for(let i=-1;i<2;i++){
    box(m.dark,x+i*1.699,6.07,z+2.778,.389,1.036,.061,0,0,0,0x241d16)
    box(m.wall,x+i*1.699,5.57,z+2.863,.541,.179,.317)
  }
  for(let i=0;i<5;i++){
    box(m.brick,x+(i-2)*1.124,8.315,z+1.963,.743,.832,.946,0,0,0,0x95897b)
  }
  if(!damaged)eaves(k,x,8.413,z,6.465,5.92,1.575)
  else{
    for(let i=-1;i<2;i++)box(m.wood,x+i*1.853,8.442,z-.737,.166,r(1,2.861),.212,0,0,.213,0x2a241d)
    fire(x,8.157,z,1.923)
  }
  solid(x,z,5.47,5.522,8.24)
}
function eaves(k,x,y,z,w,d,rise){
  const {m,box,shaft,put,root}=k
  const pos=[],idx=[]
  const N=Math.ceil(w/.234),M=6
  for(let s of [-1,1]){
    for(let i=0;i<=N;i++){
      const u=i/N,X=x+w*(u-.5)
      let px,py,pz
      for(let j=0;j<=M;j++){
        const v=j/M,lift=(2*u-1)**6
        const Z=z+v*s*d*.511,Y=y+rise*(1-v)**1.666+.467*lift*v+.25*v**8
        const next=pos.length/3
        pos.push(X,Y,Z)
        if(i&&j){
          const a=next-M-2,b=next-M-1,c=next-1
          if(s>0)idx.push(a,c,b,b,c,next)
          else idx.push(a,b,c,b,next,c)
        }
        if(j)shaft(m.dark,px,py,pz,X,Y,Z,.048,0x645d51)
        if(j===M)box(m.wood,X,Y-.109,Z,.197,.281,.21,0,0,0,0x6a4935)
        px=X;py=Y;pz=Z
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  const face=new T.MeshStandardMaterial({color:0x423e37,roughness:.88,side:T.DoubleSide})
  const mesh=new T.Mesh(geo,face)
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
  box(m.dark,x,y+rise,z,w*.873,.194,.349,0,0,0,0x655748)
  for(let s of [-1,1])box(m.dark,x+s*w*.451,y+rise+.076,z,w*.111,.186,.336,0,0,s*.229,0x685b4c)
}
function shop(k,x,z,w,d,stories,angle,name,damaged,detail=true){
  return footprint19(k.root,{x,z,w,d,h:stories*2.974,stories,angle,style:'shop',name,damaged,skip:!detail},()=>{
  const {m,box,solid,pick,sign,shaft,wood,r,shadow}=k
  const h=stories*2.974,S=sin(angle),C=cos(angle),D=d*.5
  const cube=(mat,a,y,b,W,Y,L,col)=>box(mat,x+a*C+b*S,y,z-a*S+b*C,W,Y,L,0,angle,0,col)
  const rail=(a,y,b,A,Y,B,W,shade)=>shaft(m.wood,x+a*C+b*S,y,z-a*S+b*C,x+A*C+B*S,Y,z-A*S+B*C,W,shade,true)
  const colour=pick(render),woodTint=wood(),t=pick(rooftones)
  cube(m.brick,0,h/2,0,w,h,d,0x866d53)
  cube(m.plaster,0,h*.537,.09,w-.14,h*.901,d-.078,colour)
  for(const side of [-1,1]){
    cube(m.brick,side*(w/2-.076),h/2,0,.227,h+.333,d+.089,0x95846c)
    for(let i=0;i<5;i++){
      const offset=D*(1-.194*i)
      cube(m.brick,side*(w/2-.076),h+.193+i*.241,0,.306,.31,offset*2,0x88755d)
      cube(m.dark,side*(w/2-.076),h+.377+i*.241,0,.326,.115,offset*2+.081,t)
    }
  }
  const X=Math.abs(C)*w+Math.abs(S)*d,Z=Math.abs(S)*w+Math.abs(C)*d
  if(detail){
    solid(x,z,X,Z,h+.34)
    shadow(x,z,X*1.531,Z*1.344)
  }
  for(const s of [-1,1]){
    if(abs(C)>.51)box(m.dark,x,h+.56,z+s*C*D*.53,w+.302,.181,D+.892,s*C*.32,0,0,t)
    else box(m.dark,x+s*S*D*.53,h+.56,z,D+.891,.181,w+.302,0,0,-s*S*.32,t)
    if(detail&&s>0)for(let j=0;j<w/.29;j++){
      const a=j*.29-w*.5
      if(damaged&&j%4===2)continue
      shaft(m.dark,x+a*C,h+1.3,z-a*S,x+a*C+S*(D+.394),h-.04,z-a*S+C*(D+.394),.072,t)
    }
  }
  cube(m.dark,0,h+1.297,0,w+.327,.175,.216,t)
  const n=Math.max(2,Math.floor(w/1.88))
  for(let level=0;level<stories;level++){
    for(let i=0;i<n;i++){
      const X=((i+.5)/n-.5)*w,Y=level*2.974+1.37,W=w/n-.23
      const tall=!level,split=damaged&&i%2===1
      cube(m.dark,X,Y,D+.082,W,1.33+.926*tall,.099,split?0x180e08:0x29231c)
      if(!detail)continue
      if(split){
        rail(X-W*.53,Y-.37,D+.229,X+W*.242,Y+.43,D+.217,.099,0x2a1a0f)
        rail(X-W*.52,Y-.35,D+.26,X+W*.412,Y-.66,D+.21,.08,0x412718)
      }else{
        for(let j=-3;j<=3;j++)cube(m.wood,X+j*W*.157,Y,D+.148,tall?W*.149:.044,tall?2.25:1.361,.094,woodTint)
        for(let j of [-1,1])cube(m.wood,X,Y+j*.411,D+.21,W,.092,.096,0x553520)
      }
      for(let j of [-1,1])cube(m.brick,X+j*W*.54,Y,D+.163,.157,2.694,.224,0x968568)
      cube(m.wall,X,Y-1.166,D+.226,W,.241,.389,0x8b7456)
    }
  }
  if(detail){
    // Deep lintel and bracket shadows, whitewashed skirts and ridge
    // seams. Wandering sunlight should show bevel breaks on the windward
    // wall even where the paper screens have been blown out.
    for(let level=0;level<stories;level++){
      const y=2.887+level*2.974
      cube(m.wood,0,y,D+.174,w,.192,.294,0x693f26)
      cube(m.wood,0,y+.119,D+.177,w+.182,.107,.471,0x88633d)
      if(level>0){
        cube(m.plaster,0,y-2.176,D+.095,w-.367,.631,.136,colour)
        cube(m.wood,0,y-1.97,D+.159,w-.028,.129,.299,0x89522c)
        cube(m.plaster,0,y-.511,D+.096,w-.214,.441,.15,colour)
      }
      for(let i=0;i<=n;i++){
        const a=(i/n-.5)*(w-.24)
        cube(m.wood,a,y-.181,D+.343,.224,.177,.437,0x795035)
        cube(m.wood,a,y-.036,D+.348,.372,.141,.491,0x8a643e)
        cube(m.wood,a,y+.157,D+.388,.512,.162,.607,0x574638)
        rail(a,y-.626,D+.279,a,y-.077,D+.642,.091,0x644029)
      }
    }
    for(const s of [-1,1]){
      const a=s*(w*.5-.068)
      cube(m.wall,a,.347,0,.198,.691,d+.222,0x918572)
      cube(m.wall,a,.756,0,.239,.131,d+.247,0xa79573)
      cube(m.wood,a,h-.08,0,.253,.151,d+.432,0x715135)
      for(let j=0;j<5;j++)cube(m.wall,a,.347+j*.164,s*(D-1.05),.219,.147,.799,stone[j])
    }
    if(damaged){
      rail(-w*.464,.021,D+.654,-w*.22,2.715,D+.292,.131,0x65432c)
      rail(-w*.331,.141,D+.489,-w*.459,2.52,D+.314,.097,0x593428)
    }
  }
  if(name){
    const W=Math.min(w*.873,3.313)
    cube(m.dark,0,2.711,D+.259,W+.18,.766,.18,0x291c13)
    sign(name,x+(D+.359)*S,2.719,z+(D+.359)*C,W,.621,angle,'#31281d','#edc17a')
    if(w>6){
      const xA=w*.33
      rail(xA,2.671,D+.23,xA,2.671,D+1.13,.106,0x46301a)
      sign(name,x+xA*C+(D+.745)*S,1.782,z-xA*S+(D+.745)*C,.438,1.767,angle,'#682214','#f4d9a5',true)
    }
  }
  })
}
function ruin(k,x,z,w,h,side){
  const {m,box,put,chip,solid,pick,r,shadow,wood,shaft}=k
  const n=Math.round(w/.306),L=Math.ceil(h/.146)
  for(let i=0;i<n;i++){
    const X=x+(i-(n-1)*.5)*.307
    const layers=Math.max(1,Math.floor(L*(.91-.73*Math.exp(-((i-n*.62)**2)/7))+r(-1.61,1.872)))
    for(let j=0;j<layers;j++)box(m.brick,X+(j%2?-.077:.071),.073+.146*j,z,.292,.135,.383,0,0,0,pick(stone))
    for(let j=0;j<4;j++){
      const d=r(.041,.219)
      put(chip,m.rubble,X+r(-.483,.49),d*.365,z+r(-1.157,1.167),d,.63*d,.932*d,r(0,P),r(0,P),r(0,P),pick(stone))
    }
    solid(X,z,.314,.384,.146*layers)
  }
  for(let j=0;j<7;j++)box(m.wood,x+r(-1.43,1.25),r(.042,.156),z+r(.24,1.41),r(.41,1.381),.087,.086,0,r(-P,P),.11,wood())
  shadow(x,z,w*1.372,2.49)
  const a=x+w*.42*side
  shaft(m.wood,a,0,z+.321,a-.6*side,h+.739,z,.176,0x312316,true)
  shaft(m.wood,a,h*.622,z,a-1.671*side,h*.973,z,.127,0x493117,true)
}
function cart(k,x,z){
  const {m,box,tube,put,wheel,shaft,shadow,solid,wood,r}=k
  for(let i=0;i<9;i++)box(m.wood,x+(i-4)*.184,.711,z,.172,.127,2.537,0,0,0,wood())
  for(const s of [-1,1]){
    const X=x+s*.966
    put(wheel,m.wood,X,.633,z,.622,.622,.622,0,H,0,0x594024)
    put(wheel,m.iron,X,.633,z,.652,.652,.652,0,H,0,0x5b4b42)
    for(let j=0;j<14;j++){
      const a=P*j/7
      shaft(m.wood,X,.633,z,X,.633+.622*sin(a),z+.622*cos(a),.027,0x765231,true)
    }
    tube(m.iron,X,.633,z,.086,.391,.086,0,0,H,0x72634d)
    box(m.wood,x+.821*s,.921,z,.117,.706,2.658,0,0,0,wood())
    box(m.wood,x+.626*s,.539,z+2.168,.074,.146,3.451,.076,0,0,wood())
  }
  solid(x,z,2.036,2.611,1.252,0,'wagon')
  shadow(x,z,3.894,4.667)
  for(let i=0;i<11;i++)box(m.wood,x+r(-.414,.414),.941,z+r(-1.03,1.122),.341,.257,.044,.14,r(-2,2),.314,0x876a44)
}

// Dust screens, shop shutters, broken trellis, hand-sewn rice bundles,
// belt boxes and boarded-up entryways survive beside the market well.
function battleStreet(k){
  const {m,solid,box,tube,put,sign,brick,silt,shaft,shadow,scatter,marks,blastWall,cable,pot,drape,lamp,r,pick,wood}=k
  for(const side of [-1,1]){
    const X=12*side
    blastWall(X,-20.74,3.8,1.996,0,false)
    for(const [x,z] of [[side*3.88,-25.622],[X,-17.7],[X,-10.31],[side*3.963,-4.04],[X,3.417],[side*5.556,9.236]]){
      scatter(x,z,r(1.66,3.39),r(1.356,3.72),51)
    }
    for(let j=0;j<5;j++){
      const x=19.494*side,z=9.02-j*8.21
      for(let i=-1;i<=1;i++){
        const Z=z+i*1.665
        box(m.wood,x,3.62,Z,2.97,.086,.091,0,0,side*.166,wood())
        tube(m.wood,x-side*1.158,1.676,Z,.051,3.519,.051,0,0,0,wood())
        solid(x-side*1.158,Z,.093,.093,3.383)
      }
      box(m.bunting,x,3.744,z,3.197,.064,3.958,0,0,side*.165,pick([0x5d573e,0x785445,0x8f8271]))
      drape(x-side*1.51,3.51,z,4.04,.428,-side*H,j%2?0x60422a:0x4d4633,true)
      if(j%2)lamp(x-side*1.263,2.973,z-1.55,.65)
      shadow(x,z,4.81,5.17)
      marks(side*20.52,1.38,z,4.93,2.34,-side*H,29)
    }
    const Y=side<0?-9.123:-11.39
    link19(k.root,X,1.89,Y,'paint',()=>marks(X,1.89,Y,3.57,2.87,0,37))
    const mount=X+side*1.502
    link19(k.root,mount,2.7,Y+.336,'lamp',()=>{
      shaft(m.wood,mount,3.47,Y,mount,3.47,Y+.756,.053,0x4d3124,true)
      shaft(m.wood,mount,3.012,Y,mount,3.47,Y+.564,.037,0x66402b,true)
      lamp(mount,2.64,Y+.574,.583)
    })
    for(let j=0;j<25;j++)box(m.grey,side*(3.79+.694*j),.28,-33.89,.684,.56,.311,0,0,0,brick())
    marks(side*7.9,3.18,-33.928,7.94,4.086,0,27)
    for(let i=0;i<3;i++)pot(side*(11.48+i*.51),6.18,.834)
  }
  const X=3.947,Z=4.962
  solid(X,Z,2.126,1.222,.924,0,'timber')
  box(m.wood,X,.732,Z,2.2,.134,1.197,0,0,0,0x735339)
  for(const x of [-.91,.91])for(const z of [-.433,.433])box(m.wood,X+x,.332,Z+z,.136,.704,.142)
  for(let j=0;j<4;j++)box(m.wood,X,.78+j*.08,Z-.393,2.136,.076,.143,0,0,0,wood())
  k.sack(X+.48,Z,1,2,false,.793)
  k.props.place('lantern',X-.687,.793,Z+.29,.715)
  for(let i=0;i<24;i++){
    tube(m.gold,X-.921+r()*.619,.809,Z+r(-.236,.129),.008,.073,.008,H,r(.1,.8))
  }
  sign('裝填臺',X,.581,Z+.681,.736,.261)
  k.song(X-.421,.897,Z+.112,-.329)
  k.song(-1.262,.09,8.974,.561)
  shadow(X,Z,3.31,2.13)
  for(let i=0;i<31;i++)put(k.chip,m.rubble,X+r(-1.93,1.758),.051,Z+r(.728,1.224),.076,.041,.142,0,i,i,silt())
  // Street drains are inset at walking height. Individual bars, drain
  // spouts and subsided edging blocks are not a second collision surface.
  for(let side of [-1,1]){
    for(let j=0;j<41;j++){
      const x=side*1.58,z=-30.47+1.046*j
      for(const f of [-1,1])box(m.wall,x+f*.147,.011,z,.084,.053,1.041,0,0,0,pick(stone))
      box(m.dark,x,.004,z,.219,.018,1.052,0,0,0,0x151515)
      if(j%4===2)for(let i=0;i<17;i++)box(m.iron,x,.033,z+(i-8)*.06,.226,.022,.029)
    }
  }
  link19(k.root,-12,3.71,-8.816,'wire',()=>{
    cable(-12,3.71,-8.816,-4.047,4.57,-1.413,1.16,.026)
    drape(-8.62,2.918,-5.923,1.466,.741,-.728,0x8c5747,true)
  })
  // Link the gatehouse timbers visually to the plaster shops beyond.
  // Tall wall columns support the awnings, interrupted by blown-out bays.
  for(const side of [-1,1]){
    const z=-33.718
    for(let i=0;i<10;i++){
      const x=side*(5.692+i*2.516)
      box(m.grey,x,2.917,z,.427,5.893,.591,0,0,0,i%3?0x837769:0x675d4b)
      box(m.wall,x,.398,z,.582,.84,.733,0,0,0,0x786c5b)
      for(const y of [1.158,4.13,5.583])box(m.wall,x,y,z,.529,.154,.664,0,0,0,0x7f725e)
      if(i%2===1){
        box(m.dark,x+1.242,4.556,z-.254,.562,.565,.209,0,0,0,0x26231f)
        box(m.wall,x+1.242,4.23,z-.174,.818,.135,.293,0,0,0,0x846846)
      }
    }
  }
  for(let j=0;j<3;j++)box(m.wood,-5.85-j*.56,.046,3.83,.218,.093,.774,0,r(-.49,.33),0,wood())
}

export {shop,eaves,ruin,cart}
