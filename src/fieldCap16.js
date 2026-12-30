import * as T from '../vendor/three.module.js'
const {sin,cos,abs,PI,min,max}=Math
const tau=2*PI
const gauss=(d,w)=>Math.exp(-d*d/(w*w))
const clamp=v=>Math.max(0,Math.min(v,1))
const caches=new WeakMap()

// Two separate cloth patterns. The side fold continues under the crown,
// with an actual lined visor and a small shadow just above the brow.
export function softCap16(part,year,id,close,opposing=false){
  const river=year>=1948&&!opposing
  const shell=river?0x998956:0x536373,edge=river?0xb9a175:0x778898
  const brim=river?0x928353:0x4d5a68
  const hem=river?0x665633:0x394049
  const rows=close?34:9
  const pattern=Array.from({length:rows+1},(_,i)=>{
    const s=i/rows,fall=Math.pow(s,7)
    const bend=Math.pow(1-s,1.8)
    const y=.132+.102*s+.007*river
    const rx=.1+.013*sin(PI*s)-.095*fall-.006*bend
    return [y,rx,rx*1.154-.01*fall,.007-.014*s,.79+.23*s]
  })
  part.loft(shell,[0,0,0],pattern,close?104:36,null,(p,t,j)=>{
    const s=j/rows
    const crease=(.0034*gauss(s-.64-.079*sin(5*t),.054)+.0018*gauss(s-.55-.057*cos(3*t),.043))
    const fold=.0033*sin(4*t+id+5*s)+.0014*sin(13*t-6*s)
    const crown=.8*gauss(s-.71,.31)
    const facet=.0044*gauss(s-.666,.42)*cos(t*8+PI)
    const d=(facet+fold*.62-crease)*crown*(1-s*s*s)
    p.x+=d*sin(t)-s*.005
    p.z+=d*cos(t)+.009*cos(t)*Math.sin(PI*s)
    p.y+=(.011*cos(t)+.0017*sin(t*4+id)-.004*s*sin(t+.47*id))*(1-s**4)-.0019*s*s
    if(river)p.y+=.009*gauss(s-.56,.32)*cos(t)*(1-s**4)
    return 1-.36*crease/.004-.12*gauss(s-.203,.08)+.053*sin(8*t-5*s)+.087*cos(4*t+s)
  })
  part.loft(shell,[-.005,river?.238:.231,-.007],[[-.013,.024,.024],[.001,.011,.011],[.002,.004,.004],[.003,.00014,.00014]],close?40:12)
  const tint=new T.Color(brim)
  const pt=(u,v)=>{
    const x=2*u-1,lip=1-.88*x*x
    return [.097*x*(.93+.07*v),.156+.006*river-.011*x*x-.023*v*lip+.0011*cos(x*5+id),
      .116-.077*x*x+(river?.061:.053)*lip*v]
  }
  for(const side of [1,-1]){
    part.patch(close?64:22,close?8:3,(u,v)=>{
      const [x,y,z]=pt(side===1?1-u:u,v)
      const tone=(side>0?1:.49)*(.88+.08*cos(6*u)+.09*v-.21*gauss(v-.85,.04))
      return [x,y+.0025*side,z,tint.r*tone,tint.g*tone,tint.b*tone]
    })
  }
  for(let i=0,l=close?51:17;i<l;i++){
    part.line(hem,pt(i/l,1),pt((i+1)/l,1),.003)
    if(close){
      const a=pt(i/l,.91),b=pt((i+.58)/l,.91)
      a[1]+=.00276;b[1]+=.00276
      part.line(edge,a,b,.00062)
    }
  }
  const band=[[.127,.094,.104,0,.35],[.13,.1,.113],[.133,.103,.118],[.155,.106,.122],[.16,.106,.122],[.161,.103,.116]]
  part.loft(brim,[0,river?.004:0,.004],band,close?96:32,null,(p,t)=>{
    p.y+=.011*cos(t)+.0014*sin(t*4+id)
    return 1+.1*sin(8*t)-.21*gauss(p.y-.136,.002)
  })
  for(const side of [-1,1]){
    part.oval(hem,side*.089,.154,.061,.009,.011,.007,[0,side*.42,0],close?22:9)
    part.oval(river?0x6a6246:0x948468,side*.093,.154,.064,.007,.008,.005,[0,side*.42,0],close?18:7)
    if(close){
      for(let i=0;i<29;i++){
        const top=t=>[.106*sin(t*side),.158+.004*river+.011*cos(t)+.0014*sin(t*4*side+id),.004+.123*cos(t)]
        part.line(edge,top(i*.104),top((i+.61)*.104),.0008)
      }
    }
  }
  if(opposing){
    // Embossed copper edging, blue enamel and twelve white rays. The cap
    // frame follows the tilt of the brow and the badge sits on the band.
    const disc=(radius,z,hex,rays=false)=>{
      const c=new T.Color(hex)
      part.patch(rays?24:(close?48:24),close?5:2,(u,v)=>{
        const a=u*tau,r=radius*v*(rays?.71+.29*cos(12*a):1)
        const y=cos(a)*r,light=.93+.09*sin(9*a)*v+.23*(1-v*v)
        return [sin(a)*r,.188+y,z+y*.22-.00049*v*v,c.r*light,c.g*light,c.b*light]
      })
    }
    part.oval(0x796647,0,.188,.1345,.0156,.0155,.006,[.216,0,0],close?36:14)
    disc(.0151,.1442,0xa6946a)
    disc(.0141,.14448,0x23436f)
    disc(.0128,.14487,0xcfcbb7,true)
    disc(.0069,.14516,0x263c5d)
    disc(.0058,.14542,0xe1dfd2)
  }else if(river&&year===1949){
    const xy=(i,z)=>{
      const t=tau*i/10,r=i%2?.009:.022
      return [sin(t)*r,.196+cos(t)*r,z]
    }
    const col=new T.Color(0xc32b22)
    for(let i=0;i<10;i++){
      part.line(0xb38145,xy(i,.143),xy(i+1,.143),.0016)
      part.patch(1,1,(u,v)=>{
        const a=xy(i+u,.143),tone=1.09+.25*sin(2.19*i)
        return [a[0]*v,.196+v*(a[1]-.196),.147-v*.004,col.r*tone,col.g*tone,col.b*tone]
      })
    }
  }
  return part.finish()
}

