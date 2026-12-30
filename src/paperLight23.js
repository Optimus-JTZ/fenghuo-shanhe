import * as T from '../vendor/three.module.js'
// Small finite light source. Project the moving knuckles, finger pads and
// pencil from the actual lantern wick onto the two writing surfaces. Radii
// and penumbrae change with the hand's distance to each page.
const start=new T.Vector3(35.437,1.122,11.029)
const V=T.Vector3
const ray=new V(),p=new V(),u=new V(),v=new V()
const softGL=`
  uniform vec4 shadowStart23[15],shadowEnd23[15];
  uniform float inHand23;
  varying vec3 paperSite23;
  float graphiteVisibility23(){
    vec2 at=paperSite23.xz;
    float amount=0.;
    for(int i=0;i<15;i++){
       vec2 lo=shadowStart23[i].xy;
       vec2 span=shadowEnd23[i].xy-lo;
       float t=clamp(dot(at-lo,span)/max(dot(span,span),.0000001),0.,1.);
       vec2 data=mix(shadowStart23[i].zw,shadowEnd23[i].zw,t);
       float d=length(at-lo-t*span);
       float edge=max(.00039,data.y*1.6);
       float k=1.-smoothstep(max(.0,data.x-edge),data.x+edge,d);
       amount=max(amount,k*min(.96,data.x/max(.0001,data.y)));
    }
    return 1.-.77*amount*inHand23;
  }
`
export function relief23(){
 const a=Array.from({length:15},()=>new T.Vector4())
 const b=Array.from({length:15},()=>new T.Vector4())
 const ready={value:0},first={value:a},second={value:b}
 const mount=(mat)=>{
   mat.customProgramCacheKey=()=> 'paper-relief23'
   mat.onBeforeCompile=shader=>{
     shader.uniforms.shadowStart23=first;shader.uniforms.shadowEnd23=second;shader.uniforms.inHand23=ready
     shader.vertexShader='varying vec3 paperSite23;\n'+shader.vertexShader.replace('#include <project_vertex>',
       'paperSite23=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>')
     shader.fragmentShader=softGL+shader.fragmentShader
       .replace('#include <color_fragment>',`#include <color_fragment>
        float tooth23=fract(52.982*(fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));
        float fibre23=sin(3227.*paperSite23.x+sin(788.2*paperSite23.z))*.4+.614*sin(paperSite23.x*727.37+paperSite23.z*4141.);
        diffuseColor.rgb*=.981+.075*(tooth23-.5)+.023*clamp(fibre23,-1.,1.);
        float border23=min(min(vMapUv.x,vMapUv.y),min(1.-vMapUv.x,1.-vMapUv.y));
        diffuseColor.rgb*=.832+.168*smoothstep(.0,.025,border23);
       `)
       .replace('#include <opaque_fragment>',`if(inHand23>.5){
          float oc23=graphiteVisibility23();
          outgoingLight=outgoingLight*vec3(oc23,mix(.083,1.,oc23),mix(.19,1.,oc23));
        }
        #include <opaque_fragment>`)
   }
   return mat
 }
 const strokes=[
   [[39,-11,31],[27,-8,-3],.0244],[[40,-25,33],[31,-31,4],.0227],[[41,-26,33],[50,-26,59],.0223],
   [[39,1,29],[5,11,2],.0125],[[5,11,2],[-14,1,-16],.011], [[-14,1,-16],[-27,-15,-35],.0098],
   [[32,9,-9],[16,11,-42],.0091], [[16,11,-42],[0,1,-56],.0084],[[0,1,-56],[-14,-17,-54],.0072],
   [[30,-8,-10],[16,-12,-38],.0094],[[16,-12,-38],[-10,-31,-39],.0084],
   [[31,-27,-7],[0,-38,-34],.0094],[[32,-42,6],[4,-51,-17],.0074]
 ].map(([a,b,r])=>[new V(...a),new V(...b),r])
 const pen=new V(0,126.89,0),base=new V()
 function project(out,w,r){
    ray.subVectors(w,start)
    const k=Math.max(1,Math.min(2.8,(.9097-start.y)/Math.min(-.025,ray.y)))
    p.copy(start).addScaledVector(ray,k)
    out.set(p.x,p.z,r*k,.00034+.0297*(k-1))
 }
 const apply=(shown,hand,penMesh,tip,wrist)=>{
   ready.value=shown?1:0
   if(!shown)return
   hand.updateWorldMatrix(true,false)
   penMesh.updateWorldMatrix(false,false)
   for(let i=0;i<13;i++){
      const [s,t,r]=strokes[i]
      project(a[i],u.copy(s).applyMatrix4(hand.matrixWorld),r)
      project(b[i],v.copy(t).applyMatrix4(hand.matrixWorld),r)
   }
   project(a[13],tip,.00093)
   project(b[13],u.copy(pen).applyMatrix4(penMesh.matrixWorld),.0042)
   project(a[14],wrist,.029);project(b[14],base.copy(wrist).add(v.set(-.134,.043,-.062)),.048)
 }
 return {apply,mount}
}
