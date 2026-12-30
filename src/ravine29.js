import * as T from '../vendor/three.module.js'
import {rng} from './materials.js'
import {scans} from './props.js'
import {arbor20} from './canopy20.js'
const {sin,cos,max,min,floor,abs,pow,hypot,exp,PI}=Math,TAU=PI*2
const smooth=a=>{a=min(1,max(0,a));return a*a*(3-2*a)}
const grain=(x,y,k)=>{
 let h=Math.imul(3218+x,192317)^Math.imul(y+8194,98763)^k
 h=Math.imul(h^h>>>16,0x7feb352d);h=Math.imul(h^h>>>15,0x846ca68b)
 return ((h^h>>>16)>>>0)/4294967296
}
function field(x,y,k){
 const i=floor(x),j=floor(y),u=smooth(x-i),v=smooth(y-j)
 return (1-u)*((1-v)*grain(i,j,k)+v*grain(i,j+1,k))+u*((1-v)*grain(i+1,j,k)+v*grain(i+1,j+1,k))
}
let stone
export function geology29(){
 if(stone)return stone
 const m=stone=new T.MeshStandardMaterial({vertexColors:true,map:scans.ledge29_Diffuse,roughness:.925,side:T.DoubleSide})
 m.name='沉积岩 · 自然断面'
 m.customProgramCacheKey=()=> 'gorge-rock29'
 m.onBeforeCompile=s=>{
  s.uniforms.scree29={value:scans.cinder27_Diffuse}
  s.uniforms.turf29={value:scans.verge27_Diffuse}
  s.vertexShader='varying vec3 loc29,bankNormal29;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec4 wp29=vec4(position,1.);
    #ifdef USE_INSTANCING
      wp29=instanceMatrix*wp29;
    #endif
    loc29=(modelMatrix*wp29).xyz;
    bankNormal29=normalize(transformedNormal*mat3(viewMatrix));`)
  s.fragmentShader='uniform sampler2D scree29,turf29; varying vec3 loc29,bankNormal29;\n'+s.fragmentShader
   .replace('#include <map_fragment>',`
    vec3 NW29=normalize(bankNormal29);
    vec3 axes29=pow(abs(NW29),vec3(5.));
    axes29/=max(.0001,axes29.x+axes29.y+axes29.z);
    vec3 w29=loc29*.214;
    w29.y+=.081*sin(w29.z*.714)+.061*sin(w29.x*1.674+w29.z);
    vec2 plane29=w29.xz+vec2(.157,.176);
    vec3 shard29=texture2D(scree29,w29.xz*.657).rgb;
    vec3 rough29=texture2D(turf29,w29.zx).rgb;
    vec3 stone29=texture2D(map,w29.zy).rgb*axes29.x+texture2D(map,w29.xz*.51).rgb*axes29.y+texture2D(map,w29.xy).rgb*axes29.z;
    vec3 crack29=texture2D(map,vec2(w29.x+w29.z,w29.y)*vec2(.261,.534)).rgb;
    float veins29=smoothstep(.271,.601,crack29.r);
    float seep29=clamp(.128+.243*sin(w29.x*1.234)+.197*sin(w29.z*1.702)+.361*veins29+.711*shard29.r,0.,1.);
    vec3 mineral29=mix(stone29*vec3(.77,.89,.95),stone29*vec3(1.25,1.14,1.17),seep29);
    float moss29=smoothstep(.36,.86,NW29.y+rough29.g*.894+.766*shard29.r-.17);
    vec3 ledge29=mix(mineral29,mix(rough29*vec3(1.46,1.83,1.19),shard29*1.248,.383),moss29*.92);
    float joint29=dot(stone29,vec3(.21,.69,.1))+.15*dot(shard29,vec3(.231,.553,.197));
    diffuseColor.rgb*=ledge29*mix(.71,1.057,veins29)*vec3(.897,.942,1.066);
   `)
   .replace('#include <normal_fragment_maps>',`
    vec3 u29=dFdx(-vViewPosition),v29=dFdy(-vViewPosition);
    vec3 h29=cross(v29,normal),k29=cross(normal,u29);
    float t29=dot(h29,u29),d29=joint29*.024;
    vec3 curl29=sign(t29)*(dFdx(d29)*h29+dFdy(d29)*k29)/max(abs(t29),.0000001);
    normal=normalize(normal-curl29/max(1.,length(curl29)*2.1));`)
 }
 return m
}
// Larger faults run for many metres along the cliff, the contour changes
// at ledges, and small fractures perturb both anticlinal and sloping faces.
// The nearest foot is beyond the playable plain, including all entry doors.
export function ravine29(k,land,seed){
 const {root,id,m,put,shaft}=k,rand=rng(seed^290710)
 const rail=id==='rail18',cut=id==='railCut18',fort=id==='railFort18',village=id==='railVillage18'
 const valley=arbor20(root,k.clock),r=()=>rand()*2-1
 const tint=new T.Color(),old=new T.Color(0x999381)
 const geoMat=geology29()
 function geometry(pos,color,uv,tri){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(tri)
    g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox()
    return g
 }
 function tree(x,y,z,h,tall){
    if(!valley)return
    const dx=.118*h*r(),dz=.121*h*r()
    const foot=[x,y-.29,z],fork=[x+dx*.23,y+h*.47,z+dz*.27],head=[x+dx,y+h,z+dz]
    const w=h*.023
    shaft(m.wood,...foot,...fork,w,0x514934)
    shaft(m.wood,...fork,...head,w*.54,0x674e37)
    const n=tall?7:5
    for(let j=0;j<n;j++){
       const az=j*2.39996+.866*h
       const h1=h*(.429+.527*j/n),f=h*(.313-.13*j/n)
       const end=[x+dx*.615+f*cos(az),y+h1+.131*h,z+dz*.615+f*sin(az)]
       shaft(m.wood,x+dx*.361,y+h1-.139*h,z+dz*.361,...end,w*.337,0x674732)
       const u=h*(.174+.128*rand())
       valley.canopy(...end,u,tall?u*1.18:u*.746,u,tall?95:47,'poplar')
    }
    valley.canopy(head[0],head[1],head[2],.216*h,.251*h,.217*h,61,'poplar')
 }
 const c=land.geometry.attributes.position,w=land.geometry.parameters.widthSegments,rows=land.geometry.parameters.heightSegments
 const at=(x,z)=>{
   const a=min(w,max(0,Math.round((x-c.getX(0))/(c.getX(w)-c.getX(0))*w)))
   const b=min(rows,max(0,Math.round((z-c.getZ(0))/(c.getZ((w+1)*rows)-c.getZ(0))*rows)))
   return c.getY(b*(w+1)+a)
 }
 for(let layer=0;layer<2;layer++){
    const shift=.933*layer,blocks=12,step=layer?64:93,maxJ=layer?25:43
    const evalProfile=i=>{
      const angle=i*TAU/(blocks*step)+shift,dx=cos(angle),dz=sin(angle)
      const q=TAU*i/(blocks*step)
      const fault=field(dx*4.7+20,dz*4.7+20,seed+layer)
      const plateau=field(dx*12.163,dz*12.163,seed*7)
      const base=min((cut?21.17:29.917)/max(.0001,abs(dx)),(dz<0?38.628:31.61)/max(.0001,abs(dz)))
      const radius=base+layer*25.36+3.283*fault+1.727*plateau
      const exitRoad=abs(dx-.139*dz)
      const notch=.073+.927*smooth((exitRoad-.055)/(cut?.198:.309))
      const top=(1.69+(cut?19.26:fort?14.559:rail?13.27:10.327)*(.388+.891*fault)+11.023*layer)*notch+
         plateau*2.397+1.917*sin(4.2*dx+2.13*dz)*plateau
      const side=sin(11*dx+17*dz+.16)+.41*cos(41*dz+29*dx)+.163*sin(98*dx+124*dz)
      const crest=1.47*sin(angle*7+seed*.051)+.189*cos(113*angle+seed)
      return {dx,dz,radius,top:Math.max(1.16,top+side+crest),plateau,fault,side,notch}
    }
    for(let k=0;k<blocks;k++){
      const points=[],color=[],uv=[],tri=[]
      for(let u=0;u<=step;u++){
        const i=k*step+u
        const {dx,dz,radius,top,plateau,fault,notch}=evalProfile(i)
        const yy=at(dx*radius,dz*radius-5.15)
        const large=field(dx*28,dz*28,seed+layer*27)
        for(let j=0;j<=maxJ;j++){
           const f=j/maxJ
           const joints=f*7.187+.071*sin(7.68*dx+8.317*dz)+.231*plateau
           const fraction=joints-floor(joints)
           const rise=2.684*min(1,1.76*f)+.879*floor(joints)+.763*smooth((fraction-.71)/.289)
           const rough=field(dx*86+43*j/120,dz*86-j/9,seed*591)
           const noise=field(dx*61-j*.046,dz*61-j*.073,seed*17)
           const rad=radius+rise+.844*noise-.261+1.644*large+.222*rough+.374*sin(9.568*f+2*plateau)+
             2.338*smooth(f*.42+plateau)+.737*smooth(f*1.611-1.021)
           const x=rad*dx,z=rad*dz-5.15
           const y=-2.47+(top+1.318+min(yy,2.7))*f+.349*noise+.144*rough+.473*f*smooth(fraction/.227)
           points.push(x,y,z);uv.push(i*.076,y*.213)
           tint.copy(old).lerp(new T.Color(0xd3cabd),.571*large+.374*f)
           const factor=(layer?.867:1.097)*(.723+.54*rough+.167*plateau+.234*fault)*(.617+.383*smooth((fraction+.131)*2.672))
           color.push(tint.r*factor,tint.g*factor,tint.b*factor)
           const ind=points.length/3-1
           if(j&&u)tri.push(ind-maxJ-2,ind-1,ind,ind-maxJ-2,ind,ind-maxJ-1)
           if(!layer&&u<step&&j===maxJ&&notch>.19&&rand()<.084)tree(x,y-.161,z,1.37+rand()*2.893,false)
           if(!layer&&u<step&&j>3&&fraction>.817&&rand()<.017)tree(x,y-.41,z,.671+1.731*rand(),false)
        }
      }
      const g=geometry(points,color,uv,tri)
      const mesh=new T.Mesh(g,geoMat);mesh.name='太行山 · 砾坡与断层';mesh.receiveShadow=true;root.add(mesh)
    }
 }
 // Windbreak at ground level is outside the line of the outermost
 // workshops. Intervals leave views into the lower reaches of each valley.
 for(let s of [-1,1]){
    for(let j=0;j<36;j++){
       const x=s*((cut?20.811:28.61)+rand()*3.143),z=-37.59+rand()*62.17
       if(cut&&z<-24)continue
       tree(x,at(x,z)-.23,z,3.46+4.277*rand(),true)
    }
    for(let j=0;j<17;j++){
       const x=s*(6.346+rand()*25.27),z=26.122+rand()*3.848
       tree(x,at(x,z)-.127,z,4.13+5.63*rand(),true)
    }
 }
 valley?.finish()
}

const groups=[]
export function rockForm29(index){
 if(groups[index])return groups[index]
 const g=new T.IcosahedronGeometry(1,9)
 const pos=g.attributes.position,colors=[]
 for(let j=0;j<pos.count;j++){
   const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j)
   const unit=1/Math.pow(x**4+y**4+z**4,.25)
   const frac=field(x*2.37+y*.481,z*2.432+4.1*index,index*977)
   const ridge=.024*sin(y*21.76+.471*index)+.067*sin(y*11.63+.744*x+.417*index)
   const amount=unit*(.81+.26*frac+ridge)
   const h=y*unit*(.92+.14*frac)
   const surface=h*.831+.169*Math.round(h*4)/4+.027*sin(z*2.334+x*3.231)+.134*index*x*.24
   pos.setXYZ(j,x*amount+.073*h,surface,z*amount-.092*x+.091*h)
   const tone=.691+.354*frac+.127*y+.114*ridge
   colors.push(tone,tone*.97,tone*.945)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();g.computeBoundingSphere()
 g.name='太行余脉 · 裂岩 '+index
 return groups[index]=g
}
