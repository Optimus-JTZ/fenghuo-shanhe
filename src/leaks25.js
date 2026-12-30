import * as T from '../vendor/three.module.js'
// Return local, inward-facing area emitters. A slab opening transmits
// the light actually present on the floor above. Only the attic sees
// unobstructed sky. The treatment station and aircraft are never emitters.
const {min,max,abs,sqrt,PI,floor,ceil}=Math
export function openings25(n,breaches,facade){
 const sources=[]
 const append=(x,y,z,nx,ny,nz,width,height,source)=>{
   if(width<.032||height<.032)return
   sources.push([x,y,z,nx,ny,nz,width,height,source])
 }
 for(const cut of breaches){
   const {kind,floor:f,x,y,z,r}=cut
   if(kind==='wall'&&f===n){
     const h=min(4.07,y+r)-max(.05,y-r),Y=(min(4.07,y+r)+max(.05,y-r))*.5
     if(abs(x)>31.6)append(Math.sign(x)*31.612,Y,z,-Math.sign(x),0,0,r*1.65,h*.824,0)
     else if(z<=.13||z>=53.77)append(x,Y,z<1?.412:53.58,0,0,z<1?1:-1,r*1.65,h*.824,0)
   }
   if(f===n+1&&(kind==='span'||kind==='deck')){
     const w=kind==='span'?2*cut.rx:1.507*r,d=kind==='span'?2*cut.rz:1.41*r
     append(x,3.843,z,0,-1,0,w,d,n===6?0:n+1)
   }
 }
 if(n===2&&facade?.length){
    // Merge only rows with the same horizontal interval sharing an
    // actual edge. The integrated area is preserved, even after reload.
    const merged=[]
    for(const [x0,y0,x1,y1] of facade){
       const row=merged.find(a=>abs(a[0]-x0)<.009&&abs(a[2]-x1)<.009&&abs(a[3]-y0)<.014)
       if(row)row[3]=y1
       else merged.push([x0,y0,x1,y1])
    }
    for(const [a,b,c,d] of merged)append((a+c)*.5,(b+d)*.5,.45,0,0,1,c-a,d-b,0)
 }
 return sources
}
// Standalone worker kernel. No scene references and no frame timing.
// In each patch, visibility is sampled between solid voxels at half
// the authored probe spacing. Secondary light stays inside the blocker
// mask and uses two diffuse transfers. The original field is immutable.
export function scatter25(raw,dim,job){
 const {min,max,abs,floor,ceil,round,sqrt,PI}=Math
 const {n,night,open,solids}=job,info=dim[n]
 const {nx,ny,nz,scale,pitch,start}=info
 let l=nx,r=0,f=nz,b=0
 const step=1/scale
 for(const [x,y,z,i,j,k,w,h] of open){
   const rad=min(10.82,3.6+sqrt(w*h)*3.3)
   l=min(l,floor((x-rad+32)*scale));r=max(r,ceil((x+rad+32)*scale))
   f=min(f,floor((z-rad)*scale));b=max(b,ceil((z+rad)*scale))
 }
 const x0=max(0,l),z0=max(0,f),X=min(nx,r)-x0,Z=min(nz,b)-z0,Y=ny
 if(X<=0||Z<=0)return null
 const len=X*Z*Y,stride=X*Y,offset=start+(night?2*pitch:0)
 const mask=new Uint8Array(len)
 const area=new Float32Array(len),moments=new Float32Array(len*3)
 const warm=new Float32Array(len)
 const localX=(x0-nx*.5)/scale,localZ=z0/scale
 const cmax=(a,N)=>max(0,min(N,a))
 for(let i=0;i<solids.length;i+=6){
    const a=cmax(round((solids[i]-localX)*scale),X),e=cmax(round(solids[i+1]*scale),Y),c=cmax(round((solids[i+2]-localZ)*scale),Z)
    const d=cmax(round((solids[i+3]-localX)*scale),X),g=cmax(round(solids[i+4]*scale),Y),h=cmax(round((solids[i+5]-localZ)*scale),Z)
    for(let z=c;z<h;z++)for(let y=e;y<g;y++)mask.fill(1,z*stride+y*X+a,z*stride+y*X+d)
 }
 const points=[[-.253,-.266],[.265,-.227],[-.211,.273],[.26,.234]]
 let rays=0,visible=0
 for(const [x,y,z,nx0,ny0,nz0,w,h,source] of open){
   let intensity=night?.214:1.627
   const u=(x-localX)*scale,v=y*scale,t=(z-localZ)*scale
   const size=w*h,rad=min(10.82,3.6+sqrt(size)*3.3)
   if(source){
     const up=dim[source]
     const px=cmax(floor((x+32)*up.scale),up.nx-1),pz=cmax(floor(z*up.scale),up.nz-1)
     const q=up.start+(night?2*up.pitch:0)+4*(px+up.nx*(1+pz*up.ny))
     intensity=.826*(raw[q]**2+raw[q+1]**2+raw[q+2]**2)*4/(3*255*255)
   }
   if(intensity<.00177)continue
   const taps=min(4,max(2,ceil(size*3.11)))
   const lim=rad*scale
   const loX=max(0,floor(u-lim)),hiX=min(X,ceil(u+lim))
   const loZ=max(0,floor(t-lim)),hiZ=min(Z,ceil(t+lim))
   for(let az=loZ;az<hiZ;az++)for(let ay=0;ay<Y;ay++)for(let ax=loX;ax<hiX;ax++){
      const id=az*stride+ay*X+ax
      if(mask[id])continue
      const dx=ax+.5-u,dy=ay+.5-v,dz=az+.5-t
      const facing=dx*nx0+dy*ny0+dz*nz0
      if(facing<=0)continue
      const d2=dx*dx+dy*dy+dz*dz
      if(d2>lim*lim)continue
      const d=sqrt(d2)
      const fall=min(1,max(0,(lim-d)/(lim*.219)))
      const energy=intensity*size/(size+PI*d2*step*step)*(.2+.8*facing/max(d,.01))*fall*fall*(3-2*fall)
      if(energy<.000287)continue
      let clear=0
      for(let j=0;j<taps;j++){
        rays++
        const a=points[j][0]*w*scale,c=points[j][1]*h*scale
        const x2=dx-(ny0||nz0?a:0),y2=dy-(ny0?0:c),z2=dz-(ny0?c:nx0?a:0)
        const m=max(1,ceil(max(abs(x2),abs(y2),abs(z2))*1.93))
        let ok=true
        for(let k=1;k<m;k++){
          const u2=k/m
          const sx=floor(ax+.5-x2*u2),sy=floor(ay+.5-y2*u2),sz=floor(az+.5-z2*u2)
          if(sx<0||sy<0||sz<0||sx>=X||sy>=Y||sz>=Z||mask[sx+sy*X+sz*stride]){
             ok=false;break
          }
        }
        if(ok)clear++
      }
      visible+=clear
      if(!clear)continue
      const gain=energy*clear/taps
      area[id]+=gain
      if(source)warm[id]+=gain
      const n=gain/max(.001,d)
      moments[3*id]-=dx*n;moments[3*id+1]-=dy*n;moments[3*id+2]-=dz*n
   }
 }
 const a0=new Float32Array(len)
 for(let pass=0;pass<2;pass++){
    const a=pass?a0:area
    for(let z=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++){
       const i=x+y*X+z*stride
       if(mask[i])continue
       const around=(x?a[i-1]:0)+(x+1<X?a[i+1]:0)+(y?a[i-X]:0)+(y+1<Y?a[i+X]:0)+(z?a[i-stride]:0)+(z+1<Z?a[i+stride]:0)
       if(!pass)a0[i]=around*.067
       else area[i]+=a0[i]+around*.041
    }
 }
 const flux=new Uint8Array(len*4),axes=new Uint8Array(len*4)
 const sky=night?[.327,.573,1]:[.874,.946,1.048],lamp=[1,.701,.381]
 let affected=0
 for(let z=0;z<Z;z++)for(let y=0;y<Y;y++){
    let p=offset+4*(x0+nx*(y+ny*(z+z0)))
    for(let x=0;x<X;x++,p+=4){
      const i=x+X*y+stride*z,j=i*4,E=area[i]
      const base=(raw[p]**2+raw[p+1]**2+raw[p+2]**2)*4/(3*255*255)
      const k=max(.001,base+E)
      for(let c=0;c<3;c++){
        const extra=max(0,E-warm[i])*sky[c]+warm[i]*lamp[c]
        flux[j+c]=min(255,round(sqrt(raw[p+c]**2+.25*255**2*extra)))
        axes[j+c]=E<.0001?raw[p+pitch+c]:cmax(round(127.5+((raw[p+pitch+c]-127.5)*base+98*moments[3*i+c])/k),255)
      }
      if(flux[j+1]>raw[p+1])affected++
      flux[j+3]=raw[p+3];axes[j+3]=raw[p+pitch+3]
    }
 }
 return {flux,axes,box:[x0,0,z0,X,Y,Z],affected,rays,visible}
}

