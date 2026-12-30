import * as T from '../vendor/three.module.js'
import {valve25,standpipes25,rotorScale25,valveFalls25,fracture25} from './fittings25.js'
import {activePairs19} from './collision19.js'
import {Box,Vec3,World,Body} from '../vendor/cannon-es.js'
import {rng,gradient} from './materials.js'

const {min,max,abs,round,cos,sin,hypot}=Math
const H=4.15,V=T.Vector3,B=T.Box3,M=T.Matrix4,Q=T.Quaternion
const colours=[0x94816d,0x9e8b78,0xb09d86,0x6c5b4d,0xa09380,0x65594d,0x713a2c,0x8b4731]
const cube=new B(new V(-.5,-.5,-.5),new V(.5,.5,.5))
const pin=n=>round(n*1e4)/1e4
// The geometric centre is shifted away from a sheared corner. The source
// blocks have flat fracture facets, limestone aggregate and older dark rims.
function broken(){
  const g=new T.BoxGeometry(1,1,1,6,5,6),p=g.attributes.position
  const C=new T.Color(),colour=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const shape=min(1,.706/hypot(x,y,z))*(.946+.063*sin(6*x+44*y+61*z)+.045*cos(83*x-77*z+111*y))
    const shear=max(0,.46*x+.68*z-.104)
    p.setXYZ(i,x*shape-.22*shear,y*shape-.33*shear+.032*sin(x*47-9*z),z*shape)
    C.setScalar(.893+.122*cos(75*z+38*x+9*y)+.181*sin(5.73*Math.floor(i/3)))
    C.toArray(colour,i*3)
  }
  g.setAttribute('color',new T.BufferAttribute(colour,3));g.computeVertexNormals()
  return g
}

function stream(parent,geo,material,count,name){
  const mesh=new T.InstancedMesh(geo,material,count)
  mesh.name=name;mesh.count=0;mesh.frustumCulled=false;mesh.visible=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.setColorAt(0,new T.Color())
  mesh.instanceColor.setUsage(T.DynamicDrawUsage)
  mesh.receiveShadow=mesh.castShadow=true
  parent.add(mesh)
  return mesh
}
const model=new T.Object3D(),tone=new T.Color(),axis=new V(),up=new V(0,1,0)
function set(mesh,color){
  if(mesh.count>=mesh.instanceMatrix.count)return
  model.updateMatrix()
  mesh.setMatrixAt(mesh.count,model.matrix)
  mesh.setColorAt(mesh.count++,tone.setHex(color))
}
function upload(mesh){
  mesh.visible=!!mesh.count
  if(!mesh.count)return
  for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
    attr.clearUpdateRanges()
    attr.addUpdateRange(0,mesh.count*attr.itemSize);attr.needsUpdate=true
  }
}
function rod(mesh,x,y,z,X,Y,Z,r,c=0x753d24){
  axis.set(X-x,Y-y,Z-z)
  const d=axis.length()
  if(d<.006)return
  model.quaternion.setFromUnitVectors(up,axis.normalize())
  model.position.set((x+X)/2,(y+Y)/2,(z+Z)/2)
  model.scale.set(r,d,r);set(mesh,c)
}

