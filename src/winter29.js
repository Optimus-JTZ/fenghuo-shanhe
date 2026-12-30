import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {pitch28} from './roof28.js'
const {PI,hypot,abs,ceil,max,min,atan,cos,sin}=Math,H=PI/2
let sheet,flake,wood
export function snow29(){
  if(flake)return flake
  const m=flake=new T.MeshStandardMaterial({map:scans.rime29_Diffuse,roughness:.91})
  m.name='霜雪 · 屋面'
  m.customProgramCacheKey=()=> 'rime-caps29'
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
      vec3 a29=(instanceMatrix*vec4(position,1.)).xyz;
      vMapUv=a29.xz*.534;`)
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      vec3 ice29=texture2D(map,vMapUv).rgb;
      vec3 gust29=texture2D(map,vMapUv*vec2(.517,.138)+vec2(.248,.378)).rgb;
      float mica29=dot(ice29*gust29,vec3(.313,.625,.162));
      diffuseColor.rgb*=ice29*(.657+gust29*.436)*vec3(.936,.974,1.023);`)
      .replace('#include <normal_fragment_maps>',`
        vec3 u29=dFdx(-vViewPosition),v29=dFdy(-vViewPosition);
        vec3 h29=cross(v29,normal),f29=cross(normal,u29);
        float t29=dot(u29,h29),z29=.0169*mica29;
        normal=normalize(normal-sign(t29)*(dFdx(z29)*h29+dFdy(z29)*f29)/max(.0000001,abs(t29)));
        roughnessFactor=clamp(.917-.184*mica29,.623,.974);`)
  }
  return m
}
export function zinc29(){
  if(sheet)return sheet
  const m=sheet=new T.MeshStandardMaterial({map:scans.patina_Diffuse,normalMap:scans.patina_nor_gl,roughness:.83,metalness:.316})
  m.name='屋盖 · 旧铁皮'
  m.normalScale.set(.35,.35)
  m.customProgramCacheKey=()=> 'roof-tin29'
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
      vec3 a29=(instanceMatrix*vec4(position,1.)).xyz;
      vNormalMapUv=vMapUv=a29.xz*.36;`)
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      vec3 patina29=texture2D(map,vMapUv).rgb;
      float runoff29=smoothstep(.078,.289,texture2D(map,vec2(3.13,.153)*vMapUv).r);
      diffuseColor.rgb*=mix(.68+patina29,1.628*patina29,runoff29*.74);`)
  }
  return m
}
// Drifting snow. The outer eave is scalloped with individually curved
// overhangs and an exposed wind-facing seam. Same origin as the sheet.
const drifts=[]
function coat(k){
  if(drifts[k])return drifts[k]
  const pts=[],uv=[],idx=[],n=13,d=18
  for(let i=0;i<=n;i++)for(let j=0;j<=d;j++){
    const u=i/n,v=j/d
    const scallop=.034+.023*cos(u*10.33+2*k)+.017*cos(u*36+k)+.026*sin(6*u-k)
    const shelter=.026+.011*cos(v*8+u*13+k)+.008*sin(u*16-v*2.8+k)
    const t=Math.max(.001,sin(PI*u))**.523
    const h=j===d||j===0||i===0||i===n?-.022:t*(shelter+.037*v)
    const w=.942+.058*sin(v*4.543+k)
    pts.push((u-.5)*w,h,(v-.5)*(.99+.017*sin(7*u))+scallop*v**5)
    uv.push(u,v)
    const a=i*(d+1)+j
    if(i<n&&j<d)idx.push(a,a+1,a+d+1,a+1,a+d+2,a+d+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  return drifts[k]=g
}
export function roofs29(ctx){
 const {p,site,U,V,eaves,snow,rad,draw,box,element,rod}=ctx
 const peak=p.h-.174,run=V+.383,slope=(peak-eaves)/V,F=hypot(1,slope)
 const n=max(2,ceil(p.w/2.738)),w=(p.w+.628)/n
 const colour=ctx.roofColor||0x655c4d,bar=0x795134
 p.clerestories??=[]
 for(const s of [-1,1]){
   const y=peak-run*.5*slope,z=run*.5*s,a=atan(slope)
   for(let i=0;i<n;i++){
     const x=(i+.5-n*.5)*w
     const roof=element('roof',x,y,z,w,.189,run,'zinc',colour,{strength:.968,slope28:s*slope,invisible:true})
     pitch28(roof,roof.box);p.decks.push(roof)
     box('oak',x,y-.052,z,w-.001,.071,run*F,p.wood,roof,a*s)
     box(zinc29(),x,y+.033,z,w,.076,run*F+.035,colour,roof,a*s)
     const steps=ceil(w/.581),dx=w/steps
     for(let j=0;j<steps;j++){
        const X=x+(j+.5-steps*.5)*dx
        box('zinc',X-dx*.5,y+.107,z,.031,.076,run*F+.048,0x91897c,roof,a*s)
        box('oak',X,y-.146,z,.099,.141,run*F+.054,bar,roof,a*s)
        if(snow&&rad()<snow){
          const f=.707+.292*rad(),C=run*((1-f)*.52+.5)
          draw(coat((j+3*i)%6),snow29(),X,peak-C*slope+.095,C*s,dx*.973,.79+.4*rad(),run*f*F,
            0xd9dee1,roof,a,s===1?0:PI)
        }
        for(let h=0;h<5;h++)box('zinc',X-dx*.5,peak-(h+.5)*run*slope/5+.113,s*run*(h+.5)/5,.051,.068,.124,0x726856,roof,a*s)
     }
     for(let h=1;h<=3;h++){
       const C=V*h/4
       box('oak',x,peak-C*slope-.24,s*C,w,.114,.167,bar,roof)
       box('steel',x,peak-C*slope+.096,s*C,w-.021,.013,.037,colour,roof,a*s)
     }
     if(s===1){
       draw('tube','zinc',x,peak+.086,0,.13,w+.013,.13,0x645546,roof,0,0,H)
       if(snow)box(snow29(),x,peak+.213,0,w+.006,.033,.191,0xdddedc,roof)
     }
     const end=peak-run*slope
     box('oak',x,end-.076,s*run,w+.012,.198,.136,ctx.trim,roof)
     box('zinc',x,end+.007,s*(run+.089),w+.016,.068,.086,0x6d6b5a,roof)
     if(snow)for(let g=0;g<9;g++){
       const u=x+(g-4)*w/9,h=.068+.247*rad()**3
       if(rad()>.76)draw('conic',snow29(),u,end-h*.5,s*(run+.129),.014,h,.018,0xbfcbd3,roof,PI)
     }
     if(i===0||i===n-1){
       const side=i===0?-1:1
       const X=side*(U-.135)
       box('oak',side*(U+.26),y-.025,z,.15,.245,run*F+.145,ctx.trim,roof,a*s)
       const close=ceil(V/.199)
       for(let j=0;j<close;j++){
         const L=V/close,at=(j+.5)*L,d=(V-j*L)*slope
         const r=element('item',X,eaves+.5*d-.026,at*s,.268,d+.051,L-.001,'oak',p.wood,{strength:.56,frame:roof})
         box('oak',X+side*.146,eaves+.5*d-.046,at*s,.056,d+.063,L-.011,rad()<.5?p.wood:bar,r)
       }
       box('oak',X+side*.211,(peak+eaves)*.5-.088,s*V*.5,.085,.173,V*F,ctx.trim,roof,a*s)
     }
   }
 }
 for(let j=0;j<=n;j++){
   const x=(j/n-.5)*(p.w-.447)
   const q=element('beam',x,eaves-.22,0,.201,.224,p.d-.151,'oak',p.wood,{axis:1,side:x<0?-1:1,strength:1.123})
   box('oak',x,(eaves+peak)*.5-.247,0,.162,peak-eaves+.064,.176,bar,q)
   for(const s of [-1,1]){
     rod(q,[x,eaves-.186,s*(V-.266)],[x,peak-.331,0],.122,'oak',bar)
     rod(q,[x,eaves-.178,0],[x,eaves+(peak-eaves)*.442-.247,s*V*.473],.086,'oak',p.wood)
     box('zinc',x,eaves-.232,s*(V-.472),.225,.276,.101,0x565345,q)
   }
 }
}
