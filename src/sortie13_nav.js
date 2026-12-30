import {footprint20} from './footprint20.js'
import {Box3,Vector3} from '../vendor/three.module.js'

const V=Vector3,Box=Box3
// Walking coordinates are local to the road, unlike the old ray proxies
// expressed in the second-floor frame. Do not use the extent of an entire
// tree or street block as an obstacle. It includes roofs and overhead wires.
export function streetNavigation(zone,boxes,ground=-3.75){
  const offset=new V(0,-ground,0),change=[],small=[]
  const dim=new V(),centre=new V(),p=new V(),axis=new V()
  const fit=b=>!b.isEmpty()&&b.max.y>.145&&b.min.y<1.79&&b.max.z> -35.66&&b.min.z<.01&&b.max.x> -31.8&&b.min.x<31.8
  function spare(){
    const b=new Box()
    b.outside=true
    zone.solids.push(b)
    return b
  }
  for(const item of boxes){
    if(item.rayOnly)continue
    if(item.nav13?.arcade20)continue
    if(item.nav13){
      change.push({info:item.nav13,mask:item,rev:-1,pool:[]})
    }else if(item.surfaceTrace){
      // Detached stone walls and timber roofs use small, independent boxes.
      small.push([item,spare()])
    }else{
      const b=item.clone().translate(offset)
      b.getSize(dim)
      if(!fit(b)||item.disabled||dim.x>12||dim.z>12)continue
      b.outside=true;zone.solids.push(b)
    }
  }
  zone.revision20=0
  function refresh(){
    let changed=false
    for(const [src,b] of small){
      const prior=b.disabled,x=b.min.x,z=b.min.z
      b.copy(src).translate(offset);b.getSize(dim)
      b.disabled=!!src.disabled||!fit(b)||dim.x>9||dim.z>9||dim.x+dim.z<.145
      if(prior!==b.disabled||!b.disabled&&(Math.abs(x-b.min.x)>.002||Math.abs(z-b.min.z)>.002))changed=true
    }
    for(const row of change){
      const {info:s,pool}=row
      if(row.rev===s.revision)continue
      row.rev=s.revision;changed=true
      let count=0
      function take(){
        const b=pool[count]??(pool[count]=spare())
        b.site13=s.key;b.disabled=false;b.pile20=false;count++
        return b.makeEmpty()
      }
      const bins=new Map()
      for(const u of s.units){
        const b=u.bounds
        if(!fit(b))continue
        if(s.pole){
          // The root of a hinged pole stays in place while its crown arcs
          // across the street. Follow its trunk, even after it falls.
          const r=s.key.startsWith('tree')?.169:.122
          axis.set(0,1,0).applyQuaternion(u.q)
          const h=Math.min(7.68,u.size.y)
          for(let k=0;k<h;k+=.8){
            p.copy(u.p).addScaledVector(axis,k)
            if(p.y>1.8||p.y<-.23)continue
            const hit=take().expandByPoint(p)
            p.addScaledVector(axis,Math.min(h-k,.82))
            hit.expandByPoint(p).expandByScalar(r)
          }
          continue
        }
        if(!s.prop&&u.state&&u.state!==3)continue
        b.getSize(dim)
        if(!s.prop&&u.state===3){
          if(b.max.y<.196)continue
          if(dim.x*dim.z>.226||Math.max(dim.x,dim.z)>1.016){
            for(const cell of footprint20(u)){
              const q=take().copy(cell)
              q.pile20=true
            }
            continue
          }
        }
        if(dim.x+dim.y+dim.z<.39||dim.y<.032)continue
        if(!s.prop&&(dim.x<.045||dim.z<.045||dim.y<.115))continue
        b.getCenter(centre)
        // Cull scattered splinters that could turn into invisible barriers.
        if(u.state&&(dim.y<.13||dim.x*dim.z<.033))continue
        if(!s.prop&&(dim.x>9||dim.z>9))continue
        const step=s.prop?.92:1.55
        const key=(Math.floor(centre.x/step)+128)*512+Math.floor(centre.z/step)
        let merged=bins.get(key)
        if(!merged){merged=take();bins.set(key,merged)}
        if(u.state===3)merged.pile20=true
        merged.union(b)
      }
      for(let i=count;i<pool.length;i++)pool[i].disabled=true
    }
    if(changed)zone.revision20++
  }
  refresh()
  return refresh
}
