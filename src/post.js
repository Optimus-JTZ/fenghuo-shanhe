import * as T from '../vendor/three.module.js'
import {smokeVolumes} from './volumes.js'
import {pathLighting} from './path08.js'

// HDR frame graph. Resolve the world's depth before drawing the arms in their
// own projection. Never grade the HUD, subtitle text or the title artwork.
const vertexShader=`
  varying vec2 st;
  void main(){st=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}
`
// The shafts use three independently advected lattices. Cache only the
// integer hash values, retaining the original Hermite interpolation, scales,
// speeds and per-pixel jitter. Each channel follows its own signed offset.
const dustHash=`
  float hash(vec2 p){
    vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);
  }
`
const bakeDust=`
  uniform vec2 driftA,driftB,driftLamp;
  ${dustHash}
  void main(){
    vec2 q=floor(gl_FragCoord.xy);
    gl_FragColor=vec4(hash(q+driftA),hash(q+driftB),hash(q+driftLamp),1.);
  }
`
const ambientPass=`
  #include <packing>
  varying vec2 st;
  uniform sampler2D zbuffer,shadowTex,dustLattice;
  uniform vec2 driftA,driftB,driftLamp;
  uniform float invW,invH,nearZ,farZ,night,low,fogClock,field;
  uniform mat4 lightView,camToWorld;
  uniform vec3 sunDir;
  uniform vec2 slope;
  ${dustHash}
  vec3 dust(vec2 p,vec2 drift){
    vec2 a=floor(p),b=fract(p);
    b=b*b*(3.-2.*b);
    return textureLod(dustLattice,(a-drift+b+.5)*vec2(1./512.,1./256.),0.).rgb;
  }
  float rangeAt(vec2 p){
    return -perspectiveDepthToViewZ(texture2D(zbuffer,p).x,nearZ,farZ);
  }
  vec3 pointAt(vec2 p){return vec3((p*2.-1.)*slope,-1.)*rangeAt(p);}
  vec3 nearDiff(vec3 a,vec3 b){return abs(a.z)<abs(b.z)?a:b;}
  // Integrate the dust caught in a pool of lamplight over a bounded ray.
  // Clip to the nearest opaque surface; lights behind a wall add no cone.
  float lampScattering(vec3 center,vec3 origin,vec3 ray,float last,float jitter){
    vec3 toLamp=center-origin;
    float along=dot(toLamp,ray);
    float dist=dot(toLamp,toLamp)-along*along;
    if(along< -1.83 || along>last+1.85 || dist>3.3)return 0.;
    float lo=max(0.,along-1.83),hi=min(last,along+1.83);
    float stepD=(hi-lo)*.125;
    float result=0.;
    for(int k=0;k<8;k++){
      vec3 v=ray*(lo+(float(k)+jitter)*stepD)-toLamp;
      float y=1.4-v.y;
      if(y<=.0||y>=3.22)continue;
      float radius=.046+.55*y;
      float d2=dot(v.xz,v.xz)/(radius*radius);
      if(d2>=1.)continue;
      float edge=smoothstep(.0,.09,y)*(1.-smoothstep(2.43,3.22,y));
      float density=.6+.37*dust(v.xz*2.+vec2(v.y*.7+fogClock*.154,-.14*fogClock),driftLamp).b;
      result+=(1.-d2)*edge*density/(.55+y*y);
    }
    return result*stepD;
  }
  void main(){
    vec3 P=pointAt(st);
    float z=-P.z;
    float jitter=hash(gl_FragCoord.xy);
    vec2 dx=vec2(invW,0.),dy=vec2(0.,invH);
    float occ=0.;
    if(z<48.){
      vec3 u=nearDiff(pointAt(st+dx)-P,P-pointAt(st-dx));
      vec3 v=nearDiff(pointAt(st+dy)-P,P-pointAt(st-dy));
      vec3 n=cross(u,v);
      n*=inversesqrt(max(1.e-24,dot(n,n)));
      float turn=jitter*6.28318;
      vec2 spiral=vec2(cos(turn),sin(turn));
      float radius=clamp(z*.087,.19,.89);
      float stride=radius/(2.*z);
      for(int i=0;i<14;i++){
        float r=(.66+float(i))/14.;
        vec3 off=pointAt(st+spiral*(.037+r*r)*stride/slope)-P;
        float d2=dot(off,off)+.000012;
        float falloff=max(0.,1.-d2/(radius*radius));
        occ+=max(0.,dot(n,off)*inversesqrt(d2)-.105)*falloff;
        spiral=mat2(-.73737,.67549,-.67549,-.73737)*spiral;
      }
      // A second, small physical radius picks up rubble, straps and boot
      // contact before the wider aperture dilutes their contribution.
      float local=0.;
      if(z<11.){
        float reach=.085+.009*z;
        for(int j=0;j<6;j++){
          float dist=(.23+.11*float(j))*reach;
          vec3 vj=pointAt(st+spiral*dist/(2.*z*slope))-P;
          float d2=dot(vj,vj)+.000009;
          local+=max(0.,dot(n,vj)*inversesqrt(d2)-.142)*max(0.,1.-d2/(reach*reach));
          spiral=mat2(-.73737,.67549,-.67549,-.73737)*spiral;
        }
      }
      occ=clamp(occ*.226+.147*local*(1.-smoothstep(6.,11.,z)),0.,.68);
    }
    // Integrate only along the visible camera segment, reusing the sun's depth map.
    vec3 O=camToWorld[3].xyz;
    vec3 r=mat3(camToWorld)*normalize(P);
    float len=min(length(P),39.);
    float h=0.;
    if(low<.5 && O.z>.15){
      vec3 first=(lightView*vec4(O,1.)).xyz;
      vec3 v=(lightView*vec4(r,0.)).xyz;
      // Resolve the short indoor segment separately. At a window a long
      // exterior ray used to quantize the light shaft into visible bands.
      float limitZ=r.z<0.?(O.z+.37)/max(-r.z,.0001):(54.4-O.z)/max(.0001,r.z);
      float inLen=clamp(limitZ,0.,len);
      for(int i=0;i<24;i++){
        float d=(float(i)+.31+.38*jitter)/24.*inLen;
        vec3 uv=first+v*d;
        vec3 wp=O+r*d;
        float indoor=smoothstep(-.4,.55,wp.z)*(1.-smoothstep(53.35,54.45,wp.z))*(1.-smoothstep(3.6,4.7,wp.y));
        if(indoor<.002)continue;
        float light=step(uv.z-.00006,unpackRGBAToDepth(textureLod(shadowTex,uv.xy,0.)));
        if(light<.5)continue;
        vec2 uvDust=vec2(wp.x*.46-wp.z*.13-fogClock*.128,wp.y*.45+wp.z*.056);
        float f=dust(uvDust,driftA).r+dust(uvDust*2.6+vec2(-fogClock*.22,fogClock*.096),driftB).g*.42;
        float m=.39+.84*smoothstep(.31,1.22,f);
        h+=light*m*indoor*.046;
      }
      h=(h*inLen/24.+(len-inLen)*.00077)*(.28+1.32*pow(max(0.,dot(r,sunDir)),5.));
    }
    // Integrate sunlight through real gaps in the roofs, trees and sails.
    // Use shadow coordinates only inside the atlas and stop at the first
    // visible surface. The salt haze over the river hugs the water.
    if(field>.5){
      vec3 first=(lightView*vec4(O,1.)).xyz;
      vec3 v=(lightView*vec4(r,0.)).xyz;
      float stepLen=len/12.;
      float fog=0.;
      for(int i=0;i<12;i++){
        float d=(float(i)+.2+.6*jitter)*stepLen;
        vec3 uv=first+v*d;
        if(min(uv.x,uv.y)<.001||max(uv.x,uv.y)>.999||uv.z>1.||uv.z<.0)continue;
        float lit=step(uv.z-.000048,unpackRGBAToDepth(textureLod(shadowTex,uv.xy,0.)));
        vec3 q=O+r*d;
        float band=1.-smoothstep(.4,field>1.5?4.4:9.,q.y);
        float m=dust(q.xz*.102+q.y*.08+vec2(-fogClock*.128,0.),driftA).r;
        fog+=lit*(.12+.88*band)*(.24+.76*m);
      }
      float phase=max(0.,dot(r,sunDir));
      h=fog*stepLen*(.00063+.0038*phase*phase*phase*phase);
    }
    float lamps=0.;
    if(low<.5 && O.z>.55){
      lamps+=lampScattering(vec3(.84,1.63,4.16),O,r,len,jitter);
      lamps+=lampScattering(vec3(-15.6,1.63,6.08),O,r,len,jitter);
      lamps+=lampScattering(vec3(15.83,1.63,4.23),O,r,len,jitter);
      lamps+=lampScattering(vec3(7.86,1.63,14.16),O,r,len,jitter);
      lamps+=lampScattering(vec3(-7.,1.63,14.12),O,r,len,jitter);
    }
    gl_FragColor=vec4(occ,h,z,lamps);
  }`
