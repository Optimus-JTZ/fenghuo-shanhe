import * as T from '../vendor/three.module.js'

// All sheets keep their original size, UV rectangle, per-fragment opacity,
// orientation and colour. Sort alpha sheets back to front, and write just
// two instanced streams instead of one draw per street fire and smoke card.
export function sheets13(scene,backdrop,items){
  const packs=[false,true].map(hot=>{
    const list=items.filter(q=>q.hot===hot)
    if(!list.length)return null
    const geo=new T.PlaneGeometry(1,1),slots=list.length
    const attr=name=>{
      const a=new T.InstancedBufferAttribute(new Float32Array(slots*4),4)
      a.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,a);return a
    }
    const rect=attr('quadRect'),tint=attr('quadTint')
    const target=list[0].s.material.map
    const material=new T.ShaderMaterial({
      uniforms:{sheet:{value:target},airTint:{value:scene.fog.color},density:{value:scene.fog.density}},
      transparent:true,depthWrite:false,depthTest:true,toneMapped:false,
      blending:hot?T.AdditiveBlending:T.NormalBlending,
      vertexShader:`attribute vec4 quadRect,quadTint;
        varying vec4 pigment; varying vec2 coord; varying float depth13;
        void main(){
          vec4 v=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);
          vec2 unit=position.xy;
          unit.y+=${hot?'.46':'0.'};
          v.xy+=mat2(instanceMatrix[0].xy,instanceMatrix[1].xy)*unit;
          coord=quadRect.xy+uv*quadRect.zw;
          pigment=quadTint;depth13=-v.z;
          gl_Position=projectionMatrix*v;
        }`,
      fragmentShader:`uniform sampler2D sheet;
        uniform vec3 airTint;uniform float density;
        varying vec4 pigment; varying vec2 coord;varying float depth13;
        void main(){
          vec4 color=texture2D(sheet,coord)*pigment;
          ${hot?'':'color.rgb=mix(airTint,color.rgb,exp(-density*density*depth13*depth13));'}
          gl_FragColor=color;
        }`
    })
    const mesh=new T.InstancedMesh(geo,material,slots)
    mesh.frustumCulled=false;mesh.renderOrder=hot?3:2
    mesh.name=hot?'街面 · 火舌':'街面 · 烟尘'
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    for(const {s} of list)scene.remove(s)
    backdrop.add(mesh)
    return {mesh,hot,list,rect,tint}
  })
  const vp=new T.Matrix4(),frustum=new T.Frustum(),ball=new T.Sphere(),matrix=new T.Matrix4()
  return function draw(camera){
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const m=camera.matrixWorldInverse.elements
    for(const batch of packs)if(batch){
      const {mesh,hot,list,rect,tint}=batch
      if(!hot){
        for(const a of list){const p=a.s.position;a.depth=m[2]*p.x+m[6]*p.y+m[10]*p.z}
        list.sort((a,b)=>a.depth-b.depth)
      }
      let count=0
      for(const {s} of list){
        const {map,color,opacity,rotation}=s.material
        if(opacity<=0)continue
        ball.center.copy(s.position);ball.center.y+=backdrop.position.y
        ball.radius=Math.hypot(s.scale.x*.5,s.scale.y*(hot?.96:.5))
        if(!frustum.intersectsSphere(ball))continue
        const e=matrix.elements,p=s.position,x=s.scale.x,y=s.scale.y,si=Math.sin(rotation),co=Math.cos(rotation)
        e[0]=co*x;e[1]=si*x;e[4]=-si*y;e[5]=co*y
        e[12]=p.x;e[13]=p.y;e[14]=p.z
        mesh.setMatrixAt(count,matrix)
        tint.setXYZW(count,color.r,color.g,color.b,opacity)
        rect.setXYZW(count++,map.offset.x,map.offset.y,map.repeat.x,map.repeat.y)
      }
      mesh.count=count;mesh.visible=count>0;mesh.material.uniforms.density.value=scene.fog.density
      if(count)tint.needsUpdate=rect.needsUpdate=mesh.instanceMatrix.needsUpdate=true
    }
  }
}
