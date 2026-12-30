import * as T from '../vendor/three.module.js'

// Local dimensions in mm. A single watertight bind surface is built in a relaxed
// posture, then the same vertices and nails follow each phalanx through the shot.
// The reference hand and the support hand have separate, anatomical proportions.
const {PI,sin,cos,abs,floor,ceil,min,max,sqrt,exp}=Math
const smooth=T.MathUtils.smoothstep
const mix=(a,b,u)=>a+(b-a)*u
const vec=(...q)=>new T.Vector3(...q)
const soft=(x,w)=>exp(-x*x/(w*w))
const norm=a=>a.normalize()
const point=p=>vec(p[0],p[1],p[2])

// Thumb and four fingers, from metacarpal pad through both interphalangeal
// articulations to the centre of the fingertip. The reference pose leaves room
// between adjacent fingers, so the skin cannot fuse when making a fist.
const neutral=[
  [[40,1,30],[29,15,25],[24,21,18],[17,25,8],[12,29,-6]],
  [[37,0,23],[32,10,-9],[25,11,-39],[16,10,-56],[7,9,-68]],
  [[37,-10,22],[32,-9,-12],[22,-10,-45],[9,-11,-63],[-1,-11,-75]],
  [[38,-20,25],[31,-27,-8],[22,-30,-38],[11,-32,-56],[1,-33,-67]],
  [[43,-29,36],[31,-42,2],[22,-49,-23],[10,-51,-36],[3,-52,-43]]
]
const ready=[
  [[40,1,30],[30,13,23],[25,20,7],[25,22,-17],[23,18,-34]],
  [[37,0,23],[33,4,-15],[28,1,-46],[19,-5,-66],[3,-10,-74]],
  [[37,-10,22],[30,-6,0],[17,-17,-30],[-10,-12,-36],[-25,3,-36]],
  [[38,-20,25],[26,-16,17],[12,-24,-12],[-12,-18,-16],[-25,-4,-16]],
  [[43,-29,36],[27,-25,29],[12,-32,5],[-10,-27,1],[-25,-14,1]]
]
// The first two fingertips cup the underside. Keep a recess between the
// thumb and index pad for the length of the handle as it swings upward.
const bolt=[
  [[40,1,30],[30,14,24],[17,21,19],[-2,22,13],[-15,15,3]],
  [[37,0,23],[27,11,-6],[4,9,-21],[-12,7,-17],[-21,5,-8]],
  [[37,-10,22],[26,-7,-10],[3,-13,-23],[-11,-17,-10],[-10,-19,4]],
  [[38,-20,25],[26,-23,-6],[6,-31,-19],[-7,-34,-8],[-3,-32,6]],
  [[43,-29,36],[31,-37,1],[17,-47,-14],[6,-48,-7],[4,-47,5]]
]
const lift=[
  [[40,1,30],[30,13,24],[17,19,20],[-2,22,14],[-17,15,5]],
  [[37,0,23],[28,11,-4],[6,10,-23],[-10,10,-16],[-19,11,-7]],
  [[37,-10,22],[26,-7,-10],[3,-9,-23],[-14,-10,-19],[-21,-8,-10]],
  [[38,-20,25],[27,-23,-8],[7,-28,-22],[-10,-29,-17],[-16,-29,-8]],
  [[43,-29,36],[31,-38,1],[17,-46,-16],[5,-46,-8],[4,-44,4]]
]
const loose=[
  [[40,1,30],[33,16,27],[18,21,21],[0,27,14],[-13,28,7]],
  [[37,0,23],[32,11,-8],[15,12,-36],[-3,10,-41],[-16,10,-35]],
  [[37,-10,22],[30,-8,-11],[11,-10,-38],[-10,-11,-42],[-21,-12,-31]],
  [[38,-20,25],[31,-26,-7],[12,-30,-32],[-8,-30,-37],[-20,-31,-26]],
  [[43,-29,36],[31,-40,1],[15,-47,-20],[-1,-49,-22],[-10,-49,-15]]
]
// Index wraps behind the charger, thumb settles on the top cartridge.
const pinch=[
  [[40,1,30],[30,13,21],[14,18,15],[-3,16,4],[-15,11,-3]],
  [[37,0,23],[31,11,-4],[13,10,-31],[-4,5,-37],[-19,-2,-33]],
  [[37,-10,22],[31,-8,-9],[9,-12,-29],[-7,-14,-34],[-17,-17,-28]],
  [[38,-20,25],[32,-26,-7],[12,-30,-26],[-5,-34,-31],[-16,-34,-25]],
  [[43,-29,36],[33,-39,0],[18,-46,-19],[3,-48,-22],[-6,-47,-15]]
]
const press=[
  [[40,1,30],[30,13,21],[13,16,18],[-4,12,9],[-17,7,1]],
  [[37,0,23],[31,11,-4],[7,13,-23],[-7,12,-31],[-15,5,-37]],
  [[37,-10,22],[31,-8,-9],[8,-10,-25],[-8,-10,-31],[-16,-12,-36]],
  [[38,-20,25],[32,-26,-7],[12,-31,-20],[-3,-32,-26],[-12,-32,-32]],
  [[43,-29,36],[33,-39,0],[18,-44,-16],[1,-48,-18],[-8,-48,-19]]
]
const profiles=[
  [13.9,13.6,11.5,10.1,9.28],
  [11.8,10.3,9.14,8.03,7.21],
  [11.5,10.7,9.43,8.17,7.62],
  [11.2,10.1,8.91,7.89,7.22],
  [10.7,8.96,7.78,6.96,6.21]
]
const support=[
  [[-36,-76,-295],[-36,-58,-307],[-31,-45,-322],[-30,-32,-337],[-24.3,-29,-355]],
  [[-25,-70,-331],[-7,-71,-359],[21,-61,-362],[26,-45,-365],[23,-32,-367]],
  [[-28,-74,-315],[-7,-73,-339],[23,-61,-342],[28,-42,-344],[24,-31,-346]],
  [[-34,-77,-299],[-8,-73,-319],[22,-61,-322],[26,-49,-325],[23,-34,-327]],
  [[-39,-82,-286],[-8,-71,-301],[19,-62,-304],[26,-55,-307],[24,-42,-309]]
]

