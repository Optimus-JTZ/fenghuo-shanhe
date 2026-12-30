import * as T from '../vendor/three.module.js'
const {min,max,PI,sin,cos,abs}=Math
const tau=2*PI
// Alternate work clothes for porters, shop staff and volunteer helpers.
// Coordinates local to the articulated chest. Leave room for the raised
// knee at the shallow end and for a passing hand outside the apron pocket.
export function apron27(b,id,close,woman){
  const col=woman?[0xa69d88,0xc2b9a2,0x887c6d][id]:[0x726253,0x83765a,0x716e65][id]
  const hem=woman?0x8d816c:0x4e4233
  const C=new T.Color(col)
  const shell=new Float32Array(91*134)
  for(let j=0;j<b.p.length;j+=3){
    const x=b.p[j],y=b.p[j+1],z=b.p[j+2]
    if(abs(x)>.221||y<-.11||y>.53||z<.036||z>.213)continue
    const row=Math.round((y+.115)*200),column=45+Math.round(x*200)
    const i=column+91*row
    shell[i]=max(shell[i],z)
  }
  function atSurface(x,y){
    let result=0
    const X=45+Math.round(x*200),Y=Math.round((y+.115)*200)
    for(let j=max(0,Y-7);j<=min(133,Y+7);j++)for(let i=max(0,X-5);i<=min(90,X+5);i++){
      result=max(result,shell[i+91*j]-.000453*(abs(Y-j)+abs(X-i)))
    }
    return result
  }
  function at(u,v){
    const a=u*2-1,upper=v**5
    const x=a*(.176-.075*upper+.011*cos(v*4.21))
    const y=-.173+v*.6+.0085*cos(9*a+id)*((1-v)**3)
    const z=max(atSurface(x,y)+.013,.171+.048*(1-v)**4-.043*a*a-.005*sin(v*4)-.011*upper)+.0038*cos(a*18+.7*sin(v*7))
    const tint=.758+.084*cos(21*a+v*2.9)+.062*sin(14*a-.5*v)+.146*v
    return [x,y,z,C.r*tint,C.g*tint,C.b*tint]
  }
  b.patch(close?41:13,close?24:9,at)
  for(const s of [-1,1]){
    const pt=t=>at(s>0?1:0,t).slice(0,3)
    const n=close?21:7
    for(let i=0;i<n;i++)b.line(hem,pt(i/n),pt((i+1)/n),.0034)
    const attach=pt(.973)
    attach[2]+=.007
    b.strap(col,[attach,[s*.098,.441,.167],[s*.121,.478,.137],[s*.124,.509,.083],[s*.121,.514,.041],[s*.126,.496,-.068],[s*.108,.441,-.128],[s*.069,.276,-.141],[-s*.131,.124,-.117]],.028,.008,close?28:12)
  }
  b.box(hem,.036,.133,.188,.119,.094,.017,[-.09,.17,.043],.139)
  for(let j=0;j<3;j++)b.line(j===0?0x714332:0xb39a69,[-.008+.021*j,.162,.191],[.006+.021*j,.231+.013*j,.194],.006)
  b.box(col,.037,.123,.197,.114,.079,.018,[-.09,.151,.045],.156)
  if(close)for(let j=0;j<14;j++){
    const x=-.011+j*.007
    b.line(0xe3d6bb,[x,.158,.211-x*.141],[x+.004,.158,.211-x*.141],.00078)
  }
}

