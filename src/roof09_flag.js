import * as T from '../vendor/three.module.js'
import {rng,texture} from './materials.js'
import {scans} from './props.js'
const {sin,cos,sqrt,PI,min,max}=Math
const W=3.36,H=2.24,C=36,R=24,stride=C+1,count=stride*(R+1)
const pitch=W/C

function silk(){
  const r=rng(290037)
  const map=texture(1536,1024,(g,w,h)=>{
    const blue='#072060',sun='#fffbeb',red='#b90d10'
    g.fillStyle=red;g.fillRect(0,0,w,h)
    g.fillStyle=blue;g.fillRect(0,0,w/2,h/2)
    // 3:2 field, 1/4 canton. Twelve 30-degree apexes. The separating blue
    // ring is 1/15 of the diameter of the short-radius white disc.
    const s=w/16
    g.save();g.translate(w/4,h/4)
    for(let i=0;i<12;i++){
      g.rotate(PI/6)
      g.fillStyle=sun;g.beginPath()
      g.moveTo(0,-2*s);g.lineTo(s*.267949,-s);g.lineTo(-s*.267949,-s);g.closePath();g.fill()
    }
    for(const [color,radius] of [[blue,17/15],[sun,1]]){
      g.fillStyle=color;g.beginPath();g.arc(0,0,s*radius,0,PI*2);g.fill()
    }
    g.restore()
    // Bias tape, turned hems and parallel rows of stitches.
    g.fillStyle='#e5d8bd';g.fillRect(0,0,16,h)
    for(const n of [2,8]){
      g.setLineDash([]);g.strokeStyle='#280b1b40';g.lineWidth=3
      g.strokeRect(15+n,n,w-15-2*n,h-2*n)
      g.setLineDash([3,3]);g.strokeStyle='#ffe7c38c';g.lineWidth=1.3
      g.strokeRect(16+n,n+1,w-16-2*n,h-2*n-1)
    }
    g.fillStyle='#ffeade18';g.fillRect(0,0,w,9);g.fillRect(0,h-9,w,9)
    g.fillRect(w-14,0,13,h)
    for(let i=0;i<w;i+=2){
      g.fillStyle=i%6?'#fcc1a710':'#2200030f';g.fillRect(i,0,1,h)
    }
    for(let j=0;j<h;j+=2){
      g.fillStyle=j%4?'#e6b8980f':'#1603020e';g.fillRect(0,j,w,1)
    }
    for(let i=0;i<19500;i++){
      g.fillStyle=r()<.5?'#ffedc530':'#2d10082c';g.fillRect(r()*w,r()*h,.5+3*r(),.6+r())
    }
    for(let i=0;i<300;i++){
      g.fillStyle='#240f0528';g.fillRect(w-32*r(),h*r(),16*r(),1)
    }
  },false)
  const normalMap=scans.twill_nor_gl?.clone()
  if(normalMap){normalMap.repeat.set(13,8.7);normalMap.needsUpdate=true}
  const mat=new T.MeshStandardMaterial({map,normalMap,side:T.DoubleSide,shadowSide:T.DoubleSide,
    roughness:.94,normalScale:new T.Vector2(.31,.31)})
  mat.customProgramCacheKey=()=> 'roof09-fibre'
  mat.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 lightTravel=normalize(vec3(.71,.31,.51));
      float sunThrough=abs(dot(normal,mat3(viewMatrix)*lightTravel));
      float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      outgoingLight*=.72+.28*sunThrough;
      outgoingLight+=diffuseColor.rgb*vec3(.56,.36,.26)*(.34+.82*sunThrough);
      outgoingLight+=vec3(.13,.042,.022)*edge;
      #include <opaque_fragment>`)
  }
  return mat
}

