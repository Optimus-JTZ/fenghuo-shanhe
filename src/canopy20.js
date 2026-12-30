import * as T from '../vendor/three.module.js'
import {scans} from './props.js'

const V=T.Vector3,M=T.Matrix4,Q=T.Quaternion
const {abs,cos,sin,sqrt,PI,max,min}=Math
const models=new Map(),up=new V(0,1,0),sc=new V(),v=new V(),q=new Q()
export function branch20(name){
  if(models.has(name))return models.get(name)
  const {metadata,start,raw}=scans.grove20
  const [off,n,ib,nn]=metadata[name]
  const g=new T.BufferGeometry()
  const buf=new T.InterleavedBuffer(new Float32Array(raw,start+off,n*12),12)
  for(const [key,offset] of [['position',0],['normal',3],['color',6],['twig20',9]])
    g.setAttribute(key,new T.InterleavedBufferAttribute(buf,3,offset))
  g.setIndex(new T.BufferAttribute(new Uint32Array(raw,start+ib,nn),1))
  g.computeBoundingBox();g.computeBoundingSphere()
  g.boundingSphere.radius+=.199
  g.boundingBox.expandByScalar(.199)
  models.set(name,g)
  return g
}
function material20(clock){
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.896,metalness:.017})
  const shadow=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
  const deform=s=>{
    s.uniforms.rustle20=clock
    s.vertexShader='attribute vec3 twig20;uniform float rustle20;varying vec4 edges20;varying vec3 wood20v;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vec3 pt20=(instanceMatrix*vec4(position,1.)).xyz;
        float flow20=.59*sin(rustle20*2.1+dot(pt20.xz,vec2(.49,.621)))+
           .28*sin(rustle20*3.38+pt20.x*.826-pt20.z*.713+pt20.y*.723);
        float curl20=sin(dot(position,vec3(7.48,3.46,5.17))+rustle20*6.107+pt20.y*.245);
        float bend20=twig20.x*(.083*flow20+.013*curl20*twig20.y);
        vec3 drift20=vec3(bend20,.014*twig20.y*curl20,bend20*.704);
        vec3 s20=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        transformed+=vec3(dot(instanceMatrix[0].xyz,drift20),dot(instanceMatrix[1].xyz,drift20),dot(instanceMatrix[2].xyz,drift20))/max(vec3(.0001),s20*s20);
        edges20=vec4(twig20,flow20);
        wood20v=position;
      `)
  }
  shadow.onBeforeCompile=deform;shadow.customProgramCacheKey=()=> 'twigs20-depth'
  m.customProgramCacheKey=()=> 'twigs20-bark'
  m.onBeforeCompile=s=>{
    deform(s)
    s.uniforms.bark20={value:scans.wood_Diffuse}
    s.fragmentShader='varying vec4 edges20;varying vec3 wood20v;uniform sampler2D bark20;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        if(edges20.z>.129){
          vec2 grainUV=vec2(atan(wood20v.z,wood20v.x)*.684,wood20v.y*.414);
          vec3 grain20=texture2D(bark20,grainUV.yx*vec2(1.53,1.87)).rgb;
          float ridges20=texture2D(bark20,grainUV.yx*vec2(3.21,4.74)+vec2(.092,.153)).g;
          float pore20=.636+.248*sin(grain20.g*33.+ridges20*27.)+.135*cos(grain20.r*21.+ridges20*29.);
          diffuseColor.rgb*=.39+min(vec3(1.28),grain20*3.41)+.43*pore20;
        }
      `).replace('#include <opaque_fragment>',`
        float paper20=edges20.y*clamp(1.-abs(dot(normal,normalize(vViewPosition))),.0,1.);
        outgoingLight+=diffuseColor.rgb*vec3(.29,.31,.083)*paper20;
        #include <opaque_fragment>
      `)
  }
  return {m,shadow}
}
export function arbor20(root,clock){
  if(!scans.grove20)return null
  const {m,shadow}=material20(clock||{value:0})
  const layers=new Map(),spin=new Q()
  const poplar=[0xcbbd8b,0xbfc498,0xeee4b6,0xebdfa9,0xc4cb8d,0xd9dc96]
  let sequence=0
  const key=(x,y,z)=>Math.abs((Math.sin(x*868.43+z*71.75+y*16.234)*13841.38)%1)
  function put(tag,top,quat,scale,ink=0xd8d5bc){
    if(!layers.has(tag))layers.set(tag,[])
    const pos=new V(...top)
    layers.get(tag).push([new M().compose(pos,quat,scale),new T.Color(ink),root.userData.tree21])
  }
  function canopy(x,y,z,w,h,d,count,type='poplar'){
    const flip=key(x,y,z),choice=(flip*3)|0
    const willow=type==='willow'
    const variant=(willow?'willow':'poplar')+choice+(count>100?'N':'F')
    const c=poplar[(key(y,z,x)*poplar.length)|0]
    q.setFromAxisAngle(up,2*PI*key(y,x,z))
    sc.set(1.28*w,h*(willow?.973:1.045),1.23*d)
    put(variant,[x,y,z],q,sc,c)
    if(!willow&&count>=162&&flip>.63){
      spin.setFromEuler(new T.Euler(.218,flip*2*PI,-.435))
      put('poplar'+((choice+1)%3)+'F',[x+.067*w,y-.121*h,z],spin,sc.multiplyScalar(.949),0xeadcb6)
    }
  }
  function trunk(a,b,radius){
    const dir=v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const y=dir.length()/4.57,w=radius/.183
    q.setFromUnitVectors(up,dir.normalize())
    spin.setFromAxisAngle(up,key(...a)*6.28)
    q.multiply(spin)
    put('root'+(sequence++%3),a,q,sc.set(w,y,w),0xf6efe4)
  }
  function twig(from,to,length){
    const dir=v.set(to[0]-from[0],to[1]-from[1],to[2]-from[2])
    q.setFromUnitVectors(up,dir.normalize())
    spin.setFromAxisAngle(up,key(...from)*6.28)
    q.multiply(spin)
    put('twig'+(sequence++%3),to,q,sc.setScalar(length),0xdad3c6)
  }
  function finish(){
    for(const [id,items] of layers){
      const geo=branch20(id)
      const o=new T.InstancedMesh(geo,m,items.length)
      o.name='枝干与叶脉 · '+id;o.castShadow=o.receiveShadow=true
      o.customDepthMaterial=shadow
      for(let i=0;i<items.length;i++){
        o.setMatrixAt(i,items[i][0]);o.setColorAt(i,items[i][1])
        const tree=items[i][2]
        if(tree)tree.tips.push({matrix:items[i][0],mesh:o,i,tag:id})
      }
      o.computeBoundingSphere()
      root.add(o)
    }
    layers.clear()
  }
  return {trunk,canopy,twig,finish}
}
