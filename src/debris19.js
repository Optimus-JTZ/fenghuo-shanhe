import * as T from '../vendor/three.module.js'
import {pieces20} from './pieces20.js'
import {activePairs19} from './collision19.js'
import {World,Body,Vec3} from '../vendor/cannon-es.js'
import {MasonryBox21 as Box} from './boxes21.js'
import {gradient,rng,texture} from './materials.js'
import {scans} from './props.js'
const V=T.Vector3,M=T.Matrix4,Q=T.Quaternion
const {abs,min,max,sin,cos,sqrt,hypot,PI}=Math,H=PI/2
const limit=T.MathUtils.clamp
let geometry
function debrisAssets(){
  if(geometry)return geometry
  const rock=new T.BoxGeometry(1,1,1,3,3,3).toNonIndexed()
  const a=rock.attributes.position,shade=[]
  for(let i=0;i<a.count;i++){
    let x=a.getX(i),y=a.getY(i),z=a.getZ(i)
    const f=min(1,.72/hypot(x,y,z))*(.91+.106*cos(31*x+71*y+83*z))
    const facet=.68+.18*cos(43*Math.floor(i/3))+.14*sin(y*57-z*15)
    a.setXYZ(i,x*f-.292*max(0,x+.55*z-.096),y*f+.033*sin(7*z+22*x),z*f)
    shade.push(facet,facet*.983,facet*.962)
  }
  rock.setAttribute('color',new T.Float32BufferAttribute(shade,3));rock.computeVertexNormals()
  const splinter=new T.BoxGeometry(1,1,1,1,1,4).toNonIndexed()
  const u=splinter.attributes.position
  for(let i=0;i<u.count;i++){
    const x=u.getX(i),y=u.getY(i),z=u.getZ(i)
    u.setXYZ(i,x*(1-.51*z),y*(.97+.23*x),z*(.78+.21*sin(14.2*x+21*y)))
  }
  splinter.computeVertexNormals()
  const glass=new T.TetrahedronGeometry(.671)
  const stone=new T.MeshStandardMaterial({map:scans.rubble_Diffuse,roughness:.96,vertexColors:true})
  const wood=new T.MeshStandardMaterial({map:scans.wood_Diffuse,roughness:.84})
  const pane=new T.MeshStandardMaterial({color:0x9dc5c6,metalness:.24,roughness:.119,transparent:true,opacity:.61,depthWrite:false})
  const impact=texture(256,256,(g,W)=>{
    const rand=rng(4187)
    const grad=g.createRadialGradient(128,128,1,128,128,121)
    grad.addColorStop(0,'#fff');grad.addColorStop(.25,'#eae0cfbc');grad.addColorStop(.82,'#76685d1a');grad.addColorStop(1,'#fff0')
    g.fillStyle=grad;g.fillRect(0,0,W,W)
    for(let j=0;j<74;j++){
      let angle=j*2.398,x=128,y=128
      g.beginPath();g.moveTo(x,y)
      for(let i=0;i<4;i++){
        const r=rand()*28;angle+=rand()*.8-.4
        x+=r*cos(angle);y+=r*sin(angle);g.lineTo(x,y)
      }
      g.strokeStyle=j%8?'#190e08a3':'#ffe0ba50';g.lineWidth=.85+rand()*1.75;g.stroke()
    }
    g.fillStyle='#c8ab8c'
    for(let i=0;i<180;i++){
      const t=i*2.4,r=19+rand()**2*53
      g.fillRect(128+cos(t)*r,128+sin(t)*r,rand()*6,rand()*5)
    }
    g.beginPath()
    for(let k=0;k<39;k++){
      const a=k*2*PI/39,r=19+rand()*16
      g.lineTo(128+cos(a)*r,128+sin(a)*r)
    }
    g.closePath();g.fillStyle='#0e0c0b';g.fill()
  },false)
  const holes=new T.MeshBasicMaterial({map:impact,color:0x64523e,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1.6})
  const dust=new T.SpriteMaterial({map:gradient([[0,'#d3c1a7b9'],[.47,'#ad9e8d78'],[1,'#86756400']]),
    depthWrite:false,opacity:.62,transparent:true})
  geometry={rock,splinter,glass,stone,wood,pane,holes,dust}
  return geometry
}
function layer(group,geo,mat,cap,name){
  const mesh=new T.InstancedMesh(geo,mat,cap)
  mesh.name=name;mesh.visible=false;mesh.count=0;mesh.frustumCulled=false
  mesh.castShadow=mesh.receiveShadow=!mat.transparent
  mesh.setColorAt(0,new T.Color())
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.instanceColor.setUsage(T.DynamicDrawUsage)
  group.add(mesh)
  const free=[],occupied=[]
  let end=0,weak=false
  function allocate(item){
    const k=free.length?free.pop():end<cap?end++:-1
    if(k===-1)return null
    item.mesh=mesh;item.index=k;occupied[k]=item
    item.release=()=>{
      if(occupied[k]!==item)return
      occupied[k]=null
      mesh.setMatrixAt(k,buried);mesh.instanceMatrix.needsUpdate=true;free.push(k)
    }
    mesh.visible=true;mesh.count=max(mesh.count,k+1);mesh.setColorAt(k,item.color);mesh.instanceColor.needsUpdate=true
    return item
  }
  function clear(){mesh.visible=false;mesh.count=end=0;free.length=occupied.length=0}
  return {allocate,clear}
}
const buried=new M().makeScale(0,0,0).setPosition(0,-109,0)
const normal=new V(),up=new V(0,1,0),eye=new V(),fwd=new V(0,0,1)
const q=new Q(),s=new V(),pos=new V(),m=new M(),rot=new M(),origin=new V(),white=new T.Color()
const rand01=(a,b)=>Math.abs((Math.sin(a*72.071+b*7.713)*5851.3)%1)
export function rubble19(site){
  const parent=new T.Group();parent.name='坠落与碎片';site.root.add(parent)
  const assets=debrisAssets()
  const rubble=layer(parent,assets.rock,assets.stone,1100,'断口石料')
  const lumber=layer(parent,assets.splinter,assets.wood,530,'碎木条')
  const shards=layer(parent,assets.glass,assets.pane,396,'残片')
  const textures=pieces20()
  const tiles=layer(parent,textures.tile,textures.ceramic,468,'破瓦')
  const bricks=layer(parent,textures.brick,textures.stone,618,'断砖')
  const strips=layer(parent,textures.joists[2],textures.wood,384,'劈裂木料')
  const pools=[rubble,lumber,shards,tiles,bricks,strips]
  const stamps=layer(parent,new T.PlaneGeometry(),assets.holes,200,'各处弹孔')
  const world=new World({gravity:new Vec3(0,-9.81,0),allowSleep:true})
  world.solver.iterations=7
  activePairs19(world)
  world.defaultContactMaterial.friction=.63
  world.defaultContactMaterial.restitution=.094
  const ground=new Body({mass:0,shape:new Box(new Vec3(62,.175,68)),position:new Vec3(0,-.155,-6)})
  world.addBody(ground)
  const active=[],rests=[],dust=[],cache=[],surfaces=new Map(),holsters=[],flecks=[]
  const stock21=[],spent21=[]
  const blank=()=>new Body({mass:0,shape:new Box(new Vec3(1,1,1))})
  function staticBox21(x,y,z,a,b,c){
    const body=stock21.pop()||blank()
    const shape=body.shapes[0]
    shape.halfExtents.set(a,b,c)
    shape.updateBoundingSphereRadius();body.updateBoundingRadius()
    body.position.set(x,y,z);body.quaternion.set(0,0,0,1)
    body.aabbNeedsUpdate=true
    return body
  }
  // A proxy cannot re-enter the contact cache until both the current
  // and previous contact matrices have aged past its last reference.
  function exchange21(){
    for(let i=spent21.length-1;i>=0;i--){
      const body=spent21[i]
      if(active.length&&world.stepnumber<body.return21)continue
      if(stock21.length<536)stock21.push(body)
      spent21[i]=spent21[spent21.length-1];spent21.pop()
    }
  }
  const detail={hits:0,bounced:0,settled:0,rigid:0,contacts:0,active:0,substeps:0,brokenGlass:0}
  let stepper=0,nextImpact=0,seed=63241,t=0
  const r=(a,b)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  function areaContact(p){
    const grid=site.area.grid19
    const solids=grid.query(p.x-4,p.z-4,p.x+4,p.z+4,true)
    for(let i=0;i<solids.length;i++){
      const b=solids[i]
      if(b.disabled||b.walkOnly19||b.debris19||b.rayOnly||b.distanceToPoint(p)>4.58||b.max.y<.12)continue
      const prev=surfaces.get(b)
      if(prev){prev.touch=t;continue}
      if(surfaces.size>244)break
      b.getSize(s);b.getCenter(pos)
      const solid=staticBox21(pos.x,pos.y,pos.z,s.x*.5,s.y*.5,s.z*.5)
      solid.touch=t;surfaces.set(b,solid);world.addBody(solid)
    }
  }
  // Sleepers remain static contact surfaces. Otherwise active beams would
  // sink into the first ones to settle. Their world boxes are only for
  // broad phase queries, the actual contacts are solved in local space.
  function bed(bound,record,q){
    if(surfaces.has(bound)||bound.disabled||surfaces.size>498)return
    const {pos:a,rot:b}=record
    const body=staticBox21(a.x,a.y,a.z,max(.026,q.W*.482),max(.024,q.H*.482),max(.026,q.D*.482))
    body.quaternion.copy(b);body.aabbNeedsUpdate=true
    body.touch=t;surfaces.set(bound,body);world.addBody(body)
  }
  function nearby(p){
    areaContact(p)
    for(const [part,k] of site.damage?.settled||[]){
      if(!k.bound.disabled&&k.bound.distanceToPoint(p)<5.36)bed(k.bound,k,part)
    }
  }
  function forget(){
    for(const [b,body] of surfaces)if(b.disabled||t-body.touch>5.64||!active.length){
      world.removeBody(body);surfaces.delete(b)
      body.return21=world.stepnumber+2;spent21.push(body)
    }
    if(spent21.length)exchange21()
  }
  function matrix(item){
    m.compose(item.pos,item.rot,item.scale)
    if(item.mesh){
      item.mesh.setMatrixAt(item.index,m);item.mesh.instanceMatrix.needsUpdate=true
    }
    if(item.art){
      rot.compose(item.pos,item.rot,whiteVec).multiply(item.inverse)
      for(let i=0;i<item.art.length;i++){
        const doc=item.art[i]
        m.multiplyMatrices(rot,doc.matrix)
        site.fabric.write(doc,m)
      }
    }
    if(item.external)item.external(item)
  }
  function fog(at,rad,number){
    for(let i=0;i<number&&dust.length<38;i++){
      let p=cache.pop()
      if(!p){const marker=new T.Sprite(assets.dust.clone());marker.name='粉尘';parent.add(marker);p={marker,v:new V()}}
      p.marker.visible=true;p.marker.position.copy(at)
      p.marker.position.x+=r(-rad*.21,rad*.21);p.marker.position.z+=r(-rad*.21,rad*.21)
      p.marker.material.rotation=r(-PI,PI)
      p.radius=rad*r(.4,.92);p.age=0;p.max=r(1.134,3.29)
      p.v.set(r(-.32,.48),r(.142,.466),r(-.28,.24))
      dust.push(p)
    }
  }
  function fade(i){
    const p=dust[i];p.marker.visible=false
    cache.push(p);dust[i]=dust[dust.length-1];dust.pop()
  }
  function draw(at,dir,distance,kind,link){
    while(holsters.length>=184)holsters.shift().item.release()
    const item=stamps.allocate({pos:at.clone(),rot:new Q(),scale:new V(distance,distance,1),color:new T.Color(0xf1dfbf)})
    if(!item)return
    item.rot.setFromUnitVectors(fwd,dir)
    q.setFromAxisAngle(fwd,r(-PI,PI));item.rot.multiply(q);item.pos.addScaledVector(dir,.006)
    matrix(item)
    holsters.push({item,link});detail.hits++
  }
  function mark(at,rule,dir){
    const b=rule.box
    const dx=min(abs(b.min.x-at.x),abs(b.max.x-at.x))
    const dy=min(abs(b.min.y-at.y),abs(b.max.y-at.y))
    const dz=min(abs(b.min.z-at.z),abs(b.max.z-at.z))
    normal.set(0,0,0)
    if(dx<dy&&dx<dz)normal.x=dir.x>0?-1:1
    else if(dy<dz)normal.y=dir.y>0?-1:1
    else normal.z=dir.z>0?-1:1
    draw(at,normal,rule.kind==='pane'?.089:r(.119,.231),rule.kind,rule)
  }
  function erase(part){
    for(let i=holsters.length-1;i>=0;i--)if(holsters[i].link===part){holsters[i].item.release();holsters.splice(i,1)}
  }
  const whiteVec=new V(1,1,1)
  function velocity(at,kick,speed,power){
    const d=new V().subVectors(at,kick)
    if(d.lengthSq()<.001)d.set(r(-1,1),r(.2,.97),r(-1,1))
    d.normalize().multiplyScalar(speed)
    d.x+=r(-.77,.77)*power;d.y+=r(.61,2.49)*power;d.z+=r(-.71,.71)*power
    return d
  }
  function deposit(item){
    matrix(item);detail.settled++
    if(!item.art&&!item.external){
      if(item.isGlass||item.scale.length()<.117){item.release();return}
      while(rests.length>=780)rests.shift().release()
      rests.push(item)
    }
    site.onRest19?.(item)
  }
  function sleep(index,save=true){
    const it=active[index]
    world.removeBody(it.body)
    if(save)deposit(it)
    active[index]=active[active.length-1];active.pop()
  }
  function rigid(item,kick,power,strength,spin=1,loading=false){
    if(!loading&&active.length>=65){
      let i=0
      for(let j=0;j<active.length;j++)if(active[j].age>active[i].age)i=j
      if(active[i].age>1.19&&active[i].pos.y<.47)sleep(i)
      else if(!item.art&&!item.external){flecks.push(item);return}
    }
    const v=item.size||item.scale
    const sx=max(.026,v.x*.482),sy=max(.024,v.y*.482),sz=max(.026,v.z*.482)
    const mass=limit(8*sx*sy*sz*(item.wood?480:1132),.311,320)
    const body=new Body({mass,shape:new Box(new Vec3(sx,sy,sz)),position:new Vec3(item.pos.x,item.pos.y,item.pos.z)})
    body.linearDamping=.064;body.angularDamping=.207
    body.allowSleep=true;body.sleepSpeedLimit=.285;body.sleepTimeLimit=.421
    body.quaternion.copy(item.rot);body.velocity.copy(item.v)
    const w=spin*min(1.24,1.62/max(v.x,v.z,v.y))
    body.angularVelocity.set(w*r(-3.9,3.9),w*r(-5.9,5.9),w*r(-4.7,4.7))
    body.addEventListener('collide',e=>{
      const impulse=abs(e.contact.getImpactVelocityAlongNormal())
      if(impulse<1.88||item.age<.056)return
      detail.contacts++
      if(impulse>4.31&&!item.hit){
        item.hit=true
        if(item.art||v.lengthSq()>.17)fog(item.pos,min(2.61,v.length()*.831),2)
        if(t>nextImpact){site.onDebris19?.(item.pos,min(1.4,impulse*.08),item.wood);nextImpact=t+.079}
        site.onContact19?.(item,impulse)
      }
    })
    item.body=body;world.addBody(body);active.push(item);detail.rigid++
  }
  function throwPiece(at,size,kick,force,material='brick',color=0xb89b78,major=false){
    const wood=['oak','timber','wood','linen','sandbag','batten'].includes(material),glass=material==='glass'
    const type=material==='clay'?3:material==='brick20'?4:material==='batten'?5:wood?1:glass?2:0
    const pool=pools[type]
    if(flecks.length>(type>=3?570:432)&&!major)return
    const scale=size.isVector3?size.clone():new V(size*r(.65,1.22),size*r(.29,.74),size*r(.46,1.02))
    if(type===4&&typeof size==='number')scale.set(size*1.38,size*.467,size*.733)
    if(wood&&typeof size==='number')scale.set(size*.19,size*.234,size*r(1.07,2.47))
    const item=pool.allocate({pos:at.clone(),scale,age:0,wood,isGlass:glass,type,
      rot:new Q().setFromEuler(new T.Euler(r(-2,2),r(-2,2),r(-2,2))),
      v:velocity(at,kick,r(1.45,4.48)*force,force),w:new V(r(-8,8),r(-9,9),r(-7,7)),color:new T.Color(color)})
    if(!item)return
    if(major)rigid(item,kick,force,1)
    else flecks.push(item)
    matrix(item)
  }
  function drop(q,kick,power,external=null,start=null,loading=false){
    if(!q.records?.length&&!external)return
    const at=new V(q.X,q.Y,q.Z),v=new V(q.W,q.H,q.D),large=v.length()>2.45
    const item={part:q,art:q.records,external,age:0,pos:at.clone(),rot:new Q(),scale:whiteVec,size:v,wood:q.box.strike==='timber',
      inverse:new M().makeTranslation(-at.x,-at.y,-at.z),v:velocity(at,kick,power*r(.341,large?.851:2.18),power*.36)}
    if(start){
      item.pos.copy(start.pos);item.rot.copy(start.rot)
      if(start.kick20){
        const s=limit(1.92/max(.78,v.length()),.39,1.62)
        item.v.copy(velocity(start.pos,kick,s*power*2.92,power*.93))
        item.v.y=max(.81*power,item.v.y)
      }else item.v.set(.037,-.23,-.014)
    }
    for(const g of q.records||[])g.batch.mesh.frustumCulled=false
    if(large)item.v.y=min(0,item.v.y)
    rigid(item,kick,power,1,large?.37:.87,loading)
    // Shift the resultant toward the failed footing as the tank pulls
    // the cantilever off level. Its initial rotation then comes from the
    // lever arm of that missing support, not from the incoming round.
    if(!loading&&!start&&q.loss27&&item.body){
      const b=item.body
      let X=0,Z=0
      for(const leg of q.loss27)if(leg.broken){X+=leg.X-q.X;Z+=leg.Z-q.Z}
      if(Math.abs(X)+Math.abs(Z)<.012){
        X=kick.x-q.X;Z=kick.z-q.Z
        if(Math.abs(X)+Math.abs(Z)<.01){X=.417;Z=-.246}
      }
      const w=1./Math.hypot(X,Z)
      X*=w;Z*=w
      b.angularVelocity.set(.741*Z,0,-.741*X)
      b.velocity.x+=.518*X;b.velocity.z+=.518*Z
    }
    if(!loading&&!start&&q.pitch27&&item.body){
      const [x,z,s]=q.pitch27,b=item.body
      // Release the thin member around its foot as the raised frame buckles.
      const speed=s*min(1.12,.833+power*.223)
      const w=speed/max(.551,v.y*.5)
      b.velocity.x+=speed*x;b.velocity.z+=speed*z
      b.angularVelocity.set(w*z,b.angularVelocity.y*.107,-w*x)
    }
    matrix(item)
    return item
  }
  function shatter(part,kick){
    detail.brokenGlass++
    for(let j=0;j<34;j++){
      pos.set(part.X+r(-.49,.49)*part.W,part.Y+r(-.48,.48)*part.H,part.Z+r(-.45,.45)*part.D)
      s.set(r(.044,.157),r(.073,.187),.013)
      throwPiece(pos,s,kick,.618,'glass',0xc0e1ed)
    }
  }
  const axisUp=new V(),flat=new Q()
  function settleAngle(o,h){
    axisUp.copy(up).applyQuaternion(o.rot)
    if(axisUp.y<0)axisUp.negate()
    o.rot.premultiply(flat.identity().slerp(q.setFromUnitVectors(axisUp,up),h))
  }
  function radius(o){
    const {x,y,z,w}=o.rot,k=o.scale
    return (abs(x*y+w*z)*k.x+.5*abs(1-2*(x*x+z*z))*k.y+abs(y*z-w*x)*k.z)*.955
  }
  function buckle27(active){
    // A fractured flange still transmits a short bending moment. Give
    // a jammed upright up to a third of a second to rotate off its end,
    // integrating with the contact solver at the same fixed 90 Hz.
    for(const a of active){
      const q=a.part
      if(a.age>.338||!q?.pitch27)continue
      const b=a.body,r=b.quaternion,vertical=1-2*(r.x*r.x+r.z*r.z)
      if(vertical<.526)continue
      const [x,z,s]=q.pitch27
      const w=b.angularVelocity,rate=w.x*z-w.z*x
      const length=max(.52,.5*q.H)
      const target=min(4.181,s*1.162/length)
      const dw=min(.391,max(0,target-rate))
      if(dw<=.001)continue
      w.x+=z*dw;w.z-=x*dw
      const v=b.velocity,along=v.x*x+v.z*z
      const m=min(.211,max(0,length*target*.657-along))
      v.x+=m*x;v.z+=m*z
    }
  }
  function step(dt,dark){
    t+=dt
    for(let i=dust.length-1;i>=0;i--){
      const p=dust[i];p.age+=dt
      if(p.age>=p.max){fade(i);continue}
      p.marker.position.addScaledVector(p.v,dt)
      p.marker.scale.setScalar(p.radius*(.79+2.16*p.age/p.max))
      p.marker.material.opacity=.46*(1-p.age/p.max)**1.5
      p.marker.material.color.setScalar(dark?.26:.91)
    }
    if(active.length){
      forget()
      stepper+=min(.0834,dt)
      while(stepper>=1/90){
        if(site.tower27)buckle27(active)
        world.step(1/90);stepper-=1/90;detail.substeps++
      }
      for(let i=active.length-1;i>=0;i--){
        const a=active[i]
        a.age+=dt;a.pos.copy(a.body.position);a.rot.copy(a.body.quaternion)
        if(a.pos.y<-.69)a.pos.y=.049
        if(a.body.sleepState===Body.SLEEPING||a.age>6.25)sleep(i)
        else matrix(a)
      }
      if(!active.length)forget()
    }
    detail.active=active.length
    for(let i=flecks.length-1;i>=0;i--){
      const o=flecks[i],v=o.v,ax=o.w
      o.age+=dt
      v.y-=9.81*dt
      const h=dt*(1.-min(.12,dt*.22)),last=o.pos.y
      o.pos.addScaledVector(v,h)
      const y=o.type>=3?radius(o):o.scale.y*.391
      // Floor and wall tests are in the same spatial grid as bullets. Only
      // small fragments use the analytic path. Larger ones use rigid bodies.
      let groundY=.024
      const x=o.pos.x,z=o.pos.z
      if(o.pos.y>.03){
        const list=site.area.grid19.query(x,z,x,z,true)
        for(let j=0;j<list.length;j++){
          const b=list[j]
          if(b.disabled||b.rayOnly||b.walkOnly19||b.max.y<groundY||x<b.min.x||x>b.max.x||z<b.min.z||z>b.max.z)continue
          if(b.max.y<=last+y+.114)groundY=b.max.y
          else if(o.pos.y>b.min.y&&o.pos.y<b.max.y){
            if(x-v.x*h<b.min.x||x-v.x*h>b.max.x){o.pos.x-=v.x*h;v.x*=-.36}
            if(z-v.z*h<b.min.z||z-v.z*h>b.max.z){o.pos.z-=v.z*h;v.z*=-.36}
          }
        }
      }
      if(o.pos.y<groundY+y&&v.y<0){
        o.pos.y=groundY+y;v.y*=-.216;v.x*=.643;v.z*=.643;ax.multiplyScalar(.48)
        detail.bounced++
        if(o.type>=3){
          settleAngle(o,limit(.84-v.lengthSq()*.022,.22,.83))
          o.pos.y=groundY+radius(o)
        }
        if(v.lengthSq()<.31||o.age>3.91){
          deposit(o);flecks[i]=flecks[flecks.length-1];flecks.pop()
          continue
        }
      }
      if(o.age>6){o.release();flecks[i]=flecks[flecks.length-1];flecks.pop();continue}
      const l=ax.length()
      if(l>.001)o.rot.premultiply(q.setFromAxisAngle(normal.copy(ax).divideScalar(l),l*dt))
      matrix(o)
    }
  }
  function releaseUnsupported(){
    for(let i=rests.length-1;i>=0;i--){
      const body=rests[i]
      const {x,y,z}=body.pos
      if(y<.21)continue
      const below=site.area.grid19.query(x-.106,z-.106,x+.106,z+.106,true)
      let support=false
      for(const b of below){
        if(!b.disabled&&!b.walkOnly19&&b.max.y>y-max(.215,body.scale.y*.79)&&b.min.y<y&&
          x>b.min.x-.07&&x<b.max.x+.07&&z>b.min.z-.07&&z<b.max.z+.07){support=true;break}
      }
      if(!support){
        rests.splice(i,1);body.age=0;body.v.set(.04,-.03,-.04)
        body.w=new V(r(-1,1),r(-2,2),r(-2,2));flecks.push(body)
      }
    }
  }
  // Structural bodies keep the full Cannon pose, velocity and age. The
  // decorative chips use integer millimetres and signed quaternion values
  // so replaying multiple campaigns stays within the shared save budget.
  function archive(){
    const mm=n=>Math.round(n*1000)
    const pose=a=>[...a.pos.toArray().map(mm),...a.rot.toArray().map(x=>Math.round(32767*x))]
    const chip=a=>[a.type??(a.wood?1:a.isGlass?2:0),a.color.getHex(),...a.scale.toArray().map(mm),...pose(a)]
    const moving=a=>[mm(a.age),...a.v.toArray().map(mm),...(a.w||origin).toArray().map(mm)]
    const bodies=active.map(a=>{
      const b=a.body
      return [a.part?.id??-1,+!!a.hit,a.age,b.sleepState,world.time-b.timeLastSleepy,
        ...a.pos.toArray(),...a.rot.toArray(),b.velocity.x,b.velocity.y,b.velocity.z,
        b.angularVelocity.x,b.angularVelocity.y,b.angularVelocity.z,...(a.part?[]:chip(a).slice(0,5))]
    })
    const scratches=holsters.map(({item,link})=>[link.id,mm(item.scale.x),...pose(item)])
    const haze=dust.map(p=>[mm(p.age),mm(p.max),mm(p.radius),mm(p.marker.material.rotation),
      ...p.marker.position.toArray().map(mm),...p.v.toArray().map(mm)])
    return {bodies,stepper,seed,haze,scratches,rests:rests.map(chip),flecks:flecks.map(a=>[...chip(a),...moving(a)])}
  }
  function resume(data){
    if(!data)return
    const read=(row,k)=>new V(row[k]*.001,row[k+1]*.001,row[k+2]*.001)
    const attitude=(row,k)=>new Q().fromArray(row,k).normalize()
    const chip=(row,k=0)=>{
      const pool=pools[row[k]]||rubble
      const item=pool.allocate({type:row[k],wood:row[k]===1||row[k]===5,isGlass:row[k]===2,color:new T.Color(row[k+1]),scale:read(row,k+2),
        pos:new V(),rot:new Q(),v:new V(),w:new V(),age:0})
      return item
    }
    const claimed=new Set()
    for(const row of data.bodies||[]){
      if(row.length<18||!row.every(Number.isFinite))continue
      const id=row[0],part=site.parts[id]||site.splits20?.part(id)
      let a
      if(id>=0){
        if(!part?.broken||claimed.has(id)||!part.external&&!part.records?.length)continue
        claimed.add(id);part.air=true
        for(const doc of part.records)site.fabric.toggle(doc,true)
        a=drop(part,origin,0,part.external,null,true)
      }else if(row.length>=23){
        a=chip(row,18)
        if(a)rigid(a,origin,0,1,0,true)
      }
      if(!a?.body)continue
      const b=a.body
      a.hit=!!row[1];a.age=row[2]
      a.pos.fromArray(row,5);a.rot.fromArray(row,8).normalize()
      a.v.fromArray(row,12)
      b.position.copy(a.pos);b.previousPosition.copy(a.pos);b.interpolatedPosition.copy(a.pos)
      b.quaternion.copy(a.rot);b.previousQuaternion.copy(a.rot);b.interpolatedQuaternion.copy(a.rot)
      b.velocity.copy(a.v);b.angularVelocity.set(row[15],row[16],row[17])
      b.sleepState=row[3];b.timeLastSleepy=world.time-row[4]
      b.aabbNeedsUpdate=true;b.updateInertiaWorld(true)
      matrix(a)
    }
    for(const a of active)areaContact(a.pos)
    if(active.length)for(const [part,k] of site.damage?.settled||[])if(active.some(a=>a.pos.distanceToSquared(k.pos)<29.2))bed(k.bound,k,part)
    stepper=limit(data.stepper||0,0,1/90)
    for(const rows of [data.rests,data.flecks]){
      if(!rows)continue
      for(const row of rows){
        if(row.length<12||!row.every(Number.isFinite))continue
        const a=chip(row)
        if(!a)continue
        a.pos.copy(read(row,5));a.rot.copy(attitude(row,8));matrix(a)
        if(row.length>=19){
          a.age=row[12]*.001;a.v.copy(read(row,13));a.w.copy(read(row,16));flecks.push(a)
        }else rests.push(a)
      }
    }
    for(const row of data.scratches||[]){
      const link=site.parts[row[0]],size=row[1]*.001
      if(!link||link.broken||!row.every(Number.isFinite))continue
      const item=stamps.allocate({pos:read(row,2),rot:attitude(row,5),scale:new V(size,size,1),color:new T.Color(0xf1dfbf)})
      if(item){matrix(item);holsters.push({item,link})}
    }
    for(const row of data.haze||[]){
      if(!row.every(Number.isFinite)||dust.length>=38)continue
      const pos=read(row,4)
      fog(pos,0,1)
      const a=dust.at(-1)
      a.age=row[0]*.001;a.max=row[1]*.001;a.radius=row[2]*.001
      a.marker.material.rotation=row[3]*.001;a.v.copy(read(row,7))
    }
    detail.active=active.length
    if(Number.isInteger(data.seed))seed=data.seed>>>0
  }
  function clear(){
    while(active.length)sleep(active.length-1,false)
    forget()
    while(dust.length)fade(dust.length-1)
    for(const l of pools)l.clear()
    stamps.clear()
    rests.length=flecks.length=holsters.length=stepper=t=nextImpact=0
    for(const key of Object.keys(detail))detail[key]=0
    seed=63241;world.time=0;world.stepnumber=0
  }
  return {step,archive,resume,nearby,bed,throwPiece,releaseUnsupported,mark,erase,fog,drop,shatter,areaContact,clear,detail,active,flecks,rests}
}
