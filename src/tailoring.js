// Garment patterns in metres. All inputs stay in the rig's local bind space.
import * as T from '../vendor/three.module.js'
const {max,min,abs,sin,cos,pow,sqrt,exp,PI}=Math
const clamp=(x,lo=0,hi=1)=>max(lo,min(x,hi))
const sq=x=>x*x
const gusset=(t,w)=>exp(-sq(t/w))
const soft=t=>t*t*(3-2*t)
const TAU=2*PI

// Interpolated horizontal garment cuts. A signed-power ellipse flattens the
// chest subtly, as fabric bridges the sternum rather than clinging to it.
function curve(sections,y){
  let i=0
  while(i<sections.length-2&&sections[i+1][0]<y)i++
  let a=sections[max(0,i-1)],b=sections[i],c=sections[i+1],d=sections[min(sections.length-1,i+2)]
  let t=clamp((y-b[0])/(c[0]-b[0])),s=1-t
  return [1,2,3,4].map(j=>{
    const v0=j===4?1:0
    const w=b[j]??v0,x=c[j]??v0
    return w+(x-w)*soft(t)+.5*t*s*((x-(a[j]??v0))*s-( (d[j]??v0)-w )*t)
  })
}
function fold(d,w){
  const t=d/w
  if(abs(t)>4)return 0
  return -.91*exp(-sq(t)*1.52)+.71*exp(-sq(t-1.26)*.78)+.28*exp(-sq(t+1.29)*1.26)
}
const clothPigment=(col,x,y,z,hem,lum,dust)=>{
  const buildup=clamp(.57*sin(x*31+y*24-z*21)+.19*cos(y*123-x*46)+.31*sin(z*76+x*18-y*53)+.19*sin(z*182+y*177))
  const stain=clamp((buildup-.34)*1.6)*(.16+hem*.35)
  const old=clamp(hem*(.039+.175*dust)+.11*stain)
  const v=lum*(1-.54*stain)
  return [
    (col.r*(1-old)+.225*old)*v,
    (col.g*(1-old)+.161*old)*v,
    (col.b*(1-old)+.094*old)*v
  ]
}
function insert(b,x,y,z,c,u,v){
  b.p.push(x,y,z);b.c.push(...c);b.uv.push(u,v)
}
function stitchRings(b,n,offset,i,j){
  if(!j)return
  const a=offset+(j-1)*n+i,c=offset+(j-1)*n+(i+1)%n
  b.ix.push(a,c,a+n,c,c+n,a+n)
}
const section=[
  [-.086,.194,.139,.008,.49],[-.081,.2,.143,.008,.91],[-.067,.196,.14,.006],
  [-.028,.19,.134,.005],[.036,.182,.122,.006],[.08,.163,.11,0,.68],[.139,.161,.104,0,.64],
  [.163,.169,.115,0,.95],[.201,.164,.115,.002],[.257,.171,.12,.003],[.307,.182,.129,.006],
  [.366,.191,.134,.008],[.406,.201,.13,.006],[.451,.206,.115,.001],[.471,.202,.108,.001],
  [.489,.177,.094],[.513,.142,.078,0,.93],[.529,.097,.067,0,.66],[.541,.072,.053,0,.5]
]
export function tunic(b,coat,id,ally){
  const col=new T.Color(coat), seed=id*1.21+(ally?.4:1.82)
  const fit=[.997,.958,1.026][id]
  const n=84, rows=112
  for(let j=0;j<=rows;j++){
    const y=-.086+.627*j/rows
    const [radius,depth,oz,shade]=curve(section,y)
    for(let i=0;i<n;i++){
      const a=TAU*i/n,s=sin(a),c=cos(a),f=clamp(c*3),side=Math.sign(s)||1
      const x=Math.sign(s)*pow(abs(s),.945)*radius*fit
      const z=Math.sign(c)*pow(abs(c),.77)*depth+oz
      const u=abs(x), flap=clamp((.09-y)/.142), chest=clamp((y-.11)/.1)*clamp((.517-y)/.084)
      const cuff=clamp((u-.081)/.088)
      // Inward pulls from the belt, diagonal lacing and armpits. Relief fades
      // toward each fixed stitch line and follows the weight of the rifle.
      const force=sin(4*a+.9*seed)*.0045+sin(a*8+seed+.8*cos(5*a))*.003
      const axis=y+.008*sin(3*a+seed)+.006*cos(5*a+1.4*y)
      const rising=u-.049-.24*(y-.17)
      const diagonal=side>0?.16:-.33
      let pleat=.83*fold(axis-.152-.038*u,.008)+.63*fold(axis-.19+diagonal*u,.009)
        +.84*fold(axis-.207-.9*u,.013)*cuff+.55*fold(rising,.013)*f*chest
        +.74*fold(axis-.317-.61*u,.011)*cuff+.49*fold(axis-.499+.56*u,.014)*chest
        +.55*fold(axis-.396+.71*u,.013)*cuff
        +.67*fold(y-.468+.48*u-.01*sin(a*3),.008)*f
        +.53*fold(axis-.468+.21*x,.009)*f
        +.29*fold(axis-.335+.38*x,.012)*f
        +.43*fold(axis-.254+.28*u,.011)*f
        +.57*fold(axis-.419+.051*cos(3*a+.8),.012)*chest*cuff
      pleat+=.47*fold(u-.119-.018*sin(7*y+seed),.014)*flap
        +.42*fold(u-.072+.06*y,.007)*flap +.45*fold(axis+.039+.194*x,.009)*flap
      if(c<0)pleat+=.43*fold(axis-.249-.63*u,.012)*chest+.82*fold(axis-.391+.29*u,.016)
      const fine=sin(34*x+47*z+3*seed+y*92)+.46*cos(232*y-47*x+5*sin(a*6))+ .39*cos(a*16+62*y)
      let drape=force*(.38+flap)+.0088*pleat+.00109*fine+.0019*cos(7*a+y*17)
      // Concave valleys beneath the harness are sewn into the cut, not dark painted bands.
      const sling=gusset(u-.096-(y-.18)*.16,.023)
      const cross=gusset(x+.134-(y-.15)*.94,.027)
      drape-=f*chest*(.0056*sling+.0052*cross)
      const ridge=gusset(abs(c)-.34,.07)
      drape+=.0018*ridge
      const bust=gusset(y-.359,.14)*gusset(u-.081,.058)
      const yp=y-.019*cuff*clamp((y-.405)/.093)+.0045*sin(a*3.4+seed)*flap + .0021*sin(a*7+seed)*clamp((.191-y)/.057)
      const xp=x+drape*s-.0046*sin(y*13+seed)*chest
      let zp=z+drape*c+f*(.005*bust-.009*gusset(x,.013)*flap)
      if(ally&&x>.017&&x<.16&&yp>.352&&yp<.473&&c>0){
        const mask=soft(clamp((.064-abs(xp-.084))/.018))*soft(clamp((.048-abs(yp-.42))/.017))
        const target=.119-.352*(xp-.084)+.213*(yp-.42)
        zp-=max(0,zp-target)*mask
      }
      if(f&&u<.034)zp=min(zp,.123+.011*gusset(y-.35,.079)-.024*clamp((y-.445)/.061))
      const pocket=gusset(y-.331,.075)*gusset(u-.101,.061)
      const ao=shade*(1-.37*gusset(y-.118,.057)-.49*gusset(y-.52,.038))*
        (1-.25*gusset(u-.195,.03)*gusset(y-.397,.083))*(1-.2*ridge)*
        (1-f*(.29*pocket+.18*chest*(cross+sling)+.32*gusset(y-.49,.05)*gusset(x,.093)+.19*gusset(u,.021)))
      const collarbone=1-.16*gusset(y-.468+.32*u,.014)*f
      const color=clothPigment(col,xp,yp,zp,.09+.74*flap,ao*collarbone*clamp(1+.224*pleat+.045*fine,.43,1.28),.5+.27*force+.15*pleat)
      insert(b,xp,yp,zp,color,3.6*xp+1.68*zp,3.6*yp-1.7*zp)
      stitchRings(b,n,0,i,j)
    }
  }
}
const cuts={
  shoulder:[
    [-.079,.014,.018,.003,.7],[-.068,.043,.042,0,.87],[-.045,.062,.063,.001],
    [-.021,.073,.074],[.019,.082,.086],[.043,.085,.084],[.067,.081,.078],
    [.112,.077,.073],[.153,.071,.071,-.003],[.186,.071,.068,-.005],
    [.221,.065,.064,-.004],[.248,.066,.064],[.277,.065,.063],[.298,.063,.063]
  ],
  sleeve:[
    [0,.063,.063],[.032,.065,.064],[.053,.067,.066,-.001],[.095,.062,.061,.003],
    [.127,.06,.057,.004],[.156,.054,.055,.003],[.182,.055,.055],
    [.209,.05,.051],[.231,.048,.047,0,.82],[.256,.044,.044,0,.59]
  ],
  thigh:[
    [-.047,.057,.058,0,.42],[.006,.077,.078,0,.59],[.085,.091,.093,.001,.71],
    [.131,.096,.097],[.183,.094,.098,.004],[.229,.088,.096,.004],[.278,.087,.09,.002],
    [.323,.079,.081,0,.95],[.354,.082,.083],[.395,.077,.078],[.42,.076,.076]
  ],
  shin:[[0,.076,.076],[.028,.074,.074],[.052,.074,.078],[.068,.071,.076,0,.75],[.083,.068,.069],[.099,.058,.059]]
}
export function tube(b,kind,coat,id){
  const leg=kind==='thigh'||kind==='shin', lower=kind==='sleeve'||kind==='shin'
  const seed=id*1.732+(leg?2.77:.24), col=new T.Color(coat)
  const n=leg?42:52, rows={shoulder:49,sleeve:39,thigh:51,shin:18}[kind]
  const profile=cuts[kind],lo=profile[0][0],hi=profile[profile.length-1][0]
  const base=b.p.length/3,unit=leg?.42:.298
  for(let j=0;j<=rows;j++){
    const y=lo+(hi-lo)*(j/rows)
    const [rw,rd,front,ambient]=curve(profile,y)
    const d=(lower?y:unit-y),join=clamp(d/.054),blend=soft(join)
    for(let i=0;i<n;i++){
      const a=i*TAU/n,s=sin(a),c=cos(a),w=cos(a+seed)
      const u=y+.0041*cos(a*3+y*13+seed)+.004*cos(a*2-y*11)
      const distance=y+(lower?unit:0)
      const grain=.6*cos(14*a+34*distance)+.3*sin(a*23+distance*79)+.46*cos(181*distance-3*a+3*sin(a*4))
      let foldLine=0
      if(kind==='shoulder'){
        const arm=.77+.23*cos(a)
        foldLine=(.51*fold(u-.009-.037*w,.009)+.7*fold(u-.091-.036*s,.014)
          +.8*fold(u-.184+.054*cos(a+.3),.017)
          +.83*fold(u-.218+.035*w,.012)
          +.96*fold(u-.243-.019*cos(a-.48),.012)
          +.71*fold(u-.275-.03*s,.01))*arm
      }else if(kind==='sleeve'){
        foldLine=.89*fold(u-.017+.029*s,.012)+.92*fold(u-.066-.033*c,.013)
          +.78*fold(u-.126+.049*s,.016)
          +.54*fold(u-.153+.024*w,.008)+.44*fold(u-.191+.018*c,.009)
          +.71*fold(u-.208-.019*w,.008)
      }else if(kind==='thigh'){
        foldLine=.94*fold(u-.103+.039*w,.014)+.69*fold(u-.173+.055*s,.012)
          +.58*fold(u-.223-.034*w,.016)+.58*fold(u-.274+.041*s,.011)
          +.77*fold(u-.308-.032*c,.014)+.71*fold(u-.357+.031*w,.012)
          +.83*fold(u-.391+.025*s,.012)
      }else{
        foldLine=.74*fold(u-.033-.021*s,.014)+.56*fold(u-.074+.016*w,.009)
      }
      // Twilled crease from a rolled shirt seam, offset from the cardinal axes.
      const bias=(leg?-.13:.16)+.17*distance+.14*cos(distance*13)
      const selvage=cos(a+bias)
      const topstitch=gusset(selvage,.038)
      const pleat=foldLine*blend*(.68+.36*cos(3*a+y*16+seed)) + .15*grain
      const foldR=.0104*pleat+.00156*cos(a*7+distance*19)+.0019*cos(a*3+distance*11)-.0023*topstitch
      const fit=1+blend*([.003,-.033,.042][id])
      const x=(rw*fit+foldR)*s,z=(rd*fit+foldR)*c+front
      const yp=y+(.0036*sin(a*4-y*11)+.0024*cos(a*3-y*61+seed))*blend
      const hem=clamp(1-d/.137)+.22*clamp((y-.148)/.053)
      const darken=1-.21*gusset(y-.229,.012)*Number(kind==='sleeve')-.23*topstitch
      const lum=ambient*darken*clamp(1+.27*pleat+.087*grain,.43,1.4)*(.96+.035*sin(9*a+13*y))
      const color=clothPigment(col,x,distance,z,min(1,hem),lum,.5+.23*cos(3*a+seed))
      insert(b,x,yp,z,color,x*3.9+z*1.88,distance*3.7-.94*z)
      stitchRings(b,n,base,i,j)
    }
  }
  return {n,rows,unit,base,lower,leg}
}