// Gather one short-range diffuse bounce from the linear HDR buffer. Receiver
// normals use one-sided derivatives to reject depth discontinuities; a midpoint
// depth test suppresses bleeding across the silhouettes of rolling debris.
const transportPass=`
  #include <packing>
  varying vec2 st;
  uniform sampler2D zbuffer,surface;
  uniform vec2 slope,px;
  uniform float nearZ,farZ;
  float depthAt(vec2 uv){
    return -perspectiveDepthToViewZ(textureLod(zbuffer,uv,0.).x,nearZ,farZ);
  }
  vec3 eyePoint(vec2 uv){return vec3((uv*2.-1.)*slope,-1.)*depthAt(uv);}
  vec3 closer(vec3 a,vec3 b){return abs(a.z)<abs(b.z)?a:b;}
  void main(){
    vec3 p=eyePoint(st);
    if(p.z< -46.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
    vec2 dx=vec2(px.x,0.),dy=vec2(0.,px.y);
    vec3 vx=closer(eyePoint(st+dx)-p,p-eyePoint(st-dx));
    vec3 vy=closer(eyePoint(st+dy)-p,p-eyePoint(st-dy));
    vec3 N=normalize(cross(vx,vy));
    vec3 noise=fract(gl_FragCoord.xyx*vec3(.1061,.1137,.0973));
    noise+=dot(noise,noise.yzx+32.71);
    float angle=6.28318*fract((noise.x+noise.y)*noise.z);
    vec2 ray=vec2(cos(angle),sin(angle));
    vec3 energy=vec3(0.);
    float radius=clamp(-p.z*.39,.38,3.);
    vec2 delta=-radius*.5/(p.z*slope);
    for(int i=0;i<16;i++){
      float r=(float(i)+.59)/16.;
      vec2 uv=st+ray*(.045+r*r)*delta;
      ray=mat2(-.73737,.67549,-.67549,-.73737)*ray;
      vec3 sampleP=eyePoint(uv);
      vec3 dir=sampleP-p;
      float sq=dot(dir,dir)+.00003;
      float recv=max(0.,dot(N,dir)*inversesqrt(sq)-.08);
      float mask=step(.0,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
      if(recv*mask==0.||sq>=radius*radius)continue;
      float closeZ=depthAt(mix(st,uv,.52));
      float visible=smoothstep(-.07,.03,closeZ+mix(p.z,sampleP.z,.52));
      if(visible==0.)continue;
      float weight=visible*recv*mask*max(0.,1.-sq/(radius*radius));
      vec3 radiance=textureLod(surface,uv,0.).rgb;
      energy+=weight*radiance/(.29+dot(radiance,vec3(.24,.35,.09)));
    }
    gl_FragColor=vec4(energy/16.,1.);
  }`
