import {works27} from './backrow27.js'
import {plant21} from './branches21.js'
import {arbor20} from './canopy20.js'
import {footprint19} from './plots19.js'
import * as T from '../vendor/three.module.js'
import {texture,rng} from './materials.js'
const P=Math.PI,H=P/2,{abs,cos,sin,ceil,max}=Math
const timbers=[0x805331,0x684025,0x41281b,0x674932,0x533a27]
const plaster=[0xe8ddc1,0xc7bfaf,0xd5cdbe,0xf5ead3]
const roof=[0x524e47,0x3f4142,0x454646,0x3c3b35,0x534f42]
const shutters=[0x355347,0x482e23,0x343b37,0x61523a]
const bridgeNames=['恆盛貨棧','廣源五金','滬北商行','義豐紗廠','新成機器','德興米號']
const townNames=['同春藥房','福源醬園','永興布莊','寶山茶館','泰順米行','羅店南貨']

export function town15(k){
  const {root,bridge,m,rough,black,iron,glow,box,tube,flat,put,bar,solid,shadow,sphere,chip,ring,
    flame,random,r,pick,cable,text,props}=k
  const names=bridge?bridgeNames:townNames
  const enamel=new T.MeshStandardMaterial({color:0x5e7778,metalness:.31,roughness:.32})
  const shingle=new T.MeshStandardMaterial({color:0x4f4d46,roughness:.82})
  const russet=new T.MeshStandardMaterial({color:0xae3318,emissive:0x4c1505,roughness:.74})
  const silk=new T.MeshStandardMaterial({color:0x964632,roughness:.91,side:T.DoubleSide})
  const stone=new T.MeshStandardMaterial({color:0xb8a887,roughness:.799})
  const sphereLow=new T.SphereGeometry(1,10,7)
  const roofTile=new T.CylinderGeometry(1,1,1,7,1,true,-P*.5,P)
  const wires=[]
  let order=0
  function house(x,z,w,d,layers,angle=0,near=false,ruin=false,signage=false){
    return footprint19(root,{x,z,w,d,h:layers*(bridge?3.41:2.873),stories:layers,angle,style:bridge?'shanghai':'town',damaged:ruin,skip:!near},()=>{
    const s=sin(angle),c=cos(angle),h=layers*(bridge?3.41:2.873),front=d/2
    const wall=bridge?(random()<.69?m.brick:m.plaster):m.plaster
    const colour=bridge?pick([0xba997c,0x887368,0xa48d7e,0xb89c7a]):pick(plaster)
    const frame=pick(timbers),shade=pick(shutters)
    const col=bridge?0xc6b698:frame
    const edge=bridge?m.wall:m.wood
    function cube(mat,a,y,b,W,D,L,tint=0xffffff,slope=0){
      box(mat,x+a*c+b*s,y,z-a*s+b*c,W,D,L,0,angle,0,tint)
    }
    function horizontal(mat,a,y,b,width,height,depth,pitch,tint){
      // Local roof pitch must stay transverse to the ridge at either side
      // of the north-south lane.
      if(abs(s)<.5)box(mat,x+a*c+b*s,y,z-a*s+b*c,width,height,depth,pitch*c,angle,0,tint)
      else box(mat,x+a*c+b*s,y,z-a*s+b*c,depth,height,width,0,0,-pitch*s,tint)
    }
    function stripe(mat,a,y,b,X,Y,B,thick,tint,square=false){
      bar(mat,x+a*c+b*s,y,z-a*s+b*c,x+X*c+B*s,Y,z-X*s+B*c,thick,tint,square)
    }
    function sign(name,a,y,b,width,height,bg,fg,vertical){
      cube(m.wood,a,y,b,width+.081,height+.09,.097,0x422e22)
      text(name,x+a*c+(b+.054)*s,y,z-a*s+(b+.054)*c,width,height,angle,bg,fg,vertical)
    }
    cube(wall,0,h/2,0,w,h,d,colour)
    cube(m.wall,0,.267,0,w+.136,.554,d+.14,bridge?0x53483c:0x73756a)
    if(near&&abs(x)<17)solid(x,z,abs(c)*w+abs(s)*d,abs(c)*d+abs(s)*w,h+.26)
    if(near)shadow(x+front*s,z+front*c,w*1.3,w*.82)
    const bays=max(2,Math.floor(w/(bridge?2.3:1.81)))
    if(bridge){
      for(const side of [-1,1]){
        cube(m.wall,side*(w/2-.159),h/2,front+.123,.324,h+.647,.341,0x9c8f72)
        cube(m.wall,side*(w/2-.159),h+.424,front+.124,.487,.22,.488,0xc7ba9f)
        cube(m.brick,side*(w/2-.246),h+.423,front-.211,.523,.789,.734,0x84604a)
      }
      cube(m.wall,0,h+.133,0,w+.37,.278,d+.55,0xb7ac9b)
      if(!ruin){
        cube(m.brick,0,h+.436,front-.059,w+.07,.522,.42,colour)
        cube(m.wall,0,h+.763,front-.079,w+.21,.132,.539,0xbdb098)
      }else{
        for(let i=0;i<w*3.6;i++){
          const a=i*.272-w*.494
          const rows=Math.floor(2+sin(a*3.1)+r(-.68,1.2))
          for(let j=0;j<rows;j++)cube(m.brick,a,h+.311+j*.146,front-.057,.266,.141,.244,0x935943)
        }
      }
      const stackX=r(-w*.33,w*.33),height=r(1.6,4)
      cube(m.brick,stackX,h+height*.5,-d*.21,.662,height,.712,0x7b5b45)
      cube(m.wall,stackX,h+height,-d*.21,.794,.182,.855,0x625950)
      for(let j=1;j<layers;j++)cube(m.wall,0,3.41*j,front+.064,w+.139,.163,.344,0xab9c7d)
    }else{
      const rise=d*.178,ang=Math.atan2(rise,d*.5),run=Math.hypot(d*.5,rise)
      for(const side of [-1,1]){
        horizontal(shingle,0,h+.48*rise,side*(d*.26),w+.28,.179,run+.7,side*ang,0xb9b6b1)
        const far=side*(d/2+.405)
        if(near||z< -31){
          for(let i=0;i<w/.254;i++){
            const a=i*.254-w/2
            if(ruin&&a>.31&&i%3===0)continue
            stripe(shingle,a,h+rise+.171,0,a,h-.017,far,.086,pick([0xa19b92,0x888078,0x706856,0x8a908b]))
            if(near&&side>0){
              stripe(shingle,a,h+.04,far*.931,a,h-.035,far,.116,0x645d55)
              stripe(m.wood,a,h-.017,side*(front-.32),a,h-.21,far,.083,frame,true)
            }
          }
        }
        cube(m.wood,0,h-.114,far,w+.29,.182,.162,frame)
        if(near)cube(m.wall,0,h-.235,far,w+.114,.125,.141,0xd5c2a5)
        // Profiled gable walls and stepped horse-head coping.
        for(let j=0;j<4;j++){
          const D=d*(1-.226*j),y=h+rise*(j*.221+.127)
          cube(m.plaster,side*w*.488,y,0,.265,rise*.272,D,0xe5dbbf)
          cube(shingle,side*w*.488,y+rise*.116,0,.362,.117,D+.062,0x777776)
        }
        stripe(shingle,side*(w*.483-.42),h+rise+.21,0,side*(w*.5+.13),h+rise+.433,0,.143,0x7c7e74)
      }
      cube(shingle,0,h+rise+.163,0,w+.408,.237,.287)
      cube(m.wall,0,h+rise+.307,0,w+.146,.065,.312,0xaea795)
    }
    for(let row=0;row<layers;row++){
      const y=row*(bridge?3.41:2.873)
      const windowH=bridge?1.673:1.423
      for(let j=0;j<bays;j++){
        const slot=w/bays,a=(j-bays*.5+.5)*slot
        const shop=!row&&j===Math.floor(bays/2)
        const W=slot*(bridge?.629:.756),height=shop?2.493:windowH
        const Y=y+(shop?1.26:bridge?1.647:1.536)
        const charred=ruin&&j%2===0&&row===layers-1
        cube(black,a,Y,front+.041,W+.132,height+.174,.119,0x655647)
        cube(charred||shop?black:enamel,a,Y,front+.111,W,height,.038,charred?0x1a120e:shop?0x2c221d:pick([0x696860,0x535752,0x383637,0x272423]))
        for(const b of [-1,1]){
          cube(edge,a+b*(W+.064)/2,Y,front+.153,.081,height+.182,.179,col)
          cube(edge,a,Y+b*(height+.061)/2,front+.167,W+.25,.118,.253,col)
        }
        if(charred){
          stripe(m.wood,a-W*.51,Y-.572,front+.312,a+W*.36,Y+.371,front+.174,.086,0x23180e,true)
          stripe(m.wood,a-W*.13,Y+.769,front+.144,a+W*.531,Y+.12,front+.12,.113,0x2e1d16,true)
          if(near&&j===0&&abs(x)<15)flame(x+a*c+(front+.31)*s,Y-.704,z-a*s+(front+.31)*c,.73)
        }else{
          const n=shop?7:bridge?2:5
          for(let f=1;f<n;f++){
            const X=a+W*(f/n-.5)
            cube(m.wood,X,Y,front+.164,shop?W/n-.009:.033,height,.074,shop?shade:frame)
          }
          for(const b of [-1,1])cube(m.wood,a,Y+height*b*.199,front+.187,W,.052,.069,frame)
          if(!bridge&&near&&!shop)for(const b of [-1,1]){
            for(let f=1;f<4;f++)cube(m.wood,a,Y+b*(.286+.111*f),front+.196,W,.026,.06,frame)
          }
        }
        if(!bridge&&near)cube(m.wood,a-slot*.48,y+1.416,front+.175,.122,2.84,.191,frame)
      }
    }
    if(bridge&&near){
      for(const b of [-1,1])for(let l=0;l<layers;l++){
        const a=b*(w/2-.517)
        stripe(iron,a,l*3.41,front+.22,a,l*3.41+3.4,front+.22,.062,0x624632)
        for(let j=0;j<3;j++)stripe(iron,a,l*3.41+j+.33,front+.22,a,l*3.41+j+.4,front+.22,.079,0x42332b)
      }
    }
    if(near||signage){
      const name=names[order++%names.length]
      sign(name,0,bridge?2.942:2.598,front+.331,Math.min(3.89,w-.42),.642,bridge?'#3a322b':'#303728','#e1c489')
      const a=-w*.39
      if(near){
        for(const b of [-1,1])cube(m.wood,a,2.32+b*1.08,front+.66,.087,.089,.928,frame)
        cube(m.wood,a,2.364,front+1,.422,2.112,.121,frame)
        text(bridge?'棉紗':'茶水',x+a*c+(front+1.069)*s,2.364,z-a*s+(front+1.069)*c,.397,2.066,angle,'#702718','#ebc782',true)
        if(!bridge){
          const b=w*.31,Z=front+.87,y=2.17
          const X=x+b*c+Z*s,B=z-b*s+Z*c
          stripe(m.wood,b,3.01,front,b,2.94,Z+.14,.064,frame,true)
          tube(black,X,2.655,B,.012,.62,.012)
          put(sphere,russet,X,y,B,.204,.341,.204)
          for(const d of [-1,1])tube(black,X,y+d*.307,B,.12,.079,.12)
          for(let j=-3;j<=3;j++)tube(russet,X+j*.011,y-.465,B,.006,.292,.006)
        }
      }
      if(near&&layers>1){
        horizontal(ruin?shingle:m.wood,0,3.066,front+.548,w+.026,.104,1.133,.206,ruin?0x4d3934:shade)
        for(let j=0;j<w/.438;j++){
          const a=j*.438-w/2
          stripe(m.wood,a,3.161,front+.016,a,2.916,front+1.141,.046,frame,true)
        }
      }
    }
    })
  }
  // Main square remains playable. The buildings at ±4 and ±12 form five
  // real parallel entries to the north and give occlusion to side alleys.
  for(const s of [-1,1]){
    house(s*4,-24.13,4.49,6.58,bridge?3:2,0,true,s===-1)
    house(s*12,-15.02,4.33,5.54,bridge?2:1,0,true,s===1)
    for(const z of [-29.9,-22.94,-15.97,-8.81,8.87,16.08]){
      const h=bridge?pick([2,2,3,4]):pick([1,2,2])
      house(23.36*s,z,6.93,6.78,h,-s*H,true,r()<.39)
    }
    if(!bridge)for(const z of [-2.59,2.76])house(23.36*s,z,5.18,6.78,2,-s*H,true,z>0)
    for(let i=0;i<6;i++)house((s*32.15),-29.1+i*8.2,8.1,7.24,bridge?pick([3,4,5]):pick([1,2]),-s*H)
  }
  for(let j=-3;j<=3;j++){
    if(!j)continue
    house(j*7.4,-37.36,7.31,6.02,bridge?pick([2,3,4]):pick([1,1,2]),0,false,j===-1,true)
    house(j*7.38,20.57,7.42,7.32,bridge?3:2,P)
  }
  for(let j=-4;j<=4;j++){
    const h=bridge?r(9,20):r(4,9)
    works27(k,j,h)
  }
  house(0,25.14,7.36,7.4,bridge?4:1,P)
  village(k,bridge,text)
  for(const s of [-1,1]){
    cart(k,13.29*s,9.46,s)
    battlement(k,s*3.84,-11.42)
    battlement(k,s*11.94,-26.9)
    if(!bridge)stall(k,4.08*s,-1.4)
    else trench(k,s*15.46,5.38)
    for(let i=0;i<5;i++)pole(k,s*(bridge?18.46:17.98),[11.76,5.13,-9.23,-19.16,-30.2][i])
  }
  for(const x of [-18.46,18.46])for(const f of [0,.171,.351]){
    let previous=11.76
    for(const z of [5.13,-9.23,-19.16,-30.2]){
      cable(x+f,6.431-f,previous,x+f,6.431-f,z,r(.37,1.26),.013)
      previous=z
    }
  }
  for(const z of [11.76,-9.23,-30.2])for(const dy of [-.15,.18,.41])
    cable(-18.44,6.53+dy,z,18.44,6.53+dy,z,r(1.33,2.57),.011)
  for(const [x,z,w] of [[-10.46,-27.37,1.42],[19.43,-12.71,1.01],[-17.79,7.9,.8],[-2.38,-43,2.1]])
    flame(x,.39,z,w)
  const foliage=arbor20(k.root,k.clock)
  for(const [x,z] of [[-18.24,-10.46],[17.58,11.51],[-18.99,-25.04],[18.648,-27.141]])tree(k,x,z,foliage)
  foliage?.finish()
}