// Skin the two edge bands against the angle bisector of the simulated joint.
// The meshes are separate draw calls in the original articulated rig. Both
// sides use exactly the same boundary ring and normals, including while the
// bones change length. Allocate a personal mutable copy only for a near actor.
const custom=new WeakMap()
const qA=new T.Quaternion(),qB=new T.Quaternion(),mid=new T.Quaternion(),rel=new T.Quaternion(),qRot=new T.Quaternion()
const axis=new T.Vector3(),inward=new T.Vector3(),delta=new T.Vector3(),P=new T.Vector3(),N=new T.Vector3()
const UP=new T.Vector3(0,1,0)
function individual(g,settings){
  const clone=g.clone(),attrs=clone.attributes
  const {n,rows,base,leg,lower,unit}=settings
  const p=g.attributes.position.array,c=g.attributes.color.array,norm=g.attributes.normal.array
  // Only the relative bone orientation and scale change. The sewn pattern,
  // widths, and crease functions are shared by every role wearing this cut.
  let record=patterns16.get(g)
  if(!record){
    const groups=[],radii=new Float64Array(p.length/3)
    const hinge=lower?0:unit
    for(let j=0;j<=rows;j++){
      const from=3*(base+n*j),d=abs(p[from+1]-hinge)
      if(d>(leg?.125:.104))continue
      const spatial=soft(1-d/(leg?.125:.104))
      const ridge=fold(d-.022,.010)+.65*fold(d-.051,.011)
      const shadow=gusset(d,.012)+.43*gusset(d-.03,.012)
      const weight=clamp(spatial*2.5)*(1-clamp((.022-d)*54))
      const k1=-.158*shadow+.094*ridge,lit=.19+.34*shadow-.12*ridge
      for(let i=0,k=from;i<n;i++,k+=3){
        const x=p[k],z=p[k+2]
        radii[k/3]=1/max(.02,sqrt(x*x+z*z))
      }
      groups.push({from,spatial,seam:d<.0001,ridge,weight,k1,lit})
    }
    record={groups,radii}
    patterns16.set(g,record)
  }
  const {groups,radii}=record
  const first=groups[0].from, length=groups.length*n*3
  for(let att of [attrs.position,attrs.normal,attrs.color])att.setUsage(T.DynamicDrawUsage)
  return {g:clone,groups,radii,p,norm,c,n,unit,lower,first,length}
}
const patterns16=new WeakMap()
function applyDrape(s,bone,compression,bisector){
  const {g,groups,radii,p,c,norm,n,lower,unit,first,length}=s
  const att=g.attributes, target=att.position.array, nn=att.normal.array, cc=att.color.array
  const hinge=lower?0:unit,scale=bone.scale.y,invScale=1/max(.001,scale)
  qRot.copy(bone.quaternion).invert()
  rel.copy(qRot).multiply(mid)
  inward.copy(bisector).applyQuaternion(qRot)
  const dx=inward.x,dy=inward.y,dz=inward.z
  for(const row of groups){
    const {spatial,seam,ridge,weight,k1,lit}=row
    const blend=spatial*(.73+.27*compression)
    qA.identity().slerp(rel,seam?1:spatial)
    // Scalar form of applyQuaternion. Keep the operation order and full
    // precision, and do not repeatedly mutate two shared Vector3 objects.
    const qx=qA.x,qy=qA.y,qz=qA.z,qw=qA.w
    for(let i=0,k=row.from,j=k/3;i<n;i++,k+=3,j++){
      const x=p[k],z=p[k+2],r=radii[j]
      const tx=2*(qy*z-qz*0),ty=2*(qz*x-qx*z),tz=2*(qx*0-qy*x)
      const px=x+qw*tx+qy*tz-qz*ty
      const py=0+qw*ty+qz*tx-qx*tz
      const pz=z+qw*tz+qx*ty-qy*tx
      const dot=px*dx+py*dy+pz*dz
      const inner=clamp(dot*r*1.24),outer=clamp(-dot*r)
      const strain=blend*inner*compression
      const k2=1+strain*k1+.031*outer*compression*blend
      const t=seam?0:(p[k+1]-hinge)
      target[k]=px*k2
      target[k+1]=hinge+t*(1-.69*outer*compression*blend)+py*k2*invScale
      target[k+2]=pz*k2
      const vx=seam?x*r:norm[k],vy=seam?0:norm[k+1],vz=seam?z*r:norm[k+2]
      const ux=2*(qy*vz-qz*vy),uy=2*(qz*vx-qx*vz),uz=2*(qx*vy-qy*vx)
      const nx=vx+qw*ux+qy*uz-qz*uy,nz=vz+qw*uz+qx*uy-qy*ux
      let ny=vy+qw*uy+qz*ux-qx*uz
      if(!seam)ny+=strain*(lower?-1:1)*.19*(ridge+.3)
      ny*=scale
      const inv=1/(sqrt(nx*nx+ny*ny+nz*nz)||1)
      nn[k]=nx*inv;nn[k+1]=ny*inv;nn[k+2]=nz*inv
      const shade=1-strain*lit
      cc[k]=c[k]*shade;cc[k+1]=c[k+1]*shade;cc[k+2]=c[k+2]*shade
    }
  }
  // Keep the original lattice normals. A zero-weight ring is already
  // final; no neighbour lookup or normalization is needed for it.
  const step=3*n
  for(let j=1;j<groups.length-1;j++){
    const {from,weight:w}=groups[j]
    if(!w)continue
    for(let i=0,k=from;i<n;i++,k+=3){
      const l=i===0?k+step-3:k-3,r=i===n-1?k-step+3:k+3
      const ux=target[r]-target[l],uy=target[r+1]-target[l+1],uz=target[r+2]-target[l+2]
      const vx=target[k+step]-target[k-step],vy=target[k+step+1]-target[k-step+1],vz=target[k+step+2]-target[k-step+2]
      const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
      const inv=1/(sqrt(x*x+y*y+z*z)||1)
      const nx=x*inv,ny=y*inv,nz=z*inv
      if(nx*nn[k]+ny*nn[k+1]+nz*nn[k+2]>0){
        nn[k]+=w*(nx-nn[k]);nn[k+1]+=w*(ny-nn[k+1]);nn[k+2]+=w*(nz-nn[k+2])
      }
    }
  }
  for(const a of [att.position,att.normal,att.color]){
    a.clearUpdateRanges()
    a.addUpdateRange(first,length)
    a.needsUpdate=true
  }
}
export function joint(upper,lower,upPattern,lowPattern){
  // Coincident pattern endpoints prevent cracks during extreme IK rotations.
  const start=3*(upPattern.base+upPattern.n*upPattern.rows),end=lowPattern.base*3
  for(const attr of ['position','color','normal','uv']){
    const a=upper.attributes[attr], b=lower.attributes[attr],stride=a.itemSize
    for(let i=0;i<upPattern.n;i++)for(let k=0;k<stride;k++){
      if(attr==='position'&&k===1)continue
      const ia=(start/3+i)*stride+k, ib=(end/3+i)*stride+k
      // The two upper sleeve variants (with/without the arm badge) share a
      // pattern with the same forearm. Its cuff edge is the canonical seam.
      const value=b.array[ib]
      a.array[ia]=b.array[ib]=value
    }
  }
  upper.userData.tailor=(u,l)=>{
    // One fitted cloth per wearer's pattern, including reversible
    // uniform changes. Re-entry reuses the previous vertex buffers.
    let uniforms=custom.get(u)
    if(!uniforms)custom.set(u,uniforms=new WeakMap())
    let pair=uniforms.get(upper)
    if(!pair){
      pair={pattern:upper,u:individual(upper,upPattern),l:individual(lower,lowPattern),q:new T.Quaternion(),su:-1,sl:-1}
      uniforms.set(upper,pair)
    }
    u.geometry=pair.u.g;l.geometry=pair.l.g
    qB.copy(u.quaternion).invert().multiply(l.quaternion)
    if(abs(pair.q.dot(qB))>.9999999&&abs(pair.su-u.scale.y)<.0001&&abs(pair.sl-l.scale.y)<.0001)return
    pair.q.copy(qB);pair.su=u.scale.y;pair.sl=l.scale.y
    mid.copy(u.quaternion).slerp(l.quaternion,.5)
    axis.copy(UP).applyQuaternion(u.quaternion)
    delta.copy(UP).applyQuaternion(l.quaternion)
    const compression=clamp((1-axis.dot(delta))*.74)
    delta.sub(axis).normalize()
    applyDrape(pair.u,u,compression,delta)
    applyDrape(pair.l,l,compression,delta)
  }
}
