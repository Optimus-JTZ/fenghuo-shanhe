import {lit20} from './wicks20.js'
import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {solveInterior19,measurePlot19} from './tracer19.js'
// Reuse the same three 3D sampler slots as Sihang. Only the selected front
// is present on the GPU. Empty voxels have zero alpha, including courtyards.
const X=280,Z=248,ox=35,oz=36
const clamp=T.MathUtils.clamp
const texture=(data,a,b,c)=>{
  const t=new T.Data3DTexture(data,a,b,c)
  t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true
  return t
}
export function fieldVolume19(renderer){
  const book=scans.districtLight19
  const bytes=book&&new Uint8Array(book.raw,book.start)
  let site=null,Y=0,layers=[],revision=0,worker,job,blocked=false
  const pending=new Set(),received=[],point=new T.Vector3()
  const diagnostics={rays:96,spacing:.25,probes:0,updated:0,failed:0,queued:0,lastCost:0}
  function write(header,src,offset,patch){
    const [,x,y,z,A,B,C]=header,dx=(x+ox)*4,dy=y*4,dz=(z+oz)*4
    if(dx<0||dy<0||dz<0||dx+A>X||dy+B>Y||dz+C>Z||src.length<offset+12*A*B*C)throw Error('越界光照数据 '+site.place)
    const out0=layers[0].image.data,out1=layers[1].image.data,out2=layers[2].image.data
    for(let c=0;c<C;c++)for(let b=0;b<B;b++){
      let k=(dx+X*(b+dy+Y*(c+dz)))*4
      for(let a=0;a<A;a++,k+=4,offset+=12){
        out0[k]=src[offset];out0[k+1]=src[offset+1];out0[k+2]=src[offset+2];out0[k+3]=src[offset+3]
        out1[k]=src[offset+4];out1[k+1]=src[offset+5];out1[k+2]=src[offset+6];out1[k+3]=src[offset+7]
        out2[k]=src[offset+8];out2[k+1]=src[offset+9];out2[k+2]=src[offset+10];out2[k+3]=255
      }
    }
    if(!patch)return
    // A changed house only updates its 3D subregion. Keep the authoritative
    // CPU bytes, including updates, for context restoration and the rifle.
    if(!renderer?.copyTextureToTexture){
      for(const t of layers)t.needsUpdate=true
      return
    }
    point.set(dx,dy,dz)
    const region=new T.Box3(point.clone(),new T.Vector3(dx+A,dy+B,dz+C))
    for(const t of layers){
      renderer.copyTextureToTexture(t,t,region,point)
    }
  }
  function enter(next){
    if(!book||!next)return false
    if(site===next&&(site.epoch19||0)===revision)return true
    site=next;revision=site.epoch19||0
    pending.clear();received.length=0
    const chart=book.metadata[site.place]
    if(!chart||chart.length!==site.plots.length)throw Error('建筑光场不匹配 '+site.place)
    const height=2+Math.max(...chart.map(v=>v[5]))
    if(Y!==height){
      for(const t of layers)t.dispose()
      Y=height
      layers=Array.from({length:3},()=>texture(new Uint8Array(4*X*Y*Z),X,Y,Z))
    }else for(const t of layers){t.image.data.fill(0);t.needsUpdate=true}
    diagnostics.probes=0
    for(const p of site.plots){
      const h=chart[p.index]
      if(p.hash!==h[0])throw Error('房间布局与采光版本不同 '+site.place+' '+p.index)
      diagnostics.probes+=h[4]*h[5]*h[6]
      write(h,p.lightData19||bytes,p.lightData19?0:h[7],false)
      if(p.needsLight19)pending.add(p)
    }
    site.relight19=p=>{
      p.needsLight19=true
      p.lightVersion19=(p.lightVersion19||0)+1
      if(p===site?.plots[p.index])pending.add(p)
    }
    return true
  }
  function ensureWorker(){
    if(blocked||worker)return
    try{
      const source='const solve=('+solveInterior19.toString()+');onmessage=e=>{const a=performance.now();const bytes=solve(e.data);postMessage([bytes,performance.now()-a],[bytes.buffer])}'
      const uri=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
      worker=new Worker(uri,{name:'街坊光照'})
      URL.revokeObjectURL(uri)
      worker.onmessage=event=>{
        const [data,ms]=event.data
        diagnostics.lastCost=ms
        if(job)received.push({...job,data})
        job=null
      }
      worker.onerror=()=>{
        diagnostics.failed++
        if(job){pending.add(job.p);job=null}
        blocked=true;worker.terminate();worker=null
      }
    }catch{blocked=true;diagnostics.failed++}
  }
  function jobs(){
    if(received.length){
      const {p,data,ticket,epoch}=received.shift()
      if(p.lightVersion19===ticket&&epoch===p.epoch19){
        p.lightData19=data;p.needsLight19=false
        if(site?.plots[p.index]===p){
          write(book.metadata[site.place][p.index],data,0,true)
          diagnostics.updated++
        }
      }
    }
    diagnostics.queued=received.length+pending.size+Number(!!job)
    if(job||!pending.size)return
    const p=pending.values().next().value
    pending.delete(p)
    if(site.plots[p.index]!==p)return
    ensureWorker()
    job={p,ticket:p.lightVersion19,epoch:p.epoch19}
    const input=measurePlot19(p,site.lamps,96)
    if(worker)worker.postMessage(input)
    else{
      // Isolated CPU tests may run without a Worker implementation.
      const answer=solveInterior19(input)
      received.push({...job,data:answer});job=null
    }
  }
  // Trilinear probes are also sampled for the separate camera-space rig.
  function sample(position,night,volume,dir){
    const x=clamp((position.x+ox)*4-.5,0,X-1.01)
    const y=clamp(position.y*4-.5,0,Y-1.01)
    const z=clamp((position.z+oz)*4-.5,0,Z-1.01)
    const flux=layers[0].image.data,axis=layers[1].image.data,mask=layers[2].image.data
    volume.setRGB(0,0,0);dir.set(0,.0001,0)
    let solar=0,weight=0
    for(let k=0;k<8;k++){
      const a=k&1,b=k>>1&1,c=k>>2&1
      const w=(a?x%1:1-x%1)*(b?y%1:1-y%1)*(c?z%1:1-z%1)
      const j=4*((x|0)+a+X*((y|0)+b+Y*((z|0)+c)))
      if(!mask[j+3])continue
      const lamp=lit20(site,mask[j+1])?flux[j+3]**2/(222*222):0
      weight+=w
      volume.r+=w*(flux[j]**2/(168*168)*(night?.18:1)+lamp*1.77)
      volume.g+=w*(flux[j+1]**2/(168*168)*(night?.29:1)+lamp*1.1)
      volume.b+=w*(flux[j+2]**2/(168*168)*(night?.37:1)+lamp*.53)
      dir.x+=(axis[j]-127.5)*w;dir.y+=(axis[j+1]-127.5)*w;dir.z+=(axis[j+2]-127.5)*w
      solar+=mask[j+2]*w/255
    }
    return [weight,solar+1-weight]
  }
  function apply(next,params){
    if(!enter(next))return false
    params.indoors09.value=-1
    params.roomFlux.value=layers[0];params.roomAxis.value=layers[1];params.roomMask.value=layers[2]
    params.probeSpan.value.set(X/4,Y/4,Z/4,.136)
    jobs()
    return true
  }
  return {apply,sample,diagnostics,get layers(){return layers}}
}
