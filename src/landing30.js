import * as T from '../vendor/three.module.js'
import {cargo30} from './ferry30.js'
const {abs,min,max,sin,cos,PI,hypot,atan}=Math,H=PI/2
// Survey in metres. A shared surface description drives hull, planks,
// collision and routing. Only the gangway and removable cargo platform
// are walkable aboard the moored tender. The river itself is not a floor.
const X=4.51,Z=-44.22,berthY=-.072,grating=.429,start=-40.89,stop=-42.972
const dz=start-stop,dy=grating-.083,slope=dy/dz
export function gangway30(x,z){
  if(z< -29.62&&z>=-41.019&&abs(abs(x)-4.51)<=1.069)return .083
  if(abs(x)>17.58&&abs(x)<=26.759&&abs(z-7.5)<.924)return .083
  if(z<=start&&z>=stop&&abs(x-X)<.669)return .083+(start-z)*slope
  if(z<=stop&&z>=Z-1.191&&x>=X-1.205&&x<=X+.638)return grating
  return -Infinity
}
export function berths30(k){
  const {root,box,shaft,tube,cable,solid,m,sign,updates}=k
  // The night sweep is mounted beyond the shipping channel. Its four
  // feet rest on a fixed timber dolphin, never on top of a moving hull.
  const x0=7.616,z0=-45.42-2.693
  for(let j=0;j<21;j++)box(m.wood,x0,-.162,z0+(j-10)*.225,5.422,.117,.218,0,0,0,j%2?0x5c4435:0x69513b)
  for(const a of [-1,1]){
    box(m.wood,x0+a*1.667,-.319,z0,.229,.232,4.957,0,0,0,0x483527)
    for(const s of [-1,1]){
      const X=x0+a*2.396,Z=z0+s*2.116
      tube(m.wood,X,-.843,Z,.14,2.531,.186,0,0,.006,0x5c402d)
      tube(m.iron,X,.353,Z,.149,.071,.151)
      shaft(m.wood,X,-.415,Z,x0+a*.548,-1.472,Z,.116,0x654024,true)
      cable(X,.265,Z,X,.265,z0-s*2.116,.109,.021,m.jute,0x967755)
      box(m.wood,x0,-.299,Z,5.618,.206,.153,0,0,0,0x4b3627)
    }
  }
  for(let i=0;i<6;i++){
     box(m.wood,x0+2.226,-.267-i*.193,z0+2.372,.527,.041,.065,0,0,0,0x715537)
  }
  for(const f of [-1,1])box(m.wood,x0+2.226+f*.274,-.571,z0+2.373,.059,1.517,.07,0,0,0,0x8c6944)
  const deck=new T.Group()
  deck.name='木船 · 二號泊位'
  root.add(deck)
  deck.position.set(X,berthY,Z);deck.rotation.y=H
  for(const key of ['shell30','sole30','thwarts30','standingrig30'])cargo30(deck,key)
  cargo30(deck,'tiller30',0,0,5.896)
  for(const s of [-1,1]){
    cargo30(deck,'ration29',s*.538,0,1.995,.073*s,.919)
    cargo30(deck,'railbox28',s*.476,.003,2.851,.11*s,.761)
    cargo30(deck,'marline27',s*.482,.65,2.861,.099*s,.714)
    for(let i=0;i<2;i++)cargo30(deck,'ration29',.442*s,.031,-3.836+.62*i,.06*i,.86)
    const x=X+s*.783
    shaft(m.wood,x,.011,start,x,grating-.071,stop,.127,0x69482e,true)
    for(const z of [start-.046,stop+.074]){
      const y=.083+(start-z)*slope
      shaft(m.wood,x,y-.142,z,x,y+.784,z,.093,0x65503b,true)
      for(let j=0;j<5;j++)tube(m.jute,x,y+.611+j*.026,z,.071,.026,.071,0,0,0,0xb3986d)
    }
    cable(x,.758,start,x,grating+.679,stop,.082,.023,m.jute,0xab9164)
    const bx=s>0?X+3.294:X-3.392
    cable(bx,.411,Z+1.123,X+s*1.262,.61,-40.86,.36,.037,m.jute,0x95704c)
    shaft(m.wood,X-1.525,.351,Z+s*.94,X+.945,.351,Z+s*.94,.148,0x563923,true)
  }
  for(let i=0;i<10;i++){
    const x=X-1.428+.243*i
    box(m.wood,x,grating-.042,Z,.236,.082,2.759,0,0,0,i%3===0?0x906c4c:0x785837)
    for(const s of [-1,1])tube(m.iron,x,grating+.001,Z+s*.94,.019,.007,.019)
  }
  for(let j=0;j<7;j++){
    const x=X+(j-3)*.229
    box(m.wood,x,(grating+.083)*.5-.028,(start+stop)*.5,.223,.069,hypot(dz,dy)+.052,atan(slope),0,0,j%2?0x906841:0x7d5434)
    for(let n=0;n<8;n++){
      const z=start-(n+.5)*dz/8,y=.083+(start-z)*slope+.012
      if(!j)box(m.wood,X,y,z,1.643,.019,.053,atan(slope),0,0,0x563c21)
      if(j===0||j===6)tube(m.iron,x,y+.015,z,.012,.011,.012)
    }
  }
  // Targetable inclined boards, never a floating rectangular block.
  const top=solid(X-.33,Z,2.399,2.759,grating,grating-.117,'timber')
  top.rayOnly=true
  for(let i=0;i<12;i++){
     const q=solid(X,start-(i+.5)*dz/12,1.627,dz/12,.083+(i+.5)*dy/12,.004+(i+.5)*dy/12,'timber')
     q.rayOnly=true
  }
  solid(X+1.28,Z,.289,.289,7.65,-.01,'timber')
  for(const s of [-1,1]){
     for(let j=0;j<14;j++){
       const u=(j-6.5)/7,t=1.546*(1-.884*u*u)+.074*u
       const h=.342+.449*u*u-.046*u+berthY
       const q=solid(X+u*5.95,Z+s*t,.854,.123,h,-1,'timber')
       q.rayOnly=true
     }
  }
  // Short lashing under the ship number, tied to the base of the spar.
  sign('貳',X+1.28,1.611,Z+.188,.386,.435,0,'#38271b','#ead8ab')
  for(let j=0;j<3;j++)tube(m.jute,X+1.28,1.341+j*.038,Z,.164,.038,.164,0,0,0,0x96755a)
  // The planks are pinned to the pier. The moored ship may heave
  // underneath their outer lip without moving the player capsule.
  updates.push(t=>{
    deck.position.y=berthY+.17*(k.waves.water(X,Z)+.48)
    deck.rotation.z=.006*sin(1.342*t)
  })
}
