import * as T from '../vendor/three.module.js'

const {max,min,sin,cos,hypot,exp,round}=Math
// Fallen trade signs keep their original topology and torn edge. A cut
// suspension line releases the cloth from its original vertices. Integrate
// stretch, shear and weak bending, with an independent fixed time step.
export function fallingCloth20(site,owner,mesh){
  const geo=mesh.geometry,attr=geo.attributes.position,sway=geo.attributes.sway17
  const bind=attr.array.slice(),loose=sway.array.slice(),x=attr.array,prev=x.slice()
  const v=mesh.userData.span20||[24,10],ny=v[1]+1
  const links=[]
  const c=new T.Vector3(),out=new T.Vector3()
  let age=0,carry=0,done=false,released=false
  const link=(a,b,k)=>{
    const i=a*3,j=b*3
    links.push(i,j,hypot(x[i]-x[j],x[i+1]-x[j+1],x[i+2]-x[j+2]),k)
  }
  for(let i=0;i<=v[0];i++)for(let j=0;j<ny;j++){
    const n=i*ny+j
    if(j)link(n,n-1,.87)
    if(i)link(n,n-ny,.94)
    if(i&&j){link(n,n-ny-1,.36);link(n-ny,n-1,.36)}
    if(i>1)link(n,n-ny*2,.048)
    if(j>1)link(n,n-2,.041)
  }
  function rebuild(){
    attr.needsUpdate=true;sway.needsUpdate=true
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
  }
  function launch(point,force){
    age=carry=0;done=false;released=true;sway.array.fill(0)
    mesh.frustumCulled=false
    for(let i=0;i<x.length;i+=3){
      c.fromArray(x,i).sub(point)
      const fall=force*min(1,3.1/max(1,c.length()))
      c.normalize().multiplyScalar(fall*2.3)
      c.x+=.62*sin(i*.238);c.y+=.72*fall+.343*cos(i*.032)
      c.z+=.77+.46*sin(i*.119)
      for(let a=0;a<3;a++)prev[i+a]=x[i+a]-c.getComponent(a)/90
    }
    rebuild()
  }
  function relax(){
    for(let j=0;j<links.length;j+=4){
      const a=links[j],b=links[j+1]
      const dx=x[a]-x[b],dy=x[a+1]-x[b+1],dz=x[a+2]-x[b+2]
      const d=Math.sqrt(dx*dx+dy*dy+dz*dz+1e-12)
      const k=(d-links[j+2])*.5*links[j+3]/d
      x[a]-=k*dx;x[b]+=k*dx;x[a+1]-=k*dy;x[b+1]+=k*dy;x[a+2]-=k*dz;x[b+2]+=k*dz
    }
  }
  function contact(){
    const box=site.area.grid19
    for(let i=0;i<x.length;i+=3){
      const v=box.query(x[i],x[i+2],x[i],x[i+2],true)
      let rest=.049
      for(let k=0;k<v.length;k++){
        const b=v[k]
        if(b.disabled||b.rayOnly||b.walkOnly19||b.max.y+ .009<rest||b.max.y>prev[i+1]+.09)continue
        if(x[i]>b.min.x-.003&&x[i]<b.max.x+.003&&x[i+2]>b.min.z-.003&&x[i+2]<b.max.z+.003)rest=b.max.y+.013
      }
      if(x[i+1]<rest){
        x[i+1]=prev[i+1]=rest
        prev[i]=x[i]*.748+prev[i]*.252;prev[i+2]=x[i+2]*.748+prev[i+2]*.252
      }
    }
  }
  function update(dt){
    if(!released||done||!dt)return
    carry+=min(.084,dt)
    const h=1/90
    while(carry>=h-1e-9){
      age+=h;carry-=h
      for(let i=0;i<x.length;i+=3){
        const breezy=min(1,max(0,x[i+1]*.834))
        const q=sin(4.33*age+2.61*x[i]+x[i+2])*breezy
        for(let k=0;k<3;k++){
          const curr=x[i+k]
          const acc=k===0?.61+q*2.7:k===1?-9.81+q*.38:1.762*breezy-.734*q
          x[i+k]+=(curr-prev[i+k])*.985+acc*h*h
          prev[i+k]=curr
        }
      }
      relax();relax();relax();contact()
    }
    if(age>4.7){done=true;mesh.frustumCulled=true}
    rebuild()
  }
  const xyz=a=>Array.from(a,v=>round(v*10000))
  function save(){return released?{curr:xyz(x),prev:done?null:xyz(prev),age,carry,done}:null}
  function reset(data){
    if(data?.curr?.length===x.length&&owner.broken){
      if(data.done||data.prev?.length===x.length){
        for(let i=0;i<x.length;i++){
          x[i]=data.curr[i]*.0001;prev[i]=(data.prev||data.curr)[i]*.0001
        }
        age=data.age;carry=data.carry;released=true;done=data.done
        mesh.frustumCulled=done;sway.array.fill(0);rebuild();return
      }
    }
    age=carry=0;done=released=false
    x.set(bind);prev.set(bind);sway.array.set(loose);mesh.frustumCulled=true
    if(owner.broken){
      launch(out.set(owner.X,owner.Y,owner.Z),.34)
      for(let i=1;i<x.length;i+=3)x[i]=.054+.079*(x[i]-owner.Y+2)
    }
    rebuild()
  }
  return {owner,launch,update,reset,save,get loose(){return released},get done(){return done},mesh}
}
