import * as T from '../vendor/three.module.js'
import {paper24,shape24} from './drop24.js'
import {lampShadow24,scratch24} from './glow24.js'
import {scans} from './props.js'
import {prop19} from './set19.js'
import {safeStop22} from './stations22.js'
const {cos,sin,hypot,abs,PI,max,min}=Math,V=T.Vector3,box=new T.BoxGeometry(),plane=new T.PlaneGeometry()
const plain=(color,roughness=.81,metalness=.05)=>new T.MeshStandardMaterial({color,roughness,metalness})
function part24(root,name,x=0,y=0,z=0,yaw=0){
 const a=prop19(name),mesh=shape24(root,a.g,a.mat,x-a.u,y,z-a.v)
 mesh.rotation.y=yaw
 return mesh
}
function place24(g,name){
 const group=new T.Group()
 group.name=name;group.visible=false
 g.scene.add(group);return group
}
export function wardSpace24(site,door){
 const p=door.p,a=site.area,u=door.point
 let best=null,cost=Infinity
 for(let flip=0;flip<2;flip++)for(let j=-7;j<=7;j++)for(let k=-7;k<=7;k++){
    const x=p.x+j*.414,z=p.z+k*.414
    const dx=flip?1.05:.43,dz=flip?.43:1.05
    if(abs(p.u(x,z))+dx>p.hx-.084||abs(p.v(x,z))+dz>p.hz-.084)continue
    const gap=hypot(max(0,abs(x-u.x)-dx),max(0,abs(z-u.z)-dz))
    if(gap<.749||gap>3.42)continue
    const dist=abs(gap-1.185)+hypot(x-u.x,z-u.z)*.18
    if(dist>=cost)continue
    let hit=false
    for(let l=-1;l<=1;l++)for(let h=-1;h<=1;h++){
      if(!safeStop22(a,x+l*(dx-.04),z+h*(dz-.04),.094))hit=true
    }
    if(hit||p.doors.some(d=>abs(d.x-x)<dx+.622&&abs(d.z-z)<dz+.622))continue
    for(const b of a.grid19.query(x-dx,z-dz,x+dx,z+dz)){
      if(b.disabled||b.max.y<.022||b.min.y>.902)continue
      if(b.min.x<x+dx+.01&&b.max.x>x-dx-.01&&b.min.z<z+dz+.01&&b.max.z>z-dz-.01)hit=true
    }
    if(!hit){
      cost=dist
      const sign=flip?Math.sign(u.z-z)||1:Math.sign(u.x-x)||1
      best={x,z,flip,yaw:flip?PI*.5:0,sign}
    }
 }
 return best
}
export function room24(g){
 const root=place24(g,'后院 · 交接床位')
 const cot=part24(root,'cot',0,.029,0)
 const marker=shape24(root,plane,paper24('11',0x593822),0,.731,-.62,.224,.224,1,-PI*.49)
 const board=new T.Group(),stand=part24(board,'stool')
 board.name='病房 · 挂床号'
 root.add(board)
 const ink=paper24('11',0x593822)
 const peg=shape24(board,box,plain(0x74513b),0,.57,0,.028,.881,.021)
 const card=shape24(board,plane,ink,0,.871,.017,.252,.235,1,-.08)
 const back=shape24(board,box,plain(0x72563f),0,.872,-.003,.264,.246,.014,-.08)
 g.scene.userData.indirect.bind(root)
 function set(site,door,bed){
    const space=wardSpace24(site,door)
    const u=door.point
    root.visible=true
    const tag=paper24(String(bed),0x593822)
    card.material=marker.material=tag;g.scene.userData.indirect.bind(root)
    cot.visible=marker.visible=!!space;board.visible=!space
    if(space){
      root.position.set(space.x,0,space.z)
      root.rotation.y=space.yaw
      // Rest the ticket on the folded blanket. Face it toward the patient.
      marker.position.set(0,.724,-.617)
      marker.rotation.set(-PI*.5,0,space.sign*.5*PI)
    }else{
      root.position.copy(u).add(new V(-.46*door.dx,0,-.46*door.dz))
      root.rotation.y=Math.atan2(door.dx,door.dz)
    }
    return space
 }
 return {root,set}
}
export function finale24(g){
 const root=place24(g,'小声些 · 何师傅')
 const project=lampShadow24(part24(root,'desk'))
 const brass=plain(0x96683b,.438,.71)
 brass.normalMap=scans.patina_nor_gl;brass.normalScale.setScalar(.094)
 brass.roughnessMap=scans.patina_Rough
 const shade=plain(0x594326,.48,.7),fiber=plain(0x572718)
 const bell=new T.Group()
 const rim=[[.008,.173],[.021,.161],[.035,.143],[.04,.115],[.045,.089],[.048,.062],[.059,.039],[.082,.022],[.083,.016],[.078,.011],[.072,.012],[.066,.019],[.048,.035],[.038,.084],[.033,.123],[.024,.144],[0,.149]].map(v=>new T.Vector2(...v))
 shape24(bell,new T.LatheGeometry(rim,80),brass,0,0,0)
 const geo=new T.TorusGeometry(.038,.004,12,64)
 for(const [height,radius] of [[.019,.079],[.041,.057],[.146,.033]])shape24(bell,geo,shade,0,height,0,radius/.038,radius/.038,.841,PI*.5)
 shape24(bell,new T.TorusGeometry(.028,.0061,12,51),brass,0,.193,0)
 shape24(bell,new T.CylinderGeometry(.015,.014,.133,28),fiber,0,.264,0)
 const letters=new T.CylinderGeometry(.0414,.0495,.057,36,5,true,-.541,1.082)
 shape24(bell,letters,scratch24(),0,.092,0)
 shape24(bell,new T.CylinderGeometry(.006,.012,.044,18),shade,0,.176,0)
 shape24(bell,new T.CylinderGeometry(.016,.015,.009,26),shade,0,.203,0)
 shape24(bell,new T.CylinderGeometry(.016,.017,.009,26),shade,0,.329,0)
 bell.position.set(.012,.836,.011);root.add(bell)
 const clapper=shape24(root,new T.SphereGeometry(.0213,36,22),brass,-.16,.847,.078)
 const thread=shape24(root,new T.CylinderGeometry(.002,.002,1,9),fiber,-.16,.887,.078)
 shape24(root,plane,paper24('順',0x513328),.345,.827,-.049,.153,.172,1,-PI*.5,0,.106)
 part24(root,'lamp',-.422,.828,-.067)
 // Point lights alter the whole scene's shader permutation, so the
 // wick on this small table is luminous material only.
 shape24(root,new T.SphereGeometry(.022,15,10),new T.MeshBasicMaterial({color:0xffda93}),-.422,1.03,-.067,.69,1.26,.69)
 const hand=g.weapon.stem24(),right=g.weapon.hand23()
 const arm=new T.Group(),left=new T.Group(),wrist=new V(),scale24=.001
 const result={wrist:new V(),shoulder:0}
 root.add(left,arm,right.cuff)
 right.cuff.traverse(m=>{
   if(!m.isMesh)return
   const src=m.material
   m.material=src.clone()
   m.material.onBeforeCompile=src.onBeforeCompile
   m.material.customProgramCacheKey=()=>src.customProgramCacheKey()
   m.receiveShadow=m.castShadow=true
 })
 left.add(hand);hand.scale.set(-scale24,scale24,scale24);hand.position.set(0,.017,0)
 arm.add(right.model);right.model.scale.setScalar(scale24*1.143)
 right.model.position.set(.022,.017,.046).multiplyScalar(1.143)
 const grip=new V(-.049,-.011,.055),his=new V(),elbow=new V(),reach=new V(),axis=new V(0,0,1)
 const own=new V(.071,-.011,.101).multiplyScalar(1.143)
 const base=new T.Quaternion().setFromEuler(new T.Euler(.045,PI+.32,-.084,'YXZ'))
 const smooth=T.MathUtils.smoothstep
 g.scene.userData.indirect.bind(root)
 function move(progress,time){
   const t=smooth(progress,.207,.584),lift=smooth(progress,.031,.25)*(1-smooth(progress,.701,1))
   const withdraw=smooth(progress,.576,.87)
   bell.position.set(.012+.094*t,.813+.173*lift,-.084*t+.039*lift)
   bell.rotation.set(-.573*lift,-.122+.127*t+.253*lift,-.313*lift)
   left.position.set(0,.263,0).applyQuaternion(bell.quaternion).add(bell.position)
   left.quaternion.copy(bell.quaternion).multiply(base)
   his.copy(grip).applyQuaternion(left.quaternion).add(left.position)
   result.wrist.addVectors(root.position,his)
   const ready=smooth(progress,.028,.194)
   const take=smooth(progress,.192,.478)
   const along=1-smooth(progress,.025,.213)
   clapper.position.lerpVectors(A.set(.168,.848,.137),B.copy(bell.position).add(C.set(.004,-.071+.106*smooth(progress,.455,.604),.003).applyQuaternion(bell.quaternion)),take)
   clapper.position.y+=.014*sin(take*PI)
   thread.scale.y=max(.0001,.084*t)
   thread.visible=t>.021
   thread.position.copy(clapper.position).add(C.set(0,.042*t,0).applyQuaternion(bell.quaternion))
   thread.quaternion.copy(bell.quaternion)
   arm.visible=right.cuff.visible=progress>.001&&withdraw<.999
   if(arm.visible){
      arm.position.copy(clapper.position)
      arm.position.x+=.292*along+.462*withdraw
      arm.position.z+=.466*along+.531*withdraw
      arm.position.y+=.044*along+.105*withdraw+.004
      arm.rotation.set(.293+.157*ready-.097*t,.434-.137*t+.096*withdraw,.077+.105*ready,'YXZ')
      wrist.copy(own).applyQuaternion(arm.quaternion).add(arm.position)
      right.cuff.position.copy(wrist)
      elbow.set(.399,1.06,.658).sub(wrist)
      const len=elbow.length()
      const extend=T.MathUtils.clamp(len/.326,.94,2.31)
      right.cuff.scale.set(.000931,.000932,.001*extend)
      right.cuff.quaternion.setFromUnitVectors(axis,elbow.normalize())
      right.cuff.position.addScaledVector(elbow,-.008)
   }
   project(bell,clapper,left,arm)
   return result
 }
 return {root,move,result}
}
const A=new V(),B=new V(),C=new V()

