import * as T from '../vendor/three.module.js'
const {min,max,cos,sin,floor,ceil,round,abs,hypot}=Math
// A short-range field in the water plane for the pier and each vessel.
// As the tide rises the contact width changes; there is no reference to
// screen position, a reflection capture, or a reduced render scale.
export function shoreLight28(k,m){
  const points=new Uint8Array(768*384*4),K=9.6
  let field
  function paint(x,z,dx,dz,fn){
    const x0=max(0,floor((x-dx+40)*K)),x1=min(768,ceil((x+dx+40)*K))
    const y0=max(0,floor((z-dz+74)*K)),y1=min(384,ceil((z+dz+74)*K))
    for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
      const a=(i+.5)/K-40-x,b=(j+.5)/K-74-z
      const f=fn(a,b)
      const index=(j*768+i)*4
      for(let k=0;k<4;k++)points[index+k]=max(points[index+k],min(255,round(255*f[k])))
    }
  }
  const pulse=(v,w)=>max(0,1-abs(v)/w)
  function acquire(){
    if(field)return field
    for(const {x,z,angle,C,S,f,kid} of k.boats28||[]){
      const size=5.184*f
      paint(x,z,size,size,(a,b)=>{
        const u=(a*C-b*S)/f,v=(a*S+b*C)/f
        const t=max(.002,min(.998,.5+v/5.54))
        const w=.079+.785*(1-(1-min(t/.49,1))**2.22)*(1-.349*max(0,(t-.494)/.506)**2.05)
        const d=hypot(max(0,abs(u)-w*.748),max(0,abs(v)-2.734))
        const lee=pulse(hypot(a-.51*f,b-.46*f),3.27*f)
        return [max(.834*pulse(d,.991),lee*.737),pulse(d-.121,.34),pulse(d-.475,.697),kid>=0?lee:0]
      })
    }
    paint(1.38,-42.106,4.774,11.427,(a,b)=>{
      const d=hypot(max(0,abs(a)-1.818),max(0,abs(b)-7.291))
      return [pulse(d,1.685),.06*pulse(d,.294),.15*pulse(d,.596),.083*pulse(d,1.742)]
    })
    field=new T.DataTexture(points,768,384)
    field.magFilter=field.minFilter=T.LinearFilter
    field.name='泊船 · 吃水线与桩影'
    field.needsUpdate=true
    m.berth28=field
    return field
  }
  const old=m.onBeforeCompile
  m.customProgramCacheKey=()=> 'tidal-water28'
  m.onBeforeCompile=s=>{
    old(s)
    s.uniforms.contact28={value:acquire()}
    s.vertexShader='varying vec2 stop28;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n stop28=position.xz;')
    s.fragmentShader='varying vec2 stop28;uniform sampler2D contact28;uniform float dawn22;\n'+s.fragmentShader
      .replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 q28=stop28;
        vec2 waves28=texture2D(normalMap,q28*vec2(.169,.242)+vec2(.036,-.012)*dawn22).xy-.5;
        vec2 broad28=texture2D(normalMap,q28.yx*vec2(.182,.192)+vec2(.011,.024)*dawn22).xy-.5;
        vec2 mark28=vec2(.5,.15)+(q28+waves28*.272+broad28*.188)*vec2(.0125,.025)+vec2(0.,1.7);
        vec4 tide28=texture2D(contact28,mark28);
        float eddy28=.6+.224*sin(q28.x*4.62+dawn22*1.39+waves28.y*7.36)+.224*cos(q28.y*6.41-dawn22*.986);
        float foam28=clamp((tide28.g*.52+tide28.b*.13)*eddy28*(.64+waves28.x+broad28.y),0.,.49);
        diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.74,.959,.973)*(1.-.594*tide28.r)*(1.+waves28.x*.233+broad28.y*.421),
          vec3(.462,.521,.482),foam28)+vec3(.061,.042,.025)*tide28.a*(.6+.35*eddy28);
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+tide28.r*.234+.168*waves28.x,.154,.678);
      `)
  }
}
