import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
const {sin,cos,abs,PI,hypot,ceil}=Math,H=PI*.5
const skins=new WeakMap()
// Frayed layered thatch is separate from the backing boards and reed
// under-mat. Frost settles on the exposed faces as the chapter advances.
export function straw29(site){
 if(skins.has(site))return skins.get(site)
 const m=new T.MeshStandardMaterial({map:scans.reed29_Diffuse,roughness:.972})
 site.frost29??={value:.129}
 m.name='蘆苫 · 束草与薄霜'
 m.customProgramCacheKey=()=> 'huai-thatch29'
 m.onBeforeCompile=s=>{
   s.uniforms.rime29={value:scans.rime29_Diffuse};s.uniforms.cold29=site.frost29
   s.vertexShader='varying vec3 tip29,n29;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
     vec3 p29=position;
     n29=normal;
     #ifdef USE_INSTANCING
       p29=(instanceMatrix*vec4(p29,1.)).xyz;
       n29=normalize(mat3(instanceMatrix)*normal);
     #endif
     tip29=(modelMatrix*vec4(p29,1.)).xyz;
     vec3 axis29=abs(n29);
     vec2 side29=axis29.x>axis29.z?tip29.zy:tip29.xy;
     vMapUv=vec2(axis29.y>.57?tip29.x:side29.x,axis29.y>.57?-abs(tip29.z)*1.06:side29.y)*vec2(.571,.537);
   `)
   s.fragmentShader='varying vec3 tip29,n29;uniform sampler2D rime29;uniform float cold29;\n'+s.fragmentShader
    .replace('#include <map_fragment>',`
       vec3 mat29=texture2D(map,vMapUv).rgb;
       vec3 ash29=texture2D(rime29,tip29.xz*.429).rgb;
       vec3 stain29=texture2D(map,vMapUv*.119+.831).rgb;
       float straw29=dot(mat29,vec3(.236,.658,.106));
       float frost29=smoothstep(.462,.936,cold29*.973+stain29.b*.49+ash29.r*.187-.263)*(smoothstep(.127,.739,n29.y));
       diffuseColor.rgb*=mix(mat29*vec3(.873,.843,.791)*(.61+.8*stain29.r),ash29*.916,frost29);
    `).replace('#include <normal_fragment_maps>',`
       vec3 a29=dFdx(-vViewPosition),b29=dFdy(-vViewPosition);
       vec3 rx29=cross(b29,normal),ry29=cross(normal,a29);
       float den29=dot(a29,rx29),h29=mix(.0123*straw29,.018*ash29.g,frost29);
       normal=normalize(normal-sign(den29)*(rx29*dFdx(h29)+ry29*dFdy(h29))/max(.00000011,abs(den29)));
    `)
 }
 skins.set(site,m)
 return m
}
export function reedCourse29(ctx,board,x,y,z,angle,w,length,F){
 const {site,box,draw,rod,rad}=ctx
 const coat=straw29(site),s=Math.sign(angle)
 const rise=2*y-2*(y-length*.5*Math.tan(abs(angle))),span=length*F
 box(coat,x,y+.095,z,w+.017,.194,span+.058,0xffedcb,board,angle)
 const n=ceil(w/.171)
 for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    const tint=new T.Color(i%3?0xe1c496:0xe3cdb4).multiplyScalar(.897+.314*rad())
    draw('tube',coat,u,y+.17,z,.119,span+.076+rad()*.161,.103,tint,board,H+angle)
    if(!(i%3)){
      box('oak',u,y-.145,z,.081,.099,span+.116,i%2?0x6e4a2f:0x473726,board,angle)
      rod(board,[u,y+rise*.5+.254,0],[u,y-rise*.5+.294,s*length],.017,'oak',0x8a6d46,true)
    }
    for(let j=0;j<4;j++){
       const h=y-rise*.5+rad()*.173
       const X=u+(j-1.5)*.038
       const L=.249+rad()*.228
       box('oak',X,h,s*(length+.031),.012,.012,L,[0xb48c46,0xc9a442,0x9e7839][j%3],board,angle*(1.36+rad()*.447),.066*sin(i+j))
    }
 }
 for(let i=0;i<4;i++){
   const f=(i+.412)*.25
   draw('tube','oak',x,y+rise*(.5-f)+.273,s*length*f,.026,w,.026,0x755e3f,board,0,0,H)
 }
}