// Keep a second copy only of maps that have actually been changed.
// Never relight a relit field: the source array is always the shipped
// solution. A late answer for an old checkpoint cannot overwrite a new one.
export function lightLeak25(world,renderer,fields,raw){
 const dim={}
 for(const key in fields){const {nx,ny,nz,scale,start,pitch}=fields[key];dim[key]={nx,ny,nz,scale,start,pitch}}
 const summary=world.userData.leaks25={active:0,pending:0,rays:0,visible:0,affected:0,updated:0,discarded:0,cost:0,errors:0}
 let worker=null,version=-1,place=0,day=0,token=0,busy=false,todo=null,result=null
 let prior=null,facade=null,active=null
 const start=new T.Vector3(),bounds=new T.Box3()
 function spawn(){
   if(typeof Worker==='undefined')return
   const code='const compute=('+scatter25.toString()+');let raw,dim;onmessage=({data})=>{if(data.init){raw=data.raw;dim=data.dim;return}const t=performance.now(),r=compute(raw,dim,data);postMessage({tag:data.tag,out:r,cost:performance.now()-t},r?[r.flux.buffer,r.axes.buffer]:[])}'
   const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
   try{
     worker=new Worker(url,{name:'仓库 · 孔洞采光'})
     worker.onmessage=({data})=>{result=data;busy=false}
     worker.onerror=()=>{worker?.terminate();worker=null;summary.errors++;busy=false;version=-1}
     const initial=raw.slice()
     worker.postMessage({init:true,raw:initial,dim},[initial.buffer])
   }catch{worker=null;summary.errors++}
   finally{URL.revokeObjectURL(url)}
 }
 function write(batch,patch){
   const field=fields[batch.n],{nx,ny,maps,pitch}=field
   const [x0,y0,z0,w,h,d]=batch.box
   for(let a=0;a<2;a++){
     const layer=(batch.night?2:0)+a,texture=maps[layer]
     const offset=field.start+pitch*layer
     if(texture.image.data.buffer===raw.buffer)texture.image.data=raw.slice(offset,offset+pitch)
     const view=texture.image.data
     const src=patch?(a?patch.axes:patch.flux):raw
     for(let z=0;z<d;z++){
       for(let y=0;y<h;y++){
         const at=4*(x0+nx*(y+y0+(z0+z)*ny)),from=patch?4*w*(y+h*z):offset+at
         view.set(src.subarray(from,from+4*w),at)
       }
     }
     start.set(x0,y0,z0)
     bounds.min.copy(start);bounds.max.set(w,h,d).add(start)
     if(renderer?.copyTextureToTexture&&renderer.properties.get(texture).__webglTexture){
        renderer.copyTextureToTexture(texture,texture,bounds,start)
     }else texture.needsUpdate=true
   }
 }
 function restore(){
    if(!active)return
    write(active,null);active=null;summary.active=0
 }
 function refresh(n,night){
    const site=world.userData,frame=site.structure15
    const owner=fields[n]&&frame&&!site.frontier17&&!(typeof __QA__!=='undefined'&&__QA__&&summary.baseline)
    const openings=owner&&n===2?site.interiorDamage?.structure?.facade?.():null
    const rev=owner?frame.revision25:-1
    if(n!==place||day!==night||rev!==version||openings!==facade){
       const changedFloor=n!==place||day!==night
       version=rev;place=n;facade=openings;day=night
       const list=owner?openings25(n,frame.breaches25,openings):[]
       const signature=list.length?JSON.stringify(list):''
       if(changedFloor||signature!==prior){
          token++;prior=signature;todo=null
          if(!list.length||changedFloor)restore()
          if(list.length){
             const solids=[]
             for(const b of site.traceGeometry.boxes){
                if(b.disabled||b.rayOnly||b.walkOnly19||b.hazard16||b.isEmpty())continue
                const {min:l,max:h}=b
                if(h.y<.29||l.y>3.92||h.x< -32||l.x>32||h.z<.52||l.z>53.54||
                   h.x-l.x>20&&h.z-l.z>20||h.y-l.y<.089)continue
                if(b.surfaceTrace&&(h.z-l.z>8||h.x-l.x>8))continue
                solids.push(l.x,l.y,l.z,h.x,h.y,h.z)
             }
             todo={tag:token,n,night,solids:new Float32Array(solids),open:list}
          }
       }
    }
    if(result){
       const {out,cost,tag}=result;result=null
       if(token===tag&&out){
          if(active&&(active.box.length!==out.box.length||!active.box.every((v,i)=>v===out.box[i])))restore()
          active={n:place,night:day,box:out.box}
          write(active,out)
          summary.updated++;summary.cost=cost
          summary.active=1;summary.affected=out.affected;summary.rays=out.rays;summary.visible=out.visible
       }else summary.discarded++
    }
    if(todo&&!busy&&summary.errors<2){
       if(!worker)spawn()
       if(worker){worker.postMessage(todo,[todo.solids.buffer]);todo=null;busy=true}
    }
    summary.pending=+(!!todo)+(+busy)
 }
 function invalidate(){prior=null;version=-1;result=null;todo=null;token++;restore()}
 return {refresh,invalidate}
}