// Per-vertex Verlet integration with structural, shear and bending constraints.
// Keep the hoist taut and move it independently of the free corners.
export function ensign(group){
  const rig=new T.Group()
  rig.position.set(1.635,2.91,50.39);group.add(rig)
  rig.name='天台 · 绳扣与旗面'
  const G=new T.BufferGeometry(),v=new Float32Array(count*3),old=new Float32Array(count*3)
  const uv=new Float32Array(count*2),cells=[],links=[]
  const push=(a,b,d,k)=>{
    const fixed=+(a%stride===0),frozen=+(b%stride===0)
    if(!fixed||!frozen)links.push(3*a,3*b,d,k*(fixed?0:frozen?1:.5),k*(frozen?0:fixed?1:.5))
  }
  for(let j=0;j<=R;j++)for(let i=0;i<=C;i++){
    const a=i+j*stride
    uv[a*2]=i/C;uv[a*2+1]=1-j/R
    if(i<C)push(a,a+1,pitch,1)
    if(j<R)push(a,a+stride,pitch,1)
    if(i<C&&j<R){
      cells.push(a,a+stride,a+1,a+1,a+stride,a+stride+1)
      push(a,a+stride+1,pitch*1.414214,.53)
      push(a+1,a+stride,pitch*1.414214,.53)
    }
    if(i<C-1)push(a,a+2,pitch*2,.23)
    if(j<R-1)push(a,a+2*stride,pitch*2,.27)
  }
  const edges=new Float32Array(links)
  G.setAttribute('position',new T.BufferAttribute(v,3).setUsage(T.DynamicDrawUsage))
  G.setAttribute('uv',new T.BufferAttribute(uv,2));G.setIndex(cells)
  const flag=new T.Mesh(G,silk());flag.name='旗面 · 青天白日满地红'
  flag.castShadow=flag.receiveShadow=true;flag.frustumCulled=false;rig.add(flag)
  const fittings=new T.MeshStandardMaterial({color:0xab905f,metalness:.62,roughness:.5})
  const ferrule=new T.TorusGeometry(.015,.003,6,14)
  for(const h of [.048,H-.048]){
    const eye=new T.Mesh(ferrule,fittings);eye.position.set(-.018,-h,0);rig.add(eye)
    const link=new T.Mesh(ferrule,fittings);link.rotation.x=PI*.5;link.position.set(.008,-h,0);rig.add(link)
  }
  function reset(t){
    for(let j=0;j<=R;j++)for(let i=0;i<=C;i++){
      const k=(j*stride+i)*3,u=i/C
      v[k]=-pitch*i*.955
      v[k+1]=-j*pitch+u*(-.32+.11*sin(t*4-u*6.9))
      v[k+2]=(.29*sin(t*4.2-u*8+j*.025)+.09*cos(t*8-u*11+j*.04))*u
    }
    old.set(v)
  }
  function advance(t,height,progress,accel,coarse){
    const gust=17+3.8*sin(1.31*t)+3.1*cos(t*2.84)
    const forceX=gust*(.73+.27*min(1,progress*2+.15))
    const p0=5.21*t
    const damping=.951
    for(let j=0;j<=R;j++)for(let i=1;i<=C;i++){
      const k=3*(i+j*stride),u=i/C
      const x=v[k],y=v[k+1],z=v[k+2]
      // The pressure wave travels towards the free hem. Its phase changes
      // across the height so that the lower edge flutters independently.
      const f=sin(p0-u*12.37+j*.064)+.61*sin(7.92*t-u*19.7-j*.137)+.21*sin(16*t-28*u+j*.26)
      const windZ=26*f+4*sin(t*1.655)-6*z
      v[k]=x+(x-old[k])*damping-forceX/3600
      v[k+1]=max(.128-height,y+(y-old[k+1])*damping+(-3.14+f*3.3-accel)/3600)
      v[k+2]=z+(z-old[k+2])*damping+windZ/3600
      old[k]=x;old[k+1]=y;old[k+2]=z
    }
    for(let step=0;step<(coarse?2:5);step++){
      const reverse=step%2===1
      for(let n=0;n<edges.length;n+=5){
        const k=reverse?edges.length-5-n:n
        const a=edges[k]|0,b=edges[k+1]|0
        const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
        const c=1-edges[k+2]/sqrt(.00000001+x*x+y*y+z*z)
        const ca=c*edges[k+3],cb=c*edges[k+4]
        v[a]+=x*ca;v[a+1]+=y*ca;v[a+2]+=z*ca
        v[b]-=x*cb;v[b+1]-=y*cb;v[b+2]-=z*cb
      }
    }
    // Long-range tether constraints prevent wind from accumulating strain
    // over a 36-edge chain at a low solver iteration count.
    for(let j=0;j<=R;j++){
      const anchor=3*stride*j
      for(let i=1;i<=C;i++){
        const k=anchor+3*i
        const d=v[k+1]-v[anchor+1]
        const limit=1.007*i*pitch
        const len=sqrt(v[k]*v[k]+v[k+2]*v[k+2]+d*d)
        if(len>limit){
          const ratio=limit/len
          v[k]*=ratio;v[k+1]=v[anchor+1]+d*ratio;v[k+2]*=ratio
        }
      }
    }
  }
  let last=-1,clock=0,prior=0,speed=0
  function update(dt,t,progress,coarse=false){
    const p=max(0,min(1,progress))
    const height=rig.position.y=2.91+p*3.27
    if(coarse&&p===prior&&t>=last&&t-last<1/30-.0001)return height
    if(last<0||t<last||t-last>.25||Math.abs(p-prior)>.35){
      reset(t);clock=t;speed=0;prior=p
    }
    const d=dt>0?(p-prior)*3.27/dt:0
    const accel=max(-14,min(14,(d-speed)*24))
    if(dt>0){speed=d;prior=p}
    while(clock+1/60<=t+.0001){clock+=1/60;advance(clock,height,p,accel,coarse)}
    if(last!==t){
      G.attributes.position.needsUpdate=true;G.computeVertexNormals()
      G.boundingSphere=null
    }
    last=t
    return height
  }
  update(0,0,0)
  return {update,flag}
}
