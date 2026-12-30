import * as T from '../vendor/three.module.js'
import {texture,rng,gradient} from './materials.js'
import {scans} from './props.js'
const V=T.Vector3,PI=Math.PI

// Bound the angular size of lightweight debris as it passes the eye. This
// works for both sighted and wide FOVs and leaves the trajectory untouched.
function nearScale(pos,camera,extent,maxHeight){
  if(!camera)return 1
  const m=camera.matrixWorldInverse.elements
  const depth=-(m[2]*pos.x+m[6]*pos.y+m[10]*pos.z+m[14])
  if(depth<=.41)return 0
  const fade=T.MathUtils.smoothstep(depth,.41,1.13)
  return fade*Math.min(1,2*maxHeight*depth/(extent*camera.projectionMatrix.elements[5]))
}

// Scored glass fractures into irregular triangular sections. It uses the same
// impact point as the tracer and never creates an extra wall across a firing port.
export function breakage(scene,openings,batched,metal){
  const r=rng(6389),active=[],panels=[],home=new T.Group(),obj=new T.Object3D()
  home.name='仓窗 · 碎玻璃与扬尘';scene.add(home)
  const tint=new T.Color(),matrix=new T.Matrix4()
  const cracked=texture(512,256,(p,w,h)=>{
    p.fillStyle='#98a5a9';p.fillRect(0,0,w,h)
    for(let i=0;i<14000;i++){
      p.fillStyle=i%2?'#e2eee815':'#4b432613'
      p.fillRect(r()*w,r()*h,r()*3,r()**6*84)
    }
    for(let i=0;i<10;i++){
      let x=347,y=92,theta=r()*PI*2;p.beginPath();p.moveTo(x,y)
      for(let k=0;k<14;k++){
        theta+=(r()-.5)*.49;x+=Math.cos(theta)*(4+r()*26);y+=Math.sin(theta)*(4+r()*18)
        p.lineTo(x,y)
      }
      p.lineWidth=1.3;p.strokeStyle='#eff6f8bc';p.stroke()
    }
  },false)
  const paneMat=new T.MeshStandardMaterial({map:cracked,roughness:.37,metalness:.24,transparent:true,
    opacity:.41,depthWrite:false,side:T.DoubleSide})
  const chipMat=new T.MeshStandardMaterial({roughness:.22,color:0xbad3d7,metalness:.52,transparent:true,
    opacity:.51,depthWrite:false,side:T.DoubleSide})
  const poly=new T.BufferGeometry()
  poly.setAttribute('position',new T.Float32BufferAttribute([-.46,-.35,0,.38,-.61,0,-.14,.49,0],3))
  poly.computeVertexNormals()
  const chips=new T.InstancedMesh(poly,chipMat,370)
  chips.count=0;chips.frustumCulled=false;home.add(chips)
  const plates=new T.InstancedMesh(new T.PlaneGeometry(),paneMat,32)
  plates.count=0;plates.frustumCulled=false;home.add(plates)
  function plate(x,y,z,w,h){
    obj.position.set(x,y,z);obj.scale.set(w,h,1);obj.rotation.set(0,0,0)
    obj.updateMatrix();plates.setMatrixAt(plates.count,obj.matrix)
    plates.setColorAt(plates.count,tint.setRGB(.66+r()*.27,.76+r()*.2,.82+r()*.16))
    panels.push({i:plates.count++,x,y,z,w,h,intact:true,m:obj.matrix.clone()})
  }
  for(const center of openings){
    for(let j=-2;j<=1;j++)plate(center+(j+.5)*.86,2.722,-.119,.817,.255)
    for(const x of [-1.864,1.864]){
      if(center===0||Math.abs(center)===16)continue
      plate(center+x,1.934,19.965,.414,1.53)
      batched.box(metal,center+x+Math.sign(x)*.222,1.924,19.977,.032,1.75,.05)
    }
  }
  const splash=new T.MeshBasicMaterial({map:gradient([[0,'#fff3db65'],[.45,'#fff0ce38'],[1,'#fff1e100']]),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.35})
  const powder=new T.InstancedMesh(new T.PlaneGeometry(),splash,48)
  powder.frustumCulled=false;powder.count=0;home.add(powder)
  const clouds=[]
  function fracture(p,power,reverse=false){
    if(!p.intact)return
    p.intact=false
    plates.setMatrixAt(p.i,matrix.makeScale(0,0,0));plates.instanceMatrix.needsUpdate=true
    const count=p.h>.5?53:27
    for(let i=0;i<count;i++){
      const x=p.x+p.w*(r()-.5),y=p.y+p.h*(r()-.5)
      const velocity=new V((r()-.5)*1.8,r()*1.94-.76,(reverse?-1:1)*(.5+2.7*r())).multiplyScalar(power)
      active.push({pos:new V(x,y,p.z),velocity,spin:r()*13+4,size:.018+r()**1.6*.085,phase:r()*PI,time:0,age:1.5+r()*1.9})
    }
    if(active.length>370)active.splice(0,active.length-370)
  }
  function chalk(x,y,z,amount=6){
    for(let i=0;i<amount;i++){
      clouds.push({pos:new V(x+r()*.92-.46,y,z),v:new V(r()-.5,r()*.49-.98,.25+r()*.68),time:0,life:1.32+r()*1.34,size:.64+r()*1.4})
    }
    if(clouds.length>48)clouds.splice(0,clouds.length-48)
  }
  function trace(a,dir,distance){
    if(Math.abs(dir.z)<.0001)return false
    let result=false
    for(const p of panels){
      if(!p.intact)continue
      const d=(p.z-a.z)/dir.z
      if(d<=0||d>distance+.065)continue
      const x=a.x+d*dir.x,y=a.y+d*dir.y
      if(Math.abs(x-p.x)>p.w*.5||Math.abs(y-p.y)>p.h*.5)continue
      fracture(p,.78,dir.z<0);chalk(x,y,p.z,2);result=true
    }
    return result
  }
  function blast(pos,power){
    const z=pos.z
    const near=panels.filter(p=>p.intact&&p.z<0).sort((a,b)=>Math.abs(a.x-pos.x)-Math.abs(b.x-pos.x))
    if(z<3&&near.length&&Math.abs(near[0].x-pos.x)<5.6&&z>-23){
      const p=near[0]
      fracture(p,1.17*power);chalk(p.x,2.9,.32,9)
      if(Math.abs(p.x-pos.x)<2.4&&near[1]&&z>-11)fracture(near[1],power)
    }
    if(z>1&&z<21){
      chalk(pos.x,3.44,pos.z,8)
      for(const p of panels)if(p.intact&&Math.hypot(p.x-pos.x,p.z-pos.z)<4.8)fracture(p,power,true)
    }
  }
  function reset(){
    for(const p of panels){p.intact=true;plates.setMatrixAt(p.i,p.m)}
    plates.instanceMatrix.needsUpdate=true;active.length=clouds.length=chips.count=powder.count=0
  }
  function update(dt,camera){
    let count=0
    for(let i=active.length-1;i>=0;i--){
      const f=active[i],v=f.velocity
      f.time+=dt;if(f.time>f.age){active.splice(i,1);continue}
      v.y-=9.81*dt;f.pos.addScaledVector(v,dt)
      const flat=f.pos.z>0&&f.pos.z<20,floor=flat?.011:-3.755
      if(f.pos.y<floor){
        f.pos.y=floor;v.y*=-.23;v.x*=.66;v.z*=.67
      }
      if(flat&&f.pos.y<1.24&&(f.pos.z<.49||f.pos.z>19.47))continue
      const s=f.size*Math.min(1,(f.age-f.time)*3)*nearScale(f.pos,camera,f.size*1.59,.069)
      if(s<=0)continue
      obj.position.copy(f.pos);obj.scale.set(s,s*1.37,s)
      const spin=f.time*f.spin
      if(f.pos.y-floor<.041)obj.rotation.set(PI*.5,f.phase,0,'YXZ')
      else obj.rotation.set(spin,f.phase+spin*.4,spin*.83)
      obj.updateMatrix();chips.setMatrixAt(count++,obj.matrix)
    }
    chips.count=count;if(count)chips.instanceMatrix.needsUpdate=true
    count=0
    for(let i=clouds.length-1;i>=0;i--){
      const f=clouds[i];f.time+=dt
      if(f.time>f.life){clouds.splice(i,1);continue}
      const progress=f.time/f.life
      f.pos.addScaledVector(f.v,dt);obj.position.copy(f.pos)
      obj.scale.setScalar((.31+progress*1.37)*f.size)
      obj.quaternion.copy(camera.quaternion);obj.updateMatrix()
      const fade=T.MathUtils.smoothstep(f.pos.distanceToSquared(camera.position),.15,1.15)
      powder.setMatrixAt(count,obj.matrix);powder.setColorAt(count++,tint.setScalar(.49*fade*(1-progress)**2))
    }
    powder.count=count
    if(count){powder.instanceMatrix.needsUpdate=powder.instanceColor.needsUpdate=true}
  }
  const save=()=>panels.reduce((mask,p)=>p.intact?mask:mask|(1<<p.i),0)
  function restore(mask){
    if(!Number.isInteger(mask))return
    for(const p of panels)if(mask&(1<<p.i)){
      p.intact=false;plates.setMatrixAt(p.i,matrix.makeScale(0,0,0))
    }
    plates.instanceMatrix.needsUpdate=true
  }
  return {update,reset,trace,blast,panels,save,restore}
}

