import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
let rock
// Use the world axes for both intact leaves and replacement fracture
// rectangles. Damage cannot make the original stone joint slide or stretch.
export function masonry29(){
 if(rock)return rock
 const m=rock=new T.MeshStandardMaterial({map:scans.rock29_Diffuse,roughness:.926})
 m.name='山地 · 砌石'
 m.customProgramCacheKey=()=> 'dry-stone-29'
 m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 track29;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
     vec3 p29=position;
     vec3 n29=normal;
     #ifdef USE_INSTANCING
       p29=(instanceMatrix*vec4(p29,1.)).xyz;
       n29=normalize(mat3(instanceMatrix)*n29);
     #endif
     vec3 w29=(modelMatrix*vec4(p29,1.)).xyz;
     vec3 a29=abs(mat3(modelMatrix)*n29);
     vec2 wall29=a29.y>max(a29.x,a29.z)?w29.xz:a29.x>a29.z?w29.zy:w29.xy;
     vMapUv=wall29*vec2(.387,.393);
     track29=w29;`)
   s.fragmentShader='varying vec3 track29;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec3 slab29=texture2D(map,vMapUv).rgb;
      vec3 aged29=texture2D(map,vMapUv*vec2(.476,.145)+.227).rgb;
      float light29=dot(slab29,vec3(.296,.56,.144));
      float blend29=.5+.25*cos(3.11*vMapUv.x-1.226*vMapUv.y)+.17*sin(1.713*vMapUv.x+2.37*vMapUv.y);
      float damp29=1.-smoothstep(.23,1.584,track29.y+.252*blend29+.512*aged29.x);
      float joint29=smoothstep(.28,.584,light29);
      float oxide29=dot(aged29,vec3(.431,1.071,.231));
      diffuseColor.rgb*=slab29*(.746+.411*blend29+.319*oxide29)*mix(vec3(1.),vec3(.456,.402,.324),damp29);
   `).replace('#include <normal_fragment_maps>',`
      vec3 f29=dFdx(-vViewPosition),g29=dFdy(-vViewPosition);
      vec3 sx29=cross(g29,normal),sy29=cross(normal,f29);
      float den29=dot(f29,sx29);
      float div29=.017*(light29-.784*joint29+.113*oxide29);
      vec3 slope29=sign(den29)*(sx29*dFdx(div29)+sy29*dFdy(div29));
      normal=normalize(normal-slope29/max(abs(den29),.0000001));
      roughnessFactor=clamp(.883+.082*joint29-.128*damp29-.094*oxide29,.613,.988);
   `)
 }
 return m
}

let stone
// Individual arch stones already have a modelled joint and a weathered
// bevel. Project only mineral colour on them, without another brick pattern.
export function cutStone29(){
 if(stone)return stone
 const m=stone=new T.MeshStandardMaterial({map:scans.ledge29_Diffuse,roughness:.829})
 m.name='太行 · 斧凿石'
 m.customProgramCacheKey=()=> 'quarried29'
 m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 chisel29;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
     vec3 p29=position;
     vec3 n29=normal;
     #ifdef USE_INSTANCING
       p29=(instanceMatrix*vec4(p29,1.)).xyz;
       n29=normalize(mat3(instanceMatrix)*n29);
     #endif
     vec3 w29=(modelMatrix*vec4(p29,1.)).xyz;
     vec3 a29=abs(mat3(modelMatrix)*n29);
     vec2 xy29=a29.y>max(a29.x,a29.z)?w29.xz:a29.x>a29.z?w29.zy:w29.xy;
     vMapUv=xy29*.371;
     chisel29=w29;`)
   s.fragmentShader='varying vec3 chisel29;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec3 m29=texture2D(map,vMapUv).rgb;
      vec3 speck29=texture2D(map,vMapUv*3.67).rgb;
      float v29=dot(m29,vec3(.24,.61,.15));
      float damp29=1.-smoothstep(.02,1.21,chisel29.y+.373*m29.r);
      vec3 grit29=mix(m29,vec3(v29),.661);
      diffuseColor.rgb*=(.39+grit29*.871+.366*speck29)*(1.-.36*damp29);
   `).replace('#include <normal_fragment_maps>',`
      vec3 a29=dFdx(-vViewPosition),b29=dFdy(-vViewPosition);
      vec3 rx29=cross(b29,normal),ry29=cross(normal,a29);
      float den29=dot(a29,rx29),h29=.00379*v29+speck29.g*.00213;
      normal=normalize(normal-sign(den29)*(rx29*dFdx(h29)+ry29*dFdy(h29))/max(.00000012,abs(den29)));
   `)
 }
 return m
}
