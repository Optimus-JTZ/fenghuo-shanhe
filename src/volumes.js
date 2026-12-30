import * as T from '../vendor/three.module.js'
import {rng} from './materials.js'

// Tileable three-dimensional density field. Samples move with the buoyant
// gases. Separate length scales describe the billows and their smaller curls.
function densityField(){
  const r=rng(524),n=80,grid=new Float32Array(n**3)
  for(const [s,gain] of [[5,.68],[10,.38],[20,.185],[40,.094],[80,.036]]){
    const a=new Float32Array(s*s*s)
    for(let i=0;i<a.length;i++)a[i]=r()-.5
    const axes=Array.from({length:n},(_,i)=>{
      const v=i*s/n,lo=Math.floor(v),f=v-lo
      return [lo,(lo+1)%s,f*f*(3-2*f)]
    })
    let k=0
    for(const [z,Z,fz] of axes)for(const [y,Y,fy] of axes){
      const a0=z*s*s+y*s,a1=z*s*s+Y*s,b0=Z*s*s+y*s,b1=Z*s*s+Y*s
      for(const [x,X,fx] of axes){
        const t=(a[a0+x]*(1-fx)+a[a0+X]*fx)*(1-fy)+(a[a1+x]*(1-fx)+a[a1+X]*fx)*fy
        const b=(a[b0+x]*(1-fx)+a[b0+X]*fx)*(1-fy)+(a[b1+x]*(1-fx)+a[b1+X]*fx)*fy
        grid[k++]+=(t*(1-fz)+b*fz)*gain
      }
    }
  }
  const data=new Uint8Array(grid.length)
  for(let i=0;i<grid.length;i++)data[i]=T.MathUtils.clamp((.5+grid[i])*255,0,255)
  const tex=new T.Data3DTexture(data,n,n,n)
  tex.format=T.RedFormat;tex.minFilter=tex.magFilter=T.LinearFilter
  tex.wrapS=tex.wrapT=tex.wrapR=T.RepeatWrapping
  tex.unpackAlignment=1;tex.needsUpdate=true
  return tex
}
export function smokeVolumes(fires,zbuffer,px,settings,layer){
  const geo=new T.BoxGeometry(1,1,1),plumes=[]
  // This layer is rendered before the weapon in the same MSAA framebuffer.
  // Supply the world's projection explicitly; the gun camera has a different
  // field of view, orientation and near plane.
  const worldVP={value:new T.Matrix4()},eye={value:new T.Vector3()},forward={value:new T.Vector3()}
  const clip={value:new T.Vector2()},frustum=new T.Frustum()
  const strata={value:29},clock={value:0},dark={value:0},field={value:densityField()}
  const vertexShader=`
    varying vec3 q;
    uniform mat4 worldVP;
    void main(){
      vec4 v=modelMatrix*vec4(position,1.);
      q=v.xyz;
      gl_Position=worldVP*v;
    }
  `
  const fragmentShader=`
    #include <packing>
    varying vec3 q;
    uniform highp sampler3D field;
    uniform sampler2D zbuffer;
    uniform vec2 px,clip;
    uniform vec3 loc,eye,forward;
    uniform float size,clock,dark,phase,strata,embers;
    float density(vec3 p){
      float h=p.y;
      // Only omit strata where even the upper bound of the normalized
      // density texture gives zero. Do not respace the marching lattice.
      if(h<=.24||h>=10.7||abs(p.z)>=3.55)return 0.;
      float t=phase;
      vec2 drift=vec2(.29*h+.18*sin(t+h),.15*sin(t*.81-h*.68));
      float rad=.61+.183*h;
      vec2 d=(p.xz-drift)/rad;
      float radial=dot(d,d)*.126;
      if(radial>=.84)return 0.;
      vec3 uv=p*.135+vec3(-.038*t,-.33*t,.013*t);
      float body=textureLod(field,uv,0.).r;
      if(body*.72+.28-radial<=.16)return 0.;
      float curl=textureLod(field,uv*2.15+vec3(body*.086,-clock*.059,.21),0.).r;
      float m=body*.72+curl*.28;
      float base=smoothstep(.24,1.42,h)*(1.-smoothstep(5.4,10.7,h));
      return base*smoothstep(.16,.69,m-radial)*(1.-smoothstep(2.2,3.55,abs(p.z)));
    }
    void main(){
      vec3 d=normalize(q-eye);
      vec3 O=(eye-loc)/size;
      vec3 lo=(vec3(-3.,0.,-3.6)-O)/d;
      vec3 hi=(vec3(6.9,10.8,3.6)-O)/d;
      vec3 a=min(lo,hi),b=max(lo,hi);
      float z=-perspectiveDepthToViewZ(texture2D(zbuffer,gl_FragCoord.xy*px).r,clip.x,clip.y);
      float endZ=z/(max(.04,dot(forward,d))*size);
      float nearD=max(0.,max(max(a.x,a.y),a.z));
      float farD=min(endZ,min(min(b.x,b.y),b.z));
      if(farD<=nearD)discard;
      float ds=(farD-nearD)/strata;
      vec3 j=fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));
      j+=dot(j,j.yzx+33.33);
      vec3 pos=O+d*(nearD+ds*(.38+.24*fract((j.x+j.y)*j.z)));
      vec4 outColor=vec4(0.);
      for(int i=0;i<29;i++){
        if(float(i)>=strata)break;
        float v=density(pos);
        if(v>.015){
          float lit=clamp(.47+1.45*(v-density(pos+vec3(-.26,.32,-.28))),0.,1.);
          vec3 col=mix(vec3(.022,.026,.034),vec3(.167,.144,.115),lit*lit);
          col*=1.-.71*dark;
          col+=vec3(1.,.205,.028)*exp(-max(0.,pos.y-1.1)*1.61)*embers;
          float inc=(1.-outColor.a)*(1.-exp(-ds*v*.84));
          outColor+=vec4(col,1.)*inc;
          if(outColor.a>.97)break;
        }
        pos+=d*ds;
      }
      if(outColor.a==0.)discard;
      gl_FragColor=outColor;
    }
  `
  for(let i=0;i<fires.length;i++){
    const [x,y,z,w]=fires[i],size=w*(i<2?.78:.92)
    const phase={value:0},embers={value:0}
    // Custom One / OneMinusSrcAlpha is the original premultiplied source-over.
    // Use the opaque queue so the entire background group precedes the hands.
    const mat=new T.ShaderMaterial({uniforms:{strata,clock,dark,field,px,zbuffer,phase,embers,worldVP,eye,forward,clip,
      size:{value:size},loc:{value:new T.Vector3(x,y,z)}},vertexShader,fragmentShader,
      side:T.BackSide,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
      depthWrite:false,depthTest:false,toneMapped:false})
    const mesh=new T.Mesh(geo,mat)
    mesh.scale.set(9.9*size,10.8*size,7.2*size);mesh.position.set(x+size*1.95,y+size*5.4,z)
    mesh.frustumCulled=false;mesh.visible=false;mesh.updateMatrix();mesh.matrixAutoUpdate=false
    const bounds=new T.Box3().setFromCenterAndSize(mesh.position,mesh.scale)
    plumes.push({mesh,bounds,phase,embers,seed:1.38*i})
    layer.add(mesh)
  }
  return (camera,t,night,room)=>{
    const dir=forward.value,origin=eye.value
    camera.getWorldDirection(dir);origin.setFromMatrixPosition(camera.matrixWorld)
    if(!room||settings.quality==='low'||dir.z>.28){
      for(const o of plumes)o.mesh.visible=false
      return
    }
    clip.value.set(camera.near,camera.far)
    worldVP.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(worldVP.value)
    strata.value=settings.quality==='steady'?17:29
    clock.value=t;dark.value=night?1:0
    for(const {mesh,bounds,phase,embers,seed} of plumes){
      mesh.visible=frustum.intersectsBox(bounds)
      if(!mesh.visible)continue
      // Preserve the original far-to-near sort of the transparent volumes.
      mesh.renderOrder=dir.dot(origin)-dir.dot(mesh.position)
      phase.value=t*.31+seed;embers.value=.38+.069*Math.sin(t*9+seed)
    }
  }
}
