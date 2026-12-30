import * as T from '../vendor/three.module.js'
import {rng,texture} from './materials.js'
import {scans} from './props.js'

// Pool angular masonry fragments. Per-fragment gravity, drag, floor impact and a
// short skid keep repeated hits from spawning permanently allocated meshes.
export function impacts(scene){
  const rand=rng(10273),items=[],N=296,unit=new T.Object3D()
  const rubble=new T.DodecahedronGeometry(1,0),p=rubble.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const w=.76+.23*Math.sin(x*32+y*49+z*11)
    p.setXYZ(i,x*w,y*w,z*w)
  }
  rubble.computeVertexNormals()
  const meshes=[],data=scans.spalls
  if(data){
    for(let k=0;k<data.length;){
      const size=data[k++],g=new T.BufferGeometry(),pos=[],normal=[],rgb=[],uv=[]
      if(!size||size%21||k+size>data.length)throw Error('断砖模型损坏')
      for(let stop=k+size;k<stop;k+=7){
        const [x,y,z,nx,ny,nz,c]=data.subarray(k,k+7)
        pos.push(x,y,z);normal.push(nx,ny,nz)
        rgb.push(c,c*.969,c*.916);uv.push(.32*x+.21*z,.39*y+.23*z)
      }
      for(const [a,v] of Object.entries({position:pos,normal,color:rgb,uv}))g.setAttribute(a,new T.Float32BufferAttribute(v,a==='uv'?2:3))
      meshes.push(g)
    }
  }
  if(!meshes.length)meshes.push(rubble)
  const material=new T.MeshStandardMaterial({color:0xe1d9cd,roughness:.94,vertexColors:!!data,normalMap:scans.rubble_nor_gl,normalScale:new T.Vector2(.57,.57)})
  const rocks=meshes.map((g,i)=>{
    const rock=new T.InstancedMesh(g,material,N)
    rock.name='崩落断砖 '+i;rock.frustumCulled=false;rock.receiveShadow=rock.castShadow=true;rock.count=0;scene.add(rock)
    return rock
  })
  const spray=new T.BufferGeometry()
  const lines=new T.Float32BufferAttribute(new Float32Array(N*6),3),hot=new T.Float32BufferAttribute(new Float32Array(N*6),3)
  spray.setAttribute('position',lines);spray.setAttribute('color',hot)
  const sparks=new T.LineSegments(spray,new T.LineBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexColors:true}))
  sparks.frustumCulled=false;sparks.renderOrder=5;scene.add(sparks)
  const tint=new T.Color()
  const mark=texture(128,128,p=>{
    p.translate(64,64)
    const g=p.createRadialGradient(0,0,0,0,0,63)
    g.addColorStop(0,'#060803');g.addColorStop(.36,'#120d08ef');g.addColorStop(.66,'#181516a8');g.addColorStop(1,'#150f0a00')
    p.fillStyle=g;p.fillRect(-64,-64,128,128)
    p.globalCompositeOperation='destination-out'
    for(let i=0;i<900;i++)p.fillRect(rand()*120-60,rand()*120-60,rand()*9,rand()*5)
  },false)
  const ash=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:mark,transparent:true,opacity:.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),16)
  ash.count=0;ash.frustumCulled=false;scene.add(ash)
  let pointer=0,oldTime=0
  function throwOut(pos,size,explosion){
    const outside=pos.z<0,ground=outside?(scene.userData.place==='floor1'?.013:scene.userData.place==='roof'?-24.488:-3.738):.013
    if(explosion&&Math.abs(pos.y-ground)<1.45){
      unit.position.set(pos.x,ground,pos.z);unit.rotation.set(-Math.PI/2,0,rand()*6.283)
      unit.scale.set(size*3.16,size*2.44,1);unit.updateMatrix()
      ash.setMatrixAt(pointer,unit.matrix);ash.count=Math.min(16,ash.count+1);pointer=(pointer+1)%16;ash.instanceMatrix.needsUpdate=true
    }
    const n=explosion?120:9
    for(let i=0;i<n;i++){
      const t=rand()*Math.PI*2,glint=rand()<.45
      const scatter=explosion?2.45+rand()*6.1:.65+rand()*1.75
      const speed=scatter*(glint?1.6:1)*size
      const v=new T.Vector3(Math.sin(t)*speed,(explosion?2+rand()*9:rand()*3.7)*size,Math.cos(t)*speed)
      const shape=explosion?.018+rand()**2*.097:.009+rand()**3*.022
      const life=glint?.13+rand()*.56:1.1+rand()*1.96
      const c=[0xa57d58,0x624330,0x80694d,0x47443a,0x292924][Math.floor(rand()*5)]
      items.push({pos:pos.clone(),v,glint,life:glint?life:life*(explosion?2.3:1.4),w:shape,base:ground+shape*.46,t:0,spin:rand()*21-10,c,mesh:i%rocks.length,angle:t})
    }
    if(items.length>N)items.splice(0,items.length-N)
  }
  function update(dt,time){
    if(time<oldTime){items.length=0;ash.count=pointer=0}
    oldTime=time
    let a=0
    for(const m of rocks)m.count=0
    for(let i=items.length-1;i>=0;i--){
      const f=items[i];f.t+=dt
      if(f.t>=f.life){items.splice(i,1);continue}
      const pos=f.pos,v=f.v
      v.y-=dt*12.2;v.multiplyScalar(Math.exp(-dt*.32));pos.addScaledVector(v,dt)
      if(pos.y<f.base&&v.y<0){
        pos.y=f.base;v.y*=-.24;v.x*=.52;v.z*=.52;f.spin*=.53
      }
      if(f.glint){
        const k=(1-f.t/f.life)**1.15
        lines.setXYZ(a,pos.x,pos.y,pos.z)
        lines.setXYZ(a+1,pos.x-v.x*.024,pos.y-v.y*.024,pos.z-v.z*.024)
        hot.setXYZ(a,6.8*k,2.8*k,.48*k);hot.setXYZ(a+1,.5*k,.085*k,.019*k);a+=2
      }else{
        const w=f.w*Math.min(1,(f.life-f.t)*4)
        f.angle+=f.spin*dt
        unit.position.copy(pos);unit.rotation.set(f.angle,f.angle*.61,f.angle*.77)
        unit.scale.set(w*1.3,w*.64,w);unit.updateMatrix()
        const rock=rocks[f.mesh],b=rock.count++
        rock.setMatrixAt(b,unit.matrix);rock.setColorAt(b,tint.set(f.c))
      }
    }
    for(const rock of rocks){
      rock.visible=!!rock.count
      if(rock.count){rock.instanceMatrix.needsUpdate=true;rock.instanceColor.needsUpdate=true}
    }
    spray.setDrawRange(0,a);sparks.visible=!!a
    if(a){lines.needsUpdate=true;hot.needsUpdate=true}
  }
  return {throwOut,update}
}
