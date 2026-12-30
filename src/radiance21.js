import * as T from '../vendor/three.module.js'
import {measurePlot19,solveInterior19} from './tracer19.js'
import {scans} from './props.js'
import {lit20} from './wicks20.js'
import {X21,Z21,OX21,OZ21,S21,pack21,addresses21} from './packing21.js'
const {min,max,floor}=Math
const V=T.Vector3,clamp=T.MathUtils.clamp
const rays=216,passes=4
// A single lookup maps a street address to a padded, unrotated house.
// The other sampler holds the three registered pages of the lighting field.
export const samplePages21=`
  if(indoors09< -1.5){
    giWeight=0.;
    if(giTex.x>=0.&&giTex.x<1.&&giTex.z>=0.&&giTex.z<1.){
      vec4 page21=floor(texture(roomAxis,vec3(giTex.x,.5,giTex.z))*255.+.5);
      float y21=giTex.y*probeSpan.y*6.;
      if(page21.w>0.&&y21>-.5&&y21<page21.w+.5){
        vec2 f21=fract(giTex.xz*vec2(420.,372.));
        vec3 tex21=(page21.xyz+vec3(f21.x,y21,f21.y))/atlasShape21;
        giVis=texture(roomFlux,tex21+vec3(0.,0.,2./3.));
        giWeight=smoothstep(.052,.83,giVis.a);
        if(giWeight>.0001){
          giFlux=texture(roomFlux,tex21);
          giAxis=texture(roomFlux,tex21+vec3(0.,0.,1./3.));
        }
      }
    }
  }else `
