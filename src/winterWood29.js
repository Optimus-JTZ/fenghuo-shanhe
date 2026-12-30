import * as T from '../vendor/three.module.js'
import {rng} from './materials.js'
import {scans} from './props.js'
const {min,max,PI,abs,cos,sin,hypot,sqrt,ceil}=Math
const V=T.Vector3
const stems=new Map()
let bark
function finish(){
 if(bark)return bark
 const mat=bark=new T.MeshStandardMaterial({map:scans.bark29_Diffuse,roughness:.894,vertexColors:true})
 mat.name='淮北 · 老杨树皮'
 mat.customProgramCacheKey=()=> 'poplar-29'
 mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 sap29;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       sap29=position;`)
    s.fragmentShader='varying vec3 sap29;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       vec3 bark29=texture2D(map,vMapUv).rgb;
       float shade29=dot(bark29,vec3(.303,.611,.086));
       float cold29=mix(.62,1.,smoothstep(.16,1.15,sap29.y+.462*bark29.r));
       diffuseColor.rgb*=bark29*(1.271*cold29);
    `).replace('#include <normal_fragment_maps>',`
       vec3 a29=dFdx(-vViewPosition),b29=dFdy(-vViewPosition);
       vec3 sx29=cross(b29,normal),sy29=cross(normal,a29);
       float den29=dot(a29,sx29),relief29=shade29*.0074;
       normal=normalize(normal-sign(den29)*(sx29*dFdx(relief29)+sy29*dFdy(relief29))/max(.00000011,abs(den29)));
    `)
 }
 return mat
}
// Unit height is 8.4 m. Cross-section rings follow a transported frame.
// Longitudinal grain, branch collars, torn snags and roots are continuous.
function form(id){
 if(stems.has(id))return stems.get(id)
 const r=rng(id*70417+190809),a=()=>r()*2-1,pos=[],color=[],uv=[],tri=[]
 const normal=new V(),side=new V(),cross=new V()
 const wide=id%3===0,broken=id===5||id===9
 const mark=.609+.282*r(),Y=8.4
 const base=new T.Color().setRGB(mark,mark*.921,mark*.804)
 const line=(points,radii,n,u=1)=>{
    const first=pos.length/3,count=points.length
    let trail=.663*r(),phase=PI*r(),x0=r()*.6
    for(let i=0;i<count;i++){
       const p=points[i],R=radii[i]
       if(i)trail+=p.distanceTo(points[i-1])
       normal.subVectors(points[min(i+1,count-1)],points[max(i-1,0)]).normalize()
       if(!i)side.set(1,0,0)
       if(abs(normal.dot(side))>.912)side.set(0,0,1)
       side.addScaledVector(normal,-normal.dot(side)).normalize()
       cross.crossVectors(normal,side).normalize()
       const factor=(.86+.14*i/count)*u*(i===0?.87:1)
       for(let k=0;k<=n;k++){
          const t=k*2*PI/n+phase
          const rough=R*(1+.093*cos(2*t+id)+.068*sin(5*t+trail*.337))
          const f=rough*cos(t),b=rough*sin(t)
          pos.push(p.x+side.x*f+cross.x*b,p.y+side.y*f+cross.y*b,p.z+side.z*f+cross.z*b)
          const tint=(1+.079*sin(3*t+trail))*factor
          color.push(base.r*tint,base.g*tint,base.b*tint)
          uv.push(x0+k/n*min(1.364,.091+7.6*radii[0]),trail*1.172)
          if(i&&k){
            const j=pos.length/3-1,l=j-n-1
            tri.push(l-1,l,j-1,l,j,j-1)
          }
       }
    }
    if(radii.at(-1)>.016){
       const end=first+(count-1)*(n+1)
       for(let k=1;k<n-1;k++)tri.push(end,end+k,end+k+1)
    }
 }
 const lean=.621*a(),bend=a()*.211
 const origin=t=>new V(lean*t+.122*sin(7*t)*t,t*Y,bend*t+.147*sin(11*t)*t)
 const foot=.137+r()*.069
 const top=broken?.678:.989
 const trunk=[-.034,.024,.071,.153,.266,.373,.49,.572,.663]
 if(!broken)trunk.push(.768,.837,.932,top)
 line(trunk.map(origin),trunk.map((t,i)=>i===0?foot*1.744:i===1?foot*1.334:foot*(broken?.916-.764*t:.026+1.136*(1.-t)**.704)),14)
 for(let i=0;i<7;i++){
   const az=i*2.39976+a()*.3,dx=cos(az),dz=sin(az),v=foot*(3.737+r()*2.513)
   line([origin(.054),new V(foot*.93*dx,.189,foot*.93*dz),new V(v*dx*.584,.059,v*dz*.584),new V(v*dx,-.129,v*dz)],[foot*.61,.127,.068,.021],7)
 }
 const point=(prev,A,u,h)=>new V(prev.x+u*cos(A),prev.y+h,prev.z+u*sin(A))
 const branches=broken?13:wide?16:18
 for(let j=0;j<branches;j++){
   const t=.234+(top-.266)*(j+.3*r())/branches
   const yaw=j*2.399963+id+a()*.431,k=sin(t*PI)
   const run=(.883+1.266*r())*(1.363-t)*(wide?1.421:.948),h=.46+(wide?.837:1.444)*(.731+.68*r())*k
   const clipped=broken&&j%3!==1
   const child=[origin(t)]
   const R=foot*(.326+.196*r())*(1.28-t)
   for(let i=1;i<=5;i++){
     const f=i*.2,u=run*(f+.116*sin(PI*f)),v=h*(.104*f+.896*f*f)
     child.push(point(child[0],yaw+.16*a(),u,v+.116*a()))
   }
   if(clipped)line(child.slice(0,3),[R,R*.817,R*.714],7,.891)
   else{
      line(child,[R*1.169,R*.768,R*.593,R*.351,R*.159,.0046],7)
      for(let i=0;i<6;i++){
        const A=yaw+(.418+r()*.99)*(i%2===0?1:-1),start=child[i%4+1]
        const u=.165+run*(.136+.292*r()),h1=.272+.621*r()+.229*h
        const p=point(start,A,.513*u,.289*h1),b=point(start,A+.223*a(),u*.87,h1*.694)
        const c=point(start,A+.133*a(),u,h1)
        const radius=.009+R*(.112+.09*r())
        line([start,p,b,c],[radius,.711*radius,.548*radius,.0021],4)
        for(let d of [-1,1]){
           const from=d===1?p:b
           const v=point(from,A+d*.813,u*.414,.164+r()*.174)
           const w=point(v,A+d*.72,.093+u*.211,.133+r()*.326)
           line([from,v,w],[.011,.0061,.0017],3)
        }
      }
   }
 }
 const g=new T.BufferGeometry()
 g.name='冬杨 · '+id
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(tri)
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
 stems.set(id,g)
 return g
}
export function winterWood29(k){
 const {root,field,village,shadow}=k
 const list=[]
 const site=root.userData.site19
 const tree=(x,z,h,near=true,type='dry',y=0)=>{
   // Preserve all legacy slot allocation draws, including the two tips
   // branching from every close limb. The new shapes have a separate RNG.
   for(let i=0;i<(near?79:25);i++)k.r()
   list.push({x,z,h,near,y})
 }
 function grow(){
   const seed=rng(field?781624:village?183714:701253)
   const nodes=new Map(),placed=[]
   // A forest belt is set back beyond the expanded village, leaving open
   // sight along the delivery paths. Never grow a trunk in a rear room.
   for(let s of [-1,1])for(let j=0;j<13;j++){
     list.push({x:s*(30.114+13.4*seed()),z:-36+j*4.827,h:4.73+seed()*7.248,y:0,near:false})
   }
   for(const o of list){
     let {x,z,h,y,near}=o
     if(!near){
       if(z>16&&z<29)z+=10.726
       if(z> -41&&z<27&&abs(x)<28.751){
         if(abs(x)>15.77)x=Math.sign(x)*(29.418+7.43*seed())
         else z=z< -15.053?-42.376-seed()*8.954:28.961+seed()*9.262
       }
       if(placed.some(b=>hypot(b.x-x,b.z-z)<2.736))continue
       if(abs(x)>49.142||z< -56.273)continue
       if(k.setback29?.some(([X,Z,w,d])=>abs(x-X)<w+.883&&abs(z-Z)<d+.849))continue
       if(site?.plots.some(p=>abs(p.x-x)<p.hx+1.572&&abs(p.z-z)<p.hz+1.572))continue
     }
     const id=~~(seed()*11.999),g=form(id),f=h/8.4
     const A=seed()*2*PI
     y=max(y-.18,k.groundAt(x,z)-.099)
     const item=new T.Object3D()
     const width=near?min(1.178,f):f
     item.position.set(x,y,z);item.rotation.y=A;item.scale.set(width,f,width)
     item.updateMatrix()
     if(!nodes.has(id))nodes.set(id,[])
     nodes.get(id).push(item.matrix)
     if(near)shadow(x,z,1.811+h*.131,1.811+h*.131,.016)
     placed.push({x,z,h,id,near})
   }
   for(const [id,records]of nodes){
     const m=new T.InstancedMesh(form(id),finish(),records.length)
     m.name='淮北 · 冬杨与短茬 '+id;m.castShadow=true;m.receiveShadow=true
     for(let j=0;j<records.length;j++)m.setMatrixAt(j,records[j])
     m.computeBoundingSphere();root.add(m)
   }
   if(site)site.wood29=placed
 }
 return {tree,grow}
}