const samples=24
function frames(pose,left=false){
  return pose.map((chain,id)=>{
    const curve=new T.CatmullRomCurve3(chain.map(point),false,'catmullrom',.39)
    const out=[]
    let dorsal=(left ? id===0?vec(-1,.33,.12):vec(0,-1,0) : id===0?vec(.15,.92,.44):vec(1,0,0))
    for(let j=0;j<=samples;j++){
      const s=j/samples
      const p=curve.getPoint(s),t=curve.getTangent(s)
      const side=norm(vec().crossVectors(t,dorsal))
      dorsal=norm(vec().crossVectors(side,t))
      const k=min(3,floor(s*4)),q=s*4-k,rad=profiles[id]
      const size=mix(rad[k],rad[k+1],q)
      const roll=id===0&&!left?.27*s:.03*s*(id-2)
      const n=dorsal.clone().applyAxisAngle(t,roll)
      const u=norm(vec().crossVectors(t,n))
      out.push({p,t,n,u,r:size})
    }
    // Correct the residual twist at the distal joint so each nail is on
    // the dorsal surface, never on the tip or facing into the grip.
    const end=out.at(-1)
    const frameNormal=left ? id===0?vec(-.87,.48,.01):vec(1,.03,0)
      :id===0?vec(-.18,.92,.29):id===1?vec(.2,-.1,-1):vec(-1,-.07,-.02)
    const error=Math.atan2(end.u.dot(frameNormal),end.n.dot(frameNormal))
    for(let i=0;i<out.length;i++){
      const item=out[i],delta=error*smooth(i,7,21)
      item.n.applyAxisAngle(item.t,delta)
      item.u.applyAxisAngle(item.t,delta)
    }
    return out
  })
}

