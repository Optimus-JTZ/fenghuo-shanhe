import {gardens31,distantSpans31} from './fen31.js'
import {arbor20} from './canopy20.js'
import {footprint19} from './plots19.js'
// The lane geometry is common across patrols, with different physical
// cover and skylines. The crop rows and canal are built once per district.
import * as T from '../vendor/three.module.js'
export function fringe16(k,scene){
  const {m,r,pick,shadow,solid,sack,text,box,bar,flat,put,sphere,chip,iron,flame,rough}=k
  const pi=Math.PI
  function farmhouse(x,z,s){
    const rawWidth=r(4.8,7.3),w=s?Math.min(4.34,rawWidth):rawWidth,h=r(2.92,4.01),d=r(4,6.11)
    return footprint19(k.root,{x,z,w,d,h,angle:s?0:-Math.sign(x)*Math.PI/2,style:'farm'},()=>{
    box(m.plaster,x,h/2,z,w,h,d,0,0,0,pick([0xada188,0xcdbb9b,0xddd1b1]))
    for(const side of [-1,1]){
      box(m.wall,x,h+.37,z+side*d*.273,w+.95,.118,d*.607,side*.423,0,0,0x4d4e46)
      for(let i=0;i<22;i++)bar(m.wall,x-w*.54+i*w*.051,h-.19,z+side*d*.567,x-w*.54+i*w*.051,h+1.07,z,.094,0x53544b)
      box(m.wood,x+side*w*.306,h*.51,z+d*.501,w*.18,h*.43,.114,0,0,0,0x4c3326)
      for(let a=-2;a<3;a++)box(m.wood,x+side*w*.306+a*.147,h*.51,z+d*.5+.075,.05,h*.44,.058)
      box(m.wood,x+side*(w*.5+.025),1.04,z,.097,2.07,1.32,0,0,0,0x593d30)
    }
    box(m.wood,x,1.18,z+d*.51,1.18,2.37,.096,0,0,0,0x594636)
    box(m.wood,x,h+.89,z,w+.77,.38,.62)
    if(s)solid(x,z,w,d,h+.72)
    })
  }
  for(let i=-3;i<=3;i++){
    farmhouse(7.63*i,-40-r(0,8))
    if(i%2===0)farmhouse(7.62*i,21.4+r(0,5))
  }
  for(const side of [-1,1])for(const z of [-30,-17,-6,9])farmhouse(side*r(24,28),z)
  const woods=arbor20(k.root,k.clock)
  for(const side of [-1,1]){
    for(let j=0;j<8;j++){
      const x=(side*31.8)+r(-1.5,1.5),z=j*6-32
      if(woods)woods.trunk([x,0,z],[x+.22,5.3,z-.34],.185)
      else bar(m.wood,x,0,z,x+.22,5.3,z-.34,.167,0x574535)
      for(let a=0;a<9;a++){
        const h=r(3.8,6.3),dx=r(-2.1,2.1),dz=r(-2.2,2.2)
        bar(m.wood,x,2,z,x+dx,h,z+dz,.053,0x463222)
        const W=r(1,2.5),K=r(.74,1.65),D=r(.92,2.27),ax=r(-.6,1),ay=r(-2,2),tone=pick([0x3d4a28,0x515c30,0x465638])
        if(woods)woods.canopy(x+dx,h,z+dz,W,K,D,a===0?112:64,scene==='canal'?'willow':'poplar')
        else put(chip,m.plaster,x+dx,h,z+dz,W,K,D,ax,ay,.1,tone)
      }
    }
  }
  gardens31(k,woods,scene)
  if(scene==='canal')distantSpans31(k,woods)
  woods?.finish()
  flame(-13,2,-40,1.9);flame(23,1.5,-22,1)
  if(scene==='fields'){
    for(let i=0;i<125;i++){
      let x=r(-28,28),z=r(-35,14)
      if((Math.abs(x)>19&&z> -22)||(Math.abs(Math.abs(x)-12.58)<3.53&&Math.abs(z+20.76)<4.12))x+=14*Math.sign(x)
      if(Math.abs(x)<20&&Math.abs(x-Math.round(x/8)*8)<2.23)continue
      const w=r(.67,1.8),d=r(.84,3)
      // Keep the old layout stream stable while replacing the flat tile beds.
      if(k.root.userData.site19){for(let j=0;j<120;j++)r();continue}
      box(rough,x,.047,z,w,.13,d,0,0,0,0x63543d)
      for(let j=0;j<30;j++){
        const X=x+r(-.53,.53)*w,Z=z+r(-.48,.48)*d,h=r(.41,.89)
        const tint=pick([0xb39b5b,0x889049,0x695f34,0xa68d45])
        bar(m.plaster,X,.04,Z,X+.113,h,Z,.011,tint)
        bar(m.plaster,X+.113,h,Z,X+.24,h-.072,Z+.022,.023,tint)
        for(let s of [-1,1])box(m.plaster,X+.07,h*.59,Z+s*.043,.018,.022,.282,.63*s,.44,.5,tint)
      }
    }
    for(const sign of [-1,1]){
      for(const z of [4,-3,-11,-21]){
        const x=sign*(z===4?13:4.5)
        const n=z===-11?2:4
        for(let i=0;i<n;i++){
          box(m.wood,x+(i-1.5)*.64,.49,z,.183,1.05,.105,0,.04,r(-.08,.08),0x8a7251)
        }
        box(m.wood,x,.584,z+.118,2.92,.162,.047,0,.01,.067)
        solid(x,z,2.92,.339,.931)
        shadow(x,z,4.2,1.22)
      }
      const x=sign*13
      for(let i=0;i<9;i++){
        put(sphere,m.jute,x,.15+i*.24,-1.26,1.76-i*.131,.361,1.69-i*.135,0,.353*i,0,0xad944e)
      }
      solid(x,-1.26,2.95,2.74,2.15)
      for(let n=0;n<72;n++){
        const a=n*2.4
        bar(m.wood,x+1.5*Math.sin(a),.32,-1.26+1.52*Math.cos(a),x+.23*Math.sin(a),2.29,-1.26+.22*Math.cos(a),.018,0xc69e60)
      }
    }
    bar(m.wood,1.6,0,6.91,1.6,2.58,6.91,.07,0x402c16)
    box(m.wood,1.6,2.09,7.081,1.491,.531,.121,0,.068,0,0x482916)
    text('羅店',1.605,2.09,7.146,1.39,.45,.068,'#60462d','#ded2a7')
  }else{
    for(let i=0;i<4;i++)farmhouse(i%2===0?-12:12,i<2?-17:-27,true)
    for(const s of [-1,1]){
      const x=s*12.9
      for(let j=-5;j<6;j++)bar(m.wood,x+j*.59,-.5,4.51,x+j*.59,.8,4.51,.077,0x583c22)
      box(m.wood,x,.51,4.51,6.4,.155,.13)
      solid(x,4.51,6.4,.235,.83)
      text('碼頭',s*5.32,2.14,5.51,1.37,.463,0,'#284248','#ddd1a7')
      bar(m.wood,s*5.32,0,5.38,s*5.32,2.58,5.38,.084,0x583c22)
      for(const z of [5.74,6.14,6.64,7.03]){
        bar(m.wood,s*11,.197,z,s*15,.197,z,.173,0x745229)
      }
      solid(x,6.4,4.2,1.85,.39)
      for(let i=-6;i<=6;i++){
        const X=s*7.93+i*.207
        box(m.wood,X,.006,.01,.199,.031,8.39,0,0,0,pick([0xa87e51,0x7d6549,0x98754d]))
      }
      for(const u of [0,1]){
        const X=s*(11.62+u*4.62)
        put(sphere,m.wood,X,-1.56,.126,.911,.661,2.896,.038,.19*s,0,0x54392d)
        for(let j=0;j<13;j++)box(m.wood,X+(j-6)*.048,-.999,.126+(j-6)*.263,1.33,.061,.25,0,.19*s,0,0x8a6c4d)
        put(sphere,m.jute,X,-.86,.01,.73,.72,1.013,0,.18,0,0x605137)
      }
    }
  }
}

export function gutted16(k){
  const {m,box,solid,pick,r,put,chip,rough,flame,bar,shadow}=k
  for(const side of [-1,1]){
    for(const z of [-12.61,-1.86,7]){
      const x=(z===7?14.21:4.74)*side
      const n=10
      for(let i=0;i<n;i++){
        const X=x+(i-4.5)*.387
        for(let j=0;j<Math.min(i,n-i,3)+2;j++)
          box(m.brick,X+(j%2)*.115,.084+j*.172,z,.372,.168,.52,r(-.06,.06),0,0,pick([0xffddba,0xd3ab92,0xa78172]))
      }
      solid(x,z,4,.561,.738)
      shadow(x,z,5.68,1.79)
      bar(m.wood,x-1,.24,z,x+1,1.53,z+.063,.137,0x34221a,true)
      for(let j=0;j<45;j++)put(chip,rough,x+r(-2.3,2.3),r(.015,.116),z+r(-.89,.89),r(.066,.17),r(.055,.167),r(.067,.251),r(-.36,.36),r(0,6),0,0x7b6853)
    }
    flame(15.5*side,.05,-10.7,1.42)
    flame(12*side,.72,-25,1.34)
  }
}