const composite=`
  varying vec2 st;
  uniform sampler2D surface,zbuffer,ambient,bounce,pathEnergy;
  uniform float traceWeight,field;
  uniform vec3 sunDir;
  uniform vec2 traceStep;
  uniform float nearZ,farZ,night;
  uniform vec2 slope;
  uniform mat4 camToWorld;
  uniform vec2 px,coarse;
  #include <packing>
  void main(){
    float z=-perspectiveDepthToViewZ(texture2D(zbuffer,st).x,nearZ,farZ);
    vec3 lighting=vec3(0.);
    vec3 localBounce=vec3(0.);
    float sum=0.;
    float invRange=1./max(z,.05);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      vec4 sampleData=texture2D(ambient,st+vec2(float(x),float(y))*coarse*.83);
      float diff=(z-sampleData.z)*invRange;
      float w=(x==0&&y==0?1.9:1.)/(1.+diff*diff*3200.);
      lighting+=sampleData.xyw*w;sum+=w;
      localBounce+=texture2D(bounce,st+vec2(float(x),float(y))*coarse*.83).rgb*w;
    }
    float invSum=1./max(.000001,sum);
    lighting*=invSum;
    vec3 color=texture2D(surface,st).rgb;
    localBounce*=invSum;
    color*=1.-lighting.x*.93;
    color+=localBounce*min(sqrt(max(color,vec3(.0)))+.032,vec3(.55))*.88;
    vec3 eye=camToWorld[3].xyz;
    vec3 ray=mat3(camToWorld)*vec3((st*2.-1.)*slope,-1.);
    vec3 wp=eye+ray*z;
    if(traceWeight>.0&&z<69.){
      vec3 irradiance=vec3(0.);float normalizer=0.;
      for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
        vec4 sampleL=texture2D(pathEnergy,st+vec2(float(i),float(j))*traceStep*.69);
        float edge=(z-sampleL.a)/(.058+.025*z);
        float weight=1./(1.+edge*edge);
        irradiance+=weight*sampleL.rgb;normalizer+=weight;
      }
      irradiance/=max(normalizer,.00001);
      vec3 reflected=max(vec3(.0),color);
      vec3 response=min(vec3(.38),sqrt(reflected+.0004)*.63);
      float indoor=smoothstep(-.32,.38,wp.z)*(1.-smoothstep(53.83,54.64,wp.z));
      float confidence=traceWeight*smoothstep(.55,2.85,normalizer)*(1.-smoothstep(53.,68.,z));
      vec3 gain=irradiance*mix(.24,.88,indoor)*mix(1.,1.24,night);
      color+=confidence*(response*gain-min(reflected,vec3(.24))*mix(.11,.23,indoor));
    }
    color+=lighting.y*mix(vec3(1.,.729,.408),vec3(.041,.102,.186),night);
    color+=lighting.z*vec3(.052,.032,.013)*(1.+.14*night);
    float sun=max(0.,dot(normalize(ray),sunDir));
    float luminous=pow(sun,26.)*.075+pow(sun,280.)*.22;
    float thru=smoothstep(9.,28.,z);
    color+=(1.-night)*vec3(1.,.625,.29)*luminous*thru;
    if(field>.5){
      // Height-resolved aerial perspective instead of the indoor z mask.
      // Transparent layers follow the opaque depth, never brighten the HUD.
      float valley=1.-smoothstep(.2,field>1.5?4.1:10.,wp.y);
      float a=(.033+.072*valley)*smoothstep(4.,54.,z);
      vec3 haze=mix(vec3(.193,.183,.153),vec3(.031,.058,.098),night);
      color=mix(color,haze,a);
    }else{
    float gap=1.-smoothstep(-2.,5.,wp.z);
    float mist=gap*(1.-smoothstep(-3.6,1.,wp.y))*smoothstep(8.,41.,z);
    color+=mix(vec3(.032,.036,.038),vec3(.009,.019,.029),night)*mist;
    // Cool smoke rests low near the open bays, giving the room depth while
    // preserving crisp silhouettes at the near plane.
    vec3 endPoint=eye+ray*min(z,21.);
    float draft=1.-smoothstep(.6,7.4,endPoint.z);
    float depth=1.-exp(-min(z,20.)*.008);
    vec3 ash=mix(vec3(.134,.145,.148),vec3(.038,.071,.113),night);
    color=mix(color,ash,depth*(.18+.42*draft)*smoothstep(-4.,1.,wp.z));
    }
    gl_FragColor=vec4(max(color,0.),1.);
  }`
