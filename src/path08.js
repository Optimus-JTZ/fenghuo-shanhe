import * as T from '../vendor/three.module.js'

// A flat, threaded bounding volume hierarchy for secondary rays. Keep the
// raster primary surface at native resolution and trace in world space. Each
// leaf stores an occupied volume, not the enclosing AABB of an entire scene.
const W=1024,H=48
const chalk=1,brick=2,pine=3,cloth=4,asphalt=5,steel=6,blue=7,khaki=8
const up=new T.Vector3()
function acceleration(state){
  const root=[],data=new Float32Array(W*H*4)
  const tex=new T.DataTexture(data,W,H,T.RGBAFormat,T.FloatType)
  tex.generateMipmaps=false;tex.needsUpdate=true
  const refit=[]
  const add=(b,type)=>{
    const item={b,type,center:b.getCenter(new T.Vector3()),leaf:true}
    root.push(item)
    return item
  }
  // Two separate upper and lower silhouettes track the actual animated head
  // and pelvis. Together they occlude local lighting when an actor passes by.
  const people=[],tracks=[]
  const geo=()=>{
    root.length=refit.length=people.length=tracks.length=0
    for(const b of state.boxes){
      if(b.split14){
        for(const volume of b.split14)add(volume,b.strike==='sandbag'?cloth:chalk)
        continue
      }
      if(b.rayOnly||!Number.isFinite(b.min.x)||b.isEmpty()||b.max.y< -4.2)continue
      const a=b.min,d=b.max,w=d.x-a.x,h=d.y-a.y,z=d.z-a.z
      const out=d.z<.1&&a.y<-.2
      const kind=out?(w>80?asphalt:h>4?brick:h<.8?asphalt:pine):
        (h<.42&&w>15?chalk:h>3.4?chalk:Math.abs(a.x)>31?steel:
        a.z<.2||d.z>53.8?(h<1.21?cloth:brick):z<.75?cloth:pine)
      add(b,kind)
    }
    const slab=(x,y,z,w,h,d,m)=>{
      const s=new T.Box3().setFromCenterAndSize(new T.Vector3(x,y,z),new T.Vector3(w,h,d))
      add(s,m)
    }
    if(state.place==='room'){
    // Both the beam webs and the bearing caps now come from the actual
    // structural boxes. A second solid strip would close each new opening.
    for(const z of [6.55,14.77])slab(0,3.47,z,39.56,.29,.122,steel)
    // Outer envelopes beyond the traversable battle zone.
    slab(0,-4.95,84,145,.3,49,steel)
    slab(0,2.1,115,155,11,5,brick)
    slab(0,3.5,-52,107,16,9,brick)
    }
    for(const actor of state.actors){
      const person={actor,head:actor.getObjectByName('head'),body:actor.getObjectByName('body'),boxes:[]}
      for(let j=0;j<2;j++){
        const b=new T.Box3(new T.Vector3(-.2,0,0),new T.Vector3(.2,1,1))
        person.boxes.push(b);add(b,actor.name.startsWith('ally')?blue:khaki)
      }
      people.push(person)
    }
    const order=[]
    function split(a){
      const node=a.length===1?a[0]:{leaf:false,b:new T.Box3()}
      node.id=order.length;order.push(node)
      if(!node.leaf){
        const span=new T.Box3()
        for(const l of a)span.expandByPoint(l.center)
        const dim=span.getSize(up)
        const axis=dim.x>=dim.z&&dim.x>=dim.y?'x':dim.z>=dim.y?'z':'y'
        a.sort((x,y)=>x.center[axis]-y.center[axis])
        const mid=a.length>>1
        node.l=split(a.slice(0,mid));node.r=split(a.slice(mid))
      }
      node.skip=order.length
      refit.push(node)
      return node
    }
    split(root.slice())
    if(refit.length*8>data.length)throw Error('次级射线场景容量不足')
  }
  const A=new T.Vector3(),B=new T.Vector3()
  let previousPlace,bearingRevision
  function update(){
    const revision=state.bearingRevision
    if(previousPlace!==state.place||!refit.length||people.length!==state.actors.length||revision!==bearingRevision)geo()
    bearingRevision=revision
    previousPlace=state.place
    for(const {actor,head,body,boxes} of people){
      if(!actor.visible){for(const b of boxes)b.disabled=true;continue}
      const [top,bottom]=boxes
      top.disabled=bottom.disabled=false
      A.setFromMatrixPosition(body.matrixWorld)
      B.setFromMatrixPosition(head.matrixWorld);B.y+=.13
      top.makeEmpty().expandByPoint(A).expandByPoint(B).expandByScalar(.172*actor.scale.x)
      bottom.makeEmpty().expandByPoint(A).expandByPoint(actor.position).expandByScalar(.137*actor.scale.x)
    }
    for(const u of refit){
      const k=u.id*8
      if(!u.leaf){
        u.b.makeEmpty()
        if(!u.l.b.disabled)u.b.union(u.l.b)
        if(!u.r.b.disabled)u.b.union(u.r.b)
        u.b.disabled=u.b.isEmpty()
      }
      const off=u.b.disabled||u.b.isEmpty()
      if(off||u.b.max.y< -4.5){
        data[k]=data[k+1]=data[k+2]=9999;data[k+4]=data[k+5]=data[k+6]=10000
      }else{
        u.b.min.toArray(data,k);u.b.max.toArray(data,k+4)
      }
      data[k+3]=u.skip;data[k+7]=u.type||0
    }
    tex.needsUpdate=true
    return refit.length
  }
  return {tex,update}
}
const vertexShader=`
varying vec2 st;
void main(){st=.5+.5*position.xy; gl_Position=vec4(position.xy,0.,1.);}
`
const path=`
#include <packing>
varying vec2 st;
uniform sampler2D zBuffer,tree,history,oldNormal,shadowTex;
uniform vec2 px,slope;
uniform mat4 c2w,prevVP,sunSpace;
uniform vec3 sunD;
uniform vec4 lights[20],flux[20],flare;
uniform int nodeCount,bounces,lightCount;
uniform float nearZ,farZ,dark,serial,retention,interleave;
layout(location=1) out vec4 moments;
float seed;
float rng(){
  seed=fract(seed*43.3121+.123421);
  return fract(seed*(seed+15.314)*73.55);
}
vec3 cosineRay(vec3 n){
  float phi=rng()*6.2831853,z=rng();
  vec3 axis=abs(n.y)<.98?vec3(0,1,0):vec3(1,0,0);
  vec3 x=normalize(cross(axis,n));
  return normalize(n*sqrt(1.-z)+(x*cos(phi)+cross(n,x)*sin(phi))*sqrt(z));
}
vec3 at(vec2 p){
  float z=-perspectiveDepthToViewZ(textureLod(zBuffer,p,0.).r,nearZ,farZ);
  return vec3((p*2.-1.)*slope,-1.)*z;
}
vec3 nearV(vec3 x, vec3 y){return abs(x.z)<abs(y.z)?x:y;}
vec3 albedo(int m){
  if(m==1)return vec3(.43,.398,.36);
  if(m==2)return vec3(.36,.179,.109);
  if(m==3)return vec3(.37,.211,.094);
  if(m==4)return vec3(.38,.295,.18);
  if(m==5)return vec3(.155,.129,.103);
  if(m==6)return vec3(.12,.145,.173);
  if(m==7)return vec3(.145,.173,.194);
  return vec3(.34,.27,.125);
}
// Slab intersection solids. Each inner node stores a forward escape address,
// so every query needs a single integer cursor and no per-ray stack.
int intersectScene(vec3 o,vec3 v,inout float dist,out vec3 normal,bool anyHit){
  vec3 inv=sign(v+1.e-12)/max(abs(v),vec3(.000001));
  normal=vec3(0.);int m=0,i=0;
  for(int it=0;it<256;it++){
    if(i>=nodeCount)break;
    ivec2 uv=ivec2((i*2)&1023,i>>9);
    vec4 a=texelFetch(tree,uv,0),b=texelFetch(tree,uv+ivec2(1,0),0);
    vec3 x=(a.xyz-o)*inv,y=(b.xyz-o)*inv;
    vec3 lo=min(x,y),hi=max(x,y);
    float t=max(lo.x,max(lo.y,lo.z));
    float endD=min(hi.x,min(hi.y,hi.z));
    if(endD<=max(.001,t)||t>=dist){i=int(a.w);continue;}
    i++;
    if(b.w<.5||t<.019)continue;
    m=int(b.w);dist=t;
    if(anyHit)return m;
    normal=-sign(v)*(lo.x>=max(lo.y,lo.z)?vec3(1,0,0):lo.y>=lo.z?vec3(0,1,0):vec3(0,0,1));
  }
  return m;
}
vec3 sky(vec3 d){
  float angle=smoothstep(-.04,.85,d.y);
  return mix(mix(vec3(.41,.44,.52),vec3(.84,1.18,1.71),angle),
             mix(vec3(.029,.049,.097),vec3(.098,.18,.32),angle),dark);
}
vec3 direct(vec3 p,vec3 n){
  vec3 lightP=(sunSpace*vec4(p+.05*n,1.)).xyz;
  float shade=step(lightP.z-.00045,unpackRGBAToDepth(textureLod(shadowTex,clamp(lightP.xy,vec2(.001),vec2(.999)),0.)));
  vec3 E=shade*max(0.,dot(n,sunD))*mix(vec3(1.76,1.29,.72),vec3(.176,.263,.48),dark);
  // Reservoir of one visible emitter candidate weighted by estimated
  // unoccluded irradiance. Test its visibility with a finite shadow ray.
  float sum=0.,chosen=0.;vec3 pos=vec3(0.),tint=vec3(0.);
  float xi=rng();
  for(int i=0;i<20;i++){
    if(i>=lightCount)break;
    vec3 delta=lights[i].xyz-p;
    float d2=dot(delta,delta);
    if(d2>lights[i].w)continue;
    float weight=flux[i].w*max(0.,dot(n,delta))*inversesqrt(d2+.001)/(1.+d2);
    float falloff=1.-d2/lights[i].w;
    weight*=falloff*falloff;
    sum+=weight;
    xi=fract(xi*7.114+.318);
    if(xi*sum<weight){pos=lights[i].xyz;tint=flux[i].rgb;chosen=weight;}
  }
  if(chosen>0.){
    vec3 delta=pos-p+vec3(rng()-.5,rng()-.5,rng()-.5)*.27;
    float travel=length(delta)-.15;vec3 h;
    if(intersectScene(p+.038*n,normalize(delta),travel,h,true)==0)E+=tint*sum;
  }
  if(flare.w>.015){
    vec3 toF=flare.xyz-p;
    float travel=max(.001,length(toF)-.19);
    vec3 h;
    float cosine=max(0.,dot(n,normalize(toF)));
    if(cosine>0.&&intersectScene(p+.042*n,normalize(toF),travel,h,true)==0)
      E+=vec3(1.,.405,.133)*flare.w*cosine/(1.+dot(toF,toF));
  }
  return E;
}
void main(){
  vec3 q=at(st);
  float z=-q.z;
  if(z>70.){
    gl_FragColor=vec4(0.,0.,0.,z);
    moments=vec4(.5,.5,1.,0.);return;
  }
  vec2 dx=vec2(px.x,0.),dy=vec2(0.,px.y);
  vec3 u=nearV(at(st+dx)-q,q-at(st-dx)),v=nearV(at(st+dy)-q,q-at(st-dy));
  vec3 n=mat3(c2w)*normalize(cross(u,v)+vec3(0.,0.,1.e-12));
  vec3 origin=(c2w*vec4(q,1.)).xyz;
  // Reuse stable receiver samples in alternating 4x4 tiles. Exposed
  // surfaces, silhouettes, fresh fractures and blasts are always traced.
  vec4 prev=prevVP*vec4(origin,1.);
  vec2 uv=.5+.5*prev.xy/max(.0001,prev.w);
  bool reuse=retention>0.&&prev.w>0.&&all(greaterThan(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)));
  vec4 old=vec4(0.),meta=vec4(0.);
  if(reuse){
    old=textureLod(history,uv,0.);meta=textureLod(oldNormal,uv,0.);
    float agree=dot(n,meta.xyz*2.-1.);
    float delta=abs(old.a-prev.w);
    reuse=delta<.061+.012*prev.w&&agree>.86;
    vec2 tile=floor(gl_FragCoord.xy*.25);
    if(interleave>.5&&retention>.88&&meta.a>2.&&delta<.025+.004*prev.w&&agree>.975&&mod(tile.x+tile.y+serial,2.)<1.){
      gl_FragColor=vec4(old.rgb,z);
      moments=vec4(n*.5+.5,meta.a*retention);
      return;
    }
  }
  vec3 vhash=fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));
  vhash+=dot(vhash,vhash.yzx+33.33);
  seed=fract((vhash.x+vhash.y)*vhash.z+serial*.618034);
  vec3 p=origin,N=n,L=vec3(0.),power=vec3(1.);
  for(int j=0;j<3;j++){
    if(j>=bounces)break;
    vec3 ray=cosineRay(N);
    float d=48.;vec3 normal;
    p+=N*.051;
    int m=intersectScene(p,ray,d,normal,false);
    if(m==0){L+=power*sky(ray);break;}
    p+=d*ray;N=normal;
    power*=albedo(m);
    L+=power*direct(p,N);
  }
  L=min(L,mix(vec3(2.25),vec3(1.27,.8,.54),dark));
  // Reproject the receiver, reject disocclusions and limit accumulation
  // across animated silhouettes and abrupt changes to the scene.
  float count=1.;
  if(reuse){
    count=min(30.,meta.a*retention+1.);
    L=mix(old.rgb,L,1./count);
  }
  gl_FragColor=vec4(L,z);
  moments=vec4(n*.5+.5,count);
}`
const filter=`
varying vec2 st;
uniform sampler2D inputL,meta;
uniform vec2 size;
uniform float wide;
void main(){
  vec4 center=textureLod(inputL,st,0.);
  vec4 info=textureLod(meta,st,0.);
  vec3 n=normalize(2.*info.xyz-1.);
  float scale=wide*mix(1.34,.84,min(info.w/15.,1.));
  vec3 accum=center.xyz;float sum=1.;
  for(int i=0;i<12;i++){
    float a=float(i)*2.39996;
    vec2 uv=st+vec2(cos(a),sin(a))*sqrt(float(i)+1.)*scale*size;
    vec4 L=textureLod(inputL,uv,0.);
    vec3 n2=2.*textureLod(meta,uv,0.).rgb-1.;
    float w=max(0.,dot(n,n2));w=w*w*w*w;
    float dz=(center.w-L.w)/(.088+.033*center.w*scale);
    w*=1./((1.+dz*dz)*(1.+.08*float(i)));
    accum+=w*L.rgb;sum+=w;
  }
  gl_FragColor=vec4(accum/sum,center.w);
}`
const u=value=>({value})
export function pathLighting(renderer,camera,scene,sun,fires,options,zBuffer,px,slope){
  const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
  const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):''
  const hardware=!!gpu&&!/swiftshader|software|llvmpipe|basic render/i.test(gpu)
  const supported=renderer.extensions.has('EXT_color_buffer_float')&&gl.getParameter(gl.MAX_DRAW_BUFFERS)>=2
  const state=scene.userData.traceGeometry
  const bvh=acceleration(state)
  const screen=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,count:2,depthBuffer:false})
  const buffer=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
  let prior=screen(),now=screen(),half=buffer(),out=buffer(),last=-1,version=-1,night=false,index=0
  const lamps=scene.children.filter(a=>a.isPointLight&&(a.distance===6||a.distance===7.76))
  const lights=Array.from({length:20},()=>new T.Vector4()),flux=lights.map(()=>new T.Vector4())
  const uniforms={tree:u(bvh.tex),lights:u(lights),flux:u(flux),lightCount:u(0),zBuffer,px,slope,nearZ:u(camera.near),farZ:u(camera.far),
    c2w:u(camera.matrixWorld),prevVP:u(new T.Matrix4()),history:u(null),oldNormal:u(null),dark:u(0),serial:u(0),bounces:u(2),
    nodeCount:u(0),sunSpace:u(sun.shadow.matrix),sunD:u(sun.position.clone().sub(sun.target.position).normalize()),
    retention:u(0),interleave:u(0),shadowTex:u(null),flare:u(new T.Vector4(0,0,0,0))}
  const stage=(fragmentShader,uniforms)=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthTest:false,depthWrite:false,toneMapped:false})
  const trace=stage(path,uniforms),blur=stage(filter,{inputL:u(null),meta:u(null),size:u(new T.Vector2()),wide:u(1)})
  const previous=new T.Vector3(),oldQ=new T.Quaternion()
  const stats={supported,hardware,enabled:false,width:0,height:0,nodes:0,bounces:0,frames:0}
  function resize(width=renderer.domElement.width,height=renderer.domElement.height){
    const full=options.quality==='path'
    stats.enabled=supported&&(full||options.quality==='high'||options.quality==='auto'&&hardware)
    uniforms.interleave.value=options.quality==='auto'?1:0
    const down=full?.47:options.quality==='high'?.36:.225
    const w=stats.enabled?Math.min(full?1088:options.quality==='high'?800:608,Math.ceil(width*down)):1
    const h=stats.enabled?Math.max(1,Math.ceil(w*height/width)):1
    for(const b of [prior,now,half,out])b.setSize(w,h)
    stats.width=w;stats.height=h;stats.bounces=full?3:2
    blur.uniforms.size.value.set(1/w,1/h)
    version=-1
  }
  function render(t,dark,pass){
    if(!stats.enabled)return null
    let k=0
    uniforms.sunD.value.copy(sun.position).sub(sun.target.position).normalize()
    for(const lamp of state.place==='room'?lamps.slice().sort((a,b)=>a.position.distanceToSquared(camera.position)-b.position.distanceToSquared(camera.position)):[]){
      if(k>=14)break
      lights[k].set(...lamp.position.toArray(),lamp.distance**2*1.28)
      flux[k++].set(lamp.color.r,lamp.color.g,lamp.color.b,lamp.intensity*.55)
    }
    for(const [x,y,z,w] of state.place==='room'?fires:[]){
      if(k>=20)break
      lights[k].set(x,y+.72,z,162)
      flux[k++].set(1,.27,.042,14*w*(1+.105*Math.sin(12*t+k)))
    }
    const shift=previous.distanceTo(camera.position),turn=oldQ.angleTo(camera.quaternion)
    const reset=t<last||Math.abs(t-last)>.24||version!==state.version||dark!==night||turn>.36||shift>1.1
    uniforms.retention.value=reset?0:Math.max(.35,1-.53*shift-.96*turn)
    uniforms.retention.value*=1-.68*Math.min(1,uniforms.flare.value.w/12)
    stats.nodes=bvh.update()
    uniforms.nodeCount.value=stats.nodes;uniforms.bounces.value=stats.bounces
    uniforms.serial.value=index++%4096;uniforms.dark.value=+dark;uniforms.lightCount.value=k
    uniforms.shadowTex.value=sun.shadow.map?.texture||null
    uniforms.history.value=prior.textures[0];uniforms.oldNormal.value=prior.textures[1]
    pass(trace,now)
    blur.uniforms.meta.value=now.textures[1]
    blur.uniforms.inputL.value=now.textures[0];blur.uniforms.wide.value=.83;pass(blur,half)
    blur.uniforms.inputL.value=half.texture;blur.uniforms.wide.value=1.49;pass(blur,out)
    uniforms.prevVP.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    previous.copy(camera.position);oldQ.copy(camera.quaternion)
    night=dark;last=t;version=state.version;stats.frames++
    const temp=now;now=prior;prior=temp
    return out.texture
  }
  state.flash=(p,power)=>{if(power>=uniforms.flare.value.w)uniforms.flare.value.set(p.x,p.y+(power>5?.69:0),p.z,power)}
  state.fade=dt=>uniforms.flare.value.w*=Math.exp(-dt*13)
  return {render,resize,stats}
}
