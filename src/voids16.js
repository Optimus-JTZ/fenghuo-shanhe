import * as T from '../vendor/three.module.js'
import {rng} from './materials.js'
import {H16 as H} from './bays16.js'
const {abs,min,max,sin,cos}=Math,clamp=T.MathUtils.clamp
const V=T.Vector3,B=T.Box3
const inside=(b,p,r)=>p.x>b.min.x-r&&p.x<b.max.x+r&&p.z>b.min.z-r&&p.z<b.max.z+r
// A puncture has a lip that can be jumped, not an invisible support sheet.
// Static routes and NPC planning receive the same footprints. Medicine,
// stairs and special hand-offs retain protected corridors.
export function voids16(scene,areas,frame,protect){
  const affected=[],open=[],deck=[],panels=[],markers=[],cores=[],planks=[]
  const mat=new T.MeshStandardMaterial({color:0xe6dbc5,roughness:.96,vertexColors:false})
  const steel=new T.MeshStandardMaterial({color:0x77513e,metalness:.49,roughness:.71})
  const grey=new T.MeshLambertMaterial({color:0x4a4034})
  const group=new T.Group();group.name='跨間剪切 · 樓板斷面';scene.add(group)
  const chunks=new T.DodecahedronGeometry(.581,0)
  const make=(g,m,n)=>{
    const o=new T.InstancedMesh(g,m,n)
    o.name='樓板斷面';o.frustumCulled=false;o.castShadow=o.receiveShadow=true
    o.visible=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage)
    o.setColorAt(0,new T.Color());o.instanceColor.setUsage(T.DynamicDrawUsage)
    group.add(o);return o
  }
  const blocks=make(new T.BoxGeometry(),mat,1416)
  const backing=make(new T.BoxGeometry(),grey,284)
  const stone=make(chunks,mat,2072)
  const ties=make(new T.CylinderGeometry(1,1,1,7),steel,616)
  const free=make(new T.BoxGeometry(),mat,1024)
  const obj=new T.Object3D(),v=new V(),q=new V(),up=new V(0,1,0),tint=new T.Color()
  const obstacle=new B()
  obstacle.rayOnly=true;obstacle.strike='masonry';obstacle.disabled=true
  const ray=new T.Ray(),hit=new V(),unit=new B(new V(-.5,-.5,-.5),new V(.5,.5,.5))
  obstacle.surfaceTrace=(input,pt)=>{
    let near=Infinity
    for(const m of panels){
      if(!input.intersectBox(m.bounds,hit))continue
      ray.copy(input).applyMatrix4(m.inv)
      if(!ray.intersectBox(unit,hit))continue
      hit.applyMatrix4(m.matrix)
      const d=input.origin.distanceToSquared(hit)
      if(d<near){near=d;pt.copy(hit)}
    }
    return near<Infinity
  }
  for(const a of areas)if(a)a.boxes.push(obstacle)
  function write(o,col){
    if(o.count>=o.instanceMatrix.count)return
    obj.updateMatrix()
    o.setMatrixAt(o.count,obj.matrix);o.setColorAt(o.count++,tint.setHex(col))
  }
  function add(o,x,y,z,w,h,d,col,rx=0,ry=0,rz=0){
    obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz)
    write(o,col)
  }
  function bar(x,y,z,X,Y,Z,d=.019){
    v.set(X-x,Y-y,Z-z)
    obj.position.set((x+X)*.5,(y+Y)*.5,(z+Z)*.5)
    obj.scale.set(d,v.length(),d);obj.quaternion.setFromUnitVectors(up,v.normalize())
    write(ties,0xad8a75)
  }
  function update(o){
    o.visible=o.count>0
    if(o.count)for(const k of [o.instanceMatrix,o.instanceColor]){
      k.clearUpdateRanges();k.addUpdateRange(0,o.count*k.itemSize);k.needsUpdate=true
    }
  }
  function clear(){
    for(const o of affected){
      const i=o.list.indexOf(o.b)
      if(i>=0)o.list.splice(i,1)
    }
    affected.length=open.length=deck.length=markers.length=panels.length=planks.length=0
    blocks.count=stone.count=backing.count=ties.count=free.count=0
    obstacle.disabled=true;obstacle.makeEmpty()
  }
  let level=0
  const safe=(n,x,z)=>protect(n,x,z)||protect(n-1,x,z)||n===2&&z<2.85&&abs(x)%8<1.75||
    n===2&&abs(x-1.75)<1.87&&abs(z-5.8)<1.43||n===7&&z<3.82&&abs(x)<10
  function bridgeLip(c,rx,rz){
    // Routes above a ward, occupied stair well or mission supply point
    // keep a visible timber bearer rather than floating above the void.
    const pieces=max(2,Math.ceil(rz*7.4)),span=rz*2/pieces
    for(let i=0;i<pieces;i++){
      const z=c.z-rz+span*(i+.5)
      add(blocks,c.x,-.029,z,rx*2+.38,.091,span*.94,i%3?0x786045:0x64523f,.007*sin(i),.005*cos(i),0)
    }
    for(const sign of [-1,1])bar(c.x+sign*rx*.84,.009,c.z-rz-.086,c.x+sign*rx*.84,.009,c.z+rz+.086,.023)
  }
  function routeGuard(n,c){
    const wide=c.kind==='span',rx=wide?c.rx:c.r*.805,rz=wide?c.rz:c.r*.739
    if(n<=1)return false
    // Account for the whole fracture, not only its centre. A failed
    // bay may straddle an intact hand-off or the NW relief route.
    const crosses=(x,z,pad)=>abs(c.x-x)<rx+pad&&abs(c.z-z)<rz+pad
    const route=n===2&&(crosses(-7.78,5.84,1.14)||crosses(-9.71,5.94,1.06)||
      crosses(1.75,5.8,1.4)||crosses(-12.74,14.96,1.52)||crosses(10,17.05,1.45))
    if(route||safe(n,c.x,c.z)||rx<.58||rz<.49){
      bridgeLip(c,rx,rz);return false
    }
    // Leave a strip along the embrasure, keeping a gunner's feet on concrete.
    const l=c.x-rx,r=c.x+rx,a=max(n===2?1.83:1.22,c.z-rz),d=min(53.21,c.z+rz)
    if(d-a<.93){bridgeLip(c,rx,rz);return false}
    const b=new B(new V(l,-.14,a),new V(r,.231,d))
    const list=areas[n].solids
    // A maintained crossing has a physical steel bearer. Jump-through is
    // disabled under occupied targets and when a landing would be inside a prop.
    b.hazard16=1;b.strike='masonry'
    list.push(b);affected.push({b,list})
    open.push(b)
    if(a>c.z-rz+.04)add(blocks,c.x,-.032,(a+c.z-rz)*.5,rx*2+.28,.101,a-c.z+rz+.18,0x695c48)
    // A post may still be standing directly under one part of the opening.
    // Expose its head so that a blocked landing has visible support.
    for(const below of areas[n-1].solids){
      if(below.hazard16||below.disabled||below.rayOnly||below.max.y<.1||below.min.y>1.68)continue
      const l1=max(l,below.min.x-.21),r1=min(r,below.max.x+.21)
      const a1=max(a,below.min.z-.21),d1=min(d,below.max.z+.21)
      if(r1-l1<.08||d1-a1<.08)continue
      const y0=clamp(below.max.y-H,-H+.05,-.31)
      add(blocks,(l1+r1)*.5,y0*.5-.026,(a1+d1)*.5,r1-l1,-y0+.036,d1-a1,0x716557)
    }
    const f=rng(c.seed+1771)
    for(let i=0;i<4;i++){
      const side=i<2?-1:1,axis=i%2
      for(let k=0;k<6;k++){
        const t=(k+f())/6-.5
        const x=axis?c.x+t*rx*2:c.x+side*(rx+.09)
        const z=axis?(a+d)*.5+side*((d-a)*.5+.066):(a+d)*.5+t*(d-a)
        const w=.11+.156*f()
        add(stone,x,.036,z,w,.11+.136*f(),w*1.09,0x817262,f(),f(),f())
      }
    }
    return true
  }
  // A team already stationed above a new hole needs a small *remaining*
  // timber strip, rather than standing on air until an alternative route
  // becomes available. It stays where it was when the slab fractured.
  function braces(){
    if(!open.length||!level)return
    const a=scene.userData.garrisonActors
    const members=scene.userData.garrison13?.members?.()
    const initial=planks.length
    for(const list of [members,a?.friends,a?.foes]){
      if(!list)continue
      for(const unit of list){
        if(!unit.pos||unit.floor&&unit.floor!==level||unit.root&&!unit.root.visible||
          unit.pos.y<-.11||unit.pos.y>.13||unit.loss&&unit.hidden)continue
        const p=unit.pos
        for(const b of open){
          if(!inside(b,p,.041)||planks.some(q=>inside(q,p,.104)))continue
          if(blocks.count>=blocks.instanceMatrix.count-4)break
          const x=p.x,z=(b.min.z+b.max.z)*.5,depth=b.max.z-b.min.z+.33
          for(let j=-1;j<=1;j++)add(blocks,x+j*.262,-.039,z,.249,.093,depth+.049*j,
            j?0x725740:0x8b6e4d,.003,.002*j)
          planks.push(new B(new V(x-.4,-.086,z-depth*.5),new V(x+.4,.01,z+depth*.5)))
        }
      }
    }
    if(planks.length!==initial)update(blocks)
  }
  // Local lips with broken bars, across-the-gap shadow and lower surfaces.
  function rim(n,c){
    const {x,z,rx,rz,floor}=c,h=(floor-n)*H,r=rng(c.seed)
    for(const axis of [false,true])for(const side of [-1,1]){
      const count=Math.ceil((axis?rx:rz)*3.75)
      for(let i=0;i<count;i++){
        const t=(i+.5)/count*2-1
        const X=axis?x+t*rx:x+side*rx,Z=axis?z+side*rz:z+t*rz
        const w=.3+r()*.23
        add(stone,X,h-.134,Z,w,.25+.21*r(),w,0x74675c,.22*r(),r(),r())
        if(i%2)continue
        const span=.32+r()*.94
        bar(X,h-.12,Z,X-(axis?.03:side*span),h-.21-r()*.412,Z-(axis?side*span:.04))
      }
    }
    if(floor===n){
      const gap=frame.address(x,z,n-1)
      // In a vertical chain the view continues through every failed slab.
      // Discard the shallow backing where the next storey also came down.
      let last=gap
      while(last?.down?.state)last=last.down
      const depth=-(n-last.f)*H
      add(backing,x,depth-.18,z,rx*3.74,.26,rz*3.74,0x9d8972)
      for(let k=0;k<31;k++){
        const X=x+(r()-.5)*rx*2,Z=z+(r()-.5)*rz*2
        add(stone,X,depth+.086,Z,.47+.49*r(),.26+.41*r(),.59+.36*r(),0x736b60,r(),r(),r())
      }
    }
  }
  function build(n,cuts){
    clear();level=n
    if(n){
      for(const c of cuts){
        if(c.kind!=='span'&&c.kind!=='deck')continue
        if(c.floor===n)routeGuard(n,c)
        if(c.kind==='span'&&(c.floor===n||c.floor===n+1))rim(n,c)
        if(c.floor>1)deck.push(c)
      }
      for(const c of frame.collapsed)if(n<=c.f+1&&n>=c.f-5||n===1&&c.j===0)markers.push(c)
    }
    braces()
    for(const m of [blocks,backing,stone,ties,free])update(m)
    moving()
  }
  function moving(){
    if(!markers.length)return
    panels.length=0;free.count=0;obstacle.makeEmpty()
    for(const c of markers){
      const y=c.top+c.y-(level-1)*H
      const street=level===1&&c.j===0
      if(!street&&(y< -H*6||y>H+.32))continue
      if(y<-.09&&level<=c.f)continue
      const amount=clamp(abs(c.y)*.7,0,1)
      for(let k=0;k<4;k++){
        const s=k<2?-1:1,t=k%2?-1:1
        const w=c.w*.418,d=c.d*.421
        const X=c.x+c.dx+s*c.w*.212,Z=c.z+c.dz+t*c.d*.212
        const Y=y-.112+s*c.w*.212*sin(c.rz)-t*c.d*.212*sin(c.rx)+.095*amount*sin(k*1.67+c.id)
        const rx=c.rx+.101*amount*sin(k+c.id),rz=c.rz+.089*amount*cos(k+c.id)
        add(free,X,Y,Z,w,.217,d,0x84776b,rx,.072*t*amount,rz)
        if(y>0&&y<4.2&&free.count<512){
          const m=cores[panels.length]??(cores[panels.length]={bounds:new B(),inv:new T.Matrix4(),matrix:new T.Matrix4()})
          m.matrix.copy(obj.matrix);m.inv.copy(m.matrix).invert();m.bounds.copy(unit).applyMatrix4(m.matrix)
          obstacle.union(m.bounds);panels.push(m)
        }
        if(street&&k<2){
          const slide=min(1,-c.y/H)
          add(free,X,max(.15,Y-(1-slide)*2),-.16-1.61*slide,w,1.73,.416,0x908173,slide*1.36,.33*slide*t,c.rz)
        }
      }
    }
    update(free);obstacle.disabled=obstacle.isEmpty()
  }
  const last=new V()
  function resolve(p,x,z,feet,body){
    if(!open.length||!level)return
    last.set(x,0,z)
    for(const b of open){
      if(!inside(b,p,.272))continue
      if(feet>.248||inside(b,last,0))continue
      if(x<=b.min.x-.272)p.x=b.min.x-.272
      else if(x>=b.max.x+.272)p.x=b.max.x+.272
      else if(z<=b.min.z-.272)p.z=b.min.z-.272
      else if(z>=b.max.z+.272)p.z=b.max.z+.272
    }
  }
  function fallAt(p){
    if(!open.length||level<2)return false
    for(const q of planks)if(inside(q,p,.072))return false
    for(const b of open)if(inside(b,p,-.035)){
      // If no valid landing exists, the twisted perimeter steel catches the player.
      for(const solid of areas[level-1].solids){
        if(solid.hazard16||solid.disabled||solid.rayOnly||solid.max.y<.1||solid.min.y>1.68)continue
        if(inside(solid,p,.307))return false
      }
      return true
    }
    return false
  }
  return {build,moving,braces,resolve,fallAt,open,deck,reset:clear,snapshot:()=>({apertures:open.length,fallingPanels:panels.length,retainedTreads:planks.length})}
}
