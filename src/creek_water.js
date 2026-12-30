import * as T from '../vendor/three.module.js'

// A separate reflected camera only sees the shore and the sky. The low
// quality fallback evaluates a broken row of quay lights analytically.
export function creekWater(world, group, riverside, uniforms, y,levels=[]){
  const mirror=new T.PerspectiveCamera(),target=new T.WebGLRenderTarget(1,1)
  const reflectScene=new T.Scene()
  reflectScene.background=new T.Color()
  reflectScene.children.push(riverside)
  if(world.userData.sky) reflectScene.children.push(world.userData.sky)
  const project=new T.Matrix4(),clip=new T.Plane(),q=new T.Vector4(),eq=new T.Vector4()
  const bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
  const dir=new T.Vector3(),last=new T.Vector3(),lastQ=new T.Quaternion()
  let stamp=-1,fov=0,lastDark=false,lastTide=0
  const useMirror={value:0},reflected={value:null}
  const mat=new T.ShaderMaterial({
    uniforms:{...uniforms,mirrorVP:{value:project},useMirror,reflected},
    vertexShader:`
      varying vec3 vWorld;
      varying vec4 lookup;
      uniform mat4 mirrorVP;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        vWorld=p.xyz;lookup=mirrorVP*p;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 vWorld;
      varying vec4 lookup;
      uniform float uClock,uNight,useMirror;
      uniform vec3 tugOffset,bankShift;
      uniform sampler2D reflected;
      float hash(vec2 p){
        vec3 t=fract(p.xyx*vec3(.103,.107,.097));
        t+=dot(t,t.yzx+33.33);return fract((t.x+t.y)*t.z);
      }
      float wobble(vec2 p){
        vec2 q=fract(p);q=q*q*(3.-q*2.);
        vec2 i=floor(p);
        return mix(mix(hash(i),hash(i+vec2(1,0)),q.x),mix(hash(i+vec2(0,1)),hash(i+1.),q.x),q.y);
      }
      void main(){
        vec2 p=vWorld.xz-bankShift.xz;
        vec2 eye=cameraPosition.xz-bankShift.xz;
        vec3 v=normalize(cameraPosition-vWorld);
        float t=uClock;
        float a=wobble(p*vec2(.66,3.9)+vec2(t*.38,t*.61));
        float b=wobble(p*vec2(1.93,9.48)+vec2(.38*t,-.87*t));
        float c=wobble(p*vec2(4.,17.1)-vec2(t*.4,t*1.61));
        float swell=sin(p.y*3.2+.57*t+a*2.9);
        float ripple=(a*1.5+b*.91+c*.62-1.515)+swell*.12;
        vec2 perturb=vec2(.013*(b-c)+swell*.002,.031*ripple);
        float dist=length(cameraPosition-vWorld);
        vec3 n=normalize(vec3(.06*(b-a),1.,.127*ripple));
        float grazing=pow(1.-clamp(dot(n,v),0.,1.),3.);
        vec3 sky=mix(vec3(.61,.66,.71),vec3(.044,.075,.125),uNight);
        vec3 base=mix(vec3(.031,.059,.054),vec3(.004,.012,.021),uNight);
        float berth=1.-smoothstep(2.,13.,74.-p.y);
        float quay=(1.-smoothstep(.18,1.7,abs(mod(p.x+2.*ripple+5.,10.)-5.)));
        // Without the extra mirrored draw, align the streaks with lamps on
        // the opposite bank. Project into the observer's azimuth so they
        // narrow with distance, and attenuate broken highlights near shore.
        float bankX=eye.x+(p.x-eye.x)*(72.5-eye.y)/max(p.y-eye.y,.2);
        float beam=bankX+3.3*ripple+1.1*(b-c);
        float lamp=floor((beam+5.)*.1);
        float azimuth=abs(beam-10.*lamp);
        float lampFade=(.38+.62*hash(vec2(lamp,11.)))*(1.-step(.5,smoothstep(2.,3.,lamp)*(1.-smoothstep(4.,5.,lamp))));
        float mask=(1.-smoothstep(.1,2.45,azimuth))*smoothstep(32.,48.,p.y)*(1.-smoothstep(63.,71.,p.y));
        float line=mask*lampFade*smoothstep(.37,.83,b+.34*(c-.52));
        vec3 reflectedColor=sky*(.29+.13*a+.19*ripple)+vec3(.56,.284,.081)*line*uNight;
        if(useMirror>.5 && lookup.w>0.){
          vec2 uv=lookup.xy/lookup.w;
          float valid=smoothstep(.0,.04,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
          uv+=perturb*min(1.12,33./dist);
          vec3 col=texture2D(reflected,uv).rgb*.52;
          col+=texture2D(reflected,uv+vec2(.00091,.002)).rgb*.24;
          col+=texture2D(reflected,uv-vec2(.00091,.002)).rgb*.24;
          reflectedColor=mix(reflectedColor,col,valid);
        }
        vec3 color=base*(.85+.25*b)+reflectedColor*(.34+.53*grazing);
        float shade=mix(.33,1.,smoothstep(26.,36.,p.y))*mix(1.,.40,berth);
        shade*=mix(.50,1.,smoothstep(6.,12.,abs(p.x-32.)));
        color*=shade;
        color+=step(.91,c)*vec3(.13,.14,.13)*(1.-uNight)*smoothstep(.0,.77,b);
        float streak=(.22+.74*step(.58,a))*(.15+step(.51,b))*quay;
        color+=vec3(.37,.179,.038)*streak*uNight*(.04+.96*smoothstep(37.,70.,p.y));
        // Two diverging wakes and a churned strip trail the moving propeller.
        vec2 boat=tugOffset.xy-p;
        float aft=boat.x-5.9;
        float f=abs(boat.y+.19*ripple);
        float wave=abs(f-(1.13+.212*aft+.273*sin(1.46*aft-t*3.)));
        float turbulence=(1.-smoothstep(.12,.84,wave))*.67+(.15+.48*step(.6,c))*(1.-smoothstep(.6,2.2,f));
        float froth=turbulence*smoothstep(-1.1,1.29,aft)*(1.-smoothstep(3.,21.,aft))*(.12+.81*b)*tugOffset.z;
        color+=mix(vec3(.24,.27,.29),vec3(.072,.098,.129),uNight)*froth;
        vec2 lampDelta=p-vec2(-2.72,35.13);
        float litRange=max(0.,min(1.,(35.13-p.y)/7.));
        float side=abs(lampDelta.x+(eye.x+2.72)*lampDelta.y/max(.5,35.13-eye.y)+ripple*.52);
        color+=vec3(.52,.255,.052)*(1.-smoothstep(.02,.48,side))*smoothstep(.38,.76,b)*uNight*(1.-litRange)*step(p.y,35.13);
        float foam=1.-smoothstep(.28,1.7,abs(p.y-27.-a*.48));
        color+=vec3(.095,.107,.11)*foam*(.18+c)*mix(1.,.11,uNight);
        color=mix(color,mix(vec3(.263,.29,.285),vec3(.023,.041,.066),uNight),smoothstep(17.,110.,dist)*.87);
        gl_FragColor=vec4(color,1.);
      }`
  })
  const plane=new T.Mesh(new T.PlaneGeometry(286,54).rotateX(-Math.PI/2),mat)
  plane.position.set(0,y,50);plane.name='苏州河 · 水流'
  group.add(plane)
  return (time,dark,quality,renderer,camera)=>{
    useMirror.value=0
    if(!renderer||!camera||quality==='low'||!group.visible)return
    camera.getWorldDirection(dir)
    const tide=y+group.position.y
    if(dir.z<.06||dir.y>.61||camera.position.z-group.position.z<(world.userData.place==='roof'?6:13.4))return
    const high=quality==='high'||quality==='path'
    const width=Math.min(high?1088:656,Math.ceil(renderer.domElement.width*(high?.5:.435)))
    const height=Math.ceil(width/camera.aspect)
    const dirty=width!==target.width||height!==target.height||tide!==lastTide
    // Lookup coordinates reproject the last mirror image in world space.
    // Small changes of view do not warrant drawing the entire bank at 60 Hz.
    if(!dirty&&lastDark===dark&&stamp>=0&&time>=stamp&&time-stamp<(high?.08:.116)&&last.distanceToSquared(camera.position)<.204&&lastQ.angleTo(camera.quaternion)<.126&&Math.abs(camera.fov-fov)<2.2){
      useMirror.value=1;return
    }
    const original=renderer.getRenderTarget()
    if(dirty)target.setSize(width,height)
    last.copy(camera.position);lastQ.copy(camera.quaternion);fov=camera.fov;stamp=time;lastDark=dark
    mirror.position.copy(camera.position)
    group.updateMatrixWorld(true)
    lastTide=tide
    mirror.position.y=2*tide-mirror.position.y
    mirror.up.set(0,1,0).applyQuaternion(camera.quaternion);mirror.up.y*=-1
    dir.y*=-1;mirror.lookAt(dir.add(mirror.position));mirror.updateMatrixWorld()
    mirror.projectionMatrix.copy(camera.projectionMatrix)
    clip.setComponents(0,1,0,-tide-.005).applyMatrix4(mirror.matrixWorldInverse)
    eq.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant)
    const e=mirror.projectionMatrix.elements
    q.set((Math.sign(eq.x)+e[8])/e[0],(Math.sign(eq.y)+e[9])/e[5],-1,(1+e[10])/e[14])
    eq.multiplyScalar(2/eq.dot(q))
    e[2]=eq.x;e[6]=eq.y;e[10]=eq.z+1;e[14]=eq.w
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    project.copy(bias).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse)
    reflectScene.background.set(dark?0x172637:0xc1b8ac)
    const old=renderer.shadowMap.needsUpdate
    renderer.shadowMap.needsUpdate=false
    try{
      for(const d of levels)d.g.setDrawRange(0,d.near)
      renderer.setRenderTarget(target);renderer.clear();renderer.render(reflectScene,mirror)
      reflected.value=target.texture;useMirror.value=1
    }finally{
      for(const d of levels)d.g.setDrawRange(0,d.main)
      renderer.setRenderTarget(original);renderer.shadowMap.needsUpdate=old
    }
  }
}
