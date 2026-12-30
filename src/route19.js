import {Vector3} from '../vendor/three.module.js'

const {abs,min,max,ceil,floor,hypot,round}=Math
const V=Vector3
// Use the same standing clearance as safeStop22, including the camera bob margin.
const headroom28=1.773
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const mark=(plot,u,y,v)=>new V(...plot.toWorld(u,y,v))
const flag=(v,r)=>{v.flight19=r;return v}
// Navigation uses a horizontal grid per occupied floor with explicit
// links at the two landings. It never treats stacked rooms as one plane.
function pathMap19(site,plot=null,level=0,clearance=.338){
  const R=clearance
  const d=plot?.154:.206
  const ext=plot?[plot.x-plot.hx,plot.x+plot.hx,plot.z-plot.hz,plot.z+plot.hz]:site.area.bounds
  const x0=ext[0]-.024,z0=ext[2]-.017
  const width=ceil((ext[1]-x0)/d)+2,height=ceil((ext[3]-z0)/d)+2
  const L=width*height,y0=plot?level*plot.rise+(level&&plot.arcade20?.pad||0):0
  const X=i=>x0+(i%width)*d,Z=i=>z0+floor(i/width)*d
  const at=(x,z)=>round((x-x0)/d)+width*round((z-z0)/d)
  const template=new Uint8Array(L),fixedGrid=template.slice()
  let blocked=fixedGrid,walkingGrid
  const cost=new Float32Array(L),order=new Float32Array(L),history=new Int32Array(L),done=new Uint32Array(L),touched=new Uint32Array(L)
  const heap=new Int32Array(L*4),prev=new Int32Array(L)
  let search=1,top=0,revision=-1,examined=0,ward=-1
  const adj=[1,-1,width,-width,width+1,1-width,width-1,-width-1]
  const covers=(p,x,z)=>{
    if(!p.stair)return false
    const {lane,width,run}=p.stair
    return abs(p.u(x,z)-lane)<width*.5+.136&&abs(p.v(x,z))<run*.5+.069
  }
  for(let j=0,i=0;j<height;j++)for(let k=0;k<width;k++,i++){
    const x=X(i),z=Z(i)
    if(j<1||j===height-1||k<1||k===width-1||!site.area.allowed19(x,z)||!site.area.allowed19(x-.08,z-.08)||!site.area.allowed19(x+.08,z+.08)||!site.area.allowed19(x-.08,z+.08)||!site.area.allowed19(x+.08,z-.08))template[i]=1
    else if(plot&&covers(plot,x,z))template[i]=1
  }
  function fill(x,z,X,Z,bit){
    const a=max(0,ceil((x-x0)/d)),b=min(width,floor((X-x0)/d)+1)
    const first=max(0,ceil((z-z0)/d)),last=min(height-1,floor((Z-z0)/d))
    if(a>=b||last<first)return
    for(let j=first;j<=last;j++)blocked.fill(bit,j*width+a,j*width+b)
  }
  function rebuild(){
    const next=site.damage.revision
    const outside=site.area.street20
    const update=plot?0:(outside?.revision20||0)
    if(next===revision&&ward===update)return
    revision=next;ward=update
    blocked.set(template)
    if(plot){
      for(const deck of plot.decks)if(deck.level===level-1&&deck.broken&&deck.kind==='floor'){
        const box=deck.box
        fill(box.min.x+.035,box.min.z+.035,box.max.x-.035,box.max.z-.035,1)
      }
    }else{
      for(const flight of site.stairs)if(!flight.low&&!flight.flight.broken){
        const {p,lane,width:span,run}=flight
        const a=mark(p,lane,0,0),hx=p.c?span*.5:run*.5,hz=p.c?run*.5:span*.5
        fill(a.x-hx-.08,a.z-hz-.08,a.x+hx+.08,a.z+hz+.08,1)
      }
    }
    if(!plot&&site.van28){
      const {x,z}=site.van28
      fill(x-1.927,z-5.361,x+1.927,z+5.361,1)
      fill(x-3.683,z-1.197,x+3.683,z+1.197,1)
    }
    if(!plot&&site.vans29)for(const {x,z,entry29=z,half29=5.347}of site.vans29){
      fill(x-1.938,z-half29,x+1.938,z+half29,1)
      fill(x-3.671,entry29-1.212,x+3.671,entry29+1.212,1)
    }
    if(!plot&&site.tram27){
      const {x,z}=site.tram27;fill(x-4.266,z-1.741,x+4.266,z+1.741,1)
    }
    if(!plot&&outside)for(const b of outside.solids){
      if(b.disabled||b.rayOnly||b.hazard16||b.max.y<=.005||b.min.y>headroom28||b.min.z>9)continue
      fill(b.min.x-R,b.min.z-R,b.max.x+R,b.max.z+R,1)
    }
    for(const b of site.area.solids){
      if(b.disabled||b.rayOnly||b.max.y<=y0+.005||b.min.y>y0+headroom28)continue
      if(plot&&(b.min.x>ext[1]+R||b.max.x<ext[0]-R||b.min.z>ext[3]+R||b.max.z<ext[2]-R))continue
      fill(b.min.x-R,b.min.z-R,b.max.x+R,b.max.z+R,1)
    }
  }
  function nearest(p){
    const a=at(p.x,p.z)
    if(a>=0&&a<L&&!blocked[a])return a
    let best=-1,distance=1e6
    for(let u=-6;u<=6;u++)for(let v=-6;v<=6;v++){
      const b=a+u+v*width
      if(b<0||b>=L||blocked[b])continue
      const s=(X(b)-p.x)**2+(Z(b)-p.z)**2
      if(s<distance){best=b;distance=s}
    }
    return best
  }
  function push(i){
    let n=top++
    while(n){
      const j=(n-1)>>1
      if(order[heap[j]]<=order[i])break
      heap[n]=heap[j];n=j
    }
    heap[n]=i
  }
  function pop(){
    const result=heap[0],q=heap[--top]
    let n=0
    while(2*n+1<top){
      let j=n*2+1
      if(j+1<top&&order[heap[j+1]]<order[heap[j]])j++
      if(order[q]<=order[heap[j]])break
      heap[n]=heap[j];n=j
    }
    heap[n]=q
    return result
  }
  function compact(a,b){
    // Supercover traversal checks the cells on both sides of a corner.
    let x=a%width,z=floor(a/width)
    const dx=b%width-x,dz=floor(b/width)-z
    const h=Math.sign(dx),v=Math.sign(dz),nx=abs(dx),nz=abs(dz)
    let i=0,j=0
    while(i<nx||j<nz){
      const delta=(i*2+1)*nz-(j*2+1)*nx
      if(!delta){
        if(blocked[z*width+x+h]||blocked[(z+v)*width+x])return false
        x+=h;z+=v;i++;j++
      }else if(delta<0){x+=h;i++}
      else {z+=v;j++}
      if(blocked[z*width+x])return false
    }
    return true
  }
  function clear(from,q){
    const X1=X(q),Z1=Z(q),x=from.x,z=from.z,dx=X1-x,dz=Z1-z
    const minX=min(x,X1)-R,minZ=min(z,Z1)-R,maxX=max(x,X1)+R,maxZ=max(z,Z1)+R
    const near=site.area.grid19.query(minX,minZ,maxX,maxZ,true)
    const ax=1/(dx||1e-12),az=1/(dz||1e-12)
    const extra=plot?null:site.area.street20?.solids
    const end=near.length+(extra?.length||0)
    for(let i=0;i<end;i++){
      const k=i<near.length?near[i]:extra[i-near.length]
      if(k.disabled||k.rayOnly||k.hazard16||k.max.y<=y0+.005||k.min.y>y0+headroom28||
         k.min.x>maxX||k.max.x<minX||k.max.z<minZ||k.min.z>maxZ)continue
      const p=(k.min.x-R-x)*ax,Q=(k.max.x+R-x)*ax,r=(k.min.z-R-z)*az,s=(k.max.z+R-z)*az
      if(max(0,min(p,Q),min(r,s))<=min(1,max(p,Q),max(r,s)))return false
    }
    const n=ceil(hypot(dx,dz)/.041)
    for(let j=1;j<n;j++)if(!site.area.allowed19(x+dx*j/n,z+dz*j/n))return false
    return true
  }
  function plan(a,b,avoid=null){
    blocked=fixedGrid
    rebuild();examined=0
    if(avoid?.length&&!plot){
      // A transient pedestrian layer must not persist in the shared map
      // used by soldiers, casualty escorts, return trips and paper guides.
      walkingGrid??=new Uint8Array(L)
      walkingGrid.set(fixedGrid);blocked=walkingGrid
      for(const person of avoid){
        const cx=person.x,cz=person.z
        const radius=Math.min(person.r||.814,Math.max(.549,gap(a,person)-.012))
        const begin=max(0,floor((cx-radius-x0)/d)),end=min(width-1,ceil((cx+radius-x0)/d))
        const first=max(0,floor((cz-radius-z0)/d)),last=min(height-1,ceil((cz+radius-z0)/d))
        for(let j=first;j<=last;j++)for(let i=begin;i<=end;i++){
          const n=j*width+i
          if((X(n)-cx)**2+(Z(n)-cz)**2<radius*radius)blocked[n]=1
        }
      }
    }
    const first=nearest(a),last=nearest(b)
    if(first<0||last<0)return null
    top=0;search++
    touched[first]=search
    cost[first]=0;order[first]=0;prev[first]=-1
    const lx=last%width,lz=floor(last/width)
    push(first)
    while(top){
      const cur=pop()
      if(done[cur]===search)continue
      done[cur]=search;examined++
      if(cur===last){
        let k=0
        for(let j=last;j>=0;j=prev[j])history[k++]=j
        const result=[]
        let anchor=a
        for(let i=k-1;i>0;){
          let j=i-1
          while(j>0&&compact(history[i],history[j-1]))j--
          while(j<i-1&&!clear(anchor,history[j]))j++
          if(i===k-1&&!clear(anchor,history[j])&&clear(anchor,history[i]))result.push(new V(X(first),y0,Z(first)))
          anchor=new V(X(history[j]),y0,Z(history[j]));result.push(anchor)
          i=j
        }
        if(!result.length)result.push(new V(X(last),y0,Z(last)))
        if(!plot&&level===0){
           const bridge=site.hai33||site.pier33
           if(bridge)for(const point of result){
              const surface=bridge.surface(point.x,point.z)
              if(Number.isFinite(surface))point.y=Math.max(y0,surface)
           }
        }
        return result
      }
      for(let j=0;j<8;j++){
        const step=adj[j],n=cur+step
        if(n<0||n>=L||blocked[n]||done[n]===search)continue
        if(j>=4){
          const dc=Math.sign(step)*width
          if(blocked[cur+dc]||blocked[n-dc])continue
        }
        const g=cost[cur]+(j<4?1:Math.SQRT2)
        if(touched[n]===search&&g>=cost[n]-.000001)continue
        const x=abs(n%width-lx),z=abs(floor(n/width)-lz)
        const estimate=max(x,z)+(Math.SQRT2-1)*min(x,z)
        prev[n]=cur;cost[n]=g;touched[n]=search;order[n]=g+estimate*1.028;push(n)
      }
    }
    return null
  }
  return {plan,get examined(){return examined}}
}
// Operators travelling with the reel need a wider ground-floor route
// than a lone soldier. Preserve the regular soldier grid and stair graph.
export function approachStation27(site,from,to){
  const map=site.walk27??=pathMap19(site,null,0,.438)
  const route=map.plan(from,to)
  return !!(route?.length&&gap(route.at(-1),to)<.273)
}
export function routes19(site){
  const floors=new Map()
  let ground
  function trace(from,to,plot,level,avoid=null){
    if(!level){ground??=pathMap19(site);return ground.plan(from,to,avoid)}
    const key=5*plot.index+level
    if(!floors.has(key))floors.set(key,pathMap19(site,plot,level))
    return floors.get(key).plan(from,to)
  }
  function locate(pos){
    if(pos.y<.081)return {plot:null,level:0}
    const plot=site.locate(pos.x,pos.z,pos.y+.16)
    if(!plot?.stair)return {plot:null,level:0}
    const u=plot.u(pos.x,pos.z),v=plot.v(pos.x,pos.z)
    const r=plot.stair
    const on=abs(r.lane-u)<r.width*.5+.083&&abs(v)<r.run*.5+.056
    const rise=(pos.y-(plot.arcade20?.pad||0))/plot.rise
    const level=min(plot.levels-1,max(0,on?floor(rise+1e-6):round(rise)))
    return {plot,level,on}
  }
  function land(r,high){
    const node=mark(r.p,r.lane,high?r.high:r.low,(high?-1:1)*(r.run*.5+.52))
    return node
  }
  function path(from,to,avoid=null){
    const a=locate(from),b=locate(to),out=[]
    let current=from
    function cross(plot,i,target){
      const points=trace(current,target,plot,i,avoid)
      if(!points)return false
      out.push(...points);current=points.at(-1)||current
      return true
    }
    let level=a.level
    const direct=a.plot===b.plot
    if(a.on){
      const stair=a.plot.bays[level]?.ramp
      if(!stair||stair.flight.broken)return null
      const up=direct&&to.y>from.y
      current=flag(land(stair,up),stair)
      out.push(current)
      if(up)level++
    }
    const high=b.level
    while(level>(direct?high:0)){
      const stair=a.plot.bays[level-1]?.ramp
      if(!stair||stair.flight.broken||!cross(a.plot,level,land(stair,true)))return null
      const begin=land(stair,true)
      out.push(begin);current=flag(land(stair,false),stair)
      out.push(current);level--
    }
    while(level<high){
      const stair=b.plot.bays[level]?.ramp
      if(!stair||stair.flight.broken||!cross(b.plot,level,land(stair,false)))return null
      out.push(land(stair,false));current=flag(land(stair,true),stair)
      out.push(current);level++
    }
    if(b.on){
      const r=b.plot.bays[level]?.ramp
      if(!r||!cross(b.plot,level,land(r,false)))return null
      out.push(land(r,false),flag(to.clone(),r));return out
    }
    if(!cross(b.plot,level,to))return null
    return out
  }
  return {trace,locate,path,land}
}