export function fieldVolume21(renderer){
  const assets=Object.keys(scans).filter(k=>/^districtLight\d+$/.test(k)&&Number(k.slice(13))>=21)
    .sort((a,b)=>Number(b.slice(13))-Number(a.slice(13)))
  const books=assets.map(k=>scans[k])
  if(!books.length)throw Error('未装入战役室内照明数据')
  let source
  const diagnostics={rays,spacing:1/S21,passes,probes:0,updated:0,failed:0,queued:0,lastCost:0,bytes:0}
  let site=null,stamp=0,epoch=-1,chart,page=null,address,texture,index,raw,pitch=0,worker=null,job=null
  const slots=new Map(),pending=new Set(),received=[],pos=new V(),region=new T.Box3()
  const make=(buf,x,y,z,filter=T.LinearFilter)=>{
    const tex=new T.Data3DTexture(buf,x,y,z)
    tex.minFilter=tex.magFilter=filter;tex.unpackAlignment=1;tex.needsUpdate=true
    return tex
  }
  function write(i,bytes,j,upload){
    const row=chart[i],[x0,y0,z0]=page.offset[i],[,,,,nx,ny,nz]=row
    const width=page.w,height=page.h
    if(j+12*nx*ny*nz>bytes.length)throw Error('光照数据提前结束 '+site.place+'/'+i)
    for(let z=0;z<nz;z++)for(let y=0;y<ny;y++){
      let k=4*(x0+width*(y+y0+height*(z+z0)))
      for(let x=0;x<nx;x++,j+=12,k+=4){
        raw[k]=bytes[j];raw[k+1]=bytes[j+1];raw[k+2]=bytes[j+2];raw[k+3]=bytes[j+3]
        raw[k+pitch]=bytes[j+4];raw[k+pitch+1]=bytes[j+5];raw[k+pitch+2]=bytes[j+6];raw[k+pitch+3]=bytes[j+7]
        raw[k+pitch*2]=bytes[j+8];raw[k+pitch*2+1]=bytes[j+9];raw[k+pitch*2+2]=bytes[j+10];raw[k+pitch*2+3]=255
      }
    }
    if(!upload)return
    if(!renderer?.copyTextureToTexture){texture.needsUpdate=true;return}
    for(let k=0;k<3;k++){
      pos.set(x0,y0,z0+k*page.d);region.min.copy(pos)
      region.max.set(nx,ny,nz).add(pos)
      renderer.copyTextureToTexture(texture,texture,region,pos)
    }
  }
  function enter(next,params){
    if(!next)return false
    if(site===next&&epoch===next.epoch19)return true
    const change=site!==next
    site=next;epoch=site.epoch19;stamp++
    pending.clear();received.length=0
    const book=books.find(b=>b.metadata[site.place])
    if(!book)throw Error('缺少街区光照 '+site.place)
    diagnostics.book=assets[books.indexOf(book)]
    diagnostics.place=site.place
    source=new Uint8Array(book.raw,book.start)
    chart=book.metadata[site.place]
    if(!chart||chart.length!==site.plots.length)throw Error('街道与光照表数量不匹配 '+site.place)
    if(change){
      if(!slots.has(site.place))slots.set(site.place,pack21(chart))
      page=slots.get(site.place)
      const size=4*page.cells
      const same=texture&&texture.image.width===page.w&&texture.image.height===page.h&&texture.image.depth===3*page.d
      if(same){
        raw.fill(0)
      }else{
        texture?.dispose()
        pitch=size;raw=new Uint8Array(3*size)
        texture=make(raw,page.w,page.h,3*page.d)
      }
      const data=addresses21(chart,page)
      if(!index){
        address=data;index=make(address,X21,1,Z21,T.NearestFilter)
      }else{
        address.set(data);index.needsUpdate=true
      }
      diagnostics.bytes=raw.length+address.length
    }
    diagnostics.probes=0
    for(const p of site.plots){
      const row=chart[p.index]
      if(row[0]!==p.hash)throw Error('光照格与建筑布局不匹配 '+site.place+'/'+p.index)
      diagnostics.probes+=row[4]*row[5]*row[6]
      if(change||p.updated21||p.lightData19)write(p.index,p.lightData19||source,p.lightData19?0:row[7],false)
      p.updated21=!!p.lightData19
      if(p.needsLight19)pending.add(p)
    }
    texture.needsUpdate=true
    if(renderer?.domElement?.dataset)renderer.domElement.dataset.irradiance=JSON.stringify({
      source:diagnostics.book,place:site.place,plots:site.plots.length,points:diagnostics.probes,rays,passes
    })
    site.relight19=p=>{
      p.needsLight19=true;p.lightVersion19=(p.lightVersion19||0)+1
      if(site?.plots[p.index]===p)pending.add(p)
    }
    return true
  }
  function launch(){
    try{
      const code='const solve=('+solveInterior19.toString()+');onmessage=e=>{const a=performance.now();const bytes=solve(e.data);postMessage([bytes,performance.now()-a],[bytes.buffer])}'
      const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
      worker=new Worker(url,{name:'室内光照 · 环境与反射'})
      URL.revokeObjectURL(url)
      worker.onmessage=e=>{
        if(job)received.push({...job,data:e.data[0],ms:e.data[1]})
        job=null
      }
      worker.onerror=()=>{
        if(job&&job.stamp===stamp)pending.add(job.p)
        job=null;diagnostics.failed++
        worker?.terminate();worker=null
      }
    }catch{worker=null;diagnostics.failed++}
  }
  function background(){
    if(received.length){
      const item=received.shift(),p=item.p
      if(stamp===item.stamp&&item.version===p.lightVersion19&&site.plots[p.index]===p){
        p.lightData19=item.data;p.needsLight19=false;p.updated21=true
        write(p.index,item.data,0,true)
        diagnostics.lastCost=item.ms;diagnostics.updated++
      }
    }
    diagnostics.queued=received.length+pending.size+Number(!!job)
    if(job||!pending.size||diagnostics.failed>=3)return
    if(!worker)launch()
    if(!worker)return
    const p=pending.values().next().value
    pending.delete(p)
    if(site.plots[p.index]!==p)return
    job={p,stamp,version:p.lightVersion19}
    worker.postMessage(measurePlot19(p,site.lamps,rays,S21,passes))
  }
  function sample(position,night,volume,dir){
    volume.setRGB(0,0,0);dir.set(0,.0001,0)
    let solar=0,weight=0
    const u=(position.x+OX21)*S21,v=(position.z+OZ21)*S21,h=position.y*S21
    if(u<0||v<0||u>=X21||v>=Z21)return [0,1]
    const b=4*(floor(u)+X21*floor(v))
    if(!address[b+3]||h<-.5||h>=address[b+3]+.5)return [0,1]
    const x=address[b]+u%1-.5,y=address[b+1]+h-.5,z=address[b+2]+v%1-.5
    const x0=floor(x),y0=floor(y),z0=floor(z)
    const ax=x-x0,ay=y-y0,az=z-z0
    for(let k=0;k<8;k++){
      const a=k&1,b=k>>1&1,c=k>>2&1
      const w=(a?ax:1-ax)*(b?ay:1-ay)*(c?az:1-az)
      if(!w||x0+a<0||x0+a>=page.w||z0+c<0||z0+c>=page.d)continue
      const j=4*((x0+a)+page.w*(y0+b+page.h*(z0+c)))
      if(!raw[2*pitch+j+3])continue
      const lamp=lit20(site,raw[2*pitch+j+1])?raw[j+3]**2/(222*222):0
      weight+=w
      volume.r+=w*(raw[j]**2/(168*168)*(night?.18:1)+lamp*1.77)
      volume.g+=w*(raw[j+1]**2/(168*168)*(night?.29:1)+lamp*1.1)
      volume.b+=w*(raw[j+2]**2/(168*168)*(night?.37:1)+lamp*.53)
      dir.x+=(raw[pitch+j]-127.5)*w
      dir.y+=(raw[pitch+j+1]-127.5)*w
      dir.z+=(raw[pitch+j+2]-127.5)*w
      solar+=raw[2*pitch+j+2]*w/255
    }
    return [weight,solar+1-weight]
  }
  function apply(next,params){
    if(!enter(next,params))return false
    params.indoors09.value=-2
    params.roomFlux.value=texture;params.roomMask.value=index;params.roomAxis.value=index
    params.atlasShape21.value.set(page.w,page.h,page.d*3)
    params.probeSpan.value.set(X21/S21,page.h/S21,Z21/S21,.091)
    background()
    return true
  }
  return {diagnostics,apply,sample,get layers(){return [texture,index,index]},get atlas21(){return page}}
}