// Distinct bent papers retain creases as blast pressure sweeps them to the floor.
export function paperTrail(scene,tools){
  const r=rng(2673),mats=[],geo=[],air=[],pi=Math.PI
  for(let i=0;i<4;i++){
    const tx=scans.ledgers.clone()
    tx.offset.set((i%2)*.5+.014,Math.floor(i/2)*.5+.014);tx.repeat.set(.472,.472)
    const paper=new T.MeshStandardMaterial({map:tx,side:T.DoubleSide,roughness:.96,color:0xd6c6ac})
    mats.push(paper)
    const g=new T.PlaneGeometry(1,1,12,10),v=g.attributes.position
    for(let j=0;j<v.count;j++){
      const x=v.getX(j),y=v.getY(j)
      v.setZ(j,.028*Math.abs(x)+.015*Math.abs(y)+.085*Math.max(0,x+y-.47)**2+.009*Math.sin(x*11+i))
    }
    g.computeVertexNormals();geo.push(g)
  }
  for(const [x,z,yaw] of [[-5.1,3.5,1.73],[1.23,6.54,.23],[2.74,6.78,-.73],[-8.87,5.64,.83],[-2.06,11,2.68],[6.8,10.1,-1.6],[11.1,17.77,1.66],[-13.4,15.2,.8],[-17.4,3.16,.6],[14.4,3.1,.9],[2,15,.66]]){
    for(let j=0;j<3;j++){
      const i=Math.floor(4*r()),s=.16+.154*r()
      tools.put(geo[i],mats[i],x+(r()-.5)*1.03,.008+j*.006,z+(r()-.5)*.735,s,s*1.23,.19,-pi*.5,0,yaw+r()-.5)
    }
  }
  const group=new T.Group();group.name='窗边 · 散页';scene.add(group)
  for(let i=0;i<11;i++){
    const mesh=new T.Mesh(geo[i%4],mats[i%4])
    const size=.1+.105*r()
    mesh.scale.set(size,size*1.36,.079);mesh.visible=false
    group.add(mesh);air.push({mesh,phase:0,life:0,pos:new V(),vel:new V()})
  }
  function blast(p,w){
    if(p.z>9||p.z<-25)return
    for(let i=0;i<air.length;i++){
      const f=air[i]
      if(f.life>.2||r()>.54)continue
      f.life=.86+r()*1.22;f.phase=6.28*r()
      f.pos.set(T.MathUtils.clamp(p.x+(r()-.5)*5,-18.1,18.1),1.138+r()*.76,.606)
      f.vel.set(1.36*(r()-.33),w*(r()-.4),.84+1.63*r())
      f.mesh.visible=true
    }
  }
  return {blast,reset(){for(const f of air){f.life=0;f.mesh.visible=false}},update(dt,t,camera){
    for(const f of air)if(f.mesh.visible){
      f.life-=dt;const s=f.phase+t*4.81
      f.vel.y=Math.max(-1.53,f.vel.y-dt*1.74)
      f.pos.addScaledVector(f.vel,dt);f.pos.x+=dt*.53*Math.sin(s)
      const fade=Math.min(1,Math.max(0,f.life*4))*nearScale(f.pos,camera,.27,.135)
      f.mesh.position.copy(f.pos);f.mesh.rotation.set(s*.72,s*.31,Math.sin(s)*.58)
      f.mesh.scale.set(.15*fade,.22*fade,.079*fade)
      if(f.life<=0||f.pos.y<.062)f.mesh.visible=false
    }
  }}
}

