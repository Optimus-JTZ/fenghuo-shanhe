import * as T from '../vendor/three.module.js'
import {valveFalls25} from './fittings25.js'
import {bags15} from './props.js'

const V=T.Vector3,B=T.Box3,M=T.Matrix4,H=4.15
const {abs,min,max}=Math
const box=(x,y,z,rx,ry,rz)=>new B(new V(x-rx,y-ry,z-rz),new V(x+rx,y+ry,z+rz))
const temp=new V(),size=new V(),matrix=new M()
const zero=new M().makeScale(0,0,0)
const unit=box(0,0,0,.5,.5,.5)
const wall=(x,z)=>abs(z)<.84||abs(z-54)<.74||abs(x)>31.51
const shared=[1,3,4,5,6]

function axisPiece(x,y,z,w,h,d,scope){
  if(scope==='street')return z<4.1&&z>-.86&&y>3.88
  if(scope==='annex')return z<.72&&z>-.78&&y>-.16
  if(scope==='floor')return y>=.01&&y<4.2&&z<54.1
  if(scope==='front'){
    if(w>=6&&d>=3.8&&(y>4.31||y<0))return true
    return abs(z-20)<.54||abs(abs(x)-20)<.32&&z>1
  }
  if(w>=5.66&&d>=1.98&&(y>4||y<0))return true
  if(wall(x,z))return true
  if(scope==='roof')return false
  if(y>3.48&&(w>3||d>3))return true
  if(abs(abs(x)%8-4)<.87&&h>.045&&w<1.39&&d<1.39&&y>.26){
    for(const p of [5,13,21,33,41,49])if(abs(z-p)<.54)return true
  }
  return false
}

// Plane-by-plane subtraction. Only the part actually intersected is
// replaced. The same cuts feed the raster meshes, shadow pass, bullet
// rays, indirect-light boxes and (where applicable) the walking volumes.
function carve(rects,cells){
  let touched=false
  for(const b of rects){
    const stop=cells.length
    for(let i=stop-1;i>=0;i--){
      const a=cells[i]
      if(a.max.x<=b.min.x||a.min.x>=b.max.x||a.max.z<=b.min.z||a.min.z>=b.max.z||
        a.max.y<=b.min.y||a.min.y>=b.max.y)continue
      touched=true
      cells.splice(i,1)
      const work=a.clone()
      for(const axis of ['y','z','x']){
        if(work.min[axis]<b.min[axis]){
          if(b.min[axis]-work.min[axis]>.007){
            const piece=work.clone();piece.max[axis]=b.min[axis];cells.push(piece)
          }
          work.min[axis]=b.min[axis]
        }
        if(work.max[axis]>b.max[axis]){
          if(work.max[axis]-b.max[axis]>.007){
            const piece=work.clone();piece.min[axis]=b.max[axis];cells.push(piece)
          }
          work.max[axis]=b.max[axis]
        }
      }
    }
  }
  return touched
}

function rectangles(c,n,rects){
  const {floor,x,y,z,r,kind,axis}=c
  if(kind==='span'){
    if(n===floor||n===floor-1){
      const y=n===floor?.89:H-.15
      // Falling furniture leaves with the slab. A narrow border is left
      // for the still-supported purlins on the adjoining span.
      rects.push(box(x,y,z,c.rx,n===floor?1.69:.72,c.rz))
      if(z<4.5&&n===floor-1)rects.push(box(x,2.37,0,c.rx,2.23,.81))
    }
    if(n===1&&floor>=3&&z<4.5){
      const centre=(floor-1.5)*H
      rects.push(box(x,centre,1.52,c.rx+.24,H*.526,2.62))
    }
    return
  }
  if(floor!==n&&!(kind==='deck'&&floor===n+1)&&!(n===1&&kind==='wall'&&abs(z)<.74))return
  const Y=y+H*(floor-n)
  if(kind==='post'){
    rects.push(box(x,(Y+4.22)*.5,z,.62,(4.22-Y)*.5,.62))
    return
  }
  const edge=kind==='wall',wide=axis==='x',slab=kind==='deck'
  const start=slab?-.62:-.52
  for(let i=-2;i<=2;i++){
    const t=i*r*.37,g=r*[.63,.92,1,.945,.57][i+2],s=r*.194
    const u=Math.sin(i*13.71+3.11*x+.31*z)*r*.089
    if(slab)rects.push(box(x+u,n===floor?-.334:Y-.112,z+t,g,n===floor?.354:.604,s))
    else if(edge){
      const h=Y+t
      if(h+s<start)continue
      if(wide)rects.push(box(x,h,z+u,.93,s,g))
      else rects.push(box(x+u,h,z,g,s,.93))
    }
  }
}