// The torn edges are attached to the surviving courses. A shallow shaft
// gives the other side of an open floor its actual depth; steel ties remain
// in place across the cut and explain the continuous walkable surface.
export function edges15(scene,m){
  const aggregate=fracture25()
  const chips=stream(scene,broken(),aggregate,2700,'骨料與磚芯')
  const rods=stream(scene,new T.CylinderGeometry(1,1,1,7),m.rust,1100,'扭曲鋼筋與承重網')
  const depth=stream(scene,new T.BoxGeometry(),m.wall,356,'下層起伏 · 受擊樓板')
  const spill=new T.PointLight(0xffdfb5,0,7,1.83)
  scene.add(spill)
  const rimShade=new T.MeshBasicMaterial({map:gradient([[0,'#160f09e8'],[.58,'#170f09a7'],[1,'#261c1100']]),
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
  const soot=stream(scene,new T.PlaneGeometry(),rimShade,568,'樓板焦痕')
  soot.castShadow=soot.receiveShadow=false
  const dark=(x,y,z,w,h,d,col=0x302b25)=>{
    model.position.set(x,y,z);model.rotation.set(0,0,0);model.scale.set(w,h,d);set(depth,col)
  }
  return (n,cuts)=>{
    chips.count=rods.count=depth.count=soot.count=0
    spill.intensity=0
    for(const c of cuts){
      const {floor,x,z,r,kind,axis,seed}=c
      if(kind==='span')continue
      if(n!==floor&&!(kind==='deck'&&n===floor-1)&&!(kind==='wall'&&abs(z)<.74&&n===1))continue
      const y=c.y+(floor-n)*H
      const random=rng(seed)
      function chip(X,Y,Z,w,j=1){
        model.position.set(X,Y,Z);model.rotation.set(random()*5,random()*3,random()*6)
        model.scale.set(w,w*(.45+random()*.65),w*j)
        set(chips,colours[Math.floor(random()*(kind==='wall'?8:6))])
      }
      if(kind==='deck'){
        if(cuts.some(u=>u.kind==='span'&&u.floor===floor&&abs(x-u.x)<u.rx+.34&&abs(z-u.z)<u.rz+.34))continue
        // The rod spacing is independent of viewing distance and floor.
        const slots=max(5,Math.ceil(r*8.6)),outer=r*1.18
        for(let i=0;i<slots;i++){
          const a=((i+random()*.28)/(slots-1)-.5)*1.75*r
          const s=.011+.008*random(),shift=(random()-.5)*.083
          const flex=y-.07-.151*random()*(1-abs(a/r))
          for(const sign of [-1,1]){
            const bent=i%4===1&&sign===-1
            const bent2=i%5===3&&sign===1
            const snapped=floor>1&&r>.67&&abs(a)<.743*r
            const tip=snapped?r*(.59+.19*random())*sign:0
            rod(rods,x+outer*sign,y-.042,z+a,x+(snapped?tip:bent?-.44:0),flex-(snapped?.24:bent?.286:0),z+a+shift,s)
            rod(rods,x+a,y-.062,z+outer*sign,x+a-shift,flex-.03-(snapped?.212:bent2?.209:0),z+(snapped?tip:bent2?.37:0),s)
          }
        }
        if(n===floor){
          // Rubble floor of the actual lower bay, out to the truncated
          // view cone below the eye. The first-storey hole meets soil.
          const low=floor===1?-.62:-H
          dark(x,low-.08,z,r*8.1,.12,r*8.1,0x332a21)
          for(const s of [-1,1]){
            dark(x+r*s*3.83,low*.5-.23,z,.09,-low-.42,r*7.84)
            dark(x,low*.5-.23,z+r*s*3.83,r*7.84,-low-.42,.09)
          }
          for(let i=0;i<23;i++)chip(x+r*(random()-.5)*2.65,low+.048,z+r*(random()-.5)*2.63,.181+.272*random())
          // Broken surface soot follows the opening rather than painting
          // over the empty space. Tie the upper column's foot to the slab.
          for(let i=-2;i<=2;i++){
            const t=i*r*.37,w=r*[.63,.92,1,.945,.57][i+2]
            for(const s of [-1,1]){
              const X=x+s*(w+.201*r),Z=z+t
              model.position.set(X,y+.002,Z)
              model.scale.set(.55*r,.608*r,1);model.rotation.set(-Math.PI*.5,0,(random()-.5)*.61)
              set(soot,0xffffff)
              for(let j=0;j<6;j++){
                const offset=.194+random()*.349
                chip(x+s*(w+offset*r),y+.018,Z+(random()-.5)*r*.207,.029+random()**2*.113)
              }
            }
          }
          if(floor!==7&&abs(abs(x)%8-4)<.06&&[5,11,13,17,21,33,41,49].some(q=>abs(q-z)<.13)){
            for(const s of [-1,1]){
              dark(x-.28*s,y-.116,z,.142,.156,r*2.42,0x53483d)
              dark(x,y-.184,z+s*.269,r*2.43,.118,.155,0x5f4b3a)
            }
          }
        }else if(floor<7){
          dark(x,y+3.84,z,r*8,.33,r*8,0x4a3f31)
          for(const s of [-1,1]){
            dark(x+r*3.8*s,y+1.98,z,.18,4.14,r*7.9)
            dark(x,y+1.98,z+r*3.8*s,r*7.9,4.14,.18)
          }
        }else{
          spill.position.set(x,y-.54,z)
          spill.intensity=scene.fog?.density>.014?1.74:9.1*r
        }
      }
      if(kind==='post'){
        for(let i=0;i<8;i++){
          const angle=i*.7854,dx=.218*cos(angle),dz=.218*sin(angle)
          const h=.213+.36*random()
          rod(rods,x+dx,y-.211,z+dz,x+dx,y+h,z+dz,.0175)
          rod(rods,x+dx,y+h,z+dz,x+dx*(1.18+random()),y+h+.117,z+dz*(1.18+random()),.0165)
          for(let k=0;k<4;k++)chip(x+dx+.089*random(),y+.019+random()*.068,z+dz+.072*random(),.077+.092*random())
        }
        continue
      }
      // Match the surviving edges of the five shear bands.
      for(let i=-2;i<=2;i++){
        const t=i*r*.37,w=r*[.63,.92,1,.945,.57][i+2],u=Math.sin(i*13.71+3.11*x+.31*z)*r*.089
        const side=axis==='x'
        const high=kind==='deck'?100:floor===7?.939:4.04
        for(const sign of [-1,1]){
          const a=sign*w+u
          for(let k=0;k<10;k++){
            const d=t+r*(.357*random()-.178),v=.056+.193*random()
            if(kind==='deck'){
              chip(x+a,y-.061-.086*random(),z+d,v)
              if(abs(i)===2)chip(x+random()*a,y-.043-.146*random(),z+Math.sign(i)*r*.926,v)
            }else if(y+d<high&&y+d>.04){
              const left=side?x+(random()-.5)*.53:x+a,right=side?z+a:z+(random()-.5)*.53
              if(abs(left)>32.25||right>54.28||right<-.37)continue
              if(!c.pier&&floor!==7&&abs(z)<.5&&y+d>1.13&&y+d<3.13&&abs(left-8*round(left/8))<2.32)continue
              chip(left,y+d,right,v)
            }
          }
          if(kind==='deck'){
            rod(rods,x+a,y-.106,z+t,x+a*.72,y-.23-random()*.29,z+t+.144,.013)
          }else if(y+t>.12&&y+t<high&&c.pier){
            rod(rods,side?x:x+a,y+t,side?z+a:z,side?x+.14:x+a*.68,y+t-.086,side?z+a*.63:z+.16,.013)
          }
        }
      }
    }
    for(const mesh of [chips,rods,depth,soot])upload(mesh)
  }
}

export function pieces15(scene,m,byFloor){
  const rock=fracture25()
  const valve=valve25(),rings=stream(scene,valve.geometry,valve.material,48,'水管 · 脱落的阀轮')
  const fittings=[],released=new Set()
  const mesh=stream(scene,broken(),rock,728,'倉體 · 失去支撐的碎塊')
  const contact=stream(scene,new T.PlaneGeometry(),m.ao,728,'崩落碎石 · 貼地陰影')
  contact.castShadow=contact.receiveShadow=false
  const world=new World({gravity:new Vec3(0,-9.81,0),allowSleep:true})
  world.solver.iterations=5
  world.defaultContactMaterial.friction=.67
  world.defaultContactMaterial.restitution=.087
  activePairs19(world)
  // Sleeping fragments leave the active solver. The stored transform is
  // retained for cover, visual continuity and reloads between storeys.
  const alive=new Set(),blockers=[],saved=[],free=[]
  let n=0,clock=0,carry=0,contacts=0,peak=0,dirty=false
  const Ray=new T.Ray(),target=new V(),origin=new V(),scratch=new V()
  const proxy=new B()
  proxy.rayOnly=true;proxy.disabled=true;proxy.strike='masonry'
  proxy.surfaceTrace=(ray,p)=>{
    let shortest=Infinity
    for(const a of saved){
      if(!a.visible||!a.solid)continue
      Ray.copy(ray).applyMatrix4(a.inverse)
      if(!Ray.intersectBox(cube,target))continue
      target.applyMatrix4(a.transform)
      const d=target.distanceToSquared(ray.origin)
      if(d<shortest){shortest=d;p.copy(target)}
    }
    return Number.isFinite(shortest)
  }
  for(let j=1;j<=7;j++)byFloor[j].boxes.push(proxy)
  function fixed(x,y,z,w,h,d,record=false){
    const c=new Body({mass:0,shape:new Box(new Vec3(w/2,h/2,d/2)),position:new Vec3(x,y,z)})
    world.addBody(c)
    if(record)blockers.push(c)
    return c
  }
  // An intact deck has one fixed collider. Rebuild only the annotated
  // storeys, subtracting actual openings so debris can transfer below.
  const decks=Array.from({length:8},()=>({signature:null,boxes:[]}))
  let through=0
  function open(holes){
    for(let level=1;level<=7;level++){
      const d=decks[level],marks=holes.filter(c=>c.floor===level)
      const signature=marks.map(c=>c.seed+':'+c.r).join(',')
      if(signature===d.signature)continue
      d.signature=signature
      for(const item of d.boxes)world.removeBody(item)
      d.boxes.length=0
      let tiles=[[-34.5,-12,34.5,56]]
      for(const c of marks){
        const next=[],rx=c.rx||c.r*.79,rz=c.rz||c.r*.71
        const L=c.x-rx,R=c.x+rx,T=c.z-rz,D=c.z+rz
        for(const b of tiles){
          const [x,z,X,Z]=b
          if(R<=x||L>=X||T>=Z||D<=z){next.push(b);continue}
          if(L>x+.002)next.push([x,z,L,Z])
          if(R<X-.002)next.push([R,z,X,Z])
          if(T>z+.002)next.push([max(x,L),z,min(X,R),T])
          if(D<Z-.002)next.push([max(x,L),D,min(X,R),Z])
        }
        tiles=next
      }
      for(const [x,z,X,Z] of tiles)if(X>x+.001&&Z>z+.001)
        d.boxes.push(fixed((x+X)*.5,(level-1)*H-.154,(z+Z)*.5,X-x,.308,Z-z))
      for(const a of saved)if(a.floor===level&&!a.handle&&marks.some(c=>abs(a.p.x-c.x)<(c.rx||c.r*.67)&&abs(a.p.z-c.z)<(c.rz||c.r*.61))){
        a.age=0;a.v.set(0,-.18,0);attach(a)
      }
    }
  }
  open([])
  // Shield the existing rear first-aid pocket and paired fourth-floor cots.
  fixed(-14.81,H+1.88,15.77,9.64,3.76,8.36)
  for(const s of [-1,1])fixed(s*19.38,3*H+1.81,30.82,4.18,3.62,4.93)
  const forms=[[.197,.152,.243],[.281,.211,.346],[.371,.277,.412],[.416,.327,.563],[.143,.083,.13],[.476,.126,.389],rotorScale25]
  for(let i=0;i<78;i++){
    // Keep the valve collision shape out of the random rubble pool.
    const id=i%6,dims=new V(...forms[id])
    const b=new Body({mass:9.6*dims.x/.265,shape:new Box(new Vec3(...forms[id].map(d=>d*.5))),
      angularDamping:.17,linearDamping:.045,sleepSpeedLimit:.14,sleepTimeLimit:.36})
    b.addEventListener('collide',()=>contacts++)
    free.push({b,id,dims})
  }
  for(let j=0;j<40;j++){
    const dims=new V(...rotorScale25)
    const b=new Body({mass:4.6,shape:new Box(new Vec3(...rotorScale25.map(x=>x*.5))),angularDamping:.185,linearDamping:.049,sleepSpeedLimit:.126,sleepTimeLimit:.38})
    b.addEventListener('collide',()=>contacts++)
    fittings.push({b,id:6,dims})
  }
  function sleep(a){
    alive.delete(a)
    world.removeBody(a.handle.b)
    const pool=a.id===6?fittings:free
    pool.push(a.handle);a.handle=null
  }
  function attach(a){
    const pool=a.id===6?fittings:free
    const i=pool.findIndex(h=>h.id===a.id)
    if(i<0)return false
    const handle=pool.splice(i,1)[0],b=handle.b
    b.position.copy(a.p);b.quaternion.copy(a.q)
    b.velocity.copy(a.v);b.angularVelocity.copy(a.omega)
    b.force.setZero();b.torque.setZero();b.aabbNeedsUpdate=true;b.wakeUp()
    b.angularDamping=.17;b.linearDamping=.045
    a.handle=handle;alive.add(a);world.addBody(b)
    peak=max(peak,alive.size)
    return true
  }
  function fresh(id,level,color,location,orientation,velocity,spin,age=0){
    const dims=new V(...forms[id])
    return {id,floor:level,color,p:location,q:orientation,v:velocity,omega:spin,age,dims,
      solid:id===3||id===2||id===5||id===6,transform:new M(),inverse:new M(),visible:false}
  }
  function release(c){
    const {floor,x,y,z,kind,r,seed}=c
    const rnd=rng(seed*37+1379),deck=kind==='deck',post=kind==='post'
    if(kind==='wall')for(const Z of standpipes25){
      if(!valveFalls25(c,Z))continue
      const side=Math.sign(c.x),tag=floor+'/'+side+'/'+Z
      if(released.has(tag))continue
      const a=fresh(6,floor,0xffffff,new V(side*31.423,(floor-1)*H+1.44,Z),new Q().setFromAxisAngle(up,side<0?Math.PI:0),
         new V(-side*(1.3+r*.45),.244+.33*(1.42-y),.72*(Z-z)),
         new V(3.2+sin(seed),3.1*cos(seed),side*4.51))
      if(attach(a)){released.add(tag);saved.push(a)}
    }
    const total=deck?17:post?10:c.pier?21:r<.4?3:12
    const rush=post?.79:deck?.62:1
    for(let i=0;i<total&&free.length;i++){
      const angle=i*2.399963+rnd()*.32,k=r*(.13+.61*rnd())
      const vx=cos(angle),vz=sin(angle)
      const axis=c.axis==='x',out=axis?(x>0?-1:1):(z>30?-1:1)
      const X=x+(deck||post?vx*k:axis?0:vx*k)
      const Z=z+(deck||post?vz*k:axis?vx*k:0)
      const level=deck&&floor>1?floor-1:floor
      const Y=(level-1)*H+(deck?(floor===1?.18:H-.272-.265*rnd()):post?y+(.18+.74*rnd())*(4.02-y):max(.19,min(3.724,y+vz*k)))
      const vx1=(deck||post?vx*.8:axis?out:vx*.58)
      const vz1=(deck||post?vz*.8:axis?vz*.58:out)
      const speed=rush*(1.14+2.42*rnd())
      const id=deck&&i%3===1?5:free[(i*7+3)%free.length].id
      const a=fresh(id,level,colours[Math.floor(rnd()*(kind==='wall'?8:6))],new V(X,Y,Z),new Q().setFromEuler(new T.Euler(rnd(),angle,rnd())),
        new V(vx1*speed,deck&&floor>1?-.68-.96*rnd():.25+1.16*rnd(),vz1*speed),
        new V(9*rnd()-4.5,8*rnd()-4,9*rnd()-4.5))
      if(attach(a))saved.push(a)
    }
    if(saved.length>680){
      for(let k=0;k<saved.length&&saved.length>680;)if(!saved[k].handle)saved.splice(k,1);else k++
    }
    dirty=true
  }
  function neighbouring(){
    for(const b of blockers)world.removeBody(b)
    blockers.length=0
    if(!n||!alive.size)return
    const mounts=byFloor[n].solids
    for(const b of mounts){
      if(b.hazard16||b.disabled||b.rayOnly||b.isEmpty()||b.max.y<.12||b.min.y>2.44)continue
      if(blockers.length>=18)break
      const d=b.getSize(scratch)
      if(max(d.x,d.z)>7.9||min(d.x,d.y,d.z)<.095)continue
      const p=b.getCenter(origin)
      let close=false
      for(const u of alive)if(u.floor===n&&(p.x-u.p.x)**2+(p.z-u.p.z)**2<9.12){close=true;break}
      if(close)fixed(p.x,p.y+H*(n-1),p.z,d.x,d.y,d.z,true)
    }
  }
  function uploadPieces(){
    proxy.makeEmpty();rings.count=mesh.count=contact.count=0
    for(const a of saved){
      const p=a.p,y=p.y-H*(n-1)
      a.visible=!!n&&(a.floor===n||n===1&&p.z<.45&&p.y>3||a.floor===n-1&&y>-.93)
      if(!a.visible)continue
      model.position.copy(p);model.position.y=y-(a.age>.47?.017:0)
      model.scale.copy(a.dims);model.quaternion.copy(a.q)
      set(a.id===6?rings:mesh,a.color)
      if(a.solid){
        a.transform.copy(model.matrix);a.inverse.copy(model.matrix).invert()
        proxy.union(localBox.copy(cube).applyMatrix4(a.transform))
      }
      if(y>.017&&y<.54&&a.floor===n){
        model.position.set(p.x,.012,p.z)
        model.rotation.set(-Math.PI*.5,0,0)
        model.scale.set(a.dims.x*2.2,a.dims.z*2.2,1)
        set(contact,0xffffff)
      }
    }
    proxy.disabled=proxy.isEmpty()
    upload(mesh);upload(rings);upload(contact);dirty=false
  }
  const localBox=new B()
  function update(dt){
    if(dirty)neighbouring()
    if(alive.size){
      carry=min(.08,carry+dt)
      const step=1/75
      while(carry>=step){
        carry-=step;clock+=step
        world.step(step)
        for(const a of alive){
          const b=a.handle.b
          a.age+=step;a.p.copy(b.position);a.q.copy(b.quaternion)
          if(a.floor>1&&a.p.y<(a.floor-1)*H-.19){a.floor--;through++}
          a.v.copy(b.velocity);a.omega.copy(b.angularVelocity)
          if(a.age>1.92){b.linearDamping=.74;b.angularDamping=.84}
          if(b.sleepState===Body.SLEEPING||a.age>3.6&&b.velocity.lengthSquared()<.43||a.age>7)sleep(a)
        }
      }
      uploadPieces()
    }else if(dirty)uploadPieces()
  }
  function reset(){
    for(const a of alive)sleep(a)
    saved.length=0;released.clear();through=peak=contacts=carry=clock=0;dirty=true;open([])
    neighbouring();uploadPieces()
  }
  function show(level){
    n=level;dirty=true;neighbouring();uploadPieces()
  }
  function save(){
    return saved.map(a=>[a.floor,a.id,a.color,...a.p.toArray().map(pin),...a.q.toArray().map(pin),
      ...(a.handle?[...a.v.toArray().map(pin),...a.omega.toArray().map(pin),pin(a.age)]:[])])
  }
  function restore(rows,cuts=[]){
    reset()
    for(const c of cuts)for(const z of standpipes25)if(valveFalls25(c,z))
       released.add(c.floor+'/'+Math.sign(c.x)+'/'+z)
    for(const row of rows.slice(-680)){
      if(!Array.isArray(row)||![10,17].includes(row.length)||!row.every(Number.isFinite))continue
      const [level,id,col]=row
      if(!Number.isInteger(level)||level<1||level>7||!Number.isInteger(id)||!forms[id]||
        abs(row[3])>54||abs(row[4])>45||abs(row[5])>85||row.slice(6).some(x=>abs(x)>94))continue
      const a=fresh(id,level,col,new V().fromArray(row,3),new Q().fromArray(row,6).normalize(),new V(),new V())
      if(row.length===17){a.v.fromArray(row,10);a.omega.fromArray(row,13);a.age=row[16];attach(a)}
      saved.push(a)
    }
    show(n)
  }
  function snapshot(){return {active:alive.size,fittings25:released.size,visibleFittings25:rings.count,pieces:saved.length,peak,contacts,through,
    finite:saved.every(a=>[...a.p.toArray(),...a.q.toArray()].every(Number.isFinite)),
    ward:saved.filter(a=>a.floor===2&&a.p.x<-10.12&&a.p.x>-19.61&&a.p.z>11.63&&a.p.z<19.88).length}}
  return {show,release,update,save,restore,reset,snapshot,open}
}
