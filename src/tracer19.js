import {roofShade28} from './roof28.js'
import {bands27} from './neighborhood27.js'
import {actualShape27} from './forms27.js'
// Static transfer and the live breach worker share the same integrator.
// All parameters are serializable, the worker has no dependency on the DOM.
// The street atlas uses a 1/12 metre visibility grid and stores irradiance
// at 1/6 metre intervals. Diffuse irradiance, its principal direction and an independent
// artificial-light channel remain separate so that night and day can share data.
export function solveInterior19(input){
  const {lo,size,faces,level,step,lamps,tag,rayCount=48,passes=2,resolution=4,entry=0}=input
  const units=resolution*2
  const {min,max,abs,round,sin,cos,sqrt,ceil,floor}=Math
  const [nx,ny,nz]=size,[x0,y0,z0]=lo
  const n=nx*ny*nz,rx=nx*2,ry=ny*2,rz=nz*2,slice=rx*ry
  const cells=new Uint16Array(rx*ry*rz)
  const colour=new Float32Array((faces.length+1)*3)
  for(let i=0;i<faces.length;i++){
    const f=faces[i]
    const l=max(0,round((f[0]-x0)*units)),r=min(rx,max(l+1,round((f[3]-x0)*units)))
    const b=max(0,round((f[1]-y0)*units)),t=min(ry,max(b+1,round((f[4]-y0)*units)))
    const a=max(0,round((f[2]-z0)*units)),e=min(rz,max(a+1,round((f[5]-z0)*units)))
    if(f[3]<x0||f[4]<y0||f[5]<z0||l>=r||t<=b||a>=e)continue
    for(let z=a;z<e;z++)for(let y=b;y<t;y++){
      const j=slice*z+rx*y
      cells.fill(i+1,j+l,j+r)
    }
    colour[3*i+3]=f[6];colour[3*i+4]=f[7];colour[3*i+5]=f[8]
  }
  // Interior pavement below the first layer.
  let hit=-1,X=0,Y=0,Z=0,face=0,dist=0
  function trace(x,y,z,dx,dy,dz,last=1e3){
    let i=floor(x),j=floor(y),k=floor(z)
    const ix=dx<0?-1:1,iy=dy<0?-1:1,iz=dz<0?-1:1
    const a=1/(abs(dx)||1e-10),b=1/(abs(dy)||1e-10),c=1/(abs(dz)||1e-10)
    let u=(dx<0?x-i:1+i-x)*a,v=(dy<0?y-j:1+j-y)*b,w=(dz<0?z-k:1+k-z)*c
    hit=0;face=0;dist=0
    for(;;){
      X=i;Y=j;Z=k
      if(u<v&&u<w){dist=u;u+=a;i+=ix;face=-ix}
      else if(v<w){dist=v;v+=b;j+=iy;face=-2*iy}
      else {dist=w;w+=c;k+=iz;face=-3*iz}
      if(dist>=last)return 0
      if(j<0)return -1
      if(i<0||k<0||i>=rx||j>=ry||k>=rz)return 0
      hit=cells[i+j*rx+k*slice]
      if(hit)return hit
    }
  }
  const eaves=input.eaves||[],opposite=input.opposite||[]
  // Trace the rest of the ray beyond the facade. A neighbour across the
  // street removes direct sky but still supplies a diffuse return, whereas
  // the visibility of directional sunlight is much smaller behind a wall.
  function skylight(x,y,z,dx,dy,dz,direct=false){
    if((!eaves.length&&!opposite.length)||dy<.001)return 1
    const wx=x0+x/units,wy=y0+y/units,wz=z0+z/units
    let gain=1
    for(let k=0;k<eaves.length;k++){
      const e=eaves[k]
      const t=(e[0]-wy)/dy
      if(t<0)continue
      const u=wx+dx*t-e[1],v=wz+dz*t-e[2]
      const out=u*e[4]+v*e[3]
      if(out>=-.021&&out<=e[5]&&abs(u*e[3]-v*e[4]-e[6])<e[7])gain=min(gain,e[8])
    }
    if(!opposite.length)return gain
    const ix=1/(dx||1e-10),iz=1/(dz||1e-10),iy=1/dy
    for(let j=0;j<opposite.length;j++){
      const r=opposite[j]
      if(wy>=r[5])continue
      const a=(r[0]-wx)*ix,b=(r[2]-wx)*ix
      const c=(r[1]-wz)*iz,d=(r[3]-wz)*iz
      const end=min(max(a,b),max(c,d),(r[5]-wy)*iy)
      if(end<.001)continue
      const start=max(min(a,b),min(c,d),(r[4]-wy)*iy,0)
      if(start>=end)continue
      gain=min(gain,1.-(direct?r[7]:r[6]*max(.48,1-start*.026)))
      if(direct&&gain<.066)return gain
    }
    return gain
  }
  const count=rayCount
  const dirs=new Float32Array(count*3),out=new Uint8Array(n*12)
  const io=new Float32Array(n*4),firstMoment=new Float32Array(n*3),visibility=new Float32Array(n*4)
  const reflect=new Uint32Array(n*count)
  const cache=new Float32Array(cells.length*3)
  const sunDir=input.sun||[-27,21,-38]
  const sun=sunDir.map(x=>x/Math.hypot(...sunDir))
  for(let j=0;j<count;j++){
    const v=1-(2*j+1)/count,r=sqrt(1-v*v)
    dirs[3*j]=cos(j*2.39996323)*r;dirs[3*j+1]=v;dirs[3*j+2]=sin(j*2.39996323)*r
  }
  // Ray direction jitter is anchored to the building, independent of view
  // and wall-clock time. Rebuilds use exactly the same sample locations.
  for(let z=0,i=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++,i++){
    const h=(x*11+y*7+z*19)&31
    const A=cos(h*.49454),B=sin(h*.49454)
    let sx=2*x+1.0004,sy=2*y+1.0004,sz=2*z+1.0004
    const I=i*4,O=i*3
    const row=min(level-1,max(0,((sy/units+y0-entry)/step)|0))
    const lamp=lamps[row]
    const near=cells[(sx|0)+(sy|0)*rx+(sz|0)*slice]
    if(near){
      // Push a sample on the face of a solid back into the air. Avoid
      // resolving it against the exterior side of a thin wall.
      let d=Infinity,U,V,W
      for(const t of [1,-1,2,-2,3,-3]){
        const q=floor(sx)+(abs(t)===1?Math.sign(t):0),a=floor(sy)+(abs(t)===2?Math.sign(t):0),b=floor(sz)+(abs(t)===3?Math.sign(t):0)
        if(q<0||a<0||b<0||q>=rx||a>=ry||b>=rz||cells[q+a*rx+b*slice])continue
        const dist=(q-rx*.5)**2+(b-rz*.5)**2+.12*(a-ry*.5)**2
        if(dist<d){U=q+.5;V=a+.5;W=b+.5;d=dist}
      }
      if(Number.isFinite(d)){sx=U;sy=V;sz=W}
    }
    let vx=0,vy=0,vz=0,r=0,g=0,b=0,ao=0
    // Directional light visibility for hand, clothing and contact shading.
    const solar=trace(sx,sy,sz,...sun)===0?skylight(sx,sy,sz,...sun,true):0
    let lit=0,r2=0
    if(lamp){
      const L=(lamp[0]-x0)*units-sx,U=(lamp[1]-y0)*units-sy,V=(lamp[2]-z0)*units-sz
      r2=(L*L+U*U+V*V)/(units*units)
      for(let j=0;j<4;j++)lit+=trace(sx,sy,sz,L+(j&1?.52:-.52),U,V+(j&2?.52:-.52),.997)===0?.25:0
    }
    for(let j=0;j<count;j++){
      const u=dirs[j*3]*A+dirs[j*3+2]*B,v=dirs[j*3+1],w=dirs[j*3+2]*A-dirs[j*3]*B
      const m=trace(sx,sy,sz,u,v,w)
      let R=0,G=0,Bb=0
      if(!m){
        // The sky and ground subtend different solid angles through the
        // window. The warm ground lobe is important under a shaded awning.
        const sky=max(0,v),slope=max(0,sun[0]*u+sun[1]*v+sun[2]*w)
        const horizon=.92*slope**11
        const aperture=skylight(sx,sy,sz,u,v,w)
        R=(.61+.24*sky+horizon)*aperture;G=(.65+.48*sky+.82*horizon)*aperture;Bb=(.64+.86*sky+.48*horizon)*aperture
      }else{
        const px=X,py=Y,pz=Z,axis=abs(face),offset=dist
        const k=max(0,min(nx-1,px>>1))+nx*(max(0,min(ny-1,py>>1))+ny*max(0,min(nz-1,pz>>1)))
        const material=m<0?0:m
        reflect[i*count+j]=(material<<18)|(k+1)
        const incident=sun[axis-1]*(face<0?-1:1)
        if(incident>0){
          const ci=3*(px+rx*(py+ry*pz))+axis-1
          let q=cache[ci]
          if(!q){q=trace(px+.5,py+.5,pz+.5,...sun)===0?skylight(px+.5,py+.5,pz+.5,...sun,true):-1;cache[ci]=q}
          if(q>0){
            const l=incident*q*1.84
            R=l*colour[material*3];G=l*.83*colour[material*3+1];Bb=l*.58*colour[material*3+2]
          }
        }
        ao+=max(0,1-offset/(units*.875))
      }
      r+=R;g+=G;b+=Bb
      const weight=.259*R+.653*G+.088*Bb
      vx+=weight*u;vy+=weight*v;vz+=weight*w
    }
    io[I]=r/count;io[I+1]=g/count;io[I+2]=b/count
    io[I+3]=lamp?lit*lamp[3]/(.54+.59*r2):0
    firstMoment[O]=vx/count;firstMoment[O+1]=vy/count;firstMoment[O+2]=vz/count
    visibility[I]=lit;visibility[I+1]=tag+row;visibility[I+2]=solar;visibility[I+3]=1-ao/count
  }
  colour.set([.41,.342,.252],0)
  let incident=io
  for(let pass=0;pass<passes;pass++){
    const bounce=new Float32Array(4*n)
    for(let i=0;i<n;i++){
      let r=0,g=0,b=0,l=0
      for(let j=i*count,e=j+count;j<e;j++){
        const h=reflect[j]
        if(!h)continue
        const m=(h>>>18)*3,k=((h&262143)-1)*4
        r+=colour[m]*incident[k];g+=colour[m+1]*incident[k+1];b+=colour[m+2]*incident[k+2]
        l+=colour[m]*incident[k+3]
      }
      const w=1.05/count
      bounce[i*4]=io[i*4]+r*w;bounce[i*4+1]=io[i*4+1]+g*w;bounce[i*4+2]=io[i*4+2]+b*w
      bounce[i*4+3]=io[i*4+3]+l*w
    }
    incident=bounce
  }
  for(let i=0;i<n;i++){
    const k=4*i,o=12*i
    const scale=1/(.061+incident[k]*.211+incident[k+1]*.721+incident[k+2]*.068)
    for(let j=0;j<3;j++){
      out[o+j]=min(255,round(sqrt(max(0,incident[k+j]))*168))
      out[o+4+j]=clamp255(127.5+firstMoment[i*3+j]*scale*162)
    }
    out[o+3]=clamp255(222*sqrt(max(0,incident[k+3]-io[k+3]+.082*io[k+3])))
    out[o+7]=clamp255(255*visibility[k+3])
    out[o+8]=clamp255(255*visibility[k]);out[o+9]=visibility[k+1]
    out[o+10]=clamp255(255*visibility[k+2]);out[o+11]=255
  }
  function clamp255(v){return min(255,max(0,round(v)))}
  return out
}
export function measurePlot19(p,lamps,rayCount=48,resolution=4,passes=2){
  const a=Math.ceil((p.x-p.hx)*resolution-.5),b=Math.ceil((p.z-p.hz)*resolution-.5)
  const X=Math.ceil((p.x+p.hx)*resolution-.5),Z=Math.ceil((p.z+p.hz)*resolution-.5)
  const dims=[X-a,Math.max(1,Math.round(p.h*resolution)),Z-b]
  const faces=[]
  const albedo={loam:[.514,.394,.274],plaster:[.63,.557,.436],floor:[.327,.293,.267],brick:[.428,.277,.207],
    kiln:[.31,.303,.284],steel:[.244,.223,.185],wall:[.459,.433,.383],linen:[.44,.391,.292],oak:[.388,.237,.138],zinc:[.257,.241,.224]}
  for(const part of p.occupants28?[...p.parts,...p.occupants28]:p.parts){
    if(part.broken||part.absent28||part.decor||part.kind==='lamp'||part.kind==='pane'||part.kind==='rail'||part.kind==='item')continue
    if(p.region27&&part.kind==='furniture'&&actualShape27(faces,part))continue
    const c=albedo[part.tint27||part.material]||albedo.wall
    const pieces=part.fields19||[part.box]
    for(const q of pieces)if(!q.disabled){
      if(part.slope28)roofShade28(faces,part,q,c)
      else faces.push([q.min.x,q.min.y,q.min.z,q.max.x,q.max.y,q.max.z,...c])
    }
  }
  const points=[]
  for(const b of lamps)if(b.p===p&&!b.part.broken)points[b.level]=[b.x,b.y,b.z,b.power]
  const eaves=(p.eaves27||[]).filter(e=>!e.owner.broken).map(e=>[e.lip,e.x,e.z,e.c,e.s,e.depth,e.shift,e.span*.5,e.cloth?.34:.163])
  return {opposite:bands27(p),eaves,lo:[a/resolution,0,b/resolution],size:dims,step:p.rise,level:p.levels,lamps:points,tag:p.index*4+1,
    faces,rayCount,resolution,passes,entry:p.arcade20?.pad||0,sun:p.arcade20?[-29,21,-44]:[-27,21,-38]}
}