const down=`
  varying vec2 st;
  uniform sampler2D image;
  uniform vec2 stride;
  uniform float firstPass;
  vec3 sampleRGB(vec2 off){return texture2D(image,st+off*stride).rgb;}
  void main(){
    vec3 a=sampleRGB(vec2(-1,-1))+sampleRGB(vec2(1,1))+sampleRGB(vec2(-1,1))+sampleRGB(vec2(1,-1));
    vec3 col=a*.125+sampleRGB(vec2(0.,0.))*.5;
    if(firstPass>.5){
      float l=max(col.r,max(col.g,col.b));
      float threshold=smoothstep(.41,2.45,l);
      col*=threshold/(1.+l*.063);
    }
    gl_FragColor=vec4(col,1.);
  }`
const grade=`
  varying vec2 st;
  uniform sampler2D image,glow0,glow1,glow2,glow3;
  uniform float night,exposure,flare,filmic,wound,pulse;
  uniform vec2 px;
  float stainHash(vec2 p){
    vec3 v=fract(p.xyx*vec3(.1031,.0951,.1197));
    v+=dot(v,v.yzx+28.13);
    return fract((v.y+v.z)*v.x);
  }
  float stain(vec2 p){
    vec2 h=floor(p),q=fract(p);
    q=q*q*(3.-2.*q);
    return mix(mix(stainHash(h),stainHash(h+vec2(1,0)),q.x),
               mix(stainHash(h+vec2(0,1)),stainHash(h+1.),q.x),q.y);
  }
  vec3 film(vec3 c){
    c=max(vec3(.0),c);
    // smooth highlight compression, preserve hue in mid-tones
    vec3 a=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
    float l=dot(a,vec3(.24,.65,.11));
    // Blend a hue-preserving shoulder into sunlit brick, brass and skin.
    // Leave nearly white speculars neutral.
    float peak=max(c.r,max(c.g,c.b));
    vec3 hue=c*(l/max(.0001,dot(c,vec3(.24,.65,.11))));
    float saturation=1.-min(c.r,min(c.g,c.b))/max(.0001,peak);
    float weight=.37*smoothstep(.22,1.17,peak)*(1.-smoothstep(.7,1.,l));
    a=mix(a,min(hue,vec3(1.)),weight*(1.-.55*saturation));
    return mix(a,vec3(l),.035+.12*smoothstep(.72,1.,l));
  }
  vec3 soft(sampler2D tex,vec2 s){
    return .25*(texture2D(tex,st+s).rgb+texture2D(tex,st-s).rgb+
                texture2D(tex,st+vec2(s.x,-s.y)).rgb+texture2D(tex,st+vec2(-s.x,s.y)).rgb);
  }
  float L(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
  void main(){
    vec3 col=texture2D(image,st).rgb;
    vec2 d=st-.5;
    vec3 avg=soft(image,px*.94);
    vec3 lap=clamp(col-avg,-.055,.055);
    vec3 east=texture2D(image,st+vec2(px.x,0.)).rgb;
    vec3 west=texture2D(image,st-vec2(px.x,0.)).rgb;
    vec3 north=texture2D(image,st+vec2(0.,px.y)).rgb;
    vec3 south=texture2D(image,st-vec2(0.,px.y)).rgb;
    float ll=L(col);
    vec2 tangent=vec2(L(north)-L(south),L(west)-L(east));
    float corner=length(tangent);
    float edge=smoothstep(.15,.42,corner/(.15+ll));
    // Contrast-adaptive reconstruction with a local clamp to avoid dark
    // outlines on iron sights and thin, backlit window bars.
    vec3 lower=min(min(west,east),min(north,south)),upper=max(max(west,east),max(north,south));
    float clarity=.25+.16*smoothstep(.02,.24,ll);
    vec3 fine=clamp(col+lap*clarity,min(col,lower),max(col,upper));
    if(edge>0.){
      vec2 stepUV=tangent*px*.64/max(.0001,corner);
      vec3 along=.5*(textureLod(image,st+stepUV,0.).rgb+textureLod(image,st-stepUV,0.).rgb);
      col=mix(fine,mix(col,along,.46),edge);
    }else col=fine;
    vec3 small=soft(glow0,px*1.6);
    vec3 glow=small*.185+soft(glow1,px*3.4)*.28+soft(glow2,px*6.3)*.27+soft(glow3,px*12.6)*.32;
    col+=glow*(.219+.044*night)*filmic;
    col+=vec3(1.,.69,.42)*flare*.045;
    // Health is the only trigger for a lens effect. The reticle, text and
    // central aim remain legible even during a critical hit.
    float veil=0.,rim=0.;
    if(wound>.00001){
      vec2 q=abs(d)*2.;
      float r=pow(pow(q.x,4.)+pow(q.y,4.),.25);
      float severity=smoothstep(.06,.94,wound);
      float extent=mix(.869,.42,severity)-.038*pulse;
      if(r>extent-.08){
        vec2 sq=st*vec2(px.y/px.x,1.);
        float fluid=.56*stain(sq*10.8)+.28*stain(sq*27.1)+.16*stain(sq*64.);
        float bleed=smoothstep(extent,1.06,r+(fluid-.5)*.24);
        vec2 sp=sq*46.+.55*fluid;
        vec2 id=floor(sp);
        vec2 center=vec2(.25+.5*stainHash(id),.25+.5*stainHash(id+5.1));
        float dotSize=.07+.185*stainHash(id-7.6);
        float speck=(1.-smoothstep(dotSize*.36,dotSize,length((fract(sp)-center)*vec2(1.04,.91))))*smoothstep(.35,.86,stainHash(id+11.3));
        float pool=smoothstep(.44,.85,fluid+.29*speck);
        float strength=clamp(wound*1.15+.21*pulse,0.,1.);
        veil=bleed*strength*(.33+.51*pool+.16*speck);
        rim=bleed*strength*mix(.065,.42,fluid);
        if(bleed>0.){
          vec2 h=vec2(.365,.46);
          vec3 blur=vec3(0.);
          float radius=(.0023+.0105*severity+.002*pulse)*bleed;
          for(int k=0;k<12;k++){
            h=mat2(-.808,.741,-.741,-.808)*h;
            blur+=textureLod(image,st+radius*h*vec2(px.x/px.y,1.),0.).rgb;
          }
          col=mix(col,blur/12.,min(.96,1.43*strength*bleed));
        }
      }
    }
    col*=exposure;
    float l=dot(col,vec3(.2126,.7152,.0722));
    col*=mix(vec3(.823,1.012,1.125),vec3(1.042,1.003,.938),smoothstep(.01,.48,l));
    col=film(col);
    col+=vec3(.0013,.0037,.0052)*(1.-col)*(1.-col);
    vec3 s=pow(max(col,.0001),vec3(1./2.2));
    if(wound>.00001)s=mix(s*(1.-rim),vec3(.37+.1*pulse,.024,.014),min(.89,veil));
    gl_FragColor=vec4(s,1.);
  }`
