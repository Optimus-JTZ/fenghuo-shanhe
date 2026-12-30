import * as T from '../vendor/three.module.js'
import {fieldCloth29} from './camp29.js'
import {masonry29} from './mason29.js'
import {earthFinish28} from './loam28.js'
import {pitch28} from './roof28.js'
import {loose25} from './bearings25.js'
import {rng} from './materials.js'
const {abs,min,max,floor,ceil,sin,cos,hypot,round}=Math
const V=T.Vector3,M=T.Matrix4,B=T.Box3
const temp=new T.Object3D(),color=new T.Color(),center=new V(),size=new V(),origin=new V()
const clamp=T.MathUtils.clamp
// A pristine wall is one panel. On impact only that panel is partitioned
// into running bond, on the original surface. All rendering, light transport,
// bullets, footsteps and the support graph use this single occupancy mask.
function split(part){
  const isDeck=part.kind==='floor'||part.kind==='roof'
  const across=isDeck||!!part.axis!==!!part.p.c
  const wood=part.material==='oak'||part.material==='linen'
  const width=across?part.W:part.D,height=isDeck?part.D:part.H
  const cols=max(1,ceil(width/(wood?.154:.21))),rows=max(1,ceil(height/(wood?.244:.139)))
  const layer={
    cols,rows,width,height,across,isDeck,wood,
    du:width/cols,dv:height/rows,mid:across?part.X:part.Z,lift:isDeck?part.Z:part.Y,
    live:new Uint8Array(cols*rows).fill(1),missing:0
  }
  part.grid=layer
  part.fields19=[]
  return layer
}
export function partition19(site,effects){
  const scar=new T.Group();scar.name='开裂后的砖层';site.root.add(scar)
  const streams=new Map(),changed=new Set(),old=[]
  const kit=site.fabric
  const bevel=new T.DodecahedronGeometry(.56,0)
  const hull=new T.BoxGeometry()
  function buffer(name,geo,mat){
    let g=streams.get(name)
    if(g)return g
    const mesh=new T.InstancedMesh(geo,mat,128)
    mesh.name='剥落 · '+name;mesh.visible=false;mesh.count=0
    mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.setColorAt(0,new T.Color());mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    scar.add(mesh)
    g={mesh,limit:128};streams.set(name,g)
    return g
  }
  function write(g,X,Y,Z,W,H,D,col,ax=0,ay=0,az=0){
    let mesh=g.mesh
    if(mesh.count>=g.limit){
      const grow=new T.InstancedMesh(mesh.geometry,mesh.material,g.limit*2)
      grow.name=mesh.name;grow.frustumCulled=false;grow.receiveShadow=grow.castShadow=true
      grow.instanceMatrix.setUsage(T.DynamicDrawUsage)
      grow.setColorAt(0,new T.Color());grow.instanceColor.setUsage(T.DynamicDrawUsage)
      grow.instanceMatrix.array.set(mesh.instanceMatrix.array)
      grow.instanceColor.array.set(mesh.instanceColor.array);grow.count=mesh.count
      scar.remove(mesh);mesh.dispose();scar.add(grow)
      g.limit*=2;g.mesh=mesh=grow
    }
    temp.position.set(X,Y,Z);temp.scale.set(W,H,D);temp.rotation.set(ax,ay,az)
    temp.updateMatrix();mesh.setMatrixAt(mesh.count,temp.matrix)
    mesh.setColorAt(mesh.count++,col?.isColor?col:color.setHex(col))
  }
  // Local to world mapping is axis-aligned for all plot headings.
  function xyz(q,L,u,v,out){
    const a=L.mid+u,b=L.lift+v
    return L.isDeck?out.set(a,q.slope28?q.Y-q.slope28*(b-q.Z):q.Y,b):L.across?out.set(a,b,q.Z):out.set(q.X,b,a)
  }
  function dimensions(q,L,du,dv,out){
    return L.isDeck?out.set(du,q.H,dv):L.across?out.set(du,dv,q.D):out.set(q.W,dv,du)
  }
  function discard(q){
    for(const b of q.fields19||[])b.disabled=true
    if(q.fields19)q.fields19.length=0
    changed.delete(q)
  }
  function remesh(q){
    const L=q.grid
    const {rows:ny,cols:nx,du,dv,live,width,height}=L
    const cut=new Uint8Array(live.length)
    discard(q)
    changed.add(q);q.box.disabled=true
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const start=i+j*nx
      if(cut[start]||!live[start])continue
      let w=1,h=1
      while(i+w<nx&&live[start+w]&&!cut[start+w])w++
      extend:while(j+h<ny){
        for(let v=0;v<w;v++)if(!live[start+h*nx+v]||cut[start+h*nx+v])break extend
        h++
      }
      for(let e=0;e<h;e++)cut.fill(1,start+e*nx,start+e*nx+w)
      xyz(q,L,(i+w*.5)*du-width*.5,(j+h*.5)*dv-height*.5,center)
      dimensions(q,L,du*w,dv*h,size)
      const b=new B().setFromCenterAndSize(center,size)
      if(q.slope28)pitch28(q,b)
      b.strike=q.box.strike;b.part19=q;b.patch19=true
      site.area.boxes.push(b);site.area.solids.push(b);q.fields19.push(b)
      site.area.grid19.add(b,true);old.push(b)
    }
    for(const rec of q.records)site.fabric.toggle(rec,false)
    // A vertical post only transmits the surviving continuous section.
    let narrow=nx
    for(let y=0;y<ny;y++){
      let intact=0
      for(let x=0;x<nx;x++)intact+=live[y*nx+x]
      narrow=min(narrow,intact)
    }
    q.health=1-L.missing/live.length
    q.section=narrow/nx
  }
  function draw(){
    for(const {mesh} of streams.values())mesh.count=0
    for(const q of changed){
      if(q.broken||!q.grid)continue
      const L=q.grid,base=q.cloth29?buffer('cloth29',hull,fieldCloth29()):q.rock29?buffer('stone29',hull,masonry29()):q.glaze28?buffer('mud28',hull,earthFinish28()):buffer(q.material,hull,kit.m[q.material])
      for(const b of q.fields19){
        b.getCenter(center);b.getSize(size)
        if(q.slope28){
          const lift=Math.hypot(1,q.slope28)
          write(base,center.x,center.y,center.z,size.x+.001,q.H/lift,size.z*lift+.001,q.color,Math.atan(q.slope28))
        }else write(base,center.x,center.y,center.z,size.x+.001,size.y+.001,size.z+.001,q.cloth29||q.rock29||q.glaze28||q.color)
      }
      const {cols:nx,rows:ny,du,dv,height,width,live}=L
      const stone=buffer(L.wood?'splint':'tumble',L.wood?hull:bevel,L.wood?kit.m.oak:kit.m.dust)
      const rand=rng(157+q.id*3787)
      const exposed=(i,j)=>i>=0&&j>=0&&i<nx&&j<ny&&!live[j*nx+i]
      for(let v=0;v<ny;v++)for(let u=0;u<nx;u++){
        if(!live[v*nx+u])continue
        const horizontal=exposed(u-1,v)?-1:exposed(u+1,v)?1:0
        const vertical=exposed(u,v-1)?-1:exposed(u,v+1)?1:0
        if(!horizontal&&!vertical)continue
        const a=(u+.5)*du-width*.5,b=(v+.5)*dv-height*.5
        for(let k=0;k<3;k++){
          const x=a+du*(horizontal?.46*horizontal:rand()-.5)
          const y=b+dv*(vertical?.46*vertical:rand()-.5)
          xyz(q,L,x,y,center)
          const spread=k===0?.23:k===1?-.32:.375
          if(L.isDeck)center.y+=spread*q.H
          else if(L.across)center.z+=spread*q.D
          else center.x+=spread*q.W
          const s=.051+rand()*.087
          const hue=L.wood?0xb37f49:q.material==='brick'?(rand()<.52?0xa66548:0x82422b):rand()<.5?0xcdb79c:0x877968
          if(L.wood){
            dimensions(q,L,s*.16,s*1.84,size)
            write(stone,center.x,center.y,center.z,size.x,size.y,size.z,hue,rand()*.21,rand()*.26,rand()*.16)
          }else write(stone,center.x,center.y,center.z,s*1.37,s,s*.89,hue,rand(),rand(),rand())
        }
        // Expose dark mortar along broken courses, not a flat black decal.
        if(!L.wood&&v%2===0){
          xyz(q,L,a,b-.36*dv,center)
          dimensions(q,L,du,.015,size)
          if(L.isDeck)size.y*=1.05
          else if(L.across)size.z*=1.047
          else size.x*=1.047
          write(base,center.x,center.y,center.z,size.x,size.y,size.z,0x584c3c)
        }
      }
    }
    for(const {mesh:g} of streams.values()){
      g.visible=!!g.count
      if(!g.count)continue
      for(const attr of [g.instanceMatrix,g.instanceColor]){
        attr.clearUpdateRanges();attr.addUpdateRange(0,g.count*attr.itemSize);attr.needsUpdate=true
      }
    }
    // Dead subdivisions must not accumulate after repeated bullets.
    if(old.length>320&&old.filter(b=>b.disabled).length>104)compact()
  }
  function compact(){
    const area=site.area
    for(const list of [area.solids,area.boxes,old]){
      let to=0
      for(const a of list)if(!a.patch19||!a.disabled)list[to++]=a
      list.length=to
    }
    area.grid19.rebuild()
  }
  function punch(q,at,radius,force,blast,restoring=false){
    const L=q.grid||split(q)
    const {cols,rows,width,height,du,dv,live}=L
    const U=(L.across?at.x:at.z)-L.mid+.5*width,V=(L.isDeck?at.z:at.y)-L.lift+.5*height
    const seed=round(1009*at.x+173*at.y+31*at.z+q.id*2387)
    const rand=rng(seed),ratio=L.wood?1.15:.91
    let removed=0,mu=0,mv=0
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const k=i+j*cols
      if(!live[k])continue
      const u=(i+.5)*du,v=(j+.5)*dv
      const dist=hypot(u-U,(v-V)/ratio)
      if(dist>radius*(.861+rand()*.289)+min(.087,du*.52))continue
      live[k]=0;removed++;mu+=u;mv+=v
      if(!restoring&&removed<=24&&(removed<4||rand()<.41)){
        xyz(q,L,u-width*.5,v-height*.5,center)
        dimensions(q,L,du*.948,dv*.943,size).multiplyScalar(.872)
        effects.throwPiece(center,size,at,force,q.material,L.wood?0xa47853:q.material==='brick'?0xc2835f:0xb4aaa1,blast&&removed<=2)
      }
    }
    if(!removed)return false
    loose25(L,(i,j,k)=>{
      const u=(i+.5)*du,v=(j+.5)*dv
      removed++;mu+=u;mv+=v
      if(!restoring&&(k<9||k<48&&k%4===1)){
        xyz(q,L,u-width*.5,v-height*.5,center)
        dimensions(q,L,.941*du,.94*dv,size)
        effects.throwPiece(center,size,at,min(.307,force*.31),q.material,
          L.wood?0x9d704c:q.material==='brick'?0xb67350:0xb4a98e,k===0)
      }
    })
    if(!restoring){
      xyz(q,L,mu/removed-width*.5,mv/removed-height*.5,center)
      site.doors20?.open(q,center,removed*du*dv)
    }
    L.missing+=removed
    remesh(q)
    effects.erase(q)
    return true
  }
  function snapshot(q){
    const a=[]
    if(!q.grid)return a
    let start=-1
    for(let i=0;i<=q.grid.live.length;i++){
      if(q.grid.live[i]===0){if(start===-1)start=i}
      else if(start!==-1){a.push(start,i-start);start=-1}
    }
    return a
  }
  function restore(q,data){
    const L=split(q)
    for(let i=0;i+1<data.length;i+=2){
      L.live.fill(0,data[i],data[i]+data[i+1])
      L.missing+=data[i+1]
    }
    remesh(q)
  }
  function clear(){
    for(const q of changed){q.grid=null;discard(q)}
    changed.clear()
    for(const b of old)b.disabled=true
    compact()
    draw()
  }
  return {punch,restore,snapshot,draw,clear,discard,changed}
}
