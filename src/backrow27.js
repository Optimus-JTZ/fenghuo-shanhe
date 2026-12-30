// Secondary industrial compounds behind the playable alley. Keeping the
// sawtooth lights, beams and catwalk separate gives parallax at the gate.
import {rng} from './materials.js'
const {sin,cos,PI}=Math
export function works27(k,j,oldHeight){
  const {bridge,m,bar,box,tube,iron,black}=k
  const r=rng((j+79)*25307),x=j*8.31,z=-49.85-r()*5.914
  const n=bridge?[2,3,1,2,0,1,2,3,3][j+4]:[1,1,2,1,0,1,1,2,1][j+4]
  if(!n){
    if(bridge){
      for(const u of [-1,1]){
        const a=u*5.432
        for(const q of [-1,1]){
          box(iron,a,3.516,-43+q*1.421,.221,7.024,.213,0,0,0,0x624638)
          box(m.wall,a,.541,-43+q*1.421,.638,1.211,.638)
          box(black,0,5.081,-43+q*1.412,11.73,.244,.138)
          box(black,0,7.174,-43+q*1.412,12.11,.131,.143)
          if(u<0)for(let l=-3;l<4;l++)for(const s of [-1,1]){
            bar(iron,l*1.586-.793,5.181,-43+q*1.441,l*1.586+.793,7.184,-43+q*1.441,.067,0x8b7661,true)
            bar(iron,l*1.586-.793,7.184,-43+q*1.437,l*1.586+.793,5.185,-43+q*1.437,.054,0x735d46,true)
            if(s===-1)box(black,l*1.586-.79,6.18,-43+q*1.428,.13,2.118,.111)
          }
        }
      }
      box(m.wall,0,5.199,-43,11.497,.149,3.087,0,0,0,0x76654f)
      for(let l=-3;l<=3;l++)box(iron,0,7.166-.024*l,-43+l*.524,11.765,.067,.581,.066,0,0,0x9f8a6a)
      for(let l=-3;l<=3;l++)tube(m.rust,0,5.507,-43+l*.351,.147,11.746,.128,0,0,PI*.5,0x857159)
    }
    return
  }
  const h=n*(bridge?3.916:3.173)+.514*r(),w=7.97,d=10.52,front=z+d*.5
  const ink=[0x845747,0xb59876,0xa1907a,0x908479][(j+4)%4]
  box(bridge?m.brick:m.plaster,x,h*.5-.268,z,w,h+.537,d,0,0,0,bridge?ink:0xc9b390)
  for(let side of [-1,1]){
    box(m.wall,x+side*(w*.5-.077),h*.494,front,.239,h,.39,0,0,0,0xb7a17d)
    bar(iron,x+side*3.337,.172,front+.324,x+side*3.337,h+.12,front+.32,.067,0x815748)
  }
  for(let a=0;a<n;a++){
    const u=h/n,y=a*u
    box(m.wall,x,y+.048,front,w+.178,.192,.538,0,0,0,0x96775e)
    for(let i=-1;i<=1;i++){
      const A=x+i*2.431
      box(black,A,y+u*.505,front+.024,1.946,u*.589,.117,0,0,0,r()<.21?0x656459:0x38403f)
      box(m.wall,A,y+.194*u,front+.178,2.081,.21,.447,0,0,0,0xac9171)
      for(let n=-1;n<=1;n++)box(iron,A+n*.462,y+u*.511,front+.112,.066,u*.607,.091,0,0,0,0x65543c)
      for(let s of [-1,1])box(iron,A,y+u*(.511+.106*s),front+.101,1.942,.047,.069)
      if(i===0||!bridge)continue
      for(let u=0;u<11;u++){
        const t=(u/10-.5)*PI
        box(m.brick,A+sin(t),y+2.981+.451*cos(t),front+.14,.197,.276,.228,0,0,-.44*t,0x9c8065)
      }
    }
  }
  box(m.wall,x,h-.052,front,w+.391,.271,.434,0,0,0,0xb09676)
  if(bridge){
    for(let i=0;i<3;i++){
      const Z=z-3.482+i*3.487,delta=(j+i)%4===1?.57:1
      box(m.wall,x,h+.936*delta,Z,w+.319,.168,3.923,Math.atan(.491*delta),0,0,0x57584f)
      box(black,x,h+.859*delta,Z-1.727,w-.04,1.67*delta,.146,0,0,0,0x283239)
      for(let b=-4;b<=4;b++){
        box(iron,x+.969*b,h+.825*delta,Z-1.759,.061,1.74*delta,.197)
        box(iron,x+.965*b,h+.612*delta,Z,.074,.079,3.849,Math.atan(.49*delta),0,0,0x73643f)
      }
    }
    if(j%3===1){
      for(const u of [-1,1])for(const t of [-1,1]){
        box(iron,x+u*1.252,h+1.76,z+t*1.252,.119,3.65,.143)
        bar(iron,x+u*1.252,h+.76,z+t*1.252,x-u*1.252,h+3.539,z+t*1.252,.04)
      }
      tube(m.wood,x,h+4.737,z,1.764,2.706,1.77,0,0,0,0x725843)
      for(let a=0;a<4;a++)tube(iron,x,h+3.531+.776*a,z,1.786,.08,1.786)
      tube(m.wall,x,h+6.191,z,1.993,.214,1.998)
    }
  }else{
    for(const side of [-1,1]){
      box(m.wall,x,h+.776,z+side*2.727,w+.523,.164,5.798,side*.318,0,0,0x575951)
      for(let i=0;i<32;i++)bar(m.wall,x-4.18+.267*i,h+1.768,z,x-4.18+.267*i,h-.015,z+side*5.522,.048,0x695f53)
    }
    box(m.wall,x,h+1.791,z,w+.943,.297,.241)
  }
}