// Polygonise the union of the palm, individual muscle bellies, tendons and
// digits. Constant grid spacing makes creases independent of camera distance.
function sculpt(left,ref){
  const step=left?1.48:1.39
  const [x0,y0,z0]=left?[-92,-144,-387]:[-34,-69,-94]
  const [nx,ny,nz]=left?[94,98,95]:[92,87,138]
  const stride=nx*ny, size=stride*nz,radial=new Float32Array(size).fill(30)
  const at=new Uint32Array(size)
  const axis=[1,nx,stride]
  function flow(chain,blend=3) {
    for(let b=1;b<chain.length;b++){
      const [ax,ay,az,r]=chain[b-1],[bx,by,bz,s]=chain[b]
      const x=bx-ax,y=by-ay,z=bz-az
      const inv=1/max(.001,x*x+y*y+z*z)
      const margin=max(r,s)+blend+3
      const i0=max(0,floor((min(ax,bx)-margin-x0)/step)), i1=min(nx,(max(ax,bx)+margin-x0)/step)
      const j0=max(0,floor((min(ay,by)-margin-y0)/step)), j1=min(ny,(max(ay,by)+margin-y0)/step)
      const k0=max(0,floor((min(az,bz)-margin-z0)/step)), k1=min(nz,(max(az,bz)+margin-z0)/step)
      for(let k=k0;k<k1;k++)for(let j=j0;j<j1;j++){
        const dz=k*step+z0-az,dy=j*step+y0-ay
        let n=k*stride+j*nx+i0
        for(let a=i0;a<i1;a++,n++){
          const dx=a*step+x0-ax
          const t=min(1,max(0,(dx*x+dy*y+dz*z)*inv))
          const X=dx-t*x,Y=dy-t*y,Z=dz-t*z
          const distance=sqrt(X*X+Y*Y+Z*Z)-mix(r,s,t)
          const h=max(0,blend-abs(distance-radial[n]))
          radial[n]=min(radial[n],distance)-h*h/(4*blend)
        }
      }
    }
  }
  if(left){
    flow([[-59,-99,-273,20.4],[-40,-83,-289,19.8],[-32,-70,-309,17.3],[-33,-56,-322,13.8]],7)
    flow([[-35,-74,-296,14],[-27,-72,-321,16.6],[-24,-71,-350,12.3]],7.1)
    flow([[-40,-69,-301,10],[-42,-54,-309,9.4],[-39,-44,-318,7.7]],4.7)
    flow([[-39,-76,-291,12.1],[-30,-77,-314,10.2],[-20,-77,-346,7.2]],3.4)
    flow([[-44,-74,-304,6.2],[-45,-65,-320,5.7],[-39,-60,-334,3.8]],2.6)
    flow([[-31,-68,-300,11],[-27,-53,-320,9.8],[-23,-49,-342,6.4]],5.8)
    for(let i=0;i<4;i++){
      flow([[-36,-79,-297,11.6],[-32,-71,-315-9*i,11.4],[-17,-71,-302-19*i,10.6]],5.4)
    }
  }else{
    // Asymmetrical wrist, ulna styloid, thenar pad and little-finger pad.
    flow([[61,-35,68,20.5],[49,-28,55,20.6],[40,-21,39,17.5],[33,-12,10,14.2]],5.3)
    flow([[54,-25,61,15.8],[45,-13,43,14.5],[40,-6,30,14.6],[35,4,8,12.1]],5.7)
    flow([[45,-33,52,16.9],[36,-32,31,14.1],[31,-32,8,12.9]],5.5)
    flow([[45,-13,47,12],[36,2,31,15.3],[32,10,21,12.5]],6.3)
    flow([[46,-30,52,15],[32,-15,28,15.5],[25,4,15,11.1]],5.5)
    flow([[41,-13,42,13.6],[31,-4,25,12.3],[29,10,15,10.7]],4.6)
    flow([[46,-28,37,10.3],[38,-22,20,12],[31,-22,1,12.3]],6.7)
    flow([[30,-5,28,9.6],[26,6,26,9.9],[26,10,21,9.7]],4.7)
    flow([[41,-7,37,12.7],[30,-9,12,13.2],[31,-11,-6,12.2]],5.5)
    flow([[44,-35,52,11.3],[40,-37,30,12],[36,-38,8,9.8]],3.8)
    flow([[62,-26,43,5.6],[54,-19,28,5.3],[50,-9,14,4.5],[43,-7,-3,3.5]],3.7)
    for(let i=1;i<5;i++){
      const [x,y,z]=neutral[i][1]
      flow([[45,-18,41,8],[37,-9+y*.56,15,10.3],[x,y+1,z+5,10]],5.5)
    }
  }
  for(let id=0;id<5;id++){
    const rows=ref[id]
    for(let j=1;j<=samples;j++){
      const a=rows[j-1],b=rows[j]
      const width=s=>1+.024*cos(s*PI/3)-.049*soft(s-10,2)-.034*soft(s-15,1.7)
      flow([[...a.p.toArray(),a.r*width(j-1)],[...b.p.toArray(),b.r*width(j)]],j<7?2.77:j<10?1.28:.39)
    }
  }
  const delta=[0,1,nx,nx+1,stride,stride+1,stride+nx,stride+nx+1],edges=[]
  for(let corner=0;corner<8;corner++)for(let d=0;d<3;d++)if(!(corner&(1<<d)))edges.push([corner,d])
  const pos=[],tri=[]
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
    const q=i+j*nx+k*stride,a=radial[q]
    if(abs(a)>step*2.5)continue
    let mask=0
    for(let n=0;n<8;n++)if(radial[q+delta[n]]<0)mask|=1<<n
    if(!mask||mask===255)continue
    let x=0,y=0,z=0,count=0
    for(const [corner,d] of edges){
      const n=q+delta[corner],v=radial[n],w=radial[n+axis[d]]
      if((v<0)===(w<0))continue
      const s=v/(v-w)
      x+=(corner&1)+(d===0?s:0)
      y+=((corner>>1)&1)+(d===1?s:0)
      z+=(corner>>2)+(d===2?s:0)
      count++
    }
    const vert=pos.length/3
    at[q]=vert+1
    pos.push(x0+(i+x/count)*step,y0+(j+y/count)*step,z0+(k+z/count)*step)
    for(let d=0;d<3;d++){
      if((a<0)===(radial[q+axis[d]]<0))continue
      const A=axis[(d+1)%3],B=axis[(d+2)%3]
      const b=at[q-A]-1,c=at[q-A-B]-1,e=at[q-B]-1
      if(b<0||c<0||e<0)continue
      if(a<0)tri.push(vert,b,c,vert,c,e)
      else tri.push(vert,e,c,vert,c,b)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(tri)
  const sum=new Float32Array(pos.length),count=new Uint8Array(pos.length/3)
  for(let j=0;j<tri.length;j++)count[tri[j]]++
  function relax(xyz,steps=.5){
    sum.fill(0)
    for(let j=0;j<tri.length;j+=3)for(let i=0;i<3;i++){
      const v=tri[j+i],b=tri[j+(i+1)%3]
      for(let k=0;k<3;k++)sum[3*v+k]+=xyz[3*b+k]
    }
    for(let j=0;j<xyz.length;j++)if(count[j/3|0]){
      xyz[j]=mix(xyz[j],sum[j]/count[j/3|0],steps)
    }
  }
  const base=g.attributes.position.array
  for(let i=0;i<3;i++)relax(base,.48)
  g.computeVertexNormals()
  const occlude=(v,n)=>{
    let occ=0
    for(const s of [3.5,8,14]){
      const i=Math.round((v.x+s*n.x-x0)/step),j=Math.round((v.y+s*n.y-y0)/step),k=Math.round((v.z+s*n.z-z0)/step)
      const d=radial[i+nx*j+stride*k]
      if(d!=null)occ+=min(1,max(0,1-d/s))
    }
    return occ
  }
  return {g,relax,occlude}
}

// Surface coordinates are transported with a parallel-transport frame. The wrist
// stays in its anatomical socket as the thumb rotates across the index finger.
function bind(ref,poseList,geometry,left,axes23=null){
  const {g,relax,occlude}=geometry
  const attr=g.attributes.position,normal=g.attributes.normal
  const shapes=poseList.map(()=>attr.clone())
  const tone=[],uv=[]
  const p=vec(),v=vec(),n=vec(),b=vec(),offset=vec(),out=vec(),tangent=vec()
  const segs=[]
  for(let digit=0;digit<5;digit++)for(let j=1;j<=samples;j++){
    const a=ref[digit][j-1],c=ref[digit][j]
    const delta=c.p.clone().sub(a.p)
    segs.push({origin:a.p,delta,q:1/delta.lengthSq(),digit,j:j-1})
  }
  function project(frame,j,f){
    const a=frame[j],c=frame[j+1]
    n.copy(a.n).lerp(c.n,f).normalize()
    b.copy(a.u).lerp(c.u,f).normalize()
    tangent.copy(a.t).lerp(c.t,f).normalize()
    return out.copy(a.p).lerp(c.p,f)
  }
  function nearest(){
    let best=1e9,selected,segF
    for(const s of segs){
      const x=p.x-s.origin.x,y=p.y-s.origin.y,z=p.z-s.origin.z
      const t=max(0,min(1,(x*s.delta.x+y*s.delta.y+z*s.delta.z)*s.q))
      const dx=x-t*s.delta.x,dy=y-t*s.delta.y,dz=z-t*s.delta.z
      const gap=dx*dx+dy*dy+dz*dz
      if(gap<best){best=gap;selected=s;segF=t}
    }
    return [selected,segF,best]
  }
  for(let i=0;i<attr.count;i++){
    p.fromBufferAttribute(attr,i);v.fromBufferAttribute(normal,i)
    const {x,y,z}=p
    const [s,f,d2]=nearest()
    const id=s.digit,j=s.j,k=j+f
    const root=project(ref[id],j,f)
    offset.copy(p).sub(root)
    const side=offset.dot(b),height=offset.dot(n),tip=offset.dot(tangent)
    const radius=mix(ref[id][j].r,ref[id][j+1].r,f)
    const knuckle=smooth(k,3,7),active=knuckle*(1-smooth(d2,151,290))
    const back=smooth(height/radius,-.15,.74),pad=smooth(-height/radius,.12,.64)
    const lateral=side/radius
    const t=k+.10*tip
    const proximal=id===0?9:6,mid=id===0?12:12,dist=18.2
    const A=t-mid+.6*lateral*lateral+.14*sin(side*1.3)
    const B=t-dist+.22*lateral*lateral+.09*sin(side)
    const C=t-proximal+.12*sin(side*1.06)
    const red=active*(.37*soft(A,1.61)+.45*soft(B,1.45)+.72*soft(C,1.87)+.27*smooth(k,22,24))
    const blood=p.y*.073+sin(.19*x-.046*y+.078*z)
    const fold=(a,w)=>(soft(a,w)+.54*soft(a+.64,w*.71)+.33*soft(a-.93,w*.63))
    const crease=active*(pad*(fold(A-.52,.23)+fold(B-.31,.265))+.83*back*(fold(A,.20)+.92*fold(B,.22)+.66*fold(C,.18)))
    const joint=active*(.83*soft(A,1.19)+.68*soft(B,.91)+.78*soft(C,1.23))
    const distal=active*smooth(k,19,22)
    const sinew=left ?
      smooth(-x,34,42)*soft(z+309,25)*soft(y+57,16):
      smooth(x,39,51)*soft(z-23,32)*soft(y+15,31)
    let tendon=0,vein=0
    if(left){
      tendon=.86*soft(y+47-.91*(z+320),3.22)+.71*soft(y+68-.47*(z+316),2.66)
      vein=soft(y+65-.58*(z+317)-1.84*sin(.23*z),.93)
        +.59*soft(z+316+.51*(y+47)+.73*sin(y*.38),1.22)
    }else{
      for(let j=0;j<4;j++){
        const dy=y-8+j*17.1+(z+9)*(.42-j*.15)
        tendon+=soft(dy,2.47)*(1-.15*j)
      }
      vein=soft(y+8+.54*z+2.9*sin(z*.23),1.11)
        +.63*soft(y+23-.19*z+1.67*sin(z*.196),1.06)
    }
    vein*=sinew;tendon*=sinew
    const palm=left?smooth(x,-42,-31)*soft(z+319,16):smooth(-z,-34,3)*soft(x-16,8)*soft(y+13,29)
    const furrow=left?z+313+.57*(y+57):y+12+.38*(z-17)+.006*(z-17)**2
    const palmCrease=(soft(furrow,1.01)+.59*soft(furrow-4,.85))*palm
    const scar=left?soft(y+54+.59*(z+314)+.43*sin(z),.92)*soft(z+314,6.3)*sinew:
      soft(y+8+.34*(z-24)+.55*cos(z*.84),.92)*soft(z-24,6.1)*sinew
    const pores=.022*(sin(x*2.3+y)+cos(z*1.4-x*2.7))
    const wrinkle=.066*sin(2.9*A+side*.071)*active*back
    // Fingertips flatten towards their nail beds and swell on their pads.
    const nailBed=distal*back*smooth(1-abs(lateral),.05,.32)
    const pressLine=.68*soft(t-21.38-.29*lateral*lateral,.38)*nailBed
    const heightOffset=.59*joint-.66*crease-.29*palmCrease+.33*tendon+.44*vein
      +pores+wrinkle-.42*scar-.38*nailBed-.5*pressLine
    const dirt=.86+.11*sin(.107*z-.075*y)*cos(.1*x+.05*z)+.026*sin(.43*x+.54*y)
    const value=max(.18,dirt*(1-.22*occlude(p,v))*(1-.27*crease-.17*palmCrease-.34*scar
      -.47*pressLine+.05*tendon-.07*vein+.09*pad))
    const yellow=.007*sin(blood*3.28)
    const under=left?smooth(-y,70,91):smooth(z,39,66)
    const luma=value*(1-.31*under)
    tone.push(luma*(1+.13*red-.13*vein+yellow),luma*(.97-.18*red-.49*scar+.06*vein),luma*(.96-.19*red-.43*scar+.11*vein))
    uv.push((.62*x+.68*z)/112,(y-.33*z+.13*x)/98)
    const blend=smooth(k,1.8,id===0?11.7:8)*(1-smooth(d2,175,451))
    const orig=p.clone().addScaledVector(v,heightOffset)
    const D=orig.clone().sub(root),across=D.dot(b)*(1+distal*.056),axial=D.dot(tangent)
    const normalDist=D.dot(n)*(1-.08*back*distal+.04*pad*distal)
    for(let k=0;k<shapes.length;k++){
      const next=project(poseList[k][id],j,f)
      next.addScaledVector(n,normalDist).addScaledVector(b,across).addScaledVector(tangent,axial)
      next.lerp(orig,1-blend)
      shapes[k].setXYZ(i,next.x,next.y,next.z)
    }
  }
  // Retain only a little smoothing on the sculpted joint lines. At the
  // metacarpals smoothing suppresses seams where phalanx weights converge.
  // Taper the hidden forearm into the gauze at the wrist. Each posture has a
  // different axis between the radiocarpal joint and the elbow.
  const axes=axes23||[[.85,-.18,.5],[.81,-.23,.53],[.73,-.51,.46],[.19,-.92,.39],
    [.84,-.43,.38],[.84,-.37,.42],[.85,-.18,.5],[.34,-.45,.86],[.23,-.68,.69],
    [.35,-.34,.878],[.35,-.34,.878],[.48,-.48,.74],[.42,-.41,.81]]
  if(!left&&axes.length!==shapes.length)throw Error('Missing hand pose axis')
  for(let i=0;i<shapes.length;i++){
    const a=shapes[i]
    if(!left){
      const axis=point(axes[i]).normalize(),center=vec(49,-28,55)
      for(let j=0;j<a.count;j++){
        p.fromBufferAttribute(a,j)
        if(p.z<13)continue
        v.copy(p).sub(center)
        const along=v.dot(axis)
        if(along< -25)continue
        v.addScaledVector(axis,-along)
        const radius=v.length()
        const weight=smooth(along,-25,-4)*smooth(p.z,13,44)
        p.addScaledVector(v,weight*min(0,21.8/max(.01,radius)-1))
        a.setXYZ(j,p.x,p.y,p.z)
      }
    }
    for(let m=0;m<5;m++)relax(a.array,.32)
  }
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(tone,3))
  poses(g,shapes)
  return g
}

