import * as T from '../vendor/three.module.js'
import {deskFinish24} from './set19.js'
// Work in the table frame. A broad solid-angle term supplies contact
// occlusion below each object. The wick ray is tested separately so
// shadow length and penumbra follow the moving hands and raised rim.
const receive=`
  varying vec3 table24;
  uniform vec4 parts24[9];
  vec3 lamp24(vec3 light){
    if(table24.y<.802)return light;
    vec3 src=vec3(-.422,1.049,-.067);
    vec3 pt=vec3(table24.x,.8245,table24.z);
    vec3 w=src-pt;
    float length2=max(1.e-5,dot(w,w));
    float floorLight=0.,warmShadow=0.;
    for(int i=0;i<9;i++){
       vec4 data=parts24[i];
       vec3 v=data.xyz-pt;
       float rad=data.w;
       if(rad<.00001)continue;
       float along=clamp(dot(v,w)/length2,0.,1.);
       float dist=length(v-along*w);
       float soft=.001+.051*along;
       float coverage24=(1.-smoothstep(rad*.67-soft,rad+soft,dist))*(1.-smoothstep(.71,1.,along));
       warmShadow=max(warmShadow,coverage24);
       float solid=rad*rad/max(.0002,dot(v,v));
       floorLight=max(floorLight,solid*min(1.,v.y*1.72/max(.009,length(v))));
    }
    float gate=1.-smoothstep(.057,.134,length(pt.xz-src.xz));
    float visibility=1.-.79*max(gate,min(1.,floorLight*.92));
    light*=visibility*(1.-.24*warmShadow)*vec3(.816,.84,.869);
    float a=(.24+.76*(1.-warmShadow))*.027/(.079+length2);
    return light+vec3(1.,.504,.183)*a*visibility;
  }
`
export function lampShadow24(mesh){
 const values=new Float32Array(36)
 const mat=mesh.material=deskFinish24()
 const old=mat.onBeforeCompile
 mat.customProgramCacheKey=()=> 'stationery-24'
 mat.onBeforeCompile=function(shader,renderer){
   old.call(this,shader,renderer)
   shader.uniforms.parts24={value:values}
   shader.vertexShader='varying vec3 table24;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntable24=position;')
   shader.fragmentShader=receive+shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=lamp24(outgoingLight);\n#include <opaque_fragment>')
 }
 const a=new T.Vector3()
 function part(i,o,x,y,z,r){
    a.set(x,y,z).applyQuaternion(o.quaternion).add(o.position).sub(mesh.position)
    a.toArray(values,4*i);values[4*i+3]=r
 }
 return (bell,weight,grip,palm)=>{
   part(0,bell,0,.034,0,.067)
   part(1,bell,0,.105,0,.044)
   part(2,bell,0,.143,0,.032)
   part(3,weight,0,0,0,.0213)
   part(4,grip,0,.004,0,.051)
   part(5,grip,-.026,0,.04,.043)
   part(6,palm,.016,.003,.014,palm.visible?.031:0)
   part(7,palm,.059,.013,.058,palm.visible?.044:0)
   part(8,palm,.092,.005,.117,palm.visible?.038:0)
 }
}
export function scratch24(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=384
 const c=canvas.getContext('2d')
 c.lineCap='round';c.lineJoin='round'
 const strokes=[[[139,48],[97,72],[42,84]],[[29,144],[72,136],[155,122]],[[102,68],[98,167],[94,312]],[[91,149],[62,218],[23,261]],[[106,173],[148,215]],[[175,123],[184,159],[188,188]],[[256,43],[248,123],[234,224],[204,281],[156,318]],[[335,112],[279,169]],[[247,159],[272,222],[301,275],[351,308]]]
 for(let a=0;a<2;a++)for(const row of strokes){
    c.strokeStyle=a?'#3b2416':'#e9c883'
    c.lineWidth=a?10:13
    c.beginPath()
    row.forEach(([x,y],j)=>c[j?'lineTo':'moveTo'](x+(a?0:4),y+(a?0:4)))
    c.stroke()
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 return new T.MeshStandardMaterial({map:tex,metalness:.38,roughness:.598,alphaTest:.25})
}
