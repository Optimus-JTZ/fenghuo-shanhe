import * as T from '../vendor/three.module.js'
import {gradient,texture,rng} from './materials.js'
import {scans} from './props.js'
const V=T.Vector3,PI=Math.PI
export function fireLane(stage,firing){
  const {group,m,b:{box,put,tube,flat},R,pick,rand,sphere,stone,beam,shadow,ring,block}=stage
  const flash=gradient([[0,'#ffffffff'],[.115,'#fff8dfe6'],[.218,'#e886438c'],[1,'#8b360200']])
  const snap=new T.Sprite(new T.SpriteMaterial({map:flash,color:new T.Color(4,2,.96),transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  snap.position.set(5.8,1.34,-30.58);group.add(snap)
  const shotLight=new T.MeshBasicMaterial({color:new T.Color(4.73,2.16,.49),blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  const tracer=new T.Mesh(new T.CylinderGeometry(.009,.021,1,6),shotLight)
  const up=new V(0,1,0),axis=new V()
  tracer.name='封鎖線 · 曳光';group.add(tracer)
  const ashMap=texture(256,256,(g,w,h)=>{
    for(let i=0;i<240;i++){
      const a=rand()*PI*2,d=rand()*104,x=w*.5+d*Math.sin(a),y=h*.5+d*Math.cos(a)
      const gl=g.createRadialGradient(x,y,0,x,y,R(8,35))
      gl.addColorStop(0,'#fdf6eb59');gl.addColorStop(1,'#fee3b000')
      g.fillStyle=gl;g.fillRect(x-36,y-36,72,72)
    }
  },false)
  const fogPuffs=[]
  for(let i=0;i<18;i++){
    const smoke=new T.Sprite(new T.SpriteMaterial({map:ashMap,opacity:.14,color:new T.Color(.095,.129,.16),transparent:true,depthWrite:false}))
    fogPuffs.push(smoke);group.add(smoke)
  }
  const embers=[],fire=[],glare=new T.SpriteMaterial({map:flash,color:new T.Color(1.32,.53,.123),opacity:.56,blending:T.AdditiveBlending,depthWrite:false,transparent:true})
  const field=new T.BufferGeometry(),stream=new T.Float32BufferAttribute(new Float32Array(125*3),3)
  field.setAttribute('position',stream)
  const sparks=new T.Points(field,new T.PointsMaterial({map:flash,transparent:true,color:new T.Color(4.28,1.01,.056),size:.14,depthWrite:false,blending:T.AdditiveBlending}))
  sparks.frustumCulled=false;group.add(sparks)
  const burning=[[1.92,.098,-8.72,.71],[11.76,.22,-20.06,1.28],[2.14,.19,-25.1,1.38],[-7.55,.22,-16.32,.51],[9.13,.15,-51.42,3.41]]
  const groundMap=gradient([[0,'#fff3bfdf'],[.35,'#ff804eef'],[.57,'#ffa56346'],[1,'#ff774a00']])
  const reflection=new T.MeshBasicMaterial({map:groundMap,transparent:true,opacity:.41,depthWrite:false,blending:T.AdditiveBlending,color:new T.Color(1.36,.369,.079)})
  const maps=Array.from({length:4},(_,i)=>{
    const map=scans.flames.clone();map.repeat.set(.49,.49);map.offset.set(.5*(i%2)+.005,.5*Math.floor(i/2)+.005)
    return map
  })
  for(const [x,y,z,w] of burning){
    const glow=new T.Sprite(glare);glow.scale.setScalar(2.94*w);glow.position.set(x,y+.32*w,z);group.add(glow)
    flat(reflection,x,.023,z,4.15*w,5.2*w,-PI/2)
    for(let i=0;i<5;i++){
      const flame=new T.Sprite(new T.SpriteMaterial({map:maps[i%4],blending:T.AdditiveBlending,transparent:true,depthWrite:false,color:new T.Color(3.7,1.83,.57)}))
      group.add(flame)
      fire.push({flame,x:x+w*R(-.25,.25),z:z+w*R(-.21,.21),y:y-.117*w,w:w*R(.69,1.14),a:rand(),speed:R(.94,1.58)})
    }
    for(let i=0;i<25;i++)embers.push({x:x+R(-.26,.26)*w,y,z:z+R(-.26,.26)*w,w,a:rand(),speed:R(.235,.71)})
    for(let j=0;j<31;j++){
      const d=rand()*w,a=R(0,6.28),h=R(.061,.308)*w
      put(stone,m.ash,x+d*Math.sin(a),h*.46,z+d*Math.cos(a),h*1.39,h*.94,h*1.09,rand(),rand(),rand(),pick([0x64423a,0x423a2d,0x595240]))
    }
    for(let j=0;j<6;j++){
      box(m.wood,x+R(-.48,.48)*w,.16+R(0,.2)*w,z+R(-.27,.27)*w,w*R(.86,2.13),w*.079,w*.148,R(0,.21),R(-1.2,1.1),R(-.29,.31),0x413226)
    }
  }
  // Half of a rickshaw and its loose wheel, abandoned at the curb.
  const hub=[-6.144,.553,-15.429]
  for(let j=0;j<2;j++){
    const x=hub[0]+j*.32,z=hub[2]-j*.34
    const angle=.14+j*.39
    put(ring,m.steel,x,hub[1]-.21*j,z,.562,.562,.562,angle,0,.04)
    for(let k=0;k<14;k++){
      const a=k*2*PI/14
      beam(m.wood,[x,hub[1]-.21*j,z],[x+.551*Math.cos(a),hub[1]-.21*j+.551*Math.sin(a)*Math.cos(angle),z+.551*Math.sin(a)*Math.sin(angle)],.013)
    }
  }
  for(const [x,z] of [[-2.15,-16.05],[7.98,-8.82],[14.69,-8.49],[19.44,-12.7],[13.91,6.81]]){
    const end=x+R(.97,2.41)
    for(let i=0;i<4;i++)box(m.wood,x+rand(),R(.043,.076),z+R(-.378,.378),R(.85,2.33),.048,R(.054,.118),0,R(-.67,.67),.06,0x6e523b)
    for(let j=0;j<16;j++){
      const h=R(.088,.29)
      box(m.brick,R(x,end),h*.47,z+R(-.29,.31),h*1.31,h,h*.81,R(0,.54),R(0,2),R(0,.52),0x765f51)
    }
  }
  // Timed strike points and a short spark shower replace physical colliders.
  const n=12,puffs=[],flashes=[]
  const sparksGeo=new T.BufferGeometry(),sp=new T.Float32BufferAttribute(new Float32Array(n*6),3),warm=new T.Float32BufferAttribute(new Float32Array(n*6),3)
  sparksGeo.setAttribute('position',sp);sparksGeo.setAttribute('color',warm)
  const streaks=new T.LineSegments(sparksGeo,new T.LineBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexColors:true}))
  streaks.frustumCulled=false;group.add(streaks)
  for(let i=0;i<8;i++){
    const smoke=new T.Sprite(new T.SpriteMaterial({map:ashMap,color:0x877e6b,transparent:true,opacity:.39,depthWrite:false}))
    puffs.push(smoke);group.add(smoke)
    const spark=new T.Sprite(new T.SpriteMaterial({map:flash,color:new T.Color(3.3,1.86,.44),transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
    flashes.push(spark);group.add(spark)
  }
  function hit(index){
    const phi=index*1.723
    return [6.19+4.91*Math.sin(phi*.289),.021,-9.71+1.34*Math.sin(phi)]
  }
  const period=4.8,interval=.136
  return (t,progress)=>{
    const danger=progress<4
    const cycle=Math.floor(t/period),phase=t-cycle*period-.35
    const n=cycle*12+Math.floor(phase/interval),f=(phase%interval)/interval
    const active=danger&&firing(t)
    const [x,y,z]=hit(n)
    snap.visible=tracer.visible=active
    if(active){
      snap.material.opacity=.48+.84*(1-f);snap.scale.setScalar(1.45+1.77*(1-f))
      const state=.16+.81*f
      axis.set(x-5.8,y-1.34,z+30.58)
      tracer.position.copy(snap.position).addScaledVector(axis,state)
      tracer.scale.set(1,Math.min(axis.length()*.245,(1-state)*axis.length()*2),1)
      tracer.quaternion.setFromUnitVectors(up,axis.normalize());shotLight.opacity=.94-.36*f
    }
    for(let i=0;i<8;i++){
      const d=Math.floor((phase-.122)/interval)-i
      const k=d<0?(cycle-1)*12+12+d:12*cycle+d
      const age=phase-.122-d*interval+(d<0?period-12*interval:0)
      const live=danger&&d<=11&&k>=0&&age>0&&age<.89
      const puff=puffs[i],spark=flashes[i]
      puff.visible=live;spark.visible=live&&age<.143
      if(!live)continue
      const [x,y,z]=hit(k)
      puff.position.set(x+age*.69,y+.127+age*.81,z+.223*age)
      puff.scale.setScalar(.32+age*1.41);puff.material.opacity=.56*(1-age/.89)
      spark.position.set(x,.104,z);spark.scale.setScalar(1.38-2*age);spark.material.opacity=1.-age/.143
    }
    const age=phase-.09
    streaks.visible=danger&&age>0&&age<1.8
    if(streaks.visible){
      for(let i=0;i<12;i++){
        const j=i%3,idx=Math.floor(age/interval)-j
        const u=age-idx*interval
        const [x,y,z]=hit(cycle*12+idx)
        const live=idx>=0&&idx<=11
        const L=live?Math.max(0,1-u*3.55):0
        const phase=i*3.271
        for(let q of [0,1]){
          const v=Math.max(0,u-q*.033)
          sp.setXYZ(i*2+q,x+v*3.1*Math.sin(phase),.038+v*(1.26+Math.cos(phase)+.7)-4.91*v*v,z+v*3.31)
          warm.setXYZ(i*2+q,(q?.231:4.6)*L,(q?.138:1.97)*L,.16*L)
        }
      }
      sp.needsUpdate=warm.needsUpdate=true
    }
    for(let i=0;i<fogPuffs.length;i++){
      const s=fogPuffs[i],anchor=burning[i%burning.length]
      const h=(t*.156+i*.381966)%1
      s.position.set(anchor[0]+h*h*1.68,anchor[1]+.62+h*4.13,anchor[2]+h*.62)
      s.scale.setScalar(anchor[3]*(1.3+h*5.5));s.material.opacity=.46*Math.sin(h*PI)
      s.material.rotation=h*.31+i
    }
    for(let i=0;i<fire.length;i++){
      const {flame,x,y,z,w,a,speed}=fire[i],f=(t*speed+a)%1
      flame.position.set(x+w*(.16*f+.056*Math.sin(t*6+a*9.63)),y+w*(.53+f*.44),z)
      flame.scale.set(w*(1.07-.33*f),w*(1.14+.37*f),1)
      flame.material.opacity=Math.sin(f*PI)*.88
    }
    for(let i=0;i<embers.length;i++){
      const {x,y,z,w,a,speed}=embers[i],f=(t*speed+a)%1
      stream.setXYZ(i,x+w*f*(.66+.271*Math.sin(t*4+i)),y+f*(1.2+w*1.52),z+w*Math.sin(i+t*1.16)*.32*f)
    }
    stream.needsUpdate=true
  }
}