function poses(g,shapes){
  const normals=shapes.map(a=>{
    const temp=new T.BufferGeometry()
    temp.setAttribute('position',a);temp.setIndex(g.index);temp.computeVertexNormals()
    return temp.attributes.normal
  })
  g.setAttribute('position',shapes[0])
  g.setAttribute('normal',normals[0])
  if(shapes.length>1){
    g.morphAttributes.position=shapes.slice(1)
    g.morphAttributes.normal=normals.slice(1)
  }
}

// Differentiated rounded nail plate, lunula, free edge, cuticle and sidewall.
// Sample on the same anatomical frame used for skin deformation.
// Intersect each plate sample with its skinned pose. Re-fitting after relaxation
// keeps the sidewalls buried in the fingertip even on the smallest finger.
function nailFitter(g,mode,origin,frame){
  const position=mode?g.morphAttributes.position[mode-1]:g.attributes.position
  const normal=mode?g.morphAttributes.normal[mode-1]:g.attributes.normal
  const nt=frame.n,along=frame.t,side=frame.u
  const px=position.array,ix=g.index.array
  const shell=[]
  const {x,y,z}=origin
  const local=i=>{
    const a=px[i]-x,b=px[i+1]-y,c=px[i+2]-z
    return [a*side.x+b*side.y+c*side.z,a*along.x+b*along.y+c*along.z,a*nt.x+b*nt.y+c*nt.z]
  }
  for(let j=0;j<ix.length;j+=3){
    const i=3*ix[j]
    if(abs(px[i]-x)>17||abs(px[i+1]-y)>17||abs(px[i+2]-z)>17)continue
    const dot=nt.x*normal.array[i]+nt.y*normal.array[i+1]+nt.z*normal.array[i+2]
    if(dot<.1)continue
    const [a,b,h]=local(i),[c,d,k]=local(3*ix[j+1]),[e,f,l]=local(3*ix[j+2])
    if(h<.15||h>frame.r*1.6)continue
    const det=(c-a)*(f-b)-(e-a)*(d-b)
    if(abs(det)>.00001)shell.push([a,b,h,c-a,d-b,k-h,e-a,f-b,l-h,1/det])
  }
  return (x,y,expected)=>{
    let closest=expected,error=5
    for(let q=0;q<shell.length;q++){
      const s=shell[q],dx=x-s[0],dy=y-s[1]
      if(abs(dx)>4.5||abs(dy)>4.5)continue
      const u=(dx*s[7]-dy*s[6])*s[9],v=(dy*s[3]-dx*s[4])*s[9]
      if(u>=0&&v>=0&&u+v<=1){
        const h=s[2]+s[5]*u+s[8]*v
        if(abs(h-expected)<error){error=abs(h-expected);closest=h}
      }
    }
    return closest
  }
}

