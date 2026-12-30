import * as T from '../vendor/three.module.js'
const {max,min,abs,round,floor,ceil}=Math
// Per loaded district. Twelve samples per metre in plan and a 16-bit
// height, registered to the same scene origin as the solid roof sections.
const S=12,W=72*S,H=64*S,offsetX=36,offsetZ=39
const UV=(x,z)=>((floor((x+offsetX)*S)+W*floor((z+offsetZ)*S))*2)
const sample23=`
 uniform sampler2D shelter23;
 float roof23(vec2 p){
    vec2 uv23=(p+vec2(36.,39.))/vec2(72.,64.);
    if(any(lessThan(uv23,vec2(0.)))||any(greaterThanEqual(uv23,vec2(1.))))return 0.;
    vec2 bytes23=texture2D(shelter23,uv23).rg;
    return dot(bytes23,vec2(15.9375,.062255859375));
 }
`
export function shield23(root){
 const site=root.userData.site19
 if(!site)return null
 if(site.shield23)return site.shield23
 const bytes=new Uint8Array(W*H*2)
 const map=new T.DataTexture(bytes,W,H,T.RGFormat,T.UnsignedByteType)
 map.minFilter=map.magFilter=T.NearestFilter
 map.generateMipmaps=false;map.unpackAlignment=1;map.needsUpdate=true
 const tiles=[],tests=[]
 let revision=-1,count=0,number=0,initial=false,lastDirty=0
 function apply(x0,x1,z0,z1,y){
   const l=max(0,floor((x0+offsetX)*S)),r=min(W,ceil((x1+offsetX)*S))
   const a=max(0,floor((z0+offsetZ)*S)),b=min(H,ceil((z1+offsetZ)*S))
   const h=min(65535,max(0,round(y*4096))),coarse=h>>8,fine=h&255
   for(let j=a;j<b;j++){
     const end=2*(W*j+r)
     for(let i=2*(W*j+l);i<end;i+=2){
       if((bytes[i]<<8|bytes[i+1])>h)continue
       bytes[i]=coarse;bytes[i+1]=fine
     }
   }
 }
 function sync(){
   if(!site.damage||revision===site.damage.revision)return
   revision=site.damage.revision
   if(!initial){
      for(const p of site.plots)for(const part of p.decks){
        const pad=part.kind==='roof'?.169:.011
        const {min:lo,max:hi}=part.box
        const extra=part.kind==='roof'&&p.style!=='bunker'?.135:0
        tiles.push({part,range:[lo.x-pad,hi.x+pad,lo.z-pad,hi.z+pad,hi.y+extra]})
      }
      for(const box of root.userData.moves22||[])if(['market22','rescue22','haul22','counter22','railcart22'].includes(box.movable22)){
        const {min:l,max:h}=box
        const factor=box.movable22==='rescue22'?.64:.927
        const u=(l.x+h.x)*.5,v=(l.z+h.z)*.5
        tiles.push({part:box.part19||box,range:[u+(l.x-u)*factor,u+(h.x-u)*factor,v+(l.z-v)*factor,v+(h.z-v)*factor,h.y]})
      }
      initial=true
   }
   let change=number===0
   for(let i=0;i<tiles.length;i++){
     const q=tiles[i].part
     const closed=!q.broken&&!q.disabled
     if(tests[i]!==closed)change=true
     tests[i]=closed
   }
   if(!change)return
   bytes.fill(0);count=0
   for(let i=0;i<tiles.length;i++)if(tests[i]){apply(...tiles[i].range);count++}
   map.needsUpdate=true
   number++;lastDirty=revision
 }
 function height(x,z){
    if(x< -36||x>=36||z< -39||z>=25)return 0
    const i=UV(x,z)
    return (bytes[i]*256+bytes[i+1])/4096
 }
 function bind(mat,point){
   mat.uniforms.shelter23={value:map}
   mat.vertexShader=sample23+mat.vertexShader
   if(point)mat.vertexShader=mat.vertexShader.replace('vec4 v=modelViewMatrix*vec4(p,1.);',`
      vec3 actual23=(modelMatrix*vec4(p,1.)).xyz;
      if(actual23.y<roof23(actual23.xz)+.061){
        gl_Position=vec4(2.,2.,2.,1.);
        gl_PointSize=0.;fall22=0.;
        return;
      }
      vec4 v=modelViewMatrix*vec4(p,1.);`)
   else mat.vertexShader=mat.vertexShader.replace('vec4 p=modelViewMatrix*vec4(anchor,1.);',`
      if(anchor.y<roof23(anchor.xz)+.067){
        gl_Position=vec4(2.,2.,2.,1.);alpha16=0.;return;
      }
      vec4 p=modelViewMatrix*vec4(anchor,1.);`)
 }
 const data={map,sync,height,bind,tiles,get changed(){return number},get closed(){return count}}
 site.shield23=data
 return data
}
// These ripples are world-anchored. Their local normal displacement only
// enters the wet highlights, without scrolling the road under the player.
export function ripples23(shader,clock){
 shader.uniforms.rainAge23=clock
 shader.fragmentShader=`uniform float rainAge23;
 vec3 ripple23(vec2 p){
   vec2 id23=floor(p);
   vec3 h=fract(vec3(id23.xyx)*vec3(.1017,.0937,.1147));
   h+=dot(h,h.zyx+33.23);
   h=fract((h.xxy+h.yzz)*h.zyx);
   vec2 dd=fract(p)-(.31+h.xy*.38);
   float age=fract(rainAge23*(.94+.773*h.z)+h.z*9.);
   float d=length(dd)+.0004;
   float k=d-age*.303;
   float rate=1.-smoothstep(.12,.972,age);
   float wave=(1.-smoothstep(.007,.046,abs(k)))*sin(k*82.);
   wave+=.37*(1.-smoothstep(.003,.037,abs(k+.051)))*sin((k+.051)*122.);
   return vec3(dd*(rate*wave/d),rate*(1.-smoothstep(.0,.033,abs(k))));
 }
 `+shader.fragmentShader
 shader.fragmentShader=shader.fragmentShader
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    float pool23=(1.-smoothstep(.13,.837,low22))*(1.-smoothstep(5.4,22.,length(vViewPosition)));
    if(pool23>.027){
      vec3 mark23=ripple23(u22*1.65)+.57*ripple23(u22*2.23+9.51);
      vec3 world23=vec3(-mark23.x,0.,-mark23.y);
      vec3 rainOffset23=mat3(viewMatrix)*world23;
      normal=normalize(normal+rainOffset23*(.117*pool23));
      roughnessFactor=mix(roughnessFactor,.193,pool23*.729);
      diffuseColor.rgb*=1.-.18*pool23;
      diffuseColor.rgb+=vec3(.026,.032,.038)*pool23*mark23.z;
    }`)
}
export function rainFoot23(k,shelter){
 if(!shelter)return
 const count=604
 const g=new T.PlaneGeometry(1,1),sample=new T.InstancedBufferAttribute(new Float32Array(4*count),4)
 g.setAttribute('rain23',sample)
 const m=new T.ShaderMaterial({depthWrite:false,transparent:true,side:T.DoubleSide,
   uniforms:{shelter23:{value:shelter.map},time23:k.clock,dark23:k.night},
   vertexShader:sample23+`
   attribute vec4 rain23;
   uniform float time23;
   varying float wet23;
   varying vec2 st23;
   void main(){
      float age=fract(time23*(.849+rain23.w)+rain23.z);
      vec2 patch23=rain23.xy+floor((cameraPosition.xz-rain23.xy)/28.+.5)*28.;
      st23=uv;
      float base=roof23(patch23);
      vec4 v=modelViewMatrix*vec4(patch23.x,base+.024,patch23.y,1.);
      float range=length(v.xyz);
      wet23=(1.-smoothstep(.057,.213,age))*(1.-smoothstep(5.,16.,range));
      if(wet23<.011||base>0.){
        wet23=0.;gl_Position=vec4(2.,2.,2.,1.);return;
      }
      v.x+=position.x*(.035+.491*age);
      v.y+=position.y*(.042+.218*age)+.341*age-1.19*age*age;
      gl_Position=projectionMatrix*v;
   }`,
   fragmentShader:`
    varying vec2 st23;varying float wet23;uniform float dark23;
    void main(){
      vec2 d=st23-.5;float r=length(d);
      float curve=1.-smoothstep(.021,.134,abs(d.y-.84*abs(d.x)+.138));
      float dots=.5+.5*sin(42.*d.x+17.*d.y);
      gl_FragColor=vec4(mix(vec3(.811,.876,.947),vec3(.273,.344,.46),dark23),wet23*curve*(1.-smoothstep(.25,.51,r))*(.13+.51*dots));
    }`})
 const mesh=new T.InstancedMesh(g,m,count)
 mesh.name='雨水 · 溅落';mesh.frustumCulled=false;mesh.renderOrder=3
 for(let j=0;j<count;j++)sample.setXYZW(j,28*((.7526713*j+.32)%1),28*((.5189785*j+.68)%1),(.37711*j)%1,.56+.57*cos19(j))
 k.root.add(mesh)
}
function cos19(j){return Math.cos(j*51.9329)}

