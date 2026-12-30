import * as T from '../vendor/three.module.js'
import {texture,noiseField,gradient,rng} from './materials.js'
import {scans} from './props.js'
import {impacts} from './impacts.js'
import {sheets13} from './plumes13.js'
const rand=rng(218),pi=Math.PI,V=T.Vector3;
function plume(flame){
  const n=256,field=noiseField(n,303,[[6,7,1],[12,12,.62],[32,32,.34],[64,64,.2],[103,120,.09]]);
  return texture(n,n,p=>{
    const pixels=p.createImageData(n,n)
    for(let i=0;i<n*n;i++){
      let x=(i%n)/128-1, y=Math.floor(i/n)/128-1;
      const dist=Math.hypot(x,y),s=field[i], f=Math.min(1,Math.max(0,1-dist+s*.66));
      const j=i*4;
      pixels.data[j]=flame?255:155+80*s;
      pixels.data[j+1]=flame?62+158*f:149+82*s;
      pixels.data[j+2]=flame?16+139*Math.pow(f,2):141+82*s;
      pixels.data[j+3]=Math.max(0,Math.min(255,f*f*339*(flame?2:1)*(1-dist)*3))
    }
    p.putImageData(pixels,0,0)
  },false)
}
export function createEffects(scene,handScene,fires,options={},weapon){
  const fragments=impacts(scene)
  const smoke=plume(false),flame=plume(true),spark=gradient([[0,'#fff'],[.14,'#ffeeae'],[.46,'#ff9e50a8'],[1,'#ff661100']])
  // A hot centre and a turbulent rim. A smooth radial falloff extends
  // past the turbulent layer to keep the additive edge out of the bloom.
  const blastCard=texture(512,512,(p,w,h)=>{
    const pixels=p.createImageData(w,h),data=pixels.data
    const field=noiseField(w,73519,[[6,6,.68],[14,14,.41],[31,31,.31],[67,67,.21],[134,134,.14],[247,247,.087]])
    for(let k=0;k<field.length;k++){
      const x=(k%w)*2/w-1,y=2*Math.floor(k/w)/h-1,r=x*x+y*y
      const a=Math.atan2(y,x),v=Math.max(0,1-r)
      const plume=Math.max(0,.84+.89*field[k]+.13*Math.sin(9*a+.73)+.1*Math.sin(13*a+.61))
      const heat=Math.min(1,Math.exp(-r*6.98)*.94+plume*v*v*.33)
      const i=k*4
      data[i]=251;data[i+1]=119+134*heat;data[i+2]=48+187*heat*heat
      data[i+3]=255*v*v*v*heat*Math.max(.11,plume)
    }
    p.putImageData(pixels,0,0)
  },false)
  const plumeList=[],pool=[],flashes=[],burners=[];
  const sprite=(target,map,add=false,color=0xffffff)=>{
    const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,color,blending:add?T.AdditiveBlending:T.NormalBlending,fog:!add,toneMapped:false}));
    target.add(s);return s
  }
  const cells=Array.from({length:4},(_,i)=>{
    if(!scans.flames)return flame
    const map=scans.flames.clone()
    map.repeat.set(.49,.49);map.offset.set(i%2*.5+.005,Math.floor(i/2)*.5+.005)
    return map
  })
  for(const [x,y,z,w] of fires){
    const halo=sprite(scene,spark,true)
    halo.position.set(x,y+.35*w,z);halo.material.color.setRGB(2.9,.63,.08)
    halo.scale.setScalar(5.3*w);halo.renderOrder=2
    const point=burners.length<2?new T.PointLight(0xff7e20,10,6.8,1.85):null
    if(point){point.position.set(x,y+w*.86,z);scene.add(point)}
    burners.push({halo,point,phase:rand()*9,w})
    for(let i=0;i<20;i++){
      const hot=i<7,id=i%4,s=sprite(scene,hot?cells[id]:smoke,hot,hot?0xffffff:0x494440);
      if(hot){s.material.color.setRGB(4,2.35,.87);s.center.set(.5,.04)}
      else s.material.rotation=rand()*pi*2
      s.renderOrder=hot?3:2;
      plumeList.push({s,x,y,z,w,hot,id,phase:rand(),speed:hot?.94+rand()*1.31:.081+rand()*.083,dx:rand()-.5,dz:rand()-.5})
    }
  }
  // Sparks and flecks of soot follow the buoyant column rather than the camera.
  const streamSize=84,embers=new T.BufferGeometry()
  const ashPos=new T.Float32BufferAttribute(new Float32Array(fires.length*streamSize*3),3)
  const ashCol=new T.Float32BufferAttribute(new Float32Array(fires.length*streamSize*3),3)
  embers.setAttribute('position',ashPos);embers.setAttribute('color',ashCol)
  const ash=new T.Points(embers,new T.PointsMaterial({map:spark,size:.073,vertexColors:true,depthWrite:false,blending:T.AdditiveBlending,transparent:true}))
  ash.frustumCulled=false;ash.renderOrder=4;scene.add(ash)
  const dust=new T.BufferGeometry(),count=970;
  dust.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:count},()=>[rand()*40-20,rand()*4.2,rand()*20]).flat(),3))
  const motes=new T.Points(dust,new T.PointsMaterial({color:0xffefd1,size:.031,map:spark,transparent:true,opacity:.56,depthWrite:false,blending:T.AdditiveBlending}));
  scene.add(motes);
  const backdrop=new T.Group()
  backdrop.add(ash,...burners.flatMap(o=>o.point?[o.point,o.halo]:[o.halo]))
  const drawSheets=sheets13(scene,backdrop,plumeList)
  scene.add(backdrop)
  function location(place,lift=0){
    backdrop.position.y=lift
    backdrop.visible=place!=='exit'
    motes.visible=place!=='exit'
  }
  const beamGeo=new T.CylinderGeometry(.009,.004,1,5).rotateX(pi/2)
  const light=new T.PointLight(0xffa24b,0,7,1.5);scene.add(light)
  const handLight=new T.PointLight(0xffb568,0,2.4,1.5);handScene.add(handLight)
  const blaze=sprite(handScene,spark,true), mist=sprite(handScene,smoke,false,0xadadad)
  const jets=Array.from({length:3},(_,i)=>{
    const s=sprite(handScene,cells[i],true)
    s.visible=false;s.material.color.setRGB(4.6,2.25,.71)
    return s
  })
  const blastLamp=new T.PointLight(0xffc079,0,4.6,1.84)
  scene.add(blastLamp)
  blaze.visible=mist.visible=false;let shotAge=90;
  const stock=new Map()
  const make=(id,create)=>{
    let arr=stock.get(id)
    if(!arr){arr=[];stock.set(id,arr)}
    return arr.pop()||create()
  }
  function spawn(id,s,p,velocity,life,scale,opacity=1){
    s.position.copy(p);s.visible=true;
    pool.push({id,s,life,t:0,velocity,scale,opacity})
    return s
  }
  function puff(p,size,num=1){
    for(let i=0;i<num;i++){
      const s=make('smoke',()=>sprite(scene,smoke,false,0xb5a895));
      s.material.rotation=rand()*pi*2;
      spawn('smoke',s,p,new V(rand()-.5,.25+rand()*.5,rand()-.5).multiplyScalar(Math.sqrt(size)),.6+rand(),size,.7)
    }
  }
  function strike(p,dir,helmet=false){
    // A brief burst of cloth fibres, dry grit or helmet glints, driven by
    // the same contact point and direction as the animated recoil.
    for(let j=0;j<9;j++){
      const hot=helmet&&j<4
      const s=make(hot?'bit':'lint',()=>sprite(scene,hot?spark:smoke,hot))
      if(!hot)s.material.color.setRGB(.44,.32,.175)
      const velocity=new V(rand()-.5,rand()*.91-.19,rand()-.5).multiplyScalar(hot?5.4:1.75)
      velocity.addScaledVector(dir,hot?-2.:.68)
      spawn(hot?'bit':'lint',s,p,velocity,.107+rand()*.18,hot?.05:.185,.81)
    }
  }
  function landing(p,yaw,forward){
    const k=forward===undefined?0:forward?.37:-.37
    for(let i=0;i<6;i++){
      const s=make('lint',()=>sprite(scene,smoke))
      const dx=rand()-.5,dz=rand()-.5
      s.material.color.setRGB(.29,.214,.152)
      s.material.rotation=rand()*pi
      const at=new V(p.x+k*Math.sin(yaw)+dx*.49,p.y+.074,p.z+k*Math.cos(yaw)+dz*.54)
      spawn('lint',s,at,new V(dx,.074+.11*rand(),dz),.32+.47*rand(),.28+.26*rand(),.39)
    }
  }
  function impact(p,scale=1,material='masonry'){
    const metal=['shutter','drum','bucket'].includes(material)
    const wood=['timber','board','wagon','window'].includes(material)
    if(!wood&&!metal)fragments.throwOut(p,scale,false)
    puff(p,(metal?.29:wood?.57:.48)*scale,metal?1:3)
    for(let i=0;i<(metal?14:wood?1:4);i++){
      const s=make('bit',()=>sprite(scene,spark,true));
      spawn('bit',s,p,new V(rand()*5-2.5,rand()*4,rand()*5-2.5).multiplyScalar(scale),.23+rand()*.35,.037*scale)
    }
  }
  function burst(p,size=1){
    scene.userData.react19?.(p,size)
    const town=scene.userData.district19
    if(town){
      if(town.damage.blast(p,size))scene.userData.collapseSound?.(p)
    }else if(!scene.userData.frontier17&&scene.userData.structure15?.blast(p,size))scene.userData.splinters?.(p)
    scene.userData.traceGeometry.flash(p,42*size)
    scene.userData.indirect.pulse(p,5.2*size)
    scene.userData.traceGeometry.version++
    if(scene.userData.place==='room'){
      if(scene.userData.interiorDamage?.blast(p,size))scene.userData.splinters?.(p)
      scene.userData.shock?.(p,size)
      if(scene.userData.destruction.blast(p,size))scene.userData.collapseSound?.(p)
    }
    if(scene.userData.place==='roof'&&p.z<.35){
      if(scene.userData.destruction.blast(p.clone().setY(p.y+20.75),size))scene.userData.collapseSound?.(p)
    }
    if(scene.userData.place==='floor1'){
      const local=p.clone()
      if(p.z<=.35&&scene.userData.destruction.blast(local.setY(p.y-3.75),size))scene.userData.collapseSound?.(p)
      if(p.y>2.98&&p.z> -2.5&&scene.userData.interiorDamage?.blast(local.setY(p.y-4.15),size))scene.userData.splinters?.(p)
    }
    const s=make('flare',()=>sprite(scene,blastCard,true))
    s.material.rotation=(p.x*1.582+p.z*2.07)%pi
    s.material.color.setRGB(5.4,2.6,.92)
    spawn('flare',s,p,new V(0,1.55,0),.195,6.7*size)
    fragments.throwOut(p,size,true)
    for(let i=0;i<7;i++){
      const flash=make('burst',()=>sprite(scene,cells[Math.floor(rand()*4)],true))
      flash.material.color.setRGB(4.7,2.9,1.2)
      const angle=i*2.4
      flash.material.rotation=angle
      spawn('burst',flash,p,new V(Math.cos(angle)*3.35,2.45+rand()*3.55,Math.sin(angle)*2.2),.24+rand()*.19,(1.5+rand())*size)
    }
    puff(p,(p.z>0?2.38:3.8)*size,p.z>0?6:9)
  }
  function tracer(a,b,player=false){
    const s=make('tracer',()=>{
      const m=new T.Mesh(beamGeo,new T.MeshBasicMaterial({color:0xffc465,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}))
      scene.add(m);return m
    })
    s.scale.set(.62,.62,Math.min(a.distanceTo(b)*.27,5.5));
    spawn('tracer',s,a.clone().lerp(b,player?.59:.27),new V(),.078,1,player?.42:.84);s.lookAt(b)
    if(!player){
      const f=make('gunFlash',()=>sprite(scene,spark,true));
      f.material.color.setRGB(5.2,2.9,1.18)
      spawn('gunFlash',f,a,new V(),.115,1.25)
      light.position.copy(a);light.intensity=12;
      puff(a,.53)
    }
  }
  // The case starts at the animated extractor. Stepped lip, hollow neck and
  // dark recess remain visible when it crosses the edge of the player's view.
  const shells=[],shellMat=new T.MeshStandardMaterial({color:0xcd9a51,metalness:.81,roughness:.28})
  const shellProfile=[[-.028,.00001],[-.028,.0061],[-.0268,.0062],[-.0266,.0053],[-.025,.0053],[-.024,.006],[.014,.0053],[.018,.0044],[.026,.00432],[.026,.0039],[.022,.00384],[.022,.0001]]
  const shape=new T.LatheGeometry(shellProfile.map(([z,r])=>new T.Vector2(r,z)),24).rotateX(-pi/2)
  for(let i=0;i<3;i++){
    const shell=new T.Mesh(shape,shellMat)
    const disk=new T.Mesh(new T.CircleGeometry(.00387,24),new T.MeshBasicMaterial({color:0x1e150b,side:T.DoubleSide}))
    disk.position.z=-.0221;shell.add(disk)
    shell.visible=false;shell.name='抽出的弹壳';shell.castShadow=true;handScene.add(shell)
    shell.userData.vel=new V();shells.push(shell)
  }
  function shoot(muzzle,tip){
    shotAge=0;blaze.position.copy(muzzle);mist.position.copy(muzzle);handLight.position.copy(muzzle);handLight.intensity=7
    if(tip){blastLamp.position.copy(tip);blastLamp.intensity=24}
    for(let i=0;i<jets.length;i++){
      const s=jets[i],angle=2.094*i+rand()*.57
      s.position.copy(muzzle);s.position.x+=.069*Math.sin(angle);s.position.y+=.063*Math.cos(angle)
      s.material.rotation=-angle;s.scale.set(.135+rand()*.084,.26+rand()*.075,1)
    }
  }
  // Fixed-world exchanges between the flanks. These do not re-roll enemy
  // accuracy, inflict invisible damage or take control of the player's view.
  const noise=rng(291107)
  let burstWait=.86,roundWait=0,left=0,sourceX=0,sourceY=0,destX=0,period=0
  function crossfire(dt,state,sound){
    const s=state.stage
    if(s==='write'||s==='dusk'||s==='aid')return
    const hot=s==='first'||s==='second'||s==='last'||s==='breach'
    const p=state.p
    burstWait-=dt;roundWait-=dt
    if(burstWait<=0){
      period++
      left=hot?3+Math.floor(noise()*4):2
      burstWait=(hot?1.41:4.3)+noise()*(hot?2.26:3.56)
      sourceX=(noise()<.5?-1:1)*(12+noise()*8)
      sourceY=-1.75+noise()*3.7
      destX=Math.max(-17,Math.min(17,p.pos.x+(noise()-.5)*(period%3===1?3.5:18)))
    }
    if(left<=0||roundWait>0)return
    left--;roundWait=.076+noise()*.073
    const from=new V(sourceX,sourceY,-31.45)
    const near=period%3===1&&hot&&s!=='breach'&&s!=='last'
    const toward=new V(destX+1.9*(noise()-.5),near?1.9+noise()*1.91:-3.67,near?-.28:-5-noise()*9)
    const v=toward.clone().sub(from),length=v.length();v.normalize()
    const hit=from.clone().addScaledVector(v,length)
    tracer(from,hit,false)
    if(near){
      scene.userData.windowGlass?.trace(from,v,length+.28)
      if(toward.y>2.86){
        puff(hit,1.21,3);fragments.throwOut(hit,.55,false)
      }else if(p.pos.z<4.8&&left===1){
        p.suppression=.71
        sound('whiz',hit,.64)
      }
    }else if(!left||noise()<.45){
      puff(hit,.94,3);fragments.throwOut(hit,.59,false)
    }
    if(!left)sound('enemy',from,.28)
  }
  function reset(){
    for(const o of pool){o.s.visible=false;stock.get(o.id).push(o.s)}
    pool.length=0;shotAge=90;light.intensity=handLight.intensity=blastLamp.intensity=0
    for(const s of shells)s.visible=false
    for(const s of jets)s.visible=false
    blaze.visible=mist.visible=false
    period=left=roundWait=0;burstWait=1.6
  }
  function update(dt,time,night,shotClock,sidearm){
    fragments.update(dt,time)
    for(const {s,x,y,z,w,hot,id,phase,dx,dz,speed} of plumeList){
      const a=(time*speed+phase)%1;
      const k=hot?(.52+Math.sin(a*pi)*.54)*w:(1.95+a*6.8)*w;
      if(hot){
        s.position.set(x+w*(dx*1.35+a*.17),y+w*(a*.26-.15),z+w*dz*1.13)
        s.scale.set(k*(id<2?1.74:1.34),k*(id<2?.92:1.62)*(1+.17*Math.sin(phase*23+time*17)),1)
        s.material.rotation=Math.sin(phase*21+time*6)*.083
        s.material.opacity=.89*Math.sin(a*pi)
      }else{
        s.position.set(x+w*(dx*1.34+a*a*5.2+.235*Math.sin(time*.7+phase*6.2)),y+w*(a*9+.59),z+w*dz*1.5)
        s.scale.set(k,k*1.18,1);s.material.rotation+=dt*.097
        s.material.opacity=(options.quality==='low'?.73:.23)*Math.pow(Math.sin(a*pi),.65)
        s.material.color.setRGB(.068+.206*(1-a)**14,.064+.044*(1-a)**14,.063)
      }
    }
    for(const {halo,point,phase,w} of burners){
      const f=1+.11*Math.sin(time*13+phase)+.17*Math.sin(time*7+phase*6)
      halo.material.opacity=f*(night?.088:.057)
      if(point)point.intensity=f*16*w
    }
    for(let i=0;i<ashPos.count;i++){
      const [x,y,z,w]=fires[Math.floor(i/streamSize)]
      const a=(time*(.52+.17*Math.sin(i*734.12))+i*.61803)%1
      const b=Math.sin(a*pi)*(1+.77*Math.cos(5*time+i))
      ashPos.setXYZ(i,x+w*(a*a*2.5+.86*Math.sin(i*7.879+a*2.14)),y+w*(.17+a*(1.88+2.94*(.5+.5*Math.sin(i*284)))),z+w*.87*Math.cos(i*31.93+a))
      ashCol.setXYZ(i,b*4.69,b*1.87,b*.31)
    }
    ashPos.needsUpdate=ashCol.needsUpdate=true
    motes.position.set(Math.sin(time*.28)*.55,.14*Math.sin(time*.7),Math.sin(time*.33)*.3);motes.material.opacity=night?.22:.47;
    for(let i=pool.length-1;i>=0;i--){
      const o=pool[i],s=o.s;
      o.t+=dt;
      const a=Math.min(1,o.t/o.life);
      s.position.addScaledVector(o.velocity,dt);
      if(o.id==='bit')o.velocity.y-=dt*10;
      if(o.id!=='tracer')s.scale.setScalar(o.scale*(o.id==='smoke'?.32+a*1.5:1-.38*a));
      s.material.opacity=(1-a)*o.opacity
      if(o.id==='flare'){
        s.scale.setScalar(o.scale*(.43+.63*Math.min(1,a*4.4)))
        s.material.opacity*=1-a
      }
      if(a>=1){
        s.visible=false;stock.get(o.id).push(s);pool.splice(i,1)
      }
    }
    const prev=shotAge
    shotAge=Number.isFinite(shotClock)?shotClock:shotAge+dt
    const lever=weapon?.ejectPort
    const eject=sidearm?.031:.505
    if(prev<eject&&shotAge>=eject&&shotAge<2){
      const c=shells.find(s=>!s.visible)
      if(c){
        c.visible=true
        if(lever){lever.getWorldPosition(c.position);lever.getWorldQuaternion(c.quaternion)}
        else{c.position.set(.09,-.07,-.34);c.rotation.set(.27,-.24,0)}
        c.userData.vel.set(.94+.34*rand(),1.03+.27*rand(),.24+.11*rand())
        c.userData.age=0
      }
    }
    for(const c of shells)if(c.visible){
      const step=c.userData.age?dt:Math.max(0,shotAge-eject)
      c.userData.age+=step
      c.position.addScaledVector(c.userData.vel,step)
      c.position.y-=4.9*step*step;c.userData.vel.y-=9.8*step
      c.rotateX(step*23.3);c.rotateZ(step*13.3);c.rotateY(-step*12)
      if(c.userData.age>.52)c.visible=false
    }
    for(const s of jets){
      s.visible=shotAge<.067
      s.material.opacity=Math.max(0,1.3-shotAge*21)
    }
    blaze.visible=shotAge<.11;blaze.scale.setScalar(.34+shotAge*.32);blaze.material.opacity=Math.max(0,1.46-15*shotAge)
    blastLamp.intensity*=Math.exp(-dt*47)
    mist.visible=shotAge<.76;mist.scale.setScalar(.125+shotAge*.7);mist.material.opacity=Math.max(0,.45-.65*shotAge);mist.position.y+=dt*.22;
    light.intensity*=Math.exp(-dt*18);handLight.intensity*=Math.exp(-dt*39)
  }
  return {burst,impact,tracer,shoot,update,strike,landing,crossfire,reset,location,drawSheets}
}