function nailPlates(motions,skin){
  const ids=[],uv=[],tone=[]
  const cols=24,rows=29
  const shapes=motions.map((poses,mode)=>{
    const pts=[]
    for(let id=0;id<5;id++){
      const path=poses[id],width=[6.36,5.02,5.13,4.78,4.12][id]
      const halfLength=width*1.137
      const end=path.at(-1)
      const origin=end.p.clone().addScaledVector(end.t,-2.18)
      const fitted=nailFitter(skin,mode,origin,end)
      const start=pts.length/3
      for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
        const l=j*2/rows-1,v=i*2/cols-1
        const inside=1-max(abs(v),abs(l))
        const w=v*(1-.16*abs(l)**4+.04*l)
        const h=halfLength*l*(1-.14*v**4)
        const longitudinal=h-2.18
        const R=end.r+.05-.069*min(0,longitudinal)
        const height=sqrt(max(0,R*R-width**2*w*w-max(0,longitudinal)**2))
        const y=h+.26*sin(id+v*1.2)
        const offset=fitted(w*width,y,height)+mix(-.31,.13,smooth(inside,0,.14))+.23*(1-w*w)
          +.027*sin(22*w+l*.63)+.053*soft(l+.84+.43*w*w,.101)
          -.14*soft(l+.91,.12)+.09*smooth(l,.63,1)
        const q=origin.clone().addScaledVector(end.u,w*width).addScaledVector(end.n,offset)
          .addScaledVector(end.t,y)
        pts.push(q.x,q.y,q.z)
        if(!mode){
          uv.push(.37+.04*w,.36+.07*l)
          const ridge=.034*(sin(12*w+.76*l)+sin(21*w-.19*l))
          const dirt=.28*(1-smooth(inside,0,.18))+.23*soft(l+.91,.12)+.13*soft(l-.79,.087)
          const moon=.162*soft(l+.72+.54*w*w,.14)
          const edge=.25*smooth(l+.05*cos(v*9+id),.73,.91)
          const v0=.92+edge+moon+ridge-dirt
          tone.push(v0,v0*(.812+edge*.69+moon*.6),v0*(.80+edge*.71+moon*.78))
          if(i&&j){
            const k=start+j*(cols+1)+i
            ids.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)
          }
        }
      }
    }
    return new T.Float32BufferAttribute(pts,3)
  })
  const g=new T.BufferGeometry()
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(tone,3))
  g.setIndex(ids);poses(g,shapes)
  return g
}

