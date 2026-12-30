import * as T from '../vendor/three.module.js'

// The projected sole and body shadows share one draw. The contact plane
// stays on the ground when the animation raises a foot or vaults a sill.
export function contacts11(scene,indirect){
  const material=new T.ShaderMaterial({
    vertexShader:`attribute float pressure; varying vec2 xy; varying float density;
      void main(){
        xy=uv*2.-1.;density=pressure;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec2 xy;varying float density;
      void main(){
        float a=max(0.,1.-dot(xy,xy));
        gl_FragColor=vec4(.003,.002,.001,density*a*a);
      }`,
    depthWrite:false,transparent:true
  })
  const cap=256,plane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
  const pressure=new T.InstancedBufferAttribute(new Float32Array(cap),1).setUsage(T.DynamicDrawUsage)
  plane.setAttribute('pressure',pressure)
  const mesh=new T.InstancedMesh(plane,material,cap)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.count=0;mesh.frustumCulled=false;mesh.renderOrder=-6
  mesh.name='Contact · body and soles';scene.add(mesh)
  const records=[],p=new T.Vector3(),matrix=new T.Matrix4()
  const add=root=>records.push({root,feet:root.children.filter(a=>a.name==='boot'),body:root.getObjectByName('body'),mat:null})
  function project(x,y,z,yaw,width,depth,alpha){
    if(alpha<.012||mesh.count>=cap)return
    const c=Math.cos(yaw),s=Math.sin(yaw)
    matrix.set(c*width,0,s*depth,x, 0,1,0,y+.012, -s*width,0,c*depth,z, 0,0,0,1)
    pressure.setX(mesh.count,alpha);mesh.setMatrixAt(mesh.count++,matrix)
  }
  function update(camera){
    mesh.count=0
    for(const r of records){
      const {root,feet,body}=r
      if(!root.visible||!body)continue
      // LOD replaces the material on all members of a rig at once.
      if(r.mat!==body.material){indirect.bind(root);r.mat=body.material}
      const d=camera.position.distanceTo(root.position)
      if(d>36)continue
      const site=scene.userData.district19,inside=site?.locate(root.position.x,root.position.z,root.position.y+.839)
      const floor=site?root.position.y+(inside?(root.position.y>.03?.009:.041):.006):
        scene.userData.place!=='exit'&&root.position.z<0?(scene.userData.place==='floor1'?0:scene.userData.place==='roof'?-24.5:-3.75):0
      const yaw=root.rotation.y,fade=1-T.MathUtils.smoothstep(d,19,36)
      root.updateMatrix()
      p.copy(body.position).applyMatrix4(root.matrix)
      const lower=Math.max(0,1-p.y+floor)
      project(p.x,floor,p.z,yaw,1.29,1.1+.65*lower,(.41+.17*lower)*fade*(1-T.MathUtils.smoothstep(p.y-floor,1.04,1.85)))
      if(d>17)continue
      for(const shoe of feet){
        p.set(0,-.072,.048).applyQuaternion(shoe.quaternion).add(shoe.position).applyMatrix4(root.matrix)
        let foot=floor
        if(inside?.stair){
          const r=inside.stair
          const v=inside.v(p.x,p.z)
          if(Math.abs(inside.u(p.x,p.z)-r.lane)<r.width*.5&&Math.abs(v)<r.run*.5){
            const f=T.MathUtils.clamp(.5-v/r.run,0,1)
            const high=Math.ceil(inside.rise/.178)
            const local=Math.ceil(f*high-.0001)/high*inside.rise
            const level=Math.round((root.position.y-local)/inside.rise)
            foot=Math.max(0,level*inside.rise+local)
          }
        }
        const h=Math.max(0,p.y-foot-.024)
        const opacity=.8*(1-T.MathUtils.smoothstep(h,.003,.185))*fade
        project(p.x,foot,p.z,yaw+shoe.rotation.y,.282+h,.525+h,opacity)
      }
    }
    mesh.instanceMatrix.needsUpdate=true;pressure.needsUpdate=true
  }
  function remove(root){
    const i=records.findIndex(r=>r.root===root)
    if(i>=0)records.splice(i,1)
  }
  return {add,update,remove}
}
