import * as T from '../vendor/three.module.js'
import {texture,rng} from './materials.js'

// Keep a small ring of surface hits. Use the actual oriented plank, column and
// slab transforms for projection. Collision boxes alone often sit in empty air.
export function scars(scene,m){
  const r=rng(10179),faces=[],unitBox=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5))
  const scale=new T.Vector3(),ray=new T.Ray(),local=new T.Ray(),pt=new T.Vector3(),world=new T.Vector3()
  const projector=new T.Object3D(),axis=new T.Vector3(0,0,1),n=new T.Vector3()
  const mark=texture(256,256,c=>{
    c.translate(128,128)
    function ring(radius,alpha,colour){
      c.globalAlpha=alpha;c.fillStyle=colour;c.beginPath()
      for(let k=0;k<57;k++){
        const a=k/57*6.283,d=radius*(.69+.52*r())
        c.lineTo(Math.cos(a)*d,Math.sin(a)*d)
      }
      c.closePath();c.fill()
    }
    ring(87,.33,'#0f0c06')
    for(let k=0;k<230;k++){
      const a=r()*6.28,d=r()*100
      c.fillStyle=k%3?'#e5dec9':'#110e08';c.globalAlpha=r()*.78
      c.fillRect(Math.cos(a)*d,Math.sin(a)*d,r()*8,r()*8)
    }
    for(let k=0;k<11;k++){
      c.save();c.rotate(r()*6.28);c.globalAlpha=.82;c.strokeStyle='#1b1713';c.lineWidth=1+r()*3
      c.beginPath();c.moveTo(0,0);c.lineTo(54,r()*12);c.lineTo(62,r()*15);c.lineTo(71+r()*40,r()*18)
      c.stroke();c.restore()
    }
    ring(61,.91,'#b6ab94');ring(50,.84,'#877e6b')
    c.translate(0,-4);ring(40,1,'#4a4034');ring(29,1,'#0b0907');ring(20,1,'#020101')
  },false)
  const capacity=96,marks=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshLambertMaterial({
    map:mark,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2
  }),capacity)
  marks.name='仓内 · 表面弹痕';marks.frustumCulled=false;marks.count=0;marks.receiveShadow=true;scene.add(marks)
  let cursor=0
  function index(g,mat,arr){
    if(g.type!=='BoxGeometry'||![m.wood,m.green,m.wall,m.floor,m.brick,m.plaster].includes(mat))return
    for(const [matrix] of arr){
      scale.setFromMatrixScale(matrix)
      if(Math.max(scale.x,scale.y,scale.z)<.19)continue
      faces.push({matrix,inv:matrix.clone().invert(),bounds:unitBox.clone().applyMatrix4(matrix).expandByScalar(.005),
        scale:scale.clone(),wood:mat===m.wood||mat===m.green})
    }
  }
  function hit(pos,dir){
    if(pos.y<-.09||pos.z<-.62||pos.z>54.61||Math.abs(pos.x)>32.5)return
    ray.origin.copy(pos).addScaledVector(dir,-.24);ray.direction.copy(dir)
    let best=.49,chosen=null,edge=0
    for(const f of faces){
      if(!ray.intersectBox(f.bounds,world)||world.distanceToSquared(pos)>.068)continue
      local.copy(ray).applyMatrix4(f.inv)
      if(!local.intersectBox(unitBox,pt))continue
      world.copy(pt).applyMatrix4(f.matrix)
      const d=ray.origin.distanceTo(world)
      if(d>=best)continue
      const face=Math.abs(pt.x)>.49999?'x':Math.abs(pt.y)>.49999?'y':'z'
      if(local.direction[face]*pt[face]>=0)continue
      best=d;chosen=f
      n.set(0,0,0);n[face]=Math.sign(pt[face]);n.transformDirection(f.matrix)
      edge=1
      for(const a of ['x','y','z'])if(a!==face)edge=Math.min(edge,(.5-Math.abs(pt[a]))*f.scale[a])
      projector.position.copy(world).addScaledVector(n,.0013)
      projector.quaternion.setFromUnitVectors(axis,n)
    }
    if(!chosen||edge<.008)return
    const s=Math.min(.11+r()*.055,edge*2.2)
    projector.rotateZ(r()*6.28);projector.scale.set(s,s,1);projector.updateMatrix()
    marks.setMatrixAt(cursor,projector.matrix)
    marks.setColorAt(cursor,new T.Color(chosen.wood?0xe1a971:0xe0ded9))
    marks.count=Math.min(marks.count+1,capacity);cursor=(cursor+1)%capacity
    marks.instanceMatrix.needsUpdate=marks.instanceColor.needsUpdate=true
  }
  return {index,hit,reset(){marks.count=cursor=0}}
}