const mat=(fragmentShader,uniforms)=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthTest:false,depthWrite:false,toneMapped:false})
const u=value=>({value})
export function pipeline(renderer,options,scene,camera,hands,gunCamera,sun,fires){
  const full=new T.Scene(),flatCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const triangle=new T.BufferGeometry()
  triangle.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  const quad=new T.Mesh(triangle);quad.frustumCulled=false;full.add(quad)
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const target=(depth=false)=>new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType,depthBuffer:depth})
  const base=target(true),ao=target(),bounce=target(),lit=target(true),bloom=Array.from({length:4},()=>target())
  // The scene's depth is sampled, the weapon's is not. Retain its MSAA
  // depth attachment for visibility, skip copying it to a resolved texture.
  lit.resolveDepthBuffer=false
  base.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
  const lattice=new T.WebGLRenderTarget(512,256,{depthBuffer:false})
  const origins={driftA:u(new T.Vector2()),driftB:u(new T.Vector2()),driftLamp:u(new T.Vector2())}
  const dust=mat(bakeDust,origins)
  let dustEpoch
  renderer.domElement.addEventListener('webglcontextrestored',()=>{dustEpoch=undefined})
  const night=u(0),px=u(new T.Vector2()),coarse=u(new T.Vector2()),zbuffer=u(base.depthTexture),
    nearZ=u(camera.near),farZ=u(camera.far),slope=u(new T.Vector2())
  const field=u(0)
  const shadows=mat(ambientPass,{field,zbuffer,nearZ,farZ,night,slope,fogClock:u(0),invW:u(1),invH:u(1),shadowTex:u(null),low:u(0),
    ...origins,dustLattice:u(lattice.texture),
    lightView:u(sun.shadow.matrix),camToWorld:u(camera.matrixWorld),sunDir:u(sun.position.clone().sub(sun.target.position).normalize())})
  const transfer=mat(transportPass,{zbuffer,nearZ,farZ,slope,px,surface:u(base.texture)})
  const displayPx=u(new T.Vector2())
  const paths=pathLighting(renderer,camera,scene,sun,fires,options,zbuffer,px,slope)
  scene.userData.traceStats=paths.stats
  const mix=mat(composite,{field,sunDir:shadows.uniforms.sunDir,zbuffer,nearZ,farZ,night,px,coarse,slope,camToWorld:u(camera.matrixWorld),ambient:u(ao.texture),surface:u(base.texture),bounce:u(null),pathEnergy:u(null),traceWeight:u(0),traceStep:u(new T.Vector2()),focus:u(2),opening:u(0),aim:u(0),jolt:u(0)})
  const shrink=mat(down,{image:u(null),stride:u(new T.Vector2()),firstPass:u(0)})
  const color=mat(grade,{night,px,image:u(lit.texture),glow0:u(bloom[0].texture),glow1:u(bloom[1].texture),glow2:u(bloom[2].texture),glow3:u(bloom[3].texture),exposure:u(1),filmic:u(1),flare:u(0),wound:u(0),pulse:u(0)})
  function resize(scale3D=1){
    const {width,height}=renderer.domElement
    const w=Math.round(width*scale3D),h=Math.round(height*scale3D)
    scene.userData.renderWidth=w;scene.userData.renderHeight=h
    const low=options.quality==='low',high=options.quality==='high'||options.quality==='path'
    paths.resize(w,h)
    mix.uniforms.traceStep.value.set(1/paths.stats.width,1/paths.stats.height)
    px.value.set(1/w,1/h)
    displayPx.value.set(1/width,1/height)
    color.uniforms.px=displayPx
    const aa=low?0:high?4:2
    for(const buffer of [base,lit]){
      const samples=buffer===lit||high?aa:0
      if(buffer.samples!==samples){buffer.dispose();buffer.samples=samples}
      if(buffer===lit)buffer.setSize(width,height)
      else buffer.setSize(w,h)
    }
    const scale=high?.75:low?.37:options.quality==='steady'?.4125:.5
    ao.setSize(Math.ceil(w*scale),Math.ceil(h*scale))
    const rate=high?.5:low?0:options.quality==='steady'?.298:.36
    bounce.setSize(Math.max(1,Math.ceil(w*rate)),Math.max(1,Math.ceil(h*rate)))
    mix.uniforms.bounce.value=low?null:bounce.texture
    coarse.value.set(1/ao.width,1/ao.height)
    shadows.uniforms.invW.value=1/w;shadows.uniforms.invH.value=1/h
    bloom.forEach((b,i)=>b.setSize(Math.ceil(w/2**(i+1)),Math.ceil(h/2**(i+1))))
  }
  function pass(m,dst){
    renderer.setRenderTarget(dst)
    quad.material=m
    renderer.render(full,flatCam)
  }
  // Resolve the native-size MSAA target once, after compositing the world,
  // premultiplied volume smoke and hand layer. Every item in this group is
  // depth-neutral; the hands keep their own independent depth projection.
  const background=new T.Group(),backdrop=new T.Mesh(triangle,mix)
  background.renderOrder=-1000
  backdrop.renderOrder=-10000;backdrop.frustumCulled=false
  background.add(backdrop);hands.add(background)
  const smoke=smokeVolumes(fires,zbuffer,displayPx,options,background)
  let handShadow=-100,handYaw=new T.Quaternion(),adapt=0,lastGradeTime=-100
  function render(t,dark,p,composeVisible){
    renderer.setRenderTarget(base);renderer.clear()
    renderer.render(scene,camera)
    night.value=dark?1:0
    shadows.uniforms.shadowTex.value=sun.shadow.map?.texture||null
    shadows.uniforms.fogClock.value=t
    shadows.uniforms.sunDir.value.copy(sun.position).sub(sun.target.position).normalize()
    shadows.uniforms.low.value=options.quality==='low'||scene.userData.place!=='room'?1:0
    field.value=options.quality==='low'||!scene.userData.frontier17?0:scene.userData.place==='river17'?2:1
    const epoch=Math.floor(t/400)*400
    if((!shadows.uniforms.low.value||field.value)&&dustEpoch!==epoch){
      // 39 m ray segment, 64 m warehouse, and 400 seconds of wind fit in
      // each window. Overlaps sample the very same integer lattice points.
      origins.driftA.value.set(Math.floor(-.128*epoch)-144,-112)
      origins.driftB.value.set(Math.floor(-.5528*epoch)-352,Math.floor(.096*epoch)-112)
      origins.driftLamp.value.set(Math.floor(.154*epoch)-128,Math.floor(-.14*epoch)-94)
      pass(dust,lattice)
      dustEpoch=epoch
    }
    slope.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5])
    pass(shadows,ao)
    if(options.quality!=='low')pass(transfer,bounce)
    mix.uniforms.pathEnergy.value=paths.render(t,dark,pass)
    mix.uniforms.traceWeight.value=paths.stats.enabled?1:0
    smoke(camera,t,dark,scene.userData.place==='room')
    renderer.setRenderTarget(lit)
    renderer.clearDepth()
    const dynamic=options.quality!=='auto'&&options.quality!=='steady'||p?.reload>=0||p?.knife>=0||p?.shot<1.09||p?.guard>.01||p?.swap<1||handYaw.angleTo(camera.quaternion)>.07
    renderer.shadowMap.needsUpdate=options.quality!=='low'&&(dynamic||t<handShadow||t-handShadow>.082)
    if(renderer.shadowMap.needsUpdate){handShadow=t;handYaw.copy(camera.quaternion)}
    // Pistol, rifle, interaction props and bayonet have separate rigs.
    // Compose only active branches, including the just-updated smoke layer.
    for(const node of hands.children)composeVisible(node)
    renderer.render(hands,gunCamera)
    let input=lit
    for(let i=0;i<bloom.length;i++){
      shrink.uniforms.image.value=input.texture
      shrink.uniforms.stride.value.set(.89/input.width,.89/input.height)
      shrink.uniforms.firstPass.value=i===0?1:0
      pass(shrink,bloom[i]);input=bloom[i]
    }
    const nearWindow=1.-T.MathUtils.smoothstep(Math.min(camera.position.z,54-camera.position.z),.55,4.)
    const lookingOut=Math.abs(camera.matrixWorld.elements[10])
    const interior=scene.userData.frontier17?(dark?.87:.36):1.-nearWindow*lookingOut
    const indoor=scene.userData.indoor19||0
    const elapsed=t-lastGradeTime;lastGradeTime=t
    const smoothing=elapsed<=0||elapsed>.42?1:1.-Math.exp(-elapsed*(indoor>adapt?3.74:7.28))
    adapt+=(indoor-adapt)*smoothing
    color.uniforms.exposure.value=(dark?1.4+.32*interior:1.+.29*interior)*(1.+adapt*(dark?.69:.86))*(options.brightness??100)/100
    color.uniforms.flare.value=Math.max(0,1-(p?.shot??99)*8)
    const injury=T.MathUtils.clamp(1-(p?.hp??100)/100,0,1)
    color.uniforms.wound.value=injury
    color.uniforms.pulse.value=injury>0?Math.min(1,injury*5)*Math.exp(-Math.max(0,p.sinceHit)*4.6):0
    pass(color,null)
  }
  function prepareDistrict27(root){
    const previous=renderer.getRenderTarget()
    // Use the exact linear game target for program selection. Resolve
    // KHR_parallel_shader_compile outside the motion / input loop.
    try{
      renderer.setRenderTarget(base)
      if(renderer.extensions.has('KHR_parallel_shader_compile'))return renderer.compileAsync(root,camera,scene)
      renderer.compile(root,camera,scene)
    }
    finally{renderer.setRenderTarget(previous)}
  }
  return {render,resize,prepareDistrict27}
}
