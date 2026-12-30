import {primeSalvo21} from './prime21.js'
// Populate the renderer's program cache while the title screen is opaque.
// Only renderer-owned objects are used here. No campaign stage, event, player
// input, voice line or write to the user's checkpoint is involved.
export async function prime12(g,c,progress=()=>{}){
  const tick=()=>new Promise(ok=>requestAnimationFrame(ok))
  const actors=[...c.friends,...c.foes.slice(0,9)]
  const v=g.camera.position.clone(),w=v.clone()
  const home=g.camera.position.clone(),q=g.camera.quaternion.clone()
  const callbacks=g.scene.userData
  const ladder=callbacks.ladderPreview14
  const handCases=[]
  g.hands.traverse(node=>{if(node.name==='抽出的弹壳')handCases.push(node)})
  const relief=callbacks.warmGarrison14?.(Array.from({length:17},(_,i)=>100+i))||[]
  const stageHands=relief.map(m=>[m,m.root.parent])
  const view=(x,y,z,yaw,pitch)=>{
    g.camera.position.set(x,y,z);g.camera.rotation.set(pitch,yaw,0,'YXZ')
    g.camera.updateMatrixWorld()
  }
  const boom=callbacks.collapseSound,splinters=callbacks.splinters
  callbacks.collapseSound=callbacks.splinters=null
  try{
    g.camera.position.set(0,1.61,.71);g.camera.rotation.set(-.19,-.15,0,'YXZ');g.camera.updateMatrixWorld()
    actors.forEach((a,i)=>{
      const near=i<4
      a.root.visible=true;a.pos.set(near?(i-1.5)*.81:(i-6)*1.69,near?-1.09:g.ground,near?-3.81:-17.16)
      a.pose({time:.01,age:.01,profile:a.profile,distance:a.pos.distanceTo(g.camera.position),move:.35,bayonet:i>2,injured:i===1,lowWound:i===1})
    })
    g.weapon.pose({reload:.47,shot:99})
    progress('校准光照')
    await tick()
    g.render(0,.02,0)
    await tick()
    progress('准备炮击')
    g.effects.tracer(v.set(-1.28,-1.23,-9),w.set(.4,1.29,-.29))
    g.effects.impact(v,.73,'masonry')
    g.effects.burst(w.set(4.4,-3.27,-16.6),1.15)
    g.weapon.pose({reload:-1,shot:99,sidearm:true})
    g.render(.016,.036,0)
    await tick()
    g.weapon.pose({reload:-1,shot:99,knife:.28})
    g.render(.055,.092,0)
    await tick()
    for(const t of [.20,.34,.49,.62,.75])g.render(.08,t,0,false)
    g.render(.028,.778,0)
    await tick()
    // Exercise the interior surface and the airframe as well as the
    // district blast above. Effects and the physics state are discarded
    // before any save or mission is loaded.
    g.camera.position.set(-1.1,1.62,5)
    g.camera.lookAt(w.set(-3.74,1.72,-.17))
    g.camera.updateMatrixWorld()
    g.effects.burst(w,1.21)
    g.render(.039,.825,0)
    await tick()
    g.render(.05,.875,0)
    g.camera.position.set(.36,1.62,.76);g.camera.rotation.set(.36,-.12,0,'YXZ')
    g.camera.updateMatrixWorld()
    const shot=callbacks.strafeHit,pass=callbacks.flyBy
    try{
      callbacks.strafeHit=callbacks.flyBy=null
      callbacks.aircraft13.update(.017,.91,false,g.camera,{stage:'first',elapsed:6.91,floor:2},true)
      g.renderer.shadowMap.needsUpdate=true
      g.render(.033,.91,0)
      await tick()
    }finally{
      callbacks.strafeHit=shot;callbacks.flyBy=pass
      callbacks.aircraft13.reset()
    }
    // Compile the actual ejected brass in the hand projection, not the
    // world projection. Its light set, shadows and target are different.
    view(0,1.62,1.4,0,-.19)
    g.weapon.pose({reload:-1,shot:.019})
    g.effects.shoot(g.weapon.muzzle.getWorldPosition(w))
    if(ladder){
      ladder.visible=true;ladder.position.y=g.ground;ladder.scale.setScalar(1)
    }
    g.renderer.shadowMap.needsUpdate=true
    g.render(.01,.92,0)
    await tick()
    for(const shell of handCases){
      shell.visible=true;shell.position.set(.091,-.062,-.33)
      shell.userData.age=.02;shell.userData.vel.setScalar(0)
    }
    g.weapon.pose({reload:-1,shot:.54})
    g.renderer.shadowMap.needsUpdate=true
    g.render(.016,.94,0)
    await tick()
    g.effects.reset()
    if(ladder)ladder.visible=false
    g.weapon.pose({reload:-1,shot:99})
    progress('整备守军')
    // Resolve the highest-detail faces and hand fittings before any actor
    // crosses the near threshold. Do not change the live formation or AI.
    for(const a of actors)a.root.visible=false
    for(const [a] of stageHands)g.scene.add(a.root)
    const cast=[...c.foes.slice(0,15),...relief]
    view(0,1.55,6.4,0,-.21)
    // Between near portraits and distant batches the straps switch to a
    // different material layout. Its shadow and colour variants are both
    // needed when a climbing soldier passes the sill.
    for(const m of [cast[1],cast[16]]){
      m.root.visible=true;m.root.position.set(m===cast[1]?-.4:.4,0,3.7)
      m.pose({profile:m.profile,distance:10,time:.36,age:.36})
    }
    g.renderer.shadowMap.needsUpdate=true
    g.render(.016,.967,0)
    await tick()
    for(let i=0;i<cast.length;i+=6){
      const line=cast.slice(i,i+6)
      for(let j=0;j<line.length;j++){
        const m=line[j]
        m.root.visible=true;m.root.position.set((j-2.5)*.86,0,3.35)
        m.pose({profile:m.profile,distance:3,time:.44,age:.44,aim:.3,bayonet:true})
      }
      g.render(.016,.97+.016*i,0)
      for(const m of line){
        m.root.visible=false;m.root.position.setScalar(0)
        m.pose({profile:m.profile,time:0,age:0,distance:42})
      }
      await tick()
    }
    // Warm both sides of the threshold, including the oblique view from
    // the barricade. Occlusion and floor ownership differ on each side.
    progress('准备街区')
    g.floor(1,false)
    if(callbacks.arcades20){
      primeSalvo21(callbacks.arcades20,lot=>{
        g.camera.position.set(...lot.toWorld(0,1.57,lot.d*.5+6.268))
        g.camera.lookAt(w.set(...lot.toWorld(0,2.58,.57)))
        g.camera.updateMatrixWorld()
        g.renderer.shadowMap.needsUpdate=true
        g.render(0,1.293,0,true)
      })
      await tick()
    }
    callbacks.structure15?.blast(w.set(-4,1.46,0),1.3)
    callbacks.structure15?.blast(w.set(.4,.18,3),1.24)
    callbacks.warmDuty15?.warm()
    view(0,1.62,6.4,0,-.11)
    g.render(.017,1.32,0)
    await tick()
    callbacks.warmDuty15?.reset()
    for(const [x,z,yaw,pitch] of [[0,6.43,0,-.125],[0,-5.25,-.358,-.053],[0,-8.4,3.14,.11],[-15,1,.27,-.12]]){
      view(x,1.62,z,yaw,pitch)
      g.renderer.shadowMap.needsUpdate=true
      g.render(.017,1.67+.025*z,0)
      await tick()
    }
  }finally{
    callbacks.warmDuty15?.reset()
    if(ladder)ladder.visible=false
    for(const [a,parent] of stageHands){a.root.visible=false;parent.add(a.root)}
    callbacks.collapseSound=boom;callbacks.splinters=splinters
    for(const a of actors){a.root.visible=false;a.pos.set(0,0,0)}
    g.camera.position.copy(home);g.camera.quaternion.copy(q);g.camera.updateMatrixWorld()
    g.effects.reset();g.setNight(false,'room')
    callbacks.primeReady27=true
  }
}
