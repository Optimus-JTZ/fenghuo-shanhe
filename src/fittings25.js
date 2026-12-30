import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
const {cos,sin,min,max,PI,abs}=Math
let handwheel,metal
export const standpipes25=[7,15,39,47]
export const rotorScale25=[.247,.359,.359]
// Unit, indexed, YZ hand wheel with a spindle in +X. The geometry
// in the wall and in the pool of free bodies shares every vertex.
export function valve25(){
 if(handwheel)return {geometry:handwheel,material:metal}
 const pos=[],uv=[],colour=[],ind=[],matrix=new T.Matrix4(),p=new T.Vector3(),ink=new T.Color()
 const place=(geo,x,y,z,rx,ry,rz,tone)=>{
   matrix.makeRotationFromEuler(new T.Euler(rx,ry,rz,'XYZ')).setPosition(x,y,z)
   const start=pos.length/3,a=geo.attributes.position
   for(let j=0;j<a.count;j++){
      p.fromBufferAttribute(a,j).applyMatrix4(matrix)
      pos.push(p.x/rotorScale25[0],p.y/rotorScale25[1],p.z/rotorScale25[2])
      uv.push(.71*p.x+.37*p.z,p.y*1.426+.53*p.x)
      ink.setHex(tone).multiplyScalar(.914+.041*sin(p.x*103+p.z*281)+.086*cos(231*p.y+34*p.z))
      colour.push(ink.r,ink.g,ink.b)
   }
   if(geo.index)for(const n of geo.index.array)ind.push(start+n)
   else for(let j=0;j<a.count;j++)ind.push(j+start)
   geo.dispose()
 }
 const ring=(x,r,t,c)=>place(new T.TorusGeometry(r,t,12,52),x,0,0,0,PI*.5,0,c)
 const axle=(x,r,l,n,c)=>place(new T.CylinderGeometry(r,r,l,n),x,0,0,0,0,-PI*.5,c)
 ring(-.093,.158,.017,0xa34028)
 ring(-.108,.157,.0026,0xc66d4a)
 for(let i=0;i<6;i++){
   const r=PI*i/3
   place(new T.CylinderGeometry(.011,.016,.131,9),-.087,.092*cos(r),.092*sin(r),r,0,0,0x933a27)
   place(new T.SphereGeometry(.012,9,6),-.093,.149*cos(r),.149*sin(r),0,0,0,0x943924)
 }
 axle(.014,.022,.207,16,0x675542)
 axle(-.093,.037,.038,16,0x842d18)
 axle(-.114,.021,.016,6,0xb08453)
 axle(.065,.034,.092,12,0x6c4932)
 for(const x of [.018,.09,.107])axle(x,.044,.012,22,0x936544)
 const g=handwheel=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(colour,3))
 g.setIndex(ind);g.computeVertexNormals();g.computeBoundingBox()
 g.userData.valve25=true
 metal=new T.MeshStandardMaterial({roughness:.584,metalness:.589,vertexColors:true,normalMap:scans.patina_nor_gl,normalScale:new T.Vector2(.31,.31)})
 return {geometry:g,material:metal}
}
export function valveFalls25(c,z){
 if(!c||c.kind!=='wall'||c.axis!=='x'||abs(c.x)<31.84||c.floor===2||c.floor===7)return false
 for(let i=-2;i<=2;i++){
    const g=c.r*[.63,.92,1,.945,.57][i+2],h=c.y+i*c.r*.37
    const offset=sin(i*13.71+3.11*c.x+.31*c.z)*c.r*.089
    if(abs(c.z+offset-z)<=g+.032&&abs(1.44-h)<=c.r*.194+.013)return true
 }
 return false
}
export function fracture25(){
 const material=new T.MeshStandardMaterial({roughness:.948,vertexColors:true,metalness:.009,
    map:scans.rubble_Diffuse,normalMap:scans.rubble_nor_gl,normalScale:new T.Vector2(.981,.981),roughnessMap:scans.rubble_Rough})
 material.customProgramCacheKey=()=> 'coarse-aggregate25'
 material.onBeforeCompile=shader=>{
   shader.vertexShader='varying float shift25;\n'+shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
     shift25=fract(float(gl_InstanceID)*.618033989);
     #ifdef USE_MAP
       vec2 surface25=uv*.456+shift25*vec2(2.876,1.323);
       vMapUv=surface25;vNormalMapUv=surface25;
       vRoughnessMapUv=surface25;
     #endif`)
   shader.fragmentShader='varying float shift25;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     #ifdef USE_MAP
       vec3 stone25=texture2D(map,vMapUv).rgb;
       float dust25=texture2D(map,vMapUv*2.106+vec2(.348,.12)).g;
       diffuseColor.rgb*=mix(vec3(.32,.274,.223),stone25*2.6,.786)*(.77+.67*dust25);
       diffuseColor.rgb*=.93+.14*shift25;
     #endif
   `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.21,.62,.99);')
 }
 return material
}

