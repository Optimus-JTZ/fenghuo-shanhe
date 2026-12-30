import * as T from '../vendor/three.module.js'
import {texture,rng} from './materials.js'

// Rebuild only on fracture or restore. Torn aggregate, buckled reinforcement
// and surface cracks go into a few persistent batches in world space.
export function breakFaces13(root,m){
  const chalk=new T.MeshStandardMaterial({color:0xaea18c,roughness:.94})
  const paper=texture(256,256,g=>{
    const r=rng(4978)
    g.translate(128,128)
    const dust=g.createRadialGradient(0,0,8,0,0,126)
    dust.addColorStop(0,'#33261baa');dust.addColorStop(.43,'#37251952');dust.addColorStop(1,'#33292100')
    g.fillStyle=dust;g.fillRect(-128,-128,256,256)
    for(let i=0;i<16;i++){
      g.rotate(.27+.26*r());let x=0,y=0
      for(let j=0;j<7;j++){
        const X=x+10+8*r(),Y=y+r()*22-11
        g.strokeStyle='#251f19c2';g.lineWidth=(7-j)*.51
        g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
        if(r()<.29){g.beginPath();g.moveTo(x,y);g.lineTo(x+14,y+8);g.lineTo(x+26,y+25);g.stroke()}
        x=X;y=Y
      }
    }
  },false)
  const face=new T.MeshLambertMaterial({map:paper,depthWrite:false,transparent:true,
    side:T.DoubleSide,polygonOffset:true,polygonOffsetUnits:-1,polygonOffsetFactor:-2})
  const meshes=[]
  function pool(geometry,material,max,name){
    const b=new T.InstancedMesh(geometry,material,max)
    b.name=name;b.frustumCulled=false;b.visible=false;b.count=0;b.receiveShadow=!material.transparent
    b.instanceMatrix.setUsage(T.DynamicDrawUsage)
    meshes.push(b);root.add(b);return b
  }
  const fragments=pool(new T.DodecahedronGeometry(1),chalk,1700,'破口 · 外露骨料')
  const rods=pool(new T.CylinderGeometry(1,1,1,9),m.rust,960,'破口 · 弯折钢筋')
  const cracks=pool(new T.PlaneGeometry(),face,116,'破口 · 受力裂纹')
  const v=new T.Vector3(),up=new T.Vector3(0,1,0),dummy=new T.Object3D(),tone=new T.Color()
  const add=(b,c)=>{
    if(b.count>=b.instanceMatrix.count)return
    dummy.updateMatrix();b.setMatrixAt(b.count,dummy.matrix);b.setColorAt(b.count++,tone.setScalar(c))
  }
  function scatter(x,y,z,X,Y,Z,a,r,c){
    dummy.position.set(x,y,z);dummy.scale.set(X,Y,Z)
    dummy.rotation.set(a,r,.34*r)
    add(fragments,c)
  }
  function bar(x,y,z,X,Y,Z,r){
    v.set(X-x,Y-y,Z-z)
    const d=v.length()
    if(d<.003)return
    dummy.scale.set(r,d,r)
    dummy.quaternion.setFromUnitVectors(up,v.normalize())
    dummy.position.set((X+x)*.5,(Y+y)*.5,(Z+z)*.5)
    add(rods,1.11)
  }
  function crack(x,y,z,h,angle,t=0){
    dummy.position.set(x,y,z)
    dummy.rotation.set(t,0,angle)
    dummy.scale.set(h,h,1)
    add(cracks,1)
  }
  // Tie the broken steel to the last intact cross section only. A missing
  // cap must not leave a cage of bars or a collar floating at head height.
  function stub(post){
    if(!post.cap.gone)return
    const r=rng(13911+post.id),x=post.x,z=post.z
    let y=post.stem.gone?.2:.91
    for(const u of post.spine){
      if(u.gone)break
      y=u.home.max.y
    }
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3,dx=Math.cos(angle),dz=Math.sin(angle)
      const px=x+dx*.17,pz=z+dz*.17
      const h=.076+.237*r(),w=.026+.13*r()
      bar(px,y-.16,pz,px+dx*.043,y+h,pz+dz*.043,.016)
      bar(px+dx*.043,y+h,pz+dz*.043,px+dx*w,y+h+.048+r()*.16,pz+dz*w,.014)
      for(let j=0;j<5;j++){
        const X=x+(r()-.5)*.42,Z=z+(r()-.5)*.42
        scatter(X,y+r()*.043,Z,.063,.051+r()*.096,.076,r()*3,r()*2,.32+.45*r())
      }
    }
  }
  function snappedWeb(u,r){
    const along=u.s.alongZ,a=u.home.min,b=u.home.max,p=u.base
    const row=u.s.rows[1],i=row.indexOf(u)
    for(const sign of [-1,1]){
      const next=row[i+sign]
      if(!next||next.gone)continue
      const face=sign===1?b:a
      for(let k=0;k<3;k++){
        const side=(k-1)*.142
        const x=along?p.x+side:face.x,z=along?face.z:p.z+side
        const dx=along?0:-sign,dz=along?-sign:0
        const y=p.y+.102-.142*k
        const len=.116+.165*r(),drop=.089+.187*r()
        bar(x-.087*dx,y,z-.087*dz,x+len*dx,y-.052,z+len*dz,.015)
        bar(x+len*dx,y-.052,z+len*dz,x+(len+.163)*dx,y-drop,z+(len+.16)*dz,.013)
        for(let k=0;k<5;k++)scatter(x+r()*.046,y+.037*r(),z+r()*.045,.068+r()*.042,.067,.081,r()*4,r()*2,.23+.51*r())
      }
    }
  }
  function exposedDeck(u,r){
    const x=u.base.x,z=u.base.z
    // Endpoints terminate in the retained upper deck. This bent inner
    // mat is visible looking up through a local punching failure.
    for(let j=0;j<3;j++){
      const h=4.247-.113*r(),a=x+(j-1)*.286,b=z+(j-1)*.286
      bar(a,4.373,z-.502,a+.04,h,z-.02,.011)
      bar(a+.04,h,z-.02,a,4.373,z+.502,.011)
      bar(x-.502,4.373,b,x,h+.022,b-.044,.009)
      bar(x,h+.022,b-.044,x+.502,4.373,b,.009)
      for(let k=0;k<4;k++)scatter(x+r()-.5,4.357,z+r()-.5,.11,.061+r()*.06,.103,r(),r()*3,.31+.48*r())
    }
    crack(x,4.354,z,.92,r()*5,Math.PI*.5)
  }
  function rebuild(damaged,posts){
    for(const b of meshes)b.count=0
    const tagged=new Set()
    for(const post of posts)stub(post)
    for(const u of damaged){
      if(u.s.type==='bag')continue
      const a=u.home.min,b=u.home.max,p=u.base,s=u.s
      const r=rng(71773+u.uid*391)
      if(!u.gone){
        if(s.front&&r()<.41)crack(p.x,p.y,b.z+.003,.44+.23*r(),r()*6)
        if(s.type==='soffit'&&r()<.37)crack(p.x,a.y-.005,p.z,.56,r()*6,Math.PI*.5)
        continue
      }
      if(s.front){
        const cx=(a.x+b.x)*.5,cy=(a.y+b.y)*.5
        const offsets=[[a.x,cy,1,0],[b.x,cy,-1,0],[cx,a.y,0,1],[cx,b.y,0,-1]]
        for(const [x,y,dx,dy] of offsets){
          v.set(x-.012*dx,y-.012*dy,p.z)
          if(!s.standing.some(k=>k.home.distanceToPoint(v)<.008))continue
          for(let j=0;j<7;j++){
            const width=.042+r()*.083
            const x0=x+(r()-.5)*(b.x-a.x)*dy+.024*dx
            const y0=y+(r()-.5)*(b.y-a.y)*dx+.026*dy
            scatter(x0,y0,a.z+(b.z-a.z)*r(),width,.037+r()*.076,.081+r()*.104,r()*.6,r()*3,.26+r()*.54)
          }
          if(s.type==='sill'||r()<.43)continue
          const endX=x+dx*(.17+r()*.17),endY=y+dy*(.19+r()*.123),z0=.143-r()*.28
          bar(x-.037*dx,y-.037*dy,z0,endX,endY,z0,.013)
          bar(endX,endY,z0,endX+dx*.122+.063,endY+dy*.13-.099,z0+.067,.013)
        }
      }else if(s.type==='column'){
        if(s.cap.gone||u.bearing!==undefined||!u.row)continue
        const k=s.id*32+u.row
        if(tagged.has(k))continue
        tagged.add(k)
        const x=s.x,z=s.z
        for(let i=0;i<4;i++){
          const signX=i%2?1:-1,signZ=i<2?1:-1
          const X=x+signX*.232,Z=z+signZ*.232
          const deflect=.017+r()*.057
          bar(X,a.y-.041,Z,X+deflect*signX,p.y,Z+deflect*signZ,.017)
          bar(X+deflect*signX,p.y,Z+deflect*signZ,X,b.y+.039,Z,.017)
          bar(X,p.y,Z,i%2?X:x+.232,p.y+.007,i%2?z-signZ*.232:Z,.009)
          for(let j=0;j<4;j++){
            scatter(x+signX*(.156+r()*.049),a.y+r()*.377,z+signZ*(.123+r()*.081),
              .062,.061+r()*.087,.078,r()*.9,r()*6,.331+r()*.5)
          }
        }
      }else if(s.type==='soffit'){
        if(u.foot){snappedWeb(u,r);continue}
        if(u.web.gone)continue
        for(const side of [-1,1]){
          const along=s.alongZ,x=p.x+(along?.124*side:0),z=p.z+(along?0:.124*side)
          const dx=along?0:u.dims.x*.52,dz=along?u.dims.z*.52:0
          const h=a.y+.094-.126*r()
          bar(x-dx,a.y+.115,z-dz,x,h,z,.015)
          bar(x,h,z,x+dx,a.y+.115,z+dz,.015)
        }
        for(let k=0;k<5;k++)scatter(a.x+(b.x-a.x)*r(),b.y-.022,a.z+(b.z-a.z)*r(),.071,.053,.102,r()*3,r()*4,.61)
      }else if(s.type==='deck')exposedDeck(u,r)
    }
    for(const p of posts)if(p.loss>.24&&!p.cap.gone){
      crack(p.x,3.547,p.z,1.021,.42*p.id,Math.PI*.5)
      for(let i=0;i<4;i++){
        const sign=i%2?-1:1
        crack(p.x+(i<2?.789*sign:0),4.225,p.z+(i<2?0:.776*sign),
              .64+.94*p.loss,i*.481,Math.PI*.5)
      }
    }
    for(const b of meshes){
      b.visible=b.count>0;b.instanceMatrix.needsUpdate=true
      if(b.instanceColor)b.instanceColor.needsUpdate=true
    }
  }
  return {rebuild}
}
