import * as T from '../vendor/three.module.js'
import {earPoints,earIndex} from './pinna15.js'
const {sin,cos,exp,abs,max,min,PI}=Math
const sat=n=>min(1,max(0,n))
const spot=(x,w)=>exp(-x*x/(w*w))
const values=[-1,1]

// Seating on the individual's head is important for the angular straps.
// Do this once per registered head. The left and right ears share topology
// but their forwards tilt, size, upper curl and cartilage tint differ.
export function detailEar(h,s,w,skin,id,ally,withStrap=true){
  const base=h.p.length/3
  const roll=s*.045*(id-1)+.011,d=(1+.05*cos(id*4+s))*.001
  for(let i=0;i<earPoints.length;i+=4){
    const x=earPoints[i]/256,y=earPoints[i+1]/256,z=earPoints[i+2]/256,level=earPoints[i+3]/255
    const px=s*(.076*w+x*d+.0027),py=.091+(y*cos(roll)-z*sin(roll))*d,pz=.004+(z*cos(roll)+y*sin(roll))*d
    const rim=sat((x-4)*.12)
    h.p.push(px,py,pz)
    h.uv.push(.42+s*z*.0048,.26+y*.0063)
    h.c.push(skin.r*(.43+.75*level+.073*rim),skin.g*(.21+.79*level),skin.b*(.24+.74*level))
  }
  for(let i=0;i<earIndex.length;i+=3){
    h.ix.push(base+earIndex[i],base+earIndex[i+(s>0?1:2)],base+earIndex[i+(s>0?2:1)])
  }
  if(!withStrap)return
  // Pivot, D-ring, leather tail and rear retaining strap. The two leather
  // strips converge BELOW the lobule rather than cutting across the ear.
  const brown=ally?0x493225:0x64432b
  const at=(x,y,z)=>[s*x*w,y,z]
  const keeper=[at(.078,.143,-.047),at(.081,.111,-.039),at(.077,.076,-.023),
    at(.075,.054,.006),at(.074,.045,.032),at(.072,.04,.044)]
  const line=(pts,x,y,z)=>pts.map(([a,b,c])=>[a+x*s,b+y,c+z])
  h.strap(brown,keeper,.008,.011,27)
  h.strap(0x967055,line(keeper,.0036,0,.0021),.0011,.00093,21)
  h.strap(0x735037,line(keeper,.0033,-.0026,-.002),.0009,.00085,21)
  const frame=[at(.082,.119,.027),at(.083,.105,.034),at(.084,.097,.035)]
  h.strap(0x534234,frame,.007,.012,7)
  for(const n of values){
    h.line(0x8c724c,at(.087,.099,.033+n*.007),at(.087,.113,.033+n*.007),.00147)
    h.line(0xb39970,at(.087,.106+n*.007,.026),at(.087,.106+n*.007,.040),.00142)
  }
  const path=[at(.083,.135,.03),at(.084,.099,.035),at(.081,.079,.04),
    at(.072,.052,.043),at(.064,.034,.047),at(.048,.016,.061),at(.029,.008,.069),at(.014,.005,.071)]
  h.strap(brown,path,.0108,.0127,35)
  for(const n of values)h.strap(n<0?0x291c13:0x91705a,line(path,.005,n*.0002,n*.0045),.00071,.001,30)
  const loc=(dy,dz)=>at(.0815+dy*.187,.065+dy,.042+dz-dy*.106)
  for(const n of values){
    h.line(0x967a52,loc(-.009,n*.008),loc(.009,n*.008),.00133)
    h.line(0xa6885e,loc(n*.009,-.008),loc(n*.009,.008),.00144)
  }
  h.line(0xb59c74,loc(-.009,0),loc(.002,0),.00126)
  h.oval(0xb39a72,...loc(.001,0),.00161,.0021,.0021)
  for(let j=0;j<3;j++)h.oval(0x1e150f,...loc(.013+.006*j,0),.0014,.00185,.00148)
  const tail=[loc(.003,0),loc(-.004,.004),loc(-.013,.006),loc(-.023,.002),loc(-.027,0)]
  h.strap(0x644534,tail,.0035,.011,12)
  h.strap(0x987656,line(tail,.0018,0,.0038),.00059,.00059,11)
}
export function helmetDetail(h,ally,id,hat){
  for(const s of values){
    // Rolled edge return and the riveted leather suspension just inside.
    h.loft(0x38291e,[s*.079,.139,.038],[[-.013,.004,.008],[-.009,.007,.01],[.022,.008,.012]],16,[0,s*.12,-s*.19])

  }
}

