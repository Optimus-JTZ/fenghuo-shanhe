import * as T from '../vendor/three.module.js'
import {earthFinish28} from './loam28.js'
import {cutStone29} from './mason29.js'
import {rng} from './materials.js'
const {abs,min,max,PI,sin,cos,ceil}=Math,H=PI/2
// Two irregular strings of farmsteads beyond the player's travel envelope.
// Both courtyard faces are complete. The roof, bank and gable share a datum.
export function farmBelt29(k,gable,x0,z0,w,d,h,roof){
 const {groundAt,m,box,put,tube,flat,shadow}=k,s=z0>0?-1:1
 const a=rng(11719+Math.floor(x0*1027)+310*s+(k.field?81512:k.village?7339:1))
 const stone=cutStone29(),clay=earthFinish28()
 const x=x0+(a()-.5)*.632,z=s>0?-41.832-a()*6.843:31.112+a()*7.912
 const X=w/2,D=d/2,Y=groundAt(x,z)
 const damage=a()<.169,scale=h*(damage?.68:1)
 const c=[0xe8cca7,0xd9c49d,0xb89d83,0xe8d4ad][~~(a()*4)]
 const paint=[0x664325,0x774e32,0x564734,0x68564c][~~(a()*4)]
 const wall=a()>.79?m.brick:clay
 const y=Y+scale
 k.setback29.push([x,z,X,D])
 box(wall,x,Y+(scale-.637)*.5,z,w,scale+.651,d,0,0,0,c)
 box(stone,x,Y-.02,z,w+.142,1.105,d+.143,0,0,0,0xa98d71)
 const pitch=.368+.121*a(),half=D+.392,run=half/cos(pitch),rise=run*sin(pitch)
 const edge=Y+scale+rise
 put(gable,wall,x,y+rise/3,z,w+.024,rise/1.5,d/1.73205,0,0,0,c)
 shadow(x,z,w+2.933,d+2.675,Y+.028)
 for(let sign of [-1,1]){
   const front=z+sign*D
   const off=width=>front+width*sign
   const tilt=sign*pitch,runs=damage?4:1
   const broken=sign===s?(x>0?1:2):-1
   for(let j=0;j<runs;j++){
      if(damage&&j===broken)continue
      const W=(w+.811)/runs,u=x+W*(j+.5-runs*.5)
      box(roof,u,y+rise*.5,z+sign*half*.5,W,.172,run,tilt,0,0,damage?0x857464:0xb89e85)
   }
   for(const e of [-1,1])box(m.wood,x+(X+.291)*e,y+rise*.5-.111,z+sign*half*.5,.132,.213,run+.068,tilt,0,0,paint)
   box(m.wood,x,y-.084,off(.265),w+.656,.171,.198,0,0,0,paint)
   box(stone,x,y-.242,off(.049),w+.239,.118,.149,0,0,0,0xab9073)
   const n=ceil(w/.291)
   for(let i=0;i<n;i++){
      const u=x+(i+.5)*w/n-X
      if(!damage||~~(4*i/n)!==broken)tube(roof,u,y+rise*.5+.112,z+sign*half*.5,.053,run+.063,.053,H+tilt,0,0,0xcdb399)
      box(m.wood,u,y-.127,off(.322),.083,.091,.441,tilt,0,0,paint)
   }
   if(sign!==s)continue
   const top=min(2.22,scale-.331)
   for(let j=-1;j<=1;j++){
     const u=x+j*w*.292,t=j?.927:.042,g=j?top-.091:top,cy=Y+(t+g)*.5,ww=j?1.312:1.414
     box(m.wood,u,cy,off(.061),ww+.149,g-t+.124,.141,0,0,0,paint)
     box(m.dark,u,cy,off(.15),ww,g-t,.041,0,0,0,0x312c27)
     if(j){
       for(let a0=-2;a0<=2;a0++)box(m.wood,u+a0*.227,cy,off(.18),.041,g-t,.057,0,0,0,paint)
       box(m.wood,u,cy+.145,off(.184),ww,.053,.068,0,0,0,paint)
       box(stone,u,Y+t-.072,off(.122),ww+.194,.111,.381,0,0,0,0xb8a692)
     }else{
       for(let v of [-1,1]){
         box(m.wood,x+v*.353,cy,off(.185),.687,g-t,.064,0,0,0,v>0?paint:0x523929)
         for(let y of [.274,top-.214])box(m.wood,x+v*.344,Y+y,off(.238),.671,.107,.089,0,0,0,0x452a1a)
       }
     }
   }
   if(a()>.271){
      const sx=x-X+.437+a()*.614,z1=z-sign*(.611+1.114*a())
      box(wall,sx,edge+.074,z1,.434,1.548,.416,0,0,0,0xba8d63)
      box(stone,sx,edge+.787,z1,.516,.174,.494,0,0,0,0x815942)
   }
   if(a()>.357){
      const U=x+(a()>.5?-1:1)*X*.617
      box(m.wood,U,Y+1.723,off(.481),2.627,.059,.081,0,0,0,paint)
      for(let i=0;i<4;i++)box(m.linen||m.wood,U+(i-1.5)*.61,Y+1.261,off(.489),.558,.966,.023,.079,0,.057*sin(i),[0x926c4a,0x887057,0x59564d,0x6b4837][i])
   }
 }
 tube(stone,x,edge+.102,z,.135,w+.918,.135,0,0,H,0x826e56)
 if(x0!==0&&a()>.183){
   const h=.846+a()*.652
   for(let j=0;j<4;j++){
      const u=x-X+(j+.5)*w*.25,Z=z+s*(D+.935)
      box(clay,u,Y+h*.5-.187,Z,w/4-.017,h+.311,.294,0,0,0,c)
      box(stone,u,Y+h-.018,Z,w/4+.011,.144,.393,0,0,0,0xa48666)
   }
 }
}
