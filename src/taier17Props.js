import * as T from '../vendor/three.module.js'
import {texture,gradient} from './materials.js'

const P=Math.PI,H=P/2,{abs,min,max,cos,sin}=Math
const clay=[0x945b42,0x9a5730,0xbc6a40,0xad7354,0x733f31,0xbb7a5c,0xb57849]
const ash=[0x7e7c73,0x8b887c,0x918471,0x777671,0x625f54,0xb08e76]
export function installTools17(k){
  const {root,m,clock,night,box,tube,put,flat,shadow,solid,chip,ball,shaft,r,pick,sign,wood}=k
  const time=clock
  // The ash brick and timber tints are authored in sRGB. Lift only the
  // stained wood and brick response under deep overhanging eaves.
  m.wood.color.multiplyScalar(1.52)
  m.brick.color.multiplyScalar(1.26)
  // Charcoal fired blue-brick and aged mortar. Repeat in metre space.
  const wall=m.brick.clone()
  wall.color.setHex(0xd3cfc2)
  wall.customProgramCacheKey=()=> 'brick17-ash'
  wall.onBeforeCompile=shader=>{
    m.brick.onBeforeCompile(shader)
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      float grey17=dot(diffuseColor.rgb,vec3(.269,.609,.122));
      diffuseColor.rgb=mix(diffuseColor.rgb,grey17*vec3(.93,1.,1.074),.83);
    `)
  }
  m.grey=wall
  const brick=()=>pick(ash),silt=()=>pick(clay)
  const pots=new T.LatheGeometry([[.008,.004],[.196,.004],[.212,.115],[.279,.272],[.243,.433],[.175,.502],[.169,.527],[.208,.546],[.209,.582],[.181,.591],[.147,.584],[.154,.554],[.14,.486],[.104,.364],[.006,.333]].map(p=>new T.Vector2(...p)),24)
  const ring=new T.TorusGeometry(1,.114,8,22)
  const lint=new T.MeshBasicMaterial({map:gradient([[0,'#ffe48b9c'],[.234,'#fab5555d'],[1,'#c33b1a00']]),blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide})
  const chips=texture(128,128,(g,w,h)=>{
    g.fillStyle='#060307aa'
    g.beginPath()
    for(let j=0;j<73;j++){
      const a=j*.08607,b=43+cos(a*12)*4+cos(22*a)*7+sin(7*a)*5
      g.lineTo(w*.5+cos(a)*b,h*.5+sin(a)*b)
    }
    g.closePath();g.fill()
    g.strokeStyle='#d8aa83ad';g.lineWidth=3;g.stroke()
    g.beginPath();g.fillStyle='#201510f0';g.ellipse(64,65,27,32,.293,0,P*2);g.fill()
    g.fillStyle='#030303';g.beginPath();g.ellipse(64,65,16,18,0,0,P*2);g.fill()
  },false)
  const chipsMat=new T.MeshLambertMaterial({map:chips,color:0x978371,transparent:true,depthWrite:false})
  // Small impressed surname mark shared by the kiln and gate chapters.
  const stamp=new T.MeshLambertMaterial({map:texture(144,144,(g,w,h)=>{
    g.fillStyle='#773d25';g.fillRect(0,0,w,h)
    g.strokeStyle='#60311c';g.lineWidth=7;g.strokeRect(8,9,123,127)
    g.translate(w*.45,h*.53);g.rotate(-.118)
    g.textBaseline='middle';g.textAlign='center';g.font='bold 114px KaiTi,SimSun,serif'
    g.fillStyle='#c48954';g.fillText('宋',2,4)
    g.fillStyle='#331d0f';g.fillText('宋',0,0)
  },false)})
  function song(x,y,z,yaw=0){
    const s=sin(yaw),c=cos(yaw)
    box(m.brick,x,y,z,.338,.179,.191,0,yaw,0,0xad7451)
    flat(stamp,x+.098*s,y,z+.098*c,.129,.132,0,yaw)
  }
  function marks(x,y,z,w,h,ang=0,n=14){
    const d=sin(ang),e=cos(ang)
    const X=r(-.25,.25)*w,Y=r(-.16,.16)*h
    for(let j=0;j<n;j++){
      const a=j%3?r(-w*.5,w*.5):X+r(-.24,.21),b=j%3?r(-h*.5,h*.5):Y+r(-.23,.18)
      const W=r(.052,.141)*(j%11?1:2.45)
      flat(chipsMat,x+a*e+.009*d,y+b,z-a*d+.009*e,W,W*r(.6,1.32),0,ang)
    }
  }
  function scatter(x,z,w,d,n=53,cut=false){
    const material=cut?m.brick:m.rubble
    shadow(x,z,w*1.48,d*1.47,.026)
    for(let j=0;j<n;j++){
      const a=r(-P,P),R=Math.sqrt(r()),X=x+w*.5*R*cos(a),Z=z+d*.5*R*sin(a)
      const B=r(.008,.161)*(1.2-.43*R)
      if(j%4){
        put(chip,material,X,B*.243,Z,B*1.28,B*.77,B*.84,.36,a,r(-.8,.8),cut?silt():brick())
      }else{
        box(material,X,B*.377,Z,B*2.47,B*.926,B*1.283,r(-.37,.55),a,.197,cut?silt():brick())
      }
    }
    for(let j=0;j<5;j++)box(m.wood,x+r(-.36,.32)*w,.05,z+r(-.22,.24)*d,.1,.043,r(.4,1.554),r(-.075,.081),r(-P,P),.076,0x42332c)
  }
  function pot(x,z,S=1,y=0){
    put(pots,m.dark,x,y,z,S,S,S,0,r(0,P*2),0,pick([0x55433b,0x61332c,0x544b37,0x714622]))
    tube(m.dark,x,y+S*.483,z,.135*S,.022,.135*S,0,0,0,0x1c1412)
    for(const l of [-1,1])put(ring,m.iron,x+.22*S*l,y+.453*S,z,.054*S,.046*S,.064*S,0,H,0,0x684b33)
    shadow(x,z,.98*S,.98*S,y+.018)
  }
  function fence(x,z,w,height,ang=0,fallen=false){
    const c=cos(ang),s=sin(ang),n=Math.max(3,Math.floor(w/.2))
    for(const sign of [-1,1]){
      box(m.wood,x,y(height*sign*.27),z,w,.087,.089,0,ang,0,0x312318)
      box(m.wood,x+sign*c*(w*.47),height*.49,z-sign*s*(w*.47),.125,height+.092,.14,0,ang,0,0x594532)
    }
    for(let j=0;j<n;j++){
      if(fallen&&j%5===0)continue
      const delta=w*((j+.5)/n-.5),h=height*r(fallen?.47:.85,1.024)
      box(m.wood,x+delta*c+.064*s,h*.5,z-delta*s+.064*c,w/n*r(.82,.96),h,.044,0,ang,r(-.069,.069),wood())
      for(let a=-1;a<2;a+=2)if(h>y(height*a*.27))
        put(ball,m.iron,x+delta*c+.096*s,y(height*a*.27),z-delta*s+.096*c,.014,.014,.014,0,0,0,0x251e17)
    }
    solid(x,z,abs(c)*w+.148,abs(s)*w+.148,height*.904,0,'timber')
    function y(h){return height*.48+h}
  }
  function blastWall(x,z,w,h,ang=0,red=false){
    const c=cos(ang),s=sin(ang),mat=red?m.brick:m.grey
    const n=Math.max(4,Math.round(w/.344)),u=w/n
    const focal=r(.31,.76)
    for(let i=0;i<n;i++){
      const f=(i+.5)/n
      const layer=Math.max(1,Math.round(h/.144*(1-.88*Math.exp(-((f-focal)**2)*21)+.08*Math.sin(i*1.63)+r(-.08,.08))))
      const dx=u*(i+.5-n*.5)
      for(let j=0;j<layer;j++){
        const jx=dx+(j%2?-.08:.08)
        box(mat,x+jx*c,.073+j*.144,z-jx*s,u-.01,.137,.341,0,ang,r(-.017,.017),red?silt():brick())
      }
      if(layer>=6&&i%2===1)marks(x+dx*c+.18*s,.072*layer,z-dx*s+.18*c,.132,.071*layer,ang,3)
      solid(x+dx*c,z-dx*s,abs(c)*u+.36*abs(s),abs(s)*u+.36*abs(c),.144*layer)
      for(let j=0;j<4;j++){
        const d=r(-.8,.85)
        put(chip,m.rubble,x+dx*c+d*s,.053,z-dx*s+d*c,r(.045,.172),.076,r(.072,.256),r(0,1),dx,r(-.8,.83),brick())
      }
    }

    shadow(x,z,w*abs(c)+1.5,w*abs(s)+1.6)
  }
  function lamp(x,y,z,size=.42){
    const s=size
    put(ball,m.dark,x,y,z,.49*s,.67*s,.49*s,0,0,0,0x89261c)
    for(const i of [-1,1]){
      tube(m.iron,x,y+i*s*.598,z,.298*s,.183*s,.298*s,0,0,0,0x372d20)
      tube(m.iron,x,y+i*s*.33,z,.451*s,.043*s,.451*s,0,0,0,0x4c2b1f)
    }
    tube(m.bunting,x,y-.833*s,z,.07*s,.415*s,.064*s,0,0,0,0x853921)
    for(let j=0;j<6;j++){
      const a=j*P/3
      shaft(m.dark,x+.451*s*sin(a),y-.34*s,z+.451*s*cos(a),x+.451*s*sin(a),y+.34*s,z+.451*s*cos(a),.018*s,0x4e2719)
    }
    shaft(m.iron,x,y+s*.5,z,x,y+s*1.425,z,.014,0x332116)
    flat(lint,x,y,z+s*.5,s*1.93,s*1.93)
    flat(lint,x+s*.5,y,z,s*1.93,s*1.93,0,H)
  }
  function drape(x,y,z,w,h,angle,col=0x7d3220,damaged=false){
    const pos=[],indices=[],uv=[],strength=[],c=cos(angle),s=sin(angle)
    const nx=24,ny=10
    for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
      const f=i/nx,a=j/ny,dx=w*(f-.5),rag=damaged?sin(37*i)*.096+(i%7===2?.206:0):.013*cos(i*3.63)
      const b=a*(.055*cos(f*21)+.084*cos(f*45)+.024*sin(f*227))+.044*a*a
      const point=pos.length/3
      pos.push(x+c*dx+s*b,y-(h+rag)*a-.064*sin(f*P)*a,z-s*dx+c*b)
      uv.push(f,1-a);strength.push(a**2)
      if(i&&j)indices.push(point-ny-2,point-1,point,point-ny-2,point,point-ny-1)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setAttribute('sway17',new T.Float32BufferAttribute(strength,1));geo.setIndex(indices);geo.computeVertexNormals()
    const material=m.bunting.clone();material.color.setHex(col)
    material.onBeforeCompile=shader=>{
      shader.uniforms.taier17clock=time
      shader.vertexShader='attribute float sway17;uniform float taier17clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        transformed.z+=sway17*.073*sin(3.31*taier17clock+position.x*3.62+position.z*.694);
        transformed.x+=sway17*.049*sin(3.134*taier17clock+position.z*2.531);
      `)
    }
    material.customProgramCacheKey=()=> 'taier17cloth'
    const obj=new T.Mesh(geo,material)
    obj.castShadow=obj.receiveShadow=true;obj.name='风动 · 残帘';root.add(obj)
  }
  Object.assign(k,{marks,scatter,brick,silt,pot,fence,blastWall,lamp,drape,song})
}