export function thumbDetails(part,left,grip,skin){
  const nail=new T.Color(skin).lerp(new T.Color(0xd6ac91),.61)
  const patch=(X,Y,Z,r,t,sign,orient)=>{
    part.patch(16,9,(u,v)=>{
      const x=u*2-1,y=v*2-1
      const j=.99-.15*abs(y)**3,arc=1-x*x
      const shade=1-.32*spot(abs(x)-.91,.17)-.21*spot(y+.88,.097)+.22*spot(y-.69,.184)
      const l=.0014*arc+.00081*cos(y*PI*.5)
      const z=Z+t*y-.0012*abs(x)**3
      return [X+sign*(l-.0028*abs(x)**1.4)+orient*(z-Z),Y+sign*x*r*j,z,
              nail.r*shade,nail.g*shade,nail.b*shade]
    })
  }
  if(!left)patch(-.0376,-.0386,.345,.0048,.0069,-1,.321)
  else for(let j=0;j<4;j++){
    const y=[0,-1,-4,-13][j]*.001
    const x=-.0315+.0004*j
    const z=.031-.0196*j+grip
    // Short nails visible on the fore-end; dirt remains under the free edge.
    part.patch(14,8,(u,v)=>{
      const k=2*u-1,t=2*v-1
      const shade=.81-.21*spot(abs(k)-.9,.21)-.14*spot(t+.79,.18)+.16*spot(t-.63,.28)
      return [x+t*.004+.0017*k*k,y-.006+t*.006-.0018*abs(k)**3,z-.004+.0051*k*(1-.133*t*t),
        nail.r*shade,nail.g*shade,nail.b*shade]
    })
  }
}