function skinMaterial(m,nail){
  // Broad cool-toned occlusion, faint red rim at grazing angles, with
  // the brighter specular level restricted to the nail beds.
  const material=(nail?m.nail:m.skin).clone()
  material.roughness=nail?.54:.744
  material.color.set(nail?0xe9c7b8:0xd0bcb1)
  material.normalScale.setScalar(nail?.43:1.63)
  material.onBeforeCompile=shader=>{
    const vary='varying vec3 restHand17;varying vec2 plate17;'
    shader.vertexShader=vary+'varying vec3 vHand;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      vHand=transformed;
      restHand17=position;
      plate17=(uv-vec2(.37,.36))/vec2(.04,.07);
      #include <project_vertex>
    `)
    // Grain, old abrasions and knuckle creases stay in reference space
    // through bolt cycling, the signal gesture, blade grip and bandaging.
    shader.fragmentShader=(vary+'varying vec3 vHand;\n'+shader.fragmentShader)
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 h17=restHand17;
      float fine17=1.-smoothstep(.53,1.8,length(fwidth(h17)));
      float q17=.47*sin(.37*h17.z+.26*h17.y)+.53*sin(.41*h17.x-.13*h17.z);
      float dust17=smoothstep(.36,.88,q17+.14*cos(h17.x+.52*h17.y));
    `+(nail?`
      float halfMoon17=1.-smoothstep(.64,.92,length(plate17*vec2(1.,2.)+vec2(0.,1.94)));
      float ridge17=sin(plate17.x*35.+.41*plate17.y)*fine17;
      float bed17=smoothstep(.61,.92,plate17.y+.061*q17);
      diffuseColor.rgb*=vec3(1.)+.08*ridge17+.16*halfMoon17-.34*bed17*dust17;
      float height17=.031*ridge17+.07*halfMoon17;
    `:`
      float patch17=exp(-.0025*pow(abs(h17.y-5.),2.))*smoothstep(12.,28.,abs(h17.x));
      float glove17=.83*sin(.28*h17.y+.41*h17.x+.23*h17.z)+.64*cos(.32*h17.z-.29*h17.x);
      float vein17=1.-smoothstep(.0,.38,abs(glove17+.031*h17.y));
      float line17=sin(h17.z*2.64+h17.y*.89+.65*glove17);
      float grain17=smoothstep(.49,.94,line17)*fine17*patch17;
      diffuseColor.rgb*=vec3(1.)+vec3(.069,-.054,-.07)*patch17;
      diffuseColor.rgb*=1.-dust17*vec3(.19,.24,.26)-vein17*patch17*vec3(.117,.041,.034)-.107*grain17;
      float height17=.16*vein17*patch17-.11*grain17+.047*glove17;
    `))
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+.17*dust17-.063*q17,.29,.9);
    `)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      vec2 dHand17=vec2(dFdx(height17),dFdy(height17));
      normal=normalize(normal-fine17*(normalize(dFdx(-vViewPosition)+1.e-8)*dHand17.x+
        normalize(dFdy(-vViewPosition)+1.e-8)*dHand17.y));
    `)
    .replace('#include <opaque_fragment>',`
      float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
      float underLit=smoothstep(.007,.195,dot(outgoingLight,vec3(.46,.43,.11)));
      outgoingLight+=diffuseColor.rgb*vec3(.14,.061,.04)*rim*(.18+.82*underLit);
      float thumbSide=1.-smoothstep(16.,29.,abs(vHand.x));
      float gripShade=thumbSide*smoothstep(-12.,13.,vHand.y)*smoothstep(-75.,-46.,vHand.z);
      float inside=1.-smoothstep(10.,22.,length(vHand));
      float wrist=smoothstep(42.,65.,vHand.z);
      outgoingLight*=max(.22,1.-.37*gripShade-.46*inside-.32*wrist);
      #include <opaque_fragment>
    `)
  }
  material.customProgramCacheKey=()=> nail?'nails-17':'hands-17'
  return material
}

