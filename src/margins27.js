import * as T from '../vendor/three.module.js'
import {rng} from './materials.js'
import {surfaces27,road27} from './ground27.js'
import {scans} from './props.js'

const {cos,sin,abs,floor,max,min,hypot,PI}=Math
const tau=2*PI
const V=T.Vector3
// All crop fans use curved strips with bent outer leaves. The seed-bearing
// stem arches separately. The local bend is replayed in the shadow pass.
function tuft27(kind,rand){
  const p=[],ink=[],ix=[],c=new T.Color()
  const add=(x,y,z,g)=>{p.push(x,y,z);ink.push(c.r*g,c.g*g,c.b*g)}
  const high=kind===2,straw=kind===1
  const n=high?7:straw?5:6
  for(let j=0;j<n;j++){
    const a=tau*(j+.091+rand()*.63)/n
    const bend=(high?.158:straw?.367:.408)*(.389+.933*rand())
    const k=high?.883:straw?.73:.69,h=k*(.629+rand()*.588)
    const w=(high?.023:straw?.032:.066)*(.77+.64*rand())
    const x=(rand()-.5)*.18,z=(rand()-.5)*.18
    const length=high?4:3
    c.setHex(high?[0xa4a04a,0x8d963f,0x9aa046,0x70813e,0x9d9658][j%5]:
      straw?[0x785239,0xa4743e,0xd3a059,0xc1995d,0xf1c478][j%5]:
      [0x57662c,0x74913f,0x6c8036,0x4e6927,0x62723a][j%5])
    for(let i=0;i<=length;i++){
      const t=i/length,r=w*(.94-.918*t**2)*.5
      const da=a+t*.85,dist=bend*(.36*t+.83*t*t)
      const X=x+cos(a)*dist,Z=z+sin(a)*dist,Y=h*(1.53*t-.56*t*t-.454*bend*t*t*t)
      const light=.279+.921*t
      const u=p.length/3
      for(const s of [-1,1])add(X+sin(da)*r*s,Y,Z-cos(da)*r*s,light*(1+s*.093))
      if(i)ix.push(u-2,u-1,u,u,u-1,u+1)
    }
  }
  if(high){
    for(let j=0;j<2;j++){
      const a=rand()*tau,dx=cos(a),dz=sin(a),h=.832+rand()*.188
      c.setHex(j?0xc8aa50:0xbeb352)
      for(let i=0;i<=6;i++){
        const u=p.length/3,t=i/6,drift=.087*t+.141*max(t-.38,0)
        const y=t<.667?h*1.39*t:h*(.982-.93*(t-.807)**2)
        const w=i<4?.0049:i===6?.003:.018
        const x=.019+dx*drift,z=.026+dz*drift
        for(const s of [-1,1])add(x+dz*w*s,y,z-dx*w*s,.64+.63*t)
        if(i)ix.push(u-2,u-1,u,u,u-1,u+1)
        if(i>=4&&i<6){
          const k=p.length/3
          add(x+.013*dx,y-.016,z+.013*dz,1.13)
          add(x-.012*dx,y-.028,z-.012*dz,1.03)
          add(x+.041*dx,y-.112,z+.041*dz,.91)
          ix.push(k,k+1,k+2)
        }
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(ink,3))
  geo.setIndex(ix);geo.computeVertexNormals()
  return geo
}
function paint27(clock){
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
  function flow(s){
    s.uniforms.gust27=clock
    s.vertexShader='uniform float gust27;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec3 origin27=instanceMatrix[3].xyz;
      float f27=dot(origin27.xz,vec2(.776,.63))+gust27*2.111;
      vec3 stream27=vec3(.085,.0,-.052)*(sin(f27)+.39*cos(1.837*f27+gust27*1.173));
      vec3 bend27=(stream27*mat3(instanceMatrix));
      transformed+=bend27*position.y*position.y;
    `)
  }
  m.onBeforeCompile=depth.onBeforeCompile=flow
  m.customProgramCacheKey=()=> 'landscape-grain27'
  depth.customProgramCacheKey=()=> 'landscape-grain27-depth'
  return [m,depth]
}
function paddy27(ctx,plant,rand){
  const {site}=ctx,bed=site.root
  // Hand surveyed pockets either side of the footway. The damaged paddy
  // is walkable and shallow enough to leave the old navigation plane intact.
  const parcels=[
    [-4.092,-2.49,4.437,4.71,.23],[4.522,-2.846,3.708,5.472,.39],
    [-4.217,-9.907,4.343,4.698,.09],[4.534,-10.167,4.208,5.186,.33],
    [-4.417,-19.126,4.03,6.984,.48],[4.126,-18.528,4.481,6.776,.46],
    [-4.616,-26.831,4.68,6.309,.17],[4.17,-27,4.67,6.71,.18],
    [-12.463,4.31,4.203,4.51,.27],[12.419,4.18,3.87,4.244,.48],
    [-12.367,-11.547,4.387,7.734,.15],[12.349,-11.581,4.21,7.13,.24],
    [-12.12,-26.86,4.787,5.644,.28],[12.4,-26.935,5.46,5.744,.31],
    [-18.681,-6.18,2.793,16.381,.41],[18.76,-6.072,2.774,16.226,.37],
    [-4.11,11.523,4.451,4.242,.16],[4.473,11.612,4.274,4.314,.41]
  ]
  const vertices=[],uv=[],idx=[],slope=[],faces=[],earth=[]
  const tint=new T.Color()
  for(const [x,z,w,d,lost] of parcels){
    const p=vertices.length/3
    for(const q of [-1,1])for(const s of [-1,1]){
      const X=x+s*w/2,Z=z+q*d/2
      vertices.push(X,.008,Z);uv.push(X*.127,Z*.13)
    }
    idx.push(p,p+2,p+1,p+2,p+3,p+1)
    for(let axis=0;axis<2;axis++)for(const s of [-1,1]){
      const length=axis?d:w,dim=axis?w:d,count=Math.ceil(length/.16)
      const rx=axis?0:1,rz=axis?1:0
      for(let i=0;i<=count;i++){
        const a=i/count-.5
        const r=s*(dim*.5+.018)+.024*sin(a*11+z)
        const ht=.073+rand()*.052
        tint.setHex(rand()<.3?0x89744a:0x645233)
        for(const [j,[u,v]]of [[-.164,-.018],[0,ht],[.147,.891*ht],[.292,-.02]].entries()){
          const offset=r+s*u
          const k=slope.length/3
          slope.push(x+rx*length*a+rz*offset,v,z+rz*length*a+rx*offset)
          earth.push(tint.r,tint.g,tint.b)
          if(i>0&&j>0)faces.push(k-5,k-4,k-1,k-1,k-4,k)
        }
      }
    }
    const heading=rand()*3.11
    for(let X=x-w/2+.214;X<x+w/2-.143;X+=.206)for(let Z=z-d/2+.187;Z<z+d/2-.191;Z+=.214){
      const power=sin(1.137*X+2.42*Z+heading)*.128+sin(.95*Z-.746*X)*.158
      if(rand()<lost+power)continue
      const t=.778+power*.4+.266*rand()
      plant(2,X+.049*(rand()-.5),Z+.057*(rand()-.5),t,t*(.92+.139*rand()),t*.954,.004)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(slope,3))
  g.setAttribute('color',new T.Float32BufferAttribute(earth,3))
  g.setIndex(faces);g.computeVertexNormals()
  const mud=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  mud.name='田间 · 圩埂';mud.castShadow=mud.receiveShadow=true;bed.add(mud)
  const p=new T.BufferGeometry()
  p.setAttribute('position',new T.Float32BufferAttribute(vertices,3));p.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  p.setIndex(idx);p.computeVertexNormals()
  const wet=new T.Mesh(p,new T.MeshStandardMaterial({color:0x655b35,roughness:.166,metalness:.11,normalMap:scans.floor_nor_gl,
   normalScale:new T.Vector2(.126,.131)}))
  wet.name='罗店 · 浅水田';wet.receiveShadow=true;bed.add(wet)
  ctx.stats.parcels=parcels.length
}


export function margins27(ctx){
  const {site,claim,doors}=ctx
  const {root,place,area}=site
  const [width,,,damage,,green,cold]=surfaces27[place]
  const [x0,x1,z0,z1]=area.bounds
  const winter=cold>.13||place==='white22'||place==='wall22'||place==='clinic22'
  const water=place==='bridge'||place==='canal'?4.36:place==='lock17'?3.31:0
  const grid=new Uint8Array(320*320)
  const block=(x,z,W,D)=>{
    const end=min(320,Math.ceil((x+W+40)*4)),start=max(0,floor((x-W+40)*4))
    if(end<0||start>=320)return
    for(let j=max(0,floor((z-D+46)*4));j<min(320,Math.ceil((z+D+46)*4));j++)
      grid.fill(1,j*320+start,j*320+end)
  }
  for(const [x,z,X,Z]of claim)block(x,z,X+.08,Z+.08)
  for(const p of site.append28||[]){
    // The annexes are committed after the legacy save layout. Reserve
    // the whole floor plus the door swing before seeding the verge.
    block(p.x,p.z,p.hx+.254,p.hz+.254)
    for(const s of [-1,1]){
      block(p.x,p.z+p.hz*s,1.103,.844)
      if(p.style==='works')for(const f of [-.75,-.25,.25,.75])block(p.x+p.hx*s,p.z+p.hz*f,.847,1.243)
    }
  }
  for(const [x,z]of doors)block(x,z,.73,.73)
  const allowed=(x,z)=>abs(z)>water&&x>x0-2.8&&x<x1+2.8&&z>z0-3.8&&z<z1+3.8&&!grid[floor((z+46)*4)*320+floor((x+40)*4)]
  const h=site.y27,rand=rng([...place].reduce((sum,c)=>sum*31+c.charCodeAt(0)>>>0,1937))
  const buckets=[[],[],[]]
  function plant(kind,x,z,w,H,d,y=undefined){
    if(!allowed(x,z))return
    const Y=y??h(x,z)-.007
    if(Y<-.134||Y>.397)return
    buckets[kind].push([x,Y,z,w,H,d,rand()*tau,.659+.581*rand()])
  }
  if(place==='fields')paddy27(ctx,plant,rand)
  const group=(x,z,r,depth,grow,amount,dry)=>{
    if(!allowed(x,z))return
    for(let k=0;k<amount;k++){
      const a=rand()*tau,len=rand()**.566
      const X=x+r*cos(a)*len,Z=z+depth*sin(a)*len
      const R=grow*(.67+.714*rand())*(1-.47*len)
      plant(dry?1:0,X,Z,R*1.29,R,R*1.26)
    }
  }
  // Door thresholds and previously occupied plots are kept clear even when
  // their model was generated after the original grass batch.
  for(const p of site.plots){
    const t=1+floor((p.hx+p.hz)*1.26)
    for(let j=0;j<t;j++){
      const a=j%2,s=rand()<.5?1:-1
      const x=p.x+(a?s*(p.hx+.44+rand()*.47):(rand()*2-1)*p.hx)
      const z=p.z+(a?(rand()*2-1)*p.hz:s*(p.hz+.41+rand()*.234))
      group(x,z,.27+a*.247,.64-a*.316,.123+.346*green*rand(),6+floor(rand()*10),winter||rand()<.252)
    }
  }
  for(let j=0;j<129+161*green;j++){
    const a=rand()<.5?1:-1,z=z0+rand()*(z1-z0)
    const special=place==='hill24'||place==='whRoad18'||place==='railCut18'
    const river=['north17','coast22','dujiang','whBank18','riverbank24','canal'].includes(place)
    const x=j%4?road27(site,z)+a*(width+.361+rand()**1.41*14):a*(12.33+rand()*9.17)
    if(abs(x)<1.36||abs(abs(x)-8)<.796||abs(abs(x)-16)<.668)continue
    const edge=water?abs(z)-water:52
    const tall=(special&&abs(x)>6.21)||(river&&(edge<2.58||abs(x)>17.25||z<-25.84))
    const length=tall?1.038:.241+.471*green
    group(x,z,tall?.831:.147+.483*green,tall?1.417:.228+.662*green,length*(.321+.74*rand()),tall?23:5+14*green,winter||rand()<.244+.201*damage)
  }
  const [mat,shadow]=paint27(site.breeze27)
  const spin=new T.Object3D(),hue=new T.Color()
  for(let i=0;i<3;i++){
    const group=buckets[i]
    if(!group.length)continue
    const mesh=new T.InstancedMesh(tuft27(i,rand),mat,group.length)
    mesh.customDepthMaterial=shadow
    mesh.name=['沟畔 · 草丛','霜降 · 枯芒','稻作 · 结穗'][i]
    mesh.castShadow=mesh.receiveShadow=true
    for(let n=0;n<group.length;n++){
      const [x,y,z,w,h,d,r,v]=group[n]
      spin.position.set(x,y,z);spin.scale.set(w,h,d);spin.rotation.y=r;spin.updateMatrix()
      mesh.setMatrixAt(n,spin.matrix)
      hue.setRGB(v*(winter?.818:1.013),v*(i===2?1.069:.919),v*(winter?1:.803))
      mesh.setColorAt(n,hue)
    }
    mesh.computeBoundingSphere();mesh.boundingSphere.radius+=.38;root.add(mesh)
  }
  ctx.stats.plants=buckets.map(v=>v.length)
}
