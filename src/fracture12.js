import * as T from '../vendor/three.module.js'
import {rng} from './materials.js'

const {sin,cos,min,max,abs}=Math
const V=T.Vector3,B=T.Box3
const block=new B(new V(-.5,-.5,-.5),new V(.5,.5,.5))

// Register the batch at scene creation, before the roof view takes its own
// set of offset proxies. Only attached piers and substantial timbers count.
export function rubbleTrace(boxes,ground){
  const mask=new B(),seats=[],q=new T.Ray(),pt=new V(),w=new T.Matrix4()
  let row,count=0
  function reset(){
    mask.min.set(0,ground-9,-50);mask.max.copy(mask.min)
    row=null;count=seats.length=0
  }
  reset()
  // This union is only a broad-phase envelope. Navigation and the
  // coarse light-volume solver must never treat it as a continuous wall.
  mask.rayOnly=true
  mask.surfaceTrace=(ray,hit)=>{
    let best=Infinity
    for(const s of seats){
      if(!ray.intersectBox(s.box,pt))continue
      for(const part of s.units){
        if(!ray.intersectBox(part.box,pt))continue
        q.copy(ray).applyMatrix4(part.inv)
        if(!q.intersectBox(block,pt))continue
        pt.applyMatrix4(part.world)
        const d=pt.distanceToSquared(ray.origin)
        if(d<best){best=d;hit.copy(pt)}
      }
    }
    return best<Infinity
  }
  boxes.push(mask)
  function begin(){
    row={box:new B(),units:[]}
    seats.push(row)
  }
  function put(matrix){
    w.copy(matrix);w.elements[13]+=ground
    const world=w.clone(),box=block.clone().applyMatrix4(w)
    row.units.push({world,box,inv:w.invert().clone()})
    row.box.union(box)
    if(!count++)mask.makeEmpty()
    mask.union(box)
  }
  return {begin,put,reset,count:()=>count}
}