// Compute the silhouette on horizontal sections of the fitted skull. Hair
// is seated on that surface in the same coordinates and is never animated
// by the separate, loose-fitting helmet motion.
function scalp27(geo){
  const P=geo.attributes.position.array,F=geo.index.array
  const N=96,M=44,R=new Float32Array(N*M),bottom=.056
  let ymax=0
  for(let i=1;i<P.length;i+=3)ymax=max(ymax,P[i])
  const dy=(ymax-bottom)/(M-1)
  function store(x,z,j){
    const v=Math.atan2(x,z+.009),k=(Math.round(v*N/tau)+N)%N+j*N
    R[k]=max(R[k],Math.sqrt(x*x+(z+.009)*(z+.009)))
  }
  for(let i=0;i<F.length;i+=3){
    const a=F[i]*3,b=F[i+1]*3,c=F[i+2]*3
    const y=max(P[a+1],P[b+1],P[c+1])
    if(y<bottom)continue
    const r=min(P[a+1],P[b+1],P[c+1])
    const hi=min(M-1,Math.floor((y-bottom)/dy))
    for(let j=max(0,Math.ceil((r-bottom)/dy));j<=hi;j++){
      const Y=j*dy+bottom
      let X,Z
      for(let k=0;k<3;k++){
        const h=k===0?a:k===1?b:c,l=k===0?b:k===1?c:a
        if((P[h+1]<Y)===(P[l+1]<Y))continue
        const f=(Y-P[h+1])/(P[l+1]-P[h+1])
        const x=P[h]+f*(P[l]-P[h]),z=P[h+2]+f*(P[l+2]-P[h+2])
        store(x,z,j)
        if(X!=null){
          const n=1+Math.floor(Math.hypot(x-X,z-Z)*1260)
          for(let t=1;t<n;t++)store(X+(x-X)*(t/n),Z+(z-Z)*(t/n),j)
        }
        X=x;Z=z
      }
    }
  }
  for(let j=0;j<M;j++){
    let total=0,n=0
    for(let i=0;i<N;i++)if(R[j*N+i]){total+=R[j*N+i];n++}
    for(let i=0;i<N;i++)if(!R[j*N+i]){
      let value=0
      for(let l=1;l<6&&!value;l++)value=max(R[j*N+(i+l)%N],R[j*N+(N+i-l)%N])
      R[j*N+i]=value||total/max(1,n)
    }
  }
  return (a,h)=>{
    const x=a*N/tau,i=Math.floor(x),u=x-i
    const v=min(M-1.0001,max(.0,(h-bottom)/dy)),j=Math.floor(v),f=v-j
    const A=(i+N*3)%N,B=(i+N*3+1)%N
    return (1-f)*((1-u)*R[j*N+A]+u*R[j*N+B])+f*((1-u)*R[j*N+N+A]+u*R[j*N+N+B])
  }
}
export function coiffure27(part,profile,id,close,head){
  const index=profile.portrait.index27,age=profile.age26,woman=profile.woman27
  const wrapped=woman?profile.smock27&&index%2===1:!profile.ward27&&index%4===0
  const hair=age>.827?0x4a4740:age>.652?0x2c2925:0x1a1717
  const fit=scalp27(head),n=close?56:18,mat=new T.Color(hair)
  const parting=.19*Math.sin(index*4.71)+.17
  const lower=a=>.105+.047*cos(a)+.009*cos(2*a)+.0021*sin(7*a+index)+.0011*sin(29*a+4)-.0025*Math.sin(a*3.23+.11*index)+.008*age
  function position(a,t,layer=0){
    const r=Math.max(0,Math.min(t,1))
    const s=r*(2-r)
    const y=lower(a)*(1-s)+.214*s
    const theta=a+.36*s*sin(a-parting)+.03*sin(4*a+.003*index)*s
    const bulk=woman?.0136:.0086
    const rise=Math.min(1,r*12)
    let radius=fit(theta,y)
    radius+=(bulk+.00061*sin(101*a+11*r)+.00049*sin(79*a-7*r))*rise*(1-.654*s)
    radius+=layer*(1-.61*s)
    radius=max(radius,.092*Math.sqrt(max(0,1-((y-.118)/.102)**2))*(1-.153*cos(2*theta+PI))*.876*rise*(.77+.26*s))
    radius*=Math.sqrt(max(.0001,1-r**11))
    const Y=y+(.004+bulk*.44+layer)*s
    return [radius*sin(theta)+.004*sin(a*.5+.9)*s*(1-r**6),Y,radius*cos(theta)-.009]
  }
  part.patch(close?139:49,n,(u,t)=>{
    const a=u*tau,k=.46+.59*t+.32*sin(141*a+4*t)+.21*sin(66*a-5*t)
    const v=position(a,t)
    return [...v,mat.r*k,mat.g*k,mat.b*k]
  })
  if(close){
    for(let j=0;j<282;j++){
      const a=tau*j/282+sin(j*7.63)*.006
      const end=.22+.217*(.5+.5*cos(j*7.32))
      const tone=.67+.233*sin(j*3)+.321*cos(j*1.57)
      part.patch(1,8,(v,t)=>{
        const b=a+(.0021+.003*sin(j*87))*sin(PI*t)+.0035*(v-.5)*(1-t)
        const pt=position(b,t*end,.00077)
        pt[1]-=(.002+.002*cos(11*a+j*3.17))*(1-t)**4
        return [...pt,mat.r*tone,mat.g*tone,mat.b*tone]
      })
    }
  }
  if(woman){
    part.oval(hair,.009,.077,-.114,.059,.055,.051,[-.26,.093,.132],close?41:15)
    for(let k=0;k<4;k++){
      const pt=i=>[.009+.048*sin(i*tau/n),.078+.043*cos(i*tau/n),-.132-k*.004+.009*sin(2*i*tau/n)]
      for(let j=0;j<n;j++)part.line(k%2?hair:0x332e29,pt(j),pt(j+1),.0054)
    }
    part.line(0x8a6143,[-.054,.063,-.137],[.06,.094,-.146],.004)
  }
  if(wrapped){
    const shade=woman?0xd0c7b2:[0x685e49,0x8b8778,0x434a53][id]
    const v=new T.Color(shade)
    part.patch(close?88:32,close?33:12,(u,t)=>{
      const a=tau*u,crease=cos(33*u+3*t+id)+.46*cos(95*u-4*t)+.667*sin(31*t+.92*sin(a))
      const start=.093+.031*cos(a)
      const [x,y,z]=position(a,start+(1-start)*t,.0048+.0016*crease)
      const f=.894+.123*t+.122*crease
      return [x,y+.001*crease,z,v.r*f,v.g*f,v.b*f]
    })
    for(const s of [-1,1]){
      part.oval(shade,s*.021,.086,-.128,.034,.026,.024,[0,0,s*.328],close?30:10)
      part.strap(shade,[[s*.014,.084,-.146],[s*.028,.067,-.166],[s*.053,.022,-.164],[s*.059,-.034,-.139]],.042,.008,close?13:5)
    }
  }
  return part.finish()
}
