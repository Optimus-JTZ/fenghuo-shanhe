import * as T from '../vendor/three.module.js'
import {pieces20} from './pieces20.js'
import {rng} from './materials.js'
const V=T.Vector3,M=T.Matrix4,B=T.Box3,Q=T.Quaternion
const {sin,cos,abs,PI,min,max,hypot,ceil,floor}=Math
const obj=new T.Object3D(),world=new M(),matrix=new M(),off=new M().makeScale(0,0,0).setPosition(0,-173,0)
const identity=new V(1,1,1),at=new V(),dims=new V(),tone=new T.Color()
const tint=[0x745c45,0xb5906d,0x876048,0xb79c7b,0x71513b]
const tiles=[0x999894,0x827972,0x7f746c,0xb5adaa,0x756861,0x908580]
// IDs are outside the old area.parts array. All existing footprints,
// archived bullet masks and supply indices remain valid across editions.
export function splits20(site,fx){
  const assets=pieces20(),parts=new Map(),rows=new Map()
  const group=new T.Group();group.name='屋架与砖堆';site.root.add(group)
  const slabs=[],dirty=new Set()
  const stats={joists:0,beams:0,tiles:0,walls:0,blocks:0,splinters:0,lost:0,impacts:0}
  const family=(geo,mat,name,capacity)=>{
    const mesh=new T.InstancedMesh(geo,mat,capacity)
    mesh.name=name;mesh.frustumCulled=false;mesh.visible=false;mesh.count=0
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.setColorAt(0,tone.set(0xffffff));mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
    const entry={mesh,capacity}
    slabs.push(entry)
    return entry
  }
  const truss=assets.joists.map((g,i)=>family(g,assets.wood,'断木 '+i,1376))
  const stone=family(assets.brick,assets.stone,'相连的残砖',2560)
  const cap=family(assets.tile,assets.ceramic,'未松脱的小瓦',2160)
  function build(row){
    const [id,parent,type,X,Y,Z,W,H,D,seed]=row
    if(parts.has(id))return parts.get(id)
    const src=site.parts[parent]
    if(!src?.broken||!row.every(Number.isFinite))return null
    const wood=type<2,roof=type===1
    const q={id,kind:wood?'truss20':'brick20',level:src.level,p:src.p,parent20:src,broken:true,immune:true,
      material:wood?'oak':'brick',X,Y,Z,W,H,D,box:new B().setFromCenterAndSize(at.set(X,Y,Z),dims.set(W,H,D)),records:[]}
    q.box.strike=wood?'timber':'masonry'
    const columns=[],rand=rng(seed),r=(a,b)=>a+rand()*(b-a)
    const side=W<D,L=side?D:W,Bw=side?W:D
    function add(g,x,y,z,l,h,w,c,rx=0,ry=0,rz=0){
      const {mesh}=g
      if(mesh.count===g.capacity)return false
      const k=mesh.count++
      obj.position.set(side?z:x,y,side?-x:z)
      obj.scale.set(l,h,w)
      obj.rotation.set(rx,ry+(side?PI*.5:0),rz,'YXZ');obj.updateMatrix()
      mesh.setMatrixAt(k,off);mesh.setColorAt(k,tone.setHex(c))
      mesh.instanceColor.needsUpdate=true;mesh.visible=true
      columns.push({mesh,k,local:obj.matrix.clone()})
      return true
    }
    if(wood){
      const n=max(1,ceil(Bw/.221))
      const deep=Bw>.27&&H>.12
      for(let k=0;k<n;k++){
        const span=Bw/n,zc=-Bw*.5+(k+.5)*span
        add(truss[k%3],r(-.012,.012),deep?.21*H:0,zc,L*r(.887,1.04),deep?.5*H:H,span*.986,
          tint[(rand()*tint.length)|0],r(-.04,.04),r(-.027,.018),r(-.021,.021))
      }
      if(deep)for(const s of [-1,1])add(truss[s+1],s*L*.293,-.224*H,0,Bw,.534*H,.103,tint[seed%5],0,PI*.5)
      if(roof){
        const a=max(1,floor(L/.234)),b=max(1,floor(Bw/.38))
        for(let i=0;i<a;i++)for(let j=0;j<b;j++){
          if(rand()<.63)continue
          add(cap,(i+.5)*L/a-L*.5,H*.52+.023,(j+.5)*Bw/b-Bw*.5,.204,.076,.367,
            tiles[(rand()*tiles.length)|0],r(-.09,.1),r(-.12,.12),r(-.08,.08))
        }
      }
    }else{
      const nx=max(1,ceil(L/.283)),ny=max(1,ceil(H/.124))
      const dx=L/nx,dy=H/ny
      for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
        if(i===0&&j===ny-1&&nx>1&&ny>1&&rand()<.49)continue
        const x=-L*.5+(i+.5+(j%2?.142:-.142))*dx
        add(stone,x,(j+.5)*dy-H*.5,0,dx*1.012,dy*1.015,Bw,src.material==='brick'?
          [0xd49871,0xc18c6a,0x904f39,0xb16b46][floor(rand()*4)]:[0xccc2ae,0xafa08f,0xddd2b9][floor(rand()*3)],
          r(-.053,.053),r(-.083,.083),r(-.023,.023))
      }
    }
    if(!columns.length){stats.lost++;return null}
    q.external=item=>{
      if(item)world.compose(item.pos,item.rot,identity)
      for(const part of columns){
        const {mesh,k,local}=part
        mesh.setMatrixAt(k,item?matrix.multiplyMatrices(world,local):off)
        dirty.add(mesh)
      }
    }
    q.slots20=columns.length
    parts.set(id,q);rows.set(id,row)
    return q
  }
  function flush(){
    for(const mesh of dirty)mesh.instanceMatrix.needsUpdate=true
    dirty.clear()
  }
  function clear(){
    parts.clear();rows.clear();dirty.clear()
    for(const {mesh} of slabs){mesh.count=0;mesh.visible=false}
    for(const k in stats)stats[k]=0
  }
  // Skip fragments whose centre is already inside an earlier shell opening.
  function alive(q,x,y,z){
    const g=q.grid
    if(!g)return true
    const u=(g.across?x:z)-g.mid+g.width*.5,v=(g.isDeck?z:y)-g.lift+g.height*.5
    const c=max(0,min(g.cols-1,floor(u/g.du))),r=max(0,min(g.rows-1,floor(v/g.dv)))
    return !!g.live[r*g.cols+c]
  }
  function fracture(q,kick,force,fall){
    const roof=q.kind==='roof',deck=roof||q.kind==='floor'
    const beam=q.kind==='beam'&&max(q.W,q.D)>2.38
    const stone=q.kind==='panel'&&!['oak','linen'].includes(q.material)
    if(!deck&&!beam&&!stone)return false
    if(stone&&(!fall||q.weight<.305))return false
    const tall=q.W<q.D,span=tall?q.D:q.W,across=tall?q.W:q.D
    const seed=1000000+q.id*32
    const rand=rng(q.id*319+q.p.hash),r=(a,b)=>a+rand()*(b-a)
    const clay=roof&&!['tent','works','bunker','line'].includes(q.p.style)
    let made=0
    function piece(i,type,x,y,z,w,h,d,gain){
      const X=q.X+(tall?z:x),Z=q.Z+(tall?x:z),Y=q.Y+y-(q.slope28||0)*(Z-q.Z)
      if(!alive(q,X,Y,Z))return false
      const row=[seed+i,q.id,type,X,Y,Z,tall?d:w,h,tall?w:d,seed+i*71+21]
      const part=build(row)
      if(!part)return false
      const item=fx.drop(part,kick,force*gain,part.external)
      if(!item)return false
      item.body.angularVelocity.scale(.38,item.body.angularVelocity)
      if(type===1)item.body.angularVelocity.z+=q.X<q.p.x?.31:-.31
      part.air=true;made++
      return true
    }
    if(deck||beam){
      const n=beam?min(5,ceil(span/2.16)):min(3,max(2,ceil(span/2.32)))
      const m=beam?1:across>2.027?2:1
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){
        const len=span/n,w=across/m,c=i*m+j
        const X=(i+.5)*len-span*.5,Z=(j+.5)*w-across*.5
        if(q.p.style==='bunker'){
          piece(c,2,X,0,Z,len*.96,q.H,w*.963,.33);continue
        }
        const keep=beam?w:w*r(.44,.882)
        if(piece(c,clay?1:0,X,0,Z,len*r(.804,.991),q.H,keep,beam?.77:.52)){
          if(beam)stats.beams++
          else stats.joists++
        }
        if(!beam&&keep>.55&&w-keep>.18){
          const v=Z+(.5*w-.079)*(c%2?-1:1)
          if(piece(c+8,0,X,.014,v,len*r(.66,.924),.132,.105,.7))stats.beams++
        }
      }
      if(clay){
        const count=min(72,ceil(q.W*q.D*4.27))
        for(let j=0;j<count;j++){
          const t=r(.151,.228),H=q.p.h
          const x=q.X+r(-.49,.49)*q.W,z=q.Z+r(-.49,.49)*q.D
          if(!alive(q,x,q.Y,z))continue
          at.set(x,H+.123+max(0,q.p.d*.5-abs(q.p.v(x,z)))*.262,z)
          dims.set(t,t*.38,t*r(1.16,1.87))
          fx.throwPiece(at,dims,kick,force*r(.326,.736),'clay',tiles[j%tiles.length])
          stats.tiles++
        }
      }
      const nSplinters=min(16,ceil(q.W*q.D*1.36))
      for(let i=0;i<nSplinters;i++){
        at.set(q.X+r(-.49,.49)*q.W,q.Y,q.Z+r(-.49,.49)*q.D)
        if(!alive(q,at.x,at.y,at.z))continue
        dims.set(r(.432,1.119),r(.046,.087),r(.083,.126))
        fx.throwPiece(at,dims,kick,force*r(.27,.821),'batten',tint[i%5])
        stats.splinters++
      }
    }else{
      stats.walls++
      const count=max(1,min(3,floor(q.weight/.68)+1))
      const k=min(.84,span/count),z=min(.37,across)
      const height=min(.588,q.H*.776)
      for(let i=0;i<count;i++){
        const u=(i+.5)*span/count-span*.5
        if(piece(i,2,u,(q.H-height)*r(-.415,.434),0,k*r(.72,.97),height,z,.729))stats.blocks++
      }
      for(let i=0;i<min(29,ceil(q.weight*19));i++){
        at.set(q.X+r(-.46,.46)*q.W,q.Y+r(-.48,.48)*q.H,q.Z+r(-.46,.46)*q.D)
        if(!alive(q,at.x,at.y,at.z))continue
        fx.throwPiece(at,r(.098,.225),kick,force*r(.247,.589),'brick20',q.material==='brick'?0xd39164:0xccc4b3)
      }
    }
    if(q.weight>.174)fx.fog(at.set(q.X,q.Y,q.Z),min(1.947,.62+q.weight),2)
    if(made)fx.areaContact(at.set(q.X,q.Y,q.Z))
    return true
  }
  function collision(a,impact){
    const b=a.part
    if(!b?.parent20||impact<5.81||a.age<.112||fx.flecks.length>470)return
    stats.impacts++
    const wood=b.kind==='truss20'
    const r=rng(b.id),scale=min(1,impact*.058)
    for(let j=0;j<3+floor(scale*6);j++){
      at.copy(a.pos);at.x+=(r()-.5)*b.W;at.z+=(r()-.5)*b.D
      if(wood)dims.set(.105+.27*r(),.028,.055)
      else dims.set(.094,.051,.077).multiplyScalar(.72+r())
      fx.throwPiece(at,dims,a.pos,.455*scale,wood?'batten':'brick20',wood?0xab8865:0xceb394)
    }
  }
  site.onContact19=collision
  function snapshot(){
    return Array.from(rows.values())
  }
  function restore(saved){
    if(saved)for(const row of saved)build(row)
  }
  return {fracture,flush,clear,snapshot,restore,part:id=>parts.get(id),parts,stats,slabs}
}
