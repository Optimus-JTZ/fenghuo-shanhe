import {Vector3} from '../vendor/three.module.js'

// The support graph is built once. A column consists of a stem, seven
// reinforced sections and a cap. Each cap/pier bears the ends of real
// beam cells. Each web carries its lower flange and nearest slab quarter.
// Travel times and residual strength are game parameters, not engineering
// predictions. No world mutation is permitted inside a Cannon callback.
export function bearingFrame(scene,regions,posts,ribs,plates,cells,dirty,ward,eject,flush){
  const piers=regions.filter(s=>s.type==='pier')
  const masonry=regions.filter(s=>s.type==='pier'||s.type==='sill'||s.type==='lintel')
  const supports=[...posts,...piers]
  const queue=[],scratch=new Vector3()
  let clock=0,lastRumble=-1,secondary=0
  const lost=u=>u.gone||!!u.ticket
  const loss=u=>lost(u)?1:Math.min(.985,u.stress/u.hp)
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
  function schedule(u,delay){
    if(!u||u.gone||u.core||ward(u.base.x,u.base.z))return
    const at=clock+delay
    if(u.ticket){u.ticket.at=Math.min(at,u.ticket.at);return}
    const ticket={u,at}
    u.ticket=ticket;queue.push(ticket)
  }
  for(const s of supports){
    if(s.type==='pier'){
      s.x=(s.initial.min.x+s.initial.max.x)*.5;s.z=0
    }
    s.ends=[]
    s.plate=plates.filter(u=>dist(s,u.base)<1.15)
  }
  for(const beam of ribs){
    const web=beam.rows[1]
    for(const end of [web[0],web.at(-1)]){
      const bearing=supports.find(s=>dist(s,end.base)<1.2)
      if(bearing)bearing.ends.push(end===web[0]?web:web.slice().reverse())
    }
    for(const u of web){
      u.panels=plates.filter(tile=>dist(tile.base,u.base)<.811)
    }
  }
  for(const s of masonry){
    for(let j=1;j<s.rows.length;j++)for(const u of s.rows[j]){
      u.bed=[]
      for(const v of s.rows[j-1]){
        const overlap=Math.min(v.home.max.x,u.home.max.x)-Math.max(v.home.min.x,u.home.min.x)
        if(overlap>0)u.bed.push([v,overlap/u.dims.x])
      }
    }
  }
  // Loss of a bearing affects the adjoining spans, not all of them
  // equally. The longer the unsupported end, the further the shear front
  // travels. Previously damaged concrete shortens the remaining anchorage.
  function punch(s,delay){
    for(const end of s.ends){
      const span=end.length*end[0].dims[end[0].axis]
      const reach=Math.min(span*.47,.65+span*.102+loss(end[0])*.56)
      let d=0
      for(const u of end){
        d+=u.dims[u.axis]
        if(d>reach+.18)break
        schedule(u.foot,delay+d*.067)
        schedule(u,delay+.057+d*.067)
        if(d<1.1)for(const tile of u.panels)schedule(tile,delay+.19+d*.1)
      }
    }
    for(const u of s.plate)schedule(u,delay+.179+.027*Math.sin(u.uid))
  }
  function column(s,impact){
    let worst=loss(s.stem),first=worst>=.97?-1:8
    for(let j=0;j<7;j++){
      const skin=s.rows[j+1],spine=s.spine[j]
      let cover=0
      for(const u of skin)cover+=loss(u)*.25
      // Once confining concrete is lost, an already cracked core cannot
      // carry the same axial load. A shallow glancing hit can still spall
      // the surface without punching through to the opposite side.
      const damage=.623*loss(spine)+.377*cover
      worst=Math.max(worst,damage)
      if(damage>.753||lost(spine))first=Math.min(first,j)
    }
    s.loss=Math.max(s.loss,worst)
    if(first===8&&!lost(s.cap))return
    if(!s.cap.notified){
      const dx=impact?impact.x-s.x:0,dz=impact?impact.z-s.z:0
      const d=Math.hypot(dx,dz)
      s.kx=d>.014?dx/d:Math.cos(2.31*s.id)
      s.kz=d>.014?dz/d:Math.sin(2.31*s.id)
      if(s.x<-8&&s.z>8.34&&s.z<12)s.kz=-Math.abs(s.kz)
    }
    if(first<=-1)schedule(s.stem,.076)
    for(let j=Math.max(0,first);j<7;j++){
      const delay=.064+(j-first)*.041
      schedule(s.spine[j],delay+.043)
      for(const u of s.rows[j+1])schedule(u,delay)
    }
    const delay=.119+Math.max(0,7-first)*.041
    if(!lost(s.cap)){
      schedule(s.cap,delay)
      punch(s,delay)
    }else if(s.cap.gone&&!s.cap.notified){
      punch(s,.035)
    }
    s.cap.notified=true
  }
  function courses(s){
    let breached=false
    for(let j=0;j<s.rows.length;j++){
      const row=s.rows[j]
      let bearings=0
      for(const u of row){
        if(lost(u))continue
        let carried=j?0:1
        if(j)for(const [v,w] of u.bed)if(!lost(v))carried+=w
        u.seated=carried>=.19
        if(u.seated)bearings++
      }
      if(s.type==='lintel'){
        // A lintel bridges a window. Only an isolated strip falls.
        if(j>0)continue
        let left=0,right=row.length-1
        while(left<=right&&!lost(row[left]))left++
        while(right>left&&!lost(row[right]))right--
        for(let k=left;k<right;k++)schedule(row[k],.21)
        continue
      }
      // Allow one unit of corbelling over a small hole. Never hang a
      // whole course from one surviving mortar joint.
      for(let k=0;k<row.length;k++){
        const u=row[k]
        if(u.seated||lost(u))continue
        const solid=v=>v&&!lost(v)&&v.seated
        if(!solid(row[k-1])&&!solid(row[k+1]))schedule(u,.081+j*.039)
      }
      if(!bearings&&s.type==='pier')breached=true
    }
    if(breached&&!s.failed){s.failed=true;punch(s,.391)}
  }
  function examine(impact){
    for(const s of dirty){
      if(s.type==='column')column(s,impact)
      else if(s.type==='pier'||s.type==='sill'||s.type==='lintel')courses(s)
      else if(s.type==='soffit'){
        for(const u of s.rows[1])if(u.gone){
          schedule(u.foot,.022)
          for(const tile of u.panels)schedule(tile,.152)
        }
      }
    }
    for(const s of regions)if(s.type==='bag'&&(dirty.has(s)||dirty.has(s.support))){
      // A second check uses *pending* breaks, so if the remaining sill
      // gives way later, it cannot leave a hanging stack.
      let bed=s.support?.rows.at(-1)
      for(const row of s.rows){
        if(bed)for(const u of row)if(!lost(u)){
          let n=0,delay=0
          for(const b of bed){
            const dx=Math.min(b.home.max.x,u.home.max.x)-Math.max(b.home.min.x,u.home.min.x)
            if(dx<=0)continue
            if(!lost(b))n+=dx
            else if(b.ticket)delay=Math.max(delay,b.ticket.at-clock)
          }
          if(n<u.dims.x*.31)schedule(u,delay+.037)
        }
        bed=row
      }
    }
  }
  function step(dt){
    clock+=dt
    if(!queue.length)return
    let count=0
    for(let i=0;i<queue.length&&count<9;){
      const {u,at}=queue[i]
      if(at>clock){i++;continue}
      if(!u.gone){
        const p=u.base
        scratch.set(p.x,p.y+.48,p.z+.008)
        if(!eject(u,scratch,1.17))break
        if(u.s.type==='column'&&u===u.s.cap)scene.userData.structure15?.drop(2,u.s.x,u.s.z)
        if(clock-lastRumble>.49&&scene.userData.place==='room'){
          lastRumble=clock
          scene.userData.collapseSound?.(p)
        }
        count++;secondary++
      }
      u.ticket=null;queue.splice(i,1)
    }
    if(count)flush()
  }
  function reset(){
    for(const q of queue)q.u.ticket=null
    for(const s of posts){s.cap.notified=false;s.kx=s.kz=0}
    for(const s of piers)s.failed=false
    queue.length=clock=secondary=0;lastRumble=-1
  }
  function save(){
    return {secondary,queue:queue.map(q=>[q.u.uid,Math.round((q.at-clock)*1e4)]),
      sway:posts.filter(s=>s.cap.notified).map(s=>[s.id,s.kx,s.kz])}
  }
  function restore(data){
    if(!Array.isArray(data?.queue))return
    secondary=Number.isSafeInteger(data.secondary)?data.secondary:0
    for(const q of data.queue){
      if(!Array.isArray(q)||q.length!==2||!Number.isSafeInteger(q[0])||
        !Number.isFinite(q[1])||q[1]>1e5)continue
      schedule(cells[q[0]],Math.max(0,q[1]*1e-4))
    }
    for(const s of posts)s.cap.notified=lost(s.cap)
    if(Array.isArray(data.sway))for(const q of data.sway){
      if(!Array.isArray(q)||q.length!==3||!q.every(Number.isFinite)||Math.hypot(q[1],q[2])>1.01)continue
      const s=posts.find(s=>s.id===q[0])
      if(s){s.kx=q[1];s.kz=q[2]}
    }
    for(const s of piers)s.failed=s.rows.some(row=>row.every(lost))
  }
  function snapshot(){
    return {pending:queue.length,secondary,failedPosts:posts.filter(s=>s.cap.gone).map(s=>[s.x,s.z]),
      lostCores:posts.reduce((n,s)=>n+s.spine.filter(u=>u.gone).length,0),
      failedPiers:piers.filter(s=>s.failed).map(s=>s.x),
      webs:ribs.reduce((n,s)=>n+s.rows[1].filter(u=>u.gone).length,0),
      panels:plates.filter(u=>u.gone).length}
  }
  reset()
  return {step,reset,examine,save,restore,snapshot,schedule}
}
