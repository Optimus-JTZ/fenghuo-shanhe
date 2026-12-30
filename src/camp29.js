import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {pitch28} from './roof28.js'
import {id29} from './railcar29.js'
const {sin,cos,min,max,ceil,abs,hypot,atan,PI}=Math,H=PI/2
const timber=0x765432,binding=0x564a39,cord=0xac8d60
const clothFlaps=new WeakMap()
function gust(site){
 if(clothFlaps.has(site))return clothFlaps.get(site)
 const base=fieldCloth29(),m=base.clone(),old=base.onBeforeCompile
 m.customProgramCacheKey=()=> 'field-gust-29'
 m.onBeforeCompile=(s,renderer)=>{
   old(s,renderer)
   s.uniforms.breeze29=site.breeze27
   s.vertexShader='uniform float breeze29;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     float h29=smoothstep(.0,.96,1.-uv.y);
     float a29=18.7*uv.x+.193*sin(breeze29*1.676+uv.y);
     transformed.z+=h29*(.087*cos(a29)+.026*cos(2.311*a29+uv.y)+.043*sin(breeze29*2.019+4.91*uv.x));
     transformed.y+=.014*h29*sin(36.54*uv.x+uv.y);
   `)
 }
 clothFlaps.set(site,m)
 return m
}
let tarpaulin
const fold=new Map()
export function fieldCloth29(){
 if(tarpaulin)return tarpaulin
 const m=tarpaulin=new T.MeshStandardMaterial({map:scans.jute_Diffuse,roughness:.91,side:T.DoubleSide})
 m.name='太行 · 帆布';m.customProgramCacheKey=()=> 'canvas-panels-29'
 m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 cot29;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
      cot29=position;
      #ifdef USE_INSTANCING
        cot29=(instanceMatrix*vec4(position,1.)).xyz;
      #endif
      vMapUv=uv*2.86;`)
   s.fragmentShader='varying vec3 cot29;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec3 cloth29=texture2D(map,vMapUv).rgb;
      vec3 dye29=texture2D(map,vMapUv*.24).rgb;
      float yarn29=clamp(.337+dot(cloth29,vec3(.484,1.916,.395)),.397,1.13);
      float damp29=1.-smoothstep(.047,.463+1.03*dye29.r,cot29.y);
      float grain29=clamp(.298+.636*yarn29+dot(dye29,vec3(.414,.79,.32)),.386,1.05);
      vec2 edge29=abs(fract(vMapUv/2.86)-.5);
      float hem29=smoothstep(.474,.479,max(edge29.x,edge29.y));
      float stitch29=smoothstep(.485,.489,max(edge29.x,edge29.y))*(1.-smoothstep(.49,.493,max(edge29.x,edge29.y)));
      grain29*=.97-.263*hem29+.296*stitch29;
      diffuseColor.rgb*=vec3(1.03,1.,.936)*grain29*(1.-damp29*.49);
   `).replace('#include <normal_fragment_maps>',`
      vec3 a29=dFdx(-vViewPosition),b29=dFdy(-vViewPosition);
      vec3 rx29=cross(b29,normal),ry29=cross(normal,a29);
      float den29=dot(a29,rx29),h29=.00141*yarn29;
      normal=normalize(normal-sign(den29)*(rx29*dFdx(h29)+ry29*dFdy(h29))/max(.00000012,abs(den29)));
   `)
 }
 return m
}
function drape(vertical,phase){
 const key=phase*2+Number(vertical)
 if(fold.has(key))return fold.get(key)
 const g=new T.PlaneGeometry(1,1,42,24)
 const p=g.attributes.position
 for(let j=0;j<p.count;j++){
    const u=p.getX(j),v=p.getY(j)
    const edge=cos(u*PI)*cos(v*PI),k=1.5*phase
    const stress=sin(28.17*u+k+.646*cos(7*v))+.453*cos(87*u+k+v*6.31)
    if(vertical){
      const g=.013*edge+.028*stress*edge+.023*cos(v*21+.517*u)*edge
      p.setZ(j,g)
    }else{
      const dip=.069*sin(8*u+k+v*.38)+.122*sin(3.17*v+.337)
      p.setXYZ(j,u,edge*(dip-.178+.041*stress),-v)
    }
 }
 p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
 fold.set(key,g);return g
}
export function canvasPanel29({site,p,section,shape,box}){
 const {axis,side,x,y,z,w,h,d}=section
 const width=axis?d:w,angle=axis?side*H:side>0?0:PI
 const v=(u,o)=>axis?[x+side*o,z+u]:[x+u,z+side*o]
 const version=(section.id+3*p.index)%4
 const colour=[0xe0be89,0xb39864,0xab966f,0xd3b580][(section.id+p.index)%4]
 section.cloth29=colour
 for(const s of [-1,1]){
   const [X,Z]=v(0,s*.027)
   shape(drape(true,version),fieldCloth29(),X,y,Z,width,h,s>0?.629:.431,colour,section,0,angle)
 }
 const n=ceil(width/1.627)
 for(let j=0;j<=n;j++){
   const u=width*(j/n-.5)
   const [a,b]=v(u,.094)
   shape('tube','oak',a,y,b,.026,h+.055,.026,j===0||j===n?timber:binding,section)
   if(h>1.476){
     for(let i=1;i<=6;i++){
       const [a,b]=v(u,.124)
       shape('rim','zinc',a,y-h*.5+i*h*.137,b,.033,.028,.027,0x977348,section,0,angle)
       shape('tube','linen',a,y-h*.5+i*h*.137,b,.014,.149,.014,0xb19361,section,H,.124,angle)
     }
   }
 }
 if(h>1.1){
   const [X,Z]=v(0,.071)
   box('oak',X,.085,Z,width,.136,.027,timber,section,0,angle)
   if(axis&&section.id%2===1){
     const [A,B]=v(width*.167,.087)
     shape(drape(true,version),fieldCloth29(),A,.604,B,.327,.263,.097,0x8a7453,section,0,angle,.113)
   }
 }
 if(section.wallType==='lintel'){
   if(!axis&&side===1)for(const s of [-1,1]){
     const [X,Z]=v(s*(width*.5+.311),.241)
     shape(drape(true,version),gust(site),X,1.227,Z,.649,2.081,.794,s===1?0x907a55:0x978056,section,0,angle)
   }
   const [a,b]=v(0,.079)
   shape('tube',fieldCloth29(),a,y-h*.5+.017,b,.118,width+.153,.116,colour,section,0,angle,H)
   for(const s of [-1,1]){
      const [X,Z]=v(.39*width*s,.079)
      shape('rim','wire',X,y-h*.5+.017,Z,.119,.119,.119,binding,section,0,H+angle)
   }
   if(!axis&&side>0){
     const [X,Z]=v(0,.212)
     shape('plane',id29(['救護','聯絡','看守'][p.index%3],'山　口'),X,y+.158,Z,.814,.328,1,0xfaedde,section)
     box('oak',X,y+.155,Z-.038,.861,.352,.058,binding,section)
   }
 }
}
export function flysheet29({site,p,element,box,shape}){
 const {w,d,h}=p,W=w*.5+.327,Z=d*.5+.377,r=.467,top=h+(d*.5)*r
 const slope=atan(r),length=Z*hypot(1,r),m=fieldCloth29()
 const pole=new T.Vector3(),axis=new T.Vector3(0,1,0),rot=new T.Euler(),turn=new T.Quaternion()
 function lash(owner,a,b,R,mat,tint){
    pole.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const l=pole.length()
    rot.setFromQuaternion(turn.setFromUnitVectors(axis,pole.normalize()),'YXZ')
    shape('tube',mat,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,R,l,R,tint,owner,rot.x,rot.y,rot.z)
 }
 for(let j=0;j<4;j++){
   const sx=j%2?1:-1,sz=j<2?-1:1,x=sx*W*.5,z=sz*Z*.5,y=top-r*Z*.5
   const panel=element('roof',0,x,y,z,W,.104,Z,'oak',0xb59866,{slope28:sz*r,strength:.394,invisible:true})
   panel.roofIndex=j;p.decks.push(panel);pitch28(panel,panel.box)
   const cloth=[0xbda170,0xcab792,0xa68f65][p.index%3]
   panel.cloth29=cloth
   shape(drape(false,j),m,x,y,z,W,.237,length,cloth,panel,slope*sz)
   for(const a of [0,.472,1]){
      const X=sx*W*a
      lash(panel,[X,top-.119,0],[X,top-Z*r-.123,Z*sz],.029,'oak',timber)
      lash(panel,[X,top+.038,0],[X,top-Z*r+.038,Z*sz],.015,'wire',binding)
   }
   for(const b of [0,.516,1]){
      const Y=top-Z*r*b
      const len=b===1?W+.051:W
      shape('tube',b===1?m:'oak',x,Y-(b===1?.081:.125),b*Z*sz,b===1?.083:.038,len,b===1?.076:.034,b===1?cloth:timber,panel,0,0,H)
   }
   const X=sx*(w*.5+.013),end=sz*(d*.5+.015)
   shape('tube','oak',X,top*.497,0,.057,top+.309,.051,timber,panel)
   shape('tube','oak',X,h*.476,end,.041,h+.183,.039,timber,panel)
   for(let i=0;i<13;i++){
      const u=(i+.5)*d/26,a=(d*.5-u)*r+.047
      box(m,X,h+a*.5-.024,u*sz,.071,a,d/26+.003,cloth,panel)
   }
   // The guys run outside the marked exits. Pegs end out in the mud.
   const A=[sx*W,top-r*Z-.053,sz*Z],B=[sx*(W+.687),.117,sz*(Z+.439)]
   lash(panel,A,B,.013,'oak',cord)
   lash(panel,[B[0]+sx*.037,-.017,B[2]],[B[0]-sx*.061,.274,B[2]],.037,'oak',timber)
   shape('rim','wire',A[0],A[1],A[2],.073,.078,.073,cord,panel,0,H)
 }
}