export function waistKit(b,ally,id){
  // The musette is a five panel pouch with a piped gusset and tension
  // pleats directly below its keeper. Hangs at the belt, not the hip bone.
  const web=ally?0x807151:0x65502f, edge=ally?0x9b8766:0x7c6948
  const hide=0x45312a
  const offset=-.008*(id-1)
  const rows=28,outline=Array.from({length:rows+1},(_,j)=>{
    const t=j/14-1,r=1-.21*t**8
    return [.091*t,.044*r,.083*r]
  })
  b.loft(web,[-.194,.006,-.07+offset],outline,42,[-.11,.08,-.15],(p,t,j)=>{
    const y=j/14-1,uv=sin(t),s=cos(t)
    const d=Math.sign(s)*abs(s)**.563
    const f=spot(abs(d)-.59,.093),g=spot(d+.17+.39*y,.128)
    const wear=.0029*sin(t*7+2.5*y)+.001*f+.0017*cos(6*t-y*9)
    p.x=Math.sign(uv)*(abs(uv)**.451*outline[j][1]+wear-.0047*g-.0048*f)
    p.z=d*outline[j][2]
    p.y+=.005*sin(2*t+.66*y)
    return (.92+.081*sin(y*9+7*t)-.35*f-.21*g)*(1-.39*spot(y-.45,.16))
  })
  const flap=new T.Color(edge)
  const map=(u,v)=>{
    const t=2*u-1
    const dy=.064*v-.018*(1-v)*cos(t*1.89)+.004*sin(v*PI)
    return [-.244+.018*t**4+.007*v-.004*cos(v*PI)+.002*sin(9*t),.034+dy+.002*sin(7*t),t*.08-.067+offset]
  }
  b.patch(22,10,(u,v)=>{
    const point=map(u,v)
    const border=min(u,v,1-u,1-v),a=.88+.11*cos(u*29+v*4)-.35*spot(border-.077,.03)
    return [...point,flap.r*a,flap.g*a,flap.b*a]
  })
  for(let j=0;j<24;j++){
    b.line(web,map(j/24,0),map((j+1)/24,0),.0019)
    b.line(0xc2a373,map(j/24,.073),map((j+.42)/24,.073),.00057)
  }
  b.loft(web,[-.197,.084,-.074+offset],[[-.021,.038,.083],[.004,.049,.082],[.015,.048,.08],[.019,.039,.067]],26,[-.081,.06,-.09])
  for(const side of values){
    const z=-.072+offset+side*.048
    const band=[[ -.227,-.066,z+.006],[-.24,-.009,z],[ -.249,.026,z+.002],[ -.24,.084,z],[ -.216,.102,z],[ -.169,.094,z],[ -.144,.11,z]]
    b.strap(hide,band,.005,.016,15)
    for(const n of values){
      const at=(y,v)=>[-.249-.111*y,.012+y,z+v]
      b.line(0x8a714e,at(.012*n,-.012),at(.012*n,.012),.0023)
      b.line(0xab9469,at(-.012,.012*n),at(.012,.012*n),.0021)
    }
    b.oval(0xa68f61,-.25,.013,z,.0023,.004,.004)
  }
  const center=[.177,.007,-.079]
  const tilt=[-.151,.22,.158]
  const body=[
    [-.092,.029,.054,0,.49],[-.088,.042,.074],[-.078,.046,.081],[-.068,.047,.083],[-.057,.045,.081],[-.049,.046,.082],
    [.001,.046,.083],[.037,.045,.081],[.055,.042,.077],[.07,.036,.062],[.078,.031,.046],[.082,.021,.026]]
  b.loft(ally?0x655d4b:0x675d3f,center,body,32,tilt,(p,t,j)=>{
    const d=spot(sin(t),.083)
    p.x*=1-.013*sin(t*11+14*p.y)+.049*d
    return 1-.36*d-.19*spot(p.y-.034,.011)+.084*sin(j*.79+t*5)
  })
  b.loft(0x49413a,[.164,.091,-.093],[[-.003,.023,.024],[.009,.017,.018],[.011,.022,.023],[.016,.023,.023],[.019,.017,.018]],24,tilt)
  b.loft(0x9d794f,[.161,.113,-.096],[[-.011,.016,.016],[.008,.017,.017],[.01,.014,.014]],23,tilt)
  b.loft(0x4a3528,center,[[.014,.051,.086],[.017,.053,.088],[.035,.051,.089],[.037,.05,.087]],36,tilt)
  for(const s of values){
    const z=-.081+s*.042
    const band=[[.162,.104,-.099],[.204,.07,z],[.219,.029,z],[.222,-.041,z+.009],[.206,-.075,z+.011],[.178,-.086,z],[.151,-.073,z],[.139,.035,z],[.135,.124,z]]
    b.strap(0x56432c,band,.009,.018,21)
    b.oval(0x91774d,.223,.031,z,.003,.0047,.0044)
    b.line(edge,[.161,.121,-.093],[.176,.114,-.091+.015*s],.0014)
  }
}
export function shoulderRoll(b,ally,id){
  // Knotted spare cotton draped close around the left clavicle. Maintain
  // the receiver-side shoulder and the reading pocket clear of the folds.
  if(id===2){
    const tint=ally?0x7b7965:0x796143
    const path=[[.111,.342,-.102],[.117,.418,-.091],[.128,.491,-.046],[.146,.513,.003],
      [.158,.488,.069],[.161,.441,.122],[.151,.392,.165],[.148,.337,.167],[.141,.293,.148]]
    for(let j=0;j<3;j++)b.strap(tint,path.map(([x,y,z],k)=>[x+j*.007+.004*sin(k*2+j),y+.004*j,z+.004*j-.003*cos(k)]),.033,.013,25)
    b.loft(0x615744,[.156,.338,.17],[[-.007,.026,.02],[.007,.026,.021]],21,[0,0,-.31])
    for(let i=0;i<16;i++){
      const x=.129+i*.0023,y=.298+.003*sin(i*4)
      b.line(0x807a67,[x,y,.155],[x+.0024,y-.012-.005*cos(4*i),.145],.00087)
    }
  }
  for(const sign of values){
    const between=(u,v)=>[sign*(.09+.098*u),.53-.043*u+.0054*sin(PI*u)+.001*u*v,.023*v-.004]
    const col=new T.Color(ally?0x4c5d62:0x6c603e)
    b.strap(ally?0x434d57:0x746645,[between(.973,-.95),between(.492,-1),between(.102,-1)],.0037,.0064,16)
    b.box(ally?0x4a565e:0x695b44,sign*.136,.503,-.004,.105,.018,.047,[0,0,-sign*.392])
    b.patch(14,6,(u,v)=>{
      const p=between(sign<0?u:1-u,2*v-1)
      const light=.82+.19*sin(PI*v)+.064*sin(PI*u*3)-.28*spot(abs(v-.5)-.387,.071)
      return [...p,col.r*light,col.g*light,col.b*light]
    })
    for(let k=0;k<14;k++)for(const v of values)b.line(0x9b8a6b,between(k/14,v*.83),between((k+.58)/14,v*.83),.00058)
    b.oval(0x513e30,...between(.133,0),.008,.0028,.008,[0,0,-sign*.391],18)
    const pt=between(.133,0);pt[1]+=.00157
    b.oval(0x98805a,...pt,.0065,.0023,.0065,[0,0,-sign*.391],18)
  }
}
export function dressCuff(fore,coat,trim,id){
  const tau=2*PI
  for(const y of [.225,.257]){
    const r=y<.24?.055:.050
    for(let j=0;j<39;j++){
      const a=j*tau/39,x=.0013*sin(3*a+.5*id)
      fore.line(j%5?0x897b61:0x82745d,[r*sin(a),y+x,r*cos(a)],
        [r*sin(a+.094),y+x+.00023,r*cos(a+.094)],.00049)
    }
  }
  const repair=new T.Color(id===0?0x63706b:id===1?0x87785f:trim)
  const y=.234
  fore.patch(16,5,(u,v)=>{
    const a=.65+1.37*u,j=(v-.5)*.029
    const d=.053-.14*j+.0013*sin(u*13+v)
    const s=.85-.31*spot(abs(j)-.011,.0016)
    return [d*sin(a),y+j+.004*sin(u*3.3),d*cos(a),s*repair.r,s*repair.g,s*repair.b]
  })
  fore.oval(0x503b27,.055,.239,.008,.0044,.0091,.0091,[0,-.17,0],26)
  fore.oval(0x977a54,.0578,.239,.008,.0028,.0072,.0071,[0,-.17,0],24)
  for(const s of values){
    fore.oval(0x241e16,.0603,.239+s*.002,.009,.00066,.00135,.00117)
    fore.line(0x99896f,[.0604,.237,.0085],[.0604,.241,.0096],.00047)
  }
}
