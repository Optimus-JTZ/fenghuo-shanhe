import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
const {min,max,abs,hypot,sin,cos,PI}=Math
const windswept=new Set(['jiangqiao','huai18','huaiField18','huaiVillage18','west22','hai22','handover22'])
export function coatGround29(site,m){
  if(!windswept.has(site.place))return
  const run=m.onBeforeCompile
  const cover=site.frost29??={value:site.place==='jiangqiao'?.831:.719}
  m.customProgramCacheKey=()=> 'fallow-ruts29'
  m.onBeforeCompile=function(s,driver){
    run.call(this,s,driver)
    s.uniforms.rime29={value:scans.rime29_Diffuse}
    s.uniforms.freeze29=cover
    s.fragmentShader='uniform sampler2D rime29;uniform float freeze29;\n'+s.fragmentShader
      .replace('float frost27=climate27.z*',`
        vec3 crust29=texture2D(rime29,roadUV27*.53+.17*wave27.gb).rgb;
        vec3 flurry29=texture2D(rime29,u22.yx*vec2(.049,.151)+dust27.rg*.216).rgb;
        float thaw29=smoothstep(.17,.95,dot(crust29*flurry29,vec3(.299,.622,.158)));
        float frost27=freeze29*`)
      .replace('old27=mix(old27,vec3(.88,.906,.939)*(.49+.19*grit+.153*low27+.132*knocked27),frost27);',`
        float leeward29=clamp(.87+.272*thaw29-.346*bound27-.476*shade27.g+.141*shade27.r-.216*rim27,0.,1.);
        float cover29=clamp(frost27*(.53+.497*leeward29+.49*thaw29),.0,.971);
        vec3 white29=crust29*vec3(.839,.898,.996)*(.47+.279*low27+.152*grit+.21*knocked27);
        old27=mix(old27,white29,cover29);
      `)
      .replace('float height27=.0092*','float height27=.0123*cover29*(.38*thaw29+grit27(crust29))+.0092*')
  }
}
// A finite footprint buffer per active location. The vertices follow the
// actual cratered ground. Only space traversed by a grounded actor is marked.
export function trails29(site){
  if(!windswept.has(site.place))return
  const N=324,cols=4,rows=6,vert=cols*rows
  const g=new T.BufferGeometry(),ids=[],uv=[]
  for(let k=0;k<N;k++)for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    uv.push(i/(cols-1),1-j/(rows-1))
    const p=k*vert+j*cols+i
    if(j&&i)ids.push(p-cols-1,p-cols,p,p-cols-1,p,p-1)
  }
  const pos=new T.BufferAttribute(new Float32Array(N*vert*3),3).setUsage(T.DynamicDrawUsage)
  const lifetime=new T.BufferAttribute(new Float32Array(N*vert*3),3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('position',pos);g.setAttribute('age29',lifetime)
  g.setIndex(ids);g.setDrawRange(0,0)
  const clock={value:0},night={value:0}
  const m=new T.ShaderMaterial({uniforms:{clock29:clock,freeze29:site.frost29,night29:night},transparent:true,depthWrite:false,
    side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    vertexShader:`
      varying vec2 shoe29;
      varying vec3 press29;
      attribute vec3 age29;
      uniform float clock29;
      void main(){
        shoe29=uv;
        press29=vec3(max(0.,clock29-age29.x),age29.yz);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 shoe29;
      varying vec3 press29;
      uniform float freeze29,night29;
      void main(){
        vec2 p=shoe29*2.-1.;
        float foot=press29.y;
        p.x*=foot;
        float fleck=fract(sin(dot(floor(p*vec2(43.,71.)),vec2(51.231,69.329))+press29.z)*15198.531);
        float drift=sin(p.y*42.+p.x*3.)*.013+.028*(fleck-.5);
        float ball=length((p-vec2(-.036,.331))*vec2(1.38,1.816));
        float tip=length((p-vec2(-.099,.542))*vec2(1.587,2.908));
        float arch=length((p-vec2(.166,-.127))*vec2(2.01,2.212));
        float heel=length((p-vec2(.011,-.581))*vec2(1.644,3.513));
        float d=min(min(ball,tip),min(arch,heel))+drift;
        float fade=(1.-smoothstep(53.,102.,press29.x))*(.61+.35*freeze29);
        if(d>1.15||fade<.002)discard;
        float groove=1.-smoothstep(.036,.127,abs(fract((p.y+.054*abs(p.x))*7.43)-.5));
        float face=smoothstep(.84,1.,d);
        vec3 base=mix(vec3(.128,.086,.061),vec3(.073,.103,.132),freeze29);
        vec3 color=mix(base*(.73+.76*groove+.386*fleck),vec3(.83,.837,.869),face*(.633-.36*p.x));
        float f=fade*(1.-smoothstep(1.,1.142,d))*(.697-.38*face+.131*fleck);
        gl_FragColor=vec4(color*mix(1.,.147,night29),f);
      }`})
  m.forceSinglePass=true
  const mesh=new T.Mesh(g,m);mesh.name='脚印 · 冻土';mesh.frustumCulled=false;mesh.renderOrder=1;mesh.visible=false
  site.root.add(mesh)
  const history=new WeakMap(),stats={count:0,player:0,neighbors:0,skipped:0}
  site.root.userData.site29Tracks=true
  site.trails29=stats
  let head=0,used=0,time=0,epoch=0,begin=0
  function actor(a,valid,first=false){
    if(!a?.pos)return
    const {x,z}=a.pos
    let h=history.get(a)
    if(!h){h={x,z,f:1,j:0,stamp:epoch};history.set(a,h);return}
    const dx=x-h.x,dz=z-h.z,d=hypot(dx,dz)
    if(!valid||h.stamp!==epoch||d>2.37){
      h.x=x;h.z=z;h.j=0;h.stamp=epoch;return
    }
    const pitch=first?.68+.198*(a.run||0)-.26*(a.crouch||0):.67+.081*sin(1.6*h.j)
    if(d<pitch)return
    h.x=x;h.z=z;h.f=-h.f;h.j++
    const c=dx/d,s=dz/d,side=h.f
    const X=x-.082*c-.109*side*s,Z=z-.082*s+.109*side*c
    if(site.locate(X,Z,1.147)||site.y27(X,Z)<-.184){stats.skipped++;return}
    const angle=side*(.058+.04*sin(3.21*h.j))
    const u=c*cos(angle)-s*sin(angle),v=s*cos(angle)+c*sin(angle)
    const w=first?.182:.176+.011*cos(h.j),l=first?.343:.326+.023*sin(h.j*.65)
    const k=head*vert
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=(i/(cols-1)-.5)*w,b=(.5-j/(rows-1))*l
      const px=X+u*b-v*a,pz=Z+v*b+u*a
      const p=k+j*cols+i
      pos.setXYZ(p,px,site.y27(px,pz)+.0033,pz)
      lifetime.setXYZ(p,time,side,h.j*1.081)
    }
    head=(head+1)%N;used=min(N,used+1);begin=time
    stats.count++
    if(first)stats.player++;else stats.neighbors++
    for(const a of [pos,lifetime]){a.addUpdateRange(3*k,3*vert);a.needsUpdate=true}
    g.setDrawRange(0,used*(cols-1)*(rows-1)*6)
  }
  let session=null
  return (t,event)=>{
    const chapter=event?.frontRun?.chapter||0
    if(site.place.startsWith('huai'))site.frost29.value=chapter>=7?.951:chapter>=4?.421:.129
    if(!event?.p)return
    if(t<time||session!==event.stats&&t<.811){
      head=used=0;epoch++;g.setDrawRange(0,0)
    }
    time=clock.value=t;session=event.stats
    night.value=event.night?1:0
    const p=event.p
    actor(p,p.grounded&&abs(p.foot||0)<.14,true)
    const data=site.root.parent?.userData,cast=data?.garrisonActors
    if(cast)for(const rows of [cast.friends,cast.foes])for(const a of rows)actor(a,a.live&&a.root.visible&&abs(a.pos.y)<.176)
    if(data?.company27)for(const a of data.company27)actor(a,!a.post&&a.model?.root.visible&&abs(a.pos.y)<.16)
    mesh.visible=!!used&&time-begin<102
  }
}