// Share the original cloth topology, UVs, and crease morphs. Use a
// separate vertex colour attribute so era switches never stain 1937.
export function dyedCoat16(source,year){
  let bank=caches.get(source)
  if(!bank)caches.set(source,bank=new Map())
  if(bank.has(year))return bank.get(year)
  const g=new T.BufferGeometry()
  for(const [name,attr] of Object.entries(source.attributes))g.setAttribute(name,name==='color'?attr.clone():attr)
  const p=source.attributes.position.array,c=g.attributes.color.array
  if(source.userData.slip){
    const [start,end]=source.userData.slip,i=source.index.array,active=new i.constructor(i.length-(end-start))
    active.set(i.subarray(0,start));active.set(i.subarray(end),start)
    g.setIndex(new T.BufferAttribute(active,1))
  }else g.setIndex(source.index)
  g.morphTargetsRelative=source.morphTargetsRelative;g.morphAttributes=source.morphAttributes
  const warm=year>=1948
  if(year!==1938)for(let i=0;i<c.length;i+=3){
    const r=c[i],m=c[i+1],b=c[i+2]
    const blue=b>r*.92&&b>m*.72
    const buttons=p[i+1]>.505&&p[i+2]>.035&&r>1.9*m
    if(blue||buttons){
      const l=.262*r+.64*m+.098*b
      const autumn=year===1940,winter=year===1948
      c[i]=l*(winter?1.36:warm?1.766:autumn?.97:.74)
      c[i+1]=l*(winter?1.11:warm?1.32:autumn?1.01:.97)
      c[i+2]=l*(winter?.69:warm?.604:autumn?1.03:1.19)
    }
  }
  g.userData={...source.userData};g.computeBoundingSphere()
  bank.set(year,g)
  return g
}