export function hands(gun,hand,m){
  const skin=skinMaterial(m,false),nail=skinMaterial(m,true)
  function rig(parent,source,shapes,left){
    const body=new T.Mesh(bind(source,shapes,sculpt(left,source),left),skin)
    const nails=new T.Mesh(nailPlates(shapes,body.geometry),nail)
    body.name=left?'supportSkin':'gripSkin'
    nails.name=left?'supportNails':'gripNails'
    parent.add(body,nails)
  }
  const left=frames(support,true)
  rig(gun,left,[left],true)
  const squeeze=ready.map(hand=>hand.map(q=>q.slice()))
  squeeze[1][4]=[5,-9,-69];squeeze[1][3]=[19,-6,-62]
  const grasp=[
    [[40,1,30],[29,13,24],[10,17,24],[-9,17,20],[-21,10,7]],
    [[37,0,23],[31,7,-8],[17,10,-26],[-6,9,-27],[-23,6,-14]],
    [[37,-10,22],[30,-10,-8],[14,-9,-28],[-12,-9,-26],[-25,-9,-8]],
    [[38,-20,25],[29,-25,-5],[15,-26,-27],[-10,-26,-26],[-24,-26,-9]],
    [[43,-29,36],[30,-41,2],[18,-42,-21],[0,-42,-27],[-17,-42,-20]]
  ]
  const spread=[
    [[40,1,30],[25,14,27],[9,28,20],[-9,34,7],[-17,36,-6]],
    [[37,0,23],[32,10,-9],[24,15,-43],[16,21,-63],[7,21,-77]],
    [[37,-10,22],[32,-9,-12],[23,-9,-49],[13,-7,-70],[1,-9,-84]],
    [[38,-20,25],[31,-27,-8],[23,-31,-42],[10,-34,-60],[-1,-36,-73]],
    [[43,-29,36],[31,-42,2],[24,-53,-24],[11,-59,-40],[2,-60,-46]]
  ]
  const pistol=[
    [[40,1,30],[29,15,24],[10,18,24],[-11,17,17],[-23,13,1]],
    [[37,0,23],[31,7,-8],[25,12,-32],[16,12,-47],[3,11,-53]],
    [[37,-10,22],[28,-10,-6],[12,-9,-28],[-12,-8,-26],[-23,-8,-8]],
    [[38,-20,25],[28,-26,-4],[14,-26,-23],[-10,-25,-23],[-23,-25,-4]],
    [[43,-29,36],[31,-42,6],[17,-42,-15],[0,-42,-19],[-19,-41,-12]]
  ]
  const pull=pistol.slice()
  pull[1]=[[37,0,23],[31,6,-8],[25,11,-33],[14,10,-45],[2,9,-45]]
  const dagger=[
    [[40,1,30],[29,14,22],[9,20,17],[-12,17,14],[-22,9,1]],
    [[37,0,23],[29,7,-5],[11,10,-22],[-10,10,-21],[-21,7,-5]],
    [[37,-10,22],[29,-9,-6],[10,-9,-23],[-12,-9,-22],[-22,-9,-2]],
    [[38,-20,25],[28,-25,-5],[12,-26,-23],[-11,-25,-22],[-21,-25,-4]],
    [[43,-29,36],[29,-40,2],[14,-42,-18],[-5,-41,-23],[-19,-40,-10]]
  ]
  const guard=[
    [[40,1,30],[29,15,24],[15,25,22],[1,26,11],[-8,24,-3]],
    [[37,0,23],[31,9,-9],[21,12,-42],[8,11,-60],[-7,8,-64]],
    [[37,-10,22],[30,-8,-12],[17,-9,-46],[1,-9,-60],[-14,-9,-61]],
    [[38,-20,25],[30,-25,-8],[16,-26,-40],[-1,-25,-49],[-15,-24,-47]],
    [[43,-29,36],[30,-40,-1],[16,-42,-26],[2,-41,-35],[-11,-39,-34]]
  ]
  rig(hand,frames(neutral),[ready,loose,bolt,lift,pinch,press,squeeze,grasp,spread,pistol,pull,dagger,guard].map(x=>frames(x)),false)
}

