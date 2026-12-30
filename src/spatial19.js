import {gangway30} from './landing30.js'
// A live world-space broad phase. Buckets only reject non-overlapping
// boxes. A door and its hinge can change cells during a single screen frame.
export function grid19(area){
  const side=40,cell=2.5,offset=20
  const solid=Array.from({length:side*side},()=>[]),all=Array.from({length:side*side},()=>[])
  const trace=[],motion=[]
  const big=[],bigSolid=[]
  let epoch=1
  const key=x=>Math.min(side-1,Math.max(0,Math.floor(x/cell)+offset))
  function add(b,collide=b.min.y<1.6&&b.max.y>.1&&!b.rayOnly){
    const x0=key(b.min.x),x1=key(b.max.x),z0=key(b.min.z),z1=key(b.max.z)
    if((x1-x0+1)*(z1-z0+1)>130){big.push(b);if(collide)bigSolid.push(b);return}
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
      const i=z*side+x
      all[i].push(b);if(collide)solid[i].push(b)
    }
  }
  function rebuild(){
    for(let i=0;i<all.length;i++){all[i].length=0;solid[i].length=0}
    big.length=bigSolid.length=0
    const walk=new Set(area.solids)
    for(const b of area.boxes)if(!b.disabled||b.part19)add(b,walk.has(b))
  }
  function query(x0,z0,x1,z1,walk=false){
    const x=key(x0),z=key(z0),X=key(x1),Z=key(z1)
    const table=walk?solid:all,distant=walk?bigSolid:big
    const wheel=area.barrow29
    const intersects=wheel&&wheel.max.x>=x0&&wheel.max.z>=z0&&wheel.min.x<=x1&&wheel.min.z<=z1
    if(!intersects&&x===X&&z===Z&&!distant.length)return table[z*side+x]
    const out=walk?motion:trace
    let n=0
    if(intersects)for(const h of wheel.hulls)out[n++]=h
    ++epoch
    for(let i=0;i<distant.length;i++)out[n++]=distant[i]
    for(let v=z;v<=Z;v++)for(let u=x;u<=X;u++){
      const bucket=table[v*side+u]
      for(let i=0;i<bucket.length;i++){
        const b=bucket[i]
        if(b.tag19===epoch)continue
        b.tag19=epoch;out[n++]=b
      }
    }
    out.length=n
    return out
  }
  rebuild()
  return {rebuild,query,add}
}

// Streets extend into side buildings. Only extend onto existing land; a
// warehouse threshold must never offer an invisible platform over a canal.
export function townBounds19(area,plots){
  const {place}=area
  const base=[...area.bounds]
  const bound=area.bounds
  const zones=[]
  for(const b of plots){
    const {x,z,hx,hz}=b
    const X0=x-hx-.04,X1=x+hx+.04,Z0=z-hz-.04,Z1=z+hz+.04
    const offX=X0<base[0]||X1>base[1],offZ=Z0<base[2]||Z1>base[3]
    if(!offX&&!offZ)continue
    const border=place==='railVillage18'?1.19:1.09
    const left=Math.min(X0,base[1]-1.1),right=Math.max(X1,base[0]+1.1)
    const top=Math.min(Z0,base[3]-1.1),bottom=Math.max(Z1,base[2]+1.1)
    const lo=place==='bridge'||place==='canal'||place==='lock17'?3.345:0
    const a=[left-(offZ?border:.05),right+(offZ?border:.05),top-border,bottom+border]
    if(lo&&z>0)a[2]=Math.max(a[2],lo)
    if(lo&&z<0)a[3]=Math.min(a[3],-lo)
    zones.push(a)
    bound[0]=Math.min(bound[0],a[0]);bound[1]=Math.max(bound[1],a[1])
    bound[2]=Math.min(bound[2],a[2]);bound[3]=Math.max(bound[3],a[3])
  }
  if(place==='north17')bound.splice(0,4,-26.8,26.8,-45.42,base[3])
  const allowed=(x,z)=>{
    if(place==='north17'&&gangway30(x,z)>-Infinity)return true
    if(x>=base[0]&&x<=base[1]&&z>=base[2]&&z<=base[3])return true
    for(let i=0;i<zones.length;i++){
      const b=zones[i]
      if(x>=b[0]&&x<=b[1]&&z>=b[2]&&z<=b[3])return true
    }
    return false
  }
  area.allowed19=allowed
  return allowed
}

const clamp19=(x,a,b)=>Math.min(b,Math.max(a,x))
// Shared by the live controller and the keyboard navigation tests. Test the
// swept interval, so an open shutter only 68 mm thick can't be skipped on a
// bad frame. For room stairs the landing must overlap the foot of the last
// tread by the capsule radius, as it does on a real staircase.
export function slide19(area,p,dx,dz,feet=0,body=1.77){
  const [x0,x1,z0,z1]=area.bounds
  const R=.305,lower=feet+.005,upper=feet+body
  for(let axis=0;axis<2;axis++){
    const del=axis?dz:dx
    if(!del)continue
    const from=axis?p.z:p.x,fixed=axis?p.x:p.z
    let value=axis?clamp19(from+del,z0,z1):clamp19(from+del,x0,x1)
    if(!area.allowed19(axis?fixed:value,axis?value:fixed))continue
    const lo=Math.min(from,value)-R,hi=Math.max(from,value)+R
    const solids=axis?area.grid19.query(fixed-R,lo,fixed+R,hi,true):area.grid19.query(lo,fixed-R,hi,fixed+R,true)
    for(let k=0;k<solids.length;k++){
      const b=solids[k]
      if(b.disabled||b.rayOnly||b.max.y<=lower||b.min.y>upper)continue
      if(fixed<=(axis?b.min.x:b.min.z)-R||fixed>=(axis?b.max.x:b.max.z)+R)continue
      const a=(axis?b.min.z:b.min.x)-R,end=(axis?b.max.z:b.max.x)+R
      if(del>0?value<=a||from>=end:value>=end||from<=a)continue
      if(b.part19?.lip&&b.max.y-feet<.69){
        const q=b.part19.p,r=q.stair
        if(r&&Math.abs(q.u(p.x,p.z)-r.lane)<r.width*.5+.07)continue
      }
      if(del>0){if(from<=a+.003)value=Math.min(value,a)}
      else if(from>=end-.003)value=Math.max(value,end)
    }
    if(axis)p.z=value
    else p.x=value
  }
}
export function townStep19(area,p,old,feet){
  const floor=area.climb19(p.pos,old,feet,p.grounded)
  if(floor===-Infinity)return null
  p.stairBias=.01*Math.sin(floor*35)
  return floor
}
