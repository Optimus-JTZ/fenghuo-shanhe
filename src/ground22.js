import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {rainFoot23,ripples23,shield23} from './shelter23.js'
import {ebb33} from './tide33.js'
import {shoreLight28} from './breakwater28.js'
import {sites22} from './geography22.js'
const {sin,cos,sqrt,abs,min,max,floor,PI}=Math,V=T.Vector3
const noise=(x,y,s)=>((Math.imul((x^s),12009311)^Math.imul((y+s),54183779))>>>0)/4294967296
function value(x,y,s=177){
 const i=floor(x),j=floor(y),a=x-i,b=y-j
 const u=a*a*(3-2*a),v=b*b*(3-2*b)
 return (1-v)*((1-u)*noise(i,j,s)+u*noise(i+1,j,s))+v*((1-u)*noise(i,j+1,s)+u*noise(i+1,j+1,s))
}
export function terrain22(k){
 const {root,id,m,box,solid,put,r,pick,chip,updates}=k
 const [name,seed,action,label,index]=sites22[id]
 const city=action!=='liaoshen',cold=action==='pingjin',rain=action==='changsha'
 const nearWater=label==='coast'||label==='bridge'||label==='landing'
 const materials={map:scans.floor_Diffuse,roughnessMap:scans.floor_Rough,
  normalMap:scans.floor_nor_gl,normalScale:new T.Vector2(.719,.688),roughness:rain?.783:.958,vertexColors:true}
 const mat=new T.MeshStandardMaterial(materials)
 const g=new T.PlaneGeometry(148,119,332,290).rotateX(-PI*.5).translate(0,0,-9.6)
 const a=g.attributes.position,col=[],texture=g.attributes.uv,C=new T.Color()
 const tint=city?cold?0xaca696:0x9c958b:0xc59b73
 const waterY=nearWater?-1.23:-1.53
 for(let i=0;i<a.count;i++){
   const x=a.getX(i),z=a.getZ(i),edge=max(abs(x)-28,-z-34,z-18)
   const mottled=value(x*.838,z*.933,seed),haze=value(x*.175,z*.17,seed+78)
   const wear=mottled*.515+haze*.485
   const cast=nearWater?max(0,min(-z-34.53,(label==='coast'?162:59.51)+z)):0
   const roof=nearWater&&z<-34.53?0:max(0,min(edge-12.8,8.4))
   const moat=z<-32.26?0:abs(x)<1.27?.11:1
   const wave=(.58+3.35*mottled+27.1*haze)
   const h=-.042+.012*sin(x*2.157+z)+.057*wear*moat+
      roof*(.042+.014*index+.019*sin(z*.133))*wave*.071-min(2.16,.887*cast)
   a.setY(i,h);texture.setXY(i,x*.286,z*.286)
   C.setHex(tint).multiplyScalar(.735+.371*wear)
   if(cold&&wear>.47)C.lerp(new T.Color(0xf8f0d9),min(.6,(wear-.47)*2.21))
   col.push(C.r,C.g,C.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();g.computeBoundingSphere()
 const ground=new T.Mesh(g,mat);ground.receiveShadow=true
 ground.name=name+' · 地面';root.add(ground)
 mat.customProgramCacheKey=()=> 'surface22-'+Number(city)+Number(rain)+Number(cold)+Number(nearWater)
 mat.onBeforeCompile=shader=>{
   shader.uniforms.stone22={value:scans.rubble_Diffuse}
   shader.vertexShader='varying vec3 local22;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocal22=position;')
   shader.fragmentShader='varying vec3 local22;uniform sampler2D stone22;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     vec2 u22=local22.xz;
     vec3 fine22=texture2D(stone22,u22*.551).rgb;
     vec3 rough22=texture2D(stone22,u22*.0426).rgb;
     float low22=clamp((rough22.g-.174)*3.73,0.,1.);
     float cart22=abs(abs(mod(u22.x+4.+sin(u22.y*.32)*.206,8.)-4.)-1.33);
     float furrow22=1.-smoothstep(.028,.133,cart22);
     diffuseColor.rgb*=.677+.593*low22+.341*fine22;
     diffuseColor.rgb*=1.-.183*furrow22;
     ${city?`
       vec2 paving22=u22*vec2(1.134,2.41);
       paving22.x+=.5*mod(floor(paving22.y),2.);
       vec2 edge22=abs(fract(paving22)-.5);
       float seams22=smoothstep(.454,.497,max(edge22.x,edge22.y));
       float blocked22=1.-smoothstep(7.1,15.,abs(u22.x)+3.67*low22);
       float shade22=fract(sin(dot(floor(paving22),vec2(191.36,81.64)))*1613.76);
       diffuseColor.rgb*=mix(vec3(1.09,.892,.719),vec3(.745+shade22*.48)*(.998-.566*seams22),blocked22);
       ${rain?'diffuseColor.rgb*=mix(.752,1.09,low22);':''}
     `:`
       float turf22=smoothstep(.33,.86,low22+.33*fine22.b);
       diffuseColor.rgb*=mix(vec3(1.07,.819,.598),vec3(.741,.853,.493),turf22);
     `}
   `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     roughnessFactor=clamp(roughnessFactor+.107*low22${rain?'- .182*(1.-low22)':''},${rain?'.183':'.412'},.995);
   `)
   if(rain)ripples23(shader,k.clock)
 }
 if(nearWater){
   const w=new T.PlaneGeometry(label==='coast'?291:129,label==='coast'?121.6:23.19,label==='coast'?387:253,label==='coast'?128:64).rotateX(-PI*.5).translate(0,waterY,label==='coast'?-96.695:-47.47)
   const mat=new T.MeshStandardMaterial({color:label==='coast'?0x435961:0x536261,roughness:.236,metalness:.217,
     normalMap:scans.floor_nor_gl,normalScale:new T.Vector2(.376,.164)})
   mat.customProgramCacheKey=()=> 'water22'
   mat.onBeforeCompile=s=>{
     s.uniforms.dawn22=k.clock
     s.vertexShader='uniform float dawn22;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       transformed.y+=.071*sin(position.x*1.97+.482*position.z+dawn22*.77)+.028*cos(position.z*6.21-dawn22*1.14);
       vNormalMapUv=position.xz*vec2(.112,.69)+vec2(dawn22*.041,-dawn22*.017);`)
   }
   if(label==='coast')shoreLight28(k,mat)
   if(id==='coast22'||id==='hai22')ebb33(k,mat,id==='coast22')
   const plane=new T.Mesh(w,mat);plane.receiveShadow=true;plane.name='水纹与岸线';root.add(plane)
 }
 if(label!=='peace'){
   for(let i=0;i<490;i++){
     const x=r(-20,20),z=r(-31,11)
     if(abs(x)<1.1&&i%4)continue
     const s=r(.018,.088)
     put(chip,m.rubble,x,s*.47-.003,z,s*r(.897,2.39),s*r(.41,1.23),s*r(.69,1.93),
       r(-.5,.5),r(0,6),r(-.6,.4),pick([0xc5af97,0x986549,0x81513f,0xb5957b,0x7d7261]))
   }
 }
 if(!rain&&!cold)return
 const n=rain?1554:937,v=new Float32Array(n*3)
 for(let j=0;j<n*3;j+=3){v[j]=r(-23,23);v[j+1]=r(0,17);v[j+2]=r(-21,21)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(v,3))
 const fog=new T.ShaderMaterial({transparent:true,depthWrite:false,
   uniforms:{clock22:k.clock,wind22:{value:rain?1:0},night22:k.night},
   vertexShader:`uniform float clock22,wind22;varying float fall22;
    void main(){
      float rate=fract(position.x*.241+position.z*.273);
      vec3 p=position;
      // Wrap through the camera volume, independent of camera movement.
      p.xz+=floor((cameraPosition.xz-p.xz)/vec2(46.,42.)+.5)*vec2(46.,42.);
      float h=mod(p.y-clock22*(1.+rate+wind22*6.54),17.);
      p.y=h-1.1;
      p.x+=1.021*sin(.83*clock22+position.x*.649)+h*.128;
      p.z+=.424*sin(clock22*1.271+position.z);
      vec4 v=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*v;
      gl_PointSize=clamp(18./max(1.,-v.z),1.,13.)*(1.+wind22);
      fall22=smoothstep(.73,3.68,-v.z)*(1.-smoothstep(12.,24.,-v.z));
    }`,
   fragmentShader:`uniform float wind22,night22;varying float fall22;
    void main(){
     vec2 p=gl_PointCoord-.5;
     p.x=(p.x+p.y*.146)*(1.+4.2*wind22);
     float fade=1.-smoothstep(.13,.5,length(p));
     gl_FragColor=vec4(mix(vec3(.933,.975,1.),vec3(.447,.52,.59),night22),fade*fall22*(.62-.348*wind22));
    }`})
 const blocker=shield23(root)
 blocker?.bind(fog,true)
 if(rain)rainFoot23(k,blocker)
 const weather=new T.Points(geo,fog);weather.frustumCulled=false;weather.name=rain?'湘江雨夹雪':'冬日风雪'
 root.add(weather)
 weather.position.set(0,0,0)
}
