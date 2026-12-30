import * as T from '../vendor/three.module.js'

const {abs,cos,sin,PI,max,min,pow}=Math
const clamp=x=>min(1,max(0,x))
const rounded=x=>Math.sign(x)*pow(abs(x),.47)
const gauss=(d,w)=>Math.exp(-((d/w)**2))

// Three-axis sizing. The webbing is part of the pattern, so it moves with
// the rib cage instead of hovering in front of a thin man's shirt. Pin the
// neck, shoulder seams, weapon contact and the registration of the unit slip.
export function shapeUniform(geo){
  const xyz=geo.getAttribute('position').array
  const waist=new Float32Array(xyz.length),shoulder=new Float32Array(xyz.length)
  for(let i=0;i<xyz.length;i+=3){
    const x=xyz[i],y=xyz[i+1],z=xyz[i+2],u=abs(x)
    const pin=1-clamp((x-.011)*55)*clamp((y-.357)*34)*clamp(z*11)
    const gut=gauss(y-.187,.139)*clamp((y+.104)*12)*pin
    const ribs=gauss(y-.376,.108)*clamp((.526-y)*12)*pin
    waist[i]=x*.083*gut
    waist[i+2]=(.089*z+.01)*gut
    waist[i+1]=-.004*gut*clamp(z*13)
    shoulder[i]=x*ribs*(.06-.048*clamp((u-.124)*18))
    shoulder[i+1]=.006*ribs*clamp((u-.048)*15)
    shoulder[i+2]=z*ribs*.063
  }
  return [new T.BufferAttribute(waist,3),new T.BufferAttribute(shoulder,3)]
}

// Entire rucksack, top roll, keeper straps and hardware are baked with
// the shirt on startup. Neither the model nor the buckles add draw calls.
export function campaignPack(b,ally,id,trim){
  const web=ally?0x7d7357:[0x897957,0x746646,0x8c815f][id]
  const edge=ally?0x9a8d6d:0x9c8c6d,hide=0x483026
  const depth=.058+.004*id
  const base=-.159,offset=ally?0:.007*cos(id*2.85)
  const top=.437-.006*id
  function bag(color,cx,cy,cz,w,h,d,flap=false){
    const rows=flap?16:26
    const slices=Array.from({length:rows+1},(_,i)=>{
      const v=2*i/rows-1,r=1-.14*abs(v)**6
      return [h*v,w*r,d*(r-.19*v**4)]
    })
    b.loft(color,[cx,cy,cz],slices,44,null,(p,t,j)=>{
      const u=j/rows,v=2*u-1,f=clamp(-cos(t)*4)
      const x=rounded(sin(t)),z=rounded(cos(t))
      const ix=abs(x),under=gauss(ix-.54,.104)*f
      const crease=gauss(v+.63-.48*x,.089)+.7*gauss(v-.57+.31*x,.103)
      const tension=.003*sin(3*t+id+3*v)+.0016*sin(41*u+5*t)
      p.x=slices[j][1]*x+tension*x
      p.y-=.008*(1-x*x)+.004*x+.002*cos(4*t+id)
      p.z=slices[j][2]*z+tension*z+f*(.005*crease+.0045*under)
      if(flap)p.y-=.005*cos(3.9*x-.61*id)
      return .95-.27*under-.21*crease-.19*gauss(v+.91,.075)+.042*sin(t*7-v*14)
    })
  }
  bag(0x62583f,offset,.293,base,.14,.132,depth)
  bag(web,offset,.361,base-.035,.147,.072,.039,true)
  // Turned canvas lip and a loose fold under the flap.
  for(const [h,col,r] of [[.295,edge,.0022],[.302,web,.0014],[.175,0x675a43,.0033]]){
    let last
    for(let j=0;j<=28;j++){
      const u=j/14-1
      const p=[offset+u*.129,h-.006*(1-u*u)-.0035*u+.002*cos(7*u),h>.24?-.223+.008*u**4:base-depth+.006+.011*u**4]
      if(last)b.line(col,last,p,r)
      last=p
    }
  }
  // The blanket has volume and a recessed spiral end, with compression
  // underneath the two tiedowns and a raised seam on the outer turn.
  const length=.191-.004*id
  const spans=43
  const sections=Array.from({length:spans+1},(_,i)=>{
    const t=i/spans*2-1
    return [length*t,.065,.064]
  })
  b.loft(trim,[offset,top,base],sections,32,[0,0,-PI/2],(p,t,j)=>{
    const u=p.y/length
    const bind=gauss(abs(p.y)-.078,.017)
    const seam=gauss(t-4.16-.14*sin(2.7*u),.085)
    const ripples=.021*sin(6*t+id+u*5)+.012*cos(t*9-u*4)
    const w=1-.127*bind-.052*u**10+.052*seam+ripples
    p.x=p.x*w+.008*(1-u*u)
    p.y+=.0013*cos(t*3+.4*id)
    p.z=p.z*w-.008-.002*cos(t*4+u*3)
    return 1-.38*bind-.24*seam+.067*cos(t*7-u*2)+.042*cos(t*5+j*.78)
  })
  const roll=new T.Color(trim)
  for(const sign of [-1,1]){
    b.patch(73,5,(u,v)=>{
      const p=-u*PI*7.62
      const r=.003+.049*u+.008*v
      const w=.59+.47*sin(v*PI)+.18*v
      return [offset+sign*(length+.002+.0022*sin(v*PI)),top+sign*r*cos(p),base-.008+r*sin(p),roll.r*w,roll.g*w,roll.b*w]
    })
    const x=offset+sign*.078
    b.strap(hide,[[x,.176,-.111],[x,.163,-.172],[x,.178,base-depth-.002],[x,.246,base-depth-.009],
      [x,.297,-.232],[x,.381,-.239],[x,top-.014,-.232],[x,top+.037,-.218],
      [x,top+.065,-.171],[x,top+.042,-.12],[x,top-.016,-.105],[x,.331,-.103]],.023,.007,36)
    b.strap(0x533c2d,[[x,.346,-.239],[x,.311,-.242],[x,.254,-.238],[x+sign*.002,.242,-.236]],.018,.006,9)
    for(const side of [-1,1]){
      b.line(0xb49362,[x+side*.015,.299,-.243],[x+side*.015,.333,-.243],.0025)
      b.line(0x9b794f,[x-.015,.316+side*.017,-.243],[x+.015,.316+side*.017,-.243],.0025)
    }
    b.line(0xa18c65,[x,.305,-.245],[x+.003,.333,-.246],.0018)
    for(let i=0;i<4;i++)b.oval(i?0x291e16:0x9e8453,x,.253+.011*i,-.242,.0023,.0022,.0015)
  }
}
