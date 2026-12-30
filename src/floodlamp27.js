import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {gradient} from './materials.js'
const {min,max,sqrt,round,sin,cos,atan2,hypot,abs,PI}=Math
const V=T.Vector3
const SAMPLE=new V()
export function lightContact27(mast,end,body,eye,open){
  // Intersect the same oblique, elliptical cone at two heights on the
  // actor. A stone wall protects both samples. Intact glass transmits light.
  for(const dip of [.012,.374]){
    const h=eye-dip
    const t=(mast.y-h)/(mast.y-end.y)
    if(t<=.01||t>1.016)continue
    const dx=body.x-(mast.x+(end.x-mast.x)*t),dz=body.z-(mast.z+(end.z-mast.z)*t)
    if(dx*dx/(3.91*3.91)+dz*dz/(5.8*5.8)>t*t)continue
    if(open(mast,SAMPLE.set(body.x,h,body.z)))return true
  }
  return false
}
// A projected lattice follows the moving pool. A grid point is visible
// only if the actual wall-and-debris ray reaches it. Cache by world point,
// and discard all visibility on a geometry revision, not on camera motion.
function hotspot27(g,mast,end){
  const L=22,D=30,h=.433
  const geo=new T.PlaneGeometry(L*h,D*h,L,D).rotateX(-PI/2)
  const {position,uv}=geo.attributes
  const visibility=new T.BufferAttribute(new Float32Array(position.count*3),3)
  geo.setAttribute('color',visibility)
  const pool=new T.Mesh(geo,new T.MeshBasicMaterial({
    color:0xf9e2af,vertexColors:true,map:gradient([[0,'#ffffffe8'],[.43,'#fff8d6d6'],[.78,'#f7e5af75'],[1,'#f7e4ce00']]),
    blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.725}))
  pool.frustumCulled=false
  const states=new Int8Array(97*97),height=new Float32Array(states.length)
  let U=NaN,W=NaN,site=null,version=-1
  const test=new V()
  const update=()=>{
    const next=g.scene.userData.district19
    if(!next)return
    const x=round(end.x/h),z=round(end.z/h)
    const stamp=next.damage.revision
    if(next!==site||version!==stamp){
      site=next;version=stamp;states.fill(0);U=W=NaN
    }
    const recalc=x!==U||z!==W
    U=x;W=z
    for(let j=0,i=0;j<=D;j++)for(let k=0;k<=L;k++,i++){
      const u=x+k-L/2,v=z+j-D/2
      const d=u+48+97*(v+48),a=u*h,b=v*h
      if(recalc){
        if(!states[d]){
          const y=(site.y27?.(a,b)||0)+.027
          height[d]=y
          states[d]=g.sight(mast,test.set(a,y+.037,b))?1:-1
        }
        position.setXYZ(i,a,height[d],b)
        const light=states[d]>0?1.:0.
        visibility.setXYZ(i,light,light,light)
      }
      uv.setXY(i,.5+(a-end.x)/8.18,.5+(b-end.z)/12.22)
    }
    uv.needsUpdate=true
    if(recalc){position.needsUpdate=true;visibility.needsUpdate=true}
  }
  return {pool,update}
}
function shaft27(mast,end){
  const clock={value:0}
  const shader=new T.ShaderMaterial({
    uniforms:{source27:{value:mast},tip27:{value:end},phase27:clock},
    transparent:true,side:T.BackSide,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform vec3 source27,tip27;varying vec3 exit27;
      void main(){
        float t=.5-position.y;
        exit27=mix(source27,tip27,t)+vec3(position.x*mix(.593,4.27,t),0.,position.z*mix(.593,6.33,t));
        gl_Position=projectionMatrix*viewMatrix*vec4(exit27,1.);
      }`,
    fragmentShader:`uniform vec3 source27,tip27;uniform float phase27;varying vec3 exit27;
      void main(){
        vec3 travel=exit27-cameraPosition;
        float farEnd=length(travel);
        vec3 v=travel/max(.001,farEnd);
        vec3 beam=tip27-source27;
        float m=abs(dot(v,normalize(beam)));
        float span=min(farEnd,12.+24.*pow(m,8.));
        float density=0.;
        float salt=fract(52.982*fract(.06711*gl_FragCoord.x+.00584*gl_FragCoord.y));
        float stepSize=span/12.;
        for(int i=0;i<12;i++){
          vec3 hit=exit27-v*stepSize*(float(i)+.2+.614*salt);
          float a=(hit.y-source27.y)/beam.y;
          if(a<0.||a>1.)continue;
          vec2 d=(hit-source27-a*beam).xz/mix(vec2(.57),vec2(4.27,6.33),a);
          float f=dot(d,d);
          float mist=.83+.123*sin(dot(hit.xz,vec2(.82,.536))+phase27*1.6)
                         +.061*cos(hit.z*1.746-hit.y+phase27*.951);
          density+=mist*(1.-smoothstep(.048,1.,f))*mix(.69,1.149,a)*smoothstep(.0,.12,a);
        }
        float light=min(.221,.011*stepSize*density);
        gl_FragColor=vec4(.926,.838,.67,light);
      }`})
  const beam=new T.Mesh(new T.CylinderGeometry(1,1,1,60,1,false),shader)
  beam.frustumCulled=false
  return {beam,clock}
}
export function floodlamp27(g){
  const mast=new V(),end=new V(),ray=new V()
  const frame=new T.Group(),sweep=new T.Group(),turn=new T.Group(),lamp=new T.Group()
  frame.name='探照灯 · 灯架';sweep.name='探照灯 · 扫光'
  g.scene.add(frame,sweep)
  const {beam,clock}=shaft27(mast,end)
  const {pool,update}=hotspot27(g,mast,end)
  pool.material.map.wrapS=pool.material.map.wrapT=T.ClampToEdgeWrapping
  sweep.add(beam,pool)
  const put=(key,root)=>{
    const m=prop19(key+'27'),o=new T.Mesh(m.g,m.mat)
    o.name=m.label;o.receiveShadow=true;o.castShadow=true
    root.add(o)
  }
  put('towerlight',frame);put('cradle',turn);put('projector',lamp)
  frame.add(turn);turn.add(lamp);turn.position.y=11.041
  const lens=new T.Mesh(new T.CircleGeometry(.559,48),new T.MeshBasicMaterial({color:new T.Color(4.72,4.41,3.111),toneMapped:false}))
  lens.position.z=.538
  const flare=new T.Sprite(new T.SpriteMaterial({map:gradient([[0,'#fff6deef'],[.24,'#fff0d678'],[1,'#ffe9cf00']]),
    blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
  flare.position.z=.641;flare.scale.set(3.27,3.27,1)
  lamp.add(lens,flare)
  function hide(){frame.visible=sweep.visible=flare.visible=lens.visible=false}
  function place(visible,active){
    hide()
    const site=g.scene.userData.district19
    if(!visible||!site)return
    const shore=site.place==='coast22'||site.place==='jiangqiao'
    const z=shore?-32.391:site.area.bounds[2]-2.693
    const x=site.place==='coast22'?16.583:site.place==='jiangqiao'?-7.472:
      site.place==='railFort18'?-8.224:site.place==='riverbank24'?-8.793:7.616
    frame.position.set(x,-.103,z)
    mast.copy(frame.position);mast.y+=turn.position.y
    frame.visible=true;sweep.visible=lens.visible=flare.visible=active
    aim(0)
  }
  function aim(t){
    clock.value=t
    end.set(12.5*sin(t*.72+.14),.032,2+7.9*sin(.54*t+.9))
    ray.subVectors(end,mast)
    turn.rotation.y=atan2(ray.x,ray.z)
    lamp.rotation.x=atan2(-ray.y,hypot(ray.x,ray.z))
    if(sweep.visible)update()
  }
  hide()
  g.scene.userData.floodlamp27={frame,sweep,mast,end,turn,lamp}
  return {mast,place,aim,hide,sweep,exposed:p=>lightContact27(mast,end,p.pos,p.pos.y,g.sight)}
}
