import * as T from '../vendor/three.module.js'
import {rng} from './materials.js'
import {subdivide21} from './masonry21.js'
import {propagation} from './demolition11.js'
import {World,Body,Box,Cylinder,Vec3,Quaternion,SAPBroadphase} from '../vendor/cannon-es.js'

// The visible, indexed meshes themselves are the narrow phase. Geometry is
// partitioned by address, storey and bay without flattening the painted signs,
// arched casements or roof details to replacement boxes after a collapse.
const V=T.Vector3,Q=T.Quaternion,B=T.Box3,clamp=T.MathUtils.clamp
const {sin,cos,min,max,abs,sqrt,floor,PI}=Math
const labels={
  south:'永顺南货店',westRear:'西巷残墙',rice:'德昌米行',gate:'安和里门楼',eastRear:'东巷残墙',trade:'同兴地货行',oil:'祥记油坊',
  wood:'恒记木器',westRuin:'西街残屋',sauce:'太和酱园',textile:'同泰布庄',grain:'大成粮行',tea:'茂源茶栈',eastRuin:'东街残屋',
  grocery:'和泰南货',print:'华文印刷所',loft:'西巷后楼',crane:'东吊棚',hook:'西吊棚'
}
const props={cart:'手推车',crate:'木箱',drum:'油桶',barrel:'横置油桶',wire:'拒马',barricade:'路障',chair:'黄包车',bags:'沙袋'}

