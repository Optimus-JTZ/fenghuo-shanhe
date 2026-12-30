// Shared dimensions in the local frame of the service rifle model.
const {abs,sqrt,min,max,sin,cos,PI}=Math
const stations=[
  [.001,.021,.057,.065,-.015],[.042,.021,.054,.067,-.016],[.079,.020,.050,.069,-.016],
  [.115,.019,.048,.067,-.016],[.174,.019,.047,.058,-.011],[.215,.018,.043,.049,-.005],
  [.268,.018,.031,.039,0],[.333,.022,.027,.028,0],[.427,.026,.032,.02,0],
  [.52,.023,.031,.014,0],[.763,.022,.027,.011,0],[.97,.018,.021,.009,0]]
const saturate=x=>max(0,min(1,x))
export function fitting16(x,y,z,out){
  if(z<.10||z>.79){out[0]=x;out[1]=y;return 0}
  let j=1
  while(z>stations[j][0])j++
  const lo=stations[j-1],hi=stations[j],u=(z-lo[0])/(hi[0]-lo[0])
  const a=lo[1]+(hi[1]-lo[1])*u,b=lo[2]+(hi[2]-lo[2])*u
  const y0=-(lo[3]+(hi[3]-lo[3])*u),x0=lo[4]+(hi[4]-lo[4])*u
  let rx=(x-x0)/a,ry=(y-y0)/b,d=sqrt(rx*rx+ry*ry)
  let depth=(1-d)*min(a,b)
  // A thin, elastic contact skin. The falloff begins outside the stock
  // so the compressing flesh has a continuous tangent at the boundary.
  const margin=.00069/min(a,b)
  if(d<1+margin*4){
    const delta=1+margin-d
    const expansion=.5*(delta+sqrt(delta*delta+margin*margin*3))/(d||1)
    x+=a*rx*expansion;y+=b*ry*expansion
  }
  if(z>.314&&z<.428&&x>-.022&&x<.022&&y>-.004&&y<.019){
    const r=sqrt(x*x+(y-.003)**2)
    if(r<.0166&&r>.00001){x*=.0166/r;y=.003+(y-.003)*.0166/r}
  }
  out[0]=x;out[1]=y
  return depth
}

// Relax the skin against the stock and compress the contact tint where
// the finger presses the wood. Nail beds belong to the same vertices.
export function fitHand16(part){
  const p=part.p,v=[0,0]
  for(let i=0;i<p.length;i+=3){
    const depth=fitting16(p[i],p[i+1],p[i+2],v)
    p[i]=v[0];p[i+1]=v[1]
    if(depth>-.003){
      const pressure=saturate(.37+depth*90)
      part.c[i]*=1-.25*pressure
      part.c[i+1]*=1-.31*pressure
      part.c[i+2]*=1-.34*pressure
    }
  }
}

export function gunMetal16(g,stock,ally,end,grip){
  // Two-lobed rear tangent ramp, ladder, side stop and etched graduations.
  g.box(0x161a1d,0,.019,.466,.029,.011,.048)
  for(const s of [-1,1]){
    g.loft(0x423f37,[s*.013,.026,.489],[[-.026,.0036,.0038],[-.016,.0036,.0046],
      [-.005,.0037,.007],[.002,.0036,.008],[.025,.0038,.006],[.045,.0036,.0036]],16,[PI/2,0,0])
    for(let i=0;i<9;i++){
      const z=.472+.0074*i
      g.line(0x93886e,[s*.0161,.026,z],[s*.0161,.028+.0018*(i%3===0),z],.00037)
    }
    for(const z of [.263,.356,.429,.533,.762,end-.169]){
      const r=z>.52?.022:z>.347?.023:.019
      g.oval(0x353434,s*r,-.022,z,.0014,.0048,.0048,null,18)
      g.oval(0x8b8774,s*(r+.001),-.022,z,.00092,.0035,.0035,null,16)
      g.line(0x272423,[s*(r+.0021),-.019,z+.0011],[s*(r+.0021),-.025,z-.0011],.00053)
    }
    // Gently routed finger groove in each wooden side of the fore-end.
    const path=t=>[s*(.02245-.0028*t),-.019-.002*cos(t*PI),grip+.054+.122*t]
    g.strap(0x3b2419,[path(0),path(.23),path(.81),path(1)],.0021,.009,22)
  }
  for(const z of [.394,.411,.453]){
    g.loft(0x342f2d,[0,.002,z],[[-.005,.0164,.0164],[-.001,.0178,.0178],[.001,.0178,.0178],[.005,.0164,.0164]],22,[PI/2,0,0])
  }
  const stripe=ally?0x89765e:0x6f593d
  for(const side of [-1,1]){
    g.line(stripe,[side*.012,-.108,.107],[side*.007,-.118,.109],.0018)
    g.line(stripe,[side*.006,-.119,.107],[side*.011,-.118,.125],.0018)
  }
  // Sew the keeper where the sling starts, leaving the loose
  // leather itself free for the arm contact solve.
  for(const side of [-1,1]){
    g.oval(0x9b835b,side*.012,-.106,.097,.0022,.0022,.0027)
  }
}
