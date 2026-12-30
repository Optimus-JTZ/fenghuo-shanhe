import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
let material=null
const north=new Set(['yard22','coast22','railway22'])
export function plaster28(p){
  return !!p.earth28||north.has(p.place)&&(p.style==='hut'||p.style==='farm')&&p.index%5!==1
}
export function earthFinish28(){
  if(material)return material
  const m=material=new T.MeshStandardMaterial({map:scans.adobe28_Diffuse,roughness:.948})
  m.name='草泥墙 · 夯土'
  m.customProgramCacheKey=()=> 'straw-plaster28'
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 coat28;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
      vec3 point28=(instanceMatrix*vec4(position,1.)).xyz;
      vec3 axis28=abs(mat3(instanceMatrix)*normal);
      vec2 uv28=axis28.y>max(axis28.x,axis28.z)?point28.xz:(axis28.x>axis28.z?point28.zy:point28.xy);
      vMapUv=uv28*.572;
      coat28=point28;`)
    s.fragmentShader='varying vec3 coat28;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 A28=vMapUv;
      vec2 B28=vec2(-A28.x*1.067,-A28.y*.952)+vec2(.281,.073);
      float t28=.5+.254*sin(2.18*A28.x+3.12*A28.y)+.178*cos(4.767*A28.x-2.403*A28.y);
      vec3 dust28=mix(texture2D(map,A28).rgb,texture2D(map,B28).rgb,smoothstep(.189,.868,t28));
      float d28=dot(dust28,vec3(.25,.542,.208));
      float damp28=1.-smoothstep(.143,.935,coat28.y+.714*(d28-.428)+.156*sin(3.95*A28.x));
      float drip28=texture2D(map,A28*vec2(1.76,.362)).g;
      vec3 loft28=mix(vec3(1.09,1.02,.981),vec3(.439,.362,.271),damp28*.714);
      diffuseColor.rgb*=dust28*loft28*(.78+drip28*.447);
    `).replace('#include <normal_fragment_maps>',`
      vec3 dp28=dFdx(-vViewPosition),dq28=dFdy(-vViewPosition);
      vec3 Bx28=cross(dq28,normal),By28=cross(normal,dp28);
      float s28=dot(dp28,Bx28);
      float height28=.021*(d28-.14*drip28);
      vec3 detail28=sign(s28)*(Bx28*dFdx(height28)+By28*dFdy(height28));
      normal=normalize(normal-detail28/max(.00000001,abs(s28)));
      roughnessFactor=clamp(.973-.18*damp28-.103*d28,.653,.983);
    `)
  }
  return m
}
