import * as T from '../vendor/three.module.js'
// Local deformation fields use registered facial coordinates in mm. The
// same continuous function moves the skin, the tear line and the inside
// of the mouth. No sliding over the face texture at either aperture.
const shape=`
uniform vec4 tension19,expression19;
vec3 activate19(vec3 modelP){
  vec3 p=modelP*1000.;
  float face=smoothstep(5.,58.,p.z);
  if(face<=.001)return vec3(0.);
  float side=smoothstep(-12.,12.,p.x);
  vec2 a=vec2(abs(p.x),p.y);
  vec2 delta=a-vec2(29.,123.);
  float arch=exp(-dot(delta*vec2(.037,.079),delta*vec2(.037,.079)));
  float brow=mix(expression19.x,expression19.y,side);
  float root=exp(-dot((a-vec2(9.,122.))*vec2(.086,.071),(a-vec2(9.,122.))*vec2(.086,.071)));
  float bridge=exp(-dot((a-vec2(12.,76.))*vec2(.081,.091),(a-vec2(12.,76.))*vec2(.081,.091)));
  float malar=exp(-dot((a-vec2(36.,85.))*vec2(.039,.057),(a-vec2(36.,85.))*vec2(.039,.057)));
  float end=exp(-dot((a-vec2(22.,45.))*vec2(.068,.077),(a-vec2(22.,45.))*vec2(.068,.077)));
  float hinge=exp(-dot((a-vec2(36.,35.))*vec2(.043,.055),(a-vec2(36.,35.))*vec2(.043,.055)));
  float purse=exp(-dot((a-vec2(3.,46.))*vec2(.048,.094),(a-vec2(3.,46.))*vec2(.048,.094)));
  float lift=expression19.z*(.924+.092*side);
  float flare=tension19.x;
  vec3 shift=vec3(0.);
  shift.y+=arch*brow*3.72+root*(tension19.y*2.272-1.08*flare);
  shift.z+=arch*.74*brow+root*.617*tension19.y;
  shift.x=sign(p.x)*(1.37*end*lift-1.51*expression19.w*purse+.95*bridge*flare+.823*hinge*expression19.w);
  shift.y+=malar*(1.24*flare+.911*max(lift,0.))+bridge*1.23*flare;
  shift.y+=end*2.17*lift+hinge*.957*lift;
  shift.z+=purse*2.26*expression19.w+malar*(1.1*flare+.69*lift)+hinge*.83*expression19.w;
  return shift*face*.001;
}
`
export function expressionFields19(rig){
  const upper=rig.expression19=new T.Vector4(),lower=rig.tension19=new T.Vector4()
  for(const material of [rig.skin,rig.eyes,rig.mouth]){
    const key=material.customProgramCacheKey(),build=material.onBeforeCompile
    material.customProgramCacheKey=()=>key+'-mimetics-19'
    material.onBeforeCompile=function(shader,r){
      build.call(this,shader,r)
      shader.uniforms.expression19={value:upper}
      shader.uniforms.tension19={value:lower}
      shader.vertexShader=shape+shader.vertexShader.replace('#include <morphtarget_vertex>',
        '#include <morphtarget_vertex>\n transformed+='+ (material===rig.mouth?'step(-1.5,feature.z)*':'')+'activate19(position);')
      if(material===rig.eyes){
        shader.fragmentShader='uniform vec4 tension19;\n'+shader.fragmentShader
          .replace('float openPupil=2.27','float openPupil=2.06+.38*tension19.z+.157*tension19.x')
          .replace('float r=length(q),v=organ.z;',`float r=length(q),v=organ.z;
      float tear19=.15*tension19.x+.09*tension19.y;`)
          .replace('wet15*=.047','wet15*=tear19+.047')
      }
      if(material===rig.skin){
        shader.fragmentShader='uniform vec4 tension19;\n'+shader.fragmentShader
          .replace('float crease15=response15.z*','float crease15=(response15.z+.39*tension19.y+.31*tension19.x)*')
          .replace('float damp=dampFront*','float damp=(.83+.67*tension19.w)*dampFront*')
      }
    }
  }
  return rig
}
export function setExpression19(rig,action,input){
  if(!action){
    rig.expression19.setScalar(0);rig.tension19.setScalar(0);return
  }
  rig.expression19.set(action.browL,action.browR,action.pull,action.purse)
  rig.tension19.set(action.sneer,action.worry,input.night19?1:0,action.effort)
}