function staticBoxes(area,n){
  const out=[]
  for(const b of area.boxes){
    if(b.surfaceTrace||b.structural13||b.disabled||b.rayOnly||!Number.isFinite(b.max.x)||b.isEmpty())continue
    const {x,y,z}=b.getCenter(temp)
    const {x:w,y:h,z:d}=b.getSize(size)
    if(n===1&&b.min.y>4.05&&abs(z)<.5){out.push(b);continue}
    if(y<-.6||y>4.67||z<-.88||z>54.55||abs(x)>32.45)continue
    if(z<0&&n===2&&abs(x)<21)continue
    if((w>3&&d>1.5&&(b.max.y<=.011||b.min.y>4))||wall(x,z)||
       n===2&&(abs(z-20)<.5||abs(abs(x)-20)<.3&&z<20)||
       (h>=3.44&&w<1.12&&d<1.12&&abs(abs(x)%8-4)<.29))out.push(b)
  }
  return out
}

const work=new V()
function surface(ray,contact){
  let best=Infinity
  for(const b of this.split14){
    if(!ray.intersectBox(b,work))continue
    const d=ray.origin.distanceToSquared(work)
    if(d<best){best=d;contact.copy(work)}
  }
  return best<Infinity
}

export function cuts15(scene,surfaces,hall,roof,extra){
  const {shared:structure,upper,layers,m,forecourt}=extra.skin15
  const bank=new T.Group();bank.name='受擊後 · 殘存承重斷面';scene.add(bank)
  const per=[null,...Array.from({length:7},(_,k)=>{
    const n=k+1,area=n===2?surfaces.room:n===7?surfaces.roof:extra.areas[n]
    return {area,boxes:staticBoxes(area,n),visual:[],cloth:[]}
  })]
  const cube=new T.BoxGeometry(),tint=new T.Color(),buckets=new Map()
  const replaced=[],masks=[],hidden=[],parts=[],rotations=[]
  let active=null
  const add=(root,levels,scope)=>{
    if(!root)return
    for(const mesh of root.children){
      if(!mesh.isInstancedMesh||mesh.name||!mesh.instanceColor)continue
      const geometry=mesh.geometry
      const geo=geometry.type
      if(!geometry.userData.valve25&&geo!=='BoxGeometry'&&geo!=='PlaneGeometry'&&geo!=='CylinderGeometry'&&scope!=='street')continue
      if(geo==='PlaneGeometry'&&scope!=='street'&&scope!=='floor'&&scope!=='annex'&&scope!=='roof')continue
      if(scope==='roof'&&geo==='PlaneGeometry'&&!mesh.material.isMeshLambertMaterial)continue
      if(mesh.userData.packedRoof15)continue
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,matrix)
        const e=matrix.elements,x=e[12],y=e[13],z=e[14]
        if(!geometry.userData.valve25&&!axisPiece(x,y,z,abs(e[0]),abs(e[5]),abs(e[10]),scope))continue
        const flat=geo!=='BoxGeometry'||abs(e[1])+abs(e[2])+abs(e[4])+abs(e[6])+abs(e[8])+abs(e[9])>.002
        if(flat&&Math.max(abs(e[0]),abs(e[5]),abs(e[10]))>7)continue
        const b=unit.clone().applyMatrix4(matrix)
        mesh.getColorAt(i,tint)
        const item={mesh,i,b,flat,mat:matrix.clone(),col:tint.clone(),valve:geometry.userData.valve25?{x,z}:null}
        for(const n of levels)per[n].visual.push(item)
      }
    }
    const view=bags15.get(root)
    if(view)for(const bag of view.bags){
      const p=new V().setFromMatrixPosition(bag.matrix)
      if(root===scene&&p.z<19.3)continue
      for(const n of levels)per[n].cloth.push({bag,view,p})
    }
  }
  add(structure,shared,'common');add(upper,[3,4,5,6],'common')
  for(const n of shared)add(layers[n].group,[n],'floor')
  add(forecourt.lower,[1],'annex');add(forecourt.upper,[1],'street')
  add(hall,[2],'front');add(scene.userData.receivingHall,[2],'common')
  add(roof,[7],'roof')
  // Spatial broad phase for physical damage. Intersect only static
  // primitives in touched 4 m cells. Geometry spanning several bins has
  // one visit stamp so carving still observes every cut exactly once.
  const cellX=x=>Math.min(16,Math.max(0,Math.floor((x+32)/4)))
  const cellZ=z=>Math.min(13,Math.max(0,Math.floor(z/4)))
  const candidates=[]
  let stamp=0
  for(let i=1;i<per.length;i++){
    const data=per[i]
    const bins=data.bins=Array.from({length:17*14},()=>[])
    for(const item of data.visual){
      const b=item.b
      for(let z=cellZ(b.min.z);z<=cellZ(b.max.z);z++)
        for(let x=cellX(b.min.x);x<=cellX(b.max.x);x++)bins[z*17+x].push(item)
    }
  }
  function query(data,rects){
    candidates.length=0;stamp++
    for(const b of rects){
      for(let z=cellZ(b.min.z);z<=cellZ(b.max.z);z++)
        for(let x=cellX(b.min.x);x<=cellX(b.max.x);x++)for(const item of data.bins[z*17+x]){
          if(item.stamp===stamp||!item.b.intersectsBox(b))continue
          item.stamp=stamp;candidates.push(item)
        }
    }
    return candidates
  }
  const bagSource=bags15.get(scene)
  if(bagSource)for(const bag of bagSource.bags){
    const p=new V().setFromMatrixPosition(bag.matrix)
    if(p.z>19.38)per[2].cloth.push({bag,view:bagSource,p})
  }
  // Preallocate three common material streams. Other original materials
  // are rare (e.g. metal side shutters) and retain their own shader keys.
  function batch(mat){
    if(!buckets.has(mat)){
      const bin=[]
      buckets.set(mat,bin)
    }
    const bins=buckets.get(mat)
    let mesh=bins.find(o=>o.count<o.instanceMatrix.count)
    if(!mesh){
      mesh=new T.InstancedMesh(cube,mat,512)
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.setColorAt(0,tint.set(0xffffff))
      mesh.instanceColor.setUsage(T.DynamicDrawUsage)
      mesh.name='保留斷面';mesh.frustumCulled=false
      mesh.castShadow=mesh.receiveShadow=!mat.transparent
      mesh.count=0;mesh.visible=false;bank.add(mesh);bins.push(mesh)
    }
    return mesh
  }
  for(const mat of [m.wall,m.brick,m.plaster])batch(mat)
  function clear(){
    for(const a of replaced){
      a.mesh.setMatrixAt(a.i,a.mat);a.mesh.instanceMatrix.needsUpdate=true
    }
    replaced.length=0
    for(const b of masks){delete b.split14;delete b.surfaceTrace}
    masks.length=0
    for(const a of hidden){a.bag.detached15=false;a.view.dirty()}
    hidden.length=0
    if(active&&rotations.length){
      const list=active.area.solids
      for(let i=rotations.length-1;i>=0;i--){
        const {index,n,b}=rotations[i]
        list.splice(index,n,b)
      }
    }
    rotations.length=0
    for(const bins of buckets.values())for(const mesh of bins){
      mesh.count=0;mesh.visible=false
    }
  }
  const baseFacade=scene.userData.syncFacade13
  let spans=[],lastFacade='',lastInput=[]
  if(baseFacade)scene.userData.syncFacade13=rects=>{
    lastInput=rects||[]
    baseFacade(spans.length?lastInput.concat(spans):lastInput)
  }
  function rebuild(n,cuts){
    clear()
    if(baseFacade){
      const first=cuts.filter(c=>c.kind==='span'&&c.floor===3&&c.z<4.5)
      const signature=first.map(c=>c.seed).join(',')
      if(signature!==lastFacade){
        lastFacade=signature;spans=first.map(c=>[c.x-c.rx,.08,c.x+c.rx,4.19])
        scene.userData.syncFacade13(scene.userData.interiorDamage?.facade?.()||lastInput)
      }
    }
    const data=scene.userData.traceGeometry
    if(data){data.bearingRevision=(data.bearingRevision||0)+1;data.version++}
    candidates.length=0;active=per[n]
    if(!active)return
    const rects=[]
    for(const c of cuts)rectangles(c,n,rects)
    if(!rects.length)return
    for(const a of query(active,rects)){
      if(a.valve){
        if(cuts.some(c=>c.floor===n&&c.x*a.valve.x>0&&valveFalls25(c,a.valve.z))){
           a.mesh.setMatrixAt(a.i,zero);a.mesh.instanceMatrix.needsUpdate=true;replaced.push(a)
        }
        continue
      }
      parts.length=0;parts.push(a.b)
      if(!carve(rects,parts))continue
      if(a.flat&&!rects.some(b=>b.containsPoint(a.b.getCenter(temp))))continue
      a.mesh.setMatrixAt(a.i,zero);a.mesh.instanceMatrix.needsUpdate=true;replaced.push(a)
      if(a.flat)continue
      for(const b of parts){
        const mesh=batch(a.mesh.material)
        b.getSize(size)
        matrix.makeScale(size.x,size.y,size.z).setPosition(b.getCenter(temp))
        mesh.setMatrixAt(mesh.count,matrix)
        mesh.setColorAt(mesh.count++,a.col)
      }
    }
    for(const bins of buckets.values())for(const mesh of bins)if(mesh.count){
      mesh.visible=true
      for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
        attr.clearUpdateRanges()
        attr.addUpdateRange(0,mesh.count*attr.itemSize)
        attr.needsUpdate=true
      }
    }
    // A sack which loses its full bearing falls away even if its centre
    // was just above the original hole. Preserve off-axis neighbours.
    for(const a of active.cloth)if(rects.some(b=>
      a.p.x>b.min.x-.18&&a.p.x<b.max.x+.18&&a.p.z>b.min.z-.14&&a.p.z<b.max.z+.14&&
      a.p.y>b.min.y-.083&&a.p.y<b.max.y+1.46)){
      a.bag.detached15=true;hidden.push(a);a.view.dirty()
    }
    for(const b of active.boxes){
      parts.length=0;parts.push(b)
      if(!carve(rects,parts))continue
      b.split14=parts.slice();b.surfaceTrace=surface;masks.push(b)
      const list=active.area.solids,i=list.indexOf(b)
      if(i<0)continue
      const blocks=parts.filter(p=>p.min.y<1.8&&p.max.y>.065)
      list.splice(i,1,...blocks)
      rotations.push({b,index:i,n:blocks.length})
    }
  }
  function snapshot(){return {replaced:replaced.length,masks:masks.length,sacks:hidden.length,candidates:candidates.length,
    sources:per.slice(1).map(d=>[d.visual.length,d.boxes.length,d.cloth.length])}}
  return {rebuild,snapshot}
}