function pole(k,x,z){
  const {tube,box,m,bar,solid}=k
  tube(m.wood,x,3.525,z,.108,7.05,.166,0,0,0,0x5a4133)
  for(const y of [.15,2.1,5.94,6.4,6.8]){
    tube(m.rust,x,y,z,.154,.088,.154)
    if(y<5)continue
    box(m.wood,x,y,z,1.95,.125,.163,0,0,0,0x5a4133)
    for(const s of [-1,1]){
      bar(m.rust,x,y-.54,z,x+s*.761,y,z,.026)
      for(let j=0;j<3;j++)tube(m.wall,x+s*(.497+j*.192),y+.166,z,.057,.181,.057)
    }
  }
  solid(x,z,.319,.319,6.92)
}

function battlement(k,x,z){
  const {box,m,r,put,chip,pick,rough,solid,shadow,bar}=k
  for(let i=-5;i<=5;i++){
    const X=x+i*.379,n=max(2,Math.floor(4+3.5*cos(i*.781)+r(0,2)))
    for(let j=0;j<n;j++)box(m.brick,X,j*.187+.09,z,.374,.181,.48,0,0,0,pick([0x985546,0x6f3932,0xaa6551]))
    put(chip,rough,X,n*.187,z,.2,.134,.202,r(0,2),r(0,2),r(0,2))
  }
  for(let i=0;i<4;i++){
    const X=x+r(-.82,.7)
    bar(m.rust,X,1.15,z,X+r(-.33,.38),r(1.63,2.05),z+r(-.21,.32),.015)
  }
  shadow(x,z,5.34,1.67)
  solid(x,z,4.23,.53,.641)
  solid(x,z,1.68,.55,1.31,.641)
}
function cart(k,x,z,s){
  const {put,ring,box,tube,bar,m,shadow,solid}=k
  shadow(x,z,4.3,3.14)
  for(const f of [-1,1]){
    const X=x+f*.96
    put(ring,m.wood,X,.711,z,.674,.674,.674,0,H,0,0x573d29)
    put(ring,m.metal,X,.711,z,.715,.715,.715,0,H)
    tube(m.rust,X,.711,z,.118,.258,.118,0,0,H)
    for(let j=0;j<10;j++){
      const a=j*P/10
      bar(m.wood,X,.711+.636*cos(a),z+.636*sin(a),X,.711-.636*cos(a),z-.636*sin(a),.021,0x976b47)
    }
    box(m.wood,x+.538*f,.715,z-.748,.081,.119,4.845,.093,0,0,0x7d532f)
    box(m.wood,x+.727*f,1.041,z,.075,.468,1.873)
  }
  box(m.wood,x,.793,z,1.664,.131,1.94)
  for(let i=-3;i<=3;i++)box(m.wood,x+.206*i,1.043,z+.951,.194,.469,.064,0,0,0,0x78533d)
  solid(x,z,2.07,2.37,1.32,0,'timber')
}
function trench(k,x,z){
  const {bar,m,tube,sack}=k
  sack(x,z,3,2)
  for(const s of [-1,1]){
    for(const d of [-.42,.42])bar(m.wood,x+s*1.55,0,z+d,x+s*1.55,1.13,z-d,.095,0x524030,true)
  }
  bar(m.wood,x-1.73,.552,z,x+1.73,.552,z,.103,0x675339,true)
}
function stall(k,x,z){
  const {bar,box,tube,m,shadow,solid,put,sphere,r}=k
  if(k.location27==='ruins'){
    // Same shop footprint after the shelling. Match the original random
    // stream, so all unaffected shops and the player's bearings stay put.
    for(let j=0;j<396;j++)r()
    const broken=rng(x<0?734133:230161),side=x<0?-1:1
    for(let j=0;j<12;j++){
      const v=x+(j-5.5)*.306
      box(m.wood,v,.823+broken()*.049,z,.299,.146,2.91+broken()*.228,.028,0,broken()*.099,j%2?0x362a22:0x594235)
      if(j%2===0)box(m.wood,v,.411,z+1.314,.12,.823,.12,0,0,0,0x3a3028)
    }
    const shade=0x312620
    for(const t of [-1,1]){
      for(const s of [-1,1]){
        const high=s===side?(t===1?2.263:2.706):.921+broken()*.347
        const u=x+s*1.769,a=z+t*1.38
        box(m.wood,u,high*.5,a,.133,high,.124,0,0,0,shade)
        for(let i=0;i<4;i++)box(m.wood,u-.046+i*.024,high,a,.018,.102+.277*broken(),.073,0,0,.211*broken(),0x81563b)
      }
      bar(m.wood,x+side*1.77,t===1?2.233:2.68,z+1.39*t,x-side*1.13,1.036,z+1.36*t,.078,shade,true)
      box(m.wood,x,.345,z+1.352*t,3.65,.094,.087,0,0,0,shade)
    }
    for(let i=0;i<15;i++){
      const a=i/14
      if((i>5&&i<10&&side<0)||i===11)continue
      const u=x+(1.849-3.09*a)*side
      const long=2.86-.48*broken()
      box(i%3===0?m.wood:m.jute,u,2.476-1.448*a,z+broken()*.21,.224,.044,long,.139,.043,side*.457,i%3?0x674430:0x32271d)
    }
    for(let i=0;i<53;i++){
      const u=x+1.82*(broken()*2-1),a=z+1.32*(broken()*2-1)
      box(m.brick,u,.994+broken()*.059,a,.282,.106,.139,.223,broken()*5.8,.24,i%3?0x8e6958:0x674c44)
    }
    shadow(x,z,6.13,4.3);solid(x,z,3.82,3.04,1.01,0,'timber')
    if(side<0)k.flame(x-.953,1.21,z+.471,.872)
    return
  }
  for(const s of [-1,1]){
    for(const q of [-1,1])box(m.wood,x+s*1.828,1.337,z+q*1.48,.141,2.672,.133,0,0,0,0x65402a)
    box(m.wood,x,1.015,z+s*1.41,3.78,.108,.19)
  }
  box(m.wood,x,.832,z,3.66,.254,2.86,0,0,0,0x563823)
  for(let i=-5;i<=5;i++){
    box(m.jute,x+i*.341,2.731,z,.353,.052,3.56,.122,0,0,i%2===0?0x9d6d48:0xc8a16d)
    box(m.jute,x+i*.341,2.391,z+1.756,.353,.274,.041,0,0,0,i%2===0?0xad784c:0xc8a16d)
  }
  for(let j=0;j<4;j++){
    const X=x-1.28+j*.812
    tube(m.wood,X,1.116,z+.68,.377,.273,.317,0,0,0,0x9e7451)
    for(let l=0;l<33;l++){
      const a=r(0,2*P),d=r(0,.25)
      put(sphere,m.wall,X+cos(a)*d,1.229+r(0,.026)+.542*(.25-d),z+.68+sin(a)*d,.066,.056,.066,0,0,0,j%2?0xcc8b32:0x809964)
    }
  }
  shadow(x,z,6.13,4.3);solid(x,z,3.82,3.04,1.01,0,'timber')
}
function village(k,bridge,text){
  const {box,tube,bar,m,iron,sack,solid}=k
  if(bridge){
    for(const [x,z,h] of [[-9,-39,23],[13,-51,29],[24,-33,18]]){
      tube(m.brick,x,h/2,z,1.16,h,1.83,0,0,0,0x8c6054)
      for(const y of [.56,.81,.936,.995])tube(m.metal,x,y*h,z,1.319,.212,1.345)
      tube(m.wall,x,h,z,1.347,.424,1.347)
      for(let i=0;i<h*1.8;i++)box(iron,x+.611,i*.51,z+1.26,.592,.035,.152)
    }
    for(const x of [-3.61,3.61]){
      box(m.brick,x,4.75,-32.51,1.462,9.5,1.96)
      box(m.wall,x,9.451,-32.51,1.676,.387,2.172)
      box(m.plaster,x,1.046,-32.51,1.67,2.09,2.04)
      for(const y of [2.1,4.11,6.128,7.77])box(m.wall,x,y,-32.51,1.767,.173,2.177)
    }
    box(m.plaster,0,7.188,-32.44,7.91,1.45,1.622)
    box(m.wall,0,8.08,-32.44,8.35,.355,1.986)
    text('滬北機器廠',0,7.187,-31.619,5.22,1.02,0,'#2e3c36','#dac395')
    return
  }
  const razed=k.location27==='ruins'
  // A narrow market gate with green tiles and curved ridge caps.
  for(const x of [-5.81,-2.89,2.89,5.81]){
    const post27=razed&&x<0?(x<-5?1.195:3.879):5.77
    tube(m.wood,x,post27*.5,-9,.152,post27,.204,0,0,0,razed?0x4c382c:0x803321)
    tube(m.wall,x,.336,-9,.298,.672,.349)
    box(m.wall,x,.143,-9,.78,.286,.78)
    solid(x,-9,.51,.519,post27)
  }
  for(const side of [-1,1]){
    if(razed&&side<0)continue
    const x=side*4.42
    box(m.wood,x,3.946,-9,3.45,.495,.471,0,0,0,0x754832)
    for(let i=0;i<7;i++)box(m.wood,x-.972+i*.318,3.488,-9,.096,.672,.108)
    for(const f of [-1,1])box(m.wall,x,4.498,-9+f*.52,3.801,.129,1.26,f*.529,0,0,0x393f38)
  }
  if(razed){
    const rnd=rng(32915)
    for(let s=0;s<3;s++){
      bar(m.wood,-2.933,3.396+.189*s,-9.22+s*.19,3.365,4.378+.208*s,-9.22+s*.2,.151,0x59311e,true)
      bar(m.wood,-4.918,.021,-8.824+s*.071,-2.946,3.61+s*.08,-9.066,.126,0x483025,true)
    }
    for(let j=0;j<8;j++){
      const X=3.135-j*.154
      box(m.wood,X,5.108-.043*j,-9,.128,.16,1.968,.11,0,.26,0x3f2f26)
      for(const d of [-1,1])bar(iron,X,5.486-j*.039,-9,X,4.863-j*.04,-9+d*(1.12+rnd()*.447),.096,0x343633)
    }
    for(let i=0;i<213;i++){
      const X=-5.67+4.211*rnd(),Z=-11.116+3.623*rnd()
      box(m.wall,X,.056+.17*rnd(),Z,.198,.066,.33,rnd(),rnd()*6.28,rnd(),0x514e48)
    }
    box(m.wood,1.293,4.132,-8.642,3.43,.873,.174,0,0,.143,0x412d24)
    text('羅店鎮',1.293,4.132,-8.536,2.74,.468,0,'#342923','#c5a881',false,.143)
    return
  }
  box(m.wood,0,4.771,-9,6.726,1.219,.664,0,0,0,0x6f3a22)
  text('羅店鎮',0,4.784,-8.657,3.343,1.01,0,'#163729','#ebcb88')
  for(const f of [-1,1]){
    box(m.wood,0,5.476,-9+f*.61,7.315,.134,1.435,f*.548,0,0,0x61351e)
    for(let i=-22;i<=22;i++){
      const x=i*.168,h=.463*(abs(i)/22)**6
      bar(iron,x,6.032+h,-9,x,5.236+h,-9+f*1.454,.123,0x3d5d47)
    }
    for(const s of [-1,1]){
      const x=2.88*s
      for(let j=0;j<4;j++)box(m.wood,x,5.086+j*.192,-9+f*.227,.659+j*.391,.13,.719+j*.19,0,0,0,0x68381e)
      bar(m.wood,x,3.9,-9,x-s*1.293,4.234,-9,.102,0x764321,true)
    }
  }
  bar(iron,-3.599,6.22,-9,3.599,6.22,-9,.172,0x708165)
}
let canopy
function tree(k,x,z,foliage){
  const {bar,m,flat,solid,r,put,sphere}=k
  if(!foliage&&!canopy){
    const leaf=texture(512,512,(g,w,h)=>{
      const f=rng(1457)
      for(let i=0;i<710;i++){
        const a=f()*P*2,rad=f()**.58*.419,T=w*(.5+rad*cos(a)),Y=h*(.5+rad*sin(a))
        g.fillStyle=['#3f4827','#66713d','#869149','#8b884f','#505632'][i%5]
        g.beginPath();g.ellipse(T,Y,5+f()*13,2+f()*3,a+.38*f(),0,P*2);g.fill()
      }
    },false)
    canopy=new T.MeshLambertMaterial({map:leaf,alphaTest:.48,side:T.DoubleSide})
  }
  const h=r(3.681,4.882)
  plant21(k.root,x,z,h+2.92,0)
  if(foliage)foliage.trunk([x,0,z],[x-.145,h*.71,z+.183],.189)
  bar(m.wood,x,0,z,x-.145,h,z+.183,.19,0x615037)
  for(let j=0;j<10;j++){
    const a=j*2.417,radius=r(.77,2.36),X=x+cos(a)*radius,Z=z+sin(a)*radius,Y=h+r(-.44,2.21)
    bar(m.wood,x-.113,h*(.54+r(0,.31)),z,X,Y,Z,.064,0x66412b)
    for(let i=0;i<5;i++){
      const end=X+r(-.98,.98),yy=Y+r(.12,1.23),zz=Z+r(-1,1)
      bar(m.wood,X,Y,Z,end,yy,zz,.019,0x4d301f)
      const w=r(1.32,2.5),span=r(1.32,2.3),a=r(-1.04,1.04),b=r(-2.18,2.18),c=r(-1.1,1.1)
      if(foliage)foliage.canopy(end,yy,zz,w*.409,span*.42,span*.417,i===0?148:60,'poplar')
      else flat(canopy,end,yy,zz,w,span,a,b,c)
    }
  }
  k.root.userData.tree21=null
  if(abs(x)<19)solid(x,z,.466,.459,4.311)
}