export function articulate(group,{reach,lift,grab,press,trigger}){
  const close=smooth(reach,.51,.974)
  const leave=smooth(reach,0,.47)
  const open=leave-close
  const squeeze=(1-leave)*trigger
  const hold=close*(1-grab)
  const pinch=close*grab
  for(const part of group.children){
    if(!part.morphTargetInfluences)continue
    const blend=part.morphTargetInfluences
    blend[0]=open
    blend[1]=hold*(1-lift)
    blend[2]=hold*lift
    blend[3]=pinch*(1-press)
    blend[4]=pinch*press
    blend[5]=squeeze
  }
}

// A separate precision tripod grip. This hand is only rendered with the
// ledger, and does not add a deformation channel to the weapon materials.
let penGeometry23
export function inkPose23(){
  return [
    [[40,1,30],[26,13,20],[4,11,2],[-14,1,-16],[-27,-15,-35]],
    [[37,0,23],[31,10,-9],[16,11,-42],[0,1,-56],[-14,-17,-54]],
    [[37,-10,22],[30,-8,-10],[16,-12,-38],[0,-25,-49],[-10,-31,-39]],
    [[38,-20,25],[31,-27,-7],[16,-31,-30],[0,-38,-34],[-10,-38,-22]],
    [[43,-29,36],[32,-42,6],[19,-49,-13],[4,-51,-17],[-5,-48,-5]]
  ]
}
export function inkGeometry23(m=null){
  if(!penGeometry23){
    const source=frames(neutral),poses=[frames(inkPose23())]
    const body=bind(source,poses,sculpt(false,source),false,[[.245,-.331,.911]])
    const nails=nailPlates(poses,body)
    penGeometry23={body,nails}
  }
  const {body,nails}=penGeometry23
  if(!m)return penGeometry23
  const hand=new T.Group()
  const skinMesh=new T.Mesh(body,skinMaterial(m,false)),nailMesh=new T.Mesh(nails,skinMaterial(m,true))
  hand.add(skinMesh,nailMesh)
  for(const o of hand.children)o.castShadow=o.receiveShadow=true
  hand.name='握笔 · 三指夹持'
  return hand
}

// Ring handle registration, in mm. The thumb closes against the
// forefinger and the other three fingers wrap around the wooden stem.
// The opposite hand uses the existing precision pose for the clapper.
let holding24
export function stem24(m){
 if(!holding24){
    const source=frames(neutral)
    const close=[
      [[40,1,30],[29,14,22],[9,20,22],[-12,18,15],[-22,10,5]],
      [[37,0,23],[31,7,-7],[17,8,-25],[-8,7,-27],[-23,5,-12]],
      [[37,-10,22],[30,-10,-7],[12,-10,-27],[-12,-10,-26],[-25,-10,-6]],
      [[38,-20,25],[31,-26,-4],[14,-26,-26],[-9,-26,-27],[-23,-26,-7]],
      [[43,-29,36],[31,-42,3],[14,-43,-24],[-4,-43,-27],[-21,-42,-14]]
    ]
    const targets=[frames(close)]
    const hand=bind(source,targets,sculpt(false,source),false,[[.232,-.311,.921]])
    holding24={hand,nail:nailPlates(targets,hand)}
 }
 const grip=new T.Group()
 grip.add(new T.Mesh(holding24.hand,skinMaterial(m,false)),new T.Mesh(holding24.nail,skinMaterial(m,true)))
 grip.name='何师傅 · 握铃'
 for(const o of grip.children)o.castShadow=o.receiveShadow=true
 return grip
}