// Splinters are asymmetrical wedges, with an exposed light-coloured core.
// The thin front face and sloped fracture planes have independent normals.
function flint(){
  const g=new T.BufferGeometry(),p=[],c=[]
  const xy=[[-.48,-.26],[-.21,-.54],[.44,-.36],[.51,-.08],[.19,.47],[-.31,.39]]
  const A=xy.map(([x,y],i)=>[x,y,.42+.08*sin(i*9)])
  const B=xy.map(([x,y],i)=>[x*.63+.1,y*.79-.045,-.39+.11*cos(i*4)])
  const face=(a,b,d,k)=>{p.push(...a,...b,...d);for(let i=0;i<3;i++)c.push(k,k*.96,k*.83)}
  for(let i=0;i<6;i++){
    const j=(i+1)%6
    face([.06,0,.52],A[i],A[j],.97)
    face([0,0,-.54],B[j],B[i],.61)
    face(A[i],B[i],A[j],1.3);face(A[j],B[i],B[j],.82)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
  return g
}

export function stressWave(parent,ground,bed,dust){
  const live=[],shards=[],free=[],color=new T.Color(),tmp=new T.Object3D()
  const tile=new T.InstancedMesh(flint(),new T.MeshLambertMaterial({vertexColors:true}),272)
  const cracks=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshLambertMaterial({
    side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2
  }),800)
  cracks.name='砂浆断缝与破皮';tile.name='粉刷层 · 片状剥落'
  for(const o of [cracks,tile]){
    o.count=0;o.visible=false;o.frustumCulled=false;o.receiveShadow=true
    o.instanceMatrix.setUsage(T.DynamicDrawUsage)
    parent.add(o)
  }
  const ray=new T.Ray(),probe=new V(),turn=new T.Quaternion(),rest=new T.Quaternion()
  // Project each branch onto a surviving patch of the actual front wall.
  // Rays stop at voids. Nearby keyed brickwork uses its original local box.
  function strike(site,point,power=1,delay=0){
    if(live.length>=6)return
    const side=site.side,nx=side?-Math.sign(site.center.x):0,nz=side?0:1
    const axis=side?'z':'x',depth=side?'x':'z'
    const parts=site.parts||site.units,panels=[]
    const r=rng(Math.floor(97813*point.x+65479*point.y+4787*point.z))
    const scale=T.MathUtils.clamp(power,.34,1.6)
    let best=Infinity,mid=0,cy=0,cz=0
    for(const u of parts){
      if(u.state>=2||u.node||u.b&&u.b.name!=='墙砖')continue
      for(const f of u.spans||[u]){
        if(f.thin||f.mat?.transparent)continue
        const box=f.box,dy=u.spans?0:ground
        if(box.max.y-box.min.y<.092||box.max[axis]-box.min[axis]<.113)continue
        const x=T.MathUtils.clamp(point[axis],box.min[axis],box.max[axis])
        const y=T.MathUtils.clamp(point.y,box.min.y-dy,box.max.y-dy)
        const z=(nx+nz<0?box.min:box.max)[depth]
        const d=(x-point[axis])**2+(y-point.y)**2+.23*(z-point[depth])**2
        if(d<best){best=d;mid=x;cy=y;cz=z}
        panels.push({u,box,z,dy})
      }
    }
    if(!panels.length)return
    const support=panels.filter(o=>abs(o.z-cz)<1.3&&o.box.max[axis]>=mid-3.6&&o.box.min[axis]<=mid+3.6)
    // Each fracture looks up many adjacent points on a small section.
    // Project its supports once and keep exact, stable depth tie order.
    const spans=support.map(o=>({o,a:o.box.min[axis]-.006,b:o.box.max[axis]+.006,
      lo:o.box.min.y-o.dy-.007,hi:o.box.max.y-o.dy+.007,d:abs(o.z-cz)})).sort((a,b)=>a.d-b.d)
    const seg=[],chips=[]
    const along=(x,y,z)=>new V(side?z:x,y,side?x:z)
    const out=new V(nx,0,nz)
    function branch(x,y,angle,n,width,start,fork){
      for(let j=0;j<n;j++){
        angle+=.88*(r()-.5)
        const length=(.128+.194*r())*scale,dx=cos(angle)*length,dy=sin(angle)*length
        const X=x+.5*dx,Y=y+.5*dy
        let panel=null,z=0
        for(let i=0;i<spans.length;i++){
          const t=spans[i]
          if(X<t.a||X>t.b||Y<t.lo||Y>t.hi)continue
          panel=t.o;z=panel.z;break
        }
        if(!panel){
          if(j>2)break
          x+=dx;y+=dy;continue
        }
        const at=along(X,Y,z),u=panel.u
        if(u.inv){
          ray.origin.copy(at).addScaledVector(out,.72);ray.origin.y+=ground
          ray.direction.copy(out).negate();ray.applyMatrix4(u.inv)
          if(!ray.intersectBox(block,probe))break
          at.copy(probe).applyMatrix4(u.world);at.y-=ground
        }
        at.addScaledVector(out,.007)
        const t=start+j*.009
        const breadth=width*(1-.67*j/n)
        seg.push({u,at,length:length+.016,angle,breadth,t})
        if(r()<.52&&chips.length<41)chips.push({at,u,t:t+.03+r()*.34,scale:(.071+.213*r())*scale,fast:j<2})
        x+=dx;y+=dy
        if(!fork&&j===3)branch(x,y,angle+(r()>.5?.95:-.95),4,width*.45,t+.008,true)
      }
    }
    for(let i=0;i<8;i++)branch(mid,cy,(i+r()*.65)*.7854,7+Math.floor(5*r()),(.034+.023*r())*scale,0,false)
    if(site.parts&&scale>.63){
      // A window arrests the radial split, but load is transferred along
      // the sill into the jambs. Start vertical tears on the two bearings.
      for(const sign of [-1,1]){
        let best=Infinity,supporting
        for(const {u} of support){
          const x=(u.init.x-site.x)*sign,y=u.init.y
          if(x<.63||y<.89)continue
          const d=abs(y-1.19)+.57*abs(x-1.3)+.9*abs(u.init.z-site.z)
          if(d<best){best=d;supporting=u}
        }
        if(!supporting)continue
        const {x,y}=supporting.init
        branch(x,y,1.58,8,.052,.035,true)
        branch(x,y,-1.56,5,.049,.037,true)
        branch(x,y,sign===1?.47:2.76,5,.031,.086,true)
      }
    }
    if(!seg.length)return
    chips.sort((a,b)=>b.t-a.t)
    live.push({seg,chips,out,r,age:-delay,side})
  }
  function follow(p,entry){
    const u=entry.u
    p.copy(entry.at)
    if(u.state<2)return
    turn.copy(u.q)
    if(u.base)turn.multiply(rest.copy(u.base).invert())
    p.sub(u.init||u.pivot).applyQuaternion(turn).add(u.p)
  }
  function release(e,m){
    const r=e.r
    const sh=free.pop()||{p:new V(),vel:new V()}
    follow(sh.p,m);sh.size=m.scale;sh.hit=sh.age=0
    sh.vel.set(r()*3-1.5,.27+r()*2.3,r()*3-1.5).addScaledVector(e.out,(m.fast?3.3:1.4)*(.48+r()))
    sh.spin=(r()-.5)*27;sh.angle=r()*6.28
    sh.color=r()<.52?0xb79b7e:r()<.57?0x896750:0x684133
    shards.push(sh)
    if(!m.fast&&r()<.138)dust.emit(sh.p,.46+r()*.52,e.out.x,e.out.z)
  }
  function write(mesh,tint){
    const n=mesh.count++
    tmp.updateMatrix();mesh.setMatrixAt(n,tmp.matrix);mesh.setColorAt(n,color.set(tint))
  }
  function update(dt){
    if(!live.length&&!shards.length&&!tile.visible&&!cracks.visible)return
    tile.count=cracks.count=0
    for(let i=live.length-1;i>=0;i--){
      const e=live[i];e.age+=dt
      while(e.chips.length&&e.chips.at(-1).t<=e.age){
        const chip=e.chips.pop()
        if(shards.length<272)release(e,chip)
      }
      if(e.age>1.22){live.splice(i,1);continue}
      for(const f of e.seg){
        const moving=f.u.state>=2,t=moving?f.u.age-(f.u.wait||0):0
        if(t>.31||f.u.state===3||e.age<f.t||cracks.count>=800)continue
        const taper=min(1,(e.age-f.t)*51,(1.22-e.age)*4,(.31-t)*6)
        follow(tmp.position,f)
        tmp.rotation.set(0,e.side?-1.5708:0,f.angle,'YXZ')
        if(moving)tmp.quaternion.premultiply(turn)
        tmp.scale.set(f.length,f.breadth*taper,1)
        write(cracks,0x2c211a)
        tmp.position.y+=f.breadth*.56;tmp.position.addScaledVector(e.out,.001)
        tmp.scale.y*=.34
        write(cracks,0xccaf8c)
      }
    }
    for(let j=shards.length-1;j>=0;j--){
      const s=shards[j],p=s.p
      s.age+=dt;s.vel.y-=9.81*dt;p.addScaledVector(s.vel,dt)
      const y=bed(p.x,p.z)+s.size*.12
      if(p.y<y&&s.vel.y<0){
        p.y=y;s.vel.y*=-.23;s.vel.multiplyScalar(.73);s.spin*=.51;s.hit++
      }
      if(s.hit>3||s.age>2.47){
        free.push(s);shards[j]=shards.at(-1);shards.pop();continue
      }
      tmp.position.copy(p)
      tmp.rotation.set(s.hit?1.57:s.angle+s.spin*s.age,s.angle+s.spin*s.age*.34,s.age*s.spin*.69)
      tmp.scale.set(s.size*1.42,s.size,s.size*.21)
      write(tile,s.color)
    }
    for(const mesh of [tile,cracks]){
      mesh.visible=!!mesh.count
      if(mesh.count)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
    }
  }
  function reset(){
    free.push(...shards);live.length=shards.length=tile.count=cracks.count=0
    tile.visible=cracks.visible=false
  }
  return {strike,update,reset,stats:()=>({brokenMortar:cracks.count/2,spall:shards.length})}
}
