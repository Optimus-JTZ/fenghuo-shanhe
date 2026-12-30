import {farmBelt29} from './villages29.js'
import {winterWood29} from './winterWood29.js'
import {prop19} from './set19.js'
import {footprint19} from './plots19.js'
import * as T from '../vendor/three.module.js'
import {palette,batches,texture,rng,gradient} from './materials.js'
import {details,scans} from './props.js'
import {grove16,weather16} from './land16.js'
import {installTools17} from './taier17Props.js'
import {makeCart16} from './cart16.js'

const P=Math.PI,H=P*.5,V=T.Vector3,{sin,cos,hypot,exp,abs,max,min}=Math
const sat=v=>min(1,max(v,0))
const names={huai18:'淮海 · 接運民站',huaiField18:'淮海 · 田間車轍',huaiVillage18:'淮海 · 撤運村口'}
// Frost settles first outside the wheel ruts. Both the normalised snow
// coverage and roof materials follow the chapter, including mid-save entry.
function roadbed(k){
  const {root,r,field,village,winter,put,m,chip,pick,box,tube}=k
  const geometry=new T.PlaneGeometry(137,126,352,302).rotateX(-H).translate(0,0,-9)
  const {position:p,uv}=geometry.attributes,C=new T.Color()
  const tint=new Float32Array(p.count*3)
  const holes=field?[[4.07,-2.81,1.69],[-13.47,-9,1.23],[11.7,-24,1.59],[-4.18,-16.1,1.1]]:
    village?[[-3.5,-4.1,1.04],[11.94,-21.6,1.12],[-12.1,-13.5,1.41]]:[[13.11,-24,1.17]]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),b=sin(x*.289+z*.309)+cos(z*.42-x*.176)+sin(x*.91-z*.46)
    const out=sat(max(abs(x)-28,z-26,-z-41)/25)
    const lane=abs(x-Math.round(x/8)*8)
    const centre=sat((lane-1.66)*.53)
    let y=-.019+.004*b+r(-.008,.007)+out*out*(2.3+.65*b)
    let tone=.83+.059*b+r(-.125,.125)
    if(field)y+=centre*(.021*sin(z*1.7)+.028*sin(6.7*x)+.046)
    for(const [u,v,w] of holes){
      const d=hypot((x-u)*.9,z-v)/w
      if(d>1.53)continue
      y+=.134*exp(-((d-.89)**2)*32)-.338*sat(1-d)
      tone*=.48+.52*sat(d)
    }
    p.setY(i,y);uv.setXY(i,x*.31+.018*b,-z*.31+r(-.019,.019))
    C.setHex(field?0xcfc3ae:village?0xb8b8b4:0xc7bba7).multiplyScalar(tone)
    tint.set([C.r,C.g,C.b],3*i)
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  geometry.computeVertexNormals()
  k.groundAt=(x,z)=>{
    const a=(x+68.5)*352/137,b=(z+72)*302/126,i=Math.floor(a),j=Math.floor(b)
    const u=a-i,v=b-j,idx=j*353+i
    const left=p.getY(idx+353),right=p.getY(idx+1)
    return u+v<1?p.getY(idx)*(1-u-v)+right*u+left*v:
      p.getY(idx+354)*(u+v-1)+right*(1-v)+left*(1-u)
  }
  const floor=new T.MeshStandardMaterial({map:scans.floor_Diffuse,normalMap:scans.floor_nor_gl,roughnessMap:scans.floor_Rough,
    vertexColors:true,normalScale:new T.Vector2(.84,.84),roughness:.94})
  floor.customProgramCacheKey=()=> 'wheelRuts18'+(field?'field':'lane')
  floor.onBeforeCompile=s=>{
    s.uniforms.weatherHuai=winter
    s.uniforms.huaiSoil={value:scans.rubble_Diffuse}
    s.vertexShader='varying vec3 hhSoil;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n hhSoil=position;')
    s.fragmentShader='varying vec3 hhSoil;uniform float weatherHuai;uniform sampler2D huaiSoil;\n'+s.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
        vec2 hp=hhSoil.xz;
        vec3 hDetail=texture2D(huaiSoil,hp*.58).rgb;
        vec3 hMud=texture2D(huaiSoil,mat2(.067,.029,-.031,.081)*hp).rgb;
        float trackX=mod(hp.x+4.+.17*sin(hp.y*.324)+.098*hMud.x,8.)-4.;
        float trackD=abs(trackX);
        float rut=1.-smoothstep(.014,.087,min(trackD,min(abs(trackX+.372+.1*sin(hp.y*.61)),abs(trackX-.433+.091*cos(hp.y*.427)))));
        float worn=1.-smoothstep(.73,2.67,trackD+hMud.r);
        float grain=dot(hDetail,vec3(.354,.52,.126));
        float wet=smoothstep(.11,.46,hMud.g+.13*rut+.34*worn-.73*hhSoil.y)*(1.-.5*grain);
        float band=.43*hMud.r+.17*grain+.18*(1.-worn)+.04*cos(hp.x*1.48+hp.y*1.97);
        float frost=smoothstep(.09,.37,band+.29*(weatherHuai-.57)-.119*rut-.16*worn)*weatherHuai;
        vec3 loam=diffuseColor.rgb*vec3(.81,.589,.378)*(.74+1.11*grain+hMud.r);
        loam*=1.-.54*wet-.33*rut;
        vec3 snow=vec3(.33,.385,.446)*(.68+grain*.78+.39*hMud);
        diffuseColor.rgb=mix(loam,snow,frost);
      `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(.117+roughnessFactor*(.87-.613*wet+.36*frost),.225,.966);`)
  }
  const obj=new T.Mesh(geometry,floor)
  obj.name='田垄 · 车辙与冻土';obj.receiveShadow=true;root.add(obj)
  for(const [u,v,w] of holes)for(let i=0;i<83;i++){
    const a=r(0,2*P),R=r(.72,1.27)*w,d=r(.039,.153)
    put(chip,m.rubble,u+cos(a)*R,.064,v+sin(a)*R,d,.54*d,d*1.14,a,r(0,2),.77,pick([0x836c58,0x725f4e,0x866a49]))
  }
  for(let i=0;i<1850;i++){
    const x=r(-19,19),z=r(-31,13),l=r(.04,.285)
    if(i%13===0)tube(m.gold,x,.013,z,.0067,.059,.0067,H,r(-P,P))
    else if(i%3)box(m.wood,x,.007,z,.007,.009,l,0,r(-P,P),0,pick([0xb6a884,0xaa8951,0x896e43]))
    else put(chip,m.rubble,x,.011,z,l*.243,l*.116,l*.29,r(0,1),l*125,.09,0x8b7963)
  }
}
// Lightweight, bounded imprint stream. Each sole deforms to the exact
// two terrain triangles under it. No footprint is stamped while airborne.
function footsteps(root,surface){
  const map=texture(96,192,(ctx,w,h)=>{
    const dirt=rng(19490109)
    ctx.fillStyle='#351f16ad'
    ctx.beginPath()
    ctx.moveTo(24,20);ctx.bezierCurveTo(33,1,77,4,80,38)
    ctx.bezierCurveTo(89,85,62,106,74,144)
    ctx.bezierCurveTo(83,196,18,193,21,146)
    ctx.bezierCurveTo(24,104,10,60,24,20);ctx.fill()
    ctx.clip()
    ctx.fillStyle='#261710bc'
    for(let j=0;j<15;j++){
      ctx.beginPath();ctx.moveTo(8,12*j+7);ctx.lineTo(74,12*j+1)
      ctx.lineWidth=4;ctx.strokeStyle='#30251aca';ctx.stroke()
    }
    for(let i=0;i<1494;i++){
      const x=dirt()*w,y=dirt()*h
      if(i%3)ctx.clearRect(x,y,dirt()*6,dirt()*3)
      else ctx.fillRect(x,y,dirt()*9,dirt()*3)
    }
  },false)
  const n=112,g=new T.BufferGeometry()
  const pos=new T.BufferAttribute(new Float32Array(n*27),3).setUsage(T.DynamicDrawUsage)
  const uv=[],indices=[]
  for(let i=0;i<n;i++)for(let j=0;j<3;j++)for(let x=0;x<3;x++){
    uv.push(x*.5,1-j*.5)
    if(j&&x){const t=i*9+j*3+x;indices.push(t-4,t-1,t-3,t-3,t-1,t)}
  }
  g.setAttribute('position',pos);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.setDrawRange(0,0)
  const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
  mat.forceSinglePass=true
  const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;mesh.name='车辙旁 · 脚印';root.add(mesh)
  let prior,ix=0,filled=0,u=0,v=0
  return event=>{
    const p=event?.p,run=event?.frontRun
    if(!p||!run)return
    const {x,z}=p.pos
    const dx=x-u,dz=z-v,d=hypot(dx,dz)
    if(run!==prior){
      ix=filled=0;g.setDrawRange(0,0);u=x;v=z;prior=run;return
    }
    if(!p.grounded||d>2){u=x;v=z;return}
    if(d<.68+.23*p.run-.28*p.crouch)return
    const a=dx/d,b=dz/d,side=ix%2?1:-1
    for(let j=0;j<3;j++)for(let k=0;k<3;k++){
      const W=(k-1)*.083*side+side*.118,L=(1-j)*.17-.235
      const X=x+a*L-b*W,Z=z+b*L+a*W
      pos.setXYZ(ix*9+j*3+k,X,surface(X,Z)+.007,Z)
    }
    u=x;v=z;pos.addUpdateRange(ix*27,27);pos.needsUpdate=true
    ix=(ix+1)%n;filled=min(n,filled+1);g.setDrawRange(0,filled*24)
  }
}
export function buildHuai18(root,place,add){
  if(!names[place])throw Error('Unknown Huaihai stop '+place)
  root.name=names[place]
  const field=place==='huaiField18',village=place==='huaiVillage18',depot=!field&&!village
  const seed=rng(field?19481215:village?19490106:19481106),r=(u=0,v=1)=>u+(v-u)*seed(),pick=a=>a[Math.floor(r()*a.length)]
  const batch=batches(root),{box,tube,put,flat}=batch,m=palette(),props=details(root,m,put)
  const clock={value:0},night={value:0},winter={value:.16},fires=[]
  const chip=new T.DodecahedronGeometry(),ball=new T.SphereGeometry(1,13,8)
  const axis=new V(),up=new V(0,1,0),angles=new T.Euler(),rot=new T.Quaternion()
  const wood=()=>pick([0x735238,0x936b4c,0x7a5443,0x7a5d44,0x71523a])
  const shadow=(x,z,w,d,y=.017)=>flat(m.ao,x,y,z,w,d,-H)
  function solid(x,z,w,d,h,b=0,kind='masonry'){
    const box=add(x,z,w,d,h,b)
    if(box)box.strike=kind
    return box
  }
  function shaft(mat,x,y,z,X,Y,Z,width,col=0xffffff,square=false){
    axis.set(X-x,Y-y,Z-z)
    const L=axis.length()
    if(!L)return
    angles.setFromQuaternion(rot.setFromUnitVectors(up,axis.normalize()))
    const draw=square?box:tube
    draw(mat,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,width,L,width,angles.x,angles.y,angles.z,col)
  }
  m.iron=new T.MeshStandardMaterial({map:scans.patina_Diffuse,normalMap:scans.patina_nor_gl,roughnessMap:scans.patina_Rough,metalness:.51,roughness:.9})
  m.dark=new T.MeshStandardMaterial({roughness:.82})
  m.bunting=new T.MeshLambertMaterial({side:T.DoubleSide,map:scans.twill_Diffuse})
  m.rubble=new T.MeshStandardMaterial({map:scans.rubble_Diffuse,normalMap:scans.rubble_nor_gl,roughness:.94})
  const signs=new Map()
  function sign(str,x,y,z,w,h,yaw=0){
    if(!signs.has(str)){
      const map=texture(640,152,(ctx,W,L)=>{
        ctx.fillStyle='#453629';ctx.fillRect(0,0,W,L)
        ctx.fillStyle='#d5be8e';ctx.fillRect(7,6,W-14,L-12)
        ctx.strokeStyle='#68462e';ctx.lineWidth=3;ctx.strokeRect(14,12,W-28,L-24)
        ctx.textAlign='center';ctx.textBaseline='middle'
        ctx.fillStyle='#30231b';ctx.font='bold 100px KaiTi, SimSun, serif'
        ;[...str].reverse().forEach((c,i)=>ctx.fillText(c,28+(i+.5)*(W-56)/str.length,L*.54))
        const p=rng(187)
        for(let i=0;i<1500;i++){
          ctx.fillStyle=i%3?'#160e053a':'#f0d9b95b';ctx.fillRect(p()*W,p()*L,1+p()**3*26,p()*2.7)
        }
      },false)
      signs.set(str,new T.MeshLambertMaterial({map}))
    }
    box(m.wood,x-.058*sin(yaw),y,z-.058*cos(yaw),w+.074,h+.064,.108,0,yaw,0,0x372418)
    flat(signs.get(str),x,y,z,w,h,0,yaw)
  }
  const k={id:'jiangqiao',root,r,pick,box,tube,flat,put,clock,night,m,wood,shaft,sign,solid,shadow,chip,ball,field,village,winter}
  installTools17(k)
  const {grassPatch,finishTrees}=grove16(k)
  const {tree,grow}=winterWood29(k)
  k.setback29=[]
  const {scatter,marks,blastWall,lamp,drape,pot,fence}=k
  roadbed(k)
  const step=footsteps(root,k.groundAt)
  const roofTint=new T.Color(),snow=new T.Color(0xc2c8c8),tile=new T.Color(0x625c56)
  const roof=m.wall.clone();roof.onBeforeCompile=m.wall.onBeforeCompile;roof.customProgramCacheKey=m.wall.customProgramCacheKey
  const windowMat=new T.MeshBasicMaterial({color:0xd49c5a})
  const halo=new T.MeshBasicMaterial({map:gradient([[0,'#ffb53d71'],[.47,'#ff9c4221'],[1,'#ffbf5500']]),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const reed=new T.CylinderGeometry(.42,1,1,17)
  const cone=new T.ConeGeometry(1,1,18)
  const half=new T.CylinderGeometry(1,1,1,8,1,true,-H,P)
  function rick(x,z,h=2.26,w=1.18){
    // Preserve the village's drawing sequence for later houses and signs.
    for(let i=0;i<170;i++){r();r();r()}
    const salt=sin(16.781*x-5.19*z)
    const key=salt>.091?'rick027':'rick127'
    const o=prop19(key)
    const b=abs(x)<20&&z> -32&&z<14?solid(x,z,w*1.69,w*1.69,h*.77,0,'timber'):null
    if(b){
      b.movable22=key
      root.userData.owner22=b
    }
    put(o.g,o.mat,x,(k.groundAt?.(x,z)||0)-.013,z,w*.868,h*.401,w*.862,0,salt*2.93,.026*salt,salt<-.5?0xc2b9a6:salt>.5?0xe8d69f:0xe4dfd0)
    delete root.userData.owner22
    if(!b)shadow(x,z,4*w,4*w)
  }
  function sand(x,z,n=3,rows=4){
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++)
      props.sack(x+(i+.5-n*.5)*.91+(j%2?.061:-.054),j*.22+.121,z+r(-.027,.027),.994,.242,r(-.041,.041),r(-.081,.081),r(-.046,.046),pick([0xcfb091,0xc9a36f,0xb6a385,0xe2c392]))
    solid(x,z,n*.92,.587,.22*rows+.041,0,'sandbag')
    shadow(x,z,n*1.44,1.75)
  }
  function crate(x,z,n=1,ammo=false){
    for(let i=0;i<n;i++){
      const y=.247+i*.48
      box(m.wood,x,y,z,1.07,.452,.692,0,0,0,ammo?0x7c8358:wood())
      for(const a of [-1,1]){
        box(m.wood,x,y+a*.191,z,1.116,.076,.736,0,0,0,0x76563b)
        box(m.iron,x+.41*a,y,z,.053,.482,.75,0,0,0,0x463d32)
        box(m.iron,x+.551*a,y,z,.043,.064,.291,0,0,0,0x473d35)
        for(const b of [-1,1])tube(m.metal,x+.41*a,y+.15*b,z+.382,.017,.019,.017,H)
      }
    }
    solid(x,z,1.12,.756,.48*n,0,'timber')
    shadow(x,z,2.1,1.61)
  }
  function eaves(x,y,z,w,d,far=false){
    const angle=.39,R=(d*.5+.35)/cos(angle),height=R*sin(angle)
    for(const s of [-1,1]){
      box(roof,x,y+height*.5,z+s*R*.5*cos(angle),w+.569,.112,R,angle*s)
      box(m.wood,x,y-.061,z+s*(d*.5+.307),w+.59,.124,.138,0,0,0,0x443326)
      if(!far){
        const n=Math.ceil(w/.266)
        for(let j=0;j<=n;j++){
          const X=x-w*.5+j*w/n
          put(half,roof,X,y+.093+height*.5,z+s*R*.5*cos(angle),.081,R,.081,H+s*angle,0,0,0xa99583)
          box(m.wood,X,y-.152,z+s*(d*.5+.23),.092,.104,.341,s*angle,0,0,0,wood())
        }
      }
    }
    box(m.grey,x,y+height+.107,z,w+.558,.232,.319,0,0,0,0xb4ada1)
    return height+y
  }
  // Gable prism with a real triangular end and staggered corner stones.
  const gable=new T.CylinderGeometry(1,1,1,3,1,false,0,2*P)
  gable.rotateZ(H);gable.rotateX(-H)
  function house(x,z,w,d,h,far=false){
    return footprint19(root,{x,z,w,d,h,style:'village',skip:far},()=>{
    const front=z+d*.5,tone=pick([0xc8b99e,0xb0a084,0xc3b5a9,0xe2d3ae,0xd2c6b7])
    if(far)return farmBelt29(k,gable,x,z,w,d,h,roof)
    box(m.plaster,x,h*.5,z,w,h,d,0,0,0,tone)
    box(m.grey,x,.343,z,w+.055,.711,d+.065,0,0,0,0xb0a69a)
    const rise=eaves(x,h,z,w,d,far)-h
    const gableH=rise-.34*Math.tan(.39)
    put(gable,m.plaster,x,h+gableH/3,z,w+.042,gableH/1.5,d/Math.sqrt(3),0,0,0,tone)
    for(const s of [-1,1]){
      shaft(m.wood,x+s*(w*.5+.048),h-.074,z-d*.5,x+s*(w*.5+.048),h-.074,z+d*.5,.137,0x473427,true)
      if(!far)for(let j=0;j<7;j++){
        const y=j*.34+.13
        box(m.grey,x+s*(w*.5-.064),y,front+.052,j%2?.321:.464,.31,.166,0,0,0,j%3?0xa6917d:0x877767)
      }
    }
    if(far){
      for(let j=-1;j<2;j++)box(m.wood,x+j*w*.28,h*.44,front+.027,.98,1.06,.064,0,0,0,0x33281d)
      return
    }
    solid(x,z,w,d,h)
    for(const s of [-1,1]){
      const X=x+w*.293*s
      box(m.grey,x+s*(w*.5-.13),h*.5,z,.302,h+.055,d+.16)
      box(m.wood,x+s*.321,1.02,front+.065,.628,2.046,.103,0,0,0,wood())
      for(let i=-2;i<=2;i++)box(m.wood,x+s*.321+.119*i,1.02,front+.124,.013,1.98,.018,0,0,0,0x231910)
      const mat=r()<.54?windowMat:m.dark
      box(mat,X,1.632,front+.035,1.27,1.19,.106,0,0,0,mat===windowMat?0xffdfb0:0x221d18)
      if(mat===windowMat)flat(halo,X,1.64,front+.241,2.83,2.73)
      for(let j=-3;j<=3;j++){
        box(m.wood,X+.218*j,1.63,front+.1,.042,1.26,.069,0,0,0,0x472e21)
        box(m.wood,X,1.63+.203*j,front+.112,1.33,.041,.066,0,0,0,0x462e20)
      }
      box(m.wood,X,1.01,front+.133,1.433,.099,.221,0,0,0,wood())
      marks(X,.823,front+.042,1.06,.143,0,5)
    }
    shadow(x,front,w*1.28,1.943)
    tube(m.grey,x-w*.334,h+.569,z,.217,2.234,.217)
    })
  }
  // A covered but traversable threshold. Neither beam nor hanging cloth
  // descends to the head-height envelope.
  function gate(x,z,width,label){
    for(const s of [-1,1]){
      const X=x+s*width*.5
      box(m.wood,X,1.87,z,.208,3.746,.217,0,0,0,wood())
      box(m.grey,X,.22,z,.392,.477,.399)
      shaft(m.wood,X,2.413,z,X-s*1.087,3.488,z,.119,wood(),true)
      solid(X,z,.393,.399,3.77)
      lamp(X-s*.551,2.714,z+.386,.43)
    }
    box(m.wood,x,3.49,z,width+.734,.256,.348,0,0,0,0x65422c)
    sign(label,x,3.41,z+.337,2.427,.589)
    eaves(x,3.78,z,width+.751,.904)
    solid(x,z,width,.92,4.36,3.16)
  }
  function cart(x,z,a=0){
    const site=root.userData.site19
    if(site){
      // Register one coherent movable body with the pre-existing cover
      // slot, including the bundles above the old bounding box.
      const b=solid(x,z,1.19+abs(sin(a))*.93,1.93,.978,0,'timber')
      const floor=k.groundAt(x,z)-.009
      const type=field&&x<0?null:village?'quiltload29':x>0?'ricepannier29':z<1?null:'cases29'
      const parts=['rim29','barrowframe29','stands29','grainflag29','homeflag29']
      if(type)parts.push(type)
      root.userData.owner22=b
      for(const key of parts){
        const m=prop19(key)
        put(m.g,m.mat,x,.447+floor,z,1,1,1,0,a,0,0xffffff)
      }
      delete root.userData.owner22
      ;(site.standing29??=[]).push({x,z,a,b,floor,type})
      shadow(x,z,2.31,3.574,floor+.033)
      return
    }
    const stop=new T.Group()
    stop.position.set(x,k.groundAt(x,z),z);stop.rotation.y=a;root.add(stop)
    const unit=makeCart16(stop)
    unit.show(0,0,0)
    const b=batches(stop)
    for(const s of [-1,1]){
      b.tube(m.bunting,.303*s,.756,-1.062,.046,.145,.046,H+.292,0,.111,0x9d2b1d)
      b.box(m.bunting,.326*s,.642,-1.09,.079,.291,.013,.19,.08,s*.32,0xc33625)
      b.box(m.plaster,.307*s,.778,-1.045,.136,.009,.189,.32,-.071,.152*s,0xd8c39b)
      b.box(m.bunting,.306*s,.717,-1.12,.071,.152,.016,.314,0,-s*.313,0x942219)
    }
    b.finish()
    solid(x,z,1.19+abs(sin(a))*.93,1.93,.978,0,'timber')
    shadow(x,z,2.23,3.46)
  }
  function post(x,z,h=5){
    tube(m.wood,x,h*.5,z,.111,h,.111,.012,0,0,0x574536)
    for(const j of [-1,1])box(m.wood,x,h-.43+j*.16,z,1.61,.094,.116,0,0,0,wood())
    for(const j of [-1,1])tube(m.plaster,x+j*.64,h-.144,z,.08,.204,.08)
    if(abs(x)<20&&z> -32&&z<13)solid(x,z,.267,.313,h,0,'timber')
  }
  const wireX=field?-11.9:village?18.32:18.81
  for(let z=-60;z<24;z+=14){
    post(wireX,z)
    if(z>=10)continue
    for(const j of [-1,1])for(let n=0;n<12;n++){
      const X=wireX+.64*j,u=n/12,v=(n+1)/12
      shaft(m.dark,X,4.88-2.41*u*(1-u),z+14*u,X,4.88-2.41*v*(1-v),z+14*v,.011,0x27231d)
    }
  }
  for(const side of [-1,1]){
    for(let j=0;j<8;j++){
      if(field&&j%3!==1)continue
      house(side*(23.3+r(-.51,.51)),12-j*6.76,r(5.55,6.39),r(4.71,5.62),r(2.88,3.53))
    }
    for(let j=-4;j<=4;j++)house(j*9.16,side<0?-43.2:22.34,r(5.71,8.12),r(3.94,5.48),r(2.71,4.05),true)
    for(let j=0;j<39;j++){
      const a=(j+r(0,.64))*P/39
      tree(side*(21+sin(a)*r(2,29)),cos(a)*r(23,55)-9,r(5.11,13.25),false,'dry')
    }
    for(let j=0;j<19;j++)tree(r(-38,38),side<0?r(-57,-36):r(17,34),r(4.91,10.37),false,'dry')
  }
  for(let j=0;j<36;j++){
    const X=pick([-1,1])*r(20,37),Z=r(-38,17)
    grassPatch(X,Z,6,7,r(.25,.97),77,'reeds')
  }
  for(const x of [-12,-4,4,12]){
    for(let z=-29;z<=10;z+=2.28){
      grassPatch(x+r(-.78,.68),z,1.87,2.34,field?r(.22,.6):r(.104,.331),field?37:11,'reeds')
    }
  }
  if(depot){
    gate(0,-7.8,7.4,'接運民站')
    for(const s of [-1,1]){
      const x=s*12.16
      for(const z of [-7.61,-1.47]){
        for(const X of [x-2.02,x+2.02]){
          box(m.wood,X,1.536,z,.211,3.09,.199,0,0,0,wood())
          solid(X,z,.227,.221,3.16,0,'timber')
        }
        box(m.wood,x,2.77,z,4.61,.24,.14,0,0,0,wood())
      }
      eaves(x,3.11,-4.54,4.6,6.87)
      sign(s<0?'修車棚':'糧秣站',x,2.59,-1.19,1.88,.492)
      if(s<0){cart(x,-4.1,.207);crate(x,-6.23,2);pot(x-1.27,-2,1.21)}
      else{sand(x,-2.12,3,7);sand(x,-2.74,3,6);crate(x-.31,-6.7,3)}
      drape(x,2.87,-7.61,4.03,1.22,0,0x7b664b,true)
      sand(s*4.12,-15.9)
      house(s*12.08,-24,4.1,5.71,3.24)
      rick(s*4,-26,3.482,1.556)
      tree(s*18.18,-10,7.5)
      solid(s*18.18,-10,.381,.413,6,0,'timber')
    }
    cart(-4.37,7.13,P)
    const board=texture(512,364,(ctx,w,h)=>{
      ctx.fillStyle='#ae956e';ctx.fillRect(0,0,w,h)
      ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.fillStyle='#35271c';ctx.font='bold 57px KaiTi,SimSun,serif'
      ctx.fillText('冊 名 運 轉',w*.5,45)
      ctx.fillStyle='#614235'
      for(let i=1;i<=7;i++)ctx.fillRect(9,i*46+22,w-18,2)
      ctx.font='bold 27px KaiTi,SimSun,serif'
      ;['回程','擔架','糧車','民站'].forEach((c,i)=>{
        const x=13+i*121
        ctx.fillRect(x,69,2,h-85)
        ctx.fillText(c,x+59,91)
        for(let j=0;j<5;j++)ctx.fillText(['正','正正','正一','正正正','正二'][(i*2+j)%5],x+59,137+j*46)
      })
      ctx.fillRect(w-17,69,2,h-85)
      ctx.strokeStyle='#852d1f';ctx.lineWidth=4;ctx.strokeRect(351,273,105,62)
    },false)
    const register=new T.MeshLambertMaterial({map:board})
    box(m.wood,3.68,1.594,3.46,1.664,1.203,.076,0,0,0,0x5b402d)
    flat(register,3.68,1.594,3.501,1.55,1.105)
    for(const s of [-1,1])box(m.wood,3.68+s*.77,.576,3.45,.08,1.14,.12,0,0,0,0x6d4b2d)
    solid(3.68,3.46,1.673,.16,2.19,0,'timber')
    shadow(3.68,3.46,2.58,1.34)
    cart(12.18,8.77,.39)
    table(-4.11,2.86)
    sign('茶水站',-4.11,2.31,2.776,1.43,.369)
    box(m.wood,-4.11,1.16,2.71,.084,2.43,.091,0,0,0,wood())
    fires.push({x:15,y:0,z:-37,w:2.14})
  }else if(field){
    for(const s of [-1,1]){
      for(let i=0;i<4;i++)rick(s*4+r(-.37,.37),-25.41+8.37*i,r(1.54,2.79),r(.83,1.354))
      for(let j=0;j<5;j++){
        const z=-27.87+8.9*j,x=s*18.58
        tree(x,z,r(5.57,9.83))
        solid(x,z,.438,.438,6,0,'timber')
      }
      sand(s*12.21,-14.39)
      sand(s*4.18,-5.09,3,3)
      rick(s*12.17,6.9,2.28)
      blastWall(s*12.36,-22.71,3.68,1.19)
      scatter(s*12.23,-23.02,3.17,1.382)
      for(let j=0;j<17;j++)grassPatch(s*18.97,r(-27,13),4,4,.91,57,'reeds')
    }
    cart(4.51,3.14,.38)
    cart(-12.21,3.85,-1.56)
    fires.push({x:-11.56,y:0,z:-24.13,w:1.01},{x:14,y:0,z:-36,w:2.67})
  }else{
    gate(0,-18.23,7.6,'張家莊')
    for(const s of [-1,1]){
      house(12*s,-17.91,4.05,6.06,3.11)
      house(4*s,-25.22,4.48,5.74,3.42)
      house(12*s,3.22,4.29,5.37,3.19)
      tree(4*s,-11.32,7.51)
      solid(4*s,-11.32,.397,.397,7,0,'timber')
      blastWall(4*s,-3.24,3.96,2.66)
      scatter(4*s,-2.82,3.67,2.68,76,true)
      lamp(s*12,2.38,-14.49,.459)
      fence(12*s,-10.87,3.57,1.05,0,true)
      sand(12*s,-22.71,3,5)
      drape(12*s,2.84,6.16,2.211,1.9,0,s<0?0x735633:0x786956,true)
      pot(s*10.74,6.935,1.27)
    }
    cart(4.21,3.57,P-.34)
    table(-4.14,5.92)
    fires.push({x:-12.46,y:3.18,z:-15.05,w:1.41},{x:12.1,y:0,z:-24.36,w:.91})
  }
  function table(x,z){
    for(const a of [-1,1])for(const b of [-1,1])box(m.wood,x+.83*a,.419,z+.328*b,.102,.84,.104,0,0,0,wood())
    for(const j of [-1,0,1])box(m.wood,x,.88,z+j*.272,2.17,.091,.26,0,0,0,wood())
    for(let i=0;i<6;i++){
      const X=x-.79+i*.212
      tube(m.plaster,X,1.002,z+.204,.071,.152,.071)
      tube(m.iron,X,1.082,z+.204,.074,.016,.074)
      tube(m.dark,X,1.091,z+.204,.067,.004,.067,0,0,0,0x352821)
    }
    props.place('lantern',x+.62,.927,z,.899)
    solid(x,z,2.174,.812,.925,0,'timber');shadow(x,z,3.55,1.944)
  }
  crate(4,9,2,true)
  props.place('case',4.194,.974,9,.78)
  props.place('lantern',3.68,.974,8.902,.784)
  sign('彈藥',4,1.237,8.75,1.119,.347)
  for(const s of [-1,1])box(m.wood,4+s*.459,.65,8.69,.071,1.33,.092,0,0,0,wood())
  grow();finishTrees();weather16(k,fires)
  const flurry=root.children.find(o=>o.name==='沿线 · 余烬')
  batch.finish()
  const home=new V(0,1.62,10)
  props.update(home,'steady')
  return (t,cam=home,event)=>{
    clock.value=t;night.value=event?.night?1:0
    const chapter=event?.frontRun?.chapter??0
    winter.value=chapter>=7?.96:chapter>=4?.39:.13
    if(flurry)flurry.visible=chapter>=7
    roof.color.copy(roofTint.copy(tile).lerp(snow,winter.value))
    windowMat.color.setHex(event?.night?0xe79c51:0x94653c)
    if(!root.userData.site29Tracks)step(event)
    props.update(cam,'steady')
  }
}