export function streetDamage(records,boxes,ground,bed,dust,scatter,breakPress,dressing){
  const groups=new Map(),cells=[],cables=[],active=[],dirty=new Set(),pile=new Map()
  let elapsed=0,hits=0,steps=0
  const vec=new V(),pt=new V(),n=new V(),a=new V(),b=new V(),c=new V(),dir=new V()
  let seed=rng(36861)
  const r=(u,v)=>u+seed()*(v-u)
  const ray=new T.Ray(),hit=new V(),matrix=new T.Matrix4(),qr=new Q(),eu=new T.Euler()
  const offset=new V(0,ground,0),origin=new V(),one=new V(1,1,1)
  function group(key){
    const kind=key.split(':')[0]
    const mask=new B(),plot={key,name:labels[key]||props[kind]||(key.startsWith('tree')?'梧桐':'电线杆'),initial:new B(),
      kind,prop:!!props[kind],
      pole:key.startsWith('pole')||key.startsWith('tree'),byID:new Map(),units:[],mask,
      side:['wood','westRuin','sauce','textile','grain','tea','eastRuin','grocery'].includes(key),
      loss:0,broken:false,start:0,touched:false}
    mask.surfaceTrace=(input,target)=>trace(plot,input,target)
    // A plot's ray broad phase also includes raised cables, awnings and
    // separated rubble. Expose the street-level parts to the walking solver.
    Object.defineProperty(mask,'nav13',{value:{key,pole:plot.pole,prop:plot.prop,units:plot.units,revision:0}})
    boxes.push(mask);groups.set(key,plot);return plot
  }
  for(const span of records.spans){
    const {wire,geo:g,zone,first,count}=span,p=g.attributes.position
    if(wire){cables.push(span);continue}
    const s=groups.get(zone)||group(zone)
    const box=span.box=new B()
    for(let i=first;i<first+count;i++)box.expandByPoint(pt.fromBufferAttribute(p,i))
    const {x,y,z}=box.getCenter(vec),dim=box.getSize(n)
    // Keep large planks, masonry ribs, plaster sheets and their decals together.
    const band=dim.y>2.6||dim.x>3.6||dim.z>3.6?'L':'S'
    const id=s.pole?'hinge':s.prop?span.bag||(['drum','barrel'].includes(s.kind)?'body':
      [floor(x*1.85),floor(y*2.1),floor(z*1.85),dim.length()>.98?1:0].join('/')):
      [floor(x*1.33+.19),floor(y*1.04+.21),floor(z*1.33+.37),band].join('/')
    let u=s.byID.get(id)
    if(!u){
      u={s,key:cells.length,spans:[],box:new B(),size:new V(),p:new V(),q:new Q(),spin:new V(),vel:new V(),
        state:0,wait:0,age:0,impact:0,phase:r(0,6.28),pivot:new V(),bounds:new B(),pins:[]}
      cells.push(u);s.byID.set(id,u);s.units.push(u)
    }
    // Retain addresses from the original city for archive compatibility,
    // then move the rear structures clear of the newly occupied rooms.
    if(!span.virtual20){
      if(records.arcades20){
        let dx=0,dz=0
        if(s.key==='loft')dz=-6.52
        if(s.key==='print')dx=-2.847
        if(s.key==='gate'&&x<0&&z< -37&&dim.z>9)dx=.553
        if(s.key==='westRear'&&x> -10.6&&box.max.x> -8.576&&y<2)dx=-1.195
        if(s.key==='westRuin'&&z< -7&&box.max.z> -7.9&&y<2&&dim.z<4.31)dz=-1.102
        if(s.key==='tree-9.56')dx=-.968
        if(dx||dz){
          for(let i=first;i<first+count;i++)p.setXYZ(i,p.getX(i)+dx,p.getY(i),p.getZ(i)+dz)
          box.translate(pt.set(dx,0,dz))
          if(!u.earlier20)u.earlier20=new V(dx,0,dz)
          g.boundingBox=g.boundingSphere=null
        }
      }
      s.initial.union(box);u.spans.push(span);u.box.union(box)
    }
  }
  const plots=[...groups.values()]
  const arrangement21=records.bays21=subdivide21(plots,cells)
  for(const s of plots){
    const shop=records.arcades20?.get(s.key)
    if(shop){
      s.shop20=shop;shop.frame20=s;s.mask.nav13.arcade20=true
      for(let i=s.units.length-1;i>=0;i--){
        const u=s.units[i]
        if(!u.spans.length){u.virtual20=true;s.units.splice(i,1)}
      }
    }
    s.center=s.initial.getCenter(new V());s.dims=s.initial.getSize(new V())
    s.mask.copy(s.initial).translate(offset)
    for(const u of s.units){
      u.box.getSize(u.size);u.box.getCenter(u.pivot)
      if(s.pole){
        // Hinge at the trunk foot, regardless of an offset cross-arm/lamp.
        let low=Infinity
        for(const span of u.spans){
          const {position:p}=span.geo.attributes
          for(let i=span.first;i<span.first+span.count;i++){
            pt.fromBufferAttribute(p,i)
            if(pt.y<low){low=pt.y;u.pivot.copy(pt)}
          }
        }
        u.pivot.y=max(low,.085)
      }
      u.p.copy(u.pivot);u.bounds.copy(u.box)
      u.radius=u.size.length()*.5
      u.height=clamp(min(u.size.x,u.size.y,u.size.z)*.49,.035,.434)
    }
    s.byID.clear()
  }
  for(const pin of records.clothPins){
    const s=groups.get(pin.zone)
    if(!s)continue
    const unit=s.units.reduce((a,b)=>a.box.distanceToPoint(pin.obj.position)<b.box.distanceToPoint(pin.obj.position)?a:b)
    unit.pins.push({obj:pin.obj,p:pin.obj.position.clone(),q:pin.obj.quaternion.clone()})
  }
  const chambers=records.street20
  const occupied=plots.filter(s=>s.shop20)
  if(chambers)chambers.signal19=point=>{
    // Coupled frame. Only a support loss can pull the original ornamental
    // facade off the new load-bearing shell.
    for(const s of occupied){
      if(s.broken)continue
      const p=s.shop20.lot20
      if(!p?.open19)continue
      const floor=p.decks.filter(q=>q.level===0)
      if(floor.length&&floor.every(q=>q.broken||q.queued)){
        collapse(s,point,1.68,.074)
        chambers.damage.relinquish20(p)
        continue
      }
      for(const d of p.decks)if(d.kind==='roof'&&d.broken&&!d.freed20){
        d.freed20=true
        for(const u of s.units)if(!u.state&&u.p.y>=p.h-.35&&abs(u.p.x-d.X)<d.W*.5+.216&&abs(u.p.z-d.Z)<d.D*.5+.216)
          release(u,point,.93,r(.037,.215))
      }
    }
    chambers.invalidate20?.()
  }
  function inherit20(){
    if(!chambers)return
    for(const s of occupied)if(s.broken)chambers.damage.relinquish20(s.shop20.lot20)
  }
  // Anchored points along each conductor. Adjacent wire segments use the
  // same parameter at the shared knot so no gap opens during sag.
  for(const f of cables){
    const {wire:w,geo:g,first,count}=f
    w.A=groups.get(w.a)?.units[0];w.B=groups.get(w.b)?.units[0]
    w.weight=new Float32Array(count)
    a.fromArray(w.head);b.fromArray(w.tail).sub(a)
    for(let j=0;j<count;j++){
      const t=pt.fromBufferAttribute(g.attributes.position,first+j).sub(a).dot(b)/max(1e-6,b.lengthSq())
      w.weight[j]=w.t0+(w.t1-w.t0)*clamp(t,0,1)
    }
  }
  function stash(f){
    if(f.oldP)return
    const attr=f.geo.attributes
    f.oldP=attr.position.array.slice(f.first*3,(f.first+f.count)*3)
    f.oldN=attr.normal.array.slice(f.first*3,(f.first+f.count)*3)
  }
  function paint(u){
    u.cells20=null
    matrix.compose(u.p,u.q,one)
    vec.copy(u.pivot).applyQuaternion(u.q)
    matrix.elements[12]-=vec.x;matrix.elements[13]-=vec.y;matrix.elements[14]-=vec.z
    const e=matrix.elements
    for(const f of u.spans){
      const {geo:g,count,first}=f,p=g.attributes.position,no=g.attributes.normal
      stash(f)
      // Apply absolute transforms to rest vertices, never moving the UVs.
      const pos=p.array,norm=no.array,P=f.oldP,N=f.oldN
      // Rigid pieces share one rotation. Avoid quaternion work for each
      // individual vertex and normal of the facade, including the shutters.
      for(let i=0,j=first*3;i<P.length;i+=3,j+=3){
        const x=P[i],y=P[i+1],z=P[i+2],nx=N[i],ny=N[i+1],nz=N[i+2]
        pos[j]=e[0]*x+e[4]*y+e[8]*z+e[12]
        pos[j+1]=e[1]*x+e[5]*y+e[9]*z+e[13]
        pos[j+2]=e[2]*x+e[6]*y+e[10]*z+e[14]
        norm[j]=e[0]*nx+e[4]*ny+e[8]*nz
        norm[j+1]=e[1]*nx+e[5]*ny+e[9]*nz
        norm[j+2]=e[2]*nx+e[6]*ny+e[10]*nz
      }
      change(g,first,count)
    }
    for(const pin of u.pins){
      pin.obj.position.copy(pin.p).applyMatrix4(matrix)
      pin.obj.quaternion.copy(u.q).multiply(pin.q)
    }
    u.bounds.copy(u.box).applyMatrix4(matrix)
    u.s.touched=true
  }
  function change(g,first,count){
    if(!dirty.has(g)){
      dirty.add(g);g.userData.low=first;g.userData.high=first+count
    }else{
      g.userData.low=min(g.userData.low,first);g.userData.high=max(g.userData.high,first+count)
    }
  }
  function wires(full=false){
    for(const f of cables){
      const {wire:w,geo:g,first,count}=f
      if(!full&&!(w.A?.s.touched||w.B?.s.touched))continue
      if(!f.oldP&&!w.A?.state&&!w.B?.state)continue
      stash(f)
      const attr=g.attributes.position
      const l=clamp((w.A?.age||0)*.8,0,1),r=clamp((w.B?.age||0)*.8,0,1)
      for(let j=0;j<count;j++){
        pt.fromArray(f.oldP,j*3)
        const t=w.weight[j]
        if(w.A)a.copy(pt).sub(w.A.pivot).applyQuaternion(w.A.q).add(w.A.p)
        else a.copy(pt)
        if(w.B)b.copy(pt).sub(w.B.pivot).applyQuaternion(w.B.q).add(w.B.p)
        else b.copy(pt)
        // Blend endpoint displacement rather than rotating the whole span.
        const bend=max(l,r)*t*(1-t)*4
        const x=pt.x+(a.x-pt.x)*(1-t)**4+(b.x-pt.x)*t**4
        const z=pt.z+(a.z-pt.z)*(1-t)**4+(b.z-pt.z)*t**4
        const y=max(.032,pt.y+(a.y-pt.y)*(1-t)**3+(b.y-pt.y)*t**3-bend*(4.9+1.4*min(l,r)))
        attr.setXYZ(first+j,x,y,z)
      }
      change(g,first,count)
    }
  }
  function upload(all=false){
    wires(all)
    for(const g of dirty)for(const attr of [g.attributes.position,g.attributes.normal]){
      // An offscreen object can wait several frames for the next upload.
      // Extend its unconsumed range rather than discarding previous edits.
      const old=attr.updateRanges[0],a=3*g.userData.low,b=3*g.userData.high
      if(!old)attr.addUpdateRange(a,b-a)
      else{
        const first=min(a,old.start)
        old.count=max(b,old.start+old.count)-first;old.start=first
      }
      attr.needsUpdate=true
    }
    dirty.clear()
    for(const s of plots)if(s.touched){
      s.mask.makeEmpty()
      for(const u of s.units)s.mask.union(u.bounds)
      s.mask.translate(offset);s.mask.nav13.revision++;s.touched=false
    }
  }
  function trace(s,input,target){
    ray.copy(input);ray.origin.y-=ground
    let best=Infinity
    for(const u of s.units){
      if(!ray.intersectBox(u.bounds,hit))continue
      if(!u.bounds.containsPoint(ray.origin)&&ray.origin.distanceToSquared(hit)>best+.0001)continue
      for(const f of u.spans){
        if(f.thin&&f.mat.transparent)continue
        if(!u.state&&!ray.intersectBox(f.box,hit))continue
        const idx=f.geo.index.array,p=f.geo.attributes.position
        for(let i=f.start;i<f.start+f.n;i+=3){
          a.fromBufferAttribute(p,idx[i]);b.fromBufferAttribute(p,idx[i+1]);c.fromBufferAttribute(p,idx[i+2])
          if(!ray.intersectTriangle(a,b,c,false,hit))continue
          const d=hit.distanceToSquared(ray.origin)
          if(d>=best)continue
          best=d;target.copy(hit).add(offset)
        }
      }
    }
    return best<Infinity
  }
  function release(u,point,power,delay){
    if(u.state)return
    u.state=1;u.wait=delay;u.age=u.impact=0
    const {s}=u,side=s.side?Math.sign(-s.center.x):0
    const strength=power/(1.55+.44*u.p.distanceTo(point)+.27*u.radius)
    if(s.pole){
      // Hinge toward the kerb rather than through the walking lanes.
      const side=Math.sign(u.p.x-8*Math.round(u.p.x/8))||1
      const lean=abs(u.p.x)>17?Math.sign(u.p.x)*.45:side*.085
      u.spin.set(u.phase>PI?1:-1,0,-lean).normalize()
      u.vel.set(.22+power*.105,0,0)
    }else{
      u.vel.copy(u.p).sub(point).normalize().multiplyScalar(strength)
      u.vel.x+=r(-.77,.77)+side*.98
      u.vel.y+=r(-.45,1.18)
      u.vel.z+=r(-.68,.72)+(s.side?.12:s.key==='crane'?-1.26:1.21)
      const turn=3.5/(.63+u.radius)
      u.spin.set(r(-.85,.85),r(-1,1),r(-1,1)).multiplyScalar(turn)
    }
    active.push(u)
  }
  function collapse(s,point,power,delay=0){
    if(s.broken)return 0
    s.loss=1;s.broken=true;s.start=elapsed
    const facade=!s.pole&&!s.prop&&!['crane','hook'].includes(s.key)
    const schedule=facade?propagation(s,point,delay):null
    if(facade)dressing?.strike(s,point,.51+.23*power,delay)
    const axis=s.side?'z':'x',side=point[axis]>s.center[axis]?-1:1
    const scale=clamp(s.dims.y/8,.83,1.45)
    for(const u of s.units){
      const dist=u.p.distanceTo(point)
      if(!schedule){
        release(u,point,power,delay+(s.pole?0:.047*dist+.046*u.p.y+r(0,.136)))
        continue
      }
      const front=schedule(u)
      const far=(u.p[axis]-s.center[axis])*side/max(.5,s.dims[axis])
      // Leave a torn low strip at the end opposite the entry point. No
      // glazing or upper awnings survive without masonry to support them.
      if(!u.state&&u.box.min.y<.43&&u.box.max.y<1.1+far*3.84&&far>.21&&dist>1.8&&u.size[axis]<2.25)continue
      if(!u.state){
        release(u,point,power*front.impulse,front.delay+r(0,.069))
        if(s.side){u.vel.z+=front.lean;u.vel.x-=Math.sign(s.center.x)*.83*front.phase}
        else{u.vel.x+=front.lean;u.vel.z+=front.phase*.83}
        if(front.slab){
          u.spin.multiplyScalar(.47)
          if(s.side)u.spin.x-=front.roll
          else u.spin.z+=front.roll
        }
      }
    }
    if(facade){
      const edge=side*max(.63,s.dims[axis]*.5-1.56*scale)
      const X=s.side?(s.center.x>0?s.initial.min.x+.54:s.initial.max.x-.54):s.center.x+edge
      const Z=s.side?s.center.z+edge:s.initial.max.z-1.43
      dressing?.collapse(X,clamp(point.y,.24,4.44),Z,side,Number(s.side),scale,delay)
    }
    const p=vec.copy(s.center)
    p.y=min(4,p.y)
    if(s.side)p.x-=Math.sign(p.x)*2.55
    else p.z+=1.15
    scatter(p,s.pole?9:23,.88)
    dust.emit(p,s.pole?1:2.3)
    let count=1
    if(s.key==='print')count+=breakPress()
    // The narrow rear tenement sits on the front rice shop's damaged
    // party wall. Losing its columns releases the sloping floor joists.
    if(s.key==='rice'&&groups.has('loft'))count+=collapse(groups.get('loft'),point,power*.94,.61)
    return count
  }
  function shot(pos,direction){
    if(pos.z>-.47)return 0
    origin.copy(pos).y-=ground
    for(const s of plots){
      if(s.broken||s.mask.distanceToPoint(pos)>.013)continue
      let nearest=null,dist=.017
      for(const u of s.units){
        if(u.state||u.box.distanceToPoint(origin)>dist)continue
        for(const f of u.spans){
          const d=f.box.distanceToPoint(origin)
          if(d<dist){dist=d;nearest=u}
        }
      }
      if(!nearest)continue
      const p=origin
      if(s.shop20){
        dust.emit(p,.38,-direction.x,-direction.z)
        if(nearest.radius<1.49&&nearest.size.x+nearest.size.z<2.77){
          release(nearest,p,.61,0);nearest.vel.addScaledVector(direction,.81)
        }
        return 0
      }
      s.loss+=s.pole||s.prop?.51:s.key==='gate'||s.key==='crane'||s.key==='hook'?.345:s.key==='print'?.222:.264
      dust.emit(p,.83,-direction.x,-direction.z)
      scatter(p,8,.73)
      if(s.loss>=1)return collapse(s,p,1.55)
      if(!s.pole&&!s.prop){
        dressing?.strike(s,p,.35)
        release(nearest,p,1.45,0)
        nearest.vel.addScaledVector(direction,.96)
        for(const u of s.units)if(!u.state&&u.box.distanceToPoint(p)<.242&&u.radius<1.4)release(u,p,.91,r(.01,.085))
      }
      return 0
    }
    return 0
  }
  function blast(pos,power){
    if(pos.z>.57)return 0
    origin.copy(pos).y-=ground
    let failed=0
    for(const s of plots){
      if(s.broken||s.mask.distanceToPoint(pos)>power*5.7)continue
      let d=Infinity
      for(const u of s.units)if(!u.state)d=min(d,u.box.distanceToPoint(origin))
      if(d>power*5.52)continue
      if(s.shop20){
        const radius=1.66*power
        if(d<radius){
          for(const u of s.units)if(!u.state&&u.radius<2.6&&u.box.distanceToPoint(origin)<radius){
            release(u,origin,power*2.37,r(.004,.134))
          }
          dust.emit(origin,1.2,.084,1.77,1);scatter(origin,6,.828)
        }
        continue
      }
      const ratio=d/(power*(s.prop?4.31:s.pole?3.42:3.72))
      const increment=clamp((s.prop?1.88:1.77)-ratio,0,1)
      if(increment<=0)continue
      s.loss+=increment
      if(!s.prop&&!s.pole){
        if(s.loss<1)dressing?.strike(s,origin,.8*power)
        // Spall the facing at once; the core will still support the upper
        // load during the short propagation delay.
        const rim=min(d+.71*power,2.983*power)
        for(const u of s.units){
          if(u.state||u.radius>2.24||u.box.distanceToPoint(origin)>rim)continue
          release(u,origin,power*5.64,r(.004,.057))
          u.vel.y+=r(.61,2.17)
        }
        dust.emit(origin,1.9,.11,2.06,1)
        scatter(origin,14,1.09)
      }
      if(s.loss>=1){failed+=collapse(s,origin,power*3.53);continue}
      if(!s.pole&&!s.prop){
        // Small trim near the surface can shear loose. A partly damaged
        // neighbour cannot lose an entire party wall several metres from
        // this impact just because it is the closest face in its lot.
        const reach=min(d+.65,power*2.366)
        for(const u of s.units)if(!u.state&&u.radius<1.68&&u.box.distanceToPoint(origin)<reach)
          release(u,origin,power*1.36,r(.03,.29))
      }
    }
    return failed
  }
  function step(u,dt){
    u.age+=dt
    if(u.age<u.wait)return false
    const {p,q,vel:v,spin,s}=u
    if(u.state===1){
      u.state=2
      if(u.radius>.56&&seed()<.082)dust.emit(p,r(.64,1.43))
    }
    if(s.pole){
      // A hinged spar accelerates under the torque of gravity about its foot.
      const h=max(1.5,u.size.y)
      v.x+=dt*(14.715/h*sin(v.y)+.52)
      v.y+=v.x*dt
      const limit=1.548
      if(v.y>=limit){
        v.y=limit;v.x*=-.19
        if(!u.impact)dust.emit(p,1.65)
        hits++;u.impact++
        if(u.impact>=3||abs(v.x)<.06)u.state=3
      }
      q.setFromAxisAngle(spin,v.y)
      return u.state===3
    }
    v.y-=dt*9.81;p.addScaledVector(v,dt)
    qr.setFromEuler(eu.set(spin.x*dt,spin.y*dt,spin.z*dt,'YXZ'));q.premultiply(qr).normalize()
    const key=floor(p.x*1.88)+512*floor(p.z*1.88)
    // The central roadway is swept clear of tall piles by the same slope
    // constraint as the combat lanes. The deeper piles collect at the kerb.
    // A long joist can reach the roadway even if the pivot is still inside
    // the rear shop. Flatten its full footprint against the swept road.
    const road=p.z+u.radius> -32&&abs(p.x)-u.radius<19
    const base=bed(p.x,p.z)+min(road?.18:1.22,pile.get(key)||0)
    const {x,y,z,w}=q,sz=u.size
    const sy=.5*(abs(2*(x*y+w*z))*sz.x+abs(1-2*(x*x+z*z))*sz.y+abs(2*(y*z-w*x))*sz.z)
    if(p.y-sy<base){
      p.y=base+sy
      if(v.y<0){
        if(!u.impact){
          hits++
          if(u.radius>1.4||seed()<.064)dust.emit(p,min(2.4,.72+u.radius*.56),v.x*.09,v.z*.09)
        }
        v.y*=-.23;v.x*=.61;v.z*=.61;spin.multiplyScalar(.59);u.impact++
      }
    }
    if((u.impact>=3&&p.y-sy<base+.025&&abs(v.y)<.77)||u.age>u.wait+3.35){
      // Dampen toward the broad face with the least height. The grid gives
      // a finite debris volume instead of merging everything into the ground.
      if(!u.rest){
        const angle=sz.x<sz.z&&sz.x<sz.y?PI/2:0
        const pitch=sz.z<sz.y&&sz.z<=sz.x?PI/2:0
        const factor=road?min(.19,.37/max(.15,u.radius)):1
        u.rest=new Q().setFromEuler(eu.set(pitch+r(-.113,.113)*factor,u.phase,angle+r(-.08,.08)*factor,'YXZ'))
      }
      q.slerp(u.rest,1-Math.exp(-dt*23))
      v.x*=.75;v.y=0;v.z*=.75
      p.y=base+u.height
      if(u.impact>=14||u.age>u.wait+3.68){
        q.copy(u.rest)
        pile.set(key,min(road?.18:1.22,(pile.get(key)||0)+min(.239,.036+u.height*.55)))
        u.state=3
      }
    }
    return u.state===3
  }
  // The foreground props use a rigid body solver. Far buildings retain the
  // bounded cost cell solver above. Consolidate tiny fittings with their
  // parent planks; otherwise the broadphase is dominated by near-zero bolts.
  let world=null,rigids=0,impulses=0,carry=0
  function initWorld(){
    world=new World({gravity:new Vec3(0,-9.81,0),allowSleep:true})
    world.broadphase=new SAPBroadphase(world)
    world.solver.iterations=6
    world.defaultContactMaterial.friction=.58
    world.defaultContactMaterial.restitution=.16
    world.addBody(new Body({mass:0,position:new Vec3(0,-.185,-19),shape:new Box(new Vec3(40,.18,36))}))
    world.addEventListener('beginContact',()=>impulses++)
  }
  function bind(u,rest=false){
    if(!world)initWorld()
    const upright=u.s.kind==='drum',roll=u.s.kind==='barrel'
    const sz=u.size,half=v=>clamp(v*.428,.022,1.81)
    const shape=upright||roll?new Cylinder(.332,.332,.89,14):new Box(new Vec3(half(sz.x),half(sz.y),half(sz.z)))
    const body=new Body({mass:upright||roll?10:u.s.kind==='bags'?27:clamp(sz.x*sz.y*sz.z*85,.7,19),
      linearDamping:.22,angularDamping:.46,sleepSpeedLimit:.16,sleepTimeLimit:.36})
    if(roll)body.addShape(shape,new Vec3(),new Quaternion().setFromAxisAngle(new Vec3(0,0,1),PI/2))
    else body.addShape(shape)
    body.position.copy(u.p);body.quaternion.copy(u.q)
    body.velocity.copy(u.vel);body.angularVelocity.copy(u.spin)
    world.addBody(body)
    if(rest){lock(body);return}
    u.body=body;u.state=2;rigids++
  }
  function lock(body){
    body.mass=0;body.type=Body.STATIC;body.velocity.setZero();body.angularVelocity.setZero()
    body.updateMassProperties();body.sleep()
  }
  function updateProps(dt){
    if(!rigids)return
    carry+=min(dt,.1)
    while(carry>=1/75){
      world.step(1/75);carry-=1/75
      // Bound initial impulses where a decorative hoop encloses loose wood.
      for(const body of world.bodies)if(body.mass){
        const speed=body.velocity.length(),spin=body.angularVelocity.length()
        if(speed>7.8)body.velocity.scale(7.8/speed,body.velocity)
        if(spin>14)body.angularVelocity.scale(14/spin,body.angularVelocity)
      }
    }
    for(const u of active)if(u.body){
      const body=u.body
      u.p.copy(body.position);u.q.copy(body.quaternion)
      u.vel.copy(body.velocity);u.spin.copy(body.angularVelocity)
      if(u.age-u.wait>4.14||body.sleepState===Body.SLEEPING){
        u.state=3;hits++
        lock(body);u.body=null;rigids--
      }
    }
  }
  function update(dt){
    if(dt<=0||!active.length)return
    elapsed+=dt
    const div=Math.ceil(min(dt,.134)*75),sub=min(dt,.134)/div
    for(const u of active)if(u.s.prop){
      u.age+=dt
      if(u.age>=u.wait&&!u.body)bind(u)
    }
    updateProps(dt)
    const reduce=active.length>520?3:active.length>220?2:1
    for(let i=active.length-1;i>=0;i--){
      const u=active[i]
      const release=u.state===1
      let done=u.state===3
      if(!u.s.prop)for(let j=0;j<div&&!done;j++)done=step(u,sub)
      // Keep collision bounds tied to the painted pose. Under a simultaneous
      // collapse, stagger only distant small trim, never a pole, major piece,
      // frame of detachment, or final resting pose.
      if(u.state>=2&&(done||release||reduce===1||u.radius>.88||u.s.prop||
        u.s.pole||u.p.z>-13||(u.key+steps)%reduce===0))paint(u)
      if(done){active[i]=active.at(-1);active.pop()}
    }
    upload();steps++
  }
  function reset(){
    world=null;rigids=impulses=carry=0;seed=rng(29147)
    elapsed=steps=hits=0;active.length=0;pile.clear()
    for(const s of plots){
      if(s.shop20)for(const d of s.shop20.lot20.decks)d.freed20=false
      s.loss=s.start=0;s.broken=false
      for(const u of s.units)if(u.state){
        u.state=u.wait=u.impact=u.age=0;u.rest=null;u.body=null
        u.p.copy(u.pivot);u.q.identity();paint(u)
      }
    }
    upload()
  }
  function save(){
    const moved=[]
    for(const u of cells)if(u.state){
      const row=[u.key,u.state,...[...u.p.toArray(),...u.q.toArray(),u.age].map(v=>Math.round(v*10000))]
      if(u.state<3)row.push(...[...u.vel.toArray(),...u.spin.toArray(),u.wait,u.impact].map(v=>Math.round(v*1000)))
      moved.push(row)
    }
    return {revision:21,layout:cells.length,loss:plots.map(s=>s.loss),moved}
  }
  function restore(data){
    if(!data||!Array.isArray(data.moved)||!Array.isArray(data.loss))return
    const old=data.layout===arrangement21.legacy&&!((data.revision||0)>20)
    if(!old&&data.layout!==cells.length)return
    plots.forEach((s,i)=>{s.loss=clamp(data.loss[i]||0,0,1);s.broken=s.loss>=1})
    for(const row of data.moved){
      if(!Array.isArray(row)||(row.length!==10&&row.length!==18)||!row.every(Number.isFinite))continue
      const former=cells[row[0]]
      if(!former)continue
      const units=old&&former.inherit21?[...former.inherit21,former]:[former]
      for(const u of units){
      if(u.virtual20||u.state)continue
      u.state=row[1];u.p.fromArray(row,2).multiplyScalar(.0001);u.q.fromArray(row,5).normalize()
      if(!data.revision&&former.earlier20)u.p.add(former.earlier20)
      if(old&&former.oldCenter21){
        u.p.add(pt.subVectors(u.pivot,former.oldCenter21).applyQuaternion(u.q))
      }
      u.age=row[9]*.0001
      if(row.length>10){
        u.vel.fromArray(row,10).multiplyScalar(.001);u.spin.fromArray(row,13).multiplyScalar(.001)
        u.wait=row[16]*.001;u.impact=row[17]*.001;active.push(u)
      }else if(u.s.prop){
        bind(u,true)
      }else{
        const k=floor(u.p.x*1.88)+floor(u.p.z*1.88)*512
        pile.set(k,max(pile.get(k)||0,min(1.22,u.p.y)))
      }
      paint(u)
      }
    }
    upload()
  }
  function snapshot(){
    return {active:active.length,contacts:hits,steps,settled:cells.filter(u=>u.state===3).length,
      parts:cells.length,ranges:records.spans.length-cables.length,wireSpans:cables.length,rigids,impulses,props:cells.filter(u=>u.s.prop).length,
      sites:plots.map(s=>({name:s.name,key:s.key,type:s.prop?'prop':s.pole?'hinge':'facade',x:s.center.x,z:s.center.z,broken:s.broken,
        damage:s.loss,parts:s.units.length,boxes:[[...s.mask.min.toArray(),...s.mask.max.toArray()]]}))}
  }
  return {blast,shot,reset,update,save,restore,snapshot,inherit20}
}
