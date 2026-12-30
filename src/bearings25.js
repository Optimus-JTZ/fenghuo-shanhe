// Local load paths between standing piers, joists and neighbouring bays.
// This is a game-scale approximation. Each support span is measured in
// the authored plot frame; the intact cells are queried in world space.
const {min,max,abs,hypot,ceil,floor,exp}=Math
const sat=x=>max(0,min(1,x))
const links=new WeakMap()
function viable(a){return !a.broken&&!a.queued}
function probe(d,x,z){
 if(!viable(d))return 0
 const g=d.grid
 if(!g)return 1
 // The deck mask is stored on XZ in world space. Plot headings are
 // exact quarter turns, even for buildings down a side street.
 const du=x-d.x,dv=z-d.z,p=d.p
 const i=min(g.cols-1,max(0,floor((p.c*du+p.s*dv+g.width*.5)/g.du)))
 const j=min(g.rows-1,max(0,floor((p.c*dv-p.s*du+g.height*.5)/g.dv)))
 return g.live[j*g.cols+i]?1:0
}
function contacts(a,b){
 const dx=min(a.x+.5*a.w,b.x+.5*b.w)-max(a.x-.5*a.w,b.x-.5*b.w)
 const dz=min(a.z+.5*a.d,b.z+.5*b.d)-max(a.z-.5*a.d,b.z-.5*b.d)
 const vertical=dz>dx,span=max(dx,dz)
 if(min(dx,dz)<-.056||span<.069)return null
 const start=vertical?max(a.z-.5*a.d,b.z-.5*b.d):max(a.x-.5*a.w,b.x-.5*b.w)
 const along=vertical?(a.x<=b.x?1:-1):(a.z<=b.z?1:-1)
 const e=vertical?a.x+along*a.w*.5:a.z+along*a.d*.5
 return {vertical,span,start,e}
}
function meet(a,b,c){
 if(!c||!viable(a)||!viable(b))return 0
 if(!a.grid&&!b.grid)return c.span
 let count=0
 const n=max(3,ceil(c.span/.155))
 for(let j=0;j<n;j++){
   const v=c.start+c.span*(j+.5)/n,x=c.vertical?c.e:v,z=c.vertical?v:c.e
   count+=probe(a,x,z)*probe(b,x,z)
 }
 return c.span*count/n
}
// A post with a surviving but disconnected top course cannot be
// counted as carrying the roof. Flood from the sill through the actual
// running bond, allowing shear transfer to immediately adjacent cells.
export function standing25(q){
 if(!viable(q))return 0
 const l=q.grid
 if(!l||!q.bearing||q.section===0)return q.section
 if(l.connectedAt===l.missing)return l.connected
 const {rows,cols,live}=l
 const v=new Uint8Array(live.length),queue=new Int32Array(live.length)
 let i=0,t=0
 function visit(k){if(live[k]&&!v[k]){v[k]=1;queue[t++]=k}}
 for(let x=0;x<cols;x++)visit(x)
 while(i<t){
    const k=queue[i++],x=k%cols
    if(x)visit(k-1)
    if(x+1<cols)visit(k+1)
    if(k>=cols)visit(k-cols)
    if(k<live.length-cols)visit(k+cols)
 }
 let low=cols
 for(let y=0;y<rows;y++){
   let solid=0
   for(let x=0;x<cols;x++)solid+=v[x+y*cols]
   low=min(low,solid)
 }
 l.connectedAt=l.missing
 return l.connected=min(q.section,low/cols)
}
function prepare(p){
 const floors=[]
 for(let level=0;level<p.levels;level++){
   const members=p.decks.filter(d=>d.level===level),piers=p.bearings.filter(q=>q.level===level)
   const paths=[]
   for(const d of members){
      const local=[]
      for(const q of piers){
        const w=q.axis?q.d:q.w
        // Only the overlapping length of a pier can provide direct
        // bearing. A shorter overhang can borrow some joist stiffness.
        const ox=max(0,abs(d.x-q.x)-d.w*.5-q.w*.5),oz=max(0,abs(d.z-q.z)-d.d*.5-q.d*.5)
        const span=q.axis?d.d:d.w
        const off=q.axis?abs(d.z-q.z):abs(d.x-q.x)
        const overlap=max(0,min(span,w,(span+w)*.5-off))
        const length=hypot(ox,oz)
        const base=(.24*w+.76*overlap)*exp(-length*.992)
        const x=max(d.x-d.w*.5+.054,min(q.x,d.x+d.w*.5-.054))
        const z=max(d.z-d.d*.5+.054,min(q.z,d.z+d.d*.5-.054))
        local.push({q,base,x,z,side:q.axis*2+Number(q.side>0)})
      }
      const neighbors=[]
      members.forEach((b,i)=>{
        const c=d!==b&&contacts(d,b)
        if(c)neighbors.push({i,b,c})
      })
      paths.push({d,local,neighbors})
   }
   floors.push(paths)
 }
 links.set(p,floors)
 return floors
}
export function bay25(p,level){
 const paths=(links.get(p)||prepare(p))[level]
 const out=new Map(),reaction=[],support=[]
 for(const path of paths){
    const d=path.d
    let origin=0,remaining=0,baseContact=0
    for(const {q,base,x,z} of path.local){
       origin+=base
       const join=probe(d,x,z)
       const strength=standing25(q)
       remaining+=base*strength*(.144+.856*join)
       baseContact+=base*join
    }
    const normal=origin>0?remaining/origin:1
    const margin=origin>0?baseContact/origin:1
    const split=d.grid?min(1,.57*d.health+.43*margin):1
    const value=viable(d)?normal*split:0
    reaction.push(value)
    support.push(value)
 }
 // Loads carried across actual common edges are bounded. A series
 // of hanging panels never manufactures support from an empty room.
 for(let pass=0;pass<2;pass++){
    const prior=support.slice()
    for(const [i,{d,neighbors}] of paths.entries()){
       if(!viable(d))continue
       let total=0,edge=0,possible=0
       for(const n of neighbors){
         const w=meet(d,n.b,n.c)
         possible+=n.c.span
         edge+=w;total+=w*prior[n.i]
       }
       const shared=total/max(.082,possible)
       const benefit=min(.236,.316*edge/max(.001,d.d+d.w))
       support[i]=sat(reaction[i]*(1-benefit)+benefit*shared)
    }
 }
 paths.forEach(({d},i)=>out.set(d,support[i]))
 return out
}

// Keep a fragment attached if a path of unbroken edge contacts leads
// to any of its original four seams. Merely touching at a corner is
// insufficient. No extra search is needed in an undamaged bay.
export function loose25(layer,onLoose){
 const {cols:w,rows:h,live}=layer
 if(w<3||h<3)return 0
 const n=w*h,tag=new Uint8Array(n),queue=new Int32Array(n)
 let start=0,tail=0
 const visit=i=>{if(live[i]&&!tag[i]){tag[i]=1;queue[tail++]=i}}
 for(let j=0;j<h;j++){visit(j*w);visit(j*w+w-1)}
 for(let i=1;i<w-1;i++){visit(i);visit(n-w+i)}
 while(start<tail){
    const i=queue[start++],x=i%w
    if(x>0)visit(i-1)
    if(x+1<w)visit(i+1)
    if(i>=w)visit(i-w)
    if(i+w<n)visit(i+w)
 }
 let count=0
 for(let k=0;k<n;k++)if(live[k]&&!tag[k]){
    live[k]=0
    onLoose(k%w,floor(k/w),count++)
 }
 return count
}

