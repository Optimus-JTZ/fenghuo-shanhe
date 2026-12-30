import * as T from '../vendor/three.module.js'

// A local shadow cube for the short-lived fireball. Rasterize just the
// angular bounds of each current collision solid once per blast. Each texel
// holds distance along the major axis, in metres, not a projected z value.
const N=96, W=N*3
const inv=new Float32Array(N)
for(let i=0;i<N;i++)inv[i]=N/(2*i+1-N)
function raster(depth,lo,hi,k,f){
  const x=(k+1)%3,y=(k+2)%3
  const near=Math.max(.035,f?-hi[k]:lo[k]),far=f?-lo[k]:hi[k]
  if(far<near||near>52||lo[x]>far||lo[y]>far||hi[x]<-far||hi[y]<-far)return
  const x0=Math.max(0,Math.floor(N*.5*(1+lo[x]/(lo[x]<0?near:far))))
  const x1=Math.min(N,Math.ceil(N*.5*(1+hi[x]/(hi[x]>0?near:far))))
  const y0=Math.max(0,Math.floor(N*.5*(1+lo[y]/(lo[y]<0?near:far))))
  const y1=Math.min(N,Math.ceil(N*.5*(1+hi[y]/(hi[y]>0?near:far))))
  for(let j=y0;j<y1;j++){
    const a=inv[j]*lo[y],b=inv[j]*hi[y],start=Math.max(near,Math.min(a,b)),end=Math.min(far,Math.max(a,b))
    if(start>end)continue
    const offset=k*N+W*(j+f*N)
    for(let i=x0;i<x1;i++){
      const c=inv[i]*lo[x],d=inv[i]*hi[x],z=Math.max(start,Math.min(c,d))
      if(z<depth[offset+i]&&z<=Math.min(end,Math.max(c,d)))depth[offset+i]=z
    }
  }
}

export const shockUniforms=`
uniform highp sampler2D shockDepth;
uniform vec4 shockOrigin;
uniform vec3 shockTint;
float shadow11(vec3 d){
  vec3 a=abs(d),q=d;
  float face=0.;
  if(a.y>a.x && a.y>=a.z){q=d.yzx;face=1.;}
  else if(a.z>a.x && a.z>a.y){q=d.zxy;face=2.;}
  float dist=max(abs(q.x),.001);
  vec2 pixel=(q.yz/dist*.5+.5)*${N}.-.5;
  vec2 base=floor(pixel),f=fract(pixel);
  vec2 off=vec2(face,step(q.x,0.))*${N}.+.5;
  vec2 nearUV=(clamp(base,0.,${N-1}.)+off)/vec2(${W}.,${2*N}.);
  vec2 farUV=(clamp(base+1.,0.,${N-1}.)+off)/vec2(${W}.,${2*N}.);
  vec4 range=vec4(textureLod(shockDepth,nearUV,0.).r,textureLod(shockDepth,vec2(farUV.x,nearUV.y),0.).r,
                  textureLod(shockDepth,vec2(nearUV.x,farUV.y),0.).r,textureLod(shockDepth,farUV,0.).r);
  float bias=.046+.009*dist;
  vec4 vis=smoothstep(vec4(dist-2.2*bias),vec4(dist-.62*bias),range);
  return mix(mix(vis.r,vis.g,f.x),mix(vis.b,vis.a,f.x),f.y);
}
`
export const shockLighting=`
  #if defined(RE_Direct) && defined(RE_IndirectDiffuse)
    if(shockOrigin.w>.0005){
      vec3 fromFlash=giPos-shockOrigin.xyz;
      float radius2=dot(fromFlash,fromFlash);
      if(radius2<2704.){
        float visibility=shadow11(fromFlash+giN*.065);
        float energy=shockOrigin.w*(1.-smoothstep(1200.,2704.,radius2))/(9.+radius2);
        vec3 incident=shockTint*energy;
        directLight.direction=mat3(viewMatrix)*(-fromFlash*inversesqrt(.001+radius2));
        directLight.color=incident*visibility;
        directLight.visible=true;
        RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
        // A much weaker, broad warm lobe remains behind obstructions.
        float opening=mix(1.,.18+.82*giFlux.a,giWeight);
        irradiance+=incident*vec3(1.,.68,.43)*(.064*visibility+.045*opening)*mix(1.,giVis.a,giWeight);
      }
    }
  #endif
`
export function shock11(scene,hands){
  const depth=new Float32Array(N*W*2),tex=new T.DataTexture(depth,W,N*2,T.RedFormat,T.FloatType)
  tex.needsUpdate=true
  const origin=new T.Vector4(0,0,0,0),tint=new T.Color(),lamp=new T.PointLight(0xffffff,0,4,2)
  hands.add(lamp)
  const lo=[],hi=[],delta=new T.Vector3(),source=new T.Vector3()
  let strength=0,age=0
  function fire(p,power=1){
    const energy=Math.min(2,power)*495
    if(energy<origin.w||energy<=0)return
    strength=energy;age=0;source.copy(p);source.y+=.69*Math.min(power,1.25)
    origin.set(source.x,source.y,source.z,strength)
    depth.fill(60)
    for(const b of scene.userData.traceGeometry.boxes){
      if(b.disabled||b.rayOnly||b.isEmpty()||b.containsPoint(source)||b.distanceToPoint(source)>52)continue
      delta.subVectors(b.min,source).toArray(lo)
      delta.subVectors(b.max,source).toArray(hi)
      for(let k=0;k<3;k++){raster(depth,lo,hi,k,0);raster(depth,lo,hi,k,1)}
    }
    tex.needsUpdate=true
  }
  scene.userData.shockLight=fire
  function update(dt,camera,draw){
    if(!strength)return
    // Preserve ignition on a slow frame, then cool into a broader red glow.
    if(draw){
      const t=Math.max(0,age-.021)
      origin.w=strength*(.76*Math.exp(-20*t)+.24*Math.exp(-5.5*t))
      const hot=Math.exp(-11*t)
      tint.setRGB(1,.23+.44*hot,.046+.275*hot)
      delta.subVectors(camera.position,source)
      const dist2=delta.lengthSq()
      const a=Math.abs(delta.x),b=Math.abs(delta.y),c=Math.abs(delta.z)
      const k=b>a&&b>=c?1:c>a&&c>b?2:0
      const d=delta.getComponent(k),r=Math.max(.001,Math.abs(d))
      const coord=h=>Math.min(N-1,Math.max(0,(N*.5*(1+delta.getComponent((k+h)%3)/r))|0))
      const z=depth[k*N+coord(1)+W*(coord(2)+(d<0?N:0))]
      lamp.position.copy(delta).negate().transformDirection(camera.matrixWorldInverse).multiplyScalar(1.75)
      lamp.position.z-=.38
      lamp.color.copy(tint)
      lamp.intensity=origin.w*2.92*(r<z+.12?1:.035)/(9+dist2)
    }
    age+=dt
    if(age>1.25)reset()
  }
  function reset(){origin.w=strength=lamp.intensity=0}
  return {uniforms:{shockDepth:{value:tex},shockOrigin:{value:origin},shockTint:{value:tint}},fire,update,reset}
}
