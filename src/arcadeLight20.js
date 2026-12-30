import {lit20} from './wicks20.js'
import * as T from '../vendor/three.module.js'
import {measurePlot19,solveInterior19} from './tracer19.js'
import {scans} from './props.js'
const {min,max,floor,abs}=Math
const V=T.Vector3,clamp=T.MathUtils.clamp
const slots=8,s=6,sx=56,sy=64,sz=56,X=sx*2,Y=sy*2,Z=sz*2*3
export const arcadeUniform20=`
  uniform highp sampler3D arcadeGrid20;
  uniform vec3 originShop20[8];
  uniform vec3 sizeShop20[8];
  uniform float shiftShop20;
`
// Each page has a blank texel around the room so a bilinear lookup on
// either side of a corner never samples the next house on that street.
export const arcadeLight20=`
  if(shiftShop20<.2 && giPos.z<.07 && (abs(giPos.x)>22.79||giPos.z < -34.96)){
    int i20=giPos.z< -34.96?(giPos.x<0.?0:1):giPos.x<0.?
       (giPos.z> -12.?2:giPos.z> -24.013?3:4):
       (giPos.z> -8.13?5:giPos.z> -19.?6:7);
    vec3 local20=vec3(giPos.x,giPos.y-shiftShop20,giPos.z)-originShop20[i20];
    vec3 cell20=(local20+giN*.1003)*6.;
    if(all(greaterThanEqual(cell20,vec3(-.35)))&&all(lessThan(cell20,sizeShop20[i20]+.35))){
      vec3 at20=vec3(float(i20%2),float((i20/2)%2),float(i20/4))*vec3(56.,64.,56.)+vec3(1.);
      at20=(at20+cell20)/vec3(112.,128.,336.);
      giVis=texture(arcadeGrid20,at20+vec3(0.,0.,2./3.));
      giWeight=smoothstep(.015,.818,giVis.a);
      if(giWeight>.0001){
        district19=true;
        giFlux=texture(arcadeGrid20,at20);
        giAxis=texture(arcadeGrid20,at20+vec3(0.,0.,1./3.));
      }
    }
  }
`
export function arcadeVolume20(scene,renderer){
  const site=scene.userData.arcades20
  const book=scans.arcadeLight20
  const chart=book?.metadata.arcades20
  const data=new Uint8Array(site&&chart?X*Y*Z*4:4)
  const texture=new T.Data3DTexture(data,chart?X:1,chart?Y:1,chart?Z:1)
  texture.minFilter=texture.magFilter=T.LinearFilter
  texture.unpackAlignment=1;texture.needsUpdate=true
  const starts=Array.from({length:slots},()=>new V()),sizes=Array.from({length:slots},()=>new V())
  const shift={value:1}
  const params={arcadeGrid20:{value:texture},originShop20:{value:starts},sizeShop20:{value:sizes},shiftShop20:shift}
  if(!chart||!site)return {params,update(){},sample(){return null}}
  const source=new Uint8Array(book.raw,book.start)
  const diagnostics=scene.userData.arcadeLight20={rays:144,spacing:1/s,bounces:3,probes:0,updated:0,errors:0,pending:0,ms:0}
  if(chart.length!==site.plots.length)throw Error('街区光场数量不同')
  const start=new V(),extent=new V(),bounds=new T.Box3()
  const offsets=chart.map((row,i)=>{
    if(row[0]!==site.plots[i].hash)throw Error('街道变更，请重新烘焙 '+i)
    const [,,,z,w,h,d]=row
    if(w+2>sx||h+2>sy||d+2>sz)throw Error('光场尺寸超标 '+i)
    starts[i].fromArray(row,1);sizes[i].set(w,h,d)
    diagnostics.probes+=w*h*d
    return [1+(i%2)*sx,1+((i>>1)%2)*sy,1+(i>>2)*sz]
  })
  function write(i,bytes,j,partial){
    const [a,b,c]=offsets[i],[,,,,w,h,d]=chart[i]
    if(j+w*h*d*12>bytes.length)throw Error('店内照度数据不完整')
    const stride=X*Y*sz*2*4
    for(let z=0;z<d;z++)for(let y=0;y<h;y++){
      let idx=4*(a+X*(b+y+Y*(c+z)))
      for(let x=0;x<w;x++,j+=12,idx+=4){
        for(let k=0;k<4;k++){
          data[idx+k]=bytes[j+k]
          data[idx+stride+k]=bytes[j+4+k]
          data[idx+stride*2+k]=bytes[j+8+k]
        }
      }
    }
    if(!partial)return
    if(!renderer?.copyTextureToTexture){texture.needsUpdate=true;return}
    extent.set(w,h,d)
    for(let l=0;l<3;l++){
      start.set(a,b,c+l*2*sz)
      bounds.min.copy(start);bounds.max.addVectors(start,extent)
      renderer.copyTextureToTexture(texture,texture,bounds,start)
    }
  }
  for(let j=0;j<chart.length;j++)write(j,source,chart[j][7],false)
  const pending=new Set(),results=[]
  let token=0,lastEpoch=0,worker=null,active=null
  function launch(){
    try{
      const src='const solve=('+solveInterior19.toString()+');onmessage=({data})=>{const t=performance.now();const out=solve(data);postMessage([out,performance.now()-t],[out.buffer])}'
      const uri=URL.createObjectURL(new Blob([src],{type:'text/javascript'}))
      worker=new Worker(uri,{name:'北市 · 室内漫反射'})
      URL.revokeObjectURL(uri)
      worker.onmessage=({data})=>{
        if(active)results.push({...active,bytes:data[0],ms:data[1]})
        active=null
      }
      worker.onerror=()=>{diagnostics.errors++;worker?.terminate();active=null;worker=null}
    }catch(e){diagnostics.errors++;worker=null}
  }
  site.relight19=p=>{
    pending.add(p)
    p.lightVersion19=(p.lightVersion19||0)+1
  }
  function update(enabled){
    shift.value=enabled?site.root.parent.position.y:1
    if(!enabled)return
    if(lastEpoch!==site.epoch19){
      lastEpoch=site.epoch19
      token++;pending.clear()
      for(const p of site.plots){
        if(p.lightData19||p.baked20){
          write(p.index,source,chart[p.index][7],true);p.baked20=false
        }
        if(p.needsLight19)pending.add(p)
      }
    }
    while(results.length){
      const job=results.shift(),p=job.p
      if(job.token!==token||job.version!==p.lightVersion19)continue
      write(p.index,job.bytes,0,true)
      p.baked20=true;p.needsLight19=false
      diagnostics.ms=job.ms;diagnostics.updated++
    }
    diagnostics.pending=pending.size+(active?1:0)
    if(!pending.size||active||diagnostics.errors>2)return
    if(!worker)launch()
    if(!worker)return
    const p=pending.values().next().value
    pending.delete(p)
    active={p,version:p.lightVersion19,token}
    worker.postMessage(measurePlot19(p,site.lamps,144,6,3))
  }

  function sample(at,dark,out,dir){
    if(shift.value>.1)return null
    const p=site.locate(at.x,at.z,at.y-shift.value)
    if(!p)return null
    const [ax,ay,az]=offsets[p.index],o=starts[p.index],size=sizes[p.index]
    const x=clamp((at.x-o.x)*s-.5,0,size.x-1.001)
    const y=clamp((at.y-shift.value)*s-.5,0,size.y-1.001)
    const z=clamp((at.z-o.z)*s-.5,0,size.z-1.001)
    out.setRGB(0,0,0);dir.set(0,.001,0)
    let sun=0
    const step=sz*2*X*Y*4
    for(let i=0;i<8;i++){
      const dx=i&1,dy=i>>1&1,dz=i>>2&1
      const w=(dx?x%1:1-x%1)*(dy?y%1:1-y%1)*(dz?z%1:1-z%1)
      const k=4*(ax+floor(x)+dx+X*(ay+floor(y)+dy+Y*(az+floor(z)+dz)))
      const lamp=lit20(site,data[k+2*step+1])?data[k+3]**2/(222*222):0
      out.r+=w*(data[k]**2/(168*168)*(dark?.18:1)+lamp*1.77)
      out.g+=w*(data[k+1]**2/(168*168)*(dark?.29:1)+lamp*1.1)
      out.b+=w*(data[k+2]**2/(168*168)*(dark?.37:1)+lamp*.53)
      dir.x+=(data[k+step]-127.5)*w;dir.y+=(data[k+step+1]-127.5)*w;dir.z+=(data[k+step+2]-127.5)*w
      sun+=data[k+2*step+2]*w/255
    }
    return sun
  }
  return {params,sample,update,texture,diagnostics}
}
