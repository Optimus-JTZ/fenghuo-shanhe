// Support point of a morphed mesh in the ground-normal direction. Each
// cached row stores axis bounds of a short vertex run and all of its morph
// displacements. Negative weights reverse the extrema. Only potentially
// touching runs need exact projection. This never skips an unsampled toe,
// button, bag, chin or sleeve vertex, regardless of model detail.
const runs=new WeakMap()
const B=192
function extrema(arr,out,off,start,stop){
  let l=Infinity,b=l,n=l,r=-l,t=r,f=r
  for(let k=start;k<stop;k+=3){
    const x=arr[k],y=arr[k+1],z=arr[k+2]
    if(x<l)l=x;if(x>r)r=x
    if(y<b)b=y;if(y>t)t=y
    if(z<n)n=z;if(z>f)f=z
  }
  out[off]=l;out[off+1]=r;out[off+2]=b;out[off+3]=t;out[off+4]=n;out[off+5]=f
}
export function registerSupport16(geo){
  const pos=geo.attributes.position,source=pos.array
  if(!source||source.length<4096||pos.usage!==35044||runs.has(geo))return
  const morph=geo.morphAttributes.position||[]
  const stride=6*(morph.length+1)
  const box=new Float32Array(Math.ceil(source.length/B)*stride)
  for(let i=0,j=0;i<source.length;i+=B,j+=stride){
    const stop=Math.min(source.length,i+B)
    extrema(source,box,j,i,stop)
    for(let k=0;k<morph.length;k++)extrema(morph[k].array,box,j+k*6+6,i,stop)
  }
  runs.set(geo,{box,stride,version:pos.version})
}
const dot=(v,k,x,y,z)=>v[k]*x+v[k+1]*y+v[k+2]*z
const lo=(a,i,x,y,z)=>a[i+(x<0?1:0)]*x+a[i+(y<0?3:2)]*y+a[i+(z<0?5:4)]*z
export function groundSupport16(mesh,x,y,z){
  const geo=mesh.geometry,pos=geo.attributes.position,p=pos.array
  const shapes=geo.morphAttributes.position,w=mesh.morphTargetInfluences
  const n=shapes&&w?Math.min(w.length,shapes.length):0
  const c=runs.get(geo)
  const clip=c&&c.version===pos.version
  let best=Infinity
  for(let j=0,i=0;j<p.length;j+=B){
    if(clip){
      let min=lo(c.box,i,x,y,z)
      for(let m=0;m<n;m++)if(w[m]){
        const a=w[m]
        min+=lo(c.box,i+6+6*m,x*a,y*a,z*a)
      }
      i+=c.stride
      if(min>=best)continue
    }
    const end=Math.min(j+B,p.length)
    if(n===0){
      for(let k=j;k<end;k+=3){
        const h=dot(p,k,x,y,z)
        if(h<best)best=h
      }
    }else if(n===3){
      const a=shapes[0].array,b=shapes[1].array,d=shapes[2].array
      const ax=x*w[0],ay=y*w[0],az=z*w[0]
      const bx=x*w[1],by=y*w[1],bz=z*w[1]
      const dx=x*w[2],dy=y*w[2],dz=z*w[2]
      for(let k=j;k<end;k+=3){
        const h=dot(p,k,x,y,z)+dot(a,k,ax,ay,az)+dot(b,k,bx,by,bz)+dot(d,k,dx,dy,dz)
        if(h<best)best=h
      }
    }else{
      for(let k=j;k<end;k+=3){
        let h=dot(p,k,x,y,z)
        for(let m=0;m<n;m++)if(w[m])h+=w[m]*dot(shapes[m].array,k,x,y,z)
        if(h<best)best=h
      }
    }
  }
  return Number.isFinite(best)?.0018-best:0
}
