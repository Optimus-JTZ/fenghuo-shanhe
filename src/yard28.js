// Material yards extend past the fence. The running lines, passage beside
// the repair shops and the space between sheds are all on the playable side.
import {prop19} from './set19.js'
import {rng} from './materials.js'
const {sin,cos,PI,abs}=Math,H=PI*.5
export function perimeter28(k){
  const {m,box,put,tube,cable,chip}=k
  const random=rng(280933),r=(a,b)=>a+(b-a)*random()
  const brick=0x945c40,brown=0x5c4231,iron=0x4f514c,zinc=0x625e55
  function walls(x,base,side,n){
    for(let j=0;j<n;j++){
      const z=base+j*3.547
      box(m.brick,x,.967,z,.352,2.878,.395,0,0,0,brick)
      box(m.plaster,x,2.392,z,.431,.159,.487,0,0,0,0xbeaf95)
      box(m.brick,x,2.511,z,.237,.167,.317,0,0,0,0x724a30)
      if(j>=n-1)break
      const center=z+1.7735,bay=(j+1)%6===0
      box(m.brick,x,.116,center,.252,1.064,3.527,0,0,0,brick)
      box(m.plaster,x,.697,center,.32,.113,3.382,0,0,0,0xa39376)
      if(bay){
        box(m.brick,x,1.438,center,.187,1.376,3.302,0,0,0,0x855d46)
        box(m.plaster,x,2.163,center,.267,.103,3.294,0,0,0,0xa7836b)
      }else{
        for(let h of [.863,1.963])box(m.iron,x,h,center,.057,.053,3.335,0,0,0,0x555249)
        for(let i=0;i<21;i++){
          const Z=z+.239+.154*i
          tube(m.iron,x,1.433,Z,.012,1.413,.012,0,0,0,iron)
          if(!(i%3))box(m.iron,x,2.083,Z,.037,.083,.043,0,0,0,0x99805c)
        }
      }
      if(j%2===0)for(let i=0;i<15;i++){
        const X=x+side*r(.224,1.079),Z=z+r(.259,3.286),R=r(.038,.142)
        put(chip,m.rubble,X,r(.021,.086),Z,R,.069,R*1.422,r(0,H),r(-PI,PI),r(0,H),i%2?0x8e6246:0x886e5a)
      }
    }
  }
  walls(-35.335,-37.294,1,19)
  walls(32.964,-34.643,-1,19)
  for(const side of [-1,1]){
    const X=side<0?-45.821:43.57
    const tread=side<0?-39.08:37.624
    for(let i=0;i<111;i++){
       const Z=-46.5+i*.691
       box(m.wood,tread,.331,Z,2.617,.124,.219,0,r(-.018,.018),0,0x544434)
    }
    for(let j of [-1,1])box(m.iron,tread+j*.721,.456,-8.126,.114,.187,76.431,0,0,0,0x5a5752)
    for(let j=0;j<7;j++){
      const z=-39.61+j*10.383
      const h=5.334+1.86*(j%2)+r(-.29,.59)
      
      const x=X+side*4.511,a=X-.187*side
      box(m.brick,x,h*.5,z,8.917,h,10.284,0,0,0,j%3?0x86492e:0x9d6345)
      box(m.wall,a,h*.743,z,.331,.241,10.458,0,0,0,0xb1a384)
      for(const b of [-1,1]){
        const Z=z+b*2.282
        box(m.iron,a-side*.037,3.479,Z,.716,3.327,3.091,0,0,0,0x30333a)
        for(let l=0;l<6;l++){
          box(m.iron,a-.469*side,2.024+l*.572,Z,.044,.042,3.231,0,0,0,0x989182)
          box(m.iron,a-.475*side,3.523,Z-1.47+l*.586,.041,3.301,.056,0,0,0,0x8b8979)
        }
        box(m.plaster,a-.287*side,1.849,Z,.664,.173,3.622,0,0,0,0xa39a89)
        for(const v of [-4.839,0,4.839])box(m.brick,a-.148*side,h*.504,z+v,.643,h+.219,.452,0,0,0,0x714535)
        box(m.iron,x,h+.886,z+b*2.629,9.773,.154,5.609,b*.341,0,0,zinc)
        for(let i=0;i<13;i++){
           const Z=z+b*(i+.5)*.39
           box(m.brick,a-.084*side,h+.793-.064*i,Z,.341,1.725-.125*i,.41,0,0,0,0x79432c)
        }
      }
      if(j%2){
        const p=x+side*.377,L=12.482+r(.5,9.54)
        tube(m.brick,p,L*.48,z,1.133,L,.843,0,0,0,0x78503c)
        for(let i=0;i<8;i++)tube(m.iron,p,L*(.344+.087*i),z,1.171-i*.029,.109,1.15-i*.026,0,0,0,iron)
      }
    }
  }
  // Overhead feeds and guttering, behind the limit of the old coal yard.
  for(const s of [-1,1]){
    const x=s<0?-41.625:39.83
    for(let j=0;j<5;j++){
      const z=-34+15.3*j
      tube(m.wood,x,3.697,z,.126,8.331,.104,0,0,0,0x6c5840)
      for(let h of [7.027,7.617]){
        box(m.wood,x,h,z,2.633,.107,.124,0,0,0,brown)
        for(const u of [-1,1]){
          tube(m.iron,x+.992*u,h+.106,z,.053,.129,.054,0,0,0,0x8f8e71)
          if(j)cable(x+.992*u,h+.17,z,x+.992*u,h+.17,z-15.3,.49,.012)
        }
      }
    }
  }
  for(const s of [-1,1]){
    const x=7.67*s,z=15.968
    for(let k=-3;k<=3;k++){
      const b=x+k*.857
      box(m.wood,b,.662,z,.162,1.427,.178,0,0,.011*sin(k),brown)
      box(m.wood,b,.681,z+.04,.792,1.17,.114,0,0,0,0x735232)
      box(m.iron,b,1.277,z,.852,.063,.169,0,0,0,zinc)
    }
  }
}
// Released bodies are registered after the old checkpoint indices.
export function rollingStock28(ctx){
  const {site,addPart,rect}=ctx
  if(site.place!=='whRail18')return
  const mounted=[]
  function set(key,x,z,angle,scale=1,base=0,material='steel',early=false){
    const o=prop19(key),c=cos(angle),s=sin(angle)
    const w=scale*(abs(c)*o.w+abs(s)*o.d),d=scale*(abs(s)*o.w+abs(c)*o.d)
    const q=addPart(rect(x,base,z,w,(o.h-o.low)*scale,d),'furniture',material,material==='steel'?0x544e44:0x856044,material==='steel'?1.685:.817)
    q.model=key;q.mission28=true
    site.fabric.emit({x:x-(o.u*c+o.v*s)*scale,z:z-(o.v*c-o.u*s)*scale,c:1,s:0,angle:0},
       o.g,o.mat,0,base-o.low*scale,0,scale,scale,scale,0xf7ecdc,q,0,angle)
    ctx.claim.push([x,z,w/2,d/2])
    if(early)(site.transfer28??=[]).push(q)
    mounted.push(q)
    return q
  }
  set('bogie28',-23.8,-4.728,0,1,.279)
  set('bogie28',-23.8,-.541,0,1,.279)
  set('drivers28',-23.803,4.171,0,.931,.266)
  set('sleeper27',-20.264,-15.336,H,1,.01,'oak')
  set('sleeper27',-20.378,-18.178,H,.876,.014,'oak')
  set('casks27',-20.175,4.117,.164,1,0,'oak')
  set('railbox28',-20.154,5.862,-.167,1,0,'oak',true)
  set('sleeper27',-20.252,-27.488,H,.96,.001,'oak')
  set('piston27',-20.548,-25.156,-.068,.988,.008,'steel',true)
  site.repairStock28=mounted
}