// The man moves from the far face of a slumped earth bank over its
// middle, then pivots to plant his feet beside the player.
export function foothold24(g){
 const root=place24(g,'坍下的土坎')
 const rock=new T.DodecahedronGeometry(1,2)
 // Displace the shared rock hull before instancing. World-scale texture
 // and per-stone albedo keep the whole pile out of a single flat colour.
 const vr=rock.attributes.position
 for(let i=0;i<vr.count;i++){
    const x=vr.getX(i),y=vr.getY(i),z=vr.getZ(i)
    const f=.976+.093*sin(x*13.41+z*7.117)*cos(y*10.65)+.081*cos(z*6.712+x*4.81)
    vr.setXYZ(i,x*f,y*f,z*f)
 }
 rock.computeVertexNormals()
 const tile=new T.MeshStandardMaterial({map:scans.rubble_Diffuse,normalMap:scans.rubble_nor_gl,normalScale:new T.Vector2(.734,.743),roughness:.991})
 const stones=new T.InstancedMesh(rock,tile,237)
 const work=new T.Object3D(),color=new T.Color()
 const tint=[0x956a48,0xa58461,0xb19168,0x765539,0xc3a889]
 for(let i=0;i<stones.count;i++){
   const a=i*2.399964,b=.5+.5*cos(i*4.312)
   const grit=i>=62,t=.5+.5*sin(a*3.4423)
   const x=(grit?1.186:1.032)*sin(a),y=i<32?.454:grit?.023+.571*t*t:.145
   const z=i<32?.147*cos(i*1.931):grit?.74*(.898-.611*t)*cos(a*1.13):.441*cos(a)
   work.position.set(x,y,z)
   work.scale.set(.125+.181*b,.141+.197*b,.257+.081*b).multiplyScalar(grit?.067+.38*b:1)
   work.rotation.set(a,a*1.2,a*.59);work.updateMatrix()
   stones.setMatrixAt(i,work.matrix)
   stones.setColorAt(i,color.setHex(tint[i%5]).multiplyScalar(.941+1.711*b))
 }
 root.add(stones);stones.castShadow=stones.receiveShadow=true
 const cut=new T.MeshStandardMaterial({map:scans.wood_Diffuse,normalMap:scans.wood_nor_gl,normalScale:new T.Vector2(.56,.57),roughness:.831,color:0xcba683})
 const post=new T.CylinderGeometry(.038,.057,1,14)
 for(const side of [-1,1]){
    shape24(root,post,cut,side*.86,.412,.233,1.22,1.062,1.12,.154,.089,-side*.164)
    for(let j=0;j<3;j++)shape24(root,new T.TorusGeometry(.059,.005,6,19),plain(0x8f7953),side*.894,.673+j*.017,.274,1,1,1,PI*.5,.117,-side*.164)
 }
 for(let j=0;j<4;j++)shape24(root,box,cut,0,.122+j*.157,.237,2.061,.152,.069,.086,-.037,j%2?.042:-.033)
 g.scene.userData.indirect.bind(root)
 return root
}


// Transport and props are independent Blender meshes. The aeroplane
// recedes beyond the far fog before the third parachute has settled.
export function transport24(g){
 const root=place24(g,'西风 · 双发运输机')
 const hull=prop19('transport24'),prop=prop19('rotor24')
 const body=shape24(root,hull.g,hull.mat,0,0,0)
 const rotors=[-1,1].map(s=>shape24(root,prop.g,prop.mat,s*3.31,.15,-5.657))
 g.scene.userData.indirect.bind(root)
 function arrive(t){
   root.visible=t<6.13
   if(!root.visible)return
   const k=t-1.544
   root.position.set(k*26.16,17.151+t*1.277,-20.47-6.32*t)
   root.rotation.set(.041,-1.334,-.087-.113*sin(t*1.376),'YXZ')
   for(const [i,w] of rotors.entries())w.rotation.z=t*(i?81.12:81.46)+i*.138
 }
 return {root,arrive}
}
